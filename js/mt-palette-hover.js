/* Color Palette: the chips after a hovered, focused or menu-open chip, in the same row, get .cp-shift (see css/mt-palette-ui.css).
   Layout only: no host calls, no timers. */
(function () {
  "use strict";
  var SEL = ".cp-chip, .cp-chip-ghost, .cp-add-chip";
  function up(el, cls) {
    while (el && el !== document) {
      if (el.classList && el.classList.contains(cls)) return el;
      el = el.parentNode;
    }
    return null;
  }
  /* Touch the class only when it changes: add/remove on an unchanged token still queues a mutation record, which would loop the observer. */
  function mark(el, on) {
    if (el.classList.contains("cp-shift") !== on) el.classList[on ? "add" : "remove"]("cp-shift");
  }
  function clear(strip) {
    var k = strip.querySelectorAll(".cp-shift"), i;
    for (i = 0; i < k.length; i++) mark(k[i], false);
  }
  function apply(strip, chip) {
    var all = strip.querySelectorAll(SEL), top = chip.offsetTop, after = false, i;
    for (i = 0; i < all.length; i++) {
      if (all[i] === chip) { after = true; mark(all[i], false); continue; }
      mark(all[i], after && all[i].offsetTop === top);
    }
  }
  function settle(strip) {
    var on = strip.querySelector(".cp-chip.is-menu-open") || strip.querySelector(".cp-chip:hover") || strip.querySelector(".cp-chip:focus");
    if (on) apply(strip, on); else clear(strip);
  }
  function enter(e) {
    var c = up(e.target, "cp-chip"), s = c && up(c, "cp-strip");
    if (s) apply(s, c);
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
  if (window.MutationObserver) {
    new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var t = list[i].target, s = t.classList && t.classList.contains("cp-chip") && up(t, "cp-strip");
        if (s) settle(s);
      }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"], subtree: true });
  }
})();
