import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getAuth } from '../../lib/auth.js';
import { sendWebResponse, toWebRequest } from '../../lib/http.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const auth = getAuth();
    const webReq = toWebRequest(req);
    const webRes = await auth.handler(webReq);
    await sendWebResponse(res, webRes);
  } catch (err) {
    console.error('[api/auth] error:', err);
    res.status(500).json({ error: 'Authentication service error' });
  }
}
