import * as THREE from 'three';
import { P, card, picture, rnd } from './guildProps';
import { box, cyl, flat, type PropMaterials } from './props';
import { nightFurniture } from './nightProps';

// Furniture for Harrowgate Works' clocks and hooter, and the weighing scale at Liftwick's lift (data/content/tenToSix.ts; where it stands is data/worksTime.ts).

const serif = (px: number, style = '') => `${style} ${px}px Georgia, serif`;
const PI = Math.PI;

/** A clock's dial, without its hands: those turn, and siteProps.ts has them. Faces +z. */
const dial = (g: THREE.Group, r: number, x: number, y: number, z: number, ry = 0) => g.add(P(card(r * 2, r * 2), picture('wk_dial', 384, 384, true, (c) => {
  c.clearRect(0, 0, 384, 384); c.translate(192, 192); c.fillStyle = '#efe6ce'; c.beginPath(); c.arc(0, 0, 184, 0, 7); c.fill();
  const s = c.createRadialGradient(-30, -40, 60, 0, 0, 190); s.addColorStop(0, 'rgba(255,255,255,0.35)'); s.addColorStop(1, 'rgba(120,84,40,0.35)'); c.fillStyle = s; c.fill();
  c.strokeStyle = '#2a2420'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 170, 0, 7); c.stroke();
  for (let i = 0; i < 60; i++) { c.save(); c.rotate(i * PI / 30); c.fillStyle = '#2a2420'; c.fillRect(i % 5 ? -1.5 : -4, -170, i % 5 ? 3 : 8, i % 5 ? 12 : 20); c.restore(); }
  c.fillStyle = '#2a2420'; c.font = serif(46, 'bold'); c.textAlign = 'center'; c.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { const a = i * PI / 6; c.save(); c.translate(Math.sin(a) * 124, -Math.cos(a) * 124); c.rotate(a); c.fillText(t, 0, 0); c.restore(); });
  c.font = serif(18, 'italic'); c.fillText('Harrowgate & Daughters', 0, 62); c.setTransform(1, 0, 0, 1, 0, 0);
}), x, y, z, ry));

/** n 0: the yard clock on its iron post, a face each way. 1: one on a bracket on a wall, which is at its back (-z). */
function worksClock(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), iron = flat('#2e3438'), red = flat('#8a3a2a'), gilt = flat('#c89a42');
  if (n) {
    g.add(P(cyl(0.42, 0.42, 0.14, 28), iron, 0, 0, 0.1, 0, PI / 2), P(new THREE.TorusGeometry(0.41, 0.035, 8, 32), red, 0, 0, 0.17), P(box(0.16, 0.5, 0.06), iron, 0, -0.32, 0.03), P(box(0.34, 0.05, 0.2), red, 0, 0.45, 0.1), P(cyl(0.02, 0.05, 0.12, 8), gilt, 0, 0.53, 0.1));
    dial(g, 0.39, 0, 0, 0.175); return g;
  }
  g.add(P(cyl(0.34, 0.4, 0.14, 12), iron, 0, 0.07, 0), P(cyl(0.2, 0.28, 0.3, 12), red, 0, 0.28, 0), P(cyl(0.085, 0.12, 2.3, 12), iron, 0, 1.55, 0), P(cyl(0.15, 0.15, 0.08, 12), red, 0, 0.9, 0), P(cyl(0.15, 0.11, 0.14, 12), red, 0, 2.68, 0));
  for (const s of [-1, 1]) g.add(P(new THREE.TorusGeometry(0.2, 0.022, 6, 14, PI / 2), iron, s * 0.28, 2.6, 0, 0, 0, s > 0 ? PI / 2 : 0), P(cyl(0.012, 0.012, 0.16, 5), iron, s * 0.52, 3.3, 0, 0, 0, PI / 2));
  g.add(P(cyl(0.54, 0.54, 0.3, 32), iron, 0, 3.3, 0, 0, PI / 2), P(box(0.5, 0.07, 0.34), red, 0, 3.86, 0), P(cyl(0.03, 0.09, 0.2, 8), gilt, 0, 3.99, 0));
  for (const s of [-1, 1]) { g.add(P(new THREE.TorusGeometry(0.53, 0.042, 8, 36), red, 0, 3.3, s * 0.155)); dial(g, 0.5, 0, 3.3, s * 0.166, s > 0 ? 0 : PI); }
  return g;
}

/** The Works' hooter: a boiler with a fire in it, a pipe up, a brass horn on the end, and the cord. Faces +z. */
function hooter(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), boiler = flat('#5a2f26'), band = flat('#2e3236'), brass = flat('#e0b04a'), bright = flat('#f4d078'), r = rnd(8);
  g.add(P(box(1.7, 0.12, 1.5), M.darkWood, 0, 0.06, 0), P(box(1.1, 0.16, 1.1), M.stone, 0, 0.2, 0));
  g.add(P(cyl(0.5, 0.5, 1.5, 20), boiler, 0, 1.03, 0), P(new THREE.SphereGeometry(0.5, 20, 8, 0, PI * 2, 0, PI / 2), boiler, 0, 1.78, 0));
  for (const y of [0.34, 0.85, 1.36, 1.76]) g.add(P(cyl(0.515, 0.515, 0.055, 20), band, 0, y, 0));
  for (let i = 0; i < 16; i++) { const a = i * PI / 8; for (const y of [0.34, 1.76]) g.add(P(cyl(0.018, 0.018, 0.03, 6), band, Math.sin(a) * 0.52, y, Math.cos(a) * 0.52, a, PI / 2)); }
  // The fire door, standing a bit open, and the gauge
  g.add(P(box(0.34, 0.26, 0.05), band, 0, 0.58, 0.49), P(box(0.25, 0.17, 0.03), M.glow, 0, 0.58, 0.508), P(box(0.3, 0.24, 0.03), band, 0.27, 0.58, 0.6, -0.9), P(box(0.03, 0.03, 0.08), brass, 0.3, 0.58, 0.66, -0.9));
  g.add(P(cyl(0.11, 0.11, 0.05, 16), brass, -0.1, 1.2, 0.5, 0, PI / 2), P(cyl(0.09, 0.09, 0.01, 16), flat('#f2ecda'), -0.1, 1.2, 0.53, 0, PI / 2), P(box(0.01, 0.075, 0.006), flat('#a02a22'), -0.085, 1.225, 0.538, 0, 0, -0.5));
  // Up, and along, and the horn, which he does every day
  g.add(P(cyl(0.065, 0.065, 1.1, 10), band, 0, 2.75, 0), P(cyl(0.09, 0.09, 0.08, 10), brass, 0, 2.34, 0), P(cyl(0.09, 0.09, 0.14, 10), brass, 0, 3.28, 0), P(cyl(0.055, 0.055, 0.34, 10), brass, 0, 3.3, 0.18, 0, PI / 2));
  g.add(P(cyl(0.075, 0.06, 0.2, 14), bright, 0, 3.3, 0.42, 0, PI / 2), P(cyl(0.3, 0.075, 0.34, 20), brass, 0, 3.3, 0.68, 0, PI / 2), P(new THREE.TorusGeometry(0.3, 0.024, 8, 24), bright, 0, 3.3, 0.85), P(cyl(0.27, 0.07, 0.3, 20), flat('#4a3414'), 0, 3.3, 0.706, 0, PI / 2));
  g.add(P(box(0.05, 0.03, 0.5), brass, -0.12, 3.36, 0.05, PI / 2), P(cyl(0.011, 0.011, 1.72, 5), M.rope, -0.36, 2.5, 0.05), P(cyl(0.032, 0.032, 0.2, 8), M.wood, -0.36, 1.62, 0.05, 0, 0, PI / 2), P(cyl(0.036, 0.036, 0.03, 8), brass, -0.36, 1.68, 0.05));
  // His coal, his rag, and his tin of polish
  for (let i = 0; i < 20; i++) g.add(P(box(0.1 + r() * 0.08, 0.09 + r() * 0.07, 0.1 + r() * 0.08), flat(['#22242a', '#2e3038', '#18191e'][i % 3]), 0.72 + (r() - 0.5) * 0.4, 0.06 + (i > 12 ? 0.11 : 0), -0.5 + (r() - 0.5) * 0.5, r() * 3, r()));
  g.add(P(cyl(0.05, 0.05, 0.06, 10), flat('#3a6a8a'), -0.66, 0.15, 0.56), P(box(0.2, 0.03, 0.16), flat('#d8ccac'), -0.45, 0.135, 0.62, 0.4), P(box(0.14, 0.04, 0.1), flat('#c8b88e'), -0.43, 0.15, 0.6, -0.3));
  return g;
}

/** The weighing scale at Liftwick's lift, big enough for a cow, and the clerk's desk beside it with the ledger. Faces +z; the desk's on its +x side. */
function weighScale(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), iron = flat('#39424a'), brass = flat('#cfa24a'), white = flat('#ece8dc'), blue = flat('#35597e');
  g.add(P(box(1.7, 0.07, 1.5), iron, 0, 0.06, 0)); for (let i = 0; i < 6; i++) g.add(P(box(1.6, 0.05, 0.225), i % 2 ? M.wood : M.darkWood, 0, 0.135, -0.58 + i * 0.232));
  for (const x of [-0.84, 0.84]) g.add(P(box(0.05, 0.1, 1.5), brass, x, 0.13, 0));
  // The post at its back, and the beam, with a dish at one end and its weights
  g.add(P(box(0.24, 2.1, 0.2), white, 0, 1.1, -0.82), P(box(0.3, 0.1, 0.26), blue, 0, 2.18, -0.82), P(box(0.3, 0.14, 0.26), blue, 0, 0.12, -0.82));
  g.add(P(box(2.0, 0.07, 0.05), brass, 0.25, 1.86, -0.66, 0, 0, -0.04), P(cyl(0.07, 0.07, 0.1, 12), iron, 0, 1.87, -0.68, 0, PI / 2), P(box(0.13, 0.17, 0.11), iron, 0.72, 1.85, -0.66, 0, 0, -0.04), P(cyl(0.02, 0.02, 0.07, 8), brass, 0.72, 1.96, -0.66));
  for (let i = 0; i < 15; i++) g.add(P(box(0.008, i % 5 ? 0.03 : 0.05, 0.055), flat('#3a2c14'), 0.16 + i * 0.07, 1.88 - i * 0.0028, -0.655, 0, 0, -0.04));
  g.add(P(cyl(0.01, 0.01, 0.5, 5), iron, 1.2, 1.56, -0.66), P(cyl(0.15, 0.15, 0.03, 14), brass, 1.2, 1.3, -0.66)); for (const [y, r] of [[1.36, 0.11], [1.43, 0.09], [1.485, 0.065]] as const) g.add(P(cyl(r, r, y === 1.36 ? 0.08 : 0.05, 12), iron, 1.2, y, -0.66));
  g.add(P(cyl(0.16, 0.13, 0.24, 12), iron, -0.68, 1.72, -0.66), P(box(0.78, 0.34, 0.03), M.darkWood, 0, 1.45, -0.7), P(card(0.74, 0.3), picture('wk_rate', 370, 150, false, (c) => { c.fillStyle = '#f0ead8'; c.fillRect(0, 0, 370, 150); c.strokeStyle = '#35597e'; c.lineWidth = 6; c.strokeRect(6, 6, 358, 138); c.fillStyle = '#26384e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = serif(40, 'bold'); c.fillText('ONE AT A TIME', 185, 54); c.font = serif(26, 'italic'); c.fillText('Livestock to be held still', 185, 102); }), 0, 1.45, -0.682));
  // The desk
  const X = 2.3, Z = 0.3;
  g.add(P(box(0.86, 0.05, 0.56), M.wood, X, 1.0, Z, 0, 0.22)); for (const x of [-0.36, 0.36]) for (const z of [-0.2, 0.2]) g.add(P(box(0.07, 0.98, 0.07), M.darkWood, X + x, 0.49, Z + z)); g.add(P(box(0.76, 0.06, 0.4), M.darkWood, X, 0.3, Z));
  g.add(P(box(0.5, 0.035, 0.38), blue, X, 1.035, Z, 0, 0.22), P(box(0.47, 0.035, 0.35), flat('#f0e8d2'), X, 1.05, Z + 0.003, 0, 0.22), P(box(0.01, 0.006, 0.35), flat('#a83a2a'), X, 1.072, Z + 0.006, 0, 0.22));
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) g.add(P(box(0.17, 0.004, 0.008), flat('#6a6a7a'), X + s * 0.115, 1.0705 - (i - 3) * 0.0092, Z - (0 - (i - 3) * 0.041) + 0.005, 0, 0.22));
  g.add(P(cyl(0.035, 0.045, 0.06, 8), flat('#22242a'), X + 0.35, 1.06, Z - 0.14));
  return g;
}

/** Feliu's stones: a wall as neat as a shelf, n of them, each with its dates on in chalk. Faces +z. */
function stoneHeap(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), r = rnd(27), cols = ['#9a9e98', '#8a8e8a', '#a6a79c', '#7e8480'].map((c) => flat(c)), chalk = flat('#eef0ea');
  let k = 0; for (const [row, count] of [[0, 5], [1, 4], [2, 2]] as const) for (let i = 0; i < count && k < n; i++, k++) {
    const w = 0.3 + r() * 0.05, h = 0.2 + r() * 0.025, x = (i - (count - 1) / 2) * 0.37 + (row === 2 ? -0.16 : 0), y = 0.115 + row * 0.225;
    g.add(P(box(w, h, 0.27 + r() * 0.05), cols[k % 4], x, y, 0, (r() - 0.5) * 0.12)); g.add(P(box(w * 0.8, h * 0.75, 0.33), cols[(k + 1) % 4], x, y, 0, (r() - 0.5) * 0.1));
    for (let q = 0; q < 5; q++) g.add(P(box(0.03 + r() * 0.03, 0.011, 0.004), chalk, x - w * 0.24 + (q % 2) * 0.1 + r() * 0.02, y + 0.055 - q * 0.027, 0.17, 0, 0, (r() - 0.5) * 0.3));
  }
  return g;
}

/** A cradle on its rockers, with somebody in it. n 1: with nobody in it, because he's got her. */
function cradle(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), quilt = ['#c86a5a', '#e0c070', '#6a93a8', '#eee4d0'].map((c) => flat(c));
  for (const x of [-0.26, 0.26]) g.add(P(new THREE.TorusGeometry(0.34, 0.028, 6, 12, PI * 0.56), M.darkWood, x, 0.37, 0, PI / 2, 0, PI * 1.22));
  g.add(P(box(0.74, 0.04, 0.38), M.wood, 0, 0.14, 0)); for (const s of [-1, 1]) g.add(P(box(0.78, 0.22, 0.035), M.wood, 0, 0.26, s * 0.21, 0, s * 0.14));
  g.add(P(box(0.035, 0.26, 0.42), M.wood, 0.39, 0.27, 0), P(box(0.035, 0.46, 0.42), M.wood, -0.39, 0.37, 0), P(box(0.3, 0.03, 0.46), M.wood, -0.26, 0.61, 0));
  g.add(P(box(0.66, 0.09, 0.34), flat('#eee6d4'), 0, 0.2, 0)); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) g.add(P(box(0.118, 0.05, 0.115), quilt[(i * 2 + j) % 4], -0.06 + i * 0.118, 0.265 + (n ? 0 : 0.035), -0.115 + j * 0.115));
  if (!n) g.add(P(new THREE.SphereGeometry(0.085, 12, 9), flat('#e8bc9c'), -0.23, 0.3, 0), P(new THREE.SphereGeometry(0.09, 12, 8, 0, PI * 2, 0, PI / 2.2), flat('#f0ead8'), -0.25, 0.31, 0, 0, 0, 0.5));
  return g;
}

/** A seat against a wall (which is at -z), two stones and a plank. n 1: with the baby's blanket on it, and a bowl. */
function wallSeat(M: PropMaterials): THREE.Group {
  const g = new THREE.Group();
  g.add(P(box(1.5, 0.08, 0.42), M.wood, 0, 0.47, 0), P(box(1.5, 0.05, 0.05), M.darkWood, 0, 0.45, 0.2)); for (const x of [-0.52, 0.52]) g.add(P(box(0.26, 0.43, 0.34), M.stone, x, 0.215, 0));
  return g;
}

export function worksFurniture(M: PropMaterials, item: string, n: number): THREE.Group | null {
  switch (item) {
    case 'sv_clock': case 'sv_wallclock': return worksClock(M, n);
    case 'sv_hooter': return hooter(M);
    case 'sv_weigh': return weighScale(M);
    case 'sv_heap': return stoneHeap(M, n);
    case 'sv_cradle': return cradle(M, n);
    case 'sv_wallseat': return wallSeat(M);
    default: return nightFurniture(M, item, n);
  }
}
