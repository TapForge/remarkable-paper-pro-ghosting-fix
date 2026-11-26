(function () {
  // foldernav (2026-11-26, ggsense 1.8.35 and later): a library folder change goes out as ONE full refresh, the way a
  // page turn and the close of a document do. The owner: "when I go into a folder that holds many files with
  // colourful previews and then into another folder, the screen ghosts". A folder change is ONE ui frame of the new
  // folder over the old one, with no flash at all and nothing of the engine's; one whole-screen in-place clean (the
  // refresh button's) erased the trace completely (26 Nov, 17:48). That clean after the change (nav_clean 1, ggsense
  // 1.8.34) looked bad to the owner: the folder came up with its ghost, then a second flash 0.35 s later. The owner
  // chose the lighter way: the change itself is the one refresh (nav_clean 2). Folders whose previews held no colour
  // left a trace too (26 Nov 18:18), so it is every folder change (nav_min 0).
  // What this does: it sends "set nav_clean 2" and "set nav_min 0", and it hooks the library's own
  // currentFolderIdChanged. The create menu at the bottom of the library (the item "library-action", found by its
  // objectName under MainView) carries the current folder's id. At every change it logs "GGQ 66 nav" at once, before
  // the new folder's frame (42-333 ms before it, measured): the engine sets the BlinkLater byte, so the folder's own
  // frame goes out as one full STD with the white tail. Nothing comes after it. Never with a document or the keyboard
  // up, never asleep; a byte no frame took within 1 s is taken back.
  // Objects, pure QtQuick (Item, Connections, Timer; never one of xochitl's own types from an eval): the keeper
  // "foldernav" under MainView. It only reads the item's currentFolderId; nothing of xochitl's own is changed. It
  // looks for the item again when it went away (every 5 s, after a minute of misses every 60 s).
  //   python3 -I tools/ggq.py tools/foldernav.js --sub GGFNCMD=make|kill|state
  // Off again, now:   console.log("GGQ 9 set nav_clean 0")   (or "kill" above, which also sends it)
  // The clean after the change instead (1.8.34):   console.log("GGQ 9 set nav_clean 1")
  // Only after folders whose previews hold colour:   console.log("GGQ 9 set nav_min 30")
  // A xochitl restart removes the keeper. Installed as a boot extra (deploy/persist_install.sh --extra
  // tools/foldernav.js), ggapply.sh makes it again after every start of xochitl with ggsense. ggsense 1.8.33 and
  // older do not know the keys or the command: for them this changes nothing. 1.8.34 takes nav_clean 2 as 1.
  // Property names: never one of Item's own (top, left, right, bottom, baseline ... are FINAL there).
  var cmd = "GGFNCMD";
  var ksrc = [
    "import QtQuick",
    "Item {",
    "  id: c",
    "  objectName: 'foldernav'",
    "  property bool on: true",
    "  property var nav: null",
    "  property string last: ''",
    "  property int changes: 0",
    "  property int finds: 0",
    "  property int misses: 0",
    "  property int ticks: 0",
    "  property string note: ''",
    "  function find(o, depth, max) {",
    "    if (!o || depth > max) return null;",
    "    if (o.objectName === 'library-action' && o.currentFolderId !== undefined) return o;",
    "    var k = o.children || [];",
    "    for (var i = 0; i < k.length; i++) { var r = c.find(k[i], depth + 1, max); if (r) return r; }",
    "    return null;",
    "  }",
    "  function alive() {",
    "    return !!c.nav && c.nav.objectName === 'library-action' && c.nav.currentFolderId !== undefined;",
    "  }",
    "  function ensure() {",
    "    if (!c.on) return 'off';",
    "    if (c.alive()) return 'kept';",
    "    c.nav = null;",
    "    var n = c.find(c.parent, 0, 16);",
    "    if (!n) { c.misses = c.misses + 1; return 'no library yet'; }",
    "    c.last = String(n.currentFolderId);",
    "    c.nav = n;",
    "    c.misses = 0;",
    "    c.finds = c.finds + 1;",
    "    return 'found';",
    "  }",
    "  function guarded() {",
    "    try { return c.ensure(); } catch (x) { c.note = String(x); return 'error ' + x; }",
    "  }",
    "  Connections {",
    "    target: c.nav",
    "    ignoreUnknownSignals: true",
    "    function onCurrentFolderIdChanged() {",
    "      if (!c.on || !c.nav) return;",
    "      var v = '';",
    "      try { v = String(c.nav.currentFolderId); } catch (x) { return; }",
    "      if (v === c.last) return;",
    "      c.last = v;",
    "      c.changes = c.changes + 1;",
    "      console.log('GGQ 66 nav');",
    "    }",
    "  }",
    "  Timer {",
    "    interval: 5000",
    "    repeat: true",
    "    running: true",
    "    onTriggered: {",
    "      c.ticks = c.ticks + 1;",
    "      if (c.misses > 12 && c.ticks % 12 !== 0) return;",
    "      c.guarded();",
    "    }",
    "  }",
    "}"
  ].join("\n");
  function keepers() {
    var a = [], c = root.children || [];
    for (var i = 0; i < c.length; i++) if (c[i].objectName === "foldernav") a.push(c[i]);
    return a;
  }
  function kill() {
    var k = keepers(), n = 0;
    for (var i = 0; i < k.length; i++) {
      k[i].on = false;             // first: this keeper sends nothing more
      k[i].nav = null;
      k[i].objectName = "foldernav-old";
      k[i].destroy();
      n++;
    }
    return "keepers " + n;
  }
  function state() {
    var k = keepers(), out = "keepers " + k.length;
    for (var i = 0; i < k.length; i++) {
      var o = k[i];
      var seen = "unknown";
      try { seen = o.alive() ? "found" : "missing"; } catch (e) { seen = "error " + e; }
      out += " | on " + o.on + ", library item " + seen + ", finds " + o.finds +
             ", misses " + o.misses + ", folder changes " + o.changes + ", folder " + (o.last === "" ? "(top)" : o.last) +
             (o.note ? ", note " + o.note : "");
    }
    return out;
  }
  if (cmd === "kill") {
    var gone = kill();
    console.log("GGQ 66 set nav_clean 0");
    console.log("GGMARK foldernav kill: " + gone);
    return "foldernav removed (nav_clean 0): " + gone;
  }
  if (cmd === "state") return state();
  // make: asked by name, and also what the file does as it is, with no command filled in. The boot sends it that way
  // (deploy/boot/mkpayload.py --extra), and its result check is the text of the LAST return in this file: keep the
  // return below the last one.
  var was = kill();
  var o = Qt.createQmlObject(ksrc, root, "foldernav");
  var r = o.guarded();
  console.log("GGQ 66 set nav_clean 2");
  console.log("GGQ 66 set nav_min 0");
  console.log("GGMARK foldernav make: " + r);
  return "foldernav on (removed first: " + was + "): " + r + " | " + state();
})()
