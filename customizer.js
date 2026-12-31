// customizer.js — يطبّق إعدادات config.json على كل صفحات الموقع
// تتحكم فيه لوحة /admin/ : الهوية، SEO، المشاركة، ألوان حائط التكريم، إعدادات اللعبة، PWA
(() => {
  const apply = async () => {
    let c;
    try {
      const r = await fetch('/config.json', { cache: 'no-store' });
      if (!r.ok) return;
      c = await r.json();
    } catch { return; }
    window.__blf = c;
    const path = location.pathname.replace(/\/+$/, '') || '/';
    const isAr = document.documentElement.lang !== 'en';

    // ---- 1) SEO: عنوان ووصف الصفحة الحالية + وسوم OG/Twitter ----
    const p = c.seo?.pages?.[path] || c.seo?.pages?.[path + '/'];
    if (p) {
      if (p.title) document.title = p.title;
      const metas = {
        'meta[name="description"]': p.description,
        'meta[property="og:title"]': p.title,
        'meta[property="og:description"]': p.description,
        'meta[name="twitter:title"]': p.title,
        'meta[name="twitter:description"]': p.description,
      };
      for (const [sel, val] of Object.entries(metas)) {
        if (!val) continue;
        document.querySelectorAll(sel).forEach(m => m.setAttribute('content', val));
      }
      if (c.seo?.ogImage) {
        document.querySelectorAll('meta[property="og:image"], meta[name="twitter:image"]')
          .forEach(m => m.setAttribute('content', c.seo.ogImage));
      }
    }

    // ---- 2) الهوية: ألوان الثيم واللمسة الذهبية ----
    if (c.site?.themeColor) {
      document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.content = c.site.themeColor);
    }
    const accent = c.site?.accentColor;
    if (accent) {
      const root = document.documentElement.style;
      for (const v of ['--gold', '--accent', '--brand', '--tk-gold']) root.setProperty(v, accent);
    }

    // ---- 3) بريد التواصل ----
    if (c.site?.contactEmail) {
      document.querySelectorAll('a[href^="mailto:"]').forEach(a => a.href = 'mailto:' + c.site.contactEmail);
    }

    // ---- 4) نصوص المشاركة ----
    const invite = isAr ? c.share?.inviteAr : c.share?.inviteEn;
    if (invite) {
      document.querySelectorAll('[data-tk-invite]').forEach(el => el.setAttribute('data-tk-invite', invite));
    }

    // ---- 5) عنوان إطار اللعبة في البوابة ----
    if (c.game?.frameTitle) {
      document.querySelectorAll('.stage, .lite-viewport').forEach(el => {
        el.setAttribute('data-mm-title', c.game.frameTitle);
        const f = el.querySelector('iframe');
        if (f) f.title = c.game.frameTitle;
      });
    }

    // ---- 6) صفحة اللعبة: العنوان + كاميرا الكراج + الساعة ----
    if (path === '/game') {
      if (c.game?.titleAr && isAr) document.title = c.game.titleAr;
      const tune = () => {
        const g = window.__tekhyat?.game;
        if (!g?.showroom) return setTimeout(tune, 250);
        const s = g.showroom;
        if (typeof c.game.defaultYaw === 'number') { s.yaw = c.game.defaultYaw; s.idle = -1e9; }
        if (typeof c.game.defaultPitch === 'number') s.pitch = c.game.defaultPitch;
        if (typeof c.game.defaultDist === 'number') s.dist = c.game.defaultDist;
      };
      tune();
    }

    // ---- 7) PWA: manifest ديناميكي عبر blob ----
    if (c.pwa && document.querySelector('link[rel="manifest"]')) {
      try {
        const link = document.querySelector('link[rel="manifest"]');
        const base = link.href.endsWith('.webmanifest') || !link.href.startsWith('blob:')
          ? await (await fetch(link.href, { cache: 'no-store' })).json()
          : {};
        const m = { ...base, ...c.pwa };
        const url = URL.createObjectURL(new Blob([JSON.stringify(m)], { type: 'application/manifest+json' }));
        link.href = url;
      } catch {}
    }
  };
  apply();
})();
