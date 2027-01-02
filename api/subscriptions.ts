import type { VercelRequest, VercelResponse } from '@vercel/node';
import { desc, eq } from 'drizzle-orm';
import { getAuth } from '../lib/auth.js';
import { getDb, subscriptions } from '../db/index.js';
import { json, toWebRequest } from '../lib/http.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const auth = getAuth();
  const sess = await auth.api.getSession({ headers: toWebRequest(req).headers });

  const plans = [
    { id: 'free', nameAr: 'المجاني', nameEn: 'Free', priceReal: 0, perks: ['اللعب الكامل', 'الكراج الموحد', 'اللعب مع صديق'] },
    { id: 'vip', nameAr: 'عضوية VIP', nameEn: 'VIP Plan', priceReal: 0, paymentEnabled: false, perks: ['+20% خبرة إضافية', 'إطار ذهبي متحرك', 'شارة VIP في المتصدرين'] },
  ];

  if (req.method === 'GET') {
    let activePlan = 'free';
    if (sess?.user) {
      const db = getDb();
      const [sub] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, sess.user.id))
        .orderBy(desc(subscriptions.startsAt))
        .limit(1);
      if (sub && sub.status === 'active' && (!sub.endsAt || sub.endsAt.getTime() > Date.now())) {
        activePlan = sub.plan;
      }
    }
    return json(res, 200, { activePlan, plans });
  }

  if (req.method === 'POST') {
    return json(res, 503, { error: 'بوابة الدفع الحقيقي مهيّأة ومقفلة مؤقتاً من لوحة المدير' });
  }

  return json(res, 405, { error: 'Method not allowed' });
}
