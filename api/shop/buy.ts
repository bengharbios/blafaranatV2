import type { VercelRequest, VercelResponse } from '@vercel/node';
import { and, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { getAuth, ensurePlayerProvisioned } from '../../lib/auth.js';
import { getDb, playerInventory, playerProfiles, shopItems, wallets, walletTransactions } from '../../db/index.js';
import { json, readBody, toWebRequest } from '../../lib/http.js';

const buySchema = z.object({
  itemId: z.string().min(1).max(64),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });

  const auth = getAuth();
  const sess = await auth.api.getSession({ headers: toWebRequest(req).headers });
  if (!sess?.user) return json(res, 401, { error: 'Unauthorized' });

  const parsed = buySchema.safeParse(readBody(req));
  if (!parsed.success) return json(res, 400, { error: 'Invalid item' });

  const db = getDb();
  const userId = sess.user.id;
  await ensurePlayerProvisioned(userId, sess.user.name, sess.user.image, false);

  const [item] = await db.select().from(shopItems).where(eq(shopItems.id, parsed.data.itemId)).limit(1);
  if (!item || !item.visible) return json(res, 404, { error: 'المنتج غير متوفر' });
  if (item.expiresAt && item.expiresAt.getTime() < Date.now()) return json(res, 400, { error: 'انتهى وقت العرض' });

  // Atomic stock reservation (prevents double-selling unique special IDs)
  if (item.stock !== null) {
    const reserved = await db
      .update(shopItems)
      .set({ soldCount: sql`${shopItems.soldCount} + 1` })
      .where(and(eq(shopItems.id, item.id), sql`${shopItems.soldCount} < ${item.stock}`))
      .returning({ id: shopItems.id });
    if (!reserved.length) return json(res, 409, { error: 'نفد هذا المنتج المميز (يُباع مرة واحدة فقط)' });
  } else {
    await db.update(shopItems).set({ soldCount: sql`${shopItems.soldCount} + 1` }).where(eq(shopItems.id, item.id));
  }

  const now = new Date();
  // Atomic balance debit
  const debited = await db
    .update(wallets)
    .set({
      balance: sql`${wallets.balance} - ${item.price}`,
      totalSpent: sql`${wallets.totalSpent} + ${item.price}`,
      updatedAt: now,
    })
    .where(and(eq(wallets.userId, userId), sql`${wallets.balance} >= ${item.price}`))
    .returning({ balance: wallets.balance });

  if (!debited.length) {
    // Rollback stock reservation if balance insufficient
    await db.update(shopItems).set({ soldCount: sql`MAX(0, ${shopItems.soldCount} - 1)` }).where(eq(shopItems.id, item.id));
    return json(res, 400, { error: 'رصيدك غير كافٍ لإتمام الشراء' });
  }

  const balanceAfter = debited[0].balance;
  await db.insert(walletTransactions).values({
    id: crypto.randomUUID(),
    userId,
    amount: -item.price,
    balanceAfter,
    reason: `شراء من المتجر: ${item.nameAr}`,
    actorId: 'shop_buy',
    metaJson: JSON.stringify({ itemId: item.id, category: item.category }),
    createdAt: now,
  });

  await db.insert(playerInventory).values({
    id: crypto.randomUUID(),
    userId,
    itemId: item.id,
    itemType: item.category,
    equipped: item.category === 'frame' || item.category === 'special_id',
    metaJson: item.metaJson,
    acquiredAt: now,
  });

  // Apply special ID or frame immediately
  try {
    const meta = JSON.parse(item.metaJson || '{}');
    if (item.category === 'special_id' && Number(meta.newPublicId) > 0) {
      await db
        .update(playerProfiles)
        .set({
          publicId: Number(meta.newPublicId),
          activeIdStyle: meta.style || 'gold-pulse',
          updatedAt: now,
        })
        .where(eq(playerProfiles.userId, userId));
    } else if (item.category === 'frame') {
      await db
        .update(playerProfiles)
        .set({ activeFrameId: item.id, updatedAt: now })
        .where(eq(playerProfiles.userId, userId));
    }
  } catch {}

  return json(res, 200, { ok: true, balance: balanceAfter, item });
}
