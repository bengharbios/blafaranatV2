import type { VercelRequest, VercelResponse } from '@vercel/node';
import { and, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { getAuth, ensurePlayerProvisioned } from '../../lib/auth.js';
import { getDb, playerVehicles, vehiclesCatalog, wallets, walletTransactions } from '../../db/index.js';
import { json, readBody, toWebRequest } from '../../lib/http.js';
import { getSettingNumber } from '../../lib/settings.js';

const tradeSchema = z.object({
  action: z.enum(['buy', 'unlock', 'resell']),
  carId: z.string().min(1).max(40),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const auth = getAuth();
  const sess = await auth.api.getSession({ headers: toWebRequest(req).headers });
  if (!sess?.user) return json(res, 401, { error: 'Unauthorized' });

  const db = getDb();
  const userId = sess.user.id;
  const profile = await ensurePlayerProvisioned(userId, sess.user.name, sess.user.image, false);

  if (req.method === 'GET') {
    const catalog = await db.select().from(vehiclesCatalog);
    const owned = await db.select().from(playerVehicles).where(eq(playerVehicles.userId, userId));
    const ownedSet = new Set(owned.map(o => o.carId));
    return json(res, 200, {
      catalog: catalog.map(c => ({
        ...c,
        owned: ownedSet.has(c.id),
        levelProgress: Math.min(1, profile.level / Math.max(1, c.unlockLevel)),
        kmProgress: c.unlockKm > 0 ? Math.min(1, profile.totalKm / c.unlockKm) : 1,
      })),
      playerLevel: profile.level,
      playerTotalKm: profile.totalKm,
    });
  }

  if (req.method === 'POST') {
    const parsed = tradeSchema.safeParse(readBody(req));
    if (!parsed.success) return json(res, 400, { error: 'Invalid trade request' });
    const { action, carId } = parsed.data;

    const [cat] = await db.select().from(vehiclesCatalog).where(eq(vehiclesCatalog.id, carId)).limit(1);
    if (!cat) return json(res, 404, { error: 'المركبة غير موجودة في الكتالوج' });

    const [owned] = await db
      .select()
      .from(playerVehicles)
      .where(and(eq(playerVehicles.userId, userId), eq(playerVehicles.carId, carId)))
      .limit(1);

    const now = new Date();

    if (action === 'resell') {
      if (!owned) return json(res, 400, { error: 'لا تملك هذه المركبة' });
      if (cat.price <= 0) return json(res, 400, { error: 'لا يمكن بيع المركبة المجانية' });
      const defaultPct = await getSettingNumber('vehicles.defaultResellPct', 0.5);
      const refund = Math.max(0, Math.round(cat.price * (cat.resellPct || defaultPct)));

      await db.delete(playerVehicles).where(and(eq(playerVehicles.userId, userId), eq(playerVehicles.carId, carId)));
      const updatedW = await db
        .update(wallets)
        .set({
          balance: sql`${wallets.balance} + ${refund}`,
          totalEarned: sql`${wallets.totalEarned} + ${refund}`,
          updatedAt: now,
        })
        .where(eq(wallets.userId, userId))
        .returning({ balance: wallets.balance });

      await db.insert(walletTransactions).values({
        id: crypto.randomUUID(),
        userId,
        amount: refund,
        balanceAfter: updatedW[0]?.balance ?? refund,
        reason: `بيع مركبة للمتجر: ${cat.nameAr}`,
        actorId: 'vehicle_resell',
        createdAt: now,
      });

      return json(res, 200, { ok: true, refund, balance: updatedW[0]?.balance ?? 0 });
    }

    if (owned) return json(res, 409, { error: 'المركبة مملوكة بالفعل' });

    const levelOk = profile.level >= cat.unlockLevel;
    const kmOk = profile.totalKm >= cat.unlockKm;
    const conditionMet =
      cat.unlockType === 'free' ||
      cat.unlockType === 'buy' ||
      (cat.unlockType === 'level' && levelOk) ||
      (cat.unlockType === 'km' && kmOk) ||
      (cat.unlockType === 'both' && levelOk && kmOk);

    if (!conditionMet) {
      return json(res, 403, { error: `المركبة مقفلة: تتطلب المستوى ${cat.unlockLevel} و ${cat.unlockKm} كم` });
    }

    const mustPay = cat.price > 0 && (cat.unlockType === 'buy' || cat.requirePayAfterUnlock);
    let balanceAfter = 0;

    if (mustPay) {
      const debited = await db
        .update(wallets)
        .set({
          balance: sql`${wallets.balance} - ${cat.price}`,
          totalSpent: sql`${wallets.totalSpent} + ${cat.price}`,
          updatedAt: now,
        })
        .where(and(eq(wallets.userId, userId), sql`${wallets.balance} >= ${cat.price}`))
        .returning({ balance: wallets.balance });

      if (!debited.length) return json(res, 400, { error: 'الرصيد غير كافٍ لشراء المركبة' });
      balanceAfter = debited[0].balance;

      await db.insert(walletTransactions).values({
        id: crypto.randomUUID(),
        userId,
        amount: -cat.price,
        balanceAfter,
        reason: `شراء مركبة: ${cat.nameAr}`,
        actorId: 'vehicle_buy',
        createdAt: now,
      });
    } else {
      const [w] = await db.select().from(wallets).where(eq(wallets.userId, userId)).limit(1);
      balanceAfter = w?.balance ?? 0;
    }

    await db.insert(playerVehicles).values({
      id: crypto.randomUUID(),
      userId,
      carId,
      unlockedAt: now,
    });

    return json(res, 200, { ok: true, balance: balanceAfter });
  }

  return json(res, 405, { error: 'Method not allowed' });
}
