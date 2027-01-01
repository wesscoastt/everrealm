import * as THREE from 'three';
import type * as P from './props';
import { mewJetty } from './sites';
import { coastX, SEA } from './terrain';
import { deckAt, hullHalf, shipModel, SHIPS } from './ships';
import type { FerryPlan, FerryRoute } from '../data/ferries';
import { heading, type FerryState, type Timetable } from './timetable';

const KIND = 'cog' as const;
/** The cog's castles (her frame): stern and bow, from x to x, standing this high over the deck. */
const CASTLES: [number, number, number][] = [[-SHIPS.cog.len / 2 + 0.3, -SHIPS.cog.len / 2 + 3.6, 1.8], [SHIPS.cog.len / 2 - 3.4, SHIPS.cog.len / 2 - 0.8, 1.4]];
/** Her deck on a whole block's height, so a walker stands on it as on any floor. */
const DECK_Y = Math.round(SEA + SHIPS[KIND].deck) - SHIPS[KIND].deck;

const ease = (s: number) => { const k = Math.min(1, Math.max(0, s)); return k * k * (3 - 2 * k); };

/**
 * A ship you can walk aboard while she sails: her hull is solid to walkers (below the deck, the
 * bulwarks with a gangway amidships either side, the castles), and anyone over her deck goes where she
 * goes. The ferries (below) put her where their timetables say.
 */
export abstract class Boardable {
  readonly root = new THREE.Group();
  protected readonly hull = new THREE.Group();
  protected readonly sailing: THREE.Group;
  protected readonly moored: THREE.Group;

  constructor(M: P.PropMaterials, livery: { wale: string; trim: string; flag: string; sail?: string; name?: string }) {
    this.sailing = shipModel(M, KIND, { sails: 'set', ...livery });
    this.moored = shipModel(M, KIND, { sails: 'furled', ...livery });
    this.hull.add(this.sailing, this.moored);
    this.root.add(this.hull);
  }

  /** Puts her where she is at this moment (seconds on the realm clock). */
  abstract update(now: number): void;

  /** After she's placed: under sail or alongside, a little swell, and her frame for the walkers. */
  protected settle(now: number, docked: boolean): void {
    this.sailing.visible = !docked;
    this.moored.visible = docked;
    // A little swell under her (only to look at: her deck stays where you stand on it, so it's kept small
    // enough that nobody standing there seems to sink into the boards and rise out of them)
    this.hull.position.y = Math.sin(now * 0.9) * 0.025;
    this.hull.rotation.x = Math.sin(now * 0.7) * (docked ? 0.005 : 0.012);
    this.root.updateMatrixWorld(true);
    this.inv.copy(this.root.matrixWorld).invert();
  }

  private readonly inv = new THREE.Matrix4();
  private readonly prev = new THREE.Matrix4();
  private prevYaw = 0;
  private hasPrev = false;
  private readonly _v = new THREE.Vector3();
  private readonly _m = new THREE.Matrix4();

  /** Whether her hull is solid at a point in her own frame: below the deck, the bulwarks, the castles. */
  private solidLocal(lx: number, ly: number, lz: number, half: number): boolean {
    const hw = hullHalf(KIND, lx), S = SHIPS[KIND];
    if (hw < 0 || ly < -S.draft - 0.3 || Math.abs(lz) > hw + half) return false;
    if (ly < S.deck) return true;
    const end = Math.abs(lx) > S.len / 2 - 0.5;
    // The bulwarks, with a gangway through them amidships on either side to step aboard from a jetty
    if (ly < S.deck + 0.95 && (end || (Math.abs(lz) > hw - 0.3 - half && Math.abs(lx) > 1.2))) return true;
    return CASTLES.some(([a, b, h]) => lx > a - half && lx < b + half && ly < S.deck + h);
  }

  /** Whether a body (feet at p, half its width, this tall) runs into her. */
  blocks(px: number, py: number, pz: number, half: number, height: number): boolean {
    if (!this.root.visible || Math.abs(px - this.root.position.x) > 18 || Math.abs(pz - this.root.position.z) > 18) return false;
    // (feet a hair above the soles: standing on her deck the boards must count as underfoot, so the
    // "still on the ground" test a few hundredths lower finds them; at 0.05 it missed, and a walker
    // flickered between standing and falling the whole crossing)
    for (const dy of [0.01, height * 0.5, height - 0.05]) {
      const v = this._v.set(px, py + dy, pz).applyMatrix4(this.inv);
      if (this.solidLocal(v.x, v.y, v.z, half)) return true;
    }
    return false;
  }

  /** Is a point over her deck (standing on it, or in the air above it)? */
  aboard(p: THREE.Vector3): boolean {
    if (Math.abs(p.x - this.root.position.x) > 18 || Math.abs(p.z - this.root.position.z) > 18) return false;
    const local = this._v.copy(p).applyMatrix4(this.inv), d = deckAt(KIND, local.x, local.z);
    return d !== null && local.y > d - 0.3 && local.y < d + 3.5;
  }

  /**
   * Someone standing on her deck goes where she goes: where they are now (by how far she's moved and
   * turned since the last frame) and the turn to add to their heading; null if they're not aboard.
   */
  carry(p: THREE.Vector3, onGround: boolean): { pos: THREE.Vector3; turn: number } | null {
    const m = this.root.matrixWorld;
    let out: { pos: THREE.Vector3; turn: number } | null = null;
    // (near where she was last frame, not where she is now: after a hitch, or a while in another tab, she's sailed on a good
    // way, and measured from where she'd got to, whoever was aboard was left standing on the sea)
    const was = this.prev.elements;
    if (this.hasPrev && Math.abs(p.x - was[12]) < 18 && Math.abs(p.z - was[14]) < 18) {
      const local = this._v.copy(p).applyMatrix4(this._m.copy(this.prev).invert());
      const d = deckAt(KIND, local.x, local.z);
      // On her deck, or in the air over it (a jump, a stumble off a coil): you go with her either way, as
      // on any ship; stepping off her side is the only way off
      const over = d !== null && (onGround ? Math.abs(local.y - d) < 0.25 : local.y > d - 0.3 && local.y < d + 3.5);
      if (over) out = { pos: local.applyMatrix4(m).clone(), turn: this.root.rotation.y - this.prevYaw };
    }
    this.prev.copy(m);
    this.prevYaw = this.root.rotation.y;
    this.hasPrev = true;
    return out;
  }
}

// The Mewstones ferry: a two-master on a timetable between Gullmouth's south jetty and the
// Mewstones' jetty. Where she is comes from the realm clock, so everyone sees her in the same place.
// She sails a loop and never turns on the spot: alongside the head of each jetty for a minute, out on
// the southern course, home on the northern one round the breakwater's end.

const DOCK = 60, SAIL = 90, ROUND = 2 * (DOCK + SAIL);

export class Ferry extends Boardable {
  private readonly path: THREE.CatmullRomCurve3;
  /** Where on the loop (0..1 by distance) she lies at the Mewstones; Gullmouth is 0. */
  private readonly uMew: number;
  private readonly tan = new THREE.Vector3();

  constructor(M: P.PropMaterials) {
    super(M, { wale: '#2f528f', trim: '#d8b04a', flag: '#d8b04a' });
    const C = coastX(600), J = mewJetty(), y = DECK_Y;
    // Gullmouth: off the south jetty's head heading south. The Mewstones: off their jetty's head heading north.
    // (at the Mewstones she lies right alongside the jetty's end, her side a stride from its boards)
    const gull: [number, number] = [C + 38, 607], mew: [number, number] = [J.x1 - 3, J.z + 1];
    const pts: [number, number][] = [
      gull, [C + 58, 618], [1900, 628], [2000, 690], [2120, 740], [2215, 785], [J.x1 - 34, J.z + 30],
      mew, [J.x1 - 14, J.z - 42], [2150, 648], [1990, 618], [C + 70, 606], [C + 50, 600],
    ];
    this.path = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, y, z)), true, 'centripetal');
    // Find the Mewstones berth's place along the loop
    let best = 0, bd = Infinity;
    const p = new THREE.Vector3(mew[0], y, mew[1]);
    for (let i = 0; i <= 2000; i++) { const d = this.path.getPointAt(i / 2000).distanceTo(p); if (d < bd) { bd = d; best = i / 2000; } }
    this.uMew = best;
  }

  update(now: number): void {
    const t = ((now % ROUND) + ROUND) % ROUND;
    let u: number;
    const docked = t < DOCK || (t >= DOCK + SAIL && t < 2 * DOCK + SAIL);
    if (t < DOCK) u = 0;
    else if (t < DOCK + SAIL) u = this.uMew * ease((t - DOCK) / SAIL);
    else if (t < 2 * DOCK + SAIL) u = this.uMew;
    else u = this.uMew + (1 - this.uMew) * ease((t - 2 * DOCK - SAIL) / SAIL);
    u = u % 1;
    this.root.position.copy(this.path.getPointAt(u));
    this.root.rotation.y = heading(this.path.getTangentAt(u, this.tan));
    this.settle(now, docked);
  }
}

// The scheduled ferries (data/ferries.ts): each sails her route out to its last stop and back, calling at
// every stop in turn and lying alongside its jetty for a while. At either end of the run she's warped
// round at the jetty, so she leaves bow first the way she came.

export type { FerryState } from './timetable';

export class ScheduledShip extends Boardable {
  /** (the route's timetable, shared by its ships; which of them she is) */
  constructor(M: P.PropMaterials, readonly times: Timetable, private readonly which = 0) {
    super(M, { ...times.route.livery, name: times.route.ship.replace(/^the /, '').toUpperCase() });
  }

  get route(): FerryRoute { return this.times.route; }
  get plan(): FerryPlan { return this.times.plan; }
  private get offset(): number { return this.times.offsets[this.which] ?? 0; }

  /** Where she is in her timetable at a moment. */
  state(now: number): FerryState { return this.times.state(now + this.offset); }

  /** How long till she next sails from a stop (0 if she's alongside it now), and where she's bound then. */
  nextFrom(stop: number, now: number): { wait: number; to: number; alongside: boolean } { return this.times.nextFrom(stop, now + this.offset); }

  update(now: number): void {
    const p = this.times.place(now + this.offset);
    this.root.position.set(p.x, DECK_Y, p.z);
    this.root.rotation.y = p.yaw;
    this.settle(now, p.docked);
  }
}
