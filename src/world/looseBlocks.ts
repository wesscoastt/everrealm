import * as THREE from 'three';
import { B } from './blocks';
import { meshGrid } from './GammerIsle';
import type { VoxelWorld } from './VoxelWorld';

// A piece of the world that can be moved about (data/cinematics): the blocks are taken up out of it and made into one thing, by the
// world's own mesher, so it's the same to look at; and they're put back when it's done with.

/** Takes these up. `o` stands where they stood; `add` is anything more that's to go with them (what was under it, and couldn't be seen). */
export function liftOut(V: VoxelWorld, cells: [number, number, number][], mat: THREE.Material, add: [number, number, number, B][] = []): { o: THREE.Group; gone: () => void } {
  const was: [number, number, number, number][] = cells.map(([x, y, z]) => [x, y, z, V.get(x, y, z)]), all = [...was.filter((c) => c[3] !== B.Air), ...add];
  const o = new THREE.Group(); if (!all.length) return { o, gone: () => undefined };
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const c of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], c[i] as number); hi[i] = Math.max(hi[i], c[i] as number); }
  // (row 0's left empty: under it the mesher reads solid rock, and the bottom of this is to be seen)
  const sx = hi[0] - lo[0] + 1, sy = hi[1] - lo[1] + 3, sz = hi[2] - lo[2] + 1, data = new Uint8Array(sx * sy * sz);
  for (const [x, y, z, b] of all) data[(x - lo[0]) + sx * ((z - lo[2]) + sz * (y - lo[1] + 1))] = b;
  const m = meshGrid(data, sx, sy, sz, mat); m.position.set(lo[0], lo[1] - 1, lo[2]); o.add(m);
  for (const [x, y, z, b] of was) if (b !== B.Air) V.set(x, y, z, B.Air);
  return { o, gone: () => { for (const [x, y, z, b] of was) if (b !== B.Air) V.set(x, y, z, b); m.traverse((q) => { if ((q as THREE.Mesh).isMesh) (q as THREE.Mesh).geometry.dispose(); }); } };
}
