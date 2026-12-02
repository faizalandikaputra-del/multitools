/* Color Palette tab: "Grid" options (columns, box size, shape, gap). Layout and local storage only: no host calls.
   - Adds a slim "Grid" bar under the source switch (Curated / Saved / Image / Labels) that opens a small options panel.
   - Sets data-cp-cols / data-cp-size / data-cp-shape / data-cp-gap (+ data-cp-gap-px) on .cp-root; css/mt-palette-grid.css and
     js/mt-palette-hover.js (chip size per row) read them.
   - Fixed columns: the chips of every list are re-grouped into rows of N (Auto goes back to the original rows). Saved in localStorage "mtx.cpGrid". */
(function () {
  "use strict";
  var KEY = "mtx.cpGrid";
  var COLS = [0, 3, 4, 5, 6, 8];
  var SIZES = [["s", "S"], ["m", "M"], ["l", "L"]];
  var SHAPES = [["square", "Square"], ["round", "Round"], ["circle", "Circle"]];
  var GAPS = [["tight", "Tight"], ["normal", "Normal"], ["loose", "Loose"]];
  var GAP_PX = { tight: 2, normal: 4, loose: 8 };
  var DEF = { cols: 0, size: "m", shape: "round", gap: "normal" };
  var cfg = load();
  var busy = false, pending = false;

  function has(list, v) { var i; for (i = 0; i < list.length; i++) { if ((list[i] instanceof Array ? list[i][0] : list[i]) === v) return true; } return false; }
  function load() {
    var o = {}, r = null, k;
    try { r = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { r = null; }
    for (k in DEF) { o[k] = DEF[k]; }
    if (r && typeof r === "object") {
      if (has(COLS, r.cols)) o.cols = r.cols;
      if (has(SIZES, r.size)) o.size = r.size;
      if (has(SHAPES, r.shape)) o.shape = r.shape;
      if (has(GAPS, r.gap)) o.gap = r.gap;
    }
    return o;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { } }
  function set(el, name, val) { if (el.getAttribute(name) !== String(val)) el.setAttribute(name, String(val)); }

  function applyRoot(root) {
    set(root, "data-cp-cols", cfg.cols);
    set(root, "data-cp-size", cfg.size);
    set(root, "data-cp-shape", cfg.shape);
    set(root, "data-cp-gap", cfg.gap);
    set(root, "data-cp-gap-px", GAP_PX[cfg.gap]);
  }

  /* ---------- re-group the chips of a list into rows of N ---------- */
  function regroup(parent) {
    var strips = [], kids = parent.children, i, j, chips = [], want = String(cfg.cols), tagged = true, fresh = true, g;
    for (i = 0; i < kids.length; i++) { if (kids[i].classList && kids[i].classList.contains("cp-strip")) strips.push(kids[i]); }
    if (!strips.length) return;
    for (i = 0; i < strips.length; i++) {
      g = strips[i].getAttribute("data-gper");
      if (g !== want) tagged = false;
      if (g !== null) fresh = false;
    }
    if (tagged) return;
    if (cfg.cols === 0 && fresh) return;                              /* rows as built by the tab: nothing to do */
    for (i = 0; i < strips.length; i++) {
      for (j = 0; j < strips[i].children.length; j++) {
        if (!strips[i].children[j].classList.contains("cp-chip-ghost")) chips.push(strips[i].children[j]);
      }
    }
    var lab = strips[0].classList.contains("cp-strip-lab"), inCur = parent.classList.contains("cp-pal");
    var per = cfg.cols > 0 ? cfg.cols : (inCur ? 0 : (lab ? 4 : 6));  /* the tab's own row sizes: Curated one row per palette, Labels 4, Saved and Image 6 */
    var pad = cfg.cols > 0 ? true : (!inCur && !lab);
    var anchor = strips[strips.length - 1].nextSibling, cls = strips[0].className.replace(/\s*cp-fitting/g, "");
    var step = per || chips.length || 1, st, ghost, end;
    for (i = 0; i < strips.length; i++) parent.removeChild(strips[i]);
    for (i = 0; i < chips.length; i += step) {
      st = document.createElement("div");
      st.className = cls;
      st.setAttribute("data-gper", want);
      end = Math.min(chips.length, i + step);
      for (j = i; j < end; j++) st.appendChild(chips[j]);
      if (pad && per) {
        for (j = end - i; j < per; j++) {
          ghost = document.createElement("span");
          ghost.className = "cp-chip-ghost";
          ghost.setAttribute("aria-hidden", "true");
          st.appendChild(ghost);
        }
      }
      parent.insertBefore(st, anchor);
    }
  }
  function regroupAll(root) {
    var all = root.querySelectorAll(".cp-strip"), parents = [], i, p;
    for (i = 0; i < all.length; i++) { p = all[i].parentNode; if (p && parents.indexOf(p) < 0) parents.push(p); }
    for (i = 0; i < parents.length; i++) regroup(parents[i]);
  }

  /* ---------- the Grid bar ---------- */
  var ICON_GRID = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>';
  var ICON_CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  function seg(key, label, list, isCols) {
    var out = '<div class="cp-gridrow" data-row="' + key + '"><span class="cp-gridlab">' + label + '</span><div class="cp-gridseg" role="group" aria-label="' + label + '">', i, v, t;
    for (i = 0; i < list.length; i++) {
      v = isCols ? list[i] : list[i][0];
      t = isCols ? (list[i] === 0 ? "Auto" : String(list[i])) : list[i][1];
      out += '<button type="button" class="cp-gridopt" data-cp-grid="' + key + '" data-v="' + v + '">' + t + '</button>';
    }
    return out + "</div></div>";
  }
  function barHtml() {
    return '<button type="button" class="cp-gridbtn" aria-expanded="false" aria-label="Grid options">' + ICON_GRID +
      '<span class="cp-gridbtn-t">Grid</span><span class="cp-gridbtn-s"></span><span class="cp-gridbtn-ch">' + ICON_CHEV + '</span></button>' +
      '<div class="cp-gridpanel"><div class="cp-gridpanel-in">' +
      seg("cols", "Columns", COLS, true) + seg("size", "Size", SIZES) + seg("shape", "Shape", SHAPES) + seg("gap", "Gap", GAPS) +
      '<div class="cp-gridrow cp-gridrow-end"><button type="button" class="cp-gridreset" data-cp-gridreset>Reset</button></div>' +
      '</div></div>';
  }
  function sync(bar) {
    var opts = bar.querySelectorAll(".cp-gridopt"), i, o, on, key, v, sum = bar.querySelector(".cp-gridbtn-s");
    for (i = 0; i < opts.length; i++) {
      o = opts[i]; key = o.getAttribute("data-cp-grid"); v = o.getAttribute("data-v");
      on = String(cfg[key]) === v;
      if (o.classList.contains("is-active") !== on) o.classList.toggle("is-active", on);
      o.setAttribute("aria-pressed", String(on));
    }
    if (sum) sum.textContent = (cfg.cols ? cfg.cols + " cols" : "Auto") + " \u00B7 " + cfg.size.toUpperCase();
  }
  function ensureBar(root) {
    var card = root.querySelector(".cp-card"), sw = card && card.querySelector(".cp-seg"), bar;
    if (!sw) return;
    bar = card.querySelector(".cp-gridbar");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "cp-gridbar";
      bar.innerHTML = barHtml();
      sw.parentNode.insertBefore(bar, sw.nextSibling);
    }
    sync(bar);
  }
  function changed(root) {
    busy = true;
    applyRoot(root);
    regroupAll(root);
    busy = false;
    if (obs) obs.takeRecords();
    try { window.dispatchEvent(new Event("resize")); } catch (e) { }   /* js/mt-palette-hover.js re-fits the chips on resize */
  }
  document.addEventListener("click", function (e) {
    var t = e.target, root = t && t.closest ? t.closest(".cp-root") : null, b, bar, k;
    if (!root) return;
    bar = t.closest(".cp-gridbar");
    if (!bar) return;
    b = t.closest(".cp-gridbtn");
    if (b) {
      var open = !bar.classList.contains("is-open");
      bar.classList.toggle("is-open", open);
      b.setAttribute("aria-expanded", String(open));
      return;
    }
    b = t.closest("[data-cp-grid]");
    if (b) {
      k = b.getAttribute("data-cp-grid");
      cfg[k] = k === "cols" ? parseInt(b.getAttribute("data-v"), 10) : b.getAttribute("data-v");
    } else if (t.closest("[data-cp-gridreset]")) {
      for (k in DEF) cfg[k] = DEF[k];
    } else { return; }
    save();
    sync(bar);
    changed(root);
  });

  /* ---------- keep every Color Palette tab in step (the tab is rebuilt when it opens; Saved / Image lists re-render) ---------- */
  function all() {
    var roots = document.querySelectorAll(".cp-root"), i;
    pending = false;
    busy = true;
    for (i = 0; i < roots.length; i++) { applyRoot(roots[i]); ensureBar(roots[i]); regroupAll(roots[i]); }
    busy = false;
    if (obs) obs.takeRecords();
  }
  function schedule() {
    if (pending || busy) return;
    pending = true;
    (window.requestAnimationFrame || setTimeout)(all);
  }
  var obs = null;
  if (window.MutationObserver) {
    obs = new MutationObserver(function (list) {
      var i, t;
      if (busy) return;
      for (i = 0; i < list.length; i++) {
        t = list[i].target;
        if (t && t.closest && (t.closest(".cp-root") || (t.querySelector && t.querySelector(".cp-root, .cp-strip")))) { schedule(); return; }
        if (list[i].addedNodes && list[i].addedNodes.length) {
          var j, n;
          for (j = 0; j < list[i].addedNodes.length; j++) {
            n = list[i].addedNodes[j];
            if (n.nodeType === 1 && ((n.classList && n.classList.contains("cp-root")) || (n.querySelector && n.querySelector(".cp-root, .cp-strip")))) { schedule(); return; }
          }
        }
      }
    });
    obs.observe(document.documentElement, { childList: true, subtree: true });
  }
  schedule();
})();
