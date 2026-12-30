// graffiti.js — حائط الكراج: أسماء الأصدقاء مكتوبة برشّاش التلوين
// «هناء 13 · غزالة · تقوى» تكريماً لهم. تظهر فقط داخل الكراج (showroom).

const WALL_TAGS = [
  { text: 'هناء', num: '13', color: '#ff5fa2', glow: '#ff87b8', angle: -0.05, fx: 0.745, fy: 0.27 },
  { text: 'غزالة', color: '#f0b64c', glow: '#ffd27a', angle: 0.045, fx: 0.715, fy: 0.465 },
  { text: 'تقوى', color: '#4cd6b8', glow: '#7ef0d6', angle: -0.035, fx: 0.760, fy: 0.66 }
];
const WALL_TITLE = { text: '★ تكريم ★', color: '#f6efe2', fx: 0.735, fy: 0.175 };

// مولّد عشوائي بمقعد ثابت: الرشّة نفسها في كل زيارة، كأنها رسمت مرة واحدة على الجدار.
function rng32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function sprayCore(ctx, text, size, color, halo) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `900 ${size}px Cairo, sans-serif`;
  // هالة الرذاذ (overspray) — تمريرات شفافة بظلّ واسع
  for (const [alpha, blur] of [[0.08, size * 0.95], [0.14, size * 0.5]]) {
    ctx.globalAlpha = alpha;
    ctx.shadowColor = halo;
    ctx.shadowBlur = blur;
    ctx.fillStyle = color;
    ctx.fillText(text, 0, 0);
  }
  // جسم الطلاء الرطب
  ctx.globalAlpha = 1;
  ctx.shadowColor = halo;
  ctx.shadowBlur = size * 0.12;
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0);
  // ظلّ الجدار (عمق الرسم)
  ctx.globalAlpha = 0.22;
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(0,0,0,.55)';
  ctx.fillText(text, 0, 0, 0);
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
}

function speckles(ctx, width, size, color, rng, count) {
  // نقاط رشّ متناثرة حول الكلمة، أكثف قرب الحروف
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const r = Math.pow(rng(), 0.55);
    const a = rng() * Math.PI * 2;
    const px = Math.cos(a) * r * (width / 2 + size * 0.85);
    const py = Math.sin(a) * r * (size * 0.7) - size * 0.32;
    const rad = 0.4 + rng() * 1.7;
    ctx.globalAlpha = 0.04 + rng() * 0.3;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drip(ctx, x, y, len, color, rng) {
  // خطّ طلاء يسيل من الحرف وينحفّ حتى نقطة متقطّرة
  const segs = 9;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.globalAlpha = 0.9;
  for (let s = 1; s <= segs; s++) {
    const t = s / segs;
    const y1 = y + (t - 1 / segs) * len;
    const y2 = y + t * len;
    ctx.lineWidth = 3.4 * (1 - t) + 0.4;
    ctx.globalAlpha = 0.85 * (1 - t * 0.6);
    ctx.beginPath();
    ctx.moveTo(x, y1);
    ctx.lineTo(x, y2);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y + len + 2, 1.7, 0, 7);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function ring(ctx, size, color, halo, rng) {
  // دائرة مرشوشة بخطّ اليد (لرقم 13)
  const r = size * 0.52;
  for (const [alpha, blur, lw, jit] of [[0.12, size * 0.8, size * 0.16, 2], [1, size * 0.08, size * 0.09, 1]]) {
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.shadowColor = halo;
    ctx.shadowBlur = blur;
    ctx.lineWidth = lw;
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.05; a += 0.22) {
      const rr = r + (rng() - 0.5) * size * 0.06 * jit;
      const px = Math.cos(a) * rr, py = Math.sin(a) * rr * 1.06;
      a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
  ctx.globalAlpha = 1;
}

function heart(ctx, x, y, s, color, rng) {
  // قلب صغير مرشوش
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((rng() - 0.5) * 0.5);
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = s * 0.6;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s * 0.55, -s * 0.15, -s * 0.28, -s * 0.62, 0, -s * 0.22);
  ctx.bezierCurveTo(s * 0.28, -s * 0.62, s * 0.55, -s * 0.15, 0, s * 0.35);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.restore();
  ctx.globalAlpha = 1;
}

function paintWall(canvas) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const narrow = w < 760;
  const size = Math.max(30, Math.min(w * (narrow ? 0.11 : 0.055), 78));
  const rng = rng32(201313);

  // شارة «تكريم» صغيرة أعلى المجموعة
  ctx.save();
  ctx.translate(w * WALL_TITLE.fx, h * (narrow ? 0.13 : WALL_TITLE.fy));
  ctx.rotate(-0.02);
  ctx.globalAlpha = 0.92;
  sprayCore(ctx, WALL_TITLE.text, size * 0.34, WALL_TITLE.color, 'rgba(246,239,226,.8)');
  ctx.restore();

  let prev = null;
  for (const tag of WALL_TAGS) {
    const cx = w * (narrow ? tag.fx + 0.075 : tag.fx);
    const cy = h * (narrow ? tag.fy - 0.045 : tag.fy);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tag.angle);
    sprayCore(ctx, tag.text, size, tag.color, tag.glow);
    const tw = ctx.measureText(tag.text).width;
    speckles(ctx, tw, size, tag.color, rng, 150);
    // قطرات تسيل من خطّ الكلمة
    const drips = 2 + (rng() * 2 | 0);
    for (let i = 0; i < drips; i++) {
      drip(ctx, (rng() - 0.5) * tw * 0.85, size * 0.1, size * (0.3 + rng() * 0.8), tag.color, rng);
    }
    // رقم القميص «13» داخل دائرة مرشوشة (يظهر يسار الاسم في الاتجاه RTL)
    if (tag.num) {
      const nx = -(tw / 2 + size * 0.62);
      ctx.save();
      ctx.translate(nx, -size * 0.3);
      ctx.rotate(-0.12);
      ring(ctx, size * 0.62, tag.color, tag.glow, rng);
      sprayCore(ctx, tag.num, size * 0.52, tag.color, tag.glow);
      speckles(ctx, size * 0.7, size * 0.5, tag.color, rng, 40);
      ctx.restore();
    }
    ctx.restore();
    // قلب يصل كل اسم بالذي يليه
    if (prev) {
      const mx = w * ((prev.fx + tag.fx) / 2 + (narrow ? 0.075 : 0));
      const my = h * ((prev.fy + tag.fy) / 2 - (narrow ? 0.045 : 0)) + size * 0.42;
      heart(ctx, mx, my, size * 0.16, prev.color, rng);
    }
    prev = tag;
  }
}

export function graffitiWall(ui, game) {
  const canvas = document.createElement('canvas');
  canvas.id = 'wall';
  canvas.setAttribute('aria-label', 'هناء 13 · غزالة · تقوى — تكريم على حائط الكراج');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  canvas.hidden = true;
  ui.append(canvas);

  const draw = () => paintWall(canvas);
  let paintedW = 0, paintedH = 0;

  // انتظر خطّ Cairo (العربي) قبل الرسم لئلا تُرسم الأسماء بخطّ بديل
  document.fonts.load('900 40px Cairo', 'هناء 13 غزالة تقوى')
    .then(draw)
    .catch(draw);
  addEventListener('resize', () => { paintedW = 0; }, { passive: true });

  const tick = () => {
    if (!canvas.hidden || canvas.clientWidth) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (w && h && (w !== paintedW || h !== paintedH)) {
        paintedW = w; paintedH = h;
        draw();
      }
    }
    const show = game.state === 'showroom' && !game.sky;
    canvas.hidden = !show;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
