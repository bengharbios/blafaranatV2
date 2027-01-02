import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb, roles } from '../../db/index.js';
import { json, readBody } from '../../lib/http.js';
import { ensureDefaultRoles, logAdminAction, requirePermission } from '../../lib/rbac.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const db = getDb();
  await ensureDefaultRoles();

  if (req.method === 'GET') {
    const gate = await requirePermission(req, 'dashboard.view');
    if (!gate.ok) return json(res, gate.status, { error: gate.error });
    const list = await db.select().from(roles);
    return json(res, 200, { roles: list });
  }

  if (req.method === 'POST') {
    const gate = await requirePermission(req, '*');
    if (!gate.ok || gate.profile.roleSlug !== 'owner') {
      return json(res, 403, { error: 'Owner role required to manage roles' });
    }
    const b = readBody<{ slug: string; nameAr: string; nameEn: string; permissions: string[] }>(req);
    if (!b.slug || !b.nameAr) return json(res, 400, { error: 'Missing role fields' });

    await db.insert(roles).values({
      slug: b.slug.toLowerCase().replace(/[^a-z0-9_]/g, ''),
      nameAr: b.nameAr,
      nameEn: b.nameEn || b.slug,
      permissionsJson: JSON.stringify(b.permissions || []),
      isSystem: false,
      createdAt: new Date(),
    }).onConflictDoUpdate({
      target: roles.slug,
      set: {
        nameAr: b.nameAr,
        nameEn: b.nameEn || b.slug,
        permissionsJson: JSON.stringify(b.permissions || []),
      },
    });
    await logAdminAction(gate.userId, 'role.upsert', 'role', b.slug, b);
    return json(res, 200, { ok: true });
  }

  return json(res, 405, { error: 'Method not allowed' });
}
