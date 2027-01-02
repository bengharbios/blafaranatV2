import type { VercelRequest, VercelResponse } from '@vercel/node';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { assets3d, getDb } from '../../db/index.js';
import { json, readBody } from '../../lib/http.js';
import { logAdminAction, requirePermission } from '../../lib/rbac.js';

const saveSceneSchema = z.object({
  targetType: z.enum(['vehicle', 'map', 'character', 'prop']),
  targetId: z.string().min(1).max(60),
  blobUrl: z.string().min(1).max(500),
  overridesJson: z.string().max(100000),
  status: z.enum(['draft', 'published']).default('draft'),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const db = getDb();

  if (req.method === 'GET') {
    const targetId = typeof req.query.targetId === 'string' ? req.query.targetId : '';
    const rows = targetId
      ? await db.select().from(assets3d).where(eq(assets3d.targetId, targetId)).orderBy(desc(assets3d.version)).limit(25)
      : await db.select().from(assets3d).orderBy(desc(assets3d.updatedAt)).limit(50);
    return json(res, 200, { scenes: rows });
  }

  if (req.method === 'POST') {
    const parsed = saveSceneSchema.safeParse(readBody(req));
    if (!parsed.success) return json(res, 400, { error: 'Invalid scene payload' });
    const d = parsed.data;
    const perm = d.status === 'published' ? 'editor3d.publish' : 'editor3d.edit';
    const gate = await requirePermission(req, perm);
    if (!gate.ok) return json(res, gate.status, { error: gate.error });

    const prev = await db
      .select({ version: assets3d.version })
      .from(assets3d)
      .where(and(eq(assets3d.targetType, d.targetType), eq(assets3d.targetId, d.targetId)))
      .orderBy(desc(assets3d.version))
      .limit(1);

    const nextVer = (prev[0]?.version || 0) + 1;
    const id = crypto.randomUUID();
    await db.insert(assets3d).values({
      id,
      targetType: d.targetType,
      targetId: d.targetId,
      blobUrl: d.blobUrl,
      overridesJson: d.overridesJson,
      status: d.status,
      version: nextVer,
      updatedBy: gate.userId,
      updatedAt: new Date(),
    });

    await logAdminAction(gate.userId, `editor3d.${d.status}`, d.targetType, d.targetId, { version: nextVer });
    return json(res, 200, { ok: true, id, version: nextVer });
  }

  return json(res, 405, { error: 'Method not allowed' });
}
