import * as THREE from 'three';
import { B } from './blocks';
import { buildLongQuiet, LQ_FLOOR } from './longQuiet';
import { LONG_QUIET } from './serra';

// The Long Quiet before she came down: the very same ship as lies on the down (world/longQuiet.ts lays her there in blocks), as one
// thing that can be flown (data/cinematics/lightSouth.ts). Only the faces anybody could see, in two parts: her shell, and her lights.

const SHELL: Partial<Record<B, string>> = { [B.ShipShell]: '#6f93c4', [B.Abalone]: '#26355c', [B.RollShell]: '#5f82b4' };
const SIDES: [number, number, number, number[][], number][] = [
  [1, 0, 0, [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], 0.8], [-1, 0, 0, [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], 0.8],
  [0, 1, 0, [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], 1], [0, -1, 0, [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 0.62],
  [0, 0, 1, [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 0.9], [0, 0, -1, [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], 0.9],
];

/** Her middle's at (0, 0, 0), on the floor of her keel hall; her bow's toward +x. `glow` turns her lights up. */
export function longQuietAir(): { o: THREE.Group; glow: (k: number) => void; gone: () => void } {
  const at = new Map<number, B>(), key = (x: number, y: number, z: number) => (x + 400) + (y + 100) * 1024 + (z + 400) * 1048576;
  const ox = Math.floor(LONG_QUIET.x), oz = Math.floor(LONG_QUIET.z), cells: [number, number, number, B][] = [];
  buildLongQuiet((x, y, z, b) => { const X = x - ox, Y = y - LQ_FLOOR, Z = z - oz, k = key(X, Y, Z); if (b === B.Air) at.delete(k); else at.set(k, b); }, () => -60);
  for (const [k, b] of at) { const z = Math.floor(k / 1048576), y = Math.floor((k - z * 1048576) / 1024), x = k - z * 1048576 - y * 1024; if (y - 100 > -14) cells.push([x - 400, y - 100, z - 400, b]); }
  // her lights fall on the plates round them: how bright each plate is by the nearest of them
  const isLit = (b: B | undefined) => b === B.LitAbalone || b === B.LitShell, near = new Map<number, number>();
  for (const [x, y, z, b] of cells) if (isLit(b)) for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (let l = -3; l <= 3; l++) { const d = Math.abs(i) + Math.abs(j) + Math.abs(l); if (d > 4) continue; const k = key(x + i, y + j, z + l); if (at.has(k)) near.set(k, Math.max(near.get(k) ?? 0, 1 - d / 5)); }
  const P = { shell: [] as number[], lit: [] as number[] }, C: number[] = [], col = new THREE.Color(), cyan = new THREE.Color('#8fe6f4');
  for (const [x, y, z, b] of cells) {
    for (const [dx, dy, dz, q, shade] of SIDES) {
      if (at.has(key(x + dx, y + dy, z + dz))) continue;
      // (what nobody could know who's only seen her lying on it: there's a line of lights down her belly, and a ring under every hall)
      const belly = dy < 0 && ((Math.abs(z) < 2 && ((x + 400) % 9) < 6) || (Math.abs(z) > 14 && [[2, 0], [-2, 0], [0, 2], [0, -2]].some(([i, l]) => !at.has(key(x + i, y, z + l))) && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, l]) => !at.has(key(x + i, y, z + l))))), lit = isLit(b) || belly;
      const to = lit ? P.lit : P.shell;
      for (const i of [0, 1, 2, 0, 2, 3]) { to.push(x + q[i][0], y + q[i][1], z + q[i][2]); if (!lit) { col.set(SHELL[b] ?? '#6f93c4').multiplyScalar(0.3 * shade * (0.9 + ((x * 7 + y * 13 + z * 5) & 7) * 0.026)).lerp(cyan, (near.get(key(x, y, z)) ?? 0) * 0.3 + (dy < 0 ? Math.max(0, 0.2 - Math.abs(z) * 0.03) : 0)); C.push(col.r, col.g, col.b); } }
    }
  }
  const o = new THREE.Group(), sg = new THREE.BufferGeometry(), lg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(P.shell, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  lg.setAttribute('position', new THREE.Float32BufferAttribute(P.lit, 3));
  const shell = new THREE.MeshBasicMaterial({ vertexColors: true }), lit = new THREE.MeshBasicMaterial({ color: '#c8f6ff', fog: false });
  const a = new THREE.Mesh(sg, shell), b = new THREE.Mesh(lg, lit); a.frustumCulled = b.frustumCulled = false; o.add(a, b);
  return { o, glow: (k) => { lit.color.set('#c8f6ff').multiplyScalar(k); }, gone: () => { sg.dispose(); lg.dispose(); shell.dispose(); lit.dispose(); } };
}
