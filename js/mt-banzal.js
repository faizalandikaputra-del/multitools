/* Multi Tool - mt-banzal.js
   Settings > Appearance > Show Banzal viewer (checkbox #banzal-enabled, key mtx.banzalOn, "1" = on).
   ON  : opens the Banzal panel (extension com.ogatt.multitool.banzal, folder banzal/).
   OFF : sends "com.multitool.banzal.close"; Banzal closes itself (a panel can only close itself in CEP).
   The switch follows the panel: Banzal reports "com.multitool.banzal.state" when it opens or closes, so closing it by hand turns the switch off.
   Theme color: the accent set in Settings is sent to Banzal (com.multitool.banzal.theme) so both panels share it, and also stored in the
   ExtendScript host (route 3, see pushHost) which Banzal polls.
   If the switch was on when the panel starts, Banzal is opened again. Load AFTER js/mt-settings-remote.js. ES5. */
(function () {
  "use strict";
  var cep = window.__adobe_cep__, KEY = "mtx.banzalOn", ID = "com.ogatt.multitool.banzal";
  var box = document.getElementById("banzal-enabled"), reset = document.getElementById("settings-reset");
  var host = "", extId = "", syncing = 0;
  if (cep) {
    try { host = JSON.parse(cep.getHostEnvironment()).appName; } catch (e) { }
    try { extId = cep.getExtensionId(); } catch (e2) { }
  }

  // Theme color -> Banzal, route 3 (most reliable): put the color in the ExtendScript host. All After Effects panels share that host,
  // so Banzal can read it (bzGetAccent in banzal/jsx/host.jsx) even if CEP events or localStorage do not cross between the two panels.
  // Live copy in $.global.__mtAccent, persistent copy in app.settings (section "MultiTool", key "accent"). Debounced: the color
  // picker fires many changes per second. Runs even if the Banzal switch is missing, so it sits above the switch code.
  var hostTimer = 0;
  function pushHost() {
    var hex = window.__mtAccent;
    if (!cep || !cep.evalScript || !/^#[0-9a-fA-F]{6}$/.test(hex || "")) { return; }
    try {
      cep.evalScript("(function(h){try{$.global.__mtAccent=h;app.settings.saveSetting(\"MultiTool\",\"accent\",h);}catch(e){}return \"ok\";})(\"" + hex + "\")", function () { });
    } catch (e3) { }
  }
  function pushHostSoon() { clearTimeout(hostTimer); hostTimer = setTimeout(pushHost, 120); }
  window.addEventListener("mt-accent", pushHostSoon);
  pushHost();                                     // the accent is already set when this script loads
  if (!box) { return; }
  function getOn() { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
  function setOn(on) { try { if (on) { localStorage.setItem(KEY, "1"); } else { localStorage.removeItem(KEY); } } catch (e) { } }
  function openPanel() { try { if (cep) { cep.requestOpenExtension(ID, ""); } } catch (e) { } }
  function closePanel() {
    try {
      if (cep) { cep.dispatchEvent({ type: "com.multitool.banzal.close", scope: "APPLICATION", appId: host, extensionId: extId, data: "{}" }); }
    } catch (e) { }
  }
  function show(on) { syncing = 1; box.checked = !!on; syncing = 0; }

  box.checked = getOn();
  box.addEventListener("change", function () {
    if (syncing) { return; }
    setOn(box.checked);
    if (box.checked) { openPanel(); } else { closePanel(); }
  });
  if (cep && cep.addEventListener) {
    cep.addEventListener("com.multitool.banzal.state", function (ev) {
      var d = {}; try { d = JSON.parse((ev && ev.data) || "{}"); } catch (e) { }
      setOn(!!d.open); show(!!d.open);
      if (!d.open) { window.__mtBanzalIn = false; }   // panel closed: the pointer cannot be over it any more
    });
    // cursorFix-J: pointer over the Banzal panel = no background calls to After Effects (read by window.__mtSettingsOpen in js/mt-settings-open.js)
    cep.addEventListener("com.multitool.banzal.pointer", function (ev) {
      var d = {}; try { d = JSON.parse((ev && ev.data) || "{}"); } catch (e) { }
      window.__mtBanzalIn = d["in"] === true;
    });
  }
  // Theme color -> Banzal. Sent on every change (window event "mt-accent" from Settings.applyTheme in main.js) and when Banzal asks.
  function sendAccent() {
    if (!cep || !window.__mtAccent) { return; }
    try {
      cep.dispatchEvent({ type: "com.multitool.banzal.theme", scope: "APPLICATION", appId: host, extensionId: extId, data: JSON.stringify({ hex: window.__mtAccent }) });
    } catch (e) { }
  }
  window.addEventListener("mt-accent", sendAccent);
  if (cep && cep.addEventListener) { cep.addEventListener("com.multitool.banzal.themeRequest", sendAccent); }
  if (reset) { reset.addEventListener("click", function () { setOn(false); show(false); }); }   // Reset everything: the switch goes back to off
  if (getOn()) { setTimeout(openPanel, 600); }                                                  // it was on when the panel closed
})();
