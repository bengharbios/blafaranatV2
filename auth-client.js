// auth-client.js — Client Account, Guest Migration, Profile, Wallet Ledger & Leaderboard
(() => {
  const GUEST_KEY = 'blf.guest.id';
  let currentSession = null;
  let currentProfile = null;
  let providers = { google: false, facebook: false, email: true, guest: true };
  let authUi = { google: true, facebook: true, email: true, guest: true };

  function getGuestId() {
    let id = localStorage.getItem(GUEST_KEY);
    if (!id) {
      id = 'G-' + Math.random().toString(36).slice(2, 10).toUpperCase();
      try { localStorage.setItem(GUEST_KEY, id); } catch {}
    }
    return id;
  }

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      ...opts,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || data.message || `HTTP ${res.status}`);
    return data;
  }

  async function collectLocalGuestPayload() {
    let guestBalance = 0;
    let guestBestScore = 0;
    const guestVehicles = [];
    try {
      const purse = JSON.parse(localStorage.getItem('tekhyat.purse') || '{}');
      guestBalance = Number(purse.da || 0);
      guestBestScore = Number(localStorage.getItem('tekhyat-n11-best') || 0);
      const looks = JSON.parse(localStorage.getItem('blf.carLook.all') || '{}');
      for (const [carId, lk] of Object.entries(looks)) {
        guestVehicles.push({
          carId,
          paintHex: lk.paint != null ? String(lk.paint) : null,
          roof: lk.roof || 'none',
        });
      }
    } catch {}
    return { action: 'migrate_guest', guestBalance, guestBestScore, guestVehicles };
  }

  async function refreshAuth() {
    try {
      const cfg = await fetch('/api/config').then(r => r.json()).catch(() => ({}));
      if (cfg?.providers) providers = cfg.providers;
      if (cfg?.authUi) authUi = cfg.authUi;
    } catch {}

    try {
      const sess = await fetch('/api/auth/get-session', { credentials: 'include' }).then(r => r.json());
      currentSession = sess?.user ? sess : null;
    } catch {
      currentSession = null;
    }

    if (currentSession?.user) {
      try {
        const data = await api('/api/profile');
        currentProfile = data;
        // Migrate guest progress once if localStorage has guest state
        if (!localStorage.getItem('blf.migrated.' + currentSession.user.id)) {
          const payload = await collectLocalGuestPayload();
          await api('/api/profile', { method: 'POST', body: JSON.stringify(payload) }).catch(() => {});
          localStorage.setItem('blf.migrated.' + currentSession.user.id, '1');
          currentProfile = await api('/api/profile');
        }
        // Sync server balance into HUD display (server remains source of truth)
        if (currentProfile?.wallet && typeof window.__blfSyncServerWallet === 'function') {
          window.__blfSyncServerWallet(currentProfile.wallet.balance);
        }
      } catch {}
    } else {
      currentProfile = null;
    }
    updateTopButton();
    return { session: currentSession, profile: currentProfile };
  }

  function updateTopButton() {
    const adminBtn = document.getElementById('btnAdminLink');
    const adminRoles = new Set(['owner', 'admin', 'moderator', 'support', 'content_editor', 'shop_manager']);
    const isLoggedIn = Boolean(currentProfile?.profile);
    if (adminBtn) {
      const role = currentProfile?.profile?.roleSlug;
      adminBtn.style.display = role && adminRoles.has(role) ? 'inline-flex' : 'none';
    }
    // Visual lock indicator on features restricted for Guests
    ['btnCoop', 'dockFriends', 'btnWilaya58'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.style.opacity = isLoggedIn ? '' : '0.52';
      if (!isLoggedIn && !el.dataset.origTitle) el.dataset.origTitle = el.title || '';
      el.title = isLoggedIn ? (el.dataset.origTitle || '') : '🔒 يتطلب تسجيل الدخول';
    });
    const xpLvl = document.getElementById('xpLvlTxt');
    const xpFill = document.getElementById('xpBarFill');
    if (xpLvl && !isLoggedIn) {
      xpLvl.textContent = 'زائر 🔒';
      if (xpFill) xpFill.style.width = '0%';
    } else if (isLoggedIn) {
      window.BLFShop?.updateXpBar?.(currentProfile.profile);
    }
    window.__blfRenderStrip?.();

    const btn = document.getElementById('dockAccount') || document.getElementById('btnAccount');
    if (!btn) return;
    const lbl = btn.querySelector('.btn-txt');
    if (isLoggedIn) {
      const p = currentProfile.profile;
      if (lbl) lbl.textContent = `${p.displayName} · #${p.publicId}`;
      btn.title = `المعرف: ${p.publicId} | المستوى: ${p.level}`;
    } else {
      if (lbl) lbl.textContent = 'حسابي (زائر)';
      btn.title = `وضع الزائر (${getGuestId()}) — سجل الدخول لحفظ تقدمك`;
    }
  }

  function ensureModal() {
    if (document.getElementById('blfAccountModal')) return document.getElementById('blfAccountModal');
    const dlg = document.createElement('dialog');
    dlg.id = 'blfAccountModal';
    dlg.style.cssText = 'border:none;background:none;padding:0;max-width:440px;width:94vw;z-index:95;';
    dlg.innerHTML = `
      <div class="carte" style="padding:16px 18px;max-height:86vh;overflow-y:auto;">
        <button id="accCloseX" type="button" style="position:absolute;top:12px;left:12px;width:30px;height:30px;border-radius:8px;border:1px solid var(--line);background:rgba(255,255,255,.08);color:var(--txt);cursor:pointer;">✕</button>
        <h3 style="margin:0 0 4px;">👤 الحساب والملف الشخصي</h3>
        <p class="sub" id="accSub" style="margin-bottom:10px;">سجّل الدخول لمزامنة الرصيد والمركبات والسكور بين الأجهزة</p>

        <div style="display:flex;gap:6px;margin-bottom:12px;">
          <button class="mat-close acc-tab on" data-tab="auth" style="padding:7px 10px;font-size:12px;">الحساب</button>
          <button class="mat-close acc-tab" data-tab="wallet" style="padding:7px 10px;font-size:12px;">سجل الرصيد</button>
          <button class="mat-close acc-tab" data-tab="leaders" style="padding:7px 10px;font-size:12px;">المتصدرون</button>
        </div>

        <div id="accTabAuth"></div>
        <div id="accTabWallet" style="display:none;"></div>
        <div id="accTabLeaders" style="display:none;"></div>
      </div>
    `;
    document.body.appendChild(dlg);
    dlg.querySelector('#accCloseX').onclick = () => dlg.close();
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.querySelectorAll('.acc-tab').forEach(b => {
      b.onclick = () => {
        dlg.querySelectorAll('.acc-tab').forEach(x => x.classList.toggle('on', x === b));
        const t = b.dataset.tab;
        dlg.querySelector('#accTabAuth').style.display = t === 'auth' ? 'block' : 'none';
        dlg.querySelector('#accTabWallet').style.display = t === 'wallet' ? 'block' : 'none';
        dlg.querySelector('#accTabLeaders').style.display = t === 'leaders' ? 'block' : 'none';
        if (t === 'wallet') renderWalletTab();
        if (t === 'leaders') renderLeadersTab();
      };
    });
    return dlg;
  }

  function renderAuthTab() {
    const box = document.getElementById('accTabAuth');
    if (!box) return;
    if (currentProfile?.profile) {
      const p = currentProfile.profile;
      const w = currentProfile.wallet || { balance: 0 };
      box.innerHTML = `
        <div style="background:rgba(250,204,21,.08);border:1px solid rgba(250,204,21,.35);border-radius:12px;padding:10px 12px;margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <b>${p.displayName}</b>
            <span style="color:var(--gold);font-weight:900;">ID: ${p.publicId}</span>
          </div>
          <div style="font-size:12px;color:var(--dim);margin-top:4px;">
            المستوى ${p.level} · الخبرة ${p.xp} XP · الرصيد ${w.balance} دج · أعلى سكور ${p.bestScore}
          </div>
        </div>
        <div class="mat-grid">
          <div class="mat-field"><label>اسم المستخدم (فريد)</label><input id="pfUsername" value="${p.username || ''}" /></div>
          <div class="mat-field"><label>الاسم الظاهر</label><input id="pfName" value="${p.displayName || ''}" /></div>
          <div class="mat-field"><label>رقم الهاتف (اختياري)</label><input id="pfPhone" value="${p.phone || ''}" /></div>
          <div class="mat-field"><label>الولاية</label><input id="pfWilaya" maxlength="2" value="${p.wilayaCode || '16'}" /></div>
        </div>
        <div class="mat-actions">
          <button class="mat-close" id="accLogoutBtn">تسجيل الخروج</button>
          <button class="mat-save" id="accSavePfBtn">✓ حفظ الملف</button>
        </div>
      `;
      box.querySelector('#accSavePfBtn').onclick = async () => {
        try {
          await api('/api/profile', {
            method: 'PATCH',
            body: JSON.stringify({
              username: box.querySelector('#pfUsername').value.trim(),
              displayName: box.querySelector('#pfName').value.trim(),
              phone: box.querySelector('#pfPhone').value.trim() || null,
              wilayaCode: box.querySelector('#pfWilaya').value.trim(),
            }),
          });
          await refreshAuth();
          renderAuthTab();
          window.__blfToast?.('✓ تم حفظ الملف الشخصي');
        } catch (err) {
          alert(err.message);
        }
      };
      box.querySelector('#accLogoutBtn').onclick = async () => {
        await api('/api/auth/sign-out', { method: 'POST', body: '{}' }).catch(() => {});
        await refreshAuth();
        renderAuthTab();
      };
      return;
    }

    box.innerHTML = `
      <div style="display:flex;gap:8px;margin-bottom:10px;">
        ${authUi.google ? '<button class="mat-close" id="btnGoogle" style="flex:1;padding:9px;border-radius:10px;border:1px solid var(--line);color:var(--txt);cursor:pointer;">G جوجل</button>' : ''}
        ${authUi.facebook ? '<button class="mat-close" id="btnFacebook" style="flex:1;padding:9px;border-radius:10px;border:1px solid var(--line);color:var(--txt);cursor:pointer;">f فيسبوك</button>' : ''}
      </div>
      ${authUi.email ? `
      <div class="mat-grid">
        <div class="mat-field" style="grid-column:span 2;"><label>البريد الإلكتروني</label><input id="authEmail" type="email" placeholder="name@example.com" /></div>
        <div class="mat-field"><label>كلمة المرور</label><input id="authPass" type="password" placeholder="••••••••" /></div>
        <div class="mat-field"><label>الاسم (للتسجيل الجديد)</label><input id="authName" type="text" placeholder="سائق جزائري" /></div>
      </div>
      <div class="mat-actions">
        <button class="mat-close" id="btnEmailSignUp">إنشاء حساب</button>
        <button class="mat-save" id="btnEmailSignIn">تسجيل الدخول</button>
      </div>
      <div style="margin-top:8px;text-align:center;">
        <button id="btnForgotPass" type="button" style="background:none;border:none;color:var(--dim);font-size:12px;cursor:pointer;text-decoration:underline;">نسيت كلمة المرور؟</button>
      </div>` : '<p style="color:var(--dim);font-size:12.5px;">الدخول بالبريد معطّل حالياً من لوحة التحكم.</p>'}
    `;

    const social = async (provider) => {
      try {
        const res = await api('/api/auth/sign-in/social', {
          method: 'POST',
          body: JSON.stringify({ provider, callbackURL: location.href }),
        });
        if (res.url) location.href = res.url;
      } catch (err) {
        alert('مزود ' + provider + ' غير مفعّل في متغيرات البيئة بعد: ' + err.message);
      }
    };
    const gBtn = box.querySelector('#btnGoogle');
    const fBtn = box.querySelector('#btnFacebook');
    if (gBtn) gBtn.onclick = () => social('google');
    if (fBtn) fBtn.onclick = () => social('facebook');

    if (authUi.email) {
      box.querySelector('#btnEmailSignIn').onclick = async () => {
        try {
          await api('/api/auth/sign-in/email', {
            method: 'POST',
            body: JSON.stringify({
              email: box.querySelector('#authEmail').value.trim(),
              password: box.querySelector('#authPass').value,
            }),
          });
          await refreshAuth();
          renderAuthTab();
          window.__blfToast?.('✓ تم تسجيل الدخول بنجاح');
        } catch (err) {
          alert(err.message);
        }
      };
      box.querySelector('#btnEmailSignUp').onclick = async () => {
        try {
          await api('/api/auth/sign-up/email', {
            method: 'POST',
            body: JSON.stringify({
              email: box.querySelector('#authEmail').value.trim(),
              password: box.querySelector('#authPass').value,
              name: box.querySelector('#authName').value.trim() || 'سائق جديد',
            }),
          });
          await refreshAuth();
          renderAuthTab();
          window.__blfToast?.('✓ تم إنشاء الحساب وتخصيص معرّفك التسلسلي!');
        } catch (err) {
          alert(err.message);
        }
      };
      box.querySelector('#btnForgotPass').onclick = async () => {
        const email = box.querySelector('#authEmail').value.trim();
        if (!email) return alert('أدخل بريدك الإلكتروني أولاً');
        try {
          await api('/api/auth/forget-password', {
            method: 'POST',
            body: JSON.stringify({ email, redirectTo: location.href }),
          });
          window.__blfToast?.('📧 تم إرسال رابط استعادة كلمة المرور');
        } catch (err) {
          alert(err.message);
        }
      };
    }
  }

  async function renderWalletTab() {
    const box = document.getElementById('accTabWallet');
    if (!box) return;
    if (!currentSession?.user) {
      box.innerHTML = '<p style="color:var(--dim);font-size:13px;">سجّل الدخول لعرض سجل حركات الرصيد الموثق من الخادم.</p>';
      return;
    }
    box.innerHTML = '<p style="color:var(--dim);font-size:12px;">جاري التحميل...</p>';
    try {
      const data = await api('/api/wallet');
      const rows = (data.transactions || []).map(tx => `
        <div class="row" style="font-size:12px;">
          <span>${tx.reason}</span>
          <b style="color:${tx.amount >= 0 ? '#55e6c2' : '#ef4444'}">${tx.amount >= 0 ? '+' : ''}${tx.amount} دج</b>
        </div>
      `).join('');
      box.innerHTML = `
        <div style="margin-bottom:8px;font-weight:800;color:var(--gold);">الرصيد الحالي: ${data.wallet.balance} دج</div>
        <div style="max-height:240px;overflow-y:auto;">${rows || '<p style="color:var(--dim);">لا توجد حركات بعد</p>'}</div>
      `;
    } catch (err) {
      box.innerHTML = `<p style="color:#ef4444;">${err.message}</p>`;
    }
  }

  async function renderLeadersTab() {
    const box = document.getElementById('accTabLeaders');
    if (!box) return;
    box.innerHTML = '<p style="color:var(--dim);font-size:12px;">جاري التحميل...</p>';
    try {
      const data = await api('/api/leaderboard');
      const rows = (data.leaders || []).map((p, idx) => `
        <div class="row" style="font-size:12px;">
          <span>#${idx + 1} ${p.displayName} <small style="color:var(--dim)">(${p.publicId})</small></span>
          <b style="color:var(--gold);">${p.bestScore} نقطة · Lv.${p.level}</b>
        </div>
      `).join('');
      box.innerHTML = `<div style="max-height:260px;overflow-y:auto;">${rows || '<p style="color:var(--dim);">لا يوجد متصدرون بعد</p>'}</div>`;
    } catch (err) {
      box.innerHTML = `<p style="color:#ef4444;">${err.message}</p>`;
    }
  }

  window.BLFAuth = {
    refresh: refreshAuth,
    openModal() {
      const dlg = ensureModal();
      renderAuthTab();
      dlg.showModal();
    },
    getProfile: () => currentProfile,
    getGuestId,
  };

  window.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('dockAccount') || document.getElementById('btnAccount');
    if (btn) btn.onclick = () => window.BLFAuth.openModal();
    refreshAuth().then(() => {
      if (sessionStorage.getItem('blf_open_account') === '1') {
        sessionStorage.removeItem('blf_open_account');
        window.BLFAuth.openModal();
      }
    });
  });
})();
