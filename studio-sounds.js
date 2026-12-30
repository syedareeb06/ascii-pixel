/**
 * studio-sounds.js — Zero-dependency Web Audio synthesizer executing exact
 * sound recipes from the local React Bits archive (C:\Users\Syed Areeb Affan\animation\extra\):
 *   tink, bead, bloom, breeze, clasp, unclasp, wand, uplink, confetti
 */
(function (global) {
  "use strict";

  const RECIPES = {
    tink: {
      duration: 0.08,
      seed: 18,
      loudness: -24,
      lowpass: 8500,
      reverb: { mix: 0.08, decay: 0.25, predelay: 0.01, damp: 7000 },
      layers: [
        {
          type: "tone",
          freq: 1760,
          partials: [[1, 1, 1], [2.32, 0.14, 0.45], [4.25, 0.04, 0.25]],
          env: { attack: 0.0012, decay: 0.045, curve: 6 },
        },
        {
          type: "noise",
          color: "pink",
          at: 0,
          gain: -26,
          filter: [
            { type: "bandpass", freq: 3000, q: 1.2 },
            { type: "lowpass", freq: 7800, q: 0.5 },
          ],
          env: { attack: 0.0006, decay: 0.002, curve: 6 },
        },
      ],
    },

    bead: {
      duration: 0.22,
      seed: 21,
      loudness: -22,
      lowpass: 9000,
      reverb: { mix: 0.12, decay: 0.45, predelay: 0.01, damp: 6000 },
      layers: [
        {
          type: "tone",
          freq: 880,
          at: 0,
          gain: 0,
          partials: [[1, 1, 1], [2.76, 0.108, 0.4], [5.4, 0.027, 0.22]],
          env: { attack: 0.0025, decay: 0.17, curve: 6 },
        },
      ],
    },

    clasp: {
      duration: 0.12,
      seed: 31,
      loudness: -20,
      lowpass: 7000,
      reverb: { mix: 0.06, decay: 0.22, predelay: 0.01, damp: 5000 },
      layers: [
        {
          type: "tone",
          freq: { from: 500, to: 420, time: 0.012 },
          at: 0,
          gain: 0,
          env: { attack: 0.0015, decay: 0.028, curve: 6 },
        },
        {
          type: "noise",
          color: "pink",
          at: 0,
          gain: -17,
          filter: [
            { type: "bandpass", freq: 1100, q: 0.8 },
            { type: "lowpass", freq: 2860, q: 0.5 },
          ],
          env: { attack: 0.001, decay: 0.006, curve: 6 },
        },
        {
          type: "tone",
          freq: { from: 700, to: 610, time: 0.012 },
          at: 0.045,
          gain: 0,
          env: { attack: 0.0015, decay: 0.035, curve: 6 },
        },
        {
          type: "noise",
          color: "pink",
          at: 0.045,
          gain: -19,
          filter: [
            { type: "bandpass", freq: 1450, q: 0.8 },
            { type: "lowpass", freq: 3770, q: 0.5 },
          ],
          env: { attack: 0.001, decay: 0.006, curve: 6 },
        },
      ],
    },

    unclasp: {
      duration: 0.12,
      seed: 32,
      loudness: -20,
      lowpass: 7000,
      reverb: { mix: 0.06, decay: 0.22, predelay: 0.01, damp: 5000 },
      layers: [
        {
          type: "tone",
          freq: { from: 680, to: 600, time: 0.012 },
          at: 0,
          gain: 0,
          env: { attack: 0.0015, decay: 0.026, curve: 6 },
        },
        {
          type: "noise",
          color: "pink",
          at: 0,
          gain: -18,
          filter: [
            { type: "bandpass", freq: 1400, q: 0.8 },
            { type: "lowpass", freq: 3640, q: 0.5 },
          ],
          env: { attack: 0.001, decay: 0.006, curve: 6 },
        },
        {
          type: "tone",
          freq: { from: 470, to: 390, time: 0.014 },
          at: 0.045,
          gain: 0,
          env: { attack: 0.0015, decay: 0.035, curve: 6 },
        },
        {
          type: "noise",
          color: "pink",
          at: 0.045,
          gain: -17,
          filter: [
            { type: "bandpass", freq: 1000, q: 0.8 },
            { type: "lowpass", freq: 2600, q: 0.5 },
          ],
          env: { attack: 0.001, decay: 0.006, curve: 6 },
        },
      ],
    },

    breeze: {
      duration: 0.48,
      seed: 62,
      loudness: -21,
      lowpass: 6000,
      highpass: 150,
      reverb: { mix: 0.14, decay: 0.5, predelay: 0.01, damp: 5000 },
      layers: [
        {
          type: "noise",
          color: "pink",
          filter: { type: "bandpass", freq: { from: 500, to: 1600, time: 0.36 }, q: 0.8 },
          env: { attack: 0.22, decay: 0.2 },
        },
        {
          type: "tone",
          freq: { from: 330, to: 440, time: 0.3 },
          gain: -15,
          env: { attack: 0.16, decay: 0.2 },
        },
      ],
    },

    bloom: {
      duration: 0.95,
      seed: 41,
      loudness: -19,
      lowpass: 7500,
      reverb: { mix: 0.18, decay: 0.8, predelay: 0.01, damp: 5500 },
      layers: [
        {
          type: "tone",
          freq: 587.33,
          at: 0,
          gain: 0,
          partials: [[1, 1, 1], [2, 0.16, 0.55], [3, 0.04, 0.35]],
          env: { attack: 0.004, decay: 0.5 },
        },
        {
          type: "tone",
          freq: 880,
          at: 0.09,
          gain: 0,
          partials: [[1, 1, 1], [2, 0.16, 0.55], [3, 0.04, 0.35]],
          env: { attack: 0.004, decay: 0.75 },
        },
        {
          type: "tone",
          freq: 1760,
          at: 0.09,
          gain: -22,
          partials: [[1, 1, 1], [2, 0.08, 0.55], [3, 0.02, 0.35]],
          env: { attack: 0.004, decay: 0.4 },
        },
      ],
    },

    uplink: {
      duration: 0.75,
      seed: 223,
      loudness: -20,
      lowpass: 7000,
      highpass: 150,
      reverb: { mix: 0.16, decay: 0.6, predelay: 0.01, damp: 6500 },
      layers: [
        {
          type: "noise",
          color: "pink",
          at: 0,
          gain: -8,
          filter: { type: "bandpass", freq: { from: 600, to: 2000, time: 0.21 }, q: 0.8 },
          env: { attack: 0.16, decay: 0.08 },
        },
        {
          type: "tone",
          freq: 1174.66,
          at: 0.17,
          gain: 0,
          fm: { ratio: 2, index: { from: 0.8, to: 0, time: 0.3 } },
          env: { attack: 0.002, decay: 0.5 },
        },
      ],
    },

    wand: {
      duration: 1.3,
      seed: 145,
      loudness: -19,
      lowpass: 9500,
      highpass: 200,
      reverb: { mix: 0.34, decay: 1.4, predelay: 0.01, damp: 7500 },
      layers: [
        { type: "tone", freq: 587.33, at: 0.0, gain: -4.0, pan: -0.3, partials: [[1, 1, 1], [2.76, 0.048, 0.4], [5.4, 0.012, 0.22]], env: { attack: 0.0025, decay: 0.3 } },
        { type: "tone", freq: 739.99, at: 0.05, gain: -4.8, pan: 0.3, partials: [[1, 1, 1], [2.76, 0.048, 0.4], [5.4, 0.012, 0.22]], env: { attack: 0.0025, decay: 0.35 } },
        { type: "tone", freq: 880.0, at: 0.1, gain: -5.6, pan: -0.3, partials: [[1, 1, 1], [2.76, 0.048, 0.4], [5.4, 0.012, 0.22]], env: { attack: 0.0025, decay: 0.4 } },
        { type: "tone", freq: 1174.66, at: 0.15, gain: -6.4, pan: 0.3, partials: [[1, 1, 1], [2.76, 0.048, 0.4], [5.4, 0.012, 0.22]], env: { attack: 0.0025, decay: 0.45 } },
        { type: "tone", freq: 1479.98, at: 0.2, gain: -7.2, pan: -0.3, partials: [[1, 1, 1], [2.76, 0.048, 0.4], [5.4, 0.012, 0.22]], env: { attack: 0.0025, decay: 0.5 } },
        { type: "tone", freq: 1760.0, at: 0.25, gain: -8.0, pan: 0.3, partials: [[1, 1, 1], [2.76, 0.048, 0.4], [5.4, 0.012, 0.22]], env: { attack: 0.0025, decay: 0.55 } },
        { type: "tone", freq: 2349.32, at: 0.3, gain: -8.8, pan: -0.3, partials: [[1, 1, 1], [2.76, 0.048, 0.4], [5.4, 0.012, 0.22]], env: { attack: 0.0025, decay: 0.6 } },
        {
          type: "noise",
          color: "pink",
          at: 0,
          gain: -18,
          filter: { type: "bandpass", freq: { from: 2000, to: 7000, time: 0.9 }, q: 0.5 },
          env: { attack: 0.3, decay: 0.6 },
        },
      ],
    },

    confetti: {
      duration: 1.1,
      seed: 254,
      loudness: -20,
      lowpass: 7000,
      reverb: { mix: 0.24, decay: 0.9, predelay: 0.01, damp: 7000 },
      layers: [
        { type: "tone", freq: { from: 900, to: 300, time: 0.015 }, at: 0, gain: -2, env: { attack: 0.001, decay: 0.03 } },
        {
          type: "noise",
          color: "pink",
          at: 0,
          gain: -10,
          filter: [
            { type: "bandpass", freq: 1200, q: 0.6 },
            { type: "lowpass", freq: 3120, q: 0.5 },
          ],
          env: { attack: 0.001, decay: 0.012 },
        },
        { type: "tone", freq: 880, at: 0.175, gain: -12.8, pan: -0.22, partials: [[1, 1, 1], [2.76, 0.024, 0.4]], env: { attack: 0.0025, decay: 0.16 } },
        { type: "tone", freq: 987.77, at: 0.22, gain: -12.6, pan: -0.72, partials: [[1, 1, 1], [2.76, 0.024, 0.4]], env: { attack: 0.0025, decay: 0.12 } },
        { type: "tone", freq: 1760, at: 0.252, gain: -10.0, pan: -0.51, partials: [[1, 1, 1], [2.76, 0.024, 0.4]], env: { attack: 0.0025, decay: 0.07 } },
        { type: "tone", freq: 1760, at: 0.362, gain: -10.8, pan: 0.73, partials: [[1, 1, 1], [2.76, 0.024, 0.4]], env: { attack: 0.0025, decay: 0.13 } },
        { type: "tone", freq: 1174.66, at: 0.375, gain: -15.6, pan: 0.08, partials: [[1, 1, 1], [2.76, 0.024, 0.4]], env: { attack: 0.0025, decay: 0.16 } },
        { type: "tone", freq: 1318.51, at: 0.455, gain: -14.9, pan: -0.49, partials: [[1, 1, 1], [2.76, 0.024, 0.4]], env: { attack: 0.0025, decay: 0.09 } },
        { type: "tone", freq: 1479.98, at: 0.513, gain: -15.5, pan: 0.43, partials: [[1, 1, 1], [2.76, 0.024, 0.4]], env: { attack: 0.0025, decay: 0.15 } },
        { type: "tone", freq: 1318.51, at: 0.597, gain: -9.7, pan: 0.78, partials: [[1, 1, 1], [2.76, 0.024, 0.4]], env: { attack: 0.0025, decay: 0.09 } },
      ],
    },

    crystal: {
      duration: 2.0,
      seed: 118,
      loudness: -21,
      lowpass: 9000,
      highpass: 60,
      reverb: { mix: 0.34, decay: 1.8, predelay: 0.01, damp: 7000 },
      layers: [
        { type: "tone", freq: { from: 80, to: 50, time: 0.24 }, at: 0, gain: -6, env: { attack: 0.004, decay: 0.35 } },
        { type: "tone", freq: 1174.66, at: 0, gain: -3, pan: -0.3, partials: [[1, 1, 1], [2.76, 0.06, 0.4]], env: { attack: 0.0025, decay: 1.1 } },
        { type: "tone", freq: 1760.0, at: 0, gain: -6, pan: 0.3, partials: [[1, 1, 1], [2.76, 0.06, 0.4]], env: { attack: 0.0025, decay: 0.9 } },
        { type: "tone", freq: 2349.32, at: 0, gain: -9, pan: 0, partials: [[1, 1, 1], [2.76, 0.06, 0.4]], env: { attack: 0.0025, decay: 0.65 } },
        { type: "tone", freq: 1567.98, at: 0.12, gain: -15, pan: -0.5, env: { attack: 0.0025, decay: 0.4 } },
        { type: "tone", freq: 1975.53, at: 0.32, gain: -17, pan: 0.6, env: { attack: 0.0025, decay: 0.45 } },
      ],
    },

    data: {
      duration: 0.42,
      seed: 313,
      loudness: -24,
      lowpass: 5000,
      highpass: 220,
      reverb: { mix: 0.08, decay: 0.28, predelay: 0.01, damp: 5000 },
      layers: [
        { type: "tone", freq: 659.26, at: 0.0, gain: -8, pan: -0.2, env: { attack: 0.002, decay: 0.02 } },
        { type: "tone", freq: 1567.98, at: 0.03, gain: -6, pan: 0.1, env: { attack: 0.002, decay: 0.02 } },
        { type: "tone", freq: 783.99, at: 0.07, gain: -7, pan: -0.1, env: { attack: 0.002, decay: 0.02 } },
        { type: "tone", freq: 987.77, at: 0.11, gain: -7, pan: 0.3, env: { attack: 0.002, decay: 0.02 } },
        { type: "tone", freq: 1174.66, at: 0.15, gain: -6, pan: -0.2, env: { attack: 0.002, decay: 0.02 } },
        { type: "tone", freq: 1567.98, at: 0.19, gain: -5, pan: 0.25, env: { attack: 0.002, decay: 0.022 } },
        { type: "tone", freq: 1318.51, at: 0.23, gain: -5, pan: 0.0, env: { attack: 0.002, decay: 0.035 } },
      ],
    },
  };

  const dbToGain = (db) => Math.pow(10, (db || 0) / 20);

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

  function createNoiseBuffer(ctx, duration, color, seed) {
    const length = Math.max(1, Math.ceil(ctx.sampleRate * Math.max(0.15, duration)));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    const rand = mulberry32(seed || 17);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < length; i++) {
      const white = rand() * 2 - 1;
      if (color === "pink") {
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.065;
        b6 = white * 0.115926;
      } else {
        data[i] = white * 0.35;
      }
    }
    return buffer;
  }

  function createReverbImpulse(ctx, decay, damp) {
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * Math.min(2.2, Math.max(0.18, decay))));
    const impulse = ctx.createBuffer(2, length, sampleRate);
    const rand = mulberry32(Math.floor(decay * 1000) + 91);
    const lpAlpha = Math.min(0.95, Math.max(0.1, (damp || 6000) / (sampleRate * 0.5)));

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, 2.8);
        const white = rand() * 2 - 1;
        prev = prev + lpAlpha * (white - prev);
        data[i] = prev * env;
      }
    }
    return impulse;
  }

  class StudioSoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = false;
      this.reverbCache = new Map();
      this.noiseCache = new Map();
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setEnabled(flag) {
      this.enabled = Boolean(flag);
      if (this.enabled) this.ensureContext();
    }

    getReverb(ctx, cfg) {
      const key = `${cfg.decay.toFixed(2)}-${cfg.damp || 6000}`;
      if (!this.reverbCache.has(key)) {
        this.reverbCache.set(key, createReverbImpulse(ctx, cfg.decay, cfg.damp));
      }
      return this.reverbCache.get(key);
    }

    getNoise(ctx, duration, color, seed) {
      const key = `${color}-${seed}`;
      if (!this.noiseCache.has(key)) {
        this.noiseCache.set(key, createNoiseBuffer(ctx, Math.max(1.2, duration), color, seed));
      }
      return this.noiseCache.get(key);
    }

    play(name, force = false) {
      if (!this.enabled && !force) return;
      const recipe = RECIPES[name];
      if (!recipe) return;

      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + 0.005;
      const master = ctx.createGain();
      master.gain.value = dbToGain(recipe.loudness ?? -20) * 1.65;

      let tail = master;
      if (recipe.highpass) {
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.value = recipe.highpass;
        tail.connect(hp);
        tail = hp;
      }
      if (recipe.lowpass) {
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = recipe.lowpass;
        tail.connect(lp);
        tail = lp;
      }

      tail.connect(ctx.destination);

      let reverbSend = null;
      if (recipe.reverb && recipe.reverb.mix > 0) {
        const convolver = ctx.createConvolver();
        convolver.buffer = this.getReverb(ctx, recipe.reverb);
        const wet = ctx.createGain();
        wet.gain.value = Math.min(0.65, recipe.reverb.mix);
        tail.connect(convolver);
        convolver.connect(wet);
        wet.connect(ctx.destination);
        reverbSend = wet;
      }

      recipe.layers.forEach((layer, idx) => {
        const start = now + (layer.at || 0);
        const env = layer.env || { attack: 0.003, decay: 0.15 };
        const attack = Math.max(0.001, env.attack || 0.003);
        const decay = Math.max(0.008, env.decay || 0.12);
        const end = start + attack + decay + 0.04;
        const layerGainVal = dbToGain(layer.gain || 0);

        const panNode = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
        if (panNode) {
          panNode.pan.value = Math.max(-1, Math.min(1, layer.pan || 0));
          panNode.connect(master);
        }
        const dest = panNode || master;

        if (layer.type === "tone") {
          const partials = layer.partials || [[1, 1, 1]];
          partials.forEach(([ratio, amp, decayMul]) => {
            const osc = ctx.createOscillator();
            osc.type = "sine";
            const g = ctx.createGain();
            const pDecay = Math.max(0.008, decay * (decayMul || 1));

            if (typeof layer.freq === "object" && layer.freq !== null) {
              const fFrom = Math.max(20, layer.freq.from * ratio);
              const fTo = Math.max(20, layer.freq.to * ratio);
              osc.frequency.setValueAtTime(fFrom, start);
              osc.frequency.exponentialRampToValueAtTime(fTo, start + (layer.freq.time || decay));
            } else {
              osc.frequency.setValueAtTime(Math.max(20, layer.freq * ratio), start);
            }

            if (layer.fm && ratio === 1) {
              const mod = ctx.createOscillator();
              const modGain = ctx.createGain();
              mod.type = "sine";
              mod.frequency.setValueAtTime(layer.freq * layer.fm.ratio, start);
              const idxFrom = typeof layer.fm.index === "object" ? layer.fm.index.from : layer.fm.index;
              const idxTo = typeof layer.fm.index === "object" ? layer.fm.index.to : 0;
              const idxTime = typeof layer.fm.index === "object" ? layer.fm.index.time : decay;
              modGain.gain.setValueAtTime(layer.freq * idxFrom, start);
              modGain.gain.exponentialRampToValueAtTime(Math.max(0.1, layer.freq * Math.max(0.001, idxTo)), start + idxTime);
              mod.connect(modGain);
              modGain.connect(osc.frequency);
              mod.start(start);
              mod.stop(start + attack + pDecay + 0.04);
            }

            const peak = Math.max(0.0001, layerGainVal * amp);
            g.gain.setValueAtTime(0.0001, start);
            g.gain.linearRampToValueAtTime(peak, start + attack);
            g.gain.exponentialRampToValueAtTime(0.0001, start + attack + pDecay);

            osc.connect(g);
            g.connect(dest);
            osc.start(start);
            osc.stop(start + attack + pDecay + 0.04);
          });
        } else if (layer.type === "noise") {
          const src = ctx.createBufferSource();
          src.buffer = this.getNoise(ctx, recipe.duration, layer.color || "pink", (recipe.seed || 17) + idx);
          let node = src;

          const filters = Array.isArray(layer.filter)
            ? layer.filter
            : layer.filter
            ? [layer.filter]
            : [];

          filters.forEach((f) => {
            const bq = ctx.createBiquadFilter();
            bq.type = f.type || "bandpass";
            if (f.q) bq.Q.value = f.q;
            if (typeof f.freq === "object" && f.freq !== null) {
              bq.frequency.setValueAtTime(Math.max(40, f.freq.from), start);
              bq.frequency.exponentialRampToValueAtTime(Math.max(40, f.freq.to), start + (f.freq.time || decay));
            } else {
              bq.frequency.setValueAtTime(Math.max(40, f.freq || 1000), start);
            }
            node.connect(bq);
            node = bq;
          });

          const g = ctx.createGain();
          const peak = Math.max(0.0001, layerGainVal);
          g.gain.setValueAtTime(0.0001, start);
          g.gain.linearRampToValueAtTime(peak, start + attack);
          g.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);

          node.connect(g);
          g.connect(dest);
          src.start(start);
          src.stop(end);
        }
      });

      const cleanupMs = Math.ceil((recipe.duration + (recipe.reverb?.decay || 0.4) + 0.2) * 1000);
      setTimeout(() => {
        try {
          master.disconnect();
          if (reverbSend) reverbSend.disconnect();
        } catch (_e) {
          // ignore
        }
      }, cleanupMs);
    }
  }

  global.StudioSounds = new StudioSoundEngine();
})(window);
