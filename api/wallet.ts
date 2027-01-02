import type { VercelRequest, VercelResponse } from '@vercel/node';
import { desc, eq } from 'drizzle-orm';
import { getAuth, ensurePlayerProvisioned } from '../lib/auth.js';
import { getDb, wallets, walletTransactions } from '../db/index.js';
import { json, toWebRequest } from '../lib/http.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  const auth = getAuth();
  const sess = await auth.api.getSession({ headers: toWebRequest(req).headers });
  if (!sess?.user) return json(res, 401, { error: 'Unauthorized' });

  await ensurePlayerProvisioned(sess.user.id, sess.user.name, sess.user.image, false);
  const db = getDb();
  const [wallet] = await db.select().from(wallets).where(eq(wallets.userId, sess.user.id)).limit(1);
  const transactions = await db
    .select()
    .from(walletTransactions)
    .where(eq(walletTransactions.userId, sess.user.id))
    .orderBy(desc(walletTransactions.createdAt))
    .limit(50);

  return json(res, 200, {
    wallet: wallet || { balance: 0, totalEarned: 0, totalSpent: 0 },
    transactions,
  });
}
