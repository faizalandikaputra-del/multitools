/* NeuCurve - nc-motion.js (v1)   MOTION PREVIEW: a small stage under the graph that shows how the curve MOVES.
   Replaces the live ball inside the graph (nc-ball.js, removed) and the old scrub strip under it.
   What you see:
   - A box plays the curve you are editing, looping (rest, run, rest). It reads the drawn path, so it follows every edit live:
     dragging a handle, switching Bezier / Elastic / Bounce / Wave / Steps / Custom, picking a preset.
   - What it animates: Move (default), Scale, Spin or Fade. The curve value 0 -> 1 is mapped to the property; overshoot goes past it.
   - Trail: echoes of the box a few frames back, and (Move only) a dot on the rail for each equal time step, so slow and fast parts
     of the ease can be read at a glance - dots bunch up where the motion is slow.
   - Play / Pause. Click or drag on the stage to scrub (pauses). The Preview button and its hotkey restart the run from the left.
   - Duration button cycles 0.5 / 0.8 / 1.1 / 1.6 / 2.4 s.
   Where it lives: INSIDE .preview-strip-container, so nc-flow.js / nc-view.js keep placing it exactly like the old strip. The strip's own
   children (track, ball) are hidden by nc-motion.css. In "Hide Preset Graphs" view the strip docks inside the graph box: there the panel
   shows only the stage (slim), click = Preview.
   Settings > Behavior > "Motion preview" (localStorage neucurve_motionPreview, default "1"; the old neucurve_liveBall is ignored, so a ball that was switched OFF in the past
   cannot keep the old strip alive).
   OFF = the panel is removed and the strip stays hidden (the old strip with its white ball is gone for good). Choices are stored in "neucurve_motion" = {prop, trail, dur}.
   Runs on requestAnimationFrame only while visible; never calls the host. Writes transform / opacity only. Plain ES5. */
(function () {
  "use strict";
  if (/[?&]ext=(settings|graph)/.test(location.search)) { return; }

  var NS = "http://www.w3.org/2000/svg", root = document.documentElement, KEY = "neucurve_motion";
  var HOLD0 = 350, HOLD1 = 520, RESET = 160, DURS = [500, 800, 1100, 1600, 2400], ECHOES = 5, ECHO_STEP = 46, TICKS = 9, BOX = 14;
  var PROPS = [["move", "Move"], ["scale", "Scale"], ["spin", "Spin"], ["fade", "Fade"]];
  var S = { prop: "move", trail: true, dur: 1100 };
  var panel = null, stage = null, prog_el = null, box = null, echoes = [], ticks = [], playBtn = null, durBtn = null, trailBtn = null, propBtns = {}, strip = null;
  var raf = 0, t0 = 0, paused = false, pausedT = 0, scrubP = -1, stageW = 0, shown = false, ro = null, roEl = null, frameN = 0;
  var xs = [], ys = [], curD = null, v0 = 0, vSpan = 1, colorAt = 0, lastColor = "", lastW = -1;
  var last = { box: "", boxO: "", e: [], eo: [], tick: "", pg: "" };

  function on() { try { return localStorage.getItem("neucurve_motionPreview") !== "0"; } catch (e) { return true; } }
  function still() { return root.getAttribute("data-reduce-motion") === "true"; }
  function load() {
    var o = null, i, ok;
    try { o = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { o = null; }
    if (o && typeof o === "object") {
      for (i = 0, ok = false; i < PROPS.length; i++) { if (PROPS[i][0] === o.prop) { ok = true; } }
      if (ok) { S.prop = o.prop; }
      if (typeof o.trail === "boolean") { S.trail = o.trail; }
      if (DURS.indexOf(o.dur) >= 0) { S.dur = o.dur; }
    }
  }
  function store() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }

  /* ---------- reading the curve (same samplers as before: absolute M / L / C are evaluated directly, anything else by length) ---------- */
  function mainPath(svg) {
    var kids = svg.children, i, k;
    for (i = 0; i < kids.length; i++) {
      k = kids[i];
      if (k.tagName && k.tagName.toLowerCase() === "path" && k.getAttribute("stroke-width") === "2.5" && k.getAttribute("fill") === "none") { return k; }
    }
    return null;
  }
  function sampleCubicPath(d) {
    var re = /([MLCZ])|(-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)|([A-Za-z])/g, m, cmd = "", nums = [], out = [], cx = 0, cy = 0, bad = false;
    function flush() {
      var i, k, n, t, u, x, y, x0, y0, x1, y1, x2, y2, x3, y3, ch;
      if (cmd === "M" || cmd === "L") {
        for (i = 0; i + 1 < nums.length; i += 2) { cx = nums[i]; cy = nums[i + 1]; out.push([cx, cy]); }
      } else if (cmd === "C") {
        for (i = 0; i + 5 < nums.length; i += 6) {
          x0 = cx; y0 = cy; x1 = nums[i]; y1 = nums[i + 1]; x2 = nums[i + 2]; y2 = nums[i + 3]; x3 = nums[i + 4]; y3 = nums[i + 5];
          ch = Math.abs(x1 - x0) + Math.abs(y1 - y0) + Math.abs(x2 - x1) + Math.abs(y2 - y1) + Math.abs(x3 - x2) + Math.abs(y3 - y2);
          n = Math.max(12, Math.min(96, Math.ceil(ch / 3)));
          for (k = 1; k <= n; k++) {
            t = k / n; u = 1 - t;
            x = u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3;
            y = u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3;
            out.push([x, y]);
          }
          cx = x3; cy = y3;
        }
      }
      nums = [];
    }
    while ((m = re.exec(d)) !== null) {
      if (m[3]) { bad = true; break; }
      if (m[1]) { flush(); cmd = m[1]; if (cmd === "Z") { cmd = ""; } }
      else { nums.push(parseFloat(m[2])); }
    }
    if (bad) { return null; }
    flush();
    return out.length > 1 ? out : null;
  }
  function parse(d, path) {
    var i, n, len, q, fast, ymin, ymax, flat;
    xs = []; ys = [];
    if (!d) { return; }
    fast = !/[^MLmlz\d\s,.eE+-]/.test(d) ? null : sampleCubicPath(d);
    if (fast) { for (i = 0; i < fast.length; i++) { xs.push(fast[i][0]); ys.push(fast[i][1]); } }
    else if (!/[^MLmlz\d\s,.eE+-]/.test(d)) {
      n = d.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) || [];
      for (i = 0; i + 1 < n.length; i += 2) { xs.push(parseFloat(n[i])); ys.push(parseFloat(n[i + 1])); }
    } else {
      try {
        len = path.getTotalLength();
        for (i = 0; i <= 160; i++) { q = path.getPointAtLength(len * i / 160); xs.push(q.x); ys.push(q.y); }
      } catch (e) { xs = []; ys = []; }
    }
    for (i = 1; i < xs.length; i++) { if (xs[i] < xs[i - 1]) { xs[i] = xs[i - 1]; } }   /* the search below needs x to never go back */
    if (ys.length > 1) {
      /* value 0 = where the curve starts, value 1 = where it ends (screen y grows downward). A curve that starts and ends on the same
         line (Speed graph bell, Wave) falls back to its own height so it still moves. */
      v0 = ys[0]; vSpan = ys[0] - ys[ys.length - 1];
      for (i = 0, ymin = ymax = ys[0]; i < ys.length; i++) { if (ys[i] < ymin) { ymin = ys[i]; } if (ys[i] > ymax) { ymax = ys[i]; } }
      flat = Math.abs(vSpan) < Math.max(0.5, (ymax - ymin) * 0.02);
      if (flat) { vSpan = (ymax - ymin) > 0.5 ? (ymax - ymin) : 1; }
    }
  }
  /* curve value at progress p (0..1 of its x range): 0 at the start value, 1 at the end value, beyond that = overshoot */
  function val(p) {
    var n = xs.length, x, lo = 0, hi, mid, a, b, f, y;
    if (n < 2) { return p; }
    if (p < 0) { p = 0; } else if (p > 1) { p = 1; }
    x = xs[0] + (xs[n - 1] - xs[0]) * p;
    hi = n - 1;
    while (hi - lo > 1) { mid = (lo + hi) >> 1; if (xs[mid] <= x) { lo = mid; } else { hi = mid; } }
    a = xs[lo]; b = xs[hi]; f = b > a ? (x - a) / (b - a) : 0;
    y = ys[lo] + (ys[hi] - ys[lo]) * f;
    return (v0 - y) / vSpan;
  }

  /* ---------- value -> look of the box ---------- */
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function look(v, prop) {
    var w = Math.max(0, stageW - BOX), x, s, r;
    if (prop === "scale") { s = clamp(0.3 + 0.7 * v, 0.04, 1.9); return { t: "translate(" + (w / 2).toFixed(2) + "px,0) scale(" + s.toFixed(3) + ")", o: 1 }; }
    if (prop === "spin") { r = clamp(v, -1.5, 2.5) * 180; return { t: "translate(" + (w / 2).toFixed(2) + "px,0) rotate(" + r.toFixed(2) + "deg)", o: 1 }; }
    if (prop === "fade") { return { t: "translate(" + (w / 2).toFixed(2) + "px,0)", o: clamp(v, 0.06, 1) }; }
    x = w * (0.1 + 0.8 * clamp(v, -0.4, 1.4));   /* 10 % rest on each side so overshoot stays inside the stage */
    return { t: "translate(" + x.toFixed(2) + "px,0)", o: 1 };
  }
  function prog(t, run) { return t < HOLD0 ? 0 : (t < HOLD0 + run ? (t - HOLD0) / run : 1); }
  function fadeAt(t, cycle) { return t < 90 ? 0.35 + 0.65 * (t / 90) : (t > cycle - RESET ? Math.max(0, (cycle - t) / RESET) : 1); }

  /* ---------- DOM ---------- */
  function mk(tag, cls, ns) { var e = ns ? document.createElementNS(NS, tag) : document.createElement(tag); if (cls) { e.setAttribute("class", cls); } return e; }
  function svgIcon(inner) {
    var s = mk("svg", "", true);
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", "14"); s.setAttribute("height", "14"); s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "1.9"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true");
    s.innerHTML = inner;
    return s;
  }
  var ICON = {
    play: '<path d="M8 5.2c0-.8.9-1.3 1.6-.8l9.2 6.1c.6.4.6 1.2 0 1.6l-9.2 6.1c-.7.5-1.6 0-1.6-.8Z" fill="currentColor" stroke="none"/>',
    pause: '<rect x="6.5" y="5" width="3.8" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.7" y="5" width="3.8" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
    move: '<path d="M4 12h13"/><path d="M13 7l5 5-5 5"/><path d="M20.5 6v12" opacity=".5"/>',
    scale: '<rect x="8" y="8" width="8" height="8" rx="1.6"/><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" opacity=".6"/>',
    spin: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20.5 4v4.5H16"/>',
    fade: '<path d="M12 3.5c3.6 4.2 6 7 6 10.2a6 6 0 0 1-12 0c0-3.2 2.4-6 6-10.2Z"/><path d="M12 3.5v16.2" opacity=".45"/>',
    trail: '<circle cx="18" cy="12" r="2.6" fill="currentColor" stroke="none"/><circle cx="11.5" cy="12" r="2.1" opacity=".6"/><circle cx="6" cy="12" r="1.5" opacity=".35"/>'
  };
  function btn(cls, title, icon) {
    var b = mk("button", cls); b.type = "button"; b.title = title; b.setAttribute("aria-label", title);
    if (icon) { b.appendChild(svgIcon(icon)); }
    return b;
  }
  function build() {
    var i, grp, p, b, ctl, rail;
    panel = mk("div", "nc-motion");
    playBtn = btn("nc-mo-btn nc-mo-play", "Pause", ICON.pause);
    stage = mk("div", "nc-mo-stage"); stage.tabIndex = 0; stage.setAttribute("role", "slider"); stage.setAttribute("aria-label", "Motion preview. Drag to scrub the curve."); stage.setAttribute("aria-valuemin", "0"); stage.setAttribute("aria-valuemax", "100");
    rail = mk("div", "nc-mo-rail"); stage.appendChild(rail);
    prog_el = mk("i", "nc-mo-prog"); stage.appendChild(prog_el);
    for (i = 0; i < TICKS; i++) { b = mk("i", "nc-mo-tick"); ticks.push(b); stage.appendChild(b); }
    for (i = ECHOES - 1; i >= 0; i--) { b = mk("i", "nc-mo-echo"); echoes[i] = b; stage.appendChild(b); }
    box = mk("i", "nc-mo-box"); stage.appendChild(box);
    ctl = mk("div", "nc-mo-ctl");
    grp = mk("div", "nc-mo-props"); grp.setAttribute("role", "group"); grp.setAttribute("aria-label", "What the preview animates");
    for (i = 0; i < PROPS.length; i++) {
      p = PROPS[i]; b = btn("nc-mo-btn nc-mo-prop", p[1], ICON[p[0]]); b.setAttribute("data-prop", p[0]); propBtns[p[0]] = b; grp.appendChild(b);
    }
    trailBtn = btn("nc-mo-btn nc-mo-trail", "Trail", ICON.trail);
    durBtn = btn("nc-mo-btn nc-mo-dur", "Duration. Click to change.", null);
    ctl.appendChild(grp); ctl.appendChild(trailBtn); ctl.appendChild(durBtn);
    panel.appendChild(playBtn); panel.appendChild(stage); panel.appendChild(ctl);
    wire(grp);
    paintControls();
  }
  function paintControls() {
    var k, a;
    for (k in propBtns) { if (propBtns.hasOwnProperty(k)) { a = k === S.prop; propBtns[k].classList.toggle("is-on", a); propBtns[k].setAttribute("aria-pressed", a ? "true" : "false"); } }
    trailBtn.classList.toggle("is-on", S.trail); trailBtn.setAttribute("aria-pressed", S.trail ? "true" : "false");
    durBtn.textContent = (S.dur / 1000).toFixed(1) + "s";
    paintPlay();
    panel.setAttribute("data-prop", S.prop);
    panel.classList.toggle("has-trail", S.trail);
  }
  function paintPlay() {
    var want = paused ? "play" : "pause", lbl = paused ? "Play" : "Pause";
    if (playBtn.getAttribute("data-s") !== want) {
      playBtn.setAttribute("data-s", want);
      playBtn.innerHTML = ""; playBtn.appendChild(svgIcon(ICON[want]));
      playBtn.title = lbl; playBtn.setAttribute("aria-label", lbl);
    }
  }
  function restart() { t0 = performance.now(); paused = false; scrubP = -1; paintPlay(); }
  function wire(grp) {
    playBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (paused) { t0 = performance.now() - (scrubP >= 0 ? HOLD0 + scrubP * S.dur : pausedT); paused = false; scrubP = -1; }
      else { pausedT = (performance.now() - t0) % (HOLD0 + S.dur + HOLD1 + RESET); paused = true; }
      paintPlay();
    });
    grp.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest(".nc-mo-prop") : null;
      if (!b) { return; }
      e.stopPropagation(); S.prop = b.getAttribute("data-prop"); store(); paintControls(); resetLast();
    });
    trailBtn.addEventListener("click", function (e) { e.stopPropagation(); S.trail = !S.trail; store(); paintControls(); resetLast(); });
    durBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var i = DURS.indexOf(S.dur); S.dur = DURS[(i + 1) % DURS.length]; store(); durBtn.textContent = (S.dur / 1000).toFixed(1) + "s";
      if (!paused) { t0 = performance.now(); }
    });
    /* scrub: press and drag on the stage; the preview stays where it was left until Play */
    var dragging = false;
    function at(e) {
      var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / Math.max(1, r.width);
      scrubP = clamp((x - 0.1) / 0.8, 0, 1); paused = true; paintPlay();
    }
    stage.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) { return; }
      if (panel.classList.contains("is-slim")) { return; }
      dragging = true; try { stage.setPointerCapture(e.pointerId); } catch (x) { } at(e); e.preventDefault();
    });
    stage.addEventListener("pointermove", function (e) { if (dragging) { at(e); } });
    function end(e) { dragging = false; try { stage.releasePointerCapture(e.pointerId); } catch (x) { } }
    stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end);
    stage.addEventListener("click", function () { if (panel.classList.contains("is-slim")) { var b = document.querySelector('[title="Preview"]'); if (b) { b.click(); } else { restart(); } } });
    stage.addEventListener("keydown", function (e) {
      var k = e.key;
      if (k === " " || k === "Enter") { e.preventDefault(); playBtn.click(); }
      else if (k === "ArrowLeft" || k === "ArrowRight") {
        e.preventDefault(); scrubP = clamp((scrubP < 0 ? 0 : scrubP) + (k === "ArrowRight" ? 0.05 : -0.05), 0, 1); paused = true; paintPlay();
      }
    });
  }
  function resetLast() { last = { box: "", boxO: "", e: [], eo: [], tick: "", pg: "" }; }

  /* ---------- placement: inside the strip, wherever nc-flow.js / nc-view.js put it ---------- */
  function attach() {
    var s = document.querySelector(".preview-strip-container");
    if (!s) { return false; }
    if (!panel) { build(); }
    if (panel.parentNode !== s) { s.appendChild(panel); }
    strip = s;
    var slim = !!(s.parentNode && s.parentNode.classList && s.parentNode.classList.contains("canvas-area"));
    if (panel.classList.contains("is-slim") !== slim) { panel.classList.toggle("is-slim", slim); }
    if (!root.classList.contains("nc-motion-on")) { root.classList.add("nc-motion-on"); }
    watch(stage);
    return true;
  }
  function watch(el) {
    if (roEl === el) { return; }
    roEl = el;
    if (ro) { try { ro.disconnect(); } catch (e) { } ro = null; }
    measure();
    if (window.ResizeObserver) {
      try { ro = new ResizeObserver(function () { measure(); }); ro.observe(el); } catch (e) { ro = null; }
    }
  }
  function measure() {
    var w = roEl ? roEl.clientWidth : 0;
    shown = w > 0; stageW = w;
  }
  function detach() {
    if (panel && panel.parentNode) { panel.parentNode.removeChild(panel); }
    root.classList.remove("nc-motion-on");
    roEl = null; if (ro) { try { ro.disconnect(); } catch (e) { } ro = null; }
    shown = false;
  }

  /* ---------- the loop ---------- */
  function paintColor(path, now) {
    var c;
    if (now - colorAt < 1500 && lastColor) { return; }
    colorAt = now;
    try { c = getComputedStyle(path).stroke; } catch (e) { c = ""; }
    if (c && c !== "none" && c !== lastColor) { lastColor = c; panel.style.setProperty("--nc-mo-c", c); }
  }
  function setT(el, key, idx, tr, o) {
    if (idx === null) {
      if (last[key] !== tr) { last[key] = tr; el.style.transform = tr; }
      if (last.boxO !== String(o)) { last.boxO = String(o); el.style.opacity = o; }
      return;
    }
    if (last.e[idx] !== tr) { last.e[idx] = tr; el.style.transform = tr; }
    if (last.eo[idx] !== String(o)) { last.eo[idx] = String(o); el.style.opacity = o; }
  }
  function layoutTicks() {
    var i, w = Math.max(0, stageW - BOX), key, v, x;
    key = (S.prop === "move" && S.trail ? "m" : "x") + "|" + Math.round(stageW) + "|" + curD;
    if (last.tick === key) { return; }
    last.tick = key;
    for (i = 0; i < ticks.length; i++) {
      if (S.prop === "move" && S.trail) {
        v = val(i / (ticks.length - 1)); x = w * (0.1 + 0.8 * clamp(v, -0.4, 1.4)) + BOX / 2 - 1.5;
        ticks[i].style.transform = "translate(" + x.toFixed(2) + "px,0)"; ticks[i].style.opacity = "1";
      } else { ticks[i].style.opacity = "0"; }
    }
  }
  function frame(now) {
    raf = 0;
    try { draw(now); } catch (err) {
      try { root.setAttribute("data-nc-motion-err", String(err && err.message || err).slice(0, 120)); } catch (e2) { }
      if (on()) { raf = requestAnimationFrame(frame); }
    }
  }
  function draw(now) {
    var svg, path, d, run, cycle, t, p, o, L, i, tt, pe, le, a11y;
    if (!on()) { detach(); return; }
    if (!panel || !panel.parentNode || frameN % 15 === 0) { if (!attach()) { frameN++; raf = requestAnimationFrame(frame); return; } }
    if (document.hidden || !shown) { raf = requestAnimationFrame(frame); frameN++; if (frameN % 20 === 0) { measure(); } return; }
    /* nothing is written while the graph is dragged or morphing: the curve is not stable then and the frame budget belongs to the graph */
    if (root.classList.contains("nc-graph-drag") || (window.__ncMorphUntil || 0) > Date.now()) { raf = requestAnimationFrame(frame); return; }
    svg = document.querySelector("svg.curve-svg"); path = svg && mainPath(svg);
    if (path) {
      d = path.getAttribute("d");
      if (d !== curD) { curD = d; parse(d || "", path); }
      paintColor(path, now);
    }
    run = S.dur; cycle = HOLD0 + run + HOLD1 + RESET;
    if (scrubP >= 0) { p = scrubP; o = 1; t = HOLD0 + p * run; }
    else if (paused) { t = pausedT; p = prog(t, run); o = 1; }
    else if (still()) { t = HOLD0 + run + 1; p = 1; o = 1; }
    else { t = (now - t0) % cycle; p = prog(t, run); o = fadeAt(t, cycle); }
    L = look(val(p), S.prop);
    setT(box, "box", null, L.t, (L.o * o).toFixed(3));
    for (i = 0; i < ECHOES; i++) {
      if (S.trail && !paused && !still() && scrubP < 0) {
        tt = t - (i + 1) * ECHO_STEP; pe = look(val(prog(tt, run)), S.prop);
        le = (0.34 * (1 - i / ECHOES) * pe.o * o * (tt > 0 ? 1 : 0)).toFixed(3);
        setT(echoes[i], "e", i, pe.t, le);
      } else { setT(echoes[i], "e", i, L.t, "0"); }
    }
    layoutTicks();
    pe = "scaleX(" + clamp(p, 0, 1).toFixed(4) + ")";
    if (last.pg !== pe) { last.pg = pe; prog_el.style.transform = pe; }
    a11y = String(Math.round(clamp(p, 0, 1) * 100));
    if (stage.getAttribute("aria-valuenow") !== a11y && frameN % 6 === 0) { stage.setAttribute("aria-valuenow", a11y); }
    frameN++;
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf) { if (!t0) { t0 = performance.now(); } raf = requestAnimationFrame(frame); } }
  var wasOn = null;
  function refresh() {
    var now = on();
    root.classList.toggle("nc-motion-off", !now);
    if (now) { start(); }
    else { if (raf) { cancelAnimationFrame(raf); raf = 0; } detach(); }
    if (wasOn !== null && wasOn !== now) {   /* the strip changes height: the bundle re-measures the graph on resize */
      setTimeout(function () { try { window.dispatchEvent(new Event("resize")); } catch (e) { } }, 30);
    }
    wasOn = now;
  }

  /* Preview (play) button and its hotkey: run again from the left */
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest('[title="Preview"],[data-ncp="Preview"]');
    if (b && panel) { restart(); }
  }, true);
  window.addEventListener("storage", function (e) { if (!e.key || e.key === "neucurve_motionPreview" || e.key === KEY) { if (e.key === KEY) { load(); if (panel) { paintControls(); resetLast(); } } refresh(); } });
  try {
    if (window.CSInterface) {
      new window.CSInterface().addEventListener("com.neucurve.sync", function (ev) {
        try {
          var d = ev && ev.data; if (typeof d === "string") { d = JSON.parse(d); }
          if (d && d.key === "motionPreview") { localStorage.setItem("neucurve_motionPreview", String(d.val)); refresh(); }
        } catch (e) { }
      });
    }
  } catch (e) { }

  load();
  refresh();
})();
