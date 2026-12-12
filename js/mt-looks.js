/* Multi Tool - mt-looks.js
   "Saved looks": save the current colors, layout, animation and other appearance settings under a name, then bring them back in one click.
   Two separate lists, one per place the settings are changed:
     - Multi Tool settings window (html/settings.html, Appearance)  -> scope "mt"   (theme, colors, navigation, layouts, density, animation ...)
     - NeuCurve settings window (neucurve/settings.html, Appearance) -> scope "curve" (every neucurve_* appearance key)
   A look is a snapshot of the localStorage keys of its scope. Applying one writes those keys (keys that were not set when it was saved go back
   to their default), then asks the panel to reload so every module reads the new values (same "reload after restore" path as mt-backup.js).
   Not part of a look: presets, hotkeys, notes, favorites, backgrounds images / GIFs / big images, and tab content.
   Storage: mtx.looks.mt / mtx.looks.curve = [{ id, name, saved, keys }]  (included in the Backup page "Everything else").
   Runs in three pages: the panel (listens for "lookreload"), both settings windows (build the UI). ES5. */
(function (w) {
  "use strict";
  var MAX = 12, BIG = 60000;   // a single value over ~60 KB (an image) is not saved in a look
  var SCOPES = {
    mt: {
      title: "Saved looks",
      sub: "Save the theme, colors, layout, density and animation settings under a name and switch back with one click. Background images are not included.",
      re: /^(mtx\.(uiTheme|baseMode|glassMode|mdScheme|mdBg|mdMode|themeColor|bgColor|navPos|cpLayout|cpGrid|taGroupAccent|tabOrder|island|tooltipOn|anim|uiScale|toolsLayout|noteFab|pro\.(density|toastMs|toastPos|favBar))|mt_theme_state)/
    },
    curve: {
      title: "Saved looks",
      sub: "Save NeuCurve colors, graph, handle, grid and card settings under a name and switch back with one click. Presets, hotkeys and custom images are not included.",
      re: /^neucurve_(?!presets|hotkeys|flowInit|noWarm|lib)/
    }
  };
  var STORE = { mt: "mtx.looks.mt", curve: "mtx.looks.curve" };
  var isPanel = !!document.getElementById("panel");
  var loadedAt = Date.now();

  function lsGet(k) { try { return w.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { w.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lsDel(k) { try { w.localStorage.removeItem(k); } catch (e) { } }
  function readList(sc) { var a; try { a = JSON.parse(lsGet(STORE[sc]) || "[]"); } catch (e) { a = []; } return (a && a.slice) ? a : []; }
  function writeList(sc, a) { return lsSet(STORE[sc], JSON.stringify(a)); }
  function snapshot(sc) {
    var re = SCOPES[sc].re, keys = {}, i, k, v;
    try {
      for (i = 0; i < w.localStorage.length; i++) {
        k = w.localStorage.key(i);
        if (!k || !re.test(k)) { continue; }
        v = w.localStorage.getItem(k);
        if (typeof v === "string" && v.length <= BIG) { keys[k] = v; }
      }
    } catch (e) { }
    return keys;
  }
  function same(a, b) {
    var ka = Object.keys(a), kb = Object.keys(b), i;
    if (ka.length !== kb.length) { return false; }
    for (i = 0; i < ka.length; i++) { if (a[ka[i]] !== b[ka[i]]) { return false; } }
    return true;
  }
  function applyKeys(sc, keys) {
    var re = SCOPES[sc].re, drop = [], i, k;
    try { for (i = 0; i < w.localStorage.length; i++) { k = w.localStorage.key(i); if (k && re.test(k) && !keys.hasOwnProperty(k) && w.localStorage.getItem(k).length <= BIG) { drop.push(k); } } } catch (e) { }
    for (i = 0; i < drop.length; i++) { lsDel(drop[i]); }
    for (k in keys) { if (keys.hasOwnProperty(k) && re.test(k)) { lsSet(k, keys[k]); } }
  }
  function reloadPanel() {
    try { if (w.MTSettingsBus) { w.MTSettingsBus.send("lookreload", { t: Date.now() }); } } catch (e) { }
  }

  /* ---------- panel: reload when a settings window applied a look ---------- */
  if (isPanel) {
    try {
      if (w.MTSettingsBus) {
        w.MTSettingsBus.on("lookreload", function (d) {
          if (d && typeof d.t === "number" && d.t > loadedAt) { setTimeout(function () { try { w.location.reload(); } catch (e) { } }, 250); }
        });
      }
    } catch (eP) { }
    return;
  }

  /* ---------- settings window: the list ---------- */
  var sc = /neucurve/i.test(w.location.pathname) ? "curve" : "mt";
  var sec = document.querySelector('.settings-section[data-settings-section="appearance"]');
  if (!sec) { return; }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var root = document.createElement("div");
  root.className = "settings-group lk-group"; root.id = "lk-root";
  sec.insertBefore(root, sec.firstChild);
  var armed = "", noteTxt = "", noteBad = false, busy = false;

  function newId() { return "l" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); }
  function when(iso) { try { var d = new Date(iso); return d.toLocaleDateString(undefined, { day: "numeric", month: "short" }); } catch (e) { return ""; } }

  function draw() {
    var list = readList(sc), now = snapshot(sc), h = "", i, it, cur;
    h += '<header class="settings-group-header"><div><h2>' + SCOPES[sc].title + "</h2><p>" + SCOPES[sc].sub + "</p></div></header>";
    h += '<div class="lk-save"><input type="text" id="lk-name" class="lk-input" maxlength="32" placeholder="Name this look" autocomplete="off" spellcheck="false" data-no-restore>' +
         '<button type="button" id="lk-add" class="lk-btn lk-primary"' + (list.length >= MAX ? " disabled" : "") + ">Save current look</button></div>";
    if (!list.length) { h += '<p class="lk-empty">No saved looks yet. Change the settings, then type a name and save.</p>'; }
    else {
      h += '<ul class="lk-list" role="list">';
      for (i = 0; i < list.length; i++) {
        it = list[i]; cur = same(it.keys || {}, now);
        h += '<li class="lk-item' + (cur ? " is-current" : "") + '" data-id="' + esc(it.id) + '">' +
             '<span class="lk-name"><b>' + esc(it.name) + "</b><small>" + (cur ? "In use now" : "Saved " + esc(when(it.saved))) + "</small></span>" +
             '<span class="lk-act">' +
               '<button type="button" class="lk-btn lk-primary" data-a="apply"' + (cur ? " disabled" : "") + ">Use</button>" +
               '<button type="button" class="lk-btn" data-a="upd" title="Replace this look with the current settings">Update</button>' +
               '<button type="button" class="lk-btn lk-del' + (armed === it.id ? " is-armed" : "") + '" data-a="del">' + (armed === it.id ? "Sure?" : "Delete") + "</button>" +
             "</span></li>";
      }
      h += "</ul>";
    }
    h += '<p class="lk-note' + (noteBad ? " is-bad" : "") + '" id="lk-note" role="status">' + esc(noteTxt) + "</p>";
    root.innerHTML = h;
  }
  function say(t, bad) { noteTxt = t || ""; noteBad = !!bad; var n = document.getElementById("lk-note"); if (n) { n.textContent = noteTxt; n.className = "lk-note" + (bad ? " is-bad" : ""); } }
  function find(list, id) { var i; for (i = 0; i < list.length; i++) { if (list[i].id === id) { return i; } } return -1; }

  function addLook() {
    var inp = document.getElementById("lk-name"), name = (inp.value || "").replace(/^\s+|\s+$/g, ""), list = readList(sc), i;
    if (!name) { say("Type a name first.", true); inp.focus(); return; }
    if (list.length >= MAX) { say("You can keep " + MAX + " looks. Delete one first.", true); return; }
    for (i = 0; i < list.length; i++) { if (list[i].name.toLowerCase() === name.toLowerCase()) { say('A look named "' + list[i].name + '" exists. Use Update on it, or pick another name.', true); return; } }
    list.push({ id: newId(), name: name, saved: new Date().toISOString(), keys: snapshot(sc) });
    if (!writeList(sc, list)) { say("Storage is full. Delete a look and try again.", true); return; }
    noteTxt = 'Saved "' + name + '".'; noteBad = false; draw();
  }
  function useLook(id) {
    if (busy) { return; }
    var list = readList(sc), at = find(list, id);
    if (at < 0) { return; }
    busy = true;
    applyKeys(sc, list[at].keys || {});
    say('Using "' + list[at].name + '". Reloading the panel…');
    reloadPanel();
    setTimeout(function () { try { w.location.reload(); } catch (e) { busy = false; } }, 700);
  }
  function updLook(id) {
    var list = readList(sc), at = find(list, id);
    if (at < 0) { return; }
    list[at].keys = snapshot(sc); list[at].saved = new Date().toISOString();
    if (!writeList(sc, list)) { say("Storage is full.", true); return; }
    noteTxt = '"' + list[at].name + '" now holds the current settings.'; noteBad = false; draw();
  }
  function delLook(id) {
    if (armed !== id) { armed = id; draw(); setTimeout(function () { if (armed === id) { armed = ""; draw(); } }, 2600); return; }
    var list = readList(sc), at = find(list, id);
    armed = "";
    if (at >= 0) { noteTxt = 'Deleted "' + list[at].name + '".'; noteBad = false; list.splice(at, 1); writeList(sc, list); }
    draw();
  }

  root.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button") : null; if (!b || b.disabled) { return; }
    if (b.id === "lk-add") { addLook(); return; }
    var li = b.closest ? b.closest(".lk-item") : null, a = b.getAttribute("data-a");
    if (!li || !a) { return; }
    var id = li.getAttribute("data-id");
    if (a === "apply") { useLook(id); } else if (a === "upd") { updLook(id); } else if (a === "del") { delLook(id); }
  });
  root.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target && e.target.id === "lk-name") { e.preventDefault(); addLook(); } });
  // the "In use now" mark follows the settings while the window is open (they change in this or the other window)
  w.addEventListener("storage", function () { clearTimeout(draw.t); draw.t = setTimeout(function () { if (!document.activeElement || document.activeElement.id !== "lk-name") { draw(); } }, 250); });
  w.MTLooks = { list: function (s) { return readList(s || sc); }, snapshot: snapshot };
  draw();
})(window);
