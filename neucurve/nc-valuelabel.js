/* NeuCurve - nc-valuelabel.js (v1)  Draws a rounded chip behind the handle value label ("0.46, 0.04", the svg <text font-size="9">
   the bundle shows while a handle is held). Layout only: no host calls, no timers (requestAnimationFrame once per change).
   The chip is a <rect class="nc-vl-bg"> put right before the text, sized from getBBox(); it is removed when the text is gone.
   Styled in nc-valuelabel.css. ES5. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg", PADX = 6, PADY = 3.5, sig = "", raf = 0, busy = false, svg = null;

  function textEl(root) { return root.querySelector('text[font-size="9"]'); }

  function update() {
    raf = 0;
    if (!svg) { return; }
    var t = textEl(svg), rect = svg.querySelector("rect.nc-vl-bg"), b, s;
    if (!t) { if (rect && rect.parentNode) { rect.parentNode.removeChild(rect); } sig = ""; return; }
    try { b = t.getBBox(); } catch (e) { return; }
    if (!(b.width > 0)) { return; }
    s = [b.x, b.y, b.width, b.height].join(",");
    if (rect && rect.nextSibling === t && s === sig) { return; }
    busy = true;                                        /* our own DOM writes must not schedule another pass */
    if (!rect) { rect = document.createElementNS(NS, "rect"); rect.setAttribute("class", "nc-vl-bg"); rect.setAttribute("pointer-events", "none"); }
    if (rect.parentNode !== t.parentNode || rect.nextSibling !== t) { t.parentNode.insertBefore(rect, t); }
    rect.setAttribute("x", (b.x - PADX).toFixed(2));
    rect.setAttribute("y", (b.y - PADY).toFixed(2));
    rect.setAttribute("width", (b.width + PADX * 2).toFixed(2));
    rect.setAttribute("height", (b.height + PADY * 2).toFixed(2));
    rect.setAttribute("rx", ((b.height + PADY * 2) / 2).toFixed(2));
    sig = s;
    busy = false;
  }

  function schedule() {
    if (busy || raf) { return; }
    raf = (window.requestAnimationFrame || function (f) { return setTimeout(f, 16); })(update);
  }

  function attach() {
    var s = document.querySelector("svg.curve-svg");
    if (!s || s === svg || !window.MutationObserver) { return !!svg; }
    svg = s;
    new MutationObserver(function (list) {
      var i;
      for (i = 0; i < list.length; i++) { if (!(list[i].target.classList && list[i].target.classList.contains("nc-vl-bg"))) { schedule(); return; } }
    }).observe(svg, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["x", "y"] });
    schedule();
    return true;
  }

  /* the graph is built by the bundle after load: look for it on DOM changes until it exists */
  if (!attach() && window.MutationObserver) {
    var w = new MutationObserver(function () { if (attach()) { w.disconnect(); } });
    w.observe(document.documentElement, { childList: true, subtree: true });
  }
})();
