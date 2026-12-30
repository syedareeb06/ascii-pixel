/**
 * face-bg-processor.js — 100% client-side smart face detection & background removal.
 *
 * Behavior:
 *   - mode = "auto":
 *       1. Checks for a human face / portrait using:
 *            a) Native browser FaceDetector API (when available)
 *            b) Lazy-loaded MediaPipe Selfie Segmenter (accurate neural hair/face/shoulder mask)
 *            c) Fast pure-JS YCbCr skin-cluster + luminance-variance fallback (works 100% offline!)
 *       2. If a face / person IS detected → cleanly removes the background to pure black
 *          with soft feathered edges & subtle studio framing so the portrait pops in ASCII / 0–9!
 *       3. If NO face is detected (scenery, room, objects, text, macro) → keeps ALL things
 *          in the full scene untouched so the entire photo gets the ASCII / numbers effect!
 *   - mode = "remove": Always removes background (neural person mask if human, else edge-seeded matte).
 *   - mode = "keep":   Always keeps the full scene untouched.
 *
 * Privacy: Photos NEVER leave the user's device.
 */
(function (global) {
  "use strict";

  const MEDIAPIPE_BUNDLE = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18";
  const MEDIAPIPE_WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm";
  const SELFIE_MODEL_URL =
    "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/1/selfie_segmenter.tflite";

  let segmenterPromise = null;
  let segmenterFailed = false;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function withTimeout(promise, ms) {
    return Promise.race([
      promise,
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms)),
    ]);
  }

  async function getMediaPipeSegmenter() {
    if (segmenterFailed) return null;
    if (segmenterPromise) return segmenterPromise;
    segmenterPromise = (async () => {
      try {
        const vision = await withTimeout(import(/* @vite-ignore */ MEDIAPIPE_BUNDLE), 5500);
        const fileset = await withTimeout(vision.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM), 6000);
        const segmenter = await withTimeout(
          vision.ImageSegmenter.createFromOptions(fileset, {
            baseOptions: { modelAssetPath: SELFIE_MODEL_URL, delegate: "CPU" },
            outputCategoryMask: false,
            outputConfidenceMasks: true,
            runningMode: "IMAGE",
          }),
          9000
        );
        return segmenter;
      } catch (_err) {
        segmenterFailed = true;
        return null;
      }
    })();
    return segmenterPromise;
  }

  function drawToWorkCanvas(source, srcW, srcH, maxSide = 720) {
    const scale = Math.min(1, maxSide / Math.max(srcW, srcH, 1));
    const w = Math.max(16, Math.round(srcW * scale));
    const h = Math.max(16, Math.round(srcH * scale));
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(source, 0, 0, w, h);
    return c;
  }

  /**
   * Optional native Chrome/Edge FaceDetector API check.
   */
  async function tryNativeFaceDetector(workCanvas) {
    if (typeof global.FaceDetector !== "function") return null;
    try {
      const detector = new global.FaceDetector({ fastMode: true, maxDetectedFaces: 3 });
      const faces = await detector.detect(workCanvas);
      if (faces && faces.length > 0) {
        // Pick largest detected face box
        let best = faces[0].boundingBox;
        let bestArea = best.width * best.height;
        for (let i = 1; i < faces.length; i++) {
          const b = faces[i].boundingBox;
          const a = b.width * b.height;
          if (a > bestArea) {
            best = b;
            bestArea = a;
          }
        }
        return {
          x: best.x / workCanvas.width,
          y: best.y / workCanvas.height,
          w: best.width / workCanvas.width,
          h: best.height / workCanvas.height,
          count: faces.length,
        };
      }
      return null;
    } catch (_err) {
      return null;
    }
  }

  /**
   * Pure-JS offline face & skin-cluster heuristic (YCbCr skin range + luminance contrast).
   * Returns a normalized face box if a likely human face is detected, else null.
   */
  function detectFaceHeuristic(workCanvas) {
    const mw = 160;
    const mh = Math.max(24, Math.round((workCanvas.height / workCanvas.width) * mw));
    const mini = document.createElement("canvas");
    mini.width = mw;
    mini.height = mh;
    const mctx = mini.getContext("2d", { willReadFrequently: true });
    mctx.drawImage(workCanvas, 0, 0, mw, mh);
    const data = mctx.getImageData(0, 0, mw, mh).data;

    // 1. Build YCbCr skin likelihood grid (handles wide range of skin tones)
    const skin = new Uint8Array(mw * mh);
    const luma = new Float32Array(mw * mh);
    let totalSkin = 0;

    for (let i = 0, p = 0; i < data.length; i += 4, p++) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const y = 0.299 * r + 0.587 * g + 0.114 * b;
      const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
      const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
      luma[p] = y;

      // Inclusive YCbCr skin tone band (avoids bright white walls & pure black)
      const isSkin =
        y > 42 &&
        y < 242 &&
        cb >= 76 &&
        cb <= 129 &&
        cr >= 131 &&
        cr <= 178 &&
        r > g * 0.96 &&
        r > b * 1.04;
      if (isSkin) {
        skin[p] = 1;
        totalSkin++;
      }
    }

    const skinRatio = totalSkin / (mw * mh);
    // Reject frames with almost no skin (scenery/objects) or saturated orange walls
    if (skinRatio < 0.032 || skinRatio > 0.62) return null;

    // 2. Find connected component clusters (grid-step 2 for speed)
    const visited = new Uint8Array(mw * mh);
    let bestCluster = null;

    for (let sy = 0; sy < mh; sy += 2) {
      for (let sx = 0; sx < mw; sx += 2) {
        const idx = sy * mw + sx;
        if (!skin[idx] || visited[idx]) continue;

        const stack = [sx, sy];
        visited[idx] = 1;
        let count = 0;
        let minX = sx, maxX = sx, minY = sy, maxY = sy;
        let sumX = 0, sumY = 0;
        let sumL = 0, sumL2 = 0;

        while (stack.length) {
          const y = stack.pop();
          const x = stack.pop();
          const p = y * mw + x;
          count++;
          sumX += x;
          sumY += y;
          const lv = luma[p];
          sumL += lv;
          sumL2 += lv * lv;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;

          const nbs = [
            [x + 2, y], [x - 2, y], [x, y + 2], [x, y - 2],
          ];
          for (let k = 0; k < nbs.length; k++) {
            const nx = nbs[k][0], ny = nbs[k][1];
            if (nx < 0 || ny < 0 || nx >= mw || ny >= mh) continue;
            const ni = ny * mw + nx;
            if (skin[ni] && !visited[ni]) {
              visited[ni] = 1;
              stack.push(nx, ny);
            }
          }
        }

        const bw = maxX - minX + 2;
        const bh = maxY - minY + 2;
        const areaRatio = (count * 4) / (mw * mh);
        const aspect = bw / Math.max(1, bh);
        const fill = (count * 4) / Math.max(1, bw * bh);
        const meanL = sumL / count;
        const stdL = Math.sqrt(Math.max(0, sumL2 / count - meanL * meanL));

        // Face-like proportions: compact, decent eye/mouth/nose contrast, not a flat wall
        if (
          areaRatio >= 0.025 &&
          areaRatio <= 0.56 &&
          aspect >= 0.42 &&
          aspect <= 1.75 &&
          fill >= 0.36 &&
          stdL >= 16
        ) {
          // Prefer larger central/upper clusters
          const cx = sumX / count / mw;
          const cy = sumY / count / mh;
          const centerBonus = 1 - Math.hypot(cx - 0.5, cy - 0.44) * 0.7;
          const score = areaRatio * Math.max(0.25, centerBonus) * (0.7 + fill * 0.3);
          if (!bestCluster || score > bestCluster.score) {
            bestCluster = {
              x: minX / mw,
              y: minY / mh,
              w: bw / mw,
              h: bh / mh,
              cx,
              cy,
              areaRatio,
              score,
            };
          }
        }
      }
    }

    return bestCluster;
  }

  /**
   * Soft edge-aware feathering of a float confidence mask (0..1) into an alpha canvas
   * composited over pure obsidian black (#000000).
   */
  function compositeMaskOverBlack(workCanvas, maskFloat, maskW, maskH, feather = 0.35) {
    const w = workCanvas.width;
    const h = workCanvas.height;

    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = maskW;
    maskCanvas.height = maskH;
    const mctx = maskCanvas.getContext("2d");
    const mImg = mctx.createImageData(maskW, maskH);
    const md = mImg.data;

    const low = clamp(0.24 - feather * 0.14, 0.05, 0.45);
    const high = clamp(0.68 + feather * 0.16, 0.52, 0.95);
    const span = Math.max(0.05, high - low);

    for (let i = 0; i < maskW * maskH; i++) {
      const t = clamp((maskFloat[i] - low) / span, 0, 1);
      // Smoothstep curve for silky hair/shoulder transitions
      const alpha = Math.round(t * t * (3 - 2 * t) * 255);
      const j = i * 4;
      md[j] = 255;
      md[j + 1] = 255;
      md[j + 2] = 255;
      md[j + 3] = alpha;
    }
    mctx.putImageData(mImg, 0, 0);

    // Build feathered full-res alpha layer
    const alphaCanvas = document.createElement("canvas");
    alphaCanvas.width = w;
    alphaCanvas.height = h;
    const actx = alphaCanvas.getContext("2d");
    actx.filter = `blur(${Math.max(1.5, Math.min(8, Math.round(Math.min(w, h) * 0.008)))}px)`;
    actx.drawImage(maskCanvas, 0, 0, w, h);
    actx.filter = "none";

    // Cut out subject
    const cut = document.createElement("canvas");
    cut.width = w;
    cut.height = h;
    const cctx = cut.getContext("2d");
    cctx.drawImage(workCanvas, 0, 0);
    cctx.globalCompositeOperation = "destination-in";
    cctx.drawImage(alphaCanvas, 0, 0);
    cctx.globalCompositeOperation = "source-over";

    // Composite cleanly over pure black studio backdrop
    const out = document.createElement("canvas");
    out.width = w;
    out.height = h;
    const octx = out.getContext("2d");
    octx.fillStyle = "#000000";
    octx.fillRect(0, 0, w, h);
    octx.drawImage(cut, 0, 0);

    return out;
  }

  /**
   * Pure-JS border-seeded adaptive background flood-fill (works 100% offline!).
   * Removes uniform or gradient studio/wall/sky backgrounds connected to the frame border
   * while protecting the interior face / subject region.
   */
  function buildBorderMatteMask(workCanvas, faceBox) {
    const mw = 192;
    const mh = Math.max(24, Math.round((workCanvas.height / workCanvas.width) * mw));
    const mini = document.createElement("canvas");
    mini.width = mw;
    mini.height = mh;
    const mctx = mini.getContext("2d", { willReadFrequently: true });
    mctx.drawImage(workCanvas, 0, 0, mw, mh);
    const data = mctx.getImageData(0, 0, mw, mh).data;

    // Sample border colors to estimate background palette
    const bgSamples = [];
    const step = 4;
    for (let x = 0; x < mw; x += step) {
      bgSamples.push((0 * mw + x) * 4);
      bgSamples.push(((mh - 1) * mw + x) * 4);
    }
    for (let y = 0; y < mh; y += step) {
      bgSamples.push((y * mw + 0) * 4);
      bgSamples.push((y * mw + (mw - 1)) * 4);
    }

    // Compute per-pixel minimum RGB distance to any border cluster (quantized to top 6 hues)
    const buckets = new Map();
    bgSamples.forEach((idx) => {
      const r = data[idx], g = data[idx + 1], b = data[idx + 2];
      const key = `${r >> 5},${g >> 5},${b >> 5}`;
      const entry = buckets.get(key) || { r: 0, g: 0, b: 0, n: 0 };
      entry.r += r; entry.g += g; entry.b += b; entry.n++;
      buckets.set(key, entry);
    });
    const palette = Array.from(buckets.values())
      .sort((a, b) => b.n - a.n)
      .slice(0, 6)
      .map((e) => [e.r / e.n, e.g / e.n, e.b / e.n]);

    const colorDist = (r, g, b) => {
      let minD = 999;
      for (let i = 0; i < palette.length; i++) {
        const dr = r - palette[i][0];
        const dg = g - palette[i][1];
        const db = b - palette[i][2];
        const d = Math.sqrt(dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11);
        if (d < minD) minD = d;
      }
      return minD;
    };

    // Protected ellipse inside detected face (never erase eyes/cheeks!)
    const fcx = faceBox ? (faceBox.x + faceBox.w * 0.5) * mw : mw * 0.5;
    const fcy = faceBox ? (faceBox.y + faceBox.h * 0.52) * mh : mh * 0.45;
    const frx = faceBox ? Math.max(14, faceBox.w * mw * 0.56) : mw * 0.22;
    const fry = faceBox ? Math.max(18, faceBox.h * mh * 0.58) : mh * 0.28;

    const isProtected = (x, y) => {
      if (!faceBox) return false;
      const dx = (x - fcx) / frx;
      const dy = (y - fcy) / fry;
      return dx * dx + dy * dy <= 0.85;
    };

    // BFS flood fill from all 4 edges with smooth distance tolerance
    const bgMask = new Uint8Array(mw * mh); // 1 = background
    const queue = [];
    const thresh = faceBox ? 30 : 24;

    const trySeed = (x, y) => {
      const p = y * mw + x;
      if (bgMask[p] || isProtected(x, y)) return;
      const i = p * 4;
      if (colorDist(data[i], data[i + 1], data[i + 2]) <= thresh + 14) {
        bgMask[p] = 1;
        queue.push(x, y);
      }
    };

    for (let x = 0; x < mw; x++) { trySeed(x, 0); trySeed(x, mh - 1); }
    for (let y = 0; y < mh; y++) { trySeed(0, y); trySeed(mw - 1, y); }

    let head = 0;
    while (head < queue.length) {
      const x = queue[head++];
      const y = queue[head++];
      const pi = (y * mw + x) * 4;
      const pr = data[pi], pg = data[pi + 1], pb = data[pi + 2];

      const nbs = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];
      for (let k = 0; k < 4; k++) {
        const nx = nbs[k][0], ny = nbs[k][1];
        if (nx < 0 || ny < 0 || nx >= mw || ny >= mh) continue;
        const np = ny * mw + nx;
        if (bgMask[np] || isProtected(nx, ny)) continue;
        const ni = np * 4;
        const nr = data[ni], ng = data[ni + 1], nb = data[ni + 2];
        const dPal = colorDist(nr, ng, nb);
        const dStep = Math.hypot((nr - pr) * 0.55, (ng - pg) * 0.77, (nb - pb) * 0.33);
        if (dPal <= thresh && dStep <= 15) {
          bgMask[np] = 1;
          queue.push(nx, ny);
        }
      }
    }

    // Build foreground confidence float mask
    const conf = new Float32Array(mw * mh);
    let fgCount = 0;
    for (let y = 0; y < mh; y++) {
      for (let x = 0; x < mw; x++) {
        const p = y * mw + x;
        let v = bgMask[p] ? 0 : 1;
        // If we have a faceBox, gently vignette far-side clutter outside head+shoulders silhouette
        if (faceBox && v > 0) {
          const sx = (x - fcx) / (frx * 1.95);
          const sy = (y - (fcy + fry * 0.55)) / (fry * 2.15);
          const dist = Math.hypot(sx, sy);
          if (dist > 1.0) {
            v = clamp(1 - (dist - 1.0) * 1.4, 0, 1);
          }
        }
        conf[p] = v;
        if (v > 0.5) fgCount++;
      }
    }

    return {
      conf,
      maskW: mw,
      maskH: mh,
      coverage: fgCount / (mw * mh),
    };
  }

  /**
   * Subtle studio tonal lift so dark/flat pasted photos read crisply in 0–9 digits & ASCII.
   */
  function applyStudioContrast(canvas) {
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;

    // Sample non-black histogram percentiles (2%..98%)
    const hist = new Uint32Array(256);
    let counted = 0;
    for (let i = 0; i < d.length; i += 16) {
      const l = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
      if (l > 4) {
        hist[l]++;
        counted++;
      }
    }
    if (counted < 60) return canvas;

    let acc = 0, lo = 0, hi = 255;
    for (let i = 0; i < 256; i++) {
      acc += hist[i];
      if (acc >= counted * 0.03) { lo = i; break; }
    }
    acc = 0;
    for (let i = 255; i >= 0; i--) {
      acc += hist[i];
      if (acc >= counted * 0.02) { hi = i; break; }
    }
    if (hi - lo < 40 || (lo < 12 && hi > 235)) return canvas;

    const span = Math.max(1, hi - lo);
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      if (r <= 2 && g <= 2 && b <= 2) continue;
      // Blend 65% normalized + 35% original so highlights stay natural
      d[i] = clamp(Math.round(r * 0.35 + ((r - lo) / span) * 255 * 0.65), 0, 255);
      d[i + 1] = clamp(Math.round(g * 0.35 + ((g - lo) / span) * 255 * 0.65), 0, 255);
      d[i + 2] = clamp(Math.round(b * 0.35 + ((b - lo) / span) * 255 * 0.65), 0, 255);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  /**
   * Main entry: process any uploaded or pasted image!
   */
  async function processImage(source, srcW, srcH, options = {}) {
    const mode = options.mode || "auto"; // "auto" | "remove" | "keep"
    const feather = options.feather ?? 0.35;
    const workCanvas = drawToWorkCanvas(source, srcW, srcH, 760);

    // Explicitly keep full scene
    if (mode === "keep") {
      applyStudioContrast(workCanvas);
      return {
        canvas: workCanvas,
        modeUsed: "keep",
        hasFace: false,
        method: "full-scene",
        label: "Full scene kept",
      };
    }

    // 1. Check for face (native FaceDetector + fast offline heuristic)
    let faceBox = await tryNativeFaceDetector(workCanvas);
    const heuristicFace = faceBox ? null : detectFaceHeuristic(workCanvas);
    if (!faceBox && heuristicFace) faceBox = heuristicFace;

    // 2. Try neural MediaPipe Selfie Segmenter (accurate hair/face/shoulder mask!)
    const segmenter = await getMediaPipeSegmenter();
    if (segmenter) {
      try {
        const result = segmenter.segment(workCanvas);
        const mask = result?.confidenceMasks?.[0];
        if (mask) {
          const mw = mask.width;
          const mh = mask.height;
          const floats = mask.getAsFloat32Array();
          let fg = 0;
          for (let i = 0; i < floats.length; i++) {
            if (floats[i] > 0.5) fg++;
          }
          const coverage = fg / Math.max(1, floats.length);
          mask.close?.();

          // Person clearly present (not empty room and not 99% wall)
          const personDetected = coverage >= 0.055 && coverage <= 0.94;
          if (personDetected) {
            const cutCanvas = compositeMaskOverBlack(workCanvas, floats, mw, mh, feather);
            applyStudioContrast(cutCanvas);
            return {
              canvas: cutCanvas,
              modeUsed: "remove",
              hasFace: true,
              coverage,
              method: "mediapipe-selfie",
              faceBox,
              label: faceBox ? "Face found · BG removed" : "Person found · BG removed",
            };
          }

          // No person found in Auto mode → keep the ENTIRE background/scene!
          if (mode === "auto" && !faceBox) {
            applyStudioContrast(workCanvas);
            return {
              canvas: workCanvas,
              modeUsed: "keep",
              hasFace: false,
              coverage,
              method: "full-scene",
              label: "No face · Full scene",
            };
          }
        }
      } catch (_err) {
        // Fall through smoothly to offline heuristic
      }
    }

    // 3. Offline fallback path:
    //    - In "auto" mode: ONLY remove BG if a face was detected!
    //    - In "remove" mode: ALWAYS apply edge-seeded cutout matte!
    if (mode === "auto" && !faceBox) {
      applyStudioContrast(workCanvas);
      return {
        canvas: workCanvas,
        modeUsed: "keep",
        hasFace: false,
        method: "full-scene",
        label: "No face · Full scene",
      };
    }

    const matte = buildBorderMatteMask(workCanvas, faceBox);
    // Avoid accidentally erasing 95% of an image if heuristic misfired on a warm sunset
    if (matte.coverage < 0.06 || matte.coverage > 0.96) {
      applyStudioContrast(workCanvas);
      return {
        canvas: workCanvas,
        modeUsed: "keep",
        hasFace: Boolean(faceBox),
        method: "full-scene",
        label: "Full scene kept",
      };
    }

    const cutCanvas = compositeMaskOverBlack(workCanvas, matte.conf, matte.maskW, matte.maskH, feather);
    applyStudioContrast(cutCanvas);
    return {
      canvas: cutCanvas,
      modeUsed: "remove",
      hasFace: Boolean(faceBox),
      coverage: matte.coverage,
      method: faceBox ? "offline-face-matte" : "offline-edge-matte",
      faceBox,
      label: faceBox ? "Face found · BG removed" : "BG removed",
    };
  }

  global.FaceBgProcessor = {
    processImage,
    detectFaceHeuristic,
  };
})(window);
