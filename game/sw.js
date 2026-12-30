// Increment the revision when shipping changes to any offline asset.
const prefix = 'tekhyat-n11:' + self.registration.scope + ':';
const mobile = new URL(self.location).searchParams.has('phone');
const previous = prefix + (mobile ? '16-mobile' : '16');
const version = prefix + (mobile ? '17-mobile' : '17');
const shell = [
  // Pages redirects index.html to the directory. Cache the final URL for navigation.
  "./",
  "web.js",
  "rewarded-ads.js",
  "assets/index-BKADp_PW.js",
  "web.css",
  "loading.js",
  "mobile.js",
  "graffiti.js",
  "controls.js",
  "install.js",
  "language.js",
  "labels.js",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png"
];
// Runtime models use the baked traffic meshes and the 19 selectable cars.
// Skip build inputs, duplicate decoders and fallback font formats.
const assets = [
  "fonts/ibm-plex-sans-arabic-400.woff2",
  "fonts/ibm-plex-sans-arabic-600.woff2",
  "fonts/ibm-plex-sans-arabic-700.woff2",
  "fonts/plus-jakarta-sans.woff2",
  "fonts/space-grotesk.woff2",
  "assets/cairo-arabic-700-normal-D3nDedWX.woff2",
  "assets/cairo-arabic-800-normal-G1qvPr6G.woff2",
  "assets/cairo-arabic-900-normal-DNm2WYV7.woff2",
  "assets/cairo-latin-600-normal-mGS0uvCM.woff2",
  "assets/cairo-latin-700-normal-C3GYtKbV.woff2",
  "assets/cairo-latin-800-normal-BBdTpBXf.woff2",
  "assets/cairo-latin-900-normal-CZYZHNME.woff2",
  "assets/cairo-latin-ext-700-normal-Cscux539.woff2",
  "assets/cairo-latin-ext-800-normal-ChnkP8hn.woff2",
  "assets/index-DsxnDef8.css",
  "audio/belt.flac",
  "audio/cabin.flac",
  "audio/crash_bar.flac",
  "audio/crash_glass.flac",
  "audio/crash_hood.flac",
  "audio/crash_metal.flac",
  "audio/crash_metal2.flac",
  "audio/eng_diesel.flac",
  "audio/eng_petrol.flac",
  "audio/horn_a.flac",
  "audio/horn_b.flac",
  "audio/horn_bus.flac",
  "audio/horn_c.flac",
  "audio/horn_truck.flac",
  "audio/lever.flac",
  "audio/pass0.flac",
  "audio/pass1.flac",
  "audio/pass2.flac",
  "audio/pass3.flac",
  "audio/pass_truck.flac",
  "audio/rain.flac",
  "audio/skid.flac",
  "audio/tick.flac",
  "audio/tock.flac",
  "draco/draco_decoder.js",
  "draco/draco_decoder.wasm",
  "draco/draco_wasm_wrapper.js",
  "map/algiers.bin",
  "map/algiers.json",
  "map/oran.bin",
  "map/oran.json",
  ...(mobile ? ['models/traffic-base.bin', 'models/traffic-detail.bin'] : [
    "models/baked-real/audi-rs3.bin",
    "models/baked-real/cupra.bin",
    "models/baked-real/doblo-2025.bin",
    "models/baked-real/geely-coolray.bin",
    "models/baked-real/leon-fr.bin",
    "models/baked-real/mg5.bin",
    "models/baked-real/peugeot-208-gtline.bin",
    "models/baked-real/picanto-gtline.bin",
    "models/baked-real/polo-mk6.bin",
    "models/baked-real/renault-master.bin",
    "models/baked/audi-a3-8v.bin",
    "models/baked/box-truck-lct.bin",
    "models/baked/city-bus.bin",
    "models/baked/clio4-gtline.bin",
    "models/baked/golf7.bin",
    "models/baked/golf75r.bin",
    "models/baked/golf85r.bin",
    "models/baked/hatch-ace.bin",
    "models/baked/hatch-milano.bin",
    "models/baked/ibiza-fr.bin",
    "models/baked/moto-rider.bin",
    "models/baked/pickup-hilux.bin",
    "models/baked/renault-symbol.bin",
    "models/baked/taxi-sedan.bin",
    "models/baked/van-compact.bin",
  ]),
  "models/cars/golf75r.glb",
  "models/cars/golf85r.glb",
  "models/cars/hd/audi-a3-8v.glb",
  "models/cars/hd/clio4-gtline.glb",
  "models/cars/hd/golf7.glb",
  "models/cars/hd/ibiza-fr.glb",
  "models/cars/hd/renault-symbol.glb",
  "models/cars/real/audi-rs3.glb",
  "models/cars/real/cupra.glb",
  "models/cars/real/doblo-2025.glb",
  "models/cars/real/geely-coolray.glb",
  "models/cars/real/leon-fr.glb",
  "models/cars/real/mg5.glb",
  "models/cars/real/peugeot-208-gtline.glb",
  "models/cars/real/picanto-gtline.glb",
  "models/cars/real/polo-mk6.glb",
  "models/cars/real/renault-master.glb",
  "models/slim/audi-a3-8v.bin",
  "models/slim/audi-rs3.bin",
  "models/slim/clio4-gtline.bin",
  "models/slim/cupra.bin",
  "models/slim/doblo-2025.bin",
  "models/slim/geely-coolray.bin",
  "models/slim/golf7.bin",
  "models/slim/golf75r.bin",
  "models/slim/golf85r.bin",
  "models/slim/hatch-ace.bin",
  "models/slim/hatch-milano.bin",
  "models/slim/ibiza-fr.bin",
  "models/slim/leon-fr.bin",
  "models/slim/mg5.bin",
  "models/slim/peugeot-208-gtline.bin",
  "models/slim/picanto-gtline.bin",
  "models/slim/polo-mk6.bin",
  "models/slim/renault-master.bin",
  "models/slim/renault-symbol.bin",
  "models/traffic/hatch-ace.glb",
  "models/traffic/hatch-milano.glb"
];
const indexURL = new URL('index.html', self.registration.scope).href;

const files = [...shell, ...assets];
const expected = files.map(path => new URL(path, self.registration.scope).href);
let saving;
let phase = 'checking';
let saved = 0;

async function missingFiles() {
  const cache = await caches.open(version);
  const keys = new Set((await cache.keys()).map(request => request.url));
  const missing = files.filter((file, i) => !keys.has(expected[i]));
  saved = files.length - missing.length;
  return {cache, missing};
}

// Complete a partial download before switching to a new version. The old
// worker and its cache stay usable if a fetch or a storage write fails.
async function fill() {
  phase = 'saving';
  try {
    const {cache, missing} = await missingFiles();
    // Refresh the shell and reuse unchanged models from the previous release.
    const old = (await caches.keys()).includes(previous) ? await caches.open(previous) : null;
    for (const file of missing) {
      const request = new Request(file, shell.includes(file) ? {cache: 'no-cache'} : {priority: 'low'});
      const reused = old && !shell.includes(file) ? await old.match(request) : null;
      const response = reused || await fetch(request);
      if (!response.ok || response.redirected || (file !== './' &&
        /text\/html/i.test(response.headers.get('content-type') || ''))) {
        throw new Error('Invalid offline file: ' + file);
      }
      await cache.put(request, response);
      saved++;
    }
    if ((await missingFiles()).missing.length) throw new Error('Incomplete offline cache');
    phase = 'ready';
  } catch (error) {
    phase = 'failed';
    throw error;
  }
}

function completeFiles() {
  if (!saving) saving = fill().finally(() => { saving = undefined; });
  return saving;
}

self.addEventListener('install', event => {
  event.waitUntil(completeFiles().then(() => self.skipWaiting()));
});

self.addEventListener('message', event => {
  if (event.data?.type !== 'n11:inspect' || !event.ports[0]) return;
  event.waitUntil((async () => {
    try {
      if (!saving && (phase === 'checking' || event.data.verify)) {
        const {missing} = await missingFiles();
        if (!missing.length) phase = 'ready';
        else if (event.data.repair) await completeFiles();
        else phase = 'failed';
      }
    } catch { phase = 'failed'; }
    event.ports[0].postMessage({phase, saved, total:files.length, mobile});
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== version)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const url = new URL(request.url);
  url.search = '';
  const key = url.href === indexURL ? self.registration.scope : url.href;
  event.respondWith(caches.match(key, { cacheName: version })
    .then(response => response || fetch(request)));
});
