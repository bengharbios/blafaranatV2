import type { VercelRequest, VercelResponse } from '@vercel/node';
import { eq } from 'drizzle-orm';
import { getAuth } from '../../lib/auth.js';
import { getDb, user } from '../../db/index.js';
import { json, toWebRequest } from '../../lib/http.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    return json(res, 200, {
      instructionsAr: 'لحذف حسابك وجميع بياناتك نهائياً من BlaFranat، سجّل الدخول ثم اضغط «حذف الحساب نهائياً» في صفحة الخصوصية /privacy/ أو أرسل طلباً إلى contact@blafaranat.wiki.',
      instructionsEn: 'To permanently delete your BlaFranat account and all associated data, sign in and click "Delete Account Permanently" on /privacy/ or email contact@blafaranat.wiki.',
    });
  }

  if (req.method === 'POST') {
    const auth = getAuth();
    const sess = await auth.api.getSession({ headers: toWebRequest(req).headers });
    if (!sess?.user) return json(res, 401, { error: 'يجب تسجيل الدخول لحذف الحساب' });

    const db = getDb();
    await db.delete(user).where(eq(user.id, sess.user.id));
    return json(res, 200, { ok: true, message: 'تم حذف الحساب وجميع البيانات نهائياً' });
  }

  return json(res, 405, { error: 'Method not allowed' });
}
