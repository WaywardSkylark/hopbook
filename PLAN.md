# Hopbook: the full feature set

Plan by the lead (Claude), 5 Dec 2026. DeepSeek builds it on the branch `ds/features`; the lead reviews every
commit, then polishes. Nothing here is merged to `main` unread.

Hopbook is a flipbook animation pad with a rabbit theme: its own name, look, sounds and mascot. It works the way
handheld flipbook apps do (small pages, two layers, few inks, play it back), but it copies nobody's screens, art,
sounds or names. Keep it that way: no "Flipnote", no frog, no Nintendo anything.

## Ground rules for the build

- **Three files, no build step, no dependencies:** `index.html`, `style.css`, `app.js`. It must keep working when
  `index.html` is opened straight from disk (`file://`), offline. No frameworks, no CDN, no npm.
- **`./test.sh` must print PASS before every commit.** Every feature below adds at least one check to `selftest()`
  in `app.js` for its logic (the parts that don't need a click). If you cannot run `test.sh` where you are, say so
  in your report; do not claim a pass you did not see.
- **One feature per commit**, in the order below, message `feature N: what it does`. Stop and report after each
  phase (A, B, C, D) rather than at the very end.
- **Don't break saved books.** Books in the browser and `.json` files from today's version must still open. If a
  feature needs new data on a book or a page, make it optional with a default, and bump nothing unless you must.
  `fromFile()` validates everything that comes from a file; keep it that strict for new fields.
- **Readable code.** `app.js` today has very long lines; you may reformat what you touch, one statement per line.
  Comments say why, in one line. No dead code, no "for later" options.
- **Plain words on screen.** Short labels, a `title` tip on every button, keyboard focus visible, every control
  reachable by keyboard. The rabbit's speech bubble (`say()`) explains what just happened.
- **Stay inside this folder.** Don't touch the launcher file, other projects, or anything outside the repo.
  Don't push anywhere.

## What exists today

Title page, gallery (books kept in the browser, five examples), editor: 256 x 192 pages, front and back layer,
three inks, light or dark paper, pen / eraser / fill / move, five sizes, four patterns, ghost of the page before,
add / copy / remove page, eight speeds, loop, undo and redo, save and open a `.json` file, GIF export.

## Phase A: drawing

1. **Undo that survives page changes.** Adding, copying, removing and moving pages become undoable, and the undo
   history is no longer thrown away by them (the `shortcut:` comment in `structural()` goes). Limit 60 steps.
2. **Shapes.** Three tools: straight line, box, oval. Drag from corner to corner, a live preview while dragging,
   the current size and pattern apply. Holding Shift makes the line snap to 45 degrees and the box/oval square.
3. **Select.** Drag a box on the current layer; then: drag it to move, buttons for Copy, Cut, Paste, Flip
   sideways, Flip upside down, Delete. Paste works on another page or layer and lands where it was copied from,
   selected, ready to drag. Escape drops the selection. Ctrl+C / X / V.
4. **Stamps.** A stamp tool with eight small rabbit-world pictures drawn by code as 1-bit bitmaps (carrot, paw
   print, rabbit face, clover, star, heart, flower, cloud), in three sizes. Click to place; preview under the pointer.
5. **Zoom.** A 2x / 4x loupe on the page for fine work: a button and the mouse wheel; when zoomed, drag with the
   middle button or hold Space to pan. Drawing coordinates must stay exact.
6. **Layers.** Per-layer buttons: hide/show (hidden layers are not drawn on and are left out of play and export
   only while hidden in the editor, never saved as deleted), swap front and back, merge down, copy this layer to
   the next page.

## Phase B: animation

7. **Ghost options.** Ghost 1, 2 or 3 pages back, and optionally the page after; each further page fainter.
8. **Arrange pages.** Drag a thumbnail in the strip to reorder; buttons "move earlier" / "move later"; insert a
   page before as well as after; "reverse all pages" in a small page menu.
9. **Hold.** Each page may be held for 1 to 8 beats (default 1), shown as a small number on its thumbnail; play
   and GIF export respect it.
10. **Play controls.** Play from the current page; a "there and back" mode beside Loop; step with , and . keys.

## Phase C: sound

11. **Page sounds.** Three sound-effect slots per page, made with WebAudio (no audio files): "boing", "thump"
    and "squeak". Toggle each per page with three buttons; they play when that page shows. A master mute.
12. **Recorded track.** Record one sound track per book from the microphone while the animation plays (ask
    permission only when the button is pressed; if it is refused or there is no microphone, say so plainly and
    carry on). Keep it with the book in the browser and inside the `.json` file. Play it with the animation.
    A button removes it.
13. **Video export.** "Make video": the animation with its sounds as a `.webm`, made in the browser
    (canvas stream plus audio into MediaRecorder). If the browser can't, say so; GIF export stays.

## Phase D: gallery, files, comfort

14. **Gallery upkeep.** Duplicate a book; sort by newest / name; a search box; a "keep safe" lock that makes a
    book read-only until unlocked.
15. **Backup.** "Back up everything" writes all books into one file; "Restore" reads it back, adding books (never
    overwriting one with the same id: give the newcomer a new id).
16. **More exports.** GIF at 1x / 2x / 4x; the current page as a PNG; all pages as one sprite sheet PNG.
17. **Trace a picture.** Import an image file into the back layer of the current page, scaled to fit and turned
    into 1-bit with a threshold slider (and a dither option), for tracing over.
18. **Help.** A help page from the title page and the editor: every tool, every key, one line each. A first-visit
    walk-through of five short steps by the rabbit, skippable, never shown again once finished or skipped.
19. **Settings.** Left-handed layout (panels swap sides), sounds on/off, reduced motion, ghost defaults. Kept in
    the browser.
20. **Small screens.** Usable on a phone held upright (about 390 px wide) with a finger: the page as large as it
    fits, tools in a bottom drawer, buttons at least 40 px. Nothing may need hover.

## Left out on purpose

A third layer, per-layer more than one ink, online sharing, accounts, importing other apps' file formats.

## What "done" means for the lead's review

For each feature: it does what its line says; `./test.sh` passes with its new checks; old books still open;
no new dependency; the diff reads cleanly. The lead then polishes look, wording and feel across the whole app.
