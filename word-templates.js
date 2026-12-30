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
    {
      id: "galaxy",
      title: "3D Heart Galaxy",
      shortTitle: "Heart Galaxy",
      glow: "255, 72, 152",
      accent: "#ff66b2",
      desc: "Pulsing 3D star-heart galaxy with orbiting love words",
      defaults: {
        name: "Emily",
        words: "I love you, always yours, my universe, forever",
        line1: "in a galaxy full of stars, you are my favorite",
        line2: "",
        line3: "",
        letter: "",
      },
      promptFields: ["name", "words", "line1", "line2", "since"],
    },
    {
      id: "sakura",
      title: "Sakura Blossom Tree",
      shortTitle: "Sakura Tree",
      glow: "255, 130, 178",
      accent: "#ffb3d1",
      desc: "Animated cherry blossom tree woven with glowing words",
      defaults: {
        name: "Emily",
        words: "love, bloom, always, yours",
        line1: "every falling petal spells your name",
        line2: "",
        line3: "",
        letter: "",
      },
      promptFields: ["name", "words", "line1", "line2", "since"],
    },
    {
      id: "fireworks",
      title: "Lanterns & Fireworks",
      shortTitle: "Fireworks Sky",
      glow: "251, 191, 36",
      accent: "#fbbf24",
      desc: "Floating wish lanterns & fireworks spelling their name",
      defaults: {
        name: "Emily",
        words: "forever, shine, always, love",
        line1: "wishing your sky is always bright",
        line2: "",
        line3: "",
        letter: "",
      },
      promptFields: ["name", "words", "line1", "line2", "since"],
    },
    {
      id: "cupid",
      title: "Cupid String Portrait",
      shortTitle: "Cupid Strings",
      glow: "244, 114, 182",
      accent: "#ff85be",
      desc: "28 tiny pink cupids weave your photo in glowing threads & write your name",
      defaults: {
        name: "Aarzoo",
        words: "",
        line1: "woven by cupids",
        line2: "",
        line3: "",
        letter: "",
      },
      promptFields: ["name"],
    },
    {
      id: "drone",
      title: "Drone Light Show",
      shortTitle: "Drone Show",
      glow: "96, 178, 255",
      accent: "#7dd3fc",
      desc: "420 glowing sky drones morph Heart → Name → Star → Spiral",
      defaults: {
        name: "Emily",
        words: "",
        line1: "LIGHT UP THE SKY",
        line2: "",
        line3: "",
        letter: "",
      },
      promptFields: ["name", "line1"],
    },
    {
      id: "chest",
      title: "Sparkle Gift Chest",
      shortTitle: "Gift Chest",
      glow: "251, 191, 36",
      accent: "#fbbf24",
      desc: "Wireframe gift chest opens with pooled additive sparkles",
      defaults: {
        name: "For You",
        words: "",
        line1: "MYTHIC GIFT UNLOCKED",
        line2: "",
        line3: "",
        letter: "",
      },
      promptFields: ["name", "line1"],
    },
    {
      id: "living-ascii",
      title: "Living ASCII Portrait",
      shortTitle: "Living ASCII",
      glow: "125, 211, 252",
      accent: "#7dd3fc",
      desc: "Breathing, blinking ASCII portrait with wind-blown hair, gaze tracking & click ripples",
      defaults: {
        name: "You",
        words: "",
        line1: "",
        line2: "",
        line3: "",
        letter: "",
      },
      promptFields: ["name"],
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
      const T = elapsed % 15;
      const NEW_YEAR = 6.2;
      const hit =
        T > NEW_YEAR
          ? Math.exp(-(T - NEW_YEAR) * 1.4) * clamp((T - NEW_YEAR) / 0.14, 0, 1)
          : 0;

      // Deep night backdrop with crimson pulse on the year transition
      ctx.fillStyle = "#040203";
      ctx.fillRect(0, 0, w, h);
      const bgGlow = ctx.createRadialGradient(w * 0.48, h * 0.38, 25, w * 0.48, h * 0.38, Math.max(w, h) * 0.62);
      bgGlow.addColorStop(0, `rgba(170, 26, 78, ${0.42 + hit * 0.32})`);
      bgGlow.addColorStop(0.5, "rgba(72, 10, 38, 0.28)");
      bgGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, w, h);

      const words = buildWordList(this.config, true);
      const pickWord = (idx) => words[Math.abs(idx) % words.length].slice(0, 14);

      // Subtle twinkling starfield
      const starRng = mulberry32(707);
      ctx.save();
      for (let i = 0; i < 110; i++) {
        const sx = starRng() * w;
        const sy = starRng() * h * 0.56;
        const sr = 1 + starRng() * 1.8;
        const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(T * (0.8 + starRng() * 1.8) + i));
        ctx.fillStyle = `rgba(255, 232, 244, ${tw * 0.7})`;
        ctx.fillRect(sx, sy, sr, sr);
      }
      ctx.restore();

      // Giant word-filled year digits with vertical 2026 -> 2027 slide
      const drawWordDigit = (ch, dx, dy, alpha = 1) => {
        if (alpha <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = clamp(alpha, 0, 1);
        ctx.font = '800 228px "Inter", system-ui, sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        // Soft luminous fill silhouette
        ctx.fillStyle = "rgba(218, 128, 162, 0.22)";
        ctx.shadowColor = `rgba(255, 86, 142, ${0.45 + hit * 0.4})`;
        ctx.shadowBlur = 22;
        ctx.fillText(ch, dx, dy);
        ctx.shadowBlur = 0;

        // Clip repeating word rows inside the numeral
        ctx.beginPath();
        ctx.rect(dx - 86, dy - 110, 172, 220);
        ctx.clip();
        ctx.strokeStyle = "rgba(255, 220, 235, 0.65)";
        ctx.lineWidth = 1.4;
        ctx.strokeText(ch, dx, dy);

        ctx.font = '600 9.5px "JetBrains Mono", monospace';
        ctx.fillStyle = "rgba(255, 238, 246, 0.92)";
        for (let r = 0; r < 14; r++) {
          const ry = dy - 94 + r * 14.5;
          const rowText = `${pickWord(r * 3)} · ${pickWord(r * 3 + 1)} · ${pickWord(r * 3 + 2)}`;
          ctx.fillText(rowText, dx, ry);
        }
        ctx.restore();
      };

      const slideT = easeInOutCubic(clamp((T - (NEW_YEAR - 0.5)) / 1.6, 0, 1));
      const dY = h * 0.31;
      const dXs = [w * 0.2, w * 0.4, w * 0.6, w * 0.8];
      drawWordDigit("2", dXs[0], dY, 1);
      drawWordDigit("0", dXs[1], dY, 1);
      drawWordDigit("2", dXs[2], dY, 1);
      ctx.save();
      ctx.beginPath();
      ctx.rect(dXs[3] - 95, dY - 125, 190, 250);
      ctx.clip();
      drawWordDigit("6", dXs[3], dY - slideT * 240, 1 - slideT * 0.9);
      drawWordDigit("7", dXs[3], dY + (1 - slideT) * 240, slideT * 0.95 + 0.05);
      ctx.restore();

      // Meadow horizon grass made of tilted words
      const grassRng = mulberry32(314);
      const horizonY = h * 0.6;
      const grassGrad = ctx.createLinearGradient(0, horizonY - 16, 0, h);
      grassGrad.addColorStop(0, "rgba(8, 5, 8, 0)");
      grassGrad.addColorStop(0.25, "rgba(8, 5, 8, 0.92)");
      grassGrad.addColorStop(1, "rgba(6, 4, 7, 1)");
      ctx.fillStyle = grassGrad;
      ctx.fillRect(0, horizonY - 16, w, h - horizonY + 16);

      ctx.save();
      for (let i = 0; i < 160; i++) {
        const z = Math.pow(grassRng(), 1.3);
        const gx = grassRng() * w;
        const gy = horizonY + z * (h - horizonY - 8);
        const sway = Math.sin(T * 1.6 - gx * 0.008 + i) * (2 + z * 5) + hit * 8;
        drawWordLine(
          ctx,
          pickWord(i).slice(0, 7),
          gx + sway,
          gy,
          -Math.PI / 2 + (grassRng() - 0.5) * 0.48,
          6 + z * 6,
          i % 2 === 0 ? "rgba(95, 132, 126, 0.34)" : "rgba(155, 102, 126, 0.28)",
          false,
          0.75
        );
      }
      ctx.restore();

      // Reusable word-petal daisy renderer
      const drawWordDaisy = (dx, dy, radius, tilt, alpha = 1, rotOffset = 0) => {
        ctx.save();
        ctx.translate(dx, dy);
        ctx.globalAlpha = clamp(alpha, 0, 1);
        const petals = 9;
        for (let p = 0; p < petals; p++) {
          const ang = (p / petals) * Math.PI * 2 + rotOffset;
          const px = Math.cos(ang) * radius * 0.62;
          const py = Math.sin(ang) * radius * 0.62 * tilt;
          drawWordLine(ctx, "love", px, py, ang, Math.max(4.8, radius * 0.22), "#fff2f6", true, 0.94);
        }
        ctx.fillStyle = "#ffbe55";
        ctx.shadowColor = "#ff9d2e";
        ctx.shadowBlur = Math.max(4, radius * 0.4);
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * 0.24, radius * 0.24 * tilt, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      // Background meadow daisies
      const meadowRng = mulberry32(909);
      for (let i = 0; i < 42; i++) {
        const z = Math.pow(meadowRng(), 1.45);
        const fy = horizonY + 18 + z * (h - horizonY - 40);
        const fx = meadowRng() * w;
        const fr = 8 + z * 26;
        const sw = Math.sin(T * 1.5 - fx * 0.008 + i) * (2 + z * 9) + hit * 10;
        drawWordDaisy(fx - sw, fy, fr, 0.58 + z * 0.26, 0.55 + z * 0.42, i * 0.4);
      }

      // Shaded cylindrical word-band helper (gives armor real 3D roundness!)
      const drawArmorBand = (cx, y, halfW, height, baseRgb, wordOffset, rimBoost = 1) => {
        ctx.save();
        const grad = ctx.createLinearGradient(cx - halfW, y, cx + halfW, y);
        grad.addColorStop(0, "rgba(18, 12, 16, 0.96)");
        grad.addColorStop(0.28, `rgba(${baseRgb[0]}, ${baseRgb[1]}, ${baseRgb[2]}, 0.42)`);
        grad.addColorStop(0.5, "rgba(255, 240, 246, 0.24)");
        grad.addColorStop(0.84, `rgba(${baseRgb[0]}, ${baseRgb[1]}, ${baseRgb[2]}, 0.16)`);
        grad.addColorStop(1, "rgba(255, 110, 170, 0.42)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(cx - halfW, y - height / 2, halfW * 2, height, 6);
        ctx.fill();

        const cols = Math.max(2, Math.floor((halfW * 2) / 38));
        for (let c = 0; c < cols; c++) {
          const nx = cols === 1 ? 0 : (c / (cols - 1)) * 2 - 1;
          const x = cx + nx * halfW * 0.82;
          const keyLit = Math.pow(clamp(-nx * 0.72 + 0.45, 0, 1), 1.8);
          const rim = Math.pow(Math.abs(nx), 4) * 0.55 * rimBoost;
          const bright = clamp(0.26 + keyLit * 0.85 + rim, 0.2, 1.15);
          const col = nx > 0.65
            ? `rgba(255, 130, 182, ${clamp(bright, 0, 1)})`
            : `rgba(${Math.round(clamp(baseRgb[0] * bright, 0, 255))},${Math.round(clamp(baseRgb[1] * bright, 0, 255))},${Math.round(clamp(baseRgb[2] * bright, 0, 255))},0.96)`;
          drawWordLine(ctx, pickWord(wordOffset + c).slice(0, 8), x, y, 0, Math.max(6.2, height * 0.52), col, true, 0.95);
        }
        ctx.restore();
      };

      const kx = w * 0.5;
      const bob = Math.sin(T * 1.3) * 2.5;
      const gust = 1 + 0.7 * Math.exp(-Math.pow((T - NEW_YEAR - 0.5) / 1.2, 2));

      // Billowing crimson-cream word cape flowing left behind the knight
      for (let r = 0; r < 16; r++) {
        const q = r / 15;
        const startX = kx - 48;
        const startY = h * 0.4 + q * 118 + bob;
        const span = 240 + q * 120;
        const segs = 7;
        for (let s = 0; s < segs; s++) {
          const u = s / (segs - 1);
          const px = startX - span * u;
          const waveY = Math.sin(u * 5.2 - T * 3.0 + q * 2.4) * 16 * u * gust;
          const py = startY + u * (q * 115 - 26) + waveY;
          const foldLit = clamp(0.45 - Math.cos(u * 5.2 - T * 3.0 + q * 2.4) * 0.42, 0.16, 1.05);
          const edge = r === 0 || r === 15 || s === segs - 1;
          const col = edge
            ? "rgba(255, 232, 224, 0.92)"
            : `rgba(${Math.round(165 + foldLit * 90)},${Math.round(72 + foldLit * 120)},${Math.round(88 + foldLit * 105)},0.88)`;
          drawWordLine(ctx, pickWord(r * 7 + s).slice(0, 9), px, py, -0.18 + u * 0.06, 8.2, col, true, foldLit);
        }
      }

      // Knight armored shoulders + torso + belt
      const bodyY = h * 0.42 + bob * 0.4;
      drawArmorBand(kx - 78, bodyY + 18, 36, 26, [235, 206, 218], 12);
      drawArmorBand(kx + 78, bodyY + 18, 36, 26, [235, 206, 218], 24);
      for (let r = 0; r < 11; r++) {
        const t = r / 10;
        const halfW = 74 - Math.sin(t * Math.PI * 0.72) * 14 + (t > 0.7 ? (t - 0.7) * 110 : 0);
        const col = t > 0.66 && t < 0.76 ? [255, 160, 148] : [238, 210, 224];
        drawArmorBand(kx, bodyY + r * 20, halfW, 18, col, r * 5);
      }
      // Golden belt buckle
      ctx.save();
      ctx.strokeStyle = "#f5c451";
      ctx.shadowColor = "#f5c451";
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2.4;
      ctx.strokeRect(kx - 16, bodyY + 128, 32, 24);
      ctx.restore();

      // Cream scarf wrapped around neck
      for (let s = 0; s < 3; s++) {
        drawArmorBand(kx, bodyY - 22 + s * 11, 56 - s * 4, 12, [255, 232, 208], 90 + s * 4, 0.4);
      }

      // Knight helmet + visor + crown + ruby centerpiece
      const headY = h * 0.31 + bob * 0.9;
      drawArmorBand(kx, headY, 44, 68, [246, 224, 234], 44, 1.3);
      // Visor slit
      ctx.fillStyle = "#020103";
      ctx.beginPath();
      ctx.moveTo(kx - 36, headY - 8);
      ctx.lineTo(kx, headY + 2);
      ctx.lineTo(kx + 36, headY - 8);
      ctx.lineTo(kx + 36, headY + 1);
      ctx.lineTo(kx, headY + 10);
      ctx.lineTo(kx - 36, headY + 1);
      ctx.closePath();
      ctx.fill();

      // Breath holes on helmet cheek plates
      for (const side of [-1, 1]) {
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            ctx.fillStyle = "#040204";
            ctx.beginPath();
            ctx.arc(kx + side * (12 + c * 8), headY + 14 + r * 7, 1.9, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Golden spiked crown
      ctx.save();
      ctx.fillStyle = "#22120c";
      ctx.strokeStyle = "#f5c451";
      ctx.shadowColor = "rgba(255, 198, 92, 0.85)";
      ctx.shadowBlur = 14;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(kx - 46, headY - 30);
      ctx.lineTo(kx - 48, headY - 62);
      ctx.lineTo(kx - 28, headY - 42);
      ctx.lineTo(kx - 16, headY - 68);
      ctx.lineTo(kx, headY - 46);
      ctx.lineTo(kx + 16, headY - 68);
      ctx.lineTo(kx + 28, headY - 42);
      ctx.lineTo(kx + 48, headY - 62);
      ctx.lineTo(kx + 46, headY - 30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crown pearls + glowing ruby center gem
      ctx.fillStyle = "#fff2db";
      for (const px of [-48, -16, 16, 48]) {
        ctx.beginPath();
        ctx.arc(kx + px, headY - (Math.abs(px) > 20 ? 64 : 70), 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#ff4d83";
      ctx.shadowColor = "#ff2d6f";
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.ellipse(kx, headY - 36, 4.5, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Raised left armored arm offering a glowing daisy toward the viewer
      const offerT = easeInOutCubic(clamp((T - 9.1) / 2.6, 0, 1));
      const handX = kx - 82 - offerT * 42;
      const handY = bodyY + 116 - offerT * 18;
      drawArmorBand(kx - 92, bodyY + 64, 24, 22, [235, 206, 218], 66);
      drawArmorBand(handX, handY, 22 + offerT * 10, 18 + offerT * 8, [246, 224, 234], 72);
      // Stem + glowing offered daisy
      const daisyR = 24 + offerT * 28;
      ctx.save();
      ctx.strokeStyle = "rgba(130, 190, 168, 0.9)";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(handX - 4, handY + 12);
      ctx.quadraticCurveTo(handX + 8, handY - 26, handX - 2, handY - daisyR * 1.9);
      ctx.stroke();
      ctx.restore();
      drawWordDaisy(handX - 2, handY - daisyR * 1.9, daisyR, 0.88, 1, Math.sin(T * 1.1) * 0.12);

      // Foreground large parallax daisies
      const fg = [
        [0.08, 0.88, 42], [0.2, 0.96, 36], [0.79, 0.94, 40], [0.92, 0.86, 44],
      ];
      fg.forEach(([fx, fy, fr], i) => {
        const sw = Math.sin(T * 1.4 + i * 1.8) * 6 + hit * 10;
        drawWordDaisy(fx * w - sw, fy * h, fr, 0.72, 0.96, i * 0.7);
      });

      // Soft bottom vignette for caption legibility
      const vig = ctx.createLinearGradient(0, h * 0.74, 0, h);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(0,0,0,0.72)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, h * 0.74, w, h * 0.26);

      // Soft screen flash on 2026 -> 2027 drop
      if (hit > 0.01) {
        ctx.fillStyle = `rgba(255, 90, 144, ${hit * 0.09})`;
        ctx.fillRect(0, 0, w, h);
      }

      this.drawNameHeader(ctx, w, 46, 1, "#fff6e8");
      this.drawDaysBadge(ctx, w, 74);

      // Typewriter caption lines with glowing pink heart
      const drawCaption = (text, alpha, typed) => {
        if (!text || alpha <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = clamp(alpha, 0, 1);
        ctx.font = '400 24px "JetBrains Mono", monospace';
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        const shown = text.slice(0, Math.max(0, typed));
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "rgba(0,0,0,0.9)";
        ctx.shadowBlur = 12;
        ctx.fillText(shown, 42, h - 42);
        if (typed > text.length + 1) {
          const hw = ctx.measureText(text).width + 18;
          ctx.fillStyle = "#ff4d83";
          ctx.shadowColor = "#ff2d6f";
          ctx.shadowBlur = 16;
          ctx.fillText("♥", 42 + hw, h - 42);
        }
        ctx.restore();
      };

      const l1 = this.config.line1 || "i loved you in 2026";
      const l2 = this.config.line2 || "i’ll love you in 2027";
      drawCaption(l1, 1 - clamp((T - 5.2) / 0.8, 0, 1), Math.floor((T + 0.6) * 14));
      drawCaption(l2, clamp((T - 7.3) / 0.35, 0, 1), Math.floor((T - 7.3) * 13));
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

      // Cinema-grade offscreen screen bloom pass (adds soft luminous glow like the reels)
      if (!this.glowCanvas) {
        this.glowCanvas = document.createElement("canvas");
        this.glowCanvas.width = Math.round(w / 4);
        this.glowCanvas.height = Math.round(h / 4);
        this.glowCtx = this.glowCanvas.getContext("2d");
      }
      const gctx = this.glowCtx;
      const gw = this.glowCanvas.width;
      const gh = this.glowCanvas.height;
      gctx.save();
      gctx.globalCompositeOperation = "copy";
      if ("filter" in gctx) {
        gctx.filter = "blur(8px) brightness(1.5) saturate(1.45)";
        gctx.drawImage(this.canvas, 0, 0, gw, gh);
        gctx.filter = "none";
      } else {
        gctx.drawImage(this.canvas, 0, 0, gw, gh);
      }
      gctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = 0.42;
      ctx.drawImage(this.glowCanvas, 0, 0, w, h);
      ctx.restore();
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
