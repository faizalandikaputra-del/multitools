/* NeuCurve - nc-quick.js (v4)   Preset keys for the preset grid.
   v4: Favorites are gone (star button, long-press outline, favorite hotkeys). What stays is the pair of hotkey actions used by nc-pro.js:
   window.NCQuick.next() / prev() select the neighbouring preset in the open library (then press APPLY).
   The preset grid is a Svelte component, so this file only reads and clicks its DOM (.preset-item, .preset-thumbnail).
   Plain ES5. */
(function () {
  "use strict";
  function items() { return Array.prototype.slice.call(document.querySelectorAll(".preset-item")); }
  function selectedItem() { return document.querySelector(".preset-item.selected"); }
  function flash(el) {
    if (!el) { return; }
    el.classList.remove("nc-hk-flash"); void el.offsetWidth; el.classList.add("nc-hk-flash");
    setTimeout(function () { el.classList.remove("nc-hk-flash"); }, 260);
  }
  function pick(it) {
    var th = it && it.querySelector(".preset-thumbnail");
    if (!th) { return false; }
    th.click(); flash(it);
    try { it.scrollIntoView({ block: "nearest" }); } catch (e) { }
    return true;
  }
  function visible(list) { return list.filter(function (it) { return it.offsetWidth > 0 && it.offsetHeight > 0; }); }
  function step(d) {
    var list = visible(items()), cur = selectedItem(), i = list.indexOf(cur);
    if (!list.length) { return; }
    i = (i < 0) ? (d > 0 ? 0 : list.length - 1) : (i + d + list.length) % list.length;
    pick(list[i]);
  }
  window.NCQuick = { next: function () { step(1); }, prev: function () { step(-1); } };
})();
