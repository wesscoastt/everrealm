import * as THREE from 'three';
import { STORY_SETS, type StorySet } from '../data/storyProps';
import { Batcher, furniture, mat4, type PropMaterials } from '../world/props';
import { landAt } from '../world/land';
import type { GameApi } from './api';

// Draws what the stories have changed (data/storyProps.ts): each set merged into a mesh or two, built when you come near
// and its condition holds, and taken down when either stops.

const NEAR = 70, FAR = 85;

export class StoryProps {
  private built = new Map<string, THREE.Group>();
  private wait = 0;
  /** The sets up now that have something in them you can't walk through. */
  private solid: StorySet[] = [];

  constructor(private scene: THREE.Scene, private M: () => PropMaterials, private api: GameApi, private loaded: (x: number, z: number) => boolean) {}

  /** Is a body here inside one of them? */
  blocks(x: number, y: number, z: number, half: number, height: number): boolean {
    return this.solid.some((s) => s.solids!.some(([sx, sz, w, d, h]) => Math.abs(x - sx) < w / 2 + half && Math.abs(z - sz) < d / 2 + half && y < (s.floor ?? 0) + h && y + height > (s.floor ?? 0)));
  }

  update(dt: number, p: THREE.Vector3): void {
    if ((this.wait -= dt) > 0) return;
    this.wait = 0.5;
    const land = landAt(p.x, p.z);
    for (const s of STORY_SETS) {
      const have = this.built.get(s.id), d = Math.hypot(s.x - p.x, s.z - p.z);
      const want = (!s.land || s.land === land) && d < (have ? FAR : NEAR) && s.when(this.api) && this.loaded(s.x, s.z);
      if (want === !!have) continue;
      if (have) { this.scene.remove(have); have.traverse((o) => (o as THREE.Mesh).geometry?.dispose()); this.built.delete(s.id); this.solid = this.solid.filter((q) => q !== s); continue; }
      const b = new Batcher();
      for (const q of s.props) { const g = furniture(this.M(), q.item, q.tint ?? 0); if (g) b.addGroup(g, mat4(q.x, q.y, q.z, q.ry ?? 0)); }
      const g = b.build(true);
      this.scene.add(g); this.built.set(s.id, g);
      if (s.solids) this.solid.push(s);
    }
  }
}
