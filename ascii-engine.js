/**
 * ascii-engine.js — High-precision image/video to ASCII conversion engine,
 * procedural eye demo generator, high-DPI canvas renderer, and standalone HTML card exporter.
 *
 * Brightness-to-ASCII mapping directly inspired by tech_avishek_'s eye.py:
 *   ASCII_CHARS = " .:-=+*%@"
 *   index = Math.floor((brightness / 255) * (chars.length - 1))
 */
(function (global) {
  "use strict";

  const CHARSETS = {
    classic: " .:-=+*%@",
    detailed: " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",
    digits: " .1234567890",
    blocks: " ░▒▓█",
    hearts: " .·♡♥❤",
  };

  const PALETTES = {
    mono: { fg: "#f5f5f7", glow: "rgba(255, 255, 255, 0.35)", bg: "#000000" },
    rgb: { fg: "#f5f5f7", glow: "rgba(255, 255, 255, 0.22)", bg: "#000000" },
    rose: { fg: "#ffb3c1", glow: "rgba(255, 117, 143, 0.42)", bg: "#040103" },
    cyan: { fg: "#bae6fd", glow: "rgba(56, 189, 248, 0.38)", bg: "#010407" },
    amber: { fg: "#fde68a", glow: "rgba(251, 191, 36, 0.38)", bg: "#050301" },
    matrix: { fg: "#6ee7b7", glow: "rgba(16, 185, 129, 0.42)", bg: "#010603" },
  };

  const MONO_FONT = '"JetBrains Mono", "Courier New", Consolas, monospace';

  // Offscreen sampling canvas reused across frames
  const sampleCanvas = document.createElement("canvas");
  const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function resolveCharset(settings) {
    if (settings.charset === "custom") {
      const cleaned = (settings.customText || "LOVE ").replace(/\r|\n/g, "");
      return cleaned.length > 0 ? cleaned : "LOVE ";
    }
    return CHARSETS[settings.charset] || CHARSETS.classic;
  }

  /**
   * Convert an image/video/canvas source into an ASCII frame object.
   * Aspect ratio correction (~0.52) accounts for monospace glyphs being ~2× taller than wide.
   */
  function convertSourceToAscii(source, srcWidth, srcHeight, settings) {
    if (!source || !srcWidth || !srcHeight) return null;

    const cols = clamp(Math.round(Number(settings.cols) || 120), 24, 420);
    const isBraille = settings.charset === "braille";
    const brightnessShift = Number(settings.brightness) || 0;
    const contrast = Number(settings.contrast) || 1;
    const gamma = Number(settings.gamma) || 1;
    const invert = Boolean(settings.invert);
    const wantRgb = settings.colorMode === "rgb";
    const useEdges = Boolean(settings.edges);
    const useDither = Boolean(settings.dither);

    // Braille encodes a real 2×4 pixel matrix per Unicode glyph (8× higher detail!)
    if (isBraille) {
      const subW = cols * 2;
      const rows = clamp(Math.round((srcHeight / srcWidth) * cols * 0.52), 12, 180);
      const subH = rows * 4;
      if (sampleCanvas.width !== subW || sampleCanvas.height !== subH) {
        sampleCanvas.width = subW;
        sampleCanvas.height = subH;
      }
      sampleCtx.clearRect(0, 0, subW, subH);
      sampleCtx.drawImage(source, 0, 0, subW, subH);
      const imgData = sampleCtx.getImageData(0, 0, subW, subH).data;

      const lumGrid = new Float32Array(subW * subH);
      for (let i = 0, p = 0; i < imgData.length; i += 4, p++) {
        let l = 0.299 * imgData[i] + 0.587 * imgData[i + 1] + 0.114 * imgData[i + 2];
        l = clamp((l - 128) * contrast + 128 + brightnessShift, 0, 255);
        if (gamma !== 1) l = Math.pow(l / 255, 1 / gamma) * 255;
        if (invert) l = 255 - l;
        lumGrid[p] = l;
      }

      if (useEdges) {
        const edgeGrid = new Float32Array(subW * subH);
        for (let y = 1; y < subH - 1; y++) {
          for (let x = 1; x < subW - 1; x++) {
            const p = y * subW + x;
            const gx =
              -lumGrid[p - subW - 1] + lumGrid[p - subW + 1] -
              2 * lumGrid[p - 1] + 2 * lumGrid[p + 1] -
              lumGrid[p + subW - 1] + lumGrid[p + subW + 1];
            const gy =
              -lumGrid[p - subW - 1] - 2 * lumGrid[p - subW] - lumGrid[p - subW + 1] +
              lumGrid[p + subW - 1] + 2 * lumGrid[p + subW] + lumGrid[p + subW + 1];
            edgeGrid[p] = clamp(Math.hypot(gx, gy) * 1.15, 0, 255);
          }
        }
        lumGrid.set(edgeGrid);
      }

      // Optional Floyd-Steinberg error diffusion for razor-sharp stippled shading
      if (useDither) {
        for (let y = 0; y < subH; y++) {
          for (let x = 0; x < subW; x++) {
            const p = y * subW + x;
            const oldV = lumGrid[p];
            const newV = oldV > 124 ? 255 : 0;
            const err = oldV - newV;
            lumGrid[p] = newV;
            if (x + 1 < subW) lumGrid[p + 1] += err * 0.4375;
            if (y + 1 < subH) {
              if (x > 0) lumGrid[p + subW - 1] += err * 0.1875;
              lumGrid[p + subW] += err * 0.3125;
              if (x + 1 < subW) lumGrid[p + subW + 1] += err * 0.0625;
            }
          }
        }
      }

      // Unicode Braille bit positions inside a 2×4 cell
      const bits = [
        [0, 0, 0x01], [0, 1, 0x02], [0, 2, 0x04], [0, 3, 0x40],
        [1, 0, 0x08], [1, 1, 0x10], [1, 2, 0x20], [1, 3, 0x80],
      ];
      const thresh = useEdges ? 68 : 112;
      const lines = new Array(rows);
      const colors = wantRgb ? new Array(rows) : null;

      for (let r = 0; r < rows; r++) {
        let line = "";
        const rowColors = wantRgb ? new Array(cols) : null;
        for (let c = 0; c < cols; c++) {
          let mask = 0;
          let sr = 0, sg = 0, sb = 0, hits = 0;
          for (let b = 0; b < 8; b++) {
            const sx = c * 2 + bits[b][0];
            const sy = r * 4 + bits[b][1];
            const p = sy * subW + sx;
            if (lumGrid[p] >= thresh) {
              mask |= bits[b][2];
              if (wantRgb) {
                const idx = p * 4;
                sr += imgData[idx];
                sg += imgData[idx + 1];
                sb += imgData[idx + 2];
                hits++;
              }
            }
          }
          line += mask === 0 ? " " : String.fromCharCode(0x2800 + mask);
          if (wantRgb) {
            rowColors[c] = hits > 0 ? [Math.round(sr / hits), Math.round(sg / hits), Math.round(sb / hits)] : [0, 0, 0];
          }
        }
        lines[r] = line;
        if (wantRgb) colors[r] = rowColors;
      }
      return { cols, rows, lines, colors };
    }

    const charAspect = 0.52;
    const rows = clamp(
      Math.round((srcHeight / srcWidth) * cols * charAspect),
      12,
      280
    );

    if (sampleCanvas.width !== cols || sampleCanvas.height !== rows) {
      sampleCanvas.width = cols;
      sampleCanvas.height = rows;
    }

    sampleCtx.clearRect(0, 0, cols, rows);
    sampleCtx.drawImage(source, 0, 0, cols, rows);
    const imgData = sampleCtx.getImageData(0, 0, cols, rows).data;

    const chars = resolveCharset(settings);
    const isCustom = settings.charset === "custom";

    // Build luminance buffer once so Sobel edges & Floyd-Steinberg dithering work cleanly!
    const lumBuf = new Float32Array(cols * rows);
    for (let i = 0, p = 0; i < imgData.length; i += 4, p++) {
      let lum = 0.299 * imgData[i] + 0.587 * imgData[i + 1] + 0.114 * imgData[i + 2];
      lum = clamp((lum - 128) * contrast + 128 + brightnessShift, 0, 255);
      if (gamma !== 1) lum = Math.pow(lum / 255, 1 / gamma) * 255;
      if (invert) lum = 255 - lum;
      lumBuf[p] = lum;
    }

    if (useEdges) {
      const edgeBuf = new Float32Array(cols * rows);
      for (let y = 1; y < rows - 1; y++) {
        for (let x = 1; x < cols - 1; x++) {
          const p = y * cols + x;
          const gx =
            -lumBuf[p - cols - 1] + lumBuf[p - cols + 1] -
            2 * lumBuf[p - 1] + 2 * lumBuf[p + 1] -
            lumBuf[p + cols - 1] + lumBuf[p + cols + 1];
          const gy =
            -lumBuf[p - cols - 1] - 2 * lumBuf[p - cols] - lumBuf[p - cols + 1] +
            lumBuf[p + cols - 1] + 2 * lumBuf[p + cols] + lumBuf[p + cols + 1];
          edgeBuf[p] = clamp(Math.hypot(gx, gy) * 1.12, 0, 255);
        }
      }
      lumBuf.set(edgeBuf);
    }

    if (useDither && !isCustom) {
      const levels = Math.max(2, chars.length - 1);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const p = y * cols + x;
          const oldV = clamp(lumBuf[p], 0, 255);
          const qIdx = Math.round((oldV / 255) * levels);
          const newV = (qIdx / levels) * 255;
          const err = oldV - newV;
          lumBuf[p] = newV;
          if (x + 1 < cols) lumBuf[p + 1] += err * 0.4375;
          if (y + 1 < rows) {
            if (x > 0) lumBuf[p + cols - 1] += err * 0.1875;
            lumBuf[p + cols] += err * 0.3125;
            if (x + 1 < cols) lumBuf[p + cols + 1] += err * 0.0625;
          }
        }
      }
    }

    const lines = new Array(rows);
    const colors = wantRgb ? new Array(rows) : null;
    let customCursor = 0;

    for (let y = 0; y < rows; y++) {
      let line = "";
      const rowColors = wantRgb ? new Array(cols) : null;

      for (let x = 0; x < cols; x++) {
        const p = y * cols + x;
        const i = p * 4;
        const r = imgData[i];
        const g = imgData[i + 1];
        const b = imgData[i + 2];
        const lum = clamp(lumBuf[p], 0, 255);

        let ch;
        if (isCustom) {
          if (lum < 32) {
            ch = " ";
          } else {
            ch = chars[customCursor % chars.length];
            customCursor++;
          }
        } else {
          const idx = Math.floor((lum / 255) * (chars.length - 1));
          ch = chars[clamp(idx, 0, chars.length - 1)];
        }

        line += ch;

        if (wantRgb) {
          const boost = lum < 24 ? 0 : Math.min(1.25, 0.72 + lum / 340);
          rowColors[x] = [
            clamp(Math.round(r * boost), 0, 255),
            clamp(Math.round(g * boost), 0, 255),
            clamp(Math.round(b * boost), 0, 255),
          ];
        }
      }

      lines[y] = line;
      if (wantRgb) colors[y] = rowColors;
    }

    return { cols, rows, lines, colors };
  }

  /**
   * Render an ASCII frame onto a target canvas with crisp DPR scaling,
   * optional phosphor glow, and optional reveal progress (0..1).
   */
  function renderFrameToCanvas(canvas, frame, options, revealProgress = 1, revealMode = "none") {
    if (!frame || !frame.lines || !frame.lines.length) return;

    const palette = PALETTES[options.colorMode] || PALETTES.mono;
    const cols = frame.cols;
    const rows = frame.rows;

    // Choose crisp base font size so exported PNGs and zoomed views stay ultra-sharp
    const fontSize = options.exportScale
      ? options.exportScale
      : clamp(Math.floor(1180 / Math.max(cols * 0.62, 1)), 6, 16);
    const cellW = fontSize * 0.62;
    const cellH = fontSize * 1.18;
    const padX = Math.round(fontSize * 1.6);
    const padY = Math.round(fontSize * 1.5);
    const footerH =
      options.includeCaption && (options.note || options.from)
        ? Math.round(fontSize * 5.2)
        : 0;

    // Force even dimensions so MP4/WebM MediaRecorder works reliably across browsers
    let targetW = Math.ceil(cols * cellW + padX * 2);
    let targetH = Math.ceil(rows * cellH + padY * 2 + footerH);
    if (targetW % 2 !== 0) targetW += 1;
    if (targetH % 2 !== 0) targetH += 1;

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const viewZoom = clamp(Number(options.viewZoom) || 1, 1, 6);
    const viewPanX = Number(options.viewPanX) || 0;
    const viewPanY = Number(options.viewPanY) || 0;
    const artH = targetH - footerH;

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, targetW, targetH);

    // Apply live canvas zoom/pan directly inside rendered pixels so video capture records it!
    ctx.save();
    if (viewZoom > 1.001) {
      ctx.beginPath();
      ctx.rect(0, 0, targetW, artH);
      ctx.clip();
      ctx.translate(targetW * 0.5 + viewPanX * targetW, artH * 0.5 + viewPanY * artH);
      ctx.scale(viewZoom, viewZoom);
      ctx.translate(-targetW * 0.5, -artH * 0.5);
    }

    ctx.font = `600 ${fontSize}px ${MONO_FONT}`;
    ctx.textBaseline = "top";

    const useGlow = Boolean(options.glow);
    if (useGlow) {
      ctx.shadowColor = palette.glow;
      ctx.shadowBlur = Math.max(2, fontSize * 0.55);
    } else {
      ctx.shadowBlur = 0;
    }

    const isRgb = options.colorMode === "rgb" && frame.colors;
    const isDigits = options.charset === "digits";
    const shimmer = Boolean(options.shimmer);
    const scanlines = Boolean(options.scanlines);
    const timeTick = Number(options.timeTick || 0);
    const totalChars = rows * cols;
    const visibleRows =
      revealMode === "scan" ? Math.ceil(rows * revealProgress) : rows;
    const maxCharIdx =
      revealMode === "type" ? Math.floor(totalChars * revealProgress) : totalChars;

    // Lightweight deterministic hash for live digit shimmer / matrix decode
    const fastHash = (n) => {
      let x = (n * 374761393 + 668265263) | 0;
      x = ((x ^ (x >>> 13)) * 1274126177) | 0;
      return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
    };
    const digitPool = "0123456789";
    const glyphPool = ".:-=+*#%@01";

    if (!isRgb) {
      ctx.fillStyle = palette.fg;
      const rowStep = revealMode === "matrix" ? 1 : 1;
      for (let r = 0; r < visibleRows; r += rowStep) {
        let line = frame.lines[r];
        const y = padY + r * cellH;

        if (revealMode === "matrix" && revealProgress < 1) {
          // Sweep from chaotic shimmering numbers/glyphs into the crisp locked portrait!
          let out = "";
          const rowThreshold = (r / Math.max(1, rows)) * 0.55;
          for (let c = 0; c < line.length; c++) {
            const target = line[c];
            const cellLock = rowThreshold + fastHash(r * 197 + c * 31) * 0.45;
            if (revealProgress >= cellLock) {
              out += target;
            } else {
              const h = fastHash(r * 131 + c * 73 + timeTick * 17);
              if (target === " " && h < 0.62) {
                out += " ";
              } else {
                const pool = isDigits ? digitPool : glyphPool;
                out += pool[Math.floor(h * pool.length)];
              }
            }
          }
          line = out;
        } else if (shimmer) {
          // Live shimmer: preserve silhouette & highlights while shadows/midtones subtly tick
          let out = "";
          for (let c = 0; c < line.length; c++) {
            const ch = line[c];
            if (ch === " ") {
              out += " ";
              continue;
            }
            const h = fastHash(r * 157 + c * 53 + Math.floor(timeTick * 0.5));
            const chance = isDigits ? 0.14 : 0.06;
            if (h < chance) {
              if (isDigits) {
                // Keep numeric value close to original luminance rank so portrait stays razor-sharp
                const origIdx = digitPool.indexOf(ch);
                if (origIdx >= 0) {
                  const delta = h < chance * 0.5 ? -1 : 1;
                  const nextIdx = clamp(origIdx + delta, 0, digitPool.length - 1);
                  out += digitPool[nextIdx];
                } else {
                  out += ch;
                }
              } else {
                out += ch;
              }
            } else {
              out += ch;
            }
          }
          line = out;
        }

        if (revealMode === "type") {
          const rowStart = r * cols;
          if (rowStart >= maxCharIdx) break;
          const sliceLen = Math.min(line.length, maxCharIdx - rowStart);
          ctx.fillText(line.slice(0, sliceLen), padX, y);
        } else {
          ctx.fillText(line, padX, y);
        }
      }
      // Subtle scanline cursor during reveal
      if ((revealMode === "scan" || revealMode === "matrix") && revealProgress < 1) {
        const scanRow = revealMode === "scan" ? visibleRows : Math.floor(rows * revealProgress);
        const scanY = padY + scanRow * cellH;
        const grad = ctx.createLinearGradient(0, scanY - cellH * 2.2, 0, scanY + 2);
        grad.addColorStop(0, "rgba(255,255,255,0)");
        grad.addColorStop(1, palette.glow.replace(/[\d.]+\)$/, "0.55)"));
        ctx.shadowBlur = 0;
        ctx.fillStyle = grad;
        ctx.fillRect(padX, Math.max(padY, scanY - cellH * 2.2), targetW - padX * 2, cellH * 2.2);
      }
    } else {
      for (let r = 0; r < visibleRows; r++) {
        const line = frame.lines[r];
        const rowColors = frame.colors[r];
        const y = padY + r * cellH;
        const rowStart = r * cols;
        if (revealMode === "type" && rowStart >= maxCharIdx) break;
        const colLimit =
          revealMode === "type"
            ? Math.min(line.length, maxCharIdx - rowStart)
            : line.length;

        for (let c = 0; c < colLimit; c++) {
          let ch = line[c];
          if (ch === " ") continue;
          if (revealMode === "matrix" && revealProgress < 1) {
            const cellLock = (r / Math.max(1, rows)) * 0.55 + fastHash(r * 197 + c * 31) * 0.45;
            if (revealProgress < cellLock) {
              const pool = isDigits ? digitPool : glyphPool;
              ch = pool[Math.floor(fastHash(r * 131 + c * 73 + timeTick * 17) * pool.length)];
            }
          }
          const rgb = rowColors && rowColors[c] ? rowColors[c] : [245, 245, 247];
          ctx.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
          if (useGlow) {
            ctx.shadowColor = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.45)`;
          }
          ctx.fillText(ch, padX + c * cellW, y);
        }
      }
    }

    // Restore zoom/pan transform so scanlines, vignette & caption remain razor-sharp in screen space
    ctx.restore();

    // Optional CRT scanlines + cinematic vignette (viral reel darkroom finish)
    if (scanlines) {
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
      for (let y = 0; y < artH; y += 3) {
        ctx.fillRect(0, y, targetW, 1);
      }
      const vig = ctx.createRadialGradient(
        targetW * 0.5, artH * 0.48, Math.min(targetW, artH) * 0.28,
        targetW * 0.5, artH * 0.5, Math.max(targetW, artH) * 0.68
      );
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(0,0,0,0.52)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, targetW, artH);
      ctx.restore();
    }

    // Optional caption footer (for PNG export / Copy Image)
    if (footerH > 0) {
      ctx.shadowBlur = 0;
      const centerX = targetW / 2;
      const lineY = padY + rows * cellH + Math.round(fontSize * 1.1);
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX, lineY);
      ctx.lineTo(targetW - padX, lineY);
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(244,244,246,0.92)";
      const noteSize = Math.max(14, Math.round(fontSize * 1.55));
      ctx.font = `500 ${noteSize}px "Inter", system-ui, sans-serif`;
      if (options.note) {
        ctx.fillText(options.note, centerX, lineY + Math.round(fontSize * 0.95), targetW - padX * 2);
      }
      if (options.from) {
        ctx.fillStyle = "rgba(180,180,196,0.8)";
        const fromSize = Math.max(11, Math.round(fontSize * 1.1));
        ctx.font = `500 ${fromSize}px ${MONO_FONT}`;
        ctx.fillText(
          `— ${options.from}`,
          centerX,
          lineY + Math.round(fontSize * (options.note ? 2.85 : 1.35))
        );
      }
      ctx.textAlign = "left";
    }
  }

  /**
   * Draw an animated, breathing, blinking, glancing human eye frame
   * directly into a target canvas (tech_avishek_ viral reel style!).
   */
  function drawDemoEyeFrame(c, timeSec = 0) {
    const w = c.width || 960;
    const h = c.height || 540;
    const ctx = c.getContext("2d");

    // Subtle organic gaze drift + realistic periodic blink cycle
    const gazeX = Math.sin(timeSec * 0.62) * 14 + Math.sin(timeSec * 1.45) * 3.5;
    const gazeY = Math.cos(timeSec * 0.48) * 6;
    const blinkCycle = timeSec % 4.2;
    let blink = 0; // 0 = open, 1 = closed
    if (blinkCycle > 3.72 && blinkCycle < 4.12) {
      const p = (blinkCycle - 3.72) / 0.4;
      blink = p < 0.45 ? Math.pow(p / 0.45, 1.4) : p < 0.58 ? 1 : Math.pow(1 - (p - 0.58) / 0.42, 1.3);
    }
    const pupilPulse = 1 + Math.sin(timeSec * 1.3) * 0.08;

    // Deep dark vignette background
    ctx.fillStyle = "#060608";
    ctx.fillRect(0, 0, w, h);

    // Subtle soft skin-tone lighting surrounding the eye
    const skinGrad = ctx.createRadialGradient(w * 0.52, h * 0.5, 90, w * 0.5, h * 0.52, 500);
    skinGrad.addColorStop(0, "#ded6d2");
    skinGrad.addColorStop(0.42, "#958c87");
    skinGrad.addColorStop(0.76, "#2c2827");
    skinGrad.addColorStop(1, "#040406");
    ctx.fillStyle = skinGrad;
    ctx.fillRect(0, 0, w, h);

    // Brow bone highlight
    const browLight = ctx.createRadialGradient(w * 0.5, h * 0.25, 20, w * 0.5, h * 0.26, 260);
    browLight.addColorStop(0, "rgba(255,248,242,0.58)");
    browLight.addColorStop(1, "rgba(255,248,242,0)");
    ctx.fillStyle = browLight;
    ctx.fillRect(0, 0, w, h);

    // Cheekbone / lower eyelid highlight
    const cheekLight = ctx.createRadialGradient(w * 0.52, h * 0.72, 10, w * 0.52, h * 0.76, 230);
    cheekLight.addColorStop(0, "rgba(250,242,236,0.44)");
    cheekLight.addColorStop(1, "rgba(250,242,236,0)");
    ctx.fillStyle = cheekLight;
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.52;
    const upperOffset = blink * 228; // sweeps upper lid down smoothly
    const lowerOffset = blink * 24;

    // Eyelid crease shadow
    ctx.save();
    ctx.strokeStyle = "rgba(18, 15, 16, 0.74)";
    ctx.lineWidth = 20;
    ctx.lineCap = "round";
    ctx.filter = "blur(10px)";
    ctx.beginPath();
    ctx.moveTo(w * 0.2, h * 0.42);
    ctx.bezierCurveTo(w * 0.36, h * 0.23 + upperOffset * 0.35, w * 0.66, h * 0.23 + upperOffset * 0.35, w * 0.83, h * 0.43);
    ctx.stroke();
    ctx.restore();

    function traceEyePath(context) {
      context.beginPath();
      context.moveTo(w * 0.22, cy + 8);
      context.bezierCurveTo(w * 0.36, cy - 135 + upperOffset, w * 0.67, cy - 128 + upperOffset, w * 0.79, cy + 2);
      context.bezierCurveTo(w * 0.67, cy + 112 - lowerOffset, w * 0.36, cy + 118 - lowerOffset, w * 0.22, cy + 8);
      context.closePath();
    }

    ctx.save();
    traceEyePath(ctx);
    ctx.clip();

    const scleraGrad = ctx.createRadialGradient(cx + 12, cy + 6, 40, cx, cy, 290);
    scleraGrad.addColorStop(0, "#ffffff");
    scleraGrad.addColorStop(0.68, "#d7d4d2");
    scleraGrad.addColorStop(0.92, "#6c6767");
    scleraGrad.addColorStop(1, "#1e1b1b");
    ctx.fillStyle = scleraGrad;
    ctx.fillRect(w * 0.18, cy - 160, w * 0.66, 320);

    const duct = ctx.createRadialGradient(w * 0.24, cy + 8, 2, w * 0.24, cy + 8, 52);
    duct.addColorStop(0, "rgba(180,105,112,0.65)");
    duct.addColorStop(1, "rgba(180,105,112,0)");
    ctx.fillStyle = duct;
    ctx.fillRect(w * 0.18, cy - 50, 120, 120);

    const ix = cx + 6 + gazeX;
    const iy = cy - 4 + gazeY;
    const irisR = 112;

    const irisBase = ctx.createRadialGradient(ix, iy, irisR * 0.24, ix, iy, irisR);
    irisBase.addColorStop(0, "#0b0909");
    irisBase.addColorStop(0.42, "#59483b");
    irisBase.addColorStop(0.72, "#8e735c");
    irisBase.addColorStop(0.92, "#241d19");
    irisBase.addColorStop(1, "#090808");
    ctx.beginPath();
    ctx.arc(ix, iy, irisR, 0, Math.PI * 2);
    ctx.fillStyle = irisBase;
    ctx.fill();

    ctx.save();
    ctx.translate(ix, iy);
    ctx.rotate(Math.sin(timeSec * 0.4) * 0.04);
    for (let a = 0; a < 96; a++) {
      const ang = (a / 96) * Math.PI * 2;
      const len = irisR * (0.68 + ((a * 37) % 100) / 360);
      const shimmer = 0.88 + 0.14 * Math.sin(timeSec * 2.4 + a * 0.7);
      const bright = Math.min(255, Math.round((a % 3 === 0 ? 235 : a % 2 === 0 ? 160 : 75) * shimmer));
      ctx.strokeStyle = `rgba(${bright},${Math.round(bright * 0.89)},${Math.round(bright * 0.74)},0.52)`;
      ctx.lineWidth = a % 5 === 0 ? 2.9 : 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * 38, Math.sin(ang) * 38);
      ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
      ctx.stroke();
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(ix, iy, irisR, 0, Math.PI * 2);
    ctx.strokeStyle = "#080708";
    ctx.lineWidth = 10;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(ix, iy, 42 * pupilPulse, 0, Math.PI * 2);
    ctx.fillStyle = "#030304";
    ctx.fill();

    // Glossy catchlights
    ctx.beginPath();
    ctx.ellipse(ix - 34 + gazeX * 0.18, iy - 34 + gazeY * 0.15, 25, 16.5, -0.45, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.99)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(ix + 34, iy + 28, 9.5, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.fill();

    const topShadow = ctx.createLinearGradient(0, cy - 110 + upperOffset * 0.7, 0, cy - 18 + upperOffset * 0.5);
    topShadow.addColorStop(0, "rgba(0,0,0,0.88)");
    topShadow.addColorStop(0.55, "rgba(0,0,0,0.42)");
    topShadow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = topShadow;
    ctx.fillRect(w * 0.18, cy - 140, w * 0.66, 260);
    ctx.restore();

    // Crisp upper lash line + sweeping lashes
    ctx.save();
    ctx.strokeStyle = "#060506";
    ctx.lineWidth = 15;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(w * 0.215, cy + 8);
    ctx.bezierCurveTo(w * 0.36, cy - 137 + upperOffset, w * 0.67, cy - 130 + upperOffset, w * 0.795, cy + 2);
    ctx.stroke();

    const lashCount = 26;
    const lashLift = 1 - blink * 1.45;
    for (let i = 0; i < lashCount; i++) {
      const t = i / (lashCount - 1);
      const p0x = w * 0.24, p0y = cy - 4;
      const p1x = w * 0.36, p1y = cy - 132 + upperOffset;
      const p2x = w * 0.66, p2y = cy - 125 + upperOffset;
      const p3x = w * 0.785, p3y = cy - 2;
      const mt = 1 - t;
      const lx = mt * mt * mt * p0x + 3 * mt * mt * t * p1x + 3 * mt * t * t * p2x + t * t * t * p3x;
      const ly = mt * mt * mt * p0y + 3 * mt * mt * t * p1y + 3 * mt * t * t * p2y + t * t * t * p3y;

      const spread = (t - 0.32) * 1.45;
      const length = 42 + t * 44;
      const ex = lx + Math.sin(spread) * length;
      const ey = ly - Math.cos(spread * 0.55) * length * 0.92 * lashLift;
      const cpx = lx + Math.sin(spread) * length * 0.35;
      const cpy = ly - length * 0.38 * lashLift;

      ctx.strokeStyle = "#050405";
      ctx.lineWidth = 3.2 + t * 2.2;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.quadraticCurveTo(cpx, cpy, ex, ey);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(18, 14, 15, 0.75)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(w * 0.23, cy + 12);
    ctx.bezierCurveTo(w * 0.37, cy + 114 - lowerOffset, w * 0.67, cy + 110 - lowerOffset, w * 0.79, cy + 6);
    ctx.stroke();

    ctx.strokeStyle = "rgba(14, 11, 12, 0.85)";
    for (let i = 0; i < 38; i++) {
      const t = i / 37;
      const bx = w * (0.14 + t * 0.73);
      const by = h * 0.165 - Math.sin(t * Math.PI * 0.92) * 34;
      ctx.lineWidth = 4 + (1 - Math.abs(t - 0.45)) * 5;
      ctx.beginPath();
      ctx.moveTo(bx, by + 18);
      ctx.quadraticCurveTo(bx + 12, by - 4, bx + 28, by - 12);
      ctx.stroke();
    }
    ctx.restore();

    return c;
  }

  function createDemoEyeCanvas() {
    const c = document.createElement("canvas");
    c.width = 960;
    c.height = 540;
    return drawDemoEyeFrame(c, 0);
  }

  /**
   * Sculptural dramatic studio portrait silhouette tuned specifically for
   * written.ascii's "Not pixels. Not paint. Just numbers." look!
   */
  function createDemoPortraitCanvas() {
    const w = 720;
    const h = 720;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.48;

    // Soft rim glow behind hair/head
    const backGlow = ctx.createRadialGradient(cx, cy - 30, 80, cx, cy, 340);
    backGlow.addColorStop(0, "rgba(255,255,255,0.22)");
    backGlow.addColorStop(0.55, "rgba(180,180,190,0.08)");
    backGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = backGlow;
    ctx.fillRect(0, 0, w, h);

    // Sculpted shoulders & collar
    const shoulder = ctx.createRadialGradient(cx, h * 0.94, 40, cx, h * 0.92, 300);
    shoulder.addColorStop(0, "#d8d8de");
    shoulder.addColorStop(0.65, "#424248");
    shoulder.addColorStop(1, "#000000");
    ctx.fillStyle = shoulder;
    ctx.beginPath();
    ctx.ellipse(cx, h * 0.97, 290, 155, 0, 0, Math.PI * 2);
    ctx.fill();

    // Neck shadow column
    const neck = ctx.createLinearGradient(cx - 58, 0, cx + 62, 0);
    neck.addColorStop(0, "#121216");
    neck.addColorStop(0.32, "#8f8f96");
    neck.addColorStop(0.62, "#d4d4dc");
    neck.addColorStop(1, "#18181c");
    ctx.fillStyle = neck;
    ctx.fillRect(cx - 56, cy + 125, 112, 130);

    // Face sculpted chiaroscuro oval (dramatic side key-light!)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy - 190);
    ctx.bezierCurveTo(cx + 148, cy - 188, cx + 158, cy + 20, cx + 114, cy + 128);
    ctx.bezierCurveTo(cx + 72, cy + 188, cx + 26, cy + 208, cx, cy + 208);
    ctx.bezierCurveTo(cx - 26, cy + 208, cx - 72, cy + 188, cx - 114, cy + 128);
    ctx.bezierCurveTo(cx - 158, cy + 20, cx - 148, cy - 188, cx, cy - 190);
    ctx.closePath();
    ctx.clip();

    const faceGrad = ctx.createLinearGradient(cx - 150, cy - 140, cx + 155, cy + 160);
    faceGrad.addColorStop(0, "#242428");
    faceGrad.addColorStop(0.34, "#74747c");
    faceGrad.addColorStop(0.62, "#dedee4");
    faceGrad.addColorStop(0.84, "#ffffff");
    faceGrad.addColorStop(1, "#5c5c64");
    ctx.fillStyle = faceGrad;
    ctx.fillRect(0, 0, w, h);

    // Eye socket dramatic shading
    [-58, 58].forEach((ox, idx) => {
      const sock = ctx.createRadialGradient(cx + ox, cy - 22, 6, cx + ox, cy - 22, 54);
      sock.addColorStop(0, "rgba(10,10,14,0.92)");
      sock.addColorStop(0.55, "rgba(18,18,22,0.52)");
      sock.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sock;
      ctx.fillRect(cx + ox - 60, cy - 82, 120, 120);

      // Almond eyes
      ctx.fillStyle = idx === 1 ? "#f8f8fc" : "#b8b8c2";
      ctx.beginPath();
      ctx.ellipse(cx + ox, cy - 20, 26, 11, idx === 0 ? 0.05 : -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#08080a";
      ctx.beginPath();
      ctx.arc(cx + ox + 2, cy - 20, 9.5, 0, Math.PI * 2);
      ctx.fill();
      // Catchlight dot
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx + ox + 5, cy - 23, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Brows
      ctx.strokeStyle = "#0c0c10";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx + ox - 34, cy - 48 + (idx === 0 ? 4 : -2));
      ctx.quadraticCurveTo(cx + ox, cy - 66, cx + ox + 34, cy - 48 + (idx === 1 ? 4 : -2));
      ctx.stroke();
    });

    // Nose bridge highlight & shadow
    const nose = ctx.createLinearGradient(cx - 24, cy - 20, cx + 24, cy + 56);
    nose.addColorStop(0, "rgba(0,0,0,0.45)");
    nose.addColorStop(0.65, "rgba(255,255,255,0.92)");
    nose.addColorStop(1, "rgba(0,0,0,0.22)");
    ctx.fillStyle = nose;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 28);
    ctx.lineTo(cx + 12, cy - 28);
    ctx.lineTo(cx + 22, cy + 58);
    ctx.lineTo(cx - 18, cy + 58);
    ctx.closePath();
    ctx.fill();

    // Sculpted lips
    ctx.fillStyle = "#202026";
    ctx.beginPath();
    ctx.moveTo(cx - 48, cy + 102);
    ctx.quadraticCurveTo(cx, cy + 88, cx + 48, cy + 102);
    ctx.quadraticCurveTo(cx, cy + 112, cx - 48, cy + 102);
    ctx.fill();
    ctx.fillStyle = "#f2f2f6";
    ctx.beginPath();
    ctx.ellipse(cx + 8, cy + 118, 28, 7.5, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Sweeping dark hair silhouette with crisp silver rim highlight
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.72)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy - 22, 162, Math.PI * 1.15, Math.PI * 1.98);
    ctx.stroke();
    ctx.restore();

    // Subtle crisp hair crown arc shadow
    ctx.fillStyle = "rgba(4,4,6,0.72)";
    ctx.beginPath();
    ctx.ellipse(cx - 12, cy - 165, 160, 78, -0.1, 0, Math.PI * 2);
    ctx.fill();

    return c;
  }

  /**
   * Generate a tiny standalone HTML greeting card file that can be downloaded
   * and opened anywhere — even offline or directly from WhatsApp/Telegram!
   */
  function buildStandaloneCardHtml(frame, options) {
    const palette = PALETTES[options.colorMode] || PALETTES.mono;
    const isRgb = options.colorMode === "rgb" && frame.colors;

    let artHtml = "";
    if (!isRgb) {
      artHtml = frame.lines
        .map((l) => l.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"))
        .join("\n");
    } else {
      artHtml = frame.lines
        .map((line, r) => {
          const rowColors = frame.colors[r] || [];
          let s = "";
          for (let c = 0; c < line.length; c++) {
            const ch = line[c];
            if (ch === " ") {
              s += " ";
              continue;
            }
            const esc = ch === "&" ? "&amp;" : ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : ch;
            const rgb = rowColors[c] || [245, 245, 247];
            s += `<span style="color:rgb(${rgb[0]},${rgb[1]},${rgb[2]})">${esc}</span>`;
          }
          return s;
        })
        .join("\n");
    }

    const escText = (t) =>
      String(t || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    const noteHtml = options.note
      ? `<p class="note">${escText(options.note)}</p>`
      : "";
    const fromHtml = options.from
      ? `<div class="from">— ${escText(options.from)}</div>`
      : "";

    const glowCss = options.glow ? `text-shadow: 0 0 8px ${palette.glow};` : "";

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${options.note ? escText(options.note.slice(0, 48)) : "ASCII Art For You"}</title>
<style>
  html, body { margin: 0; padding: 0; min-height: 100%; background: ${palette.bg}; color: ${palette.fg}; font-family: system-ui, -apple-system, sans-serif; display: grid; place-items: center; }
  .card { padding: 28px 20px; text-align: center; max-width: 100vw; box-sizing: border-box; }
  pre { margin: 0 auto; font-family: "Courier New", Consolas, monospace; font-weight: 700; font-size: clamp(3.5px, 1.05vw, 10.5px); line-height: 1.08; letter-spacing: 0.02em; display: inline-block; text-align: left; ${glowCss} animation: reveal 1.8s cubic-bezier(0.16, 1, 0.3, 1); }
  .note { margin: 22px auto 0; max-width: 640px; font-size: clamp(14px, 2vw, 18px); color: rgba(244,244,246,0.92); }
  .from { margin-top: 8px; font-family: "Courier New", monospace; font-size: 12px; color: rgba(190,190,205,0.75); }
  @keyframes reveal { from { opacity: 0; transform: scale(0.94); filter: brightness(0.3); } to { opacity: 1; transform: scale(1); filter: brightness(1); } }
</style>
</head>
<body>
  <div class="card">
    <pre>${artHtml}</pre>
    ${noteHtml}
    ${fromHtml}
  </div>
</body>
</html>`;
  }

  /**
   * Build an infinite-resolution scalable SVG export of any ASCII/Braille/Numbers frame.
   */
  function buildSvgExport(frame, options) {
    const palette = PALETTES[options.colorMode] || PALETTES.mono;
    const isRgb = options.colorMode === "rgb" && frame.colors;
    const fontSize = 12;
    const cellW = fontSize * 0.62;
    const cellH = fontSize * 1.18;
    const padX = 20;
    const padY = 20;
    const w = Math.ceil(frame.cols * cellW + padX * 2);
    const h = Math.ceil(frame.rows * cellH + padY * 2);
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    let body = "";
    if (!isRgb) {
      for (let r = 0; r < frame.rows; r++) {
        const y = (padY + r * cellH + fontSize).toFixed(1);
        body += `<text x="${padX}" y="${y}" xml:space="preserve">${esc(frame.lines[r])}</text>\n`;
      }
    } else {
      for (let r = 0; r < frame.rows; r++) {
        const y = (padY + r * cellH + fontSize).toFixed(1);
        const line = frame.lines[r];
        const rowColors = frame.colors[r] || [];
        let spans = "";
        for (let c = 0; c < line.length; c++) {
          const ch = line[c];
          if (ch === " ") { spans += " "; continue; }
          const rgb = rowColors[c] || [245, 245, 247];
          spans += `<tspan fill="rgb(${rgb[0]},${rgb[1]},${rgb[2]})">${esc(ch)}</tspan>`;
        }
        body += `<text x="${padX}" y="${y}" xml:space="preserve">${spans}</text>\n`;
      }
    }

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="100%" height="100%" fill="${palette.bg}" />
  <g font-family="JetBrains Mono, Courier New, monospace" font-size="${fontSize}" font-weight="600" fill="${palette.fg}">
${body}  </g>
</svg>`;
  }

  global.AsciiEngine = {
    CHARSETS,
    PALETTES,
    convertSourceToAscii,
    renderFrameToCanvas,
    createDemoEyeCanvas,
    drawDemoEyeFrame,
    createDemoPortraitCanvas,
    buildStandaloneCardHtml,
    buildSvgExport,
  };
})(window);
