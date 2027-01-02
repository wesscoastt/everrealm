import { B } from './blocks';
import { MB, MB_PAD } from './betterLand';
import { townKit, type PropIn, type Side } from './betterKit';
import { buildCourt } from './court';
import { hash2 } from './noise';

// MUCH BETTER (docs/MUCH_BETTER.md): the only town in the world that's in a hurry. Modern life, done in wood and plaster by people who
// mean it. u runs east and v runs south from the middle, in blocks; the town's floor is MB.y.
//
//   Better Street   up the middle from the quay to the Roundabout: two lanes, a dashed line, and somewhere to cross
//   Onward Street   across it at the Lights. Its east arm is Red End, which is a queue
//   Arrivals        on the quay: ropes, a desk, and forty feet of Terms and Conditions
//   Meadow View     ten houses. It's the same house
//   the Hill        with the name on it (the letters are game/MuchBetter.ts's: they can be changed)
//
// What moves (the carts, the lights, the letters) is game/MuchBetter.ts and game/Traffic.ts. What's painted on the boards is data/betterSigns.ts.

const X = MB.x, Z = MB.z, T = MB.y;
export const mb = (u: number, v: number, y = T) => ({ x: X + u, z: Z + v, y });

/** The roads: how wide, where they cross, and the circles at their ends. */
export const ROUND = { u: 0, v: -38, r: 11, inner: 4.5 };
export const SOUTH_TURN = { u: 0, v: 84, r: 11, inner: 4.5 };
export const WEST_TURN = { u: -92, v: 20, r: 10, inner: 3.5 }, EAST_TURN = { u: 92, v: 20, r: 10, inner: 3.5 };
export const CROSS = { u: 0, v: 20 };
/** Where the cord hangs to stop the carts, and the stripes you cross on. */
export const ZEBRA = { v: 50 };
const ring = (c: { u: number; v: number; r: number; inner: number }, u: number, v: number) => { const d = Math.hypot(u - c.u, v - c.v); return d <= c.r && d > c.inner; };
export const road = (u: number, v: number): boolean =>
  (Math.abs(u) <= 4 && v >= -30 && v <= 76) || (Math.abs(u + 9) <= 4 && v >= -54 && v <= -44) || (Math.abs(v - 20) <= 4 && Math.abs(u) <= 84) || (u <= -99 && u >= -119 && Math.abs(v - 20) <= 3) || ring(ROUND, u, v) || ring(SOUTH_TURN, u, v) || ring(WEST_TURN, u, v) || ring(EAST_TURN, u, v)
  // the ride-through, round the back of Grabbit & Go and out again
  || (u >= -31 && u <= -5 && v >= 65 && v <= 67) || (u >= -31 && u <= -29 && v >= 65 && v <= 87) || (u >= -31 && u <= -8 && v >= 85 && v <= 87);
const nearRoad = (u: number, v: number, r: number) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (road(u + a, v + b)) return true; return false; };

/** The buildings, as rectangles of walls. */
export const ARRIVALS = { u0: -17, u1: 17, v0: 101, v1: 114 };
export const GRABBIT = { u0: -27, u1: -13, v0: 69, v1: 83 };
export const KETTLES = [{ u0: 12, u1: 22, v0: 70, v1: 79 }, { u0: -24, u1: -15, v0: -35, v1: -28 }, { u0: 42, u1: 50, v0: 1, v1: 9 }];
export const FLATT = { u0: 13, u1: 49, v0: 31, v1: 65 };
export const CARTPARK = { u0: -38, u1: -13, v0: 31, v1: 55 };
export const LISTEN = { u0: 13, u1: 38, v0: -13, v1: 9 };
export const THEATRE = { u0: 18, u1: 42, v0: -44, v1: -20 };
export const HEAD = { u0: 54, u1: 68, v0: -9, v1: 7, floors: 7 };
export const TOIL = { u0: -36, u1: -13, v0: -8, v1: 9 };
export const MILL = { u0: -62, u1: -47, v0: -7, v1: 8 };
export const BANK = { u0: -25, u1: -15, v0: -18, v1: -12 }, GRANDER = { u0: -25, u1: -15, v0: -26, v1: -20 };
export const PIPE_TOWER = { u: -44, v: -28 };
export const GREEN = { u: 74, v: 52, r: 18 };
/** Meadow View's ten houses: the north row looks south over the lane, the south row looks north. */
export const VIEWS = [...[0, 1, 2, 3, 4].map((i) => ({ u: -88 + i * 9, v: 44, s: true, n: i * 2 + 1 })), ...[0, 1, 2, 3, 4].map((i) => ({ u: -88 + i * 9, v: 70, s: false, n: i * 2 + 2 }))];
export const PEONY = { u0: MB_PAD.u - 9, u1: MB_PAD.u + 9, v0: MB_PAD.v - 7, v1: MB_PAD.v + 5 };
/** The Hall's three windows along its back wall, where the lute sits, and the door of the file room. */
export const WINDOWS_V = LISTEN.v0 + 5, LUTE = { u: 20.5, v: 3.5 };
/** Flatt & Sons' show bedrooms, in the order you come to them. Len Crouch lives in the last. */
export const LEN = { u: 44.5, v: 36.5 };
/** The seven floors of Head Office, each five blocks up from the last, and Moxon's desk at the top. */
export const headY = (f: number) => T + f * 5;
export const MOXON = { u: 63.5, v: -3.5, y: headY(6) };
/** Where the loose wheel's axle comes out of Toil, and the mill's comes out to meet it. */
export const SHAFT = { u0: TOIL.u0 - 1, u1: MILL.u1 + 1, v: 0.5, y: T + 2.35 };
/** The queue at Red End: where each cart's been standing. */
export const QUEUE = [9, 20, 31, 43, 54, 66];

/** The lights at the crossing: which of the four roads each one's for, and the two by the stripes. ry: the way it faces. */
export const SIGNALS: { arm: 's' | 'n' | 'e' | 'w' | 'z'; u: number; v: number; ry: number }[] = [
  { arm: 's', u: 6.2, v: 28.2, ry: 0 }, { arm: 'n', u: -5.2, v: 12, ry: Math.PI }, { arm: 'e', u: 6.2, v: 12.8, ry: Math.PI / 2 }, { arm: 'w', u: -5.2, v: 27.2, ry: -Math.PI / 2 },
  { arm: 'z', u: 6.2, v: 53.6, ry: 0 }, { arm: 'z', u: -5.2, v: 47.4, ry: Math.PI },
];
export const CORDS = [{ u: 7.2, v: 49, ry: -Math.PI / 2 }, { u: -6.2, v: 52, ry: Math.PI / 2 }];
/** The horns on the corners: everything the Pipe says comes out of these. */
export const HORNS: [u: number, v: number, ry: number][] = [[7.6, 30.4, 0], [-6.6, 62.4, Math.PI / 2], [12, -17, -Math.PI / 2], [-50, 13.4, 0], [82, 27, Math.PI], [-14, 96, Math.PI]];
/** Toil's two wheels, at the axle. */
export const WHEELS = [{ u: -31, v: 0.5 }, { u: -31, v: -5 }];

export function buildMuchBetter(ground: (x: number, z: number) => number, set: (x: number, y: number, z: number, b: number) => void, prop: (p: PropIn) => void): void {
  const { E, W, S, N, at, box, put, furn, lamp, light, roof, sign, door, gap, shell, flight, fascia, hoarding, keep, turret, portcullis } = townKit(set, prop);

  // ---- The ground: dark roads with a line down the middle, pavements with a kerb, and lawns nobody's allowed on
  const inBlock = (u: number, v: number) => v >= 97 && Math.abs(u) <= 26;
  for (let v = -66; v <= 130; v++) for (let u = -118; u <= 118; u++) {
    const d = Math.hypot(u, v), g = ground(X + u, Z + v);
    if (d > 122 && !(u < -96 && Math.abs(v - 20) < 9) && !(v >= 96 && Math.abs(u) <= 29)) continue;
    if (v < -50 && !nearRoad(u, v, 4) && g !== T) continue;
    const r = road(u, v), kerb = !r && nearRoad(u, v, 1), pave = !r && (kerb || nearRoad(u, v, 4)), h1 = hash2(u, v, 9302);
    const lane = (v >= 57 && v <= 61 && u >= -92 && u <= -5) || (u >= -25 && u <= -9 && v >= -36 && v <= -12) || (u >= 9 && u <= 17 && v >= -42 && v <= -20) || (u >= -46 && u <= -37 && v >= -8 && v <= 12) || (u >= 50 && u <= 70 && v >= 6 && v <= 14);
    const quay = inBlock(u, v) || (v > 122 && Math.abs(u) <= 29);
    let top = r ? B.Basalt : kerb ? B.Ashlar : pave || quay ? (h1 > 0.9 ? B.StoneBrick : B.Flagstone) : lane ? B.BrickPave : B.Grass;
    // the lines: dashes down the middle, a bar to stop behind, and stripes to cross on
    if (r) {
      if (u === 0 && v > -26 && v < 72 && Math.abs(v - 20) > 6 && Math.abs(v - ZEBRA.v) > 4 && ((v % 5) + 5) % 5 < 3) top = B.Lime;
      if (v === 20 && Math.abs(u) > 6 && Math.abs(u) < 80 && ((u % 5) + 5) % 5 < 3) top = B.Lime;
      if ((v === 27 && u > 0 && u <= 4) || (v === 13 && u < 0 && u >= -4) || (u === 7 && v < 20 && v >= 16) || (u === -7 && v > 20 && v <= 24)) top = B.Lime;
      if (Math.abs(v - ZEBRA.v) <= 1 && Math.abs(u) <= 4 && ((u + 20) & 1) === 0) top = B.Lime;
    }
    for (let y = Math.min(g, T) - 1; y < T; y++) at(u, y, v, y === T - 1 ? top : B.Dirt);
    for (let y = T; y < Math.max(g, T) + 3; y++) at(u, y, v, B.Air);
  }
  // the turning circles' middles: clipped grass with a sign to keep off it
  for (const c of [SOUTH_TURN, WEST_TURN, EAST_TURN]) { for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (Math.hypot(a, b) <= c.inner) at(c.u + a, T - 1, c.v + b, B.FlowerGrass); put({ t: 'palm', u: c.u + 0.5, y: T, v: c.v + 0.5, h: 8 }); }
  for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const d = Math.hypot(a, b); if (d <= 4.5) { at(ROUND.u + a, T - 1, ROUND.v + b, d < 2.4 ? B.Marble : B.FlowerGrass); } }
  box(-1, 1, T, T + 1, ROUND.v - 1, ROUND.v + 1, B.Ashlar); furn('mb_founder', 0.5, T + 2, ROUND.v + 0.5, S);
  sign(0.5, ROUND.v + 3.4, S, 'BARNABY MOXON\nFounder. He’s pointing at progress');

  // ---- Arrivals: in off the quay at the south door, round the ropes, past the desk, and out into the traffic
  {
    const A = ARRIVALS, top = shell({ ...A, h: 7, wall: B.Plaster, trim: B.Ashlar, base: B.StoneBrick, floor: B.Terrazzo, shop: ['s', 'n'], blind: ['e', 'w'] });
    gap(-2, 2, A.v1, A.v1, 4); gap(-2, 2, A.v0, A.v0, 4); fascia(13, 0.5, T + 5.4, A.v1 + 1.2, S); fascia(13, 0.5, T + 5.4, A.v0 - 0.2, N);
    // the ropes: a long way round, for nobody
    for (const [v, a, b] of [[111, -12, 9], [108.6, -9, 12]] as const) for (let u = a; u < b; u += 3) furn('mb_rope', u + 1.5, T, v, 0);
    furn('counter', -7.5, T, 104.6, S); furn('counter', -5.2, T, 104.6, S); furn('mb_scroll', 4.5, T, 105.2, S); furn('chair', -6.3, T, 103.2, S);
    furn('mb_fascia', 12.4, T + 3.4, A.v0 + 1.2, S, 15); furn('shelves', 10, T, A.v0 + 1.6, S); furn('shelves', 12.4, T, A.v0 + 1.6, S); furn('shelves', 14.8, T, A.v0 + 1.6, S); furn('counter', 12.4, T, 104.6, S);
    for (const u of [-14, 14.5]) furn('f_plant', u, T, 112.4); for (const u of [-10, 0.5, 10]) furn('lamp', u, T + 6, 107.5); void top;
    hoarding(10, 20.5, 98, N); hoarding(0, -20.5, 98, N);
    for (const u of [-24, -12, 12, 24]) lamp(u, T, 127.5); for (const [u, v] of [[-20, 121], [-22, 119.6], [22, 121]]) furn('crate', u, T, v, 0.3); for (const u of [-27, 27.5]) put({ t: 'bollard', u, y: T, v: 128.5 });
    sign(6, 119, S, 'NO WAITING\nNo arriving either, before ten'); for (const u of [-8, 9]) put({ t: 'bench', u, y: T, v: 117.2, ry: S });
  }

  // ---- Grabbit & Go. You can go in: there's a counter, a wall with four pies on it, and seats that are screwed down in case you enjoy them.
  // Or you can stay up on your horse, shout in the tube, go round the back, and a hand comes out with a pie in it
  {
    const G = GRABBIT, top = keep({ ...G, h: 6, wall: B.OchrePlaster, trim: B.RedBrick, floor: B.Terrazzo, glass: ['e', 's'], slit: ['n'], every: 5 }); turret(G.u1, G.v0, 2.4, 2, { wall: B.OchrePlaster, hat: 'red' }); turret(G.u1, G.v1, 2.4, 2, { wall: B.OchrePlaster, hat: 'red' }); furn('mb_giantpie', -20.5, top - 1, 76.5, E);
    door(G.u1, T, 76, 'e', '#a8281e', 'shop'); door(G.u1, T, 75, 'e', '#a8281e'); fascia(0, G.u1 + 1.3, T + 4.8, 76.1, E); fascia(0, G.u0 - 0.3, T + 4.6, 76.1, W); for (const v of [75, 76]) { at(G.u0, T + 1, v, B.Air); at(G.u0, T + 2, v, B.Glass); at(G.u0, T, v, B.RedBrick); }
    furn('mb_tube', -32.6, T, 71.5, E); for (const v of [72, 80]) furn('mb_cone', -27.9, T, v); sign(-28.3, 82.4, W, 'BAY THREE\nPull over and wait\nThere’s no bay one');
    // the kitchen, behind the counter
    box(-21, -21, T, T, 70, 79, B.RedBrick); box(-21, -21, T + 1, T + 1, 70, 79, B.Marble); box(-21, -21, T, T + 1, 73, 73, B.Air); furn('mb_tills', -20.5, T + 2, 77, E); furn('mb_menuwall', -22.4, T + 4, 75.4, E); furn('mb_fryer', -25.2, T, 71.4, E); furn('hearth', -25.4, T, 79, E); furn('mb_fryer', -25.2, T, 73.4, E); furn('shelves', -25.6, T, 81.6, E); furn('table', -23.4, T, 80.6, S); furn('barrel', -22, T, 82); furn('crate', -25, T, 82.2, 0.2); furn('mb_ticket', -24, T + 2.6, 69.9 + 0.3, S, 1);
    put({ t: 'smoke', u: -25, y: T + 7.4, v: 79 }); box(-26, -25, T + 6, T + 7, 79, 79, B.RedBrick);
    // the dining room
    for (const [v, n] of [[71.4, 0], [71.4, 1]] as const) furn('mb_diner', n ? -15.2 : -17.6, T, v, 0, n); for (const [u, n] of [[-19, 2], [-16.6, 3]] as const) furn('mb_diner', u, T, 80.9, 0, n); furn('mb_slide', -16, T, 78.5 - 0.9, W); furn('mb_gladbox', -19.6, T, 70.7, 0); furn('mb_gobin', -19.4, T, 78.8, E); furn('f_plant', -14.6, T, 73.9); for (const u of [-18.6]) furn('mb_rope', u, T, 74.6, E); for (const [u, v] of [[-17, 73], [-17, 79], [-24, 76]]) light(u, T + 4.6, v, 11);
    sign(-27, 64, N, 'RIDE THROUGH\nDon’t get down. We mean it'); sign(-10.6, 71.4, E, 'SIT IN\nThere’s no charge for the chair\nThere’s a charge for the chair');
  }

  // ---- Kettle's, and Kettle's, and Kettle's
  KETTLES.forEach((K, i) => {
    const face: Side = i === 0 ? 'w' : i === 1 ? 'e' : 's', cu = (K.u0 + K.u1 + 1) / 2, cv = (K.v0 + K.v1 + 1) / 2;
    shell({ ...K, wall: i === 1 ? B.MintPlaster : B.Plaster, trim: B.DarkPlanks, base: B.DarkPlanks, shop: [face], blind: ['n'] });
    if (face === 'w') { door(K.u0, T, 74, 'w', '#1f5a48', 'inn'); fascia(1, K.u0 - 0.2, T + 4.2, cv, W); } else if (face === 'e') { door(K.u1, T, -32, 'e', '#1f5a48', 'inn'); fascia(2, K.u1 + 1.2, T + 4.2, cv, E); } else { door(46, T, K.v1, 's', '#1f5a48', 'inn'); fascia(3, cu, T + 4.2, K.v1 + 1.2, S); }
    const bu = face === 'e' ? K.u0 + 2.2 : face === 'w' ? K.u1 - 1.6 : cu, bv = face === 's' ? K.v0 + 2.2 : cv;
    furn('counter', bu, T, bv, face === 'e' ? E : face === 'w' ? W : S); furn('mb_cups', bu, T + 1, bv, face === 'e' ? E : face === 'w' ? W : S, i); light(cu, T + 3.4, cv, 9);
    furn('table', face === 's' ? K.u0 + 2 : cu + (face === 'w' ? -1.4 : 1.4), T, face === 's' ? K.v1 - 2 : K.v0 + 2); furn('stool', face === 's' ? K.u0 + 3.3 : cu + (face === 'w' ? -2.6 : 2.6), T, face === 's' ? K.v1 - 2 : K.v0 + 2);
    for (const d of [-2.6, 2.6]) { const pu = face === 's' ? cu + d : face === 'w' ? K.u0 - 1.6 : K.u1 + 2.6, pv = face === 's' ? K.v1 + 2.4 : cv + d * 1.1; put({ t: 'parasol', u: pu, y: T, v: pv, color: '#1f5a48' }); }
  });

  // ---- Flatt & Sons: one way in, one way round, and everything in it is a room somebody nearly lives in
  {
    const F = FLATT; shell({ ...F, h: 8, wall: B.BluePlaster, trim: B.OchrePlaster, base: B.BluePlaster, floor: B.Terrazzo, every: 99, parapet: true });
    for (let v = F.v0; v <= F.v1; v++) for (let u = F.u0; u <= F.u1; u++) if ((u === F.u0 || v === F.v0) && !(u === F.u0 && v === F.v0)) for (let k = 2; k < 7; k++) at(u, T + k, v, B.BluePlaster);
    door(F.u0, T, 61, 'w', '#ffd23a', 'shop'); door(F.u0, T, 34, 'w', '#ffd23a', 'shop'); fascia(4, F.u0 - 0.2, T + 6, 56, W); furn('mb_fascia', F.u0 - 0.2, T + 6, 41, W, 4); sign(10.4, 62.8, W, 'IN'); sign(10.4, 35.8, W, 'OUT\nThrough the lamps');
    // partitions: four long aisles, so that you walk the whole of it
    const wall = (u0: number, u1: number, v0: number, v1: number) => box(u0, u1, T, T + 3, v0, v1, B.Plaster);
    wall(F.u0 + 1, 43, 57, 57); wall(19, F.u1 - 1, 49, 49); wall(F.u0 + 1, 43, 41, 41);
    const arrow = (u: number, v: number, ry: number) => furn('mb_arrow', u, T + 0.02, v, ry);
    for (const u of [17, 24, 31, 38]) arrow(u, 61, E); for (const v of [57, 53]) arrow(46.5, v, N); for (const u of [41, 34, 27]) arrow(u, 53, W); for (const v of [49, 46]) arrow(16.5, v, N); for (const u of [22, 29, 36]) arrow(u, 45, E); for (const v of [41, 38]) arrow(46.5, v, N); for (const u of [40, 33, 26, 19]) arrow(u, 34, W);
    // the first aisle, sitting rooms; the second, kitchens; the third, bedrooms one to eleven; the last, lamps, and bedroom twelve
    for (const [u, t] of [[20, 0], [28, 1], [36, 2]] as const) { furn('rug', u, T, 63.4, 0, t); furn('f_armchair', u - 1.4, T, 63.6, N); furn('f_roundtable', u + 0.9, T, 63.4); furn('f_plant', u + 2.4, T, 64); furn('mb_tag', u, T, 62.2, S, t); wall(u + 4, u + 4, 62, 64); }
    for (const [u, t] of [[40, 3], [32, 4], [24, 5]] as const) { furn('dresser', u, T, 55.9, N); furn('table', u - 2.2, T, 55.4); furn('f_cupboard', u + 2, T, 56, N); furn('mb_tag', u, T, 54.2, S, t); wall(u - 4, u - 4, 54, 56); }
    for (const [u, t] of [[22, 6], [30, 7], [38, 8]] as const) { furn('bed', u, T, 47.4, N); furn('f_wardrobe', u + 2.1, T, 48.2, N); furn('f_washstand', u - 1.9, T, 48.1, N); furn('mb_tag', u + 1, T, 46, S, t); wall(u + 4, u + 4, 46, 48); }
    for (const u of [36, 31, 26, 21]) { furn('f_paneslamp', u, T, 39.8); furn('f_candelabra', u + 2, T, 39.6); light(u, T + 1.8, 39.6, 6, '#ffd8a0'); furn('mb_tag', u + 1, T, 38.2, S, 9); }
    // Bedroom twelve. It's got a washing line in it
    wall(40, 40, 35, 40); furn('bed', 42.4, T, 39.2, N); furn('rug', 44.4, T, 37.8, 0, 2); furn('f_armchair', 47.4, T, 39.2, W); furn('f_bookcase', 41.2, T, 36.4, E); furn('f_cradle', 45, T, 39.9, N); furn('mb_tag', 41, T, 34.8, S, 10); put({ t: 'washLine', u: 45.4, y: T, v: 35.4, len: 4.4, ry: 0 });
    // the heap by the way out: everything, flat, in boxes
    for (const [u, v, n] of [[16, 37.4, 0], [18.6, 38.4, 1], [15.6, 39.6, 2], [47, 62.6, 1]] as const) furn('mb_flat', u, T, v, n * 0.4, n); furn('counter', 16.5, T, 32.6, S); furn('mb_till', 18.8, T, 32.6, S);
    for (const [u, v] of [[22, 61], [34, 61], [34, 53], [22, 53], [28, 45], [40, 45], [30, 35], [20, 35], [44, 36]]) light(u, T + 5.6, v, 10); hoarding(11, 30, 29.4, N, T);
    furn('mb_flat', 10.6, T, 52, 0.2, 1); furn('mb_flat', 10.8, T, 49.4, 1.4, 2); sign(10.4, 46, W, 'LOADING ONLY\nFive minutes. Then weeping');
  }

  // ---- The Cart Park: three storeys of nowhere to put a cart. There's a boy in the ticket box
  {
    const C = CARTPARK; box(C.u0, C.u1, T - 1, T - 1, C.v0, C.v1, B.Basalt);
    for (let f = 1; f <= 2; f++) { const y = T + f * 5 - 1; for (let v = C.v0; v <= C.v1; v++) for (let u = C.u0; u <= C.u1; u++) { const hole = u >= C.u0 + 2 && u <= C.u0 + 5 && v >= C.v0 + 4 && v <= C.v1 - 5; if (!hole) at(u, y, v, B.Basalt); if (u === C.u0 || u === C.u1 || v === C.v0 || v === C.v1) at(u, y + 1, v, B.StoneBrick); } }
    for (let u = C.u0; u <= C.u1; u += 5) for (const v of [C.v0, C.v0 + 12, C.v1]) box(u, u, T, T + 8, v, v, B.StoneBrick);
    // the ramps, one over the other: a block up for every three along
    for (let f = 0; f < 2; f++) for (let i = 0; i < 15; i++) { const v = f === 0 ? C.v1 - 5 - i : C.v0 + 4 + i, k = Math.floor(i / 3) + 1; if (v < C.v0 + 4 || v > C.v1 - 5) continue; const a = C.u0 + 2 + f * 2; for (let w = 0; w < 2; w++) { at(a + w, T + f * 5 + k - 1, v, B.Basalt); if (k > 1) at(a + w, T + f * 5 + k - 2, v, B.StoneBrick); } }
    for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++) box(-31 + i * 3, -31 + i * 3, T + f * 5 - 1, T + f * 5 - 1, C.v0 + 14, C.v0 + 19, B.Lime);
    furn('mb_booth', -11, T, 44.5, E); furn('mb_barrier', -11, T, 46.6, E); fascia(8, C.u1 + 1.2, T + 7.6, 43, E); for (const [u, v, f] of [[-29.5, 48, 0], [-20.5, 48, 0], [-26.5, 48, 1], [-17.5, 48, 2], [-23.5, 36, 0]] as const) put({ t: 'cart', u, y: T + f * 5, v, ry: 0 });
    for (const [u, v] of [[-18, 38], [-30, 50]]) light(u, T + 3.6, v, 9); sign(-10.4, 41, E, 'CART PARK\nFirst hour free. There are no others');
  }

  // ---- The Hall of Listening: benches, three windows, a number on the wall, and a man with a lute
  {
    const H = LISTEN; shell({ ...H, h: 8, wall: B.Travertine, trim: B.CarvedStone, base: B.Ashlar, floor: B.Marble, every: 4 }); gap(23, 25, H.v1, H.v1, 4); fascia(6, 24.5, T + 6, H.v1 + 1.2, S);
    for (const u of [20, 28]) for (const v of [H.v1 + 2]) box(u, u, T, T + 5, v, v, B.Fluted); box(20, 28, T + 6, T + 6, H.v1 + 1, H.v1 + 2, B.CarvedStone);
    for (let v = H.v0 + 1; v < WINDOWS_V; v++) at(25, T, v, B.Air); box(H.u0 + 1, H.u1 - 1, T, T + 3, WINDOWS_V, WINDOWS_V, B.Travertine); box(H.u0 + 1, H.u1 - 1, T + 4, T + 4, WINDOWS_V, WINDOWS_V, B.CarvedStone);
    for (const u of [17, 25, 33]) { box(u - 1, u + 1, T + 1, T + 2, WINDOWS_V, WINDOWS_V, B.Air); furn('mb_window', u + 0.5, T, WINDOWS_V + 1.15, S, (u - 17) / 8); light(u + 0.5, T + 2.8, WINDOWS_V + 1.6, 6); } door(36, T, WINDOWS_V, 's', '#6a5a44', undefined, 'panelled');
    for (const v of [-3.5, -0.5, 2.5, 5.5]) for (const u of [25.5, 29, 32.5]) put({ t: 'bench', u, y: T, v, ry: N }); furn('mb_ticket', 24.5, T + 5.2, WINDOWS_V + 1.1, S, 0); furn('stool', LUTE.u, T, LUTE.v, E); furn('f_plant', 15, T, 7.6); furn('f_plant', 36.5, T, 7.6);
    for (const u of [15, 18, 21, 24, 28, 31, 34]) furn('f_bookcase', u + 0.5, T, H.v0 + 1.5, S); furn('desk', 20, T, H.v0 + 3.4, S); for (const [u, v] of [[20, 2], [31, 2], [25, -11]]) furn('lamp', u, T + 7, v); sign(27.6, H.v1 + 3.4, S, 'COMPLAINTS\nWe’d love to. Not now');
  }

  // ---- The Premiere, its red carpet, and the stars let into the pavement
  {
    const P = THEATRE; shell({ ...P, h: 10, wall: B.RosePlaster, trim: B.Limestone, base: B.Ashlar, floor: B.DarkPlanks, blind: ['n', 's', 'e'], every: 4 }); gap(P.u0, P.u0, -34, -30, 5); fascia(7, P.u0 - 0.2, T + 7.4, -31.5, W);
    for (const v of [-37, -27]) { box(P.u0 - 1, P.u0 - 1, T, T + 7, v, v, B.Fluted); } box(P.u0 - 1, P.u0 - 1, T + 8, T + 8, -38, -26, B.CarvedStone); box(12, P.u0 + 2, T - 1, T - 1, -33, -31, B.Wool); furn('mb_carpet', 15, T + 0.01, -31.5, W);
    for (const v of [-34.6, -28.6]) for (const u of [13, 16]) furn('mb_rope', u, T, v, 0); for (const [u, v] of [[10.5, -28], [10.5, -25], [10.5, -22], [12.5, -36], [12.5, -40]]) furn('mb_star', u, T + 0.01, v, 0, Math.round(-v));
    box(35, P.u1 - 1, T, T, P.v0 + 1, P.v1 - 1, B.Planks); for (const v of [-41, -38, -35, -28, -25, -22]) for (const u of [22, 25, 28, 31]) put({ t: 'bench', u, y: T, v, ry: E }); put({ t: 'awning', u: 40, y: T + 7, v: -31.5, ry: W, color: '#8a1a2a', len: 16 }); furn('f_settle', 39, T + 1, -31.5, W); for (const v of [-38, -25]) light(36, T + 4, v, 12, '#ffd8a0'); for (const v of [-39, -24]) furn('f_candelabra', 20, T, v);
    hoarding(7, 9.6, -47, S);
  }

  // ---- The bank, which is one man in a wall, and Grander & Grander, who sold him the wall
  {
    shell({ ...BANK, wall: B.Ashlar, trim: B.CarvedStone, base: B.StoneBrick, blind: ['n', 's', 'e', 'w'] }); fascia(10, BANK.u1 + 1.2, T + 4, -14.5, E); furn('mb_hole', BANK.u1 + 1.1, T, -14.5, E); door(BANK.u0, T, -15, 'w', '#2f4a7a', undefined, 'iron'); furn('chair', -17, T, -14.5, E); furn('strongbox', -22, T, -14, E); furn('strongbox', -22, T, -16.6, E); light(-19, T + 3.2, -15);
    shell({ ...GRANDER, wall: B.LilacPlaster, trim: B.Ashlar, base: B.Ashlar, shop: ['e'] }); door(GRANDER.u1, T, -21, 'e', '#8a7a3a', 'shop'); fascia(9, GRANDER.u1 + 1.2, T + 4.2, -23, E); furn('desk', -20, T, -23, E); furn('chair', -21.4, T, -23, E); furn('f_globe', -17, T, -25, 0); furn('mb_model', -18, T, -24.6, E); light(-20, T + 3.4, -23);
  }

  // ---- Toil: two wheels with people in, sacks to carry from one end to the other, and a board with names on
  {
    const O = TOIL; shell({ ...O, h: 7, wall: B.RedBrick, trim: B.DarkPlanks, base: B.DarkPlanks, floor: B.Planks, shop: ['s', 'e'], blind: ['n', 'w'] }); door(O.u1, T, 5, 'e', '#ff7a3a', 'shop'); fascia(5, O.u1 + 1.2, T + 5.4, 1, E); fascia(5, -24.5, T + 5.4, O.v1 + 1.2, S);
    WHEELS.forEach((w, i) => furn('mb_wheel', w.u, T, w.v, E, i)); box(O.u0, O.u0, T + 2, T + 2, 0, 0, B.DarkPlanks);
    for (const [u, v] of [[-17, 7.6], [-18.4, 7.8], [-17.6, 6.6]]) furn('mb_sack', u, T, v, u); for (const [u, v] of [[-17, -6], [-18.5, -6.4]]) furn('mb_sack', u, T, v, v); furn('mb_ticket', -24, T + 2.6, O.v0 + 1.1, S, 2); furn('counter', -16, T, 2, E); furn('f_giltglass', -24, T, O.v0 + 1.8, S); furn('f_giltglass', -22, T, O.v0 + 1.8, S);
    for (const [u, v] of [[-26, 3], [-20, 0], [-31, -2]]) light(u, T + 4.6, v, 10); furn('mb_dumb', -24, T, 4.5, 0.2); furn('mb_dumb', -22.4, T, 5.1, 0.9); hoarding(9, -11.4, 12, E);
  }
  // ---- Grist's mill. They took the sails down for a sign. There's been no wind since Head Office went up anyway
  {
    const M = MILL; shell({ ...M, h: 6, floors: 2, wall: B.Limestone, trim: B.OakLog, base: B.Cobble, floor: B.Planks, parapet: false }); roof(M.u0, M.u1, M.v0, M.v1, T + 12, false, 6, 1.6, 'thatch'); door(-54, T, M.v1, 's', '#6a4a2a', 'shop', 'rough'); fascia(14, -54, T + 4.6, M.v1 + 1.2, S);
    furn('mb_stones', -54.5, T, 0.5, 0); for (const [u, v] of [[-60, 6], [-60.4, 4.6], [-59, 6.4], [-49, -5], [-50.6, -5.4]]) furn('mb_sack', u, T, v, u * 3); furn('barrel', -60, T, -5); furn('table', -49.5, T, 5.4); light(-54, T + 4, 3.5, 9); flight(-61, T, -4, 0, 1); box(-61, -60, T + 4, T + 4, -4, 0, B.Air); box(-61, -60, T + 4, T + 4, 0, 0, B.Planks);
    furn('mb_deadsail', -57.5, T, M.v1 + 2.8, 0.1); put({ t: 'cart', u: -66, y: T, v: 4, ry: 0.4 }); put({ t: 'trough', u: -66, y: T, v: -2, ry: E });
  }

  // ---- The Pipe: a tower with a mouth on the top, and two people in it who haven't stopped since it was built
  {
    const { u: pu, v: pv } = PIPE_TOWER; for (let f = 0; f < 4; f++) shell({ u0: pu - 4, u1: pu + 4, v0: pv - 4, v1: pv + 4, y: T + f * 5, wall: f % 2 ? B.LilacPlaster : B.Plaster, trim: B.DarkPlanks, base: B.StoneBrick, parapet: f === 3, every: 4 });
    door(pu, T, pv + 4, 's', '#4a2a6a', undefined, 'panelled'); fascia(11, pu + 0.5, T + 4, pv + 5.2, S); for (let f = 0; f < 3; f++) flight(f % 2 ? pu + 2 : pu - 3, T + f * 5, f % 2 ? pv + 2 : pv - 1, 0, f % 2 ? -1 : 1);
    furn('table', pu + 0.5, T + 15, pv - 1.5); furn('mb_mouth', pu + 0.5, T + 15.8, pv - 1.6, N); furn('chair', pu - 1, T + 15, pv, N); furn('chair', pu + 2, T + 15, pv, N); furn('mb_bighorn', pu + 0.5, T + 20, pv + 0.5, S); for (let f = 0; f < 4; f++) light(pu + 0.5, T + f * 5 + 3.4, pv, 7); furn('f_bookcase', pu - 2.4, T + 15, pv - 3, S);
  }

  // ---- Head Office: seven floors, and a waiting room on six of them
  {
    const O = HEAD, top = shell({ ...O, wall: B.Whitestone, trim: B.Ashlar, base: B.Blackstone, floor: B.Terrazzo, every: 2 }); gap(60, 62, O.v1, O.v1, 3); fascia(12, 61.5, T + 4.2, O.v1 + 1.2, S);
    for (let f = 0; f < 6; f++) flight(f % 2 ? O.u0 + 5 : O.u0 + 2, headY(f), f % 2 ? 0 : -3, 0, f % 2 ? -1 : 1, B.Ashlar);
    for (let f = 0; f < 6; f++) { const y = headY(f); light(61, y + 3.4, 0, 10); furn('desk', 64.5, y, -5, S); furn('chair', 64.5, y, -6.5, S); for (const v of [1.5, 4.5]) put({ t: 'bench', u: 65, y, v, ry: W }); furn('f_plant', 66.6, y, -7.4); if (f % 2) furn('f_bookcase', 62, y, -7.4, S); }
    furn('f_armchair', MOXON.u, MOXON.y, MOXON.v - 1.8, S); furn('desk', MOXON.u, MOXON.y, MOXON.v, S); furn('rug', 63, MOXON.y, 1, 0, 0); furn('mb_jigsaw', 62.5, MOXON.y, 2.4, 0); furn('f_plant', 66.6, MOXON.y, -7.4); furn('f_plant', 66.6, MOXON.y, 5.6); light(62, MOXON.y + 3.4, 0, 10);
    furn('mb_bigm', 61.5, top + 1, O.v1 + 0.5, S); for (const u of [58, 65.5]) put({ t: 'palm', u, y: T, v: 11.5, h: 6 });
  }

  // ---- The Green: for looking at
  {
    for (let b = -20; b <= 20; b++) for (let a = -20; a <= 20; a++) { const d = Math.hypot(a, b); if (d <= GREEN.r && Math.hypot(GREEN.u + a, GREEN.v + b) < 120) at(GREEN.u + a, T - 1, GREEN.v + b, d > GREEN.r - 2.4 ? B.Gravel : d < 3.4 ? B.Water : d < 4.4 ? B.Ashlar : B.FlowerGrass); }
    for (const [a, b] of [[-9, -6], [8, -8], [-7, 9], [10, 6]]) { put({ t: 'palm', u: GREEN.u + a, y: T, v: GREEN.v + b, h: 7 }); } for (const [a, b, r] of [[-13, 0, E], [0, -14, S], [0, 14, N]] as const) { sign(GREEN.u + a, GREEN.v + b, r + Math.PI, 'THE GREEN\nFor looking at'); }
    for (const [a, b, r] of [[-16.6, -3.5, W], [3.5, -16.6, N], [-3.5, 16.6, S]] as const) put({ t: 'bench', u: GREEN.u + a, y: T, v: GREEN.v + b, ry: r }); hoarding(8, 52.5, 44, W);
  }

  // ---- Red End: nineteen days of it. Tents on the pavement, washing on the signal, and a town hall made of two crates
  {
    for (const [u, v, c, ry] of [[74, 11, '#c8743a', S], [80, 10.6, '#3a6a8a', 0.2], [24, 27.6, '#6a8a4a', N], [60, 28, '#a83a4a', N], [70, 28.4, '#c8a84a', N + 0.2]] as const) put({ t: 'tent', u, y: T, v, ry, color: c, open: true });
    for (const [u, v] of [[36, 27.4], [77, 13.2]]) put({ t: 'firepit', u, y: T, v }); put({ t: 'washLine', u: 47, y: T, v: 27.4, len: 6, ry: 0 }); put({ t: 'washLine', u: 86, y: T, v: 31.4, len: 5, ry: 0.3 });
    for (const [u, v, r] of [[34, 27.2, E], [38, 27.2, W], [79.4, 13, W]] as const) put({ t: 'bench', u, y: T, v, ry: r }); sign(13, 26.6, S, 'RED END\nPopulation 31. And a goat'); furn('mb_townhall', 54, T, 27.6, N); for (const u of [41, 65]) put({ t: 'bunting', u, y: T + 3.2, v: 14.6, len: 9, ry: 0, color: '#c8322a' }); put({ t: 'planter', u: 30, y: T, v: 27.2, ry: N, tint: 1 }); furn('barrel', 44, T, 27); furn('crate', 57.4, T, 27.2, 0.4);
  }

  // ---- Meadow View. A castle for everybody, and it's the same castle. Each one has its own number, which helps
  for (const h of VIEWS) {
    const v1 = h.v + 7, u1 = h.u + 6, f: Side = h.s ? 's' : 'n', bk: Side = h.s ? 'n' : 's', fv = h.s ? v1 : h.v, o = h.s ? 1 : -1, mid = h.u + 3, ry = h.s ? S : N, tv = h.s ? v1 - 1 : h.v + 1;
    keep({ u0: h.u, u1, v0: h.v, v1, floors: 2, glass: [f], slit: [bk], every: 3 }); for (let y = T; y < T + 13; y++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) if (Math.abs(b) + Math.abs(c) < 2 && (b || c) && (u1 + b > u1 || (h.s ? tv + c >= v1 : tv + c <= h.v))) at(u1 + b, y, tv + c, (y - T) % 5 === 2 ? B.Glass : B.Lime); put({ t: 'cone', u: u1 + 0.5, y: T + 13, v: tv + 0.5, r: 1.9, h: 3, mat: 'red' });
    door(mid, T, fv, f, '#4a7a8a', 'home', 'painted'); sign(mid + 2.4, fv + o * 1.9 + 0.5, ry, 'No. ' + h.n); const nh = h.u + 1; flight(nh, T, h.s ? h.v + 1 : v1 - 1, 0, h.s ? 1 : -1);
    for (let i = 1; i <= 4; i++) { const v = fv + o * i; for (let u = h.u; u <= u1; u++) at(u, T - 1, v, u === mid ? B.Marble : (u + v) & 1 ? B.Fairway : B.FairwayDark); } for (const u of [h.u - 1]) for (let i = 1; i <= 4; i++) at(u, T, fv + o * i, B.OakLeaves);
    put({ t: 'planter', u: h.u + 1.5, y: T, v: fv + o * 1.3 + 0.5, ry, tint: 0 }); const back = h.s ? h.v + 1.6 : v1 - 0.6; furn('hearth', u1 - 1, T, back, ry); furn('table', u1 - 1.4, T, h.v + 4.2); furn('stool', u1 - 2.6, T, h.v + 4.2); furn('bed', u1 - 1, T + 5, h.s ? h.v + 2.2 : v1 - 1.2, ry); furn('f_plant', h.u + 1.6, T + 5, fv - o * 1.2 + 0.5); light(mid + 0.5, T + 3.4, h.v + 4, 6); light(mid + 0.5, T + 8.4, h.v + 4, 6);
  }
  hoarding(2, -42, 64.4, N); sign(-46, 63.4, E, 'MEADOW VIEW\nYours is the one with the door'); for (const u of [-80, -62, -48]) lamp(u, T, 62.4);

  // ---- Peony Grace's, on the Hill: a white box, a gate, and a hedge with people in it
  {
    const Q = PEONY, y = MB_PAD.y; for (let b = -13; b <= 13; b++) for (let a = -13; a <= 13; a++) if (Math.hypot(a, b) <= 13.4) { const g = ground(X + MB_PAD.u + a, Z + MB_PAD.v + b); for (let k = Math.min(g, y) - 1; k < y; k++) at(MB_PAD.u + a, k, MB_PAD.v + b, k === y - 1 ? (Math.abs(a) <= 1 && b > 0 ? B.Marble : B.Grass) : B.Dirt); for (let k = y; k < Math.max(g, y) + 3; k++) at(MB_PAD.u + a, k, MB_PAD.v + b, B.Air); }
    shell({ ...Q, y, h: 6, wall: B.Lime, trim: B.Marble, base: B.Marble, floor: B.Marble, shop: ['s'], blind: ['n'] }); door(MB_PAD.u, y, Q.v1, 's', '#d8a84a', 'home', 'carved'); furn('bed', MB_PAD.u - 5, y, Q.v0 + 2.4, S); furn('f_giltglass', MB_PAD.u - 1, y, Q.v0 + 1.8, S); furn('f_giltglass', MB_PAD.u + 1.4, y, Q.v0 + 1.8, S); furn('f_giltglass', MB_PAD.u + 3.8, y, Q.v0 + 1.8, S); furn('f_bathtub', MB_PAD.u + 6, y, Q.v0 + 3, S); furn('f_settle', MB_PAD.u + 4, y, MB_PAD.v + 2.4, N); light(MB_PAD.u, y + 4, MB_PAD.v, 12);
    for (let a = -11; a <= 11; a++) if (Math.abs(a) > 2) for (let k = 0; k < 2; k++) at(MB_PAD.u + a, y + k, MB_PAD.v + 9, B.OakLeaves); for (const a of [-2, 2]) box(MB_PAD.u + a, MB_PAD.u + a, y, y + 3, MB_PAD.v + 9, MB_PAD.v + 9, B.Marble); sign(MB_PAD.u + 4, MB_PAD.v + 10.4, S, 'PRIVATE\nSketching until six', y);
    for (const a of [-7, 8]) put({ t: 'palm', u: MB_PAD.u + a, y, v: MB_PAD.v + 7.5, h: 7 });
    // up to it from the bank's corner
    for (let i = 0; i <= 24; i++) { const t = i / 24, pu = Math.round(-28 + (MB_PAD.u + 28) * t), pv = Math.round(-42 + (MB_PAD.v + 52 - 10) * t * 0 + (MB_PAD.v + 11 + 42) * t); for (let w = -1; w <= 1; w++) { const g = ground(X + pu + w, Z + pv); at(pu + w, g - 1, pv, B.Gravel); } }
  }
  // the path up to the letters
  for (let v = -51; v >= -78; v--) for (let u = -1; u <= 1; u++) { const g = ground(X + u, Z + v); at(u, g - 1, v, B.Gravel); }

  buildCourt(set, prop);

  // ---- Along the streets: lights, lamps, cones, glasses of sand you put money in, and the horns
  for (const q of SIGNALS) furn('mb_signal', q.u, T, q.v, q.ry, q.arm === 'z' ? 1 : 0);
  for (const q of CORDS) furn('mb_cord', q.u, T, q.v, q.ry);
  for (const v of [-8, 4, 36, 42, 60, 70]) for (const s of [-1, 1]) lamp(s * 6.4 + 0.5, T, v, 7, s > 0 ? N : 0); for (const u of [-76, -60, -44, -28, 18, 34, 50, 66, 80]) lamp(u, T, u % 4 ? 26.4 : 13.6, 7, E);
  for (const v of [34, 38.5, 57, 63]) furn('mb_meter', 5.8, T, v, W); for (const v of [-2, 9]) furn('mb_meter', -4.8, T, v, E); for (const v of [40, 58, -14]) for (const s of [-1, 1]) put({ t: 'palm', u: s * 7.4 + 0.5, y: T, v, h: 8 });
  for (const [u, v, ry] of HORNS) furn('mb_horn', u, T, v, ry);
  for (const [u, v] of [[3.4, 44], [3.6, 45.6], [-27, 84], [56, 15], [58, 15.4]]) furn('mb_cone', u, T, v); hoarding(1, -11.6, 62.8 - 1.4, E); hoarding(3, 10.8, 68, W, T); hoarding(4, -42, 28.8, N); hoarding(5, -70, 12.4, S); hoarding(6, 76, 32.2, N);
  sign(-7.4, 31, E, 'NO STANDING\nNo sitting either'); sign(8.4, 14, W, 'ONE WAY\nSo’s the other one'); sign(-7.2, -22, E, 'SLOWER\nNo, slower than that'); sign(12.6, -44, S, 'ROUNDABOUT\nAny exit. They’re all here'); sign(-83, 30.6, S, 'END OF TOWN\nTurn round. It’s better'); put({ t: 'bench', u: 7.8, y: T, v: 45, ry: W }); put({ t: 'bench', u: -6.8, y: T, v: 36.5, ry: E }); sign(8, 46.8, W, 'PUBLIC COACH\nThree at once, or none');
  // odd bits of green in the corners
  for (let i = 0; i < 26; i++) { const a = i * 2.399, r = 70 + (i * 37) % 44, u = Math.round(Math.cos(a) * r), v = Math.round(Math.sin(a) * r); if (nearRoad(u, v, 7) || v < -44 || v > 92 || ground(X + u, Z + v) !== T || (u < -42 && v > 36) || (u > 44 && v < 76 && v > -14)) continue; put({ t: 'palm', u: u + 0.5, y: T, v: v + 0.5, h: 6 + (i % 4) }); }
}
