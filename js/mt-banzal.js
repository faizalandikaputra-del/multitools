/* Multi Tool - mt-banzal.js (v6: cursor link to the separate Banzal panel)
   Banzal is its own package (Banzal-x.y.z.zip, extension com.banzal.viewer.panel). Multi Tool does not open, close, ship or color it.
   Banzal keeps its own fixed white accent, so nothing about the Theme color is sent any more.
   The only link left does nothing when Banzal is not installed: while the pointer is over the Banzal panel, Banzal sends
   com.multitool.banzal.pointer {in}. js/mt-settings-open.js then makes every background poll rest (window.__mtBanzalIn), otherwise each host
   call makes After Effects reset the cursor over Banzal (hand <-> arrow blink).
   IMPORTANT: never add a repeating call (timer + evalScript / CEP event / registerKeyEventsInterest) here. Listen only. ES5. */
(function () {
  "use strict";
  var cep = window.__adobe_cep__;
  if (!cep || !cep.addEventListener) { return; }
  cep.addEventListener("com.multitool.banzal.state", function (ev) {
    var d = {}; try { d = JSON.parse((ev && ev.data) || "{}"); } catch (e) { }
    if (!d.open) { window.__mtBanzalIn = false; }   // panel closed: the pointer cannot be over it any more
  });
  cep.addEventListener("com.multitool.banzal.pointer", function (ev) {
    var d = {}; try { d = JSON.parse((ev && ev.data) || "{}"); } catch (e) { }
    window.__mtBanzalIn = d["in"] === true;
  });
})();
