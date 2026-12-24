import * as THREE from 'three';
import type { Enemy } from '../entities/Enemy';
import type { VoxelWorld } from '../world/VoxelWorld';
import { DRAGONS, isBrood } from '../data/serraBrood';

// A dragon of the brood in the open world (data/serraBrood.ts), for as long as one's near: it comes in on the wing and lands, it
// breathes down a wedge of ground that shows first, and at a third of its health it goes up, burns a strip across the field from
// the air, and comes down on the far side. The fight on the ground is any foe's (entities/Enemy.ts); the clock, the shared health and
// the pay are the world bosses' (Activities.ts).

export interface BroodHost {
  scene: THREE.Scene;
  voxels: VoxelWorld;
  alive(): boolean;
  hitPlayer(n: number, e: Enemy): void;
  sound(n: string): void;
  shake?(n: number): void;
  system(t: string): void;
  fx?: { smoke(at: THREE.Vector3): void; splash(at: THREE.Vector3, n: number): void; fire(at: THREE.Vector3): void; dust(at: THREE.Vector3): void };
}
const REACH = 21, HALF = 0.46, WIND = 1.9, HIGH = 26, FAR = 150;
type Mode = 'in' | 'ground' | 'up' | 'run' | 'down';

export class Brood {
  private mode: Mode = 'in';
  private t = 0;
  private clock = 0;
  private from = new THREE.Vector3();
  private to = new THREE.Vector3();
  private ran = false;
  private next = new THREE.Vector3();
  private nextBreath = 6;
  private breath: { at: THREE.Vector3; yaw: number; t: number } | null = null;
  private wedge: THREE.Group;
  private fill: THREE.Mesh;
  private lane: THREE.Mesh;
  private patches: { mesh: THREE.Mesh; left: number }[] = [];
  private bite = 0;
  private puff = 0;
  private readonly look;

  constructor(private host: BroodHost, readonly enemy: Enemy, late: boolean) {
    const k = enemy.def.type as string;
    this.look = (isBrood(k) ? DRAGONS[k] : DRAGONS.br_taxman).breath;
    const geo = (r: number) => { const g = new THREE.CircleGeometry(r, 22, Math.PI / 2 - HALF, HALF * 2); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI); return g; };
    const mat = (o: number, c = this.look.colour) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
    this.wedge = new THREE.Group();
    this.wedge.add(new THREE.Mesh(geo(REACH), mat(0.2, '#ff5a3a')));
    this.fill = new THREE.Mesh(geo(REACH), mat(0.4)); this.fill.position.y = 0.03; this.wedge.add(this.fill);
    this.wedge.visible = false; host.scene.add(this.wedge);
    this.lane = new THREE.Mesh(new THREE.PlaneGeometry(6, 1).rotateX(-Math.PI / 2), mat(0.32, '#ff5a3a')); this.lane.visible = false; host.scene.add(this.lane);
    // (come to it with the fight already on, and it's down)
    if (late) { this.mode = 'ground'; this.ran = enemy.hp < enemy.def.hp * 0.34; return; }
    const a = 0.5 + (Math.abs(enemy.home.x) % 7) * 0.12;
    this.to.copy(enemy.home); this.from.set(enemy.home.x + Math.sin(a) * FAR, enemy.home.y + 62, enemy.home.z + Math.cos(a) * FAR);
    enemy.pos.copy(this.from); enemy.aloft = 1; enemy.warded = true;
  }

  /** It's in the air: nothing can reach it, and it isn't fighting. */
  get aloft(): boolean { return this.mode !== 'ground'; }
  get busy(): boolean { return this.aloft || !!this.breath; }

  private ground(x: number, z: number, y: number): number { const g = this.host.voxels.isLoaded(x, z) ? this.host.voxels.topSolid(Math.floor(x), Math.floor(z)) + 1 : y; return g > 0 ? g : y; }

  /** A level place to come down, across the field from here (its perch again if there's nowhere). */
  private across(P: THREE.Vector3): THREE.Vector3 {
    const H = this.enemy.home, a0 = Math.atan2(P.x - this.enemy.pos.x, P.z - this.enemy.pos.z);
    for (let i = 0; i < 12; i++) {
      const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.5, x = H.x + Math.sin(a) * 24, z = H.z + Math.cos(a) * 24, y = this.ground(x, z, H.y);
      if (Math.abs(y - H.y) < 4 && [[4, 0], [-4, 0], [0, 4], [0, -4]].every(([dx, dz]) => Math.abs(this.ground(x + dx, z + dz, y) - y) < 2)) return new THREE.Vector3(x, y, z);
    }
    return H.clone();
  }

  update(dt: number, P: THREE.Vector3): void {
    const e = this.enemy;
    this.clock += dt; this.t += dt;
    this.burn(dt, P);
    if (!e.alive) { this.settle(); this.wedge.visible = this.lane.visible = false; this.breath = null; return; }
    if (this.mode !== 'ground') { this.fly(P); return; }
    if (this.breath) { this.breathe(dt, P); return; }
    if (!this.ran && e.hp < e.def.hp * 0.34 && e.state !== 'windup' && e.state !== 'attack') {
      this.ran = true; this.mode = 'up'; this.t = 0; this.from.copy(e.pos); this.to.copy(e.pos).setY(e.pos.y + HIGH);
      e.aloft = 1; e.warded = true; this.host.sound('growl'); this.host.system(`${e.def.name} goes up. Get out from underneath.`);
      return;
    }
    const d = Math.hypot(P.x - e.pos.x, P.z - e.pos.z);
    if (this.clock > this.nextBreath && d < REACH - 2 && this.host.alive() && e.state !== 'windup' && e.state !== 'attack' && e.state !== 'return') {
      const yaw = Math.atan2(P.x - e.pos.x, P.z - e.pos.z);
      this.breath = { at: e.pos.clone(), yaw, t: 0 }; e.hold = WIND + 0.7; e.holdYaw = yaw;
      this.wedge.position.set(e.pos.x, e.pos.y + 0.1, e.pos.z); this.wedge.rotation.y = yaw; this.wedge.visible = true; this.host.sound('growl');
    }
  }

  private breathe(dt: number, P: THREE.Vector3): void {
    const b = this.breath!, e = this.enemy, was = b.t; b.t += dt;
    const k = Math.min(1, b.t / WIND); this.fill.scale.setScalar(Math.max(0.02, k));
    if (b.t < WIND) return;
    if (was < WIND) {
      this.wedge.visible = false;
      const dx = P.x - b.at.x, dz = P.z - b.at.z, d = Math.hypot(dx, dz); let off = Math.abs(Math.atan2(dx, dz) - b.yaw) % (Math.PI * 2); if (off > Math.PI) off = Math.PI * 2 - off;
      if (this.host.alive() && d < REACH && (off < HALF || d < 2) && Math.abs(P.y - b.at.y) < 6) this.host.hitPlayer(Math.round(e.def.damage * 1.5), e);
      for (const [r, a] of [[6, 0], [10, 0.2], [11, -0.2], [15, 0.05], [18, -0.22], [18, 0.26]]) this.patch(b.at.x + Math.sin(b.yaw + a) * r, b.at.z + Math.cos(b.yaw + a) * r, b.at.y, 5);
      this.host.shake?.(0.35); this.host.sound('hitHeavy');
    }
    this.gout(b.at, b.yaw, dt);
    if (b.t > WIND + 0.7) { this.breath = null; this.nextBreath = this.clock + 11 + ((this.clock * 7) % 4); }
  }

  /** What comes out of it, down the wedge. */
  private gout(at: THREE.Vector3, yaw: number, dt: number): void {
    if ((this.puff -= dt) > 0 || !this.host.fx) return; this.puff = 0.04;
    for (let i = 0; i < 4; i++) {
      const r = 3 + Math.random() * (REACH - 3), a = yaw + (Math.random() - 0.5) * HALF * 1.8, p = new THREE.Vector3(at.x + Math.sin(a) * r, at.y + 0.6 + Math.random() * 1.6, at.z + Math.cos(a) * r);
      if (this.look.look === 'fire') this.host.fx.fire(p); else if (this.look.look === 'steam') this.host.fx.smoke(p); else this.host.fx.dust(p);
    }
  }

  private patch(x: number, z: number, y0: number, secs: number): void {
    const y = this.ground(x, z, y0); if (Math.abs(y - y0) > 5) return;
    const m = new THREE.Mesh(new THREE.CircleGeometry(2.3, 14), new THREE.MeshBasicMaterial({ color: this.look.colour, transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.08, z); this.host.scene.add(m); this.patches.push({ mesh: m, left: secs });
  }

  /** The ground it's breathed on goes on hurting for a bit. */
  private burn(dt: number, P: THREE.Vector3): void {
    this.bite -= dt;
    for (let i = this.patches.length - 1; i >= 0; i--) {
      const p = this.patches[i]; p.left -= dt; (p.mesh.material as THREE.MeshBasicMaterial).opacity = Math.min(0.42, p.left * 0.3);
      if (p.left <= 0) { this.host.scene.remove(p.mesh); p.mesh.geometry.dispose(); (p.mesh.material as THREE.Material).dispose(); this.patches.splice(i, 1); continue; }
      if (this.host.fx && Math.random() < dt * 5) { const q = p.mesh.position.clone(); q.x += (Math.random() - 0.5) * 3; q.z += (Math.random() - 0.5) * 3; q.y += 0.3; if (this.look.look === 'fire') this.host.fx.fire(q); else if (this.look.look === 'steam') this.host.fx.smoke(q); else this.host.fx.dust(q); }
      if (this.bite <= 0 && this.enemy.alive && this.host.alive() && Math.hypot(P.x - p.mesh.position.x, P.z - p.mesh.position.z) < 2.3 && Math.abs(P.y - p.mesh.position.y) < 1.6) { this.bite = 0.8; this.host.hitPlayer(Math.round(this.enemy.def.damage * 0.22), this.enemy); }
    }
  }

  private fly(P: THREE.Vector3): void {
    const e = this.enemy, secs = this.mode === 'in' ? 7.5 : this.mode === 'up' ? 2.2 : this.mode === 'run' ? 3.4 : 2.4, k = Math.min(1, this.t / secs);
    const s = this.mode === 'in' ? 1 - (1 - k) ** 1.7 : this.mode === 'run' ? k : k * k * (3 - 2 * k);
    const was = e.pos.clone();
    if (this.mode === 'up' && k > 0.5 && !this.lane.visible) {
      // Where she's going to burn, shown while she's still climbing: from under her, through you, and on
      const dir = new THREE.Vector3(P.x - e.pos.x, 0, P.z - e.pos.z); if (dir.lengthSq() < 4) dir.set(1, 0, 0); dir.normalize();
      const end = new THREE.Vector3(P.x + dir.x * 24, e.home.y + 13, P.z + dir.z * 24), len = Math.hypot(end.x - e.pos.x, end.z - e.pos.z);
      this.next.copy(end); this.lane.scale.set(1, 1, len); this.lane.position.set((e.pos.x + end.x) / 2, this.ground(P.x, P.z, e.home.y) + 0.12, (e.pos.z + end.z) / 2); this.lane.rotation.y = Math.atan2(dir.x, dir.z); this.lane.visible = true;
    }
    e.pos.lerpVectors(this.from, this.to, s);
    if (this.mode === 'in') e.pos.y += Math.sin(k * Math.PI) * -9; // (she swoops in under the line, and flares)
    if (this.mode === 'in' || this.mode === 'run') { const dx = this.to.x - this.from.x, dz = this.to.z - this.from.z; if (Math.hypot(dx, dz) > 1) e.yaw = Math.atan2(dx, dz); }
    e.pos.y = Math.max(e.pos.y, this.ground(e.pos.x, e.pos.z, this.to.y));
    e.aloft = this.mode === 'in' && k > 0.85 ? 2 : 1;
    if (this.mode === 'run') {
      // A strip across the field, a stride at a time, from under her as she goes
      const a = Math.floor(was.distanceTo(this.from) / 3.4), b = Math.floor(e.pos.distanceTo(this.from) / 3.4), g = this.ground(e.pos.x, e.pos.z, this.enemy.home.y);
      if (b > a) { this.patch(e.pos.x, e.pos.z, g, 6); this.host.fx?.[this.look.look === 'fire' ? 'fire' : this.look.look === 'steam' ? 'smoke' : 'dust'](new THREE.Vector3(e.pos.x, g + 1, e.pos.z)); if (this.host.alive() && Math.hypot(P.x - e.pos.x, P.z - e.pos.z) < 3 && Math.abs(P.y - g) < 4) this.host.hitPlayer(Math.round(e.def.damage * 0.9), e); }
    }
    if (k < 1) return;
    this.t = 0;
    if (this.mode === 'up') {
      this.mode = 'run'; this.from.copy(e.pos); this.to.copy(this.next); this.host.sound('thunder');
    } else if (this.mode === 'run') { this.mode = 'down'; this.lane.visible = false; this.from.copy(e.pos); this.to.copy(this.across(P)); }
    else {
      e.pos.copy(this.to); this.settle(); this.mode = 'ground'; this.nextBreath = this.clock + 3; this.host.shake?.(0.6); this.host.sound('hitHeavy');
      for (let i = 0; i < 10; i++) this.host.fx?.dust(new THREE.Vector3(e.pos.x + Math.cos(i * 0.63) * 4, e.pos.y + 0.3, e.pos.z + Math.sin(i * 0.63) * 4));
    }
  }

  private settle(): void { const e = this.enemy; if (e.aloft) { e.aloft = 0; e.warded = false; e.pos.y = this.ground(e.pos.x, e.pos.z, e.home.y); } }

  dispose(): void {
    this.settle();
    this.host.scene.remove(this.wedge); this.wedge.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } });
    this.host.scene.remove(this.lane); this.lane.geometry.dispose(); (this.lane.material as THREE.Material).dispose();
    for (const p of this.patches) { this.host.scene.remove(p.mesh); p.mesh.geometry.dispose(); (p.mesh.material as THREE.Material).dispose(); }
    this.patches = [];
  }
}
