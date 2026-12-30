// Only load the publisher SDK after a player explicitly chooses an offer.
const sdkURL = 'https://playgama.com/ads/v0.3.js?clid=p_a9ac6cb0-c026-47c1-8473-cdfd43c34769';
let sdk;

function loadAds() {
  sdk ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const ready = () => {
      clearTimeout(timeout);
      resolve(window.pgAds);
    };
    const queue = window.pgAdsCallbacks ??= [];
    const fail = () => {
      clearTimeout(timeout);
      const index = queue.indexOf(ready);
      if (index >= 0) queue.splice(index, 1);
      script.remove();
      reject(new Error('Rewarded ads unavailable'));
    };
    const timeout = setTimeout(fail, 12000);
    script.src = sdkURL;
    script.async = true;
    script.onerror = fail;
    queue.push(ready);
    document.head.append(script);
  }).then(async ads => {
    await ads.init({ gameId: 'tekhyat-n11' });
    return ads;
  }).catch(error => {
    sdk = undefined;
    throw error;
  });
  return sdk;
}

export function watchReward({ signal, eligible, pause, grant }, load = loadAds) {
  return new Promise(resolve => {
    let done = false, granted = false, resume;
    let timer = setTimeout(fail, 12000);
    function finish(result) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      signal.removeEventListener('abort', fail);
      resume?.();
      resolve(granted ? 'success' : result);
    }
    function fail() { finish('unavailable'); }
    if (signal.aborted) return fail();
    signal.addEventListener('abort', fail);
    load().then(async ads => {
      if (done) return;
      const ad = await ads.requestOutOfPageAd('rewarded');
      if (done) return;
      function show() {
        if (done || resume) return;
        if (!eligible()) return fail();
        clearTimeout(timer);
        timer = setTimeout(fail, 180000);
        resume = pause();
        try { ad.show(); } catch { fail(); }
      }
      ad.addEventListener('rewarded', () => {
        if (!done && resume && !granted) {
          granted = true;
          grant();
        }
      });
      ad.addEventListener('closed', () => finish('skipped'));
      ad.addEventListener('empty', fail);
      ad.addEventListener('ready', show);
      if (ad.state === 'ready') show();
      if (ad.state === 'empty' || ad.state === 'closed') fail();
    }).catch(fail);
  });
}

const amount = 1000;
const cooldown = 5 * 60 * 1000;
const dailyLimit = 5;

export function cashLimit(preferences) {
  let last = 0, count = 0;
  function read() {
    const [stamp, total] = (preferences.read('adCoins') || '').split(',').map(Number);
    if (stamp > last && Number.isInteger(total)) {
      last = stamp;
      count = total;
    }
    if (new Date(last).toDateString() !== new Date().toDateString()) count = 0;
  }
  return {
    wait() {
      read();
      return count >= dailyLimit ? Infinity : Math.max(0, Math.ceil((last + cooldown - Date.now()) / 1000));
    },
    record() {
      read();
      last = Date.now();
      preferences.save('adCoins', last + ',' + ++count);
    }
  };
}

function pauseGame(ui, game) {
  const { sound, input } = game;
  const { muted } = sound;
  const { onAction } = input;
  ui.inert = true;
  input.onAction = () => {};
  sound.setMuted(true);
  return () => {
    ui.inert = false;
    input.onAction = onAction;
    sound.setMuted(muted);
  };
}

export function enableRewards(ui, game, preferences) {
  const { purse } = game;
  const claimed = new WeakSet();
  const limit = cashLimit(preferences);
  const crash = ui.querySelector('#crash');
  const shop = ui.querySelector('#shop');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'ad-reward';
  button.setAttribute('aria-live', 'polite');
  button.innerHTML = `<span class="reward-video"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.6"/>
    <path fill="currentColor" d="M10 7v10l7-5z"/></svg><em></em></span>
    <span><strong></strong><small></small></span><bdi></bdi>`;
  const badge = button.querySelector('em');
  const label = button.querySelector('strong');
  const hint = button.querySelector('small');
  const value = button.querySelector('bdi');
  let active, receipt, error, timer;
  const tr = (en, ar) => document.documentElement.lang === 'ar' ? ar : en;

  function offer() {
    if (!navigator.onLine) return;
    const id = game.spec.id;
    const held = purse.held(id);
    if (!crash.classList.contains('hide') && game.state === 'crashed' && game.mode === 'free') {
      const run = game.crashInfo;
      if (!run || claimed.has(run)) return;
      const wear = purse.car(id).wear;
      if (!held && wear < .02) return;
      return { panel: crash, id, run, wear, type: held ? 'release' : 'repair' };
    }
    if (!shop.classList.contains('hide') && game.state === 'showroom') {
      return { panel: shop, id, type: held ? 'release' : 'cash' };
    }
  }

  function same(a, b) {
    return a && b && a.panel === b.panel && a.id === b.id && a.run === b.run && a.type === b.type;
  }

  function describe(item, success) {
    const money = n => n.toLocaleString('en-US') + tr(item.panel === shop ? ' DZD' : ' DA', ' دج');
    if (item.type === 'repair') {
      // Match the garage's price rounding.
      const price = Math.max(100, Math.round(item.wear * 120) * 100);
      return [
        success ? tr('Car repaired', 'تم إصلاح السيارة') : tr('Repair for free', 'صلّح سيارتك مجانًا'),
        success ? tr('Engine back to full power', 'استعدت قوة المحرك كاملة') :
          tr('Restore full engine power', 'استعد قوة المحرك كاملة'),
        tr(success ? 'Saved ' : 'Save ', success ? 'وفّرت ' : 'وفّر ') + money(price)
      ];
    }
    if (item.type === 'release') {
      return [
        success ? tr('Car released', 'تم استرجاع السيارة') : tr('Get your car back now', 'استرجع سيارتك الآن'),
        game.spec.name,
        tr(success ? 'Saved ' : 'Save ', success ? 'وفّرت ' : 'وفّر ') + money(3000)
      ];
    }
    const paid = item.paid ?? Math.min(purse.debt, amount / 2);
    return [
      success ? tr('Reward collected', 'تم استلام المكافأة') : tr('Claim your bonus', 'استلم مكافأتك'),
      paid ? tr(`${money(amount - paid)} cash · ${money(paid)} to debt`, `${money(amount - paid)} نقدًا · ${money(paid)} للدَّين`) :
        tr('Up to 5 rewards per day', 'حتى 5 مكافآت يوميًا'),
      '+' + money(amount)
    ];
  }

  function render() {
    clearTimeout(timer);
    const current = offer();
    if (active && !active.showing && !same(active, current)) active.controller.abort();
    if (receipt && (receipt.panel.classList.contains('hide') || receipt.id !== game.spec.id ||
        (receipt.run && game.crashInfo !== receipt.run))) receipt = null;
    const item = receipt || current;
    if (!item || !navigator.onLine) {
      button.remove();
      error = null;
      return;
    }
    if (button.parentElement !== item.panel) {
      item.panel.querySelector(item.panel === crash ? '#cstats' : '#shopcash').after(button);
    }
    const wait = item.type === 'cash' && !receipt && !active ? limit.wait() : 0;
    const [title, detail, price] = describe(item, !!receipt);
    button.dataset.reward = item.type;
    button.classList.toggle('collected', !!receipt);
    button.disabled = !!active || !!receipt || wait > 0;
    badge.textContent = tr('Ad', 'إعلان');
    label.textContent = active ? tr('Loading ad…', 'جارٍ تحميل الإعلان…') : title;
    value.textContent = price;
    hint.textContent = detail;
    if (receipt && !active && item.panel === shop) {
      timer = setTimeout(() => { receipt = null; render(); }, 3000);
    } else if (wait === Infinity) {
      label.textContent = tr('Daily limit reached', 'بلغت الحد اليومي');
      timer = setTimeout(render, 30000);
    } else if (wait) {
      const time = Math.floor(wait / 60) + ':' + String(wait % 60).padStart(2, '0');
      label.textContent = tr('Next reward in ', 'المكافأة التالية بعد ') + time;
      timer = setTimeout(render, 1000);
    } else if (error && !active) {
      hint.textContent = error === 'skipped' ? tr('Ad skipped · No reward', 'لم يكتمل الإعلان · لم تحصل على مكافأة') :
        tr('Ad unavailable · Try again later', 'الإعلان غير متوفر · حاول لاحقًا');
    }
  }

  // Keep Enter and Space on the focused offer out of the game's restart bindings.
  button.onkeydown = event => {
    if (event.key === 'Enter' || event.key === ' ') event.stopPropagation();
  };
  button.onclick = async () => {
    const item = offer();
    if (!item || active || receipt || (item.type === 'cash' && limit.wait())) return render();
    const controller = new AbortController();
    active = { ...item, controller };
    error = null;
    render();
    const result = await watchReward({
      signal: controller.signal,
      eligible: () => !document.hidden && same(item, offer()) && (item.type !== 'cash' || !limit.wait()),
      pause() {
        active.showing = true;
        return pauseGame(ui, game);
      },
      grant() {
        if (item.run) claimed.add(item.run);
        if (item.type === 'cash') {
          item.paid = purse.earn(amount);
          limit.record();
        } else {
          if (item.type === 'release') delete purse.pound[item.id];
          else purse.car(item.id).wear = 0;
          purse.save();
        }
        receipt = item;
        if (item.panel === shop) game.refreshShow();
      }
    });
    active = null;
    if (!controller.signal.aborted && result !== 'success') error = result;
    render();
  };

  const observer = new MutationObserver(render);
  for (const panel of [shop, crash]) observer.observe(panel, { attributeFilter: ['class'] });
  observer.observe(ui.querySelector('#items'), { childList: true });
  observer.observe(document.documentElement, { attributeFilter: ['lang'] });
  window.addEventListener('online', render);
  window.addEventListener('offline', render);
  window.addEventListener('pagehide', () => active?.controller.abort());
  render();
}
