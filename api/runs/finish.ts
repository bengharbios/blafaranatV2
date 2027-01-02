import type { VercelRequest, VercelResponse } from '@vercel/node';
import { and, eq, gte, sql } from 'drizzle-orm';
import { z } from 'zod';
import { getAuth, ensurePlayerProvisioned } from '../../lib/auth.js';
import { getDb, playerProfiles, runs, wallets, walletTransactions } from '../../db/index.js';
import { json, readBody, toWebRequest } from '../../lib/http.js';
import { getAllSettings } from '../../lib/settings.js';
import { computeRunXp, levelFromXp } from '../../lib/xp-engine.js';

const finishSchema = z.object({
  mapId: z.string().min(1).max(40),
  carId: z.string().min(1).max(40),
  distanceKm: z.number().min(0).max(500),
  durationSec: z.number().min(0).max(86400),
  maxSpeedKmh: z.number().min(0).max(420),
  crashed: z.boolean().default(false),
  coop: z.boolean().default(false),
  score: z.number().min(0).max(50000000).default(0),
  challengeBonus: z.number().min(0).max(2000).default(0),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });

  const auth = getAuth();
  const sess = await auth.api.getSession({ headers: toWebRequest(req).headers });
  if (!sess?.user) return json(res, 401, { error: 'Unauthorized' });

  const parsed = finishSchema.safeParse(readBody(req));
  if (!parsed.success) return json(res, 400, { error: 'Invalid run data' });
  const r = parsed.data;

  // Anti-cheat: verify distance is physically plausible for duration & speed; no XP while stationary
  const maxPossibleKm = ((r.maxSpeedKmh / 3.6) * r.durationSec) / 1000 * 1.25 + 0.15;
  if (r.durationSec < 3 || r.maxSpeedKmh < 5 || r.distanceKm > maxPossibleKm) {
    return json(res, 400, { error: 'Run rejected by server validation' });
  }

  const db = getDb();
  const userId = sess.user.id;
  const profile = await ensurePlayerProvisioned(userId, sess.user.name, sess.user.image, false);
  const { data: settings } = await getAllSettings();

  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);
  const todayRuns = await db
    .select({ distanceKm: runs.distanceKm })
    .from(runs)
    .where(and(eq(runs.userId, userId), gte(runs.createdAt, startOfDay)));

  const dailyKmSoFar = todayRuns.reduce((sum, x) => sum + Number(x.distanceKm || 0), 0);
  const isFirstRunToday = todayRuns.length === 0;
  const firstRunBonus = isFirstRunToday ? Number(settings['xp.firstRunBonus'] ?? 500) : 0;

  const xpRes = computeRunXp({
    distanceKm: r.distanceKm,
    crashed: r.crashed,
    coop: r.coop,
    challengeBonus: r.challengeBonus + firstRunBonus,
    dailyKmSoFar,
    settings,
  });

  const maxLevel = Number(settings['xp.maxLevel'] ?? 100);
  const levelFormula = String(settings['xp.levelFormula'] || '500 + 12 * L^2');
  const newXp = profile.xp + xpRes.xp;
  // Never downgrade existing player level
  const computedLevel = levelFromXp(newXp, maxLevel, levelFormula);
  const newLevel = Math.max(profile.level, computedLevel);
  const levelsGained = Math.max(0, newLevel - profile.level);

  const coinsEarned = Math.max(0, Math.round(r.distanceKm * 45 + (r.crashed ? 0 : 120) + levelsGained * 500));
  const now = new Date();

  await db.insert(runs).values({
    id: crypto.randomUUID(),
    userId,
    mapId: r.mapId,
    carId: r.carId,
    distanceKm: r.distanceKm,
    durationSec: r.durationSec,
    maxSpeedKmh: r.maxSpeedKmh,
    crashed: r.crashed,
    coop: r.coop,
    score: Math.round(r.score),
    xpEarned: xpRes.xp,
    coinsEarned,
    createdAt: now,
  });

  await db
    .update(playerProfiles)
    .set({
      xp: newXp,
      level: newLevel,
      totalKm: profile.totalKm + r.distanceKm,
      bestScore: Math.max(profile.bestScore, Math.round(r.score)),
      lastSeenAt: now,
      updatedAt: now,
    })
    .where(eq(playerProfiles.userId, userId));

  let newBalance = 0;
  if (coinsEarned > 0) {
    const updatedW = await db
      .update(wallets)
      .set({
        balance: sql`${wallets.balance} + ${coinsEarned}`,
        totalEarned: sql`${wallets.totalEarned} + ${coinsEarned}`,
        updatedAt: now,
      })
      .where(eq(wallets.userId, userId))
      .returning({ balance: wallets.balance });
    newBalance = updatedW[0]?.balance ?? 0;

    await db.insert(walletTransactions).values({
      id: crypto.randomUUID(),
      userId,
      amount: coinsEarned,
      balanceAfter: newBalance,
      reason: `مكافأة جولة (${r.distanceKm.toFixed(1)} كم${levelsGained ? ` + ترقية Lv.${newLevel}` : ''})`,
      actorId: 'run_reward',
      createdAt: now,
    });
  }

  return json(res, 200, {
    ok: true,
    xpEarned: xpRes.xp,
    newXp,
    newLevel,
    levelsGained,
    coinsEarned,
    newBalance,
    dailyKmSoFar: dailyKmSoFar + r.distanceKm,
  });
}
