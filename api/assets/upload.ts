import type { VercelRequest, VercelResponse } from '@vercel/node';
import { put } from '@vercel/blob';
import { z } from 'zod';
import { json, readBody } from '../../lib/http.js';
import { logAdminAction, requirePermission } from '../../lib/rbac.js';

const uploadSchema = z.object({
  filename: z.string().min(1).max(120),
  contentType: z.string().min(1).max(80),
  base64: z.string().min(1),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  const gate = await requirePermission(req, 'editor3d.upload');
  if (!gate.ok) return json(res, gate.status, { error: gate.error });

  const parsed = uploadSchema.safeParse(readBody(req));
  if (!parsed.success) return json(res, 400, { error: 'Invalid upload payload' });

  const { filename, contentType, base64 } = parsed.data;
  const buf = Buffer.from(base64, 'base64');
  if (buf.byteLength > 15 * 1024 * 1024) {
    return json(res, 413, { error: 'حجم الملف يتجاوز 15 ميغابايت' });
  }

  if (filename.toLowerCase().endsWith('.glb')) {
    if (buf.byteLength < 12 || buf.toString('ascii', 0, 4) !== 'glTF') {
      return json(res, 400, { error: 'ملف GLB غير صالح (ترويسة glTF مفقودة)' });
    }
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return json(res, 503, { error: 'متغير BLOB_READ_WRITE_TOKEN غير مضبوط في بيئة الخادم' });
  }

  const cleanName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  const blob = await put(`assets3d/${Date.now()}-${cleanName}`, buf, {
    access: 'public',
    contentType,
  });

  await logAdminAction(gate.userId, 'asset.upload', 'blob', blob.url, { filename: cleanName, sizeBytes: buf.byteLength });
  return json(res, 200, { ok: true, url: blob.url, sizeBytes: buf.byteLength });
}
