/**
 * app.js — Unified controller for ASCII Studio:
 *   Mode 1: Photo / Video → ASCII Studio (#s=... share links)
 *   Mode 2: 10 Living Word-Art Templates inspired by slovami.uz & diamondart.dev (#t=... share links)
 */
(function () {
  "use strict";

  const Engine = window.AsciiEngine;
  const BgProc = window.FaceBgProcessor;
  const Codec = window.AsciiCodec;
  const WT = window.WordTemplates;
  const FX = window.StudioFX;
  const Sounds = window.StudioSounds;

  const $ = (id) => document.getElementById(id);

  // Elements
  const introScreen = $("introScreen");
  const canvas = $("asciiCanvas");
  const knightFrame = $("knightFrame");
  const canvasFrame = $("canvasFrame");
  const dropZone = $("dropZone");
  const fileInput = $("fileInput");
  const sourceVideo = $("sourceVideo");
  const sourceBadge = $("sourceBadge");
  const gridStats = $("gridStats");
  const btnVideoToggle = $("btnVideoToggle");
  const videoToggleIcon = $("videoToggleIcon");
  const videoToggleLabel = $("videoToggleLabel");
  const btnCopyTextDock = $("btnCopyTextDock");
  const btnCopyImageDock = $("btnCopyImageDock");
  const btnCopyText = $("btnCopyText");
  const btnLensToggle = $("btnLensToggle");
  const btnTplPrev = $("btnTplPrev");
  const btnTplNext = $("btnTplNext");
  const btnTplOpenFull = $("btnTplOpenFull");
  const btnTplSaveCardDock = $("btnTplSaveCardDock");
  const btnTplCopyLinkDock = $("btnTplCopyLinkDock");
  const btnTplPromptDock = $("btnTplPromptDock");
  const btnToggleSidebar = $("btnToggleSidebar");
  const btnCloseSidebar = $("btnCloseSidebar");
  const sidebarBackdrop = $("sidebarBackdrop");
  const sidebarResizer = $("sidebarResizer");
  const btnThemeToggle = $("btnThemeToggle");
  const themeIcon = $("themeIcon");
  const btnShortenUrl = $("btnShortenUrl");

  // Topbar mode tabs & sound
  const tabAscii = $("tabAscii");
  const tabTemplates = $("tabTemplates");
  const asciiControls = $("asciiControls");
  const templateControls = $("templateControls");
  const btnSoundToggle = $("btnSoundToggle");
  const soundLabel = $("soundLabel");
  const soundIcon = $("soundIcon");
  const btnViewerSound = $("btnViewerSound");
  const viewerSoundLabel = $("viewerSoundLabel");

  // ASCII Controls
  const charsetChips = $("charsetChips");
  const customTextWrap = $("customTextWrap");
  const customTextInput = $("customTextInput");
  const colorModeRow = $("colorModeRow");
  const chkInvert = $("chkInvert");
  const chkGlow = $("chkGlow");
  const chkShimmer = $("chkShimmer");
  const chkScanlines = $("chkScanlines");
  const chkEdges = $("chkEdges");
  const chkDither = $("chkDither");
  const btnWebcam = $("btnWebcam");
  const webcamLabel = $("webcamLabel");
  const reelPresetGrid = $("reelPresetGrid");
  const btnDownloadVideo = $("btnDownloadVideo");
  const btnVideoExportLabel = $("btnVideoExportLabel");
  const selVideoDuration = $("selVideoDuration");
  const btnRecordDock = $("btnRecordDock");
  const dockRecordLabel = $("dockRecordLabel");
  const btnTplRecordSide = $("btnTplRecordSide");
  const tplRecordSideLabel = $("tplRecordSideLabel");
  const btnViewerVideo = $("btnViewerVideo");
  const viewerVideoLabel = $("viewerVideoLabel");
  const videoModal = $("videoModal");
  const videoModalMeta = $("videoModalMeta");
  const recordedVideoPreview = $("recordedVideoPreview");
  const btnSaveRecordedVideo = $("btnSaveRecordedVideo");
  const btnShareRecordedVideo = $("btnShareRecordedVideo");
  const btnOpenShareFromVideo = $("btnOpenShareFromVideo");
  const btnCloseVideoModal = $("btnCloseVideoModal");
  const btnPastePhoto = $("btnPastePhoto");
  const bgModeRow = $("bgModeRow");
  const bgStatusPill = $("bgStatusPill");
  const transitionBar = $("transitionBar");
  const rngCols = $("rngCols");
  const rngZoom = $("rngZoom");
  const valZoom = $("valZoom");
  const chkZoomDetail = $("chkZoomDetail");
  const btnZoomOut = $("btnZoomOut");
  const btnZoomIn = $("btnZoomIn");
  const btnZoomReset = $("btnZoomReset");
  const btnZoomResetSide = $("btnZoomResetSide");
  const btnViewerZoomOut = $("btnViewerZoomOut");
  const btnViewerZoomIn = $("btnViewerZoomIn");
  const btnViewerZoomReset = $("btnViewerZoomReset");
  const rngBrightness = $("rngBrightness");
  const rngContrast = $("rngContrast");
  const rngGamma = $("rngGamma");
  const valCols = $("valCols");
  const valBrightness = $("valBrightness");
  const valContrast = $("valContrast");
  const valGamma = $("valGamma");
  const selReveal = $("selReveal");
  const inputNote = $("inputNote");
  const inputFrom = $("inputFrom");

  // Template Controls
  const tplGrid = $("tplGrid");
  const tplDesc = $("tplDesc");
  const tplName = $("tplName");
  const tplSince = $("tplSince");
  const tplWordsWrap = $("tplWordsWrap");
  const tplWords = $("tplWords");
  const tplLetterWrap = $("tplLetterWrap");
  const tplLetter = $("tplLetter");
  const tplLine1Wrap = $("tplLine1Wrap");
  const tplLine1 = $("tplLine1");
  const tplLine2Wrap = $("tplLine2Wrap");
  const tplLine2 = $("tplLine2");
  const tplLine3Wrap = $("tplLine3Wrap");
  const tplLine3 = $("tplLine3");

  // Viewer & Splash
  const viewerBar = $("viewerBar");
  const viewerMessageOverlay = $("viewerMessageOverlay");
  const viewerNoteText = $("viewerNoteText");
  const viewerFromText = $("viewerFromText");
  const recipientSplash = $("recipientSplash");
  const splashName = $("splashName");
  const btnSplashOpen = $("btnSplashOpen");

  // Modal
  const shareModal = $("shareModal");
  const mtabLink = $("mtabLink");
  const mtabPrompt = $("mtabPrompt");
  const mpanelLink = $("mpanelLink");
  const mpanelPrompt = $("mpanelPrompt");
  const compactShareWrap = $("compactShareWrap");
  const chkCompactShare = $("chkCompactShare");
  const shareUrlInput = $("shareUrlInput");
  const shareSizePill = $("shareSizePill");
  const shareHint = $("shareHint");
  const btnNativeShare = $("btnNativeShare");
  const promptOutput = $("promptOutput");
  const toastRegion = $("toastRegion");

  const tplPlayer = new WT.WordTemplatePlayer(canvas);
  const chime = new WT.AmbientChime();
  const reelAnim = window.AsciiReelAnimator ? new window.AsciiReelAnimator(canvas) : null;

  const REEL_MODES = new Set([
    "vortex", "rain", "split", "numbers", "eye",
    "assemble", "wave", "glitch", "halftone", "type", "cycle",
    "numbers-reel", "eye-reel", "glitch-decode",
  ]);

  const DEFAULT_TUNE = {
    cols: 120,
    brightness: 0,
    contrast: 1.25,
    gamma: 1.0,
    invert: false,
    glow: true,
  };

  const state = {
    viewMode: "studio", // "studio" | "viewer"
    activeApp: "ascii", // "ascii" | "templates"
    sourceType: "demo",
    sourceEl: null,
    sourceW: 0,
    sourceH: 0,
    videoUrl: null,
    videoRaf: null,
    revealRaf: null,
    liveEyeRaf: null,
    liveEyeStart: 0,
    liveEyePaused: false,
    shimmerRaf: null,
    timeTick: 0,
    isRecording: false,
    recordedBlob: null,
    recordedUrl: null,
    recordedFilename: "ascii-reel.webm",
    webcamStream: null,
    demoEyeCanvas: null,
    rawSourceEl: null,
    rawSourceW: 0,
    rawSourceH: 0,
    lastFaceBox: null,
    bgMode: "keep", // "keep" (default) | "auto" | "remove"
    bgJobId: 0,
    currentFrame: null,
    latestShareUrl: "",
    directShareUrl: "",
    directSharePill: "",
    directShareHint: "",
    view: {
      zoom: 1,
      panX: 0,
      panY: 0,
      autoDetail: true,
      detailTimer: null,
      lastDetailCols: 0,
    },
    settings: {
      charset: "digits",
      customText: "LOVE ",
      colorMode: "cyan",
      cols: 112,
      brightness: 0,
      contrast: 1.38,
      gamma: 1.06,
      invert: false,
      glow: true,
      shimmer: true,
      scanlines: true,
      edges: false,
      dither: false,
      reveal: "vortex",
      note: "",
      from: "",
    },
    tpl: {
      id: "words",
      name: "Emily",
      since: "",
      words: WT.TEMPLATE_META[0].defaults.words,
      line1: WT.TEMPLATE_META[0].defaults.line1,
      line2: WT.TEMPLATE_META[0].defaults.line2,
      line3: "",
      letter: "",
    },
  };

  // ---------- Intro Curtain & Exact Embedded Template Iframes ----------

  // All 10 exact interactive scenes live cleanly under ./tpl/<id>.html with attribution preserved.
  const EMBEDDED_TEMPLATES = {
    words:     { file: "tpl/words.html",     ratio: "ratio-full", label: "Bouquet of Words · WebGL 3D (slovami.uz)" },
    heart:     { file: "tpl/heart.html",     ratio: "ratio-tall", label: "Heart to Rose · 90+ Languages (slovami.uz)" },
    lilies:    { file: "tpl/lilies.html",    ratio: "ratio-full", label: "Lily Bouquet · WebGL 3D (slovami.uz)" },
    letter:    { file: "tpl/letter.html",    ratio: "ratio-tall", label: "Love Letter → Rose (slovami.uz)" },
    bouquet:   { file: "tpl/bouquet.html",   ratio: "ratio-tall", label: "He Coded Her Flowers (slovami.uz)" },
    morpho:    { file: "tpl/morpho.html",    ratio: "ratio-full", label: "Morpho Bouquet · Zoom Words (diamondart.dev)" },
    knight:    { file: "tpl/knight.html",    ratio: "ratio-wide", label: "Knight 2027 · HD (slovami.uz)" },
    galaxy:    { file: "tpl/galaxy.html",    ratio: "ratio-full", label: "3D Heart Galaxy · Drag & Click" },
    sakura:    { file: "tpl/sakura.html",    ratio: "ratio-full", label: "Sakura Blossom Tree · Tap Petals" },
    fireworks: { file: "tpl/fireworks.html", ratio: "ratio-full", label: "Lanterns & Fireworks · Name Sky" },
    cupid:     { file: "tpl/cupid.html",     ratio: "ratio-full", label: "Cupid String Portrait (@aiwithaarzoo)" },
    drone:          { file: "tpl/drone.html",        ratio: "ratio-full", label: "Drone Light Show (@aiwithaarzoo)" },
    chest:          { file: "tpl/chest.html",        ratio: "ratio-full", label: "Sparkle Wireframe Gift Chest" },
    "living-ascii": { file: "tpl/living-ascii.html", ratio: "ratio-full", label: "Living ASCII Portrait (MIT · @aiwithaarzoo)" },
  };

  let tplReloadTimer = null;

  function dismissIntro() {
    if (!introScreen || introScreen.classList.contains("is-leaving")) return;
    introScreen.classList.add("is-leaving");
    document.body.classList.remove("is-intro");
    document.body.classList.add("is-entered");
    FX?.stopIntroAscii?.();
    Sounds?.play("crystal");
    requestAnimationFrame(() => {
      FX?.syncTabPill();
      FX?.sweepBorderGlow(canvasFrame);
    });
    setTimeout(() => {
      introScreen.hidden = true;
      FX?.syncTabPill();
    }, 950);
  }

  function skipIntroImmediately() {
    if (!introScreen) return;
    FX?.stopIntroAscii?.();
    introScreen.hidden = true;
    document.body.classList.remove("is-intro");
    document.body.classList.add("is-entered");
  }

  function isEmbeddedTemplate(id) {
    return Object.prototype.hasOwnProperty.call(EMBEDDED_TEMPLATES, id);
  }

  function buildTemplateFrameUrl(id) {
    const info = EMBEDDED_TEMPLATES[id];
    if (!info) return "";
    const params = new URLSearchParams();
    if (state.tpl.name) params.set("name", state.tpl.name);
    if (state.tpl.words) params.set("words", state.tpl.words);
    if (state.tpl.line1) params.set("l1", state.tpl.line1);
    if (state.tpl.line2) params.set("l2", state.tpl.line2);
    if (state.tpl.line3) params.set("l3", state.tpl.line3);
    if (state.tpl.letter) params.set("letter", state.tpl.letter);
    if (id === "cupid" || id === "living-ascii") params.set("embed", "1");
    const qs = params.toString();
    return qs ? `${info.file}?${qs}` : info.file;
  }

  function syncKnightStage(forceReload = false) {
    const info = state.activeApp === "templates" ? EMBEDDED_TEMPLATES[state.tpl.id] : null;
    if (info) {
      tplPlayer.stop();
      canvas.hidden = true;
      knightFrame.hidden = false;
      knightFrame.className = `tpl-frame ${info.ratio}`;
      knightFrame.title = info.label;
      const targetUrl = buildTemplateFrameUrl(state.tpl.id);
      if (forceReload && knightFrame.dataset.src === targetUrl) {
        knightFrame.src = "about:blank";
        requestAnimationFrame(() => {
          if (knightFrame.dataset.src === targetUrl) {
            knightFrame.src = targetUrl;
          }
        });
      } else if (forceReload || knightFrame.dataset.src !== targetUrl) {
        knightFrame.dataset.src = targetUrl;
        knightFrame.src = targetUrl;
      }
      const idx = Math.max(0, WT.TEMPLATE_META.findIndex((m) => m.id === state.tpl.id));
      const meta = getTemplateMeta(state.tpl.id);
      gridStats.textContent = `${idx + 1} / ${WT.TEMPLATE_META.length} · ${meta.shortTitle}`;
    } else {
      knightFrame.hidden = true;
      knightFrame.src = "about:blank";
      knightFrame.dataset.src = "";
      canvas.hidden = false;
    }
  }

  function scheduleKnightReload() {
    if (state.activeApp !== "templates" || !isEmbeddedTemplate(state.tpl.id)) return;
    if (tplReloadTimer) clearTimeout(tplReloadTimer);
    tplReloadTimer = setTimeout(() => syncKnightStage(false), 480);
  }

  // ---------- Toast ----------

  function showToast(message, type = "") {
    const el = document.createElement("div");
    el.className = "toast" + (type ? " " + type : "");
    el.textContent = message;
    toastRegion.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(-6px)";
      el.style.transition = "opacity 0.2s ease, transform 0.2s ease";
      setTimeout(() => el.remove(), 220);
    }, 2600);
  }

  // ---------- Sound ----------

  function syncSoundUI(on) {
    soundLabel.textContent = on ? "Sound On" : "Sound";
    btnSoundToggle.classList.toggle("is-active", on);
    viewerSoundLabel.textContent = on ? "Sound On" : "Sound Off";
    soundIcon.innerHTML = on
      ? '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>'
      : '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>';
  }

  function handleSoundToggle() {
    const on = chime.toggle();
    Sounds?.setEnabled(on);
    Sounds?.play(on ? "clasp" : "unclasp", true);
    syncSoundUI(on);
  }

  // ---------- App Mode Switcher ----------

  function switchApp(appName) {
    if (state.activeApp === appName && state.viewMode === "studio") return;
    state.activeApp = appName;

    const isTpl = appName === "templates";
    document.body.classList.toggle("app-ascii", !isTpl);
    document.body.classList.toggle("app-templates", isTpl);

    tabAscii.classList.toggle("active", !isTpl);
    tabAscii.setAttribute("aria-selected", String(!isTpl));
    tabTemplates.classList.toggle("active", isTpl);
    tabTemplates.setAttribute("aria-selected", String(isTpl));

    asciiControls.hidden = isTpl;
    templateControls.hidden = !isTpl;
    btnCopyTextDock.hidden = isTpl;
    if (btnCopyImageDock) btnCopyImageDock.hidden = isTpl;
    if (btnTplPrev) btnTplPrev.hidden = !isTpl;
    if (btnTplNext) btnTplNext.hidden = !isTpl;
    if (btnTplOpenFull) btnTplOpenFull.hidden = !isTpl;
    if (btnTplSaveCardDock) btnTplSaveCardDock.hidden = !isTpl;
    if (btnTplCopyLinkDock) btnTplCopyLinkDock.hidden = !isTpl;
    if (btnTplPromptDock) btnTplPromptDock.hidden = !isTpl;
    if (btnLensToggle) {
      btnLensToggle.hidden = isTpl;
      if (isTpl) {
        FX?.setLens?.(false);
        btnLensToggle.classList.remove("is-active");
      }
    }
    // Keep Video recording enabled in BOTH modes (records live template canvas too!)
    if (btnRecordDock) btnRecordDock.hidden = false;
    const btnSvg = $("btnDownloadSvg");
    const btnCodeBlock = $("btnCopyDiscord");
    if (btnSvg) btnSvg.hidden = isTpl;
    if (btnCodeBlock) btnCodeBlock.querySelector("span").textContent = isTpl ? "Prompt Block" : "Code Block";
    btnCopyText.querySelector("span").textContent = isTpl ? "Copy Prompt" : "Copy Text";

    if (isTpl) {
      if (state.isRecording) stopActiveRecording();
      canvasFrame?.classList.remove("is-zoomed", "is-panning");
      stopWebcam();
      stopReveal();
      stopVideoLoop();
      stopLiveEyeLoop();
      stopShimmerLoop();
      sourceVideo.pause();
      btnVideoToggle.hidden = true;
      canvasFrame.style.background = "#020205";
      const meta = getTemplateMeta(state.tpl.id);
      FX?.setTheme(meta.id);
      if (isEmbeddedTemplate(meta.id)) {
        syncKnightStage(false);
      } else {
        syncKnightStage(false);
        tplPlayer.setConfig(state.tpl, true);
        tplPlayer.start();
        gridStats.textContent = `${meta.shortTitle} · Drag 3D`;
      }
      FX?.staggerPanels(templateControls);
    } else {
      tplPlayer.stop();
      syncKnightStage(false);
      FX?.setTheme(state.settings.colorMode);
      if (!state.sourceEl) {
        loadDemoEye();
      } else {
        computeAndRender(true);
      }
      FX?.staggerPanels(asciiControls);
    }
    Sounds?.play("bead");
    requestAnimationFrame(() => {
      FX?.syncTabPill();
      FX?.sweepBorderGlow(canvasFrame);
    });
  }

  // ---------- Template Picker & Controls ----------

  function getTemplateMeta(id) {
    return WT.TEMPLATE_META.find((m) => m.id === id) || WT.TEMPLATE_META[0];
  }

  function renderTemplateCards() {
    tplGrid.innerHTML = "";
    WT.TEMPLATE_META.forEach((meta) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tpl-card" + (meta.id === state.tpl.id ? " active" : "");
      btn.dataset.tpl = meta.id;
      btn.style.setProperty("--tpl-accent", meta.accent);
      btn.innerHTML = `
        <div class="tpl-card-head">
          <span class="tpl-dot"></span>
          <span class="tpl-name">${meta.shortTitle}</span>
        </div>
        <span class="tpl-sub">${meta.desc}</span>
      `;
      tplGrid.appendChild(btn);
    });
    FX?.decorateCards();
  }

  function syncTemplateFields() {
    const meta = getTemplateMeta(state.tpl.id);
    tplDesc.textContent = isEmbeddedTemplate(meta.id)
      ? `${meta.desc} · Exact WebGL scene by slovami.uz (drag bouquets to spin in 3D).`
      : `${meta.desc}. Drag on the canvas to rotate in 3D.`;

    tplName.value = state.tpl.name;
    tplSince.value = state.tpl.since;
    tplWords.value = state.tpl.words;
    tplLetter.value = state.tpl.letter;
    tplLine1.value = state.tpl.line1;
    tplLine2.value = state.tpl.line2;
    tplLine3.value = state.tpl.line3;

    const f = meta.promptFields;
    tplWordsWrap.hidden = !f.includes("words");
    tplLetterWrap.hidden = !f.includes("letter");
    tplLine1Wrap.hidden = !f.includes("line1") && meta.id !== "words";
    tplLine2Wrap.hidden = !f.includes("line2");
    tplLine3Wrap.hidden = !f.includes("line3");

    tplGrid.querySelectorAll(".tpl-card").forEach((c) => {
      c.classList.toggle("active", c.dataset.tpl === meta.id);
    });
  }

  function selectTemplate(id, applyDefaults = true) {
    const meta = getTemplateMeta(id);
    state.tpl.id = meta.id;
    if (applyDefaults) {
      state.tpl.words = meta.defaults.words;
      state.tpl.line1 = meta.defaults.line1;
      state.tpl.line2 = meta.defaults.line2;
      state.tpl.line3 = meta.defaults.line3;
      state.tpl.letter = meta.defaults.letter;
    }
    syncTemplateFields();
    if (state.activeApp === "templates") {
      FX?.setTheme(meta.id);
      Sounds?.play("bead");
      if (isEmbeddedTemplate(meta.id)) {
        syncKnightStage(true);
      } else {
        syncKnightStage(false);
        tplPlayer.setConfig(state.tpl, true);
        tplPlayer.start();
        gridStats.textContent = `${meta.shortTitle} · Drag 3D`;
      }
    }
  }

  // ---------- ASCII Engine ----------

  function stopReveal() {
    if (state.revealRaf) {
      cancelAnimationFrame(state.revealRaf);
      state.revealRaf = null;
    }
    reelAnim?.stop();
    canvas.classList.remove("anim-zoom", "anim-reel");
  }

  function stopVideoLoop() {
    if (state.videoRaf) {
      cancelAnimationFrame(state.videoRaf);
      state.videoRaf = null;
    }
  }

  function stopLiveEyeLoop() {
    if (state.liveEyeRaf) {
      cancelAnimationFrame(state.liveEyeRaf);
      state.liveEyeRaf = null;
    }
  }

  function stopShimmerLoop() {
    if (state.shimmerRaf) {
      cancelAnimationFrame(state.shimmerRaf);
      state.shimmerRaf = null;
    }
  }

  function stopWebcam() {
    if (state.webcamStream) {
      state.webcamStream.getTracks().forEach((tr) => tr.stop());
      state.webcamStream = null;
      sourceVideo.srcObject = null;
      if (webcamLabel) webcamLabel.textContent = "Live Cam";
    }
  }

  async function toggleWebcam() {
    if (state.webcamStream) {
      stopWebcam();
      loadDemoPortrait();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      showToast("Webcam is not supported in this browser.", "error");
      return;
    }
    try {
      stopVideoLoop();
      stopLiveEyeLoop();
      stopShimmerLoop();
      stopReveal();
      if (state.activeApp !== "ascii") switchApp("ascii");
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
      state.webcamStream = stream;
      state.rawSourceEl = null;
      setBgStatus("", "");
      sourceVideo.srcObject = stream;
      sourceVideo.muted = true;
      await sourceVideo.play();
      state.sourceType = "video";
      state.sourceEl = sourceVideo;
      state.sourceW = sourceVideo.videoWidth || 640;
      state.sourceH = sourceVideo.videoHeight || 480;
      sourceBadge.textContent = "Live Cam";
      if (webcamLabel) webcamLabel.textContent = "Stop Cam";
      btnVideoToggle.hidden = false;
      updateVideoToggleUI(true);
      startVideoLoop();
      Sounds?.play("clasp");
      showToast("Live camera active — 100% private in browser!", "success");
    } catch (_err) {
      showToast("Camera permission denied or unavailable.", "error");
    }
  }

  function downloadSvg() {
    if (state.activeApp === "templates") {
      showToast("Switch to Photo / Video ASCII to save an SVG!");
      return;
    }
    if (!state.currentFrame) return;
    const svg = Engine.buildSvgExport(state.currentFrame, getRenderOptions());
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.download = `ascii-art-${Date.now()}.svg`;
    a.href = url;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    Sounds?.play("bloom");
    showToast("Vector SVG saved!", "success");
  }

  function handleCopyDiscordBlock() {
    if (state.activeApp === "templates") {
      copyPlainText("```\n" + WT.buildPromptText(state.tpl) + "\n```", "Prompt code block copied!");
      return;
    }
    if (!state.currentFrame) return;
    copyPlainText("```\n" + state.currentFrame.lines.join("\n") + "\n```", "Discord / Slack code block copied!");
  }

  function getRenderOptions(extra = {}) {
    return {
      colorMode: state.settings.colorMode,
      charset: state.settings.charset,
      glow: state.settings.glow,
      shimmer: state.settings.shimmer,
      scanlines: state.settings.scanlines,
      timeTick: state.timeTick,
      note: state.settings.note,
      from: state.settings.from,
      viewZoom: state.view.zoom,
      viewPanX: state.view.panX,
      viewPanY: state.view.panY,
      ...extra,
    };
  }

  // ---------- Live Zoom, Pinch & Auto-Detail Scaling ----------

  function clampZoom(z) {
    return Math.max(1, Math.min(5, Number(z) || 1));
  }

  function clampPan(zoom, px, py) {
    if (zoom <= 1.001) return { panX: 0, panY: 0 };
    const maxPan = Math.max(0, (zoom - 1) * 0.5);
    return {
      panX: Math.max(-maxPan, Math.min(maxPan, px)),
      panY: Math.max(-maxPan, Math.min(maxPan, py)),
    };
  }

  function getEffectiveCols(zoom = state.view.zoom) {
    const base = Math.max(24, Number(state.settings.cols) || 112);
    if (!state.view.autoDetail || zoom <= 1.05 || state.sourceType === "video") return base;
    if (state.viewMode === "viewer" || !state.sourceEl) return base;
    const isMobile = window.matchMedia?.("(max-width: 900px)").matches;
    const isBraille = state.settings.charset === "braille";
    const maxCols = isBraille ? (isMobile ? 160 : 220) : isMobile ? 250 : 380;
    return Math.min(maxCols, Math.max(base, Math.round(base * zoom)));
  }

  function syncZoomUI() {
    const z = state.view.zoom;
    const pct = `${Math.round(z * 100)}%`;
    const isZoomed = z > 1.01;
    canvasFrame?.classList.toggle("is-zoomed", isZoomed && state.activeApp === "ascii");
    if (btnZoomReset) btnZoomReset.textContent = pct;
    if (btnViewerZoomReset) btnViewerZoomReset.textContent = pct;
    if (valZoom) valZoom.textContent = `${z.toFixed(1)}×`;
    if (rngZoom && Math.abs(Number(rngZoom.value) - z) > 0.01) {
      rngZoom.value = String(z.toFixed(2));
      FX?.syncRanges?.();
    }
    if (chkZoomDetail) chkZoomDetail.checked = state.view.autoDetail;
  }

  function applyCurrentZoomRender() {
    if (state.activeApp !== "ascii" || !state.currentFrame) return;
    if (reelAnim?.active && REEL_MODES.has(state.settings.reveal) && state.sourceType !== "video") {
      reelAnim.updateOptions(getRenderOptions({ includeCaption: false }));
    } else if (!state.revealRaf) {
      Engine.renderFrameToCanvas(canvas, state.currentFrame, getRenderOptions({ includeCaption: false }), 1, "none");
    }
  }

  function scheduleZoomDetailUpgrade(delayMs = 140) {
    if (state.view.detailTimer) clearTimeout(state.view.detailTimer);
    if (!state.sourceEl || state.sourceType === "video" || state.viewMode === "viewer") return;
    // Keep canvas resolution locked while MediaRecorder is active so MP4/WebM never drops frames
    if (state.isRecording) return;
    state.view.detailTimer = setTimeout(() => {
      state.view.detailTimer = null;
      if (state.activeApp !== "ascii" || !state.sourceEl || state.sourceType === "video" || state.isRecording) return;
      const targetCols = getEffectiveCols(state.view.zoom);
      if (state.currentFrame && Math.abs(state.currentFrame.cols - targetCols) <= 4) return;
      const nextFrame = Engine.convertSourceToAscii(
        state.sourceEl,
        state.sourceW,
        state.sourceH,
        { ...state.settings, cols: targetCols }
      );
      if (!nextFrame) return;
      state.currentFrame = nextFrame;
      state.view.lastDetailCols = nextFrame.cols;
      updateAsciiStats(nextFrame);
      if (reelAnim?.active && REEL_MODES.has(state.settings.reveal)) {
        reelAnim.updateOptions(getRenderOptions({ includeCaption: false }));
        reelAnim.updateLiveFrame(nextFrame);
      } else {
        Engine.renderFrameToCanvas(canvas, nextFrame, getRenderOptions({ includeCaption: false }), 1, "none");
      }
    }, delayMs);
  }

  function setViewZoom(nextZoom, anchorUx = 0, anchorUy = 0, opts = {}) {
    const z1 = state.view.zoom;
    const z2 = clampZoom(nextZoom);
    if (z2 <= 1.005) {
      state.view.zoom = 1;
      state.view.panX = 0;
      state.view.panY = 0;
    } else {
      // Pin the exact spot under the user's fingers / cursor while zooming
      const rawPanX = anchorUx - ((anchorUx - state.view.panX) / z1) * z2;
      const rawPanY = anchorUy - ((anchorUy - state.view.panY) / z1) * z2;
      const clamped = clampPan(z2, rawPanX, rawPanY);
      state.view.zoom = z2;
      state.view.panX = clamped.panX;
      state.view.panY = clamped.panY;
    }
    syncZoomUI();
    if (state.currentFrame) updateAsciiStats(state.currentFrame);
    applyCurrentZoomRender();
    if (!opts.skipDetail) scheduleZoomDetailUpgrade(opts.immediate ? 10 : 140);
  }

  function resetViewZoom(skipRender = false) {
    if (state.view.detailTimer) {
      clearTimeout(state.view.detailTimer);
      state.view.detailTimer = null;
    }
    state.view.zoom = 1;
    state.view.panX = 0;
    state.view.panY = 0;
    state.view.lastDetailCols = 0;
    syncZoomUI();
    if (!skipRender && state.activeApp === "ascii") {
      if (state.sourceEl && state.currentFrame && state.currentFrame.cols !== state.settings.cols) {
        computeAndRender(false);
      } else {
        applyCurrentZoomRender();
        if (state.currentFrame) updateAsciiStats(state.currentFrame);
      }
    }
  }

  function playReveal(frame) {
    if (!frame) return;
    stopReveal();
    const mode = state.settings.reveal || "none";
    const opts = getRenderOptions({ includeCaption: false });
    const palette = Engine.PALETTES[state.settings.colorMode] || Engine.PALETTES.mono;

    if (REEL_MODES.has(mode) && reelAnim && state.sourceType !== "video") {
      stopShimmerLoop();
      stopLiveEyeLoop();
      let liveLast = 0;
      const onFrameHook =
        state.sourceType === "demo-eye"
          ? (now) => {
              if (state.liveEyePaused || !state.demoEyeCanvas || now - liveLast < 55) return null;
              liveLast = now;
              Engine.drawDemoEyeFrame(state.demoEyeCanvas, (now - state.liveEyeStart) * 0.001);
              const next = Engine.convertSourceToAscii(
                state.demoEyeCanvas,
                state.sourceW,
                state.sourceH,
                state.settings
              );
              if (next) state.currentFrame = next;
              return next;
            }
          : null;
      reelAnim.start(frame, mode, opts, palette, {
        faceBox: state.lastFaceBox,
        onFrameHook,
        onTransitionChange: (activeName) => {
          transitionBar?.querySelectorAll(".fx-pill").forEach((p) => {
            p.classList.toggle("is-cycling", p.dataset.fx === activeName && mode === "cycle");
          });
        },
        restart: true,
      });
      return;
    }

    if (mode === "none" || state.sourceType === "video") {
      Engine.renderFrameToCanvas(canvas, frame, opts, 1, "none");
      ensureAmbientLoop();
      return;
    }
    if (mode === "zoom" || mode === "reel") {
      Engine.renderFrameToCanvas(canvas, frame, opts, 1, "none");
      void canvas.offsetWidth;
      canvas.classList.add(mode === "reel" ? "anim-reel" : "anim-zoom");
      ensureAmbientLoop();
      return;
    }

    const duration = mode === "type" ? 1900 : mode === "matrix" ? 2100 : 1200;
    const start = performance.now();
    const step = (now) => {
      const rawT = Math.min(1, (now - start) / duration);
      const t = 1 - Math.pow(1 - rawT, 2.15);
      state.timeTick = Math.floor((now - start) / 65);
      if (state.sourceType === "demo-eye" && !state.liveEyePaused && state.demoEyeCanvas) {
        Engine.drawDemoEyeFrame(state.demoEyeCanvas, (now - state.liveEyeStart) * 0.001);
        const live = Engine.convertSourceToAscii(state.demoEyeCanvas, state.sourceW, state.sourceH, state.settings);
        if (live) {
          state.currentFrame = live;
          frame = live;
        }
      }
      Engine.renderFrameToCanvas(canvas, frame, getRenderOptions({ includeCaption: false }), t, mode);
      if (rawT < 1) {
        state.revealRaf = requestAnimationFrame(step);
      } else {
        state.revealRaf = null;
        ensureAmbientLoop();
      }
    };
    state.revealRaf = requestAnimationFrame(step);
  }

  let liveEyeLast = 0;
  function startLiveEyeLoop() {
    stopLiveEyeLoop();
    const tick = (now) => {
      if (state.sourceType !== "demo-eye" || state.activeApp !== "ascii") {
        state.liveEyeRaf = null;
        return;
      }
      if (!state.liveEyePaused && !state.revealRaf && state.demoEyeCanvas && now - liveEyeLast >= 50) {
        liveEyeLast = now;
        state.timeTick = Math.floor(now / 90);
        Engine.drawDemoEyeFrame(state.demoEyeCanvas, (now - state.liveEyeStart) * 0.001);
        const frame = Engine.convertSourceToAscii(
          state.demoEyeCanvas,
          state.sourceW,
          state.sourceH,
          state.settings
        );
        if (frame) {
          state.currentFrame = frame;
          Engine.renderFrameToCanvas(canvas, frame, getRenderOptions({ includeCaption: false }), 1, "none");
        }
      }
      state.liveEyeRaf = requestAnimationFrame(tick);
    };
    state.liveEyeRaf = requestAnimationFrame(tick);
  }

  let shimmerLast = 0;
  function startShimmerLoop() {
    stopShimmerLoop();
    const tick = (now) => {
      if (
        state.activeApp !== "ascii" ||
        !state.settings.shimmer ||
        state.sourceType === "demo-eye" ||
        state.sourceType === "video"
      ) {
        state.shimmerRaf = null;
        return;
      }
      if (!state.revealRaf && state.currentFrame && now - shimmerLast >= 110) {
        shimmerLast = now;
        state.timeTick = Math.floor(now / 110);
        Engine.renderFrameToCanvas(canvas, state.currentFrame, getRenderOptions({ includeCaption: false }), 1, "none");
      }
      state.shimmerRaf = requestAnimationFrame(tick);
    };
    state.shimmerRaf = requestAnimationFrame(tick);
  }

  function ensureAmbientLoop() {
    if (state.activeApp !== "ascii") return;
    if (state.sourceType === "demo-eye") {
      stopShimmerLoop();
      startLiveEyeLoop();
    } else if (state.sourceType !== "video" && state.settings.shimmer) {
      stopLiveEyeLoop();
      startShimmerLoop();
    } else {
      stopShimmerLoop();
    }
  }

  function updateAsciiStats(frame) {
    if (!frame) return;
    const z = state.view.zoom;
    gridStats.textContent = z > 1.01
      ? `${frame.cols} × ${frame.rows} · ${z.toFixed(1)}×`
      : `${frame.cols} × ${frame.rows} chars`;
  }

  function applyPaletteFrameBg() {
    const palette = Engine.PALETTES[state.settings.colorMode] || Engine.PALETTES.mono;
    canvasFrame.style.background = palette.bg;
  }

  function computeAndRender(withReveal = false) {
    if (state.activeApp !== "ascii" || !state.sourceEl) return;
    applyPaletteFrameBg();
    const effectiveCols = getEffectiveCols(state.view.zoom);
    const frame = Engine.convertSourceToAscii(
      state.sourceEl,
      state.sourceW,
      state.sourceH,
      effectiveCols !== state.settings.cols
        ? { ...state.settings, cols: effectiveCols }
        : state.settings
    );
    if (!frame) return;
    state.currentFrame = frame;
    updateAsciiStats(frame);
    if (withReveal) playReveal(frame);
    else if (reelAnim?.active && REEL_MODES.has(state.settings.reveal) && state.sourceType !== "video") {
      const palette = Engine.PALETTES[state.settings.colorMode] || Engine.PALETTES.mono;
      reelAnim.updateOptions(getRenderOptions({ includeCaption: false }), palette);
      reelAnim.updateLiveFrame(frame);
    } else {
      stopReveal();
      Engine.renderFrameToCanvas(canvas, frame, getRenderOptions({ includeCaption: false }), 1, "none");
      ensureAmbientLoop();
    }
  }

  let videoLastTime = 0;
  function startVideoLoop() {
    stopVideoLoop();
    const tick = (now) => {
      if (state.sourceType !== "video" || state.activeApp !== "ascii") return;
      if (!sourceVideo.paused && !sourceVideo.ended && sourceVideo.readyState >= 2) {
        if (now - videoLastTime >= 42) {
          videoLastTime = now;
          state.sourceW = sourceVideo.videoWidth;
          state.sourceH = sourceVideo.videoHeight;
          computeAndRender(false);
        }
      }
      state.videoRaf = requestAnimationFrame(tick);
    };
    state.videoRaf = requestAnimationFrame(tick);
  }

  function loadDemoEye() {
    stopVideoLoop();
    stopShimmerLoop();
    if (state.videoUrl) {
      URL.revokeObjectURL(state.videoUrl);
      state.videoUrl = null;
    }
    sourceVideo.pause();
    sourceVideo.removeAttribute("src");
    state.liveEyePaused = false;
    state.liveEyeStart = performance.now();
    state.rawSourceEl = null;
    state.lastFaceBox = { x: 0.24, y: 0.22, w: 0.52, h: 0.56 };
    setBgStatus("", "");

    const demoCanvas = Engine.createDemoEyeCanvas();
    state.demoEyeCanvas = demoCanvas;
    state.sourceType = "demo-eye";
    state.sourceEl = demoCanvas;
    state.sourceW = demoCanvas.width;
    state.sourceH = demoCanvas.height;
    sourceBadge.textContent = "Live Eye";
    btnVideoToggle.hidden = false;
    updateVideoToggleUI(true);
    resetViewZoom(true);
    computeAndRender(true);
  }

  function loadDemoPortrait() {
    stopVideoLoop();
    stopLiveEyeLoop();
    if (state.videoUrl) {
      URL.revokeObjectURL(state.videoUrl);
      state.videoUrl = null;
    }
    sourceVideo.pause();
    sourceVideo.removeAttribute("src");
    btnVideoToggle.hidden = true;

    const pCanvas = Engine.createDemoPortraitCanvas();
    state.rawSourceEl = null;
    state.lastFaceBox = { x: 0.28, y: 0.2, w: 0.44, h: 0.52 };
    setBgStatus("Face demo", "face");
    state.sourceType = "demo-face";
    state.sourceEl = pCanvas;
    state.sourceW = pCanvas.width;
    state.sourceH = pCanvas.height;
    sourceBadge.textContent = "Numbers Face";
    resetViewZoom(true);
    computeAndRender(true);
  }

  function applyReelPreset(preset) {
    if (state.activeApp !== "ascii") switchApp("ascii");
    reelPresetGrid?.querySelectorAll(".preset-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.preset === preset);
    });
    Sounds?.play("bead");

    if (preset === "eye-reel") {
      state.settings.charset = "classic";
      state.settings.colorMode = "mono";
      state.settings.cols = 124;
      state.settings.contrast = 1.32;
      state.settings.brightness = 2;
      state.settings.gamma = 1.05;
      state.settings.invert = false;
      state.settings.glow = true;
      state.settings.shimmer = true;
      state.settings.scanlines = true;
      state.settings.reveal = "eye";
      syncAsciiControls();
      FX?.setTheme("mono");
      if (state.sourceEl) computeAndRender(true);
      else loadDemoPortrait();
    } else if (preset === "numbers") {
      state.settings.charset = "digits";
      state.settings.colorMode = "cyan";
      state.settings.cols = 112;
      state.settings.contrast = 1.48;
      state.settings.brightness = -2;
      state.settings.gamma = 1.08;
      state.settings.invert = false;
      state.settings.glow = true;
      state.settings.shimmer = true;
      state.settings.scanlines = true;
      state.settings.reveal = "numbers";
      syncAsciiControls();
      FX?.setTheme("cyan");
      if (state.sourceEl) computeAndRender(true);
      else loadDemoPortrait();
    } else if (preset === "rgb-glow") {
      state.settings.charset = "detailed";
      state.settings.colorMode = "rgb";
      state.settings.cols = 110;
      state.settings.contrast = 1.28;
      state.settings.brightness = 6;
      state.settings.gamma = 1.1;
      state.settings.invert = false;
      state.settings.glow = true;
      state.settings.shimmer = true;
      state.settings.scanlines = true;
      state.settings.reveal = "vortex";
      syncAsciiControls();
      FX?.setTheme("rgb");
      computeAndRender(true);
    } else if (preset === "love-words") {
      state.settings.charset = "custom";
      if (!state.settings.customText.trim()) state.settings.customText = "I LOVE YOU ";
      state.settings.colorMode = "rose";
      state.settings.cols = 104;
      state.settings.contrast = 1.38;
      state.settings.brightness = 4;
      state.settings.gamma = 1.05;
      state.settings.invert = false;
      state.settings.glow = true;
      state.settings.shimmer = true;
      state.settings.scanlines = true;
      state.settings.reveal = "rain";
      syncAsciiControls();
      FX?.setTheme("rose");
      computeAndRender(true);
    }
    FX?.sweepBorderGlow(canvasFrame);
  }

  function closeVideoModal() {
    if (videoModal) videoModal.hidden = true;
    recordedVideoPreview?.pause?.();
  }

  function downloadRecordedVideo() {
    if (!state.recordedBlob) return;
    const url = state.recordedUrl || URL.createObjectURL(state.recordedBlob);
    const a = document.createElement("a");
    a.download = state.recordedFilename;
    a.href = url;
    a.click();
    Sounds?.play("bloom");
    showToast(`Saved ${state.recordedFilename}!`, "success");
  }

  async function shareRecordedVideo() {
    if (!state.recordedBlob) return;
    const file = new File([state.recordedBlob], state.recordedFilename, {
      type: state.recordedBlob.type || "video/webm",
    });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: "ASCII Transition Reel",
          text: state.settings.note || "Made with ASCII Studio",
        });
        Sounds?.play("confetti");
        return;
      } catch (_err) {
        // user cancelled or unsupported
      }
    }
    downloadRecordedVideo();
    showToast("Direct video sharing unavailable here — downloaded file instead!");
  }

  function setRecordingUi(active, labelText = "") {
    [btnDownloadVideo, btnRecordDock, btnTplRecordSide, btnViewerVideo].forEach((b) => {
      b?.classList.toggle("is-recording", active);
    });
    if (btnVideoExportLabel) btnVideoExportLabel.textContent = active ? labelText : "Save Transition Video";
    if (dockRecordLabel) dockRecordLabel.textContent = active ? labelText : "Video";
    if (tplRecordSideLabel) tplRecordSideLabel.textContent = active ? labelText : "Record Template Video (Full FX)";
    if (viewerVideoLabel) viewerVideoLabel.textContent = active ? labelText : "Save Video";
  }

  function getTemplateDurationSec(id) {
    const map = {
      words: 8.0,
      heart: 10.0,
      lilies: 8.0,
      letter: 10.0,
      bouquet: 10.0,
      morpho: 8.0,
      knight: 10.0,
      galaxy: 7.0,
      sakura: 8.0,
      fireworks: 8.0,
      cupid: 21.0,
      drone: 14.0,
      chest: 7.0,
      "living-ascii": 9.0,
    };
    return map[id] || 8.0;
  }

  // Exact duration covering the FULL intro → transition → crisp final reveal hold
  function getTransitionDurationSec(mode) {
    const map = {
      vortex: 4.8,
      rain: 5.0,
      split: 4.4,
      numbers: 6.0,
      "numbers-reel": 6.0,
      eye: 5.6,
      "eye-reel": 5.6,
      assemble: 4.8,
      wave: 4.4,
      glitch: 4.6,
      "glitch-decode": 4.6,
      halftone: 4.4,
      type: 4.8,
      matrix: 4.4,
      scan: 4.0,
      zoom: 4.8,
      reel: 5.8,
      cycle: 16.0, // Captures 3 full transitions back-to-back!
      none: 3.5,
    };
    return map[mode] || 5.0;
  }

  let activeRecorder = null;
  let activeRecordTimer = null;
  let activeCountTimer = null;
  let activeMirrorRaf = null;

  function stopActiveRecording() {
    if (activeMirrorRaf) {
      cancelAnimationFrame(activeMirrorRaf);
      activeMirrorRaf = null;
    }
    if (activeCountTimer) {
      clearInterval(activeCountTimer);
      activeCountTimer = null;
    }
    if (activeRecordTimer) {
      clearTimeout(activeRecordTimer);
      activeRecordTimer = null;
    }
    if (activeRecorder && activeRecorder.state === "recording") {
      activeRecorder.stop();
    }
  }

  function getActiveTemplateCanvas() {
    if (state.activeApp === "templates" && isEmbeddedTemplate(state.tpl.id)) {
      try {
        const doc = knightFrame.contentDocument || knightFrame.contentWindow?.document;
        if (!doc) return null;
        // Pick the largest visible canvas inside the same-origin template iframe
        const canvases = Array.from(doc.querySelectorAll("canvas"));
        let best = null;
        let bestArea = 0;
        for (const c of canvases) {
          const area = (c.width || c.clientWidth || 0) * (c.height || c.clientHeight || 0);
          if (area > bestArea) { best = c; bestArea = area; }
        }
        return best;
      } catch (_err) {
        return null;
      }
    }
    return canvas;
  }

  function stepTemplate(delta) {
    const list = WT.TEMPLATE_META;
    const idx = Math.max(0, list.findIndex((m) => m.id === state.tpl.id));
    const nextIdx = (idx + delta + list.length) % list.length;
    selectTemplate(list[nextIdx].id, true);
  }

  function recordAsciiVideo() {
    // Clicking again while recording stops & downloads early cleanly
    if (state.isRecording) {
      stopActiveRecording();
      return;
    }
    const isTpl = state.activeApp === "templates";
    const captureTarget = isTpl ? getActiveTemplateCanvas() : canvas;
    if (!captureTarget) {
      showToast("Template canvas is still loading — try again in a second!", "error");
      return;
    }
    if (typeof MediaRecorder === "undefined" || !captureTarget.captureStream) {
      showToast("Video recording is not supported in this browser.", "error");
      return;
    }
    if (!isTpl && !state.currentFrame) {
      showToast("Upload or paste a photo first!", "error");
      return;
    }

    // Turn off FocusLens during capture so no cursor circle is baked in
    if (btnLensToggle?.classList.contains("is-active")) {
      FX?.setLens?.(false);
      btnLensToggle.classList.remove("is-active");
    }

    // Prefer native MP4 (WhatsApp/Instagram ready!) when supported, else crisp WebM
    const preferred = [
      { mime: "video/mp4;codecs=avc1.42E01E", ext: "mp4" },
      { mime: "video/mp4", ext: "mp4" },
      { mime: "video/webm;codecs=vp9", ext: "webm" },
      { mime: "video/webm;codecs=vp8", ext: "webm" },
      { mime: "video/webm", ext: "webm" },
    ];
    const picked = preferred.find((p) => {
      try {
        return MediaRecorder.isTypeSupported?.(p.mime);
      } catch (_e) {
        return false;
      }
    }) || { mime: "", ext: "webm" };

    const durVal = selVideoDuration?.value ?? "auto";
    const isManual = durVal === "0";
    const sec = durVal === "auto"
      ? (isTpl ? getTemplateDurationSec(state.tpl.id) : getTransitionDurationSec(state.settings.reveal))
      : isManual
      ? 0
      : Math.max(3, Math.min(600, Number(durVal) || 10));
    const displaySec = Math.ceil(sec);

    const fmtTime = (s) => {
      const m = Math.floor(s / 60);
      const r = Math.floor(s % 60);
      return m > 0 ? `${m}:${String(r).padStart(2, "0")}` : `${r}s`;
    };

    // Restart animation cleanly from frame 0
    if (isTpl) {
      if (!isEmbeddedTemplate(state.tpl.id)) {
        tplPlayer.replay();
      }
      showToast(
        isManual
          ? `Recording ${getTemplateMeta(state.tpl.id).shortTitle} — click Stop anytime to save!`
          : `Recording ${fmtTime(displaySec)} video of ${getTemplateMeta(state.tpl.id).shortTitle}…`
      );
    } else {
      playReveal(state.currentFrame);
      if (isManual) showToast("Recording live — click Stop anytime to save!");
    }

    state.isRecording = true;
    setRecordingUi(true, isManual ? "Stop · 0s" : `Stop · ${fmtTime(displaySec)}`);
    Sounds?.play("clasp");

    requestAnimationFrame(() => {
      if (!state.isRecording) return;

      // Mirror through an even-sized offscreen canvas for template iframes so H.264/MP4 never fails on odd sizes!
      let streamCanvas = captureTarget;
      if (isTpl && (captureTarget.width % 2 !== 0 || captureTarget.height % 2 !== 0)) {
        const mirror = document.createElement("canvas");
        const mw = Math.max(2, captureTarget.width + (captureTarget.width % 2));
        const mh = Math.max(2, captureTarget.height + (captureTarget.height % 2));
        mirror.width = mw;
        mirror.height = mh;
        const mctx = mirror.getContext("2d");
        const pump = () => {
          if (!state.isRecording) { activeMirrorRaf = null; return; }
          try {
            mctx.fillStyle = "#000000";
            mctx.fillRect(0, 0, mw, mh);
            mctx.drawImage(captureTarget, 0, 0, mw, mh);
          } catch (_e) {}
          activeMirrorRaf = requestAnimationFrame(pump);
        };
        pump();
        streamCanvas = mirror;
      }

      let stream;
      try {
        stream = streamCanvas.captureStream(30);
      } catch (_err) {
        if (activeMirrorRaf) { cancelAnimationFrame(activeMirrorRaf); activeMirrorRaf = null; }
        state.isRecording = false;
        setRecordingUi(false);
        showToast("Could not capture canvas stream.", "error");
        return;
      }

      // Smart bitrate: crisp 4.2 Mbps for short reels, balanced 2.5 Mbps for 1–10 min videos
      const bitrate = isManual || sec >= 60 ? 2500000 : 4200000;
      const opts = picked.mime
        ? { mimeType: picked.mime, videoBitsPerSecond: bitrate }
        : { videoBitsPerSecond: bitrate };
      const startedAt = performance.now();
      let recorder;
      try {
        recorder = new MediaRecorder(stream, opts);
      } catch (_e) {
        recorder = new MediaRecorder(stream);
      }
      activeRecorder = recorder;

      const chunks = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        activeRecorder = null;
        if (activeMirrorRaf) { cancelAnimationFrame(activeMirrorRaf); activeMirrorRaf = null; }
        if (activeCountTimer) { clearInterval(activeCountTimer); activeCountTimer = null; }
        if (activeRecordTimer) { clearTimeout(activeRecordTimer); activeRecordTimer = null; }
        const actualSec = Math.max(0.5, (performance.now() - startedAt) * 0.001);
        state.isRecording = false;
        setRecordingUi(false);

        if (!chunks.length) {
          showToast("Video capture produced no frames — please try again.", "error");
          return;
        }

        const blob = new Blob(chunks, { type: picked.mime || chunks[0]?.type || "video/webm" });
        if (state.recordedUrl) URL.revokeObjectURL(state.recordedUrl);
        const url = URL.createObjectURL(blob);
        const modeName = isTpl ? state.tpl.id : (state.settings.reveal || "ascii");
        state.recordedBlob = blob;
        state.recordedUrl = url;
        state.recordedFilename = `ascii-${modeName}-${Date.now()}.${picked.ext}`;

        // Default: auto-download the full transition video right away!
        const a = document.createElement("a");
        a.download = state.recordedFilename;
        a.href = url;
        a.click();

        const sizeLabel = blob.size >= 1024 * 1024
          ? `${(blob.size / (1024 * 1024)).toFixed(1)} MB`
          : `${(blob.size / 1024).toFixed(0)} KB`;
        if (videoModalMeta) {
          videoModalMeta.textContent = `${fmtTime(actualSec)} ${picked.ext.toUpperCase()} · ${sizeLabel} · Downloaded automatically! Preview or share below.`;
        }
        if (recordedVideoPreview) {
          recordedVideoPreview.src = url;
          recordedVideoPreview.play?.().catch(() => {});
        }
        if (btnShareRecordedVideo) {
          const probe = new File([blob], state.recordedFilename, { type: blob.type });
          btnShareRecordedVideo.hidden = !navigator.canShare?.({ files: [probe] });
        }
        if (videoModal) {
          videoModal.hidden = false;
          FX?.sweepBorderGlow(videoModal.querySelector(".modal"));
        }
        Sounds?.play("confetti");
        showToast(`Video downloaded (${fmtTime(actualSec)} · ${picked.ext.toUpperCase()})!`, "success");
      };

      recorder.start(500);
      if (isManual) {
        let elapsed = 0;
        activeCountTimer = setInterval(() => {
          elapsed++;
          setRecordingUi(true, `Stop · ${fmtTime(elapsed)}`);
        }, 1000);
      } else {
        let remain = displaySec;
        activeCountTimer = setInterval(() => {
          remain--;
          if (remain > 0) setRecordingUi(true, `Stop · ${fmtTime(remain)}`);
          else { clearInterval(activeCountTimer); activeCountTimer = null; }
        }, 1000);
        activeRecordTimer = setTimeout(() => {
          stopActiveRecording();
        }, Math.round(sec * 1000) + 180);
      }
    });
  }

  function setBgStatus(text, kind = "") {
    if (!bgStatusPill) return;
    if (!text) {
      bgStatusPill.hidden = true;
      return;
    }
    bgStatusPill.hidden = false;
    bgStatusPill.textContent = text;
    bgStatusPill.className = "bg-status-pill" + (kind ? ` is-${kind}` : "");
  }

  /**
   * Smart per-photo auto-calibration: analyzes luminance range, mean brightness,
   * saturation, and aspect ratio to pick the cleanest, sharpest default settings
   * for any uploaded or pasted photo (while keeping Full Scene & user's animation!).
   */
  function computeAutoBestSettings(canvasEl, w, h) {
    try {
      const sw = 64;
      const sh = Math.max(16, Math.round((h / Math.max(1, w)) * sw));
      const tmp = document.createElement("canvas");
      tmp.width = sw;
      tmp.height = sh;
      const tctx = tmp.getContext("2d", { willReadFrequently: true });
      tctx.drawImage(canvasEl, 0, 0, sw, sh);
      const data = tctx.getImageData(0, 0, sw, sh).data;

      const hist = new Uint32Array(256);
      let sumSat = 0;
      let count = 0;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const lum = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
        hist[lum]++;
        const mx = Math.max(r, g, b);
        const mn = Math.min(r, g, b);
        if (mx > 25) sumSat += (mx - mn) / mx;
        count++;
      }

      let acc = 0, p05 = 0, p95 = 255;
      for (let i = 0; i < 256; i++) {
        acc += hist[i];
        if (acc >= count * 0.05) { p05 = i; break; }
      }
      acc = 0;
      for (let i = 255; i >= 0; i--) {
        acc += hist[i];
        if (acc >= count * 0.05) { p95 = i; break; }
      }
      const span = Math.max(40, p95 - p05);
      const mid = (p05 + p95) * 0.5;
      const avgSat = sumSat / Math.max(1, count);

      // Gentle smart contrast & brightness correction so dark/flat photos shine
      const contrast = Math.min(1.65, Math.max(1.12, +(210 / span).toFixed(2)));
      const brightness = Math.round(Math.min(28, Math.max(-24, (124 - mid) * 0.45)));
      const gamma = mid < 95 ? 1.18 : mid > 170 ? 0.92 : 1.05;
      const aspect = w / Math.max(1, h);
      const cols = aspect >= 1.45 ? 124 : aspect >= 0.95 ? 112 : 94;

      return {
        cols,
        brightness,
        contrast,
        gamma,
        glow: true,
        shimmer: true,
        scanlines: true,
        invert: false,
        // Pick vivid RGB automatically for colorful photos; crisp Mono/Ice for B&W/moody portraits
        colorMode: avgSat >= 0.24 ? "rgb" : state.settings.colorMode || "mono",
      };
    } catch (_err) {
      return {};
    }
  }

  async function processAndApplyImage(rawEl, rawW, rawH, toastOnDone = true, autoTune = false) {
    state.rawSourceEl = rawEl;
    state.rawSourceW = rawW;
    state.rawSourceH = rawH;

    if (autoTune) {
      const best = computeAutoBestSettings(rawEl, rawW, rawH);
      Object.assign(state.settings, best);
      syncAsciiControls();
      FX?.setTheme(state.settings.colorMode);
    }

    if (!BgProc) {
      state.sourceType = "image";
      state.sourceEl = rawEl;
      state.sourceW = rawW;
      state.sourceH = rawH;
      computeAndRender(true);
      return;
    }

    Sounds?.play("data");
    const jobId = ++state.bgJobId;
    if (state.bgMode === "keep") {
      setBgStatus("Full scene", "");
    } else {
      setBgStatus("Scanning face…", "busy");
    }

    try {
      const res = await BgProc.processImage(rawEl, rawW, rawH, {
        mode: state.bgMode,
        feather: 0.35,
      });
      if (jobId !== state.bgJobId) return; // superseded by newer paste/toggle
      state.sourceType = "image";
      state.sourceEl = res.canvas;
      state.sourceW = res.canvas.width;
      state.sourceH = res.canvas.height;
      state.lastFaceBox = res.faceBox || null;
      setBgStatus(res.label, res.modeUsed === "remove" ? "face" : "");
      computeAndRender(true);
      if (toastOnDone) {
        Sounds?.play("uplink");
        showToast(
          res.modeUsed === "remove"
            ? `${res.label} — ready!`
            : "Full scene converted to ASCII!",
          "success"
        );
      }
    } catch (_err) {
      if (jobId !== state.bgJobId) return;
      state.sourceType = "image";
      state.sourceEl = rawEl;
      state.sourceW = rawW;
      state.sourceH = rawH;
      setBgStatus("Full scene", "");
      computeAndRender(true);
    }
  }

  async function handlePasteButton() {
    if (!navigator.clipboard?.read) {
      showToast("Press Ctrl+V (or Cmd+V) to paste any image!");
      return;
    }
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const imgType = item.types.find((t) => t.startsWith("image/"));
        if (imgType) {
          const blob = await item.getType(imgType);
          const file = new File([blob], "pasted-image.png", { type: imgType });
          handleFile(file, "Pasted Image");
          return;
        }
      }
      showToast("No image found in clipboard — copy a photo first!");
    } catch (_err) {
      showToast("Press Ctrl+V (or Cmd+V) anywhere to paste a photo!");
    }
  }

  function handleFile(file, customLabel = "") {
    if (!file) return;
    const isVideo = file.type.startsWith("video/");
    const isImage = file.type.startsWith("image/");
    if (!isVideo && !isImage) {
      showToast("Please upload or paste an image or video file.", "error");
      return;
    }
    if (state.activeApp !== "ascii") {
      switchApp("ascii");
    }
    stopVideoLoop();
    stopWebcam();
    stopLiveEyeLoop();
    stopShimmerLoop();
    if (state.videoUrl) {
      URL.revokeObjectURL(state.videoUrl);
      state.videoUrl = null;
    }
    const label = customLabel || (file.name && file.name.length > 20 ? file.name.slice(0, 17) + "…" : file.name || "Photo");
    sourceBadge.textContent = label;

    if (isImage) {
      btnVideoToggle.hidden = true;
      sourceVideo.pause();
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        // Clone image into a stable canvas so blob URL can be revoked immediately
        const raw = document.createElement("canvas");
        raw.width = img.naturalWidth || img.width;
        raw.height = img.naturalHeight || img.height;
        raw.getContext("2d").drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        resetViewZoom(true);
        processAndApplyImage(raw, raw.width, raw.height, true, true);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        showToast("Could not read that image.", "error");
      };
      img.src = url;
    } else {
      setBgStatus("", "");
      state.rawSourceEl = null;
      const url = URL.createObjectURL(file);
      state.videoUrl = url;
      sourceVideo.src = url;
      sourceVideo.loop = true;
      sourceVideo.muted = true;
      sourceVideo.onloadeddata = () => {
        state.sourceType = "video";
        state.sourceEl = sourceVideo;
        state.sourceW = sourceVideo.videoWidth;
        state.sourceH = sourceVideo.videoHeight;
        btnVideoToggle.hidden = false;
        updateVideoToggleUI(true);
        sourceVideo.play().catch(() => {});
        startVideoLoop();
        Sounds?.play("uplink");
        showToast("Video playing in ASCII!", "success");
      };
    }
  }

  function updateVideoToggleUI(isPlaying) {
    videoToggleLabel.textContent = isPlaying ? "Pause" : "Play";
    videoToggleIcon.innerHTML = isPlaying
      ? '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>'
      : '<polygon points="6,4 20,12 6,20"/>';
  }

  // ---------- Exports ----------

  function getExportCanvas() {
    if (state.activeApp === "templates") {
      return getActiveTemplateCanvas();
    }
    const frame = state.currentFrame;
    if (!frame) return null;
    const off = document.createElement("canvas");
    const fontScale = frame.cols <= 90 ? 18 : frame.cols <= 140 ? 14 : 11;
    Engine.renderFrameToCanvas(
      off,
      frame,
      getRenderOptions({ exportScale: fontScale, includeCaption: true }),
      1,
      "none"
    );
    return off;
  }

  function snapshotCanvasToBlob(srcCanvas) {
    return new Promise((resolve) => {
      try {
        srcCanvas.toBlob((blob) => resolve(blob), "image/png");
      } catch (_e) {
        resolve(null);
      }
    });
  }

  async function copyImageToClipboard() {
    const off = getExportCanvas();
    if (!off) {
      showToast("Scene is still loading — try again in a second!", "error");
      return;
    }
    try {
      const blob = await snapshotCanvasToBlob(off);
      if (!blob) throw new Error("Blob failed");
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        Sounds?.play("bloom");
        showToast("Image copied to clipboard!", "success");
      } else {
        throw new Error("Unavailable");
      }
    } catch (_err) {
      downloadPng(off);
      showToast("Clipboard blocked — saved PNG instead!", "success");
    }
  }

  async function copyPlainText(text, successMsg, isShare = false) {
    try {
      await navigator.clipboard.writeText(text);
      Sounds?.play(isShare ? "confetti" : "bloom");
      showToast(successMsg, "success");
    } catch (_err) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      Sounds?.play(isShare ? "confetti" : "bloom");
      showToast(successMsg, "success");
    }
  }

  function handleCopyTextOrPrompt() {
    if (state.activeApp === "templates") {
      copyPlainText(WT.buildPromptText(state.tpl), "Template prompt copied!");
    } else if (state.currentFrame) {
      copyPlainText(state.currentFrame.lines.join("\n"), "ASCII text copied!");
    }
  }

  function downloadPng(existing = null) {
    const off = existing || getExportCanvas();
    if (!off) {
      showToast("Scene is still loading — try again in a second!", "error");
      return;
    }
    try {
      const link = document.createElement("a");
      link.download = `${state.activeApp === "templates" ? state.tpl.id : "ascii-art"}-${Date.now()}.png`;
      link.href = off.toDataURL("image/png");
      link.click();
      if (!existing) {
        Sounds?.play("bloom");
        showToast("PNG image saved!", "success");
      }
    } catch (_err) {
      showToast("Could not snapshot this WebGL scene — use Save Card or Video!", "error");
    }
  }

  async function downloadHtmlCard() {
    let html;
    let filename;
    if (state.activeApp === "templates" && isEmbeddedTemplate(state.tpl.id)) {
      const info = EMBEDDED_TEMPLATES[state.tpl.id];
      try {
        const res = await fetch(info.file);
        if (!res.ok) throw new Error("fetch failed");
        html = await res.text();
        // Bake user's chosen values directly into the downloaded file so it works 100% offline!
        const escJs = (v) => JSON.stringify(String(v || ""));
        html = html
          .replace(/const NAME = _q\.get\("name"\) \|\| "[^"]*";/, () => `const NAME = ${escJs(state.tpl.name)};`)
          .replace(/const LINE_1 = _q\.get\("l1"\) \|\| "[^"]*";/, () => `const LINE_1 = ${escJs(state.tpl.line1)};`)
          .replace(/const LINE_2 = _q\.get\("l2"\) \|\| "[^"]*";/, () => `const LINE_2 = ${escJs(state.tpl.line2)};`)
          .replace(/const LINE_3 = _q\.get\("l3"\) \|\| "[^"]*";/, () => `const LINE_3 = ${escJs(state.tpl.line3)};`)
          .replace(/const LETTER = _q\.get\("letter"\) \|\| "[^"]*";/, () => `const LETTER = ${escJs(state.tpl.letter)};`);
        if (state.tpl.words) {
          const list = state.tpl.words.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);
          if (list.length) {
            html = html.replace(
              /const _customWords = [^\n]*\r?\nconst WORDS = _customWords\.length \? _customWords : \[[\s\S]*?\];/,
              () => `const WORDS = ${JSON.stringify(list, null, 2)};`
            );
          }
        }
        filename = `my-${state.tpl.id}.html`;
      } catch (_err) {
        showToast("Could not build offline card — share the link instead!", "error");
        return;
      }
    } else if (state.activeApp === "templates") {
      const share = state.latestShareUrl || window.location.href;
      html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>For ${String(state.tpl.name || "You").replace(/</g, "&lt;")}</title>
<style>
  body { margin:0; min-height:100vh; background:#030306; color:#fff; font-family:system-ui,sans-serif; display:grid; place-items:center; text-align:center; padding:24px; }
  img { max-width:min(92vw, 900px); border-radius:14px; border:1px solid rgba(255,255,255,0.1); box-shadow:0 24px 80px rgba(0,0,0,0.85); }
  h1 { font-family:Georgia,serif; font-style:italic; font-weight:600; margin:20px 0 8px; }
  a { display:inline-block; margin-top:12px; padding:10px 20px; border-radius:999px; background:#fff; color:#070709; text-decoration:none; font-weight:600; font-size:13px; }
</style>
</head>
<body>
  <div>
    <img src="${canvas.toDataURL("image/png")}" alt="Word Bouquet" />
    <h1>${String(state.tpl.name || "For You").replace(/</g, "&lt;")}</h1>
    <p style="opacity:0.7;font-family:monospace;font-size:12px">${String(state.tpl.line1 || "").replace(/</g, "&lt;")}</p>
    <a href="${share}">Open Live Interactive Version</a>
  </div>
</body>
</html>`;
      filename = `my-${state.tpl.id}-card.html`;
    } else if (state.currentFrame) {
      html = Engine.buildStandaloneCardHtml(state.currentFrame, getRenderOptions());
      filename = `ascii-card-${Date.now()}.html`;
    } else {
      return;
    }

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = filename;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    Sounds?.play("bloom");
    showToast("Standalone HTML card saved!", "success");
  }

  // ---------- Share Modal ----------

  async function generateShareLink() {
    // Build a clean direct URL with ZERO redirect hop so mobile/in-app browsers never drop the #hash!
    const loc = new URL(window.location.href);
    loc.hash = "";
    loc.search = "";
    loc.pathname = loc.pathname.replace(/(?:index|gift)\.html$/i, "");
    if (!loc.pathname.endsWith("/")) loc.pathname += "/";
    const base = loc.toString();

    shareSizePill.textContent = "Generating…";
    shareSizePill.className = "pill";
    if (btnShortenUrl) {
      btnShortenUrl.disabled = false;
      btnShortenUrl.textContent = "Shorten URL";
    }

    if (state.activeApp === "templates") {
      compactShareWrap.hidden = true;
      const token = await Codec.encodeTemplate(state.tpl);
      const url = `${base}#t=${token}`;
      state.latestShareUrl = url;
      state.directShareUrl = url;
      state.directSharePill = `Tiny Link · ${url.length} chars (Never expires)`;
      state.directShareHint =
        "Opens straight into a plain, zero-editor gift view with their name & Open button!";
      shareUrlInput.value = url;
      promptOutput.value = WT.buildPromptText(state.tpl);
      shareSizePill.textContent = state.directSharePill;
      shareHint.textContent = state.directShareHint;
    } else {
      compactShareWrap.hidden = false;
      if (!state.currentFrame) return;
      let frameToEncode = state.currentFrame;
      if (state.sourceEl && state.sourceW && state.sourceH && state.currentFrame.cols > state.settings.cols) {
        frameToEncode = Engine.convertSourceToAscii(
          state.sourceEl,
          state.sourceW,
          state.sourceH,
          state.settings
        );
      }
      if (chkCompactShare.checked && state.sourceEl && state.sourceW && state.sourceH) {
        // Optional lighter link while still keeping sharp portrait detail
        const maxCols = state.settings.colorMode === "rgb" ? 104 : 116;
        if (state.settings.cols > maxCols) {
          frameToEncode = Engine.convertSourceToAscii(
            state.sourceEl,
            state.sourceW,
            state.sourceH,
            { ...state.settings, cols: maxCols }
          );
        }
      }
      const token = await Codec.encodePayload(frameToEncode, {
        ...state.settings,
        faceBox: state.lastFaceBox,
        compactColors: chkCompactShare.checked,
      });
      const url = `${base}#s=${token}`;
      state.latestShareUrl = url;
      state.directShareUrl = url;
      shareUrlInput.value = url;
      promptOutput.value = [
        `ASCII Studio Export (${frameToEncode.cols}×${frameToEncode.rows})`,
        state.settings.note ? `Note: ${state.settings.note}` : null,
        state.settings.from ? `From: ${state.settings.from}` : null,
        `Share URL: ${url}`,
      ]
        .filter(Boolean)
        .join("\n");
      const kb = (url.length / 1024).toFixed(1);
      state.directSharePill = `Exact Match · ${kb} KB (${frameToEncode.cols}×${frameToEncode.rows})`;
      state.directShareHint =
        "Direct link — zero redirect hops, most reliable on mobile. Compressed privately in the URL hash (#s=...).";
      shareSizePill.textContent = state.directSharePill;
      shareSizePill.className = url.length <= 12000 ? "pill" : "pill warn";
      shareHint.textContent = state.directShareHint;
    }

    btnNativeShare.hidden = !navigator.share;
  }

  function setModalTab(tab) {
    const isLink = tab === "link";
    mtabLink.classList.toggle("active", isLink);
    mtabPrompt.classList.toggle("active", !isLink);
    mpanelLink.hidden = !isLink;
    mpanelPrompt.hidden = isLink;
  }

  async function openShareModal() {
    setModalTab("link");
    shareModal.hidden = false;
    Sounds?.play("breeze");
    FX?.sweepBorderGlow(shareModal.querySelector(".modal"));
    await generateShareLink();
  }

  function closeShareModal() {
    shareModal.hidden = true;
    Sounds?.play("tink");
  }

  // ---------- Recipient Viewer Mode ----------

  function enterAsciiViewer(decoded) {
    state.viewMode = "viewer";
    state.activeApp = "ascii";
    document.body.classList.remove("mode-studio", "app-templates");
    document.body.classList.add("mode-viewer", "app-ascii");
    tplPlayer.stop();
    recipientSplash.hidden = true;
    viewerBar.hidden = false;
    btnViewerSound.hidden = false;

    state.currentFrame = decoded.frame;
    state.settings.colorMode = decoded.options.colorMode || "mono";
    state.settings.charset = decoded.options.charset || "classic";
    state.settings.glow = Boolean(decoded.options.glow);
    state.settings.shimmer = decoded.options.shimmer !== false;
    state.settings.scanlines = decoded.options.scanlines !== false;
    state.settings.reveal = decoded.options.reveal || "vortex";
    state.settings.note = decoded.options.note || "";
    state.settings.from = decoded.options.from || "";
    state.lastFaceBox = decoded.options.faceBox || null;

    applyPaletteFrameBg();
    FX?.setTheme(state.settings.colorMode);
    resetViewZoom(true);
    const hasNote = Boolean(state.settings.note.trim() || state.settings.from.trim());
    viewerNoteText.textContent = state.settings.note.trim();
    viewerFromText.textContent = state.settings.from.trim() ? `— ${state.settings.from.trim()}` : "";
    viewerNoteText.hidden = !state.settings.note.trim();
    viewerFromText.hidden = !state.settings.from.trim();
    viewerMessageOverlay.hidden = !hasNote;
    playReveal(decoded.frame);
  }

  function enterTemplateViewer(cfg) {
    state.viewMode = "viewer";
    state.activeApp = "templates";
    document.body.classList.remove("mode-studio", "app-ascii");
    document.body.classList.add("mode-viewer", "app-templates");
    stopReveal();
    stopVideoLoop();
    viewerMessageOverlay.hidden = true;
    viewerBar.hidden = false;
    btnViewerSound.hidden = false;

    const meta = getTemplateMeta(cfg.id);
    state.tpl = {
      id: meta.id,
      name: cfg.name || meta.defaults.name,
      since: cfg.since || "",
      words: cfg.words || meta.defaults.words,
      line1: cfg.line1 || meta.defaults.line1,
      line2: cfg.line2 || meta.defaults.line2,
      line3: cfg.line3 || meta.defaults.line3,
      letter: cfg.letter || meta.defaults.letter,
    };

    canvasFrame.style.background = "#020205";
    FX?.setTheme(meta.id);
    tplPlayer.setConfig(state.tpl, true);

    // Show romantic splash screen first (just like slovami.uz!)
    syncKnightStage(false);
    splashName.textContent = state.tpl.name || "For You";
    recipientSplash.hidden = false;
  }

  function exitViewerMode() {
    chime.stop();
    Sounds?.setEnabled(false);
    syncSoundUI(false);
    recipientSplash.hidden = true;
    state.viewMode = "studio";
    document.documentElement.classList.remove("is-viewer-boot");
    document.body.classList.remove("mode-viewer");
    document.body.classList.add("mode-studio");
    viewerBar.hidden = true;
    viewerMessageOverlay.hidden = true;

    if (window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    syncAsciiControls();
    syncTemplateFields();
    if (state.activeApp === "templates") {
      switchApp("templates");
    } else {
      switchApp("ascii");
      loadDemoEye();
    }
  }

  function syncAsciiControls() {
    rngCols.value = state.settings.cols;
    valCols.textContent = String(state.settings.cols);
    rngBrightness.value = state.settings.brightness;
    valBrightness.textContent = String(state.settings.brightness);
    rngContrast.value = state.settings.contrast;
    valContrast.textContent = Number(state.settings.contrast).toFixed(2);
    rngGamma.value = state.settings.gamma;
    valGamma.textContent = Number(state.settings.gamma).toFixed(2);
    chkInvert.checked = state.settings.invert;
    chkGlow.checked = state.settings.glow;
    if (chkShimmer) chkShimmer.checked = state.settings.shimmer;
    if (chkScanlines) chkScanlines.checked = state.settings.scanlines;
    if (chkEdges) chkEdges.checked = Boolean(state.settings.edges);
    if (chkDither) chkDither.checked = Boolean(state.settings.dither);
    selReveal.value = state.settings.reveal;
    inputNote.value = state.settings.note;
    inputFrom.value = state.settings.from;
    customTextWrap.hidden = state.settings.charset !== "custom";
    charsetChips.querySelectorAll(".chip").forEach((b) => {
      b.classList.toggle("active", b.dataset.charset === state.settings.charset);
    });
    colorModeRow.querySelectorAll(".swatch").forEach((b) => {
      b.classList.toggle("active", b.dataset.color === state.settings.colorMode);
    });
    transitionBar?.querySelectorAll(".fx-pill").forEach((b) => {
      b.classList.toggle("active", b.dataset.fx === state.settings.reveal);
      b.classList.remove("is-cycling");
    });
    syncZoomUI();
    FX?.syncRanges();
  }

  // ---------- Bind Events ----------

  function bindEvents() {
    // Plain minimal opening screen (click or Enter/Space)
    if (introScreen) {
      introScreen.addEventListener("click", dismissIntro);
      introScreen.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          dismissIntro();
        }
      });
    }

    function setSidebarOpen(open) {
      document.body.classList.toggle("sidebar-closed", !open);
      btnToggleSidebar?.setAttribute("aria-expanded", String(open));
      Sounds?.play("tink");
    }
    btnToggleSidebar?.addEventListener("click", () => {
      setSidebarOpen(document.body.classList.contains("sidebar-closed"));
    });
    btnCloseSidebar?.addEventListener("click", () => setSidebarOpen(false));
    sidebarBackdrop?.addEventListener("click", () => setSidebarOpen(false));
    // Start with clean full-screen stage on phones/tablets; drawer slides out on tap
    if (window.matchMedia?.("(max-width: 1020px)").matches) {
      document.body.classList.add("sidebar-closed");
      btnToggleSidebar?.setAttribute("aria-expanded", "false");
    }

    // Resizable sidebar drag handle (saved in localStorage; double-click resets to 360px)
    const applySidebarWidth = (w) => {
      const clamped = Math.max(290, Math.min(560, Math.round(w)));
      document.documentElement.style.setProperty("--sidebar-w", `${clamped}px`);
      try { localStorage.setItem("ascii-studio-sidebar-w", String(clamped)); } catch (_e) {}
    };
    try {
      const savedW = Number(localStorage.getItem("ascii-studio-sidebar-w"));
      if (savedW >= 290 && savedW <= 560) {
        document.documentElement.style.setProperty("--sidebar-w", `${savedW}px`);
      }
    } catch (_e) {}

    if (sidebarResizer) {
      let dragging = false;
      sidebarResizer.addEventListener("pointerdown", (e) => {
        if (window.matchMedia?.("(max-width: 1020px)").matches) return;
        e.preventDefault();
        dragging = true;
        document.body.classList.add("is-resizing-sidebar");
        sidebarResizer.setPointerCapture?.(e.pointerId);
      });
      sidebarResizer.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        applySidebarWidth(window.innerWidth - e.clientX);
      });
      const stopDrag = () => {
        if (!dragging) return;
        dragging = false;
        document.body.classList.remove("is-resizing-sidebar");
      };
      sidebarResizer.addEventListener("pointerup", stopDrag);
      sidebarResizer.addEventListener("pointercancel", stopDrag);
      sidebarResizer.addEventListener("dblclick", () => {
        applySidebarWidth(360);
        Sounds?.play("tink");
        showToast("Sidebar width reset to default.");
      });
    }

    // Day / Night Theme Toggle (top-right button, persisted in localStorage)
    const syncThemeIcon = (theme) => {
      if (!themeIcon) return;
      if (theme === "light") {
        // Moon icon (click to switch back to Night mode)
        themeIcon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
        btnThemeToggle?.setAttribute("title", "Switch to Night (Dark) mode");
      } else {
        // Sun icon (click to switch to Day / Bright mode)
        themeIcon.innerHTML = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/>';
        btnThemeToggle?.setAttribute("title", "Switch to Day (Bright) mode");
      }
    };
    const currentTheme = document.documentElement.getAttribute("data-theme") || "dark";
    syncThemeIcon(currentTheme);
    btnThemeToggle?.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("ascii-studio-theme", next); } catch (_e) {}
      syncThemeIcon(next);
      Sounds?.play(next === "light" ? "clasp" : "unclasp");
      FX?.syncTabPill?.();
    });

    btnShortenUrl?.addEventListener("click", async () => {
      if (!state.latestShareUrl) return;
      // Toggle back to the direct link if currently showing a shortened is.gd URL
      if (state.directShareUrl && state.latestShareUrl !== state.directShareUrl) {
        state.latestShareUrl = state.directShareUrl;
        shareUrlInput.value = state.directShareUrl;
        shareSizePill.textContent = state.directSharePill || "Direct Link";
        shareSizePill.className = state.directShareUrl.length <= 12000 ? "pill" : "pill warn";
        shareHint.textContent = state.directShareHint || "Direct link — most reliable on mobile.";
        btnShortenUrl.textContent = "Shorten URL";
        Sounds?.play("tink");
        showToast("Switched back to reliable direct link!", "success");
        return;
      }
      btnShortenUrl.disabled = true;
      btnShortenUrl.textContent = "Shortening…";
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 8000) : null;
      try {
        const api = `https://is.gd/create.php?format=json&url=${encodeURIComponent(state.directShareUrl || state.latestShareUrl)}`;
        const res = await fetch(api, controller ? { signal: controller.signal } : undefined);
        const data = await res.json();
        if (data?.shorturl) {
          state.latestShareUrl = data.shorturl;
          shareUrlInput.value = data.shorturl;
          shareSizePill.textContent = `Short Link · ${data.shorturl.length} chars (via is.gd)`;
          shareSizePill.className = "pill";
          shareHint.textContent =
            "Shortened via is.gd (adds a redirect hop). If a friend hits a network error on mobile, click 'Use Direct Link' and send that instead.";
          Sounds?.play("confetti");
          showToast("Short link ready! Direct link is more reliable on some mobile networks.", "success");
          btnShortenUrl.disabled = false;
          btnShortenUrl.textContent = "Use Direct Link";
          return;
        }
        throw new Error(data?.errormessage || "Too long for shortener");
      } catch (_err) {
        btnShortenUrl.disabled = false;
        btnShortenUrl.textContent = "Shorten URL";
        showToast("Shortener unavailable or link too long — copy the direct link instead (more reliable)!", "error");
      } finally {
        if (timer) clearTimeout(timer);
      }
    });

    tabAscii.addEventListener("click", () => switchApp("ascii"));
    tabTemplates.addEventListener("click", () => switchApp("templates"));

    btnSoundToggle.addEventListener("click", handleSoundToggle);
    btnViewerSound.addEventListener("click", handleSoundToggle);

    btnSplashOpen.addEventListener("click", () => {
      const rect = btnSplashOpen.getBoundingClientRect();
      FX?.sparkAt(rect.left + rect.width / 2, rect.top + rect.height / 2, {
        count: 18,
        radius: 96,
        size: 16,
        shape: "star",
        ring: true,
        glow: 0.95,
        duration: 820,
        colors: ["#ffffff", "#ff99ca", "#c084fc", "#fde68a"],
      });
      Sounds?.setEnabled(true);
      Sounds?.play("wand", true);
      recipientSplash.hidden = true;
      if (isEmbeddedTemplate(state.tpl.id)) {
        syncKnightStage(true);
      } else {
        syncKnightStage(false);
        tplPlayer.start();
        tplPlayer.replay();
      }
      if (!chime.enabled) syncSoundUI(chime.toggle());
    });

    // Template picker
    tplGrid.addEventListener("click", (e) => {
      const card = e.target.closest(".tpl-card");
      if (!card) return;
      selectTemplate(card.dataset.tpl, true);
    });

    const onTplInput = () => {
      state.tpl.name = tplName.value;
      state.tpl.since = tplSince.value;
      state.tpl.words = tplWords.value;
      state.tpl.letter = tplLetter.value;
      state.tpl.line1 = tplLine1.value;
      state.tpl.line2 = tplLine2.value;
      state.tpl.line3 = tplLine3.value;
      if (isEmbeddedTemplate(state.tpl.id)) {
        scheduleKnightReload();
      } else {
        tplPlayer.setConfig(state.tpl, false);
      }
    };
    [tplName, tplSince, tplWords, tplLetter, tplLine1, tplLine2, tplLine3].forEach((el) =>
      el.addEventListener("input", onTplInput)
    );

    // File upload, paste button & global Ctrl+V paste
    fileInput.addEventListener("change", (e) => {
      if (e.target.files?.[0]) handleFile(e.target.files[0]);
      fileInput.value = "";
    });
    btnPastePhoto?.addEventListener("click", handlePasteButton);
    bgModeRow?.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      state.bgMode = btn.dataset.bgmode;
      bgModeRow.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
      Sounds?.play("tink");
      if (state.rawSourceEl) {
        processAndApplyImage(state.rawSourceEl, state.rawSourceW, state.rawSourceH, false);
      }
    });
    window.addEventListener("paste", (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          e.preventDefault();
          const file = items[i].getAsFile();
          if (file) {
            if (introScreen && !introScreen.hidden) dismissIntro();
            handleFile(file, "Pasted Image");
          }
          return;
        }
      }
    });

    let dragCounter = 0;
    dropZone.addEventListener("dragenter", (e) => {
      if (state.activeApp !== "ascii") return;
      e.preventDefault();
      dragCounter++;
      dropZone.classList.add("is-dragover");
    });
    dropZone.addEventListener("dragover", (e) => {
      if (state.activeApp !== "ascii") return;
      e.preventDefault();
    });
    dropZone.addEventListener("dragleave", () => {
      dragCounter--;
      if (dragCounter <= 0) {
        dragCounter = 0;
        dropZone.classList.remove("is-dragover");
      }
    });
    dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      dragCounter = 0;
      dropZone.classList.remove("is-dragover");
      if (e.dataTransfer?.files?.[0]) handleFile(e.dataTransfer.files[0]);
    });

    // ASCII style & tuning
    charsetChips.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      state.settings.charset = btn.dataset.charset;
      charsetChips.querySelectorAll(".chip").forEach((b) => b.classList.toggle("active", b === btn));
      customTextWrap.hidden = state.settings.charset !== "custom";
      Sounds?.play("tink");
      computeAndRender(false);
    });
    customTextInput.addEventListener("input", () => {
      state.settings.customText = customTextInput.value;
      computeAndRender(false);
    });
    colorModeRow.addEventListener("click", (e) => {
      const btn = e.target.closest(".swatch");
      if (!btn) return;
      state.settings.colorMode = btn.dataset.color;
      colorModeRow.querySelectorAll(".swatch").forEach((b) => b.classList.toggle("active", b === btn));
      FX?.setTheme(state.settings.colorMode);
      Sounds?.play("bead");
      computeAndRender(false);
    });
    chkInvert.addEventListener("change", () => {
      state.settings.invert = chkInvert.checked;
      Sounds?.play("tink");
      computeAndRender(false);
    });
    chkGlow.addEventListener("change", () => {
      state.settings.glow = chkGlow.checked;
      Sounds?.play("tink");
      computeAndRender(false);
    });
    chkShimmer?.addEventListener("change", () => {
      state.settings.shimmer = chkShimmer.checked;
      Sounds?.play("tink");
      if (reelAnim?.active) {
        reelAnim.updateOptions(getRenderOptions({ includeCaption: false }));
      } else {
        ensureAmbientLoop();
        if (!state.settings.shimmer && state.currentFrame) {
          Engine.renderFrameToCanvas(canvas, state.currentFrame, getRenderOptions({ includeCaption: false }), 1, "none");
        }
      }
    });
    chkScanlines?.addEventListener("change", () => {
      state.settings.scanlines = chkScanlines.checked;
      Sounds?.play("tink");
      computeAndRender(false);
    });
    chkEdges?.addEventListener("change", () => {
      state.settings.edges = chkEdges.checked;
      Sounds?.play("tink");
      computeAndRender(false);
    });
    chkDither?.addEventListener("change", () => {
      state.settings.dither = chkDither.checked;
      Sounds?.play("tink");
      computeAndRender(false);
    });
    btnWebcam?.addEventListener("click", toggleWebcam);
    $("btnDownloadSvg")?.addEventListener("click", downloadSvg);
    $("btnCopyDiscord")?.addEventListener("click", handleCopyDiscordBlock);
    reelPresetGrid?.addEventListener("click", (e) => {
      const btn = e.target.closest(".preset-btn");
      if (!btn) return;
      applyReelPreset(btn.dataset.preset);
    });
    $("btnDemoPortrait")?.addEventListener("click", loadDemoPortrait);
    $("btnSendToCupid")?.addEventListener("click", () => {
      let dataUrl = "";
      if (state.rawSourceEl) {
        try {
          const c = document.createElement("canvas");
          const sw = state.rawSourceW || state.rawSourceEl.width;
          const sh = state.rawSourceH || state.rawSourceEl.height;
          const sc = Math.min(1, 560 / Math.max(sw, sh));
          c.width = Math.max(2, Math.round(sw * sc));
          c.height = Math.max(2, Math.round(sh * sc));
          c.getContext("2d").drawImage(state.rawSourceEl, 0, 0, c.width, c.height);
          dataUrl = c.toDataURL("image/jpeg", 0.9);
        } catch (_e) {}
      }
      selectTemplate("cupid", true);
      if (dataUrl) {
        const send = () => {
          try {
            knightFrame.contentWindow?.postMessage({ type: "cupid-photo", dataUrl, name: state.tpl.name || "For You" }, "*");
          } catch (_e) {}
        };
        knightFrame.addEventListener("load", send, { once: true });
        setTimeout(send, 600);
        showToast("Sending your photo to 28 tiny pink cupids!", "success");
      } else {
        showToast("Cupid Strings opened — tap Upload inside or drop a photo!");
      }
    });
    $("btnSendToLiving")?.addEventListener("click", () => {
      let dataUrl = "";
      if (state.rawSourceEl) {
        try {
          const c = document.createElement("canvas");
          const sw = state.rawSourceW || state.rawSourceEl.width;
          const sh = state.rawSourceH || state.rawSourceEl.height;
          const sc = Math.min(1, 720 / Math.max(sw, sh));
          c.width = Math.max(2, Math.round(sw * sc));
          c.height = Math.max(2, Math.round(sh * sc));
          c.getContext("2d").drawImage(state.rawSourceEl, 0, 0, c.width, c.height);
          dataUrl = c.toDataURL("image/png");
        } catch (_e) {}
      }
      selectTemplate("living-ascii", true);
      if (dataUrl) {
        const send = () => {
          try {
            knightFrame.contentWindow?.postMessage({ type: "living-photo", dataUrl }, "*");
          } catch (_e) {}
        };
        knightFrame.addEventListener("load", send, { once: true });
        setTimeout(send, 550);
        showToast("Photo sent to Living ASCII — tap Eye icon (C) to calibrate blinking!", "success");
      } else {
        showToast("Living ASCII opened — move cursor, click ripples, or upload a photo!");
      }
    });
    btnDownloadVideo?.addEventListener("click", recordAsciiVideo);
    btnRecordDock?.addEventListener("click", recordAsciiVideo);
    btnTplRecordSide?.addEventListener("click", recordAsciiVideo);
    btnViewerVideo?.addEventListener("click", recordAsciiVideo);
    btnCloseVideoModal?.addEventListener("click", closeVideoModal);
    videoModal?.addEventListener("click", (e) => {
      if (e.target === videoModal) closeVideoModal();
    });
    btnSaveRecordedVideo?.addEventListener("click", downloadRecordedVideo);
    btnShareRecordedVideo?.addEventListener("click", shareRecordedVideo);
    btnOpenShareFromVideo?.addEventListener("click", () => {
      closeVideoModal();
      openShareModal();
    });
    rngCols.addEventListener("input", () => {
      state.settings.cols = Number(rngCols.value);
      valCols.textContent = rngCols.value;
      computeAndRender(false);
    });
    rngZoom?.addEventListener("input", () => {
      setViewZoom(Number(rngZoom.value), 0, 0, { skipDetail: false });
    });
    chkZoomDetail?.addEventListener("change", () => {
      state.view.autoDetail = chkZoomDetail.checked;
      Sounds?.play("tink");
      if (state.view.zoom > 1.01) {
        if (state.view.autoDetail) scheduleZoomDetailUpgrade(10);
        else computeAndRender(false);
      }
    });
    const zoomStep = (factor) => {
      if (state.activeApp !== "ascii") return;
      Sounds?.play("tink");
      setViewZoom(state.view.zoom * factor, 0, 0, { immediate: true });
    };
    const zoomResetBtn = () => {
      if (state.activeApp !== "ascii") return;
      Sounds?.play("tink");
      resetViewZoom(false);
    };
    btnZoomIn?.addEventListener("click", () => zoomStep(1.25));
    btnZoomOut?.addEventListener("click", () => zoomStep(1 / 1.25));
    btnZoomReset?.addEventListener("click", zoomResetBtn);
    btnZoomResetSide?.addEventListener("click", zoomResetBtn);
    btnViewerZoomIn?.addEventListener("click", () => zoomStep(1.25));
    btnViewerZoomOut?.addEventListener("click", () => zoomStep(1 / 1.25));
    btnViewerZoomReset?.addEventListener("click", zoomResetBtn);

    // ----- Native Mobile Pinch-to-Zoom, 1-Finger Pan, Double-Tap & Mouse Wheel -----
    const getCanvasNorm = (clientX, clientY) => {
      const r = canvas.getBoundingClientRect();
      return {
        ux: (clientX - (r.left + r.width * 0.5)) / Math.max(1, r.width),
        uy: (clientY - (r.top + r.height * 0.5)) / Math.max(1, r.height),
        w: Math.max(1, r.width),
        h: Math.max(1, r.height),
      };
    };

    let pinchState = null;
    let panState = null;
    let lastTapAt = 0;

    canvasFrame.addEventListener("touchstart", (e) => {
      if (state.activeApp !== "ascii") return;
      if (e.touches.length === 2) {
        e.preventDefault();
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY) || 1;
        const midX = (t0.clientX + t1.clientX) * 0.5;
        const midY = (t0.clientY + t1.clientY) * 0.5;
        const norm = getCanvasNorm(midX, midY);
        pinchState = {
          startDist: dist,
          startZoom: state.view.zoom,
          anchorArtX: (norm.ux - state.view.panX) / state.view.zoom,
          anchorArtY: (norm.uy - state.view.panY) / state.view.zoom,
        };
        panState = null;
        canvasFrame.classList.add("is-panning");
      } else if (e.touches.length === 1) {
        const now = performance.now();
        const t0 = e.touches[0];
        if (now - lastTapAt < 280) {
          e.preventDefault();
          lastTapAt = 0;
          const norm = getCanvasNorm(t0.clientX, t0.clientY);
          if (state.view.zoom > 1.25) resetViewZoom(false);
          else setViewZoom(2.5, norm.ux, norm.uy, { immediate: true });
          Sounds?.play("tink");
          return;
        }
        lastTapAt = now;
        if (state.view.zoom > 1.01) {
          e.preventDefault();
          panState = {
            startX: t0.clientX,
            startY: t0.clientY,
            startPanX: state.view.panX,
            startPanY: state.view.panY,
          };
          canvasFrame.classList.add("is-panning");
        }
      }
    }, { passive: false });

    canvasFrame.addEventListener("touchmove", (e) => {
      if (state.activeApp !== "ascii") return;
      if (e.touches.length === 2 && pinchState) {
        e.preventDefault();
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY) || 1;
        const nextZoom = clampZoom(pinchState.startZoom * (dist / pinchState.startDist));
        const midX = (t0.clientX + t1.clientX) * 0.5;
        const midY = (t0.clientY + t1.clientY) * 0.5;
        const norm = getCanvasNorm(midX, midY);
        const clamped = clampPan(
          nextZoom,
          norm.ux - pinchState.anchorArtX * nextZoom,
          norm.uy - pinchState.anchorArtY * nextZoom
        );
        state.view.zoom = nextZoom;
        state.view.panX = clamped.panX;
        state.view.panY = clamped.panY;
        syncZoomUI();
        if (state.currentFrame) updateAsciiStats(state.currentFrame);
        applyCurrentZoomRender();
        scheduleZoomDetailUpgrade(180);
      } else if (e.touches.length === 1 && panState && state.view.zoom > 1.01) {
        e.preventDefault();
        const t0 = e.touches[0];
        const r = canvas.getBoundingClientRect();
        const dx = (t0.clientX - panState.startX) / Math.max(1, r.width);
        const dy = (t0.clientY - panState.startY) / Math.max(1, r.height);
        const clamped = clampPan(state.view.zoom, panState.startPanX + dx, panState.startPanY + dy);
        state.view.panX = clamped.panX;
        state.view.panY = clamped.panY;
        applyCurrentZoomRender();
      }
    }, { passive: false });

    const endTouch = (e) => {
      if (e.touches.length < 2) pinchState = null;
      if (e.touches.length === 0) {
        panState = null;
        canvasFrame.classList.remove("is-panning");
        if (state.view.zoom <= 1.02) resetViewZoom(false);
        else scheduleZoomDetailUpgrade(60);
      }
    };
    canvasFrame.addEventListener("touchend", endTouch, { passive: true });
    canvasFrame.addEventListener("touchcancel", endTouch, { passive: true });

    // Desktop wheel zoom + drag pan + double-click toggle
    canvasFrame.addEventListener("wheel", (e) => {
      if (state.activeApp !== "ascii" || !state.currentFrame) return;
      e.preventDefault();
      const norm = getCanvasNorm(e.clientX, e.clientY);
      const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      setViewZoom(state.view.zoom * factor, norm.ux, norm.uy);
    }, { passive: false });

    let mousePan = null;
    canvasFrame.addEventListener("mousedown", (e) => {
      if (state.activeApp !== "ascii" || state.view.zoom <= 1.01 || e.button !== 0) return;
      if (e.target.closest?.("button")) return;
      mousePan = {
        startX: e.clientX,
        startY: e.clientY,
        startPanX: state.view.panX,
        startPanY: state.view.panY,
      };
      canvasFrame.classList.add("is-panning");
    });
    window.addEventListener("mousemove", (e) => {
      if (!mousePan || state.activeApp !== "ascii") return;
      const r = canvas.getBoundingClientRect();
      const dx = (e.clientX - mousePan.startX) / Math.max(1, r.width);
      const dy = (e.clientY - mousePan.startY) / Math.max(1, r.height);
      const clamped = clampPan(state.view.zoom, mousePan.startPanX + dx, mousePan.startPanY + dy);
      state.view.panX = clamped.panX;
      state.view.panY = clamped.panY;
      applyCurrentZoomRender();
    });
    window.addEventListener("mouseup", () => {
      if (!mousePan) return;
      mousePan = null;
      canvasFrame.classList.remove("is-panning");
    });
    canvasFrame.addEventListener("dblclick", (e) => {
      if (state.activeApp !== "ascii" || e.target.closest?.("button")) return;
      const norm = getCanvasNorm(e.clientX, e.clientY);
      if (state.view.zoom > 1.25) resetViewZoom(false);
      else setViewZoom(2.5, norm.ux, norm.uy, { immediate: true });
      Sounds?.play("tink");
    });
    rngBrightness.addEventListener("input", () => {
      state.settings.brightness = Number(rngBrightness.value);
      valBrightness.textContent = rngBrightness.value;
      computeAndRender(false);
    });
    rngContrast.addEventListener("input", () => {
      state.settings.contrast = Number(rngContrast.value);
      valContrast.textContent = Number(rngContrast.value).toFixed(2);
      computeAndRender(false);
    });
    rngGamma.addEventListener("input", () => {
      state.settings.gamma = Number(rngGamma.value);
      valGamma.textContent = Number(rngGamma.value).toFixed(2);
      computeAndRender(false);
    });
    selReveal.addEventListener("change", () => {
      state.settings.reveal = selReveal.value;
      transitionBar?.querySelectorAll(".fx-pill").forEach((b) => {
        b.classList.toggle("active", b.dataset.fx === state.settings.reveal);
        b.classList.remove("is-cycling");
      });
      Sounds?.play("data");
      if (state.currentFrame) playReveal(state.currentFrame);
    });
    transitionBar?.addEventListener("click", (e) => {
      const btn = e.target.closest(".fx-pill");
      if (!btn) return;
      const fx = btn.dataset.fx;
      state.settings.reveal = fx;
      selReveal.value = fx;
      transitionBar.querySelectorAll(".fx-pill").forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.classList.remove("is-cycling");
      });
      Sounds?.play(fx === "eye" ? "crystal" : "data");
      if (state.currentFrame) playReveal(state.currentFrame);
    });
    inputNote.addEventListener("input", () => (state.settings.note = inputNote.value));
    inputFrom.addEventListener("input", () => (state.settings.from = inputFrom.value));

    $("btnResetTune").addEventListener("click", () => {
      Object.assign(state.settings, DEFAULT_TUNE);
      resetViewZoom(true);
      syncAsciiControls();
      computeAndRender(false);
      showToast("Fine tuning reset.");
    });
    $("btnResetDemo").addEventListener("click", loadDemoEye);
    $("btnFullscreen").addEventListener("click", toggleFullscreen);

    // Stage replay & optical FocusLens
    $("btnReplayReveal").addEventListener("click", () => {
      if (state.activeApp === "templates") {
        if (isEmbeddedTemplate(state.tpl.id)) syncKnightStage(true);
        else tplPlayer.replay();
      } else if (state.currentFrame) {
        Sounds?.play(state.settings.reveal === "eye" ? "crystal" : "data");
        playReveal(state.currentFrame);
      }
    });
    btnLensToggle?.addEventListener("click", () => {
      const on = FX?.toggleLens?.() || false;
      btnLensToggle.classList.toggle("is-active", on);
      Sounds?.play(on ? "clasp" : "unclasp");
      if (on) showToast("Lens ON — move over artwork to inspect digits at 2.6×!");
    });
    btnVideoToggle.addEventListener("click", () => {
      if (state.sourceType === "demo-eye") {
        state.liveEyePaused = !state.liveEyePaused;
        updateVideoToggleUI(!state.liveEyePaused);
        Sounds?.play("tink");
        return;
      }
      if (sourceVideo.paused) {
        sourceVideo.play().catch(() => {});
        updateVideoToggleUI(true);
      } else {
        sourceVideo.pause();
        updateVideoToggleUI(false);
      }
    });

    // Export buttons
    $("btnCopyImage").addEventListener("click", copyImageToClipboard);
    btnCopyImageDock.addEventListener("click", copyImageToClipboard);
    btnTplPrev?.addEventListener("click", () => stepTemplate(-1));
    btnTplNext?.addEventListener("click", () => stepTemplate(1));
    btnTplOpenFull?.addEventListener("click", () => {
      const url = buildTemplateFrameUrl(state.tpl.id);
      if (url) window.open(url, "_blank", "noopener");
    });
    btnTplSaveCardDock?.addEventListener("click", downloadHtmlCard);
    btnTplCopyLinkDock?.addEventListener("click", async () => {
      await generateShareLink();
      if (state.latestShareUrl) copyPlainText(state.latestShareUrl, "Gift share link copied!", true);
    });
    btnTplPromptDock?.addEventListener("click", handleCopyTextOrPrompt);
    btnCopyText.addEventListener("click", handleCopyTextOrPrompt);
    btnCopyTextDock.addEventListener("click", handleCopyTextOrPrompt);
    $("btnDownloadPng").addEventListener("click", () => downloadPng());
    $("btnDownloadHtml").addEventListener("click", downloadHtmlCard);

    // Share modal
    $("btnShareTop").addEventListener("click", openShareModal);
    $("btnShareMain").addEventListener("click", openShareModal);
    $("btnCloseShare").addEventListener("click", closeShareModal);
    shareModal.addEventListener("click", (e) => {
      if (e.target === shareModal) closeShareModal();
    });
    mtabLink.addEventListener("click", () => setModalTab("link"));
    mtabPrompt.addEventListener("click", () => setModalTab("prompt"));
    chkCompactShare.addEventListener("change", generateShareLink);
    $("btnCopyShareUrl").addEventListener("click", () => {
      if (state.latestShareUrl) copyPlainText(state.latestShareUrl, "Shareable link copied!", true);
    });
    $("btnCopyPrompt").addEventListener("click", () => {
      copyPlainText(promptOutput.value, "Prompt copied!");
    });
    $("btnDownloadPrompt").addEventListener("click", () => {
      const blob = new Blob([promptOutput.value], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.download = `my-${state.activeApp === "templates" ? state.tpl.id : "ascii"}-prompt.txt`;
      a.href = url;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    $("btnOpenPreviewLink").addEventListener("click", () => {
      if (state.latestShareUrl) window.open(state.latestShareUrl, "_blank", "noopener");
    });
    $("btnDownloadCardModal").addEventListener("click", downloadHtmlCard);
    btnNativeShare.addEventListener("click", async () => {
      if (!navigator.share || !state.latestShareUrl) return;
      try {
        await navigator.share({
          title: state.activeApp === "templates" ? `For ${state.tpl.name || "You"}` : "ASCII Art For You",
          url: state.latestShareUrl,
        });
      } catch (_err) {
        // cancelled
      }
    });

    // Viewer mode controls
    $("btnViewerReplay").addEventListener("click", () => {
      if (state.activeApp === "templates") {
        if (isEmbeddedTemplate(state.tpl.id)) syncKnightStage(true);
        else tplPlayer.replay();
      } else if (state.currentFrame) playReveal(state.currentFrame);
    });
    $("btnViewerCopy").addEventListener("click", copyImageToClipboard);
    $("btnViewerDownload").addEventListener("click", () => downloadPng());
    $("btnCreateOwn").addEventListener("click", exitViewerMode);

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && videoModal && !videoModal.hidden) closeVideoModal();
      else if (e.key === "Escape" && !shareModal.hidden) closeShareModal();
      else if (
        (e.key === "ArrowLeft" || e.key === "ArrowRight") &&
        state.activeApp === "templates" &&
        document.activeElement.tagName !== "INPUT" &&
        document.activeElement.tagName !== "TEXTAREA" &&
        shareModal.hidden
      ) {
        stepTemplate(e.key === "ArrowRight" ? 1 : -1);
      } else if (
        (e.key === "l" || e.key === "L") &&
        state.activeApp === "ascii" &&
        document.activeElement.tagName !== "INPUT" &&
        document.activeElement.tagName !== "TEXTAREA" &&
        shareModal.hidden
      ) {
        const on = FX?.toggleLens?.() || false;
        btnLensToggle?.classList.toggle("is-active", on);
        Sounds?.play(on ? "clasp" : "unclasp");
      } else if (
        (e.key === "+" || e.key === "=") &&
        state.activeApp === "ascii" &&
        document.activeElement.tagName !== "INPUT" &&
        document.activeElement.tagName !== "TEXTAREA" &&
        shareModal.hidden
      ) {
        setViewZoom(state.view.zoom * 1.25, 0, 0, { immediate: true });
      } else if (
        e.key === "-" &&
        state.activeApp === "ascii" &&
        document.activeElement.tagName !== "INPUT" &&
        document.activeElement.tagName !== "TEXTAREA" &&
        shareModal.hidden
      ) {
        setViewZoom(state.view.zoom / 1.25, 0, 0, { immediate: true });
      } else if (
        e.key === "0" &&
        state.activeApp === "ascii" &&
        document.activeElement.tagName !== "INPUT" &&
        document.activeElement.tagName !== "TEXTAREA" &&
        shareModal.hidden
      ) {
        resetViewZoom(false);
      } else if (
        (e.key === "f" || e.key === "F") &&
        document.activeElement.tagName !== "INPUT" &&
        document.activeElement.tagName !== "TEXTAREA" &&
        shareModal.hidden
      ) {
        toggleFullscreen();
      }
    });
    window.addEventListener("hashchange", checkHashAndBoot);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) canvasFrame.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  }

  async function checkHashAndBoot() {
    let hash = window.location.hash || "";
    if (!hash && window.location.search) {
      const qs = new URLSearchParams(window.location.search);
      if (qs.get("t")) hash = "#t=" + qs.get("t");
      else if (qs.get("s")) hash = "#s=" + qs.get("s");
    }

    const extractToken = (raw) => {
      try {
        return decodeURIComponent(raw).replace(/\s+/g, "");
      } catch (_e) {
        return raw.replace(/\s+/g, "");
      }
    };

    if (hash.startsWith("#t=")) {
      try {
        const cfg = await Codec.decodeTemplate(extractToken(hash.slice(3)));
        if (cfg) {
          skipIntroImmediately();
          enterTemplateViewer(cfg);
          return;
        }
        throw new Error("Empty template payload");
      } catch (err) {
        console.warn("Failed to decode template link:", err);
        document.documentElement.classList.remove("is-viewer-boot");
        showToast("This template link appears incomplete — please re-share it.", "error");
      }
    }
    if (hash.startsWith("#s=")) {
      try {
        const decoded = await Codec.decodePayload(extractToken(hash.slice(3)));
        if (decoded) {
          skipIntroImmediately();
          enterAsciiViewer(decoded);
          return;
        }
        throw new Error("Empty share payload");
      } catch (err) {
        console.warn("Failed to decode share link:", err);
        document.documentElement.classList.remove("is-viewer-boot");
        showToast("This share link appears incomplete — please re-share it.", "error");
      }
    }

    document.documentElement.classList.remove("is-viewer-boot");
    syncAsciiControls();
    syncTemplateFields();
    FX?.setTheme(state.settings.colorMode);
    reelPresetGrid?.querySelectorAll(".preset-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.preset === "numbers");
    });
    loadDemoPortrait();
  }

  renderTemplateCards();
  FX?.init();
  bindEvents();
  checkHashAndBoot();
})();
