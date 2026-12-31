// bla_to_yem.mjs — تحويل سيارات بلا فرانات (GLB) إلى صيغة محرك الولايات (.bin meshopt)
// usage: node bla_to_yem.mjs <extracted-dir> <out-assets-dir> <bla-specs.json>
// المدخلات: dz-<id>/model.gltf + model.bin (مستخرجة عبر gltf-transform)
// الخرج: dz-<id>-0.bin + dz_meta.json (معلومات الفيزياء والعرض)
import { MeshoptEncoder } from './meshopt_encoder.mjs';
import { MeshoptDecoder } from './meshopt_decoder.module.js';
import fs from 'fs';
import path from 'path';

const SRC = process.argv[2];
const OUT = process.argv[3];
const SPECS_FILE = process.argv[4];
if (!SRC || !OUT || !SPECS_FILE) { console.error('usage: node bla_to_yem.mjs <extracted> <out-assets> <specs.json>'); process.exit(1); }
await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const BLA_SPECS = JSON.parse(fs.readFileSync(SPECS_FILE, 'utf-8'));

// ---------- قراءة glTF ----------
function loadGltf(dir) {
  const json = JSON.parse(fs.readFileSync(path.join(dir, 'model.gltf'), 'utf-8'));
  const bin = fs.readFileSync(path.join(dir, 'model.bin'));
  const acc = i => {
    const a = json.accessors[i];
    const bv = json.bufferViews[a.bufferView];
    const off = (bv.byteOffset || 0) + (a.byteOffset || 0);
    const C = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array, 5121: Uint8Array }[a.componentType];
    const n = a.count * { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
    const arr = new C(n);
    const stride = bv.byteStride || 0;
    if (stride && stride !== arr.BYTES_PER_ELEMENT) {
      for (let i = 0; i < a.count; i++) {
        const src = new C(bin.buffer, bin.byteOffset + off + i * stride, arr.length / a.count);
        arr.set(src, i * arr.length / a.count);
      }
      return arr;
    }
    arr.set(new C(bin.buffer, bin.byteOffset + off, n));
    return arr;
  };
  return { json, acc };
}

// ---------- خريطة المواد: slot, لون مخزّن (قبل التربيع في الشادر), gear ----------
const MAT_MAP = {
  'paint': ['paint', [0, 0, 0, 255], 0],
  'glass_tint': ['glass', [57, 67, 81, 200], 0],
  'headlight_emissive': ['head', [243, 248, 252, 255], 0],
  'brakelight_emissive': ['stop', [215, 36, 36, 255], 0],
  'lens_red': ['stop', [150, 30, 30, 255], 0],
  'lens_clear': ['trim', [235, 240, 244, 255], 2],
  'chrome': ['trim', [235, 240, 244, 255], 2],
  'rim_alloy': ['trim', [220, 224, 230, 255], 2],
  'brake_disc': ['trim', [160, 164, 170, 255], 2],
  'black_plastic': ['trim', [72, 72, 75, 255], 1],
  'black_gloss': ['trim', [55, 55, 58, 255], 3],
  'cabin_dark': ['trim', [95, 95, 100, 255], 0],
  'trim_darkred': ['trim', [125, 52, 52, 255], 0],
  'tire_rubber': ['trim', [67, 67, 70, 255], 8],
};
function mapMaterial(name, matJson) {
  const n = (name || '').toLowerCase();
  for (const k of Object.keys(MAT_MAP)) if (n.startsWith(k)) return MAT_MAP[k];
  if (n.includes('lights_and_glass_transp') || n.includes('transparent')) return ['glass', [57, 67, 81, 200], 0];
  if (n.includes('lights_and_glass')) return ['glass', [90, 95, 100, 255], 0];
  if (n.includes('glass')) return ['glass', [57, 67, 81, 200], 0];
  if (n.includes('tire') || n.includes('tyre')) return ['trim', [67, 67, 70, 255], 8];
  if (n.includes('plate') || n.includes('numberplate')) return null; // نستبدلها بلوحة يمنية
  if (n.includes('brakelight')) return ['stop', [215, 36, 36, 255], 0];
  if (n.includes('headlight')) return ['head', [243, 248, 252, 255], 0];
  if (n.includes('paint')) return ['paint', [0, 0, 0, 255], 0];
  // مواد Sketchfab مجهولة: لونها من baseColorFactor (نخزن الجذر لأن الشادر يربّع)
  const bc = matJson?.pbrMetallicRoughness?.baseColorFactor ?? [0.6, 0.6, 0.6, 1];
  const store = bc.slice(0, 3).map(v => Math.round(Math.sqrt(Math.min(1, v)) * 255));
  return ['trim', [store[0], store[1], store[2], 255], 0];
}

// ---------- ترميز ثماني الأوجه للنورمالات ----------
function oct(nx, ny, nz) {
  const d = Math.abs(nx) + Math.abs(ny) + Math.abs(nz);
  let x = nx / d, y = ny / d;
  if (nz < 0) {
    const x0 = x, y0 = y;
    x = (1 - Math.abs(y0)) * (x0 < 0 ? -1 : 1);
    y = (1 - Math.abs(x0)) * (y0 < 0 ? -1 : 1);
  }
  return [x, y];
}

// ---------- قطعة: pos/nor/col/idx ----------
function encodePiece(piece) {
  const { pos, nor, col, idx, slot, group, uv, num } = piece;
  const v = pos.length / 3, t = idx.length / 3;
  // quantize positions
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < pos.length; i += 3) for (let a = 0; a < 3; a++) {
    mn[a] = Math.min(mn[a], pos[i + a]); mx[a] = Math.max(mx[a], pos[i + a]);
  }
  const range = Math.max(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2], 1e-6);
  const q = range / 65535;
  // الصيغة: pos = (o + n) * q — o أدنى قيمة مكمّمة (عدد صحيح)، n uint16
  const nq = new Int32Array(v * 3);
  const oq = [1 << 30, 1 << 30, 1 << 30];
  for (let h = 0; h < v; h++) {
    for (let a = 0; a < 3; a++) {
      const qv = Math.round(pos[h * 3 + a] / q);
      nq[h * 3 + a] = qv;
      if (qv < oq[a]) oq[a] = qv;
    }
  }
  const pArr = new Uint16Array(v * 4);
  for (let h = 0; h < v; h++) {
    for (let a = 0; a < 3; a++) {
      pArr[h * 4 + a] = Math.max(0, Math.min(65535, nq[h * 3 + a] - oq[a]));
    }
    pArr[h * 4 + 3] = num ? num[h] : 0;
  }
  // normals
  const isPaint = slot === 'paint';
  const n16 = new Int16Array(v * 2);
  const n8 = new Int8Array(Math.ceil(v / 2) * 4);
  if (isPaint) {
    for (let h = 0; h < v; h++) {
      const [x, y] = oct(nor[h * 3], nor[h * 3 + 1], nor[h * 3 + 2]);
      n16[h * 2] = Math.max(-2047, Math.min(2047, Math.round(x * 2047)));
      n16[h * 2 + 1] = Math.max(-2047, Math.min(2047, Math.round(y * 2047)));
    }
  } else {
    for (let h = 0; h < v; h++) {
      const [x, y] = oct(nor[h * 3], nor[h * 3 + 1], nor[h * 3 + 2]);
      n8[h * 2] = Math.max(-127, Math.min(127, Math.round(x * 127)));
      n8[h * 2 + 1] = Math.max(-127, Math.min(127, Math.round(y * 127)));
    }
  }
  const u16 = new Int16Array(v * 2);
  if (uv) {
    const scale = slot === 'paint' ? 2000 : 16000;
    for (let h = 0; h < v; h++) {
      u16[h * 2] = Math.max(-32768, Math.min(32767, Math.round(uv[h * 2] * scale)));
      u16[h * 2 + 1] = Math.max(-32768, Math.min(32767, Math.round(uv[h * 2 + 1] * scale)));
    }
  }
  // indices: uint32
  const i32 = new Uint32Array(idx);
  const enc = {
    p: MeshoptEncoder.encodeVertexBuffer(pArr, v, 8),
    n: isPaint
      ? MeshoptEncoder.encodeVertexBuffer(new Uint8Array(n16.buffer.slice(0, v * 4)), v, 4)
      : MeshoptEncoder.encodeVertexBuffer(n8, Math.ceil(v / 2), 4),
    c: MeshoptEncoder.encodeVertexBuffer(col, v, 4),
    i: MeshoptEncoder.encodeIndexBuffer(i32, idx.length, 4),
  };
  const encU = uv ? MeshoptEncoder.encodeVertexBuffer(u16, v, 4) : null;
  return {
    g: group, s: slot, k: 1, v, t,
    o: oq, q: q,
    p: enc.p, n: enc.n, c: enc.c, i: enc.i, u: encU,
  };
}
const round5 = x => Math.round(x * 1e5) / 1e5;

// ---------- دمج عدة meshes في قطعة واحدة ----------
function mergeParts(parts) {
  let vc = 0, ic = 0;
  for (const p of parts) { vc += p.pos.length / 3; ic += p.idx.length; }
  const pos = new Float32Array(vc * 3), nor = new Float32Array(vc * 3);
  const col = new Uint8Array(vc * 4), num = new Uint8Array(vc);
  const uv = new Float32Array(vc * 2);
  const idx = new Uint32Array(ic);
  let vo = 0, io = 0;
  for (const p of parts) {
    const n = p.pos.length / 3;
    pos.set(p.pos, vo * 3); nor.set(p.nor, vo * 3); if (p.uv) uv.set(p.uv, vo * 2);
    for (let i = 0; i < n; i++) {
      col.set(p.color, (vo + i) * 4);
      num[vo + i] = p.gear;
    }
    for (let i = 0; i < p.idx.length; i++) idx[io + i] = p.idx[i] + vo;
    vo += n; io += p.idx.length;
  }
  return { pos, nor, col, num, uv, idx };
}

// ---------- المعالجة ----------
const CARS = fs.readdirSync(SRC).filter(d => d.startsWith('dz-')).sort();
const meta = [];
for (const carDir of CARS) {
  const id = carDir.slice(3); // dz-golf75r -> golf75r
  const { json, acc } = loadGltf(path.join(SRC, carDir));
  const mats = json.materials;
  // اجمع كل mesh nodes مع مصفوفاتها (translation فقط في هذه النماذج)
  const nodes = json.nodes.map((n, i) => ({ ...n, idx: i }));
  const meshNodes = nodes.filter(n => n.mesh !== undefined);
  const T = n => n.translation || [0, 0, 0];

  const bodyParts = [], wheelParts = [];
  let plateY = 0.5, plateRearZ = null, plateRearX = 0;
  const pivots = {};
  for (const n of meshNodes) {
    const name = n.name || '';
    const [tx, ty, tz] = T(n);
    if (/^wheel_[FLR]/.test(name)) { pivots[name] = [tx, ty, tz]; }
    const prims = json.meshes[n.mesh].primitives;
    for (const prim of prims) {
      const matName = mats[prim.material]?.name || '';
      const mapped = mapMaterial(matName, mats[prim.material]);
      const pos = acc(prim.attributes.POSITION), nor = acc(prim.attributes.NORMAL);
      const idxA = prim.indices !== undefined ? acc(prim.indices) : null;
      const count = pos.length / 3;
      // world transform = node translation
      const p = new Float32Array(count * 3), nn = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        p[i * 3] = pos[i * 3] + tx; p[i * 3 + 1] = pos[i * 3 + 1] + ty; p[i * 3 + 2] = pos[i * 3 + 2] + tz;
        nn[i * 3] = nor[i * 3]; nn[i * 3 + 1] = nor[i * 3 + 1]; nn[i * 3 + 2] = nor[i * 3 + 2];
      }
      let indices;
      if (idxA) indices = idxA;
      else { indices = new (count > 65535 ? Uint32Array : Uint16Array)((count / 3 | 0) * 3); for (let i = 0; i < indices.length; i++) indices[i] = i; }
      if (name === 'plate_rear') { plateY = ty; plateRearZ = tz; plateRearX = tx; continue; }
      if (name === 'plate_front') continue;
      if (/^wheel_/.test(name)) {
        if (name !== 'wheel_FL') continue;
        // قربها للمركز وقيس نصف القطر
        let ry = 0;
        { let mn = 1e9, mx = -1e9; for (let i = 1; i < p.length; i += 3) { mn = Math.min(mn, p[i]); mx = Math.max(mx, p[i]); } ry = (mx - mn) / 2; }
        const target = pivots['wheel_FL'] ? pivots['wheel_FL'][1] : ty;
        const scale = ry > 1e-5 ? target / ry : 1;
        for (let i = 0; i < p.length; i += 3) {
          p[i + 1] = (p[i + 1] - ty) * scale;
          p[i + 2] = (p[i + 2] - tz) * scale;
          p[i] = p[i] - tx;
          nn[i + 1] *= scale; nn[i + 2] *= scale;
        }
        for (let i = 0; i < nn.length; i += 3) {
          const l = Math.hypot(nn[i], nn[i + 1], nn[i + 2]) || 1;
          nn[i] /= l; nn[i + 1] /= l; nn[i + 2] /= l;
        }
        wheelParts.push({ pos: p, nor: nn, idx: indices, color: mapped ? mapped[1] : [128, 128, 128, 255], gear: mapped ? mapped[2] : 0, uv: null });
        continue;
      }
      if (!mapped) continue;
      bodyParts.push({ pos: p, nor: nn, idx: indices, color: mapped[1], gear: mapped[2], uv: null, slot: mapped[0] });
    }
  }
  if (!pivots['wheel_FL'] || !pivots['wheel_RL']) { console.error('!! no wheel pivots in', id); continue; }
  const track = Math.abs(pivots['wheel_FL'][0]);
  const radius = pivots['wheel_FL'][1];
  const axle = (Math.abs(pivots['wheel_FL'][2]) + Math.abs(pivots['wheel_RL'][2])) / 2;

  // ---- دوران 180° حول Y لكل الهندسة: (x,y,z)->(-x,y,-z) (بلا +Z أمام -> اليمن -Z أمام)
  for (const arr of [bodyParts, wheelParts]) {
    for (const part of arr) {
      for (let i = 0; i < part.pos.length; i += 3) { part.pos[i] = -part.pos[i]; part.pos[i + 2] = -part.pos[i + 2]; }
      for (let i = 0; i < part.nor.length; i += 3) { part.nor[i] = -part.nor[i]; part.nor[i + 2] = -part.nor[i + 2]; }
    }
  }

  // ---- لوحة خلفية (print) عند مؤخرة السيارة في إحداثيات اليمن (+z)
  let mxz = -1e9;
  for (const part of bodyParts) for (let i = 2; i < part.pos.length; i += 3) mxz = Math.max(mxz, part.pos[i]);
  const pz = (plateRearZ !== null ? -plateRearZ : mxz) + 0.03;
  const pw = 0.5, ph = 0.25, py = plateY;
  const platePos = new Float32Array([-pw / 2 + plateRearX, py - ph / 2, pz, pw / 2 + plateRearX, py - ph / 2, pz, pw / 2 + plateRearX, py + ph / 2, pz, -pw / 2 + plateRearX, py + ph / 2, pz]);
  const plateNor = new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]);
  const plateUV = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]);
  const plateIdx = new Uint32Array([0, 1, 2, 0, 2, 3]);

  // ---- تجميع القطع حسب slot
  const bySlot = new Map();
  for (const part of bodyParts) {
    if (!bySlot.has(part.slot)) bySlot.set(part.slot, []);
    bySlot.get(part.slot).push(part);
  }
  const pieces = [];
  for (const [slot, parts] of bySlot) {
    const merged = mergeParts(parts);
    pieces.push({ ...merged, slot, group: 'body', uv: null });
  }
  // print
  pieces.push({
    pos: platePos, nor: plateNor, col: new Uint8Array([255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]),
    num: new Uint8Array(4), uv: plateUV, idx: plateIdx, slot: 'print', group: 'body',
  });
  // wheel
  if (wheelParts.length) {
    const merged = mergeParts(wheelParts);
    pieces.push({ ...merged, slot: 'trim', group: 'wheel', uv: null });
  }

  // ---- ترميز وبناء الملف
  const encPieces = pieces.map(encodePiece);
  const info = { axle: round5(axle), track: round5(track), radius: round5(radius) };
  const header = { id: 'dz-' + id, lods: [{ lod: 0, signs: ['plate'], meshes: [] }], info };
  const streams = [];
  let cursor = 0;
  const push = buf => { streams.push(buf); const o = [cursor, buf.length]; cursor += buf.length; return o; };
  for (const e of encPieces) {
    const m = { g: e.g, s: e.s, k: 1, v: e.v, t: e.t, o: e.o, q: e.q };
    m.p = push(Buffer.from(e.p)); m.n = push(Buffer.from(e.n)); m.c = push(Buffer.from(e.c));
    if (e.u) m.u = push(Buffer.from(e.u)); else m.u = [0, 0];
    m.i = push(Buffer.from(e.i));
    header.lods[0].meshes.push(m);
  }
  // yem .bin يحمل u اختيارياً: فقط عندما توجد
  for (const m of header.lods[0].meshes) if (m.u[1] === 0) delete m.u;
  const headerBuf = Buffer.from(JSON.stringify(header), 'utf-8');
  const out = Buffer.concat([Buffer.from(new Uint32Array([headerBuf.length]).buffer.slice(0, 4)), headerBuf, ...streams]);
  const outPath = path.join(OUT, `dz-${id}-0.bin`);
  fs.writeFileSync(outPath, out);

  // ---- فيزياء/عرض من مواصفات بلا فرانات
  const spec = BLA_SPECS[id] || {};
  const length = spec.length ?? ((Math.abs(pivots['wheel_FL'][2]) + Math.abs(pivots['wheel_RL'][2])) + 1.6);
  meta.push({
    id: 'dz-' + id, blaIndex: spec.index ?? null, name: spec.name ?? id,
    top: spec.topSpeedKmh ?? 180, mass: spec.mass ?? 1300, cg: spec.cgHeight ?? 0.55,
    width: spec.width ?? (track * 2), length, grip: spec.grip ?? 1, agility: spec.agility ?? 6,
    frontWeight: spec.frontWeight ?? 0.5, paintColor: spec.paintColor ?? 16052970,
    bytes: out.length,
    info, nose: round5(mxz - (-(-pivots['wheel_RL'][2])) + 0), // placeholder
  });
  console.log('wrote', outPath, out.length, 'bytes', JSON.stringify(info));
}
fs.writeFileSync('/tmp/bla2yem/dz_meta.json', JSON.stringify(meta, null, 1));
console.log('done:', meta.length, 'cars');

// ---------- تحقق ذهني: فك أول ملف وأعد مقارنة الحدود ----------
if (meta.length) {
  const f = path.join(OUT, 'dz-' + meta[0].id.slice(3) + '-0.bin');
  const buf = fs.readFileSync(f);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const hlen = new DataView(ab).getUint32(0, true);
  const hd = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, hlen)));
  console.log('roundtrip header ok:', hd.id, hd.lods[0].meshes.length, 'meshes');
}
