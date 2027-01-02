import * as THREE from 'three';
import { GRAVE_ROWS, graveX, YARD_WALL } from '../data/serraPeople';
import { P, card, picture, rnd } from './guildProps';
import { box, cyl, flat, type PropMaterials } from './props';
import { saltFurniture } from './saltProps';
import { ropeCot, wedPlank, wedScale, wedWheel } from './weddingProps';
import { exProp } from './expeditionProps';

// What Stair's list and the Landing's second of May turn on (data/content/serraPeople.ts): the graves by the chapel, the
// list on its board, eleven pairs of shoes, two lines of chalk, seven ropes, and a young man in his best coat. And, for
// data/content/serraOuter.ts, a wall with two ends, a supper, and a scale. Asked for by name through furniture() ('sv_…').

const WOOD = ['#8a6238', '#7a5630', '#96703f'];
const wood = (i: number) => flat(WOOD[((i % 3) + 3) % 3]);

/** The forty-four, as Gerrit has them. The first is his wife's. */
const NAMES = ['Trijntje Daal', 'Wout Kok', 'Aagje Visser', 'Dirk Visser', 'Little Dirk', 'Neeltje Bron', 'Hanne Bron', 'Cobus Vos', 'Saar Vos', 'Old Saar', 'Teun Mol', 'Jaap Mol', 'Lotte Mol', 'Grada Pons', 'Rem Pons', 'Evert Duin', 'Maaike Duin',
  'The Duin baby', 'Floor Haring', 'Bart Haring', 'Roos Haring', 'Sies Kuiper', 'Anna Kuiper', 'Tijs Post', 'Wil Post', 'Machteld Ram', 'Gijs Ram', 'Lena Stam', 'Koos Stam', 'Nel Stam', 'Barend Wit', 'Fenna Wit', 'Harm Zeeman', 'Joke Zeeman',
  'Mees Zeeman', 'Pleun Tol', 'Arie Tol', 'Dina Krab', 'Frits Krab', 'Jet Krab', 'Mr Ooms', 'Mrs Ooms', 'The lodger', 'The packet’s boy'];

const serif = (px: number, style = '') => `${style} ${px}px Georgia, serif`;

/** The board. n 0: STILL TO FIND, on paper. 1: painted, all forty-four. 2: painted, with a space where the first would go. */
function board(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group();
  for (const x of [-1.05, 1.05]) g.add(P(box(0.14, 2.5, 0.14), M.darkWood, x, 1.25, 0));
  g.add(P(box(2.24, 1.66, 0.08), wood(1), 0, 1.5, 0), P(box(2.5, 0.09, 0.44), M.darkWood, 0, 2.5, 0.06, 0, 0.18), P(box(2.3, 0.07, 0.14), M.darkWood, 0, 0.64, 0.02));
  const pic = picture('sv_list_' + n, 1024, 752, false, (c) => {
    const paper = n === 0, r = rnd(5 + n);
    c.fillStyle = paper ? '#7a5630' : '#1f2a33'; c.fillRect(0, 0, 1024, 752);
    if (paper) { c.fillStyle = '#e9dfc4'; c.fillRect(34, 22, 956, 708); c.fillStyle = '#b8402e'; for (const [x, y] of [[50, 38], [974, 38], [50, 714], [974, 714]]) { c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); } }
    for (let i = 0; i < 60; i++) { c.fillStyle = paper ? 'rgba(130,100,50,0.05)' : 'rgba(255,255,255,0.025)'; c.fillRect(34 + r() * 900, 22 + r() * 690, 20 + r() * 120, 3 + r() * 8); }
    const ink = paper ? '#33281e' : '#f0e6cc';
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = serif(50, 'bold'); c.fillText(paper ? 'STILL TO FIND' : 'STAIR', 512, 68);
    c.fillRect(312, 104, 400, 3);
    c.textAlign = 'left'; c.font = serif(28, paper ? 'italic' : '');
    NAMES.forEach((t, i) => { if (n === 2 && i === 0) return; c.fillText(t, 76 + Math.floor(i / 15) * 310, 146 + (i % 15) * 38, 290); });
  });
  g.add(P(card(2.14, 1.57), pic, 0, 1.5, 0.046));
  return g;
}

/** The graves: three rows of four, mounds and boards, the chalk wall, and a pencil along the top of one board. */
function graves(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), r = rnd(44), W = YARD_WALL;
  const long = W.z1 - W.z0, chalk = ['#e2dccb', '#d5cdb8', '#c9c0aa', '#eae5d6'];
  for (let y = 0; y < 3; y++) for (let z = 0, k = 0; z < long - 0.01; k++) {
    const d = Math.min(k === 0 && y % 2 ? 0.4 : 0.8, long - z);
    g.add(P(box(0.42 - y * 0.02 + r() * 0.05, 0.28, d - 0.02), flat(chalk[Math.floor(r() * 4)]), 0, 0.14 + y * 0.28, z + d / 2 - long / 2)); z += d;
  }
  g.add(P(box(0.56, 0.1, long + 0.1), flat('#bdb49e'), 0, 0.89, 0));
  GRAVE_ROWS.forEach((gz, row) => {
    for (let n = 0; n < 4; n++) {
      const x = graveX(n) - W.x, z = gz - (W.z0 + W.z1) / 2, hers = row === 1 && n === 2, turn = (r() - 0.5) * 0.06;
      // the turned earth, already greening at the edges
      for (let i = 0; i < 3; i++) g.add(P(box(0.74 - i * 0.18, 0.08, 1.62 - i * 0.2), flat(['#54402c', '#5f4630', '#6b5038'][i]), x + (r() - 0.5) * 0.03, 0.04 + i * 0.075, z + 0.96, (r() - 0.5) * 0.05));
      for (let i = 0; i < 9; i++) g.add(P(box(0.09 + r() * 0.07, 0.05, 0.09 + r() * 0.07), flat(['#7a5d42', '#4c3926', '#a79a80'][i % 3]), x + (r() - 0.5) * 0.4, 0.2 + r() * 0.03, z + 0.4 + r() * 1.1, r() * 3));
      for (let i = 0; i < 7; i++) g.add(P(box(0.14, 0.05 + r() * 0.06, 0.14), flat(i % 2 ? '#5f8a3c' : '#6f9a48'), x + (i % 2 ? 0.37 : -0.37), 0.04, z + 0.25 + r() * 1.4, r()));
      const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.set((r() - 0.5) * 0.06, turn, 0);
      b.add(P(box(0.56, 0.72, 0.07), wood(n + row), 0, 0.42, 0), P(box(0.4, 0.14, 0.07), wood(n + row), 0, 0.84, 0));
      const name = hers ? 'TRIJNTJE|DAAL' : ['BOUKE|RAM', 'IDA|HARING', 'JORIS|MOL', 'WIES|TOL', 'GREET|STAM', 'PAUWEL|KRAB', '', 'TOON|BRON', 'LIES|DUIN', 'HEIN|POST', 'AGNIET|WIT', 'NOL|VOS'][row * 4 + n];
      b.add(P(card(0.52, 0.42), picture('sv_gr_' + name, 208, 168, true, (c) => { c.clearRect(0, 0, 208, 168); c.fillStyle = '#2a1c10'; c.textAlign = 'center'; c.font = serif(36, 'bold'); name.split('|').forEach((t, i) => c.fillText(t, 104, 66 + i * 46, 196)); }), 0, 0.54, 0.042));
      if (hers) b.add(P(cyl(0.018, 0.018, 0.24, 6), flat('#d8a93a'), 0.02, 0.93, 0, 0, 0, Math.PI / 2), P(cyl(0.018, 0.003, 0.05, 6), flat('#3a332c'), 0.165, 0.93, 0, 0, 0, Math.PI / 2));
      else if ((n + row) % 3 === 0) for (let i = 0; i < 3; i++) g.add(P(box(0.03, 0.16, 0.03), flat('#5a7a3a'), x - 0.1 + i * 0.1, 0.16, z + 0.2), P(box(0.08, 0.08, 0.08), flat(['#e8e0d0', '#d9a0b4', '#e8c860'][i]), x - 0.1 + i * 0.1, 0.27, z + 0.2, i));
      g.add(b);
    }
  });
  return g;
}

/** Eleven pairs, in a line along z, toes to the wall (-x). The small ones are at the front, by the door (+z). */
function shoes(): THREE.Group {
  const g = new THREE.Group(), r = rnd(11);
  const coats = ['#4a3222', '#2e2620', '#6a4a2e', '#3a2c40', '#7a3a2a', '#2c3a44', '#5a4a34', '#3a2a20', '#b0683a', '#8a2f34', '#3f6a8a'];
  for (let i = 0; i < 11; i++) {
    const big = i < 7 ? 1 : 1 - (i - 6) * 0.11, z = -1.55 + i * 0.3, m = flat(coats[i]), boot = i % 4 === 0;
    for (const s of [-1, 1]) {
      const a = (r() - 0.5) * 0.14, zz = z + s * 0.062 * big;
      g.add(P(box(0.27 * big, 0.03, 0.1 * big), flat('#1a1512'), 0, 0.015, zz, a), P(box(0.25 * big, 0.065 * big, 0.092 * big), m, -0.005, 0.06 * big, zz, a));
      g.add(P(box(0.11 * big, (boot ? 0.2 : 0.07) * big, 0.092 * big), m, 0.07 * big, (boot ? 0.17 : 0.11) * big, zz, a));
      if (i === 9) g.add(P(box(0.05, 0.02, 0.1), flat('#d8c060'), -0.03, 0.08, zz, a)); // somebody’s best, with a buckle
    }
  }
  return g;
}

/** The chalk, on the smokehouse's wall by its door: two people's writing. It faces -z. */
function chalk(): THREE.Group {
  const g = new THREE.Group();
  g.add(P(card(0.86, 0.7), picture('sv_chalk', 344, 280, true, (c) => {
    c.clearRect(0, 0, 344, 280); c.textAlign = 'center'; c.textBaseline = 'middle';
    const write = (t: string, x: number, y: number, font: string, tilt: number) => { c.save(); c.translate(x, y); c.rotate(tilt); c.font = font; for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(240,236,224,${0.42 + i * 0.1})`; c.fillText(t, (i % 2) * 2 - 1, (i >> 1) * 2 - 1, 320); } c.restore(); };
    write('FULL', 168, 78, 'bold 108px Arial, sans-serif', -0.05);
    write('come in anyway', 176, 196, 'italic 46px Georgia, serif', 0.05);
  }), 0, 0, 0, Math.PI));
  return g;
}

/** Seven ropes on the head of the jetty, each round its own post: six cut short, and the seventh cut halfway, still tied. */
function ropes(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), hemp = flat('#c4a468'), pale = flat('#e8d6a4'), r = rnd(7);
  for (let i = 0; i < 7; i++) {
    const s = i % 2 ? 1 : -1, z = -1.5 + i * 0.72, x = s * 1.3, last = i === 6;
    g.add(P(box(0.2, 0.62, 0.2), M.darkWood, x, 0.31, z), P(box(0.24, 0.06, 0.24), M.wood, x, 0.64, z));
    for (let k = 0; k < 3; k++) g.add(P(cyl(0.155, 0.155, 0.05, 8), hemp, x, 0.3 + k * 0.055, z));
    // the tail, inboard along the boards, and the clean pale end where the knife went through
    const len = 0.34 + r() * 0.3, a = (r() - 0.5) * 0.7;
    g.add(P(box(0.05, 0.3, 0.05), hemp, x - s * 0.15, 0.17, z), P(box(len, 0.05, 0.05), hemp, x - s * (0.15 + len / 2), 0.03, z + Math.sin(a) * len * 0.3, a * s), P(box(0.03, 0.056, 0.056), pale, x - s * (0.15 + len), 0.03, z + Math.sin(a) * len * 0.6, a * s));
    if (last) { // still fast to what's left of the boat’s ring, and half through
      g.add(P(box(0.055, 0.055, 0.9), hemp, x, 0.42, z + 0.5), P(box(0.03, 0.06, 0.07), pale, x + 0.02, 0.44, z + 0.5), P(box(0.3, 0.1, 0.16), wood(0), x, 0.4, z + 1.02, 0.2), P(cyl(0.07, 0.07, 0.03, 8), M.iron, x, 0.42, z + 0.94, 0, Math.PI / 2));
    }
  }
  return g;
}

/** Joop Terwiel, on two trestles in his best coat, a sheet to his chest and his hat over his face. His head is at -x.
 *  n 0: the third button's on with red thread. 1: with blue. */
function man(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), sheet = flat('#e6e0d2'), fold = flat('#cfc8b8'), coat = flat('#3c3330'), blue = flat('#35599c'), skin = flat('#d2a388');
  for (const x of [-0.72, 0.72]) { g.add(P(box(0.09, 0.07, 0.66), M.wood, x, 0.53, 0)); for (const s of [-1, 1]) g.add(P(box(0.07, 0.56, 0.07), M.darkWood, x, 0.27, s * 0.26, 0, s * 0.18)); }
  for (const z of [-0.24, 0, 0.24]) g.add(P(box(2.06, 0.05, 0.22), wood(Math.round(z * 10)), 0, 0.59, z));
  const Y = 0.615;
  g.add(P(box(0.34, 0.1, 0.44), flat('#d8d0bc'), -0.82, Y + 0.05, 0)); // a folded sack for his head
  g.add(P(box(0.27, 0.2, 0.25), skin, -0.78, Y + 0.17, 0), P(box(0.12, 0.2, 0.28), flat('#6a4426'), -0.9, Y + 0.16, 0));
  g.add(P(cyl(0.2, 0.2, 0.025, 12), flat('#2c2624'), -0.75, Y + 0.3, 0), P(cyl(0.125, 0.14, 0.12, 12), flat('#2c2624'), -0.75, Y + 0.37, 0), P(cyl(0.143, 0.143, 0.035, 12), flat('#7a2f2c'), -0.75, Y + 0.33, 0));
  // the coat, open over the waistcoat; the waistcoat's buttons, and the one that isn't like the others
  g.add(P(box(0.62, 0.22, 0.5), coat, -0.32, Y + 0.12, 0), P(box(0.6, 0.03, 0.22), blue, -0.32, Y + 0.245, 0), P(box(0.13, 0.03, 0.12), flat('#f0eadc'), -0.58, Y + 0.25, 0));
  for (let i = 0; i < 4; i++) { const x = -0.48 + i * 0.13; g.add(P(box(0.045, 0.014, 0.045), flat('#e0c060'), x, Y + 0.268, 0)); if (i === 2) g.add(P(box(0.05, 0.012, 0.014), flat(n === 1 ? '#7fb0f0' : '#d8342a'), x, Y + 0.28, 0), P(box(0.014, 0.012, 0.05), flat(n === 1 ? '#7fb0f0' : '#d8342a'), x, Y + 0.281, 0)); }
  for (const s of [-1, 1]) g.add(P(box(0.56, 0.13, 0.13), coat, -0.28, Y + 0.13, s * 0.3, s * 0.1), P(box(0.11, 0.08, 0.12), skin, 0.02, Y + 0.27, s * 0.09, s * 0.5));
  // the sheet, from his hands down, and his boots making a tent of the end of it
  g.add(P(box(0.96, 0.24, 0.54), sheet, 0.49, Y + 0.12, 0), P(box(0.12, 0.27, 0.57), fold, 0.05, Y + 0.13, 0), P(box(0.24, 0.16, 0.42), sheet, 0.85, Y + 0.29, 0));
  for (const s of [-1, 1]) { g.add(P(box(0.98, 0.34, 0.03), sheet, 0.49, Y - 0.06, s * 0.35)); for (let i = 0; i < 4; i++) g.add(P(box(0.05, 0.3, 0.02), fold, 0.14 + i * 0.24, Y - 0.07, s * 0.37)); }
  return g;
}

/** His bag: carpet, strapped, with a ticket's corner out of the pocket. */
function bag(): THREE.Group {
  const g = new THREE.Group(), cloth = flat('#7a3440'), dark = flat('#3a2a20'), gold = flat('#c8a04a');
  g.add(P(box(0.62, 0.36, 0.26), cloth, 0, 0.2, 0), P(box(0.5, 0.08, 0.2), cloth, 0, 0.41, 0), P(box(0.52, 0.04, 0.07), dark, 0, 0.46, 0));
  for (const x of [-0.18, 0.18]) g.add(P(box(0.05, 0.38, 0.28), dark, x, 0.21, 0), P(box(0.07, 0.05, 0.02), gold, x, 0.3, 0.146));
  for (let i = 0; i < 9; i++) g.add(P(box(0.05, 0.05, 0.01), flat(i % 2 ? '#c88a5a' : '#4a6a5a'), -0.26 + (i % 5) * 0.13, 0.12 + (i > 4 ? 0.14 : 0), 0.134, 0, 0, 0.78));
  g.add(P(box(0.16, 0.02, 0.03), dark, 0, 0.56, 0), P(box(0.02, 0.1, 0.03), dark, -0.08, 0.51, 0), P(box(0.02, 0.1, 0.03), dark, 0.08, 0.51, 0), P(box(0.09, 0.07, 0.008), flat('#f0e6c8'), 0.0, 0.34, 0.14, 0, 0, 0.12));
  return g;
}

// ---------------------------------------------------------------- Langrigg: three nephews' wall, and the supper

/** A run of dry stone along x from x0 to x1. `neat`: squared and level, as the Charter's sappers do it. Otherwise by eye. */
function stones(g: THREE.Group, x0: number, x1: number, z: number, high: number, neat: boolean, r: () => number): void {
  const tone = neat ? ['#8f918c', '#7d807b', '#a0a29b', '#888a84'] : ['#a08a78', '#8c7a6c', '#b09a86', '#96806e'];
  const course = neat ? 0.24 : 0.27, n = Math.round(high / course);
  for (let y = 0; y < n; y++) for (let x = x0, k = 0; x < x1 - 0.05; k++) {
    const w = Math.min(neat ? (k === 0 && y % 2 ? 0.25 : 0.5) : 0.26 + r() * 0.4, x1 - x);
    const m = P(box(w - 0.03, course - 0.015, 0.46 - y * 0.02 + (neat ? 0 : r() * 0.08)), flat(tone[Math.floor(r() * 4)]), x + w / 2, course / 2 + y * course, z, neat ? 0 : (r() - 0.5) * 0.12, 0, neat ? 0 : (r() - 0.5) * 0.1);
    g.add(m); x += w;
  }
  // the top, stones on edge
  for (let x = x0 + 0.1; x < x1 - 0.05; x += neat ? 0.2 : 0.24) g.add(P(box(neat ? 0.14 : 0.13 + r() * 0.07, neat ? 0.2 : 0.16 + r() * 0.12, 0.4), flat(tone[Math.floor(r() * 4)]), x, n * course + 0.09, z, 0, 0, neat ? 0.12 : (r() - 0.5) * 0.5));
}
/** The garden wall, 11 long. n 0: started from both ends, by two men who aren't speaking. 1: finished, and it doesn't quite
 *  meet. 2: one end of it only got finished. */
function wall(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), r = rnd(31);
  stones(g, -5.5, n === 1 ? 0.3 : n === 2 ? -1.6 : -1.7, 0, 0.96, true, r);
  stones(g, n === 1 ? -0.2 : n === 2 ? 0.2 : 2, 5.5, n === 1 ? 0.5 : 0.12, 1.08, false, r);
  if (n !== 1) {
    for (let i = 0; i < 16; i++) { const neat = i < 7; g.add(P(box(0.26 + r() * 0.2, 0.18 + r() * 0.1, 0.24 + r() * 0.14), flat(neat ? '#888a84' : '#9a8574'), (neat ? -0.9 : 1.2) + (r() - 0.5) * 1.1, 0.1 + (i % 4 === 3 ? 0.2 : 0), 0.75 + r() * 0.5, r() * 3)); }
    // a line stretched tight, with a peg at each end: only one of them is using it
    g.add(P(box(3.2, 0.012, 0.012), flat('#e8dcb0'), -3.4, 1.02, -0.3), P(box(0.05, 1.1, 0.05), M.wood, -5, 0.55, -0.3), P(box(0.05, 1.1, 0.05), M.wood, -1.8, 0.55, -0.3));
  } else for (let i = 0; i < 3; i++) g.add(P(box(0.52, 0.08, 0.3), M.wood, 0.06, 0.26 + i * 0.28, -0.84 + i * 0.25), P(box(0.44, 0.24 + i * 0.28, 0.2), M.darkWood, 0.06, 0.12 + i * 0.14, -0.84 + i * 0.25)); // steps over the place where it doesn't
  return g;
}
/** Behind it: two beds of winter kale and leeks, a hen house with a slat off, and a line of somebody else's socks. */
function garden(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), r = rnd(12), earth = ['#4e3a28', '#58422e', '#45331f'];
  for (const x of [-1.2, 2.6]) {
    g.add(P(box(3, 0.16, 1.5), flat('#4a3725'), x, 0.08, 0.9));
    for (const s of [-1, 1]) g.add(P(box(3.16, 0.2, 0.08), wood(s), x, 0.1, 0.9 + s * 0.78), P(box(0.08, 0.2, 1.5), wood(s + 1), x + s * 1.54, 0.1, 0.9));
    for (let i = 0; i < 12; i++) g.add(P(box(0.2, 0.05, 0.2), flat(earth[i % 3]), x - 1.3 + r() * 2.6, 0.17, 0.3 + r() * 1.2, r() * 3));
    for (let i = 0; i < 10; i++) {
      const px = x - 1.2 + (i % 5) * 0.6, pz = 0.55 + Math.floor(i / 5) * 0.7;
      if (x < 0) { g.add(P(cyl(0.035, 0.045, 0.2, 5), flat('#cfd6a8'), px, 0.26, pz)); for (let k = 0; k < 5; k++) g.add(P(box(0.26, 0.05, 0.2), flat(['#3f6a48', '#4d7c52', '#35593e'][k % 3]), px + Math.cos(k * 1.26) * 0.12, 0.36 + (k % 2) * 0.05, pz + Math.sin(k * 1.26) * 0.12, k * 1.26, 0.35)); }
      else { g.add(P(cyl(0.04, 0.05, 0.18, 6), flat('#eef0dc'), px, 0.24, pz)); for (let k = 0; k < 3; k++) g.add(P(box(0.04, 0.4, 0.07), flat(k % 2 ? '#4f7f58' : '#5f9066'), px + (k - 1) * 0.05, 0.5, pz, 0, 0, (k - 1) * 0.32)); }
    }
  }
  // the hen house, on legs, and the slat that's off it
  const H = new THREE.Group(); H.position.set(-4.5, 0, 1.1); H.rotation.y = 0.15;
  for (const [x, z] of [[-0.5, -0.36], [0.5, -0.36], [-0.5, 0.36], [0.5, 0.36]]) H.add(P(box(0.09, 0.4, 0.09), M.darkWood, x, 0.2, z));
  H.add(P(box(1.16, 0.62, 0.86), wood(0), 0, 0.72, 0), P(box(0.3, 0.34, 0.03), flat('#1a1410'), 0.2, 0.62, -0.435), P(box(0.34, 0.03, 0.74), wood(2), 0.2, 0.24, -0.7, 0, 0.62));
  for (const s of [-1, 1]) H.add(P(box(1.34, 0.06, 0.62), flat('#8a6a3a'), 0, 1.14, s * 0.24, 0, s * 0.5));
  for (let i = 0; i < 4; i++) H.add(P(box(1.18, 0.03, 0.02), M.darkWood, 0, 0.5 + i * 0.15, 0.44));
  H.add(P(box(0.9, 0.1, 0.03), wood(1), -0.2, 0.52, -0.5, 0, 0.1, 0.55));
  g.add(H);
  // the line
  for (const x of [-4.6, 4.6]) g.add(P(box(0.1, 1.95, 0.1), M.darkWood, x, 0.97, 2.2));
  g.add(P(box(9.2, 0.015, 0.015), flat('#e8dcb0'), 0, 1.86, 2.2));
  const socks = ['#4f7a45', '#4f7a45', '#a03a34', '#a03a34', '#3f6a9a', '#3f6a9a', '#8a8070', '#8a8070'];
  socks.forEach((c, i) => { const x = -3.4 + i * 0.42 + Math.floor(i / 2) * 0.3; g.add(P(box(0.12, 0.34, 0.05), flat(c), x, 1.67, 2.2), P(box(0.2, 0.1, 0.05), flat(c), x + 0.05, 1.49, 2.2), P(box(0.13, 0.05, 0.055), flat('#e8e0d0'), x, 1.82, 2.2)); });
  for (let i = 0; i < 3; i++) g.add(P(box(0.56, 0.62, 0.03), flat('#e4ddcb'), 1.6 + i * 1, 1.5, 2.2), P(box(0.16, 0.34, 0.03), flat('#e4ddcb'), 1.24 + i * 1, 1.6, 2.2, 0, 0, 0.3), P(box(0.16, 0.34, 0.03), flat('#e4ddcb'), 1.96 + i * 1, 1.6, 2.2, 0, 0, -0.3));
  return g;
}
/** The supper: one table, four plates, and three sashes cut up for bunting, red, green and blue. */
function supper(M: PropMaterials): THREE.Group {
  const g = new THREE.Group();
  for (const s of [-1, 1]) { g.add(P(box(3, 0.07, 0.3), wood(s), 0, 0.78, s * 0.31)); for (const x of [-1.25, 1.25]) g.add(P(box(0.1, 0.76, 0.1), M.darkWood, x, 0.38, s * 0.34)); }
  g.add(P(box(3, 0.07, 0.3), wood(0), 0, 0.78, 0), P(box(1.3, 0.012, 0.94), flat('#e9e1cc'), 0, 0.822, 0));
  const plate = flat('#e6ded0'), rim = flat('#5a7a9a');
  for (const [x, z] of [[-1.2, 0], [-0.55, 0.3], [0.55, 0.3], [1.2, 0]]) g.add(P(cyl(0.15, 0.13, 0.025, 12), rim, x, 0.835, z), P(cyl(0.125, 0.125, 0.012, 12), plate, x, 0.85, z), P(box(0.02, 0.01, 0.2), M.iron, x + 0.2, 0.832, z), P(cyl(0.05, 0.045, 0.12, 8), flat('#8a6a42'), x - 0.2, 0.88, z - 0.12));
  // the pudding, on the big dish, with a good deal gone
  g.add(P(cyl(0.3, 0.26, 0.04, 14), plate, 0, 0.845, -0.1), P(cyl(0.17, 0.2, 0.17, 9), flat('#8a6a4a'), 0.02, 0.94, -0.1, 0, 0, 0.1), P(box(0.18, 0.1, 0.2), flat('#5a3a26'), 0.18, 0.9, -0.05, 0.4), P(cyl(0.03, 0.03, 0.14, 6), flat('#c8b48a'), -0.02, 1.05, -0.1, 0, 0.2));
  for (const [x, z, h] of [[-0.3, -0.25, 0.2], [0.34, -0.28, 0.16]] as const) g.add(P(cyl(0.02, 0.022, h, 6), flat('#efe6cc'), x, 0.83 + h / 2, z), P(box(0.02, 0.045, 0.02), new THREE.MeshLambertMaterial({ color: '#ffdc90', emissive: new THREE.Color('#ffb040'), emissiveIntensity: 1.6 }), x, 0.85 + h, z));
  for (const x of [-2.5, 2.5]) g.add(P(box(0.1, 2.6, 0.1), M.darkWood, x, 1.3, -0.9));
  const sash = ['#a03a34', '#4f7a45', '#3f6a9a'];
  for (let i = 0; i < 15; i++) { const t = (i + 0.5) / 15, x = -2.5 + t * 5, y = 2.52 - Math.sin(t * Math.PI) * 0.42; g.add(P(box(0.34, 0.014, 0.014), flat('#e8dcb0'), x, y, -0.9, 0, 0, Math.cos(t * Math.PI) * -0.26)); g.add(P(box(0.2, 0.15, 0.014), flat(sash[i % 3]), x, y - 0.08, -0.9), P(box(0.11, 0.1, 0.014), flat(sash[i % 3]), x, y - 0.2, -0.9)); }
  return g;
}

// ---------------------------------------------------------------- The Long Row: the scale

/** The beam scale. Left, its weight; right, a board with a bundle of cane on it. n 0: the old iron fifty. 1: a brass one from
 *  the Exchange, with its ribbon on. */
function scale(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), iron = flat('#3a3a40'), brass = flat('#c8a04a');
  g.add(P(box(1.5, 0.14, 0.7), M.darkWood, 0, 0.07, 0), P(box(0.2, 2.3, 0.2), M.darkWood, 0, 1.2, 0));
  for (const s of [-1, 1]) g.add(P(box(0.12, 0.9, 0.12), M.darkWood, s * 0.34, 0.5, 0, 0, 0, s * 0.72));
  g.add(P(box(2.9, 0.13, 0.1), wood(1), 0, 2.3, 0.16), P(cyl(0.09, 0.09, 0.3, 10), brass, 0, 2.3, 0.1, 0, Math.PI / 2), P(box(0.03, 0.36, 0.02), brass, 0, 2.5, 0.22), P(box(0.34, 0.03, 0.02), iron, 0, 2.66, 0.2));
  // (where the thumb goes: a patch of the beam worn pale and shiny)
  if (n !== 2) g.add(P(box(0.2, 0.135, 0.105), flat('#e0bd86'), 0.62, 2.3, 0.16));
  for (const s of [-1, 1]) {
    const x = s * 1.32, low = 0.42;
    for (const [dx, dz] of [[-0.3, -0.24], [0.3, -0.24], [-0.3, 0.24], [0.3, 0.24]]) { const L = Math.hypot(1.8, dx, dz); const c = P(box(0.02, L, 0.02), iron, x + dx / 2, low + 0.92, 0.16 + dz / 2); c.rotation.set(-dz / 1.8, 0, dx / 1.8); g.add(c); }
    g.add(P(box(0.78, 0.06, 0.66), wood(s), x, low, 0.16));
  }
  if (n === 2) return g; // (the Ansbury scale, with nothing in it yet: content/nextLoad.ts)
  if (n === 0) {
    g.add(P(box(0.4, 0.36, 0.34), iron, -1.32, 0.64, 0.16), P(box(0.3, 0.06, 0.26), iron, -1.32, 0.84, 0.16), P(box(0.05, 0.14, 0.05), iron, -1.42, 0.93, 0.16), P(box(0.05, 0.14, 0.05), iron, -1.22, 0.93, 0.16), P(box(0.25, 0.05, 0.05), iron, -1.32, 1, 0.16));
  } else {
    g.add(P(cyl(0.17, 0.2, 0.34, 12), brass, -1.32, 0.63, 0.16), P(cyl(0.07, 0.1, 0.08, 10), brass, -1.32, 0.84, 0.16), P(cyl(0.09, 0.09, 0.06, 10), brass, -1.32, 0.91, 0.16), ...[1, -1].flatMap((s) => [P(box(0.03, 0.3, 0.02), flat('#a8332c'), -1.2, 0.7, 0.16 + s * 0.19, 0, 0, 0.1), P(cyl(0.05, 0.05, 0.02, 8), flat('#a8332c'), -1.22, 0.56, 0.16 + s * 0.21, 0, Math.PI / 2)]));
  }
  const fifty = picture('sv_fifty_' + n, 112, 80, true, (c) => { c.clearRect(0, 0, 112, 80); c.fillStyle = n ? '#4a3410' : '#d8d4c8'; c.font = 'bold 62px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('50', 56, 44); });
  g.add(P(card(0.28, 0.2), fifty, -1.32, 0.66, n ? 0.362 : 0.335), P(card(0.28, 0.2), fifty, -1.32, 0.66, n ? -0.042 : -0.015, Math.PI));
  const cane = ['#7c9a44', '#8aa64e', '#9a8a44', '#6d8a3c'];
  const bundle = (x: number, y: number, z: number, ry: number) => { const b = new THREE.Group(); for (let i = 0; i < 11; i++) { const a = i * 2.4, q = Math.sqrt(i) * 0.055; b.add(P(cyl(0.03, 0.03, 1.25, 6), flat(cane[i % 4]), 0, Math.sin(a) * q, Math.cos(a) * q, 0, 0, Math.PI / 2)); } for (const s of [-1, 1]) b.add(P(cyl(0.2, 0.2, 0.05, 8), flat('#c4a468'), s * 0.36, 0, 0, 0, 0, Math.PI / 2)); b.position.set(x, y, z); b.rotation.y = ry; g.add(b); };
  bundle(1.32, 0.64, 0.16, 0.2);
  for (const [x, y, z, a] of [[2.6, 0.2, -0.5, 0.1], [2.6, 0.2, -0.08, 0], [2.62, 0.56, -0.3, 0.06]] as const) bundle(x, y, z, a);
  return g;
}
/** A sack of flour from Ambry, with the Exchange's seal on its neck. */
function sack(): THREE.Group {
  const g = new THREE.Group(), cloth = flat('#ddd2b8'), dim = flat('#c9bd9f');
  g.add(P(box(0.44, 0.5, 0.32), cloth, 0, 0.26, 0), P(box(0.5, 0.3, 0.36), dim, 0, 0.16, 0), P(box(0.3, 0.1, 0.22), cloth, 0, 0.55, 0), P(box(0.14, 0.1, 0.12), dim, 0, 0.63, 0), P(box(0.24, 0.1, 0.18), cloth, 0, 0.71, 0), P(box(0.17, 0.035, 0.15), flat('#a8332c'), 0, 0.63, 0), P(cyl(0.05, 0.05, 0.02, 8), flat('#a8332c'), 0.05, 0.56, 0.13, 0, Math.PI / 2));
  g.add(P(card(0.38, 0.3), picture('sv_sack', 190, 150, true, (c) => { c.clearRect(0, 0, 190, 150); c.fillStyle = '#4a3a5a'; c.textAlign = 'center'; c.font = 'bold 25px Georgia, serif'; c.fillText('AMBRY', 95, 40); c.fillText('EXCHANGE', 95, 70); c.font = 'bold 40px Georgia, serif'; c.fillText('50 lb', 95, 118); }), 0, 0.33, 0.182));
  return g;
}

// ---- Cullet and Perch (data/content/serraFar.ts)

/** Loek Pruys's barrow: a board of eyebrows pinned out in pairs, and a bucket of honey and flour. */
function barrow(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), paint = flat('#8a3a4a');
  g.add(P(box(1.7, 0.1, 0.9), wood(0), 0, 0.72, 0), P(box(1.7, 0.3, 0.06), paint, 0, 0.9, 0.44), P(box(1.7, 0.3, 0.06), paint, 0, 0.9, -0.44), P(box(0.06, 0.3, 0.9), paint, 0.84, 0.9, 0));
  for (const z of [-0.54, 0.54]) { g.add(P(cyl(0.38, 0.38, 0.07, 14), M.darkWood, 0.3, 0.38, z, 0, Math.PI / 2), P(cyl(0.09, 0.09, 0.11, 8), flat('#3a3a40'), 0.3, 0.38, z, 0, Math.PI / 2)); g.add(P(box(1, 0.07, 0.07), M.darkWood, -1.2, 0.78, z * 0.72)); g.add(P(box(0.07, 0.7, 0.07), M.darkWood, -0.66, 0.35, z * 0.72)); }
  const pic = picture('sv_eyebrows', 640, 400, false, (c) => {
    c.fillStyle = '#efe4c8'; c.fillRect(0, 0, 640, 400); c.strokeStyle = '#8a3a4a'; c.lineWidth = 10; c.strokeRect(10, 10, 620, 380);
    c.fillStyle = '#8a3a4a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = serif(62, 'bold'); c.fillText('EYEBROWS', 320, 60);
    const r = rnd(41), cols = ['#8a5426', '#2a2420', '#d8cdb8', '#a8825a'];
    ['FINE', 'MEDIUM', 'DOCTOR'].forEach((t, i) => {
      c.fillStyle = '#4a3a2e'; c.font = serif(26); c.fillText(t, 120 + i * 200, 118);
      for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { c.strokeStyle = cols[(k + i) % 4]; c.lineWidth = 2.4; const X = 120 + i * 200 + s * 38, Y = 164 + k * 56; for (let q = 0; q < 34; q++) { const u = (q / 33 - 0.5) * 52, v = -Math.cos((u / 52) * Math.PI) * 6, h = 5 + i * 6; c.beginPath(); c.moveTo(X + u, Y + v + 4); c.lineTo(X + u + s * (2 + r() * 6), Y + v - r() * h - 2); c.stroke(); } }
    });
  });
  g.add(P(box(1.64, 1.06, 0.05), M.darkWood, 0, 1.62, -0.3), P(card(1.56, 0.98), pic, 0, 1.62, -0.27), P(card(1.56, 0.98), pic, 0, 1.62, -0.33, Math.PI));
  for (const x of [-0.7, 0.7]) g.add(P(box(0.07, 0.8, 0.07), M.darkWood, x, 1.05, -0.3));
  g.add(P(cyl(0.16, 0.13, 0.26, 10), M.wood, -0.45, 0.9, 0.12), P(cyl(0.14, 0.14, 0.02, 10), flat('#d8a84a'), -0.45, 1.0, 0.12), P(box(0.03, 0.34, 0.03), M.darkWood, -0.42, 1.12, 0.1, 0, 0.2, 0.25), P(box(0.3, 0.06, 0.2), flat('#b8bcc4'), 0.2, 0.8, 0.1, 0.4));
  return g;
}
/** Biscuit: a fine big shaggy dog, as far as the middle. He faces along x. */
function biscuit(): THREE.Group {
  const g = new THREE.Group(), C = ['#8a5426', '#d8cdb8', '#2a2420', '#a8825a'], skin = flat('#dcaf96'), r = rnd(9);
  g.add(P(box(0.5, 0.3, 0.26), skin, -0.24, 0.5, 0), P(box(0.5, 0.36, 0.34), flat(C[0]), 0.24, 0.52, 0));
  for (const [x, z] of [[-0.4, 0.09], [-0.4, -0.09]] as const) g.add(P(box(0.09, 0.38, 0.09), skin, x, 0.19, z));
  for (const [x, z] of [[0.36, 0.11], [0.36, -0.11]] as const) g.add(P(box(0.16, 0.38, 0.14), flat(C[1]), x, 0.19, z));
  g.add(P(box(0.05, 0.3, 0.05), skin, -0.54, 0.72, 0, 0, 0, 0.5), P(box(0.11, 0.1, 0.11), flat(C[0]), -0.62, 0.87, 0)); // (they left him the end of his tail)
  for (let i = 0; i < 34; i++) g.add(P(box(0.12 + r() * 0.08, 0.05 + r() * 0.05, 0.1 + r() * 0.06), flat(C[Math.floor(r() * 4)]), 0.04 + r() * 0.44, 0.36 + r() * 0.36, (r() < 0.5 ? -1 : 1) * (0.14 + r() * 0.07), r() * 0.8, 0, -0.5 + r() * 0.6));
  g.add(P(box(0.34, 0.32, 0.34), flat(C[0]), 0.62, 0.86, 0), P(box(0.2, 0.14, 0.18), flat(C[1]), 0.85, 0.79, 0), P(box(0.06, 0.06, 0.08), flat('#1a1614'), 0.96, 0.84, 0), P(box(0.09, 0.03, 0.09), flat('#d87a7a'), 0.9, 0.7, 0));
  for (const s of [-1, 1]) { g.add(P(box(0.14, 0.26, 0.06), flat(C[2]), 0.58, 0.86, s * 0.2, 0, s * 0.15), P(box(0.03, 0.05, 0.05), flat('#1a1614'), 0.8, 0.92, s * 0.1)); for (let i = 0; i < 5; i++) g.add(P(box(0.1, 0.06, 0.08), flat(C[i % 4]), 0.52 + r() * 0.26, 1.02 + r() * 0.05, s * r() * 0.16, r())); }
  return g;
}
/** The wedding table. n 0: the town's grey cloth. 1: a white one, with the creases in it. Bottle lanterns on a string over it. */
function feast(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), cloth = flat(n ? '#f6f3ec' : '#98948c'), fold = flat(n ? '#dedad0' : '#86827a'), r = rnd(77 + n);
  g.add(P(box(5.6, 0.09, 1.15), M.wood, 0, 0.82, 0), P(box(5.3, 0.025, 1.2), cloth, 0, 0.88, 0), P(box(5.3, 0.3, 0.02), cloth, 0, 0.74, 0.61), P(box(5.3, 0.3, 0.02), cloth, 0, 0.74, -0.61));
  for (const x of [-2.4, 0, 2.4]) for (const z of [-0.42, 0.42]) g.add(P(box(0.1, 0.8, 0.1), M.darkWood, x, 0.4, z));
  for (let i = 1; i < 6; i++) { const x = -2.65 + i * 0.883; g.add(P(box(0.02, 0.006, 1.2), fold, x, 0.894, 0), P(box(0.02, 0.3, 0.008), fold, x, 0.74, 0.622)); } g.add(P(box(5.3, 0.006, 0.02), fold, 0, 0.894, 0));
  if (!n) for (let i = 0; i < 9; i++) g.add(P(box(0.14 + r() * 0.2, 0.005, 0.1 + r() * 0.14), flat('#7c7870'), -2.4 + r() * 4.8, 0.894, -0.45 + r() * 0.9, r() * 3)); // (soot)
  const green = flat('#4f9a6e'), amber = flat('#c88a3a'), china = flat('#e8e2d2');
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const x = -2.2 + i * 0.88; g.add(P(cyl(0.15, 0.12, 0.03, 12), china, x, 0.91, s * 0.38), P(cyl(0.045, 0.04, 0.13, 8), i % 2 ? green : amber, x + 0.22, 0.96, s * 0.3)); }
  for (const [x, c] of [[-1.5, green], [0.9, amber], [1.9, green]] as const) g.add(P(cyl(0.07, 0.08, 0.26, 8), c, x, 1.02, 0), P(cyl(0.025, 0.035, 0.14, 8), c, x, 1.22, 0));
  g.add(P(cyl(0.3, 0.24, 0.2, 12), flat('#5a5a62'), -0.4, 1.0, 0), P(cyl(0.27, 0.27, 0.02, 12), flat('#e8dcb8'), -0.4, 1.1, 0)); for (let i = 0; i < 7; i++) g.add(P(box(0.08, 0.04, 0.06), flat('#8a8490'), -0.4 + (r() - 0.5) * 0.36, 1.12, (r() - 0.5) * 0.36, r() * 3));
  // two posts, and a string of bottles with a light in each
  for (const x of [-3.2, 3.2]) g.add(P(box(0.12, 2.9, 0.12), M.darkWood, x, 1.45, -0.9));
  const sag = (u: number) => 2.78 - (1 - u * u) * 0.5;
  for (let i = 0; i < 16; i++) { const a = -1 + i / 8, b = a + 0.125, x0 = a * 3.2, x1 = b * 3.2, y0 = sag(a), y1 = sag(b); g.add(P(box(Math.hypot(x1 - x0, y1 - y0) + 0.01, 0.02, 0.02), flat('#6a5a40'), (x0 + x1) / 2, (y0 + y1) / 2, -0.9, 0, 0, Math.atan2(y1 - y0, x1 - x0))); }
  const glow = ['#ffd27a', '#8affb0', '#ffb05a', '#a8f0ff'].map((c) => new THREE.MeshBasicMaterial({ color: c }));
  for (let i = 1; i < 10; i++) { const u = -1 + i / 5, y = sag(u) - 0.2; g.add(P(cyl(0.07, 0.07, 0.2, 8), glow[i % 4], u * 3.2, y, -0.9), P(cyl(0.03, 0.05, 0.1, 8), i % 2 ? green : amber, u * 3.2, y + 0.14, -0.9)); }
  return g;
}
/** Thirty-four years of dinner: a little table outside Osk's door, the good plate (chipped), and the cloth that was over it. */
function plate(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), china = flat('#e8eef0'), blue = flat('#3a5a9a');
  g.add(P(box(0.9, 0.07, 0.8), M.wood, 0, 0.76, 0)); for (const x of [-0.36, 0.36]) for (const z of [-0.32, 0.32]) g.add(P(box(0.07, 0.74, 0.07), M.darkWood, x, 0.37, z));
  g.add(P(cyl(0.2, 0.15, 0.03, 16), china, -0.14, 0.81, 0), P(cyl(0.16, 0.16, 0.006, 16), blue, -0.14, 0.827, 0), P(cyl(0.145, 0.145, 0.008, 16), china, -0.14, 0.828, 0), P(box(0.06, 0.05, 0.05), M.wood, 0.04, 0.81, 0.14, 0.7));
  g.add(P(box(0.18, 0.01, 0.03), flat('#e8dcc8'), -0.14, 0.836, 0, 0.4), P(box(0.02, 0.01, 0.1), flat('#e8dcc8'), -0.14, 0.837, 0, 0.4)); // (bones. She's eaten all of it)
  g.add(P(box(0.3, 0.05, 0.22), flat('#b8402e'), 0.24, 0.82, -0.16, 0.3), P(box(0.26, 0.04, 0.16), flat('#f0e6d0'), 0.25, 0.86, -0.15, 0.1), P(cyl(0.14, 0.11, 0.3, 10), M.wood, 0.8, 0.15, 0.5), P(box(0.02, 0.2, 0.02), flat('#3a3a40'), 0.66, 0.36, 0.5), P(box(0.02, 0.2, 0.02), flat('#3a3a40'), 0.94, 0.36, 0.5), P(box(0.3, 0.02, 0.02), flat('#3a3a40'), 0.8, 0.46, 0.5)); // (and the bucket)
  return g;
}
/** The ninth step: Truus's name, and a mark for every spring. */
function scratch(): THREE.Group {
  const g = new THREE.Group();
  g.add(P(card(2, 1.1), picture('sv_scratch', 800, 440, true, (c) => {
    c.clearRect(0, 0, 800, 440); const r = rnd(18); c.fillStyle = '#d8dcd8'; c.strokeStyle = '#d8dcd8'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const line = (t: string, px: number, y: number, tilt: number) => { c.save(); c.translate(400, y); c.rotate(tilt); c.font = 'bold ' + px + 'px "Comic Sans MS", "Segoe Print", cursive'; c.fillText(t, 0, 0, 740); c.restore(); };
    line('TRUUS', 92, 66, -0.02); line('GONE OFF ON THE OYSTER BOAT', 44, 150, 0.01); line('DON’T KEEP MY DINNER', 44, 212, -0.008);
    for (let i = 0; i < 34; i++) { const five = Math.floor(i / 5), x = 78 + five * 96 + (i % 5) * 15, last = i === 33; c.lineWidth = last ? 6 : 4; c.globalAlpha = 0.55 + (i / 34) * 0.45; c.beginPath(); if (i % 5 === 4) { c.moveTo(x - 68, 366 + r() * 6); c.lineTo(x - 2, 300 + r() * 8); } else { c.moveTo(x + r() * 4, 298 + r() * 8); c.lineTo(x + r() * 4, 366 + r() * 8); } c.stroke(); } c.globalAlpha = 1;
  }), 0, 0.02, 0, 0, -Math.PI / 2));
  return g;
}
/** A number in chalk on a trunk. n 0: eighty-eight, and a line under it. 1: rubbed out with a sleeve. */
function number(n: number): THREE.Group {
  const g = new THREE.Group();
  g.add(P(card(1.5, 1.5), picture('sv_number_' + n, 384, 384, true, (c) => {
    c.clearRect(0, 0, 384, 384); const r = rnd(88 + n); c.strokeStyle = '#f4f2ea'; c.lineCap = 'round';
    const eight = (x: number) => { for (let k = 0; k < 3; k++) { const j = () => (r() - 0.5) * 7; c.lineWidth = 9 - k * 2; c.globalAlpha = 0.75; c.beginPath(); c.ellipse(x + j(), 112 + j(), 44, 50, 0, 0, 7); c.stroke(); c.beginPath(); c.ellipse(x + j(), 218 + j(), 54, 58, 0, 0, 7); c.stroke(); } };
    if (!n) { eight(112); eight(262); c.lineWidth = 11; c.globalAlpha = 0.85; c.beginPath(); c.moveTo(44, 318); c.lineTo(334, 308); c.stroke(); }
    else for (let i = 0; i < 90; i++) { c.globalAlpha = 0.06 + r() * 0.09; c.lineWidth = 12 + r() * 20; const y = 70 + r() * 230; c.beginPath(); c.moveTo(40 + r() * 90, y + 24); c.quadraticCurveTo(190, y - 20, 250 + r() * 90, y + r() * 20); c.stroke(); }
    c.globalAlpha = 1;
  }), 0, 0, 0));
  return g;
}
/** Yarrow's boy's tree: a willow in a bed of leaf mould up a willow, a bit of wool round it for every year. n 1: with the old tag back on it. */
function loanTree(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), bark = flat('#6a5a3e'), r = rnd(41), wool = ['#c86a4a', '#4f8a9a', '#d8b04a', '#8a5a8a', '#6a9a4a', '#d8ccb4'];
  let x = 0, z = 0; for (let i = 0; i < 9; i++) { const w = 0.2 - i * 0.014; g.add(P(box(w, 0.36, w), bark, x, 0.18 + i * 0.34, z, i * 0.5, (r() - 0.5) * 0.12, (r() - 0.5) * 0.12)); x += (r() - 0.5) * 0.07; z += (r() - 0.5) * 0.07; }
  for (let i = 0; i < 41; i++) { const y = 0.16 + i * 0.05, w = 0.215 - (y / 3.1) * 0.12 + (i < 9 ? -0.006 : 0.016); g.add(P(box(w, 0.022, w), flat(wool[(i * 5 + Math.floor(r() * 2)) % 6]), 0, y, 0, i * 0.37)); }
  const leaf = ['#8fae5a', '#7a9c4c', '#a8c46a'].map((c) => flat(c));
  for (let i = 0; i < 15; i++) { const a = i * 2.4, R = 0.3 + r() * 0.5, y = 2.5 + r() * 0.7, L = 0.7 + r() * 0.8; g.add(P(box(0.03, 0.03, R), bark, Math.sin(a) * R / 2, y, Math.cos(a) * R / 2, a)); for (let k = 0; k < 5; k++) g.add(P(box(0.13 - k * 0.012, L / 5 + 0.02, 0.07), leaf[(i + k) % 3], Math.sin(a) * (R + k * 0.02), y - 0.05 - (k + 0.5) * L / 5, Math.cos(a) * (R + k * 0.02), a + k * 0.3)); }
  g.add(P(box(0.02, 0.2, 0.01), flat('#a89a78'), 0.05, 2.28, 0.13), P(box(0.26, 0.17, 0.03), M.wood, 0.05, 2.1, 0.15, 0, 0, 0.05));
  g.add(P(card(0.24, 0.15), picture('sv_tag_' + n, 192, 120, true, (c) => { c.clearRect(0, 0, 192, 120); c.fillStyle = '#3a2a1a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = serif(26, 'bold'); (n ? ['LOAN', 'One boy', 'by spring'] : ['Yarrow’s', 'boy']).forEach((t, i, a) => c.fillText(t, 96, 60 + (i - (a.length - 1) / 2) * 34)); }), 0.05, 2.1, 0.168, 0, 0, 0.05));
  return g;
}
/** The basket Yarrow's on with: the ribs up, and the weave a third of the way. */
function ribs(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), cane = ['#b08a52', '#9a7642', '#c49a60'].map((c) => flat(c));
  g.add(P(cyl(0.5, 0.5, 0.05, 16), cane[1], 0, 0.06, 0));
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; g.add(P(box(0.035, 1.15, 0.035), cane[i % 3], Math.sin(a) * 0.55, 0.62, Math.cos(a) * 0.55, a, 0.1)); }
  for (let k = 0; k < 8; k++) for (let i = 0; i < 16; i++) { if (k > 5 && i > 9 - (k - 6) * 5) continue; const a = ((i + 0.5) / 16) * Math.PI * 2, R = 0.5 + k * 0.007 + ((i + k) % 2 ? 0.03 : -0.01); g.add(P(box(0.22, 0.05, 0.03), cane[(i + k) % 3], Math.sin(a) * R, 0.12 + k * 0.06, Math.cos(a) * R, a)); }
  for (let i = 0; i < 9; i++) g.add(P(box(1.5, 0.035, 0.035), cane[i % 3], 0.2 + (i % 3) * 0.05, 0.03 + Math.floor(i / 4) * 0.04, 0.86 + (i % 4) * 0.05, 0.05 * (i - 4)));
  g.add(P(cyl(0.2, 0.17, 0.3, 10), M.wood, -0.75, 0.15, 0.55), P(cyl(0.18, 0.18, 0.02, 10), flat('#6a8a90'), -0.75, 0.28, 0.55));
  return g;
}

// ---- Kell and Tolmen Moor (data/content/isleMoor.ts)

/** Meraud's bench, Kilnfolk make: brass ends and dark slats, and a plate on his half of the back. n 1: the plate's off, and there's a clean patch. */
function keptBench(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), brass = flat('#c89a42'), old = flat('#8a7a42');
  for (const x of [-1.02, 0, 1.02]) g.add(P(box(0.08, 0.46, 0.08), old, x, 0.23, 0.18), P(box(0.08, 0.95, 0.08), old, x, 0.47, -0.2), P(box(0.07, 0.07, 0.44), brass, x, 0.44, 0));
  for (const x of [-1.02, 1.02]) g.add(P(box(0.07, 0.06, 0.42), brass, x, 0.7, 0.02), P(cyl(0.06, 0.06, 0.09, 10), brass, x, 0.7, 0.24, 0, Math.PI / 2), P(cyl(0.05, 0.05, 0.1, 10), brass, x, 0.97, -0.2));
  for (let i = 0; i < 4; i++) g.add(P(box(2.16, 0.045, 0.1), i % 2 ? M.wood : M.darkWood, 0, 0.49, -0.16 + i * 0.115));
  for (let i = 0; i < 3; i++) g.add(P(box(2.16, 0.1, 0.04), i % 2 ? M.darkWood : M.wood, 0, 0.64 + i * 0.125, -0.17));
  if (!n) g.add(P(box(0.5, 0.15, 0.02), flat('#e0b858'), -0.52, 0.77, -0.142), P(card(0.48, 0.13), picture('sv_reserved', 384, 104, false, (c) => {
    const s = c.createLinearGradient(0, 0, 384, 104); s.addColorStop(0, '#d8ac4a'); s.addColorStop(0.5, '#f6dc8a'); s.addColorStop(1, '#c89a3a'); c.fillStyle = s; c.fillRect(0, 0, 384, 104); c.strokeStyle = '#8a6420'; c.lineWidth = 5; c.strokeRect(6, 6, 372, 92);
    c.font = serif(58, 'bold'); c.textAlign = 'center'; c.textBaseline = 'middle'; 'RESERVED'.split('').forEach((ch, i) => { c.globalAlpha = [0.95, 0.85, 0.55, 0.3, 0.28, 0.5, 0.8, 0.95][i]; c.fillStyle = '#4a3210'; c.fillText(ch, 42 + i * 43, 55); }); c.globalAlpha = 1;
  }), -0.52, 0.77, -0.13));
  else g.add(P(box(0.5, 0.11, 0.006), flat('#a8814e'), -0.52, 0.765, -0.148));
  return g;
}
/** Her kettle on its own little brass stove. n 1: lit, and with a whistle on it. */
function kettle(n: number): THREE.Group {
  const g = new THREE.Group(), iron = flat('#33353a'), brass = flat('#c89a42'), copper = flat('#b8683a'), dark = flat('#6e3c22');
  for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]] as const) g.add(P(box(0.05, 0.16, 0.05), brass, x, 0.08, z));
  g.add(P(cyl(0.3, 0.27, 0.44, 12), iron, 0, 0.38, 0), P(cyl(0.32, 0.32, 0.05, 12), brass, 0, 0.6, 0), P(cyl(0.29, 0.29, 0.03, 12), brass, 0, 0.18, 0), P(box(0.22, 0.18, 0.04), brass, 0, 0.37, 0.28), P(box(0.17, 0.13, 0.05), n ? new THREE.MeshBasicMaterial({ color: '#ff9a3a' }) : flat('#141416'), 0, 0.37, 0.285));
  for (const x of [-0.045, 0, 0.045]) g.add(P(box(0.014, 0.14, 0.06), iron, x, 0.37, 0.286));
  g.add(P(cyl(0.16, 0.21, 0.2, 12), copper, 0, 0.73, 0), P(cyl(0.09, 0.16, 0.07, 12), copper, 0, 0.86, 0), P(cyl(0.03, 0.03, 0.05, 8), dark, 0, 0.92, 0));
  g.add(P(box(0.05, 0.05, 0.2), copper, 0.0, 0.76, 0.24, 0, -0.7), P(cyl(0.032, 0.036, 0.05, 8), dark, 0, 0.84, 0.33));
  for (const [y, z, r] of [[0.92, -0.16, 0.5], [1.03, 0, 0], [0.92, 0.16, -0.5]] as const) g.add(P(box(0.035, r ? 0.16 : 0.03, r ? 0.03 : 0.24), dark, 0, y + (r ? 0.02 : 0), z, 0, r ? -r : 0));
  if (n) { g.add(P(cyl(0.045, 0.045, 0.06, 10), flat('#f0cc60'), 0, 0.89, 0.33), P(cyl(0.02, 0.045, 0.035, 10), flat('#f0cc60'), 0, 0.935, 0.33)); const st = new THREE.MeshBasicMaterial({ color: '#f4f6f4', transparent: true, opacity: 0.2, depthWrite: false }); for (let i = 0; i < 9; i++) { const s = 0.035 + i * 0.011; g.add(P(box(s, s * 1.3, s), st, Math.sin(i * 1.9) * 0.02 * i, 1.0 + i * 0.075, 0.33 + Math.cos(i * 1.3) * 0.016 * i, i * 0.7)); } }
  g.add(P(cyl(0.05, 0.04, 0.08, 8), flat('#e8e2d2'), -0.42, 0.04, 0.1), P(cyl(0.05, 0.04, 0.08, 8), flat('#e8e2d2'), -0.44, 0.04, 0.26));
  return g;
}
/** The boat book on its desk, open. */
function boatBook(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), brass = flat('#c89a42'), t = 0.42;
  g.add(P(box(0.12, 0.9, 0.12), M.darkWood, 0, 0.45, 0), P(box(0.5, 0.07, 0.4), M.darkWood, 0, 0.035, 0), P(box(0.8, 0.05, 0.56), M.wood, 0, 0.98, 0, 0, t), P(box(0.8, 0.05, 0.04), brass, 0, 0.9, 0.27, 0, t));
  g.add(P(box(0.68, 0.045, 0.44), flat('#4a2e22'), 0, 1.02, 0.01, 0, t), P(box(0.64, 0.05, 0.4), flat('#e8dcc0'), 0, 1.035, 0.015, 0, t));
  g.add(P(card(0.62, 0.38), picture('sv_boatbook', 620, 380, false, (c) => {
    c.fillStyle = '#efe4c8'; c.fillRect(0, 0, 620, 380); const s = c.createLinearGradient(270, 0, 350, 0); s.addColorStop(0, 'rgba(90,60,30,0)'); s.addColorStop(0.5, 'rgba(90,60,30,0.5)'); s.addColorStop(1, 'rgba(90,60,30,0)'); c.fillStyle = s; c.fillRect(270, 0, 80, 380);
    const r = rnd(61); c.fillStyle = '#3a2a1e'; c.textBaseline = 'middle'; c.font = serif(22, 'bold'); c.fillText('OUT', 24, 26); c.fillText('IN', 344, 26); c.font = serif(17, 'italic');
    const who = ['J. Tallack, mate', 'Two crates copper', 'A. Hocking', 'One goat (crate)', 'M. Rowe & child', 'A. Nunn, one bag', 'H. Angwin', 'Glass. MIND IT', 'P. Hext, agent', 'B. Lusty'];
    for (const X of [24, 344]) who.forEach((w, i) => { const q = who[(i * 3 + (X > 99 ? 4 : 0)) % 10]; c.globalAlpha = 0.6 + r() * 0.35; c.fillText(q, X, 58 + i * 31 + r() * 3); c.globalAlpha = 0.22; c.fillRect(X, 71 + i * 31, 252, 1.5); void w; }); c.globalAlpha = 1;
  }), 0, 1.0637, 0.0279, 0, t - Math.PI / 2));
  g.add(P(box(0.016, 0.006, 0.44), flat('#a83a2a'), 0, 1.065, 0.028, 0, t), P(cyl(0.035, 0.04, 0.06, 8), flat('#22242a'), 0.34, 1.05, -0.16));
  return g;
}
/** His good coat on a post, out of the wind, with the price still in the collar. It faces +z. */
function goodCoat(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), navy = flat('#2a3a5a'), fold = flat('#223048'), gold = flat('#c8a860');
  g.add(P(box(0.14, 1.95, 0.14), M.darkWood, 0, 0.97, -0.1), P(box(0.2, 0.06, 0.2), M.wood, 0, 1.97, -0.1), P(box(0.04, 0.04, 0.12), flat('#3a3a40'), 0, 1.72, 0.02));
  g.add(P(box(0.5, 0.34, 0.14), navy, 0, 1.5, 0.06), P(box(0.46, 0.62, 0.15), navy, 0, 1.06, 0.06), P(box(0.04, 0.9, 0.16), fold, 0, 1.18, 0.065), P(box(0.26, 0.07, 0.17), fold, 0, 1.69, 0.06));
  for (const s of [-1, 1]) { g.add(P(box(0.13, 0.66, 0.14), fold, s * 0.3, 1.28, 0.05, 0, 0, s * 0.07), P(box(0.14, 0.05, 0.15), gold, s * 0.325, 0.97, 0.05, 0, 0, s * 0.07), P(box(0.1, 0.24, 0.02), fold, s * 0.08, 1.54, 0.14, 0, 0, s * -0.3)); for (let i = 0; i < 3; i++) g.add(P(box(0.028, 0.028, 0.02), gold, s * 0.06, 1.34 - i * 0.15, 0.145)); }
  g.add(P(box(0.006, 0.1, 0.006), flat('#e8e2d2'), 0.1, 1.64, 0.155), P(box(0.12, 0.085, 0.01), flat('#f2ead2'), 0.1, 1.56, 0.16, 0, 0, 0.14), P(card(0.11, 0.075), picture('sv_price', 132, 90, true, (c) => { c.clearRect(0, 0, 132, 90); c.fillStyle = '#8a2a1e'; c.font = serif(46, 'bold'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('12 m', 66, 46); }), 0.1, 1.56, 0.167, 0, 0, 0.14));
  return g;
}
/** Jack's stone. n 0: being washed, with the bucket. 1: a plant, and flowers in a jar. 2: NOT YET, cut in underneath. 3: the coal. */
function jackStone(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), st = flat('#9aa09a'), dk = flat('#7c827c'), turf = flat('#5a7a3c'), r = rnd(13);
  g.add(P(box(0.86, 1.0, 0.16), st, 0, 0.5, 0), P(box(0.7, 0.14, 0.16), st, 0, 1.07, 0), P(box(0.46, 0.09, 0.16), st, 0, 1.18, 0), P(box(1.04, 0.12, 0.34), dk, 0, 0.06, 0));
  const lines: [string, number, number][] = [['JACK', 74, 96], ['TREGENZA', 48, 158], ['LOST IN THE FOG', 35, 216], ['HE WAS PUNCTUAL', 35, 262]];
  g.add(P(card(0.84, 1.12), picture('sv_jack_' + n, 384, 512, true, (c) => {
    c.clearRect(0, 0, 384, 512); c.textAlign = 'center'; c.textBaseline = 'middle';
    const cut = (t: string, px: number, y: number, fresh = false) => { c.font = serif(px, 'bold'); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillText(t, 193.5, y + 2, 350); c.fillStyle = fresh ? '#eef0e8' : '#2e342e'; c.fillText(t, 192, y, 350); };
    if (n === 0) { c.save(); c.beginPath(); c.rect(0, 60, 384, 452); c.clip(); for (let i = 0; i < 60; i++) { const u = r(), y = 90 + u * 380; c.fillStyle = `rgba(30,44,42,${0.05 + r() * 0.07})`; c.beginPath(); c.ellipse(70 + r() * (110 + 60 * Math.sin(u * 5)), y, 16 + r() * 34, 18 + r() * 46, 0, 0, 7); c.fill(); } for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(30,44,42,0.28)'; c.fillRect(40 + r() * 190, 320 + r() * 60, 3 + r() * 3, 60 + r() * 110); } c.restore(); }
    for (const [t, px, y] of lines) cut(t, px, y); c.fillStyle = '#2e342e'; c.fillRect(132, 186, 120, 2.5);
    if (n === 2) cut('NOT YET', 52, 322, true); if (n === 3) { cut('HE BRINGS', 38, 312, true); cut('THE COAL IN', 38, 354, true); }
  }), 0, 0.61, 0.084));
  for (let i = 0; i < 22; i++) g.add(P(box(0.05, 0.08 + r() * 0.1, 0.03), turf, -0.56 + r() * 1.12, 0.05, (r() < 0.5 ? -0.2 : 0.2) + (r() - 0.5) * 0.08, r() * 2, 0, (r() - 0.5) * 0.4));
  if (n === 0) { g.add(P(cyl(0.17, 0.14, 0.28, 12), M.wood, -0.72, 0.14, 0.42), P(cyl(0.155, 0.155, 0.02, 12), flat('#8ab0b8'), -0.72, 0.275, 0.42), P(cyl(0.178, 0.17, 0.03, 12), flat('#4a4a50'), -0.72, 0.21, 0.42), P(box(0.2, 0.05, 0.14), flat('#d8ccb0'), -0.66, 0.29, 0.5, 0.4), P(box(0.012, 0.26, 0.012), M.darkWood, -0.78, 0.36, 0.4, 0, 0.2, 0.3)); }
  else { g.add(P(cyl(0.07, 0.06, 0.15, 8), flat('#a8c8c4'), 0.5, 0.075, 0.3)); const pet = ['#e8c84a', '#d86a8a', '#f2eee0'].map((c) => flat(c)); for (let i = 0; i < 7; i++) { const x = 0.5 + (r() - 0.5) * 0.18, z = 0.3 + (r() - 0.5) * 0.14, h = 0.245 + r() * 0.14; g.add(P(box(0.014, 0.24, 0.014), turf, (x + 0.5) / 2, h - 0.1, (z + 0.3) / 2, 0, (z - 0.3) * 2, (0.5 - x) * 2), P(box(0.07, 0.05, 0.07), pet[i % 3], x, h + 0.02, z, r() * 2)); } }
  if (n === 1) { g.add(P(cyl(0.15, 0.11, 0.2, 10), flat('#a8583a'), -0.34, 0.14, 0.34)); for (let i = 0; i < 9; i++) { const a = i * 2.4; g.add(P(box(0.05, 0.26 + r() * 0.12, 0.05), i % 2 ? turf : flat('#6f9446'), -0.34 + Math.sin(a) * 0.07, 0.34, 0.34 + Math.cos(a) * 0.07, a, 0.35)); } }
  return g;
}
/** The only coal on Tolmen Moor: a full scuttle, blacked, with its handle polished. */
function scuttle(): THREE.Group {
  const g = new THREE.Group(), blk = flat('#1e2024'), brass = flat('#e0b858'), coal = ['#26262a', '#18181c', '#34343a'].map((c) => flat(c)), r = rnd(5);
  g.add(P(cyl(0.25, 0.17, 0.36, 12), blk, 0, 0.22, 0), P(cyl(0.18, 0.2, 0.05, 12), blk, 0, 0.025, 0), P(box(0.2, 0.05, 0.16), blk, 0, 0.42, 0.26, 0, -0.35), P(cyl(0.258, 0.252, 0.025, 12), brass, 0, 0.385, 0));
  for (let i = 0; i < 18; i++) { const a = r() * 7, d = r() * 0.17; g.add(P(box(0.08 + r() * 0.06, 0.07 + r() * 0.05, 0.08 + r() * 0.05), coal[i % 3], Math.sin(a) * d, 0.41 + (0.17 - d) * 0.5, Math.cos(a) * d, r() * 3, r(), r())); }
  for (const s of [-1, 1]) g.add(P(box(0.022, 0.26, 0.022), brass, s * 0.2, 0.52, 0, 0, 0, s * 0.35)); g.add(P(box(0.34, 0.03, 0.03), brass, 0, 0.64, 0));
  for (let i = 0; i < 16; i++) g.add(P(box(0.12 + r() * 0.1, 0.1 + r() * 0.08, 0.12 + r() * 0.1), coal[i % 3], -0.62 + (r() - 0.5) * 0.44, 0.05 + (i > 9 ? 0.1 : 0), -0.12 + (r() - 0.5) * 0.36, r() * 3));
  return g;
}
/** Jack's second funeral tea: the urn, the cups, most of a cake, and one pasty. */
function teaTable(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), cloth = flat('#ece6d6'), china = flat('#f0ece2'), tea = flat('#8a5a30'), cop = flat('#b8743e'), r = rnd(23);
  g.add(P(box(3.4, 0.08, 0.95), M.wood, 0, 0.78, 0), P(box(3.2, 0.02, 1.0), cloth, 0, 0.83, 0), P(box(3.2, 0.2, 0.015), cloth, 0, 0.74, 0.505), P(box(3.2, 0.2, 0.015), cloth, 0, 0.74, -0.505));
  for (const x of [-1.5, 1.5]) for (const z of [-0.36, 0.36]) g.add(P(box(0.09, 0.76, 0.09), M.darkWood, x, 0.38, z));
  g.add(P(cyl(0.2, 0.23, 0.44, 12), cop, -1.15, 1.1, -0.1), P(cyl(0.12, 0.2, 0.08, 12), cop, -1.15, 1.36, -0.1), P(cyl(0.03, 0.03, 0.06, 8), M.darkWood, -1.15, 1.43, -0.1), P(cyl(0.16, 0.2, 0.05, 12), flat('#6e4422'), -1.15, 0.86, -0.1), P(box(0.05, 0.05, 0.14), flat('#e0b858'), -1.15, 0.98, 0.16), P(box(0.08, 0.02, 0.02), flat('#e0b858'), -1.15, 1.03, 0.2));
  for (let i = 0; i < 9; i++) { const x = -0.72 + i * 0.24 + (r() - 0.5) * 0.06, z = (i % 2 ? 0.28 : -0.26) + (r() - 0.5) * 0.1; g.add(P(cyl(0.075, 0.055, 0.015, 10), china, x, 0.848, z), P(cyl(0.05, 0.035, 0.065, 10), china, x, 0.885, z), P(cyl(0.043, 0.043, 0.004, 10), tea, x, 0.917, z), P(box(0.012, 0.03, 0.035), china, x + 0.055, 0.885, z)); }
  g.add(P(cyl(0.2, 0.15, 0.02, 14), china, 0.12, 0.85, 0.02)); for (let i = 0; i < 5; i++) { const a = i * 0.9; g.add(P(box(0.13, 0.12, 0.11), flat(i % 2 ? '#7a4a26' : '#8a562e'), 0.12 + Math.sin(a) * 0.08, 0.92, 0.02 + Math.cos(a) * 0.08, a)); } g.add(P(box(0.2, 0.012, 0.18), flat('#f4efe2'), 0.12, 0.985, 0.03, 0.4));
  g.add(P(cyl(0.16, 0.12, 0.02, 12), china, 1.2, 0.85, 0.05), P(box(0.24, 0.08, 0.13), flat('#c8924a'), 1.2, 0.9, 0.05, 0.3), P(box(0.24, 0.03, 0.03), flat('#a8722e'), 1.2, 0.945, 0.05, 0.3));
  return g;
}

export function serraFurniture(M: PropMaterials, item: string, n: number): THREE.Group | null {
  if (item.startsWith('sv_ex_')) return exProp(M, item, n);
  switch (item) {
    case 'sv_board': return board(M, n);
    case 'sv_graves': return graves(M);
    case 'sv_shoes': return shoes();
    case 'sv_chalk': return chalk();
    case 'sv_ropes': return ropes(M);
    case 'sv_man': return man(M, n);
    case 'sv_bag': return bag();
    case 'sv_wall': return wall(M, n);
    case 'sv_garden': return garden(M);
    case 'sv_supper': return supper(M);
    case 'sv_scale': return scale(M, n);
    case 'sv_sack': return sack();
    case 'sv_wedwheel': return wedWheel(M);
    case 'sv_wedplank': return wedPlank(M);
    case 'sv_wedscale': return wedScale();
    case 'sv_ropecot': return ropeCot(M);
    case 'sv_barrow': return barrow(M);
    case 'sv_kbench': return keptBench(M, n);
    case 'sv_kettle': return kettle(n);
    case 'sv_boatbook': return boatBook(M);
    case 'sv_goodcoat': return goodCoat(M);
    case 'sv_jackstone': return jackStone(M, n);
    case 'sv_scuttle': return scuttle();
    case 'sv_teatable': return teaTable(M);
    case 'sv_dog': return biscuit();
    case 'sv_feast': return feast(M, n);
    case 'sv_plate': return plate(M);
    case 'sv_scratch': return scratch();
    case 'sv_number': return number(n);
    case 'sv_loantree': return loanTree(M, n);
    case 'sv_ribs': return ribs(M);
    default: return saltFurniture(M, item, n);
  }
}
