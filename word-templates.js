/**
 * word-templates.js — Original procedural 3D-projected word-art template engine.
 * Includes 7 romantic generative templates inspired by slovami.uz & diamondart.dev:
 *   1. words   — Bouquet of words (3D drag-to-rotate)
 *   2. heart   — Heart to rose (multilingual morphing heart → rose)
 *   3. lilies  — Lily bouquet (3D glowing lilies + bow + tag)
 *   4. letter  — Love letter → crimson rose (envelope opens, letter dissolves into rose)
 *   5. bouquet — Living bouquet ("he coded her flowers" REPL live builder)
 *   6. morpho  — Morpho bouquet (3D rose/lily + flying blue morpho + Python code view)
 *   7. knight  — Knight 2027 (starry crimson night, crown knight, daisies, 2026 → 2027)
 */
(function (global) {
  "use strict";

  const LOVE_PHRASES = [
    "I love you", "я тебя люблю", "je t'aime", "te amo", "ich liebe dich",
    "ti amo", "seni sevaman", "eu te amo", "ik hou van jou", "사랑해",
    "愛してる", "أحبك", "मैं तुमसे प्यार करता हूँ", "jag älskar dig", "kochám ťa",
    "kocham cię", "te iubesc", "σ' αγαπώ", "seni seviyorum", "我爱你",
    "anh yêu em", "mahal kita", "ฉันรักคุณ", "aku cinta kamu", "mən səni sevirəm",
    "мен сені жаксы көремін", "men seni sevaman", "მიყვარხარ", "սիրում եմ քեզ",
    "miluji tě", "szeretlek", "rakastan sinua", "jeg elsker deg", "ég elska þig",
    "я тебе кохаю", "volim te", "обичам те", "mīlu tevi", "aš tave myliu",
    "ma armastan sind", "te quiero", "amo-te", "t'estimo", "maite zaitut",
    "grá agam duit", "caru ti", "aloha au iā ʻoe", "nakupenda", "ke a go rata",
    "ndiyakuthanda", "ngiyakuthanda", "mi amas vin", "inħobbok", "të dua",
    "te dua", "јас те сакам", "ljubim te", "я цябе кахаю", "მე შენ მიყვარხარ",
    "אני אוהב אותך", "دوستت دارم", "میں تم سے پیار کرتا ہوں", "আমি তোমায় ভালোবাসি",
    "நான் உன்னை காதலிக்கிறேன்", "నేను నిన్ను ప్రేమిస్తున్నాను", "ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ",
    "ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു", "माझं तुझ्यावर प्रेम आहे", "હું તને પ્રેમ કરું છું",
    "ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ", "Би чамд хайртай", "ຂ້ອຍຮັກເຈົ້າ", "ချစ်တယ်",
    "ខ្ញុំស្រឡាញ់អ្នក", "s'agapo", "te sakam", "ti voglio bene", "mo nifẹ rẹ",
    "e duia", "ke a o rata", "naku penda", "t'aimi", "amo te",
    "you are my home", "forever yours", "always you", "my favorite person",
    "only you", "my heart", "with all my love", "every single day",
  ];

  const TEMPLATE_META = [
    {
      id: "words",
      title: "Bouquet of words",
      shortTitle: "Words Bouquet",
      glow: "255, 92, 168",
      accent: "#ff5ca8",
      desc: "3D bouquet made of love phrases & your name",
      defaults: {
        name: "Emily",
        words: "I love you, je t'aime, te amo, seni sevaman, you are my home",
        line1: "every flower is made of your name",
        line2: "forever yours",
        line3: "",
        letter: "",
      },
      promptFields: ["name", "words", "since"],
    },
    {
      id: "heart",
      title: "Heart to rose",
      shortTitle: "Heart → Rose",
      glow: "255, 84, 152",
      accent: "#ff72ab",
      desc: "Glowing heart in 90+ languages morphs into a rose",
      defaults: {
        name: "Emily",
        words: "",
        line1: "i learned to say it",
        line2: "in 90+ languages",
        line3: "just to tell you",
        letter: "",
      },
      promptFields: ["name", "line1", "line2", "line3", "since"],
    },
    {
      id: "lilies",
      title: "Lily bouquet",
      shortTitle: "Lily Bouquet",
      glow: "255, 71, 140",
      accent: "#ff8cc0",
      desc: "Multi-stem stargazer lilies woven from glowing words",
      defaults: {
        name: "Emily",
        words: "I love you, you are my heart, always yours, my peace",
        line1: "lilies for you",
        line2: "never fading",
        line3: "",
        letter: "",
      },
      promptFields: ["name", "words", "since"],
    },
    {
      id: "letter",
      title: "Love letter",
      shortTitle: "Letter → Rose",
      glow: "255, 46, 98",
      accent: "#ff4f7a",
      desc: "Text envelope opens, reveals your note, blooms into a rose",
      defaults: {
        name: "Emily",
        words: "",
        line1: "a letter for you",
        line2: "i love you",
        line3: "",
        letter: "I searched for beautiful words, but it's simply: I love you",
      },
      promptFields: ["name", "letter", "line1", "line2", "since"],
    },
    {
      id: "bouquet",
      title: "Living bouquet",
      shortTitle: "Coded Flowers",
      glow: "255, 112, 92",
      accent: "#ff9b7a",
      desc: "Interactive JS code terminal builds glowing flowers live",
      defaults: {
        name: "Emily",
        words: "i love you",
        line1: "he's bad with words",
        line2: "so he coded her flowers",
        line3: "",
        letter: "",
      },
      promptFields: ["name", "words", "line1", "line2", "since"],
    },
    {
      id: "morpho",
      title: "Morpho bouquet",
      shortTitle: "Morpho + Code",
      glow: "96, 178, 255",
      accent: "#60b2ff",
      desc: "Word-textured roses & lilies, blue butterfly & Python view",
      defaults: {
        name: "Emily",
        words: "rose, lily, bloom, love",
        line1: "sending digital flowers",
        line2: "that never wilt",
        line3: "",
        letter: "",
      },
      promptFields: ["name", "words", "line1", "line2", "since"],
    },
    {
      id: "knight",
      title: "Knight 2027",
      shortTitle: "Knight 2027",
      glow: "225, 55, 82",
      accent: "#f5c451",
      desc: "Crowned knight in a daisy field with 2026 → 2027 morph",
      defaults: {
        name: "Emily",
        words: "I love you",
        line1: "i loved you in 2026",
        line2: "i'll love you in 2027",
        line3: "",
        letter: "",
      },
      promptFields: ["name", "line1", "line2", "since"],
    },
  ];

  // Deterministic pseudo-random helper so every bouquet looks lush and consistent
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  }

  function easeInOutCubic(t) {
    t = clamp(t, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function buildWordList(config, includeMultilingual = true) {
    const out = [];
    const custom = (config.words || "")
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (custom.length) {
      out.push(...custom);
    }
    if (config.name && config.name.trim()) {
      out.push(config.name.trim());
    }
    if (includeMultilingual) {
      out.push(...LOVE_PHRASES);
    }
    return out.length ? out : ["I love you"];
  }

  function daysSince(dateStr) {
    if (!dateStr) return null;
    const d = new Date(dateStr + "T00:00:00");
    if (Number.isNaN(d.getTime())) return null;
    const now = new Date();
    const diff = Math.floor((now - d) / 86400000);
    return diff >= 0 ? diff : null;
  }

  // 3D rotation helper
  function project(x, y, z, cx, cy, scale, yaw, pitch) {
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;

    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    const y2 = y * cosP - z1 * sinP;
    const z2 = y * sinP + z1 * cosP;

    const fov = 560;
    const k = fov / (fov + z2 + 260);
    return {
      x: cx + x1 * k * scale,
      y: cy + y2 * k * scale,
      z: z2,
      k,
    };
  }

  function drawGlowTag(ctx, x, y, scale, alpha, label, heartColor = "#ff6ea4") {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    // Hanging string
    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.lineWidth = Math.max(1, 1.2 * scale);
    ctx.beginPath();
    ctx.moveTo(x - 16 * scale, y - 34 * scale);
    ctx.quadraticCurveTo(x - 12 * scale, y - 16 * scale, x, y - 2 * scale);
    ctx.stroke();

    // Rounded black tag card
    const tw = 38 * scale;
    const th = 26 * scale;
    ctx.translate(x + 8 * scale, y + 10 * scale);
    ctx.rotate(0.18);
    ctx.fillStyle = "rgba(4, 4, 8, 0.92)";
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = Math.max(1, 1.3 * scale);
    ctx.beginPath();
    ctx.roundRect(-tw / 2, -th / 2, tw, th, 6 * scale);
    ctx.fill();
    ctx.stroke();

    // Heart inside tag
    ctx.shadowColor = heartColor;
    ctx.shadowBlur = 10 * scale;
    ctx.fillStyle = heartColor;
    ctx.font = `700 ${Math.round(13 * scale)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("♥", 0, 1);

    if (label) {
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.font = `500 ${Math.max(8, Math.round(7.5 * scale))}px "JetBrains Mono", monospace`;
      ctx.fillText(label.slice(0, 8), 0, th / 2 + 10 * scale);
    }
    ctx.restore();
  }

  function drawBackground(ctx, w, h, rgb, alpha = 0.2) {
    ctx.fillStyle = "#030306";
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.5, h * 0.44, 20, w * 0.5, h * 0.44, Math.max(w, h) * 0.6);
    g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
    g.addColorStop(0.55, `rgba(${rgb}, ${alpha * 0.22})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  function drawWordLine(ctx, text, x, y, angle, size, color, glow, alpha) {
    if (alpha <= 0.01 || size < 2) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.font = `600 ${size.toFixed(1)}px "JetBrains Mono", "Courier New", monospace`;
    ctx.fillStyle = color;
    if (glow) {
      ctx.shadowColor = color;
      ctx.shadowBlur = Math.min(10, size * 0.9);
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  // Soft bouquet wrapper cone + stems + ribbon bow built from words
  function buildBouquetBasePoints(seed, words, style = "cream") {
    const rng = mulberry32(seed);
    const pts = [];

    // Vertical wrapping cone made of tiny radiating word strands
    for (let i = 0; i < 64; i++) {
      const u = i / 63;
      const theta = (u - 0.5) * Math.PI * 1.45;
      for (let j = 0; j < 4; j++) {
        const t = 0.08 + j * 0.26;
        const r = 24 + t * 88;
        const y = 165 - t * 145;
        const x = Math.sin(theta) * r;
        const z = Math.cos(theta) * r * 0.55 - 10;
        const w = words[Math.floor(rng() * words.length)];
        const shade = 0.55 + t * 0.35;
        const color =
          style === "mauve"
            ? `rgba(${Math.round(212 * shade)},${Math.round(166 * shade)},${Math.round(188 * shade)},0.9)`
            : `rgba(${Math.round(238 * shade)},${Math.round(226 * shade)},${Math.round(214 * shade)},0.85)`;
        pts.push({
          layer: "paper",
          x,
          y,
          z,
          angle: Math.atan2(x, 180) * 0.55 - Math.PI / 2,
          size: 7.2,
          color,
          word: w.slice(0, 12),
          appearAt: 0.06 + t * 0.2,
        });
      }
    }

    // Tied ribbon waist + bow loops
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const rx = Math.cos(a) * 32;
      const rz = Math.sin(a) * 18;
      pts.push({
        layer: "ribbon",
        x: rx,
        y: 122,
        z: rz,
        angle: 0,
        size: 7.5,
        color: "#ffffff",
        word: "ribbon",
        appearAt: 0.62,
      });
    }
    // Two bow loops
    for (let side of [-1, 1]) {
      for (let i = 0; i < 16; i++) {
        const t = (i / 15) * Math.PI * 2;
        const bx = side * (22 + Math.cos(t) * 20);
        const by = 122 + Math.sin(t) * 13;
        pts.push({
          layer: "ribbon",
          x: bx,
          y: by,
          z: 18 + Math.sin(t) * 5,
          angle: t * 0.25,
          size: 6.5,
          color: "#f9f3f5",
          word: "love",
          appearAt: 0.68,
        });
      }
    }
    return pts;
  }

  // Create a 3D bloom cluster at (bx, by, bz)
  function addFlowerBloom(pts, rng, cfg) {
    const {
      bx, by, bz, radius, petals, strandsPerPetal, colors, words,
      appearBase, layer = "flower", lily = false,
    } = cfg;

    for (let p = 0; p < petals; p++) {
      const pAng = (p / petals) * Math.PI * 2 + (rng() - 0.5) * 0.14;
      for (let s = 0; s < strandsPerPetal; s++) {
        const st = (s + 0.5) / strandsPerPetal;
        const dist = radius * (lily ? 0.25 + st * 0.95 : 0.22 + st * 0.78);
        const spread = lily ? Math.sin(st * Math.PI) * 0.28 : (rng() - 0.5) * 0.25;
        const lift = lily ? -Math.sin(st * Math.PI * 0.85) * 24 + st * 18 : Math.cos(st * Math.PI * 0.65) * 18;
        const x = bx + Math.cos(pAng + spread) * dist;
        const y = by + Math.sin(pAng + spread) * dist * 0.78 + lift * 0.4;
        const z = bz + Math.sin(pAng) * dist * 0.35 + (lily ? st * 16 : -st * 14);
        const word = words[Math.floor(rng() * words.length)];
        const color = colors[Math.floor(rng() * colors.length)];
        pts.push({
          layer,
          x,
          y,
          z,
          angle: pAng,
          size: lily ? 8.2 - st * 1.4 : 7.8 - st * 0.9,
          color,
          word: word.slice(0, 14),
          appearAt: appearBase + st * 0.16,
        });
      }
    }

    // Center stamen / glow dots
    for (let c = 0; c < (lily ? 8 : 5); c++) {
      const ca = (c / (lily ? 8 : 5)) * Math.PI * 2;
      const cr = lily ? radius * 0.28 : radius * 0.16;
      pts.push({
        layer: "center",
        x: bx + Math.cos(ca) * cr,
        y: by + Math.sin(ca) * cr * 0.75,
        z: bz + 12,
        angle: ca,
        size: lily ? 9 : 8.5,
        color: lily ? "#ffcf70" : "#fff7e6",
        word: lily ? "•·*" : "♥",
        appearAt: appearBase + 0.1,
      });
    }
  }

  function addEucalyptusLeaves(pts, rng, count, words) {
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const t = i / count;
      const bx = side * (62 + rng() * 92);
      const by = -95 + t * 140 + (rng() - 0.5) * 26;
      const bz = -36 + (rng() - 0.5) * 65;
      pts.push({
        layer: "leaf",
        x: bx,
        y: by,
        z: bz,
        angle: side * (0.4 + rng() * 0.8),
        size: 7.4,
        color: i % 3 === 0 ? "#8ef2be" : "#60d3a0",
        word: words[i % words.length].slice(0, 10),
        appearAt: 0.42 + t * 0.22,
      });
    }
  }

  // ---------- Scene Builders ----------

  function buildWordsScene(config) {
    const rng = mulberry32(1337);
    const words = buildWordList(config, true);
    const pts = buildBouquetBasePoints(101, words, "cream");
    const blooms = [
      { x: 0, y: -62, z: 18, r: 52, colors: ["#ff4f9a", "#ff85bd", "#ffd6ea"] },
      { x: -64, y: -38, z: -4, r: 44, colors: ["#b68dff", "#d4beff", "#ff9cd3"] },
      { x: 68, y: -32, z: 8, r: 46, colors: ["#67d4ff", "#a7e6ff", "#f3f9ff"] },
      { x: -34, y: -112, z: -18, r: 42, colors: ["#ff70a6", "#ff99c2", "#ffe5ef"] },
      { x: 42, y: -102, z: -16, r: 44, colors: ["#ff6188", "#ffa07a", "#ffe0cc"] },
      { x: 2, y: -8, z: 32, r: 40, colors: ["#ff80b5", "#ffffff", "#f5a6ff"] },
    ];
    blooms.forEach((b, idx) => {
      addFlowerBloom(pts, rng, {
        bx: b.x, by: b.y, bz: b.z, radius: b.r,
        petals: 7, strandsPerPetal: 3, colors: b.colors, words,
        appearBase: 0.2 + idx * 0.06,
      });
    });
    addEucalyptusLeaves(pts, rng, 28, words);
    return pts;
  }

  function buildLiliesScene(config) {
    const rng = mulberry32(2027);
    const words = buildWordList(config, true);
    const pts = buildBouquetBasePoints(202, words, "cream");
    const lilies = [
      { x: 0, y: -86, z: 20, r: 66, colors: ["#ff5ca8", "#ff9ad0", "#fff5fa"] },
      { x: -72, y: -36, z: 6, r: 54, colors: ["#ff4593", "#ff94c4", "#ffeaf3"] },
      { x: 74, y: -40, z: 0, r: 54, colors: ["#ff6cb4", "#ffb6d9", "#ffffff"] },
      { x: -36, y: -128, z: -22, r: 50, colors: ["#ff7cc0", "#ffc6e3", "#ffffff"] },
      { x: 44, y: -122, z: -18, r: 48, colors: ["#f54ea2", "#ff9cd3", "#fff0f8"] },
    ];
    lilies.forEach((l, idx) => {
      addFlowerBloom(pts, rng, {
        bx: l.x, by: l.y, bz: l.z, radius: l.r,
        petals: 6, strandsPerPetal: 4, colors: l.colors, words,
        appearBase: 0.18 + idx * 0.07, lily: true,
      });
    });
    addEucalyptusLeaves(pts, rng, 26, words);
    return pts;
  }

  function buildLivingBouquetScene(config) {
    const rng = mulberry32(3030);
    const userWords = buildWordList(config, false);
    const words = userWords.length ? userWords : ["i love you"];
    const pts = buildBouquetBasePoints(303, words, "cream");
    const blooms = [
      { x: -58, y: -46, z: 10, r: 48, colors: ["#ff4a93", "#ff7db8", "#ffbedc"] },
      { x: 60, y: -52, z: 6, r: 50, colors: ["#ffbd59", "#ffe08a", "#fff5d6"] },
      { x: 0, y: -102, z: -8, r: 52, colors: ["#c99aff", "#e2cbff", "#ffffff"] },
      { x: 6, y: -22, z: 28, r: 44, colors: ["#ffffff", "#ffd9ec", "#ff8ec6"] },
      { x: -32, y: -120, z: -18, r: 40, colors: ["#ff784f", "#ffab73", "#ffe5cf"] },
      { x: 48, y: -112, z: -20, r: 38, colors: ["#ff4d7d", "#ff94b2", "#fff0f5"] },
    ];
    blooms.forEach((b, idx) => {
      addFlowerBloom(pts, rng, {
        bx: b.x, by: b.y, bz: b.z, radius: b.r,
        petals: idx === 3 ? 6 : 8, strandsPerPetal: 3,
        colors: b.colors, words, appearBase: 0.28 + idx * 0.06,
        lily: idx === 3,
      });
    });
    addEucalyptusLeaves(pts, rng, 24, ["eucalyptus", "bloom", ...words]);
    return pts;
  }

  function buildMorphoScene(config) {
    const rng = mulberry32(4040);
    const custom = (config.words || "").split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);
    const roseWords = custom[0] ? [custom[0]] : ["rose"];
    const lilyWords = custom[1] ? [custom[1], "bloom"] : ["lily", "bloom"];
    const paperWords = ["paper"];

    const pts = buildBouquetBasePoints(404, paperWords, "mauve");
    // Central stargazer lilies
    addFlowerBloom(pts, rng, {
      bx: -4, by: -64, bz: 22, radius: 70,
      petals: 6, strandsPerPetal: 5,
      colors: ["#ff6db0", "#ffb2d6", "#fff6fa"],
      words: lilyWords, appearBase: 0.14, lily: true,
    });
    addFlowerBloom(pts, rng, {
      bx: 68, by: -84, bz: -4, radius: 52,
      petals: 6, strandsPerPetal: 4,
      colors: ["#ff7eb9", "#ffd1e6", "#ffffff"],
      words: lilyWords, appearBase: 0.2, lily: true,
    });
    // Dusty rose blooms
    const roses = [
      { x: -72, y: -38, z: 8, r: 46, colors: ["#d9577e", "#f29ab3", "#f7dbe3"] },
      { x: -34, y: -118, z: -12, r: 44, colors: ["#e0708e", "#f5b8c7", "#fff0f4"] },
      { x: 54, y: -12, z: 18, r: 42, colors: ["#c94f75", "#eb8fa9", "#fce6ed"] },
    ];
    roses.forEach((r, idx) => {
      addFlowerBloom(pts, rng, {
        bx: r.x, by: r.y, bz: r.z, radius: r.r,
        petals: 8, strandsPerPetal: 3, colors: r.colors, words: roseWords,
        appearBase: 0.22 + idx * 0.06,
      });
    });
    addEucalyptusLeaves(pts, rng, 26, ["leaf", "stem"]);
    return pts;
  }

  function buildHeartToRosePairs(config) {
    const rng = mulberry32(5050);
    const words = buildWordList(config, true);
    const count = 210;
    const pairs = [];

    for (let i = 0; i < count; i++) {
      // Parametric heart fill
      const t = (i / count) * Math.PI * 2;
      const fill = Math.sqrt(rng());
      const hx = 16 * Math.pow(Math.sin(t), 3) * 8.2 * fill;
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 8.2 * fill - 20;
      const hz = (rng() - 0.5) * 44;

      // Rose target: spiral petals + stem + leaves
      let rx, ry, rz, rColor, rAngle;
      if (i < 138) {
        const u = i / 137;
        const golden = i * 2.3999632;
        const rad = 14 + Math.sqrt(u) * 88;
        const wave = Math.sin(golden * 5) * 14 * u;
        rx = Math.cos(golden) * (rad + wave * 0.4);
        ry = Math.sin(golden) * (rad * 0.72) - 58 - (1 - u) * 24;
        rz = Math.sin(golden * 2) * 32 * u;
        rColor = u < 0.35 ? "#ff2f7d" : u < 0.7 ? "#ff77af" : "#ffd6e8";
        rAngle = golden + Math.PI / 2;
      } else if (i < 168) {
        // Stem
        const st = (i - 138) / 29;
        rx = Math.sin(st * Math.PI) * 12;
        ry = 16 + st * 150;
        rz = (rng() - 0.5) * 12;
        rColor = "#6ee7b7";
        rAngle = Math.PI / 2;
      } else {
        // Serrated leaves
        const side = i % 2 === 0 ? -1 : 1;
        const lt = ((i - 168) / (count - 168)) * 2;
        rx = side * (16 + lt * 48);
        ry = 86 + (side > 0 ? -18 : 16) - Math.sin(lt * Math.PI * 0.5) * 22;
        rz = (rng() - 0.5) * 18;
        rColor = "#4fd19d";
        rAngle = side * -0.45;
      }

      pairs.push({
        word: words[i % words.length].slice(0, 14),
        hx, hy, hz,
        hColor: i % 3 === 0 ? "#ff4f96" : i % 3 === 1 ? "#ff8ec0" : "#ffd9eb",
        rx, ry, rz,
        rColor,
        rAngle,
        hAngle: (rng() - 0.5) * 0.25,
      });
    }
    return pairs;
  }

  // ---------- Template Renderer Class ----------

  class WordTemplatePlayer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.config = { id: "words", ...TEMPLATE_META[0].defaults, since: "" };
      this.yaw = 0;
      this.pitch = 0.08;
      this.targetYaw = 0;
      this.targetPitch = 0.08;
      this.isDragging = false;
      this.lastPointer = { x: 0, y: 0 };
      this.startTime = performance.now();
      this.rafId = null;
      this.running = false;
      this.cacheKey = "";
      this.scene = null;
      this.petals = [];
      this.bindDrag();
    }

    bindDrag() {
      const el = this.canvas;
      el.addEventListener("pointerdown", (e) => {
        if (!this.running) return;
        this.isDragging = true;
        this.lastPointer = { x: e.clientX, y: e.clientY };
        el.setPointerCapture?.(e.pointerId);
      });
      el.addEventListener("pointermove", (e) => {
        if (!this.isDragging || !this.running) return;
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        this.lastPointer = { x: e.clientX, y: e.clientY };
        this.targetYaw += dx * 0.0075;
        this.targetPitch = clamp(this.targetPitch + dy * 0.005, -0.45, 0.55);
      });
      const up = () => {
        this.isDragging = false;
      };
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
    }

    setConfig(cfg, replay = false) {
      this.config = { ...this.config, ...cfg };
      const key = JSON.stringify([
        this.config.id, this.config.name, this.config.words,
      ]);
      if (key !== this.cacheKey) {
        this.cacheKey = key;
        this.rebuildScene();
      }
      if (replay) {
        this.startTime = performance.now();
        this.yaw = 0;
        this.targetYaw = 0;
      }
    }

    rebuildScene() {
      const id = this.config.id;
      if (id === "words") this.scene = buildWordsScene(this.config);
      else if (id === "lilies") this.scene = buildLiliesScene(this.config);
      else if (id === "bouquet") this.scene = buildLivingBouquetScene(this.config);
      else if (id === "morpho") this.scene = buildMorphoScene(this.config);
      else if (id === "heart" || id === "letter") this.scene = buildHeartToRosePairs(this.config);
      else this.scene = null;

      // Floating drifting petals for letter/heart/morpho
      const rng = mulberry32(999);
      this.petals = Array.from({ length: 28 }, () => ({
        x: rng(),
        y: rng(),
        speed: 0.02 + rng() * 0.04,
        drift: rng() * Math.PI * 2,
        word: id === "letter" ? "love" : "♥",
        size: 8 + rng() * 5,
      }));
    }

    replay() {
      this.startTime = performance.now();
      this.targetYaw = 0;
      this.targetPitch = 0.08;
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.startTime = performance.now();
      if (!this.scene && this.config.id !== "knight") this.rebuildScene();
      const loop = (now) => {
        if (!this.running) return;
        this.render((now - this.startTime) / 1000);
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    ensureCanvasSize() {
      const w = 960;
      const h = 640;
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
      return { w, h };
    }

    drawDaysBadge(ctx, w, y) {
      const days = daysSince(this.config.since);
      if (days === null) return;
      ctx.save();
      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillStyle = "rgba(255,255,255,0.62)";
      ctx.textAlign = "center";
      ctx.fillText(`${days.toLocaleString()} days together ♥`, w / 2, y);
      ctx.restore();
    }

    drawSpacedText(ctx, text, x, y, size, color, alpha = 1) {
      if (!text || alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.font = `500 ${size}px "JetBrains Mono", monospace`;
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.fillText(text.split("").join(" "), x, y);
      ctx.restore();
    }

    drawNameHeader(ctx, w, y, alpha = 1, accent = "#fff") {
      const name = (this.config.name || "").trim();
      if (!name) return;
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.font = 'italic 600 42px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = accent;
      ctx.shadowColor = "rgba(255, 110, 170, 0.45)";
      ctx.shadowBlur = 18;
      ctx.textAlign = "center";
      ctx.fillText(name, w / 2, y);
      ctx.restore();
    }

    renderBouquet(ctx, w, h, elapsed, meta) {
      drawBackground(ctx, w, h, meta.glow, 0.22);

      // Gentle auto-orbit when not dragging
      if (!this.isDragging) {
        this.targetYaw = Math.sin(elapsed * 0.38) * 0.26;
      }
      this.yaw += (this.targetYaw - this.yaw) * 0.08;
      this.pitch += (this.targetPitch - this.pitch) * 0.08;

      const isCoded = this.config.id === "bouquet";
      const isMorpho = this.config.id === "morpho";
      const cx = w / 2;
      const cy = isCoded || isMorpho ? h * 0.43 : h * 0.51;
      let scale = isCoded || isMorpho ? 1.18 : 1.38;

      // Subtle camera zoom for Morpho bouquet
      if (isMorpho) {
        const zCycle = (elapsed % 12) / 12;
        if (zCycle > 0.35 && zCycle < 0.72) {
          const zt = Math.sin(((zCycle - 0.35) / 0.37) * Math.PI);
          scale *= 1 + zt * 0.42;
        }
      }

      const bloomT = clamp(elapsed / 3.8, 0, 1);
      const pts = this.scene || [];

      const projected = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const localAlpha = easeOutCubic((bloomT - p.appearAt) / 0.22);
        if (localAlpha <= 0.01) continue;
        const pr = project(p.x, p.y, p.z, cx, cy, scale, this.yaw, this.pitch);
        projected.push({ p, pr, alpha: localAlpha });
      }
      projected.sort((a, b) => a.pr.z - b.pr.z);

      for (let i = 0; i < projected.length; i++) {
        const { p, pr, alpha } = projected[i];
        const pulse = 0.92 + Math.sin(elapsed * 1.8 + i * 0.25) * 0.08;
        drawWordLine(
          ctx,
          p.word,
          pr.x,
          pr.y,
          p.angle + this.yaw * 0.12,
          p.size * pr.k * scale * 0.85,
          p.color,
          true,
          alpha * pulse
        );
      }

      // Hanging heart gift tag tied to bow
      const tagPos = project(28, 134, 24, cx, cy, scale, this.yaw, this.pitch);
      drawGlowTag(ctx, tagPos.x, tagPos.y, tagPos.k * scale * 0.85, clamp((bloomT - 0.72) * 3.5, 0, 1), this.config.name, meta.accent);

      // Flying blue morpho butterfly for "morpho" template
      if (isMorpho) {
        this.drawButterfly(ctx, w, h, elapsed);
        this.drawPythonPanel(ctx, w, h, elapsed);
        this.drawNameHeader(ctx, w, 46, easeOutCubic(elapsed / 1.1), "#e6f2ff");
      } else if (isCoded) {
        this.drawLivingRepl(ctx, w, h, elapsed);
      } else {
        this.drawNameHeader(ctx, w, 62, easeOutCubic(elapsed / 1.1), "#fff6fa");
        this.drawDaysBadge(ctx, w, 90);
        this.drawSpacedText(ctx, this.config.line1 || "", w / 2, h - 42, 12, "rgba(255,255,255,0.7)", clamp((elapsed - 1.8) / 1.2, 0, 1));
      }
    }

    drawButterfly(ctx, w, h, elapsed) {
      const flyT = clamp((elapsed % 12) / 4.2, 0, 1);
      const ease = easeOutCubic(flyT);
      const bx = w * (0.14 + 0.39 * ease) + Math.sin(elapsed * 2.5) * 14 * (1 - ease * 0.7);
      const by = h * (0.06 + 0.14 * ease) + Math.cos(elapsed * 3.1) * 10 * (1 - ease * 0.7);
      const flap = 0.35 + Math.abs(Math.sin(elapsed * 8.5)) * 0.65;

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(-0.22 + Math.sin(elapsed * 2) * 0.08);
      ctx.font = '700 8px "JetBrains Mono", monospace';
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 12;
      ctx.textAlign = "center";

      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side * flap, 1);
        ctx.fillStyle = "#38bdf8";
        ctx.fillText("morpho", 22, -8);
        ctx.fillStyle = "#0ea5e9";
        ctx.fillText("fly fly", 26, 2);
        ctx.fillStyle = "#bae6fd";
        ctx.fillText("morpho", 16, 12);
        ctx.restore();
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-1.5, -10, 3, 22);
      ctx.restore();
    }

    drawPythonPanel(ctx, w, h, elapsed) {
      const top = h * 0.72;
      ctx.save();
      ctx.fillStyle = "rgba(4, 4, 8, 0.92)";
      ctx.fillRect(0, top, w, h - top);
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.beginPath();
      ctx.moveTo(0, top);
      ctx.lineTo(w, top);
      ctx.stroke();

      const lines = [
        `def build_rose(center, radius=46, word="${(this.config.words || "rose").split(",")[0].trim()}"):`,
        "    for k in range(360):",
        "        theta = GOLDEN_ANGLE * k",
        "        r = radius * smoothstep(0, 1, k / 360)",
        "        petal_rgb = shade_lighting(theta, r, hue=342)",
        "        points.add(project_3d(r, theta), word, petal_rgb)",
        `# sending digital flowers to ${this.config.name || "you"} — never wilts`,
      ];

      ctx.font = '500 12px "JetBrains Mono", monospace';
      const typed = Math.floor(elapsed * 22);
      let rem = typed;
      lines.forEach((line, idx) => {
        if (rem <= 0) return;
        const shown = line.slice(0, Math.min(line.length, rem));
        rem -= line.length;
        const y = top + 28 + idx * 21;
        ctx.fillStyle = "rgba(120,125,140,0.6)";
        ctx.fillText(String(238 + idx).padStart(3, " "), 24, y);
        ctx.fillStyle = line.startsWith("#") ? "#6ee7b7" : line.startsWith("def") ? "#f472b6" : "#d8def0";
        ctx.fillText(shown, 64, y);
        if (rem <= 0 && Math.floor(elapsed * 2) % 2 === 0) {
          ctx.fillStyle = "#fff";
          ctx.fillRect(64 + ctx.measureText(shown).width + 2, y - 10, 7, 13);
        }
      });
      ctx.restore();
    }

    drawLivingRepl(ctx, w, h, elapsed) {
      // Intro title → Outro title
      const introAlpha = elapsed < 4.2 ? easeOutCubic(elapsed / 0.8) : clamp(1 - (elapsed - 4.2) / 0.6, 0, 1);
      const outroAlpha = clamp((elapsed - 4.6) / 0.9, 0, 1);
      this.drawSpacedText(ctx, this.config.line1 || "he's bad with words", w / 2, 54, 15, "rgba(255,255,255,0.88)", introAlpha);
      this.drawNameHeader(ctx, w, 60, outroAlpha, "#fff2f6");
      this.drawDaysBadge(ctx, w, 86);

      const commands = [
        "const bouquet = new Bouquet()",
        'bouquet.paper("cream")',
        "bouquet.add(anemone)",
        'let leaves = grow("eucalyptus")',
        "bouquet.add(leaves)",
        "ribbon.tie(bouquet)",
        `send(bouquet, "${this.config.name || "you"}")`,
      ];

      if (elapsed < 5.1) {
        const idx = Math.min(commands.length - 1, Math.floor((elapsed / 5.0) * commands.length));
        const sliceStart = Math.max(0, idx - 1);
        ctx.save();
        ctx.font = '500 13.5px "JetBrains Mono", monospace';
        let y = h - 76;
        for (let i = sliceStart; i <= idx; i++) {
          const isCurrent = i === idx;
          const cmd = commands[i];
          const progress = isCurrent ? ((elapsed / 5.0) * commands.length) % 1 : 1;
          const shown = cmd.slice(0, Math.ceil(cmd.length * clamp(progress * 1.4, 0, 1)));
          ctx.fillStyle = "#ff6ea4";
          ctx.fillText(">", 48, y);
          ctx.fillStyle = isCurrent ? "#f8fafc" : "rgba(200,205,220,0.55)";
          ctx.fillText(shown, 68, y);
          if (isCurrent && Math.floor(elapsed * 2.5) % 2 === 0) {
            ctx.fillStyle = "#ff6ea4";
            ctx.fillRect(68 + ctx.measureText(shown).width + 2, y - 11, 2, 15);
          }
          y += 24;
        }
        ctx.restore();
      } else {
        this.drawSpacedText(ctx, (this.config.line2 || "so he coded her flowers") + " ♥", w / 2, h - 48, 15, "#ffe4ee", outroAlpha);
      }
    }

    renderHeartToRose(ctx, w, h, elapsed, meta) {
      drawBackground(ctx, w, h, meta.glow, 0.25);

      if (!this.isDragging) {
        this.targetYaw = Math.sin(elapsed * 0.45) * 0.18;
      }
      this.yaw += (this.targetYaw - this.yaw) * 0.08;
      this.pitch += (this.targetPitch - this.pitch) * 0.08;

      const cycle = elapsed % 10;
      const morphT =
        cycle < 2.6 ? 0
        : cycle < 5.2 ? easeInOutCubic((cycle - 2.6) / 2.6)
        : cycle < 8.4 ? 1
        : 1 - easeInOutCubic((cycle - 8.4) / 1.6);

      const cx = w / 2;
      const cy = h * 0.47;
      const scale = 1.32;
      const pairs = this.scene || [];

      for (let i = 0; i < pairs.length; i++) {
        const pt = pairs[i];
        const x = pt.hx + (pt.rx - pt.hx) * morphT;
        const y = pt.hy + (pt.ry - pt.hy) * morphT;
        const z = pt.hz + (pt.rz - pt.hz) * morphT;
        const ang = pt.hAngle + (pt.rAngle - pt.hAngle) * morphT;
        const pr = project(x, y, z, cx, cy, scale, this.yaw, this.pitch);
        const col = morphT < 0.5 ? pt.hColor : pt.rColor;
        drawWordLine(ctx, pt.word, pr.x, pr.y, ang, 8.2 * pr.k, col, true, 0.92);
      }

      this.drawNameHeader(ctx, w, 58, 1, "#fff0f6");
      this.drawDaysBadge(ctx, w, 86);

      // Narrative subtitle lines
      const l1 = this.config.line1 || "i learned to say it";
      const l2 = this.config.line2 || "in 90+ languages";
      const l3 = this.config.line3 || "just to tell you";
      ctx.save();
      ctx.font = '500 13px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(255,214,232,0.85)";
      const caption = morphT < 0.35 ? l1 : morphT < 0.78 ? l2 : `${l3} — i love you ♥`;
      ctx.fillText(caption, w / 2, h - 40);
      ctx.restore();
    }

    renderLetterToRose(ctx, w, h, elapsed, meta) {
      drawBackground(ctx, w, h, meta.glow, 0.28);

      // Drifting red petals
      for (const p of this.petals) {
        const py = ((p.y + elapsed * p.speed) % 1.1) - 0.05;
        const px = p.x + Math.sin(elapsed * 0.9 + p.drift) * 0.025;
        drawWordLine(ctx, p.word, px * w, py * h, Math.sin(elapsed + p.drift) * 0.4, p.size, "rgba(255,95,125,0.45)", true, 0.45);
      }

      const cx = w / 2;
      const cy = h * 0.49;

      if (elapsed < 4.6) {
        // Phase 1: Wireframe text envelope + rising note sheet
        const openT = easeOutCubic(clamp((elapsed - 0.6) / 1.4, 0, 1));
        const sheetT = easeOutCubic(clamp((elapsed - 1.5) / 1.6, 0, 1));
        const fadeOut = elapsed > 3.7 ? clamp(1 - (elapsed - 3.7) / 0.9, 0, 1) : 1;

        ctx.save();
        ctx.globalAlpha = fadeOut;

        // Rising letter sheet
        const sheetY = cy - 28 - sheetT * 88;
        const sw = 320;
        const sh = 175;
        ctx.fillStyle = "rgba(18, 6, 12, 0.94)";
        ctx.strokeStyle = "rgba(255, 110, 145, 0.8)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(cx - sw / 2, sheetY - sh / 2, sw, sh, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#ffe5ec";
        ctx.font = 'italic 600 28px "Cormorant Garamond", Georgia, serif';
        ctx.textAlign = "center";
        ctx.fillText(this.config.name || "My Love", cx, sheetY - 46);

        const msg = this.config.letter || "I searched for beautiful words, but it's simply: I love you";
        ctx.font = '500 13px "JetBrains Mono", monospace';
        ctx.fillStyle = "#ffbfd0";
        const words = msg.split(" ");
        const lines = [];
        let cur = "";
        for (const wd of words) {
          if ((cur + " " + wd).trim().length > 30) {
            lines.push(cur.trim());
            cur = wd;
          } else {
            cur = (cur + " " + wd).trim();
          }
        }
        if (cur) lines.push(cur);
        lines.slice(0, 4).forEach((ln, idx) => {
          ctx.fillText(ln, cx, sheetY - 8 + idx * 22);
        });

        // Glowing envelope body
        const ew = 360;
        const eh = 200;
        ctx.strokeStyle = "rgba(255, 76, 116, 0.95)";
        ctx.shadowColor = "rgba(255, 50, 95, 0.7)";
        ctx.shadowBlur = 14;
        ctx.lineWidth = 2;
        ctx.fillStyle = "rgba(12, 4, 8, 0.82)";
        ctx.beginPath();
        ctx.rect(cx - ew / 2, cy - eh / 2 + 24, ew, eh);
        ctx.fill();
        ctx.stroke();

        // Diagonal fold lines
        ctx.beginPath();
        ctx.moveTo(cx - ew / 2, cy - eh / 2 + 24);
        ctx.lineTo(cx, cy + 28);
        ctx.lineTo(cx + ew / 2, cy - eh / 2 + 24);
        ctx.stroke();

        // Top opening flap
        const flapY = cy - eh / 2 + 24 - openT * 105;
        ctx.beginPath();
        ctx.moveTo(cx - ew / 2, cy - eh / 2 + 24);
        ctx.lineTo(cx, flapY);
        ctx.lineTo(cx + ew / 2, cy - eh / 2 + 24);
        ctx.stroke();

        ctx.restore();
        this.drawSpacedText(ctx, this.config.line1 || "a letter for you", cx, h - 42, 13, "rgba(255,214,225,0.8)", fadeOut);
      } else {
        // Phase 2: Dissolves & blooms into glowing crimson word rose
        const t = clamp((elapsed - 4.6) / 2.2, 0, 1);
        const pairs = this.scene || [];
        if (!this.isDragging) {
          this.targetYaw = Math.sin(elapsed * 0.45) * 0.2;
        }
        this.yaw += (this.targetYaw - this.yaw) * 0.08;
        this.pitch += (this.targetPitch - this.pitch) * 0.08;

        for (let i = 0; i < pairs.length; i++) {
          const pt = pairs[i];
          const pr = project(pt.rx, pt.ry, pt.rz, cx, cy, 1.38 * easeOutCubic(t), this.yaw, this.pitch);
          const col = i < 138 ? (i % 2 === 0 ? "#ff2e63" : "#ff85a2") : pt.rColor;
          drawWordLine(ctx, pt.word, pr.x, pr.y, pt.rAngle, 8.6 * pr.k, col, true, easeOutCubic(t));
        }

        this.drawNameHeader(ctx, w, 58, t, "#fff0f4");
        this.drawDaysBadge(ctx, w, 86);
        this.drawSpacedText(ctx, (this.config.line2 || "i love you") + " ♥", cx, h - 42, 14, "#ffc4d4", t);
      }
    }

    renderKnight2027(ctx, w, h, elapsed, meta) {
      drawBackground(ctx, w, h, meta.glow, 0.34);

      const cx = w / 2;
      // Starry night sky dots
      const rng = mulberry32(777);
      ctx.save();
      for (let i = 0; i < 65; i++) {
        const sx = rng() * w;
        const sy = rng() * h * 0.65;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(elapsed * (0.8 + rng() * 1.4) + i));
        ctx.fillStyle = `rgba(255,245,235,${tw * 0.6})`;
        ctx.fillRect(sx, sy, 2, 2);
      }
      ctx.restore();

      // Morphing giant year 2026 -> 2027 built with word glow
      const yearT = clamp((elapsed % 8) / 3.6, 0, 1);
      const show2027 = elapsed % 8 > 3.2;
      const yearStr = show2027 ? "2027" : "2026";
      ctx.save();
      ctx.font = '800 185px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const glowPulse = 0.6 + Math.sin(elapsed * 2) * 0.25;
      ctx.shadowColor = show2027 ? "rgba(245, 196, 81, 0.72)" : "rgba(225, 55, 82, 0.72)";
      ctx.shadowBlur = 32;
      ctx.fillStyle = show2027
        ? `rgba(255, 214, 102, ${0.22 + glowPulse * 0.14})`
        : `rgba(255, 90, 118, ${0.2 + glowPulse * 0.14})`;
      ctx.fillText(yearStr, cx, h * 0.36);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = show2027 ? "rgba(255, 224, 130, 0.75)" : "rgba(255, 130, 155, 0.68)";
      ctx.strokeText(yearStr, cx, h * 0.36);
      ctx.restore();

      // Stylized armored knight silhouette filled with words
      const ky = h * 0.52;
      const wave = Math.sin(elapsed * 2.1) * 14;
      const word = (this.config.words || "I love you").split(",")[0].trim() || "love";

      // Billowing cape made of glowing crimson text lines
      for (let r = 0; r < 14; r++) {
        const t = r / 13;
        const spread = 50 + t * 145 + wave * t;
        drawWordLine(
          ctx,
          `${word} · ${word} · ${word}`,
          cx - spread * 0.42,
          ky - 10 + t * 225,
          -0.25 + t * 0.12,
          9.5,
          t % 2 === 0 ? "rgba(225,58,88,0.68)" : "rgba(180,35,62,0.58)",
          true,
          0.85
        );
      }

      // Armored shoulders + torso
      for (let r = 0; r < 10; r++) {
        const t = r / 9;
        const rowW = 76 - Math.abs(t - 0.35) * 44;
        drawWordLine(
          ctx,
          word.repeat(4).slice(0, Math.max(8, Math.round(rowW / 4.2))),
          cx,
          ky - 20 + r * 20,
          0,
          9,
          r < 4 ? "#e2e8f0" : "#cbd5e1",
          true,
          0.95
        );
      }

      // Helmet + glowing golden crown + ruby gem
      drawWordLine(ctx, "████████", cx, ky - 58, 0, 11, "#94a3b8", true, 0.9);
      drawWordLine(ctx, "▼ ▼ ▼", cx, ky - 86, 0, 17, "#f5c451", true, 1);
      ctx.save();
      ctx.fillStyle = "#ff2e63";
      ctx.shadowColor = "#ff2e63";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(cx, ky - 78, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Daisy held in knight's hand + meadow daisies
      const meadow = [
        [0.14, 0.88, 1.0], [0.24, 0.91, 0.85], [0.35, 0.86, 0.9],
        [0.64, 0.87, 0.92], [0.76, 0.92, 0.85], [0.87, 0.88, 1.0],
        [0.57, 0.56, 1.05], // held daisy
      ];
      meadow.forEach(([fx, fy, sc], i) => {
        const dx = fx * w + Math.sin(elapsed * 1.4 + i) * 3;
        const dy = fy * h;
        const r = 18 * sc;
        for (let p = 0; p < 8; p++) {
          const a = (p / 8) * Math.PI * 2 + elapsed * 0.1;
          drawWordLine(ctx, "love", dx + Math.cos(a) * r, dy + Math.sin(a) * r, a, 7 * sc, "#fff8ec", true, 0.92);
        }
        drawWordLine(ctx, "●", dx, dy, 0, 11 * sc, "#f5c451", true, 1);
      });

      this.drawNameHeader(ctx, w, 54, 1, "#fff6e5");
      this.drawDaysBadge(ctx, w, 82);
      const caption = show2027
        ? (this.config.line2 || "i'll love you in 2027")
        : (this.config.line1 || "i loved you in 2026");
      this.drawSpacedText(ctx, caption, cx, h - 30, 14, "#ffe7b3", yearT > 0.08 ? 1 : 0.7);
    }

    render(elapsed) {
      const { w, h } = this.ensureCanvasSize();
      const ctx = this.ctx;
      const meta = TEMPLATE_META.find((m) => m.id === this.config.id) || TEMPLATE_META[0];

      if (this.config.id === "heart") {
        this.renderHeartToRose(ctx, w, h, elapsed, meta);
      } else if (this.config.id === "letter") {
        this.renderLetterToRose(ctx, w, h, elapsed, meta);
      } else if (this.config.id === "knight") {
        this.renderKnight2027(ctx, w, h, elapsed, meta);
      } else {
        this.renderBouquet(ctx, w, h, elapsed, meta);
      }
    }
  }

  // Gentle optional Web Audio music-box chord loop (zero external MP3 needed!)
  class AmbientChime {
    constructor() {
      this.ctx = null;
      this.timer = null;
      this.enabled = false;
      this.step = 0;
    }

    playChord() {
      if (!this.ctx || !this.enabled) return;
      const chords = [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0],  // Am7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 392.0],  // G
      ];
      const notes = chords[this.step % chords.length];
      this.step++;
      const now = this.ctx.currentTime;
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const start = now + i * 0.16;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.032, start + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.8);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 2.9);
      });
    }

    toggle() {
      if (!this.enabled) {
        try {
          this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
          if (this.ctx.state === "suspended") this.ctx.resume();
          this.enabled = true;
          this.playChord();
          this.timer = setInterval(() => this.playChord(), 3200);
        } catch (_err) {
          this.enabled = false;
        }
      } else {
        this.enabled = false;
        if (this.timer) clearInterval(this.timer);
        this.timer = null;
      }
      return this.enabled;
    }

    stop() {
      this.enabled = false;
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
    }
  }

  function buildPromptText(config) {
    const meta = TEMPLATE_META.find((m) => m.id === config.id) || TEMPLATE_META[0];
    return [
      `Customize my "${meta.title}" interactive word-art page in ASCII Studio.`,
      `Edit only the personalization constants and keep the animation smooth & responsive:`,
      `- TEMPLATE: "${meta.id}"`,
      `- NAME: "${config.name || "Emily"}"`,
      config.since ? `- TOGETHER_SINCE: "${config.since}"` : null,
      config.words ? `- WORDS: "${config.words}"` : null,
      config.line1 ? `- LINE_1: "${config.line1}"` : null,
      config.line2 ? `- LINE_2: "${config.line2}"` : null,
      config.line3 ? `- LINE_3: "${config.line3}"` : null,
      config.letter ? `- LETTER: "${config.letter}"` : null,
      `Output a self-contained single-file HTML greeting card named my-${meta.id}.html.`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  global.WordTemplates = {
    TEMPLATE_META,
    LOVE_PHRASES,
    WordTemplatePlayer,
    AmbientChime,
    buildPromptText,
    daysSince,
  };
})(window);
