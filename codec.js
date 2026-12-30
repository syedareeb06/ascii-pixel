/**
 * codec.js — Self-contained URL hash encoder / decoder for ASCII Studio.
 * Supports:
 *   #s=...  → Compressed Photo/Video ASCII frame + RGB colors + styling + note
 *   #t=...  → Ultra-compact Word-Art Template payload (name, date, words, lines, template)
 * Zero backend required — links never expire and work natively on GitHub Pages!
 */
(function (global) {
  "use strict";

  const hasCompression =
    typeof CompressionStream !== "undefined" &&
    typeof DecompressionStream !== "undefined";

  function bytesToBase64Url(bytes) {
    let binary = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function base64UrlToBytes(b64url) {
    let b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  async function deflateBytes(inputBytes) {
    const cs = new CompressionStream("deflate-raw");
    const writer = cs.writable.getWriter();
    writer.write(inputBytes);
    writer.close();
    const out = await new Response(cs.readable).arrayBuffer();
    return new Uint8Array(out);
  }

  async function inflateBytes(compressedBytes) {
    const ds = new DecompressionStream("deflate-raw");
    const writer = ds.writable.getWriter();
    writer.write(compressedBytes);
    writer.close();
    const out = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(out);
  }

  function packColors12(lines, colors) {
    if (!colors || !colors.length) return "";
    let out = "";
    for (let r = 0; r < lines.length; r++) {
      const line = lines[r];
      const rowColors = colors[r];
      if (!rowColors) continue;
      for (let c = 0; c < line.length; c++) {
        if (line[c] === " ") continue;
        const rgb = rowColors[c];
        if (!rgb) {
          out += "fff";
          continue;
        }
        const rq = Math.min(15, Math.round(rgb[0] / 17));
        const gq = Math.min(15, Math.round(rgb[1] / 17));
        const bq = Math.min(15, Math.round(rgb[2] / 17));
        out += rq.toString(16) + gq.toString(16) + bq.toString(16);
      }
    }
    return out;
  }

  function unpackColors12(lines, packed) {
    if (!packed) return null;
    const colors = [];
    let idx = 0;
    for (let r = 0; r < lines.length; r++) {
      const line = lines[r];
      const row = new Array(line.length);
      for (let c = 0; c < line.length; c++) {
        if (line[c] === " ") {
          row[c] = null;
          continue;
        }
        if (idx + 2 < packed.length) {
          const rq = parseInt(packed[idx], 16) * 17;
          const gq = parseInt(packed[idx + 1], 16) * 17;
          const bq = parseInt(packed[idx + 2], 16) * 17;
          row[c] = [rq, gq, bq];
          idx += 3;
        } else {
          row[c] = [245, 245, 247];
        }
      }
      colors.push(row);
    }
    return colors;
  }

  async function encodeJson(obj) {
    const rawBytes = new TextEncoder().encode(JSON.stringify(obj));
    if (hasCompression && rawBytes.length > 260) {
      try {
        const compressed = await deflateBytes(rawBytes);
        if (compressed.length < rawBytes.length) {
          return "z." + bytesToBase64Url(compressed);
        }
      } catch (_err) {
        // Fallback below
      }
    }
    return "j." + bytesToBase64Url(rawBytes);
  }

  async function decodeJson(token) {
    if (!token || typeof token !== "string") return null;
    const dot = token.indexOf(".");
    if (dot !== 1) return null;
    const mode = token[0];
    const body = token.slice(2);
    const bytes = base64UrlToBytes(body);
    let rawBytes = bytes;
    if (mode === "z") {
      if (!hasCompression) {
        throw new Error("This browser cannot decompress this link.");
      }
      rawBytes = await inflateBytes(bytes);
    } else if (mode !== "j") {
      return null;
    }
    return JSON.parse(new TextDecoder().decode(rawBytes));
  }

  async function encodePayload(frame, options) {
    const payload = {
      v: 2,
      cols: frame.cols,
      rows: frame.rows,
      lines: frame.lines,
      cm: options.colorMode || "mono",
      cs: options.charset || "classic",
      g: options.glow ? 1 : 0,
      sh: options.shimmer ? 1 : 0,
      sl: options.scanlines ? 1 : 0,
      rv: options.reveal || "vortex",
      n: (options.note || "").trim(),
      f: (options.from || "").trim(),
    };
    if (options.faceBox && typeof options.faceBox.x === "number") {
      payload.fb = [
        Math.round(options.faceBox.x * 1000) / 1000,
        Math.round(options.faceBox.y * 1000) / 1000,
        Math.round(options.faceBox.w * 1000) / 1000,
        Math.round(options.faceBox.h * 1000) / 1000,
      ];
    }
    if (options.colorMode === "rgb" && frame.colors) {
      payload.rgb = packColors12(frame.lines, frame.colors);
    }
    return encodeJson(payload);
  }

  async function decodePayload(token) {
    const data = await decodeJson(token);
    if (!data || !Array.isArray(data.lines) || !data.lines.length) return null;
    const frame = {
      cols: Number(data.cols) || data.lines[0].length,
      rows: Number(data.rows) || data.lines.length,
      lines: data.lines,
      colors: data.rgb ? unpackColors12(data.lines, data.rgb) : null,
    };
    const hasV2 = Number(data.v) >= 2;
    const faceBox =
      Array.isArray(data.fb) && data.fb.length === 4
        ? { x: data.fb[0], y: data.fb[1], w: data.fb[2], h: data.fb[3] }
        : null;
    return {
      frame,
      options: {
        colorMode: data.cm || "mono",
        charset: data.cs || "classic",
        glow: Boolean(data.g),
        shimmer: hasV2 ? Boolean(data.sh) : true,
        scanlines: hasV2 ? Boolean(data.sl) : true,
        reveal: data.rv || "vortex",
        faceBox,
        note: data.n || "",
        from: data.f || "",
      },
    };
  }

  async function encodeTemplate(config) {
    const payload = {
      t: config.id || "words",
      nm: (config.name || "").trim(),
      dt: (config.since || "").trim(),
      w: (config.words || "").trim(),
      l1: (config.line1 || "").trim(),
      l2: (config.line2 || "").trim(),
      l3: (config.line3 || "").trim(),
      lt: (config.letter || "").trim(),
    };
    // Drop empty keys so shared links stay ultra-short!
    Object.keys(payload).forEach((k) => {
      if (payload[k] === "") delete payload[k];
    });
    return encodeJson(payload);
  }

  async function decodeTemplate(token) {
    const data = await decodeJson(token);
    if (!data || !data.t) return null;
    return {
      id: data.t,
      name: data.nm || "",
      since: data.dt || "",
      words: data.w || "",
      line1: data.l1 || "",
      line2: data.l2 || "",
      line3: data.l3 || "",
      letter: data.lt || "",
    };
  }

  global.AsciiCodec = {
    encodePayload,
    decodePayload,
    encodeTemplate,
    decodeTemplate,
    hasCompression,
  };
})(window);
