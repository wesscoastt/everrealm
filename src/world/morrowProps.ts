import * as THREE from 'three';
import { P, card, picture, rnd } from './guildProps';
import { box, cyl, flat, type PropMaterials } from './props';

// What's about Morrow's three far places (world/morrowSteads.ts, data/morrowSteads.ts): asked for by name through furniture() ('mw_…').

const PI = Math.PI;
const ball = (r: number, a = 12, b = 9) => new THREE.SphereGeometry(r, a, b);
type V = [number, number, number];
/** A bar from one point to another. */
function bar(a: V, b: V, r: number, mat: THREE.Material, seg = 6): THREE.Mesh {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), m = new THREE.Mesh(cyl(r, r, d.length(), seg), mat);
  m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m;
}
const egg = (mat: THREE.Material, x: number, y: number, z: number, a: number, b: number, c: number, seg = 14): THREE.Mesh => { const m = P(ball(1, seg, Math.round(seg * 0.7)), mat, x, y, z); m.scale.set(a, b, c); return m; };
/** Words on a board: each line its own size. */
function words(key: string, w: number, h: number, lines: [string, number][], ink: string, font = 'Georgia, serif'): THREE.MeshLambertMaterial {
  return picture(key, w, h, true, (c) => {
    c.clearRect(0, 0, w, h); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; const sum = lines.reduce((s, l) => s + l[1], 0); let y = (h - sum * 1.18) / 2;
    for (const [t, px] of lines) { c.font = `bold ${px}px ${font}`; c.fillText(t, w / 2, y + px * 0.59, w * 0.94); y += px * 1.18; }
  });
}

// ---------------------------------------------------------------- Skell School

const COATS = ['#7a4a3a', '#4a5e4a', '#4a5470', '#8a6a3a', '#6a4a62', '#5a5a52', '#8a4a42'];
/** A child's coat with nobody in it, sitting up; and what's in the hood. */
function sitter(c: string, x: number, z: number, lean: number): THREE.Group {
  const g = new THREE.Group(), m = flat(c), d = flat('#2a221c');
  g.add(P(cyl(0.13, 0.21, 0.46, 10), m, 0, 0.68, 0), P(ball(0.15), m, 0, 0.98, 0), P(ball(0.115), flat('#e8dcd0'), 0.05, 0.97, 0), P(ball(0.07), flat('#a86a9a'), 0.05, 1.03, 0), P(cyl(0.006, 0.02, 0.09, 5), flat('#6a8a4a'), 0.05, 1.11, 0));
  for (const s of [-1, 1]) { g.add(bar([0.02, 0.84, s * 0.13], [0.2, 0.66, s * 0.17], 0.05, m), P(ball(0.012, 6, 5), d, 0.155, 0.99, s * 0.04)); } // (somebody's given it eyes)
  g.add(P(box(0.02, 0.008, 0.06), d, 0.16, 0.94, 0)); g.position.set(x, 0, z); g.rotation.z = lean; return g;
}
/** A double desk and its bench. It looks along -x, at the board. n % 4: 0 slates only, 1 a coat on the left, 2 on the right, 3 both. */
function desk(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), who = n % 4, slate = flat('#2c3238'), ink = flat('#1a1a22');
  g.add(P(box(0.46, 0.05, 1.5), M.wood, -0.22, 0.74, 0, 0, 0, 0.14), P(box(0.1, 0.045, 1.5), M.wood, -0.47, 0.705, 0), P(box(0.28, 0.04, 1.5), M.wood, 0.38, 0.44, 0), P(box(0.03, 0.34, 1.5), M.wood, 0.54, 0.68, 0));
  for (const z of [-0.68, 0, 0.68]) g.add(P(box(0.07, 0.7, 0.07), M.darkWood, -0.24, 0.35, z), P(box(0.07, 0.44, 0.07), M.darkWood, 0.4, 0.22, z), P(box(0.9, 0.07, 0.07), M.darkWood, 0.06, 0.05, z));
  for (const s of [-1, 1]) {
    g.add(P(box(0.26, 0.015, 0.34), M.darkWood, -0.18, 0.78, s * 0.36, s * 0.08, 0, 0.14), P(box(0.22, 0.016, 0.3), slate, -0.18, 0.783, s * 0.36, s * 0.08, 0, 0.14), P(cyl(0.03, 0.03, 0.03, 10), ink, -0.47, 0.735, s * 0.62), bar([-0.3, 0.78, s * 0.14], [-0.14, 0.8, s * 0.2], 0.008, flat('#e8e4da'), 4));
    if (who & (s < 0 ? 1 : 2)) { const o = sitter(COATS[(n * 3 + (s > 0 ? 2 : 0)) % COATS.length], 0, 0, s * 0.05); o.rotation.y = PI; o.position.set(0.36, 0, s * 0.36); g.add(o); }
  }
  return g;
}
/** Miss Arkle's: a bell, a jar of pencils, apples, and the cat. It looks along +x. */
function teacher(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), fur = flat('#c87a3a'), pale = flat('#ecd8b8');
  g.add(P(box(0.75, 0.06, 1.5), M.wood, 0, 0.8, 0), P(box(0.05, 0.6, 1.4), M.darkWood, 0.3, 0.5, 0)); for (const x of [-0.32, 0.32]) for (const z of [-0.68, 0.68]) g.add(P(box(0.08, 0.78, 0.08), M.darkWood, x, 0.39, z));
  g.add(P(cyl(0.03, 0.09, 0.11, 12), M.bronze, 0.2, 0.89, 0.5), P(cyl(0.014, 0.014, 0.1, 6), M.wood, 0.2, 0.99, 0.5), P(cyl(0.05, 0.045, 0.12, 10), flat('#7a9ab0'), 0.22, 0.89, 0.25)); for (let i = 0; i < 4; i++) g.add(bar([0.22, 0.9, 0.25], [0.19 + i * 0.022, 1.08, 0.22 + (i % 2) * 0.06], 0.008, flat(['#c8a050', '#a84a3a', '#5a7a5a', '#e0d8c8'][i]), 5));
  for (const z of [0.02, 0.1]) g.add(P(ball(0.045), flat('#b83a2e'), 0.24, 0.875, z)); for (let i = 0; i < 3; i++) g.add(P(box(0.24, 0.045, 0.32), flat(['#5a3a3a', '#3a4a5a', '#6a5a3a'][i]), -0.08, 0.855 + i * 0.046, 0.35, i * 0.12));
  // The cat, on the register, asleep
  g.add(P(box(0.34, 0.03, 0.44), flat('#e8dfc8'), -0.05, 0.845, -0.35), egg(fur, -0.05, 0.94, -0.35, 0.19, 0.11, 0.24), egg(fur, 0.06, 0.95, -0.15, 0.09, 0.08, 0.09), egg(pale, 0.1, 0.92, -0.12, 0.05, 0.035, 0.05)); for (const s of [-1, 1]) g.add(P(new THREE.ConeGeometry(0.03, 0.06, 4), fur, 0.06 + s * 0.045, 1.03, -0.15)); for (let i = 0; i < 7; i++) { const a = i * 0.32 + 2.2; g.add(P(ball(0.035, 7, 6), i === 6 ? pale : fur, -0.05 + Math.cos(a) * 0.22, 0.87, -0.35 + Math.sin(a) * 0.26)); }
  g.add(P(box(0.45, 0.05, 0.45), M.wood, -0.8, 0.46, 0), P(box(0.05, 0.55, 0.45), M.wood, -1.0, 0.75, 0)); for (const x of [-0.98, -0.62]) for (const z of [-0.18, 0.18]) g.add(P(box(0.05, 0.46, 0.05), M.darkWood, x, 0.23, z)); return g;
}
/** The blackboard, flat on a wall, looking along +x. n: 0 a lesson; 1 they've gone; 2 somebody of sixty learning his name. */
function blackboard(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(); g.add(P(box(0.05, 1.35, 2.7), M.wood, 0.03, 1.75, 0), P(box(0.05, 1.2, 2.55), flat('#26302c'), 0.045, 1.75, 0), P(box(0.12, 0.04, 2.5), M.wood, 0.1, 1.08, 0), P(box(0.05, 0.03, 0.16), flat('#e8e4da'), 0.12, 1.11, 0.6));
  const m = picture('mw_board' + n, 760, 360, true, (c) => {
    c.clearRect(0, 0, 760, 360); c.fillStyle = '#e4e6dc'; c.strokeStyle = '#e4e6dc'; c.textBaseline = 'middle'; c.textAlign = 'left';
    if (n === 0) { c.font = '34px Georgia, serif'; c.fillText('Today is FRIDAY.', 28, 44); c.fillText('7 x 8 =', 28, 110); c.fillText('What is a WALL for?', 28, 176); c.font = 'italic 26px Georgia, serif'; c.fillText('(Ann: in your own words, not Col’s.)', 28, 220); c.font = 'bold 40px Georgia, serif'; c.textAlign = 'right'; c.fillText('PRESENT: 14', 736, 318); c.lineWidth = 3; c.beginPath(); c.arc(640, 110, 46, 0, PI * 2); c.moveTo(612, 74); c.lineTo(606, 40); c.lineTo(636, 64); c.moveTo(668, 74); c.lineTo(674, 40); c.lineTo(644, 64); c.stroke(); for (const x of [624, 656]) { c.beginPath(); c.arc(x, 104, 4, 0, PI * 2); c.fill(); } }
    else if (n === 1) { c.textAlign = 'center'; c.font = 'bold 58px Georgia, serif'; c.fillText('GONE TO NORTHGATE', 380, 84, 700); c.font = '36px Georgia, serif'; c.fillText('The key is on the hook. Help yourself to books.', 380, 168, 700); c.fillText('Tam: A B C D E F G', 380, 232); c.font = 'italic 34px Georgia, serif'; c.fillText('Absent: 14', 380, 312); }
    else { const r = rnd(6); c.font = '52px Georgia, serif'; for (let y = 0; y < 5; y++) for (let x = 0; x < 2; x++) { c.save(); c.translate(60 + x * 190, 46 + y * 66); c.rotate((r() - 0.5) * 0.2); c.fillText(['TAM', 'TAW', 'TAM', 'IAM', 'TAM'][(x + y * 2) % 5], 0, 0); c.restore(); } c.textAlign = 'right'; c.font = 'bold 40px Georgia, serif'; c.fillText('PRESENT: 14', 740, 318); c.font = 'italic 28px Georgia, serif'; c.fillText('Very good, Tam.', 736, 60); }
  });
  const q = P(card(2.5, 1.16), m, 0.075, 1.75, 0, PI / 2); g.add(q); return g;
}
/** Fourteen pegs on a board, looking along -x. n: 0 fourteen small coats; 1 none; 2 a dozen big ones. */
function pegs(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), r = rnd(31 + n), H = n === 2 ? 1.75 : 1.35; g.add(P(box(0.05, 0.16, 4.3), M.wood, -0.03, H, 0));
  for (let i = 0; i < 14; i++) {
    const z = -1.98 + i * 0.305; g.add(bar([-0.05, H, z], [-0.15, H + 0.04, z], 0.014, M.darkWood)); if (n === 1 || (n === 2 && i % 7 === 3)) continue;
    const big = n === 2 ? 1.5 : 1, c = flat(n === 2 ? ['#4a4238', '#3e4a44', '#5a4634', '#44444e', '#6a5a42'][i % 5] : COATS[i % COATS.length]), L = (0.52 + r() * 0.14) * big; g.add(P(cyl(0.05 * big, 0.12 * big, L, 7), c, -0.14, H - L / 2 + 0.02, z), P(ball(0.06 * big, 8, 6), c, -0.13, H + 0.01, z));
    if (i % 3 === 0) g.add(P(box(0.04, L * 0.9, 0.05), flat(['#b84a3a', '#d8a850', '#5a8a9a', '#e0d8c4'][i % 4]), -0.22 * (n === 2 ? 1.2 : 1), H - L * 0.45, z + 0.04)); if (i % 4 === 1) g.add(P(ball(0.1 * (n === 2 ? 1.1 : 0.9), 10, 7), flat(['#8a3a3a', '#4a6a5a', '#c8a050'][i % 3]), -0.14, H + 0.1, z));
  }
  if (n !== 1) for (let i = 0; i < 9; i++) { const z = -1.9 + i * 0.47, s = n === 2 ? 1.35 : 0.9; for (const o of [-0.06, 0.06]) g.add(P(box(0.2 * s, 0.07, 0.085 * s), flat('#3a2c20'), -0.18, 0.035, z + o * s), P(cyl(0.045 * s, 0.05 * s, 0.14 * s, 8), flat('#3a2c20'), -0.13, 0.12 * s, z + o * s)); } return g;
}
/** An iron stove with a pipe up through the roof, and wet mittens on a string. */
function stove(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(); g.add(P(cyl(0.3, 0.34, 0.8, 14), M.iron, 0, 0.55, 0), P(cyl(0.36, 0.36, 0.06, 14), M.iron, 0, 0.97, 0), P(cyl(0.09, 0.09, 4.6, 10), M.iron, 0, 3.2, 0), P(box(0.24, 0.18, 0.04), M.embers, 0, 0.5, 0.325), P(box(0.3, 0.05, 0.05), M.iron, 0, 0.62, 0.335)); for (let i = 0; i < 3; i++) g.add(P(box(0.07, 0.18, 0.07), M.iron, Math.cos(i * 2.1) * 0.26, 0.09, Math.sin(i * 2.1) * 0.26));
  g.add(P(cyl(0.12, 0.13, 0.16, 12), flat('#8a4a3a'), 0.08, 1.08, 0.05), bar([0.18, 1.1, 0.05], [0.29, 1.17, 0.05], 0.022, flat('#8a4a3a')), bar([-0.9, 1.7, 0.1], [0, 1.6, 0.1], 0.008, M.rope)); for (let i = 0; i < 4; i++) g.add(P(box(0.07, 0.12, 0.03), flat(['#b84a3a', '#b84a3a', '#5a8a9a', '#5a8a9a'][i]), -0.75 + i * 0.16, 1.61 - i * 0.012, 0.1)); return g;
}
/** The school bell, on a post with a bit of a roof, and the rope a child can reach. */
function schoolBell(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(); for (const x of [-0.42, 0.42]) g.add(P(box(0.14, 2.7, 0.14), M.wood, x, 1.35, 0)); g.add(P(box(1.1, 0.14, 0.16), M.darkWood, 0, 2.62, 0));
  for (const s of [-1, 1]) g.add(P(box(0.85, 0.05, 0.8), M.roofSlate, s * 0.34, 2.95, 0, 0, 0, s * -0.5)); g.add(P(cyl(0.11, 0.25, 0.34, 14), M.bronze, 0, 2.28, 0), P(cyl(0.27, 0.27, 0.04, 14), M.bronze, 0, 2.11, 0), P(ball(0.05), M.iron, 0, 2.06, 0), bar([0, 2.05, 0], [0.04, 0.95, 0.03], 0.014, M.rope), P(ball(0.035, 7, 6), M.rope, 0.04, 0.93, 0.03)); return g;
}

/** A seesaw with a child's end, and at the other a sack of stones in a hat. */
function seesaw(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(P(cyl(0.2, 0.24, 0.55, 9), M.bark, 0, 0.27, 0, 0, PI / 2)); b.add(P(box(3.6, 0.08, 0.3), M.wood, 0, 0, 0)); for (const x of [-1.25, 1.25]) b.add(P(box(0.05, 0.3, 0.05), M.darkWood, x, 0.19, 0), P(box(0.05, 0.05, 0.34), M.darkWood, x, 0.34, 0));
  b.add(egg(flat('#b09a70'), 1.58, 0.3, 0, 0.22, 0.28, 0.24, 10), P(ball(0.14), flat('#e8dcd0'), 1.58, 0.64, 0), P(ball(0.1, 9, 7), flat('#a86a9a'), 1.58, 0.71, 0), P(box(0.05, 0.26, 0.06), flat('#b84a3a'), 1.4, 0.42, 0.1), P(new THREE.TorusGeometry(0.14, 0.04, 6, 12), flat('#b84a3a'), 1.58, 0.52, 0, 0, PI / 2), P(cyl(0.1, 0.15, 0.1, 10), flat('#4a5470'), 1.58, 0.82, 0)); for (const z of [-0.05, 0.05]) b.add(P(ball(0.016, 6, 5), flat('#2a221c'), 1.45, 0.66, z)); b.position.y = 0.58; b.rotation.z = -0.25; g.add(b); return g;
}
/** Squares and numbers chalked on flags, flat on the ground, running along x. */
function hopscotch(): THREE.Group {
  const g = new THREE.Group(), q = P(card(5.2, 1.5), picture('mw_hop', 1040, 300, true, (c) => { c.clearRect(0, 0, 1040, 300); c.strokeStyle = c.fillStyle = 'rgba(246,242,230,.9)'; c.lineWidth = 8; c.font = 'bold 74px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; let x = 20; [[1], [2], [3, 4], [5], [6, 7], [8], [9]].forEach((r) => { r.forEach((n, i) => { const y = r.length > 1 ? 22 + i * 130 : 88; c.strokeRect(x, y, 128, 124); c.fillText(String(n), x + 64, y + 66); }); x += 142; }); }), 0, 0.012, 0, 0, -PI / 2); g.add(q); return g;
}

// ---------------------------------------------------------------- Bru's Pitch

/** The painted cloth across the back of the stage, on poles: herself, and what she's lifting. It looks along +z. n 1: painted again. */
function backcloth(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), W = 9.2, H = 3.6;
  for (const x of [-W / 2, 0, W / 2]) g.add(P(cyl(0.07, 0.08, H + 1.5, 8), M.bark, x, (H + 1.5) / 2 - 0.5, -0.12)); g.add(bar([-W / 2, H + 0.72, -0.1], [W / 2, H + 0.72, -0.1], 0.045, M.wood));
  const m = picture('mw_cloth' + n, 1380, 540, false, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 540); if (n) { sky.addColorStop(0, '#1e2a4e'); sky.addColorStop(1, '#5a4a7a'); } else { sky.addColorStop(0, '#e8b45a'); sky.addColorStop(1, '#d8683a'); } c.fillStyle = sky; c.fillRect(0, 0, 1380, 540);
    c.save(); c.translate(690, 560); for (let i = 0; i < 24; i++) { c.rotate(PI / 12); c.fillStyle = n ? 'rgba(255,255,255,.05)' : 'rgba(255,240,190,.28)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-70, -1000); c.lineTo(70, -1000); c.fill(); } c.restore();
    // Herself: boots, a red suit, both arms up
    const X = 690, skin = '#c88e68', red = '#a8282e'; c.lineCap = 'round'; c.strokeStyle = skin; c.lineWidth = 42; c.beginPath(); c.moveTo(X - 52, 300); c.lineTo(X - 112, 230); c.lineTo(X - 86, 140); c.moveTo(X + 52, 300); c.lineTo(X + 112, 230); c.lineTo(X + 86, 140); c.stroke(); c.lineWidth = 50; c.strokeStyle = '#3a2434'; c.beginPath(); c.moveTo(X - 28, 400); c.lineTo(X - 54, 520); c.moveTo(X + 28, 400); c.lineTo(X + 54, 520); c.stroke();
    c.fillStyle = red; c.beginPath(); c.moveTo(X - 76, 280); c.quadraticCurveTo(X, 262, X + 76, 280); c.lineTo(X + 48, 420); c.lineTo(X - 48, 420); c.fill(); c.fillStyle = '#e8c050'; c.fillRect(X - 52, 384, 104, 18); c.fillStyle = skin; c.beginPath(); c.arc(X, 226, 38, 0, PI * 2); c.fill(); c.fillStyle = '#2a1c16'; c.beginPath(); c.arc(X, 214, 40, PI, PI * 2); c.fill(); c.beginPath(); c.arc(X, 172, 20, 0, PI * 2); c.fill(); c.fillRect(X - 17, 226, 8, 6); c.fillRect(X + 9, 226, 8, 6); c.strokeStyle = '#8a2a2a'; c.lineWidth = 5; c.beginPath(); c.arc(X, 236, 15, 0.3, PI - 0.3); c.stroke();
    if (n) { c.fillStyle = '#f4ecc8'; c.beginPath(); c.arc(X, 62, 74, 0, PI * 2); c.fill(); c.fillStyle = 'rgba(180,170,130,.5)'; for (const [x, y, q] of [[-26, -14, 16], [20, 18, 22], [30, -30, 9]]) { c.beginPath(); c.arc(X + x, 62 + y, q, 0, PI * 2); c.fill(); } c.strokeStyle = '#d8b878'; c.lineWidth = 7; c.beginPath(); c.moveTo(X - 86, 140); c.lineTo(X - 50, 112); c.moveTo(X + 86, 140); c.lineTo(X + 50, 112); c.stroke(); }
    else { c.fillStyle = '#26262c'; c.fillRect(X - 190, 100, 380, 20); for (const s of [-1, 1]) { c.beginPath(); c.arc(X + s * 200, 110, 74, 0, PI * 2); c.fill(); c.fillStyle = '#f0e8d0'; c.font = 'bold 46px Georgia, serif'; c.textAlign = 'center'; c.fillText('200', X + s * 200, 126); c.fillStyle = '#26262c'; } }
    c.textAlign = 'center'; c.fillStyle = n ? '#f4ecc8' : '#5a1a1e'; const say = (t: string, x: number, y: number, px: number) => { c.font = `bold ${px}px Georgia, serif`; c.fillText(t, x, y, 400); };
    say('CONCHA', 232, 250, 88); say('BRU', 232, 340, 88); if (n) { say('The WOMAN', 1150, 220, 62); say('Who HOLDS', 1150, 290, 62); say('DOWN the MOON', 1150, 360, 54); } else { say('The STRONGEST', 1150, 220, 52); say('WOMAN in', 1150, 290, 62); say('MORROW', 1150, 370, 80); } say(n ? 'It tries. Twice nightly.' : 'And She SINGS', 232, 430, 34);
  });
  g.add(P(card(W, H), m, 0, H / 2 + 0.85, 0), P(box(W, H, 0.02), M.clothCream, 0, H / 2 + 0.85, -0.03)); for (let i = 0; i <= 12; i++) { const x = -W / 2 + i * W / 12; g.add(bar([x, H + 0.85 - 0.02, 0], [x, H + 0.74, -0.1], 0.012, M.rope, 4)); if (i % 2) g.add(P(new THREE.ConeGeometry(0.14, 0.26, 4), i % 4 === 1 ? M.clothRed : M.clothGreen, x, H + 0.98, -0.1, 0, PI)); } return g;
}
/** An iron weight with a ring in it and its number on the side. */
function weight(M: PropMaterials, r: number, label: string): THREE.Group {
  const g = new THREE.Group(), iron = flat('#2e3038'); g.add(P(cyl(r * 0.72, r, r * 1.3, 18), iron, 0, r * 0.65, 0), P(cyl(r * 0.3, r * 0.72, r * 0.26, 18), iron, 0, r * 1.43, 0), P(new THREE.TorusGeometry(r * 0.36, r * 0.085, 8, 18), M.iron, 0, r * 1.84, 0), P(cyl(r * 1.02, r * 1.02, r * 0.1, 18), flat('#c8a050'), 0, r * 0.1, 0));
  g.add(P(card(r * 1.25, r * 0.7), words('mw_w' + label, 200, 112, [[label, 76], ['LB', 26]], '#f0e8d0'), 0, r * 0.68, r * 0.93, 0, -0.21)); return g;
}
/** What's on the boards. n: 0 three weights, each tied down, each an inch off the stage; 1 three smaller ones that sit; 2 three on long ropes, up over the stage. */
function weights(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), r = rnd(12), glow = new THREE.MeshBasicMaterial({ color: '#dff4ff' });
  ([[-3, 0.34, '100'], [0, 0.44, '200'], [3, 0.58, '400']] as [number, number, string][]).forEach(([x, R, t], i) => {
    if (n === 1) { const w = weight(M, R * 0.72, ['60', '150', '300'][i]); w.position.set(x, 0, 0); g.add(w); if (i === 2) g.add(P(box(1.5, 0.08, 1.1), M.darkWood, x, -0.02, 0)); return; }
    const up = n === 2 ? 4.4 + i * 1.3 : 0.14 + i * 0.05, lean = n === 2 ? (r() - 0.5) * 0.35 : 0, w = weight(M, R, t), dx = n === 2 ? (i - 1) * 0.9 + 0.3 : 0; w.position.set(x + dx, up, n === 2 ? 0.6 : 0); w.rotation.z = lean; g.add(w, P(cyl(R * 0.3, R * 0.3, 0.02, 12), glow, x + dx, up - 0.012, n === 2 ? 0.6 : 0));
    const c = i === 2 ? 4 : n === 2 ? 1 : 2; for (let k = 0; k < c; k++) { const a = k * PI * 2 / c + 0.6, f: V = [x + Math.cos(a) * (R + 0.34), 0.02, Math.sin(a) * (R + 0.34)]; g.add(bar(f, [x + dx + Math.cos(a) * R * 0.8, up + R * 0.4, (n === 2 ? 0.6 : 0) + Math.sin(a) * R * 0.8], 0.022, M.rope), P(new THREE.TorusGeometry(0.06, 0.016, 5, 10), M.iron, f[0], 0.05, f[2]), P(box(0.18, 0.02, 0.18), M.iron, f[0], 0.01, f[2])); }
  }); return g;
}
/** Marçal's slate cart. It looks along -x, its tail to +x. n: 0 on its wheels; 1 its tail's over the edge, and the slates are going. */
function slateCart(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), b = new THREE.Group(), sl = [flat('#4e5660'), flat('#5c6570'), flat('#434a54')], r = rnd(44), L = 3.2, W = 1.5;
  for (let i = 0; i < 6; i++) b.add(P(box(L, 0.07, W / 6 * 0.95), M.wood, 0, 0.92, -W / 2 + (i + 0.5) * W / 6)); for (const z of [-W / 2, W / 2]) { for (const y of [1.1, 1.34]) b.add(P(box(L, 0.16, 0.06), M.wood, 0, y, z)); for (const x of [-1.5, 0, 1.5]) b.add(P(box(0.08, 0.66, 0.08), M.darkWood, x, 1.16, z * 1.04)); } b.add(P(box(0.07, 0.62, W), M.darkWood, L / 2, 1.18, 0), P(box(0.07, 0.5, W), M.wood, -L / 2, 1.12, 0));
  for (let k = 0; k < 3; k++) for (let i = 0; i < 20; i++) b.add(P(box(0.05, 0.62 + r() * 0.08, 0.42), sl[Math.floor(r() * 3)], -1.35 + i * 0.138, 1.26, -0.47 + k * 0.47, 0, 0, -0.16 + r() * 0.04));
  for (const z of [-W / 2 - 0.16, W / 2 + 0.16]) { b.add(P(new THREE.TorusGeometry(0.62, 0.065, 8, 26), M.darkWood, 0.15, 0.64, z), P(new THREE.TorusGeometry(0.67, 0.02, 5, 26), M.iron, 0.15, 0.64, z), P(cyl(0.12, 0.12, 0.2, 10), M.iron, 0.15, 0.64, z, 0, PI / 2)); for (let i = 0; i < 10; i++) b.add(P(box(0.56, 0.05, 0.045), M.wood, 0.15 + Math.cos(i * PI / 5) * 0.31, 0.64 + Math.sin(i * PI / 5) * 0.31, z, 0, 0, i * PI / 5)); } b.add(P(cyl(0.05, 0.05, W + 0.4, 8), M.iron, 0.15, 0.64, 0, 0, PI / 2));
  for (const z of [-0.45, 0.45]) b.add(bar([-L / 2, 0.86, z], [-L / 2 - 2, n ? 1.25 : 0.72, z * 0.85], 0.05, M.wood)); if (!n) b.add(bar([-L / 2 - 1.8, 0.74, 0], [-L / 2 - 1.8, 0, 0], 0.05, M.wood));
  if (n) { b.rotation.z = -0.42; b.position.set(0.3, -0.15, 0); for (let i = 0; i < 8; i++) g.add(P(box(0.3 + r() * 0.2, 0.05, 0.42), sl[i % 3], -2.2 + r() * 1.5, 0.03 + (i % 3) * 0.05, -1.5 + r() * 3, r() * 3, 0, 0.1)); g.add(bar([-1.9, 1.5, -0.4], [-4.4, 0.9, -0.4], 0.02, M.rope), bar([-1.9, 1.5, 0.4], [-4.4, 0.9, 0.4], 0.02, M.rope)); for (const z of [-0.95, 0.95]) for (let i = 0; i < 4; i++) g.add(P(box(0.9, 0.012, 0.13), flat('#4a3626'), -3.4 + i * 0.85, 0.01, z + (i % 2) * 0.04)); }
  if (n) { // (and who's on the back of it, holding on)
    const c = new THREE.Group(), coat = flat('#a8723a'), skin = flat('#b87a54'), hair = flat('#33221a'); c.add(P(box(0.3, 0.42, 0.26), coat, 0, 0.32, 0), P(box(0.25, 0.25, 0.25), skin, -0.02, 0.67, 0), P(box(0.28, 0.1, 0.28), hair, -0.01, 0.82, 0), P(box(0.07, 0.3, 0.07), hair, 0.16, 0.62, 0.1), P(box(0.07, 0.3, 0.07), hair, 0.16, 0.62, -0.1)); for (const s of [-1, 1]) c.add(bar([-0.05, 0.44, s * 0.17], [-0.36, 0.36, s * 0.3], 0.05, coat), bar([0.02, 0.12, s * 0.08], [0.06, -0.3, s * 0.09], 0.06, flat('#5a4a3a')), P(box(0.02, 0.03, 0.03), flat('#1a1210'), -0.155, 0.69, s * 0.06));
    c.add(P(cyl(0.14, 0.11, 0.24, 10), M.wood, -0.1, 0.2, 0.42)); c.position.set(1.78, 1.16, 0); b.add(c);
  }
  g.add(b); return g;
}
/** Marçal's mule, looking along -x. n 1: leaning back with all four feet dug in. */
function mule(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), b = new THREE.Group(), hide = flat('#6a5444'), dark = flat('#3a2c24'), pale = flat('#b8a48c'), eye = flat('#16100c'), lean = n ? 0.35 : 0;
  b.add(P(box(1.35, 0.6, 0.56), hide, 0, 1.12, 0), P(box(1.2, 0.14, 0.5), pale, 0, 0.8, 0), P(box(0.4, 0.66, 0.34), hide, -0.74, 1.5, 0, 0, 0, 0.6), P(box(0.12, 0.6, 0.1), dark, -0.62, 1.68, 0, 0, 0, 0.6));
  const h = new THREE.Group(); h.add(P(box(0.6, 0.3, 0.28), hide, -0.2, 0, 0), P(box(0.2, 0.24, 0.25), pale, -0.52, -0.02, 0)); for (const s of [-1, 1]) h.add(P(box(0.09, 0.42, 0.1), hide, 0.06, 0.32, s * 0.11, 0, s * 0.18, n ? -0.9 : -0.1), P(box(0.06, 0.07, 0.02), eye, -0.16, 0.06, s * 0.146), P(box(0.03, 0.05, 0.03), eye, -0.625, 0.02, s * 0.07)); h.add(P(box(0.05, 0.34, 0.31), M.darkWood, -0.34, 0, 0), P(box(0.5, 0.04, 0.31), M.darkWood, -0.08, 0.08, 0)); h.position.set(-1.02, 1.86, 0); h.rotation.z = n ? -0.2 : 0.35; b.add(h);
  b.add(P(new THREE.TorusGeometry(0.36, 0.08, 7, 14), M.darkWood, -0.5, 1.22, 0, PI / 2), P(box(0.05, 0.64, 0.6), M.darkWood, 0.1, 1.12, 0), P(box(0.08, 0.5, 0.08), dark, 0.72, 1.06, 0, 0, 0, 0.2), P(box(0.13, 0.22, 0.13), dark, 0.78, 0.78, 0)); b.rotation.z = -lean * 0.3; b.position.y = n ? -0.12 : 0; g.add(b);
  for (const [x, z] of [[-0.5, 0.18], [-0.5, -0.18], [0.5, 0.18], [0.5, -0.18]]) g.add(bar([x, 0.9, z], [x - lean, 0.1, z], 0.075, hide), P(box(0.17, 0.12, 0.15), dark, x - lean - 0.02, 0.06, z)); return g;
}
/** Two buckets with stones in, and an egg box. */
function buckets(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), r = rnd(3); for (const x of [-0.5, 0.5]) { g.add(P(cyl(0.19, 0.15, 0.3, 12), M.wood, x, 0.15, 0), P(new THREE.TorusGeometry(0.185, 0.014, 5, 18), M.iron, x, 0.24, 0, 0, PI / 2), P(new THREE.TorusGeometry(0.18, 0.011, 5, 14, PI), M.iron, x, 0.3, 0)); for (let i = 0; i < 6; i++) g.add(P(new THREE.DodecahedronGeometry(0.07, 0), M.stone, x + (r() - 0.5) * 0.2, 0.3 + r() * 0.05, (r() - 0.5) * 0.2, r() * 3)); }
  g.add(P(box(0.4, 0.14, 0.28), M.darkWood, 0, 0.07, 0.6)); for (let i = 0; i < 6; i++) g.add(egg(flat(i % 2 ? '#e8d8c0' : '#d8b898'), -0.12 + (i % 3) * 0.12, 0.16, 0.53 + Math.floor(i / 3) * 0.13, 0.04, 0.052, 0.04, 8)); return g;
}

// ---------------------------------------------------------------- Moll's Pool

/** A backbone for a long beast lying along x, head at -x: at t 0 (nose) to 1 (tail's end), where it is and how thick. */
const spine = (t: number, L: number, wag: number): { x: number; y: number; z: number; r: number } => ({
  x: -L / 2 + t * L, z: Math.sin(t * 5.2 + 0.6) * wag * t, y: 0,
  r: t < 0.1 ? 0.3 + t * 2.4 : t < 0.2 ? 0.54 - (t - 0.1) * 1.4 : t < 0.5 ? 0.4 + Math.sin((t - 0.2) / 0.3 * PI / 2) * 0.55 : 0.95 * (1 - (t - 0.5) / 0.5) ** 0.85 + 0.05,
});
/**
 * The Moll. n: 0 the suit, on trestles in the boathouse: sailcloth, patches, bottle ends and boots; 1 the same, hung up to dry, with fins on the
 * boots; 2 herself, lying in the pool with lilies on her; 3 herself, come up by the stand to see who it is today. She lies along x, head at -x.
 */
function moll(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group();
  if (n < 2) {
    const L = 9, cloth = ['#5e7a46', '#6a8650', '#557040'].map((c) => flat(c)), patch = ['#8a6a4a', '#7a8a9a', '#a87a4a', '#6a4a5a'].map((c) => flat(c)), thread = flat('#e0d4b0'), boot = flat('#3a2a1e'), r = rnd(8), Y = n ? 1.75 : 1.0, N = 20;
    for (let i = 0; i < N; i++) { const a = spine(i / N, L, 0.5), b = spine((i + 1) / N, L, 0.5), sag = (k: number) => (n ? -Math.sin(k * PI) * 0.35 : -Math.abs(Math.sin(k * PI * 3)) * 0.07), A = new THREE.Vector3(a.x, Y + sag(i / N), a.z), B = new THREE.Vector3(b.x, Y + sag((i + 1) / N), b.z), d = B.clone().sub(A), m = new THREE.Mesh(cyl(b.r * 0.85, a.r * 0.85, d.length() * 1.04, 10), cloth[i % 3]); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); m.scale.z = n ? 0.45 : 0.8; g.add(m);
      if (i > 2 && i % 2) g.add(P(new THREE.ConeGeometry(0.13, 0.3, 4), flat('#a8b060'), a.x, A.y + a.r * 0.78 + 0.08, a.z)); if (i % 3 === 1 && a.r > 0.3) { const s = i % 2 ? 1 : -1, q = P(box(0.42, 0.34, 0.03), patch[i % 4], a.x, A.y - 0.05, a.z + s * a.r * (n ? 0.42 : 0.7), 0, s * 0.05, r() * 0.5); g.add(q); for (let k = 0; k < 4; k++) g.add(P(box(0.05, 0.012, 0.04), thread, a.x - 0.18 + k * 0.12, A.y + 0.12, a.z + s * a.r * (n ? 0.45 : 0.73))); } }
    // The head: two bottle ends, and a smile somebody took trouble over
    const hx = -L / 2 + 0.2; g.add(egg(cloth[0], hx - 0.1, Y + 0.05, 0, 0.75, 0.36, 0.42), P(box(0.9, 0.03, 0.8), flat('#a8443a'), hx - 0.3, Y - 0.12, 0)); for (const s of [-1, 1]) { g.add(P(cyl(0.15, 0.15, 0.06, 14), flat('#2e6a4a'), hx + 0.1, Y + 0.36, s * 0.3, 0, PI / 2 * 0.8 * s), P(cyl(0.07, 0.07, 0.08, 10), flat('#12281c'), hx + 0.08, Y + 0.37, s * 0.325, 0, PI / 2 * 0.8 * s)); for (let k = 0; k < 6; k++) g.add(P(new THREE.ConeGeometry(0.035, 0.11, 4), flat('#f0e8d4'), hx - 0.75 + k * 0.16, Y - 0.16, s * 0.34 * (0.6 + k * 0.08), 0, PI)); }
    // Four legs, four boots. One's odd
    ([[-2.1, 1], [-2.1, -1], [0.9, 1], [0.9, -1]] as const).forEach(([x, s], i) => { const z = s * 0.62, top = Y - 0.35, foot = n ? 0.7 : 0.12; g.add(bar([x, top, z * 0.8], [x + 0.06, foot + 0.1, z], 0.16, cloth[i % 3], 8), P(box(0.34, 0.13, 0.17), i === 3 ? flat('#7a4a2e') : boot, x - 0.06, foot, z), P(cyl(0.1, 0.11, 0.24, 9), i === 3 ? flat('#7a4a2e') : boot, x + 0.05, foot + 0.15, z)); for (let k = 0; k < 3; k++) g.add(P(box(0.02, 0.012, 0.13), thread, x - 0.05 - k * 0.05, foot + 0.07, z)); if (n) g.add(P(box(0.4, 0.03, 0.42), flat('#8aa050'), x - 0.32, foot - 0.03, z)); });
    if (n) { g.add(bar([-L / 2 - 0.9, 3.0, 0], [L / 2 + 0.9, 3.0, 0], 0.025, M.rope)); for (const x of [-L / 2 - 0.9, L / 2 + 0.9]) g.add(P(cyl(0.08, 0.1, 3.1, 8), M.bark, x, 1.55, 0)); for (let i = 0; i < 9; i++) { const x = -L / 2 + 0.5 + i * (L - 1) / 8; g.add(bar([x, 3.0, 0], [x, Y + 0.25, spine((i + 0.5) / 9, L, 0.5).z * 0.6], 0.012, M.rope, 4), P(box(0.05, 0.16, 0.05), M.wood, x, 2.95, 0)); } }
    else for (const x of [-3, -0.6, 1.8, 3.6]) { g.add(P(box(0.12, 0.1, 1.5), M.wood, x, 0.42, 0)); for (const s of [-1, 1]) g.add(bar([x - 0.25, 0, s * 0.62], [x, 0.42, s * 0.5], 0.04, M.wood), bar([x + 0.25, 0, s * 0.62], [x, 0.42, s * 0.5], 0.04, M.wood)); }
    return g;
  }
  // Herself. y 0 is the water: what's under it is only as deep as you'd see
  const L = 16, hide = ['#3e5236', '#485e3c', '#36482f'].map((c) => flat(c)), ridge = flat('#5c6a3a'), moss = flat('#6a8a3a'), pale = flat('#8a9468'), gold = new THREE.MeshBasicMaterial({ color: '#f0b83a' }), N = 34, r = rnd(19);
  for (let i = 0; i < N; i++) { const t = i / (N - 1), s = spine(t, L, 1.9), R = s.r * 1.25, y = -R * 0.62 + (t < 0.12 ? 0.35 : 0) + Math.sin(t * 9) * 0.1; g.add(egg(hide[i % 3], s.x, y, s.z, L / N * 1.1, R, R * 1.15)); if (i > 3 && i < N - 2) { for (const o of [-0.35, 0.35]) g.add(P(new THREE.ConeGeometry(R * 0.2, R * 0.5, 4), ridge, s.x, y + R * 0.98, s.z + o * R * 0.8, 0.4)); if (r() < 0.6) g.add(egg(moss, s.x, y + R * 0.86, s.z + (r() - 0.5) * R, 0.26, 0.1, 0.24, 8)); } }
  for (let i = 0; i < 9; i++) { const t = 0.28 + i * 0.045, s = spine(t, L, 1.9), R = s.r * 1.25, y = R * 0.34 + Math.sin(t * 9) * 0.1, z = s.z + (i % 2 ? 1 : -1) * R * 0.45, q = P(cyl(0.3, 0.3, 0.025, 12), flat(i % 2 ? '#4e8a44' : '#5e9a50'), s.x, y, z, i, (i % 2 ? 1 : -1) * 0.35); g.add(q); if (i % 3 !== 1) for (let k = 0; k < 7; k++) { const a = k * PI * 2 / 7; g.add(P(new THREE.ConeGeometry(0.06, 0.2, 4), flat(i % 2 ? '#f4e8ee' : '#e8a8c0'), s.x + Math.cos(a) * 0.1, y + 0.1, z + Math.sin(a) * 0.1, -a, 0, -0.5)); } }
  // The head, as long as a boat, and an eye each side as big as a plate; and it's on one side, as if you'd said something
  const h = new THREE.Group(), lift = n === 3 ? 1.5 : 0.25; h.add(egg(hide[0], -0.9, 0.02, 0, 1.5, 0.36, 0.56, 18), egg(hide[1], 0.25, 0.2, 0, 0.8, 0.5, 0.7, 16), egg(pale, -0.9, -0.16, 0, 1.42, 0.24, 0.5, 16));
  for (const s of [-1, 1]) { h.add(egg(hide[2], 0.0, 0.52, s * 0.44, 0.34, 0.22, 0.2, 10), P(ball(0.17, 16, 12), gold, -0.06, 0.48, s * 0.52), egg(flat('#14120c'), -0.1, 0.49, s * 0.655, 0.035, 0.13, 0.05, 8), P(ball(0.05, 8, 6), flat('#1e2a1a'), -2.22, 0.24, s * 0.16)); for (let k = 0; k < 9; k++) h.add(P(new THREE.ConeGeometry(0.04, 0.13, 4), flat('#ece4cc'), -2.0 + k * 0.2, -0.06, s * (0.3 + Math.min(k, 5) * 0.045), 0, PI)); }
  h.position.set(-L / 2 + 0.2, lift, 0); h.rotation.set(0.28, 0, n === 3 ? -0.18 : 0); g.add(h); if (n === 3) for (let k = 0; k < 5; k++) g.add(egg(hide[k % 3], -L / 2 + 0.6 + k * 0.42, 1.3 - k * 0.36, 0, 0.5, 0.5 + k * 0.06, 0.52 + k * 0.06));
  return g;
}
/** Bet's table: buns under a cloth, the cash tin, a bell, and what it says on the front. n 1: the pond's free. */
function bunTable(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), bun = flat('#b8783a'), top = flat('#e8d0a0'); g.add(P(box(2.3, 0.07, 0.9), M.wood, 0, 0.86, 0), P(box(2.34, 0.62, 0.03), M.clothRed, 0, 0.58, -0.46)); for (const x of [-1.05, 1.05]) for (const z of [-0.36, 0.36]) g.add(P(box(0.08, 0.84, 0.08), M.darkWood, x, 0.42, z));
  for (let i = 0; i < 14; i++) { const k = i < 9 ? 0 : i < 13 ? 1 : 2, j = k === 0 ? i : k === 1 ? i - 9 : 0, c = k === 0 ? 3 : 2, x = -0.75 + (j % c) * 0.2 + k * 0.1, z = -0.2 + Math.floor(j / c) * 0.2 + k * 0.1; g.add(egg(bun, x, 0.95 + k * 0.1, z, 0.105, 0.075, 0.105, 10), P(box(0.11, 0.012, 0.02), top, x, 1.024 + k * 0.1, z), P(box(0.02, 0.012, 0.11), top, x, 1.025 + k * 0.1, z)); }
  g.add(P(box(0.3, 0.16, 0.22), M.iron, 0.2, 0.97, 0.05), P(cyl(0.03, 0.1, 0.13, 12), M.bronze, 0.7, 0.96, -0.1), P(cyl(0.013, 0.013, 0.1, 6), M.wood, 0.7, 1.07, -0.1)); const lines: [string, number][] = n ? [['THE POND IS FREE', 54], ['Buns, 1 mark', 40]] : [['THE MOLL', 66], ['at 3 o’clock. 1 mark, with a BUN', 36]]; g.add(P(card(2.2, 0.56), words('mw_buns' + n, 660, 168, lines, '#f4ecd8'), 0, 0.58, -0.48, PI)); return g;
}
/** A notice on a post, looking along +z. */
function notice(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(); g.add(P(box(0.11, 1.7, 0.11), M.darkWood, 0, 0.85, -0.07), P(box(1.5, 0.9, 0.05), M.wood, 0, 1.4, 0));
  const say: [[string, number][], string][] = [[[['She comes up', 62], ['when she LIKES', 62], ['(mind the edge)', 32]], '#f0e8d4'], [[['NO NETS', 110], ['By order of the Assembly of Callis', 30]], '#b82a1e'], [[['SKELL SCHOOL', 66], ['Wipe Your Feet', 42]], '#f0e8d4'], [[['THIS IS AN EDGE', 60], ['M. Tous', 32]], '#f0e8d4'], [[['ONE HAND EACH', 64], ['M. Hobb', 36]], '#f0e8d4'], [[['WHO PUT UP TWO', 44], ['and who it was for', 32], ['Mags: Gran.  Will: Tess.  Tess: Will.', 23], ['Linnet: her dad.  Both Hobbs: each other.', 21], ['and Ivo, for the lamps', 25]], '#f0e8d4'], [[['THE HORSES GO ROUND', 46], ['She’s not moving', 40]], '#f0e8d4']]; const [l, ink] = say[n] ?? say[0]; g.add(P(card(1.44, 0.84), words('mw_note' + n, 480, 280, l, ink), 0, 1.4, 0.03)); return g;
}
/** An easel with a half-done beast on it, a stool, and a good deal of brown. It looks along -z. */
function easel(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(); g.add(bar([-0.45, 0, 0.1], [-0.08, 1.85, 0], 0.03, M.wood), bar([0.45, 0, 0.1], [0.08, 1.85, 0], 0.03, M.wood), bar([0, 0, -0.65], [0, 1.7, 0], 0.03, M.wood), P(box(1, 0.05, 0.1), M.wood, 0, 0.84, 0.1), P(box(1.15, 0.8, 0.03), flat('#efe6d0'), 0, 1.28, 0.1, 0, 0.06));
  g.add(P(card(1.1, 0.75), picture('mw_study', 440, 300, true, (c) => { c.clearRect(0, 0, 440, 300); c.fillStyle = '#7a9a8a'; c.fillRect(20, 170, 400, 90); c.fillStyle = '#5a6a3a'; c.beginPath(); c.moveTo(40, 168); c.quadraticCurveTo(90, 120, 130, 160); c.quadraticCurveTo(220, 90, 300, 150); c.quadraticCurveTo(350, 170, 410, 158); c.lineTo(410, 178); c.lineTo(40, 178); c.fill(); c.fillStyle = '#3a2a1e'; c.fillRect(150, 176, 22, 30); c.fillRect(144, 200, 34, 10); c.fillRect(256, 176, 22, 30); c.fillRect(250, 200, 34, 10); c.fillStyle = '#e0c050'; c.beginPath(); c.arc(72, 142, 7, 0, PI * 2); c.fill(); c.fillStyle = '#4a3a2a'; c.font = 'italic 20px Georgia, serif'; c.fillText('laces?', 196, 236); }), 0, 1.28, 0.122, 0, 0.06));
  g.add(P(cyl(0.2, 0.2, 0.05, 12), M.wood, 0.1, 0.46, 1.0)); for (let i = 0; i < 3; i++) g.add(bar([0.1, 0.45, 1], [0.1 + Math.cos(i * 2.1) * 0.24, 0, 1 + Math.sin(i * 2.1) * 0.24], 0.024, M.wood)); g.add(P(box(0.5, 0.12, 0.32), M.darkWood, 0.85, 0.06, 0.6)); for (let i = 0; i < 6; i++) g.add(P(cyl(0.035, 0.035, 0.08, 8), flat(['#5a3a22', '#6a4628', '#4a301c', '#7a5632', '#3e7a4a', '#5a3a22'][i]), 0.68 + (i % 3) * 0.16, 0.15, 0.53 + Math.floor(i / 3) * 0.14)); return g;
}

export function morrowFurniture(M: PropMaterials, item: string, n: number): THREE.Group | null {
  switch (item) {
    case 'mw_desk': return desk(M, n);
    case 'mw_teacher': return teacher(M);
    case 'mw_board': return blackboard(M, n);
    case 'mw_pegs': return pegs(M, n);
    case 'mw_stove': return stove(M);
    case 'mw_bell': return schoolBell(M);
    case 'mw_cloth': return backcloth(M, n);
    case 'mw_weights': return weights(M, n);
    case 'mw_cart': return slateCart(M, n);
    case 'mw_pail': { const g = new THREE.Group(); g.add(P(cyl(0.16, 0.2, 0.32, 12), M.wood, 0, 0.16, 0), P(cyl(0.165, 0.165, 0.02, 12), M.darkWood, 0, 0.325, 0), P(new THREE.TorusGeometry(0.185, 0.013, 5, 18), M.iron, 0, 0.1, 0, 0, PI / 2), egg(flat('#ece4d4'), 0, 0.4, 0, 0.17, 0.1, 0.15, 10)); return g; } // (and the cushion off the stand)
    case 'mw_mule': return mule(M, n);
    case 'mw_seesaw': return seesaw(M);
    case 'mw_hop': return hopscotch();
    case 'mw_buckets': return buckets(M);
    case 'mw_moll': return moll(M, n);
    case 'mw_buns': return bunTable(M, n);
    case 'mw_notice': return notice(M, n);
    case 'mw_easel': return easel(M);
  }
  return null;
}
