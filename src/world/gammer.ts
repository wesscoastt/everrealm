import { GAMMER_CALLS, GAMMER_COURSE } from '../data/gammerCourse';
import { realmNow } from './clock';
import { WATER_LEVEL } from './VoxelWorld';
import { WHITLOW_BELL } from './morrow';

// GAMMER, the great turtle (docs/GAMMER.md): an island that swims. Scutton, the Backfolk's village, stands on her
// shell, and she goes round the whole of Morrow, the Keys' tail and all, calling at four harbours on the way.
//
// How a moving island is made (the reasons are in docs/GAMMER.md, "A moving landmass"): she is not in the world's
// chunks. She has her own small grid of blocks, built once (world/gammerBuild.ts) and meshed by the same mesher as
// the world's chunks, carried as one object whose place and heading come from the realm clock, as the ferries'
// do, so every player sees her in the same place at the same moment. Walkers collide with her grid in her own
// frame (blocks below), are carried with her (game/Gammer.ts), and the Backfolk and the things you use on her
// have live positions: asked where they are, they answer where she has taken them (live() below).
//
// This file is pure (no three.js): her size, her timetable, her frame, and the questions the walker and the
// headless checks ask (scripts/gammercheck.ts).

const SEA = WATER_LEVEL;

/** Her grid: GX along her length (bow at +x), GZ across her, GY up; the pivot is the grid's middle at row 0. */
export const GX = 136, GZ = 104, GY = 52;
/** Where her pivot sits in her grid. */
export const PX = 68, PZ = 52;
/** How deep her keel goes under the sea, and the world height of her grid's row 0 (a whole block, always). */
export const GAMMER_DRAFT = 9;
export const GAMMER_BASE = SEA - GAMMER_DRAFT;
/** The farthest any part of her reaches from the pivot (her head's tip), for the course's room and the near tests. */
export const GAMMER_REACH = 86;
/** Her shell: half its length and half its width, and the rim's and the crown's rows. */
export const SHELL = { a: 60, b: 44, rim: 11, crown: 30 };

/** The sea's surface in her frame (the row of blocks at the sea's level). */
export const WATERLINE = SEA - GAMMER_BASE;

/** A round of Morrow takes three of the realm's days (72 real minutes); she lies off each harbour this long. */
export const ROUND = 72 * 60;
export const CALL_SECS = 150;
/** How long she takes to get up to her pace, or come off it, at either end of a leg. */
const RAMP = 50;

// ---------------------------------------------------------------- the course and the timetable
const N = GAMMER_COURSE.length;
const cum: number[] = [0];
for (let k = 0; k < N; k++) {
  const a = GAMMER_COURSE[k], b = GAMMER_COURSE[(k + 1) % N];
  cum.push(cum[k] + Math.hypot(b[0] - a[0], b[1] - a[1]));
}
/** The course's length, round and back to the start. */
export const COURSE_LEN = cum[N];
/** Each call's distance along the course. */
const callS = GAMMER_CALLS.map((c) => cum[c.at]);
/** Her cruising pace (blocks a second), worked out so the round takes ROUND with a ramp up and down every leg. */
export const PACE = COURSE_LEN / (ROUND - GAMMER_CALLS.length * (CALL_SECS + RAMP));

type Spell = { call: number; t0: number; t1: number; s0: number; s1: number; sail: boolean };
const spells: Spell[] = [];
{
  let t = 0;
  GAMMER_CALLS.forEach((_, i) => {
    const s0 = callS[i], s1 = i + 1 < GAMMER_CALLS.length ? callS[i + 1] : COURSE_LEN;
    spells.push({ call: i, t0: t, t1: t + CALL_SECS, s0, s1: s0, sail: false });
    t += CALL_SECS;
    const dur = (s1 - s0) / PACE + RAMP;
    spells.push({ call: i, t0: t, t1: t + dur, s0, s1, sail: true });
    t += dur;
  });
}

/** Along a leg of D at pace v, ramping up over RAMP seconds and down over the last RAMP: the distance gone at time t. */
function along(t: number, dur: number, D: number): number {
  const v = D / (dur - RAMP);
  if (t <= 0) return 0;
  if (t >= dur) return D;
  if (t < RAMP) return (v * t * t) / (2 * RAMP);
  if (t > dur - RAMP) { const r = dur - t; return D - (v * r * r) / (2 * RAMP); }
  return (v * RAMP) / 2 + v * (t - RAMP);
}

/** A point on the course at distance s (wrapping round). */
export function courseAt(s: number): [number, number] {
  s = ((s % COURSE_LEN) + COURSE_LEN) % COURSE_LEN;
  let lo = 0, hi = N;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
  const a = GAMMER_COURSE[lo], b = GAMMER_COURSE[(lo + 1) % N], k = (s - cum[lo]) / Math.max(1e-6, cum[lo + 1] - cum[lo]);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}

/** Where she is and which way she's heading at a moment. */
export interface GammerPose {
  x: number; z: number;
  /** Her turn about the vertical (three.js rotation.y; her bow is her +x). */
  yaw: number;
  /** Lying off a harbour: which call (GAMMER_CALLS), else null. */
  calling: number | null;
  /** The call she's lying at or making for, and the seconds till she gets there (0 if there) or leaves it (when calling). */
  next: number; secs: number;
  /** How far along the course she is. */
  s: number;
  /** Her speed now, blocks a second (for her flippers). */
  speed: number;
}

/** Seconds since the realm's epoch, in her round. */
export const roundTime = (now = realmNow()): number => (((now / 1000) % ROUND) + ROUND) % ROUND;

/** The course's way at distance s, looked at over a stretch either side. */
function pathHeading(s: number): [number, number] {
  const [ax, az] = courseAt(s - 30), [bx, bz] = courseAt(s + 30), d = Math.hypot(bx - ax, bz - az) || 1;
  return [(bx - ax) / d, (bz - az) / d];
}

/** Where along the course she is at a moment, and which spell of her timetable that is. */
function sAt(t: number): { s: number; sp: Spell } {
  t = ((t % ROUND) + ROUND) % ROUND;
  let i = 0;
  while (i < spells.length - 1 && t >= spells[i].t1) i++;
  const sp = spells[i];
  return { s: sp.sail ? sp.s0 + along(t - sp.t0, sp.t1 - sp.t0, sp.s1 - sp.s0) : sp.s0, sp };
}

/**
 * Her heading at a moment: the course's way averaged over the half-minute either side. Under way that's the way
 * she's going; lying off a harbour, where the course turns back on itself (Conch Key), she comes round slowly
 * through the call instead of spinning on the spot.
 */
const TURN_SECS = 36, TURN_N = 13;
function yawAt(t: number): number {
  let x = 0, z = 0;
  for (let k = -TURN_N; k <= TURN_N; k++) {
    const w = TURN_N + 1 - Math.abs(k), [dx, dz] = pathHeading(sAt(t + (k / TURN_N) * TURN_SECS).s);
    x += dx * w; z += dz * w;
  }
  return Math.atan2(-z, x);
}

let memoT = NaN, memo: GammerPose | null = null;
export function gammerPose(t = roundTime()): GammerPose {
  t = ((t % ROUND) + ROUND) % ROUND;
  // (every person and thing aboard asks where she is, every frame: the same moment is worked out once)
  if (memo && Math.abs(t - memoT) < 1 / 240) return memo;
  const { s, sp } = sAt(t);
  const [x, z] = courseAt(s);
  const dt = 0.5, ahead = sAt(t + dt).s;
  const next = sp.sail ? (sp.call + 1) % GAMMER_CALLS.length : sp.call;
  let speed = (ahead - s) / dt;
  if (speed < -1) speed += COURSE_LEN / dt; // (across the round's end)
  memoT = t;
  memo = { x, z, yaw: yawAt(t), calling: sp.sail ? null : sp.call, next, secs: sp.t1 - t, s, speed };
  return memo;
}

/** How long till she's next lying off a call (0 if she is now), and how long she'll lie there from then. */
export function nextCall(call: number, t = roundTime()): { wait: number; there: boolean; left: number } {
  t = ((t % ROUND) + ROUND) % ROUND;
  const sp = spells[call * 2];
  if (t >= sp.t0 && t < sp.t1) return { wait: 0, there: true, left: sp.t1 - t };
  return { wait: (((sp.t0 - t) % ROUND) + ROUND) % ROUND, there: false, left: CALL_SECS };
}

/**
 * The Homecoming (data/content/gammerHome.ts): "Conch Key for home". Every round, from the moment she comes in off her
 * last call, the Back gathers in the Long Room for HOMECOMING_SECS: on while it's going, how long till it next is, and
 * how long it has left. `round` counts rounds of the realm clock, so a bowl from the pot is once a Homecoming.
 */
export const HOMECOMING_SECS = 600;
export function homecoming(t = roundTime()): { on: boolean; wait: number; left: number } {
  t = ((t % ROUND) + ROUND) % ROUND;
  const sp = spells[(GAMMER_CALLS.length - 1) * 2], into = (((t - sp.t0) % ROUND) + ROUND) % ROUND;
  if (into < HOMECOMING_SECS) return { on: true, wait: 0, left: HOMECOMING_SECS - into };
  return { on: false, wait: ROUND - into, left: HOMECOMING_SECS };
}
export const roundNumber = (now = realmNow()): number => Math.floor(now / 1000 / ROUND);

/**
 * When she passes a place on the shore that isn't one of her calls (Whitlow, on the Held coast: data/content/gammerRound.ts):
 * the spell of each round when she's within r of (x, z), worked out once by stepping through the round, and where the
 * moment t is against it. `near` while she's in reach; `wait` till she next is; `left` of this pass (or of the next).
 */
const passes = new Map<string, { t0: number; t1: number } | null>();
export function passBy(x: number, z: number, r: number, t = roundTime()): { near: boolean; wait: number; left: number } | null {
  const key = `${x},${z},${r}`;
  let w = passes.get(key);
  if (w === undefined) {
    let best = Infinity, tb = 0;
    const d = (tt: number) => { const [px, pz] = courseAt(sAt(tt).s); return Math.hypot(px - x, pz - z); };
    for (let tt = 0; tt < ROUND; tt += 2) { const k = d(tt); if (k < best) { best = k; tb = tt; } }
    if (best >= r) w = null;
    else {
      let t0 = tb, t1 = tb;
      while (t0 > tb - ROUND / 2 && d(t0 - 1) < r) t0--;
      while (t1 < tb + ROUND / 2 && d(t1 + 1) < r) t1++;
      w = { t0, t1 };
    }
    passes.set(key, w);
  }
  if (!w) return null;
  t = ((t % ROUND) + ROUND) % ROUND;
  const into = (((t - w.t0) % ROUND) + ROUND) % ROUND, len = w.t1 - w.t0;
  if (into <= len) return { near: true, wait: 0, left: len - into };
  return { near: false, wait: ROUND - into, left: len };
}

/** Her pass by Whitlow's point (world/morrow.ts WHITLOW_BELL): near enough for Annis Rudd's boat, and to hear the bell. */
export const whitlowPass = (t = roundTime()) => passBy(WHITLOW_BELL.x, WHITLOW_BELL.z, 520, t)!;

/** A call by its id (GAMMER_CALLS). */
export const callIndex = (id: string): number => GAMMER_CALLS.findIndex((c) => c.id === id);

// ---------------------------------------------------------------- her frame
/** A point in her frame (lx along her, ly up from row 0, lz across) to the world, at a pose. */
export function toWorld(p: GammerPose, lx: number, ly: number, lz: number): [number, number, number] {
  const c = Math.cos(p.yaw), s = Math.sin(p.yaw);
  return [p.x + lx * c + lz * s, GAMMER_BASE + ly, p.z - lx * s + lz * c];
}
/** A world point into her frame. */
export function toLocal(p: GammerPose, x: number, y: number, z: number): [number, number, number] {
  const c = Math.cos(p.yaw), s = Math.sin(p.yaw), dx = x - p.x, dz = z - p.z;
  return [dx * c - dz * s, y - GAMMER_BASE, dx * s + dz * c];
}

// ---------------------------------------------------------------- her blocks
let grid: Uint8Array | null = null;
let solidOf: ((id: number) => boolean) | null = null;
/** Hands over her built grid (world/gammerBuild.ts) and the test for a solid block. */
export function setGammerGrid(g: Uint8Array, solid: (id: number) => boolean): void { grid = g; solidOf = solid; }
export const gidx = (x: number, y: number, z: number): number => x + GX * (z + GZ * y);
/** The block at a cell of her grid (lx, ly, lz in her frame, whole numbers from the pivot). */
export function blockAt(lx: number, ly: number, lz: number): number {
  const x = lx + PX, z = lz + PZ;
  if (!grid || x < 0 || z < 0 || ly < 0 || x >= GX || z >= GZ || ly >= GY) return 0;
  return grid[gidx(x, ly, z)];
}
/** Whether her grid is solid at a point in her frame. */
export function solidLocal(lx: number, ly: number, lz: number): boolean {
  const id = blockAt(Math.floor(lx), Math.floor(ly), Math.floor(lz));
  return id !== 0 && !!solidOf?.(id);
}
/** The height of her ground under a point in her frame, from `from` down (the top of the first solid block), or null. */
export function groundLocal(lx: number, lz: number, from = GY): number | null {
  for (let y = Math.min(GY - 1, Math.floor(from)); y >= 0; y--) if (solidLocal(lx, y, lz)) return y + 1;
  return null;
}

/**
 * Whether a body (feet at world x, y, z; half its width; this tall) runs into her at a pose. Its corners and middle,
 * at the feet, the waist and the head, are each asked of her grid in her own frame.
 */
export function gammerBlocks(p: GammerPose, x: number, y: number, z: number, half: number, height: number): boolean {
  if (Math.abs(x - p.x) > GAMMER_REACH + 2 || Math.abs(z - p.z) > GAMMER_REACH + 2 || y > GAMMER_BASE + GY || y + height < GAMMER_BASE) return false;
  const h = half - 1e-3;
  for (const dy of [0, height * 0.5, height - 0.02]) {
    for (const [ox, oz] of [[0, 0], [-h, -h], [h, -h], [-h, h], [h, h]]) {
      const [lx, ly, lz] = toLocal(p, x + ox, y + dy, z + oz);
      if (solidLocal(lx, ly, lz)) return true;
    }
  }
  return false;
}

// ---------------------------------------------------------------- live places aboard
/** Places aboard in her frame, by name (world/gammerBuild.ts fills them in as it builds): [lx, ly, lz], ly the floor. */
export const SPOTS: Record<string, [number, number, number]> = {};

/** Where a spot aboard is in the world now, from the realm clock. */
export function spotNow(name: string, t = roundTime()): [number, number, number] {
  const s = SPOTS[name];
  if (!s) return [0, 0, 0];
  return toWorld(gammerPose(t), s[0], s[1], s[2]);
}

/**
 * A spot aboard as a live [x, z]: read it and you get where she has taken it, this moment. People's posts, the things
 * you use and the markers that point at them hold these, so everything written for still ground works on her.
 */
export function live(name: string, dx = 0, dz = 0): [number, number] {
  const arr = [0, 0] as [number, number];
  const at = () => { const s = SPOTS[name]; return s ? toWorld(gammerPose(), s[0] + dx, s[1], s[2] + dz) : [0, 0, 0]; };
  Object.defineProperty(arr, 0, { get: () => at()[0], enumerable: true });
  Object.defineProperty(arr, 1, { get: () => at()[2], enumerable: true });
  return arr;
}
/** A live height for a spot aboard (its floor in the world). */
export const liveY = (name: string): number => GAMMER_BASE + (SPOTS[name]?.[1] ?? 0);

/** Whether a world point is over her (inside her reach) at a pose; for the quick tests before the exact ones. */
export const nearGammer = (p: GammerPose, x: number, z: number, pad = 0): boolean => Math.hypot(x - p.x, z - p.z) < GAMMER_REACH + pad;
