import { B } from './blocks';
import { hash2 } from './noise';
import { heightAt } from './terrain';
import type { PropDesc } from './sites';
import type { TownKit } from './countyTowns';
import { CRAKES, GOOSE, PEAT, STACK } from '../data/farSteads';

// The four far places (data/farSteads.ts), each laid out round what it's for: geese to be shod, peat to be cut, a basket
// to be wound across to a man on a rock, and a cliff to be shouted at.

const g = (x: number, z: number) => Math.round(heightAt(Math.floor(x), Math.floor(z)));
const prop = (k: TownKit, ...p: PropDesc[]) => { k.s.props.push(...p); };
const on = (k: TownKit, t: PropDesc['t'], x: number, z: number, more: Partial<PropDesc> = {}) => prop(k, { t, x, y: g(x, z), z, ...more });
const item = (k: TownKit, name: string, x: number, y: number, z: number, ry = 0, tint = 0) => prop(k, { t: 'furn', item: name, x, y, z, ry, tint });
/** Trodden ground from one point to the next, ragged at the edges. */
export function path(k: TownKit, pts: [number, number][], ids: number[], w = 2): void {
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i], n = Math.ceil(Math.hypot(bx - ax, bz - az) * 2);
    for (let t = 0; t <= n; t++) for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
      const f = t / n, wob = Math.sin(f * 7 + ax) * 0.6, x = Math.floor(ax + (bx - ax) * f + a - w / 2 + wob), z = Math.floor(az + (bz - az) * f + b - w / 2 + wob), h = hash2(x, z, 2801);
      if (h < 0.93) k.set(x, g(x, z) - 1, z, h < 0.7 ? ids[0] : ids[Math.floor((h - 0.7) / 0.23 * ids.length)]);
    }
  }
}
/** Flags on a line between two posts, over people's heads. */
export function flags(k: TownKit, x0: number, z0: number, x1: number, z1: number, color: string, up = 0): void {
  const y = Math.max(g(x0, z0), g(x1, z1)) + up; for (const [x, z] of [[x0, z0], [x1, z1]]) prop(k, { t: 'linePost', x, y: g(x, z) + up, z, h: y - g(x, z) - up + 3.1 });
  prop(k, { t: 'bunting', x: (x0 + x1) / 2, y: y + 3, z: (z0 + z1) / 2, len: Math.hypot(x1 - x0, z1 - z0), ry: -Math.atan2(z1 - z0, x1 - x0), color });
}
/** Trodden ground, where the long grass would hide something. */
export const bare = (k: TownKit, p: { x: number; z: number }, r: number, id: number): void => { for (let x = Math.floor(p.x - r); x <= p.x + r; x++) for (let z = Math.floor(p.z - r); z <= p.z + r; z++) if (Math.hypot(x + 0.5 - p.x, z + 0.5 - p.z) < r) k.set(x, g(x, z) - 1, z, id); };
/** A roof of slabs on posts, open to the front: lower at the back than it is at the front (or the other way, `dz` -1). */
function shed(k: TownKit, x0: number, z0: number, w: number, d: number, y: number, back: number, roof: number, post: number): void {
  for (let x = x0; x < x0 + w; x++) for (let z = z0; z < z0 + d; z++) {
    const b = z === z0, end = x === x0 || x === x0 + w - 1;
    k.clearUp(x, z, y, y + 6);
    if (b) for (let j = 0; j < 3; j++) k.set(x, y + j, z, back);
    else if (end && z < z0 + d - 1) for (let j = 0; j < 2; j++) k.set(x, y + j, z, back);
    if (z === z0 + d - 1 && end) for (let j = 0; j < 3; j++) k.set(x, y + j, z, post);
  }
  for (let x = x0 - 1; x <= x0 + w; x++) for (let z = z0 - 1; z <= z0 + d; z++) k.set(x, y + 3, z, roof);
  for (let x = x0; x < x0 + w; x++) k.set(x, y + 4, z0, roof);
  k.rect(x0 - 1, z0 - 1, x0 + w, z0 + d);
}

// ------------------------------------------------------------------------------------------------ The Goose House

export function buildGooseHouse(k: TownKit, G: number): void {
  const { x: cx, z: cz, mere: M } = GOOSE;
  // The house: long and low, the drovers' end and the family's end, whitened every spring by whoever owes for the night
  k.house(cx - 19, cz - 13, 13, 7, 1, G, 'oldthatch', 's', { wall: B.Plaster, role: 'home', front: 'limed', look: { shape: 'halfhip' }, doorPaint: '#3a5a6a', trim: ['shutters'] });
  // The corn store, up on staddles where the rats can't get (the geese can)
  const sx = cx + 8, sz = cz - 20;
  for (const [x, z] of [[0, 0], [4, 0], [0, 4], [4, 4], [2, 0], [2, 4]]) { k.set(sx + x, G, sz + z, B.Cobble); k.set(sx + x, G + 1, sz + z, B.StoneBrick); }
  for (let x = 0; x < 5; x++) for (let z = 0; z < 5; z++) { k.clearUp(sx + x, sz + z, G + 2, G + 9); k.set(sx + x, G + 2, sz + z, B.DarkPlanks); const edge = x === 0 || x === 4 || z === 0 || z === 4, post = (x === 0 || x === 4) && (z === 0 || z === 4); if (edge) for (let y = 3; y < 6; y++) k.set(sx + x, G + y, sz + z, post ? B.OakLog : B.Planks); }
  prop(k, { t: 'cone', x: sx + 2.5, y: G + 6, z: sz + 2.5, r: 4.1, h: 3.4, mat: 'thatch' }, { t: 'door', x: sx + 2.5, y: G + 3, z: sz + 5.02, ry: 0 });
  for (let i = 0; i < 3; i++) for (const x of [2, 3]) for (let y = G; y < G + 1 + i; y++) k.set(sx + x - (x === 3 ? 2 : 0), y, sz + 7 - i, B.Planks);
  k.rect(sx - 2, sz - 2, sx + 7, sz + 9);
  // The night shed along the north side, straw down, and the three pens in front of it
  shed(k, cx - 2, cz - 20, 9, 5, G, B.DarkPlanks, B.Thatch, B.OakLog);
  for (let x = cx - 1; x < cx + 6; x++) for (let z = cz - 19; z < cz - 15; z++) k.set(x, G - 1, z, hash2(x, z, 2803) < 0.7 ? B.Hay : B.Dirt);
  const pens: [number, number, number, number][] = [[cx + 3, cz - 11, cx + 12, cz - 3], [cx + 12, cz - 11, cx + 21, cz - 3]];
  for (const [a, b, c, d] of pens) { k.fence(a, b, c, b); k.fence(a, d, c - 4, d); k.fence(a, b, a, d); k.fence(c, b, c, d); for (let x = a + 1; x < c; x++) for (let z = b + 1; z < d; z++) { const h = hash2(x, z, 2805); k.set(x, G - 1, z, h < 0.5 ? B.Dirt : h < 0.62 ? B.Hay : B.Grass); } }
  // The mere: two deep in the middle, trodden to clay where they go in
  for (let dz = -M.rz - 2; dz <= M.rz + 2; dz++) for (let dx = -M.rx - 2; dx <= M.rx + 2; dx++) {
    const a = Math.atan2(dz, dx), d = Math.hypot(dx / M.rx, dz / M.rz) + Math.sin(a * 3) * 0.06, x = M.x + dx, z = M.z + dz, h = hash2(x, z, 2807);
    if (d < 1) { const deep = d < 0.78 ? 3 : 2; k.clearUp(x, z, G, G + 5); for (let y = 1; y <= deep; y++) k.set(x, G - y, z, y === 1 ? B.Water : B.Water); k.set(x, G - deep - 1, z, B.Clay); }
    else if (d < 1.22) { k.set(x, G - 1, z, h < 0.4 ? B.Gravel : h < 0.8 ? B.Dirt : B.Grass); if (d > 1.06 && h > 0.86 && dz > 1) k.set(x, G, z, B.SugarCane); }
  }
  k.rect(M.x - M.rx - 2, M.z - M.rz - 2, M.x + M.rx + 2, M.z + M.rz + 2);
  k.tree(M.x + 11, M.z + 8, G, 1.2); k.tree(cx - 22, cz + 5, G, 1); k.tree(cx - 23, cz - 17, G, 1.3);
  // The drove: in from the west by the gate, past the trough, and out again the same way
  path(k, [[cx - 34, cz + 24], [cx - 14, cz + 22], [cx - 7, cz + 7], [cx - 2, cz + 6], [cx + 1, cz - 1]], [B.Path, B.Path, B.Path, B.Dirt, B.Path, B.Gravel], 4);
  path(k, [[cx - 12, cz - 5], [cx - 8, cz + 5]], [B.Path, B.Gravel], 2); path(k, [[cx - 9, cz - 4], [cx + 1, cz - 14]], [B.Path, B.Dirt], 2); path(k, [[cx + 2, cz + 5], [M.x - 7, M.z - 2]], [B.Dirt, B.Path, B.Dirt], 3);
  k.fence(cx - 24, cz + 15, cx - 15, cz + 15); k.fence(cx - 24, cz + 27, cx - 9, cz + 27); k.fence(cx - 9, cz + 14, cx - 9, cz + 27);
  // The trough the geese are walked through: hot tar, and then sand, and that's them shod
  item(k, 'fs_shoeing', GOOSE.trough.x, G, GOOSE.trough.z);
  k.haystack(cx - 20, cz + 8, 2); k.haystack(cx + 17, cz - 17, 2);
  on(k, 'firepit', cx - 5.5, cz + 1.5); on(k, 'bench', cx - 8, cz + 1.2, { ry: Math.PI / 2 }); on(k, 'barrel', cx - 3, cz + 7.6); on(k, 'barrel', cx - 2, cz + 8.3); on(k, 'crate', cx - 15.5, cz - 4.4); on(k, 'crate', cx - 6.5, cz - 4.2, { ry: 0.3 });
  on(k, 'lantern', cx - 11.5, cz - 4.5); on(k, 'lantern', cx - 8.5, cz + 13); on(k, 'lantern', cx + 1.5, cz - 1.5); on(k, 'washLine', cx - 20.5, cz - 2, { len: 5 }); on(k, 'woodpile', cx - 4.6, cz - 10, { len: 3, ry: Math.PI / 2 });
  on(k, 'cart', cx - 17, cz + 20, { ry: 0.5 });
  k.s.animals = [
    ...[[cx - 1, cz + 2], [cx + 4, cz + 4], [cx - 3, cz + 10], [cx - 10, cz + 9], [cx + 7, cz - 7], [cx + 8, cz - 6], [cx + 16, cz - 7], [cx + 17, cz - 8], [cx + 15, cz - 6], [cx + 2, cz - 17], [cx + 3, cz + 9], [cx - 13, cz + 18], [cx - 12, cz + 19], [cx - 1, cz + 1], [cx - 5, cz + 12], [cx + 5, cz + 10], [cx - 7, cz + 16], [cx + 18, cz - 5], [cx + 9, cz - 9], [cx - 2, cz + 15], [cx + 1, cz + 12]]
      .map(([x, z], i) => ({ kind: 'goose' as const, x: x + 0.5, z: z + 0.5, r: i > 3 && i < 9 ? 3 : 7, pal: i % 4 === 2 ? { a: '#d8d0c0', c: '#8a7a68' } : {} })),
    ...[[M.x - 3, M.z], [M.x + 2, M.z + 1], [M.x + 4, M.z - 2]].map(([x, z]) => ({ kind: 'duck' as const, x: x + 0.5, z: z + 0.5, r: 5, pal: {} })),
  ];
  bare(k, GOOSE.bucket, 1.7, B.Path); bare(k, { x: cx - 11.5, z: cz + 14 }, 1.6, B.Path);
  k.s.impostor.push({ x: cx - 12, y: G + 4, z: cz - 9, w: 13, h: 8, d: 7, color: '#b8ac90' }, { x: sx + 2.5, y: G + 5, z: sz + 2.5, w: 5, h: 9, d: 5, color: '#8a7248' });
}

// ------------------------------------------------------------------------------------------------ Nineteen Foot

export function buildNineteenFoot(k: TownKit, G: number): void {
  const { x: cx, z: cz, cut: C, floor: F } = PEAT;
  // The row: turf walls, turf roofs, every door a different old paint
  const hut = (x: number, z: number, w: number, paint: string) => k.house(x, z, w, 6, 1, G, 'turf', 's', { wall: B.Peat, frame: B.OakLog, stone: B.Cobble, stack: B.Cobble, role: 'home', look: { pitch: 0.8 }, doorPaint: paint });
  hut(cx - 24, cz - 18, 7, '#8a4a2e'); hut(cx - 14, cz - 20, 8, '#3a5a4a'); hut(cx - 3, cz - 19, 7, '#3a4a6a');
  // The cut: down in three benches on the near side, sheer on the far one, black all the way, and water where it's deepest
  const rim = (x: number, z: number) => hash2(x, 1, 2811) * 0.9 + Math.sin(x * 0.4) * 0.7;
  for (let x = C.x0; x <= C.x1; x++) for (let z = C.z0; z <= C.z1; z++) {
    const n = z - C.z0 + rim(x, z), e = Math.min(x - C.x0, C.x1 - x), far = C.z1 - z;
    let y = n < 2 ? G - 2 : n < 4 ? G - 4 : F; if (x < C.x0 + 9) y = Math.max(y, G - 1 - Math.floor((x - C.x0) * 0.7)); // the barrow way, down from the west end
    for (let j = y; j < G + 1; j++) k.set(x, j, z, B.Air); k.clearUp(x, z, G, G + 6);
    for (let j = y - 1; j > y - 3; j--) k.set(x, j, z, B.Peat);
    if (y === F && x > C.x1 - 13 && n > 6 && far > 2) { k.set(x, F - 1, z, B.Water); k.set(x, F - 2, z, B.Peat); }
  }
  for (let x = C.x0 - 1; x <= C.x1 + 1; x++) for (let z = C.z0 - 1; z <= C.z1 + 1; z++) for (let y = F - 2; y < G - 1; y++) { // the faces
    const inside = x >= C.x0 && x <= C.x1 && z >= C.z0 && z <= C.z1; if (!inside) k.set(x, y, z, y === G - 2 ? B.Loam : B.Peat);
  }
  // Old trees came up with it, black as the rest: two stumps left where they were
  for (const [x, z, h] of [[C.x0 + 15, C.z1 - 3, 2], [C.x1 - 5, C.z0 + 6, 1], [C.x0 + 21, C.z1 - 2, 3]] as const) for (let y = 0; y < h; y++) k.set(x, F + y, z, B.OakLog);
  // The bad corner, shored up with whatever there was
  for (const dx of [-3, 0, 3]) { const x = Math.floor(PEAT.bad.x) + dx; for (let y = F; y < G; y++) k.set(x, y, C.z0 + 5, B.OakLog); k.set(x, G - 1, C.z0 + 4, B.OakLog); k.set(x, G - 1, C.z0 + 5, B.OakLog); }
  // Planks for the barrows, up and along
  for (let i = 0; i < 9; i++) { const x = C.x0 + i, y = G - 2 - Math.floor(i * 0.7); for (const z of [C.z0 + 7, C.z0 + 8]) k.set(x, y, z, B.Planks); }
  for (let x = C.x0 + 9; x < C.x0 + 20; x++) k.set(x, F - 1, C.z0 + 7, B.Planks);
  k.rect(C.x0 - 1, C.z0 - 1, C.x1 + 1, C.z1 + 1);
  // What's been cut, stood up to dry: little beehives of it, in rows that aren't straight
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = cx - 20 + i * 4 + (r % 2) * 2 + hash2(i, r, 2815), z = cz + 26 + r * 3.2 + hash2(r, i, 2817); item(k, 'fs_turves', x, g(x, z), z, i + r, (i + r) % 3); k.set(Math.floor(x), g(x, z), Math.floor(z), B.Barrier); }
  for (let i = 0; i < 3; i++) { const x = cx - 26.5, z = cz - 9 + i * 3; item(k, 'fs_turves', x, g(x, z), z, i, i); k.set(Math.floor(x), g(x, z), Math.floor(z), B.Barrier); }
  // The lean-to. It was for the barrows
  const lx = Math.floor(PEAT.lean.x) - 3, lz = Math.floor(PEAT.lean.z) - 3;
  shed(k, lx, lz, 7, 5, G, B.Peat, B.Thatch, B.BirchLog);
  for (let x = lx + 1; x < lx + 6; x++) for (let z = lz + 1; z < lz + 5; z++) k.set(x, G - 1, z, B.Floorboards);
  on(k, 'lantern', PEAT.vigil.x - 1.2, PEAT.vigil.z + 1.3);
  // The fire everybody eats at
  const f = PEAT.fire; on(k, 'firepit', f.x, f.z); for (const a of [0.4, 2.1, 3.9]) on(k, 'logSeat', f.x + Math.cos(a) * 2.5, f.z + Math.sin(a) * 2.5, { ry: -a + Math.PI / 2, len: 1.8 });
  item(k, 'fs_barrow', cx - 14.5, G, cz + 4.5, 0.5, 1); item(k, 'fs_barrow', cx + 3.5, G, cz - 9.5, 2.1, 0); item(k, 'fs_slanes', cx - 15.5, G, cz - 13.2, 0);
  path(k, [[cx - 20, cz - 11], [cx - 10, cz - 7], [cx + 1, cz - 7], [cx + 8, cz - 6]], [B.Peat, B.Path, B.Loam], 2); path(k, [[cx - 10, cz - 7], [cx - 17, cz + 9]], [B.Peat, B.Loam, B.Path], 3); path(k, [[cx - 21, cz + 10], [cx - 32, cz + 4], [cx - 38, cz - 8]], [B.Path, B.Loam], 3);
  on(k, 'barrel', cx - 16.5, cz - 12.6); on(k, 'crate', cx - 1.5, cz - 12); on(k, 'washLine', cx + 7.5, cz - 17, { len: 4 }); on(k, 'lantern', cx - 11, cz - 11.5); on(k, 'lantern', cx - 20.5, cz + 7.5); on(k, 'woodpile', cx + 5.5, cz - 12.6, { len: 3 });
  on(k, 'bench', cx - 21, cz - 11.3, { ry: 0 });
  bare(k, PEAT.grave, 2.1, B.Peat);
  k.s.impostor.push({ x: cx - 20, y: G + 3, z: cz - 15, w: 7, h: 6, d: 6, color: '#3e3428' }, { x: cx - 10, y: G + 3, z: cz - 17, w: 8, h: 6, d: 6, color: '#3e3428' }, { x: cx, y: G + 3, z: cz - 16, w: 7, h: 6, d: 6, color: '#3e3428' });
}

// ------------------------------------------------------------------------------------------------ The Winch House and the Stack

export function buildStack(k: TownKit, G: number): void {
  const { x: cx, z: cz, top: T } = STACK;
  k.house(cx - 11, cz - 2, 10, 7, 1, G, 'slate', 'n', { wall: B.GraniteWall, front: 'granite', stack: B.GraniteWall, role: 'home', look: { skin: 'granite', pitch: 0.8 }, doorPaint: '#2e4a5a' });
  // The apron, and the winch on the lip of it (the wire and the basket are a story prop: they go where the story's put them)
  for (let x = cx - 5; x <= cx + 5; x++) for (let z = cz - 19; z <= cz - 11; z++) if (Math.hypot((x - cx) / 5.5, (z - cz + 15) / 4.6) < 1) k.set(x, g(x, z) - 1, z, hash2(x, z, 2821) < 0.5 ? B.Flagstone : B.Granite);
  k.rect(cx - 5, cz - 19, cx + 5, cz - 11);
  k.drystone(cx - 14, cz - 12, cx - 14, cz + 10); k.drystone(cx - 14, cz + 10, cx + 2, cz + 10); k.drystone(cx + 7, cz + 10, cx + 13, cz + 10); k.drystone(cx + 13, cz - 3, cx + 13, cz + 10); k.drystone(cx + 4, cz - 3, cx + 13, cz - 3);
  path(k, [[cx - 6, cz - 3], [cx, cz - 9], [cx, cz - 13]], [B.Gravel, B.Flagstone, B.Path], 2); path(k, [[cx, cz - 8], [cx + 4, cz + 10], [cx + 6, cz + 24]], [B.Gravel, B.Path], 2);
  // His garden: kale, behind a wall, out of the wind
  for (let x = cx + 5; x < cx + 12; x++) for (let z = cz - 1; z < cz + 6; z++) k.set(x, g(x, z) - 1, z, B.Dirt);
  for (let x = cx + 5; x < cx + 12; x += 2) for (let z = cz - 1; z < cz + 6; z += 1) item(k, 'fs_kale', x + 0.5, g(x, z), z + 0.5, x * z, (x + z) % 2);
  on(k, 'lantern', cx - 3.5, cz - 4.5); on(k, 'bench', cx - 3.2, cz - 5.9, { ry: Math.PI }); on(k, 'barrel', cx - 11.8, cz - 3.2); on(k, 'woodpile', cx - 8, cz - 3, { len: 3 }); on(k, 'lobsterPots', cx + 7.5, cz - 9.5, { ry: 0.6 }); on(k, 'washLine', cx + 8, cz - 6, { len: 4 });

  // The Stack: the ground under it is levelled up out of the sea (sites.ts flats); this is its weather. White where the birds sit
  const ty = T.y, rock = (x: number, y: number, z: number) => { const h = hash2(x * 3 + y, z * 5, 2823), band = (y + Math.floor(Math.sin(x * 0.5) + Math.cos(z * 0.4))) % 6; return y > ty - 5 && h < 0.3 ? B.Whitestone : y < 19 ? (h < 0.5 ? B.MossyStone : B.DeepStone) : band === 0 ? B.DeepStone : band === 3 ? B.Granite : h < 0.14 ? B.MossyStone : B.Stone; };
  for (let dz = -12; dz <= 12; dz++) for (let dx = -12; dx <= 12; dx++) {
    const a = Math.atan2(dz, dx), x = T.x + dx, z = T.z + dz;
    for (let y = 9; y < ty; y++) { const r = 7.2 + Math.sin(a * 3 + y * 0.22) * 0.9 + Math.sin(a * 7 + y * 0.6) * 0.45 + (ty - y) * 0.1 + (y > ty - 3 ? -0.4 : 0), d = Math.hypot(dx, dz); if (d <= r) { const shell = d > r - 2.4; if (shell || y === ty - 1) k.set(x, y, z, y === ty - 1 && d < r - 0.8 ? (hash2(x, z, 2825) < 0.2 ? B.Gravel : B.Grass) : rock(x, y, z)); else k.set(x, y, z, B.Stone); } }
  }
  // Two lesser ones fallen off it
  for (const [ox, oz, r0, h] of [[12, 7, 3, 24], [-11, 9, 2.4, 21]] as const) for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) for (let y = 9; y < h; y++) if (Math.hypot(dx, dz) < r0 - (y - 9) * 0.06 + Math.sin(dx * 2 + y) * 0.3) k.set(T.x + ox + dx, y, T.z + oz + dz, rock(T.x + dx, y, T.z + dz));
  // His hut: no wood in it but what came by sea. And the doorstep he's put in facing the land
  const hx = T.x - 4, hz = T.z - 5;
  for (let x = 0; x < 6; x++) for (let z = 0; z < 5; z++) {
    const wall = x === 0 || x === 5 || z === 0 || z === 4, door = z === 4 && (x === 2 || x === 3), win = z === 2 && x === 5;
    if (wall && !door) for (let y = 0; y < 3; y++) k.set(hx + x, ty + y, hz + z, win && y === 1 ? B.Window : hash2(x + y * 3, z, 2827) < 0.3 ? B.MossyCobble : B.Cobble); else k.set(hx + x, ty - 1, hz + z, B.Planks);
    if (door) k.set(hx + x, ty + 2, hz + z, B.DarkPlanks);
    k.set(hx + x, ty + 3, hz + z, B.DarkPlanks); if (x > 0 && x < 5) k.set(hx + x, ty + 4, hz + z, B.Thatch); else k.set(hx + x, ty + 3, hz + z, B.Thatch);
  }
  k.set(hx + 2, ty - 1, hz + 5, B.Flagstone); k.set(hx + 3, ty - 1, hz + 5, B.Flagstone);
  item(k, 'bed', hx + 1.7, ty, hz + 1.9, Math.PI / 2); item(k, 'fs_tally', hx + 4.35, ty, hz + 1.25, 0);
  item(k, 'fs_boxbeans', T.x + 3.5, ty, T.z + 1.5, 0.1); item(k, 'fs_boxbeans', T.x + 3.5, ty, T.z - 1, 0);
  prop(k, { t: 'barrel', x: hx + 6.6, y: ty, z: hz + 3.6 }, { t: 'bench', x: T.x - 3.4, y: ty, z: T.z + 2.9, ry: Math.PI }, { t: 'lantern', x: T.x - 1.4, y: ty, z: T.z + 4 });
  k.rect(T.x - 15, T.z - 13, T.x + 16, T.z + 13);
  k.s.impostor.push({ x: cx - 6, y: G + 3, z: cz + 1.5, w: 10, h: 7, d: 7, color: '#6a6862' }, { x: T.x, y: 24, z: T.z, w: 15, h: 25, d: 15, color: '#6e6c66' });
}

// ------------------------------------------------------------------------------------------------ Crake's Drop

export function buildCrakesDrop(k: TownKit, G: number): void {
  const { x: cx, z: cz, bay: Y } = CRAKES;
  k.house(cx - 15, cz - 14, 8, 7, 1, G, 'stonetile', 's', { wall: B.Cobble, front: 'granite', stack: B.Cobble, role: 'home', look: { cover: 'moss' }, doorPaint: '#8a3a3a', trim: ['hood', 'boxes'] });
  // The cliff: banded, and white in it all the way down, where the sea's got at the seam
  // (the ground's levelled in squares: the corners are filled back in here, so that it goes round)
  const old = (x: number, z: number) => { const d = Math.max(0, x - 1757 + Math.sin(z * 0.55) * 1.6 + Math.sin(z * 1.3 + x) * 0.9); return Math.min(G, Math.round(G - d * 0.85)); }, fill = (x: number, z: number) => x < Y.x + 8 && g(x, z) < old(x, z) - 2 && ((x - Y.x - 5) / 21) ** 2 + ((z - Y.z) / 16) ** 2 + Math.sin(z * 0.7 + x * 0.3) * 0.035 > 1;
  const top = (x: number, z: number) => (fill(x, z) ? old(x, z) : g(x, z));
  for (let x = Y.x - 20; x <= Y.x + 14; x++) for (let z = Y.z - 21; z <= Y.z + 21; z++) {
    const t = top(x, z); let low = t; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) low = Math.min(low, top(x + dx, z + dz));
    if (fill(x, z)) for (let y = g(x, z) - 1; y < t; y++) k.set(x, y, z, y === t - 1 ? B.Grass : y > t - 4 ? B.Dirt : B.Stone);
    if (t - low < 3) continue;
    for (let y = Math.max(8, low - 1); y < t - 1; y++) { const h = hash2(x + y * 7, z * 3, 2831), seam = Math.abs(y - (27 + Math.round(Math.sin((x + z) * 0.13) * 3))); k.set(x, y, z, seam === 0 && h < 0.55 ? B.Crystal : seam <= 1 ? B.Whitestone : y % 7 === 0 ? B.DeepStone : h < 0.2 ? B.MossyStone : h < 0.5 ? B.Granite : B.Stone); }
  }
  // Stones off it, down in the water
  for (const [dx, dz, r] of [[-9, -6, 2.3], [-8, 7, 1.8], [-4, -10, 1.6], [0, 11, 2.2], [3, -3, 1.3]] as const) for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let y = 9; y < 19; y++) if (Math.hypot(a, b, (y - 15) * 0.8) < r) k.set(Y.x + dx + a, y, Y.z + dz + b, B.Granite);
  // The rail to shout over, either side of the hut, and the worn place in the middle of it
  const edge = (z: number) => { for (let x = cx + 8; x < cx + 30; x++) if (top(x + 1, z) < G - 2) return x; return cx + 20; };
  for (let z = cz - 17; z <= cz + 17; z++) { if (z > CRAKES.hut.z - 3.5 && z < CRAKES.hut.z + 3.5) continue; const x = edge(z) - 1, t = top(x, z), to = edge(z + 1) - 1, d = Math.max(-3, Math.min(3, to - x)); k.set(x, t, z, B.Barrier); item(k, 'fs_rail', x + 0.5, t, z + 0.5, 0, d + 3); }
  for (let z = cz - 4; z < cz + 3; z++) for (let x = edge(z) - 4; x < edge(z); x++) k.set(x, g(x, z) - 1, z, hash2(x, z, 2833) < 0.5 ? B.Planks : B.Floorboards);
  path(k, [[cx - 22, cz + 1], [cx - 11, cz], [cx + 4, cz - 1], [cx + 14, cz - 1]], [B.Path, B.Gravel, B.Path], 3); path(k, [[cx - 11, cz - 6], [cx - 9, cz]], [B.Path, B.Gravel]); path(k, [[cx + 10, cz - 2], [cx + 16, cz - 9]], [B.Path, B.Planks], 3); path(k, [[cx + 11, cz + 1], [cx + 15, cz + 15]], [B.Path, B.Dirt]); path(k, [[cx + 11, cz - 5], [cx + 15, cz - 16]], [B.Path, B.Dirt]);
  // A table or two, and the donkey's corner
  for (const [x, z, r] of [[cx + 7.5, cz - 8, 0.2], [cx + 7, cz + 6.5, -0.3]] as const) { item(k, 'table', x, G, z, r); on(k, 'bench', x, z + 1.3, { ry: Math.PI + r }); on(k, 'bench', x, z - 1.3, { ry: r }); on(k, 'parasol', x + 1.9, z, { color: '#c8583a' }); }
  k.fence(cx - 15, cz + 8, cx - 6, cz + 8); k.fence(cx - 15, cz + 8, cx - 15, cz + 15); k.fence(cx - 15, cz + 15, cx - 6, cz + 15); on(k, 'cart', cx - 10, cz + 4.5, { ry: 1.5 }); k.haystack(cx - 13, cz + 13, 1);
  on(k, 'lantern', cx - 11.5, cz - 5.6); on(k, 'lantern', cx + 11, cz + 2.5); on(k, 'lantern', cx + 11.5, cz - 13.5); on(k, 'barrel', cx - 6.3, cz - 7.8); on(k, 'woodpile', cx - 6.2, cz - 11, { len: 3, ry: Math.PI / 2 }); flags(k, cx + 5.5, cz - 1.5, cx + 11.5, cz - 7.5, '#c8583a');
  k.s.impostor.push({ x: cx - 11, y: G + 3.5, z: cz - 10.5, w: 8, h: 8, d: 7, color: '#77736a' });
}
