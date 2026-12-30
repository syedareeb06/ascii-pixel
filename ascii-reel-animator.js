/**
 * ascii-reel-animator.js — Ultra-fast 60fps ASCII & Numbers Reel Animator
 *
 * Performance Architecture:
 *   1. ZERO ctx.shadowBlur inside the cell loop!
 *   2. Pre-rendered Offscreen Glyph Atlas for crisp 1× drawImage stamping (10× faster!).
 *   3. Single Quarter-Res Additive Bloom Buffer (globalCompositeOperation = "lighter")
 *      for genuine cinema phosphor glow at rock-solid 60fps even on 140×60 grids!
 *
 * 11 Viral Instagram / Creative-Coding Transitions:
 *   - vortex    : Polar spiral whirlpool swirls characters inward into the crisp photo
 *   - rain      : Falling Matrix/coding rain drops from top and locks onto target cells
 *   - split     : Alternating rows slide in from left & right like a cinema shutter
 *   - numbers   : Macro 2.45× zoom into huge tumbling 0–9 digits → pull-back + lock flash
 *   - eye       : Pure darkness → brightest catchlights ignite first → Ken Burns drift
 *   - assemble  : 3D scattered glyphs fly along curved arcs to assemble the photo
 *   - wave      : Diagonal sine-wave curtain sweep with bright leading phosphor edge
 *   - glitch    : Cyberpunk RGB chromatic slice tear snapping crisply into focus
 *   - halftone  : Blocky low-res glowing glyphs refine in crisp steps into sharp ASCII
 *   - type      : Classic terminal row-by-row type-on with blinking glowing cursor
 *   - cycle     : Auto-showcase cycling smoothly through the best viral transitions!
 */
(function (global) {
  "use strict";

  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeOutQuint = (t) => 1 - Math.pow(1 - t, 5);
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const MONO_FONT = '"JetBrains Mono", "Courier New", Consolas, monospace';
  const DIGITS = "0123456789";
  const GLYPHS = ".:-=+*#%@01";
  const CYCLE_ORDER = ["vortex", "rain", "split", "numbers", "eye", "assemble", "wave", "glitch", "halftone"];

  function hash2(r, c, seed = 0) {
    let x = (r * 374761393 + c * 668265263 + seed * 1442695041) | 0;
    x = ((x ^ (x >>> 13)) * 1274126177) | 0;
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
  }

  function hexToRgb(hex) {
    const clean = String(hex || "#f5f5f7").replace("#", "");
    const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return [245, 245, 247];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function findFocalPoint(frame, faceBox) {
    if (faceBox && typeof faceBox.x === "number") {
      return {
        nx: clamp(faceBox.x + faceBox.w * 0.5, 0.22, 0.78),
        ny: clamp(faceBox.y + faceBox.h * 0.42, 0.22, 0.78),
      };
    }
    const { cols, rows } = frame;
    let sumW = 0, sumX = 0, sumY = 0;
    const step = rows > 48 ? 2 : 1;
    for (let r = 1; r < rows - 1; r += step) {
      const line = frame.lines[r];
      for (let c = 1; c < cols - 1; c += step) {
        const ch = line[c];
        if (ch === " ") continue;
        const lum = frame.colors
          ? (frame.colors[r][c][0] * 0.299 + frame.colors[r][c][1] * 0.587 + frame.colors[r][c][2] * 0.114) / 255
          : 0.6;
        const centerDist = Math.hypot(c / cols - 0.5, r / rows - 0.46);
        const w = (lum * lum + 0.15) * Math.max(0.15, 1 - centerDist * 1.1);
        sumW += w;
        sumX += (c / cols) * w;
        sumY += (r / rows) * w;
      }
    }
    if (sumW < 0.01) return { nx: 0.5, ny: 0.46 };
    return { nx: clamp(sumX / sumW, 0.24, 0.76), ny: clamp(sumY / sumW, 0.24, 0.74) };
  }

  // Normalize old & new mode aliases cleanly
  function normalizeMode(mode) {
    const map = {
      "numbers-reel": "numbers",
      "eye-reel": "eye",
      "glitch-decode": "glitch",
      "matrix": "rain",
      "scan": "wave",
      "zoom": "numbers",
      "reel": "eye",
    };
    return map[mode] || mode || "vortex";
  }

  class AsciiReelAnimator {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d", { alpha: false });

      // Offscreen high-speed buffers (no shadowBlur in loops!)
      this.mainBuf = document.createElement("canvas");
      this.mainCtx = this.mainBuf.getContext("2d", { alpha: false });
      this.bloomBuf = document.createElement("canvas");
      this.bloomCtx = this.bloomBuf.getContext("2d", { alpha: false });

      // Pre-rendered character atlas (keyed by color + fontSize)
      this.atlasCanvas = document.createElement("canvas");
      this.atlasCtx = this.atlasCanvas.getContext("2d");
      this.atlasKey = "";
      this.atlasMap = new Map();
      this.atlasCellW = 10;
      this.atlasCellH = 16;

      // White flash atlas for instant crisp lock-in highlights
      this.whiteAtlas = document.createElement("canvas");
      this.whiteCtx = this.whiteAtlas.getContext("2d");

      this.raf = null;
      this.active = false;
      this.frame = null;
      this.mode = "vortex";
      this.effectiveMode = "vortex";
      this.cycleIndex = 0;
      this.options = {};
      this.palette = { fg: "#f5f5f7", glow: "rgba(255,255,255,0.45)", bg: "#000000" };
      this.focal = { nx: 0.5, ny: 0.46 };
      this.startTime = 0;
      this.lastTick = 0;
      this.meta = null;
      this.onFrameHook = null;
      this.onTransitionChange = null;
      this.particles = [];
      this.seedParticles();
    }

    seedParticles() {
      this.particles = Array.from({ length: 34 }, (_, i) => ({
        x: hash2(i, 1, 7),
        y: hash2(i, 2, 7),
        vx: (hash2(i, 3, 7) - 0.5) * 0.016,
        vy: -0.012 - hash2(i, 4, 7) * 0.024,
        r: 0.8 + hash2(i, 5, 7) * 1.6,
        phase: hash2(i, 6, 7) * Math.PI * 2,
      }));
    }

    buildAtlas(fontSize, fgColor, charSetStr) {
      const key = `${fontSize}|${fgColor}|${charSetStr.length}`;
      if (key === this.atlasKey) return;
      this.atlasKey = key;

      const cw = Math.ceil(fontSize * 0.72) + 2;
      const ch = Math.ceil(fontSize * 1.24) + 2;
      this.atlasCellW = cw;
      this.atlasCellH = ch;

      // Ensure unique printable glyphs + digits + matrix chars
      const unique = Array.from(new Set((charSetStr + DIGITS + GLYPHS + "█▓▒░").split(""))).filter((c) => c !== " ");
      this.atlasMap.clear();
      const total = unique.length;
      const w = Math.max(1, total * cw);

      this.atlasCanvas.width = w;
      this.atlasCanvas.height = ch;
      this.whiteAtlas.width = w;
      this.whiteAtlas.height = ch;

      const setup = (c2, color) => {
        c2.clearRect(0, 0, w, ch);
        c2.font = `600 ${fontSize}px ${MONO_FONT}`;
        c2.textBaseline = "middle";
        c2.textAlign = "center";
        c2.fillStyle = color;
      };
      setup(this.atlasCtx, fgColor);
      setup(this.whiteCtx, "#ffffff");

      unique.forEach((glyph, idx) => {
        this.atlasMap.set(glyph, idx * cw);
        const cx = idx * cw + cw * 0.5;
        const cy = ch * 0.52;
        this.atlasCtx.fillText(glyph, cx, cy);
        this.whiteCtx.fillText(glyph, cx, cy);
      });
    }

    prepareFrameMeta(frame, faceBox) {
      const cols = frame.cols;
      const rows = frame.rows;
      const total = rows * cols;
      this.focal = findFocalPoint(frame, faceBox);

      const rank = new Float32Array(total);
      const distNorm = new Float32Array(total);
      const angle = new Float32Array(total);
      const rand = new Float32Array(total);
      const scatterX = new Float32Array(total);
      const scatterY = new Float32Array(total);
      const colSpeed = new Float32Array(cols);
      const colOffset = new Float32Array(cols);

      let maxDist = 0.001;
      let usedChars = "";

      for (let c = 0; c < cols; c++) {
        colSpeed[c] = 0.68 + hash2(c, 9, 13) * 1.15;
        colOffset[c] = hash2(c, 10, 13) * 1.45;
      }

      for (let r = 0; r < rows; r++) {
        const line = frame.lines[r];
        const ny = r / Math.max(1, rows) - this.focal.ny;
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const nx = (c / Math.max(1, cols) - this.focal.nx) * 1.25;
          const d = Math.hypot(nx, ny);
          if (d > maxDist) maxDist = d;
          distNorm[i] = d;
          angle[i] = Math.atan2(ny, nx);

          const rnd = hash2(r, c, 31);
          rand[i] = rnd;
          const sa = hash2(r, c, 57) * Math.PI * 2;
          const sr = 0.55 + hash2(r, c, 83) * 1.45;
          scatterX[i] = Math.cos(sa) * sr;
          scatterY[i] = Math.sin(sa) * sr;

          const ch = line[c];
          if (ch === " ") {
            rank[i] = 0;
          } else {
            if (usedChars.length < 320 && usedChars.indexOf(ch) === -1) usedChars += ch;
            if (frame.colors?.[r]?.[c]) {
              const rgb = frame.colors[r][c];
              rank[i] = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
            } else {
              const idx = " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$".indexOf(ch);
              const dIdx = DIGITS.indexOf(ch);
              const cIdx = " .:-=+*%@".indexOf(ch);
              rank[i] = idx >= 0 ? clamp(idx / 68, 0.08, 1) : dIdx >= 0 ? clamp((dIdx + 1) / 10, 0.12, 1) : cIdx >= 0 ? clamp(cIdx / 8, 0.1, 1) : 0.65;
            }
          }
        }
      }
      for (let i = 0; i < total; i++) distNorm[i] /= maxDist;

      this.meta = { rank, distNorm, angle, rand, scatterX, scatterY, colSpeed, colOffset, cols, rows, usedChars };
    }

    start(frame, mode, options, palette, opts = {}) {
      if (!frame || !frame.lines?.length) return;
      this.frame = frame;
      this.mode = normalizeMode(mode);
      this.effectiveMode = this.mode === "cycle" ? CYCLE_ORDER[this.cycleIndex % CYCLE_ORDER.length] : this.mode;
      this.options = options || {};
      this.palette = palette || this.palette;
      this.onFrameHook = opts.onFrameHook || null;
      this.onTransitionChange = opts.onTransitionChange || null;
      this.lastFaceBox = opts.faceBox || null;
      this.prepareFrameMeta(frame, this.lastFaceBox);

      if (opts.restart !== false) this.startTime = performance.now();
      this.active = true;
      if (!this.raf) {
        this.lastTick = performance.now();
        this.raf = requestAnimationFrame((now) => this.loop(now));
      }
    }

    updateLiveFrame(frame) {
      if (!frame) return;
      this.frame = frame;
      if (!this.meta || this.meta.cols !== frame.cols || this.meta.rows !== frame.rows) {
        this.prepareFrameMeta(frame, this.lastFaceBox || null);
      } else {
        const { rank, cols, rows } = this.meta;
        for (let r = 0; r < rows; r++) {
          const line = frame.lines[r];
          for (let c = 0; c < cols; c++) {
            const ch = line[c];
            const i = r * cols + c;
            if (ch === " ") rank[i] = 0;
            else if (frame.colors?.[r]?.[c]) {
              const rgb = frame.colors[r][c];
              rank[i] = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
            } else {
              const cIdx = " .:-=+*%@".indexOf(ch);
              const dIdx = DIGITS.indexOf(ch);
              rank[i] = dIdx >= 0 ? clamp((dIdx + 1) / 10, 0.12, 1) : cIdx >= 0 ? clamp(cIdx / 8, 0.1, 1) : 0.65;
            }
          }
        }
      }
    }

    updateOptions(options, palette) {
      if (options) this.options = options;
      if (palette) this.palette = palette;
    }

    setMode(mode, restart = true) {
      this.mode = normalizeMode(mode);
      this.effectiveMode = this.mode === "cycle" ? CYCLE_ORDER[this.cycleIndex % CYCLE_ORDER.length] : this.mode;
      if (restart) this.startTime = performance.now();
      if (!this.active && this.frame) {
        this.active = true;
        this.lastTick = performance.now();
        this.raf = requestAnimationFrame((now) => this.loop(now));
      }
    }

    replay() {
      this.startTime = performance.now();
      if (this.mode === "cycle") {
        this.cycleIndex = (this.cycleIndex + 1) % CYCLE_ORDER.length;
        this.effectiveMode = CYCLE_ORDER[this.cycleIndex];
        this.onTransitionChange?.(this.effectiveMode);
      }
      if (!this.active && this.frame) {
        this.active = true;
        this.lastTick = performance.now();
        this.raf = requestAnimationFrame((now) => this.loop(now));
      }
    }

    stop() {
      this.active = false;
      if (this.raf) {
        cancelAnimationFrame(this.raf);
        this.raf = null;
      }
    }

    loop(now) {
      if (!this.active) {
        this.raf = null;
        return;
      }
      this.raf = requestAnimationFrame((t) => this.loop(t));
      if (document.hidden) return;
      // Smooth ~45–60fps cap (super crisp & cool on laptops/phones)
      if (now - this.lastTick < 20) return;
      this.lastTick = now;

      if (this.onFrameHook) {
        const nextFrame = this.onFrameHook(now);
        if (nextFrame) this.updateLiveFrame(nextFrame);
      }

      let elapsedSec = (now - this.startTime) * 0.001;
      if (this.mode === "cycle" && elapsedSec >= 5.2) {
        this.startTime = now;
        elapsedSec = 0;
        this.cycleIndex = (this.cycleIndex + 1) % CYCLE_ORDER.length;
        this.effectiveMode = CYCLE_ORDER[this.cycleIndex];
        this.onTransitionChange?.(this.effectiveMode);
      }

      this.renderAt(elapsedSec);
    }

    renderAt(t) {
      const frame = this.frame;
      const meta = this.meta;
      if (!frame || !meta) return;

      const cols = frame.cols;
      const rows = frame.rows;
      const opts = this.options;
      const pal = this.palette;
      const fgRgb = hexToRgb(pal.fg);
      const isRgb = opts.colorMode === "rgb" && frame.colors;
      const m = this.effectiveMode;
      const isDigits = m === "numbers" || opts.charset === "digits";
      const pool = isDigits ? DIGITS : GLYPHS;
      const shimmerOn = Boolean(opts.shimmer);
      const useGlow = Boolean(opts.glow);

      const fontSize = clamp(Math.floor(1140 / Math.max(cols * 0.62, 1)), 6, 15);
      const cellW = fontSize * 0.62;
      const cellH = fontSize * 1.18;
      const padX = Math.round(fontSize * 1.5);
      const padY = Math.round(fontSize * 1.4);
      // Force even dimensions so H.264/MP4 MediaRecorder never fails or drops frames!
      let targetW = Math.ceil(cols * cellW + padX * 2);
      let targetH = Math.ceil(rows * cellH + padY * 2);
      if (targetW % 2 !== 0) targetW += 1;
      if (targetH % 2 !== 0) targetH += 1;

      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
        this.mainBuf.width = targetW;
        this.mainBuf.height = targetH;
        this.bloomBuf.width = Math.max(16, Math.round(targetW * 0.25));
        this.bloomBuf.height = Math.max(16, Math.round(targetH * 0.25));
      }

      // Build ultra-fast pre-rendered glyph atlas once
      if (!isRgb) {
        this.buildAtlas(fontSize, pal.fg, meta.usedChars);
      }

      const bCtx = this.mainCtx;
      bCtx.fillStyle = pal.bg || "#000000";
      bCtx.fillRect(0, 0, targetW, targetH);

      // Halftone / pixelate coarse-to-sharp mode renders block cells cleanly
      if (m === "halftone" && t < 2.2) {
        const step = t < 0.5 ? 6 : t < 1.0 ? 4 : t < 1.55 ? 2 : 1;
        bCtx.font = `700 ${Math.round(fontSize * Math.min(3.4, step * 0.85))}px ${MONO_FONT}`;
        bCtx.textBaseline = "top";
        for (let r = 0; r < rows; r += step) {
          const line = frame.lines[r];
          for (let c = 0; c < cols; c += step) {
            const ch = line[c];
            if (ch === " ") continue;
            const i = r * cols + c;
            const alpha = clamp(0.28 + meta.rank[i] * 0.72, 0.2, 1);
            if (isRgb) {
              const rgb = frame.colors[r][c] || fgRgb;
              bCtx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(2)})`;
            } else {
              bCtx.fillStyle = `rgba(${fgRgb[0]},${fgRgb[1]},${fgRgb[2]},${alpha.toFixed(2)})`;
            }
            bCtx.fillText(ch, padX + c * cellW, padY + r * cellH);
          }
        }
        this.compositeToScreen(targetW, targetH, t, 1, 0, 0, opts, fgRgb, useGlow);
        return;
      }

      // Camera motion (rendered cleanly inside canvas pixels!)
      let camZoom = 1, camPanX = 0, camPanY = 0;
      const fxPx = padX + this.focal.nx * (cols * cellW);
      const fyPx = padY + this.focal.ny * (rows * cellH);

      if (m === "numbers") {
        if (t < 3.1) {
          const zp = easeInOutCubic(clamp(t / 3.1, 0, 1));
          camZoom = 2.45 - 1.45 * zp;
          camPanX = (targetW * 0.5 - fxPx) * (1 - zp) * 0.85;
          camPanY = (targetH * 0.5 - fyPx) * (1 - zp) * 0.85;
        } else {
          const idle = t - 3.1;
          camZoom = 1.0 + Math.sin(idle * 0.6) * 0.03;
          camPanX = Math.sin(idle * 0.35) * 7;
          camPanY = Math.cos(idle * 0.28) * 4;
        }
      } else if (m === "eye") {
        if (t < 2.8) {
          const ep = easeOutCubic(clamp(t / 2.8, 0, 1));
          camZoom = 1.24 - 0.24 * ep;
          camPanX = (targetW * 0.5 - fxPx) * (1 - ep) * 0.45;
          camPanY = (targetH * 0.5 - fyPx) * (1 - ep) * 0.45;
        } else {
          const idle = t - 2.8;
          camZoom = 1.02 + Math.sin(idle * 0.46) * 0.045;
          camPanX = Math.sin(idle * 0.32) * 12;
          camPanY = Math.cos(idle * 0.25) * 7;
        }
      } else if (m === "vortex" || m === "assemble") {
        const zp = easeOutQuint(clamp(t / 2.4, 0, 1));
        camZoom = 1.15 - 0.15 * zp + (t > 2.4 ? Math.sin((t - 2.4) * 0.52) * 0.024 : 0);
      } else {
        camZoom = 1.0 + (t > 2.0 ? Math.sin((t - 2.0) * 0.5) * 0.02 : 0);
      }

      if (isRgb) {
        bCtx.font = `600 ${fontSize}px ${MONO_FONT}`;
        bCtx.textBaseline = "middle";
        bCtx.textAlign = "center";
      }

      const atlas = this.atlasCanvas;
      const wAtlas = this.whiteAtlas;
      const acw = this.atlasCellW;
      const ach = this.atlasCellH;
      const { rank, distNorm, angle, rand, scatterX, scatterY, colSpeed, colOffset } = meta;
      const tick = Math.floor(t * 14);
      const halfW = targetW * 0.5;
      const halfH = targetH * 0.5;
      const maxSpan = Math.max(targetW, targetH) * 0.65;

      // Diagonal sweeping light sheen in idle
      const sheenCycle = ((t - 2.3) % 4.8 + 4.8) % 4.8;
      const sheenActive = t > 2.3 && sheenCycle < 1.5;
      const sheenPos = sheenActive ? (sheenCycle / 1.5) * 1.9 - 0.45 : -10;

      // Fast stamp loop — ZERO shadowBlur!
      for (let r = 0; r < rows; r++) {
        const line = frame.lines[r];
        const ry = r / Math.max(1, rows);
        const baseY = padY + r * cellH + cellH * 0.5;

        // Precompute per-row transitions once per row!
        let rowOffsetX = 0;
        let rowAlphaMul = 1;
        let rowGlitchRgb = false;

        if (m === "split") {
          const dir = r % 2 === 0 ? -1 : 1;
          const delay = (Math.abs(ry - 0.5) * 0.9);
          const p = easeOutQuint(clamp((t - delay) / 1.15, 0, 1));
          rowOffsetX = dir * (1 - p) * targetW * 0.72;
          rowAlphaMul = clamp(p * 1.4, 0, 1);
          if (p <= 0.01) continue;
        } else if (m === "glitch" && t < 2.15) {
          const tear = Math.pow(1 - t / 2.15, 1.8);
          if (hash2(r, Math.floor(t * 18), 44) > 0.66) {
            rowOffsetX = (hash2(r, Math.floor(t * 22), 99) - 0.5) * 58 * tear;
            rowGlitchRgb = true;
          }
        } else if (m === "type") {
          const rowStart = ry * 2.1;
          if (t < rowStart) continue;
        }

        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const targetChar = line[c];
          const rk = rank[i];
          const dNorm = distNorm[i];
          const rnd = rand[i];
          const cxNorm = c / Math.max(1, cols);
          let dx = padX + c * cellW + cellW * 0.5 + rowOffsetX;
          let dy = baseY;
          let drawChar = targetChar;
          let alpha = rowAlphaMul;
          let isFlash = false;

          if (m === "vortex") {
            if (targetChar === " ") continue;
            const p = easeOutQuint(clamp((t - dNorm * 0.45 - rnd * 0.18) / 1.65, 0, 1));
            if (p <= 0.01) continue;
            const swirl = (1 - p) * 5.2;
            const radius = (1 - p) * maxSpan * (0.45 + dNorm * 0.65);
            const ang = angle[i] + swirl;
            dx = fxPx + (dx - fxPx) * p + Math.cos(ang) * radius;
            dy = fyPx + (dy - fyPx) * p + Math.sin(ang) * radius;
            alpha = clamp(0.18 + rk * 0.82, 0, 1) * clamp(p * 1.45, 0, 1);
            if (p < 0.86 && p > 0.68) isFlash = rnd > 0.55;
            if (p < 0.55 && tick % 2 === 0) drawChar = pool[Math.floor(hash2(r, c, tick) * pool.length)];
          } else if (m === "rain") {
            const speed = colSpeed[c];
            const lockAt = 0.42 + ry * 0.9 + colOffset[c] * 0.48 + rnd * 0.25;
            if (t < lockAt) {
              const p = clamp(t / lockAt, 0, 1);
              const rainY = ((t * speed * 1.25 + colOffset[c]) % 1.45) - 0.25;
              const distBehind = rainY - ry;
              if (distBehind >= 0 && distBehind < 0.24) {
                drawChar = pool[Math.floor(hash2(r, c, tick) * pool.length)];
                alpha = clamp(1 - distBehind / 0.24, 0.2, 0.98);
                if (distBehind < 0.045) isFlash = true;
              } else if (targetChar !== " " && p > 0.45) {
                dy = baseY - (1 - p) * targetH * 0.55;
                alpha = clamp((p - 0.45) * 1.4 * (0.4 + rk), 0, 0.72);
                drawChar = pool[Math.floor(hash2(r, c, tick) * pool.length)];
              } else {
                continue;
              }
            } else {
              if (targetChar === " ") continue;
              if (t - lockAt < 0.16) isFlash = true;
              alpha = clamp(0.24 + rk * 0.76, 0, 1);
            }
          } else if (m === "assemble") {
            if (targetChar === " ") continue;
            const p = easeOutQuint(clamp((t - rnd * 0.48) / 1.55, 0, 1));
            if (p <= 0.01) continue;
            const inv = 1 - p;
            dx += scatterX[i] * inv * halfW * 1.15;
            dy += scatterY[i] * inv * halfH * 1.15 + Math.sin(p * Math.PI) * (rnd - 0.5) * 60;
            alpha = clamp(0.2 + rk * 0.8, 0, 1) * clamp(p * 1.5, 0, 1);
            if (p > 0.82 && p < 0.96 && rk > 0.55) isFlash = true;
          } else if (m === "wave") {
            if (targetChar === " ") continue;
            const wavePos = cxNorm * 0.78 + ry * 0.22 + Math.sin(ry * 9 + t * 2.5) * 0.06;
            const head = (t / 1.9) * 1.35 - 0.15;
            if (wavePos > head) continue;
            const diff = head - wavePos;
            alpha = clamp(0.22 + rk * 0.78, 0, 1) * clamp(diff * 6, 0, 1);
            if (diff < 0.065) isFlash = true;
          } else if (m === "numbers") {
            const lockAt = 0.5 + dNorm * 1.3 + rnd * 0.58;
            if (t < lockAt) {
              const rainY = ((t * colSpeed[c] * 0.95 + colOffset[c]) % 1.4) - 0.2;
              const behind = rainY - ry;
              if (behind >= 0 && behind < 0.2) {
                drawChar = DIGITS[Math.floor(hash2(r, c, tick) * 10)];
                alpha = clamp(1 - behind / 0.2, 0.25, 0.95);
                if (behind < 0.04) isFlash = true;
              } else if (targetChar !== " " && t > 0.2) {
                drawChar = DIGITS[Math.floor(hash2(r, c, tick) * 10)];
                alpha = clamp(0.14 + (t / lockAt) * 0.45 * (0.4 + rk), 0, 0.65);
              } else {
                continue;
              }
            } else {
              if (targetChar === " ") continue;
              if (t - lockAt < 0.22) isFlash = true;
              alpha = clamp(0.22 + Math.pow(rk, 0.72) * 0.78, 0.16, 1);
            }
          } else if (m === "eye") {
            if (targetChar === " ") continue;
            const igniteAt = (1 - Math.pow(rk, 0.65)) * 1.45 + dNorm * 0.55 + rnd * 0.25;
            if (t < igniteAt) continue;
            const since = t - igniteAt;
            const fade = clamp(since / 0.3, 0, 1);
            const breathe = 0.92 + 0.1 * Math.sin(t * 1.9 + dNorm * 4);
            alpha = clamp((0.24 + Math.pow(rk, 0.76) * 0.76) * fade * breathe, 0, 1);
            if (since < 0.16 && rk > 0.55) isFlash = true;
          } else if (m === "glitch") {
            const lockAt = 0.28 + ry * 0.95 + colOffset[c] * 0.26 + rnd * 0.18;
            if (t < lockAt) {
              if (hash2(r, c, tick) > 0.55) {
                drawChar = pool[Math.floor(hash2(r, c, tick) * pool.length)];
                alpha = 0.32 + rnd * 0.55;
              } else continue;
            } else {
              if (targetChar === " ") continue;
              if (t - lockAt < 0.14) isFlash = true;
              alpha = clamp(0.24 + rk * 0.76, 0, 1);
            }
          } else if (m === "type") {
            const rowStart = ry * 2.1;
            const rowP = clamp((t - rowStart) / 0.18, 0, 1);
            const maxCol = Math.floor(rowP * cols);
            if (c > maxCol) continue;
            if (targetChar === " ") continue;
            if (c === maxCol && rowP < 1) isFlash = true;
            alpha = clamp(0.24 + rk * 0.76, 0, 1);
          } else {
            if (targetChar === " ") continue;
            alpha = clamp(0.22 + rk * 0.78, 0, 1) * rowAlphaMul;
          }

          // Subtle diagonal specular light sheen across bright highlights in idle
          if (sheenActive && targetChar !== " ") {
            const gap = Math.abs(cxNorm * 0.7 + ry * 0.3 - sheenPos);
            if (gap < 0.12) {
              const sBoost = (1 - gap / 0.12) * rk;
              alpha = clamp(alpha + sBoost * 0.45, 0, 1);
              if (sBoost > 0.62) isFlash = true;
            }
          }

          // Subtle live shimmer on mid/dark digits while locking highlights crisp
          if (shimmerOn && t > 2.0 && drawChar === targetChar && targetChar !== " " && rk < 0.72) {
            if (hash2(r, c, Math.floor(t * 7)) < 0.08) {
              const origIdx = DIGITS.indexOf(targetChar);
              if (origIdx >= 0) {
                drawChar = DIGITS[clamp(origIdx + (hash2(r, c, tick) > 0.5 ? 1 : -1), 0, 9)];
              }
            }
          }

          if (alpha < 0.04) continue;
          if (dx < -acw || dx > targetW + acw || dy < -ach || dy > targetH + ach) continue;

          if (isRgb) {
            const rgb = frame.colors[r]?.[c] || fgRgb;
            if (rowGlitchRgb) {
              bCtx.globalAlpha = alpha * 0.8;
              bCtx.fillStyle = "rgb(255,60,120)";
              bCtx.fillText(drawChar, dx - 3, dy);
              bCtx.fillStyle = "rgb(60,235,255)";
              bCtx.fillText(drawChar, dx + 3, dy);
            }
            bCtx.globalAlpha = alpha;
            bCtx.fillStyle = isFlash ? "#ffffff" : `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
            bCtx.fillText(drawChar, dx, dy);
          } else {
            const sx = this.atlasMap.get(drawChar);
            if (sx === undefined) continue;
            if (rowGlitchRgb && !isFlash) {
              bCtx.globalAlpha = alpha * 0.55;
              bCtx.drawImage(wAtlas, sx, 0, acw, ach, dx - acw * 0.5 + 3, dy - ach * 0.5, acw, ach);
            }
            bCtx.globalAlpha = alpha;
            bCtx.drawImage(isFlash ? wAtlas : atlas, sx, 0, acw, ach, dx - acw * 0.5, dy - ach * 0.5, acw, ach);
          }
        }
      }
      bCtx.globalAlpha = 1;

      // Subtle floating stardust embers baked straight into the video!
      bCtx.fillStyle = `rgb(${fgRgb[0]},${fgRgb[1]},${fgRgb[2]})`;
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        const px = ((p.x + p.vx * t) % 1 + 1) % 1;
        const py = ((p.y + p.vy * t) % 1 + 1) % 1;
        const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 2.1 + p.phase));
        bCtx.globalAlpha = tw * 0.36;
        bCtx.fillRect(px * targetW, py * targetH, p.r * 1.4, p.r * 1.4);
      }
      bCtx.globalAlpha = 1;

      this.compositeToScreen(targetW, targetH, t, camZoom, camPanX, camPanY, opts, fgRgb, useGlow);
    }

    /**
     * Ultra-fast single-pass camera draw + quarter-resolution additive bloom + scanlines!
     */
    compositeToScreen(targetW, targetH, t, camZoom, camPanX, camPanY, opts, fgRgb, useGlow) {
      const ctx = this.ctx;
      ctx.fillStyle = this.palette.bg || "#000000";
      ctx.fillRect(0, 0, targetW, targetH);

      // Combine live user pinch/wheel zoom & pan right into canvas pixels (recorded in video!)
      const viewZoom = clamp(Number(opts.viewZoom) || 1, 1, 6);
      const viewPanX = Number(opts.viewPanX) || 0;
      const viewPanY = Number(opts.viewPanY) || 0;
      const totalZoom = camZoom * viewZoom;
      const totalPanX = viewPanX * targetW + camPanX * viewZoom;
      const totalPanY = viewPanY * targetH + camPanY * viewZoom;

      ctx.save();
      ctx.translate(targetW * 0.5 + totalPanX, targetH * 0.5 + totalPanY);
      ctx.scale(totalZoom, totalZoom);
      ctx.translate(-targetW * 0.5, -targetH * 0.5);

      // 1. Crisp base ASCII layer
      ctx.drawImage(this.mainBuf, 0, 0);

      // 2. Genuine phosphor bloom via ONE downscaled additive pass (10× faster than shadowBlur!)
      if (useGlow) {
        const bw = this.bloomBuf.width;
        const bh = this.bloomBuf.height;
        this.bloomCtx.clearRect(0, 0, bw, bh);
        this.bloomCtx.drawImage(this.mainBuf, 0, 0, bw, bh);

        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.42;
        ctx.drawImage(this.bloomBuf, 0, 0, targetW, targetH);
        ctx.globalAlpha = 0.22;
        ctx.drawImage(this.bloomBuf, -2, -2, targetW + 4, targetH + 4);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
      }
      ctx.restore();

      // 3. Optional crisp CRT scanlines
      if (opts.scanlines) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
        for (let y = 0; y < targetH; y += 3) {
          ctx.fillRect(0, y, targetW, 1);
        }
      }

      // 4. Subtle darkroom vignette
      const vig = ctx.createRadialGradient(
        targetW * 0.5, targetH * 0.48, Math.min(targetW, targetH) * 0.28,
        targetW * 0.5, targetH * 0.5, Math.max(targetW, targetH) * 0.72
      );
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(0,0,0,0.52)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, targetW, targetH);
    }
  }

  AsciiReelAnimator.CYCLE_ORDER = CYCLE_ORDER;
  global.AsciiReelAnimator = AsciiReelAnimator;
})(window);
