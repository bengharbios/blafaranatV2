// Use the game's audio graph for the garage, driving HUD and pause menu.
export function controls(ui, game, preferences) {
  const tools = ui.querySelector('.web-tools');
  const { sound, hud } = game;
  const rows = document.createDocumentFragment();
  const languages = document.createElement('div');
  languages.className = 'setrow mobile-option';
  languages.innerHTML = '<b>Language</b>';
  languages.append(ui.querySelector('.languages').cloneNode(true));
  const languageHint = document.createElement('p');
  languageHint.textContent = 'Switch the interface language.';
  languages.append(languageHint);
  rows.append(languages);
  setting('effects', 'FX quality', [['low', 'Low'], ['medium', 'Medium'], ['high', 'High']], value => {
    ui.dataset.effects = value;
    if (game.env) game.setEffects(value);
    else game.effects = value;
  }, preferences, rows, 'medium');
  const effectsHint = document.createElement('p');
  effectsHint.textContent = 'Adjust sun rays, lens flare and particles.';
  rows.lastElementChild.append(effectsHint);
  ui.querySelector('#sets .setrows').append(rows);
  lookAround(game);
  const lookHint = document.createElement('p');
  lookHint.textContent = 'Drag to look around. Release to centre the camera.';
  ui.querySelector('#keys .tipk').after(lookHint);
  const pauseVolume = ui.querySelector('#vol');
  const speaker = document.createElement('div');
  speaker.className = 'speaker';
  speaker.innerHTML = `
    <button id="audio-toggle" aria-label="Sound" aria-expanded="false" aria-controls="audio-panel">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/>
        <path class="waves" d="M16 9q3 3 0 6m3-9q6 6 0 12"/>
        <path class="cross" d="m16 9 6 6m0-6-6 6"/></svg>
    </button>
    <div id="audio-panel" hidden>
      <label for="level">Volume</label><output for="level"></output>
      <input type="range" id="level" min="0" max="100">
      <label for="radio-level">Radio</label><output for="radio-level"></output>
      <input type="range" id="radio-level" min="0" max="100">
      <button class="silence"></button><button class="station" aria-label="Radio"></button>
    </div>`;
  tools.prepend(speaker);
  const toggle = speaker.querySelector('#audio-toggle');
  const panel = speaker.querySelector('#audio-panel');
  const level = panel.querySelector('#level');
  const mute = panel.querySelector('.silence');
  const radio = panel.querySelector('.station');
  const drivingMute = ui.querySelector('#bmute');
  const pauseMute = ui.querySelector('#pause .more button');

  // Collapsible volume popover (opens below icon, auto-closes after 3s idle or outside click)
  const desktopLevels = [];
  for (const parent of [ui.querySelector('#garage'), ui.querySelector('#drive .tr')]) {
    if (!parent) continue;
    const meter = document.createElement('div');
    meter.className = 'desktop-volume';
    meter.innerHTML = `
      <button type="button" aria-label="Volume" aria-expanded="false"></button>
      <div class="vol-pop" hidden>
        <input type="range" aria-label="Volume" min="0" max="100">
        <output></output>
      </div>`;
    const pop = meter.querySelector('.vol-pop');
    const input = meter.querySelector('input');
    const button = meter.querySelector('button');
    let autoTimer = null;
    const bumpAutoClose = () => {
      clearTimeout(autoTimer);
      autoTimer = setTimeout(() => {
        pop.hidden = true;
        button.setAttribute('aria-expanded', 'false');
      }, 3000);
    };
    input.oninput = () => {
      hud.on.volume(Number(input.value) / 100);
      bumpAutoClose();
    };
    input.onpointerdown = bumpAutoClose;
    input.onkeydown = event => event.stopPropagation();
    button.append(toggle.querySelector('svg').cloneNode(true));
    button.onclick = (e) => {
      e.stopPropagation();
      pop.hidden = !pop.hidden;
      button.setAttribute('aria-expanded', String(!pop.hidden));
      if (!pop.hidden) bumpAutoClose();
      else clearTimeout(autoTimer);
    };
    document.addEventListener('pointerdown', (e) => {
      if (!pop.hidden && !meter.contains(e.target)) {
        pop.hidden = true;
        button.setAttribute('aria-expanded', 'false');
        clearTimeout(autoTimer);
      }
    });
    desktopLevels.push({ button, input, output: meter.querySelector('output') });
    parent.prepend(meter);
  }
  if (!ui.classList.contains('phone')) {
    toggle.textContent = '♫';
    toggle.setAttribute('aria-label', 'Audio settings');
  }
  function sync() {
    const percent = Math.round(sound.volume * 100);
    pauseVolume.value = level.value = percent;
    for (const { button, input, output } of desktopLevels) {
      input.value = percent;
      output.value = percent + '%';
      button.classList.toggle('muted', sound.muted || !percent);
      button.setAttribute('aria-label', sound.muted ? 'Unmute' : 'Mute');
      button.setAttribute('aria-pressed', sound.muted);
    }
    panel.querySelector('output').value = percent + '%';
    speaker.classList.toggle('muted', sound.muted || !percent);
    mute.textContent = sound.muted ? 'Unmute' : 'Mute';
    drivingMute.setAttribute('aria-pressed', sound.muted);
    drivingMute.setAttribute('aria-label', sound.muted ? 'Unmute' : 'Mute');
    if (pauseMute) pauseMute.setAttribute('aria-pressed', sound.muted);
    radio.textContent = sound.station < 0 ? 'Radio off' : '♫ ' + sound.stationName;
  }
  const radioLevel = panel.querySelector('#radio-level');
  radioLevel.value = preferences.read('radioLevel') ?? 75;
  function mixRadio() {
    sound.radioLevel = Number(radioLevel.value) / 100;
    panel.querySelector('output[for="radio-level"]').value = radioLevel.value + '%';
  }
  radioLevel.oninput = () => {
    mixRadio();
    preferences.save('radioLevel', radioLevel.value);
  };
  mixRadio();
  sound.station = Number(preferences.read('station') ?? 0);
  sound.setVolume(Number(preferences.read('volume') ?? 60) / 100);
  sound.muted = preferences.read('muted') === '1';
  hud.muted(sound.muted);
  sync();

  function expand(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', open);
    if (open) sync();
  }
  toggle.onclick = () => expand(panel.hidden);
  document.addEventListener('pointerdown', e => {
    if (!panel.hidden && !speaker.contains(e.target)) expand(false);
  });
  speaker.addEventListener('keydown', e => {
    if (e.key === 'Escape') { expand(false); toggle.focus(); }
    if (e.target.matches('input') || e.key === 'Escape') e.stopPropagation();
  });
  mute.onclick = () => hud.on.mute();
  radio.onclick = () => { sound.nextStation(); sync(); };
  // Keyboard shortcuts and the pause menu also change the HUD mute icon.
  new MutationObserver(() => {
    preferences.save('muted', sound.muted ? '1' : '0');
    sync();
  }).observe(drivingMute, { childList: true });
  hud.on.volume = value => {
    if (sound.muted && value > 0) hud.on.mute();
    sound.setVolume(value);
    preferences.save('volume', Math.round(value * 100));
    sync();
  };
  level.oninput = () => hud.on.volume(Number(level.value) / 100);

  ui.querySelector('#garage').addEventListener('click', event => {
    if (event.target.closest('button') && !sound.muted) sound.play('tick', .12);
  });

  if (!document.fullscreenEnabled || window.tekhyatDesktop) return;
  const full = document.createElement('button');
  full.className = 'fullscreen';
  full.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg>';
  function updateFull() {
    full.setAttribute('aria-label', document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen');
    full.setAttribute('aria-pressed', !!document.fullscreenElement);
  }
  full.onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen().catch(() => hud.toast('Fullscreen unavailable', 2000));
  };
  tools.append(full);
  document.addEventListener('fullscreenchange', updateFull);
  updateFull();
}

export function setting(key, label, options, apply, preferences, rows, initial) {
  const row = document.createElement('div');
  row.className = 'setrow mobile-option';
  const heading = document.createElement('b');
  heading.textContent = label;
  const chips = document.createElement('div');
  chips.className = 'chips';
  chips.role = 'group';
  chips.setAttribute('aria-label', label);
  function select(value) {
    for (const button of chips.children) {
      button.classList.toggle('on', button.value === value);
      button.setAttribute('aria-pressed', button.value === value);
    }
    apply(value);
  }
  for (const [value, text] of options) {
    const button = document.createElement('button');
    button.textContent = text;
    button.value = value;
    button.onclick = () => {
      select(value);
      preferences.save(key, value);
      button.blur();
    };
    chips.append(button);
  }
  const saved = preferences.read(key) ?? initial;
  select(options.some(([value]) => value === saved) ? saved : options[0][0]);
  row.append(heading, chips);
  rows.append(row);
}

// Drag on open road space. Pedals and steering keep their own pointer capture.
function lookAround(game) {
  const { canvas, chase } = game;
  let drag;
  canvas.addEventListener('pointerdown', event => {
    if (game.state !== 'driving' || drag || event.button !== 0) return;
    drag = event;
    chase.looking = true;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.pointerId || game.state !== 'driving') return;
    chase.pan = Math.max(-1.45, Math.min(1.45, (event.clientX - drag.clientX) * 3 / innerWidth));
    chase.tilt = Math.max(-.42, Math.min(.42, (event.clientY - drag.clientY) * 1.6 / innerHeight));
  });
  function release() {
    drag = null;
    chase.looking = false;
  }
  canvas.addEventListener('lostpointercapture', event => {
    if (event.pointerId === drag?.pointerId) release();
  });
  window.addEventListener('blur', release);
}
