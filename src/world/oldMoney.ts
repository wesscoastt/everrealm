import { B } from './blocks';
import { MB } from './betterLand';
import { townKit, type PropIn } from './betterKit';
import { ESTATE_HOMES } from '../data/oldMoneyHomes';
import { hash2 } from './noise';
import { BUGGY_ROUND, BUGGY_STANDS, CLUB, GATE, HOLES, holeLine, LAKE, lieAt, MOAT, offLine, RING, ringOff } from './oldMoneyPlan';

// OLD MONEY, est. last Tuesday (docs/MUCH_BETTER.md): eight modern castles round a private lake, and a golf course, behind a gatehouse with a
// list. Nobody here has ever been cold. Where it all goes is oldMoneyPlan.ts; what the boards say is data/betterSigns.ts.

const X = MB.x, Z = MB.z, T = MB.y;
/** The sheds you rent a steam buggy from, and where each one's stood (game/Buggies.ts). */
export const BUGGY_SHED = { u0: -144, u1: -133, v0: 0, v1: 9 };

export function buildOldMoney(ground: (x: number, z: number) => number, set: (x: number, y: number, z: number, b: number) => void, prop: (p: PropIn) => void): void {
  const k = townKit(set, prop), { E, W, S, N, at, box, put, furn, lamp, light, sign, door, gap, flight, fascia, hoarding, keep, crown, turret, portcullis, pool, jetty } = k;
  const gy = (u: number, v: number) => ground(X + u, Z + v);

  // ---- The ground. Mown in stripes, and the road's been swept
  for (let v = -124; v <= 122; v++) for (let u = -338; u <= -119; u++) {
    const g = gy(u, v); if (g < 17) continue; const l = lieAt(u + 0.5, v + 0.5), ro = Math.abs(ringOff(u + 0.5, v + 0.5)), inroad = u >= RING.u1 - 14 && Math.abs(v - 20) <= 3; let top = 0;
    if (l === 'road' || inroad) top = B.Basalt; else if (ro <= 5 || (u >= RING.u1 - 14 && Math.abs(v - 20) <= 5)) top = ro <= 4 || Math.abs(v - 20) === 4 ? B.Marble : hash2(u, v, 9311) > 0.92 ? B.Ashlar : B.Travertine;
    else if (l === 'green') top = B.PuttingGreen; else if (l === 'sand') top = B.Sand;
    else if (l === 'tee') top = B.PuttingGreen;
    else if (l === 'fairway') { const h = HOLES.reduce((a, q) => (offLine(u, v, holeLine(q)).d < offLine(u, v, holeLine(a)).d ? q : a)); top = Math.floor(offLine(u, v, holeLine(h)).s / 4) & 1 ? B.Fairway : B.FairwayDark; }
    else if (v > 12 && g >= 18 && ringOff(u, v) < 0) top = (Math.floor((u + v) / 3) & 1) ? B.Fairway : B.FairwayDark; // (the lawns: in diagonals)
    if (top) { at(u, g - 1, v, top); for (let y = g; y < g + 3; y++) at(u, y, v, B.Air); }
    if ((l === 'road' || inroad) && ro < 0.6 && ((u + v) % 6 + 6) % 6 < 3) at(u, g - 1, v, B.Lime);
  }

  // ---- The gate. There's a list
  {
    for (const v0 of [10, 26]) { box(-129, -123, T - 1, T - 1, v0, v0 + 5, B.Ashlar); const top = keep({ u0: -129, u1: -123, v0, v1: v0 + 5, floors: 2, h: 5, glass: ['e', 'w'], every: 3, wall: B.Lime }); void top; }
    box(-128, -124, T + 6, T + 9, 16, 25, B.Lime); for (let v = 17; v <= 24; v++) for (const u of [-128, -124]) at(u, T + 7, v, v % 2 ? B.Glass : B.Lime); crown(-128, -124, 16, 25, T + 10); box(-126, -126, T + 4, T + 5, 16, 25, B.Bars); furn('mb_fascia', -122.8, T + 8.2, 20.5, E, 16); furn('mb_fascia', -129.2, T + 8.2, 20.5, W, 17);
    // the wall, which goes as far as you can see from the gate
    for (const [v0, v1] of [[2, 9], [32, 39]]) { box(-127, -126, T, T + 3, v0, v1, B.Lime); for (let v = v0; v <= v1; v += 2) box(-127, -126, T + 4, T + 4, v, v, B.Lime); } sign(-120.4, 40.6, E, 'YOU CAN WALK ROUND\nNobody ever has');
    door(-126, T, 15, 's', '#1f2f4a', undefined, 'panelled'); furn('desk', -126, T, 12.6, N); furn('chair', -126, T, 11.6, S); light(-126, T + 3.4, 12.6, 7); flight(-128, T, 11, 0, 1); furn('f_coatrack', -124.4, T, 11.6, 0);
    furn('mb_barrier', -121.4, T, 24.6, N); for (const v of [13.5, 27.5]) put({ t: 'palm', u: -119.5, y: T, v, h: 7 }); sign(-119.8, 15.6, E, 'OLD MONEY\nest. last Tuesday\nAre you on the list?');
  }

  // ---- The houses: what each one's got in it
  const living = (u: number, v: number, ry: number, y = T, tint = 0) => { furn('rug', u, y, v, ry, tint); furn('f_settle', u - Math.sin(ry) * -1.7, y, v - Math.cos(ry) * -1.7, ry + Math.PI); furn('f_roundtable', u, y, v); };
  const bedroom = (u: number, v: number, ry: number, y: number) => { furn('bed', u, y, v, ry); furn('f_plant', u + Math.cos(ry) * 1.5, y, v - Math.sin(ry) * 1.5); };
  const loungers = (u: number, v: number, n: number, ry: number, c: string) => { for (let i = 0; i < n; i++) put({ t: 'sunLounger', u: u + (ry === E || ry === W ? 0 : i * 2.4), y: T, v: v + (ry === E || ry === W ? i * 2.4 : 0), ry, color: c }); };
  const forSale = (id: string, off = 1.6) => { const h = ESTATE_HOMES.find((q) => q.id === id)!, [nu, nv] = h.side === 'n' ? [0, -1] : h.side === 's' ? [0, 1] : h.side === 'e' ? [1, 0] : [-1, 0], ry = Math.atan2(nu, nv); sign(h.door[0] + 0.5 + nu * off + Math.cos(ry) * 2.3, h.door[1] + 0.5 + nv * off - Math.sin(ry) * 2.3, ry, `FOR SALE\n${h.name}\n${h.price.toLocaleString('en-GB')} marks\n${h.says}`); };
  const path = (u0: number, u1: number, v0: number, v1: number) => box(u0, u1, T - 1, T - 1, v0, v1, B.Marble);

  // Dunearnin: the big one. A moat across the front with a bridge over it, a round tower, and a pool between you and the lake
  {
    box(-242, -220, T - 3, T - 3, 27, 28, B.Mosaic); box(-242, -220, T - 2, T - 1, 27, 28, B.Water); box(-232, -230, T - 1, T - 1, 26, 29, B.DarkPlanks); for (const u of [-233, -229]) for (const v of [26, 29]) box(u, u, T - 1, T + 1, v, v, B.PipeIron);
    keep({ u0: -240, u1: -222, v0: 30, v1: 41, glass: ['s', 'n'], slit: ['e', 'w'], floor: B.Marble }); keep({ u0: -236, u1: -224, v0: 32, v1: 40, y: T + 5, glass: ['s', 'e'], slit: ['n', 'w'] }); box(-235, -225, T + 4, T + 4, 33, 39, B.Floorboards);
    turret(-240, 31, 3.4, 4, { hat: 'slate' }); box(-239, -237, T, T + 2, 32, 34, B.Air); portcullis(-227, 30, 'n'); door(-231, T, 30, 'n', '#1f2f4a', 'home', 'panelled'); gap(-233, -232, 41, 41, 3); flight(-234, T, 34, 0, 1);
    living(-229, 37.6, S, T, 1); furn('hearth', -239, T, 38, E); furn('counter', -237, T, 39.8, N); furn('f_cupboard', -239, T, 40, E); furn('table', -236.4, T, 37); bedroom(-227, 34.2, S, T + 5); furn('f_bathtub', -234, T + 5, 38.6, N); furn('f_wardrobe', -229.6, T + 5, 33.4, S); furn('f_giltglass', -231.6, T + 5, 33.4, S); furn('mb_buggy', -225, T, 33.4, N, 1); for (const [u, v] of [[-236, 36], [-228, 36]]) { light(u, T + 3.4, v, 10); light(u + 2, T + 8.4, v, 9); }
    box(-243, -217, T - 1, T - 1, 42, 46, B.Terrazzo); pool(-238, -226, 43, 45); loungers(-222.5, 43, 2, W, '#3a86b8'); put({ t: 'parasol', u: -220.6, y: T, v: 44.6, color: '#f4efe2' }); path(-232, -230, 46, 49); jetty(-232, -230, 48, 57); put({ t: 'boat', u: -226.6, y: 15.9, v: 54, ry: 0.1 }); forSale('om1', 5); for (const u of [-247, -216]) put({ t: 'palm', u: u + 0.5, y: T, v: 29.5, h: 7 });
  }
  // The Glass Keep: three floors of glass and nowhere to get changed
  {
    keep({ u0: -207, u1: -194, v0: 30, v1: 41, glass: ['n', 's', 'e', 'w'], floor: B.Terrazzo, merlons: false }); crown(-207, -194, 30, 41, T + 5); keep({ u0: -205, u1: -196, v0: 32, v1: 40, y: T + 5, floors: 2, glass: ['n', 's', 'e', 'w'] }); box(-204, -197, T + 4, T + 4, 33, 39, B.Floorboards);
    for (const [u, v] of [[-207, 30], [-194, 41]]) turret(u, v, 2.2, 3, { glass: false }); door(-201, T, 30, 'n', '#3a86b8', 'home'); gap(-201, -200, 41, 41, 3); flight(-204, T, 34, 0, 1); flight(-198, T + 5, 37, 0, -1);
    living(-199.6, 36.8, S, T, 2); furn('counter', -204, T, 39.6, N); furn('f_bathtub', -200.5, T + 5, 34.2, S); furn('f_coatrack', -203, T + 5, 39, N); bedroom(-202.4, 37.8, N, T + 10); furn('f_giltglass', -203.8, T + 10, 34, E); for (const y of [T, T + 5, T + 10]) light(-200.5, y + 3.4, 36, 10);
    box(-208, -193, T - 1, T - 1, 42, 44, B.Terrazzo); loungers(-206, 43.2, 3, S, '#f4efe2'); put({ t: 'firepit', u: -196, y: T, v: 43.4 }); path(-211, -209, 44, 50); jetty(-212, -210, 50, 58); put({ t: 'boat', u: -208, y: 15.9, v: 56.4, ry: -0.1 }); forSale('om2'); path(-202, -200, 26, 29);
  }
  // Minimal: one room, one chair, and a wall with nothing on it that they had somebody in to do
  {
    keep({ u0: -192, u1: -180, v0: 54, v1: 67, h: 6, glass: ['w'], slit: [], floor: B.Lime, trim: B.Lime }); turret(-180, 54, 2.2, 2, {}); door(-180, T, 60, 'e', '#f4f0e6', 'home', 'panelled'); gap(-192, -192, 60, 61, 3); furn('chair', -186, T, 61, W); light(-186, T + 4.6, 58, 12, '#ffffff'); light(-186, T + 4.6, 64, 12, '#ffffff'); sign(-181.6, 63.5, W, 'PLEASE DON’T\nPUT ANYTHING DOWN');
    path(-179, -177, 59, 61); path(-198, -193, 60, 61); jetty(-206, -198, 60, 61); forSale('om3'); box(-179, -179, T, T, 62, 66, B.Lime); box(-179, -179, T, T, 55, 57, B.Lime);
  }
  // Battlements at Lakeside: two hundred and fourteen of them
  {
    keep({ u0: -267, u1: -254, v0: 81, v1: 92, floors: 2, glass: ['n'], slit: ['s', 'e', 'w'] }); for (const [u, v] of [[-267, 81], [-254, 81], [-267, 92], [-254, 92]]) turret(u, v, 2.3, 3); keep({ u0: -263, u1: -258, v0: 84, v1: 89, y: T + 10, glass: ['n'], slit: ['s', 'e', 'w'] });
    door(-260, T, 92, 's', '#6a1a2a', 'home', 'iron'); gap(-261, -260, 81, 81, 3); portcullis(-258, 92, 's'); flight(-265, T, 84, 0, 1); flight(-256, T + 5, 88, 0, -1); box(-257, -256, T + 10, T + 12, 84, 84, B.Air); box(-258, -258, T + 10, T + 11, 86, 86, B.Air);
    living(-260, 84.6, N, T, 0); furn('hearth', -255.6, T, 86, W); furn('counter', -264.6, T, 89.6, E); bedroom(-262, 84, S, T + 5); furn('f_wardrobe', -265.4, T + 5, 83, E); furn('f_bathtub', -260, T + 5, 89.4, N); furn('f_weaponrack', -262.6, T, 90.6, N); for (const y of [T, T + 5]) for (const u of [-263, -257]) light(u, y + 3.4, 86.5, 10);
    // the kennel's got them. So has the pond
    keep({ u0: -251, u1: -248, v0: 85, v1: 88, h: 3, slit: ['s'] }); gap(-250, -250, 88, 88, 2); sign(-246.6, 89.4, S, 'DOG\nSir Reginald'); crown(-251, -245, 78, 82, T); box(-250, -246, T - 2, T - 1, 79, 81, B.Water); path(-261, -259, 93, 97); path(-261, -259, 74, 80); jetty(-250, -248, 66, 77); box(-259, -248, T - 1, T - 1, 74, 76, B.Marble); forSale('om4');
  }
  // The Starter Castle: it's a tower. There's a room up it
  {
    keep({ u0: -205, u1: -198, v0: 83, v1: 91, floors: 3, glass: ['n'], slit: ['s', 'e', 'w'] }); turret(-198, 83, 1.9, 4, { hat: 'red' }); door(-202, T, 91, 's', '#3a6a4a', 'home', 'painted'); gap(-202, -202, 83, 83, 2); flight(-204, T, 86, 0, 1); flight(-200, T + 5, 88, 0, -1); furn('table', -200.4, T, 88); furn('hearth', -199.2, T, 86, W); furn('f_armchair', -202.4, T + 5, 85, S); bedroom(-202.6, 87, S, T + 10); for (const y of [T, T + 5, T + 10]) light(-201.5, y + 3.4, 87, 8);
    path(-203, -201, 92, 97); path(-203, -201, 78, 82); jetty(-209, -208, 67, 78); box(-208, -203, T - 1, T - 1, 77, 78, B.Marble); forSale('om5'); put({ t: 'bench', u: -196, y: T, v: 87, ry: E });
  }

  // ---- And three that are lived in. The Crumbs won theirs in a raffle
  {
    keep({ u0: -268, u1: -255, v0: 29, v1: 40, floors: 2, glass: ['s', 'n'], slit: ['e', 'w'] }); turret(-255, 29, 2.6, 3, { hat: 'red' }); door(-262, T, 29, 'n', '#c8743a', 'home', 'painted'); gap(-262, -261, 40, 40, 3); flight(-266, T, 32, 0, 1); furn('table', -260, T, 34); furn('stool', -261.4, T, 34); furn('stool', -258.6, T, 34); furn('stool', -260, T, 35.4); furn('hearth', -256.4, T, 35, W); furn('dresser', -263.4, T, 39, N); furn('f_washing', -258, T, 38.4, N);
    for (const [u, v] of [[-264.4, 31.6], [-262, 31.6], [-259.6, 31.6]]) furn('bed', u, T + 5, v, S); furn('f_cradle', -257.4, T + 5, 32, W); furn('bed', -258, T + 5, 38, N); for (const y of [T, T + 5]) for (const u of [-264, -258]) light(u, y + 3.4, 35, 10);
    // what was the pool is cabbages, and the washing's on the battlements
    box(-266, -256, T - 1, T - 1, 42, 46, B.Terrazzo); box(-265, -257, T - 1, T - 1, 43, 45, B.Farmland); put({ t: 'bedPlants', u: -261, y: T, v: 44.5, len: 8 } as never); for (const u of [-264, -261, -258]) put({ t: 'bedPlants', u: u + 0.5, y: T, v: 44.5 } as never);
    put({ t: 'washLine', u: -261.5, y: T + 11, v: 35, len: 9, ry: 0 }); put({ t: 'washLine', u: -271.5, y: T, v: 36, len: 7, ry: E }); furn('barrel', -269.4, T, 31); furn('barrel', -269.6, T, 32.4); furn('f_armchair', -258, T, 26.6, N); sign(-265.5, 27.4, N, 'THE CRUMBS\nWe won it'); path(-263, -261, 26, 28);
  }
  // Dame Ottoline knocked down a real one to build it
  {
    keep({ u0: -282, u1: -271, v0: 54, v1: 67, glass: ['e', 'w'], slit: ['n', 's'], floor: B.Marble, wall: B.Travertine }); keep({ u0: -282, u1: -275, v0: 56, v1: 65, y: T + 5, glass: ['e'], slit: ['n', 's', 'w'], wall: B.Travertine }); box(-281, -276, T + 4, T + 4, 57, 64, B.Floorboards); turret(-271, 54, 3, 3, { wall: B.Travertine }); door(-282, T, 60, 'w', '#3a2a4a', 'home', 'carved'); gap(-271, -271, 61, 62, 3); flight(-280, T, 59, 0, 1);
    living(-274.6, 58.6, E, T, 0); furn('hearth', -276, T, 65.4, N); furn('counter', -279.6, T, 65.6, N); furn('f_armourstand', -280.6, T, 57, E); furn('f_hanging', -277, T, 55.4, S); bedroom(-278, 62.4, N, T + 5); furn('f_wardrobe', -280.4, T + 5, 57.6, E); light(-277, T + 3.4, 60, 11); light(-278.5, T + 8.4, 61, 9);
    // what's left of the real one's in the garden, with a rope round it
    for (const [u, v, h] of [[-268, 68, 3], [-267, 68, 2], [-266, 68, 4], [-265, 68, 1], [-268, 69, 1], [-268, 70, 2]]) for (let y = 0; y < h; y++) at(u, T + y, v, y % 2 ? B.MossyCobble : B.StoneBrick); furn('mb_rope', -266.5, T, 66, 0); sign(-264, 66, S, 'PART OF THE OLD CASTLE\nIt was in the way'); path(-270, -262, 60, 62); jetty(-262, -254, 60, 62); loungers(-268, 57, 2, E, '#8a6ab0'); put({ t: 'parasol', u: -266.4, y: T, v: 58.2, color: '#3a2a4a' });
  }
  // Sir Gawen Pike fought a dragon once. He's had the glass boarded up
  {
    keep({ u0: -238, u1: -223, v0: 82, v1: 92, floors: 2, glass: ['n', 's'], slit: ['e', 'w'], wall: B.Lime }); for (const v of [82, 92]) for (let u = -237; u <= -224; u++) if (Math.abs(u + 231) > 1) for (let f = 0; f < 2; f++) box(u, u, T + f * 5 + (hash2(u, f, 9312) > 0.35 ? 0 : 1), T + f * 5 + (hash2(u, f, 9313) > 0.3 ? 3 : 2), v, v, hash2(u, v + f, 9314) > 0.5 ? B.Planks : B.DarkPlanks);
    turret(-238, 92, 2.5, 3, { wall: B.StoneBrick }); door(-231, T, 92, 's', '#4a3020', 'home', 'iron'); gap(-231, -230, 82, 82, 2); flight(-236, T, 85, 0, 1); furn('hearth', -224.6, T, 87, W); furn('f_armchair', -227, T, 86, E); furn('table', -229, T, 89); furn('f_weaponrack', -232.6, T, 91, N); furn('f_armourstand', -226, T, 91, N); furn('f_armourstand', -228, T, 91, N); furn('bed', -226, T + 5, 84.4, S); furn('chest', -229, T + 5, 84, S); light(-231, T + 3.4, 87, 9); light(-230, T + 8.4, 87, 8);
    put({ t: 'dragonHead', u: -230.5, y: T + 6.6, v: 93.3, ry: S } as never); furn('crate', -221, T, 90, 0.2); furn('barrel', -221, T, 88.4); sign(-233.4, 94.2, S, 'SIR G. PIKE\nI can see you\nSo I’ve stopped it'); path(-232, -230, 93, 97); path(-232, -230, 74, 81); jetty(-232, -230, 64, 75); put({ t: 'bench', u: -234, y: T, v: 78.4, ry: N });
  }

  // ---- The lake: a fountain that can't be turned off, an island with a duck house on it bigger than yours, and rules
  {
    for (let b = -3; b <= 3; b++) for (let a = -4; a <= 4; a++) if (Math.hypot(a / 1.3, b) < 3.2) { box(-244 + a, -244 + a, 10, T - 3, 60 + b, 60 + b, B.Dirt); at(-244 + a, T - 2, 60 + b, B.FlowerGrass); } keep({ u0: -246, u1: -243, v0: 59, v1: 62, y: T - 1, h: 3, slit: ['e', 'w'] }); gap(-244, -244, 62, 62, 2, T - 1); sign(-241.4, 62.2, E, 'DUCKS\nBy appointment', T - 1);
    sign(-214.5, 47.4, N, 'PRIVATE LAKE\nNo swimming. No falling'); sign(-243, 77, S, 'PRIVATE LAKE\nNo looking');
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, u = LAKE.u + Math.cos(a) * (LAKE.ru + 3.2), v = LAKE.v + Math.sin(a) * (LAKE.rv + 3); if (i % 5 === 0) continue; if (i % 2) lamp(u, gy(Math.floor(u), Math.floor(v)), v); else if (hash2(i, 3, 9315) > 0.4) put({ t: 'poppy', u, y: gy(Math.floor(u), Math.floor(v)), v } as never); }
  }

  // ---- The clubhouse. The bar's in the keep, where the boiling oil would go
  {
    const C = CLUB; keep({ u0: C.u0, u1: C.u1, v0: C.v0, v1: C.v1, h: 6, glass: ['n', 'w', 's'], slit: ['e'], floor: B.Floorboards, every: 5 }); for (const [u, v] of [[C.u0, C.v0], [C.u0, C.v1], [C.u1, C.v0], [C.u1, C.v1]]) turret(u, v, 2.4, 2, { hat: 'slate' }); keep({ u0: -163, u1: -156, v0: -4, v1: 5, y: T + 6, h: 5, glass: ['n', 's'], slit: ['e', 'w'] });
    door(-160, T, C.v1, 's', '#1f2f4a', 'inn', 'carved'); door(-159, T, C.v1, 's', '#1f2f4a', undefined, 'carved'); door(C.u0, T, 1, 'w', '#1f2f4a', undefined); gap(-160, -159, C.v0, C.v0, 3); fascia(18, -159, T + 4.9, C.v1 + 1.3, S); fascia(18, -159, T + 4.9, C.v0 - 0.3, N); put({ t: 'banner', u: -164.5, y: T + 5.4, v: C.v1 + 1.4, ry: S, kind: 'corvo' } as never); put({ t: 'banner', u: -153.5, y: T + 5.4, v: C.v1 + 1.4, ry: S, kind: 'corvo' } as never);
    for (const u of [-155.5, -153.2]) furn('counter', u, T, -3, S); furn('shelves', -155.5, T, -6.4, S); furn('shelves', -153, T, -6.4, S); furn('barrel', -151, T, -6); furn('barrel', -151, T, -4.8); furn('mb_fascia', -154.2, T + 3.6, -6.9, S, 19);
    for (const [u, v] of [[-166, -4], [-166, 4], [-162.6, -5]]) { furn('f_roundtable', u, T, v); furn('f_armchair', u - 1.5, T, v, E); furn('f_armchair', u + 1.5, T, v, W); } furn('hearth', -150.6, T, 4, W); furn('f_armchair', -152.6, T, 3, E); furn('f_armchair', -152.6, T, 5.4, E); furn('counter', -165, T, 7, S); furn('mb_clubs', -167, T, 7.4, N); furn('mb_clubs', -163, T, 7.4, N); furn('mb_cabinet', -156, T, 7.6, N);
    for (const [u, v] of [[-165, 0], [-159, 0], [-153, 0], [-165, 6]]) light(u, T + 4.4, v, 11); for (const u of [-163.5, -155.5]) furn('lamp', u, T + 5, 3);
    // the terrace
    box(-174, -171, T - 1, T - 1, -8, -3, B.Terrazzo); box(-170, -149, T - 1, T - 1, -13, -9, B.Terrazzo); for (const u of [-167, -161.5, -155.5, -151]) { put({ t: 'parasol', u, y: T, v: -11.5, color: '#1f2f4a' }); } path(-161, -158, 10, 15); for (const u of [-163, -156]) put({ t: 'planter', u, y: T, v: 11.4, ry: S, tint: 1 }); hoarding(12, -141, 33.5, N, T);
  }
  // ---- Steam buggies, by the quarter hour
  {
    const Q = BUGGY_SHED; box(Q.u0, Q.u1, T - 1, T - 1, Q.v0, Q.v1 + 2, B.BrickPave); for (const u of [Q.u0, Q.u1]) for (const v of [Q.v0, Q.v1]) box(u, u, T, T + 4, v, v, B.Lime); box(Q.u0, Q.u1, T, T + 4, Q.v0, Q.v0, B.Lime); box(Q.u0, Q.u1, T + 5, T + 5, Q.v0, Q.v1, B.Ashlar); crown(Q.u0, Q.u1, Q.v0, Q.v1, T + 6); fascia(20, -138, T + 4.2, Q.v1 + 1.3, S); furn('mb_boiler', -141, T, 2.4, S); furn('barrel', -135, T, 2); furn('f_logbasket', -136.6, T, 2); light(-138, T + 4, 5, 11); sign(-131.4, 11, S, 'NOT IN THE WATER\nThey can’t swim\nNeither can the deposit');
  }

  // ---- The course: a board at every tee, a flag at every hole, and a bridge over the moat for people who aren't playing it properly
  for (const h of HOLES) {
    const [tu, tv] = h.tee, [cu, cv] = h.cup, next = h.via[0] ?? h.cup, a = Math.atan2(next[0] - tu, next[1] - tv), ry = a + Math.PI; furn('mb_teeboard', tu + Math.cos(a) * -3.6 + 0.5, T, tv + Math.sin(a) * 3.6 + 0.5, ry, h.n); for (const s of [-1, 1]) furn('mb_teeball', tu + 0.5 + Math.cos(a) * 1.7 * s, T, tv + 0.5 - Math.sin(a) * 1.7 * s, 0); furn('mb_pin', cu + 0.5, T, cv + 0.5, 0, h.n); put({ t: 'bench', u: tu + 0.5 + Math.cos(a) * 4.4, y: gy(Math.floor(tu + Math.cos(a) * 4.4), Math.floor(tv - Math.sin(a) * 4.4)), v: tv + 0.5 - Math.sin(a) * 4.4, ry });
  }
  {
    const M = MOAT; for (let u = M.u0 - 2; u <= M.u1 + 2; u++) { for (let v = -90; v <= -86; v++) { at(u, T - 1, v, v === -90 || v === -86 ? B.Ashlar : B.Flagstone); for (let y = T; y < T + 3; y++) at(u, y, v, B.Air); if (v === -90 || v === -86) { at(u, T, v, B.Lime); if (u % 2 === 0) at(u, T + 1, v, B.Lime); } } if ((u - M.u0) % 7 === 3) box(u, u + 1, 11, T - 2, -90, -86, B.Ashlar); }
    for (const v of [-112, -84]) for (let u = M.u0; u <= M.u1; u++) if (Math.hypot(0, 0) === 0 && hash2(u, v, 9316) > 0.5) at(u, gy(u, v) - 1, v, B.Ashlar);
  }
  // The Ruin: it came on a boat, with the moss already on it
  {
    const [cu, cv] = HOLES[3].cup; for (let b = -12; b <= 12; b++) for (let a = -12; a <= 12; a++) { const d = Math.hypot(a, b); if (d < 9.3 || d > 10.6) continue; const ang = Math.atan2(b, a), h = Math.round(1.6 + Math.sin(ang * 3 + 0.7) * 2.2 + hash2(a, b, 9317) * 2.4); if (ang < -2.2 || ang > 2.9) continue; const g = gy(cu + a, cv + b); for (let y = 0; y < h; y++) at(cu + a, g + y, cv + b, hash2(a + y, b, 9318) > 0.45 ? B.StoneBrick : hash2(a, b + y, 9319) > 0.5 ? B.MossyCobble : B.MossyStone); }
    const A = [cu + 1, cv - 10]; box(A[0] - 2, A[0] + 2, T, T + 3, A[1], A[1], B.Air); for (const s of [-3, 3]) box(A[0] + s, A[0] + s, T, T + 5, A[1], A[1], B.StoneBrick); box(A[0] - 3, A[0] + 3, T + 6, T + 6, A[1], A[1], B.StoneBrick); for (const s of [-2, 2]) at(A[0] + s, T + 5, A[1], B.MossyCobble); sign(cu + 12.6, cv + 2, E, 'RUIN\nDelivered and fitted', gy(Math.floor(cu + 12.6), cv + 2));
  }
  // a halfway hut, because it's nearly fifty yards since the bar
  { keep({ u0: -286, u1: -282, v0: -58, v1: -54, y: gy(-284, -56), h: 4, slit: ['n', 's', 'w'], glass: ['e'] }); const y = gy(-284, -56); box(-281, -279, y - 1, y - 1, -58, -54, B.Flagstone); box(-281, -279, y, y + 3, -58, -54, B.Air); gap(-282, -282, -57, -56, 2, y); furn('counter', -283.6, y, -54.9, N); furn('barrel', -285, y, -57); light(-284, y + 2.6, -56, 7); sign(-280.4, -53.6, E, 'HALFWAY\nIt’s about a third', y); }

  // ---- Trees: palms along the road, cypresses between the holes, and nothing on a fairway
  for (let i = 0; i < 46; i++) { const t = i / 46 * 2 * Math.PI, cu = (RING.u0 + RING.u1) / 2, cv = (RING.v0 + RING.v1) / 2, u = Math.round(cu + Math.cos(t) * 66), v = Math.round(cv + Math.sin(t) * 49), o = ringOff(u, v); if (o < 5.5 || o > 13 || gy(u, v) < 17 || v < 13 || u > -152) continue; put({ t: 'palm', u: u + 0.5, y: gy(u, v), v: v + 0.5, h: 7 + (i % 3) }); }
  for (let v = -112; v <= 8; v += 1) for (let u = -328; u <= -146; u += 1) {
    if (hash2(u, v, 9320) < 0.986) continue; const g = gy(u, v); if (g < 18 || lieAt(u, v) !== 'rough' || offLine(u, v, BUGGY_ROUND).d < 3.4 || HOLES.some((h) => offLine(u, v, holeLine(h)).d < h.w + 4 || Math.hypot(u - h.cup[0], v - h.cup[1]) < 14 || Math.hypot(u - h.tee[0], v - h.tee[1]) < 9) || (u > CLUB.u0 - 8 && v > CLUB.v0 - 9) || (u > -292 && u < -276 && v > -64 && v < -48) || (u > MOAT.u0 - 6 && u < MOAT.u1 + 6 && v < -80)) continue;
    const tall = 6 + Math.floor(hash2(u, v, 9321) * 5); if (hash2(u, v, 9322) > 0.35) { at(u, g, v, B.CypressLog); for (let y = 1; y < tall; y++) { at(u, g + y, v, y < tall - 1 ? B.CypressLog : B.CypressLeaves); const r = y < 2 || y > tall - 2 ? 0 : 1; if (r) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) at(u + a, g + y, v + b, B.CypressLeaves); } at(u, g + tall, v, B.CypressLeaves); } else put({ t: 'palm', u: u + 0.5, y: g, v: v + 0.5, h: 7 + Math.floor(hash2(u, v, 9323) * 3) });
  }
  for (const [u, v] of [[-174, 13], [-196, 13.4], [-220, 13.2], [-246, 13.4], [-272, 13.2]] as const) lamp(u, T, v); for (const u of [-278, -246, -214, -184]) lamp(u, T, 107.4); for (const v of [44, 70]) { lamp(-293.4, T, v); lamp(-166.4, T, v); } lamp(-150, T, 26.5); lamp(-138, T, 26.5); sign(-165.4, 56, W, 'SLOW\nChildren being collected'); sign(-294, 56, E, 'NO THROUGH ROAD\nIt’s a circle'); void GATE;
  // and a buggy stood at each of the other places you can hire one
  for (const s of BUGGY_STANDS.slice(1, 3)) { box(Math.floor(s.u) - 2, Math.floor(s.u) + 6, T - 1, T - 1, Math.floor(s.v) - 2, Math.floor(s.v) + 2, B.BrickPave); furn('mb_buggy', s.u + 4, s.y, s.v, s.yaw, 3); sign(s.u - 2.4, s.v - 1.6, 0, 'STEAM BUGGIES\n15 marks\nIt can’t swim. Don’t ask it'); }
}
