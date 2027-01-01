import { B } from './blocks';
import { hash2 } from './noise';
import { heightAt, type Flatten } from './terrain';
import type { PropDesc } from './sites';
import type { TownKit } from './countyTowns';
import { bare, flags, path } from './farSteads';
import { ACRES, LEFTS, WARM } from '../data/serraSteads';

// Serra's three far places (data/serraSteads.ts): a beach you're buried in for your back, twenty acres that belong to a pig, and two
// huts with a creek between them. What their stories change (limbs, signs, pigs, boots) is data/storyProps.ts.

const g = (x: number, z: number) => Math.round(heightAt(Math.floor(x), Math.floor(z)));
const prop = (k: TownKit, ...p: PropDesc[]) => { k.s.props.push(...p); };
const on = (k: TownKit, t: PropDesc['t'], x: number, z: number, more: Partial<PropDesc> = {}) => prop(k, { t, x, y: g(x, z), z, ...more });
const item = (k: TownKit, name: string, x: number, y: number, z: number, ry = 0, tint = 0) => prop(k, { t: 'furn', item: name, x, y, z, ry, tint });

// ------------------------------------------------------------------------------------------------ The Warm Sand

export function buildWarmSand(k: TownKit, G: number): void {
  const { hut: H, kettle: K } = WARM;
  // Sand, raked every morning, all round where they're put in
  for (let x = -1522; x < -1482; x++) for (let z = 10024; z < 10052; z++) { const d = Math.hypot((x + 1501) / 20, (z - 10036) / 14), h = hash2(x, z, 3001); if (d + h * 0.18 < 1) k.set(x, g(x, z) - 1, z, B.Ash); }
  k.rect(-1522, 10008, -1480, 10050);
  // Her hut: black stone and thin brick, and the towels outside it
  k.house(H.x0, H.z0, H.w, H.d, 1, G, 'red', 's', { role: 'home', wall: B.ThinBrick, frame: B.Timber, stone: B.Basalt, stack: B.Basalt, signs: false, doorPaint: '#c8704a', look: { pitch: 0.7 }, trim: ['hood'] });
  item(k, 'wr_towels', WARM.stove.x, G, WARM.stove.z, 0, 1); item(k, 'wr_towels', -1503.5, G, 10020.3, 0, 0); k.set(-1494, G, 10020, B.Barrier); k.set(-1504, G, 10020, B.Barrier);
  item(k, 'wr_sign', -1517.5, G, 10026.5, -0.5, 0);
  for (const [x, z, c] of [[-1508, 10035.9, '#c8704a'], [-1503.5, 10036.1, '#e8dcc0'], [-1499, 10035.9, '#7a9a9a'], [-1495.5, 10035.8, '#c8704a']] as const) on(k, 'parasol', x, z - 3.2, { color: c });
  // (a collar of sand round each of them, patted down; and something cold, where they can't get at it)
  for (const [i, p] of [...WARM.heads, WARM.sixth].entries()) item(k, 'wr_collar', p.x, G, p.z, i * 1.3, i);
  for (const [x, z, r] of [[-1511.5, 10031.5, 0.2], [-1493, 10030.5, -0.3]]) on(k, 'bench', x, z, { ry: r });
  flags(k, -1513, 10030, -1490, 10030, '#c8704a', 1); on(k, 'barrel', -1505.6, 10020.2); on(k, 'crate', -1501.4, 10020.4, { ry: 0.2 }); on(k, 'washLine', -1511, 10022.4, { len: 4 });
  for (const [x, z] of [[-1516.5, 10023], [-1490.5, 10024], [-1485.5, 10040]]) on(k, 'lantern', x, z);
  // The Kettle: her. She's a small one, as they go, and she's got a bit of colour round the top
  const top = G + K.h;
  for (let x = K.x - K.r - 2; x <= K.x + K.r + 2; x++) for (let z = K.z - K.r - 2; z <= K.z + K.r + 2; z++) {
    const d = Math.hypot(x - K.x, z - K.z), n = (hash2(x, z, 3005) - 0.5) * 1.1; let hi = Math.round(top - (d + n) * (K.h / (K.r + 1.6))); const lo = g(x, z); if (d < 1.9) hi = top - 4;
    for (let y = lo - 1; y < hi; y++) { const h = hash2(x * 3 + y, z * 5 - y, 3007); k.set(x, y, z, d < 1.9 && y === hi - 1 ? B.Emberstone : y > top - 5 && h < 0.34 ? B.Emberstone : h < 0.5 ? B.Basalt : h < 0.8 ? B.Blackstone : B.Ash); }
  }
  prop(k, { t: 'smoke', x: K.x + 0.5, y: top - 2, z: K.z + 0.5 }, { t: 'glow', x: K.x + 0.5, y: top - 1, z: K.z + 0.5, r: 12, color: '#ff8a4a', lit: true });
  path(k, [[-1518, 10046], [-1517, 10034], [-1510, 10026]], [B.Basalt, B.Ash], 2); path(k, [[-1511, 10020], [-1502, 10023], [-1492, 10023]], [B.Basalt, B.Ash], 2);
  k.s.impostor.push({ x: K.x, y: G + 7, z: K.z, w: 12, h: 14, d: 12, color: '#3a3232' }, { x: H.x0 + 4.5, y: G + 3, z: H.z0 + 3.5, w: 9, h: 6, d: 7, color: '#8a5244' });
}

// ------------------------------------------------------------------------------------------------ Twenty Acres

export const ACRES_FLATS: Flatten[] = [{ x: -1572, z: 9351, r0: 22, r1: 30, h: 19 }];
export function buildTwentyAcres(k: TownKit, G: number): void {
  const { house: H, sty: S } = ACRES, x1 = H.x0 + H.w;
  k.rect(-1592, 9334, -1552, 9372);
  k.house(H.x0, H.z0, H.w, H.d, 1, G, 'oldthatch', 's', { role: 'vacant', wall: B.RedBrick, frame: B.Timber, stone: B.BrickPave, stack: B.RedBrick, signs: false, doorPaint: '#3e6a5a', look: { pitch: 0.9 }, trim: ['hood'] });
  for (let x = H.x0 + 1; x < x1 - 1; x++) for (let z = H.z0 + 1; z < H.z0 + H.d - 1; z++) k.set(x, G - 1, z, B.Floorboards);
  // The front room: him and her over the fire-side, one chair by the hearth, and a cushion the size of a pig
  item(k, 'wr_portrait', ACRES.portrait.x, G, H.z0 + 1.06); item(k, 'f_bookcase', H.x0 + 1.6, G, H.z0 + 1.6); item(k, 'rug', -1578.5, G, 9344.5);
  prop(k, { t: 'glow', x: -1578.5, y: G + 2.4, z: 9344, r: 8, color: '#ffc27a', lit: true }); item(k, 'table', -1581.5, G, 9344.5); item(k, 'stool', -1581.5, G, 9345.8);
  // The veranda every house on this coast's got
  for (let x = H.x0 - 1; x <= x1; x++) for (let z = H.z0 + H.d; z < H.z0 + H.d + 3; z++) k.set(x, G - 1, z, z === H.z0 + H.d + 2 ? B.BrickPave : B.Planks);
  on(k, 'bench', H.x0 + 2.4, H.z0 + H.d + 0.8, { y: G, ry: 0 }); on(k, 'barrel', x1 - 0.5, H.z0 + H.d + 0.7, { y: G });
  // The sty, with a room over it: hers, and under it, hers
  for (let x = -1570; x < -1563; x++) for (let z = 9340; z < 9346; z++) { k.clearUp(x, z, G, G + 10); const e = x === -1570 || x === -1564 || z === 9340 || z === 9345, c = (x === -1570 || x === -1564) && (z === 9340 || z === 9345); k.set(x, G - 1, z, B.BrickPave);
    for (let y = 0; y < 2; y++) if (e && !(z === 9345 && x > -1569 && x < -1565)) k.set(x, G + y, z, c ? B.OakLog : B.RedBrick); k.set(x, G + 2, z, e ? B.OakLog : B.Floorboards); // (beams and boards, not planks: planks over a low gap get footings under them, sites.ts)
    for (let y = 3; y < 6; y++) if (e) k.set(x, G + y, z, c ? B.OakLog : y === 4 && z === 9345 && (x === -1567 || x === -1568) ? B.Window : B.Timber); }
  prop(k, { t: 'roof', x: -1566.5, y: G + 6, z: 9343, len: 7, span: 6, ry: 0, mat: 'oldthatch', roof: { shape: 'gable', pitch: 0.85, skin: 'timber' } });
  item(k, 'wr_loft', -1563, G, 9343);
  k.fence(-1571, 9346, -1571, 9355); k.fence(-1571, 9355, -1562, 9355); k.fence(-1562, 9350, -1562, 9355); on(k, 'trough', S.x, 9353.6, { y: G });
  for (let x = -1570; x < -1562; x++) for (let z = 9346; z < 9355; z++) k.set(x, G - 1, z, B.Loam);
  // Under the lime tree
  k.tree(-1585, 9362, G, 1.25); item(k, 'wr_grave', ACRES.grave.x, G, ACRES.grave.z - 1.4, 0);
  // Cane, in rows, and the ditch she's fond of
  for (let x = -1590; x < -1554; x++) for (let z = 9367; z < 9392; z++) { const h = g(x, z); if (h < 17 || (x + 1590) % 9 === 8 || hash2(x, z, 3013) > 0.86) continue; if (z < 9370 && x > -1580 && x < -1566) continue; k.set(x, h - 1, z, B.Loam); for (let y = 0; y < 2 + (hash2(z, x, 3015) < 0.6 ? 1 : 0); y++) k.set(x, h + y, z, B.SugarCane); }
  path(k, [[-1578, 9351], [-1574, 9354], [-1566, 9358], [-1552, 9360], [-1540, 9356]], [B.Path, B.Path, B.Dirt], 3); path(k, [[-1573, 9358], [-1573, 9366]], [B.Dirt, B.Path], 2); path(k, [[-1580, 9354], [-1584, 9358]], [B.Dirt, B.Path], 2); path(k, [[-1586, 9344], [-1587, 9352], [-1581, 9353]], [B.Dirt, B.Path], 2);
  on(k, 'woodpile', H.x0 - 1.2, H.z0 + 3, { len: 4, ry: Math.PI / 2 }); on(k, 'cart', -1557.5, 9349, { ry: 0.4 }); on(k, 'lantern', -1575, 9351.2); on(k, 'lantern', -1558.5, 9357.2); on(k, 'lantern', -1569.5, 9366); on(k, 'washLine', -1560, 9342, { len: 4, ry: Math.PI / 2 }); on(k, 'crate', -1560.5, 9347, { ry: 0.3 });
  k.s.animals = [[-1576, 9357], [-1575, 9360], [-1578, 9358], [-1565, 9361]].map(([x, z]) => ({ kind: 'chicken' as const, x: x + 0.5, z: z + 0.5, r: 5, pal: {} }));
  for (const [x, z, s] of [[-1588, 9336, 1.2], [-1556, 9336, 1.3], [-1553, 9367, 1.1]]) k.tree(x, z, g(x, z), s);
  k.s.impostor.push({ x: H.x0 + 5.5, y: G + 3.5, z: H.z0 + 4, w: 11, h: 7, d: 8, color: '#8a4a38' }, { x: -1566.5, y: G + 4, z: 9343, w: 7, h: 8, d: 6, color: '#6a5238' });
}

// ------------------------------------------------------------------------------------------------ Left Beach

/** Two shelves of shingle, and the creek that keeps the lefts off the rights. */
export const LEFT_FLATS: Flatten[] = [
  { x: -662, z: 4769, r0: 12, r1: 19, h: 19 }, { x: -603, z: 4769, r0: 12, r1: 19, h: 19 },
  // (and down to the water in front of each, so that the sea can bring them something)
  ...[-672, -664, -656, -612, -604, -596].flatMap((x) => [{ x, z: 4755, r0: 2, r1: 4, h: 18 }, { x, z: 4751, r0: 2, r1: 4, h: 17 }, { x, z: 4746, r0: 2, r1: 6, h: 15 }]),
  ...[4746, 4752, 4758, 4764, 4770, 4776, 4782].map((z, i) => ({ x: LEFTS.creek.x + Math.round(Math.sin(i * 1.1) * 2), z, r0: i > 5 ? 1 : 2, r1: 6, h: 12 })),
];
export function buildLeftBeach(k: TownKit, G: number): void {
  const { jhut: J, whut: W } = LEFTS;
  for (const [cx, cz, rx, rz] of [[-662, 4762, 19, 17], [-603, 4762, 18, 17]]) for (let x = cx - rx; x <= cx + rx; x++) for (let z = cz - rz; z <= cz + rz; z++) { const h = hash2(x, z, 3021); if (Math.hypot((x - cx) / rx, (z - cz) / rz) + h * 0.25 > 1) continue; const y = g(x, z); if (y > 15) k.set(x, y - 1, z, h < (y < 19 ? 0.35 : 0.93) ? B.Gravel : B.Sand); }
  k.rect(-682, 4744, -646, 4782); k.rect(-622, 4744, -586, 4782);
  // Hers: tarred, with the door on the sea. His: the same hut, the other way about, with the blind down
  k.house(J.x0, J.z0, J.w, J.d, 1, G, 'oldthatch', 'n', { role: 'home', wall: B.TarBoard, frame: B.OakLog, stone: B.Cobble, stack: B.Cobble, signs: false, closed: true, doorPaint: '#3e6a8a', look: { pitch: 0.85 }, trim: ['hood'] });
  k.house(W.x0, W.z0, W.w, W.d, 1, G, 'oldthatch', 'n', { role: 'vacant', wall: B.TarBoard, frame: B.OakLog, stone: B.Cobble, stack: B.Cobble, signs: false, closed: true, doorPaint: '#6a3e34', look: { pitch: 0.85 }, trim: ['hood'] });
  // (his window's a story prop, hung on the end wall: so the wall behind it's whole)
  for (let z = W.z0 + 1; z < W.z0 + W.d - 1; z++) for (let y = 0; y < 3; y++) k.set(W.x0 + W.w - 1, G + y, z, B.TarBoard);
  // The fences: hers as the sea left them, his in order
  for (let i = 0; i < 4; i++) item(k, 'wr_fence', -676 + i * 4.1, G, 4761.6, 0, i * 2); for (let i = 0; i < 2; i++) item(k, 'wr_fence', -652.2, G, 4764.5 + i * 4.1, Math.PI / 2, 8 + i * 2);
  for (let i = 0; i < 4; i++) item(k, 'wr_fence', -611.5 + i * 4.05, G, 4761.6, 0, 1 + i * 2); for (let i = 0; i < 2; i++) item(k, 'wr_fence', -614.2, G, 4764 + i * 4.05, Math.PI / 2, 9 + i * 2);
  item(k, 'wr_sign', -616.2, G, 4771.5, -Math.PI / 2, 7);
  item(k, 'wr_strays', -660, 17, 4751, 0, 0); item(k, 'wr_strays', -603, 17, 4751, 0.1, 1);
  // The boards across
  for (let x = LEFTS.creek.x - 12; x <= LEFTS.creek.x + 12; x++) { if (g(x, LEFTS.boards.z) > 18 && Math.abs(x - LEFTS.creek.x) > 8) continue; for (let z = LEFTS.boards.z - 1; z <= LEFTS.boards.z + 1; z++) { k.clearUp(x, z, G, G + 4); k.set(x, G - 1, z, B.Floorboards); if ((x - LEFTS.creek.x) % 5 === 0 && z !== LEFTS.boards.z) for (let y = 9; y < G - 1; y++) k.set(x, y, z, B.OakLog); } }
  on(k, 'bench', J.x0 + 2, J.z0 - 1.2, { y: G, ry: Math.PI }); prop(k, { t: 'crate', x: LEFTS.wobbe.x + 1.5, y: G, z: LEFTS.wobbe.z + 0.3, ry: 0.2 }); on(k, 'barrel', W.x0 + W.w - 1.4, W.z0 - 0.9, { y: G }); on(k, 'barrel', J.x0 + J.w - 1.2, J.z0 - 0.9, { y: G });
  on(k, 'netRack', -681, 4767, { len: 3, ry: 1.3 }); on(k, 'netRack', -589, 4767, { len: 3, ry: -1.3 }); on(k, 'lobsterPots', -680, 4773); on(k, 'lobsterPots', -590.5, 4779); on(k, 'woodpile', J.x0 - 1.2, J.z0 + 3.5, { len: 4, ry: Math.PI / 2 });
  prop(k, { t: 'boat', x: -643.5, y: 15.5, z: 4746, ry: 0.5 }, { t: 'boat', x: -622.5, y: 15.5, z: 4745.5, ry: -0.6 });
  for (const [x, z] of [[-668, 4767.8], [-651, 4773], [-617, 4773], [-605.5, 4768.6]]) on(k, 'lantern', x, z);
  path(k, [[-668, 4768], [-658, 4770], [-646, 4771]], [B.Gravel, B.Gravel, B.Sand], 2); path(k, [[-622, 4771], [-612, 4770], [-602, 4768], [-594, 4769], [-594, 4775]], [B.Gravel, B.Gravel, B.Sand], 2); path(k, [[-655, 4774], [-654, 4786], [-660, 4800]], [B.Gravel, B.Sand, B.Path], 3);
  for (const [x, z, s] of [[-680, 4786, 1.1], [-588, 4787, 1.2]]) k.tree(x, z, g(x, z), s);
  bare(k, LEFTS.pelle, 2, B.Gravel);
  k.s.impostor.push({ x: J.x0 + 4, y: G + 3, z: J.z0 + 3.5, w: 8, h: 6.5, d: 7, color: '#3e3830' }, { x: W.x0 + 3.5, y: G + 3, z: W.z0 + 3.5, w: 7, h: 6.5, d: 7, color: '#3e3830' });
}
