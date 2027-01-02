import type { VercelRequest, VercelResponse } from '@vercel/node';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { getAuth, ensurePlayerProvisioned } from '../lib/auth.js';
import { getDb, playerVehicles } from '../db/index.js';
import { json, readBody, toWebRequest } from '../lib/http.js';

const syncVehicleSchema = z.object({
  carId: z.string().min(1).max(40),
  paintHex: z.string().max(16).nullable().optional(),
  roof: z.string().max(16).optional(),
  plateWilaya: z.string().max(4).optional(),
  plateYear: z.string().max(4).optional(),
  plateClass: z.string().max(4).optional(),
  plateSerial: z.string().max(8).optional(),
  sticker: z.string().max(24).optional(),
  upgradesJson: z.string().max(500).optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const auth = getAuth();
  const sess = await auth.api.getSession({ headers: toWebRequest(req).headers });
  if (!sess?.user) return json(res, 401, { error: 'Unauthorized' });

  await ensurePlayerProvisioned(sess.user.id, sess.user.name, sess.user.image, false);
  const db = getDb();
  const userId = sess.user.id;

  if (req.method === 'GET') {
    const vehicles = await db.select().from(playerVehicles).where(eq(playerVehicles.userId, userId));
    return json(res, 200, { vehicles });
  }

  if (req.method === 'POST') {
    const parsed = syncVehicleSchema.safeParse(readBody(req));
    if (!parsed.success) return json(res, 400, { error: 'Invalid vehicle sync payload' });
    const v = parsed.data;
    const existing = await db
      .select()
      .from(playerVehicles)
      .where(and(eq(playerVehicles.userId, userId), eq(playerVehicles.carId, v.carId)))
      .limit(1);

    if (!existing.length) {
      return json(res, 403, { error: 'Vehicle not owned' });
    }

    await db
      .update(playerVehicles)
      .set({
        ...(v.paintHex !== undefined ? { paintHex: v.paintHex } : {}),
        ...(v.roof ? { roof: v.roof } : {}),
        ...(v.plateWilaya ? { plateWilaya: v.plateWilaya } : {}),
        ...(v.plateYear ? { plateYear: v.plateYear } : {}),
        ...(v.plateClass ? { plateClass: v.plateClass } : {}),
        ...(v.plateSerial ? { plateSerial: v.plateSerial } : {}),
        ...(v.sticker ? { sticker: v.sticker } : {}),
        ...(v.upgradesJson ? { upgradesJson: v.upgradesJson } : {}),
      })
      .where(and(eq(playerVehicles.userId, userId), eq(playerVehicles.carId, v.carId)));

    return json(res, 200, { ok: true });
  }

  return json(res, 405, { error: 'Method not allowed' });
}
