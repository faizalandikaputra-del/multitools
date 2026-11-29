/* Multi Tool - mt-tools-layout.js
   Settings > Appearance > "Tab layout": Normal (all cards stacked, as before) or Compact (a row of icon buttons;
   only the chosen card is shown below). Affects the tabs in COMPACT_TABS: Tools, Quick Comp Edit.
   - setting      localStorage mtx.toolsLayout = "compact" (absent = normal); chosen card index per tab in
                  mtx.toolsSel (Tools, kept for older saves) / mtx.toolsSel.<tab title>
   - hidden real controls (#mtt-layout-normal / #mtt-layout-compact) live in #settings-modal and are mirrored into the
     Settings window by js/mt-settings-remote.js, exactly like the Density cards in js/mt-pro.js
   - the icon bar is built from the capsule cards PanelRefinements already made (.ta-group): each card's own header icon
     and label are reused, so a new Tools section shows up here with no extra code
   - look: css/mt-tools-layout.css (Base + Material You). Load AFTER js/mt-newtools.js. ES5. */
(function () {
  "use strict";
  var root = document.documentElement, panel = document.getElementById("panel");
  var KEY = "mtx.toolsLayout", SEL = "mtx.toolsSel";
  function $(id) { return document.getElementById(id); }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) { } }
  function del(k) { try { localStorage.removeItem(k); } catch (e) { } }
  function qa(el, sel) { return Array.prototype.slice.call(el.querySelectorAll(sel)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function layout() { return get(KEY) === "compact" ? "compact" : "normal"; }
  function apply(v) { if (v === "compact") { root.setAttribute("data-mtt-layout", "compact"); } else { root.removeAttribute("data-mtt-layout"); } }
  apply(layout());   // first paint

  // Tabs whose cards can switch to the icon bar. A tab needs 2+ capsule cards (.ta-group) with an icon in each header.
  var COMPACT_TABS = ["Tools", "Quick Comp Edit"];
  function tabTitle() { var t = $("panel-title"); return t ? t.textContent : ""; }
  function isTools() { return COMPACT_TABS.indexOf(tabTitle()) >= 0; }
  function selKey() { var t = tabTitle(); return t === "Tools" ? SEL : SEL + "." + t; }
  // A card the user dragged onto the dynamic island is replaced in the tab by a ".mi-moved" row (js/mt-island-boxes.js).
  // It keeps its icon in the bar, so the bar always shows every card (pinned ones get a dot).
  function isMoved(g) { return !!(g.classList && g.classList.contains("mi-moved")); }
  function items(h) { return Array.prototype.slice.call(Element.prototype.querySelectorAll.call(h, ":scope > .ta-group, :scope > .mi-moved[data-box-moved]")); }
  function labelOf(g) {
    if (isMoved(g)) { var k = g.getAttribute("data-box-moved") || ""; return k.substring(k.indexOf("::") + 2); }
    var l = g.querySelector(".ta-group-label"); return l ? l.textContent.replace(/\s+/g, " ").trim() : "";
  }
  function iconOf(g) {
    var s = isMoved(g) ? g.__mtIcon : (g.querySelector(".ta-group-ico svg") || {}).outerHTML;
    return s ? s : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/></svg>';
  }
  function islandOn() { try { return !!(window.MTIsland && window.MTIsland.isEnabled && window.MTIsland.isEnabled()); } catch (e) { return false; } }

  // A card the bar had to open (it was collapsed) is closed again when it is deselected / the layout goes back to Normal.
  function openCard(g) {
    if (isMoved(g)) { return; }
    var body = g.querySelector(".ta-group-body"), head = g.querySelector(".ta-group-head");
    if (g.classList.contains("is-open")) { if (body) { body.style.maxHeight = "none"; } return; }
    g.setAttribute("data-mtt-opened", "1");
    g.classList.add("is-open");
    if (body) { body.style.maxHeight = "none"; body.setAttribute("aria-hidden", "false"); }
    if (head) { head.setAttribute("aria-expanded", "true"); }
  }
  function restoreCard(g) {
    if (isMoved(g) || g.getAttribute("data-mtt-opened") !== "1") { return; }
    var body = g.querySelector(".ta-group-body"), head = g.querySelector(".ta-group-head");
    g.removeAttribute("data-mtt-opened");
    g.classList.remove("is-open");
    if (body) { body.style.maxHeight = "0px"; body.setAttribute("aria-hidden", "true"); }
    if (head) { head.setAttribute("aria-expanded", "false"); }
  }

  function host() { var g = panel && panel.querySelector(".ta-group, .mi-moved[data-box-moved]"); return g ? g.parentNode : null; }

  function select(h, i) {
    var groups = items(h), btns = qa(h, ":scope > .mtt-bar .mtt-ico"), k;
    if (i < 0 || i >= groups.length) { i = 0; }
    for (k = 0; k < groups.length; k++) {
      var on = k === i;
      groups[k].classList.toggle("mtt-on", on);
      if (on) { openCard(groups[k]); } else { restoreCard(groups[k]); }
      if (btns[k]) { btns[k].setAttribute("aria-selected", on ? "true" : "false"); btns[k].tabIndex = on ? 0 : -1; }
    }
    set(selKey(), i);
  }

  function teardown(h) {
    var bar = h.querySelector(":scope > .mtt-bar");
    if (bar) { bar.parentNode.removeChild(bar); }
    h.classList.remove("mtt-host");
    items(h).forEach(function (g) { g.classList.remove("mtt-on"); restoreCard(g); });
  }

  function enhance() {
    var h = host();
    if (!h || !isTools()) { return; }
    if (layout() !== "compact") { teardown(h); return; }
    var groups = items(h);
    if (!groups.length) { return; }
    var sig = groups.map(labelOf).join("|"), bar = h.querySelector(":scope > .mtt-bar");
    if (bar && bar.getAttribute("data-sig") === sig) { return; }
    var cur = parseInt(get(selKey()), 10);
    if (!isFinite(cur) || cur < 0 || cur >= groups.length) { cur = 0; }
    if (bar) { bar.parentNode.removeChild(bar); }
    bar = document.createElement("div");
    bar.className = "mtt-bar";
    bar.setAttribute("role", "tablist");
    bar.setAttribute("aria-label", tabTitle());
    bar.setAttribute("data-sig", sig);
    bar.innerHTML = groups.map(function (g, i) {
      var name = esc(labelOf(g)), pin = isMoved(g);
      return '<button type="button" class="mtt-ico' + (pin ? " is-pinned" : "") + '" role="tab" aria-selected="false" data-i="' + i + '" style="--i:' + i + '" title="' + name + (pin ? " (in the island)" : "") + '" aria-label="' + name + (pin ? ", in the island" : "") + '">' + iconOf(g) + "</button>";
    }).join("");
    bar.addEventListener("click", function (e) {
      var b = e.target; while (b && b !== bar && !(b.classList && b.classList.contains("mtt-ico"))) { b = b.parentNode; }
      if (b && b !== bar) { select(h, parseInt(b.getAttribute("data-i"), 10)); }
    });
    // Drag an icon onto the dynamic island = the whole card moves there (js/mt-island-boxes.js, same as dragging its header in the Normal layout).
    // Only cards that are in the tab can be dragged; a pinned one (dot) is brought back from the island or from the row below the bar.
    bar.addEventListener("dragstart", function (e) {
      var b = e.target, g, key;
      while (b && b !== bar && !(b.classList && b.classList.contains("mtt-ico"))) { b = b.parentNode; }
      if (!b || b === bar) { return; }
      g = items(h)[parseInt(b.getAttribute("data-i"), 10)];
      key = g && !isMoved(g) ? g.getAttribute("data-box-key") : "";
      if (!key || !window.MTBoxes || !islandOn()) { e.preventDefault(); return; }
      openCard(g);                                                           // it must be open when it lands in the island (closed again if the drag is cancelled: select() does that)
      try { e.dataTransfer.setData(window.MTBoxes.mime || "text/mt-box", key); e.dataTransfer.setData("text/plain", labelOf(g)); e.dataTransfer.effectAllowed = "move"; } catch (er) { }
      root.classList.add("mt-dragging-tool");
    });
    bar.addEventListener("dragend", function () { root.classList.remove("mt-dragging-tool"); });
    bar.addEventListener("keydown", function (e) {   // arrow keys move between the icons, like any tab list
      var d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
      if (!d) { return; }
      var n = groups.length, next = ((parseInt(get(selKey()), 10) || 0) + d + n) % n;
      e.preventDefault(); select(h, next);
      var nb = qa(bar, ".mtt-ico")[next]; if (nb) { nb.focus(); }
    });
    qa(bar, ".mtt-ico").forEach(function (b) { b.draggable = !b.classList.contains("is-pinned"); });
    h.classList.add("mtt-host");
    h.insertBefore(bar, h.firstChild);
    // Entrance: the icons pop in one after another (css .mtt-bar.is-fresh). The class is dropped afterwards so a held
    // animation never overrides the hover / press transforms.
    bar.classList.add("is-fresh");
    setTimeout(function () { bar.classList.remove("is-fresh"); }, 420 + groups.length * 28);
    select(h, cur);
  }

  /* Mouse wheel over the icon boxes = pick the next / previous tool (Tools + Quick Comp Edit, Compact layout).
     Wheel down = next box, wheel up = previous box, stops at the first / last box (no wrap). One notch = one box;
     touchpad deltas are collected until ~55px = one box. Wheel over the card below the boxes still scrolls the panel.
     Registered on window in the capture phase (like js/tab-wheel.js) so smooth-scroll.js never sees the event. */
  var WH_STEP = 55, WH_COOLDOWN = 90, WH_RESET = 260, whAcc = 0, whLastEvt = 0, whLastStep = 0;
  window.addEventListener("wheel", function (e) {
    var t = e.target;
    if (e.ctrlKey || !t || !t.closest) { return; }
    var bar = t.closest(".mtt-bar");
    if (!bar || !bar.parentNode) { return; }
    try { window.dispatchEvent(new Event("mt-wheel-activity")); } catch (eAct) { }
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) { e.stopImmediatePropagation(); }

    var dy = e.deltaY || e.deltaX || 0;
    if (e.deltaMode === 1) { dy *= 33; } else if (e.deltaMode === 2) { dy *= 300; }
    if (!dy) { return; }
    var now = Date.now();
    if (now - whLastEvt > WH_RESET || (whAcc && (whAcc > 0) !== (dy > 0))) { whAcc = 0; }
    whLastEvt = now;
    whAcc += dy;
    if (Math.abs(whAcc) < WH_STEP) { return; }
    if (now - whLastStep < WH_COOLDOWN) { whAcc = 0; return; }

    var btns = qa(bar, ".mtt-ico"), cur = -1, i;
    for (i = 0; i < btns.length; i++) { if (btns[i].getAttribute("aria-selected") === "true") { cur = i; break; } }
    var next = cur + (whAcc > 0 ? 1 : -1);
    whAcc = 0;
    if (next < 0 || next >= btns.length) { return; }   // already at the first / last box
    whLastStep = now;
    select(bar.parentNode, next);
  }, { passive: false, capture: true });

  // A card went to / came back from the island: update the icons in place (no rebuild, so no pop-in animation) and keep the picked card.
  window.addEventListener("mt-boxes-changed", function () {
    var h = isTools() ? host() : null, bar = h && h.querySelector(":scope > .mtt-bar"), list, btns, k, cur;
    if (!h || layout() !== "compact") { return; }
    if (!bar) { schedule(); return; }
    list = items(h); btns = qa(bar, ".mtt-ico");
    if (list.length !== btns.length) { bar.parentNode.removeChild(bar); schedule(); return; }
    for (k = 0; k < list.length; k++) {
      var pin = isMoved(list[k]), name = labelOf(list[k]);
      btns[k].classList.toggle("is-pinned", pin);
      btns[k].draggable = !pin;
      btns[k].title = name + (pin ? " (in the island)" : "");
      btns[k].setAttribute("aria-label", name + (pin ? ", in the island" : ""));
    }
    cur = parseInt(get(selKey()), 10);
    select(h, isFinite(cur) ? cur : 0);
  });

  // The tab is rebuilt on every tab switch, and mt-newtools.js renames / rebuilds some cards a moment later: run again.
  var timers = [];
  function schedule() {
    timers.forEach(clearTimeout); timers = [];
    [0, 120, 450].forEach(function (ms) { timers.push(setTimeout(function () { try { enhance(); } catch (e) { if (window.console) { console.warn("mt-tools-layout:", e); } } }, ms)); });
  }
  if (panel) { try { new MutationObserver(schedule).observe(panel, { childList: true }); } catch (e) { } }

  /* ---------------- hidden real controls (mirrored by mt-settings-remote.js) ---------------- */
  function buildControls() {
    var box = document.querySelector("#settings-modal .modal");
    if (!box || $("mtt-fields")) { return; }
    var d = document.createElement("div"); d.id = "mtt-fields"; d.hidden = true;
    d.innerHTML =
      '<button type="button" role="radio" aria-checked="false" id="mtt-layout-normal">Normal</button>' +
      '<button type="button" role="radio" aria-checked="false" id="mtt-layout-compact">Compact</button>';
    box.appendChild(d);
  }
  function syncControls() {
    var v = layout(), a = $("mtt-layout-normal"), b = $("mtt-layout-compact");
    if (a) { a.setAttribute("aria-checked", v === "normal" ? "true" : "false"); }
    if (b) { b.setAttribute("aria-checked", v === "compact" ? "true" : "false"); }
  }
  function choose(v) {
    if (v === "compact") { set(KEY, "compact"); } else { del(KEY); }
    apply(v); syncControls(); schedule();
  }
  buildControls();
  syncControls();
  if ($("mtt-layout-normal")) { $("mtt-layout-normal").addEventListener("click", function () { choose("normal"); }); }
  if ($("mtt-layout-compact")) { $("mtt-layout-compact").addEventListener("click", function () { choose("compact"); }); }
  schedule();
})();
