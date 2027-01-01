import * as THREE from 'three';
import { P, card, picture, rnd } from './guildProps';
import { box, cyl, flat, type PropMaterials } from './props';

// What's about Serra's three far places (world/serraSteads.ts, data/serraSteads.ts): asked for by name through furniture() ('wr_…').

const PI = Math.PI;
const ball = (r: number, a = 12, b = 9) => new THREE.SphereGeometry(r, a, b);
type V = [number, number, number];
/** A bar from one point to another. */
function bar(a: V, b: V, r: number, mat: THREE.Material, seg = 6): THREE.Mesh {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), m = new THREE.Mesh(cyl(r, r, d.length(), seg), mat);
  m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m;
}
const egg = (mat: THREE.Material, x: number, y: number, z: number, a: number, b: number, c: number, seg = 14): THREE.Mesh => { const m = P(ball(1, seg, Math.round(seg * 0.7)), mat, x, y, z); m.scale.set(a, b, c); return m; };
/** Rock: cut in faces, like the blocks it lives among, and not a ball. */
const rock = (c: string) => flat(c, { flatShading: true });
const lump = (mat: THREE.Material, x: number, y: number, z: number, a: number, b: number, c: number): THREE.Mesh => { const m = P(new THREE.IcosahedronGeometry(1, 1), mat, x, y, z); m.scale.set(a, b, c); return m; };
function words(key: string, w: number, h: number, lines: [string, number][], ink: string, font = 'Georgia, serif'): THREE.MeshLambertMaterial {
  return picture(key, w, h, true, (c) => {
    c.clearRect(0, 0, w, h); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; const sum = lines.reduce((s, l) => s + l[1], 0); let y = (h - sum * 1.18) / 2;
    for (const [t, px] of lines) { c.font = `bold ${px}px ${font}`; c.fillText(t, w / 2, y + px * 0.59, w * 0.94); y += px * 1.18; }
  });
}

// ---------------------------------------------------------------- Signs, for all three

const SIGNS: [[string, number][], string][] = [
  [[['THE WARM SAND', 66], ['Backs, Knees and Temper', 40]], '#f0e8d4'],
  [[['RESERVED', 92], ['(his wife knows)', 34]], '#f0e8d4'],
  [[['EMBER', 92], ['Please do not pat', 40]], '#f0e8d4'],
  [[['MRS. TOLLIVER', 70], ['Proprietor', 44]], '#f0e8d4'],
  [[['E. BATT', 96], ['Twenty Acres', 42]], '#f0e8d4'],
  [[['TOLLIVER & TOLLIVER', 48], ['and E. Batt', 48]], '#f0e8d4'],
  [[['LEFTS', 110]], '#f0e8d4'],
  [[['WE ARE SHUT', 76]], '#f0e8d4'],
  [[['PAIRS', 110], ['2 marks', 44]], '#f0e8d4'],
];
/** A notice on a post, looking along +z. */
function notice(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), s = SIGNS[n] ?? SIGNS[0];
  g.add(P(box(0.11, 1.7, 0.11), M.darkWood, 0, 0.85, -0.07), P(box(1.5, 0.9, 0.05), M.wood, 0, 1.4, 0), P(card(1.4, 0.8), words('wr_sign' + n, 448, 256, s[0], s[1]), 0, 1.4, 0.03));
  return g;
}

// ---------------------------------------------------------------- The Warm Sand

const SAND = '#35353a', HIDE = '#8a8078', HIDE2 = '#766c66';
/** What's under the sand: 0 elbow, 1 knee, 2 toe. Under 3 it's only where the ground's a bit high; from 3 up somebody's dug. */
function limb(n: number): THREE.Group {
  const g = new THREE.Group(), k = n % 3, sand = rock(SAND), hide = rock(HIDE), crack = rock(HIDE2);
  if (n < 3) { g.add(lump(sand, 0, 0, 0, k === 2 ? 1.1 : 1.6, 0.34, k === 2 ? 0.9 : 1.2)); return g; }
  // (the sand that's come out, thrown up on two sides)
  for (const [x, z, a] of [[-1.9, 0.6, 1], [1.8, -0.8, 0.9], [0.3, 1.8, 1.1], [-0.6, -1.7, 0.8]] as const) g.add(lump(sand, x, 0, z, a, 0.42 * a, a * 0.8));
  if (k === 0) { g.add(lump(hide, 0, 0.25, 0, 1.25, 0.75, 0.8), lump(crack, 0.1, 0.72, 0, 0.5, 0.32, 0.42)); for (let i = 0; i < 5; i++) g.add(P(box(0.02, 0.02, 0.5), crack, -0.5 + i * 0.22, 0.9 - Math.abs(i - 2) * 0.06, 0, 0.3)); g.add(P(cyl(0.05, 0.11, 0.1, 9), flat('#d8d0c0'), -0.7, 0.86, 0.25)); }
  else if (k === 1) {
    g.add(lump(hide, 0, 0.2, 0, 1.45, 1.05, 1.25), lump(crack, 0, 0.95, -0.35, 0.75, 0.35, 0.5));
    // (hopscotch, scratched on by somebody who'll be about sixty)
    for (let i = 0; i < 5; i++) for (const s of i % 2 ? [-1, 1] : [0]) { const x = -0.72 + i * 0.34, z = 0.3 + s * 0.17, y = 0.2 + 1.05 * Math.sqrt(Math.max(0, 1 - (x / 1.45) ** 2 - (z / 1.25) ** 2)); const m = P(box(0.28, 0.015, 0.28), flat('#cfc6b6'), x, y + 0.012, z), up = new THREE.Vector3(x / 2.1, (y - 0.2) / 1.1, z / 1.56).normalize(); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up); g.add(m); const q = P(box(0.22, 0.02, 0.22), hide, x, y + 0.016, z); q.quaternion.copy(m.quaternion); g.add(q); }
  } else { g.add(lump(hide, 0, 0.2, 0, 0.62, 0.72, 0.85), P(box(0.8, 0.1, 0.5), flat('#b8ac98'), 0, 0.78, -0.35, 0, 0.5), lump(hide, 0.95, 0.05, 0.12, 0.45, 0.5, 0.62)); g.add(lump(flat('#4a6a4a'), -0.4, 0.5, 0.45, 0.2, 0.06, 0.16)); }
  return g;
}
/** Patted down round a neck. n picks what's been left beside it: a glass with a straw, a slice of melon, a book face down; 5 nothing, he's never asked. */
function collar(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), r = rnd(n + 5), sand = flat(SAND); g.add(egg(sand, 0, -0.02, 0, 0.56, 0.13, 0.52)); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; g.add(egg(sand, Math.cos(a) * 0.42, 0.02, Math.sin(a) * 0.4, 0.15 + r() * 0.05, 0.09, 0.14, 8)); }
  for (const q of [0.66, 0.84]) g.add(P(new THREE.TorusGeometry(q, 0.018, 4, 26), flat('#45454c'), 0, 0.008, 0, 0, PI / 2)); // (raked)
  if (n === 0 || n === 3) g.add(P(cyl(0.07, 0.055, 0.2, 10), flat('#e0a83a', { transparent: true, opacity: 0.8 }), 0.75, 0.1, 0.35), bar([0.75, 0.1, 0.35], [0.82, 0.33, 0.37], 0.01, flat('#e8e0d0')), P(cyl(0.06, 0.06, 0.012, 10), flat('#e8d04a'), 0.69, 0.21, 0.35, 0, 0, PI / 2));
  if (n === 1 || n === 4) { const m = P(cyl(0.2, 0.2, 0.05, 16), flat('#4a8a4a'), 0.75, 0.02, 0.3); g.add(m, P(cyl(0.17, 0.17, 0.055, 16), flat('#d8503e'), 0.75, 0.022, 0.3)); for (let i = 0; i < 5; i++) g.add(P(box(0.02, 0.01, 0.03), flat('#1a1210'), 0.75 + Math.cos(i * 1.3) * 0.09, 0.052, 0.3 + Math.sin(i * 1.3) * 0.09)); }
  if (n === 2) { g.add(P(box(0.16, 0.02, 0.24), flat('#7a3a4a'), 0.64, 0.09, 0.3, 0, 0, 0.6), P(box(0.16, 0.02, 0.24), flat('#7a3a4a'), 0.77, 0.09, 0.3, 0, 0, -0.6)); } void M; return g;
}
/** Up to her room over the sty: a door, a landing you couldn't swing a pig on, and a ladder. It's on a wall that looks along +x. */
function loft(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(); g.add(P(box(0.08, 1.85, 0.95), M.wood, 0.04, 3.95, 0), P(box(0.1, 0.1, 1.1), M.darkWood, 0.06, 4.9, 0), P(ball(0.05), M.iron, 0.11, 3.9, 0.3), P(box(0.9, 0.09, 1.3), M.wood, 0.45, 2.96, 0)); for (const s of [-1, 1]) { g.add(P(box(0.1, 1.95, 0.1), M.darkWood, 0.05, 3.95, s * 0.53), bar([0.03, 2.2, s * 0.55], [0.8, 2.92, s * 0.55], 0.05, M.darkWood), bar([0.95, 3, s * 0.26], [1.5, 0, s * 0.26], 0.045, M.wood), bar([0.86, 3, s * 0.6], [0.86, 3.8, s * 0.6], 0.035, M.wood)); }
  for (let i = 1; i < 9; i++) g.add(bar([1.5 - i * 0.0611, i * 0.335, -0.26], [1.5 - i * 0.0611, i * 0.335, 0.26], 0.03, M.wood)); return g;
}
/** Ember, who's two days old: a mountain, about up to your knee. */
function little(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), rock = flat('#3a3232'), hot = flat('#ff8a3a', { emissive: new THREE.Color('#ff6a1a'), emissiveIntensity: 0.9 });
  g.add(P(cyl(0.16, 0.78, 0.72, 9), rock, 0, 0.36, 0), P(cyl(0.2, 0.17, 0.08, 9), rock, 0, 0.74, 0), P(cyl(0.14, 0.14, 0.03, 9), hot, 0, 0.775, 0));
  for (const [a, l] of [[0.6, 0.5], [2.4, 0.36], [4.4, 0.58]] as const) g.add(bar([Math.cos(a) * 0.17, 0.74, Math.sin(a) * 0.17], [Math.cos(a) * (0.17 + l * 0.62), 0.74 - l * 0.98, Math.sin(a) * (0.17 + l * 0.62)], 0.032, hot));
  g.add(egg(flat('#e8e4dc'), 0.12, 0.98, 0, 0.1, 0.08, 0.1), egg(flat('#e8e4dc'), 0.2, 1.14, 0.03, 0.14, 0.11, 0.13), egg(flat('#e8e4dc'), 0.24, 1.34, -0.02, 0.19, 0.14, 0.17));
  // (a sunhat, a ring of shells, and what used to be a towel)
  for (let i = 0; i < 13; i++) { const a = i / 13 * PI * 2; g.add(P(cyl(0.03, 0.07, 0.07, 7), flat(['#e8dcc8', '#d8b8a0', '#c8d0c8'][i % 3]), Math.cos(a) * 1.05, 0.035, Math.sin(a) * 1.05)); }
  g.add(P(box(0.8, 0.02, 0.5), flat('#b85a4a'), 1.35, 0.02, 0.5, 0.5), P(cyl(0.2, 0.2, 0.025, 10), flat('#1a1614'), 1.25, 0.022, 0.4), P(cyl(0.15, 0.15, 0.03, 10), flat(SAND), 1.25, 0.022, 0.4)); void M;
  return g;
}
/** Where he was. */
function hole(): THREE.Group {
  const g = new THREE.Group(), r = rnd(31); g.add(P(cyl(1.15, 1.15, 0.03, 20), flat('#14100f'), 0, 0.015, 0)); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; g.add(egg(flat(i % 3 ? SAND : '#3a3535'), Math.cos(a) * 1.35, 0.02, Math.sin(a) * 1.35, 0.42 + r() * 0.15, 0.2 + r() * 0.16, 0.38, 9)); } return g;
}
/** The old gentleman, sat down by his wife with his back to her: about as high as a church. He looks along +z. */
function giant(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), hide = rock('#5e5652'), lit = rock('#6e6560'), dark = rock('#443e3c'), beard = rock('#a89e90'), sand = rock(SAND), moss = rock('#4e6a3a'), eye = flat('#ffb04a', { emissive: new THREE.Color('#ff9a2a'), emissiveIntensity: 0.9 });
  g.add(lump(dark, 0, 1.5, -0.5, 4.2, 2.6, 3.2), lump(hide, 0, 5, -0.9, 3.5, 4, 2.6), lump(lit, 0, 7.3, -0.8, 3.9, 1.7, 2.2));
  for (const s of [-1, 1]) {
    g.add(bar([s * 1.9, 1.5, 0.5], [s * 2.3, 4.3, 4], 1.05, hide, 10), lump(lit, s * 2.3, 4.5, 4.1, 1.25, 1.15, 1.2), bar([s * 2.3, 4.2, 4.2], [s * 2.2, 0.5, 5], 0.9, hide, 10), lump(dark, s * 2.2, 0.5, 5.8, 1, 0.75, 1.7));
    g.add(bar([s * 3.5, 7.2, -0.5], [s * 4.4, 4.5, 1.6], 0.85, hide, 10), lump(lit, s * 4.4, 4.5, 1.6, 0.95, 0.95, 0.95), bar([s * 4.4, 4.5, 1.6], [s * 2.5, 5.5, 4], 0.72, hide, 10), lump(lit, s * 2.4, 5.9, 4.2, 0.85, 0.5, 0.9));
  }
  // His head, a bit on one side: he's listening
  const h = new THREE.Group(); h.add(lump(lit, 0, 0, 0, 1.75, 1.95, 1.65), lump(hide, 0, -0.15, 1.6, 0.42, 0.62, 0.42), lump(beard, 0, -1.3, 0.8, 1.35, 1.35, 1), lump(beard, 0, -2.3, 0.95, 0.75, 0.9, 0.6)); for (const s of [-1, 1]) h.add(lump(dark, s * 0.68, 0.35, 1.36, 0.42, 0.3, 0.2), egg(eye, s * 0.68, 0.31, 1.47, 0.24, 0.13, 0.13), P(box(0.85, 0.2, 0.3), beard, s * 0.7, 0.78, 1.38, 0, 0, s * 0.14), lump(hide, s * 1.75, 0, 0, 0.3, 0.55, 0.42));
  h.add(P(cyl(0.1, 0.26, 0.24, 9), flat('#e0d8c8'), 0.5, -0.95, 1.6, 0, PI / 2 - 0.2), lump(sand, 0, 1.65, -0.1, 1.45, 0.55, 1.35), lump(moss, -0.7, 1.95, -0.3, 0.7, 0.3, 0.6)); h.position.set(0, 10.1, 0.1); h.rotation.set(-0.06, 0.32, 0.16); g.add(h);
  // (there's still some beach on him: a parasol, and a towel that Clotilde had got fond of)
  g.add(lump(sand, -2.6, 8.7, -0.8, 1.3, 0.35, 1.2), bar([-2.8, 8.8, -0.7], [-3.1, 11, -0.8], 0.05, M.wood), P(new THREE.ConeGeometry(1.1, 0.5), flat('#c8604a'), -3.1, 11.1, -0.8), P(box(1.3, 0.05, 1.8), flat('#e8dcc0'), 2.7, 8.95, -0.5, 0.2, 0, -0.22), lump(moss, 1.6, 8.5, -1.9, 1.4, 0.5, 0.9)); return g;
}
/** Towels, folded: n 0 as they should be; 1 with a stove lit under, that nobody's to know about. */
function towels(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), T = ['#e8dcc0', '#c8704a', '#7a9a9a', '#e8dcc0', '#b85a4a'];
  for (const y of [0.55, 1.1, 1.65]) g.add(P(box(1.7, 0.05, 0.5), M.wood, 0, y, 0)); for (const s of [-1, 1]) for (const z of [-0.22, 0.22]) g.add(P(box(0.07, 1.75, 0.07), M.darkWood, s * 0.84, 0.87, z));
  for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) for (let j = 0; j < (r === 2 ? 2 : 3); j++) g.add(P(box(0.46, 0.1, 0.4), flat(T[(i * 2 + j + r) % 5]), -0.55 + i * 0.55, 0.63 + r * 0.55 + j * 0.105, 0));
  if (n) g.add(P(box(0.8, 0.34, 0.4), M.iron, 0, 0.19, 0), P(box(0.3, 0.14, 0.02), flat('#ff8a3a', { emissive: new THREE.Color('#ff6a1a'), emissiveIntensity: 0.9 }), 0, 0.2, 0.21)); return g;
}

// ---------------------------------------------------------------- Twenty Acres

/** Him and her, in oils, hung where you'd look: its own foot's the floor. It looks along +z. */
function portrait(M: PropMaterials): THREE.Group {
  const all = new THREE.Group(), g = new THREE.Group(); g.position.y = 2; all.add(g); g.add(P(box(1.3, 1.6, 0.07), M.darkWood, 0, 0, 0), P(box(1.16, 1.46, 0.08), M.bronze, 0, 0, 0));
  g.add(P(card(1.04, 1.34), picture('wr_portrait', 312, 402, false, (c) => {
    const bg = c.createRadialGradient(150, 130, 20, 156, 200, 260); bg.addColorStop(0, '#7a6a48'); bg.addColorStop(1, '#2e2418'); c.fillStyle = bg; c.fillRect(0, 0, 312, 402);
    const o = (f: string, x: number, y: number, a: number, b: number, r = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
    c.fillStyle = '#2c3448'; c.beginPath(); c.moveTo(40, 402); c.quadraticCurveTo(50, 210, 156, 200); c.quadraticCurveTo(262, 210, 272, 402); c.fill(); c.fillStyle = '#e8dcc4'; c.beginPath(); c.moveTo(132, 204); c.lineTo(156, 262); c.lineTo(180, 204); c.fill();
    o('#b87e5c', 156, 128, 46, 58); o('#d8d0c0', 156, 84, 50, 26); o('#b87e5c', 156, 108, 42, 24); o('#a86e50', 106, 130, 11, 17); o('#a86e50', 206, 130, 11, 17); o('#d8d0c0', 156, 164, 30, 12); o('#a86e50', 156, 138, 9, 14);
    for (const x of [138, 174]) { o('#f0e8d8', x, 120, 8, 5); o('#3a2a1c', x, 120, 4, 4); c.strokeStyle = '#c8c0b0'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 11, 107); c.lineTo(x + 11, 106); c.stroke(); } c.strokeStyle = '#7a4634'; c.lineWidth = 3; c.beginPath(); c.arc(156, 168, 15, 0.25, PI - 0.25); c.stroke();
    // The pig, on his knee: her spot's over her left eye, which is the one on your right
    o('#e0a492', 150, 330, 92, 62); o('#e8b0a0', 170, 268, 52, 46); o('#d8988a', 132, 226, 15, 24, -0.5); o('#d8988a', 208, 226, 15, 24, 0.5); o('#4a3024', 190, 258, 20, 18); o('#16100c', 152, 258, 5, 6); o('#16100c', 190, 258, 5, 6); o('#f4ece0', 192, 256, 2, 2); o('#d08a7c', 170, 286, 25, 18); o('#8a4a40', 162, 286, 5, 7); o('#8a4a40', 178, 286, 5, 7);
    o('#b87e5c', 76, 330, 20, 14, 0.4); o('#b87e5c', 226, 344, 20, 14, -0.4); c.fillStyle = '#c8a050'; c.fillRect(96, 378, 120, 18); c.fillStyle = '#2a1c10'; c.font = 'bold 13px Georgia, serif'; c.textAlign = 'center'; c.fillText('MR. & MRS. T.', 156, 392);
  }), 0, 0, 0.045)); return all;
}
/** Mrs. Tolliver. She looks along -x. n 0: her spot's on the right; 1: and it's run; 2: on the left, and done properly. */
function pig(n: number): THREE.Group {
  const g = new THREE.Group(), skin = flat('#e4ab9a'), pale = flat('#ecc0b0'), dark = flat('#c98878'), ink = flat('#16100c'), spot = flat(n === 1 ? '#7a5a48' : '#4a3024');
  g.add(egg(skin, 0, 0.72, 0, 0.92, 0.5, 0.48, 16), egg(pale, 0.05, 0.5, 0, 0.75, 0.32, 0.4), egg(skin, -0.86, 0.86, 0, 0.42, 0.36, 0.34), P(cyl(0.15, 0.17, 0.24, 12), dark, -1.27, 0.78, 0, 0, 0, PI / 2), P(cyl(0.155, 0.155, 0.03, 12), pale, -1.4, 0.78, 0, 0, 0, PI / 2));
  const S = n === 2 ? 1 : -1; // (she looks along -x, so her left's at +z)
  for (const s of [-1, 1]) { g.add(P(box(0.02, 0.07, 0.045), ink, -1.425, 0.78, s * 0.055), egg(ink, -1.11, 0.97, s * 0.2, 0.035, 0.045, 0.035), egg(dark, -0.72, 1.2, s * 0.24, 0.07, 0.2, 0.15)); for (const x of [-0.5, 0.5]) g.add(P(cyl(0.11, 0.09, 0.42, 9), skin, x, 0.24, s * 0.24), P(cyl(0.095, 0.095, 0.08, 9), flat('#5a4038'), x, 0.04, s * 0.24)); }
  if (n < 3) g.add(egg(spot, -1.035, 0.99, S * 0.215, 0.13, 0.14, 0.1)); // (3: nobody's painted her) if (n === 1) for (const [x, y, l] of [[-1.03, 0.84, 0.16], [-0.97, 0.8, 0.22]]) g.add(P(box(0.03, l, 0.02), spot, x, y, S * 0.32));
  const tail = new THREE.TorusGeometry(0.09, 0.022, 6, 14, 5); g.add(P(tail, dark, 0.96, 0.92, 0, PI / 2)); return g;
}
/** Under the lime tree. It looks along +z. */
function grave(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), r = rnd(7); g.add(P(box(0.9, 1, 0.14), M.stone, 0, 0.5, 0), P(cyl(0.45, 0.45, 0.14, 18), M.stone, 0, 1, 0, 0, PI / 2), P(card(0.8, 0.95), words('wr_mrst', 320, 380, [['MRS. T.', 62], ['She Came', 38], ['When She', 38], ['Was Called', 38], ['9 Feb.', 30]], '#2a2622'), 0, 0.72, 0.075), egg(flat('#5a4634'), 0, 0, 0.95, 0.62, 0.16, 0.85));
  for (let i = 0; i < 9; i++) g.add(bar([r() * 1 - 0.5, 0.05, 0.3 + r() * 1.2], [r() * 1 - 0.5, 0.32, 0.3 + r() * 1.2], 0.01, flat('#5a7a3a')), egg(flat(['#e8c84a', '#e8e0d0', '#c86a8a'][i % 3]), r() * 1 - 0.5, 0.2 + r() * 0.1, 0.35 + r() * 1.1, 0.05, 0.05, 0.05, 7)); return g;
}

// ---------------------------------------------------------------- Left Beach

const LEATHER = ['#5a3a26', '#3e2c22', '#6e4a30', '#4a3428', '#2e2622'];
/** A boot, its toe along +x and its sole at 0. side 1 left, -1 right: the toe goes over towards the other one. */
function boot(side: number, c: string, shine = false, nail = false): THREE.Group {
  const g = new THREE.Group(), m = shine ? new THREE.MeshPhongMaterial({ color: c, shininess: 70, specular: '#8a7a68' }) : flat(c), sole = flat('#241a14');
  g.add(P(cyl(0.085, 0.08, 0.3, 10), m, -0.06, 0.24, 0), P(cyl(0.095, 0.09, 0.04, 10), flat('#8a6a48'), -0.06, 0.39, 0), P(box(0.34, 0.03, 0.14), sole, 0.04, 0.03, side * 0.008), P(box(0.11, 0.05, 0.13), sole, -0.09, 0.025, 0), egg(m, 0.03, 0.1, side * 0.005, 0.17, 0.075, 0.074), egg(m, 0.13, 0.085, side * 0.03, 0.105, 0.062, 0.072));
  for (let i = 0; i < 4; i++) g.add(P(box(0.012, 0.012, 0.09), flat('#c8b898'), 0.022 + (i < 2 ? 0 : (i - 1) * 0.03), 0.3 - i * 0.055, 0)); if (nail) g.add(P(cyl(0.018, 0.018, 0.012, 8), flat('#e8c05a', { emissive: new THREE.Color('#8a6a1a'), emissiveIntensity: 0.5 }), -0.15, 0.03, 0, 0, 0, PI / 2)); return g;
}
/** Four blocks of fence with boots on. n even lefts, and as the sea left them; odd rights, and polished. */
function bootFence(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), r = rnd(n * 17 + 3), right = n % 2; for (const x of [-1.95, 0, 1.95]) g.add(P(cyl(0.06, 0.075, 1.35, 8), M.wood, x, 0.67, 0)); for (const y of [0.52, 1.15]) g.add(bar([-2, y, 0], [2, y + (right ? 0 : r() * 0.08 - 0.04), 0], 0.035, M.wood));
  for (const y of [1.15, 0.52]) for (let i = 0; i < 9; i++) { if (!right && r() < 0.12) continue; const b = boot(right ? -1 : 1, LEATHER[Math.floor(r() * 5)], !!right), x = -1.75 + i * 0.44 + (right ? 0 : r() * 0.1 - 0.05), s = i % 2 ? 1 : -1; b.rotation.set(0, right ? -PI / 2 : r() * 1.2 - 2.2, right ? 0 : r() * 0.5 - 0.25); b.position.set(x, y - 0.4, 0.1 * s); g.add(bar([x, y, 0], [x, y - 0.06, 0.1 * s], 0.01, M.rope), b); } return g;
}
/** His window, from outside, looking along +x. n 0 with the one on the shelf; 1 without. */
function shelfWindow(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), lit = flat('#ffd890', { emissive: new THREE.Color('#ffb04a'), emissiveIntensity: 0.55 }); g.add(P(box(0.05, 1.05, 1.25), flat('#6a4a2c', { emissive: new THREE.Color('#5a3410'), emissiveIntensity: 0.6 }), 0.02, 0, 0));
  for (const z of [-0.66, 0.66]) g.add(P(box(0.34, 1.25, 0.1), M.darkWood, 0.15, 0, z)); for (const y of [-0.58, 0.58]) g.add(P(box(0.34, 0.1, 1.42), M.darkWood, 0.15, y, 0)); g.add(P(box(0.3, 0.05, 1.22), M.wood, 0.15, -0.3, 0), P(cyl(0.06, 0.09, 0.1, 10), M.bronze, 0.16, -0.22, -0.38), P(cyl(0.05, 0.065, 0.22, 10), lit, 0.16, -0.06, -0.38), P(box(0.02, 1.1, 0.03), M.darkWood, 0.3, 0, 0.12));
  if (!n) { const b = boot(-1, '#4a2e1e', true, true); b.position.set(0.17, -0.27, 0.2); b.rotation.y = 0.9; b.scale.setScalar(1.15); g.add(b); } return g;
}
/** A table of boots, in twos, for sale. */
function pairs(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(); g.add(P(box(2.4, 0.07, 0.95), M.wood, 0, 0.8, 0)); for (const x of [-1.05, 1.05]) for (const z of [-0.36, 0.36]) g.add(P(box(0.09, 0.8, 0.09), M.darkWood, x, 0.4, z));
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const b = boot(s, LEATHER[i], true); b.position.set(-0.92 + i * 0.46 - s * 0.095, 0.835, 0.05); b.rotation.y = -PI / 2; g.add(b); } return g;
}
/** Up on the bank: the pair of them, and his name. It looks along -z, at the boats. */
function bootGrave(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(); g.add(egg(flat('#8a8272'), 0, 0, 0.3, 0.85, 0.2, 1), P(box(0.1, 1.15, 0.1), M.darkWood, 0, 0.57, 0.9), P(box(1.25, 0.5, 0.06), M.wood, 0, 1, 0.84), P(card(1.15, 0.42), words('wr_foppe', 368, 134, [['FOPPE BOON', 52], ['Mind the step', 30]], '#2a1c12'), 0, 1, 0.805, PI));
  for (const s of [-1, 1]) { const b = boot(s, '#4a2e1e', true, true); b.position.set(-s * 0.11, 0.18, 0.1); b.rotation.y = PI / 2; b.scale.setScalar(1.15); g.add(b); } for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; g.add(egg(flat(i % 2 ? '#e8e0d0' : '#b8b0a0'), Math.cos(a) * 0.95, 0.04, 0.3 + Math.sin(a) * 1.1, 0.13, 0.09, 0.11, 8)); } return g;
}
/** What the tide's left: n of them, lying about. Even lefts, odd rights. */
function strays(n: number): THREE.Group {
  const g = new THREE.Group(), r = rnd(n + 51); for (let i = 0; i < 5; i++) { const b = boot(n % 2 ? -1 : 1, LEATHER[i]); b.position.set(r() * 5 - 2.5, 0.07, r() * 2.4 - 1.2); b.rotation.set(i % 2 ? PI / 2 : 0.2, r() * 6, 0); g.add(b); } for (let i = 0; i < 7; i++) g.add(egg(flat('#4a5a34'), r() * 6 - 3, 0.02, r() * 2.6 - 1.3, 0.28, 0.03, 0.12, 7)); return g;
}

export function warmFurniture(M: PropMaterials, item: string, n: number): THREE.Group | null {
  switch (item) {
    case 'wr_sign': return notice(M, n);
    case 'wr_limb': return limb(n);
    case 'wr_little': return little(M);
    case 'wr_hole': return hole();
    case 'wr_collar': return collar(M, n);
    case 'wr_loft': return loft(M);
    case 'wr_giant': return giant(M);
    case 'wr_towels': return towels(M, n);
    case 'wr_portrait': return portrait(M);
    case 'wr_pig': return pig(n);
    case 'wr_grave': return grave(M);
    case 'wr_fence': return bootFence(M, n);
    case 'wr_window': return shelfWindow(M, n);
    case 'wr_pairs': return pairs(M);
    case 'wr_boots': return bootGrave(M);
    case 'wr_strays': return strays(n);
  }
  return null;
}
