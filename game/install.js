const wiki = location.origin;

// Each frame is responsible for verifying its own storage partition.
function offlineBridge() {
  let current = {phase:'starting'};
  let watching = false;
  const report = data => {
    current = data;
    if (watching) window.parent.postMessage({type:'n11:offline', usage:1, ...current}, wiki);
  };
  const pending = () => current.phase !== 'ready' && current.phase !== 'failed';
  if (window.parent !== window) {
    window.addEventListener('message', event => {
      if (event.source !== window.parent || event.origin !== wiki) return;
      if (event.data?.type === 'n11:driving?') {
        const active = !document.hidden && window.__tekhyat?.game?.state === 'driving';
        window.parent.postMessage({type:'n11:driving', active}, wiki);
        return;
      }
      if (event.data?.type !== 'n11:status') return;
      watching = true;
      report(current);
    });
  }
  return {report, pending};
}

export function enableInstall() {
  const {report, pending} = offlineBridge();
  let workers;
  try { workers = navigator.serviceWorker; } catch {}
  if (!window.isSecureContext || !workers || !/^https?:$/.test(location.protocol)) {
    report({phase:'failed'});
    return () => {};
  }

  const button = document.createElement('button');
  button.className = 'install';
  button.textContent = 'Install';
  const standalone = matchMedia('(display-mode: standalone), (display-mode: fullscreen)');
  const installed = () => { button.hidden = standalone.matches || !!navigator.standalone; };
  installed();
  standalone.addEventListener('change', installed);

  let prompt;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    prompt = event;
  });
  window.addEventListener('appinstalled', () => {
    prompt = null;
    button.hidden = true;
  });

  return (tools, gameReady) => {
    const help = document.createElement('dialog');
    help.className = 'install-help';
    help.innerHTML = `
      <h2>Install N11</h2>
      <p>Open the browser menu and choose Install app or Add to Home Screen. On iPhone or iPad, use Share → Add to Home Screen.</p>
      <p role="status">Saving game files for offline play…</p>
      <form method="dialog"><button class="primary">Close</button></form>`;
    tools.append(button, help);
    help.addEventListener('keydown', event => event.stopPropagation());
    button.onclick = async () => {
      if (!prompt) return help.showModal();
      const request = prompt;
      prompt = null;
      await request.prompt();
    };

    const status = help.querySelector('[role=status]');
    let generation = 0;
    const failed = () => {
      generation++;
      status.textContent = 'Offline download failed. Check storage and reload while online.';
      report({phase:'failed'});
    };
    const mobile = !!tools.closest('.phone') && 'DecompressionStream' in window;
    const workerURL = mobile ? './sw.js?phone' : './sw.js';
    function observe(registration) {
      const run = ++generation;
      let inspectAgain;
      let repair = true;
      function inspect() {
        if (run !== generation) return;
        clearTimeout(inspectAgain);
        const worker = registration.installing || registration.waiting || registration.active;
        if (!worker || worker.state === 'redundant') return failed();
        const channel = new MessageChannel();
        const port = channel.port1;
        const alarm = setTimeout(() => {
          port.close();
          if (run === generation) failed();
        }, 45000);
        port.onmessage = event => {
          clearTimeout(alarm);
          port.close();
          if (run !== generation) return;
          const {phase, saved, total, mobile:phone} = event.data;
          if (phase === 'failed' || phone !== mobile) return failed();
          if (phase === 'ready' && worker.state === 'activated' && workers.controller === worker) {
            status.textContent = 'Ready to play offline';
            report({phase, saved, total});
            return;
          }
          status.textContent = 'Saving game files for offline play… ' + saved + '/' + total;
          report({phase:'saving', saved, total});
          inspectAgain = setTimeout(inspect, 1100);
        };
        try {
          worker.postMessage({type:'n11:inspect', verify:repair, repair:repair && navigator.onLine}, [channel.port2]);
          repair = false;
        } catch {
          clearTimeout(alarm);
          port.close();
          failed();
        }
      }
      inspect();
    }
    // A cold offline launch must not wait on a script update or shader compilation.
    if (!navigator.onLine && workers.controller) {
      workers.getRegistration().then(registration => {
        if (!registration?.active) return failed();
        observe(registration);
      }).catch(failed);
      return;
    }
    gameReady.then(async () => {
      const registration = await workers.register(workerURL);
      registration.addEventListener('updatefound', () => {
        const next = registration.installing;
        if (!next) return;
        next.addEventListener('statechange', () => {
          if (next.state === 'redundant' && pending()) failed();
        });
        observe(registration);
      });
      workers.addEventListener('controllerchange', () => observe(registration));
      observe(registration);
    }).catch(failed);
  };
}
