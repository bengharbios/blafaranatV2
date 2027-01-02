import type { VercelRequest, VercelResponse } from '@vercel/node';
import { desc, eq } from 'drizzle-orm';
import { getDb, platformSettings, settingsHistory } from '../../db/index.js';
import { json, readBody } from '../../lib/http.js';
import { logAdminAction, requirePermission } from '../../lib/rbac.js';
import { getAllSettings, updateSetting } from '../../lib/settings.js';
import { previewLevelTable } from '../../lib/xp-engine.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const db = getDb();

  if (req.method === 'GET') {
    const gate = await requirePermission(req, 'settings.view');
    if (!gate.ok) return json(res, gate.status, { error: gate.error });
    await getAllSettings(true);
    const items = await db.select().from(platformSettings);
    const history = await db.select().from(settingsHistory).orderBy(desc(settingsHistory.createdAt)).limit(40);
    return json(res, 200, { items, history });
  }

  if (req.method === 'PATCH') {
    const gate = await requirePermission(req, 'settings.edit');
    if (!gate.ok) return json(res, gate.status, { error: gate.error });
    const body = readBody<{ key: string; value: unknown; enabled?: boolean; note?: string; previewOnly?: boolean }>(req);
    if (!body.key) return json(res, 400, { error: 'Missing key' });

    if (body.previewOnly && (body.key === 'xp.levelFormula' || body.key === 'xp.maxLevel')) {
      const { data } = await getAllSettings();
      const maxL = body.key === 'xp.maxLevel' ? Number(body.value) : Number(data['xp.maxLevel'] ?? 100);
      const formula = body.key === 'xp.levelFormula' ? String(body.value) : String(data['xp.levelFormula'] || '500 + 12 * L^2');
      return json(res, 200, { preview: previewLevelTable(maxL, formula) });
    }

    await updateSetting(body.key, body.value, gate.userId, body.enabled ?? true, body.note || '');
    await logAdminAction(gate.userId, 'setting.update', 'setting', body.key, { value: body.value });
    return json(res, 200, { ok: true });
  }

  if (req.method === 'POST') {
    const gate = await requirePermission(req, 'settings.edit');
    if (!gate.ok) return json(res, gate.status, { error: gate.error });
    const body = readBody<{ action: string; historyId: string }>(req);
    if (body.action !== 'rollback' || !body.historyId) return json(res, 400, { error: 'Invalid rollback request' });

    const [h] = await db.select().from(settingsHistory).where(eq(settingsHistory.id, body.historyId)).limit(1);
    if (!h) return json(res, 404, { error: 'History record not found' });
    const oldVal = JSON.parse(h.oldValueJson);
    await updateSetting(h.settingKey, oldVal, gate.userId, true, `Rollback to ${h.id}`);
    await logAdminAction(gate.userId, 'setting.rollback', 'setting', h.settingKey, { historyId: h.id });
    return json(res, 200, { ok: true });
  }

  return json(res, 405, { error: 'Method not allowed' });
}
