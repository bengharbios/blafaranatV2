import type { VercelRequest, VercelResponse } from '@vercel/node';
import { and, eq, gt } from 'drizzle-orm';
import { z } from 'zod';
import { getAuth, ensurePlayerProvisioned } from '../../lib/auth.js';
import { gameInvites, getDb, playerProfiles } from '../../db/index.js';
import { json, readBody, toWebRequest } from '../../lib/http.js';
import { getSettingNumber } from '../../lib/settings.js';

const inviteSchema = z.object({
  action: z.enum(['send', 'accept', 'decline']),
  toPublicId: z.number().int().optional(),
  roomCode: z.string().max(12).optional(),
  mapId: z.string().max(40).optional(),
  inviteId: z.string().optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const auth = getAuth();
  const sess = await auth.api.getSession({ headers: toWebRequest(req).headers });
  if (!sess?.user) return json(res, 401, { error: 'Unauthorized' });

  const db = getDb();
  const userId = sess.user.id;
  await ensurePlayerProvisioned(userId, sess.user.name, sess.user.image, false);

  if (req.method === 'GET') {
    const now = new Date();
    const list = await db
      .select()
      .from(gameInvites)
      .where(and(eq(gameInvites.toUserId, userId), eq(gameInvites.status, 'pending'), gt(gameInvites.expiresAt, now)));

    const invites = [];
    for (const inv of list) {
      const [fromP] = await db
        .select({ displayName: playerProfiles.displayName, publicId: playerProfiles.publicId })
        .from(playerProfiles)
        .where(eq(playerProfiles.userId, inv.fromUserId))
        .limit(1);
      invites.push({ ...inv, fromName: fromP?.displayName || 'صديقك', fromPublicId: fromP?.publicId });
    }
    return json(res, 200, { invites });
  }

  if (req.method === 'POST') {
    const parsed = inviteSchema.safeParse(readBody(req));
    if (!parsed.success) return json(res, 400, { error: 'Invalid invite request' });
    const d = parsed.data;

    if (d.action === 'send') {
      if (!d.toPublicId || !d.roomCode) return json(res, 400, { error: 'Missing invite target' });
      const [target] = await db
        .select({ userId: playerProfiles.userId })
        .from(playerProfiles)
        .where(eq(playerProfiles.publicId, d.toPublicId))
        .limit(1);
      if (!target) return json(res, 404, { error: 'اللاعب غير موجود' });

      const ttlSec = await getSettingNumber('friends.inviteTtlSec', 60);
      const now = new Date();
      await db.insert(gameInvites).values({
        id: crypto.randomUUID(),
        fromUserId: userId,
        toUserId: target.userId,
        roomCode: d.roomCode,
        mapId: d.mapId || 'n11',
        status: 'pending',
        expiresAt: new Date(now.getTime() + ttlSec * 1000),
        createdAt: now,
      });
      return json(res, 200, { ok: true, ttlSec });
    }

    if (!d.inviteId) return json(res, 400, { error: 'Missing inviteId' });
    await db
      .update(gameInvites)
      .set({ status: d.action === 'accept' ? 'accepted' : 'declined' })
      .where(and(eq(gameInvites.id, d.inviteId), eq(gameInvites.toUserId, userId)));
    return json(res, 200, { ok: true });
  }

  return json(res, 405, { error: 'Method not allowed' });
}
