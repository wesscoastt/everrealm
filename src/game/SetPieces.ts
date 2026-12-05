import * as THREE from 'three';
import * as P from '../world/props';
import { CreatureModel, mountModel } from '../entities/creatures';
import type { GameApi } from './api';
import type { SetPiece } from '../data/content/types';
import type { VoxelWorld } from '../world/VoxelWorld';

// Story set pieces (data/content: RegionContent.pieces): things that stand in the world only while a
// chapter needs them. A Harrowgate wagon stopped on the verge with its barrels, a camp's fire and
// bedrolls the night after the sitting. Each is built when it should be there and you're near enough to
// see it, and taken away again when its chapter has moved on.

const NEAR = 170;

export class SetPieces {
  private live = new Map<string, { o: THREE.Object3D; fire?: THREE.Mesh; goose?: CreatureModel }>();
  private t = 0;
  private clock = 0;

  constructor(private scene: THREE.Scene, private voxels: VoxelWorld, private M: P.PropMaterials, private pieces: SetPiece[]) {}

  update(dt: number, g: GameApi, at: THREE.Vector3): void {
    this.clock += dt;
    for (const l of this.live.values()) {
      if (l.fire) l.fire.rotation.y += dt * 0.6;
      // a loose goose grazes and turns about where she stands
      if (l.goose) { l.goose.update(dt, 0.4); l.o.rotation.y += Math.sin(this.clock * 0.7 + l.o.position.x) * dt * 0.5; }
    }
    this.t -= dt;
    if (this.t > 0) return;
    this.t = 0.5;
    for (const p of this.pieces) {
      const want = Math.hypot(p.x - at.x, p.z - at.z) < NEAR && this.voxels.isLoaded(p.x, p.z) && p.when(g);
      const have = this.live.get(p.id);
      if (want && !have) {
        const built = this.build(p);
        const y = p.y ?? this.voxels.groundBelow(p.x, at.y + 40, p.z);
        built.o.position.set(p.x, y, p.z);
        built.o.rotation.y = p.ry ?? 0;
        this.scene.add(built.o);
        this.live.set(p.id, built);
      } else if (!want && have) {
        this.scene.remove(have.o);
        this.live.delete(p.id);
      }
    }
  }

  private build(p: SetPiece): { o: THREE.Object3D; fire?: THREE.Mesh; goose?: CreatureModel } {
    const M = this.M;
    switch (p.kind) {
      case 'wagon': {
        // A company wagon under a tilt, its horse still in the shafts
        const m = mountModel({ coat: '#5a3a24', mane: '#1e1610', cloth: p.tint ?? '#7a2a24', seats: 3, wagon: { kind: 'covered', bed: 20, paint: p.tint ?? '#7a2a24', canvas: '#d8c8a8' } } as Parameters<typeof mountModel>[0]);
        return { o: m.root };
      }
      case 'barrels': {
        // Barrels set down off a tailboard, one on its side
        const g = new THREE.Group();
        [[0, 0, 0], [0.75, 0, 0.2], [-0.2, 0, 0.8]].forEach(([x, , z], i) => { const b = P.barrel(M); b.position.set(x, 0, z); b.rotation.y = i * 0.7; g.add(b); });
        const lying = P.barrel(M); lying.rotation.z = Math.PI / 2; lying.position.set(0.9, 0.38, 1.0); g.add(lying);
        return { o: g };
      }
      case 'campfire': {
        const g = P.firepit(M);
        const flame = new THREE.Mesh(P.campFlame(), M.fire);
        g.add(flame);
        const light = new THREE.PointLight('#ff9a40', 1.4, 10, 1.6); light.position.y = 0.9; g.add(light);
        return { o: g, fire: flame };
      }
      case 'bedroll': {
        // A blanket rolled out on a groundsheet, the pack at its head for a pillow
        const g = new THREE.Group();
        g.add(new THREE.Mesh(P.box(0.9, 0.05, 2.0), P.flat('#4a4436')).translateY(0.03));
        g.add(new THREE.Mesh(P.box(0.8, 0.12, 1.5), P.flat(p.tint ?? '#7a3a2e')).translateY(0.1).translateZ(0.2));
        g.add(new THREE.Mesh(P.box(0.6, 0.3, 0.35), P.flat('#6a5a3e')).translateY(0.18).translateZ(-0.8));
        return { o: g };
      }
      case 'goose': {
        // a goose loose from the fair flock, white with an orange bill, as the Goose Fair's own (game/Seasons.ts)
        const c = new CreatureModel('duck', { a: p.tint ?? '#f2f0ea', b: '#e89030' });
        c.root.scale.setScalar(1.25);
        const g = new THREE.Group(); g.add(c.root);
        return { o: g, goose: c };
      }
      case 'glass': {
        // A tall glass in a carved frame on two posts, tilted back a touch; in front, a stool to sit on; beside it a
        // little table with combs, a pot of rouge and a jar of pins. Its front looks along +z.
        const g = new THREE.Group(), wood = P.flat(p.tint ?? '#5a3420'), gilt = P.flat('#c8a050');
        const glass = new THREE.MeshStandardMaterial({ color: '#cfdde4', metalness: 0.85, roughness: 0.08, emissive: '#2a3a44', emissiveIntensity: 0.35 });
        for (const x of [-0.55, 0.55]) {
          g.add(new THREE.Mesh(P.box(0.1, 1.9, 0.1), wood).translateX(x).translateY(0.95));
          g.add(new THREE.Mesh(P.box(0.12, 0.08, 0.6), wood).translateX(x).translateY(0.04));
          g.add(new THREE.Mesh(P.box(0.13, 0.13, 0.13), gilt).translateX(x).translateY(1.95));
        }
        const frame = new THREE.Group();
        frame.position.set(0, 1.15, 0); frame.rotation.x = -0.08;
        frame.add(new THREE.Mesh(P.box(0.92, 1.5, 0.06), wood));
        frame.add(new THREE.Mesh(P.box(0.78, 1.36, 0.02), glass).translateZ(0.035));
        frame.add(new THREE.Mesh(P.box(0.98, 0.07, 0.08), gilt).translateY(0.78));
        frame.add(new THREE.Mesh(P.box(0.98, 0.07, 0.08), gilt).translateY(-0.78));
        frame.add(new THREE.Mesh(P.box(0.3, 0.14, 0.08), gilt).translateY(0.86));
        g.add(frame);
        g.add(new THREE.Mesh(P.box(1.12, 0.06, 0.06), wood).translateY(0.42));
        const stool = new THREE.Group(); stool.position.set(0, 0, 1.0);
        stool.add(new THREE.Mesh(P.cyl(0.22, 0.22, 0.06, 10), P.flat('#7a2a24')).translateY(0.47));
        for (const [x, z] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) stool.add(new THREE.Mesh(P.box(0.05, 0.45, 0.05), wood).translateX(x).translateZ(z).translateY(0.22));
        g.add(stool);
        const table = new THREE.Group(); table.position.set(0.95, 0, 0.35);
        table.add(new THREE.Mesh(P.box(0.5, 0.05, 0.4), wood).translateY(0.72));
        for (const [x, z] of [[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]]) table.add(new THREE.Mesh(P.box(0.05, 0.7, 0.05), wood).translateX(x).translateZ(z).translateY(0.35));
        table.add(new THREE.Mesh(P.cyl(0.05, 0.05, 0.08, 8), P.flat('#a83a3a')).translateX(-0.12).translateY(0.79));
        table.add(new THREE.Mesh(P.cyl(0.04, 0.05, 0.12, 8), P.flat('#c8d8e0')).translateX(0.1).translateY(0.81).translateZ(-0.06));
        table.add(new THREE.Mesh(P.box(0.16, 0.02, 0.05), P.flat('#e8dcc0')).translateX(0.05).translateY(0.76).translateZ(0.1));
        g.add(table);
        return { o: g };
      }
      case 'tent':
        return { o: P.tent(M, p.tint ?? '#c8b890') };
      case 'rope': {
        // A rope hanging straight down from an edge, a knot at the top and a loose coil at the foot
        const g = new THREE.Group(), len = p.len ?? 6, hemp = P.flat('#b8a070');
        g.add(new THREE.Mesh(P.cyl(0.05, 0.05, len, 6), hemp).translateY(-len / 2));
        g.add(new THREE.Mesh(P.box(0.22, 0.22, 0.22), hemp));
        for (let i = 0; i < 3; i++) g.add(new THREE.Mesh(P.cyl(0.3 - i * 0.06, 0.3 - i * 0.06, 0.06, 10), hemp).translateY(-len + 0.04 + i * 0.06));
        return { o: g };
      }
    }
  }

  dispose(): void { for (const l of this.live.values()) this.scene.remove(l.o); this.live.clear(); }
}
