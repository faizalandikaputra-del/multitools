Multi Tool - After Effects CEP panel
====================================

HAND-OFF RULES FOR ANY AI (Claude, Gemini, ChatGPT, ...)  -  READ THIS FIRST
----------------------------------------------------------------------------
The owner may switch between AI assistants at any time. Whoever you are, follow these rules so the owner's
release scripts keep working.
1. ZIP NAME: deliver the result as ONE zip named exactly   Multi_Tool.zip
   Never add the AI name, a version, a fix name or a date (no Multi_Tool_Gemini.zip, Multi_Tool_v1.9.zip,
   MultiTool_Fix.zip, Multi_Tool (1).zip). The name stays Multi_Tool.zip no matter which AI made it.
2. ZIP CONTENT: the COMPLETE extension, not only the changed files. Put CSXS/, html/, css/, js/, jsx/, neucurve/,
   README.txt (and every other extension file) at the top level of the zip. One wrapper folder is also accepted.
   Do NOT include: .git, update.json, version.json, changelog.txt, any .bat, make-update.ps1. Those belong to the
   owner's work folder and are handled by the scripts. The release script refuses a zip that has far fewer files
   than the repo, so nothing gets deleted by accident.
3. VERSION: do not bump or edit version numbers. Update.bat asks the owner (continue from the previous version, or
   type one).
4. README.txt: always ship the full, updated README.txt in the zip. Append what you changed at the END, in the
   existing style ("fixN (version): what / cause / fix"), and keep this section at the top.
5. Do not write new release / update / zip scripts. They already exist (see below).

OWNER'S WORK FOLDER (not part of the extension; lives next to the repo clone)
  Update.bat      drop Multi_Tool.zip in the folder, double-click. It unpacks the zip into the repo clone ("repo"),
                  shows the current version, lets the owner choose [1] continue (+1 on the last number) or
                  [2] type a version, asks for a one-line changelog, builds update.json and pushes to GitHub.
                  Nothing changed in the zip = nothing is released. The used zip is renamed terpakai.zip.
  Install.bat     installs into After Effects (registry + copy to %APPDATA%\Adobe\CEP\extensions\MultiTool).
                  Uses Multi_Tool.zip if it is in the folder (test before releasing), otherwise the repo clone.
  Downgrade.bat   puts the files of an older release back and publishes them as a NEW, higher version.
  Share-Zip.bat   makes MultiTool-Share-<version>.zip (Install.bat + MultiTool folder) in Downloads for friends.
  make-update.ps1 helper used by Update.bat and Downgrade.bat. Not run by hand.
  config.txt      GitHub repo URL (asked once). repo\ is the clone, tmp\ is a temporary unpack folder.

INSTALL
1. Copy the whole "MultiTool" folder to:
   Windows: C:\Users\<you>\AppData\Roaming\Adobe\CEP\extensions\
   macOS:   ~/Library/Application Support/Adobe/CEP/extensions/
2. Enable unsigned extensions (once):
   Windows registry: HKEY_CURRENT_USER\Software\Adobe\CSXS.<version>  ->  PlayerDebugMode = "1" (String)
   macOS: defaults write com.adobe.CSXS.<version> PlayerDebugMode 1
   (CSXS version: 10 for After Effects 2021, 9 for 2019-2020, 11 for 2022+)
3. Restart After Effects -> Window > Extensions > Multi Tool.
   (Shortcut for steps 1-2 on Windows: run Install.bat.)

DEBUG: open http://localhost:8088 in Chrome (port set in .debug).

CURVE TAB (NeuCurve)
The "Curve" tab hosts the full NeuCurve tool (folder "neucurve/"). Its Settings popup and
Graph Editor open as separate windows and are registered in CSXS/manifest.xml. If you still
have the standalone NeuCurve extension installed, remove it so the two do not both run.
Extra debug ports: 8089 (Curve settings), 8090 (Curve graph editor).

CURVE TAB BACKGROUND
---------------------
The Curve tab is always solid now - it no longer turns transparent to show the panel's background image / GIF /
video through it, and ignores the Settings > Background opacity slider entirely. It keeps NeuCurve's own native
dark look (#0a0a0a body, #0e0e0e graph canvas, #1a1a1a panels/side column, #141414 rails), same as the stand-alone
windows (Settings popup, Graph Editor). This used to work the other way (transparent, matching every other tab) via
a "mt-embed-bg" veil style block + a stricter "mt-embed-transparent" style block + a JS backstop in
neucurve/index.html - all three were removed on purpose. If transparency is ever wanted back, restore that block
from an earlier copy of index.html rather than rebuilding it from scratch.

CURVE TAB ADJUSTABLE BACKGROUND (supersedes "CURVE TAB BACKGROUND" above)
------------------------------------------------------------------------
NeuCurve Settings (gear icon) > Graph Background: choose the image/GIF, then press "Adjust Background". It opens
a "Display" editor like the MultiTool one: Opacity, Zoom (100-300%), Position X / Y, Reset, Done. Drag the
background to move it, scroll to zoom, Esc = Done. The old plain opacity slider was removed; opacity now
defaults to 100% (Reset returns everything to 100% / 100% / 50% / 50%).
neucurve/nc-bg.js + nc-bg.css draw the background behind the graph in the Curve tab / graph window and sync live
from the Settings window (localStorage neucurve_bgImagePath / bgOpacity / bgZoom / bgPosX / bgPosY + the
com.neucurve.sync event). With no image chosen the tab stays solid. The compiled bundle (assets/index.js) was
patched in two places only: the opacity slider block became the "Adjust Background" button, and the opacity
default changed 0.2 -> 1 (plus window.__ncBgStores so the editor can drive the existing opacity store).

CURVE TAB OVERSHOOT TOGGLE
--------------------------
NeuCurve Settings has an "Allow Overshoot" switch (default ON = previous behavior). OFF: the Bezier handles and
the Custom-curve anchors/handles can no longer be dragged above 1 or below 0 (the graph stays inside the box),
and turning it OFF pulls any existing out-of-range Bezier/Custom values back into 0..1. Stored as
localStorage neucurve_overshoot and synced between windows like the other NeuCurve settings. Elastic / Bounce /
Wave are overshoot BY DEFINITION and are not affected. Bundle patch: Zo() clamp helper replaces the y-clamps
in the drag code of assets/index.js (search "Zo(" / "ncOvEl").

CURVE TAB BACKGROUND GRADIENT + HANDLE STYLE
--------------------------------------------
NeuCurve Settings (gear icon) has two more sections (built by neucurve/nc-extras.js, styled by nc-extras.css,
mounted into the Settings page through window.__ncExtraUI() from the one-line hook in assets/index.js):
- Background Gradient: on/off, Color 1, Color 2, Direction (0-360 deg), Intensity (0-100%). Drawn behind the graph
  (below the Graph Background image, which stays on top of it).
- Handle Style: Circle (default) / Heart / Square / Diamond / Star / PNG-GIF image, Size (2-9, default 4.5),
  Line thickness (0.5-6, default 1.2) and a Reset button. Works on the Bezier / Custom handles and on the
  Elastic / Bounce / Wave / Steps handles. Hit area (dragging) is unchanged. With the defaults nothing is replaced.
  "PNG / GIF": choose a file (animated GIF supported); path is stored like the Graph Background path.
localStorage keys (prefix neucurve_): gradOn gradC1 gradC2 gradDir gradInt hStyle hSize hLine hImg.

CURVE TAB PREVIEW-DOT COLOR
----------------------------
neucurve/nc-theme-sync.css also re-colors the value-preview strip's scrubbing dot (".ball") and its trail from
--mt-accent (they were hardcoded blue in the compiled bundle and never read --ui-color/--accent like the rest of
NeuCurve does). Same theming pipeline as everything else - see nc-theme-sync.js/.css.

CURVE TAB ICON SIZE
-------------------
neucurve/nc-icons.css sets the tool-row icons to 18px glyphs (26px buttons) and the APPLY-row buttons (download / close / settings).
All sizes are CSS variables at the top of that file (--nc-icon-btn, --nc-icon-svg, --nc-util-btn, ...).

CURVE GLOW
----------
- Main graph curve: neucurve/nc-glow.js. AE's embedded Chromium does not render CSS filter/drop-shadow on SVG paths,
  so the glow is drawn with 4 stacked, wider, low-opacity strokes (<g class="nc-glow"> inserted before the curve path).
  It copies the curve's "d" and "stroke", so it follows dragging and the curve color. Tune LAYERS at the top of the file.
  To switch it off, remove the <script src="./nc-glow.js"> line in neucurve/index.html.
- Preset thumbnails (<canvas>): neucurve/assets/index.js has a small patch (search for globalAlpha=.06) that draws
  3 wider, faint strokes under the curve. If the bundle is rebuilt or replaced, re-apply it.

CURVE PARTICLES
---------------
neucurve/nc-particles.js draws soft circle particles that fall from the top of the lower area (tool row + APPLY row +
Library) and fade out. One click-through <canvas>, clipped to ".action-container" + ".variable-section" (measured live,
so it follows resizing / divider drag / landscape). Tune density, size, speed, opacity, color in CONFIG at the top of the
file. Off: remove the <script src="./nc-particles.js"> line in neucurve/index.html.

APPLY BUTTON GLOW
-----------------
Soft white top-highlight (like the "Auto Parent" toggle-row reference: a bright edge along the top fading down,
no color, no spin) that slowly breathes in and out (2.6s, faster on hover: 1.3s), patched into
neucurve/assets/index.js - search for "apply-glow-breathe". Replaced the earlier spinning cyan conic-gradient ring.
Tune speed/strength: the 2.6s / 1.3s durations, and the box-shadow alpha values (.14/.3 at rest, .32/.65 at peak) in
the @keyframes block. If the bundle is rebuilt or replaced, re-apply the patch.

AE 2021 COMPATIBILITY FIX (CSXS 10 / Chromium 74)
--------------------------------------------------
The panel's UI used to look broken on After Effects 2021 (spacing collapsed, tool tiles
not square, idle-clock text mis-sized) while looking fine on AE 2022+. Root cause: AE 2021
ships CEP 10, whose embedded Chromium is version 74 (2019), which predates several CSS
features this panel's CSS relies on:
  - `gap` on flex containers          -> shipped in Chrome 84 (2020)
  - `aspect-ratio`                    -> shipped in Chrome 88 (2021)
  - `clamp()` / `min()` / `max()`     -> shipped in Chrome 79 (2019)
  - the `inset` shorthand             -> shipped in Chrome 87 (2020)
On Chromium 74 those declarations are either inert or fully invalid, which is what made
the layout collapse (spacing gone, tiles not square, full-screen overlays not covering
their container, idle-clock fonts wrong size).

Fixes applied (UI/visuals themselves were NOT changed - these only restore compatibility):
  1. `inset: 0` -> replaced with explicit `top/right/bottom/left: 0` everywhere (css/style.css
     and the one occurrence inside neucurve/assets/index.js). Identical result on every
     Chromium version, so nothing changes on AE 2022+.
  2. New file js/ae2021-compat.js: a small, self-contained runtime shim, included in both
     html/index.html and neucurve/index.html. It feature-detects flex-gap and aspect-ratio
     support on load; on a host that already supports them (AE 2022+) it does nothing at
     all. On an old host (AE 2021) it:
       - converts every `gap`/`row-gap`/`column-gap` flex declaration into equivalent
         margins between the existing children (no markup changes, same visual spacing),
       - keeps every `aspect-ratio` element square via a ResizeObserver-driven inline
         `height`,
       - re-applies both automatically whenever the panel's DOM changes (tab switches,
         dynamic lists, NeuCurve's own re-renders) and on window resize.
  3. css/style.css: added an `@supports not (width: clamp(1px,1px,1px))` fallback block
     (bottom of the file) giving the idle-clock text and the sidebar tab gap plain static
     values for hosts that can't parse clamp()/min() at all. Skipped entirely on any host
     that supports them, so AE 2022+ is unaffected.

Tested by loading the panel (and clicking through every tab, including Curve/NeuCurve) in
a modern headless Chromium with the compat script's detection logic force-disabled to
verify the fallback math (margins/heights) matches the native gap/aspect-ratio layout
exactly, and separately confirming the script no-ops with zero DOM changes and zero
console errors when real support is detected (the normal AE 2022+/2024 case).

SHORTCUTZ TAB (REMOVED - see "fixRemove-Shortcutz" at the end of this file)
-------------
New "Shortcutz" tab: a Speed Dial / Favorites Hub.
- Expression Shortcuts / Quick Effect Shortcuts / Utility Shortcuts: fixed built-in cards, always
  present (host.jsx: SHTZ_addEffect, SHTZ_autoParentToTop; also reuses EXPR_applyCode, AA_setAnchor,
  TOOLS_convertAudioToKeyframes).
- Pin icon added to cards in Animation Presets (presets) and Code Expression (saved snippets) - pins
  that .ffx / expression into Shortcutz's "My Shortcuts" grid (js/main.js: Shortcutz.pinFfx / pinExpr).
- "+ Add Custom Shortcut": Name, Type (Expression / .ffx Path / JSX Script), Color Accent. .ffx Path
  has a Browse button (host.jsx: SHTZ_pickFfxFile). JSX Script runs via host.jsx: SHTZ_runCustomScript,
  wrapped in its own Undo Group.
- Everything in "My Shortcuts" persists in localStorage ("mtx.shortcutz.items") and can be dragged to
  reorder. The x on a tile only unpins/removes the shortcut - it never touches the original preset
  file or saved snippet.
- Tiles use the same rotating "saber" glow border as elsewhere (see CURVE GLOW note above), but as a
  hover/focus-only variant (.saber-wrap--tile) so an idle grid of many tiles isn't all glowing at once.

EXPRESSION CODE - FILE-BASED PERSISTENCE (survives uninstall/reinstall/update)
-------------------------------------------------------------------------------
Custom expression snippets used to live only in localStorage, which is wiped whenever the
extension folder is deleted, updated, or reinstalled. They now also get mirrored to a plain
JSON file in the user's Documents folder:
  ~/Documents/Multitool_CEP_Data/saved_expressions.json

- host.jsx: _exprFilePaths/_ensureExpressionsFile create the folder + file on first run.
  saveExpressionsToFile(jsonString) / loadExpressionsFromFile() do the raw file I/O (both wrapped
  in try/catch, both fail soft). Bridge-facing wrappers: EXPR_FILE_init, EXPR_FILE_load,
  EXPR_FILE_save, EXPR_FILE_backupExport (Settings > "Backup Expressions", native Save dialog),
  EXPR_FILE_backupImport (Settings > "Import Expressions", native Open dialog).
- js/main.js: ExprFile module. exprCatStore.save() is wrapped so every add/edit/delete/favorite/
  category change also fires EXPR_FILE_save in the background. On panel boot and every time the
  Expression Code tab is opened, ExprFile.restoreIfNeeded() checks whether localStorage's snippet
  store is empty (fresh install) and, if so, restores it from the JSON file automatically.
- Settings modal: new "Expression Backups" field with the two manual buttons described above.

All file I/O is best-effort - if Documents isn't writable or the file gets locked, the panel just
keeps working off localStorage as before and shows a toast/console warning instead of crashing.

BUGFIX - "Function parts.some is undefined" WHEN APPLYING ANIMATION PRESETS
-----------------------------------------------------------------------------
jsx/host.jsx's _preFind() (used by PRE_apply / PRE_delete to resolve a chosen .ffx file, including
ones inside a preset subfolder) validated the path with parts.some(...). ExtendScript's ES3 engine
has no Array.prototype.some, so applying/deleting any preset threw "Function parts.some is
undefined" at runtime. Replaced with a plain ES3 for-loop helper, _arrayHasInvalidPart(arr), that
does the same "reject empty/'.'/'..' segments" check. Confirmed this was the only ES6+ array method
(.some/.find/.includes/.filter) anywhere in host.jsx.

BUGFIX - MOUSE WHEEL SCROLL BLOCKED OVER CARDS/TILES/BUTTONS (all tabs except NeuCurve)
-----------------------------------------------------------------------------------------
Reported: scrolling only worked with the cursor over empty background: hovering any card, tile,
tool button or inner box swallowed the wheel event instead of letting it reach the panel's scroll
container. Audited every overflow declaration and every wheel/stopPropagation/preventDefault call
in css/style.css and js/main.js - no CSS overflow rule or JS handler here was actually capturing
wheel input (the various overflow:hidden uses are all for rounded-corner/text clipping, not scroll
containers), which points to CEP's underlying CEF build occasionally swallowing wheel events once
the pointer is over a native form control (button/input) instead of bubbling them, rather than a
markup bug.
Fix: js/main.js, new ScrollForward module (wired in on DOMContentLoaded). A single document-level
"wheel" listener in the CAPTURE phase (so it always runs first, regardless of what's under the
cursor) walks up from the event target looking for a genuine nested scroll area (open accordion,
the expression-code preview box, ...); if none is found, or the one found is already scrolled to
its limit in that direction, it manually applies e.deltaY to `.main`'s scrollTop and calls
preventDefault(). NeuCurve is fully excluded (checks `.main.is-curve`), and anything outside
`.main` (sidebar tab rail, Settings modal) is untouched. css/style.css: added
-webkit-overflow-scrolling:touch on `.main` for smoother momentum scrolling alongside it.

UI/UX POLISH PASS - SHIMMER, EASING, GPU HINTS (css/fluid-polish.css, neucurve/nc-fluid-polish.css)
-------------------------------------------------------------------------------------------------------
Two new stylesheets, both purely additive (nothing removed/rewritten in style.css or NeuCurve's own
files) and both loaded LAST so they layer on top:
- css/fluid-polish.css (linked in html/index.html, right after css/style.css): adds a hover shimmer
  sweep to tool tiles, Shortcutz tiles, preset/expression/snippet cards and Quick Comp Edit resolution
  tiles (a second background-image animated via background-position, not a new DOM element or
  pseudo-element - .tool's existing ::before/::after glow layers were already spoken for); re-tunes the
  tab-switch fade+slide (panel-in/head-in) onto a slightly snappier cubic-bezier(0.25,1,0.5,1) curve;
  adds backface-visibility+will-change GPU compositing hints to the busiest animated elements (saber
  borders, cards, the modal, tab indicator); fills in a couple of card types that had a hover state but
  no :active press feedback; and extends the existing neon accent focus glow to native
  select/range/number/color inputs. All new motion respects prefers-reduced-motion.
- neucurve/nc-fluid-polish.css (linked last in neucurve/index.html, after nc-apply-glow.css): much
  smaller and deliberately conservative - just a tactile press-scale on plain buttons (excluding
  .apply-btn, which already has its own glow-trace feedback) and the same neon focus glow on native
  inputs. Does not touch nc-glow/nc-apply-glow/nc-particles/nc-theme-sync - see their own notes above.
Tune the shimmer's opacity/size/speed or the new easing curve at the top of css/fluid-polish.css
(--fluid, --shimmer-dur custom properties and the two linear-gradient rules in section 3).

PREMIUM VISUAL ORNAMENT PASS (css/premium-ornaments.css)
---------------------------------------------------------
Third additive stylesheet, linked in html/index.html right after css/fluid-polish.css (loaded
last, so it layers on top of both style.css and fluid-polish.css - nothing in either is
rewritten). Adds:
- Ambient blurred accent-color mesh glow + a faint 16px dot-grid texture on .app itself (behind
  .sidebar/.main, in front of the custom background image/GIF/canvas layers), so it shows on
  every tab even when no custom background is set.
- Cyberpunk corner-bracket accents on the panel header, the Expression Code "new snippet" card,
  the Info/About card, and the code editor (inside its rounded corners instead of outside, since
  it clips - see the file's own comment).
- Glassmorphism (backdrop-filter blur + translucent tint), guarded behind @supports so AE 2021's
  Chromium 74 (predates backdrop-filter) just keeps the normal solid surface: applied ONLY to the
  Settings modal and the right-click context menu, deliberately not to any card whose background
  main.js's Settings.applyCardSurfaces keeps live-synced to the panel's background color (see
  that function's own comments) - giving those a hardcoded translucent tint would quietly break
  that sync.
- A small pulsing green "active" status dot before the current tab's title (fixed color, not the
  theme accent, so it always reads as a status light rather than a re-themeable decoration).
- A neon icon halo on hover/active sidebar tabs and icon buttons - box-shadow on the icon's own
  box, NOT filter:drop-shadow, which the CEF note in neucurve/nc-glow.js already established
  doesn't render on SVG paths inside After Effects.
- A literal 1px gradient-stroke border (the padding-box/border-box double-background trick) on
  the code editor when focused, layered on top of its existing glow box-shadow. The panel's
  existing rotating .saber-wrap conic-gradient ring (Shortcutz tiles, toggles, preset folders) is
  untouched and still the primary "signature" active-card treatment; this is a calmer static
  alternative for a text-input surface where a spinning ring while typing would be distracting.
Tune colors/opacity at the top of css/premium-ornaments.css (--ornament-glow, --grid-dot-color,
--glass-surface, --glass-border custom properties, both dark and the :root[data-theme="light"]
override).

FALLING STARS / METEOR SHOWER BACKGROUND (css/falling-stars.css, js/falling-stars.js)
----------------------------------------------------------------------------------------
New scoped ambient background: thin, glowing streaks drift from the upper-right toward the
lower-left at a shallow diagonal, across every tab EXCEPT Curve/NeuCurve.
- Canvas (#falling-stars-canvas, class "falling-stars-bg") lives as the first child of .app in
  html/index.html: position:absolute, z-index:0, so it paints behind .sidebar (z-index 30) and
  .main (z-index 1) - see css/falling-stars.css.
- js/falling-stars.js runs its own rAF loop, 15-25 particles (PARTICLE_COUNT), each with
  randomized speed/length/opacity(0.2-0.6)/lifetime(2-5s), fading in/out at the start/end of
  its life so nothing "pops" on/off screen.
- Tab scoping: watches #main for the "is-curve" class (toggled by Curve.show()/hide() in
  js/main.js whenever the Curve tab is entered/left) via a MutationObserver - no edits to
  main.js were needed. Stops the loop AND clears the canvas the instant Curve becomes active,
  so NeuCurve's bezier canvas gets a fully clear background and the full CPU/GPU budget back;
  resumes automatically on leaving Curve. Also pauses while the panel document itself is
  hidden/backgrounded (document.hidden), and never starts at all if the user has
  prefers-reduced-motion enabled.
- This is a SEPARATE, additive layer from the pre-existing js/global-bg.js "shooting star"
  canvas (position:fixed to the OS window, always running regardless of tab, sparse - max 3
  concurrent streaks, faster/brighter). global-bg.js was NOT modified. Running both together is
  a deliberate two-layer effect (a sparse bright system + a denser subtle one); to go back to
  just one, remove this feature's <link>/<canvas>/<script> tags from html/index.html rather than
  editing global-bg.js.
- Tune density/speed/size/opacity/lifetime in the CONFIG-style constants at the top of
  js/falling-stars.js (PARTICLE_COUNT, the rand() ranges in MeteorParticle.prototype.reset).

GLASS THEME (css/glass-theme.css)
---------------------------------
Final stylesheet (loaded last in html/index.html): "Clean Dark Glassmorphism Minimalist". Design tokens live at the top of the file
(--panel-bg, --surface-card, --surface-hover, --border-subtle, --accent-glow, --radius-card, --radius-btn). It remaps the legacy tokens the
rest of the CSS already used (--bg, --surface, --border, --shadow-card*, --radius-m/-l), so tabs re-theme together; delete the file (and its
<link>) to get the previous look back. --accent-glow follows Settings > Theme color. Cards under a rotating "saber" ring (code editor, preset
folder header, Shortcutz tiles, toggles) intentionally use the OPAQUE --surface-solid so the ring mask keeps working.
Settings > Background color still re-tints everything: Settings.applyCardSurfaces() (js/main.js) now writes translucent --surface/--surface-hover
plus opaque --surface-sunken/--surface-solid tiers. neucurve/nc-glass.css gives the Curve tab the same base palette (solid, no blur).

TAB MOTION (kotak-kotak per tab)
--------------------------------
css/tab-motion.css + showTab()/renderTab()/staggerCards() in js/main.js. Masuk tab: kartu/kotak muncul
berurutan (fade + naik 14px + scale 0.94, stagger 26ms, maks 14 item). Pindah tab: isi lama fade out ~110ms
lalu isi baru masuk. Hanya opacity+transform (ringan, tanpa blur/shadow animasi). Tuning: --mt-card-dur,
--mt-leave-dur di tab-motion.css; MT_LEAVE_MS / MT_STAGGER_MAX di main.js. Mati hanya bila
data-reduce-motion="true" (opt-in; setting OS "Show animations" diabaikan, sama seperti style.css).

SMOOTH SCROLL (roda mouse)
--------------------------
js/smooth-scroll.js: scroll roda mouse halus (easing eksponensial, 1 rAF) untuk semua area scroll -
.main, daftar preset/ekspresi, modal Settings, preview kode. Dipanggil dari ScrollForward (main.js).
Touchpad tetap native/instan; Ctrl/Shift+wheel, slider yang pakai wheel sendiri, dan tab Curve tidak disentuh.
Tuning: TAU (lembut/lambat) dan STEP (jarak per klik) di bagian atas file.

LAMA SESI DI TAMPILAN JAM (Idle / hemat GPU)
--------------------------------------------
Di bawah jam muncul teks "You've been in After Effects for 1 hour 23 minutes" (bahasa Inggris). Kode: Idle.initSession()/
formatSession()/updateClock() di js/main.js, elemen #idle-session di html/index.html, gaya .idle-session
di css/style.css. Panel menulis "detak" ke localStorage tiap 30 dtk; saat panel dimuat, bila detak terakhir
< 3 mnt hitungan dilanjutkan, bila lebih lama dianggap AE baru dibuka (mulai dari 0). Bila panel ditutup
> 3 mnt di tengah sesi AE, hitungan mulai ulang. Ubah SESSION_GAP_MS untuk toleransi lain. Teks ikut
update tiap menit (tidak ada timer tambahan).

DISPLAY (Settings > Adjust background): posisi / zoom / opacity background
--------------------------------------------------------------------------
Tombol "Adjust background" di Settings menyembunyikan UI dan menampilkan background penuh + panel kecil
(#bg-editor) berisi slider Opacity (dipindah dari Settings), Zoom 100-300%, Position X/Y 0-100%, Reset, Done.
Drag background = geser posisi, scroll roda = zoom, Esc/Done = kembali ke Settings. Disimpan di localStorage
(mtx.bgZoom / mtx.bgPosX / mtx.bgPosY / mtx.bgOpacity). Kode: Settings.initBgEditor() di js/main.js,
CSS "Background editor" di css/style.css. Variabel --bg-zoom/--bg-pos-x/--bg-pos-y hanya ditulis ke
#bg-layer dan #bg-motion-layer (bukan :root) supaya drag tetap ringan. Berlaku untuk gambar dan GIF/video.
Tanpa background yang dipilih, tombolnya hanya memunculkan pesan.

[fixed9] Slider fix (Adjust background): fill-trail synced on JS value changes (hook in js/panel-refinements.js + explicit calls in Settings.applyOpacity/syncBgControls), assets cache-busted with ?v=8 in html/index.html.

[fixed10] REMOVED: falling stars / shooting stars (js/falling-stars.js, js/global-bg.js, css/falling-stars.css + their canvases). ADDED: ambient circles now move to random positions (js/ambient-orbs.js) and blink slowly (css/ambient-orbs.css). Tune speed in MOVE_MIN_S / MOVE_MAX_S (js) and the orbBlink durations + opacity range in css. The Curve tab (neucurve/nc-particles.js) still has its own small falling-circle particles; delete the nc-particles.js script line in neucurve/index.html to remove them too.

FIX: NEUCURVE BACKGROUND GRADIENT + LARGE GRAPH EDITOR THEME (fixed15)
----------------------------------------------------------------------
1) Background Gradient not visible (Settings > Background Gradient):
   - With a custom Background color set in the panel, nc-theme-sync.js generates opaque rules for ".canvas-area"
     (the graph floor) that out-ranked the see-through rules in nc-bg.css, hiding the gradient (and the Graph
     Background image) completely. nc-bg.css now has higher-specificity see-through rules for .canvas-area,
     .fixed-section, .content-wrapper and .main-container under html.nc-has-grad / html.nc-has-bg + .mt-bg-themed.
   - .extension-wrapper was 72% opaque over the whole widget and dimmed the gradient to almost nothing; it is now
     transparent while the gradient is on (.side-column / .model-rail / .hint keep their own translucent tint).
   - The NeuCurve Settings window itself stays solid on purpose; the preview strip in Settings shows the gradient.
2) "Open Large Graph Editor" ignored the panel theme:
   - That editor is its own CEP window (neucurve/index.html?ext=graph), not an iframe, so the panel's postMessage
     never reached it (same for the Settings window). js/main.js Curve.sync() now ALSO writes the theme/background
     state to localStorage ("mt_theme_state") and fires the CEP event "com.multitool.theme.sync"; the panel also
     answers "com.multitool.theme.request". neucurve/nc-theme-sync.js applies that state (accent + Background color)
     in standalone windows exactly as it does in the iframe, reads it on load, follows it live, and asks the panel
     for a fresh copy on open. Iframe behavior is unchanged.
   - html/index.html: main.js cache-bust bumped to ?v=10.

LIVE AUTO APPLY (fixed16)
-------------------------
NeuCurve Settings > Auto Apply (existing toggle) now behaves like a live link to After Effects:
- Click a keyframe (or several) in the timeline, then move/edit the graph in NeuCurve: the selected keyframes are
  updated continuously WHILE you drag (Bezier model: at most one update every ~70 ms, ~130 ms on AE 2019/2021),
  so the After Effects Graph Editor follows in real time. The final value is always sent when you let go.
- The LAST keyframes you clicked are remembered (jsx/host.jsx: NC_liveStatus / NC_liveRun). If you deselect or click
  elsewhere, Auto Apply keeps targeting them and re-selects them for you (Bezier model). If they no longer exist
  (deleted / moved), it asks you to click a keyframe again.
- A small badge on the graph shows the target: green = keyframes currently selected, yellow = using the last ones you
  clicked, red = nothing to target yet ("click a keyframe"). The dot turns blue while an update is running.
- Works in the Curve tab AND in the Large Graph Editor window (before, Auto Apply never ran in that window).
  A change that only arrives by sync from the other NeuCurve window is NOT applied again (no double apply).
- Elastic / Bounce / Wave / Steps / Custom(bake) create keyframes, so they do not run on every mouse move: they
  re-apply 450 ms after you stop changing, on the keyframes that are currently selected.
- Live updates are silent (no "Applying..." toast); errors are shown at most once every 3 s. The manual APPLY button
  is unchanged. Each live update is its own undo step in AE (identical repeats are skipped).
Files: neucurve/nc-live.js + nc-live.css (new), assets/index.js (small patches: __ncLive hooks, ZL(), NC_liveRun
bridge), jsx/host.jsx (end of file).

TEXTFLEX (fixed: "textTotal is not defined")
-----------------------------------------
After Effects only defines textIndex / textTotal inside an Expression Selector's Amount, so an expression written
directly on an animator property (Position, Opacity, ...) errors out. TextFlex therefore builds ONE animator named
"TextFlex_Animator": the Expression Selector Amount holds the stagger + bounce/ease math (Direction, Delay, In/Out/
In-Out, Markers, Overshoot/Ease), and each checked property just holds the value typed in the panel. Text > More
Options > Anchor Point Alignment is set to [0,0] and Grouping follows Based On. Re-applying replaces the old animator.
Files: jsx/host.jsx (TF_apply, _tfAmountExpr), js/main.js (TextFlex tab - UI unchanged).

CURVE TAB: GRADIENT ONLY BEHIND THE GRAPH + COMPACT LIVE BADGE
--------------------------------------------------------------
1) Background Gradient (NeuCurve Settings) used to be a full-window layer, with the preset / Save / library boxes made
   translucent on top of it, so the gradient showed through those boxes. It is now mounted INSIDE the graph area
   (.canvas-area, see placeGrad() in neucurve/nc-extras.js) so it is the curve's own background, and the Apply / Save
   row, library cards, rail and hint bar keep their normal solid colours (or the panel Background-color tint).
   neucurve/nc-bg.css: the gradient-only rules now make just .canvas-area / .canvas-container / .curve-svg see-through.
   (The Graph Background IMAGE keeps its previous full-window behaviour.)
2) The LIVE badge (neucurve/nc-live.js + nc-live.css) no longer prints the layer / property name. It shows a short
   phrase ("LIVE · 3 keys", "LIVE · last", "LIVE · pick key", "LIVE · no comp"), is smaller and slightly transparent, and
   sits in the bottom-right corner of the graph instead of the top (clear of the curve start and the model tabs).

CURVE TAB AUTO APPLY v3 (cursor flicker fix)
--------------------------------------------
Auto Apply (NeuCurve Settings) was rewritten in neucurve/nc-live.js. The old version polled After Effects
(NC_liveStatus) every ~350 ms while the Curve tab was open and Auto Apply was ON; each poll runs on AE's main thread
and made AE reset the mouse cursor (arrow <-> I-beam flicker over the expression box). Now there is NO timer: the
last clicked keyframes are remembered with a single request when the pointer enters the panel (180 ms dwell, max once
per 2 s), and NC_liveRun reads the selection itself on every apply. Auto Apply OFF = nothing is sent to AE.
Live applying while you edit the graph works exactly as before.

CURVE TAB FALLING EFFECT (PARTICLES / RAIN) SETTINGS
----------------------------------------------------
NeuCurve Settings > "Falling Effect": choose Off / Particles / Rain, plus Color and Opacity (0-100%). It falls over
the preset Library area of the Curve tab (same zone as before; default = white Particles, 100% = unchanged look).
Stored as localStorage neucurve_pEffect / neucurve_pColor / neucurve_pAlpha and synced live between windows.
UI: neucurve/nc-extras.js (+ nc-extras.css). Effect: neucurve/nc-particles.js. "Reset effect" restores defaults.

FIX: BACKGROUND GRADIENT = WHOLE CURVE-TAB BACKGROUND (v5)
----------------------------------------------------------
The gradient used to be mounted inside .canvas-area, so it only filled the graph box. It is now a full-window layer
behind #app (neucurve/nc-extras.js placeGrad), and with it ON neucurve/nc-bg.css makes the graph, side panels, Apply /
tool row, library header and preset grid translucent so the gradient shows around and behind them. Gradient OFF =
unchanged. A Graph Background image is still drawn on top of the gradient.

UPDATE (v6): the gradient no longer shows inside the graph box - the graph keeps its own solid background and the
gradient only fills the area below it (tool row, Apply, library). Rule lives in neucurve/nc-bg.css (nc-has-grad).

ANIMATOR TEXT TAB (v7)
----------------------
- The "TextFlex" tab is now named "Animator Text" (tab tooltip/label in html/index.html, panel title in js/main.js,
  After Effects undo step + success message in jsx/host.jsx). Internal ids (data-tab="textflex", the
  "TextFlex_Animator" animator name, saved presets key) are unchanged so existing presets and layers keep working.
- Preset bar: the Load button is gone. Choosing a preset in the dropdown loads it immediately (js/main.js, TextFlex
  render, #tf-preset-select "change"). Save / Delete / Refresh work as before.

v8 - ADJUST BACKGROUND + GRADIENT LOOK
--------------------------------------
- Adjust Background (Settings > Graph Background): Zoom / Position X / Position Y now go through NeuCurve's own
  synced stores (assets/index.js: NcBz / NcBx / NcBy, next to the opacity store) instead of a separate event path, so
  they update the Curve tab and the graph window exactly like Opacity does (persist + live sync + storage event).
  nc-bg.js setVal() uses those stores; dragging writes localStorage live and pushes the stores on mouse-up.
- Gradient look (nc-bg.css, nc-has-grad): below the graph it is now one continuous surface - rows, library header
  and grid are transparent; only the tool pill, Apply group, library select and preset tiles get a soft dark glass.

v9 - BACKGROUND GRADIENT REMOVED
--------------------------------
The "Background Gradient" setting (NeuCurve Settings) and all its code (nc-extras.js, nc-bg.css, #nc-grad-layer)
are gone. Settings now: colors, Auto Apply, Overshoot, Handle Style, Falling Effect, Layout, Graph Background.
Old neucurve_grad* values left in localStorage are ignored.
Graph Background (image/GIF + Adjust Background): tested with two separate simulated windows (Settings -> Curve tab):
image, opacity, zoom and position all reach the Curve tab live (nc-bg.js + NcBz/NcBx/NcBy stores in assets/index.js).

v10 - ADJUST BACKGROUND REBUILT (adjusts the REAL NeuCurve background)
----------------------------------------------------------------------
Root cause of "Zoom / Position do nothing, only Opacity works": NeuCurve draws its Graph Background itself, as an
<image> inside the graph SVG (svg.curve-svg > image, bound to the opacity store). Older nc-bg.js added a second layer
behind the graph and moved THAT, so the visible image never changed.
Now neucurve/nc-bg.js rewrites x / y / width / height of that very <image> (CSS "cover" maths, zoom 100-300 %,
position 0-100 %), in the Curve tab and the Large Graph Editor, png/jpg/gif. No extra layer / nc-has-bg class any more.
Settings > Graph Background > Adjust Background: preview frame with the graph's real shape (aspect is reported by the
Curve tab), drag = move, scroll = zoom, Esc = Done, sliders Opacity / Zoom / Position X / Position Y, Reset, Done.
Note: at Zoom 100 % only the axis the image overflows can move (same as CSS background-position).
Tested with two simulated windows (Settings -> Curve tab): opacity, zoom, X, Y and preview drag all update the Curve tab.

v11 - ADJUST BACKGROUND: FULL-WINDOW PREVIEW
--------------------------------------------
The preview now covers the whole Settings window. The bright frame is exactly what the graph shows (same shape as the
real graph); everything outside it is dimmed, so you can see the rest of the image while dragging / scrolling / using
the sliders. Files: neucurve/nc-bg.js (buildPreview/layoutPreview), neucurve/nc-bg.css (#nc-bg-prev, #nc-bg-frame).

v12 - Rain is calmer: fall speed reduced ~37% (neucurve/nc-particles.js CONFIG.rain.speed 300-520 -> 190-330 px/s).
Tweak that one line to taste.

CURVE TAB: "FLOW" LOOK (neucurve/nc-flow.css + nc-flow.js)
-----------------------------------------------------------
The Curve (NeuCurve) tab now follows the Flow reference layout:
  model tabs (rounded, active = lighter box)  >  rounded graph with heart handles + corner expand icon
  >  row 1: reset | import (Read from AE) | speed graph | [x1, y1, x2, y2] value pill | star
  >  row 2: << | hourglass (Invert) | >> | APPLY | settings
  >  accent divider bar  >  scrub slider  >  toolbar: library select, templates, expression, preview, bake, live,
     options  >  preset tiles (rounded squares, selected = accent border, names hidden - hover shows the title).
nc-flow.js MOVES the original buttons (it does not clone them), so every handler / active / disabled state of the
compiled bundle keeps working. New behaviour: the value pill is computed live from the Bezier handles (click = copy
cubic-bezier(...)); << >> select the previous / next preset; the star saves the current curve as a preset (switches
the library to "Sav" and presses its + tile). Reset icon = Remove Expressions, import icon = Read from AE (same
functions as before, new icons). The "Open Large Graph Editor" button now sits in the graph's bottom-right corner.
First run only (localStorage flag neucurve_flowInit): curve + handle color and the UI color default to Flow yellow
(#FFD21F) and the handle style to Heart; change them afterwards in NeuCurve Settings as usual. Buttons/APPLY/active
states follow the panel Theme color (--mt-accent) and fall back to the same yellow.
Tune: variables at the top of nc-flow.css (--fl-accent, --fl-bg, --fl-btn, --fl-radius ...).
Off switch: remove the nc-flow.css <link> and the nc-flow.js <script> lines in neucurve/index.html (and, if you want
the old defaults back, delete localStorage keys neucurve_flowInit/uiColor/graphLineColor/handleColor/hStyle/hSize).

CURVE TAB: AUTO APPLY BUTTON STATE (nc-flow.js syncAuto + end of nc-flow.css)
-----------------------------------------------------------------------------
When NeuCurve Settings > Auto Apply is ON, the APPLY button turns gray and reads "AUTO APPLY" (html gets class
"nc-auto-on"; the label is a CSS ::after, the button's own text/handlers are untouched, so a click still applies
manually). Turning it OFF restores the yellow APPLY. State is read from localStorage neucurve_autoApply on the
storage event, the com.neucurve.sync event, window focus and a cheap 0.8 s poll (never sent to After Effects).
Colors: html.nc-auto-on rules at the bottom of nc-flow.css.

CURVE TAB: GLOW (Flow reference)
--------------------------------
neucurve/nc-glow.js: the curve glow is now 6 wider/softer stacked strokes blended with mix-blend-mode:screen (it also
lightens the Graph Background image under the curve) + a radial-gradient halo behind every handle (HALO_R / HALO_A).
neucurve/nc-flow.css (end): glow under the selected preset tile, under the active model tab, the accent divider bar,
the star and a light one on APPLY. Tune LAYERS/HALO_* in nc-glow.js; remove the "GLOW" block in nc-flow.css to drop the rest.

v13 - SMOOTHER CURVE GLOW, NEUCURVE COLORS INDEPENDENT, SCALE UI
-----------------------------------------------------------------
1) Curve glow smoother (neucurve/nc-glow.js): the glow is now 22 thin stacked strokes whose opacities are computed
   so the sum follows a Gaussian falloff (no more visible rings/bands). The handle halo gradient also has 8 eased
   stops instead of 2. Tune GLOW_PEAK (brightness), GLOW_SIGMA (spread), GLOW_RADIUS (cut-off), GLOW_STEPS
   (smoothness vs. work) at the top of the file; HALO_R / HALO_A for the handle halos.
2) NeuCurve colors no longer follow the Multi Tool Theme color. The accent (buttons, active states, preset borders,
   APPLY, preview dot) now comes only from NeuCurve Settings > UI Color (--ui-color, written by the bundle); the
   curve from Graph Line Color and the handles from Handle & Node Color. Files: nc-theme-sync.js (theme hex is
   ignored; new --nc-ui-rgb helper var), nc-theme-sync.css, nc-flow.css (--fl-accent = var(--ui-color)),
   nc-fluid-polish.css. Settings > Background color still re-tints the Curve tab base as before.
3) Settings > Scale UI (70-150%, default 100%): zooms the whole interface (text, boxes, buttons) via CSS `zoom` on
   .app driven by --ui-scale (css/style.css end of file; Settings.initUiScale/applyUiScale in js/main.js; markup
   #ui-scale-field in html/index.html; saved as localStorage mtx.uiScale; "Reset everything" resets it too).
   While the slider is held (mouse, touch or arrow keys) the Settings window fades out (body.is-scale-edit) so the
   real UI can be seen; it returns on release. The Settings window itself, toast and context menu are not scaled.
   The NeuCurve iframe is not scaled by it (its box still fills the Curve tab).
   Cache-bust bumped: style.css ?v=10, main.js ?v=12.

v14 - LANDSCAPE: LEFT SIDE OF THE CURVE TAB CONTROLS CUT OFF
-------------------------------------------------------------
In landscape mode (graph left, presets right) the left ~32px of the control rows under the graph (reset button, "<<",
library select / "Sav", book icon) was covered by a dark strip: NeuCurve's .sidebar-extension-bg (absolute, left:0,
width 32px, #141414) that extends the model rail downward. The Flow layout removes the 40px left padding of the action
area, so the strip ended up on top of the buttons. Fix: neucurve/nc-flow.css hides .sidebar-extension-bg
(next to the "landscape" rule near the end of the layout section).

CURVE TAB - EASE BUTTONS, INVERT, LANDSCAPE LAYOUT
---------------------------------------------------
- Row under the value pill is now:  [Ease Out] [Ease] [Ease In]  APPLY  gear.  They apply NeuCurve's built-in
  presets "Ease Out" / "Ease" / "Ease In" no matter which library is showing (hook window.__ncApplyDefault added
  to assets/index.js right after "Lr.subscribe"; nc-flow.js applyDefault() falls back to clicking the tile).
- Invert (hourglass) moved to the library toolbar, right after Live Playhead.
- Landscape (panel wider than 480px, or Settings > layout = landscape): model tabs are a horizontal pill bar above the
  graph, the scrub slider + library toolbar sit at the top of the right column above the preset grid, preset names
  are shown under each tile (portrait too), tiles have no dark box (thumbnail canvas fill removed in assets/index.js).
  navStripWidth patched 32 -> 0 (2 places) because the old vertical rail no longer lives inside the graph.
- nc-flow.js remeasure(): re-fires the bundle's resize listener when the graph box changes size, otherwise the graph
  stayed at its old height and was cut off at the bottom.

CURVE TAB - THINNER GLOW + PREVIEW BALL RANGE
---------------------------------------------
- Glow is much lighter now. Curve: neucurve/nc-glow.js  GLOW_PEAK .50->.26, GLOW_SIGMA 11->4.5, GLOW_RADIUS 36->15,
  GLOW_STEPS 14, handle halo HALO_R 11 / HALO_A .22. Preset tiles: thumbnail glow strokes reduced (assets/index.js, search
  "ze.lineWidth=7"). Selected tile / active tab / divider / star / APPLY glows reduced in nc-flow.css.
- Preview ball (the white circle on the scrub slider) used to move only between 15% and 85% of the track, so it looked
  "ahead" of the line at the start and stopped short at the end. It now covers the full track: at t=0 its left edge
  touches the start of the line and at t=1 its right edge touches the end (assets/index.js, component with
  "preview-track-wrapper": calc(5px + (100% - 10px) * value); 5px = half of the 10px ball in nc-flow.css).

CURVE TAB - EASE BUTTON ICONS
-----------------------------
Ease Out / Ease / Ease In buttons use the keyframe-shaped icons copied from the Flow reference (nc-flow.js: kf() helper +
ICON.easeOut / ease / easeIn, 25x25 filled SVG paths; sized in nc-flow.css, "Ease Out / Ease / Ease In: keyframe icons").

CURVE TAB: GRAPH MORPH ANIMATION (neucurve/nc-morph.js + nc-morph.css)
-----------------------------------------------------------------------
Switching the curve mode (Bezier / Custom / Elastic / Bounce / Wave / Steps) now morphs the old graph into the new one
(380 ms, cubic ease-out with a tiny overshoot, the same feel as Flow) instead of jumping. The handles fade out while the
graph morphs and fade back in afterwards. NeuCurve's own Y-axis easing keeps running underneath; the morph always blends
towards the newest shape, so the last frame is exactly the app's own graph. Switching tabs again mid-morph continues from
the in-between shape. Dragging / loading a preset is untouched. Turns off with Settings > Animations = off.
Tune: DURATION (ms) / GRID (samples) at the top of nc-morph.js. Remove: delete the <script src="./nc-morph.js"> and
<link href="./nc-morph.css"> lines in neucurve/index.html.

MOTION TOOLS TAB: removed (tab, css/motion-tools.css, js/motion-tools.js, jsx/motion-tools.jsx and their hooks in
index.html, main.js, host.jsx).

CURVE TAB: HANDLE GLIDE + WHEEL TAB SWITCH (neucurve/nc-morph.js)
------------------------------------------------------------------
- Handles no longer fade: during the mode morph every handle glides from where the old mode had it to where the new
  mode wants it (same 380 ms easing as the curve). Extra handles sprout from the last old handle. The thin handle /
  guide lines fade back in after the glide.
- Mouse wheel over the mode tabs (Bezier / Custom / Elastic / Bounce / Wave / Steps) switches the mode: wheel down =
  next tab, wheel up = previous tab (stops at the first / last). Works for the horizontal bar and the vertical rail.
  Tune STEP (wheel distance per switch) and COOLDOWN (ms) in the wheel block of nc-morph.js.

NEUCURVE SETTINGS: GUIDE TAB + "VISIT WEBSITE" REMOVED
------------------------------------------------------
The Settings popup (neucurve/assets/index.js, component with the "Settings | Guide" header) no longer has the Guide tab
(the header now only shows "Settings") and the "Visit Website" button above the version number is gone. The version
label (v2.10.0) stays.

v15 - CURVE TAB: LANDSCAPE MODE TABS (WHEEL + MORPH), RIGHT SIDE CUT OFF, FLICKER GUARDS
-----------------------------------------------------------------------------------------
1) Landscape: mouse wheel over the mode tabs did nothing and switching modes did not animate. Root cause: the compiled
   bundle has two different tab markups - portrait = ".mtab" in ".model-tabs-horizontal", landscape = ".nav-tab" in
   ".model-nav-strip" (nc-flow.js turns it into the pill bar). nc-morph.js only knew ".mtab". It now handles both
   (TAB_SEL / TAB_BOX_SEL at the top of nc-morph.js): the morph/handle glide starts on either, and the wheel switches
   the mode inside whichever tab box the pointer is over (also the Graph Editor window's .model-rail).
2) Landscape: right side cut off (last toolbar icons beside the library select were clipped). The library toolbar
   (.fl-side .library-header) now wraps instead of overflowing, the right column can shrink (min-width:0) and the preset
   grid scrolls vertically only. See the "v15" block at the end of nc-flow.css.
3) Fast flicker guards (nc-flow.js): (a) build() rewrote class="fl-expand" on every pass; a same-value write still queues a
   MutationObserver record and that observer watches "class", so build() re-armed itself every frame forever - now only
   written when different (same for the APPLY button title); (b) the observer ignores "d" writes and anything inside
   g.nc-glow (nc-glow / nc-morph rewrite those constantly); (c) remeasure() stops firing resize if the graph box keeps
   changing size (more than 6 times in 1 s), which would otherwise show as blinking. Cache-bust ?v=15 added to
   nc-flow / nc-morph in neucurve/index.html.

[v17] NEUCURVE: RIGHT COLUMN, ICONS, GRADIENT MENU, HOVER POLISH
-----------------------------------------------------------------
1) Landscape right column: the preset dropdown has its own full-width row; the tool icons (templates, expression, preview,
   bake, live, options) sit in a row BELOW it, equal widths, nothing clipped (neucurve/nc-polish.css + .fl-toolrow in nc-flow.js).
2) New icons that match each button's function (ICON table at the top of neucurve/nc-flow.js).
3) NeuCurve Settings > Background Gradient: on/off, 6 presets, Color 1/2, Glow, Direction, Intensity, Area (Whole panel / Graph only),
   Reset. Code: neucurve/nc-extras.js (UI + engine), neucurve/nc-grad.css (translucent surfaces). Keys: neucurve_grad*.
4) Hover / press / focus polish: css/hover-polish.css (main panel, all tabs) and the end of neucurve/nc-polish.css (Curve tab).
   Delete the file + its <link> to undo any of these.

[v18] NEUCURVE: FREE GRAPH SIZE (all layouts)
---------------------------------------------
Drag the small grip at the bottom-right corner of the graph (Curve tab / large graph window) to resize the plot with no fixed
aspect: wider, taller, square, anything. Shift = keep proportions, double-click = back to auto. Remembered separately for
portrait and landscape; "auto" layout simply uses whichever is showing. Also in NeuCurve Settings > Graph Size (4 sliders + reset).
Files: neucurve/nc-gsize.js (grip + storage/sync), nc-grad.css (grip style), nc-extras.js (Settings sliders), and a small patch in
assets/index.js (search "__ncGS": plot-size calc now asks window.__ncGS(isLandscape) and skips the old 0.8-1.3 aspect clamp when
a custom size is set; window.__ncGBump / __ncGPlot are exposed). Keys: neucurve_gWp gHp gWl gHl (25-100, empty = auto).

TOOLTIP + LEFT NAVIGATION (build fixed14)
-----------------------------------------
- Tooltip fix (js/mt-tooltip.js): it used to stay hidden after a click / scroll / wheel until the cursor left the
  element, and never came back after a panel re-render or window blur. Now it returns as soon as the cursor
  moves again, and picks up the element under the cursor on mousemove (self-heal).
- The left navigation has no tooltips any more (title="" removed from the sidebar buttons, mt-tooltip ignores .sidebar).
- Menu tiles (.tool) now have a tooltip with the tile's full name (title set in buildTool() in js/main.js).
- Left navigation auto-expands after 5 s of hovering (css/sidebar-expand.css + js/sidebar-expand.js) and shows the
  tab names; it collapses smoothly when the cursor leaves. Change DWELL (ms) in js/sidebar-expand.js and
  --sbx-w / --sbx-dur in css/sidebar-expand.css.

LEFT NAVIGATION: CENTRED HIGHLIGHT (build fixed15)
--------------------------------------------------
- The icon / name looked pushed down inside the active highlight. Causes: the highlight glow was offset 4px downward,
  the icon and name had no common centre line, and on a short panel / other UI scale the tab buttons were squeezed
  (flex-shrink) while the highlight kept its fixed height, so it stuck out below the icon + name.
- css/sidebar-center.css (new, linked after sidebar-expand.css): icon + name are block boxes centred by flexbox,
  symmetric glow. Delete the file + its <link> to undo.
- css/sidebar-center.css also stops the tabs from shrinking (the list scrolls instead).
- js/main.js moveIndicator(): the highlight copies the active tab's offsetHeight, so both always match.

FIX 16 (Curve tab, right column)
--------------------------------
neucurve/nc-fix16.css (linked last in neucurve/index.html): preset tiles no longer show a dark block - only the square
preset-graph thumbnail gets a box (hover / selected), the name stays outside it, and the selected glow fits the thumbnail.
The scrub (preview) circle has no black box / dark ring behind it any more.

FIX 17 (Curve tab, preset area)
-------------------------------
neucurve/nc-fix17.css (linked after nc-fix16.css): the big dark block behind the preset grid is gone; every saved
(user) preset graph has its own box around the thumbnail (name outside); a soft white ambient glow sits on the right
side of the preset area. Tune --nc-amb-white / --nc-amb-width at the top of the file (0 = no glow).

FIX 18 (Curve tab, control bar)
-------------------------------
neucurve/nc-fix18.css (linked after nc-fix17.css): the gray boxes (value pill, Ease Out/Ease/Ease In buttons, AUTO APPLY,
library select) use the same fill/border/hover as the saved preset tiles. Variables --nc-box-* at the top of the file.

CURVE TAB PRESET BOXES (fix19)
------------------------------
Every preset graph tile (built-in AND saved) now has a rounded translucent box behind the graph, like the reference
photo; the preset name stays below the box. neucurve/nc-fix19.css (loaded last) replaces the old rule of nc-fix17.css
that boxed only saved presets. Hover = lighter fill + #3a3a3a border, selected = accent border + glow. Colors come from
--nc-box-* in nc-fix18.css; corner radius is 12px in nc-fix19.css.

TOOLTIP (fix20)
---------------
css/mt-tooltip.css: the custom tooltip now uses the same box as the preset tiles (10px corners, 1.5px soft white border,
inset highlight; in the Curve tab it follows --nc-box-border). js/mt-tooltip.js: the native browser tooltip no longer
slips through - a titled child inside a titled parent gets its own custom tooltip, a 120 ms watchdog takes over the
title of whatever is really under the cursor (re-created nodes, disabled buttons, titles the app puts back), and a
leftover title on the left navigation is removed instead of popping the native tooltip.

NEUCURVE STUCK-DRAG FIX (idle / screensaver)
--------------------------------------------
If a mouse button release never reached the panel (released outside the CEP panel, screensaver, lock screen), the
bundle kept its drag active; the first mouse move afterwards (buttons = 0) applied a huge delta and the Bezier
handles slammed to 0/1 (S-shaped curve with both handles at the extremes). assets/index.js, function Q (mousemove
handler): a mousemove with no button pressed while a drag / box-select is active now ends the drag (calls Ve) instead
of moving anything.

TEXTFLEX "BASED ON WORDS/LINES" EXPRESSION FIX
----------------------------------------------
The Amount expression read the layer text with text.sourceText.value.text, which is undefined inside an expression
("Cannot read property 'length' of undefined"). It now uses String(thisLayer.text.sourceText) (jsx/host.jsx _tfAmountExpr).

TEXTFLEX WORDS/LINES GROUPING FIX
---------------------------------
jsx/host.jsx _tfAmountExpr: the word/line grouping now detects whether After Effects counts line-break characters in
textIndex/textTotal (textTotal vs source length) so Words/Lines stay correct on multi-line text; spaces and line breaks
take the group of the word before them. Verified by running the generated expressions in Node against mocks
(230,400 combinations of Based On / Direction / Mode / Style / Markers: no errors, no NaN).

SMOOTH DROPDOWN MENUS (js/mt-select.js + css/mt-select.css)
-----------------------------------------------------------
Every <select> (TextFlex Based on / Direction / Preset, Add Shortcut type, Easy Layer label colors, Clock Position...)
now opens a themed, animated menu instead of the OS popup: fade + scale from the field, staggered items, hover and
keyboard highlight, check mark on the current value, flips above when there is no room, type-ahead, Esc / outside
click closes. The native <select> stays in place, so .value and "change" listeners are unchanged. Opt out for one
select with data-native="true". The same CSS file also softens the right-click menus (.ctx-menu) and the accordion
bodies (.collapse). Respects data-reduce-motion="true".

THEMED COLOR PICKER (js/mt-colorpicker.js + css/mt-colorpicker.css)
-------------------------------------------------------------------
Every <input type="color"> (Settings > Theme color / Background color, Add Shortcut colour, the accent menu's
"Custom Color") opens a themed popover instead of the OS colour dialog: saturation/brightness field, hue slider,
old/new preview, HEX + RGB fields, quick swatches, recent colours, eyedropper where supported. The input keeps
working (value, "input" while dragging, "change" on close). The Color Palette > Custom Color wheel (.cw) is NOT
changed. Opt out per input with data-native="true".

SMOOTH SPIN BOXES (js/mt-spinbox.js + css/mt-spinbox.css)
---------------------------------------------------------
Every <input type="number"> loses the tiny OS arrows and gets a two-part stepper on its right edge: the half under
the pointer lights up in the theme colour, a press pulses the field, holding repeats and accelerates (x1 -> x2 -> x5),
Shift = x10 (click, ArrowUp/ArrowDown, wheel), and the mouse wheel steps a FOCUSED field only. min / max / step are
respected and "input" / "change" events fire as before. Opt out per field with data-native="true".

v13 - Curve tab Particles: denser and smoother (neucurve/nc-particles.js). CONFIG.density 1/7000 -> 1/2600, max 70 -> 160, min 8 -> 22; fades use smoothstep easing, sideways sway is time-based (no jitter when speed varies), softer sprite edge, high-quality image smoothing, re-entry pause 1.8s -> 0.6s, frame dt clamp 50ms -> 34ms. Too busy? lower CONFIG.density (e.g. 1/3500) or CONFIG.max. Rain is unchanged.

AUTO UPDATE ("Update Now")  -  v1.1.0
-------------------------------------
Files: js/mt-updater.js, css/mt-updater.css, version.json, plus the banner / Settings > Updates markup in html/index.html.

What the user sees: a small banner slides in at the top of the panel when a newer version exists:
"Update available  v1.1.0 -> v1.2.0"  [Update Now] [Later] [What's new]. Settings > Updates has "Check for updates"
(and an "Update Now" button once something newer is found). Update Now downloads the new zip, installs it over the
current folder and reloads the panel by itself. If manifest.xml or jsx/host.jsx changed, it asks to restart
After Effects instead. Nothing is installed without the user pressing Update Now.

ONE-TIME SETUP (publisher)
1. Create a free GitHub account + a repository (e.g. "multitool"). It must be PUBLIC so the panel can read the releases.
2. Edit version.json:  { "version": "1.1.0", "repo": "YOUR-USERNAME/multitool" }   then install that build once by hand.
3. To publish an update: raise "version" in version.json (and ExtensionBundleVersion / Extension Version in
   CSXS/manifest.xml to match), zip the CONTENTS of the MultiTool folder (CSXS, html, css, js, jsx, neucurve,
   version.json, README.txt at the zip's top level), then on GitHub: Releases > Draft a new release > tag "v1.2.0"
   (same number as version.json) > attach the .zip > write what changed in the description (shown under
   "What's new") > Publish release. Tick nothing as pre-release / draft (those are ignored on purpose).
4. Everyone running an older version gets the banner on their next panel start (silent check, at most every
   6 hours; "Check for updates" in Settings checks immediately).

HOW IT STAYS SAFE
- HTTPS only, from github.com. The zip's SHA-256 is verified against the checksum GitHub stores for the asset
  (or a line "sha256: <64 hex>" in the release description); a mismatch discards the download untouched.
- The current install is copied to ~/Documents/MyMultitoolExtension/UpdateBackup before anything is overwritten.
  If copying fails half-way, the backup is restored automatically. Settings, backgrounds, snippets and presets live
  outside the extension folder (Documents / localStorage), so they are not touched.
- The installed "repo" in version.json is kept even if a new zip ships the OWNER/REPO placeholder.
- Files are only overwritten / added, never deleted, so a removed file in a new version can remain as an unused leftover.
- Unpacking uses the operating system's own tool (PowerShell Expand-Archive on Windows, ditto on macOS): no extra libraries.
- Needs write permission to the extension folder: fine in %APPDATA%\Adobe\CEP\extensions (Windows) or
  ~/Library/Application Support/Adobe/CEP/extensions (macOS); the system-wide CEP folders need admin rights.
- Until "repo" is set to a real value the feature stays idle (Settings > Updates says it is not set up).

v1.1.1+ note: "Check update" now sits in the Settings footer (between "Reset everything" and "Done"). The sidebar
Refresh Panel button also checks for updates: it sets localStorage "mt_update_force_check", and after the reload
js/mt-updater.js checks immediately (ignoring the 6 h throttle) and shows either the update banner or a toast
"Panel refreshed. You are up to date (vX)". Errors / offline stay silent in this path.

v1.1.2 note - spin box in the Curve tab: neucurve/index.html is a separate page, so it never loaded js/mt-spinbox.js / css/mt-spinbox.css
and its number fields kept the tiny native arrows. It now loads both (plus neucurve/nc-spinbox.css, which tints the stepper with NeuCurve's
own UI colour via --nc-ui-rgb). Any new page added to the extension must load these two files too to get the same stepper.

v1.1.3 note - Settings now always opens from the top: Settings.open() in js/main.js focused the "Done" button (bottom of the dialog) with a plain
focus(), which scrolled the dialog down to it. It now uses focus({ preventScroll: true }) and resets the dialog's scrollTop to 0.

INTERFACE STYLE: GLASS / MATERIAL YOU  (Settings > Style)
---------------------------------------------------------
Files: js/mt-uitheme.js, css/mt-uitheme.css (the picker), css/material-theme.css (the Material You look), small hooks in html/index.html
and js/main.js. Saved in localStorage "mtx.uiTheme" ("material"; no value = Glass). Settings > Reset everything puts it back to Glass.
- Glass = the original look (css/glass-theme.css), still the default and untouched.
- Material You = light pastel-lavender canvas with a faint grid, pill buttons with soft raised shadows, rounded cards, navy text, filled accent
  buttons. Active only under <html data-ui-theme="material">; delete css/material-theme.css (+ its <link>) to remove it entirely.
- Material You is a LIGHT style: it pins <html data-theme> to "light" (main.js syncTheme() respects that; leaving it re-syncs with the AE UI).
- Settings > Theme color still sets the accent (tonal states are that colour at low alpha). Settings > Background color is NOT used in
  Material You (its tokens are overridden with !important); a Background image / animated background still shows.
- The Curve tab (NeuCurve) is a dark app with no light variant, so in Material You it sits in a rounded dark card.
- To tweak the look: the --mu-* tokens at the top of css/material-theme.css (canvas, ink, shadows, pill gradient).

MATERIAL YOU (Settings > Style > Material You)
-----------------------------------------------
A Pixel-style dynamic palette. js/mt-material.js turns Settings > Theme color into a tonal palette (primary / secondary /
tertiary + tinted neutrals) and writes --md-* variables on <html>; css/material-theme.css only reads them. Flat tonal cards,
24-28px corners, pill indicator on the sidebar, filled-tonal buttons, Material switches. Glass is untouched.
 - Palette: 8 quick swatches under Theme color (or any colour via the Theme color picker).
 - Light / Dark: picks the scheme. Choosing one resets the Background color to the palette's own.
 - Background color: now works in Material You. Cards, borders and text are derived from it, and text flips to
   light/dark automatically depending on how bright the colour is. "Default" next to it goes back to the palette's background.
   It is stored separately (mtx.mdBg) from the Glass background colour, so switching styles never changes the other one.
 - The Curve (NeuCurve) tab stays a dark rounded card in both styles.

EXPORT GIF (Tools tab)
----------------------
Tools > "Export GIF" renders the active comp as an animated .gif, no Media Encoder / ffmpeg / plug-in needed.
 - Options: Range (Work Area / Entire Comp), Width, Frame rate, Colors (256/128/64), Background (Transparent / White / Black),
   Loop forever, Dither, Optimize file size. They are remembered between sessions (mtx.gifOptions).
 - Flow: jsx/host.jsx TOOLS_gifRender renders a PNG sequence (RGB + straight alpha) into a temp folder through a temporary
   Render Queue item (removed afterwards, other queued items are paused and restored). js/mt-gif.js then builds ONE shared
   palette (median cut), maps every frame to it (optional Floyd-Steinberg dithering), stores only the changed rectangle per
   frame when "Optimize" is on, LZW-encodes and writes <CompName>_<YYYYMMDD-HHMMSS>.gif. The temp folder is deleted at the end.
 - The save folder is the SAME one Save Frame uses (folder icon on either button changes it). An existing file is never
   overwritten (name_2.gif ...). While encoding, the Export GIF button turns into "Cancel".
 - Playback speed is exact: the GIF's total duration equals the rendered time range (delays are distributed in 1/100 s steps).
 - Limits: GIF has 1-bit transparency only (no soft edges; "Optimize" is skipped for Transparent), max 1000 frames per export
   (lower the fps or use a shorter range), needs Node.js in the panel (already enabled via --enable-nodejs in the manifest).
 - Files: js/mt-gif.js (encoder), css/mt-gif-export.css, Export GIF section in UtilityTools (js/main.js), TOOLS_gifRender (jsx/host.jsx).

IDLE SCREENSAVER + CURVE TAB FIX
--------------------------------
Idle Mode used to park the whole UI with display:none. That shrank the NeuCurve iframe to 0x0, and when you came back
the graph measured a wrong height (plot sat too high at the bottom). Parking now moves the UI off-screen with a
transform (css/style.css, body.is-idle-parked .app) so every box keeps its real size and nothing is re-measured.

SCRUBBY NUMBER FIELDS (js/mt-scrub.js + css/mt-scrub.css)
---------------------------------------------------------
Every number field in the panel (Animator Text: Position X/Y/Z, Anchor Point, Rotation, Scale, Skew, Tracking, Blur, Opacity;
Tools, Quick Comp Edit, Export GIF ...) can be changed by dragging left / right, like After Effects:
 - drag the small label next to the field (X, Y, Z, Width ...), or drag the field itself while it is not focused;
 - 1 px = one "step" of the field, Shift = x10, Alt = x0.1; min / max are respected;
 - a plain click still focuses and selects the field for typing; the right edge strip stays the up / down stepper (mt-spinbox.js);
 - "input" fires while dragging and "change" on release, so the values are read exactly as if typed (and are kept across tab switches).
Opt out for a field with data-no-scrub="true".

SETTINGS > STYLE PREVIEW + GLASS COLOUR SETTINGS
------------------------------------------------
- The "Material You" card in Settings > Style is now a miniature of the real style (navigation rail with pill indicator,
  flat tonal card, filled primary pill + tonal pill, no shadows). It is painted with the live Material You palette, so it
  follows Theme color, Light/Dark and Background color - also while Glass is the active style (js/mt-uitheme.js paintPreview(),
  fed by the "mt-palette-preview" event from js/mt-material.js; markup in html/index.html, look in css/mt-uitheme.css).
- The colour settings keep the GLASS look under Material You: the colour swatch inputs (Theme color / Background color) and the
  colour picker popup (translucent blur, hairline border, small radii). See section 10 of css/material-theme.css.

CURVE TAB AUTO LIGHT STYLE
--------------------------
NeuCurve now follows the panel's style automatically. When the panel is light (Settings > Style: Glass light / auto-light,
Material You light, or a light Background color) the Curve tab switches to a light look too: light surfaces taken from the
panel's real background color, dark text, dark hairlines/grid, dark preset graphs. Switching back to dark restores the
native dark look. Nothing to configure.
 - js/main.js (Curve.sync) now also posts { scheme, panelBgHex } and re-syncs when data-theme / Material palette change.
 - neucurve/nc-light.js (new) builds the light override stylesheet at runtime from NeuCurve's own CSS (neutral colors
   inverted, accent yellow untouched, dark text on the yellow APPLY button kept) - so future NeuCurve CSS is covered too.
 - neucurve/nc-theme-sync.js decides light/dark (scheme === "light", or a light picked Background color).

SETTINGS > STYLE PREVIEW FOLLOWS BACKGROUND COLOR
The Glass preview card in Settings > Style now takes the Background color you pick (and switches its light/dark look by that
color's brightness); previously it stayed fixed. The Material You card already followed its own background color.

CURVE TAB LIGHT LOOK - STATIC STYLESHEET
neucurve/nc-light.css is the pre-generated light look (all rules scoped to html.mt-light). nc-theme-sync.js adds that class itself
whenever the panel style is light (or a light Background color is picked), so the dark tab bar / borders / text flip even when
nc-light.js cannot read NeuCurve's stylesheets at runtime. nc-light.js still adds a runtime pass on top.

IDLE SCREENSAVER IN LIGHT STYLE
In a light style with no background image/GIF/video, the idle clock, date and the "You've been in After Effects for ..." chip
use dark text on a frosted white chip (css/style.css) instead of the old fixed white, which disappeared on the light panel color.
With a background media set, the clock keeps its white look. Dark style is unchanged.

FIX: NEUCURVE GRAPH SQUASHED IN LANDSCAPE WHEN THE PRESET PANEL IS DRAGGED LEFT
-------------------------------------------------------------------------------
Dragging the vertical divider to the left makes the graph column narrow. A saved Graph Size (Settings > Graph Size, also the
bottom-right grip; the sliders default to 100/100) used to switch the plot to "custom" mode, which bypassed the aspect limit and
let the plot fill the whole narrow-and-tall column (squashed). Now custom mode also caps the height at 1.25x the width (more
only if you deliberately chose H% > W%), so the graph stays proportioned and is centred in the column.
 - neucurve/assets/index.js: size block next to "__ncGS" (also exposes window.__ncGAv = free space before the cap).
 - neucurve/nc-gsize.js: the corner-grip drag now measures against __ncGAv (fixes the size jump after the first drag in auto mode).
 - neucurve/index.html: cache-bust ?v bumped (nc-gsize.js v=2, assets/index.js v=3).

FIX (follow-up): GRAPH STRETCHED WIDE WHEN THE PRESET PANEL IS DRAGGED RIGHT
Same cause, opposite direction: a wide graph column let the custom-size plot stretch horizontally. Custom mode now also caps the
width at 1.3x the height (more only if you chose W% > H%), matching the auto-mode limit. neucurve/assets/index.js (size block
next to "__ncGS"); cache-bust assets/index.js?v=4.

FIX: UPDATE NOT DETECTED UNTIL AFTER EFFECTS IS RESTARTED / "CHECKING..." STUCK (js/mt-updater.js, v=14)
- The silent check used to run ONCE, 5 s after the panel opened. A release uploaded while After Effects was already open was
  never noticed (and a panel refresh did not help if the Node network stack was stuck for the session). Now it re-checks quietly
  every 20 min and whenever the panel regains focus / becomes visible (at most every 5 min). "Check update" and Refresh Panel
  still check immediately.
- Network: the Node request and the OS network stack (PowerShell on Windows / curl on macOS) now RACE: the OS stack starts after
  4 s if Node has not answered, first good answer wins, a definite GitHub answer (rate limit / no release) is final, and the
  whole check always ends within 40 s (old worst case: Node 12 s, THEN PowerShell 45 s, in a row). Requests carry no-cache
  headers and a cache-busting query so no proxy/CDN copy is used.
- A failed automatic check is no longer silent: Settings > Updates shows "Automatic update check failed: ..." with the reason.
- Reminder: an update is only offered when the newest GitHub Release tag is HIGHER than version.json "version" of the installed copy.

FIX: QUICK SUDDEN GLITCH / HITCH IN THE CURVE TAB (js/ae2021-compat.js, ?v=10)
On After Effects 2021 (Chromium 74) js/ae2021-compat.js is active (gap / aspect-ratio fallback; it does nothing on newer hosts,
which is why it never showed in a modern browser). It watched every "style" change in the page, but its own fix-ups ARE style
changes: every pass reset the margins to empty and set them again, so the observer re-armed itself forever (measured with the
shim forced on: ~1,200 style writes per second on NeuCurve's buttons, ~12,000/s in the main panel) and it also re-parsed all
stylesheets on each pass. NeuCurve's APPLY glow (60 style writes/s on an SVG path) kept it busy as well.
Now: (1) writes only happen when the value really changes (no reset-then-set); (2) the shim discards the records caused by its
own writes (takeRecords); (3) mutations on SVG elements, the graph-size grip and canvases are ignored; (4) stylesheets are
re-scanned only when a sheet / rule count changes. Layout result is pixel-identical to before (checked at 3 panel sizes with
the shim forced on); style writes dropped from ~50,000 to ~24 per 4 s in the main panel. neucurve/nc-gsize.js (?v=3) also stops
re-measuring the graph for the APPLY glow animation.

FIX (follow-up): "Could not reach GitHub ... (timeout / timeout)" WHILE AFTER EFFECTS IS OPEN (js/mt-updater.js, ?v=15)
Both the Node request AND the PowerShell/curl request timed out for api.github.com, yet it worked right after restarting AE:
typical when ONE of GitHub's several addresses is unreachable from the user's network (ISP block / routing) - the old code
connected to a single resolved address, so a dead one meant a timeout, and a later attempt could land on a good one by luck.
- request(): resolves ALL IPv4 addresses of the host and tries them one after another (a new one every 2.5 s or as soon as
  the previous fails; 10 s per address); first answer wins; TLS still verifies the certificate for the real host name.
  Used for the release lookup AND the download.
- Second source that does not touch api.github.com: github.com/<repo>/releases.atom (newest tag) + releases/expanded_assets/<tag>
  (the .zip link). Started after 3 s or at once if the API fails; first good answer wins. (No SHA-256 from that source; the
  package is still validated before anything is copied.)
- The error text now says what was tried, e.g. "api: node: 140.82.x.x ETIMEDOUT, ... / os: ps-noreply | web: ...".
- PowerShell request timeout 30 s -> 25 s (so it reports its own result before the 45 s overall limit).

AUTO UPDATE v2 (RE-Faster style)  -  supersedes "AUTO UPDATE" above
-------------------------------------------------------------------
js/mt-updater.js now updates with plain fetch() + cep.fs.writeFile, exactly like RE-Faster: no Node, no zip, no PowerShell.
- Notice: the panel downloads update.json (a small feed) from, at the same time: version.json "feed" (optional, e.g. a Gist raw link),
  raw.githubusercontent.com/<repo>/<branch>/update.json, and cdn.jsdelivr.net (backup host). First good answer wins.
- Update Now: downloads every file listed in update.json (raw.githubusercontent.com, then jsDelivr), verifies each SHA-256, and only
  when ALL files are downloaded and verified writes the changed ones. If a write fails, the old files are restored. version.json is
  written last. If CSXS/manifest.xml changed in a way that matters, After Effects must be restarted.
- Publisher steps: put Multi_Tool.zip in the work folder and run Update.bat (see HAND-OFF RULES at the top). It writes
  update.json + version.json and pushes everything to the PUBLIC repo in version.json ("repo", optional "branch", default "main").
  update.json may also contain "remove": ["old/file.js"] to delete files, and "ref" (a commit/tag) to pin the download source.
- Install / manual update on a PC: Install.bat (copies the extension into %APPDATA%\Adobe\CEP\extensions\MultiTool).
- Safety: HTTPS only; paths in the feed must be plain relative paths (no "..", no drive letters); hashes are checked; no token is
  needed or stored. Whoever controls the repo controls what runs in the panel, so keep the GitHub account protected (2FA).

SPEED GRAPH ICON STAYS LIT WHILE OFF (fix21)
--------------------------------------------
The Speed Graph button only works in Bezier mode. In other modes the app marks it .disabled but keeps the old .active flag, and
the Flow layout (.fl-ico) had no .disabled style, so the icon stayed lit (accent colour, tinted square, filled bell) although its
position was OFF. neucurve/nc-fix21.css (loaded after nc-fix20.css) makes a disabled Speed Graph look OFF: dimmed, idle colour,
no tinted square, no filled bell, no hover lift (light theme included). It lights up only when .active and NOT .disabled.
No bundle (assets/index.js) change. Tune the dimming with "opacity: .3" at the top of nc-fix21.css.

Part 2 (nc-fix21.css v2): the graph had left speed mode (button state OFF) but the icon still looked lit. Cause: hover looked exactly
like ON - nc-polish.css gave .fl-ico:hover the accent colour + tinted square + lift, and nc-icons-pro.css filled the bell on hover just
like on .active - and after a click the pointer (or, on touch screens, a sticky :hover) is still on the button. Now only .active is
accent + filled; hover on an OFF icon is a faint white lift with no accent / fill, and @media (hover: none) removes hover looks entirely.

EASE / EASE IN / EASE OUT ICONS = AFTER EFFECTS KEYFRAMES (fix22)
-----------------------------------------------------------------
The three buttons under the graph (Ease Out | Ease | Ease In) now use the keyframe shapes After Effects shows in the timeline instead of
little curves: Ease = hourglass; Ease In = hourglass half on the left narrowing into a point on the right; Ease Out = the mirror. Filled, softly rounded corners, same
colour / hover / active behaviour as before. Edit the paths in BY_CLASS (neucurve/nc-icons-pro.js; the same shapes are kept in ICON of
neucurve/nc-flow.js as fallback); stroke width / corner softness = ".ncp-k" in neucurve/nc-icons-pro.css (stroke-width 1.4).

BATCH FIXES AFTER THE UI REVIEW (build fixed17)
-----------------------------------------------
- Ease In / Ease Out icons redrawn (neucurve/nc-icons-pro.js BY_CLASS + nc-flow.js ICON): no centre step any more, so they no longer
  read as rewind / fast-forward buttons; deeper concave sides so they read as the two halves of the Ease hourglass.
- Info / About now shows the installed version from version.json (js/mt-updater.js exposes MTUpdater.version(); js/main.js infoVersion()).
  Fallback constant VERSION in main.js = "1.8.1". Note: CSXS/manifest.xml still says 1.1.0 - harmless, the updater never touches it.
- Expression Code: "Propert(ies)" -> "Properties" (button, tab hint, Shortcutz hint).
- css/mt-gif-export.css: the GIF progress fill used "inset: 0" (not supported by Chromium 74 / AE 2021); now top/right/bottom/left: 0.

NEUCURVE: INVERT SPAM FIX (v1.8.12, bundle index.js?v=5)
--------------------------------------------------------
Spamming Invert in the Curve tab slowly deformed the graph (e.g. 0.8,0.1,0.9,0.4 drifted toward 0.45,0.35,0.55,0.65). Cause: Invert
animates the params over 300 ms, and each extra click inverted the in-between value of the running animation instead of its final value.
Fix (neucurve/assets/index.js, no UI change): si() remembers the final target of the running animation (NcInvTgt) and writes the exact
target when it ends; ni() (Invert) inverts that target while an animation is running. An odd number of clicks now always ends as the
exact inverse, an even number as the original. Custom / Steps were never affected (they are not animated).

SMOOTHER MOTION (v1.8.13: css/mt-smooth.css + js/mt-smooth.js)
---------------------------------------------------------------
Additive layer, loaded after mt-motion-fix.css (material-theme.css is still the last stylesheet). Only transform / opacity animate.
- Sidebar highlight: cubic-bezier(0.65, 0, 0.35, 1), no bounce; duration 240-440 ms grows with the distance (mt-smooth.js sets --mt-ind-dur).
- Tab switch: cards 0.38 s + 18 ms stagger (was 0.44 s + 22 ms). --mt-leave-dur is left alone: showTab() in main.js waits for it.
- Settings modal: opens 240 ms ease-out (no elastic overshoot), closes 140 ms; the backdrop waits until the card is gone.
- Finished flash: when an action button / tile loses .is-loading, a soft accent veil plays for 0.5 s (skipped if an error toast is showing).
  Which elements: DONE_SEL at the top of js/mt-smooth.js.
- Animations OFF (data-reduce-motion="true") disables all of it.
Off switch: delete css/mt-smooth.css + js/mt-smooth.js and their two tags in html/index.html.

GRID TILES: ELASTIC SPRING RESTORED (v1.8.14, css/mt-smooth.css section 5)
---------------------------------------------------------------------------
hover-polish.css sets "transform .18s ease-out" on every clickable element, which replaced the intended
"transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)" of .tool (style.css) for hover and press - so the Easy Layer grid
tiles stopped springing back on release. mt-smooth.css now restores the elastic transform timing on .tool only
(colour / shadow / opacity keep the hover-polish timing). Verified by reading the computed transition in Chromium with the
real stylesheet order.

TAB ANIMATION MENU (Settings > Tab animation)
---------------------------------------------
Pick how cards enter when you switch tabs: Smooth (default, unchanged), Glide (follows the sidebar: down = cards rise from
below, up = they drop from above), Pop, Fade, Cascade, None. Speed 50-200% and Easing (Soft / Even / Spring) apply to every
style and to the way the Settings window opens. Each card previews its own motion on hover. Greyed out while
Enable Animations is OFF; "Reset animation" and "Reset everything" return to Smooth / 100% / Soft.
Files: css/mt-anim-styles.css, js/mt-anim.js (stored in localStorage mtx.animStyle / mtx.animSpeed / mtx.animEase).
With the default choice nothing is set on <html>, so the panel behaves exactly as before. Two small hooks in js/main.js:
staggerCards() keeps .mt-stagger as long as MTAnim.cleanupMs() says (slow speeds / Cascade need more than 900 ms), and the
settings-reset handler calls MTAnim.reset(). Not scaled by Speed: the sidebar highlight (mt-smooth.js sets its own duration)
and the 110 ms leave fade (showTab() waits for exactly that long).

CURVE SETTINGS WINDOW = FLOW STYLE
--------------------------------------------
The NeuCurve Settings window (gear icon) is now a standalone page copied from Flow's settings window:
neucurve/settings.html + nc-settings.css (Flow's stylesheet) + nc-settings-extra.css + nc-settings.js.
Layout: sidebar tabs (Appearance / Background / Handles / Behavior) + Profile card at the bottom, header with
title, grouped rows, Edit/Close color editor (hue / saturation / value + hex), quick preset swatches, custom dropdowns.
manifest.xml: the settings extension now opens ./neucurve/settings.html?ext=settings at a fixed 585 x 625 like Flow.
It does NOT load the Svelte bundle any more. Every control uses the SAME localStorage keys (prefix neucurve_) and the
same "com.neucurve.sync" event as before, so the Curve tab, Graph Editor, nc-extras.js, nc-bg.js (Adjust Background),
nc-gsize.js and nc-particles.js are untouched.
Tabs: Appearance = UI / Graph line / Handle colors, Quick Presets, Preset Glow (wgDir wgInt wgSize).
Background = gradient (gradOn gradC1 gradC2 gradGlow gradDir gradInt gradArea) + graph image (bgImagePath, bgOpacity,
"Adjust Background" button = nc-bg.js editor). Handles = hStyle hSize hLine hImg. Behavior = layoutMode, autoApply,
overshoot, falling effect (pEffect pColor pAlpha), graph size (gWp gHp gWl gHl). Profile = name / bio / picture
(neucurve_profile, local to this window only).
Not ported on purpose: Language (NeuCurve UI stays English), RGB Mode, Hide Home Indicator, home-indicator color,
video background (NeuCurve has no such feature). The old Svelte settings page is still inside assets/index.js but
is no longer opened. Restart After Effects once so CEP reloads the manifest.

CURVE TAB PRESET BOXES AUTO-FIT (nc-fix22.css)
-----------------------------------------------
The boxes behind the preset graphs now auto-fit the panel like Flow: columns = repeat(auto-fill, minmax(44px, 1fr)),
so the panel width decides how many boxes fit in a row, every box stays square and fills the leftover width.
The old "Grid Columns" slider (3-8) no longer changes anything. Smallest box size: --nc-tile-min in nc-fix22.css.
To go back to fixed columns, delete the nc-fix22.css line from neucurve/index.html.

CURVE TAB VIEW: GRAPH ONLY / PRESETS ONLY (nc-view.css + nc-view.js)
----------------------------------------------------------------------
Curve Settings > Behavior > "Curve Tab View" has two toggles that exclude each other (turning one on turns the other off):
  Hide Preset Graphs   -> only the graph column stays (mode tabs, graph, tools, Apply, gear); the preset column and divider are gone.
  Hide Graph Settings  -> only the preset graphs stay (slider, library toolbar, preset grid). The Apply bar and the gear stay on
                          purpose: presets still need Apply, and the gear is the way back to Settings.
Both off (default) = the normal two-column Curve tab, unchanged.
Works in portrait and landscape. Not applied to the Large Graph Editor window or the Settings window.
Storage: localStorage neucurve_hidePresets / neucurve_hideGraph ("true"/"false"), synced live through the same
"com.neucurve.sync" event as every other NeuCurve setting (no restart of the panel needed).
Files: neucurve/nc-view.css, neucurve/nc-view.js (linked at the end of neucurve/index.html), neucurve/settings.html (new group),
neucurve/nc-settings.js (two toggles + the exclusion), neucurve/nc-settings-extra.css (hint text under a toggle label).
To remove the feature: delete the nc-view.css / nc-view.js lines from neucurve/index.html.

CURVE TAB: TOOL ROWS FIT THE GRAPH COLUMN IN LANDSCAPE (nc-fix23.css)
----------------------------------------------------------------------
In the side-by-side layout the rows under the graph used to overflow the narrow graph column (save-preset icon over the divider,
value pill squeezed to "0", Apply 0px wide, gear outside). Both rows now wrap: icons shrink 30 -> 24px, the value pill and Apply
keep a minimum width and move to their own line when the column is narrow. Wide columns keep single-line rows. Portrait untouched.
To go back, delete the nc-fix23.css line from neucurve/index.html.

SETTINGS DROPDOWNS NO LONGER CUT OFF (nc-settings.js place(), nc-settings.css .is-up)
----------------------------------------------------------------------
The Background Effect list always opened upward, so near the top of the scroll area its first items were clipped and could not
be scrolled to. Every Settings dropdown (Layout Mode, Background Effect) now opens downward when it fits, otherwise upward,
and if neither side has room the list gets its own scrollbar.

HANDLE NUMBERS, DROPDOWN CLIP, AUTO WINDOW SIZE (nc-handle.css/js, nc-settings.*, manifest.xml)
----------------------------------------------------------------------
- Handle numbers: press (or drag) a handle in the Curve tab and its value ("0.38, 0.43") shows next to it, plus the 0 / 1 axis
  numbers; release = clean Flow look again. The label was always drawn by the bundle but nc-flow.css hides every <text> in the
  graph; nc-handle.css un-hides the value label and nc-handle.js sets html.nc-press while the pointer is down.
  Files: neucurve/nc-handle.css, neucurve/nc-handle.js (linked in neucurve/index.html).
- Falling Effect / Layout Mode list cut off: the card (.settings-group, overflow:hidden) clipped the open list. The open card now
  gets .has-dd-open (overflow visible, raised above the next cards) and the list picks up / down / scrolls (place()).
- Settings window fits its content: after opening, switching tab, opening a color editor or any layout change, nc-settings.js
  fitWindow() calls CSInterface.resizeContent(585, height) so the active tab fits, limited to the screen height (min 420).
  manifest.xml: settings window is now 585 x 420-1400 (was fixed 585 x 625) and the window box in nc-settings-extra.css follows
  the window height. Restart After Effects once so CEP reloads the manifest.

GRAPH SIZE MENU REMOVED FROM CURVE SETTINGS
----------------------------------------------------------------------
Behavior no longer has the "Graph Size" group (4 sliders + "Reset to Auto"). The graph can still be resized by dragging the small grip
at the graph's bottom-right corner in the Curve tab (nc-gsize.js is untouched, same neucurve_gWp/gHp/gWl/gHl keys).

SETTINGS WINDOW (separate window, like NeuCurve Settings)
---------------------------------------------------------
The gear button now opens Settings in its own window (html/settings.html, extension id com.ogatt.multitool.settings,
registered in CSXS/manifest.xml as Modeless). Sections: Appearance, Background, Motion, Idle screen, Easy Layer, Data and updates.
The controls themselves still live in #settings-modal inside the panel (never shown now), so every existing handler keeps working.
js/mt-settings-remote.js (panel) replays what you do in the window on those controls and sends their state back;
js/mt-settings-window.js (window) mirrors it. Transport: js/mt-settings-bus.js (CEP event "com.multitool.settings.*").
Controls are matched by id or data-* attribute, so a new control needs the same id in html/index.html and html/settings.html.
After updating, restart After Effects (the manifest changed).

Settings > Background > "Use original media colors" (same switch as NeuCurve)
- ON (default, same look as before): image / GIF / video keep their own colors.
- OFF: background goes grayscale + contrast(1.05), like NeuCurve. Saved in localStorage "mtx.bgOrig"; Reset settings turns it back ON.
- Files: html/index.html + html/settings.html (#bg-original-color), js/main.js (Settings.init), css/style.css (html.mt-bg-gray).

NeuCurve > Settings > Adjust Background: preview fix
- The full-window preview stayed blank when the Settings window did not get "?ext=settings" in its URL. nc-bg.js now also detects
  settings.html itself. "Done" label now picks a readable color on a white/light UI color (--nc-bge-on).

NeuCurve > Settings > Adjust Background now matches Multi Tool's Background "Display" editor
- Same card (solid, 14px radius, 22rem), title "Display", dim labels + bold values, sliders with accent fill-trail, pill Reset/Done buttons.
- Files: neucurve/nc-bg.css, neucurve/nc-bg.js (fill-trail --_pct).

Multi Tool > Settings > Background > Adjust background now looks like NeuCurve's editor (the reference)
- css/mt-bg-editor.css (loaded before material-theme.css): same card, sizes, thin slider, mono readout and buttons. Title "Adjust Background".
- NeuCurve's own editor is back to its original look (only the earlier preview fix + readable Done label are kept).

Multi Tool Settings window > Background > Adjust background: NeuCurve-style preview (js/mt-bg-preview.js, css/mt-bg-preview.css)
- The Settings window turns into a full-window preview of the background; the bright frame = the shape of the panel, the rest is dimmed.
  Drag = move, scroll = zoom, Esc / Done = close. Card: Opacity, Zoom, Position X/Y, Reset, Done. The panel behind updates live.
- The panel no longer hides its UI for this; the old in-panel editor (#bg-editor) stays as a fallback (opened from the panel's own Settings modal).
- Panel side: js/mt-settings-remote.js sends "bgview" (view/opacity/panel shape) and, on request, "bgsrc" (file / data URL).
  A session-only video (blob: URL) cannot be shown in another window: the sliders still work, the preview shows a note.

Idle screen: time in After Effects, timer, notes, daily list (js/mt-idle-focus.js, css/mt-idle-focus.css)
- Idle screen now shows, under the clock: live Hours / Minutes / Seconds in After Effects, the timer (progress bar, pulses when done),
  a "Today" daily list (up to 8 tasks) and your notes. The idle screen is display-only; edit everything in Settings > Idle screen.
- Timer: set hours + minutes, Start / Pause / Resume / Reset. Keeps running while the panel is open (survives a panel reload; if it ran out
  while the panel was closed it shows "Time is up"). When time is up: toast + sound (switch + volume + Test sound in the same section).
- Sound: "Anime girl voice + chime" = a rising sparkle chime, then a female voice installed on the computer (Japanese if available,
  otherwise English), pitched up, saying a short "time's up". "My own file" copies a chosen audio file to Documents/MyMultitoolExtension/Sounds
  (use a real anime voice clip here). If no voice exists on the computer the chime alone plays.
- Daily list ticks clear at the start of a new day (tasks stay). "Reset everything" clears all of it.
- The old one-line session chip (.idle-session) is hidden; the live segments replace it.

[settingsfix] Settings window did nothing (Multi Tool) + NeuCurve Settings cut off.
- js/mt-settings-bus.js: every message now travels over BOTH the CEP event AND a localStorage mailbox (+ storage event + 250 ms poll),
  de-duplicated by sender id / counter. If CEP events are dropped, the settings still reach the panel and the panel state still reaches the window.
  Old requests left in storage from an earlier session are never replayed. Cache-bust ?v=2.
- neucurve/nc-settings-fit.css (new, loaded last in neucurve/settings.html): removes the hard-coded 583 x 620 / 559 x 596 / 383 px boxes.
  The window now follows its real size; rows wrap; below 560 px wide the sidebar becomes icons only (scaled displays have a narrower CSS viewport than 585).
- CSXS/manifest.xml: Curve settings window MinSize width 585 -> 380, MaxSize 585 -> 900 so it can be resized. Restart After Effects after installing.

[motionfix] Animations ignored when Windows "Show animations" is off; NeuCurve color dots; "Use Original Media Colors".
- Removed the remaining @media (prefers-reduced-motion) blocks (hover-polish, mt-settings-pro, mt-settings-window, nc-flowfx, nc-gbox,
  nc-icons-pro, nc-polish). They froze hover lifts, settings-window transitions, NeuCurve falling particles/rain and icon motion whenever the
  OS animation setting was off. Animations now only stop through Settings > Enable animations (<html data-reduce-motion="true">).
- neucurve/nc-settings.js: the colored dot on every "Edit" color button (UI / Theme, Graph Line, Handle & Node, Effect) now follows its color
  (only the two gradient buttons were painted before, the rest stayed black).
- neucurve/nc-bg.js: "Use Original Media Colors" off now really grayscales the background. A CSS filter on an SVG <image> is ignored by older
  CEP Chromium, so an SVG feColorMatrix filter (#nc-gray-f) is set inline on the graph image and on the Adjust-background preview.

[cardsize] Curve tab > preset options (three dots) > Card Size slider did nothing.
- neucurve/nc-fix22.css forced grid-template-columns to auto-fill and overrode the slider's --grid-cols. It now uses repeat(var(--grid-cols, 4), 1fr),
  so the slider (3-8 columns) changes the card size again. Tiles stay square. Cache-bust ?v=2.

[dropdowns+sound] Settings-window dropdowns match Multi Tool; anime voice removed; custom sound option.
- html/settings.html now loads js/mt-select.js + css/mt-select.css + css/mt-settings-dd.css: every <select> in the Multi Tool Settings window opens the same
  animated menu as the panel (pop-in, staggered items, accent highlight bar, check mark) and follows the theme color live.
- neucurve/nc-settings-dd.css (new, last in neucurve/settings.html): Layout Mode / Background Effect menus restyled to the same look, tinted by the NeuCurve
  UI / Theme Color (--p-rgb). Behavior unchanged.
- Idle timer sound (Settings > Idle screen > Sound): "Anime girl voice" and its speech code were deleted. Options are now "Chime (built-in)" and
  "Custom sound file". Choosing Custom with no file opens the file chooser at once; until a file exists the chime plays. A saved old "voice" value becomes "chime".

IDLE SCREEN: SLIDE / TAP TO LEAVE, EDITABLE NOTES + TASKS, UNFINISHED HISTORY
Mouse movement no longer leaves the idle screen. A bar at the bottom does: Settings > Idle screen > "Leave idle screen by"
= Slide (drag the round handle to the end of the bar and release) or Tap (click the bar). Esc leaves in both modes.
Code: Idle.applyExitMode()/bindUnlock() in js/main.js, #idle-unlock in html/index.html, .idle-unlock in css/mt-idle-focus.css.
Key: mtx.idleExit = "slide" | "tap" (default slide).
While idle, the Today list and the Notes card take clicks and typing: tick a task, edit its text, add (max 8) or remove it,
type in Notes. Edits are mirrored into the Settings controls (same mtx.todoN / mtx.todoDoneN / mtx.notes keys).
Daily tasks no longer get lost: tasks, ticks, notes and history are kept in memory, in localStorage and in
Documents/MyMultitoolExtension/DailyTasks.json (written 0.4 s after each change). On start, the file is used when
localStorage is empty or older (cleared, or full because of a big GIF background).
Unfinished history (mtx.missed, JSON): when the date changes, every task that was not ticked moves there with the date it
was missed (same task missed again = one entry, day count goes up), the ticks reset, the tasks stay. Open it with
"Unfinished (n)" under the Today list. Finish = done today (leaves the history and ticks today's task with the same text);
x = remove. Ticking today's task also clears its history entry. Settings > Idle screen > Daily list shows the count and
has "Clear history". Code: newDay()/readMissed()/finishMissed() in js/mt-idle-focus.js.

SETTINGS WINDOWS: NO NATIVE CONTROLS (Multi Tool + NeuCurve)
-------------------------------------------------------------
Both Settings windows now use the same controls as the Multi Tool panel:
- Color fields open the themed picker popover (js/mt-colorpicker.js). NeuCurve "Edit" buttons use it too; the old inline
  hue/saturation/value sliders are gone (nc-settings.js openColorEditor, anchored through an invisible input).
- Number fields get the themed stepper (js/mt-spinbox.js, Multi Tool window).
- Dropdowns use the themed menu (js/mt-select.js in Multi Tool, nc-settings.js dropdown + nc-settings-dd.css in NeuCurve).
- Sliders (.settings-range and the Adjust Background preview) use the panel slider: sunken track, accent fill, round thumb.
- Checkboxes (.settings-check) are drawn custom, with an accent fill and tick.
Styles: css/mt-settings-controls.css (shared, loaded last) + neucurve/nc-settings-controls.css (NeuCurve accent bridge).
Only the OS file chooser (Choose image / Browse) stays native; CEP has no themed replacement for it.

IDLE SCREEN: TAP MODE LOOK
--------------------------
Settings > Idle screen > Leave idle screen by > Tap now shows a round beacon button (pulsing rings, "Tap to open" under it,
no bar) instead of the slide-style pill. Slide mode is unchanged. Styles: css/mt-idle-focus.css ([data-mode="tap"] block);
the extra tap icon sits next to the chevron inside #iu-handle in html/index.html and is shown only in tap mode.

CURVE DRAG SMOOTHNESS, MOVE CURSOR, SETTINGS CONTROLS, MINIMAL TAP SCREEN
--------------------------------------------------------------------------
- Dragging a handle / the curve was heavy because neucurve/nc-glow.js re-synced 14 wide blended strokes (plus a forced
  getComputedStyle) synchronously on every mutation. Now: 8 glow steps, no mix-blend-mode, one sync per animation frame,
  cached curve colour, and only every 3rd glow layer is drawn/updated while a drag runs (nc-glow.css html.nc-graph-drag;
  full glow returns on release).
- Handles and anchors show the Move cursor on hover and for the whole drag (nc-live.js adds html.nc-handle-drag, nc-live.css).
  Dragging the empty graph keeps the crosshair.
- css/mt-final-controls.css (last in html/settings.html and neucurve/settings.html): every range slider and scrollbar in both
  Settings windows is themed; color-scheme is set so nothing falls back to the OS look. js/mt-settings-polish.js now sets --fill
  on every range (also when its value is set from code).
- Idle screen, Tap mode: the filled accent disc + two pulsing rings + caps label became one hairline ring with a dot, one slow
  ring and a quiet label (css/mt-idle-focus.css). Height fits the space the idle box reserves, so it no longer overlaps the cards.

GRAPH RESIZE GRIP MOVED (Curve tab)
-----------------------------------
The resize grip (nc-gsize.js) no longer sits on the plot's bottom-right corner. It is now a faint 14px mark in the box's corner
cluster, directly left of the expand icon, and turns solid on hover. Drag, Shift = keep proportions, double-click = auto: unchanged.
Styles: neucurve/nc-gbox.css (v21 block).

CURVE TAB: OVERSHOOT RESISTANCE
-------------------------------
With "Allow Overshoot" ON, dragging a Bezier handle or a Custom anchor/handle above 1 or below 0 now feels heavy: inside 0..1 the
handle follows the pointer 1:1, outside it only follows a fraction that shrinks fast (pointer 0.5 past the edge = handle 0.14 past,
and it can never pass about 0.37 beyond the edge). That discourages overshoot without removing it. Allow Overshoot OFF still clamps
hard to 0..1. Elastic / Bounce / Wave are unchanged. Bundle patch: ncClampOv() / ncClampOvInc() / ncOvG() in assets/index.js.
Switch the resistance off (plain free overshoot again): localStorage neucurve_ovResist = "0".

CURVE TAB: FLOOR FILLS THE GRAPH BOX + SETTINGS DROPDOWN FIX
------------------------------------------------------------
1) Graph floor / background fills the whole graph box (neucurve/nc-gfill.js, nc-gbox.css v20, nc-bg.js v16).
   The plot (curve, handles, grid, 0..1 range) keeps its size. Only the floor rect and the Graph Background image are stretched
   to the .canvas-area box plus OVERSHOOT px on every side (default 6, constant at the top of nc-gfill.js), so the background
   shows edge to edge with no seam. .canvas-area crops the overshoot. Off: localStorage neucurve_gFill = "0".
   Settings > Graph Background > Adjust Background now previews the shape of the whole box (bgAspect follows the box).
2) NeuCurve Settings dropdowns (Layout Mode / Background Effect), nc-settings.js v9:
   - the open list is moved to <body> with position:fixed (class is-floating), bounded by the window, so no card / scroll area /
     transformed ancestor can clip or offset it; small windows open up or down with the most room.
   - ":focus-visible" removed from dropdown selector lists in nc-settings.css / nc-settings-pro.css / nc-settings-dd.css: old CEP
     (Chromium < 86) drops the whole rule when one selector in the list is unknown, which killed the hover / open styles.

CURVE TAB: NO OVERSHOOT RESISTANCE + LANDSCAPE PLOT FILLS THE BOX
-----------------------------------------------------------------
Supersedes "CURVE TAB: OVERSHOOT RESISTANCE" above.
1) Resistance is now OPT-IN. Dragging a Bezier handle / Custom anchor past 0 or 1 follows the pointer 1:1, exactly like inside 0..1,
   so entering overshoot no longer feels different or heavy. Bring the old rubber-band back: localStorage neucurve_ovResist = "1".
   Allow Overshoot OFF still clamps hard to 0..1. Bundle patch: ncOvRes() in assets/index.js.
2) Landscape layout: the plot was only (windowWidth * 50%) wide using a stale width, then capped again by the 1.3 aspect rule, which left
   wide empty bands left/right of the plot. Now the plot width is the measured width of the graph box (bundle: r(12,s=se||...)) and
   "fit" (no aspect cap, no 300px cap) applies to landscape too (nc-gsize.js v8: __ncGS / __ncGClamp(nw,nh,panelW,land)).
   Together with nc-gfill.js the floor and the Graph Background reach the box edge plus 6px overshoot.
   Old landscape look: localStorage neucurve_gFit = "0".

CURVE TAB: PREVIEW STRIP INSIDE THE GRAPH BOX WHEN "HIDE PRESET GRAPHS" IS ON
-----------------------------------------------------------------------------
The scrub strip (track line + ball that previews the animation of the curve) used to disappear together with the presets. In the
graph-only view it is now docked inside the graph box, along the bottom edge (left of the resize grip / expand icon).
Click the strip = Preview (it presses the Preview button that is hidden with the preset toolbar; the ball runs along the track).
Turning Hide Preset Graphs off hands the strip back to nc-flow.js (under the graph / above the presets) as before.
Files: neucurve/nc-view.js v3 (dock + click), nc-view.css v3, nc-flow.js v24 (does not re-park the strip while nc-view-graph is on).

CURVE TAB LIVE PREVIEW BALL + GRAPH RESIZE GRIP FIX
---------------------------------------------------
Live Preview Ball (neucurve/nc-ball.js + nc-ball.css): the ball that ran on the scrub strip under the graph now runs INSIDE the
graph, looping forever along the drawn curve (x = time, y = value) with a short comet tail. It follows every edit live and works in
all modes (Bezier, Custom, Elastic, Bounce, Wave, Steps) and in the Large Graph Editor. The strip under the graph is hidden while it
is on. The Preview (play) button restarts the run. Settings > Behavior > "Live Preview Ball" (neucurve_liveBall, default 1);
OFF = ball removed, strip comes back.

Resize grip fix (neucurve/nc-gsize.js v24): the square box cap used to switch off on the first drag step, so the box jumped to the
full panel width, the plot jumped, the grip left the cursor, and it flickered at 100%. The box now stays put while resizing; only the
plot inside it changes (25-100% per axis). Make the whole box bigger with the divider under it. Double-click the grip = auto.

Idle screen: slider and "About" removed
The unlock slider/tap bar (#idle-unlock), the "Leave idle screen by" setting (mtx.idleExit) and the About info button/popover
are gone. Leave the idle screen with Esc or by clicking an empty spot (Idle.bindLeave() in js/main.js). Mouse movement does not leave.

IDLE SCREEN WIDGETS (adjust)
----------------------------
Idle screen > small button bottom right = "Adjust widgets" (css/mt-idle-adjust.css, js/mt-idle-adjust.js).
Drag the grip under a widget to resize it (the width snaps to a 12-column grid with equal gaps; text scales with the width), eye button = show / hide it, "Reset sizes"
= defaults, button again or Esc = done. The Timer now always shows on the idle screen with play / pause / reset
(js/mt-idle-focus.js renderTimerChip). Clicking a button that redraws its own icon (stopwatch / timer) no longer
counts as an empty-spot click that leaves the idle screen (bindLeave in js/main.js uses event.composedPath()).

Idle screen motion + auto-hide (css/mt-idle-adjust.css, js/mt-idle-adjust.js)
After a few seconds without movement the Hide-panels switch, every box and the adjust button fade + slide away (staggered),
so the wallpaper shows; mouse move / touch / key brings them back (the first tap on a hidden UI only reveals it).
Not while adjusting, hovering a box, typing in one, or in "Mouse move" exit mode. Adjust mode > "Auto-hide" pill: off / 3 / 6 / 10 s
(key mtx.autoHide, default 6). Changing a box width glides (FLIP, 280 ms); reduce-motion switches all of it off.

Idle screen: move boxes, no more "Hide panels" (fix19)
The "Hide panels" switch is removed; the cards are always open. Adjust button > drag any box anywhere (eased follow, lift, soft snap
to the other boxes / its own place with guide lines; double-click = back; arrow keys nudge a focused box). Stored as an offset from the
box's grid place in mtx.wLayout (x, y). "Reset layout" puts every box back (position + size). Show / hide per box: eye button.

Idle screen: no stacking + self-hiding adjust button (fix20)
A box dropped / resized / reset onto another one glides to the nearest free spot (red outline while dragging over another box);
saved layouts are checked when the idle screen opens and when the panel is resized. The adjust button hides itself after ~2.5 s
without mouse movement (not while adjusting) and returns on the next move.

fix21: clicking the adjust button froze / crashed the panel. The body class observer in js/mt-idle-adjust.js re-wrote a body class on every
callback while adjusting, which queued a new mutation record, forever. It now reacts only to the idle screen opening / closing, and body
classes are written only when they really change (setClass).

fix25: scrolling the left tab bar could drop the panel into the idle screen. js/tab-wheel.js handles that wheel on the window
(capture) and stops the event, so the Idle timer (document capture listener in main.js) and js/mt-away.js never saw it, and the
countdown kept running while you scrolled with a still mouse. tab-wheel now dispatches "mt-wheel-activity" before swallowing the
event; Idle (main.js) and mt-away.js listen for it and count it as activity.

fix26: coming back to Animation Presets now lands on the old scroll position at once, like the Tools tab. The "Presets" card title
carries a live count ("Presets (60)", filled in as soon as the tab is painted from the cache), so its open/closed memory key
("Presets" on a cold open, "Presets (60)" on the next visit) never matched and the card came back closed; there was nothing tall
to scroll to, so the offset stayed at the top until the card was reopened. js/panel-refinements.js now ignores a trailing "(n)" in
the key (open state and card accent colour), so the card returns open and the saved offset applies on the first frame.

fix27: NeuCurve lag.
- Mode switch (Bezier -> Custom and back): the morph (nc-morph.js) and the live ball (nc-ball.js) sampled the Custom path with
  getTotalLength + up to 1200 getPointAtLength calls (about 70 ms per switch, far more on a cold JS engine right after AE starts;
  nc-ball.js did 260 of them on EVERY Custom drag frame). New sampleCubicPath() evaluates the M / L / C path analytically; the
  geometric sampler stays as a fallback for any other command and is capped at 400 points. Measured: no getPointAtLength left in
  a mode switch, switch time about 100 ms -> 50 ms, no long task.
- Constant background work: the live ball (nc-ball.js) and the APPLY glow (nc-apply-glow.js) wrote ~2000 attributes a second. Both now
  run at ~30 fps, stop writing while the graph is being dragged (the ball is hidden for that time, nc-glow.css), and the ball no
  longer forces a layout every frame. Mutations at rest: 1239 -> 630 per 3 s; graph drag keeps a steady 60 fps in the test.

fix31: NeuCurve portrait preset tiles looked wrong (huge cards, cut off at the bottom). nc-fix22.css forced repeat(--grid-cols, 1fr),
so on a wide panel the default 5 columns became ~150px squares with thick curves. New neucurve/nc-fix24.css (linked after nc-fix23.css
in neucurve/index.html), portrait only (.content-wrapper:not(.is-landscape)): repeat(auto-fill, minmax(270px / --grid-cols, 1fr)), so
the default is ~54px tiles and the panel width decides how many fit per row (787px = 12). Card Size slider still works (3 = bigger,
8 = smaller). Radius 10px, name line 9px. Landscape is untouched. calc() only, no min()/max()/clamp() (Chromium 74 / AE 2021 safe).

fix32: NeuCurve graph cut off in landscape / auto mode (left, right and 1,1 end clipped, plot bigger than its box).
Two causes, both in the Curve tab:
1) .canvas-area has the class "relative" but the utility class is not in the built CSS, so it computed to position:static. The bundle
   measures the box with Svelte's hidden resize <iframe> (absolute inside .canvas-area); with a static parent that frame covered the whole
   window, so the plot was sized from the window (e.g. 840 x 700) instead of the box (420 x 509). New neucurve/nc-fix25.css (linked after
   nc-fix24.css in neucurve/index.html): .canvas-area { position: relative }.
2) The plot was sized once at start-up. When nc-flow.js then docked the toolbar / buttons under the graph, the box shrank but no resize
   event reached the bundle, so the plot kept the old size (e.g. 198 x 521 in a 216 x 409 box). neucurve/nc-gsize.js v25: place() now runs
   fitCheck(): if the SVG is bigger than .canvas-area it shrinks the box by 1px for two frames (min/max-height) so the resize frame fires,
   then calls __ncGBump(). At most 3 tries per box/plot size pair (no loop). nc-gsize.js query bumped to ?v=14.
Both are needed: CSS alone and JS alone each left auto mode clipped. Checked at 491x627, 700x500, 900x700, 560x900, 400x700 in
portrait, landscape and auto: the SVG always fits the box. Portrait and the Settings / graph windows are unchanged.

fix33: NeuCurve landscape graph still came up cut off / not filling its box in the real host until the panel was reloaded AND the divider
between graph and presets was dragged. The fix32 fit check only ran when a DOM mutation or a window resize happened to call place(); if
Svelte's hidden resize frame missed a change and nothing else fired, the stale plot stayed. neucurve/nc-gsize.js v26 (query ?v=15):
- fitCheck() now also catches a plot that is too SMALL (landscape, automatic size, gFit on: the plot must fill the box; portrait caps and
  custom Graph Size % are left alone).
- Self-healing: a ResizeObserver on .canvas-area plus a light 800 ms watchdog (reads only, skipped while the document is hidden or a drag is
  running) call the check, so a stale plot heals by itself within about a second.
- Escalation: try 1 shrinks .canvas-area by 1px for two frames; try 2+ also shrinks .fixed-section by 1px for two frames, which is what
  a 1px divider drag does. 3 tries, then a 2 s pause before it may try again (no loop).
Tested in headless Chromium: 15/15 size x layout combos fit, 5 aggressive resize-timing scenarios fit, injected too-big / too-small SVG
heals, 0 nudges in 6 s of idle. The exact host event that leaves the plot stale could not be reproduced outside After Effects.

fix37: lag when opening the Multi Tool Settings window and the NeuCurve Settings window.
Found by reading the code (not measured inside After Effects, which is not available here). Causes, biggest first:
1) CSXS/manifest.xml: both Settings windows loaded jsx/host.jsx (357 KB) into their own ExtendScript engine on every open, on After
   Effects' main thread. They never call ExtendScript, so <ScriptPath> is removed from com.ogatt.multitool.settings and
   com.ogatt.multitool.curve.settings. The panel and the Graph Editor keep it. After Effects must be restarted once (CEP caches the manifest).
2) neucurve/settings.html: the Google Fonts <link> blocked the first paint (blank window until the request finished or timed out offline).
   It now loads with media="print" onload="this.media='all'": same Inter font when online, nothing blocked.
3) neucurve/nc-settings.js: the window resized itself 4 times while opening (resizeContent at 0 / 250 / 500 ms + the fit). It now resizes
   only when its size really differs from the wanted size (fitWindow and resizeWindow both check window.innerWidth / innerHeight).
4) js/mt-settings-bus.js v3: the 250 ms mailbox poll parsed every stored message on every tick (a background image "bgsrc" is up to
   400 KB of JSON). It now remembers the text it read and parses only when it changed. Delivery is identical.
5) js/mt-settings-remote.js v3 (panel side): while the window is open the panel read getComputedStyle() for about 200 controls every
   350 ms. Only the 3 controls the window mirrors as hidden/shown (data-mirror-hidden) are checked now.
6) css/mt-settings-pro.css v3 + js/mt-settings-polish.js v4: the card stagger (up to 280 ms delay + 340 ms) ran on the first open, so the
   window looked half empty while loading. It now runs only after a tab was clicked (html.p-anim). The title animation no longer animates
   letter-spacing (re-laid out the text each frame); opacity + transform only.
Not changed: CEFCommandLine flags (changing them could change how the windows share localStorage with the panel), the AE 2021 shim.

fix3 (1.8.30): CURVE TAB - graph mode switch now morphs with RE-Faster's logic, and no lag on the first switches.
Source of the logic: RE-Faster's category morph (updateGraphCategoryUI): 500 ms, ease-out-expo (1 - 2^(-10 t)), no overshoot, the shape
is always blended from what is on screen right now (so switching again mid-morph never snaps), plus its "is-morphing" frame-drop guard.
- neucurve/nc-morph.js v22: DURATION 380 -> 500 ms, ease = ease-out-expo (was cubic + small overshoot), GRID 420 -> 200 points.
  One render per frame: the observer render (needed so the app's own "d" write never reaches the screen) and the rAF render used to run
  twice per frame while the app eases its Y viewport; the rAF render now steps aside while the app is writing.
  Idle-time warm-up (3 slices of ~2-4 ms, 1.2 s after load, no DOM, no app state): runs the parser / sampler / frame builder on
  synthetic Bezier / Custom / Elastic-like curves so the first real switch after AE starts already hits optimised code.
- Frame-drop guard (RE-Faster's body.is-morphing): while a morph runs, the 8-stroke glow, the handle halos and the live ball are not
  painted or updated (nc-morph.css on svg.curve-svg.nc-morphing; window.__ncMorphUntil read by nc-glow.js, nc-ball.js,
  nc-apply-glow.js). The glow fades back in over 0.3 s at the end (.nc-morph-out). The flag expires by itself (250 ms, refreshed
  every frame), so a hidden frame can never leave the glow switched off.
- Not ported: RE-Faster's fake motion blur (blur() on the whole svg). It re-rasterises the graph every frame, which is the opposite of
  this fix. Off-switches: DURATION / GRID at the top of nc-morph.js; delete the "html.nc-morph..." block at the end of nc-morph.css to keep
  the glow during morphs.
Cache-bust: nc-morph.js ?v=22, nc-morph.css ?v=16, nc-glow.js ?v=4, nc-ball.js ?v=4, nc-apply-glow.js ?v=3 (neucurve/index.html).

fix4 (1.8.30): CURVE TAB - first mode switches heavy in After Effects only (fine in a browser tab).
Cause: cold engine. The first time each mode is shown, the bundle builds that mode's UI, the stylesheets resolve for it and every helper
script (nc-flow, nc-gsize, nc-icons-pro, nc-extras ...) runs its mutation handlers for the first time on unoptimised code in a
software-rendered CEF. A desktop browser hides this; AE shows it until each mode has been used a few times.
Fix: neucurve/nc-warm.js + nc-warm.css (new). Right after the graph is up, the Curve frame clicks through every mode tab once and ends on
the mode you were on (the app only stores the active mode), while the page is hidden. The host keeps its existing loading spinner
meanwhile (js/main.js, Curve.show / message handler: removed on {mtCurveReady} from the frame, 4 s safety timeout). The page then fades
in (opacity only). Touching the panel (mouse, key, wheel, touch) stops it at once and restores the mode.
- Only inside the Curve tab frame. The Large Graph Editor and Settings windows are never cycled (they are synced with the main panel).
- nc-morph.js v23: no morph while warming. Cost: about a second of spinner the first time the Curve tab is opened in a session.
- Off: WARM = false at the top of nc-warm.js, or localStorage neucurve_noWarm = "1", or delete the nc-warm lines in neucurve/index.html.
Not measured inside AE (no AE / CEF here): the warm-up logic itself was tested with stubs (order, restore, flags, failsafe).

fix5 (1.8.30): IDLE SCREENSAVER enter / exit smooth + squashed widgets on exit; CURVE TAB first mode switch lag.
1) Squashed widgets when leaving idle. Cause: .idle-clock only had its full-screen box (top/right/bottom/left: 0) while body.is-idle was set.
   When is-idle was removed the box collapsed to hug its content while it was still fading out (0.25 s); the widget grids use
   width: min(100%, 36rem) (a percentage of a shrink-to-fit parent), so they were re-laid out narrow and short = "gepeng".
   Fix: css/mt-idle-motion.css (new) keeps the SAME full-screen geometry in both states. Nothing resizes, only opacity + transform move.
2) Idle enter / exit motion (motion-design: calm / premium, same curves as css/mt-idle-adjust.css --ia-in / --ia-out):
   - enter: panel fades + sinks 0.5 rem (300 ms accelerate), clock arrives 120 ms later (480 ms decelerate); date, time, then the five boxes
     rise in one after the other (45 ms apart, 225 ms total). Panel is parked after the fade (PARK_DELAY_MS 450 > 300).
   - leave: clock fades + sinks (220 ms accelerate); the panel rises + fades in (360 ms decelerate, 60 ms delay). It no longer pops in.
   - js/main.js v30 Idle.exit(): .app is un-parked with transitions switched off for one frame, so it never slides in from -200vw; the
     message card keeps its "is-in" class until the clock has faded (was removed on the first frame = it vanished at once).
   - js/mt-idle-adjust.js v8: the auto-hide state (is-quiet) is cleared 420 ms AFTER leaving idle (was at once): hidden boxes no longer
     jump back to visible, nor replay their entrance, while the clock is still fading out. Cleared again at once on the next entry.
   - prefers-reduced-motion and Settings > Animations OFF: no transform, no stagger, instant.
   Cache-bust: css/mt-idle-motion.css ?v=1 (new), js/main.js ?v=30, js/mt-idle-adjust.js ?v=8 (html/index.html).
3) Curve tab: first graph mode switch after opening AE lagged. Cause: nc-warm.js (fix4) cycled every mode behind the spinner, but nc-morph.js
   was switched OFF while warming, so the morph itself (start / render / moveHandles / fadeBack and the .nc-morphing / .nc-morph-out style
   changes) was still cold on the first real switch.
   Fix: nc-morph.js v24 runs the real morph while warming, 70 ms long (WARM_DURATION). nc-warm.js v2 (comment only). neucurve/index.html:
   nc-morph.js ?v=24, nc-warm.js ?v=2. Adds well under a second to the first-open spinner; the 4 s safety timeout is unchanged.
Not measured inside AE (no AE / CEF here): syntax-checked only (node --check). If a widget still looks off on exit, tell me the idle position
(Settings > Clock Position) and whether Auto-hide was on at that moment.

fix6 (1.8.30): CURVE TAB - the graph got heavy while changing the curve on a layer (Auto Apply / live).
Cause: every live apply ran applyCubicBezier, which walks EVERY layer and EVERY property of the comp (thousands of After Effects DOM calls
in a busy comp) and checks keySelected on each key, only to skip everything that has no selected keyframe. While dragging, that ran every
500 ms (Bezier) and kept AE's main thread busy, so AE and the panel graph stuttered.
Fix (jsx/host.jsx only):
- _ncCollectSel() now also returns the Property objects it already found (transient, never stored in __NC_LIVE).
- applyCubicBezierProps(jsonParams, props) (new): same undo group + the same applyBezierSimple() code, but only on those properties.
- NC_liveRun(): Bezier live apply uses the fast path. If it errors or modifies 0 keyframes it falls back to the old full walk, so the
  result is never worse than before. The manual APPLY button and the other models (Elastic / Bounce / Wave / Steps / Custom) are unchanged.
- The mock test (stubbed AE objects) covered: fast path, identical-request skip, new params, zero-keyframe fallback.
host.jsx is read when the panel loads: close and reopen the MultiTool panel (or restart AE) after installing.
Not measured inside AE. If it is still heavy, tell me: comp size (layers), how many keyframes are selected, and whether the lag is in the
graph itself or in AE's timeline.

fix7 (1.8.30): CURVE TAB - the first mode switch (e.g. Bezier -> Custom) after the warm-up spinner still lagged once.
Cause: during the warm-up the page was visibility:hidden. A hidden page is not painted, so paint / raster of the morphing curve stayed
cold and the first REAL switch paid for it. The morph code itself was already warmed (fix5), only 70 ms long.
- neucurve/nc-warm.css v2: while warming, body is opacity 0.01 (invisible, but still painted) instead of visibility:hidden.
- neucurve/nc-warm.js v3: the mode cycle runs twice (2nd pass runs on code the engine has started to optimise). Still ends on your mode.
- neucurve/nc-morph.js v25: WARM_DURATION 70 -> 120 ms (more frames per warm-up morph).
Cost: the first-open spinner is a little longer (about 0.3 - 0.5 s). Touching the panel still stops it at once.
Off: WARM = false at the top of nc-warm.js, or localStorage neucurve_noWarm = "1".
Not measured inside AE. If the first switch still lags, tell me which mode pair (from -> to) and whether it is every time or once.

fix26 (idle icons): IDLE SCREENSAVER - icons had no motion (they just appeared / swapped / jumped).
New css/mt-idle-icons.css v1 (CSS only, linked in html/index.html after mt-idle-motion.css; no JS touched). Calm / premium, light-icon timing.
- Play <-> pause (stopwatch + timer): new icon pops in with a small turn (0.34 s). Hover leans the icon forward, press sinks it.
- "+" (alarm / note / task): turns 90 deg on hover. Alarm "+" turns into "x" (135 deg) and takes the accent colour while the form is open.
- Delete "x": turns 90 deg on hover. Task check: pops when ticked. "Unfinished" chevron: premium curve.
- Adjust button: grid leans on hover, the check draws itself when Adjust is on.
- Unlock arrow: leans on hover, glides gently while idle (slide / both mode).
- Running stopwatch / timer button: soft ring breathes (2.6 s), only while idle. Round buttons pop in 0.6 s after idle starts.
- Off: prefers-reduced-motion and the app's Animations switch (data-reduce-motion) disable all of it. To remove: delete the <link> line.
Not run inside AE (no AE / CEF here): CSS only, Chromium-74 safe syntax. If an icon looks off, tell me which one.

fix27 (idle adjust): IDLE SCREEN - after moving widgets and pressing Done, boxes ended up on top of each other (e.g. Alarms over Time in After Effects).
Cause: while adjusting, hidden widgets stay on screen as dimmed ghosts, and the no-stacking check (resolveAll) ran with the ghosts present.
Pressing Done removes the ghosts, the grid reflows, and a moved box (stored as an offset from its old grid place) landed on another box.
Nothing re-checked the layout at that moment.
Fix (js/mt-idle-adjust.js, setAdjust): when adjust mode ends, settle() runs once (resolveAll + FLIP glide + save), so no box stays stacked.
Not run inside AE (no AE / CEF here): syntax-checked only (node --check). If boxes still overlap, tell me which widgets were hidden / moved.

fix28 (idle screen): the CLOCK and the cards are now set only with the Adjust button; Settings > Clock Scale and Card Scale are removed.
- html/index.html: date, time, session chip and message are wrapped in #idle-hero (one widget). html/settings.html: both sliders removed.
- js/mt-idle-adjust.js: new widget "clock" (first in WIDGETS). Move = drag (snap, guides, never stacked, like the cards). Resize = the grip, which
  changes the TEXT SCALE 50 - 220 % (it grows away from the edge the clock is anchored to; a readout shows the %; arrow keys 5 %, Shift 10 %;
  double-click the grip = 100 %; near 100 % it snaps). The eye hides the clock (key mtx.showClock). "Reset layout" brings it back.
  Layout key mtx.wLayout gets "clock":{"s":scale,"x":..,"y":..}. The cards keep their own resize (columns + height) and move.
- css/mt-idle-adjust.css v8: .idle-hero (inherits the Clock Position alignment) + the adjust outline / ghost styles.
- js/main.js: a saved idleScale is ignored and removed (no slider to change it any more). js/mt-idle-focus.js: cardScale() is fixed at 100.
Clock Position (Settings) stays: it picks the corner the clock is anchored to; Adjust then moves / sizes it from there.
Not run inside AE (no AE / CEF here): syntax-checked only (node --check). If the clock jumps when resized, tell me the Clock Position.

fix29 (settings > Background): "Background image" and "Animated background" are now ONE row "Background": a single Choose file + Remove.
- html/index.html + html/settings.html: ids bg-media-set / bg-media-clear / bg-media-file (replace bg-image-set / -clear, bg-motion-set / -clear, bg-file,
  bg-motion-file). The hint line (#bg-motion-note) stays under it.
- js/main.js: the picker accepts image, GIF, MP4 and WebM. The type decides the layer (still image = #bg-layer, GIF / video = #bg-motion-layer).
  Picking one now clears the other, so only one background is ever active; Remove clears both. The save / backup logic of each type is unchanged
  (loadImageFile / loadMotionFile / clearImageMedia / clearMotionMedia).
- Tested in headless Chromium: png -> gif -> png -> Remove switch layers correctly, no JS error. Not run inside AE.
Note: an image and a GIF can no longer be shown together (the GIF used to sit on top of the image).

fix30 (idle screen): the clock sat slightly to the right of the widgets (date, time and message did not line up with the cards' edge).
Cause: fix28 gave the clock block (#idle-hero) 0.4 rem of side padding (room for the adjust outline), pushing the text in.
Fix (css/mt-idle-adjust.css v9): no side padding on .idle-hero; the big time digits are pulled out by their side bearing (-0.05em) so the ink lines up too.
Measured in headless Chromium: date, message chip and the Time-in-After-Effects card share the same left edge (16 px) for Top left, and the same right edge for Top right.

fix31 (idle clock): when the time changes, each changed digit now rolls: the old digit moves UP and fades out, the new digit rises in FROM BELOW.
- js/main.js: Idle.renderTime() draws #idle-time as one slot per character (.it-c > .it-n, plus .it-o while rolling). The text is compared with
  this._timeStr (not read back from the DOM). First draw after the idle screen opens is plain; only a real change while idle rolls.
- css/mt-idle-time.css v1 (new, linked after mt-idle-icons.css): out 380 ms accelerate (--ia-out), in 520 ms decelerate (--ia-in) starting 60 ms later,
  several digits (18:59 -> 19:00) follow 70 ms apart, left to right. Slot is clipped (clip-path) only while rolling, so the resting text-shadow is
  never cut and the baseline never moves. prefers-reduced-motion / the Animations switch: the digit just changes.
- Tested in headless Chromium with a fake clock (18:59 -> 19:00): 3 digits rolled with the right stagger, slots collapsed to plain text afterwards, no JS error. Not run inside AE.

fix32 (idle screen): the digit roll of the clock (fix31) now also runs on every other live number of the idle screen.
Numbers: date (day number), Time in After Effects (hours / minutes / seconds), Timer, Stopwatch, To-Do count ("3 of 8 done"), "Unfinished (n)".
- js/mt-idle-roll.js (new, loaded before main.js): MTRoll.set(node, text [, "fast"]) / MTRoll.reset(node). One slot per digit (.mr-c > .mr-n, + .mr-o while rolling),
  words around the numbers (.mr-s) just change. First draw of every idle session is plain; a change in the number of digits (9 -> 10) is drawn plain;
  outside idle mode it is always plain. The text is kept in node._mr, never read back from the DOM.
- css/mt-idle-roll.css (new, linked after mt-idle-time.css): same motion as the clock. Standard (date, counts): out 380 ms / in 520 ms, travel 85 %, 60 ms apart.
  "fast" (stopwatch, timer, time in AE; they tick every second): out 180 ms / in 260 ms, travel 60 %, 35 ms apart. No overshoot. Clip only while rolling.
  Animations switch / prefers-reduced-motion: the digit just changes.
- js/mt-idle-focus.js: rollText() helper; renderElapsed, renderTimerChip, renderStopwatch, the To-Do count and the Unfinished label use it (v=15).
- js/main.js: Idle.updateClock() draws the date with MTRoll; Idle.stopClock() resets it (v=31). html/index.html: new link + script, cache versions bumped.
- Not changed: the big clock (Idle.renderTime, css/mt-idle-time.css), alarm times (static), Settings readouts (not on the idle screen).
- Tested in headless Chromium (MTRoll alone): plain when not idle / first draw, 1 and 2 digits roll with the right delays, slots collapse afterwards, words change in place,
  digit-count change and reset draw plain, no JS error. node --check on all changed JS. Not run inside AE.

fix33 (idle screen > Adjust): opening Adjust made visible widgets jump (e.g. the stopwatch moved down ~200 px).
Cause: Adjust shows every hidden widget (Time in After Effects, Timer, ...) as a dimmed ghost IN its normal place in the flow, so the ghosts pushed the visible widgets down.
Fix: ghosts never take space above a visible widget.
- js/mt-idle-adjust.js (v9): ghostsApart() (called from refresh() and when Adjust closes). While adjusting, ghosts of the chips row (#idle-elapsed, #idle-timer) are moved into
  #idle-ghost-tray (a second .idle-chips row built on demand, below the dashboard); they go back to .idle-chips when switched on (eye) or when Adjust closes.
  A dashboard made only of ghosts gets .wa-allghost.
- css/mt-idle-adjust.css (v10): ghosts inside the dashboard get order 2 (after the visible boxes); .idle-fold.wa-allghost, #idle-ghost-tray and the hidden clock block (.idle-hero.wa-off) are ordered after the visible blocks.
- Tested in headless Chromium (312 px wide, real html/index.html): elapsed+timer hidden / only one hidden / all shown / stopwatch+alarms hidden too: no visible widget moves when Adjust opens;
  eye on a ghost moves it into its row (the widgets below make room, as intended); Done puts every ghost back. No JS error. Not run inside AE.
Not reproduced: the clock block shifting ~15 px sideways in the screenshot (the hero stays at the same x in both modes here). If it still happens, send the Clock Position setting.

fix34 (idle screen > Adjust): dragging a widget left a big gap (as tall as the widget) between the other widgets.
Cause: a moved box is only OFFSET (relative left / top) from its grid place, so its old slot kept its full height and the boxes below did not move up.
Fix: a moved box gives its slot back. js/mt-idle-adjust.js (v10): setFloat() / syncFloat() put .wa-float + margin-bottom = -height on a box while it is dragged
and while it has an x / y offset (a ResizeObserver keeps the margin in step with its height); applySize() toggles it. startMove() collapses the slot first (the boxes below
glide up, FLIP) and measures the snap / clash targets AFTER that. finishMove() applies size + resolveAll in one flip, so dropping a box back on its own place reopens the slot
and the boxes glide down again. No red clash outline while the box sits on its own place.
css/mt-idle-adjust.css (v11): .idle-chips > .wa-float, .idle-dash > .wa-float { align-self: start } (stretch + a negative margin would make the box taller).
Tested in headless Chromium (312 px wide, real html/index.html): drag Time in After Effects up / drag Stopwatch down: the boxes below close up while dragging, no gap; drop on its
own place: everything back to the original rows; no leftover .wa-float; no JS error. Not run inside AE.

fix35 (idle screen > Adjust): hide a widget, move another one, show the first again: the moved widget "flew away" (even off the screen) and the shown widget only looked right after Done.
Cause: a moved box is an OFFSET from its grid slot. Hiding / showing a widget (a ghost joins or leaves the grid / the ghost tray), opening or closing Adjust changes the flow, the slot moves and the box moved with it.
Also: resolveOne() / fitInside() had no bottom limit (a box could be pushed below the panel, or under the "Slide or tap" bar), and nothing was re-resolved until Done.
Fix (js/mt-idle-adjust.js v11):
- keepMoved(mutate): measures every moved box, runs the flow change, turns the difference into a new x / y offset -> the box stays on the same screen spot. Used by the eye (setOn -> toggleFlow), the Settings switches (change listener) and by setAdjust() (open / close).
- toggleFlow(): flip() + keepMoved() + resolveAll() in one go: neighbours glide, the toggled box fades in place (flip(mutate, still) skips it, so it no longer flies in from the ghost tray), a moved box that now overlaps the shown widget is pushed aside immediately.
- bottomEdge(): lowest allowed y = top of the unlock bar (#idle-unlock) or the panel bottom. Used by the drag clamp, resolveOne() (candidates + the "put it under everything" fallback) and fitInside() (bottom edge).
Tested in headless Chromium (312 x 720, real html/index.html): hide Stopwatch -> move Alarms -> show Stopwatch; hide Time in After Effects -> move Stopwatch -> show; hide Alarms -> move Stopwatch -> show; then Done. Moved box stays put on show (before: it jumped 168 px down, off screen), shown widget is visible at once, Done moves nothing, every box ends above the unlock bar. No JS error. Not run inside AE.

fix36 (idle screen > Adjust): dragging or resizing one widget (e.g. the Stopwatch) made the OTHER moved widgets move too, and the layout turned messy.
Cause: a moved box is an offset from its grid slot. Resizing the Stopwatch (height / column step / arrow keys / scale), closing its slot at the start of a drag (fix34), dropping it back on its place or resetting it
shifted the slots of the boxes below, and every moved box (Timer, Alarms, Notes ...) shifted with its slot. Only show / hide and Adjust open / close were anchored (fix35).
Fix (js/mt-idle-adjust.js v12): keepMoved(mutate, skip) now wraps every size / position change: grip resize (width, height, clock scale), arrow-key resize and nudge, reset size / reset position,
the slot collapse at the start of a drag and the settle after a drop (skip = the box being changed on purpose). Moved boxes keep their screen spot; resolveAll() still pushes a box aside when something really overlaps.
Tested in headless Chromium (830 x 600, real html/index.html): Timer / Alarms / Notes moved to the right, then Stopwatch resized 158 -> 248 px and dragged down 120 px: Timer, Alarms and Notes did not move
(before: Notes followed the resize by 90 px, Timer jumped 77 px up and Alarms 63 px down when the Stopwatch was dragged). Earlier scenarios (fix33 - fix35) re-run: unchanged. No JS error. Not run inside AE.
Known limit: in a very crowded panel (no free spot left) a box that must be pushed is kept inside the panel, so two boxes can still overlap until one is moved or made smaller.

fix37 (idle screen > Adjust): hiding a widget with the eye made it jump to the bottom (below the other widgets); showing it again made it jump back up.
Cause: ghosts (hidden widgets shown dimmed while adjusting) are ordered AFTER the visible boxes (fix33), and ghosts of the chips row go to a tray below the dashboard. That was meant for widgets that were already hidden when Adjust opened,
but it also hit the widget the person had just hidden. Also css/mt-idle-focus.css widens the neighbour of a hidden Stopwatch / Alarms card to the full row, so it dropped below the ghost and changed size.
Fix:
- js/mt-idle-adjust.js (v13): toggleFlow() marks a box hidden / shown during this Adjust session with .wa-stay. A .wa-stay box keeps its own grid place (dimmed only); ghostsApart() does not send it to the tray and it does not count for .wa-allghost.
  Marks are cleared whenever Adjust opens or closes, so a widget that was already hidden when Adjust opens still sits in the ghost area (fix33 stays valid: ghosts never push visible widgets).
- css/mt-idle-adjust.css (v12): .wa-stay ghosts get order 0; while Adjust is open the neighbour of a hidden Stopwatch / Alarms keeps span 6 (it widens at Done, like on the normal idle screen). A width set by hand still wins.
Tested in headless Chromium (830 x 700 and 312 x 720, real html/index.html): hide + show of Stopwatch, Alarms and Time in After Effects, then hide Stopwatch again, Done, open Adjust again: no other box moves while hiding / showing (positions identical, only opacity changes);
Done: Alarms moves into the Stopwatch place (normal idle layout); a widget hidden before Adjust opens is dimmed in the ghost area. No JS error. Not run inside AE.

fix38 (idle screen > Adjust): resizing the Timer (drag its grip) also made Time in After Effects taller (and the other way round).
Cause: .idle-chips is a grid with align-items: stretch (equal height for the cards of one row, css/mt-idle-adjust.css). A min-height set by hand on one card therefore stretched its neighbour.
Fix: js/mt-idle-adjust.js (v14) syncRows() (called from applySize() and ghostsApart()) puts .wa-free on a chips row as soon as one of its cards has a height set by hand; css/mt-idle-adjust.css (v13): .idle-chips.wa-free { align-items: start }.
Each card then keeps its own height. Double-click on the grip (default size) removes the hand-set height, the row stretches again (equal heights).
Tested in headless Chromium (830 x 700, real html/index.html): Timer resized 104 -> 184 px: Time in After Effects stays at its own height (before: 184 too); and the other way round; reset returns both to 104 px. No JS error. Not run inside AE.
Note: Time in After Effects is 101 px at its natural height (the row stretched it to 104 px), so it shrinks 3 px when the row stops stretching.

fix39 (idle screen > Adjust): moving a widget made the whole layout messy; widgets are now FREE to place anywhere.
Cause: widgets lived in a 12-column grid and a "moved" widget was only an offset (relative left / top) from its grid slot. Every other change (resize, hide / show, another widget moved, Adjust open / close)
shifted the slots, so moved widgets jumped, left holes or overlapped. fix33 - fix38 patched this one symptom at a time.
Fix: free canvas instead of grid + offsets (js/mt-idle-adjust.js v15 rewritten, css/mt-idle-adjust.css v14 "FREE CANVAS").
- Nothing adjusted yet: the normal flow layout, unchanged.
- Adjust opens: every visible widget is frozen where it stands (position: absolute inside #idle-clock, class .wa-canvas). Each widget has its own left / top / width / height; no widget depends on another.
  Hidden widgets (ghosts) get a free spot of their own while adjusting. Show / hide never moves anything else.
- Move: drag anywhere inside the panel (snap to panel edges and other widgets, guide lines, arrow keys nudge). Resize: free width and height from the grip (text scale follows the width); double-click the grip = default size.
  Clock: grip = text scale. A widget dropped / resized / shown on top of another one glides to the nearest free spot; nothing leaves the panel (also after the panel is resized).
- Layout key mtx.wLayout is now {"v":2,"items":{id:{x,y,w,w0,h}}} in FRACTIONS of the panel (follows a resized panel). Old layouts are ignored (back to the flow layout once).
- Reset layout: back to the original flow. Press Done without changing anything: the flow layout stays, nothing is saved.
- Removed: slot collapse (wa-float), keepMoved, ghost tray, row stretch fix, FLIP: not needed any more.
Not run inside AE.

fix40 (idle screen > Adjust): a widget could not be put at the bottom, and crowded layouts stayed messy because widgets were pushed away from each other.
Cause: fix39 still (a) stopped widgets above the "Slide or tap" bar and (b) pushed a widget to the "nearest free spot" when it touched another one; in a short panel there is no free spot, so it jumped back.
Fix (js/mt-idle-adjust.js v16): widgets go anywhere down to the panel bottom, may overlap, and the one touched last is on top (z-index). They are only kept inside the panel. Hidden widgets still get a free spot when first placed.
Tested in headless Chromium (721 x 548): Stopwatch and Notes dragged to the bottom edge stay there; other widgets do not move. Not run inside AE.

fix41 (idle screen > Adjust): the idle screen could not scroll down and widgets could not be moved below the first screen; the move / drop motion was gone.
Cause: fix39 / fix40 kept every widget inside the visible panel (overflow hidden, bottom = panel height) and moved boxes without easing or settle animation.
Fix (js/mt-idle-adjust.js v17, css/mt-idle-adjust.css v15):
- The idle panel scrolls down (overflow-y: auto, mouse wheel) when the canvas is active. #idle-canvas-end (1 px marker, 160 px under the lowest widget) gives the scroll room, so the canvas grows with the widgets.
- Dragging a widget near the top / bottom edge of the panel (56 px zone) scrolls the panel (up to 11 px per frame) and the widget follows: it can be put anywhere below the first screen.
- Layout v3: x, w = fraction of the panel WIDTH, y, h = fraction of the panel width too (the canvas is taller than the view). v2 layouts (made in fix39 / fix40) are ignored: press Reset layout once.
- Motion (Premium archetype, same curves as the rest of the idle UI): drag eases toward the pointer (36 % per frame); drop = lift 1.025 -> press 0.992 -> rest (300 ms); a shown widget or a ghost rises 0.6 rem + scales from 96 % (420 ms);
  Reset layout glides every widget from its old place to the new one (420 ms); a widget pushed back inside glides (300 ms). Reduced-motion switches everything off. The idle enter / leave / auto-hide animations were checked in canvas mode: they run.
Tested in headless Chromium (721 x 548): drag Stopwatch to the bottom edge and hold: panel scrolls, widget ends ~1750 px down, others did not move; wheel scrolls the panel; re-entering idle plays im-rise / ii-in. Not run inside AE.

fix42 (idle screen > Adjust): a widget made bigger covered other widgets; Reset layout gave a strange layout (hidden widgets thrown into free corners).
Fix (js/mt-idle-adjust.js v18, css/mt-idle-adjust.css v16):
- Widgets are solid again (min gap 6 px, GAP2): a drag slides along another widget and stops at the last free spot (red outline = blocked); a resize grows only until it meets a neighbour (bisection, width then height);
  the clock scale stops at a neighbour; arrow keys do not move onto a widget; a widget shown on top of another one, or a saved / older layout that overlaps, glides to the nearest free spot (settleOne / resolveAll, also when Adjust opens).
  The canvas has no bottom limit (it scrolls), so a free spot always exists.
- Reset layout: measures the ORIGINAL flow with all six widgets in it (hidden ones keep their own slot, css .wa-measure: no reorder, Stopwatch / Alarms always span 6), so showing a hidden widget later never overlaps anything.
  Done without any change: the compact flow layout comes back and nothing is saved.
Tested in headless Chromium (760 x 600): Stopwatch hidden + Reset layout = original positions, no overlap; Timer / Time in After Effects resized far: stop at the neighbour; Alarms dragged onto others stays free; Stopwatch shown again: no overlap. Not run inside AE.

fix43 (idle screen > Timer): when the timer reached 00:00:00 it vanished and popped back.
Cause: auto-hide (body.is-quiet) had hidden the Timer box; the finish wake() (MutationObserver on .is-done in js/mt-idle-adjust.js) made the whole UI fade back in.
Fix:
- js/mt-idle-focus.js: the Timer box gets .is-live while running / paused / done. finish() shows 00:00:00 + "Time is up" for 2.2 s (DONE_HOLD), then reset() runs: the digits ROLL back to the set time (MTRoll "fast"). setState() cancels that wait.
- css/mt-idle-adjust.css (v17): body.is-quiet .idle-chips > #idle-timer.is-live stays visible (opacity 1, no transform) while the rest auto-hides.
- js/mt-idle-adjust.js: the "finished timer wakes the UI" observer is removed.
Syntax checked. Not run inside AE.

fix44 (idle screen > Timer / Stopwatch): auto-hide now turns a running Timer / Stopwatch into a "dynamic island" (iOS style); idle screen scrolled although every widget was at the top; timer finish disturbed the layout.
- NEW js/mt-island.js + css/mt-island.css (v1): black capsule, top centre, shows the NAME + live digits of the Timer ("Timer", "Timer paused", "Time is up") and / or the Stopwatch (two segments, divider between them; timer icon = progress ring, stopwatch icon = breathing dot).
  Shown while a timer / stopwatch is active AND (the panel is NOT in idle mode OR the idle UI is auto-hidden). So the remaining time stays visible after leaving the idle screen. Hidden while the idle widgets are visible (they show the same numbers).
  Motion (playful spring): capsule drops in with ~10 % overshoot (560 ms), content fades in 150 ms later (blur 6 -> 0), width follows the content with the same spring (480 ms), exit = content first, then the capsule shrinks up (300 ms); time is up = one jelly pulse + pulsing ring.
  On auto-hide the live Timer / Stopwatch widgets fly up into the island (css vars --mi-dx / --mi-dy set by JS) and fly back out when the UI returns. Reduced-motion switches everything off.
- js/mt-idle-focus.js (v16): renderIsland() feeds the island (called by renderIdle / renderStopwatch / every tick); the 1 s ticker also runs while only the stopwatch runs; .is-live on the Timer and Stopwatch cards; DONE_HOLD 3000 ms (finished timer shows 00:00:00, then the digits roll back to the set time).
- Scroll: js/mt-idle-adjust.js (v19) syncEnd(): the 160 px scroll room under the lowest widget exists only while Adjust is open; otherwise 12 px, so the idle panel scrolls only when a widget really sticks out. syncEnd() also runs when Adjust opens / closes.
- Layout on timer finish: the cause was the finished timer calling wake() (whole UI popped back from auto-hide). That is gone (fix43); the timer never changes size or position at the end, only the island pulses and the digits roll.
- css/mt-idle-adjust.css (v17): the temporary "is-live stays visible" rule of fix43 is removed (the island replaces it). html/index.html loads the new files.
Tested in headless Chromium (760 x 600, fake clock): island shows in idle quiet and outside idle, hides when the idle UI is awake, timer -> done -> reset, two segments, no JS error. Not run inside AE; I could not reproduce a layout jump at timer finish apart from the wake pop.

fix45 (dynamic island): Timer / Stopwatch can be paused / played outside the idle screen.
- js/mt-island.js (v2) + css/mt-island.css (v2): every island segment has a round play / pause button (Timer = accent colour, Stopwatch = amber; icon pops on change, press = scale 0.86, keyboard focus ring). A press calls MTIsland.onToggle("timer" | "sw").
- js/mt-idle-focus.js (v17): sets MTIsland.onToggle: timer -> start() (pause / resume / start again), stopwatch -> swToggle() + tickerCheck() (the 1 s ticker starts again when the stopwatch is resumed outside idle). The island data now carries timer "running".
- Works in idle auto-hide too (a tap on the island also wakes the idle UI, like any tap).
Tested in headless Chromium: pause / resume of both from the island, state keys and aria-labels follow, stopwatch digits stop while paused, no JS error. Not run inside AE.

fix46 (dynamic island): content not centred; two tools shown at once; no way to open it or set the timer.
- js/mt-island.js (v3) + css/mt-island.css (v3): the capsule now shows ONE tool (one icon + digits, symmetric padding, centred with left:0 / right:0 / margin:auto, so width grows from the middle).
  A click (or Enter / Space) EXPANDS it: width, height and corner radius morph together (0.58 s ease-out, no wobble); small content fades out, panel content fades + un-blurs in.
  Expanded panel: switch Timer | Stopwatch (sliding thumb, green dot = active; the pick is remembered, mtx.islandSel, and is what the collapsed capsule shows).
  Timer not started: hours / minutes steppers (click, press-and-hold, mouse wheel, type, arrow keys), presets (5 min, 10 min, 25 min, 1 h), Start. Started: big countdown, progress bar, Reset + Pause / Resume.
  Stopwatch: big digits, Reset + Start / Pause. Esc, a click outside or tapping elsewhere collapses it; it stays on screen while open and leaves after the collapse animation.
- Motion no longer depends on prefers-reduced-motion (Windows "animation effects" off froze it); only the app's Animations switch (data-reduce-motion) stops it.
- js/mt-idle-focus.js: renderIsland() feeds both tools (active flag + timer h / m); new callbacks MTIsland.onReset and MTIsland.onSetTime (set only while the timer is not started, same rule as the Settings fields).
- html/index.html: ?v=3 on the island css / js.
Note: the capsule still appears only while a timer / stopwatch is active (and outside idle, or while the idle UI is auto-hidden). To start a Timer from the island, have the Stopwatch (or a Timer) active, or open it while visible.
Tested in jsdom (logic: open, switch, presets, steppers, start / reset, outside click). Not run inside AE; the animation was not seen in a real browser.

fix47 (dynamic island): opening the island lagged; two switch buttons.
- Lag cause: blur() filters on big layers, a transitioned big box-shadow (repainted every frame), and the 1 s tick updating the hidden panel + reading layout.
  Fix (css/mt-island.css v4, js/mt-island.js v4): no filter at all (opacity + transform only, layers promoted with will-change), box-shadow no longer transitions, contain: layout paint on the capsule,
  size (width / height / radius) is written only when it changes (no layout read on the tick), and only the visible part (capsule OR the shown tool) is updated each second.
- ONE switch button: press = Timer <-> Stopwatch. The two labels slide up / down in a window, the arrows turn half a turn, the new tool slides in from the side (right = forward, left = back) while the panel height morphs.
Tested in jsdom (logic only). Not run inside AE; the smoothness was not seen in a real browser.

fix48 (dynamic island): the update notification now lives in the dynamic island.
- js/mt-island.js (v5) + css/mt-island.css (v5): at start the island MOVES the old banner element (#mt-update) into its panel and restyles it. js/mt-updater.js is NOT changed: same ids, same classes
  (is-show / is-busy / is-open), same buttons. A MutationObserver on the banner tells the island when an update is offered, installing, done or failed.
- Collapsed: no timer / stopwatch running -> pulsing dot + "Update v1.9.0". A timer / stopwatch is running -> it stays in the capsule and a small pulsing dot marks the pending update.
  The capsule appears with one jelly pulse when an update is found. While installing the capsule shows a spinner + the step ("Downloading update...").
- Expanded: opens on the Update view when one is pending: title, "v1.8 -> v1.9.0", [Later] [Update Now], What's new (notes slide open, panel grows), progress bar while installing.
  The ONE switch button now cycles Timer -> Stopwatch -> Update (the Update row exists only while an update is pending). Later / OK collapses the island. Update Now (also from Settings > Updates) opens the island to show progress.
- html/index.html: ?v=5 on the island css / js.
Tested in jsdom (logic only: banner adopted, collapsed text, open on Update, cycle, Later closes + island leaves, busy auto-opens). Not run inside AE; the look was not checked in a real browser.

fix49 (dynamic island): island vanished after the timer finished; always show the time.
- Cause: the island showed only while a timer / stopwatch was active. When the finished timer reset itself (3 s after 00:00:00) nothing was active any more, so the island hid and had no reason to come back.
- Fix (js/mt-island.js v6, css/mt-island.css v6): the island is ALWAYS on screen (idle with visible widgets hides it, as before: the widgets show the same numbers; idle auto-hide shows it). With nothing running it shows the set timer time / 00:00:00 stopwatch.
  The "is-on" class is now written on every update, so a missed change can never leave it hidden.
- Simpler look: the pointer OUTSIDE the island = icon only (small round pill, symmetric). Pointer ON the island = the digits (or "Update v1.9.0") open out smoothly (width + fade, same curve). Update dot / spinner stay visible in the icon pill.
Tested in jsdom (logic only: timer done -> reset keeps island on, hover class on / off, idle / quiet rules). Not run inside AE.

fix50 (NeuCurve + dynamic island + idle screen): island covered the NeuCurve toolbar; digit roll in the island; stopwatch Hide / Show motion; tidier widget layout on the idle screen.
- css/mt-island.css (v7): .curve-pane { top: 50px } - the NeuCurve pane starts BELOW the island (8 + 36 + 6 px), so its toolbar is never covered.
- Digit roll: js/mt-idle-roll.js (v2) MTRoll.set(node, text, mode, ALWAYS): the island passes always = true and rolls its digits exactly like the idle screen (old digit up and out, new one rises from below), also outside idle mode.
  A node that comes into view (island opened / closed, tool switched) draws plain once. css/mt-idle-roll.css (v2): the prefers-reduced-motion block is removed (it turned the roll off when Windows animation effects are off); the app's Animations switch still stops it.
- Stopwatch Hide / Show: new MTRoll.swap(node, text, mode, always): every character leaves up (staggered 32 ms, 190 ms), the new text rises in from below (300 ms). Used by the idle Stopwatch (js/mt-idle-focus.js v18) and by the island.
  The island's Stopwatch view got a "Hide time" / "Show time" button (same switch mtx.swHidden, MTIsland.onToggleHide); the collapsed capsule swaps too.
- Idle screen > Adjust (js/mt-idle-adjust.js v20, css v18, html: new "Tidy up" pill above "Reset layout"):
  * Snap (10 px, guide lines): edges / centres of other widgets, EXACTLY the same gap (8 px) next to a neighbour, a 12-column grid (6 on a narrow panel) for x and an 8 px grid for y; widgets pull a little stronger than the grid.
  * Resize snaps too: the right edge to a line, the same width / height as a neighbour, bottom edge to 8 px rows, with guide lines.
  * Tidy up: widgets on about the same height become a row, a row that does not fit wraps, each row is stretched to the panel width (text scale kept within 0.68 - 1.3), every widget of a row gets the row height, equal 8 px gaps, rows centred; glides there (0.3 s). Saved like any layout.
  * reduceMotion() in js/mt-idle-adjust.js reads only the app's Animations switch (OS setting ignored), so glide / drop / pop-in run with Windows animations off.
Other idle css files (mt-idle-motion.css, mt-idle-time.css, mt-idle-icons.css, mt-idle-adjust.css) still contain their own prefers-reduced-motion blocks; not touched.
Tested in jsdom (logic only: roll outside idle, swap, island Hide button). The tidy-up / snap math and all motion were NOT run in a browser or AE.

fix51 (idle screen + NeuCurve + stopwatch): a click on the idle screen opened the panel; NeuCurve status pill moved; fast Hide / Show of the stopwatch.
- Idle screen (js/main.js, Idle.bindLeave): a click on an EMPTY spot of the idle screen left Idle Mode in every mode (tap, slide, both), also far away from the "Tap to open" / "Slide to open" bar.
  Cause: bindLeave() had a click listener on #idle-clock that called exit() for anything that was not a card / chip / button.
  Fix: bindLeave() is empty now. The ways out are only: the unlock bar (slide / tap / both), Esc, and mouse activity in "Mouse move" mode. Comments and the Settings note (html/index.html) no longer mention the empty-spot click.
  Also touched (comments only): js/mt-idle-adjust.js, js/mt-idle-focus.js, css/mt-idle-focus.css.
- NeuCurve status pill (neucurve/nc-status.css v1 + neucurve/nc-status.js v1, linked in neucurve/index.html): the red (and green) message pill sat at top:-10px with a 7px font, half on the graph edge, half on the toolbar.
  Now it sits exactly on the APPLY button (js copies the button's box; CSS has a fallback), 11px, pointer-events: none so APPLY stays clickable underneath. Red = error, green = success, light theme has its own colours.
  The bundle (neucurve/assets/index.js) is not touched. Off switch: remove the <link> / <script> in neucurve/index.html.
- Stopwatch Hide / Show pressed quickly (js/mt-idle-roll.js, MTRoll.swap; used by the idle screen and the island):
  Cause: a second swap() restarted from node._mr.text, which is only refreshed when the whole swap ends. So the text from BEFORE the first swap snapped back on screen, then left and rose in again.
  Fix: a running swap is never restarted. Pressed during the leave phase: only the newest text is remembered (it is drawn when the leave ends). Pressed during the rise phase: that phase finishes, then ONE more swap plays, only if the kind of text changed (digits <-> dots).
  Tested with a mock DOM + fake timers (logic only). The motion itself was NOT run in a browser or AE.

fix52 (NeuCurve status pill v2 + Settings > Navigation + stopwatch swap): the pill is small and in the graph corner; the tab rail can sit on the right; digits and dots can no longer mix.
- NeuCurve status pill (neucurve/nc-status.css v2, nc-status.js v2): v1 laid the pill over the APPLY button, which looked odd. Now it is a SMALL pill (9px, 16px high) in the top-left corner INSIDE the graph box (.canvas-area): the emptiest corner of an easing graph.
  nc-status.js copies that corner into left / top and the box width into max-width; with no graph on screen (presets-only view) it falls back to just above the action bar. pointer-events: none. Entrance: 180 ms, rises 4px + fades (MD3 emphasized curve). Red = error, green = success.
- Settings > Appearance > Navigation (new): Left (default) / Right.  Files: css/mt-nav.css v1, js/mt-nav.js v1 (localStorage "mtx.navPos" -> data-nav="right" on <html>), cards [data-nav-opt] in html/index.html (modal) and html/settings.html (window),
  "data-nav-opt" added to the key lists of js/mt-settings-remote.js and js/mt-settings-window.js (that is how the window mirrors a control), reset hook in js/main.js (Reset everything -> MTNav.reset()), tooltip of a rail tab opens to the LEFT when the rail is on the right (js/mt-tooltip.js, class .mt-tip.is-left in css/mt-nav.css).
  Right = .app is row-reverse, the edge line moves to the other side, a tab has its icon on the right and its name on the left, the rail opens towards the LEFT over the tools (margin-left instead of margin-right).
  Switching slides the rail and the tools past each other (FLIP, 380 ms, cubic-bezier(0.2, 0, 0, 1)); no slide when data-reduce-motion="true".
  Only left / right. Top / bottom would need the vertical tab list, the sliding highlight (moveIndicator in js/main.js) and the tab drag-reorder rebuilt for a horizontal bar.
- Stopwatch Hide / Show pressed fast (js/mt-idle-roll.js, MTRoll.swap v3): the fix of fix51 made the display wait for the running swap, so it lagged behind the buttons and numbers / dots showed in the wrong order.
  Now a second press RETARGETS at once: running animations are cancelled, the half-gone characters are dropped and the newest text rises in immediately (200 ms, 16 ms stagger). Only one layer of characters exists, so digits and dots can never be on screen together.
  css/mt-idle-focus.css: .sw-time now eases opacity + letter-spacing (0.22 s) when Hide / Show flips the .is-hidden class (it jumped before).
  Tested with a mock DOM + fake timers (logic only). Motion, the nav slide and the pill position were NOT run in a browser or AE.

fix53 (Settings > Navigation animation + NeuCurve status pill v3 + idle widgets on panel resize):
- Navigation switch (js/mt-nav.js v2): the old slide swept the whole rail across the tools. Now the rail fades out through its old edge (150 ms, accelerate), the side flips while the rail is invisible,
  the tools glide to their new place (440 ms, cubic-bezier(0.2, 0, 0, 1), dim 0.82 -> 1) and the rail fades in from 28 px beyond the new edge (380 ms, MD3 emphasized decelerate), every tab following 28 ms after the previous one (max 170 ms).
  Only transform + opacity. A second click while it plays lands the first one at once. No motion when data-reduce-motion="true".
- NeuCurve status pill (neucurve/nc-status.css v3, nc-status.js v3): it sat in the graph corner and covered the top handle / end of the curve. Now it is a 14 px pill in the strip UNDER the graph, centred between the "0" and "1" labels,
  max-width = space between the labels. Re-centres when its text changes. Fallback (no graph on screen) unchanged. Checked at 420x700, 300x520 and 760x420.
- Idle widgets, panel resized (js/mt-idle-adjust.js v19, css/mt-idle-focus.css v15): boxes followed the panel width but their text kept its size, so text wrapped more, boxes grew taller, the overlap check then threw widgets around.
  Cause: x / y / w / h are fractions of the panel width, content is not. Fix: the layout stores the panel width it was made at ("ref" in mtx.wLayout, v3 stays valid; a layout without it adopts the first width it is shown at).
  The cards are zoomed by panel width / ref (--wa-zoom, the same CSS zoom as Card scale), the clock text scale is multiplied by the same factor, so the whole canvas scales like one picture: same wrapping, heights and gaps, no overlap, no re-sorting.
  Resize runs one frame per burst (window resize + ResizeObserver), no 160 ms delay. The overlap gap shrinks with the zoom (g2()). Zoom is limited to 0.4 - 2.4 (beyond that ref follows and the layout is checked once).
  Tested in headless Chromium (real html/index.html): layout made at 800 px shown at 500 / 380 / 1000 px: every box is exactly 0.625 / 0.475 / 1.25 of its size and position, nothing overlaps. Nav switch sampled at 60 / 140 / 240 / 380 / 600 ms and with 3 quick clicks.
  Not run inside AE.

fix54 (idle screen > Adjust): hidden widgets are grouped as icons in a shelf and no longer get a box on the canvas.
Cause: a widget switched off with the eye stayed on the canvas as a dimmed ghost box, so it took space, had to be moved around and got in the way of arranging the visible ones.
Fix (js/mt-idle-adjust.js v22, css/mt-idle-adjust.css v19):
- While adjusting, a hidden widget is really hidden (the ghost CSS is gone). Nothing else moves when a widget is hidden.
- Shelf #ia-shelf (bottom left, vertical glass capsule, only while something is hidden and Adjust is open): one round icon per hidden widget (clock, hourglass, timer, stopwatch, bell, notes). Hover / focus shows the name beside it.
  Click = widget returns to the canvas (its old place if free, else the nearest free spot) with the usual rise-in. A newly hidden widget's icon pops in (420 ms). Hidden when the unlock mode is "Mouse move"; no motion with data-reduce-motion="true".
- Reset layout no longer reserves slots for hidden widgets; they are placed when shown.
Tested in headless Chromium (640 x 620): hide Stopwatch, Alarms, Timer: no other widget moved, 3 icons in the shelf; click Timer icon: it returns, icon leaves the shelf. Not run inside AE.

fix55 (idle screen > Adjust): hide and show of a widget are animated (js/mt-idle-adjust.js v23).
- Hide (the eye): the widget shrinks into the shelf corner (scale 1 -> 0.18, fades out, 260 ms, accelerate cubic-bezier(0.3, 0, 1, 1)) and is switched off only when that ends, so its shelf icon appears where it vanished.
  A second click during the 260 ms is ignored. A guard timer (380 ms) finishes the switch if the animation never ends.
- Show (shelf icon): the widget grows out of the clicked icon (scale 0.18 -> 1, opacity 0 -> 1, 380 ms, decelerate cubic-bezier(0.05, 0.7, 0.1, 1)); the icon leaves at once. A widget switched on from the Settings window keeps the old rise-in (0.6 rem, 420 ms).
- Light: Web Animations on ONE element, transform + opacity only, no layout, no extra DOM, no clone. No motion with data-reduce-motion="true".
Tested in headless Chromium (640 x 620): Stopwatch hide sampled at 60 / 130 / 200 / 260 ms (opacity 0.87 -> 0.23, moves toward the bottom left, then hidden, icon in the shelf); show sampled at 30 - 630 ms (grows from the icon to its place); double click on the eye ends hidden. Not run inside AE.

fix56 (Settings > Idle screen > Dynamic island): new switch "Show dynamic island" (js/mt-island.js v9, css/mt-island.css v8).
- Key mtx.islandOn ("0" = off, default on). Control #island-enabled in html/index.html (modal: field "Dynamic island") and html/settings.html (Settings window: group "Dynamic island", before "Idle screen cards"); the window mirrors it by id like every other switch.
- Off: the capsule never shows for the timer / stopwatch, an open timer / stopwatch panel closes, <html data-island="off"> is set. The live idle widgets then fade with the others on auto-hide instead of flying up (css/mt-island.css).
  An update notice STILL uses the capsule (it is where the updater banner lives), so an update is never missed.
- Settings > Reset everything switches it on again. MTIsland.refresh() re-applies the setting.
Tested in headless Chromium: stopwatch active -> island on; switch off -> island off; update notice shown -> island on; notice gone -> off; switch on -> on, key removed. Not run inside AE.

fix57 (dynamic island off = NeuCurve default layout, island switch moved to Appearance, settings text flicker).
1. Island off: the Curve tab starts 50 px below the top only while the island is on. With Settings > Appearance > Show dynamic island off (<html data-island="off">), .curve-pane is back to top 0 (css/style.css default) and the solid band behind the island (css/mt-curve-top.css) is hidden. Files: css/mt-island.css v9, css/mt-curve-top.css v2. An update notice still opens the island while it is off; it then covers the top of the Curve tab until dismissed.
2. The "Dynamic island" group of html/settings.html moved from the Idle screen section to the Appearance section (between Navigation and Colors). Same control id #island-enabled, so js/mt-island.js and the mirror in js/mt-settings-remote.js are unchanged in behaviour.
3. Flicker, Multi Tool settings window. Cause: the panel only sends a state message when something changed, but the window switched its header text to "Multi Tool / Settings - waiting for the panel" after 2.5 s without a state, then back on the next change. Fix: js/mt-settings-remote.js v5 answers every keep-alive hello with a small "alive" message; js/mt-settings-window.js v4 treats it as proof the panel is there and only shows "waiting" after 7 s of silence.
4. Flicker, NeuCurve settings window. Cause: refreshAll() runs every second and rewrote the same text again (slider values, dropdown labels, profile name / bio) and reassigned the avatar src, which repaints the text each time. Fix (neucurve/nc-settings.js v16): new helper txt() writes only when the text changed; avatar src is only set when different.
Tested in headless Chromium: Curve pane top 50 px with the island on, 0 px off, 50 px again after switching back; the island switch sits in the Appearance section; Settings window header text stayed unchanged for 15 s. Not run inside AE.

fix58 (settings lost after deleting Windows Temporary Files).
Cause: CEP keeps the panel's localStorage in %TEMP%\cep_cache. Cleaning Temp (Settings > Storage, Disk Cleanup, manual) empties it, so every setting (mtx.*, NeuCurve nc*, presets, favorites, theme, widgets layout) reset.
Fix: new js/mt-persist.js v1, loaded FIRST in html/index.html, html/settings.html, neucurve/index.html, neucurve/settings.html. It restores any missing localStorage key, synchronously, from ~/Documents/MyMultitoolExtension/settings-backup.json, then mirrors every setItem/removeItem/clear back to that file (400 ms debounce, atomic write, never overwrites a good backup with an empty one). Needs Node (already enabled in the manifest); without Node it does nothing.
First run after update: the backup is created from the current settings. Settings lost BEFORE this update cannot be recovered.

fix59 (dynamic island is also a clock).
Request: see the time without entering the idle screen.
- Nothing running (no timer / stopwatch): the collapsed capsule shows a tiny dial (hour / minute hands, accent second hand that ticks) + HH:MM, always open (no hover needed). A running timer / stopwatch still takes the capsule over; an update notice still wins when nothing runs.
- Expanded: new third tool "Clock" in the switch (Timer / Stopwatch / Clock / Update): dial with ticks, big HH:MM, seconds, date, 24 h / 12 h chips. Key mtx.islandClock12 ("1" = 12 h, default 24 h). Opening with nothing running shows the last chosen tool (default Clock).
- The island repaints once a second only while the clock is what is on screen. Off in Settings > Show dynamic island = no clock either. Second hand never spins back at 59 -> 0; no motion with data-reduce-motion="true".
Files: js/mt-island.js v11, css/mt-island.css v10, html/index.html + html/settings.html (texts).
Tested in headless Chromium: capsule 16:59 with dial, expanded Clock view, 12 h switch (04:59 PM). Not run inside AE.

fix60 (Quick Resolution Presets: Null / 3D layers no longer off-centre after a resolution change).
Cause: setCompResolution() only set comp.width / comp.height. From a script AE anchors the frame at its top-left corner, so every layer kept its old Position: a Null (and its 3D layers) that sat in the middle of the old frame was off-centre in the new one. A NEW comp worked because the Null was added after the resize.
Fix (jsx/host.jsx _qceRecenterLayers + helpers, called from setCompResolution): after the resize every layer WITHOUT a parent moves by half of the size change (same as Composition Settings > Advanced > Anchor centre). Position keyframes and separated X / Y move too; camera / light Point of Interest moves with them; Z is untouched; parented layers follow their parent. Layers with a Position expression or a lock are not moved and are reported in the toast. One undo step ("Change Comp Resolution").
Camera Zoom is not changed (it is in pixels, so the field of view changes with the frame, as in AE's own dialog).
Tested: the shift logic in Node with stub layers (plain, keyframed, parented). Not run inside AE.

fix61 (dynamic island, Update view looked cut off).
Cause: the old update banner (#mt-update) lives inside the island. css/material-theme.css (Style: Material You) paints .mt-update with a grey surface, radius and shadow at a HIGHER specificity than the island's plain-class reset, so a grey card showed inside the black island, with no padding, and the pulsing dot sat on its edge, clipped by overflow of .mi-views. The Material colours for the sub text / notes also won over the island's.
Fix (css/mt-island.css v11): every island rule for the update banner now starts with .mt-island .mi-view-u #mt-update (id specificity), the banner also resets background colour / image / overflow / height / offsets; head row got 8 px left padding and a softer dot glow so the pulse is not clipped.
Tested in headless Chromium with Material You dark + light: no grey card, dot fully visible. Not run inside AE.

fix62 (dynamic island: "Update Now" / Start label melted into its button).
Cause: the button background is the theme --accent, the label is --theme-on-accent. Material You and custom colours can make both light (or both dark), so the label had the same colour as the button.
Fix (js/mt-island.js v12, fixOn()): read the colour the button is really painted with (getComputedStyle backgroundColor), compute its luminance and set --mi-on on the island to dark (#0b0b0d) or white. Runs at start and every time the island opens. Applies to Start / Pause / Update Now.
Tested in headless Chromium (Material You, accent and on-accent both white): label dark and readable. Not run inside AE.

fix63 (dynamic island: mouse wheel switches the tool).
With the island open, scroll the mouse wheel over it: down = next, up = previous in the order Timer, Stopwatch, Clock, Update (Update only while an update is offered). One notch = one step, a touchpad collects ~60 px per step, 380 ms pause after each switch, stops at the first / last tool (no wrap). Same slide animation as the switch button.
js/mt-island.js v13: window-capture wheel listener (runs before js/smooth-scroll.js, so the panel behind does not scroll). Not intercepted: the hour / minute steppers (wheel changes the number there) and the scrollable release notes; Ctrl+wheel is left alone.
Tested in headless Chromium: wheel down/up walks the tools and stops at both ends, three fast notches = one step. Not run inside AE.

fix (Quick Resolution Presets rebuilt - Null / 3D layer drifted off-centre after a preset click):
  cause: setCompResolution added half of the size change to every layer's Position, but AE recentres 3D layers
         (and cameras/lights) by itself, so those moved twice. Earlier patches that measured AE's move failed
         because the timing of AE's own move is not predictable.
  fix:   jsx/host.jsx - whole Quick Resolution block rewritten. Before the resize every parentless layer gets an
         ABSOLUTE target (Position + half the size change, X/Y only; camera/light Point of Interest too). 2D layers
         are written to the target at once; 3D layers / cameras / lights are left to AE first. QCE_settleResize(jobId,
         last) then checks every channel and corrects only what is off AND no longer changing; the last pass fixes
         the rest and reports anything impossible (red toast). Writes are "set to target", never "add", so a pass
         can never move a layer twice. Old helpers (_qceRecenterLayers, _qceShiftProp, _qceShiftScalar) removed.
         js/main.js - resolution tile starts the settle passes (150/500/1000/2000/3500 ms) using the job id that
         setCompResolution returns. Simulated against 3 AE behaviours (moves 3D at once / later / never): all end centred.

fix (host.jsx: "Illegal use of reserved word" at line 527):
  cause: _qceSettlePass used the parameter name "final", an ES3 reserved word that ExtendScript rejects.
  fix:   jsx/host.jsx - parameter renamed to isLast (same position, callers unchanged).

fix64 (tooltip: tip sat beside its tile + native browser tooltip leaked through):
  cause 1: js/mt-tooltip.js guessed whether the host reports element rects in screen pixels or divided by the UI scale
           (".app { zoom: var(--ui-scale) }"). The guess was only corrected when the cursor lay OUTSIDE the guessed rect,
           so near the middle of a tile a wrong guess stayed and the tip appeared beside the tile (looked like it belonged
           to the neighbour).
  fix 1:   calibrate() now finds the tile's real left / right / top / bottom edge on screen with elementFromPoint and
           uses the convention (k = 1 or k = zoom) whose rect matches those edges. Skipped only when both candidates
           are almost identical (error then below ~8 px).
  cause 2: leave() gave the title back to the browser whenever the hit test said "cursor not on the tile" (re-render,
           tile scaling on hover, edge pixels), so the NATIVE tooltip popped up.
  fix 2:   the title is only given back when a real mouseout / blur / document leave happens. While the last mouse event
           target is still inside the tile the title stays removed (tooltip just hides, comes back on the next move).
  files:   js/mt-tooltip.js (v7); cache-buster ?v=7 in html/index.html and neucurve/index.html.
  Tested in headless Chromium at UI scale 110% / 120%, rect convention new, old and old-with-wrong-probe (old code was
  13 px off in the last case, new code exact). Not run inside AE.

feature (new settings + Favorite pin; Multi Tool and NeuCurve):
  Multi Tool > Settings
    Density        Compact / Normal / Roomy. Scales the spacing tokens (--space-*, --gap-fluid-*) and the tile size.
    Glass blur     0-100% slider (50% = the old look). Overrides --glass-blur-card / --sidebar-glass-blur, Glass style only.
    Toast          position (6 places) and time on screen (1.5 / 2.4 / 4 / 6 s) + a "Show a test toast" button.
    Favorites      hover a tool tile and click its star. Pinned tools appear in a bar at the top of every tab except Curve.
                   Settings has a switch to hide the bar and a "Clear all favorites" button. Pins work on tool tiles (Easy Layer).
    Settings profile  Data and updates > Export / Import profile. One .json with every mtx.* and neucurve_* setting plus the
                   saved NeuCurve presets. Images / GIFs (mtx.bgImage, mtx.bgMotionGif, mtx.toolImg.*, anything over 150 KB) are
                   left out. Import only accepts keys with those prefixes, then reloads the panel.
  NeuCurve > Settings
    Graph (new tab)  Grid: show / numbers / columns 2-16 / rows 2-16 / solid-dashed-dotted / opacity / thickness / color.
                     Curve line: thickness / solid-dashed-dotted / glow.
    Handles          new "Handle Effects": glow, grow on hover, guide lines (show, style, opacity), value labels.
    Hotkeys (new tab) 10 actions (Apply, Ease, Ease In, Ease Out, Invert, Preview, Read from AE, Save as preset, Remove expressions,
                   Speed graph). Click a button, press the keys; Esc cancels, Backspace clears; a key already used moves to
                   the new action. Hotkeys are ignored while typing in a field. All unassigned by default.
  How it is built (nothing existing was rewritten):
    js/mt-pro.js, css/mt-pro.css, css/mt-pro-settings.css            Multi Tool side. The real controls are created inside the hidden
                                                                      #settings-modal, so js/mt-settings-remote.js mirrors them to html/settings.html.
    neucurve/nc-pro.js, nc-pro.css, nc-pro-settings.js, nc-pro-settings.css   NeuCurve side. Same neucurve_* keys and the same
                                                                      com.neucurve.sync event as the other NeuCurve modules.
    js/main.js       toast() reads MTPro.toastMs(); window.__MT bridge; buildTool() decorates tiles; renderTab() calls MTPro.afterRender();
                     "Reset everything" calls MTPro.reset().
    jsx/host.jsx     PROFILE_FILE_export / PROFILE_FILE_import (file dialogs only).
    neucurve/assets/index.js  three small patches: grid columns / rows / color read window.__ncGD, and window.__ncGRedraw exposes the
                     existing viewport nudge so a changed grid redraws at once. Defaults give the exact old grid (7 x 6 lines).
    Cache-busters raised: html/index.html main.js ?v=32, neucurve/index.html assets/index.js ?v=18, neucurve/settings.html nc-settings.js ?v=17.
  Tested in headless Chromium (not inside After Effects): pins + bar on every tab, density / blur / toast position and time, profile
  export + import with a faked host (hostile keys and wrong files rejected, images left out), NeuCurve grid 6x5 -> 10x8 with a new
  color, line / handle CSS, hotkeys fire and stop when switched off, both settings windows. Not verified here: the real File dialogs in
  AE, and CEP key interception (registerKeyEventsInterest) - if a hotkey does nothing in AE, that is the first place to look.

fix (island favorites + NeuCurve preset cards + resets):
  1. DYNAMIC ISLAND "Favorites" (4th tool, between Clock and Update). It shows the tools pinned as favorites (same list as the star on a tool tile,
     key mtx.pro.fav). Drag a tile (Easy Layer Null, Solid, ...) onto the island = add it; the tile STAYS in Easy Layer (copy, not move). Click a
     tile in the island = run that tool (works while the NeuCurve tab is open). Every tile has a x button (remove), the header has "Clear all".
     The wheel switches tools as before (the favorites grid scrolls with the wheel only when it is taller than its box).
     Files: js/mt-island.js v14, css/mt-island.css v12, js/mt-pro.js v2 (favAdd / favRemove / favItems, event mtx-fav-change),
            js/main.js v33 (runTool() split out of buildTool(), tiles are draggable, window.__MT.runTool / toolImg).
  2. NEUCURVE SETTINGS > Behavior > "Preset Cards": Card Style Grid / List / Compact (keys neucurve_cardStyle) and Card Corners
     Square / Soft / Round (neucurve_cardShape), plus Show Preset Names. Files: neucurve/nc-cards.css (new, loaded last), nc-view.js v6,
     settings.html, nc-pro-settings.js v2 / .css v2.
  3. NEUCURVE SETTINGS "reset per section": a Reset button on every group (Interface Colors, Graph Background Media, Handle Style,
     Panel Behavior, Curve Tab View, Preset Cards were new) and "Reset this page" top right (two clicks) which presses every Reset of the
     open page. The Clear buttons only clear the image; the group Reset also restores size / opacity / position.
  Tested in headless Chromium (not inside After Effects): drag + drop of the Null tile (fav saved, tile stays), click runs the tool, remove,
  clear all, empty state; all three card styles and corner shapes on the real NeuCurve page (21 presets); group + page resets.
  Not verified here: real HTML5 drag from the AE panel into the island (CEP Chromium) - if dragging does nothing, press the star on the tile instead.

BOXES IN THE DYNAMIC ISLAND (fix: boxes-island)
What: every box (collapsible card) of the Tools tab can be dragged by its header onto the dynamic island. The box MOVES: the live card (all its
controls still work) sits in the island's Favorites view under the tool tiles; the tab shows a "In the island / Bring back" row in its place.
The x in the island or "Bring back" returns it. The list is remembered (key mtx.island.boxes) and rebuilt at start. Turning the island off in
Settings returns the boxes to the tab.
Cause of the design: tab modules read their inputs with wrap.querySelector(...) on the element they built, so a moved box would break. Every tab
root gets a querySelector / querySelectorAll shim that also searches moved boxes (js/mt-island-boxes.js).
Files: NEW js/mt-island-boxes.js, NEW css/mt-island-boxes.css. Changed: js/mt-island.js (v15: boxHost, boxesChanged, focusBoxes, isEnabled, drop type
"text/mt-box", wheel over the boxes area scrolls it), js/main.js (MTBoxes.afterRender hook in renderTab, __MT.renderDetached), html/index.html (links).
Other tabs: add the tab id to PIN_TABS in js/mt-island-boxes.js (only for tabs whose render() keeps using the element it returned).

COLOR WHEEL RESET (fix: color-reset-white)
What: Color Palette tab > Custom Colors: a "Reset" button next to "Save to Custom Swatches". It sets the wheel colour back to neutral white (#FFFFFF),
same path as typing the hex: the active palette colour (SOL tile dot), the selected Fill effects and the stored colour all follow. Saved custom swatches are not touched.
Files: js/main.js (ColorWheel.create: .cw-actions row, .cw-reset handler), css/panel-refinements.css (v10), html/index.html (cache version).

fixCopy (wording pass): shortened long help texts and messages in html/index.html, html/settings.html, neucurve/settings.html, js/main.js, js/mt-updater.js, js/mt-bg-preview.js, js/mt-idle-focus.js, jsx/host.jsx, neucurve/nc-extras.js, nc-flow.js. Cause: wordy or inconsistent UI copy, some Indonesian error messages in an English UI. Fix: text only, no logic changed. Indonesian errors in host.jsx and neucurve/assets/index.js now English. "Colour" became "Color". Removed "Enjoy the new features!" from the update toast.

NEUCURVE SETTINGS THAT DID NOTHING IN AFTER EFFECTS (fix: nc-settings-live)
What: Settings > Handle Effects > Handle Glow and Settings > Curve Line > Glow had no visible effect in After Effects. Settings > Handle Effects >
Show Value Labels and Settings > Graph > Show Numbers / Show Grid did not hide the numbers while a handle was pressed.
Cause: (1) both glows were CSS "filter: drop-shadow()" rules in nc-pro.css. After Effects' CEF does not render drop-shadow on SVG elements (same
reason nc-glow.js already draws the built-in glow with stacked strokes). (2) nc-handle.css shows the value / axis numbers with a much more specific
selector than the "off" rules in nc-pro.css, so those rules never won.
Fix: nc-glow.js (v5) now draws both glows with plain SVG: g.nc-uglow (extra stacked strokes behind the curve, size and strength follow the Glow
slider) and circle.nc-hglow-u (radial-gradient halo behind every handle, colour = handle colour, stays visible while dragging). nc-pro.js (v2) hands
the two slider values over in window.__ncUG and calls window.__ncGlowSync(). nc-pro.css (v2): drop-shadow rules removed, label / axis-number "off"
rules now out-rank nc-handle.css. nc-glow.css (v5): hides g.nc-uglow during drag / morph like the built-in glow. nc-flow.js (v26): its observer
ignores g.nc-uglow too. neucurve/index.html: cache versions bumped.
Checked by reading every Settings key -> consumer pair: grid (show, numbers, columns, rows, style, opacity, thickness, colour), line (thickness,
style), handle guide lines (show, style, opacity), grow on hover, hotkeys targets, colours, handle style / size / line, background, preset cards,
live ball, view toggles all reach their code and work. Only the four items above were broken.
Tested in headless Chromium (not inside After Effects): glow on / off / max, no duplicate halos, value labels and axis numbers hidden while pressed.
Not verified here: the look inside AE's CEF. If the glow looks too strong or too weak, tune userLayers() (line) and syncUserHalos() (handle) in
neucurve/nc-glow.js.

NEUCURVE HANDLE EFFECTS + GRAPH SETTINGS NEVER REACHED THE PANEL (fix: nc-pro-sync)
What: after the glow fix, Settings > Handle Effects and Settings > Graph (grid, curve line) still changed nothing in the Curve tab or in the
Large Graph Editor window.
Cause: the Settings window, the Large Graph Editor and the main panel are separate CEP extensions with separate localStorage, so the "storage"
event never fires between them. The only link is the "com.neucurve.sync" CSEvent, which carries {key, val}. nc-pro.js ignored that payload and
only re-read its own (unchanged) localStorage. nc-ball.js, nc-view.js, nc-extras.js and nc-particles.js already write the payload first.
Fix: nc-pro.js (v3) onSync() writes {key, val} into this window's localStorage (only keys nc-pro.js owns), then applies. neucurve/index.html:
nc-pro.js?v=3.
Tested in headless Chromium with a stub CSInterface: events from "another window" now apply handle glow, line glow, guide lines, grid and hover
in index.html and in index.html?ext=graph. Before the fix none of them did. Not verified inside After Effects.

NEUCURVE HOTKEYS DID NOTHING IN AFTER EFFECTS (fix: nc-hotkey-focus)
What: shortcuts set in NeuCurve Settings > Hotkeys did not press the buttons in the panel.
Cause (likely): the Curve tab is an iframe inside the Multi Tool panel. After a click on the tab bar or another part of the panel the keyboard focus
sits in the parent document, so the iframe never received the key. The list of keys given to After Effects (registerKeyEventsInterest) was only sent
once, so it could also get lost when the panel was hidden or re-docked.
Fix: nc-pro.js (v4): while the Curve tab is visible it also listens for keydown on the parent document; a click inside the tab focuses it; the key
list is sent again on focus, mouseenter, visibilitychange and every 5 s. Console helper: NCPro.debug() shows the stored hotkeys, what AE was told,
and whether the CEP bridge exists. neucurve/index.html: nc-pro.js?v=4.
Tested in headless Chromium: key pressed with focus in the parent panel clicks APPLY in the Curve iframe. Not verified inside After Effects.
Note: if After Effects itself uses the same key combination it keeps it; pick a free combination (for example Ctrl+Shift+letter).

fix (Favorites removed, island view "Pin"):
  1. Favorite feature removed from Multi Tool: no star on tool tiles, no favorites bar above the tabs, no Settings > Favorites group, tool tiles can no longer be
     dragged onto the island. Files: js/mt-pro.js (favorite code deleted, window.MTPro now only exposes toastMs + reset; reset() still wipes the old keys
     mtx.pro.favBar / mtx.pro.fav), css/mt-pro.css, html/settings.html, js/main.js (tile dragstart, decorateTool, afterRender calls removed).
     NOT touched: the long-press favorites of Animation Presets and of the Expression snippets (separate feature, presetFavStore / it.favorite).
  2. Dynamic island: the 4th view (key "fav" kept internally so the saved selection still works) is now called "Pin" and shows only the boxes dragged from
     the Tools tab. Empty text "Drag a box here to pin it.", toast "Pinned.", the placeholder left in the tab says "Pinned" + "Bring back". The yellow star
     icon in the switcher is now a pin shape. Files: js/mt-island.js v16, js/mt-island-boxes.js, css/mt-island.css, css/mt-island-boxes.css.

fix (island clock always visible):
  Bug: the collapsed dynamic island kept showing the time of day even when the pointer was away from it.
  Cause: class .is-k (clock) forced the time wrapper (.mi-tw) open in css/mt-island.css and collapsedSize() in js/mt-island.js widened the capsule for it.
  Fix: both removed. The time (clock, timer, stopwatch) now opens only while the pointer is on the island; pointer away = small icon only (the dial hands still move).
  Files: js/mt-island.js v17, css/mt-island.css. Syntax-checked only; not tested inside After Effects.

fix (tool tiles can be pinned to the dynamic island again):
  Bug: after the "Favorites removed" change, tool tiles could no longer be dragged onto the island, so a tool could not be run from the island.
  Now: drag any tool tile from any tab onto the island (it opens on the "Pin" view) -> the tile is pinned there. In the island: click a tile = run the tool
  (no need to open its tab), x on a tile = unpin, "Unpin all". Boxes dragged from the Tools tab live in the same Pin view.
  Still removed: the star on tiles, the favorites bar above the tabs, the Settings > Favorites group.
  Storage: pinned tiles keep the old key mtx.pro.fav, so tiles pinned in earlier versions show up again.
  Motion (css/mt-island.css): tiles stagger in when the view opens (240 ms, 35 ms apart), a new pin pops (340 ms, small overshoot), an unpinned tile shrinks out (150 ms),
  the grid dims while a drag is over the island. All off when Settings > Animations is off.
  Files: js/mt-pro.js (pin store only), js/main.js (tile dragstart), js/mt-island.js v18, css/mt-island.css. Syntax-checked only; not tested inside After Effects.

fix (pinned tile did not show in the island):
  Cause 1: js/mt-island.js lost the X_SVG constant in v16, so painting the first tile threw "X_SVG is not defined" and the Pin view stayed empty. Re-added.
  Cause 2: html/index.html still pointed at the old cached files (?v=). Cache-bust bumped: mt-island.css ?v=14, mt-island.js ?v=16, mt-island-boxes.css/js ?v=2,
  mt-pro.js ?v=3, mt-pro.css ?v=2, main.js ?v=34. Also restored ".mi-fgrid[hidden]" in css/mt-island-boxes.css.
  Tested in headless Chromium (html/index.html): drop a tile on the island -> 1 tile in the Pin view, 2nd tile pops, x unpins, Unpin all empties it, no page errors.

fix (lag when opening Multi Tool Settings; NeuCurve settings were fine):
  Cause: the Multi Tool settings window mirrors ~200 controls from the panel, and opening it did the same work twice and touched the DOM too much:
   - the window sent "hello first" twice (at start and again after 400 ms), so the panel rebuilt + re-sent the whole state twice and the window re-applied it;
   - apply() rewrote root attributes, 21 CSS variables, aria-checked, hidden, disabled ... even when the value was the same (each root write restyles the whole window);
   - the panel read getComputedStyle(root) + 3 element styles every 500 ms, which forces the browser to finish every pending style change of the animated panel;
   - the background check ran a regex over the whole background image string (can be MBs for a data: URL) every 500 ms.
  Fix: js/mt-settings-window.js (v5: 2nd hello only when the panel did not answer, writes only when changed) and js/mt-settings-remote.js (v6: theme variables and
  hidden flags re-read only when the root element changed or every 4 s; no regex on the background string). Cache-bust: mt-settings-window.js ?v=5, mt-settings-remote.js ?v=6.
  Measured in headless Chromium with the CPU slowed 6x: long-task time while opening Settings about 20-30 % lower (still noisy). Theme sync checked both ways.
  Not changed: the time CEP needs to create the separate window itself (requestOpenExtension).

fix (Multi Tool Settings still lagged a few seconds when clicking a menu item; NeuCurve settings were fine):
  Cause: js/mt-persist.js mirrors the WHOLE localStorage to Documents/MyMultitoolExtension/settings-backup.json (synchronous writeFileSync, debounced 400 ms).
   The Multi Tool settings window talks to the panel through js/mt-settings-bus.js, which also writes every message (hello every 2 s, alive, state, bgview,
   bgsrc up to 400 KB) into localStorage keys "mtbus.*". Each of those writes (and each "storage" event from the other window) re-scheduled a full dump, so with a big
   localStorage (background image, tool images as data URLs) the main thread was blocked for seconds, right when a menu item was clicked.
   NeuCurve settings does not use the bus, so it never triggered the dump.
  Fix: js/mt-persist.js v2 ignores keys "mtbus.*" everywhere (restore, dump, setItem/removeItem hook, storage event). Real settings are still backed up as before.
   Cache-bust: mt-persist.js ?v=2 in html/index.html, html/settings.html, neucurve/index.html, neucurve/settings.html.
  Checked: script syntax only (node). Not measured inside After Effects.

fix2 (Settings window still lagged right after opening / clicking a menu item such as Background):
  Cause (most likely, not measured inside After Effects): as soon as the Settings window opened, js/mt-bg-preview.js asked the panel for the whole background media ("bgreq").
   The panel then sent it ("bgsrc": the image / GIF as a data: URL, can be MBs) through three channels (CEP event, BroadcastChannel, localStorage), and the window parsed it
   twice - all of this on the main thread of both windows, even if "Adjust background" was never opened. Also every "storage" event from the other window re-ran a full
   localStorage dump to disk in the Settings window too.
  Fix: js/mt-bg-preview.js v2 asks for the media only when "Adjust background" is opened (or when the media changes while the editor is open).
   js/mt-persist.js v3: "storage" events from another window schedule the dump 4 s later (coalesced) instead of 400 ms; own writes still 400 ms; mtbus.* still ignored.
   Cache-bust: mt-bg-preview.js ?v=2 (html/settings.html), mt-persist.js ?v=3 (4 pages).
  Quick check if lag remains: Settings > Background > Remove, reopen Settings. Lag gone = the big background media was the cause.

new (Batch Rename + Color Coder UI, Keyboard shortcuts, Command Palette, more Shortcutz tiles):
  1. Tools tab: two new cards, "Batch Rename Layers" and "Smart Layer Color Coder". The backend (TOOLS_batchRename, TOOLS_autoColorCode in jsx/host.jsx)
     already existed but nothing called it. js/main.js: new markup before the Project Cleaner card, 2 new branches in the data-tool-action click handler
     ("batch-rename", "auto-color"), and a small toggle that shows / hides the numbering fields (#br-seq, #br-seq-fields).
  2. Settings > "Keyboard shortcuts" (new section in html/settings.html, js/mt-hotkeys-settings.js, css/mt-hotkeys-settings.css).
     Any command can get a key (click Set, press keys; Delete clears, Esc cancels). Rules: Ctrl or Alt (or an F key) is required, a key already used is refused,
     a key NeuCurve uses is allowed with a note (inside the Curve tab NeuCurve wins). The controls have no id on purpose, so js/mt-settings-window.js does not forward them.
  3. js/mt-hotkeys.js (panel side, loaded after js/mt-settings-remote.js) builds ONE command list (tabs, Easy Layer, anchor / align / fit / flip, Tools actions,
     every Shortcutz tile incl. custom ones), runs the keys, registers them with registerKeyEventsInterest, and owns the Command Palette (default Ctrl+K, also changeable).
     Data: localStorage "mt.hotkeys" = {on, palette, map:{commandId:{c:"Ctrl+Alt+1", k:49}}}; recent palette picks: "mt.hotkeys.recent". Both travel with Settings > Export profile.
     Window <-> panel messages over js/mt-settings-bus.js: hkreq, hkstate, hkset (v4: these two are "latest wins", added to KEEP_ONE).
     js/main.js now exposes window.MTCore (Bridge, toast, TABS, showTab, runTool, SaveFrame, Shortcutz, currentTab) for that module.
     Keys only reach the panel while it has keyboard focus (CEP limit). Not run inside After Effects.
  4. Shortcutz: new built-in tiles. Expressions: Loop Ping-Pong, Loop Continue, Choppy Wiggle, Fade In / Out (opacity), Blink (opacity). Effects: Glow, Gaussian Blur, Tint,
     Levels, Hue/Saturation, Gradient Ramp, Transform, Turbulent Displace, Slider / Checkbox / Color / Angle Control. Utilities: Easy Ease (both / in / out), Reverse Keyframes,
     Reverse Layer, Time Remap, Freeze Frame, Split Layer, Parent to Null, Lock, Shy, Solo, Guide, Comp Marker, Layer Marker, Work Area to Layers, Add to Render Queue, Incremental Save.
     New host functions at the end of jsx/host.jsx (ES3): SHTZ_easyEase, SHTZ_runMenuCommand, SHTZ_toggleSwitch, SHTZ_parentToNull, SHTZ_addMarker,
     SHTZ_workAreaToLayers, SHTZ_addToRenderQueue, SHTZ_incrementalSave. Reverse Keyframes / Reverse Layer / Time Remap / Freeze Frame / Split Layer look the menu command up by its
     ENGLISH name (app.findMenuCommandId); on a localized After Effects they report "not found" instead of failing silently.
  Motion (Corporate): palette opens in 200 ms (opacity, 8 px rise, 1.5% scale, decelerating), closes in 130 ms, row hover 100 ms; the conflict shake in Settings is 360 ms without overshoot.
   "Animations off" (html[data-reduce-motion="true"]) removes the transitions, the listening pulse and the shake.
  Cache-bust: mt-settings-bus.js ?v=4 (html/index.html, html/settings.html); new files css/mt-hotkeys.css, js/mt-hotkeys.js (index), css/mt-hotkeys-settings.css, js/mt-hotkeys-settings.js (settings).
  Checked: node --check on every changed script; in a headless Chromium preview (no After Effects) the palette opens with Ctrl+K, filters, runs; a key set in the Settings window reaches the
  panel and runs; conflict and plain-key refusals show; the two new Tools cards call the right Bridge functions. NOT run inside After Effects: the SHTZ_* host functions and registerKeyEventsInterest are untested there.

new (faster editing: keyframe moves, layer selection, distribute, repeat last command):
  Shortcutz > Utility Shortcuts, and therefore also the Command Palette and Settings > Keyboard shortcuts, got 11 tiles:
   Keys to Playhead, Keys +1 / -1 / +5 / -5 Frames, Sequence Keys (2 frames per layer), Select Same Type, Select Same Label, Invert Selection,
   Distribute Horizontally / Vertically.
  New host functions at the end of jsx/host.jsx (ES3): SHTZ_moveKeys(mode, frames), SHTZ_distributeLayers(axis), SHTZ_selectLayers(mode).
   SHTZ_moveKeys reads each selected key (value, interpolation, temporal ease, spatial tangents), removes it, adds it at the new time and restores those settings,
   then re-selects it. A key that lands on an UNselected key overwrites it (same as dragging in the timeline). Distribute only handles layers whose Position has no keyframes.
  js/mt-hotkeys.js: new command "Repeat last command" (General). It repeats the last command run from the palette or a hotkey and never replaces it as "last".
   No key is assigned by default: set one in Settings > Keyboard shortcuts.
  Checked: node --check; SHTZ_moveKeys exercised against a mock of the AE key API in Node (offset and playhead modes, spacing kept, selection restored);
   palette / repeat / new tiles in a headless Chromium preview. NOT run inside After Effects.

new + fix (NeuCurve favorites and preset keys; hotkeys of the panel and NeuCurve no longer erase each other):
  Fix: registerKeyEventsInterest REPLACES the previous key list. The Curve tab (iframe, neucurve/nc-pro.js) and the panel (js/mt-hotkeys.js) are the same CEP extension and each
   re-sent ONLY its own keys every 5 s, so using hotkeys in both would have made one side stop working. Both now send the union: js/mt-hotkeys.js adds the keys stored in
   "neucurve_hotkeys" (when "neucurve_hotkeysOn" is not "0"); neucurve/nc-pro.js adds "mt.hotkeys" (command palette key and the panel's shortcuts). Cache-bust: nc-pro.js ?v=5.
  New: neucurve/nc-quick.js + nc-quick.css (loaded from neucurve/index.html after nc-pro.js).
   - Long-press (0.45 s) a preset in the grid = add / remove it from Favorites (a star appears). The click that ends the long-press does not select the preset.
   - A star button next to the library menu (.nc-favtoggle) shows only the favorites of the open library.
   - New NeuCurve hotkey actions (Settings > Hotkeys, list in neucurve/nc-pro-settings.js ?v=3, handlers in TARGET of nc-pro.js): Next preset, Previous preset, Favorite on / off,
     Apply favorite 1 to 5 (selects the favorite, switches the library if needed, then presses APPLY).
   - Data: localStorage "neucurve_favs" = [{lib, name}], "neucurve_favOnly". Favorites are matched by library + preset name; renaming a preset drops it from Favorites.
   - The preset grid is Svelte; nc-quick.js only reads and clicks its DOM (.preset-item, .preset-thumbnail, .lib-select, .apply-btn), so a change in that markup would stop it.
   - Motion: star pop 220 ms. Only "data-reduce-motion" turns it off (not the OS setting, same policy as the rest of NeuCurve).
  Checked: node --check; headless Chromium preview of neucurve/index.html: long-press adds a star and does not select, normal click still selects, next / prev move the selection,
   fav 1 selects and clicks APPLY, the star filter hides the other presets. NOT run inside After Effects (key delivery and the real APPLY).

new (timeline speed-ups: keyframes at playhead, layer order, motion blur, text case, randomize):
  Shortcutz > Utility Shortcuts (so also the Command Palette and Settings > Keyboard shortcuts) got 12 tiles:
   Add Keyframe, Remove Keyframes, Layer Start to Playhead, Layer End to Playhead, Reverse Layer Order, Motion Blur, 3D Layer, Show / Hide Layer,
   Collapse Transform, UPPERCASE, lowercase, Title Case.
  New host functions at the end of jsx/host.jsx (ES3): SHTZ_addKeyAtTime, SHTZ_removeKeys, SHTZ_layerToPlayhead(mode), SHTZ_reverseLayerOrder, SHTZ_motionBlur,
   SHTZ_textCase(mode), SHTZ_randomize(what, a, b). 3D Layer / Show-Hide / Collapse Transform reuse SHTZ_toggleSwitch.
   Add Keyframe uses valueAtTime(t, true), so an expression is not baked into the key. Remove Keyframes keeps the value at the current time.
   Text Case and Randomize only touch static values: a text layer with animated Source Text, or a property with keyframes, is skipped and counted in the message.
   Randomize on Position changes X and Y only (Z is left alone); on a layer with separated dimensions it reports "skipped".
  Tools tab: new card "Randomize Transform" (Position +-px, Rotation +-deg, Scale min-max %, Opacity min-max %). Choosing a chip fills sensible defaults and shows / hides the Maximum row.
  css/style.css: .chips-4 (4 equal chips) and .param[hidden] { display: none !important } - .param is display:flex, which made the hidden attribute do nothing.
  Checked: node --check; Reverse Layer Order (contiguous and non-contiguous selections), text case and Layer Start to Playhead run against a Node mock of the AE layer API;
   headless Chromium preview: the Randomize chips switch labels and the Maximum row, and the call reaches the Bridge; 122 palette commands, 69 Shortcutz tiles.
   NOT run inside After Effects.

fix (NeuCurve favorites toggle: new icon, new place):
  What: the "show favorites only" star sat next to the Def / Sav dropdown, and in landscape it floated alone in the corner of the preset column. It looked like a second preset menu and
   gave no feedback when there were no favorites (all presets vanished).
  Cause: neucurve/nc-quick.js inserted it into .lib-actions; nc-flow.js moves the Preset Options container into .fl-toolrow in landscape, so the star was left outside the row.
  Fix: neucurve/nc-quick.js puts the star into .fl-toolrow as one more .fl-tool, right before Preset Options (waits in .lib-actions until the row exists, moves only when the place is wrong).
   Clicking it with no favorites in the open library does not turn the filter on (button flashes, tooltip explains). With the filter on and no favorites in a library, the grid stays
   visible (html[data-nc-favempty], set in mark()). On state also sets .active.
  Icon: neucurve/nc-icons-pro.js has the star in the NeuCurve family (1.7 stroke, soft tone fill) under three titles: "Show favorites only", "Show all presets",
   "No favorites yet - long-press a preset to add one". neucurve/nc-quick.css: on state = favorite colour + filled tone + glow, light-theme variant.
  Cache-bust: nc-quick.js ?v=2, nc-quick.css ?v=2, nc-icons-pro.js ?v=6.
  Checked: node --check; headless Chromium (portrait and forced landscape): one star in .fl-toolrow before Preset Options, long-press adds a favorite, filter shows only it, empty click is ignored.
   Only one Preset Options menu exists in the DOM; a second menu could not be reproduced. NOT run inside After Effects.

fix (NeuCurve: duplicate library header after leaving Expression Templates):
  What: entering Expression Templates and leaving it again showed TWO library bars: the moved one (Def dropdown, tool icons, Preset Options) and a second old-style "LIB / DEF / dots" bar under it,
   with a second Preset Options that did nothing.
  Cause: neucurve/nc-flow.js MOVES .library-header out of .preset-container into .fl-bar / .fl-side. Expression Templates destroys the preset block; Svelte removes only its own root, so the moved
   header stayed as a dead copy. On leaving the mode Svelte built a fresh header inside a fresh .preset-container, and nc-flow.js kept using the first (dead) one.
  Fix: build() in nc-flow.js now looks for more than one .library-header. The fresh one (parent .preset-container) is kept, our .fl-toolrow (with the favorites star) is carried over into it, the dead
   Preset Options is dropped, the dead header is removed. Cache-bust: nc-flow.js ?v=27.
  Checked: headless Chromium, portrait and landscape: enter and leave Expression Templates, header count stays 1 (before: 2), 21 presets back, Preset Options opens (3 cycles, landscape).
   NOT run inside After Effects.

fix (NeuCurve Expression mode: native scrollbar in the code box):
  What: the expression code box showed the operating system's scrollbar (white track, arrow buttons) when the code is longer than the box.
  Cause: .expr-box (compiled Svelte, neucurve/assets/index.js) had no scrollbar styling.
  Fix: new neucurve/nc-expr.css (linked in neucurve/index.html after nc-quick.css, ?v=1): thin 8 px rounded thumb tinted with --nc-ui-rgb, transparent track, no arrow buttons, light-theme variant.
   Only ::-webkit-scrollbar rules are used (the standard scrollbar-width / scrollbar-color are left out on purpose: in new Chromium they would switch the webkit rules off).
  Checked: headless Chromium with real (non-overlay) scrollbars, before / after crop of the box: white native bar with arrows -> thin themed bar. NOT run inside After Effects.

fix (NeuCurve mode switches lagged after the background preload; panel opens like before again):
  Cause: an earlier change loaded the NeuCurve frame in the background at panel start and built every tab behind a held splash. The frame was then loaded and
   "warmed" while its pane was hidden (visibility:hidden, often 0 px while After Effects restores the workspace), so the graph was measured at the wrong size,
   the mode warm-up gave up or ran unpainted, and the first real mode switches (Bezier / Custom / Elastic / Bounce / Wave / Steps) were cold again.
  Fix: opening the panel is back to the old, plain behaviour: the opening splash runs on its fixed timer (js/splash.js, css/splash.css are the originals), nothing is
   preloaded, no tab is cycled. The NeuCurve frame loads the first time the Curve tab is opened, when it is visible and has its real size, and neucurve/nc-warm.js
   warms every mode behind the loader (two passes, as before). nc-warm.js now also waits while the frame has no size (innerWidth/innerHeight < 120) and its
   8 s give-up clock only runs while the frame is really shown.
  Loader: the spinner in the Curve pane is now a ring (css/mt-boot.css, markup in html/index.html, Curve.progress() in js/main.js): the arc fills with the real
   warm-up progress ("Warming Elastic" ...), a faint sweep keeps turning, one settle pulse at 100 %. nc-warm.js posts {mtCurveProgress:{f,label}} to the panel.
   Off when Settings > Animations is off (sweep and pulse stop).
  Side effect: NeuCurve's own keys (neucurve/nc-pro.js) work again only after the Curve tab has been opened once per session (the frame does not exist before that).
   The panel's keys (js/mt-hotkeys.js, Ctrl+K and every command key) work on every tab; a combo that NeuCurve also uses belongs to NeuCurve once its frame is loaded.
  Cache-bust: main.js ?v=39, mt-boot.css ?v=3, nc-warm.js ?v=100. Syntax-checked only (node --check); not run inside After Effects.

fix (blank panel after the previous change; NeuCurve load logic is now a copy of the working zip):
  Cause: while putting the opening splash back, an edit of html/index.html removed one closing </div> of the splash block. The splash then never closed, the whole panel sat
   inside it and was removed together with the splash, so nothing showed.
  Fix: the </div> is back (div count balanced). Checked in headless Chromium (html/index.html): 11 tabs, tool grid rendered, splash removed, Curve tab opens and the frame loads on first visit.
  NeuCurve load logic: js/main.js Curve block (show / hide / frame load / loading spinner flag) and the "message" handler are now identical to the zip that worked;
   neucurve/nc-warm.js is the same file as in that zip (no progress messages, no size wait). Nothing preloads and no extra Curve.start / Curve.progress exist any more.
  Loader UI only: the spinner in the Curve pane is a ring (css/mt-boot.css, markup in html/index.html) that turns by CSS alone, with the text "Loading NeuCurve". It shows and hides with the same
   .is-loading flag as before. The progress percent / "Warming Elastic" text of the earlier entry is gone.
  Cache-bust: main.js ?v=40, mt-boot.css ?v=4, nc-warm.js ?v=3.

new (minimal loader in the Curve tab: outlined pill + light bar, "LOADING..."):
  The ring spinner of the Curve pane is replaced by a minimal pill loader (reference screenshot from the owner): a thin outlined rounded track, a light bar that glides through it
  (1.5 s, ease in-out, loops) and a small letter-spaced "LOADING" line whose dots count up. Pure CSS, colors follow --text / --text-dim / --text-faint so it fits the dark and the light style.
  Animations off (html[data-reduce-motion="true"]): the bar rests and the dots stay still. Files: css/mt-boot.css (rewritten), html/index.html (markup inside .curve-loading). Cache-bust: mt-boot.css ?v=5.
  Only the look changed: it is still shown by the same .is-loading flag, js/main.js and neucurve/nc-warm.js are untouched. Checked in headless Chromium; not run inside After Effects.

new (Curve tab loader redrawn as an open ring with percent, from the owner's reference image):
  A thick ring without track fills clockwise from 12 o'clock, the percent sits in its centre, "LOADING" (wide letter-spacing) under it. Replaces the pill bar of the previous entry.
  Files: css/mt-boot.css (rewritten), html/index.html (markup in .curve-loading + <script src="../js/mt-loader.js?v=1"> after main.js), js/mt-loader.js (new). Cache-bust: mt-boot.css ?v=6.
  js/mt-loader.js is visual only: it watches the .is-loading flag of #curve-pane and the load event of #curve-frame; it does not start, stop or change NeuCurve's loading (js/main.js and neucurve/nc-warm.js are untouched).
  The number eases toward 55 % while the frame loads, toward 92 % once the frame has loaded (modes warming), and the loader disappears with the flag. Colors follow --text (dark and light style).
  Checked in headless Chromium (percent grows, loader hides when loading ends); not run inside After Effects.

fix (Curve tab loader was too big, now smaller):
  Ring 88 -> 54 px, percent 17 -> 11 px, LOADING text 12 -> 8.5 px, smaller gaps (css/mt-boot.css only). Look and behaviour are unchanged. Cache-bust: mt-boot.css ?v=7.

fixN (color wheel pointer): Color Palette > Custom Colors, lingkaran penanda tidak pas dengan kursor saat drag / what: js/main.js ColorWheel.pointerBox() / cause: posisi kursor -> koordinat canvas dihitung dari getBoundingClientRect() lalu ditebak skala zoom (.app { zoom: var(--ui-scale) }); tebakan bisa meleset di host CEF tertentu sehingga titik bergeser dari mouse / fix: pointerBox(el, e) sekarang mengukur tepi canvas asli di layar lewat elementFromPoint (gallop + bisect, piksel sama dengan clientX/Y, tanpa asumsi zoom) saat pointerdown, lalu memilih kandidat rect yang cocok; hasil ukur dipakai ulang selama drag (juga untuk slider Brightness). Bagian lain tidak diubah.

fix (NeuCurve favorite): favorit hilang setelah Apply, dan tanda bintang di kotak preset diganti garis tepi kuning
  Files: neucurve/nc-quick.css (bintang ::after dihapus; favorit = border + ring kuning di .preset-thumbnail, !important supaya tetap kuning saat hover / selected / setelah Apply, ada varian html.mt-light), neucurve/nc-quick.js (penanda .nc-fav kini dicek ulang lewat MutationObserver atribut class pada .preset-item + re-mark 30 ms dan 300 ms setelah setiap klik, jadi tidak bisa hilang setelah Apply / render ulang grid). Tombol bintang filter "Show favorites only" di tool row tidak diubah. Data favorit (localStorage neucurve_favs) tidak diubah. Cache-bust: nc-quick.css/js ?v=3.
  Penyebab hilang: penanda hanya dipasang saat daftar preset (childList) berubah; perubahan class pada item setelah Apply tidak memicu pemasangan ulang. Belum dites di After Effects.

new (Animation Presets: floating Refresh button at the bottom):
  Problem: the Refresh button sits in the toolbar at the top of the tab; with a long preset list you had to scroll back up to refresh.
  What: a second, round Refresh button is docked at the bottom-right edge of the panel. It fades in only while the toolbar Refresh button is scrolled out of view, and fades out again when you are back at the top. Click = same action and toast as the toolbar button (icon spins while scanning). The scroll position is kept while the list is rebuilt, so you stay where you were. Hidden while no preset folder is selected.
  How: js/main.js Presets.render() ("Floating Refresh button"): a zero-height sticky dock (.preset-fab-dock) is appended to the panel right after the tab is mounted; scroll listener (rAF throttled, passive) on #main toggles .is-shown and removes itself when the tab is left. Only opacity + transform animate; no inset / gap / min() / clamp() (AE 2021 safe).
  Files: js/main.js, css/mt-preset-fab.css (new), html/index.html (stylesheet link). Cache-bust: main.js ?v=41, mt-preset-fab.css ?v=1. Not run inside After Effects.

new (Tools: Duplicate Precomp (Deep)):
  Problem: duplicating a pre-comp with comp.duplicate() only copies the top comp; pre-comps nested inside stay shared with the original, so editing the inside changes other layers too.
  What: new Tools section "Duplicate Precomp (Deep)". Select one or more pre-comp layers and click "Duplicate Pre-comp Layer": each layer is duplicated as a NEW layer in the timeline (above the original, selected afterwards; effects, masks, transform and keyframes are copied by layer.duplicate()), and that new layer is re-pointed to its own copy of the pre-comp AND every pre-comp nested inside it, at any depth. The original layer and comps are not touched. If a layer fails, its half-made duplicate is removed. Option "Put copies in a 'Deep Copies' folder" (on by default). One undo step. Hotkey list entry: "Duplicate precomp (deep, nested too)".
  How: jsx/host.jsx TOOLS_duplicatePrecompDeep() + _dpClone() (recursive duplicate, replaceSource(copy, false) on each nested comp layer, a comp used twice inside one tree gets one copy, cycle guard, locked layers unlocked and re-locked) + _dpFolder(). Each selected layer gets its own tree, so two layers using the same pre-comp do not end up sharing copies. Footage/solids stay shared.
  Limit: expressions that call comp("Name") still point to the old comp (replaceSource is called with fixExpressions = false).
  Files: jsx/host.jsx, js/main.js (section + handler), js/mt-hotkeys.js, html/index.html (cache-bust main.js ?v=42, mt-hotkeys.js ?v=3). Syntax checked only; not run inside After Effects.

fix (NeuCurve: Large Graph Editor kept the OLD graph background after changing Settings > Background > Graph Background Media):
  Cause: the Large Graph Editor ("?ext=graph") is a separate CEP window with its own localStorage. It learned about a new background
  only from the live "com.neucurve.sync" event, so if the window was closed at that moment (or the event was not delivered) it kept
  the old image / zoom / position until the same change was made again while it was open. Nothing ever asked for the current value.
  Fix: neucurve/nc-bg.js - in the Large Graph Editor the window now sends "com.neucurve.bgrequest" when it opens (again after 1.2 s and 4 s,
  because the other windows may still be loading), and whenever it gets focus / becomes visible. The Curve tab frame and the Settings window
  answer with bgImagePath, bgOpacity, bgZoom, bgPosX, bgPosY and bgOrig through the existing "com.neucurve.sync" event, which the window
  already applies. A cleared background is sent as well (empty path). Settings window and Curve tab behave as before.
  Files: neucurve/nc-bg.js, neucurve/index.html + neucurve/settings.html (cache-bust nc-bg.js ?v=18), README.txt.
  Limit: a background picked with the drag-and-drop / file-input fallback is stored as a data: URL (can be several MB); CEP events may drop
  very large payloads. Picking the image with the file dialog (stored as a file path) always works. Syntax checked only; not run inside After Effects.

fix (Animation Presets: "Show in Explorer" showed "Couldn't open that file location."):
  Cause: js/main.js revealPreset() returned false as soon as ONE check failed (the file name as listed was not found on disk, e.g. different
  letter case / URI encoding like %20 %2B, or any exception), and nothing else was tried; an Explorer start error after that was ignored.
  Fix: (1) the name is tried as listed and URL-decoded, then matched case-insensitively inside its folder; if the file is really gone the
  folder is opened instead. (2) If Explorer / Finder cannot be started, or Node is missing, the ExtendScript route PRE_reveal now runs
  (jsx/host.jsx: selects the file through system.callSystem, else opens the folder). The red toast shows only when both routes fail.
  Files: js/main.js (revealPreset + reveal click handler), jsx/host.jsx (PRE_reveal), html/index.html (cache-bust main.js ?v=43).
  Cause not reproduced inside After Effects (no Windows / AE here); syntax checked only. If the toast still appears, the message now comes from PRE_reveal and says why.

fix (Animation Presets: green check, but Apply says "this file was created with a newer version of After Effects"):
  Cause: the support check (green check / red cross) only compares the EFFECTS a preset uses with the effects installed in this After Effects.
  It never looks at the version the .ffx was saved in, so a preset made in a newer AE has all its effects installed (green) and is still refused by AE on Apply.
  Fix: js/main.js - when Apply fails with that AE message, the preset is marked red at once ("Not supported: saved in a newer After Effects than this one"),
  the toast explains it in plain words, and the mark is remembered (Store key presetTooNew, per file + size/modified time: it survives a restart and is dropped when the file is replaced).
  The Support filter / counters treat it like any red preset. Limit: AE only tells us on the first Apply; reading the version from the .ffx header up front was not done (the header layout is not
  verified against AE 2021 / 2022+ files). Files: js/main.js, html/index.html (cache-bust main.js ?v=44). Syntax checked only; not run inside After Effects.

new (Animation Presets: find, separate or delete presets this After Effects can't use):
  Problem: after the last fix some presets were still green (all effects installed) but After Effects refused them on Apply ("created with a newer version").
  What (Check Support bar): 
    - "Test in After Effects": applies every green preset once to a throw-away solid in a throw-away comp, 8 at a time, and marks the ones AE refuses with the
      "newer version" error red (reason: "saved in a newer After Effects than this one"; remembered per file, same store as the Apply-time mark). The comp, the solid and an empty
      "Solids" folder are removed again in the same call; nothing is left in the project (one undo step "Check Presets"). Other errors (e.g. a text preset on a solid) are ignored.
    - "Move unsupported (n)": moves all red presets into a subfolder "Unsupported" of the preset folder (shows up as its own category). Copy + delete, name clashes get " (2)".
    - "Delete unsupported (n)": two clicks (first arms for 4 s, second deletes), also removes red presets already in "Unsupported".
    Presets sitting in the "Unsupported" folder always show red, so they are not offered again for moving.
  How: jsx/host.jsx PRE_probe / PRE_moveMany / PRE_deleteMany; js/main.js (support bar buttons, handlers); css/mt-preset-support.css (.psup-actions / .psup-act).
  Files: jsx/host.jsx, js/main.js, css/mt-preset-support.css, html/index.html (cache-bust main.js ?v=45, mt-preset-support.css ?v=2).
  Limit: applying a preset can in rare cases touch the project (e.g. presets that add expression-control comps); the test comp is removed, anything else such a preset adds stays. Not run inside After Effects; syntax checked only.

change (Animation Presets: "Test in After Effects" removed, support check revised):
  Removed: the "Test in After Effects" button and PRE_probe (jsx/host.jsx). It applied presets to a temporary layer and was risky (After Effects could force-close).
  The earlier README entry about it is outdated; Move / Delete unsupported stay.
  Revised: a red icon comes from the effect list only, so it is a guess (a preset with a missing effect can still apply). Now:
    - an Apply that succeeds clears a red mark (also the "newer version" mark) and the preset shows green ("Works: it applied without an error in this After Effects"); remembered per
      file + size/modified time in Store key presetWorks, so Re-check and restarts keep it green; replacing the file resets it.
    - an Apply that fails with the "newer version" error marks it red again and drops the "works" memory.
    - the red tooltip now reads "Some effects are not installed: ... The preset may still apply, without them." and the note says red is a guess.
  Files: js/main.js (markWorks / worksMap, apply handler, support bar), jsx/host.jsx, html/index.html (cache-bust main.js ?v=46). Not run inside After Effects; syntax checked only.

change (Color Palette: the colour wheel looks different under Settings > Style > Material You):
  What: Glass keeps the HSV disc + thin brightness arc. Material You now draws the dial as 5 rings of rounded colour cells (6/12/18/24/30 per ring, neutral dot in the centre),
  a thick pill brightness track and a slim radial handle haloed in the card colour; the picked point is a ring with a colour core. The card becomes a tonal surface (28px radius, no colour glow)
  and the HEX row a pill, all from the --md-* palette, so it follows Theme color and Light/Dark.
  Behaviour is unchanged: same geometry and hit-testing (drag disc = hue + saturation, drag the arc / Up/Down = brightness), live Fill update, typed HEX, Reset, Save. Cells show the current brightness.
  Repaints when the style, palette or Light/Dark changes.
  Files: js/main.js (ColorWheel: isMaterial / drawMaterial / finishDraw), css/material-theme.css (section 9), html/index.html (cache-bust main.js ?v=49, material-theme.css ?v=7). Rendered in a headless browser only; not run inside After Effects.

change (opening splash: different for Glass and Material You):
  What: the splash that plays when Multi Tool opens now follows Settings > Style.
    - Glass (minimal): a glass tile with the curve mark (one light glint crosses it), the title, a hairline and the author line, over one soft accent glow. No card, no orbs.
    - Material You: a tonal surface with a 12-lobe cookie shape (primary container) that turns in, rounded title, the author as a pill chip and a progress pill. All colours from --md-*, so it follows Theme color and Light/Dark.
  Also fixed: the base glow (.mt-splash::before) sat below the centre (a % margin-top is relative to the width); it is now centred.
  Note: the splash starts before js/mt-material.js applies the saved Theme color, so Material You may show its default colours for a few milliseconds first.
  Files: html/index.html (splash markup: .mts-orbs/.mts-cookie/.mts-prog/.mts-glint, hidden by CSS where unused; cache-bust splash.css ?v=3), css/splash.css. js/splash.js unchanged (same exit animation "mts-out"). Reduced motion still skips the splash. Rendered in a headless browser only; not run inside After Effects.

new (NeuCurve settings: glow colors):
  What: three new "Glow Color" options (Edit button, same picker as the other color rows):
    - Graph > Curve Line > Glow Color: color of the curve glow (Glow slider). Not set = follows the curve color. Group Reset puts it back.
    - Handles > Handle Effects > Glow Color: color of the handle glow (Handle Glow slider). Not set = follows the handle color. Group Reset puts it back.
    - Appearance > Preset Glow > Glow Color: color of the soft light behind the preset tiles (default white #ffffff). Preset Glow Reset puts it back.
  How: new keys neucurve_lineGlowColor, neucurve_hGlowColor ("" = auto) and neucurve_wgColor. nc-pro.js puts the two glow colors into window.__ncUG (lc, hc); nc-glow.js uses them for g.nc-uglow and the handle halo gradient instead of the curve/handle color. nc-extras.js whiteCss() builds the preset light from wgColor. The built-in always-on thin curve glow (g.nc-glow) still follows the curve color.
  Files: neucurve/settings.html, nc-settings.js, nc-pro-settings.js, nc-pro.js, nc-glow.js, nc-extras.js (cache-bust: settings nc-settings.js ?v=18, nc-pro-settings.js ?v=4; index nc-extras.js ?v=4, nc-glow.js ?v=6, nc-pro.js ?v=7). Tested in a headless browser (values reach the glow); not run inside After Effects.

new (Tools, Expression Code, Settings: six upgrades):
  What:
    - Tools > "Stagger Pro" (was "Stagger / Sequence Layers"): apply to Layers or to the selected Keyframes; order Top down / Bottom up / From center / Random (seed + "New" button); offset in frames or seconds; spacing curve Linear / Ease in / Ease out / Ease in-out; live mini timeline preview. Keyframe mode moves only the selected keys (value and temporal ease are kept; spatial tangents are not).
    - Tools > "Rename & Label" (was "Batch Rename Layers"): name pattern with tokens {name} {n} {n:02} {type} {comp} {date}, Find / Replace with Regex and Match case, Start at, live preview of the new names, optional label color per layer type (Labels only button). It replaces the old prefix / suffix / numbering fields: use "Prefix_{name}", "{name}_Suffix" or "Base_{n:02}" in the pattern.
    - Tools > "Project Cleaner & Sanitizer": new "Scan project" report above the old switches (old Run Cleanup is unchanged). Lists missing footage, unused footage (with size), empty comps and duplicates with a checkbox per item. "Remove N items" removes only what is ticked, in one Undo step; duplicates are merged with the "Merge duplicates" switch (consolidate) instead of being deleted. Missing footage that a comp still uses starts unticked.
    - Tools > "Pre-compose": new "Pre-comp Smart" block at the bottom: name pattern ({top} = top selected layer, {n}, {comp}), project folder (created if missing, empty = none), open the new comp afterwards. All selected layers go into one comp, trimmed to their span (same engine as "Together"). Unprecompose already existed as its own card.
    - Expression Code > "Controls Manager" (first card): lists the Expression Controls of the first selected layer (Slider, Checkbox, Color, Point, Angle, Dropdown, 3D point). Edit values, show / hide (effect on/off), lock in the panel (stored as mtx.ctlLock.*), delete (asks twice when an expression reads it), add a control, copy the controls to the other selected layers. The number badge counts expressions in the comp that contain effect("name"). The list refreshes with the Refresh button (After Effects does not tell the panel when the selection changes).
    - Settings > "Backup" (new last page): choose groups (Hotkeys, Curve, Color palettes, Background, Shortcutz, Style, Everything else), Export to / Import from a .json file (Node + CEP file dialogs), and automatic snapshots: one per 12 hours a few seconds after the panel opens, last 3 kept in Documents/MyMultitoolExtension/backups/, background media left out. Restore reloads the panel. The older "Settings profile" export in Data and updates still works.
  How: host.jsx got TOOLS_staggerPro, TOOLS_renamePreview, TOOLS_renamePro, TOOLS_cleanerScan, TOOLS_cleanerRun, TOOLS_precompSmart, NT_compInfo and CTL_list / CTL_set / CTL_toggle / CTL_add / CTL_remove / CTL_copy (all edits in one undo group, errors returned as JSON). js/mt-newtools.js watches #panel and upgrades the Tools / Expression Code tabs each time they are built (the old markup in js/main.js is untouched, the old handlers simply have no buttons left to click). js/mt-backup.js runs in both the panel (snapshots) and the Settings window (page); the window tells the panel to reload through MTSettingsBus ("backupreload").
  Files: jsx/host.jsx, js/mt-newtools.js, css/mt-newtools.css, js/mt-backup.js (new); html/index.html and html/settings.html (script / link tags, Backup nav + section).
  Tested in a headless browser with the host calls stubbed (cards render, calls carry the right options, backup page lists groups). The ExtendScript was only syntax-checked: not run inside After Effects.

fix (Tools: native checkboxes in the cleaner report, Expression Code: Controls Manager removed):
  What: the "Scan project" report (Project Cleaner & Sanitizer) showed the browser's native checkboxes. They are now custom boxes like the rest of the panel: rounded square, accent fill with a drawn tick, hover ring, press squish, keyboard focus ring, no animation with reduce motion. Follows the theme accent (--accent / --on-accent), so Glass and Material You both work.
  Also: the "Controls Manager" card in the Expression Code tab is gone (card, CSS and the CTL_* host functions). Expression Code is back to its original cards.
  Files: css/mt-newtools.css, js/mt-newtools.js, jsx/host.jsx, html/index.html (cache-bust mt-newtools.css / .js ?v=2). Rendered in a headless browser only; not run inside After Effects.

fix (Easy Layer: Copy Effects + effect chip under the dynamic island):
  What: new "Copy Effects" section in the Easy Layer tab, directly under Flip: "Copy from layer" (copies the selected effects, or every effect of the first selected layer), "Paste to layer", paste mode Add / Replace all, and a "Last:" line. Pasting is one undo step ("Copy Effects").
  Curves and Levels (and keyframes, expressions) are copied because the panel uses After Effects' own Edit > Copy / Paste commands, the same as Ctrl+C / Ctrl+V. The panel keeps only a small record per entry (comp, layer, effect names), up to 8 entries (localStorage mtx.fxStash).
  Chip under the island: when effects are selected in the timeline, a black capsule shows their names and a "Save" button (Ctrl+C does the same while the panel has focus). After saving it shows "N effects saved" + "Paste" for 7 s. The "fx" badge opens a tray of saved stacks (Paste each, Clear all).
  Limits: After Effects never sends Ctrl+C to a panel that is not focused and its clipboard cannot be read, so the chip appears from a light poll of the selection (host.jsx FX_peek, ~0.7 s, only while the panel is visible). Older tray entries are re-copied from their source layer, which needs that comp to be open; the newest entry can also paste from the clipboard in another comp. Off switch for the chip: localStorage mtx.fxChip = "0".
  Files: js/mt-fxcopy.js, css/mt-fxcopy.css (new); jsx/host.jsx (FX_peek, FX_copy, FX_paste); js/main.js (showTab: renders the section; ?v=50); html/index.html (script / link tags). Chip, tray and section were run in a headless browser with the host calls stubbed. The ExtendScript was only syntax-checked: not run inside After Effects.

fix (Copy Effects: Paste did nothing, effect checklist):
  What: Paste showed a success message but nothing appeared on the layer. Most likely After Effects ignored its own Paste command while the panel had the focus, and the old code never checked the result. Paste now REBUILDS the effects by script from the source layer (adds each effect, then copies its values, keyframes, ease and expressions), so no clipboard or focus is needed, and it counts what was really added. When nothing was added it reports an error instead of "Pasted".
  Curves cannot be rebuilt by script, so it still uses After Effects' Copy / Paste (needs its source comp open); if After Effects ignores that Paste the message says so. Levels and every other effect go through the script path.
  New: under "Paste mode" the Easy Layer section lists the copied effects with checkboxes (all ticked after a copy). Only ticked effects are pasted, also from the chip's Paste button and the tray. Replace all removes the old effects first and pastes only the ticked ones.
  Files: jsx/host.jsx (FX_paste, _fxCopyProps), js/mt-fxcopy.js, css/mt-fxcopy.css, html/index.html (?v=2). Checklist and the call arguments were tested in a headless browser with the host stubbed; the ExtendScript was only syntax-checked: not run inside After Effects.

fix (Copy Effects box in the Animation Presets tab):
  What: the "Copy Effects" box now also sits at the top of the Animation Presets tab (collapsed until opened). It is the same box as in Easy Layer and shares the same saved effects, paste mode and checklist, so copy in one tab and paste in the other. Every box has a header with a chevron to fold it; the open / closed state is remembered per tab (localStorage mtx.fxBox.<tab>). Easy Layer starts open, Animation Presets starts closed.
  Files: js/mt-fxcopy.js (header, fold), css/mt-fxcopy.css, js/main.js (showTab inserts the box on "presets"; ?v=51), html/index.html (?v=3). Fold / unfold tested in a headless browser; not run inside After Effects.

fix (Copy Effects box did not animate when entering a tab):
  What: the box was missing from the list of cards that get the tab entrance animation, so everything else animated in and the Copy Effects box just appeared. It is now in that list (MT_STAGGER_SEL in js/main.js, class .el-fx), so it follows the same Tab animation setting (Smooth / Glide / Pop / Fade / Cascade, speed, easing) in both Easy Layer and Animation Presets. The leave animation already covered the whole panel.
  Files: js/main.js (?v=52), html/index.html. The animation hook was checked in a headless browser; not run inside After Effects.

fix (Copy Effects: keyframes follow the playhead, chip stays useful, no white outline):
  1. Keyframes: Paste now works like After Effects' own paste. The earliest keyframe among the pasted effects lands on the playhead and the rest keep their spacing (layer start and time stretch are taken into account). Effects without keyframes are unchanged. The result says "Keyframes start at the playhead." when keys were moved. Curves still pastes through After Effects' own Paste.
  2. Chip under the island: it was only visible while effects were selected, so it was gone when you picked the target layer. Now there is a READY state: with only layers selected and something saved, the chip stays as "Paste <effects>" with a Paste button (uses the ticked effects) and an x to hide it (comes back after the next copy or after the selection is cleared). Ctrl+V in the panel pastes too. Flow: select effects > Save, select layers > Paste. The "fx" badge still opens the tray.
  3. White outline: removed the focus ring, the hover ring and the ring around the selected paste mode in the Copy Effects box and chip (css/mt-fxcopy.css). Pressed / selected is now shown by lift and fill only. Side effect: keyboard focus is no longer drawn on those buttons.
  Files: jsx/host.jsx (FX_peek counts selected layers, _fxMinKey, FX_paste offset), js/mt-fxcopy.js, css/mt-fxcopy.css, html/index.html (?v=4). Chip states and ring removal tested in a headless browser with the host stubbed; the playhead offset is only syntax-checked: not run inside After Effects.

fix (Color Palette: Material You colour wheel = Dot orbit still, Cookie bloom while changing):
  What: under Settings > Style > Material You the colour wheel in the Color Palette tab has a new face. Still: "Dot orbit" (6 rings of round dots round a neutral centre dot). While the colour is being changed it morphs into the "Cookie bloom": a continuous hue / saturation disc inside a 12-lobed scalloped edge (dots swell and fade out, the cookie grows in from 88%). It eases back into the dots 0.45 s after you let go; HEX typing, arrow keys, Reset and swatch clicks also bloom it for 0.65 s. Animations off (Settings) = instant switch, no easing.
  Also new: thicker brightness track with a tall primary handle, and a bigger picked-point marker (primary ring + halo). Drag behaviour, hit areas and the Glass style are unchanged.
  Files: js/main.js (ColorWheel: buildCookieDisc, morph / stepMorph / bump, new drawMaterial; ?v=53), css/material-theme.css (comment only), html/index.html. Tested with the real ColorWheel code in a headless browser (still, mid-drag, after release); not run inside After Effects.

fix (Color wheel: smooth release):
  What: letting go of the colour circle was abrupt. Now (Material You wheel): the picked-point ring "lifts" (18% bigger) while you drag and settles back with a small spring (about 0.4 s) when you release; the Cookie bloom relaxes back into the dots with a slow ease (hold 0.3 s, then about 0.45 s) instead of a quick snap; the dots stay opaque under the fading cookie, so the cross-fade no longer dips; the card's drag ring fades out (0.32 s) instead of vanishing. Animations off (Settings) = instant, no easing.
  Files: js/main.js (ColorWheel: tweens morphO / liftO, easeOutBack, drawMaterial; ?v=54), css/material-theme.css (.cw box-shadow transition). Checked frame by frame with the real ColorWheel code in a headless browser; not run inside After Effects.

fix (Copy Effects: the wide chip is replaced by a dot + an "Effects" tab in the island):
  Why: the chip under the island popped up every time an effect was selected, bounced, covered the panel and came back as "Paste" every time a layer was picked.
  What (design B of the storyboard): nothing sits under the island any more. While effects are selected a 7 px violet dot fades in (150 ms) inside the collapsed island; the capsule never changes size.
  A click on the island opens it with the existing open animation, straight on a new "Effects" tab: the effect names + "Save" (Ctrl+C still works). After Save the row crossfades (140 ms) to "N effects saved" + "Paste"
  (Ctrl+V still works). Select the destination layer, press Paste: the island closes and the dot goes. The tab closes by itself 420 ms after the pointer leaves the island (so you can pick a layer in the timeline); the dot stays until the Paste is done.
  The tab is part of the island's switch cycle only while the dot shows. Errors (nothing to paste, no layer) show in the hint line of the tab; a successful paste shows the normal toast.
  Removed with the chip: the x button, the "Paste" chip that came back on every layer pick, and the tray of the last 8 saved stacks (Paste from the island / Ctrl+V always uses the newest save; the Easy Layer / Animation Presets box is unchanged). The stash itself (mtx.fxStash, 8 entries) is still kept.
  Island switched off in Settings = no dot and no polling either (the Copy Effects box in the tabs still works). Off switch mtx.fxChip = "0" still stops the dot.
  Files: js/mt-island.js (v19: Effects tab, dot, fxHost / fxDot / fxChanged / fxClose, auto-close on pointer leave; ?v=17), css/mt-island.css (dot, extra switch row; ?v=15), js/mt-fxcopy.js (state machine + tab content; ?v=5), css/mt-fxcopy.css (tab styles, chip + tray styles removed; ?v=5), html/index.html.
  Tested in a headless browser with the host stubbed (dot, open on Effects, Save crossfade, pending dot after the effects are released, auto-close, Paste closes + dot off, capsule width unchanged); not run inside After Effects.

fix54 (Idle screen: widgets too big and cut off at the right edge after changing the After Effects workspace and coming back):
  Symptom: after switching the AE workspace (workflow) and back, the idle screen cards (e.g. Notes / To-Do) were bigger than the panel and ran off the right edge.
  Cause: js/mt-idle-adjust.js syncZoom(). A workspace switch squeezes the panel to a very small or very large width for a moment. When the width left the 0.4 - 2.4 zoom range the saved layout width (ref) was rewritten to follow it at once and settle() saved the pushed positions. Back at the normal width the cards were zoomed by a wrong factor (test: ref 408 -> 375, zoom 1.0 -> 1.088) and the bad ref stayed saved in mtx.wLayout.
  Fix: a short squeeze changes nothing. The ref now follows only when the panel stays out of range for 0.9 s (a real, lasting resize); the overlap check / save is skipped while the width is out of range, also on idle entry.
  Note: a layout that was ALREADY corrupted by this bug keeps its wrong ref. Fix it once with Adjust widgets > Reset layout (or Settings > Reset everything).
  Files: js/mt-idle-adjust.js (armRef, syncZoom, onResize; ?v=24), html/index.html. Reproduced and verified in a headless browser by squeezing the panel 408 -> 150 -> 408 px (original: zoom 1.088 and ref 375 afterwards; fixed: zoom 1 and ref 408); not run inside After Effects.

fix55 (Dynamic island: tab bar instead of the single switch button):
  Symptom: the open island changed tabs with one switch button (press, press, press ...). Going from Timer to Pin took several presses and it was not visible which tabs exist.
  Change: an open island now shows one row of tab icons above the content: Timer, Stopwatch, Clock, Pin, plus Effects (only while the violet dot shows) and Update (only while an update waits). One click goes straight to that tab. Only the active tab has a label, inside ONE white pill, so six tabs still fit the 288 px width. Wheel and Esc work as before; ArrowLeft / ArrowRight (not inside an input) step through the tabs.
  Motion (only transform + opacity, except the island height and the pill / label width, which already animated): open 0 - 580 ms as before (the small icon fades in 120 ms); the icon row drops 6 px and fades in 140 - 420 ms, 30 ms apart per icon; the active label opens 300 - 420 ms; the tab content fades in 260 - 520 ms. Tab switch: the white pill stretches over old + new tab and settles in 320 ms (Web Animations); old label fades, new label comes in 100 - 240 ms; old content leaves toward the old tab, new content comes from the new tab; the island height follows in 460 ms (class .is-sw, same curve as the open animation). Update icon grows in at the right end (scale 0.7 to 1, 180 ms); its slot is reserved, so nothing else moves, and the active pill never jumps by itself.
  Animations switch off (data-reduce-motion) = no motion at all: bar, pill, labels, content.
  Files: js/mt-island.js (v20: tab bar, pill, enterBar / placePill / startOut, arrow keys; ?v=18), css/mt-island.css (v5: .mi-tabbar, .mi-tb, .mi-pill, .mi-tl, view in / out / fade; the old .mi-swap rules are gone; ?v=16), html/index.html.
  Tested in a headless browser with the host stubbed (open frames at 100 / 200 / 300 / 450 / 700 ms, tab switch, pill geometry equals the active tab, ArrowLeft, Update tab, Esc); not run inside After Effects.

fix56 (Dynamic island tab bar: gap at the right, square focus ring on click):
  Symptom: with only Timer / Stopwatch / Clock / Pin the tab row ended before the right edge (the Update slot was reserved but empty); a square accent outline appeared around the tab after a click.
  Cause: js/mt-island.js reserved a fixed 28 px slot for Update at the right end. The outline was the tab's own :focus-visible rule (and the global button:focus-visible in css/glass-theme.css).
  Fix: the icon slots now share all the room the active label leaves (--sw, set by measure()), so the bar is always full. Update / Effects take a slot only while they exist; when one comes or goes the slots re-spread and the white pill follows (animated). Focus outline removed on .mi-tb (the white pill marks the active tab).
  Files: js/mt-island.js (measure, geom, enterBar, paint; ?v=19), css/mt-island.css (?v=17), html/index.html.

fix (Animator Text): bubble angka slider tidak pas + tombol Reset
  - Bubble nilai slider (.range-value-bubble, js/panel-refinements.js v11) muncul miring/jauh dari thumb saat --ui-scale bukan 100%. Penyebab: bubble position:fixed di <body> (di luar .app { zoom }), sedangkan CEF lama mengembalikan getBoundingClientRect() elemen di dalam .app sudah dibagi zoom. Fix: konversi rect zoom-proof (probe sekali per --ui-scale, metode sama dengan js/mt-tooltip.js) + posisi di tengah thumb (lebar track dikurangi lebar thumb).
  - Tab Animator Text: tombol "Reset" di samping "Import from layer" (js/main.js v55, css/style.css v15). Mengembalikan semua field ke default (Characters, Left to Right, 4 / 5 / 2 / 2, In, Overshoot, Position Y 30 + Opacity aktif) dan mengosongkan pilihan preset. Preset tersimpan tidak dihapus.

fix (Keyframe Timing, tab baru): atur keyframe terpilih (Auto / Start / End / Stretch / Playhead)
  - Tab baru "Keyframe Timing" (ikon dua belah ketupat + panah, setelah Animator Text). Memindah atau meregangkan keyframe yang dipilih di timeline AE.
    Auto = keyframe pertama ke playhead (panjang tetap); Start = keyframe pertama ke waktu Start; End = keyframe terakhir ke waktu End;
    Stretch = range jadi Start..End dan keyframe di antaranya diskalakan proporsional (ada pembacaan persen). Tombol pin di samping Start / End
    mengambil waktu playhead. Mini timeline menampilkan hasilnya (belah ketupat putus-putus = posisi sekarang) dan live: seleksi + playhead dibaca tiap 500 ms
    selama tab terbuka. Jika tidak ada keyframe terpilih, dipakai semua keyframe dari properti yang dipilih. Waktu ditulis M:SS:FF (angka polos = frame, seperti AE);
    panah atas/bawah = 1 frame, Shift = 1 detik. Reset = kembali ke Auto + range seleksi. Read selection = baca ulang seleksi.
  - Host (jsx/host.jsx): KT_state, KT_playhead, KT_apply. Keyframe tidak bisa dipindah langsung di ExtendScript, jadi tiap keyframe ditangkap (nilai, interpolasi,
    ease, tangent spasial, continuous/auto-bezier, roving), dihapus lalu ditambah lagi di waktu baru (dibulatkan ke frame), keyframe dipilih lagi supaya Apply bisa diulang.
    Satu undo group "Keyframe Timing". Layer terkunci dilewati; kalau satu properti gagal, keyframe aslinya dikembalikan. Range baru tidak boleh mulai sebelum 0:00:00.
  - Tampilan: Glass = sumur gelap inset + handle aksen + playhead cyan. Material You (css/mt-keyframes.css, dimuat setelah material-theme.css) = permukaan tonal,
    range primary container dengan handle ramping, playhead dan tombol pin warna tertiary, segmented button M3 (outline + centang), field filled, tombol Apply filled primary.
    Semua warna dari token --md-*, jadi Theme color, Light/Dark, dan Background color ikut.
  - Files: jsx/host.jsx, js/main.js (?v=58), css/mt-keyframes.css (baru, ?v=2), html/index.html.

fixKT-layer (tab Keyframe Timing: klik layer ikut menyesuaikan keyframe)
  - Masalah: memilih layer saja (tanpa keyframe / properti terpilih) tidak terbaca. KT_state mengembalikan count 0, range null, tombol "Apply to keyframes" mati.
  - Penyebab: _ktCollect (jsx/host.jsx) hanya membaca comp.selectedProperties, tanpa fallback ke layer.
  - Perbaikan: _ktCollect punya pass ketiga. Jika tidak ada keyframe / properti terpilih, dipakai semua keyframe dari semua properti layer terpilih (comp.selectedLayers,
    mode "all"). Prioritas tetap: keyframe terpilih > properti terpilih > layer terpilih. Layer terkunci tetap dilewati di KT_apply.
  - Files: jsx/host.jsx (hanya _ktCollect). js/main.js dan html tidak berubah.

fixKT-apply (tab Keyframe Timing: Apply tidak memindah keyframe)
  - Masalah: Apply tidak terlihat memindah keyframe (terutama setelah memilih layer).
  - Penyebab: (1) Apply melaporkan "Moved N" walau waktu baru sama dengan waktu lama (playhead sudah di keyframe pertama / Start sama), jadi tampak tidak berpindah;
    (2) hasil tidak diverifikasi setelah keyframe ditambah ulang; (3) mode layer dari fixKT-layer ikut memindai properti Marker, yang tidak bisa dibangun ulang
    dengan setValueAtKey, sehingga marker bisa hilang.
  - Perbaikan (jsx/host.jsx saja): KT_apply memberi pesan jelas "Nothing to move" jika range baru sama dengan range lama (selisih < setengah frame);
    tiap properti diverifikasi setelah dipindah (waktu tiap keyframe dicek), kalau gagal hanya keyframe yang baru ditambah dihapus lalu yang asli dikembalikan
    dan properti dihitung "skipped"; _ktScan melewati properti Marker (ADBE Marker) sehingga marker tidak pernah disentuh.
  - Files: jsx/host.jsx (_ktScan, KT_apply). js/main.js dan html tidak berubah.

fixKT-layerinout (tab Keyframe Timing: Start / End / Stretch mengikuti layer, seleksi tidak berubah setelah Apply)
  - Permintaan: Start memindah keyframe pertama ke In layer, End memindah keyframe terakhir ke Out layer, Stretch meregangkan keyframe ke durasi layer (In..Out).
    Setelah Apply, effect / properti yang dipilih tadi harus tetap terpilih (sebelumnya jumlahnya berkurang jadi satu).
  - Penyebab seleksi: memindah keyframe = removeKey + addKey, dan itu mengubah seleksi layer / properti. Keyframe juga selalu dipilih ulang walau tadinya tidak terpilih
    (mode effect / layer), sehingga seleksi effect berubah jadi seleksi keyframe.
  - Perbaikan jsx/host.jsx: KT_state mengirim layerIn, layerOut (frame terakhir layer = outPoint dikurangi 1 frame, karena outPoint adalah akhir frame terakhir dan
    bisa jatuh di luar durasi comp) dan layers (jumlah layer). KT_apply mengelompokkan keyframe per layer: Start = In layer, End = frame terakhir layer,
    Stretch = In..frame terakhir layer, tiap layer memakai In / Out sendiri. cfg.start / cfg.end tidak dipakai lagi. Layer yang sudah pas dilewati; Stretch dengan
    satu waktu keyframe dilewati dengan pesan. Seleksi layer + properti dicatat sebelum Apply dan dikembalikan persis sesudahnya (yang tidak ada di seleksi awal
    dilepas), dan tiap keyframe mendapat kembali status terpilih / tidak terpilih aslinya.
  - Perbaikan js/main.js (?v=59): field Start / End terkunci di semua mode (Auto = playhead, lainnya = In / Out layer), tombol pin playhead nonaktif, catatan mode diperbarui,
    preview memakai layer pertama jika beberapa layer dipilih.
  - Files: jsx/host.jsx (KT_state, KT_apply, _ktCapture, helper seleksi), js/main.js (KeyframeTiming), html/index.html (?v=59).

fixKT-unstretch (tab Keyframe Timing: setelah Stretch, Start / End bisa mengembalikan panjang awal)
  - Masalah: setelah Stretch keyframe sudah pas di In dan Out layer, jadi Start / End hanya menjawab "Nothing to move: the keyframes are already at the layer In / Out."
    dan tidak ada jalan kembali ke panjang awal selain Undo.
  - Perbaikan: KT_apply menyimpan panjang keyframe sebelum Stretch ($.global.__ktStretch, per comp + layer, bersama jumlah keyframe dan range hasil Stretch).
    Selama keyframe masih persis di range hasil Stretch, Start memindah keyframe pertama ke In layer dan End memindah keyframe terakhir ke frame terakhir layer
    dengan panjang ASLI (keyframe di antaranya diskalakan balik). Setelah dikembalikan, catatan itu dihapus. Jika keyframe sudah diubah (jumlah atau range tidak
    cocok), Start / End kembali ke perilaku biasa. KT_state mengirim origDur supaya preview, catatan, dan readout di panel ikut menunjukkan hasilnya.
    Catatan tersimpan selama After Effects terbuka; Undo (Ctrl+Z) tetap bisa dipakai.
  - Files: jsx/host.jsx (_ktStretchEntry, KT_state, KT_apply), js/main.js (KeyframeTiming, ?v=60), html/index.html (?v=60).

fixKT-tools (Keyframe Timing pindah ke tab Tools, preview keyframe dihapus)
  - Permintaan: hapus preview keyframe (mini timeline) dan pindahkan fitur Keyframe Timing ke tab Tools.
  - Perubahan js/main.js (?v=61): tab "keyframes" dihapus dari TABS dan dari renderTab. KeyframeTiming.render() sekarang mengembalikan satu .ta-section
    ("Keyframe Timing") yang ditambahkan di akhir UtilityTools.render(), jadi menjadi satu card di tab Tools (bisa dibuka/tutup, diberi warna aksen, dan
    dipindah ke dynamic island seperti box Tools lainnya). Mini timeline (ruler, track, legenda, belah ketupat) dan fungsi view() dibuang; field Start / End,
    catatan mode, readout, Apply, Reset, Read selection tetap. Isi section dibungkus <div class="kt"> supaya CSS tidak hilang saat card dibuat.
    Elemen dicari sekali saat render (radios), karena card / island memindahkan elemen. Polling KT_state per instance: berhenti setelah box hilang dari layar
    beberapa tick (sebelumnya berhenti jika tab bukan "keyframes"), box di island tetap hidup.
  - Perubahan html/index.html: tombol tab Keyframe Timing dihapus; main.js ?v=61, mt-keyframes.css ?v=3.
  - Perubahan css/mt-keyframes.css: 37 aturan preview dibuang (.kt-tl, .kt-ruler, .kt-track, .kt-span, .kt-key, .kt-ph, .kt-legend, .kt-lg*); .kt jadi flex column
    dengan gap (mengganti tata letak .ta-section).
  - jsx/host.jsx tidak berubah. Tab tersimpan atau urutan tab yang masih memuat "keyframes" diabaikan otomatis.
  - Files: js/main.js, html/index.html, css/mt-keyframes.css, README.txt.

fixIsland-presets (guide line morph, band transparan, preset ke island, rapikan tab Presets dan Shortcutz)
  - Permintaan: (1) animasi guide line saat ganti mode Bezier <-> Custom diperbaiki; (2) bagian atas tab NeuCurve dibuat transparan supaya dynamic island tidak tersamarkan;
    (3) preset bisa ditarik ke dynamic island dengan layout rapi; (4) Copy Effects dihapus dari tab Animation Presets, teks dipersingkat, layout dirapikan;
    (5) kalimat di tab Shortcutz dipersingkat.
  - Guide line: sebelumnya garis guide disembunyikan selama morph lalu muncul lagi terlambat (setelah handle sudah sampai). Sekarang neucurve/nc-morph.js (v25)
    menggambar garis proxy (g.nc-mlines, di bawah handle) yang bergerak dari garis lama ke garis baru dengan easing yang sama dengan kurva dan handle. Garis yang hanya ada
    di satu mode tumbuh dari / menyusut ke titik jangkarnya. Garis asli tetap tersembunyi sampai morph selesai, lalu tampil di posisi yang sama tanpa fade (tanpa kedip).
    neucurve/nc-morph.css: transition garis dimatikan, aturan sembunyi pakai !important (juga menang atas setting opacity Handle lines), gaya proxy mengikuti setting Handle lines
    (off / dashed / opacity); neucurve/nc-extras.js: lebar garis ikut ke proxy.
  - Band atas NeuCurve: css/mt-curve-top.css (v3) tidak lagi melukis band solid, jadi transparan. js/mt-curve-top.js tidak dimuat lagi (file dibiarkan).
  - Preset ke island: baris preset (js/main.js, Presets.render) bisa di-drag (draggable + dragstart, tipe "text/mt-preset"). js/mt-island.js (v21) mengenali tipe itu,
    membuka tampilan Pin, dan memanggil MTIslandPresets.add. File baru js/mt-island-presets.js + css/mt-island-presets.css: grid "Presets" 2 kolom (chip 36 px, nama satu baris
    dengan ellipsis, x saat hover, animasi masuk / pop / keluar seperti tile tool) di antara tile tool dan box. Klik chip = PRE_apply ke layer terpilih. Disimpan di
    localStorage "mtx.islandPresets". Baris di daftar preset tidak berubah.
  - Tab Animation Presets: box Copy Effects dihapus dari tab ini (tetap ada di Easy Layer dan tab Effects di island). Hint dan catatan dipersingkat jadi satu baris bantuan,
    tombol "Select Preset Folder" jadi "Select Folder", toolbar dirapikan (css/mt-presets-tidy.css: dua baris rata).
  - Tab Shortcutz: catatan My Shortcuts, teks kosong, tombol Restore, dan keterangan tiga section dipersingkat.
  - Files: neucurve/nc-morph.js, neucurve/nc-morph.css, neucurve/nc-extras.js, neucurve/index.html, css/mt-curve-top.css, css/mt-presets-tidy.css (baru),
    css/mt-island-presets.css (baru), js/mt-island-presets.js (baru), js/mt-island.js, js/main.js (?v=62), html/index.html, README.txt.

fixSelect-zoom (dropdown salah posisi di tab Text Animation, band atas NeuCurve kembali solid)
  - Masalah dropdown: menu <select> (js/mt-select.js) hidup di <body>, di luar ".app { zoom: var(--ui-scale) }". CEF lama (AE 2019/2021) mengembalikan
    getBoundingClientRect() sudah dibagi zoom, jadi dengan UI scale selain 100% menu muncul lebih bawah dan lebih lebar dari field (Text Animation > Direction),
    menutupi slider dan terpotong di bawah.
  - Perbaikan: js/mt-select.js (?v=2) mengubah rect field ke piksel layar nyata (uji rect.width vs offsetWidth, sama dengan ColorWheel di js/main.js), memberi menu
    zoom yang sama dengan panel (teks menu sama besar), dan menghitung semua ukuran dalam px nyata lalu dibagi zoom. Pada 100% tidak ada perubahan.
  - Band atas NeuCurve: css/mt-curve-top.css (v4) dan js/mt-curve-top.js dikembalikan: band solid berwarna backdrop NeuCurve sendiri, bukan transparan.
  - Files: js/mt-select.js, css/mt-curve-top.css, html/index.html, html/settings.html, neucurve/index.html, README.txt.

fixCursor-A (cursor tangan berubah jadi panah: watchdog tooltip tidak lagi hit-test tiap 120 ms)
  - Masalah: cursor pointer (tangan) di atas tombol / tab tiba-tiba jadi panah, di semua tab.
  - Dugaan penyebab: js/mt-tooltip.js menjalankan elementFromPoint tiap 120 ms walau mouse diam; di CEF itu bisa membuat host menghitung ulang cursor.
  - Perbaikan (mt-tooltip.js v8, ?v=8): watchdog (interval 250 ms) hanya mengecek jika mouse bergerak sejak cek terakhir atau elemen terakhir di bawah mouse
    sudah lepas dari dokumen (panel re-render). Mouse diam di panel yang tidak berubah = tidak ada hit test. Perilaku tooltip lain tidak berubah.
  - Files: js/mt-tooltip.js, html/index.html, neucurve/index.html, README.txt.

fixCursor-B (pointer berkedip tangan <-> panah saat diam di atas tab / tombol: orb ambient tidak lagi menyala saat pointer masih di panel)
  - Masalah: setelah fixCursor-A pointer masih berkedip. Penyebab: js/mt-away.js mengakhiri status "moving" 1,5 detik setelah input terakhir, jadi orb ambient
    (blink + drift) jalan lagi saat pointer masih diam di atas tab. Sidebar punya backdrop-filter blur di depan orb, jadi blur dihitung ulang tiap frame dan
    CEF mereset cursor (tangan -> panah).
  - Perbaikan (mt-away.js v4, ?v=4): status "moving" tetap aktif selama pointer ada di dalam panel, baru berakhir saat pointer keluar panel / panel tersembunyi.
    Orb (blink dan drift) berhenti selama pointer di panel dan lanjut saat pointer di luar. Tidak ada animasi lain yang diubah.
  - Files: js/mt-away.js, html/index.html, README.txt.

fixCursor-C (pointer berkedip: registerKeyEventsInterest dipanggil tiap hover dan tiap 5 detik)
  - Masalah: pointer tetap berkedip tangan <-> panah setelah fixCursor-A dan B.
  - Penyebab: js/mt-hotkeys.js dan neucurve/nc-pro.js memasang listener "mouseenter" dengan CAPTURE di window, sehingga event datang untuk SETIAP elemen yang dimasuki
    pointer dan tiap kali memanggil registerKeyEventsInterest (panggilan ke host AE). Ditambah panggilan paksa tiap 5 detik saat pointer diam di panel.
    Panggilan host membuat AE menghitung ulang cursor.
  - Perbaikan: mouseenter hanya diproses saat target = document / window (pointer masuk panel); kirim ulang berkala hanya saat pointer di luar panel
    (mt-hotkeys: window.__mtMoving false; nc-pro: window.__ncAway true). Daftar yang tidak berubah tetap tidak dikirim ulang.
  - Files: js/mt-hotkeys.js (?v=4), neucurve/nc-pro.js (?v=8), html/index.html, neucurve/index.html, README.txt.

fixCursor-D (pointer berubah jadi panah 0,3 detik setelah berhenti di atas tombol, saat tooltip muncul)
  - Clue dari owner: panah muncul sekitar 0,3 detik setelah mouse diam, di dalam tab, bersamaan dengan tooltip, dan kembali normal saat mouse digerakkan.
  - Penyebab: js/mt-tooltip.js calibrate() menjalankan ~40 elementFromPoint (gallop + bisect 4 arah) di SETIAP kemunculan tooltip bila UI scale bukan 100%,
    dan tooltip punya backdrop-filter blur yang muncul di bawah pointer. Keduanya membuat AE mereset cursor ke panah.
  - Perbaikan: calibrate() hanya sekali per nilai --ui-scale (maks 3 percobaan kalau hasilnya ambigu), css/mt-tooltip.css tanpa backdrop-filter
    (isi sedikit lebih pekat, 0.94). Tooltip tetap sama (nama, pop, posisi).
  - Files: js/mt-tooltip.js (?v=9), css/mt-tooltip.css (?v=4), html/index.html, neucurve/index.html, README.txt.

fixCursor-E (tooltip dibuat ulang: pointer tidak lagi berubah jadi panah saat tooltip muncul)
  - Permintaan owner: curiga tooltip jadi penyebab cursor bug (panah muncul ~0,3 detik setelah mouse diam, bersamaan dengan tooltip), minta tooltip dibuat ulang.
  - js/mt-tooltip.js ditulis ulang (v10, ?v=10), 277 baris. Cara kerja dari luar sama (nama saja, title dipinjam lalu dikembalikan, fallback aria-label, delay 0,3 detik,
    swap instan antar tombol, tanpa tooltip di sidebar dan pane Curve, __mtTitle / data-mt-title tetap ada untuk nc-pro.js, nc-flow.js, nc-quick.js).
    Yang dibuang: semua elementFromPoint (calibrate / reach / over / pointerOn), watchdog interval, aliveTimer, loop requestAnimationFrame saat tooltip tampil, MutationObserver.
    Elemen tooltip dibuat sekali saat start-up (tidak ada insert DOM saat tampil), zoom .app diukur sekali saat start-up.
    Posisi lewat transform (JS), muncul dengan fade opacity saja.
  - css/mt-tooltip.css (?v=5): tanpa animasi scale / overshoot, tanpa will-change, tanpa backdrop-filter; css/mt-nav.css (?v=2): aturan transform .is-left dibuang (panah tetap).
  - Perilaku lain: tooltip hilang saat mouse keluar, klik, tombol keyboard, wheel, blur; muncul lagi setelah mouse bergerak lalu diam.
  - Files: js/mt-tooltip.js, css/mt-tooltip.css, css/mt-nav.css, html/index.html, neucurve/index.html, README.txt.

fixTooltip-toggle (Settings > Show tooltips)
  - Permintaan owner: opsi untuk mematikan tooltip di pengaturan Multi Tool (untuk menguji / menghindari cursor yang berkedip).
  - html/index.html: field baru "Tooltips" > "Show tooltips" (#tooltip-enabled) di bawah Dynamic island; html/settings.html: grup "Tooltips" dengan toggle yang sama
    (jendela Settings menirunya lewat id, tanpa kode tambahan). Kunci localStorage mtx.tooltipOn ("0" = mati, tidak ada = hidup).
  - js/mt-tooltip.js (?v=11): enabled() dibaca tiap hover; saat mati tidak ada tooltip dan tidak ada timer, title tetap dipinjam selama pointer di atas elemen supaya
    tooltip bawaan browser tidak muncul. Mematikan saat tooltip tampil menyembunyikannya seketika. Settings > Reset everything menyalakan lagi.
    Pane Curve (NeuCurve) membaca kunci yang sama.
  - js/mt-backup.js (?v=2): mtx.tooltipOn ikut kelompok "Style, theme, layout and animation".
  - Files: js/mt-tooltip.js, js/mt-backup.js, html/index.html, html/settings.html, neucurve/index.html, README.txt.

fixRemove-Shortcutz (tab Shortcutz dihapus total, termasuk datanya)
  - Permintaan owner: bersihkan data tab Shortcutz tanpa sisa, pastikan Multi Tool tetap normal. Tab ini nanti diganti fitur editing baru (belum dibuat).
  - Yang dihapus:
    * html/index.html: tombol tab Shortcutz di sidebar. js/main.js: entri TABS "shortcutz", seluruh modul Shortcutz (TileCustom, ShortcutzMenu, Shortcutz: tile bawaan,
      My Shortcuts, modal Add Custom Shortcut, drag reorder, menu klik kanan), cabang render, ekspor MTCore.Shortcutz, ikon ICON_PIN_SVG / ICON_PUSHPIN_SVG.
    * Tombol pin "Pin to Shortcutz" di tab Animation Presets dan Expression Code (beserta handler-nya).
    * js/mt-hotkeys.js: perintah "Shortcutz" dan "My Shortcuts" di Command Palette / Keyboard shortcuts (tab lain, Easy Layer, Anchor & Align, Tools tetap).
    * js/mt-tools-layout.js: Shortcutz keluar dari COMPACT_TABS (Compact layout kini untuk Tools dan Quick Comp Edit). html/settings.html: teks bantuan disesuaikan.
    * jsx/host.jsx: semua SHTZ_* dan helper _shtz* dihapus KECUALI SHTZ_randomize (dipakai tombol Randomize di tab Tools, tetap jalan).
    * css/*: semua aturan .shortcut-*, .shortcutz-*, .saber-wrap--tile, .ctx-menu--shortcutz; selector bersama dirapikan (.preset-item, .expr-item, .tool, dst tetap).
  - Pembersihan data (otomatis tiap panel dibuka, js/main.js DOMContentLoaded + js/mt-hotkeys.js):
    * localStorage mtx.shortcutz.items dan mtx.shortcutz.tileCustom (semua kunci mtx.shortcutz*), entri "shortcutz" di mtx.tabOrder.
    * Hotkey yang terikat ke perintah Shortcutz ("sc:...") di mt.hotkeys, dan riwayat Command Palette (mt.hotkeys.recent).
    * File gambar ikon / background tile (tile-icon-*, tile-bg-*) di Documents/MyMultitoolExtension/Backgrounds.
    * Cermin settings-backup.json ikut bersih karena penghapusan localStorage ditulis ulang oleh mt-persist.js. Restore dari file Backup lama yang masih membawa kunci
      Shortcutz tidak menghidupkannya lagi (dibersihkan saat panel dimuat ulang).
  - js/mt-backup.js: kelompok "Shortcutz cards and tool images" diganti "Tool images" (hanya mtx.toolImg.*).
  - Tidak dihapus (di luar jangkauan panel): snapshot Backup otomatis lama di Documents/MyMultitoolExtension/backups/ masih memuat data Shortcutz lama sampai bergulir (disimpan 3 terakhir).
  - Cache-buster ?v= dinaikkan 1 untuk semua css/js yang berubah (index.html, settings.html).
  - Uji (Chromium headless, tanpa After Effects): 9 tab terbuka tanpa error baru, Command Palette terbuka, tab Tools > Randomize masih ada, tidak ada tombol pin tersisa,
    data Shortcutz palsu yang disuntik ke localStorage hilang setelah reload.
  - Files: html/index.html, html/settings.html, js/main.js, js/mt-hotkeys.js, js/mt-backup.js, js/mt-tools-layout.js, js/mt-smooth.js, js/panel-refinements.js, jsx/host.jsx,
    css/style.css, css/glass-theme.css, css/material-theme.css, css/fluid-polish.css, css/hover-polish.css, css/hover-stable.css, css/mt-motion-fix.css, css/mt-tidy.css,
    css/premium-ornaments.css, README.txt.

Color Palette redesign (Multi_Tool_15 -> next)
  What: swatch click opens an animated menu (Shape Fill / Text Fill / Shape Stroke / Text Stroke); new tab layout (hero strip for the active color,
        sliding Curated/Saved/From image control, 8 palette strips where the hovered color widens); the color wheel is a floating round button
        that opens a popover. Drag the button anywhere right of the sidebar; position saved in mtx.cpWheelPos (no Settings options). The popover
        opens toward the free space and sits above the sidebar (z-index 45).
  Files: js/main.js (ColorPalette, CPWheel, menu), css/mt-palette-ui.css (new), jsx/host.jsx (COLOR_applyTarget), html/index.html (link).
  Note:  a swatch click no longer recolors the selected Fill effect / Solid / color property by itself; the menu decides the target.
         The wheel's own live Fill update is unchanged.
  Color Palette tabs: Curated / Saved / Image / Labels all use the same palette strips (rows of 6, Labels rows of 4). Layer Label Colors moved into the Labels tab.

Shape tab (new)
  What: tab "Shape" with 103 shapes in 7 groups (Basic 24, Mograph 17, Typography 15, AMV 15, Device 14, UI 11, Frames 7). Insert as Layer / Mask / Matte,
        Style Fill / Stroke / Both, Size, Stroke, double-click a tile to add. Every device/UI part is its own group (Body, Screen, Island...).
        Modifiers: Animate in (Pop / Draw / Fade + Duration), Repeater (Grid / Radial / Line), Round corners, Fit to text layer, Pulse on markers.
  Files: js/mt-shape-data.js (the 103 shapes), js/mt-shape.js (tab UI), css/mt-shape.css, jsx/host.jsx (SHAPE_insert), html/index.html, js/main.js (TABS "shape"),
         js/mt-backup.js (key mtx.shapeState).
  Note:  one undo step per insert. Fit and Repeater cannot be combined. Mask mode ignores Modifiers. Not yet run inside After Effects: test SHAPE_insert there first.

Shape tab: floating button
  The options under the shape list (Modifiers, preview, Style, Insert as, Size, Stroke, Add button) now live in a popover
  opened by a round floating button. Nothing needs scrolling. Drag the button anywhere; it avoids the side navigation.
  Click outside or press Escape to close. The position is saved in mtx.shapeFabPos (included in the backup).

fixCursor-F (cursor tangan berubah jadi panah, bertahan beberapa detik, di semua tab)
  - Masalah: cursor berganti hand <-> panah saat mouse digerakkan di sidebar dan semua tab. Hover tetap menyala, tapi cursor panah bertahan sampai pointer pindah elemen.
  - Penyebab (dugaan kuat, dari kode; belum diuji di After Effects): ResPin.init() (js/main.js) memanggil QCE_autoRes ke AE lewat evalScript tiap 900 ms di SEMUA tab,
    walau tidak ada resolusi yang di-pin. Tiap evalScript membuat AE mereset cursor; Blink tidak mengirim ulang karena cursor menurutnya tidak berubah.
    Perbaikan A-E sebelumnya tidak menyentuh polling ini. KeyframeTiming juga polling 500 ms ke host selama boxnya tampil.
  - Perbaikan: ResPin.tick() tidak memanggil host selama pointer di dalam panel (window.__mtMoving); satu tick langsung saat pointer keluar (event mt-motion-state).
    KeyframeTiming: saat pointer di panel, host hanya ditanya maks tiap 3 detik (saat drag di box tetap penuh).
  - Catatan: komp baru dibuat dari UI AE (pointer di luar panel), jadi fitur resolusi tersimpan tetap jalan.
  - Files: js/main.js, html/index.html (main.js ?v=80), README.txt.

fixCursor-G (alat uji "Cursor test" dihapus)
  - Alat uji sementara js/mt-cursor-diag.js (tombol "Cursor test" kiri-bawah) sudah dihapus beserta tag <script>-nya di html/index.html.
  - Owner melaporkan cursor sudah normal; yang tetap berlaku adalah fixCursor-F (ResPin / KeyframeTiming tidak memanggil host berlebihan saat pointer di panel).
  - Files: html/index.html, README.txt (js/mt-cursor-diag.js dihapus).

fixCursor-H (penyebab cursor berganti DIKONFIRMASI: panggilan ke After Effects)
  - Hasil uji owner: saklar "Stop all calls to After Effects" di alat uji menghentikan cursor berganti. Jadi penyebabnya adalah panggilan host (evalScript) yang berulang; tiap panggilan
    membuat AE mereset cursor (hand -> panah, bertahan sampai pointer pindah elemen).
  - Polling yang tersisa dan ikut diperbaiki: (1) js/mt-fxcopy.js FX_peek tiap 0,7 detik selama Dynamic Island + chip Copy Effects aktif (di SEMUA tab; ini sumber utama);
    (2) Quick Comp Edit refresh tiap 0,7 detik (js/main.js); (3) KeyframeTiming (sebelumnya fixCursor-F hanya memperlambat ke 3 detik, sekarang berhenti total saat pointer di panel,
    kecuali saat drag).
  - Aturan sama untuk semuanya: tidak ada panggilan host selama pointer di dalam panel (window.__mtMoving dari js/mt-away.js); polling lanjut saat pointer keluar panel.
    FX_peek langsung jalan sekali saat pointer keluar (event mt-motion-state).
  - Catatan: titik ungu Copy Effects dan field Quick Comp Edit / Keyframe Timing tidak ter-update selama pointer berada di panel; ter-update lagi begitu pointer keluar.
  - Files: js/mt-fxcopy.js (?v=6), js/main.js (?v=81), html/index.html, README.txt.

toast-island (toast digabung ke Dynamic Island)
  - Toast tidak lagi berupa pil terpisah di bawah panel. Pesan muncul DI DALAM Dynamic Island: kapsul melebar (lebar, tinggi, radius morph satu kurva dengan panel island) sesuai isi pesan,
    ikon centang (sukses, garisnya menggambar sendiri) atau "!" (error, kapsul bergetar sedikit + cincin merah tipis), lalu mengecil kembali ke jam / timer / stopwatch.
  - Pesan baru saat pesan lama masih tampil: teks diganti di tempat, timer diulang. Pesan panjang membungkus sampai 4 baris (lebar maks = lebar panel - 16 px).
  - Island sedang terbuka: pesan sama tampil sebagai strip di bawah panel island (island tumbuh setinggi strip). Pointer di atas island menahan pesan; hilang 0,9 detik setelah pointer pergi.
  - Island dimatikan (Settings > Dynamic island) atau belum termuat: main.js memakai pil #toast lama (fallback). Settings > Toast > Position hanya berlaku untuk fallback itu (teks Settings diperbarui).
    Settings > Toast > Time on screen tetap dipakai island. Mode idle: island tersembunyi, jadi toast juga tidak tampil (sama seperti sebelumnya).
  - #toast tetap ada hanya sebagai live region screen reader (teks diisi, tidak ditampilkan saat island memegang pesan).
  - Pemanggil yang menyentuh #toast langsung sekarang lewat window.__MT.toast: js/mt-updater.js (say, 3,2 detik) dan js/mt-idle-focus.js (toast, 3,2 detik). js/mt-smooth.js failed() ikut membaca
    status error island (.mt-island.is-toast.is-err).
  - API baru: MTIsland.toast(message, isError, ms) -> true bila island mengambil pesan. main.js toast(message, isError, ms) menerima ms opsional.
  - Tidak tercakup: toast di dalam iframe NeuCurve (neucurve/nc-pro.js, nc-light.js) dan jendela Settings terpisah; keduanya dokumen lain dan masih memakai toast sendiri.
  - Belum diuji di After Effects / Chromium (tidak ada browser di lingkungan pembuatan); syntax JS diperiksa dengan node --check.
  - Files: js/mt-island.js (v22), css/mt-island.css (blok v22 di akhir), js/main.js (?v=82), js/mt-updater.js (?v=18), js/mt-idle-focus.js (?v=19), js/mt-smooth.js (?v=4),
    html/index.html, html/settings.html, README.txt.

toast-island-b (ikon toast: cincin putih + tanda "!" hilang)
  - Gejala: ikon toast punya cincin putih di sekeliling lingkaran, dan "!" / centang tidak terlihat jelas.
  - Penyebab: css/style.css baris 123 punya aturan global  svg { width: 1.15rem; height: 1.15rem; fill: none; stroke: currentColor; stroke-width: 1.75 }.
    Lingkaran ikon tidak punya stroke sendiri, jadi mewarisi stroke putih dari aturan itu. Gambar centang memakai pathLength + dasharray 1, yang membuat garisnya gampang tidak tampil.
  - Perbaikan: circle diberi stroke="none"; .mi-tic svg mengunci width / height / fill / stroke; animasi gambar centang pakai panjang dash tetap (10 untuk centang, 4,3 untuk "!") lewat --mi-len, tanpa pathLength.
  - Files: js/mt-island.js (?v=22), css/mt-island.css (?v=20), html/index.html, README.txt.

settings-idle-calls (kursor berkedip di jendela Pengaturan Multi Tool dan NeuCurve)
  - Gejala: saat jendela Pengaturan Multi Tool atau Pengaturan NeuCurve terbuka, kursor mouse berkedip (tangan <-> panah).
  - Penyebab: kursor ada di luar panel, jadi gate "pointer di dalam panel" (__mtMoving) tidak aktif dan semua polling ke After Effects tetap jalan:
    FX_peek (js/mt-fxcopy.js), QCE_autoRes dan refresh Quick Comp Edit (js/main.js), tick box di island (js/main.js), registerKeyEventsInterest tiap 5 detik (js/mt-hotkeys.js),
    NC_liveStatus (neucurve/nc-live.js) dan polling playhead NeuCurve tiap 1 detik (neucurve/assets/index.js). Tiap evalScript membuat After Effects mereset kursor.
  - Perbaikan: js/mt-settings-open.js (baru) - jendela Pengaturan menulis detak di localStorage "mtbus.settingsAlive" tiap 1 detik selama terbuka dan terlihat, lalu menghapusnya saat ditutup
    (awalan mtbus. tidak di-mirror ke disk oleh mt-persist.js). Panel memanggil window.__mtSettingsOpen() dan semua polling di atas diam selama jendela terbuka.
    Panggilan dari aksi nyata (tombol, perubahan pengaturan) tidak memakai gate ini, jadi tetap jalan. Detak mati sendiri setelah 3,5 detik bila jendela crash.
  - Files: js/mt-settings-open.js (baru, ?v=1), js/main.js, js/mt-fxcopy.js, js/mt-hotkeys.js, neucurve/nc-live.js, neucurve/assets/index.js,
    html/index.html, html/settings.html, neucurve/index.html, neucurve/settings.html.

settings-bus-lite (kursor masih berkedip di jendela Pengaturan setelah polling AE dihentikan)
  - Gejala: kursor tetap berkedip (tangan <-> panah) di jendela Pengaturan Multi Tool dan NeuCurve.
  - Penyebab: js/mt-settings-bus.js mengirim SETIAP pesan juga sebagai CEP event (cep.dispatchEvent, scope APPLICATION), dan event itu dirutekan lewat After Effects,
    yang mereset kursor. Pesan keep-alive jalan terus: hello dari jendela tiap 2 detik + alive dari panel balasannya, dan hkreq tiap 10 detik (Shortcuts).
  - Perbaikan: send(type, obj, opts) menerima opts.lite = hanya lewat localStorage mailbox (+ BroadcastChannel), tanpa CEP event. hello / alive / hkreq / hkstate (balasan 10 detik) memakai lite
    selama jendela sudah terhubung (state terakhir kurang dari 5 detik). Hello pertama, hello saat koneksi putus, dan semua pesan perubahan nyata (act, state, bgview, hkset) tetap lewat dua kanal.
  - Files: js/mt-settings-bus.js (?v=5), js/mt-settings-window.js (?v=6), js/mt-settings-remote.js (?v=7), js/mt-hotkeys-settings.js (?v=2), js/mt-hotkeys.js (?v=6), html/index.html, html/settings.html.

settings-toast-island (grup Toast di Pengaturan)
  - Toast sudah dipindah ke dynamic island, jadi baris Position (tidak berpengaruh saat island menyala) dihapus dari html/settings.html. Sisa: Time on screen dan "Show a test toast".
    Nilai posisi lama di localStorage tetap dibaca js/mt-pro.js untuk fallback saat island dimatikan.
  - js/mt-pro.js: mengganti Position tidak lagi menampilkan toast palsu saat island menyala.
  - Files: html/settings.html, js/mt-pro.js, README.txt.

palette-solid-targets (Color Palette: target warna Solid Fill dan Solid Stroke)
  - Permintaan: di menu "terapkan warna ke mana" (klik swatch) tambahkan target Solid Fill dan Solid Stroke.
  - Perubahan: js/main.js MENU_ITEMS dapat 2 item baru (solidFill, solidStroke). jsx/host.jsx COLOR_applyTarget memanggil _colorSolidFill dan _colorSolidStroke.
    Solid Fill mengubah warna source solid layer terpilih (seperti Layer > Solid Settings; layer lain yang memakai solid yang sama ikut berubah).
    Solid Stroke mengubah warna efek Stroke (ADBE Stroke) di layer terpilih; bila belum ada efeknya dan layer punya mask, efek ditambahkan, bila tidak ada mask layer dilewati.
    Properti warna efek dicari lewat tipe (COLOR), bukan lewat match name. Satu undo group per aksi.
  - Files: js/main.js (?v=83), jsx/host.jsx, html/index.html, README.txt.
  - Belum diuji di After Effects; syntax diperiksa dengan node --check.

palette-solid-order (urutan menu target warna)
  - Solid Fill dipindah ke bawah Text Fill. Urutan menu: Shape Fill, Text Fill, Solid Fill, Shape Stroke, Text Stroke, Solid Stroke.
  - Files: js/main.js (?v=84), html/index.html, README.txt.

palette-solid-fill-effect (Solid Fill juga mengubah efek Fill)
  - jsx/host.jsx _colorSolidFill: pada layer terpilih mengubah (1) warna source solid layer dan (2) warna semua efek Fill (ADBE Fill, properti ADBE Fill-0002). Salah satu sudah cukup; layer yang punya keduanya ikut dua-duanya.
    Satu undo group. Pesan: "Solid Fill #HEX on N solids and M Fill effects." Error bila tidak ada solid dan tidak ada efek Fill di layer terpilih.
  - Files: jsx/host.jsx, README.txt.

shape-follow-layer-duration (tab Shape: shape baru mengikuti durasi layer terpilih)
  - Permintaan: saat menambah shape dan ada layer terpilih di timeline, shape otomatis memakai durasi layer itu.
  - Perubahan: jsx/host.jsx SHAPE_insert membaca layer terpilih SEBELUM shape dibuat (layer baru mengambil alih seleksi), lalu _shSpan menghitung In paling awal dan Out paling akhir
    (beberapa layer terpilih = gabungan), dan _shApplySpan mengatur inPoint / outPoint shape. Waktu animasi masuk (pop / fade / draw) dimulai di In layer itu, bukan di posisi playhead.
    Berlaku di mode Layer (termasuk Fit to text) dan Matte (mengikuti layer yang dipotong). Mode Mask tidak berubah. Tanpa layer terpilih: perilaku lama (mulai di playhead).
  - Files: jsx/host.jsx, README.txt.
  - Belum diuji di After Effects; syntax diperiksa dengan node --check.

easy-layer-playhead (tab Easy Layer: tanpa layer terpilih, layer baru mulai di playhead)
  - Permintaan: bila tidak ada layer terpilih, layer baru dimulai dari posisi playhead, bukan dari awal durasi comp.
  - Perubahan: jsx/host.jsx EL_create membaca comp.time SEBELUM layer dibuat; _placeAtPlayhead mengatur inPoint = playhead dan outPoint = akhir comp.
    Berlaku untuk ADJ, SOL, TXT, NUL, SHP, LGT, CRV, dan CAM (lewat dialog). Playhead di 0 atau di luar durasi: tidak ada perubahan.
    Background (BG) dikecualikan: tetap penuh dari awal comp dan di bawah tumpukan. Dengan layer terpilih perilaku lama (di atas layer itu, In/Out sama) tidak berubah.
  - Files: jsx/host.jsx, README.txt.
  - Belum diuji di After Effects; syntax diperiksa dengan node --check.

remove-copy-effects (fitur Copy Effects dihapus total dari tab Easy Layer dan dynamic island)
  - Permintaan: hapus semua fitur Copy Effects di tab Easy Layer dan di dynamic island, tanpa sisa.
  - Dihapus: js/mt-fxcopy.js dan css/mt-fxcopy.css (file + tag di html/index.html); bagian Copy Effects di tab Easy Layer (js/main.js: pemasangan MTFx.renderSection, selector .el-fx);
    tab "Effects" di island (js/mt-island.js: tab fx, view vX, titik ungu, API fxHost / fxDot / fxChanged / fxClose, siklus tab, auto-close 420 ms) dan aturan CSS-nya (css/mt-island.css: .mi-fxdot, .is-fx, .mi-tb-fx, .mi-fxt);
    fungsi host FX_peek, FX_copy, FX_paste dan helper _fx* di jsx/host.jsx (polling FX_peek tiap 0,7 detik ikut hilang).
  - Tidak disentuh: _unpreCopyEffects (menyalin efek saat Un-precompose, fitur lain), Flip Horizontal / Vertical di Easy Layer, tab Keyframe Timing (KT_*).
  - Dicek: grep seluruh proyek untuk fxcopy, MTFx, FX_*, el-fx, mi-fxdot, is-fx tidak menemukan sisa selain catatan sejarah di header mt-island.js dan README ini.
  - Files: js/mt-island.js, css/mt-island.css, js/main.js, jsx/host.jsx, html/index.html, js/mt-settings-open.js (komentar), README.txt; js/mt-fxcopy.js dan css/mt-fxcopy.css dihapus.
  - Belum diuji di After Effects; syntax diperiksa dengan node --check.

shape-mine (tab Shape: menu untuk menyimpan bentuk shape sendiri, grup "Mine")
  - Permintaan: menu di tab Shape supaya user bisa menambah / menyimpan bentuk shape miliknya.
  - Cara pakai: pilih shape layer (atau path, atau layer yang punya mask) di After Effects, tekan tombol "+" di sebelah kolom Search, isi nama (opsional), tekan Save.
    Shape masuk ke grup baru "Mine" (chip paling kanan), langsung terpilih, dan dipakai seperti shape bawaan: Style, Insert as (Layer / Mask / Matte), Size, Stroke, Modifiers, klik dua kali = Add.
    Tile di Mine punya tanda silang (muncul saat hover): tekan sekali = siap hapus (merah), tekan lagi = hapus. Grup Mine yang masih kosong menampilkan kartu petunjuk.
  - Yang dibaca (jsx/host.jsx SHAPE_capture, hanya membaca): (1) path yang dipilih di Contents / mask path, (2) shape layer terpilih pertama: semua group (juga yang bersarang), Path, Rectangle (termasuk roundness), Ellipse,
    dengan Fill / Stroke menentukan isi atau outline, (3) mask dari layer terpilih pertama. Hanya translasi group (Position - Anchor) yang ikut; scale / rotasi group dan layer tidak. Star / Polystar dilewati (ada pesan).
    Batas: 60 parts / 5000 titik per shape; 60 shape di Mine; nama maksimal 40 karakter.
  - Penyimpanan: localStorage mtx.shapeMine (JSON), ikut di-mirror ke disk oleh mt-persist.js seperti pengaturan lain. Kurva disimpan sebagai path SVG (M L C Z) yang dibaca balik oleh MTShapes.toNodes
    (diuji: simpul, tangen, tertutup / terbuka kembali sama).
  - Files: js/mt-shape.js (?v=3), css/mt-shape.css (?v=6), jsx/host.jsx, html/index.html, README.txt.
  - Belum diuji di After Effects; syntax diperiksa dengan node --check dan round-trip data diuji di node.

shape-type-dropdown (tab Shape: pilihan tipe shape jadi dropdown + layout header dirapikan)
  - Permintaan: menu tipe shape (All, Basic, Mograph, Typography, AMV, Device, UI, Frames, Mine) jadi dropdown, dengan layout yang lebih rapi.
  - Perubahan: js/mt-shape.js - chip tipe (3 baris) diganti <select id="sh-group"> yang otomatis memakai menu tema dari js/mt-select.js; tiap opsi menampilkan jumlah shape ("Basic (24)").
    Header sekarang: baris 1 = dropdown tipe + tombol "+" (simpan shape sendiri), baris 2 = kolom Search penuh dengan jumlah shape di dalamnya ("103", atau "3/103" saat terfilter).
    Kartu Save my shape muncul di antara baris 1 dan Search. Tinggi header turun dari sekitar 190 px menjadi sekitar 95 px, jadi daftar shape naik.
  - css/mt-shape.css: aturan chip (.sh-chips, .sh-chip dan override tema light / Material-nya) dihapus; ditambah .sh-sel / .sh-select / .sh-sel-chev, .sh-search dan .sh-count baru, override light + Material You + reduce-motion untuk dropdown.
  - Tidak diubah: Style (Fill / Stroke / Both) dan Insert as (Layer / Mask / Matte) di dock bawah tetap segmented control.
  - Files: js/mt-shape.js (?v=4), css/mt-shape.css (?v=7), html/index.html, README.txt.
  - Dicek di Chromium (screenshot): dropdown tertutup / terbuka, filter + count, save bar, grup Mine. Belum diuji di After Effects.

remove-description-text (hapus teks keterangan statis di semua tab panel)
  - Permintaan: hapus teks keterangan seperti kartu "Save my shape ... In After Effects select a shape layer ..." dan cek semua tab.
  - Aturan: teks penjelasan statis ("fitur ini melakukan X, lakukan Y dulu") dihapus. Teks yang tetap: label dan judul, tombol, status yang berubah sesuai kondisi (Loading..., path folder, progres GIF, hasil Scan, pesan kosong, hint peringatan Modifiers di Shape),
    dan 2 peringatan kehilangan data (Purge: "Purging may also clear the undo history, so save first." dan kartu Beat: "This edits the Project panel itself - save your project first.").
  - js/mt-shape.js: deskripsi di kartu Save my shape, teks di kartu Mine kosong, catatan grup di header ("Building blocks" dst), deskripsi mode Insert as (NOTE + #sh-desc) dihapus.
  - js/main.js: Fit to Composition, Match Comp to Layer, Save Frame as Image, Export GIF (+ catatan Transparent), Text Split, Stagger (offset), Shape Morph, Pre-compose (Each Layer/Together), Un-precompose (+ Copy/Delete), Duplicate Pre-comp, Trim to Playhead,
    Rename, Layer Label by type, Random Offset (#rnd-note), Auto-parent, Color Palette (hint extract + hint Layer Label; JS extractHint ikut dihapus), Animation Presets (#preset-help), catatan Beat Markers; Purge dipersingkat jadi peringatan saja; pesan kosong Expression disingkat.
  - js/mt-newtools.js: Stagger Pro, Batch Rename, Cleaner (Scan first...), Pre-compose ke satu comp. css/mt-presets-tidy.css: .preset-help dihapus. css/mt-shape.css: .sh-desc, .sh-gh span, .sh-save-t span, .sh-mine-empty span dihapus.
  - Tidak disentuh: tab Info (About), jendela Pengaturan dan modal pengaturan lama di html/index.html (catatan di sana masih ada), tooltip (atribut title).
  - Files: js/main.js (?v=85), js/mt-newtools.js (?v=3), js/mt-shape.js (?v=5), css/mt-shape.css (?v=8), css/mt-presets-tidy.css (?v=2), html/index.html, README.txt.
  - Dicek di Chromium (screenshot Shape); tab lain hanya diperiksa lewat node --check dan grep sisa kelas keterangan. Belum diuji di After Effects.

expression-code-layout (tab Expression Code: layout baru library-first + animasi smooth)
  - Permintaan: desain ulang layout tab Expression Code (mockup sudah di-acc), animasi harus smooth.
  - Layout: atas = kolom Search + tombol "+"; chip kategori dengan jumlah snippet (chip aktif punya ikon rename/hapus, "+" membuka baris tambah kategori);
    daftar baris ringkas (bintang favorit, nama, preview satu baris), grup "Favorites" di atas; klik baris = buka detail (kode berwarna + Edit / Delete), tombol play = Apply;
    editor menempel di bawah (sticky dock): tertutup = satu baris "Write an expression...", terbuka = nama, editor dengan nomor baris + warna sintaks, hitungan baris/karakter, Apply to selected + Save.
    Search mencari di semua kategori (nama, kode, nama kategori). Ctrl+Enter = Apply, Ctrl+S = Save, Tab = 2 spasi di editor.
  - Animasi: daftar masuk berurutan (fade-up) saat tab/kategori/pencarian berganti; favorite / simpan / hapus membuat baris meluncur ke posisi baru (FLIP, Web Animations API); hapus = baris geser keluar;
    detail baris, dock, dan baris tambah kategori memakai transisi max-height + opacity (--smooth); mati otomatis di data-reduce-motion="true" dan prefers-reduced-motion.
  - Fungsi lama tidak berubah: penyimpanan exprSnippetCats, mirror ke saved_expressions.json, backup .jsx, restore otomatis, EXPR_applyCode, konfirmasi hapus 2 klik (3 dtk). Long-press favorit diganti klik bintang.
  - Files: js/main.js (?v=86, modul ExprCode ditulis ulang), css/mt-expr-layout.css (baru, ?v=1), html/index.html, README.txt.
  - Dicek di Chromium headless (layout, ketik + highlight sejajar, simpan, favorite reorder, search). Belum diuji di After Effects. Kelas lama .expr-item / .snippet-card tidak dipakai lagi tab ini.

expression-code-solid (tab Expression Code: dock & editor tidak transparan)
  - Masalah: dock bawah ("Write an expression...") dan editor tembus pandang, gambar background panel terlihat lewat.
  - Fix: css/mt-expr-layout.css (?v=2) - dock, editor, dan preview kode pakai warna solid (--xc-solid / --xc-solid-code, dark + light). Daftar snippet dan search tidak diubah.
  - Files: css/mt-expr-layout.css, html/index.html, README.txt.

expression-code-solid-all (tab Expression Code: seluruh tab solid)
  - Permintaan: semua bagian tab Expression Code solid, bukan hanya dock.
  - Fix: js/main.js showTab memberi class is-solid-tab pada .main saat tab expr-code aktif (?v=87); css/mt-expr-layout.css (?v=3): .main.is-solid-tab pakai warna halaman opaque (--xc-page, dark #17171b / light #ececf0), tanpa backdrop-filter. Sidebar kiri tidak diubah.
  - Files: js/main.js, css/mt-expr-layout.css, html/index.html, README.txt.

expression-code-dock-bottom (tab Expression Code: "Write an expression" selalu menempel di bawah)
  - Masalah: dock mengambang tepat di bawah daftar saat snippet sedikit.
  - Fix: css/mt-expr-layout.css (?v=4): saat is-solid-tab, .panel + .xc + .xc-list memenuhi tinggi, dock margin-top:auto dan rata dengan tepi bawah panel (padding bawah .main = 0); tetap sticky saat daftar panjang.
  - Files: css/mt-expr-layout.css, html/index.html, README.txt.

expression-code-solid-boxes (tab Expression Code: foto background kembali terlihat, hanya kotak yang solid)
  - Penyebab foto hilang: fix sebelumnya (expression-code-solid-all) memberi seluruh area .main warna opaque, menutupi foto background panel.
  - Fix: css/mt-expr-layout.css (?v=5): background halaman dikembalikan transparan; yang solid hanya kotaknya (search, chip, tombol, baris snippet, detail, dock, editor, preview kode; warna --xc-solid-field / --xc-solid-row / --xc-solid, dark + light). Dock tetap di bawah.
  - Files: css/mt-expr-layout.css, html/index.html, README.txt. (js/main.js: class is-solid-tab tetap dipakai hanya untuk layout dock di bawah.)

expression-code-settings-palette (tab Expression Code: warna kotak solid = palet jendela Settings)
  - Permintaan: warna solid dibuat mirip background pengaturan MultiTool.
  - Fix: css/mt-expr-layout.css (?v=6): kotak memakai palet css/mt-settings-window.css - baris/dock #171717, search/chip/tombol #111111, hover/terpilih #262626, editor/preview #0a0a0a, garis 1px #262626. Light theme punya padanan terang sendiri.
  - Files: css/mt-expr-layout.css, html/index.html, README.txt.

expression-code-follow-bg (tab Expression Code: warna kotak solid mengikuti Settings > Background color)
  - Permintaan: kalau Background color di pengaturan diubah, warna solid tab Expression Code ikut berubah.
  - Fix: css/mt-expr-layout.css (?v=7): warna hardcode diganti token yang diturunkan main.js applyCardSurfaces dari warna pilihan - search/chip/tombol/editor/preview = --surface-sunken (dasar -6), baris + dock = --surface-solid (+12), hover/terpilih = --surface-hover-solid (+20), garis = --border. Token yang sama otomatis ikut light theme dan Material You.
  - Files: css/mt-expr-layout.css, html/index.html, README.txt.

neucurve-mode-pill-follow-bg (tab NeuCurve: plate di belakang tombol mode grafik solid/line/... mengikuti Settings > Background color)
  - Penyebab: nc-flow.css memberi .model-tabs-horizontal warna hardcode #202020 (+ garis #2c2c2c, chip aktif #262626) dengan !important, mengalahkan aturan sync generik di nc-theme-sync.js.
  - Fix: nc-theme-sync.js menambah variabel --mt-bg-pill-rgb / -line-rgb / -act-rgb / -actline-rgb dari bgRgb panel; nc-theme-sync.css (?v=2) memakainya dengan selector lebih spesifik: plate = warna Background, garis +14, chip aktif +8 (garis +24), garis pemisah .fl-gtools ikut. Light style tidak diubah (tetap nc-light.css).
  - Files: neucurve/nc-theme-sync.js (?v=4), neucurve/nc-theme-sync.css, neucurve/index.html, README.txt.

neucurve-island-backdrop-continuous (tab NeuCurve: latar belakang dynamic island tidak lagi band hitam, menyambung dengan background NeuCurve)
  - Penyebab: css/mt-curve-top.css melukis band solid 50px di atas pane (pane NeuCurve mulai 50px di bawah), jadi gradient / gambar / efek background NeuCurve tidak sampai ke belakang island dan band terlihat hitam.
  - Fix: pane NeuCurve mulai dari paling atas lagi (css/mt-curve-top.css ?v=5, band dimatikan); js/mt-curve-top.js (?v=2) memberi frame variabel --mt-top-inset (50px, 0px kalau island off); neucurve/nc-theme-sync.css (?v=3) memakainya sebagai padding-top body, jadi toolbar tetap mulai di bawah island sementara background NeuCurve memanjang sampai ke belakang island.
  - Files: css/mt-curve-top.css, js/mt-curve-top.js, neucurve/nc-theme-sync.css, neucurve/index.html, html/index.html, README.txt.

neucurve-graph-solid-follows-background (tab NeuCurve: solid di belakang grafik mengikuti Background color pengaturan Multi Tool)
  - Penyebab: floor rect grafik dan kotak .canvas-area memakai tier "canvas" (Background color dikurangi 20 per channel), jadi selalu lebih gelap dari Background color.
  - Fix: neucurve/nc-fix27.css (dimuat paling akhir) memakai --mt-bg-rgb persis untuk .canvas-area dan floor rect, termasuk saat mode gradient aktif dan saat warna terang. Tanpa Background color custom tidak ada perubahan.
  - Files: neucurve/nc-fix27.css, neucurve/index.html, README.txt.

neucurve-graph-solid-color-option (NeuCurve Settings > Appearance: opsi warna "Graph Solid Color" untuk solid di belakang grafik)
  - Kosong (default) = ikut Background color Multi Tool (nc-fix27.css). Setelah dipilih, warna itu dipakai; tombol Reset di Interface Colors mengembalikan ke ikut Background.
  - Key baru: neucurve_graphSolid. Dibaca nc-pro.js (set html[data-nc-gsolid] + --nc-gsolid-rgb), diatur dari nc-settings.js / nc-pro-settings.js / settings.html.
  - Files: neucurve/nc-pro.js (?v=9), neucurve/nc-settings.js (?v=19), neucurve/nc-pro-settings.js (?v=5), neucurve/settings.html, neucurve/nc-fix27.css (?v=2), neucurve/index.html, README.txt.

neucurve-tab-background-follows-background-color (tab NeuCurve: latar tab mengikuti Background color pengaturan Multi Tool, hanya warna, tanpa gambar/video)
  - Penyebab: latar tab NeuCurve (.extension-wrapper) diwarnai Background color dikurangi 8 per channel oleh nc-theme-sync.js, jadi sedikit lebih gelap dari warna yang dipilih.
  - Fix: neucurve/nc-fix27.css (?v=3) memakai --mt-bg-rgb persis untuk .extension-wrapper, html dan body. Tidak berlaku saat gradient (nc-grad-on) atau Effects (nc-fx-on) NeuCurve aktif, supaya layer itu tetap terlihat. Tanpa Background color custom tidak ada perubahan.
  - Files: neucurve/nc-fix27.css, neucurve/index.html, README.txt.

neucurve-bg-color-material-you (tab NeuCurve tidak berubah warna saat Background color diganti di style Material You)
  - Penyebab: di style Material You, picker Background color hanya memanggil MTMaterial.setBg() lalu return, jadi Settings.applyColor() tidak jalan dan BgState.bgHex tetap null. Panel mengirim bgHex null ke NeuCurve, sehingga nc-theme-sync.js tidak pernah mewarnai tab NeuCurve.
  - Fix: Curve.sync() di js/main.js (?v=88) membaca warna dari MTMaterial.getBg() saat style Material You aktif (tanpa warna custom = null, tampilan bawaan). Update lewat event mt-palette yang sudah ada.
  - Files: js/main.js, html/index.html, README.txt.

neucurve-bg-color-smooth (ganti Background color terasa patah-patah: warna tab NeuCurve berubah per langkah)
  - Penyebab: picker mengirim banyak "input" per frame, tiap event menata ulang seluruh panel (sekitar 40 variabel CSS), mengirim state ke NeuCurve, menulis localStorage dan event CEP. Di NeuCurve, nc-theme-sync.js menulis ulang satu stylesheet besar (sekitar 60 selector) setiap tik, dan transisi background 150-300 ms membuat tiap tik tertinggal dari tik sebelumnya.
  - Fix: js/main.js (?v=89): input picker digabung jadi satu penerapan per frame; Curve.sync() mengirim satu pesan per frame (force tetap langsung); localStorage + event CEP untuk window terpisah hanya mengirim state terakhir tiap 120 ms. neucurve/nc-theme-sync.js (?v=5): stylesheet ditulis sekali, warna lewat variabel --mt-tone-<angka>; kelas html.mt-bg-live selama 250 ms setelah perubahan. neucurve/nc-fix27.css (?v=4): tanpa transisi selama mt-bg-live.
  - Files: js/main.js, html/index.html, neucurve/nc-theme-sync.js, neucurve/nc-fix27.css, neucurve/index.html, README.txt.

animator-text-ease-locks-freq-decay (tab Animator Text: Frequency dan Decay terkunci saat Motion Style = Ease)
  - Penyebab: gaya Ease tidak punya pantulan, jadi Frequency dan Decay tidak berpengaruh, tapi slider tetap bisa diubah.
  - Fix: js/main.js (?v=90) syncStyleLock() menonaktifkan slider + kotak angka Frequency dan Decay saat Ease dipilih (nilai tetap tersimpan, aktif lagi saat Overshoot). Dipanggil saat radio berubah, Preset, Reset, Import from layer, dan saat tab dibuka. css/mt-motion-fix.css (?v=7) meredupkan baris yang terkunci.
  - Files: js/main.js, css/mt-motion-fix.css, html/index.html, README.txt.

animator-text-layout-tidy (tab Animator Text, kotak Text Properties: layout dirapikan)
  - Penyebab: Markers dan 3D adalah chip inline yang menumpuk ke kiri dengan lebar lain dari baris In / In/Out / Out dan Motion Style; baris properti tidak konsisten (Position, Anchor, Rotation, Skew judul di atas, Scale, Tracking, Blur, Opacity judul di kiri).
  - Fix: js/main.js (?v=91): Markers + 3D memakai grid chips-2 (dua kolom sama lebar), propRow memberi class prop-row-N (N = jumlah nilai). css/mt-motion-fix.css (?v=8): chip In / In/Out / Out tiga kolom penuh; baris 2 atau 3 nilai = judul di atas + kolom sama lebar, baris 1 nilai = judul kiri, field kanan.
  - Files: js/main.js, css/mt-motion-fix.css, html/index.html, README.txt.

tools-icon-bar-wheel (tab Tools dan Quick Comp Edit: scroll mouse di atas kotak-kotak ikon memindah fitur)
  - Penyebab: kotak ikon (layout Compact) hanya bisa dipindah dengan klik atau tombol panah.
  - Fix: js/mt-tools-layout.js (?v=5): wheel di atas .mtt-bar = fitur berikutnya (scroll bawah) / sebelumnya (scroll atas), berhenti di kotak pertama/terakhir (tanpa wrap). Satu notch mouse = satu kotak, touchpad dikumpulkan sampai ~55px. Listener di window (capture) seperti js/tab-wheel.js, jadi smooth-scroll.js tidak ikut menggeser panel. Scroll di atas kartu di bawah kotak tetap menggulir panel. Hanya aktif di layout Compact (Settings > Appearance > Tab layout).
  - Files: js/mt-tools-layout.js, html/index.html, README.txt.

palette-source-wheel (tab Color Palette: scroll mouse di atas switch Curated / Saved / Image / Labels memindah sumber)
  - Penyebab: switch sumber swatch hanya bisa dipindah dengan klik.
  - Fix: js/main.js (?v=92): wheel di atas .cp-seg = sumber berikutnya (scroll bawah) / sebelumnya (scroll atas), tanpa wrap, satu notch = satu langkah (touchpad ~55px). Listener window (capture) didaftarkan sekali, lalu meng-klik tombol tetangga, jadi animasi indikator, pane dan penyimpanan cpSwatchTab memakai handler klik yang sudah ada. smooth-scroll.js tidak ikut menggeser panel.
  - Files: js/main.js, html/index.html, README.txt.

motion-tile-generator (tab Tools: kartu baru Motion Tile Generator, paling bawah)
  - Fitur: tiga tombol skala (bawaan 150%, 300%, 500%), tiap tombol punya kotak angka sendiri di bawahnya, jadi persen bisa diatur (1-10000, tersimpan di localStorage mtx.motionTile). Switch Mirror Edges, bawaan nyala, juga tersimpan.
  - Cara kerja: satu klik menambah efek Motion Tile (ADBE Tile) ke tiap layer terpilih, Output Width dan Output Height = skala, Mirror Edges sesuai switch. Layer yang sudah punya Motion Tile diperbarui, tidak ditumpuk. Satu undo group. Layer yang tidak bisa diberi efek (kamera, light) dilewati dan disebut di toast.
  - Files: jsx/host.jsx (TOOLS_motionTile), js/main.js (?v=93, cangkang kartu setelah Keyframe Timing), js/mt-newtools.js (?v=4, isi kartu), css/mt-newtools.css (?v=3), html/index.html, README.txt.

anchor-align-into-tools (tab Anchor Point & Align dihapus, isinya pindah ke tab Tools paling atas)
  - Perubahan: tab Anchor Point & Align dan tombol sidebarnya dihapus. Kotak Anchor Point (grid 3x3) dan Align to Composition sekarang menjadi dua kotak pertama di tab Tools, di atas Save Frame as Image. Kotak Anchor Point terbuka bawaan (kotak pertama). Logika tidak berubah (AA_setAnchor / AA_align di jsx/host.jsx).
  - Cara: AnchorAlign.render() di js/main.js tetap membuat dua .ta-section, lalu UtilityTools.render() memindahkannya ke awal tab Tools, jadi tombol, toast dan style lama ikut jalan. Kedua judul diberi ikon supaya muncul di bar ikon layout Compact. Entri TABS "anchor-align" dan cabang render-nya dihapus. Urutan tab tersimpan atau tab terakhir "anchor-align" diabaikan dengan aman (TABS[reopen] dicek, restoreTabOrder melewati id yang tidak ada).
  - Files: js/main.js (?v=94), html/index.html, README.txt.

motion-tile-single (Motion Tile Generator: tiga kolom jadi satu, catatan di bawah dihapus)
  - Perubahan: kartu sekarang satu kotak angka Scale (%) (bawaan 150, 1-10000, tersimpan), switch Mirror Edges, dan satu tombol Apply Motion Tile. Tiga tombol skala dan teks catatan di bawah dihapus. Simpanan lama (tiga skala) memakai skala pertama.
  - Files: js/mt-newtools.js (?v=5), css/mt-newtools.css (?v=4), html/index.html, README.txt.

motion-tile-recent (Motion Tile Generator: kolom Scale lebih mudah diubah + daftar Recent)
  - Perubahan: klik kotak Scale memilih seluruh angka, Enter langsung Apply, dan scrub/panah angka bawaan panel tetap jalan. Di bawahnya ada baris Recent: sampai 5 skala terakhir yang berhasil di-Apply (terbaru di kiri, tanpa duplikat, tersimpan di mtx.motionTile.recent). Klik chip = langsung Apply skala itu. Apply yang dilewati (tidak ada layer terpilih) tidak masuk Recent. Baris Recent tersembunyi selama kosong.
  - Files: js/mt-newtools.js (?v=6), css/mt-newtools.css (?v=5), html/index.html, README.txt.

motion-tile-box-size (Motion Tile Generator: kotak Scale dikunci ke ukuran kotak angka kompak panel)
  - Perubahan: #mtn-mt-pct lebar 4.2rem (sama dengan .param .num: angka + panah naik/turun), rata kanan di baris Scale (%), tidak melebar.
  - Files: css/mt-newtools.css (?v=6), html/index.html, README.txt.

tools-reset-and-scale-slider (Tools: tombol Reset di tiap kartu + kotak Scale lebih besar dengan slider)
  - Motion Tile Generator: kotak Scale diperbesar (lebar 6.5rem, tinggi lebih besar, kursor ew-resize) supaya mudah di-drag kiri/kanan (scrub bawaan mt-scrub.js, step 1, Shift = x10). Di bawahnya ada slider 10-1000 (step 10) yang mengisi kotak; Apply tetap lewat tombol. Normal = 150 dan Mirror Edges nyala (data-reset-value / data-reset-checked).
  - Reset: js/mt-tools-reset.js (baru, ?v=1). Tiap kartu di tab Tools yang punya pengaturan mendapat tombol Reset kecil di bawah. Klik = semua kontrol kartu kembali ke nilai normal (default markup kartu, atau data-reset-value / data-reset-checked), lalu event input + change dikirim supaya preview dan simpanan kartu ikut. Tanpa tombol: kartu tanpa pengaturan (Anchor Point, Align to Composition), kartu yang sudah punya Reset sendiri (Keyframe Timing), kontrol dengan data-no-reset, hasil scan Cleaner (.mtn-report). Daftar Recent Motion Tile tidak ikut dihapus.
  - Files: js/mt-tools-reset.js, js/mt-newtools.js (?v=7), css/mt-newtools.css (?v=7), html/index.html, README.txt.

param-ui-revert (tab Tools + Animator Text kembali ke ukuran kotak angka semula)
  - Perubahan: js/mt-param-ui.js dan css/mt-param-ui.css dihapus (kotak angka besar + slider otomatis di semua baris dibatalkan). Kotak angka dan slider di tab Tools dan Animator Text kembali seperti sebelumnya. Hanya kartu Motion Tile Generator yang tetap memakai kotak Scale besar + slider.
  - Files: html/index.html, README.txt (js/mt-param-ui.js dan css/mt-param-ui.css dihapus).

motion-tile-box-compact (Motion Tile Generator: kotak Scale kembali ke ukuran kompak standar panel, slider tetap)
  - Perubahan: aturan #mtn-mt-pct (lebar 6.5rem, font 1rem tebal) dihapus; kotak Scale memakai ukuran standar .param .num (4.2rem). Slider di bawahnya tetap untuk geser kiri/kanan.
  - Files: css/mt-newtools.css (?v=8), html/index.html, README.txt.

quick-res-more (Quick Comp Edit: ratio baru, Custom, Resolution 720p/1080p/4K, Frame Rate)
  - Perubahan: Quick Resolution Presets sekarang punya 8 tile (tambah 3:4 = 1080x1440, 3:2 = 1620x1080, 21:9 = 2520x1080). Di bawah tile: baris Custom (Width x Height + Apply, Enter juga jalan), lalu tombol Resolution 720p / 1080p / 4K, lalu kartu baru Frame Rate (tombol 24 / 25 / 30 / 50 / 60 + kolom Custom fps + Apply).
  - Cara: 720p / 1080p / 4K mengisi sisi PENDEK (720 / 1080 / 2160) dan sisi panjang mengikuti rasio comp saat ini (16:9 -> 1280x720 / 1920x1080 / 3840x2160, 9:16 -> 720x1280 / 1080x1920 / 2160x3840). Semua jalur resize memakai setCompResolution yang sama (posisi layer tetap relatif ke tengah comp, "Keep for new comps" ikut). Tombol aktif menyala sesuai ukuran / fps comp saat ini. Frame rate lewat setCompFrameRate (host.jsx, undo group, 1-999 fps); durasi dalam detik dan ukuran comp tidak berubah.
  - Files: js/main.js (?v=95), jsx/host.jsx, css/style.css (?v=19), html/index.html, README.txt.

quick-res-custom-preview (Custom: kotak preview ikut ukuran)
  - Perubahan: di atas kolom Custom ada kotak preview kecil. Bentuknya ikut rasio Width x Height yang diketik (sisi panjang tetap, tidak meluber), dengan teks ukuran + rasio (mis. 1920 x 1080 / 16:9). Memilih tile rasio mengisi kolom Custom dan preview ikut berubah. Kolom yang belum disentuh mengikuti ukuran comp aktif; kosong / tidak valid = kotak putus-putus "Enter width and height".
  - Files: js/main.js (?v=96), css/style.css (?v=20), html/index.html, README.txt.

quick-res-custom-ratio (Custom: input berupa rasio, bukan pixel)
  - Perubahan: kolom Custom sekarang rasio W : H (mis. 1 : 1, 4 : 5, 21 : 9; desimal boleh), bukan lagi 1080 x 1350. Preview menampilkan rasio dan di bawahnya ukuran pixel yang akan dipakai. Apply mengubah comp ke rasio itu dengan sisi pendek = sisi pendek comp saat ini (long side mengikuti rasio, angka genap); tombol 720p / 1080p / 4K di bawahnya lalu menentukan ukurannya. Memilih tile mengisi kolom dengan rasio tile; kolom yang belum disentuh menunjukkan rasio comp aktif (label preset menang: 2520 x 1080 tampil 21:9).
  - Files: js/main.js (?v=97), html/index.html, README.txt.

quick-res-fps-merge (Frame Rate dipindah ke dalam Quick Resolution Presets, paling bawah)
  - Perubahan: kartu Frame Rate yang berdiri sendiri dihapus. Isinya (tombol 24/25/30/50/60 + Custom fps + Apply) sekarang blok terakhir di kartu Quick Resolution Presets, di bawah "Keep for new comps". Logika dan id tidak berubah.
  - Files: js/main.js (?v=98), html/index.html, README.txt.

glass-blur-removed (sisa Glass: kontrol Glass blur dihapus)
  - Perubahan: Glass sudah tidak bisa dipilih (Style hanya Material You). Kontrol tersembunyi "Glass blur" (slider + Default blur) dan kode style-nya di js/mt-pro.js dihapus, karena hanya berlaku di Glass. Kunci mtx.pro.blur yang tersisa di penyimpanan lama tidak dipakai lagi. Density, Toast, dan Settings profile tidak berubah.
  - Catatan: css/glass-theme.css TIDAK dihapus. Itu lapisan dasar yang dipakai Material You (token --surface, --border, ukuran, dan komponen). Tes tangkapan layar tanpa file itu: kartu tool, label, dan sidebar berubah tampilan (garis tepi dan glow neon, huruf besar). Cabut file itu hanya jika memang ingin tampilan itu.
  - Files: js/mt-pro.js, js/main.js (komentar), css/mt-pro-settings.css, README.txt.

rename-glass-to-base (nama "Glass" diganti "Base")
  - Perubahan: css/glass-theme.css menjadi css/base-theme.css, neucurve/nc-glass.css menjadi neucurve/nc-base.css. Semua link, komentar, dan penyebutan "Glass" / "glass-theme" di css, js, html diganti "Base" / "base-theme". Tampilan tidak berubah.
  - Sengaja tidak diganti: nama internal yang dipakai kode dan data tersimpan (kunci localStorage mtx.glassMode, variabel CSS --glass-*, --sidebar-glass-*, nama fungsi glassMode / setGlassMode, atribut data-ui-theme="glass", kelas .ui-theme-swatch--glass). Mengganti ini bisa menghapus setelan user yang sudah tersimpan dan berisiko merusak styling. Entri README lama di atas tetap memakai nama lama sebagai riwayat.
  - Files: css/base-theme.css (nama baru), neucurve/nc-base.css (nama baru), html/index.html, neucurve/index.html, komentar di css/*.css, js/*.js, neucurve/*, README.txt.

rename-glass-internal (nama internal "glass" diganti "base", setelan lama dipindah)
  - Perubahan: kunci setelan mtx.glassMode menjadi mtx.baseMode. Setelan lama dipindah otomatis saat panel dibuka (js/mt-uitheme.js menyalin nilai ke kunci baru lalu menghapus kunci lama), dan main.js, mt-material.js tetap membaca kunci lama sebagai cadangan, jadi pilihan Light/Dark yang tersimpan tidak hilang. Backup/import (mt-backup.js) menerima kedua nama.
  - Variabel CSS --glass-* menjadi --base-*, --sidebar-glass-* menjadi --sidebar-base-*. Fungsi glassMode / setGlassMode / glassApply / glassSavedBg menjadi baseMode / setBaseMode / baseApply / baseSavedBg. Event mt-glass-mode menjadi mt-base-mode. Nilai data-ui-theme "glass" menjadi "base". Kelas .ui-theme-swatch--glass menjadi --base, .glass-only menjadi .base-only.
  - Sengaja tidak diganti: kata "glass" sebagai deskripsi visual di komentar (mis. "frosted glass", "hourglass" ikon) dan entri README lama (riwayat). Tampilan tidak berubah (diuji: tangkapan layar sebelum dan sesudah sama).
  - Files: js/mt-uitheme.js, js/main.js, js/mt-material.js, js/mt-backup.js, js/mt-settings-remote.js, css/*.css, neucurve/*, README.txt.

rename-glass-comments (kata "glass" di komentar kode diganti)
  - Perubahan: sisa kata "glass" di komentar css, js, html (NeuCurve ikut) diganti "translucent" / "frosted" / "Base". Tidak ada perubahan fungsi atau tampilan (diuji: tangkapan layar sama, tanpa error).
  - Sengaja tetap: ikon hourglass, entri README lama (riwayat), dan nama kunci lama mtx.glassMode di 4 tempat (cadangan baca + migrasi ke mtx.baseMode, js/mt-uitheme.js, js/main.js, js/mt-material.js, js/mt-backup.js).
  - Files: komentar di css/*.css, js/*.js, html/*.html, neucurve/*, README.txt.

island-compact-pin (Tools dan Quick Comp Edit: kotak ikon layout Compact bisa ditarik ke dynamic island)
  - Permintaan: kotak-kotak ikon di tab Tools dan Quick Comp Edit (Settings > Tab layout > Compact) bisa ditarik ke dynamic island, supaya fiturnya ikut pindah ke sana.
  - Penyebab sebelumnya: di Compact header card tidak bisa diklik (pointer-events none), jadi card tidak bisa ditarik lewat header. Quick Comp Edit juga belum ada di PIN_TABS.
  - Cara pakai: tarik satu ikon ke island. Seluruh card (kontrol hidup, bukan salinan) pindah ke tampilan Pin. Ikon tetap di bar dengan titik kecil di pojok, dan di bawah bar muncul baris "Pinned / Bring back" bila ikon itu dipilih. Bring back atau tombol x di island mengembalikan card. Island mati di Settings = tarik ikon dibatalkan, card yang sudah di island kembali ke tab. Daftar diingat (key mtx.island.boxes). Layout Normal: header card Quick Comp Edit kini bisa ditarik juga, sama seperti Tools.
  - Perubahan: js/mt-island-boxes.js (v3: PIN_TABS + "quick-comp-edit", placeholder menyimpan ikon card, event window "mt-boxes-changed" saat pin / unpin / sync), js/mt-tools-layout.js (v6: bar memuat card yang sudah di island, ikon draggable, dragstart mengirim text/mt-box, ikon diperbarui di tempat tanpa animasi pop-in), css/mt-tools-layout.css (titik is-pinned, baris .mi-moved hanya tampil saat dipilih), js/main.js (v103: renderDetached mendukung Quick Comp Edit; poll Quick Comp Edit hidup selama salah satu field-nya masih ada di layar, jadi card di island tetap diperbarui walau tab lain terbuka), html/index.html (?v=), README.txt.
  - Uji (Chromium headless, panel 380x700, stub tanpa After Effects): 20 ikon Tools dan 4 ikon Quick Comp Edit draggable; tarik ikon yang tidak dipilih dan yang dipilih ke island = card pindah, ikon bertitik, baris Pinned tampil; ganti tab dan kembali = tetap; Bring back = card kembali; box Quick Comp Edit di island tetap ada setelah tab ditinggalkan dan setelah reload (daftar dipulihkan); layout Normal: header Quick Comp Edit bisa ditarik; tanpa error konsol. Belum diuji di After Effects asli (drag HTML5 di CEP: bila tidak bereaksi, kabari).
  - Versi tidak diubah.

island-copy-stay (kotak di dynamic island kini salinan hidup, kartu tetap di tab, tanpa Bring back)
  - Permintaan (screenshot baris "Motion Tile Generator / Pinned / Bring back"): saat kotak dipindah ke dynamic island, fitur di tab harus tetap ada tanpa harus Bring back.
  - Sebelumnya: kartu DIPINDAH ke island dan tab hanya menampilkan baris "Pinned / Bring back". Sekarang: kartu tetap di tab, island mendapat salinan hidup kedua (instance baru dari tab yang sama, dibangun lewat __MT.renderDetached, handler dan polling sendiri). Baris "Pinned / Bring back" dihapus.
  - Cara pakai: tarik header kartu (layout Normal) atau ikon (layout Compact) ke island. Tombol x di island menghapus salinan. Tarik lagi yang sudah ada = toast "Already pinned.". Daftar diingat (mtx.island.boxes). Island dimatikan di Settings = salinan hilang (daftar tetap), dinyalakan lagi = salinan dibangun ulang. Ikon Compact bertitik selama salinannya ada di island.
  - Catatan: tab dan island adalah dua instance terpisah. Nilai yang disimpan Multi Tool (localStorage / host) dipakai bersama, tetapi isi kolom yang sedang diketik di satu sisi tidak otomatis muncul di sisi lain.
  - Files: js/mt-island-boxes.js (v4: pin() membangun salinan, tanpa placeholder / shim di tab, isPinned, sync membangun ulang), js/mt-tools-layout.js (v7: tanpa baris placeholder, titik dari MTBoxes.isPinned), css/mt-tools-layout.css (v4), js/mt-island.js (v23, komentar), html/index.html (?v=), README.txt. Versi tidak diubah.
  - Uji (Chromium headless, panel 380x700, tanpa After Effects): tarik ikon Tools dan Quick Comp Edit = kartu tetap tampil di tab, island punya salinan, ikon bertitik; tarik ulang tidak menggandakan; x menghapus salinan dan titik hilang; salinan Quick Comp Edit tetap ada setelah tab ditinggalkan dan setelah reload; island off menghapus salinan, on membangun ulang; tanpa error konsol. Belum diuji di After Effects asli.

island-box-x-tidy (tombol silang kotak di dynamic island lebih rapi dan sejajar)
  - Permintaan (screenshot kotak Motion Tile Generator di Pin): tombol silang (x) dibuat lebih rapi dan sejajar.
  - Penyebab: x melayang (position absolute, top 8 px, 20 px, sudut kanan) di atas header, jadi 6,8 px lebih tinggi dari garis tengah ikon, judul dan panah, dan menempel ke panah.
  - Perubahan: x kini item terakhir di baris header (ikon, judul, panah, x), jadi satu garis tengah dengan yang lain. Bulat 20 px, ikon silang 9 px, latar putih 10 persen (hover merah seperti sebelumnya), jarak ke panah satu gap baris + 4 px. Padding kanan 56 px header island dihapus. Elemen x kini span role="button" (tombol di dalam tombol header tidak valid), bisa dengan Tab, Enter dan Spasi, klik tidak ikut melipat header.
  - Uji (Chromium headless, panel 380x700): garis tengah header, ikon, judul, panah dan x sama (124,8 px), klik x dan Enter pada x menghapus salinan, tanpa error konsol. Belum diuji di After Effects asli.
  - Files: js/mt-island-boxes.js (v5), css/mt-island-boxes.css (?v=3), html/index.html (?v=), README.txt. Versi tidak diubah.

island-pin-button (tombol pin di header tiap card: satu klik = pin ke dynamic island, tanpa drag)
  - Laporan: user tidak bisa menambahkan kotak (card) ke dynamic island. Drag HTML5 di panel CEP belum terbukti jalan (catatan lama di README juga menyebut hal ini).
  - Perubahan: setiap card Tools dan Quick Comp Edit punya tombol pin bulat 22 px di header (urutan: ikon, nama, pin, panah). Klik = pin ke island (island terbuka di tampilan Pin, toast "Pinned."). Klik lagi saat sudah di island = hapus salinan (toast "Removed from the island."). Pin menyala (warna aksen, terisi) selama salinannya ada di island. Bisa dengan Tab, Enter, Spasi. Klik pin tidak melipat card. Island dimatikan di Settings = toast "Turn on the dynamic island in Settings first."
  - Layout Compact: header card terpilih tetap tidak bisa diklik, tetapi pin di kanan judul bisa (pointer-events auto). Drag header (Normal) dan drag ikon (Compact) tetap ada sebagai cara kedua.
  - Files: js/mt-island-boxes.js (v6: PIN_SVG, addPin, paintPin, repaintPins, togglePin; changed() ikut mengecat ulang pin), css/mt-island-boxes.css (?v=4), html/index.html, README.txt. Versi tidak diubah.
  - Uji (node dengan DOM tiruan, 14 pemeriksaan): pin tertambah di header sebelum panah, klik pin = salinan di island + toast Pinned., klik tidak ikut melipat header, klik kedua = hapus, Enter dan Spasi bekerja, island mati = toast error tanpa pin, render ulang tidak menggandakan pin. Tanpa uji tampilan (Chromium tidak tersedia di sesi ini) dan tanpa After Effects asli.

island-drag-only (pin ke dynamic island hanya lewat drag, tombol pin dihapus)
  - Permintaan: kotak (card) hanya bisa ditambahkan ke dynamic island lewat drag. Tombol pin dari entri island-pin-button di atas dihapus.
  - Perubahan: js/mt-island-boxes.js dan css/mt-island-boxes.css kembali ke isi v5 (tombol pin, toast "Removed from the island." dan aturan Compact pointer-events pin hilang). Cara pin: tarik header card (layout Normal) atau ikon (layout Compact) ke dynamic island. Hapus salinan lewat tombol x di island.
  - Files: js/mt-island-boxes.js (v7 di ?v=, isi sama dengan v5), css/mt-island-boxes.css (?v=5), html/index.html, README.txt. Versi tidak diubah.

island-box-drop-fix (kotak tidak bisa dijatuhkan ke dynamic island: dropEffect cocok dengan effectAllowed)
  - Laporan (screenshot tampilan Pin saat kotak ditarik, "Nothing pinned yet"): island terbuka dan area drop menyala, tetapi kotak tidak bisa ditaruh.
  - Penyebab: sumber drag kotak (header card dan ikon Compact) memakai effectAllowed "copy" sejak island-copy-stay, tetapi island menjawab dragover dengan dropEffect "move" untuk kotak. Bila dropEffect tidak termasuk effectAllowed, browser membatalkan drop dan event drop tidak pernah terkirim. Tile tool dan preset tidak kena karena keduanya "copy". Uji headless dengan event buatan tidak menangkap ini karena event buatan tidak menjalankan aturan browser itu.
  - Perbaikan: js/mt-island.js dragover memakai dropEffect "copy" untuk semua jenis drag. Cara drag tidak berubah. Tombol pin tetap tidak ada (drag adalah satu-satunya cara).
  - Files: js/mt-island.js (?v=24), html/index.html, README.txt. Versi tidak diubah.
  - Uji: node --check saja. Tanpa uji tarik nyata (Chromium tidak tersedia di sesi ini) dan tanpa After Effects asli.

remove-large-graph-editor (Large Graph Editor NeuCurve dihapus)
  - Permintaan: hapus Large Graph Editor di NeuCurve.
  - Dihapus: extension com.ogatt.multitool.curve.graph (CSXS/manifest.xml, menu "NeuCurve Graph Editor"), tombol "Open Large Graph Editor" di bar tab Curve (neucurve/assets/index.js: elemen tombol, pendengar klik, fungsi pembuka, closeExtension),
    blok pemindah tombol di neucurve/nc-flow.js, ikon di neucurve/nc-icons-pro.js. Tombol resize grip grafik (nc-gsize.js) tetap ada.
  - Tersisa sebagai kode mati (tanpa pintu masuk lagi): cabang ?ext=graph di neucurve/nc-bg.js, nc-gsize.js, nc-theme-sync.js, nc-view.js, nc-live.js, nc-warm.js, aturan CSS .fl-expand, dan komentar. Tidak berpengaruh; bisa dibersihkan kemudian.
  - Setelah update: tutup dan buka After Effects sekali karena manifest berubah.
  - Uji: bundle diperiksa node --check (sebagai modul), manifest XML valid. Belum diuji di After Effects asli.
  - Files: CSXS/manifest.xml, neucurve/assets/index.js, neucurve/nc-flow.js, neucurve/nc-icons-pro.js, js/mt-settings-open.js, html/index.html, README.txt. Versi tidak diubah.

island-box-newtools-fix (isi kotak Motion Tile Generator, Stagger Pro, Rename, Cleaner, Pre-compose kosong di dynamic island)
  - Laporan: kotak Motion Tile Generator di island hanya menampilkan header, fitur toolnya tidak muncul.
  - Penyebab: main.js hanya membuat cangkang card untuk Motion Tile Generator (juga kartu Stagger, Rename, Cleaner, Pre-compose). Isinya diisi js/mt-newtools.js lewat MutationObserver di #panel. Salinan island dibangun di luar layar (renderDetached), jadi tidak pernah diupgrade dan kosong. Efek samping: label card salinan masih nama lama ("Stagger / Sequence Layers"), tidak cocok dengan kunci pin ("Stagger Pro"), sehingga muncul toast "That box is not available.".
  - Perbaikan: js/mt-newtools.js (?v=8) groupByLabel dan enhance menerima root opsional, dan window.MTNewTools.enhanceIn(root) mengupgrade tab di luar layar. js/mt-island-boxes.js (?v=8) memanggilnya di copyOf sebelum pencarian kunci. Tambahan: ownLabels() melepas label[for] di salinan, karena id ganda (tab dan island) membuat klik label di island mengubah input di tab. Label yang membungkus input cukup tanpa for, label lain memfokuskan input salinan.
  - Files: js/mt-newtools.js, js/mt-island-boxes.js, html/index.html (?v=), README.txt. Versi tidak diubah. Tidak ada timer atau pemanggil host baru.
  - Uji (Chromium headless, CEP tiruan): pin Motion Tile Generator, Stagger Pro, Pre-compose = isi tool tampil (155, 593, 350 px), toggle Mirror Edges di island hanya mengubah salinan island, tanpa error konsol, tangkapan layar dicek. Belum diuji di After Effects asli.

cursorFix-K (kursor berkedip begitu panel ditempel/dock: polling ke After Effects saat pointer di panel AE lain)
  - Laporan (lewat /caveman /frontend-design): saat panel ditempel (dock), kursor mouse di After Effects langsung berkedip.
  - Audit (Multi_Tool__8_.zip, semua setInterval yang memanggil host): gate lama (__mtMoving, __mtSettingsOpen) hanya membuat polling istirahat saat pointer di panel Multi Tool atau jendela Pengaturan. Begitu panel ditempel di samping Timeline/Comp, pointer hampir selalu "di luar", jadi semua polling jalan dan tiap evalScript mereset kursor di panel AE lain.
    Penyebab terbesar: ResPin.tick (QCE_autoRes) tiap 900 ms, SELALU, untuk semua user, di semua tab, tanpa gate document.hidden, bahkan saat fitur tidak dipakai (tanpa tile terpilih / switch "Keep for new comps" mati). Berikutnya: refresh Quick Comp Edit tiap 700 ms, Keyframe Timing tiap 500 ms, registerKeyEventsInterest tiap 5 detik.
  - Perubahan: (1) ResPin: tidak ada panggilan host bila belum ada tile terpilih atau switch mati; POLL_MS 900 -> 2500; istirahat saat document.hidden; klik tile / ubah switch menjalankan satu panggilan "catat saja" (0, 0) supaya comp yang sudah ada tidak ikut di-resize. (2) refresh Quick Comp Edit 700 -> 2000 ms + gate document.hidden. (3) Keyframe Timing: pointer di luar hanya tiap tick ke-3 (1,5 detik) + gate document.hidden; drag di dalam box tetap 500 ms. (4) registerKeyEventsInterest 5 detik: istirahat saat document.hidden.
  - Efek samping: auto-resize comp baru bisa telat sampai 2,5 detik; field Quick Comp Edit dan Keyframe Timing ter-update lebih lambat saat pointer di luar panel.
  - Files: js/main.js (?v=104), js/mt-hotkeys.js (?v=10), html/index.html, README.txt. Versi tidak diubah.
  - Uji: node --check lolos. Belum diuji di After Effects asli.

cursorFix-L (kursor berkedip: tidak ada timer yang memanggil After Effects lagi, panel bereaksi pada klik dan pointer masuk)
  - Laporan (lewat /caveman): kursor masih berkedip. Penyebab terkait: "Keep for new comps" (Quick Comp Edit) tetap memanggil host walau user di tab Tools; solusi lama = pindah dari tab Quick Comp Edit dan tutup kotak Keyframe Timing atau island. Permintaan: deteksi otomatis saat user mengklik fitur (tab Tools, Quick Comp Edit), tanpa polling.
  - Perubahan (js/main.js ?v=105): hub kecil "Act" (listener pointerdown capture + event mt-motion-state, satu setTimeout 200 ms per aksi). (1) ResPin: setInterval dihapus; komp baru dicek satu kali saat user mengklik di panel atau pointer masuk panel (tick(false, true) melewati gate pointer), lalu diberi ukuran pin. (2) Quick Comp Edit: setInterval 2 detik dihapus; kolom di-refresh satu kali saat pointer masuk panel atau klik di dalam kartu itu (tidak menimpa kolom yang sedang diketik). Salinan di island ikut. (3) Keyframe Timing: timer 500 ms hanya bekerja saat drag di kotak (mt-scrubbing); saat diam nol panggilan; satu refresh saat pointer masuk atau klik di kotak.
  - js/mt-hotkeys.js (?v=11): timer registerKeyEventsInterest 5 detik dihapus; daftar tombol dikirim ulang satu kali saat pointer keluar panel (selain event focus, mouseenter, visibilitychange yang sudah ada).
  - Efek samping: seleksi layer atau playhead di After Effects tidak ter-update sendiri; field baru ter-update setelah klik atau pointer masuk. Auto-resize comp baru terjadi saat user kembali ke panel (klik atau pointer masuk), bukan sesaat setelah comp dibuat.
  - Files: js/main.js, js/mt-hotkeys.js, html/index.html, README.txt. Versi tidak diubah. node --check lolos. Belum diuji di After Effects asli.

narrow-fit (kotak warna Color Palette tidak gepeng lagi saat panel dikecilkan; tab lain diaudit)
  - Laporan (lewat /caveman /frontend-design): di tab Color Palette kotak warna jadi gepeng (tipis dan tinggi) saat panel dikecilkan. Minta semua tab dicek dan diperbaiki.
  - Penyebab: css/mt-palette-ui.css memakai baris flex (flex: 1 1 0, min-width: 0) untuk strip swatch, jadi saat panel sempit semua kotak ikut menyusut jadi sliver. Terukur di panel 200 px: 47 kotak lebar sekitar 12 px, tinggi 45 px.
  - Perbaikan Color Palette: .cp-strip jadi grid (repeat(auto-fit, minmax(2.7rem, 1fr))), kotak minimal 2.7rem lalu turun ke baris baru. Strip Labels minimal 4.2rem (class cp-strip-lab di js/main.js). Efek lebar saat hover diganti scale 1.06 (lebar kotak tidak berubah lagi). Sudut membulat sama untuk semua kotak. Kotak ghost dan tile "+" ikut tinggi 2.8rem. Hasil ukur: kotak Saved dan Labels minimal 46 px dan 73 px di panel 260-380, tinggi tetap 45 px.
  - Perbaikan lain di tab yang sama: tombol Curated / Saved / Image / Labels turun jadi 2 baris saat sempit (grid auto-fit minmax(4.4rem, 1fr)), thumb putih mengikuti kotak tombol aktif lewat offsetLeft/Top/Width/Height (js/main.js, moveSegInd + ResizeObserver, hanya layout, tidak memanggil host). Baris hero (HEX + tombol salin dan tambah) boleh membungkus, tombol turun ke baris kedua di kanan.
  - Audit tab lain (Chromium headless, CEP tiruan, lebar 200 / 260 / 380 / 520 / 900, kartu dibuka semua): (1) Shape: .sh-grid 4 kolom tetap membuat tile jadi pil tinggi tipis di panel sempit; kini repeat(auto-fill, minmax(3.6rem, 1fr)) (css/mt-shape.css). (2) Animation Presets: tombol toolbar Preset Folder terpotong ("Save as P...", "Refr..."); kini flex-basis 6.5rem dengan teks membungkus, tombol turun ke baris berikutnya (css/mt-presets-tidy.css). (3) Animator Text: tombol Import from layer dan Reset kini membungkus dan tidak jadi gumpalan bulat (css/mt-fit-narrow.css, baru). (4) Tools > Export GIF > Background: teks "Transparent" bertabrakan dengan "White"; kini kelas chips-wide (minmax 5.6rem) di js/main.js dan css/mt-fit-narrow.css.
  - Hasil audit tanpa temuan: Easy Layer, Expression Code, Quick Comp Edit (di 200 px beberapa kolom waktu terpotong sedikit, belum diubah), grid ikon Compact di Tools (sudah auto-fill dengan aspect-ratio persegi). Tab Curve (iframe neucurve) tertahan layar loading di CEP tiruan, jadi tidak diuji.
  - Catatan: melompat dari 3 kolom ke baris baru memberi baris tidak penuh (misalnya 4 + 2 kotak); lebar kotak tetap sama, bukan melebar.
  - Files: css/mt-palette-ui.css (?v=4), css/mt-shape.css (?v=9), css/mt-presets-tidy.css (?v=3), css/mt-fit-narrow.css (baru, ?v=1), js/main.js (?v=107), html/index.html, README.txt. Versi tidak diubah. node --check lolos. Tanpa error halaman di uji render. Belum diuji di After Effects asli.
  - Uji ukuran (wajib untuk UI baru): kecilkan panel dari sekitar 200 px sampai lebar penuh; tidak boleh ada kotak gepeng, scroll horizontal, atau teks tombol terpotong.

palette-chips-small (kotak warna Color Palette diperkecil, hover melebar dan kotak sebelah bergeser)
  - Permintaan (lewat /caveman /frontend-design, screenshot kotak 44 px membungkus 5 + 1): kotak lebih kecil, dan saat kursor di atas kotak warna, kotak itu melebar dan kotak di sebelahnya bergeser.
  - Perubahan css/mt-palette-ui.css (?v=5): strip kembali baris flex yang membungkus (flex-wrap). Kotak tinggi 1.9rem (tadinya 2.8rem), flex: 1 1 0 dengan min-width 1.9rem (strip Labels 3.2rem), jadi tidak pernah jadi sliver. Hover/fokus/menu terbuka = flex-grow 3.2 (kotak melebar, tetangga menyempit dan bergeser, kurva pegas 0.42 detik), label HEX muncul. Hanya layout, tanpa panggilan host.
  - Panel sempit: baris penuh tidak punya ruang tumbuh, jadi media query membuat baris genap (3 per baris di bawah 338 px, 2 per baris di bawah 201 px; strip Labels 2 per baris di bawah 341 px) dan hover memakai scale 1.08. Tanpa kotak sendirian yang melebar. Diuji di lebar 200 / 260 / 300 / 310 / 320 / 340 / 380 / 700: baris 2+2+2, 3+3, atau 6 sejajar; hover 380 px: kotak 30 px menjadi 74 px.
  - Files: css/mt-palette-ui.css, html/index.html, README.txt. Versi tidak diubah. Belum diuji di After Effects asli.

palette-chips-square (kotak warna Color Palette: ukuran normal persegi, saat kursor di atas kotak itu melebar dan kotak sesudahnya di baris yang sama bergeser)
  - Permintaan (lewat /caveman /frontend-design): ukuran normal kotak persegi, lalu saat kursor ada di kotak, kotak melebar. Sebelumnya kotak melar mengisi baris (flex: 1 1 0), jadi tidak persegi.
  - Perubahan css/mt-palette-ui.css (?v=6): kotak tetap 1.9rem x 1.9rem (flex: 0 0 auto). Hover, fokus keyboard, atau menu terbuka: lebar jadi 3.6rem (strip Labels 5.4rem), label HEX atau nama muncul. Media query pecah 3 dan 2 per baris dan scale hover dihapus; tidak perlu lagi karena kotak tidak pernah jadi sliver.
  - Tanpa re-wrap: kotak yang melebar membatalkan tambahan lebarnya dengan margin-right negatif, jadi susunan baris tidak berubah. Kotak sesudahnya di baris yang sama bergeser lewat transform (.cp-shift). Strip menyisakan ruang kosong di tepi kanan sebesar tambahan itu (padding-right), jadi kotak yang bergeser tidak keluar panel.
  - js/mt-palette-hover.js (baru, ?v=1): pasang dan lepas .cp-shift saat mouseover, mouseout, focusin, focusout, dan perubahan class is-menu-open. Hanya layout, tanpa panggilan host dan tanpa timer.
  - Uji (Chromium headless, halaman uji dengan CSS asli, 14 kotak): lebar panel 200, 260, 330, 380. Ukuran normal 30 px persegi. Hover tiap kotak satu per satu: lebar jadi 58 px, posisi semua kotak (left, top) tidak berubah, tepi kanan terjauh tidak melewati panel. Tangkapan layar dicek (kotak terakhir di baris, hex tampil).
  - Belum diuji di After Effects asli, dan belum diuji dengan strip Labels di halaman asli (hanya di halaman uji).
  - Files: css/mt-palette-ui.css, js/mt-palette-hover.js, html/index.html (?v=), README.txt. Versi tidak diubah.

palette-chips-shift-fix (kotak sebelah tidak bergeser saat kotak warna melebar: kotak menumpuk)
  - Laporan (lewat /caveman /frontend-design): kotak di sebelahnya harus bergeser memberi ruang untuk kotak yang melebar.
  - Penyebab (terukur): di palette-chips-square js/mt-palette-hover.js memasang .cp-shift, tetapi MutationObserver (perubahan class) memanggil settle() yang langsung menghapus semua .cp-shift. Hasilnya kotak melebar menumpuk di atas tetangga (kotak 3: 115 sampai 173 px, kotak 4 tetap di 150 px). Uji lama tidak menangkapnya karena hanya memeriksa posisi layout, bukan posisi visual.
  - Perbaikan js/mt-palette-hover.js (?v=2): settle() memilih kotak menu-terbuka, atau kotak :hover, atau kotak :focus, dan hanya menghapus bila tidak ada. Kelas hanya diubah bila statusnya berbeda (add/remove pada token yang sama tetap membuat catatan mutasi dan membuat observer berputar tanpa henti; ini sempat membekukan halaman uji).
  - Uji (Chromium headless, halaman uji, 14 kotak, hover tiap kotak, lebar 200/260/330/380): tetangga di baris yang sama bergeser tepat selebar tambahan (kotak 3 melebar 115/58, kotak 4 pindah 150 ke 177, jarak 4 px tetap), 0 tumpang tindih, posisi layout tidak berubah, tepi kanan terjauh tidak melewati panel, .cp-shift 0 setelah kursor keluar.
  - Belum diuji di After Effects asli. Versi tidak diubah.

palette-chips-fit-center (kotak warna Color Palette terlalu kecil: kini persegi, mengisi baris, dan rata tengah)
  - Laporan (lewat /caveman /frontend-design, screenshot 6 kotak 29 px rapat ke kiri dengan sisa kosong di kanan): ukuran kotak terlalu kecil, buat pas ke tengah.
  - Perubahan css/mt-palette-ui.css (?v=7): strip rata tengah (justify-content: center), ukuran kotak dari variabel --cp-w dan --cp-wh (cadangan 2.6rem dan 5rem; Labels hover 6.4rem). Kotak yang melebar bertambah ke dua sisi sama besar: margin kiri dan kanan negatif (layout tetap), kotak sebelum bergeser ke kiri setengah tambahan (.cp-shift-l), kotak sesudah ke kanan setengah tambahan (.cp-shift-r), hanya lewat transform. Strip menyisakan padding kiri dan kanan setengah tambahan, jadi baris tetap simetris dan tidak keluar panel.
  - js/mt-palette-hover.js (?v=3): fit() menghitung ukuran per strip dari lebar strip (ResizeObserver, rAF satu kali, tanpa host call). Jumlah kotak per baris dipilih agar baris terisi rata (6 kotak = 6 per baris, atau 3+3 di panel sempit), ukuran mendekati 44 px, batas 30 sampai 60 px. Tambahan hover 0.9 x lebar kotak (Labels 1.4 x).
  - Uji (Chromium headless, halaman uji, 6 kotak, lebar 380/300/260/200): kotak persegi 52.2/40.5/34.7 px dan 49.2 px (3+3 di 200 px), margin kiri sama dengan margin kanan, hover tiap kotak: 0 tumpang tindih, kotak lain tidak berubah posisi layout, tepi hover tepat di batas panel (tidak melewati), .cp-shift bersih setelah kursor keluar. Tangkapan layar dicek.
  - Belum diuji di After Effects asli, dan strip Saved/Image dengan jumlah kotak lain hanya diuji lewat aturan pemilihan di kode (belum di halaman asli). Versi tidak diubah.

palette-seg-even (tombol Curated / Saved / Image / Labels turun 3 + 1 saat panel sempit, kini 2 + 2)
  - Laporan (lewat /caveman /frontend-design, screenshot 3 tombol di atas dan Labels sendirian di bawah): layout menu aneh, buat bagus.
  - Penyebab: css/mt-palette-ui.css memakai grid repeat(auto-fit, minmax(4.4rem, 1fr)); panel sekitar 294 px muat 3 kolom, jadi tombol ke-4 turun sendirian.
  - Perubahan css/mt-palette-ui.css (?v=8): .cp-seg 2 kolom sama lebar; mulai lebar panel 270 px (@media min-width) 4 kolom dalam satu baris. Tidak pernah 3 + 1. Thumb aktif tetap mengikuti tombol lewat moveSegInd + ResizeObserver (js/main.js, tanpa perubahan).
  - Uji (Chromium headless, halaman uji dengan panel-refinements.css dan mt-palette-ui.css, lebar 180 sampai 520): 180/200/230/269 px = 2 + 2 (tombol 70 sampai 115 px); 270/294/330/380/520 px = 1 baris 4 tombol (57 sampai 119 px), tidak ada teks terpotong. Thumb tidak diuji karena butuh JS main.js. Belum diuji di After Effects asli. Versi tidak diubah.

animation-presets-new-layout (tab Animation Presets memakai layout baru dari desain "Animation Presets: new layout")
  - Permintaan (lewat /caveman /frontend-design): terapkan desain Animation Presets (mockup + spesifikasi di point-multitool.md, bagian arsip).
  - Layout baru, atas ke bawah: baris folder (nama folder + jumlah folder, klik = ganti folder, path lengkap di tooltip) + tombol Refresh + tombol More (Select folder, Import, Save as preset, Check support); kolom cari; satu baris chip folder (All, tiap folder, Ungrouped) yang bisa digeser ke samping dengan pil aksen yang meluncur; SATU daftar datar untuk chip terpilih (tag nama folder di tampilan All); bar Apply melayang di bawah (nama preset, "To N layers: nama layer", tombol Apply) yang naik setelah preset dipilih.
  - Judul tab tetap di header panel (panel-head), jadi baris atas tidak mengulang judul; teks petunjuk lama pindah ke satu baris hint di atas daftar (hilang saat preset dipilih).
  - Fitur lama tetap: pilih folder, Refresh (plus tombol Refresh melayang saat scroll, naik di atas bar bila bar terbuka), Import dan drop file ke chip folder atau baris, Save as preset, Check support (bar dan filter di bawah chip), favorit (titik tiga di baris, tekan lama), reveal, delete dua klik, Last used, preset terbaru ditandai, drag baris ke dynamic island, favorit di urutan atas.
  - Perilaku baru: klik baris = pilih (klik lagi atau Esc = batal), Enter/Spasi untuk keyboard. Apply lewat bar (tombol Apply per baris dihapus). Setelah sukses: cincin aksen + label "Applied" 1,7 detik; gagal: toast, tombol kembali ke Apply. Chip menampilkan jumlah mengikuti pencarian dan filter support.
  - Host: fungsi baru PRE_selInfo (jsx/host.jsx) hanya membaca jumlah dan nama layer terpilih. Dipanggil SEKALI saat preset dipilih, saat tab dibuka dengan pilihan tersisa, setelah Apply, dan saat pointer masuk panel (maks. satu per 400 ms). Tanpa timer atau polling (aturan kursor berkedip).
  - Animasi (transform dan opacity saja): blok atas naik berurutan saat tab dibuka, pil meluncur ke chip baru, 8 baris pertama naik berurutan saat ganti folder, tint pilihan membesar, bar naik, tekan Apply scale .94 + cincin. Settings > Animations off mematikan semuanya (OS reduce-motion tetap diabaikan, sesuai kebijakan style.css).
  - Layout manager: flex kolom/baris, margin (tanpa gap), min-width: 0 pada teks, bar sticky di dock, tanpa inset/optional chaining/container query. Di bawah 300 px tag folder dan jumlah folder disembunyikan; di bawah 260 px bar menumpuk (nama di atas, Apply penuh di bawah).
  - Files: js/main.js (?v=108; Presets.render ditulis ulang bagian tampilan, logika host sama), css/mt-preset-layout.css (baru ?v=1), jsx/host.jsx (PRE_selInfo), html/index.html. Tidak lagi dipakai (dibiarkan): aturan .preset-toolbar di css/mt-presets-tidy.css, kartu folder .preset-folder di css/style.css. Versi tidak diubah.
  - Uji (Chromium headless, CEP tiruan, daftar 26 preset 8 folder): chip dan jumlah benar, pilih chip CC = 7 baris, pilih baris = bar "Radial Pop / To 1 layer: Text 1", Apply = PRE_apply + "Applied" + badge Last used, menu More terbuka, pencarian "glow" = 2 baris dan jumlah chip ikut, kosong = pesan, favorit naik ke atas, Esc membatalkan pilihan, pindah tab lalu kembali = chip dan pilihan tetap (chip digulir ke tempatnya), lebar 200/260/340/520 tanpa scroll horizontal dan tanpa elemen keluar panel, 0 panggilan host saat diam 3,5 detik. Belum diuji di After Effects asli (drop file ke chip, Check support, dan PRE_selInfo belum dijalankan di host nyata).

presets-folder-dropdown (tab Animation Presets: chip folder jadi dropdown, nama preset di Rounded Text Container)
  - Permintaan (lewat /caveman /frontend-design): All / Build Zalf / folder lain jadi dropdown supaya mencari folder tidak perlu geser kanan kiri; nama preset dibuat terbaca penuh (Rounded Text Container). Preview live disetujui lalu "terapkan".
  - Dropdown (js/main.js ?v=109, css/mt-preset-layout.css ?v=2): satu tombol "Folder | nama | jumlah | panah" selebar panel. Menu: kolom "Find folder", All, folder-folder, Ungrouped; centang di folder aktif, jumlah preset ikut pencarian dan filter, folder tanpa hasil redup; menu digulir ke atas bawah (maks 13,5rem), tidak pernah ke samping. Keyboard: panah atas/bawah, Enter di kolom cari, Esc. Klik di luar menutup. Pilih folder = daftar berganti, baris naik berurutan seperti sebelumnya.
  - Chip lama tetap ada di DOM tetapi tersembunyi (#preset-chips) sebagai sumber data (kunci, nama, jumlah, status terpilih), jadi hitung jumlah, pencarian, filter support, dan simpan pilihan folder saat pindah tab tidak berubah. Pil aksen yang meluncur dan ResizeObserver chip dihapus (placePill).
  - Drop file untuk import: tetap lewat tray tile dan baris (tray muncul saat file diseret). Drop langsung ke chip folder tidak ada lagi karena chip tersembunyi.
  - Rounded Text Container: .pz-nm kini kotak berlatar bulat (radius 0,8rem), nama turun ke baris berikutnya tanpa titik-titik. Nama folder (tampilan All) pindah ke baris kedua di dalam kotak (atribut data-g + ::after; textContent nama tidak berubah, jadi bar Apply dan drag tetap memakai nama bersih). Kotak berubah warna saat hover dan saat dipilih. Nama di bar Apply juga boleh turun baris.
  - Layout manager: flex, margin tanpa gap, min-width: 0, tanpa inset/optional chaining. Animasi menu transform + opacity; Settings > Animations off mematikan semuanya. Di bawah 300 px label "Folder" disembunyikan.
  - Uji (Chromium headless, CEP tiruan, 24 preset, 10 folder + Ungrouped): tombol All 24, menu 12 opsi, ketik "sh" = 1 opsi, pilih Build Zalf = tombol "Build Zalf 4" dan 4 baris, menu menutup, nama 69 huruf = 3 baris tanpa terpotong (78 px), keyboard buka/pilih (Glow & Light), Esc dan klik luar menutup, pencarian "glow" = All 3, Glow & Light 3, folder lain 0 dan redup, pilih baris = bar Apply terbuka, lebar 200/260/340/520: 0 scroll horizontal, 0 elemen keluar panel, 0 error JS. Tangkapan layar dicek.
  - Belum diuji di After Effects asli (Check support, drop file ke tray, PRE_selInfo asli). Versi bundle tidak diubah.

keyframe-timing-auto-fix (kotak Keyframe Timing di tab Tools, mode Auto terasa aneh)
  - Laporan (lewat /caveman /frontend-design): fitur "Keyframe Assistant" di tab Tools, bagian Auto aneh, minta mode Auto diperbaiki. Yang ditemukan adalah kotak "Keyframe Timing" (mode Auto / Start / End / Stretch). Tafsiran "aneh" dari pengujian, belum dikonfirmasi user.
  - Temuan (terukur di Chromium headless, CEP tiruan): (1) angka waktu terpotong ("0:02:" bukan "0:02:12") karena tombol playhead 28 px memakan lebar di kartu sekitar 248 px; (2) tombol playhead Start dan End selalu mati di semua mode (editS dan editE selalu false), jadi tombol mati yang terlihat seperti bisa diklik; (3) di Auto angka Start adalah playhead lama: setelah playhead digeser di After Effects angka tetap sampai pointer masuk panel lagi (tanpa polling sesuai aturan cursorFix-L); (4) saat keyframe pertama sudah di playhead, Apply hanya menampilkan toast galat.
  - Perbaikan (js/main.js ?v=110, css/mt-keyframes.css ?v=4): tombol playhead pindah ke baris label "Start" (22 px; Material 28 px), kolom waktu selebar penuh dan tidak terpotong. Tombol hanya muncul di Auto dan fungsinya "Read the playhead again" (KT_playhead + KT_state, SATU panggilan per klik). Di Start, End, Stretch tombol disembunyikan. Tombol End dihapus (tidak pernah aktif). Auto membaca playhead sekali lagi saat jendela panel mendapat fokus (event focus, tanpa timer). Catatan Auto diganti: "The first keyframe goes to the playhead and the length stays. Moved the playhead? Press the playhead button to read it again." Bila keyframe pertama sudah di playhead, catatan berubah menjadi "The first keyframe is already at the playhead. Move the playhead, then press the playhead button." Apply tetap aktif (host KT_apply tetap memakai waktu playhead asli saat Apply, tidak terpengaruh angka panel yang lama).
  - Panel sempit (viewport 300 px ke bawah): Start dan End jadi satu kolom.
  - Host (jsx/host.jsx KT_apply, mode auto) tidak diubah: keyframe pertama ke playhead, panjang tetap, bulat ke frame, banyak layer bergeser sama jauh.
  - Uji (Chromium headless, CEP tiruan, 3 keyframe 1 s sampai 3 s, playhead 2,5 s): Start 0:02:12 End 0:04:12 tidak terpotong; playhead digeser ke 5 s tanpa panggilan = angka tetap 0:02:12 (sengaja, tanpa polling); klik tombol playhead = 0:05:00 (KT_playhead + KT_state); event focus jendela = 0:07:00 (KT_state); playhead di keyframe pertama = catatan "already at the playhead"; mode Start / End / Stretch: tombol tersembunyi, angka 0:00:00 sampai 0:02:00, 0:07:23 sampai 0:09:23, 0:00:00 sampai 0:09:23; Apply mengirim KT_apply; lebar 200 px satu kolom tanpa teks terpotong; 0 error JS. Tangkapan layar dicek (tema Material You).
  - Belum diuji di After Effects asli (KT_apply memindahkan keyframe asli, event focus di panel CEP). Versi bundle tidak diubah.

keyframe-timing-rename-stretch-graph (Keyframe Timing: "Auto" diganti "Playhead"; Stretch menjaga bentuk graph)
  - Permintaan (lewat /caveman): ubah nama "Auto" jangan Auto; di Stretch, apakah graph tetap saat keyframe memanjang?
  - Nama: tombol mode "Auto" menjadi "Playhead" (js/main.js ?v=110, tooltip Reset ikut). Nilai internal tetap "auto" (host dan simpanan tidak berubah). Nama "Playhead" dipilih saya karena cocok dengan perilakunya (keyframe pertama ke playhead); user belum menyebut nama lain.
  - Temuan graph (dari kode jsx/host.jsx, _ktCapture dan _ktPut): sebelumnya ease dipasang kembali PERSIS seperti asal (speed dan influence tidak diubah). Saat Stretch memanjang atau memendek, nilai antar keyframe tetap tetapi waktunya berubah, jadi speed (satuan per detik) yang sama membuat bentuk kurva berubah (terlalu curam atau terlalu landai). Jadi graph TIDAK tetap.
  - Perbaikan jsx/host.jsx: _ktScaleEase dan parameter sc pada _ktPut. Saat Stretch (dan saat Start / End memulihkan panjang asli setelah Stretch) speed tiap ease dibagi faktor waktu (panjang baru / panjang lama), influence (%) tetap, sama seperti Alt-drag di timeline After Effects. Pemindahan biasa (Playhead, Start, End tanpa pemulihan) tetap memasang ease persis seperti semula. Tangen spasial (path posisi) tidak bergantung waktu, tidak diubah. Bila KeyframeEase gagal dibuat, ease asli dipasang (tanpa skala) agar keyframe tidak hilang.
  - Uji unit (node, KeyframeEase tiruan): x2 -> speed 100 jadi 50, influence 33 tetap; x0,5 -> 200; tanpa skala -> 100; 3 dimensi x4 -> 10 jadi 2,5, 0 tetap 0, influence di bawah 0,1 dipaksa 0,1; host.jsx lolos cek sintaks; UI: label Playhead / Start / End / Stretch, Apply mengirim mode "auto", 0 error JS.
  - Batas: key di batas rentang yang bertetangga dengan keyframe tidak terpilih ikut diskala speed-nya, jadi segmen ke tetangga itu bisa sedikit berubah (After Effects asli juga begitu). Belum diuji di After Effects asli. Versi bundle tidak diubah.

keyframe-timing-ease-second-pass (Keyframe Timing: ease dipasang ulang setelah semua keyframe ada, dengan cek baca-balik)
  - Laporan uji (After Effects, Multi_Tool_5.zip): Stretch pada Scale, Value graph, handle berubah.
  - Kurva ease dicek numerik: waktu x3 dan speed dibagi 3 dengan influence tetap memberi bentuk Value graph yang sama persis (hanya melebar). Jadi dugaan: After Effects mengubah ease sebuah keyframe saat tetangganya belum ada atau baru ditambahkan (keyframe dipasang satu per satu).
  - Perbaikan jsx/host.jsx: fungsi baru _ktEaseFor, _ktEaseDiff, _ktFixEases. Setelah SEMUA keyframe sebuah properti terpasang, setiap ease (speed dibagi faktor waktu, influence tetap) dipasang lagi, lalu dibaca kembali. Keyframe Auto Bezier dilewati (After Effects menghitung sendiri). Ease masuk keyframe pertama dan ease keluar keyframe terakhir tidak dicek (tidak punya segmen).
  - Diagnosa: bila ease hasil baca-balik masih beda lebih dari 1 persen dari yang diminta, toast Apply menambah "Ease check: N key ease(s) differ ... key X: want in speed/influence out ..., got ...". Bila toast tidak memuat teks itu, ease sudah sesuai permintaan. Data juga ada di hasil host (easeBad, easeWorst, easeNote).
  - Host KT_apply lain tidak diubah. Versi tidak diubah.
  - Uji: node --check lolos; uji unit dengan KeyframeEase tiruan: AE jujur = 0 beda; AE menimpa ease = terdeteksi dengan catatan. Belum diuji di After Effects asli.

keyframe-timing-mode-redesign (Keyframe Timing: mode Playhead / Start / End / Stretch didesain ulang; keterangan di semua tab dihapus)
  - Permintaan (lewat /caveman /frontend-design, 2 screenshot): ubah desain Playhead, Start, End, Stretch; hapus keterangan di setiap tab panel; hapus keterangan di fitur Keyframe Timing.
  - Keterangan tab: baris teks di bawah judul panel (html/index.html p#panel-hint dan js/main.js yang mengisinya) dihapus untuk semua tab, termasuk "Click to create a layer. Right-click a tool to set a custom image." di Easy Layer. Baris petunjuk "Select a layer, pick a preset, then click Apply." di tab Animation Presets (p#preset-hint) ikut dihapus. Teks hint di konfigurasi TABS (js/main.js) tidak dipakai lagi dan dibiarkan.
  - Keyframe Timing: semua kalimat penjelasan mode (NOTES, NOTES_RESTORE) dan "Select keyframes in the timeline. Their range shows up here." dihapus. Baris catatan (p#kt-note) kini tersembunyi dan hanya muncul untuk peringatan: "Starts before 0:00:00.", "Already at the playhead.", dan pesan galat dari host (st.msg). Tooltip tombol tidak diubah.
  - Desain mode (css/mt-keyframes.css ?v=5, js/main.js ?v=111): empat ubin; tiap ubin berisi glyph timeline kecil (garis putus = rentang, belah ketupat = keyframe, garis tegak = playhead atau In / Out layer) dan namanya. Terpilih = lapisan aksen yang memudar masuk (::before opacity) + ikon membesar sedikit (transform). Lebar panel 300 px ke atas: 4 sebaris; sempit: 2 + 2 (tidak pernah 3 + 1). Layout grid minmax(0, 1fr), label ellipsis, tanpa gap, tanpa inset. Animasi hanya transform dan opacity, mati dengan Settings > Animations off. Material You: ubin tonal, terpilih = secondary container.
  - Tanpa panggilan host baru, tanpa timer. Radio input name="kt-mode" tetap (keyboard dan pembaca layar).
  - Uji (Chromium, halaman uji dengan CSS asli): lebar 200 / 260 / 300 / 380 / 520 tanpa scroll horizontal, label tidak terpotong, 2 + 2 di 200 dan 260, 4 sebaris di 300 ke atas, tanpa error halaman. node --check main.js lolos. Belum diuji di After Effects asli; Material You belum dilihat.

palette-chips-fit-stable (Color Palette: kotak warna tidak lagi loncat 1 baris / 2 baris)
  - Laporan (screenshot tab Color Palette, panel sekitar 237 px): ukuran kotak warna tiba-tiba jadi 2 baris, lalu tiba-tiba jadi 1 baris.
  - Penyebab (diukur, Chromium, halaman asli dengan CEP tiruan, lebar panel disapu naik lalu turun): ukuran kotak saat istirahat (--cp-w) berubah dari js/mt-palette-hover.js, tetapi lebar dan margin kotak punya transisi 0,34 detik untuk efek hover. Sesudah panel diubah ukurannya kotak masih lebar selama 0,34 detik, jadi baris sempat membungkus jadi 2 atau 3 baris lalu kembali ke 1 baris. Pada lebar yang sama hasilnya beda tergantung arah resize (naik atau turun): 8 lebar tidak cocok pada uji.
  - Perbaikan: js/mt-palette-hover.js (?v=4) memasang kelas cp-fitting di strip saat ukuran istirahat baru dipasang dan melepasnya sesudah dua frame (requestAnimationFrame, bukan timer, tanpa panggilan host). css/mt-palette-ui.css (?v=9): kelas itu mematikan transisi kotak. Hover tidak berubah.
  - Ukuran: MIN_W 30 menjadi 32, MAX_W 60 menjadi 48 (WANT_W 44 tetap). Strip 6 kotak: 3 + 3 dengan kotak sampai 48 px di bawah lebar strip 300 px, 1 baris 6 kotak (40 px ke atas) mulai 300 px. Tidak ada kotak 30 px lagi. Konstanta di js/mt-palette-hover.js (var GAP, MIN_W, MAX_W, WANT_W).
  - Uji: sapuan lebar panel 300 sampai 518 px (naik dan turun, tunggu 120 ms): 0 ketidakcocokan jumlah baris, satu perpindahan 3 + 3 ke 1 baris, tanpa error halaman. node --check lolos. Belum diuji di After Effects asli.

palette-chips-tab-switch-fit (Color Palette: kotak warna kecil setelah pindah tab, besar setelah panel diubah ukurannya)
  - Laporan: pindah tab lalu kembali ke Color Palette = kotak kecil; ubah ukuran panel = kotak jadi besar.
  - Penyebab (direproduksi di Chromium, halaman asli, CEP tiruan): js/mt-palette-hover.js hanya menjadwalkan fit() bila perubahan DOM terjadi di dalam .cp-root. Saat tab dibuka, seluruh .cp-root ditambahkan langsung ke panel, jadi fit() tidak jalan dan kotak memakai ukuran cadangan CSS (2.6rem = 41,6 px, --cp-w kosong). Resize baru memicu ResizeObserver dan ukuran benar (48 px).
  - Perbaikan: js/mt-palette-hover.js (?v=5): pengamat DOM juga menjadwalkan fit() bila node yang ditambahkan adalah atau memuat .cp-root / .cp-strip (hasStrip). Tanpa panggilan host, tanpa timer baru.
  - Uji: buka tab, pindah ke Expression Code dan kembali 3 kali: --cp-w terisi (48px) setiap kali tanpa resize; sapuan lebar panel tetap 0 ketidakcocokan; tanpa error halaman. Belum diuji di After Effects asli.

split-text-dropdown-delete-names-labels (Tools > Split Text: dropdown Character / Word / Lines, Delete original, nama dan warna label berbeda)
  - Permintaan (lewat /caveman /frontend-design): di Split Text buat dropdown Character, Word, Lines; beri centang Delete original; beri nama yang berbeda dan warna layer label yang berbeda saat Apply supaya tidak bingung.
  - UI (js/main.js ?v=112): chip radio diganti dropdown "Split by" (select.select, otomatis memakai menu bertema js/mt-select.js) dengan Character, Word, Lines; chip centang "Delete original" (tidak tercentang = perilaku lama, original dinonaktifkan). Apply mengirim TOOLS_splitText(mode, delOrig). Hotkey baru "Split text into lines" (js/mt-hotkeys.js ?v=12).
  - Host (jsx/host.jsx TOOLS_splitText): mode "line" memecah teks per baris keras (Enter, Shift+Enter,  ); baris kosong tidak jadi layer tetapi tetap dihitung nomornya. Pengukuran memakai Range Selector Based On = Lines (nilai 4). Bila baris membungkus di dalam kotak teks (nomor baris AE tidak cocok dengan teks), layer itu dilewati dan toast memberi tahu.
  - Nama: potongan "<nama> | Char 01 "H"", "<nama> | Word 01 Hello", "<nama> | Line 01 <teks, maks 24 huruf>"; controller "<nama> | Controller"; original yang dipertahankan "<nama> | Original (hidden)".
  - Warna label: tiap Apply (dan tiap layer sumber) memakai warna berikutnya dari daftar Green, Blue, Orange, Purple, Aqua, Pink, Yellow, Fuchsia, Sea Foam, Cyan, Peach, Lavender (urutan disimpan di $.global.__splitLabelN selama sesi After Effects), melewati warna label layer sumber. Controller selalu Sandstone. Toast menyebut nama warnanya.
  - Delete original: layer sumber dihapus setelah potongan dibuat. Bila transform layer sumber beranimasi (keyframe atau expression), layer sumber tetap dipertahankan (nonaktif) supaya animasi tidak hilang, dan toast memberi tahu. Layer terkunci: tidak dihapus, dinonaktifkan.
  - Uji: node --check lolos; uji logika dengan layer tiruan (nama, label berputar, delete, original beranimasi tetap); UI dirender di Chromium (lebar 230 dan 380, dropdown terbuka, tanpa scroll horizontal, tanpa error). Belum diuji di After Effects asli: mode Lines (Range Type2 = 4, hitungan baris kosong), warna label, dan penghapusan.

neucurve-value-label (NeuCurve: value label lebih bagus)
  - Permintaan (lewat /caveman /frontend-design): perbagus value label di tab NeuCurve. Tafsiran saya: label angka di samping handle yang ditahan ("0.46, 0.04") dan pill nilai di bawah grafik ("0.42, 0.00, 0.58, 1.00", klik = salin).
  - Label handle (neucurve/nc-valuelabel.js baru, neucurve/nc-valuelabel.css baru, dimuat setelah nc-fix27.css dan nc-handle.js): teks SVG tidak bisa punya latar, jadi sebuah <rect class="nc-vl-bg"> bulat (rx setengah tinggi, tepi warna UI Color, bayangan lembut) disisipkan tepat sebelum teks dan ukurannya mengikuti getBBox() teks. Teks: 10,5 px tebal, angka tabular, putih. Muncul dengan transform + opacity (0,16 detik); rect dibuat saat handle ditahan dan dihapus saat dilepas. Hanya layout, tanpa panggilan host, tanpa timer (satu requestAnimationFrame per perubahan). Bila skrip tidak jalan, teks tetap tampil dengan garis tepi gelap.
  - Pill nilai: latar gradasi gelap, bayangan dalam tipis, huruf 12 px tebal, tepi warna UI Color saat kursor di atasnya, cincin tipis saat "copied". Pengaturan "Handle labels off" (data-nc-hl="off") tetap menyembunyikan label (teks font-size 9 disembunyikan, rect ikut dihapus karena teksnya tidak ada).
  - Animasi mati dengan Settings > Animations off (data-reduce-motion).
  - Uji (Chromium, neucurve/index.html dengan CEP tiruan, skala 2x): rect 0 sebelum menekan, 1 saat handle ditahan dan digeser (elemen teks sama, tidak dibuat ulang tiap gerak), melingkupi teks di empat sisi, 0 sesudah dilepas, tanpa error halaman. node --check lolos. Belum diuji di After Effects asli; tema terang dan "Handle labels off" belum dilihat.

split-text-label-settings (Split Text: warna layer label bisa diatur di pengaturan Multi Tool)
  - Permintaan (lewat /caveman /frontend-design): warna layer label saat Apply Split Text bisa diatur di pengaturan Multi Tool.
  - Pengaturan: di daftar label yang sama dengan Easy Layer (jendela Pengaturan, bagian "Layer labels", sebelumnya "Easy Layer"; juga akordeon "Easy Layer Label" di panel) ada sub-judul "Split Text" dengan dua baris: "Split pieces" (Auto = warna berikutnya tiap Apply, None, atau salah satu dari 16 warna; bawaan Auto) dan "Controller null" (None atau 16 warna; bawaan Sandstone). Disimpan di kunci yang sama dengan label Easy Layer (mtx.easyLayerLabels: split-pieces, split-controller), disinkronkan ke jendela Pengaturan lewat mekanisme baris label yang sudah ada (data-label-select).
  - Apply: js/main.js (?v=113) mengirim TOOLS_splitText(mode, delOrig, pieceLabel, ctrlLabel); hotkey Split text (char / word / line, js/mt-hotkeys.js ?v=13) memakai warna yang sama lewat MTCore.splitLabels(). jsx/host.jsx: pieceLabel angka = warna tetap (0 = None), "auto" atau kosong = daftar bergilir seperti sebelumnya; ctrlLabel angka (0 = None), kosong = Sandstone; nilai di atas 16 diabaikan. Toast menyebut nama warna yang dipakai.
  - Gaya: .label-assign-head (css/mt-settings-window.css ?v=3, css/mt-fit-narrow.css ?v=2). html/settings.html dan html/index.html: teks penjelasan diperbarui.
  - Uji: node --check lolos; Chromium (halaman asli, CEP tiruan): 12 baris label + sub-judul, bawaan auto dan 15, memilih Lavender dan None tersimpan dan Apply mengirim TOOLS_splitText("char",false,5,0); uji logika host tiruan (auto, tetap, None, nilai di luar rentang). Belum diuji di jendela Pengaturan asli dan di After Effects.

neucurve-library-motion (NeuCurve: Favorites removed, New library + Import library, new Motion preview)
  - Permintaan (lewat /caveman /frontend-design): hapus menu fitur favorite; tambah menu create new library graph dan import library; buat ulang fitur show movement/preview. Jawaban user soal preview: "Panel preview gerak baru".
  - Favorites dihapus: tombol bintang di baris tool, outline kuning tekan-lama, filter "favorites only", dan hotkey Favorite on/off + Apply favorite 1-5 (neucurve/nc-quick.js v4 tinggal next/prev preset; nc-quick.css dihapus; nc-pro.js, nc-pro-settings.js, nc-icons-pro.js dibersihkan). Data lama neucurve_favs dibiarkan di localStorage, tidak dipakai.
  - Library (neucurve/nc-library.js + nc-library.css baru, assets/index.js ?v=19: satu baris window.__ncLibStore = Lr setelah Lr.subscribe): menu Preset Options punya "New library" (dialog nama, library kosong) dan "Import library" (.json: array preset hasil Export Presets, atau { name, presets:[...] }; preset tak valid dilewati dan dihitung; file bukan library = pesan galat). Dropdown library: Default + Saved + library buatan sendiri; nama penuh, lebar dropdown 92 px (74 px di kolom samping). Library aktif lewat nilai "saved" milik bundle; ganti library = snapshot store ke registry neucurve_libs lalu muat isi library lain ke store. Import Presets / Export Presets lama bekerja pada library aktif. Belum ada Rename / Delete library.
  - Motion preview (neucurve/nc-motion.js + nc-motion.css baru; nc-ball.js dan nc-ball.css dihapus): panel kecil di dalam .preview-strip-container, jadi nc-flow.js dan nc-view.js menaruhnya seperti strip lama. Kotak bergerak mengikuti kurva yang digambar (loop rest, run, rest). Properti: Move, Scale, Spin, Fade. Trail = gema kotak beberapa frame ke belakang dan, untuk Move, titik di rel tiap langkah waktu sama (titik rapat = gerak lambat). Play/Pause, drag di panggung = scrub, tombol Preview dan hotkey-nya memulai ulang, tombol durasi 0.5 / 0.8 / 1.1 / 1.6 / 2.4 s. Pilihan disimpan di neucurve_motion. Tampilan "Hide Preset Graphs": panel langsing (hanya panggung), klik = Preview. Settings > Behavior > "Motion preview" memakai kunci lama neucurve_liveBall (OFF = strip lama kembali).
  - Aturan: rAF hanya saat terlihat, hanya transform dan opacity, tanpa panggilan host, tanpa timer pemanggil host, flex + margin tanpa gap, tanpa inset / optional chaining.
  - Uji (Chromium, neucurve/index.html tanpa CEP): panel muncul, kotak bergerak mengikuti kurva, Move/Scale/Spin/Fade, pause + scrub, durasi, setelan off/on; menu punya New library + Import library; buat library, ganti library, import (objek, array, file salah), muat ulang tetap ingat; lebar 200 sampai 900 tanpa scroll horizontal (overflow 200 px di baris tool sudah ada sebelum perubahan ini). Belum diuji di After Effects asli; tema terang dan tampilan landscape asli belum dilihat.

neucurve-motion-old-strip-gone (NeuCurve: strip lama dengan bola putih tidak muncul lagi)
  - Laporan user (lewat /caveman /frontend-design, screenshot): di After Effects masih tampil strip lama (garis, isi putih, bola putih) dan putihnya tertinggal; panel Motion preview baru tidak muncul. Jawaban user: "Panel baru tidak muncul".
  - Dugaan penyebab (belum terbukti di AE): strip lama baru disembunyikan setelah skrip menyala, dan setelan lama neucurve_liveBall = "0" (bola pernah dimatikan) membuat Motion preview ikut mati, jadi strip lama tampil.
  - Perbaikan: (1) kunci setelan baru neucurve_motionPreview (default "1"); neucurve_liveBall lama diabaikan. nc-settings.js ?v=20, nc-pro-settings.js ?v=6, settings.html. (2) nc-motion.css ?v=2: isi strip lama selalu disembunyikan sejak render pertama; Motion preview OFF menyembunyikan seluruh strip (html.nc-motion-off). (3) nc-motion.js ?v=2: error di satu frame tidak mematikan loop dan dicatat di atribut html data-nc-motion-err.
  - Uji (Chromium): liveBall=0 lama tetap menampilkan panel baru dan strip lama tersembunyi; motionPreview=0 menyembunyikan strip; =1 kembali; tanpa error. Belum diuji di After Effects asli.
  - Bila panel masih tidak muncul di AE: user kirim screenshot dan nilai atribut data-nc-motion-err (bila ada), versi After Effects, dan apakah Settings > Behavior > Motion preview menyala.

neucurve-hide-presets-bottom-cut (NeuCurve: Hide Preset Graphs memotong tombol Apply dan gear di bawah)
  - Laporan user (lewat /caveman /frontend-design, screenshot): saat Hide Preset Graphs dihidupkan, baris Apply dan gear di bawah baris tool terpotong/hilang, dan gambar latar grafik berubah posisi.
  - Penyebab (direproduksi di Chromium, Curve tab di dalam panel Multi Tool, tinggi 835): bundel NeuCurve memberi .main-container height: 100vh, sedangkan body punya padding-top 50px (--mt-top-inset, ruang dynamic island, nc-theme-sync.css). Halaman jadi 885px di jendela 835px, jadi 50px bawah terpotong. Tampilan normal tidak terasa karena isinya pendek; Hide Preset Graphs membuat kotak grafik mengisi seluruh tinggi, jadi baris bawah ikut terpotong.
  - Perbaikan: neucurve/nc-theme-sync.css ?v=4 (index.html), aturan "html body .shell.shell .main-container.main-container.main-container { height: calc(100vh - var(--mt-top-inset, 0px)) }". Jendela mandiri (inset 0px) tidak berubah.
  - Uji (Chromium, 369x835 dan 369x700, CEP tiruan): sebelum, bawah action bar = 869 di jendela 835; sesudah = 819, Apply dan gear terlihat; tampilan normal tidak berubah.
  - Gambar latar: skala gambar mengikuti kotak grafik (cover). Saat kotak berubah dari 258x260 jadi 307x627, gambar uji 600x900 berubah dari lebar 282 menjadi 434 (membesar, titik tengah tetap). Itu perilaku cover yang sudah ada, tidak diubah. Bila ingin posisi gambar tetap sama di kedua tampilan, itu perubahan desain terpisah (belum dikerjakan).
  - Catatan: ZIP ini dibangun dari Multi_Tool_10.zip, yang belum memuat neucurve-preview-button-removed (nc-flow.js ?v=28, nc-motion.js ?v=3). Belum diuji di After Effects asli.

neucurve-landscape-rows-tidy (NeuCurve: baris tool dan Apply rapi di layout Landscape / Auto)
  - Laporan user (lewat /caveman /frontend-design, screenshot): di mode Auto/Landscape layout berantakan: ikon bookmark sendirian di baris kedua, ikon gear sendirian di baris paling bawah, nilai dan Apply tidak sejajar.
  - Penyebab (direproduksi di Chromium, lebar 200 sampai 340, landscape dengan Hide Preset Graphs dan tanpa): neucurve/nc-fix23.css v1 membuat dua baris tool flex-wrap bebas; pil nilai (min 96px) dan Apply (min 90px) menolak menyusut, jadi item terakhir (bookmark, gear) terlempar ke baris sendiri.
  - Perbaikan: nc-fix23.css (?v=3) dua bentuk saja. Lebar bar >= 232px: tiap baris satu garis (ikon menyusut 30 ke 24px, pil nilai dan Apply memakai sisa lebar, min 56 dan 64px). Lebar bar < 232px (.fl-compact): tiap baris dua garis rapi: ikon tersebar rata penuh lebar, lalu pil nilai selebar penuh; tombol back/middle/forward + gear tersebar rata, lalu APPLY selebar penuh. Tidak ada item sendirian. nc-flow.js (?v=28): fitBar() memasang kelas fl-compact dari lebar nyata .fl-bar lewat ResizeObserver (hanya kelas, tanpa panggilan host, tanpa timer). Portrait tidak berubah.
  - Uji (Chromium, CEP tiruan, lebar 200/230/260/290/316/340, landscape dan auto, Hide Preset Graphs menyala dan mati): tidak ada item terlempar sendirian dari 230 ke atas; di 200 kolom samping (bar 100px) lima ikon jadi 3 + 2 rata. Tangkapan layar 262 dan 330 dicek. Belum diuji di After Effects asli; tema terang belum dilihat.

neucurve-mode-rail (NeuCurve: opsi mode grafik (Bezier / Custom / Elastic / Bounce / Wave / Steps) dibuat ulang)
  - Permintaan user (lewat /caveman /frontend-design, screenshot baris ikon mode): "buat ulang opsi layout graph". Tafsiran saya (belum dikonfirmasi): yang dimaksud baris tab mode di atas grafik, bukan pengaturan Layout Auto/Portrait/Landscape.
  - Desain: satu rel cekung gelap; satu thumb kaca yang meluncur ke tab aktif (transform, kurva pegas 0,32 detik); ikon aktif berwarna aksen + garis aksen bercahaya di tepi bawah thumb; saat bar cukup lebar (>= 292px) tab aktif menampilkan nama modenya ("Elastic") di samping ikon; di bawah 200px (kolom grafik di samping preset) thumb tinggal garis aksen. Kotak tiap tab, garis bawah lama, dan glow blur lama dihapus. Tema terang punya warna sendiri. Animations off di Settings mematikan gliding.
  - Berkas baru: neucurve/nc-modes.css (?v=3), neucurve/nc-modes.js (?v=2), keduanya ditautkan di neucurve/index.html. Berlaku untuk portrait (.model-tabs-horizontal) dan landscape (.model-nav-strip.fl-modes). Tombol resize di ujung kanan tidak berubah.
  - Aturan CATATAN PENTING dipatuhi: JS hanya membaca offsetLeft/offsetWidth dan menulis kelas, data-name, satu transform; tanpa panggilan host, tanpa timer berulang (hanya 24 kali pemindaian awal tiap 250 ms lalu berhenti), tanpa gap flex, tanpa inset, tanpa optional chaining, tanpa container query.
  - Uji (Chromium, CEP tiruan, lebar 230/316/360 portrait dan 330/420 landscape): thumb sama persis dengan tab aktif, nama tampil di 316 dan 360, tersembunyi di 230, tanpa error. Belum diuji di After Effects asli; tema terang belum dilihat; warna aksen asli (oranye) belum dilihat karena uji memakai aksen putih bawaan.

neucurve-resizeobserver-loop (NeuCurve: "JS Error: ResizeObserver loop limit exceeded" menghapus seluruh tab Curve)
  - Laporan user (lewat /caveman /frontend-design, screenshot Cuplikan_layar_2026-12-01_130803.png): tab NeuCurve hanya menampilkan teks merah "JS Error: ResizeObserver loop limit exceeded", File: .../MultiTool/neucurve/index.html, Line: ?:?.
  - Penyebab 1 (kuat, dari kode): neucurve/index.html punya window.onerror global yang mengganti isi #app dengan teks galat untuk SETIAP galat. "ResizeObserver loop limit exceeded" dilaporkan browser sebagai event error biasa walau tidak ada yang rusak, jadi satu peringatan itu menghapus seluruh tab.
  - Penyebab 2 (dugaan kuat, belum direproduksi di After Effects): callback ResizeObserver di neucurve/nc-flow.js (fitBar: kelas fl-compact; fitApply: kelas nc-apply-narrow) dan neucurve/nc-apply-glow.js (sync) mengubah kelas atau ukuran langsung di dalam callback, dan ambangnya tanpa histeresis (232 px dan 96 px), jadi di sekitar ambang bar bisa bolak-balik. fitBar dan modes rail datang dari entri neucurve-landscape-rows-tidy dan neucurve-mode-rail.
  - Perbaikan: (1) index.html: window.onerror mengabaikan pesan yang memuat "ResizeObserver" (tidak menghapus #app lagi). (2) nc-flow.js ?v=29: callback ResizeObserver hanya menjadwalkan kerja ke frame berikutnya (schedFit, satu rAF); histeresis: fl-compact masuk di bawah 232 px dan baru lepas di 244 px atau lebih; nc-apply-narrow masuk di bawah 96 px dan lepas di 104 px atau lebih. (3) nc-apply-glow.js ?v=4: gambar ulang cincin Apply di frame berikutnya, bukan di dalam callback. nc-gsize.js, nc-gfill.js, nc-modes.js sudah menjadwalkan lewat rAF, tidak diubah. nc-motion.js hanya membaca lebar, tidak diubah.
  - Aturan CATATAN PENTING dipatuhi: tanpa panggilan host, tanpa timer pemanggil host, hanya satu rAF per frame, ES5, tanpa optional chaining atau inset.
  - Uji: node --check lolos (nc-flow.js, nc-apply-glow.js). Tidak diuji render: Chromium tidak tersedia di sesi ini. Belum diuji di After Effects asli.
  - Bila teks merah masih muncul: kirim screenshot dan lebar panel, dan apakah layout NeuCurve Portrait, Landscape, atau Auto. Pesan selain ResizeObserver tetap tampil seperti biasa.

neucurve-side-column-fit (NeuCurve: tombol Preset Options ganda di Landscape dihapus, kolom kanan tidak berantakan saat panel diubah ukurannya)
  - Laporan user (lewat /caveman /frontend-design, screenshot kolom kanan 222 px): di mode Landscape ada DUA tombol tiga titik (Preset Options): satu di ujung baris ikon, satu sendirian di bawah baris ikon. Dropdown library terpotong jadi "Defau" dan terdorong ke kanan jauh dari tombol panah. Kontrol Motion preview terpotong di kolom sempit.
  - Penyebab tombol ganda (direproduksi di Chromium: klik panah library dua kali): panah (lib-toggle-btn) membuat Svelte menghancurkan lalu membangun ulang blok .lib-actions dengan tombol Preset Options BARU. nc-flow.js sebelumnya sudah memindahkan tombol lama ke baris ikon (.fl-toolrow); salinan lama itu jadi mati (tanpa handler klik) tetapi berada paling depan di baris, jadi cek "sudah di baris ikon" melewatkan yang baru. Hasil: tombol mati di baris ikon, tombol hidup sendirian di bawahnya.
  - Perbaikan: nc-flow.js ?v=30. Tombol yang berada di dalam .lib-actions dianggap hidup; semua salinan lain dihapus; di Landscape tombol hidup dipindah ke baris ikon. Berlaku juga saat layout Auto berpindah Portrait/Landscape.
  - Layout: nc-sidefit.css (baru ?v=1, dimuat setelah nc-library.css) menggantikan aturan yang saling bertentangan di nc-flow.css, nc-polish.css, nc-library.css untuk kolom kanan Landscape. Header library: panah + dropdown selebar sisa ruang (ellipsis bila nama panjang), di bawahnya satu baris ikon dengan bagian sama rata, tidak membungkus dan tidak terpotong. Motion preview: play + stage (stage menyusut lebih dulu); tombol properti selebar penuh; Trail + durasi turun ke baris sendiri bila sempit (viewport < 360 px: baris properti penuh, Trail kiri dan durasi kanan, durasi tidak sendirian). flex + margin, tanpa gap, tanpa inset, tanpa container query, tanpa panggilan host, tanpa timer.
  - Ikut diterapkan ulang (permintaan lama user, entri neucurve-preview-button-removed, belum ada di ZIP ini): ikon Preview (play) tidak lagi ditaruh di baris ikon (nc-flow.js), disembunyikan lewat CSS bila masih ada. Tombol aslinya tetap ada di baris lama yang tersembunyi, jadi hotkey Preview (klik pada tombol itu) tetap memulai ulang Motion preview (nc-motion.js mendengar klik itu). Versi ringan: nc-motion.js, nc-pro.js, nc-view.js tidak diubah.
  - Uji (Chromium, CEP tiruan): Landscape lebar viewport 320/380/460/560/720: satu tombol Preset Options, di baris ikon; klik panah dua kali tetap satu. Dropdown library penuh (tidak "Defau"). Menu Preset Options terbuka di dalam layar di semua lebar. Layout Auto dan Portrait disapu 700/330/460/250/380 dan tinggi 420-700 sambil klik panah: tepat satu tombol, tanpa scroll horizontal di .fl-side, .library-header, .fl-toolrow, .nc-motion; tanpa error halaman. Belum diuji di After Effects asli; tema terang belum dilihat.

neucurve-grid-columns-fix (NeuCurve: slider Card Size / Grid Columns tidak berefek dan tidak tersimpan)
  - Laporan user (lewat /caveman /frontend-design): "fix grid column tidak terjadi apa-apa". Tafsiran saya (belum dikonfirmasi): slider "Card Size" (title "Grid Columns", 3 sampai 8) di menu Preset Options, yang mengatur jumlah kolom grid preset.
  - Temuan (diukur di Chromium): (1) elemen range hanya setinggi 2 px dengan jempol 8 px, hampir mustahil dipegang, jadi digeser pun seperti tidak terjadi apa-apa. (2) Nilainya tidak pernah disimpan: di assets/index.js variabel kolom grid dimulai tetap 5 (let ... f=5), jadi setelah panel dibuka ulang, ganti tab, atau reload, kolom kembali 5. Saat slider digeser tepat di garisnya, kolom memang berubah (3 sampai 8) di Landscape dan Portrait; yang rusak adalah kemudahan memegang dan tidak tersimpan.
  - Perbaikan: nc-sidefit.css ?v=2: area slider 20 px, garis tipis 3 px, jempol 14 px putih. assets/index.js ?v=20: nilai awal dibaca dari localStorage neucurve_gridCols (3 sampai 8, selain itu 5) dan disimpan tiap slider digeser (dua string diganti, node --check lolos). Tanpa panggilan host, tanpa timer.
  - Uji (Chromium, CEP tiruan, Landscape 460): slider dipegang 7 px di atas atau bawah garis: 5 menjadi 3 dan 8; setelah reload tetap 8; setelah klik panah library dua kali tetap 8; slider menampilkan 8; tanpa error halaman. Belum diuji di After Effects asli.
  - Bila yang dimaksud user bukan slider ini (misalnya kolom tidak ikut melebar saat panel diubah ukurannya), user bilang: Landscape memakai jumlah kolom tetap sesuai slider (nc-fix22.css), Portrait memakai auto-fill (nc-fix24.css).


presets-menu-over-folder (Animation Presets: tombol Save as preset di menu More tertimpa baris Folder)
  - Laporan user (screenshot): menu More (tiga titik) menampilkan Select folder, Import, Check support; item Save as preset tertutup tombol Folder (dropdown).
  - Penyebab: .pz-head (z-index 6) berisi menu More; .pz-chips (z-index 20) berisi dropdown Folder. Lapisan header di bawah baris chip, jadi menu yang jatuh ke bawah ditimpa.
  - Perbaikan: css/mt-preset-layout.css ?v=3 (html/index.html): .pz-head z-index 40, di atas chip (20) dan bar Apply (25). Tidak ada perubahan JS, tanpa panggilan host.
  - Uji (Chromium, halaman uji dengan CSS asli, tumpang tindih dipaksa): sebelum perbaikan baris Folder menghalangi klik di area menu/tombol header; sesudah perbaikan klik ke tombol More dan item Save as preset berjalan. Belum diuji di After Effects asli.

presets-row-no-outline (Animation Presets: garis outline putih/aksen di baris preset saat diklik dihapus)
  - Laporan user (screenshot baris "Scanlines 1" terpilih): ada garis outline terang di luar baris dan cincin tipis di dalamnya saat baris diklik.
  - Penyebab: .pz-row:focus-visible (outline 2px aksen, offset 2px) dan cincin tipis inset di .pz-row::before (kartu terpilih).
  - Perbaikan: css/mt-preset-layout.css ?v=4 (html/index.html): outline baris dimatikan (focus, focus-visible, active), cincin tipis inset dihapus; pilihan tetap terlihat lewat tint aksen 14 persen dan kotak nama yang berwarna. Fokus keyboard memberi latar halus. Cincin tipis is-just-added dan is-drop-target tidak diubah. Tanpa perubahan JS, tanpa panggilan host.

palette-labels-resize-glitch (Color Palette > Labels: animasi glitch saat panel dipersempit, dua kotak melebar sekaligus)
  - Laporan user (screenshot tab Labels, "Sea Foam" dan "Orange" sama-sama melebar dengan label): kotak glitch saat ukuran panel dipersempit.
  - Penyebab (direproduksi di Chromium dengan CSS dan JS asli): (1) pelebaran dipicu CSS lewat :hover, :focus-visible DAN .is-menu-open, jadi kotak yang menu-nya terbuka dan kotak yang di bawah kursor melebar bersamaan; baris kelebihan lebar dan membungkus ulang. JS hanya menggeser tetangga satu kotak. (2) Saat lebar strip berubah tetapi ukuran kotak tetap (misalnya sudah 48 px), kelas melebar dan geser lama tertinggal pada kotak yang sudah pindah baris dan tidak ada penahan animasi.
  - Perbaikan: js/mt-palette-hover.js ?v=6 dan css/mt-palette-ui.css ?v=10 (html/index.html). Hanya SATU kotak per strip yang melebar lewat kelas cp-wide (urutan: menu terbuka, kursor, fokus keyboard). Setiap lebar strip berubah, strip ditahan (cp-fitting: tanpa transisi, tanpa kotak melebar) sampai ukuran berhenti berubah 140 ms, lalu satu kali dihitung ulang dari posisi kursor. Layout saja, tanpa panggilan host.
  - Uji (Chromium, CSS dan JS asli, strip Labels 16 kotak): menu terbuka + kursor = 1 kotak melebar (sebelumnya 2); lebar panel diperkecil = 0 kotak melebar selama penahanan, 1 kotak setelah kursor di atas kotak; baris stabil. Belum diuji di After Effects asli.

palette-grid-options (Color Palette: opsi Grid untuk kotak warna dan layout)
  - Permintaan user: di tab Color Palette tambahkan opsi grid untuk mengatur kotak warnanya dan layoutnya.
  - Hasil: bar tipis "Grid" di bawah pilihan sumber (Curated, Saved, Image, Labels); klik membuka panel pilihan: Columns (Auto, 3, 4, 5, 6, 8), Size (S, M, L), Shape (Square, Round, Circle), Gap (Tight, Normal, Loose) dan tombol Reset. Berlaku untuk keempat sumber dan tersimpan di localStorage "mtx.cpGrid".
  - Cara kerja: js/mt-palette-grid.js (baru, ?v=1) memasang bar, menulis data-cp-cols, data-cp-size, data-cp-shape, data-cp-gap di .cp-root, dan menyusun ulang kotak tiap daftar menjadi baris berisi N kotak (Auto = susunan asli tab: Curated satu baris per palet, Saved dan Image 6 per baris, Labels 4 per baris); daftar Saved dan Image yang digambar ulang disusun ulang otomatis. css/mt-palette-grid.css (baru, ?v=1): bentuk dan jarak lewat variabel --cp-rad dan --cp-gap, gaya bar dan panel (gelap, terang, Material You). css/mt-palette-ui.css ?v=11: radius dan jarak kotak membaca variabel tersebut. js/mt-palette-hover.js ?v=7: ukuran kotak per baris membaca opsi (Auto: Size memilih ukuran dan batas; kolom tetap: kotak mengisi lebar sampai batas Size). html/index.html memuat file baru. Tanpa panggilan host.
  - Uji (Chromium, CSS dan JS asli, halaman uji dengan strip Curated, Saved, Labels): 4 kolom = baris 4,4,4,2; 8 kolom = 8,6 (Labels 8,8); kembali ke Auto = susunan asli; Circle = radius penuh; Loose = jarak 8; tersimpan setelah reload; daftar Saved digambar ulang tetap 5 kolom; panel 320, 250, 200 px tetap 5 kolom; tanpa error. Belum diuji di After Effects asli.

presets-add-button (Animation Presets: tombol + di sebelah Refresh untuk Save as preset)
  - Permintaan user: di tab Animation Presets tambahkan menu + di sebelah refresh agar lebih mudah menyimpan preset.
  - Hasil: tombol + (id preset-add) di header, tepat setelah Refresh dan sebelum menu tiga titik. Menjalankan aksi yang sama dengan More > Save as preset (PRE_saveSelection ke folder terpilih, daftar langsung diperbarui, salinan cadangan, toast). Nonaktif bila belum ada folder preset. Satu simpan sekali jalan, dari tombol mana pun (flag presetSaving); keadaan berhasil/gagal berkedip di tombol yang ditekan.
  - File: js/main.js ?v=114 (markup, addBtn, syncToolbar, fungsi savePreset dipakai bersama), css/mt-preset-layout.css ?v=5 (gaya .pz-ib--add), html/index.html. Tidak ada panggilan host baru.
  - Uji: Chromium (halaman uji dengan CSS asli): header 400, 300, 240 px, empat tombol terlihat, tanpa scroll samping. Alur simpan lewat host belum diuji di After Effects asli.

presets-fab-add-button (Animation Presets: tombol + di sebelah Refresh mengambang di bawah)
  - Permintaan user (screenshot tombol Refresh bulat di bawah): di sebelah tombol refresh di bawah tambahkan juga.
  - Hasil: tombol + (id preset-fab-add) di sebelah kiri Refresh mengambang. Muncul dan hilang bersama Refresh (saat tombol header keluar dari layar, dan hanya bila folder dipilih), ikut naik bersama bar Apply (is-lifted), fokus keyboard ikut. Klik = Save as preset, fungsi savePreset yang sama dengan tombol + di header dan More > Save as preset (satu simpan sekali jalan).
  - File: js/main.js ?v=115, css/mt-preset-fab.css ?v=2 (.preset-fab--add), html/index.html. Tanpa panggilan host baru.
  - Uji (Chromium, CSS asli): dua tombol bersebelahan, jarak 8 px, tidak tumpang tindih. Alur simpan lewat host belum diuji di After Effects asli.

neucurve-grid-exact-columns (NeuCurve: Preset Options > Card Size / Grid Columns tidak bisa digunakan)
  - Laporan user (lewat /caveman /frontend-design): "tab neucurve bagian presets option grid tidak bisa digunakan". Tafsiran saya (belum dikonfirmasi): slider "Card Size" (title "Grid Columns", 3 sampai 8) di Preset Options.
  - Temuan (diukur di Chromium, CEP tiruan): slider bisa digeser dan nilainya tersimpan (perbaikan sebelumnya), tetapi (1) Landscape: kolom sama persis dengan slider (3 jadi 3, 8 jadi 8). (2) Portrait memakai auto-fill dari nc-fix24.css, jadi lebar panel yang menentukan: panel 460 px, slider 5 jadi 7 kolom, 3 jadi 4, 8 jadi 11; panel 300 px, slider 8 jadi 7. Slider tampak rusak. (3) Preset Cards = List atau Compact (Settings > Behavior): slider tidak berpengaruh dan tanpa petunjuk.
  - Perbaikan: neucurve/nc-grid.css (baru, ?v=1, dimuat setelah nc-cards.css di neucurve/index.html): Portrait = tepat N kolom seperti Landscape (repeat(var(--grid-cols), 1fr)); kotak tetap persegi dan mengisi baris; di panel sangat lebar grid dibatasi N x 124 px dan dipusatkan agar kotak tidak jadi kartu raksasa. Untuk List dan Compact baris slider diredupkan dan tidak bisa diklik, dengan petunjuk satu baris "Not used in List / Compact". Landscape tidak diubah. Tanpa JS, tanpa panggilan host.
  - Uji (Chromium, CEP tiruan): Portrait 300 px dan 460 px: slider 3 jadi 3 kolom, 8 jadi 8 kolom, awal 5; Landscape 800 px tetap 3 dan 8; List dan Compact: baris slider mati dan petunjuk muat di panel (128 px, tanpa overflow); tanpa error halaman. Belum diuji di After Effects asli.
  - Bila yang dimaksud user bukan slider ini, user bilang.

palette-layouts (Settings: pilihan layout baru untuk tab Color Palette)
  - Permintaan user: buat beberapa UI layout baru yang bisa dipilih di pengaturan Multi Tool untuk tab Color Palette. Isi pilihan adalah keputusan saya (belum dikonfirmasi user).
  - Hasil: Settings > Appearance > "Color Palette layout" (setelah Navigation), lima kartu dengan pratinjau: Classic (tampilan lama, bawaan), List (satu bar warna selebar baris per swatch, hex selalu terlihat), Spectrum (tiap baris satu bar menyatu, warna yang di-hover melebar dan menampilkan hex), Cards (kartu tinggi, hex dalam pil di bawah; 3 per baris, Labels 4), Dots (titik bulat kecil, hex di tooltip). Berlaku untuk Curated, Saved, Image, Labels. Tersimpan di localStorage "mtx.cpLayout", ikut Settings > Reset everything dan ikut cadangan (mt-backup).
  - Opsi Grid tetap bekerja di atas layout: Columns (baris atau bar berisi N kotak; di Cards lebar kartu), Gap, Shape. Size disembunyikan di layout selain Classic; Columns disembunyikan di List; Shape disembunyikan di Dots.
  - File: js/mt-palette-layout.js (baru, ?v=1), css/mt-palette-layout.css (baru, ?v=1, juga dimuat html/settings.html untuk kartu pratinjau), html/index.html (kartu Settings, link CSS dan JS), js/mt-palette-grid.js ?v=2 (atribut data-row pada baris opsi), js/mt-settings-remote.js dan js/mt-settings-window.js (atribut data-cplayout-opt masuk daftar kunci jendela Settings), js/mt-backup.js (kunci cpLayout dan cpGrid ikut cadangan), js/main.js (reset). Tanpa panggilan host.
  - Uji (Chromium, CSS dan JS asli, halaman uji): kelima layout tampil benar di panel 320 px tanpa scroll samping (List 1 per baris selebar 296 px, Spectrum bar menyatu dan hover melebar, Cards 3 per baris dan Labels 4, Dots titik 28 px); kartu menandai pilihan; layout dan Columns 4 bertahan setelah reload; reset kembali ke Classic; tanpa error. Belum diuji di After Effects asli dan belum diuji lewat jendela Settings terpisah.

palette-layouts-settings-window (perbaikan: pilihan Color Palette layout tidak muncul di Pengaturan Multi Tool)
  - Laporan user: "di pengaturan multi tool tidak ada".
  - Penyebab: pengaturan Multi Tool dibuka di jendela terpisah (html/settings.html) dengan markup sendiri; kartu layout hanya saya tambahkan ke #settings-modal di html/index.html, yang dipakai sebagai sumber state (mt-settings-remote.js), bukan ke jendela yang dilihat user.
  - Perbaikan: grup baru "Color Palette layout" di html/settings.html, bagian Appearance, setelah Navigation (lima kartu: Classic, List, Spectrum, Cards, Dots). Klik diteruskan lewat bus ke kartu di panel (js/mt-palette-layout.js), sorotan pilihan ikut tercermin (aria-checked). css/mt-palette-layout.css ?v=2: kartu dibuat grid 3 kolom agar baris kedua sejajar. Letak: Settings > Appearance, di bawah Navigation.
  - Uji (Chromium, settings.html asli): grup tampil di Appearance dengan lima kartu berpratinjau, tanpa error halaman. Penerusan klik lewat bus ke panel belum diuji di After Effects asli (logika sama dengan kartu Navigation).

expr-category-dropdown (Expression Code: kategori jadi dropdown)
  - Permintaan user (screenshot chip kategori "My FAV", "Layer EXP", +): ubah menjadi drop down untuk kategorinya.
  - Hasil: baris chip diganti satu tombol dropdown (ikon folder, nama kategori aktif, jumlah snippet, panah) dengan menu daftar semua kategori (jumlah per kategori, centang di yang aktif). Di sampingnya tombol kecil Rename (pensil), Delete (tempat sampah, hanya bila lebih dari satu kategori; klik dua kali, "Sure?" 3 detik) dan New category (+) yang membuka baris tambah seperti sebelumnya. Menutup dengan klik di luar, Esc, atau memilih; panah atas/bawah memindah fokus di menu. Rename memakai input di tempat tombol. Data kategori dan perilaku pencarian tidak berubah.
  - File: js/main.js ?v=117 (renderChips, handler klik dan keyboard, startRename), css/mt-expr-catdrop.css (baru, ?v=1, dimuat setelah mt-expr-layout.css di html/index.html). CSS chip lama di mt-expr-layout.css dibiarkan (tidak terpakai). Tanpa panggilan host.
  - Uji (Chromium, panel utama asli dengan CEP tiruan, panel 420 px): menu terbuka di atas daftar (elementFromPoint kena menu), pilih kategori, klik di luar dan Esc menutup, tambah kategori, rename, hapus dua kali klik; nama panjang terpotong dengan elipsis; tanpa error dan tanpa scroll samping. Belum diuji di After Effects asli.

presets-expr-layout (Animation Presets: layout disamakan dengan tab Expression Code)
  - Permintaan user: "buat layout ui dari tab animation presets mirip ke tab expression code".
  - Hasil: atas = kolom cari + tombol + aksen (Save as preset). Baris kedua = dropdown folder + tombol ganti folder + Refresh + More (bila tanpa subfolder, tombol ganti folder melebar dan menampilkan nama folder). Daftar = kartu solid: bintang favorit di kiri, nama, tag folder (di tampilan All), path file, tombol play (apply langsung) saat hover/terpilih. Kartu terpilih terbuka: garis aksen, path lengkap, Show file, Delete (klik dua kali). Bawah = dock menempel di dasar panel: "Select a preset to apply it..." atau nama preset, target layer, tombol "Apply to selected", panah tutup (batal pilih; Esc juga).
  - Diganti: menu titik tiga per baris dan bar Apply melayang. Baris folder path di atas jadi tombol ikon folder (path di tooltip). Tombol Refresh dan + mengambang tetap, sekarang duduk di atas dock.
  - Panel sempit: <=300 px tombol play dan jumlah folder disembunyikan; <=230 px tombol Refresh dan ganti folder disembunyikan (ganti folder tetap di More; Refresh muncul sebagai tombol mengambang setelah digulir jauh).
  - File: js/main.js ?v=118 (markup dan perilaku Presets.render, kelas is-solid-tab juga untuk tab presets), css/mt-preset-layout.css ?v=6, html/index.html. host.jsx tidak diubah, tanpa timer pemanggil host.
  - Uji (Chromium, panel utama asli dengan CEP tiruan): pilih, apply dari dock dan dari baris, tutup, favorit, delete dua klik, dropdown folder, menu More, save, lebar 200/260/300/380/620 tanpa scroll samping, tanpa error halaman. Belum diuji di After Effects asli; Check support, Refresh, import drop file, drag ke island, tema terang dan Material You belum diuji.

neucurve-box-style (NeuCurve: opsi gaya kotak graph preset)
  - Permintaan user (screenshot grid preset NeuCurve): "ubah style kotak graphnya tambahkan opsi baru di pengaturan neucurve".
  - Hasil: NeuCurve Settings > Behavior > Preset Cards > "Box Style": Classic (lama, bawaan), Axes (hanya dua garis sumbu), Paper (kertas grafik 4 x 4), Solid (kotak terisi timbul, garis sedikit tebal), Neon (kotak hitam, garis bercahaya, tepi UI Color), Bare (tanpa kotak). Kunci neucurve_boxStyle, ikut tombol Reset grup Preset Cards. Card Corners, Grid/List/Compact, dan slider kolom tetap berlaku (Axes memakai sudut sendiri).
  - File: neucurve/nc-boxstyle.css (baru ?v=1), neucurve/index.html, nc-view.js ?v=7, settings.html, nc-pro-settings.js ?v=7, nc-pro-settings.css ?v=3. Tanpa panggilan host, tanpa timer baru.
  - Uji (Chromium, CEP tiruan, neucurve/index.html dan settings.html): enam gaya tampil, pilihan di Settings langsung mengubah tab dan bertahan setelah reload, Reset kembali ke Classic, Card Corners, List, Compact, tema terang (kelas dipaksa), lebar 230 dan 320 tanpa scroll samping, tanpa error. Belum diuji di After Effects asli.

neucurve-curve-endpoints: ikon kurva preset card dapat titik awal (cincin) dan titik akhir (isi); neucurve/assets/index.js, index.html v=21

notes-tab-quick-note: tab Notes baru (cari, pin, hapus, edit langsung) + tombol bulat catat cepat (kiri bawah, Ctrl+Enter simpan, bisa dimatikan di tab Notes). Satu daftar note dengan kartu Notes di idle screen (mtx.noteList; event mt-notes-changed). Batas naik: 30 note, 1000 huruf. File: js/mt-notes.js, css/mt-notes.css, js/mt-idle-focus.js v=20, js/main.js v=119, html/index.html

notes-visibility-fix: Notes tab: latar kotak note dan kotak catat cepat pakai token Multi Tool (--surface-solid, --field-bg) karena color-mix() tidak jalan di CEP lama (latar jadi transparan, teks tak terbaca); kotak centang diganti switch-row bawaan Multi Tool. css/mt-notes.css v=4, js/mt-notes.js v=3

notes-handle: tombol catat cepat jadi pegangan tipis menempel di tepi sidebar (redup, melebar saat hover/fokus/buka); otomatis naik ke slot kosong bila bertabrakan dengan lingkaran Color Palette / Shape (dicek lagi setelah lingkaran diseret). css/mt-notes.css v=5, js/mt-notes.js v=4

notes-handle-flush: pegangan quick note menempel rapat ke tepi sidebar (kiri/kanan, tanpa celah; gaya dikunci karena tema menimpa tombol); cek tabrakan dengan lingkaran Color/Shape diulang tiap 0,5 detik dan memakai jarak dua arah. css/mt-notes.css v=6, js/mt-notes.js v=5

nc-modes-name-motion: animasi ganti mode graph NeuCurve diperbaiki: lebar tab dianimasikan (flex-grow), nama mode memudar masuk/keluar (bukan muncul mendadak), thumb dilacak tiap frame sampai mendarat bersama tab, kotak ganda milik tab aktif dimatikan. neucurve/nc-modes.css v=5, nc-modes.js v=3

palette-list-motion: tab Color Palette layout List: hover = bar membesar halus, kilau menyapu sekali, hex bergeser dan melebar; klik = bar menekan, riak dari titik klik, cincin pilihan membal masuk. css/mt-palette-layout.css v=3, js/mt-palette-layout.js v=2 (hanya layout list; animasi mati bila Animations off)

[card-look] Klik kanan kotak di Animation Presets / Expression Code / Notes: Set background image, Remove, Label color (8 warna + custom + none). Gambar disalin ke Documents/MyMultitoolExtension/Backgrounds dan aslinya dicadangkan ke Backups/card-media. Data: mtx.cardLook. File: js/mt-card-look.js, css/mt-card-look.css.

[preset-effects] Animation Presets: klik kotak -> bar bawah menampilkan chip nama efek di dalam .ffx (host PRE_effects baca chunk tdmn, nama dari app.effects). Extra: Transform, Text animator, Masks. Cache per preset, reset saat list refresh.

[saved-looks] Settings Multi Tool (Appearance) dan settings NeuCurve (Appearance): grup "Saved looks" - simpan tampilan (warna, tata letak, density, animasi, nav, dll) dengan nama, Use / Update / Delete. Use menulis key lalu panel reload. Data: mtx.looks.mt dan mtx.looks.curve. File: js/mt-looks.js, css/mt-looks.css.

[preset-scan-freeze] Animation Presets: pilih folder lalu Refresh = After Effects "Not responding". Penyebab dugaan: PRE_list memakai getFiles(function) yang menjalankan callback JavaScript untuk SETIAP isi folder di thread UI AE (dan folder dipindai ganda: root 2x + tiap subfolder), jadi folder besar membekukan AE; Refresh/quiet re-scan bisa menumpuk scan. Perbaikan: jsx/host.jsx _preFiles pakai mask native getFiles("*.ffx") (Mac: +*.FFX), _preSubfolders pakai satu getFiles() tanpa callback, _preList dibatasi 200 subfolder + budget 4 detik (hasil parsial + flag truncated), PRE_effects menyimpan peta app.effects sekali per sesi AE (_preKnownEffects). js/main.js ?v=122: refresh() dan revalidate() tidak memulai scan baru saat scan masih jalan (listInflight), toast bila folder terlalu besar (truncated). Belum diuji di After Effects asli (hanya tiruan Node untuk logika scan).

[preset-effects-removed] Animation Presets: fitur chip nama efek (preset-effects) DIHAPUS atas permintaan user: "Reading effects" membuat AE beku saat klik preset. Dihapus: host PRE_effects + _PRE_EXTRA + _preKnownEffects (jsx/host.jsx), div .pz-fx, loadFx/paintFx/fxCache (js/main.js ?v=123), aturan .pz-fx / .pz-fx-note (css/mt-preset-layout.css). Perbaikan scan folder (preset-scan-freeze) tetap. Klik preset kini hanya memilih baris dan membaca info layer (PRE_selInfo). Support check (centang) tidak diubah.

[unprecompose-copy-undo] Tools > Unprecompose gagal dengan "After Effects error: Can't copy a layer with a parent or with a linked expression, while an Undo Group is open." Penyebab: TOOLS_unprecompose menjalankan Copy layer di dalam app.beginUndoGroup; AE menolak copy layer ber-parent / linked expression saat Undo Group terbuka. Perbaikan (jsx/host.jsx): pilih semua layer inner + app.executeCommand(copyCmd) dipindah SEBELUM beginUndoGroup (Copy tidak mengubah project, jadi tidak perlu undo); paste dan edit sesudahnya tetap dalam satu undo group. Belum diuji di AE asli.

[notes-copy] Tab Notes: teks note tidak bisa dicopy (untuk ditempel ke layer teks footage). Penyebab dugaan: After Effects menelan Ctrl+C / Ctrl+X di text box panel CEP. Perbaikan (js/mt-notes.js ?v=6, css/mt-notes.css ?v=7, html/index.html): tombol Copy (ikon dua kotak, jadi centang 1 detik) di tiap note, menyalin teks yang diblok atau seluruh note kalau tidak ada blok (sebelum blur, supaya blok tidak hilang); Ctrl/Cmd+C, +X, +A di textarea note ditangani manual (execCommand copy, fallback navigator.clipboard). Paste (Ctrl+V) tidak diubah. Quick note (popup) belum dapat tombol/handler ini. Logika diuji Chromium headless; belum diuji di AE asli.

[text-copy-global] Select teks lalu Ctrl+C tidak menyalin apa pun di panel (Notes dan kolom teks lain). Penyebab: After Effects memakai Ctrl+C / X / A untuk layer saat panel fokus, dan CEP hanya meneruskan tombol yang didaftarkan lewat registerKeyEventsInterest. Daftar lama hanya berisi hotkey user (kosong kalau hotkey off), jadi tombol edit tidak pernah sampai ke panel. Perbaikan: js/mt-hotkeys.js ?v=14: registerKeys() selalu menyertakan Ctrl/Cmd+C, X, A; handler baru onEditKey (capture) menyalin / memotong / memilih semua di textarea dan input teks lewat execCommand copy (fallback navigator.clipboard); Ctrl+V sengaja TIDAK didaftarkan (paste native tetap jalan); tanpa blok = tidak melakukan apa-apa; input number/color dilewati. js/mt-notes.js ?v=7: noteKeys berhenti kalau event sudah ditangani. Catatan: NeuCurve (iframe) tidak tercakup handler ini; registerKeyEventsInterest dari NeuCurve menggantikan daftar sampai panel mendapat fokus lagi. Logika diuji Chromium headless; belum diuji di AE asli.

[notes-icon-size] Tab Notes: ikon Copy / Pin / Delete dan teks waktu terlalu kecil. css/mt-notes.css ?v=8: tombol .nt2-ib 1.5rem -> 1.9rem (radius 8px), ikon .85rem -> 1.15rem (stroke 1.8), teks waktu .62rem -> .74rem dan warna lebih terang (--text-dim), tinggi head 1.5rem -> 1.9rem. Dilihat lewat screenshot Chromium (baris note 340px); belum dilihat di AE asli.

[notes-copy-key-only] Tab Notes: tombol/ikon Copy DIHAPUS atas permintaan user; Ctrl/Cmd+C langsung menyalin supaya bisa di-paste ke layer Text. js/mt-notes.js ?v=8: tombol dan ICON_COPY/ICON_CHECK/flashCopied dihapus; Ctrl+C di kolom note: ada blok = salin blok (ditangani mt-hotkeys.js onEditKey), tanpa blok = salin SELURUH note; bila fokus tidak di kolom teks (klik tepi kartu / jam) Ctrl+C menyalin note yang terakhir disentuh (docKeys, hanya kalau tidak ada teks lain yang diblok); kartu berkedip cincin aksen 0.65 dtk sebagai tanda tersalin (css/mt-notes.css ?v=9 .nt2-row.is-copied). Ctrl+X/A tetap. Logika diuji Chromium headless; belum diuji di AE asli.

[notes-copy-toast] Tab Notes: saat teks note disalin (Ctrl+C) muncul toast "Notes text copied" (permintaan user, kalimat asli: "saat saya copy text muncul toast copy notes text"; dibaca sebagai permintaan tanda konfirmasi). js/mt-notes.js ?v=9 flashRow memanggil window.__MT.toast; js/mt-hotkeys.js ?v=15 onEditKey memanggil toast yang sama bila target di dalam .nt2-row / .nt-quick (kolom teks lain tidak menampilkan toast). Kalau yang dimaksud user sebaliknya (toast itu tidak diinginkan), hapus dua baris toast tersebut. Belum diuji di AE asli.

[notes-send-to-text] Tab Notes: tombol baru "Put this note in the selected Text layer" (ikon T dalam kotak, di kiri Pin) mengisi Source Text semua layer Text yang dipilih di comp aktif dengan teks note, tanpa clipboard dan tanpa paste (jawaban user "iya mau" atas tawaran; bentuk tombol dipilih saya, bukan menu klik kanan). Latar: Ctrl+V di AE tidak mengganti Source Text layer yang hanya terpilih. jsx/host.jsx NOTES_applyToTextLayers(text): satu undo group "Notes: set text", font/ukuran/warna TextDocument dipertahankan, \n diganti \r, Source Text berkeyframe = keyframe di waktu sekarang, ber-expression dilewati; pesan "Select a Text layer first." bila tidak ada layer Text terpilih. js/mt-notes.js ?v=10 (ICON_TEXT, sendToText, notify, flashRow(li, silent)), css/mt-notes.css ?v=10 (.nt2-send). Toast hasil: "Text set on N layer(s)." Fungsi JSX diuji dengan tiruan Node (multi-layer, keyframe, expression, tanpa pilihan); belum diuji di AE asli.

[notes-send-selection] Tombol T di Notes: kalau ada teks yang diblok di note, hanya bagian blok yang dikirim ke layer Text; tanpa blok = seluruh note (permintaan user). js/mt-notes.js ?v=11: baca selectionStart/selectionEnd textarea saat klik (selection textarea tetap ada setelah tombol mengambil fokus, diuji Chromium). Tooltip diperbarui. Belum diuji di AE asli.

[notes-send-click-lost] Tombol T di Notes tidak berfungsi saat ada teks yang diblok. Penyebab (direproduksi di Chromium): menekan tombol memindah fokus dari kolom note, handler focusout menjadwalkan draw(true) yang membangun ulang seluruh daftar; tombol di bawah kursor diganti elemen baru sebelum mouse dilepas, sehingga event click hilang (dan blok teks ikut hilang karena textarea baru). Tanpa blok kolom tidak fokus, jadi tidak ada rebuild dan tombol jalan. Perbaikan: js/mt-notes.js ?v=12: mousedown pada .nt2-send memanggil preventDefault supaya fokus dan blok tetap di kolom note. Uji: tekan 120 ms, sebelum fix klik hilang, sesudah fix terbaca blok "beta". Belum diuji di AE asli.

[notes-send-autohide] Tombol T (kirim ke layer Text) di Notes ikut auto hide seperti Delete dan Pin (belum dipin): hanya tampil saat baris di-hover atau fokus. css/mt-notes.css ?v=11: .nt2-row:not(:hover):not(:focus-within) .nt2-send { opacity: 0 }. Belum diuji di AE asli.

[unprecompose-text-order] Tools > Unprecompose: layer text tertukar waktunya (teks yang seharusnya di detik 2 pindah ke detik 1 dan sebaliknya). Penyebab (dugaan kuat dari kode, belum direproduksi di AE): TOOLS_unprecompose memasangkan layer hasil Paste dengan snapshot layer inner berdasarkan urutan tumpukan, padahal Paste tidak menjamin urutan layer sama dengan urutan asal; layer yang tertukar mendapat startTime/inPoint/outPoint dan transform milik layer lain. Perbaikan (jsx/host.jsx): snapshot menyimpan name; fungsi baru _unpreMatchPasted memasangkan per nama, dan bila nama kembar memilih layer yang in-point relatifnya (terhadap in-point paling awal di grup, karena Paste bisa menggeser seluruh grup) paling cocok; sisa yang tak terpasang jatuh ke urutan tumpukan. Uji: fungsi pencocokan dengan tiruan Node (urutan terbalik, grup bergeser 10 detik, nama kembar). Belum diuji di AE asli.

[presets-search-highlight] Animation Presets: pencarian "x in" juga memunculkan preset lain ("y in", dst). Penyebab (dari kode): tiap kata dicari sebagai potongan teks di mana saja dalam nama + PATH FILE LENGKAP + folder (data-search), jadi "x" dan "in" cocok dengan huruf di dalam nama folder user dan di tengah kata ("Spinning"). Perbaikan (js/main.js ?v=124): path file tidak dicari lagi (hanya nama + folder); kata 1-2 huruf harus cocok di AWAL kata ("in" menemukan "Fade In", bukan "Spinning"), kata 3+ huruf juga boleh cocok di tengah kata ("ade" menemukan "Fade"); semua kata tetap harus cocok. Penanda: bagian yang cocok di nama preset dan tag folder dibungkus <mark class="pz-hl"> (latar aksen lembut + garis bawah aksen; css/mt-preset-layout.css ?v=8), hanya baris yang tampil, teks polos kembali saat kolom cari dikosongkan. Tanpa panggilan host. Perilaku yang berubah: mencari lewat bagian path (nama folder induk yang tidak jadi chip) tidak lagi bisa. Uji: tiruan Node untuk pencocokan dan HTML highlight, node --check. Belum diuji di AE asli.

[neucurve-overshoot-unlimited] NeuCurve: overshoot graph terasa dibatasi (permintaan user). Penyebab (dari kode, assets/index.js): (1) ncOvSn memotong nilai handle ke -0.5..1.5 (NC_OV_LIM = .5), jadi handle Bezier/Custom tidak bisa lewat 1.5 atau -0.5; (2) batas pemanggil: handle Bezier -4..5, titik/handle Custom -1..2; (3) magnet 14 px di garis 0 dan 1 (nilai menempel ke 0/1 sampai pointer lewat 14 px) terasa seperti tahanan. Perbaikan (assets/index.js ?v=22): NC_OV_LIM = 1e3 dan semua batas pemanggil -1e3..1e3 (ncClampOv dan ncClampOvInc, 9 tempat), magnet 14 px menjadi 5 px (masih mudah mengunci tepat 1.0 atau 0, tanpa terasa menempel). Allow Overshoot OFF tetap menjepit ke 0..1; Elastic, Bounce, Wave tidak berubah; rubber-band opsional (neucurve_ovResist = 1) tidak berubah. Tampilan grafik tetap menyesuaikan jangkauan Y otomatis saat handle dilepas (pt()); selama handle ditarik jangkauan sengaja dibekukan, jadi handle yang jauh di luar kotak baru terlihat penuh setelah dilepas. Uji: node --check, fungsi clamp dengan tiruan Node (nilai 1.6, 3.5, 25, -7, -400 lolos tanpa dipotong). Belum diuji di After Effects asli: perlu cek Apply dengan nilai ekstrem.

[tool-original-layers-setting] Opsi baru "Original layers": hapus layer asli setelah tool jalan, untuk Unprecompose (layer pre-comp), Split Text (layer teks asli) dan Auto Mask (shape layer). Permintaan user: opsi di pengaturan Multi Tool untuk tools Unprecompose, Split Layer (dibaca sebagai Split Text) dan Auto Mask; kalimat awal menyebut "pengaturan neucurve" tetapi lanjutannya "pengaturan multi tool", dibaca sebagai Multi Tool. Satu nilai per tool (localStorage mtx.delUnpre / mtx.delSplit / mtx.delMask, "1" = hapus, bawaan mati = perilaku lama), dipakai bersama oleh tiga tempat: (1) Settings > Layers > Original layers (panel: html/index.html #opt-del-unpre / -split / -mask; jendela Settings: html/settings.html id sama, bagian "Layers" yang tadinya "Layer labels"); (2) kotak centang di kartu Tools: Unprecompose punya chip baru "Delete pre-comp layer" (#unpre-del), Split Text "Delete original" (#split-del) dan Auto Mask "Delete shape layer" (#am-del) kini mengikuti nilai itu dan menulis balik; (3) hotkey Unprecompose, Split text (char/word/line) dan Auto mask (js/mt-hotkeys.js lewat MTCore.origDel). Semua kotak bertanda data-orig-del ikut berubah serentak, juga salinan kartu di island. Settings > Reset everything mengembalikan ke mati. Host: jsx/host.jsx TOOLS_unprecompose(attrMode, delPre): bila delPre, layer pre-comp dihapus (preLayer.remove()); bila gagal, jatuh ke dinonaktifkan dan diberi tahu lewat toast; bila tidak, perilaku lama (dinonaktifkan dan diberi nama "(unprecomposed)"). Split Text dan Auto Mask memakai parameter delete yang sudah ada (Split Text tetap mempertahankan sumber yang beranimasi). js/main.js ?v=125, html/index.html. Tanpa panggilan host baru. Uji: node --check; logika sinkron (setting <-> kartu <-> reset, Hide Auto Mask mati saat Delete on) di Chrome headless. Belum diuji di After Effects asli.

[neucurve-edge-hold] NeuCurve: handle yang ditarik ke 1.00 atau 0.00 dibuat lebih berat supaya tidak tidak sengaja masuk overshoot (permintaan user). Sebelumnya (neucurve-overshoot-unlimited) magnet di garis 0 dan 1 dipersempit ke 5 px agar overshoot terasa bebas; sekarang tahanan itu bisa diatur. Kunci baru neucurve_edgeHold: light = 5 px, normal = 14 px (nilai lama), heavy = 26 px (BAWAAN BARU), max = 44 px. Cara kerja (assets/index.js ?v=23, ncOvSn): nilai tetap tepat 0 atau 1 sampai pointer melewati garis sejauh jarak itu, lalu keluar mulus tanpa lompatan (sisa jarak = jarak pointer dikurangi jarak tahan). Jarak dihitung dalam piksel layar, jadi rasanya sama di grafik besar maupun kecil. Pengaturan: NeuCurve Settings > Behavior > Edge Hold (Light / Normal / Heavy / Max), ikut Reset grup Behavior (nc-pro-settings.js ?v=8, settings.html). Berlaku bila Allow Overshoot ON (OFF tetap menjepit ke 0..1). Batas atas overshoot tetap tidak terbatas. Uji: node --check, fungsi ncOvSn dengan tiruan Node (heavy: 1.09 tetap 1.000 dan 1.2 menjadi 1.1 pada grafik 260 px; light lepas lebih awal). Belum diuji di After Effects asli.
