/*
 * living-ascii.js — Animated ASCII Portrait (Full MIT Feature Port + Mobile Toolbar)
 * Original: https://github.com/aiwithaarzoo/animated-ASCII-portrait
 * MIT License — Copyright (c) 2026 Animated ASCII Portrait contributors
 *
 * Includes everything the repo offers:
 *   - Cinematic full-window ASCII scene: drifting ASCII fog, diagonal light beam,
 *     floating dust motes, vignette, film grain, fade-in, additive bloom
 *   - Decoding reveal from the eyes outward + camera pull-back
 *   - Breathing lower body & shoulders (~12 breaths/min)
 *   - Independent wind-blown hair strands + 4×4 supersampled flyaway wisps (- / | \ ~)
 *   - Blinking (single/double) & eyes that follow your cursor
 *   - Optional hand & finger glints
 *   - Cursor spotlight, water-like rolling pointer ripples, expanding click ripples, shimmer
 *   - Click-to-calibrate (C): left eye, right eye, chin (copies exact config)
 *   - Debug overlay (D): shows photo & green calibration shapes
 *   - Dark / Paper theme toggle (T), Save PNG (S), Replay (R), Upload / Drop photo (U)
 *   - Built-in pre-calibrated demo portrait so it comes alive immediately
 *   - Mobile-friendly fading glass toolbar & postMessage photo handoff from ASCII Studio
 */
(() => {
  "use strict";

  const params = new URLSearchParams(window.location.search);
  const IS_EMBED = params.get("embed") === "1" || window.self !== window.top;
  if (IS_EMBED) document.body.classList.add("is-embed");

  // ---------- Settings you can tweak ----------
  const RAMP = "  .:-~=+*?!7%8@0";
  const BG_RAMP = " .,:;~-";
  const SCRAMBLE = "!<>-_\\/[]{}=+*^?#%@$&01";
  const FONT = "'Courier New', ui-monospace, Menlo, monospace";
  const CHAR_ASPECT = 0.6;
  const CHAR_SIZE = 9.5;
  const REVEAL_SECONDS = 3.4;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = document.getElementById("portrait");
  const ctx = canvas.getContext("2d");
  const controls = document.getElementById("livingControls");
  const toast = document.getElementById("toast");
  const picker = document.getElementById("picker");

  // Pre-calibrated procedural portrait on clean white backdrop (alive instantly!)
  function createDemoPortrait() {
    const w = 520;
    const h = 620;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");

    // Plain white backdrop so flood-fill cut-out & 4×4 flyaways shine
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.43;

    // Flowing dark hair silhouette
    const hair = g.createRadialGradient(cx, cy - 26, 30, cx, cy + 50, 230);
    hair.addColorStop(0, "#241920");
    hair.addColorStop(0.65, "#151015");
    hair.addColorStop(1, "#0d0a0e");
    g.fillStyle = hair;
    g.beginPath();
    g.moveTo(cx, cy - 175);
    g.bezierCurveTo(cx + 135, cy - 168, cx + 166, cy - 10, cx + 158, cy + 195);
    g.bezierCurveTo(cx + 148, cy + 275, cx + 96, cy + 310, cx + 62, cy + 320);
    g.lineTo(cx - 62, cy + 320);
    g.bezierCurveTo(cx - 98, cy + 310, cx - 150, cy + 275, cx - 160, cy + 190);
    g.bezierCurveTo(cx - 168, cy - 12, cx - 135, cy - 168, cx, cy - 175);
    g.closePath();
    g.fill();

    // Loose flyaway hair wisps over white backdrop (picked up by addFlyaways!)
    g.strokeStyle = "rgba(32, 22, 28, 0.85)";
    g.lineWidth = 2.6;
    g.lineCap = "round";
    for (let i = 0; i < 16; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const t = i / 16;
      const s = side > 0 ? 1.15 : 0.72;
      g.beginPath();
      g.moveTo(cx + side * (126 + (i % 3) * 14), cy - 86 + t * 230);
      g.quadraticCurveTo(
        cx + side * (162 + (i % 4) * 16) * s,
        cy - 48 + t * 235,
        cx + side * (174 + (i % 5) * 12) * s,
        cy + 14 + t * 240
      );
      g.stroke();
    }

    // Shoulders / dark sweater (breathes cleanly!)
    const coat = g.createLinearGradient(cx - 160, h * 0.72, cx + 160, h);
    coat.addColorStop(0, "#243044");
    coat.addColorStop(0.5, "#3a4f70");
    coat.addColorStop(1, "#182130");
    g.fillStyle = coat;
    g.beginPath();
    g.ellipse(cx, h * 0.99, 200, 145, 0, Math.PI, 0, false);
    g.lineTo(cx + 200, h);
    g.lineTo(cx - 200, h);
    g.closePath();
    g.fill();

    // Neck
    const neck = g.createLinearGradient(cx - 34, 0, cx + 34, 0);
    neck.addColorStop(0, "#ba846e");
    neck.addColorStop(0.45, "#e6b8a0");
    neck.addColorStop(1, "#aa735e");
    g.fillStyle = neck;
    g.fillRect(cx - 34, cy + 92, 68, 128);

    // Chin shadow
    g.fillStyle = "rgba(86, 44, 34, 0.32)";
    g.beginPath();
    g.ellipse(cx, cy + 114, 42, 20, 0, 0, Math.PI * 2);
    g.fill();

    // Face oval
    g.save();
    g.beginPath();
    g.moveTo(cx, cy - 122);
    g.bezierCurveTo(cx + 96, cy - 120, cx + 102, cy + 18, cx + 70, cy + 88);
    g.bezierCurveTo(cx + 46, cy + 128, cx + 20, cy + 138, cx, cy + 138);
    g.bezierCurveTo(cx - 20, cy + 138, cx - 46, cy + 128, cx - 70, cy + 88);
    g.bezierCurveTo(cx - 102, cy + 18, cx - 96, cy - 120, cx, cy - 122);
    g.closePath();
    g.clip();

    const skin = g.createRadialGradient(cx + 26, cy - 26, 20, cx, cy + 12, 165);
    skin.addColorStop(0, "#fae2d2");
    skin.addColorStop(0.5, "#e8baa0");
    skin.addColorStop(0.84, "#be866c");
    skin.addColorStop(1, "#8d5b4a");
    g.fillStyle = skin;
    g.fillRect(cx - 120, cy - 140, 240, 300);

    // Subtle rosy cheeks
    [-48, 48].forEach((ox) => {
      const blush = g.createRadialGradient(cx + ox, cy + 30, 2, cx + ox, cy + 30, 36);
      blush.addColorStop(0, "rgba(222, 112, 128, 0.34)");
      blush.addColorStop(1, "rgba(222, 112, 128, 0)");
      g.fillStyle = blush;
      g.beginPath();
      g.arc(cx + ox, cy + 30, 36, 0, Math.PI * 2);
      g.fill();
    });

    // Brows
    g.strokeStyle = "#26181c";
    g.lineWidth = 5.4;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(cx - 64, cy - 34);
    g.quadraticCurveTo(cx - 39, cy - 48, cx - 16, cy - 34);
    g.moveTo(cx + 16, cy - 34);
    g.quadraticCurveTo(cx + 39, cy - 48, cx + 64, cy - 34);
    g.stroke();

    // Eyes (well-sized for crisp ASCII blinking & cursor gaze!)
    [-39, 39].forEach((ox) => {
      g.fillStyle = "#faf8f6";
      g.beginPath();
      g.ellipse(cx + ox, cy - 10, 22, 12.5, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#2f2628";
      g.beginPath();
      g.arc(cx + ox, cy - 10, 9.5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#080608";
      g.beginPath();
      g.arc(cx + ox, cy - 10, 4.8, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(cx + ox - 3, cy - 13.5, 2.8, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#160e12";
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(cx + ox - 23, cy - 8);
      g.quadraticCurveTo(cx + ox, cy - 26, cx + ox + 24, cy - 8);
      g.stroke();
    });

    // Nose & lips
    g.fillStyle = "rgba(255, 244, 236, 0.54)";
    g.beginPath();
    g.ellipse(cx + 3, cy + 20, 5.5, 24, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(130, 74, 62, 0.45)";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(cx, cy + 44, 12, 0.25, Math.PI - 0.25);
    g.stroke();

    const lip = g.createLinearGradient(0, cy + 68, 0, cy + 96);
    lip.addColorStop(0, "#c85b6a");
    lip.addColorStop(0.5, "#dc7280");
    lip.addColorStop(1, "#9a3b4a");
    g.fillStyle = lip;
    g.beginPath();
    g.moveTo(cx - 32, cy + 78);
    g.quadraticCurveTo(cx - 10, cy + 64, cx, cy + 72);
    g.quadraticCurveTo(cx + 10, cy + 64, cx + 32, cy + 78);
    g.quadraticCurveTo(cx, cy + 98, cx - 32, cy + 78);
    g.closePath();
    g.fill();
    g.restore();

    // Swept bangs & silk hair highlights
    g.fillStyle = "#181016";
    g.beginPath();
    g.moveTo(cx - 102, cy - 34);
    g.bezierCurveTo(cx - 94, cy - 134, cx + 6, cy - 158, cx + 96, cy - 118);
    g.bezierCurveTo(cx + 46, cy - 102, cx - 22, cy - 108, cx - 102, cy - 34);
    g.closePath();
    g.fill();

    g.strokeStyle = "rgba(162, 120, 148, 0.36)";
    g.lineWidth = 4.2;
    for (let i = 0; i < 8; i++) {
      const side = i < 4 ? -1 : 1;
      const k = i % 4;
      g.beginPath();
      g.moveTo(cx + side * (22 + k * 16), cy - 122 + k * 10);
      g.quadraticCurveTo(cx + side * (94 + k * 12), cy - 36 + k * 28, cx + side * (108 + k * 8), cy + 128 + k * 12);
      g.stroke();
    }

    return {
      src: c.toDataURL("image/png"),
      settings: {
        eyes: [
          { x: (cx - 39) / w, y: (cy - 10) / h, w: 0.088, h: 0.048 },
          { x: (cx + 39) / w, y: (cy - 10) / h, w: 0.088, h: 0.048 },
        ],
        face: { x: cx / w, y: (cy + 8) / h, w: 0.195, h: 0.24 },
        wind: { x: 1, y: -0.2 },
        body: [[[0.10, 0.78], [0.90, 0.78], [0.96, 1.0], [0.04, 1.0]]],
        hand: [],
        fingers: [],
      },
    };
  }

  let settings = {};
  let theme = params.get("theme") === "paper" || params.get("theme") === "dark"
    ? params.get("theme")
    : (localStorage.getItem("living-ascii-theme") || "dark");
  let image = null;
  let cells = [];
  let grid = [];
  let eyes = [];
  let cols = 0, rows = 0, cellW = 0, cellH = 0, offsetX = 0, offsetY = 0;
  let stage = { x: 0, y: 0, w: 0, h: 0 };
  let bg = { cols: 0, rows: 0, w: 0, h: 0, skip: null };
  let mouseRadius = 180;
  let grain = null;
  let startTime = performance.now();
  let debug = false;
  let idleTimer = null;

  const mouse = { x: 0, y: 0, sx: 0, sy: 0, active: false, presence: 0 };
  const gaze = { x: 0, y: 0 };
  const ripples = [];
  const dust = Array.from({ length: 90 }, () => ({
    x: Math.random(), y: Math.random(), s: 0.2 + Math.random() * 0.8, p: Math.random() * 6.28,
  }));

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const easeOut = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const hash = (a, b, c = 0) => {
    const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const pointInPoly = (x, y, poly) => {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };

  function build() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth, H = window.innerHeight;
    // Keep even canvas pixel sizes so MP4/WebM MediaRecorder works reliably
    let cw = Math.max(2, Math.floor(W * dpr));
    let ch = Math.max(2, Math.floor(H * dpr));
    if (cw % 2 !== 0) cw += 1;
    if (ch % 2 !== 0) ch += 1;
    canvas.width = cw;
    canvas.height = ch;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(cw / Math.max(1, W), 0, 0, ch / Math.max(1, H), 0, 0);
    stage = { x: 0, y: 0, w: W, h: H };
    if (!image) return;

    const imgAspect = image.width / image.height;
    const portraitH = W >= H
      ? stage.h * (imgAspect > 1 ? 1.0 : 1.08)
      : Math.min(stage.h * 0.9, (stage.w * 0.96) / imgAspect);
    rows = clamp(Math.round(portraitH / CHAR_SIZE), 40, 128);
    cols = Math.round((rows * imgAspect) / CHAR_ASPECT);
    cellH = portraitH / rows;
    cellW = cellH * CHAR_ASPECT;
    offsetX = stage.x + (stage.w - cols * cellW) / 2;
    offsetY = W >= H ? stage.y + stage.h * 0.04 : stage.y + (stage.h - rows * cellH) / 2;
    mouseRadius = Math.max(100, stage.h * 0.16);

    const off = document.createElement("canvas");
    off.width = cols;
    off.height = rows;
    const octx = off.getContext("2d", { willReadFrequently: true });
    octx.imageSmoothingQuality = "high";
    octx.drawImage(image, 0, 0, cols, rows);
    const px = octx.getImageData(0, 0, cols, rows).data;

    const lumAt = (c, r) => {
      const j = (clamp(r, 0, rows - 1) * cols + clamp(c, 0, cols - 1)) * 4;
      return (0.299 * px[j] + 0.587 * px[j + 1] + 0.114 * px[j + 2]) / 255;
    };
    const localMean = (c, r) => {
      let sum = 0, n = 0;
      for (let y = r - 2; y <= r + 2; y++) {
        for (let x = c - 4; x <= c + 4; x++) { sum += lumAt(x, y); n++; }
      }
      return sum / n;
    };

    const isBackdrop = (c, r) => {
      const j = (r * cols + c) * 4;
      if (px[j + 3] < 200) return true;
      const sat = Math.max(px[j], px[j + 1], px[j + 2]) - Math.min(px[j], px[j + 1], px[j + 2]);
      return lumAt(c, r) > 0.8 && sat < 30;
    };
    const bgMask = new Uint8Array(cols * rows);
    const stack = [];
    for (let c = 0; c < cols; c++) stack.push(c, 0, c, rows - 1);
    for (let r = 0; r < rows; r++) stack.push(0, r, cols - 1, r);
    while (stack.length) {
      const r = stack.pop(), c = stack.pop();
      if (c < 0 || r < 0 || c >= cols || r >= rows || bgMask[r * cols + c] || !isBackdrop(c, r)) continue;
      bgMask[r * cols + c] = 1;
      stack.push(c + 1, r, c - 1, r, c, r + 1, c, r - 1);
    }
    const bgAt = (c, r) => (c < 0 || r < 0 || c >= cols || r >= rows ? r < rows : bgMask[r * cols + c]);

    const hand = settings.hand && settings.hand.length > 2 ? settings.hand : null;
    const fingers = (settings.fingers || []).map((line) => line.map(([x, y]) => [x * cols, y * rows]));
    const distToLine = (c, r, pts) => {
      let best = 1e9, bestU = 0, total = 0, run = 0;
      for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
        const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy, len = Math.sqrt(len2);
        const k = clamp(((c - ax) * dx + (r - ay) * dy) / len2, 0, 1);
        const d = Math.hypot((ax + dx * k - c) * CHAR_ASPECT, ay + dy * k - r);
        if (d < best) { best = d; bestU = (run + k * len) / Math.max(1, total); }
        run += len;
      }
      return [best, bestU];
    };

    const face = settings.face || { x: 0.5, y: 0.42, w: 0.19, h: 0.26 };
    const fcx = face.x * cols, fcy = face.y * rows;
    cells = [];
    grid = Array.from({ length: rows }, () => new Array(cols).fill(null));

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = (r * cols + c) * 4;
        if (bgAt(c, r) || bgAt(c - 1, r) || bgAt(c + 1, r) || bgAt(c, r - 1) || bgAt(c, r + 1)) continue;
        const R = px[i], G = px[i + 1], B = px[i + 2];
        const base = lumAt(c, r);
        const detail = base - localMean(c, r);
        const inHand = hand && pointInPoly(c / cols, r / rows, hand);
        const lum = clamp(base + detail * 1.6, 0, 1);

        const cell = { c, r, R, G, B, lum };
        const fd = Math.hypot((c - fcx) / (face.w * cols), (r - fcy) / (face.h * rows));
        const onBody = (settings.body || []).some((poly) => pointInPoly(c / cols, r / rows, poly));
        cell.hair = fd > 1 && lum < 0.33 && !onBody
          ? clamp((fd - 1) * 1.4, 0, 1) * smooth(fcy - face.h * rows, rows * 0.7, r)
          : 0;
        cell.body = r / rows;
        cell.delay = 0.4 + clamp(fd / 3.2, 0, 1) * (REVEAL_SECONDS - 1.2) + hash(c, r) * 0.6;
        cell.seed = hash(r, c, 7);
        if (inHand && fingers.length) {
          let d1 = 1e9, d2 = 1e9, best = -1, along = 0;
          fingers.forEach((line, fi) => {
            const [d, u] = distToLine(c, r, line);
            if (d < d1) { d2 = d1; d1 = d; best = fi; along = u; }
            else if (d < d2) d2 = d;
          });
          if (d1 < 2.2) {
            cell.finger = best;
            cell.along = along;
            cell.crease = d2 - d1 < 0.6;
            cell.core = d1 < 0.7;
          }
        }
        if (cell.hair) {
          const strand = Math.floor((c + Math.sin(r * 0.08) * 2.5) / 1.5);
          cell.sPhase = hash(strand, 1) * 6.283;
          cell.sSpeed = 0.6 + hash(strand, 2) * 0.8;
          cell.strand = strand;
          cell.windSide = smooth(face.x - 0.05, face.x + 0.3, c / cols);
        }
        cells.push(cell);
        grid[r][c] = cell;
      }
    }

    // Backdrop drifting ASCII fog grid
    bg.h = cellH * 2;
    bg.w = bg.h * CHAR_ASPECT;
    bg.cols = Math.ceil(stage.w / bg.w);
    bg.rows = Math.ceil(stage.h / bg.h);
    bg.skip = new Uint8Array(bg.cols * bg.rows);
    for (let r = 0; r < bg.rows; r++) {
      for (let c = 0; c < bg.cols; c++) {
        const gc = Math.floor((stage.x + (c + 0.5) * bg.w - offsetX) / cellW);
        const gr = Math.floor((stage.y + (r + 0.5) * bg.h - offsetY) / cellH);
        if (grid[gr] && grid[gr][gc]) bg.skip[r * bg.cols + c] = 1;
      }
    }

    // Stretch contrast 3%–97%
    const sorted = cells.map((k) => k.lum).sort((a, b) => a - b);
    const lo = sorted[Math.floor(sorted.length * 0.03)] || 0;
    const hi = sorted[Math.floor(sorted.length * 0.97)] || 1;
    for (const k of cells) if (!k.hand) k.lum = clamp((k.lum - lo) / (hi - lo || 1), 0, 1);

    // ~60px soft BFS edge feather
    const FEATHER = Math.max(2, Math.round(60 / cellH));
    const dist = new Float32Array(cols * rows).fill(FEATHER);
    const queue = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        if (bgMask[i]) { dist[i] = 0; queue.push(i); }
        else {
          const edge = Math.min(c + 1, cols - c, r + 1, rows - r);
          if (edge < FEATHER) { dist[i] = edge; queue.push(i); }
        }
      }
    }
    for (let q = 0; q < queue.length; q++) {
      const i = queue[q], c = i % cols, r = (i / cols) | 0, d = dist[i] + 1;
      if (d >= FEATHER) continue;
      for (const j of [c > 0 ? i - 1 : -1, c < cols - 1 ? i + 1 : -1, r > 0 ? i - cols : -1, r < rows - 1 ? i + cols : -1]) {
        if (j >= 0 && dist[j] > d) { dist[j] = d; queue.push(j); }
      }
    }
    for (const k of cells) {
      const f = smooth(0, FEATHER, dist[k.r * cols + k.c]);
      k.fade = f;
      if (k.hair) {
        const loose = f < 0.9;
        const active = hash(k.strand, 4) > 0.75 || (loose && hash(k.strand, 5) > 0.4);
        k.sAmp = active ? (0.6 + hash(k.strand, 3) * 0.9) * (0.3 + 0.7 * k.windSide) : 0.08;
      }
    }

    addFlyaways();
    applyTheme();
    buildEyes();
  }

  function addFlyaways() {
    const SUB = 4, w = cols * SUB, h = rows * SUB;
    const hi = document.createElement("canvas");
    hi.width = w; hi.height = h;
    const hctx = hi.getContext("2d", { willReadFrequently: true });
    hctx.drawImage(image, 0, 0, w, h);
    const d = hctx.getImageData(0, 0, w, h).data;
    const dark = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const j = i * 4;
      if (d[j + 3] < 128) continue;
      if ((0.299 * d[j] + 0.587 * d[j + 1] + 0.114 * d[j + 2]) / 255 < 0.8) dark[i] = 1;
    }
    const face = settings.face || { x: 0.5 };
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r][c]) continue;
        let touching = false;
        for (let y = r - 1; y <= r + 1 && !touching; y++) {
          for (let x = c - 1; x <= c + 1; x++) {
            if (grid[y]?.[x]) { touching = true; break; }
          }
        }
        if (touching) continue;
        let n = 0, R = 0, G = 0, B = 0;
        for (let y = r * SUB; y < (r + 1) * SUB; y++) {
          for (let x = c * SUB; x < (c + 1) * SUB; x++) {
            const i = y * w + x;
            if (dark[i]) { n++; R += d[i * 4]; G += d[i * 4 + 1]; B += d[i * 4 + 2]; }
          }
        }
        const cover = n / (SUB * SUB);
        if (cover < 0.06 || cover > 0.55) continue;
        let m = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
        for (let y = (r - 1) * SUB; y < (r + 2) * SUB; y++) {
          for (let x = (c - 1) * SUB; x < (c + 2) * SUB; x++) {
            if (x < 0 || y < 0 || x >= w || y >= h || !dark[y * w + x]) continue;
            const X = x * CHAR_ASPECT, Y = y;
            m++; sx += X; sy += Y; sxx += X * X; syy += Y * Y; sxy += X * Y;
          }
        }
        const mx = sx / m, my = sy / m;
        const cxx = sxx / m - mx * mx, cyy = syy / m - my * my, cxy = sxy / m - mx * my;
        const angle = 0.5 * Math.atan2(2 * cxy, cxx - cyy);
        const spread = Math.sqrt((cxx - cyy) ** 2 + 4 * cxy * cxy) / (cxx + cyy + 1e-6);
        let ch = "~";
        if (spread > 0.35) {
          const a = ((angle % Math.PI) + Math.PI) % Math.PI;
          ch = a < Math.PI / 8 || a > (7 * Math.PI) / 8 ? "-" : a < (3 * Math.PI) / 8 ? "\\" : a < (5 * Math.PI) / 8 ? "|" : "/";
        }
        const strand = Math.floor((c + Math.sin(r * 0.08) * 2.5) / 1.5);
        cells.push({
          c, r, R: R / n, G: G / n, B: B / n, lum: 0.3, wisp: ch,
          fade: clamp(cover * 2.2, 0.25, 0.85),
          hair: 1, strand, body: r / rows,
          sPhase: hash(strand, 1) * 6.283, sSpeed: 0.6 + hash(strand, 2) * 0.8,
          sAmp: (0.7 + hash(strand, 3) * 0.8) * (0.4 + 0.6 * smooth(face.x - 0.05, face.x + 0.3, c / cols)),
          delay: 0.4 + (REVEAL_SECONDS - 1.2) + hash(c, r) * 0.6, seed: hash(r, c, 7),
        });
      }
    }
  }

  function applyTheme() {
    document.body.dataset.theme = theme;
    const btnTheme = document.getElementById("btnTheme");
    if (btnTheme) btnTheme.classList.toggle("is-active", theme === "paper");
    for (const cell of cells) {
      const { lum, R, G, B } = cell;
      const n = clamp(((theme === "dark" ? lum : 1 - lum) - 0.04) / 0.92, 0, 1);
      const ink = (0.2 + 0.8 * Math.pow(n, 0.85)) * (0.45 + 0.55 * cell.fade);
      cell.ink = ink;
      cell.ch = cell.wisp || RAMP[clamp(Math.round(ink * (RAMP.length - 1)), 0, RAMP.length - 1)];

      const grey = (R + G + B) / 3, sat = 1.35;
      let r = grey + (R - grey) * sat, g = grey + (G - grey) * sat, b = grey + (B - grey) * sat;
      const m = Math.max(r, g, b, 1);
      const value = theme === "dark" ? 120 + ink * 135 : 110 - ink * 100;
      r = clamp((r / m) * value, 0, 255) | 0;
      g = clamp((g / m) * value, 0, 255) | 0;
      b = clamp((b / m) * value, 0, 255) | 0;
      cell.color = `rgb(${r},${g},${b})`;
    }

    const gc = document.createElement("canvas");
    gc.width = gc.height = 160;
    const g = gc.getContext("2d");
    const img = g.createImageData(160, 160);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    grain = ctx.createPattern(gc, "repeat");
  }

  function buildEyes() {
    eyes = (settings.eyes || []).map((e) => {
      const cx = e.x * cols, cy = e.y * rows;
      const rx = (e.w * cols) / 2, ry = Math.max((e.h * rows) / 2, 1.5);
      const list = [];
      for (let r = Math.floor(cy - ry); r <= Math.ceil(cy + ry); r++) {
        for (let c = Math.floor(cx - rx); c <= Math.ceil(cx + rx); c++) {
          const cell = grid[r] && grid[r][c];
          if (!cell) continue;
          const u = (c - cx) / rx, v = (r - cy) / ry;
          if (u * u + v * v <= 1) { cell.eye = { u, v }; list.push(cell); }
        }
      }
      const lid = grid[Math.round(cy - ry - 1.5)]?.[Math.round(cx)] || list[0];
      for (const cell of list) cell.eye.lid = lid;
      return { cells: list, cx, cy, rx, ry };
    });
  }

  function blinkAmount(t) {
    const period = 4.2;
    const n = Math.floor(t / period);
    const local = t - n * period - hash(n, 3) * 1.5;
    const one = (x) => (x > 0 && x < 0.22 ? Math.sin((x / 0.22) * Math.PI) : 0);
    return Math.max(one(local), hash(n, 9) > 0.7 ? one(local - 0.3) : 0);
  }

  const bloom = document.createElement("canvas");
  const bctx = bloom.getContext("2d");

  function drawBackdrop(t, motion, dark) {
    const S = stage;
    ctx.font = `${bg.h * 0.95}px ${FONT}`;
    ctx.textBaseline = "top";
    ctx.fillStyle = dark ? "rgb(200,200,200)" : "rgb(90,90,90)";
    const tm = t * motion;
    const fade = smooth(0, 1.5, t);
    for (let r = 0; r < bg.rows; r++) {
      for (let c = 0; c < bg.cols; c++) {
        if (bg.skip[r * bg.cols + c]) continue;
        const n = Math.sin(c * 0.09 + tm * 0.35) + Math.sin(r * 0.15 - tm * 0.25 + c * 0.03) +
                  Math.sin((c + r) * 0.05 + tm * 0.2);
        const v = (n + 3) / 6;
        const u = c / bg.cols, w = r / bg.rows;
        const beam = Math.exp(-Math.pow((u - 0.15 - w * 0.55) * 4.2, 2)) * (1 - w * 0.5);
        const level = v * (0.35 + beam * 0.9);
        if (level < 0.26) continue;
        ctx.globalAlpha = fade * clamp((level - 0.26) * (dark ? 0.9 : 0.6), 0, 0.45);
        ctx.fillText(BG_RAMP[clamp(Math.floor(level * BG_RAMP.length), 1, BG_RAMP.length - 1)], S.x + c * bg.w, S.y + r * bg.h);
      }
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = dark ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.2)";
    for (const d of dust) {
      const x = S.x + ((d.x + t * 0.004 * d.s) % 1) * S.w;
      const y = S.y + ((d.y - t * 0.006 * d.s + 1) % 1) * S.h + Math.sin(t * 0.5 + d.p) * 8;
      ctx.fillRect(x, y, d.s * 1.8, d.s * 1.8);
    }
  }

  function drawBloom(W, H) {
    const bw = Math.ceil(W / 3), bh = Math.ceil(H / 3);
    if (bloom.width !== bw || bloom.height !== bh) { bloom.width = bw; bloom.height = bh; }
    bctx.drawImage(canvas, 0, 0, bw, bh);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.55;
    ctx.filter = "blur(5px)";
    ctx.drawImage(bloom, 0, 0, W, H);
    ctx.restore();
  }

  function drawLens(t, dark) {
    const S = stage, cx = S.x + S.w / 2, cy = S.y + S.h / 2;
    const vig = ctx.createRadialGradient(cx, cy, S.h * 0.45, cx, cy, S.w * 0.66);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, dark ? "rgba(0,0,0,0.6)" : "rgba(0,0,0,0.25)");
    ctx.fillStyle = vig;
    ctx.fillRect(S.x, S.y, S.w, S.h);

    if (grain) {
      ctx.save();
      ctx.globalAlpha = dark ? 0.05 : 0.06;
      ctx.globalCompositeOperation = "overlay";
      ctx.translate(Math.random() * 160, Math.random() * 160);
      ctx.fillStyle = grain;
      ctx.fillRect(S.x - 160, S.y - 160, S.w + 160, S.h + 160);
      ctx.restore();
    }

    const fadeIn = 1 - smooth(0, 1.2, t);
    if (fadeIn > 0) {
      ctx.fillStyle = `rgba(0,0,0,${fadeIn})`;
      ctx.fillRect(S.x, S.y, S.w, S.h);
    }
  }

  let calib = null;
  function frame(now) {
    requestAnimationFrame(frame);
    const W = window.innerWidth, H = window.innerHeight;
    const t = (now - startTime) / 1000;
    const motion = calib && !calib.done ? 0 : reduceMotion ? 0.2 : 1;
    const dark = theme === "dark";
    const S = stage;

    ctx.fillStyle = dark ? "#050505" : "#f2f2f2";
    ctx.fillRect(0, 0, W, H);
    if (!cells.length) return;

    mouse.sx += (mouse.x - mouse.sx) * 0.14;
    mouse.sy += (mouse.y - mouse.sy) * 0.14;
    mouse.presence += ((mouse.active ? 1 : 0) - mouse.presence) * 0.06;

    drawBackdrop(t, motion, dark);

    const face = settings.face || { x: 0.5, y: 0.42 };
    const eyeY = eyes.length ? eyes[0].cy / rows : face.y;
    const intro = easeOut(t / (REVEAL_SECONDS + 1.6));
    const fx = offsetX + face.x * cols * cellW;
    const fy = offsetY + (eyeY + (face.y - eyeY) * intro) * rows * cellH;
    const zoom = (1 + (1 - intro) * 0.9 * motion) *
                 (1 + motion * 0.05 * smooth(REVEAL_SECONDS, REVEAL_SECONDS + 5, t) * (0.5 - 0.5 * Math.cos(t * 0.14)));
    const driftX = Math.sin(t * 0.21) * 8 * motion, driftY = Math.cos(t * 0.17) * 5 * motion;
    const breathe = Math.sin(t * 1.25) * motion;

    ctx.save();
    ctx.translate(fx + driftX, fy + driftY);
    ctx.scale(zoom, zoom);
    ctx.translate(-fx, -fy);

    const toWorld = (sx, sy) => [(sx - fx - driftX) / zoom + fx, (sy - fy - driftY) / zoom + fy];
    const [mx, my] = toWorld(mouse.sx, mouse.sy);
    const R = mouseRadius / zoom, pres = mouse.presence;

    if (pres > 0.01) {
      const spot = ctx.createRadialGradient(mx, my, 0, mx, my, R * 1.3);
      spot.addColorStop(0, dark ? `rgba(255,255,255,${0.12 * pres})` : `rgba(255,255,255,${0.5 * pres})`);
      spot.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = spot;
      ctx.fillRect(mx - R * 1.3, my - R * 1.3, R * 2.6, R * 2.6);
    }

    const eyeMidX = offsetX + (eyes.length ? eyes.reduce((s, e) => s + e.cx, 0) / eyes.length : 0) * cellW;
    const eyeMidY = offsetY + (eyes.length ? eyes[0].cy : 0) * cellH;
    const wanderX = Math.sin(t * 0.4) * 0.4, wanderY = Math.sin(t * 0.3) * 0.2;
    const targetX = wanderX + (clamp((mx - eyeMidX) / 300, -1, 1) - wanderX) * pres;
    const targetY = wanderY + (clamp((my - eyeMidY) / 300, -1, 1) - wanderY) * pres;
    gaze.x += (targetX - gaze.x) * 0.08;
    gaze.y += (targetY - gaze.y) * 0.08;
    const blink = blinkAmount(t);
    const wind = settings.wind || { x: 1, y: -0.2 };
    const chestX = offsetX + cols * cellW * 0.5;

    for (let i = ripples.length - 1; i >= 0; i--) if (t - ripples[i].t > 2.5) ripples.splice(i, 1);
    const rippleWorld = ripples.map((rp) => { const [x, y] = toWorld(rp.x, rp.y); return { x, y, age: t - rp.t }; });

    ctx.font = `bold ${cellH * 1.1}px ${FONT}`;
    ctx.textBaseline = "top";
    let lastStyle = "";
    const glowing = [];

    for (const cell of cells) {
      const p = (t - cell.delay) / 0.7;
      if (p <= 0) continue;
      let ch = cell.ch, color = cell.color, alpha = cell.fade;
      if (p < 1) {
        alpha *= p;
        ch = SCRAMBLE[(Math.floor(t * 30 + cell.seed * 100)) % SCRAMBLE.length];
      }

      let x = offsetX + cell.c * cellW;
      let y = offsetY + cell.r * cellH;
      let glow = 0;

      const lower = smooth(0.45, 1, cell.body);
      y -= breathe * 3.2 * lower;
      x += (x - chestX) * 0.006 * breathe * lower + Math.sin(t * 0.55) * 1.6 * lower * motion;

      if (cell.hair) {
        const w = cell.hair * motion * cell.sAmp;
        const sp = cell.sSpeed, ph = cell.sPhase;
        const gust = Math.pow(0.5 + 0.5 * Math.sin(t * sp + ph - cell.r * 0.09), 2);
        const flutter = Math.sin(t * sp * 3.1 + cell.r * 0.35 + ph * 2) * 0.25;
        x += (wind.x * gust * 2.4 + flutter) * w * cellW;
        y += (wind.y * gust * 2.4) * w * cellH * 0.6;
      }

      if (cell.finger !== undefined && p >= 1) {
        if (cell.crease) { ch = ":"; alpha *= 0.5; }
        else {
          if (cell.core) ch = "@";
          const wave = (t * 0.7 - cell.finger * 0.18) % 2.5;
          const glint = 1 - Math.abs(wave * 1.6 - cell.along) * 4;
          glow = Math.max(glow, cell.core ? 0.25 : 0.1, glint > 0 ? glint * 0.9 : 0);
        }
      }

      if (cell.eye && p >= 1 && cell.eye.lid) {
        const src = grid[cell.r - Math.round(gaze.y)]?.[cell.c - Math.round(gaze.x * 2)];
        if (src && src.eye && Math.abs(cell.eye.u) < 0.85) { ch = src.ch; color = src.color; }
        const lidLine = -1 + 2.2 * blink;
        if (cell.eye.v < lidLine - 0.35) { ch = cell.eye.lid.ch; color = cell.eye.lid.color; }
        else if (cell.eye.v < lidLine + 0.35 && blink > 0.05) { ch = "-"; color = dark ? "#2a2a2a" : "#111"; }
      }

      if (pres > 0.01) {
        const dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1;
          const f = Math.pow(1 - d2 / (R * R), 2) * pres;
          const wave = Math.sin(d * 0.09 - t * 6);
          const push = wave * f * 4.5 * motion;
          x += (dx / d) * push;
          y += (dy / d) * push;
          glow = Math.max(0, wave) * f * 0.6;
        }
      }

      for (const rp of rippleWorld) {
        const radius = rp.age * 420;
        const rdx = x - rp.x, rdy = y - rp.y, rd = Math.hypot(rdx, rdy);
        const band = 1 - Math.abs(rd - radius) / 50;
        if (band > 0) {
          const k = band * band * (1 - rp.age / 2.5);
          x += (rdx / (rd || 1)) * k * 10;
          y += (rdy / (rd || 1)) * k * 10;
          glow = Math.max(glow, k);
        }
      }

      if (p >= 1 && hash(cell.c, cell.r, Math.floor(t * 4)) > 0.996) glow = Math.max(glow, 0.6);
      if (ch === " ") continue;
      if (color + alpha !== lastStyle) {
        ctx.fillStyle = color; ctx.globalAlpha = alpha; lastStyle = color + alpha;
      }
      ctx.fillText(ch, x, y);
      if (glow > 0.03) glowing.push(ch, x, y, glow * cell.fade);
    }

    ctx.fillStyle = dark ? "#ffffff" : "#000000";
    for (let i = 0; i < glowing.length; i += 4) {
      ctx.globalAlpha = Math.min(1, glowing[i + 3] * 0.8);
      ctx.fillText(glowing[i], glowing[i + 1], glowing[i + 2]);
    }
    ctx.globalAlpha = 1;

    if (debug) {
      ctx.globalAlpha = 0.4;
      ctx.drawImage(image, offsetX, offsetY, cols * cellW, rows * cellH);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "lime";
      ctx.lineWidth = 1.5;
      const f = settings.face || {};
      ctx.beginPath();
      ctx.ellipse(offsetX + f.x * cols * cellW, offsetY + f.y * rows * cellH, f.w * cols * cellW, f.h * rows * cellH, 0, 0, 6.29);
      for (const e of eyes) {
        ctx.moveTo(offsetX + (e.cx + e.rx) * cellW, offsetY + e.cy * cellH);
        ctx.ellipse(offsetX + e.cx * cellW, offsetY + e.cy * cellH, e.rx * cellW, e.ry * cellH, 0, 0, 6.29);
      }
      for (const poly of settings.body || []) {
        poly.forEach(([hx, hy], i) => ctx[i ? "lineTo" : "moveTo"](offsetX + hx * cols * cellW, offsetY + hy * rows * cellH));
        ctx.closePath();
      }
      ctx.stroke();
    }
    ctx.restore();

    if (dark) drawBloom(W, H);
    drawLens(t, dark);
  }

  function showToast(html, autoHideMs = 0) {
    if (!toast) return;
    toast.innerHTML = html;
    toast.hidden = !html;
    if (autoHideMs > 0) {
      setTimeout(() => { if (!calib) toast.hidden = true; }, autoHideMs);
    }
  }

  function wakeControls() {
    controls?.classList.remove("is-idle");
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(() => controls?.classList.add("is-idle"), 3800);
  }

  function load(src, newSettings) {
    const img = new Image();
    img.onload = () => {
      image = img;
      if (newSettings) settings = newSettings;
      startTime = performance.now();
      build();
    };
    img.src = src;
  }

  function loadFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      load(reader.result, {
        face: { x: 0.5, y: 0.42, w: 0.19, h: 0.26 },
        wind: { x: 1, y: -0.2 },
        eyes: [],
      });
      showToast("Photo loaded! Tap <b>Calibrate (C)</b> and click left eye, right eye, and chin.", 7500);
    };
    reader.readAsDataURL(file);
  }

  const CALIB_STEPS = [
    "the centre of the eye on the <b>left</b>",
    "the centre of the eye on the <b>right</b>",
    "the <b>bottom of the chin</b>",
  ];
  function startCalib() {
    if (!image) return;
    calib = { pts: [] };
    startTime = performance.now() - 60000;
    showToast(`Set-up 1/3: click ${CALIB_STEPS[0]}. <i>(Esc to cancel)</i>`);
  }
  function calibClick(x, y) {
    calib.pts.push([(x - offsetX) / (cols * cellW), (y - offsetY) / (rows * cellH)]);
    const n = calib.pts.length;
    if (n < 3) { showToast(`Set-up ${n + 1}/3: click ${CALIB_STEPS[n]}.`); return; }
    const [[lx, ly], [rx, ry], [, chinY]] = calib.pts;
    const dx = Math.abs(rx - lx), eyeY = (ly + ry) / 2, aspect = image.width / image.height;
    const r3 = (v) => Math.round(v * 1000) / 1000;
    const ew = r3(dx * 0.45), eh = r3(dx * 0.45 * aspect * 0.42);
    const eyesSet = [{ x: r3(lx), y: r3(ly), w: ew, h: eh }, { x: r3(rx), y: r3(ry), w: ew, h: eh }];
    const faceSet = { x: r3((lx + rx) / 2), y: r3(eyeY + (chinY - eyeY) * 0.25), w: r3(dx), h: r3((chinY - eyeY) * 0.83) };
    settings = Object.assign({}, settings, { eyes: eyesSet, face: faceSet });
    calib = { done: true };
    build();
    const code = `eyes: [\n    ${JSON.stringify(eyesSet[0])},\n    ${JSON.stringify(eyesSet[1])}\n  ],\n  face: ${JSON.stringify(faceSet)},`
      .replace(/"(\w+)":/g, "$1: ").replace(/,(?=\w)/g, ", ");
    if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
    showToast(`Blinking & eye-tracking are ON! (Tap anywhere to dismiss)<pre>${code}</pre>`);
  }

  function savePng() {
    const a = document.createElement("a");
    a.download = "animated-ascii-portrait.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  }

  const toggleTheme = () => {
    theme = theme === "dark" ? "paper" : "dark";
    try { localStorage.setItem("living-ascii-theme", theme); } catch (_e) {}
    applyTheme();
  };

  const setMouse = (x, y) => {
    if (!mouse.active && mouse.presence < 0.05) { mouse.sx = x; mouse.sy = y; }
    mouse.x = x; mouse.y = y; mouse.active = true;
  };

  window.addEventListener("pointermove", (e) => { wakeControls(); setMouse(e.clientX, e.clientY); }, { passive: true });
  document.addEventListener("pointerleave", () => { mouse.active = false; });
  window.addEventListener("blur", () => { mouse.active = false; });
  window.addEventListener("pointerdown", (e) => {
    wakeControls();
    if (e.target.closest?.("#livingControls, #toast pre")) return;
    if (calib && calib.done) { calib = null; showToast(""); return; }
    if (calib) { calibClick(e.clientX, e.clientY); return; }
    setMouse(e.clientX, e.clientY);
    ripples.push({ x: e.clientX, y: e.clientY, t: (performance.now() - startTime) / 1000 });
  });

  window.addEventListener("dragover", (e) => e.preventDefault());
  window.addEventListener("drop", (e) => {
    e.preventDefault();
    if (e.dataTransfer?.files?.[0]) loadFile(e.dataTransfer.files[0]);
  });

  picker?.addEventListener("change", () => { if (picker.files?.[0]) loadFile(picker.files[0]); picker.value = ""; });
  document.getElementById("btnUpload")?.addEventListener("click", (e) => { e.stopPropagation(); picker?.click(); });
  document.getElementById("btnCalib")?.addEventListener("click", (e) => { e.stopPropagation(); startCalib(); });
  document.getElementById("btnDebug")?.addEventListener("click", (e) => {
    e.stopPropagation();
    debug = !debug;
    e.currentTarget.classList.toggle("is-active", debug);
  });
  document.getElementById("btnTheme")?.addEventListener("click", (e) => { e.stopPropagation(); toggleTheme(); });
  document.getElementById("btnReplay")?.addEventListener("click", (e) => { e.stopPropagation(); startTime = performance.now(); });
  document.getElementById("btnSave")?.addEventListener("click", (e) => { e.stopPropagation(); savePng(); });

  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    wakeControls();
    const k = e.key.toLowerCase();
    if (k === "t") toggleTheme();
    else if (k === "s") savePng();
    else if (k === "r") startTime = performance.now();
    else if (k === "d") {
      debug = !debug;
      document.getElementById("btnDebug")?.classList.toggle("is-active", debug);
    } else if (k === "c") startCalib();
    else if (k === "u") picker?.click();
    else if (k === "escape" && calib) { calib = null; showToast(""); }
  });

  window.addEventListener("message", (e) => {
    if (e.data?.type === "living-photo" && e.data.dataUrl) {
      load(e.data.dataUrl, {
        face: { x: 0.5, y: 0.42, w: 0.19, h: 0.26 },
        wind: { x: 1, y: -0.2 },
        eyes: [],
      });
      showToast("Photo loaded! Tap <b>Calibrate (C)</b> to set eyes & chin for blinking!", 7000);
    }
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(build, 150);
  });

  // Boot immediately with the pre-calibrated demo portrait!
  const demo = createDemoPortrait();
  load(demo.src, demo.settings);
  wakeControls();
  requestAnimationFrame(frame);
})();
