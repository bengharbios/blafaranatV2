// Keep downloads and the decoded buffers they produce within the same limit.
export async function loadLimited(items, limit, load) {
  const queue = items.values();
  async function worker() {
    for (const item of queue) await load(item);
  }
  await Promise.all(Array.from({ length: Math.min(items.length, limit) }, worker));
}

// Draw directly into a smaller backing store. Keep UVs and drawing coordinates unchanged.
export function textureCanvas(width, height, scale = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('2D canvas is not available');
  context.scale(canvas.width / width, canvas.height / height);
  return [canvas, context];
}

export function releaseVehicle(scene, trafficMap) {
  const textures = new Set();
  scene.traverse(mesh => {
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    for (const material of [mesh.material].flat()) {
      for (const value of Object.values(material)) {
        if (value?.isTexture && value !== trafficMap) textures.add(value);
      }
      material.dispose();
    }
  });
  for (const texture of textures) {
    texture.dispose();
    texture.image?.close?.();
  }
}

// The mobile pack stores length-prefixed models. Keep views into one download
// and copy only the model currently being decoded.
export async function loadMobileTraffic(part = 'base') {
  const response = await fetch('./models/traffic-' + part + '.bin', {
    priority: part === 'base' ? 'high' : 'low'
  });
  if (!response.ok) throw new Error('Mobile traffic: ' + response.status);
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  const buffer = await new Response(stream).arrayBuffer();
  const bytes = new DataView(buffer);
  const decoder = new TextDecoder();
  const models = new Map();
  let offset = 0;
  while (offset < buffer.byteLength) {
    const length = bytes.getUint32(offset, true);
    offset += 4;
    const headerSize = bytes.getUint32(offset + 8, true);
    const header = new Uint8Array(buffer, offset + 12, headerSize);
    const { id } = JSON.parse(decoder.decode(header));
    const start = offset;
    models.set(id, () => buffer.slice(start, start + length));
    offset += length;
  }
  return models;
}

// Keep the lower-detail meshes playable during a slow download or connection loss.
export async function upgradeTraffic(slots, decode, yieldTask) {
  const models = await loadMobileTraffic('detail');
  for (const { model, near } of slots) {
    const packed = models.get(model.id);
    if (!packed) continue;
    const mesh = decode(packed()).model.mid;
    const previous = near.geometry;
    mesh.setAttribute('aLamp', previous.getAttribute('aLamp'));
    model.mid = near.geometry = mesh;
    previous.dispose();
    await yieldTask();
  }
}
