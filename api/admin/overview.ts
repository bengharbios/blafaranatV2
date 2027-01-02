import type { VercelRequest, VercelResponse } from '@vercel/node';
import { desc, gte, isNull, sql } from 'drizzle-orm';
import { auditLogs, getDb, playerProfiles, runs, walletTransactions } from '../../db/index.js';
import { json } from '../../lib/http.js';
import { requirePermission } from '../../lib/rbac.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  const gate = await requirePermission(req, 'dashboard.view');
  if (!gate.ok) return json(res, gate.status, { error: gate.error });

  const db = getDb();
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [playersCount] = await db
    .select({ c: sql<number>`count(*)` })
    .from(playerProfiles)
    .where(isNull(playerProfiles.deletedAt));

  const [active24h] = await db
    .select({ c: sql<number>`count(*)` })
    .from(playerProfiles)
    .where(gte(playerProfiles.lastSeenAt, since24h));

  const [runsCount] = await db.select({ c: sql<number>`count(*)` }).from(runs);
  const [salesSum] = await db
    .select({ s: sql<number>`coalesce(sum(abs(amount)), 0)` })
    .from(walletTransactions)
    .where(sql`${walletTransactions.amount} < 0`);

  const recentAudit = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(20);

  return json(res, 200, {
    stats: {
      registered: Number(playersCount?.c || 0),
      active24h: Number(active24h?.c || 0),
      totalRuns: Number(runsCount?.c || 0),
      salesVolume: Number(salesSum?.s || 0),
    },
    recentAudit,
  });
}
