import * as THREE from 'three';
import { P, rnd } from './guildProps';
import { bellTent, logSeat } from './campProps';
import { box, cyl, flameCard, flat, signBox, textTexture, type PropMaterials } from './props';

// For Oake & Tripp (data/content/oakeAndTripp.ts): the front door of an office that hasn't been built, what's at the end of each expedition, the camp that's put up
// on the way, and the small ones that you can take home. Asked for by name through serraFurniture ('sv_ex_…').

const BRASS = '#c8a040', GREEN = '#2e6a50', PAPER = '#efe6d0', INK = '#2e261e', MOSS = '#5a7a3a';
const ball = (r: number, m: THREE.Material, x: number, y: number, z: number, sy = 1): THREE.Mesh => { const o = P(new THREE.SphereGeometry(r, 10, 8), m, x, y, z); o.scale.y = sy; return o; };
const board = (text: string, w: number, h: number, bg: string, fg: string, size: number, M: PropMaterials): THREE.Mesh => {
  const f = new THREE.MeshLambertMaterial({ map: textTexture(text, 512, Math.round((512 * h) / w), bg, fg, size) }); return new THREE.Mesh(signBox(w, h, 0.05), [M.darkWood, M.darkWood, M.darkWood, M.darkWood, f, f]);
};
let chart: THREE.MeshLambertMaterial | null = null;
/** Everywhere they've been, with a red thread to it. */
function chartMat(): THREE.MeshLambertMaterial {
  if (chart) return chart;
  const c = document.createElement('canvas'); c.width = 320; c.height = 220; const x = c.getContext('2d')!, r = rnd(41); x.fillStyle = '#e4d6b0'; x.fillRect(0, 0, 320, 220);
  for (const [cx, cy, s, col] of [[80, 92, 56, '#a9b87c'], [214, 60, 46, '#b8a870'], [226, 158, 40, '#c8986a']] as const) { x.fillStyle = col; x.strokeStyle = '#6a5a3a'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI * 2, k = s * (0.78 + r() * 0.4); x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * k, cy + Math.sin(a) * k * 0.8); } x.closePath(); x.fill(); x.stroke(); }
  x.strokeStyle = '#b8342a'; x.lineWidth = 3; x.setLineDash([7, 5]); x.beginPath(); x.moveTo(84, 84); x.lineTo(62, 112); x.lineTo(104, 62); x.lineTo(210, 78); x.lineTo(234, 36); x.lineTo(228, 176); x.stroke(); x.setLineDash([]);
  x.fillStyle = '#b8342a'; for (const [a, b] of [[62, 112], [104, 62], [210, 78], [234, 36], [228, 176]]) { x.beginPath(); x.arc(a, b, 6, 0, 7); x.fill(); } x.fillStyle = INK; x.font = 'italic 15px Georgia, serif'; x.fillText('Here. Probably.', 200, 206); x.fillText('You are out.', 12, 22);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (chart = new THREE.MeshLambertMaterial({ map: t }));
}
/** The door, in its frame, and nothing else. Front to +z. `open`: on its hinges, inward. */
function door(M: PropMaterials, open: boolean): THREE.Group {
  const g = new THREE.Group(), green = flat(GREEN), dark = flat('#235240'), brass = flat(BRASS);
  for (const s of [-1, 1]) g.add(P(box(0.16, 2.44, 0.22), M.darkWood, s * 0.66, 1.22, 0), P(box(0.34, 0.14, 0.5), M.stone, s * 0.66, 0.07, 0), P(box(0.08, 0.6, 0.08), M.wood, s * 0.66, 0.34, -0.3, 0, -0.7));
  g.add(P(box(1.6, 0.18, 0.28), M.darkWood, 0, 2.52, 0), P(box(1.76, 0.07, 0.38), M.wood, 0, 2.64, 0), P(box(1.16, 0.06, 0.34), M.stone, 0, 0.03, 0.02));
  const leaf = new THREE.Group(); leaf.position.set(-0.57, 0, 0); leaf.rotation.y = open ? 1.9 : 0;
  leaf.add(P(box(1.13, 2.32, 0.08), green, 0.57, 1.24, 0)); for (const [y, h] of [[0.58, 0.72], [1.72, 0.94]]) for (const x of [0.31, 0.83]) { leaf.add(P(box(0.4, h, 0.1), dark, x, y, 0), P(box(0.32, h - 0.08, 0.115), green, x, y, 0)); }
  leaf.add(P(box(0.34, 0.09, 0.13), brass, 0.57, 1.12, 0), P(box(0.26, 0.03, 0.14), flat('#1e1a16'), 0.57, 1.12, 0)); for (const z of [-0.09, 0.09]) leaf.add(ball(0.055, brass, 1.02, 1.1, z)); leaf.add(P(box(0.07, 0.15, 0.1), brass, 1.02, 0.93, 0), P(box(0.02, 0.06, 0.11), flat('#1e1a16'), 1.02, 0.92, 0));
  leaf.add(P(new THREE.TorusGeometry(0.075, 0.018, 6, 14), brass, 0.57, 1.5, 0.08)); for (const y of [0.4, 2.1]) leaf.add(P(cyl(0.03, 0.03, 0.16, 6), M.iron, 0, y, 0.03)); g.add(leaf); return g;
}
/** Oake & Tripp: the door, with the office behind it (n 0: shut, and a year of leaves; 1: open, and swept, and a window's come). */
export function exOffice(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), r = rnd(17), open = n === 1, d = door(M, open), paper = flat(PAPER), brass = flat(BRASS), leafs = ['#b8702a', '#8a4a22', '#c8943a', '#7a5a2a'].map((c) => flat(c)); g.add(d);
  const s = board('OAKE & TRIPP', 1.7, 0.36, '#2e5a48', '#ecd89a', 62, M); s.position.set(0, 2.92, 0); g.add(s); const e = board('EXPEDITIONS', 1.1, 0.2, '#ecd89a', '#2e3a2e', 60, M); e.position.set(0, 2.62 + 0.0, 0.2); e.position.y = 2.36; e.position.z = 0.17; g.add(e);
  // (the mat, and the scraper, and the umbrellas: outside, where they ought to be)
  g.add(P(box(0.9, 0.03, 0.5), flat('#8a6a3a'), 0, 0.03, 0.56), P(box(0.74, 0.035, 0.36), flat('#6a4e2a'), 0, 0.032, 0.56), P(cyl(0.14, 0.12, 0.52, 10), M.bronze, -1.05, 0.26, 0.3)); for (const [x, z, c] of [[-1.1, 0.27, '#3a3a4a'], [-1.0, 0.34, '#7a2e2e']] as const) g.add(P(cyl(0.035, 0.02, 0.86, 7), flat(c), x, 0.62, z, 0, 0.06, 0.08), P(box(0.03, 0.03, 0.14), M.wood, x - 0.03, 1.06, z + 0.03));
  // (the map of it all, on its easel)
  for (const x of [-0.55, 0.55]) g.add(P(box(0.07, 1.9, 0.07), M.wood, -2.5 + x, 0.93, 1.5, 0, -0.13)); g.add(P(box(0.07, 1.8, 0.07), M.wood, -2.5, 0.86, 1.1, 0, 0.24), P(box(1.5, 0.08, 0.14), M.wood, -2.5, 0.72, 1.6)); const map = new THREE.Mesh(signBox(1.5, 1.03, 0.04), [M.darkWood, M.darkWood, M.darkWood, M.darkWood, chartMat(), M.wood]); map.position.set(-2.5, 1.3, 1.5); map.rotation.x = -0.13; g.add(map);
  // Inside, which is outside
  g.add(P(box(4.6, 0.03, 3.4), flat('#7a3038'), 0, 0.02, -2.35), P(box(4.2, 0.034, 3.0), flat('#a84a48'), 0, 0.022, -2.35), P(box(3.7, 0.038, 2.5), flat('#7a3038'), 0, 0.024, -2.35), P(box(1.1, 0.042, 1.1), flat('#d8b070'), 0, 0.026, -2.35, Math.PI / 4));
  g.add(P(box(1.9, 0.08, 0.86), M.darkWood, 0.9, 0.8, -2.2)); for (const x of [-1, 1]) g.add(P(box(0.5, 0.72, 0.74), M.wood, 0.9 + x * 0.66, 0.4, -2.2)); for (const x of [-1, 1]) for (const y of [0.22, 0.45, 0.66]) g.add(P(box(0.42, 0.17, 0.03), M.darkWood, 0.9 + x * 0.66, y, -2.58), ball(0.025, brass, 0.9 + x * 0.66, y, -2.61));
  g.add(P(box(0.62, 0.02, 0.42), flat('#2e5a48'), 0.9, 0.85, -2.24), P(box(0.4, 0.025, 0.3), paper, 0.9, 0.86, -2.24, 0.1), P(cyl(0.05, 0.11, 0.05, 10), brass, 1.55, 0.865, -2.2), P(cyl(0.02, 0.02, 0.34, 6), brass, 1.55, 1.03, -2.2), P(cyl(0.05, 0.16, 0.16, 12), flat('#3a7a5a'), 1.55, 1.24, -2.2), ball(0.05, open ? M.glow : paper, 1.55, 1.15, -2.2));
  const chair = (x: number, z: number, ry: number) => { const c = new THREE.Group(); c.add(P(box(0.6, 0.1, 0.56), flat('#6a2e2e'), 0, 0.46, 0), P(box(0.64, 0.76, 0.1), flat('#7a3636'), 0, 0.88, -0.27), P(box(0.7, 0.06, 0.14), M.darkWood, 0, 1.28, -0.27)); for (const a of [-1, 1]) { c.add(P(box(0.08, 0.07, 0.5), M.darkWood, a * 0.34, 0.7, 0)); for (const b of [-1, 1]) c.add(P(box(0.07, 0.42, 0.07), M.darkWood, a * 0.26, 0.21, b * 0.23)); } c.position.set(x, 0, z); c.rotation.y = ry; g.add(c); };
  chair(0.9, open ? -3.75 : -3.0, 0); chair(-1.9, -3.1, 0.35);
  g.add(P(box(0.06, 1.75, 0.06), M.darkWood, 2.1, 0.87, -3.4)); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; g.add(P(box(0.24, 0.04, 0.04), M.darkWood, 2.1 + Math.cos(a) * 0.11, 1.62, -3.4 + Math.sin(a) * 0.11, -a), P(box(0.36, 0.05, 0.05), M.darkWood, 2.1 + Math.cos(a) * 0.16, 0.04, -3.4 + Math.sin(a) * 0.16, -a)); } g.add(P(box(0.3, 0.84, 0.14), flat('#8a6a3a'), 2.24, 1.16, -3.3), ball(0.15, flat('#6a5a3a'), 2.1, 1.82, -3.4, 0.6), P(cyl(0.27, 0.27, 0.03, 14), flat('#6a5a3a'), 2.1, 1.77, -3.4));
  if (!open) {
    for (let i = 0; i < 64; i++) g.add(P(box(0.11, 0.015, 0.07), leafs[i % 4], -2.2 + r() * 4.4, 0.05 + r() * 0.03, -4.0 + r() * 3.3, r() * 3, r() * 0.5, r() * 0.5)); for (let i = 0; i < 16; i++) g.add(P(box(0.1, 0.015, 0.07), leafs[i % 4], 0.05 + r() * 1.7, 0.86 + r() * 0.02, -2.55 + r() * 0.7, r() * 3, r() * 0.3)); for (let i = 0; i < 6; i++) g.add(P(box(0.1, 0.015, 0.07), leafs[i % 4], -2.1 + r() * 0.4, 0.53, -3.3 + r() * 0.4, r() * 3));
    // (what she's had to make do with)
    for (const y of [0.1, 0.34, 0.58]) g.add(P(box(1.1, 0.18, 0.7), M.wood, 1.9, y + 0.02, 3.5)); for (const x of [-0.5, 0.5]) g.add(P(box(0.08, 0.72, 0.74), M.darkWood, 1.9 + x, 0.36, 3.5)); g.add(P(box(0.52, 0.06, 0.38), flat('#7a3a2a'), 1.8, 0.75, 3.5, 0.06), P(box(0.48, 0.03, 0.34), paper, 1.8, 0.79, 3.5, 0.06), P(cyl(0.05, 0.06, 0.08, 8), flat('#2a2a34'), 2.22, 0.76, 3.62), P(box(0.01, 0.2, 0.04), paper, 2.23, 0.86, 3.62, 0, 0.3, 0.2), P(cyl(0.055, 0.045, 0.1, 10), flat('#e8e0cc'), 2.25, 0.77, 3.36));
  } else {
    // (a window. You can see right through it.)
    for (const x of [-0.5, 0, 0.5]) g.add(P(box(x ? 0.1 : 0.05, 1.3, 0.12), M.wood, 2.2 + x, 1.5, 0)); for (const y of [0.88, 1.5, 2.12]) g.add(P(box(1.1, y === 1.5 ? 0.05 : 0.1, 0.12), M.wood, 2.2, y, 0)); for (const x of [-0.5, 0.5]) g.add(P(box(0.1, 0.86, 0.1), M.darkWood, 2.2 + x, 0.43, 0), P(box(0.3, 0.07, 0.5), M.darkWood, 2.2 + x, 0.035, 0), P(box(0.2, 1.16, 0.03), flat('#e0c890'), 2.2 + x * 0.86, 1.5, -0.1)); g.add(P(box(1.04, 0.2, 0.24), M.darkWood, 2.2, 0.76, 0.2)); for (let i = 0; i < 7; i++) g.add(ball(0.06, flat(['#d8483a', '#f0e0a0', '#e08aa0'][i % 3]), 1.78 + i * 0.14, 0.94 + (i % 2) * 0.05, 0.2), P(box(0.05, 0.12, 0.05), flat(MOSS), 1.78 + i * 0.14, 0.86, 0.2));
  }
  return g;
}

/** The first milestone. */
export function exNought(M: PropMaterials, small = false): THREE.Group {
  const g = new THREE.Group(), face = new THREE.MeshLambertMaterial({ map: textTexture('0', 128, 160, '#b8b2a2', INK, 108) }), moss = flat(MOSS);
  g.add(P(box(0.54, 0.74, 0.3), M.stone, 0, 0.3, 0), P(cyl(0.27, 0.27, 0.3, 16), M.stone, 0, 0.67, 0, 0, Math.PI / 2)); const f = P(new THREE.PlaneGeometry(0.4, 0.5), face, 0, 0.46, 0.156); g.add(f);
  for (const [x, y, z, s] of [[-0.2, 0.8, 0.02, 0.1], [-0.1, 0.9, -0.05, 0.12], [0.24, 0.16, 0.1, 0.1], [-0.25, 0.1, 0.1, 0.12], [0.1, 0.06, 0.17, 0.09]]) g.add(ball(s, moss, x, y, z, 0.5)); if (small) return g;
  const r = rnd(5); for (let i = 0; i < 9; i++) g.add(P(box(0.5 + r() * 0.3, 0.06, 0.4 + r() * 0.2), M.cobble, -0.7 + r() * 1.4, 0.015, 0.7 + i * 0.5, r())); g.add(P(box(0.2, 0.012, 0.15), flat(PAPER), 0.5, 0.05, 0.3, 0.4), ball(0.05, M.stone, 0.5, 0.08, 0.3, 0.7)); return g;
}
/** A bell with nothing in it. n 1: with a fence post on a chain in it. */
export function exBell(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), pts = [[0.02, 1.5], [0.34, 1.46], [0.5, 1.25], [0.56, 0.9], [0.66, 0.5], [0.84, 0.16], [0.98, 0]].map(([x, y]) => new THREE.Vector2(x, y)), br = new THREE.MeshStandardMaterial({ color: '#8a6a3a', metalness: 0.55, roughness: 0.5, side: THREE.DoubleSide });
  const b = P(new THREE.LatheGeometry(pts, 24), br, 0, 1.05, 0); g.add(b, P(new THREE.TorusGeometry(0.97, 0.05, 8, 28), br, 0, 1.06, 0, 0, Math.PI / 2), P(new THREE.TorusGeometry(0.6, 0.03, 6, 24), br, 0, 1.78, 0, 0, Math.PI / 2), P(new THREE.TorusGeometry(0.16, 0.05, 8, 14), br, 0, 2.62, 0), ...[-1, 1].map((s) => P(box(0.28, 3.3, 0.28), M.darkWood, s * 1.45, 1.6, 0)), P(box(3.4, 0.3, 0.34), M.darkWood, 0, 3.0, 0));
  for (const s of [-1, 1]) for (const z of [-1, 1]) g.add(P(box(0.16, 1.7, 0.16), M.darkWood, s * 1.45, 0.72, z * 0.5, 0, -z * 0.62)); g.add(P(box(1.9, 0.1, 1.0), M.thatch, 0, 3.5, 0.42, 0, 0.62), P(box(1.9, 0.1, 1.0), M.thatch, 0, 3.5, -0.42, 0, -0.62), P(box(3.9, 0.1, 1.1), M.wood, 0, 3.42, 0.45, 0, 0.62), P(box(3.9, 0.1, 1.1), M.wood, 0, 3.42, -0.45, 0, -0.62), P(box(3.9, 0.14, 0.16), M.darkWood, 0, 3.74, 0));
  if (n === 1) g.add(P(box(0.12, 0.7, 0.12), M.wood, 0.1, 0.94, 0, 0, 0, 0.12), P(cyl(0.02, 0.02, 0.7, 5), M.iron, 0.03, 1.6, 0), P(cyl(0.02, 0.02, 1.0, 5), M.rope, 0.16, 0.5, 0.06)); return g;
}
/** Breakfast for twelve. n 1: cleared, washed, and stacked at the end. */
export function exTable(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), r = rnd(12), moss = flat(MOSS), white = flat('#d8d4c4'), egg = flat('#efe2c8'), plate = flat('#c8ccc8'), clean = n === 1, L = 7.4;
  g.add(P(box(L, 0.1, 1.3), M.darkWood, 0, 0.78, 0)); for (const x of [-1, 0, 1]) for (const z of [-1, 1]) g.add(P(box(0.14, 0.76, 0.14), M.darkWood, x * (L / 2 - 0.4), 0.38, z * 0.48));
  if (!clean) { g.add(P(box(L + 0.1, 0.03, 1.4), white, 0, 0.845, 0)); for (const z of [-1, 1]) for (let i = 0; i < 12; i++) { const h = 0.2 + r() * 0.22; g.add(P(box(L / 12 + 0.02, h, 0.03), white, -L / 2 + (i + 0.5) * (L / 12), 0.85 - h / 2, z * 0.7)); } for (let i = 0; i < 26; i++) g.add(ball(0.05 + r() * 0.09, moss, -L / 2 + r() * L, 0.86, -0.6 + r() * 1.2, 0.35)); for (let i = 0; i < 40; i++) g.add(P(box(0.1, 0.012, 0.07), flat(i % 2 ? '#c8802a' : '#a85a22'), -L / 2 + r() * L, 0.868 + r() * 0.02, -0.6 + r() * 1.2, r() * 3)); }
  const at = (i: number): [number, number, number] => (i < 5 ? [-2.8 + i * 1.4, 0.46, 0] : i < 10 ? [-2.8 + (i - 5) * 1.4, -0.46, Math.PI] : [i === 10 ? -L / 2 + 0.32 : L / 2 - 0.32, 0, i === 10 ? -Math.PI / 2 : Math.PI / 2]);
  for (let i = 0; i < 12; i++) {
    const [x, z, ry] = at(i), c = new THREE.Group(); c.position.set(x + Math.sin(ry) * 0.72, 0, z + Math.cos(ry) * 0.72); c.rotation.set(0, ry + Math.PI + (r() - 0.5) * 0.25, 0); if (i === 7) c.rotation.y += 0.7;
    c.add(P(box(0.5, 0.07, 0.48), M.wood, 0, 0.46, 0), P(box(0.5, 0.09, 0.06), M.darkWood, 0, 1.1, -0.22), P(box(0.34, 0.4, 0.04), M.wood, 0, 0.84, -0.22)); for (const a of [-1, 1]) c.add(P(box(0.06, 1.1, 0.06), M.darkWood, a * 0.22, 0.55, -0.22), P(box(0.06, 0.46, 0.06), M.darkWood, a * 0.22, 0.23, 0.2)); g.add(c); if (clean) continue;
    g.add(P(cyl(0.17, 0.13, 0.025, 14), plate, x, 0.875, z), P(cyl(0.05, 0.03, 0.08, 10), plate, x, 0.925, z), P(box(0.02, 0.012, 0.16), M.iron, x + 0.22, 0.87, z, ry)); if (i !== 7) g.add(ball(0.05, egg, x, 0.99, z, 1.3)); else g.add(P(cyl(0.05, 0.045, 0.03, 10), egg, x, 0.975, z), P(box(0.15, 0.01, 0.11), flat(PAPER), x - 0.16, 0.87, z - 0.02, 0.3)); if (i % 3 === 1) g.add(ball(0.09, moss, x + 0.05, 0.89, z + 0.05, 0.4));
  }
  if (clean) { for (let i = 0; i < 12; i++) g.add(P(cyl(0.17, 0.13, 0.025, 14), plate, 2.9, 0.845 + i * 0.027, 0.1)); for (let i = 0; i < 6; i++) g.add(P(cyl(0.05, 0.03, 0.08, 10), plate, 2.45 + (i % 3) * 0.13, 0.87, -0.1 + Math.floor(i / 3) * 0.14)); g.add(P(box(0.6, 0.12, 0.42), white, -2.8, 0.89, 0)); }
  else for (const x of [-1.9, 0.1, 2.0]) g.add(P(cyl(0.09, 0.14, 0.05, 10), flat('#a8a090'), x, 0.88, 0), P(cyl(0.02, 0.02, 0.28, 6), flat('#a8a090'), x, 1.0, 0), P(cyl(0.03, 0.035, 0.12, 8), flat('#e8dcb8'), x, 1.19, 0));
  return g;
}
/** A box for letters, in Charter blue. */
export function exPost(M: PropMaterials, small = false): THREE.Group {
  const g = new THREE.Group(), blue = flat('#2f528f'), dk = flat('#22406f'), gold = flat('#e0c060'); g.add(P(cyl(0.34, 0.34, 0.14, 18), dk, 0, 0.07, 0), P(cyl(0.29, 0.29, 1.2, 18), blue, 0, 0.72, 0), P(cyl(0.34, 0.34, 0.08, 18), dk, 0, 1.34, 0), ball(0.31, blue, 0, 1.37, 0, 0.5), ball(0.05, gold, 0, 1.55, 0));
  g.add(P(box(0.34, 0.05, 0.1), flat('#14181e'), 0, 1.12, 0.26), P(box(0.38, 0.025, 0.14), dk, 0, 1.17, 0.28)); for (const y of [0.32, 1.0]) g.add(P(cyl(0.3, 0.3, 0.025, 18), gold, 0, y, 0)); const c = board('NEXT COLLECTION: in the spring', 0.34, 0.2, PAPER, INK, 30, M); c.position.set(0, 0.78, 0.29); g.add(c);
  if (!small) { const r = rnd(3); for (let i = 0; i < 7; i++) g.add(ball(0.08 + r() * 0.1, M.stone, -0.6 + r() * 1.2, 0.03, -0.5 + r() * 1.0, 0.6)); g.rotation.z = 0.05; const o = new THREE.Group(); o.add(g); return o; } return g;
}
/** Where he'd got to. */
export function exOakeCamp(M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), tent = bellTent(M, 1.7, '#8a6a3a', '#d8c8a0'); tent.position.set(-1.6, 0, 1.4); tent.rotation.y = Math.PI * 0.85; g.add(tent, campfire(M, 0.7).translateX(2.9).translateZ(0.9));
  // (his chair, with the seat worn to the shape of him, and the box he uses for a table)
  for (const s of [-1, 1]) g.add(P(box(0.05, 1.15, 0.05), M.wood, 1.6 + s * 0.3, 0.45, -0.75, 0, 0.72), P(box(0.05, 1.3, 0.05), M.wood, 1.6 + s * 0.3, 0.55, -0.7, 0, -0.6)); g.add(P(box(0.56, 0.03, 0.62), flat('#3a6a8a'), 1.6, 0.44, -0.78, 0, -0.12), P(box(0.56, 0.66, 0.03), flat('#3a6a8a'), 1.6, 0.8, -0.34, 0, 0.35));
  g.add(P(box(0.5, 0.4, 0.4), M.wood, 2.4, 0.2, -0.8), P(cyl(0.1, 0.12, 0.16, 12), flat('#c8b890'), 2.3, 0.48, -0.8), P(cyl(0.05, 0.04, 0.08, 10), flat('#e8e0cc'), 2.52, 0.44, -0.72), P(box(0.16, 0.03, 0.12), flat('#b8842a'), 2.5, 0.42, -0.92)); for (const s of [0, 1]) g.add(P(box(0.14, 0.34, 0.16), flat('#4a3422'), 1.15 + s * 0.2, 0.17, -1.35 - s * 0.05, 0.15), P(box(0.14, 0.1, 0.28), flat('#4a3422'), 1.15 + s * 0.2, 0.05, -1.43 - s * 0.05, 0.15)); return g;
}
/** A fire that's had a pot on it. */
export function campfire(M: PropMaterials, s = 1): THREE.Group {
  const g = new THREE.Group(); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; g.add(ball(0.13 * s, M.stone, Math.cos(a) * 0.55 * s, 0.05, Math.sin(a) * 0.55 * s, 0.75)); } for (let i = 0; i < 3; i++) g.add(P(cyl(0.07 * s, 0.08 * s, 0.85 * s, 7), M.bark, 0, 0.1 * s + i * 0.03, 0, (i * Math.PI) / 3, 0, Math.PI / 2));
  g.add(P(cyl(0.34 * s, 0.38 * s, 0.05, 12), M.embers, 0, 0.07, 0)); for (let i = 0; i < 3; i++) g.add(new THREE.Mesh(flameCard(0.62 * s, 0.9 * s, 0, 0, (i * Math.PI) / 3), M.fire)); const o = new THREE.Group(); o.add(g); return o;
}
/** The night's camp: a tent, a fire with a pot over it, two logs to sit on, and everybody's bags. `n` makes each one different. */
export function exCamp(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), r = rnd(n + 3), tents = [['#3a6a5a', '#e0d4b0'], ['#8a3a34', '#e8dcc0'], ['#3a5278', '#d8ccaa']][n % 3], t = bellTent(M, 2.1, tents[0], tents[1]); t.position.set(-3.1, 0, -2.3); t.rotation.y = 0.9; g.add(t, campfire(M));
  for (const [x, z, a] of [[0, 2.1, 0], [2.3, -0.2, Math.PI / 2]]) { const l = logSeat(M, 2.3, n + x); l.position.set(x, 0, z); l.rotation.y = a; g.add(l); } for (const s of [-1, 1]) g.add(P(box(0.06, 1.5, 0.06), M.bark, s * 0.75, 0.72, 0, 0, 0, s * 0.12)); g.add(P(cyl(0.03, 0.03, 1.6, 6), M.bark, 0, 1.42, 0, 0, 0, Math.PI / 2), P(cyl(0.01, 0.01, 0.46, 4), M.iron, 0, 1.18, 0), P(cyl(0.2, 0.16, 0.24, 12), M.iron, 0, 0.85, 0));
  for (let i = 0; i < 4; i++) { const c = flat(['#7a5a34', '#5a6a42', '#8a4a34', '#4a5a72'][i]), x = -0.9 - i * 0.55 + r() * 0.1, z = -2.4 - (i % 2) * 0.35; g.add(P(box(0.42, 0.46, 0.3), c, x, 0.23, z, r() * 0.6), P(cyl(0.09, 0.09, 0.44, 8), flat('#c8b890'), x, 0.53, z, r() * 0.6, 0, Math.PI / 2)); } g.add(P(new THREE.TorusGeometry(0.2, 0.05, 6, 16), M.rope, 1.5, 0.06, -1.9, 0, Math.PI / 2), P(new THREE.TorusGeometry(0.17, 0.05, 6, 16), M.rope, 1.5, 0.14, -1.9, 0, Math.PI / 2)); return g;
}

/** To take home: each of them small. */
export function exSmall(M: PropMaterials, what: string): THREE.Group | null {
  const g = new THREE.Group();
  if (what === 'nought') { const f = new THREE.MeshLambertMaterial({ map: textTexture('0', 200, 256, '#e8e0cc', '#4a4640', 190) }); g.add(P(box(0.78, 0.98, 0.05), M.darkWood, 0, 0.56, 0, 0, -0.14), P(new THREE.PlaneGeometry(0.64, 0.84), f, 0, 0.56, 0.032, 0, -0.14), P(box(0.05, 0.9, 0.05), M.wood, 0, 0.42, -0.2, 0, 0.24)); return g; }
  if (what === 'bell') { const b = exBell(M, 0); b.scale.setScalar(0.3); g.add(b); return g; }
  if (what === 'egg') { g.add(P(cyl(0.2, 0.24, 0.5, 14), M.darkWood, 0, 0.25, 0), P(cyl(0.26, 0.26, 0.05, 16), M.wood, 0, 0.52, 0), P(cyl(0.14, 0.16, 0.04, 14), flat('#6a2e3a'), 0, 0.56, 0), P(cyl(0.02, 0.06, 0.1, 10), flat(BRASS), 0, 0.62, 0), P(cyl(0.07, 0.03, 0.07, 12), flat(BRASS), 0, 0.7, 0), ball(0.068, flat('#efe2c8'), 0, 0.77, 0, 1.3)); return g; }
  if (what === 'post') { const b = exPost(M, true); b.scale.setScalar(0.5); g.add(b); return g; }
  if (what === 'door') return door(M, false);
  return null;
}
/** By name ('sv_ex_…'), for the story's props and for houses. */
export function exProp(M: PropMaterials, item: string, n: number): THREE.Group | null {
  switch (item) { case 'sv_ex_office': return exOffice(M, n); case 'sv_ex_nought': return exNought(M); case 'sv_ex_bell': return exBell(M, n); case 'sv_ex_table': return exTable(M, n); case 'sv_ex_post': return exPost(M); case 'sv_ex_oakecamp': return exOakeCamp(M); case 'sv_ex_log': return logSeat(M, 2.6, n); default: return item.startsWith('sv_ex_f_') ? exSmall(M, item.slice(8)) : null; }
}
/** What they've each got on their backs. */
export function pack(M: PropMaterials, n: number): THREE.Group {
  const g = new THREE.Group(), c = flat(['#7a5a34', '#5a6a42', '#8a4a34'][n % 3]), d = flat(['#5e4426', '#444f32', '#6a3626'][n % 3]); g.add(P(box(0.46, 0.5, 0.24), c, 0, 1.12, -0.3), P(box(0.48, 0.16, 0.27), d, 0, 1.32, -0.3), P(box(0.3, 0.2, 0.08), d, 0, 1.02, -0.45), P(box(0.05, 0.05, 0.02), flat(BRASS), 0, 1.08, -0.5), P(cyl(0.09, 0.09, 0.56, 9), flat('#c8b890'), 0, 1.47, -0.3, 0, 0, Math.PI / 2)); for (const s of [-1, 1]) g.add(P(cyl(0.095, 0.095, 0.04, 9), d, s * 0.16, 1.47, -0.3, 0, 0, Math.PI / 2));
  g.add(n % 3 === 0 ? P(cyl(0.1, 0.08, 0.13, 10), M.iron, 0.3, 0.98, -0.32) : n % 3 === 1 ? P(new THREE.TorusGeometry(0.11, 0.035, 6, 12), M.rope, -0.27, 1.06, -0.3, Math.PI / 2) : P(cyl(0.05, 0.05, 0.16, 8), M.glow, 0.29, 0.98, -0.3)); return g;
}
