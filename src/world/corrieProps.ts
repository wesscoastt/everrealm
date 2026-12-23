import * as THREE from 'three';
import { box, flat } from './props';

/** The Horn of Corrie (world/corrie.ts): fifteen feet of two halves of a larch, bound with cord, its bell out over the sea on a whale's bone. Points +z. */
export function longHorn(): THREE.Group {
  const g = new THREE.Group(), wood = flat('#8a6238'), dark = flat('#4a3420'), bone = flat('#ddd2b6'), inside = flat('#2a1c12');
  const n = 9; for (let i = 0; i < n; i++) { const t = i / (n - 1), r = 0.05 + t * 0.09, z = -2.2 + t * 4.2, y = 1.45 - t * 0.75; const m = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.012, r, 0.56, 8), i % 2 ? wood : flat('#7a5530')); m.rotation.x = Math.PI / 2 + 0.177; m.position.set(0, y, z); g.add(m); const c = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.03, r + 0.03, 0.07, 8), dark); c.rotation.x = m.rotation.x; c.position.set(0, y + 0.045, z - 0.26); g.add(c); }
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16 + i * 0.09, 0.14 + i * 0.08, 0.24, 10), wood); m.rotation.x = Math.PI / 2 - i * 0.24; m.position.set(0, 0.68 + i * i * 0.025, 2.36 + i * 0.2); g.add(m); }
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.36, 12), inside); mouth.position.set(0, 0.98, 3.1); mouth.rotation.x = -0.62; g.add(mouth);
  for (const [z, h] of [[-1.5, 1.24], [1.4, 0.72]]) for (const s of [-1, 1]) { const m = new THREE.Mesh(box(0.11, h, 0.13), bone); m.position.set(s * 0.17, h / 2, z); m.rotation.z = s * 0.14; g.add(m); }
  return g;
}

/** President, the goat of Tor Ama: very old, in a straw hat, with two collars. Faces +z. */
export function president(): THREE.Group {
  const g = new THREE.Group(), add = (w: number, h: number, d: number, c: string, x: number, y: number, z: number, rx = 0, rz = 0) => { const m = new THREE.Mesh(box(w, h, d), flat(c)); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true; g.add(m); };
  const coat = '#cfc4b0', dark = '#6a5a48', horn = '#8a7a5e';
  for (const x of [-1, 1]) for (const z of [-1, 1]) { add(0.1, 0.46, 0.1, coat, x * 0.14, 0.27, z * 0.28); add(0.11, 0.08, 0.12, '#2e2822', x * 0.14, 0.04, z * 0.28); }
  add(0.42, 0.4, 0.86, coat, 0, 0.68, 0); add(0.36, 0.16, 0.7, dark, 0, 0.9, -0.02); add(0.08, 0.2, 0.07, dark, 0, 0.94, -0.46, -0.5); for (let i = 0; i < 7; i++) add(0.05, 0.16, 0.05, '#e0d6c4', (i % 2 ? 0.18 : -0.18), 0.44, -0.32 + i * 0.1);
  add(0.2, 0.42, 0.22, coat, 0, 0.98, 0.44, 0.5); add(0.24, 0.06, 0.26, '#c8503a', 0, 0.98, 0.46, 0.5); add(0.25, 0.06, 0.27, '#2f5a9a', 0, 1.06, 0.5, 0.5); add(0.2, 0.22, 0.36, coat, 0, 1.2, 0.66, 0.15); add(0.15, 0.12, 0.12, '#e6dcca', 0, 1.13, 0.86); add(0.09, 0.22, 0.06, '#f0e8da', 0, 0.98, 0.8);
  for (const s of [-1, 1]) { add(0.03, 0.06, 0.06, '#d8a83a', s * 0.105, 1.24, 0.74); add(0.2, 0.05, 0.1, dark, s * 0.2, 1.22, 0.56, 0, s * -0.4); for (let i = 0; i < 4; i++) add(0.06 - i * 0.008, 0.12, 0.07, horn, s * (0.07 + i * 0.015), 1.36 + i * 0.07, 0.54 - i * 0.07, -0.7); }
  add(0.52, 0.035, 0.5, '#e0c47a', 0, 1.33, 0.66, 0.12); add(0.26, 0.14, 0.26, '#d8b868', 0, 1.41, 0.65, 0.12); add(0.275, 0.045, 0.275, '#7a3a5a', 0, 1.37, 0.65, 0.12);
  return g;
}

/** Tor Ama's pearl, as big as a fist, on a velvet cushion under a wicker cage with two padlocks (world/torAma.ts). */
export function fistPearl(): THREE.Group {
  const g = new THREE.Group(), wicker = flat('#8a6a3a'), pearl = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), new THREE.MeshStandardMaterial({ color: '#f4ecec', roughness: 0.18, metalness: 0.1, emissive: '#4a4048' })); pearl.position.y = 0.3; g.add(pearl);
  const pad = new THREE.Mesh(box(0.62, 0.14, 0.62), flat('#5a2440')); pad.position.y = 0.08; g.add(pad);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const m = new THREE.Mesh(box(0.035, 0.7, 0.035), wicker); m.position.set(Math.cos(a) * 0.44, 0.35, Math.sin(a) * 0.44); g.add(m); }
  for (const [y, r] of [[0.04, 0.46], [0.4, 0.46], [0.7, 0.45], [0.84, 0.28]]) { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 5, 18), wicker); m.rotation.x = Math.PI / 2; m.position.y = y; g.add(m); }
  for (const [s, c] of [[1, '#c8503a'], [-1, '#2f5a9a']] as const) { const m = new THREE.Mesh(box(0.05, 0.15, 0.13), flat(c)); m.position.set(s * 0.5, 0.36, 0); g.add(m); }
  return g;
}

/** Nobody's Ram: a sheep that hasn't been shorn for nine years. He's mostly wool. Faces +z. */
export function bigRam(): THREE.Group {
  const g = new THREE.Group(), r = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
  const add = (w: number, h: number, d: number, c: string, x: number, y: number, z: number, ry = 0) => { const m = new THREE.Mesh(box(w, h, d), flat(c)); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; g.add(m); };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(0.13, 0.3, 0.13, '#2e2823', sx * 0.3, 0.15, sz * 0.42);
  add(1.7, 1.3, 2.0, '#d8cdb4', 0, 0.96, 0); for (let i = 0; i < 90; i++) { const a = r(i) * Math.PI * 2, e = r(i + 200) * 2 - 1, s = 0.3 + r(i + 400) * 0.26, k = Math.sqrt(1 - e * e); add(s, s, s, ['#e6dcc4', '#dbd0b8', '#cbbfa4', '#efe7d4'][i % 4], Math.cos(a) * k * 0.95, 1.0 + e * 0.76, Math.sin(a) * k * 1.12, r(i + 600)); }
  add(0.4, 0.42, 0.5, '#2e2823', 0, 1.2, 1.36); add(0.28, 0.24, 0.2, '#443b33', 0, 1.1, 1.66); add(0.66, 0.34, 0.4, '#e6dcc4', 0, 1.5, 1.2); for (const s of [-1, 1]) { add(0.06, 0.07, 0.04, '#d8a83a', s * 0.17, 1.27, 1.6); for (let i = 0; i < 9; i++) { const a = i * 0.68, q = 0.26 - i * 0.012; add(0.15 - i * 0.008, 0.13, 0.14, i % 2 ? '#a8926a' : '#8e7a56', s * (0.32 + i * 0.035), 1.34 + Math.sin(a + 1.2) * q, 1.24 - Math.cos(a + 1.2) * q); } }
  for (const [x, y, z] of [[0.7, 1.7, -0.2], [-0.5, 1.8, 0.4], [0.9, 0.9, 0.5]]) add(0.12, 0.05, 0.3, '#5a7a3a', x, y, z, x * 3);
  return g;
}
