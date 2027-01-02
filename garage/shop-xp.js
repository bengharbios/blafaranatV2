// garage/shop-xp.js — Shop, Special IDs, Frames, Subscriptions, XP/Level Bar & Vehicle Resell
(() => {
  const api = async (url, opts = {}) => {
    const r = await fetch(url, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      ...opts,
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || `HTTP ${r.status}`);
    return d;
  };

  function ensureXpBar() {
    if (document.getElementById('blfXpPill')) return;
    const actions = document.querySelector('.topbar-actions');
    if (!actions) return;
    const pill = document.createElement('div');
    pill.id = 'blfXpPill';
    pill.className = 'purse-pill';
    pill.style.cssText = 'gap:6px;cursor:pointer;';
    pill.title = 'المستوى والخبرة';
    pill.innerHTML = `<span id="xpLvlTxt">Lv.1</span><div style="width:46px;height:6px;background:rgba(255,255,255,.15);border-radius:99px;overflow:hidden;"><i id="xpBarFill" style="display:block;height:100%;width:0%;background:#55e6c2;"></i></div>`;
    pill.onclick = () => window.BLFAuth?.openModal?.();
    actions.prepend(pill);
  }

  function updateXpBar(profile) {
    ensureXpBar();
    if (!profile) return;
    const lvl = profile.level || 1;
    const xp = profile.xp || 0;
    const nextReq = 500 + 12 * lvl * lvl;
    const pct = Math.min(100, Math.round(((xp % nextReq) / nextReq) * 100));
    const lbl = document.getElementById('xpLvlTxt');
    const fill = document.getElementById('xpBarFill');
    if (lbl) lbl.textContent = `Lv.${lvl}`;
    if (fill) fill.style.width = `${pct}%`;
  }

  function ensureShopModal() {
    if (document.getElementById('blfShopModal')) return document.getElementById('blfShopModal');
    const dlg = document.createElement('dialog');
    dlg.id = 'blfShopModal';
    dlg.style.cssText = 'border:none;background:none;padding:0;max-width:540px;width:95vw;z-index:94;';
    dlg.innerHTML = `
      <div class="carte" style="padding:16px 18px;max-height:86vh;overflow-y:auto;">
        <button id="shopCloseX" type="button" style="position:absolute;top:12px;left:12px;width:30px;height:30px;border-radius:8px;border:1px solid var(--line);background:rgba(255,255,255,.08);color:var(--txt);cursor:pointer;">✕</button>
        <h3 style="margin:0 0 4px;">🛒 المتجر والاشتراكات</h3>
        <p class="sub" style="margin-bottom:10px;">معرّفات مميزة (تُباع مرة واحدة فقط) · إطارات بروفايل · إكسسوارات · VIP</p>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
          <select id="shopCat" style="background:#0e1722;border:1px solid var(--line);border-radius:8px;padding:6px 8px;color:var(--txt);font-size:12px;">
            <option value="">كل الأقسام</option>
            <option value="special_id">معرّفات مميزة</option>
            <option value="frame">إطارات بروفايل</option>
            <option value="accessory">إكسسوارات</option>
          </select>
          <select id="shopRarity" style="background:#0e1722;border:1px solid var(--line);border-radius:8px;padding:6px 8px;color:var(--txt);font-size:12px;">
            <option value="">كل الندرات</option>
            <option value="suggested">مقترح</option>
            <option value="best">الأفضل</option>
            <option value="epic">ملحمي</option>
            <option value="rare">نادر</option>
            <option value="common">شائع</option>
          </select>
          <select id="shopPattern" style="background:#0e1722;border:1px solid var(--line);border-radius:8px;padding:6px 8px;color:var(--txt);font-size:12px;">
            <option value="">كل الأنماط</option>
            <option value="AAA">AAA</option>
            <option value="ABCD">ABCD</option>
            <option value="AABB">AABB</option>
          </select>
          <input id="shopSearch" placeholder="بحث..." style="flex:1;min-width:90px;background:#0e1722;border:1px solid var(--line);border-radius:8px;padding:6px 8px;color:var(--txt);font-size:12px;" />
        </div>
        <div id="shopItemsList" style="display:grid;gap:8px;max-height:300px;overflow-y:auto;margin-bottom:12px;"></div>
        <div id="shopVipBox" style="background:rgba(250,204,21,.08);border:1px solid rgba(250,204,21,.3);border-radius:12px;padding:10px 12px;font-size:12px;"></div>
      </div>
    `;
    document.body.appendChild(dlg);
    dlg.querySelector('#shopCloseX').onclick = () => dlg.close();
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    ['shopCat', 'shopRarity', 'shopPattern', 'shopSearch'].forEach(id => {
      dlg.querySelector('#' + id).addEventListener(id === 'shopSearch' ? 'input' : 'change', loadShopItems);
    });
    return dlg;
  }

  async function loadShopItems() {
    const box = document.getElementById('shopItemsList');
    if (!box) return;
    const cat = document.getElementById('shopCat')?.value || '';
    const rar = document.getElementById('shopRarity')?.value || '';
    const pat = document.getElementById('shopPattern')?.value || '';
    const q = document.getElementById('shopSearch')?.value || '';
    const params = new URLSearchParams();
    if (cat) params.set('category', cat);
    if (rar) params.set('rarity', rar);
    if (pat) params.set('pattern', pat);
    if (q) params.set('q', q);

    box.innerHTML = '<p style="color:var(--dim);font-size:12px;">جاري تحميل المنتجات...</p>';
    try {
      const data = await api('/api/shop?' + params.toString());
      const items = data.items || [];
      if (!items.length) {
        box.innerHTML = '<p style="color:var(--dim);font-size:12px;">لا توجد منتجات مطابقة</p>';
        return;
      }
      box.innerHTML = items.map(it => {
        const soldOut = it.stock !== null && it.soldCount >= it.stock;
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 11px;border-radius:10px;background:rgba(255,255,255,.04);border:1px solid var(--line);">
            <div>
              <div style="font-weight:800;font-size:13px;">${it.nameAr} ${it.isAnimated ? '✨' : ''}</div>
              <div style="font-size:11px;color:var(--dim);">${it.rarity}${it.pattern ? ' · ' + it.pattern : ''} · ${it.price} دج</div>
            </div>
            <button class="mat-save shop-buy-btn" data-id="${it.id}" ${soldOut ? 'disabled style="opacity:0.45;"' : 'style="flex:0 0 auto;padding:6px 12px;border:none;border-radius:9px;font-size:12px;cursor:pointer;"'}>
              ${soldOut ? 'تم البيع' : 'شراء'}
            </button>
          </div>
        `;
      }).join('');
      box.querySelectorAll('.shop-buy-btn').forEach(b => {
        b.onclick = async () => {
          if (!window.BLFAuth?.getProfile?.()) {
            window.__blfToast?.('🔒 سجّل الدخول أولاً للشراء وحفظ مقتنياتك');
            window.BLFAuth?.openModal?.();
            return;
          }
          try {
            const res = await api('/api/shop/buy', { method: 'POST', body: JSON.stringify({ itemId: b.dataset.id }) });
            window.__blfToast?.(`✓ تم الشراء! رصيدك: ${res.balance} دج`);
            window.BLFAuth?.refresh?.();
            loadShopItems();
          } catch (err) {
            alert(err.message);
          }
        };
      });

      const subData = await api('/api/subscriptions').catch(() => ({ activePlan: 'free' }));
      const vipBox = document.getElementById('shopVipBox');
      if (vipBox) {
        vipBox.innerHTML = `<b>الاشتراك الحالي:</b> ${subData.activePlan === 'vip' ? '👑 VIP مفعّل' : 'مجاني'} — <span style="color:var(--dim)">بنية الدفع الحقيقي لخطة VIP جاهزة ومقفلة لحين التفعيل من المدير.</span>`;
      }
    } catch (err) {
      box.innerHTML = `<p style="color:#ef4444;font-size:12px;">${err.message}</p>`;
    }
  }

  window.BLFShop = {
    open() {
      const dlg = ensureShopModal();
      dlg.showModal();
      loadShopItems();
    },
    updateXpBar,
  };

  window.addEventListener('DOMContentLoaded', () => {
    ensureXpBar();
    const btn = document.getElementById('btnStore');
    const dockBtn = document.getElementById('dockStore');
    if (btn) btn.onclick = () => window.BLFShop.open();
    if (dockBtn) dockBtn.onclick = () => window.BLFShop.open();
    setTimeout(() => {
      const p = window.BLFAuth?.getProfile?.()?.profile;
      if (p) updateXpBar(p);
    }, 900);
  });
})();
