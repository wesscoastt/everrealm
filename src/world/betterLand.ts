import { fbm2, smoothstep } from './noise';
import { BUGGY_ROUND, CLUB, ESTATE, HOLES, holeLine, LAKE, MOAT, offLine, ringOff } from './oldMoneyPlan';

// MUCH BETTER's own ground (docs/MUCH_BETTER.md): a flat town on a round island, with a hill at the north end of it to put the name
// on. serra.ts asks for heights here.

export const MB = { x: 3640, z: 5480, y: 18 };
/** The Hill: the middle of it, how wide and deep it goes, and how high. */
export const MB_HILL = { u: 0, v: -98, ru: 84, rv: 40, h: 13 };
/** The Castle's rock (world/overmuch.ts), behind the name on the Hill: the middle of its flat top, how far that goes, and how high it is. */
export const OVER = { u: -9, v: -226, ru: 78, rv: 78, y: 52 };
/** The grand road up to it: straight up from the top roundabout, through the gap in the name. */
export const AVENUE = { u: -9, half: 4, v0: -52, v1: -148 };
export const avenueY = (v: number): number => MB.y + (OVER.y - MB.y) * Math.max(0, Math.min(1, (AVENUE.v0 - v) / (AVENUE.v0 - AVENUE.v1)));
/** The flat place let into the Hill for Peony Grace's house. */
export const MB_PAD = { u: -52, v: -74, r: 13, y: MB.y + 7 };

export const nearBetter = (x: number, z: number) => x > MB.x - 385 && x < MB.x + 190 && z > MB.z - 400 && z < MB.z + 190;

/** The Castle's rock, and the road up it, over whatever the town's ground was going to be. */
export function betterGround(x: number, z: number, h0: number): number {
  if (!nearBetter(x, z)) return h0;
  const u = x - MB.x, v = z - MB.z; let h = townGround(x, z, h0); if (v > AVENUE.v0 + 2 || Math.abs(u - OVER.u) > 160) return h;
  const n = fbm2(x / 30, z / 30, 2, 9321) - 0.5, q = (Math.abs((u - OVER.u) / OVER.ru) ** 6 + Math.abs((v - OVER.v) / OVER.rv) ** 6) ** (1 / 6), out = (q - 1) * 78 - Math.max(0, n) * 5;
  // flat on top; then crags, in shelves, down to a bit of beach; then the sea
  if (out <= 0) return OVER.y; const crag = (fbm2(x / 9, z / 9, 2, 9322) - 0.5) * 9 * Math.min(1, out / 5), r = OVER.y - out * 1.45 + crag, foot = 18 - (out - 23) * 0.36; h = Math.max(h, out < 23 ? Math.max(foot, r) : foot > 8 ? foot : 0);
  const a = Math.abs(u - AVENUE.u), w = AVENUE.half + 1.5; if (a < w + 9 && v <= AVENUE.v0 + 2) h += (avenueY(v) - h) * (1 - smoothstep(w, w + 9, a));
  return h;
}

function townGround(x: number, z: number, h0: number): number {
  const u = x - MB.x, v = z - MB.z, d = Math.hypot(u, v), n = fbm2(x / 34, z / 34, 2, 9301) - 0.5;
  // the quay on the south side, and deep water off it for the packet
  if (Math.abs(u) < 30 && v > 96 && v <= 131) return MB.y;
  if (Math.abs(u) < 34 && v > 131) return Math.min(h0, 7 + Math.max(0, Math.abs(u) - 30));
  const shore = 140 + n * 16, est = estateGround(u, v, x, z, n);
  if (est !== null) return est;
  if (d >= shore) { const h = 17 - (d - shore) * 0.42; return h > 9 ? h : Math.min(h0, 9); }
  let h = MB.y - 1.6 * smoothstep(shore - 16, shore, d);
  const q = Math.hypot((u - MB_HILL.u) / MB_HILL.ru, (v - MB_HILL.v) / MB_HILL.rv);
  if (q < 1) h += MB_HILL.h * Math.cos(q * Math.PI / 2) ** 1.1;
  const p = Math.hypot(u - MB_PAD.u, v - MB_PAD.v);
  if (p < MB_PAD.r + 7) h += (MB_PAD.y - h) * (1 - smoothstep(MB_PAD.r, MB_PAD.r + 7, p));
  return h;
}

/** Old Money's half: flat lawns for the houses, a lake, a moat, and a golf course with as many bumps in it as were paid for. Null: not on it. */
function estateGround(u: number, v: number, x: number, z: number, n: number): number | null {
  if (u > -118) return null;
  const E = ESTATE, q = (Math.abs((u - E.u) / E.ru) ** 3 + Math.abs((v - E.v) / E.rv) ** 3) ** (1 / 3), neck = u > -152 && Math.abs(v - 20) < 21 + n * 8, out = (q - 1 - n * 0.07) * 104;
  if (out >= 0 && !neck) { if (Math.hypot(u, v) < 156) return null; const h = 17 - out * 0.42; return h > 9 ? h : null; }
  const lawn = MB.y - (neck ? 0 : 1.6 * smoothstep(-13, 0, out));
  // the lake, and the moat across the third
  const lake = Math.hypot((u - LAKE.u) / LAKE.ru, (v - LAKE.v) / LAKE.rv); if (lake < 1) return Math.max(LAKE.bed, MB.y - 2.6 - (1 - lake) * 14);
  const moat = Math.min(u - MOAT.u0, MOAT.u1 - u, v - MOAT.v0, MOAT.v1 - v); if (moat > 0) return Math.max(11, MB.y - 2.6 - moat * 1.1);
  if (v > 12 || neck) return lawn;
  // the course: what's mown is flat, and the rough's been given some character
  let keep = 99; for (const h of HOLES) { const o = offLine(u, v, holeLine(h)); keep = Math.min(keep, o.d - h.w - 1, Math.hypot(u - h.cup[0], v - h.cup[1]) - h.g - 2, Math.hypot(u - h.tee[0], v - h.tee[1]) - 5); for (const [a, b, r] of h.bunkers) { const k = Math.hypot(u - a, v - b); if (k < r) return MB.y - 1; keep = Math.min(keep, k - r - 1.5); } }
  keep = Math.min(keep, offLine(u, v, BUGGY_ROUND).d - 2.5, Math.abs(ringOff(u, v)) - 6, 4 + Math.max(CLUB.u0 - u, u - CLUB.u1, CLUB.v0 - v, v - CLUB.v1) - 8, -out - 8, -moat - 2, 12 - v);
  if (keep <= 0) return lawn;
  const bump = Math.max(0, fbm2(x / 15, z / 15, 2, 9307) - 0.34) * 11; return lawn + bump * smoothstep(0, 5, keep);
}
