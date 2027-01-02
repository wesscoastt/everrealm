import { townKit } from './betterKit';
import { B } from './blocks';
import { MB } from './betterLand';
import { COURT, outAt, RIM_X } from './courtPlan';
import type { PropIn } from './betterKit';

// The Basket Ball court at Much Better (docs/MUCH_BETTER.md), on the lawn east of Head Office: boards with the lines painted on, two baskets that
// somebody hung up to dry, steps to sit on, and a board with two numbers on it. The plan's world/courtPlan.ts; what goes on here is game/Hoops.ts.

const T = MB.y;
/** The steps along the back: where people sit, and how high each one is. */
export const STEPS = [{ v: -22.5, y: T + 1 }, { v: -24.5, y: T + 2 }, { v: -26.5, y: T + 3 }];
/** The board with the score on it. */
export const TALLY = { u: 85, v: -28.2, y: T + 3 };
/** The foot of Tam's ladder, and the top, at each end. */
export const LADDERS = [1, -1].map((s) => ({ s, foot: outAt(s * (RIM_X + 2.9), 1.05), top: outAt(s * (RIM_X + 0.5), 1.05) }));

export function buildCourt(set: (x: number, y: number, z: number, b: number) => void, prop: (p: PropIn) => void): void {
  const { E, W, S, N, at, box, put, furn, lamp, sign } = townKit(set, prop), C = COURT;
  // brick all round it, and boards to play on, laid the long way
  box(C.u0 - 4, C.u1 + 4, T - 1, T - 1, C.v0 - 1, C.v1 + 5, B.BrickPave); box(C.u0, C.u1, T - 1, T - 1, C.v0, C.v1, B.Planks); for (let u = C.u0 - 1; u <= C.u1 + 1; u++) for (const v of [C.v0 - 1, C.v1 + 1]) at(u, T - 1, v, B.DarkPlanks); for (let v = C.v0 - 1; v <= C.v1 + 1; v++) for (const u of [C.u0 - 1, C.u1 + 1]) at(u, T - 1, v, B.DarkPlanks);
  furn('mb_lines', C.cu, T, C.cv, 0);
  // the way in, from Onward Street
  for (let v = C.v1 + 6; v <= 11; v++) for (let u = 84; u <= 86; u++) at(u, T - 1, v, B.BrickPave); for (const v of [1, 7]) for (const u of [82.6, 88.4]) lamp(u, T, v, 7);
  // steps to sit on, along the back, with a rail at each end of them
  STEPS.forEach((q, i) => { const v = Math.floor(q.v) - 1; box(C.u0 + 3, C.u1 - 3, T, T + i, v, v + 1, B.Planks); for (let u = C.u0 + 3; u <= C.u1 - 3; u++) at(u, T + i, v + 1, (u & 3) === 0 ? B.DarkPlanks : B.Planks); });
  box(C.u0 + 3, C.u1 - 3, T, T + 2, -30, -28, B.DarkPlanks); box(C.u0 + 3, C.u1 - 3, T + 2, T + 2, -29, -28, B.Planks);
  for (const u of [C.u0 + 2, C.u1 - 2]) { box(u, u, T, T + 2, -30, -22, B.StoneBrick); box(u, u, T + 3, T + 3, -30, -27, B.Ashlar); lamp(u + 0.5, T + 4, -28.5, 8); }
  furn('mb_tally', TALLY.u, TALLY.y, TALLY.v, S);
  // the baskets, and the ladders up to them
  for (const e of [0, 1] as const) { const p = outAt(LADDERS[e].s * RIM_X, 0), q = LADDERS[e], f = { u: q.foot.x - MB.x, v: q.foot.z - MB.z }; furn('mb_hoop', p.x - MB.x, T, p.z - MB.z, e ? E : W, e); furn('mb_ladder', f.u, T, f.v, e ? E : W); }
  // a low wall behind each, so that the ball comes back
  for (const u of [C.u0 - 4, C.u1 + 4]) { for (let v = C.v0 - 1; v <= C.v1 + 1; v++) at(u, T, v, B.DarkPlanks); for (const v of [C.v0 - 1, -13, C.v1 + 1]) box(u, u, T, T + 1, v, v, B.StoneBrick); }
  // the near side: benches, a barrel of water with one ladle, a basket of balls, and somebody's boots on a cushion
  for (const u of [77.5, 80.5, 90, 93]) put({ t: 'bench', u, y: T, v: -2.4, ry: N }); furn('barrel', 82.4, T, -2.6); furn('mb_balls', 88.2, T, -2.6, 0); furn('mb_boots', 73.6, T, -2.4, N);
  sign(83.2, 3.4, S, 'BASKET BALL\nThere’s a basket\nThere’s a ball'); sign(88, 10.4, S, 'THE COURT\nNo studs. No goats\nNo arguing with the ladder'); sign(71.4, -2.6, N, 'JUKES’ UPS\n9,000 marks a pair\n4,500 a boot'); sign(101, -8.4, W, 'MIND THE LADDER');
  for (const [u, v, h] of [[68, -24, 8], [102.6, -24, 7], [67.6, -1.6, 7], [103, -1.4, 8]] as const) put({ t: 'palm', u, y: T, v, h }); for (const u of [70, 100.4]) lamp(u, T, -2.2, 8);
}
