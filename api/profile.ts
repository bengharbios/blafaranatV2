import type { VercelRequest, VercelResponse } from '@vercel/node';
import { and, eq, ne, sql } from 'drizzle-orm';
import { z } from 'zod';
import { getAuth, ensurePlayerProvisioned } from '../lib/auth.js';
import { getDb, playerProfiles, playerVehicles, wallets, walletTransactions } from '../db/index.js';
import { json, readBody, toWebRequest } from '../lib/http.js';
import { getSettingNumber } from '../lib/settings.js';

const updateSchema = z.object({
  username: z.string().trim().min(3).max(24).regex(/^[a-zA-Z0-9_]+$/).optional(),
  displayName: z.string().trim().min(2).max(32).optional(),
  phone: z.string().trim().max(24).nullable().optional(),
  avatarUrl: z.string().trim().max(500).nullable().optional(),
  wilayaCode: z.string().trim().regex(/^\d{2}$/).optional(),
  privacyFriendRequests: z.enum(['everyone', 'mutual', 'nobody']).optional(),
});

const migrateSchema = z.object({
  action: z.literal('migrate_guest'),
  guestBalance: z.number().min(0).max(500000).optional(),
  guestBestScore: z.number().min(0).max(50000000).optional(),
  guestVehicles: z.array(z.object({
    carId: z.string().min(1).max(40),
    paintHex: z.string().max(16).nullable().optional(),
    roof: z.string().max(16).optional(),
    plateWilaya: z.string().max(4).optional(),
    plateYear: z.string().max(4).optional(),
    plateClass: z.string().max(4).optional(),
    plateSerial: z.string().max(8).optional(),
  })).max(30).optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const auth = getAuth();
  const sess = await auth.api.getSession({ headers: toWebRequest(req).headers });
  if (!sess?.user) return json(res, 401, { error: 'Unauthorized' });

  const db = getDb();
  const userId = sess.user.id;
  const profile = await ensurePlayerProvisioned(userId, sess.user.name, sess.user.image, false);

  if (req.method === 'GET') {
    const [wallet] = await db.select().from(wallets).where(eq(wallets.userId, userId)).limit(1);
    const vehicles = await db.select().from(playerVehicles).where(eq(playerVehicles.userId, userId));
    return json(res, 200, {
      profile: {
        publicId: profile.publicId,
        username: profile.username,
        displayName: profile.displayName,
        phone: profile.phone,
        avatarUrl: profile.avatarUrl,
        roleSlug: profile.roleSlug,
        xp: profile.xp,
        level: profile.level,
        totalKm: profile.totalKm,
        bestScore: profile.bestScore,
        wilayaCode: profile.wilayaCode,
        privacyFriendRequests: profile.privacyFriendRequests,
        activeFrameId: profile.activeFrameId,
        activeIdStyle: profile.activeIdStyle,
      },
      wallet: wallet || { balance: 0, totalEarned: 0, totalSpent: 0 },
      vehicles,
    });
  }

  if (req.method === 'PATCH') {
    const parsed = updateSchema.safeParse(readBody(req));
    if (!parsed.success) return json(res, 400, { error: 'Invalid profile data', details: parsed.error.flatten() });

    const data = parsed.data;
    if (data.username) {
      const taken = await db
        .select({ userId: playerProfiles.userId })
        .from(playerProfiles)
        .where(and(eq(playerProfiles.username, data.username.toLowerCase()), ne(playerProfiles.userId, userId)))
        .limit(1);
      if (taken.length) return json(res, 409, { error: 'اسم المستخدم مستخدم بالفعل' });
    }

    await db
      .update(playerProfiles)
      .set({
        ...(data.username ? { username: data.username.toLowerCase() } : {}),
        ...(data.displayName ? { displayName: data.displayName } : {}),
        ...(data.phone !== undefined ? { phone: data.phone || null } : {}),
        ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl || null } : {}),
        ...(data.wilayaCode ? { wilayaCode: data.wilayaCode } : {}),
        ...(data.privacyFriendRequests ? { privacyFriendRequests: data.privacyFriendRequests } : {}),
        updatedAt: new Date(),
      })
      .where(eq(playerProfiles.userId, userId));

    const [updated] = await db.select().from(playerProfiles).where(eq(playerProfiles.userId, userId)).limit(1);
    return json(res, 200, { ok: true, profile: updated });
  }

  if (req.method === 'POST') {
    const parsed = migrateSchema.safeParse(readBody(req));
    if (!parsed.success) return json(res, 400, { error: 'Invalid migration payload' });

    const already = await db
      .select({ id: walletTransactions.id })
      .from(walletTransactions)
      .where(and(eq(walletTransactions.userId, userId), eq(walletTransactions.actorId, 'guest_migration')))
      .limit(1);

    let migratedCoins = 0;
    if (!already.length && (parsed.data.guestBalance || 0) > 0) {
      const maxMigrate = await getSettingNumber('wallet.guestMaxMigrate', 15000);
      const startBal = await getSettingNumber('wallet.startingBalance', 5000);
      const delta = Math.max(0, Math.min(maxMigrate, Math.floor(parsed.data.guestBalance || 0) - startBal));
      if (delta > 0) {
        const now = new Date();
        const updatedWallet = await db
          .update(wallets)
          .set({
            balance: sql`${wallets.balance} + ${delta}`,
            totalEarned: sql`${wallets.totalEarned} + ${delta}`,
            updatedAt: now,
          })
          .where(eq(wallets.userId, userId))
          .returning({ balance: wallets.balance });

        migratedCoins = delta;
        await db.insert(walletTransactions).values({
          id: crypto.randomUUID(),
          userId,
          amount: delta,
          balanceAfter: updatedWallet[0]?.balance ?? delta,
          reason: `ترحيل رصيد الزائر (الحد الأقصى ${maxMigrate} دج)`,
          actorId: 'guest_migration',
          createdAt: now,
        });
      }
    }

    if (parsed.data.guestBestScore && parsed.data.guestBestScore > profile.bestScore) {
      await db
        .update(playerProfiles)
        .set({ bestScore: Math.min(50000000, Math.floor(parsed.data.guestBestScore)), updatedAt: new Date() })
        .where(eq(playerProfiles.userId, userId));
    }

    if (parsed.data.guestVehicles?.length) {
      const now = new Date();
      for (const gv of parsed.data.guestVehicles) {
        await db
          .insert(playerVehicles)
          .values({
            id: crypto.randomUUID(),
            userId,
            carId: gv.carId,
            paintHex: gv.paintHex ?? null,
            roof: gv.roof || 'none',
            plateWilaya: gv.plateWilaya || '16',
            plateYear: gv.plateYear || '18',
            plateClass: gv.plateClass || '1',
            plateSerial: gv.plateSerial || '49238',
            unlockedAt: now,
          })
          .onConflictDoNothing();
      }
    }

    const [wallet] = await db.select().from(wallets).where(eq(wallets.userId, userId)).limit(1);
    return json(res, 200, { ok: true, migratedCoins, balance: wallet?.balance ?? 0 });
  }

  return json(res, 405, { error: 'Method not allowed' });
}
