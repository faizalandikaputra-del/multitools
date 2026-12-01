/* NeuCurve - nc-modes.js (v1)  GRAPH MODE RAIL: one sliding thumb under the active mode tab + the mode name on the active tab when there is room.
   Works for both bars (portrait .model-tabs-horizontal > .mtab, landscape .model-nav-strip.fl-modes > .nav-tab).
   Layout only: reads offsetLeft / offsetWidth, writes a class, a data-name and one transform. No host call, no timer, no polling:
   it runs on bar resize (ResizeObserver), on a class change of a tab (MutationObserver) and on window resize. Every write is skipped when
   the value did not change, so the observers cannot loop. Plain ES5 for AE 2021 / Chromium 74. */
(function () {
  "use strict";
  if (/[?&]ext=(settings|graph)/.test(location.search)) { return; }

  var LABEL_MIN = 292;   /* bar clientWidth from which the active tab shows its name */
  var bars = [], ro = null, mo = null, queued = 0;

  function qa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function tabsOf(bar) { return qa(".mtab, .nav-tab", bar); }

  function nameOf(tab) {
    var t = tab.getAttribute("title") || tab.__mtTitle || tab.getAttribute("data-name") || tab.getAttribute("aria-label") || "";
    return t.replace(/^\s+|\s+$/g, "");
  }

  function fitBar(bar) {
    if (!bar || !bar.offsetParent) { return; }
    var thumb = bar.__ncThumb;
    if (!thumb || thumb.parentNode !== bar) {
      thumb = document.createElement("i"); thumb.className = "fl-thumb"; thumb.setAttribute("aria-hidden", "true");
      bar.insertBefore(thumb, bar.firstChild); bar.__ncThumb = thumb;
    }
    var tabs = tabsOf(bar), i, t, nm, act = null;
    for (i = 0; i < tabs.length; i++) {
      t = tabs[i]; nm = nameOf(t);
      if (nm && t.getAttribute("data-name") !== nm) { t.setAttribute("data-name", nm); }
      if (t.className.indexOf("active") >= 0) { act = t; }
    }
    var lbl = bar.clientWidth >= LABEL_MIN, has = bar.className.indexOf("fl-modes-lbl") >= 0;
    if (lbl && !has) { bar.className += " fl-modes-lbl"; }
    else if (!lbl && has) { bar.className = bar.className.replace(/\s*fl-modes-lbl/g, ""); }
    var xs = bar.clientWidth < 200, hx = bar.className.indexOf("fl-modes-xs") >= 0;
    if (xs && !hx) { bar.className += " fl-modes-xs"; }
    else if (!xs && hx) { bar.className = bar.className.replace(/\s*fl-modes-xs/g, ""); }
    if (!act) { if (thumb.style.opacity !== "0") { thumb.style.opacity = "0"; } return; }
    var x = act.offsetLeft, w = act.offsetWidth, key = x + ":" + w;
    if (thumb.__k !== key) {
      thumb.__k = key;
      thumb.style.width = w + "px";
      thumb.style.transform = "translateX(" + x + "px)";
    }
    if (thumb.style.opacity !== "1") { thumb.style.opacity = "1"; }
    if (!thumb.__shown) { thumb.__shown = 1; setTimeout(function () { thumb.className += " is-ready"; }, 60); }   /* first placement jumps, later ones glide */
  }

  function run() { queued = 0; var i; for (i = 0; i < bars.length; i++) { fitBar(bars[i]); } }
  function later() { if (!queued) { queued = (window.requestAnimationFrame || setTimeout)(run, 16); } }

  function scan() {
    var found = qa(".model-tabs-horizontal, .model-nav-strip"), i, b;
    for (i = 0; i < found.length; i++) {
      b = found[i];
      if (bars.indexOf(b) < 0) {
        bars.push(b);
        if (ro) { try { ro.observe(b); } catch (e) { } }
        if (mo) { try { mo.observe(b, { attributes: true, attributeFilter: ["class"], subtree: true, childList: true }); } catch (e) { } }
      }
    }
    later();
  }

  if (window.ResizeObserver) { try { ro = new window.ResizeObserver(later); } catch (e) { } }
  if (window.MutationObserver) { try { mo = new window.MutationObserver(later); } catch (e) { } }
  window.addEventListener("resize", later);
  /* the bundle and nc-flow.js build the bars after this file: look again a few times while the page settles (no host call) */
  var tries = 0, t = setInterval(function () { scan(); if (++tries > 24) { clearInterval(t); } }, 250);
  scan();
  window.__ncModes = { fit: later };
})();
