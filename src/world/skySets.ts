import * as THREE from 'three';
import { Kit, snowman } from './frostProps';

// The scenes some weather brings out (data/skyScenes.ts), each built about its own middle on the ground, looking toward +z. Painted parts in the Frostfair's
// two materials, so each is a draw or two.

const OAK = '#7a5636', DARK = '#4a3424', PALE = '#b08a5c', IRON = '#3a3c42', ROPE = '#c8a870', CARD = '#f2e8d0';
const legs = (k: Kit, w: number, d: number, h: number, col: string, t = 0.07): void => { for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(t, h, t, col, (a * (w - t)) / 2, h / 2, (b * (d - t)) / 2); };
function chair(k: Kit, col: string, seat?: string): void {
  legs(k, 0.5, 0.5, 0.46, col); k.box(0.54, 0.07, 0.54, col, 0, 0.49, 0); if (seat) k.box(0.46, 0.07, 0.46, seat, 0, 0.56, 0.01);
  for (const a of [-1, 1]) k.box(0.07, 0.66, 0.07, col, a * 0.215, 0.82, -0.235, -0.08); for (const y of [0.78, 1.0]) k.box(0.42, 0.1, 0.045, col, 0, y, -0.245, -0.08);
}
const cup = (k: Kit, x: number, y: number, z: number, r: number, col: string): void => { k.cyl(r * 1.7, r * 1.5, 0.012, CARD, x, y + 0.006, z); k.cyl(r, r * 0.7, r * 1.6, col, x, y + r * 0.85, z); k.cyl(r * 0.85, r * 0.85, 0.01, '#6a3a1c', x, y + r * 1.66, z); k.box(r * 0.5, r * 0.7, r * 0.22, col, x + r * 1.2, y + r * 0.85, z); };

const SETS: Record<string, (k: Kit, again: boolean, mine: string) => void> = {
  lamp: (k) => {
    // the end of an old landing: four planks on posts, a pole with the lamp on it, and a stool where somebody sits
    for (const x of [-0.9, 0.9]) k.cyl(0.09, 0.11, 2.4, DARK, x, -1.0, 1.05); // (down into the water)
    for (let i = 0; i < 6; i++) k.box(0.3, 0.08, 2.3, i % 3 ? OAK : PALE, -0.86 + i * 0.34, 0.24, 0.04 * (i % 2), 0, 0.012 * (i - 3));
    for (const x of [-0.9, 0.9]) for (const z of [-0.95, 0.95]) k.cyl(0.09, 0.1, 0.5 + (x > 0 && z > 0 ? 0.55 : 0), DARK, x, 0.25 + (x > 0 && z > 0 ? 0.27 : 0), z);
    k.box(0.11, 2.5, 0.11, DARK, -0.75, 1.5, 0.75); k.box(0.66, 0.08, 0.08, DARK, -0.46, 2.66, 0.75); k.box(0.06, 0.4, 0.06, DARK, -0.6, 2.5, 0.75, 0, 0, -0.8);
    k.box(0.015, 0.22, 0.015, IRON, -0.18, 2.52, 0.75); k.box(0.24, 0.05, 0.24, IRON, -0.18, 2.4, 0.75); k.box(0.17, 0.26, 0.17, '#ffcf78', -0.18, 2.25, 0.75, 0, 0, 0, true); k.box(0.24, 0.04, 0.24, IRON, -0.18, 2.1, 0.75);
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.025, 0.28, 0.025, IRON, -0.18 + a * 0.1, 2.25, 0.75 + b * 0.1);
    k.box(0.16, 0.11, 0.01, CARD, -0.75, 1.5, 0.82); k.box(0.025, 0.025, 0.015, '#a83a2a', -0.75, 1.54, 0.83);
    k.put(0.25, 0.28, -0.35, 0.5, (q) => { legs(q, 0.4, 0.4, 0.42, OAK, 0.06); q.box(0.44, 0.06, 0.44, PALE, 0, 0.45, 0); q.box(0.46, 0.05, 0.3, '#5a6a8a', 0, 0.5, 0.05); q.box(0.46, 0.34, 0.04, '#4e5e7c', 0, 0.34, 0.22); });
    k.cyl(0.09, 0.07, 0.03, ROPE, 0.72, 1.02, 0.95); k.cyl(0.13, 0.13, 0.09, ROPE, 0.9, 0.9, 0.95);
  },
  tea: (k, again) => {
    // laid for somebody about a foot high, in a ring of toadstools
    for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2 + 0.2, r = 1.5 + 0.14 * Math.sin(i * 2.7), s = 0.75 + 0.45 * Math.abs(Math.sin(i * 1.9)), x = Math.cos(a) * r, z = Math.sin(a) * r; k.cyl(0.035 * s, 0.05 * s, 0.17 * s, '#efe4cc', x, 0.085 * s, z); k.ball(0.11 * s, i % 4 ? '#b8402c' : '#c88a3a', x, 0.17 * s, z, false, 0.62); k.ball(0.022 * s, '#f8f0e0', x + 0.05 * s, 0.225 * s, z + 0.04 * s); k.ball(0.018 * s, '#f8f0e0', x - 0.05 * s, 0.22 * s, z - 0.02 * s); }
    k.cyl(0.5, 0.52, 0.05, PALE, 0, 0.33, 0, 0, 0, 0, false, 12); k.cyl(0.09, 0.14, 0.3, OAK, 0, 0.15, 0); k.cyl(0.43, 0.43, 0.012, '#f4f0e4', 0, 0.362, 0, 0, 0.3, 0, false, 8);
    k.ball(0.1, '#8aa0b8', 0.02, 0.45, -0.1, false, 0.85); k.cyl(0.014, 0.024, 0.12, '#8aa0b8', 0.13, 0.47, -0.1, 0, 0, -0.9); k.ball(0.02, '#e8c060', 0.02, 0.55, -0.1);
    cup(k, -0.24, 0.368, 0.08, 0.045, '#e8dcc4'); cup(k, 0.24, 0.368, 0.1, 0.045, '#e8dcc4');
    k.cyl(0.075, 0.06, 0.012, CARD, 0.02, 0.375, 0.2); for (const x of [-0.02, 0.03, 0.055]) k.box(0.03, 0.03, 0.03, '#d8a860', x, 0.395, 0.2 + x * 0.4, 0, x * 9);
    k.box(0.07, 0.05, 0.008, CARD, 0, 0.4, 0.34, -0.3);
    for (const [x, r] of [[-0.72, 1.57], [0.72, -1.57]]) k.put(x, 0, 0.05, r, (q) => { q.cyl(0.1, 0.12, 0.2, '#efe4cc', 0, 0.1, 0); q.ball(0.19, '#a86a3a', 0, 0.2, 0, false, 0.42); });
    if (again) k.put(0, 0, 1.0, Math.PI, (q) => { q.cyl(0.2, 0.15, 0.32, PALE, 0, 0.16, 0, 0, 0, 0, false, 12); q.cyl(0.205, 0.2, 0.03, IRON, 0, 0.27, 0, 0, 0, 0, false, 12); q.cyl(0.18, 0.18, 0.01, '#6a3a1c', 0, 0.3, 0, 0, 0, 0, false, 12); });
  },
  snowman: (k, _again, mine) => {
    snowman(k, 1); k.box(0.66, 0.34, 0.035, PALE, 0, 0.86, 0.5, -0.12); for (const x of [-0.24, 0.24]) k.box(0.02, 0.42, 0.02, ROPE, x, 1.18, 0.42, -0.3); for (let i = 0; i < 3; i++) k.box(0.46 - i * 0.08, 0.025, 0.01, DARK, 0, 0.94 - i * 0.075, 0.512, -0.12);
    k.box(0.62, 0.12, 0.62, mine, 0, 1.32, 0); k.box(0.16, 0.5, 0.05, mine, 0.2, 1.06, 0.38, -0.15, 0, 0.12);
    k.put(0.74, 0.62, 0.18, 0.5, (q) => { q.ball(0.12, '#9ab0bc', 0, 0, 0, false, 0.6); q.box(0.22, 0.1, 0.05, '#9ab0bc', -0.15, 0, 0); q.box(0.04, 0.17, 0.03, '#7a92a0', -0.28, 0, 0); });
    for (const [x, z, s] of [[-1.15, 0.5, 0.42], [1.2, 0.75, 0.34]]) k.put(x, 0, z, 0.3 * x, (q) => snowman(q, 3), s);
  },
  chair: (k, again) => {
    k.put(0, 0, 0, 0, (q) => { q.put(0, 0, 0, 0, (c) => chair(c, '#8a5a34', '#7c2f2c'), 1.35); });
    // roped down, four ways, to pegs in the turf
    for (const [x, z] of [[-1, 0.9], [1, 0.9], [-1, -1], [1, -1]]) { const px = x * 1.45, pz = z * 1.45, hx = x * 0.3, hz = z * 0.3, hy = 0.66, L = Math.hypot(px - hx, pz - hz, hy - 0.1); k.box(0.07, 0.34, 0.07, DARK, px, 0.12, pz, 0, 0, x * 0.3); k.geo(new THREE.BoxGeometry(0.035, 0.035, L), ROPE, (px + hx) / 2, (hy + 0.1) / 2, (pz + hz) / 2, Math.atan2(hy - 0.1, Math.hypot(px - hx, pz - hz)), Math.atan2(px - hx, pz - hz)); }
    k.box(0.3, 0.02, 0.3, '#5a6a8a', 0.02, 0.84, 0.02); k.box(0.34, 0.36, 0.03, '#5a6a8a', 0.02, 0.66, 0.38);
    if (again) k.put(1.02, 0, -0.1, -0.16, (q) => { q.put(0, 0, 0, 0, (c) => chair(c, '#5a7a5a', '#e0c070'), 1.2); q.geo(new THREE.BoxGeometry(0.62, 0.035, 0.035), ROPE, -0.5, 0.62, 0); });
  },
  stars: (k, again) => {
    k.box(1.9, 0.035, 1.4, '#3a4a6a', 0, 0.03, 0, 0, 0.12); for (let i = 0; i < 4; i++) k.box(1.9, 0.005, 0.07, i % 2 ? '#c8a050' : '#e8e0cc', 0.02 * i, 0.05, -0.5 + i * 0.34, 0, 0.12);
    k.ball(0.24, '#a83a2a', -0.62, 0.13, -0.28, false, 0.48); k.put(0.3, 0.05, 0.12, 0.35, (q) => { for (const s of [-1, 1]) { q.box(0.25, 0.035, 0.34, CARD, s * 0.13, 0.025, 0, 0, 0, s * 0.09); for (let i = 0; i < 6; i++) q.box(0.17, 0.003, 0.012, '#6a5a4a', s * 0.13, 0.046, -0.12 + i * 0.045, 0, 0, s * 0.09); } q.box(0.2, 0.012, 0.014, '#2f5a3a', 0.25, 0.07, 0.05, 0, 0.5); });
    // a spyglass on its three legs, pointed up
    k.put(0.85, 0, -0.55, 2.6, (q) => { for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; q.box(0.04, 1.06, 0.04, OAK, Math.cos(a) * 0.2, 0.5, Math.sin(a) * 0.2, Math.sin(a) * -0.36, 0, Math.cos(a) * 0.36); } q.cyl(0.07, 0.09, 0.44, '#b0803a', 0, 1.16, 0.16, 0.85); q.cyl(0.05, 0.06, 0.4, '#d8a850', 0, 0.9, -0.14, 0.85); q.cyl(0.097, 0.097, 0.04, IRON, 0, 1.29, 0.31, 0.85); });
    k.put(-0.1, 0.05, -0.45, 0, (q) => { q.box(0.11, 0.02, 0.11, IRON, 0, 0.01, 0); q.box(0.07, 0.12, 0.07, '#ffb850', 0, 0.09, 0, 0, 0, 0, true); q.box(0.11, 0.025, 0.11, IRON, 0, 0.165, 0); });
    if (again) k.put(-0.2, 0.05, 0.35, 0.4, (q) => { q.box(0.32, 0.015, 0.32, '#b8c8d8', 0, 0.01, 0); q.cyl(0.11, 0.09, 0.07, '#d8a050', 0, 0.05, 0, 0, 0, 0, false, 12); q.box(0.14, 0.04, 0.005, CARD, 0.02, 0.05, 0.15, -0.4); });
  },
  hunger: (k, again) => {
    k.box(1.5, 0.5, 0.95, '#9a6a4c', 0, 0.16, 0, 0, 0.1); k.box(1.25, 0.95, 0.5, '#a87656', -0.02, 0.62, -0.1, -0.14, 0.1); k.box(1.0, 0.3, 0.42, '#b48260', -0.05, 1.18, -0.18, -0.14, 0.1); k.box(0.5, 0.3, 0.6, '#8a5c42', 0.86, 0.1, 0.25, 0, 0.5);
    // the letters, cut deep: rows of them, the top ones big and worn, and the pairs of letters under
    for (let r = 0; r < 4; r++) for (let i = 0; i < 11; i++) {
      const n = (i * 5 + r * 3) % 7; if ((i + r * 4) % 5 === 4) continue; // (a gap between words)
      const h = 0.1 - r * 0.012, x = -0.5 + i * 0.096, y = 1.0 - r * 0.155, z = 0.113 + r * 0.0215, cut = (w: number, t: number, dx: number, dy: number, tilt = 0): void => { k.box(w, t, 0.012, '#4a2c1e', x + dx, y + dy, z - dy * 0.14 - x * 0.1, -0.14, 0.1, tilt); };
      cut(0.014, h, -0.022, 0); if (n % 2) cut(0.014, h, 0.022, 0, n === 3 ? 0.25 : 0); if (n !== 1) cut(0.05, 0.014, 0, h / 2 - 0.007); if (n > 2) cut(0.05, 0.014, 0, 0); if (n === 2 || n > 4) cut(0.05, 0.014, 0, -h / 2 + 0.007);
    }
    k.box(0.42, 0.34, 0.5, '#9a6a4c', -0.5, 1.16, -0.2, -0.14, 0.1, 0.35); k.box(0.3, 0.5, 0.44, '#8f6044', 0.66, 0.56, -0.16, -0.14, 0.1, -0.12); // (weathered off square)
    for (let i = 0; i < (again ? 9 : 3); i++) k.box(0.05, 0.045, 0.02, i < 7 ? '#5a382a' : '#efe2cc', -0.4 + (i % 5) * 0.19, 0.38 - Math.floor(i / 5) * 0.08, 0.2 + Math.floor(i / 5) * 0.012, -0.14, 0.1);
    for (let i = 0; i < 9; i++) k.box(0.12 + 0.1 * ((i * 3) % 4) / 4, 0.07, 0.13, i % 2 ? '#9a6a4c' : '#b48260', Math.cos(i * 2.1) * (1.1 + 0.12 * i), 0.03, Math.sin(i * 2.1) * (0.95 + 0.08 * i), 0, i);
    if (again) { cup(k, 0.3, 0.41, 0.36, 0.06, '#7a9ab0'); k.cyl(0.1, 0.09, 0.014, CARD, 0.3, 0.52, 0.36); }
  },
  band: (k, again) => {
    for (let i = 0; i < 5; i++) { const a = -0.75 + i * 0.375; k.put(Math.sin(a) * 1.9, 0, -1.5 + Math.cos(a) * 0.5 - 0.4, a * 0.4, (q) => chair(q, i % 2 ? '#7a5636' : '#8c6844', again && i === 2 ? '#b03a4a' : undefined)); }
    // a stand for the music, out in front, with the programme on it, and a stone each for the frogs
    k.cyl(0.03, 0.03, 1.0, IRON, 0, 0.5, 0.7); for (const r of [0, 2.1, 4.2]) k.box(0.3, 0.03, 0.03, IRON, Math.cos(r) * 0.13, 0.03, 0.7 - Math.sin(r) * 0.13, 0, r); k.box(0.46, 0.32, 0.02, OAK, 0, 1.08, 0.7, 0.45); k.box(0.3, 0.25, 0.008, CARD, 0, 1.09, 0.683, 0.45);
    for (let i = 0; i < 4; i++) k.put(-1.05 + i * 0.7, 0, 1.55 + 0.16 * (i % 2), Math.PI + 0.2 * (i - 1.5), (q) => { q.ball(0.25, '#8a8c84', 0, 0.02, 0, false, 0.6); q.ball(0.115, i % 2 ? '#5a8a3a' : '#789a3c', 0, 0.22, 0, false, 0.75); q.ball(0.08, i % 2 ? '#64963f' : '#84a844', 0, 0.28, 0.07, false, 0.75); for (const s of [-1, 1]) { q.ball(0.026, '#f0e8a0', s * 0.045, 0.335, 0.08); q.ball(0.014, '#1a1a14', s * 0.05, 0.34, 0.098); q.ball(0.055, i % 2 ? '#4e7c32' : '#6a8a34', s * 0.1, 0.18, -0.03, false, 0.7); } });
  },
  chess: (k, again) => {
    for (const [x, z] of [[-1.25, -0.95], [1.25, -0.95], [-1.25, 0.95], [1.25, 0.95]]) k.cyl(0.045, 0.05, z < 0 ? 2.5 : 2.15, PALE, x, z < 0 ? 1.25 : 1.07, z);
    for (let i = 0; i < 9; i++) k.box(0.305, 0.03, 2.16, i % 2 ? '#f2e6c8' : '#2f6a7a', -1.22 + i * 0.305, 2.33, 0, 0.18); for (let i = 0; i < 9; i++) k.box(0.305, 0.16, 0.02, i % 2 ? '#f2e6c8' : '#2f6a7a', -1.22 + i * 0.305, 2.06, 1.06);
    k.cyl(0.42, 0.42, 0.06, OAK, 0, 0.72, 0, 0, 0, 0, false, 14); k.cyl(0.06, 0.08, 0.7, DARK, 0, 0.35, 0); k.cyl(0.24, 0.28, 0.05, DARK, 0, 0.03, 0);
    k.box(0.52, 0.03, 0.52, DARK, 0, 0.765, 0); for (let i = 0; i < 64; i++) k.box(0.058, 0.006, 0.058, (i + (i >> 3)) % 2 ? '#e8d4a8' : '#6a3e26', -0.203 + (i % 8) * 0.058, 0.783, -0.203 + (i >> 3) * 0.058);
    const men: [number, number, number, boolean][] = [[4, 0, 2, false], [1, 1, 0, false], [5, 1, 0, false], [6, 1, 0, false], [3, 3, 0, false], [2, 2, 1, false], [4, 7, 2, true], [0, 6, 0, true], [5, 6, 0, true], [6, 6, 0, true], [3, 4, 0, true], again ? [6, 2, 1, true] : [2, 5, 1, true]];
    for (const [f, r, t, w] of men) { const x = -0.203 + f * 0.058, z = -0.203 + r * 0.058, c = w ? '#f4ecd8' : '#2a1c16', h = [0.05, 0.08, 0.1][t]; k.cyl(0.011, 0.02, h, c, x, 0.786 + h / 2, z, 0, 0, 0, false, 8); k.ball(t === 2 ? 0.016 : 0.014, c, x, 0.79 + h, z); if (t === 2) k.box(0.008, 0.026, 0.008, c, x, 0.818 + h, z); }
    for (const s of [-1, 1]) k.put(0, 0, s * 0.92, s > 0 ? Math.PI : 0, (q) => chair(q, s > 0 ? '#6a8a8a' : '#8c6844', s > 0 ? '#e0c070' : '#a84a3a'));
    k.box(0.15, 0.006, 0.1, CARD, 0.31, 0.755, 0.12, 0, 0.5); cup(k, -0.33, 0.75, 0.08, 0.04, '#d8c8a8');
  },
};

/** The scene's model. `again`: as it is once you've been before. `mine`: your coat's colour. */
export function skySet(id: string, again: boolean, mine: string): THREE.Group { const k = new Kit(); SETS[id]?.(k, again, mine); return k.build(); }
export const SKY_SET_IDS = Object.keys(SETS);
