import * as THREE from 'three';
import { box, cyl, flat, type PropMaterials } from './props';

// The things in the Guilds' other houses that their stories turn on (data/content/guildHouses.ts): nine practice swords
// hung in order of length, eleven years of rent in chalk, Peder's eleven drawings, the warm step, a doorstone with the
// lifting mark in it. Asked for by name through furniture() ('gh_…').

export const P = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0): THREE.Mesh => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m;
};
export const rnd = (seed: number) => { let a = seed * 7919 + 13; return () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }; };

const pics = new Map<string, THREE.MeshLambertMaterial>();
/** A picture drawn once and shared by everything that wears it. `clear`: only the marks show, on whatever's behind them. */
export function picture(key: string, w: number, h: number, clear: boolean, draw: (x: CanvasRenderingContext2D) => void): THREE.MeshLambertMaterial {
  let m = pics.get(key);
  if (!m) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d')!);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    m = new THREE.MeshLambertMaterial({ map: t, ...(clear ? { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } : {}) });
    pics.set(key, m);
  }
  return m;
}
export const card = (w: number, h: number) => new THREE.PlaneGeometry(w, h);

/** Nine wooden practice swords on a rail, shortest to longest, greased; and by the shortest, six notches up the post. */
function swords(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), ash = flat('#b98a52'), pale = flat('#e2c48e'), grip = flat('#4a2e22');
  for (const x of [-1.5, 1.5]) g.add(P(box(0.14, 2.3, 0.14), M.darkWood, x, 1.15, 0.12));
  g.add(P(box(3.14, 0.12, 0.12), M.darkWood, 0, 2.02, 0.12), P(box(3.14, 0.1, 0.1), M.darkWood, 0, 0.16, 0.12));
  for (let i = 0; i < 9; i++) {
    const x = -1.2 + i * 0.3, len = 0.62 + i * 0.115, top = 1.86;
    g.add(P(cyl(0.018, 0.018, 0.14, 5), M.iron, x, 2.0, 0.22, 0, Math.PI / 2));
    g.add(P(box(0.05, 0.22, 0.05), grip, x, top, 0.24), P(box(0.07, 0.06, 0.07), ash, x, top + 0.13, 0.24), P(box(0.22, 0.045, 0.06), ash, x, top - 0.13, 0.24));
    g.add(P(box(0.072, len, 0.03), i % 2 ? ash : pale, x, top - 0.15 - len / 2, 0.24), P(box(0.05, 0.05, 0.028), i % 2 ? ash : pale, x, top - 0.15 - len, 0.24, 0, 0, Math.PI / 4));
  }
  for (let i = 0; i < 6; i++) g.add(P(box(0.1, 0.022, 0.03), pale, -1.5, 0.72 + i * 0.11, 0.185));
  return g;
}

const WORK = ['Floor, oiled.', 'Swords, nine, greased.', 'Two slates, N side.', 'Stair, third tread.', 'Floor. Twice. (Goat.)', 'Gutter cleared.', 'Floor, oiled.', 'Swords, nine.', 'Window, putty.', 'Chimney swept. J.B.', 'Floor. Swords.', 'Rats. Four.', 'Lock, new spring.', 'Floor, oiled.', 'Roof, lead, 1 yd.', 'Swords. Zacky did.', 'Floor. Baby came.', 'Floor, oiled.', 'Snow off the roof.', 'Swords, nine.', 'Door, rehung.'];
/** The rent: a boarded wall with a line of chalk for every week of eleven years, in four hands. */
function tally(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), board = flat('#2c2822');
  g.add(P(box(3.5, 2.7, 0.08), board, 0, 1.42, 0.05));
  for (const y of [0.05, 2.8]) g.add(P(box(3.66, 0.1, 0.14), M.darkWood, 0, y, 0.07));
  for (const x of [-1.78, 1.78]) g.add(P(box(0.1, 2.8, 0.14), M.darkWood, x, 1.42, 0.07));
  const chalk = picture('tally', 1024, 768, true, (x) => {
    const r = rnd(11), HANDS = ['italic 17px Georgia, serif', '18px Georgia, serif', 'bold 16px "Comic Sans MS", cursive', '16px "Courier New", monospace'];
    x.textBaseline = 'middle';
    for (let col = 0; col < 5; col++) for (let row = 0; row < 41; row++) {
      if (col === 4 && row > 33) break;
      x.save(); x.translate(18 + col * 202 + r() * 8, 14 + row * 18.2); x.rotate((r() - 0.5) * 0.035);
      x.font = HANDS[Math.floor((col * 41 + row) / 48 + r() * 0.7) % 4];
      x.fillStyle = `rgba(236,232,220,${0.5 + col * 0.07 + r() * 0.15})`;
      x.fillText(WORK[Math.floor(r() * WORK.length)], 0, 0, 186); x.restore();
    }
  });
  g.add(P(card(3.4, 2.6), chalk, 0, 1.42, 0.1));
  return g;
}
/** What Hannibal writes under it at the end. */
function captainCame(): THREE.Group {
  const g = new THREE.Group();
  g.add(P(card(0.68, 0.34), picture('came', 256, 128, true, (x) => { x.fillStyle = '#fffdf4'; x.font = 'bold 40px Georgia, serif'; x.textBaseline = 'middle'; x.rotate(-0.03); x.fillText('Captain came.', 2, 64, 250); }), 1.3, 0.3, 0.11));
  return g;
}

/** A pell in a sack: a stuffed figure on a post to hit, patched where it's been hit most. */
function dummy(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), sack = flat('#b39a6a'), patch = flat('#8a6a42'), straw = flat('#dcc070');
  for (const r of [0, Math.PI / 2]) g.add(P(box(1, 0.1, 0.14), M.darkWood, 0, 0.05, 0, r));
  g.add(P(cyl(0.07, 0.08, 1.9, 8), M.wood, 0, 0.95, 0), P(cyl(0.27, 0.22, 0.72, 9), sack, 0, 1.18, 0), P(cyl(0.16, 0.15, 0.3, 8), sack, 0, 1.72, 0));
  for (const y of [0.9, 1.2, 1.5]) g.add(P(cyl(0.275, 0.275, 0.04, 9), M.rope, 0, y, 0));
  g.add(P(cyl(0.05, 0.05, 1.25, 7), M.wood, 0, 1.42, 0, 0, 0, Math.PI / 2));
  for (const s of [-1, 1]) { g.add(P(cyl(0.1, 0.09, 0.42, 7), sack, s * 0.42, 1.42, 0, 0, 0, Math.PI / 2)); for (let i = 0; i < 5; i++) g.add(P(box(0.02, 0.15, 0.02), straw, s * 0.67, 1.4 + (i - 2) * 0.025, (i - 2) * 0.03, 0, 0, s * (1.2 + i * 0.16))); }
  g.add(P(box(0.2, 0.22, 0.03), patch, 0.06, 1.3, 0.25, 0, 0, 0.1), P(box(0.14, 0.15, 0.03), flat('#7a2a24'), -0.08, 1.08, 0.24, 0, 0, -0.14));
  for (let i = 0; i < 7; i++) g.add(P(box(0.02, 0.17, 0.02), straw, Math.cos(i * 0.9) * 0.1, 1.9, Math.sin(i * 0.9) * 0.1, 0, Math.sin(i * 0.9) * 0.5, -Math.cos(i * 0.9) * 0.5));
  return g;
}

/** The lifting mark: a ring on three strokes with a rising arrow in it. `n` 1 to 11: each done faster and lighter than the last. */
function liftingMark(x: CanvasRenderingContext2D, cx: number, cy: number, R: number, n: number, ink: string): void {
  const r = rnd(n + 3), rush = (n - 1) / 10, j = () => (r() - 0.5) * R * 0.16 * rush;
  x.strokeStyle = ink; x.lineCap = 'round'; x.lineWidth = R * (0.13 - 0.075 * rush);
  const line = (...p: number[]) => { x.beginPath(); for (let i = 0; i < p.length; i += 2) x[i ? 'lineTo' : 'moveTo'](cx + p[i] * R + j(), cy + p[i + 1] * R + j()); x.stroke(); };
  x.beginPath(); x.arc(cx + j(), cy - R * 0.1 + j(), R * 0.62, -1.2, -1.2 + Math.PI * (2 - rush * 0.45)); x.stroke();
  line(0, 0.3, 0, -0.55); line(-0.28, -0.25, 0, -0.55, 0.28, -0.25);
  for (let k = 0; k < (n > 8 ? 2 : 3); k++) line(-0.6 + k * 0.06, 0.66 + k * 0.16, 0.6 - k * 0.06 - rush * 0.25, 0.66 + k * 0.16);
  if (n < 5) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; x.beginPath(); x.arc(cx + Math.cos(a) * R * 0.8, cy - R * 0.1 + Math.sin(a) * R * 0.8, R * 0.035, 0, 7); x.stroke(); }
}
function drawing(n: number): THREE.Group {
  const g = new THREE.Group(), i = Math.max(1, Math.min(11, n));
  const geo = card(0.62, 0.76), uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let k = 0; k < 4; k++) uv.setX(k, (uv.getX(k) + i - 1) / 11);
  g.add(P(geo, picture('drawings', 11 * 128, 160, false, (x) => {
    for (let k = 1; k <= 11; k++) {
      const x0 = (k - 1) * 128; x.fillStyle = k % 2 ? '#e6dabd' : '#eadfc6'; x.fillRect(x0, 0, 128, 160);
      const r = rnd(k); for (let s = 0; s < 26; s++) { x.fillStyle = `rgba(40,38,40,${r() * 0.07})`; x.beginPath(); x.arc(x0 + 20 + r() * 88, 20 + r() * 120, 3 + r() * 9, 0, 7); x.fill(); }
      liftingMark(x, x0 + 64, 76, 44, k, 'rgba(34,32,36,0.92)');
      x.fillStyle = 'rgba(34,32,36,0.8)'; x.font = '15px Georgia, serif'; x.fillText(String(k), x0 + 104, 148);
    }
  }), 0, 0, 0.02, 0, 0, ((i * 37) % 7 - 3) * 0.012));
  g.add(P(box(0.035, 0.035, 0.03), flat('#5a5a60'), 0, 0.35, 0.035));
  return g;
}

/** The warm step: a doorstone two hundred years of boots have dished, and the mark in it: two cups, and a line from one to the other. */
function warmStep(M: PropMaterials): THREE.Group {
  const g = new THREE.Group();
  g.add(P(box(2.3, 0.22, 0.86), M.stone, 0, 0.11, 0), P(box(2.16, 0.08, 0.74), flat('#a89e90'), 0, 0.25, 0));
  g.add(P(card(1.5, 0.6), picture('step', 320, 128, true, (x) => {
    for (const [c, w, o] of [['rgba(44,38,34,0.85)', 9, 0], ['rgba(226,214,196,0.5)', 3, 4]] as const) {
      x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round';
      x.beginPath(); x.arc(70, 50 + o, 36, 0.1, Math.PI - 0.1); x.stroke(); x.beginPath(); x.arc(250, 50 + o, 36, 0.1, Math.PI - 0.1); x.stroke();
      x.beginPath(); x.moveTo(108, 62 + o); x.bezierCurveTo(140, 26 + o, 180, 98 + o, 212, 62 + o); x.stroke();
    }
  }), 0, 0.3, 0, 0, -Math.PI / 2));
  return g;
}
/** Born at seven months, asleep in a shawl, which hangs over the edge of the step and has frozen there. */
function baby(): THREE.Group {
  const g = new THREE.Group(), wool = flat('#d8cdb8'), wool2 = flat('#c4b59a'), skin = flat('#f0b8a0'), frost = flat('#eef4f8');
  g.add(P(box(0.66, 0.04, 0.58), wool2, 0, 0.02, -0.03), P(box(0.5, 0.26, 0.03), wool2, 0.04, -0.09, -0.315), P(box(0.5, 0.06, 0.036), frost, 0.04, -0.2, -0.315));
  const body = P(cyl(0.13, 0.09, 0.42, 9), wool, 0.06, 0.15, 0, 0, 0, Math.PI / 2); g.add(body);
  for (const x of [0, 0.13]) g.add(P(cyl(0.136, 0.13, 0.03, 9), wool2, x, 0.15, 0, 0, 0, Math.PI / 2));
  g.add(P(new THREE.SphereGeometry(0.125, 10, 8), wool, -0.2, 0.16, 0), P(new THREE.SphereGeometry(0.1, 10, 8), skin, -0.2, 0.2, -0.02), P(box(0.01, 0.01, 0.03), flat('#a85a54'), -0.155, 0.286, -0.02), P(box(0.018, 0.012, 0.018), flat('#e8a890'), -0.19, 0.3, -0.02), P(box(0.008, 0.008, 0.03), flat('#6a4a3a'), -0.222, 0.294, -0.06), P(box(0.008, 0.008, 0.03), flat('#6a4a3a'), -0.222, 0.294, 0.02));
  return g;
}
/** And where it was. */
function stepHole(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), earth = flat('#3a2c20');
  g.add(P(box(2.3, 0.03, 0.86), earth, 0, 0.015, 0));
  for (const [x, z, w, d] of [[0, 0.44, 2.44, 0.1], [0, -0.44, 2.44, 0.1], [1.2, 0, 0.1, 0.9], [-1.2, 0, 0.1, 0.9]]) g.add(P(box(w, 0.07, d), flat('#5a4632'), x, 0.035, z));
  g.add(P(box(0.3, 0.1, 0.2), M.stone, -0.7, 0.06, 0.1, 0.5), P(box(0.2, 0.08, 0.16), M.stone, 0.5, 0.05, -0.16, 1.1));
  return g;
}

/** A doorstone on the Low Rows, a hand's breadth out of the paving, with the lifting mark in it (`n`: which one he cut). */
function doorstone(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group();
  g.add(P(box(1.5, 0.12, 0.78), M.stone, 0, 0.16, 0), P(box(1.4, 0.05, 0.68), flat('#b0a694'), 0, 0.235, 0), P(box(1.44, 0.1, 0.72), flat('#4a3c2c'), 0, 0.05, 0));
  g.add(P(card(0.62, 0.62), picture('stone' + n, 128, 128, true, (x) => liftingMark(x, 64, 62, 50, n, 'rgba(36,34,38,0.9)')), 0, 0.266, 0, 0, -Math.PI / 2));
  return g;
}

/** A boatman's oar pegs, with no oars on them: a coin in a twist of grey cord. */
function oarPegs(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), grey = flat('#8a8a84');
  for (const x of [-0.9, 0.9]) g.add(P(box(0.12, 1.5, 0.12), M.darkWood, x, 0.75, 0), P(cyl(0.03, 0.03, 0.32, 6), M.wood, x, 1.3, 0.16, 0, Math.PI / 2 - 0.3), P(cyl(0.03, 0.03, 0.32, 6), M.wood, x, 0.8, 0.16, 0, Math.PI / 2 - 0.3));
  g.add(P(box(1.92, 0.1, 0.1), M.darkWood, 0, 1.46, 0), P(box(0.02, 0.26, 0.02), grey, -0.9, 1.2, 0.27), P(cyl(0.05, 0.05, 0.015, 10), flat('#e0b94a'), -0.9, 1.05, 0.27, 0, Math.PI / 2), P(box(0.07, 0.05, 0.05), grey, -0.9, 1.12, 0.27));
  return g;
}

/** A quilt over a line, for a wall between one family and the next. */
function screen(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), C = [['#8a3a34', '#d8c8a4'], ['#3a5a7a', '#c8b07a'], ['#4a6a44', '#e0d4b4'], ['#7a4a6a', '#d8c090']][n % 4].map((c) => flat(c));
  for (const x of [-1.2, 1.2]) g.add(P(box(0.07, 2.1, 0.07), M.wood, x, 1.05, 0));
  g.add(P(cyl(0.015, 0.015, 2.4, 5), M.rope, 0, 2.02, 0, 0, 0, Math.PI / 2));
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) g.add(P(box(0.36, 0.34, 0.03 + (i % 2) * 0.012), C[(i + j) % 2], -0.9 + i * 0.36, 1.84 - j * 0.34, Math.sin(i * 1.3) * 0.035));
  return g;
}

/** A plain kitchen chair, four legs and a ladder back: the only one in Ximo's shop that had them all. */
function kitchenChair(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), rush = flat('#c8a860'), rush2 = flat('#b08e4a');
  for (const x of [-0.2, 0.2]) { g.add(P(box(0.05, 0.46, 0.05), M.wood, x, 0.23, 0.2), P(box(0.05, 1.05, 0.05), M.wood, x, 0.52, -0.2, 0, -0.05)); g.add(P(box(0.035, 0.035, 0.38), M.wood, x, 0.2, 0)); }
  g.add(P(box(0.4, 0.035, 0.035), M.wood, 0, 0.16, 0.2), P(box(0.48, 0.05, 0.46), rush, 0, 0.47, 0), P(box(0.26, 0.012, 0.24), rush2, 0, 0.5, 0));
  for (const y of [0.64, 0.79, 0.95]) g.add(P(box(0.36, 0.07, 0.025), M.wood, 0, y, -0.205 - (y - 0.5) * 0.05, 0, -0.05));
  return g;
}

/** The lane's rota, chalked on a slate by the door. */
function rota(M: PropMaterials): THREE.Group {
  const g = new THREE.Group();
  g.add(P(box(0.56, 0.74, 0.04), M.wood, 0, 0, 0.02));
  g.add(P(card(0.48, 0.66), picture('rota', 192, 264, false, (x) => {
    x.fillStyle = '#2a2e32'; x.fillRect(0, 0, 192, 264); x.fillStyle = '#eeeade'; x.font = 'bold 20px Georgia, serif'; x.fillText('THE STEP', 46, 28);
    x.font = '17px Georgia, serif';
    ['8  Jenifer', '9  Mrs Vine', '10  Mr Penny', '11  the twins', '12  Toll Office', '1  Dog', '2  Mrs Vine', '3  the smith', '4  Dog'].forEach((t, i) => x.fillText(t, 20, 58 + i * 23));
  }), 0, 0, 0.045));
  return g;
}

export function guildFurniture(M: PropMaterials, item: string, n: number): THREE.Group | null {
  switch (item) {
    case 'gh_swords': return swords(M);
    case 'gh_tally': return tally(M);
    case 'gh_came': return captainCame();
    case 'gh_dummy': return dummy(M);
    case 'gh_drawing': return drawing(n);
    case 'gh_step': return warmStep(M);
    case 'gh_baby': return baby();
    case 'gh_hole': return stepHole(M);
    case 'gh_doorstone': return doorstone(M, n);
    case 'gh_oarpegs': return oarPegs(M);
    case 'gh_screen': return screen(M, n);
    case 'gh_chair': return kitchenChair(M);
    case 'gh_rota': return rota(M);
    default: return null;
  }
}
