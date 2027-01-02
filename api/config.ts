import type { VercelRequest, VercelResponse } from '@vercel/node';
import { json } from '../lib/http.js';
import { getAllSettings } from '../lib/settings.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  try {
    const { data, enabled } = await getAllSettings();
    const isOn = (k: string) => Boolean(data[k] !== false && enabled[k] !== false);
    return json(res, 200, {
      settings: data,
      enabled,
      providers: {
        google: isOn('auth.allowGoogle') && Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
        facebook: isOn('auth.allowFacebook') && Boolean(process.env.FACEBOOK_CLIENT_ID && process.env.FACEBOOK_CLIENT_SECRET),
        email: isOn('auth.allowEmail'),
        guest: isOn('auth.allowGuest'),
      },
      authUi: {
        google: isOn('auth.allowGoogle'),
        facebook: isOn('auth.allowFacebook'),
        email: isOn('auth.allowEmail'),
        guest: isOn('auth.allowGuest'),
      },
    });
  } catch (err) {
    console.error('[api/config] error:', err);
    return json(res, 500, { error: 'Failed to load dynamic settings' });
  }
}
