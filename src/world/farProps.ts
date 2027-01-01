import * as THREE from 'three';
import { P, card, picture, rnd } from './guildProps';
import { box, cyl, flat, type PropMaterials } from './props';

// What's about the four far places (world/farSteads.ts, data/farSteads.ts, data/content/farSteads.ts): asked for by name through furniture() ('fs_…').

const PI = Math.PI, PEAT = '#3a2c20', PEAT2 = '#4c3a2a', TURF = '#5a4632';
const rock = (r: number) => new THREE.DodecahedronGeometry(r, 0);
const ball = (r: number, a = 10, b = 8) => new THREE.SphereGeometry(r, a, b);
type V = [number, number, number];
/** A bar from one point to another. */
function bar(a: V, b: V, r: number, mat: THREE.Material, seg = 6): THREE.Mesh {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), m = new THREE.Mesh(cyl(r, r, d.length(), seg), mat);
  m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m;
}

// ---------------------------------------------------------------- The Goose House

/** A long low trough with a gate at each end: warm tar in the one half, sand in the other, and the prints of a good many geese. */
function shoeing(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), tar = flat('#14110f'), sand = flat('#d8c08a');
  for (const [x, top] of [[-2.1, tar], [1.9, sand]] as const) {
    g.add(P(box(3.2, 0.08, 1.5), M.darkWood, x, 0.04, 0), P(box(3.0, 0.03, 1.28), top, x, 0.12, 0));
    for (const z of [-0.72, 0.72]) g.add(P(box(3.3, 0.24, 0.09), M.wood, x, 0.14, z));
    for (const s of [-1, 1]) g.add(P(box(0.09, 0.13, 1.5), M.wood, x + s * 1.6, 0.08, 0));
  }
  const r = rnd(7), foot = (x: number, z: number, a: number, m: THREE.Material) => { for (const t of [-0.5, 0, 0.5]) g.add(P(box(0.02, 0.006, 0.11), m, x + Math.sin(a + t) * 0.04, 0.139, z + Math.cos(a + t) * 0.04, a + t)); };
  for (let i = 0; i < 26; i++) foot(0.6 + r() * 2.6, -0.5 + r(), PI / 2 + (r() - 0.5) * 0.7, flat('#3a3026'));
  for (let i = 0; i < 16; i++) { const a = 3.75 + r() * 1.5, z = -0.5 + r(); g.add(P(box(0.12, 0.004, 0.1), tar, a, 0.006, z, r() * 3)); } // and off along the ground, black to start with
  // Hurdles each side, to keep them going the one way
  for (const z of [-0.95, 0.95]) for (let i = 0; i < 4; i++) { const x = -3.4 + i * 2.2; g.add(P(cyl(0.035, 0.04, 0.95, 6), M.bark, x, 0.47, z)); if (i < 3) for (const y of [0.3, 0.52, 0.76]) g.add(P(box(2.2, 0.05, 0.03), M.wood, x + 1.1, y, z, 0, 0, (i % 2 ? 1 : -1) * 0.02)); }
  // The tar pot over its fire, and the brush
  g.add(P(cyl(0.34, 0.26, 0.42, 14), M.iron, -4.35, 0.56, 1.35), P(cyl(0.3, 0.3, 0.02, 14), tar, -4.35, 0.75, 1.35), P(new THREE.TorusGeometry(0.34, 0.03, 6, 18), M.iron, -4.35, 0.77, 1.35, 0, PI / 2));
  for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; g.add(bar([-4.35 + Math.cos(a) * 0.2, 0.42, 1.35 + Math.sin(a) * 0.2], [-4.35 + Math.cos(a) * 0.36, 0, 1.35 + Math.sin(a) * 0.36], 0.025, M.iron)); }
  for (let i = 0; i < 5; i++) g.add(P(cyl(0.04, 0.04, 0.4, 6), M.bark, -4.35, 0.07 + (i % 2) * 0.04, 1.35, i * 0.7, 0, PI / 2)); g.add(P(box(0.3, 0.05, 0.3), M.embers, -4.35, 0.05, 1.35));
  g.add(bar([-4.2, 0.72, 1.3], [-3.75, 1.25, 1.1], 0.02, M.wood));
  return g;
}
/** What's behind her door of a morning: boots wet to the knee, and a bucket with a hole in it. */
function bucket(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), tin = flat('#8a9094'), corn = flat('#d8a848'), wet = flat('#2e261e');
  g.add(P(cyl(0.19, 0.14, 0.3, 14), tin, 0, 0.15, 0), P(cyl(0.165, 0.165, 0.02, 12), corn, 0, 0.27, 0), P(new THREE.TorusGeometry(0.19, 0.012, 5, 18), tin, 0, 0.3, 0, 0, PI / 2), P(new THREE.TorusGeometry(0.17, 0.008, 5, 14, PI), tin, 0, 0.3, 0, 0.5));
  g.add(P(box(0.035, 0.04, 0.02), flat('#1a1614'), 0.1, 0.03, 0.115, 0.7)); const r = rnd(5); for (let i = 0; i < 22; i++) g.add(P(ball(0.011, 5, 4), corn, 0.12 + r() * 0.16 + i * 0.02, 0.01, 0.15 + r() * 0.14));
  for (const x of [-0.42, -0.64]) g.add(P(cyl(0.075, 0.07, 0.34, 10), wet, x, 0.19, 0), P(box(0.13, 0.08, 0.27), wet, x, 0.04, 0.07), P(box(0.14, 0.02, 0.28), flat('#6a5238'), x, 0.01, 0.07)); // mud to the welts
  return g;
}
/** A board on a post, in paint that ran. */
function board(M: PropMaterials, n: number): THREE.Group {
  const lines = [['GEESE LET', 'by the WEEK', 'they go Home', 'by Themselves'], ['IT’S', 'USUALLY', 'RIGHT'], ['SHUT', 'D. Crake']][n] ?? [''];
  const g = new THREE.Group(); g.add(P(box(0.1, 1.5, 0.1), M.darkWood, 0, 0.75, -0.06), P(box(1.25, 0.9, 0.05), M.wood, 0, 1.25, 0));
  g.add(P(card(1.2, 0.85), picture('fs_board' + n, 480, 340, true, (c) => { c.clearRect(0, 0, 480, 340); c.fillStyle = n === 2 ? '#7a1e16' : '#f0e8d4'; c.textAlign = 'center'; c.textBaseline = 'middle'; const px = Math.min(76, 300 / lines.length); lines.forEach((t, i) => { c.save(); c.translate(240, 340 * (i + 0.5) / lines.length); c.rotate((i % 2 ? 1 : -1) * 0.02); c.font = `bold ${px}px Georgia, serif`; c.fillText(t, 0, 0, 440); c.fillRect(-90 + i * 50, px * 0.3, 5, 16 + i * 7); c.restore(); }); }), 0, 1.25, 0.03));
  return g;
}

// ---------------------------------------------------------------- Nineteen Foot

/** Turves stood on end to dry, in a beehive with the wind let through. */
function turves(n: number): THREE.Group {
  const g = new THREE.Group(), r = rnd(21 + n);
  for (let y = 0; y < 6; y++) { const R = 0.62 - y * 0.085, c = 11 - y; for (let i = 0; i < c; i++) { const a = (i + (y % 2) * 0.5) / c * PI * 2; g.add(P(box(0.24, 0.17, 0.12), flat(r() < 0.5 ? PEAT : r() < 0.6 ? PEAT2 : TURF), Math.cos(a) * R, 0.09 + y * 0.175, Math.sin(a) * R, -a + (r() - 0.5) * 0.3 + PI / 2, 0, (r() - 0.5) * 0.12)); } }
  g.add(P(box(0.26, 0.14, 0.2), flat(TURF), 0, 1.12, 0, n)); return g;
}
/** A peat barrow: one wheel, no sides; full or not. */
function barrow(M: PropMaterials, full: number): THREE.Group {
  const g = new THREE.Group();
  for (const z of [-0.27, 0.27]) { g.add(bar([-1.15, 0.52, z * 1.15], [0.75, 0.3, z * 0.6], 0.032, M.wood)); g.add(bar([-0.45, 0.43, z], [-0.5, 0, z * 1.1], 0.03, M.wood)); }
  for (let i = 0; i < 6; i++) g.add(P(box(0.07, 0.025, 0.56 - i * 0.02), M.wood, -0.55 + i * 0.2, 0.475 - i * 0.022, 0)); g.add(P(box(0.04, 0.45, 0.5), M.wood, 0.55, 0.55, 0, 0, 0, -0.2));
  g.add(P(new THREE.TorusGeometry(0.24, 0.04, 6, 18), M.darkWood, 0.82, 0.26, 0), P(cyl(0.05, 0.05, 0.16, 8), M.iron, 0.82, 0.26, 0, 0, PI / 2)); for (let i = 0; i < 4; i++) g.add(P(box(0.44, 0.03, 0.03), M.wood, 0.82, 0.26, 0, 0, 0, i * PI / 4));
  if (full) { const r = rnd(9); for (let y = 0; y < 3; y++) for (let i = 0; i < 4 - y; i++) for (const z of [-0.14, 0.14]) g.add(P(box(0.26, 0.11, 0.24), flat(r() < 0.5 ? PEAT : PEAT2), -0.45 + i * 0.28 + y * 0.14, 0.56 + y * 0.115, z, (r() - 0.5) * 0.2)); }
  return g;
}
/** The cutters' spades, with a wing on the blade, leant on a wall. */
function slanes(M: PropMaterials): THREE.Group {
  const g = new THREE.Group();
  for (const [x, t] of [[-0.5, 0.06], [0, -0.05], [0.45, 0.1]]) { const s = new THREE.Group(); s.add(P(cyl(0.024, 0.024, 1.15, 7), M.wood, 0, 0.9, 0), P(box(0.2, 0.05, 0.05), M.wood, 0, 1.48, 0), P(box(0.13, 0.36, 0.02), M.iron, 0, 0.18, 0), P(box(0.02, 0.3, 0.13), M.iron, 0.065, 0.15, 0.06)); s.position.set(x, 0, 0); s.rotation.set(-0.16, 0, t); g.add(s); }
  return g;
}
/**
 * Uncle. He's on his side with his knees up, the brown of a good saddle, and his eyes are shut. What shows over the coat is a face
 * somebody'd know. n: 0 under the coat; 1 the coat and nobody in it.
 */
function uncle(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), hide = flat('#5a3820'), dark = flat('#432816'), coat = flat('#3a4a66'), lapel = flat('#2e3a52'), brass = flat('#c8a050'), cap = flat('#4a3222');
  // Two planks on trestles, and straw, and a pillow with a clean slip on
  g.add(P(box(2.3, 0.07, 1.0), M.wood, 0, 0.5, 0)); for (const x of [-0.9, 0.9]) for (const z of [-0.38, 0.38]) g.add(P(box(0.09, 0.48, 0.09), M.darkWood, x, 0.24, z));
  const r = rnd(3); for (let i = 0; i < 60; i++) g.add(P(box(0.3, 0.014, 0.014), flat(r() < 0.5 ? '#d8b868' : '#c0a050'), (r() - 0.5) * 2.1, 0.545 + r() * 0.03, (r() - 0.5) * 0.9, r() * 3));
  const pil = P(ball(0.24), flat('#efe8d8'), -0.86, 0.6, 0.02); pil.scale.set(0.85, 0.36, 1.5); g.add(pil);
  if (n) { // the coat folded up where he was, with his cup on it
    for (let i = 0; i < 4; i++) g.add(P(box(0.62 - i * 0.03, 0.06, 0.5), i % 2 ? lapel : coat, 0.05, 0.6 + i * 0.06, 0, i * 0.03)); g.add(P(cyl(0.045, 0.04, 0.1, 10), flat('#d8ccb0'), 0.1, 0.87, 0.05)); return g;
  }
  // The head, turned to you: a brow, a big nose gone a bit to one side, a chin with a week on it
  const h = new THREE.Group(); const skull = P(ball(0.155, 14, 12), hide, 0, 0, 0); skull.scale.set(1.12, 0.92, 0.98); h.add(skull);
  h.add(P(box(0.1, 0.045, 0.2), dark, -0.055, 0.02, 0.115, 0, 0, 0), P(box(0.085, 0.1, 0.06), hide, 0.02, -0.01, 0.17, 0, 0.1, 0.12), P(box(0.07, 0.17, 0.1), hide, 0.125, -0.02, 0.09), P(box(0.02, 0.1, 0.02), dark, 0.085, -0.02, 0.145));
  for (const y of [-0.065, 0.05]) { const lid = P(ball(0.03, 8, 6), dark, -0.012, y, 0.142); lid.scale.set(0.5, 1, 0.5); h.add(lid); }
  const c2 = P(ball(0.168, 12, 8, ), cap, -0.055, 0, -0.01); c2.scale.set(0.9, 1, 1); h.add(c2); for (let i = 0; i < 5; i++) h.add(P(box(0.012, 0.3 - i * 0.02, 0.01), flat('#33210f'), -0.02 - i * 0.035, 0, 0.15 - i * 0.012));
  for (let i = 0; i < 14; i++) h.add(P(box(0.006, 0.006, 0.014), flat('#7a5434'), 0.1 + r() * 0.05, -0.08 + r() * 0.13, 0.14));
  h.position.set(-0.84, 0.74, 0.08); h.rotation.set(-0.5, 0.25, 0); g.add(h);
  // The coat over him: a shoulder, a hip, two drawn-up knees, and brass buttons somebody's polished
  const lump = (x: number, y: number, z: number, a: number, b: number, c: number) => { const m = P(ball(1, 14, 10), coat, x, y, z); m.scale.set(a, b, c); g.add(m); };
  lump(-0.42, 0.68, 0.02, 0.3, 0.22, 0.31); lump(-0.05, 0.64, 0, 0.34, 0.17, 0.3); lump(0.25, 0.68, -0.04, 0.3, 0.2, 0.3); lump(0.3, 0.66, 0.24, 0.24, 0.15, 0.24); lump(0.62, 0.62, 0.1, 0.24, 0.11, 0.2);
  g.add(P(box(0.3, 0.03, 0.12), lapel, -0.52, 0.86, 0.19, 0.3, 0.7), P(box(0.9, 0.05, 0.16), coat, 0.05, 0.55, 0.38, 0, 0.35)); for (let i = 0; i < 5; i++) g.add(P(ball(0.022, 8, 6), brass, -0.42 + i * 0.16, 0.78 - Math.abs(i - 1.5) * 0.02, 0.27));
  // One hand out on the coat. You'd know it for a working man's, but for the nails
  const hand = P(box(0.1, 0.035, 0.09), hide, -0.36, 0.84, 0.3, 0.3, 0.6); g.add(hand, bar([-0.42, 0.86, 0.16], [-0.38, 0.85, 0.28], 0.032, hide)); for (let i = 0; i < 4; i++) g.add(P(box(0.09, 0.02, 0.018), hide, -0.285, 0.82, 0.335 - i * 0.023, 0.3, 0.6, -0.25), P(box(0.014, 0.008, 0.012), flat('#a8845c'), -0.245, 0.818, 0.335 - i * 0.023, 0.3, 0.6, -0.25));
  // What they've brought him: a cup of tea, and a bit of cake with a bite out of it, which was Toby
  g.add(P(box(0.5, 0.36, 0.36), M.darkWood, -1.5, 0.18, 0.1), P(cyl(0.05, 0.045, 0.1, 12), flat('#d8ccb0'), -1.56, 0.41, 0.12), P(cyl(0.043, 0.043, 0.01, 12), flat('#6a4424'), -1.56, 0.455, 0.12), P(box(0.13, 0.05, 0.1), flat('#a8743a'), -1.37, 0.385, 0.06, 0.3));
  return g;
}
/** His stone, a big one off the moor with nothing cut on it, the turf put back, and the cup. */
function grave(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), s = P(rock(0.62), M.stone, 0, 0.5, -1.15, 0.4); s.scale.set(0.9, 1.25, 0.5); g.add(s);
  const m = P(ball(1, 14, 8), flat('#56663a'), 0, 0, 0.05); m.scale.set(0.62, 0.26, 1.1); g.add(m); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; g.add(P(rock(0.13), M.stone, Math.cos(a) * 0.72, 0.06, 0.05 + Math.sin(a) * 1.2, i)); }
  g.add(P(cyl(0.05, 0.045, 0.1, 12), flat('#d8ccb0'), 0.3, 0.05, -0.85), P(cyl(0.02, 0.02, 1.15, 6), M.wood, -0.95, 0.57, 1.5), P(box(0.55, 0.28, 0.03), M.wood, -0.95, 1.05, 1.5));
  g.add(P(card(0.52, 0.26), picture('fs_gravenote', 260, 130, true, (c) => { c.clearRect(0, 0, 260, 130); c.fillStyle = '#2a1e14'; c.font = 'bold 34px Georgia, serif'; c.textAlign = 'center'; c.fillText('NO CUTTING', 130, 52); c.fillText('40 yards', 130, 98); }), -0.95, 1.05, 1.52));
  return g;
}
/** A Sunday's worth of bank, come down all at once, with two of the props sticking out of it. */
function slip(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), r = rnd(17);
  for (let i = 0; i < 90; i++) { const a = r() * PI * 2, d = Math.sqrt(r()) * 1, s = 0.35 + r() * 0.75; g.add(P(box(s, s * 0.7, s * 0.8), flat([PEAT, PEAT2, TURF, '#2c2118'][Math.floor(r() * 4)]), Math.cos(a) * d * 4.6, (1 - d) * 3.4 * (0.6 + r() * 0.4), Math.sin(a) * d * 3.2, r() * 3, r() * 0.8, r() * 0.8)); }
  for (const [x, z, t] of [[-1.6, 1, 0.7], [1.3, 1.6, -0.9], [2.6, 0.2, 0.5]]) g.add(P(cyl(0.2, 0.2, 3.6, 8), M.bark, x, 2.2, z, 0.4, t, t * 0.6)); for (let i = 0; i < 5; i++) g.add(P(box(0.9, 0.14, 0.9), flat('#5a6a3a'), -2 + i, 2.8 - Math.abs(i - 2) * 0.6, -0.6 + (i % 2) * 0.5, i, 0.4, 0.3));
  return g;
}

// ---------------------------------------------------------------- The Winch House and the Stack

const SPAN = 36.2;
/** The winch, the wire across to the Stack, and the basket: n 0 at this end, 1 at that one; 2 two baskets, both at the wrong end. It looks along -z. */
function wire(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), TOP = 3.55, FAR = 1 + 2.9, line = flat('#2c2a28'), wick = flat('#b08a52'), wick2 = flat('#8a6a3c');
  // The gallows each end, stayed back
  for (const [z, y, h] of [[0, 0, TOP], [-SPAN, 1, 2.9]] as const) { for (const x of [-0.85, 0.85]) g.add(bar([x, y, z], [x * 0.35, y + h, z], 0.1, M.bark, 8)); g.add(P(box(0.9, 0.16, 0.2), M.darkWood, 0, y + h, z), P(cyl(0.2, 0.2, 0.09, 16), M.iron, 0, y + h - 0.2, z, 0, 0, PI / 2)); const s = z ? -1 : 1; g.add(bar([0, y + h, z], [0, y, z + s * 2.6], 0.03, M.rope)); g.add(P(rock(0.34), M.stone, 0, y + 0.15, z + s * 2.7)); }
  const at = (t: number): V => [0, TOP - 0.2 + (FAR - TOP) * t - Math.sin(t * PI) * 1.5, -SPAN * t];
  for (const o of [-0.09, 0.09]) for (let i = 0; i < 18; i++) { const a = at(i / 18), b = at((i + 1) / 18); g.add(bar([o, a[1], a[2]], [o, b[1], b[2]], 0.018, line, 4)); }
  // The drum on its frame, rope round it, and a handle worn to a shine by the one hand
  for (const x of [-0.55, 0.55]) { g.add(bar([x, 0, 1.15], [x, 0.95, 1.5], 0.06, M.wood)); g.add(bar([x, 0, 1.85], [x, 0.95, 1.5], 0.06, M.wood)); }
  g.add(P(cyl(0.2, 0.2, 0.95, 14), M.wood, 0, 0.92, 1.5, 0, 0, PI / 2)); for (let i = 0; i < 9; i++) g.add(P(new THREE.TorusGeometry(0.215, 0.028, 5, 16), M.rope, -0.36 + i * 0.09, 0.92, 1.5, PI / 2)); g.add(bar([0, 1.1, 1.4], [0, TOP - 0.2, 0], 0.018, line, 4));
  g.add(bar([0.6, 0.92, 1.5], [0.72, 0.92, 1.5], 0.03, M.iron), bar([0.72, 0.92, 1.5], [0.72, 1.3, 1.62], 0.028, M.iron), bar([0.72, 1.3, 1.62], [1.02, 1.3, 1.62], 0.032, flat('#c89a5a')));
  // The basket, big enough for a dinner or a fool
  const basket = (t: number, x = 0): void => {
    const [, y, z] = at(t), b = new THREE.Group(), h = 1.0;
    for (let k = 0; k < 7; k++) { const R = 0.5 + k * 0.022; for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; b.add(P(box(R * 0.41, h / 7 * 0.94, 0.04), (i + k) % 2 ? wick : wick2, Math.cos(a) * R, h * (k + 0.5) / 7, Math.sin(a) * R, -a + PI / 2)); } }
    b.add(P(cyl(0.5, 0.48, 0.06, 16), wick2, 0, 0.03, 0), P(new THREE.TorusGeometry(0.64, 0.045, 6, 20), wick, 0, h, 0, 0, PI / 2)); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; b.add(bar([Math.cos(a) * 0.62, h, Math.sin(a) * 0.62], [0, 2.1, 0], 0.016, M.rope, 4)); }
    b.add(P(new THREE.TorusGeometry(0.09, 0.022, 5, 12), M.iron, 0, 2.17, 0)); // (and his dinner, in a cloth)
    if (!t) b.add(P(ball(0.24), flat('#c84a3a'), 0.05, 0.2, 0.05), P(box(0.12, 0.14, 0.12), flat('#e8dcc4'), 0.05, 0.44, 0.05, 0.6, 0.3));
    b.position.set(x, y - 2.26, z); g.add(b);
  };
  basket(n ? 0.955 : 0.035); if (n === 2) { const [, y] = at(0.955); g.add(P(cyl(0.5, 0.48, 0.5, 14), wick, 1.5, 1.25, -SPAN - 0.6), P(box(0.02, 0.02, 0.02), M.iron, 0, y, 0)); }
  return g;
}
/** The terms, in a frame by the door: short, and every line of the sum under them in the same hand. */
function terms(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(); g.add(P(box(1.05, 1.4, 0.05), M.darkWood, 0, 0, 0));
  g.add(P(card(0.96, 1.3), picture('fs_terms', 480, 650, false, (c) => {
    c.fillStyle = '#efe4c8'; c.fillRect(0, 0, 480, 650); c.fillStyle = '#2a2018'; c.textAlign = 'center'; c.font = 'bold 26px Georgia, serif'; c.fillText('E. TRICE says he can live', 240, 46); c.fillText('on the Stack a Year, ALONE.', 240, 78); c.fillText('H. SAYLE says he can’t.', 240, 110); c.font = 'italic 22px Georgia, serif'; c.fillText('Five marks. Double or quits, yearly.', 240, 146);
    c.font = '15px Georgia, serif'; let v = 5; for (let i = 0; i < 40; i++) { const col = i < 20 ? 0 : 1; c.textAlign = 'right'; c.fillText(v.toLocaleString('en-GB'), col ? 452 : 200, 182 + (i % 20) * 23); v *= 2; }
    c.fillStyle = '#8a2a1e'; c.beginPath(); c.arc(60, 612, 18, 0, PI * 2); c.fill();
  }), 0, 0, 0.03)); return g;
}
/** A man's forty years, in fives, on the inside of a door. */
function tally(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(); g.add(P(box(0.9, 1.9, 0.06), M.wood, 0, 0.98, 0));
  g.add(P(card(0.84, 1.8), picture('fs_tally', 420, 900, true, (c) => { c.clearRect(0, 0, 420, 900); c.strokeStyle = '#2a2018'; c.lineWidth = 2; const r = rnd(4); for (let y = 0; y < 30; y++) for (let x = 0; x < 11; x++) { const X = 16 + x * 36, Y = 12 + y * 29; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(X + i * 6, Y + r() * 3); c.lineTo(X + i * 6 + r() * 2, Y + 18); } c.moveTo(X - 4, Y + 15); c.lineTo(X + 23, Y + 3); c.stroke(); } }), 0, 0.98, 0.035)); return g;
}
/** Beans up sticks, in a box that had herrings in it. */
function boxBeans(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), leaf = flat('#4e7a34'), leaf2 = flat('#6a9440'), red = flat('#d8402e'); g.add(P(box(1.3, 0.34, 0.7), M.wood, 0, 0.17, 0), P(box(1.2, 0.03, 0.6), flat('#3a2c20'), 0, 0.345, 0)); const r = rnd(8);
  for (let i = 0; i < 4; i++) { const x = -0.45 + i * 0.3; g.add(bar([x, 0.3, -0.2], [x * 0.9, 1.6, 0.02], 0.014, M.wood), bar([x, 0.3, 0.2], [x * 0.9, 1.6, -0.02], 0.014, M.wood)); for (let k = 0; k < 14; k++) { const t = r(), s = r() < 0.5 ? -1 : 1; g.add(P(box(0.13, 0.012, 0.11), k % 2 ? leaf : leaf2, x * (1 - t * 0.1) + (r() - 0.5) * 0.14, 0.4 + t * 1.15, s * 0.2 * (1 - t) + (r() - 0.5) * 0.08, r() * 3, 0.5)); if (k % 4 === 0) g.add(P(ball(0.022, 6, 5), red, x + 0.05, 0.5 + t, s * 0.22 * (1 - t))); } }
  return g;
}
function kale(n: number): THREE.Group {
  const g = new THREE.Group(), r = rnd(40 + n), c = [flat('#4a7050'), flat('#5c8460'), flat('#3c5e46')]; g.add(P(cyl(0.03, 0.035, 0.24, 6), flat('#a8b088'), 0, 0.12, 0)); for (let i = 0; i < 12; i++) { const a = i * 2.4, t = i / 12, s = 0.3 - t * 0.12; g.add(P(box(s, 0.02, s * 0.62), c[Math.floor(r() * 3)], Math.cos(a) * (0.2 - t * 0.12), 0.2 + t * 0.24, Math.sin(a) * (0.2 - t * 0.12), -a, 0, 0.35 + t * 0.6)); } return g;
}

// ---------------------------------------------------------------- Crake's Drop

/** A yard of handrail along +z, worn through its paint by people leaning on it to shout, to the next post `n` - 3 blocks to the side. */
function rail(M: PropMaterials, n: number): THREE.Group { const g = new THREE.Group(), d = n - 3; g.add(P(box(0.12, 1.1, 0.12), M.darkWood, 0, 0.55, 0), bar([0, 1.08, -0.04], [d, 1.08, 1.04], 0.052, M.wood), bar([0, 0.6, 0], [d, 0.6, 1], 0.03, M.darkWood)); return g; }
/**
 * The tea hut. It looks along -x at the land, and its back legs are in the air. n: 0 open; 1 shut up, and a board across; 2 gone: two
 * front posts, a step, and half a plank. Its floor's at y 0.
 */
function teaHut(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), blue = flat('#4a7a8a'), cream = flat('#eadfc4'), W = 3.2, D = 4.2;
  const leg = (z: number, broken: boolean) => { g.add(bar([-W / 2 + 0.3, -0.1, z], [broken ? -0.7 : W / 2 - 0.3, broken ? -0.9 : -0.1, z], 0.11, M.bark, 8)); if (!broken) g.add(bar([W / 2 - 0.4, -0.1, z], [-W / 2 - 0.1, -4.2, z], 0.12, M.bark, 8), P(box(0.3, 0.3, 0.3), M.iron, -W / 2 - 0.05, -4.1, z)); else g.add(bar([-W / 2 - 0.1, -4.2, z], [-W / 2 + 0.6, -3.1, z], 0.12, M.bark, 8)); };
  if (n === 2) {
    for (const z of [-1.6, 1.6]) { leg(z, true); g.add(P(box(0.14, 0.9 + (z > 0 ? 0.7 : 0), 0.14), blue, -W / 2 + 0.07, 0.45 + (z > 0 ? 0.35 : 0), z * 1.25, 0, 0, z * 0.05)); }
    for (let i = 0; i < 4; i++) g.add(P(box(0.55 + (i * 7 % 3) * 0.22, 0.06, 0.34), M.wood, -W / 2 + 0.3 + (i * 7 % 3) * 0.1, -0.03, -1.3 + i * 0.5, 0.02 * i, 0, i === 2 ? -0.2 : 0)); g.add(P(box(0.5, 0.2, 1.1), M.stone, -W / 2 - 0.35, 0.1, 0), P(new THREE.TorusGeometry(0.16, 0.03, 6, 16), M.rope, -W / 2 - 0.5, 0.04, 1.5, 0, PI / 2)); return g;
  }
  if (n < 3) for (const z of [-1.6, 0, 1.6]) leg(z, false);
  for (let i = 0; i < 14; i++) g.add(P(box(W, 0.06, D / 14 * 0.96), i % 3 ? M.wood : M.darkWood, 0, -0.03, -D / 2 + (i + 0.5) * D / 14));
  const slat = (x: number, y: number, z: number, w: number, h: number, along: 'x' | 'z') => { const c = Math.round(w / 0.24); for (let i = 0; i < c; i++) { const t = -w / 2 + (i + 0.5) * w / c; g.add(P(along === 'x' ? box(w / c * 0.97, h, 0.06) : box(0.06, h, w / c * 0.97), i % 2 ? blue : flat('#447282'), x + (along === 'x' ? t : 0), y, z + (along === 'z' ? t : 0))); } };
  slat(W / 2, 1.15, 0, D, 2.3, 'z'); slat(0, 1.15, D / 2, W, 2.3, 'x'); slat(0, 1.15, -D / 2, W, 2.3, 'x'); slat(-W / 2, 0.5, 0.45, D - 0.9, 1.0, 'z'); slat(-W / 2, 2.16, 0, D, 0.28, 'z');
  for (const z of [-D / 2, D / 2, -D / 2 + 0.9]) g.add(P(box(0.13, 2.3, 0.13), cream, -W / 2, 1.15, z)); for (const z of [-D / 2, D / 2]) g.add(P(box(0.13, 2.3, 0.13), cream, W / 2, 1.15, z));
  g.add(P(box(0.55, 0.07, D - 0.85), cream, -W / 2 - 0.08, 1.03, 0.45), P(box(0.5, 0.2, 1.1), M.stone, -W / 2 - 0.35, 0.1, -D / 2 + 0.5));
  // A tin roof, striped; it used to be red
  for (const s of [-1, 1]) for (let i = 0; i < 10; i++) g.add(P(box(W / 2 + 0.52, 0.05, (D + 0.7) / 10), i % 2 ? flat('#b8483a') : cream, s * (W / 4 + 0.16), 2.62, -(D + 0.7) / 2 + (i + 0.5) * (D + 0.7) / 10, 0, 0, s * -0.34));
  for (const z of [-D / 2, D / 2]) { const t = new THREE.Shape([new THREE.Vector2(-W / 2, 0), new THREE.Vector2(W / 2, 0), new THREE.Vector2(0, 0.6)]); g.add(P(new THREE.ExtrudeGeometry(t, { depth: 0.05, bevelEnabled: false }), blue, 0, 2.3, z - 0.025)); }
  g.add(P(cyl(0.07, 0.07, 1.1, 8), M.iron, 0.9, 2.9, 1.2));
  if (n === 1) { for (const [y, t] of [[1.4, 0.1], [1.8, -0.12]]) g.add(P(box(0.05, 0.2, D - 0.6), M.wood, -W / 2 - 0.1, y, 0.35, 0, t)); return g; }
  // The counter: the urn, cups on hooks, a seed cake under a glass, the price of a shout
  g.add(P(cyl(0.17, 0.2, 0.5, 14), flat('#c88a4a'), -W / 2 + 0.5, 1.3, 1.5), P(ball(0.17, 12, 8), flat('#c88a4a'), -W / 2 + 0.5, 1.55, 1.5), P(box(0.5, 0.04, 1.2), cream, -W / 2 + 0.55, 1.03, 1.3)); for (let i = 0; i < 7; i++) g.add(P(cyl(0.05, 0.04, 0.09, 10), flat(['#4a6a8a', '#e0d8c4', '#a8583a'][i % 3]), -W / 2 + 0.06, 1.88, -0.7 + i * 0.3, 0, 0.3));
  g.add(P(cyl(0.16, 0.16, 0.09, 14), flat('#b8843e'), -W / 2 - 0.05, 1.12, 0.6), P(cyl(0.2, 0.2, 0.02, 16), cream, -W / 2 - 0.05, 1.07, 0.6)); for (let i = 0; i < 3; i++) g.add(P(cyl(0.05, 0.043, 0.09, 10), cream, -W / 2 - 0.1, 1.11, -0.4 - i * 0.14));
  const sign = P(card(1.5, 0.62), picture('fs_shouts', 480, 200, false, (c) => { c.fillStyle = '#26221e'; c.fillRect(0, 0, 480, 200); c.fillStyle = '#f0e8d4'; c.textAlign = 'center'; c.font = 'bold 46px Georgia, serif'; c.fillText('SHOUTS ½ a mark', 240, 80, 440); c.font = 'italic 40px Georgia, serif'; c.fillText('Tea 2. Cake if there’s any', 240, 148); }), -W / 2 - 0.05, 0.55, 0.5, -PI / 2); g.add(sign);
  return g;
}

export function farFurniture(M: PropMaterials, name: string, n: number): THREE.Group | null {
  switch (name) {
    case 'fs_shoeing': return shoeing(M);
    case 'fs_bucket': return bucket(M);
    case 'fs_board': return board(M, n);
    case 'fs_turves': return turves(n);
    case 'fs_barrow': return barrow(M, n);
    case 'fs_slanes': return slanes(M);
    case 'fs_uncle': return uncle(M, n);
    case 'fs_grave': return grave(M);
    case 'fs_slip': return slip(M);
    case 'fs_wire': return wire(M, n);
    case 'fs_terms': return terms(M);
    case 'fs_tally': return tally(M);
    case 'fs_boxbeans': return boxBeans(M);
    case 'fs_kale': return kale(n);
    case 'fs_rail': return rail(M, n);
    case 'fs_teahut': return teaHut(M, n);
    default: return null;
  }
}
