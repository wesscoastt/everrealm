import * as THREE from 'three';
import * as P from './props';

// What an outlaw camp's made of besides blocks (world/outlawCamps.ts): the big tent its chief sleeps in, a covered wagon,
// split logs to sit on, a rack of other people's weapons, bunting, and whatever they've thrown up round the edge.

type M3 = THREE.Material | string;
const seeded = (s: number, k: number) => { const v = Math.sin(s * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const mat = (m: M3) => (typeof m === 'string' ? P.flat(m) : m);
const maker = (g: THREE.Object3D) => ({
  box: (w: number, h: number, d: number, m: M3, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0) => { const o = new THREE.Mesh(P.box(w, h, d), mat(m)); o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); g.add(o); },
  cyl: (a: number, b: number, h: number, m: M3, x: number, y: number, z: number, seg = 8, ry = 0, rx = 0, rz = 0) => { const o = new THREE.Mesh(P.cyl(a, b, h, seg), mat(m)); o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); g.add(o); },
  put: (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); },
});
const cloth = (c: string) => P.flat(c, { side: THREE.DoubleSide });
const darker = (c: string, by = 0.72) => '#' + new THREE.Color(c).multiplyScalar(by).getHexString();

/** A round tent with room to stand up in: striped walls, a tall roof with a scalloped edge, its door tied back toward +z. */
export function bellTent(M: P.PropMaterials, r: number, color: string, other: string): THREE.Group {
  const g = new THREE.Group(), k = maker(g), N = 14, wall = 1.7, top = wall + r * 0.95, a = cloth(color), b = cloth(other), dk = cloth(darker(color));
  const tri = (p: number[][], m: THREE.Material) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p.flat(), 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(p.flatMap(() => [0, 0]), 2)); geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, m)); };
  for (let i = 0; i < N; i++) {
    const t0 = Math.PI / 2 + ((i - 0.5) / N) * Math.PI * 2, t1 = t0 + (Math.PI * 2) / N, m = i % 2 ? a : b, at = (t: number, R: number, y: number) => [Math.cos(t) * R, y, Math.sin(t) * R];
    if (i !== 0) { const p = [at(t0, r, 0), at(t1, r, 0), at(t1, r * 0.94, wall), at(t0, r * 0.94, wall)]; tri([p[0], p[1], p[2], p[0], p[2], p[3]], m); }
    // (the roof in two pitches, so that it sags the way canvas does)
    const e0 = at(t0, r * 1.12, wall - 0.1), e1 = at(t1, r * 1.12, wall - 0.1), m0 = at(t0, r * 0.48, wall + r * 0.36), m1 = at(t1, r * 0.48, wall + r * 0.36), c0 = at(t0, 0.1, top), c1 = at(t1, 0.1, top), mid = at((t0 + t1) / 2, r * 1.11, wall - 0.46);
    tri([e0, e1, m1, e0, m1, m0], m); tri([m0, m1, c1, m0, c1, c0], m); tri([e0, e1, mid], i % 2 ? dk : a);
    if (i % 2) { const f = at(t0, r * 1.12, wall - 0.1), s = at(t0, r * 1.62, 0.05), L = Math.hypot(s[0] - f[0], s[1] - f[1], s[2] - f[2]); const o = new THREE.Mesh(P.box(0.035, L, 0.035), M.rope); o.position.set((f[0] + s[0]) / 2, (f[1] + s[1]) / 2, (f[2] + s[2]) / 2); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(f[0] - s[0], f[1] - s[1], f[2] - s[2]).normalize()); g.add(o); k.box(0.1, 0.35, 0.1, M.darkWood, s[0], 0.12, s[2], t0); }
  }
  for (const s of [-1, 1]) { k.box(0.34, 1.5, 0.12, dk, s * r * 0.3, 0.78, r * 0.99, s * 0.5); k.box(0.4, 0.08, 0.16, M.rope, s * r * 0.3, 0.95, r * 1.0, s * 0.5); }
  k.box(0.12, top + 0.9, 0.12, M.darkWood, 0, (top + 0.9) / 2, 0); k.box(0.7, 0.42, 0.03, a, 0.4, top + 0.62, 0); k.cyl(0.02, 0.09, 0.26, '#d8b050', 0, top + 1.0, 0, 6);
  k.cyl(r * 0.92, r * 0.92, 0.03, darker(other, 0.5), 0, 0.015, 0, 14); k.box(r * 1.0, 0.03, r * 0.8, color, 0, 0.045, 0.1, 0.2); k.box(r * 0.8, 0.03, r * 0.6, darker(color, 0.6), 0, 0.055, 0.1, 0.2);
  k.box(1.0, 0.34, 2.0, M.wood, -r * 0.45, 0.2, -r * 0.25, 0.3); k.box(1.04, 0.14, 1.5, darker(color), -r * 0.45, 0.42, -r * 0.18, 0.3); k.box(0.8, 0.16, 0.4, '#e8e0cc', -r * 0.45 - Math.sin(0.3) * 0.76, 0.45, -r * 0.25 - Math.cos(0.3) * 0.76, 0.3); k.box(0.9, 0.6, 0.6, M.wood, r * 0.45, 0.32, -r * 0.42, -0.5); k.cyl(0.05, 0.07, 0.3, '#f0e8d0', r * 0.45, 0.76, -r * 0.42);
  return g;
}

/** A carrier's wagon with its hoops up and a cover over them, the shafts on the ground toward +z. */
export function coveredWagon(M: P.PropMaterials, color: string, seed = 0): THREE.Group {
  const g = new THREE.Group(), k = maker(g), c = cloth(color), d = cloth(darker(color, 0.85));
  k.box(1.7, 0.14, 3.4, M.wood, 0, 0.95, 0); for (const s of [-1, 1]) { k.box(0.1, 0.5, 3.4, s > 0 ? '#5a6a4a' : '#5a6a4a', s * 0.85, 1.2, 0); k.box(0.12, 0.08, 3.5, M.darkWood, s * 0.86, 1.46, 0); } k.box(1.7, 0.5, 0.1, '#5a6a4a', 0, 1.2, -1.7);
  for (const [x, z, r] of [[-1, -1.1, 0.62], [1, -1.1, 0.62], [-1, 1.15, 0.5], [1, 1.15, 0.5]]) { const w = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 6, 16).rotateY(Math.PI / 2), M.darkWood); w.position.set(x, r + 0.04, z); g.add(w); for (let i = 0; i < 4; i++) k.box(0.06, r * 2, 0.06, M.wood, x, r + 0.04, z, 0, (i * Math.PI) / 4 + seeded(seed, i)); k.cyl(0.12, 0.12, 0.2, M.iron, x, r + 0.04, z, 8, 0, 0, Math.PI / 2); }
  const N = 9; for (let j = 0; j < 4; j++) for (let i = 0; i < N; i++) { const t = ((i + 0.5) / N) * Math.PI, R = 0.92 + Math.sin(((j + 0.5) / 4) * Math.PI) * -0.05; k.box((Math.PI * R) / N + 0.05, 0.04, 0.88, (i + j) % 5 === 2 ? d : c, Math.cos(t) * R, 1.45 + Math.sin(t) * R * 1.15, -1.3 + j * 0.86, 0, 0, t + Math.PI / 2); }
  for (const z of [-1.72, 1.72]) for (let i = 0; i < N; i++) { const t = ((i + 0.5) / N) * Math.PI; k.box(0.36, 0.08, 0.06, M.darkWood, Math.cos(t) * 0.95, 1.45 + Math.sin(t) * 1.09, z, 0, 0, t + Math.PI / 2); }
  for (const s of [-1, 1]) k.box(0.09, 0.09, 2.3, M.darkWood, s * 0.5, 0.48, 2.75, 0, 0.38); k.box(0.6, 0.55, 0.6, M.wood, 0.3, 1.3, 1.0, 0.3); k.cyl(0.24, 0.26, 0.6, M.darkWood, -0.4, 1.32, 0.9, 10); k.cyl(0.2, 0.2, 0.3, M.iron, -1.05, 1.0, 0, 8);
  return g;
}

/** Half a log on two chocks, bark down. */
export function logSeat(M: P.PropMaterials, len = 2.2, seed = 0): THREE.Group {
  const g = new THREE.Group(), k = maker(g), o = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.3, len, 9, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2), M.bark); o.position.y = 0.42; g.add(o);
  k.box(len, 0.05, 0.54, '#b8925a', 0, 0.44, 0); for (const s of [-1, 1]) k.cyl(0.13, 0.15, 0.5, M.bark, s * len * 0.32, 0.13, 0, 7, 0, Math.PI / 2); if (seeded(seed, 1) > 0.5) { k.cyl(0.08, 0.07, 0.16, '#8a8a90', len * 0.2, 0.55, 0.05); } else k.box(0.5, 0.05, 0.46, '#7a3a2e', -len * 0.2, 0.49, 0, 0.1);
  return g;
}

/** Swords, a bow and a couple of spears that belonged to somebody else. */
export function weaponRack(M: P.PropMaterials, seed = 0): THREE.Group {
  const g = new THREE.Group(), k = maker(g); for (const s of [-1, 1]) { k.box(0.12, 1.5, 0.12, M.darkWood, s * 0.95, 0.75, 0); k.box(0.12, 0.1, 0.8, M.darkWood, s * 0.95, 0.05, 0); } for (const y of [0.4, 1.2]) k.box(2.0, 0.1, 0.1, M.wood, 0, y, 0);
  for (let i = 0; i < 5; i++) { const x = -0.7 + i * 0.35, t = Math.floor(seeded(seed, i) * 3); if (t === 0) { k.box(0.07, 1.0, 0.02, '#b8c0c8', x, 0.75, 0.12, 0, 0.12); k.box(0.26, 0.05, 0.06, '#8a6a2a', x, 1.24, 0.18, 0, 0.12); k.box(0.05, 0.2, 0.05, M.darkWood, x, 1.36, 0.2, 0, 0.12); } else if (t === 1) { k.box(0.05, 2.2, 0.05, M.wood, x, 1.05, 0.12, 0, 0.1); k.cyl(0.0, 0.07, 0.32, '#a8b0b8', x, 2.28, 0.0, 4, 0, 0.1); } else { k.box(0.06, 1.2, 0.06, M.wood, x, 0.75, 0.12, 0, 0.12); k.box(0.34, 0.24, 0.05, '#9aa2aa', x + 0.12, 1.28, 0.19, 0, 0.12); } }
  k.cyl(0.36, 0.36, 0.06, '#7a3a2a', 0.5, 0.42, 0.3, 14, 0, Math.PI / 2 - 0.25); k.cyl(0.09, 0.12, 0.08, '#b8b8b8', 0.5, 0.43, 0.35, 8, 0, Math.PI / 2 - 0.25);
  return g;
}

export type CampEdge = 'stakes' | 'wattle' | 'bags' | 'brush' | 'bone' | 'scrap' | 'net';
/** Four blocks of what's round the edge of a camp, along x, its outside toward +z. */
export function campEdge(M: P.PropMaterials, kind: CampEdge, len: number, seed: number): THREE.Group {
  const g = new THREE.Group(), k = maker(g), r = (i: number) => seeded(seed, i), H = len / 2;
  if (kind === 'stakes') { const n = Math.round(len / 0.42); for (let i = 0; i < n; i++) { const x = -H + (i + 0.5) * (len / n), h = 1.7 + r(i) * 0.6, t = 0.36 + r(i + 40) * 0.14, z = i % 2 ? 0.1 : -0.12; k.cyl(0.09, 0.11, h, M.bark, x, h * 0.42, z, 6, 0, t); k.cyl(0.0, 0.095, 0.32, '#c8a468', x, h * 0.42 + Math.cos(t) * (h / 2 + 0.14), z + Math.sin(t) * (h / 2 + 0.14), 6, 0, t); } k.cyl(0.07, 0.07, len, M.bark, 0, 0.86, 0.0, 6, 0, 0, Math.PI / 2); for (let i = 0; i < 3; i++) k.cyl(0.11, 0.11, 0.14, M.rope, -H + len * (0.2 + i * 0.3), 0.86, 0, 7, 0, 0, Math.PI / 2); }
  else if (kind === 'wattle') { const n = Math.round(len / 0.5); for (let i = 0; i <= n; i++) k.cyl(0.05, 0.06, 1.5 + r(i) * 0.25, M.bark, -H + (i / n) * len, 0.72, 0, 6); for (let y = 0; y < 9; y++) for (let i = 0; i < n; i++) k.box(len / n + 0.04, 0.1, 0.05, ['#8a6a42', '#7a5a38', '#9a7a4e'][(i * 3 + y) % 3], -H + (i + 0.5) * (len / n), 0.14 + y * 0.135, (i + y) % 2 ? 0.06 : -0.06, (i + y) % 2 ? 0.12 : -0.12); }
  else if (kind === 'bags') { for (let y = 0; y < 3; y++) { const n = Math.round(len / 0.72); for (let i = 0; i < n - (y > 1 && r(9) > 0.5 ? 1 : 0); i++) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6).scale(1.02, 0.5, 0.72), P.flat(['#b8a47a', '#a89468', '#c4b28a'][(i + y * 2) % 3])); o.position.set(-H + (i + (y % 2 ? 0.95 : 0.5)) * (len / n), 0.17 + y * 0.31, r(i + y * 9) * 0.1); o.rotation.y = r(i * 3 + y) * 0.3 - 0.15; g.add(o); } } k.box(0.08, 1.7, 0.08, M.darkWood, H * 0.6, 0.85, -0.35); }
  else if (kind === 'brush') { for (let i = 0; i < 11; i++) { const x = -H + r(i) * len, a = 0.5 + r(i + 20) * 0.7, L = 1.4 + r(i + 30) * 1.1, s = i % 2 ? 1 : -1; k.cyl(0.03, 0.09, L, i % 3 ? M.bark : '#8a7a62', x, 0.5 + r(i + 7) * 0.2, (r(i + 50) - 0.3) * 0.5, 5, r(i + 60) * 0.8 - 0.4, a, s * (0.4 + r(i + 70) * 0.5)); k.cyl(0.015, 0.045, 0.7, M.bark, x + s * 0.25, 1.0, 0.5, 5, 0, a + 0.4, -s * 0.7); } k.cyl(0.2, 0.24, len * 0.96, M.bark, 0, 0.2, -0.1, 8, 0, 0, Math.PI / 2); }
  else if (kind === 'bone') { const w = '#e4dcc8'; for (let i = 0; i < 5; i++) { const x = -H + (i + 0.5) * (len / 5), h = 1.4 + r(i) * 0.9; k.cyl(0.08, 0.13, h * 0.6, w, x, h * 0.28, 0, 6, 0, 0.18); k.cyl(0.03, 0.08, h * 0.55, w, x, h * 0.76, h * 0.2, 6, 0, 0.6); } k.cyl(0.05, 0.05, len, M.rope, 0, 0.7, 0.12, 5, 0, 0, Math.PI / 2); for (let i = 0; i < 4; i++) k.box(0.5, 0.36, 0.4, '#f0f4f8', -H + (i + 0.5) * (len / 4), 0.15, -0.12, r(i + 5)); k.box(0.42, 0.36, 0.5, w, H * 0.3, 1.0, 0.1, 0.3); k.box(0.26, 0.2, 0.3, w, H * 0.3, 0.9, 0.42, 0.3); }
  else if (kind === 'scrap') { for (let i = 0; i < 5; i++) { const x = -H + (i + 0.5) * (len / 5), h = 1.2 + r(i) * 0.9, c = ['#8a5a3a', '#5a8a78', '#4a4a52', '#a8743a', '#6a4a3a'][Math.floor(r(i + 10) * 5)]; k.box(len / 5 + 0.12, h, 0.06, c, x, h / 2, r(i + 20) * 0.14, (r(i + 30) - 0.5) * 0.2, 0, (r(i + 40) - 0.5) * 0.12); for (const y of [0.25, h - 0.2]) for (const s of [-1, 1]) k.box(0.05, 0.05, 0.03, '#2a2a30', x + s * 0.28, y, 0.16); } k.cyl(0.06, 0.06, len, M.iron, 0, 0.9, -0.12, 6, 0, 0, Math.PI / 2); for (const s of [-1, 1]) k.box(0.12, 2.0, 0.12, M.iron, s * H * 0.92, 1, -0.12); }
  else { for (const s of [-1, 0, 1]) k.cyl(0.06, 0.08, 2.0, M.wood, s * H * 0.94, 1.0, 0, 6, 0, 0, s * 0.06); for (let i = 0; i <= 12; i++) { const x = -H * 0.92 + (i / 12) * len * 0.92, sag = Math.sin(((i % 6) / 6) * Math.PI) * 0.22; k.box(0.025, 1.4 - sag, 0.025, '#5a6a62', x, 0.95 - sag / 2, 0.02); } for (let y = 0; y < 6; y++) k.box(len * 0.92, 0.025, 0.025, '#6a7a6e', 0, 0.35 + y * 0.23, 0.02); for (let i = 0; i < 4; i++) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), P.flat(['#c8553a', '#e0b840', '#e8e0cc', '#3a7a8a'][i])); o.position.set(-H * 0.8 + i * (len * 0.26), 1.55 - (i % 2) * 0.1, 0.05); g.add(o); } }
  return g;
}

/** A line of little flags cut out of whatever cloth there was, sagging between two points. */
export function bunting(M: P.PropMaterials, len: number, color: string): THREE.Group {
  const g = new THREE.Group(), k = maker(g), n = Math.round(len / 0.55), cs = [color, '#e0d4b8', darker(color), '#b8a070'].map(cloth), y = (t: number) => -Math.sin(t * Math.PI) * len * 0.07;
  for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, x = -len / 2 + ((t0 + t1) / 2) * len, a = Math.atan2(y(t1) - y(t0), len / n), h = (y(t0) + y(t1)) / 2; k.box(len / n + 0.02, 0.025, 0.025, M.rope, x, h, 0, 0, 0, a); const f = new THREE.Shape(); f.moveTo(-0.17, 0); f.lineTo(0.17, 0); f.lineTo(0, -0.42); f.closePath(); k.put(new THREE.ShapeGeometry(f), cs[i % 4], x, h - 0.01, 0); }
  return g;
}
