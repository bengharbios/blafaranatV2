import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@libsql/client';
import { json, readBody } from '../../lib/http.js';

let client: ReturnType<typeof createClient> | null = null;
let tableReady = false;

function getClient() {
  if (!client) {
    client = createClient({
      url: process.env.TURSO_DATABASE_URL!,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  }
  return client;
}

async function ensureTable() {
  if (tableReady) return;
  const c = getClient();
  await c.execute(`
    CREATE TABLE IF NOT EXISTS coop_rooms (
      room_code TEXT NOT NULL,
      role TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      updated_at INTEGER NOT NULL,
      PRIMARY KEY (room_code, role)
    )
  `);
  tableReady = true;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    await ensureTable();
    const c = getClient();
    const code = String(req.query.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    if (!code) return json(res, 400, { error: 'Missing room code' });

    if (req.method === 'POST') {
      const b = readBody<{ role?: string; payload?: unknown }>(req);
      const role = b.role === 'guest' ? 'guest' : 'host';
      const now = Date.now();
      await c.execute({
        sql: `INSERT INTO coop_rooms (room_code, role, payload_json, updated_at)
              VALUES (?, ?, ?, ?)
              ON CONFLICT(room_code, role) DO UPDATE SET payload_json = excluded.payload_json, updated_at = excluded.updated_at`,
        args: [code, role, JSON.stringify(b.payload || {}), now],
      });
      const peerRole = role === 'host' ? 'guest' : 'host';
      const peerRes = await c.execute({
        sql: `SELECT payload_json, updated_at FROM coop_rooms WHERE room_code = ? AND role = ? LIMIT 1`,
        args: [code, peerRole],
      });
      const row = peerRes.rows[0];
      const fresh = row && now - Number(row.updated_at) < 45_000;
      return json(res, 200, {
        ok: true,
        peer: fresh ? JSON.parse(String(row.payload_json)) : null,
      });
    }

    if (req.method === 'GET') {
      const role = req.query.role === 'guest' ? 'guest' : 'host';
      const peerRole = role === 'host' ? 'guest' : 'host';
      const now = Date.now();
      const peerRes = await c.execute({
        sql: `SELECT payload_json, updated_at FROM coop_rooms WHERE room_code = ? AND role = ? LIMIT 1`,
        args: [code, peerRole],
      });
      const row = peerRes.rows[0];
      const fresh = row && now - Number(row.updated_at) < 45_000;
      return json(res, 200, {
        peer: fresh ? JSON.parse(String(row.payload_json)) : null,
      });
    }

    return json(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    console.error('[api/coop/room] error:', err);
    return json(res, 500, { error: 'Relay error' });
  }
}
