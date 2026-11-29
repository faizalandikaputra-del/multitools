/* Banzal - mt-bridge.js
   Link between this viewer and the Multi Tool panel (only used when Banzal runs inside Multi Tool).
   - Multi Tool Settings > "Show Banzal viewer" OFF sends "com.multitool.banzal.close": this panel closes itself
     (CEP lets a panel close only itself, so the switch asks and Banzal does it).
   - On load and on unload it reports "com.multitool.banzal.state" so the switch follows a panel the user opens or closes by hand.
   - Theme color: Multi Tool sends "com.multitool.banzal.theme" ({hex}) whenever Settings > Theme color changes. Banzal paints its accent
     (--accent, --accent-rgb, --accent-ink, --accent-soft) with it. On load Banzal asks for it with "com.multitool.banzal.themeRequest"
     and shows the last color (localStorage bz.accent) at once so the panel does not flash white.
   Three routes carry the color, whichever works wins: CEP event, localStorage "mt_theme_state", and the ExtendScript host (bzGetAccent).
   Standalone Banzal has no listener on the other side, so nothing changes there (accent stays white). */
(function (w) {
  "use strict";
  var cep = w.__adobe_cep__;
  if (!cep) { return; }
  var hasEv = !!(cep.addEventListener && cep.dispatchEvent);
  var host = "", extId = "";
  try { host = JSON.parse(cep.getHostEnvironment()).appName; } catch (e) { }
  try { extId = cep.getExtensionId(); } catch (e2) { }
  function tell(open) {
    if (!hasEv) { return; }
    try {
      cep.dispatchEvent({ type: "com.multitool.banzal.state", scope: "APPLICATION", appId: host, extensionId: extId, data: JSON.stringify({ open: !!open }) });
    } catch (e) { }
  }
  if (hasEv) try {
    cep.addEventListener("com.multitool.banzal.close", function () {
      tell(false);
      try { cep.closeExtension(); } catch (e) { }
    });
  } catch (e3) { }
  var live = false;   // true once a real color arrived from Multi Tool (event, shared storage or host); the cached bz.accent does not count
  function paint(hex, fromLive) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) { return; }
    if (fromLive) { live = true; }
    var n = parseInt(m[1], 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    var st = w.document.documentElement.style;
    st.setProperty("--accent", "#" + m[1]);
    st.setProperty("--accent-rgb", r + ", " + g + ", " + b);
    st.setProperty("--accent-ink", (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? "#111114" : "#ffffff");
    try { localStorage.setItem("bz.accent", "#" + m[1]); } catch (e) { }
  }
  try { paint(localStorage.getItem("bz.accent")); } catch (e4) { }
  if (hasEv) try {
    cep.addEventListener("com.multitool.banzal.theme", function (ev) {
      var d = {}; try { d = JSON.parse((ev && ev.data) || "{}"); } catch (e) { }
      paint(d.hex, true);
    });
  } catch (e5) { }
  function ask() {
    if (!hasEv) { return; }
    try { cep.dispatchEvent({ type: "com.multitool.banzal.themeRequest", scope: "APPLICATION", appId: host, extensionId: extId, data: "{}" }); } catch (e) { }
  }
  // Second route, no events needed: Multi Tool keeps its theme in localStorage ("mt_theme_state", key themeHex). Multi Tool and Banzal
  // load from file:// and share that storage (the same trick the Curve / Settings windows use), so Banzal reads it on load,
  // on the "storage" event, and every 2 s while visible as a safety net.
  var lastState = null;
  function fromStore() {
    var raw = null;
    try { raw = localStorage.getItem("mt_theme_state"); } catch (e) { }
    if (!raw || raw === lastState) { return; }
    lastState = raw;
    try { paint(JSON.parse(raw).themeHex, true); } catch (e) { }
  }
  fromStore();
  w.addEventListener("storage", function (e) { if (!e || e.key === "mt_theme_state" || e.key === null) { fromStore(); } });
  setInterval(function () { if (!w.document.hidden) { fromStore(); } }, 2000);
  // Third route (the one that does not depend on CEP events or shared localStorage): Multi Tool stores its Theme color in the
  // ExtendScript host ($.global.__mtAccent + app.settings), and every After Effects panel talks to that same host.
  // Read it through bzGetAccent() (jsx/host.jsx). cursorFix-I: this used to run every 1.5 s for as long as the panel was visible.
  // Every evalScript makes After Effects reset the mouse cursor (hand <-> arrow), so the cursor blinked whenever Banzal was open.
  // Now it is a short startup fallback only: one read on load, then up to three retries (1.5 s, 4 s, 9 s), and only while no other
  // route has delivered the color yet. Later theme changes arrive through the CEP event and the "storage" event, so nothing polls the host.
  var lastHost = "";
  function fromHost() {
    if (live || !cep.evalScript) { return; }
    try {
      cep.evalScript("bzGetAccent()", function (res) {
        if (!/^#[0-9a-f]{6}$/i.test(res || "") || res === lastHost) { return; }
        lastHost = res;
        paint(res, true);
      });
    } catch (e) { }
  }
  fromHost();
  [1500, 4000, 9000].forEach(function (ms) { setTimeout(function () { if (!w.document.hidden) { fromHost(); } }, ms); });
  // cursorFix-J: while the pointer is over THIS panel, Multi Tool must not talk to After Effects. Its polls (QCE_autoRes, Quick Comp Edit refresh,
  // Keyframe Timing, key interest, NeuCurve playhead ...) are gated by "pointer inside the Multi Tool panel", which is false while the pointer is over
  // Banzal, so they kept running and every host call made After Effects reset the cursor over Banzal (hand <-> arrow blink).
  // Two routes, same idea as the Settings window gate (js/mt-settings-open.js): (1) heartbeat in localStorage "mtbus.banzalActive" every 1 s while the
  // pointer is inside; (2) CEP event "com.multitool.banzal.pointer" {in:true|false} once on enter and once on leave (not repeated, since events reset the cursor too).
  var KEY2 = "mtbus.banzalActive", me = String(Date.now()) + Math.random().toString(36).slice(2, 6), inside = false, beatT = 0;
  function beat() {
    try { localStorage.setItem(KEY2, String(Date.now())); localStorage.setItem(KEY2 + ".by", me); } catch (e) { }
  }
  function clearBeat() {
    try { if (localStorage.getItem(KEY2 + ".by") === me) { localStorage.removeItem(KEY2); localStorage.removeItem(KEY2 + ".by"); } } catch (e) { }
  }
  function sendPtr(v) {
    if (!hasEv) { return; }
    try { cep.dispatchEvent({ type: "com.multitool.banzal.pointer", scope: "APPLICATION", appId: host, extensionId: extId, data: JSON.stringify({ "in": !!v }) }); } catch (e) { }
  }
  function setIn(v) {
    if (v === inside) { return; }
    inside = v;
    if (v) { beat(); beatT = setInterval(function () { if (w.document.hidden) { setIn(false); } else { beat(); } }, 1000); }
    else { clearInterval(beatT); beatT = 0; clearBeat(); }
    sendPtr(v);
  }
  ["mousemove", "mousedown", "wheel", "keydown", "mouseenter"].forEach(function (t) {
    w.document.addEventListener(t, function () { setIn(true); }, true);
  });
  w.document.addEventListener("mouseleave", function (e) { if (!e.buttons) { setIn(false); } });
  w.document.addEventListener("mouseout", function (e) { if (!e.relatedTarget && !e.buttons) { setIn(false); } }, true);
  w.addEventListener("mouseup", function (e) { if (e.clientX < 0 || e.clientY < 0 || e.clientX > w.innerWidth || e.clientY > w.innerHeight) { setIn(false); } }, true);
  w.document.addEventListener("visibilitychange", function () { if (w.document.hidden) { setIn(false); } });
  w.addEventListener("pagehide", function () { setIn(false); });
  tell(true);
  ask();
  setTimeout(ask, 1500);   // Multi Tool may still be starting
  w.addEventListener("unload", function () { setIn(false); tell(false); });
})(window);
