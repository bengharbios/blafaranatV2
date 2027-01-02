import type { VercelRequest, VercelResponse } from '@vercel/node';
import { eq } from 'drizzle-orm';
import { getDb, mapsCatalog, shopItems, vehiclesCatalog } from '../../db/index.js';
import { json, readBody } from '../../lib/http.js';
import { logAdminAction, requirePermission } from '../../lib/rbac.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const type = String(req.query.type || 'vehicles');
  const permPrefix = type === 'maps' ? 'maps' : type === 'shop' ? 'shop' : 'vehicles';
  const db = getDb();

  if (req.method === 'GET') {
    const gate = await requirePermission(req, `${permPrefix}.view`);
    if (!gate.ok) return json(res, gate.status, { error: gate.error });
    const rows =
      type === 'maps' ? await db.select().from(mapsCatalog)
        : type === 'shop' ? await db.select().from(shopItems)
        : await db.select().from(vehiclesCatalog);
    return json(res, 200, { items: rows });
  }

  if (req.method === 'POST' || req.method === 'PATCH') {
    const gate = await requirePermission(req, `${permPrefix}.edit`);
    if (!gate.ok) return json(res, gate.status, { error: gate.error });
    const b = readBody<Record<string, any>>(req);
    if (!b.id) return json(res, 400, { error: 'Missing id' });

    if (type === 'vehicles') {
      await db.insert(vehiclesCatalog).values({
        id: b.id,
        nameAr: b.nameAr || b.id,
        nameEn: b.nameEn || b.id,
        glbUrl: b.glbUrl || `/game/models/cars/${b.id}.glb`,
        price: Number(b.price || 0),
        unlockType: b.unlockType || 'free',
        unlockLevel: Number(b.unlockLevel || 1),
        unlockKm: Number(b.unlockKm || 0),
        requirePayAfterUnlock: Boolean(b.requirePayAfterUnlock),
        resellPct: Number(b.resellPct ?? 0.5),
        visible: b.visible !== false,
      }).onConflictDoUpdate({
        target: vehiclesCatalog.id,
        set: {
          nameAr: b.nameAr,
          price: Number(b.price || 0),
          unlockType: b.unlockType || 'free',
          unlockLevel: Number(b.unlockLevel || 1),
          unlockKm: Number(b.unlockKm || 0),
          visible: b.visible !== false,
        },
      });
    } else if (type === 'maps') {
      await db.insert(mapsCatalog).values({
        id: b.id,
        nameAr: b.nameAr || b.id,
        nameEn: b.nameEn || b.id,
        wilaya: b.wilaya || 'الجزائر',
        lengthKm: Number(b.lengthKm || 20),
        thumbUrl: b.thumbUrl || null,
        trafficDensity: Number(b.trafficDensity ?? 0.6),
        defaultHour: Number(b.defaultHour ?? 8),
        visible: b.visible !== false,
      }).onConflictDoUpdate({
        target: mapsCatalog.id,
        set: {
          nameAr: b.nameAr,
          wilaya: b.wilaya,
          lengthKm: Number(b.lengthKm || 20),
          trafficDensity: Number(b.trafficDensity ?? 0.6),
          visible: b.visible !== false,
        },
      });
    } else if (type === 'shop') {
      await db.insert(shopItems).values({
        id: b.id,
        category: b.category || 'accessory',
        nameAr: b.nameAr || b.id,
        nameEn: b.nameEn || b.id,
        rarity: b.rarity || 'common',
        pattern: b.pattern || null,
        price: Number(b.price || 1000),
        stock: b.stock != null ? Number(b.stock) : null,
        isAnimated: Boolean(b.isAnimated),
        visible: b.visible !== false,
        createdAt: new Date(),
      }).onConflictDoUpdate({
        target: shopItems.id,
        set: {
          nameAr: b.nameAr,
          price: Number(b.price || 1000),
          rarity: b.rarity || 'common',
          visible: b.visible !== false,
        },
      });
    }

    await logAdminAction(gate.userId, `${permPrefix}.upsert`, type, b.id, b);
    return json(res, 200, { ok: true });
  }

  if (req.method === 'DELETE') {
    const gate = await requirePermission(req, `${permPrefix}.delete`);
    if (!gate.ok) return json(res, gate.status, { error: gate.error });
    const id = String(req.query.id || '');
    if (!id) return json(res, 400, { error: 'Missing id' });
    if (type === 'maps') await db.update(mapsCatalog).set({ visible: false }).where(eq(mapsCatalog.id, id));
    else if (type === 'shop') await db.update(shopItems).set({ visible: false }).where(eq(shopItems.id, id));
    else await db.update(vehiclesCatalog).set({ visible: false }).where(eq(vehiclesCatalog.id, id));
    await logAdminAction(gate.userId, `${permPrefix}.hide`, type, id, {});
    return json(res, 200, { ok: true });
  }

  return json(res, 405, { error: 'Method not allowed' });
}
