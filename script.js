/* ==========================================================================
   One heart · 200 tongues — canvas garden engine
   Each phrase blooms into a flower written in its own words, then settles
   into a heart-shaped garden of 200 flowers.
   ========================================================================== */

(() => {
  'use strict';

  const TAU = Math.PI * 2;

  const LANG_DATA = typeof LANGUAGES !== 'undefined' && Array.isArray(LANGUAGES) ? LANGUAGES : [];
  const TOTAL = LANG_DATA.length;
  if (!TOTAL) return;

  const $ = (sel) => document.querySelector(sel);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const pad2 = (n) => String(n).padStart(2, '0');
  const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
  const nextFrame = () =>
    Promise.race([new Promise((res) => requestAnimationFrame(res)), sleep(140)]);

  /* ------------------------------------------------------------------------
     DOM
     ------------------------------------------------------------------------ */

  const app = $('#app');
  const canvas = $('#stage');
  const ctx = canvas.getContext('2d');
  const card = $('#phraseCard');
  const langName = $('#langName');
  const phraseText = $('#phraseText');
  const counter = $('#counter');
  const progressBar = $('#progressBar');
  const loaderSub = $('#loaderSub');
  const playBtn = $('#playBtn');
  const prevBtn = $('#prevBtn');
  const nextBtn = $('#nextBtn');
  const restartBtn = $('#restartBtn');
  const browseBtn = $('#browseBtn');
  const replayBtn = $('#replayBtn');
  const readAllBtn = $('#readAllBtn');
  const speedBtns = Array.from(document.querySelectorAll('.speed-btn'));
  const gallery = $('#gallery');
  const galleryGrid = $('#galleryGrid');
  const galleryClose = $('#galleryClose');
  const gallerySearch = $('#gallerySearch');
  const galleryCount = $('#galleryCount');
  const galleryEmpty = $('#galleryEmpty');

  /* ------------------------------------------------------------------------
     Script detection and fonts
     ------------------------------------------------------------------------ */

  const SCRIPT_RANGES = [
    ['arabic', /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/],
    ['hebrew', /[\u0590-\u05FF]/],
    ['devanagari', /[\u0900-\u097F]/],
    ['bengali', /[\u0980-\u09FF]/],
    ['gurmukhi', /[\u0A00-\u0A7F]/],
    ['gujarati', /[\u0A80-\u0AFF]/],
    ['oriya', /[\u0B00-\u0B7F]/],
    ['tamil', /[\u0B80-\u0BFF]/],
    ['telugu', /[\u0C00-\u0C7F]/],
    ['kannada', /[\u0C80-\u0CFF]/],
    ['malayalam', /[\u0D00-\u0D7F]/],
    ['sinhala', /[\u0D80-\u0DFF]/],
    ['thai', /[\u0E00-\u0E7F]/],
    ['lao', /[\u0E80-\u0EFF]/],
    ['tibetan', /[\u0F00-\u0FFF]/],
    ['myanmar', /[\u1000-\u109F]/],
    ['georgian', /[\u10A0-\u10FF]/],
    ['ethiopic', /[\u1200-\u137F]/],
    ['cherokee', /[\u13A0-\u13FF]/],
    ['canadian', /[\u1400-\u167F]/],
    ['khmer', /[\u1780-\u17FF]/],
    ['olchiki', /[\u1C50-\u1C7F]/],
    ['cjk', /[\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\uAC00-\uD7AF]/],
    ['armenian', /[\u0530-\u058F]/],
    ['cyrillic', /[\u0400-\u04FF]/],
    ['greek', /[\u0370-\u03FF]/],
  ];

  function detectScript(text) {
    for (const [name, re] of SCRIPT_RANGES) {
      if (re.test(text)) return name;
    }
    return 'latin';
  }

  const FONT_STACK =
    '"Cormorant Garamond", "Noto Serif", "Noto Naskh Arabic", "Noto Serif Devanagari", ' +
    '"Noto Serif Bengali", "Noto Sans Gurmukhi", "Noto Sans Gujarati", "Noto Sans Oriya", ' +
    '"Noto Serif Tamil", "Noto Serif Telugu", "Noto Serif Kannada", "Noto Serif Malayalam", ' +
    '"Noto Serif Sinhala", "Noto Serif Thai", "Noto Serif Lao", "Noto Serif Khmer", ' +
    '"Noto Serif Myanmar", "Noto Serif Tibetan", "Noto Serif Hebrew", "Noto Serif Georgian", ' +
    '"Noto Serif Armenian", "Noto Serif Ethiopic", "Noto Sans Cherokee", ' +
    '"Noto Sans Canadian Aboriginal", "Noto Sans Ol Chiki", "Noto Serif CJK SC", "Yu Mincho", ' +
    '"SimSun", "Songti SC", serif';

  /* ------------------------------------------------------------------------
     Flower data
     ------------------------------------------------------------------------ */

  function seededRandom(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function makePalette(i) {
    const h = (326 + ((i * 29) % 64)) % 360;
    return {
      hue: h,
      deep: `hsl(${h} 66% 30%)`,
      mid: `hsl(${h} 82% 56%)`,
      light: `hsl(${(h + 8) % 360} 94% 78%)`,
      tip: `hsl(${(h + 14) % 360} 100% 91%)`,
      core: `hsl(${(h + 40) % 360} 96% 78%)`,
      glow: `hsl(${h} 92% 66%)`,
    };
  }

  const items = LANG_DATA.map((entry, i) => {
    const phrase = String(entry.phrase || '').trim();
    const script = detectScript(phrase);
    const rand = seededRandom(i * 9973 + 17);
    return {
      idx: i,
      name: String(entry.name || '').trim(),
      phrase,
      script,
      dir: script === 'arabic' || script === 'hebrew' ? 'rtl' : 'ltr',
      italic: script === 'latin' || script === 'greek',
      pal: makePalette(i),
      petals: 10 + Math.floor(rand() * 7),
      rot: rand() * TAU,
      textRatio: 0.12,
      search: '',
    };
  });

  const normText = (s) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  items.forEach((fl) => {
    fl.search = `${normText(fl.name)} ${normText(fl.phrase)}`;
  });

  /* ------------------------------------------------------------------------
     Flower drawing
     ------------------------------------------------------------------------ */

  const measureCtx = document.createElement('canvas').getContext('2d');

  function fontString(fl, px) {
    return `${fl.italic ? 'italic ' : ''}600 ${px}px ${FONT_STACK}`;
  }

  function measureFlowers() {
    for (const fl of items) {
      measureCtx.font = fontString(fl, 100);
      const w = Math.max(1, measureCtx.measureText(fl.phrase).width);
      // Text spans about 0.60 R along each outer petal, capped for short phrases.
      fl.textRatio = clamp(60 / w, 0.045, 0.2);
    }
  }

  function petalPath(c, r0, len, w) {
    c.beginPath();
    c.moveTo(r0, 0);
    c.bezierCurveTo(r0 + (len - r0) * 0.22, -w * 0.92, len - (len - r0) * 0.16, -w, len, 0);
    c.bezierCurveTo(len - (len - r0) * 0.16, w, r0 + (len - r0) * 0.22, w * 0.92, r0, 0);
    c.closePath();
  }

  function drawFlower(c, R, fl, opts) {
    const open = opts.open == null ? 1 : opts.open;
    const alpha = opts.alpha == null ? 1 : opts.alpha;
    const pal = fl.pal;
    const n = fl.petals;
    const r0 = R * 0.14;

    c.save();
    c.globalAlpha = alpha;

    // Soft coloured halo
    const glowR = R * 1.42;
    const halo = c.createRadialGradient(0, 0, R * 0.12, 0, 0, glowR);
    halo.addColorStop(0, `hsla(${pal.hue}, 92%, 68%, ${0.3 * open})`);
    halo.addColorStop(0.5, `hsla(${pal.hue}, 88%, 62%, ${0.09 * open})`);
    halo.addColorStop(1, `hsla(${pal.hue}, 88%, 62%, 0)`);
    c.fillStyle = halo;
    c.beginPath();
    c.arc(0, 0, glowR, 0, TAU);
    c.fill();

    const outerRot = Math.PI / n;
    const layers = [
      { count: n, len: R * 0.98, w: 0.3, rot: outerRot, start: 0.0, span: 0.6, fill: 'outer' },
      { count: n, len: R * 0.74, w: 0.35, rot: 0, start: 0.14, span: 0.56, fill: 'middle' },
      {
        count: Math.max(6, Math.round(n * 0.62)),
        len: R * 0.47,
        w: 0.4,
        rot: outerRot,
        start: 0.28,
        span: 0.5,
        fill: 'inner',
      },
    ];

    for (const layer of layers) {
      const eff = clamp((open - layer.start) / layer.span, 0, 1);
      for (let k = 0; k < layer.count; k++) {
        const p = clamp(eff * 1.25 - (k / layer.count) * 0.25, 0, 1);
        const e = easeOutCubic(p);
        if (e <= 0.001) continue;

        const base = layer.rot + (k / layer.count) * TAU + fl.rot;
        const curl = (1 - e) * (k % 2 === 0 ? 1 : -1) * 0.38;
        const len = r0 + (layer.len - r0) * (0.16 + 0.84 * e);
        const w = len * layer.w * (0.62 + 0.38 * e);

        c.save();
        c.rotate(base + curl);
        c.globalAlpha = alpha * clamp(e * 1.6, 0, 1);

        petalPath(c, r0, len, w);
        const g = c.createLinearGradient(r0, 0, len, 0);
        if (layer.fill === 'outer') {
          g.addColorStop(0, pal.deep);
          g.addColorStop(0.45, pal.mid);
          g.addColorStop(0.84, pal.light);
          g.addColorStop(1, pal.tip);
        } else if (layer.fill === 'middle') {
          g.addColorStop(0, pal.deep);
          g.addColorStop(0.52, pal.mid);
          g.addColorStop(1, pal.tip);
        } else {
          g.addColorStop(0, pal.mid);
          g.addColorStop(1, pal.tip);
        }
        c.fillStyle = g;
        c.fill();

        c.lineWidth = Math.max(0.6, R * 0.006);
        c.strokeStyle = `hsla(${pal.hue}, 100%, 94%, ${0.36 * e})`;
        c.stroke();

        c.beginPath();
        c.moveTo(r0 + (len - r0) * 0.08, 0);
        c.lineTo(r0 + (len - r0) * 0.82, 0);
        c.lineWidth = Math.max(0.5, R * 0.004);
        c.strokeStyle = `hsla(${pal.hue}, 100%, 96%, ${0.2 * e})`;
        c.stroke();

        c.restore();
      }
    }

    // The phrase, written along every outer petal
    const txtAlpha = clamp((open - 0.32) / 0.34, 0, 1);
    if (txtAlpha > 0.01) {
      const size = Math.max(4, R * fl.textRatio);
      const tx = r0 + (R * 0.98 - r0) * 0.52;
      const eff = clamp(open / 0.6, 0, 1);

      c.save();
      c.font = fontString(fl, size);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = `rgba(255, 252, 244, ${0.95 * txtAlpha})`;
      c.shadowColor = `rgba(26, 6, 20, ${0.62 * txtAlpha})`;
      c.shadowBlur = size * 0.4;
      if ('direction' in c) c.direction = fl.dir;

      for (let k = 0; k < n; k++) {
        const p = clamp(eff * 1.25 - (k / n) * 0.25, 0, 1);
        if (p <= 0.05) continue;
        c.save();
        c.rotate(outerRot + (k / n) * TAU + fl.rot);
        c.globalAlpha = alpha * txtAlpha * easeOutCubic(p);
        c.fillText(fl.phrase, tx, 0);
        c.restore();
      }
      c.restore();
    }

    // Gold seeds ring
    const dotR = R * 0.215;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU + fl.rot;
      c.beginPath();
      c.arc(Math.cos(a) * dotR, Math.sin(a) * dotR, R * 0.016, 0, TAU);
      c.fillStyle = `rgba(255, 248, 232, ${0.55 * open})`;
      c.fill();
    }

    // Chest / core
    const cr = R * 0.15 * (0.6 + 0.4 * easeOutCubic(clamp(open * 1.5 - 0.3, 0, 1)));
    if (cr > 1) {
      const cg = c.createRadialGradient(-cr * 0.28, -cr * 0.32, cr * 0.05, 0, 0, cr);
      cg.addColorStop(0, '#fffbf3');
      cg.addColorStop(0.45, pal.core);
      cg.addColorStop(1, pal.deep);
      c.fillStyle = cg;
      c.beginPath();
      c.arc(0, 0, cr, 0, TAU);
      c.fill();
      c.lineWidth = Math.max(0.8, R * 0.008);
      c.strokeStyle = `hsla(${pal.hue}, 100%, 92%, 0.55)`;
      c.stroke();

      // tiny heart at the very centre
      c.save();
      c.scale(cr / 14, cr / 14);
      c.beginPath();
      c.moveTo(0, 4.2);
      c.bezierCurveTo(-6.4, -0.4, -4.6, -6.2, 0, -2.6);
      c.bezierCurveTo(4.6, -6.2, 6.4, -0.4, 0, 4.2);
      c.closePath();
      c.fillStyle = 'rgba(255, 255, 255, 0.72)';
      c.fill();
      c.restore();
    }

    c.restore();
  }

  /* ------------------------------------------------------------------------
     Sprite cache
     ------------------------------------------------------------------------ */

  const SPR_R = 74;
  const SPR_SIZE = 220; // (74 + 36) * 2
  let sprites = [];

  function bakeSprite(fl) {
    const cv = document.createElement('canvas');
    cv.width = SPR_SIZE;
    cv.height = SPR_SIZE;
    const c = cv.getContext('2d');
    c.translate(SPR_SIZE / 2, SPR_SIZE / 2);
    drawFlower(c, SPR_R, fl, { open: 1, alpha: 1 });
    return cv;
  }

  /* ------------------------------------------------------------------------
     Layout — a heart filled with 200 golden-angle points
     ------------------------------------------------------------------------ */

  const HEART_POLY = (() => {
    const pts = [];
    for (let i = 0; i < 240; i++) {
      const t = (i / 240) * TAU;
      const x = (16 * Math.pow(Math.sin(t), 3)) / 17;
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17;
      pts.push([x, y]);
    }
    return pts;
  })();

  function pointInPoly(px, py, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0];
      const yi = poly[i][1];
      const xj = poly[j][0];
      const yj = poly[j][1];
      if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  const HEART_POINTS = (() => {
    const pts = [];
    const K = 1500;
    const RMAX = 1.3;
    for (let k = 0; k < 9000 && pts.length < TOTAL; k++) {
      const r = Math.sqrt((k + 0.5) / K) * RMAX;
      const a = k * 2.399963229728653;
      const x = r * Math.cos(a);
      const y = r * Math.sin(a);
      if (pointInPoly(x, y, HEART_POLY)) pts.push([x, y]);
    }
    while (pts.length < TOTAL) pts.push([0, 0]);
    return pts;
  })();

  let W = 0;
  let H = 0;
  let dpr = 1;
  let cx = 0;
  let cy = 0;
  let liveR = 160;
  let gardenR = 22;
  let slots = [];
  const settleAt = new Float64Array(TOTAL);

  function computeLayout() {
    cx = W / 2;
    cy = H * 0.555;
    liveR = Math.max(92, Math.min(H * 0.26, W * 0.34, 252));
    gardenR = clamp(Math.sqrt((W * H) / Math.max(TOTAL, 1)) * 0.27, 12, 32);

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [x, y] of HEART_POINTS) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const bw = Math.max(maxX - minX, 0.001);
    const bh = Math.max(maxY - minY, 0.001);
    const s = Math.min((W * 0.94) / bw, (H * 0.82) / bh);
    const ox = W / 2 - (s * (minX + maxX)) / 2;
    const oy = H * 0.545 - (s * (minY + maxY)) / 2;

    slots = HEART_POINTS.map(([x, y]) => ({ x: ox + s * x, y: oy + s * y }));
  }

  function setupCanvas() {
    const rect = app.getBoundingClientRect();
    W = Math.max(1, Math.round(rect.width));
    H = Math.max(1, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    computeLayout();
    seedAmbient();
  }

  /* ------------------------------------------------------------------------
     Particles
     ------------------------------------------------------------------------ */

  const ambient = [];
  const bursts = [];
  const reduceMotion =
    typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function seedAmbient() {
    ambient.length = 0;
    const count = Math.round(clamp((W * H) / 24000, 28, 78));
    for (let i = 0; i < count; i++) {
      const rand = seededRandom(i * 7919 + 31);
      ambient.push({
        x: rand() * W,
        y: rand() * H,
        vx: (rand() - 0.5) * 7,
        vy: -(4 + rand() * 12),
        r: 0.7 + rand() * 1.9,
        hue: 320 + rand() * 80,
        ph: rand() * TAU,
        tw: 0.6 + rand() * 1.6,
      });
    }
  }

  function emitBurst(x, y, hue) {
    if (reduceMotion) return;
    const count = 24;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU + Math.random() * 0.5;
      const sp = 70 + Math.random() * 170;
      bursts.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0,
        max: 0.8 + Math.random() * 0.7,
        size: 1.1 + Math.random() * 1.9,
        hue: (hue + Math.random() * 34 - 12 + 360) % 360,
      });
    }
  }

  function updateParticles(dt) {
    for (const p of ambient) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y < -8) {
        p.y = H + 8;
        p.x = Math.random() * W;
      }
      if (p.x < -8) p.x = W + 8;
      if (p.x > W + 8) p.x = -8;
    }
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.life += dt;
      if (b.life >= b.max) {
        bursts.splice(i, 1);
        continue;
      }
      const drag = Math.pow(0.12, dt);
      b.vx *= drag;
      b.vy = b.vy * drag - 18 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }
  }

  function drawAmbient(c) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (const p of ambient) {
      const a = 0.16 + 0.5 * (0.5 + 0.5 * Math.sin(clock * p.tw + p.ph));
      c.fillStyle = `hsla(${p.hue}, 92%, 82%, ${a})`;
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, TAU);
      c.fill();
    }
    for (const b of bursts) {
      const k = 1 - b.life / b.max;
      c.fillStyle = `hsla(${b.hue}, 96%, 74%, ${0.85 * k})`;
      c.beginPath();
      c.arc(b.x, b.y, b.size * (0.4 + 0.6 * k), 0, TAU);
      c.fill();
    }
    c.restore();
  }

  /* ------------------------------------------------------------------------
     State and timeline
     ------------------------------------------------------------------------ */

  let phase = 'loading'; // loading | playing | paused | finale
  let idx = 0;
  let settled = 0;
  let speed = 2;
  let cycleU = 0;
  let clock = 0;
  let finaleAt = -1;
  let lastNow = 0;

  const CYCLE_BASE = 2.4; // seconds per flower at 1×
  const BLOOM_END = 0.62;
  const HOLD_END = 0.8;

  function updatePlayLabel() {
    const paused = phase === 'paused';
    playBtn.setAttribute('aria-label', paused ? 'Resume animation' : 'Pause animation');
    playBtn.title = paused ? 'Resume (Space)' : 'Pause (Space)';
  }

  function startFlower(i) {
    idx = i;
    const fl = items[i];

    langName.textContent = fl.name;
    phraseText.textContent = fl.phrase;
    phraseText.className = 'phrase' + (fl.italic ? ' is-italic' : '');
    phraseText.dataset.script = fl.script;
    phraseText.dir = fl.dir;

    card.classList.remove('is-in');
    void card.offsetWidth;
    card.classList.add('is-in');

    counter.innerHTML = `<b>${pad2(i + 1)}</b><i>/</i>${TOTAL}`;
    progressBar.style.width = `${((i + 1) / TOTAL) * 100}%`;

    emitBurst(cx, cy, fl.pal.hue);
  }

  function enterFinale() {
    phase = 'finale';
    finaleAt = clock;
    settled = TOTAL;
    app.classList.remove('is-paused');
    app.classList.add('is-finale');
    updatePlayLabel();
  }

  function advance(dt) {
    cycleU += dt / (CYCLE_BASE / speed);
    if (cycleU < 1) return;

    settleAt[idx] = clock;
    settled = Math.max(settled, idx + 1);

    if (idx + 1 >= TOTAL) {
      enterFinale();
      return;
    }

    cycleU -= 1;
    if (cycleU < 0) cycleU = 0;
    startFlower(idx + 1);
  }

  function restart() {
    if (phase === 'loading') return;
    app.classList.remove('is-finale', 'is-paused');
    phase = 'playing';
    settled = 0;
    cycleU = 0;
    finaleAt = -1;
    settleAt.fill(0);
    bursts.length = 0;
    startFlower(0);
    updatePlayLabel();
  }

  function jumpTo(i) {
    if (phase === 'loading') return;
    i = clamp(i, 0, TOTAL - 1);
    if (phase === 'finale') {
      app.classList.remove('is-finale');
      finaleAt = -1;
    }
    if (phase === 'paused') {
      phase = 'playing';
      app.classList.remove('is-paused');
    }
    phase = 'playing';
    settled = Math.min(settled, i);
    for (let k = i; k < TOTAL; k++) settleAt[k] = 0;
    bursts.length = 0;
    cycleU = 0;
    startFlower(i);
    updatePlayLabel();
  }

  function togglePause() {
    if (phase === 'playing') {
      phase = 'paused';
      app.classList.add('is-paused');
    } else if (phase === 'paused') {
      phase = 'playing';
      app.classList.remove('is-paused');
    } else {
      return;
    }
    updatePlayLabel();
  }

  function setSpeed(v) {
    speed = v;
    speedBtns.forEach((b) => {
      const on = Number(b.dataset.speed) === v;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  /* ------------------------------------------------------------------------
     Rendering
     ------------------------------------------------------------------------ */

  function drawGardenFlower(i) {
    const sl = slots[i];
    const sp = sprites[i];
    if (!sl || !sp) return;

    let alpha = 0.88;
    let pop = 1;
    const breathe = 1 + 0.035 * Math.sin(clock * 1.5 + i * 1.73);
    const rot = Math.sin(clock * 0.65 + i * 2.13) * 0.055;

    if (phase === 'finale' && finaleAt >= 0) {
      const local = clock - finaleAt - i * 0.008;
      if (local > 0) {
        const p = clamp(local / 0.55, 0, 1);
        const overshoot = Math.sin(p * Math.PI) * 0.34;
        const wave = Math.sin(local * 2.1) * 0.045 * clamp(local / 0.8, 0, 1);
        pop = 1 + overshoot + wave;
        alpha = clamp(0.88 + p * 0.12, 0, 1);
      }
    }

    const k = (gardenR * breathe * pop) / SPR_R;
    ctx.save();
    ctx.translate(sl.x, sl.y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.drawImage(sp, (-SPR_SIZE * k) / 2, (-SPR_SIZE * k) / 2, SPR_SIZE * k, SPR_SIZE * k);
    ctx.restore();
  }

  function drawActiveFlower() {
    if (phase !== 'playing' && phase !== 'paused') return;
    const fl = items[idx];
    const u = clamp(cycleU, 0, 1);

    let open;
    let x = cx;
    let y = cy;
    let r = liveR;
    let alpha = 1;

    if (u < BLOOM_END) {
      const p = u / BLOOM_END;
      open = easeOutCubic(p);
      r = liveR * (0.84 + 0.16 * open) * (1 + 0.012 * Math.sin(clock * 2.1));
      alpha = clamp(u / 0.05, 0, 1);
    } else if (u < HOLD_END) {
      open = 1;
      r = liveR * (1 + 0.014 * Math.sin(clock * 2.1));
    } else {
      const f = easeInOut(clamp((u - HOLD_END) / (1 - HOLD_END), 0, 1));
      const sl = slots[idx] || { x: cx, y: cy };
      open = 1;
      x = lerp(cx, sl.x, f);
      y = lerp(cy, sl.y, f);
      r = lerp(liveR, gardenR, f);
      alpha = lerp(1, 0.88, f);
    }

    const rot = Math.sin(clock * 0.5) * 0.035 + (1 - open) * 0.32;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    drawFlower(ctx, r, fl, { open, alpha });
    ctx.restore();
  }

  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const fl = items[idx];

    // Warm glow that follows the active flower's colour
    if (phase === 'playing' || phase === 'paused') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const gr = liveR * 2.7;
      const g = ctx.createRadialGradient(cx, cy, liveR * 0.2, cx, cy, gr);
      const fade = phase === 'paused' ? 1 : clamp(cycleU / 0.2, 0.3, 1);
      g.addColorStop(0, `hsla(${fl.pal.hue}, 90%, 62%, ${0.2 * fade})`);
      g.addColorStop(0.55, `hsla(${fl.pal.hue}, 85%, 58%, ${0.07 * fade})`);
      g.addColorStop(1, `hsla(${fl.pal.hue}, 85%, 58%, 0)`);
      ctx.fillStyle = g;
      ctx.fillRect(cx - gr, cy - gr, gr * 2, gr * 2);
      ctx.restore();
    }

    // Settled flowers forming the heart
    for (let i = 0; i < settled && i < TOTAL; i++) drawGardenFlower(i);

    // Soft dark scrim so the blooming flower stands out from the garden
    if (phase === 'playing' || phase === 'paused') {
      const fade = cycleU < HOLD_END ? 1 : clamp((1 - cycleU) / (1 - HOLD_END), 0, 1);
      if (fade > 0.01) {
        const sr = liveR * 1.34;
        const sg = ctx.createRadialGradient(cx, cy, liveR * 0.34, cx, cy, sr);
        sg.addColorStop(0, `rgba(10, 4, 18, ${0.66 * fade})`);
        sg.addColorStop(0.6, `rgba(10, 4, 18, ${0.38 * fade})`);
        sg.addColorStop(1, 'rgba(10, 4, 18, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(cx, cy, sr, 0, TAU);
        ctx.fill();
      }
    }

    // Dim the garden a little once the finale card appears
    if (phase === 'finale' && finaleAt >= 0) {
      const dim = clamp((clock - finaleAt) / 0.9, 0, 1) * 0.34;
      if (dim > 0.005) {
        ctx.fillStyle = `rgba(7, 3, 14, ${dim})`;
        ctx.fillRect(0, 0, W, H);
      }
    }

    drawAmbient(ctx);
    drawActiveFlower();
  }

  function frame(now) {
    const rawDt = (now - lastNow) / 1000;
    lastNow = now;
    const dt = clamp(isFinite(rawDt) ? rawDt : 0.016, 0, 0.05);

    clock += dt;

    if (phase === 'playing') advance(dt);
    if (phase !== 'paused') updateParticles(dt);

    render();
    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------------
     Gallery
     ------------------------------------------------------------------------ */

  function buildGallery() {
    const frag = document.createDocumentFragment();
    items.forEach((fl, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gallery-card';
      btn.dataset.idx = String(i);
      btn.style.setProperty('--h', String(fl.pal.hue));

      const top = document.createElement('span');
      top.className = 'gc-top';
      const name = document.createElement('span');
      name.className = 'gc-name';
      name.textContent = fl.name;
      const no = document.createElement('span');
      no.className = 'gc-no';
      no.textContent = pad2(i + 1);
      top.append(name, no);

      const say = document.createElement('span');
      say.className = 'gc-say' + (fl.italic ? ' is-italic' : '');
      say.dataset.script = fl.script;
      say.dir = fl.dir;
      say.textContent = fl.phrase;

      btn.append(top, say);
      btn.setAttribute('aria-label', `${fl.name}: ${fl.phrase}. Bloom this flower.`);
      frag.appendChild(btn);
    });
    galleryGrid.appendChild(frag);
  }

  function filterGallery() {
    const q = normText(gallerySearch.value.trim());
    let shown = 0;
    const cards = galleryGrid.children;
    for (let i = 0; i < cards.length; i++) {
      const ok = !q || items[i].search.includes(q);
      cards[i].hidden = !ok;
      if (ok) shown++;
    }
    galleryCount.textContent = `Showing ${shown} of ${TOTAL}`;
    galleryEmpty.hidden = shown !== 0;
  }

  function openGallery() {
    if (gallery.open) return;
    gallerySearch.value = '';
    filterGallery();
    if (typeof gallery.showModal === 'function') gallery.showModal();
    else gallery.setAttribute('open', '');
    setTimeout(() => gallerySearch.focus(), 60);
  }

  function closeGallery() {
    if (!gallery.open) return;
    if (typeof gallery.close === 'function') gallery.close();
    else gallery.removeAttribute('open');
  }

  /* ------------------------------------------------------------------------
     Events
     ------------------------------------------------------------------------ */

  playBtn.addEventListener('click', togglePause);
  restartBtn.addEventListener('click', restart);
  prevBtn.addEventListener('click', () => jumpTo(idx - 1));
  nextBtn.addEventListener('click', () => jumpTo(idx + 1));
  browseBtn.addEventListener('click', openGallery);
  readAllBtn.addEventListener('click', openGallery);
  replayBtn.addEventListener('click', restart);
  galleryClose.addEventListener('click', closeGallery);
  gallerySearch.addEventListener('input', filterGallery);

  gallery.addEventListener('click', (e) => {
    if (e.target === gallery) closeGallery();
  });

  galleryGrid.addEventListener('click', (e) => {
    const c = e.target.closest('.gallery-card');
    if (!c) return;
    const i = Number(c.dataset.idx);
    closeGallery();
    jumpTo(i);
  });

  speedBtns.forEach((b) => {
    b.addEventListener('click', () => setSpeed(Number(b.dataset.speed) || 2));
  });

  window.addEventListener('keydown', (e) => {
    if (gallery.open) return;
    const el = e.target;
    const onControl = el && el.closest && el.closest('button, input, textarea, select, a');
    if (e.code === 'Space') {
      if (onControl) return;
      e.preventDefault();
      togglePause();
    } else if (e.key === 'r' || e.key === 'R') {
      if (onControl) return;
      restart();
    } else if (e.key === 'ArrowRight') {
      jumpTo(idx + 1);
    } else if (e.key === 'ArrowLeft') {
      jumpTo(idx - 1);
    }
  });

  let resizeQueued = false;
  window.addEventListener('resize', () => {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(() => {
      resizeQueued = false;
      setupCanvas();
    });
  });

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */

  async function loadFonts() {
    const holder = document.createElement('div');
    holder.setAttribute('aria-hidden', 'true');
    holder.style.cssText =
      'position:fixed;left:-9999px;top:0;width:10px;height:10px;overflow:hidden;visibility:hidden;pointer-events:none;';
    for (const fl of items) {
      const s = document.createElement('span');
      s.textContent = fl.phrase;
      s.style.fontFamily = FONT_STACK;
      s.style.fontWeight = '600';
      s.style.fontStyle = fl.italic ? 'italic' : 'normal';
      holder.appendChild(s);
    }
    document.body.appendChild(holder);
    try {
      await Promise.race([document.fonts.ready, sleep(4200)]);
    } catch (_) {
      /* fonts are best-effort */
    }
    holder.remove();
  }

  async function bakeSprites() {
    sprites = new Array(TOTAL).fill(null);
    for (let i = 0; i < TOTAL; i++) {
      sprites[i] = bakeSprite(items[i]);
      if ((i & 15) === 15) {
        loaderSub.textContent = `Planting the garden · ${i + 1} / ${TOTAL}`;
        await nextFrame();
      }
    }
  }

  async function boot() {
    setupCanvas();
    buildGallery();

    await nextFrame();
    await loadFonts();
    measureFlowers();
    await bakeSprites();

    app.classList.remove('is-loading');
    phase = 'playing';
    cycleU = 0;
    settled = 0;
    settleAt.fill(0);
    startFlower(0);
    updatePlayLabel();
    render();

    lastNow = performance.now();
    requestAnimationFrame(frame);
  }

  boot();
})();
