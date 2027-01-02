import * as THREE from 'three';
import { OrbitControls } from '/garage/vendor/OrbitControls.js';
import { GLTFLoader } from '/garage/vendor/GLTFLoader.js';
import { DRACOLoader } from '/garage/vendor/DRACOLoader.js';

const canvas = document.getElementById('edCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0d1520);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
camera.position.set(4.5, 2.5, 5.5);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.4));
const dir = new THREE.DirectionalLight(0xffffff, 2.2);
dir.position.set(5, 10, 7);
scene.add(dir);
scene.add(new THREE.GridHelper(20, 20, 0x334155, 0x1e293b));

const draco = new DRACOLoader();
draco.setDecoderPath('/game/draco/');
const loader = new GLTFLoader();
loader.setDRACOLoader(draco);

let rootModel = null;
let selectedObj = null;
let currentBlobUrl = '/game/models/cars/golf75r.glb';
const undoStack = [];
const redoStack = [];
const overrides = { hiddenMeshes: [], colors: {}, transforms: {}, texts: [] };

function pushUndo(action) {
  undoStack.push(action);
  redoStack.length = 0;
}

function resize() {
  const r = canvas.parentElement.getBoundingClientRect();
  renderer.setSize(r.width, r.height, false);
  camera.aspect = r.width / Math.max(1, r.height);
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

function countTriangles(obj) {
  let tris = 0;
  obj.traverse(o => {
    if (o.isMesh && o.geometry) {
      tris += o.geometry.index ? o.geometry.index.count / 3 : o.geometry.attributes.position.count / 3;
    }
  });
  return Math.round(tris);
}

function loadGlb(url) {
  currentBlobUrl = url;
  document.getElementById('edStatus').textContent = 'جاري التحميل...';
  loader.load(url, (gltf) => {
    if (rootModel) scene.remove(rootModel);
    rootModel = gltf.scene;
    scene.add(rootModel);
    selectedObj = rootModel;
    document.getElementById('meshStats').textContent = `المضلعات: ${countTriangles(rootModel).toLocaleString()}`;
    document.getElementById('edStatus').textContent = 'تم تحميل المجسم ✓';
  });
}

// Raycast mesh selection
const raycaster = new THREE.Raycaster();
const ptr = new THREE.Vector2();
canvas.addEventListener('pointerdown', (e) => {
  if (!rootModel) return;
  const r = canvas.getBoundingClientRect();
  ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  ptr.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  raycaster.setFromCamera(ptr, camera);
  const hits = raycaster.intersectObject(rootModel, true);
  if (hits.length) {
    selectedObj = hits[0].object;
    document.getElementById('edStatus').textContent = `المحدد: ${selectedObj.name || 'Mesh'}`;
  }
});

document.getElementById('modelPick').onchange = (e) => loadGlb(e.target.value);

document.getElementById('meshColor').oninput = (e) => {
  if (!selectedObj || !selectedObj.isMesh) return;
  const prev = selectedObj.material.color.getHexString();
  selectedObj.material = selectedObj.material.clone();
  selectedObj.material.color.set(e.target.value);
  overrides.colors[selectedObj.name || 'root'] = e.target.value;
  pushUndo({ type: 'color', obj: selectedObj, prev: '#' + prev, next: e.target.value });
};

document.getElementById('btnHideMesh').onclick = () => {
  if (!selectedObj) return;
  selectedObj.visible = !selectedObj.visible;
  if (!selectedObj.visible) overrides.hiddenMeshes.push(selectedObj.name);
};

document.getElementById('btnUndo').onclick = () => {
  const act = undoStack.pop();
  if (!act) return;
  redoStack.push(act);
  if (act.type === 'color') act.obj.material.color.set(act.prev);
};

document.getElementById('btnRedo').onclick = () => {
  const act = redoStack.pop();
  if (!act) return;
  undoStack.push(act);
  if (act.type === 'color') act.obj.material.color.set(act.next);
};

// Arabic/RTL Canvas Texture Decal Sprite
document.getElementById('addText3dBtn').onclick = () => {
  const txt = document.getElementById('text3dInput').value.trim();
  if (!txt) return;
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(15,23,42,0.85)';
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#efb84c';
  ctx.font = 'bold 48px Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(txt, 256, 64);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) }));
  spr.scale.set(2.2, 0.55, 1);
  spr.position.set(0, 1.8, 0);
  scene.add(spr);
  overrides.texts.push({ text: txt, pos: [0, 1.8, 0] });
};

// Upload GLB/Texture to Vercel Blob
document.getElementById('blobFileInput').onchange = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  document.getElementById('edStatus').textContent = 'جاري الرفع إلى Vercel Blob...';
  const buf = await file.arrayBuffer();
  const base64 = btoa(String.fromCharCode(...new Uint8Array(buf)));
  const res = await fetch('/api/assets/upload', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename: file.name, contentType: file.type || 'application/octet-stream', base64 }),
  });
  const data = await res.json();
  if (!res.ok) {
    document.getElementById('edStatus').textContent = data.error || 'فشل الرفع';
    return;
  }
  if (file.name.toLowerCase().endsWith('.glb')) loadGlb(data.url);
  else document.getElementById('edStatus').textContent = 'تم رفع الخامة: ' + data.url;
};

async function saveScene(status) {
  const res = await fetch('/api/assets/scenes', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      targetType: 'vehicle',
      targetId: currentBlobUrl.split('/').pop()?.replace('.glb', '') || 'custom',
      blobUrl: currentBlobUrl,
      overridesJson: JSON.stringify(overrides),
      status,
    }),
  });
  const data = await res.json();
  document.getElementById('edStatus').textContent = res.ok
    ? `تم الحفظ (${status}) · نسخة v${data.version}`
    : (data.error || 'خطأ في الحفظ');
}

document.getElementById('saveDraftBtn').onclick = () => saveScene('draft');
document.getElementById('publishSceneBtn').onclick = () => saveScene('published');

loadGlb(currentBlobUrl);
(function anim() {
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(anim);
})();
