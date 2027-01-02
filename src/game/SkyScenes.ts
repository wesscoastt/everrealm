import * as THREE from 'three';
import { holds, type ReasonCtx } from '../data/reasons';
import { SKY_SCENES, type SkyScene } from '../data/skyScenes';
import { skySet } from '../world/skySets';
import { FROST_GLOW, FROST_LIT } from '../world/frostProps';
import type { VoxelWorld } from '../world/VoxelWorld';

// Puts out what some weather brings out (data/skyScenes.ts) as you come near, and clears it away when the weather's over and nobody's looking.

const NEAR = 90, FAR = 110, READ = 2.6;
export interface SkyHost {
  scene: THREE.Scene; voxels: VoxelWorld;
  player(): THREE.Vector3; region(x: number, z: number): ReasonCtx['region']; hour(): number; now(): number; flag(k: string): unknown; setFlag(k: string, v: unknown): void; mine(): string;
  show(title: string, body: string): void; found(s: SkyScene, n: number): void; system(t: string): void; sees(p: THREE.Vector3): boolean;
}
export class SkyScenes {
  private up = new Map<string, THREE.Group>();
  private t = 0;
  constructor(readonly h: SkyHost) {}
  seen(id: string): number { return Number(this.h.flag('sky:' + id) ?? 0) || 0; }
  on(s: SkyScene): boolean { const c = this.h; return holds(s.when, s.id, { region: s.region, hour: c.hour(), now: c.now(), flag: (k) => c.flag(k) }); }

  update(dt: number): void {
    if ((this.t -= dt) > 0) return; this.t = 1;
    const p = this.h.player();
    for (const s of SKY_SCENES) {
      const have = this.up.get(s.id), d = Math.hypot(s.x + 0.5 - p.x, s.z + 0.5 - p.z);
      if (have) {
        // (it goes when you've gone, or when the weather's done and you aren't looking at it)
        if (d > FAR || (!this.on(s) && (d > 45 || !this.h.sees(have.position)))) { this.h.scene.remove(have); have.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material === FROST_LIT || m.material === FROST_GLOW)) m.geometry.dispose(); }); this.up.delete(s.id); }
        continue;
      }
      if (d > NEAR || !this.h.voxels.isLoaded(s.x, s.z) || !this.on(s)) continue;
      const y = this.h.voxels.groundBelow(s.x + 0.5, 200, s.z + 0.5, true), g = skySet(s.id, this.seen(s.id) > 0, this.h.mine());
      g.position.set(s.x + 0.5, y, s.z + 0.5); g.rotation.y = s.ry ?? 0; this.h.scene.add(g); this.up.set(s.id, g);
    }
  }
  candidates(p: THREE.Vector3): { label: string; pos: THREE.Vector3; d: number; act: () => void }[] {
    const out: { label: string; pos: THREE.Vector3; d: number; act: () => void }[] = [];
    for (const [id, g] of this.up) {
      const s = SKY_SCENES.find((q) => q.id === id)!, d = Math.hypot(g.position.x - p.x, g.position.z - p.z);
      if (d < READ && Math.abs(g.position.y - p.y) < 2) out.push({ label: s.label, pos: g.position.clone().setY(g.position.y + 1.3), d, act: () => this.read(s) });
    }
    return out;
  }
  private read(s: SkyScene): void {
    // (what's out now is what you read: it changes for next time, not under your hand)
    const day = Math.floor(this.h.now() / 1440), n = this.seen(s.id), last = Number(this.h.flag('skyDay:' + s.id) ?? -1), again = n > 1 || (n === 1 && last !== day);
    this.h.show(s.name, s.read[again ? 1 : 0]);
    if (n === 0 || (n === 1 && again)) { this.h.setFlag('sky:' + s.id, n + 1); this.h.setFlag('skyDay:' + s.id, day); this.h.found(s, n + 1); }
  }
}
