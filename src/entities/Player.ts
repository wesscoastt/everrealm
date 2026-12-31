import * as THREE from 'three';
import { B, isSolid } from '../world/blocks';
import { MINY, SY, VoxelWorld } from '../world/VoxelWorld';
import { onLadder } from '../world/ladders';
import { Appearance, Humanoid, ROLL_TIME } from './humanoid';

const HALF = 0.3;
const HEIGHT = 1.8;
const GRAVITY = 28;
const JUMP = 9.2;

/**
 * Kinematic character with voxel AABB collision, auto-step and swimming. Swimming works like
 * Guild Wars 2: you float at the surface with your head out, dive by holding C or by swimming
 * where the camera looks, hold your depth underwater, and rise with Space. Nobody drowns.
 */
export class Player {
  readonly model: Humanoid;
  readonly position = new THREE.Vector3();
  readonly velocity = new THREE.Vector3();
  yaw = 0;
  /** A way to face whichever way you step (behind a guard), or null to face where you're going. */
  facingHeld: number | null = null;
  private visualYaw = 0;
  onGround = false;
  private lastLift = 0;
  inWater = false;
  swimming = false;
  /** How much faster than the untrained you swim (the Swimming skill: 0 at level 1, a third faster at the top). */
  swimSkill = 0;
  /** Ice underfoot, 0 to 1 (game/FrostGround.ts): slow to start, slower to stop, and quicker once you're going. */
  slick = 0;
  /** Head under the surface. */
  underwater = false;
  /** Set by the game each frame: Space and C held, and where the camera aims (up is positive, radians). */
  rise = false;
  sink = false;
  swimAim = 0;
  /** The surface's height over the player while swimming. */
  waterTop = 0;
  /** Which way the body points while swimming (0 level, positive head-up), for the stroke pose. */
  swimPitch = 0;
  private swimLift = 0;
  /** Smoothed vertical offset applied after a step-up so the model glides instead of popping. */
  private stepOffset = 0;
  speed = 0;
  /** Lock movement while doing something (gathering, talking, dead). */
  locked = false;
  rolling = 0;
  /** On a ladder (world/ladders.ts): climbing, not falling. */
  onLadder = false;
  /** A swim-kick's climb or dive. */
  private rollVy = 0;
  private rollDir = new THREE.Vector3();
  fallStartY = 0;
  /** On the wing (game/Skyward.ts): up on something that flies, with a floor over a town and a ceiling over everything. */
  flying = false;
  flyFloor = 0;
  flyCeiling = 104;
  /** Coming down slowly, on a feather. */
  floating = false;
  /** In the saddle: the rider sits this high over the ground (0 on foot). */
  seat = 0;
  private seatLift = 0;

  constructor(private world: VoxelWorld, look: Appearance) {
    this.model = new Humanoid(look);
  }

  setAppearance(look: Appearance, scene: THREE.Object3D): void {
    const parent = this.model.root.parent ?? scene;
    parent.remove(this.model.root);
    const held = this.model.heldKind;
    (this as { model: Humanoid }).model = new Humanoid(look);
    this.model.setHeld(held);
    parent.add(this.model.root);
  }

  /** Where the feet are, smoothed through steps (for a mount to stand on). */
  footPosition(out: THREE.Vector3): THREE.Vector3 {
    return out.set(this.position.x, this.position.y + this.stepOffset, this.position.z);
  }

  get facing(): number { return this.visualYaw; }

  /**
   * Held in place (a seat, a pillion): no walking or falling, but the body still goes where you've been put and
   * turns the way you face. (Owner 2026-12-03, "sitting is still bugged": the seated hold set the position and
   * nothing moved the model, so it stayed standing where you'd been, or up on whatever roof a teleport left it.)
   */
  hold(dt: number): void {
    const p = this.position;
    this.velocity.set(0, 0, 0);
    this.stepOffset = 0;
    this.speed = 0;
    let dy = this.yaw - this.visualYaw;
    while (dy > Math.PI) dy -= Math.PI * 2;
    while (dy < -Math.PI) dy += Math.PI * 2;
    this.visualYaw += dy * Math.min(1, dt * 14);
    this.swimLift = 0;
    this.seatLift += (this.seat - this.seatLift) * Math.min(1, dt * 12);
    this.model.root.position.set(p.x, p.y + this.seatLift, p.z);
    this.model.root.rotation.y = this.visualYaw;
  }

  teleport(x: number, y: number, z: number): void {
    this.position.set(x, y, z);
    this.velocity.set(0, 0, 0);
    // A fall is measured from where you were set down, not from before
    this.fallStartY = y;
  }

  faceTowards(x: number, z: number): void {
    this.yaw = Math.atan2(x - this.position.x, z - this.position.z);
  }

  /**
   * Put down inside something (a wall built since logging out, a barrier under a prop): move to the
   * nearest open ground, spiralling out to twelve blocks and a few up or down. True if moved.
   */
  standClear(): boolean {
    const p = this.position;
    if (!this.collides(p.x, p.y, p.z)) return false;
    const y0 = Math.floor(p.y);
    for (let r = 1; r <= 12; r++) for (let k = 0; k < r * 8; k++) {
      const a = (k / (r * 8)) * Math.PI * 2, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
      for (const dy of [0, 1, -1, 2, -2, 3, 4]) {
        const y = y0 + dy;
        if (!this.collides(x, y, z) && this.collides(x, y - 0.5, z)) { this.teleport(x, y, z); return true; }
      }
    }
    // Nothing open near: up onto the top of the column
    this.teleport(p.x, this.world.topSolid(Math.floor(p.x), Math.floor(p.z)) + 1, p.z);
    return true;
  }

  /**
   * Carried by something moving under you (the ferry's deck): moved and turned with it this frame, the
   * figure as well. (The figure was placed for the frame before the deck moved; left there, it's drawn
   * a step behind the deck it stands on, and jitters.)
   */
  carried(to: THREE.Vector3, turn: number): void {
    const r = this.model.root;
    r.position.x += to.x - this.position.x; r.position.y += to.y - this.position.y; r.position.z += to.z - this.position.z;
    this.position.copy(to);
    this.yaw += turn;
    this.visualYaw += turn;
    r.rotation.y = this.visualYaw;
    this.fallStartY = to.y;
  }

  /** Something solid that isn't blocks and moves (the ferry): feet at (x, y, z), half the body's width, its height. */
  extraSolid: ((x: number, y: number, z: number, half: number, height: number) => boolean) | null = null;

  private collides(px: number, py: number, pz: number): boolean {
    const x0 = Math.floor(px - HALF), x1 = Math.floor(px + HALF - 1e-4);
    const y0 = Math.floor(py), y1 = Math.floor(py + HEIGHT - 1e-4);
    const z0 = Math.floor(pz - HALF), z1 = Math.floor(pz + HALF - 1e-4);
    for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      if (isSolid(this.world.get(x, y, z))) return true;
    }
    return !!this.extraSolid?.(px, py, pz, HALF, HEIGHT);
  }

  /**
   * In the water against a bank or a quay up to two blocks high: haul out onto it (a swimmer
   * otherwise gets stuck in a river whose banks stand above the reach of a step).
   */
  private climbOut(nx: number, nz: number): boolean {
    if (!this.inWater && !this.swimming) return false;
    const p = this.position;
    for (const h of [1.02, 2.04, 2.6]) {
      if (this.barrierAt(nx, p.y + h - 1.02, nz)) return false;
      if (!this.collides(nx, p.y + h, nz) && !this.collides(p.x, p.y + h, p.z)) {
        p.y += h; this.stepOffset -= h; this.velocity.y = Math.max(this.velocity.y, 0);
        return true;
      }
    }
    return false;
  }

  /** A barrier at foot height (a fence, a bench): the player won't step up onto it, only jump it. */
  private barrierAt(px: number, py: number, pz: number): boolean {
    const y = Math.floor(py + 0.01);
    const x0 = Math.floor(px - HALF), x1 = Math.floor(px + HALF - 1e-4);
    const z0 = Math.floor(pz - HALF), z1 = Math.floor(pz + HALF - 1e-4);
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (this.world.get(x, y, z) === B.Barrier) return true;
    return false;
  }

  startRoll(dir: THREE.Vector3): void {
    this.rolling = ROLL_TIME;
    // In the water the dodge is a kick any way at all, up and down included
    this.rollDir.copy(dir);
    if (!this.swimming) this.rollDir.setY(0);
    this.rollDir.normalize();
    if (this.rollDir.lengthSq() < 0.1) this.rollDir.set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    if (Math.hypot(this.rollDir.x, this.rollDir.z) > 0.05) this.yaw = Math.atan2(this.rollDir.x, this.rollDir.z);
  }

  /**
   * move: desired horizontal direction (unit or zero) in world space.
   * Returns fall distance on landing (0 otherwise).
   */
  update(dt: number, move: THREE.Vector3, wantSpeed: number, jump: boolean): number {
    let landed = 0;
    const chestWater = this.world.isWater(this.position.x, this.position.y + 1.2, this.position.z);
    this.inWater = this.world.isWater(this.position.x, this.position.y + 0.3, this.position.z);
    this.swimming = chestWater;
    if (this.swimming) {
      let top = Math.floor(this.position.y + 1.2);
      while (top < SY - 1 && this.world.isWater(this.position.x, top, this.position.z)) top++;
      // (out on the deep sea the surface goes up and down with the waves, and you with it)
      const lift = top > 8 && top < 26 ? this.world.seaLift?.(this.position.x, this.position.z) ?? 0 : 0;
      this.waterTop = lift ? 16 + lift : top;
      if (lift && this.lastLift) {
        // (the water itself takes you up and down, less and less the deeper you are, and never into the sea bed)
        const by = THREE.MathUtils.clamp(lift - this.lastLift, -2, 2) * Math.exp(-Math.max(0, this.waterTop - 1.35 - this.position.y) * 0.1);
        if (by > 0 || this.world.isWater(this.position.x, this.position.y + by - 0.2, this.position.z)) this.position.y += by;
      }
      this.lastLift = lift;
    } else {
      this.lastLift = 0;
    }
    this.underwater = this.swimming && this.world.isWater(this.position.x, this.position.y + 1.75, this.position.z);
    // Float with the shoulders at the surface; below that, swimming holds its depth
    const floatY = this.waterTop - 1.35;
    const submerged = this.swimming && this.position.y < floatY - 0.45;
    const moving = move.lengthSq() > 0.01 && !this.locked;
    // Swim where the camera aims once under (or when aiming well down from the surface)
    const diving = this.swimming && moving && (submerged ? Math.abs(this.swimAim) > 0.12 : this.swimAim < -0.45);
    const aim = diving ? this.swimAim : 0;

    let vx = 0, vz = 0;
    if (this.rolling > 0) {
      // Strong push off, easing as the roll comes up into a crouch
      const sp = (this.swimming ? 10 : 12) * (0.35 + 0.65 * (this.rolling / ROLL_TIME));
      this.rolling -= dt;
      vx = this.rollDir.x * sp;
      vz = this.rollDir.z * sp;
      this.rollVy = this.rollDir.y * sp;
    } else if (!this.locked) {
      const sp = wantSpeed * (this.swimming ? 0.62 * (1 + this.swimSkill) : this.inWater ? 0.8 : 1 + this.slick * 0.3) * (diving ? Math.cos(aim) : 1);
      vx = move.x * sp;
      vz = move.z * sp;
      if (this.facingHeld !== null) this.yaw = this.facingHeld;
      else if (move.lengthSq() > 0.01) this.yaw = Math.atan2(move.x, move.z);
    }
    // Ease horizontal velocity for weight
    const accel = this.flying ? 2.6 : this.onGround ? 18 - this.slick * 16.6 : 6 - this.slick * 5;
    this.velocity.x += (vx - this.velocity.x) * Math.min(1, dt * accel);
    this.velocity.z += (vz - this.velocity.z) * Math.min(1, dt * accel);

    if (this.swimming) {
      let want: number;
      if (this.rolling > 0 && this.rollVy !== 0) want = this.rollVy;
      else if (this.sink) want = -3.4;
      else if (this.rise) want = 3.6;
      else if (diving) want = Math.sin(aim) * wantSpeed * 0.62;
      else if (submerged) want = 0.35; // near neutral, drifting slowly up
      else want = THREE.MathUtils.clamp((floatY - this.position.y) * 3, -2, 2.4);
      this.velocity.y += (want - this.velocity.y) * Math.min(1, dt * (this.rolling > 0 ? 14 : 4));
      if (this.rolling <= 0) this.rollVy = 0;
      // At the surface Space kicks up hard enough to climb out onto a bank
      if (jump && !submerged) this.velocity.y = 6.2;
      // The body follows the stroke: level at the surface, pitched along the dive below it
      const pitchTo = moving ? (diving ? aim : this.rise ? 0.5 : this.sink ? -0.6 : 0) : 0;
      this.swimPitch += (pitchTo - this.swimPitch) * Math.min(1, dt * 5);
    } else if (this.flying) {
      // Up with Space, down with C, and otherwise where you're looking, once you're looking well up or well down
      this.swimPitch = 0; this.onLadder = false;
      const look = Math.abs(this.swimAim) > 0.2 ? this.swimAim - Math.sign(this.swimAim) * 0.2 : 0;
      let want = this.rise ? 7.5 : this.sink ? -14 : moving ? Math.sin(look) * wantSpeed * 0.8 : -0.7;
      if (this.position.y < this.flyFloor) want = Math.max(want, 8); else if (this.flyFloor && this.position.y < this.flyFloor + 3) want = Math.max(want, 0);
      if (this.position.y > this.flyCeiling) want = Math.min(want, -2);
      this.velocity.y += (want - this.velocity.y) * Math.min(1, dt * 3);
      this.fallStartY = this.position.y;
    } else if (onLadder(this.position.x, this.position.y, this.position.z, HALF)) {
      // On a ladder: walking into it climbs, letting go slides you down slowly; no falls from one
      this.swimPitch = 0;
      this.onLadder = true;
      const want = moving || jump ? 3.2 : -2;
      this.velocity.y += (want - this.velocity.y) * Math.min(1, dt * 12);
      this.fallStartY = this.position.y;
    } else {
      this.onLadder = false;
      this.swimPitch = 0;
      this.velocity.y -= GRAVITY * dt;
      if (this.floating) { this.velocity.y = Math.max(this.velocity.y, -3.4); this.fallStartY = this.position.y; }
      if (jump && this.onGround && !this.locked) {
        this.velocity.y = JUMP;
        this.onGround = false;
      }
    }
    this.velocity.y = Math.max(this.velocity.y, -40);

    const p = this.position;
    // X axis with auto-step
    const stepX = this.velocity.x * dt;
    if (stepX !== 0) {
      if (!this.collides(p.x + stepX, p.y, p.z)) p.x += stepX;
      else if ((this.onGround || this.inWater || this.onLadder) && !this.barrierAt(p.x + stepX, p.y, p.z) && !this.collides(p.x + stepX, p.y + 1.02, p.z) && !this.collides(p.x, p.y + 1.02, p.z)) {
        p.y += 1.02; p.x += stepX; this.stepOffset -= 1.02;
      } else if (this.climbOut(p.x + stepX, p.z)) { p.x += stepX; } else { this.velocity.x = 0; if (this.flying) this.velocity.y = Math.max(this.velocity.y, 7); } // (she goes up over what's in front of her)
    }
    const stepZ = this.velocity.z * dt;
    if (stepZ !== 0) {
      if (!this.collides(p.x, p.y, p.z + stepZ)) p.z += stepZ;
      else if ((this.onGround || this.inWater || this.onLadder) && !this.barrierAt(p.x, p.y, p.z + stepZ) && !this.collides(p.x, p.y + 1.02, p.z + stepZ) && !this.collides(p.x, p.y + 1.02, p.z)) {
        p.y += 1.02; p.z += stepZ; this.stepOffset -= 1.02;
      } else if (this.climbOut(p.x, p.z + stepZ)) { p.z += stepZ; } else { this.velocity.z = 0; if (this.flying) this.velocity.y = Math.max(this.velocity.y, 7); }
    }
    const stepY = this.velocity.y * dt;
    const wasGround = this.onGround;
    if (!this.collides(p.x, p.y + stepY, p.z)) {
      p.y += stepY;
      this.onGround = false;
    } else {
      if (stepY < 0) {
        // Snap onto the block top
        p.y = Math.floor(p.y + stepY) + 1;
        // Bounded: outside the map edge every height reads as solid, and an unbounded climb froze the page.
        for (let i = 0; i < SY && this.collides(p.x, p.y, p.z); i++) p.y += 1;
        if (!wasGround) landed = Math.max(0, this.fallStartY - p.y);
        this.onGround = true; this.flying = false;
      }
      this.velocity.y = 0;
    }
    if (this.onGround && !this.collides(p.x, p.y - 0.05, p.z)) this.onGround = false;
    // Walking down a one-block step: onto it, not a fall. Left to gravity, each step down was a quarter second in
    // the air, in the jump pose and with a third of the grip, so going downhill on stepped ground (the Survival
    // Games' isle) the legs stopped and you slid: owner 2026-12-16, "the char glides". The figure eases down
    // the step as it eases up one (stepOffset).
    if (wasGround && !this.onGround && this.velocity.y <= 0 && !this.swimming && !this.inWater && !this.onLadder) {
      const yc = Math.floor(p.y - 0.06);
      if (p.y - yc <= 1.05 && !this.collides(p.x, yc, p.z) && this.collides(p.x, yc - 0.05, p.z)) {
        this.stepOffset += p.y - yc;
        p.y = yc;
        this.velocity.y = 0;
        this.onGround = true;
      }
    }
    if (wasGround && !this.onGround) this.fallStartY = p.y;
    if (!this.onGround && this.velocity.y > 0) this.fallStartY = p.y;
    if (this.swimming) this.fallStartY = p.y;
    if (p.y < MINY - 5) p.y = this.world.groundBelow(p.x, 63, p.z) + 1; // (fallen through the world's floor)

    this.stepOffset += (0 - this.stepOffset) * Math.min(1, dt * 14);
    this.speed = Math.hypot(this.velocity.x, this.velocity.z);

    // Model transform
    let dy = this.yaw - this.visualYaw;
    while (dy > Math.PI) dy -= Math.PI * 2;
    while (dy < -Math.PI) dy += Math.PI * 2;
    this.visualYaw += dy * Math.min(1, dt * 14);
    // At the surface the stroking body rides high, back and head out; treading sits shoulder-deep
    const lift = this.swimming && !this.underwater ? (this.speed > 0.6 ? 0.08 : -0.05) : 0;
    this.swimLift += (lift - this.swimLift) * Math.min(1, dt * 6);
    this.seatLift += (this.seat - this.seatLift) * Math.min(1, dt * 12);
    this.model.root.position.set(p.x, p.y + this.stepOffset + this.swimLift + this.seatLift, p.z);
    this.model.root.rotation.y = this.visualYaw;
    return landed;
  }
}
