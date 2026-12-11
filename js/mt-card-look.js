/* Multi Tool - mt-card-look.js
   Right-click a box in Animation Presets (.pz-row), Expression Code (.xc-row) or Notes (.nt2-row): set a background image on the box and give it a label color,
   so a long list is easy to scan. One menu for the three tabs.
   Storage: localStorage "mtx.cardLook" = { presets: {id: {c: "#hex", i: "<file path or data URL>"}}, expr: {...}, notes: {...} }.
   Image: with Node (CEP) the file is copied to Documents/MyMultitoolExtension/Backgrounds/card-<scope>-<id>-<time>.ext and the path is kept, so it
   survives restarts; the ORIGINAL is also copied to Documents/MyMultitoolExtension/Backups/card-media/ (the Backups folder, Node.backupCopy).
   Without Node it falls back to a small data URL (max 360 px wide).
   Rows are rebuilt by their tabs all the time, so a MutationObserver re-applies the look (css/mt-card-look.css reads --cl-rgb / --cl-img). ES5. */
(function () {
  "use strict";
  var KEY = "mtx.cardLook";
  var SCOPES = [
    { name: "presets", sel: ".pz-row", id: function (r) { return r.getAttribute("data-file"); } },
    { name: "expr", sel: ".xc-row", id: function (r) { return r.getAttribute("data-id"); } },
    { name: "notes", sel: ".nt2-row", id: function (r) { return r.getAttribute("data-id"); } }
  ];
  var COLORS = ["#ff5e5e", "#ff9f5e", "#ffd25e", "#00e676", "#27d3c3", "#5ea1ff", "#a85eff", "#ff6bc1"];
  var ROW_SEL = SCOPES.map(function (s) { return s.sel; }).join(",");
  var menu = null, fileIn = null, cur = null;   // cur = { scope, id, row }

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function load() { var o; try { o = JSON.parse(lsGet(KEY) || "{}"); } catch (e) { o = {}; } return (o && typeof o === "object") ? o : {}; }
  function save(o) { return lsSet(KEY, JSON.stringify(o)); }
  function get(scope, id) { var o = load(); return (o[scope] && o[scope][id]) || null; }
  function put(scope, id, rec) {
    var o = load(); o[scope] = o[scope] || {};
    if (rec && (rec.c || rec.i)) { o[scope][id] = rec; } else { delete o[scope][id]; }
    var ok = save(o); apply(); return ok;
  }
  function toast(m, bad) { try { if (window.__MT && window.__MT.toast) { window.__MT.toast(m, !!bad); } } catch (e) { } }
  function node() { return (window.__MT && window.__MT.Node) || null; }
  function hash(s) { var h = 5381, i; s = String(s); for (i = 0; i < s.length; i++) { h = ((h << 5) + h + s.charCodeAt(i)) | 0; } return Math.abs(h).toString(36); }
  function rgbOf(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || ""); if (!m) { return ""; }
    var n = parseInt(m[1], 16); return ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255);
  }
  function urlOf(p) {
    if (!p) { return ""; }
    if (/^data:/.test(p)) { return p; }
    var N = node(); return N && N.toFileUrl ? N.toFileUrl(p) : "file:///" + String(p).replace(/\\/g, "/");
  }

  /* ---------- paint the rows ---------- */
  var queued = 0;
  function apply() {
    queued = 0;
    var o = load(), i, j, rows, r, id, rec, s, rgb, img;
    for (i = 0; i < SCOPES.length; i++) {
      s = SCOPES[i]; rows = document.querySelectorAll(s.sel);
      for (j = 0; j < rows.length; j++) {
        r = rows[j]; id = s.id(r); rec = (id && o[s.name] && o[s.name][id]) || null;
        rgb = rec && rec.c ? rgbOf(rec.c) : ""; img = rec && rec.i ? urlOf(rec.i) : "";
        if ((r.__clc || "") !== rgb) { r.__clc = rgb; if (rgb) { r.style.setProperty("--cl-rgb", rgb); } else { r.style.removeProperty("--cl-rgb"); } r.classList.toggle("cl-lab", !!rgb); }
        if ((r.__cli || "") !== img) { r.__cli = img; if (img) { r.style.setProperty("--cl-img", 'url("' + img.replace(/"/g, "%22") + '")'); } else { r.style.removeProperty("--cl-img"); } r.classList.toggle("cl-img", !!img); }
      }
    }
  }
  function later() { if (!queued) { queued = (window.requestAnimationFrame || setTimeout)(apply, 16); } }

  /* ---------- menu ---------- */
  function build() {
    if (menu) { return; }
    menu = document.createElement("div"); menu.id = "cl-menu"; menu.className = "ctx-menu cl-menu"; menu.setAttribute("role", "menu"); menu.setAttribute("aria-hidden", "true");
    var dots = "", i;
    for (i = 0; i < COLORS.length; i++) { dots += '<button type="button" class="cl-dot" data-c="' + COLORS[i] + '" style="background:' + COLORS[i] + '" aria-label="Label color ' + COLORS[i] + '" title="' + COLORS[i] + '"></button>'; }
    menu.innerHTML =
      '<button class="ctx-item" role="menuitem" data-cl="img">Set background image</button>' +
      '<button class="ctx-item" role="menuitem" data-cl="imgx">Remove background image</button>' +
      '<div class="cl-sep"></div>' +
      '<div class="cl-cap">Label color</div>' +
      '<div class="cl-sw">' + dots +
        '<label class="cl-dot cl-custom" title="Custom color" aria-label="Custom label color"><input type="color" value="#5ea1ff" data-no-restore=""></label>' +
        '<button type="button" class="cl-dot cl-none" data-c="" aria-label="No label color" title="No label color"></button>' +
      "</div>";
    document.body.appendChild(menu);
    fileIn = document.createElement("input"); fileIn.type = "file"; fileIn.accept = "image/*,.gif,.webp"; fileIn.style.display = "none"; fileIn.setAttribute("data-no-restore", "");
    document.body.appendChild(fileIn);
    menu.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button") : null; if (!b || !cur) { return; }
      var rec = get(cur.scope, cur.id) || {}, act = b.getAttribute("data-cl");
      if (act === "img") { fileIn.click(); return; }                       // menu closes after the file is chosen
      if (act === "imgx") { removeImage(cur.scope, cur.id); close(); return; }
      if (b.hasAttribute("data-c")) { var c = b.getAttribute("data-c"); rec.c = c || ""; put(cur.scope, cur.id, rec); close(); }
    });
    menu.querySelector('input[type="color"]').addEventListener("change", function (e) {
      if (!cur) { return; } var rec = get(cur.scope, cur.id) || {}; rec.c = e.target.value; put(cur.scope, cur.id, rec); close();
    });
    fileIn.addEventListener("change", function () {
      var f = fileIn.files && fileIn.files[0]; fileIn.value = ""; var t = cur; close();
      if (f && t) { setImage(t.scope, t.id, f); }
    });
  }
  function close() { if (!menu) { return; } menu.classList.remove("is-open"); menu.setAttribute("aria-hidden", "true"); }
  function open(x, y, scope, id, row) {
    build(); cur = { scope: scope, id: id, row: row };
    var rec = get(scope, id) || {}, dots = menu.querySelectorAll(".cl-dot[data-c]"), i;
    menu.querySelector('[data-cl="imgx"]').disabled = !rec.i;
    for (i = 0; i < dots.length; i++) { dots[i].classList.toggle("is-on", (dots[i].getAttribute("data-c") || "") === (rec.c || "") && (!!rec.c || dots[i].classList.contains("cl-none"))); }
    var cc = menu.querySelector(".cl-custom"); cc.classList.toggle("is-on", !!rec.c && COLORS.indexOf(rec.c) < 0); if (rec.c) { menu.querySelector('input[type="color"]').value = rec.c; }
    try { document.dispatchEvent(new CustomEvent("mtx:ctx-open", { detail: { id: "cardlook" } })); } catch (e) { }
    menu.classList.add("is-open"); menu.setAttribute("aria-hidden", "false");
    var w = menu.offsetWidth, h = menu.offsetHeight;
    menu.style.left = Math.max(4, Math.min(x, window.innerWidth - w - 4)) + "px"; menu.style.top = Math.max(4, Math.min(y, window.innerHeight - h - 4)) + "px";
  }

  /* ---------- image ---------- */
  function removeImage(scope, id) {
    var N = node(), rec = get(scope, id) || {};
    if (N && N.clearSlot) { try { N.clearSlot("card-" + scope + "-" + hash(id)); } catch (e) { } }
    rec.i = ""; put(scope, id, rec);
  }
  function setImage(scope, id, file) {
    var N = node(), rec = get(scope, id) || {}, slot = "card-" + scope + "-" + hash(id), dest = null, bk = null;
    if (N && file.path) {
      if (N.backupCopy) { bk = N.backupCopy(file.path, "card-media"); }   // Documents/MyMultitoolExtension/Backups/card-media/<name>-<time>.<ext>
      dest = N.persist(file, slot);
    }
    if (dest) {
      rec.i = dest; put(scope, id, rec);
      toast(bk ? "Background set. Original backed up to Backups/card-media." : "Background set. Backup copy failed.", !bk && false);
      return;
    }
    var rd = new FileReader();                       // no Node (or the copy failed): small data URL
    rd.onload = function () {
      var im = new Image();
      im.onload = function () {
        var w = Math.min(360, im.naturalWidth || 360), h = Math.round(w * (im.naturalHeight || 1) / (im.naturalWidth || 1)), cv = document.createElement("canvas");
        cv.width = w; cv.height = Math.max(1, h); cv.getContext("2d").drawImage(im, 0, 0, w, cv.height);
        rec.i = cv.toDataURL("image/jpeg", 0.8);
        if (!put(scope, id, rec)) { toast("Storage is full. The image will not be kept after closing.", true); } else { toast("Background set."); }
      };
      im.onerror = function () { toast("Could not read that image.", true); };
      im.src = rd.result;
    };
    rd.onerror = function () { toast("Could not read that image.", true); };
    rd.readAsDataURL(file);
  }

  /* ---------- wiring ---------- */
  function rowAt(t) { return t && t.closest ? t.closest(ROW_SEL) : null; }
  function scopeOf(row) { var i; for (i = 0; i < SCOPES.length; i++) { if (row.matches ? row.matches(SCOPES[i].sel) : row.msMatchesSelector(SCOPES[i].sel)) { return SCOPES[i]; } } return null; }
  document.addEventListener("contextmenu", function (e) {
    var row = rowAt(e.target); if (!row) { return; }
    var t = e.target;
    if (t && (t.tagName === "TEXTAREA" || t.tagName === "INPUT") && t.selectionStart !== t.selectionEnd) { return; }   // text selected: keep the normal copy/paste menu
    var s = scopeOf(row), id = s && s.id(row); if (!s || !id) { return; }
    e.preventDefault(); e.stopPropagation(); open(e.clientX, e.clientY, s.name, id, row);
  }, true);
  document.addEventListener("mousedown", function (e) { if (menu && !menu.contains(e.target)) { close(); } });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { close(); } });
  window.addEventListener("blur", close); window.addEventListener("resize", close);
  document.addEventListener("scroll", close, true);
  document.addEventListener("mtx:ctx-open", function (e) { if (!e.detail || e.detail.id !== "cardlook") { close(); } });
  window.addEventListener("storage", function (e) { if (e.key === KEY) { later(); } });
  if (window.MutationObserver) {
    var start = function () { try { new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); } catch (e) { } later(); };
    if (document.body) { start(); } else { document.addEventListener("DOMContentLoaded", start); }
  }
  window.MTCardLook = { get: get, apply: later };
})();
