import * as THREE from 'three';
import { box, cyl, flat, type PropMaterials } from './props';
import { P, card, picture, rnd } from './guildProps';

// What Verandah's country stories turn on: Mizuholm's barn, as a frame with no beam over its door and then finished; the
// beams that went, laid as a veranda's boards; and two lamps on a rail (data/content/mizuholm.ts, lampHouse.ts). Asked for
// by name through furniture() ('vx_…').

const OAK = ['#b98a52', '#a87a46', '#c4955c'], oak = (i: number) => flat(OAK[((i % 3) + 3) % 3]);

/** A beam end to end with words cut in it: dark in the cut, a pale lip under it where the chisel came out. */
function carved(key: string, lines: string[]): THREE.MeshLambertMaterial {
  return picture('vx_beam_' + key, 768, 112, false, (c) => {
    const r = rnd(key.length + lines.length * 5);
    c.fillStyle = '#b48750'; c.fillRect(0, 0, 768, 112);
    for (let i = 0; i < 46; i++) { c.fillStyle = i % 2 ? 'rgba(90,58,28,0.16)' : 'rgba(226,190,136,0.16)'; c.fillRect(r() * 768, Math.floor(r() * 28) * 4, 80 + r() * 300, 3); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const size = lines.length > 1 ? 40 : 52;
    c.font = `bold ${size}px Georgia, serif`;
    lines.forEach((t, i) => {
      const y = lines.length > 1 ? 32 + i * 48 : 58;
      c.fillStyle = '#e0bd86'; c.fillText(t, 385, y + 2, 740);
      c.fillStyle = '#3a2412'; c.fillText(t, 384, y, 740);
    });
  });
}
const WORDS: Record<number, [string, string[]]> = {
  0: ['hand', ['CUBERT HAIN · MASSEN PASK', 'BY THE HAND OF W. ANGOVE']],
  1: ['three', ['CUBERT HAIN · MASSEN PASK', 'WILLIAM ANGOVE']],
  2: ['two', ['CUBERT HAIN · MASSEN PASK']],
};

/** The beam over the barn's door (n: which words, see WORDS). Its length runs along z, its words face +x. */
function lintel(n: number): THREE.Group {
  const g = new THREE.Group(), [key, lines] = WORDS[n] ?? WORDS[0];
  g.add(P(box(0.3, 0.44, 3.1), oak(0)), P(card(3.0, 0.43), carved(key, lines), 0.156, 0, 0, Math.PI / 2));
  return g;
}

const HX = 4.3, HZ = 2.2, EAVE = 3.1, RIDGE = 5;

function frame(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), r = rnd(9);
  // the old floor, burnt black and never grown over, and the footing stones, the back ones still scorched
  g.add(P(box(HX * 2 + 0.5, 0.05, HZ * 2 + 0.5), flat('#332b26'), 0, 0.03, 0));
  for (let i = 0; i < 15; i++) g.add(P(box(0.3 + r() * 0.6, 0.02, 0.2 + r() * 0.5), flat(i % 2 ? '#211c1a' : '#473c34'), (r() - 0.5) * 8, 0.062, (r() - 0.5) * 3.8, r() * 3));
  const stone = (x: number, z: number, w: number, d: number) => g.add(P(box(w, 0.24 + r() * 0.06, d), flat(x < -1.4 ? ['#4a4642', '#3c3936'][Math.floor(r() * 2)] : ['#8a8680', '#98938a', '#7c7872'][Math.floor(r() * 3)]), x, 0.13, z, (r() - 0.5) * 0.06));
  for (let x = -HX; x <= HX + 0.01; x += HX * 2 / 12) { stone(x, -HZ, 0.68, 0.42); stone(x, HZ, 0.68, 0.42); }
  for (let z = -HZ + 0.6; z < HZ - 0.3; z += 0.62) { stone(-HX, z, 0.42, 0.58); if (Math.abs(z) > 1.45) stone(HX, z, 0.42, 0.58); }
  // four bents: posts, a tie across, braces in the corners, and the rafters up to the ridge
  const slope = Math.atan2(RIDGE - EAVE, HZ), raf = Math.hypot(RIDGE - EAVE, HZ) + 0.35;
  for (let i = 0; i < 4; i++) {
    const x = -HX + 0.15 + i * (HX * 2 - 0.3) / 3;
    for (const s of [-1, 1]) {
      g.add(P(box(0.26, EAVE - 0.2, 0.26), oak(i + s), x, 0.2 + (EAVE - 0.2) / 2, s * (HZ - 0.05)));
      g.add(P(box(0.14, 1.1, 0.14), oak(i), x, EAVE - 0.42, s * (HZ - 0.5), 0, s * 0.8));
      g.add(P(box(0.16, raf, 0.16), oak(i + 1), x, (EAVE + RIDGE) / 2 + 0.02, s * HZ / 2, 0, -s * (Math.PI / 2 - slope)));
      if (i < 3) g.add(P(box(0.14, 1.1, 0.14), oak(i + 1), x + 0.48, EAVE - 0.42, s * (HZ - 0.05), 0, 0, -0.8));
      // the pegs, pale and proud of the wood
      for (const y of [EAVE - 0.14, EAVE - 0.3]) g.add(P(cyl(0.03, 0.03, 0.34, 5), flat('#e4cb98'), x, y, s * (HZ - 0.05), 0, Math.PI / 2));
    }
    g.add(P(box(0.22, 0.24, HZ * 2 + 0.1), oak(i + 2), x, EAVE, 0), P(box(0.14, RIDGE - EAVE - 0.3, 0.14), oak(i), x, (EAVE + RIDGE) / 2, 0));
  }
  for (const s of [-1, 1]) g.add(P(box(HX * 2, 0.22, 0.22), oak(s), 0, EAVE + 0.02, s * (HZ - 0.05)));
  g.add(P(box(HX * 2 + 0.3, 0.22, 0.16), oak(1), 0, RIDGE + 0.02, 0));
  // the door posts, each with its slot cut for a beam that isn't there
  for (const s of [-1, 1]) g.add(P(box(0.26, 2.2, 0.24), oak(2), HX - 0.15, 1.2, s * 1.4), P(box(0.1, 0.16, 0.16), flat('#3a2412'), HX - 0.02, 2.24, s * 1.4));
  // what's left of the old barn: two burnt posts nobody has pulled up
  for (const s of [-1, 1]) g.add(P(box(0.3, 0.9 + s * 0.2, 0.3), flat('#1c1917'), -HX + 0.7, 0.5 + s * 0.1, s * (HZ - 0.65), 0.2 * s, 0, 0.05 * s), P(box(0.2, 0.14, 0.2), flat('#2e2926'), -HX + 0.72, 1.0 + s * 0.2, s * (HZ - 0.65), 0.5));
  void M;
  return g;
}

/** The work still going on round it: trestles with a plank across, a stack of boards, a ladder, shavings. */
function work(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), r = rnd(4);
  for (const x of [-0.8, 0.8]) { g.add(P(box(0.12, 0.12, 0.9), M.darkWood, x, 0.74, 0)); for (const s of [-1, 1]) for (const t of [-1, 1]) g.add(P(box(0.08, 0.8, 0.08), M.darkWood, x + t * 0.14, 0.37, s * 0.34, 0, 0, t * 0.3)); }
  g.add(P(box(2.9, 0.1, 0.34), oak(2), 0.1, 0.85, 0.02, 0.04), P(box(0.5, 0.04, 0.1), M.iron, 0.5, 0.92, 0.04, 0.5), P(box(0.16, 0.1, 0.06), M.darkWood, 0.25, 0.94, -0.08, 0.5));
  for (let i = 0; i < 16; i++) g.add(P(box(0.1 + r() * 0.14, 0.02, 0.04), flat(i % 2 ? '#e8d2a4' : '#d8b884'), (r() - 0.5) * 2.4, 0.03, (r() - 0.5) * 1.2, r() * 3));
  return g;
}
function pegs(): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) g.add(P(cyl(0.028, 0.022, 0.26, 6), flat('#e4cb98'), 0, 0.03, (i - 1.5) * 0.1, 0, 0, Math.PI / 2));
  return g;
}
/** One wheel's rut and a pair of boots behind it, from the barn to the miller's step, with flour trodden in. 7 long, along x. */
function ruts(): THREE.Group {
  const g = new THREE.Group(), r = rnd(21);
  for (let i = 0; i < 14; i++) g.add(P(box(0.54, 0.02, 0.12), flat(i % 3 ? '#5a4636' : '#4c3a2c'), -3.5 + i * 0.52, 0.025, Math.sin(i * 0.5) * 0.14, Math.sin(i) * 0.08));
  for (let i = 0; i < 11; i++) for (const s of [-1, 1]) if (i % 4 || s > 0) g.add(P(box(0.3, 0.02, 0.13), flat('#63503e'), -3.3 + i * 0.64 + s * 0.14, 0.02, 0.45 + s * 0.14 + Math.sin(i * 0.5) * 0.14));
  for (let i = 0; i < 22; i++) g.add(P(box(0.05 + r() * 0.08, 0.02, 0.05 + r() * 0.06), flat('#f2ecdc'), (r() - 0.5) * 7, 0.035, (r() - 0.3) * 0.7, r() * 3));
  return g;
}
/** Four oak beams laid flat for boards (n 1: one of them turned over, and what's cut in it). Along x. */
function boards(n: number): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) * 0.4, up = n === 1 && i === 2;
    g.add(P(box(2.8, 0.07, 0.38), flat(['#d2a868', '#c89c5c', '#dab476', '#cda262'][i]), 0, 0.035 + (up ? 0.03 : 0), z, up ? 0.05 : 0));
    if (up) { const c = P(card(2.7, 0.37), carved('hand', WORDS[0][1]), 0, 0.104, z); c.rotation.set(-Math.PI / 2, 0, 0.05); g.add(c); }
  }
  return g;
}

/** What makes it a barn: boards on three sides and the gables, a tiled roof in the hamlet's green, hay, and a lamp. */
function barn(M: PropMaterials): THREE.Group {
  const g = frame(M), r = rnd(31), board = () => flat(['#9a6f40', '#8c6438', '#a67a48', '#94693c'][Math.floor(r() * 4)]);
  const slope = Math.atan2(RIDGE - EAVE, HZ), tile = ['#2f5350', '#294a49', '#386059', '#2b4f52'];
  for (const s of [-1, 1]) for (let x = -HX + 0.12; x < HX; x += 0.3) g.add(P(box(0.285, EAVE - 0.34 + r() * 0.05, 0.07), board(), x, 0.28 + (EAVE - 0.34) / 2, s * (HZ + 0.1)));
  const gable = (x: number, door: boolean) => {
    for (let z = -HZ + 0.1; z < HZ; z += 0.3) {
      const top = EAVE + (1 - Math.abs(z) / HZ) * (RIDGE - EAVE) - 0.05, low = door && Math.abs(z) < 1.5 ? 2.68 : 0.26;
      g.add(P(box(0.07, top - low, 0.285), board(), x, (top + low) / 2, z));
    }
  };
  gable(-HX - 0.06, false); gable(HX + 0.03, true);
  const run = Math.hypot(RIDGE - EAVE, HZ) + 0.75, rows = 8;
  for (const s of [-1, 1]) for (let i = 0; i < rows; i++) {
    const t = (i + 0.5) / rows * run, y = RIDGE + 0.2 - Math.sin(slope) * t, z = s * Math.cos(slope) * t;
    for (let k = 0; k < 6; k++) { const w = (HX * 2 + 0.9) / 6; g.add(P(box(w - 0.02, 0.07, run / rows + 0.1), flat(tile[Math.floor(r() * 4)]), -HX - 0.45 + (k + 0.5) * w, y + r() * 0.015, z, 0, s * (slope + 0.06))); }
  }
  g.add(P(box(HX * 2 + 1, 0.16, 0.34), M.darkWood, 0, RIDGE + 0.27, 0));
  // edging up both gables, and dark corners, as the other houses have
  for (const e of [-1, 1]) for (const s of [-1, 1]) {
    g.add(P(box(0.12, 0.3, run + 0.05), M.darkWood, e * (HX + 0.42), RIDGE + 0.1 - Math.sin(slope) * run / 2, s * Math.cos(slope) * run / 2, 0, s * slope), P(box(0.2, EAVE - 0.2, 0.2), M.darkWood, e * (HX + 0.08), 0.24 + (EAVE - 0.2) / 2, s * (HZ + 0.08)));
    g.add(P(box(0.1, 0.34, run - 0.3), oak(1), e * (HX + 0.06), RIDGE - 0.12 - Math.sin(slope) * run / 2, s * Math.cos(slope) * run / 2, 0, s * slope));
  }
  const hay = ['#d8b45a', '#c9a24a', '#e2c26c'];
  for (let i = 0; i < 26; i++) { const h = 0.3 + r() * 0.3, x = -HX + 0.7 + r() * 3, z = (r() - 0.5) * 3.4; g.add(P(box(0.7 + r() * 0.5, h, 0.6 + r() * 0.5), flat(hay[i % 3]), x, h / 2 + 0.05 + r() * (x < -2.2 ? 1.1 : 0.3), z, r() * 3, (r() - 0.5) * 0.2)); }
  const glow = new THREE.MeshLambertMaterial({ color: '#ffd078', emissive: new THREE.Color('#ffa830'), emissiveIntensity: 1.2 });
  g.add(P(box(0.03, 0.5, 0.03), M.iron, 1.2, EAVE - 0.35, 0), P(box(0.24, 0.28, 0.24), glow, 1.2, EAVE - 0.72, 0), P(box(0.3, 0.05, 0.3), M.iron, 1.2, EAVE - 0.56, 0), P(box(0.3, 0.05, 0.3), M.iron, 1.2, EAVE - 0.88, 0));
  return g;
}

/** A sheep the length of a thumb, whittled from a clothes peg: its legs are the peg's two prongs. */
function sheep(x: number, y: number, z: number, ry: number): THREE.Group {
  const g = new THREE.Group(), w = flat('#e0c08a'), d = flat('#8a6a42');
  g.add(P(box(0.15, 0.08, 0.08), w, 0, 0.11, 0), P(box(0.05, 0.06, 0.055), w, 0.09, 0.14, 0), P(box(0.02, 0.02, 0.07), d, 0.085, 0.165, 0));
  for (const s of [-1, 1]) g.add(P(box(0.03, 0.08, 0.07), w, s * 0.05, 0.04, 0));
  g.position.set(x, y, z); g.rotation.y = ry;
  return g;
}
/** Lamps 112 and 113 on their shelf on the rail (n 1: a hundred and twelve is out). They face +z. */
function lamps(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), brass = flat('#c8a04a');
  g.add(P(box(1.7, 0.05, 0.36), M.darkWood, 0, 0.025, 0));
  for (const [i, x] of [-0.45, 0.45].entries()) {
    const lit = !(n === 1 && i === 0);
    const glass = lit ? new THREE.MeshLambertMaterial({ color: '#ffdc90', emissive: new THREE.Color('#ffb040'), emissiveIntensity: 1.5 }) : flat('#4a4a48');
    g.add(P(box(0.24, 0.3, 0.24), glass, x, 0.24, -0.03), P(box(0.3, 0.05, 0.3), brass, x, 0.07, -0.03), P(box(0.3, 0.05, 0.3), brass, x, 0.41, -0.03), P(box(0.16, 0.06, 0.16), brass, x, 0.46, -0.03));
    for (const s of [-1, 1]) for (const t of [-1, 1]) g.add(P(box(0.03, 0.32, 0.03), brass, x + s * 0.125, 0.24, -0.03 + t * 0.125));
    for (const s of [-1, 1]) g.add(P(box(0.02, 0.16, 0.02), M.iron, x + s * 0.06, 0.55, -0.03, 0, 0, s * 0.3));
    const num = String(112 + i);
    g.add(P(card(0.22, 0.12), picture('vx_no_' + num, 64, 36, false, (c) => { c.fillStyle = '#d8b25a'; c.fillRect(0, 0, 64, 36); c.fillStyle = '#3a2812'; c.font = 'bold 28px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(num, 32, 20); }), x, -0.02, 0.186));
    g.add(sheep(x + 0.26, 0.05, 0.08, i ? 2.6 : 0.4));
  }
  return g;
}

export function verandahFurniture(M: PropMaterials, item: string, n: number): THREE.Group | null {
  switch (item) {
    case 'vx_frame': return frame(M);
    case 'vx_barn': return barn(M);
    case 'vx_lintel': return lintel(n);
    case 'vx_work': return work(M);
    case 'vx_pegs': return pegs();
    case 'vx_ruts': return ruts();
    case 'vx_boards': return boards(n);
    case 'vx_lamps': return lamps(M, n);
    default: return null;
  }
}
