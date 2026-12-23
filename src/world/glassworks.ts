import * as THREE from 'three';
import { box, flat, type PropMaterials } from './props';

// What they make on Murra (world/murra.ts). The flowers are copies of copies: somebody's great-great-grandmother once saw a rose, and
// everybody since has worked from hers. So the daisies have too many petals, and the roses have turned into something like a cabbage.

const COLS = [['#e84a5a', '#ffb0a0', '#f8e070'], ['#4a7ae0', '#a0d0ff', '#ffffff'], ['#e8a02a', '#ffe08a', '#c04a2a'], ['#a04ac8', '#e0a8f0', '#8af0d8']];
const LEAF = '#3a9a6a';
const glass = (c: string, a = 0.88) => flat(c, { transparent: a < 1, opacity: a, emissive: c, emissiveIntensity: 0.22 } as THREE.MeshLambertMaterialParameters);
const seeded = (s: number, k: number) => { const v = Math.sin(s * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const BALL = new THREE.SphereGeometry(1, 7, 5), DROP = new THREE.ConeGeometry(1, 2, 6), PETAL = new THREE.SphereGeometry(1, 6, 4).scale(1, 0.22, 0.45).translate(0.9, 0, 0);
const add = (g: THREE.Group, geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, sx: number, sy = sx, sz = sx, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.order = 'YXZ'; o.rotation.set(0, ry, rz); o.scale.set(sx, sy, sz); g.add(o); };

function flower(g: THREE.Group, x: number, z: number, kind: number, pal: string[], h: number, s: number): void {
  add(g, box(0.05, h, 0.05), glass(LEAF, 1), x, h / 2, z, 1); add(g, PETAL, glass(LEAF), x, h * 0.35, z, 0.16, 0.16, 0.16, s * 6.28, 0.6);
  if (kind === 0) { for (let i = 0; i < 9; i++) add(g, PETAL, glass(pal[0]), x, h, z, 0.15, 0.15, 0.13, (i / 9) * 6.283 + s, 0.18); add(g, BALL, glass(pal[2], 1), x, h + 0.03, z, 0.09); } // (a daisy, with too many)
  else if (kind === 1) { for (let i = 0; i < 5; i++) add(g, PETAL, glass(pal[1]), x, h, z, 0.15, 0.2, 0.26, (i / 5) * 6.283 + s, 1.05); add(g, BALL, glass(pal[0]), x, h + 0.08, z, 0.08, 0.13, 0.08); } // (a tulip)
  else if (kind === 2) { for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) add(g, PETAL, glass(pal[r % 2]), x, h + r * 0.05, z, 0.17 - r * 0.045, 0.2, 0.3 - r * 0.05, (i / (6 - r)) * 6.283 + r + s, 0.35 + r * 0.4); } // (a rose, or a cabbage)
  else for (let i = 0; i < 5; i++) { const k = i / 4; add(g, DROP, glass(pal[i % 2]), x + (i % 2 ? 0.09 : -0.09), h - k * h * 0.55, z, 0.085, 0.08, 0.085); } // (bells down a stalk)
}
export function glassBed(_M: PropMaterials, len: number, tint: number, seed: number): THREE.Group {
  const g = new THREE.Group(), n = Math.round(len / 0.42), pal = COLS[tint % 4];
  add(g, box(len, 0.12, 1.5), flat('#5a4634'), 0, 0.06, 0, 1);
  for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const k = r * 40 + i; if (seeded(seed, k + 7) < 0.12) continue; flower(g, -len / 2 + (i + 0.5) * (len / n) + (seeded(seed, k) - 0.5) * 0.14, (r - 1) * 0.46 + (seeded(seed, k + 90) - 0.5) * 0.12, (tint + r) % 4, r === 1 ? COLS[(tint + 1) % 4] : pal, 0.4 + r * 0.16 + seeded(seed, k + 30) * 0.18, seeded(seed, k + 50)); }
  return g;
}
export function glassTree(_M: PropMaterials, h: number, tint: number, seed: number): THREE.Group {
  const g = new THREE.Group(), pal = COLS[tint % 4], bark = flat('#2e2a30');
  add(g, box(0.24, h * 0.62, 0.24), bark, 0, h * 0.31, 0, 1);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + seed * 6, y = h * (0.45 + (i / 9) * 0.5), r = 1.35 - (i / 9) * 0.85, ex = Math.cos(a) * r, ez = Math.sin(a) * r, l = Math.hypot(r, h * 0.12);
    const b = new THREE.Mesh(box(l, 0.09, 0.09), bark); b.position.set(ex / 2, y - h * 0.05, ez / 2); b.rotation.order = 'YXZ'; b.rotation.set(0, -a, Math.atan2(h * 0.12, r)); g.add(b);
    for (let k = 0; k < 6; k++) { const t = 0.45 + (k / 5) * 0.6; add(g, PETAL, glass(pal[k % 2]), ex * t, y + (k % 3) * 0.16 - 0.06, ez * t, 0.24, 0.24, 0.4, a + k * 1.3, -0.5 + (k % 3) * 0.4); } add(g, BALL, glass(pal[2]), ex, y - 0.16, ez, 0.1, 0.14, 0.1);
  }
  for (let k = 0; k < 7; k++) add(g, PETAL, glass(pal[k % 2]), 0, h * 0.97, 0, 0.26, 0.26, 0.4, k * 0.9, 0.7);
  return g;
}
/** Hangs from y 0. Three tiers of arms, a candle and a flower on every one. */
export function glassChandelier(_M: PropMaterials, r: number): THREE.Group {
  const g = new THREE.Group(); add(g, box(0.1, 1.2, 0.1), flat('#c8a04a'), 0, -0.6, 0, 1);
  for (let i = 0; i < 5; i++) add(g, BALL, glass(i % 2 ? '#a0d0ff' : '#ffb0a0'), 0, -1.3 - i * 0.62, 0, 0.42 - Math.abs(i - 2) * 0.06, 0.34, 0.42 - Math.abs(i - 2) * 0.06);
  for (let t = 0; t < 3; t++) { const n = 14 - t * 4, R = r * (1 - t * 0.27), y = -3.5 + t * 1.05; for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + t * 0.3, pal = COLS[i % 4], c = Math.cos(a), s = Math.sin(a); for (let k = 0; k < 4; k++) { const u = (k + 0.5) / 4; add(g, box(R / 4 + 0.06, 0.1, 0.1), glass('#bfe8e0', 0.75), c * R * u, y - Math.sin(u * 3.14) * 0.5, s * R * u, 1, 1, 1, -a, (u - 0.5) * 0.9); }
    add(g, DROP, glass(pal[1]), c * R, y + 0.06, s * R, 0.17, 0.1, 0.17, 0, Math.PI); add(g, box(0.09, 0.3, 0.09), flat('#f4ecd8'), c * R, y + 0.3, s * R, 1); add(g, BALL, flat('#fff0c0', { emissive: '#ffd080', emissiveIntensity: 1 }), c * R, y + 0.54, s * R, 0.06, 0.12, 0.06);
    for (let k = 0; k < 3; k++) add(g, DROP, glass(pal[k % 2 ? 0 : 1]), c * R * (0.95 - k * 0.24), y - 0.3 - k * 0.12, s * R * (0.95 - k * 0.24), 0.06, 0.13, 0.06, 0, Math.PI); if (i % 2) for (let k = 0; k < 5; k++) add(g, PETAL, glass(pal[0]), c * R * 0.72, y + 0.02, s * R * 0.72, 0.13, 0.13, 0.2, k * 1.256, 0.5);
  } }
  return g;
}
/** One real poppy. It's got a bit of a lean on it. */
export function poppy(_M: PropMaterials): THREE.Group {
  const g = new THREE.Group(), red = flat('#d8321e', { side: THREE.DoubleSide }), stem = flat('#6a8a3e');
  add(g, box(0.035, 0.56, 0.035), stem, 0.04, 0.27, 0, 1, 1, 1, 0, -0.14); for (let i = 0; i < 4; i++) add(g, PETAL, red, 0.08, 0.55, 0, 0.13, 0.13, 0.28, i * 1.571, 0.4); add(g, BALL, flat('#1c1a1e'), 0.08, 0.57, 0, 0.05); for (let i = 0; i < 4; i++) add(g, PETAL, stem, 0, 0.05, 0, 0.13, 0.12, 0.12, i * 1.7, 0.3); add(g, box(0.03, 0.3, 0.03), stem, -0.09, 0.15, 0.05, 1, 1, 1, 0, 0.25); add(g, BALL, stem, -0.13, 0.31, 0.05, 0.04, 0.06, 0.04);
  return g;
}
