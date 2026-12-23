import * as THREE from 'three';
import { B } from '../world/blocks';
import type { VoxelWorld } from '../world/VoxelWorld';
import { climateAt, type Climate } from '../world/waters';
import { fbm2, hash2 } from '../world/noise';
import { BED, seaMaterial, seaMesh } from '../world/seaModels';

// What grows and lies on the bed (owner 2026-12-23: "improve under water visuals and life"): reefs in the warm seas,
// weeded boulders, dulse and beadlets round the Counties, soft corals and plumose anemones in the cold north, pondweed
// and pebbles in the rivers and lakes. Where each stands comes from its own square of the map, so everyone sees the
// same reef in the same place; it's only put up near you, and taken down as you go.

export { climateAt, type Climate };
export const SEA_TOP = 15; // the water's top block
/** How deep the water is here (0 on land, or where it isn't loaded). */
export function depthAt(V: VoxelWorld, x: number, z: number): number {
  const X = Math.floor(x), Z = Math.floor(z);
  if (!V.isLoaded(X, Z) || V.get(X, SEA_TOP, Z) !== B.Water) return 0;
  let d = 1; while (d < 24 && V.get(X, SEA_TOP - d, Z) === B.Water) d++;
  return d;
}

/** kind, how likely against the rest, the least water over it, its size, its colours. reef: only where the bed is thick with life. */
interface Grows { kind: string; w: number; deep: number; size: [number, number]; tint?: string[]; reef?: boolean }
const CORALS = ['#f2789a', '#f29a4a', '#b478e0', '#f4d25a', '#5ac8b8', '#e8586a', '#f4ece0'];
const GROWS: Record<Climate, Grows[]> = {
  warm: [
    { kind: 'branch', w: 5, deep: 2, size: [0.7, 1.5], tint: CORALS, reef: true }, { kind: 'brain', w: 3, deep: 2, size: [0.6, 1.5], tint: ['#c8c058', '#8ab05a', '#d89a5a', '#b88ac0'], reef: true },
    { kind: 'table', w: 3, deep: 3, size: [0.9, 1.7], tint: ['#c89a6a', '#7aa8c8', '#d0b45a', '#c07a9a'], reef: true }, { kind: 'fan', w: 3, deep: 3, size: [0.7, 1.3], tint: ['#a04ad0', '#e85a8a', '#f0a030', '#d83a4a'], reef: true },
    { kind: 'tubes', w: 2, deep: 3, size: [0.7, 1.3], tint: ['#f4d23a', '#8a6ae0', '#f08a4a', '#5ab0e0'], reef: true }, { kind: 'anemone', w: 2.4, deep: 2, size: [0.9, 1.6], tint: ['#e8b8f0', '#b8f0c0', '#f4d8a8'], reef: true },
    { kind: 'clam', w: 0.7, deep: 3, size: [0.8, 1.5], reef: true }, { kind: 'star', w: 1, deep: 1, size: [0.8, 1.3], tint: ['#e84a2a', '#2a6ae0', '#f0a030'] }, { kind: 'urchin', w: 0.8, deep: 2, size: [0.9, 1.4] },
    { kind: 'shell', w: 0.7, deep: 1, size: [0.8, 1.6] }, { kind: 'boulder', w: 0.8, deep: 2, size: [0.7, 1.4], tint: ['#e8d8c0', '#d8c8b8'] }, { kind: 'amphora', w: 0.06, deep: 4, size: [1, 1.3] },
  ],
  temperate: [
    { kind: 'boulder', w: 4, deep: 2, size: [0.6, 1.6], tint: ['#ffffff', '#d8d8e0', '#e8dcc8'] }, { kind: 'dulse', w: 5, deep: 1, size: [0.8, 1.5], tint: ['#a83a4a', '#8a2c42', '#b85a3a', '#6e7a34'] },
    { kind: 'anemone', w: 1.6, deep: 1, size: [0.5, 0.9], tint: ['#d83a3a', '#e8783a', '#4a9a5a'], reef: true }, { kind: 'softcoral', w: 1.2, deep: 4, size: [0.7, 1.2], tint: ['#f4e2c8', '#f0a868'], reef: true },
    { kind: 'fan', w: 1, deep: 6, size: [0.6, 1.0], tint: ['#f08aa0', '#f4e0d8'], reef: true }, { kind: 'star', w: 1.4, deep: 1, size: [0.8, 1.4], tint: ['#e8782a', '#c85a3a', '#8a5a9a'] },
    { kind: 'urchin', w: 0.9, deep: 2, size: [0.9, 1.4] }, { kind: 'scallop', w: 1.1, deep: 2, size: [0.8, 1.3] }, { kind: 'shell', w: 0.8, deep: 1, size: [0.7, 1.1] }, { kind: 'anchor', w: 0.05, deep: 5, size: [1.2, 1.7] }, { kind: 'amphora', w: 0.03, deep: 5, size: [1, 1.2] },
  ],
  cold: [
    { kind: 'boulder', w: 4, deep: 2, size: [0.7, 1.9], tint: ['#c8d0dc', '#b4bcc8'] }, { kind: 'plumose', w: 2.6, deep: 3, size: [0.8, 1.7], tint: ['#fbf6ec', '#f0b088', '#e8e0c8'], reef: true },
    { kind: 'softcoral', w: 2.2, deep: 3, size: [0.8, 1.5], tint: ['#f4f0e8', '#f0c090', '#e87a8a'], reef: true }, { kind: 'dulse', w: 2.6, deep: 1, size: [0.8, 1.4], tint: ['#7a2c3a', '#5a4a2a'] },
    { kind: 'star', w: 1.6, deep: 2, size: [1, 1.9], tint: ['#e8402a', '#e89a4a', '#c84a6a'] }, { kind: 'urchin', w: 1.4, deep: 2, size: [1, 1.6] }, { kind: 'scallop', w: 0.6, deep: 3, size: [0.8, 1.2] }, { kind: 'anchor', w: 0.06, deep: 5, size: [1.3, 1.9] },
  ],
  fresh: [
    { kind: 'pondweed', w: 5, deep: 2, size: [0.7, 1.5], tint: ['#ffffff', '#e0f0c0', '#c8d8b0'] }, { kind: 'pebbles', w: 4, deep: 1, size: [0.7, 1.5], tint: ['#ffffff', '#e8dcc8', '#c8d0d0'] },
    { kind: 'boulder', w: 0.9, deep: 2, size: [0.5, 0.9], tint: ['#c8d0b0'] }, { kind: 'sunklog', w: 0.4, deep: 2, size: [0.8, 1.3] }, { kind: 'scallop', w: 0.3, deep: 1, size: [0.45, 0.6], tint: ['#8a8060'] },
  ],
};
const NATURAL = new Set<number>([B.Sand, B.Gravel, B.Stone, B.Dirt, B.Clay, B.RedSand]);
const CELL = 2.2, REACH = 34, ROOM = 170;

export class SeaBed {
  private readonly group = new THREE.Group();
  private readonly meshes = new Map<string, THREE.InstancedMesh>();
  private readonly mat: THREE.MeshLambertMaterial;
  private at = new THREE.Vector2(1e9, 1e9);
  private wait = 0;
  /** Where the anemones stand (a clownfish lives in each), and what lets go a bubble now and then. */
  readonly anemones: THREE.Vector3[] = [];
  readonly breathers: THREE.Vector3[] = [];
  /** How many things stand on the bed round you. */
  count = 0;

  private readonly time = { value: 0 };
  constructor(scene: THREE.Scene, private readonly V: VoxelWorld) {
    this.mat = seaMaterial('sway', this.time);
    scene.add(this.group);
  }
  private mesh(kind: string): THREE.InstancedMesh {
    let m = this.meshes.get(kind);
    if (!m) { m = seaMesh(BED[kind](), this.mat, ROOM); this.meshes.set(kind, m); this.group.add(m); }
    return m;
  }

  update(dt: number, p: THREE.Vector3): void {
    this.wait -= dt; this.time.value += dt;
    const moved = Math.hypot(p.x - this.at.x, p.z - this.at.y);
    if (moved < 7 && this.wait > 0) return;
    this.at.set(p.x, p.z); this.wait = 3; // (again soon anyway: more of the sea may have loaded)
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), C = new THREE.Color(), used = new Map<string, number>();
    this.anemones.length = this.breathers.length = 0; this.count = 0;
    const c0x = Math.floor((p.x - REACH) / CELL), c1x = Math.floor((p.x + REACH) / CELL), c0z = Math.floor((p.z - REACH) / CELL), c1z = Math.floor((p.z + REACH) / CELL);
    for (let cz = c0z; cz <= c1z; cz++) for (let cx = c0x; cx <= c1x; cx++) {
      const r = hash2(cx, cz, 2201), x = (cx + 0.15 + hash2(cx, cz, 2202) * 0.7) * CELL, z = (cz + 0.15 + hash2(cx, cz, 2203) * 0.7) * CELL;
      if (Math.hypot(x - p.x, z - p.z) > REACH) continue;
      // (the reefs lie in banks, with open sand between them)
      const bank = fbm2(x / 26, z / 26, 2, 2204), rich = Math.min(1, Math.max(0, (bank - 0.44) * 6));
      if (r > 0.12 + rich * 0.8) continue;
      const d = depthAt(this.V, x, z);
      if (d < 1 || d >= 24) continue;
      const floor = SEA_TOP - d;
      if (!NATURAL.has(this.V.get(Math.floor(x), floor, Math.floor(z)))) continue;
      const cl = climateAt(x, z), list = GROWS[cl].filter((g) => g.deep <= d && (!g.reef || rich > 0.25));
      let total = 0; for (const g of list) total += g.w;
      let pick = hash2(cx, cz, 2205) * total, g = list[0];
      for (const q of list) { g = q; if ((pick -= q.w) <= 0) break; }
      if (!g) continue;
      const m = this.mesh(g.kind), n = used.get(g.kind) ?? 0;
      if (n >= ROOM) continue;
      // Never up through the surface
      const size = Math.min(g.size[0] + hash2(cx, cz, 2206) ** 1.6 * (g.size[1] - g.size[0]), d * 0.7), y = floor + 1;
      Q.setFromAxisAngle(up, hash2(cx, cz, 2207) * 6.283);
      m.setMatrixAt(n, M.compose(P.set(x, y, z), Q, S.set(size, size * (0.88 + hash2(cx, cz, 2208) * 0.28), size)));
      const tint = g.tint; C.set(tint ? tint[Math.floor(hash2(cx, cz, 2209) * tint.length)] : '#ffffff');
      m.setColorAt(n, C);
      used.set(g.kind, n + 1); this.count++;
      if (g.kind === 'anemone' && cl === 'warm') this.anemones.push(new THREE.Vector3(x, y + size * 0.42, z));
      if ((g.kind === 'clam' || g.kind === 'boulder' || g.kind === 'pondweed' || g.kind === 'amphora') && hash2(cx, cz, 2210) < 0.35) this.breathers.push(new THREE.Vector3(x, y + size * 0.4, z));
    }
    for (const [k, m] of this.meshes) {
      m.count = used.get(k) ?? 0; m.visible = m.count > 0;
      m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }
}
