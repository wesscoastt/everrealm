import { B } from './blocks';
import { AVENUE, avenueY, MB, OVER } from './betterLand';
import { townKit, type PropIn } from './betterKit';
import { hash2 } from './noise';

// THE CASTLE, Much Better (docs/MUCH_BETTER.md; owner 2027-01-01: "needs to be bigger"). It stands on its own rock behind the name on the Hill,
// and you can see it from everywhere in the town, which is what it's for: white walls twelve high, a gate you could sail a ship through, and a
// keep with a spire on it that the weather goes round. Nearly all of it is the visit. The King and Queen live in three rooms at the top, because
// the rest's too dear to heat.

const X = MB.x, Z = MB.z, P = OVER.y, CU = OVER.u;
/** The great keep: its floor, its walls, and the tower on top of it. */
export const KEEP = { u0: CU - 34, u1: CU + 34, v0: -276, v1: -228, y: P + 3, h: 25 };
export const SPIRE = { u0: CU - 11, u1: CU + 11, v0: -263, v1: -241, y: KEEP.y + KEEP.h + 1, floors: 5 };
/** Where the King sits, who's being served, and where the two of them really live. */
export const THRONE = { u: CU + 0.5, v: -262.4, y: KEEP.y + 2 };
export const FLAT = { y: SPIRE.y };
const TOP = 110;

export function buildOvermuch(ground: (x: number, z: number) => number, set: (x: number, y: number, z: number, b: number) => void, prop: (p: PropIn) => void, far?: (q: { x: number; y: number; z: number; w: number; h: number; d: number; color: string; cone?: boolean }) => void): void {
  /** How it looks from the town, before you're close enough for the real one: the blocks of it, and its pointed hats. */
  const seen = (u0: number, u1: number, v0: number, v1: number, y0: number, y1: number) => far?.({ x: X + (u0 + u1 + 1) / 2, y: (y0 + y1) / 2, z: Z + (v0 + v1 + 1) / 2, w: u1 - u0 + 1, h: y1 - y0, d: v1 - v0 + 1, color: '#e6e2d6' });
  const hat = (u: number, v: number, r: number, y: number, h: number, mat: string) => far?.({ x: X + u + 0.5, y: y + h / 2, z: Z + v + 0.5, w: r * 2, h, d: r * 2, color: mat === 'red' ? '#8a2f24' : '#2c3138', cone: true });
  const k = townKit((x, y, z, b) => { if (y <= TOP) set(x, y, z, b); }, prop), { E, W, S, N, at, box, put, furn, lamp, light, sign, door, flight, fascia, crown, pool } = k;
  const gy = (u: number, v: number) => ground(X + u, Z + v), STEPS = B.Marble;
  const banner = (u: number, y: number, v: number, ry: number, kind = 'corvo') => put({ t: 'banner', u, y, v, ry, kind } as never);

  // ---------------------------------------------------------------- Towers: round, banded, flared out at the top like a chess piece
  const tower = (u: number, v: number, r: number, y0: number, y1: number, tall: number, q: { mat?: string; every?: number; foot?: number; solid?: boolean } = {}) => {
    const R = Math.ceil(r) + 1, top = Math.min(y1, TOP - 1);
    for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
      const d = Math.hypot(a, b); if (d > r + 1.45) continue; const ang = Math.atan2(b, a), dir = Math.abs(Math.sin(ang * 4)) < 1.1 / Math.max(2, r);
      for (let y = q.foot ?? y0; y < top; y++) {
        const up = top - y, rr = up <= 4 ? r + 1 : r; if (d > rr + 0.35) continue; const rim = d > rr - 1.5, f = (y - y0) % 10, win = y > y0 + 4 && up > 7 && dir && f >= 5 && f <= 7;
        at(u + a, y, v + b, rim ? (win ? B.Glass : f === 9 || up === 4 || up === 1 ? B.Ashlar : B.Lime) : q.solid || y < y0 ? B.Lime : f === 9 ? B.Floorboards : B.Air);
      }
      if (d <= r + 1.35 && d > r - 0.5 && ((Math.floor(((ang + Math.PI) / (2 * Math.PI)) * Math.round(r * 4)) & 1) === 0)) at(u + a, top, v + b, B.Lime);
    }
    seen(u - R + 1, u + R - 1, v - R + 1, v + R - 1, y0, top); if (tall) { put({ t: 'cone', u: u + 0.5, y: top, v: v + 0.5, r: r + 0.5, h: tall, mat: q.mat ?? 'slate' }); hat(u, v, r + 0.5, top, tall, q.mat ?? 'slate'); }
    return top;
  };
  /** A tall window with a point to it, in a wall that faces north or south (or, along: 'v', one that faces east or west). */
  const lancet = (c: number, half: number, y0: number, h: number, w0: number, w1: number, along: 'u' | 'v', glass = true) => {
    for (let i = -half; i <= half; i++) { const top = h - Math.round((Math.abs(i) / (half + 0.4)) ** 1.6 * half * 1.5); for (let y = 0; y < top; y++) for (let w = w0; w <= w1; w++) { const mull = i === 0 || y % 6 === 5, b = !glass ? B.Air : mull ? B.Ashlar : y > top - 5 ? B.Stained : B.Glass; if (along === 'u') at(c + i, y0 + y, w, b); else at(w, y0 + y, c + i, b); } }
  };
  /** A straight stair up the inside of a wall. */
  const stair = (u: number, v: number, du: number, dv: number, y: number, n: number, wide = 2) => { for (let i = 0; i < n; i++) for (let w = 0; w < wide; w++) { const a = u + du * i + (du ? 0 : w), b = v + dv * i + (dv ? 0 : w); for (let y1 = y; y1 <= y + i; y1++) at(a, y1, b, y1 === y + i ? B.Ashlar : B.Lime); for (let y1 = y + i + 1; y1 < y + i + 4; y1++) at(a, y1, b, B.Air); } };

  // ---------------------------------------------------------------- The grand road: straight up, through the gap in the name
  for (let v = AVENUE.v0; v >= AVENUE.v1 - 7; v--) for (let u = -7; u <= 7; u++) {
    const y = Math.round(avenueY(v)), a = Math.abs(u), top = a <= 3 ? (a === 0 && ((v % 5) + 5) % 5 < 3 ? B.Lime : B.Basalt) : a === 4 ? B.Ashlar : a <= 6 ? B.Flagstone : B.Lime, g = gy(CU + u, v); for (let q = Math.min(g, y) - 2; q < y; q++) at(CU + u, q, v, q === y - 1 ? top : B.Limestone); for (let q = y; q < Math.max(g, y) + 4; q++) at(CU + u, q, v, B.Air);
    if (a === 7) { at(CU + u, y, v, B.Lime); if (((v % 4) + 4) % 4 < 2) at(CU + u, y + 1, v, B.Lime); }
  }
  for (let v = AVENUE.v0 - 8; v > AVENUE.v1; v -= 12) for (const s of [-1, 1]) lamp(CU + 0.5 + s * 5.4, Math.round(avenueY(v)), v, 7, s > 0 ? W : E);
  sign(CU + 6.6, AVENUE.v0 + 1.4, S, 'THE CASTLE\nStraight up\nYou can’t miss it'); sign(CU - 5, -98, S, 'HALFWAY\nIt’s not getting smaller', Math.round(avenueY(-98))); sign(CU + 5.8, -126, S, 'NEARLY THERE\nEverybody says that', Math.round(avenueY(-126)));

  // ---------------------------------------------------------------- The top of the rock: lawns in stripes, and a moat across the front
  for (let v = -302; v <= -149; v++) for (let u = CU - 77; u <= CU + 77; u++) { if (gy(u, v) !== P) continue; at(u, P - 1, v, (Math.floor((u + v + 1000) / 4) & 1) ? B.Fairway : B.FairwayDark); for (let y = P; y < P + 3; y++) at(u, y, v, B.Air); }
  box(CU - 66, CU + 66, P - 1, P - 1, -162, -154, B.Ashlar); box(CU - 65, CU + 65, P - 5, P - 5, -161, -155, B.Mosaic); box(CU - 65, CU + 65, P - 4, P - 2, -161, -155, B.Water); box(CU - 65, CU + 65, P - 1, P - 1, -161, -155, B.Air);
  box(CU - 4, CU + 4, P - 1, P - 1, -163, -153, B.DarkPlanks); for (const s of [-5, 5]) { box(CU + s, CU + s, P - 1, P, -163, -153, B.OakLog); for (let i = 0; i <= 9; i++) at(CU + s, P + 1 + Math.round(i * 0.9), -154 - i, B.PipeIron); } sign(CU + 8, -152.4, S, 'MOAT\nNot a bin', P); sign(CU - 8, -152.4, S, 'THE CASTLE\nOpen ten till four\nKnights half price', P);

  // ---------------------------------------------------------------- The curtain wall: twelve high and three thick, and you can walk round the top of it
  const C = { u0: CU - 60, u1: CU + 60, v0: -288, v1: -168 }, H = 12;
  for (let v = C.v0; v <= C.v1; v++) for (let u = C.u0; u <= C.u1; u++) {
    const e = Math.min(u - C.u0, C.u1 - u, v - C.v0, C.v1 - v); if (e > 3) continue; const i = e === u - C.u0 || e === C.u1 - u ? v : u;
    for (let y = P - 1; y < P + H; y++) at(u, y, v, y === P + 3 || y === P + H - 1 ? B.Ashlar : e === 0 && y > P + 5 && y < P + 9 && ((i % 8) + 8) % 8 === 3 ? B.Glass : B.Lime);
    if (e === 0) { at(u, P + H, v, B.Lime); if (((i % 4) + 4) % 4 < 2) at(u, P + H + 1, v, B.Lime); }
  }
  seen(C.u0, C.u1, C.v1 - 3, C.v1, P, P + H); seen(C.u0, C.u1, C.v0, C.v0 + 3, P, P + H); seen(C.u0, C.u0 + 3, C.v0, C.v1, P, P + H); seen(C.u1 - 3, C.u1, C.v0, C.v1, P, P + H); seen(CU - 9, CU + 9, -174, -164, P, P + 24);
  for (const [u, v] of [[C.u0, C.v0], [C.u1, C.v0], [C.u0, C.v1], [C.u1, C.v1]] as const) tower(u, v, 8, P, P + 33, 20, { foot: P - 9, solid: true });
  for (const [u, v] of [[C.u0, -228], [C.u1, -228], [CU - 32, C.v1], [CU + 32, C.v1], [CU - 26, C.v0], [CU + 26, C.v0]] as const) tower(u, v, 5, P, P + 22, 13, { foot: P - 6, solid: true, mat: 'red' });
  // (the walk goes through the small towers, and you get up to it by a stair each side)
  for (const [u0, u1, v0, v1] of [[C.u0 + 1, C.u0 + 2, -240, -216], [C.u1 - 2, C.u1 - 1, -240, -216], [CU - 40, CU - 24, C.v1 - 2, C.v1 - 1], [CU + 24, CU + 40, C.v1 - 2, C.v1 - 1], [CU - 34, CU - 18, C.v0 + 1, C.v0 + 2], [CU + 18, CU + 34, C.v0 + 1, C.v0 + 2]]) box(u0, u1, P + H, P + H + 2, v0, v1, B.Air);
  stair(C.u0 + 4, -214, 0, 1, P, H); box(C.u0 + 3, C.u0 + 5, P + H - 1, P + H - 1, -202, -199, B.Ashlar); stair(C.u1 - 5, -214, 0, 1, P, H); box(C.u1 - 5, C.u1 - 3, P + H - 1, P + H - 1, -202, -199, B.Ashlar); sign(C.u0 + 6.6, -215, E, 'MIND THE GAPS\nThey’re for arrows', P); sign(C.u1 - 6, -215, W, 'WALL WALK\nIt goes all the way round\nSo will you', P);

  // ---------------------------------------------------------------- The gate
  box(CU - 9, CU + 9, P - 1, P + 23, -174, -164, B.Lime); box(CU - 9, CU + 9, P + 12, P + 12, -174, -164, B.Ashlar); box(CU - 9, CU + 9, P + 23, P + 23, -174, -164, B.Ashlar); crown(CU - 9, CU + 9, -174, -164, P + 24); lancet(CU, 4, P, 11, -174, -164, 'u', false); box(CU - 4, CU + 4, P - 1, P - 1, -174, -164, B.Flagstone);
  for (let i = -4; i <= 4; i++) for (let y = 6; y < 11; y++) if (Math.abs(i) < 3 || y < 9) at(CU + i, P + y, -166, (i + 20) % 2 || y === 8 ? B.Bars : B.Air); for (const c of [-5, 0, 5]) lancet(CU + c, 1, P + 15, 6, -164, -164, 'u');
  for (const s of [-1, 1]) { tower(CU + s * 14, -168, 7, P, P + 36, 20, { foot: P - 7 }); for (const v of [-171, -169, -167]) box(CU + s * 7, CU + s * 8, P, P + 2, v, v, B.Air); light(CU + 0.5 + s * 3.4, P + 6, -169, 10); banner(CU + 0.5 + s * 7, P + 21, -162.6, S); banner(CU + 0.5 + s * 7, P + 21, -174.4, N); } fascia(21, CU + 0.5, P + 13.4, -162.7, S); fascia(21, CU + 0.5, P + 13.4, -174.3, N);

  // ---------------------------------------------------------------- The courtyard
  box(CU - 5, CU + 5, P - 1, P - 1, -224, -175, B.Flagstone); box(CU - 3, CU + 3, P - 1, P - 1, -224, -175, B.Marble); box(CU - 44, CU + 44, P - 1, P - 1, -203, -197, B.Flagstone);
  for (let b = -11; b <= 11; b++) for (let a = -11; a <= 11; a++) { const d = Math.hypot(a, b); if (d > 11.3) continue; at(CU + a, P - 1, -200 + b, d > 6.6 ? B.Flagstone : B.Mosaic); if (d <= 6.6) { at(CU + a, P, -200 + b, d > 5.4 ? B.Marble : B.Water); if (d < 2.4) box(CU + a, CU + a, P, P + 2, -200 + b, -200 + b, B.Marble); if (d < 1.2) box(CU + a, CU + a, P + 3, P + 5, -200 + b, -200 + b, B.Fluted); } } furn('mb_founder', CU + 0.5, P + 6, -199.5, S); sign(CU + 0.5, -192.2, S, 'THE KING’S GREAT GRANDFATHER\nHe found the hill', P);
  for (const v of [-188, -212]) for (const s of [-1, 1]) { lamp(CU + 0.5 + s * 7, P, v); lamp(CU + 0.5 + s * 26, P, v + (v > -200 ? -6 : 6)); } for (const s of [-1, 1]) for (const v of [-180, -186, -216]) put({ t: 'planter', u: CU + 0.5 + s * 8.6, y: P, v, ry: 0, tint: 1 }); for (const s of [-1, 1]) for (const v of [-182, -208]) put({ t: 'palm', u: CU + s * 16 + 0.5, y: P, v: v + 0.5, h: 8 });
  // west side: the tickets and the shop. East side: where you leave a buggy
  const gift = { u0: CU - 54, u1: CU - 28, v0: -195, v1: -178 }; k.keep({ ...gift, y: P, h: 7, glass: ['e', 's', 'n'], slit: ['w'], floor: B.Terrazzo, every: 5 }); k.gap(gift.u1, gift.u1, -188, -186, 3, P); k.gap(gift.u0 + 12, gift.u0 + 14, gift.v0, gift.v0, 3, P); fascia(22, gift.u1 + 1.3, P + 5.2, -186.5, E);
  for (let i = 0; i < 3; i++) { furn('shelves', gift.u0 + 1.6, P, -192 + i * 5, E); furn('f_cupboard', gift.u0 + 7 + i * 5, P, gift.v1 - 0.6, N); furn('table', gift.u0 + 8 + i * 5, P, -187); furn('mb_gladbox', gift.u0 + 7.7 + i * 5, P + 1, -187, 0, i); } furn('counter', gift.u1 - 3, P, -192, W); furn('mb_tills', gift.u1 - 3, P + 1, -192, W); furn('throne', gift.u0 + 4, P, -180.4, E); sign(gift.u0 + 5.6, -178.6, E, 'REAL THRONES\nNot the real throne', P); for (const u of [gift.u0 + 6, gift.u0 + 18]) for (const v of [-191, -182]) light(u, P + 5, v, 12); sign(gift.u1 + 1.8, -190, E, 'EXIT\nthrough the gift shop\nAlso the entrance', P);
  box(CU + 28, CU + 54, P - 1, P - 1, -196, -178, B.Basalt); for (let i = 0; i <= 5; i++) box(CU + 29 + i * 5, CU + 29 + i * 5, P - 1, P - 1, -195, -188, B.Lime); for (const [i, c] of [[0, 2], [1, 4], [3, 0], [4, 5]] as const) furn('mb_buggy', CU + 32 + i * 5, P, -191.4, S, c); sign(CU + 42, -197.6, N, 'ROYAL PARKING\nBay 3 is the Queen’s\nShe will know', P); sign(CU + 42, -176.6, S, 'ROYAL PARKING\nFour marks an hour\nFor everybody', P); for (const u of [CU + 30, CU + 52]) lamp(u, P, -184);
  // a maze, for people who've finished too quickly
  for (let v = -222; v <= -206; v++) for (let u = CU + 30; u <= CU + 54; u++) { const a = Math.min(u - CU - 30, CU + 54 - u, v + 222, -206 - v), wall = a % 3 === 0 && a < 9; const hole = (a === 0 && Math.abs(u - CU - 42) < 1.5 && v > -210) || (a === 3 && Math.abs(v + 214) < 1.5 && u < CU + 40) || (a === 6 && Math.abs(u - CU - 42) < 1.5); if (wall && !hole) for (let y = 0; y < 3; y++) at(u, P + y, v, B.OakLeaves); else at(u, P - 1, v, B.Gravel); } sign(CU + 39, -204.6, S, 'MAZE\nIt’s only got one way\nPeople still manage', P); put({ t: 'bench', u: CU + 42.5, y: P, v: -214.5, ry: S });
  // the kitchen garden, and the hole in it
  box(CU - 54, CU - 30, P - 1, P - 1, -222, -206, B.Farmland); for (let v = -220; v <= -208; v += 4) { box(CU - 54, CU - 30, P - 1, P - 1, v + 2, v + 2, B.Gravel); for (let u = CU - 52; u <= CU - 32; u += 3) put({ t: 'bedPlants', u, y: P, v: v + 0.5 } as never); } sign(CU - 28.4, -214, E, 'THE ROYAL CABBAGES\nNo touching\nNo telling them', P);

  // ---------------------------------------------------------------- The great keep
  const K = KEEP, y0 = K.y, top = K.y + K.h;
  // a plinth, and a wide flight up to the doors
  box(K.u0 - 3, K.u1 + 3, P - 1, y0 - 1, K.v0 - 3, K.v1 + 4, B.Ashlar); for (let i = 0; i < 3; i++) box(CU - 12 - i, CU + 12 + i, P, y0 - 2 - i + 0, K.v1 + 5 + i, K.v1 + 5 + i, STEPS);
  /** The hall's two long walls: dark wood to shoulder height, a rail with lamps in it, and rose-coloured hangings between the columns. */
  const side = (v: number, f: number) => { const m = ((v % 6) + 6) % 6, hung = m === 4 || m === 5 || m === 0; return f < 4 ? B.DarkPlanks : f === 4 ? (m === 2 ? B.Glowstone : B.Brass) : hung && f > 6 && f < 18 ? (f === 7 || f === 17 ? B.Brass : B.RosePlaster) : B.Travertine; };
  for (let v = K.v0; v <= K.v1; v++) for (let u = K.u0; u <= K.u1; u++) {
    const e = Math.min(u - K.u0, K.u1 - u, v - K.v0, K.v1 - v), hall = Math.abs(u - CU) <= 16, wing = !hall && Math.abs(u - CU) > 17, wall = e < 2 || (!hall && !wing && Math.abs(u - CU) <= 17);
    at(u, y0 - 1, v, e < 2 ? B.Ashlar : hall ? B.Marble : B.Floorboards);
    for (let y = y0; y <= top; y++) { const f = y - y0, slab = f % 5 === 4; at(u, y, v, y === top || (e < 1 && (f === 12 || f === 0)) ? B.Ashlar : wall ? (e >= 1 && Math.abs(u - CU) === 17 ? side(v, f) : B.Lime) : hall ? (f === K.h - 1 ? B.DarkPlanks : B.Air) : slab ? B.Floorboards : B.Air); }
  }
  crown(K.u0, K.u1, K.v0, K.v1, top + 1); seen(K.u0, K.u1, K.v0, K.v1, y0, top + 2); seen(SPIRE.u0, SPIRE.u1, SPIRE.v0, SPIRE.v1, SPIRE.y, SPIRE.y + SPIRE.floors * 5 + 1); hat(CU, -252, 8.2, SPIRE.y + SPIRE.floors * 5 + 3, 34, 'slate');
  // windows: five great ones across the front, the wings' in rows, and the hall's own behind the throne
  for (const c of [-28, -21, 21, 28]) lancet(CU + c, 2, y0 + 3, 18, K.v1 - 1, K.v1, 'u'); for (const s of [-1, 1]) { const w0 = s < 0 ? K.u0 : K.u1 - 1; for (let v = -270; v <= -234; v += 9) lancet(v, 2, y0 + 3, 18, w0, w0 + 1, 'v'); } for (const c of [-26, -13, 0, 13, 26]) lancet(CU + c, 3, y0 + 4, 17, K.v0, K.v0 + 1, 'u');
  // the doors, and a rose of glass over them
  lancet(CU, 4, y0, 12, K.v1 - 1, K.v1, 'u', false); for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const d = Math.hypot(a, b); if (d > 5.4) continue; const ang = Math.atan2(b, a), m = Math.abs(Math.sin(ang * 4)) < 0.28 && d > 1.4; box(CU + a, CU + a, y0 + 18 + b, y0 + 18 + b, K.v1 - 1, K.v1, d > 4.6 || m ? B.Ashlar : d < 1.5 ? B.Glass : B.Stained); }
  for (const s of [-1, 1]) { tower(CU + s * 11, K.v1 + 1, 3.6, y0, top + 13, 14, { foot: P - 1, solid: true }); banner(CU + 0.5 + s * 7, y0 + 13, K.v1 + 1.4, S); banner(CU + 0.5 + s * 24.5, y0 + 20, K.v1 + 1.4, S); }
  for (const [u, v] of [[K.u0, K.v0], [K.u1, K.v0], [K.u0, K.v1], [K.u1, K.v1]] as const) tower(u, v, 7, y0, top + 18, 22, { foot: P - 1, solid: true });

  // the great hall: columns, a carpet a long way long, and a throne you're asked to keep back from
  for (const s of [-1, 1]) for (let v = -262; v <= -232; v += 6) { const u = CU + s * 11; box(u - 1, u + 1, y0, y0, v - 1, v + 1, B.Ashlar); box(u, u, y0 + 1, y0 + K.h - 4, v, v, B.Fluted); box(u - 1, u + 1, y0 + K.h - 3, y0 + K.h - 2, v - 1, v + 1, B.Ashlar); banner(u - s * 0.6 + 0.5, y0 + 15, v + 0.5, s > 0 ? W : E); light(u - s * 2 + 0.5, y0 + 6, v + 0.5, 11); at(u - s, y0 + 5, v, B.Brass); at(u + s, y0 + 5, v, B.Brass); at(u, y0 + 5, v - 1, B.Glowstone); at(u, y0 + 5, v + 1, B.Glowstone); light(CU + 0.5, y0 + 16, v + 0.5, 14); }
  for (let v = -266; v <= K.v1; v++) for (let u = CU - 2; u <= CU + 2; u++) at(u, y0 - 1, v, Math.abs(u - CU) === 2 ? B.Brass : B.BrickPave); box(CU - 8, CU + 8, y0, y0, -266, -259, B.Marble); box(CU - 5, CU + 5, y0 + 1, y0 + 1, -266, -261, B.Marble); for (let v = -266; v <= -259; v++) box(CU - 1, CU + 1, v > -261 ? y0 : y0 + 1, v > -261 ? y0 : y0 + 1, v, v, B.BrickPave);
  // three great lamps on chains
  for (const v of [-236, -247, -258]) { const y = y0 + 13; box(CU, CU, y + 1, y0 + K.h - 2, v, v, B.PipeIron); for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const d = Math.hypot(a, b); if (Math.abs(d - 3.7) < 0.55) { at(CU + a, y, v + b, B.Brass); if ((a + b) % 2 === 0) at(CU + a, y + 1, v + b, B.Glowstone); } else if ((a === 0 || b === 0) && d < 3.7) at(CU + a, y, v + b, B.PipeIron); } light(CU + 0.5, y - 1.4, v + 0.5, 30, '#ffd9a0'); }
  furn('throne', THRONE.u, THRONE.y, THRONE.v, S); furn('throne', THRONE.u + 2.6, THRONE.y, THRONE.v - 0.4, S); for (const s of [-1, 1]) { furn('f_candelabra', THRONE.u + s * 5, THRONE.y - 1, -259.6, S); for (let i = 0; i < 4; i++) furn('mb_rope', CU + 0.5 + s * 3.4, y0, -255 + i * 4, E); } sign(CU + 5.4, -255.6, S, 'NOW SERVING\n14', y0); sign(CU - 5, -234, S, 'PLEASE TAKE A NUMBER\nThen please take a seat\nThere aren’t any', y0);
  // the long table, laid at both ends
  for (let i = 0; i < 9; i++) furn('table', CU - 13.6, y0, -258 + i * 2.6, E); furn('chair', CU - 13.6, y0, -260, S); furn('chair', CU - 13.6, y0, -235, N); sign(CU - 15, -233, E, 'FAMILY DINNER\nThey write', y0);

  // the wings: five floors each, one stair to a floor, and what's on them
  const lab = (s: number, f: number, t: string) => sign(CU + s * 24.5, -240.5, S, t, y0 + f * 5);
  for (const s of [-1, 1]) {
    const mid = CU + s * 25; box(CU + s * 17, CU + s * 17, y0, y0 + 3, -238, -235, B.Air); box(CU + s * 17, CU + s * 17, y0 - 1, y0 - 1, -238, -235, B.Ashlar);
    for (let f = 0; f < 5; f++) { const y = y0 + f * 5; if (f % 2 === 0) flight(mid + 3, y, -256, 0, 1); else flight(mid - 4, y, -252, 0, -1); for (const v of [-270, -256, -242, -233]) light(mid, y + 3.3, v, 11); if (f > 0) box(CU + s * 17, CU + s * 17, y, y + 1, -250, -246, f === 2 ? B.Glass : B.Lime); }
    // (the last flight comes out on the leads)
    for (let a = mid + 2; a <= mid + 5; a++) for (let v = -256; v <= -251; v++) { at(a, top, v, B.Air); } for (let i = 0; i < 4; i++) for (let w = 0; w < 2; w++) at(mid + 3 + w, y0 + 20 + i, -256 + i, B.Planks); box(mid + 3, mid + 4, top - 1, top, -252, -252, B.Ashlar); at(mid + 3, top, -252, B.Ashlar); at(mid + 4, top, -252, B.Ashlar);
  }
  lab(-1, 0, 'GALLERY OF KINGS\nIt’s the same one\nHe was painted a lot'); for (let i = 0; i < 5; i++) { furn('f_giltglass', CU - 31.4, y0, -268 + i * 7, E); furn('mb_rope', CU - 29.6, y0, -268 + i * 7, E); } lab(-1, 1, 'DEPARTMENT OF WAVING\nBack in a wave'); lab(-1, 2, 'THE GOOD BEDROOM\nA queen slept here once\nShe said it was lumpy'); lab(-1, 3, 'THE ROYAL ARMOURY\nPlease don’t put it on\nWe had to cut the last one out'); lab(-1, 4, 'STORE\nCrowns (spare)');
  for (let i = 0; i < 3; i++) { furn('desk', CU - 29, y0 + 5, -268 + i * 6, E); furn('chair', CU - 30.4, y0 + 5, -268 + i * 6, E); furn('f_armourstand', CU - 30.6, y0 + 15, -270 + i * 5, E); furn('f_weaponrack', CU - 20, y0 + 15, -270 + i * 5, W); furn('chest', CU - 30, y0 + 20, -270 + i * 4, E); } furn('bed', CU - 26, y0 + 10, -270, S); furn('mb_rope', CU - 26, y0 + 10, -266.4, 0); furn('f_wardrobe', CU - 31, y0 + 10, -262, E); furn('f_giltglass', CU - 21, y0 + 10, -271, S);
  lab(1, 0, 'THE BANQUETING SUITE\nAvailable for weddings\nand for Gregory'); for (let i = 0; i < 5; i++) { furn('f_roundtable', CU + 25, y0, -270 + i * 7); furn('stool', CU + 23.4, y0, -270 + i * 7); furn('stool', CU + 26.6, y0, -270 + i * 7); } lab(1, 1, 'THE WAR ROOM\nIt’s mostly seating plans'); furn('table', CU + 25, y0 + 5, -268); furn('table', CU + 27, y0 + 5, -268); furn('f_cupboard', CU + 31, y0 + 5, -262, W); lab(1, 2, 'THE BALLROOM\nPlease bring your own ball'); furn('f_candelabra', CU + 20, y0 + 10, -270, 0); furn('f_candelabra', CU + 30, y0 + 10, -270, 0); lab(1, 3, 'LOST PROPERTY\nOne glove. One husband'); furn('shelves', CU + 31, y0 + 15, -266, W); furn('stool', CU + 26, y0 + 15, -268); lab(1, 4, 'PRIVATE, ISH\nUp for the roof');
  // a café, where there's always a café
  furn('counter', CU + 30, y0 + 20, -268, W); furn('counter', CU + 30, y0 + 20, -265.8, W); furn('f_roundtable', CU + 22, y0 + 20, -268); furn('stool', CU + 20.6, y0 + 20, -268);

  // ---------------------------------------------------------------- The tower on top of it, and the spire on top of that
  const Q = SPIRE; for (let f = 0; f < Q.floors; f++) for (let v = Q.v0; v <= Q.v1; v++) for (let u = Q.u0; u <= Q.u1; u++) { const e = Math.min(u - Q.u0, Q.u1 - u, v - Q.v0, Q.v1 - v); for (let j = 0; j < 5; j++) { const y = Q.y + f * 5 + j, i = e === u - Q.u0 || e === Q.u1 - u ? v - Q.v0 : u - Q.u0; at(u, y, v, e === 0 ? (j === 4 ? B.Ashlar : i > 2 && i < 20 && i % 4 !== 3 && j > 0 ? B.Glass : B.Lime) : j === 4 ? B.Floorboards : B.Air); } if (f === 0) at(u, Q.y - 1, v, e === 0 ? B.Ashlar : B.Floorboards); }
  const deck = Q.y + Q.floors * 5; for (const [u, v] of [[Q.u0, Q.v0], [Q.u1, Q.v0], [Q.u0, Q.v1], [Q.u1, Q.v1]] as const) tower(u, v, 2.6, top + 1, deck + 3, 13, { solid: true }); for (let v = Q.v0; v <= Q.v1; v++) for (let u = Q.u0; u <= Q.u1; u++) if (u === Q.u0 || u === Q.u1 || v === Q.v0 || v === Q.v1) { at(u, deck, v, B.Lime); if ((u + v) & 1) at(u, deck + 1, v, B.Lime); }
  for (let b = -6; b <= 6; b++) for (let a = -6; a <= 6; a++) { const d = Math.hypot(a, b); if (d <= 6.3) box(CU + a, CU + a, deck, TOP, -252 + b, -252 + b, d > 5 ? ((a + b) % 3 ? B.Lime : B.Ashlar) : B.Lime); } put({ t: 'cone', u: CU + 0.5, y: deck + 3, v: -251.5, r: 8.2, h: 34, mat: 'slate' });
  door(CU, Q.y, Q.v1, 's', '#8a1f2a', 'home', 'carved'); sign(CU + 3, Q.v1 + 1.8, S, 'PRIVATE\nThe rest of it’s too dear\nto heat', Q.y); for (let f = 0; f < Q.floors; f++) { const y = Q.y + f * 5; if (f % 2 === 0) flight(Q.u1 - 3, y, -256, 0, 1); else flight(Q.u1 - 6, y, -252, 0, -1); light(CU - 5, y + 3.3, -257, 11); light(CU - 5, y + 3.3, -247, 11); light(CU + 5, y + 3.3, -246, 9); }
  // (where the last one comes out on the deck, beside the spire)
  // The flat. It's the only warm room in the place
  const fy = Q.y; furn('hearth', CU - 9.4, fy, -252, E); furn('f_armchair', CU - 6.8, fy, -250.4, W); furn('f_armchair', CU - 6.8, fy, -253.6, W); furn('rug', CU - 7.4, fy, -252, E, 1); furn('table', CU - 2, fy, -246); furn('stool', CU - 3.4, fy, -246); furn('stool', CU - 0.6, fy, -246); furn('counter', CU - 8, fy, -260.6, S); furn('f_cupboard', CU - 5, fy, -261, S); furn('bed', CU - 1.4, fy, -259.4, S); furn('f_coatrack', CU - 1, fy, -248.6, 0); box(CU + 1, CU + 1, fy, fy + 3, -262, -242, B.OchrePlaster); box(CU + 1, CU + 1, fy, fy + 1, -246, -246, B.Air); box(CU - 10, CU, fy, fy, -256, -256, B.DarkPlanks); box(CU - 10, CU, fy + 1, fy + 3, -256, -256, B.OchrePlaster); box(CU - 4, CU - 3, fy, fy + 2, -256, -256, B.Air); furn('rug', CU - 2, fy, -246, 0, 2); furn('f_wardrobe', CU - 0.4, fy, -253, W); furn('chest', CU - 0.6, fy, -250.6, W); furn('f_plant', CU - 9, fy, -248.2, 0); furn('shelves', CU - 5, fy, -242.8, N); furn('f_plant', CU - 9, fy, -243, 0);
  furn('mb_clubs', CU + 4.4, fy, -261, S); sign(CU - 9.2, -254.8, E, 'GERALD\nIt’s your turn to do\nthe fire. M.', fy); sign(CU - 3, -244, S, 'THE VIEW\nPut a mark in\nIt’s behind you', fy + 10); furn('f_roundtable', CU - 5, fy + 15, -250);
  // the roof round it: somebody's sheets, and a deckchair that isn't theirs
  put({ t: 'washLine', u: CU - 25, y: top + 1, v: -240, len: 9, ry: 0 }); put({ t: 'sunLounger', u: CU + 8, y: top + 1, v: -233, ry: S, color: '#8a1f2a' } as never); put({ t: 'sunLounger', u: CU + 11, y: top + 1, v: -233, ry: S, color: '#1f2f4a' } as never); void hash2; void pool; void S;
}
