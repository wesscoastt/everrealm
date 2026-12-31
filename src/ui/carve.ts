import { createSeededRandom } from '../utils/random';

// The interface's carpentry (owner 2026-12-31: "overhaul the game ui ... more unique and mmo like"). Everrealm is a world of
// painted blocks, so its windows are made the way its houses are: an oak frame with copper at the corners round a board of
// spruce-green baize, a signboard hung on two chains over the top with the window's sign on it, your own face in a lantern.
// All of it's painted here, small, a pixel at a time, and shown twice the size with hard edges, so it belongs with the blocks.
// Each piece goes to the page as a picture in a custom property (--carve-*); hearth.css puts them where they go.

type Ctx = CanvasRenderingContext2D;
const INK = '#120d0a';
const OAK = ['#3a2415', '#5c3b22', '#7a5130', '#99693e', '#bd8a56'];
const COP = ['#5a2a14', '#8e4a22', '#c4743a', '#eba562', '#ffd9a0'];

/** Paints at one size and hands it back at twice that, unsmoothed, as a url() for a stylesheet. */
function piece(w: number, h: number, draw: (x: Ctx, dot: (px: number, py: number, c: string, pw?: number, ph?: number) => void) => void, by = 2): string {
  const a = document.createElement('canvas'); a.width = w; a.height = h;
  const x = a.getContext('2d')!;
  draw(x, (px, py, c, pw = 1, ph = 1) => { x.fillStyle = c; x.fillRect(px, py, pw, ph); });
  const b = document.createElement('canvas'); b.width = w * by; b.height = h * by;
  const y = b.getContext('2d')!; y.imageSmoothingEnabled = false; y.drawImage(a, 0, 0, b.width, b.height);
  return `url(${b.toDataURL()})`;
}

/** Oak along a rail: long grain, a knot now and then, light along the top and dark along the bottom. */
function rail(dot: (x: number, y: number, c: string, w?: number, h?: number) => void, x0: number, y0: number, len: number, thick: number, down: boolean, flip: boolean, seed: number): void {
  const r = createSeededRandom(seed), put = (along: number, across: number, c: string, n = 1): void => { const t = flip ? thick - 1 - across : across; if (down) dot(x0 + t, y0 + along, c, 1, n); else dot(x0 + along, y0 + t, c, n, 1); };
  for (let t = 0; t < thick; t++) put(0, t, t === 0 ? OAK[4] : t === thick - 1 ? OAK[0] : OAK[t < thick / 2 ? 3 : 2], len);
  for (let i = 0; i < len / 3; i++) { const n = 2 + Math.floor(r() * 5), a = Math.floor(r() * Math.max(1, len - n)), t = 1 + Math.floor(r() * (thick - 2)); put(a, t, r() < 0.6 ? OAK[1] : OAK[3], n); }
}

/** A frame in nine pieces: the rails, and a copper shoe on each corner with its rivet. `cut` steps the corner in, like a block's edge. */
function frame(size: number, thick: number, shoe: number, seed: number, metal = COP): string {
  return piece(size, size, (x, dot) => {
    const S = size, e = thick + 1;
    // the rails, inked outside and in
    dot(2, 0, INK, S - 4); dot(2, S - 1, INK, S - 4); dot(0, 2, INK, 1, S - 4); dot(S - 1, 2, INK, 1, S - 4);
    rail(dot, 1, 1, S - 2, thick, false, false, seed); rail(dot, 1, S - 1 - thick, S - 2, thick, false, true, seed + 1);
    rail(dot, 1, 1, S - 2, thick, true, false, seed + 2); rail(dot, S - 1 - thick, 1, S - 2, thick, true, true, seed + 3);
    dot(e, e, INK, S - 2 * e); dot(e, S - 1 - e, INK, S - 2 * e); dot(e, e, INK, 1, S - 2 * e); dot(S - 1 - e, e, INK, 1, S - 2 * e);
    // a thread of copper let into the inside edge
    dot(e + 1, e + 1, metal[1], S - 2 * e - 2); dot(e + 1, S - 2 - e, metal[0], S - 2 * e - 2); dot(e + 1, e + 1, metal[1], 1, S - 2 * e - 2); dot(S - 2 - e, e + 1, metal[0], 1, S - 2 * e - 2);
    x.clearRect(e + 2, e + 2, S - 2 * e - 4, S - 2 * e - 4);
    // the shoes
    for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const at = (a: number, b: number, c: string, w = 1, h = 1): void => dot(sx ? S - a - w : a, sy ? S - b - h : b, c, w, h);
      const T = thick + 2;
      at(1, 1, INK, shoe + 1, T); at(1, 1, INK, T, shoe + 1);
      at(1, 1, metal[2], shoe, T - 1); at(1, 1, metal[2], T - 1, shoe);
      at(2, sy ? T - 2 : 2, metal[3], shoe - 2, 1); at(sx ? T - 2 : 2, 2, metal[3], 1, shoe - 2);
      at(1, T - 1, metal[0], shoe, 1); at(T - 1, T - 1, metal[0], 1, shoe - T + 1); at(shoe, 1, metal[1], 1, T - 1); at(1, shoe, metal[1], T - 1, 1);
      at(3, 3, metal[0], 2, 2); at(3, 3, metal[4], 1, 1); at(shoe - 2, Math.floor(T / 2), metal[0]); at(Math.floor(T / 2), shoe - 2, metal[0]);
      // the corner itself, stepped in as a block's is
      const cx = (a: number, b: number, w: number, h: number): void => x.clearRect(sx ? S - a - w : a, sy ? S - b - h : b, w, h);
      cx(0, 0, 2, 1); cx(0, 0, 1, 2); at(1, 1, INK); at(2, 0, INK); at(0, 2, INK);
    }
  });
}

/** The signboard over a window: two planks, nailed, its ends stepped, hung by a link of chain at each side. */
function sign(): string {
  return piece(48, 30, (x, dot) => {
    const top = 8, h = 21;
    for (const cx of [9, 38]) { for (let y = 0; y < top; y += 4) { dot(cx - 1, y, INK, 3, 4); dot(cx, y + 1, COP[1], 1, 2); } dot(cx - 2, top - 2, INK, 5, 3); dot(cx - 1, top - 2, COP[2], 3, 2); }
    dot(2, top, INK, 44, h); dot(0, top + 3, INK, 48, h - 6); dot(1, top + 2, INK, 46, h - 4);
    for (let y = 0; y < h - 2; y++) { const in2 = y < 2 || y > h - 5 ? 3 : 1, row = y < 10 ? y : y - 10, c = row === 0 ? OAK[4] : row === 9 || y === 9 ? OAK[0] : row < 4 ? OAK[3] : OAK[2]; dot(in2, top + 1 + y, c, 48 - in2 * 2); }
    const r = createSeededRandom(77); for (let i = 0; i < 34; i++) { const y = Math.floor(r() * (h - 4)) + 1; if (y === 9 || y === 10) continue; dot(4 + Math.floor(r() * 34), top + 1 + y, r() < 0.65 ? OAK[1] : OAK[3], 2 + Math.floor(r() * 5)); }
    for (const [nx, ny] of [[4, top + 4], [43, top + 4], [4, top + 15], [43, top + 15]]) { dot(nx, ny, INK, 2, 2); dot(nx, ny, COP[3]); }
    x.clearRect(0, top, 2, 2); x.clearRect(46, top, 2, 2);
  });
}

/** The lantern your face looks out of: a ring, a stepped copper cap, four posts round the glass, and a foot. */
function lantern(lit: string, metal = COP): string {
  return piece(38, 48, (x, dot) => {
    // the ring it hangs by
    dot(16, 0, INK, 6, 1); dot(15, 1, INK, 8, 4); dot(17, 1, metal[2], 4, 1); dot(16, 2, metal[2], 1, 2); dot(21, 2, metal[1], 1, 2); x.clearRect(17, 2, 4, 2);
    // the cap, in three steps
    const step = (y: number, w: number, h: number): void => { const l = 19 - w / 2; dot(l - 1, y, INK, w + 2, h + 1); dot(l, y, metal[2], w, h); dot(l, y, metal[3], w, 1); dot(l + w - 3, y, metal[1], 3, h); dot(l, y + h - 1, metal[1], w, 1); };
    step(4, 12, 2); step(6, 22, 3); step(9, 34, 3);
    // the glass, and the light behind it
    dot(2, 12, INK, 34, 29); const g = x.createRadialGradient(19, 27, 2, 19, 27, 19); g.addColorStop(0, lit); g.addColorStop(1, '#1c1510'); x.fillStyle = g; x.fillRect(5, 13, 28, 27);
    for (const px of [3, 33]) { dot(px, 12, metal[2], 2, 28); dot(px, 12, metal[3], 1, 28); dot(px + 2 - (px > 9 ? 3 : 0), 12, INK, 1, 28); }
    // the foot
    step(40, 34, 3); step(43, 26, 2); dot(9, 46, INK, 4, 2); dot(25, 46, INK, 4, 2);
    dot(4, 41, metal[4]); dot(33, 41, metal[4]);
  });
}

/** A socket for a skill or a thing in the pack: a square hole in the board, its corners stepped. */
function socket(lit: boolean): string {
  return piece(20, 20, (x, dot) => {
    dot(1, 0, INK, 18, 20); dot(0, 1, INK, 20, 18);
    const m = lit ? [COP[3], COP[4], COP[2]] : [OAK[2], OAK[3], OAK[1]];
    dot(2, 1, m[1], 16); dot(1, 2, m[0], 1, 16); dot(18, 2, m[2], 1, 16); dot(2, 18, m[2], 16); dot(2, 2, INK, 16, 16);
    x.clearRect(3, 3, 14, 14);
    for (const [a, b] of [[2, 2], [17, 2], [2, 17], [17, 17]]) dot(a, b, m[0]);
  });
}

/** A button: a block of copper or oak, lit from above. */
function button(c: string[], down = false): string {
  return piece(16, 14, (x, dot) => {
    dot(1, 0, INK, 14, 14); dot(0, 1, INK, 16, 12);
    dot(1, 1, c[2], 14, 12); if (!down) dot(1, 10, c[0], 14, 3); dot(2, 1, down ? c[1] : c[4], 12, 1); dot(1, 2, c[3], 1, down ? 10 : 8); dot(14, 2, c[1], 1, down ? 10 : 8);
    x.clearRect(0, 0, 1, 1); x.clearRect(15, 0, 1, 1); x.clearRect(0, 13, 1, 1); x.clearRect(15, 13, 1, 1);
  });
}

/** A bar's case: a trough with copper at its ends. */
function trough(): string {
  return piece(20, 10, (x, dot) => {
    dot(1, 0, INK, 18, 10); dot(0, 1, INK, 20, 8);
    dot(3, 1, OAK[2], 14); dot(3, 8, OAK[0], 14);
    for (const s of [0, 17]) { dot(s + 1 - (s ? 0 : 0), 1, COP[2], s ? 2 : 2, 8); dot(s ? 17 : 1, 1, COP[3], 2, 1); dot(s ? 17 : 1, 8, COP[0], 2, 1); }
    x.clearRect(3, 2, 14, 6);
  });
}

/** Spruce-green baize for the boards behind it all: a weave, and a little wear. */
function baize(base: [number, number, number], seed: number): string {
  return piece(64, 64, (_x, dot) => {
    const r = createSeededRandom(seed);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const v = ((x + y) % 2 ? 1.6 : -1.6) + (r() - 0.5) * 5; dot(x, y, `rgb(${base.map((b) => Math.round(b + v)).join(',')})`); }
  });
}

const IRON = ['#2a2622', '#4a4540', '#767068', '#a8a298', '#d8d2c4'], BLOOD = ['#3a0e0a', '#6a1c12', '#a83a24', '#dc6a44', '#ffb088'];

export function carve(root: CSSStyleDeclaration): void {
  const set = (k: string, v: string): void => root.setProperty('--carve-' + k, v);
  set('window', frame(48, 5, 12, 21)); set('plate', frame(36, 3, 7, 31)); set('foe', frame(36, 3, 7, 41, BLOOD));
  set('sign', sign()); set('lantern', lantern('#c98a3e')); set('foelantern', lantern('#a8301c', IRON));
  set('socket', socket(false)); set('socketlit', socket(true));
  set('btn', button(COP)); set('btndown', button(COP, true)); set('btnoak', button(OAK)); set('btnoakdown', button(OAK, true)); set('btnred', button(BLOOD));
  set('trough', trough()); set('baize', baize([30, 43, 38], 5)); set('baizedark', baize([21, 30, 27], 6));
}
