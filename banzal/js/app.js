/* Banzal: lightweight media viewer panel for After Effects.
 * One media element, moved with CSS transform only. No render loop while idle. */
(function () {
  'use strict';

  const STORE_KEY = 'banzal.v1';
  const MAX_DIM = 4096; // larger still images are downscaled once to save memory
  const IMG_EXT = ['png', 'jpg', 'jpeg', 'jfif', 'webp', 'avif', 'bmp', 'svg', 'ico', 'apng'];
  const VID_EXT = ['mp4', 'm4v', 'webm', 'mov', 'ogv', 'ogg'];
  const ALL_EXT = IMG_EXT.concat(['gif'], VID_EXT);
  const BG_MODES = [['checker', 'Checker'], ['dark', 'Dark'], ['gray', 'Gray'], ['white', 'White']];
  const SPEEDS = [0.5, 1, 1.5, 2];
  const ZOOM_DIV = 30; // scale slider: factor = 2^(value / 30)

  const ICON_RESET = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>';
  const SVG_OPEN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const ICON_UNLOCKED = SVG_OPEN + '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 6.8-1.2"/></svg>';
  const ICON_LOCKED = SVG_OPEN + '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>';
  // the background button shows a small swatch of the background that is on now
  const bgIcon = (mode) => {
    const body = mode === 'checker'
      ? '<rect x="4" y="4" width="16" height="16" rx="3" fill="none"/><path d="M4 12h8V4h8v8h-8v8H4z" fill="currentColor" fill-opacity=".45" stroke="none"/><rect x="4" y="4" width="16" height="16" rx="3" fill="none"/>'
      : '<rect x="4" y="4" width="16" height="16" rx="3" fill="' + { dark: '#000', gray: '#808080', white: '#fff' }[mode] + '"/>';
    return SVG_OPEN + body + '</svg>';
  };
  const ICON_PLAY = '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>';
  const ico = (d) => '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const ICON_LOOP = ico('<path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>');
  const ICON_SOUND = ico('<path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>');
  const ICON_MUTED = ico('<path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M22 9l-6 6"/><path d="M16 9l6 6"/>');
  const ICON_PAUSE = '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';

  const $ = (sel) => document.querySelector(sel);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const signed = (v) => (v > 0 ? '+' : '') + Math.round(v) + '%';
  const pct = (v) => Math.round(v) + '%';

  /* ---------- slider definitions ---------- */
  let scaleBase = 0;   // slider value of the smallest allowed zoom (Fill); the Scale readout counts from it
  const DEFS = {
    scale:      { label: 'Scale',      min: -100, max: 100, step: 0.5, def: 0,   fmt: (v) => signed((Math.pow(2, (v - scaleBase) / ZOOM_DIV) - 1) * 100) },
    opacity:    { label: 'Opacity',    min: 0,    max: 100, step: 1,   def: 100, fmt: pct },
    posx:       { label: 'Position X', min: -100, max: 100, step: 0.5, def: 0,   fmt: signed },
    posy:       { label: 'Position Y', min: -100, max: 100, step: 0.5, def: 0,   fmt: signed },
    brightness: { label: 'Brightness', min: 0,    max: 200, step: 1,   def: 100, fmt: pct },
    contrast:   { label: 'Contrast',   min: 0,    max: 200, step: 1,   def: 100, fmt: pct },
    saturation: { label: 'Saturation', min: 0,    max: 200, step: 1,   def: 100, fmt: pct },
    hue:        { label: 'Hue',        min: -180, max: 180, step: 1,   def: 0,   fmt: (v) => Math.round(v) + '°' },
    grayscale:  { label: 'Grayscale',  min: 0,    max: 100, step: 1,   def: 0,   fmt: pct },
    sepia:      { label: 'Sepia',      min: 0,    max: 100, step: 1,   def: 0,   fmt: pct },
    invert:     { label: 'Invert',     min: 0,    max: 100, step: 1,   def: 0,   fmt: pct }
  };
  const VIEW_KEYS = ['scale', 'opacity', 'posx', 'posy'];
  const COLOR_KEYS = ['brightness', 'contrast', 'saturation', 'hue', 'grayscale', 'sepia', 'invert'];
  const SMOOTH_KEYS = ['scale', 'posx', 'posy'];

  const PRESETS = [
    { id: 'original', g: 'Basic', name: 'Original', v: {} },
    { id: 'vivid', g: 'Basic', name: 'Vivid', v: { saturation: 150, contrast: 112 } },
    { id: 'pop', g: 'Basic', name: 'Pop', v: { saturation: 180, contrast: 120, brightness: 102 } },
    { id: 'crisp', g: 'Basic', name: 'Crisp', v: { contrast: 125, saturation: 110, brightness: 98 } },
    { id: 'hicon', g: 'Basic', name: 'High contrast', v: { contrast: 170, brightness: 95, saturation: 110 } },
    { id: 'bright', g: 'Basic', name: 'Bright', v: { brightness: 130, contrast: 95 } },
    { id: 'dark', g: 'Basic', name: 'Dark', v: { brightness: 70, contrast: 115 } },
    { id: 'night', g: 'Basic', name: 'Night dim', v: { brightness: 55, contrast: 110 } },
    { id: 'soft', g: 'Basic', name: 'Soft', v: { contrast: 90, brightness: 108, saturation: 95 } },
    { id: 'muted', g: 'Basic', name: 'Muted', v: { saturation: 55, contrast: 95 } },
    { id: 'faded', g: 'Basic', name: 'Faded', v: { contrast: 80, saturation: 70, brightness: 112 } },
    { id: 'matte', g: 'Basic', name: 'Matte', v: { contrast: 85, brightness: 106, saturation: 90 } },
    { id: 'washed', g: 'Basic', name: 'Washed out', v: { contrast: 70, brightness: 125, saturation: 60 } },

    { id: 'grayscale', g: 'Black and white', name: 'Grayscale', v: { grayscale: 100 } },
    { id: 'noir', g: 'Black and white', name: 'Noir', v: { grayscale: 100, contrast: 150, brightness: 90 } },
    { id: 'silver', g: 'Black and white', name: 'Silver', v: { grayscale: 100, contrast: 90, brightness: 115 } },
    { id: 'charcoal', g: 'Black and white', name: 'Charcoal', v: { grayscale: 100, brightness: 70, contrast: 125 } },
    { id: 'bleach', g: 'Black and white', name: 'Bleach bypass', v: { grayscale: 60, contrast: 130, brightness: 105 } },
    { id: 'invert', g: 'Black and white', name: 'Invert', v: { invert: 100 } },
    { id: 'inverthue', g: 'Black and white', name: 'Invert, keep hue', v: { invert: 100, hue: 180 } },

    { id: 'sepia', g: 'Warm and vintage', name: 'Sepia', v: { sepia: 100 } },
    { id: 'warm', g: 'Warm and vintage', name: 'Warm', v: { sepia: 25, saturation: 125, brightness: 104 } },
    { id: 'golden', g: 'Warm and vintage', name: 'Golden hour', v: { sepia: 45, saturation: 140, brightness: 105, hue: -8 } },
    { id: 'vintage', g: 'Warm and vintage', name: 'Vintage', v: { sepia: 60, contrast: 90, brightness: 105, saturation: 85 } },
    { id: 'oldphoto', g: 'Warm and vintage', name: 'Old photo', v: { sepia: 80, contrast: 88, brightness: 92, saturation: 80 } },
    { id: 'retro', g: 'Warm and vintage', name: 'Retro', v: { sepia: 35, contrast: 110, saturation: 130, hue: -12 } },

    { id: 'cool', g: 'Cool and color', name: 'Cool blue', v: { sepia: 50, hue: 190, saturation: 120 } },
    { id: 'cyan', g: 'Cool and color', name: 'Cyanotype', v: { sepia: 100, hue: 185, saturation: 140, contrast: 105 } },
    { id: 'teal', g: 'Cool and color', name: 'Teal', v: { sepia: 50, hue: 140, saturation: 130 } },
    { id: 'forest', g: 'Cool and color', name: 'Forest', v: { sepia: 50, hue: 80, saturation: 120 } },
    { id: 'rose', g: 'Cool and color', name: 'Rose', v: { sepia: 45, hue: -30, saturation: 140 } },
    { id: 'violet', g: 'Cool and color', name: 'Violet haze', v: { sepia: 50, hue: 240, saturation: 130 } },
    { id: 'dusk', g: 'Cool and color', name: 'Dusk', v: { sepia: 30, hue: 200, saturation: 110, brightness: 90, contrast: 110 } },

    { id: 'cinema', g: 'Film', name: 'Cinematic', v: { contrast: 120, saturation: 85, brightness: 92, sepia: 12 } },
    { id: 'dream', g: 'Film', name: 'Dreamy', v: { brightness: 112, contrast: 85, saturation: 120, sepia: 15 } },
    { id: 'neon', g: 'Film', name: 'Neon', v: { saturation: 200, contrast: 140, brightness: 90 } }
  ];

  /* ---------- state ---------- */
  const S = {};   // target values
  const C = {};   // current (smoothed) values for scale / posx / posy
  Object.keys(DEFS).forEach((k) => { S[k] = DEFS[k].def; C[k] = DEFS[k].def; });

  let saved = loadStore();
  let userPresets = Array.isArray(saved.presets) ? saved.presets : [];
  let bgIndex = Math.max(0, BG_MODES.findIndex((m) => m[0] === saved.bg));
  let activePreset = 'original';
  let locked = !!saved.locked;

  const app = $('#app');
  const stage = $('#stage');
  const empty = $('#empty');
  const rows = {};          // key -> { input, out }
  let el = null;            // current display element (img, canvas or video)
  let vid = null;           // current video element
  const MIN_LEN = 0.1;      // shortest video range, in seconds
  let vDur = 0, rStart = 0, rEnd = 0;   // video length and the range being shown
  let loopOn = true, trimOpen = false, trimTimer = 0, resumeAfter = false;
  let dw = 0, dh = 0;       // natural size of the media
  let stageW = 1, stageH = 1;
  let loadToken = 0;
  let curBlob = null;
  let curUrl = '';
  let curKind = '';         // 'image' | 'gif' | 'video'
  let frozen = false;       // gif frozen to a single frame
  let autoHold = false;     // paused by panel hiding, not by the user
  let drag = null;
  let running = false, lastT = 0, hintTimer = 0, saveTimer = 0;

  /* ---------- storage ---------- */
  function loadStore() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; }
  }
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        const color = {};
        COLOR_KEYS.forEach((k) => { color[k] = S[k]; });
        localStorage.setItem(STORE_KEY, JSON.stringify({
          opacity: S.opacity, color: color, bg: BG_MODES[bgIndex][0],
          tab: saved.tab || 'view', collapsed: $('#card').classList.contains('collapsed'),
          presets: userPresets, last: saved.last || '',
          guides: GUIDE_MODES[guideIdx], range: saved.range || null, v: 2, locked: locked, view: { scale: S.scale, posx: S.posx, posy: S.posy }
        }));
      } catch (e) { /* storage unavailable */ }
    }, 400);
  }

  /* ---------- UI construction ---------- */
  function buildRows() {
    const make = (key, host) => {
      const d = DEFS[key];
      const row = document.createElement('div');
      row.className = 'row';
      const label = document.createElement('label');
      const id = 'sl-' + key;
      label.htmlFor = id;
      label.textContent = d.label;
      label.title = 'Double-click to reset';
      const input = document.createElement('input');
      input.type = 'range'; input.id = id; input.min = d.min; input.max = d.max; input.step = d.step;
      input.value = d.def;
      const out = document.createElement('output');
      out.htmlFor = id;
      row.appendChild(label); row.appendChild(input); row.appendChild(out);
      let rst = null;
      if (COLOR_KEYS.indexOf(key) >= 0) {   // a small reset for each colour value that was changed
        rst = document.createElement('button');
        rst.type = 'button'; rst.className = 'rst';
        rst.title = 'Reset ' + d.label; rst.setAttribute('aria-label', 'Reset ' + d.label);
        rst.innerHTML = ICON_RESET;
        row.classList.add('has-rst'); row.appendChild(rst);
        rst.addEventListener('click', () => { setValue(key, d.def); syncSlider(key); });
      }
      host.appendChild(row);
      rows[key] = { input: input, out: out, row: row };
      input.addEventListener('input', () => setValue(key, parseFloat(input.value)));
      // holding a slider fades every other control so the image is easy to judge
      input.addEventListener('pointerdown', () => { row.classList.add('active'); app.classList.add('adjusting'); });
      label.addEventListener('dblclick', () => {
        if (locked && SMOOTH_KEYS.indexOf(key) >= 0) return;
        setValue(key, d.def); syncSlider(key);
      });
    };
    VIEW_KEYS.forEach((k) => make(k, $('#rows-view')));
    COLOR_KEYS.forEach((k) => make(k, $('#rows-color')));
  }

  function syncSlider(key) {
    const r = rows[key];
    r.input.value = S[key];
    r.out.textContent = DEFS[key].fmt(S[key]);
    r.row.classList.toggle('changed', S[key] !== DEFS[key].def);
  }
  function syncAll() { Object.keys(DEFS).forEach(syncSlider); }

  /* ---------- rendering ---------- */
  function fitScale() { return dw > 0 && dh > 0 ? Math.min(stageW / dw, stageH / dh) : 1; }

  /* ---------- limits: the three View sliders follow the media, so it never leaves the panel ----------
     Scale    : from Fill (the media always covers the panel, so the background never shows) up to 4x real pixels or 2x Fill, whichever is larger
                (never above 64x Fit). Readout and reset (double-click, 0 key, Fill button) count from Fill.
     Position : as far as the media has room. Smaller than the panel on one axis: it stays fully inside. Larger: its edge stops at the panel edge,
                so no empty gap opens. At the smallest zoom (Fill) the axis that fits exactly has no room (slider 0). Bounds are rounded to the slider step so 0 stays on the grid. */
  const MAX_ZOOM = 64;     // highest zoom, relative to Fit
  const LIM_STEP = 0.5;    // same as the slider step
  const qDown = (v) => Math.floor(v / LIM_STEP + 1e-6) * LIM_STEP;
  const qUp = (v) => Math.ceil(v / LIM_STEP - 1e-6) * LIM_STEP;
  function zoomRange() {
    if (!(dw > 0 && dh > 0)) return { min: DEFS.scale.min, max: DEFS.scale.max, base: 0 };
    const fit = fitScale();
    const native = 1 / (window.devicePixelRatio || 1) / fit;           // zoom factor that shows real pixels
    const fill = Math.max(stageW / dw, stageH / dh) / fit;             // smallest zoom that still covers the whole panel
    const lo = ZOOM_DIV * Math.log2(fill);
    const min = qUp(lo);                                               // rounded UP: never a hair too small
    const hiF = Math.min(MAX_ZOOM, Math.max(fill * 2, native * 4));
    return { min: min, max: Math.max(min, qDown(ZOOM_DIV * Math.log2(hiF))), base: min };
  }
  function panRange(scaleVal) {
    if (!(dw > 0 && dh > 0)) return { x: 100, y: 100 };
    const f = fitScale() * Math.pow(2, scaleVal / ZOOM_DIV);
    return { x: qDown(Math.abs(stageW - dw * f) / 2 / stageW * 100), y: qDown(Math.abs(stageH - dh * f) / 2 / stageH * 100) };
  }
  function setRange(key, a, b) {
    const r = rows[key]; if (!r) return;
    r.input.min = a; r.input.max = b;
    r.row.classList.toggle('flat', b <= a);          // nothing to move on this axis
  }
  // fix = true also pulls the current values inside the limits; false only updates the slider bounds (locked view stays untouched)
  function applyLimits(fix) {
    const z = zoomRange();
    scaleBase = z.base; DEFS.scale.def = z.base;                        // Fill is the new "default" zoom
    if (fix) S.scale = clamp(S.scale, z.min, z.max);
    const p = panRange(S.scale);
    if (fix) { S.posx = clamp(S.posx, -p.x, p.x); S.posy = clamp(S.posy, -p.y, p.y); }
    setRange('scale', z.min, z.max); setRange('posx', -p.x, p.x); setRange('posy', -p.y, p.y);
    ['scale', 'posx', 'posy'].forEach(syncSlider);   // new bounds can clamp the slider thumb, so show the real value again
  }

  function render() {
    if (!el) return;
    const f = fitScale() * Math.pow(2, C.scale / ZOOM_DIV);
    const tx = (C.posx / 100) * stageW;
    const ty = (C.posy / 100) * stageH;
    el.style.transform = 'translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,0) scale(' + f.toFixed(5) + ')';
  }

  function touchHint() {
    if (!el) return;
    el.style.willChange = 'transform';
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => { if (el) el.style.willChange = 'auto'; }, 350);
  }

  function kick() {
    touchHint();
    if (running) return;
    running = true;
    lastT = performance.now();
    requestAnimationFrame(tick);
  }

  function tick(t) {
    const dt = Math.min(50, t - lastT || 16);
    lastT = t;
    const k = reduced ? 1 : 1 - Math.exp(-dt / 60);
    let busy = false;
    for (let i = 0; i < SMOOTH_KEYS.length; i++) {
      const key = SMOOTH_KEYS[i];
      const d = S[key] - C[key];
      if (Math.abs(d) < 0.005) { C[key] = S[key]; } else { C[key] += d * k; busy = true; }
    }
    render();
    if (busy) { requestAnimationFrame(tick); } else { running = false; }
  }

  function buildFilter() {
    const p = [];
    if (S.brightness !== 100) p.push('brightness(' + S.brightness / 100 + ')');
    if (S.contrast !== 100) p.push('contrast(' + S.contrast / 100 + ')');
    if (S.saturation !== 100) p.push('saturate(' + S.saturation / 100 + ')');
    if (S.sepia > 0) p.push('sepia(' + S.sepia / 100 + ')');
    if (S.hue !== 0) p.push('hue-rotate(' + S.hue + 'deg)');
    if (S.grayscale > 0) p.push('grayscale(' + S.grayscale / 100 + ')');
    if (S.invert > 0) p.push('invert(' + S.invert / 100 + ')');
    return p.join(' ');
  }
  let comparing = false, guideIdx = 0;
  const GUIDE_MODES = ['off', 'thirds', 'center', 'grid'];
  function applyFilter() { if (el) el.style.filter = comparing ? '' : buildFilter(); }
  function applyOpacity() { if (el) el.style.opacity = S.opacity / 100; }

  function setValue(key, v) {
    S[key] = v;
    rows[key].out.textContent = DEFS[key].fmt(v);
    rows[key].row.classList.toggle('changed', v !== DEFS[key].def);
    if (SMOOTH_KEYS.indexOf(key) >= 0) {
      if (key === 'scale') { applyLimits(true); ['posx', 'posy'].forEach(syncSlider); }   // the move range changes with the zoom
      kick();
    } else if (key === 'opacity') {
      applyOpacity();
      save();
    } else {
      applyFilter();
      refreshPresetState();
      save();
    }
  }

  /* ---------- view helpers ---------- */
  function resetView() { S.scale = zoomRange().min; S.posx = 0; S.posy = 0; applyLimits(true); ['scale', 'posx', 'posy'].forEach(syncSlider); kick(); }
  // Fill and 100% buttons: set the zoom factor relative to "fit" and center the media (clamped to the allowed range)
  function zoomTo(factor) {
    S.scale = ZOOM_DIV * Math.log2(factor);
    S.posx = 0; S.posy = 0;
    applyLimits(true);
    ['scale', 'posx', 'posy'].forEach(syncSlider);
    kick();
  }
  // A new file keeps the locked view; otherwise it starts centered and fitted.
  function initView() { if (locked) { applyLimits(true); SMOOTH_KEYS.forEach((k) => { C[k] = S[k]; }); render(); } else { resetView(); } armIdle(); }

  /* Apply locks position and zoom and hides the menus. Adjust unlocks them again. */
  function setLocked(on, byUser) {
    locked = on;
    if (on && drag) { drag = null; stage.classList.remove('grabbing'); }
    applyFocus();
    stage.classList.toggle('locked', on);
    SMOOTH_KEYS.forEach((k) => {
      rows[k].input.disabled = on;
      rows[k].input.title = on ? 'Locked. Press the lock button to adjust.' : '';
    });
    ['zFill', 'z100'].forEach((id) => { $('#' + id).disabled = on; });
    const b = $('#applyBtn');
    b.innerHTML = on ? ICON_LOCKED : ICON_UNLOCKED;
    b.classList.toggle('primary', !on);
    const tip = on ? 'Adjust: unlock to move and zoom again' : 'Apply: lock position and zoom';
    b.title = tip; b.setAttribute('aria-label', tip);
    if (byUser && on) b.blur();
    app.classList.remove('show-dock');
    if (on && byUser) updateReveal(true);
    applyLimits(false);
    save();
  }

  /* ---------- auto-hide menus while locked ---------- */
  const EDGE = 36;
  let ptrY = -1, ptrIn = false, hideTimer = 0;
  function wants() {
    const H = window.innerHeight;
    const dockOn = app.classList.contains('show-dock');
    const kb = document.activeElement && document.activeElement !== document.body && document.activeElement.matches(':focus-visible');
    const inDock = kb && $('#dock').contains(document.activeElement);
    return {
      dock: inDock || (ptrIn && ptrY >= 0 && ptrY >= H - (dockOn ? $('#dock').offsetHeight + 8 : EDGE))
    };
  }
  // show at once, hide after a short delay so the menus do not flicker
  function updateReveal(grace) {
    if (!locked) { app.classList.remove('show-dock'); return; }
    const w = wants();
    if (w.dock) app.classList.add('show-dock');
    clearTimeout(hideTimer);
    if (!w.dock) {
      hideTimer = setTimeout(() => {
        if (!locked) return;
        const n = wants();
        if (!n.dock) app.classList.remove('show-dock');
      }, grace ? 900 : 450);
    }
  }
  document.addEventListener('pointermove', (e) => { ptrY = e.clientY; ptrIn = true; if (locked) updateReveal(false); });
  document.documentElement.addEventListener('pointerleave', () => { ptrIn = false; if (locked) updateReveal(false); });
  document.addEventListener('focusin', () => { if (locked) updateReveal(false); });

  const endAdjust = () => {
    if (resumeAfter && vid) { resumeAfter = false; vid.currentTime = rStart; vid.play().catch(() => {}); }
    app.classList.remove('adjusting');
    document.querySelectorAll('.row.active').forEach((r) => r.classList.remove('active'));
  };
  ['pointerup', 'pointercancel'].forEach((t) => document.addEventListener(t, endAdjust, true));
  window.addEventListener('blur', endAdjust);

  /* ---------- idle focus: menus hide when the panel is not being touched ---------- */
  const IDLE_MS = 2500;
  let idleHidden = false, idleTimer = 0, ptrDown = false, lastX = -1, lastY = -1;

  function applyFocus() { app.classList.toggle('focus', locked || idleHidden); }

  function setIdle(on) {
    if (idleHidden === on) return;
    idleHidden = on;
    if (on) app.classList.remove('show-dock');
    applyFocus();
  }

  function canHide() {
    const a = document.activeElement;
    return !!el && !ptrDown && !scrubbing && !ddOpen() && !(a && a.tagName === 'INPUT' && a.type === 'text');
  }

  function armIdle(ms) {
    clearTimeout(idleTimer);
    if (!el) return;
    idleTimer = setTimeout(() => { if (canHide()) setIdle(true); }, ms || IDLE_MS);
  }

  function wake() { if (idleHidden) setIdle(false); armIdle(); }

  document.addEventListener('pointermove', (e) => {
    // ignore the synthetic move the browser sends after a layout change
    if (Math.abs(e.clientX - lastX) < 1 && Math.abs(e.clientY - lastY) < 1) return;
    lastX = e.clientX; lastY = e.clientY;
    wake();
  }, true);
  document.addEventListener('pointerdown', () => { ptrDown = true; wake(); }, true);
  ['pointerup', 'pointercancel'].forEach((t) => document.addEventListener(t, () => { ptrDown = false; armIdle(); }, true));
  document.addEventListener('wheel', wake, { capture: true, passive: true });
  document.addEventListener('keydown', wake, true);
  document.documentElement.addEventListener('pointerleave', () => { armIdle(400); });

  /* ---------- presets ---------- */
  function presetValues(p) {
    const out = {};
    COLOR_KEYS.forEach((k) => { out[k] = p.v[k] !== undefined ? p.v[k] : DEFS[k].def; });
    return out;
  }
  function matches(p) {
    const v = presetValues(p);
    return COLOR_KEYS.every((k) => Math.abs(S[k] - v[k]) < 0.01);
  }
  function applyPreset(p) {
    const v = presetValues(p);
    COLOR_KEYS.forEach((k) => { S[k] = v[k]; syncSlider(k); });
    applyFilter();
    refreshPresetState();
    save();
  }
  const allPresets = () => PRESETS.concat(userPresets);
  function matchesFull(p) { return COLOR_KEYS.every((k) => Math.abs(S[k] - p.v[k]) < 0.01); }

  /* preset dropdown */
  const ddBtn = $('#ddBtn'), ddLabel = $('#ddLabel'), ddList = $('#ddList');
  const presetBar = $('#presetBar'), presetSave = $('#presetSave');
  const TICK = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
  const ICON_EDIT = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>';
  let hl = -1;

  function refreshPresetState() {
    const hit = allPresets().find((p) => (p.id.indexOf('u') === 0 ? matchesFull(p) : matches(p)));
    activePreset = hit ? hit.id : 'custom';
    ddLabel.textContent = hit ? hit.name : 'Custom';
    ddList.querySelectorAll('.opt').forEach((n) => n.setAttribute('aria-selected', String(n.dataset.pid === activePreset)));
  }

  function renderPresets() {
    ddList.textContent = '';
    const add = (p, user) => {
      const li = document.createElement('li');
      li.className = 'opt'; li.id = 'opt-' + p.id; li.dataset.pid = p.id; li.setAttribute('role', 'option');
      const tick = document.createElement('span'); tick.className = 'tick'; tick.innerHTML = TICK;
      const name = document.createElement('span'); name.className = 'oname'; name.textContent = p.name;
      li.appendChild(tick); li.appendChild(name);
      if (user) {
        [['ed', 'Rename ' + p.name, ICON_EDIT], ['del', 'Delete ' + p.name, '×']].forEach((d) => {
          const m = document.createElement('button');
          m.type = 'button'; m.className = 'mini'; m.dataset.act = d[0]; m.setAttribute('aria-label', d[1]); m.title = d[1]; m.tabIndex = -1;
          m.innerHTML = d[2];
          li.appendChild(m);
        });
      }
      ddList.appendChild(li);
    };
    let group = '';
    PRESETS.forEach((p) => {
      if (p.g !== group) {
        group = p.g;
        const h = document.createElement('li');
        h.className = 'sep' + (ddList.children.length ? '' : ' first'); h.setAttribute('role', 'presentation'); h.textContent = group;
        ddList.appendChild(h);
      }
      add(p, false);
    });
    if (userPresets.length) {
      const sep = document.createElement('li');
      sep.className = 'sep'; sep.setAttribute('role', 'presentation'); sep.textContent = 'My presets';
      ddList.appendChild(sep);
      userPresets.forEach((p) => add(p, true));
    }
    refreshPresetState();
  }

  const options = () => Array.prototype.slice.call(ddList.querySelectorAll('.opt'));
  function setHl(i) {
    const list = options();
    if (!list.length) return;
    hl = clamp(i, 0, list.length - 1);
    list.forEach((n, k) => n.classList.toggle('hl', k === hl));
    ddList.setAttribute('aria-activedescendant', list[hl].id);
    list[hl].scrollIntoView({ block: 'nearest' });
  }
  const ddOpen = () => ddList.classList.contains('open');

  function closeDd(refocus) {
    if (!ddOpen()) return;
    ddList.classList.remove('open');
    ddBtn.setAttribute('aria-expanded', 'false');
    ddList.removeAttribute('aria-activedescendant');
    if (refocus) ddBtn.focus();
  }

  function openDd() {
    if (ddOpen()) return;
    const r = ddBtn.getBoundingClientRect();
    const w = Math.max(r.width, 190);
    ddList.style.width = w + 'px';
    ddList.style.left = clamp(r.left, 4, Math.max(4, window.innerWidth - w - 4)) + 'px';
    ddList.style.maxHeight = '280px';
    const below = window.innerHeight - r.bottom - 8;
    const above = r.top - 8;
    const natural = Math.min(ddList.scrollHeight, 280);
    if (natural <= below || below >= above) {
      ddList.style.maxHeight = Math.max(80, Math.min(280, below)) + 'px';
      ddList.style.top = (r.bottom + 4) + 'px';
    } else {
      const mh = Math.max(80, Math.min(280, above));
      ddList.style.maxHeight = mh + 'px';
      ddList.style.top = (r.top - 4 - Math.min(natural, mh)) + 'px';
    }
    ddList.classList.add('open');
    ddBtn.setAttribute('aria-expanded', 'true');
    const cur = options().findIndex((n) => n.dataset.pid === activePreset);
    setHl(cur < 0 ? 0 : cur);
    ddList.focus({ preventScroll: true });
  }

  function choose(id) {
    const p = allPresets().find((q) => q.id === id);
    if (p) applyPreset(p);
    closeDd(true);
  }

  // inline name field that replaces the dropdown while a preset is saved or renamed
  function showNameInput(initial, onDone) {
    const inp = document.createElement('input');
    inp.className = 'name-input'; inp.type = 'text'; inp.maxLength = 20; inp.value = initial;
    inp.placeholder = 'Preset name'; inp.setAttribute('aria-label', 'Preset name');
    ddBtn.hidden = true; presetSave.hidden = true;
    presetBar.insertBefore(inp, ddBtn);
    let done = false;
    const finish = (ok) => {
      if (done) return;
      done = true;
      const v = inp.value.trim();
      inp.remove(); ddBtn.hidden = false; presetSave.hidden = false;
      if (ok && v) onDone(v);
    };
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') finish(true);
      else if (e.key === 'Escape') finish(false);
      e.stopPropagation();
    });
    inp.addEventListener('blur', () => finish(true));
    inp.focus(); inp.select();
  }

  ddBtn.addEventListener('click', () => (ddOpen() ? closeDd(false) : openDd()));
  ddBtn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openDd(); }
  });
  ddList.addEventListener('click', (e) => {
    const li = e.target.closest('.opt');
    if (!li) return;
    const act = e.target.closest('.mini');
    const p = allPresets().find((q) => q.id === li.dataset.pid);
    if (!p) return;
    if (act && act.dataset.act === 'del') {
      userPresets = userPresets.filter((q) => q.id !== p.id);
      renderPresets(); save(); closeDd(true);
    } else if (act && act.dataset.act === 'ed') {
      closeDd(false);
      showNameInput(p.name, (name) => { p.name = name; save(); renderPresets(); });
    } else {
      choose(p.id);
    }
  });
  ddList.addEventListener('mousemove', (e) => {
    const li = e.target.closest('.opt');
    if (li) { const i = options().indexOf(li); if (i !== hl) setHl(i); }
  });
  ddList.addEventListener('keydown', (e) => {
    const n = options().length;
    if (e.key === 'ArrowDown') { e.preventDefault(); setHl((hl + 1) % n); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHl((hl - 1 + n) % n); }
    else if (e.key === 'Home') { e.preventDefault(); setHl(0); }
    else if (e.key === 'End') { e.preventDefault(); setHl(n - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (hl >= 0) choose(options()[hl].dataset.pid); }
    else if (e.key === 'Escape') { e.preventDefault(); closeDd(true); }
    else if (e.key === 'Tab') { closeDd(false); }
  });
  document.addEventListener('pointerdown', (e) => {
    if (ddOpen() && !ddList.contains(e.target) && !ddBtn.contains(e.target)) closeDd(false);
  });
  window.addEventListener('blur', () => closeDd(false));
  window.addEventListener('resize', () => closeDd(false));
  document.addEventListener('visibilitychange', () => { if (document.hidden) closeDd(false); });
  document.querySelector('.panes').addEventListener('scroll', () => closeDd(false), { passive: true });

  presetSave.addEventListener('click', () => {
    closeDd(false);
    showNameInput('', (name) => {
      const v = {};
      COLOR_KEYS.forEach((k) => { v[k] = S[k]; });
      userPresets.push({ id: 'u' + Date.now(), name: name, v: v });
      save(); renderPresets();
    });
  });

  /* ---------- media loading ---------- */
  const extOf = (p) => { const m = /\.([^.\\/]+)$/.exec(p || ''); return m ? m[1].toLowerCase() : ''; };
  const baseName = (p) => String(p).replace(/\\/g, '/').split('/').pop();
  function pathToUrl(p) {
    p = String(p).replace(/\\/g, '/');
    return (p.charAt(0) === '/' ? 'file://' : 'file:///') + encodeURI(p).replace(/#/g, '%23').replace(/\?/g, '%3F');
  }

  function showEmpty(title, sub, isError) {
    $('#emptyTitle').textContent = title;
    $('#emptySub').textContent = sub;
    empty.classList.toggle('error', !!isError);
    empty.hidden = false;
  }

  function clearMedia() {
    clearTimeout(trimTimer);
    closeTrim(false);
    $('#tabVideo').hidden = true;
    if (saved.tab === 'video') setTab('view');
    vDur = 0;
    if (vid) { vid.pause(); vid.removeAttribute('src'); vid.load(); vid = null; }
    if (el) {
      if (el.tagName === 'IMG') el.removeAttribute('src');
      if (el.parentNode) el.parentNode.removeChild(el);
    }
    el = null; frozen = false; autoHold = false; curKind = '';
    if (curBlob) { URL.revokeObjectURL(curBlob); curBlob = null; }
    $('#vbar').hidden = true;
  }

  function mount(node, w, h) {
    dw = w; dh = h;
    node.id = 'media'; node.draggable = false;
    node.style.width = w + 'px'; node.style.height = h + 'px';
    node.style.marginLeft = (-w / 2) + 'px'; node.style.marginTop = (-h / 2) + 'px';
    stage.insertBefore(node, empty);
    el = node;
    applyOpacity(); applyFilter(); render();
    empty.hidden = true;
  }

  // the file name and size now live in the tooltip of the Open button (the top bar is gone)
  function setInfo(name, w, h) {
    const b = $('#openBtn');
    const t = w ? 'Open file. Now showing: ' + name + ' (' + w + '×' + h + ')' : (name && name !== 'Nothing open' ? 'Open file. Now showing: ' + name : 'Open file');
    b.title = t; b.setAttribute('aria-label', t);
  }

  function fail(name, why) {
    clearMedia();
    dw = 0; dh = 0;
    setInfo('Nothing open');
    showEmpty('Unsupported format', (why || 'Banzal cannot decode this file') + ': ' + name + '. Try PNG, JPG, GIF, MP4 (H.264) or WebM.', true);
  }

  function openSource(url, name, ext, opts) {
    opts = opts || {};
    const token = ++loadToken;
    clearMedia();
    curUrl = url;
    if (opts.blob) curBlob = url;

    const isVid = VID_EXT.indexOf(ext) >= 0;
    const isGif = ext === 'gif';
    if (!isVid && !isGif && IMG_EXT.indexOf(ext) < 0) { fail(name, 'Unknown file type'); return; }
    curKind = isVid ? 'video' : isGif ? 'gif' : 'image';

    if (isVid) {
      const v = document.createElement('video');
      v.muted = true; v.loop = false; v.playsInline = true; v.preload = 'auto';
      v.addEventListener('error', () => { if (token === loadToken) fail(name, 'The video codec is not supported'); });
      v.addEventListener('loadedmetadata', () => {
        if (token !== loadToken) return;
        if (!v.videoWidth) { fail(name, 'The video codec is not supported'); return; }
        vid = v;
        mount(v, v.videoWidth, v.videoHeight);
        setInfo(name, v.videoWidth, v.videoHeight);
        bindVideo(v);
        showBar('video');
        initTrim(v.duration, !!opts.restore);
        if (opts.restore) { v.currentTime = rStart; v.pause(); }
        else if (vDur) { openTrim(); }   // ask which part of the video to show
        else { v.play().catch(() => {}); }
        syncPlayIcon();
        initView();
      });
      v.src = url;
      return;
    }

    const im = new Image();
    im.decoding = 'async'; im.alt = '';
    im.addEventListener('error', () => { if (token === loadToken) fail(name, 'The image cannot be read'); });
    im.addEventListener('load', () => {
      if (token !== loadToken) return;
      const nw = im.naturalWidth || im.width || 512;
      const nh = im.naturalHeight || im.height || 512;
      if (curKind === 'image' && ext !== 'svg' && Math.max(nw, nh) > MAX_DIM) {
        const k = MAX_DIM / Math.max(nw, nh);
        const cv = document.createElement('canvas');
        cv.width = Math.round(nw * k); cv.height = Math.round(nh * k);
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        im.removeAttribute('src');
        mount(cv, nw, nh);
      } else {
        mount(im, nw, nh);
      }
      setInfo(name, nw, nh);
      if (curKind === 'gif') { showBar('gif'); syncPlayIcon(); }
      initView();
    });
    im.src = url;
  }

  // a copy of every media file the person opens goes to Documents/Banzal/Media (see host.jsx)
  function backupMedia(path) {
    try {
      if (window.__adobe_cep__ && window.__adobe_cep__.evalScript) {
        window.__adobe_cep__.evalScript('bzBackup(' + JSON.stringify(path) + ')', () => {});
      }
    } catch (e) { /* the viewer works without a backup */ }
  }
  function loadPath(path, opts) {
    saved.last = path; saved.range = null; save();
    openSource(pathToUrl(path), baseName(path), extOf(path), opts);
    if (!(opts && opts.restore)) backupMedia(path);
  }

  function loadFile(f) {
    if (f.path) { loadPath(f.path); return; }
    saved.last = ''; saved.range = null;
    openSource(URL.createObjectURL(f), f.name, extOf(f.name), { blob: true });
  }

  function openDialog() {
    if (!(window.cep && window.cep.fs)) { showEmpty('File dialog unavailable', 'Drop a file onto the panel instead.', true); return; }
    const r = window.cep.fs.showOpenDialogEx(false, false, 'Open image, GIF or video', '', ALL_EXT, '', 'Open');
    if (r && r.err === 0 && r.data && r.data.length) loadPath(r.data[0]);
  }

  /* ---------- video / gif controls ---------- */
  const playBtn = $('#playBtn'), seek = $('#seek'), timeEl = $('#time');
  const loopBtn = $('#loopBtn'), muteBtn = $('#muteBtn'), speedBtn = $('#speedBtn');
  let scrubbing = false;

  function showBar(kind) {
    const bar = $('#vbar');
    bar.hidden = false;
    bar.classList.toggle('gif', kind === 'gif');
    loopOn = true;
    setLoopUi(); setMuteUi(true); setSpeedUi(1);
  }
  function setLoopUi() {
    const t = 'Loop: ' + (loopOn ? 'on' : 'off');
    loopBtn.innerHTML = ICON_LOOP; loopBtn.setAttribute('aria-pressed', String(loopOn));
    loopBtn.setAttribute('aria-label', t); loopBtn.title = t;
  }
  function setMuteUi(muted) {
    const t = muted ? 'Unmute' : 'Mute';
    muteBtn.innerHTML = muted ? ICON_MUTED : ICON_SOUND; muteBtn.setAttribute('aria-pressed', String(muted));
    muteBtn.setAttribute('aria-label', t); muteBtn.title = t;
  }
  function setSpeedUi(r) {
    speedBtn.textContent = r + 'x';
    speedBtn.setAttribute('aria-label', 'Playback speed: ' + r + 'x');
  }
  function syncPlayIcon() {
    const playing = curKind === 'video' ? (vid && !vid.paused) : !frozen;
    playBtn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
    playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
  }
  const fmtTime = (s) => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
  const fmtPrecise = (s) => { s = Math.max(0, s || 0); const m = Math.floor(s / 60); const r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(1); };
  // the seek bar and the clock only cover the range that is shown
  function updateTime(v) {
    const len = Math.max(0.001, rEnd - rStart);
    const rel = clamp(v.currentTime - rStart, 0, len);
    seek.value = Math.round((rel / len) * 1000);
    seek.style.setProperty('--p', (seek.value / 10) + '%');
    timeEl.textContent = fmtTime(rel) + ' / ' + fmtTime(len);
  }
  function bindVideo(v) {
    v.addEventListener('timeupdate', () => {
      if (v !== vid) return;
      if (!trimOpen && !v.paused && v.currentTime >= rEnd - 0.02) checkEnd();
      if (!scrubbing) updateTime(v);
    });
    v.addEventListener('play', () => {
      if (v.currentTime < rStart - 0.05 || v.currentTime >= rEnd - 0.04) v.currentTime = rStart;
      syncPlayIcon(); schedule();
    });
    v.addEventListener('pause', () => { clearTimeout(trimTimer); syncPlayIcon(); });
    v.addEventListener('seeked', schedule);
    v.addEventListener('ratechange', schedule);
    v.addEventListener('ended', () => { if (v === vid) checkEnd(); });
    updateTime(v);
  }

  /* ---------- video duration: play only the chosen range ---------- */
  const tabVideo = $('#tabVideo'), trimEl = $('#trim'), trimLen = $('#trimLen'), vSummary = $('#vSummary');
  const trimRows = [];

  function schedule() {
    clearTimeout(trimTimer);
    if (!vid || vid.paused || trimOpen) return;
    const ms = Math.max(0, ((rEnd - vid.currentTime) / (vid.playbackRate || 1)) * 1000);
    trimTimer = setTimeout(checkEnd, ms);
  }
  function checkEnd() {
    if (!vid || trimOpen) return;
    if (vid.ended || vid.currentTime >= rEnd - 0.05) {
      if (loopOn) {
        vid.currentTime = rStart;
        if (vid.paused) vid.play().catch(() => {});
      } else {
        vid.pause();
        vid.currentTime = Math.min(rEnd, vDur);
      }
    }
    schedule();
  }

  function saveRange() {
    saved.range = saved.last ? { p: saved.last, s: rStart, e: rEnd } : null;
    save();
  }
  function syncTrim() {
    trimRows.forEach((r) => {
      const v = r.which === 'start' ? rStart : rEnd;
      r.inp.max = vDur; r.inp.value = v; r.out.textContent = fmtPrecise(v);
    });
    const len = rEnd - rStart;
    trimLen.textContent = fmtPrecise(len) + ' of ' + fmtPrecise(vDur);
    vSummary.textContent = 'Showing ' + fmtPrecise(rStart) + ' to ' + fmtPrecise(rEnd) + ' (' + len.toFixed(1) + ' s of ' + fmtPrecise(vDur) + ')';
    if (vid) updateTime(vid);
  }
  function trimInput(which, val) {
    if (!vid || !vDur) return;
    const min = Math.min(MIN_LEN, vDur);
    if (which === 'start') {
      rStart = clamp(val, 0, rEnd - min);
      vid.currentTime = rStart;                         // preview the first frame
    } else {
      rEnd = clamp(val, rStart + min, vDur);
      vid.currentTime = Math.max(rStart, rEnd - 0.05);  // preview the last frame
    }
    syncTrim(); saveRange();
  }
  function trimRow(label, which, host) {
    const row = document.createElement('div'); row.className = 'row';
    const lab = document.createElement('label'); lab.textContent = label;
    const inp = document.createElement('input');
    inp.type = 'range'; inp.min = 0; inp.max = 1; inp.step = 0.01; inp.value = 0;
    inp.setAttribute('aria-label', label + ' time');
    const out = document.createElement('output');
    row.appendChild(lab); row.appendChild(inp); row.appendChild(out); host.appendChild(row);
    // hold the slider: the video pauses on the frame being set and everything else fades
    inp.addEventListener('pointerdown', () => {
      row.classList.add('active'); app.classList.add('adjusting');
      if (vid) { resumeAfter = !vid.paused && !trimOpen; vid.pause(); }
    });
    inp.addEventListener('input', () => trimInput(which, parseFloat(inp.value)));
    trimRows.push({ which: which, inp: inp, out: out });
  }
  ['#trimRows', '#rows-video'].forEach((sel) => { trimRow('Start', 'start', $(sel)); trimRow('End', 'end', $(sel)); });

  function initTrim(dur, restore) {
    vDur = isFinite(dur) && dur > 0 ? dur : 0;
    rStart = 0; rEnd = vDur || 1e9;
    if (!vDur) { tabVideo.hidden = true; return; }
    const r = saved.range;
    if (restore && r && r.p === saved.last && typeof r.s === 'number' && typeof r.e === 'number') {
      const min = Math.min(MIN_LEN, vDur);
      rStart = clamp(r.s, 0, vDur - min);
      rEnd = clamp(r.e, rStart + min, vDur);
    }
    tabVideo.hidden = false;
    syncTrim();
  }
  function openTrim() {
    if (!vid || !vDur) return;
    trimOpen = true;
    clearTimeout(trimTimer);
    vid.pause(); vid.currentTime = rStart;
    app.classList.add('trimming'); trimEl.hidden = false;
    syncTrim();
    $('#trimOk').focus();
  }
  function closeTrim(play) {
    if (!trimOpen) return;
    trimOpen = false;
    app.classList.remove('trimming'); trimEl.hidden = true;
    if (vid) { vid.currentTime = rStart; if (play) vid.play().catch(() => {}); }
    syncPlayIcon();
  }
  const fullRange = () => { rStart = 0; rEnd = vDur; syncTrim(); saveRange(); schedule(); };
  $('#trimOk').addEventListener('click', () => closeTrim(true));
  $('#trimFull').addEventListener('click', () => { fullRange(); closeTrim(true); });
  $('#vFull').addEventListener('click', () => { if (vid) fullRange(); });
  $('#vSetStart').addEventListener('click', () => {
    if (!vid) return;
    rStart = clamp(vid.currentTime, 0, rEnd - Math.min(MIN_LEN, vDur));
    syncTrim(); saveRange();
  });
  $('#vSetEnd').addEventListener('click', () => {
    if (!vid) return;
    rEnd = clamp(vid.currentTime, rStart + Math.min(MIN_LEN, vDur), vDur);
    syncTrim(); saveRange(); schedule();
  });
  document.addEventListener('keydown', (e) => {
    if (trimOpen && (e.key === 'Escape' || e.key === 'Enter')) { e.preventDefault(); closeTrim(true); }
  });

  function gifFreeze() {
    if (frozen || !el || curKind !== 'gif' || el.tagName !== 'IMG') return;
    const cv = document.createElement('canvas');
    cv.width = el.naturalWidth || dw; cv.height = el.naturalHeight || dh;
    cv.getContext('2d').drawImage(el, 0, 0);
    el.removeAttribute('src');
    el.parentNode.removeChild(el);
    mount(cv, dw, dh);
    frozen = true;
  }
  function gifThaw() {
    if (!frozen) return;
    const w = dw, h = dh, token = loadToken;
    const im = new Image();
    im.decoding = 'async';
    im.addEventListener('load', () => {
      if (token !== loadToken || !frozen) return;
      if (el && el.parentNode) el.parentNode.removeChild(el);
      mount(im, w, h);
      frozen = false;
      syncPlayIcon();
    });
    im.src = curUrl;
  }

  playBtn.addEventListener('click', () => {
    if (curKind === 'video' && vid) { vid.paused ? vid.play().catch(() => {}) : vid.pause(); }
    else if (curKind === 'gif') { frozen ? gifThaw() : (gifFreeze(), syncPlayIcon()); }
  });
  seek.addEventListener('input', () => { seek.style.setProperty('--p', (seek.value / 10) + '%'); if (vid && vDur) { scrubbing = true; vid.currentTime = rStart + (seek.value / 1000) * (rEnd - rStart); } });
  seek.addEventListener('change', () => { scrubbing = false; });
  loopBtn.addEventListener('click', () => {
    if (!vid) return;
    loopOn = !loopOn;
    setLoopUi();
  });
  muteBtn.addEventListener('click', () => {
    if (!vid) return;
    vid.muted = !vid.muted;
    setMuteUi(vid.muted);
  });
  speedBtn.addEventListener('click', () => {
    if (!vid) return;
    const i = (SPEEDS.indexOf(vid.playbackRate) + 1) % SPEEDS.length;
    vid.playbackRate = SPEEDS[i];
    setSpeedUi(SPEEDS[i]);
  });

  /* pause everything when the panel is hidden */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (vid && !vid.paused) { vid.pause(); autoHold = true; }
      else if (curKind === 'gif' && !frozen) { gifFreeze(); autoHold = true; }
    } else if (autoHold) {
      autoHold = false;
      if (vid) vid.play().catch(() => {});
      else if (curKind === 'gif') gifThaw();
    }
  });

  /* ---------- stage interaction ---------- */
  stage.addEventListener('pointerdown', (e) => {
    if (locked || !el || (e.button !== 0 && e.button !== 1)) return;
    SMOOTH_KEYS.forEach((k) => { C[k] = S[k]; });
    drag = { x: e.clientX, y: e.clientY, px: S.posx, py: S.posy };
    stage.setPointerCapture(e.pointerId);
    stage.classList.add('grabbing');
    stage.focus({ preventScroll: true });
    touchHint();
    e.preventDefault();
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const pr = panRange(S.scale);
    S.posx = C.posx = clamp(drag.px + ((e.clientX - drag.x) / stageW) * 100, -pr.x, pr.x);
    S.posy = C.posy = clamp(drag.py + ((e.clientY - drag.y) / stageH) * 100, -pr.y, pr.y);
    syncSlider('posx'); syncSlider('posy');
    kick();
  });
  const endDrag = (e) => {
    if (!drag) return;
    drag = null;
    stage.classList.remove('grabbing');
    try { stage.releasePointerCapture(e.pointerId); } catch (err) { /* already released */ }
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('dblclick', () => { if (el && !locked) resetView(); });

  stage.addEventListener('wheel', (e) => {
    if (!el || locked) return;
    e.preventDefault();
    const r = stage.getBoundingClientRect();
    const px = e.clientX - r.left - r.width / 2;
    const py = e.clientY - r.top - r.height / 2;
    const v0 = S.scale;
    const zr = zoomRange();
    const v1 = clamp(v0 - e.deltaY * 0.04, zr.min, zr.max);
    const ratio = Math.pow(2, (v1 - v0) / ZOOM_DIV);
    const tx = px - (px - (S.posx / 100) * stageW) * ratio;
    const ty = py - (py - (S.posy / 100) * stageH) * ratio;
    S.scale = v1;
    S.posx = (tx / stageW) * 100;
    S.posy = (ty / stageH) * 100;
    applyLimits(true);                                  // pulls the position back inside what the new zoom allows
    ['scale', 'posx', 'posy'].forEach(syncSlider);
    kick();
  }, { passive: false });

  stage.addEventListener('keydown', (e) => {
    if (!el || locked) return;
    const step = e.shiftKey ? 5 : 1;
    let used = true;
    if (e.key === 'ArrowLeft') S.posx -= step;
    else if (e.key === 'ArrowRight') S.posx += step;
    else if (e.key === 'ArrowUp') S.posy -= step;
    else if (e.key === 'ArrowDown') S.posy += step;
    else if (e.key === '+' || e.key === '=') S.scale += 5;
    else if (e.key === '-') S.scale -= 5;
    else if (e.key === '0') { resetView(); e.preventDefault(); return; }
    else used = false;
    if (used) { e.preventDefault(); applyLimits(true); ['scale', 'posx', 'posy'].forEach(syncSlider); kick(); }
  });

  /* drag and drop files */
  ['dragover', 'drop'].forEach((t) => window.addEventListener(t, (e) => e.preventDefault()));
  // a file can be dropped anywhere on the panel
  document.addEventListener('dragover', () => stage.classList.add('drag'));
  document.addEventListener('dragleave', (e) => { if (!e.relatedTarget) stage.classList.remove('drag'); });
  document.addEventListener('drop', (e) => {
    stage.classList.remove('drag');
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) loadFile(f);
  });

  // click the empty viewer to open a file
  empty.addEventListener('click', openDialog);
  empty.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDialog(); } });

  /* ---------- toolbar, tabs, card ---------- */
  $('#openBtn').addEventListener('click', openDialog);
  $('#applyBtn').addEventListener('click', () => setLocked(!locked, true));
  $('#zFill').addEventListener('click', () => { if (el) zoomTo(Math.max(stageW / dw, stageH / dh) / fitScale()); });
  $('#z100').addEventListener('click', () => { if (el) zoomTo(1 / (window.devicePixelRatio || 1) / fitScale()); });

  function setBg(i) {
    bgIndex = i % BG_MODES.length;
    stage.setAttribute('data-bg', BG_MODES[bgIndex][0]);
    const b = $('#bgBtn');
    b.innerHTML = bgIcon(BG_MODES[bgIndex][0]);
    b.setAttribute('aria-label', 'Background: ' + BG_MODES[bgIndex][1]);
    b.title = 'Background: ' + BG_MODES[bgIndex][1] + '. Click to change.';
  }
  $('#bgBtn').addEventListener('click', () => { setBg(bgIndex + 1); save(); });

  function setTab(name) {
    if (name === 'video' && $('#tabVideo').hidden) name = 'view';
    closeDd(false);
    saved.tab = name;
    document.querySelectorAll('.tabs [data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
    ['view', 'color', 'video'].forEach((n) => { $('#pane-' + n).hidden = n !== name; });
    save();
  }
  document.querySelectorAll('.tabs [data-tab]').forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tab)));

  function setCollapsed(on) {
    $('#card').classList.toggle('collapsed', on);
    const b = $('#collapseBtn');
    b.setAttribute('aria-expanded', String(!on));
    b.setAttribute('aria-label', on ? 'Expand controls' : 'Collapse controls');
    save();
  }
  const toggleCard = () => setCollapsed(!$('#card').classList.contains('collapsed'));
  $('#collapseBtn').addEventListener('click', toggleCard);
  $('.foot').addEventListener('click', (e) => { if (!e.target.closest('button')) toggleCard(); });

  /* ---------- guides and compare ---------- */
  const guidesEl = $('#guides'), gBtn = $('#gBtn'), holdBtn = $('#holdOrig');
  guidesEl.querySelectorAll('path').forEach((p) => {   // a dark twin under each line keeps it visible on light pictures
    const shade = p.cloneNode(); shade.setAttribute('class', 'shade'); p.parentNode.insertBefore(shade, p);
  });
  const GUIDE_LABEL = { off: 'Off', thirds: 'Thirds', center: 'Center', grid: 'Grid' };
  function setGuides(i) {
    guideIdx = i % GUIDE_MODES.length;
    const m = GUIDE_MODES[guideIdx];
    guidesEl.dataset.mode = m;
    gBtn.textContent = 'Guides: ' + GUIDE_LABEL[m];
    gBtn.setAttribute('aria-pressed', String(m !== 'off'));
    save();
  }
  gBtn.addEventListener('click', () => setGuides(guideIdx + 1));

  function setCompare(on) {
    if (comparing === on) return;
    comparing = on;
    app.classList.toggle('comparing', on);
    applyFilter();
  }
  holdBtn.addEventListener('pointerdown', (e) => { if (e.button === 0) setCompare(true); });
  ['pointerup', 'pointercancel'].forEach((t) => document.addEventListener(t, () => setCompare(false), true));
  window.addEventListener('blur', () => setCompare(false));
  const typing = (t) => t && (t.tagName === 'INPUT' && t.type !== 'range' || t.tagName === 'TEXTAREA');
  document.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || typing(e.target) || trimOpen) return;
    const k = e.key.toLowerCase();
    if (k === 'o' && el) setCompare(true);
    else if (k === 'g') setGuides(guideIdx + 1);
  });
  document.addEventListener('keyup', (e) => { if (e.key.toLowerCase() === 'o') setCompare(false); });

  /* ---------- size tracking ---------- */
  function measure() {
    const r = stage.getBoundingClientRect();
    // Resize keeps the media looking the same: the zoom is kept relative to Fill (so "Fill" stays Fill and +100% stays +100%) and the
    // position stays the same share of the panel. The smoothed values jump straight to the new ones, so nothing lags behind the panel edge.
    // A locked (Apply) view follows the same rule: a resized panel must never show the background behind the media.
    const keep = !!el;
    const off = keep ? S.scale - DEFS.scale.def : 0;
    const was = keep ? [S.scale, S.posx, S.posy] : null;
    stageW = Math.max(1, r.width); stageH = Math.max(1, r.height);
    if (keep) { S.scale = zoomRange().min + off; }
    applyLimits(true);                       // a resized panel changes how much room the media has
    if (keep) { SMOOTH_KEYS.forEach((k) => { C[k] = S[k]; }); }
    render();
    if (keep && locked && (was[0] !== S.scale || was[1] !== S.posx || was[2] !== S.posy)) save();   // the locked view moved with the panel, so keep the new values
  }
  if (window.ResizeObserver) { new ResizeObserver(measure).observe(stage); } else { window.addEventListener('resize', measure); }

  /* ---------- init ---------- */
  buildRows();
  if (typeof saved.opacity === 'number') S.opacity = clamp(saved.opacity, 0, 100);
  if (saved.color) COLOR_KEYS.forEach((k) => { if (typeof saved.color[k] === 'number') S[k] = clamp(saved.color[k], DEFS[k].min, DEFS[k].max); });
  if (locked && saved.view) {
    ['scale', 'posx', 'posy'].forEach((k) => {
      // loose bounds only: the real limits depend on the media and the panel, and a locked view must come back exactly as it was
      if (typeof saved.view[k] === 'number') { S[k] = C[k] = k === 'scale' ? clamp(saved.view[k], -100, ZOOM_DIV * Math.log2(MAX_ZOOM)) : clamp(saved.view[k], -10000, 10000); }
    });
  }
  syncAll();
  renderPresets();
  setBg(bgIndex);
  setGuides(Math.max(0, GUIDE_MODES.indexOf(saved.guides)));
  setTab(saved.tab === 'color' ? 'color' : 'view');
  // viewer first: controls start folded for everyone, even if an older version saved them open
  if (!saved.v || saved.v < 2 || saved.collapsed) setCollapsed(true);
  setLocked(locked);
  measure();

  if (saved.last && window.cep && window.cep.fs) {
    try {
      const st = window.cep.fs.stat(saved.last);
      if (st && st.err === 0) loadPath(saved.last, { restore: true });
    } catch (e) { /* ignore */ }
  }
})();
