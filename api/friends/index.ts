import type { VercelRequest, VercelResponse } from '@vercel/node';
import { and, eq, or } from 'drizzle-orm';
import { z } from 'zod';
import { getAuth, ensurePlayerProvisioned } from '../../lib/auth.js';
import { friendships, getDb, playerProfiles } from '../../db/index.js';
import { json, readBody, toWebRequest } from '../../lib/http.js';

const actionSchema = z.object({
  action: z.enum(['request', 'accept', 'reject', 'remove', 'block', 'report']),
  targetPublicId: z.number().int().optional(),
  friendshipId: z.string().optional(),
  reason: z.string().max(200).optional(),
});

function onlineState(lastSeenAt: Date | null): 'online' | 'offline' {
  if (!lastSeenAt) return 'offline';
  return Date.now() - lastSeenAt.getTime() < 90_000 ? 'online' : 'offline';
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const auth = getAuth();
  const sess = await auth.api.getSession({ headers: toWebRequest(req).headers });
  if (!sess?.user) return json(res, 401, { error: 'Unauthorized' });

  const db = getDb();
  const userId = sess.user.id;
  await ensurePlayerProvisioned(userId, sess.user.name, sess.user.image, false);

  // Update lastSeenAt heartbeat
  await db.update(playerProfiles).set({ lastSeenAt: new Date() }).where(eq(playerProfiles.userId, userId));

  if (req.method === 'GET') {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    if (q) {
      const all = await db
        .select({
          publicId: playerProfiles.publicId,
          username: playerProfiles.username,
          displayName: playerProfiles.displayName,
          avatarUrl: playerProfiles.avatarUrl,
          level: playerProfiles.level,
          activeFrameId: playerProfiles.activeFrameId,
          lastSeenAt: playerProfiles.lastSeenAt,
        })
        .from(playerProfiles)
        .limit(100);
      const matches = all
        .filter(p => String(p.publicId).includes(q) || p.username.toLowerCase().includes(q) || p.displayName.toLowerCase().includes(q))
        .slice(0, 20)
        .map(p => ({ ...p, status: onlineState(p.lastSeenAt) }));
      return json(res, 200, { results: matches });
    }

    const rows = await db
      .select()
      .from(friendships)
      .where(or(eq(friendships.requesterId, userId), eq(friendships.addresseeId, userId)));

    const friends = [];
    for (const f of rows) {
      const otherId = f.requesterId === userId ? f.addresseeId : f.requesterId;
      const [other] = await db
        .select({
          publicId: playerProfiles.publicId,
          username: playerProfiles.username,
          displayName: playerProfiles.displayName,
          avatarUrl: playerProfiles.avatarUrl,
          level: playerProfiles.level,
          activeFrameId: playerProfiles.activeFrameId,
          lastSeenAt: playerProfiles.lastSeenAt,
        })
        .from(playerProfiles)
        .where(eq(playerProfiles.userId, otherId))
        .limit(1);
      if (!other) continue;
      friends.push({
        friendshipId: f.id,
        relationStatus: f.status,
        direction: f.requesterId === userId ? 'outgoing' : 'incoming',
        ...other,
        presence: onlineState(other.lastSeenAt),
      });
    }

    return json(res, 200, { friends });
  }

  if (req.method === 'POST') {
    const parsed = actionSchema.safeParse(readBody(req));
    if (!parsed.success) return json(res, 400, { error: 'Invalid friend request' });
    const d = parsed.data;
    const now = new Date();

    if (d.action === 'request') {
      if (!d.targetPublicId) return json(res, 400, { error: 'Missing targetPublicId' });
      const [target] = await db
        .select()
        .from(playerProfiles)
        .where(eq(playerProfiles.publicId, d.targetPublicId))
        .limit(1);
      if (!target) return json(res, 404, { error: 'اللاعب غير موجود' });
      if (target.userId === userId) return json(res, 400, { error: 'لا يمكنك إضافة نفسك' });
      if (target.privacyFriendRequests === 'nobody') return json(res, 403, { error: 'اللاعب أغلق استقبال طلبات الصداقة' });

      const existing = await db
        .select()
        .from(friendships)
        .where(
          or(
            and(eq(friendships.requesterId, userId), eq(friendships.addresseeId, target.userId)),
            and(eq(friendships.requesterId, target.userId), eq(friendships.addresseeId, userId))
          )
        )
        .limit(1);
      if (existing.length) return json(res, 409, { error: 'يوجد طلب أو صداقة مسبقة' });

      await db.insert(friendships).values({
        id: crypto.randomUUID(),
        requesterId: userId,
        addresseeId: target.userId,
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      });
      return json(res, 200, { ok: true });
    }

    if (!d.friendshipId) return json(res, 400, { error: 'Missing friendshipId' });

    if (d.action === 'accept') {
      await db
        .update(friendships)
        .set({ status: 'accepted', updatedAt: now })
        .where(and(eq(friendships.id, d.friendshipId), eq(friendships.addresseeId, userId)));
    } else if (d.action === 'reject' || d.action === 'remove') {
      await db
        .delete(friendships)
        .where(and(eq(friendships.id, d.friendshipId), or(eq(friendships.requesterId, userId), eq(friendships.addresseeId, userId))));
    } else if (d.action === 'block') {
      await db
        .update(friendships)
        .set({ status: 'blocked', updatedAt: now })
        .where(and(eq(friendships.id, d.friendshipId), or(eq(friendships.requesterId, userId), eq(friendships.addresseeId, userId))));
    }

    return json(res, 200, { ok: true });
  }

  return json(res, 405, { error: 'Method not allowed' });
}
