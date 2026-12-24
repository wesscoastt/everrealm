// The Long Quiet, the Far Folk's ship, down on the east down above Stair (docs/CONTINENT3.md "The elves"; the
// main story's Act VII, data/content/actSeven.ts). Nothing the realm builds looks like it: a long keel hall vaulted
// like the inside of a shell, ribs standing out of it, light moving through its walls, and its halls grown off
// the keel on both sides like pods on a stem, swept back toward the stern. At the stern a crest of thin vanes
// fans up and out. Her bow came down last and stands a little off the ground. She's built in bays, each a little
// less than the last, with a rib of dark polished shell at every joint, a dark keel under her, two lines of light
// running unbroken from stern to bow, and a spine along her back that rises into the crest.
//
// The landing broke one hall open: Tavet's, the second to starboard, its roof split and its shell in shards on
// the grass (chapter 55, The Landing Ground). Ammet keeps the Crossing Roll in the bow hall (chapter 56).
//
// Keel coordinates: s runs stern (-) to bow (+) along the keel, t across it, positive to starboard (the south
// side); y is the world's. Everything here is pure geometry: world/sites.ts lays the blocks.

import { B } from './blocks';
import { hash2 } from './noise';
import { LONG_QUIET } from './serra';

/** The keel's heading, radians from +x: the bow points due east (square to the blocks, so her lines run clean). */
export const LQ_ANGLE = 0;
const UX = Math.cos(LQ_ANGLE), UZ = Math.sin(LQ_ANGLE);
/** Half the keel's length, its greatest half-width and its height inside. */
export const LQ_HALF = 64, LQ_W = 9, LQ_H = 13;
/** The floor of every hall, where you stand (world y). */
export const LQ_FLOOR = 32;

/** World x, z of a point in keel coordinates. */
export function lqAt(s: number, t: number): { x: number; z: number } {
  return { x: LONG_QUIET.x + UX * s - UZ * t, z: LONG_QUIET.z + UZ * s + UX * t };
}
/** Keel coordinates of a world point. */
export function lqLocal(x: number, z: number): { s: number; t: number } {
  const dx = x - LONG_QUIET.x, dz = z - LONG_QUIET.z;
  return { s: dx * UX + dz * UZ, t: -dx * UZ + dz * UX };
}

/** How much the floor lifts toward the bow (she came down stern first). */
const lift = (s: number) => (s > 30 ? ((s - 30) / 34) ** 2 * 6 : 0);
/** Where the bays meet, out from amidships either way; a rib stands at each. */
const JOINTS = [4, 12, 20, 28, 36, 42, 48, 52, 56, 60];
const joint = (s: number) => { let j = 0; for (const q of JOINTS) if (Math.abs(s) >= q) j = q; return j; };
/** The keel hall's half-width and height at s: the same all along a bay, blunt at the stern, drawn to a point at the bow. */
function keel(s: number): { w: number; h: number; f: number } {
  const k = Math.min(1, joint(s) / LQ_HALF), q = Math.max(0, 1 - k * k);
  const p = q ** (s > 0 ? 0.62 : 0.4);
  return { w: Math.max(2, Math.round(LQ_W * p)), h: Math.max(3.5, LQ_H * p), f: LQ_FLOOR + Math.round(lift(s)) };
}
/** The hull's cross-section: a vault with square shoulders (t across it, w half its width, h its height). */
const vault = (t: number, w: number, h: number) => h * Math.max(0, 1 - (Math.abs(t) / w) ** 2.4) ** (1 / 2.4);
/** The spine down her back, blocks above the crown: low at the bow, rising toward the crest. */
const spine = (s: number) => (s > 44 ? 0 : s > 6 ? 1 : s > -28 ? 2 : 3);
/** Her colours by the height above her floor: dark at the keel, and two lines of light. */
const course = (dy: number, high: number): B => (dy === 2 || dy === high ? B.LitAbalone : dy < 2 ? B.Abalone : B.ShipShell);

export interface LqHall {
  id: 'roll' | 'tavet' | 'green' | 'sleep' | 'wells' | 'stores';
  /** What it's called aboard, plainly. */
  name: string;
  /** Where it leaves the keel, and to which side (1 starboard, -1 port). */
  s: number;
  side: 1 | -1;
  /** Half-length along the hall, half-width, height. */
  a: number;
  b: number;
  c: number;
  broken?: boolean;
}

/** The six halls, stern to bow. */
export const LQ_HALLS: LqHall[] = [
  { id: 'stores', name: 'The stores', s: -38, side: -1, a: 10, b: 7, c: 9 },
  { id: 'sleep', name: 'The sleepers\' hall', s: -30, side: 1, a: 12, b: 7.5, c: 10 },
  { id: 'wells', name: 'The wells', s: -10, side: -1, a: 11, b: 7, c: 9.5 },
  { id: 'tavet', name: 'Tavet\'s hall', s: -2, side: 1, a: 12, b: 8, c: 10.5, broken: true },
  { id: 'green', name: 'The green hall', s: 18, side: -1, a: 11, b: 7.5, c: 10 },
  { id: 'roll', name: 'The bow hall, where the Crossing Roll is', s: 22, side: 1, a: 10.5, b: 7, c: 10 },
];

/** A hall's middle (world), the way it points out from the keel, and its floor. */
export function lqHall(id: LqHall['id']): { x: number; z: number; y: number; dx: number; dz: number; hall: LqHall } {
  const h = LQ_HALLS.find((q) => q.id === id)!;
  const g = hallGeo(h);
  return { x: g.cx, z: g.cz, y: LQ_FLOOR, dx: g.vx, dz: g.vz, hall: h };
}

/** Swept back toward the stern as they leave the keel: the hall's axis in keel terms, and its middle. */
function hallGeo(h: LqHall) {
  const va = -0.5, vt = h.side * 0.87; // (s, t) of the hall's axis
  const from = keel(h.s).w;
  const ms = h.s + va * (from + h.a - 1), mt = vt * (from + h.a - 1);
  const c = lqAt(ms, mt), o = lqAt(0, 0), d = lqAt(va, vt);
  return { ms, mt, va, vt, cx: c.x, cz: c.z, vx: d.x - o.x, vz: d.z - o.z, from };
}

/** The doorway from the keel into a hall, where the two shells meet: its half-width and height. */
const DOOR_W = 2.4, DOOR_H = 4.6;

/** Inside the keel hall (under its vault, over its floor)? */
function inKeel(s: number, t: number, y: number): boolean {
  if (Math.abs(s) >= LQ_HALF) return false;
  const K = keel(s), wI = K.w - 1.25, hI = K.h - 1.25;
  if (wI <= 0.8 || Math.abs(t) >= wI) return false;
  return y >= K.f && y < K.f + vault(t, wI, hI);
}

/** Ground the ship stands on, as axis-aligned boxes close round the keel and each hall (no trees or grass grow there). */
export function lqRects(): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  const box = (pts: { x: number; z: number }[], pad: number) => out.push([Math.floor(Math.min(...pts.map((p) => p.x)) - pad), Math.floor(Math.min(...pts.map((p) => p.z)) - pad), Math.ceil(Math.max(...pts.map((p) => p.x)) + pad), Math.ceil(Math.max(...pts.map((p) => p.z)) + pad)]);
  for (let s = -LQ_HALF - 16; s < LQ_HALF; s += 16) box([lqAt(s, -LQ_W - 2), lqAt(s, LQ_W + 2), lqAt(s + 16, -LQ_W - 2), lqAt(s + 16, LQ_W + 2)], 1);
  for (const h of LQ_HALLS) {
    const g = hallGeo(h), pts: { x: number; z: number }[] = [];
    for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) pts.push(lqAt(g.ms + g.va * a * (h.a + 1) - g.vt * b * (h.b + 1), g.mt + g.vt * a * (h.a + 1) + g.va * b * (h.b + 1)));
    box(pts, h.broken ? 7 : 1);
  }
  return out;
}

type Put = (x: number, y: number, z: number, b: B) => void;

/**
 * Lay the ship. `ground(x, z)` is the standing height there; `set` writes a block. Air is written only where the
 * land was solid (inside the ship below the ground's top), so the plan stays light.
 */
export function buildLongQuiet(set: Put, ground: (x: number, z: number) => number, without?: LqHall['id']): { x0: number; z0: number; x1: number; z1: number } {
  const all = LQ_HALLS.map((h) => ({ h, g: hallGeo(h) })), halls = all.filter(({ h }) => h.id !== without);
  // the bounds: the keel and the halls' far ends, with room for the vanes and the shards
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  const grow = (s: number, t: number) => { const p = lqAt(s, t); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); };
  for (const [s, t] of [[-LQ_HALF - 18, -16], [-LQ_HALF - 18, 16], [LQ_HALF + 2, -12], [LQ_HALF + 2, 12]]) grow(s, t);
  for (const { g, h } of all) { grow(g.ms + g.va * (h.a + 6), g.mt + g.vt * (h.a + 6)); grow(g.ms - h.b - 4, g.mt); grow(g.ms + h.b + 4, g.mt); }
  x0 = Math.floor(x0); z0 = Math.floor(z0); x1 = Math.ceil(x1); z1 = Math.ceil(z1);

  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    const { s, t } = lqLocal(x + 0.5, z + 0.5);
    const top = ground(x, z); // the standing height: the land's top block is top - 1
    let lo = Infinity, hi = -Infinity;
    const cells = new Map<number, B>();
    const air = new Set<number>();
    const solid = (y: number, b: B) => { const was = cells.get(y); if (was === undefined || rank(b) > rank(was)) cells.set(y, b); lo = Math.min(lo, y); hi = Math.max(hi, y); };

    // ---- The keel hall
    if (Math.abs(s) < LQ_HALF) {
      const K = keel(s), rib = ribAt(s), cap = Math.abs(s) > LQ_HALF - 1, high = Math.round(K.h * 0.62);
      const wO = K.w + (rib ? 1 : 0), hO = K.h + (rib ? 1 : 0);
      const wI = cap ? 0 : K.w - 1.25, hI = K.h - 1.25 - (rib ? 0.8 : 0);
      if (Math.abs(t) < wO && wO > 0.6) {
        const yO = K.f + vault(t, wO, hO);
        const inside = Math.abs(t) < wI && wI > 0.8;
        const yI = inside ? K.f + vault(t, wI, hI) : K.f;
        // the hull under the floor: a shallow belly, seen only where the bow stands up off the down
        const belly = K.f - 1 - Math.floor(3 * Math.sqrt(Math.max(0, 1 - (t / wO) ** 2)));
        for (let y = belly; y < K.f; y++) solid(y, B.Abalone);
        for (let y = inside ? Math.ceil(yI) : K.f; y <= Math.floor(yO); y++) solid(y, rib ? B.Abalone : course(y - K.f, high));
        // the spine, a pair of blocks wide, with a line of light let into the top of it
        if (Math.abs(t) < 1) for (let k = 1; k <= spine(s) + (rib ? 1 : 0); k++) solid(Math.floor(yO) + k, B.Abalone);
        if (inside) for (let y = K.f; y < Math.ceil(yI); y++) air.add(y);
        // the floor: shell, with a line of light down the middle of the keel
        if (inside) solid(K.f - 1, Math.abs(t) < 0.7 && !rib ? B.LitShell : B.ShipShell);
      }
      // the way in at the stern: a doorway cut through her end, with light round it
      if (s < -LQ_HALF + 3) {
        if (Math.abs(t) < 2) for (let y = K.f; y < K.f + 4; y++) { cells.delete(y); air.add(y); }
        else if (cap && Math.abs(t) < 3) for (let y = K.f; y < K.f + 4; y++) solid(y, B.LitAbalone);
      }
    }

    // ---- The halls, and the passages into them
    for (const { h, g } of halls) {
      // into the hall's own frame: along its axis (pa), across (pb)
      const ds = s - g.ms, dt = t - g.mt;
      const pa = ds * g.va + dt * g.vt, pb = -ds * g.vt + dt * g.va;
      if (Math.abs(pa) > h.a + 2 || Math.abs(pb) > h.b + 2) {
        // only the passage reaches beyond: check it below
      } else {
        const rib = Math.abs(pa) < 0.6;
        const aO = h.a + (rib ? 0.7 : 0), bO = h.b + (rib ? 0.7 : 0), cO = h.c + (rib ? 0.7 : 0);
        const ring = 1 - (pa / aO) ** 2 - (pb / bO) ** 2;
        if (ring > 0) {
          const yO = LQ_FLOOR + cO * Math.sqrt(ring);
          const aI = h.a - 1.25, bI = h.b - 1.25, cI = h.c - 1.25;
          const ringI = 1 - (pa / aI) ** 2 - (pb / bI) ** 2;
          const yI = ringI > 0 ? LQ_FLOOR + cI * Math.sqrt(ringI) : LQ_FLOOR;
          for (let y = LQ_FLOOR - 2; y < LQ_FLOOR; y++) solid(y, B.Abalone);
          for (let y = ringI > 0 ? Math.ceil(yI) : LQ_FLOOR; y <= Math.floor(yO); y++) {
            const u = (y - LQ_FLOOR) / cO;
            if (h.broken && cracked(pa, pb, u, h)) { if (y < top) air.add(y); continue; }
            if (inKeel(s, t, y)) continue; // where the hall runs into the keel, the keel's hall is open to it
            // the Crossing Roll: the bow hall's far wall, grown with lines of light, a name to a stretch (chapter 56)
            const dy = y - LQ_FLOOR;
            const roll = h.id === 'roll' && pa > h.a * 0.45 && dy >= 1 && dy <= 9 && dy % 2 === 1 && hash2(Math.floor((pb + 40) / 1.6), dy, 6121) < 0.8;
            // (a hall's light runs right round it, at knee height and over your head)
            solid(y, roll ? B.RollShell : rib ? B.Abalone : course(dy, 6));
          }
          if (ringI > 0) { for (let y = LQ_FLOOR; y < Math.ceil(yI); y++) air.add(y); solid(LQ_FLOOR - 1, B.ShipShell); }
        }
      }
      // the doorway, where the hall's shell and the keel's meet: an arch cut through both, along the hall's axis
      const along = (s - h.s) * g.va + t * g.vt, across = -(s - h.s) * g.vt + t * g.va;
      if (along > g.from * 0.55 && along < g.from * 1.2 + 2.5 && Math.abs(across) < DOOR_W) {
        const yD = LQ_FLOOR + DOOR_H * Math.sqrt(1 - (across / DOOR_W) ** 2);
        for (let y = LQ_FLOOR; y < yD; y++) { air.add(y); cells.delete(y); }
      }
    }

    // ---- The vanes at the stern: a crest of thin blades fanning up and out over the way in
    for (let i = 0; i < 7; i++) {
      const th = (i - 3) * 0.36, len = 17 - Math.abs(i - 3) * 1.6;
      // each blade runs from the stern's crown back and up: test the column against its line
      const sx = -LQ_HALF + 8, tx = 0;
      const ex = sx - len * 0.55, et = tx + Math.sin(th) * len;
      const vx = ex - sx, vt = et - tx, L2 = vx * vx + vt * vt;
      const k = Math.max(0, Math.min(1, ((s - sx) * vx + (t - tx) * vt) / L2));
      const d = Math.hypot(s - (sx + vx * k), t - (tx + vt * k));
      if (d < 0.75) {
        const y0 = LQ_FLOOR + 5 + k * len * Math.cos(th) * 0.8;
        const thick = 1.5 + (1 - k) * 2.5; // deep at the root, a fin's edge at the tip
        for (let y = Math.floor(y0 - thick); y <= Math.floor(y0); y++) solid(y, k > 0.3 && y === Math.floor(y0) ? B.LitAbalone : B.Abalone);
      }
    }

    // ---- Shards off the broken hall, on the grass round it
    const tav = halls.find((q) => q.h.broken);
    if (tav) {
      const ds = s - tav.g.ms, dt = t - tav.g.mt;
      const pa = ds * tav.g.va + dt * tav.g.vt, pb = -ds * tav.g.vt + dt * tav.g.va;
      const e = (pa / tav.h.a) ** 2 + (pb / tav.h.b) ** 2;
      if (e > 1.15 && e < 3.2 && pb * tav.h.side > -4 && cells.size === 0) {
        const r = hash2(x, z, 6101);
        if (r < 0.07) { solid(top, B.ShipShell); if (r < 0.025) solid(top + 1, r < 0.012 ? B.LitAbalone : B.Abalone); }
      }
    }

    // ---- Lay the column: shell where it is, air where the land was solid inside her, and the land under her floor
    //      filled up to it where the down dips (so she sits on it, not over a gap)
    for (const [y, b] of cells) set(x, y, z, b);
    for (const y of air) if (y < top && !cells.has(y)) set(x, y, z, B.Air);
    if (cells.size && lo < Infinity) {
      const floorish = lo;
      for (let y = top; y < floorish; y++) if (floorish - top < 4) set(x, y, z, B.ShipShell);
    }
    void hi;
  }
  return { x0, z0, x1, z1 };
}

/** A rib stands at every joint. */
function ribAt(s: number): boolean { const j = joint(s); return j > 0 && Math.abs(s) < j + 1; }

/** Where the landing split Tavet's hall: a ragged hole through its outer shoulder and crown, toward the bow. */
function cracked(pa: number, pb: number, u: number, h: LqHall): boolean {
  if (u < 0.3) return false;
  const out = pb * h.side; // positive on the hall's outer side
  const n = hash2(Math.floor(pa * 0.7), Math.floor(pb * 0.7), 6107) * 0.35 + hash2(Math.floor(pa), Math.floor(u * 8), 6108) * 0.2;
  return out > 0.6 + n * 2.6 - u * 2 && pa > -h.a * 0.4 - n * 3 && pa < h.a * 0.55 + n * 3 && u > 0.42 - n * 0.25;
}

/** Shell wins over air; a rib over plain shell; light over both, but not over a rib. */
function rank(b: B): number {
  return b === B.Abalone ? 3 : b === B.LitAbalone || b === B.LitShell || b === B.RollShell ? 2 : b === B.ShipShell ? 1 : 0;
}

/**
 * What changes on the down when the Far Folk sell the broken hall (chapter 67, The Corvo Make an Offer) and the carts take
 * it away: every block of it gone, the keel's side closed up behind it, and bare earth in the shape of it. By cell.
 */
export function brokenHallSold(ground: (x: number, z: number) => number): [number, number, number, B][] {
  const lay = (without?: LqHall['id']) => { const m = new Map<string, B>(); buildLongQuiet((x, y, z, b) => m.set(x + ',' + y + ',' + z, b), ground, without); return m; };
  const was = lay(), now = lay('tavet'), out: [number, number, number, B][] = [];
  for (const k of new Set([...was.keys(), ...now.keys()])) {
    const b = now.get(k); if (b === was.get(k)) continue;
    const [x, y, z] = k.split(',').map(Number), top = ground(x, z);
    out.push([x, y, z, b ?? (y >= top ? B.Air : B.Dirt)]);
  }
  return out;
}
