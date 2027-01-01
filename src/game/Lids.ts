import * as THREE from 'three';
import { LID_BY_ID, LID_REGIONS, lidTurn, type Lid } from '../data/lids';
import { lidCap } from '../world/lids';
import { B } from '../world/blocks';
import type { VoxelWorld } from '../world/VoxelWorld';
import type { MapMarker } from '../ui/Hud';

// What a standing stone looks like when it's gone (data/lids.ts): a column of green light you can see from the next valley,
// the capstone hanging over it and turning, and the Corvo's tap standing up out of the floor. The fight itself is an event
// like the others (game/Activities.ts); this is the sight of it. The capstone's own blocks are taken off while it's up and
// put back as it drops, so it's the same stone that comes down.

export interface LidHost {
  scene: THREE.Scene;
  voxels: VoxelWorld;
  now(): number;
  /** Has this player already shut the stone that's open in this turn? */
  shut(lid: Lid, turn: number): boolean;
  shake?(n: number): void;
  dust?(at: THREE.Vector3): void;
}
interface Beam { lid: Lid; root: THREE.Group; mats: THREE.MeshBasicMaterial[] }
interface Cap { lid: Lid; base: THREE.Vector3; mesh: THREE.Group; cells: [number, number, number, number][]; t: number; drop: number }

/** How far off the light shows. */
const SEEN = 620;

export class Lids {
  private beams = new Map<string, Beam>();
  private caps = new Map<string, Cap>();
  private check = 0;
  constructor(private host: LidHost) {}

  /** The top of a stone's floor where it stands: under its capstone, whatever the world has laid there. */
  floor(lid: Lid): number {
    const V = this.host.voxels;
    let y = V.topSolid(lid.x, lid.z);
    // (from the capstone down through the gap to the floor)
    while (y > 1 && V.get(lid.x, y, lid.z) !== B.Air) y--;
    while (y > 1 && V.get(lid.x, y, lid.z) === B.Air) y--;
    return y + 1;
  }

  /** The capstone comes off: its blocks go, and the same stone hangs in the light. */
  lift(lid: Lid): THREE.Vector3 {
    const had = this.caps.get(lid.id);
    if (had) { had.drop = 0; return had.base; }
    const V = this.host.voxels, G = this.floor(lid), base = new THREE.Vector3(lid.x + 0.5, G, lid.z + 0.5);
    const mesh = new THREE.Group(), cells: Cap['cells'] = [], byBlock = new Map<number, [number, number, number][]>();
    for (const [x, y, z, b] of lidCap(lid.id)) {
      if (V.get(lid.x + x, G + y, lid.z + z) !== b) continue;
      cells.push([lid.x + x, G + y, lid.z + z, b]);
      V.set(lid.x + x, G + y, lid.z + z, B.Air);
      const l = byBlock.get(b) ?? []; l.push([x, y - 5, z]); byBlock.set(b, l);
    }
    const m4 = new THREE.Matrix4();
    for (const [b, at] of byBlock) {
      const im = new THREE.InstancedMesh(CUBE, stone(b), at.length);
      at.forEach(([x, y, z], i) => im.setMatrixAt(i, m4.makeTranslation(x, y, z)));
      im.castShadow = true; mesh.add(im);
    }
    mesh.position.set(base.x, G + 5.5, base.z);
    this.host.scene.add(mesh);
    this.caps.set(lid.id, { lid, base, mesh, cells, t: 0, drop: 0 });
    this.host.shake?.(0.5);
    this.host.dust?.(base.clone().setY(G + 1));
    return base;
  }

  /** And back on again: shut for good (it falls, and you feel it), or only because you've walked off. */
  drop(id: string, shut: boolean): void {
    const c = this.caps.get(id);
    if (!c) return;
    if (shut) { if (!c.drop) c.drop = 0.001; } else this.settle(c);
  }
  private settle(c: Cap): void {
    for (const [x, y, z, b] of c.cells) this.host.voxels.set(x, y, z, b);
    this.host.scene.remove(c.mesh);
    c.mesh.traverse((o) => { if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose(); });
    this.caps.delete(c.lid.id);
  }

  update(dt: number, P: THREE.Vector3): void {
    for (const c of [...this.caps.values()]) {
      c.t += dt;
      const up = Math.min(1, c.t / 1.6), G = c.base.y;
      if (c.drop) {
        c.drop += dt * 1.6;
        const k = Math.min(1, c.drop) ** 3;
        c.mesh.position.y = G + 5.5 + (1 - k) * 6;
        c.mesh.rotation.set((1 - k) * 0.12, (1 - k) * 0.3, 0);
        if (c.drop >= 1) { this.settle(c); this.host.shake?.(0.9); for (const [x, z] of [[3, 3], [-3, 3], [3, -3], [-3, -3]] as const) this.host.dust?.(c.base.clone().add(new THREE.Vector3(x, 0.6, z))); }
        continue;
      }
      const e = 1 - (1 - up) ** 3;
      c.mesh.position.y = G + 5.5 + e * 6 + Math.sin(c.t * 0.9) * 0.35;
      c.mesh.rotation.set(Math.sin(c.t * 0.5) * 0.1, c.t * 0.12, Math.cos(c.t * 0.43) * 0.1);
    }
    for (const b of this.beams.values()) {
      const t = this.host.now(), d = Math.hypot(P.x - b.lid.x, P.z - b.lid.z);
      b.mats[0].opacity = 0.16 + Math.sin(t * 1.7) * 0.03;
      b.mats[1].opacity = (0.34 + Math.sin(t * 2.9) * 0.06) * Math.min(1, 0.4 + d / 60);
      b.root.rotation.y = t * 0.15;
    }
    if ((this.check -= dt) > 0) return;
    this.check = 1;
    const now = this.host.now(), want = new Set<string>();
    for (const r of LID_REGIONS) {
      const { lid, turn, left } = lidTurn(r, now);
      if (left > 0 && !this.host.shut(lid, turn) && Math.hypot(P.x - lid.x, P.z - lid.z) < SEEN) want.add(lid.id);
    }
    for (const id of this.caps.keys()) if (!this.caps.get(id)!.drop) want.add(id);
    for (const [id, b] of [...this.beams]) if (!want.has(id)) { this.host.scene.remove(b.root); for (const m of b.mats) m.dispose(); this.beams.delete(id); }
    for (const id of want) if (!this.beams.has(id)) {
      const lid = LID_BY_ID[id], root = new THREE.Group(), mats: THREE.MeshBasicMaterial[] = [];
      for (const [geo, color, o] of [[WIDE, '#7aff5a', 0.16], [THIN, '#d8ffb0', 0.34]] as const) {
        const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
        const mesh = new THREE.Mesh(geo, m); mesh.renderOrder = 4; root.add(mesh); mats.push(m);
      }
      root.position.set(lid.x + 0.5, (this.host.voxels.isLoaded(lid.x, lid.z) ? this.floor(lid) : 20) - 2, lid.z + 0.5);
      this.host.scene.add(root);
      root.userData.figure = true; // (so a cinematic puts it out with everybody else)
      this.beams.set(id, { lid, root, mats });
    }
  }

  /** The map: the stones that are open now, and how long till each region's next. */
  markers(): MapMarker[] {
    const now = this.host.now(), out: MapMarker[] = [];
    for (const r of LID_REGIONS) {
      const { lid, turn, left, next, after } = lidTurn(r, now);
      if (left > 0 && !this.host.shut(lid, turn)) out.push({ x: lid.x, z: lid.z, kind: 'event', label: `${lid.name}: the lid is off (${clock(left)} left)` });
      else out.push({ x: after.x, z: after.z, kind: 'bossSoon', label: `${after.name} in ${clock(next)}` });
    }
    return out;
  }
}
const clock = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;

const CUBE = new THREE.BoxGeometry(1, 1, 1);
const WIDE = new THREE.CylinderGeometry(3.4, 2.4, 150, 14, 1, true).translate(0, 75, 0);
const THIN = new THREE.CylinderGeometry(1.1, 1.6, 150, 10, 1, true).translate(0, 75, 0);
const STONE: Record<number, string> = {
  [B.Stone]: '#8a8c8e', [B.MossyStone]: '#6e7c5e', [B.MossyCobble]: '#6a7a54', [B.DeepStone]: '#54565c', [B.Limestone]: '#d2c8b0', [B.BandedLime]: '#c8ac7c', [B.Sandstone]: '#c8ac80',
  [B.Basalt]: '#48464c', [B.Blackstone]: '#2e2c34', [B.Tar]: '#1e1a18', [B.Ash]: '#8a8480', [B.Whitestone]: '#e8e4da', [B.Grass]: '#6a9a3e',
};
const stones = new Map<number, THREE.MeshLambertMaterial>();
function stone(b: number): THREE.MeshLambertMaterial {
  let m = stones.get(b);
  if (!m) { m = new THREE.MeshLambertMaterial({ color: STONE[b] ?? '#8a8a88' }); stones.set(b, m); }
  return m;
}

/** The Corvo's tap: an iron pipe down through the floor with a wheel on it, that comes up as you haul; and the ring to stand in. */
export function tapParts(): { root: THREE.Group; cloth: THREE.Mesh; ring: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> } {
  const root = new THREE.Group(), iron = new THREE.MeshLambertMaterial({ color: '#3a3a42' }), brass = new THREE.MeshLambertMaterial({ color: '#b8902a' });
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.7, 4.0, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#b8ff90', transparent: true, opacity: 0.55, depthWrite: false }));
  ring.position.y = 0.06; root.add(ring);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 4.4, 10).translate(0, -1.2, 0), iron);
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, y: number) => { const x = new THREE.Mesh(geo, m); x.position.y = y; pipe.add(x); };
  add(new THREE.CylinderGeometry(0.34, 0.34, 0.18, 10), brass, 0.9); add(new THREE.CylinderGeometry(0.3, 0.3, 0.14, 10), brass, 0.1);
  add(new THREE.TorusGeometry(0.62, 0.07, 6, 18).rotateX(Math.PI / 2), brass, 1.05); add(new THREE.BoxGeometry(1.2, 0.07, 0.09), iron, 1.05); add(new THREE.BoxGeometry(0.09, 0.07, 1.2), iron, 1.05);
  pipe.castShadow = true; root.add(pipe);
  return { root, cloth: pipe, ring };
}
