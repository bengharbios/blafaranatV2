import type { VercelRequest, VercelResponse } from '@vercel/node';
import { and, eq } from 'drizzle-orm';
import { getDb, shopItems } from '../../db/index.js';
import { json } from '../../lib/http.js';

async function ensureSampleShopItems() {
  const db = getDb();
  const existing = await db.select({ id: shopItems.id }).from(shopItems).limit(1);
  if (existing.length) return;
  const now = new Date();
  const samples = [
    { id: 'id_777777', category: 'special_id', nameAr: 'معرّف ملكي 777777', nameEn: 'Royal ID 777777', rarity: 'epic', pattern: 'AAA', price: 12000, stock: 1, isAnimated: true, metaJson: JSON.stringify({ newPublicId: 777777, style: 'gold-pulse' }) },
    { id: 'id_123456', category: 'special_id', nameAr: 'معرّف متسلسل 123456', nameEn: 'Sequential ID 123456', rarity: 'best', pattern: 'ABCD', price: 9500, stock: 1, isAnimated: true, metaJson: JSON.stringify({ newPublicId: 123456, style: 'neon-cyan' }) },
    { id: 'id_112233', category: 'special_id', nameAr: 'معرّف مزدوج 112233', nameEn: 'Twin ID 112233', rarity: 'rare', pattern: 'AABB', price: 6500, stock: 1, isAnimated: false, metaJson: JSON.stringify({ newPublicId: 112233, style: 'emerald' }) },
    { id: 'id_909090', category: 'special_id', nameAr: 'معرّف مقترح 909090', nameEn: 'Featured ID 909090', rarity: 'suggested', pattern: 'AABB', price: 4200, stock: 1, isAnimated: false, metaJson: JSON.stringify({ newPublicId: 909090, style: 'classic-gold' }) },
    { id: 'frame_gold_anim', category: 'frame', nameAr: 'إطار ذهبي متحرك', nameEn: 'Animated Gold Frame', rarity: 'epic', pattern: null, price: 3500, stock: null, isAnimated: true, metaJson: JSON.stringify({ cssClass: 'frame-gold-anim' }) },
    { id: 'frame_dz_neon', category: 'frame', nameAr: 'إطار الجزائر نيون', nameEn: 'DZ Neon Frame', rarity: 'rare', pattern: null, price: 1800, stock: null, isAnimated: true, metaJson: JSON.stringify({ cssClass: 'frame-dz-neon' }) },
    { id: 'acc_turbo_badge', category: 'accessory', nameAr: 'شارة تيربو ذهبية', nameEn: 'Gold Turbo Badge', rarity: 'common', pattern: null, price: 900, stock: null, isAnimated: false, metaJson: JSON.stringify({ badge: 'turbo' }) },
  ];
  for (const s of samples) {
    await db.insert(shopItems).values({
      ...s,
      soldCount: 0,
      visible: true,
      createdAt: now,
    }).onConflictDoNothing();
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  try {
    await ensureSampleShopItems();
    const db = getDb();
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const rarity = typeof req.query.rarity === 'string' ? req.query.rarity : '';
    const pattern = typeof req.query.pattern === 'string' ? req.query.pattern : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

    const rows = await db.select().from(shopItems).where(eq(shopItems.visible, true));
    const filtered = rows.filter(item => {
      if (category && item.category !== category) return false;
      if (rarity && item.rarity !== rarity) return false;
      if (pattern && item.pattern !== pattern) return false;
      if (item.expiresAt && item.expiresAt.getTime() < Date.now()) return false;
      if (q && !item.nameAr.toLowerCase().includes(q) && !item.nameEn.toLowerCase().includes(q) && !item.id.toLowerCase().includes(q)) return false;
      return true;
    });

    return json(res, 200, { items: filtered });
  } catch (err) {
    console.error('[api/shop] error:', err);
    return json(res, 500, { error: 'Failed to load shop' });
  }
}
