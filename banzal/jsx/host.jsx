// Banzal host script (ExtendScript).
// The viewer does not touch the project or compositions, so this file only
// exposes a health check. Reserved for future host features.
function bzPing() {
    try {
        return JSON.stringify({ ok: true, version: app.version });
    } catch (e) {
        return JSON.stringify({ ok: false, error: String(e) });
    }
}

// Copies a media file into Documents/Banzal/Media so a copy survives if the original moves.
// Skips a file that is already backed up (same name and size) and files over 500 MB,
// because ExtendScript copies on the host thread and a huge copy would stall After Effects.
var BZ_MAX_BYTES = 500 * 1024 * 1024;
function bzBackup(srcPath) {
    try {
        var src = new File(srcPath);
        if (!src.exists) return JSON.stringify({ ok: false, reason: "missing" });
        var dir = new Folder(Folder.myDocuments.fsName + "/Banzal/Media");
        if (!dir.exists && !dir.create()) {
            new Folder(Folder.myDocuments.fsName + "/Banzal").create();
            if (!dir.create()) return JSON.stringify({ ok: false, reason: "folder" });
        }
        if (src.parent && src.parent.fsName === dir.fsName) return JSON.stringify({ ok: true, skipped: "inside", path: src.fsName });
        if (src.length > BZ_MAX_BYTES) return JSON.stringify({ ok: false, reason: "large" });
        var name = src.name, dot = name.lastIndexOf("."), stem = dot > 0 ? name.substring(0, dot) : name, ext = dot > 0 ? name.substring(dot) : "";
        var n = 0, dest = new File(dir.fsName + "/" + name);
        while (dest.exists) {
            if (dest.length === src.length) return JSON.stringify({ ok: true, skipped: "same", path: dest.fsName });
            n++; dest = new File(dir.fsName + "/" + stem + " (" + n + ")" + ext);
        }
        if (!src.copy(dest.fsName)) return JSON.stringify({ ok: false, reason: "copy" });
        return JSON.stringify({ ok: true, path: dest.fsName });
    } catch (e) {
        return JSON.stringify({ ok: false, reason: String(e) });
    }
}

// Multi Tool theme color, read from the ExtendScript host. Multi Tool writes it ($.global.__mtAccent live, app.settings "MultiTool"/"accent"
// so it survives a restart). Every CEP panel of After Effects talks to the same host, so this works even when CEP events or
// localStorage are not shared between the two panels. Returns "#rrggbb" or "". No file access, so the
// "Allow Scripts to Write Files" preference is not needed.
function bzGetAccent() {
    try {
        var h = $.global.__mtAccent;
        if (!h && app.settings.haveSetting("MultiTool", "accent")) { h = app.settings.getSetting("MultiTool", "accent"); }
        return (h && /^#[0-9a-fA-F]{6}$/.test(String(h))) ? String(h) : "";
    } catch (e) {
        return "";
    }
}
