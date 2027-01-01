import { B } from './blocks';
import { hash2 } from './noise';
import { heightAt, type Flatten } from './terrain';
import type { PropDesc } from './sites';
import type { TownKit } from './countyTowns';
import { bare, flags, path } from './farSteads';
import { MOLL, PITCH, SKELL } from '../data/morrowSteads';

// Morrow's three far places (data/morrowSteads.ts): a school for fourteen with one child in it, a stage on the edge of a cliff, and a
// pond with a stand. What their stories change (who's at the desks, what's on the stage, what's in the water) is data/storyProps.ts.

const g = (x: number, z: number) => Math.round(heightAt(Math.floor(x), Math.floor(z)));
const prop = (k: TownKit, ...p: PropDesc[]) => { k.s.props.push(...p); };
const on = (k: TownKit, t: PropDesc['t'], x: number, z: number, more: Partial<PropDesc> = {}) => prop(k, { t, x, y: g(x, z), z, ...more });
const item = (k: TownKit, name: string, x: number, y: number, z: number, ry = 0, tint = 0) => prop(k, { t: 'furn', item: name, x, y, z, ry, tint });

// ------------------------------------------------------------------------------------------------ Skell School

export function buildSkell(k: TownKit, G: number): void {
  const { x: cx, z: cz, house: H } = SKELL;
  k.house(H.x0, H.z0, H.w, H.d, 1, G, 'slate', 's', { role: 'vacant', wall: B.GraniteWall, front: 'granite', stone: B.Granite, chimney: false, signs: false, doorPaint: '#3a5a7a', look: { skin: 'granite', pitch: 1.05 }, trim: ['hood'] });
  for (let x = H.x0 + 1; x < H.x0 + H.w - 1; x++) for (let z = H.z0 + 1; z < H.z0 + H.d - 1; z++) k.set(x, G - 1, z, B.Floorboards);
  item(k, 'mw_teacher', 5448.2, G, -439.4); item(k, 'mw_stove', 5447.1, G, -435.9, Math.PI / 2); prop(k, { t: 'smoke', x: 5447.1, y: G + 6, z: -435.9 }, { t: 'glow', x: 5447.6, y: G + 1, z: -436.2, r: 5, color: '#ff9a4a', lit: true });
  item(k, 'f_globe', 5446.9, G, -441.1); item(k, 'f_bookcase', 5455.6, G, -440.6); item(k, 'lamp', 5450.5, G + 3, -438.5); item(k, 'lamp', 5454.5, G + 3, -438.5);
  // The yard: flags in front of the door, and what you can play at on your own
  for (let x = H.x0 - 1; x < H.x0 + H.w + 2; x++) for (let z = H.z0 + H.d; z < cz - 1; z++) if (hash2(x, z, 2901) < 0.9) k.set(x, G - 1, z, hash2(x, z, 2903) < 0.6 ? B.Flagstone : B.Granite);
  item(k, 'mw_bell', SKELL.bell.x, G, SKELL.bell.z, 0); item(k, 'mw_hop', 5448.5, G, cz + 2.5); item(k, 'mw_seesaw', cx - 10.5, G, cz + 4.5, 0.35); item(k, 'mw_notice', cx + 6.5, G, cz + 9.5, 0.3, 2);
  for (const [x, z] of [[cx - 11, cz + 4], [cx - 10, cz + 4]]) k.set(Math.floor(x), G, z, B.Barrier);
  k.drystone(cx - 15, cz - 14, cx - 15, cz + 11); k.drystone(cx - 15, cz + 11, cx + 3, cz + 11); k.drystone(cx - 15, cz - 14, cx + 6, cz - 14);
  // The Becks' hut, up behind, and the sheep they're out with till it's dark
  k.house(cx + 11, cz - 19, 7, 6, 1, G, 'turf', 's', { wall: B.Peat, frame: B.PineLog, stone: B.Cobble, stack: B.Cobble, role: 'home', closed: true, look: { pitch: 0.8 }, doorPaint: '#6a4a2e' });
  k.drystone(cx + 9, cz - 8, cx + 18, cz - 8); k.drystone(cx + 18, cz - 8, cx + 18, cz - 1); k.drystone(cx + 9, cz - 8, cx + 9, cz - 1);
  for (let x = cx + 10; x < cx + 18; x++) for (let z = cz - 7; z < cz; z++) if (hash2(x, z, 2905) < 0.4) k.set(x, G - 1, z, B.Path);
  k.haystack(cx + 15, cz - 5, 1);
  k.s.animals = [[cx + 12, cz - 4], [cx + 13, cz - 3], [cx + 15, cz - 2], [cx + 11, cz - 6], [cx + 20, cz + 5], [cx + 22, cz + 8], [cx - 20, cz + 2]].map(([x, z], i) => ({ kind: 'sheep' as const, x: x + 0.5, z: z + 0.5, r: i < 4 ? 2.5 : 7, pal: {} }));
  // The cart road: in from the south, and the carter's place to turn
  path(k, [[cx - 1, cz - 3], [cx + 5, cz + 6], [cx + 9, cz + 14], [cx + 12, cz + 30]], [B.Gravel, B.Path, B.Flagstone], 3); path(k, [[cx + 7, cz + 7], [cx + 16, cz + 6]], [B.Gravel, B.Path], 5); path(k, [[cx + 14, cz - 12], [cx + 7, cz - 3], [cx + 5, cz + 4]], [B.Path, B.Gravel], 2);
  on(k, 'cart', SKELL.cart.x, SKELL.cart.z, { ry: 0 }); item(k, 'mw_mule', SKELL.cart.x, G, SKELL.cart.z + 3.4, Math.PI / 2);
  on(k, 'woodpile', H.x0 + H.w + 1.2, H.z0 + 3, { len: 4, ry: Math.PI / 2 }); on(k, 'barrel', H.x0 - 0.9, H.z0 + H.d - 1.4); on(k, 'bench', 5455.4, -433.3, { ry: 0 }); on(k, 'lantern', cx + 2.2, cz - 2.2); on(k, 'lantern', cx + 4.5, cz + 11.5); on(k, 'washLine', cx + 20, cz - 15, { len: 4, ry: Math.PI / 2 });
  for (const [x, z, s] of [[cx - 18, cz - 9, 1.2], [cx - 17, cz - 18, 1.4], [cx - 3, cz - 20, 1.1], [cx + 23, cz - 8, 1.1]]) k.tree(x, z, g(x, z), s);
  bare(k, SKELL.cart, 3, B.Gravel); k.rect(cx - 15, cz - 14, cx + 20, cz + 13);
  k.s.impostor.push({ x: H.x0 + H.w / 2, y: G + 4, z: H.z0 + H.d / 2, w: H.w, h: 9, d: H.d, color: '#5a5e66' }, { x: cx + 14.5, y: G + 3, z: cz - 16, w: 7, h: 6, d: 6, color: '#4a4236' });
}

// ------------------------------------------------------------------------------------------------ Bru's Pitch

export function buildPitch(k: TownKit, G: number): void {
  const { x: cx, z: cz, stage: S } = PITCH;
  // The stage: a block up, trestle and plank, with a step either end
  for (let x = 5849; x < 5859; x++) for (let z = 249; z < 254; z++) { k.clearUp(x, z, G, G + 9); k.set(x, G, z, z === 253 ? B.DarkPlanks : hash2(x, z, 2911) < 0.5 ? B.Planks : B.Floorboards); }
  k.rect(5848, 247, 5859, 255); item(k, 'mw_cloth', S.x, G + 1, 249.4, 0, 0); // (the painted-over one is a story prop, hung in front of it)
  for (const x of [5848.4, 5859.6]) { prop(k, { t: 'cresset', x, y: G, z: 254.6 }, { t: 'flame', x, y: G + 1.35, z: 254.6, r: 0.3 }, { t: 'glow', x, y: G + 1.8, z: 254.6, r: 9, color: '#ffb45a', lit: true }); }
  for (let r = 0; r < 3; r++) for (const x of [5852.2, 5856.6]) if (r || x < 5855) on(k, 'logSeat', x, 257.4 + r * 2.3, { len: 3, ry: 0 });
  on(k, 'bench', PITCH.gran.x + 1.8, PITCH.gran.z + 0.1, { ry: Math.PI });
  // Her tent, his wagon, and the fire between
  prop(k, { t: 'bellTent', x: 5865.5, y: G, z: 247.6, ry: -0.35, r: 3.4, color: '#a8382c', hull: '#e8dcc0' }, { t: 'coveredWagon', x: 5867.5, y: G, z: 260.5, ry: 0.5, color: '#3a6a6a' });
  for (const [x, z] of [[5864, 246], [5865, 246], [5866, 246], [5866, 247], [5864, 245], [5865, 245], [5866, 245]]) k.set(x, G, z, B.Barrier);
  on(k, 'firepit', 5862.5, 257.5); on(k, 'logSeat', 5864.6, 256.4, { len: 1.8, ry: 1.1 }); on(k, 'crate', 5861.2, 249.4, { ry: 0.3 }); on(k, 'crate', 5861, 250.6, { ry: -0.2 }); on(k, 'barrel', 5868.5, 251.6); on(k, 'washLine', 5869.5, 254, { len: 3.5, ry: 1.3 });
  for (const [a, b, c, d] of [[5847, 255.6, 5847, 264.6], [5847, 264.6, 5861, 264.6], [5861, 264.6, 5861, 255.6]] as const) flags(k, a, b, c, d, '#c8583a');
  on(k, 'stall', 5845.4, 255.2, { ry: 0.3, color: '#a8382c' }); on(k, 'lantern', 5847.4, 262.4); on(k, 'lantern', 5860, 262.4); on(k, 'lantern', 5841.5, 274);
  item(k, 'mw_buckets', PITCH.lali.x - 0.2, G, PITCH.lali.z + 1.3, 0.2);
  // Trodden by everybody who's stood here; and the slate road along the rim that Marçal's got to use
  for (let x = 5847; x < 5862; x++) for (let z = 254; z < 265; z++) { const h = hash2(x, z, 2913), d = Math.hypot((x - 5854) / 8, (z - 259) / 6); if (d + h * 0.3 < 1.05) k.set(x, g(x, z) - 1, z, h < 0.75 ? B.Path : B.Gravel); }
  path(k, [[5842, 244], [5843, 256], [5843, 270], [5849, 284]], [B.Gravel, B.Path, B.Stone], 4); path(k, [[5855, 264], [5860, 272], [5872, 280]], [B.Path, B.Gravel], 3); path(k, [[5862, 254], [5857, 259]], [B.Path, B.Gravel], 2);
  // A rope rail on the rest of the edge; somebody thought of it, and ran out of rope
  for (let z = 245; z < 259; z += 2) { let x = 5842; while (x > 5822 && g(x - 1, z) > G - 3) x--; if (x > 5823) on(k, 'linePost', x + 1.5, z + 0.5, { h: 1 }); }
  k.rect(5841, 244, 5870, 275);
  for (const [x, z, s] of [[cx + 17, cz + 15, 1.1], [cx + 19, cz - 16, 1.3], [cx - 8, cz - 17, 1]]) k.tree(x, z, g(x, z), s);
  bare(k, { x: 5867.5, z: 260.5 }, 4.6, B.Path);
  k.s.impostor.push({ x: S.x, y: G + 3, z: 249.5, w: 10, h: 6, d: 1, color: '#c8703a' }, { x: 5865.5, y: G + 2, z: 247.6, w: 6, h: 4.5, d: 6, color: '#c0685a' });
}

// ------------------------------------------------------------------------------------------------ Moll's Pool

/** The pool's let down below the sea, so that it's the swamp's own water in it. */
export const MOLL_FLATS: Flatten[] = ([[6345, 2747, 3], [6349, 2746, 5], [6354, 2747, 6], [6359, 2748, 4], [6362, 2748, 2]] as const).map(([x, z, r]) => ({ x, z, r0: r, r1: r + 2, h: 12 }));

export function buildMollsPool(k: TownKit, G: number): void {
  const { shed: H, slip: L } = MOLL;
  // The boathouse: tarred board on piles, with its back to the path, and open where you can't see in
  const x1 = H.x0 + H.w - 1, z1 = H.z0 + H.d - 1;
  for (let x = H.x0; x <= x1; x++) for (let z = H.z0; z <= z1; z++) {
    k.clearUp(x, z, G, G + 9); k.set(x, G - 1, z, B.Floorboards); const corner = (x === H.x0 || x === x1) && (z === H.z0 || z === z1);
    if (corner || ((x - H.x0) % 4 === 0 && z % 3 === 0)) for (let y = g(x, z) - 2; y < G - 1; y++) k.set(x, y, z, B.OakLog);
    if (corner || (z === z1 && (x === H.x0 + 4 || x === x1 - 3))) { for (let y = 0; y < 3; y++) k.set(x, G + y, z, B.OakLog); continue; }
    if (x === H.x0 || x === x1 || z === H.z0) for (let y = 0; y < 3; y++) k.set(x, G + y, z, y === 1 && ((x === H.x0 && z === H.z0 + 3) || (x === x1 && z === H.z0 + 3)) ? B.BottleGreen : B.TarBoard);
  }
  prop(k, { t: 'roof', x: H.x0 + H.w / 2, y: G + 3, z: H.z0 + H.d / 2, len: H.w, span: H.d, ry: 0, mat: 'oldthatch', roof: { shape: 'halfhip', pitch: 0.95, skin: 'tar', cover: 'moss' } });
  k.rect(H.x0 - 2, H.z0 - 2, x1 + 2, z1 + 2);
  prop(k, { t: 'door', x: x1 - 2, y: G, z: H.z0 - 0.02, ry: Math.PI, color: '#4a5a3a' }, { t: 'glow', x: H.x0 + 6, y: G + 2.4, z: H.z0 + 3.5, r: 7, color: '#ffb870', lit: true }, { t: 'furn', item: 'lamp', x: H.x0 + 3.5, y: G + 2.6, z: H.z0 + 3.5 });
  item(k, 'f_tarshelf', H.x0 + 6.4, G, H.z0 + 1.3); prop(k, { t: 'barrel', x: H.x0 + 1.6, y: G, z: H.z0 + 1.6 }, { t: 'crate', x: H.x0 + 2.7, y: G, z: H.z0 + 1.6, ry: 0.2 });
  // (floorboards, not planks: a deck of planks has steps laid up to whatever's above it, sites.ts dockSteps)
  // The slip: out from the boathouse's corner, and down into the pool a board at a time
  for (let x = x1 - 2; x < 6346; x++) for (let z = 2745; z < 2749; z++) { const y = x < 6340 ? G - 1 : x < 6342 ? G - 2 : x < 6344 ? G - 3 : G - 4; k.clearUp(x, z, y + 1, G + 5); k.set(x, y, z, hash2(x, z, 2921) < 0.6 ? B.Planks : B.DarkPlanks); if (x > 6341) for (let j = y + 1; j < 16; j++) k.set(x, j, z, B.Water); if ((z === 2745 || z === 2748) && x % 3 === 0) for (let j = g(x, z) - 1; j < y; j++) k.set(x, j, z, B.OakLog); }
  prop(k, { t: 'boat', x: 6349, y: 15.5, z: 2742.9, ry: 0.1 }); prop(k, { t: 'linePost', x: L.x + 1.2, y: G, z: 2745.5, h: 1 });
  // The stand: two rows, the back one up a step, and a rail so that nobody goes in after a bun
  for (let x = 6347; x < 6358; x++) for (let z = 2730; z < 2736; z++) { k.clearUp(x, z, G, G + 7); k.set(x, G - 1, z, B.Planks); if (z < 2733) k.set(x, G, z, z === 2732 ? B.DarkPlanks : B.Planks); }
  k.rect(6346, 2729, 6359, 2737); k.fence(6347, 2736, 6358, 2736);
  for (const x of [6349.5, 6353]) prop(k, { t: 'bench', x, y: G, z: 2733.9, ry: Math.PI }); for (const x of [6348.8, 6352.5, 6356.2]) prop(k, { t: 'bench', x, y: G + 1, z: 2731, ry: Math.PI });
  flags(k, 6347.4, 2730.3, 6357.6, 2730.3, '#4a8a5a', 1);
  // In from the north, past the buns
  path(k, [[6346, 2706], [6344, 2718], [6344, 2728], [6348, 2729]], [B.Path, B.Dirt, B.Planks], 3); path(k, [[6343, 2729], [6341, 2736], [6339, 2744]], [B.Path, B.Dirt], 2); path(k, [[6357, 2728], [6362, 2732], [6364, 2739]], [B.Path, B.Dirt, B.Planks], 2);
  on(k, 'bench', MOLL.posy.x, MOLL.posy.z + 0.1, { ry: Math.PI - 0.6 }); item(k, 'mw_pail', MOLL.posy.x + 0.7, G, MOLL.posy.z - 1.0, 0.3); item(k, 'mw_easel', MOLL.berta.x - 0.6, G, MOLL.berta.z + 1.4, Math.PI + 0.35);
  on(k, 'lantern', 6342.2, 2726.4); on(k, 'lantern', 6347, 2728.4); on(k, 'lantern', 6359.5, 2731); on(k, 'lantern', 6340.3, 2743.6); on(k, 'barrel', 6342.6, 2729.3); on(k, 'crate', 6346.3, 2729.7, { ry: 0.4 }); on(k, 'parasol', 6344.6, 2731.4, { color: '#4a8a5a' });
  // Reeds, all round where it's shallow
  for (let x = 6338; x < 6370; x++) for (let z = 2736; z < 2760; z++) { const h = g(x, z); if (h !== 17 && h !== 16) continue; if (x < 6346 && z > 2743 && z < 2750) continue; if (x > 6347 && x < 6358 && z < 2742) continue; if (hash2(x, z, 2923) < 0.3) { k.set(x, h, z, B.SugarCane); if (hash2(z, x, 2925) < 0.5) k.set(x, h + 1, z, B.SugarCane); } }
  for (const [x, z, s] of [[6338, 2722, 1.3], [6366, 2727, 1.2], [6369, 2746, 1.4]]) k.tree(x, z, g(x, z), s);
  path(k, [[6325, 2734.5], [6338, 2734.5]], [B.Path, B.Path, B.Planks], 3); k.rect(6324, 2732, 6338, 2737); // (under the line, or the boots don't show)
  k.s.animals = [[6350, 2744], [6358, 2750]].map(([x, z]) => ({ kind: 'duck' as const, x: x + 0.5, z: z + 0.5, r: 5, pal: {} }));
  k.s.impostor.push({ x: H.x0 + H.w / 2, y: G + 3, z: H.z0 + H.d / 2, w: H.w, h: 7, d: H.d, color: '#4a4232' });
}
