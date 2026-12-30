import { setting } from './controls.js';

export function mobileControls(ui, game, preferences) {
  const garage = ui.querySelector('#garage');
  const details = document.createElement('div');
  details.className = 'vehicle-details';
  const side = garage.querySelector('.side');
  side.before(details);
  details.append(garage.querySelector('#count'), side);

  const touch = ui.querySelector('#touch');
  const wheel = touch.querySelector('.steer');
  const pedals = document.createElement('div');
  pedals.className = 'pedals';
  pedals.append(...touch.querySelectorAll('.ped, .rnd'));

  const arrows = document.createElement('div');
  arrows.className = 'steering-arrows';
  arrows.dir = 'ltr';
  arrows.innerHTML = `
    <button aria-label="Steer left" value="1">◀</button>
    <button aria-label="Steer right" value="-1">▶</button>`;
  touch.append(arrows, pedals);

  const held = new Map();
  function steer() {
    const active = [...held.values()].at(-1);
    game.input.touch.steer = active ? Number(active.value) : 0;
    for (const button of arrows.children) button.classList.toggle('in', button === active);
  }
  arrows.addEventListener('pointerdown', event => {
    const button = event.target.closest('button');
    if (!button || game.state !== 'driving') return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    held.set(event.pointerId, button);
    steer();
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    arrows.addEventListener(name, event => {
      if (held.delete(event.pointerId)) steer();
    });
  }
  function release() {
    held.clear();
    steer();
  }
  function resetTouch() {
    game.input.releaseTouch();
    release();
    touch.querySelectorAll('.in').forEach(el => el.classList.remove('in'));
  }
  window.addEventListener('blur', resetTouch);
  screen.orientation?.addEventListener('change', resetTouch);

  const hazard = document.createElement('button');
  hazard.textContent = '⚠︎';
  hazard.id = 'hazard';
  game.hazardButton = hazard;
  hazard.setAttribute('aria-label', 'Hazard lights');
  hazard.onclick = () => game.input.onAction('hazard');
  ui.querySelector('#bcam').before(hazard);

  const rows = document.createDocumentFragment();
  setting('steering', 'Steering', [['wheel', 'Wheel'], ['arrows', 'Arrows']], mode => {
    release();
    wheel.classList.toggle('hide', mode !== 'wheel');
    arrows.classList.toggle('hide', mode !== 'arrows');
  }, preferences, rows);
  const steeringHelp = document.createElement('p');
  steeringHelp.textContent = 'Steer with the wheel or tap the arrows.';
  rows.lastElementChild.append(steeringHelp);
  setting('controls', 'UI size', [['0.85', 'Compact'], ['1', 'Normal'], ['1.15', 'Large']],
    value => ui.style.setProperty('--control-size', value), preferences, rows, '1');
  const sizeHelp = document.createElement('p');
  sizeHelp.textContent = 'Resize driving controls and instruments.';
  rows.lastElementChild.append(sizeHelp);

  const camera = document.createElement('div');
  camera.className = 'setrow mobile-option';
  camera.innerHTML = `
    <b>Camera zoom</b>
    <div class="zoom-range"><input type="range" min="0" max="12" step="1" aria-label="Widen view">
    <output></output></div>
    <p>Move right for a wider view.</p>`;
  const slider = camera.querySelector('input');
  slider.value = preferences.read('viewAngle') ?? 6;
  function widen() {
    const degrees = Number(slider.value);
    camera.querySelector('output').value = degrees + '°';
    game.chase.widen = degrees;
  }
  slider.oninput = () => {
    preferences.save('viewAngle', slider.value);
    widen();
  };
  slider.onkeydown = event => event.stopPropagation();
  widen();
  rows.append(camera);
  ui.querySelector('#sets .setrows').append(rows);

  // The game hides touch controls on pause, replay and return to the garage.
  new MutationObserver(release).observe(touch, { attributes: true, attributeFilter: ['class'] });
}
