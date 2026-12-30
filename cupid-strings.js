/**
 * cupid-strings.js — Cupid String Portrait Engine (Zero Dependencies, Offline)
 * Inspired by @aiwithaarzoo's cupid-string-portrait prompt (MIT).
 *
 * Features:
 *  - Soft-matte BFS colour-unmixing cut-out (preserves hair wisps, eyes, teeth & skin)
 *  - Smoothed structure-tensor streamline flow + 3-pass thread weave
 *  - Hilbert-curve equal-work patching across 28 (desktop) / 16 (phone) tiny pink cupids
 *  - 24 pre-rendered wing-flap cherub sprites + critically damped spring flight
 *  - 3px sine-breeze strip rendering + quarter-res additive phosphor bloom
 *  - Zhang-Suen thinned script name writing with pen-lift hops & reveal mask
 *  - Live Web Audio API 68 bpm 8-bar D-major lullaby with reverb & chord-locked harp plucks
 */
(function () {
  "use strict";

  const params = new URLSearchParams(window.location.search);
  const IS_TOUCH = "ontouchstart" in window || (navigator.maxTouchPoints || 0) > 0;
  const IS_PHONE = window.innerWidth <= 700;
  const IS_EMBED = params.get("embed") === "1" || window.self !== window.top;

  const DEFAULT_NAME = params.get("name") !== null ? params.get("name") : "Aarzoo";
  const CUPID_COUNT = Math.max(4, Math.min(48, Number(params.get("cupids")) || (IS_PHONE ? 16 : 28)));
  const WEAVE_SECONDS = Math.max(4, Math.min(45, Number(params.get("seconds")) || 15));

  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

  function hash(n) {
    let x = ((n | 0) * 374761393 + 668265263) | 0;
    x = ((x ^ (x >>> 13)) * 1274126177) | 0;
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
  }

  // ---------- Hilbert Curve Index (equal-work spatial sorting) ----------
  function hilbertIndex(order, x, y) {
    let d = 0;
    let rx, ry;
    let n = 1 << order;
    for (let s = n >> 1; s > 0; s >>= 1) {
      rx = (x & s) > 0 ? 1 : 0;
      ry = (y & s) > 0 ? 1 : 0;
      d += s * s * ((3 * rx) ^ ry);
      if (ry === 0) {
        if (rx === 1) {
          x = s - 1 - x;
          y = s - 1 - y;
        }
        const t = x;
        x = y;
        y = t;
      }
    }
    return d;
  }

  // ---------- Default Demo Portrait (soft head & shoulders on cream backdrop) ----------
  function createDefaultPortrait() {
    const w = 460;
    const h = 540;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");

    // Plain light cream backdrop (perfect for the soft matte cut-out!)
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#f7f3ee");
    bg.addColorStop(1, "#ece6de");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.44;

    // Flowing wavy dark espresso-plum hair silhouette behind shoulders
    const hairBack = ctx.createRadialGradient(cx, cy - 30, 40, cx, cy + 50, 210);
    hairBack.addColorStop(0, "#24171b");
    hairBack.addColorStop(0.65, "#191114");
    hairBack.addColorStop(1, "#120c0f");
    ctx.fillStyle = hairBack;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 165);
    ctx.bezierCurveTo(cx + 128, cy - 160, cx + 152, cy - 15, cx + 144, cy + 165);
    ctx.bezierCurveTo(cx + 136, cy + 235, cx + 82, cy + 265, cx + 52, cy + 270);
    ctx.lineTo(cx - 52, cy + 270);
    ctx.bezierCurveTo(cx - 88, cy + 262, cx - 138, cy + 230, cx - 146, cy + 155);
    ctx.bezierCurveTo(cx - 154, cy - 20, cx - 128, cy - 160, cx, cy - 165);
    ctx.closePath();
    ctx.fill();

    // Soft flyaway hair wisps for soft matte demo
    ctx.strokeStyle = "rgba(38, 22, 26, 0.55)";
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 18; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const t = i / 18;
      ctx.beginPath();
      ctx.moveTo(cx + side * (112 + hash(i) * 20), cy - 80 + t * 210);
      ctx.quadraticCurveTo(
        cx + side * (145 + hash(i + 30) * 18),
        cy - 40 + t * 215,
        cx + side * (124 + hash(i + 60) * 28),
        cy + 12 + t * 215
      );
      ctx.stroke();
    }

    // Shoulders & soft rose-plum knit top
    const coat = ctx.createLinearGradient(cx - 140, h * 0.72, cx + 140, h);
    coat.addColorStop(0, "#3f2431");
    coat.addColorStop(0.45, "#6b3b4e");
    coat.addColorStop(0.8, "#4b2837");
    coat.addColorStop(1, "#2a1620");
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.ellipse(cx, h * 0.96, 178, 128, 0, Math.PI, 0, false);
    ctx.lineTo(cx + 178, h);
    ctx.lineTo(cx - 178, h);
    ctx.closePath();
    ctx.fill();

    // Neck
    const neck = ctx.createLinearGradient(cx - 32, 0, cx + 32, 0);
    neck.addColorStop(0, "#b8826e");
    neck.addColorStop(0.45, "#e2b29a");
    neck.addColorStop(1, "#a76f5c");
    ctx.fillStyle = neck;
    ctx.fillRect(cx - 30, cy + 88, 60, 108);

    // Subtle neck shadow under chin
    ctx.fillStyle = "rgba(92, 48, 38, 0.34)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 106, 36, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Face oval with warm painterly key-light
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy - 118);
    ctx.bezierCurveTo(cx + 86, cy - 116, cx + 92, cy + 18, cx + 64, cy + 80);
    ctx.bezierCurveTo(cx + 42, cy + 120, cx + 18, cy + 130, cx, cy + 130);
    ctx.bezierCurveTo(cx - 18, cy + 130, cx - 42, cy + 120, cx - 64, cy + 80);
    ctx.bezierCurveTo(cx - 92, cy + 18, cx - 86, cy - 116, cx, cy - 118);
    ctx.closePath();
    ctx.clip();

    const skin = ctx.createRadialGradient(cx + 22, cy - 22, 18, cx, cy + 8, 145);
    skin.addColorStop(0, "#f9e0cf");
    skin.addColorStop(0.48, "#e6baa0");
    skin.addColorStop(0.84, "#be876f");
    skin.addColorStop(1, "#8d5d4e");
    ctx.fillStyle = skin;
    ctx.fillRect(cx - 100, cy - 130, 200, 270);

    // Rosy cheek blush
    [-42, 42].forEach((ox) => {
      const blush = ctx.createRadialGradient(cx + ox, cy + 28, 2, cx + ox, cy + 28, 32);
      blush.addColorStop(0, "rgba(220, 118, 128, 0.34)");
      blush.addColorStop(1, "rgba(220, 118, 128, 0)");
      ctx.fillStyle = blush;
      ctx.beginPath();
      ctx.arc(cx + ox, cy + 28, 32, 0, Math.PI * 2);
      ctx.fill();
    });

    // Brows
    ctx.strokeStyle = "#2b1a1c";
    ctx.lineWidth = 4.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 56, cy - 24);
    ctx.quadraticCurveTo(cx - 34, cy - 35, cx - 14, cy - 25);
    ctx.moveTo(cx + 14, cy - 25);
    ctx.quadraticCurveTo(cx + 34, cy - 35, cx + 56, cy - 24);
    ctx.stroke();

    // Eyes (soft dark irises + glossy catchlights)
    [-34, 34].forEach((ox) => {
      ctx.fillStyle = "#faf6f3";
      ctx.beginPath();
      ctx.ellipse(cx + ox, cy - 3, 18, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2d1d1b";
      ctx.beginPath();
      ctx.arc(cx + ox, cy - 3, 7.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0e0a0b";
      ctx.beginPath();
      ctx.arc(cx + ox, cy - 3, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx + ox - 2.5, cy - 6, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1a0f11";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx + ox - 18, cy - 1);
      ctx.quadraticCurveTo(cx + ox, cy - 14, cx + ox + 19, cy - 1);
      ctx.stroke();
    });

    // Nose highlight & soft shadow
    ctx.fillStyle = "rgba(255, 240, 230, 0.5)";
    ctx.beginPath();
    ctx.ellipse(cx + 2, cy + 20, 4.5, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(130, 78, 66, 0.42)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(cx, cy + 40, 10, 0.25, Math.PI - 0.25);
    ctx.stroke();

    // Soft smiling lips
    const lipGrad = ctx.createLinearGradient(0, cy + 62, 0, cy + 88);
    lipGrad.addColorStop(0, "#be5c68");
    lipGrad.addColorStop(0.5, "#d46e78");
    lipGrad.addColorStop(1, "#9a3f4c");
    ctx.fillStyle = lipGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy + 72);
    ctx.quadraticCurveTo(cx - 10, cy + 60, cx, cy + 67);
    ctx.quadraticCurveTo(cx + 10, cy + 60, cx + 28, cy + 72);
    ctx.quadraticCurveTo(cx, cy + 90, cx - 28, cy + 72);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(88, 28, 38, 0.45)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - 25, cy + 72);
    ctx.quadraticCurveTo(cx, cy + 76, cx + 25, cy + 72);
    ctx.stroke();

    ctx.restore();

    // Hair bangs sweeping softly across forehead & silk highlights
    ctx.fillStyle = "#1b1215";
    ctx.beginPath();
    ctx.moveTo(cx - 94, cy - 28);
    ctx.bezierCurveTo(cx - 86, cy - 122, cx + 4, cy - 148, cx + 88, cy - 110);
    ctx.bezierCurveTo(cx + 42, cy - 96, cx - 18, cy - 102, cx - 94, cy - 28);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(182, 118, 126, 0.36)";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    for (let i = 0; i < 10; i++) {
      const side = i < 5 ? -1 : 1;
      const k = i % 5;
      ctx.beginPath();
      ctx.moveTo(cx + side * (16 + k * 14), cy - 118 + k * 10);
      ctx.quadraticCurveTo(
        cx + side * (86 + k * 10),
        cy - 40 + k * 28,
        cx + side * (96 + k * 6),
        cy + 115 + k * 12
      );
      ctx.stroke();
    }

    return c;
  }

  // ---------- Soft-Matte Cut-out (Edge Flood-Fill + BFS Nearest-Solid Unmix) ----------
  function buildCutout(sourceEl, maxDim = 460) {
    const sw = sourceEl.naturalWidth || sourceEl.videoWidth || sourceEl.width;
    const sh = sourceEl.naturalHeight || sourceEl.videoHeight || sourceEl.height;
    const scale = Math.min(1, maxDim / Math.max(sw, sh));
    const w = Math.max(48, Math.round(sw * scale));
    const h = Math.max(48, Math.round(sh * scale));

    const off = document.createElement("canvas");
    off.width = w;
    off.height = h;
    const ctx = off.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(sourceEl, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    const N = w * h;

    // 1. Estimate background colour B from top & upper-side border pixels (median)
    const rs = [], gs = [], bs = [];
    for (let x = 0; x < w; x += 2) {
      const i = x * 4;
      rs.push(data[i]); gs.push(data[i + 1]); bs.push(data[i + 2]);
    }
    const sideEnd = Math.floor(h * 0.65);
    for (let y = 0; y < sideEnd; y += 2) {
      let i = (y * w) * 4;
      rs.push(data[i]); gs.push(data[i + 1]); bs.push(data[i + 2]);
      i = (y * w + (w - 1)) * 4;
      rs.push(data[i]); gs.push(data[i + 1]); bs.push(data[i + 2]);
    }
    const med = (arr) => { arr.sort((a, b) => a - b); return arr[arr.length >> 1] || 240; };
    const Br = med(rs), Bg = med(gs), Bb = med(bs);

    // Check uniformity of border to avoid cutting out busy scenes
    let matchCount = 0;
    for (let i = 0; i < rs.length; i++) {
      if (Math.hypot(rs[i] - Br, gs[i] - Bg, bs[i] - Bb) < 58) matchCount++;
    }
    const plainBg = matchCount / Math.max(1, rs.length) > 0.42;

    const alpha = new Float32Array(N);
    const unR = new Float32Array(N);
    const unG = new Float32Array(N);
    const unB = new Float32Array(N);
    for (let p = 0; p < N; p++) {
      const i = p * 4;
      unR[p] = data[i];
      unG[p] = data[i + 1];
      unB[p] = data[i + 2];
      alpha[p] = data[i + 3] / 255;
    }

    if (plainBg) {
      // 2. Flood-fill background from edges (protects interior teeth, eyes & skin!)
      const bgMask = new Uint8Array(N);
      const q = new Int32Array(N);
      let head = 0, tail = 0;
      const bgTol = 64;

      const trySeed = (x, y) => {
        const p = y * w + x;
        if (bgMask[p]) return;
        const i = p * 4;
        const d = Math.hypot(data[i] - Br, data[i + 1] - Bg, data[i + 2] - Bb);
        if (d < bgTol || data[i + 3] < 40) {
          bgMask[p] = 1;
          q[tail++] = p;
        }
      };
      for (let x = 0; x < w; x++) { trySeed(x, 0); }
      for (let y = 0; y < Math.floor(h * 0.92); y++) { trySeed(0, y); trySeed(w - 1, y); }

      while (head < tail) {
        const p = q[head++];
        const x = p % w;
        const y = (p / w) | 0;
        const neigh = [
          x > 0 ? p - 1 : -1,
          x < w - 1 ? p + 1 : -1,
          y > 0 ? p - w : -1,
          y < h - 1 ? p + w : -1,
        ];
        for (let k = 0; k < 4; k++) {
          const np = neigh[k];
          if (np < 0 || bgMask[np]) continue;
          const i = np * 4;
          const d = Math.hypot(data[i] - Br, data[i + 1] - Bg, data[i + 2] - Bb);
          if (d < bgTol || data[i + 3] < 40) {
            bgMask[np] = 1;
            q[tail++] = np;
          }
        }
      }

      // 3. Distance from background mask defines narrow soft matte band (~6px)
      const distBg = new Int16Array(N).fill(999);
      head = 0; tail = 0;
      for (let p = 0; p < N; p++) {
        if (bgMask[p]) {
          distBg[p] = 0;
          q[tail++] = p;
        }
      }
      const bandRad = 6;
      while (head < tail) {
        const p = q[head++];
        const nd = distBg[p] + 1;
        if (nd > bandRad + 1) continue;
        const x = p % w;
        const y = (p / w) | 0;
        if (x > 0 && distBg[p - 1] > nd) { distBg[p - 1] = nd; q[tail++] = p - 1; }
        if (x < w - 1 && distBg[p + 1] > nd) { distBg[p + 1] = nd; q[tail++] = p + 1; }
        if (y > 0 && distBg[p - w] > nd) { distBg[p - w] = nd; q[tail++] = p - w; }
        if (y < h - 1 && distBg[p + w] > nd) { distBg[p + w] = nd; q[tail++] = p + w; }
      }

      // 4. Identify "solid" foreground pixels (beyond band OR distance > 230 from B)
      const solidIdx = new Int32Array(N).fill(-1);
      head = 0; tail = 0;
      for (let p = 0; p < N; p++) {
        const i = p * 4;
        const dB = Math.hypot(data[i] - Br, data[i + 1] - Bg, data[i + 2] - Bb);
        if (!bgMask[p] && (distBg[p] > bandRad || dB > 230)) {
          solidIdx[p] = p;
          q[tail++] = p;
        }
      }

      // Spread nearest solid foreground pixel F outwards by BFS across the band
      while (head < tail) {
        const p = q[head++];
        const src = solidIdx[p];
        const x = p % w;
        const y = (p / w) | 0;
        if (x > 0 && solidIdx[p - 1] < 0 && distBg[p - 1] <= bandRad + 1) { solidIdx[p - 1] = src; q[tail++] = p - 1; }
        if (x < w - 1 && solidIdx[p + 1] < 0 && distBg[p + 1] <= bandRad + 1) { solidIdx[p + 1] = src; q[tail++] = p + 1; }
        if (y > 0 && solidIdx[p - w] < 0 && distBg[p - w] <= bandRad + 1) { solidIdx[p - w] = src; q[tail++] = p - w; }
        if (y < h - 1 && solidIdx[p + w] < 0 && distBg[p + w] <= bandRad + 1) { solidIdx[p + w] = src; q[tail++] = p + w; }
      }

      // 5. Soft matte alpha & colour unmixing: alpha = dot(C - B, F - B) / |F - B|^2
      for (let p = 0; p < N; p++) {
        const i = p * 4;
        if (data[i + 3] < 20) { alpha[p] = 0; continue; }
        if (solidIdx[p] === p) { alpha[p] = 1; continue; }
        if (bgMask[p] && distBg[p] === 0 && solidIdx[p] < 0) { alpha[p] = 0; continue; }

        const sp = solidIdx[p];
        if (sp >= 0) {
          const si = sp * 4;
          const Fr = data[si], Fg = data[si + 1], Fb = data[si + 2];
          const dr = data[i] - Br, dg = data[i + 1] - Bg, db = data[i + 2] - Bb;
          const fr = Fr - Br, fg = Fg - Bg, fb = Fb - Bb;
          const denom = fr * fr + fg * fg + fb * fb;
          let a = denom > 400 ? (dr * fr + dg * fg + db * fb) / denom : (bgMask[p] ? 0 : 1);
          a = clamp(a, 0, 1);
          if (bgMask[p] && a < 0.14) a = 0;
          alpha[p] = a;
          if (a > 0.08 && a < 0.99) {
            unR[p] = clamp(Br + dr / a, 0, 255);
            unG[p] = clamp(Bg + dg / a, 0, 255);
            unB[p] = clamp(Bb + db / a, 0, 255);
          }
        } else {
          alpha[p] = bgMask[p] ? 0 : 1;
        }
      }
    }

    // 6. Gentle border fades: ONLY bottom 11% and cut-off sides last 15%
    for (let y = 0; y < h; y++) {
      const ny = y / (h - 1);
      const botFade = ny > 0.89 ? clamp((1 - ny) / 0.11, 0, 1) : 1;
      for (let x = 0; x < w; x++) {
        const nx = x / (w - 1);
        const sideFade =
          nx < 0.15 ? clamp(nx / 0.15, 0, 1) : nx > 0.85 ? clamp((1 - nx) / 0.15, 0, 1) : 1;
        const p = y * w + x;
        alpha[p] *= botFade * (plainBg ? 1 - (1 - sideFade) * 0.65 : sideFade);
      }
    }

    // Tight bounding box of visible portrait so it centres cleanly above the name
    let minX = w, minY = h, maxX = 0, maxY = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (alpha[y * w + x] > 0.18) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX <= minX || maxY <= minY) {
      minX = 0; minY = 0; maxX = w - 1; maxY = h - 1;
    }

    return { w, h, r: unR, g: unG, b: unB, a: alpha, bbox: { minX, minY, maxX, maxY } };
  }

  // ---------- Smoothed Structure Tensor + 3-Pass Flow Threads ----------
  function computeFlowField(cut) {
    const { w, h, r, g, b } = cut;
    const N = w * h;
    const lum = new Float32Array(N);
    for (let p = 0; p < N; p++) {
      lum[p] = (0.299 * r[p] + 0.587 * g[p] + 0.114 * b[p]) / 255;
    }

    const jxx = new Float32Array(N);
    const jxy = new Float32Array(N);
    const jyy = new Float32Array(N);
    const mag = new Float32Array(N);

    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const p = y * w + x;
        const gx =
          -lum[p - w - 1] + lum[p - w + 1] -
          2 * lum[p - 1] + 2 * lum[p + 1] -
          lum[p + w - 1] + lum[p + w + 1];
        const gy =
          -lum[p - w - 1] - 2 * lum[p - w] - lum[p - w + 1] +
          lum[p + w - 1] + 2 * lum[p + w] + lum[p + w + 1];
        jxx[p] = gx * gx;
        jxy[p] = gx * gy;
        jyy[p] = gy * gy;
        mag[p] = Math.hypot(gx, gy);
      }
    }

    // Two fast separable box blurs smooth the structure tensor cleanly
    const blur = (src, rad) => {
      const tmp = new Float32Array(N);
      const out = new Float32Array(N);
      for (let y = 0; y < h; y++) {
        let sum = 0, cnt = 0;
        for (let x = 0; x < Math.min(w, rad); x++) { sum += src[y * w + x]; cnt++; }
        for (let x = 0; x < w; x++) {
          if (x + rad < w) { sum += src[y * w + x + rad]; cnt++; }
          if (x - rad - 1 >= 0) { sum -= src[y * w + x - rad - 1]; cnt--; }
          tmp[y * w + x] = sum / Math.max(1, cnt);
        }
      }
      for (let x = 0; x < w; x++) {
        let sum = 0, cnt = 0;
        for (let y = 0; y < Math.min(h, rad); y++) { sum += tmp[y * w + x]; cnt++; }
        for (let y = 0; y < h; y++) {
          if (y + rad < h) { sum += tmp[(y + rad) * w + x]; cnt++; }
          if (y - rad - 1 >= 0) { sum -= tmp[(y - rad - 1) * w + x]; cnt--; }
          out[y * w + x] = sum / Math.max(1, cnt);
        }
      }
      return out;
    };

    const sxx = blur(blur(jxx, 3), 2);
    const sxy = blur(blur(jxy, 3), 2);
    const syy = blur(blur(jyy, 3), 2);

    const tx = new Float32Array(N);
    const ty = new Float32Array(N);
    for (let p = 0; p < N; p++) {
      // Tangent runs ACROSS the gradient (along edges, hair, lips, eyes)
      const angle = 0.5 * Math.atan2(2 * sxy[p], sxx[p] - syy[p]) + Math.PI * 0.5;
      tx[p] = Math.cos(angle);
      ty[p] = Math.sin(angle);
    }

    // Threshold for top 24% strongest edges (for Pass 3 fine detail strings)
    const sample = [];
    for (let p = 0; p < N; p += 7) {
      if (cut.a[p] > 0.25) sample.push(mag[p]);
    }
    sample.sort((a, b) => a - b);
    const edgeThresh = sample.length ? sample[Math.floor(sample.length * 0.76)] : 0.22;

    return { tx, ty, mag, edgeThresh };
  }

  function warmThreadColor(r, g, b, seed) {
    // Boost richness slightly
    const avg = (r + g + b) / 3;
    let nr = avg + (r - avg) * 1.18;
    let ng = avg + (g - avg) * 1.18;
    let nb = avg + (b - avg) * 1.18;

    const lum = (0.299 * nr + 0.587 * ng + 0.114 * nb) / 255;
    // Darkest hair & clothes lean gently toward plum, wine, rose, copper & chestnut (never sky-blue!)
    if (lum < 0.28) {
      const w = (0.28 - lum) / 0.28;
      const tints = [
        [72, 34, 52],  // plum
        [84, 30, 44],  // wine
        [96, 46, 56],  // rose
        [98, 56, 38],  // copper
        [76, 44, 34],  // chestnut
      ];
      const tint = tints[Math.floor(hash(seed * 13.7) * tints.length)];
      nr = lerp(nr, tint[0], w * 0.42);
      ng = lerp(ng, tint[1], w * 0.42);
      nb = lerp(nb, tint[2], w * 0.42);
    }
    // One in eight threads gets a silky highlight lift
    if (hash(seed * 7.3) < 0.125) {
      nr = lerp(nr, 255, 0.22);
      ng = lerp(ng, 232, 0.18);
      nb = lerp(nb, 240, 0.2);
    }
    return `rgb(${clamp(Math.round(nr), 0, 255)},${clamp(Math.round(ng), 0, 255)},${clamp(Math.round(nb), 0, 255)})`;
  }

  function generateThreads(cut, rect) {
    const flow = computeFlowField(cut);
    const { w, h, r, g, b, a, bbox } = cut;
    const bw = Math.max(1, bbox.maxX - bbox.minX);
    const bh = Math.max(1, bbox.maxY - bbox.minY);

    const sx = rect.w / bw;
    const sy = rect.h / bh;
    const scale = Math.min(sx, sy);
    const offX = rect.x + (rect.w - bw * scale) * 0.5 - bbox.minX * scale;
    const offY = rect.y + (rect.h - bh * scale) * 0.5 - bbox.minY * scale;

    const toCut = (px, py) => [(px - offX) / scale, (py - offY) / scale];
    const toScr = (cx, cy) => [cx * scale + offX, cy * scale + offY];

    const trace = (seedX, seedY, maxSteps, stepPx, colorLimit) => {
      const [cx0, cy0] = toCut(seedX, seedY);
      const ix0 = Math.round(cx0), iy0 = Math.round(cy0);
      if (ix0 < 1 || ix0 >= w - 1 || iy0 < 1 || iy0 >= h - 1) return null;
      const p0 = iy0 * w + ix0;
      if (a[p0] < 0.08) return null;

      const r0 = r[p0], g0 = g[p0], b0 = b[p0];
      const pts = [];
      let sumR = 0, sumG = 0, sumB = 0, sumA = 0, cnt = 0;

      const march = (dir) => {
        const list = [];
        let cx = cx0, cy = cy0;
        let ptx = flow.tx[p0] * dir;
        let pty = flow.ty[p0] * dir;
        for (let s = 0; s < maxSteps; s++) {
          const ix = Math.round(cx), iy = Math.round(cy);
          if (ix < 1 || ix >= w - 1 || iy < 1 || iy >= h - 1) break;
          const p = iy * w + ix;
          if (a[p] < 0.06) break;
          const dc = Math.hypot(r[p] - r0, g[p] - g0, b[p] - b0);
          if (s > 1 && dc > colorLimit) break;

          let fx = flow.tx[p], fy = flow.ty[p];
          if (fx * ptx + fy * pty < 0) { fx = -fx; fy = -fy; }
          ptx = fx; pty = fy;

          const [sxPt, syPt] = toScr(cx, cy);
          list.push(sxPt, syPt);
          sumR += r[p]; sumG += g[p]; sumB += b[p]; sumA += a[p]; cnt++;
          cx += fx * (stepPx / scale);
          cy += fy * (stepPx / scale);
        }
        return list;
      };

      const back = march(-1);
      const fwd = march(1);
      for (let i = back.length - 2; i >= 2; i -= 2) pts.push(back[i], back[i + 1]);
      for (let i = 0; i < fwd.length; i += 2) pts.push(fwd[i], fwd[i + 1]);
      if (pts.length < 4 || cnt < 2) return null;

      return {
        pts,
        len: pts.length / 2,
        r: sumR / cnt,
        g: sumG / cnt,
        b: sumB / cnt,
        a: clamp(sumA / cnt, 0.12, 1),
        mx: pts[((pts.length / 4) | 0) * 2],
        my: pts[((pts.length / 4) | 0) * 2 + 1],
      };
    };

    const all = [];
    let seed = 1;
    // Scale spacing gently on tiny phone screens so density stays rich without lag
    const spMul = rect.w < 360 ? 1.18 : 1;

    const runPass = (spacing, width, baseAlpha, maxSteps, colorLimit, edgeOnly, passId) => {
      const sp = spacing * spMul;
      for (let y = rect.y; y <= rect.y + rect.h; y += sp) {
        for (let x = rect.x; x <= rect.x + rect.w; x += sp) {
          seed++;
          const jx = x + (hash(seed * 3.1) - 0.5) * sp * 0.85;
          const jy = y + (hash(seed * 5.7) - 0.5) * sp * 0.85;
          if (edgeOnly) {
            const [cx, cy] = toCut(jx, jy);
            const ix = Math.round(cx), iy = Math.round(cy);
            if (ix < 1 || ix >= w - 1 || iy < 1 || iy >= h - 1) continue;
            if (flow.mag[iy * w + ix] < flow.edgeThresh) continue;
          }
          const t = trace(jx, jy, maxSteps, 2.2, colorLimit);
          if (!t) continue;
          t.width = width * (edgeOnly ? 0.88 + hash(seed) * 0.3 : 1);
          t.alpha = clamp(baseAlpha * Math.pow(t.a, 0.85), 0.1, 0.96);
          t.color = warmThreadColor(t.r, t.g, t.b, seed);
          t.pass = passId;
          all.push(t);
        }
      }
    };

    // Pass 1: Thick soft underlay (covers every gap!)
    runPass(5.5, 6.5, 0.9, 10, 62, false, 0);
    // Pass 2: Main weave of fine strings
    runPass(3.6, 1.5, 0.94, 15, 42, false, 1);
    // Pass 3: Very fine short threads on strongest 24% of edges (eyes, brows, lips, hair)
    runPass(3.2, 1.0, 0.96, 8, 30, true, 2);

    // Sort along Hilbert curve inside each pass so cupids never fly far across the face!
    const gridN = 64;
    for (const t of all) {
      const gx = clamp(Math.floor(((t.mx - rect.x) / Math.max(1, rect.w)) * (gridN - 1)), 0, gridN - 1);
      const gy = clamp(Math.floor(((t.my - rect.y) / Math.max(1, rect.h)) * (gridN - 1)), 0, gridN - 1);
      t.hKey = hilbertIndex(6, gx, gy);
    }
    all.sort((u, v) => (u.pass !== v.pass ? u.pass - v.pass : u.hKey - v.hKey));

    return { threads: all, rect };
  }

  // ---------- Pre-Rendered Tiny Pink Cupid Sprites (24 Flap Frames) ----------
  function buildCupidSprites() {
    const frames = [];
    const size = 76;
    const cx = size * 0.5;
    const cy = size * 0.54;

    for (let f = 0; f < 24; f++) {
      const flap = Math.sin((f / 24) * Math.PI * 2);
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const ctx = c.getContext("2d");

      // Soft pink halo glow behind cherub
      const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34);
      halo.addColorStop(0, "rgba(255, 162, 206, 0.45)");
      halo.addColorStop(0.55, "rgba(244, 114, 182, 0.14)");
      halo.addColorStop(1, "rgba(244, 114, 182, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, 34, 0, Math.PI * 2);
      ctx.fill();

      // Small feathered wings (flapping smoothly)
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.translate(cx + side * 7, cy - 2);
        ctx.rotate(side * (-0.38 + flap * 0.58));
        ctx.fillStyle = "rgba(255, 245, 250, 0.94)";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(side * 16, -16, side * 24, -6);
        ctx.quadraticCurveTo(side * 16, 4, side * 12, 8);
        ctx.quadraticCurveTo(side * 6, 8, 0, 5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(244, 175, 208, 0.65)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      });

      // Chubby pink cherub body
      const bodyGrad = ctx.createRadialGradient(cx - 2, cy + 4, 2, cx, cy + 6, 12);
      bodyGrad.addColorStop(0, "#ffd4e5");
      bodyGrad.addColorStop(1, "#f29ab8");
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 6, 8.5, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Lilac sash across body
      ctx.strokeStyle = "#c4b5fd";
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy + 1);
      ctx.lineTo(cx + 6, cy + 11);
      ctx.stroke();

      // Big round baby head (pink skin so cupids stand out from any face!)
      const headGrad = ctx.createRadialGradient(cx - 3, cy - 11, 2, cx, cy - 8, 13);
      headGrad.addColorStop(0, "#ffe4ee");
      headGrad.addColorStop(0.75, "#f7aac4");
      headGrad.addColorStop(1, "#df82a4");
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.arc(cx, cy - 8, 11.2, 0, Math.PI * 2);
      ctx.fill();

      // Golden curls
      ctx.fillStyle = "#f9d072";
      [[-7, -16, 4.2], [-2, -19, 4.6], [4, -18, 4.4], [8, -14, 3.8], [0, -15.5, 3.8]].forEach(([ox, oy, rad]) => {
        ctx.beginPath();
        ctx.arc(cx + ox, cy + oy, rad, 0, Math.PI * 2);
        ctx.fill();
      });

      // Rosy cheeks
      ctx.fillStyle = "rgba(255, 86, 138, 0.45)";
      ctx.beginPath();
      ctx.ellipse(cx - 5.5, cy - 5.5, 2.8, 1.8, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 5.5, cy - 5.5, 2.8, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Big sparkly eyes
      [-3.7, 3.7].forEach((ox) => {
        ctx.fillStyle = "#2b1620";
        ctx.beginPath();
        ctx.arc(cx + ox, cy - 8.5, 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(cx + ox - 0.7, cy - 9.2, 0.85, 0, Math.PI * 2);
        ctx.fill();
      });

      // Tiny sweet smile
      ctx.strokeStyle = "#7a2c48";
      ctx.lineWidth = 1.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(cx, cy - 5.2, 2.4, 0.25, Math.PI - 0.25);
      ctx.stroke();

      // Golden needle + pink heart at tip (points to bottom-right!)
      ctx.strokeStyle = "#fde68a";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx + 5, cy + 4);
      ctx.lineTo(cx + 22, cy + 16);
      ctx.stroke();

      // Heart tip at needle point
      ctx.save();
      ctx.translate(cx + 23, cy + 17);
      ctx.rotate(0.55);
      ctx.fillStyle = "#ff6ca8";
      ctx.beginPath();
      ctx.moveTo(0, 2.5);
      ctx.bezierCurveTo(-4, -1, -4, -4, -1.5, -4);
      ctx.bezierCurveTo(-0.3, -4, 0, -2.5, 0, -2.2);
      ctx.bezierCurveTo(0, -2.5, 0.3, -4, 1.5, -4);
      ctx.bezierCurveTo(4, -4, 4, -1, 0, 2.5);
      ctx.fill();
      ctx.restore();

      frames.push(c);
    }
    return frames;
  }

  // ---------- Soft Puffy Cloud Bank Sprite (zero flat/blocky edges!) ----------
  function buildCloudSprite(w, h, seed, tint) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    const puffs = 14;
    for (let i = 0; i < puffs; i++) {
      const px = w * (0.22 + hash(seed + i * 3.1) * 0.56);
      const py = h * (0.38 + hash(seed + i * 7.3) * 0.26);
      const rad = Math.min(w * 0.22, h * 0.42) * (0.55 + hash(seed + i * 11.7) * 0.55);
      // Keep every puff strictly inside the sprite bounds so edges never clip flat!
      const safeX = clamp(px, rad + 2, w - rad - 2);
      const safeY = clamp(py, rad + 2, h - rad - 2);
      const g = ctx.createRadialGradient(safeX, safeY - rad * 0.22, rad * 0.08, safeX, safeY, rad);
      g.addColorStop(0, tint[0]);
      g.addColorStop(0.55, tint[1]);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(safeX, safeY, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    return c;
  }

  // ---------- Zhang-Suen Thinning → Ordered Script Name Strokes ----------
  function buildNameStrokes(name, box) {
    const text = String(name || "").trim();
    if (!text) return null;

    // Render high-res glowing script canvas
    const off = document.createElement("canvas");
    off.width = Math.max(120, Math.ceil(box.w));
    off.height = Math.max(60, Math.ceil(box.h));
    const ctx = off.getContext("2d");

    let fontSize = Math.round(off.height * 0.72);
    const fontFamily = '"Great Vibes", "Cormorant Garamond", "Brush Script MT", Georgia, cursive';
    ctx.font = `italic 600 ${fontSize}px ${fontFamily}`;
    let tw = ctx.measureText(text).width;
    if (tw > off.width * 0.88) {
      fontSize = Math.max(20, Math.floor(fontSize * ((off.width * 0.88) / Math.max(1, tw))));
      ctx.font = `italic 600 ${fontSize}px ${fontFamily}`;
    }

    const grad = ctx.createLinearGradient(off.width * 0.14, 0, off.width * 0.86, off.height);
    grad.addColorStop(0, "#ff99ca");
    grad.addColorStop(0.45, "#ffe09a");
    grad.addColorStop(0.75, "#e0b3ff");
    grad.addColorStop(1, "#ff8fb8");

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // Subtle fine thread outline + glow
    ctx.save();
    ctx.shadowColor = "rgba(255, 148, 206, 0.9)";
    ctx.shadowBlur = Math.max(10, fontSize * 0.28);
    ctx.fillStyle = grad;
    ctx.fillText(text, off.width * 0.5, off.height * 0.52);
    ctx.restore();
    ctx.strokeStyle = "rgba(255, 240, 210, 0.65)";
    ctx.lineWidth = 1.1;
    ctx.strokeText(text, off.width * 0.5, off.height * 0.52);

    // Downsample to binary mask for fast Zhang-Suen thinning
    const mScale = Math.min(1, 240 / off.width);
    const mw = Math.max(32, Math.round(off.width * mScale));
    const mh = Math.max(18, Math.round(off.height * mScale));
    const mCanvas = document.createElement("canvas");
    mCanvas.width = mw;
    mCanvas.height = mh;
    const mCtx = mCanvas.getContext("2d", { willReadFrequently: true });
    mCtx.drawImage(off, 0, 0, mw, mh);
    const md = mCtx.getImageData(0, 0, mw, mh).data;

    const img = new Uint8Array(mw * mh);
    for (let p = 0; p < mw * mh; p++) {
      img[p] = md[p * 4 + 3] > 60 ? 1 : 0;
    }

    // Zhang-Suen skeleton thinning (capped iterations for snappy load)
    const del = [];
    for (let iter = 0; iter < 22; iter++) {
      let changed = false;
      for (let pass = 0; pass < 2; pass++) {
        del.length = 0;
        for (let y = 1; y < mh - 1; y++) {
          for (let x = 1; x < mw - 1; x++) {
            const p = y * mw + x;
            if (!img[p]) continue;
            const p2 = img[p - mw];
            const p3 = img[p - mw + 1];
            const p4 = img[p + 1];
            const p5 = img[p + mw + 1];
            const p6 = img[p + mw];
            const p7 = img[p + mw - 1];
            const p8 = img[p - 1];
            const p9 = img[p - mw - 1];
            const B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
            if (B < 2 || B > 6) continue;
            const A =
              (p2 === 0 && p3 === 1) + (p3 === 0 && p4 === 1) +
              (p4 === 0 && p5 === 1) + (p5 === 0 && p6 === 1) +
              (p6 === 0 && p7 === 1) + (p7 === 0 && p8 === 1) +
              (p8 === 0 && p9 === 1) + (p9 === 0 && p2 === 1);
            if (A !== 1) continue;
            if (pass === 0) {
              if (p2 * p4 * p6 === 0 && p4 * p6 * p8 === 0) del.push(p);
            } else {
              if (p2 * p4 * p8 === 0 && p2 * p6 * p8 === 0) del.push(p);
            }
          }
        }
        if (del.length) {
          changed = true;
          for (let i = 0; i < del.length; i++) img[del[i]] = 0;
        }
      }
      if (!changed) break;
    }

    // Trace connected strokes (splitting at junctions where deg > 2)
    const dirs = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
    const used = new Uint8Array(mw * mh);
    const strokes = [];

    const neighbors = (p) => {
      const x = p % mw, y = (p / mw) | 0;
      const out = [];
      for (const [dx, dy] of dirs) {
        const nx = x + dx, ny = y + dy;
        if (nx > 0 && nx < mw - 1 && ny > 0 && ny < mh - 1) {
          const np = ny * mw + nx;
          if (img[np]) out.push(np);
        }
      }
      return out;
    };

    const traceFrom = (startP) => {
      const pts = [];
      let cur = startP;
      while (cur >= 0) {
        used[cur] = 1;
        pts.push([(cur % mw) / mScale, ((cur / mw) | 0) / mScale]);
        const ns = neighbors(cur).filter((np) => !used[np]);
        if (ns.length === 0) break;
        if (ns.length > 1) {
          cur = ns[0];
        } else {
          cur = ns[0];
        }
      }
      if (pts.length >= 2) strokes.push(pts);
    };

    // Start from endpoints left-to-right first
    for (let x = 1; x < mw - 1; x++) {
      for (let y = 1; y < mh - 1; y++) {
        const p = y * mw + x;
        if (img[p] && !used[p] && neighbors(p).length === 1) traceFrom(p);
      }
    }
    // Catch closed loops
    for (let x = 1; x < mw - 1; x++) {
      for (let y = 1; y < mh - 1; y++) {
        const p = y * mw + x;
        if (img[p] && !used[p]) traceFrom(p);
      }
    }

    // Order strokes strictly left-to-right
    strokes.sort((s1, s2) => s1[0][0] - s2[0][0]);

    // Flatten into pen path with pen-lift flags
    const path = [];
    let minX = off.width, maxX = 0;
    for (const s of strokes) {
      for (let i = 0; i < s.length; i++) {
        const [px, py] = s[i];
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        path.push({ x: box.x + px, y: box.y + py, lift: i === 0 });
      }
    }
    if (!path.length) {
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        path.push({ x: box.x + off.width * (0.15 + 0.7 * t), y: box.y + off.height * 0.52, lift: i === 0 });
      }
    }

    const reveal = document.createElement("canvas");
    reveal.width = off.width;
    reveal.height = off.height;
    const brushR = Math.max(14, fontSize * 0.42);
    return { sprite: off, reveal, revealCtx: reveal.getContext("2d"), path, box, brushR, fontSize };
  }

  // ---------- Web Audio API 68 bpm Dreamy D-Major Lullaby ----------
  class CupidMusic {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.reverb = null;
      this.enabled = false;
      this.userMuted = false;
      try { this.userMuted = localStorage.getItem("cupid-muted") === "1"; } catch (_e) {}
      this.timer = null;
      this.barIdx = 0;
      this.beatIdx = 0;
      // 8-bar dreamy D-major progression (Hz)
      this.chords = [
        [293.66, 369.99, 440.0, 554.37], // Dmaj7
        [246.94, 293.66, 369.99, 440.0], // Bm7
        [196.0, 246.94, 293.66, 369.99], // Gmaj7
        [220.0, 277.18, 329.63, 369.99], // A6
        [185.0, 220.0, 277.18, 329.63],  // F#m7
        [246.94, 293.66, 369.99, 493.88], // Bm7
        [164.81, 196.0, 246.94, 293.66], // Em7
        [220.0, 293.66, 329.63, 392.0],  // A9sus4
      ];
      this.melody = [
        [587.33, 659.25, 739.99, 659.25],
        [587.33, 554.37, 493.88, 554.37],
        [739.99, 659.25, 587.33, 493.88],
        [554.37, 659.25, 739.99, 880.0],
        [739.99, 659.25, 554.37, 493.88],
        [587.33, 659.25, 739.99, 659.25],
        [493.88, 587.33, 659.25, 587.33],
        [659.25, 554.37, 587.33, 440.0],
      ];
      this.lastPluckAt = 0;
    }

    initAudio() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.28;
      this.master.connect(this.ctx.destination);

      // Generated silky long convolution reverb
      const len = Math.floor(this.ctx.sampleRate * 2.6);
      const ir = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4);
        }
      }
      this.reverb = this.ctx.createConvolver();
      this.reverb.buffer = ir;
      const revGain = this.ctx.createGain();
      revGain.gain.value = 0.42;
      this.reverb.connect(revGain);
      revGain.connect(this.master);
    }

    start() {
      if (this.userMuted) return false;
      this.initAudio();
      if (!this.ctx) return false;
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      if (this.enabled) return true;
      this.enabled = true;
      const beatMs = (60 / 68) * 1000;
      const tick = () => {
        if (!this.enabled || !this.ctx) return;
        this.playStep(this.barIdx, this.beatIdx);
        this.beatIdx++;
        if (this.beatIdx >= 4) {
          this.beatIdx = 0;
          this.barIdx = (this.barIdx + 1) % this.chords.length;
        }
      };
      tick();
      this.timer = setInterval(tick, beatMs);
      return true;
    }

    toggle() {
      if (this.enabled) {
        this.enabled = false;
        this.userMuted = true;
        if (this.timer) { clearInterval(this.timer); this.timer = null; }
        try { localStorage.setItem("cupid-muted", "1"); } catch (_e) {}
        return false;
      }
      this.userMuted = false;
      try { localStorage.setItem("cupid-muted", "0"); } catch (_e) {}
      return this.start();
    }

    note(freq, type, startOffset, dur, gainPeak, wet = true) {
      if (!this.ctx || !this.enabled) return;
      const t = this.ctx.currentTime + startOffset;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gainPeak, t + Math.min(0.18, dur * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g);
      g.connect(this.master);
      if (wet && this.reverb) g.connect(this.reverb);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    }

    playStep(bar, beat) {
      const chord = this.chords[bar];
      const beatSec = 60 / 68;
      if (beat === 0) {
        // Warm detuned string pad + slow sine bass
        this.note(chord[0] * 0.5, "sine", 0, beatSec * 3.8, 0.22, false);
        chord.forEach((f, idx) => {
          this.note(f * 0.998, "triangle", idx * 0.04, beatSec * 3.9, 0.052, true);
          this.note(f * 1.003, "sine", idx * 0.04, beatSec * 3.9, 0.045, true);
        });
      }
      // Music-box arpeggio
      this.note(chord[beat % chord.length] * 2, "sine", 0, beatSec * 1.5, 0.075, true);
      // Soft bell melody
      const m = this.melody[bar][beat];
      if (m) this.note(m, "sine", 0.06, beatSec * 2.1, 0.06, true);
    }

    harpPluck() {
      if (!this.enabled || !this.ctx) return;
      const now = performance.now();
      if (now - this.lastPluckAt < 180) return;
      this.lastPluckAt = now;
      const chord = this.chords[this.barIdx];
      const f = chord[Math.floor(Math.random() * chord.length)] * (Math.random() > 0.45 ? 2 : 1);
      this.note(f, "sine", 0, 1.05, 0.055, true);
    }

    nameChime(progress) {
      if (!this.enabled || !this.ctx) return;
      const chord = this.chords[this.barIdx];
      const idx = Math.min(chord.length - 1, Math.floor(progress * chord.length));
      const f = chord[idx] * (progress > 0.6 ? 4 : 2);
      this.note(f, "sine", 0, 0.9, 0.06, true);
    }
  }

  // ---------- Main Cupid String Portrait Engine ----------
  const canvas = document.getElementById("cupidCanvas");
  const ctx = canvas.getContext("2d");
  const music = new CupidMusic();

  const btnUpload = document.getElementById("btnUpload");
  const btnName = document.getElementById("btnName");
  const btnReplay = document.getElementById("btnReplay");
  const btnSave = document.getElementById("btnSave");
  const btnSound = document.getElementById("btnSound");
  const musicHint = document.getElementById("musicHint");
  const fileInput = document.getElementById("cupidFile");
  const controls = document.getElementById("cupidControls");

  if (IS_EMBED) document.body.classList.add("is-embed");
  if (musicHint && IS_TOUCH) musicHint.textContent = "♪ Tap anywhere for music";

  let W = window.innerWidth;
  let H = window.innerHeight;
  let lastBuiltW = W;
  let lastBuiltH = H;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let sourceEl = createDefaultPortrait();
  let targetName = DEFAULT_NAME;
  let cutout = null;
  let threadData = null;
  let nameData = null;
  let cupidSprites = buildCupidSprites();

  // Offscreen bake + quarter-res glow buffer
  const bakeCanvas = document.createElement("canvas");
  const bakeCtx = bakeCanvas.getContext("2d");
  const glowCanvas = document.createElement("canvas");
  const glowCtx = glowCanvas.getContext("2d");

  // Pre-rendered clouds
  let skyClouds = [];
  let bankClouds = [];
  let stars = [];
  let glitter = [];
  let hearts = [];
  let sparkles = [];
  let cupids = [];

  // Phase: "weaving" | "wow" | "writing" | "hold" | "fade"
  let phase = "weaving";
  let phaseTime = 0;
  let weaveElapsed = 0;
  let lastGlowBake = 0;
  let lastFrameAt = performance.now();
  let idleTimer = null;
  let hideCupidsForExport = false;
  let nameLastChime = -1;

  function resizeCanvases(force = false) {
    const nw = window.innerWidth;
    const nh = window.innerHeight;
    // Ignore minor mobile toolbar-only height shifts so we never rebuild mid-show!
    if (!force && Math.abs(nw - lastBuiltW) < 4 && Math.abs(nh - lastBuiltH) < 130) return;
    W = nw; H = nh;
    lastBuiltW = nw; lastBuiltH = nh;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(2, Math.floor(W * dpr));
    canvas.height = Math.max(2, Math.floor(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    bakeCanvas.width = Math.max(2, Math.ceil(W));
    bakeCanvas.height = Math.max(2, Math.ceil(H));
    glowCanvas.width = Math.max(16, Math.ceil(W * 0.25));
    glowCanvas.height = Math.max(16, Math.ceil(H * 0.25));

    seedSky();
    rebuildShow();
  }

  function seedSky() {
    const starCount = Math.min(340, Math.max(140, Math.round((W * H) / 4200)));
    stars = Array.from({ length: starCount }, (_, i) => ({
      x: hash(i * 1.3 + 2) * W,
      y: hash(i * 2.7 + 5) * H * 0.88,
      r: 0.45 + hash(i * 4.1) * 1.45,
      tw: hash(i * 6.3) * Math.PI * 2,
      sp: 1.1 + hash(i * 8.1) * 2.3,
      sparkle: i % 11 === 0,
    }));

    glitter = Array.from({ length: 46 }, (_, i) => ({
      x: hash(i * 11 + 3) * W,
      y: hash(i * 13 + 7) * H,
      vy: 14 + hash(i * 17) * 26,
      r: 1.0 + hash(i * 19) * 1.8,
      gold: i % 2 === 0,
      ph: hash(i * 23) * Math.PI * 2,
    }));

    skyClouds = [
      { sp: buildCloudSprite(320, 120, 11, ["rgba(115, 112, 168, 0.20)", "rgba(70, 56, 118, 0.08)"]), x: W * 0.1, y: H * 0.14, v: 6 },
      { sp: buildCloudSprite(380, 130, 29, ["rgba(148, 96, 152, 0.15)", "rgba(72, 46, 108, 0.06)"]), x: W * 0.62, y: H * 0.26, v: -4.5 },
      { sp: buildCloudSprite(290, 110, 47, ["rgba(96, 126, 182, 0.14)", "rgba(52, 62, 116, 0.05)"]), x: W * 0.35, y: H * 0.44, v: 3.5 },
    ];

    bankClouds = [];
    const bankCount = Math.max(5, Math.ceil(W / 240) + 2);
    for (let i = 0; i < bankCount; i++) {
      const cw = 300 + hash(i * 31) * 120;
      const ch = 160 + hash(i * 37) * 45;
      bankClouds.push({
        sp: buildCloudSprite(Math.round(cw), Math.round(ch), 100 + i * 19, [
          "rgba(104, 86, 136, 0.46)",
          "rgba(58, 42, 86, 0.26)",
        ]),
        x: (i / bankCount) * (W + 260) - 180,
        y: H - ch * 0.68,
        v: (i % 2 === 0 ? 1 : -1) * (2.5 + hash(i * 41) * 3.5),
      });
    }
  }

  function computeLayoutRects() {
    const hasName = Boolean(String(targetName || "").trim());
    const nameH = hasName ? Math.round(clamp(H * 0.13, 58, 120)) : 0;
    const cloudPad = Math.round(clamp(H * 0.09, 44, 86));
    const availH = H - nameH - cloudPad - 26;
    const aspect = cutout ? (cutout.bbox.maxX - cutout.bbox.minX) / Math.max(1, cutout.bbox.maxY - cutout.bbox.minY) : 0.78;
    const maxW = Math.min(W * 0.88, 560);
    const maxH = Math.min(availH * 0.94, 620);
    let pw = maxH * aspect;
    let ph = maxH;
    if (pw > maxW) { pw = maxW; ph = pw / Math.max(0.25, aspect); }
    const totalH = ph + (hasName ? nameH * 0.82 : 0);
    const py = Math.max(16, (H - cloudPad - totalH) * 0.5);
    const px = (W - pw) * 0.5;
    const nameBox = {
      x: Math.max(16, (W - Math.min(W * 0.92, 680)) * 0.5),
      y: py + ph - nameH * 0.08,
      w: Math.min(W * 0.92, 680),
      h: Math.max(60, nameH),
    };
    return { portraitRect: { x: px, y: py, w: pw, h: ph }, nameBox };
  }

  function rebuildShow() {
    cutout = buildCutout(sourceEl, 460);
    const { portraitRect, nameBox } = computeLayoutRects();
    threadData = generateThreads(cutout, portraitRect);
    nameData = String(targetName || "").trim() ? buildNameStrokes(targetName, nameBox) : null;
    resetShow();
  }

  function resetShow() {
    bakeCtx.clearRect(0, 0, bakeCanvas.width, bakeCanvas.height);
    glowCtx.clearRect(0, 0, glowCanvas.width, glowCanvas.height);
    sparkles = [];
    phase = "weaving";
    phaseTime = 0;
    weaveElapsed = 0;
    lastGlowBake = 0;
    nameLastChime = -1;

    const threads = threadData ? threadData.threads : [];
    const perCupid = Math.max(1, Math.ceil(threads.length / CUPID_COUNT));

    cupids = [];
    for (let i = 0; i < CUPID_COUNT; i++) {
      const startIdx = i * perCupid;
      const endIdx = Math.min(threads.length, startIdx + perCupid);
      const edge = i % 4;
      const sx = edge === 0 ? -60 : edge === 1 ? W + 60 : Math.random() * W;
      const sy = edge === 2 ? -60 : edge === 3 ? H + 60 : Math.random() * H * 0.8;
      cupids.push({
        id: i,
        x: sx, y: sy, vx: 0, vy: 0,
        tx: sx, ty: sy,
        facing: 1, targetFacing: 1, lean: 0,
        flap: hash(i * 17) * 24,
        startIdx, endIdx,
        curIdx: startIdx,
        curStep: 0,
        isWriter: i === 0,
        exitX: edge === 0 ? -120 : edge === 1 ? W + 120 : (i % 2 === 0 ? -120 : W + 120),
        exitY: -90 - hash(i * 23) * 80,
        active: startIdx < endIdx,
      });
    }
  }

  function drawThreadSegment(t, startPt, endPt) {
    if (endPt <= startPt) return;
    const pts = t.pts;
    bakeCtx.save();
    bakeCtx.lineCap = "round";
    bakeCtx.lineJoin = "round";
    bakeCtx.strokeStyle = t.color;
    bakeCtx.lineWidth = t.width;
    bakeCtx.globalAlpha = t.alpha;
    bakeCtx.beginPath();
    bakeCtx.moveTo(pts[startPt * 2], pts[startPt * 2 + 1]);
    for (let i = startPt + 1; i <= endPt; i++) {
      bakeCtx.lineTo(pts[i * 2], pts[i * 2 + 1]);
    }
    bakeCtx.stroke();
    bakeCtx.restore();
  }

  function finishAllThreadsNow() {
    if (!threadData || phase !== "weaving") return;
    const threads = threadData.threads;
    for (const c of cupids) {
      while (c.curIdx < c.endIdx) {
        const t = threads[c.curIdx];
        drawThreadSegment(t, Math.max(0, c.curStep), t.len - 1);
        c.curIdx++;
        c.curStep = 0;
      }
      c.active = false;
    }
    refreshGlowBuffer();
    enterWowPhase();
  }

  function enterWowPhase() {
    phase = "wow";
    phaseTime = 0;
    spawnSparkleShower(threadData.rect, 68);
  }

  function spawnSparkleShower(rect, count) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 28 + Math.random() * 115;
      sparkles.push({
        x: rect.x + Math.random() * rect.w,
        y: rect.y + Math.random() * rect.h * 0.9,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 22,
        life: 0,
        maxLife: 1.4 + Math.random() * 1.4,
        r: 1.6 + Math.random() * 2.8,
        gold: i % 2 === 0,
      });
    }
  }

  function spawnHearts(x, y, count = 12) {
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.1;
      const spd = 45 + Math.random() * 95;
      hearts.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 1.3 + Math.random() * 0.9,
        size: 7 + Math.random() * 9,
        color: i % 3 === 0 ? "#fde68a" : i % 2 === 0 ? "#ff82b8" : "#c084fc",
      });
    }
  }

  function refreshGlowBuffer() {
    glowCtx.clearRect(0, 0, glowCanvas.width, glowCanvas.height);
    glowCtx.drawImage(bakeCanvas, 0, 0, glowCanvas.width, glowCanvas.height);
  }

  function springStep(c, tx, ty, dt, omega = 6.2) {
    const steps = 3;
    const h = dt / steps;
    const k = omega * omega;
    const d = 2 * omega;
    for (let s = 0; s < steps; s++) {
      const ax = k * (tx - c.x) - d * c.vx;
      const ay = k * (ty - c.y) - d * c.vy;
      c.vx += ax * h;
      c.vy += ay * h;
      c.x += c.vx * h;
      c.y += c.vy * h;
    }
    if (Math.abs(c.vx) > 12) c.targetFacing = c.vx >= 0 ? 1 : -1;
    // Turn around smoothly over ~0.5 seconds instead of snapping!
    c.facing = lerp(c.facing, c.targetFacing, clamp(dt * 4.5, 0, 1));
    c.lean = lerp(c.lean, clamp(c.vx * 0.0016, -0.35, 0.35), clamp(dt * 5, 0, 1));
  }

  function drawSky(nowSec, dt) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#05040b");
    g.addColorStop(0.45, "#0d091d");
    g.addColorStop(0.82, "#1c1138");
    g.addColorStop(1, "#2b1647");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Faint blue & magenta nebular haze
    const h1 = ctx.createRadialGradient(W * 0.22, H * 0.28, 20, W * 0.22, H * 0.28, Math.max(W, H) * 0.48);
    h1.addColorStop(0, "rgba(56, 118, 224, 0.14)");
    h1.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = h1;
    ctx.fillRect(0, 0, W, H);

    const h2 = ctx.createRadialGradient(W * 0.78, H * 0.36, 20, W * 0.78, H * 0.36, Math.max(W, H) * 0.45);
    h2.addColorStop(0, "rgba(216, 78, 174, 0.13)");
    h2.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = h2;
    ctx.fillRect(0, 0, W, H);

    // Faint violet glow behind portrait
    if (threadData) {
      const r = threadData.rect;
      const pg = ctx.createRadialGradient(
        r.x + r.w * 0.5, r.y + r.h * 0.48, r.w * 0.1,
        r.x + r.w * 0.5, r.y + r.h * 0.48, Math.max(r.w, r.h) * 0.85
      );
      pg.addColorStop(0, "rgba(168, 102, 234, 0.22)");
      pg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = pg;
      ctx.fillRect(0, 0, W, H);
    }

    // Stars & 4-point twinkling sparkles
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const tw = 0.38 + 0.62 * (0.5 + 0.5 * Math.sin(nowSec * s.sp + s.tw));
      ctx.fillStyle = `rgba(255, 246, 255, ${tw.toFixed(2)})`;
      if (s.sparkle) {
        const len = s.r * 4.4 * tw;
        ctx.fillRect(s.x - len, s.y - 0.6, len * 2, 1.2);
        ctx.fillRect(s.x - 0.6, s.y - len, 1.2, len * 2);
      } else {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Dim moonlit drifting clouds
    for (const cl of skyClouds) {
      cl.x += cl.v * dt;
      if (cl.x > W + 40) cl.x = -cl.sp.width - 20;
      if (cl.x < -cl.sp.width - 40) cl.x = W + 20;
      ctx.drawImage(cl.sp, cl.x, cl.y);
    }

    // Rising gold & pink glitter
    for (const p of glitter) {
      p.y -= p.vy * dt;
      p.x += Math.sin(nowSec * 1.2 + p.ph) * 8 * dt;
      if (p.y < -8) { p.y = H + 8; p.x = Math.random() * W; }
      const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(nowSec * 3.1 + p.ph));
      ctx.fillStyle = p.gold
        ? `rgba(253, 224, 138, ${(tw * 0.55).toFixed(2)})`
        : `rgba(255, 162, 208, ${(tw * 0.55).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCloudBank(dt) {
    for (const cl of bankClouds) {
      cl.x += cl.v * dt;
      if (cl.x > W + 60) cl.x = -cl.sp.width + 40;
      if (cl.x < -cl.sp.width - 40) cl.x = W - 40;
      ctx.drawImage(cl.sp, cl.x, cl.y);
    }
  }

  function drawCupid(c) {
    const idx = Math.floor(c.flap) % cupidSprites.length;
    const sp = cupidSprites[idx];
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.lean);
    ctx.scale(c.facing >= 0 ? 1 : -1, 1);
    ctx.drawImage(sp, -sp.width * 0.5, -sp.height * 0.54);
    ctx.restore();
  }

  function drawPortraitWithBreeze(nowSec, opacity, bloomStrength) {
    if (!threadData) return;
    const r = threadData.rect;
    const y0 = Math.max(0, Math.floor(r.y - 12));
    const y1 = Math.min(H, Math.ceil(r.y + r.h + 12));
    ctx.save();
    ctx.globalAlpha = opacity;
    // Draw baked portrait in 3px horizontal strips with gentle sideways sine breeze!
    for (let y = y0; y < y1; y += 3) {
      const sh = Math.min(3, y1 - y);
      const sway = Math.sin(nowSec * 1.45 + y * 0.022) * 1.65;
      ctx.drawImage(bakeCanvas, 0, y, W, sh, sway, y, W, sh);
    }
    // Soft additive bloom from tiny quarter-res blurry copy
    if (bloomStrength > 0.01) {
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = opacity * bloomStrength;
      ctx.drawImage(glowCanvas, 0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.restore();
  }

  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameAt) * 0.001));
    lastFrameAt = now;
    const nowSec = now * 0.001;
    phaseTime += dt;

    drawSky(nowSec, dt);

    const threads = threadData ? threadData.threads : [];
    const totalThreads = threads.length;
    let bloom = 0.24;
    let portraitAlpha = 1;

    if (phase === "weaving") {
      weaveElapsed += dt;
      const targetProgress = clamp(weaveElapsed / WEAVE_SECONDS, 0, 1);
      let anyLeft = false;

      for (const c of cupids) {
        c.flap += dt * 18;
        if (c.curIdx < c.endIdx) {
          anyLeft = true;
          const patchLen = Math.max(1, c.endIdx - c.startIdx);
          const wanted = c.startIdx + Math.floor(targetProgress * patchLen);
          let guard = 0;
          while (c.curIdx < Math.min(c.endIdx, wanted + 1) && guard++ < 18) {
            const t = threads[c.curIdx];
            drawThreadSegment(t, c.curStep, t.len - 1);
            c.tx = t.pts[(t.len - 1) * 2] - 20 * c.facing;
            c.ty = t.pts[(t.len - 1) * 2 + 1] - 16;
            c.curIdx++;
            c.curStep = 0;
            if (guard === 1 && Math.random() < 0.09) music.harpPluck();
          }
          // Softened spring flight toward needle point
          springStep(c, c.tx, c.ty, dt, 6.0);
        } else {
          // Idle hover until team finishes together
          springStep(c, c.tx + Math.sin(nowSec * 2 + c.id) * 14, c.ty + Math.cos(nowSec * 1.7 + c.id) * 10, dt, 4.0);
        }
      }

      if (now - lastGlowBake > 250) {
        lastGlowBake = now;
        refreshGlowBuffer();
      }
      if (!anyLeft || (totalThreads > 0 && weaveElapsed >= WEAVE_SECONDS + 0.15)) {
        finishAllThreadsNow();
      }
    } else if (phase === "wow") {
      // Soft wow bloom peak then settle to gentle glow
      const wp = clamp(phaseTime / 2.2, 0, 1);
      bloom = 0.24 + Math.sin(wp * Math.PI) * 0.62;
      for (const c of cupids) {
        c.flap += dt * 19;
        if (c.isWriter && nameData) {
          const p0 = nameData.path[0];
          springStep(c, p0.x - 16, p0.y - 34, dt, 4.5);
        } else {
          springStep(c, c.exitX, c.exitY, dt, 2.8);
        }
      }
      if (phaseTime >= 2.0) {
        phase = nameData ? "writing" : "hold";
        phaseTime = 0;
        if (nameData) nameData.revealCtx.clearRect(0, 0, nameData.reveal.width, nameData.reveal.height);
      }
    } else if (phase === "writing" && nameData) {
      const dur = clamp(targetName.length * 0.42, 2.2, 5.2);
      const p = clamp(phaseTime / dur, 0, 1);
      const path = nameData.path;
      const headIdx = Math.min(path.length - 1, Math.floor(p * path.length));
      const rc = nameData.revealCtx;

      // Paint soft round brush onto reveal mask up to pen point
      const prevIdx = Math.max(0, headIdx - 10);
      for (let i = prevIdx; i <= headIdx; i++) {
        const pt = path[i];
        const rx = pt.x - nameData.box.x;
        const ry = pt.y - nameData.box.y;
        const br = nameData.brushR;
        const rg = rc.createRadialGradient(rx, ry, br * 0.15, rx, ry, br);
        rg.addColorStop(0, "rgba(255,255,255,1)");
        rg.addColorStop(1, "rgba(255,255,255,0)");
        rc.fillStyle = rg;
        rc.beginPath();
        rc.arc(rx, ry, br, 0, Math.PI * 2);
        rc.fill();
      }

      const cur = path[headIdx];
      const writer = cupids[0];
      if (writer) {
        writer.flap += dt * 20;
        const hop = cur.lift ? -14 : 0;
        springStep(writer, cur.x - 16, cur.y - 42 + hop, dt, 7.5);
        // Golden thread from writer cupid down to pen tip
        if (!hideCupidsForExport) {
          ctx.save();
          ctx.strokeStyle = "rgba(253, 224, 138, 0.8)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(writer.x + 18 * (writer.facing >= 0 ? 1 : -1), writer.y + 12);
          ctx.lineTo(cur.x, cur.y);
          ctx.stroke();
          ctx.fillStyle = "#fff5d6";
          ctx.shadowColor = "#ff99ca";
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(cur.x, cur.y, 3.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      const chimeBucket = Math.floor(p * 8);
      if (chimeBucket > nameLastChime) {
        nameLastChime = chimeBucket;
        music.nameChime(p);
      }

      for (let i = 1; i < cupids.length; i++) {
        cupids[i].flap += dt * 16;
        springStep(cupids[i], cupids[i].exitX, cupids[i].exitY, dt, 2.4);
      }

      if (p >= 1) {
        // Ensure full name revealed crisply
        rc.fillStyle = "#fff";
        rc.fillRect(0, 0, nameData.reveal.width, nameData.reveal.height);
        phase = "hold";
        phaseTime = 0;
        spawnSparkleShower(nameData.box, 32);
      }
    } else if (phase === "hold") {
      bloom = 0.25 + Math.sin(nowSec * 1.4) * 0.05;
      for (const c of cupids) {
        c.flap += dt * 16;
        springStep(c, c.exitX, c.exitY, dt, 2.4);
      }
      if (phaseTime >= 11 && !hideCupidsForExport) {
        phase = "fade";
        phaseTime = 0;
      }
    } else if (phase === "fade") {
      portraitAlpha = clamp(1 - phaseTime / 2.2, 0, 1);
      if (phaseTime >= 2.6) {
        resetShow();
      }
    }

    drawPortraitWithBreeze(nowSec, portraitAlpha, bloom);

    // Draw revealed glowing script name
    if (nameData && (phase === "writing" || phase === "hold" || phase === "fade")) {
      const b = nameData.box;
      ctx.save();
      ctx.globalAlpha = portraitAlpha;
      const tmp = nameData.tempCanvas || (nameData.tempCanvas = document.createElement("canvas"));
      if (tmp.width !== nameData.sprite.width || tmp.height !== nameData.sprite.height) {
        tmp.width = nameData.sprite.width;
        tmp.height = nameData.sprite.height;
      }
      const tc = tmp.getContext("2d");
      tc.clearRect(0, 0, tmp.width, tmp.height);
      tc.globalCompositeOperation = "source-over";
      tc.drawImage(nameData.sprite, 0, 0);
      tc.globalCompositeOperation = "destination-in";
      tc.drawImage(nameData.reveal, 0, 0);
      ctx.drawImage(tmp, b.x, b.y);
      ctx.restore();
    }

    drawCloudBank(dt);

    // Cupids flying above the clouds (hidden cleanly when saving PNG)
    if (!hideCupidsForExport) {
      for (const c of cupids) {
        if (c.x > -100 && c.x < W + 100 && c.y > -100 && c.y < H + 100) {
          drawCupid(c);
        }
      }
    }

    // Gold & pink shower sparkles
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const sp = sparkles[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) { sparkles.splice(i, 1); continue; }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 32 * dt;
      const a = 1 - sp.life / sp.maxLife;
      ctx.fillStyle = sp.gold
        ? `rgba(253, 224, 138, ${a.toFixed(2)})`
        : `rgba(255, 148, 206, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r * a, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tap heart bursts
    for (let i = hearts.length - 1; i >= 0; i--) {
      const ht = hearts[i];
      ht.life += dt;
      if (ht.life >= ht.maxLife) { hearts.splice(i, 1); continue; }
      ht.x += ht.vx * dt;
      ht.y += ht.vy * dt;
      ht.vy += 40 * dt;
      const a = 1 - ht.life / ht.maxLife;
      ctx.save();
      ctx.translate(ht.x, ht.y);
      ctx.globalAlpha = a;
      ctx.fillStyle = ht.color;
      const s = ht.size * (0.65 + 0.35 * a);
      ctx.beginPath();
      ctx.moveTo(0, s * 0.4);
      ctx.bezierCurveTo(-s, -s * 0.35, -s * 0.85, -s * 0.95, 0, -s * 0.35);
      ctx.bezierCurveTo(s * 0.85, -s * 0.95, s, -s * 0.35, 0, s * 0.4);
      ctx.fill();
      ctx.restore();
    }
  }

  // ---------- Controls, Keys, Upload, Drag-and-Drop & Save PNG ----------
  function wakeControls() {
    controls?.classList.remove("is-idle");
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(() => controls?.classList.add("is-idle"), 3800);
  }

  function unlockMusicFirst() {
    if (musicHint && !musicHint.hidden) {
      musicHint.hidden = true;
      if (music.start()) syncSoundBtn(true);
      return true; // first click starts music without skipping the show!
    }
    return false;
  }

  function syncSoundBtn(on) {
    btnSound?.classList.toggle("is-active", on);
    if (btnSound) btnSound.setAttribute("aria-label", on ? "Mute music" : "Unmute music");
    const icon = document.getElementById("soundIconPath");
    if (icon) {
      icon.setAttribute(
        "d",
        on
          ? "M11 5L6 9H2v6h4l5 4V5zm4.54 3.46a5 5 0 0 1 0 7.07m2.83-9.9a9 9 0 0 1 0 12.73"
          : "M11 5L6 9H2v6h4l5 4V5zm12 4l-6 6m0-6l6 6"
      );
    }
  }

  function loadImageFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      sourceEl = img;
      URL.revokeObjectURL(url);
      rebuildShow();
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  }

  function loadDataUrl(dataUrl, nextName) {
    if (typeof nextName === "string") targetName = nextName;
    if (!dataUrl) { rebuildShow(); return; }
    const img = new Image();
    img.onload = () => {
      sourceEl = img;
      rebuildShow();
    };
    img.src = dataUrl;
  }

  function savePng() {
    const prevPhase = phase;
    finishAllThreadsNow();
    if (nameData) {
      nameData.revealCtx.fillStyle = "#fff";
      nameData.revealCtx.fillRect(0, 0, nameData.reveal.width, nameData.reveal.height);
    }
    phase = "hold";
    hideCupidsForExport = true;
    // Render one clean frame with portrait + name glowing and cupids gone
    drawSky(performance.now() * 0.001, 0);
    drawPortraitWithBreeze(0, 1, 0.32);
    if (nameData) {
      const b = nameData.box;
      const tmp = document.createElement("canvas");
      tmp.width = nameData.sprite.width; tmp.height = nameData.sprite.height;
      const tc = tmp.getContext("2d");
      tc.drawImage(nameData.sprite, 0, 0);
      tc.globalCompositeOperation = "destination-in";
      tc.drawImage(nameData.reveal, 0, 0);
      ctx.drawImage(tmp, b.x, b.y);
    }
    drawCloudBank(0);
    const link = document.createElement("a");
    link.download = `cupid-portrait-${(targetName || "art").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    hideCupidsForExport = false;
    phase = prevPhase === "weaving" ? "hold" : prevPhase;
  }

  function promptName() {
    const val = window.prompt("Name for Cupid to write in glowing script (empty = none):", targetName);
    if (val === null) return;
    targetName = val.trim().slice(0, 32);
    rebuildShow();
  }

  canvas.addEventListener("pointerdown", (e) => {
    wakeControls();
    if (unlockMusicFirst()) return;
    if (phase === "weaving") finishAllThreadsNow();
    else spawnHearts(e.clientX, e.clientY, 14);
  });

  window.addEventListener("pointermove", wakeControls, { passive: true });
  window.addEventListener("dragover", (e) => e.preventDefault());
  window.addEventListener("drop", (e) => {
    e.preventDefault();
    const f = e.dataTransfer?.files?.[0];
    if (f) loadImageFile(f);
  });

  btnUpload?.addEventListener("click", (e) => { e.stopPropagation(); fileInput?.click(); });
  fileInput?.addEventListener("change", () => { if (fileInput.files?.[0]) loadImageFile(fileInput.files[0]); fileInput.value = ""; });
  btnName?.addEventListener("click", (e) => { e.stopPropagation(); promptName(); });
  btnReplay?.addEventListener("click", (e) => { e.stopPropagation(); unlockMusicFirst(); resetShow(); });
  btnSave?.addEventListener("click", (e) => { e.stopPropagation(); savePng(); });
  btnSound?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (musicHint) musicHint.hidden = true;
    syncSoundBtn(music.toggle());
  });

  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    wakeControls();
    unlockMusicFirst();
    const k = e.key.toLowerCase();
    if (k === "u") fileInput?.click();
    else if (k === "n") promptName();
    else if (k === "r") resetShow();
    else if (k === "s") savePng();
    else if (k === "m") syncSoundBtn(music.toggle());
  });

  window.addEventListener("message", (e) => {
    if (e.data?.type === "cupid-photo") {
      loadDataUrl(e.data.dataUrl, e.data.name);
    } else if (e.data?.type === "cupid-replay") {
      resetShow();
    } else if (e.data?.type === "cupid-name" && typeof e.data.name === "string") {
      targetName = e.data.name;
      rebuildShow();
    }
  });

  window.addEventListener("resize", () => resizeCanvases(false));

  window.CupidPortrait = {
    replay: resetShow,
    finishNow: finishAllThreadsNow,
    setName: (n) => { targetName = String(n || ""); rebuildShow(); },
    loadDataUrl,
    savePng,
  };

  syncSoundBtn(false);
  resizeCanvases(true);
  wakeControls();
  requestAnimationFrame(tick);
})();
