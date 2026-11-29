/* Multi Tool - mt-island-boxes.js (v5: BOXES IN THE ISLAND = a live COPY, the box stays in its tab; v5: the x is part of the header row)
   Every box (".ta-group" card, built by PanelRefinements.groupifyTaSections) of a tab listed in PIN_TABS can be dragged onto the dynamic island
   (by its header in the Normal layout, by its icon in the Compact layout, js/mt-tools-layout.js).
   v4: the box is NOT moved any more. The tab keeps its own box, so the feature stays usable there. The island gets a second, fresh instance of the same
   box, built with __MT.renderDetached(tabId) (own handlers, own polling). The x button in the island removes the copy. The list of pinned boxes is
   remembered (key mtx.island.boxes) and rebuilt at start; turning the island off in Settings removes the copies (the list stays), turning it on brings them back.
   Why a shim on the detached root: the tab modules read their inputs with wrap.querySelector("#id") on the element they built. Once a copy has left that
   element the lookup would fail, so the detached root gets a querySelector / querySelectorAll that also searches the copies taken from it.
   Hooks:  main.js renderTab() -> MTBoxes.afterRender(tabId, built)      (makes the headers draggable, after groupifyTaSections, before FormState.restore)
           main.js __MT.renderDetached(tabId) -> builds the island copies (Tools, Quick Comp Edit)
           js/mt-island.js -> MTIsland.boxHost(), MTIsland.boxesChanged(n), MTIsland.isEnabled(); drop of "text/mt-box" calls MTBoxes.pin(key)
           event window "mt-boxes-changed" -> js/mt-tools-layout.js redraws the dot on the Compact icons
   Other tabs: add the tab id to PIN_TABS and teach __MT.renderDetached to build that tab. Chromium-74 safe (no optional chaining, no flex gap). */
(function () {
  "use strict";
  var KEY = "mtx.island.boxes", MIME = "text/mt-box";
  var PIN_TABS = { "tools": 1, "quick-comp-edit": 1 };
  var pinned = [], hosted = {}, known = {}, started = false;

  function load() { try { var a = JSON.parse(localStorage.getItem(KEY) || "[]"); pinned = (Object.prototype.toString.call(a) === "[object Array]") ? a.filter(function (x) { return typeof x === "string"; }) : []; } catch (e) { pinned = []; } }
  function save() { try { if (pinned.length) { localStorage.setItem(KEY, JSON.stringify(pinned)); } else { localStorage.removeItem(KEY); } } catch (e) { } }
  function isle() { return window.MTIsland || null; }
  function enabled() { var i = isle(); return !!(i && i.isEnabled && i.isEnabled()); }
  function toast(m, bad) { try { window.__MT.toast(m, !!bad); } catch (e) { } }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (html) { e.innerHTML = html; } return e; }
  function count() { var n = 0, k; for (k in hosted) { if (hosted.hasOwnProperty(k)) { n++; } } return n; }
  function changed() { try { window.dispatchEvent(new Event("mt-boxes-changed")); } catch (e) { } }      // js/mt-tools-layout.js redraws the Compact icons
  function islandChanged() { var i = isle(); if (i && i.boxesChanged) { i.boxesChanged(count()); } }

  function keyOf(tabId, group) {
    var l = group.querySelector(".ta-group-label"), t = l ? l.textContent : "";
    return tabId + "::" + t.replace(/\s+/g, " ").trim().replace(/\s*\(\d+\)\s*$/, "");
  }
  function labelOf(key) { return key.substring(key.indexOf("::") + 2); }
  function tabOf(key) { return key.substring(0, key.indexOf("::")); }

  /* ---- shim: a detached root can still find the elements of the copies taken out of it ---- */
  function shim(root) {
    if (!root || root.__mtBoxShim) { return; }
    root.__mtBoxShim = 1;
    var q = root.querySelector, qa = root.querySelectorAll;
    root.querySelector = function (s) {
      var r = q.call(this, s), k, g;
      if (r) { return r; }
      for (k in known) { if (!known.hasOwnProperty(k)) { continue; } g = known[k]; if (this.contains(g)) { continue; } if (g.__mtRoot !== this) { continue; } if (g.matches(s)) { return g; } r = q.call(g, s); if (r) { return r; } }
      return null;
    };
    root.querySelectorAll = function (s) {
      var out = Array.prototype.slice.call(qa.call(this, s)), k, g;
      for (k in known) { if (!known.hasOwnProperty(k)) { continue; } g = known[k]; if (this.contains(g)) { continue; } if (g.__mtRoot !== this) { continue; } if (g.matches(s)) { out.push(g); } out = out.concat(Array.prototype.slice.call(g.querySelectorAll(s))); }
      return out;
    };
  }

  /* ---- drag source: the header of every box in the tab ---- */
  function decorate(group, key) {
    var head = group.querySelector(".ta-group-head");
    group.setAttribute("data-box-key", key);
    if (!head || head.__mtDrag) { return; }
    head.__mtDrag = 1; head.draggable = true;
    head.addEventListener("dragstart", function (e) {
      try { e.dataTransfer.setData(MIME, key); e.dataTransfer.setData("text/plain", labelOf(key)); e.dataTransfer.effectAllowed = "copy"; } catch (er) { }
      document.documentElement.classList.add("mt-dragging-tool");
    });
    head.addEventListener("dragend", function () { document.documentElement.classList.remove("mt-dragging-tool"); });
  }

  /* the copy in the island is always shown open (its header does not collapse it) */
  function openBox(g) {
    var body = g.querySelector(".ta-group-body"), head = g.querySelector(".ta-group-head");
    g.classList.add("is-open");
    if (body) { body.style.maxHeight = "none"; body.setAttribute("aria-hidden", "false"); }
    if (head) { head.setAttribute("aria-expanded", "true"); }
  }

  /* a copy shares ids with the box in the tab, so label[for] would reach the tab's input: wrapped inputs need no "for", others get a click that focuses the copy's own input */
  function ownLabels(group) {
    var ls = Element.prototype.querySelectorAll.call(group, "label[for]"), i, id, inp;
    for (i = 0; i < ls.length; i++) {
      id = ls[i].getAttribute("for"); inp = null;
      try { inp = group.querySelector("#" + id.replace(/([^\w-])/g, "\\$1")); } catch (e) { inp = null; }
      if (!inp) { continue; }
      ls[i].removeAttribute("for");
      if (!ls[i].contains(inp)) { (function (lb, el) { lb.addEventListener("click", function () { try { el.focus(); } catch (e) { } }); })(ls[i], inp); }
    }
  }

  /* ---- island side ---- */
  function host(group, key) {
    var i = isle(), box, rm, head, h = i && i.boxHost ? i.boxHost() : null;
    if (!h) { return false; }
    box = el("div", "mi-box"); rm = el("span", "mi-boxrm", '<svg viewBox="0 0 24 24" width="10" height="10" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>');
    rm.setAttribute("role", "button"); rm.tabIndex = 0; rm.title = "Remove from the island"; rm.setAttribute("aria-label", "Remove " + labelOf(key) + " from the island");
    rm.addEventListener("click", function (e) { e.stopPropagation(); unpin(key); });
    rm.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); unpin(key); } });
    box.setAttribute("data-box-copy", key);
    openBox(group); ownLabels(group);
    box.appendChild(group);
    head = group.querySelector(".ta-group-head");                        // the x sits in the header row (icon, name, chevron, x), so it shares the row's centre line
    if (head) { head.appendChild(rm); } else { box.appendChild(rm); }
    box.addEventListener("keydown", function (e) { if (e.key !== "Escape") { e.stopPropagation(); } });      // typing in a field must not trigger panel shortcuts
    h.appendChild(box);
    known[key] = group; hosted[key] = box;
    islandChanged();
    return true;
  }

  /* a fresh instance of the tab, built off screen; cache = one build per tab for a batch of boxes */
  function copyOf(key, cache) {
    var tabId = tabOf(key), b = cache[tabId], groups, i;
    if (b === undefined) {
      b = null;
      try { if (window.__MT && window.__MT.renderDetached) { b = window.__MT.renderDetached(tabId) || null; } } catch (e) { b = null; }
      if (b) { try { if (tabId === "tools" && window.MTNewTools) { window.MTNewTools.enhanceIn(b); } } catch (e2) { } shim(b); }   // fills the shell cards (Motion Tile Generator, Stagger Pro...) before the key lookup
      cache[tabId] = b;
    }
    if (!b) { return null; }
    groups = Element.prototype.querySelectorAll.call(b, ":scope > .ta-group");
    for (i = 0; i < groups.length; i++) { if (keyOf(tabId, groups[i]) === key) { groups[i].__mtRoot = b; return groups[i]; } }
    return null;
  }

  function pin(key) {
    var g, i = isle();
    if (!key || key.indexOf("::") < 0 || !PIN_TABS[tabOf(key)]) { return false; }
    if (!enabled()) { toast("Turn on the dynamic island in Settings first.", true); return false; }
    if (hosted[key]) { toast("Already pinned."); return false; }
    g = copyOf(key, {});
    if (!g) { toast("That box is not available.", true); return false; }
    if (!host(g, key)) { return false; }
    if (pinned.indexOf(key) < 0) { pinned.push(key); save(); }
    if (i && i.focusBoxes) { i.focusBoxes(); }
    changed();
    return true;
  }

  function removeBox(key) {
    var box = hosted[key];
    if (!box) { return; }
    delete hosted[key]; delete known[key];
    if (box.parentNode) { box.parentNode.removeChild(box); }
  }

  function unpin(key) {
    var at = pinned.indexOf(key);
    if (at >= 0) { pinned.splice(at, 1); save(); }
    removeBox(key);
    islandChanged(); changed();
  }

  /* island turned off: the copies go (the remembered list stays); turned on again: copies are rebuilt for the remembered list */
  function sync() {
    var k, cache = {}, g, n;
    if (!enabled()) { for (k in hosted) { if (hosted.hasOwnProperty(k)) { removeBox(k); } } islandChanged(); changed(); return; }
    for (n = 0; n < pinned.length; n++) {
      if (hosted[pinned[n]]) { continue; }
      g = copyOf(pinned[n], cache);
      if (g) { host(g, pinned[n]); }
    }
    changed();
  }

  /* ---- called for every tab render: only makes the headers draggable (the tab keeps its boxes) ---- */
  function afterRender(tabId, built) {
    var groups, i;
    if (!PIN_TABS[tabId] || !built) { return; }
    groups = Element.prototype.querySelectorAll.call(built, ":scope > .ta-group");
    for (i = 0; i < groups.length; i++) { decorate(groups[i], keyOf(tabId, groups[i])); }
  }

  function start() {
    if (started) { return; } started = true; load();
    if (pinned.length) { sync(); }
  }

  window.MTBoxes = { pin: pin, unpin: unpin, afterRender: afterRender, sync: sync, count: count, mime: MIME, isPinned: function (k) { return !!hosted[k]; } };
  function boot() { setTimeout(start, 700); }                                                      // after main.js and mt-island.js have built their UI
  if (document.readyState === "complete") { boot(); } else { window.addEventListener("load", boot); }
})();
