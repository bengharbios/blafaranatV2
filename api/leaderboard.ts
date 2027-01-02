import type { VercelRequest, VercelResponse } from '@vercel/node';
import { and, desc, eq, isNull } from 'drizzle-orm';
import { getDb, playerProfiles } from '../db/index.js';
import { json } from '../lib/http.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  try {
    const db = getDb();
    const wilaya = typeof req.query.wilaya === 'string' ? req.query.wilaya : null;
    const sortBy = req.query.sort === 'xp' ? 'xp' : 'score';

    const whereCond = wilaya
      ? and(eq(playerProfiles.isHidden, false), isNull(playerProfiles.deletedAt), eq(playerProfiles.wilayaCode, wilaya))
      : and(eq(playerProfiles.isHidden, false), isNull(playerProfiles.deletedAt));

    const rows = await db
      .select({
        publicId: playerProfiles.publicId,
        username: playerProfiles.username,
        displayName: playerProfiles.displayName,
        avatarUrl: playerProfiles.avatarUrl,
        xp: playerProfiles.xp,
        level: playerProfiles.level,
        totalKm: playerProfiles.totalKm,
        bestScore: playerProfiles.bestScore,
        wilayaCode: playerProfiles.wilayaCode,
        activeFrameId: playerProfiles.activeFrameId,
        activeIdStyle: playerProfiles.activeIdStyle,
      })
      .from(playerProfiles)
      .where(whereCond)
      .orderBy(desc(sortBy === 'xp' ? playerProfiles.xp : playerProfiles.bestScore))
      .limit(50);

    return json(res, 200, { leaders: rows });
  } catch (err) {
    console.error('[api/leaderboard] error:', err);
    return json(res, 500, { error: 'Failed to load leaderboard' });
  }
}
