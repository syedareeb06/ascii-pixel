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

  // Compact Run-Length Encoding for ASCII / Braille / Block chars (safe for Unicode/emoji!)
  function packLinesRle(lines) {
    return lines.join("\n").replace(/([ -~\u2800-\u28FF\u2580-\u259F])\1{3,}/g, (match, ch) => {
      let out = "";
      let rem = match.length;
      while (rem > 0) {
        const chunk = Math.min(90, rem);
        if (chunk >= 4) out += "\x01" + String.fromCharCode(32 + chunk) + ch;
        else out += ch.repeat(chunk);
        rem -= chunk;
      }
      return out;
    });
  }

  function unpackLinesRle(str) {
    let out = "";
    for (let i = 0; i < str.length; i++) {
      if (str[i] === "\x01" && i + 2 < str.length) {
        const count = str.charCodeAt(i + 1) - 32;
        out += str[i + 2].repeat(Math.max(1, count));
        i += 2;
      } else {
        out += str[i];
      }
    }
    return out.split("\n");
  }

  // High-precision 24-bit RGB packing (exact match to editor colors, compresses tightly with deflate-raw!)
  function packColors24(lines, colors) {
    if (!colors || !colors.length) return "";
    const out = [];
    for (let r = 0; r < lines.length; r++) {
      const line = lines[r];
      const rowColors = colors[r];
      if (!rowColors) continue;
      for (let c = 0; c < line.length; c++) {
        if (line[c] === " ") continue;
        const rgb = rowColors[c];
        if (!rgb) {
          out.push(245, 245, 247);
        } else {
          out.push(rgb[0] & 255, rgb[1] & 255, rgb[2] & 255);
        }
      }
    }
    return bytesToBase64Url(new Uint8Array(out));
  }

  function unpackColors24(lines, packedB64) {
    if (!packedB64) return null;
    const raw = base64UrlToBytes(packedB64);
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
        if (idx + 2 < raw.length) {
          row[c] = [raw[idx], raw[idx + 1], raw[idx + 2]];
          idx += 3;
        } else {
          row[c] = [245, 245, 247];
        }
      }
      colors.push(row);
    }
    return colors;
  }

  async function encodePayload(frame, options) {
    const payload = {
      v: 3,
      w: frame.cols,
      l: packLinesRle(frame.lines),
    };
    if (options.colorMode && options.colorMode !== "mono") payload.cm = options.colorMode;
    if (options.charset && options.charset !== "classic") payload.cs = options.charset;
    if (options.glow) payload.g = 1;
    if (options.shimmer === false) payload.sh = 0;
    if (options.scanlines === false) payload.sl = 0;
    if (options.reveal && options.reveal !== "vortex") payload.rv = options.reveal;
    const note = (options.note || "").trim();
    const from = (options.from || "").trim();
    if (note) payload.n = note;
    if (from) payload.f = from;
    if (options.faceBox && typeof options.faceBox.x === "number") {
      payload.fb = [
        Math.round(options.faceBox.x * 100) / 100,
        Math.round(options.faceBox.y * 100) / 100,
        Math.round(options.faceBox.w * 100) / 100,
        Math.round(options.faceBox.h * 100) / 100,
      ];
    }
    if (options.colorMode === "rgb" && frame.colors) {
      if (options.compactColors) {
        payload.rgb = packColors12(frame.lines, frame.colors);
      } else {
        payload.rgb24 = packColors24(frame.lines, frame.colors);
      }
    }
    return encodeJson(payload);
  }

  async function decodePayload(token) {
    const data = await decodeJson(token);
    if (!data) return null;
    const ver = Number(data.v) || 1;
    const lines = ver >= 3 && typeof data.l === "string"
      ? unpackLinesRle(data.l)
      : Array.isArray(data.lines)
      ? data.lines
      : null;
    if (!lines || !lines.length) return null;
    const frame = {
      cols: Number(data.w || data.cols) || lines[0].length,
      rows: Number(data.rows) || lines.length,
      lines,
      colors: data.rgb24
        ? unpackColors24(lines, data.rgb24)
        : data.rgb
        ? unpackColors12(lines, data.rgb)
        : null,
    };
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
        shimmer: ver >= 3 ? data.sh !== 0 : ver >= 2 ? Boolean(data.sh) : true,
        scanlines: ver >= 3 ? data.sl !== 0 : ver >= 2 ? Boolean(data.sl) : true,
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
