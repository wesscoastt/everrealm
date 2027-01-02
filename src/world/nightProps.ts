import * as THREE from 'three';
import { P, card, picture, rnd } from './guildProps';
import { box, cyl, flat, type PropMaterials } from './props';
import { pennyFurniture } from './pennyProps';
import { chronicleStand } from './chronicleProp';

// Furniture for Northgate's outwork and Reedwater's school punt (data/content/nightShift.ts; where it stands is data/morrowPeople.ts).

const PI = Math.PI;
const serif = (px: number, style = '') => `${style} ${px}px Georgia, serif`;
const GREYS = ['#a9afb0', '#9ca3a4', '#b6babb', '#92999b'], OLD = ['#6f7470', '#7b7f79', '#666c68'];

/** One dressed stone, a shade proud of its own edges, and sometimes the mason's mark on both faces: three lines, like a bird's foot. */
function stone(g: THREE.Group, x: number, y: number, z: number, w: number, h: number, d: number, c: THREE.Material, mark = false, rz = 0, ry = 0): void {
  g.add(P(box(w - 0.012, h - 0.012, d), c, x, y, z, ry, 0, rz));
  if (!mark) return;
  const cut = flat('#5c6466');
  for (const s of [-1, 1]) for (const [a, dx] of [[0, 0], [0.6, 0.032], [-0.6, -0.032]] as const) g.add(P(box(0.014, 0.1, 0.006), cut, x + w * 0.22 + dx, y + 0.008, z + s * (d / 2 + 0.002), 0, 0, a * s * s));
}

/** The new wall, fourteen strides of it, running along x and the same both sides. n 0: one stone short, in the middle of the top course. 1: finished. 2: the next length, half up. */
function newWall(n: number): THREE.Group {
  const g = new THREE.Group(), r = rnd(n === 2 ? 91 : 41), mats = GREYS.map((c) => flat(c)), frost = flat('#eef4f6'), L = n === 2 ? 7.6 : 14, H = 0.38, D = 0.86, GAP = 0.66;
  for (let c = 0; c < 6; c++) {
    const y = H / 2 + c * H, x0 = -L / 2 + (n === 2 ? 0 : 0), x1 = n === 2 ? L / 2 - c * 1.15 - r() * 0.3 : L / 2 - (c > 0 ? 0.02 * c : 0);
    const runs: [number, number][] = n !== 2 && c === 5 ? [[x0, -GAP / 2], [GAP / 2, x1]] : [[x0, x1]];
    for (const [a, b] of runs) {
      let x = a, i = c % 2; while (x < b - 0.02) { let w = (i++ % 2 ? 0.62 : 0.94) + (r() - 0.5) * 0.16; if (b - x - w < 0.42) w = b - x; stone(g, x + w / 2, y, 0, w, H, D + (r() - 0.5) * 0.03, mats[Math.floor(r() * 4)], r() < 0.4); if (c === 5 && r() < 0.8) g.add(P(box(w * (0.6 + r() * 0.35), 0.035, D * 0.86), frost, x + w / 2, 2.295, 0)); x += w; }
    }
    if (n === 1 && c === 5) stone(g, 0, y, 0, GAP, H, D, flat('#c2c8c8'), true);
  }
  // Frost along its foot, and, where it isn't done, what he's working with: a string between two pegs, and a mallet
  for (let i = 0; i < 16; i++) g.add(P(box(0.3 + r() * 0.5, 0.05, 0.16), frost, -L / 2 + r() * L, 0.02, (i % 2 ? 1 : -1) * (D / 2 + 0.06), r()));
  if (n === 2) { for (const x of [-L / 2, L / 2 + 1]) g.add(P(cyl(0.02, 0.02, 0.6, 6), flat('#a88a5a'), x, 0.3, -0.7)); g.add(P(cyl(0.005, 0.005, L + 1, 4), flat('#e8e0cc'), 0.5, 0.5, -0.7, 0, 0, PI / 2)); }
  return g;
}

/** What they'd built before they stopped: three hundred winters on it. Its east end's the high one. */
function oldWall(): THREE.Group {
  const g = new THREE.Group(), r = rnd(13), mats = OLD.map((c) => flat(c)), moss = flat('#5f7344'), moss2 = flat('#74864e');
  for (let c = 0; c < 6; c++) {
    let x = -3.3 + c * 0.95 + r() * 0.3; while (x < 3.35) { const w = Math.min(0.5 + r() * 0.5, 3.4 - x); g.add(P(box(w - 0.03, 0.35, 0.84 + r() * 0.1), mats[Math.floor(r() * 3)], x + w / 2, 0.18 + c * 0.38, (r() - 0.5) * 0.05, (r() - 0.5) * 0.05, 0, (r() - 0.5) * 0.04)); if (r() < 0.5) g.add(P(box(w * 0.7, 0.05, 0.7), r() < 0.5 ? moss : moss2, x + w / 2, 0.375 + c * 0.38, 0, r() * 0.3)); x += w; }
  }
  for (let i = 0; i < 9; i++) g.add(P(box(0.35 + r() * 0.25, 0.28, 0.35), mats[i % 3], -4.4 + r() * 2.6, 0.1, (r() - 0.5) * 2.2, r() * 3, r() * 0.5, r() * 0.4));
  return g;
}

/** Hobart's own: low, and not straight, and there's a shovel stuck in at the end where he stopped for his dinner. */
function hobartsWall(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), r = rnd(5), mats = GREYS.map((c) => flat(c));
  for (let c = 0; c < 2; c++) { let x = -1.9; while (x < (c ? 0.6 : 1.9)) { const w = 0.4 + r() * 0.45; g.add(P(box(w, 0.3 + r() * 0.1, 0.5), mats[Math.floor(r() * 4)], x + w / 2, 0.16 + c * 0.35, Math.sin(x * 1.4) * 0.16 + (r() - 0.5) * 0.1, (r() - 0.5) * 0.3, (r() - 0.5) * 0.1, (r() - 0.5) * 0.16)); x += w + 0.04 + r() * 0.05; } }
  g.add(P(cyl(0.02, 0.022, 1.05, 7), M.wood, 2.25, 0.62, 0.1, 0, 0, -0.16), P(box(0.2, 0.3, 0.025), flat('#59626a'), 2.17, 0.1, 0.1, 0, 0, -0.16), P(box(0.16, 0.03, 0.03), M.darkWood, 2.335, 1.14, 0.1));
  return g;
}

/** A handcart. n 0: a coat over something in it. 1: only the coat, folded. */
function handcart(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), iron = flat('#3a4248'), coat = flat('#5a6a7e'), lining = flat('#c8b48a');
  g.add(P(box(1.3, 0.05, 0.8), M.wood, 0, 0.56, 0)); for (const s of [-1, 1]) g.add(P(box(1.3, 0.24, 0.04), M.wood, 0, 0.69, s * 0.4), P(box(0.04, 0.24, 0.8), M.wood, s * 0.64, 0.69, 0), P(box(0.9, 0.05, 0.05), M.darkWood, 1.02, 0.6, s * 0.3, 0, 0, 0.12), P(box(0.06, 0.56, 0.06), M.darkWood, 0.5, 0.28, s * 0.3));
  for (const s of [-1, 1]) { g.add(P(new THREE.TorusGeometry(0.4, 0.035, 8, 22), iron, -0.25, 0.42, s * 0.48), P(cyl(0.07, 0.07, 0.1, 10), M.darkWood, -0.25, 0.42, s * 0.48, 0, PI / 2)); for (let i = 0; i < 4; i++) g.add(P(box(0.76, 0.04, 0.03), M.wood, -0.25, 0.42, s * 0.48, 0, 0, i * PI / 4)); }
  g.add(P(cyl(0.03, 0.03, 1, 8), iron, -0.25, 0.42, 0, 0, PI / 2), P(cyl(0.02, 0.02, 0.62, 6), M.darkWood, 1.44, 0.655, 0, 0, PI / 2));
  if (!n) g.add(P(box(0.72, 0.36, 0.5), coat, -0.12, 0.76, 0), P(box(0.5, 0.1, 0.62), coat, -0.1, 0.63, 0.02, 0.1), P(box(0.2, 0.04, 0.5), lining, 0.2, 0.945, 0.01, 0.1), P(box(0.12, 0.3, 0.15), coat, -0.3, 0.72, 0.3, 0.3, 0.3), P(box(0.12, 0.11, 0.3), flat(GREYS[0]), 0.28, 0.66, 0.1));
  else g.add(P(box(0.46, 0.1, 0.4), coat, -0.2, 0.63, 0, 0.2), P(box(0.4, 0.03, 0.2), lining, -0.2, 0.69, 0.06, 0.2));
  // Tools, all new, and a flask
  g.add(P(box(0.3, 0.07, 0.1), iron, 0.42, 0.62, -0.25, 0.4), P(cyl(0.015, 0.015, 0.3, 6), flat('#e0c088'), 0.42, 0.66, -0.25, 0.4, 0, PI / 2), P(cyl(0.05, 0.05, 0.2, 10), flat('#b06a3a'), 0.5, 0.68, 0.24), P(card(0.07, 0.1), picture('ns_tag', 70, 100, false, (c) => { c.fillStyle = '#f4ecd6'; c.fillRect(0, 0, 70, 100); c.fillStyle = '#7a2a22'; c.font = serif(26, 'bold'); c.textAlign = 'center'; c.fillText('4 m', 35, 60); }), 0.33, 0.665, -0.2, 0.3, -1.1));
  return g;
}

/** Stones waiting, sorted along the grass by length: he's been through them. */
function sorted(): THREE.Group {
  const g = new THREE.Group(), r = rnd(3); for (let i = 0; i < 6; i++) stone(g, -1.15 + i * 0.46, 0.17, 0, 0.36, 0.34, 1.2 - i * 0.07, flat(GREYS[i % 4]), false, 0, (r() - 0.5) * 0.05);
  return g;
}

/** Where he's lying: the turf laid back, and a small square stone with only his mark on. */
function grave(): THREE.Group {
  const g = new THREE.Group(), turf = flat('#6d8450'), frost = flat('#e8f0ee'), cut = flat('#4c5456');
  g.add(P(box(2.0, 0.14, 0.72), turf, 0, 0.05, 0), P(box(1.7, 0.1, 0.5), flat('#7a9158'), 0, 0.13, 0), P(box(0.7, 0.03, 0.3), frost, -0.3, 0.19, 0.05, 0.2), P(box(0.16, 0.56, 0.46), flat('#bcc2c2'), 1.16, 0.26, 0));
  for (const [a, d] of [[0, 0], [0.6, 0.06], [-0.6, -0.06]] as const) g.add(P(box(0.008, 0.2, 0.026), cut, 1.245, 0.34, d, 0, -a));
  return g;
}

/** A flat-bottomed punt, square at both ends, as long as `L`. It lies along z. */
function punt(M: PropMaterials, L: number, W: number, hull: THREE.Material, trim: THREE.Material): THREE.Group {
  const g = new THREE.Group(), h = L / 2;
  g.add(P(box(W, 0.06, L - 0.9), M.wood, 0, 0.07, 0)); for (const s of [-1, 1]) g.add(P(box(0.05, 0.42, L - 0.8), hull, s * (W / 2 + 0.03), 0.26, 0, 0, 0, -s * 0.12), P(box(0.1, 0.04, L - 0.5), trim, s * (W / 2 + 0.06), 0.48, 0), P(box(W + 0.06, 0.05, 0.86), hull, 0, 0.25, s * (h - 0.33), 0, -s * 0.5), P(box(W + 0.2, 0.05, 0.34), trim, 0, 0.475, s * (h - 0.06)));
  for (let i = 0; i < Math.floor(L / 0.7); i++) g.add(P(box(W - 0.04, 0.035, 0.07), M.darkWood, 0, 0.115, -h + 0.75 + i * 0.68));
  return g;
}

/** The school punt. It goes along +z; its left's +x. n 1: somebody's sat up at the front. */
function schoolPunt(M: PropMaterials): THREE.Group {
  const blue = flat('#4f7f92'), cream = flat('#efe2bc'), g = punt(M, 4.9, 1.24, blue, cream), r = rnd(6), bare = flat('#b89460'), dark = flat('#5a4630');
  for (const z of [-0.5, 0.35, 1.2]) g.add(P(box(1.24, 0.05, 0.32), M.wood, 0, 0.6, z), P(box(0.05, 0.46, 0.26), M.darkWood, -0.45, 0.35, z), P(box(0.05, 0.46, 0.26), M.darkWood, 0.45, 0.35, z));
  // Two winters of the same post, all in the one place
  for (let i = 0; i < 26; i++) { const z = 1.35 + (r() - 0.5) * (r() < 0.7 ? 0.5 : 1.3); g.add(P(box(0.02 + r() * 0.03, 0.05 + r() * 0.13, 0.03 + r() * 0.12), i % 3 ? bare : dark, 0.7 + r() * 0.015, 0.2 + r() * 0.24, z, (r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.9)); }
  g.add(P(box(0.14, 0.05, 0.5), bare, 0.7, 0.485, 1.36, 0.14, 0.12), P(box(0.05, 0.03, 0.34), dark, 0.77, 0.47, 1.3, -0.2));
  g.add(P(card(1.5, 0.2), picture('ns_punt', 600, 80, true, (c) => { c.clearRect(0, 0, 600, 80); c.fillStyle = '#f4ead0'; c.font = serif(46, 'bold'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FINGERS IN, PLEASE', 300, 42); }), 0.685, 0.27, -0.55, PI / 2));
  // What nine children leave behind: a cap, a slate, half an apple; and the tin they bail with
  g.add(P(cyl(0.11, 0.12, 0.06, 12), flat('#a8442e'), -0.3, 0.66, 0.35), P(box(0.07, 0.012, 0.12), flat('#a8442e'), -0.3, 0.635, 0.49), P(box(0.24, 0.02, 0.18), flat('#3a3f44'), 0.2, 0.64, -0.5, 0.3), P(new THREE.SphereGeometry(0.035, 8, 6), flat('#c8503a'), 0.1, 0.16, 0.75), P(cyl(0.09, 0.07, 0.15, 12), flat('#9aa4a8'), -0.35, 0.18, -0.95));
  return g;
}
const duelPunt = (M: PropMaterials, n: number) => { const g = punt(M, 3.5, 1.0, flat(n ? '#8a5a3c' : '#5e7a58'), M.darkWood), flag = flat(n ? '#c8642e' : '#3a6a8a'); g.add(P(cyl(0.015, 0.015, 0.9, 6), M.wood, 0, 0.9, -1.55), P(box(0.34, 0.22, 0.015), flag, 0.18, 1.2, -1.55, 0.2)); return g; };

/** Enoch's string: posts along the bank, a cord at the height of a hand, and something different tied on at each. n 0: what there was. 1: twice as much. */
function handString(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), tin = flat('#c4cacc'), cork = flat('#c89a62'), brass = flat('#d8a848'), red = flat('#b8442e'), N = n ? 9 : 5, S = n ? 1.45 : 2.5, X0 = -((N - 1) * S) / 2;
  for (let i = 0; i < N; i++) { g.add(P(cyl(0.035, 0.045, 1.25, 7), M.darkWood, X0 + i * S, 0.5, 0), P(new THREE.TorusGeometry(0.045, 0.014, 5, 10), M.rope, X0 + i * S, 1.0, 0, 0, PI / 2)); if (i) { const a = Math.atan2(0.07, S / 2); for (const s of [-1, 1]) g.add(P(cyl(0.01, 0.01, Math.hypot(S / 2, 0.07), 5), M.rope, X0 + (i - 0.5) * S + s * S / 4, 0.965, 0, 0, 0, PI / 2 + s * a)); } }
  for (let i = 0; i < N - 1; i++) {
    const x = X0 + (i + 0.5) * S, y = 0.92; g.add(P(cyl(0.005, 0.005, 0.1, 4), M.rope, x, y - 0.03, 0));
    switch (i % 8) {
      case 0: g.add(P(box(0.016, 0.13, 0.008), tin, x, y - 0.13, 0), P(new THREE.SphereGeometry(0.03, 8, 6), tin, x, y - 0.215, 0)); break;
      case 1: g.add(P(cyl(0.035, 0.03, 0.075, 10), cork, x, y - 0.11, 0)); break;
      case 2: g.add(P(cyl(0.022, 0.055, 0.08, 10), brass, x, y - 0.12, 0), P(new THREE.SphereGeometry(0.014, 6, 5), flat('#6a5428'), x, y - 0.165, 0)); break;
      case 3: g.add(P(cyl(0.02, 0.027, 0.05, 10), tin, x, y - 0.1, 0)); break;
      case 4: g.add(P(box(0.014, 0.12, 0.008), tin, x, y - 0.12, 0), P(box(0.045, 0.07, 0.008), tin, x, y - 0.2, 0)); break;
      case 5: g.add(P(cyl(0.035, 0.035, 0.01, 14), red, x, y - 0.11, 0, 0, PI / 2)); break;
      case 6: g.add(P(new THREE.TorusGeometry(0.03, 0.009, 6, 12), brass, x, y - 0.1, 0), P(box(0.012, 0.09, 0.008), brass, x, y - 0.17, 0), P(box(0.035, 0.012, 0.008), brass, x + 0.015, y - 0.2, 0)); break;
      default: g.add(P(box(0.07, 0.05, 0.14), M.wood, x, y - 0.13, 0, 0.3), P(box(0.07, 0.03, 0.05), M.wood, x, y - 0.1, -0.05, 0.3));
    }
  }
  return g;
}

/** A mooring post. n 0: the one he talks to. 1: the one at the corner of the creek, with the school punt's paint on and a bit of sacking round it. */
function mooring(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(); g.add(P(cyl(0.11, 0.13, 1.7, 9), M.darkWood, 0, 0.5, 0), P(cyl(0.125, 0.125, 0.05, 9), flat('#6a5a44'), 0, 1.36, 0));
  if (!n) { for (let i = 0; i < 3; i++) g.add(P(new THREE.TorusGeometry(0.14, 0.02, 6, 14), M.rope, 0, 0.72 + i * 0.045, 0, 0, PI / 2)); return g; }
  g.add(P(cyl(0.19, 0.2, 0.42, 9), flat('#b09a6c'), 0, 0.35, 0), P(new THREE.TorusGeometry(0.195, 0.014, 5, 14), M.rope, 0, 0.5, 0, 0, PI / 2), P(new THREE.TorusGeometry(0.2, 0.014, 5, 14), M.rope, 0, 0.22, 0, 0, PI / 2));
  const r = rnd(4); for (let i = 0; i < 12; i++) g.add(P(box(0.03, 0.05 + r() * 0.1, 0.08), flat(i % 4 ? '#4f7f92' : '#efe2bc'), Math.sin(i * 0.5 - 3) * 0.13, 0.62 + r() * 0.3, Math.cos(i * 0.5 - 3) * 0.13, i * 0.5 - 3 + PI / 2));
  return g;
}

export function nightFurniture(M: PropMaterials, item: string, n: number): THREE.Group | null {
  switch (item) {
    case 'sv_chronicle': return chronicleStand(M);
    case 'sv_newwall': return newWall(n);
    case 'sv_oldwall': return oldWall();
    case 'sv_hobwall': return hobartsWall(M);
    case 'sv_handcart': return handcart(M, n);
    case 'sv_sorted': return sorted();
    case 'sv_gellgrave': return grave();
    case 'sv_schoolpunt': return schoolPunt(M);
    case 'sv_duelpunt': return duelPunt(M, n);
    case 'sv_handstring': return handString(M, n);
    case 'sv_mooring': return mooring(M, n);
    case 'sv_steps': { const g = new THREE.Group(); for (const [x, y] of [[0.22, 1.42], [-0.24, 0.77]] as const) { g.add(P(box(0.46, 0.06, 1.2), M.wood, x, y, 0)); for (const s of [-1, 1]) g.add(P(box(0.08, y + 1, 0.08), M.darkWood, x, (y - 1) / 2, s * 0.52)); } return g; } // (down the bank to the school punt: two treads)
    default: return pennyFurniture(M, item, n);
  }
}
