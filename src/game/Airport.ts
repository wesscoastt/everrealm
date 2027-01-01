import * as THREE from 'three';
import { AIRPORT, FLYERS } from '../data/content/airport';
import { mountModel, type CreatureModel } from '../entities/creatures';
import type { VoxelWorld } from '../world/VoxelWorld';

// Verandah Airport's fleet, while you're near: three birds on the field that won't carry a soul this side of Serra. They potter, sit, and
// crop at things. Every so often one of them gets a run up the field, gets as far as hopping, and thinks better of it.

interface Flyer { model: CreatureModel; home: THREE.Vector3; to: THREE.Vector3; mode: 'stand' | 'walk' | 'run'; wait: number; gone: number }
const LINE = AIRPORT.strip;

export class Airport {
  private shown: Flyer[] | null = null;
  private next = 14;
  constructor(private scene: THREE.Scene, private voxels: VoxelWorld) {}

  update(dt: number, P: THREE.Vector3): void {
    const d = Math.hypot(P.x - LINE.x, P.z - LINE.z);
    if (!this.shown) { if (d < 95 && this.voxels.isLoaded(LINE.x, LINE.z)) this.show(); return; }
    if (d > 135) { for (const f of this.shown) f.model.root.removeFromParent(); this.shown = null; return; }
    if ((this.next -= dt) <= 0) {
      this.next = 26 + Math.random() * 22;
      const f = this.shown[Math.floor(Math.random() * this.shown.length)], end = Math.sign(LINE.x - f.model.root.position.x) || 1;
      if (f.mode === 'stand') { f.mode = 'run'; f.gone = 0; f.to.set(LINE.x + end * (LINE.len / 2 - 2), 0, LINE.z + (Math.random() - 0.5) * 3); f.model.setAnim('run'); }
    }
    for (const f of this.shown) {
      const at = f.model.root.position;
      if (f.mode === 'stand') {
        if ((f.wait -= dt) <= 0) {
          f.wait = 5 + Math.random() * 9;
          const k = Math.random();
          if (k < 0.45) { f.mode = 'walk'; f.to.set(f.home.x + (Math.random() - 0.5) * 5, 0, f.home.z + (Math.random() - 0.5) * 5); f.model.setAnim('walk'); } else f.model.setAnim(k < 0.75 ? 'graze' : 'idle');
        }
        f.model.update(dt, 0); continue;
      }
      const dx = f.to.x - at.x, dz = f.to.z - at.z, left = Math.hypot(dx, dz), speed = f.mode === 'run' ? 7.5 : 1.3;
      f.gone += dt;
      const yaw = Math.atan2(dx, dz), turn = Math.atan2(Math.sin(yaw - f.model.root.rotation.y), Math.cos(yaw - f.model.root.rotation.y));
      f.model.root.rotation.y += turn * Math.min(1, dt * 4);
      const go = Math.min(left, speed * dt * Math.max(0, Math.cos(turn)));
      if (left > 0.01) { at.x += (dx / left) * go; at.z += (dz / left) * go; }
      // (a run-up's worth of hops, each one meant)
      const hop = f.mode === 'run' && f.gone > 1 && left > 2 ? Math.abs(Math.sin((f.gone - 1) * 3.1)) * Math.min(0.8, (f.gone - 1) * 0.35) : 0;
      at.y = this.ground(at.x, at.z) + hop;
      f.model.update(dt, speed);
      if (left < 0.4 || f.gone > 16) { f.mode = 'stand'; f.wait = 2 + Math.random() * 4; f.gone = 0; f.model.setAnim('idle'); }
    }
  }
  private ground(x: number, z: number): number { return this.voxels.groundBelow(x, AIRPORT.y + 4, z); }
  private show(): void {
    this.shown = AIRPORT.birds.map(([x, z], i) => {
      const m = FLYERS[i % FLYERS.length], model = mountModel({ coat: m.coat, mane: m.mane, cloth: m.cloth, breed: m.breed }), home = new THREE.Vector3(x, this.ground(x, z), z);
      model.root.position.copy(home); model.root.rotation.y = i * 2.1; model.setAnim('idle'); this.scene.add(model.root);
      return { model, home, to: home.clone(), mode: 'stand' as const, wait: 1 + i * 2.5, gone: 0 } as Flyer;
    });
  }
}
