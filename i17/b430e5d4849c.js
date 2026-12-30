(() => {
  const english = document.documentElement.lang === 'en'
  const homePath = english ? '/en' : '/'
  const installSheet = document.getElementById('install-sheet')
  if (installSheet) {
    const preview = location.pathname.startsWith('/_preview/') || !!window._xhhcvq
    const buttons = document.querySelectorAll('.tk-install')
    const standalone = matchMedia('(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)')
    const inApp = () => standalone.matches || navigator.standalone === true ||
      (preview && (new URLSearchParams(location.search).get('tkapp') === '1' || location.hash === '#app'))
    const ua = navigator.userAgent
    const apple = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
    const platform = apple ? 'apple' : /Android/i.test(ua) ? 'android' :
      /Macintosh/.test(ua) && /Version\/.*Safari/.test(ua) ? 'mac' : 'desktop'
    const trackInstall = name => {
      if (!preview && typeof window._nbacp === 'function') {
        try { window._nbacp('event',name,{lang:english ? 'en' : 'ar',platform}) } catch {}
      }
    }
    const language = (useEnglish = english) => {
      if (!preview) {
        try {
          document.cookie = 'tk_app_lang=' + (useEnglish ? 'en' : 'ar') + '; Path=/; Max-Age=31536000; SameSite=Lax; Secure'
        } catch {}
      }
    }
    let added = false
    let busy = false
    if (!preview) {
      try { added = localStorage.getItem('tk_app_installed') === '1' } catch {}
    }
    const paintInstall = () => {
      const hide = inApp() || added || window._crozo?.installState?.() === 'installed'
      for (const btn of buttons) btn.hidden = hide
      if (hide && installSheet.open) installSheet.close()
    }
    if (preview) {
      const test = installSheet.querySelector('.tk-install-preview')
      const prefix = location.pathname.split('/').slice(0,3).join('/')
      test.querySelector('a').href = prefix + homePath + '?tkapp=1'
      window.addEventListener('hashchange',paintInstall)
      test.hidden = false
    }
    if (inApp()) {
      if (document.querySelector('.launch .start')) {
        const switcher = document.querySelector('.launch .language-switch a')
        switcher?.addEventListener('click', () => language(switcher.hreflang === 'en'))
        if (!location.hash && !document.referrer.startsWith(location.origin + '/')) trackInstall('pwa_launch')
      }
    }
    installSheet.querySelector('[data-platform="' + platform + '"]').hidden = false
    installSheet.addEventListener('click', event => {
      if (event.target === installSheet) installSheet.close()
    })
    window.addEventListener('beforeinstallprompt', e => {
      if (preview) return
      e.preventDefault()
      added = false
      try { localStorage.removeItem('tk_app_installed') } catch {}
      paintInstall()
    })
    window.addEventListener('appinstalled', () => {
      if (preview) return
      added = true
      language()
      try { localStorage.setItem('tk_app_installed','1') } catch {}
      paintInstall()
      let recent = false
      try {
        const previous = Number(localStorage.getItem('tk_install_notified'))
        recent = Date.now() - previous >= 0 && Date.now() - previous < 30000
        if (!recent) localStorage.setItem('tk_install_notified',String(Date.now()))
      } catch {}
      if (!recent) trackInstall('pwa_installed')
    })
    standalone.addEventListener?.('change',paintInstall)
    window.addEventListener('pageshow',paintInstall)
    if (!preview && window._crozo?.installState?.() === 'prompt') added = false
    paintInstall()
    for (const btn of buttons) btn.addEventListener('click', async () => {
      if (busy || inApp() || added) return
      language()
      trackInstall('pwa_install_click')
      if (!preview && window._crozo?.installState?.() === 'prompt') {
        busy = true
        try {
          const result = await window._crozo.install()
          if (result === 'accepted' || result === 'installed') {
            added = true
            paintInstall()
            return
          }
          if (result === 'dismissed') return
        } catch {

        } finally { busy = false }
      }
      if (!installSheet.open && !added) installSheet.showModal()
    })
  }


  if (window._xhhcvq && location.pathname.startsWith('/_preview/')) {
    const prefix = location.pathname.split('/').slice(0,3).join('/')
    for (const link of document.querySelectorAll('.language-switch a')) {
      const dest = new URL(link.href)
      if (dest.origin === 'https://tekhyat.wiki') {
        link.href = prefix + dest.pathname + (document.documentElement.classList.contains('tk-app-home') ? '?tkapp=1' : '')
      }
    }
    const params = new URLSearchParams(location.search)
    if (params.has('ab') && window.tkAdGroup) {
      for (const a of document.querySelectorAll('a[href]')) {
        const dest = new URL(a.href)
        if (a.getAttribute('href').startsWith('#') || dest.origin !== location.origin ||
            !dest.pathname.startsWith(prefix+'/')) continue
        dest.searchParams.set('ab',window.tkAdGroup)
        for (const k of ['pv','fill','banner']) if (params.has(k)) dest.searchParams.set(k, params.get(k))
        a.href = dest.href
      }
    }
  }
  function pwaUsage(saved, getFrame, game) {
    if (location.pathname.startsWith('/_preview/') ||
        window._xhhcvq || window.parent !== window) return
    const app = navigator.standalone === true ||
      matchMedia('(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)').matches
    const flag = 'tk_pwa_pending'
    const retention = 'tk_pwa_played'
    const week = 604800000
    const hasPending = () => { try { return !!localStorage.getItem(flag) } catch { return true } }
    if (!app && !hasPending()) return
    const tracker = 'pv' + 'uv'
    function identity() {
      try {
        if (location.hash === '#'+tracker+'-ignore' || localStorage.getItem(tracker+'_ignore') === 'true' ||
            /(?:^|;\s*)_wsyc_c=0(?:;|$)/.test(document.cookie)) return ''
        return document.cookie.match(/(?:^|;\s*)_wsyc_id=([a-f0-9-]{36})(?:;|$)/i)?.[1] || ''
      } catch { return '' }
    }
    function mark(value) {
      try { if (value) localStorage.setItem(flag,'1'); else localStorage.removeItem(flag) } catch {}
    }
    let db, chain = Promise.resolve(), retry, backoff = 3000
    function transact(action) {
      if (!db) db = new Promise((resolve,reject) => {
        const op = indexedDB.open('tk-pwa-usage',1)
        op.onupgradeneeded = () => op.result.createObjectStore('events',{keyPath:'id'})
        op.onsuccess = () => resolve(op.result)
        op.onerror = () => reject(op.error)
      })
      return db.then(conn => new Promise((resolve,reject) => {
        const tx = conn.transaction('events','readwrite')
        const store = tx.objectStore('events')
        const req = action(store)
        tx.oncomplete = () => resolve(req?.result)
        tx.onabort = () => reject(tx.error)
      }))
    }
    function serial(task) {
      chain = chain.then(task).catch(()=>{db = null})
      return chain
    }
    function next(ms) {
      clearTimeout(retry)
      retry = setTimeout(flush,ms)
    }
    let session, sending = false
    async function flush() {
      if (session || sending || !navigator.onLine || !hasPending()) return
      sending = true
      try {
        const owner = identity()
        const rows = await serial(async()=>{
          const all = await transact(s=>s.getAll())
          const live = all.filter(row=>owner && row.owner===owner && Date.now()-row.ts<week)
            .sort((a,b)=>a.ts-b.ts)
          const keep = new Set(live.map(row=>row.id))
          if (all.length!==live.length) await transact(s=>{for (const r of all) if (!keep.has(r.id)) s.delete(r.id)})
          if (!live.length) mark(false)
          return live.slice(0,24)
        })
        if (!rows?.length || !owner || identity()!==owner) return
        const body = JSON.stringify(rows.map(({owner,id,...data})=>data))
        const r = await fetch('/pwa-events',{method:'POST',headers:{'content-type':'application/json'},
          body,keepalive:true,credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(13000)})
        if (!r.ok) throw Error()
        const {ack} = await r.json()
        if (!Array.isArray(ack) || !ack.length) throw Error()
        await serial(()=>transact(s=>{for (const row of rows) if (ack.includes(row.id)) s.delete(row.id)}))
        backoff = 3000
        next(150)
      } catch {
        next(backoff)
        backoff = Math.min(backoff*2,300000)
      } finally { sending = false }
    }
    const ua = navigator.userAgent
    const platform = /Android/i.test(ua)?'android':/iPhone|iPad|iPod/.test(ua) ||
      (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1)?'apple':'desktop'
    const lang = document.documentElement.lang==='en'?'en':'ar'
    function record(session,kind,source,seconds) {
      const owner = identity()
      if (!owner || !app) return
      const id = session+':'+kind
      const row = {id,session,owner,kind,source,lang,platform,ts:Date.now(),seconds}
      mark(true)
      serial(async()=>{
        await transact(s=>s.put(row))
        mark(true)
        if (navigator.onLine) next(300)
      })
    }
    if (navigator.onLine && hasPending()) next(500)
    if (!app) {
      window.addEventListener('online',flush)
      return
    }
    const page = crypto.randomUUID()
    const seen = new Set()
    let interval, last = 0, elapsed = 0, checkpoint = 0, started = false, minute = false, source
    function state(kind) {
      if (seen.has(kind) || (kind !== 'failed' && kind !== 'ready')) return
      if (!identity()) return
      seen.add(kind)
      record(page,kind,saved?'saved':'online')
    }
    function duration() {
      const seconds = Math.floor(elapsed/1000)
      if (!session || seconds<=checkpoint) return
      checkpoint = seconds
      record(session,'duration',source,seconds)
    }
    function pause() { last = 0; duration() }
    function ask() {
      if (session && !document.hidden && identity()) {
        getFrame()?.contentWindow?.postMessage({type:'n11:driving?'},game)
      }
    }
    function begin(cold) {
      if (session || !identity()) return
      session = crypto.randomUUID()
      source = cold?'saved':'interrupted'
      elapsed = checkpoint = last = 0
      started = minute = false
      if (cold) record(session,'launch',source)
      ask()
      interval = setInterval(ask,1000)
    }
    function finish() {
      if (!session) return
      pause()
      session = null
      clearInterval(interval)
    }
    function played() {
      started = true
      record(session,'play',source)
      try {

        const day = Math.floor((Date.now()+3600000)/86400000)
        const prior = JSON.parse(localStorage.getItem(retention) || 'null')
        const owner = identity()
        if (!owner) return
        if (prior?.owner===owner && day>prior.day && day-prior.day<=7) record(session,'return',source)
        localStorage.setItem(retention,JSON.stringify({owner,day}))
      } catch {}
    }
    window.addEventListener('message', event=>{
      if (!session || event.origin!==game || !event.source || event.source!==getFrame()?.contentWindow ||
          event.data?.type!=='n11:driving' || !identity()) return
      if (document.hidden || event.data.active!==true) { pause(); return }
      if (!started) played()
      const now = performance.now()
      if (last && now-last<=3500) elapsed+=now-last
      last = now
      if (!minute && elapsed>=60000) {
        minute = true
        record(session,'60s',source)
      }
      if (elapsed>=1000 && (!checkpoint || elapsed/1000>=checkpoint+5)) duration()
    })
    document.addEventListener('visibilitychange',()=>{ if (document.hidden) pause(); else { ask(); flush() } })
    window.addEventListener('pagehide',pause)
    window.addEventListener('offline',()=>begin(false))
    window.addEventListener('online',()=>{ finish(); next(500) })
    if (saved || !navigator.onLine) begin(saved)
    return state
  }
  const saveButton = document.querySelector('.edition-bar .tk-state')
  const offlinePanel = document.getElementById('tk-offline')
  const gameBox = document.querySelector('.stage')
  let offlineMetric, askedForUpdate = false
  try {
    offlineMetric = pwaUsage(false, () => gameBox?.querySelector('iframe'), location.origin)
  } catch {}
  if (saveButton && offlinePanel && gameBox?.dataset.url) {
    const host = new URL(gameBox.dataset.url, location.href).origin
    const t = (en, ar) => english ? en : ar
    const meter = offlinePanel.querySelector('progress')
    const details = offlinePanel.querySelector('p')
    const retry = offlinePanel.querySelector('.tk-recheck')
    const label = saveButton.querySelector('span')
    const icon = saveButton.querySelector('path')
    const initialPath = icon.getAttribute('d')
    let shell = false, info = {}, last = '', expired = false, clock, probe
    let upgradeTimer, upgrade, player
    function stopUpgrade() {
      clearTimeout(upgradeTimer)
      upgrade?.remove()
      upgrade = player = null
    }
    function checkOldGame(legacy = false) {
      const frame = gameBox.querySelector('iframe')
      if ((!legacy && info.phase) || !frame || !frame.src || !navigator.onLine || expired || upgrade) return
      const url = new URL(frame.src)
      if (url.origin !== host) return
      player = frame
      const helper = document.createElement('iframe')
      upgrade = helper
      helper.hidden = true
      helper.title = t('Offline check','التحقق من الحفظ')
      helper.addEventListener('load', () => {
        if (upgrade === helper) helper.contentWindow?.postMessage({
          type:'n11:upgrade',mobile:url.searchParams.has('phone') && 'DecompressionStream' in window
        },host)
      },{once:true})
      helper.src = host + '/offline-check'
      document.body.appendChild(helper)
    }
    const preview = location.pathname.startsWith('/_preview/')
    function draw() {
      const done = Number.isInteger(info.total) && info.total > 0 && info.saved === info.total
      let state = preview ? 'preview' :
        info.phase === 'failed' || expired ? 'failed' :
        shell && info.phase === 'ready' && done ? 'ready' :
        info.phase === 'saving' && info.total > 0 ? 'saving' : 'starting'
      const pct = state === 'saving' ? Math.min(99,Math.floor(info.saved * 100 / info.total)) : 0
      const copy = {
        starting:[t('Checking…','جارٍ التحقق'),t('Keep the game open and stay online while we check the files on this device.','خلّي اللعبة مفتوحة وابقَ متصلًا بالإنترنت حتى نتحقق من ملفات اللعبة على جهازك.')],
        saving:[t('Saving ','حفظ ') + pct + '%',t('Keep the game open. Files saved on this device','خلّي اللعبة مفتوحة. عدد الملفات المحفوظة على جهازك') + ' (' + info.saved + '/' + info.total + ').'],
        ready:[t('Offline ready','جاهزة بدون إنترنت'),t('The game is saved on this device. You can open it offline from the app icon. Clearing site data removes the saved files.','اللعبة محفوظة على جهازك. تقدر تفتحها من الأيقونة بدون إنترنت. مسح بيانات الموقع يحذف الملفات المحفوظة.')],
        failed:[t('Not saved','لم يكتمل الحفظ'),t('Offline play isn’t ready. Check your connection and free space, then retry when you finish playing. Reloading ends the current drive.','اللعبة غير جاهزة بدون إنترنت. تحقّق من الاتصال والمساحة المتاحة، ثم حاول بعد نهاية الجولة. إعادة التحميل تنهي الجولة الحالية.')],
        preview:[t('Offline play','بدون إنترنت'),t('Open the installation preview to test offline play.','افتح معاينة التثبيت لتجربة اللعب بدون إنترنت.')]
      }[state]
      if (last === state + copy[1]) return
      last = state + copy[1]
      saveButton.dataset.state = state
      saveButton.style.setProperty('--saved',pct+'%')
      saveButton.setAttribute('aria-label',copy[0])
      saveButton.title = label.textContent = copy[0]
      icon.setAttribute('d',state === 'ready' ? 'M6 18a5 5 0 0 1-.7-9.9 7 7 0 0 1 13.4 1.4A4.5 4.5 0 0 1 19 18M8 15l3 3 5-6' : initialPath)
      details.textContent = copy[1]
      meter.hidden = state !== 'saving'
      if (!meter.hidden) { meter.max = info.total; meter.value = info.saved }
      retry.hidden = state !== 'failed'
      saveButton.hidden = false
      if (state === 'failed' || state === 'ready') {
        try { offlineMetric?.(state) } catch {}
        stopUpgrade()
        clearTimeout(clock)
        clearInterval(probe)
      }
    }
    function deadline() {
      clearTimeout(clock)
      clock = setTimeout(() => { expired = true; draw() }, 90000)
    }
    function query() {
      if (!shell && 'serviceWorker' in navigator && navigator.serviceWorker.controller) {
        const channel = new MessageChannel()
        const stop = setTimeout(() => channel.port1.close(), 3500)
        channel.port1.onmessage = e => {
          clearTimeout(stop)
          channel.port1.close()
          if (e.data === 'tk:offline-v2') { shell = true; draw() }
        }
        navigator.serviceWorker.controller.postMessage({type:'tk:offline-shell'},[channel.port2])
      }
      gameBox.querySelector('iframe')?.contentWindow?.postMessage({type:'n11:status'},host)
    }
    function start() {
      stopUpgrade()
      upgradeTimer = setTimeout(checkOldGame,12000)
      clearInterval(probe)
      expired = false
      info = {}
      draw()
      deadline()
      const check = () => {
        try { query() } catch { expired = true; draw() }
      }
      probe = setInterval(check,2500)
      check()
    }
    saveButton.onclick = () => offlinePanel.showModal()
    offlinePanel.onclick = e => { if (e.target === offlinePanel) offlinePanel.close() }
    retry.onclick = () => location.reload()
    if (preview) draw()
    else {
      window.addEventListener('message', event => {
        const frame = gameBox.querySelector('iframe')
        if (!frame || !event.source || event.origin !== host || event.data?.type !== 'n11:offline') return
        const direct = event.source === frame.contentWindow
        if (!direct && (frame !== player || event.source !== upgrade?.contentWindow)) return
        const {phase,saved,total} = event.data
        if (!['starting','saving','ready','failed'].includes(phase)) return
        if (['ready','saving'].includes(phase) && (!Number.isInteger(saved) || !Number.isInteger(total) ||
            total < 1 || total > 10000 || saved < 0 || saved > total)) return
        if (direct) stopUpgrade()
        if (info.saved !== saved || phase !== info.phase) {
          expired = false
          deadline()
        }
        info = {phase,saved,total}
        draw()
        if (direct && phase === 'ready' && !event.data.usage && offlineMetric && !askedForUpdate) {
          askedForUpdate = true
          checkOldGame(true)
        }
      })
      gameBox.addEventListener('load', e => { if (e.target.tagName === 'IFRAME') start() }, true)
      try { navigator.serviceWorker?.addEventListener('controllerchange', () => { shell = false; start() }) } catch {}
      start()
    }
  }

  const strip = document.querySelector('.tk-strip')
  if (strip) {
    let slot = strip.querySelector('[data-mm-promo]')
    const button = strip.querySelector('.tk-fold')
    const offer = strip.querySelector('#tk-offer')
    const preview = !!window._xhhcvq && location.pathname.startsWith('/_preview/')
    const gam = window.tkAdGroup === 'gam' ? window.tkGAMRail : null
    const config = {
      sdk: 'https://playgama.com/ads/v0.3.js?clid=p_a9ac6cb0-c026-47c1-8473-cdfd43c34769',
      type: 'banner_1',
      sizes: [[728,90],[320,50],[300,50]]
    }
    const playerFrame = document.querySelector('.game-title + .play .stage, .lite-play .lite-viewport')
    const player = playerFrame?.closest('.play')
    const gameFrame = playerFrame || document.querySelector('.racepage .circuit')
    const detail = !!gameFrame
    const gameSlug = playerFrame?.matches('.stage') ? 'tekhyat-n11' :
      detail ? location.pathname.split('/').filter(Boolean).pop() : ''
    const onSite = !window._xhhcvq && window.origin === 'https://tekhyat.wiki' &&
      (location.pathname === homePath || detail) && window.self === window.top
    let source = '', unit, requested = false, generation = 0
    let placement = null, timeout

    function display(next) {
      source = next
      const folded = !!next && button.getAttribute('aria-expanded') === 'false'
      if (!folded) button.setAttribute('aria-expanded','true')
      button.hidden = !next
      button.setAttribute('aria-label', english ? (folded ? 'Show ad' : 'Hide ad') : (folded ? 'إظهار الإعلان' : 'طي الإعلان'))
      strip.classList.toggle('tk-filled', !!next)
      strip.classList.toggle('tk-folded', folded)
      strip.classList.toggle('tk-pg', next === 'pg' || next === 'gam')
      strip.classList.toggle('tk-gam', next === 'gam')
      strip.setAttribute('aria-label',next === 'gam' || english ? 'Advertisement' : 'إعلان')
      offer.hidden = folded
    }
    function clearBanner() {
      generation++
      clearTimeout(timeout)
      if (gam) gam.onReady = null
      const old = unit
      unit = null
      const ad = placement
      placement = null
      try { old?.destroy?.() } catch {}
      ad?.remove()
      if (source === 'pg' || source === 'gam') display('')
    }
    function sample(el, brand) {
      const card = document.createElement('div')
      card.className = 'tk-sample mm-promo-link'
      const art = document.createElement('span')
      art.className = 'mm-promo-img'
      art.setAttribute('aria-hidden','true')
      const body = document.createElement('span')
      body.className = 'mm-promo-body'
      const title = document.createElement('b')
      title.className = 'mm-promo-title'
      title.textContent = brand
      const note = document.createElement('span')
      note.className = 'mm-promo-text'
      note.textContent = english ? 'Sample ad' : 'معاينة إعلان تجريبي'
      const label = document.createElement('span')
      label.className = 'mm-promo-cta'
      label.textContent = 'DEMO'
      body.append(title,note,label)
      card.append(art,body)
      el.append(card)
    }
    function available() {
      return (preview || onSite) && !document.hidden &&
        !document.fullscreenElement && !document.body.classList.contains('mode') &&
        !player?.hasAttribute('data-intro-active') &&
        !gameFrame?.matches('.race-max,.expanded,[data-mm-fs],:fullscreen') &&
        !document.documentElement.hasAttribute('data-mm-adfree') &&
        !document.querySelector('.actions:not([hidden]),dialog[open]') &&
        slot.hidden && slot.hasAttribute('data-mm-empty') &&
        slot.getAttribute('data-mm-promo-state') === 'empty' &&
        strip.getClientRects().length && getComputedStyle(strip).visibility === 'visible'
    }
    function startBanner() {
      if (requested || !available() || (!gam && window.tkAdGroup !== 'playgama')) return
      const width = offer.clientWidth
      const size = gam ? gam.choose(width) : window.tkPickBanner(width,config.sizes)
      if (!size) return
      requested = true
      const token = ++generation
      const [w,h] = size
      const box = document.createElement('div')
      placement = box
      box.id = gam ? gam.unit.id : 'tk-banner'
      if (gam) {
        box.className = 'tk-gam-slot'
        box.dataset.adPlacement = gam.unit.key
        box.setAttribute('aria-label','Advertisement')
      }
      box.style.width = w + 'px'
      box.style.height = h + 'px'
      strip.style.setProperty('--banner-h', h + 'px')
      const mount = () => {
        if (token !== generation || offer.clientWidth < w || !available()) return false
        offer.append(box)
        return true
      }
      if (preview) {
        if (location.hash === '#no-ad' || new URLSearchParams(location.search).get('fill') === '0') clearBanner()
        else if (mount()) {
          const demo = document.createElement('div')
          demo.className = 'tk-banner-demo'
          const sizeLabel = document.createElement('small')
          sizeLabel.textContent = 'DEMO · ' + w + ' × ' + h
          demo.append(gam ? 'GAM' : 'Playgama Ad',sizeLabel)
          box.append(demo)
          display(gam ? 'gam' : 'pg')
        }
        return
      }
      const fail = () => { if (token === generation) clearBanner() }
      const trackAd = (event, stage) => {
        try {
          if (!onSite || token !== generation) return
          window._nbacp = window._nbacp || function () { (window._nbacp.q = window._nbacp.q || []).push(arguments) }
          const props = {ad_variant:window.tkAdGroup,ad_page:window.tkAdPage,ad_slot: detail ? 'game_bottom' : 'home_bottom', ad_unit: config.type, ad_size: w+'x'+h, pg_stage: stage}
          if (detail) props.game = gameSlug
          window._nbacp('event', detail ? 'playgama_game_ad_' + stage : event, props)
        } catch {}
      }
      let settled = false
      const filled = () => {
        if (settled || token !== generation) return
        if (!available() || offer.clientWidth < w || !box.isConnected) return fail()
        settled = true
        clearTimeout(timeout)
        display(gam ? 'gam' : 'pg')
        if (!gam) trackAd('playgama_ad_filled','filled')
      }
      const empty = () => {
        if (token !== generation) return
        if (!settled && !gam) trackAd('playgama_ad_no_fill','no_fill')
        fail()
      }
      timeout = setTimeout(() => {
        if (gam) unit?.onTimeout?.()
        fail()
      },12000)
      if (gam) {
        const request = () => {
          gam.onReady = null
          if (!mount()) return fail()
          const handle = gam.request(box,size,ok => ok ? filled() : empty())
          if (token !== generation) return handle?.destroy()
          if (!handle) return fail()
          unit = handle
        }
        if (gam.request) request()
        else gam.onReady = request
        return
      }
      let started = false
      const requestBanner = async () => {
        if (started) return
        started = true
        if (token !== generation || !available()) return fail()
        try {
          if (playerFrame?.tkAdsReady) await playerFrame.tkAdsReady
          else if (detail) await window.pgAds.init({gameId:gameSlug})
          else await window.pgAds.init()
          if (!mount()) return fail()
          trackAd('playgama_ad_request','request')
          const ad = await window.pgAds.requestPageAd({el:box.id,type:config.type,sizes:[size]})
          if (token !== generation) return ad.destroy?.()
          unit = ad
          ad.addEventListener('empty',empty)
          ad.addEventListener('closed',fail)
          ad.addEventListener('rendered',filled)
          if (ad.state === 'showing') filled()
          else if (ad.state === 'empty') empty()
          else if (ad.state === 'closed') fail()
        } catch { fail() }
      }
      if (playerFrame?.tkAdsReady) return requestBanner()
      const script = document.createElement('script')
      script.src = config.sdk
      script.async = true
      script.onerror = fail
      window.pgAdsCallbacks = window.pgAdsCallbacks || []
      window.pgAdsCallbacks.push(requestBanner)
      document.head.append(script)
    }
    function syncStrip() {
      const state = slot.getAttribute('data-mm-promo-state')
      if (state === 'empty' && slot.hidden && slot.hasAttribute('data-mm-empty')) {
        if (source === 'pv') display('')
        startBanner()
        return
      }
      if (placement) clearBanner()
      const filled = !slot.hidden && !slot.hasAttribute('data-mm-empty') &&
        (state === 'show' || state === 'link') && (slot.childElementCount > 0 || !!slot.textContent.trim())
      display(filled ? 'pv' : '')
    }
    button.addEventListener('click', () => {
      if (!source) return
      button.setAttribute('aria-expanded',String(button.getAttribute('aria-expanded') !== 'true'))
      display(source)
      if ((source === 'pg' || source === 'gam') && !offer.hidden) {
        if (preview) scenario()
        else if (placement?.offsetWidth > offer.clientWidth) clearBanner()
      }
    })
    if (preview) {

      const demo = document.createElement('div')
      slot.replaceWith(demo)
      slot = demo
    }
    new MutationObserver(syncStrip).observe(slot, {
      childList:true, attributes:true, attributeFilter:['hidden','data-mm-empty','data-mm-promo-state']
    })
    function scenario() {
      clearBanner()
      display('')
      requested = false
      const params = new URLSearchParams(location.search)
      const pv = location.hash === '#pv-ad' || (params.get('pv') === '1' && location.hash !== '#no-ad')
      const fallback = params.has('ab') || ['#pg-ad','#no-ad'].includes(location.hash)
      slot.replaceChildren()
      slot.hidden = !pv
      slot.toggleAttribute('data-mm-empty', !pv)
      slot.setAttribute('data-mm-promo-state',pv ? 'show' : fallback ? 'empty' : 'preview')
      if (pv) sample(slot,'PVEarn')
      syncStrip()
    }
    if (preview) {
      scenario()
      window.addEventListener('hashchange', () => {
        if (['#pg-ad','#pv-ad','#no-ad'].includes(location.hash)) scenario()
      })
    } else syncStrip()
    let resizePending = false
    window.addEventListener('resize', () => {
      if (resizePending || ((source === 'pg' || source === 'gam') && offer.hidden)) return
      resizePending = true
      requestAnimationFrame(() => {
        resizePending = false
        if ((source === 'pg' || source === 'gam') && offer.hidden) return
        if (preview && (source === 'pg' || source === 'gam')) scenario()
        else if (placement?.isConnected && placement.offsetWidth > offer.clientWidth) clearBanner()
        else syncStrip()
      })
    })
    document.addEventListener('visibilitychange',syncStrip)
    document.addEventListener('fullscreenchange',syncStrip)
    const protection = new MutationObserver(() => {
      if (document.documentElement.hasAttribute('data-mm-adfree')) {
        if (placement) clearBanner()
        display('')
      } else if (!requested) syncStrip()
    })
    protection.observe(document.documentElement,{attributes:true,attributeFilter:['data-mm-adfree']})
    const menu = document.querySelector('.actions')
    if (menu) protection.observe(menu,{attributes:true,attributeFilter:['hidden']})
    if (player) protection.observe(player,{attributes:true,attributeFilter:['data-intro-active']})
    if (detail) protection.observe(gameFrame,{attributes:true,attributeFilter:['class','data-mm-fs']})
    document.addEventListener('close',syncStrip,true)
  }

  function openLinkedAnswer() {
    const answer = document.getElementById(location.hash.slice(1))
    if (!answer?.matches('#faq > details')) return
    answer.open = true
    answer.scrollIntoView({block:'start'})
  }
  if (document.getElementById('faq')) {
    openLinkedAnswer()
    window.addEventListener('hashchange', openLinkedAnswer)
  }


  const sheet = document.getElementById('send-sheet')
  if (sheet && typeof sheet.showModal === 'function') {
    const shareHome = sheet.dataset.tkHome
    const shareEnglish = shareHome === '/en'
    const note = sheet.querySelector('.send-note')
    const caption = sheet.querySelector('#send-caption')
    const native = sheet.querySelector('[data-mm-share=""]')
    const handle = document.querySelector('.handle')
    const preview = location.pathname.startsWith('/_preview/')
    const base = preview ? 'https://tekhyat.wiki/' : document.querySelector('link[rel="canonical"]').href


    const keepPlayer = !preview && !!document.querySelector('.stage')
    let opener, sharedURL, linkTimer
    const stopHint = () => clearTimeout(linkTimer)
    window.addEventListener('pagehide', stopHint)
    document.addEventListener('visibilitychange', stopHint)
    sheet.addEventListener('close', stopHint)
    function shareText(answer) {
      if (!answer) return sheet.dataset.tkInvite
      const question = answer.querySelector('summary').textContent.trim()
      if (shareEnglish) return question + ' | Tekhyat N11'
      if (/\bTekhyat\b/i.test(question)) return question
      if (question.includes('تخياط')) {
        return question.replace(/تخياط(?:\s+N11)?/, 'تخياط (Tekhyat N11)')
      }
      if (answer.lang === 'fr') {
        return 'Dans Tekhyat N11, ' + question.charAt(0).toLowerCase() + question.slice(1)
      }
      return 'في Tekhyat N11، ' + question
    }
    function openShare(event) {
      opener = event.currentTarget
      const answer = opener.closest('#faq > details')
      const text = shareText(answer)
      const url = answer ? shareHome + '#' + answer.id : shareHome
      caption.textContent = text
      caption.lang = shareEnglish ? 'en' : answer?.lang || sheet.lang
      note.textContent = ''
      sharedURL = new URL(url, base).href
      native.hidden = typeof navigator.share !== 'function'
      const u = encodeURIComponent(sharedURL)
      const t = encodeURIComponent(text)
      const destinations = {
        whatsapp: 'https://wa.me/?text=' + t + '%20' + u,
        facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + u,
        telegram: 'https://t.me/share/url?url=' + u + '&text=' + t,
        x: 'https://x.com/intent/tweet?url=' + u + '&text=' + t
      }
      for (const link of sheet.querySelectorAll('a[data-channel]')) {
        link.href = destinations[link.dataset.channel]
        link.target = keepPlayer ? '_blank' : '_self'
      }
      for (const button of sheet.querySelectorAll('[data-mm-share]')) {
        button.setAttribute('data-mm-share-url', url)
        button.setAttribute('data-mm-share-title', 'Tekhyat N11')
        button.setAttribute('data-mm-share-text', text)
      }
      if (handle && handle.getAttribute('aria-expanded') === 'true') {
        handle.click()
        if (opener.matches('.send-dock')) opener = handle
      }
      sheet.showModal()
      sheet.scrollTop = 0
    }
    for (const button of document.querySelectorAll('.send-game')) {
      const item = button.closest('#faq > details')
      if (item) button.querySelector('span').textContent = shareEnglish ? 'Share this answer' : item.lang === 'fr' ? 'Partager la réponse' : 'مشاركة الإجابة'
      button.hidden = false
      button.addEventListener('click', openShare)
    }
    sheet.querySelector('.send-close').addEventListener('click', () => sheet.close())
    sheet.addEventListener('close', () => opener?.focus({preventScroll:true}))
    function trackShare(via) {
      if (!preview && typeof window._nbacp === 'function') {
        window._nbacp('event', 'share', {via, path:shareHome})
      }
    }
    sheet.addEventListener('click', async event => {
      if (event.target === sheet) sheet.close()
      stopHint()
      const link = event.target.closest('a[data-channel]')
      if (link) {
        note.textContent = ''
        if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
          linkTimer = setTimeout(() => {
            if (!sheet.open || document.hidden || !document.hasFocus()) return
            if (keepPlayer) {
              const here = document.createElement('a')
              here.href = link.href
              here.target = '_self'
              here.rel = 'noopener noreferrer nofollow'
              here.textContent = shareEnglish ? 'Leave the game and open this link here' : 'الخروج من اللعبة وفتح الرابط هنا · Quitter le jeu et ouvrir ici'
              note.replaceChildren(here)
            } else {
              note.textContent = 'Copy this link: ' + sharedURL
            }
            note.scrollIntoView({block:'nearest'})
          }, 1500)
        }
        trackShare(link.dataset.channel)
        return
      }
      const button = event.target.closest('[data-mm-share]')
      if (!button) return
      note.textContent = ''

      if (!preview && (button !== native || matchMedia('(pointer:coarse)').matches)) return
      event.preventDefault()
      event.stopPropagation()
      const url = sharedURL
      if (button === native) {
        try {
          await navigator.share({title:'Tekhyat N11', text:caption.textContent, url})
          trackShare('native')
          return
        } catch (err) {
          if (err.name === 'AbortError') return
        }
      }
      try {
        await navigator.clipboard.writeText(url)
        if (url === sharedURL) note.textContent = 'Link copied'
        trackShare('copy')
      } catch {
        if (url === sharedURL) note.textContent = 'Copy this link: ' + url
      }
    })

    new MutationObserver(() => {
      const value = note.textContent
      if (!shareEnglish && value === 'Link copied') note.textContent = 'تم نسخ الرابط · Lien copié'
      if (!shareEnglish && value.startsWith('Copy this link: ')) {
        const link = document.createElement('bdi')
        link.dir = 'ltr'
        link.textContent = value.slice('Copy this link: '.length)
        note.replaceChildren('انسخ الرابط · Copiez le lien ', link)
      }
    }).observe(note, {childList:true})
  }

  const races = document.getElementById('races')
  if (races && location.hash === '#races' && races.closest('.launch-options')) {
    requestAnimationFrame(() => races.scrollIntoView({block:'center'}))
  }

  const circuit = document.querySelector('.circuit')
  if (circuit) {
    const delay = circuit.querySelector('.race-delay')
    const retry = delay.querySelector('button')
    const exitRace = circuit.querySelector('.exit')
    const expand = document.querySelector('.race-tools [data-mm-fullscreen]')
    const play = circuit.querySelector('[data-mm-play]')


    if (window._xhhcvq && window.origin === 'null' && location.pathname.startsWith('/_preview/')) {
      const src = new URL(circuit.getAttribute('data-mm-src'), location.href)
      if (src.origin === 'https://playgama.com' && /^\/export\/game\/[a-z0-9-]+$/.test(src.pathname)) {
        const demo = document.createElement('a')
        demo.className = 'race-demo'
        demo.href = src.origin + src.pathname.slice('/export'.length)
        demo.target = '_blank'
        demo.rel = 'noopener noreferrer'
        demo.dir = 'ltr'
        demo.textContent = '▶  Playgama ↗'
        play.replaceWith(demo)
        const info = document.createElement('p')
        info.className = 'race-demo-info'
        info.textContent = 'في المعاينة فقط، اللعبة تفتح في تبويب جديد على Playgama.'
        circuit.after(info)
        expand.disabled = true
        expand.title = info.textContent
        return
      }
    }
    const slow = () => {delay.hidden = false}
    circuit.addEventListener('mm:frame-timeout', slow)
    circuit.addEventListener('mm:frame-error', slow)
    circuit.addEventListener('mm:frame-loaded', () => {delay.hidden = true})
    retry.addEventListener('click', () => {delay.hidden = true})
    if (!document.fullscreenEnabled && !document.webkitFullscreenEnabled) {
      function restore() {
        circuit.classList.remove('race-max')
        exitRace.hidden = true
      }
      expand.addEventListener('click', event => {
        event.stopPropagation()
        if (!circuit.querySelector('iframe')) play.click()
        circuit.classList.add('race-max')
        exitRace.hidden = false
      })
      exitRace.addEventListener('click', restore)
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape') restore()
      })
    }
  }

  const stage = document.querySelector('.stage, .lite-viewport')
  if (!stage || stage.querySelector('.preview-game-link')) return

  if (!window._xhhcvq && window.origin === 'https://tekhyat.wiki' && self === top &&
      ['/play','/en/play','/tekhyat-n11-lite'].includes(location.pathname) &&
      Math.random() < .05 && typeof window._nbacp === 'function') {
    let observer, reported = false
    function report(control, duration, phase) {
      if (reported || document.hidden || duration <= 200) return
      reported = true
      observer?.disconnect()
      try {
        window._nbacp('event','player_slow_response',{
          control, phase, delay:duration > 500 ? 'over_500ms' : '201_500ms'
        })
      } catch {}
    }
    if (window.PerformanceObserver?.supportedEntryTypes?.includes('event')) {
      const controls = [
        ['.handle','menu'],['.full,.lite-game-tools button','fullscreen'],
        ['.exit','exit_fullscreen'],['.send-game','share'],['.send-close','close_share'],
        ['.lite-game-tools a','details'],['.lite-summary .lite-start','back_to_game']
      ]
      try {
        observer = new PerformanceObserver(list => {
          const entries = list.getEntries()
          for (const e of entries) {
            if (!e.interactionId || e.duration <= 200 || !e.target?.closest) continue
            const control = controls.find(([selector]) => e.target.closest(selector))
            if (!control) continue


            let first = e.processingStart, last = e.processingEnd
            for (const part of entries) {
              if (part.interactionId !== e.interactionId ||
                  Math.abs(part.startTime + part.duration - e.startTime - e.duration) > 8) continue
              first = Math.min(first,part.processingStart)
              last = Math.max(last,part.processingEnd)
            }
            const input = first - e.startTime
            const work = last - first
            const paint = e.duration - input - work
            report(control[1],e.duration,work >= input && work >= paint ? 'handler' : input >= paint ? 'input' : 'paint')
            break
          }
        })
        observer.observe({type:'event',buffered:true,durationThreshold:16})
      } catch { observer?.disconnect() }
    }

    stage.addEventListener('tk-preroll-closed', () => {
      if (reported || document.hidden) return
      const start = performance.now()
      requestAnimationFrame(() => setTimeout(() => {
        report('ad_resume',performance.now()-start,'after_close')
      },0))
    },{once:true})
  }
  const full = document.querySelector('.full, .lite-game-tools [data-mm-fullscreen]')
  const exit = stage.querySelector('.exit')
  const menu = document.querySelector('.actions')
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && stage.classList.contains('expanded')) exit.click()
  })
  const expanded = enabled => {
    stage.classList.toggle('expanded', enabled)
    document.body.classList.toggle('mode', enabled)
    exit.hidden = !enabled
  }

  full.addEventListener('click', event => {
    if (document.fullscreenEnabled && stage.requestFullscreen) return
    if (document.webkitFullscreenEnabled && stage.webkitRequestFullscreen) return
    event.stopPropagation()
    if (menu && !menu.hidden) document.querySelector('.handle').click()
    expanded(true)
  }, true)
  exit.addEventListener('click', () => {
    if (stage.classList.contains('expanded')) expanded(false)
  })
  if (!menu) return
  function previewPlayer() {
    if (stage.querySelector('iframe') || stage.hasAttribute('data-mm-state')) return

    if (location.protocol !== 'file:' && window.origin !== 'null') return

    stage.removeAttribute('data-mm-autoload')
    const loader = stage.querySelector('.loader')
    const frame = document.createElement('iframe')
    frame.title = 'Tekhyat N11'
    frame.allow = window.origin === 'null' ? 'fullscreen; gamepad *' : 'fullscreen; gamepad'
    frame.allowFullscreen = true
    const load = () => {
      loader.hidden = false
      frame.src = stage.dataset.url
    }
    frame.onload = () => {loader.hidden = true}
    frame.onerror = () => stage.dispatchEvent(new Event('mm:frame-error'))
    load()
    stage.append(frame)
    menu.querySelector('.retry').onclick = event => {
      event.stopPropagation()
      load()
    }
    menu.querySelectorAll('button:not(.full):not(.retry):not(.send-dock)').forEach(el => el.hidden = true)
    full.onclick = async event => {
      event.stopPropagation()
      document.querySelector('.handle').click()
      if (stage.classList.contains('expanded')) return
      try {
        await stage.requestFullscreen()
        screen.orientation?.lock?.('landscape').catch(()=>{})
      } catch { expanded(true) }
    }
    document.addEventListener('fullscreenchange', () => {exit.hidden = document.fullscreenElement !== stage})
    exit.onclick = () => {
      if (document.fullscreenElement) document.exitFullscreen()
      expanded(false)
    }
  }

  if (document.readyState === 'complete') previewPlayer()
  else document.addEventListener('DOMContentLoaded', previewPlayer, {once:true})
})()
