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
  function paint(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) { return; }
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
      paint(d.hex);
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
    try { paint(JSON.parse(raw).themeHex); } catch (e) { }
  }
  fromStore();
  w.addEventListener("storage", function (e) { if (!e || e.key === "mt_theme_state" || e.key === null) { fromStore(); } });
  setInterval(function () { if (!w.document.hidden) { fromStore(); } }, 2000);
  // Third route (the one that does not depend on CEP events or shared localStorage): Multi Tool stores its Theme color in the
  // ExtendScript host ($.global.__mtAccent + app.settings), and every After Effects panel talks to that same host.
  // Read it through bzGetAccent() (jsx/host.jsx) on load and every 1.5 s while the panel is visible. One tiny call, no file access.
  var lastHost = "";
  function fromHost() {
    if (!cep.evalScript) { return; }
    try {
      cep.evalScript("bzGetAccent()", function (res) {
        if (!/^#[0-9a-f]{6}$/i.test(res || "") || res === lastHost) { return; }
        lastHost = res;
        paint(res);
      });
    } catch (e) { }
  }
  fromHost();
  setInterval(function () { if (!w.document.hidden) { fromHost(); } }, 1500);
  tell(true);
  ask();
  setTimeout(ask, 1500);   // Multi Tool may still be starting
  w.addEventListener("unload", function () { tell(false); });
})(window);
