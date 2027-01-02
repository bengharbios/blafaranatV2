import type { VercelRequest, VercelResponse } from '@vercel/node';
import { desc, eq, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { getDb, playerProfiles, wallets, walletTransactions } from '../../db/index.js';
import { json, readBody } from '../../lib/http.js';
import { logAdminAction, requirePermission } from '../../lib/rbac.js';

const patchPlayerSchema = z.object({
  userId: z.string().min(1),
  action: z.enum(['update', 'adjust_balance', 'ban', 'unban', 'soft_delete', 'restore']),
  displayName: z.string().min(1).max(40).optional(),
  roleSlug: z.string().min(1).max(32).optional(),
  isHidden: z.boolean().optional(),
  deltaBalance: z.number().int().min(-1000000).max(1000000).optional(),
  reason: z.string().max(120).optional(),
  banHours: z.number().min(0).max(87600).optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const db = getDb();

  if (req.method === 'GET') {
    const gate = await requirePermission(req, 'players.view');
    if (!gate.ok) return json(res, gate.status, { error: gate.error });

    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const includeDeleted = req.query.deleted === '1';

    const rows = await db
      .select({
        userId: playerProfiles.userId,
        publicId: playerProfiles.publicId,
        username: playerProfiles.username,
        displayName: playerProfiles.displayName,
        roleSlug: playerProfiles.roleSlug,
        level: playerProfiles.level,
        xp: playerProfiles.xp,
        totalKm: playerProfiles.totalKm,
        bestScore: playerProfiles.bestScore,
        isHidden: playerProfiles.isHidden,
        banUntil: playerProfiles.banUntil,
        banReason: playerProfiles.banReason,
        deletedAt: playerProfiles.deletedAt,
        balance: wallets.balance,
      })
      .from(playerProfiles)
      .leftJoin(wallets, eq(playerProfiles.userId, wallets.userId))
      .where(includeDeleted ? undefined : isNull(playerProfiles.deletedAt))
      .orderBy(desc(playerProfiles.createdAt))
      .limit(100);

    const filtered = q
      ? rows.filter(r =>
          String(r.publicId).includes(q) ||
          r.username.toLowerCase().includes(q) ||
          r.displayName.toLowerCase().includes(q)
        )
      : rows;

    return json(res, 200, { players: filtered });
  }

  if (req.method === 'PATCH') {
    const parsed = patchPlayerSchema.safeParse(readBody(req));
    if (!parsed.success) return json(res, 400, { error: 'Invalid player mutation' });
    const d = parsed.data;

    const perm =
      d.action === 'soft_delete' || d.action === 'restore' ? 'players.delete'
        : d.action === 'ban' || d.action === 'unban' ? 'players.ban'
        : 'players.edit';
    const gate = await requirePermission(req, perm);
    if (!gate.ok) return json(res, gate.status, { error: gate.error });

    const now = new Date();
    if (d.action === 'adjust_balance' && typeof d.deltaBalance === 'number') {
      const updated = await db
        .update(wallets)
        .set({
          balance: sql`MAX(0, ${wallets.balance} + ${d.deltaBalance})`,
          updatedAt: now,
        })
        .where(eq(wallets.userId, d.userId))
        .returning({ balance: wallets.balance });
      await db.insert(walletTransactions).values({
        id: crypto.randomUUID(),
        userId: d.userId,
        amount: d.deltaBalance,
        balanceAfter: updated[0]?.balance ?? 0,
        reason: d.reason || 'تعديل إداري للرصيد',
        actorId: gate.userId,
        createdAt: now,
      });
    } else if (d.action === 'ban') {
      const until = d.banHours ? new Date(Date.now() + d.banHours * 3600 * 1000) : new Date(Date.now() + 100 * 365 * 86400 * 1000);
      await db.update(playerProfiles).set({ banUntil: until, banReason: d.reason || 'مخالفة القواعد', updatedAt: now }).where(eq(playerProfiles.userId, d.userId));
    } else if (d.action === 'unban') {
      await db.update(playerProfiles).set({ banUntil: null, banReason: null, updatedAt: now }).where(eq(playerProfiles.userId, d.userId));
    } else if (d.action === 'soft_delete') {
      await db.update(playerProfiles).set({ deletedAt: now, updatedAt: now }).where(eq(playerProfiles.userId, d.userId));
    } else if (d.action === 'restore') {
      await db.update(playerProfiles).set({ deletedAt: null, updatedAt: now }).where(eq(playerProfiles.userId, d.userId));
    } else {
      await db
        .update(playerProfiles)
        .set({
          ...(d.displayName ? { displayName: d.displayName } : {}),
          ...(d.roleSlug ? { roleSlug: d.roleSlug } : {}),
          ...(typeof d.isHidden === 'boolean' ? { isHidden: d.isHidden } : {}),
          updatedAt: now,
        })
        .where(eq(playerProfiles.userId, d.userId));
    }

    await logAdminAction(gate.userId, `player.${d.action}`, 'player', d.userId, d);
    return json(res, 200, { ok: true });
  }

  return json(res, 405, { error: 'Method not allowed' });
}
