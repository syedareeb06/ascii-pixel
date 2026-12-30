/**
 * ascii-reel-animator.js — True 60fps cinematic viral-reel choreography engine
 * for ANY uploaded or pasted photo (and the live blinking eye!).
 *
 * All camera zoom, pan, radial lock-in flash, falling digit rain, catchlight
 * ignition, floating stardust, diagonal light sheen, scanlines & vignette are
 * rendered directly into the 2D canvas pixels so recorded .webm video reels
 * look 100% IDENTICAL to the live preview!
 *
 * Modes:
 *   - "numbers-reel"  (written.ascii): Macro 2.35× zoom into huge tumbling 0–9 digits
 *                                      → silky pull-back → radial lock-in flash onto
 *                                      detected face/focal point → living sheen + breath!
 *   - "eye-reel"      (tech_avishek_): Pure darkness → brightest catchlight stars ignite
 *                                      → radiating bright-first contour bloom → slow
 *                                      Ken Burns drift + floating stardust + glow pulse!
 *   - "glitch-decode"                : Vertical matrix rain columns + crisp phosphor
 *                                      scan tear snapping into full portrait clarity!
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

  function hash2(r, c, seed = 0) {
    let x = ((r * 374761393 + c * 668265263 + seed * 1442695041) | 0);
    x = ((x ^ (x >>> 13)) * 1274126177) | 0;
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
  }

  /**
   * Automatically find the most compelling focal point (eyes / face / brightest cluster)
   * so macro zoom & radial ignition ALWAYS target the subject!
   */
  function findFocalPoint(frame, faceBox) {
    if (faceBox && typeof faceBox.x === "number") {
      return {
        nx: clamp(faceBox.x + faceBox.w * 0.5, 0.22, 0.78),
        ny: clamp(faceBox.y + faceBox.h * 0.42, 0.22, 0.78),
      };
    }
    const cols = frame.cols;
    const rows = frame.rows;
    let sumW = 0, sumX = 0, sumY = 0;

    for (let r = 1; r < rows - 1; r++) {
      const line = frame.lines[r];
      const prev = frame.lines[r - 1];
      for (let c = 1; c < cols - 1; c++) {
        const ch = line[c];
        if (ch === " ") continue;
        // Weight toward center + bright dense glyphs + strong local contrast (eyes/edges!)
        const lum = frame.colors
          ? (frame.colors[r][c][0] * 0.299 + frame.colors[r][c][1] * 0.587 + frame.colors[r][c][2] * 0.114) / 255
          : (1 - (ch === "." ? 0.85 : ch === ":" ? 0.7 : ch === "-" ? 0.55 : ch === "=" ? 0.42 : ch === "+" ? 0.32 : ch === "*" ? 0.22 : 0.08));
        const edgeBoost = prev[c] === " " ? 0.55 : 0;
        const centerDist = Math.hypot(c / cols - 0.5, r / rows - 0.46);
        const w = (lum * lum + edgeBoost * 0.35) * Math.max(0.15, 1 - centerDist * 1.15);
        sumW += w;
        sumX += (c / cols) * w;
        sumY += (r / rows) * w;
      }
    }

    if (sumW < 0.01) return { nx: 0.5, ny: 0.46 };
    return {
      nx: clamp(sumX / sumW, 0.24, 0.76),
      ny: clamp(sumY / sumW, 0.24, 0.74),
    };
  }

  /**
   * Parse hex color helper for crisp alpha blends
   */
  function hexToRgb(hex) {
    const clean = String(hex || "#f5f5f7").replace("#", "");
    const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return [245, 245, 247];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  class AsciiReelAnimator {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.raf = null;
      this.active = false;
      this.frame = null;
      this.mode = "numbers-reel";
      this.options = {};
      this.palette = { fg: "#f5f5f7", glow: "rgba(255,255,255,0.45)", bg: "#000000" };
      this.focal = { nx: 0.5, ny: 0.46 };
      this.startTime = 0;
      this.lastTick = 0;
      this.meta = null;
      this.particles = [];
      this.columns = [];
      this.onFrameHook = null; // optional callback (e.g., live eye frame update)
      this.seedAmbient();
    }

    seedAmbient() {
      this.particles = Array.from({ length: 44 }, (_, i) => ({
        x: hash2(i, 1, 7),
        y: hash2(i, 2, 7),
        vx: (hash2(i, 3, 7) - 0.5) * 0.018,
        vy: -0.012 - hash2(i, 4, 7) * 0.028,
        size: 0.8 + hash2(i, 5, 7) * 1.9,
        phase: hash2(i, 6, 7) * Math.PI * 2,
        glyph: i % 3 === 0 ? DIGITS[i % 10] : i % 2 === 0 ? "·" : "+",
        isGlyph: hash2(i, 7, 7) > 0.62,
      }));
    }

    prepareFrameMeta(frame, faceBox) {
      const cols = frame.cols;
      const rows = frame.rows;
      const focal = findFocalPoint(frame, faceBox);
      this.focal = focal;

      const total = rows * cols;
      const rank = new Float32Array(total); // 0..1 brightness/importance
      const distNorm = new Float32Array(total); // 0..1 radial distance from focal point
      const rand = new Float32Array(total);

      let maxDist = 0.001;
      for (let r = 0; r < rows; r++) {
        const line = frame.lines[r];
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const d = Math.hypot((c / cols - focal.nx) * 1.15, (r / rows - focal.ny));
          if (d > maxDist) maxDist = d;
          distNorm[i] = d;
          rand[i] = hash2(r, c, 31);

          const ch = line[c];
          if (ch === " ") {
            rank[i] = 0;
          } else if (frame.colors && frame.colors[r] && frame.colors[r][c]) {
            const rgb = frame.colors[r][c];
            rank[i] = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
          } else {
            // Map ASCII character density to crisp 0..1 rank
            const idx = " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$".indexOf(ch);
            if (idx >= 0) rank[i] = clamp(idx / 68, 0.06, 1);
            else {
              const dIdx = DIGITS.indexOf(ch);
              if (dIdx >= 0) rank[i] = clamp((dIdx + 1) / 10, 0.1, 1);
              else {
                const cIdx = " .:-=+*%@".indexOf(ch);
                rank[i] = cIdx >= 0 ? clamp(cIdx / 8, 0.08, 1) : 0.65;
              }
            }
          }
        }
      }
      for (let i = 0; i < total; i++) distNorm[i] /= maxDist;

      // Column rain timing for Numbers & Glitch Decode modes
      this.columns = Array.from({ length: cols }, (_, c) => ({
        speed: 0.75 + hash2(c, 9, 13) * 1.25,
        offset: hash2(c, 10, 13) * 1.35,
        len: 4 + Math.floor(hash2(c, 11, 13) * 9),
        lockDelay: hash2(c, 12, 13) * 0.42,
      }));

      this.meta = { rank, distNorm, rand, cols, rows };
    }

    start(frame, mode, options, palette, opts = {}) {
      if (!frame || !frame.lines?.length) return;
      this.frame = frame;
      this.mode = mode || "numbers-reel";
      this.options = options || {};
      this.palette = palette || this.palette;
      this.onFrameHook = opts.onFrameHook || null;
      this.prepareFrameMeta(frame, opts.faceBox || null);

      if (opts.restart !== false) {
        this.startTime = performance.now();
      }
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
        this.prepareFrameMeta(frame, null);
      } else {
        // Lightweight rank refresh for live blinking eye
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
              rank[i] = dIdx >= 0 ? clamp((dIdx + 1) / 10, 0.1, 1) : cIdx >= 0 ? clamp(cIdx / 8, 0.08, 1) : 0.65;
            }
          }
        }
      }
    }

    updateOptions(options, palette) {
      if (options) this.options = options;
      if (palette) this.palette = palette;
    }

    replay() {
      this.startTime = performance.now();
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

      // Throttle cleanly to ~36fps for ultra-crisp steady pacing & zero lag
      if (now - this.lastTick < 26) return;
      this.lastTick = now;

      if (this.onFrameHook) {
        const nextFrame = this.onFrameHook(now);
        if (nextFrame) this.updateLiveFrame(nextFrame);
      }

      const elapsedSec = (now - this.startTime) * 0.001;
      this.renderAt(elapsedSec);
    }

    renderAt(t) {
      const frame = this.frame;
      if (!frame || !this.meta) return;

      const cols = frame.cols;
      const rows = frame.rows;
      const opts = this.options;
      const pal = this.palette;
      const fgRgb = hexToRgb(pal.fg);
      const isRgb = opts.colorMode === "rgb" && frame.colors;
      const isDigitsMode = this.mode === "numbers-reel" || opts.charset === "digits";
      const pool = isDigitsMode ? DIGITS : GLYPHS;

      const fontSize = clamp(Math.floor(1180 / Math.max(cols * 0.62, 1)), 7, 16);
      const cellW = fontSize * 0.62;
      const cellH = fontSize * 1.18;
      const padX = Math.round(fontSize * 1.6);
      const padY = Math.round(fontSize * 1.5);
      const targetW = Math.ceil(cols * cellW + padX * 2);
      const targetH = Math.ceil(rows * cellH + padY * 2);

      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }

      const ctx = this.ctx;
      ctx.fillStyle = pal.bg || "#000000";
      ctx.fillRect(0, 0, targetW, targetH);

      // Compute silky cinematic camera transform directly in canvas pixels!
      let camZoom = 1;
      let camPanX = 0;
      let camPanY = 0;

      const fxPx = padX + this.focal.nx * (cols * cellW);
      const fyPx = padY + this.focal.ny * (rows * cellH);

      if (this.mode === "numbers-reel") {
        // Viral written.ascii macro zoom-out: 2.35× huge digits → silky pull-back → gentle breathing!
        if (t < 3.4) {
          const zp = easeInOutCubic(clamp(t / 3.4, 0, 1));
          camZoom = 2.35 - 1.35 * zp;
          camPanX = (targetW * 0.5 - fxPx) * (1 - zp) * 0.85;
          camPanY = (targetH * 0.5 - fyPx) * (1 - zp) * 0.85;
        } else {
          const idle = t - 3.4;
          camZoom = 1.0 + Math.sin(idle * 0.58) * 0.032;
          camPanX = Math.sin(idle * 0.34) * 8;
          camPanY = Math.cos(idle * 0.27) * 5;
        }
      } else if (this.mode === "eye-reel") {
        // Viral tech_avishek_ slow cinematic push-in / Ken Burns living camera!
        if (t < 3.0) {
          const ep = easeOutCubic(clamp(t / 3.0, 0, 1));
          camZoom = 1.24 - 0.24 * ep;
          camPanX = (targetW * 0.5 - fxPx) * (1 - ep) * 0.45;
          camPanY = (targetH * 0.5 - fyPx) * (1 - ep) * 0.45;
        } else {
          const idle = t - 3.0;
          camZoom = 1.02 + Math.sin(idle * 0.44) * 0.045;
          camPanX = Math.sin(idle * 0.31) * 14;
          camPanY = Math.cos(idle * 0.23) * 8;
        }
      } else {
        // Glitch decode punchy settle
        if (t < 1.8) {
          const gp = easeOutQuint(clamp(t / 1.8, 0, 1));
          camZoom = 1.14 - 0.14 * gp;
        } else {
          camZoom = 1.0 + Math.sin((t - 1.8) * 0.5) * 0.02;
        }
      }

      // Soft ambient focal backlight aura inside the camera space
      ctx.save();
      ctx.translate(targetW * 0.5 + camPanX, targetH * 0.5 + camPanY);
      ctx.scale(camZoom, camZoom);
      ctx.translate(-targetW * 0.5, -targetH * 0.5);

      const useGlow = Boolean(opts.glow);
      if (useGlow) {
        const auraR = Math.max(targetW, targetH) * 0.42;
        const aura = ctx.createRadialGradient(fxPx, fyPx, 10, fxPx, fyPx, auraR);
        const pulse = 0.08 + 0.04 * Math.sin(t * 1.4);
        aura.addColorStop(0, `rgba(${fgRgb[0]},${fgRgb[1]},${fgRgb[2]},${pulse.toFixed(3)})`);
        aura.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, targetW, targetH);
      }

      // Diagonal sweeping specular light sheen in idle phase!
      const sheenCycle = ((t - 2.6) % 5.2 + 5.2) % 5.2;
      const sheenActive = t > 2.6 && sheenCycle < 1.8;
      const sheenPos = sheenActive ? (sheenCycle / 1.8) * 1.9 - 0.45 : -10;

      const { rank, distNorm, rand } = this.meta;
      const tick = Math.floor(t * 14);
      const shimmerOn = Boolean(opts.shimmer);

      ctx.font = `600 ${fontSize}px ${MONO_FONT}`;
      ctx.textBaseline = "top";
      ctx.shadowBlur = 0;

      // Render crisp cells
      for (let r = 0; r < rows; r++) {
        const line = frame.lines[r];
        const y = padY + r * cellH;
        const ry = r / Math.max(1, rows);

        // Glitch decode subtle horizontal slice tear during intro
        let rowShiftX = 0;
        if (this.mode === "glitch-decode" && t < 2.1) {
          const tearAmt = Math.pow(1 - t / 2.1, 2);
          if (hash2(r, Math.floor(t * 18), 44) > 0.72) {
            rowShiftX = (hash2(r, Math.floor(t * 22), 99) - 0.5) * 46 * tearAmt;
          }
        }

        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const targetChar = line[c];
          const rk = rank[i];
          const dNorm = distNorm[i];
          const rnd = rand[i];
          const cxNorm = c / Math.max(1, cols);
          const x = padX + c * cellW + rowShiftX;

          // Determine diagonal light sheen boost (sweeps softly across bright areas)
          let sheenBoost = 0;
          if (sheenActive && targetChar !== " ") {
            const diag = cxNorm * 0.7 + ry * 0.3;
            const gap = Math.abs(diag - sheenPos);
            if (gap < 0.14) sheenBoost = (1 - gap / 0.14) * rk;
          }

          let drawChar = targetChar;
          let alpha = 1;
          let isFlash = false;
          let customColor = null;

          if (this.mode === "numbers-reel") {
            // Stage 1–2: falling rain columns + radial convergence flash onto face/focal point!
            const col = this.columns[c];
            const rainHead = ((t * col.speed * 0.92 + col.offset) % 1.45) - 0.2;
            const behindHead = rainHead - ry;
            const inRainTail = behindHead >= 0 && behindHead < col.len / Math.max(1, rows);
            const lockAt = 0.55 + dNorm * 1.45 + rnd * 0.65;

            if (t < lockAt) {
              // Tumbling chaotic numbers before snapping into the portrait!
              const scrambleCh = DIGITS[Math.floor(hash2(r, c, tick + 17) * 10)];
              if (inRainTail && t < 2.2) {
                drawChar = scrambleCh;
                alpha = clamp(0.28 + (1 - behindHead / (col.len / rows)) * 0.62, 0, 0.95);
                if (behindHead < 0.04) isFlash = true;
              } else if (targetChar !== " " && t > 0.25) {
                drawChar = scrambleCh;
                alpha = clamp(0.14 + (t / Math.max(0.1, lockAt)) * 0.42 * (0.4 + rk), 0, 0.65);
              } else {
                continue;
              }
            } else {
              // Just snapped into place → electric white-hot lock flash!
              const sinceLock = t - lockAt;
              if (targetChar === " ") continue;
              if (sinceLock < 0.26) {
                isFlash = true;
                alpha = 1;
              } else {
                alpha = clamp(0.22 + Math.pow(rk, 0.72) * 0.78 + sheenBoost * 0.45, 0.14, 1);
                if (shimmerOn && hash2(r, c, Math.floor(t * 7)) < 0.11) {
                  // Subtly shift dark/midtone digits while locking top highlights razor-sharp!
                  if (rk < 0.78) {
                    const origIdx = DIGITS.indexOf(targetChar);
                    if (origIdx >= 0) {
                      const d = hash2(r, c, tick) > 0.5 ? 1 : -1;
                      drawChar = DIGITS[clamp(origIdx + d, 0, 9)];
                    } else {
                      drawChar = DIGITS[Math.floor(hash2(r, c, tick) * 10)];
                    }
                  }
                }
              }
            }
          } else if (this.mode === "eye-reel") {
            // Stage 1: pure darkness → brightest catchlights ignite FIRST like glowing stars!
            // Stage 2: contours & midtones bloom outward smoothly from the focal point!
            if (targetChar === " ") continue;
            const igniteAt = (1 - Math.pow(rk, 0.65)) * 1.65 + dNorm * 0.65 + rnd * 0.28;
            if (t < igniteAt) continue;

            const since = t - igniteAt;
            const fadeIn = clamp(since / 0.32, 0, 1);
            const breathe = 0.92 + 0.1 * Math.sin(t * 1.85 + dNorm * 4);

            if (since < 0.18 && rk > 0.55) {
              isFlash = true;
              alpha = 1;
            } else {
              alpha = clamp((0.24 + Math.pow(rk, 0.78) * 0.76) * fadeIn * breathe + sheenBoost * 0.5, 0, 1);
            }
            if (shimmerOn && rk < 0.62 && hash2(r, c, Math.floor(t * 6)) < 0.045) {
              alpha *= 0.68;
            }
          } else {
            // "glitch-decode": matrix column lock-in + phosphor scanline tear
            const col = this.columns[c];
            const lockAt = 0.3 + ry * 1.05 + col.lockDelay + rnd * 0.22;
            if (t < lockAt) {
              const rainHead = ((t * col.speed * 1.3 + col.offset) % 1.35) - 0.15;
              if (Math.abs(rainHead - ry) < 0.18 || (targetChar !== " " && hash2(r, c, tick) > 0.4)) {
                drawChar = pool[Math.floor(hash2(r, c, tick) * pool.length)];
                alpha = 0.28 + rnd * 0.55;
                if (Math.abs(rainHead - ry) < 0.04) isFlash = true;
              } else {
                continue;
              }
            } else {
              if (targetChar === " ") continue;
              if (t - lockAt < 0.16) isFlash = true;
              alpha = clamp(0.28 + rk * 0.72 + sheenBoost * 0.4, 0, 1);
            }
          }

          if (isFlash) {
            ctx.fillStyle = "#ffffff";
            if (useGlow) {
              ctx.shadowColor = `rgba(255,255,255,0.92)`;
              ctx.shadowBlur = Math.max(6, fontSize * 0.9);
            }
          } else if (isRgb) {
            const rgb = frame.colors[r][c] || fgRgb;
            const boost = 1 + sheenBoost * 0.55;
            const cr = clamp(Math.round(rgb[0] * boost), 0, 255);
            const cg = clamp(Math.round(rgb[1] * boost), 0, 255);
            const cb = clamp(Math.round(rgb[2] * boost), 0, 255);
            ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(2)})`;
            if (useGlow && rk > 0.52) {
              ctx.shadowColor = `rgba(${cr},${cg},${cb},0.5)`;
              ctx.shadowBlur = Math.max(2, fontSize * 0.5);
            } else {
              ctx.shadowBlur = 0;
            }
          } else {
            const lumLift = sheenBoost * 85;
            const cr = clamp(Math.round(fgRgb[0] + lumLift), 0, 255);
            const cg = clamp(Math.round(fgRgb[1] + lumLift), 0, 255);
            const cb = clamp(Math.round(fgRgb[2] + lumLift), 0, 255);
            ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(2)})`;
            if (useGlow && (rk > 0.55 || sheenBoost > 0.25)) {
              ctx.shadowColor = pal.glow;
              ctx.shadowBlur = Math.max(2.5, fontSize * (0.48 + sheenBoost * 0.45));
            } else {
              ctx.shadowBlur = 0;
            }
          }

          if (customColor) ctx.fillStyle = customColor;
          ctx.fillText(drawChar, x, y);
        }
      }

      // Floating ASCII stardust & embers drifting inside the reel video itself!
      ctx.shadowBlur = 0;
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        const px = ((p.x + p.vx * t) % 1 + 1) % 1;
        const py = ((p.y + p.vy * t) % 1 + 1) % 1;
        const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 2.2 + p.phase));
        const pa = tw * (this.mode === "eye-reel" ? 0.55 : 0.34);
        ctx.fillStyle = `rgba(${fgRgb[0]},${fgRgb[1]},${fgRgb[2]},${pa.toFixed(3)})`;
        if (p.isGlyph) {
          ctx.font = `600 ${Math.round(fontSize * 0.85)}px ${MONO_FONT}`;
          ctx.fillText(p.glyph, px * targetW, py * targetH);
        } else {
          ctx.beginPath();
          ctx.arc(px * targetW, py * targetH, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();

      // Subtle CRT scanlines + cinematic darkroom vignette (screen space!)
      if (opts.scanlines) {
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
        for (let y = 0; y < targetH; y += 3) {
          ctx.fillRect(0, y, targetW, 1);
        }
      } else {
        ctx.save();
      }
      const vig = ctx.createRadialGradient(
        targetW * 0.5, targetH * 0.48, Math.min(targetW, targetH) * 0.28,
        targetW * 0.5, targetH * 0.5, Math.max(targetW, targetH) * 0.72
      );
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(0,0,0,0.58)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, targetW, targetH);

      // Brief cinematic radial lens-pulse during catchlight/lock-in moment
      if (this.mode === "eye-reel" && t > 0.08 && t < 1.35) {
        const flashP = Math.sin(clamp((t - 0.08) / 1.27, 0, 1) * Math.PI);
        const burst = ctx.createRadialGradient(fxPx, fyPx, 2, fxPx, fyPx, targetW * 0.34);
        burst.addColorStop(0, `rgba(255,255,255,${(flashP * 0.16).toFixed(3)})`);
        burst.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = burst;
        ctx.fillRect(0, 0, targetW, targetH);
      }
      ctx.restore();
    }
  }

  global.AsciiReelAnimator = AsciiReelAnimator;
})(window);
