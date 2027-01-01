import * as THREE from 'three';
import type { FerryPlan, FerryRoute } from '../data/ferries';

// Where the ferries are (world/Ferry.ts sails them; scripts/ferrycheck.ts checks them): each route's course, the
// spells of its round, and the place and heading of each of its ships at any moment of the realm clock. Ships that
// share a route keep to their own side where they meet, as ships do, and never lie at one jetty together.

const ease = (s: number) => { const k = Math.min(1, Math.max(0, s)); return k * k * (3 - 2 * k); };
/** The ship's bow is +x: the turn that points it along (dx, dz). */
export const heading = (v: { x: number; z: number }) => Math.atan2(-v.z, v.x);

/** How long the swing round takes at the end of a run. */
const SWING = 20;
/** How far each of two ships keeps to her own side as they meet; and how far off they start to. */
const SIDE = 6.5, MEET = 26, OPEN = 150;
/** No stepping aside this near a stop (blocks along her course), and all of it allowed this far off. */
const NEAR = 30, FREE = 110;

/** A stretch of the timetable: alongside a stop, or under way from one stop to the next. */
export type Spell = { kind: 'dock'; stop: number; t0: number; t1: number; dir: 1 | -1; swing: boolean } | { kind: 'sail'; from: number; to: number; t0: number; t1: number };

/** Where a ship is in her timetable: alongside (and how long till she sails, and for where) or under way. */
export interface FerryState { docked: number | null; from: number; to: number; /** Seconds till she sails (alongside) or comes in (under way). */ left: number; spell: number }

export interface ShipPlace { x: number; z: number; yaw: number; docked: boolean }

export class Timetable {
  readonly path: THREE.CatmullRomCurve3;
  /** Each stop's place along the course (0..1 by distance), and its length. */
  readonly stopU: number[];
  readonly total: number;
  readonly spells: Spell[] = [];
  /** A round: there and back, alongside at every stop. */
  readonly round: number;
  /** How far on in the round each of the route's ships is. */
  readonly offsets: number[] = [0];
  /** Where along the course (blocks) two of them meet. */
  readonly meets: number[] = [];
  private readonly tan = new THREE.Vector3();
  private readonly p = new THREE.Vector3();

  constructor(readonly route: FerryRoute, readonly plan: FerryPlan) {
    this.path = new THREE.CatmullRomCurve3(plan.course.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
    this.path.arcLengthDivisions = Math.max(200, plan.course.length * 3);
    const total = this.total = this.path.getLength();
    this.stopU = plan.at.map((i) => {
      const p = new THREE.Vector3(plan.course[i][0], 0, plan.course[i][1]);
      let best = 0, bd = Infinity;
      for (let k = 0; k <= 4000; k++) { const d = this.path.getPointAt(k / 4000, this.p).distanceTo(p); if (d < bd) { bd = d; best = k / 4000; } }
      return best;
    });
    // Out to the last stop and back: alongside each, under way between
    const n = route.stops.length, order = [...Array(n).keys(), ...Array.from({ length: n - 2 }, (_, i) => n - 2 - i)];
    let t = 0;
    order.forEach((stop, i) => {
      const next = order[(i + 1) % order.length];
      // (dir: the way she leaves along her course; at either end she came in the other way)
      const dir: 1 | -1 = this.stopU[next] >= this.stopU[stop] ? 1 : -1;
      this.spells.push({ kind: 'dock', stop, t0: t, t1: t + route.dock, dir, swing: stop === 0 || stop === n - 1 });
      t += route.dock;
      const len = Math.abs(this.stopU[next] - this.stopU[stop]) * total;
      this.spells.push({ kind: 'sail', from: stop, to: next, t0: t, t1: t + len / route.speed });
      t += len / route.speed;
    });
    this.round = t;
    const ships = route.ships ?? 1;
    if (ships > 1) this.spread(ships);
  }

  /** Spaces the route's ships evenly round it, or as near as keeps any two from a stop at once; and finds where they meet. */
  private spread(ships: number): void {
    const R = this.round, step = 2;
    // Each moment of the round: how far along the course she is, and whether near a stop
    const at: number[] = [], near: boolean[] = [];
    for (let t = 0; t < R; t += step) { const d = this.along(t).d; at.push(d); near.push(this.stopU.some((u) => Math.abs(u * this.total - d) < FREE)); }
    const n = at.length, look = (i: number) => ((i % n) + n) % n;
    /** How close two ships this far apart in the round come to each other near a stop. */
    const gap = (k: number) => { let m = Infinity; for (let i = 0; i < n; i++) if (near[i]) m = Math.min(m, Math.abs(at[i] - at[look(i + k)])); return m; };
    const even = Math.round(n / ships);
    let best = even, score = -Infinity;
    for (let off = 0; off <= even * 0.5; off++) for (const k of off ? [even - off, even + off] : [even]) {
      const s = Math.min(60, ...Array.from({ length: ships - 1 }, (_, i) => gap(k * (i + 1)))) - off * 0.05;
      if (s > score) { score = s; best = k; }
    }
    for (let i = 1; i < ships; i++) this.offsets.push(best * i * step);
    for (let i = 1; i < ships; i++) for (let j = 0; j < n; j++) {
      const a = at[j], b = at[look(j + best * i)], a2 = at[look(j + 1)], b2 = at[look(j + 1 + best * i)];
      if (Math.sign(a - b) !== Math.sign(a2 - b2) && Math.abs(a - b) < 400) { const d = (a + b + a2 + b2) / 4; if (!this.meets.some((m) => Math.abs(m - d) < 4)) this.meets.push(d); }
    }
  }

  private wrap(t: number): number { return ((t % this.round) + this.round) % this.round; }

  /** How far along the course she is at a moment of her round, and which way she's going. */
  private along(t: number): { d: number; dir: 1 | -1; s: Spell } {
    const s = this.spells.find((x) => t >= x.t0 && t < x.t1) ?? this.spells[0];
    if (s.kind === 'dock') return { d: this.stopU[s.stop] * this.total, dir: s.dir, s };
    const a = this.stopU[s.from], b = this.stopU[s.to];
    return { d: (a + (b - a) * ease((t - s.t0) / (s.t1 - s.t0))) * this.total, dir: b >= a ? 1 : -1, s };
  }

  /** How far to her own side a ship keeps at a place along the course (blocks). */
  side(d: number): number {
    let k = 0;
    for (const m of this.meets) k = Math.max(k, 1 - ease((Math.abs(d - m) - MEET) / (OPEN - MEET)));
    if (!k) return 0;
    for (const u of this.stopU) k *= ease((Math.abs(d - u * this.total) - NEAR) / (FREE - NEAR));
    return k * SIDE;
  }

  state(now: number): FerryState {
    const t = this.wrap(now), i = Math.max(0, this.spells.findIndex((s) => t >= s.t0 && t < s.t1)), s = this.spells[i];
    if (s.kind === 'dock') {
      const next = this.spells[(i + 1) % this.spells.length] as Extract<Spell, { kind: 'sail' }>;
      return { docked: s.stop, from: s.stop, to: next.to, left: s.t1 - t, spell: i };
    }
    return { docked: null, from: s.from, to: s.to, left: s.t1 - t, spell: i };
  }

  /** How long till she next sails from a stop (0 if she's alongside it now), and where she's bound then. */
  nextFrom(stop: number, now: number): { wait: number; to: number; alongside: boolean } {
    const t = this.wrap(now);
    let best: { wait: number; to: number; alongside: boolean } | null = null;
    this.spells.forEach((s, i) => {
      if (s.kind !== 'dock' || s.stop !== stop) return;
      const next = this.spells[(i + 1) % this.spells.length] as Extract<Spell, { kind: 'sail' }>;
      const alongside = t >= s.t0 && t < s.t1;
      const wait = alongside ? 0 : this.wrap(s.t0 - t);
      if (!best || wait < best.wait) best = { wait: alongside ? s.t1 - t : wait, to: next.to, alongside };
    });
    return best ?? { wait: 0, to: stop, alongside: false };
  }

  /** Where she is, and which way she points. */
  place(now: number): ShipPlace {
    const t = this.wrap(now), { d, dir, s } = this.along(t), u = Math.min(1, Math.max(0, d / this.total));
    this.path.getTangentAt(u, this.tan);
    const q = this.path.getPointAt(u, this.p);
    if (s.kind === 'dock') {
      // Warped round at the end of a run: she came in one way and goes out the other
      const k = s.swing ? ease((t - s.t0) / SWING) : 1;
      const yIn = heading({ x: -this.tan.x * s.dir, z: -this.tan.z * s.dir }), yOut = heading({ x: this.tan.x * s.dir, z: this.tan.z * s.dir });
      let dy = yOut - yIn;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;
      return { x: q.x, z: q.z, yaw: s.swing ? yIn + dy * k : yOut, docked: true };
    }
    // Under way; to starboard of the line where another of them comes the other way
    const tx = this.tan.x * dir, tz = this.tan.z * dir, off = this.side(d), slope = (this.side(d + 2 * dir) - this.side(d - 2 * dir)) / 4;
    return { x: q.x - tz * off, z: q.z + tx * off, yaw: heading({ x: tx - tz * slope, z: tz + tx * slope }), docked: false };
  }
}
