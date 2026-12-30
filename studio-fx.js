/**
 * studio-fx.js — React Bits Interactive Animation Controller (Zero-Build Vanilla Edition)
 * Faithful vanilla JS ports from the local React Bits archive:
 *   - Particles      (2D ambient stardust with cursor parallax, twinkle & click ripples)
 *   - ClickSpark     (star / streak / line / dot spark bursts + ring pulse)
 *   - SpotlightCard  (interior radial light + XOR-masked border glow + press flare)
 *   - BorderGlow     (cursor-angle conic-masked mesh border + edge bloom + sweep)
 *   - GlareHover     (diagonal specular sheen sweep on hover)
 *   - DecryptedText  (ASCII glyph scramble-to-text reveal)
 *   - Magnet         (spring-eased magnetic pull on focal buttons)
 *   - Sliding Pill   (smooth mode switcher active pill + range progress fill)
 */
(function (global) {
  "use strict";

  const REDUCED =
    typeof window !== "undefined" &&
    (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);

  const THEMES = {
    // ASCII color modes
    mono:   { accent: "#e4e4ec", hsl: "240deg 14% 88%", g1: "#f4f4f6", g2: "#a1a1b5", g3: "#7dd3fc", rgb: "235, 238, 248" },
    rgb:    { accent: "#ff7ab8", hsl: "328deg 100% 72%", g1: "#ff5e7e", g2: "#ffd166", g3: "#4cc9f0", rgb: "255, 210, 232" },
    rose:   { accent: "#ff8fa3", hsl: "349deg 100% 78%", g1: "#ff5e8e", g2: "#fda4af", g3: "#c084fc", rgb: "255, 198, 212" },
    cyan:   { accent: "#7dd3fc", hsl: "199deg 95% 74%", g1: "#38bdf8", g2: "#a5f3fc", g3: "#818cf8", rgb: "186, 230, 253" },
    amber:  { accent: "#fbbf24", hsl: "43deg 96% 56%",  g1: "#fbbf24", g2: "#fb7185", g3: "#fde68a", rgb: "253, 230, 170" },
    matrix: { accent: "#34d399", hsl: "158deg 64% 52%", g1: "#34d399", g2: "#22d3ee", g3: "#a3e635", rgb: "167, 243, 208" },
    // Word Templates
    words:   { accent: "#ff5ca8", hsl: "332deg 100% 68%", g1: "#ff5ca8", g2: "#c084fc", g3: "#38bdf8", rgb: "255, 196, 224" },
    heart:   { accent: "#ff72ab", hsl: "336deg 100% 72%", g1: "#ff4f7a", g2: "#ff99ca", g3: "#c084fc", rgb: "255, 204, 226" },
    lilies:  { accent: "#ff8cc0", hsl: "332deg 100% 77%", g1: "#ff8cc0", g2: "#f5d0fe", g3: "#93c5fd", rgb: "255, 216, 236" },
    letter:  { accent: "#ff4f7a", hsl: "345deg 100% 65%", g1: "#ff2e62", g2: "#ff8fa3", g3: "#fbbf24", rgb: "255, 194, 210" },
    bouquet: { accent: "#ff9b7a", hsl: "15deg 100% 74%",  g1: "#ff705c", g2: "#fbbf24", g3: "#f472b6", rgb: "255, 214, 196" },
    morpho:  { accent: "#58b8ff", hsl: "205deg 100% 67%", g1: "#38bdf8", g2: "#818cf8", g3: "#e879f9", rgb: "184, 224, 255" },
    knight:  { accent: "#ff5f7e", hsl: "348deg 100% 69%", g1: "#fb7185", g2: "#fde68a", g3: "#c084fc", rgb: "255, 214, 224" },
  };

  let activeTheme = THEMES.mono;
  let particleRgb = activeTheme.rgb;

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const smoothstep = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInCubic = (t) => t * t * t;

  /* ---------- 1. Ambient Particles Canvas (Zero WebGL) ---------- */

  const particlesEngine = {
    canvas: null,
    ctx: null,
    list: [],
    bursts: [],
    pointer: { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: false },
    raf: 0,
    w: 0,
    h: 0,
    dpr: 1,

    init() {
      if (REDUCED) return;
      const c = document.createElement("canvas");
      c.id = "fxParticlesCanvas";
      c.className = "fx-particles-canvas";
      c.setAttribute("aria-hidden", "true");
      document.body.prepend(c);
      this.canvas = c;
      this.ctx = c.getContext("2d");
      this.resize();
      this.seed();

      window.addEventListener("resize", () => this.resize());
      window.addEventListener(
        "pointermove",
        (e) => {
          this.pointer.tx = e.clientX / Math.max(1, window.innerWidth);
          this.pointer.ty = e.clientY / Math.max(1, window.innerHeight);
          this.pointer.active = true;
        },
        { passive: true }
      );
      window.addEventListener("pointerdown", (e) => {
        if (this.bursts.length > 3) this.bursts.shift();
        this.bursts.push({ x: e.clientX, y: e.clientY, start: performance.now() });
      });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden && this.raf) {
          cancelAnimationFrame(this.raf);
          this.raf = 0;
        } else if (!document.hidden && !this.raf) {
          this.loop(performance.now());
        }
      });

      this.loop(performance.now());
    },

    resize() {
      if (!this.canvas) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = Math.floor(this.w * this.dpr);
      this.canvas.height = Math.floor(this.h * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    },

    seed() {
      const count = clamp(Math.floor((this.w * this.h) / 21000), 34, 72);
      this.list = Array.from({ length: count }, () => ({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        z: 0.25 + Math.random() * 0.85,
        r: 0.7 + Math.random() * 1.45,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -0.04 - Math.random() * 0.14,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.2,
        sparkle: Math.random() > 0.78,
      }));
    },

    loop(now) {
      this.raf = requestAnimationFrame((t) => this.loop(t));
      const ctx = this.ctx;
      if (!ctx) return;

      this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.04;
      this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.04;
      const px = (this.pointer.x - 0.5) * 28;
      const py = (this.pointer.y - 0.5) * 20;

      ctx.clearRect(0, 0, this.w, this.h);

      // Update active shockwave bursts
      this.bursts = this.bursts.filter((b) => now - b.start < 1200);
      const tSec = now * 0.001;

      for (let i = 0; i < this.list.length; i++) {
        const p = this.list[i];
        p.x += p.vx * p.z;
        p.y += p.vy * p.z;
        if (p.y < -12) { p.y = this.h + 12; p.x = Math.random() * this.w; }
        if (p.x < -12) p.x = this.w + 12;
        if (p.x > this.w + 12) p.x = -12;

        let drawX = p.x - px * p.z;
        let drawY = p.y - py * p.z;
        let flash = 0;

        for (let j = 0; j < this.bursts.length; j++) {
          const b = this.bursts[j];
          const prog = (now - b.start) / 1200;
          const dx = drawX - b.x;
          const dy = drawY - b.y;
          const dist = Math.hypot(dx, dy) || 1;
          const radius = prog * 360;
          const wave = Math.exp(-Math.pow((dist - radius) / 48, 2));
          const fade = (1 - prog) * (1 - prog);
          drawX += (dx / dist) * wave * fade * 26;
          drawY += (dy / dist) * wave * fade * 26;
          flash += wave * fade;
        }

        const twinkle = 0.55 + 0.45 * Math.sin(tSec * p.speed + p.phase);
        const alpha = clamp((0.12 + p.z * 0.28) * twinkle + flash * 0.45, 0, 0.9);
        const r = p.r * (0.65 + p.z * 0.45) * (1 + flash * 0.5);

        if (p.sparkle) {
          ctx.fillStyle = `rgba(${particleRgb}, ${alpha * 0.25})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, r * 3.1, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(drawX, drawY - r * 2.1);
          ctx.quadraticCurveTo(drawX + r * 0.25, drawY - r * 0.25, drawX + r * 2.1, drawY);
          ctx.quadraticCurveTo(drawX + r * 0.25, drawY + r * 0.25, drawX, drawY + r * 2.1);
          ctx.quadraticCurveTo(drawX - r * 0.25, drawY + r * 0.25, drawX - r * 2.1, drawY);
          ctx.quadraticCurveTo(drawX - r * 0.25, drawY - r * 0.25, drawX, drawY - r * 2.1);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${particleRgb}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
  };

  /* ---------- 2. ClickSpark Engine (Exact React Bits Port) ---------- */

  const starPath = (ctx, x, y, radius, rotation) => {
    const pinch = radius * 0.16;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(rotation) * radius, y + Math.sin(rotation) * radius);
    for (let i = 1; i <= 4; i++) {
      const a = rotation + (i * Math.PI) / 2;
      const mid = a - Math.PI / 4;
      ctx.quadraticCurveTo(
        x + Math.cos(mid) * pinch,
        y + Math.sin(mid) * pinch,
        x + Math.cos(a) * radius,
        y + Math.sin(a) * radius
      );
    }
    ctx.closePath();
  };

  const sparkEngine = {
    canvas: null,
    ctx: null,
    bursts: [],
    raf: 0,
    w: 0,
    h: 0,

    init() {
      if (REDUCED) return;
      const c = document.createElement("canvas");
      c.id = "fxSparkCanvas";
      c.className = "fx-spark-canvas";
      c.setAttribute("aria-hidden", "true");
      document.body.appendChild(c);
      this.canvas = c;
      this.ctx = c.getContext("2d");
      this.resize();
      window.addEventListener("resize", () => this.resize());

      document.addEventListener(
        "pointerdown",
        (e) => {
          const interactive = e.target.closest?.(
            "button, .upload-box, .tpl-card, .mode-tab, .chip, .swatch, .dock-btn, .intro-screen"
          );
          if (!interactive) return;
          if (interactive.id === "introScreen") {
            this.burst(e.clientX, e.clientY, {
              count: 14,
              radius: 78,
              size: 16,
              shape: "star",
              ring: true,
              glow: 0.9,
              duration: 720,
              colors: ["#ffffff", "#ff99ca", "#c084fc", "#7dd3fc"],
            });
          } else if (interactive.classList.contains("btn-primary") || interactive.classList.contains("splash-btn")) {
            this.burst(e.clientX, e.clientY, {
              count: 10,
              radius: 44,
              size: 11,
              shape: "star",
              ring: true,
              glow: 0.75,
              duration: 560,
              colors: ["#ffffff", activeTheme.accent, activeTheme.g2],
            });
          } else {
            this.burst(e.clientX, e.clientY, {
              count: 7,
              radius: 28,
              size: 8.5,
              shape: "line",
              ring: false,
              glow: 0.45,
              duration: 400,
              colors: ["#ffffff", activeTheme.accent],
            });
          }
        },
        { passive: true }
      );
    },

    resize() {
      if (!this.canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = Math.floor(this.w * dpr);
      this.canvas.height = Math.floor(this.h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },

    burst(x, y, opts = {}) {
      if (REDUCED || !this.ctx) return;
      const count = opts.count || 8;
      const colors = opts.colors || ["#ffffff", activeTheme.accent];
      const radius = opts.radius || 32;
      const size = opts.size || 10;
      const duration = opts.duration || 460;
      const shape = opts.shape || "line";
      const glow = opts.glow ?? 0.5;
      const ring = Boolean(opts.ring);

      const sparks = Array.from({ length: count }, (_, i) => {
        const baseAngle = (Math.PI * 2 * i) / count;
        const jitter = (Math.random() - 0.5) * 0.42;
        return {
          angle: baseAngle + jitter,
          reach: 0.72 + Math.random() * 0.46,
          scale: 0.75 + Math.random() * 0.5,
          life: 0.8 + Math.random() * 0.35,
          spin: (Math.random() - 0.5) * 2.2,
          color: colors[i % colors.length],
        };
      });

      if (this.bursts.length >= 20) this.bursts.shift();
      this.bursts.push({
        x,
        y,
        start: performance.now(),
        radius,
        size,
        duration,
        shape,
        glow,
        ring,
        width: 1.8,
        sparks,
      });

      if (!this.raf) this.raf = requestAnimationFrame((t) => this.tick(t));
    },

    tick(now) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);

      const alive = [];
      for (const b of this.bursts) {
        const elapsed = now - b.start;
        let any = false;

        if (b.ring) {
          const rp = elapsed / (b.duration * 0.82);
          if (rp < 1) {
            any = true;
            const r = 4 + b.radius * 0.65 * easeOutCubic(rp);
            ctx.save();
            ctx.globalAlpha = Math.pow(1 - rp, 2) * 0.62;
            ctx.strokeStyle = b.sparks[0]?.color || "#ffffff";
            ctx.lineWidth = Math.max(0.6, 1.8 * (1 - rp));
            ctx.beginPath();
            ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }

        for (const s of b.sparks) {
          const life = b.duration * s.life;
          const p = elapsed / life;
          if (p >= 1) continue;
          any = true;

          const e = easeOutCubic(clamp(p, 0, 1));
          const dist = b.radius * s.reach * e;
          const fade = 1 - smoothstep(b.shape === "line" ? 0.55 : 0.68, 1, p);
          if (fade <= 0) continue;

          ctx.save();
          ctx.fillStyle = s.color;
          ctx.strokeStyle = s.color;

          if (b.shape === "star") {
            const sx = b.x + Math.cos(s.angle) * dist;
            const sy = b.y + Math.sin(s.angle) * dist;
            const twinkle = Math.pow(Math.sin(Math.PI * clamp(p * 1.1, 0, 1)), 0.7);
            const r = b.size * 0.56 * s.scale * twinkle;
            const rot = s.angle + s.spin * p * Math.PI * 0.5;
            if (r > 0.1) {
              if (b.glow > 0) {
                ctx.globalAlpha = fade * 0.22 * b.glow;
                ctx.beginPath();
                ctx.arc(sx, sy, r * 1.6, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.globalAlpha = fade;
              starPath(ctx, sx, sy, r, rot);
              ctx.fill();
            }
          } else {
            const len = b.size * s.scale * Math.pow(1 - p, 1.5);
            const x1 = b.x + Math.cos(s.angle) * dist;
            const y1 = b.y + Math.sin(s.angle) * dist;
            const x2 = b.x + Math.cos(s.angle) * (dist + Math.max(0.5, len));
            const y2 = b.y + Math.sin(s.angle) * (dist + Math.max(0.5, len));
            ctx.lineCap = "round";
            if (b.glow > 0) {
              ctx.globalAlpha = fade * 0.16 * b.glow;
              ctx.lineWidth = b.width * 4;
              ctx.beginPath();
              ctx.moveTo(x1, y1);
              ctx.lineTo(x2, y2);
              ctx.stroke();
            }
            ctx.globalAlpha = fade;
            ctx.lineWidth = b.width * s.scale;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          }
          ctx.restore();
        }

        if (any) alive.push(b);
      }

      this.bursts = alive;
      if (this.bursts.length) {
        this.raf = requestAnimationFrame((t) => this.tick(t));
      } else {
        this.raf = 0;
      }
    },
  };

  /* ---------- 3. SpotlightCard Controller ---------- */

  const spotlightItems = new Set();

  function bindSpotlight(el, proximity = 64) {
    if (!el || spotlightItems.has(el)) return;
    spotlightItems.add(el);
    el.classList.add("rb-spotlight");

    el.addEventListener("pointerdown", () => {
      el.style.setProperty("--spot-flare", "1");
      setTimeout(() => el.style.setProperty("--spot-flare", "0"), 220);
    });
    el.dataset.rbProximity = String(proximity);
  }

  let spotPointer = { x: -9999, y: -9999, active: false };
  let spotRaf = 0;

  function updateSpotlights() {
    spotRaf = 0;
    for (const el of spotlightItems) {
      if (!el.isConnected || el.offsetParent === null) continue;
      const rect = el.getBoundingClientRect();
      const prox = Number(el.dataset.rbProximity || 64);
      const x = spotPointer.x - rect.left;
      const y = spotPointer.y - rect.top;
      const gap = Math.hypot(Math.max(0, -x, x - rect.width), Math.max(0, -y, y - rect.height));
      let presence = 0;
      if (spotPointer.active) {
        if (gap === 0) presence = 1;
        else if (gap < prox) presence = Math.pow(1 - gap / prox, 2);
      }
      el.style.setProperty("--spot-x", `${x.toFixed(1)}px`);
      el.style.setProperty("--spot-y", `${y.toFixed(1)}px`);
      el.style.setProperty("--spot-presence", presence.toFixed(3));
    }
  }

  function initSpotlightTracker() {
    if (REDUCED) return;
    window.addEventListener(
      "pointermove",
      (e) => {
        spotPointer.x = e.clientX;
        spotPointer.y = e.clientY;
        spotPointer.active = true;
        if (!spotRaf) spotRaf = requestAnimationFrame(updateSpotlights);
      },
      { passive: true }
    );
    document.addEventListener("pointerleave", () => {
      spotPointer.active = false;
      if (!spotRaf) spotRaf = requestAnimationFrame(updateSpotlights);
    });
  }

  /* ---------- 4. BorderGlow Controller (Exact Angle + Edge Proximity) ---------- */

  function bindBorderGlow(el) {
    if (!el || el.dataset.rbBorderGlow === "1") return;
    el.dataset.rbBorderGlow = "1";
    el.classList.add("rb-border-glow");

    if (!el.querySelector(":scope > .rb-edge-light")) {
      const edge = document.createElement("span");
      edge.className = "rb-edge-light";
      edge.setAttribute("aria-hidden", "true");
      el.prepend(edge);
    }

    el.addEventListener(
      "pointermove",
      (e) => {
        const rect = el.getBoundingClientRect();
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const dx = e.clientX - rect.left - cx;
        const dy = e.clientY - rect.top - cy;

        let kx = Infinity;
        let ky = Infinity;
        if (dx !== 0) kx = cx / Math.abs(dx);
        if (dy !== 0) ky = cy / Math.abs(dy);
        const proximity = clamp(1 / Math.min(kx, ky), 0, 1);

        let deg = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
        if (deg < 0) deg += 360;

        el.style.setProperty("--edge-proximity", (proximity * 100).toFixed(2));
        el.style.setProperty("--cursor-angle", `${deg.toFixed(2)}deg`);
      },
      { passive: true }
    );
  }

  function sweepBorderGlow(el) {
    if (!el || REDUCED) return;
    el.classList.add("rb-sweep-active");
    const angleStart = 110;
    const angleEnd = 470;
    const total = 2600;
    const t0 = performance.now();

    function frame(now) {
      const elapsed = now - t0;
      const p = clamp(elapsed / total, 0, 1);
      const angle =
        p < 0.5
          ? angleStart + (angleEnd - angleStart) * 0.5 * easeInCubic(p * 2)
          : angleStart + (angleEnd - angleStart) * (0.5 + 0.5 * easeOutCubic((p - 0.5) * 2));
      const prox = p < 0.2 ? (p / 0.2) * 100 : p > 0.72 ? ((1 - p) / 0.28) * 100 : 100;
      el.style.setProperty("--cursor-angle", `${angle.toFixed(1)}deg`);
      el.style.setProperty("--edge-proximity", prox.toFixed(1));
      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        el.classList.remove("rb-sweep-active");
        el.style.setProperty("--edge-proximity", "0");
      }
    }
    requestAnimationFrame(frame);
  }

  /* ---------- 5. GlareHover Helper ---------- */

  function bindGlare(el) {
    if (!el || el.dataset.rbGlare === "1") return;
    el.dataset.rbGlare = "1";
    el.classList.add("rb-glare");
    const streak = document.createElement("span");
    streak.className = "rb-glare-streak";
    streak.setAttribute("aria-hidden", "true");
    el.appendChild(streak);
  }

  /* ---------- 6. DecryptedText (Exact Scramble-to-Reveal) ---------- */

  const SCRAMBLE_GLYPHS = ".:-=+*#%@$&/\\|<>01";

  function scramble(el, finalText, opts = {}) {
    if (!el) return;
    const target = String(finalText ?? el.textContent);
    if (REDUCED) {
      el.textContent = target;
      return;
    }
    const chars = Array.from(target);
    const stepMs = opts.speed || 32;
    const cycles = opts.cycles || 8;
    let frame = 0;

    if (el._rbScrambleTimer) clearInterval(el._rbScrambleTimer);
    el._rbScrambleTimer = setInterval(() => {
      frame++;
      const progress = frame / cycles;
      const revealedCount = Math.floor(progress * chars.length);
      const out = chars
        .map((ch, idx) => {
          if (ch === " ") return " ";
          if (idx < revealedCount || frame >= cycles) return ch;
          return SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
        })
        .join("");
      el.textContent = out;
      if (frame >= cycles) {
        clearInterval(el._rbScrambleTimer);
        el._rbScrambleTimer = null;
        el.textContent = target;
      }
    }, stepMs);
  }

  /* ---------- 7. Magnet Button Controller ---------- */

  function bindMagnet(el, strength = 0.22, maxOffset = 7) {
    if (!el || REDUCED || el.dataset.rbMagnet === "1") return;
    el.dataset.rbMagnet = "1";

    let x = 0, y = 0, vx = 0, vy = 0, tx = 0, ty = 0;
    let raf = 0;

    const tick = () => {
      const stiffness = 0.16;
      const damping = 0.72;
      vx = (vx + (tx - x) * stiffness) * damping;
      vy = (vy + (ty - y) * stiffness) * damping;
      x += vx;
      y += vy;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      if (Math.abs(tx - x) > 0.05 || Math.abs(ty - y) > 0.05 || Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
        if (tx === 0 && ty === 0) el.style.transform = "";
      }
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    el.addEventListener("pointermove", (e) => {
      const rect = el.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      tx = clamp(dx * strength, -maxOffset, maxOffset);
      ty = clamp(dy * strength, -maxOffset, maxOffset);
      wake();
    });

    el.addEventListener("pointerleave", () => {
      tx = 0;
      ty = 0;
      wake();
    });
  }

  /* ---------- 8. Mode Switcher Sliding Pill & Range Fill ---------- */

  function syncTabPill() {
    const nav = document.querySelector(".mode-switch");
    if (!nav) return;
    let pill = nav.querySelector(".rb-tab-pill");
    if (!pill) {
      pill = document.createElement("span");
      pill.className = "rb-tab-pill";
      pill.setAttribute("aria-hidden", "true");
      nav.prepend(pill);
      nav.classList.add("has-pill");
    }
    const active = nav.querySelector(".mode-tab.active");
    if (!active) return;
    const navRect = nav.getBoundingClientRect();
    const actRect = active.getBoundingClientRect();
    if (!actRect.width) return;
    pill.style.width = `${actRect.width.toFixed(1)}px`;
    pill.style.transform = `translate3d(${(actRect.left - navRect.left - 3).toFixed(1)}px, 0, 0)`;
  }

  function syncRanges() {
    document.querySelectorAll('input[type="range"]').forEach((r) => {
      const min = Number(r.min || 0);
      const max = Number(r.max || 100);
      const val = Number(r.value || 0);
      const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
      r.style.setProperty("--range-pct", `${clamp(pct, 0, 100).toFixed(1)}%`);
    });
  }

  /* ---------- 9. Stagger Panels & Theme Accent Sync ---------- */

  function staggerPanels(container) {
    if (!container || REDUCED) return;
    const items = container.querySelectorAll(".panel, .tpl-card");
    items.forEach((el, idx) => {
      el.classList.remove("rb-stagger-in");
      void el.offsetWidth;
      el.style.setProperty("--rb-delay", `${Math.min(idx * 42, 260)}ms`);
      el.classList.add("rb-stagger-in");
    });
  }

  function setTheme(key) {
    const t = THEMES[key] || THEMES.mono;
    activeTheme = t;
    particleRgb = t.rgb;
    const root = document.documentElement.style;
    root.setProperty("--rb-accent", t.accent);
    root.setProperty("--rb-glow-hsl", t.hsl);
    root.setProperty("--rb-g1", t.g1);
    root.setProperty("--rb-g2", t.g2);
    root.setProperty("--rb-g3", t.g3);
    root.setProperty("--rb-particle-rgb", t.rgb);
  }

  function decorateCards() {
    document.querySelectorAll(".tpl-card, .preset-btn").forEach((card) => {
      bindSpotlight(card, 38);
      bindGlare(card);
    });
  }

  /* ---------- Boot ---------- */

  function init() {
    particlesEngine.init();
    sparkEngine.init();
    initSpotlightTracker();

    // Spotlight on sidebar panels & upload box
    document.querySelectorAll(".panel").forEach((p) => bindSpotlight(p, 72));
    bindSpotlight(document.getElementById("uploadLabel"), 54);
    bindGlare(document.getElementById("uploadLabel"));

    // BorderGlow on centerpiece stage frame & share modal
    bindBorderGlow(document.getElementById("canvasFrame"));
    bindBorderGlow(document.querySelector("#shareModal .modal"));

    // GlareHover on primary action buttons
    ["btnShareTop", "btnShareMain", "btnSplashOpen", "btnCreateOwn"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) bindGlare(el);
    });

    // StarBorder rotating starlight accent on focal CTAs
    ["btnShareMain", "btnSplashOpen"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.add("rb-star-border");
    });

    // Magnetic micro-interaction on focal buttons
    bindMagnet(document.getElementById("btnShareTop"), 0.2, 6);
    bindMagnet(document.getElementById("btnSplashOpen"), 0.24, 9);

    // ShinyText sheen on brand & intro & splash headings
    document.querySelector(".intro-title")?.classList.add("rb-shiny");
    document.querySelector(".brand-name")?.classList.add("rb-shiny");
    document.querySelector(".splash-kicker")?.classList.add("rb-shiny");
    document.querySelector(".splash-name")?.classList.add("rb-shiny");

    // Subtle DecryptedText scramble on brand hover
    const brand = document.querySelector(".brand");
    const brandMark = document.querySelector(".brand-mark");
    if (brand && brandMark) {
      brand.addEventListener("pointerenter", () => scramble(brandMark, ".:@", { speed: 42, cycles: 7 }));
    }

    // Intro mark subtle decode on load
    const introMark = document.querySelector(".intro-mark");
    if (introMark && document.body.classList.contains("is-intro")) {
      setTimeout(() => scramble(introMark, ".:@", { speed: 60, cycles: 10 }), 250);
    }

    // Decorate template cards
    decorateCards();

    // Sync sliding tab pill & range sliders
    requestAnimationFrame(syncTabPill);
    window.addEventListener("resize", () => requestAnimationFrame(syncTabPill));
    syncRanges();
    document.querySelectorAll('input[type="range"]').forEach((r) => {
      r.addEventListener("input", syncRanges);
    });

    setTheme("mono");
  }

  global.StudioFX = {
    init,
    setTheme,
    sparkAt: (x, y, opts) => sparkEngine.burst(x, y, opts),
    scramble,
    syncTabPill,
    syncRanges,
    decorateCards,
    staggerPanels,
    sweepBorderGlow,
  };
})(window);
