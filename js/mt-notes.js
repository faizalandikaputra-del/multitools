/* Notes tab + quick-note box.
   One note list for three places: the Notes tab (this file), the quick-note box (the round button, bottom left of the panel),
   and the Notes card on the idle screen (js/mt-idle-focus.js). They all read and write the same list through
   window.__mtNoteApi (key mtx.noteList; the first note is also mtx.notes, the one edited in Settings). A write from one place
   fires "mt-notes-changed" and the other places redraw, so a note typed on the idle screen shows up here and the other way round.
   The list is also backed up to Documents/MyMultitoolExtension/DailyTasks.json by mt-idle-focus.js.
   Extra keys per note: u (last edit time), p (pinned). Keys: mtx.noteFab ("0" hides the round button), mtx.noteDraft (unsaved quick note).
   Host calls: none. */
(function () {
  "use strict";
  var P = "mtx.";
  function ls(k) { try { return localStorage.getItem(P + k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(P + k, v); } catch (e) { } }
  function lsDel(k) { try { localStorage.removeItem(P + k); } catch (e) { } }
  function api() { return window.__mtNoteApi || null; }
  function $(id) { return document.getElementById(id); }

  var ICON_NOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8.5L19 7.5V21H6z"/><path d="M14 3v5h5M9.5 12.5h6M9.5 16.5h4"/></svg>';
  var ICON_PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4.2L16.2 4.6a1.8 1.8 0 0 1 2.6 0l.6.6a1.8 1.8 0 0 1 0 2.6L8.2 19z"/><path d="M14.5 6.5l3 3"/></svg>';
  var ICON_SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';
  var ICON_PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  var ICON_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICON_TEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.5 9.5V8.5h7v1M12 8.5v7M10.5 15.5h3"/></svg>';
  var ICON_PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4h6l-1 6 3 3H7l3-3z"/><path d="M12 13v7"/></svg>';
  var ICON_TRASH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/></svg>';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function when(u) {
    if (!u) { return ""; }
    var d = new Date(u), n = new Date(), day = 86400000, a = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), b = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
    if (a === b) { return two(d.getHours()) + ":" + two(d.getMinutes()); }
    if (b - a === day) { return "Yesterday"; }
    return d.getDate() + " " + MON[d.getMonth()] + (d.getFullYear() !== n.getFullYear() ? " " + d.getFullYear() : "");
  }
  function sorted(list) {
    return list.map(function (n, i) { return { n: n, i: i }; }).sort(function (x, y) {
      if (x.n.p !== y.n.p) { return y.n.p - x.n.p; }
      if (x.n.u !== y.n.u) { return y.n.u - x.n.u; }
      return y.i - x.i;
    }).map(function (o) { return o.n; });
  }
  function fit(ta) { ta.style.height = "auto"; var h = ta.scrollHeight; if (h) { ta.style.height = Math.min(h + 2, 220) + "px"; } }
  function changed(src) { try { document.dispatchEvent(new CustomEvent("mt-notes-changed", { detail: { src: src } })); } catch (e) { } }

  // ================= Notes tab =================
  var tabState = null;   // the live tab (only one panel exists at a time)

  function renderTab() {
    var A = api(), wrap = document.createElement("div"), query = "", lastKey = null;
    wrap.className = "nt2";
    wrap.innerHTML =
      '<div class="nt2-top">' +
        '<label class="nt2-search">' + ICON_SEARCH +
          '<input type="text" id="nt2-search" placeholder="Search notes" autocomplete="off" spellcheck="false" data-no-restore="">' +
          '<button class="nt2-clear" id="nt2-clear" type="button" aria-label="Clear search" hidden>' + ICON_X + "</button>" +
        "</label>" +
        '<button class="nt2-new" id="nt2-new" type="button" title="New note" aria-label="New note">' + ICON_PLUS + "</button>" +
      "</div>" +
      '<ul class="nt2-list" id="nt2-list"></ul>' +
      '<p class="nt2-empty" id="nt2-empty" hidden></p>' +
      '<div class="nt2-foot">' +
        '<span class="nt2-count" id="nt2-count"></span>' +
      "</div>" +
      '<label class="switch-row nt2-switch" for="nt2-fab"><span>Quick note button</span><input type="checkbox" id="nt2-fab" data-no-restore=""><span class="switch-track"></span></label>' +
      '<p class="nt2-sync">Same notes as the idle screen.</p>';
    var ul = wrap.querySelector("#nt2-list"), empty = wrap.querySelector("#nt2-empty"), count = wrap.querySelector("#nt2-count"),
        search = wrap.querySelector("#nt2-search"), clear = wrap.querySelector("#nt2-clear"), add = wrap.querySelector("#nt2-new"), fab = wrap.querySelector("#nt2-fab");
    if (!A) { empty.hidden = false; empty.textContent = "Notes need the idle screen module. Reload the panel."; add.disabled = true; return wrap; }

    /* ---- Copy ----
       After Effects can swallow Ctrl+C / Ctrl+X inside a panel text box, so copying to paste into a Text layer failed.
       Copy button + manual Ctrl/Cmd+C, X, A below do not depend on After Effects passing the key on. */
    function legacyCopyText(text) {
      var ta = document.createElement("textarea"), prev = document.activeElement, ok = false;
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      try { if (prev && prev.focus) { prev.focus(); } } catch (e2) { }
      return ok;
    }
    function copyText(text, done) {
      var finished = false;
      function fin(ok) { if (finished) { return; } finished = true; if (ok && done) { done(); } }
      if (legacyCopyText(text)) { fin(true); return; }                       // sync path first: keeps the user gesture
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(function () { fin(true); }, function () { fin(false); }); return; }
      } catch (e) { }
      fin(false);
    }
    function notify(msg, bad) { try { if (window.__MT && window.__MT.toast) { window.__MT.toast(msg, !!bad); } } catch (eT) { } }
    // Sets Source Text on the selected Text layer(s) in After Effects (jsx/host.jsx NOTES_applyToTextLayers).
    function sendToText(text, btn) {
      var B = window.__MT && window.__MT.Bridge;
      if (!B) { notify("Open this panel inside After Effects to use it.", true); return; }
      if (btn.disabled) { return; }
      btn.disabled = true; btn.classList.add("is-busy");
      B.call("NOTES_applyToTextLayers", [text]).then(function (res) {
        btn.disabled = false; btn.classList.remove("is-busy");
        if (!res) { return; }
        notify(res.message || (res.ok ? "Done." : "Could not set the text."), !res.ok);
        if (res.ok && !(res.data && res.data.skipped)) { flashRow(btn.closest(".nt2-row"), true); }
      }, function () { btn.disabled = false; btn.classList.remove("is-busy"); notify("Could not reach After Effects.", true); });
    }
    function flashRow(li, silent) {
      if (!silent) { notify("Notes text copied", false); }
      if (!li) { return; }
      li.classList.add("is-copied"); setTimeout(function () { li.classList.remove("is-copied"); }, 650);
    }
    var lastRow = null;                                           // note the pointer / focus last touched: Ctrl+C with no selection copies that note
    function rowOfNode(n) { return n && n.closest ? n.closest(".nt2-row") : null; }
    wrap.addEventListener("mousedown", function (e) { var r = rowOfNode(e.target); if (r) { lastRow = r; } }, true);
    wrap.addEventListener("focusin", function (e) { var r = rowOfNode(e.target); if (r) { lastRow = r; } });
    /* Ctrl/Cmd+C copies the selected part; with nothing selected it copies the WHOLE note, so a note can go straight into a Text layer.
       mt-hotkeys.js (capture) handles the "something selected" case first; this runs for the rest. */
    function noteKeys(e) {
      if (e.defaultPrevented || e.altKey || e.shiftKey || !(e.ctrlKey || e.metaKey)) { return; }
      var ta = e.target, k = String(e.key || "").toLowerCase();
      if (!ta || ta.tagName !== "TEXTAREA" || !ul.contains(ta)) { return; }
      var a = ta.selectionStart, b = ta.selectionEnd, has = typeof a === "number" && b > a, li = rowOfNode(ta);
      if (k === "a") { e.preventDefault(); ta.select(); }
      else if (k === "c") { e.preventDefault(); copyText(has ? ta.value.slice(a, b) : ta.value, function () { flashRow(li); }); }
      else if (k === "x" && has) {
        e.preventDefault();
        copyText(ta.value.slice(a, b), function () {
          ta.value = ta.value.slice(0, a) + ta.value.slice(b); ta.selectionStart = ta.selectionEnd = a;
          try { ta.dispatchEvent(new Event("input", { bubbles: true })); } catch (e3) { }
        });
      }
    }
    // Focus is not inside a note box (clicked the card edge, the time, an icon): Ctrl+C copies the last note touched.
    function docKeys(e) {
      if (!wrap.isConnected || e.defaultPrevented || e.altKey || e.shiftKey || !(e.ctrlKey || e.metaKey) || String(e.key || "").toLowerCase() !== "c") { return; }
      var t = e.target, tag = t && t.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT" || (t && t.isContentEditable)) { return; }
      if (!lastRow || !lastRow.isConnected || !ul.contains(lastRow)) { return; }
      try { if (String(window.getSelection())) { return; } } catch (e0) { }       // plain text selected somewhere: leave the normal copy alone
      var ta = lastRow.querySelector(".nt2-ta"); if (!ta || !ta.value) { return; }
      e.preventDefault(); copyText(ta.value, function () { flashRow(lastRow); });
    }
    if (window.__mtNotesDocKeys) { document.removeEventListener("keydown", window.__mtNotesDocKeys, true); }
    window.__mtNotesDocKeys = docKeys; document.addEventListener("keydown", docKeys, true);
    function typing() { var a = document.activeElement; return !!a && a.tagName === "TEXTAREA" && ul.contains(a); }
    function buildRow(n) {
      var li = document.createElement("li"); li.className = "nt2-row" + (n.p ? " is-pinned" : ""); li.setAttribute("data-id", n.id);
      li.innerHTML =
        '<div class="nt2-head"><span class="nt2-time"></span>' +
          '<button class="nt2-ib nt2-send" type="button" aria-label="Put note in the selected Text layer" title="Put the selected part of this note (or the whole note) in the selected Text layer">' + ICON_TEXT + "</button>" +
          '<button class="nt2-ib nt2-pin" type="button" aria-label="Pin note" title="Pin to top">' + ICON_PIN + "</button>" +
          '<button class="nt2-ib nt2-del" type="button" aria-label="Delete note" title="Delete note">' + ICON_TRASH + "</button></div>" +
        '<textarea class="nt2-ta" rows="1" spellcheck="false" placeholder="Write a note" aria-label="Note" data-no-restore=""></textarea>';
      li.querySelector(".nt2-ta").maxLength = A.len;
      return li;
    }
    function draw(force) {
      var all = A.read(), q = query.trim().toLowerCase(), view = sorted(all).filter(function (n) { return !q || n.t.toLowerCase().indexOf(q) >= 0; }), key = view.map(function (n) { return n.id + (n.p ? "*" : ""); }).join(",");
      count.textContent = all.length + " / " + A.max;
      add.disabled = all.length >= A.max;
      empty.hidden = view.length > 0;
      if (!view.length) { empty.textContent = all.length ? "No note matches “" + query.trim() + "”." : "No notes yet. Press + to write one."; }
      if (key !== lastKey && (force || !typing())) {
        while (ul.firstChild) { ul.removeChild(ul.firstChild); }
        view.forEach(function (n) { ul.appendChild(buildRow(n)); });
        lastKey = key;
      }
      Array.prototype.forEach.call(ul.children, function (li) {
        var id = li.getAttribute("data-id"), n = null, j, ta = li.querySelector(".nt2-ta");
        for (j = 0; j < all.length; j++) { if (all[j].id === id) { n = all[j]; break; } }
        if (!n) { return; }
        if (document.activeElement !== ta && ta.value !== n.t) { ta.value = n.t; }
        li.querySelector(".nt2-time").textContent = when(n.u);
        li.classList.toggle("is-pinned", !!n.p);
        li.querySelector(".nt2-pin").setAttribute("aria-pressed", n.p ? "true" : "false");
        fit(ta);
      });
    }
    function idOf(node) { var li = node && node.closest ? node.closest(".nt2-row") : null; return li ? li.getAttribute("data-id") : ""; }
    function mutate(id, fn) {
      var list = A.read(), k; for (k = 0; k < list.length; k++) { if (list[k].id === id) { break; } }
      if (k >= list.length) { return false; }
      fn(list, k); A.write(list, "tab"); return true;
    }

    add.addEventListener("click", function () {
      var list = A.read(); if (list.length >= A.max) { return; }
      try { if (document.activeElement && document.activeElement.blur) { document.activeElement.blur(); } } catch (e) { }
      list = A.read(); if (list.length >= A.max) { return; }
      if (query) { query = ""; search.value = ""; clear.hidden = true; }
      var n = { id: A.newId(list.length), t: "", u: Date.now(), p: 0 }; list.push(n); A.write(list, "tab");
      lastKey = null; draw(true);
      var ta = ul.querySelector('[data-id="' + n.id + '"] .nt2-ta'); if (ta) { ta.focus(); try { ta.scrollIntoView({ block: "nearest" }); } catch (e2) { } }
    });
    search.addEventListener("input", function () { query = search.value; clear.hidden = !query; lastKey = null; draw(true); });
    clear.addEventListener("click", function () { search.value = ""; query = ""; clear.hidden = true; lastKey = null; draw(true); search.focus(); });
    ul.addEventListener("input", function (e) {
      var ta = e.target, id = idOf(ta); if (!id || ta.tagName !== "TEXTAREA") { return; }
      mutate(id, function (list, k) { list[k].t = ta.value.slice(0, A.len); list[k].u = Date.now(); });
      var tm = ta.closest(".nt2-row").querySelector(".nt2-time"); if (tm) { tm.textContent = when(Date.now()); }
      fit(ta);
    });
    ul.addEventListener("focusout", function (e) {
      var ta = e.target, id = idOf(ta); if (!id || ta.tagName !== "TEXTAREA") { return; }
      setTimeout(function () {
        if (!ul.isConnected) { return; }
        if (!ta.value.trim()) { A.write(A.read().filter(function (n) { return n.id !== id; }), "tab"); }
        lastKey = null; if (!typing()) { draw(true); }
      }, 0);
    });
    /* Pressing the T button used to pull focus out of the note box: the focusout handler above then rebuilt the whole list, the button under the
       pointer was replaced before the click landed, and the click (plus the text selection) was lost. Keep focus where it is. */
    ul.addEventListener("mousedown", function (e) {
      var t = e.target && e.target.closest ? e.target.closest(".nt2-send") : null;
      if (t) { e.preventDefault(); }
    });
    ul.addEventListener("click", function (e) {
      var t = e.target.closest ? e.target.closest("button") : null, id = idOf(e.target); if (!t || !id) { return; }
      if (t.classList.contains("nt2-send")) {      // before the blur below; no clipboard involved
        var sta = t.closest(".nt2-row").querySelector(".nt2-ta"), stext = sta ? sta.value : "";
        // Text selected in the note: only that part goes to the layer (a textarea keeps its selection after the button takes focus). No selection: the whole note.
        try { if (sta && typeof sta.selectionStart === "number" && sta.selectionEnd > sta.selectionStart) { stext = sta.value.slice(sta.selectionStart, sta.selectionEnd); } } catch (eSel) { }
        if (!stext.trim()) { notify("This note is empty.", true); return; }
        sendToText(stext, t);
        return;
      }
      try { if (document.activeElement && document.activeElement.blur) { document.activeElement.blur(); } } catch (eB) { }
      if (t.classList.contains("nt2-del")) { A.write(A.read().filter(function (n) { return n.id !== id; }), "tab"); }
      else if (t.classList.contains("nt2-pin")) { mutate(id, function (list, k) { list[k].p = list[k].p ? 0 : 1; }); }
      else { return; }
      lastKey = null; draw(true);
    });
    ul.addEventListener("keydown", function (e) { noteKeys(e); });
    fab.checked = ls("noteFab") !== "0";
    fab.addEventListener("change", function () { if (fab.checked) { lsDel("noteFab"); } else { lsSet("noteFab", "0"); closeQuick(); } applyFab(); });

    tabState = { draw: draw, wrap: wrap };
    draw(true);
    setTimeout(function () { if (wrap.isConnected) { draw(true); } }, 60);   // heights need the panel in the page
    return wrap;
  }

  // ================= quick-note box (round button, any tab) =================
  var fabBtn = null, quick = null, quickTa = null, quickSave = null, quickMsg = null, quickCount = null;
  function quickOpen() { return !!quick && !quick.hidden; }
  function applyFab() {
    if (!fabBtn) { return; }
    var off = ls("noteFab") === "0" || document.body.classList.contains("is-idle") || !!document.querySelector("#panel .nt2");
    var up = !!$("main") && $("main").classList.contains("is-solid-tab");   // Expression Code / Animation Presets have a dock at the bottom
    fabBtn.hidden = off; if (off) { closeQuick(); } else { place(up); }
    if (tabState && tabState.wrap.isConnected) { var c = tabState.wrap.querySelector("#nt2-fab"); if (c) { c.checked = ls("noteFab") !== "0"; } }
  }
  // Keep the handle clear of the floating circles on Color Palette and Shape (they can be dragged anywhere): try slots going up the sidebar edge.
  function place(up) {
    if (!fabBtn || fabBtn.hidden) { return; }
    if (typeof up !== "boolean") { up = !!$("main") && $("main").classList.contains("is-solid-tab"); }
    var rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16, base = (up ? 4.7 : 0.7) * rem, step = 3.3 * rem, h = fabBtn.offsetHeight || 42, vh = window.innerHeight || 600, k, b = base;
    var rings = document.querySelectorAll('[class*="-fab-ring"], .cw-fab, .sh-fab'), rs = [], i;
    for (i = 0; i < rings.length; i++) { var q = rings[i].getBoundingClientRect(); if (q.width > 10) { rs.push(q); } }
    var left = fabBtn.getBoundingClientRect(), L = left.left - 1.9 * rem - 6, R = left.right + 1.9 * rem + 6;   // the handle grows toward the content on hover
    for (k = 0; k < 6; k++) {
      b = base + k * step; var top = vh - b - h, bot = vh - b, hit = false;
      for (i = 0; i < rs.length; i++) { if (rs[i].right > L && rs[i].left < R && rs[i].bottom > top - 6 && rs[i].top < bot + 6) { hit = true; break; } }
      if (!hit) { break; }
    }
    fabBtn.style.bottom = b + "px"; if (quick) { quick.style.bottom = (b + h + 8) + "px"; }
  }
  function updateQuick() {
    var A = api(), v = quickTa.value, full = A && A.read().length >= A.max;
    quickSave.disabled = !v.trim() || !A || full;
    quickCount.textContent = v.length ? v.length + " / " + (A ? A.len : 1000) : "";
    if (full) { quickMsg.textContent = "Notes are full. Delete one in the Notes tab."; } else if (quickMsg.getAttribute("data-t") !== "ok") { quickMsg.textContent = "Ctrl+Enter to save"; }
  }
  function closeQuick() { if (!quick || quick.hidden) { return; } quick.hidden = true; fabBtn.setAttribute("aria-expanded", "false"); }
  function openQuick() {
    if (!quick) { return; }
    quick.hidden = false; fabBtn.setAttribute("aria-expanded", "true");
    quickMsg.setAttribute("data-t", ""); if (!quickTa.value) { quickTa.value = ls("noteDraft") || ""; }
    updateQuick(); fit(quickTa); setTimeout(function () { try { quickTa.focus(); } catch (e) { } }, 30);
  }
  function saveQuick() {
    var A = api(), t = quickTa.value.trim(); if (!A || !t) { return; }
    var list = A.read(); if (list.length >= A.max) { updateQuick(); return; }
    list.push({ id: A.newId(list.length), t: t.slice(0, A.len), u: Date.now(), p: 0 }); A.write(list, "quick");
    quickTa.value = ""; lsDel("noteDraft"); fit(quickTa);
    quickMsg.setAttribute("data-t", "ok"); quickMsg.textContent = "Saved";
    quickSave.disabled = true; quickCount.textContent = "";
    clearTimeout(saveQuick.t); saveQuick.t = setTimeout(function () { quickMsg.setAttribute("data-t", ""); if (quickOpen()) { updateQuick(); } }, 1400);
    try { quickTa.focus(); } catch (e) { }
  }
  function buildQuick() {
    if ($("nt-fab")) { return; }
    fabBtn = document.createElement("button"); fabBtn.id = "nt-fab"; fabBtn.className = "nt-fab"; fabBtn.type = "button";
    fabBtn.setAttribute("aria-label", "Quick note"); fabBtn.setAttribute("aria-expanded", "false"); fabBtn.title = "Quick note"; fabBtn.innerHTML = ICON_PEN;
    quick = document.createElement("div"); quick.id = "nt-quick"; quick.className = "nt-quick"; quick.hidden = true; quick.setAttribute("role", "dialog"); quick.setAttribute("aria-label", "Quick note");
    quick.innerHTML =
      '<textarea class="nt-quick-ta" rows="3" spellcheck="false" placeholder="Write a note, it also shows on the idle screen" aria-label="Quick note" data-no-restore=""></textarea>' +
      '<div class="nt-quick-bar"><span class="nt-quick-msg"></span><span class="nt-quick-count"></span>' +
      '<button class="nt-quick-save" type="button">Save note</button></div>';
    quickTa = quick.querySelector(".nt-quick-ta"); quickSave = quick.querySelector(".nt-quick-save"); quickMsg = quick.querySelector(".nt-quick-msg"); quickCount = quick.querySelector(".nt-quick-count");
    var A = api(); if (A) { quickTa.maxLength = A.len; }
    document.body.appendChild(quick); document.body.appendChild(fabBtn);
    fabBtn.addEventListener("click", function () { if (quickOpen()) { closeQuick(); } else { openQuick(); } });
    quickSave.addEventListener("click", saveQuick);
    quickTa.addEventListener("input", function () { quickMsg.setAttribute("data-t", ""); if (quickTa.value) { lsSet("noteDraft", quickTa.value); } else { lsDel("noteDraft"); } fit(quickTa); updateQuick(); });
    quickTa.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeQuick(); try { fabBtn.focus(); } catch (e1) { } e.stopPropagation(); return; }
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); saveQuick(); }
    });
    document.addEventListener("mousedown", function (e) {
      if (!quickOpen()) { return; }
      if (quick.contains(e.target) || fabBtn.contains(e.target)) { return; }
      closeQuick();
    }, true);
    document.addEventListener("mt-notes-changed", function (e) { if (quickOpen() && !(e.detail && e.detail.src === "quick")) { updateQuick(); } });
    try { new MutationObserver(applyFab).observe(document.body, { attributes: true, attributeFilter: ["class"] }); } catch (e2) { }
    var mn = $("main"); if (mn) { try { new MutationObserver(applyFab).observe(mn, { attributes: true, attributeFilter: ["class"] }); } catch (e4) { } }
    var pn = $("panel"); if (pn) { try { new MutationObserver(applyFab).observe(pn, { childList: true }); } catch (e3) { } }
    applyFab();
    window.addEventListener("resize", function () { place(); });
    document.addEventListener("pointerup", function () { setTimeout(function () { place(); }, 60); }, true);   // a circle may have been dragged
    setTimeout(function () { place(); }, 400);
    setInterval(function () { if (!document.hidden && fabBtn && !fabBtn.hidden) { place(); } }, 500);   // circles appear/move after the tab is drawn
  }

  document.addEventListener("mt-notes-changed", function (e) {
    if (e && e.detail && e.detail.src === "tab") { return; }
    if (tabState && tabState.wrap.isConnected) { tabState.draw(false); }
  });
  window.MTNotesTab = { render: renderTab, icon: ICON_NOTE };
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", buildQuick); } else { buildQuick(); }
})();
