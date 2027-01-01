import * as THREE from 'three';
import { P, card, picture, rnd } from './guildProps';
import { box, cyl, flat, type PropMaterials } from './props';

// Amos Hollis's stall in Ansbury's market, and what page nineteen leaves about the place (data/content/pennyPlain.ts; where it stands is PRINT in data/countyPeople.ts).

const PI = Math.PI, INK = '#2a2420', PAPER = '#eee2c4';
const serif = (px: number, style = '') => `${style} ${px}px Georgia, serif`;
type Ctx = CanvasRenderingContext2D;

/** Cut in wood by somebody who'd never met you: a sword in each hand, and no neck. `s` is its height. */
function hero(c: Ctx, x: number, y: number, s: number, red = false): void {
  const u = s / 10; c.save(); c.translate(x, y); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, u * 0.22);
  const shape = (pts: [number, number][], fill: string) => { c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a * u, b * u) : c.moveTo(a * u, b * u))); c.closePath(); c.fillStyle = fill; c.fill(); c.stroke(); };
  shape([[-2.6, -7.2], [2.6, -7.2], [3.6, -1], [-3.6, -1]], red ? '#b8322a' : '#5a5048');
  for (const k of [-1, 1]) {
    shape([[k * 0.2, -3.6], [k * 1.6, -3.6], [k * 1.9, 0], [k * 0.5, 0]], red ? '#3a5a8a' : PAPER);
    shape([[k * 2, -7.3], [k * 2.9, -6.9], [k * 4, -4.9], [k * 3.3, -4.4]], red ? '#d8a848' : PAPER);
    shape([[k * 3.5, -4.9], [k * 3.9, -4.9], [k * 4.6, -9.8], [k * 4.3, -10.2], [k * 4, -9.8]], '#f6f0e0');
    shape([[k * 3, -5.1], [k * 4.4, -5.1], [k * 4.4, -4.8], [k * 3, -4.8]], INK);
  }
  shape([[-2, -7.3], [2, -7.3], [1.5, -3.5], [-1.5, -3.5]], red ? '#d8a848' : PAPER);
  c.beginPath(); c.arc(0, -8.1 * u, 1.15 * u, 0, PI * 2); c.fillStyle = red ? '#eec0a0' : PAPER; c.fill(); c.stroke();
  c.fillStyle = INK; for (const k of [-1, 1]) c.fillRect((k * 0.45 - 0.14) * u, -8.3 * u, 0.28 * u, 0.28 * u); c.fillRect(-0.5 * u, -7.6 * u, u, 0.14 * u);
  c.beginPath(); c.arc(0, -8.45 * u, 1.2 * u, PI, 0); c.fill();
  c.lineWidth = Math.max(1, u * 0.1); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo((-1.5 + i * 0.5) * u, -6.9 * u); c.lineTo((-1.3 + i * 0.5) * u, -4 * u); c.stroke(); }
  c.restore();
}
/** A boy with a pencil. He's behind a wall, or he's run out from it. */
function boy(c: Ctx, x: number, y: number, s: number, wall: boolean, red = false): void {
  const u = s / 10; c.save(); c.translate(x, y); c.strokeStyle = INK; c.lineWidth = Math.max(1.2, u * 0.3);
  c.fillStyle = red ? '#4a78b0' : '#8a8074'; c.fillRect(-1.5 * u, -6 * u, 3 * u, 4 * u); c.strokeRect(-1.5 * u, -6 * u, 3 * u, 4 * u);
  c.fillStyle = PAPER; c.beginPath(); c.arc(0, -7.4 * u, 1.4 * u, 0, PI * 2); c.fill(); c.stroke();
  c.fillStyle = red ? '#4a78b0' : INK; c.beginPath(); c.arc(0, -7.8 * u, 1.5 * u, PI, 0); c.fill();
  c.beginPath(); c.moveTo(1.5 * u, -5 * u); c.lineTo(3.4 * u, -7.4 * u); if (!wall) { c.moveTo(-0.8 * u, -2 * u); c.lineTo(-2.4 * u, 0); c.moveTo(0.8 * u, -2 * u); c.lineTo(2.2 * u, 0); } c.stroke();
  if (wall) for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { c.fillStyle = r % 2 ? '#c8bca0' : '#b4a88e'; const a = (-5 + i * 2.2 + (r % 2 ? 0.9 : 0)) * u, b = (-4.4 + r * 1.5) * u; c.fillRect(a, b, 2.1 * u, 1.4 * u); c.strokeRect(a, b, 2.1 * u, 1.4 * u); }
  c.restore();
}
const words = (c: Ctx, t: string, x: number, y: number, px: number, style = 'bold') => { c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = serif(px, style); c.fillText(t, x, y); };
const sheet = (c: Ctx, w: number, h: number) => { c.fillStyle = PAPER; c.fillRect(0, 0, w, h); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(9, 9, w - 18, h - 18); };

/** What's on the front. 0: a ballad. 1: the Hero, plain. 2: coloured. 3: what Ned wrote. 4: the Boy Comes Back. 5: page nineteen, as Amos had it. */
function cover(n: number): THREE.MeshLambertMaterial {
  return picture('pp_cover' + n, 220, 300, false, (c) => {
    sheet(c, 220, 300);
    if (n === 0) { words(c, 'THREE MARKS', 110, 42, 25); words(c, 'IN TEN', 110, 70, 25); words(c, 'a new song', 110, 98, 17, 'italic'); c.fillStyle = '#6a5f54'; for (let i = 0; i < 15; i++) c.fillRect(34, 122 + i * 10 + (i > 6 ? 8 : 0), 118 + ((i * 37) % 36), 3); return; }
    if (n === 1 || n === 2) { words(c, 'THE HERO', 110, 36, 31); words(c, 'of HOLLIN FORD', 110, 63, 18); hero(c, 110, 256, 172, n === 2); words(c, 'by one who was there', 110, 274, 15, 'italic'); return; }
    if (n === 3) { words(c, 'FOUR BLOWS', 110, 40, 27); words(c, 'as I counted them', 110, 66, 17, 'italic'); boy(c, 110, 216, 118, true); words(c, 'by N. Applegarth', 110, 258, 19); return; }
    if (n === 4) { c.fillStyle = '#e8b84a'; c.fillRect(12, 12, 196, 276); words(c, 'THE BOY', 110, 40, 33); words(c, 'COMES BACK', 110, 70, 26); boy(c, 110, 262, 178, false, true); words(c, 'only stunned!', 110, 276, 15, 'italic'); return; }
    words(c, 'The Boy Runs Out', 110, 34, 20, 'italic bold'); hero(c, 76, 206, 140); boy(c, 160, 208, 84, false); c.fillStyle = '#6a5f54'; for (let i = 0; i < 6; i++) c.fillRect(30, 224 + i * 10, 138 + ((i * 29) % 26), 3);
  });
}

/** A stack of little books, each of them a bit askew. */
function stack(g: THREE.Group, x: number, y: number, z: number, n: number, face: number, seed: number): void {
  const r = rnd(seed), page = flat('#e6dabc'), back = flat('#cbbb94');
  for (let i = 0; i < n; i++) { const a = (r() - 0.5) * 0.16; g.add(P(box(0.2, 0.016, 0.27), i % 2 ? page : back, x + (r() - 0.5) * 0.012, y + 0.009 + i * 0.018, z, a)); if (i === n - 1) g.add(P(card(0.2, 0.27), cover(face), x, y + 0.019 + i * 0.018, z, a, -PI / 2)); }
}
/** One stood up so as you'll see it, with a bit of stick behind. */
const stood = (g: THREE.Group, M: PropMaterials, x: number, y: number, z: number, face: number, s = 1) => { g.add(P(box(0.26 * s, 0.355 * s, 0.012), flat('#cbbb94'), x, y + 0.172 * s, z, 0, -0.2), P(card(0.25 * s, 0.34 * s), cover(face), x, y + 0.174 * s, z + 0.009, 0, -0.2), P(cyl(0.008, 0.008, 0.3 * s, 5), M.darkWood, x, y + 0.13 * s, z - 0.09, 0, 0.35)); };

/** The stall. Its front's +z. n as the story goes: 0 ballads, 1 the Hero, 2 the same and the sign turned round, 3 Ned's own, 4 the Boy Comes Back. */
function stall(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), iron = flat('#3a3e42'), cloth = flat('#4e3a3a'), hem = flat('#b89a58'), peg = flat('#d8bc84'), T = 0.88;
  g.add(P(box(2.3, 0.05, 0.74), M.wood, 0, T - 0.025, 0)); for (const x of [-0.95, 0.95]) for (const s of [-1, 1]) g.add(P(box(0.06, 0.92, 0.06), M.darkWood, x, 0.43, s * 0.2, 0, s * -0.24)); for (const x of [-0.95, 0.95]) g.add(P(box(0.05, 0.05, 0.42), M.darkWood, x, 0.34, 0));
  // A cloth down the front, going a little in and out, with his name on
  for (let i = 0; i < 14; i++) g.add(P(box(0.168, 0.6, 0.02), cloth, -1.092 + i * 0.168, T - 0.33, 0.37 + (i % 2 ? 0.012 : -0.004))); g.add(P(box(2.36, 0.035, 0.03), hem, 0, T - 0.045, 0.39));
  g.add(P(box(1.5, 0.3, 0.02), M.darkWood, 0, T - 0.3, 0.397), P(card(1.44, 0.25), picture('pp_name', 720, 125, false, (c) => { c.fillStyle = '#3a2a24'; c.fillRect(0, 0, 720, 125); c.fillStyle = '#ecd9a4'; c.font = serif(54, 'bold'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AMOS HOLLIS, PRINTER', 360, 66, 680); }), 0, T - 0.3, 0.409));
  // Two poles and a line, up out of the way of his face, with sheets pegged on it to dry
  for (const x of [-1.1, 1.1]) g.add(P(cyl(0.024, 0.03, 2.5, 7), M.darkWood, x, 1.25, -0.33), P(new THREE.SphereGeometry(0.045, 8, 6), hem, x, 2.52, -0.33));
  for (let i = 0; i < 8; i++) { const a = -1.1 + i * 0.275, sag = (k: number) => -0.07 * (1 - ((k) / 1.1) ** 2); const y0 = sag(a), y1 = sag(a + 0.275); g.add(P(cyl(0.006, 0.006, 0.28, 4), M.rope, a + 0.1375, 2.44 + (y0 + y1) / 2, -0.33, 0, 0, PI / 2 + Math.atan2(y1 - y0, 0.275))); }
  const hung = n === 0 ? [0, 0, 0, 0] : n === 1 ? [1, 5, 2, 1] : n === 2 ? [1, 5, 5, 2] : n === 3 ? [3, 0, 3, 0] : [4, 2, 4, 4];
  hung.forEach((f, i) => { const x = -0.72 + i * 0.48, y = 2.44 - 0.07 * (1 - (x / 1.1) ** 2), a = (i % 2 ? 1 : -1) * 0.05; for (const b of [0, PI]) g.add(P(card(0.29, 0.395), cover(f), x, y - 0.2, -0.325 + (b ? -0.004 : 0.004), b, 0, b ? a : -a)); for (const s of [-1, 1]) g.add(P(box(0.018, 0.06, 0.03), peg, x + s * 0.1, y, -0.326)); });
  // On it: what's selling, a tin for the pennies, the ink, and a little iron press at the end
  const top = n === 0 ? 0 : n <= 2 ? 1 : n === 3 ? 3 : 4, many = n === 3 ? 30 : n === 0 ? 7 : n === 2 ? 20 : 15;
  stood(g, M, -0.2, T, 0.2, top, 1.15); stack(g, -0.78, T, 0.16, many, top, 3); stack(g, -0.5, T, 0.13, Math.max(3, many - 6), n === 3 ? 3 : n === 1 || n === 2 ? 2 : top, 8); stack(g, -0.66, T, -0.17, n === 3 ? 28 : 9, n === 3 ? 3 : 0, 5);
  if (n && n !== 3) stood(g, M, 0.14, T, 0.16, n === 4 ? 4 : 2); else stack(g, 0.14, T, 0.14, 5, 0, 9);
  g.add(P(box(0.17, 0.1, 0.12), flat('#7a8a8e'), 0.14, T + 0.05, -0.15, 0.2), P(box(0.07, 0.004, 0.012), INKM(), 0.14, T + 0.102, -0.15, 0.2));
  g.add(P(cyl(0.05, 0.06, 0.09, 10), iron, -0.14, T + 0.045, -0.2), P(cyl(0.042, 0.042, 0.004, 10), INKM(), -0.14, T + 0.092, -0.2), P(cyl(0.008, 0.008, 0.24, 5), M.wood, -0.12, T + 0.16, -0.2, 0, 0.3, -0.2));
  g.add(P(box(0.46, 0.05, 0.42), iron, 0.82, T + 0.025, -0.02), P(box(0.34, 0.03, 0.3), flat('#c8b88e'), 0.82, T + 0.065, -0.02), P(card(0.2, 0.27), cover(top), 0.82, T + 0.082, -0.02, PI / 2, -PI / 2));
  for (const s of [-1, 1]) g.add(P(box(0.05, 0.5, 0.07), iron, 0.82 + s * 0.2, T + 0.28, -0.02)); g.add(P(box(0.5, 0.08, 0.1), iron, 0.82, T + 0.55, -0.02), P(cyl(0.028, 0.028, 0.34, 10), flat('#9aa2a6'), 0.82, T + 0.45, -0.02), P(box(0.3, 0.04, 0.26), iron, 0.82, T + 0.27, -0.02), P(cyl(0.014, 0.014, 0.52, 7), iron, 0.82, T + 0.64, -0.02, 0.5, 0, PI / 2));
  for (const s of [-1, 1]) g.add(P(new THREE.SphereGeometry(0.03, 8, 6), hem, 0.82 + s * 0.26 * Math.cos(0.5), T + 0.64, -0.02 - s * 0.26 * Math.sin(0.5)));
  // The sign he's proud of, stood on the ground in front; and, once it isn't so, turned round
  const sx = 1.56; g.add(P(box(0.62, 0.44, 0.025), M.wood, sx, 0.33, 0.3, n === 2 ? -0.12 : 0.12, -0.16)); g.add(P(box(0.04, 0.6, 0.03), M.darkWood, sx, 0.28, 0.14, 0, 0.3));
  if (n !== 2) g.add(P(card(0.56, 0.38), picture('pp_true', 336, 228, false, (c) => { c.fillStyle = '#e8dab4'; c.fillRect(0, 0, 336, 228); words(c, 'TRUE ONES', 168, 62, 43); words(c, 'COST', 168, 112, 34); words(c, 'THE SAME', 168, 164, 43); }), sx + 0.002, 0.332, 0.316, 0.12, -0.16));
  else for (const y of [-0.12, 0.12]) g.add(P(box(0.5, 0.045, 0.02), M.darkWood, sx, 0.33 + y, 0.318 - y * 0.16, -0.12, -0.16));
  return g;
}
const INKM = () => flat('#1e1a18');

/** For the boy on page nineteen: what people leave by the well. Its front's +z. n 0: a jar or two, and a tin. 1: it's got out of hand. */
function flowers(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), r = rnd(21), stem = flat('#5a8044'), glass = flat('#a8c4c0'), C = ['#f4f0e2', '#e8c04a', '#c86a8a', '#7a8ac8', '#d8643e'].map((c) => flat(c)), eye = flat('#d8a030');
  const jar = (x: number, z: number, k: number, s = 1) => { g.add(P(cyl(0.065 * s, 0.07 * s, 0.17 * s, 10), glass, x, 0.085 * s, z), P(new THREE.TorusGeometry(0.066 * s, 0.01, 5, 12), M.rope, x, 0.15 * s, z, 0, PI / 2)); for (let i = 0; i < 7; i++) { const a = i * 2.4, d = 0.03 + r() * 0.07, h = (0.27 + r() * 0.12) * s; g.add(P(cyl(0.005, 0.005, h, 4), stem, x + Math.cos(a) * d * 0.6, h / 2 + 0.06, z + Math.sin(a) * d * 0.6, 0, Math.sin(a) * 0.2, -Math.cos(a) * 0.2)); const fx = x + Math.cos(a) * d * 1.3, fz = z + Math.sin(a) * d * 1.3, fy = h + 0.08; for (let p = 0; p < 5; p++) g.add(P(box(0.034, 0.01, 0.02), C[(k + (i % 3 ? 0 : 1)) % 5], fx + Math.cos(p * 1.257) * 0.022, fy, fz + Math.sin(p * 1.257) * 0.022, -p * 1.257)); g.add(P(new THREE.SphereGeometry(0.014, 6, 5), eye, fx, fy + 0.006, fz)); } };
  const horse = (x: number, z: number, ry: number) => { const h = new THREE.Group(), w = flat('#c08a52'), red = flat('#a83a2e'); h.add(P(box(0.2, 0.085, 0.07), w, 0, 0.17, 0), P(box(0.055, 0.13, 0.055), w, 0.1, 0.24, 0, 0, 0, -0.35), P(box(0.1, 0.05, 0.05), w, 0.155, 0.295, 0, 0, 0, -0.25), P(box(0.07, 0.02, 0.074), red, -0.01, 0.216, 0), P(box(0.015, 0.1, 0.03), flat('#3a2a20'), 0.065, 0.26, 0, 0, 0, -0.35)); for (const a of [-0.075, 0.075]) for (const s of [-1, 1]) h.add(P(box(0.026, 0.13, 0.024), w, a, 0.07, s * 0.022)); h.add(P(box(0.24, 0.015, 0.09), red, 0, 0.008, 0)); h.position.set(x, 0, z); h.rotation.y = ry; g.add(h); };
  jar(-0.3, 0, 0); jar(0.16, -0.05, 2, 1.1); horse(-0.05, 0.2, 0.4);
  // Half a pie, on a plate
  g.add(P(cyl(0.12, 0.1, 0.014, 16), flat('#e8e0d0'), 0.42, 0.01, 0.16), P(new THREE.CylinderGeometry(0.09, 0.078, 0.055, 14, 1, false, 0, PI * 1.05), flat('#cf9848'), 0.42, 0.045, 0.16, 0.6));
  g.add(P(cyl(0.06, 0.06, 0.12, 12), flat('#98a2a6'), -0.52, 0.06, 0.14), P(card(0.1, 0.06), picture('pp_tin', 100, 60, false, (c) => { c.fillStyle = PAPER; c.fillRect(0, 0, 100, 60); words(c, 'his poor', 50, 20, 19); words(c, 'mother', 50, 42, 19); }), -0.52, 0.065, 0.202));
  for (let i = 0; i < 4; i++) g.add(P(cyl(0.017, 0.017, 0.005, 9), flat('#b07a42'), -0.52 + (i % 2) * 0.03 - 0.015, 0.122 + i * 0.004, 0.14));
  const note = (x: number, y: number, z: number, s: number) => g.add(P(box(0.32 * s, 0.22 * s, 0.008), flat('#d8caa4'), x, y, z, 0, -0.25), P(card(0.3 * s, 0.2 * s), picture('pp_note', 300, 200, false, (c) => { c.fillStyle = '#f4ecd4'; c.fillRect(0, 0, 300, 200); words(c, 'For the Boy', 150, 66, 40, 'italic'); words(c, 'on Page Nineteen', 150, 126, 34, 'italic'); }), x, y, z + 0.006, 0, -0.25));
  if (!n) { note(0.44, 0.15, -0.04, 1.2); g.scale.setScalar(1.2); return g; }
  for (const [x, z, k, s] of [[-0.75, -0.08, 1, 1.1], [-0.55, -0.2, 4, 1.2], [0.5, -0.14, 3, 1.15], [0.78, 0.02, 0, 1], [0.95, -0.17, 2, 1.1], [-0.98, 0.06, 3, 0.9]] as const) jar(x, z, k, s);
  horse(0.68, 0.26, -0.5); horse(-0.8, 0.28, 2.6); stack(g, 0.98, 0, 0.2, 3, 1, 4);
  // A proper board, and a ring of leaves on it
  g.add(P(box(0.05, 0.95, 0.05), M.darkWood, -0.02, 0.47, -0.3)); note(-0.02, 0.82, -0.24, 2); for (let i = 0; i < 16; i++) { const a = i * PI / 8; g.add(P(new THREE.SphereGeometry(0.035, 6, 5), flat(i % 4 ? '#4e6e3a' : '#a83a3a'), -0.02 + Math.cos(a) * 0.4, 0.82 + Math.sin(a) * 0.3, -0.24 - Math.sin(a) * 0.075)); }
  return g;
}

/** What they keep giving his mother: pies, mostly. */
function gifts(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), crust = flat('#cf9848'), edge = flat('#a8702e'), wick = flat('#b8945a');
  const pie = (x: number, y: number, z: number, s = 1) => g.add(P(cyl(0.13 * s, 0.1 * s, 0.075 * s, 14), crust, x, y + 0.038 * s, z), P(new THREE.TorusGeometry(0.124 * s, 0.013, 5, 16), edge, x, y + 0.076 * s, z, 0, PI / 2), P(box(0.05 * s, 0.01, 0.02), flat('#e0b060'), x, y + 0.08 * s, z, 0.5));
  g.add(P(cyl(0.3, 0.24, 0.22, 14), wick, 0, 0.11, 0), P(new THREE.TorusGeometry(0.29, 0.024, 6, 18), edge, 0, 0.22, 0, 0, PI / 2), P(new THREE.TorusGeometry(0.27, 0.016, 6, 16, PI), edge, 0, 0.22, 0)); g.add(P(cyl(0.27, 0.27, 0.02, 14), flat('#e8dcc4'), 0, 0.2, 0));
  pie(-0.1, 0.21, 0.07); pie(0.12, 0.21, 0.02, 0.95); pie(0, 0.285, -0.03, 0.9);
  // A ham in a cloth, a jar of something, and the black ribbon somebody thought she'd want
  g.add(P(new THREE.SphereGeometry(0.13, 10, 8), flat('#e6dcc6'), -0.36, 0.11, 0.1), P(box(0.05, 0.12, 0.05), flat('#e6dcc6'), -0.36, 0.25, 0.1, 0.4, 0.2), P(cyl(0.05, 0.05, 0.12, 10), flat('#7a2a34'), -0.34, 0.06, -0.14), P(cyl(0.052, 0.052, 0.02, 10), M.wood, -0.34, 0.13, -0.14), P(new THREE.TorusGeometry(0.05, 0.016, 5, 12), flat('#221e22'), 0.3, 0.02, 0.24, 0, PI / 2));
  return g;
}
/** A well, if you're seven: a ring of chalk, and a bit of rope to be let down on. */
function chalkWell(M: PropMaterials): THREE.Group {
  const g = new THREE.Group();
  g.add(P(card(1.7, 1.7), picture('pp_well', 340, 340, true, (c) => { c.clearRect(0, 0, 340, 340); c.strokeStyle = 'rgba(250,246,234,0.86)'; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { c.lineWidth = 7 - k * 2; c.beginPath(); for (let i = 0; i <= 50; i++) { const a = i / 50 * PI * 2 + k * 0.3, q = 132 + Math.sin(i * 1.7 + k * 2) * 3 + k * 4; c.lineTo(170 + Math.cos(a) * q, 170 + Math.sin(a) * q * 0.95); } c.stroke(); } c.fillStyle = 'rgba(250,246,234,0.86)'; c.font = serif(40, 'bold'); c.textAlign = 'center'; c.fillText('WELL', 170, 276); }), 0, 0.02, 0, 0, -PI / 2));
  for (let i = 0; i < 4; i++) g.add(P(new THREE.TorusGeometry(0.1 - i * 0.008, 0.014, 5, 16), M.rope, 0.98, 0.02 + i * 0.024, -0.2, 0, PI / 2)); g.add(P(cyl(0.013, 0.013, 0.55, 5), M.rope, 0.72, 0.025, -0.12, 0.5, 0, PI / 2));
  return g;
}

// ---------------------------------------------------------------- The Dunlin's jetties (data/content/nextBoat.ts)

/** Breakfast on a fish box: a pan of eggs, the end of a loaf, and a mug for each of them (n of them). */
function eggs(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), tin = flat('#5a5e62'), white = flat('#f4efe0'), yolk = flat('#e8a42a'), crust = flat('#b07838'), crumb = flat('#ead8b0');
  for (let i = 0; i < 4; i++) g.add(P(box(0.9, 0.09, 0.03), i % 2 ? M.wood : M.darkWood, 0, 0.07 + i * 0.105, 0.28), P(box(0.9, 0.09, 0.03), i % 2 ? M.wood : M.darkWood, 0, 0.07 + i * 0.105, -0.28));
  for (const s of [-1, 1]) g.add(P(box(0.05, 0.42, 0.56), M.darkWood, s * 0.43, 0.22, 0));
  for (let i = 0; i < 4; i++) g.add(P(box(0.92, 0.035, 0.135), i % 2 ? M.darkWood : M.wood, 0, 0.45, -0.215 + i * 0.143));
  // The pan, and what's in it
  g.add(P(cyl(0.17, 0.14, 0.045, 18), tin, -0.2, 0.49, -0.02), P(box(0.26, 0.02, 0.035), tin, -0.46, 0.505, 0.06, 0.3));
  for (let i = 0; i < Math.max(1, n); i++) { const a = i * 2.2 + 0.4, r = n > 1 ? 0.07 : 0; g.add(P(cyl(0.062, 0.07, 0.012, 12), white, -0.2 + Math.cos(a) * r, 0.517, -0.02 + Math.sin(a) * r), P(new THREE.SphereGeometry(0.026, 8, 6), yolk, -0.2 + Math.cos(a) * r, 0.522, -0.02 + Math.sin(a) * r)); }
  // The loaf, cut, and the knife
  g.add(P(box(0.2, 0.11, 0.13), crust, 0.2, 0.52, -0.12, 0.2), P(box(0.012, 0.095, 0.115), crumb, 0.3, 0.52, -0.14, 0.2), P(box(0.15, 0.018, 0.1), crumb, 0.12, 0.475, 0.06, -0.3), P(box(0.2, 0.008, 0.022), flat('#c8ccd0'), 0.02, 0.475, 0.2, 0.15), P(box(0.09, 0.016, 0.026), M.darkWood, 0.16, 0.478, 0.18, 0.15));
  // The mugs; the third's got a crack in it. With him gone she still puts two out, and the one's upside down
  const mug = (x: number, z: number, col: string, ry: number, over = false) => { g.add(P(cyl(0.045, 0.042, 0.1, 12), flat(col), x, 0.518, z), P(new THREE.TorusGeometry(0.03, 0.009, 5, 10), flat(col), x + Math.cos(ry) * 0.052, 0.518, z - Math.sin(ry) * 0.052, ry)); if (!over) g.add(P(cyl(0.038, 0.038, 0.004, 12), flat('#6a4424'), x, 0.567, z)); };
  mug(0.34, 0.1, '#4a6a8a', 0.4); mug(0.3, 0.22, '#e0d8c4', -0.6, n === 1);
  if (n === 3) { mug(-0.02, 0.19, '#a8583a', 2.4); g.add(P(box(0.004, 0.07, 0.01), flat('#2a1a14'), -0.02, 0.53, 0.235)); }
  return g;
}
/** A mooring line: in a heap, as it came off the boat, or coiled down flat. The bow line has a bit of red rag on its end. n: 1 for the bow line, and 2 more if it's been done. */
function lineCoil(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), bow = n % 2 === 1, done = n > 1, r = rnd(31 + n);
  const ring = (R: number, y: number, x = 0, z = 0, tilt = 0, roll = 0) => { const m = P(new THREE.TorusGeometry(R, 0.032, 6, 22), M.rope, x, y, z); m.rotation.set(PI / 2 + tilt, roll, 0); g.add(m); };
  if (done) { for (let i = 0; i < 6; i++) ring(0.42 - i * 0.066, 0.034 + (i % 2) * 0.006); ring(0.38, 0.09); ring(0.31, 0.092); }
  else for (let i = 0; i < 9; i++) ring(0.17 + r() * 0.24, 0.06 + i * 0.026, (r() - 0.5) * 0.34, (r() - 0.5) * 0.34, (r() - 0.5) * 0.8, (r() - 0.5) * 0.7);
  // The tail you left on it
  for (let i = 0; i < 5; i++) g.add(P(cyl(0.03, 0.03, 0.17, 6), M.rope, 0.44 + i * 0.13, 0.032, Math.sin(i * 1.3) * 0.07, Math.cos(i * 1.3) * 0.4, 0, PI / 2));
  if (bow) { const rag = flat('#b8342a', { side: THREE.DoubleSide }); g.add(P(cyl(0.042, 0.042, 0.05, 8), rag, 1.0, 0.04, 0.03, 0, 0, PI / 2), P(box(0.2, 0.008, 0.09), rag, 1.1, 0.03, 0.09, -0.5), P(box(0.16, 0.008, 0.07), rag, 1.07, 0.045, -0.04, 0.7)); }
  return g;
}

export function pennyFurniture(M: PropMaterials, item: string, n: number): THREE.Group | null {
  switch (item) {
    case 'sv_amosstall': return stall(M, n);
    case 'sv_pageflowers': return flowers(M, n);
    case 'sv_pies': return gifts(M);
    case 'sv_chalkwell': return chalkWell(M);
    case 'sv_eggs': return eggs(M, n);
    case 'sv_linecoil': return lineCoil(M, n);
    case 'sv_tern': return tern();
    case 'sv_teo': return teosBook();
    case 'sv_readers': return readers();
    case 'sv_boots': return boots();
    case 'sv_hamper': return hamper(n);
    case 'sv_harebucket': return hareBucket();
    case 'sv_haredrawing': return hareDrawing();
    default: return null;
  }
}

// ---------------------------------------------------------------- Ostra's Tern (data/content/goodTern.ts)

/** One of its wings: up and out from the shoulder, then swept back to a point; `deep` of the way to the back edge, which is cut in feathers. */
function wing(s: number, deep: number, lift: number): THREE.BufferGeometry {
  const N = 26, pos: number[] = [], ix: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, x = 0.1 + t * 1.02, y = 0.62 + Math.sin(Math.min(1, t * 1.5) * PI / 2) * 0.36 + t * t * 0.12, lead = 0.2 + Math.sin(Math.min(1, t * 2.4) * PI) * 0.06 - Math.max(0, t - 0.4) * 1.05;
    const chord = (0.42 * (1 - t) ** 0.62 + 0.03) * deep * (i % 2 ? 1 : 0.86);
    for (const top of [1, 0]) pos.push(s * x, y + lift + (top ? 0.014 : -0.01), lead, s * x, y + lift * 0.4 + (top ? 0.004 : -0.004) - chord * 0.12, lead - chord);
  }
  for (let i = 0; i < N; i++) { const a = i * 4, b = a + 4; const q = (p: number, r: number, t: number, u: number) => (s > 0 ? ix.push(p, r, t, r, u, t) : ix.push(p, t, r, r, t, u)); q(a, b, a + 1, b + 1); q(a + 2, a + 3, b + 2, b + 3); q(a, a + 2, b, b + 2); q(a + 1, b + 1, a + 3, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix);
  const o = g.toNonIndexed(); o.computeVertexNormals(); o.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(o.getAttribute('position').count * 2), 2)); return o;
}
/** The bronze Tern on its pin, wings up as if it had just come down, green where the rain sits. It looks along +z. */
function tern(): THREE.Group {
  const g = new THREE.Group(), bronze = flat('#9a7440'), lit = flat('#b88f52'), green = flat('#5f8a74'), dark = flat('#4a3a28');
  g.add(P(cyl(0.07, 0.1, 0.34, 10), dark, 0, 0.17, 0), P(cyl(0.16, 0.19, 0.06, 14), green, 0, 0.03, 0));
  const body = P(new THREE.SphereGeometry(0.2, 14, 10), bronze, 0, 0.56, 0); body.scale.set(0.82, 0.86, 2.1); g.add(body);
  const belly = P(new THREE.SphereGeometry(0.17, 12, 8), lit, 0, 0.51, 0.06); belly.scale.set(0.8, 0.8, 1.9); g.add(belly);
  g.add(P(new THREE.SphereGeometry(0.135, 12, 10), bronze, 0, 0.72, 0.46), P(new THREE.ConeGeometry(0.05, 0.36, 7), lit, 0, 0.69, 0.74, 0, PI / 2));
  const cap = P(new THREE.SphereGeometry(0.139, 12, 8, 0, PI * 2, 0, PI / 2.3), dark, 0, 0.725, 0.455); g.add(cap);
  for (const s of [-1, 1]) {
    g.add(P(new THREE.SphereGeometry(0.02, 6, 5), flat('#e8d8a8'), s * 0.105, 0.74, 0.54));
    // the wing: the long feathers, and a shorter row laid over them, green down where the rain runs to
    g.add(P(wing(s, 1, 0), bronze), P(wing(s, 0.6, 0.014), lit), P(wing(s, 0.28, 0.028), green));
    const fork = P(box(0.055, 0.02, 0.46), bronze, s * 0.085, 0.6, -0.56, s * 0.22, 0.12); g.add(fork);
  }
  g.scale.setScalar(1.25);
  return g;
}
/** The book Teo Marl had got to page ninety of, open, with a fishbone across it. */
function teosBook(): THREE.Group {
  const g = new THREE.Group(), bone = flat('#f4efe2');
  g.add(P(box(0.44, 0.02, 0.3), flat('#6a3a2e'), 0, 0.01, 0));
  for (const s of [-1, 1]) g.add(P(box(0.2, 0.03, 0.27), flat('#efe4c8'), s * 0.103, 0.034, 0, 0, 0, s * -0.08));
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) g.add(P(box(0.14 - (i === 6 ? 0.06 : 0), 0.002, 0.008), flat('#8a7e6a'), s * 0.105 - (i === 6 ? 0.03 : 0), 0.051 + s * 0.0, -0.1 + i * 0.032));
  g.add(P(box(0.24, 0.008, 0.01), bone, 0.02, 0.064, 0.05, 0.5)); for (let i = 0; i < 6; i++) g.add(P(box(0.005, 0.006, 0.07 - i * 0.006), bone, -0.05 + i * 0.034, 0.064, 0.072 - i * 0.018, 0.5));
  return g;
}
/** Lissa Orne's cutting, on the front of the pillar: the ones who stood behind. */
function readers(): THREE.Group {
  const g = new THREE.Group();
  g.add(P(box(0.78, 1.3, 0.05), flat('#d8d2c4'), 0, 0.65, 0), P(card(0.72, 1.24), picture('gt_readers', 288, 496, false, (c) => {
    c.fillStyle = '#dcd6c8'; c.fillRect(0, 0, 288, 496); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#4a4238';
    c.font = serif(25, 'bold'); c.fillText('BEHIND HERE', 144, 40); c.font = serif(21); c.fillText('STOOD', 144, 70);
    c.font = serif(22, 'bold'); ['HESPER LUNE', 'PHAON TELL', 'IDA MARSH', 'KORIN VEY', 'ODO SARN', 'OSK TAMARIS'].forEach((t, i) => c.fillText(t, 144, 124 + i * 42));
    c.font = serif(19, 'italic'); c.fillText('just this once', 144, 400); c.fillRect(60, 430, 168, 3); c.font = serif(16); c.fillText('L. ORNE CUT THIS', 144, 458);
  }), 0, 0.65, 0.027));
  return g;
}

// ---------------------------------------------------------------- The Guild's school in Verrum (data/content/theHare.ts)

/** The Mistress's boots: side by side, clean, with yellow sand in the welts. */
function boots(): THREE.Group {
  const g = new THREE.Group(), hide = flat('#4a3226'), sole = flat('#2a1e18'), dust = flat('#d8b868');
  for (const s of [-1, 1]) g.add(P(box(0.12, 0.025, 0.3), sole, s * 0.085, 0.013, 0.04), P(box(0.126, 0.012, 0.306), dust, s * 0.085, 0.031, 0.04), P(box(0.11, 0.1, 0.27), hide, s * 0.085, 0.085, 0.045), P(cyl(0.062, 0.056, 0.3, 10), hide, s * 0.085, 0.26, -0.03), P(new THREE.TorusGeometry(0.063, 0.01, 5, 12), sole, s * 0.085, 0.405, -0.03, 0, PI / 2));
  for (let i = 0; i < 7; i++) g.add(P(new THREE.SphereGeometry(0.012, 5, 4), dust, -0.2 + i * 0.062, 0.006, 0.2 + (i % 3) * 0.03));
  return g;
}
/** The wash: two shirts in a hamper, and (n: 1) what's under them not quite under them. */
function hamper(n: number): THREE.Group {
  const g = new THREE.Group(), cane = flat('#b8945a'), edge = flat('#8a6a3a'), linen = flat('#ece6da'), fur = flat('#6f675f');
  g.add(P(cyl(0.34, 0.27, 0.42, 14), cane, 0, 0.21, 0)); for (const y of [0.06, 0.16, 0.26, 0.36]) g.add(P(new THREE.TorusGeometry(0.272 + y * 0.165, 0.013, 5, 20), edge, 0, y, 0, 0, PI / 2)); g.add(P(new THREE.TorusGeometry(0.335, 0.028, 6, 20), edge, 0, 0.42, 0, 0, PI / 2));
  for (const [x, z, a] of [[-0.08, 0.05, 0.3], [0.11, -0.06, -0.5], [0.02, 0.12, 1.2]] as const) g.add(P(box(0.34, 0.09, 0.25), linen, x, 0.44 + Math.abs(x) * 0.3, z, a, 0.08));
  g.add(P(box(0.09, 0.04, 0.3), linen, 0.3, 0.38, 0.1, 0.2, 0.8));
  if (n) g.add(P(box(0.1, 0.03, 0.3), fur, -0.27, 0.45, -0.12, 0.7, -0.15), P(box(0.1, 0.03, 0.2), fur, -0.4, 0.38, -0.27, 0.7, 0.9), P(box(0.05, 0.006, 0.26), flat('#c88a80'), -0.265, 0.468, -0.12, 0.7, -0.15));
  return g;
}
/** The Hare's bucket, full, in a wet patch of its own making; and some carrots, of which several are real. */
function hareBucket(): THREE.Group {
  const g = new THREE.Group(), tin = flat('#8a9298'), band = flat('#b83a2e'), wet = flat('#a88c50'), top = flat('#7ab0c0'), car = flat('#e07a2a'), leaf = flat('#4a8a3a');
  g.add(P(cyl(0.8, 0.8, 0.012, 20), wet, 0.1, 0.007, 0.05), P(cyl(0.27, 0.2, 0.44, 16), tin, 0, 0.22, 0), P(cyl(0.262, 0.245, 0.1, 16), band, 0, 0.3, 0), P(new THREE.TorusGeometry(0.27, 0.018, 6, 20), tin, 0, 0.44, 0, 0, PI / 2), P(cyl(0.25, 0.25, 0.01, 16), top, 0, 0.425, 0));
  for (const [x, z, a] of [[0.7, -0.3, 0.6], [-0.6, 0.5, 2.4], [0.5, 0.7, -0.9], [-0.9, -0.4, 1.5], [1.2, 0.3, 3.6]] as const) { const c = P(new THREE.ConeGeometry(0.05, 0.28, 7), car, x, 0.05, z, a, PI / 2); g.add(c, P(box(0.03, 0.02, 0.14), leaf, x - Math.sin(a) * 0.2, 0.05, z - Math.cos(a) * 0.2, a)); }
  return g;
}
/** Nico's drawing. It's her. It's got a carrot. */
function hareDrawing(): THREE.Group {
  const g = new THREE.Group();
  g.add(P(card(0.62, 0.78), picture('gf_drawing', 248, 312, false, (c) => {
    c.fillStyle = '#f0e6cc'; c.fillRect(0, 0, 248, 312); c.strokeStyle = '#4a4238'; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.ellipse(118, 122, 40, 36, 0, 0, PI * 2); c.stroke(); c.beginPath(); c.moveTo(100, 90); c.lineTo(92, 30); c.lineTo(112, 86); c.moveTo(134, 90); c.lineTo(150, 40); c.lineTo(182, 52); c.stroke();
    c.beginPath(); c.moveTo(118, 158); c.lineTo(118, 238); c.moveTo(118, 238); c.lineTo(88, 284); c.moveTo(118, 238); c.lineTo(150, 284); c.moveTo(118, 182); c.lineTo(70, 200); c.moveTo(118, 182); c.lineTo(176, 166); c.stroke();
    c.fillStyle = '#e07a2a'; c.beginPath(); c.moveTo(170, 158); c.lineTo(226, 178); c.lineTo(172, 180); c.fill(); c.strokeStyle = '#4a8a3a'; c.lineWidth = 5; c.beginPath(); c.moveTo(170, 166); c.lineTo(152, 152); c.moveTo(170, 170); c.lineTo(150, 172); c.stroke();
    c.fillStyle = '#4a4238'; c.beginPath(); c.arc(104, 116, 5, 0, PI * 2); c.arc(132, 118, 5, 0, PI * 2); c.fill(); c.lineWidth = 4; c.strokeStyle = '#4a4238'; c.beginPath(); c.arc(118, 126, 18, 0.3, PI - 0.3); c.stroke();
    c.strokeStyle = '#3a6a9a'; c.strokeRect(26, 256, 40, 32); c.font = 'bold 20px Georgia, serif'; c.textAlign = 'center'; c.fillText('MISTRES', 176, 302);
  }), 0, 0, 0.012), P(box(0.64, 0.8, 0.008), flat('#d8caa4'), 0, 0, 0));
  for (const s of [-1, 1]) g.add(P(new THREE.SphereGeometry(0.014, 6, 5), flat('#8a8e92'), s * 0.26, 0.35, 0.02));
  return g;
}
