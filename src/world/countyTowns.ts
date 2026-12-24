import { B } from './blocks';
import { hash2 } from './noise';
import { heightAt, SEA } from './terrain';
import type { HouseOpts, PropDesc, Site } from './sites';

// The Counties' five smallest places. Cragsby, Holme Staithe and Scarrow Tor were one plan laid down three times, seven
// boxes round a square; Kelderby and Cotter's End were four more round a well. Each is laid out here by what its people
// do for a living, so that you'd know which you were in with your eyes half shut:
//   Cragsby        fowlers: roped-down cottages behind round windbreaks, turf-capped stone stores for the birds, and
//                  the climbing mast in the middle of it all
//   Holme Staithe  eelers and reed cutters: the Cut brings the mere into the town, punts and a footbridge, a tarred
//                  smokehouse, a wind pump that keeps the street dry
//   Scarrow Tor    tinners: the great tor with a beacon on it and a stair up, a row of stones to the market cross, a
//                  blowing house whose wheel is turned by water brought off the moor
//   Kelderby       herders in the snow: the longhall, beast-headed, and the hay and fish hung up out of the wolves' reach
//   Cotter's End   carters: a tithe barn too big for the place, a duck pond, an oak older than the road
// (Where people stand, the inns, the smithies and the Post are as they were: only what stands round them has moved.)

type Roof = PropDesc['mat'];
type Side = 'n' | 's' | 'e' | 'w';
/** The town builder's own tools (world/sites.ts plan). */
export interface TownKit {
  s: Site; set(x: number, y: number, z: number, id: number): void;
  house(x: number, z: number, w: number, d: number, floors: number, base: number, roof: Roof, door: Side, opts?: HouseOpts): void;
  pave(x0: number, z0: number, x1: number, z1: number, base: number, style: 'cobble' | 'flag' | 'yard'): void;
  fence(x0: number, z0: number, x1: number, z1: number): void;
  drystone(x0: number, z0: number, x1: number, z1: number, gaps?: [number, number][]): void;
  haystack(x: number, z: number, h?: number): void;
  rect(x0: number, z0: number, x1: number, z1: number): void;
  clearUp(x: number, z: number, from: number, to?: number): void;
  tree(x: number, z: number, base: number, size?: number): void;
}

const g = (x: number, z: number) => Math.round(heightAt(Math.floor(x), Math.floor(z)));
const prop = (k: TownKit, ...p: PropDesc[]) => { k.s.props.push(...p); };
/** On the ground, whatever its height. */
const on = (k: TownKit, t: PropDesc['t'], x: number, z: number, more: Partial<PropDesc> = {}) => { prop(k, { t, x, y: g(x, z), z, ...more }); };

/** An iron basket of coals, alight. */
function burning(k: TownKit, x: number, y: number, z: number, fire: number, r: number): void {
  prop(k, { t: 'cresset', x, y, z }, { t: 'flame', x, y: y + 1.35, z, r: fire }, { t: 'glow', x, y: y + 1.8, z, r, color: '#ff9a4a', lit: true });
}

/** A worn way between two doors: flags and setts trodden into the ground, `w` blocks wide, never quite straight. */
function way(k: TownKit, pts: [number, number][], ids: number[], w = 2): void {
  const done = new Set<string>();
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i], n = Math.ceil(Math.hypot(bx - ax, bz - az) * 2);
    for (let t = 0; t <= n; t++) {
      const f = t / n, wob = Math.sin(f * Math.PI * 2 + ax) * 0.5;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        const x = Math.floor(ax + (bx - ax) * f + a - w / 2 + wob), z = Math.floor(az + (bz - az) * f + b - w / 2 + wob), id = x + ',' + z;
        if (done.has(id)) continue; done.add(id);
        const h = hash2(x, z, 1701); if (h > 0.9) continue; // a flag gone, and the grass come up
        k.set(x, g(x, z) - 1, z, ids[Math.floor(h / 0.9 * ids.length)]);
      }
    }
  }
}

/** A round paved green, ragged at its edge. */
function round(k: TownKit, cx: number, cz: number, r: number, base: number, id: (d: number, a: number, h: number) => number): void {
  for (let dz = -Math.ceil(r); dz <= r; dz++) for (let dx = -Math.ceil(r); dx <= r; dx++) {
    const d = Math.hypot(dx, dz), h = hash2(cx + dx, cz + dz, 1703); if (d > r - h * 1.2) continue;
    k.set(cx + dx, base - 2, cz + dz, B.Cobble); k.set(cx + dx, base - 1, cz + dz, id(d, Math.atan2(dz, dx), h)); k.clearUp(cx + dx, cz + dz, base, base + 10);
  }
}

// ---------------------------------------------------------------------------------------------------- Cragsby

/** A fowler's store: a hut of dry stone that lets the wind through and keeps the rain out, turf on its back. */
function cleit(k: TownKit, x: number, z: number, door: Side, long = 0): void {
  const base = g(x, z), rx = 2.4 + long, rz = 2.4;
  for (let dz = -3; dz <= 3; dz++) for (let dx = -4; dx <= 4; dx++) {
    const d = Math.hypot(dx / rx, dz / rz), X = x + dx, Z = z + dz; if (d > 1.12) continue;
    k.clearUp(X, Z, base, base + 7);
    for (let y = Math.min(base, g(X, Z)) - 1; y < base; y++) k.set(X, y, Z, B.Cobble);
    const shell = d > 0.62, top = d < 0.5 ? 4 : 3;
    for (let y = 0; y < top; y++) {
      const h = hash2(X * 3 + y, Z, 1705);
      if (!shell && y < 3) continue;
      k.set(X, base + y, Z, h < 0.24 ? B.MossyCobble : h < 0.5 ? B.GraniteWall : B.Cobble);
    }
  }
  const [ox, oz] = door === 'n' ? [0, -1] : door === 's' ? [0, 1] : door === 'e' ? [1, 0] : [-1, 0];
  for (let i = 1; i <= 4; i++) for (let y = 0; y < 2; y++) k.set(x + ox * i, base + y, z + oz * i, B.Air);
  prop(k, { t: hash2(x, z, 1707) < 0.5 ? 'crate' : 'barrel', x: x + 0.5 - ox * 0.7, y: base, z: z + 0.5 - oz * 0.7 });
  prop(k, long ? { t: 'roof', x: x + 0.5, y: base + 3, z: z + 0.5, len: 6, span: 4.6, ry: 0, mat: 'turf', open: true, roof: { shape: 'hip', pitch: 0.8 } } : { t: 'cone', x: x + 0.5, y: base + 2.9, z: z + 0.5, r: 3.3, h: 1.9, mat: 'turf' });
  k.rect(x - 4, z - 4, x + 5, z + 5);
}

/** A round garden: a ring of drystone as high as your chin, and kale inside it where the salt can't reach. */
function crub(k: TownKit, x: number, z: number, r: number, gap: number): void {
  for (let dz = -r - 1; dz <= r + 1; dz++) for (let dx = -r - 1; dx <= r + 1; dx++) {
    const d = Math.hypot(dx, dz), X = x + dx, Z = z + dz, h = g(X, Z); if (d > r + 0.5) continue;
    k.clearUp(X, Z, h, h + 6);
    if (d > r - 0.55) { if (Math.abs(((Math.atan2(dz, dx) - gap + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.8 / r) continue; k.set(X, h, Z, B.Cobble); if (hash2(X, Z, 1709) < 0.72) k.set(X, h + 1, Z, hash2(X, Z, 1710) < 0.4 ? B.MossyCobble : B.Cobble); }
    else k.set(X, h - 1, Z, (dz + 20) % 2 ? B.Farmland : B.Loam);
  }
  k.rect(x - r - 1, z - r - 1, x + r + 2, z + r + 2);
}

export function buildCragsby(k: TownKit, cx: number, cz: number, G: number): void {
  round(k, cx, cz, 9, G, (d, a, h) => (d < 3.4 ? B.Flagstone : Math.abs(d - 4) < 0.6 ? B.GraniteWall : h < 0.14 ? B.MossyCobble : Math.floor(d + a) % 3 === 0 ? B.Flagstone : B.Cobble));
  // The climbing mast: a wreck's mainmast, stepped in the green. Nobody goes over the cliff till they've touched the gull.
  for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) if (Math.hypot(dx, dz) < 2.4) { k.set(cx + dx, G, cz + dz, B.GraniteWall); if (Math.abs(dx) + Math.abs(dz) <= 1) k.set(cx + dx, G + 1, cz + dz, B.StoneBrick); }
  for (let y = G + 2; y < G + 21; y++) k.set(cx, y, cz, B.PineLog);
  for (let i = -3; i <= 3; i++) if (i) { k.set(cx + i, G + 11, cz, B.Timber); if (Math.abs(i) < 3) k.set(cx, G + 17, cz + i, B.Timber); }
  for (const [i, h] of [[-3, 9.2], [-2, 8.4], [2, 9.2], [3, 7]] as const) prop(k, { t: 'rope', x: cx + 0.5 + i, y: G + 11, z: cz + 0.5, len: 0.06, h, r: 0 });
  for (const [i, h] of [[-2, 5], [2, 5.6]] as const) prop(k, { t: 'rope', x: cx + 0.5, y: G + 17, z: cz + 0.5 + i, len: 0.06, h, r: 0 });
  for (const [dx, dz] of [[-6, 5], [-6, -4], [3, -6], [4, 5]] as const) {
    k.set(cx + dx, G, cz + dz, B.GraniteWall);
    prop(k, { t: 'rope', x: cx + 0.5, y: G + 20.4, z: cz + 0.5, ry: Math.atan2(-dz, dx), len: Math.hypot(dx, dz), h: 19.5, r: 0.35 });
  }
  prop(k, { t: 'furn', item: 'gull', x: cx + 0.5, y: G + 21, z: cz + 0.5, ry: 2.2 });
  prop(k, { t: 'well', x: cx - 5.5, y: G, z: cz + 1.5, mat: 'stonetile' }); for (const [a, b] of [[-6, 1], [-5, 1], [-6, 2], [-5, 2]]) for (const y of [0, 1]) k.set(cx + a, G + y, cz + b, B.Barrier);
  k.rect(cx - 8, cz - 8, cx + 8, cz + 8);
  for (const [lx, lz] of [[-7.5, -5.5], [7.5, -7.5], [-7.5, 6.5], [7.5, 8.5]]) prop(k, { t: 'lantern', x: cx + lx, y: G, z: cz + lz });
  prop(k, { t: 'bench', x: cx - 2.5, y: G, z: cz + 5.5, ry: 0 }, { t: 'bench', x: cx - 1.5, y: G, z: cz - 5.5, ry: Math.PI });

  // The inn, long and low-eaved; the egg buyer's shop; and the cottages, their short sides to the sea wind
  k.house(cx - 19, cz - 17, 12, 8, 2, G, 'slate', 's', { wall: B.StoneBrick, role: 'inn' });
  k.house(cx + 8, cz - 16, 8, 7, 1, G, 'slate', 's', { wall: B.StoneBrick, role: 'shop' });
  const hip = (cover: 'roped' | 'moss' = 'roped') => ({ wall: B.LimeRubble, front: 'limed' as const, stack: B.LimeRubble, look: { shape: 'hip' as const, cover, pitch: 0.9, skin: 'lime' as const } });
  k.house(cx - 22, cz + 8, 9, 5, 1, G + 1, 'oldthatch', 'n', { ...hip(), role: 'home' });
  k.house(cx - 11, cz + 11, 7, 5, 1, G + 1, 'oldthatch', 'n', { ...hip(), closed: true, doorPaint: '#2f6a8a' });
  k.house(cx + 9, cz + 9, 6, 6, 1, G, 'stonetile', 'n', { wall: B.LimeRubble, front: 'limed', stack: B.LimeRubble, closed: true, doorPaint: '#8a3a2a', look: { shape: 'halfhip', cover: 'moss', skin: 'lime' } });
  k.house(cx - 25, cz - 6, 5, 9, 1, G, 'oldthatch', 'e', { ...hip(), closed: true, doorPaint: '#c8a040' });
  // The net loft: the ropes hang three floors down inside it to dry
  k.house(cx + 17, cz + 6, 5, 6, 2, G, 'stonetile', 'w', { wall: B.TarBoard, front: 'tarred', chimney: false, closed: true, look: { cover: 'moss', skin: 'tar', pitch: 1.12 } });
  k.house(cx + 18, cz - 3, 6, 6, 1, G, 'slate', 'w', { wall: B.StoneBrick, role: 'store', chimney: false });
  prop(k, { t: 'sign', x: cx + 16.5, y: G, z: cz + 4.5, ry: Math.PI / 2, text: 'Egg store' });

  for (const [x, z, d, l] of [[-28, -17, 'e', 0], [-22, -23, 's', 1], [-5, -21, 's', 0], [2, -24, 's', 1], [20, -17, 'w', 0], [27, 13, 'w', 1], [-31, -8, 'e', 0], [23, -24, 's', 0]] as const) cleit(k, cx + x, cz + z, d, l);
  crub(k, cx - 14, cz + 21, 4, -Math.PI / 2); crub(k, cx - 24, cz + 19, 3, -0.6); crub(k, cx + 25, cz + 21, 3, Math.PI);
  k.drystone(cx - 34, cz - 28, cx + 30, cz - 28);
  const flags = [B.Flagstone, B.Cobble, B.Gravel, B.MossyCobble];
  way(k, [[cx - 7, cz - 4], [cx - 18, cz - 2], [cx - 28, cz - 7]], flags); way(k, [[cx - 6, cz + 5], [cx - 17, cz + 6.5]], flags); way(k, [[cx - 7, cz + 7], [cx - 7.5, cz + 10]], flags);
  way(k, [[cx - 4, cz - 8], [cx - 4, cz - 18], [cx + 2, cz - 20]], flags); way(k, [[cx + 6, cz + 5], [cx + 15, cz + 6], [cx + 24, cz + 13]], flags); way(k, [[cx + 16, cz - 8], [cx + 20, cz - 12], [cx + 24, cz - 20]], flags);
  // Gannets split and hung, the coils that take a man over the edge, and what came up with the last of them
  for (const [x, z, ry, len] of [[-3.5, -13.5, 0.1, 3], [-2.5, -16, -0.1, 3], [22.5, 2.6 + 4, 1.57, 2.4], [-29, 1.5, 1.2, 3]] as const) on(k, 'smokeRack', cx + x, cz + z, { ry, len });
  for (const [fx, fz, ry] of [[-15.5, -7.6, 0], [-13, -7.8, 1.2], [14.6, 1.5, 2.1], [16.2, 8.8, 0.4], [-3.4, 3.2, 0.9]] as const) prop(k, { t: 'furn', item: 'coil', x: cx + fx, y: G, z: cz + fz, ry });
  prop(k, { t: 'crate', x: cx + 15.4, y: G, z: cz - 1.6 }, { t: 'crate', x: cx + 15.4, y: G + 0.6, z: cz - 1.4 }, { t: 'barrel', x: cx + 15.2, y: G, z: cz + 2.8 });
  on(k, 'netRack', cx + 23.8, cz + 9.5, { ry: 1.57, len: 4 }); on(k, 'woodpile', cx - 18.5, cz + 14.2, { len: 2 }); on(k, 'washLine', cx - 11, cz + 17.4, { len: 5 }); on(k, 'furn', cx - 27.5, cz - 13.5, { item: 'gull', ry: 1 });
  k.s.impostor.push({ x: cx - 13, y: G + 5, z: cz - 13, w: 12, h: 10, d: 8, color: '#c8c4b4' }, { x: cx + 0.5, y: G + 10, z: cz + 0.5, w: 1.2, h: 21, d: 1.2, color: '#4a3826' });
}

// ---------------------------------------------------------------------------------------------- Holme Staithe

/** The town end of it; the mere's landing stage, the old road and the sluice stay with sites.ts. */
export function buildHolme(k: TownKit, cx: number, cz: number, G: number): void {
  round(k, cx, cz, 8.5, G, (d, a, h) => (Math.abs(d - 5.5) < 0.5 || d < 2.5 ? B.Planks : h < 0.1 ? B.MossyCobble : B.BrickPave));
  prop(k, { t: 'well', x: cx + 0.5, y: G, z: cz + 0.5, mat: 'reed' }); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (const y of [0, 1]) k.set(cx + a, G + y, cz + b, B.Barrier);
  for (const [lx, lz] of [[-6.5, -6.5], [7.5, -6.5], [-9.5, 6.5], [7.5, 7.5]]) prop(k, { t: 'lantern', x: cx + lx, y: G, z: cz + lz });
  prop(k, { t: 'bench', x: cx - 3, y: G, z: cz + 4.5, ry: 0 }, { t: 'bench', x: cx + 4, y: G, z: cz - 3.5, ry: Math.PI });

  // The Cut: dug from the mere to the middle of the town, so that eels and reed come to the door by water
  const Z0 = cz + 9, Z1 = cz + 12, X0 = cx - 28, X1 = cx - 8;
  for (let x = X0; x <= X1; x++) for (let z = Z0 - 1; z <= Z1 + 1; z++) {
    const basin = x > X1 - 6, edge = z < Z0 || z > Z1 || x === X1;
    if (edge && !(basin && z > Z1 && x < X1)) { for (let y = SEA - 3; y < G; y++) k.set(x, y, z, y === G - 1 ? (x % 2 ? B.Planks : B.DarkPlanks) : (x + 90) % 3 === 0 ? B.OakLog : B.DarkPlanks); k.clearUp(x, z, G, G + 7); continue; }
    k.set(x, SEA - 4, z, B.Clay); for (let y = SEA - 3; y < SEA; y++) k.set(x, y, z, B.Water); k.clearUp(x, z, SEA, G + 7);
  }
  // (the basin's one block wider on its south side, to turn a punt in)
  for (let x = X1 - 6; x <= X1; x++) { for (let y = SEA - 3; y < G; y++) k.set(x, y, Z1 + 2, y === G - 1 ? B.Planks : B.DarkPlanks); k.clearUp(x, Z1 + 2, G, G + 7); }
  // The landing, down by the water, and its two steps
  for (let x = cx - 25; x <= cx - 19; x++) { const top = x === cx - 19 ? G - 1 : SEA + 1; for (let y = SEA - 3; y < top; y++) k.set(x, y, Z0, y === top - 1 ? B.Timber : B.OakLog); k.clearUp(x, Z0, top, G + 7); } // (timber, not boards: sites.dockSteps would build a stair over a boarded one)
  prop(k, { t: 'bollard', x: cx - 24.5, y: SEA + 1, z: Z0 + 0.5 });
  for (const [x, z, ry] of [[-22.5, 11.6, 0.04], [-29.5, 12.1, -0.07], [-11, 11.6, 0.6]] as const) prop(k, { t: 'boat', x: cx + x, y: SEA - 0.55, z: cz + z, ry });
  // The footbridge, humped so a loaded punt goes under
  for (let z = Z0 - 2; z <= Z1 + 2; z++) for (const x of [cx - 17, cx - 16]) { const hump = z >= Z0 - 1 && z <= Z1 + 1; k.set(x, hump ? G : G - 1, z, z % 2 ? B.Planks : B.DarkPlanks); k.clearUp(x, z, hump ? G + 1 : G, G + 7); }
  for (const x of [cx - 17, cx - 15]) prop(k, { t: 'deckRail', x, y: G + 1, z: cz + 11, ry: Math.PI / 2, len: 6 });
  for (const x of [cx - 17, cx - 16]) for (const z of [Z0, Z1]) for (let y = SEA - 3; y < G; y++) k.set(x, y, z, B.OakLog);
  for (const [x, z] of [[-26.5, 13.5], [-13.5, 7.5], [-19.5, 13.5]]) prop(k, { t: 'lantern', x: cx + x, y: G, z: cz + z, ry: z > 10 ? Math.PI / 2 : -Math.PI / 2 });
  k.rect(X0, Z0 - 3, X1 + 1, Z1 + 3);

  k.house(cx - 19, cz - 17, 12, 8, 2, G, 'thatch', 's', { wall: B.Plaster, role: 'inn' });
  k.house(cx + 8, cz - 16, 8, 7, 1, G, 'thatch', 's', { wall: B.Plaster, role: 'shop' });
  const tar = (o: HouseOpts['look']): HouseOpts => ({ wall: B.TarBoard, front: 'tarred', stack: B.RedBrick, look: { pitch: 1.14, skin: 'tar', ...o } });
  k.house(cx - 25, cz + 15, 8, 6, 1, G, 'reed', 'n', { ...tar({ shape: 'halfhip' }), role: 'home', doorPaint: '#c8b48a' });
  k.house(cx - 13, cz + 16, 6, 7, 1, G, 'reed', 'n', { wall: B.OchrePlaster, front: 'framed', stack: B.RedBrick, closed: true, doorPaint: '#2f5a4a', look: { pitch: 1.14, shape: 'hip' } });
  k.house(cx + 9, cz + 8, 7, 6, 2, G, 'reed', 'n', { ...tar({ shape: 'halfhip' }), closed: true, doorPaint: '#8a3a2a' });
  k.house(cx + 20, cz - 15, 6, 8, 1, G, 'reed', 'w', { ...tar({ shape: 'gable' }), closed: true, doorPaint: '#3a5a8a' });
  // The smokehouse: tarred, windowless, taller than the inn, and you can smell it from the sluice
  const sx = cx - 24, sz = cz - 1;
  for (let dx = 0; dx < 5; dx++) for (let dz = 0; dz < 6; dz++) {
    const wall = dx === 0 || dx === 4 || dz === 0 || dz === 5, post = (dx === 0 || dx === 4) && (dz === 0 || dz === 5);
    for (let y = g(sx + dx, sz + dz) - 1; y < G; y++) k.set(sx + dx, y, sz + dz, B.RedBrick);
    k.clearUp(sx + dx, sz + dz, G, G + 16); k.set(sx + dx, G - 1, sz + dz, B.BrickPave);
    if (wall) for (let y = 0; y < 10; y++) k.set(sx + dx, G + y, sz + dz, y < 3 ? B.RedBrick : post ? B.Timber : y === 8 && (dx + dz) % 2 ? B.Air : B.TarBoard);
  }
  for (let y = 0; y < 3; y++) k.set(sx + 4, G + y, sz + 3, y < 2 ? B.Air : B.Timber);
  prop(k, { t: 'roof', x: sx + 2.5, y: G + 10, z: sz + 3, len: 6, span: 5, ry: Math.PI / 2, mat: 'shingle', roof: { pitch: 1.3, skin: 'tar' } }, { t: 'smoke', x: sx + 2.5, y: G + 14, z: sz + 3 }, { t: 'smoke', x: sx + 2.5, y: G + 9, z: sz + 1.5 },
    { t: 'firepit', x: sx + 2.5, y: G, z: sz + 2.5 }, { t: 'smokeRack', x: sx + 2.5, y: G + 2.4, z: sz + 1.6, len: 2.6 }, { t: 'smokeRack', x: sx + 2.5, y: G + 2.4, z: sz + 4, len: 2.6 }, { t: 'glow', x: sx + 2.5, y: G + 1, z: sz + 2.5, r: 3, color: '#ff9a4a', lit: true },
    { t: 'sign', x: sx + 6.5, y: G, z: sz + 0.5, ry: Math.PI / 2, text: 'Smokehouse' }, { t: 'smokeRack', x: sx + 7.5, y: G, z: sz + 5.5, len: 3, ry: 0.15 }, { t: 'barrel', x: sx + 5.6, y: G, z: sz + 5.2 }, { t: 'fishBox', x: sx + 5.8, y: G, z: sz + 1.6, ry: 0.4 });
  k.rect(sx - 2, sz - 2, sx + 9, sz + 8);
  // The wind pump, that lifts the street's water back over the bank where it belongs
  const px = cx - 30, pz = cz + 21, pb = g(px, pz);
  for (let y = 0; y < 9; y++) { const r = y < 4 ? 2 : 1; for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (Math.max(Math.abs(dx), Math.abs(dz)) === r && !(r === 2 && Math.abs(dx) + Math.abs(dz) === 4 && y > 1)) k.set(px + dx, pb + y, pz + dz, y === 0 ? B.RedBrick : y === 6 && (dx === 0 || dz === 0) ? B.Window : B.TarBoard); }
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) k.set(px + dx, pb + 8, pz + dz, B.TarBoard);
  prop(k, { t: 'cone', x: px + 0.5, y: pb + 9, z: pz + 0.5, r: 2.4, h: 2.6, mat: 'shingle' }, { t: 'sails', x: px + 0.5, y: pb + 7.6, z: pz - 1.1, ry: Math.PI, r: 4.8 }, { t: 'door', x: px + 2.99, y: pb, z: pz + 0.5, ry: Math.PI / 2 });
  k.rect(px - 4, pz - 4, px + 5, pz + 5);
  // Reed, stooked to dry, and what goes with it
  const stook = (x: number, z: number, h = 2.4) => { const b = g(x, z); prop(k, { t: 'cone', x: x + 0.5, y: b, z: z + 0.5, r: 0.95, h, mat: 'reed' }); k.set(x, b, z, B.Barrier); k.set(x, b + 1, z, B.Barrier); k.rect(x - 1, z - 1, x + 2, z + 2); };
  for (const [x, z, h] of [[-17, 24, 2.6], [-14, 25, 2.2], [-20, 25, 2.4], [-16, 27, 2.7], [18, 15, 2.5], [21, 16, 2.2], [19, 18, 2.6], [-28, -17, 2.4], [-30, -19, 2.6], [19, 1, 2.3], [22, -1, 2.6]] as const) stook(cx + x, cz + z, h);
  k.haystack(cx + 23, cz + 20, 2);
  const boards = [B.Planks, B.DarkPlanks, B.Planks];
  way(k, [[cx - 8, cz - 1], [cx - 17, cz + 2]], boards); way(k, [[cx - 7, cz + 5], [cx - 16, cz + 7]], boards); way(k, [[cx - 25, cz + 14], [cx - 9, cz + 14.5]], [B.BrickPave, B.Path, B.BrickPave]); way(k, [[cx + 7, cz - 5], [cx + 18, cz - 10]], boards); way(k, [[cx + 6, cz + 4], [cx + 13, cz + 7]], boards);
  way(k, [[cx - 27, cz + 14], [cx - 30, cz + 17]], boards);
  on(k, 'netRack', cx - 9.5, cz + 23.8, { len: 4 }); on(k, 'netRack', cx + 18.2, cz + 9.5, { len: 3, ry: 1.57 }); on(k, 'lobsterPots', cx - 6.6, cz + 14.6, { ry: 0.6 }); on(k, 'washLine', cx - 21, cz + 22.8, { len: 5 }); on(k, 'woodpile', cx + 16.8, cz - 9.5, { len: 2, ry: 1.57 });
  k.s.impostor.push({ x: cx - 13, y: G + 5, z: cz - 13, w: 12, h: 10, d: 8, color: '#8a7a50' }, { x: sx + 2.5, y: G + 6, z: sz + 3, w: 5, h: 12, d: 6, color: '#2a2420' }, { x: px + 0.5, y: pb + 5, z: pz + 0.5, w: 4, h: 10, d: 4, color: '#2a2420' });
}

// ------------------------------------------------------------------------------------------------ Scarrow Tor

/** The great tor: slabs of granite piled and rounded by the weather, a stair worn round it, and the beacon on top. */
function greatTor(k: TownKit, x: number, z: number): number {
  const base = g(x, z), rock = (X: number, y: number, Z: number) => { const h = hash2(X * 5 + y * 3, Z, 1711); return h < 0.14 ? B.MossyStone : h < 0.24 ? B.Granite : B.Stone; };
  // [off centre x, z, radius, height]: each slab a little off the one under it, a seam of shadow between them
  const slabs: [number, number, number, number][] = [[0, 0, 7.6, 3], [0.6, -0.5, 6.7, 3], [-0.4, 0.4, 6, 3], [0.5, 0.2, 5, 3], [-0.2, -0.4, 4.3, 3], [0.2, 0, 3.4, 2]];
  let y = base; const tops: number[] = [];
  for (const [ox, oz, r, h] of slabs) {
    for (let dz = -9; dz <= 9; dz++) for (let dx = -9; dx <= 9; dx++) {
      const a = Math.atan2(dz - oz, dx - ox), rr = r + Math.sin(a * 3 + ox * 9) * 0.5 + Math.sin(a * 5 + oz * 7) * 0.3, d = Math.hypot(dx - ox, dz - oz); if (d > rr) continue;
      for (let j = 0; j < h; j++) { if (j === 0 && d > rr - 0.7 && y > base) continue; if (j === h - 1 && d > rr - 0.35) continue; k.set(x + dx, y + j, z + dz, rock(x + dx, y + j, z + dz)); }
      if (y === base) for (let j = g(x + dx, z + dz) - 1; j < base; j++) k.set(x + dx, j, z + dz, B.Stone);
    }
    y += h; tops.push(y);
  }
  // The stair: winds up once round and a half, two wide, a block at a time, cut in where the rock stands proud
  const H = y - base; let px = NaN, pz = NaN, step = 0;
  for (let t = 0; t < 4000 && step < H; t++) {
    const f = step / H, a = Math.PI * 0.85 + t * 0.02, r = 8.4 - f * 5.2, X = Math.round(x + Math.cos(a) * r), Z = Math.round(z + Math.sin(a) * r);
    if (X === px && Z === pz) continue; if (!Number.isNaN(px) && Math.hypot(X - px, Z - pz) < 1.9) continue; px = X; pz = Z; step++;
    const top = base + step; // stand on top of this block
    for (const [ex, ez] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { for (let j = g(X + ex, Z + ez) - 1; j < top; j++) k.set(X + ex, j, Z + ez, j === top - 1 ? B.StoneBrick : rock(X + ex, j, Z + ez)); for (let j = top; j < top + 3; j++) k.set(X + ex, j, Z + ez, B.Air); }
  }
  k.rect(x - 11, z - 11, x + 12, z + 12);
  return y;
}

export function buildScarrow(k: TownKit, cx: number, cz: number, G: number): void {
  k.pave(cx - 7, cz - 7, cx + 7, cz + 7, G, 'flag');
  // The market cross, on three steps worn hollow
  for (let r = 3; r >= 1; r--) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) if (r === 1 || Math.abs(dx) + Math.abs(dz) < r * 2) { if (r === 3) k.set(cx + dx, G - 1, cz + dz, B.GraniteWall); else k.set(cx + dx, G + (2 - r), cz + dz, r === 1 ? B.StoneBrick : B.GraniteWall); }
  for (let y = G + 2; y < G + 8; y++) k.set(cx, y, cz, B.Granite); k.set(cx - 1, G + 6, cz, B.Granite); k.set(cx + 1, G + 6, cz, B.Granite);
  for (const [lx, lz] of [[-6.5, -6.5], [8.5, -4.5], [-6.5, 7.5], [7.5, 7.5]]) prop(k, { t: 'lantern', x: cx + lx, y: G, z: cz + lz });
  prop(k, { t: 'bench', x: cx - 3, y: G, z: cz + 4.5, ry: 0 }, { t: 'bench', x: cx + 4, y: G, z: cz - 3.5, ry: Math.PI });
  k.rect(cx - 4, cz - 4, cx + 4, cz + 4);

  const gran = (look: HouseOpts['look']): HouseOpts => ({ wall: B.GraniteWall, front: 'granite', stack: B.GraniteWall, look: { skin: 'granite', ...look } });
  k.house(cx - 19, cz - 17, 12, 8, 2, G, 'slate', 's', { wall: B.StoneBrick, role: 'inn' });
  k.house(cx + 8, cz - 16, 8, 7, 1, G, 'slate', 's', { wall: B.StoneBrick, role: 'shop' });
  k.house(cx - 20, cz + 9, 7, 6, 1, G, 'turf', 'n', { ...gran({ pitch: 0.84 }), role: 'home' });
  // The longhouse: people at one end, ponies at the other, one roof of turf over the lot
  k.house(cx - 11, cz + 11, 12, 5, 1, G, 'turf', 'n', { ...gran({ pitch: 0.84 }), closed: true, doorPaint: '#5a3a2a' });
  k.house(cx + 20, cz + 4, 6, 7, 1, G, 'stonetile', 'w', { ...gran({ shape: 'halfhip', cover: 'moss' }), closed: true, doorPaint: '#3a5a4a' });
  k.house(cx + 3, cz - 27, 7, 6, 1, g(cx + 6, cz - 24), 'oldthatch', 's', { ...gran({ shape: 'halfhip' }), closed: true, doorPaint: '#7a2a2a' });

  // The tor, the holed stone, and the row that walks from it to the cross, two by two
  const tx = cx + 26, tz = cz + 25, top = greatTor(k, tx, tz);
  burning(k, tx + 0.5, top, tz + 0.5, 1.1, 6);
  prop(k, { t: 'bench', x: tx - 1.6, y: top, z: tz + 1.6, ry: 0.8 }, { t: 'woodpile', x: tx + 1.9, y: top, z: tz - 1.3, len: 1.6, ry: 0.7 });
  const hx = cx + 13, hz = cz + 27, hg = g(hx, hz);
  for (let dx = -2; dx <= 2; dx++) for (let y = hg - 1; y < hg + 5; y++) {
    const hole = (dx === 0 || dx === -1) && (y === hg + 2 || y === hg + 3), edge = Math.abs(dx) === 2 && y >= hg + 4;
    if (!hole && !edge) k.set(hx + dx, y, hz, hash2(hx + dx, y, hz) < 0.3 ? B.MossyStone : B.Stone);
  }
  k.rect(hx - 3, hz - 1, hx + 3, hz + 1);
  for (let i = 0; i < 6; i++) for (const side of [-1, 1]) {
    const f = i / 5, x = Math.round(cx + 6.5 + f * 5.5 + side * 2.6), z = Math.round(cz + 10 + f * 14 - side * 1), b = g(x, z), h = 2 + Math.floor(hash2(x, z, 1715) * 2.4) - (i === 3 && side > 0 ? 1 : 0);
    for (let y = -1; y < h; y++) k.set(x, b + y, z, hash2(x, z + y, 1716) < 0.3 ? B.MossyStone : B.Stone);
    k.rect(x - 1, z - 1, x + 1, z + 1);
  }
  const setts = [B.Gravel, B.GraniteWall, B.Path, B.Gravel];
  way(k, [[cx + 6, cz + 7], [cx + 12, cz + 24]], setts, 3); way(k, [[cx + 14, cz + 24], [cx + 18, cz + 28]], setts); way(k, [[cx - 7, cz + 4], [cx - 16, cz + 7]], setts); way(k, [[cx - 3, cz + 8], [cx - 5, cz + 10]], setts); way(k, [[cx - 8, cz - 3], [cx - 17, cz + 1.5], [cx - 22, cz + 2]], setts);
  way(k, [[cx + 7, cz + 5], [cx + 18, cz + 7]], setts);

  // The blowing house: black tin in at one door, white tin out at the other, and the wheel that blows the furnace
  const bx = cx - 27, bz = cz - 5, bb = G;
  k.house(bx, bz, 9, 6, 1, bb, 'stonetile', 's', { ...gran({ cover: 'moss' }), role: 'workshop', doorPaint: '#4a4a4a' });
  const lx = bx - 2, ly = bb + 5; // the launder, over the wheel, and the leat that feeds it
  for (let z = bz - 22; z <= bz + 1; z++) {
    for (const d of [-1, 0, 1]) { k.set(lx + d, ly - 1, z, d ? B.DarkPlanks : B.Planks); k.set(lx + d, ly, z, d ? B.DarkPlanks : z === bz + 1 ? B.Planks : B.Water); k.clearUp(lx + d, z, ly + 1, ly + 5); }
    if ((bz - z) % 5 === 0 && z < bz) for (const d of [-1, 1]) for (let y = g(lx + d, z) - 1; y < ly - 1; y++) k.set(lx + d, y, z, B.OakLog);
  }
  for (let dz = -3; dz <= 0; dz++) for (let dx = -2; dx <= 2; dx++) for (let y = g(lx + dx, bz - 22 + dz) - 1; y <= ly; y++) k.set(lx + dx, y, bz - 22 + dz, y === ly && Math.abs(dx) < 2 && dz > -3 ? B.Water : hash2(lx + dx, y, bz + dz) < 0.3 ? B.MossyCobble : B.GraniteWall);
  // (the pit the wheel hangs in, and the tail race away down the garden)
  for (let z = bz - 1; z <= bz + 12; z++) for (let x = lx - 1; x <= lx + 1; x++) { const b = g(x, z), wheel = z <= bz + 5; if (!wheel && x !== lx) { k.set(x, b - 1, z, B.Cobble); continue; } k.set(x, b - 3, z, B.Cobble); k.set(x, b - 2, z, B.Water); k.set(x, b - 1, z, z === bz - 1 ? B.GraniteWall : B.Air); k.clearUp(x, z, b, ly - 1); }
  prop(k, { t: 'waterwheel', x: lx + 0.5, y: bb + 1.6, z: bz + 2.5, ry: Math.PI / 2, len: 3 }, { t: 'falls', x: lx + 0.5, y: ly, z: bz + 1.9, h: 3.4, len: 0.9, ry: 0 });
  k.rect(lx - 3, bz - 26, bx + 10, bz + 13);
  prop(k, { t: 'cart', x: bx + 10.5, y: G, z: bz + 7.5, ry: 0.5 }, { t: 'sign', x: bx + 7.5, y: G, z: bz + 7.5, ry: 0, text: 'Blowing house\nTin bought by the pound' });
  for (const [ox, oz, id] of [[2, 9, B.TinOre], [6, 11, B.Gravel]] as const) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) { const h = 2 - Math.round(Math.hypot(dx, dz) * 0.8); for (let y = 0; y < h; y++) k.set(bx + ox + dx, g(bx + ox + dx, bz + oz + dz) + y, bz + oz + dz, hash2(dx + y, dz, 181) < 0.5 ? id : B.Gravel); }

  // Peat by the doors; the pony pound, down the slope out of the wind
  for (const [px, pz] of [[cx - 23, cz + 13], [cx + 17, cz + 10], [cx - 13, cz + 9]]) for (let y = 0; y < 2; y++) for (let i = 0; i < 2; i++) k.set(px + i, g(px, pz) + y, pz, B.Peat);
  const fx = cx - 18, fz = cz + 26;
  k.drystone(fx - 7, fz - 6, fx + 7, fz - 6, [[fx + 2, fz - 6]]); k.drystone(fx - 7, fz + 6, fx + 7, fz + 6); k.drystone(fx + 7, fz - 6, fx + 7, fz + 6); k.drystone(fx - 7, fz - 6, fx - 7, fz + 6);
  k.haystack(fx + 3, fz + 2, 2); on(k, 'trough', fx - 3, fz - 3, {}); k.rect(fx - 8, fz - 7, fx + 8, fz + 7);
  k.s.impostor.push({ x: tx, y: g(tx, tz) + 8, z: tz, w: 12, h: 17, d: 12, color: '#7a7a76' });
}

// --------------------------------------------------------------------------------------------------- Kelderby

export function buildKelderby(k: TownKit, cx: number, cz: number, G: number): void {
  const lay = (x: number, z: number, w: number, d: number) => { let m = -99; for (const [a, b] of [[0, 0], [w, 0], [0, d], [w, d], [w / 2, d / 2]]) m = Math.max(m, g(cx + x + a, cz + z + b)); return m; };
  k.pave(cx - 5, cz - 3, cx + 5, cz + 3, G, 'yard');
  const slate = [B.GraniteWall, B.Gravel, B.Cobble, B.Flagstone];
  prop(k, { t: 'well', x: cx + 0.5, y: G, z: cz + 0.5, mat: 'shingle' }); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (const y of [0, 1]) k.set(cx + a, G + y, cz + b, B.Barrier);
  // The longhall: every family's winter table, and the beasts on its gables to frighten off what walks in the snow
  const hb = lay(-12, -17, 14, 7), log: HouseOpts = { wall: B.LogWall, front: 'log', stack: B.GraniteWall };
  k.house(cx - 13, cz - 19, 15, 8, 2, hb, 'shingle', 's', { ...log, role: 'inn', signs: false, doorKind: 'carved', look: { pitch: 1.3, cover: 'snow', skin: 'logs', finial: 'beast', cross: 1, crossAt: 0 } });
  k.house(cx - 25, cz - 17, 7, 6, 1, lay(-25, -17, 7, 6), 'shingle', 's', { ...log, look: { pitch: 1.24, cover: 'snow', skin: 'logs' } });
  k.house(cx + 6, cz - 13, 6, 6, 1, lay(6, -13, 6, 6), 'shingle', 's', { ...log, wall: B.GraniteWall, front: 'granite', look: { pitch: 1.24, cover: 'snow', skin: 'granite', shape: 'halfhip' } });
  k.house(cx - 15, cz + 6, 7, 7, 1, lay(-15, 6, 7, 7), 'shingle', 'e', { ...log, look: { pitch: 1.24, cover: 'snow', skin: 'logs' } });
  way(k, [[cx, cz - 3], [cx - 5, cz - 10]], slate, 3); way(k, [[cx + 3, cz - 3], [cx + 9, cz - 6]], slate); way(k, [[cx - 4, cz + 3], [cx - 7, cz + 9]], slate); way(k, [[cx - 12, cz - 9.5], [cx - 21, cz - 10]], slate);
  // The hay store, up on staddle stones where the damp and the mice stop
  const sx = cx + 15, sz = cz - 17, sb = lay(15, -17, 6, 5) + 2;
  for (let x = sx - 1; x <= sx + 6; x++) for (let z = sz - 1; z <= sz + 5; z++) k.clearUp(x, z, g(x, z), sb + 9);
  for (const dx of [0, 5]) for (const dz of [0, 4]) for (let y = g(sx + dx, sz + dz) - 1; y < sb - 1; y++) k.set(sx + dx, y, sz + dz, B.GraniteWall);
  for (let dx = 0; dx < 6; dx++) for (let dz = 0; dz < 5; dz++) { k.set(sx + dx, sb - 1, sz + dz, B.DarkPlanks); if (dx === 0 || dx === 5 || dz === 0 || dz === 4) for (let y = 0; y < 3; y++) k.set(sx + dx, sb + y, sz + dz, dz === 4 && (dx === 2 || dx === 3) && y < 2 ? B.Hay : B.LogWall); }
  prop(k, { t: 'roof', x: sx + 3, y: sb + 3, z: sz + 2.5, len: 6, span: 5, ry: 0, mat: 'shingle', roof: { pitch: 1.3, cover: 'snow', skin: 'logs', finial: 'beast' } }); k.rect(sx - 2, sz - 2, sx + 8, sz + 7);
  // The sheepfold, and fish and mutton hung in the wind till it's hard as board
  const fx = cx + 17, fz = cz - 3;
  k.drystone(fx - 5, fz - 5, fx + 5, fz - 5); k.drystone(fx - 5, fz + 5, fx + 5, fz + 5); k.drystone(fx + 5, fz - 5, fx + 5, fz + 5); k.drystone(fx - 5, fz - 5, fx - 5, fz + 5, [[fx - 5, fz]]); k.haystack(fx + 2, fz - 2, 2); k.rect(fx - 6, fz - 6, fx + 6, fz + 6);
  for (const [x, z, ry] of [[-17.5, -5.5, 0.2], [-17.8, -3, 0.1], [4.5, -15.5, 1.5]] as const) on(k, 'smokeRack', cx + x, cz + z, { ry, len: 3 });
  for (const [x, z, ry, len] of [[-16.4, 14.4, 0, 3], [2.6, -13.5, 1.57, 2.4], [-22.5, -10, 0, 2]] as const) on(k, 'woodpile', cx + x, cz + z, { ry, len });
  for (const [x, z] of [[-5.5, -10.2], [-7.5 + 5.2, -10.2]]) { const b = g(cx + x, cz + z); burning(k, cx + x, b, cz + z, 0.7, 3); }
  on(k, 'hideFrame', cx - 20.5, cz - 8, { ry: 0.3 }); on(k, 'cart', cx + 9.5, cz + 3.5, { ry: 0.4 }); on(k, 'lantern', cx - 3.5, cz + 4.5); on(k, 'lantern', cx + 4.5, cz - 4.5); on(k, 'lantern', cx - 13.5, cz - 9.5);
  k.drystone(cx - 20, cz + 15, cx + 4, cz + 15, [[cx - 6, cz + 15]]);
  k.rect(cx - 26, cz - 21, cx + 24, cz + 16);
  k.s.impostor.push({ x: cx - 5.5, y: hb + 6, z: cz - 15, w: 15, h: 12, d: 8, color: '#8a8078' });
}

// ------------------------------------------------------------------------------------------------ Cotter's End

/** A tithe barn: a cart goes in at one side and out at the other, the bays either hand full to the ties. */
function titheBarn(k: TownKit, x: number, z: number, w: number, d: number, base: number): void {
  const H = 6, mid = Math.floor(w / 2);
  for (let dx = -1; dx <= w; dx++) for (let dz = -1; dz <= d; dz++) k.clearUp(x + dx, z + dz, base, base + H + 10);
  for (let dx = 0; dx < w; dx++) for (let dz = 0; dz < d; dz++) {
    const X = x + dx, Z = z + dz, side = dz === 0 || dz === d - 1, end = dx === 0 || dx === w - 1, door = side && Math.abs(dx - mid) <= 1, floor = Math.abs(dx - mid) <= 1;
    for (let y = Math.min(g(X, Z), base) - 1; y < base - 1; y++) k.set(X, y, Z, B.Cobble);
    k.set(X, base - 1, Z, floor ? B.Planks : hash2(X, Z, 1717) < 0.5 ? B.Path : B.Gravel);
    if (side || end) for (let y = 0; y < H; y++) { if (door && y < 4) continue; k.set(X, base + y, Z, y === 0 ? B.Cobble : y === H - 1 || (side && dx % 4 === 0) || (side && end) || (door && y === 4) ? B.Timber : end && y === 3 && dz === Math.floor(d / 2) ? B.Air : B.TarBoard); }
    else {
      if (dx % 4 === 0) k.set(X, base + H - 1, Z, B.Timber); // the ties
      const bay = Math.abs(dx - mid) - 2; if (bay >= 0 && dz !== 1) { const h = Math.min(4, 1 + bay) - (hash2(X, Z, 1719) < 0.3 ? 1 : 0); for (let y = 0; y < h; y++) k.set(X, base + y, Z, B.Hay); }
    }
  }
  prop(k, { t: 'roof', x: x + w / 2, y: base + H, z: z + d / 2, len: w, span: d, ry: 0, mat: 'oldthatch', roof: { shape: 'halfhip', pitch: 1.16, skin: 'tar', cover: 'moss' } }, { t: 'furn', item: 'lamp', x: x + mid + 0.5, y: base + H - 1, z: z + d / 2, ry: 0 }, { t: 'glow', x: x + mid + 0.5, y: base + H - 2, z: z + d / 2, r: 3, lit: true },
    { t: 'cart', x: x + mid + 0.5, y: base, z: z + d / 2, ry: Math.PI / 2 });
  k.rect(x - 2, z - 2, x + w + 1, z + d + 1);
}

export function buildCottersEnd(k: TownKit, x: number, z: number, base: number): void {
  k.pave(x - 5, z - 4, x + 5, z + 4, base, 'yard');
  const chalk = [B.Path, B.Gravel, B.Path, B.Cobble];
  prop(k, { t: 'well', x: x + 0.5, y: base, z: z + 0.5, mat: 'thatch' }); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (const y of [0, 1]) k.set(x + a, base + y, z + b, B.Barrier);
  const look = (o: HouseOpts['look']) => ({ look: o });
  k.house(x - 13, z - 11, 9, 6, 1, base, 'thatch', 's', { wall: B.RosePlaster, front: 'framed', ...look({ shape: 'halfhip', cross: 1, crossAt: 0.18 }) });
  k.house(x + 4, z - 12, 6, 7, 2, base, 'russet', 's', { wall: B.Plaster, front: 'framed', jetty: true, stack: B.RedBrick, ...look({ shape: 'gable', cover: 'moss' }) });
  k.house(x - 15, z + 5, 7, 8, 1, g(x - 12, z + 9), 'oldthatch', 'e', { wall: B.OchrePlaster, front: 'framed', ...look({ shape: 'hip', cover: 'moss' }) });
  // The wheelwright's: his house over his shop, and the shed across the yard full of other people's wheels
  k.house(x + 7, z + 6, 6, 6, 1, base, 'thatch', 'n', { wall: B.Planks, ...look({ shape: 'gable', skin: 'boards' }) });
  titheBarn(k, x + 16, z + 9, 15, 9, g(x + 22, z + 13));
  // The pond: ducks on it, reeds round it, and a slope for the carts to be driven in and their wheels swelled tight
  const px = x - 9, pz = z + 22, pb = Math.min(...[[-6, 0], [6, 0], [0, -4], [0, 4]].map(([a, b]) => g(px + a, pz + b)));
  for (let dz = -6; dz <= 6; dz++) for (let dx = -8; dx <= 8; dx++) {
    const X = px + dx, Z = pz + dz, d = Math.hypot(dx / 7, dz / 4.6) + Math.sin(Math.atan2(dz, dx) * 3) * 0.06; if (d > 1.16) continue;
    if (d < 0.94) { k.set(X, pb - 3, Z, B.Clay); if (d < 0.6) k.set(X, pb - 3, Z, B.Water), k.set(X, pb - 4, Z, B.Clay); k.set(X, pb - 2, Z, B.Water); k.set(X, pb - 1, Z, B.Water); k.clearUp(X, Z, pb, g(X, Z) + 5); }
    else { for (let y = pb - 3; y < pb - 1; y++) k.set(X, y, Z, B.Dirt); k.set(X, pb - 1, Z, dx > 5 ? B.Gravel : B.Grass); k.clearUp(X, Z, pb, g(X, Z) + 5); }
  }
  k.rect(px - 9, pz - 7, px + 9, pz + 7);
  on(k, 'bench', px + 1.5, pz - 5.9, { ry: Math.PI }); on(k, 'planter', px + 5.5, pz - 6, {});
  // The oak: two men can't join hands round it, and every child in the place has fallen off that swing
  const ox = x - 2, oz = z + 11, ob = g(ox, oz);
  for (let y = ob - 1; y < ob + 8; y++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) k.set(ox + a, y, oz + b, B.OakLog);
  for (const [a, b] of [[-1, 0], [2, 1], [0, 2], [1, -1]]) k.set(ox + a, ob, oz + b, B.OakLog);
  for (const [dx, dz, n] of [[1, 0, 5], [-1, 0, 5], [0, 1, 4], [0, -1, 4]] as const) for (let i = 1; i <= n; i++) k.set(ox + (dx > 0 ? 1 : 0) + dx * i, ob + 6 + (i > 2 && dx < 1 ? 1 : 0), oz + (dz > 0 ? 1 : 0) + dz * i, B.OakLog);
  for (let dy = 0; dy <= 6; dy++) for (let dz = -7; dz <= 8; dz++) for (let dx = -7; dx <= 8; dx++) {
    const d = Math.hypot((dx - 0.5) / 6.6, (dz - 0.5) / 6.4, (dy - 1.6) / 4.2) + (hash2(ox + dx * 3 + dy, oz + dz, 33) - 0.5) * 0.24; if (d > 1 || (dy === 0 && d < 0.5)) continue;
    const lx = ox + dx, ly = ob + 7 + dy, lz = oz + dz; if ((dx === 0 || dx === 1) && (dz === 0 || dz === 1) && dy < 1) continue; k.set(lx, ly, lz, B.OakLeaves);
  }
  const sw = ox + 5.5; for (const dz of [-0.35, 0.35]) prop(k, { t: 'rope', x: sw, y: ob + 6, z: oz + 0.5 + dz, len: 0.04, h: 5.3, r: 0 });
  prop(k, { t: 'furn', item: 'stool', x: sw, y: ob + 0.35, z: oz + 0.5, ry: 0 }); on(k, 'bench', ox - 2.2, oz + 1, { ry: -Math.PI / 2 }); k.rect(ox - 7, oz - 7, ox + 8, oz + 8);
  way(k, [[x, z + 4], [x - 1, z + 8], [x - 6, z + 15]], chalk); way(k, [[x + 5, z + 2], [x + 14, z + 7], [x + 23, z + 8]], chalk, 3); way(k, [[x - 5, z + 1], [x - 8, z + 8]], chalk); way(k, [[x, z - 4], [x - 2, z - 12]], chalk, 3);
}
