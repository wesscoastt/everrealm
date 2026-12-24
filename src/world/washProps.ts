import * as THREE from 'three';
import { box, flat } from './props';

/** Washing on a line `len` long, two and a bit off the ground (posts not included). `white`: three white sheets; otherwise the week's. Runs along x. */
export function washing(len: number, white: boolean, seed = 0): THREE.Group {
  const g = new THREE.Group(), rope = flat('#c8b890'), add = (w: number, h: number, d: number, c: string, x: number, y: number, z = 0, rz = 0) => { const m = new THREE.Mesh(box(w, h, d), flat(c)); m.position.set(x, y, z); m.rotation.z = rz; m.castShadow = true; g.add(m); return m; };
  const at = (x: number) => 2.55 - (1 - Math.pow((x / (len / 2)), 2)) * 0.16;
  const n = 8; for (let i = 0; i < n; i++) { const x0 = -len / 2 + (len / n) * i, x1 = x0 + len / n, y0 = at(x0), y1 = at(x1), m = new THREE.Mesh(box(Math.hypot(x1 - x0, y1 - y0) + 0.02, 0.03, 0.03), rope); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); m.rotation.z = Math.atan2(y1 - y0, x1 - x0); g.add(m); }
  const peg = (x: number) => add(0.04, 0.12, 0.05, '#a8804a', x, at(x) + 0.02);
  if (white) {
    for (let i = 0; i < 3; i++) { const w = len / 3 - 0.24, x = -len / 2 + (len / 3) * (i + 0.5), y = at(x); add(w, 1.7, 0.04, '#f6f4ee', x, y - 0.86); add(w, 0.05, 0.06, '#dcd8cc', x, y - 1.68); peg(x - w * 0.42); peg(x + w * 0.42); }
    return g;
  }
  // shirts by the tail, stockings by the toe, a cloth or two, and one very large pair of drawers
  const COLORS = ['#c8b48a', '#8aa0b0', '#b0604a', '#e0d8c4', '#6a8a6a', '#d0a040', '#a890b0'];
  let x = -len / 2 + 0.6, i = seed;
  while (x < len / 2 - 0.5) {
    const c = COLORS[(i * 3 + seed) % COLORS.length], k = (i * 5 + seed) % 4, y = at(x);
    if (k === 0) { add(0.62, 0.8, 0.05, c, x, y - 0.42); for (const s of [-1, 1]) add(0.16, 0.6, 0.05, c, x + s * 0.42, y - 0.72, 0, s * 0.16); peg(x - 0.22); peg(x + 0.22); x += 1.25; }
    else if (k === 1) { for (const s of [-1, 1]) { add(0.13, 0.6, 0.05, c, x + s * 0.13, y - 0.3); add(0.22, 0.12, 0.05, c, x + s * 0.13 + 0.05, y - 0.62); peg(x + s * 0.13); } x += 0.8; }
    else if (k === 2) { add(0.9, 0.95, 0.04, c, x + 0.1, y - 0.48); add(0.92, 0.1, 0.05, '#f0ece0', x + 0.1, y - 0.9); peg(x - 0.25); peg(x + 0.45); x += 1.35; }
    else { add(1.1, 0.4, 0.06, '#f2eee2', x + 0.15, y - 0.2); for (const s of [-1, 1]) add(0.46, 0.7, 0.06, '#f2eee2', x + 0.15 + s * 0.3, y - 0.66, 0, s * 0.07); peg(x - 0.3); peg(x + 0.6); x += 1.5; }
    i++;
  }
  return g;
}

/** A laundry basket with a cloth over whatever it is. */
export function laundryBasket(): THREE.Group {
  const g = new THREE.Group(), add = (w: number, h: number, d: number, c: string, x: number, y: number, z: number, ry = 0) => { const m = new THREE.Mesh(box(w, h, d), flat(c)); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); };
  for (let i = 0; i < 4; i++) add(0.74 + i * 0.05, 0.1, 0.5 + i * 0.05, i & 1 ? '#a8824a' : '#b8925a', 0, 0.05 + i * 0.1, 0);
  add(0.8, 0.07, 0.56, '#f4f1e8', 0, 0.45, 0); add(0.5, 0.08, 0.34, '#e8e4d8', 0.06, 0.5, 0.02, 0.4); add(0.3, 0.3, 0.02, '#f4f1e8', 0.18, 0.32, 0.36);
  for (const s of [-1, 1]) add(0.06, 0.16, 0.24, '#8a683a', s * 0.47, 0.4, 0);
  return g;
}
