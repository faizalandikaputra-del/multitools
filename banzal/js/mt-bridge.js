/* Banzal - mt-bridge.js
   Link between this viewer and the Multi Tool panel (only used when Banzal runs inside Multi Tool).
   - Multi Tool Settings > "Show Banzal viewer" OFF sends "com.multitool.banzal.close": this panel closes itself
     (CEP lets a panel close only itself, so the switch asks and Banzal does it).
   - On load and on unload it reports "com.multitool.banzal.state" so the switch follows a panel the user opens or closes by hand.
   - Theme color: Multi Tool sends "com.multitool.banzal.theme" ({hex}) whenever Settings > Theme color changes. Banzal paints its accent
     (--accent, --accent-rgb, --accent-ink, --accent-soft) with it. On load Banzal asks for it with "com.multitool.banzal.themeRequest"
     and shows the last color (localStorage bz.accent) at once so the panel does not flash white.
   Standalone Banzal has no listener on the other side, so nothing changes there (accent stays white). */
(function (w) {
  "use strict";
  var cep = w.__adobe_cep__;
  if (!cep || !cep.addEventListener || !cep.dispatchEvent) { return; }
  var host = "", extId = "";
  try { host = JSON.parse(cep.getHostEnvironment()).appName; } catch (e) { }
  try { extId = cep.getExtensionId(); } catch (e2) { }
  function tell(open) {
    try {
      cep.dispatchEvent({ type: "com.multitool.banzal.state", scope: "APPLICATION", appId: host, extensionId: extId, data: JSON.stringify({ open: !!open }) });
    } catch (e) { }
  }
  try {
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
  try {
    cep.addEventListener("com.multitool.banzal.theme", function (ev) {
      var d = {}; try { d = JSON.parse((ev && ev.data) || "{}"); } catch (e) { }
      paint(d.hex);
    });
  } catch (e5) { }
  function ask() {
    try { cep.dispatchEvent({ type: "com.multitool.banzal.themeRequest", scope: "APPLICATION", appId: host, extensionId: extId, data: "{}" }); } catch (e) { }
  }
  tell(true);
  ask();
  setTimeout(ask, 1500);   // Multi Tool may still be starting
  w.addEventListener("unload", function () { tell(false); });
})(window);
