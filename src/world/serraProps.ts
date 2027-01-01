import * as THREE from 'three';
import { GRAVE_ROWS, graveX, YARD_WALL } from '../data/serraPeople';
import { P, card, picture, rnd } from './guildProps';
import { box, cyl, flat, type PropMaterials } from './props';

// What Stair's list and the Landing's second of May turn on (data/content/serraPeople.ts): the graves by the chapel, the
// list on its board, eleven pairs of shoes, two lines of chalk, seven ropes, and a young man in his best coat. Asked for by
// name through furniture() ('sv_…').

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

export function serraFurniture(M: PropMaterials, item: string, n: number): THREE.Group | null {
  switch (item) {
    case 'sv_board': return board(M, n);
    case 'sv_graves': return graves(M);
    case 'sv_shoes': return shoes();
    case 'sv_chalk': return chalk();
    case 'sv_ropes': return ropes(M);
    case 'sv_man': return man(M, n);
    case 'sv_bag': return bag();
    default: return null;
  }
}
