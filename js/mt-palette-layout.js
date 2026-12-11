/* Multi Tool - mt-palette-layout.js (v1)  -  Settings > Appearance > Color Palette layout (css/mt-palette-layout.css)
   Five looks for the swatches of the Color Palette tab: classic (default, nothing set), list, spectrum, cards, dots. Stored in localStorage "mtx.cpLayout"
   and put on <html> as data-cp-layout. The cards [data-cplayout-opt] live in #settings-modal; the separate Settings window mirrors them through
   js/mt-settings-remote.js (the attribute is in its key list). Layout only, no host calls. MTCpLayout.reset() is called by Settings > Reset everything. ES5. */
(function () {
  "use strict";
  var KEY = "mtx.cpLayout", root = document.documentElement, LIST = ["classic", "list", "spectrum", "cards", "dots"];

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { } }
  function get() { var v = lsGet(KEY); return LIST.indexOf(v) > 0 ? v : "classic"; }

  function apply() {
    var v = get();
    if (v === "classic") { root.removeAttribute("data-cp-layout"); } else if (root.getAttribute("data-cp-layout") !== v) { root.setAttribute("data-cp-layout", v); }
  }
  function paint() {
    var cards = document.querySelectorAll("[data-cplayout-opt]"), cur = get(), i;
    for (i = 0; i < cards.length; i++) { cards[i].setAttribute("aria-checked", cards[i].getAttribute("data-cplayout-opt") === cur ? "true" : "false"); }
  }
  function refit() { try { window.dispatchEvent(new Event("resize")); } catch (e) { } }    // js/mt-palette-hover.js re-fits the chips on resize

  function pick(v) {
    if (LIST.indexOf(v) < 0) { v = "classic"; }
    if (v === get()) { paint(); return; }
    if (v === "classic") { lsDel(KEY); } else { lsSet(KEY, v); }
    apply(); paint(); refit();
  }
  function reset() { lsDel(KEY); apply(); paint(); refit(); }

  function init() {
    var cards = document.querySelectorAll("[data-cplayout-opt]"), i;
    for (i = 0; i < cards.length; i++) {
      (function (card) { card.addEventListener("click", function () { pick(card.getAttribute("data-cplayout-opt")); }); })(cards[i]);
    }
    paint();
  }

  // List layout: the click ripple starts where the pointer went down (css: .cp-rip::after). Delegated, no timers except the class clean-up.
  document.addEventListener("pointerdown", function (e) {
    if (root.getAttribute("data-cp-layout") !== "list" || e.button) { return; }
    var t = e.target, chip = null;
    while (t && t !== document) { if (t.classList && t.classList.contains("cp-chip")) { chip = t; break; } t = t.parentNode; }
    if (!chip) { return; }
    var r = chip.getBoundingClientRect();
    chip.style.setProperty("--lx", Math.round(e.clientX - r.left) + "px"); chip.style.setProperty("--ly", Math.round(e.clientY - r.top) + "px");
    chip.classList.remove("cp-rip"); void chip.offsetWidth; chip.classList.add("cp-rip");
    clearTimeout(chip.__ripT); chip.__ripT = setTimeout(function () { chip.classList.remove("cp-rip"); }, 700);
  }, true);

  apply();                                    // before the first paint: the tab never flashes the wrong layout
  window.MTCpLayout = { get: get, set: pick, reset: reset };
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); } else { init(); }
})();
