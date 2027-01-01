import * as THREE from 'three';
import type { VoxelWorld } from '../world/VoxelWorld';

// The camera in a staged scene (game/Scenes.ts; a scene asks for it with `shots`). It cuts to whoever's speaking, over the
// shoulder of whoever they're speaking to, and creeps in while they say it; 'wide' takes in everybody. It picks the side
// with a clear view, so a hedge never has the best line. It's yours back the moment you walk off or something hits you:
// nobody's ever held in a scene.

export type Shot = 'over' | 'close' | 'wide' | 'low';
const DIST: Record<Shot, number> = { over: 3.4, close: 1.9, wide: 8.5, low: 3.6 };

export class SceneCam {
  private at = new THREE.Vector3();
  private to = new THREE.Vector3();
  private look = new THREE.Vector3();
  private t = 0;
  private side = 1;
  private start = new THREE.Vector3();
  private hp = 0;
  /** Showing a shot now. */
  on = false;
  /** You've taken the camera back: no more shots till the next scene. */
  let = false;

  constructor(private voxels: () => VoxelWorld) {}

  begin(you: THREE.Vector3, hp: number): void { this.on = false; this.let = false; this.start.copy(you); this.hp = hp; this.side = Math.random() < 0.5 ? 1 : -1; }
  end(): void { this.on = false; }

  /** A new line: where the speaker stands, and who (or what) they're facing. `h` is how high their eyes are. */
  cut(who: THREE.Vector3, other: THREE.Vector3, shot: Shot, h = 1.62): void {
    if (this.let) return;
    const dx = other.x - who.x, dz = other.z - who.z, far = Math.hypot(dx, dz), base = far > 0.4 ? Math.atan2(dx, dz) : 0;
    const mid = shot === 'wide' ? 0.5 : 0, lx = who.x + dx * mid, lz = who.z + dz * mid, ly = who.y + (shot === 'wide' ? 1.3 : shot === 'low' ? h + 0.25 : h - 0.12);
    const turn = shot === 'wide' ? [1.35, -1.35, 1, -1, 1.8, -1.8] : shot === 'close' ? [0.3, -0.3, 0.6, -0.6, 1, -1] : [0.5, -0.5, 0.8, -0.8, 1.2, -1.2];
    const dist = DIST[shot] + (shot === 'wide' ? Math.min(6, far * 0.6) : 0), up = shot === 'wide' ? 2.2 : shot === 'low' ? -h + 0.55 : 0.12;
    let best = -1;
    for (const a of turn) {
      const ang = base + a * this.side, x = Math.sin(ang), z = Math.cos(ang), len = Math.hypot(dist, up), V = this.voxels();
      const hit = V.raycast(lx, ly, lz, x * dist / len, up / len, z * dist / len, len), room = hit ? Math.max(0.8, hit.distance - 0.35) : len;
      if (room > best + 0.4) { best = room; const k = room / len; this.at.set(lx + x * dist * k, ly + up * k, lz + z * dist * k); }
      if (room >= len) break;
    }
    this.look.set(lx, ly, lz);
    this.to.copy(this.at).lerp(this.look, shot === 'wide' ? 0.1 : 0.14);
    this.t = 0; this.on = true;
  }

  /** Set the camera, if there's a shot. */
  update(dt: number, camera: THREE.Camera, you: THREE.Vector3, hp: number): void {
    if (!this.on) return;
    if (Math.hypot(you.x - this.start.x, you.z - this.start.z) > 1.6 || hp < this.hp - 0.5) { this.on = false; this.let = true; return; }
    this.t += dt;
    const k = 1 - Math.exp(-this.t * 0.28);
    camera.position.lerpVectors(this.at, this.to, k);
    camera.lookAt(this.look);
  }
}
