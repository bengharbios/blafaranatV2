import { eq } from 'drizzle-orm';
import type { VercelRequest } from '@vercel/node';
import { getAuth, ensurePlayerProvisioned } from './auth.js';
import { getDb, roles, auditLogs } from '../db/index.js';
import { DEFAULT_ROLES } from './defaults.js';
import { toWebRequest } from './http.js';

export async function ensureDefaultRoles() {
  const db = getDb();
  const now = new Date();
  for (const r of DEFAULT_ROLES) {
    await db
      .insert(roles)
      .values({
        slug: r.slug,
        nameAr: r.nameAr,
        nameEn: r.nameEn,
        permissionsJson: JSON.stringify(r.permissions),
        isSystem: true,
        createdAt: now,
      })
      .onConflictDoNothing();
  }
}

export function matchPermission(granted: string[], required: string): boolean {
  if (granted.includes('*')) return true;
  if (granted.includes(required)) return true;
  const [ns] = required.split('.');
  if (ns && granted.includes(`${ns}.*`)) return true;
  return false;
}

export async function requirePermission(req: VercelRequest, permission: string) {
  const auth = getAuth();
  const sess = await auth.api.getSession({ headers: toWebRequest(req).headers });
  if (!sess?.user) return { ok: false as const, status: 401, error: 'Unauthorized' };

  const profile = await ensurePlayerProvisioned(sess.user.id, sess.user.name, sess.user.image, false);
  const db = getDb();
  await ensureDefaultRoles();
  const [roleRow] = await db.select().from(roles).where(eq(roles.slug, profile.roleSlug)).limit(1);
  if (!roleRow) return { ok: false as const, status: 403, error: 'Role not found' };

  let perms: string[] = [];
  try { perms = JSON.parse(roleRow.permissionsJson); } catch {}
  if (!matchPermission(perms, permission)) {
    return { ok: false as const, status: 403, error: `Forbidden: missing ${permission}` };
  }
  return { ok: true as const, userId: sess.user.id, profile, permissions: perms };
}

export async function logAdminAction(
  actorId: string,
  action: string,
  targetType: string,
  targetId: string | null,
  details: unknown = {}
) {
  const db = getDb();
  await db.insert(auditLogs).values({
    id: crypto.randomUUID(),
    actorId,
    action,
    targetType,
    targetId,
    detailsJson: JSON.stringify(details),
    createdAt: new Date(),
  });
}
