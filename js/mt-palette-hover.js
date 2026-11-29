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
  function clear(strip) {
    var k = strip.querySelectorAll(".cp-shift"), i;
    for (i = 0; i < k.length; i++) k[i].classList.remove("cp-shift");
  }
  function apply(strip, chip) {
    var all = strip.querySelectorAll(SEL), top = chip.offsetTop, after = false, i;
    for (i = 0; i < all.length; i++) {
      if (all[i] === chip) { after = true; all[i].classList.remove("cp-shift"); continue; }
      if (after && all[i].offsetTop === top) all[i].classList.add("cp-shift");
      else all[i].classList.remove("cp-shift");
    }
  }
  function settle(strip) {
    var open = strip.querySelector(".cp-chip.is-menu-open");
    if (open) apply(strip, open); else clear(strip);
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
