// coop-sync.js — Real-time Co-op Friend Sync (WebRTC PeerJS + BroadcastChannel fallback)
(() => {
  const PEER_CDN = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
  const STORAGE_KEY = 'blf.coop.session';
  const LINK_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

  function loadPeerJs() {
    if (window.Peer) return Promise.resolve(window.Peer);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = PEER_CDN;
      s.async = true;
      s.onload = () => (window.Peer ? resolve(window.Peer) : reject(new Error('PeerJS missing')));
      s.onerror = () => reject(new Error('PeerJS load failed'));
      document.head.appendChild(s);
    });
  }

  class CoopClient {
    constructor() {
      this.room = null;
      this.role = null; // 'host' | 'guest'
      this.peer = null;
      this.conn = null;
      this.activePeerId = null;
      this.bc = null;
      this.connected = false;
      this.listeners = new Set();
      this._retryTimer = null;
      this._relayTimer = null;
      this._lastOutbound = null;
      this._destroyed = false;
    }

    onMessage(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    emit(msg) {
      for (const fn of this.listeners) {
        try { fn(msg); } catch {}
      }
    }

    saveSession(room, role, mapId, carName, extra = {}) {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
          room, role, mapId, carName, ts: Date.now(), ...extra
        }));
      } catch {}
    }

    readSession() {
      try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    }

    clearSession() {
      try { sessionStorage.removeItem(STORAGE_KEY); } catch {}
    }

    send(payload) {
      const msg = { ...payload, _from: this.role, _ts: Date.now() };
      if (msg.type === 'lobby' || msg.type === 'ready' || msg.type === 'state' || msg.type === 'countdown' || msg.type === 'crash' || msg.type === 'host_left') {
        this._lastOutbound = msg;
      }
      if (this.bc) {
        try { this.bc.postMessage(msg); } catch {}
      }
      if (this.conn && this.conn.open) {
        try { this.conn.send(msg); } catch {}
      } else if (this.room && (msg.type === 'countdown' || msg.type === 'ready' || msg.type === 'crash' || msg.type === 'host_left')) {
        // Immediate server relay push for critical events when WebRTC P2P is not open
        fetch(`/api/coop/room?code=${encodeURIComponent(this.room)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: this.role, payload: msg }),
        }).catch(() => {});
      }
    }

    async connect(roomCode, role, onStatus) {
      this.disconnect();
      this._destroyed = false;
      this.room = String(roomCode).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      this.role = role;
      this.connected = false;
      this.activePeerId = null;

      // 1. Same-device instant BroadcastChannel
      try {
        this.bc = new BroadcastChannel('blf-coop-' + this.room);
        this.bc.onmessage = (ev) => {
          if (!ev.data || ev.data._from === this.role) return;
          if (!this.connected) {
            this.connected = true;
            onStatus && onStatus('connected');
          }
          this.emit(ev.data);
        };
        this.send({ type: 'hello' });
      } catch {}

      // 2. Cross-device WebRTC via PeerJS
      try {
        onStatus && onStatus('connecting');
        const Peer = await loadPeerJs();
        const scope = location.pathname.includes('garage') ? 'g' : 'd';
        const myId = `blf-${this.room}-${this.role}-${scope}`;
        const targetId = `blf-${this.room}-${this.role === 'host' ? 'guest' : 'host'}-${scope}`;

        this.peer = new Peer(myId, { debug: 0 });
        this.peer.on('open', () => {
          if (this.role === 'guest') {
            this.tryDial(targetId, onStatus);
          } else {
            onStatus && onStatus('waiting');
          }
        });
        this.peer.on('connection', (c) => {
          // Reject 3rd player if already connected to a different peer
          if (this.role === 'host' && this.connected && this.conn?.open && this.activePeerId && c.peer !== this.activePeerId) {
            c.on('open', () => {
              try { c.send({ type: 'room_full' }); } catch {}
              setTimeout(() => { try { c.close(); } catch {} }, 200);
            });
            return;
          }
          this.bindConn(c, onStatus);
        });
        this.peer.on('error', () => {
          if (!this._destroyed && this.role === 'guest' && !this.connected) {
            clearTimeout(this._retryTimer);
            this._retryTimer = setTimeout(() => this.tryDial(targetId, onStatus), 1800);
          }
        });
        this.peer.on('disconnected', () => {
          if (!this._destroyed && this.peer && !this.peer.destroyed) {
            try { this.peer.reconnect(); } catch {}
          }
        });
      } catch {
        onStatus && onStatus('waiting');
      }

      // 3. Guaranteed Server Relay fallback (works across 4G/NAT when WebRTC P2P is blocked)
      const relayTick = async () => {
        if (this._destroyed || !this.room) return;
        // Skip relay polling if WebRTC P2P is already connected and open
        if (this.conn && this.conn.open) return;
        try {
          const res = await fetch(`/api/coop/room?code=${encodeURIComponent(this.room)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              role: this.role,
              payload: this._lastOutbound || { type: 'hello', _from: this.role, _ts: Date.now() },
            }),
          });
          if (!res.ok) return;
          const data = await res.json();
          if (data.peer && data.peer._from !== this.role) {
            if (!this.connected) {
              this.connected = true;
              onStatus && onStatus('connected');
            }
            this.emit(data.peer);
          }
        } catch {}
      };
      clearInterval(this._relayTimer);
      this._relayTimer = setInterval(relayTick, location.pathname.includes('garage') ? 1100 : 280);
      setTimeout(relayTick, 150);
    }

    tryDial(targetId, onStatus) {
      if (this._destroyed || !this.peer || this.peer.destroyed || this.connected) return;
      const c = this.peer.connect(targetId, { reliable: false });
      this.bindConn(c, onStatus);
    }

    bindConn(c, onStatus) {
      this.conn = c;
      this.activePeerId = c.peer;
      c.on('open', () => {
        this.connected = true;
        onStatus && onStatus('connected');
        this.send({ type: 'hello' });
      });
      c.on('data', (data) => {
        if (!data) return;
        if (data.type === 'room_full') {
          this.emit({ type: 'room_full' });
          this.disconnect();
          return;
        }
        this.connected = true;
        this.emit(data);
      });
      c.on('close', () => {
        this.connected = false;
        onStatus && onStatus('disconnected');
        if (!this._destroyed && this.role === 'guest') {
          const scope = location.pathname.includes('garage') ? 'g' : 'd';
          const targetId = `blf-${this.room}-host-${scope}`;
          clearTimeout(this._retryTimer);
          this._retryTimer = setTimeout(() => this.tryDial(targetId, onStatus), 2000);
        }
      });
    }

    disconnect() {
      this._destroyed = true;
      clearTimeout(this._retryTimer);
      clearInterval(this._relayTimer);
      this.connected = false;
      this.activePeerId = null;
      if (this.bc) { try { this.bc.close(); } catch {} this.bc = null; }
      if (this.conn) { try { this.conn.close(); } catch {} this.conn = null; }
      if (this.peer) { try { this.peer.destroy(); } catch {} this.peer = null; }
    }
  }

  window.BLFCoop = new CoopClient();

  /* ===== Driving Mode Auto-Attach (when active in /game/ or /yemen-simulator/) ===== */
  const path = location.pathname;
  const isDrivingPage = path.startsWith('/game') || path.includes('/yemen-simulator/play/');
  if (!isDrivingPage) return;

  const urlParams = new URLSearchParams(location.search);
  const room = urlParams.get('coop');
  if (!room) {
    // Solo mode: clear any leftover co-op session so solo results/crash screen work normally
    window.BLFCoop.clearSession();
    return;
  }
  const sess = window.BLFCoop.readSession();
  const role = urlParams.get('role') || (sess && sess.role) || 'host';
  const linkTs = Number(urlParams.get('t') || 0);

  const myPlayerName = (sess && sess.playerName) || (role === 'host' ? 'المضيف' : 'صديقك');

  // 5. Compact single-line status bar positioned cleanly BELOW the rearview mirror (.mir)
  const hud = document.createElement('div');
  hud.id = 'blf-coop-hud';
  hud.style.cssText = 'position:fixed;top:74px;left:50%;transform:translateX(-50%);z-index:120;background:rgba(12,20,30,0.85);border:1px solid rgba(250,204,21,0.7);border-radius:999px;padding:3px 11px;color:#f8fafc;font:700 11px/1.3 Cairo,system-ui,sans-serif;display:flex;align-items:center;gap:8px;white-space:nowrap;max-width:min(90vw,360px);overflow:hidden;text-overflow:ellipsis;backdrop-filter:blur(8px);box-shadow:0 3px 10px rgba(0,0,0,.35);pointer-events:none;';
  hud.innerHTML = `
    <span id="coopStatusDot">🟡 (${room})</span>
    <span id="coopFriendInfo" style="color:#facc15;display:none"></span>
  `;
  document.body.appendChild(hud);

  function positionHudBelowMirror() {
    const mir = document.querySelector('.mir');
    if (mir) {
      const r = mir.getBoundingClientRect();
      if (r.height > 10 && r.height < 140 && r.bottom > 10) {
        hud.style.top = `${Math.round(r.bottom + 5)}px`;
        return;
      }
    }
    hud.style.top = '10px';
  }

  // Shared Loss / Disconnect / Room-Full Modal
  const lossModal = document.createElement('div');
  lossModal.id = 'blf-coop-loss';
  lossModal.style.cssText = 'position:fixed;inset:0;z-index:200;background:rgba(5,10,16,0.84);backdrop-filter:blur(10px);display:none;place-items:center;padding:16px;font-family:Cairo,system-ui,sans-serif;';
  lossModal.innerHTML = `
    <div style="background:#121c27;border:2px solid #ef4444;border-radius:18px;padding:22px;max-width:360px;width:100%;text-align:center;color:#f8fafc;box-shadow:0 20px 50px rgba(0,0,0,.6);">
      <div id="coopModalIcon" style="font-size:36px;margin-bottom:6px;">💥</div>
      <h2 id="coopLossTitle" style="margin:0 0 8px;color:#ef4444;font-weight:900;font-size:18px;">انتهت الجولة المشتركة!</h2>
      <p id="coopLossDesc" style="margin:0 0 16px;color:#cbd5e1;font-size:13px;">خسر أحدكما فخسر كلاكما — ابقيا معاً على الطريق!</p>
      <div style="display:flex;gap:10px;">
        <button id="coopRetryBtn" style="flex:1;border:none;border-radius:12px;padding:10px;background:#facc15;color:#111827;font:900 13.5px Cairo,sans-serif;cursor:pointer;">🔄 إعادة معاً</button>
        <a href="/garage/" style="flex:1;border:1px solid rgba(255,255,255,.2);border-radius:12px;padding:10px;background:rgba(255,255,255,.08);color:#f8fafc;font:800 13.5px Cairo,sans-serif;text-decoration:none;display:grid;place-items:center;">🏠 الكراج</a>
      </div>
    </div>
  `;
  document.body.appendChild(lossModal);

  function showNoticeModal(icon, title, desc, showRetry = false) {
    lossModal.style.display = 'grid';
    document.getElementById('coopModalIcon').textContent = icon;
    document.getElementById('coopLossTitle').textContent = title;
    document.getElementById('coopLossDesc').textContent = desc;
    document.getElementById('coopRetryBtn').style.display = showRetry ? 'block' : 'none';
  }

  // Expired link check (if Guest opened a link older than 2 hours)
  if (role === 'guest' && linkTs && Date.now() - linkTs > LINK_TTL_MS) {
    showNoticeModal('⏳', 'انتهت صلاحية رابط الجولة', 'اطلب من صديقك إنشاء غرفة جديدة من الكراج.', false);
    return;
  }

  // 5. Move Exit button into Pause menu (#pause) with confirmation
  let pauseExitInjected = false;
  function ensurePauseExitButton() {
    if (pauseExitInjected) return;
    const pauseRow = document.querySelector('#pause .row');
    if (!pauseRow) return;
    pauseExitInjected = true;
    const btn = document.createElement('button');
    btn.id = 'coopPauseExitBtn';
    btn.textContent = 'خروج من الثنائي';
    btn.style.cssText = 'border:1px solid #ef4444;color:#fca5a5;';
    btn.onclick = () => {
      if (!confirm('هل تريد الخروج من الجولة الثنائية والعودة إلى الكراج؟')) return;
      if (role === 'host') window.BLFCoop.send({ type: 'host_left' });
      window.BLFCoop.clearSession();
      window.BLFCoop.disconnect();
      location.href = '/garage/';
    };
    pauseRow.appendChild(btn);
  }

  // Minimap friend dot (NEVER overwrite .mini's CSS position!)
  let miniDot = null;
  function updateMinimapDot(ds, dx) {
    const mini = document.querySelector('.mini');
    if (!mini) return;
    if (!miniDot) {
      miniDot = document.createElement('span');
      miniDot.id = 'blf-mini-friend-dot';
      miniDot.style.cssText = 'position:absolute;width:8px;height:8px;border-radius:50%;background:#38bdf8;border:1.5px solid #fff;box-shadow:0 0 8px #38bdf8;pointer-events:none;transform:translate(-50%,-50%);z-index:5;display:none;';
      mini.appendChild(miniDot);
    }
    const clampedS = Math.max(-90, Math.min(90, ds));
    const clampedX = Math.max(-12, Math.min(12, dx));
    miniDot.style.display = 'block';
    miniDot.style.left = `${50 + (clampedX / 14) * 32}%`;
    miniDot.style.top = `${58 - (clampedS / 100) * 42}%`;
  }

  let sharedLost = false;
  let friendState = null;
  let friendView = null;
  let friendMesh = null;
  let friendCarLoading = false;
  let friendCarIdApplied = null;
  let friendPaintApplied = null;
  let friendNameApplied = null;
  let seedApplied = false;
  let spawnAdjusted = false;
  let curFriendS = null;
  let curFriendX = 0;
  let curFriendPsi = 0;
  let lastFrameTs = performance.now();
  let lastRxTs = 0;
  let everConnected = false;

  function hashRoom(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) || 1337;
  }
  const roomSeed = hashRoom(room);

  function getMyPaintHex(g) {
    try {
      const carId = g?.spec?.id;
      const saved = carId ? JSON.parse(localStorage.getItem('blf.carLook.' + carId) || 'null') : null;
      if (saved && saved.paint != null) {
        return typeof saved.paint === 'number'
          ? '#' + saved.paint.toString(16).padStart(6, '0')
          : saved.paint;
      }
      const p = g?.spec?.paints?.[g?.paint ?? 0];
      if (typeof p === 'number') return '#' + p.toString(16).padStart(6, '0');
      if (typeof p === 'string') return p;
    } catch {}
    return null;
  }

  function applyPaintHex(root, hex) {
    if (!root || !hex) return;
    root.traverse(o => {
      if (!o.isMesh || !o.material) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach(m => {
        const mn = (m.name || o.name || '').toLowerCase();
        if (m.color && (mn.includes('paint') || mn.includes('body') || mn.includes('carpaint'))) {
          m.color.set(hex);
        }
      });
    });
  }

  function makeFriendNameSprite(name) {
    const c = document.createElement('canvas');
    c.width = 320; c.height = 56;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(10, 16, 26, 0.85)';
    ctx.beginPath();
    ctx.roundRect(4, 4, 312, 48, 10);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 26px Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((name || 'صديقك').slice(0, 16), 160, 29);

    const THREE_REF = friendMesh?.position?.constructor ? null : null;
    // Use sprite constructor via existing scene objects or Three texture from g.view
    return c;
  }

  function attachNameplateToMesh(g, root, name) {
    if (!root || !g?.scene) return;
    const old = root.getObjectByName('blfFriendNameTag');
    if (old) root.remove(old);
    // Find Sprite & CanvasTexture constructors from Three.js scene/camera or g.view
    const canvas = makeFriendNameSprite(name);
    // Create sprite using Three.js Sprite if exposed on THREE or via existing sprite in scene
    let SpriteCls = window.THREE?.Sprite;
    let SpriteMatCls = window.THREE?.SpriteMaterial;
    let TexCls = window.THREE?.CanvasTexture;
    if (!SpriteCls && g.view?.shadowBlob?.constructor) {
      // Fallback: find Sprite in scene or skip if unavailable
      g.scene.traverse(o => {
        if (!SpriteCls && o.isSprite) {
          SpriteCls = o.constructor;
          SpriteMatCls = o.material?.constructor;
          TexCls = o.material?.map?.constructor;
        }
      });
    }
    if (!SpriteCls || !SpriteMatCls || !TexCls) return;
    const tex = new TexCls(canvas);
    tex.needsUpdate = true;
    const spr = new SpriteCls(new SpriteMatCls({ map: tex, depthTest: false, transparent: true }));
    spr.name = 'blfFriendNameTag';
    spr.scale.set(2.1, 0.38, 1);
    spr.position.set(0, 2.05, 0);
    spr.renderOrder = 10;
    root.add(spr);
  }

  function triggerSharedLoss(who) {
    if (sharedLost) return;
    sharedLost = true;
    showNoticeModal(
      '💥',
      who === 'self' ? 'خسرتَ وخسر صديقك معك!' : 'خسر صديقك — انتهت الجولة!',
      'خسر أحدكما فخسر كلاكما — القاعدة الثنائية: ابقيا معاً على الطريق!',
      true
    );
    try {
      if (window.__tekhyat?.game?.state === 'driving') window.__tekhyat.game.action('pause');
    } catch {}
  }

  document.getElementById('coopRetryBtn').onclick = () => {
    window.BLFCoop.send({ type: 'restart' });
    location.reload();
  };

  window.addEventListener('beforeunload', () => {
    if (role === 'host') window.BLFCoop.send({ type: 'host_left' });
  });

  window.BLFCoop.connect(room, role, (status) => {
    const dot = document.getElementById('coopStatusDot');
    if (status === 'connected') {
      everConnected = true;
      lastRxTs = performance.now();
      dot.textContent = `🟢 متصل (${room})`;
    } else if (status === 'disconnected') {
      dot.textContent = `🟡 انقطع الاتصال — جاري إعادة المحاولة...`;
    }
  });

  // Check if Guest link failed to find Host within 18s
  if (role === 'guest') {
    setTimeout(() => {
      if (!everConnected && !sharedLost) {
        document.getElementById('coopStatusDot').textContent = `🔴 المضيف غير متصل (${room})`;
      }
    }, 18000);
  }

  let glassPatched = false;
  function ensureMirrorEnabled(g) {
    if (glassPatched || !g) return;
    glassPatched = true;
    try {
      const remeasure = () => { try { g.mirror?.measure(); } catch {} };
      remeasure();
      setTimeout(remeasure, 150);
      window.addEventListener('resize', remeasure);
      Object.defineProperty(g, 'glass', {
        get() {
          if ((this.state !== 'driving' && this.state !== 'paused') || this.freeCam) return false;
          const b = this.mirror?.box;
          return Boolean(b && b.w > 40 && b.w <= 420 && b.h > 20 && b.h <= 120);
        },
        configurable: true,
      });
    } catch {}
  }

  // 2. Guest traffic reconciliation helper (smooth, non-stuttering)
  function reconcileTrafficFromHost(g, hostCars, hostS) {
    try {
      if (!g?.sim?.cars || !Array.isArray(hostCars)) return;
      const cars = g.sim.cars;
      const byId = new Map(cars.map(c => [c.id, c]));
      const hostIds = new Set();
      let spawnedThisTick = 0;

      for (const hc of hostCars) {
        hostIds.add(hc.id);
        const local = byId.get(hc.id);
        if (local && local.kind === hc.kind) {
          const ds = hc.s - local.s;
          if (Math.abs(ds) > 22) local.s = hc.s;
          else local.s += ds * 0.25;
          local.x += (hc.x - local.x) * 0.35;
          local.v += (hc.v - local.v) * 0.35;
          local.lane = hc.lane;
          local.toLane = hc.lane;
          if (typeof hc.color === 'number') local.color = hc.color;
        } else if (!local && spawnedThisTick < 3 && typeof g.sim.place === 'function' && cars.length < (g.sim.maxCars || 46)) {
          g.sim.place(hc.kind, hc.lane, hc.s, hc.v, false, 'calm', 1);
          spawnedThisTick++;
          const added = cars[cars.length - 1];
          if (added) {
            added.id = hc.id;
            added.x = hc.x;
            added.fromX = hc.x;
            if (typeof hc.color === 'number') added.color = hc.color;
          }
        }
      }

      if (typeof hostS === 'number' && hostCars.length < 28) {
        for (let i = cars.length - 1; i >= 0; i--) {
          const c = cars[i];
          if (Math.abs(c.s - hostS) < 160 && !hostIds.has(c.id)) {
            cars.splice(i, 1);
          }
        }
      }
    } catch {}
  }

  window.BLFCoop.onMessage((msg) => {
    lastRxTs = performance.now();
    if (msg.type === 'hello') {
      everConnected = true;
      document.getElementById('coopStatusDot').textContent = `🟢 متصل (${room})`;
    } else if (msg.type === 'room_full') {
      showNoticeModal('🚫', 'الغرفة ممتلئة', 'هذه الجولة الثنائية تضم لاعبين بالفعل.', false);
    } else if (msg.type === 'host_left') {
      showNoticeModal('🚪', 'غادر المضيف الجولة', 'انتهت الجلسة لأن منشئ الجولة خرج إلى الكراج.', false);
      try {
        if (window.__tekhyat?.game?.state === 'driving') window.__tekhyat.game.action('pause');
      } catch {}
    } else if (msg.type === 'state') {
      everConnected = true;
      friendState = { ...msg, _rxTs: performance.now() };
      if (curFriendS === null && typeof msg.s === 'number') {
        curFriendS = msg.s;
        curFriendX = msg.x || 0;
        curFriendPsi = msg.psi || 0;
      }
      if (role === 'guest' && msg.traffic) {
        reconcileTrafficFromHost(window.__tekhyat?.game, msg.traffic, msg.s);
      }
      const info = document.getElementById('coopFriendInfo');
      info.style.display = 'inline';
      const snap = window.__tekhyat?.snapshot?.();
      let distTxt = '';
      if (snap && typeof msg.s === 'number') {
        const diff = Math.round(msg.s - snap.s);
        distTxt = diff > 1 ? ` · أمامك ${diff} م` : diff < -1 ? ` · خلفك ${Math.abs(diff)} م` : ' · بجانبك';
      }
      info.textContent = `🚗 ${msg.playerName || 'صديقك'}: ${Math.round(msg.kmh || 0)} كم/س${distTxt}`;
    } else if (msg.type === 'crash') {
      triggerSharedLoss('friend');
    } else if (msg.type === 'restart') {
      location.reload();
    }
  });

  // 1. Load Friend's REAL car model (their carId + their paintHex + their nameplate)
  async function ensureFriendCarInScene(g) {
    const scene = g?.scene;
    if (!scene || !g?.view) return null;

    const targetCarId = friendState?.carId || g.spec?.id;
    const targetPaint = friendState?.paintHex || null;
    const targetName = friendState?.playerName || 'صديقك';

    if (friendMesh && friendCarIdApplied === targetCarId) {
      if (targetPaint && friendPaintApplied !== targetPaint) {
        friendPaintApplied = targetPaint;
        if (friendView?.setPaint) friendView.setPaint(targetPaint);
        else applyPaintHex(friendMesh, targetPaint);
      }
      if (friendNameApplied !== targetName) {
        friendNameApplied = targetName;
        attachNameplateToMesh(g, friendMesh, targetName);
      }
      return friendMesh;
    }

    if (friendCarLoading) return friendMesh;
    friendCarLoading = true;
    try {
      const carSpec = window.__tekhyat?.carById?.(targetCarId) || g.spec;
      if (g.factory?.player && !g.factory.sources.has(carSpec.id)) {
        await g.factory.player(carSpec.id);
      }
      const src = g.factory?.sources?.get(carSpec.id);
      const lod1 = g.factory?.traffic?.get(carSpec.id)?.lod1;
      if (src && g.view?.constructor) {
        if (friendMesh) scene.remove(friendMesh);
        friendView = new g.view.constructor(carSpec, src, carSpec.plate || '12345 118 16', g.blob, lod1);
        if (targetPaint) friendView.setPaint(targetPaint);
        friendMesh = friendView.root;
        friendMesh.name = 'blfCoopFriendCar';
        friendMesh.visible = false;
        friendMesh.traverse(o => {
          if (o.isMesh) {
            if (!(o.layers.mask & 2)) o.layers.enable(3);
            o.renderOrder = 0;
            o.frustumCulled = false;
          }
        });
        scene.add(friendMesh);
        friendCarIdApplied = targetCarId;
        friendPaintApplied = targetPaint;
        friendNameApplied = targetName;
        attachNameplateToMesh(g, friendMesh, targetName);
      }
    } catch (err) {
      console.warn('Friend car load failed, using fallback:', err);
    } finally {
      friendCarLoading = false;
    }
    return friendMesh;
  }

  // 4. Smooth 60fps Interpolation + Extrapolation + 3. Safe Dual-Lane Spawn + 2. Shared Seed
  function renderLoop(now) {
    const dt = Math.min(0.05, (now - lastFrameTs) / 1000);
    lastFrameTs = now;
    const tApi = window.__tekhyat;
    const g = tApi?.game;

    if (g && g.state === 'driving') {
      ensurePauseExitButton();
      ensureMirrorEnabled(g);
      positionHudBelowMirror();

      // Apply shared traffic seed once
      if (!seedApplied && g.sim && typeof g.sim.deal === 'function') {
        seedApplied = true;
        g.seed = roomSeed;
        g.sim.cars.length = 0;
        g.sim.deal(roomSeed);
      }

      // Separate starting lanes WITHOUT overwriting map's initial phys.s
      if (!spawnAdjusted && g.phys) {
        spawnAdjusted = true;
        g.phys.x = role === 'host' ? 1.85 : 5.25;
        if (g.sim?.cars) {
          g.sim.cars = g.sim.cars.filter(c => Math.abs(c.s - g.phys.s) > 35);
        }
      }

      // Host: keep traffic reacting to Guest's car too (braking if Guest is right ahead)
      if (role === 'host' && friendState && typeof friendState.s === 'number' && g.sim?.cars) {
        const fs = friendState.s;
        const fx = friendState.x || 0;
        const fv = (friendState.kmh || 0) / 3.6;
        for (const c of g.sim.cars) {
          if (Math.abs(c.x - fx) < 1.8 && fs > c.s && fs - c.s < 40) {
            c.v = Math.min(c.v, Math.max(0, fv));
          }
        }
      }

      // Watchdog for stale connection (>4.5s without packet)
      if (everConnected && lastRxTs && now - lastRxTs > 4500) {
        document.getElementById('coopStatusDot').textContent = `🟡 تأخر الشبكة (${room})...`;
      } else if (everConnected) {
        document.getElementById('coopStatusDot').textContent = `🟢 متصل (${room})`;
      }

      if (friendState && typeof friendState.s === 'number') {
        ensureFriendCarInScene(g);
        const snap = tApi.snapshot();
        const sinceRx = Math.min(0.35, (now - (friendState._rxTs || now)) / 1000);
        const estS = friendState.s + ((friendState.kmh || 0) / 3.6) * sinceRx;
        const alpha = 1 - Math.exp(-15 * dt);
        if (curFriendS === null) curFriendS = estS;
        curFriendS += (estS - curFriendS) * alpha;
        curFriendX += ((friendState.x || 0) - curFriendX) * alpha;
        curFriendPsi += ((friendState.psi || 0) - curFriendPsi) * alpha;

        const ds = curFriendS - snap.s;
        updateMinimapDot(ds, curFriendX - snap.x);

        if (friendMesh) {
          const visibleRange = ds > -65 && ds < 480;
          friendMesh.visible = visibleRange;
          if (visibleRange) {
            friendMesh.position.set(curFriendX, 0, ds);
            friendMesh.rotation.y = curFriendPsi - (snap.psi || 0);
          }
        }
      }
    }
    requestAnimationFrame(renderLoop);
  }
  requestAnimationFrame(renderLoop);

  // Network broadcast: 20Hz player state + ~7Hz Host traffic corrections
  let tickCount = 0;
  setInterval(() => {
    if (sharedLost) return;
    tickCount++;
    if (window.__tekhyat?.snapshot) {
      const snap = window.__tekhyat.snapshot();
      const g = window.__tekhyat.game;
      const payload = {
        type: 'state',
        s: snap.s,
        x: snap.x,
        psi: snap.psi,
        kmh: snap.kmh,
        state: snap.state,
        carId: g?.spec?.id,
        paintHex: getMyPaintHex(g),
        playerName: myPlayerName,
      };
      if (role === 'host' && tickCount % 3 === 0 && g?.sim?.cars && g.state === 'driving') {
        payload.traffic = g.sim.cars
          .filter(c => Math.abs(c.s - snap.s) < 220)
          .sort((a, b) => Math.abs(a.s - snap.s) - Math.abs(b.s - snap.s))
          .slice(0, 28)
          .map(c => ({ id: c.id, kind: c.kind, s: +c.s.toFixed(2), x: +c.x.toFixed(2), v: +c.v.toFixed(2), lane: c.lane, color: c.color }));
      }
      window.BLFCoop.send(payload);
      if (snap.state === 'crashed') {
        window.BLFCoop.send({ type: 'crash' });
        triggerSharedLoss('self');
      }
    } else {
      const scr = document.body?.dataset?.screen;
      const spdTxt = document.querySelector('#speed, .speed')?.textContent || '0';
      const kmh = parseFloat(spdTxt) || 0;
      window.BLFCoop.send({ type: 'state', kmh, scr, playerName: myPlayerName });
      if (scr === 'end' || scr === 'crash') {
        window.BLFCoop.send({ type: 'crash' });
        triggerSharedLoss('self');
      }
    }
  }, 50);
})();
