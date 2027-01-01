import * as THREE from 'three';
import { P, card, picture, rnd } from './guildProps';
import { box, cyl, flat, type PropMaterials } from './props';
import { worksFurniture } from './worksProps';

// Furniture for Saltpenny Key's later stories (data/content/saltpennyPost.ts; where it stands is data/morrowPeople.ts).

const serif = (px: number, style = '') => `${style} ${px}px Georgia, serif`;
const PI = Math.PI;
const ink = (key: string, seed: number, lines: number) => picture('sp_page' + key, 200, 260, false, (c) => {
  const r = rnd(seed); c.fillStyle = '#f0e6cc'; c.fillRect(0, 0, 200, 260); c.fillStyle = '#2e2a3a';
  for (let i = 0; i < lines; i++) { let x = 18; const end = i === lines - 1 ? 90 : 170 + r() * 16; while (x < end) { const w = 8 + r() * 22; c.globalAlpha = 0.5 + r() * 0.35; c.fillRect(x, 22 + i * 17 + r() * 2, w, 3 + r() * 2); x += w + 6; } }
  c.globalAlpha = 1;
});

/** A letter lying on a desk, face up. */
const page = (key: string, seed: number, x: number, y: number, z: number, ry: number, lines = 12) => P(card(0.2, 0.27), ink(key, seed, lines), x, y, z, 0, -PI / 2, ry);
const stool = (g: THREE.Group, M: PropMaterials, z: number) => {
  g.add(P(cyl(0.2, 0.2, 0.06, 12), M.wood, 0, 0.47, z));
  for (const [x, d] of [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]]) g.add(P(cyl(0.025, 0.03, 0.45, 6), M.darkWood, x, 0.225, z + d));
};

/**
 * A hostage's desk. He sits on the stool at the middle of it all, facing +z; behind it there's room for another.
 * n 0: at work, one foot tied on. 1: he's under it. 2: a second desk behind, two barrels and a hatch cover, and a boathook between them. 3: packed up. 0 has the lid on his tub; in all the rest it's off.
 */
function ransomDesk(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), red = flat('#8a2f2c'), brass = flat('#c89a42'), cream = flat('#efe6d0'), dark = flat('#1e2230'), rope = M.rope, D = 0.72;
  // The captain's old chart desk: panelled front and ends, a leather top, and a rail to keep the ink aboard
  g.add(P(box(1.5, 0.06, 0.66), M.darkWood, 0, 0.77, D), P(box(1.3, 0.012, 0.5), flat('#3e5a46'), 0, 0.806, D), P(box(1.42, 0.68, 0.05), M.wood, 0, 0.4, D + 0.28));
  for (const x of [-0.7, 0.7]) g.add(P(box(0.05, 0.68, 0.56), M.wood, x, 0.4, D), P(box(0.09, 0.78, 0.09), M.darkWood, x, 0.39, D + 0.28), P(box(0.09, 0.78, 0.09), M.darkWood, x, 0.39, D - 0.28), P(box(0.025, 0.07, 0.6), brass, x * 1.05, 0.83, D));
  for (const x of [-0.45, 0, 0.45]) g.add(P(box(0.36, 0.44, 0.02), M.darkWood, x, 0.42, D + 0.31), P(box(0.28, 0.36, 0.02), M.wood, x, 0.42, D + 0.318));
  g.add(P(box(1.5, 0.06, 0.025), brass, 0, 0.83, D + 0.32));
  stool(g, M, 0);
  if (n !== 3) { const pen = n === 1;
    // The ink, the pen in it, what he's written, and the ones that didn't come out
    g.add(P(cyl(0.05, 0.06, 0.07, 10), dark, 0.42, 0.845, D + 0.14), ...(pen ? [P(cyl(0.003, 0.012, 0.3, 5), cream, 0.45, 1.0, D + 0.15, 0, 0.1, -0.35), P(box(0.05, 0.16, 0.012), cream, 0.492, 1.09, D + 0.155, 0, 0.1, -0.35)] : []));
    g.add(page('a', 5, 0.02, 0.815, D - 0.06, 0.06), page('b', 9, -0.34, 0.816, D + 0.02, -0.24), page('c', 14, -0.38, 0.819, D + 0.0, 0.1), page('d', 21, 0.3, 0.816, D - 0.14, -0.5, 7));
    for (let i = 0; i < 5; i++) g.add(P(box(0.2, 0.012, 0.27), i % 2 ? cream : flat('#e2d6b8'), -0.54, 0.818 + i * 0.012, D + 0.1, i * 0.07));
    g.add(P(cyl(0.035, 0.035, 0.05, 10), red, 0.58, 0.835, D - 0.02), P(cyl(0.05, 0.055, 0.02, 10), brass, 0.58, 0.82, D - 0.02), P(cyl(0.028, 0.03, 0.13, 8), flat('#f2eee0'), 0.58, 0.9, D + 0.18), P(cyl(0.004, 0.02, 0.05, 6), M.glow, 0.58, 0.99, D + 0.18));
    const r = rnd(44); for (let i = 0; i < 7; i++) g.add(P(new THREE.IcosahedronGeometry(0.045 + r() * 0.02, 0), cream, -0.5 + r() * 1.3, 0.045, -0.5 - r() * 0.35, r() * 3, r() * 3));
  }
  // The herring tub he keeps it all in
  g.add(P(cyl(0.24, 0.2, 0.36, 14), M.wood, 0.95, 0.18, D), P(cyl(0.247, 0.243, 0.03, 14), M.iron, 0.95, 0.29, D), P(cyl(0.222, 0.218, 0.03, 14), M.iron, 0.95, 0.1, D));
  if (n === 0) { g.add(P(cyl(0.25, 0.25, 0.04, 14), M.darkWood, 0.95, 0.375, D), P(box(0.3, 0.035, 0.06), M.wood, 0.95, 0.41, D, 0.5), P(box(0.34, 0.05, 0.26), flat('#5a2e26'), 0.94, 0.45, D, 0.2), P(box(0.32, 0.04, 0.24), flat('#efe4c8'), 0.945, 0.452, D + 0.012, 0.2)); }
  else g.add(P(cyl(0.25, 0.25, 0.04, 14), M.darkWood, 1.3, 0.21, D + 0.1, 0, 0, PI / 2 - 0.35));
  for (let i = 0; i < (n ? 9 : 0); i++) { const a = i * 2.4, d = i ? 0.06 + (i % 3) * 0.045 : 0; g.add(P(new THREE.SphereGeometry(0.066, 8, 6), flat(['#8a5a34', '#6a4a5a', '#4e6652'][i % 3]), 0.95 + Math.sin(a) * d, 0.37 + (i % 2) * 0.015, D + Math.cos(a) * d), P(cyl(0.022, 0.034, 0.04, 6), flat('#c8a870'), 0.95 + Math.sin(a) * d, 0.437 + (i % 2) * 0.015, D + Math.cos(a) * d)); }
  // The rope round his ankle: to the desk's leg, and in a bow
  if (n === 0 || n === 2 || n === 4) {
    g.add(P(new THREE.TorusGeometry(0.075, 0.016, 6, 12), rope, -0.7, 0.16, D - 0.28, 0, PI / 2), P(cyl(0.012, 0.012, 0.62, 5), rope, -0.42, 0.05, D - 0.36, PI / 2 + 0.25, 0, PI / 2));
    for (const s of [-1, 1]) g.add(P(new THREE.TorusGeometry(0.06, 0.012, 5, 10), rope, -0.7 + s * 0.06, 0.19, D - 0.37, 0, 0, s * 0.5), P(cyl(0.011, 0.011, 0.12, 5), rope, -0.7 + s * 0.035, 0.1, D - 0.37, 0, 0, s * 0.35));
  }
  if (n === 3) g.add(P(cyl(0.012, 0.012, 0.5, 5), rope, -0.4, 0.015, D - 0.46, 0, 0, PI / 2), P(cyl(0.012, 0.012, 0.3, 5), rope, -0.62, 0.015, D - 0.34, PI / 3, 0, PI / 2));
  // One shoe, which he's forgotten about
  if (n === 1) g.add(P(box(0.11, 0.08, 0.26), flat('#1e1a1a'), 0.36, 0.045, D - 0.4, 0.2), P(box(0.1, 0.1, 0.12), flat('#1e1a1a'), 0.35, 0.09, D - 0.33, 0.2), P(box(0.06, 0.03, 0.02), brass, 0.385, 0.095, D - 0.455, 0.2), P(box(0.085, 0.12, 0.09), cream, 0.35, 0.17, D - 0.31, 0.2));
  if (n === 2) {
    const B = -2.7, T = B - 0.72;
    stool(g, M, B);
    for (const x of [-0.48, 0.48]) g.add(P(cyl(0.24, 0.24, 0.68, 14), M.wood, x, 0.35, T), P(cyl(0.262, 0.262, 0.2, 14), M.wood, x, 0.35, T), P(cyl(0.266, 0.266, 0.03, 14), M.iron, x, 0.47, T), P(cyl(0.266, 0.266, 0.03, 14), M.iron, x, 0.23, T));
    for (let i = 0; i < 4; i++) g.add(P(box(1.56, 0.05, 0.155), i % 2 ? M.wood : M.darkWood, 0, 0.73, T - 0.24 + i * 0.16));
    for (const x of [-0.62, 0.62]) g.add(P(box(0.07, 0.03, 0.66), M.iron, x, 0.765, T));
    g.add(page('e', 31, 0.05, 0.762, T + 0.06, PI + 0.1), page('f', 37, -0.3, 0.762, T - 0.04, PI - 0.3), P(cyl(0.05, 0.06, 0.07, 10), dark, -0.5, 0.79, T - 0.12), P(cyl(0.05, 0.04, 0.08, 10), flat('#dfe6e2'), 0.42, 0.795, T - 0.1), P(cyl(0.042, 0.042, 0.01, 10), flat('#8a5a30'), 0.42, 0.83, T - 0.1));
    // Her travelling bag, and the boathook with the last one still on it
    g.add(P(box(0.5, 0.3, 0.24), flat('#7a4a3a'), 0.95, 0.16, B + 0.05, 0.2), P(box(0.52, 0.05, 0.26), flat('#5a3428'), 0.95, 0.31, B + 0.05, 0.2), P(new THREE.TorusGeometry(0.09, 0.014, 5, 10, PI), flat('#5a3428'), 0.95, 0.335, B + 0.05, 0.2));
    g.add(P(cyl(0.018, 0.022, 2.5, 7), M.wood, -0.62, 0.52, -1.35, 0, PI / 2 + 0.06), P(cyl(0.02, 0.02, 0.14, 7), M.iron, -0.62, 0.6, -2.64, 0, PI / 2), P(box(0.02, 0.1, 0.02), M.iron, -0.62, 0.65, -2.7), P(box(0.15, 0.1, 0.008), cream, -0.62, 0.7, -2.72, 0, 0.2));
    for (const z of [-0.55, -2.0]) for (const s of [-1, 1]) g.add(P(box(0.035, 0.62, 0.035), M.darkWood, -0.62 + s * 0.08, 0.28, z, 0, 0, s * 0.27));
  }
  return g;
}

/** A plain bench at the end of a pier, with two bags by it: somebody's waiting for a boat. They sit facing +z. */
function pierBench(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), cane = flat('#a8743e'), bag = flat('#7a4a3a'), strap = flat('#4a2e22');
  for (let i = 0; i < 3; i++) g.add(P(box(1.9, 0.05, 0.13), i === 1 ? M.wood : M.darkWood, 0, 0.48, -0.15 + i * 0.145));
  for (const x of [-0.78, 0.78]) g.add(P(box(0.08, 0.46, 0.4), M.darkWood, x, 0.23, 0), P(box(0.07, 0.5, 0.06), M.darkWood, x, 0.72, -0.24, 0, -0.12));
  g.add(P(box(1.9, 0.13, 0.04), M.wood, 0, 0.72, -0.24, 0, -0.12), P(box(1.9, 0.13, 0.04), M.darkWood, 0, 0.89, -0.265, 0, -0.12));
  g.add(P(box(0.5, 0.3, 0.24), bag, 1.28, 0.16, 0.05, 0.25), P(box(0.52, 0.05, 0.26), strap, 1.28, 0.31, 0.05, 0.25), P(new THREE.TorusGeometry(0.09, 0.014, 5, 10, PI), strap, 1.28, 0.335, 0.05, 0.25));
  g.add(P(box(0.62, 0.42, 0.2), cane, -1.34, 0.21, 0, -0.2)); for (const x of [-0.18, 0.18]) g.add(P(box(0.05, 0.44, 0.215), strap, -1.34 + x * Math.cos(0.2), 0.215, x * Math.sin(0.2), -0.2)); g.add(P(box(0.16, 0.03, 0.03), strap, -1.34, 0.445, 0, -0.2));
  return g;
}

/** A lamp on an upturned crate, lit in broad daylight. */
function pierLamp(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), brass = flat('#c89a42');
  g.add(P(box(0.5, 0.42, 0.5), M.wood, 0, 0.21, 0)); for (const y of [0.05, 0.37]) g.add(P(box(0.54, 0.07, 0.54), M.darkWood, 0, y, 0));
  g.add(P(cyl(0.12, 0.14, 0.05, 10), brass, 0, 0.445, 0), P(cyl(0.085, 0.085, 0.2, 10), M.glow, 0, 0.57, 0), P(cyl(0.05, 0.13, 0.09, 10), brass, 0, 0.715, 0), P(new THREE.TorusGeometry(0.09, 0.01, 5, 12), brass, 0, 0.81, 0));
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; g.add(P(box(0.014, 0.22, 0.014), brass, Math.sin(a) * 0.105, 0.57, Math.cos(a) * 0.105)); }
  return g;
}

/** A ticket on a string, and what somebody's written on it. */
const ticket = (g: THREE.Group, x: number, y: number, z: number, tilt = 0) => { g.add(P(box(0.005, 0.07, 0.005), flat('#e8e2d2'), x, y + 0.075, z), P(box(0.085, 0.055, 0.006), flat('#f2e6bf'), x, y + 0.02, z, 0, 0, tilt), P(box(0.05, 0.006, 0.007), flat('#4a4a58'), x - 0.008, y + 0.028, z + 0.001, 0, 0, tilt), P(box(0.034, 0.006, 0.007), flat('#4a4a58'), x - 0.014, y + 0.012, z + 0.001, 0, 0, tilt)); };

/**
 * Lost Property: a counter, three shelves behind it, and a sail over the top. It opens to +z. n 1: there's a hat on the hook, and it isn't for claiming.
 */
function lostProperty(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), blue = flat('#35597e'), brass = flat('#d0a24a'), iron = M.iron, r = rnd(19), W = 2.4, B = -1.35;
  // Ship's timbers at the corners, and planking up the back and sides
  for (const x of [-W, W]) for (const [z, h] of [[B, 2.5], [0.5, 2.95]]) g.add(P(box(0.18, h, 0.18), M.darkWood, x, h / 2, z));
  const wash = ['#9db4b4', '#8ea8aa', '#a8bcb8'].map((c) => flat(c));
  for (let i = 0; i < 8; i++) { const w = 0.3; g.add(P(box(W * 2, w, 0.05), i % 3 === 1 ? M.darkWood : M.wood, 0, 0.15 + i * (w - 0.018), B - 0.09), P(box(W * 2 - 0.1, w - 0.03, 0.02), wash[i % 3], 0, 0.15 + i * (w - 0.018), B - 0.055)); for (const s of [-1, 1]) if (i < 4) g.add(P(box(0.05, w, 1.75), i % 2 ? M.darkWood : M.wood, s * W, 0.15 + i * (w - 0.018), (B + 0.5) / 2)); }
  // The sail, striped, sloping back, with a hem that hangs down in front
  const cream = flat('#efe2c4'), slope = Math.atan2(0.45, 2.3);
  for (let i = 0; i < 10; i++) { const x = -W - 0.1 + (i + 0.5) * (W * 2 + 0.2) / 10, m = i % 2 ? blue : cream; g.add(P(box((W * 2 + 0.2) / 10, 0.035, 2.5), m, x, 2.77 - 0.02 * Math.sin((i + 0.5) / 10 * PI), -0.36, 0, -slope), P(box((W * 2 + 0.2) / 10, 0.24 + (i % 2) * 0.04, 0.03), m, x, 2.86, 0.87)); }
  g.add(P(cyl(0.05, 0.05, W * 2 + 0.3, 8), M.darkWood, 0, 2.95, 0.55, 0, 0, PI / 2));
  // The board
  g.add(P(box(2.9, 0.5, 0.06), M.darkWood, 0, 2.43, 0.62), P(card(2.8, 0.42), picture('sp_lost', 1120, 168, false, (c) => {
    c.fillStyle = '#2c4a6c'; c.fillRect(0, 0, 1120, 168); const q = rnd(3); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(${q() < 0.5 ? '255,255,255' : '10,20,40'},0.05)`; c.fillRect(q() * 1120, q() * 168, 40 + q() * 160, 2 + q() * 3); }
    c.strokeStyle = '#e0bc68'; c.lineWidth = 6; c.strokeRect(14, 14, 1092, 140); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = serif(96, 'bold'); c.fillStyle = '#16283e'; c.fillText('LOST PROPERTY', 564, 92); c.fillStyle = '#f4e2b0'; c.fillText('LOST PROPERTY', 560, 88);
  }), 0, 2.43, 0.652));
  for (const x of [-1.2, 1.2]) g.add(P(cyl(0.012, 0.012, 0.26, 5), iron, x, 2.78, 0.6));
  // The counter, with a flap at one end, and her ledger and her tickets
  g.add(P(box(3.6, 0.08, 0.6), M.wood, 0.5, 1.0, 0.35), P(box(1.05, 0.06, 0.56), M.darkWood, -1.84, 1.0, 0.35));
  for (let i = 0; i < 12; i++) g.add(P(box(0.302, 0.94, 0.05), [M.wood, M.darkWood, flat('#5a7f92')][(i * 5) % 7 === 0 ? 2 : i % 2], -1.16 + i * 0.302, 0.48, 0.55));
  g.add(P(box(0.34, 0.03, 0.46), flat('#5a2e26'), 0.55, 1.055, 0.3, 0.1), P(box(0.31, 0.03, 0.42), flat('#efe4c8'), 0.55, 1.075, 0.3, 0.1), P(cyl(0.035, 0.045, 0.06, 8), flat('#22242a'), 0.86, 1.07, 0.24), P(cyl(0.003, 0.01, 0.24, 5), cream, 0.88, 1.19, 0.24, 0, 0, -0.3));
  for (let i = 0; i < 7; i++) g.add(P(box(0.1, 0.006, 0.065), i % 2 ? flat('#f2e6bf') : flat('#e8d8a8'), 1.15 + r() * 0.02, 1.045 + i * 0.006, 0.38, i * 0.13));
  g.add(P(cyl(0.05, 0.075, 0.05, 12), brass, 0.05, 1.065, 0.42), P(cyl(0.008, 0.014, 0.03, 6), brass, 0.05, 1.1, 0.42));
  // Three shelves, and what's been left on the Walk
  const Y = [0.55, 1.15, 1.75];
  for (const y of Y) { g.add(P(box(W * 2 - 0.1, 0.045, 0.42), M.darkWood, 0, y, B + 0.2)); for (const x of [-1.5, 0, 1.5]) g.add(P(box(0.05, 0.14, 0.3), M.wood, x, y - 0.09, B + 0.14)); }
  const F = B + 0.43, S = B + 0.22;
  // Nine umbrellas: seven stood in a barrel, and two on the shelf
  g.add(P(cyl(0.22, 0.19, 0.5, 14), M.wood, 2.1, 0.25, 0.95), P(cyl(0.226, 0.222, 0.03, 14), iron, 2.1, 0.4, 0.95));
  ['#7a2e34', '#2e4a5e', '#3e5a3a', '#26262e', '#a8782e', '#5a3a62', '#8a4a2e'].forEach((c, i) => { const a = i * 0.9, d = i ? 0.1 : 0, x = 2.1 + Math.sin(a) * d, z = 0.95 + Math.cos(a) * d, t = 0.12; g.add(P(cyl(0.05, 0.018, 0.52, 7), flat(c), x + Math.sin(a) * 0.04, 0.66, z + Math.cos(a) * 0.04, 0, Math.cos(a) * t, -Math.sin(a) * t), P(cyl(0.012, 0.012, 0.18, 5), M.darkWood, x + Math.sin(a) * 0.085, 0.99, z + Math.cos(a) * 0.085, 0, Math.cos(a) * t, -Math.sin(a) * t), P(new THREE.TorusGeometry(0.035, 0.011, 5, 8, PI), M.darkWood, x + Math.sin(a) * 0.1 + 0.035, 1.07, z + Math.cos(a) * 0.1)); });
  for (let i = 0; i < 2; i++) g.add(P(cyl(0.045, 0.016, 0.66, 7), flat(i ? '#3a6a6a' : '#b05a3a'), 1.35 + i * 0.1, Y[1] + 0.08 + i * 0.01, S - 0.06 + i * 0.12, 0, 0, PI / 2));
  ticket(g, 1.3, Y[1] - 0.1, F + 0.01); ticket(g, 2.1, 0.5, 1.19, 0.1);
  // The leg
  g.add(P(cyl(0.1, 0.085, 0.16, 12), flat('#7a4a2e'), -1.9, Y[1] + 0.48, S), P(cyl(0.035, 0.028, 0.4, 10), M.wood, -1.9, Y[1] + 0.22, S), P(cyl(0.04, 0.045, 0.05, 10), brass, -1.9, Y[1] + 0.045, S)); for (const s of [-1, 1]) g.add(P(box(0.03, 0.16, 0.012), flat('#3a2218'), -1.9 + s * 0.05, Y[1] + 0.5, S + 0.088)); ticket(g, -1.9, Y[1] + 0.26, S + 0.05, -0.1);
  // The birdcage, with its door open
  g.add(P(cyl(0.17, 0.17, 0.03, 14), brass, -1.3, Y[1] + 0.04, S), P(cyl(0.02, 0.17, 0.12, 14), flat('#c89a42', { transparent: true, opacity: 0.55 }), -1.3, Y[1] + 0.42, S), P(new THREE.TorusGeometry(0.03, 0.008, 5, 10), brass, -1.3, Y[1] + 0.5, S)); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; if (i !== 0 && i !== 1) g.add(P(cyl(0.005, 0.005, 0.32, 4), brass, -1.3 + Math.sin(a) * 0.16, Y[1] + 0.2, S + Math.cos(a) * 0.16)); } g.add(P(cyl(0.006, 0.006, 0.24, 4), M.wood, -1.3, Y[1] + 0.16, S, 0, 0, PI / 2)); ticket(g, -1.3, Y[1] - 0.1, F + 0.01, 0.08);
  // A horn, a clock, a jar with something in it, a ship in a bottle
  g.add(P(cyl(0.13, 0.03, 0.26, 12), brass, -0.62, Y[1] + 0.16, S, 0, 0, 0.9), P(new THREE.TorusGeometry(0.1, 0.022, 6, 14), brass, -0.42, Y[1] + 0.13, S)); ticket(g, -0.5, Y[1] - 0.1, F + 0.01, -0.07);
  g.add(P(box(0.24, 0.3, 0.16), M.darkWood, 0.1, Y[1] + 0.17, S), P(box(0.28, 0.04, 0.2), M.darkWood, 0.1, Y[1] + 0.34, S), P(cyl(0.09, 0.09, 0.01, 16), flat('#f2ecd8'), 0.1, Y[1] + 0.19, S + 0.085, 0, PI / 2), P(box(0.008, 0.07, 0.006), flat('#22222a'), 0.1, Y[1] + 0.22, S + 0.093), P(box(0.05, 0.008, 0.006), flat('#22222a'), 0.122, Y[1] + 0.19, S + 0.093)); ticket(g, 0.1, Y[1] - 0.1, F + 0.01);
  g.add(P(cyl(0.085, 0.085, 0.2, 12), flat('#8fb8a8', { transparent: true, opacity: 0.55 }), 0.52, Y[1] + 0.125, S), P(cyl(0.06, 0.06, 0.03, 10), M.wood, 0.52, Y[1] + 0.24, S), P(new THREE.SphereGeometry(0.035, 8, 6), flat('#f0ece0'), 0.52, Y[1] + 0.1, S), P(new THREE.SphereGeometry(0.014, 6, 5), flat('#2a4a6a'), 0.525, Y[1] + 0.105, S + 0.028)); ticket(g, 0.52, Y[1] - 0.1, F + 0.01, 0.12);
  // Top shelf: hats, and a drum
  const hat = (x: number, c: string, brim: number, tall: number) => { g.add(P(cyl(brim, brim, 0.022, 14), flat(c), x, Y[2] + 0.035, S), P(cyl(0.1, 0.115, tall, 12), flat(c), x, Y[2] + 0.04 + tall / 2, S), P(cyl(0.118, 0.12, 0.03, 12), flat('#c8a860'), x, Y[2] + 0.065, S)); };
  hat(-2.0, '#2a2a34', 0.2, 0.26); hat(-1.5, '#7a5a34', 0.24, 0.13); hat(-1.0, '#5a2e34', 0.19, 0.15);
  g.add(P(cyl(0.18, 0.18, 0.22, 16), flat('#a03a32'), -0.3, Y[2] + 0.135, S), P(cyl(0.185, 0.185, 0.03, 16), brass, -0.3, Y[2] + 0.235, S), P(cyl(0.185, 0.185, 0.03, 16), brass, -0.3, Y[2] + 0.04, S), P(cyl(0.17, 0.17, 0.006, 16), cream, -0.3, Y[2] + 0.253, S));
  g.add(P(box(0.44, 0.24, 0.3), flat('#6a4a32'), 0.45, Y[2] + 0.145, S), P(box(0.46, 0.05, 0.32), flat('#4a3222'), 0.45, Y[2] + 0.28, S), P(box(0.06, 0.07, 0.01), brass, 0.45, Y[2] + 0.2, S + 0.156));
  g.add(P(new THREE.TorusGeometry(0.17, 0.022, 7, 18), M.wood, 1.15, Y[2] + 0.24, S - 0.05)); for (let i = 0; i < 8; i++) { const a = i * PI / 4; g.add(P(cyl(0.011, 0.014, 0.25, 5), M.darkWood, 1.15 + Math.sin(a) * 0.12, Y[2] + 0.24 + Math.cos(a) * 0.12, S - 0.05, 0, 0, -a)); } g.add(P(cyl(0.04, 0.04, 0.05, 10), brass, 1.15, Y[2] + 0.24, S - 0.05, 0, PI / 2));
  for (const x of [-2.0, -1.5, -1.0, -0.3, 0.45, 1.15]) ticket(g, x, Y[2] - 0.1, F + 0.01, (x * 7 % 1) * 0.15);
  // Bottom shelf: boots, most of them odd ones, and a bucket of gloves
  for (let i = 0; i < 7; i++) { const x = -2.05 + i * 0.36, c = flat(['#2a2018', '#5a3a24', '#3a2a22', '#6a4a30', '#22222a', '#7a2e2e', '#4a3a2a'][i]); g.add(P(box(0.12, 0.09, 0.28), c, x, Y[0] + 0.07, S + 0.02, (r() - 0.5) * 0.4), P(box(0.12, 0.2 + (i % 3) * 0.05, 0.13), c, x, Y[0] + 0.18, S - 0.06)); if (i % 2) ticket(g, x, Y[0] - 0.1, F + 0.01, 0.05 * i); }
  g.add(P(cyl(0.19, 0.15, 0.24, 12), flat('#7a8a92'), 0.72, Y[0] + 0.14, S)); for (let i = 0; i < 8; i++) { const a = i * 2.4; g.add(P(box(0.07, 0.035, 0.12), flat(['#8a3a34', '#4a6a5a', '#c8a860', '#4a4a6a'][i % 4]), 0.72 + Math.sin(a) * 0.09, Y[0] + 0.27 + (i % 3) * 0.02, S + Math.cos(a) * 0.09, a, 0.3)); }
  // The hook by the flap, and the step at the side where he sits
  g.add(P(cyl(0.012, 0.012, 0.12, 6), brass, -2.26, 1.72, 0.3, 0, 0, PI / 2), P(cyl(0.02, 0.02, 0.02, 8), brass, -2.19, 1.73, 0.3, 0, 0, PI / 2));
  if (n === 1) g.add(P(cyl(0.2, 0.2, 0.022, 14), flat('#26304a'), -2.2, 1.66, 0.3, 0, 0, PI / 2 - 0.15), P(cyl(0.1, 0.115, 0.13, 12), flat('#26304a'), -2.12, 1.67, 0.3, 0, 0, -PI / 2 - 0.15));
  g.add(P(box(1.0, 0.5, 0.5), M.wood, -3.3, 0.25, 1.8), P(box(1.08, 0.06, 0.58), M.darkWood, -3.3, 0.5, 1.8));
  return g;
}

export function saltFurniture(M: PropMaterials, item: string, n: number): THREE.Group | null {
  switch (item) {
    case 'sv_ransom': return ransomDesk(M, n);
    case 'sv_pierbench': return pierBench(M);
    case 'sv_pierlamp': return pierLamp(M);
    case 'sv_lost': return lostProperty(M, n);
    default: return worksFurniture(M, item, n);
  }
}
