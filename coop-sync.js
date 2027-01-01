// coop-sync.js — Real-time Co-op Friend Sync (WebRTC PeerJS + BroadcastChannel fallback)
(() => {
  const PEER_CDN = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
  const STORAGE_KEY = 'blf.coop.session';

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
      this.bc = null;
      this.connected = false;
      this.listeners = new Set();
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

    saveSession(room, role, mapId, carName) {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ room, role, mapId, carName, ts: Date.now() }));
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
      if (this.bc) {
        try { this.bc.postMessage(msg); } catch {}
      }
      if (this.conn && this.conn.open) {
        try { this.conn.send(msg); } catch {}
      }
    }

    async connect(roomCode, role, onStatus) {
      this.disconnect();
      this.room = String(roomCode).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      this.role = role;
      this.connected = false;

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
        const myId = `blf-${this.room}-${this.role}-${location.pathname.includes('garage') ? 'g' : 'd'}`;
        const targetId = `blf-${this.room}-${this.role === 'host' ? 'guest' : 'host'}-${location.pathname.includes('garage') ? 'g' : 'd'}`;

        this.peer = new Peer(myId, { debug: 0 });
        this.peer.on('open', () => {
          if (this.role === 'guest') {
            this.tryDial(targetId, onStatus);
          } else {
            onStatus && onStatus('waiting');
          }
        });
        this.peer.on('connection', (c) => {
          this.bindConn(c, onStatus);
        });
        this.peer.on('error', () => {
          // Retry dialing if guest opened before host
          if (this.role === 'guest' && !this.connected) {
            setTimeout(() => this.tryDial(targetId, onStatus), 1500);
          }
        });
      } catch {
        onStatus && onStatus('waiting');
      }
    }

    tryDial(targetId, onStatus) {
      if (!this.peer || this.peer.destroyed || this.connected) return;
      const c = this.peer.connect(targetId, { reliable: false });
      this.bindConn(c, onStatus);
    }

    bindConn(c, onStatus) {
      this.conn = c;
      c.on('open', () => {
        this.connected = true;
        onStatus && onStatus('connected');
        this.send({ type: 'hello' });
      });
      c.on('data', (data) => {
        if (!data) return;
        this.connected = true;
        this.emit(data);
      });
      c.on('close', () => {
        this.connected = false;
        onStatus && onStatus('disconnected');
      });
    }

    disconnect() {
      this.connected = false;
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
  const sess = window.BLFCoop.readSession();
  const room = urlParams.get('coop') || (sess && sess.room);
  const role = urlParams.get('role') || (sess && sess.role) || 'host';
  if (!room) return;

  // Build Co-op Driving HUD + Shared Loss Modal
  const hud = document.createElement('div');
  hud.id = 'blf-coop-hud';
  hud.style.cssText = 'position:fixed;top:60px;left:50%;transform:translateX(-50%);z-index:120;background:rgba(12,20,30,0.9);border:1.5px solid #facc15;border-radius:12px;padding:6px 14px;color:#f8fafc;font:700 12.5px Cairo,system-ui,sans-serif;display:flex;align-items:center;gap:12px;backdrop-filter:blur(10px);box-shadow:0 8px 24px rgba(0,0,0,.45);pointer-events:auto;';
  hud.innerHTML = `
    <span id="coopStatusDot">🟡 في انتظار الصديق (${room})</span>
    <span id="coopFriendInfo" style="color:#facc15;display:none"></span>
    <a href="/garage/" style="color:#94a3b8;text-decoration:none;font-size:11.5px;">خروج</a>
  `;
  document.body.appendChild(hud);

  const lossModal = document.createElement('div');
  lossModal.id = 'blf-coop-loss';
  lossModal.style.cssText = 'position:fixed;inset:0;z-index:200;background:rgba(5,10,16,0.84);backdrop-filter:blur(10px);display:none;place-items:center;padding:16px;font-family:Cairo,system-ui,sans-serif;';
  lossModal.innerHTML = `
    <div style="background:#121c27;border:2px solid #ef4444;border-radius:18px;padding:24px;max-width:390px;width:100%;text-align:center;color:#f8fafc;box-shadow:0 20px 50px rgba(0,0,0,.6);">
      <div style="font-size:40px;margin-bottom:6px;">💥</div>
      <h2 id="coopLossTitle" style="margin:0 0 8px;color:#ef4444;font-weight:900;">انتهت الجولة المشتركة!</h2>
      <p id="coopLossDesc" style="margin:0 0 18px;color:#cbd5e1;font-size:14px;">خسر أحدكما فخسر كلاكما — القاعدة الثنائية: ابقيا معاً على الطريق!</p>
      <div style="display:flex;gap:10px;">
        <button id="coopRetryBtn" style="flex:1;border:none;border-radius:12px;padding:11px;background:#facc15;color:#111827;font:900 14px Cairo,sans-serif;cursor:pointer;">🔄 إعادة معاً</button>
        <a href="/garage/" style="flex:1;border:1px solid rgba(255,255,255,.2);border-radius:12px;padding:11px;background:rgba(255,255,255,.08);color:#f8fafc;font:800 14px Cairo,sans-serif;text-decoration:none;display:grid;place-items:center;">🏠 الكراج</a>
      </div>
    </div>
  `;
  document.body.appendChild(lossModal);

  let sharedLost = false;
  let friendState = null;
  let friendMesh = null;

  function triggerSharedLoss(who) {
    if (sharedLost) return;
    sharedLost = true;
    lossModal.style.display = 'grid';
    document.getElementById('coopLossTitle').textContent =
      who === 'self' ? '💥 خسرتَ وخسر صديقك معك!' : '💥 خسر صديقك — انتهت الجولة!';
    // Pause local game if possible
    try {
      if (window.__tekhyat?.game?.state === 'driving') window.__tekhyat.game.action('pause');
    } catch {}
  }

  document.getElementById('coopRetryBtn').onclick = () => {
    window.BLFCoop.send({ type: 'restart' });
    location.reload();
  };

  window.BLFCoop.connect(room, role, (status) => {
    const dot = document.getElementById('coopStatusDot');
    if (status === 'connected') dot.textContent = `🟢 متصل مع صديقك (${room})`;
    else if (status === 'disconnected') dot.textContent = `🔴 انقطع اتصال الصديق`;
  });

  window.BLFCoop.onMessage((msg) => {
    if (msg.type === 'hello') {
      document.getElementById('coopStatusDot').textContent = `🟢 متصل مع صديقك (${room})`;
    } else if (msg.type === 'state') {
      friendState = msg;
      const info = document.getElementById('coopFriendInfo');
      info.style.display = 'inline';
      const snap = window.__tekhyat?.snapshot?.();
      const distTxt = snap && typeof msg.s === 'number'
        ? ` · الفارق: ${Math.round(msg.s - snap.s)} م`
        : '';
      info.textContent = `🚗 صديقك: ${Math.round(msg.kmh || 0)} كم/س${distTxt}`;
    } else if (msg.type === 'crash') {
      triggerSharedLoss('friend');
    } else if (msg.type === 'restart') {
      location.reload();
    }
  });

  // 3D Friend Car Mesh helper for /game/ (Three.js scene)
  function ensureFriendMesh(scene, THREE_REF) {
    if (friendMesh || !scene || !THREE_REF) return;
    const g = new THREE_REF.Group();
    const body = new THREE_REF.Mesh(
      new THREE_REF.BoxGeometry(1.85, 0.7, 4.2),
      new THREE_REF.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.3 })
    );
    body.position.y = 0.55;
    g.add(body);
    const cabin = new THREE_REF.Mesh(
      new THREE_REF.BoxGeometry(1.55, 0.5, 2.0),
      new THREE_REF.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 })
    );
    cabin.position.set(0, 1.1, 0.2);
    g.add(cabin);
    // Floating golden label
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(16,24,31,0.85)';
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 252, 60);
    ctx.fillStyle = '#facc15'; ctx.font = 'bold 28px Cairo, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🤝 صديقك', 128, 34);
    const spr = new THREE_REF.Sprite(new THREE_REF.SpriteMaterial({ map: new THREE_REF.CanvasTexture(c) }));
    spr.position.set(0, 2.15, 0);
    spr.scale.set(2.4, 0.6, 1);
    g.add(spr);
    scene.add(g);
    friendMesh = g;
  }

  // Sync loop (20Hz)
  setInterval(() => {
    if (sharedLost) return;
    // 1. /game/ (Algiers/Oran)
    if (window.__tekhyat?.snapshot) {
      const snap = window.__tekhyat.snapshot();
      window.BLFCoop.send({
        type: 'state',
        s: snap.s,
        x: snap.x,
        psi: snap.psi,
        kmh: snap.kmh,
        state: snap.state,
      });
      if (snap.state === 'crashed') {
        window.BLFCoop.send({ type: 'crash' });
        triggerSharedLoss('self');
      }
      // Position 3D friend car on the same road if game exposes road frame
      const g = window.__tekhyat.game;
      if (friendState && g && g.scene && g.car && g.car.parent) {
        const THREE_NS = window.THREE;
        if (THREE_NS) ensureFriendMesh(g.scene, THREE_NS);
        if (friendMesh && typeof friendState.s === 'number') {
          const ds = friendState.s - snap.s;
          const dx = (friendState.x || 0) - (snap.x || 0);
          friendMesh.position.set(g.car.position.x + dx, g.car.position.y, g.car.position.z - ds);
          friendMesh.rotation.y = friendState.psi || 0;
        }
      }
    } else {
      // 2. /yemen-simulator/play/
      const scr = document.body?.dataset?.screen;
      const spdTxt = document.querySelector('#speed, .speed')?.textContent || '0';
      const kmh = parseFloat(spdTxt) || 0;
      window.BLFCoop.send({ type: 'state', kmh, scr });
      if (scr === 'end' || scr === 'crash') {
        window.BLFCoop.send({ type: 'crash' });
        triggerSharedLoss('self');
      }
    }
  }, 55);
})();
