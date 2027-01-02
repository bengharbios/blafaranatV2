// garage/friends.js — Friends Search, Requests, Presence, Block/Report & 60s Game Invites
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

  function ensureFriendsModal() {
    if (document.getElementById('blfFriendsModal')) return document.getElementById('blfFriendsModal');
    const dlg = document.createElement('dialog');
    dlg.id = 'blfFriendsModal';
    dlg.style.cssText = 'border:none;background:none;padding:0;max-width:460px;width:94vw;z-index:95;';
    dlg.innerHTML = `
      <div class="carte" style="padding:16px 18px;max-height:85vh;overflow-y:auto;">
        <button id="frCloseX" type="button" style="position:absolute;top:12px;left:12px;width:30px;height:30px;border-radius:8px;border:1px solid var(--line);background:rgba(255,255,255,.08);color:var(--txt);cursor:pointer;">✕</button>
        <h3 style="margin:0 0 4px;">👥 الأصدقاء ودعوة اللعب</h3>
        <p class="sub" style="margin-bottom:10px;">ابحث بالمعرّف (8 أرقام) أو اسم المستخدم، وأرسل دعوة لعب تنتهي خلال 60 ثانية</p>
        <div style="display:flex;gap:6px;margin-bottom:10px;">
          <input id="frSearchInput" placeholder="المعرّف أو اسم المستخدم..." style="flex:1;background:#0e1722;border:1px solid var(--line);border-radius:9px;padding:7px 10px;color:var(--txt);font-size:12.5px;" />
          <button id="frSearchBtn" class="mat-save" style="flex:0 0 auto;padding:0 14px;border:none;border-radius:9px;font-size:12.5px;cursor:pointer;">بحث</button>
        </div>
        <div id="frSearchRes" style="display:grid;gap:6px;margin-bottom:10px;"></div>
        <div style="font-size:12.5px;font-weight:800;color:var(--gold);margin-bottom:6px;">قائمة الأصدقاء والطلبات</div>
        <div id="frList" style="display:grid;gap:6px;max-height:240px;overflow-y:auto;"></div>
      </div>
    `;
    document.body.appendChild(dlg);
    dlg.querySelector('#frCloseX').onclick = () => dlg.close();
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.querySelector('#frSearchBtn').onclick = searchPlayers;
    return dlg;
  }

  async function searchPlayers() {
    const q = document.getElementById('frSearchInput')?.value?.trim();
    const box = document.getElementById('frSearchRes');
    if (!q || !box) return;
    box.innerHTML = '<p style="color:var(--dim);font-size:12px;">جاري البحث...</p>';
    try {
      const data = await api('/api/friends?q=' + encodeURIComponent(q));
      const res = data.results || [];
      if (!res.length) {
        box.innerHTML = '<p style="color:var(--dim);font-size:12px;">لا توجد نتائج</p>';
        return;
      }
      box.innerHTML = res.map(p => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;border-radius:9px;background:rgba(255,255,255,.05);">
          <div><b>${p.displayName}</b> <small style="color:var(--dim)">#${p.publicId} · Lv.${p.level}</small></div>
          <button class="mat-save fr-add-btn" data-pid="${p.publicId}" style="flex:0 0 auto;padding:4px 10px;border:none;border-radius:8px;font-size:11.5px;cursor:pointer;">+ إضافة</button>
        </div>
      `).join('');
      box.querySelectorAll('.fr-add-btn').forEach(b => {
        b.onclick = async () => {
          try {
            await api('/api/friends', { method: 'POST', body: JSON.stringify({ action: 'request', targetPublicId: Number(b.dataset.pid) }) });
            window.__blfToast?.('✓ تم إرسال طلب الصداقة');
            loadFriends();
          } catch (err) {
            alert(err.message);
          }
        };
      });
    } catch (err) {
      box.innerHTML = `<p style="color:#ef4444;font-size:12px;">${err.message}</p>`;
    }
  }

  async function loadFriends() {
    const box = document.getElementById('frList');
    if (!box) return;
    box.innerHTML = '<p style="color:var(--dim);font-size:12px;">جاري التحميل...</p>';
    try {
      const data = await api('/api/friends');
      const list = data.friends || [];
      if (!list.length) {
        box.innerHTML = '<p style="color:var(--dim);font-size:12px;">لا يوجد أصدقاء بعد — أضف صديقك بالمعرّف!</p>';
        return;
      }
      box.innerHTML = list.map(f => {
        const dot = f.presence === 'online' ? '🟢 متصل' : '⚫ غير متصل';
        let btns = '';
        if (f.relationStatus === 'pending' && f.direction === 'incoming') {
          btns = `
            <button class="mat-save fr-act" data-act="accept" data-fid="${f.friendshipId}" style="padding:4px 9px;border:none;border-radius:7px;font-size:11px;cursor:pointer;">قبول</button>
            <button class="mat-close fr-act" data-act="reject" data-fid="${f.friendshipId}" style="padding:4px 9px;border:1px solid var(--line);border-radius:7px;font-size:11px;cursor:pointer;">رفض</button>
          `;
        } else if (f.relationStatus === 'accepted') {
          btns = `
            <button class="mat-save fr-inv" data-pid="${f.publicId}" style="padding:4px 9px;border:none;border-radius:7px;font-size:11px;cursor:pointer;">ادعُه للعب</button>
            <button class="mat-close fr-act" data-act="remove" data-fid="${f.friendshipId}" style="padding:4px 8px;border:1px solid var(--line);border-radius:7px;font-size:11px;cursor:pointer;">حذف</button>
            <button class="mat-close fr-act" data-act="block" data-fid="${f.friendshipId}" style="padding:4px 8px;border:1px solid #ef4444;color:#fca5a5;border-radius:7px;font-size:11px;cursor:pointer;">حظر</button>
          `;
        } else {
          btns = `<span style="font-size:11px;color:var(--dim);">${f.relationStatus}</span>`;
        }
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:8px 10px;border-radius:9px;background:rgba(255,255,255,.04);border:1px solid var(--line);">
            <div>
              <div style="font-weight:800;font-size:12.5px;">${f.displayName} <small style="color:var(--dim)">#${f.publicId}</small></div>
              <div style="font-size:11px;color:var(--dim);">${dot} · Lv.${f.level}</div>
            </div>
            <div style="display:flex;gap:4px;">${btns}</div>
          </div>
        `;
      }).join('');

      box.querySelectorAll('.fr-act').forEach(b => {
        b.onclick = async () => {
          await api('/api/friends', { method: 'POST', body: JSON.stringify({ action: b.dataset.act, friendshipId: b.dataset.fid }) });
          loadFriends();
        };
      });
      box.querySelectorAll('.fr-inv').forEach(b => {
        b.onclick = async () => {
          const roomCode = window.__coopActiveRoom || ('DZ' + Math.floor(100 + Math.random() * 899));
          try {
            await api('/api/friends/invite', {
              method: 'POST',
              body: JSON.stringify({ action: 'send', toPublicId: Number(b.dataset.pid), roomCode, mapId: 'n11' }),
            });
            window.__blfToast?.('📨 تم إرسال الدعوة (صالحة 60 ثانية)');
          } catch (err) {
            alert(err.message);
          }
        };
      });
    } catch (err) {
      box.innerHTML = `<p style="color:#ef4444;font-size:12px;">${err.message}</p>`;
    }
  }

  // Poll for incoming 60s game invites
  let shownInviteId = null;
  setInterval(async () => {
    if (!window.BLFAuth?.getProfile?.()) return;
    try {
      const data = await api('/api/friends/invite');
      const inv = (data.invites || [])[0];
      if (!inv || inv.id === shownInviteId) return;
      shownInviteId = inv.id;
      if (confirm(`🎮 دعوة لعب من ${inv.fromName} (#${inv.fromPublicId}) — هل تريد الانضمام للجولة؟`)) {
        await api('/api/friends/invite', { method: 'POST', body: JSON.stringify({ action: 'accept', inviteId: inv.id }) });
        location.href = `/garage/?coop=${encodeURIComponent(inv.roomCode)}&map=${encodeURIComponent(inv.mapId)}`;
      } else {
        await api('/api/friends/invite', { method: 'POST', body: JSON.stringify({ action: 'decline', inviteId: inv.id }) });
      }
    } catch {}
  }, 10000);

  window.BLFFriends = {
    open() {
      if (!window.BLFAuth?.getProfile?.()) {
        window.__blfToast?.('🔒 ميزة الأصدقاء تتطلب تسجيل الدخول');
        window.BLFAuth?.openModal?.();
        return;
      }
      const dlg = ensureFriendsModal();
      dlg.showModal();
      loadFriends();
    },
  };

  window.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('btnFriends');
    const dockBtn = document.getElementById('dockFriends');
    if (btn) btn.onclick = () => window.BLFFriends.open();
    if (dockBtn) dockBtn.onclick = () => window.BLFFriends.open();
    const dockAcc = document.getElementById('dockAccount');
    if (dockAcc) dockAcc.onclick = () => window.BLFAuth?.openModal?.();
  });
})();
