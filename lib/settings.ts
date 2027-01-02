import { eq } from 'drizzle-orm';
import { getDb, platformSettings, settingsHistory } from '../db/index.js';
import { DEFAULT_SETTINGS } from './defaults.js';

let cache: { data: Record<string, unknown>; enabled: Record<string, boolean>; ts: number } | null = null;

export async function ensureDefaultSettings() {
  const db = getDb();
  const now = new Date();
  for (const def of DEFAULT_SETTINGS) {
    await db
      .insert(platformSettings)
      .values({
        key: def.key,
        category: def.category,
        valueJson: JSON.stringify(def.value),
        defaultJson: JSON.stringify(def.value),
        minVal: def.min ?? null,
        maxVal: def.max ?? null,
        enabled: true,
        description: def.description,
        updatedAt: now,
      })
      .onConflictDoNothing();
  }
}

export async function getAllSettings(force = false) {
  if (!force && cache && Date.now() - cache.ts < 15000) {
    return cache;
  }
  const db = getDb();
  let rows = await db.select().from(platformSettings);
  if (rows.length === 0) {
    await ensureDefaultSettings();
    rows = await db.select().from(platformSettings);
  }
  const data: Record<string, unknown> = {};
  const enabled: Record<string, boolean> = {};
  for (const def of DEFAULT_SETTINGS) {
    data[def.key] = def.value;
    enabled[def.key] = true;
  }
  for (const r of rows) {
    try {
      data[r.key] = JSON.parse(r.valueJson);
    } catch {
      data[r.key] = r.valueJson;
    }
    enabled[r.key] = Boolean(r.enabled);
  }
  cache = { data, enabled, ts: Date.now() };
  return cache;
}

export async function getSettingNumber(key: string, fallback: number): Promise<number> {
  const { data } = await getAllSettings();
  const v = Number(data[key]);
  return Number.isFinite(v) ? v : fallback;
}

export async function updateSetting(key: string, newValue: unknown, actorId: string, enabled = true, note = '') {
  const db = getDb();
  const existing = await db.select().from(platformSettings).where(eq(platformSettings.key, key)).limit(1);
  if (!existing.length) throw new Error(`Unknown setting key: ${key}`);
  const row = existing[0];
  if (typeof newValue === 'number') {
    if (row.minVal !== null && newValue < row.minVal) throw new Error(`${key} must be >= ${row.minVal}`);
    if (row.maxVal !== null && newValue > row.maxVal) throw new Error(`${key} must be <= ${row.maxVal}`);
  }
  const newJson = JSON.stringify(newValue);
  const now = new Date();
  await db.insert(settingsHistory).values({
    id: crypto.randomUUID(),
    settingKey: key,
    oldValueJson: row.valueJson,
    newValueJson: newJson,
    changedBy: actorId,
    note,
    createdAt: now,
  });
  await db
    .update(platformSettings)
    .set({ valueJson: newJson, enabled, updatedBy: actorId, updatedAt: now })
    .where(eq(platformSettings.key, key));
  cache = null;
}
