/* NeuCurve - nc-library.js (v1)   Named preset libraries: "New library" and "Import library" in the Preset Options menu.
   Before: the library dropdown had two fixed entries (Default = built in, Saved = your presets).
   Now:    Default (built in) + any number of your own libraries. Each one is a separate list of presets.
   How it works (the preset grid is a compiled Svelte component, so this file only reads / clicks its DOM):
   - The bundle exposes its saved-presets store as window.__ncLibStore (one line in assets/index.js, after Lr.subscribe).
   - The grid always shows ONE custom library, the active one, through the dropdown value "saved". Switching library snapshots the
     store into the registry and loads the other library's presets into the store (the bundle persists the store as before).
   - Registry: localStorage "neucurve_libs" = { v:1, active:"saved", order:["saved","lib_x"], libs:{ saved:{name:"Saved", presets:null},
     lib_x:{name:"Ambient", presets:[...]} } }. The active library keeps presets:null here (they live in the store).
   - The dropdown options are renamed / added from the registry. Picking a "lib_*" option is caught on the capture phase so the
     bundle never sees an unknown value.
   Export Presets (existing) writes the active library as a .json array; Import library reads that array, or { name, presets:[...] }.
   No host calls, no timers (one rAF debounce for the DOM watcher). Plain ES5. */
(function () {
  "use strict";
  if (/[?&]ext=settings/.test(location.search)) { return; }

  var KEY = "neucurve_libs", MAX_FILE = 8 * 1024 * 1024, NAME_MAX = 32, queued = false, fileInput = null, modal = null, toastEl = null, toastTimer = 0;

  /* ---------- store + registry ---------- */
  function store() { return window.__ncLibStore || null; }
  function getPresets() {
    var s = store(), v = null, un;
    if (!s || typeof s.subscribe !== "function") { return null; }
    un = s.subscribe(function (x) { v = x; });
    if (typeof un === "function") { un(); } else if (un && typeof un.unsubscribe === "function") { un.unsubscribe(); }
    return v;
  }
  function clone(o) { try { return JSON.parse(JSON.stringify(o)); } catch (e) { return []; } }
  function load() {
    var r = null;
    try { r = JSON.parse(window.localStorage.getItem(KEY) || "null"); } catch (e) { r = null; }
    if (!r || typeof r !== "object" || !r.libs || !Array.isArray(r.order) || !r.libs[r.active]) {
      r = { v: 1, active: "saved", order: ["saved"], libs: { saved: { name: "Saved", presets: null } } };
    }
    if (!r.libs.saved) { r.libs.saved = { name: "Saved", presets: null }; if (r.order.indexOf("saved") < 0) { r.order.unshift("saved"); } }
    return r;
  }
  function save(r) { try { window.localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) { } }
  function newId() { return "lib_" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); }
  function uniqueName(r, want) {
    var base = String(want || "").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "").slice(0, NAME_MAX) || "Library", n = base, i = 2, taken = {}, k;
    taken.default = 1;
    for (k in r.libs) { if (r.libs.hasOwnProperty(k)) { taken[String(r.libs[k].name).toLowerCase()] = 1; } }
    while (taken[n.toLowerCase()]) { n = base.slice(0, NAME_MAX - String(i).length - 1) + " " + i; i++; }
    return n;
  }

  /* ---------- the dropdown ---------- */
  function select() { return document.querySelector(".lib-select"); }
  function wanted(r) {
    var out = [{ v: "default", t: "Default" }, { v: "saved", t: r.libs[r.active].name }], i, id;
    for (i = 0; i < r.order.length; i++) { id = r.order[i]; if (id !== r.active && r.libs[id]) { out.push({ v: id === "saved" ? "lib_saved" : id, t: r.libs[id].name }); } }
    return out;
  }
  function sync() {
    var sel = select(), r, w, opts, i, same = true, o;
    if (!sel || !store()) { return; }
    r = load(); w = wanted(r); opts = sel.options;
    if (opts.length !== w.length) { same = false; }
    else { for (i = 0; i < w.length; i++) { if (opts[i].text !== w[i].t || (i > 1 && opts[i].value !== w[i].v)) { same = false; break; } } }
    if (!same) {
      /* the first two options belong to the bundle (they carry __value); only their text changes. The others are ours. */
      while (sel.options.length > 2) { sel.remove(2); }
      if (opts[0]) { opts[0].text = w[0].t; }
      if (opts[1]) { opts[1].text = w[1].t; }
      for (i = 2; i < w.length; i++) { o = document.createElement("option"); o.value = w[i].v; o.text = w[i].t; o.className = "nc-lib-opt"; sel.add(o); }
    }
    if (!sel.classList.contains("nc-lib-sel")) { sel.classList.add("nc-lib-sel"); }
    if (sel.title !== sel.options[sel.selectedIndex].text) { sel.title = sel.options[sel.selectedIndex].text; }
  }
  function showSaved() {
    var sel = select();
    if (!sel) { return; }
    sel.value = "saved";
    try { sel.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) { }   /* same value as before: the bundle just redraws the grid */
  }
  function switchTo(id) {
    var r = load(), s = store(), next;
    if (id === "lib_saved") { id = "saved"; }
    if (!s || !r.libs[id]) { return; }
    if (id !== r.active) {
      r.libs[r.active].presets = clone(getPresets() || []);
      next = r.libs[id].presets || [];
      r.libs[id].presets = null;
      r.active = id;
      save(r);
      s.set(next);
    }
    sync(); showSaved(); sync();
  }
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (!t || !t.classList || !t.classList.contains("lib-select")) { return; }
    if (String(t.value).indexOf("lib_") !== 0) { return; }
    e.stopImmediatePropagation();
    switchTo(t.value);
  }, true);

  function addLibrary(name, presets) {
    var r = load(), id = newId(), nm = uniqueName(r, name);
    r.libs[id] = { name: nm, presets: presets || [] };
    r.order.push(id);
    save(r);
    switchTo(id);
    return nm;
  }

  /* ---------- small messages ---------- */
  function toast(msg, bad) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "nc-lib-toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.toggle("is-bad", !!bad);
    toastEl.classList.remove("is-on"); void toastEl.offsetWidth; toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 2600);
  }

  /* ---------- New library dialog ---------- */
  function closeModal() {
    if (!modal) { return; }
    var m = modal; modal = null;
    m.classList.remove("is-on");
    setTimeout(function () { if (m.parentNode) { m.parentNode.removeChild(m); } }, 180);
  }
  function openCreate() {
    if (modal) { return; }
    var wrap = document.createElement("div"), card, title, input, hint, row, cancel, ok;
    wrap.className = "nc-lib-modal"; wrap.setAttribute("role", "dialog"); wrap.setAttribute("aria-modal", "true"); wrap.setAttribute("aria-label", "New library");
    card = document.createElement("div"); card.className = "nc-lib-card";
    title = document.createElement("div"); title.className = "nc-lib-title"; title.textContent = "New library";
    input = document.createElement("input"); input.type = "text"; input.className = "nc-lib-input"; input.maxLength = NAME_MAX; input.placeholder = "Library name"; input.spellcheck = false; input.setAttribute("aria-label", "Library name");
    hint = document.createElement("div"); hint.className = "nc-lib-hint"; hint.textContent = "Starts empty. Save presets from the graph to fill it.";
    row = document.createElement("div"); row.className = "nc-lib-row";
    cancel = document.createElement("button"); cancel.type = "button"; cancel.className = "nc-lib-btn"; cancel.textContent = "Cancel";
    ok = document.createElement("button"); ok.type = "button"; ok.className = "nc-lib-btn is-primary"; ok.textContent = "Create library";
    row.appendChild(cancel); row.appendChild(ok);
    card.appendChild(title); card.appendChild(input); card.appendChild(hint); card.appendChild(row); wrap.appendChild(card);
    function submit() {
      var v = input.value.replace(/^\s+|\s+$/g, "");
      if (!v) { hint.textContent = "Enter a name for the library."; hint.classList.add("is-bad"); input.focus(); return; }
      var nm = addLibrary(v, []);
      closeModal();
      toast("Library “" + nm + "” created");
    }
    cancel.addEventListener("click", closeModal);
    ok.addEventListener("click", submit);
    wrap.addEventListener("mousedown", function (e) { if (e.target === wrap) { closeModal(); } });
    wrap.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.stopPropagation(); closeModal(); }
      else if (e.key === "Enter" && e.target === input) { e.preventDefault(); submit(); }
    });
    input.addEventListener("input", function () { if (hint.classList.contains("is-bad")) { hint.classList.remove("is-bad"); hint.textContent = "Starts empty. Save presets from the graph to fill it."; } });
    document.body.appendChild(wrap);
    modal = wrap;
    void wrap.offsetWidth; wrap.classList.add("is-on");
    input.focus();
  }

  /* ---------- Import library ---------- */
  function validPreset(p) { return !!p && typeof p === "object" && typeof p.name === "string" && p.name.length > 0 && typeof p.model === "string" && !!p.params && typeof p.params === "object"; }
  function parseLibrary(text, fileName) {
    var j, arr = null, name = null, good = [], i, p, base;
    try { j = JSON.parse(text); } catch (e) { return null; }
    if (Array.isArray(j)) { arr = j; }
    else if (j && typeof j === "object" && Array.isArray(j.presets)) { arr = j.presets; if (typeof j.name === "string") { name = j.name; } }
    if (!arr) { return null; }
    for (i = 0; i < arr.length; i++) {
      p = arr[i];
      if (validPreset(p)) { if (typeof p.createdAt !== "number") { p.createdAt = Date.now(); } good.push(p); }
    }
    if (!good.length) { return null; }
    if (!name) {
      base = String(fileName || "").replace(/\.json$/i, "").replace(/^neucurve[_\- ]?/i, "").replace(/[_\-]+/g, " ").replace(/^\s+|\s+$/g, "");
      name = (!base || /^presets?$/i.test(base)) ? "Imported library" : base;
    }
    return { name: name, presets: good, skipped: arr.length - good.length };
  }
  function openImport() {
    if (!fileInput) {
      fileInput = document.createElement("input"); fileInput.type = "file"; fileInput.accept = ".json,application/json"; fileInput.style.display = "none"; fileInput.setAttribute("aria-hidden", "true");
      fileInput.addEventListener("change", function () {
        var f = fileInput.files && fileInput.files[0], rd;
        if (!f) { return; }
        if (f.size > MAX_FILE) { toast("That file is too large to be a library.", true); fileInput.value = ""; return; }
        rd = new FileReader();
        rd.onload = function (ev) {
          var lib = parseLibrary(String(ev.target.result || ""), f.name), nm, n;
          if (!lib) { toast("Not a NeuCurve library file.", true); return; }
          nm = addLibrary(lib.name, lib.presets);
          n = lib.presets.length;
          toast("Imported " + n + " preset" + (n === 1 ? "" : "s") + " into “" + nm + "”" + (lib.skipped ? " (" + lib.skipped + " skipped)" : ""));
        };
        rd.onerror = function () { toast("Could not read that file.", true); };
        rd.readAsText(f);
        fileInput.value = "";
      });
      document.body.appendChild(fileInput);
    }
    fileInput.click();
  }

  /* ---------- Preset Options menu: two new items on top ---------- */
  function closeMenu() {
    setTimeout(function () {
      var b = document.querySelector(".options-toggle-btn");
      if (b && document.querySelector(".options-dropdown-panel")) { b.click(); }
    }, 0);
  }
  var ICON_NEW = '<svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"></path><line x1="12" y1="11" x2="12" y2="16"></line><line x1="9.5" y1="13.5" x2="14.5" y2="13.5"></line></svg>';
  var ICON_IMP = '<svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"></path><polyline points="9 12.5 12 15.5 15 12.5"></polyline><line x1="12" y1="9.5" x2="12" y2="15.5"></line></svg>';
  function menuBtn(label, icon, fn) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "dropdown-item-btn svelte-q4fmpz nc-lib-item";
    b.innerHTML = icon + " <span>" + label + "</span>";
    b.addEventListener("click", function (e) { e.stopPropagation(); closeMenu(); fn(); });
    return b;
  }
  function inject() {
    var p = document.querySelector(".options-dropdown-panel"), box, div;
    if (!p || p.querySelector(".nc-lib-menu")) { return; }
    box = document.createElement("div"); box.className = "nc-lib-menu";
    box.appendChild(menuBtn("New library", ICON_NEW, openCreate));
    box.appendChild(menuBtn("Import library", ICON_IMP, openImport));
    div = document.createElement("div"); div.className = "dropdown-divider svelte-q4fmpz"; box.appendChild(div);
    p.insertBefore(box, p.firstChild);
  }

  /* ---------- watch the DOM (the grid is rebuilt by Svelte; the menu is created on open) ---------- */
  function tick() { queued = false; sync(); inject(); }
  function queue() { if (!queued) { queued = true; (window.requestAnimationFrame || setTimeout)(tick); } }
  function boot() {
    tick();
    try { new MutationObserver(queue).observe(document.body, { childList: true, subtree: true }); } catch (e) { }
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", boot); } else { boot(); }

  window.NCLibrary = { switchTo: switchTo, create: function (n) { return addLibrary(n, []); }, list: function () { var r = load(); return r.order.map(function (id) { return { id: id, name: r.libs[id].name, active: id === r.active }; }); } };
})();
