// yem_to_bla.mjs — تحويل مركبات محرك الولايات (.bin meshopt) إلى GLB بلا فرانات
// usage: node yem_to_bla.mjs <yem-assets-dir> <out-models-dir>
// يقرأ X-0-*.bin (LOD0) ويكتب yem-<id>.glb بمواصفات محرك بلا فرانات:
//   +Z أمام (دوران 180° حول Y من إحداثيات اليمن التي أمامها -Z)
//   عقد: body/glass/headlights/brake_lights/trim/cabin + wheel_FL/FR/RL/RR + plate_front/rear
//   مواد مسماة: paint (clearcoat) / glass_tint / headlight_emissive / brakelight_emissive / yem_trim / yem_wheel
import { MeshoptDecoder } from './meshopt_decoder.module.js';
import fs from 'fs';
import path from 'path';

const ASSETS = process.argv[2];
const OUT = process.argv[3];
if (!ASSETS || !OUT) { console.error('usage: node yem_to_bla.mjs <assets-dir> <out-dir>'); process.exit(1); }
await MeshoptDecoder.ready;

// ---------- فك ضغط ملف مركبة يمنية (LOD0) ----------
function decodeYem(file) {
  const buf = fs.readFileSync(file);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const hlen = new DataView(ab).getUint32(0, true);
  const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, hlen)));
  const base = 4 + hlen;
  const dec = ([off, len], count, stride, mode = 'ATTRIBUTES') => {
    const dst = new Uint8Array(count * stride);
    MeshoptDecoder.decodeGltfBuffer(dst, count, stride, new Uint8Array(ab, base + off, len), mode);
    return dst.buffer;
  };
  const lod0 = meta.lods.find(l => l.lod === 0) ?? meta.lods[0];
  const pieces = [];
  for (const s of lod0.meshes) {
    const c = s.v, mult = c * s.k;
    const pRaw = new Uint16Array(dec(s.p, c, 8));
    const isPaint = s.s === 'paint' && lod0.lod < 2;
    const nRaw = isPaint ? new Int16Array(dec(s.n, c, 4)) : new Int8Array(dec(s.n, (c + (c % 2)) >> 1, 4));
    const g = isPaint ? 2047 : 127;
    const col = new Uint8Array(mult * 4);
    MeshoptDecoder.decodeGltfBuffer(col, c, 4, new Uint8Array(ab, base + s.c[0], s.c[1]), 'ATTRIBUTES');
    let uv = null;
    const S = s.s === 'paint' ? 1 / 2000 : 1 / 16000;
    if (s.u) {
      const uvRaw = new Int16Array(dec(s.u, c, 4));
      uv = new Float32Array(mult * 2);
      for (let h = 0; h < mult; h++) { uv[h * 2] = uvRaw[h * 2] * S; uv[h * 2 + 1] = uvRaw[h * 2 + 1] * S; }
    }
    const pos = new Float32Array(mult * 3);
    const nor = new Float32Array(mult * 3);
    const num = new Uint8Array(mult);
    for (let h = 0; h < c; h++) {
      for (let a = 0; a < 3; a++) pos[h * 3 + a] = (s.o[a] + pRaw[h * 4 + a]) * s.q;
      num[h] = pRaw[h * 4 + 3];
      let y = nRaw[h * 2] / g, A = nRaw[h * 2 + 1] / g;
      const F = 1 - Math.abs(y) - Math.abs(A);
      if (F < 0) { const t = y; y = (1 - Math.abs(A)) * (t < 0 ? -1 : 1); A = (1 - Math.abs(t)) * (A < 0 ? -1 : 1); }
      const V = 1 / Math.sqrt(y * y + A * A + F * F);
      nor[h * 3] = y * V; nor[h * 3 + 1] = A * V; nor[h * 3 + 2] = F * V;
    }
    const U = s.t * 3;
    const idx = new Uint32Array(U * s.k);
    MeshoptDecoder.decodeGltfBuffer(new Uint8Array(idx.buffer), U, 4, new Uint8Array(ab, base + s.i[0], s.i[1]), 'TRIANGLES');
    if (s.k === 2) {
      for (const arr of [pos, nor]) {
        arr.copyWithin(c * 3, 0, c * 3);
        for (let y = c * 3; y < arr.length; y += 3) arr[y] = -arr[y];
      }
      col.copyWithin(c * 4, 0, c * 4);
      num.copyWithin(c, 0, c);
      for (let h = 0; h < U; h += 3) {
        idx[U + h] = idx[h] + c; idx[U + h + 1] = idx[h + 2] + c; idx[U + h + 2] = idx[h + 1] + c;
      }
    }
    pieces.push({ group: s.g, slot: s.s, pos, nor, col, num, uv, idx });
  }
  return { id: meta.id, info: meta.info, pieces };
}

// ---------- دوران 180° حول Y: (x,y,z) -> (-x,y,-z) ----------
function rot180(piece) {
  const { pos, nor } = piece;
  for (let i = 0; i < pos.length; i += 3) { pos[i] = -pos[i]; pos[i + 2] = -pos[i + 2]; }
  for (let i = 0; i < nor.length; i += 3) { nor[i] = -nor[i]; nor[i + 2] = -nor[i + 2]; }
  return piece;
}

// ---------- دمج قطع في شبكة واحدة ----------
function merge(pieces) {
  if (!pieces.length) return null;
  if (pieces.length === 1) return pieces[0];
  let vc = 0, ic = 0;
  for (const p of pieces) { vc += p.pos.length / 3; ic += p.idx.length; }
  const pos = new Float32Array(vc * 3), nor = new Float32Array(vc * 3);
  const col = new Uint8Array(vc * 4), num = new Uint8Array(vc);
  const idx = new Uint32Array(ic);
  let vo = 0, io = 0;
  for (const p of pieces) {
    const n = p.pos.length / 3;
    pos.set(p.pos, vo * 3); nor.set(p.nor, vo * 3); col.set(p.col, vo * 4); num.set(p.num, vo);
    for (let i = 0; i < p.idx.length; i++) idx[io + i] = p.idx[i] + vo;
    vo += n; io += p.idx.length;
  }
  return { pos, nor, col, num, uv: null, idx };
}

// ---------- كاتب GLB ----------
function buildGLB(meshes, materials, nodes) {
  // meshes: [{name, pos, nor, col?, idx}]; nodes: [{name, mesh, translation?}]
  const bin = [];
  let binLen = 0;
  const bufferViews = [], accessors = [], meshesJ = [];
  const pushData = (arr, target) => {
    const pad = (4 - (binLen % 4)) % 4;
    if (pad) { bin.push(Buffer.alloc(pad)); binLen += pad; }
    const buf = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength);
    bin.push(buf);
    const bv = { buffer: 0, byteOffset: binLen, byteLength: buf.length };
    binLen += buf.length;
    bufferViews.push(bv);
    return bufferViews.length - 1;
  };
  for (const m of meshes) {
    const attrs = {};
    // POSITION + min/max
    {
      const bv = pushData(m.pos);
      let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
      for (let i = 0; i < m.pos.length; i += 3) for (let a = 0; a < 3; a++) {
        mn[a] = Math.min(mn[a], m.pos[i + a]); mx[a] = Math.max(mx[a], m.pos[i + a]);
      }
      accessors.push({ bufferView: bv, componentType: 5126, count: m.pos.length / 3, type: 'VEC3', min: mn, max: mx });
      attrs.POSITION = accessors.length - 1;
    }
    { // NORMAL
      const bv = pushData(m.nor);
      accessors.push({ bufferView: bv, componentType: 5126, count: m.nor.length / 3, type: 'VEC3' });
      attrs.NORMAL = accessors.length - 1;
    }
    if (m.col) { // COLOR_0 uint8 normalized
      const bv = pushData(m.col);
      accessors.push({ bufferView: bv, componentType: 5121, count: m.col.length / 4, type: 'VEC4', normalized: true });
      attrs.COLOR_0 = accessors.length - 1;
    }
    let indices;
    {
      const use16 = m.pos.length / 3 < 65536;
      const arr = use16 ? (() => { const u = new Uint16Array(m.idx.length); for (let i = 0; i < m.idx.length; i++) u[i] = m.idx[i]; return u; })() : m.idx;
      const bv = pushData(arr);
      accessors.push({ bufferView: bv, componentType: use16 ? 5123 : 5125, count: m.idx.length, type: 'SCALAR' });
      indices = accessors.length - 1;
    }
    meshesJ.push({ name: m.name, primitives: [{ attributes: attrs, indices, material: m.material }] });
  }
  const root = { name: nodes.rootName, children: [] };
  const nodesJ = [root];
  for (const n of nodes.list) {
    const node = { name: n.name, mesh: n.mesh };
    if (n.translation) node.translation = n.translation;
    nodesJ.push(node);
    root.children.push(nodesJ.length - 1);
  }
  const json = {
    asset: { version: '2.0', generator: 'BlaFranat cross-engine' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    extensions: { 'KHR_materials_clearcoat': {} },
    extensionsUsed: ['KHR_materials_clearcoat'],
    materials, meshes: meshesJ, nodes: nodesJ,
    accessors: accessors,
    bufferViews: bufferViews,
    buffers: [{ byteLength: binLen }],
  };
  const jsonBuf = Buffer.from(JSON.stringify(json), 'utf8');
  const jsonPad = (4 - (jsonBuf.length % 4)) % 4;
  const binPad = (4 - (binLen % 4)) % 4;
  const jsonP = Buffer.concat([jsonBuf, Buffer.alloc(jsonPad, 0x20)]);
  const binP = Buffer.concat(bin.length ? [...bin, Buffer.alloc(binPad)] : [Buffer.alloc(0)]);
  const total = 12 + 8 + jsonP.length + 8 + binP.length;
  const out = Buffer.alloc(total);
  out.write('glTF', 0, 'ascii');
  out.writeUInt32LE(2, 4); out.writeUInt32LE(total, 8);
  out.writeUInt32LE(jsonP.length, 12); out.write('JSON', 16, 'ascii');
  jsonP.copy(out, 20);
  let off = 20 + jsonP.length;
  out.writeUInt32LE(binP.length, off); out.write('BIN\0', off + 4, 'ascii');
  binP.copy(out, off + 8);
  return out;
}

// ---------- مواد GLB ----------
const MATS = [
  { name: 'paint', pbr: [0.85, 0.85, 0.85, 1], metallic: 0.35, roughness: 0.45, clearcoat: true, doubleSided: true },
  { name: 'glass_tint', pbr: [0.03, 0.04, 0.05, 1], metallic: 0, roughness: 0.06 },
  { name: 'headlight_emissive', pbr: [0.75, 0.77, 0.8, 1], metallic: 0.5, roughness: 0.2, emissive: [0.55, 0.53, 0.45] },
  { name: 'brakelight_emissive', pbr: [0.45, 0.04, 0.02, 1], metallic: 0.1, roughness: 0.25, emissive: [0.35, 0.02, 0.01] },
  { name: 'yem_trim', pbr: [1, 1, 1, 1], metallic: 0.1, roughness: 0.7 },
  { name: 'yem_wheel', pbr: [1, 1, 1, 1], metallic: 0.1, roughness: 0.75 },
  { name: 'plate_mount', pbr: [0.75, 0.75, 0.78, 1], metallic: 0.2, roughness: 0.5 },
].map(m => {
  const j = {
    name: m.name,
    pbrMetallicRoughness: { baseColorFactor: m.pbr, metallicFactor: m.metallic, roughnessFactor: m.roughness },
    doubleSided: !!m.doubleSided,
  };
  if (m.emissive) j.emissiveFactor = m.emissive;
  if (m.clearcoat) j.extensions = { 'KHR_materials_clearcoat': { clearcoatFactor: 1, clearcoatRoughnessFactor: 0.04 } };
  return j;
});
const matIdx = name => MATS.findIndex(m => m.name === name);

// ---------- لوحة مستطيلة موجهة ----------
function plateQuad(cx, cy, cz, faceZ) {
  const w = 0.52, h = 0.11, z = faceZ > 0 ? cz + 0.012 : cz - 0.012;
  const pos = new Float32Array([
    cx - w / 2, cy - h / 2, z, cx + w / 2, cy - h / 2, z, cx + w / 2, cy + h / 2, z, cx - w / 2, cy + h / 2, z,
  ]);
  const n = [0, 0, faceZ];
  const nor = new Float32Array([...n, ...n, ...n, ...n]);
  const idx = faceZ > 0 ? new Uint32Array([0, 1, 2, 0, 2, 3]) : new Uint32Array([0, 2, 1, 0, 3, 2]);
  return { pos, nor, col: null, idx };
}

// ---------- بيانات المركبات ----------
const VEHICLES = [
  // id,            الاسم,            blurb,                                   yemId,   props
  ['yem-hilux', 'غمارتين', 'بيك أب دبل كاب · ديزل يشد على الغمة', 'hilux', { plateY: 0.5, plateClass: 3 }],
  ['yem-bike', 'المتر', 'دراجة توصيل رشيقة · تدخل بين السيارات', 'bike', { bike: true }],
  ['yem-wagon', 'العائلية', 'سيدان واسعة بعتاد السقف · لعائلة كاملة', 'wagon', { plateY: 0.75 }],
  ['yem-alpine', 'دفع رباعي', '4×4 جبلي بلهجة هضاب الجزائر', 'alpine', { awd: true, plateY: 0.7 }],
  ['yem-patrol', 'الرحّالة', 'SUV كبير · دبّة بنزين وشبك سقف', 'patrol', { awd: true, plateY: 0.75 }],
  ['yem-hiace', 'باص ركاب', 'نقل جماعي · خط لودر ومكيراس وعنابة', 'hiace', { plateY: 0.84, plateClass: 3 }],
  ['yem-truck', 'شاحنة نقل', 'حمولة بضائع أو وايت ماء · ثقيلة وصبورة', 'truck', { plateY: 0.55, plateClass: 3 }],
  ['yem-shas', 'غمارة 2026', 'بيك أب سنجل كاب جديد · أسرع غمارة في الولايات', 'shas', { plateY: 0.5, plateClass: 3 }],
];

fs.mkdirSync(OUT, { recursive: true });
const summary = [];
for (const [id, name, blurb, yemId, props] of VEHICLES) {
  const files = fs.readdirSync(ASSETS).filter(f => f.startsWith(yemId + '-0-') && f.endsWith('.bin'));
  if (!files.length) { console.error('NO FILE for', yemId); continue; }
  const { info, pieces } = decodeYem(path.join(ASSETS, files[0]));
  pieces.forEach(rot180);
  const { axle, track, radius } = info;

  const bySlot = slot => pieces.filter(p => p.group === 'body' && p.slot === slot);
  const loads = pieces.filter(p => /^load/.test(p.group) && p.group.slice(4).includes('0'));
  const crew = pieces.filter(p => p.group === 'crew');
  const wheelPiece = pieces.find(p => p.group === 'wheel');
  const fork = pieces.filter(p => p.group === 'fork');

  const meshes = [], nodeList = [];
  const addMesh = (name, piece, matName) => {
    if (!piece || (piece.idx.length === 0)) return null;
    meshes.push({ name, pos: piece.pos, nor: piece.nor, col: piece.col, idx: piece.idx, material: matIdx(matName) });
    nodeList.push({ name, mesh: meshes.length - 1 });
    return nodeList.length - 1;
  };
  const paint = merge(bySlot('paint'));
  if (paint) { const c = paint.col; for (let i = 0; i < c.length; i += 4) { c[i] = 255; c[i + 1] = 255; c[i + 2] = 255; c[i + 3] = 255; } }
  addMesh('body', paint, 'paint');
  addMesh('glass', merge([...bySlot('glass'), ...fork.filter(p => p.slot === 'glass')]), 'glass_tint');
  addMesh('headlights', merge([...bySlot('head'), ...fork.filter(p => p.slot === 'head')]), 'headlight_emissive');
  addMesh('brake_lights', merge(bySlot('stop')), 'brakelight_emissive');
  const trimParts = [...bySlot('trim'), ...fork.filter(p => p.slot === 'trim'), ...loads];
  addMesh('trim', merge(trimParts), 'yem_trim');
  addMesh('cabin', merge(crew), 'yem_trim');
  // عقدة cabin فارغة إن لم يوجد طاقم (تفعيل وضع الزجاج الشفاف)
  if (!crew.length) nodeList.push({ name: 'cabin', mesh: undefined });
  // العجلات
  if (props.bike) {
    const track2 = 0.07;
    const wpos = [[track2, radius, axle], [-track2, radius, axle], [track2, radius, -axle], [-track2, radius, -axle]];
    const wnames = ['wheel_FL', 'wheel_FR', 'wheel_RL', 'wheel_RR'];
    if (wheelPiece) {
      meshes.push({ name: 'wheel', pos: wheelPiece.pos, nor: wheelPiece.nor, col: wheelPiece.col, idx: wheelPiece.idx, material: matIdx('yem_wheel') });
      const wmesh = meshes.length - 1;
      wpos.forEach((t, i) => nodeList.push({ name: wnames[i], mesh: wmesh, translation: t }));
    }
  } else if (wheelPiece) {
    meshes.push({ name: 'wheel', pos: wheelPiece.pos, nor: wheelPiece.nor, col: wheelPiece.col, idx: wheelPiece.idx, material: matIdx('yem_wheel') });
    const wmesh = meshes.length - 1;
    const wpos = [[track, radius, axle], [-track, radius, axle], [track, radius, -axle], [-track, radius, -axle]];
    const wnames = ['wheel_FL', 'wheel_FR', 'wheel_RL', 'wheel_RR'];
    wpos.forEach((t, i) => nodeList.push({ name: wnames[i], mesh: wmesh, translation: t }));
  }
  // اللوحات — من حدود الجسم
  let mnz = 1e9, mxz = -1e9, mny = 1e9;
  for (const p of pieces) {
    if (p.group !== 'body') continue;
    for (let i = 0; i < p.pos.length; i += 3) { mnz = Math.min(mnz, p.pos[i + 2]); mxz = Math.max(mxz, p.pos[i + 2]); mny = Math.min(mny, p.pos[i + 1]); }
  }
  const py = props.plateY ?? Math.max(0.45, mny + 0.25);
  const fq = plateQuad(0, py, mxz, +1), rq = plateQuad(0, py, mnz, -1);
  meshes.push({ name: 'plate_front', ...fq, material: matIdx('plate_mount') });
  nodeList.push({ name: 'plate_front', mesh: meshes.length - 1 });
  meshes.push({ name: 'plate_rear', ...rq, material: matIdx('plate_mount') });
  nodeList.push({ name: 'plate_rear', mesh: meshes.length - 1 });

  const glb = buildGLB(meshes, MATS, { rootName: id, list: nodeList });
  const outPath = path.join(OUT, `${id}.glb`);
  fs.writeFileSync(outPath, glb);
  summary.push({ id, name, blurb, yemId, info, props, bytes: glb.length,
    parts: meshes.map(m => `${m.name}:${m.idx.length / 3}t`).join(' ') });
  console.log('wrote', outPath, glb.length, 'bytes');
}
fs.writeFileSync('/tmp/bla2yem/yem_specs.json', JSON.stringify(summary, null, 1));
console.log('done:', summary.length, 'vehicles');
