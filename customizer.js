// customizer.js — يطبّق إعدادات config.json على كل صفحات الموقع
// ويبني شريط التصفح العام: كل صفحة من reachable من كل صفحة.
// الروابط قابلة للتعديل من لوحة التحكم /admin/ (قسم «القائمة والروابط»).
(() => {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const apply = async () => {
    let c;
    try {
      const r = await fetch('/config.json', { cache: 'no-store' });
      if (!r.ok) return;
      c = await r.json();
    } catch { return; }
    window.__blf = c;

    const path = location.pathname.replace(/\/+$/, '') || '/';
    const isEn = document.documentElement.lang === 'en';
    const yem = path.startsWith('/yemen-simulator');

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
      if (c.seo?.ogImage && !yem) {
        document.querySelectorAll('meta[property="og:image"], meta[name="twitter:image"]')
          .forEach(m => m.setAttribute('content', c.seo.ogImage));
      }
    }

    // ---- 2) الهوية: ألوان الثيم واللمسة الذهبية (البوابة فقط) ----
    if (!yem) {
      if (c.site?.themeColor) {
        document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.content = c.site.themeColor);
      }
      const accent = c.site?.accentColor;
      if (accent) {
        const root = document.documentElement.style;
        for (const v of ['--gold', '--accent', '--brand', '--tk-gold']) root.setProperty(v, accent);
      }
      if (c.site?.contactEmail) {
        document.querySelectorAll('a[href^="mailto:"]').forEach(a => a.href = 'mailto:' + c.site.contactEmail);
      }
      const invite = isEn ? c.share?.inviteEn : c.share?.inviteAr;
      if (invite) {
        document.querySelectorAll('[data-tk-invite]').forEach(el => el.setAttribute('data-tk-invite', invite));
      }
      if (c.game?.frameTitle) {
        document.querySelectorAll('.stage, .lite-viewport').forEach(el => {
          el.setAttribute('data-mm-title', c.game.frameTitle);
          const f = el.querySelector('iframe');
          if (f) f.title = c.game.frameTitle;
        });
      }
    }

    // ---- 3) صفحة اللعبة: العنوان + كاميرا الكراج + التوجيه الافتراضي + الرجوع للوراء ----
    if (path === '/game') {
      try {
        if (!localStorage.getItem('tekhyat.steering')) localStorage.setItem('tekhyat.steering', 'wheel');
      } catch {}
      if (c.game?.titleAr && !isEn) document.title = c.game.titleAr;
      const tune = () => {
        const g = window.__tekhyat?.game;
        if (!g?.showroom) return setTimeout(tune, 250);
        const s = g.showroom;
        if (typeof c.game.defaultYaw === 'number') { s.yaw = c.game.defaultYaw; s.idle = -1e9; }
        if (typeof c.game.defaultPitch === 'number') s.pitch = c.game.defaultPitch;
        if (typeof c.game.defaultDist === 'number') s.dist = c.game.defaultDist;
      };
      tune();

      // Enable smooth reverse gear when stopped & holding Brake (with throttle released)
      let prevRevTs = performance.now();
      const reverseLoop = (now) => {
        const dt = Math.min(0.05, (now - prevRevTs) / 1000);
        prevRevTs = now;
        const g = window.__tekhyat?.game;
        if (g && g.state === 'driving' && g.phys) {
          const p = g.phys;
          if (p.u <= 0.15 && p.brake > 0.25 && p.throttle < 0.1) {
            const revSpeed = 6.2 * p.brake;
            const nextS = Math.max(0.5, p.s - revSpeed * dt);
            if (nextS !== p.s) {
              p.s = nextS;
              p.x = Math.max(-7.2, Math.min(7.2, p.x - Math.sin(p.psi) * revSpeed * dt));
              if (g.world && typeof g.world.setS === 'function') g.world.setS(p.s);
            }
          }
        }
        requestAnimationFrame(reverseLoop);
      };
      requestAnimationFrame(reverseLoop);
    }

    // ---- 4) PWA: manifest ديناميكي عبر blob (البوابة فقط) ----
    if (c.pwa && !yem && document.querySelector('link[rel="manifest"]')) {
      try {
        const link = document.querySelector('link[rel="manifest"]');
        const base = link.href.startsWith('blob:')
          ? {}
          : await (await fetch(link.href, { cache: 'no-store' })).json().catch(() => ({}));
        const m = { ...base, ...c.pwa };
        link.href = URL.createObjectURL(new Blob([JSON.stringify(m)], { type: 'application/manifest+json' }));
      } catch {}
    }

    // ---- 5) شريط التصفح العام ----
    buildNav(c, path, isEn, yem);
  };

  // ============ شريط التصفح ============
  function buildNav(c, path, isEn, yem) {
    // داخل إطار اللعبة نفسه لا شريط (البوابة الأم توفر التصفح)
    const buildDock = (langHref) => {
    const CSS_DOCK = `
#blf-dock{position:fixed;bottom:18px;inset-inline-start:18px;z-index:99990;display:flex;gap:8px;flex-wrap:wrap;
 font:600 13px/1 Cairo,'IBM Plex Sans Arabic',system-ui,sans-serif}
#blf-dock a{display:inline-flex;align-items:center;gap:6px;color:#f2ece0;text-decoration:none;background:rgba(18,28,39,.94);border:1px solid #33475a;
 border-radius:22px;padding:9px 15px;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
 box-shadow:0 6px 18px rgba(0,0,0,.42)}
#blf-dock a svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0}
#blf-dock a:hover{border-color:#efb84c;color:#efb84c}`;
      const s = document.createElement('style');
      s.textContent = CSS_DOCK;
      document.head.append(s);
      const icHome = '<svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>';
      const icMap = '<svg viewBox="0 0 24 24"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>';
      const icCar = '<svg viewBox="0 0 24 24"><path d="M5 17h14v-5l-2-5H7L5 12z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/></svg>';
      const dock = document.createElement('div');
      dock.id = 'blf-dock';
      dock.innerHTML = `
        <a href="${isEn ? '/en' : '/'}">${icHome}<span>${isEn ? 'BlaFranat' : 'بلا فرانات'}</span></a>
        <a href="/maps/">${icMap}<span>${isEn ? 'All routes' : 'كل الطرق'}</span></a>
        <a href="/garage/">${icCar}<span>${isEn ? 'Garage' : 'الكراج'}</span></a>
        ${langHref ? `<a href="${esc(langHref)}">${isEn ? 'عربي' : 'EN'}</a>` : ''}`;
      document.body.append(dock);
      if (/^\/game|\/play\/v15/.test(location.pathname)) setInterval(() => {
        const st = window.__tekhyat?.game?.state, sc = document.body.dataset.screen;
        dock.style.display = (st === 'driving' || st === 'crashed' || sc === 'drive') ? 'none' : '';
      }, 400);
    };
    if (path === '/admin') return;
    // صفحتا اللعبة (المحركان): نفس الأزرار العائمة في كل الخرائط
    if (path === '/game' || path.includes('/play/v15')) {
      let langHref = null;
      if (path.includes('/yemen-simulator'))
        langHref = path.startsWith('/yemen-simulator/en')
          ? path.replace('/yemen-simulator/en', '/yemen-simulator')
          : path.replace(/^\/yemen-simulator/, '/yemen-simulator/en');
      buildDock(langHref);
      return;
    }

    const items = (c.nav?.items || []).filter(i => i && i.href);
    const labelOf = i => (isEn ? (i.labelEn || i.label) : i.label) || '';
    const hrefOf = i => {
      let h = i.href || '/';
      if (isEn) {
        if (h === '/') h = '/en';
        else if (h === '/play') h = '/en/play';
        else if (h === '/privacy') h = '/en/privacy';
        else if (h === '/terms') h = '/en/terms';
      }
      return h;
    };
    const langTarget = (() => {
      if (isEn) {
        if (path.startsWith('/yemen-simulator/en'))
          return path.replace('/yemen-simulator/en', '/yemen-simulator') || '/yemen-simulator';
        if (path.startsWith('/en')) return path.replace(/^\/en(?=\/|$)/, '') || '/';
        return null;
      }
      if (['/', '/play', '/privacy', '/terms'].includes(path))
        return path === '/' ? '/en' : '/en' + path;
      if (yem && !path.includes('/licences'))
        return path.replace(/^\/yemen-simulator(\/.*)?$/, (m, rest) => '/yemen-simulator/en' + (rest || ''));
      return null;
    })();


    const CSS = `
#blf-nav{position:fixed;top:0;left:0;right:0;height:46px;z-index:99998;display:flex;align-items:center;gap:12px;
 padding:0 16px;background:rgba(11,17,23,.92);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);
 border-bottom:1px solid #263747;font:600 14px/1 Cairo,'IBM Plex Sans Arabic',system-ui,sans-serif;color:#f2ece0}
#blf-nav a{text-decoration:none;color:#cdd8df;padding:7px 11px;border-radius:9px;white-space:nowrap}
#blf-nav a:hover{color:#efb84c;background:rgba(239,184,76,.1)}
#blf-nav a.on{color:#efb84c;background:rgba(239,184,76,.08)}
#blf-nav .blf-brand{font-weight:900;font-size:15.5px;color:#f2ece0;letter-spacing:.2px}
#blf-nav .blf-brand b{color:#efb84c}
#blf-nav .blf-links{display:flex;align-items:center;gap:2px;flex:1;min-width:0}
#blf-nav .blf-spacer{flex:1}
#blf-nav .blf-more{position:relative}
#blf-nav .blf-more>button{all:unset;cursor:pointer;color:#cdd8df;padding:7px 11px;border-radius:9px;font:inherit}
#blf-nav .blf-more>button:hover{color:#efb84c;background:rgba(239,184,76,.1)}
#blf-nav .blf-menu{position:absolute;top:calc(100% + 8px);inset-inline-start:0;min-width:215px;background:#121c27;
 border:1px solid #33475a;border-radius:12px;padding:6px;display:none;flex-direction:column;gap:1px;
 box-shadow:0 14px 34px rgba(0,0,0,.5)}
#blf-nav .blf-more.open .blf-menu{display:flex}
#blf-nav .blf-menu a{display:block;padding:9px 13px}
#blf-nav .blf-lang{border:1px solid #33475a !important;border-radius:20px;font-size:12.5px;padding:5px 14px !important}
#blf-nav .blf-burger{display:none;all:unset;cursor:pointer;color:#efb84c;font-size:19px;padding:4px 9px;margin-inline-start:auto}
@media(max-width:860px){
 #blf-nav .blf-burger{display:block}
 #blf-nav .blf-links{display:none;position:fixed;top:46px;left:0;right:0;flex-direction:column;align-items:stretch;
  background:#0e1620;border-bottom:1px solid #263747;padding:10px 12px;gap:4px;max-height:calc(100vh - 46px);overflow:auto}
 #blf-nav.open .blf-links{display:flex}
 #blf-nav .blf-menu{position:static;display:flex;border:none;box-shadow:none;background:transparent;
  padding:0 12px;min-width:0}
}
#blf-dock{position:fixed;bottom:18px;inset-inline-start:18px;z-index:99990;display:flex;gap:8px;flex-wrap:wrap;
 font:600 13px/1 Cairo,'IBM Plex Sans Arabic',system-ui,sans-serif}
#blf-dock a{color:#f2ece0;text-decoration:none;background:rgba(18,28,39,.94);border:1px solid #33475a;
 border-radius:22px;padding:10px 16px;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
 box-shadow:0 6px 18px rgba(0,0,0,.42)}
#blf-dock a:hover{border-color:#efb84c;color:#efb84c}`;

    const style = document.createElement('style');
    style.id = 'blf-nav-style';
    style.textContent = CSS;
    document.head.append(style);

    // صفحات اللعبة والكراج وشاشة التحميل الرئيسية لا تحتاج شريط التنقل العلوي المزعج
    if (yem || path === '/' || path === '/garage') {
      if (yem) buildDock(langTarget);
      return;
    }

    // البوابة: شريط علوي كامل
    const MAX_INLINE = 4;
    const inline = items.slice(0, MAX_INLINE);
    const rest = items.slice(MAX_INLINE);
    const link = (i, cls = '') => {
      const h = hrefOf(i);
      return `<a class="${cls}${h === path || (h === '/en' && path === '/en') ? ' on' : ''}" href="${esc(h)}">${esc(labelOf(i))}</a>`;
    };
    const bar = document.createElement('nav');
    bar.id = 'blf-nav';
    bar.innerHTML = `
      <a class="blf-brand" href="${isEn ? '/en' : '/'}">Bla<b>Franat</b></a>
      <div class="blf-links">
        ${inline.map(i => link(i)).join('')}
        ${rest.length ? `<span class="blf-more"><button type="button">⋯ ${isEn ? 'More' : 'المزيد'} ▾</button>
          <span class="blf-menu">${rest.map(i => link(i)).join('')}</span></span>` : ''}
        <span class="blf-spacer"></span>
        ${langTarget ? `<a class="blf-lang" href="${esc(langTarget)}">${isEn ? 'العربية' : 'English'}</a>` : ''}
      </div>
      <button class="blf-burger" type="button" aria-label="${isEn ? 'Menu' : 'القائمة'}">☰</button>`;
    document.body.prepend(bar);
    document.body.style.paddingTop = '46px';

    const more = bar.querySelector('.blf-more');
    const moreBtn = more?.querySelector('button');
    const burger = bar.querySelector('.blf-burger');
    const closeAll = () => { more?.classList.remove('open'); bar.classList.remove('open'); };
    moreBtn?.addEventListener('click', e => {
      e.stopPropagation();
      const open = more.classList.toggle('open');
      if (open) bar.classList.remove('open');
    });
    burger.addEventListener('click', e => {
      e.stopPropagation();
      const open = bar.classList.toggle('open');
      if (open) more?.classList.remove('open');
    });
    bar.addEventListener('click', e => {
      if (e.target.closest('a')) closeAll();
    });
    document.addEventListener('click', e => {
      if (!bar.contains(e.target)) closeAll();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeAll();
    });
  };

  apply();
})();
