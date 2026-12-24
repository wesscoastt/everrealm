import * as THREE from 'three';
import * as P from './props';
import type { ShrineTheme } from './shrineData';

// The waymark shrines of the islands, Morrow and Serra (the Counties' and Verandah's are in shrines.ts). Each is made of
// what its country is made of. The rune's own place and shape are in shrineData.ts, and the solid cells: a model here has
// to hold its rune (an orb in something's grip, a disc in a ring, a band round a pillar) and stand where the cells are.

type M3 = THREE.Material | string;

/** Builds a shrine into `g`; false if there's none for this theme. */
export function farShrine(M: P.PropMaterials, theme: ShrineTheme, g: THREE.Group): boolean {
  const mat = (m: M3) => (typeof m === 'string' ? P.flat(m) : m);
  const put = (geo: THREE.BufferGeometry, m: M3, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, mat(m)); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); };
  const box = (w: number, h: number, d: number, m: M3, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0) => put(P.box(w, h, d), m, x, y, z, ry, rx, rz);
  const cyl = (r0: number, r1: number, h: number, m: M3, x: number, y: number, z: number, seg = 10, ry = 0, rx = 0, rz = 0) => put(P.cyl(r0, r1, h, seg), m, x, y, z, ry, rx, rz);
  const cone = (r: number, h: number, m: M3, x: number, y: number, z: number, seg = 6, ry = 0, rx = 0, rz = 0) => put(new THREE.ConeGeometry(r, h, seg), m, x, y, z, ry, rx, rz);
  const ball = (r: number, m: M3, x: number, y: number, z: number, sy = 1) => put(new THREE.SphereGeometry(r, 10, 7).scale(1, sy, 1), m, x, y, z);
  /** A ring standing on edge for a disc of rune to sit in. */
  const ring = (y: number, r: number, tube: number, m: M3, seg = 24) => put(new THREE.TorusGeometry(r, tube, 7, seg), m, 0, y, 0);
  const dais = (outer: M3, inner: M3, seg = 12) => { cyl(2.7, 2.8, 0.22, outer, 0, 0.11, 0, seg); cyl(1.85, 1.95, 0.2, inner, 0, 0.32, 0, seg); };
  const round = (n: number, r: number, f: (x: number, z: number, a: number, i: number) => void, a0 = 0) => { for (let i = 0; i < n; i++) { const a = a0 + (i / n) * Math.PI * 2; f(Math.cos(a) * r, Math.sin(a) * r, a, i); } };
  /** A bent limb: a tapering run of short lengths through the points given. */
  const limb = (pts: [number, number, number][], r0: number, r1: number, m: M3, seg = 6) => {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), N = pts.length * 3, up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < N; i++) {
      const a = c.getPoint(i / N), b = c.getPoint((i + 1) / N), d = b.clone().sub(a), l = d.length(), ra = r0 + (r1 - r0) * (i / N), rb = r0 + (r1 - r0) * ((i + 1) / N);
      const o = new THREE.Mesh(P.cyl(rb, ra, l + 0.05, seg), mat(m)); o.position.copy(a).add(b).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(up, d.normalize()); g.add(o);
    }
  };
  const lit = (color: string, emissive: string, opacity = 0.9) => new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(emissive), transparent: opacity < 1, opacity });

  switch (theme) {
    case 'inkholm': {
      // An ink cap as tall as a door, its rim gone to black and dripping; the light sits where the gills should be
      dais('#4a463e', '#6a6454');
      cyl(0.3, 0.46, 1.5, '#d8d0bc', 0, 1.15, 0); cyl(0.42, 0.3, 0.16, '#c4baa2', 0, 1.95, 0);
      round(5, 0.44, (x, z) => limb([[x * 0.7, 1.95, z * 0.7], [x * 1.25, 2.45, z * 1.25], [x * 0.6, 3.1, z * 0.6]], 0.06, 0.05, '#d8d0bc', 5));
      cyl(0.45, 1.35, 0.95, '#8a7a68', 0, 3.4, 0, 14); ball(0.47, '#9a8a76', 0, 3.86, 0, 0.7); cyl(1.35, 1.42, 0.22, '#1a1820', 0, 2.86, 0, 14);
      round(9, 1.32, (x, z, _a, i) => box(0.07, 0.25 + (i % 3) * 0.16, 0.07, '#14121a', x, 2.68 - (i % 3) * 0.08, z));
      for (const [x, z, h, c] of [[1.7, 0.5, 0.7, '#a85a3a'], [-1.6, 0.9, 0.5, '#7a5a40'], [-1.3, -1.3, 0.85, '#8a7a68'], [1.2, -1.5, 0.45, '#a85a3a']] as const) { cyl(0.09, 0.13, h, '#d8d0bc', x, 0.3 + h / 2, z, 7); cone(0.34, 0.3, c, x, 0.4 + h, z, 9); }
      return true;
    }
    case 'kell': {
      // Kilnfolk work: a brass cog on edge in a dark stone cradle, a copper stack beside it letting a little out
      dais('#3a3a40', '#4e4e56', 8);
      box(1.3, 0.9, 1.0, '#44444c', 0, 0.87, 0); box(1.46, 0.14, 1.16, '#c8963c', 0, 1.36, 0); for (const s of [-1, 1]) box(0.24, 1.3, 0.44, '#44444c', s * 0.98, 1.9, 0, 0, 0, s * -0.1);
      ring(2.5, 0.8, 0.15, '#c8963c', 28); for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; box(0.2, 0.26, 0.24, '#c8963c', Math.cos(a) * 1.02, 2.5 + Math.sin(a) * 1.02, 0, 0, 0, a - Math.PI / 2); }
      cyl(0.17, 0.2, 2.7, '#5a8a78', 1.55, 1.7, -0.6); cyl(0.28, 0.28, 0.14, '#c8963c', 1.55, 3.05, -0.6); cyl(0.1, 0.1, 1.0, '#b0703a', 1.1, 0.95, -0.6, 8, 0, 0, Math.PI / 2);
      for (const [x, z] of [[-1.5, 0.9], [-1.75, 0.45], [-1.3, 0.5]]) box(0.36, 0.3, 0.36, '#2e2e34', x, 0.55, z, x * 2);
      return true;
    }
    case 'sickle': {
      // A whale's jaws stood up for a gate, as at Hookness, with the light on a cairn between them
      dais('#eef4f8', '#d4dfe8');
      box(1.2, 0.5, 1.0, '#6a7078', 0, 0.66, 0, 0.2); box(0.9, 0.42, 0.8, '#7a8088', 0, 1.1, 0.02, 0.9); box(0.62, 0.34, 0.6, '#6a7078', 0, 1.46, 0, 0.4); box(1.0, 0.1, 0.9, '#f4f8fc', 0, 0.95, 0, 0.2);
      for (const s of [-1, 1]) { limb([[s * 1.2, 0.3, 0], [s * 1.55, 1.8, 0], [s * 1.2, 3.3, 0], [s * 0.3, 4.5, 0]], 0.26, 0.09, '#e8e0cc'); box(0.7, 0.3, 0.7, '#7a8088', s * 1.2, 0.5, 0, s); }
      box(0.5, 0.8, 0.6, '#7a8088', 0, 0.8, 0.95, 0.3); cyl(0.13, 0.22, 0.26, '#c8963c', 0, 4.2, 0, 9); box(0.04, 0.3, 0.04, M.iron, 0, 4.4, 0);
      round(7, 2.2, (x, z, a, i) => box(0.34, 0.2 + (i % 2) * 0.12, 0.34, '#f4f8fc', x, 0.3, z, a), 0.3);
      return true;
    }
    case 'vikings': {
      // Two dragon prows in the Strand's own colours, back to back, with a hoop of pink light between them
      dais('#e8dcd0', '#8ad0c0');
      box(1.2, 1.0, 0.7, '#d8c8b8', 0, 0.92, 0); box(1.34, 0.14, 0.84, '#5a3a2a', 0, 1.46, 0); ring(2.2, 0.72, 0.11, lit('#ff8ad8', '#c83a90', 1), 28);
      for (const [s, c] of [[-1, '#8ad8c0'], [1, '#ffb090']] as const) {
        limb([[s * 0.7, 0.4, 0], [s * 1.25, 1.5, 0], [s * 1.1, 2.8, 0], [s * 1.55, 3.7, 0]], 0.24, 0.15, c); box(0.72, 0.34, 0.32, c, s * 1.84, 3.85, 0, 0, 0, s * -0.12); box(0.46, 0.12, 0.26, c, s * 1.86, 3.56, 0, 0, 0, s * 0.18);
        cone(0.1, 0.4, '#e8c860', s * 1.5, 4.15, 0.1, 5, 0, 0, s * 0.7); for (const z of [-0.17, 0.17]) box(0.09, 0.09, 0.04, '#e8c860', s * 1.8, 3.95, z);
        for (let i = 0; i < 4; i++) box(0.12, 0.2, 0.08, '#e8c860', s * (0.84 + i * 0.05), 1.6 + i * 0.42, 0, 0, 0, s * 0.6);
      }
      return true;
    }
    case 'keys': {
      // A ship's wheel on a driftwood post, set in a lump of coral with shells about its foot
      dais('#e4d8b8', '#cfc6b4');
      box(1.3, 0.6, 1.1, '#c8bca8', 0, 0.7, 0, 0.3); box(0.8, 0.4, 0.9, '#d8cebc', 0.2, 1.1, 0, 0.8); box(0.3, 1.0, 0.34, '#8a7a68', 0, 1.4, -0.32, 0, 0.12); box(0.24, 0.9, 0.24, '#8a7a68', 0, 2.05, -0.34);
      ring(2.2, 0.76, 0.1, '#7a4a28', 28); ring(2.2, 0.64, 0.05, '#c8963c', 24);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; cyl(0.045, 0.07, 0.42, '#8a5a32', Math.cos(a) * 1.02, 2.2 + Math.sin(a) * 1.02, 0, 6, 0, 0, a - Math.PI / 2); }
      for (const [x, z, c, s] of [[1.4, 1.0, '#f0b8a0', 0.32], [-1.5, 0.8, '#f4e8d8', 0.26], [-0.9, 1.6, '#e89a80', 0.22]] as const) { cone(s, s * 2, c, x, 0.42 + s * 0.6, z, 7, 0.4, 0.5, 1.3); ball(s * 0.8, c, x, 0.42 + s * 0.6, z); }
      for (const [x, z, h] of [[1.5, -0.8, 1.1], [1.75, -0.4, 0.7], [-1.5, -0.9, 0.9]]) { limb([[x, 0.3, z], [x + 0.1, 0.3 + h * 0.5, z], [x - 0.1, 0.3 + h, z + 0.15]], 0.1, 0.05, '#d8503c', 5); limb([[x, 0.3 + h * 0.45, z], [x + 0.3, 0.3 + h * 0.7, z], [x + 0.36, 0.3 + h, z]], 0.07, 0.04, '#d8503c', 5); }
      return true;
    }
    case 'glades': {
      // A drowned cypress, broken off, with its knees round it: the stump has closed its fingers on the light
      cyl(2.6, 2.9, 0.36, '#3e4a2e', 0, 0.18, 0, 11); cyl(0.42, 0.85, 1.5, M.bark, 0, 1.0, 0, 9);
      round(6, 0.8, (x, z) => limb([[x * 0.7, 0.9, z * 0.7], [x * 1.3, 0.55, z * 1.3], [x * 2.1, 0.2, z * 2.1]], 0.2, 0.09, M.bark, 5));
      round(5, 0.36, (x, z) => limb([[x, 1.65, z], [x * 1.9, 2.2, z * 1.9], [x * 1.1, 2.95, z * 1.1]], 0.13, 0.05, M.bark, 5), 0.5);
      round(5, 2.1, (x, z, _a, i) => cone(0.2, 0.7 + (i % 3) * 0.3, '#5a4a36', x, 0.6 + (i % 3) * 0.15, z, 6), 0.9);
      for (const [x, z, h] of [[1.2, 1.3, 0.8], [1.45, 1.05, 0.5], [-1.5, 1.1, 0.6]]) box(0.2, h, 0.2, lit('#f0f8f4', '#8ab0a0', 0.92), x, 0.3 + h / 2, z, 0.5, 0.16, 0.2);
      round(12, 2.45, (x, z, a, i) => box(0.05, 0.7 + (i % 4) * 0.2, 0.05, i % 2 ? '#8aa850' : '#a8b860', x, 0.7, z, a, 0.08, i % 2 ? 0.1 : -0.12));
      return true;
    }
    case 'amberwold': {
      // Two of the wood's old trees, leaned together overhead till they grew into one, and a lamp hung where they meet
      dais('#6a4e2e', '#8a6a3a');
      for (const s of [-1, 1]) {
        limb([[s * 2.1, 0.1, 0], [s * 2.05, 1.6, 0.05], [s * 1.5, 3.2, 0], [s * 0.15, 4.35, 0]], 0.44, 0.2, M.bark, 7);
        for (const [dx, dz] of [[0.6, 0.4], [0.3, -0.7], [-0.5, 0.6]]) limb([[s * 2.1, 0.5, 0], [s * 2.1 + dx, 0.12, dz]], 0.2, 0.1, M.bark, 5);
        for (const [x, y, z, r, c] of [[1.9, 3.9, 0.3, 0.62, '#d8862a'], [1.3, 4.5, -0.3, 0.7, '#c85a24'], [2.3, 3.3, -0.4, 0.46, '#e8a83a'], [0.6, 4.9, 0.25, 0.64, '#e09830']] as const) box(r * 1.5, r * 1.1, r * 1.5, c, s * x, y, z, x + s, 0.1, s * 0.1);
      }
      box(0.04, 1.1, 0.04, M.rope, 0, 3.7, 0); cyl(0.12, 0.5, 0.22, '#c8963c', 0, 3.12, 0, 8); round(4, 0.43, (x, z) => box(0.05, 1.0, 0.05, '#c8963c', x, 2.58, z), 0.785); cyl(0.46, 0.34, 0.12, '#c8963c', 0, 2.08, 0, 8);
      round(9, 1.6, (x, z, a, i) => box(0.22, 0.04, 0.16, ['#d8862a', '#c85a24', '#e8a83a'][i % 3], x * (0.6 + (i % 3) * 0.25), 0.44, z, a));
      return true;
    }
    case 'bright': {
      // Callis: a white pillar on a black foot, gilt at the top, a vine up it with the grapes on
      dais('#2a2a30', '#f0ece0');
      box(1.3, 0.4, 1.3, '#2a2a30', 0, 0.62, 0); box(0.96, 3.0, 0.96, '#f4f0e6', 0, 2.32, 0); box(1.16, 0.16, 1.16, '#e0c070', 0, 3.86, 0); box(1.36, 0.2, 1.36, '#f4f0e6', 0, 4.04, 0); cyl(0.6, 0.3, 0.34, '#e0c070', 0, 4.31, 0, 12); ball(0.42, '#f0ce78', 0, 4.5, 0, 0.6);
      limb([[0.55, 0.4, 0.3], [0.52, 1.2, 0.52], [-0.2, 1.75, 0.56], [-0.54, 2.2, 0.3]], 0.06, 0.04, '#5a4028', 5);
      for (const [x, y, z] of [[0.5, 0.9, 0.56], [0.4, 1.4, 0.58], [0.0, 1.66, 0.6], [-0.35, 1.95, 0.58], [-0.6, 2.15, 0.2]]) { box(0.34, 0.26, 0.1, '#5a8a3a', x, y, z, 0.3, 0, y); }
      for (const [x, y, z] of [[0.24, 1.3, 0.6], [-0.3, 1.66, 0.62]]) for (let i = 0; i < 4; i++) ball(0.09, '#6a3a7a', x + (i % 2) * 0.1, y - i * 0.09, z);
      for (const s of [-1, 1]) { cyl(0.26, 0.2, 0.44, '#c8784a', s * 1.6, 0.64, 0.9, 9); ball(0.34, '#4a7a3a', s * 1.6, 1.08, 0.9); }
      return true;
    }
    case 'sunder': {
      // Rock that has let go of the ground: slabs hanging one above another on the white, the light in the gap
      dais('#6e665e', '#857c72', 9);
      box(1.5, 0.8, 1.2, '#7a7068', 0, 0.8, 0, 0.2); box(1.0, 0.5, 0.9, '#8a8076', 0.05, 1.42, 0, 0.7); for (const s of [-1, 1]) box(0.8, 0.9, 0.8, '#746a62', s * 1.15, 0.8, 0.05, s * 0.5); box(0.9, 1.3, 0.8, '#7e746a', 0, 0.9, -0.95, 0.4);
      const white = lit('#eafcff', '#7ac0d0', 0.92);
      for (const [x, z, h, t] of [[-0.36, 0.1, 0.7, 0.3], [0.38, 0.05, 0.62, -0.34], [0.0, -0.4, 0.8, 0.1]]) box(0.16, h, 0.16, white, x, 1.85, z, 0.6, 0, t);
      box(1.7, 0.42, 1.4, '#8a8076', 0, 3.3, 0, 0.35); box(1.1, 0.3, 1.0, '#746a62', 0.1, 3.0, 0, 0.9); box(1.3, 0.12, 1.1, '#7a9a54', 0, 3.56, 0, 0.35);
      for (const [x, z] of [[-0.3, 0.2], [0.35, -0.15]]) cone(0.13, 0.5, white, x, 2.78, z, 5, 0, Math.PI);
      box(0.9, 0.3, 0.7, '#8a8076', -1.3, 4.0, 0.5, 0.8); box(0.7, 0.08, 0.5, '#7a9a54', -1.3, 4.18, 0.5, 0.8); box(0.5, 0.24, 0.5, '#746a62', 1.35, 4.5, -0.4, 0.2); cone(0.1, 0.4, white, -1.3, 3.7, 0.5, 5, 0, Math.PI); cone(0.08, 0.3, white, 1.35, 4.25, -0.4, 5, 0, Math.PI);
      return true;
    }
    case 'glassflats': {
      // Where the lightning came down: black glass splashed up out of the sand round a hunter's copper rod
      dais('#dcc89a', '#c8b080');
      const glass = new THREE.MeshLambertMaterial({ color: '#1c1a2a', emissive: new THREE.Color('#2a1c44') });
      cyl(0.5, 1.1, 0.7, glass, 0, 0.7, 0, 7); for (const [x, z, h, tx, tz] of [[0.95, 0.1, 1.9, 0, -0.42], [-0.95, 0.0, 2.2, 0, 0.36], [0.3, 0.85, 1.1, 0.5, -0.1], [-0.4, -0.8, 1.6, -0.4, 0.1], [1.3, -0.7, 0.9, -0.3, -0.6], [-1.4, 0.8, 0.8, 0.3, 0.6]]) cone(0.26, h, glass, x, 0.4 + h / 2, z, 4, x, tx, tz);
      cyl(0.09, 0.12, 1.4, '#b8683a', 0, 1.1, 0, 8); ring(2.4, 0.72, 0.1, '#b8683a', 28); cyl(0.07, 0.09, 2.6, '#b8683a', 0, 4.4, 0, 8); cone(0.13, 0.5, '#b8683a', 0, 5.9, 0, 6); for (const y of [3.4, 3.7, 4.0]) cyl(0.2, 0.2, 0.07, '#e8e4dc', 0, y, 0, 10);
      limb([[0.72, 2.4, 0], [1.5, 1.8, 0.3], [2.1, 0.3, 0.6]], 0.035, 0.035, '#b8683a', 4);
      return true;
    }
    case 'greywaste': {
      // Two dead trunks with a beam across, and a stone hung between them on chains: it doesn't move, whatever the wind does
      dais('#5e605a', '#6e706a');
      for (const s of [-1, 1]) { limb([[s * 1.3, 0.2, 0], [s * 1.2, 2.0, 0.05], [s * 1.36, 4.0, 0]], 0.34, 0.2, '#7a7870', 7); limb([[s * 1.3, 2.9, 0], [s * 1.9, 3.5, 0.2], [s * 2.0, 4.2, 0.1]], 0.11, 0.04, '#7a7870', 5); limb([[s * 1.3, 0.6, 0], [s * 1.9, 0.12, 0.5]], 0.18, 0.08, '#7a7870', 5); }
      box(3.3, 0.24, 0.3, '#5a564e', 0, 3.82, 0, 0, 0, 0.03); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) box(0.1, 0.16, 0.05, M.iron, s * 0.28, 3.62 - i * 0.15, 0, i % 2 ? Math.PI / 2 : 0);
      box(0.82, 1.4, 0.82, '#8a8c86', 0, 2.25, 0); box(0.62, 0.22, 0.62, '#7a7c76', 0, 1.46, 0); box(0.9, 0.1, 0.9, '#9a9c94', 0, 2.96, 0);
      for (const [x, z] of [[0.7, 1.5], [-0.9, 1.6], [0.1, 1.9]]) { cyl(0.07, 0.08, 0.22, '#d8d0b8', x, 0.5, z, 7); }
      return true;
    }
    case 'held': {
      // A barrow's door: two uprights and a lintel under snow, the round stone standing in it like an eye
      dais('#e8eef4', '#aab2bc');
      for (const s of [-1, 1]) { box(0.72, 3.0, 0.84, '#7c828c', s * 1.22, 1.9, 0, s * 0.04); box(0.8, 0.12, 0.92, '#5e646e', s * 1.22, 1.3, 0); }
      box(3.5, 0.62, 1.0, '#6e747e', 0, 3.72, 0); box(3.4, 0.2, 1.08, '#f4f8fc', 0, 4.12, 0); box(2.2, 0.16, 0.9, '#f4f8fc', 0.2, 4.28, 0);
      box(1.74, 1.2, 0.6, '#6a707a', 0, 1.02, 0); ring(2.5, 0.74, 0.14, '#4e545e', 24); for (const s of [-1, 1]) { box(0.3, 0.3, 0.4, '#6a707a', s * 0.7, 3.25, 0); box(0.3, 0.3, 0.4, '#6a707a', s * 0.7, 1.76, 0); }
      for (let i = 0; i < 5; i++) box(0.1, 0.24, 0.04, '#3a4048', -0.6 + i * 0.3, 3.7, 0.52, 0, 0, i % 2 ? 0.5 : -0.4);
      for (const s of [-1, 1]) { cyl(0.05, 0.05, 1.1, M.iron, s * 1.9, 0.95, 0.9, 6); cyl(0.2, 0.12, 0.2, M.iron, s * 1.9, 1.55, 0.9, 7); ball(0.13, lit('#bfe0ff', '#4a8ad0', 1), s * 1.9, 1.7, 0.9, 1.5); }
      return true;
    }
    case 'shingle': {
      // Flint and chalk in courses, a great iron mooring ring stood on top, glass floats in a net at the side
      dais('#c8ccc8', '#9aa09c');
      for (let i = 0; i < 4; i++) box(1.3 - i * 0.12, 0.3, 1.1 - i * 0.1, i % 2 ? '#ece8dc' : '#4a4e54', 0, 0.57 + i * 0.3, 0, i * 0.03);
      ring(2.3, 0.74, 0.12, M.iron, 24); box(0.5, 0.24, 0.4, M.iron, 0, 1.6, 0); for (const x of [-0.42, 0.42]) ball(0.07, M.iron, x, 1.5, 0.42);
      for (const [x, y, z, c] of [[1.5, 0.66, 0.7, '#5aa890'], [1.9, 0.62, 0.3, '#6ab0c0'], [1.75, 0.95, 0.55, '#5aa890'], [1.45, 0.62, 0.15, '#7ac0a0']] as const) ball(0.25, lit(c, '#1a4a40', 0.85), x, y, z);
      box(0.12, 2.6, 0.12, '#8a8478', -1.6, 1.6, -0.3, 0, 0, 0.12); box(0.36, 0.9, 0.06, '#8a8478', -1.78, 3.1, -0.3, 0, 0, 0.12); limb([[-1.6, 2.4, -0.3], [-0.9, 1.4, 0.4], [-0.7, 0.4, 0.9]], 0.04, 0.04, M.rope, 4);
      round(11, 2.25, (x, z, a, i) => box(0.3, 0.16, 0.24, i % 3 ? '#7a7e80' : '#d8d4c8', x, 0.28, z, a * 2));
      return true;
    }
    case 'sallow': {
      // Two living willows plaited into an arch, its hair let down, moss to the ankle, and the wood's own lamps at the foot
      cyl(2.7, 2.9, 0.34, '#4e7a3a', 0, 0.17, 0, 13);
      for (const s of [-1, 1]) {
        limb([[s * 1.25, 0.1, 0.12], [s * 1.35, 1.5, -0.12], [s * 1.05, 2.9, 0.12], [s * 0.1, 3.9, 0]], 0.26, 0.13, M.bark, 6); limb([[s * 1.35, 0.1, -0.14], [s * 1.15, 1.5, 0.14], [s * 1.2, 2.9, -0.12], [s * 0.1, 4.1, 0]], 0.2, 0.1, '#6a5a3a', 6);
        for (let i = 0; i < 7; i++) { const t = i / 6, x = s * (0.35 + t * 1.5), y = 4.05 - t * t * 0.9, l = 0.9 + ((i * 7) % 5) * 0.28; box(0.1, l, 0.06, i % 2 ? '#8ab85a' : '#a4cc6a', x, y - l / 2 + 0.1, 0.3 - (i % 3) * 0.3, 0, 0.05, s * 0.05); }
        for (const [x, z, h] of [[1.9, 0.8, 0.4], [2.15, 0.4, 0.28], [1.7, -0.9, 0.34]]) { cyl(0.05, 0.07, h, '#e0dcc8', s * x, 0.34 + h / 2, z, 6); cone(0.2, 0.18, lit('#c8ff9a', '#6ac040', 1), s * x, 0.4 + h, z, 8); }
      }
      box(1.6, 0.5, 0.9, '#7aa84e', 0, 4.2, 0, 0.1); box(1.0, 0.4, 0.7, '#94c060', 0.2, 4.5, 0, 0.5); limb([[0, 4.0, 0], [0.12, 3.5, 0], [0, 3.0, 0]], 0.05, 0.03, '#6a5a3a', 5);
      round(4, 0.3, (x, z) => limb([[0, 3.12, 0], [x * 1.6, 2.75, z * 1.6], [x * 0.7, 2.14, z * 0.7]], 0.035, 0.03, '#6a5a3a', 4), 0.4);
      return true;
    }
    case 'hill': {
      // One of the old empire's milestones, broken off short and mended with a bronze cap; somebody still leaves oil and bread
      dais('#d8c49a', '#c0a878');
      box(1.4, 0.34, 1.4, '#d0bc94', 0, 0.59, 0); cyl(0.6, 0.66, 0.2, '#e4d4b0', 0, 0.86, 0, 14); cyl(0.45, 0.48, 2.7, '#e8dcc0', 0, 2.3, 0, 14); round(12, 0.46, (x, z, a) => box(0.05, 2.5, 0.05, '#c8b890', x, 2.28, z, -a));
      cyl(0.64, 0.46, 0.26, '#d8c8a0', 0, 3.72, 0, 14); box(1.36, 0.18, 1.36, '#e4d4b0', 0, 3.93, 0); cyl(0.2, 0.52, 0.3, '#5a8a72', 0, 4.17, 0, 10); ball(0.2, '#c8963a', 0, 4.4, 0);
      for (let i = 0; i < 3; i++) box(0.5 - i * 0.12, 0.05, 0.03, '#6a5838', 0, 1.8 - i * 0.18, 0.49);
      cyl(0.16, 0.22, 0.5, '#b8643a', 1.3, 0.66, 0.9, 9); cyl(0.07, 0.1, 0.18, '#b8643a', 1.3, 0.98, 0.9, 8); ball(0.18, '#c89850', 0.75, 0.52, 1.35, 0.6);
      for (const s of [-1, 1]) { cyl(0.09, 0.12, 2.2, '#4a3a28', s * 1.85, 1.4, -0.9, 6); cone(0.38, 2.6, '#3a5a34', s * 1.85, 2.5, -0.9, 7); }
      return true;
    }
    case 'shelves': {
      // The country itself, small: white stone stepped up from both sides to a post, a goat's bell hung off it
      dais('#cfc8b4', '#ddd6c4', 8);
      for (let i = 0; i < 3; i++) box(3.0 - i * 0.8, 0.4, 1.7 - i * 0.3, i % 2 ? '#e4decc' : '#d4ccb8', 0, 0.62 + i * 0.4, 0); box(0.8, 2.1, 0.8, '#ece6d6', 0, 2.65, 0); box(1.2, 0.26, 1.2, '#d4ccb8', 0, 3.8, 0); box(0.84, 0.24, 0.84, '#e4decc', 0, 4.04, 0);
      box(1.3, 0.12, 0.12, M.darkWood, 0.8, 3.45, 0); box(0.04, 0.22, 0.04, M.rope, 1.3, 3.3, 0); cyl(0.12, 0.2, 0.32, '#c8963c', 1.3, 3.04, 0, 8); ball(0.06, M.iron, 1.3, 2.86, 0);
      for (const [x, y, z] of [[-1.2, 0.95, 0.5], [1.15, 0.95, -0.4], [-0.7, 1.35, -0.4]]) { ball(0.2, '#8a9a5a', x, y, z, 0.7); ball(0.08, '#c89ac8', x + 0.08, y + 0.14, z); }
      for (const s of [-1, 1]) box(0.3, 0.44, 0.06, '#5a4a3a', s * 0.95, 0.72, 0.86); // (the cave doors)
      return true;
    }
    case 'cane': {
      // A sugar boiler's copper on three stones with the light over it like steam, and a sheaf of cane stood up behind
      cyl(2.6, 2.8, 0.3, '#8a6a42', 0, 0.15, 0, 12); round(3, 0.72, (x, z, a) => box(0.44, 0.6, 0.44, '#7a5a44', x, 0.56, z, a), 0.5); ball(0.17, lit('#ffb060', '#d05010', 1), 0, 0.45, 0);
      cyl(0.95, 0.5, 0.75, '#b8683a', 0, 1.2, 0, 14); cyl(1.04, 1.04, 0.1, '#c88850', 0, 1.6, 0, 14); cyl(0.86, 0.86, 0.06, '#7a3a14', 0, 1.63, 0, 14);
      round(3, 0.8, (x, z) => limb([[x, 1.6, z], [x * 1.05, 2.4, z * 1.05], [0, 3.2, 0]], 0.05, 0.045, '#7a5a34', 5), 0.5); limb([[0, 3.2, 0], [0, 2.7, 0]], 0.025, 0.025, M.iron, 4);
      for (let i = 0; i < 13; i++) { const x = -1.3 + (i % 5) * 0.17, z = -1.2 - Math.floor(i / 5) * 0.17, h = 2.8 + ((i * 5) % 7) * 0.2; cyl(0.05, 0.06, h, i % 3 ? '#9ab850' : '#b8a850', x, 0.3 + h / 2, z, 6, 0, 0.04, 0.05 - (i % 3) * 0.04); for (const s of [-1, 1]) box(0.08, 0.9, 0.03, '#7ab040', x + s * 0.22, 0.2 + h, z, i, 0, s * 0.7); }
      box(1.0, 0.12, 0.66, M.rope, -0.95, 1.5, -1.36); cyl(0.3, 0.34, 0.6, '#a87a4a', 1.5, 0.6, 0.7, 10); cone(0.28, 0.4, '#f4ecd8', 1.5, 1.06, 0.7, 9);
      return true;
    }
    case 'pitch': {
      // A hoop off a tar barrel with the light in it, on a pile the Pitch has been climbing for years
      cyl(2.5, 2.9, 0.26, '#1e1a18', 0, 0.13, 0, 11); const tar = new THREE.MeshPhongMaterial({ color: '#16120f', shininess: 90, specular: new THREE.Color('#6a6058') });
      cyl(0.36, 0.42, 1.3, '#5a4a36', 0, 0.9, 0, 8); cyl(0.46, 0.8, 0.6, tar, 0, 0.5, 0, 9); for (const [a, l] of [[0.3, 0.5], [1.7, 0.34], [3.2, 0.6], [4.6, 0.42]]) box(0.14, l, 0.1, tar, Math.cos(a) * 0.38, 1.5 - l / 2, Math.sin(a) * 0.38, -a);
      ring(2.2, 0.72, 0.1, M.iron, 24); ring(2.2, 0.62, 0.05, '#8a6a42', 24); for (const s of [-1, 1]) box(0.12, 0.34, 0.24, M.iron, s * 0.3, 1.6, 0, 0, 0, s * 0.4);
      for (const [x, z, t] of [[1.6, 0.4, 0], [1.3, -0.9, 0.2], [-1.6, -0.5, 0]]) { cyl(0.36, 0.36, 0.9, '#6a4a2e', x, 0.68, z, 10, 0, t); for (const y of [0.42, 0.94]) cyl(0.38, 0.38, 0.06, M.iron, x, y, z, 10, 0, t); cyl(0.3, 0.3, 0.04, tar, x, 1.14, z, 10, 0, t); box(0.12, 0.5, 0.05, tar, x, 0.9, z + 0.36); }
      limb([[-1.1, 0.1, 1.2], [-0.95, 0.9, 1.15], [-1.3, 1.5, 1.1], [-1.9, 1.7, 1.0]], 0.09, 0.04, '#d8ccb0', 5); // (something it gave back)
      return true;
    }
    case 'burnt': {
      // Basalt in its six-sided columns, and a rib-cage of something very old closed over the ember on top
      cyl(2.7, 2.9, 0.24, '#5a2e22', 0, 0.12, 0, 9);
      for (const [x, z, h] of [[0, 0, 1.7], [0.62, 0.1, 1.35], [-0.6, 0.16, 1.5], [0.28, 0.62, 1.0], [-0.34, 0.66, 0.8], [0.3, -0.58, 1.55], [-0.32, -0.56, 1.2], [1.2, 0.4, 0.7], [-1.2, -0.2, 0.9], [0.95, -0.55, 0.95]]) { cyl(0.36, 0.36, h, '#34343a', x, 0.2 + h / 2, z, 6); cyl(0.34, 0.34, 0.05, '#4a4a52', x, 0.22 + h, z, 6); }
      for (const z of [-0.5, 0, 0.5]) for (const s of [-1, 1]) limb([[s * 0.5, 1.3, z], [s * 1.0, 2.2, z * 1.1], [s * 0.85, 3.2, z], [s * 0.1, 3.75, z * 0.8]], 0.1, 0.04, '#e0d4b8', 5);
      limb([[0, 3.78, -0.9], [0, 3.85, 0], [0, 3.7, 0.8], [0, 3.3, 1.4]], 0.13, 0.08, '#d4c8aa', 6); for (let i = 0; i < 6; i++) cone(0.08, 0.3, '#d4c8aa', 0, 4.02 - Math.abs(i - 2) * 0.03, -0.75 + i * 0.3, 4);
      const hot = lit('#ff9a50', '#e04a10', 1); for (const [x, z, r] of [[1.4, 1.2, 0.5], [-1.5, 1.0, 1.9], [0.2, -1.9, 3.0], [-0.6, 1.7, 0.2]]) box(0.7, 0.03, 0.09, hot, x, 0.25, z, r);
      return true;
    }
  }
  return false;
}
