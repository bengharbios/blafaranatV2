import { localize } from './language.js';
import { controls } from './controls.js';
import { enableInstall } from './install.js';
import { graffitiWall } from './graffiti.js';

const install = enableInstall();

if (!window.__tekhyat) {
  throw new Error('Game module failed to start');
}

window.__tekhyat.ready.catch(() => {
  const retry = document.createElement('button');
  retry.textContent = document.documentElement.lang === 'ar' ? 'إعادة المحاولة' : 'Retry';
  retry.onclick = () => location.reload();
  document.querySelector('#lgo')?.replaceWith(retry);
});

const ui = document.querySelector('#ui');
const tools = document.createElement('div');
tools.className = 'web-tools';
tools.dir = 'ltr';
tools.innerHTML = `
  <div class="languages">
    <button type="button" lang="en" aria-label="English" value="en">EN</button>
    <button type="button" lang="ar" aria-label="العربية" value="ar">AR</button>
  </div>`;
ui.querySelector('#garage').append(tools);

const preferences = {
  read(key) {
    try { return localStorage.getItem('tekhyat.' + key); } catch { return null; }
  },
  save(key, value) {
    try { localStorage.setItem('tekhyat.' + key, value); } catch { /* Private browsing */ }
  }
};

if (ui.classList.contains('phone')) {
  const { mobileControls } = await import('./mobile.js');
  mobileControls(ui, window.__tekhyat.game, preferences);
}
install(tools, window.__tekhyat.ready);
controls(ui, window.__tekhyat.game, preferences);
localize(ui, preferences);
graffitiWall(ui, window.__tekhyat.game);
