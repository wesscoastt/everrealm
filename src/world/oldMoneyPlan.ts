import { MB } from './betterLand';

// OLD MONEY (est. last Tuesday): the estate on the west lobe of Much Better's island (docs/MUCH_BETTER.md). Where everything in it is, in the
// town's own blocks (u east and v south of the town's middle): the lake, the road round it, the houses, and the five holes. The land
// (betterLand.ts), the builder (oldMoney.ts), the golf (game/Golf.ts) and the buggies (game/Buggies.ts) all read this.

export type UV = [u: number, v: number];
/** A lie on the course: the tee, the corners the mown grass turns at, and the hole. */
export interface Hole { n: number; par: number; name: string; says: string; tee: UV; via: UV[]; cup: UV; /** Half the width of the mown grass. */ w: number; /** The green's radius. */ g: number; bunkers: [u: number, v: number, r: number][] }
export const HOLES: Hole[] = [
  { n: 1, par: 3, name: 'The Handshake', says: 'Straight. It’s the last one that is', tee: [-178, 1], via: [], cup: [-240, -3], w: 6, g: 7, bunkers: [[-229, -10.5, 3.2], [-230, 5.5, 2.8]] },
  { n: 2, par: 4, name: 'The Long Lunch', says: 'Bears right at the cheese', tee: [-258, 2], via: [[-298, -18]], cup: [-304, -74], w: 7, g: 7, bunkers: [[-311, -20, 3.6], [-294, -66, 3], [-313.5, -64, 2.4]] },
  { n: 3, par: 3, name: 'The Moat', says: 'Every ball in it was somebody’s last', tee: [-296, -94], via: [], cup: [-232, -98], w: 6, g: 7.5, bunkers: [[-222, -104, 3]] },
  { n: 4, par: 3, name: 'The Ruin', says: 'It was built like that. It was extra', tee: [-218, -102], via: [], cup: [-170, -72], w: 6, g: 7, bunkers: [[-184, -71, 2.8]] },
  { n: 5, par: 4, name: 'The Overdraft', says: 'You can see the bar from here', tee: [-160, -58], via: [[-208, -34]], cup: [-264, -40], w: 7, g: 7.5, bunkers: [[-212, -47, 3.4], [-250, -33, 3], [-256, -50, 2.8]] },
];
/** The way a buggy goes round the course: past every green and every tee, over the moat by the bridge, and home. */
export const BUGGY_ROUND: UV[] = [[-200, 6], [-218, 7], [-226, 10.5], [-244, 10.5], [-254, 7], [-264, 2], [-290, -13], [-299, -22], [-303, -44], [-302, -57], [-296, -68], [-294, -80], [-289, -88], [-278, -88], [-252, -88], [-232, -87], [-222, -93], [-213, -96], [-200, -88], [-192, -76], [-187, -62], [-176, -54], [-168, -50], [-190, -42], [-208, -35], [-232, -36], [-240, -34], [-240, -24], [-224, -14], [-206, -6], [-196, -2]];
/** Where you can rent one: the sheds by the clubhouse, the west roundabout, Arrivals, and the Castle's courtyard. Which way each one's parked. */
export const BUGGY_STANDS = [{ u: -138.5, v: 12.6, y: 18, yaw: 0 }, { u: -107, v: 12.6, y: 18, yaw: 0 }, { u: 21, v: 91.5, y: 18, yaw: -Math.PI / 2 }, { u: 33, v: -191.4, y: 52, yaw: 0 }];
/** The moat across the third. */
export const MOAT = { u0: -276, u1: -254, v0: -112, v1: -84 };
/** The lake the houses are round. It’s private. So’s the water in it. */
export const LAKE = { u: -230, v: 60, ru: 26, rv: 14, bed: 10 };
/** The road round it, as a rounded oblong, and the road in from the town. */
export const RING = { u0: -288, u1: -172, v0: 20, v1: 102, r: 24, half: 3 };
export const GATE = { u: -126, v: 20 };
export const CLUB = { u0: -170, u1: -149, v0: -8, v1: 9 };
/** The ground the whole estate stands on. */
export const ESTATE = { u: -236, v: -2, ru: 98, rv: 122 };
export const inEstate = (x: number, z: number): boolean => { const u = x - MB.x, v = z - MB.z; return u > -340 && u < -118 && v > -130 && v < 130; };

/** How far a point is from a line of points, and how far along it the nearest place is. */
export function offLine(u: number, v: number, pts: UV[]): { d: number; s: number } {
  let best = 1e9, at = 0, run = 0; for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / (L * L))), d = Math.hypot(u - ax - dx * t, v - ay - dy * t); if (d < best) { best = d; at = run + t * L; } run += L; } return { d: best, s: at };
}
export const holeLine = (h: Hole): UV[] => [h.tee, ...h.via, h.cup];
/** How far outside the ring road's own line a point is (under nothing: inside it). */
export function ringOff(u: number, v: number): number {
  const R = RING, cu = (R.u0 + R.u1) / 2, cv = (R.v0 + R.v1) / 2, a = Math.max(0, Math.abs(u - cu) - ((R.u1 - R.u0) / 2 - R.r)), b = Math.max(0, Math.abs(v - cv) - ((R.v1 - R.v0) / 2 - R.r)), inside = Math.max(Math.abs(u - cu) - (R.u1 - R.u0) / 2, Math.abs(v - cv) - (R.v1 - R.v0) / 2);
  return a > 0 && b > 0 ? Math.hypot(a, b) - R.r : inside;
}
/** What's underfoot on the course: how a ball lies, rolls and is hit (game/Golf.ts). */
export type Lie = 'tee' | 'fairway' | 'green' | 'rough' | 'sand' | 'water' | 'road';
export function lieAt(u: number, v: number): Lie {
  const lake = Math.hypot((u - LAKE.u) / LAKE.ru, (v - LAKE.v) / LAKE.rv) < 1, M = MOAT, moat = u > M.u0 && u < M.u1 && v > M.v0 && v < M.v1;
  if (lake || moat) return 'water';
  for (const h of HOLES) { if (Math.hypot(u - h.cup[0], v - h.cup[1]) < h.g) return 'green'; for (const [a, b, r] of h.bunkers) if (Math.hypot(u - a, v - b) < r) return 'sand'; if (Math.abs(u - h.tee[0]) < 3 && Math.abs(v - h.tee[1]) < 3) return 'tee'; }
  for (const h of HOLES) { const q = offLine(u, v, holeLine(h)); if (q.d < h.w && q.s > 9) return 'fairway'; }
  return Math.abs(ringOff(u, v)) <= RING.half ? 'road' : 'rough';
}
