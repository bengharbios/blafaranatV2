// lib/i18n-client.js — Dynamic Multi-Language Loader (ar / fr / en + Admin overrides)
(() => {
  let dict = {};
  let currentLang = localStorage.getItem('tekhyat.language') || 'ar';

  async function load(lang) {
    currentLang = lang || 'ar';
    try { localStorage.setItem('tekhyat.language', currentLang); } catch {}
    try {
      const r = await fetch(`/i18n/${encodeURIComponent(currentLang)}.json`);
      if (r.ok) dict = await r.json();
    } catch {}
    const dir = dict.dir || (currentLang === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.lang = currentLang;
    document.documentElement.dir = dir;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (k && dict[k]) el.textContent = dict[k];
    });
    return dict;
  }

  window.BLFI18n = {
    load,
    t: (key, fallback) => dict[key] || fallback || key,
    getLang: () => currentLang,
    setLang: (lang) => load(lang),
  };

  window.addEventListener('DOMContentLoaded', () => load(currentLang));
})();
