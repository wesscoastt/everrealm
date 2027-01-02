import { LEAF_BLOCKS } from '../world/blocks';
import * as THREE from 'three';
import { NpcDef, ScheduleSlot } from '../data/npcs';
import { VoxelWorld } from '../world/VoxelWorld';
import { Humanoid, isRod, type AnimState, type Appearance } from './humanoid';
import { B } from '../world/blocks';

const LEAVES = LEAF_BLOCKS;

export class Npc {
  /**
   * Their body, made the first time anything asks for it: there are over a thousand people in the world and most of
   * them are towns away, and making every one as the game loaded was a fifth of a phone's memory. Ask `shown` and
   * `built` first, in anything that goes round everybody.
   */
  private figure: Humanoid | null = null;
  /** Puts a new body in the scene (game/Game.ts). */
  static onBuilt: ((n: Npc) => void) | null = null;
  get model(): Humanoid {
    if (!this.figure) { this.figure = new Humanoid(this.look); this.figure.root.visible = false; this.figure.root.position.copy(this.pos); this.figure.root.rotation.y = this.yaw; Npc.onBuilt?.(this); }
    return this.figure;
  }
  get built(): boolean { return !!this.figure; }
  private worn: Partial<Appearance> | null = null;
  /** How they look just now: their own look, and whatever's different about it today (NpcDef.looks). */
  get look(): Appearance { return this.worn ? { ...this.def.look, ...this.worn } : this.def.look; }
  /** Changes what's different about them. The old body goes, and the next thing to ask for one gets the new. */
  wear(w: Partial<Appearance> | null): void {
    if (w === this.worn) return;
    this.worn = w;
    if (this.figure) { const on = this.figure.root.visible; this.figure.root.removeFromParent(); this.figure = null; this.shown = on; }
  }
  /** Whether they're there to be seen. */
  get shown(): boolean { return !!this.figure && this.figure.root.visible; }
  set shown(on: boolean) { if (on || this.figure) this.model.root.visible = on; }
  readonly pos = new THREE.Vector3();
  private slot: ScheduleSlot | null = null;
  /** Gone in for the night, behind somebody's front door (game/Evenings.ts). */
  inside = false;
  /** Off to bed, out on the step because somebody knocked, or on the way back to where they stand in the morning. */
  bed: { route: [number, number][]; then: 'in' | 'step' | 'post'; face?: [number, number] } | null = null;
  private bedded: Npc['bed'] = null;
  private route: [number, number][] = [];
  private yaw = 0;
  talking = false;
  private wanderT = 0;
  private wanderTarget: [number, number] | null = null;
  barkCooldown = 0;
  /** False until the NPC has been dropped onto loaded ground. */
  placed = false;
  /** Extra animation override while something special is happening (casting the bell). */
  override: { anim: AnimState; held?: string } | null = null;
  /** Joining in with somebody's emote for a moment: facing them, once `wait` is up (game/Game.ts townJoins). */
  react: { anim: AnimState; wait: number; left: number; to: { x: number; z: number } } | null = null;
  /** Standing about with nothing in hand, so there's nothing to stop them. */
  get idle(): boolean { return this.placed && !this.talking && !this.stage && !this.override && !this.route.length && this.shown && ['idle', 'talk'].includes(this.model.state); }
  /** A staged scene's direction (game/Scenes.ts): where to stand, which way to face and what to do there; null to go back to the day. */
  stage: { at: [number, number]; face?: [number, number]; anim?: AnimState } | null = null;
  private staged: Npc['stage'] = null;
  /** At the mark a scene gave them. */
  get arrived(): boolean { return !!this.stage && this.route.length === 0 && Math.hypot(this.stage.at[0] - this.pos.x, this.stage.at[1] - this.pos.z) < 0.4; }

  constructor(readonly def: NpcDef, private world: VoxelWorld) {}

  get id(): string { return this.def.id; }
  /** The seats in the world, for anyone sitting (game/Game.ts sets it): the nearest within reach, where to sit and which way to face. */
  static seatNear: ((x: number, y: number, z: number, who: string) => { x: number; y: number; z: number; yaw: number; h: number } | null) | null = null;
  /** How far a seat lifts them above a bench's height (a chair's is higher). */
  private seatLift = 0;

  /** Hollindale has overhangs (the bell bay) below y 40; the regional towns sit on open ground that can be higher. */
  private groundAt(x: number, z: number): number {
    const top = x < 320 && z < 320 ? 40 : 95;
    // People stand on the ground, never on a canopy: look down through leaves.
    let y = this.world.groundBelow(x, top, z);
    // ...and under the roof, not on it: a barrier with room under it is the ceiling a house keeps under its roof
    const ceiling = (yy: number) => this.world.get(Math.floor(x), yy - 1, Math.floor(z)) === B.Barrier && !this.world.solidAt(x, yy - 1.5, z) && !this.world.solidAt(x, yy - 2.5, z);
    for (let k = 0; k < 40 && y > 1 && (LEAVES.has(this.world.get(Math.floor(x), y - 1, Math.floor(z))) || ceiling(y)); k++) y = this.world.groundBelow(x, y - 2, z);
    return y;
  }

  /**
   * A way to face that isn't nose to a wall: standing about (idle) with a solid block right before the face, the
   * nearest heading that has open air there instead (owner 2026-12-17: a man staring at a wall). Kept per spot and
   * heading, so it's worked out once, not every frame. A worker at a bench or a shelf keeps the way it was set.
   */
  private faceFix = new Map<string, number>();
  private notAtWall(yaw: number, anim?: string): number {
    if (anim && anim !== 'idle') return yaw;
    const k = `${Math.round(this.pos.x * 2)},${Math.round(this.pos.y)},${Math.round(this.pos.z * 2)},${Math.round(yaw * 20)}`;
    const got = this.faceFix.get(k);
    if (got !== undefined) return got;
    const x0 = Math.floor(this.pos.x), z0 = Math.floor(this.pos.z);
    if (!this.world.isLoaded(x0, z0)) return yaw;
    const walled = (a: number) => [0.8, 1.4].some((r) => this.world.solidAt(this.pos.x + Math.sin(a) * r, this.pos.y + 1.5, this.pos.z + Math.cos(a) * r));
    let out = yaw;
    if (walled(yaw)) for (let i = 1; i <= 8; i++) {
      const a = yaw + Math.ceil(i / 2) * (Math.PI / 4) * (i % 2 ? 1 : -1);
      if (!walled(a)) { out = a; break; }
    }
    if (this.faceFix.size > 32) this.faceFix.clear();
    this.faceFix.set(k, out);
    return out;
  }

  /** Whether something a person walks round stands `ahead` blocks off along heading `a`: a prop's barrier at their feet, or a wall. */
  private inTheWay(a: number, ahead: number): boolean {
    const y = Math.round(this.pos.y);
    // Half way and the whole way, with a shoulder's width either side, so a corner isn't clipped
    for (const k of [0.5, 1]) for (const [sx, sz] of [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) {
      const x = this.pos.x + Math.sin(a) * ahead * k + sx, z = this.pos.z + Math.cos(a) * ahead * k + sz;
      const at = (yy: number) => this.world.get(Math.floor(x), yy, Math.floor(z));
      if (at(y) === B.Barrier || at(y + 1) === B.Barrier || (this.world.solidAt(x, y + 0.2, z) && this.world.solidAt(x, y + 1.2, z))) return true;
    }
    return false;
  }

  /** The tunes this person is playing now, if they're at their post with an instrument out (game/Stage.ts). */
  get performing(): ScheduleSlot['play'] | null {
    return this.slot?.play && !this.talking && this.built && this.model.state === 'perform' ? this.slot.play : null;
  }

  private slotFor(hour: number): ScheduleSlot {
    for (const s of this.def.schedule) {
      if (s.from < s.to ? hour >= s.from && hour < s.to : hour >= s.from || hour < s.to) return s;
    }
    return this.def.schedule[0];
  }

  place(hour: number): void {
    const s = this.slotFor(hour);
    if (this.def.aboard) { this.slot = s; this.route = []; this.pos.set(s.at[0], s.y ?? 0, s.at[1]); return; }
    this.slot = s;
    this.route = [];
    this.pos.set(s.at[0], s.y ?? this.groundAt(s.at[0], s.at[1]), s.at[1]);
  }

  update(dt: number, hour: number, player: THREE.Vector3): void {
    const s = this.slotFor(hour);
    if (this.def.aboard) { this.ride(s, dt, player); return; }
    const far = this.pos.distanceTo(player) > 70;
    // In a scene: to the mark it gives, and back to the day's place after
    const st = this.stage;
    if (st && st.at !== this.staged?.at) this.route = [st.at];
    if (st !== this.staged) { if (!st && this.staged) this.slot = null; this.staged = st; }
    if (!st && s !== this.slot) {
      this.slot = s;
      this.route = [...(s.path ?? []), s.at];
      if (far) { this.route = []; this.pos.set(s.at[0], s.y ?? this.groundAt(s.at[0], s.at[1]), s.at[1]); }
    }
    if (this.bed !== this.bedded) { this.bedded = this.bed; if (this.bed && !st) this.route = [...this.bed.route]; }
    if (this.bed && !st && !this.route.length && this.bed.then !== 'step') { this.inside = this.bed.then === 'in'; this.bed = this.bedded = null; if (this.inside) return; }
    let speed = 0;
    if (this.route.length && !this.talking) {
      const [tx, tz] = this.route[0];
      const dx = tx - this.pos.x, dz = tz - this.pos.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.15) this.route.shift();
      else {
        // A lantern post, a signpost or a well on the way: bear round it rather than climb it
        let a = Math.atan2(dx, dz);
        if (d > 0.6 && this.inTheWay(a, Math.min(d, 0.7))) {
          for (const turn of [0.6, -0.6, 1.1, -1.1, 1.5, -1.5]) if (!this.inTheWay(a + turn, 0.7)) { a += turn; break; }
        }
        const step = Math.min(d, 2.1 * dt);
        this.pos.x += Math.sin(a) * step;
        this.pos.z += Math.cos(a) * step;
        this.yaw = a;
        speed = 2.1;
      }
    } else if (this.def.wander && !this.talking && !st && !this.react && !this.bed) {
      this.wanderT -= dt;
      if (this.wanderT <= 0) {
        this.wanderT = 3 + Math.random() * 5;
        const a = Math.random() * Math.PI * 2, r = Math.random() * this.def.wander;
        this.wanderTarget = Math.random() < 0.6 ? [s.at[0] + Math.cos(a) * r, s.at[1] + Math.sin(a) * r] : null;
      }
      if (this.wanderTarget) {
        const dx = this.wanderTarget[0] - this.pos.x, dz = this.wanderTarget[1] - this.pos.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.2) {
          const sp = this.def.id === 'dilly' ? 2.6 : 1.3;
          const step = Math.min(d, sp * dt);
          const nx = this.pos.x + (dx / d) * step, nz = this.pos.z + (dz / d) * step;
          if (!this.world.solidAt(nx, this.pos.y + 0.2, nz) || !this.world.solidAt(nx, this.pos.y + 1.2, nz)) {
            this.pos.x = nx; this.pos.z = nz;
            this.yaw = Math.atan2(dx, dz);
            speed = sp;
          } else this.wanderTarget = null;
        } else this.wanderTarget = null;
      }
    }
    const g = s.deck ?? this.world.groundBelow(this.pos.x, this.pos.y + 1.2, this.pos.z);
    this.pos.y += (g - this.pos.y) * Math.min(1, dt * 10);

    const atPost = this.route.length === 0 && (!this.def.wander || !!st || !!this.bed);
    if (this.talking) {
      this.yaw = Math.atan2(player.x - this.pos.x, player.z - this.pos.z);
      this.model.setState('talk');
      this.model.setHeld(isRod(this.model.heldKind) ? this.model.heldKind : 'none');
    } else if (this.react && speed === 0 && !st) {
      const r = this.react;
      if ((r.wait -= dt) <= 0) {
        this.yaw = Math.atan2(r.to.x - this.pos.x, r.to.z - this.pos.z);
        this.model.setState(r.anim); this.model.setHeld('none');
        if ((r.left -= dt) <= 0) this.react = null;
      }
    } else if (speed > 0) {
      this.react = null;
      this.model.setState('walk');
      this.model.setHeld('none');
    } else if (atPost) {
      const up = st ? null : this.bed;
      const face = st ? st.face : up ? up.face : s.face;
      let anim = st ? st.anim ?? 'idle' : up ? 'idle' : this.override?.anim ?? s.anim;
      if (face) this.yaw = this.notAtWall(Math.atan2(face[0] - this.pos.x, face[1] - this.pos.z), anim);
      // Seated: on the nearest real seat within reach (a bench, a chair, a stool), facing its way and at its
      // height; with none there, down on the ground, never sitting on air (owner 2026-11-04: NPCs floated over
      // seats and sat inside furniture)
      this.seatLift = 0;
      if (anim === 'seated') {
        const seat = Npc.seatNear?.(this.pos.x, this.pos.y, this.pos.z, this.def.id) ?? null;
        const on = st ? undefined : s.sitOn;
        if (on !== undefined) this.seatLift = on - 0.48;
        else if (seat) { this.pos.x = seat.x; this.pos.z = seat.z; this.pos.y = seat.y; this.yaw = seat.yaw; this.seatLift = seat.h - 0.48; }
        else anim = 'sit';
      }
      this.model.setState(anim);
      this.model.setHeld(st || up ? 'none' : this.override?.held ?? s.held ?? (anim === 'read' ? 'book' : 'none'));
    } else this.model.setState('idle');

    this.model.update(dt, speed);
    this.model.root.position.copy(this.pos);
    this.model.root.position.y += this.seatLift - (this.def.sunk ?? 0);
    let dy = this.yaw - this.model.root.rotation.y;
    while (dy > Math.PI) dy -= Math.PI * 2;
    while (dy < -Math.PI) dy += Math.PI * 2;
    this.model.root.rotation.y += dy * Math.min(1, dt * 7);
    this.barkCooldown -= dt;
  }

  /**
   * Aboard Gammer: at their post wherever she's taken it (the slot's place is a live one), turning to whoever talks to
   * them, otherwise facing the way the slot says.
   */
  private ride(s: ScheduleSlot, dt: number, player: THREE.Vector3): void {
    this.slot = s;
    this.pos.set(s.at[0], s.y ?? this.pos.y, s.at[1]);
    if (this.talking) {
      this.yaw = Math.atan2(player.x - this.pos.x, player.z - this.pos.z);
      this.model.setState('talk');
    } else {
      if (s.face) this.yaw = this.notAtWall(Math.atan2(s.face[0] - this.pos.x, s.face[1] - this.pos.z), s.anim);
      this.model.setState(s.anim ?? 'idle');
      this.model.setHeld(s.held ?? 'none');
    }
    this.model.update(dt, 0);
    this.model.root.position.copy(this.pos);
    let dy = this.yaw - this.model.root.rotation.y;
    while (dy > Math.PI) dy -= Math.PI * 2;
    while (dy < -Math.PI) dy += Math.PI * 2;
    // (her own turning carries them round with her: no easing on that, only on their own turns)
    this.model.root.rotation.y += Math.abs(dy) > 0.6 ? dy * Math.min(1, dt * 7) : dy;
    this.barkCooldown -= dt;
  }

  /** True while doing something noisy at the forge (used to time anvil sounds and sparks). */
  get striking(): boolean {
    return this.model.state === 'hammer';
  }
}
