(function () {
  // bwtext (2026-11-26, ggsense 1.8.33 and later): pages with no colour at all turn the way colour pages do.
  // The owner, about plain text PDFs (summaries, articles: black text on white): "when I close them, traces stay
  // behind; on colour pages they do not. Do for black-and-white pages what we do for colour pages."
  // At the close itself ggsense does the same for both kinds (xochitl's own full refresh, defer 0). The paths part
  // at the page turn: with bwturn (tf_chroma 0) every page with a colour sample turns with ONE full refresh and the
  // white tail (a scanned book's greys are colour samples too), but a page with no colour sample at all was taken
  // for a blank page and turned without a flash. Such a document could reach the close with the traces of its
  // earlier pages. tf_mono 1 gives those pages the colour pages' turn; a blank page still turns without a flash.
  // A boot extra (deploy/persist_install.sh ... --extra tools/bwtext.js), sent after every start of xochitl.
  // Off again, now:   console.log("GGQ 9 set tf_mono 0")
  // ggsense 1.8.32 and older do not know the key: for them this changes nothing.
  console.log("GGQ 65 set tf_mono 1");
  return "bw text turn on: tf_mono 1";
})()
