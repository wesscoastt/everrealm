import * as THREE from 'three';
import { box, flat } from './props';

/** The sea let in over the pans: flat calm, over your ankles, with the banks showing through. */
export function saltFlood(r: number): THREE.Group {
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2), flat('#5f9cb2', { transparent: true, opacity: 0.86, emissive: '#16303a' })); m.receiveShadow = true; g.add(m); return g;
}

/** The man on the Bench (Salt Holm, world/saltHolm.ts). Four hundred years in a salt pan, sitting up very straight, hat on. Faces +z. */
export function saltMan(): THREE.Group {
  const g = new THREE.Group(), add = (w: number, h: number, d: number, c: string, x: number, y: number, z: number, rx = 0, rz = 0) => { const m = new THREE.Mesh(box(w, h, d), flat(c)); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); g.add(m); };
  const skin = '#cbbfae', coat = '#a8aca8', salt = '#f2f0ea', leg = '#8f8c86';
  for (const s of [-1, 1]) { add(0.2, 0.18, 0.56, leg, s * 0.14, 0.62, 0.2); add(0.19, 0.5, 0.19, leg, s * 0.14, 0.32, 0.42); add(0.2, 0.12, 0.32, '#5a544c', s * 0.14, 0.06, 0.48); add(0.15, 0.46, 0.17, coat, s * 0.36, 1.06, 0.06, -0.3, s * 0.08); add(0.13, 0.14, 0.4, coat, s * 0.32, 0.84, 0.28); add(0.12, 0.1, 0.14, skin, s * 0.26, 0.82, 0.48); }
  add(0.54, 0.74, 0.32, coat, 0, 1.0, 0); add(0.5, 0.1, 0.34, '#7a6a4a', 0, 0.74, 0); for (let i = 0; i < 3; i++) add(0.05, 0.05, 0.02, '#c8a04a', 0, 0.92 + i * 0.16, 0.17);
  add(0.36, 0.4, 0.34, skin, 0, 1.6, 0.01); add(0.09, 0.15, 0.13, '#bfae9a', 0, 1.6, 0.22); for (const s of [-1, 1]) { add(0.09, 0.025, 0.02, '#6a5f54', s * 0.09, 1.66, 0.185); add(0.05, 0.12, 0.1, skin, s * 0.2, 1.6, 0); } add(0.3, 0.2, 0.1, salt, 0, 1.43, 0.16); add(0.18, 0.1, 0.08, salt, 0, 1.3, 0.18);
  add(0.62, 0.05, 0.6, '#6a6258', 0, 1.81, 0); add(0.36, 0.24, 0.34, '#6a6258', 0, 1.94, 0); add(0.38, 0.05, 0.36, '#4a4238', 0, 1.86, 0);
  for (let i = 0; i < 34; i++) { const r = (k: number) => { const v = Math.sin(i * 91.7 + k * 47.3) * 9871.3; return v - Math.floor(v); }; add(0.05 + r(1) * 0.07, 0.04 + r(2) * 0.05, 0.05 + r(3) * 0.06, salt, (r(4) - 0.5) * 0.7, i < 10 ? 1.38 : i < 18 ? 2.07 - r(5) * 0.2 : 0.72 + r(5) * 0.6, i < 18 ? (r(6) - 0.5) * 0.3 : 0.12 + r(6) * 0.4); }
  return g;
}
