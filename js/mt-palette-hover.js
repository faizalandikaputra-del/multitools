/* Color Palette chips (css/mt-palette-ui.css). Layout only: no host calls, no timers.
   1) fit(): sizes the square chips of each strip from the strip width (ResizeObserver), so a row is filled and centered.
   2) hover: ONE chip per strip is widened (.cp-wide: menu-open wins over hover, hover over keyboard focus); chips before it in the same row get
      .cp-shift-l, chips after it get .cp-shift-r. Two wide chips at once (e.g. a menu-open chip and a hovered chip) overflowed the row and re-wrapped it.
   3) while the panel is being resized the strip is held (.cp-fitting: no transitions, no wide chip) and settles once the size stops changing. */
(function () {
  "use strict";
  var SEL = ".cp-chip, .cp-chip-ghost, .cp-add-chip";
  var GAP = 4, MIN_W = 32, FIX_MIN = 16;
  var SZ = { s: { want: 36, max: 40 }, m: { want: 44, max: 48 }, l: { want: 60, max: 72 } };   /* Auto columns: resting chip size by the Grid "Size" option */
  var FIX_MAX = { s: 44, m: 64, l: 110 };                                                     /* fixed columns: the chips fill the row up to this size */
  function up(el, cls) {
    while (el && el !== document) {
      if (el.classList && el.classList.contains(cls)) return el;
      el = el.parentNode;
    }
    return null;
  }
  /* ---------- 1) fit ---------- */
  var ro = window.ResizeObserver ? new ResizeObserver(function () { schedule(); }) : null;
  var watched = [];
  var pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    (window.requestAnimationFrame || setTimeout)(function () { pending = false; fitAll(); });
  }
  function fit(strip) {
    var W = strip.clientWidth, count = strip.querySelectorAll(SEL).length;
    if (!W || !count) return;
    /* Grid options (js/mt-palette-grid.js): data-cp-cols (0 = Auto), data-cp-size, data-cp-gap on .cp-root */
    var root = up(strip, "cp-root"), cols = root ? parseInt(root.getAttribute("data-cp-cols"), 10) || 0 : 0;
    var size = root && SZ[root.getAttribute("data-cp-size")] ? root.getAttribute("data-cp-size") : "m";
    var gap = root ? parseInt(root.getAttribute("data-cp-gap-px"), 10) || GAP : GAP;
    var sig = cols + "|" + size + "|" + gap;
    var moved = strip.__cpW !== W || strip.__cpSig !== sig;           /* the strip width or the options changed: rows re-wrap even when the chip size stays */
    strip.__cpW = W; strip.__cpSig = sig;
    var k = strip.classList.contains("cp-strip-lab") ? 1.4 : 0.9;     /* hover growth as a share of the chip width */
    var best = null, n, w, score, even, maxW = SZ[size].max, wantW = SZ[size].want;
    if (cols > 0) {
      for (n = Math.min(cols, count); n >= 1; n--) {
        w = (W - gap * n) / (n + k);
        if (w >= FIX_MIN || n === 1) break;
      }
      best = { w: Math.min(Math.max(w, 8), FIX_MAX[size]) };
    } else {
      for (n = Math.min(count, 12); n >= 1; n--) {
        w = (W - gap * n) / (n + k);
        if (w < MIN_W) continue;
        if (w > maxW) w = maxW;
        even = count % n === 0 ? 0 : 1000;                              /* prefer rows that fill evenly */
        score = even + Math.abs(w - wantW);
        if (!best || score < best.score) best = { score: score, w: w };
      }
      if (!best) best = { w: Math.max(16, (W - gap * 2) / (2 + k)) };   /* very narrow: 2 per row */
    }
    var w1 = Math.floor(best.w * 10) / 10, wh = Math.round((w1 * (1 + k)) * 10) / 10;
    var a = w1 + "px", b = wh + "px";
    /* A new resting size must apply at once. The chips' width / margin transition is for the hover only: if it also ran here, the chips
       would still be wide for 0.34 s after a resize and the row would wrap into 2 or 3 rows for a moment, then jump back to 1 row. */
    if (moved || strip.style.getPropertyValue("--cp-w") !== a || strip.style.getPropertyValue("--cp-wh") !== b) {
      strip.classList.add("cp-fitting");
      clear(strip);
      strip.style.setProperty("--cp-w", a);
      strip.style.setProperty("--cp-wh", b);
      unfreeze(strip);
    }
  }
  function unfreeze(strip) {
    /* Debounced release: keep the strip held while resize events keep changing the size, then settle once (layout only, no host call). */
    if (strip.__cpHold) clearTimeout(strip.__cpHold);
    strip.__cpHold = setTimeout(function () {
      strip.__cpHold = 0;
      strip.classList.remove("cp-fitting");
      settle(strip);
    }, 140);
  }
  function fitAll() {
    var all = document.querySelectorAll(".cp-strip"), i;
    for (i = 0; i < all.length; i++) {
      if (ro && watched.indexOf(all[i]) < 0) { watched.push(all[i]); ro.observe(all[i]); }
      fit(all[i]);
    }
    watched = watched.filter(function (el) { return document.documentElement.contains(el); });
  }
  function hasStrip(nodes) {
    var i, n;
    for (i = 0; nodes && i < nodes.length; i++) {
      n = nodes[i];
      if (n.nodeType !== 1) continue;
      if ((n.classList && (n.classList.contains("cp-root") || n.classList.contains("cp-strip"))) || (n.querySelector && n.querySelector(".cp-strip"))) return true;
    }
    return false;
  }
  /* ---------- 2) hover shift ---------- */
  /* Touch a class only when it changes: add/remove on an unchanged token still queues a mutation record, which would loop the observer. */
  function mark(el, cls, on) {
    if (el.classList.contains(cls) !== on) el.classList[on ? "add" : "remove"](cls);
  }
  function clear(strip) {
    var k = strip.querySelectorAll(".cp-wide, .cp-shift-l, .cp-shift-r"), i;
    for (i = 0; i < k.length; i++) { mark(k[i], "cp-wide", false); mark(k[i], "cp-shift-l", false); mark(k[i], "cp-shift-r", false); }
  }
  function apply(strip, chip) {
    var all = strip.querySelectorAll(SEL), top = chip.offsetTop, after = false, i, same;
    for (i = 0; i < all.length; i++) {
      mark(all[i], "cp-wide", all[i] === chip);
      if (all[i] === chip) { after = true; mark(all[i], "cp-shift-l", false); mark(all[i], "cp-shift-r", false); continue; }
      same = all[i].offsetTop === top;
      mark(all[i], "cp-shift-r", after && same);
      mark(all[i], "cp-shift-l", !after && same);
    }
  }
  function focused(strip) {
    var a = document.activeElement;
    if (!a || !a.classList || !a.classList.contains("cp-chip") || up(a, "cp-strip") !== strip) return null;
    try { return a.matches(":focus-visible") ? a : null; } catch (err) { return null; }
  }
  function settle(strip) {
    if (strip.classList.contains("cp-fitting")) return;              /* held while the size is changing; released by unfreeze() */
    var on = strip.querySelector(".cp-chip.is-menu-open") || strip.querySelector(".cp-chip:hover") || focused(strip);
    if (on) apply(strip, on); else clear(strip);
  }
  function enter(e) {
    var c = up(e.target, "cp-chip"), s = c && up(c, "cp-strip");
    if (s && !s.classList.contains("cp-fitting")) apply(s, s.querySelector(".cp-chip.is-menu-open") || c);
  }
  function leave(e) {
    var c = up(e.target, "cp-chip"), s = c && up(c, "cp-strip");
    if (!s) return;
    var to = e.relatedTarget && up(e.relatedTarget, "cp-chip");
    if (to && up(to, "cp-strip") === s) return;
    settle(s);
  }
  document.addEventListener("mouseover", enter, true);
  document.addEventListener("focusin", enter, true);
  document.addEventListener("mouseout", leave, true);
  document.addEventListener("focusout", leave, true);
  window.addEventListener("resize", schedule);
  if (window.MutationObserver) {
    new MutationObserver(function (list) {
      var rebuilt = false, i, t, s;
      for (i = 0; i < list.length; i++) {
        t = list[i].target;
        if (list[i].type === "childList") {
          if (up(t, "cp-root") || hasStrip(list[i].addedNodes)) rebuilt = true;   /* a tab opening adds the whole .cp-root to the panel (target is not inside .cp-root) */
          continue;
        }
        s = t.classList && t.classList.contains("cp-chip") && up(t, "cp-strip");
        if (s) settle(s);
      }
      if (rebuilt) schedule();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"], childList: true, subtree: true });
  }
  schedule();
})();
