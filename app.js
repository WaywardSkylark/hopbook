'use strict';
const PAGESIZES = [
  { name: 'Classic', w: 256, h: 192 },
  { name: 'Wide', w: 320, h: 180 },
  { name: 'Square', w: 240, h: 240 },
  { name: 'Tall', w: 180, h: 320 },
  { name: 'Big', w: 512, h: 384 },
];
let W = 256, H = 192, N = W * H;
const OLD_FPS = [0.5, 1, 2, 4, 6, 12, 20, 30], BRUSHSIZES = [1, 2, 3, 5, 8], MAXPAGES = 999;
const RATES = [
  { rate: 1, name: 'Slideshow' },
  { rate: 4, name: 'Sketch' },
  { rate: 8, name: 'Lively' },
  { rate: 12, name: 'Cartoon' },
  { rate: 24, name: 'Traditional' },
  { rate: 30, name: 'Smooth' },
];
const rateName = r => (RATES.find(x => x.rate === r) || { name: '' }).name;
const rateText = r => (rateName(r) ? rateName(r) + ', ' : '') + r + ' a second';
const knownRate = r => RATES.some(x => x.rate === r) || OLD_FPS.includes(r);
const rateOf = b => { const r = b.rate === true ? b.speed : OLD_FPS[b.speed]; return typeof r === 'number' && isFinite(r) && r > 0 ? r : b.rate === true ? 12 : 6; };
const sizeOf = (w, h) => PAGESIZES.find(s => s.w === w && s.h === h) || null;
const bookSize = b => sizeOf(b.w, b.h) || PAGESIZES[0];
function withPageSize(w, h, fn) { const ow = W, oh = H, oldN = N; W = w; H = h; N = w * h; try { return fn(); } finally { W = ow; H = oh; N = oldN; } }
// colour slots: 0 paper, 1-4 inks (ink, berry, leaf, sky), 5-8 ghosts (three before, one after).
// The GIF writer only uses slots 0-4; ghosts are never exported.
const PAL = [
  [[251, 244, 226], [42, 33, 28], [224, 72, 110], [52, 140, 90], [44, 102, 170], [212, 184, 151], [228, 206, 178], [241, 225, 202], [174, 201, 216]],
  [[36, 30, 40], [251, 244, 226], [240, 110, 140], [110, 200, 140], [122, 184, 244], [138, 104, 68], [106, 82, 58], [78, 63, 49], [78, 110, 130]],
  [[252, 228, 228], [58, 36, 42], [192, 58, 96], [46, 125, 82], [48, 92, 158], [219, 176, 151], [233, 198, 178], [244, 218, 204], [162, 188, 208]],
  [[226, 234, 240], [32, 44, 54], [184, 64, 98], [40, 118, 86], [38, 86, 150], [202, 172, 140], [217, 194, 170], [235, 218, 201], [138, 166, 190]],
];
const PAPERNAMES = ['Cream', 'Night', 'Pink', 'Blue-grey'];
const INKNAMES = ['Ink', 'Berry', 'Leaf', 'Sky'];
const darkPaper = p => { const c = PAL[p][0]; return .299 * c[0] + .587 * c[1] + .114 * c[2] < 128; };
const PATS = [(x, y) => true, (x, y) => ((x + y) & 1) === 0, (x, y) => (x & 1) === 0 && (y & 1) === 0, (x, y) => (y & 1) === 0];
// eight 8 x 8 one-bit pictures, drawn as text so they stay easy to read and change
// eight 12 x 12 one-bit pictures, drawn as text so they stay easy to read and change
const STAMPS = [
  { name: 'Carrot', rows: ['...#...#....', '....#.#.....', '...#####....', '..#######...', '.#########..', '.#########..', '..#######...', '..#######...', '...#####....', '....###.....', '.....#......', '....#.......'] },
  { name: 'Paw', rows: ['............', '............', '....##.##...', '.##.##.##.##', '.##.......##', '....#####...', '...#######..', '..#########.', '..#########.', '..#########.', '...#######..', '....#####...'] },
  { name: 'Rabbit', rows: ['.##......##.', '.##......##.', '.###....###.', '..########..', '.#........#.', '#..##..##..#', '#..##..##..#', '#....##....#', '.#..####..#.', '..##....##..', '...######...', '.....##.....'] },
  { name: 'Clover', rows: ['..##....##..', '.####..####.', '.####..####.', '..########..', '....####....', '..########..', '.####..####.', '.####..####.', '..##....##..', '....##......', '....##......', '...####.....'] },
  { name: 'Star', rows: ['.....##.....', '....####....', '....####....', '############', '.##########.', '..########..', '...######...', '..########..', '.####..####.', '###......###', '#..........#', '............'] },
  { name: 'Heart', rows: ['..###..###..', '.##########.', '############', '############', '############', '.##########.', '..########..', '...######...', '....####....', '....####....', '.....##.....', '.....#......'] },
  { name: 'Flower', rows: ['..##..##....', '..##..##....', '..######....', '..######....', '...####.....', '....##......', '....##......', '....##......', '....##......', '....##......', '...####.....', '............'] },
  { name: 'Cloud', rows: ['............', '.....###....', '....#####...', '..#########.', '.###########', '############', '############', '############', '.###########', '.##########.', '.##########.', '............'] },
];
const STAMPW = 12, STAMPSCALES = [1, 2, 3], STAMPSIZES = ['Small', 'Medium', 'Large'];
// a 5 x 7 one-bit font: capitals, lower case, digits and common punctuation
const FONT = { "A": [ "01110", "10001", "10001", "11111", "10001", "10001", "10001" ], "B": [ "11110", "10001", "10001", "11110", "10001", "10001", "11110" ], "C": [ "01111", "10000", "10000", "10000", "10000", "10000", "01111" ], "D": [ "11110", "10001", "10001", "10001", "10001", "10001", "11110" ], "E": [ "11111", "10000", "10000", "11110", "10000", "10000", "11111" ], "F": [ "11111", "10000", "10000", "11110", "10000", "10000", "10000" ], "G": [ "01111", "10000", "10000", "10111", "10001", "10001", "01110" ], "H": [ "10001", "10001", "10001", "11111", "10001", "10001", "10001" ], "I": [ "11111", "00100", "00100", "00100", "00100", "00100", "11111" ], "J": [ "00111", "00010", "00010", "00010", "10010", "10010", "01100" ], "K": [ "10001", "10010", "10100", "11000", "10100", "10010", "10001" ], "L": [ "10000", "10000", "10000", "10000", "10000", "10000", "11111" ], "M": [ "10001", "11011", "10101", "10101", "10001", "10001", "10001" ], "N": [ "10001", "11001", "10101", "10011", "10001", "10001", "10001" ], "O": [ "01110", "10001", "10001", "10001", "10001", "10001", "01110" ], "P": [ "11110", "10001", "10001", "11110", "10000", "10000", "10000" ], "Q": [ "01110", "10001", "10001", "10001", "10101", "10010", "01101" ], "R": [ "11110", "10001", "10001", "11110", "10100", "10010", "10001" ], "S": [ "01111", "10000", "10000", "01110", "00001", "00001", "11110" ], "T": [ "11111", "00100", "00100", "00100", "00100", "00100", "00100" ], "U": [ "10001", "10001", "10001", "10001", "10001", "10001", "01110" ], "V": [ "10001", "10001", "10001", "10001", "10001", "01010", "00100" ], "W": [ "10001", "10001", "10001", "10101", "10101", "11011", "10001" ], "X": [ "10001", "10001", "01010", "00100", "01010", "10001", "10001" ], "Y": [ "10001", "10001", "01010", "00100", "00100", "00100", "00100" ], "Z": [ "11111", "00001", "00010", "00100", "01000", "10000", "11111" ], "a": [ "00000", "00000", "01110", "00001", "01111", "10001", "01111" ], "b": [ "10000", "10000", "11110", "10001", "10001", "10001", "11110" ], "c": [ "00000", "00000", "01111", "10000", "10000", "10000", "01111" ], "d": [ "00001", "00001", "01111", "10001", "10001", "10001", "01111" ], "e": [ "00000", "00000", "01110", "10001", "11111", "10000", "01111" ], "f": [ "00110", "01000", "11110", "01000", "01000", "01000", "01000" ], "g": [ "00000", "00000", "01111", "10001", "01111", "00001", "11110" ], "h": [ "10000", "10000", "11110", "10001", "10001", "10001", "10001" ], "i": [ "00100", "00000", "00100", "00100", "00100", "00100", "00100" ], "j": [ "00010", "00000", "00010", "00010", "00010", "10010", "01100" ], "k": [ "10000", "10000", "10010", "10100", "11000", "10100", "10010" ], "l": [ "01100", "00100", "00100", "00100", "00100", "00100", "00110" ], "m": [ "00000", "00000", "11010", "10101", "10101", "10001", "10001" ], "n": [ "00000", "00000", "11110", "10001", "10001", "10001", "10001" ], "o": [ "00000", "00000", "01110", "10001", "10001", "10001", "01110" ], "p": [ "00000", "00000", "11110", "10001", "11110", "10000", "10000" ], "q": [ "00000", "00000", "01111", "10001", "01111", "00001", "00001" ], "r": [ "00000", "00000", "10110", "11000", "10000", "10000", "10000" ], "s": [ "00000", "00000", "01111", "10000", "01110", "00001", "11110" ], "t": [ "01000", "01000", "11110", "01000", "01000", "01001", "00110" ], "u": [ "00000", "00000", "10001", "10001", "10001", "10011", "01101" ], "v": [ "00000", "00000", "10001", "10001", "10001", "01010", "00100" ], "w": [ "00000", "00000", "10001", "10001", "10101", "10101", "01010" ], "x": [ "00000", "00000", "10001", "01010", "00100", "01010", "10001" ], "y": [ "00000", "00000", "10001", "10001", "01111", "00001", "11110" ], "z": [ "00000", "00000", "11111", "00010", "00100", "01000", "11111" ], "0": [ "01110", "10011", "10101", "10101", "11001", "10001", "01110" ], "1": [ "00100", "01100", "00100", "00100", "00100", "00100", "01110" ], "2": [ "01110", "10001", "00001", "00010", "00100", "01000", "11111" ], "3": [ "11110", "00001", "00001", "01110", "00001", "00001", "11110" ], "4": [ "00010", "00110", "01010", "10010", "11111", "00010", "00010" ], "5": [ "11111", "10000", "11110", "00001", "00001", "10001", "01110" ], "6": [ "01110", "10000", "10000", "11110", "10001", "10001", "01110" ], "7": [ "11111", "00001", "00010", "00100", "01000", "01000", "01000" ], "8": [ "01110", "10001", "10001", "01110", "10001", "10001", "01110" ], "9": [ "01110", "10001", "10001", "01111", "00001", "00001", "01110" ], " ": [ "00000", "00000", "00000", "00000", "00000", "00000", "00000" ], ".": [ "00000", "00000", "00000", "00000", "00000", "00000", "00100" ], ",": [ "00000", "00000", "00000", "00000", "00000", "00100", "01000" ], "!": [ "00100", "00100", "00100", "00100", "00100", "00000", "00100" ], "?": [ "01110", "10001", "00001", "00010", "00100", "00000", "00100" ], ":": [ "00000", "00100", "00000", "00000", "00100", "00000", "00000" ], ";": [ "00000", "00100", "00000", "00000", "00100", "01000", "00000" ], "'": [ "00100", "00100", "00000", "00000", "00000", "00000", "00000" ], "\"": [ "01010", "01010", "00000", "00000", "00000", "00000", "00000" ], "-": [ "00000", "00000", "00000", "11111", "00000", "00000", "00000" ], "+": [ "00000", "00100", "00100", "11111", "00100", "00100", "00000" ], "/": [ "00001", "00010", "00010", "00100", "01000", "01000", "10000" ], "(": [ "00010", "00100", "01000", "01000", "01000", "00100", "00010" ], ")": [ "01000", "00100", "00010", "00010", "00010", "00100", "01000" ], "=": [ "00000", "11111", "00000", "11111", "00000", "00000", "00000" ], "_": [ "00000", "00000", "00000", "00000", "00000", "00000", "11111" ] };
const FONTW = 5, FONTH = 7, FONTHGAP = 1;
const EFFECTS = ['boing', 'thump', 'squeak'], EFFECTNAMES = ['Boing', 'Thump', 'Squeak'];
const $ = id => document.getElementById(id);
const holdOf = p => Number.isInteger(p.h) && p.h >= 1 && p.h <= 8 ? p.h : 1;
const soundFlags = p => Array.isArray(p.s) && p.s.length === 3 ? [!!p.s[0], !!p.s[1], !!p.s[2]] : [false, false, false];
const blankPage = (w = W, h = H) => { const n = w * h; return { l: [new Uint8Array(n), new Uint8Array(n)], c: [0, 1], h: 1, s: [false, false, false] }; };
const clonePage = p => ({ l: [p.l[0].slice(), p.l[1].slice()], c: p.c.slice(), h: holdOf(p), s: soundFlags(p) });

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const newBook = (size = PAGESIZES[0]) => ({ id: newId(), name: 'Untitled', paper: 0, w: size.w, h: size.h, speed: 12, rate: true, loop: true, pingpong: false, pages: [blankPage(size.w, size.h)] });
function newBookAsked() { $('sizepick').showModal(); }
// one small popup for a line of text (a name, the words for the Text tool); done() only runs on OK
let askDone = null;
function ask(title, value, done) { $('askh').textContent = title; $('askin').value = value; askDone = done; $('askbox').showModal(); $('askin').select(); }
$('askform').onsubmit = e => { e.preventDefault(); const f = askDone, t = $('askin').value; askDone = null; $('askbox').close(); if (f) f(t); };
$('askno').onclick = () => { askDone = null; $('askbox').close(); };
$('askbox').onclose = () => { if (!$('askbox').open) askDone = null; };
// a message in the same style; with done() it is a question (Cancel beside the action), without it a notice
let tellDone = null;
function tell(message, action, done) {
  $('tellp').textContent = message; $('tellok').textContent = action || 'OK'; $('tellno').hidden = !done; tellDone = done || null;
  $('tellbox').showModal(); (done ? $('tellno') : $('tellok')).focus();   // a question rests on Cancel, so Enter cannot delete by accident
}
$('tellok').onclick = () => { const f = tellDone; tellDone = null; $('tellbox').close(); if (f) f(); };
$('tellno').onclick = () => { tellDone = null; $('tellbox').close(); };
$('tellbox').onclose = () => { if (!$('tellbox').open) tellDone = null; };
const cleanLine = t => t.replace(/[\r\n]+/g, ' ');
function askText() { ask('Text to place', textValue || 'Hello', t => { if (!t) return; textValue = cleanLine(t); tool = 'text'; say(TIPS.text); refresh(); }); }
function askName(b, done) { ask('Name for this book', b.name, t => { if (t.trim()) { b.name = t.trim().slice(0, 60); done(); } }); }
PAGESIZES.forEach(s => {
  const b = document.createElement('button'), box = document.createElement('i'), n = document.createElement('b'), d = document.createElement('span');
  b.className = 'sizechoice'; b.title = s.name + ' page, ' + s.w + ' by ' + s.h;
  box.style.width = s.w / 8 + 'px'; box.style.height = s.h / 8 + 'px'; n.textContent = s.name; d.textContent = s.w + ' x ' + s.h;
  b.append(box, n, d); b.onclick = () => { $('sizepick').close(); openBook(newBook(s)); };
  $('sizechoices').appendChild(b);
});
let doc = newBook(), dirty = false, readOnly = false;
let cur = 0, tool = 'pen', size = 1, pat = 0, layer = 0, onion = true, timer = null, undoS = [], redoS = [];
let sel = null, selecting = null, clip = null, hover = null, stampNo = 0, stampScale = 0, textValue = '', textScale = 0;
let helpBack = 'splash', walkStep = 0, walkDone = false;
let traceGray = null, tracePage = -1, traceLevel = 128, traceDither = false, traceSnap = false;
let ghostBack = 1, ghostAhead = false, playDir = 1, muted = false, holdSnap = false, playOnce = false, recActive = false, rec = null, recStream = null, recChunks = [], audioEl = null, audioSrc = null;
let soundDest = null, videoActive = false, videoRec = null, videoChunks = [], videoDest = null, videoTrackEl = null, videoSrcNode = null;
let zoom = 1, panX = 0, panY = 0, panning = null, spaceDown = false;
let hidden = [false, false];
const SETTINGS_KEY = 'hopbook.settings';
const SETTINGS_DEFAULT = { left: false, sound: true, reduce: false, ghostBack: 1, ghostAhead: false };
let settings = { ...SETTINGS_DEFAULT };
function loadSettings() {
  const out = { ...SETTINGS_DEFAULT };
  try {
    const j = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    if (typeof j.left === 'boolean') out.left = j.left;
    if (typeof j.sound === 'boolean') out.sound = j.sound;
    if (typeof j.reduce === 'boolean') out.reduce = j.reduce;
    if (Number.isInteger(j.ghostBack) && j.ghostBack >= 1 && j.ghostBack <= 3) out.ghostBack = j.ghostBack;
    if (typeof j.ghostAhead === 'boolean') out.ghostAhead = j.ghostAhead;
  } catch (e) {}
  return out;
}
function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) {} }
function applySettings() {
  document.body.classList.toggle('lefty', !!settings.left);
  document.body.classList.toggle('reduce-motion', !!settings.reduce);
  muted = !settings.sound;
  ghostBack = settings.ghostBack; ghostAhead = !!settings.ghostAhead;
  if (audioEl) audioEl.muted = muted;
}
function syncSettings() {
  $('set-left').checked = !!settings.left; $('set-sound').checked = !!settings.sound;
  $('set-motion').checked = !!settings.reduce; $('set-ghost').value = String(settings.ghostBack);
  $('set-after').checked = !!settings.ghostAhead;
}
settings = loadSettings(); applySettings(); syncSettings();
const cv = $('paper'), ctx = cv.getContext('2d'); let img = ctx.createImageData(W, H);

// ---- drawing on the bitmaps ----
function stamp(a, x, y, val) {
  const r = size / 2, o = Math.floor((size - 1) / 2);
  for (let dy = 0; dy < size; dy++) for (let dx = 0; dx < size; dx++) {
    if (size > 2 && (dx + .5 - r) ** 2 + (dy + .5 - r) ** 2 > r * r) continue;   // round brush from size 3 up
    const px = x - o + dx, py = y - o + dy;
    if (px < 0 || py < 0 || px >= W || py >= H) continue;
    if (val ? PATS[pat](px, py) : true) a[py * W + px] = val;
  }
}
function line(a, x0, y0, x1, y1, val) {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
  for (;;) { stamp(a, x0, y0, val); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
}
function fill(a, x, y) {                                    // paint the blank area under the pointer, up to the lines round it
  if (a[y * W + x]) return;
  const seen = new Uint8Array(N), st = [y * W + x]; seen[st[0]] = 1;
  while (st.length) {
    const i = st.pop(), px = i % W, py = (i - px) / W;
    if (PATS[pat](px, py)) a[i] = 1;
    for (const j of [px > 0 ? i - 1 : -1, px < W - 1 ? i + 1 : -1, py > 0 ? i - W : -1, py < H - 1 ? i + W : -1])
      if (j >= 0 && !seen[j] && !a[j]) { seen[j] = 1; st.push(j); }
  }
}
function shifted(src, dx, dy) {
  const out = new Uint8Array(N);
  for (let y = 0; y < H; y++) { const sy = y - dy; if (sy < 0 || sy >= H) continue; for (let x = 0; x < W; x++) { const sx = x - dx; if (sx >= 0 && sx < W) out[y * W + x] = src[sy * W + sx]; } }
  return out;
}
// Shift keeps a line to 45 degree steps and a box or oval square; the drag still starts at its corner.
function constrain(x0, y0, x1, y1, kind, shift) {
  if (!shift) return [x1, y1];
  const dx = x1 - x0, dy = y1 - y0;
  if (kind === 'line') {
    const len = Math.hypot(dx, dy), an = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
    return [Math.round(x0 + Math.cos(an) * len), Math.round(y0 + Math.sin(an) * len)];
  }
  const m = Math.max(Math.abs(dx), Math.abs(dy)), sx = dx < 0 ? -1 : 1, sy = dy < 0 ? -1 : 1;
  return [x0 + sx * m, y0 + sy * m];
}
function shape(a, x0, y0, x1, y1, kind, shift) {
  [x1, y1] = constrain(x0, y0, x1, y1, kind, shift);
  if (kind === 'line') return line(a, x0, y0, x1, y1, 1);
  const l = Math.min(x0, x1), r = Math.max(x0, x1), t = Math.min(y0, y1), b = Math.max(y0, y1);
  if (kind === 'box') {
    line(a, l, t, r, t, 1); line(a, r, t, r, b, 1); line(a, r, b, l, b, 1); line(a, l, b, l, t, 1);
    return;
  }
  const cx = (l + r) / 2, cy = (t + b) / 2, rx = (r - l) / 2, ry = (b - t) / 2;
  const steps = Math.max(12, Math.ceil(Math.PI * (rx + ry))); let px = cx + rx, py = cy;
  for (let i = 1; i <= steps; i++) {
    const an = i / steps * Math.PI * 2, nx = cx + Math.cos(an) * rx, ny = cy + Math.sin(an) * ry;
    line(a, Math.round(px), Math.round(py), Math.round(nx), Math.round(ny), 1); px = nx; py = ny;
  }
}
// ---- stamps: a click puts a small picture around the pointer ----
function stampAt(a, no, x, y, sc) {
  const rows = STAMPS[no].rows, half = Math.floor(STAMPW * sc / 2);
  let n = 0;
  for (let j = 0; j < STAMPW; j++) for (let i = 0; i < STAMPW; i++) {
    if (rows[j][i] !== '#') continue;
    for (let dy = 0; dy < sc; dy++) for (let dx = 0; dx < sc; dx++) {
      const px = x - half + i * sc + dx, py = y - half + j * sc + dy;
      if (px >= 0 && py >= 0 && px < W && py < H) { a[py * W + px] = 1; n++; }
    }
  }
  return n;
}
const placeStamp = (a, x, y) => stampAt(a, stampNo, x, y, STAMPSCALES[stampScale]);
// ---- text: one line of built-in 5 x 7 pixels ----
function textPixels(text, x, y, scale, fn) {
  let cx = x;
  for (const ch of text) {
    const glyph = FONT[ch] || FONT[ch.toUpperCase()] || FONT['?'];
    for (let row = 0; row < FONTH; row++) for (let col = 0; col < FONTW; col++) if (glyph[row][col] === '1') fn(cx + col * scale, y + row * scale, scale);
    cx += (FONTW + FONTHGAP) * scale;
  }
}
const textWidth = (text, scale) => Math.max(0, text.length * (FONTW + FONTHGAP) - FONTHGAP) * scale;
function drawText(a, text, x, y, scale) { textPixels(text, x, y, scale, (px, py, s) => { for (let dy = 0; dy < s; dy++) for (let dx = 0; dx < s; dx++) { const qx = px + dx, qy = py + dy; if (qx >= 0 && qy >= 0 && qx < W && qy < H) a[qy * W + qx] = 1; } }); }
function placeText(a, x, y) { if (!textValue) return false; snap(); drawText(a, textValue, x, y, textScale + 1); changed(); return true; }
// ---- trace: turn a local image file into one-bit ink ----
function fitRect(iw, ih) {
  const k = Math.min(W / iw, H / ih), w = Math.max(1, Math.round(iw * k)), h = Math.max(1, Math.round(ih * k));
  return { x: Math.floor((W - w) / 2), y: Math.floor((H - h) / 2), w, h };
}
function traceBits(gray, threshold, dither) {
  const out = new Uint8Array(N);
  if (!dither) { for (let i = 0; i < N; i++) out[i] = gray[i] < threshold ? 1 : 0; return out; }
  const e = Float32Array.from(gray);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, ink = e[i] < threshold;
    out[i] = ink ? 1 : 0;
    const err = e[i] - (ink ? 0 : 255);
    if (x + 1 < W) e[i + 1] += err * 7 / 16;
    if (y + 1 < H) {
      if (x > 0) e[i + W - 1] += err * 3 / 16;
      e[i + W] += err * 5 / 16;
      if (x + 1 < W) e[i + W + 1] += err / 16;
    }
  }
  return out;
}
function traceApply() {
  if (!traceGray || tracePage !== cur) return say('Choose a picture to trace first.');
  if (!needShown(1)) return;
  doc.pages[cur].l[1].set(traceBits(traceGray, traceLevel, traceDither)); layer = 1; changed();
  say('Picture traced into the back layer. Use the level slider or Undo to adjust it.');
}
function importTrace(file) {
  if (!file || !file.type.startsWith('image/')) return say('That is not an image file.');
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      if (!needShown(1)) return;
      const r = fitRect(img.width || 1, img.height || 1), c = document.createElement('canvas');
      c.width = W; c.height = H; const g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(img, r.x, r.y, r.w, r.h);
      const d = g.getImageData(0, 0, W, H).data; traceGray = new Uint8Array(N);
      for (let i = 0; i < N; i++) traceGray[i] = Math.round(.299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]);
      traceLevel = +$('tracelevel').value; traceDither = $('tracedither').checked; traceSnap = false; tracePage = cur;
      snap(); traceApply(); refresh();
    };
    img.onerror = () => say('That picture could not be read.');
    img.src = String(reader.result);
  };
  reader.onerror = () => say('That picture could not be read.');
  reader.readAsDataURL(file);
}
// ---- selection: a box on the current layer, and a clipboard that outlives pages ----
const clampX = x => Math.max(0, Math.min(W - 1, x)), clampY = y => Math.max(0, Math.min(H - 1, y));
function rectOf(x0, y0, x1, y1) { const x = Math.min(x0, x1), y = Math.min(y0, y1); return { x, y, w: Math.abs(x1 - x0) + 1, h: Math.abs(y1 - y0) + 1 }; }
function selActive() { return !!sel && sel.i === cur && sel.layer === layer; }
function regionData(a, x, y, w, h) {
  const d = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = a[(y + j) * W + x + i];
  return d;
}
function blitData(a, d, x, y, w, h) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[j * w + i] && x + i >= 0 && x + i < W && y + j >= 0 && y + j < H) a[(y + j) * W + x + i] = 1;
}
function clearBox(a, x, y, w, h) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) a[(y + j) * W + x + i] = 0;
}
function dropSel() { if (sel || selecting) { sel = null; selecting = null; draw(); refresh(); } }
function copySel() {
  if (!selActive()) return say('Select a box with the Select tool first.');
  clip = { x: sel.x, y: sel.y, w: sel.w, h: sel.h, d: regionData(doc.pages[sel.i].l[sel.layer], sel.x, sel.y, sel.w, sel.h) };
  say('Copied a ' + sel.w + ' x ' + sel.h + ' box. Paste it on this page or another.');
  refresh();
}
function cutSel() {
  if (!needShown(layer)) return;
  if (!selActive()) return say('Select a box with the Select tool first.');
  copySel(); snap(); clearBox(doc.pages[cur].l[layer], sel.x, sel.y, sel.w, sel.h); changed();
  say('Cut a ' + sel.w + ' x ' + sel.h + ' box. Paste it where you want it.');
}
function pasteSel() {
  if (!needShown(layer)) return;
  if (!clip) return say('Nothing to paste: copy or cut a box first.');
  if (clip.x < 0 || clip.y < 0 || clip.x + clip.w > W || clip.y + clip.h > H) return say('That clipboard does not fit on this page.');
  snap();
  blitData(doc.pages[cur].l[layer], clip.d, clip.x, clip.y, clip.w, clip.h);
  sel = { i: cur, layer, x: clip.x, y: clip.y, w: clip.w, h: clip.h };
  changed();
  say('Pasted at the place it came from. Drag it to move it.');
}
function flipSel(sideways) {
  if (!needShown(layer)) return;
  if (!selActive()) return say('Select a box with the Select tool first.');
  snap();
  const a = doc.pages[cur].l[layer], d = regionData(a, sel.x, sel.y, sel.w, sel.h), w = sel.w, h = sel.h;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) a[(sel.y + j) * W + sel.x + i] = sideways ? d[j * w + w - 1 - i] : d[(h - 1 - j) * w + i];
  changed(); say(sideways ? 'Flipped the box sideways.' : 'Flipped the box upside down.');
}
function deleteSel() {
  if (!needShown(layer)) return;
  if (!selActive()) return say('Select a box with the Select tool first.');
  snap(); clearBox(doc.pages[cur].l[layer], sel.x, sel.y, sel.w, sel.h); changed();
  say('Deleted what was in the box. Undo brings it back.');
}
function inSel(x, y) { return selActive() && x >= sel.x && y >= sel.y && x < sel.x + sel.w && y < sel.y + sel.h; }
function beginSelect(x, y) {
  const before = sel;
  if (inSel(x, y)) {
    const a = doc.pages[cur].l[layer], base = a.slice(), d = regionData(a, sel.x, sel.y, sel.w, sel.h);
    const redo = redoS.slice();
    snap();
    clearBox(a, sel.x, sel.y, sel.w, sel.h);
    const src = a.slice();
    selecting = { type: 'move', d, src, base, page: cur, layer, hist: undoS.length, redo, w: sel.w, h: sel.h, x0: sel.x, y0: sel.y, ox: x, oy: y };
  } else {
    sel = null; selecting = { type: 'box', selBefore: before, x0: clampX(x), y0: clampY(y), x1: clampX(x), y1: clampY(y) };
  }
  draw();
}
function moveSelect(x, y) {
  const s = selecting; if (!s) return;
  if (s.type === 'move') {
    const nx = Math.max(0, Math.min(W - s.w, s.x0 + x - s.ox)), ny = Math.max(0, Math.min(H - s.h, s.y0 + y - s.oy));
    const a = doc.pages[cur].l[layer]; a.set(s.src); blitData(a, s.d, nx, ny, s.w, s.h);
    sel = { i: cur, layer, x: nx, y: ny, w: s.w, h: s.h };
  } else { s.x1 = clampX(x); s.y1 = clampY(y); }
  draw();
}
function finishSelect() {
  if (!selecting) return;
  const s = selecting; selecting = null;
  if (s.type === 'move') { changed(); return; }
  const r = rectOf(s.x0, s.y0, s.x1, s.y1);
  sel = r.w >= 2 && r.h >= 2 ? { i: cur, layer, x: r.x, y: r.y, w: r.w, h: r.h } : null;
  refresh();
}
// one page as palette indices (front layer over back layer over paper)
function indices(p, ghosts, hide = null) {
  const out = new Uint8Array(N), a = p.l[0], b = p.l[1], ca = p.c[0] + 1, cb = p.c[1] + 1;
  const fa = !hide || !hide[0], fb = !hide || !hide[1];
  for (let i = 0; i < N; i++) {
    if (fa && a[i]) out[i] = ca;
    else if (fb && b[i]) out[i] = cb;
    else if (ghosts) for (const g of ghosts) if (fa && g.p.l[0][i] || fb && g.p.l[1][i]) { out[i] = g.shade; break; }
  }
  return out;
}
function paint(target, im, idx, paper = doc.paper) {
  const pal = PAL[paper], d = im.data;
  for (let i = 0, j = 0; i < N; i++, j += 4) { const c = pal[idx[i]]; d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = 255; }
  target.putImageData(im, 0, 0);
}
function ghostPages() {
  if (!onion || timer) return [];
  const g = [];
  for (let k = 1; k <= ghostBack; k++) if (cur - k >= 0) g.push({ p: doc.pages[cur - k], shade: 4 + k });
  if (ghostAhead && cur + 1 < doc.pages.length) g.push({ p: doc.pages[cur + 1], shade: 8 });
  return g;
}
const draw = () => { paint(ctx, img, indices(doc.pages[cur], ghostPages(), hidden)); drawOverlay(); };
function drawOverlay() {
  let r = null;
  if (selecting && selecting.type === 'box') r = rectOf(selecting.x0, selecting.y0, selecting.x1, selecting.y1);
  else if (sel && sel.i === cur && sel.layer === layer) r = sel;
  if (r && r.w >= 2 && r.h >= 2) {
    ctx.save(); ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
    ctx.strokeStyle = darkPaper(doc.paper) ? '#fbf4e2' : '#2a211c'; ctx.strokeRect(r.x + .5, r.y + .5, r.w - 1, r.h - 1);
    ctx.lineDashOffset = 4; ctx.strokeStyle = '#e0486e'; ctx.strokeRect(r.x + .5, r.y + .5, r.w - 1, r.h - 1);
    ctx.restore();
  }
  if (!hover) return;
  const c = PAL[doc.paper][doc.pages[cur].c[layer] + 1];
  if (tool === 'stamp') {
    const sc = STAMPSCALES[stampScale], half = Math.floor(STAMPW * sc / 2);
    ctx.save(); ctx.globalAlpha = .45; ctx.fillStyle = `rgb(${c})`;
    for (let j = 0; j < STAMPW; j++) for (let i = 0; i < STAMPW; i++) if (STAMPS[stampNo].rows[j][i] === '#') ctx.fillRect(hover.x - half + i * sc, hover.y - half + j * sc, sc, sc);
    ctx.restore();
  } else if (tool === 'text' && textValue) {
    const sc = textScale + 1;
    ctx.save(); ctx.globalAlpha = .45; ctx.fillStyle = `rgb(${c})`;
    textPixels(textValue, hover.x, hover.y, sc, (px, py, s) => ctx.fillRect(px, py, s, s));
    ctx.restore();
  }
}

// ---- pages, undo ----
// History is a list of steps: a page's contents before an edit, or the page order before a page was added or removed.
// Pages are restored in place so earlier steps that remember the same page object stay correct.
const UNDOSTEPS = 60;
function record(step) { undoS.push(step); if (undoS.length > UNDOSTEPS) undoS.shift(); redoS = []; }
function snapPage(i) { record({ t: 'page', i, p: clonePage(doc.pages[i]) }); }
function snap() { snapPage(cur); }
function restorePage(i, src) {
  const p = doc.pages[i];
  p.l[0].set(src.l[0]); p.l[1].set(src.l[1]); p.c = src.c.slice(); p.h = holdOf(src); p.s = soundFlags(src);
}
function swapHistory(from, to) {
  const s = from.pop(); if (!s) return;
  if (s.t === 'pages') {
    to.push({ t: 'pages', before: s.after, beforeCur: s.afterCur, after: s.before, afterCur: s.beforeCur });
    doc.pages = s.before.slice(); cur = Math.min(s.beforeCur, doc.pages.length - 1);
  } else {
    if (!doc.pages[s.i]) return;
    to.push({ t: 'page', i: s.i, p: clonePage(doc.pages[s.i]) });
    restorePage(s.i, s.p); cur = s.i;
  }
  changed(true);
}
function pagesChanged(before, beforeCur) {
  record({ t: 'pages', before, beforeCur, after: doc.pages.slice(), afterCur: cur });
  changed(true);
}
// the ink in use carries over: a layer that is still blank on the page you arrive at takes the ink you came with
function carryInks(from, to) { let n = 0; [0, 1].forEach(k => { if (to.c[k] !== from.c[k] && !to.l[k].some(v => v)) { to.c[k] = from.c[k]; n++; } }); return n; }
function go(i) {
  const from = doc.pages[cur]; cur = Math.max(0, Math.min(doc.pages.length - 1, i));
  if (!readOnly && from && doc.pages[cur] !== from && carryInks(from, doc.pages[cur])) dirty = true;
  refresh();
}
function addPage(p, before = false) {
  if (doc.pages.length >= MAXPAGES) return say('The book is full: ' + MAXPAGES + ' pages.');
  const pagesBefore = doc.pages.slice(), beforeCur = cur, at = before ? cur : cur + 1;
  doc.pages.splice(at, 0, p); cur = at;
  pagesChanged(pagesBefore, beforeCur); hop();
}
function removePage(i) {
  const before = doc.pages.slice(), beforeCur = cur;
  doc.pages.splice(i, 1); cur = Math.min(i, doc.pages.length - 1);
  pagesChanged(before, beforeCur);
}
function movePage(from, to) {
  if (readOnly) return say('This book is locked. Unlock it in the gallery to change it.');
  if (from < 0 || from >= doc.pages.length) return;
  to = Math.max(0, Math.min(doc.pages.length, to));
  const at = to > from ? to - 1 : to;
  if (at === from) return;
  const currentPage = doc.pages[cur], pagesBefore = doc.pages.slice(), beforeCur = cur;
  const [p] = doc.pages.splice(from, 1);
  doc.pages.splice(at, 0, p); cur = doc.pages.indexOf(currentPage);
  pagesChanged(pagesBefore, beforeCur);
  say('Moved page ' + (from + 1) + ' to ' + (at + 1) + '.');
}
function reversePages() {
  const currentPage = doc.pages[cur], pagesBefore = doc.pages.slice(), beforeCur = cur;
  doc.pages.reverse(); cur = doc.pages.indexOf(currentPage);
  pagesChanged(pagesBefore, beforeCur); say('All pages reversed. Undo puts them back.');
}
// ---- front and back: visibility is only a view, never saved; the other three commands change the page ----
const layerShown = (i = layer) => !hidden[i];
const layerName = i => i ? 'back' : 'front';
function needShown(...which) {
  const i = which.find(k => hidden[k]);
  if (i === undefined) return true;
  say('The ' + layerName(i) + ' layer is hidden. Press Show ' + layerName(i) + ' first.');
  return false;
}
function toggleHidden(i) {
  hidden[i] = !hidden[i]; rebuildStrip(); refresh();
  say((i ? 'Back' : 'Front') + ' layer ' + (hidden[i] ? 'hidden: it is still there, but not shown or played.' : 'shown again.'));
}
function swapLayers() {
  if (!needShown(0, 1)) return;
  snap();
  const p = doc.pages[cur];
  [p.l[0], p.l[1]] = [p.l[1], p.l[0]]; [p.c[0], p.c[1]] = [p.c[1], p.c[0]];
  changed(); say('Swapped the front and back layers on this page.');
}
function mergeLayer() {
  if (!needShown(0, 1)) return;
  if (layer === 1) return say('Merge down joins the front layer into the back. Choose Front first.');
  snap();
  const p = doc.pages[cur];
  for (let i = 0; i < N; i++) if (p.l[0][i]) p.l[1][i] = 1;
  p.l[0].fill(0); layer = 1; changed();
  say('Merged the front into the back; the front is empty now. Undo brings it back.');
}
function copyLayerToNext() {
  if (!needShown(layer)) return;
  const src = doc.pages[cur];
  if (cur === doc.pages.length - 1) {
    const p = blankPage(); p.c = src.c.slice(); p.l[layer] = src.l[layer].slice();
    addPage(p); say('This was the last page, so the layer was copied onto a new one after it.');
    return;
  }
  snapPage(cur + 1);
  const dst = doc.pages[cur + 1];
  dst.l[layer] = src.l[layer].slice(); dst.c[layer] = src.c[layer];
  cur++; changed(true); say('Copied this layer onto page ' + (cur + 1) + '.');
}
function hop() { const b = $('bunny'); b.classList.remove('hop'); void b.getBoundingClientRect(); b.classList.add('hop'); }
function say(t) { $('say').textContent = t; }

// ---- help and the first-visit walk ----
const WALK = [
  'Draw on the page with the Pen. Pick a size or pattern if you like.',
  'Press + Page to add the next drawing.',
  'Use Ghost to see the page before while you draw.',
  'Press Play, then try There and back.',
  'Your books live in the Gallery. Save file keeps a copy outside the browser.',
];
function walkSeen() {
  try { return localStorage.getItem('hopbook.walked') === '1'; } catch (e) { return walkDone; }
}
function finishWalk() {
  walkDone = true;
  try { localStorage.setItem('hopbook.walked', '1'); } catch (e) {}
  $('walk').hidden = true;
}
function showWalkStep() {
  $('walktext').textContent = WALK[walkStep];
  $('walknext').textContent = walkStep === WALK.length - 1 ? 'Done' : 'Next';
  $('walkskip').textContent = 'Skip';
}
function maybeWalk() {
  if (location.search === '?selftest' || walkSeen()) return;
  walkStep = 0; $('walk').hidden = false; showWalkStep();
  const b = $('bunny').cloneNode(true); b.removeAttribute('id'); b.classList.add('walkbunny'); $('walkbunny').replaceChildren(b);
}
function nextWalk() {
  if (walkStep >= WALK.length - 1) return finishWalk();
  walkStep++; showWalkStep();
}
function openHelp(from) { helpBack = from; screen('help'); }
function backTarget(screenName) {
  if (screenName === 'editor') return 'gallery';
  if (screenName === 'gallery' || screenName === 'settings') return 'splash';
  if (screenName === 'help') return helpBack;
  return null;
}
function androidBack() {
  if ($('walk') && !$('walk').hidden) { finishWalk(); return true; }
  const popup = document.querySelector('dialog[open]'); if (popup) { popup.close(); return true; }
  if (document.body.classList.contains('drawer-open')) { toggleDrawer(); return true; }
  const target = backTarget(document.body.dataset.screen);
  if (!target) return false;
  screen(target); return true;
}
window.androidBack = androidBack;

// ---- screen ----
let thumbs = [], thumbDrag = null, thumbScrollRaf = 0, gallerySort = 'newest', galleryQuery = '';
function thumb(i) {
  const c = thumbs[i]; if (!c) return;
  paint(c.getContext('2d'), c.im, indices(doc.pages[i], null, hidden));
  const h = holdOf(doc.pages[i]);
  if (h > 1) {
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(42,33,28,.85)'; g.beginPath(); g.arc(46, 46, 40, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 58px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(h), 46, 50);
  }
}
function rebuildStrip() {
  const s = $('strip'); s.textContent = ''; thumbs = [];
  doc.pages.forEach((p, i) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.im = c.getContext('2d').createImageData(W, H); c.title = 'Page ' + (i + 1) + ' (drag to move)';
    c.onpointerdown = e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault(); stop();
      thumbDrag = { i, id: e.pointerId, type: e.pointerType, el: c, x: e.clientX, y: e.clientY, lastX: e.clientX, startScroll: $('strip').scrollLeft, pressed: true, held: false, dragging: false, scrolling: false, hold: 0, dropAt: i };
      c.setPointerCapture(e.pointerId); c.classList.add('pressing');
      if (e.pointerType === 'touch' && !readOnly) thumbDrag.hold = setTimeout(() => {
        const t = thumbDrag; if (!t || !t.pressed || t.scrolling) return;
        t.held = true; startThumbDrag(t);
      }, 350);
    };
    c.onpointermove = e => {
      const t = thumbDrag; if (!t || e.pointerId !== t.id) return;
      t.lastX = e.clientX;
      const dx = e.clientX - t.x, dy = e.clientY - t.y;
      if (!t.dragging) {
        if (thumbCanDrag(t.type, dx, dy, t.held, readOnly)) startThumbDrag(t);
        else if (thumbScrolls(t.type, dx, dy, t.held)) {
          t.scrolling = true; clearTimeout(t.hold); c.classList.remove('pressing');
          $('strip').scrollLeft = t.startScroll - dx;
          e.preventDefault(); return;
        }
      }
      if (t.dragging) { e.preventDefault(); updateThumbDrop(); }
    };
    c.onpointerup = e => {
      const t = thumbDrag; if (!t || e.pointerId !== t.id) return;
      clearTimeout(t.hold);
      if (t.dragging) {
        const at = thumbDropIndex(e.clientX, thumbs.map(x => x.getBoundingClientRect()));
        endThumbDrag(true);
        if (at !== t.i && at !== t.i + 1) movePage(t.i, at); else go(t.i);
        return;
      }
      const scrolled = t.scrolling; endThumbDrag(scrolled);
      if (!scrolled) go(t.i);
    };
    c.onpointercancel = () => cancelThumbDrag();
    s.appendChild(c); thumbs.push(c); thumb(i);
  });
}
function syncSpeed() {
  const rate = rateOf(doc), choices = RATES.slice();
  if (!choices.some(x => x.rate === rate)) choices.push({ rate, name: rate + ' a second' });
  const sig = choices.map(x => x.rate + ':' + x.name).join('|');
  const sel = $('speed');
  if (sel.dataset.sig !== sig) {
    sel.replaceChildren(...choices.map(x => { const o = document.createElement('option'); o.value = String(x.rate); o.textContent = x.name; return o; }));
    sel.dataset.sig = sig;
  }
  sel.value = String(rate);
  $('fps').textContent = rateName(rate) ? rate + ' a second' : '';   // an odd old rate is already spelled out in the list
}
function refresh() {
  if (sel && (sel.i !== cur || sel.layer !== layer)) sel = null;
  draw(); document.body.dataset.tool = tool;
  $('count').textContent = (cur + 1) + ' / ' + doc.pages.length;
  thumbs.forEach((c, i) => c.classList.toggle('cur', i === cur));
  if (thumbs[cur] && !timer) thumbs[cur].scrollIntoView({ block: 'nearest', inline: 'nearest' });
  document.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === tool));
  document.querySelectorAll('[data-layer]').forEach(b => b.classList.toggle('on', +b.dataset.layer === layer));
  [...$('sizes').children].forEach((b, i) => b.classList.toggle('on', BRUSHSIZES[i] === size));
  [...$('pats').children].forEach((b, i) => b.classList.toggle('on', i === pat));
  [...$('stamps').children].forEach((b, i) => b.classList.toggle('on', tool === 'stamp' && i === stampNo));
  [...$('stampsizes').children].forEach((b, i) => b.classList.toggle('on', i === stampScale));
  [...$('textsizes').children].forEach((b, i) => b.classList.toggle('on', i === textScale));
  $('onion').classList.toggle('on', onion); $('loop').classList.toggle('on', doc.loop); $('pingpong').classList.toggle('on', !!doc.pingpong);
  [...$('papers').children].forEach((b, i) => { b.classList.toggle('on', doc.paper === i); b.disabled = readOnly; });
  document.querySelectorAll('[data-ghost]').forEach(b => b.classList.toggle('on', onion && +b.dataset.ghost === ghostBack));
  $('ghostafter').classList.toggle('on', onion && ghostAhead);
  syncSpeed();
  $('hold').value = holdOf(doc.pages[cur]); $('holdn').textContent = holdOf(doc.pages[cur]) + ' beat' + (holdOf(doc.pages[cur]) > 1 ? 's' : '');
  const sf = soundFlags(doc.pages[cur]); EFFECTNAMES.forEach((n, i) => $('snd' + i).classList.toggle('on', sf[i]));
  $('mute').textContent = muted ? 'Muted' : 'Mute'; $('mute').classList.toggle('on', muted);
  $('tracelevel').value = traceLevel; $('tracen').textContent = traceLevel; $('tracedither').checked = traceDither;
  $('tracelevel').disabled = readOnly || !traceGray; $('tracedither').disabled = readOnly || !traceGray; $('trace').disabled = readOnly;
  $('record').textContent = recActive ? 'Stop recording' : 'Record'; $('record').classList.toggle('on', recActive);
  $('removetrack').disabled = readOnly || !doc.audio;
  $('speed').disabled = readOnly; $('hold').disabled = readOnly;
  $('undo').disabled = readOnly || !undoS.length; $('redo').disabled = readOnly || !redoS.length; $('del').disabled = readOnly || doc.pages.length < 2;
  $('moveearlier').disabled = readOnly || cur === 0; $('movelater').disabled = readOnly || cur === doc.pages.length - 1;
  const hasSel = selActive();
  ['sel-copy', 'sel-cut', 'sel-flipx', 'sel-flipy', 'sel-del'].forEach(id => { const b = $(id); if (b) b.disabled = readOnly || !hasSel; });
  $('sel-paste').disabled = readOnly || !clip;
  ['clear', 'add', 'addbefore', 'dup', 'reverse', 'loop', 'pingpong', 'hold', 'snd0', 'snd1', 'snd2', 'record', 'swap', 'lnext', 'title'].forEach(id => { $(id).disabled = readOnly; });
  $('snd0').disabled = readOnly; $('snd1').disabled = readOnly; $('snd2').disabled = readOnly;
  $('zoom').textContent = 'Zoom ' + zoom + 'x'; $('zoom').classList.toggle('on', zoom > 1);
  // the layer menu: each layer as a row with its own picture, ink and hide switch, front on top
  [0, 1].forEach(i => {
    const p = doc.pages[cur], c = $('lprev' + i), k = $('link' + i);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; c.im = null; }
    if (!c.im) c.im = c.getContext('2d').createImageData(W, H);
    paint(c.getContext('2d'), c.im, indices({ l: [p.l[i], p.l[i]], c: [p.c[i], p.c[i]] }));
    k.style.background = `rgb(${PAL[doc.paper][p.c[i] + 1]})`; k.disabled = readOnly;
    $('hide' + i).textContent = hidden[i] ? 'Show' : 'Hide'; $('hide' + i).setAttribute('aria-label', (hidden[i] ? 'Show ' : 'Hide ') + layerName(i) + ' layer');
    c.parentElement.parentElement.classList.toggle('off', hidden[i]);
  });
  $('hide0').classList.toggle('on', hidden[0]); $('hide1').classList.toggle('on', hidden[1]); $('merge').disabled = readOnly || layer === 1;
  $('play').textContent = timer ? 'Stop' : 'Play'; document.body.classList.toggle('playing', !!timer); $('title').textContent = doc.name;
}
function changed(all) { dirty = true; if (all) rebuildStrip(); else thumb(cur); refresh(); saveSoon(); }
function fitScale(w, h, mobile) {
  const raw = Math.min((w - 16) / W, (h - 24) / H);
  return mobile ? Math.max(.5, raw) : raw >= 2 ? Math.floor(raw) : Math.max(1, Math.floor(raw * 2) / 2);
}
function fit() {
  const st = $('stage'), k = fitScale(st.clientWidth, st.clientHeight, document.body.classList.contains('mobile'));
  cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px';
  applyZoom();
}
const zoomStep = (z, up) => up ? Math.min(4, z * 2) : Math.max(1, z / 2);
function applyZoom() {
  clampPan();
  cv.style.transform = zoom === 1 ? '' : `translate(${panX}px, ${panY}px) scale(${zoom})`;
  cv.classList.toggle('zoomed', zoom > 1);
}
function clampPan() {
  const st = $('stage'), bw = cv.offsetWidth * zoom, bh = cv.offsetHeight * zoom;
  const mx = Math.max(0, (bw - st.clientWidth) / 2), my = Math.max(0, (bh - st.clientHeight) / 2);
  panX = Math.max(-mx, Math.min(mx, panX)); panY = Math.max(-my, Math.min(my, panY));
}
// Keep the page point under the pointer still while zooming; the pan is clamped only if the page edge needs it.
function panForZoom(z, clientX, clientY, r, scx, scy, bw, bh) {
  const fx = (clientX - r.left) / r.width, fy = (clientY - r.top) / r.height;
  return [clientX - scx - (fx - .5) * bw * z, clientY - scy - (fy - .5) * bh * z];
}
function zoomTo(z, clientX, clientY) {
  const st = $('stage').getBoundingClientRect(), r = cv.getBoundingClientRect();
  if (r.width && r.height) [panX, panY] = panForZoom(z, clientX, clientY, r, st.left + st.width / 2, st.top + st.height / 2, cv.offsetWidth, cv.offsetHeight);
  zoom = z; if (zoom === 1) spaceDown = false; applyZoom(); refresh();
  say(zoom === 1 ? 'Zoom off: the whole page.' : 'Zoomed ' + zoom + 'x around the pointer. Drag with the middle button, or hold Space and drag, to look around.');
}
function setZoom(z) {
  const st = $('stage').getBoundingClientRect();
  zoomTo(z, st.left + st.width / 2 + panX, st.top + st.height / 2 + panY);
}

// ---- phone layout: a bottom drawer holds the panels, and the page uses the width it has ----
const mobileQuery = window.matchMedia('(max-width: 600px), (max-height: 500px)');   // a phone upright, or on its side
let drawerOpen = false, barHidden = false;
const sideways = (w, h) => w > h && h <= 500;
const barLabels = wide => wide ? { dup: 'Copy', pingpong: 'Back & forth' } : { dup: 'Copy page', pingpong: 'There and back' };
function applyBarLabels() {
  const l = barLabels(document.body.classList.contains('wide'));
  $('dup').textContent = l.dup; $('pingpong').textContent = l.pingpong;
}
function layoutForScreen(mobile = mobileQuery.matches) {
  const mainEl = document.querySelector('main'), stageEl = $('stage');
  const toolsPanel = document.querySelector('.panel[aria-label="Tools"]'), layersPanel = document.querySelector('.panel[aria-label="Layers"]');
  document.body.classList.toggle('mobile', mobile);
  document.body.classList.toggle('wide', mobile && sideways(innerWidth, innerHeight));
  applyBarLabels();
  if (mobile) { if (toolsPanel.parentElement !== $('drawerscroll')) $('drawerscroll').append(toolsPanel, layersPanel); }
  else {
    if (toolsPanel.parentElement === $('drawerscroll')) { mainEl.insertBefore(toolsPanel, stageEl); mainEl.appendChild(layersPanel); }
    drawerOpen = false; document.body.classList.remove('drawer-open'); $('drawertoggle').setAttribute('aria-expanded', 'false'); $('drawer').setAttribute('aria-hidden', 'true');
  }
  fit();
}
function toggleDrawer() {
  if (!document.body.classList.contains('mobile')) return;
  drawerOpen = !drawerOpen; document.body.classList.toggle('drawer-open', drawerOpen);
  if (drawerOpen && barHidden && document.body.classList.contains('wide')) togglePageBar();
  if (drawerOpen) $('drawerscroll').scrollTop = 0;
  $('drawertoggle').setAttribute('aria-expanded', String(drawerOpen)); $('drawer').setAttribute('aria-hidden', String(!drawerOpen));
}
function togglePageBar() {
  if (!document.body.classList.contains('mobile')) return;
  barHidden = !barHidden;
  document.body.classList.toggle('bar-hidden', barHidden);
  $('barhide').textContent = barHidden ? '▴' : '▾';
  $('barhide').title = barHidden ? 'Show the page bar' : 'Hide the page bar';
  $('barhide').setAttribute('aria-expanded', String(!barHidden));
  fit();
}
// ---- pointer ----
let stroke = null, gesture = null, gestureBlock = false;
const SHAPES = ['line', 'box', 'oval'];
const pointers = new Map();
const twoFinger = (a, b) => ({ d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 });
const pinchStep = (z, ratio) => ratio > 1.3 ? zoomStep(z, true) : ratio < .77 ? zoomStep(z, false) : z;
function thumbDropIndex(x, rects) {
  for (let i = 0; i < rects.length; i++) if (x < rects[i].left + rects[i].width / 2) return i;
  return rects.length;
}
function thumbCanDrag(pointerType, dx, dy, held, locked) {
  if (locked) return false;
  if (pointerType === 'touch') return !!held;
  return Math.hypot(dx, dy) >= 6;
}
function thumbScrolls(pointerType, dx, dy, held) {
  return pointerType === 'touch' && !held && Math.hypot(dx, dy) > 8;
}
function clearThumbMarker() { thumbs.forEach(x => x.classList.remove('drop-left', 'drop-right')); }
function thumbMarker(at) {
  clearThumbMarker();
  if (!thumbs.length) return;
  if (at <= 0) thumbs[0].classList.add('drop-left');
  else if (at >= thumbs.length) thumbs[thumbs.length - 1].classList.add('drop-right');
  else thumbs[at].classList.add('drop-left');
}
function updateThumbDrop() {
  const t = thumbDrag; if (!t || !t.dragging) return;
  t.dropAt = thumbDropIndex(t.lastX, thumbs.map(x => x.getBoundingClientRect()));
  thumbMarker(t.dropAt);
}
function thumbAutoScroll() {
  thumbScrollRaf = 0;
  const t = thumbDrag; if (!t || !t.dragging) return;
  const s = $('strip'), r = s.getBoundingClientRect();
  if (t.lastX < r.left + 30) s.scrollLeft -= 10;
  else if (t.lastX > r.right - 30) s.scrollLeft += 10;
  updateThumbDrop();
  thumbScrollRaf = requestAnimationFrame(thumbAutoScroll);
}
function startThumbDrag(t) {
  if (!t || t.dragging) return;
  t.dragging = true; clearTimeout(t.hold); t.el.classList.add('dragging'); updateThumbDrop();
  if (!thumbScrollRaf) thumbScrollRaf = requestAnimationFrame(thumbAutoScroll);
}
function endThumbDrag(keepScroll) {
  const t = thumbDrag; if (!t) return;
  clearTimeout(t.hold);
  if (thumbScrollRaf) { cancelAnimationFrame(thumbScrollRaf); thumbScrollRaf = 0; }
  t.el.classList.remove('pressing', 'dragging'); clearThumbMarker();
  if (!keepScroll) $('strip').scrollLeft = t.startScroll;
  thumbDrag = null;
}
function cancelThumbDrag() {
  const t = thumbDrag; if (!t) return;
  const restore = !t.scrolling;
  endThumbDrag(!restore);
}
function cancelTouchStroke() {
  if (stroke) {
    if (stroke.base) doc.pages[stroke.page].l[stroke.layer].set(stroke.base);
    if (stroke.hist !== undefined && undoS.length === stroke.hist) undoS.pop();
    if (stroke.redo) redoS = stroke.redo;
    stroke = null; draw();
  }
  if (selecting) {
    const s = selecting;
    if (s.type === 'move') {
      if (s.base) doc.pages[s.page].l[s.layer].set(s.base);
      if (s.hist !== undefined && undoS.length === s.hist) undoS.pop();
      if (s.redo) redoS = s.redo;
    } else sel = s.selBefore;
    selecting = null; draw();
  }
  if (panning) { panning = null; cv.classList.remove('panning'); }
  refresh();
}
function beginPinch() {
  cancelTouchStroke();
  const pts = [...pointers.values()].slice(0, 2), g = twoFinger(pts[0], pts[1]);
  gesture = { d: g.d, cx: g.cx, cy: g.cy }; gestureBlock = true;
}
const pagePoint = (clientX, clientY, r) => [Math.floor((clientX - r.left) * W / r.width), Math.floor((clientY - r.top) * H / r.height)];
const at = e => pagePoint(e.clientX, e.clientY, cv.getBoundingClientRect());
cv.addEventListener('pointerdown', e => {
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (err) {} beginPinch(); return; }
  if (gestureBlock) return;
  if (zoom > 1 && (e.button === 1 || (e.button === 0 && spaceDown))) {
    e.preventDefault(); stop(); cv.setPointerCapture(e.pointerId);
    panning = { x: e.clientX, y: e.clientY, px: panX, py: panY }; cv.classList.add('panning');
    return;
  }
  if (e.button > 0) return;
  stop();
  if (readOnly) { say('This book is locked. Unlock it in the gallery to draw.'); return; }
  if (!needShown(layer)) return;
  cv.setPointerCapture(e.pointerId);
  const [x, y] = at(e), a = doc.pages[cur].l[layer];
  if (tool === 'select') { beginSelect(x, y); return; }
  if (tool === 'text') {
    if (!textValue) { askText(); return; }
    if (x >= 0 && y >= 0 && x < W && y < H) placeText(a, x, y);
    return;
  }
  if (tool === 'stamp') { if (x < 0 || y < 0 || x >= W || y >= H) return; snap(); placeStamp(a, x, y); changed(); return; }
  if (tool === 'fill') { snap(); if (x >= 0 && y >= 0 && x < W && y < H) fill(a, x, y); changed(); return; }
  const base = a.slice(), redo = redoS.slice();
  snap();
  const meta = { page: cur, layer, base, hist: undoS.length, redo };
  if (SHAPES.includes(tool)) { stroke = { x0: x, y0: y, x, y, src: base, shape: tool, ...meta }; shape(a, x, y, x, y, tool, false); draw(); return; }
  stroke = { x, y, x0: x, y0: y, src: tool === 'move' ? base : null, ...meta };
  if (tool !== 'move') stamp(a, x, y, tool === 'pen' ? 1 : 0);
  draw();
});
cv.addEventListener('pointermove', e => {
  if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (gesture && pointers.size >= 2) {
    const pts = [...pointers.values()].slice(0, 2), now = twoFinger(pts[0], pts[1]);
    const z = pinchStep(zoom, now.d / Math.max(1, gesture.d));
    if (z !== zoom) { zoomTo(z, now.cx, now.cy); gesture.d = now.d; }
    else if (zoom > 1) { panX += now.cx - gesture.cx; panY += now.cy - gesture.cy; applyZoom(); }
    gesture.cx = now.cx; gesture.cy = now.cy;
    e.preventDefault(); return;
  }
  if (gestureBlock) return;
  if (panning) { panX = panning.px + e.clientX - panning.x; panY = panning.py + e.clientY - panning.y; applyZoom(); return; }
  const [x, y] = at(e);
  if (tool === 'select') { if (selecting) moveSelect(x, y); return; }
  if (tool === 'stamp' || tool === 'text') { hover = { x, y }; draw(); return; }
  if (!stroke) return;
  const p = doc.pages[cur];
  if (stroke.shape) { p.l[layer].set(stroke.src); shape(p.l[layer], stroke.x0, stroke.y0, x, y, stroke.shape, e.shiftKey); }
  else if (tool === 'move') p.l[layer] = shifted(stroke.src, x - stroke.x0, y - stroke.y0);
  else line(p.l[layer], stroke.x, stroke.y, x, y, tool === 'pen' ? 1 : 0);
  stroke.x = x; stroke.y = y; draw();
});
const endStroke = e => {
  pointers.delete(e.pointerId);
  if (gesture) { if (pointers.size < 2) gesture = null; if (pointers.size === 0) gestureBlock = false; return; }
  if (gestureBlock) { if (pointers.size === 0) gestureBlock = false; return; }
  if (e.type === 'pointercancel') { cancelTouchStroke(); return; }
  if (panning) { panning = null; cv.classList.remove('panning'); return; }
  if (selecting) { finishSelect(); return; }
  if (!stroke) return;
  if (stroke.shape) { const a = doc.pages[cur].l[layer]; a.set(stroke.src); shape(a, stroke.x0, stroke.y0, stroke.x, stroke.y, stroke.shape, e.shiftKey); }
  stroke = null; changed();
};
cv.addEventListener('pointerup', endStroke); cv.addEventListener('pointercancel', endStroke);
cv.addEventListener('pointerleave', () => { if (hover) { hover = null; draw(); } });
cv.addEventListener('wheel', e => {
  if (!e.deltaY) return;
  const z = zoomStep(zoom, e.deltaY < 0);
  if (z !== zoom) zoomTo(z, e.clientX, e.clientY);
  e.preventDefault();
}, { passive: false });

// ---- sound: effects are made with WebAudio, no files; decisions are separate from the waves ----
let audioCtx = null;
function audio() {
  if (!audioCtx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    audioCtx = new C();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function pageEffects(p) { const f = soundFlags(p); return EFFECTS.filter((e, i) => f[i]); }
const soundForPage = p => muted ? [] : pageEffects(p);
function playEffect(name, dest, c = audio()) {
  if (!c) return;
  const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
  o.connect(g); g.connect(dest || c.destination); if (dest) g.connect(c.destination);
  o.start(t);   // before any stop(): WebKit refuses a stop that comes first, and the sound was silent there
  if (name === 'boing') {
    o.type = 'sine'; o.frequency.setValueAtTime(480, t); o.frequency.exponentialRampToValueAtTime(150, t + .18);
    g.gain.setValueAtTime(.22, t); g.gain.exponentialRampToValueAtTime(.001, t + .24); o.stop(t + .25);
  } else if (name === 'thump') {
    o.type = 'triangle'; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(45, t + .16);
    g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.001, t + .2); o.stop(t + .21);
  } else {
    o.type = 'square'; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(1350, t + .09);
    g.gain.setValueAtTime(.09, t); g.gain.exponentialRampToValueAtTime(.001, t + .12); o.stop(t + .13);
  }
}
function playbackSounds() { return videoActive ? pageEffects(doc.pages[cur]) : soundForPage(doc.pages[cur]); }
function playPageSounds() { for (const e of playbackSounds()) { try { playEffect(e, soundDest); } catch (err) {} } }
// The recorded track follows one pass of the book, so its time offsets come from the same holds and bounce order.
function pageTimes() {
  const n = doc.pages.length, order = [];
  for (let i = 0; i < n; i++) order.push(i);
  if (doc.pingpong && n > 1) for (let i = n - 2; i >= 0; i--) order.push(i);
  const out = []; let t = 0;
  for (const i of order) { out.push({ page: i, at: t }); t += playWait(doc.pages[i]); }
  return out;
}
function trackOffset(page) { const e = pageTimes().find(x => x.page === page); return e ? e.at : 0; }
function startTrack() {
  if (!doc.audio) return;
  if (!audioEl || audioSrc !== doc.audio) { audioEl = new Audio(doc.audio); audioSrc = doc.audio; }
  audioEl.pause(); audioEl.currentTime = trackOffset(cur) / 1000; audioEl.loop = !!doc.loop; audioEl.muted = muted;
  audioEl.play().catch(() => {});
}
function endRecording() { if (rec && rec.state !== 'inactive') rec.stop(); }
function saveRecordedTrack(book, data) {
  book.audio = data;
  if (book === doc) { dirty = true; changed(); say('Track recorded. It is kept with the book and will play with the animation.'); }
  else { store.put(book); refresh(); say('Track saved with "' + book.name + '".'); }
}
function startRecording() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return say('This browser cannot record from a microphone.');
  const book = doc;
  navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
    if (book !== doc) { stream.getTracks().forEach(t => t.stop()); return say('The book changed while the microphone was being opened. Nothing was recorded.'); }
    if (timer) stop();
    recStream = stream; recChunks = []; recActive = true; soundDest = null;
    const type = window.MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? { mimeType: 'audio/webm;codecs=opus' } : {};
    rec = new MediaRecorder(stream, type);
    rec.ondataavailable = e => { if (e.data && e.data.size) recChunks.push(e.data); };
    rec.onstop = () => {
      recActive = false;
      if (recStream) recStream.getTracks().forEach(t => t.stop());
      recStream = null;
      const blob = new Blob(recChunks, { type: rec.mimeType || 'audio/webm' }), reader = new FileReader();
      reader.onload = () => saveRecordedTrack(book, String(reader.result));
      reader.readAsDataURL(blob); rec = null; refresh();
    };
    rec.start();
    playOnce = true; playDir = 1; cur = 0; refresh(); playPageSounds(); schedulePlay();
    say('Recording from the microphone; the animation plays once.');
  }).catch(() => say('The microphone was refused or is not there. Nothing was recorded.'));
}
// ---- video: the page canvas plus the same sound mix into one webm ----
const VIDEO_TYPES = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
function pickVideoMime(supported) { return VIDEO_TYPES.find(t => supported(t)) || null; }
function videoMime() { return window.MediaRecorder && cv.captureStream ? pickVideoMime(t => !MediaRecorder.isTypeSupported || MediaRecorder.isTypeSupported(t)) : null; }
function endVideo() {
  if (!videoActive) return;
  videoActive = false; soundDest = null;
  if (videoRec && videoRec.state !== 'inactive') videoRec.stop();
  if (videoTrackEl) videoTrackEl.pause();
}
function makeVideo() {
  const videoBook = doc, mime = videoMime();
  if (!mime) return say('This browser cannot make a video. GIF export is still there.');
  let ac = null;
  try { ac = audio(); } catch (err) {}
  if (!ac) return say('This browser has no sound engine for a video. GIF export is still there.');
  if (timer) stop();
  const stream = cv.captureStream(30);
  videoDest = ac.createMediaStreamDestination();
  videoDest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
  videoChunks = [];
  videoTrackEl = doc.audio ? new Audio(doc.audio) : null; videoSrcNode = null;
  if (videoTrackEl) { videoSrcNode = ac.createMediaElementSource(videoTrackEl); videoSrcNode.connect(ac.destination); videoSrcNode.connect(videoDest); }
  try { videoRec = new MediaRecorder(stream, { mimeType: mime }); } catch (e) { videoSrcNode = null; videoTrackEl = null; videoDest = null; return say('This browser cannot make a video. GIF export is still there.'); }
  videoRec.ondataavailable = e => { if (e.data && e.data.size) videoChunks.push(e.data); };
  videoRec.onstop = () => {
    download(fileName(videoBook) + '.webm', new Blob(videoChunks, { type: videoRec.mimeType || mime }));
    if (videoSrcNode) { try { videoSrcNode.disconnect(); } catch (e) {} }
    videoRec = null; videoTrackEl = null; videoSrcNode = null; videoDest = null; refresh();
    say('Video made with its sound. GIF export is still there.');
  };
  videoActive = true; soundDest = videoDest; playOnce = true; playDir = 1; cur = 0; refresh();
  try { videoRec.start(); } catch (err) { videoActive = false; soundDest = null; videoRec = null; return say('This browser cannot make a video. GIF export is still there.'); }
  playPageSounds();
  if (videoTrackEl) { videoTrackEl.currentTime = 0; videoTrackEl.play().catch(() => {}); }
  schedulePlay(); say('Making the video now; it plays once with its sound.');
}
// ---- playing ----
function stop() {
  if (timer) { clearTimeout(timer); timer = null; refresh(); }
  if (audioEl) audioEl.pause();
  if (videoActive) endVideo();
  if (recActive) endRecording();
}
const playWait = p => 1000 / rateOf(doc) * holdOf(p);
function nextStep(at, dir, last, pingpong, loop) {
  if (pingpong) {
    if (dir > 0) return at < last ? { cur: at + 1, dir: 1 } : last === 0 ? { cur: 0, dir: -1 } : { cur: at - 1, dir: -1 };
    if (at > 0) return { cur: at - 1, dir: -1 };
    if (loop) return { cur: Math.min(1, last), dir: 1 };
    return { cur: 0, dir: 1, stop: true };
  }
  if (at < last) return { cur: at + 1, dir: 1 };
  if (loop) return { cur: 0, dir: 1 };
  return { cur: at, dir: 1, stop: true };
}
function schedulePlay() {
  timer = setTimeout(() => {
    if (!timer) return;
    const s = nextStep(cur, playDir, doc.pages.length - 1, doc.pingpong, playOnce ? false : doc.loop);
    if (s.stop) return stop();
    cur = s.cur; playDir = s.dir; refresh(); playPageSounds(); schedulePlay();
  }, playWait(doc.pages[cur]));
}
function play() {
  if (timer) return stop();
  if (doc.pages.length < 2) return say('A book needs at least two pages to move. Press "+ Page".');
  playOnce = false; playDir = 1; soundDest = null; refresh(); playPageSounds(); startTrack(); schedulePlay();
}
function stepPage(d) { stop(); go(cur + d); }

// ---- keeping the book: in the browser, as a file, as a GIF ----
function pack(a, w = W, h = H) { const n = w * h, b = new Uint8Array(n / 8); for (let i = 0; i < n; i++) if (a[i]) b[i >> 3] |= 1 << (i & 7); let s = ''; for (const v of b) s += String.fromCharCode(v); return btoa(s); }
function unpack(s, w = W, h = H) { const n = w * h, b = atob(s), a = new Uint8Array(n); if (b.length !== n / 8) throw new Error('page size'); for (let i = 0; i < n; i++) a[i] = (b.charCodeAt(i >> 3) >> (i & 7)) & 1; return a; }
const MAXTRACK = 12 * 1024 * 1024;
const trackTooBig = audio => audio.length > MAXTRACK;
function packBook(b) {
  const size = bookSize(b);
  const j = { hopbook: 1, name: b.name, w: size.w, h: size.h, paper: b.paper, speed: rateOf(b), rate: true, loop: b.loop, pingpong: !!b.pingpong, pages: b.pages.map(p => ({ c: p.c, l: p.l.map(a => pack(a, size.w, size.h)), h: holdOf(p), s: soundFlags(p) })) };
  if (b.audio) j.audio = b.audio;
  return j;
}
const toFile = () => JSON.stringify(packBook(doc));
function backupText(list) { return JSON.stringify({ hopbookBackup: 1, books: list.map(packBook) }); }
function parseBackup(text) {
  const j = JSON.parse(text);
  if (j.hopbookBackup !== 1 || !Array.isArray(j.books) || !j.books.length) throw new Error('not a Hopbook backup');
  return j.books.map(b => fromFile(JSON.stringify(b)));
}
function restoreBackup(text) {
  let books;
  try { books = parseBackup(text); } catch (err) { tell('Could not restore that backup (' + err.message + '). Nothing was added.'); return; }
  books.forEach(b => { b.locked = false; store.put(b); });
  tell('Restored ' + books.length + ' book' + (books.length > 1 ? 's' : '') + '.');
  buildGallery();
}
function fromFile(text) {                                   // a file from outside: check everything before it becomes the book
  const j = JSON.parse(text), ok = n => Number.isInteger(n);
  if (j.hopbook !== 1 || !Array.isArray(j.pages) || !j.pages.length || j.pages.length > MAXPAGES) throw new Error('not a Hopbook file');
  const size = j.w === undefined && j.h === undefined ? PAGESIZES[0] : sizeOf(j.w, j.h);
  if (!size) throw new Error('bad page size');
  const w = size.w, h = size.h;
  if (j.pingpong !== undefined && typeof j.pingpong !== 'boolean') throw new Error('bad play mode');
  if (j.audio !== undefined && (typeof j.audio !== 'string' || !j.audio.startsWith('data:audio/'))) throw new Error('bad recorded track');
  if (j.audio !== undefined && trackTooBig(j.audio)) throw new Error('the recorded track is larger than 12 MB');
  if (j.paper !== undefined && !(ok(j.paper) && j.paper >= 0 && j.paper < PAPERNAMES.length)) throw new Error('bad paper');
  if (j.rate !== undefined && typeof j.rate !== 'boolean') throw new Error('bad speed');
  let speed;
  if (j.rate === true) { if (!knownRate(j.speed)) throw new Error('bad speed'); speed = j.speed; }
  else { const idx = ok(j.speed) && j.speed >= 0 && j.speed < OLD_FPS.length ? j.speed : 4; speed = OLD_FPS[idx]; }
  return { id: newId(), name: typeof j.name === 'string' && j.name.trim() ? j.name.trim().slice(0, 60) : 'Opened book', paper: j.paper === undefined ? 0 : j.paper, w, h, speed, rate: true, loop: !!j.loop, pingpong: !!j.pingpong, audio: j.audio || null,
    pages: j.pages.map(p => { if (!Array.isArray(p.l) || p.l.length !== 2 || !Array.isArray(p.c)) throw new Error('bad page'); if (p.h !== undefined && !(ok(p.h) && p.h >= 1 && p.h <= 8)) throw new Error('bad hold');
      if (p.s !== undefined && (!Array.isArray(p.s) || p.s.length !== 3 || !p.s.every(v => typeof v === 'boolean'))) throw new Error('bad page sound');
      return { l: p.l.map(a => unpack(a, w, h)), c: [0, 1].map(k => { if (!ok(p.c[k]) || p.c[k] < 0 || p.c[k] >= INKNAMES.length) throw new Error('bad ink'); return p.c[k]; }), h: p.h === undefined ? 1 : p.h, s: p.s === undefined ? [false, false, false] : p.s.slice() }; }) };
}
function saveViaAndroid(name, dataUrl, mime) {
  if (!window.Hopbook || typeof window.Hopbook.save !== 'function') return false;
  const cut = dataUrl.indexOf(',');
  window.Hopbook.save(name, cut >= 0 ? dataUrl.slice(cut + 1) : dataUrl, mime || 'application/octet-stream');
  return true;
}
function download(name, blob) {
  if (window.Hopbook && typeof window.Hopbook.save === 'function') {
    const reader = new FileReader();
    reader.onload = () => { try { saveViaAndroid(name, String(reader.result), blob.type); } catch (e) {} };
    reader.readAsDataURL(blob);
    return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const gifDelay = p => Math.max(2, Math.round(100 / rateOf(doc) * holdOf(p)));
function pageCanvas(p, paper = doc.paper, hide = hidden) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), im = g.createImageData(W, H);
  paint(g, im, indices(p, null, hide), paper);
  return c;
}
const sheetLayout = n => ({ cols: Math.ceil(Math.sqrt(n)), rows: Math.ceil(n / Math.ceil(Math.sqrt(n))) });
function downloadCanvas(name, c) { c.toBlob(blob => { if (blob) download(name, blob); }, 'image/png'); }
function currentPagePNG() { downloadCanvas(fileName() + '-page-' + (cur + 1) + '.png', pageCanvas(doc.pages[cur])); say('Page ' + (cur + 1) + ' saved as a PNG.'); }
function spriteSheetPNG() {
  const n = doc.pages.length, { cols, rows } = sheetLayout(n);
  const c = document.createElement('canvas'); c.width = W * cols; c.height = H * rows;
  const g = c.getContext('2d');
  doc.pages.forEach((p, i) => g.drawImage(pageCanvas(p), (i % cols) * W, Math.floor(i / cols) * H));
  downloadCanvas(fileName() + '-sprite.png', c); say('All ' + n + ' pages saved as one sprite sheet.');
}
function gif(scale) {                                       // GIF89a, 8 colours, looping
  const w = W * scale, h = H * scale, out = [], pal = PAL[doc.paper], b16 = n => out.push(n & 255, n >> 8);
  for (const ch of 'GIF89a') out.push(ch.charCodeAt(0));
  b16(w); b16(h); out.push(0xF2, 0, 0);
  for (let i = 0; i < 8; i++) out.push(...(pal[i] || [0, 0, 0]));
  out.push(0x21, 0xFF, 11); for (const ch of 'NETSCAPE2.0') out.push(ch.charCodeAt(0)); out.push(3, 1, 0, 0, 0);
  for (const p of doc.pages) {
    const idx = indices(p, null, hidden), delay = gifDelay(p);
    out.push(0x21, 0xF9, 4, 0); b16(delay); out.push(0, 0, 0x2C); b16(0); b16(0); b16(w); b16(h); out.push(0, 3);
    const bytes = []; let acc = 0, nb = 0, bits = 4, next = 10, dict = new Map(), pre = -1;      // LZW, 3-bit symbols: clear = 8, end = 9
    const emit = c => { acc |= c << nb; nb += bits; while (nb >= 8) { bytes.push(acc & 255); acc >>= 8; nb -= 8; } };
    emit(8);
    for (let y = 0; y < h; y++) { const row = Math.floor(y / scale) * W; for (let x = 0; x < w; x++) {
      const k = idx[row + Math.floor(x / scale)];
      if (pre < 0) { pre = k; continue; }
      const key = pre * 8 + k, hit = dict.get(key);
      if (hit !== undefined) { pre = hit; continue; }
      emit(pre); dict.set(key, next++); if (next > (1 << bits) && bits < 12) bits++;
      if (next === 4096) { emit(8); dict = new Map(); next = 10; bits = 4; }
      pre = k;
    } }
    emit(pre); emit(9); if (nb) bytes.push(acc & 255);
    for (let i = 0; i < bytes.length; i += 255) { const part = bytes.slice(i, i + 255); out.push(part.length, ...part); }
    out.push(0);
  }
  out.push(0x3B); return new Uint8Array(out);
}
// every book is kept in the browser under "b:<id>"; without a database they last only until the tab closes
let db = null, saveT = 0, lastId = null; const mem = new Map();
const store = {
  all(cb) { if (!db) return cb([...mem.values()]); const r = db.transaction('kv').objectStore('kv').getAll(IDBKeyRange.bound('b:', 'b:\uffff')); r.onsuccess = () => cb(r.result); r.onerror = () => cb([...mem.values()]); },
  put(d) { d.modified = Date.now(); lastId = d.id; if (!db) return mem.set(d.id, d); const s = db.transaction('kv', 'readwrite').objectStore('kv'); s.put(d, 'b:' + d.id); s.put(d.id, 'last'); },
  del(id) { mem.delete(id); if (lastId === id) lastId = null; if (db) db.transaction('kv', 'readwrite').objectStore('kv').delete('b:' + id); },
};
function saveNow() { clearTimeout(saveT); if (dirty) { store.put(doc); dirty = false; } }
function saveSoon() { clearTimeout(saveT); saveT = setTimeout(saveNow, 800); }
function openDb(done) {
  let r; try { r = indexedDB.open('hopbook', 1); } catch (e) { return done(); }
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onerror = () => done();
  r.onsuccess = () => {
    db = r.result; const s = db.transaction('kv', 'readwrite').objectStore('kv'), old = s.get('book'), last = s.get('last');
    old.onsuccess = () => { const b = old.result; if (b && b.pages && b.pages.length) { b.id = newId(); b.name = 'My first book'; b.modified = Date.now(); s.put(b, 'b:' + b.id); s.put(b.id, 'last'); lastId = b.id; s.delete('book'); } };   // the single book of the first version
    last.onsuccess = () => { if (typeof last.result === 'string') lastId = last.result; };
    s.transaction.oncomplete = () => done(); s.transaction.onerror = () => done();
  };
}

// ---- title page and gallery ----
let ticker = null, shows = [];
function showOn(c, book) {
  const size = bookSize(book); c.width = size.w; c.height = size.h;
  const g = c.getContext('2d'), im = g.createImageData(size.w, size.h);
  shows.push({ c: g, im, book, i: 0 });
  withPageSize(size.w, size.h, () => paint(g, im, indices(book.pages[0]), book.paper));
}
function screen(name) {
  stop(); saveNow(); clearInterval(ticker); shows = []; document.body.dataset.screen = name;
  if (name !== 'editor') { drawerOpen = false; document.body.classList.remove('drawer-open'); $('drawertoggle').setAttribute('aria-expanded', 'false'); $('drawer').setAttribute('aria-hidden', 'true'); }
  if (name === 'splash') buildSplash();
  else if (name === 'gallery') buildGallery();
  else if (name === 'help') $('h-back').focus();
  else if (name === 'settings') { syncSettings(); $('set-back').focus(); }
  else { fit(); rebuildStrip(); refresh(); maybeWalk(); }
  if (name !== 'editor') ticker = setInterval(() => { for (const s of shows) { s.i = (s.i + 1) % s.book.pages.length; const size = bookSize(s.book); withPageSize(size.w, size.h, () => paint(s.c, s.im, indices(s.book.pages[s.i]), s.book.paper)); } }, 125);
}
function openBook(b) {
  saveNow(); const size = bookSize(b); b.w = size.w; b.h = size.h;
  if (b.rate !== true) { b.speed = rateOf(b); b.rate = true; }
  doc = b; W = size.w; H = size.h; N = W * H;
  cv.width = W; cv.height = H; img = ctx.createImageData(W, H);
  readOnly = !!b.locked; cur = 0; undoS = []; redoS = []; dirty = false; lastId = b.id; zoom = 1; panX = 0; panY = 0;
  sel = null; selecting = null; hidden = [false, false]; holdSnap = false; traceGray = null; tracePage = -1; screen('editor');
  say(readOnly ? 'This book is locked: you can look, play and export it, but not change it.' : 'Draw a little on each page, then press Play and watch it hop.');
}
function copyOf(b, name) { const size = bookSize(b); return { id: newId(), name, paper: b.paper, w: size.w, h: size.h, speed: rateOf(b), rate: true, loop: b.loop, pingpong: !!b.pingpong, audio: b.audio || null, pages: b.pages.map(clonePage) }; }
function keep(b) { doc = b; dirty = true; saveNow(); }            // put a book straight into the gallery
function buildSplash() {
  const ex = examples(), pick = ex[Math.floor(Math.random() * ex.length)];
  showOn($('s-show'), pick); $('s-cap').textContent = 'Now showing: ' + pick.name;
  $('s-cont').hidden = true;
  store.all(list => { const b = list.find(x => x.id === lastId); if (b) { $('s-cont').hidden = false; $('s-cont').textContent = 'Carry on with "' + b.name + '"'; $('s-cont').onclick = () => openBook(b); } });
}
function galleryList(list, query, sort) {
  const q = query.trim().toLowerCase(), shown = list.filter(b => !q || b.name.toLowerCase().includes(q));
  shown.sort(sort === 'name' ? (a, b) => a.name.localeCompare(b.name) : (a, b) => (b.modified || 0) - (a.modified || 0));
  return shown;
}
function card(b, mine) {
  const d = document.createElement('div'), c = document.createElement('canvas'), n = document.createElement('div'), m = document.createElement('small'), r = document.createElement('div');
  const btn = (t, f, tip, off) => { const x = document.createElement('button'); x.textContent = t; x.title = tip; x.onclick = f; x.disabled = !!off; r.appendChild(x); };
  const size = bookSize(b); d.className = 'card'; c.width = size.w; c.height = size.h; n.className = 'name'; n.textContent = b.name; r.className = 'row';
  m.textContent = b.pages.length + (b.pages.length === 1 ? ' page' : ' pages') + ', ' + rateText(rateOf(b)) + ' · ' + size.name + (b.locked ? ' · locked' : '');
  const open = () => mine ? openBook(b) : (keep(copyOf(b, b.name)), openBook(doc));
  c.title = mine ? (b.locked ? 'Open (locked)' : 'Open') : 'Open a copy'; c.onclick = open;
  btn('Play', () => viewBook(b, open, mine ? 'Open' : 'Open a copy'), 'Watch it play, without opening the editor');
  if (mine) {
    btn('Open', open, 'Open this book');
    btn('Duplicate', () => { const c2 = copyOf(b, (b.name + ' copy').slice(0, 60)); store.put(c2); buildGallery(); }, 'Make a copy of this book');
    btn('Rename', () => { if (!b.locked) askName(b, () => { store.put(b); buildGallery(); }); }, b.locked ? 'Unlock the book to rename it' : 'Change its name', b.locked);
    btn(b.locked ? 'Unlock' : 'Lock', () => { b.locked = !b.locked; store.put(b); buildGallery(); }, b.locked ? 'Let this book be changed again' : 'Make this book read-only until unlocked');
    btn('Delete', () => { if (b.locked) { tell('Unlock "' + b.name + '" before deleting it.'); return; } tell('Delete "' + b.name + '"? This cannot be undone.', 'Delete', () => { store.del(b.id); if (doc.id === b.id) { doc = newBook(); dirty = false; } buildGallery(); }); }, b.locked ? 'Unlock the book to delete it' : 'Remove it for good', b.locked);
  } else btn('Open a copy', open, 'Makes your own copy to play with; the example stays as it is');
  d.append(c, n, m, r); showOn(c, b); return d;
}
let view = null;
function viewPaint() { const v = view, s = bookSize(v.b); withPageSize(s.w, s.h, () => paint(v.g, v.im, indices(v.b.pages[v.i]), v.b.paper)); $('viewn').textContent = 'Page ' + (v.i + 1) + ' of ' + v.b.pages.length; }
function viewSounds() { if (!muted) for (const e of pageEffects(view.b.pages[view.i])) { try { playEffect(e); } catch (err) {} } }
function viewStop() {
  const v = view; if (!v) return;
  clearTimeout(v.timer); v.timer = 0; if (v.track) v.track.pause();
  $('viewplay').textContent = 'Play'; $('viewplay').title = 'Play it from the first page';
}
function viewStep() { const v = view, s = nextStep(v.i, v.dir, v.b.pages.length - 1, !!v.b.pingpong, !!v.b.loop); if (s.stop) return false; v.i = s.cur; v.dir = s.dir; return true; }
function viewTick() {
  const v = view;
  v.timer = setTimeout(() => { if (view !== v || !v.timer) return; if (!viewStep()) return viewStop(); viewPaint(); viewSounds(); viewTick(); }, 1000 / rateOf(v.b) * holdOf(v.b.pages[v.i]));
}
function viewPlay() {
  const v = view; if (v.timer) return viewStop();
  v.i = 0; v.dir = 1; viewPaint();
  if (v.b.pages.length < 2) return;
  viewSounds();
  if (v.b.audio) { v.track = v.track || new Audio(v.b.audio); v.track.currentTime = 0; v.track.loop = !!v.b.loop; v.track.muted = muted; v.track.play().catch(() => {}); }
  $('viewplay').textContent = 'Stop'; $('viewplay').title = 'Stop playing';
  viewTick();
}
function viewBook(b, open, openLabel) {
  const s = bookSize(b), c = $('viewcv'); c.width = s.w; c.height = s.h;
  const g = c.getContext('2d');
  view = { b, i: 0, dir: 1, timer: 0, track: null, g, im: g.createImageData(s.w, s.h), open };
  $('viewh').textContent = b.name; $('viewopen').textContent = openLabel;
  $('viewer').showModal(); viewPlay();
}
$('viewplay').onclick = () => viewPlay();
// the close event arrives late, so the buttons tidy up at once; the event still covers Escape
function viewEnd() { viewStop(); view = null; if ($('viewer').open) $('viewer').close(); }
$('viewopen').onclick = () => { const f = view.open; viewEnd(); f(); };
$('viewclose').onclick = viewEnd;
$('viewer').onclose = () => { if (!$('viewer').open) viewEnd(); };
function buildGallery() {
  shows = []; $('g-sort').value = gallerySort;
  const ex = galleryList(examples(), galleryQuery, 'name');
  $('g-ex').replaceChildren(...ex.map(b => card(b, false)));
  store.all(list => {
    const shown = galleryList(list, galleryQuery, gallerySort);
    $('g-none').textContent = galleryQuery ? 'No books match that search.' : 'Nothing here yet. Start a new book, or open a copy of an example below.';
    $('g-none').hidden = shown.length > 0;
    $('g-mine').replaceChildren(...shown.map(b => card(b, true)));
  });
}

// ---- the five examples, drawn by code ----
let EX = null;
function examples() {
  if (EX) return EX;
  const keepSize = size, keepPat = pat, keepW = W, keepH = H, keepN = N;
  W = 256; H = 192; N = W * H;
  const E = (a, cx, cy, rx, ry, v = 1, p = 0) => { for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) if (x >= 0 && y >= 0 && x < W && y < H && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && (!v || PATS[p](x, y))) a[y * W + x] = v; };
  const L = (a, x0, y0, x1, y1, s = 1, v = 1, p = 0) => { size = s; pat = p; line(a, Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), v); };
  const book = (name, paper, speed, inks, n, f) => ({ id: 'ex-' + name, name, paper, w: 256, h: 192, speed, rate: true, loop: true, pages: Array.from({ length: n }, (_, i) => { const pg = blankPage(); pg.c = inks; f(pg.l[0], pg.l[1], i, i / n); return pg; }) });
  const rnd = seed => () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const rabbit = (a, x, y, lean, tuck) => {                 // faces right; lean tips the ears back, tuck folds the legs in the air
    E(a, x - 15, y - 3, 4, 4); E(a, x, y, 15, 10 - tuck); E(a, x + 13, y - 11, 8, 7);
    L(a, x + 10, y - 16, x + 6 - lean, y - 33, 4); L(a, x + 15, y - 16, x + 14 - lean, y - 34, 4);
    E(a, x + 16, y - 12, 1.2, 1.2, 0); L(a, x + 21, y - 9, x + 22, y - 9, 1);
    if (tuck) { L(a, x - 10, y + 7, x - 20, y + 9, 3); L(a, x + 8, y + 7, x + 17, y + 4, 3); } else { L(a, x - 12, y + 9, x - 2, y + 10, 3); L(a, x + 6, y + 9, x + 14, y + 10, 3); }
  };
  const SV = (a, x0, y0, x1, y1, kind) => { const os = size, op = pat; size = 1; pat = 0; shape(a, x0, y0, x1, y1, kind, false); size = os; pat = op; };
  const R = (a, x, y, w, h, v = 1) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (xx >= 0 && yy >= 0 && xx < W && yy < H) a[yy * W + xx] = v; };
  const T = (a, text, x, y, sc = 1) => drawText(a, text, x, y, sc);
  EX = [
    book('Hop along', 0, 12, [0, 2], 16, (f, b, i, t) => {
      L(b, 0, 152, 255, 152, 2); const r = rnd(7); for (let k = 0; k < 26; k++) { const gx = r() * 256, h = 3 + r() * 5; L(b, gx, 152, gx - 2, 152 - h, 1); L(b, gx, 152, gx + 2, 152 - h, 1); }
      E(b, 214, 34, 15, 15); for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4 + (i % 2) * .39; L(b, 214 + Math.cos(an) * 20, 34 + Math.sin(an) * 20, 214 + Math.cos(an) * 27, 34 + Math.sin(an) * 27, 2); }
      const ph = (t * 2) % 1, up = Math.sin(ph * Math.PI), x = -24 + t * 304, y = 140 - up * 46;
      E(b, x, 158, 15 - up * 7, 3, 1, 1); rabbit(f, x, y, up > .15 ? 7 : 0, up > .15 ? 2 : 0);
    }),
    book('Bounce', 0, 12, [1, 0], 14, (f, b, i, t) => {
      L(b, 0, 166, 255, 166, 2); for (let x = 8; x < 256; x += 24) L(b, x, 172, x + 10, 172, 1);
      const ph = t * 2 - 1, h = 1 - ph * ph, low = h < .12, y = 150 - h * 112 + (low ? 6 : 0), x = 128 + Math.sin(t * Math.PI * 2) * 60;
      E(b, x, 170, 8 + (1 - h) * 12, 2.5, 1, 1);
      E(f, x, y, low ? 21 : 15, low ? 10 : 16); E(f, x - 5, y - (low ? 3 : 6), low ? 5 : 3.5, low ? 2 : 4, 0);
    }),
    book('Carrot day', 0, 6, [2, 1], 16, (f, b, i) => {
      const grow = Math.min(i, 7) / 7, pull = i < 9 ? 0 : Math.min(i - 9, 4) / 4, wig = i > 7 && i < 13 ? ((i % 2) * 2 - 1) * 3 : 0, top = 128 - pull * 64, cx = 128 + wig;
      for (let k = -2; k <= 2; k++) L(f, cx, top, cx + k * 9 * grow, top - (10 + (2 - Math.abs(k)) * 9) * grow - 2, 3);
      if (pull > 0) for (let y = 0; y < 62; y++) { const w = 13 * (1 - y / 62) + 1; if (top + y < 128 || true) L(b, cx - w, top + y, cx + w, top + y, 1, 1, top + y >= 128 ? 2 : 0); }
      L(b, 0, 128, 255, 128, 2); const r = rnd(3); for (let k = 0; k < 60; k++) E(b, r() * 256, 134 + r() * 54, 1, 1);
      if (i >= 13) { L(f, 60, 60, 76, 52, 2); L(f, 196, 60, 180, 52, 2); L(f, 128, 30, 128, 16, 2); }
    }),
    book('Night watch', 1, 4, [1, 0], 12, (f, b, i, t) => {
      E(b, 200, 46, 24, 24); E(b, 190, 38, 5, 5, 0); E(b, 208, 54, 3.5, 3.5, 0); E(b, 204, 34, 2, 2, 0);
      const r = rnd(11); for (let k = 0; k < 34; k++) { const x = r() * 256, y = r() * 110, big = (k + i) % 4 === 0; if (Math.hypot(x - 200, y - 46) < 30) continue; if (big) { L(b, x - 2, y, x + 2, y, 1); L(b, x, y - 2, x, y + 2, 1); } else L(b, x, y, x, y, 1); }
      for (let x = 0; x < 256; x++) { const top = 168 - 26 * Math.exp(-(((x - 88) / 70) ** 2)); L(b, x, top, x, 191, 1, 1, 1); L(b, x, top, x, top, 1); }
      rabbit(b, 84, 128, i % 6 === 2 ? 5 : i % 6 === 3 ? 3 : 0, 0);
      if (i >= 3 && i <= 9) { const k = (i - 3) / 6, x = 30 + k * 150, y = 14 + k * 62; L(f, x, y, x - 26, y - 11, 2); L(f, x - 26, y - 11, x - 46, y - 19, 1); E(f, x, y, 3, 3); }
    }),
    book('Rainy day', 0, 12, [0, 2], 12, (f, b, i, t) => {
      for (const [x, y, rx, ry] of [[96, 44, 30, 16], [128, 34, 34, 20], [164, 44, 30, 16], [130, 50, 52, 12]]) E(f, x, y, rx, ry);
      for (const [x, y, rx, ry] of [[96, 44, 27, 13], [128, 34, 31, 17], [164, 44, 27, 13], [130, 50, 49, 9]]) E(f, x, y, rx, ry, 0);
      const r = rnd(5); for (let k = 0; k < 22; k++) { const x = 74 + r() * 112, y = 66 + ((r() * 96 + i * 8) % 96); L(f, x, y, x - 2, y + 7, 1); }
      L(b, 0, 172, 255, 172, 2); const sway = Math.sin(t * Math.PI * 2) * 4, h = 30 + Math.min(i, 8) * 5;
      L(b, 128, 172, 128 + sway, 172 - h, 3); E(b, 118 + sway / 2, 172 - h / 2, 8, 3); E(b, 139 + sway / 2, 172 - h / 2 - 6, 8, 3);
      for (let k = 0; k < 6; k++) { const an = k * Math.PI / 3 + t * Math.PI * 2; E(b, 128 + sway + Math.cos(an) * 8, 172 - h - 4 + Math.sin(an) * 8, 5, 5, 1, 1); }
      E(b, 128 + sway, 172 - h - 4, 4, 4);
      for (const px of [40, 216]) { const w = 6 + ((i + (px > 100 ? 6 : 0)) % 12) * 1.5; L(b, px - w, 180, px + w, 180, 1); }
    }),
    book('Sky garden', 3, 12, [2, 3], 16, (f, b, i, t) => {
      SV(b, 202, 20, 238, 56, 'oval');
      for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4; L(b, 220 + Math.cos(an) * 20, 38 + Math.sin(an) * 20, 220 + Math.cos(an) * 27, 38 + Math.sin(an) * 27, 2); }
      stampAt(b, 7, (i * 18) % 300 - 20, 26, 2); stampAt(b, 7, (i * 18 + 150) % 300 - 20, 48, 1);
      L(b, 0, 138, 255, 138, 2);
      for (let x = 8; x < 256; x += 18) E(b, x, 143, 11, 6, 1, 1);
      for (let x = 0; x < 256; x += 12) { L(b, x, 152, x, 163, 1, 1, 2); L(b, x, 152, x - 2, 145, 1, 1, 2); }
      for (let k = 0; k < 5; k++) stampAt(f, 6, 24 + k * 46, 158 + (k % 2) * 8, 1);
      if (i % 4 === 0) stampAt(f, 0, 216, 168, 1);
      const ph = (t * 2) % 1, up = Math.sin(ph * Math.PI), x = -22 + t * 300, y = 118 - up * 42;
      E(f, x, 148, 14 - up * 6, 3, 1, 1); rabbit(f, x, y, up > .15 ? 6 : 0, up > .15 ? 2 : 0);
      if (i === 0) T(f, 'SKY', 86, 18, 2);
      if (i === 1) T(f, 'GARDEN', 60, 18, 2);
      if (i === 8) T(f, 'HOP!', 88, 44, 2);
    }),
    book('Pink picnic', 2, 8, [1, 3], 14, (f, b, i, t) => {
      stampAt(b, 7, (i * 14) % 290 - 20, 26, 2); stampAt(b, 7, 176, 48, 1);
      L(f, 0, 136, 255, 136, 2);
      for (let x = 2; x < 256; x += 7) { L(f, x, 140, x + 3, 146, 1, 1, 2); L(f, x, 140, x - 1, 148, 1, 1, 1); }
      for (let y = 148; y < 184; y += 8) for (let x = 24; x < 232; x += 8) if (((x + y) / 8 | 0) % 2 === 0) R(f, x, y, 8, 8, 1);
      L(f, 24, 148, 231, 148, 2); L(f, 24, 183, 231, 183, 2); L(f, 24, 148, 24, 183, 2); L(f, 231, 148, 231, 183, 2);
      SV(f, 166, 112, 196, 142, 'oval'); R(f, 158, 132, 46, 22, 1); L(f, 156, 132, 206, 132, 2);
      const atBasket = i >= 8, x = atBasket ? 138 : 38 + i * 13, y = 118 - (i % 3 === 0 ? 8 : 0);
      if (atBasket) stampAt(f, 0, x + 38, y - 30, 2);
      rabbit(f, x, y, i % 3 === 2 ? 5 : 0, 0);
      stampAt(f, 6, 54, 156, 1); stampAt(f, 5, 86, 142, 1); stampAt(f, 3, 216, 154, 1); stampAt(f, 2, 30, 156, 1);
      if (i === 0) T(f, 'PICNIC', 60, 16, 2);
    }),
    book('Night rain', 1, 4, [0, 3], 12, (f, b, i, t) => {
      E(b, 206, 44, 16, 16, 1, 0); E(b, 214, 38, 13, 13, 0);
      stampAt(b, 7, 30 + (i * 11) % 100, 28, 2);
      E(f, 110, 90, 46, 28, 1, 0); R(f, 60, 96, 100, 26, 0);
      for (let k = 0; k < 5; k++) E(f, 69 + k * 21, 98, 8, 5, 0);
      for (let k = 0; k < 5; k++) { const os = size, op = pat; size = 1; pat = 0; L(f, 110, 64, 66 + k * 22, 96, 1, 0); size = os; pat = op; }
      L(f, 110, 96, 110, 126, 3); L(f, 110, 126, 126, 136, 2);
      const r = rnd(17); for (let k = 0; k < 34; k++) { const x = r() * 256, y = (r() * 110 + i * 9) % 110; if (Math.abs(x - 110) < 50 && y > 60) continue; L(f, x, y, x - 3, y + 9, 1); }
      for (let x = 0; x < 256; x += 10) L(f, x, 154, x + 4, 158, 1, 1, 2);
      E(f, 110, 174, 42, 8, 1, 1); rabbit(f, 132, 142, 0, 0);
      if (i === 0) T(f, 'PLIP', 92, 16, 2);
      if (i === 6) T(f, 'PLOP', 92, 34, 2);
    }),
    book('Carrot chase', 0, 12, [2, 1], 16, (f, b, i, t) => {
      L(b, 16, 104, 240, 104, 2); L(b, 16, 114, 240, 114, 2);
      for (let x = 24; x < 240; x += 24) L(b, x, 96, x, 122, 3);
      L(b, 0, 148, 255, 148, 2);
      for (let x = 0; x < 256; x += 14) { L(b, x, 152, x, 164, 1, 1, 2); L(b, x, 152, x - 2, 145, 1, 1, 2); }
      const last = i === 15, x = 16 + (i / 15) * 170, y = 132 - (i % 2) * 4, up = (i % 2);
      const crop = last ? x + 30 : Math.min(228, x + 58);
      stampAt(f, 0, crop, last ? 92 : 118, 2);
      if (last) T(f, 'GOT IT!', 70, 24, 3);
      stampAt(f, 4, 232, 34, 1);
      E(f, x, 154, 16 - up * 6, 3, 1, 1); rabbit(f, x, y, up ? 6 : 0, up ? 2 : 0);
      stampAt(f, 1, 30 + (i * 13) % 70, 166, 1);
      if (i === 0) T(f, 'CATCH', 70, 22, 2);
      if (i === 9) T(f, 'GO!', 100, 46, 2);
    }),
  ];
  const sky = EX[5], picnic = EX[6], rain = EX[7], chase = EX[8];
  sky.pingpong = true; sky.pages[0].h = 4; sky.pages[1].h = 2; sky.pages[0].s = [false, false, true]; sky.pages[4].s = [true, false, false]; sky.pages[9].s = [false, true, false];
  picnic.pages[0].h = 3; picnic.pages[2].h = 2; picnic.pages[0].s = [false, true, false]; picnic.pages[7].s = [true, false, false];
  rain.pages[0].h = 2; rain.pages[6].h = 3; rain.pages[0].s = [false, true, false]; rain.pages[3].s = [false, false, true];
  chase.pingpong = true; chase.pages[0].h = 2; chase.pages[5].h = 2; chase.pages[9].h = 3; chase.pages[0].s = [true, false, false]; chase.pages[9].s = [false, false, true];
  size = keepSize; pat = keepPat; W = keepW; H = keepH; N = keepN; return EX;
}

// ---- buttons and keys ----
BRUSHSIZES.forEach(s => { const b = document.createElement('button'); b.className = 'dot'; b.title = 'Size ' + s; b.innerHTML = `<i style="width:${s * 2 + 2}px;height:${s * 2 + 2}px"></i>`; b.onclick = () => { size = s; refresh(); }; $('sizes').appendChild(b); });
['Solid', 'Checks', 'Dots', 'Stripes'].forEach((n, i) => {
  const b = document.createElement('button'), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 4;
  g.fillStyle = '#2a211c'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (PATS[i](x, y)) g.fillRect(x, y, 1, 1);
  b.className = 'pat'; b.title = n; b.style.backgroundImage = `url(${c.toDataURL()})`; b.style.backgroundSize = '8px 8px'; b.style.imageRendering = 'pixelated';
  b.onclick = () => { pat = i; refresh(); }; $('pats').appendChild(b);
});
$('trace').onclick = () => $('tracefile').click();
$('tracefile').onchange = e => { const f = e.target.files[0]; if (f) importTrace(f); e.target.value = ''; };
$('tracelevel').oninput = e => {
  traceLevel = +e.target.value; $('tracen').textContent = traceLevel;
  if (!traceGray) return;
  if (!traceSnap) { snap(); traceSnap = true; }
  traceApply();
};
$('tracelevel').onchange = () => { traceSnap = false; };
$('tracedither').onchange = e => { traceDither = e.target.checked; if (traceGray) { snap(); traceApply(); } };
STAMPS.forEach((st, i) => {
  const b = document.createElement('button'), c = document.createElement('canvas'); c.width = c.height = STAMPW;
  const g = c.getContext('2d'); g.fillStyle = '#2a211c';
  st.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '#') g.fillRect(x, y, 1, 1); }));
  b.className = 'stampbtn'; b.title = st.name; b.setAttribute('aria-label', st.name + ' stamp'); b.appendChild(c);
  b.onclick = () => { stampNo = i; tool = 'stamp'; say('Stamp: ' + st.name + '. Click the page to place it.'); refresh(); };
  $('stamps').appendChild(b);
});
STAMPSCALES.forEach((sc, i) => {
  const b = document.createElement('button'); b.textContent = STAMPSIZES[i]; b.title = 'Stamp size: ' + STAMPSIZES[i].toLowerCase() + ' (' + STAMPW * sc + ' pixels)';
  b.onclick = () => { stampScale = i; say('Stamp size: ' + STAMPSIZES[i].toLowerCase() + '.'); refresh(); };
  $('stampsizes').appendChild(b);
});
STAMPSCALES.forEach((sc, i) => {
  const b = document.createElement('button'); b.textContent = STAMPSIZES[i]; b.title = 'Text size: ' + STAMPSIZES[i].toLowerCase();
  b.onclick = () => { textScale = i; say('Text size: ' + STAMPSIZES[i].toLowerCase() + '.'); refresh(); };
  $('textsizes').appendChild(b);
});
const TIPS = { pen: 'Pen: draw on the page. Try the patterns for shading.', erase: 'Eraser: rub out on this layer only.', fill: 'Fill: click inside a closed outline to paint it.', move: 'Move: drag to slide this layer around the page.',
  line: 'Line: drag from one end to the other. Hold Shift for 45 degree steps.', box: 'Box: drag from one corner to the opposite one. Hold Shift for a square.', oval: 'Oval: drag inside its box. Hold Shift for a circle.',
  select: 'Select: drag a box round part of this layer. Drag inside it to move; Ctrl+C, X and V copy, cut and paste; Esc drops it.',
  stamp: 'Stamp: pick a picture below, then click the page. The preview follows your pointer.',
  text: 'Text: type a line, choose a size, then click where it should start. The preview follows your pointer.' };
document.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => { tool = b.dataset.tool; say(TIPS[tool]); refresh(); });
const textTool = document.querySelector('[data-tool=text]');
textTool.onclick = askText;
document.querySelectorAll('[data-layer]').forEach(b => b.onclick = () => { layer = +b.dataset.layer; say(layer ? 'Back layer: good for scenery behind the action.' : 'Front layer: drawn over the back one.'); refresh(); });
const on = (id, f) => $(id).onclick = f;
on('undo', () => swapHistory(undoS, redoS)); on('redo', () => swapHistory(redoS, undoS));
on('zoom', () => setZoom(zoom === 1 ? 2 : zoom === 2 ? 4 : 1));
on('hide0', () => toggleHidden(0)); on('hide1', () => toggleHidden(1));
[0, 1].forEach(i => on('link' + i, () => {
  if (!needShown(i)) return;
  snap(); const p = doc.pages[cur]; p.c[i] = (p.c[i] + 1) % INKNAMES.length; changed();
  say('The ' + layerName(i) + ' layer is now ' + INKNAMES[p.c[i]].toLowerCase() + ' on this page.');
}));
on('swap', swapLayers); on('merge', mergeLayer); on('lnext', copyLayerToNext);
on('clear', () => { if (!needShown(layer)) return; snap(); doc.pages[cur].l[layer].fill(0); changed(); });
on('sel-copy', copySel); on('sel-cut', cutSel); on('sel-paste', pasteSel);
on('sel-flipx', () => flipSel(true)); on('sel-flipy', () => flipSel(false)); on('sel-del', deleteSel);
on('onion', () => { onion = !onion; say(onion ? 'Ghost on: ' + ghostBack + ' page' + (ghostBack > 1 ? 's' : '') + ' before' + (ghostAhead ? ' and the page after' : '') + ' show faintly.' : 'Ghost off.'); refresh(); });
document.querySelectorAll('[data-ghost]').forEach(b => b.onclick = () => { ghostBack = +b.dataset.ghost; onion = true; say('Ghost ' + ghostBack + ' page' + (ghostBack > 1 ? 's' : '') + ' back.'); refresh(); });
on('ghostafter', () => { ghostAhead = !ghostAhead; if (ghostAhead) onion = true; say(ghostAhead ? 'Also showing the page after, faintly.' : 'Not showing the page after.'); refresh(); });

PAPERNAMES.forEach((name, i) => {
  const b = document.createElement('button'); b.className = 'paper'; b.title = name + ' paper for the whole book'; b.setAttribute('aria-label', name + ' paper');
  b.style.background = `rgb(${PAL[i][0]})`;
  b.onclick = () => { doc.paper = i; changed(true); say('Paper: ' + name + '.'); };
  $('papers').appendChild(b);
});
on('first', () => { stop(); go(0); }); on('last', () => { stop(); go(doc.pages.length - 1); });
on('prev', () => { stop(); go(cur - 1); });
on('next', () => { stop(); if (cur === doc.pages.length - 1) { if (!readOnly) addPage(blankPage()); } else go(cur + 1); });
on('play', play); on('loop', () => { doc.loop = !doc.loop; changed(); say(doc.loop ? 'Loop on: play goes round again.' : 'Loop off: play stops at the end.'); });
EFFECTNAMES.forEach((name, i) => on('snd' + i, () => {
  const f = soundFlags(doc.pages[cur]); f[i] = !f[i]; snap(); doc.pages[cur].s = f; changed();
  say(name + (f[i] ? ' will play when this page shows.' : ' is off on this page.'));
}));
on('mute', () => { muted = !muted; settings.sound = !muted; saveSettings(); if (audioEl) audioEl.muted = muted; say(muted ? 'Sound muted.' : 'Sound on.'); refresh(); });
on('record', () => { if (recActive) { endRecording(); stop(); say('Recording stopped.'); } else startRecording(); });
on('removetrack', () => { if (!doc.audio) return say('There is no recorded track.'); if (audioEl) audioEl.pause(); doc.audio = null; changed(); say('Recorded track removed.'); });
on('pingpong', () => { doc.pingpong = !doc.pingpong; changed(); say(doc.pingpong ? 'There and back on: play goes forward then back.' : 'There and back off: play only goes forward.'); });
$('speed').onchange = e => { doc.speed = +e.target.value; doc.rate = true; const was = !!timer; stop(); if (was) play(); changed(); };
$('hold').oninput = e => {
  if (!holdSnap) { snap(); holdSnap = true; }
  doc.pages[cur].h = +e.target.value; changed();
  say('This page holds for ' + doc.pages[cur].h + ' beat' + (doc.pages[cur].h > 1 ? 's' : '') + '.');
};
$('hold').onchange = () => { holdSnap = false; };
on('add', () => { stop(); const p = blankPage(); p.c = doc.pages[cur].c.slice(); addPage(p); });
on('addbefore', () => { stop(); const p = blankPage(); p.c = doc.pages[cur].c.slice(); addPage(p, true); say('Empty page added before this one.'); });
on('moveearlier', () => { stop(); movePage(cur, cur - 1); });
on('movelater', () => { stop(); movePage(cur, cur + 2); });
on('reverse', () => { stop(); reversePages(); });
on('dup', () => { stop(); addPage(clonePage(doc.pages[cur])); });
on('del', () => { stop(); if (doc.pages.length < 2) return; removePage(cur); say('Page removed. Undo brings it back.'); });
on('togallery', () => screen('gallery')); on('bunny', () => screen('splash'));
$('bunny').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); screen('splash'); } }; on('g-back', () => screen('splash')); on('s-gal', () => screen('gallery'));
on('s-help', () => openHelp('splash')); on('e-help', () => openHelp('editor')); on('h-back', () => screen(helpBack));
on('s-settings', () => screen('settings')); on('set-back', () => screen('splash'));
on('drawertoggle', toggleDrawer); on('drawerclose', toggleDrawer); on('barhide', togglePageBar);
['set-left', 'set-sound', 'set-motion', 'set-ghost', 'set-after'].forEach(id => $(id).onchange = () => {
  settings.left = $('set-left').checked; settings.sound = $('set-sound').checked; settings.reduce = $('set-motion').checked;
  settings.ghostBack = +$('set-ghost').value; settings.ghostAhead = $('set-after').checked;
  saveSettings(); applySettings(); refresh();
});
on('walknext', nextWalk); on('walkskip', finishWalk);
$('g-search').oninput = e => { galleryQuery = e.target.value; buildGallery(); };
$('g-sort').onchange = e => { gallerySort = e.target.value; buildGallery(); };
on('g-backup', () => store.all(list => download('hopbook-backup.json', new Blob([backupText(list)], { type: 'application/json' }))));
on('g-restore', () => $('g-file').click());
$('g-file').onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  f.text().then(restoreBackup).catch(err => tell('Could not read that backup (' + err.message + '). Nothing was added.'));
  e.target.value = '';
};
on('s-new', newBookAsked); on('g-new', newBookAsked); on('g-open', () => $('file').click());
on('title', () => askName(doc, () => changed()));
const fileName = (b = doc) => (b.name.replace(/[^\w \-]+/g, '').trim() || 'hopbook');
on('save', () => download(fileName() + '.json', new Blob([toFile()], { type: 'application/json' })));
on('gif', () => {
  const scale = +(document.getElementById('gifscale').value || 1);
  download(fileName() + '.gif', new Blob([gif(scale)], { type: 'image/gif' }));
  say('GIF made at ' + scale + 'x: ' + doc.pages.length + ' pages at ' + rateText(rateOf(doc)) + '.');
});
on('pagepng', currentPagePNG); on('sprite', spriteSheetPNG);
on('video', makeVideo);
on('open', () => $('file').click());
$('file').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { const b = fromFile(t); saveNow(); keep(b); openBook(b); say('Opened ' + f.name + '.'); }).catch(err => { const m = 'Could not open that file (' + err.message + '). Nothing was changed.'; if (document.body.dataset.screen === 'editor') say(m); else tell(m); }); e.target.value = ''; };
addEventListener('keydown', e => {
  if (document.body.dataset.screen !== 'editor' || (e.target.tagName === 'INPUT' && e.target.type !== 'range')) return;
  const k = e.key.toLowerCase(), c = e.ctrlKey || e.metaKey;
  if (readOnly && (c || k === 'n' || k === 'd' || k === 'delete' || k === 'backspace')) { say('This book is locked. Unlock it in the gallery to change it.'); e.preventDefault(); return; }
  if (k === ' ' && zoom > 1 && !c) { spaceDown = true; cv.classList.add('panready'); e.preventDefault(); return; }
  const map = { arrowleft: 'prev', arrowright: 'next', home: 'first', end: 'last', ' ': 'play', n: 'add', d: 'dup', o: 'onion' };
  if (c && k === 'z') $(e.shiftKey ? 'redo' : 'undo').click(); else if (c && k === 'y') $('redo').click();
  else if (c && k === 'c') copySel(); else if (c && k === 'x') cutSel(); else if (c && k === 'v') pasteSel();
  else if (c) return;
  else if (k === 'escape' && thumbDrag) cancelThumbDrag();
  else if (k === 'escape') dropSel();
  else if ((k === 'delete' || k === 'backspace') && selActive()) deleteSel();
  else if (k === ',' || k === '.') stepPage(k === '.' ? 1 : -1);
  else if (map[k]) $(map[k]).click();
  else if ('pefms'.includes(k) && k.length === 1) document.querySelector(`[data-tool=${{ p: 'pen', e: 'erase', f: 'fill', m: 'move', s: 'select' }[k]}]`).click();
  else if (k === '1' || k === '2') document.querySelector(`[data-layer="${+k - 1}"]`).click();
  else return;
  e.preventDefault();
});
addEventListener('keyup', e => { if (e.key === ' ') { spaceDown = false; cv.classList.remove('panready'); } });
addEventListener('blur', () => { spaceDown = false; panning = null; pointers.clear(); gesture = null; gestureBlock = false; if (thumbDrag) cancelThumbDrag(); cv.classList.remove('panready', 'panning'); if (stroke || selecting) cancelTouchStroke(); });
addEventListener('resize', () => layoutForScreen()); mobileQuery.addEventListener('change', () => layoutForScreen()); addEventListener('pagehide', saveNow);
{ const big = $('bunny').cloneNode(true); big.removeAttribute('id'); big.classList.add('bigbunny'); $('bigbunny').replaceWith(big); }

// ---- self-check: index.html?selftest writes PASS or FAIL and a sample GIF into the page ----
function selftest() {
  const t = [], ok = (n, c) => t.push((c ? 'ok   ' : 'FAIL ') + n), a = new Uint8Array(N);
  size = 1; pat = 0; line(a, 10, 10, 60, 10, 1); line(a, 60, 10, 60, 50, 1); line(a, 60, 50, 10, 50, 1); line(a, 10, 50, 10, 10, 1);
  const edge = a.reduce((s, v) => s + v, 0); fill(a, 30, 30); const inside = a.reduce((s, v) => s + v, 0);
  ok('box outline has 180 pixels', edge === 180); ok('fill stays inside the box (51 x 41)', inside === 51 * 41 && !a[0]);
  ok('pack and unpack give the same page', unpack(pack(a)).every((v, i) => v === a[i]));
  ok('move by (5,3) carries a corner', shifted(a, 5, 3)[13 * W + 15] === 1 && shifted(a, 5, 3)[10 * W + 10] === 0);
  doc = { id: 't', name: 'Test', paper: 0, speed: 5, loop: true, pages: [0, 1, 2].map(i => { const p = blankPage(); p.l[0] = shifted(a, i * 40, i * 20); size = 8; pat = 1; line(p.l[1], 0, 180, 255, 180 - i * 30, 1); p.c = [i, (i + 1) % 3]; return p; }) };
  const back = fromFile(toFile()); ok('file round trip keeps the name, 3 pages and their inks', back.name === 'Test' && back.id !== 't' && back.pages.length === 3 && back.pages[2].c[0] === 2 && back.pages[1].l[0].every((v, i) => v === doc.pages[1].l[0][i]));
  let bad = false; try { fromFile('{"hopbook":1,"w":256,"h":192,"pages":[{"l":["AA","AA"],"c":[0,1]}]}'); } catch (e) { bad = true; } ok('a damaged file is refused', bad);
  const ex = examples(), ink = pg => pg.l[0].some(v => v) || pg.l[1].some(v => v), both = pg => pg.l[0].some(v => v) && pg.l[1].some(v => v);
  const oldIds = ex.slice(0, 5).map(b => b.id).join();
  ok('nine examples: the five old ones are unchanged and all are Classic', ex.length === 9 && oldIds === 'ex-Hop along,ex-Bounce,ex-Carrot day,ex-Night watch,ex-Rainy day' && ex.every(b => b.pages.length >= 12 && b.pages.every(ink) && b.w === 256 && b.h === 192 && b.rate === true) && ex.slice(0, 5).map(b => b.speed).join() === '12,12,6,4,12');
  const newer = ex.slice(5);
  ok('the four new examples show holds, sounds, bouncing, four inks and new paper', newer.every(b => b.pages.length >= 12) && newer.some(b => b.pingpong) && newer.some(b => b.pages.some(p => p.h > 1)) && newer.some(b => b.pages.some(p => p.s.some(Boolean))) && newer.some(b => b.pages.some(p => p.c[0] !== p.c[1] && both(p))) && newer.some(b => b.pages.some(p => p.c.includes(3))) && newer.some(b => b.paper >= 2) && new Set(newer.map(b => b.id)).size === 4);
  ok('making the examples leaves the brush alone', size === 8 && pat === 1);
  const c = copyOf(ex[0], 'Mine'); c.pages[0].l[0].fill(1); ok('a copy of an example does not change the example', c.id !== ex[0].id && !ex[0].pages[0].l[0].every(v => v));
  size = 1; pat = 0;
  const sl = new Uint8Array(N); shape(sl, 10, 10, 60, 10, 'line', false);
  ok('line tool draws a straight line of 51 pixels', sl.reduce((s, v) => s + v, 0) === 51 && sl[10 * W + 10] && sl[10 * W + 60]);
  const sb = new Uint8Array(N); shape(sb, 10, 10, 60, 50, 'box', false);
  ok('box tool draws the same 180 pixel outline', sb.reduce((s, v) => s + v, 0) === 180 && !sb[30 * W + 30]);
  const so = new Uint8Array(N), set = (a, x, y) => a[y * W + x] === 1; shape(so, 10, 10, 60, 50, 'oval', false);
  ok('oval tool draws a hollow outline touching all four sides', set(so, 60, 30) && set(so, 35, 50) && set(so, 10, 30) && set(so, 35, 10) && !set(so, 35, 30));
  const [sx, sy] = constrain(10, 10, 60, 40, 'line', true), [bx, by] = constrain(10, 10, 60, 30, 'box', true), [ox, oy] = constrain(10, 10, 10, 50, 'oval', true);
  ok('Shift snaps a line to 45 degrees and a box or oval square', Math.abs(sx - 10) === Math.abs(sy - 10) && Math.abs(bx - 10) === Math.abs(by - 10) && Math.abs(ox - 10) === Math.abs(oy - 10));
  size = 3; pat = 1; const sp = new Uint8Array(N); shape(sp, 10, 10, 40, 10, 'line', false); const spc = sp.reduce((s, v) => s + v, 0);
  let patterned = true; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (sp[y * W + x] && (x + y) % 2) patterned = false;
  ok('shapes use the current size and pattern', spc > 30 && spc < 99 && patterned);
  size = 1; pat = 0;
  doc = { id: 'sel', name: 'Select', paper: 0, speed: 5, loop: true, pages: [blankPage(), blankPage()] };
  cur = 0; layer = 0; undoS = []; redoS = []; clip = null; sel = null;
  const sa = doc.pages[0].l[0];
  sa[10 * W + 20] = 1; sa[10 * W + 21] = 1; sa[12 * W + 20] = 1; sa[13 * W + 22] = 1;
  sel = { i: 0, layer: 0, x: 20, y: 10, w: 4, h: 4 };
  copySel();
  ok('copy takes the selected box', !!clip && clip.w === 4 && clip.h === 4 && clip.d[0] === 1 && clip.d[1] === 1 && clip.d[2 * 4] === 1 && clip.d[3 * 4 + 2] === 1);
  cur = 1; layer = 0;
  pasteSel();
  ok('paste on another page lands at the same spot, selected', doc.pages[1].l[0][10 * W + 20] === 1 && doc.pages[1].l[0][12 * W + 20] === 1 && doc.pages[1].l[0][13 * W + 22] === 1 && selActive() && sel.x === 20 && sel.y === 10);
  cutSel();
  ok('cut takes the box away and keeps it on the clipboard', doc.pages[1].l[0][10 * W + 20] === 0 && doc.pages[1].l[0][13 * W + 22] === 0 && clip.d[0] === 1);
  layer = 1; sel = null; pasteSel();
  ok('paste works on another layer', doc.pages[1].l[1][10 * W + 20] === 1 && doc.pages[1].l[1][13 * W + 22] === 1 && selActive() && sel.layer === 1);
  const fs = doc.pages[1].l[0]; fs.fill(0); cur = 1; layer = 0;
  fs[5 * W + 4] = 1; fs[6 * W + 4] = 1; fs[5 * W + 5] = 1;
  sel = { i: 1, layer: 0, x: 4, y: 4, w: 4, h: 4 }; flipSel(true);
  ok('flip sideways mirrors the box', fs[5 * W + 7] === 1 && fs[6 * W + 7] === 1 && fs[5 * W + 6] === 1 && fs[5 * W + 4] === 0 && fs[5 * W + 5] === 0);
  fs.fill(0); fs[4 * W + 6] = 1; fs[5 * W + 7] = 1; flipSel(false);
  ok('flip upside down mirrors the box', fs[7 * W + 6] === 1 && fs[6 * W + 7] === 1 && fs[4 * W + 6] === 0);
  fs.fill(0); fs[5 * W + 5] = 1; sel = { i: 1, layer: 0, x: 4, y: 4, w: 4, h: 4 }; undoS = []; redoS = []; deleteSel();
  ok('delete empties the selected box', fs[5 * W + 5] === 0);
  swapHistory(undoS, redoS);
  ok('delete can be undone', fs[5 * W + 5] === 1);
  sel = { i: 1, layer: 0, x: 4, y: 4, w: 4, h: 4 }; dropSel();
  ok('Escape drops the selection', sel === null);
  fs.fill(0); fs[5 * W + 5] = 1; sel = { i: 1, layer: 0, x: 4, y: 4, w: 4, h: 4 }; undoS = []; redoS = [];
  beginSelect(5, 5); moveSelect(8, 6); finishSelect();
  ok('dragging a selection moves it and leaves the old place empty', fs[6 * W + 8] === 1 && fs[5 * W + 5] === 0 && sel.x === 7 && sel.y === 5);
  swapHistory(undoS, redoS);
  ok('moving a selection can be undone', fs[5 * W + 5] === 1 && fs[6 * W + 8] === 0);
  sel = null; clip = null; layer = 0;
  const joins = STAMPS.map(x => x.rows.join(''));
  ok('eight stamps, each a 12 x 12 one-bit picture', STAMPS.length === 8 && STAMPS.every(x => x.rows.length === 12 && x.rows.every(r => /^[.#]{12}$/.test(r)) && x.rows.join('').includes('#')) && new Set(joins).size === 8);
  ok('the cloud has a bumpy top and flat bottom, and the paw has four toes', STAMPS[7].rows[10].slice(1, 11) === '##########' && STAMPS[7].rows[1].includes('###') && /^\.##(\.##){3}$/.test(STAMPS[1].rows[3]));
  const bits = STAMPS[4].rows.join('').split('#').length - 1, sn1 = new Uint8Array(N), n1 = stampAt(sn1, 4, 128, 96, 1);
  ok('a stamp places its whole picture at the pointer', n1 === bits && sn1.reduce((q, v) => q + v, 0) === bits && sn1[90 * W + 127] === 1);
  const sn3 = new Uint8Array(N), n3 = stampAt(sn3, 4, 128, 96, 3);
  ok('the three stamp sizes scale the picture', n3 === bits * 9 && sn3[78 * W + 125] === 1);
  const se = new Uint8Array(N), ne = stampAt(se, 4, 2, 2, 1);
  let wrapped = false; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (se[y * W + x] && (x > 7 || y > 7)) wrapped = true;
  ok('a stamp at the edge is clipped, not wrapped', ne > 0 && ne < bits && !wrapped);
  stampNo = 0; stampScale = 0;
  ok('zoom steps 2x, 4x and back down', zoomStep(1, true) === 2 && zoomStep(2, true) === 4 && zoomStep(4, true) === 4 && zoomStep(4, false) === 2 && zoomStep(1, false) === 1);
  const r2 = { left: -250, top: -120, width: 1024, height: 768 }, p2 = pagePoint(-250 + 100.5 * 4, -120 + 50.5 * 4, r2);
  const r4 = { left: 300, top: 200, width: 2048, height: 1536 }, p4 = pagePoint(300 + 100.5 * 8, 200 + 50.5 * 8, r4);
  ok('drawing coordinates stay exact at 2x and 4x', p2[0] === 100 && p2[1] === 50 && p4[0] === 100 && p4[1] === 50);
  zoom = 1; setZoom(2); const z2 = cv.style.transform, z4 = (setZoom(4), cv.style.transform); setZoom(1);
  ok('the zoom button sets a 2x and then 4x view', z2.includes('scale(2)') && z4.includes('scale(4)') && zoom === 1 && panX === 0 && panY === 0);
  doc = { id: 'lay', name: 'Layers', paper: 0, speed: 5, loop: true, pages: [blankPage(), blankPage()] };
  cur = 0; layer = 0; undoS = []; redoS = []; hidden = [false, false];
  const p0 = doc.pages[0];
  p0.l[0][0] = 1; p0.l[1][1] = 1; p0.l[0][2] = 1; p0.l[1][2] = 1; p0.c = [2, 1];
  const shown = indices(p0), frontOff = indices(p0, null, [true, false]), backOff = indices(p0, null, [false, true]);
  ok('hiding a layer leaves it out of the picture, not out of the page', shown[0] === 3 && frontOff[0] === 0 && frontOff[1] === 2 && backOff[0] === 3 && backOff[1] === 0 && p0.l[0][0] === 1);
  hidden = [true, false];
  const savedJson = toFile();
  ok('hiding never changes the saved book', !savedJson.includes('hidden') && fromFile(savedJson).pages[0].l[0][0] === 1 && fromFile(savedJson).pages[0].l[1][1] === 1);
  ok('a hidden layer cannot be drawn on', !layerShown(0) && layerShown(1));
  hidden = [false, false];
  const sideA = p0.l[0].slice(), sideB = p0.l[1].slice(); undoS = [];
  swapLayers();
  ok('swap exchanges both layers and their inks', p0.l[0].every((v, i) => v === sideB[i]) && p0.l[1].every((v, i) => v === sideA[i]) && p0.c[0] === 1 && p0.c[1] === 2);
  swapHistory(undoS, redoS);
  ok('swap can be undone', p0.l[0][0] === 1 && p0.l[1][1] === 1 && p0.c[0] === 2);
  layer = 0; undoS = []; redoS = []; p0.l[0].fill(0); p0.l[1].fill(0); p0.l[0][10] = 1; p0.l[1][20] = 1;
  mergeLayer();
  ok('merge down joins the front into the back and clears the front', p0.l[1][10] === 1 && p0.l[1][20] === 1 && p0.l[0][10] === 0 && layer === 1);
  swapHistory(undoS, redoS);
  ok('merge down can be undone', p0.l[0][10] === 1 && p0.l[1][10] === 0 && p0.l[1][20] === 1);
  cur = 0; layer = 0; undoS = []; redoS = []; p0.l[0].fill(0); p0.l[0][30] = 1; p0.c[0] = 2;
  doc.pages[1].l[0].fill(0); doc.pages[1].c[0] = 0;
  copyLayerToNext();
  ok('copy this layer to the next page', doc.pages[1].l[0][30] === 1 && doc.pages[1].c[0] === 2 && cur === 1);
  swapHistory(undoS, redoS);
  ok('copying onto the next page can be undone', doc.pages[1].l[0][30] === 0 && doc.pages[1].c[0] === 0);
  doc.pages[1].l[0][30] = 1; cur = 1; layer = 0; const pn = doc.pages.length; undoS = []; redoS = [];
  copyLayerToNext();
  ok('copying from the last page makes a new page after it', doc.pages.length === pn + 1 && doc.pages[pn].l[0][30] === 1 && cur === pn);
  swapHistory(undoS, redoS);
  ok('the new page from copy can be undone', doc.pages.length === pn && cur === pn - 1);
  hidden = [false, false]; layer = 0;
  doc = { id: 'ra', name: 'Review A', paper: 0, speed: 5, loop: true, pages: [blankPage(), blankPage()] };
  cur = 0; layer = 0; undoS = []; redoS = []; hidden = [true, false];
  const hp = doc.pages[0]; hp.l[0][5] = 1; hp.l[1][6] = 1; hp.c = [2, 1];
  sel = { i: 0, layer: 0, x: 4, y: 4, w: 4, h: 4 }; clip = { x: 4, y: 4, w: 4, h: 4, d: new Uint8Array(16).fill(1) };
  $('clear').click(); $('link0').click();
  cutSel(); pasteSel(); flipSel(true); deleteSel(); mergeLayer(); swapLayers(); copyLayerToNext();
  ok('every command refuses a hidden layer and changes nothing', hp.l[0][5] === 1 && hp.l[1][6] === 1 && hp.c[0] === 2 && doc.pages.length === 2 && hp.l[0].reduce((q, v) => q + v, 0) === 1);
  hidden = [false, true]; layer = 0; swapLayers(); mergeLayer();
  ok('swap and merge refuse while either layer is hidden', hp.c[0] === 2 && hp.l[0][5] === 1 && hp.l[1][6] === 1);
  hidden = [false, false]; sel = null; clip = null;
  const zr = { left: 100, top: 50, width: 256, height: 192 }, [zpx, zpy] = panForZoom(2, 164, 194, zr, 228, 146, 256, 192);
  const zsx = 228 + zpx + (0.25 - 0.5) * 256 * 2, zsy = 146 + zpy + (0.75 - 0.5) * 192 * 2;
  ok('wheel zoom keeps the point under the pointer still', Math.abs(zpx - 64) < 1e-9 && Math.abs(zpy + 48) < 1e-9 && Math.abs(zsx - 164) < 1e-9 && Math.abs(zsy - 194) < 1e-9);
  doc = { id: 'rd', name: 'Remove', paper: 0, speed: 5, loop: true, pages: [blankPage(), blankPage()] }; cur = 0; undoS = []; redoS = [];
  $('del').click();
  ok('removing a page asks nothing and says undo brings it back', doc.pages.length === 1 && $('say').textContent === 'Page removed. Undo brings it back.');
  swapHistory(undoS, redoS); hidden = [false, false]; layer = 0; sel = null; clip = null;
  doc = { id: 'gh', name: 'Ghosts', paper: 0, speed: 5, loop: true, pages: [0, 1, 2, 3, 4].map(() => blankPage()) };
  cur = 3; onion = true; ghostBack = 2; ghostAhead = true;
  doc.pages[2].l[0][0] = 1; doc.pages[1].l[0][1] = 1; doc.pages[4].l[0][2] = 1;
  const gp = ghostPages(), gi = indices(doc.pages[3], gp);
  ok('ghost shows two pages back and the page after, further back fainter', gp.length === 3 && gp[0].p === doc.pages[2] && gp[0].shade === 5 && gp[1].p === doc.pages[1] && gp[1].shade === 6 && gp[2].p === doc.pages[4] && gp[2].shade === 8 && gi[0] === 5 && gi[1] === 6 && gi[2] === 8);
  hidden = [true, false]; const gh = indices(doc.pages[3], gp, hidden);
  ok('hiding a layer keeps it out of ghosts too', gh[0] === 0 && gh[1] === 0 && gh[2] === 0);
  const ghostContrast = (p, s) => { const c = PAL[p][s], b = PAL[p][0]; return Math.abs(c[0] - b[0]) + Math.abs(c[1] - b[1]) + Math.abs(c[2] - b[2]); };
  const ghostTints = PAL.every((p, i) => p[5][0] > p[5][2] && p[8][2] > p[8][0] && ghostContrast(i, 5) > ghostContrast(i, 6) && ghostContrast(i, 6) > ghostContrast(i, 7) && ghostContrast(i, 8) > 30);
  ok('ghosts are warm before and cool after, and fainter with distance', ghostTints);
  hidden = [false, false]; onion = false;
  ok('ghost off means no ghost pages', ghostPages().length === 0);
  onion = true; ghostBack = 1; ghostAhead = false;
  doc = { id: 'arr', name: 'Arrange', paper: 0, speed: 5, loop: true, pages: [0, 1, 2, 3].map(i => { const p = blankPage(); p.mk = i; return p; }) };
  cur = 0; undoS = []; redoS = []; movePage(0, 2);
  ok('move later carries the current page and the order round it', doc.pages.map(p => p.mk).join() === '1,0,2,3' && cur === 1 && doc.pages[cur].mk === 0);
  swapHistory(undoS, redoS);
  ok('moving a page can be undone', doc.pages.map(p => p.mk).join() === '0,1,2,3' && cur === 0);
  cur = 2; movePage(2, 1);
  ok('move earlier works the same way', doc.pages.map(p => p.mk).join() === '0,2,1,3' && cur === 1);
  swapHistory(undoS, redoS);
  cur = 0; undoS = []; reversePages();
  ok('reverse all pages turns the book round and stays on the page', doc.pages.map(p => p.mk).join() === '3,2,1,0' && cur === 3 && doc.pages[cur].mk === 0);
  swapHistory(undoS, redoS);
  ok('reversing all pages can be undone', doc.pages.map(p => p.mk).join() === '0,1,2,3' && cur === 0);
  cur = 1; undoS = []; const qb = blankPage(); qb.mk = 9; addPage(qb, true);
  ok('insert before puts a new page in front of this one', doc.pages.map(p => p.mk).join() === '0,9,1,2,3' && cur === 1 && doc.pages[2].mk === 1);
  swapHistory(undoS, redoS);
  ok('insert before can be undone', doc.pages.map(p => p.mk).join() === '0,1,2,3' && cur === 1);
  ok('thumbnails are dragged with pointer events and the page menu has reverse', thumbs.length === 4 && typeof thumbs[0].onpointerdown === 'function' && $('reverse').textContent === 'Reverse all pages');
  go(0); ok('move earlier is off on the first page', $('moveearlier').disabled === true && $('movelater').disabled === false);
  doc = { id: 'hold', name: 'Hold', paper: 0, speed: 5, loop: true, pages: [blankPage(), blankPage()] };
  doc.pages[0].h = 3; doc.pages[1].h = 7;
  ok('hold defaults to one beat and copies with its page', holdOf(blankPage()) === 1 && holdOf({}) === 1 && holdOf(doc.pages[1]) === 7 && clonePage(doc.pages[1]).h === 7);
  ok('a held page waits and the GIF waits with it', Math.abs(playWait(doc.pages[0]) - 250) < 1e-9 && Math.abs(playWait(doc.pages[1]) - 7000 / 12) < 1e-9 && gifDelay(doc.pages[0]) === 25 && gifDelay(doc.pages[1]) === 58);
  doc.pages[0].h = 1;
  const holdFile = fromFile(toFile());
  ok('holds survive the file round trip', holdFile.pages[0].h === 1 && holdFile.pages[1].h === 7);
  const oldHold = JSON.parse(toFile()); oldHold.pages[0].h = undefined;
  ok('an old file without a hold opens with one beat', fromFile(JSON.stringify(oldHold)).pages[0].h === 1);
  const badHold = JSON.parse(toFile()); badHold.pages[0].h = 9; let badHoldCaught = false;
  try { fromFile(JSON.stringify(badHold)); } catch (e) { badHoldCaught = true; }
  ok('a hold outside 1 to 8 is refused', badHoldCaught);
  doc.pages[0].h = 1; doc.pages[1].h = 1;
  const bounce = []; let bc = 0, bd = 1;
  for (let i = 0; i < 8; i++) { const n = nextStep(bc, bd, 2, true, true); bc = n.cur; bd = n.dir; bounce.push(bc); }
  ok('there and back goes forward, back and round again', bounce.join() === '1,2,1,0,1,2,1,0');
  const home = []; bc = 0; bd = 1; let homeStop = -1;
  for (let i = 0; i < 10; i++) { const n = nextStep(bc, bd, 2, true, false); if (n.stop) { homeStop = i; break; } bc = n.cur; bd = n.dir; home.push(bc); }
  ok('there and back without loop stops after coming home', home.join() === '1,2,1,0' && homeStop === 4);
  const fwd = []; bc = 0; bd = 1; let fwdStop = -1;
  for (let i = 0; i < 10; i++) { const n = nextStep(bc, bd, 2, false, false); if (n.stop) { fwdStop = i; break; } bc = n.cur; bd = n.dir; fwd.push(bc); }
  ok('forward play stops at the last page', fwd.join() === '1,2' && fwdStop === 2);
  doc = { id: 'pb', name: 'Play', paper: 0, speed: 5, loop: true, pingpong: true, pages: [blankPage(), blankPage(), blankPage()] };
  cur = 1; play();
  ok('play starts from the page you are on', cur === 1 && !!timer);
  stop();
  cur = 2; stepPage(1); const atEnd = cur; stepPage(-1);
  ok('comma and period step pages without making one', atEnd === 2 && cur === 1);
  const pbFile = fromFile(toFile());
  ok('there and back is saved with the book', pbFile.pingpong === true);
  const oldPb = JSON.parse(toFile()); delete oldPb.pingpong;
  ok('an old book without there and back opens with it off', fromFile(JSON.stringify(oldPb)).pingpong === false);
  const badPb = JSON.parse(toFile()); badPb.pingpong = 'yes'; let badPbCaught = false;
  try { fromFile(JSON.stringify(badPb)); } catch (e) { badPbCaught = true; }
  ok('a non-boolean play mode is refused', badPbCaught);
  refresh(); ok('the there and back button shows when it is on', $('pingpong').textContent === barLabels(document.body.classList.contains('wide')).pingpong && $('pingpong').classList.contains('on'));
  doc = { id: 'snd', name: 'Sound', paper: 0, speed: 5, loop: true, pages: [blankPage(), blankPage(), blankPage()] };
  doc.pages[0].s = [true, false, true]; doc.pages[1].s = [false, true, false];
  ok('page sounds are chosen per page', pageEffects(doc.pages[0]).join() === 'boing,squeak' && pageEffects(doc.pages[1]).join() === 'thump' && pageEffects(doc.pages[2]).length === 0);
  let asked = null; ask('Name for this book', 'Old name', t => { asked = t; });
  const askOpen = $('askbox').open && $('askh').textContent === 'Name for this book' && $('askin').value === 'Old name';
  $('askin').value = 'New name'; $('askform').requestSubmit();
  let cancelled = 'kept'; ask('Text to place', 'x', t => { cancelled = t; }); $('askno').click();
  ok('the entry popup gives back the text on OK and nothing on Cancel', askOpen && asked === 'New name' && !$('askbox').open && cancelled === 'kept');
  const vb = newBook(PAGESIZES[3]); vb.name = 'Viewer'; vb.loop = false; vb.pages.push(blankPage(180, 320), blankPage(180, 320)); let vOpened = false;
  viewBook(vb, () => { vOpened = true; }, 'Open');
  const vStart = $('viewer').open && $('viewcv').width === 180 && $('viewcv').height === 320 && $('viewplay').textContent === 'Stop' && $('viewn').textContent === 'Page 1 of 3';
  const vSteps = viewStep() && view.i === 1 && viewStep() && view.i === 2 && !viewStep();
  viewPlay(); const vStopped = $('viewplay').textContent === 'Play' && !view.timer;
  $('viewopen').click();
  ok('the gallery viewer plays a book at its own size, stops at the end and can hand over to the editor', vStart && vSteps && vStopped && vOpened && !$('viewer').open && view === null);
  ok('every gallery card has a Play button', card(vb, true).querySelector('button').textContent === 'Play' && card(examples()[0], false).querySelector('button').textContent === 'Play');
  let told = 0; tell('Delete "x"? This cannot be undone.', 'Delete', () => { told++; });
  const tellAsk = $('tellbox').open && !$('tellno').hidden && $('tellok').textContent === 'Delete' && document.activeElement === $('tellno');
  $('tellno').click(); const tellKept = told === 0 && !$('tellbox').open;
  tell('Delete?', 'Delete', () => { told++; }); $('tellok').click();
  tell('Just so you know.'); const tellNote = $('tellno').hidden && $('tellok').textContent === 'OK'; $('tellok').click();
  ok('the message popup asks before deleting and only acts on its own button', tellAsk && tellKept && told === 1 && tellNote && !$('tellbox').open);
  const inkA = blankPage(), inkB = blankPage(), inkC = blankPage(); inkA.c = [3, 2]; inkC.c = [0, 1]; inkC.l[0][5] = 1;
  const carried = carryInks(inkA, inkB), kept = carryInks(inkA, inkC);
  ok('the ink in use follows onto a blank layer and never recolours a drawn one', carried === 2 && inkB.c.join() === '3,2' && kept === 1 && inkC.c.join() === '0,2');
  ok('the rabbit is a button back to the title page', $('bunny').getAttribute('role') === 'button' && $('bunny').tabIndex === 0 && typeof $('bunny').onclick === 'function');
  let effectsRun = !window.OfflineAudioContext; if (!effectsRun) { try { const oc = new OfflineAudioContext(1, 4410, 44100); EFFECTS.forEach(e => playEffect(e, null, oc)); effectsRun = true; } catch (e) {} }
  ok('each sound effect can be made without an error', effectsRun);
  muted = false; const soundsOn = soundForPage(doc.pages[0]); muted = true; const soundsOff = soundForPage(doc.pages[0]); muted = false;
  ok('master mute silences page sounds without changing them', soundsOn.length === 2 && soundsOff.length === 0 && pageEffects(doc.pages[0]).length === 2);
  cur = 0; doc.pages[0].s = [false, false, false]; $('snd1').click();
  ok('the sound buttons toggle this page only', doc.pages[0].s.join() === 'false,true,false' && doc.pages[1].s.join() === 'false,true,false' && doc.pages[2].s.every(v => !v));
  const soundFile = fromFile(toFile());
  ok('page sounds survive the file round trip', soundFile.pages[0].s.join() === 'false,true,false' && soundFile.pages[1].s.join() === 'false,true,false');
  const oldSound = JSON.parse(toFile()); delete oldSound.pages[0].s;
  ok('an old file without page sounds opens silent', fromFile(JSON.stringify(oldSound)).pages[0].s.every(v => !v));
  const badSound = JSON.parse(toFile()); badSound.pages[0].s = [true, false]; let badSoundCaught = false;
  try { fromFile(JSON.stringify(badSound)); } catch (e) { badSoundCaught = true; }
  ok('a malformed page sound field is refused', badSoundCaught);
  cur = 1; doc.pages[1].h = 5; doc.pages[1].s = [false, false, false]; undoS = []; snap(); doc.pages[1].h = 2; doc.pages[1].s = [true, false, true]; changed();
  swapHistory(undoS, redoS); ok('undo brings back a page hold and its sounds', holdOf(doc.pages[1]) === 5 && soundFlags(doc.pages[1]).every(v => !v));
  doc = { id: 'track', name: 'Track', paper: 0, speed: 5, loop: false, pingpong: true, pages: [blankPage(), blankPage(), blankPage()] };
  doc.pages[0].h = 1; doc.pages[1].h = 2; doc.pages[2].h = 1;
  const pt = pageTimes();
  ok('holds and there-and-back give the track its timing', pt.map(x => x.page).join() === '0,1,2,1,0' && Math.abs(pt[1].at - 1000 / 12) < 1e-9 && Math.abs(pt[2].at - 3000 / 12) < 1e-9 && Math.abs(pt[4].at - 6000 / 12) < 1e-9);
  ok('the track starts from the current page at the right moment', Math.abs(trackOffset(2) - 250) < 1e-9 && trackOffset(0) === 0);
  doc.audio = 'data:audio/webm;base64,AAAA';
  const trackFile = fromFile(toFile());
  ok('a recorded track survives the file round trip', trackFile.audio === doc.audio && trackFile.pingpong === true);
  const oldTrack = JSON.parse(toFile()); delete oldTrack.audio;
  ok('an old book without a track opens with none', !fromFile(JSON.stringify(oldTrack)).audio);
  const badTrack = JSON.parse(toFile()); badTrack.audio = 'https://example.com/a.webm'; let badTrackCaught = false;
  try { fromFile(JSON.stringify(badTrack)); } catch (e) { badTrackCaught = true; }
  ok('a track that is not audio data is refused', badTrackCaught);
  cur = 0; refresh(); $('removetrack').click();
  ok('removing the track clears it from the book', !doc.audio && $('say').textContent === 'Recorded track removed.');
  ok('the video exporter picks a webm codec and reports when it cannot', pickVideoMime(t => t.indexOf('vp8') >= 0) === 'video/webm;codecs=vp8,opus' && pickVideoMime(() => false) === null && $('video').textContent === 'Make video');
  doc = { id: 'mutevideo', name: 'Muted video', paper: 0, speed: 5, loop: true, pages: [blankPage()] }; doc.pages[0].s = [true, false, true]; muted = true; videoActive = false;
  const quiet = playbackSounds(); videoActive = true; const loud = playbackSounds(); videoActive = false; muted = false;
  ok('muting the editor does not silence a video export', quiet.length === 0 && loud.join() === 'boing,squeak');
  doc = { id: 'rbc', name: 'Review BC', paper: 0, speed: 5, loop: true, pages: [blankPage(), blankPage()] };
  cur = 0; undoS = []; holdSnap = false;
  $('hold').value = '2'; $('hold').dispatchEvent(new Event('input'));
  $('hold').value = '3'; $('hold').dispatchEvent(new Event('input'));
  ok('dragging the hold slider records one undo step', undoS.length === 1 && holdOf(doc.pages[0]) === 3);
  $('hold').dispatchEvent(new Event('change')); $('hold').value = '4'; $('hold').dispatchEvent(new Event('input'));
  ok('a new hold drag records a new undo step', undoS.length === 2 && holdOf(doc.pages[0]) === 4 && holdSnap === true);
  holdSnap = false;
  const otherBook = { id: 'other', name: 'Other book', audio: null };
  saveRecordedTrack(otherBook, 'data:audio/webm;base64,AAAA');
  ok('a track that finishes after a book change goes to its own book', otherBook.audio === 'data:audio/webm;base64,AAAA' && !doc.audio && fileName(otherBook) === 'Other book');
  ok('a recorded track over 12 MB is refused', trackTooBig({ length: MAXTRACK + 1 }) && !trackTooBig({ length: MAXTRACK }) && MAXTRACK === 12 * 1024 * 1024);
  const gl = [{ name: 'Bob', modified: 3 }, { name: 'Ann', modified: 1 }, { name: 'Cid', modified: 2 }];
  ok('gallery search filters and newest or name sorts', galleryList(gl, '', 'newest').map(b => b.name).join() === 'Bob,Cid,Ann' && galleryList(gl, '', 'name').map(b => b.name).join() === 'Ann,Bob,Cid' && galleryList(gl, 'o', 'newest').map(b => b.name).join() === 'Bob');
  ok('the gallery has a search box and a sort choice', !!$('g-search') && !!$('g-sort'));
  const lockedBook = { id: 'lock1', name: 'Locked', paper: 0, speed: 5, loop: true, pages: [blankPage()], locked: true };
  openBook(lockedBook);
  ok('a locked book opens read-only', readOnly && $('clear').disabled && $('title').disabled && $('add').disabled && $('undo').disabled);
  lockedBook.locked = false; openBook(lockedBook);
  ok('unlocking lets it be changed again', !readOnly && !$('clear').disabled && !$('add').disabled);
  const unlockedCopy = copyOf(lockedBook, 'Locked copy');
  ok('a duplicate of a book is a new unlocked book', unlockedCopy.id !== lockedBook.id && !unlockedCopy.locked && unlockedCopy.name === 'Locked copy');
  readOnly = false;
  const bk1 = { id: 'bk1', name: 'First', paper: 0, speed: 5, loop: true, pingpong: false, pages: [blankPage()], audio: 'data:audio/webm;base64,AAAA' };
  bk1.pages[0].h = 3; bk1.pages[0].s = [true, false, false]; bk1.pages[0].l[0][7] = 1;
  const bk2 = { id: 'bk2', name: 'Second', paper: 1, speed: 2, loop: false, pingpong: true, pages: [blankPage(), blankPage()] };
  const parsedBackup = parseBackup(backupText([bk1, bk2]));
  ok('a backup holds every book and its page details', parsedBackup.length === 2 && parsedBackup[0].name === 'First' && parsedBackup[1].name === 'Second' && holdOf(parsedBackup[0].pages[0]) === 3 && parsedBackup[0].pages[0].s[0] === true && parsedBackup[0].pages[0].l[0][7] === 1 && parsedBackup[0].audio === bk1.audio);
  ok('restored books get fresh ids and never overwrite the originals', parsedBackup[0].id !== 'bk1' && parsedBackup[1].id !== 'bk2' && parsedBackup[0].id !== parsedBackup[1].id);
  let badBackupCaught = false; try { parseBackup('{"hopbookBackup":1,"books":[{"hopbook":1}]}'); } catch (e) { badBackupCaught = true; }
  ok('a broken backup is refused before anything is added', badBackupCaught && !!$('g-backup') && !!$('g-restore'));
  ok('the sprite sheet lays pages out in a square-ish grid', JSON.stringify(sheetLayout(1)) === '{"cols":1,"rows":1}' && JSON.stringify(sheetLayout(4)) === '{"cols":2,"rows":2}' && JSON.stringify(sheetLayout(5)) === '{"cols":3,"rows":2}' && JSON.stringify(sheetLayout(9)) === '{"cols":3,"rows":3}');
  doc = { id: 'png', name: 'Png', paper: 0, speed: 5, loop: true, pages: [blankPage(), blankPage(), blankPage()] };
  doc.pages[0].l[0][0] = 1; doc.pages[1].l[0][3] = 1;
  const pc = pageCanvas(doc.pages[0]), pcx = pc.getContext('2d').getImageData(0, 0, 1, 1).data, g1 = gif(1), g4 = gif(4);
  ok('a page PNG is a full page render', pc.width === W && pc.height === H && pcx[0] === 42 && pcx[1] === 33);
  ok('GIF export takes 1x, 2x and 4x sizes', (g1[6] | g1[7] << 8) === 256 && (g1[8] | g1[9] << 8) === 192 && (g4[6] | g4[7] << 8) === 1024 && (g4[8] | g4[9] << 8) === 768);
  ok('the extra export controls are there', !!$('pagepng') && !!$('sprite') && document.querySelectorAll('#gifscale option').length === 3);
  const fr1 = fitRect(400, 100), fr2 = fitRect(100, 400);
  ok('a traced picture is scaled to fit and centred', fr1.x === 0 && fr1.y === 64 && fr1.w === 256 && fr1.h === 64 && fr2.x === 104 && fr2.y === 0 && fr2.w === 48 && fr2.h === 192);
  const black = new Uint8Array(N), white = new Uint8Array(N).fill(255), flat = new Uint8Array(N).fill(140);
  const tbBlack = traceBits(black, 128, false), tbWhite = traceBits(white, 128, false), tbPlain = traceBits(flat, 128, false), tbDither = traceBits(flat, 128, true);
  ok('tracing makes dark pixels ink and light pixels paper', tbBlack.every(v => v === 1) && tbWhite.every(v => v === 0));
  ok('the dither option spreads a mid grey into ink dots', tbPlain.every(v => v === 0) && tbDither.some(v => v === 1));
  doc = { id: 'trace', name: 'Trace', paper: 0, speed: 5, loop: true, pages: [blankPage()] };
  cur = 0; layer = 0; undoS = []; traceGray = black; tracePage = 0; traceLevel = 128; traceDither = false; snap(); traceApply();
  ok('a trace goes into the back layer and selects it', layer === 1 && doc.pages[0].l[1][0] === 1 && doc.pages[0].l[1].reduce((q, v) => q + v, 0) === N);
  swapHistory(undoS, redoS);
  ok('a trace can be undone', doc.pages[0].l[1][0] === 0);
  traceGray = null; tracePage = -1; layer = 0; traceLevel = 128; traceDither = false; traceSnap = false;
  ok('the trace controls are there', !!$('trace') && !!$('tracelevel') && !!$('tracedither') && !!$('tracefile'));
  ok('the help page lists every tool and key', document.querySelectorAll('#help dt').length >= 25 && $('help').textContent.includes('Space') && $('help').textContent.includes('Ctrl+Z') && !!$('s-help') && !!$('e-help') && !!$('h-back'));
  let walkStart = false, walkEnd = false;
  try { localStorage.removeItem('hopbook.walked'); } catch (e) {}
  walkStart = walkSeen(); finishWalk(); walkEnd = walkSeen();
  try { localStorage.removeItem('hopbook.walked'); } catch (e) {}
  ok('the first-visit walk has five steps and remembers being finished', WALK.length === 5 && !walkStart && walkEnd && $('walkskip').textContent === 'Skip' && !!$('walknext'));
  settings = { left: true, sound: false, reduce: true, ghostBack: 3, ghostAhead: true }; applySettings(); syncSettings();
  ok('settings apply the left-handed, sound, motion and ghost defaults', document.body.classList.contains('lefty') && document.body.classList.contains('reduce-motion') && muted && ghostBack === 3 && ghostAhead === true && $('set-left').checked && !$('set-sound').checked && $('set-ghost').value === '3');
  saveSettings(); const loadedSettings = loadSettings();
  ok('settings are kept in the browser', loadedSettings.left === true && loadedSettings.sound === false && loadedSettings.reduce === true && loadedSettings.ghostBack === 3 && loadedSettings.ghostAhead === true);
  try { localStorage.removeItem(SETTINGS_KEY); } catch (e) {}
  settings = { ...SETTINGS_DEFAULT }; applySettings(); syncSettings(); muted = false; settings.sound = true;
  $('mute').click();
  ok('the mute button and the sound setting agree', muted === true && settings.sound === false && $('mute').textContent === 'Muted');
  $('mute').click();
  ok('settings can be opened from the title page', !!$('s-settings') && !!$('set-back') && !!$('settings'));
  settings = { ...SETTINGS_DEFAULT }; applySettings(); syncSettings(); muted = false;
  const phoneScale = fitScale(390, 700, true), deskScale = fitScale(390, 700, false);
  ok('a phone uses the full width for the page', phoneScale > 1.46 && deskScale === 1 && fitScale(1000, 800, false) > 1);
  const barGroups = [...document.querySelectorAll('#bar > .barrow')].map(g => g.id).join();
  ok('the phone page bar has page/Play, speed/hold, modes and page commands in order', barGroups === 'barpage,barspeed,barmode,barpages' && $('barpage').contains($('play')) && $('barspeed').contains($('speed')) && $('barspeed').contains($('hold')) && $('barmode').contains($('loop')) && $('barmode').contains($('pingpong')) && $('barpages').contains($('add')) && $('barpages').contains($('pagemenu')));
  layoutForScreen(true); barHidden = false; togglePageBar();
  ok('the phone hide tab hides the page bar and strip', document.body.classList.contains('bar-hidden') && getComputedStyle($('bar')).display === 'none' && getComputedStyle($('strip')).display === 'none' && $('barhide').getAttribute('aria-expanded') === 'false');
  togglePageBar(); ok('the tab brings them back', !document.body.classList.contains('bar-hidden') && getComputedStyle($('bar')).display !== 'none' && $('barhide').getAttribute('aria-expanded') === 'true');
  barHidden = false; document.body.classList.remove('bar-hidden'); layoutForScreen(false);
  const toolsPanel = document.querySelector('.panel[aria-label="Tools"]');
  layoutForScreen(true);
  toggleDrawer();
  ok('a phone moves the panels into a tools drawer', document.body.classList.contains('mobile') && toolsPanel.parentElement.id === 'drawerscroll' && document.body.classList.contains('drawer-open') && $('drawertoggle').getAttribute('aria-expanded') === 'true');
  toggleDrawer(); layoutForScreen(false);
  ok('leaving the phone layout puts the panels back and keeps move buttons', !document.body.classList.contains('mobile') && toolsPanel.parentElement.tagName === 'MAIN' && !!$('moveearlier') && !!$('movelater') && !!$('drawerclose'));
  layoutForScreen(true); toggleDrawer();
  $('drawerscroll').scrollTop = 100; toggleDrawer(); toggleDrawer();
  const drawerReset = $('drawerscroll').scrollTop === 0;
  const folds = [...document.querySelectorAll('.panel[aria-label="Layers"] details summary')];
  const thumbRows = folds.length === 4 && folds.every(s => parseFloat(getComputedStyle(s).minHeight) >= 40 && s.scrollWidth <= s.clientWidth + 1);
  ok('the phone drawer has four folded sections with thumb-height rows', drawerReset && thumbRows && parseFloat(getComputedStyle($('drawerclose')).minHeight) >= 40 && parseFloat(getComputedStyle($('drawertoggle')).minHeight) >= 40 && parseFloat(getComputedStyle($('drawerscroll')).paddingBottom) >= 20);
  toggleDrawer(); layoutForScreen(false);
  doc = { id: 'lm', name: 'Layer menu', paper: 0, speed: 5, loop: true, pages: [blankPage()] }; cur = 0; readOnly = false; hidden = [false, false]; undoS = []; redoS = []; refresh();
  $('link1').click(); const stepped = doc.pages[0].c[1]; swapHistory(undoS, redoS);
  ok('the layer menu steps a layer to its next ink, and undo puts it back', stepped === 2 && doc.pages[0].c[1] === 1 && $('hide0').textContent === 'Hide');
  ok('a phone on its side gets the wide layout, an upright one and a desktop do not', sideways(844, 390) && !sideways(390, 844) && !sideways(1600, 900));
  const wideLabels = barLabels(true), tallLabels = barLabels(false);
  ok('a phone on its side uses short page-bar labels', wideLabels.dup === 'Copy' && wideLabels.pingpong === 'Back & forth' && tallLabels.dup === 'Copy page' && tallLabels.pingpong === 'There and back');
  layoutForScreen(true); document.body.classList.add('wide'); barHidden = false; togglePageBar();
  const wideHidden = document.body.classList.contains('bar-hidden') && getComputedStyle(document.querySelector('header')).display === 'none';
  togglePageBar(); document.body.classList.remove('wide'); layoutForScreen(false);
  ok('the side layout hide tab hides the whole right column', wideHidden);
  const tf = twoFinger({ x: 0, y: 0 }, { x: 3, y: 4 });
  const tfr = [{ left: 0, width: 40 }, { left: 40, width: 40 }, { left: 80, width: 40 }];
  ok('the shape tools and two-finger maths are wired', SHAPES.join() === 'line,box,oval' && pinchStep(1, 1.5) === 2);
  ok('pinch steps the zoom and finds the two-finger centre', tf.d === 5 && tf.cx === 1.5 && tf.cy === 2 && pinchStep(1, 1.5) === 2 && pinchStep(2, 1.5) === 4 && pinchStep(4, .6) === 2 && pinchStep(1, .6) === 1);
  ok('a dragged thumbnail knows which slot it is over', thumbDropIndex(10, tfr) === 0 && thumbDropIndex(25, tfr) === 1 && thumbDropIndex(70, tfr) === 2 && thumbDropIndex(200, tfr) === 3);
  ok('mouse drag needs 6 px, a finger needs the hold, locked pages stay put', !thumbCanDrag('mouse', 5, 0, false, false) && thumbCanDrag('mouse', 6, 0, false, false) && !thumbCanDrag('touch', 20, 0, false, false) && thumbCanDrag('touch', 0, 0, true, false) && !thumbCanDrag('mouse', 20, 0, false, true));
  ok('a quick finger swipe scrolls instead of dragging', thumbScrolls('touch', 9, 0, false) && !thumbScrolls('touch', 9, 0, true) && !thumbScrolls('mouse', 9, 0, false));
  const keepThumbs = thumbs; thumbs = [0, 1, 2].map(() => document.createElement('canvas'));
  thumbMarker(1); ok('the drop marker sits at the chosen gap', thumbs[1].classList.contains('drop-left') && !thumbs[0].classList.contains('drop-left')); clearThumbMarker(); thumbs = keepThumbs;
  doc = { id: 'cancel', name: 'Cancel', paper: 0, speed: 5, loop: true, pages: [blankPage()] };
  cur = 0; layer = 0; undoS = []; redoS = []; const cancelBase = doc.pages[0].l[0].slice();
  snap(); const cancelHist = undoS.length; stroke = { page: 0, layer: 0, base: cancelBase, hist: cancelHist, redo: [] };
  doc.pages[0].l[0][5] = 1; cancelTouchStroke();
  ok('a second finger cancels a stroke and its undo step', doc.pages[0].l[0][5] === 0 && undoS.length === 0 && stroke === null);
  const keepDoc = doc, keepCur = cur;
  doc = { id: 'u', name: 'Undo', paper: 0, speed: 5, loop: true, pages: [blankPage(), blankPage(), blankPage()] };
  cur = 0; undoS = []; redoS = [];
  snap(); doc.pages[0].l[0][0] = 1; addPage(blankPage());
  ok('adding a page keeps the undo history', undoS.length === 2 && doc.pages.length === 4);
  swapHistory(undoS, redoS);
  ok('undoing an added page removes it and goes back', doc.pages.length === 3 && cur === 0 && doc.pages[0].l[0][0] === 1);
  swapHistory(undoS, redoS);
  ok('undoing the stroke under it still works', doc.pages[0].l[0][0] === 0);
  swapHistory(redoS, undoS); swapHistory(redoS, undoS);
  ok('redo brings the stroke and the added page back', doc.pages.length === 4 && doc.pages[0].l[0][0] === 1);
  doc = { id: 'r', name: 'Remove', paper: 0, speed: 5, loop: true, pages: [blankPage(), blankPage(), blankPage()] };
  cur = 2; undoS = []; redoS = []; doc.pages[2].l[1][5] = 1;
  removePage(2); swapHistory(undoS, redoS);
  ok('removing a page can be undone with its drawing', doc.pages.length === 3 && cur === 2 && doc.pages[2].l[1][5] === 1);
  doc = { id: 's', name: 'Stale', paper: 0, speed: 5, loop: true, pages: [blankPage(), blankPage()] };
  cur = 0; undoS = []; redoS = []; addPage(blankPage()); go(0); snap(); doc.pages[0].l[0][1] = 1;
  swapHistory(undoS, redoS); swapHistory(undoS, redoS);
  ok('undoing an add after a later edit restores that page too', doc.pages.length === 2 && doc.pages[0].l[0][1] === 0);
  doc = { id: 'l', name: 'Limit', paper: 0, speed: 5, loop: true, pages: [blankPage()] }; cur = 0; undoS = []; for (let i = 0; i < 70; i++) snap();
  ok('undo keeps at most 60 steps', undoS.length === 60);
  ok('four papers each carry four inks and their ghost shades', PAL.length === 4 && PAL.every(p => p.length === 9) && INKNAMES.length === 4 && PAPERNAMES.length === 4 && darkPaper(1) && !darkPaper(0) && !darkPaper(2) && !darkPaper(3) && PAL[0][4][2] > PAL[0][4][0]);
  doc = { id: 'paper', name: 'Paper', paper: 2, speed: 5, loop: true, pages: [blankPage()] }; cur = 0; layer = 0; doc.pages[0].c = [3, 2]; doc.pages[0].l[0][8] = 1;
  const paperBack = fromFile(toFile());
  ok('new papers and the Sky ink survive the file round trip', paperBack.paper === 2 && paperBack.pages[0].c.join() === '3,2' && paperBack.pages[0].l[0][8] === 1);
  const skyGif = gif(1), skyAt = 13 + 4 * 3;
  ok('the GIF palette carries the four inks and has eight slots', skyGif[6] === 0 && skyGif[7] === 1 && skyGif[skyAt] === PAL[2][4][0] && skyGif[skyAt + 1] === PAL[2][4][1] && skyGif[skyAt + 2] === PAL[2][4][2]);
  const oldPaper = { id: 'oldp', name: 'Old paper', paper: 1, speed: 5, loop: true, pages: [blankPage()] }; oldPaper.pages[0].c = [2, 1];
  const oldBack = fromFile(JSON.stringify(packBook(oldPaper)));
  ok('an old night book with Berry ink opens unchanged', oldBack.paper === 1 && oldBack.pages[0].c.join() === '2,1');
  const badPaper = JSON.parse(toFile()); badPaper.paper = 4; let badPaperCaught = false;
  try { fromFile(JSON.stringify(badPaper)); } catch (e) { badPaperCaught = true; }
  const badInk = JSON.parse(toFile()); badInk.pages[0].c[0] = 4; let badInkCaught = false;
  try { fromFile(JSON.stringify(badInk)); } catch (e) { badInkCaught = true; }
  ok('a wrong paper or ink value is refused', badPaperCaught && badInkCaught);
  ok('the Book section shows four paper swatches', document.querySelectorAll('#papers button').length === 4);
  const paperBefore = doc.paper; $('papers').children[3].click(); const paperChanged = doc.paper === 3; $('papers').children[paperBefore].click();
  ok('a paper swatch changes the whole book', paperChanged && doc.paper === paperBefore);
  doc.pages[0].c = [2, 1]; undoS = []; redoS = []; $('link0').click(); const skyStep = doc.pages[0].c[0] === 3;
  swapHistory(undoS, redoS);
  ok('the layer ink chip reaches the fourth ink and undo puts it back', INKNAMES[3] === 'Sky' && skyStep && doc.pages[0].c[0] === 2);
  const glyphsOk = Object.values(FONT).every(rows => rows.length === 7 && rows.every(r => r.length === 5 && /^[01]+$/.test(r)));
  ok('the built-in font has 5 x 7 capitals, lower case, digits and punctuation', glyphsOk && FONT.A.join() !== FONT.a.join() && !!FONT['0'] && !!FONT['?'] && textWidth('Hi', 1) === 11 && textWidth('Hi', 3) === 33);
  doc = { id: 'text', name: 'Text', paper: 0, speed: 5, loop: true, pages: [blankPage()] };
  cur = 0; layer = 0; undoS = []; redoS = []; textValue = 'Hi!'; textScale = 0;
  const textPage = doc.pages[0].l[0], oneText = (placeText(textPage, 10, 10), textPage.reduce((q, v) => q + v, 0));
  const textOnce = textPage.slice(); textValue = 'Hi!'; textScale = 1; const threeTextPage = blankPage().l[0]; drawText(threeTextPage, 'Hi!', 10, 10, 2);
  const threeText = threeTextPage.reduce((q, v) => q + v, 0);
  ok('Text draws a line of pixels in three sizes and undoes as one step', oneText > 0 && threeText === oneText * 4 && undoS.length === 1);
  swapHistory(undoS, redoS); ok('placing text can be undone', textPage.reduce((q, v) => q + v, 0) === 0 && textOnce.some(v => v));
  ok('the Text tool is present with three sizes', !!document.querySelector('[data-tool=text]') && document.querySelectorAll('#textsizes button').length === 3);
  textValue = ''; textScale = 0;
  doc = { id: 'clipA', name: 'Clip A', paper: 0, speed: 5, loop: true, pages: [blankPage()] };
  cur = 0; layer = 0; clip = null; sel = null; const clipA = doc.pages[0].l[0];
  clipA[12 * W + 20] = 1; clipA[13 * W + 21] = 1; sel = { i: 0, layer: 0, x: 20, y: 12, w: 4, h: 4 }; copySel();
  doc = { id: 'clipB', name: 'Clip B', paper: 0, speed: 5, loop: true, pages: [blankPage()] };
  openBook(doc); pasteSel();
  ok('the selection clipboard survives opening another book', doc.name === 'Clip B' && doc.pages[0].l[0][12 * W + 20] === 1 && doc.pages[0].l[0][13 * W + 21] === 1 && selActive());
  clip = null; sel = null;
  ok('the five page sizes have plain names and exact dimensions', PAGESIZES.map(s => s.name + ':' + s.w + 'x' + s.h).join() === 'Classic:256x192,Wide:320x180,Square:240x240,Tall:180x320,Big:512x384' && $('sizechoices').children.length === 5 && $('sizechoices').children[3].textContent === 'Tall180 x 320');
  const big = newBook(PAGESIZES[4]), bigMark = (big.h - 1) * big.w + (big.w - 1);
  big.pages[0].l[1][bigMark] = 1;
  const bigBack = fromFile(JSON.stringify(packBook(big)));
  ok('a Big book round trips its far corner and its dimensions', bigBack.w === 512 && bigBack.h === 384 && bigBack.pages[0].l[1][bigMark] === 1 && bigBack.pages[0].l[0].length === 512 * 384);
  const allSizes = PAGESIZES.every(size => { const b = newBook(size), q = (b.h - 1) * b.w + b.w - 1; b.pages[0].l[0][q] = 1; const back = fromFile(JSON.stringify(packBook(b))); return back.w === size.w && back.h === size.h && back.pages[0].l[0][q] === 1; });
  ok('all five page sizes keep their pixels through a file', allSizes);
  const badSize = JSON.parse(JSON.stringify(packBook(big))); badSize.w = 300; let badSizeCaught = false;
  try { fromFile(JSON.stringify(badSize)); } catch (e) { badSizeCaught = true; }
  const badSize2 = JSON.parse(JSON.stringify(packBook(big))); badSize2.w = 512; badSize2.h = 180; let badSize2Caught = false;
  try { fromFile(JSON.stringify(badSize2)); } catch (e) { badSize2Caught = true; }
  ok('a page size outside the five is refused', badSizeCaught && badSize2Caught);
  const oldClassic = newBook(), oldClassicJson = JSON.parse(JSON.stringify(packBook(oldClassic))); delete oldClassicJson.w; delete oldClassicJson.h;
  const oldClassicBack = fromFile(JSON.stringify(oldClassicJson));
  ok('an old file without dimensions opens as Classic', oldClassicBack.w === 256 && oldClassicBack.h === 192);
  const cornerTall = withPageSize(180, 320, () => { const pg = blankPage(); stampAt(pg.l[0], 4, 179, 319, 1); return pg.l[0].some((v, i) => v && i % 180 === 179); });
  const cornerBig = withPageSize(512, 384, () => { const pg = blankPage(); stampAt(pg.l[0], 4, 511, 383, 1); return pg.l[0].some((v, i) => v && i % 512 === 511); });
  ok('drawing at the far corner of Tall and Big lands on the page', cornerTall && cornerBig);
  const tall = newBook(PAGESIZES[3]), tallCanvas = document.createElement('canvas');
  showOn(tallCanvas, tall);
  const tallPage = withPageSize(180, 320, () => pageCanvas(tall.pages[0]));
  const tallCard = card(tall, true);
  ok('thumbnails, page exports and gallery cards take the book size', tallCanvas.width === 180 && tallCanvas.height === 320 && tallPage.width === 180 && tallPage.height === 320 && tallCard.querySelector('canvas').width === 180 && tallCard.querySelector('small').textContent.includes('Tall'));
  const oldBrowserSize = newBook(); delete oldBrowserSize.w; delete oldBrowserSize.h;
  ok('a browser book without a size is Classic', bookSize(oldBrowserSize) === PAGESIZES[0]);
  openBook(oldBrowserSize);
  ok('an old browser book opens as Classic and gets a size', W === 256 && H === 192 && oldBrowserSize.w === 256 && oldBrowserSize.h === 192);
  const tallGif = withPageSize(180, 320, () => gif(1));
  const tallFit = withPageSize(180, 320, () => fitRect(400, 100));
  ok('GIF and trace fitting follow a Tall page', (tallGif[6] | tallGif[7] << 8) === 180 && (tallGif[8] | tallGif[9] << 8) === 320 && tallFit.x === 0 && tallFit.y === 137 && tallFit.w === 180 && tallFit.h === 45);
  ok('the six named rates are plain and named', RATES.map(x => x.rate + ':' + x.name).join() === '1:Slideshow,4:Sketch,8:Lively,12:Cartoon,24:Traditional,30:Smooth' && rateText(24) === 'Traditional, 24 a second' && rateText(6) === '6 a second' && newBook().speed === 12 && newBook().rate === true);
  const oldIndexRates = OLD_FPS.map((v, i) => { const j = JSON.parse(JSON.stringify(packBook(newBook()))); j.speed = i; delete j.rate; return fromFile(JSON.stringify(j)).speed; });
  ok('old speed indexes convert to their exact old rates', oldIndexRates.join() === '0.5,1,2,4,6,12,20,30');
  const rateBook = newBook(); rateBook.speed = 24; rateBook.rate = true;
  const rateJson = packBook(rateBook);
  const rateBack = fromFile(JSON.stringify(rateJson));
  const oldFour = JSON.parse(JSON.stringify(rateJson)); oldFour.speed = 4; delete oldFour.rate;
  const newFour = JSON.parse(JSON.stringify(rateJson)); newFour.speed = 4; newFour.rate = true;
  ok('new files store the rate, while an unmarked 4 is still the old index', rateJson.rate === true && rateJson.speed === 24 && rateBack.speed === 24 && fromFile(JSON.stringify(oldFour)).speed === 6 && fromFile(JSON.stringify(newFour)).speed === 4);
  const noSpeed = JSON.parse(JSON.stringify(rateJson)); delete noSpeed.speed; delete noSpeed.rate;
  const badRate = JSON.parse(JSON.stringify(rateJson)); badRate.rate = 'yes'; let badRateCaught = false;
  try { fromFile(JSON.stringify(badRate)); } catch (e) { badRateCaught = true; }
  const badSpeed = JSON.parse(JSON.stringify(rateJson)); badSpeed.speed = 0; let badSpeedCaught = false;
  try { fromFile(JSON.stringify(badSpeed)); } catch (e) { badSpeedCaught = true; }
  const oddSpeed = JSON.parse(JSON.stringify(rateJson)); oddSpeed.speed = 7; let oddSpeedCaught = false;
  try { fromFile(JSON.stringify(oddSpeed)); } catch (e) { oddSpeedCaught = true; }
  ok('a missing old speed defaults to 6 and bad rate values are refused', fromFile(JSON.stringify(noSpeed)).speed === 6 && badRateCaught && badSpeedCaught && oddSpeedCaught);
  doc = { id: 'rate', name: 'Rate', paper: 0, speed: 24, rate: true, loop: true, pages: [blankPage()] }; cur = 0; refresh();
  const speedSelect = $('speed');
  const namedSpeed = speedSelect.value === '24' && $('fps').textContent === '24 a second' && speedSelect.selectedOptions[0].textContent === 'Traditional' && [...speedSelect.options].map(o => o.value).join() === '1,4,8,12,24,30';
  speedSelect.value = '8'; speedSelect.dispatchEvent(new Event('change'));
  ok('the speed picker shows named rates and stores the chosen rate', namedSpeed && doc.speed === 8 && doc.rate === true);
  doc.speed = 6; doc.rate = true; refresh();
  ok('an old odd rate still appears and can be kept', speedSelect.value === '6' && $('fps').textContent === '' && speedSelect.selectedOptions[0].textContent === '6 a second' && [...speedSelect.options].some(o => o.value === '6'));
  doc = { id: 'timing', name: 'Timing', paper: 0, speed: 24, rate: true, loop: true, pages: [{ h: 1 }, { h: 2 }] };
  ok('play, GIF and track timing use the rate itself', Math.abs(playWait(doc.pages[0]) - 1000 / 24) < 1e-9 && gifDelay(doc.pages[0]) === 4 && gifDelay(doc.pages[1]) === 8 && pageTimes()[1].at === 1000 / 24);
  const oldRateBrowser = { id: 'oldr', name: 'Old rate', paper: 0, speed: 5, loop: true, pages: [blankPage()] };
  openBook(oldRateBrowser);
  ok('an old browser book converts its speed index when opened', doc.speed === 12 && doc.rate === true);
  doc = keepDoc; cur = keepCur; undoS = []; redoS = [];
  const hadBridge = 'Hopbook' in window, keptBridge = window.Hopbook, sent = [];
  window.Hopbook = { save: (...args) => sent.push(args) };
  const bridged = saveViaAndroid('test.json', 'data:application/json;base64,e30=', 'application/json');
  if (hadBridge) window.Hopbook = keptBridge; else delete window.Hopbook;
  ok('the Android download bridge gets the bytes, name and type', bridged && sent.length === 1 && sent[0][0] === 'test.json' && sent[0][1] === 'e30=' && sent[0][2] === 'application/json' && !saveViaAndroid('x', 'data:,x', 'text/plain'));
  ok('Android back leaves each screen and passes from the title page', typeof window.androidBack === 'function' && backTarget('editor') === 'gallery' && backTarget('gallery') === 'splash' && backTarget('settings') === 'splash' && backTarget('splash') === null);
  const gifs = [doc, ...ex].map(b => { const size = bookSize(b); return withPageSize(size.w, size.h, () => { doc = b; const g = gif(1); let s = ''; for (const v of g) s += String.fromCharCode(v); return 'GIF:' + btoa(s); }); });
  document.body.innerHTML = `<pre id="selftest">${t.some(x => x.startsWith('FAIL')) ? 'FAIL' : 'PASS'}\n${t.join('\n')}\n${gifs.join('\n')}</pre>`;
}
layoutForScreen();
if (location.search === '?selftest') selftest();
else { screen('splash'); openDb(() => { if (document.body.dataset.screen === 'splash') screen('splash'); }); }   // the title page shows at once; "carry on" appears when the saved books are read
