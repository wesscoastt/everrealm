import { B } from './blocks';
import { hash2 } from './noise';
import { heightAt, SEA } from './terrain';
import type { HouseOpts, PropDesc } from './sites';
import type { TownKit } from './countyTowns';

// Two of Morrow's small towns, each built out of what's to hand there.
//   Conch Key   coral rock and palm thatch, half of it ashore and half standing in the sea on legs. The inn's roof is the
//               hull of a boat that came up the beach and was never going back down.
//   Tenwells    a caravan fort of pale clay: flat roofs you could sleep on, wind towers to pull the air down into the
//               rooms, cloth slung over the street for shade, and ten wells with their numbers on them.
// (Where people stand, the Post, the monuments and the quests' own spots are as they were.)

type Side = 'n' | 's' | 'e' | 'w';
const prop = (k: TownKit, ...p: PropDesc[]) => { k.s.props.push(...p); };
const pick = <T,>(a: readonly T[], x: number, z: number, s: number): T => a[Math.floor(hash2(x, z, s) * a.length) % a.length];

/** A house with something else for a roof: builds it, then takes the roof off it (and the hood over its door, unless it keeps that). */
function roofless(k: TownKit, x: number, z: number, w: number, d: number, floors: number, base: number, door: Side, o: HouseOpts, hood: boolean): void {
  const from = k.s.props.length;
  k.house(x, z, w, d, floors, base, 'thatch', door, { chimney: false, ...o });
  for (let i = k.s.props.length - 1; i >= from; i--) if (!hood && k.s.props[i].t === 'doorHood' || k.s.props[i].t === 'roof' && (!hood || Math.abs(k.s.props[i].x - (x + w / 2)) < 0.6 && Math.abs(k.s.props[i].z - (z + d / 2)) < 0.6)) k.s.props.splice(i, 1);
}

// ---------------------------------------------------------------------------------------------------- Conch Key

/** Blue, green, coral and yellow: whatever was left in the tin after the boat was done. */
const BOAT_PAINT = ['#2f7a8a', '#c8553a', '#d8a83a', '#3f7a52', '#a8486a', '#e0d8c0'];

/** A hut of coral rock or old ship's boards under palm thatch that comes down low all round. */
function keyHut(k: TownKit, x: number, z: number, w: number, d: number, base: number, door: Side, o: HouseOpts = {}): void {
  const coral = hash2(x, z, 1801) < 0.55;
  k.house(x, z, w, d, 1, base, hash2(x, z, 1802) < 0.5 ? 'reed' : 'oldthatch', door, {
    wall: coral ? B.CoralRock : hash2(x, z, 1803) < 0.5 ? B.Planks : B.Floorboards, frame: B.OakLog, front: coral ? 'quoined' : 'boarded', role: 'home', chimney: false, signs: false, stone: coral ? B.Sandstone : B.CoralRock,
    doorPaint: pick(BOAT_PAINT, x, z, 1804), look: { shape: hash2(x, z, 1805) < 0.6 ? 'hip' : 'halfhip', pitch: 1.0 }, ...o,
  });
}

/** Boards laid out over the water on legs that go down to the sand. */
function jetty(k: TownKit, x0: number, z0: number, x1: number, z1: number, base: number): void {
  for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
    const g = heightAt(x, z), edge = x === x0 || x === x1 || z === z0 || z === z1, h = hash2(x, z, 1806);
    k.set(x, base - 1, z, h < 0.12 ? B.Timber : h < 0.35 ? B.OakLog : B.Floorboards); k.clearUp(x, z, base, base + 6);
    for (let y = g; y < base - 1; y++) k.set(x, y, z, edge && (x + z) % 4 === 0 ? B.OakLog : y < SEA ? B.Water : B.Air);
  }
}
/** The same legs under a hut, so that the sea goes in under its floor. */
function onLegs(k: TownKit, x: number, z: number, w: number, d: number, base: number): void {
  for (let Z = z; Z < z + d; Z++) for (let X = x; X < x + w; X++) {
    const g = heightAt(X, Z), leg = (X === x || X === x + w - 1) && (Z === z || Z === z + d - 1 || (Z - z) % 3 === 0);
    for (let y = g; y < base - 1; y++) k.set(X, y, Z, leg ? B.OakLog : y < SEA ? B.Water : B.Air);
    k.set(X, base - 1, Z, B.Floorboards);
  }
}

export function buildConchKey(k: TownKit, cx: number, cz: number, base: number): void {
  // The lane: sand and crushed shell, with boards down where the carts go
  const shell = (x: number, z: number) => { const h = hash2(x, z, 1807); k.set(x, base - 1, z, h < 0.1 ? B.MotherOfPearl : h < 0.32 ? B.CoralRock : h < 0.42 ? B.Floorboards : B.Sand); };
  for (let x = cx - 24; x <= cx + 23; x++) { const s = Math.sin(x * 0.21) * 0.9; for (let z = -2; z <= 2; z++) if (Math.abs(z - s) < 2.1 && heightAt(x, cz + z) === base) shell(x, cz + z); }
  for (let z = cz - 14; z <= cz + 26; z++) { const s = Math.sin(z * 0.24) * 0.9; for (let x = -2; x <= 2; x++) if (Math.abs(x - s) < 1.6 && heightAt(cx + x, z) === base) shell(cx + x, z); }

  // The Upturned Boat: coral walls, and a sixty-foot hull on top of them keel to the sky
  { const x = cx - 19, z = cz - 15, w = 12, d = 8;
    roofless(k, x, z, w, d, 1, base, 's', { wall: B.CoralRock, frame: B.OakLog, front: 'quoined', role: 'inn', doorPaint: '#2f7a8a', stone: B.Sandstone }, true);
    prop(k, { t: 'keelRoof', x: x + w / 2 + 1, y: base + 3.95, z: z + d / 2, ry: 0, len: w + 7, span: d + 6.4, rise: 6, hull: '#6a5a48', color: '#2f7a8a', text: 'The Upturned Boat' });
    for (let X = x - 1; X <= x + w; X++) for (let Z = z - 1; Z <= z + d; Z++) k.clearUp(X, Z, base + 5, base + 12); // (no chimney through a hull)
    for (let X = x; X < x + w; X++) for (let Z = z; Z < z + d; Z++) k.set(X, base + 4, Z, B.Floorboards); // the loft's floor: nothing to see up there but ribs
    prop(k, { t: 'bench', x: x + 2.5, y: base, z: z + d + 1.4, ry: 0 }, { t: 'barrel', x: x + 9.6, y: base, z: z + d + 1.2 }, { t: 'stringLights', x: x + w / 2, y: base + 3.9, z: z + d + 1.55, ry: 0, len: w, h: 0.45 });
    }
  // Sal's, by the shelf of books and as near the nests as you can live; the store; and the rest where they were wanted
  keyHut(k, cx + 6, cz + 10, 6, 5, base, 'n', { doorPaint: '#3f7a52' });
  keyHut(k, cx + 5, cz - 11, 8, 6, base, 's', { role: 'shop', signs: true, wall: B.CoralRock, front: 'quoined' });
  keyHut(k, cx - 21, cz + 5, 6, 6, base, 'n');
  keyHut(k, cx - 12, cz + 10, 6, 5, base, 'e', { closed: true });
  keyHut(k, cx + 15, cz + 4, 6, 6, base, 'n', { closed: true });

  // The Legs: a jetty off the end of the lane with two huts standing in the sea beside it
  jetty(k, cx + 20, cz - 34, cx + 22, cz - 3, base);
  jetty(k, cx + 17, cz - 38, cx + 25, cz - 34, base);
  for (const [x, z, door] of [[cx + 25, cz - 17, 'w'], [cx + 12, cz - 30, 'e']] as [number, number, Side][]) {
    keyHut(k, x, z, 6, 6, base, door, { wall: B.Planks, front: 'boarded' }); onLegs(k, x, z, 6, 6, base);
    const e = door === 'w'; jetty(k, e ? cx + 23 : x + 6, z + 2, e ? x - 1 : cx + 19, z + 4, base);
  }
  prop(k, { t: 'boat', x: cx + 27.8, y: SEA - 0.55, z: cz - 32, ry: 0.2 }, { t: 'boat', x: cx + 14.6, y: SEA - 0.55, z: cz - 40, ry: 1.7 },
    { t: 'lobsterPots', x: cx + 24, y: base, z: cz - 36.8, ry: 0.4 }, { t: 'lantern', x: cx + 17.6, y: base, z: cz - 37.4 }, { t: 'lantern', x: cx + 22.5, y: base, z: cz - 12.5 }, { t: 'bollard', x: cx + 21.5, y: base, z: cz - 37.5 }, { t: 'bench', x: cx + 19.6, y: base, z: cz - 34.8, ry: 0 });

  // The spar the turtle-watch climbs: a ship's topmast stepped in the sand, with her crow's nest still on it
  { const x = cx + 5, z = cz - 19; k.set(x, base - 1, z, B.CoralRock);
    for (let y = 0; y < 13; y++) k.set(x, base + y, z, B.OakLog);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (dx || dz) { k.set(x + dx, base + 9, z + dz, B.Floorboards); } }
    prop(k, { t: 'rope', x: x + 0.5, y: base + 12.6, z: z + 0.5, ry: 0.5, len: 7, h: 12.2, r: 0.5 }, { t: 'rope', x: x + 0.5, y: base + 12.6, z: z + 0.5, ry: 2.7, len: 7, h: 12.2, r: 0.5 }, { t: 'wallLantern', x: x + 1.2, y: base + 8.4, z: z + 0.5, ry: Math.PI / 2 }); }

  // The fire by the Post, where they all end up of an evening (Moira's quests send you to it)
  prop(k, { t: 'firepit', x: cx + 6.5, y: base, z: cz + 6.5 }, { t: 'bench', x: cx + 12, y: base, z: cz + 5, ry: -Math.PI / 2 });
  // The beach: boats drawn up, nets drying, the catch split on its racks
  prop(k, { t: 'boat', x: cx + 24.5, y: base, z: cz + 21.5, ry: 0.6 }, { t: 'boat', x: cx + 26.5, y: base, z: cz + 14.5, ry: 1.2 }, { t: 'boat', x: cx - 20.5, y: base, z: cz + 17.5, ry: 2.2 },
    { t: 'netRack', x: cx + 16.5, y: base, z: cz + 14.5, ry: 0.3, len: 4 }, { t: 'netRack', x: cx - 18, y: base, z: cz + 13.5, ry: -0.2, len: 4 },
    { t: 'smokeRack', x: cx + 13.5, y: base, z: cz + 18.5, ry: 0.1, len: 3 }, { t: 'lobsterPots', x: cx + 19.5, y: base, z: cz + 12, ry: 0.8 }, { t: 'lobsterPots', x: cx - 15.5, y: base, z: cz + 12.2, ry: 0.2 },
    { t: 'washLine', x: cx - 24, y: base, z: cz - 3.5, ry: 0.1, len: 4 }, { t: 'fishBox', x: cx + 14, y: base, z: cz - 4.2, ry: 0 }, { t: 'fishBox', x: cx + 14.9, y: base, z: cz - 3.9, ry: 0.3 });
  for (const [dx, dz] of [[-5, 3.4], [13.5, 2.6], [-3, 17.5], [-22.5, -3]] as const) prop(k, { t: 'lantern', x: cx + dx, y: base, z: cz + dz, ry: 0 });
  // The one being mended, behind the inn, and what's come off her
  prop(k, { t: 'boat', x: cx - 4, y: base, z: cz - 21, ry: 0.5 }, { t: 'crate', x: cx - 1.4, y: base, z: cz - 20.4, ry: 0.3 }, { t: 'barrel', x: cx - 6.8, y: base, z: cz - 19.4 }, { t: 'netRack', x: cx - 4.5, y: base, z: cz - 24.5, ry: 0.15, len: 4 });
  // Palms, leaning whichever way the last big wind left them
  for (const [dx, dz, h] of [[-23, -5, 8], [-25, 2, 7], [-14, 4, 9], [-3, 12, 7], [3, -6, 8], [15, -5, 9], [23, 5, 7], [11, 22, 8], [6, 25, 6], [-16, 21, 8], [-22, 23, 6], [0, -17, 7], [-6, -16, 8], [-23, -14, 7], [22, 17, 8], [14, 11, 6]] as const) {
    const x = cx + dx, z = cz + dz, y = Math.round(heightAt(x, z)); if (y > SEA) prop(k, { t: 'palm', x: x + 0.5, y, z: z + 0.5, ry: hash2(x, z, 1808) * 6.28, h });
  }
  // Coral growing where the jetty's legs give it something to hold
  for (let i = 0; i < 46; i++) {
    const x = cx + 10 + Math.floor(hash2(i, 3, 1809) * 22), z = cz - 41 + Math.floor(hash2(i, 5, 1810) * 27), y = Math.round(heightAt(x, z)); if (y >= SEA - 1) continue;
    k.set(x, y, z, i % 3 ? B.CoralRed : B.CoralGold); if (i % 4 === 0 && y + 1 < SEA - 1) k.set(x, y + 1, z, i % 3 ? B.CoralRed : B.CoralGold);
  }
  prop(k, { t: 'sign', x: cx - 24.5, y: base, z: cz + 3.4, ry: Math.PI / 2, text: 'Conch Key' });
}

// ---------------------------------------------------------------------------------------------------- Tenwells

const CLAY = [B.TerraCream, B.TerraOrange, B.Whitestone, B.TerraCream, B.PeachPlaster] as const;
const CARAVAN = ['#a8382c', '#c8a050', '#2f4a7a', '#7a3a6a', '#2f5a3a', '#d8743a'];

/** A clay house with a flat roof: a parapet, and up top whatever its people keep there. */
function clayHouse(k: TownKit, n: number, x: number, z: number, w: number, d: number, base: number, door: Side, o: HouseOpts = {}): void {
  const wall = o.wall ?? pick(CLAY, x, z, 1821), floors = n % 3 === 1 ? 2 : 1, top = base + floors * 4, trim = B.TerraBrown;
  roofless(k, x, z, w, d, floors, base, door, { wall, frame: trim, front: 'quoined', stone: B.Sandstone, doorPaint: pick(CARAVAN, x, z, 1822), ...o }, false);
  for (let Z = z; Z < z + d; Z++) for (let X = x; X < x + w; X++) {
    const ex = X === x || X === x + w - 1, ez = Z === z || Z === z + d - 1;
    k.set(X, top, Z, wall); k.clearUp(X, Z, top + 1, top + 5);
    if (ex || ez) { k.set(X, top + 1, Z, trim); if (ex && ez) k.set(X, top + 2, Z, wall); }
  }
  const mx = x + w / 2, mz = z + d / 2, y = top + 1, kind = Math.floor(hash2(x, z, 1823) * 4);
  if (kind === 0) { // a dome of clay over the big room
    const r = Math.min(w, d) / 2 - 1.1;
    for (let q = 0; q < 3; q++) for (let Z = z + 1; Z < z + d - 1; Z++) for (let X = x + 1; X < x + w - 1; X++) if (Math.hypot(X + 0.5 - mx, Z + 0.5 - mz) < Math.sqrt(Math.max(0, r * r + 0.8 - q * q * 0.9)) + 0.15) k.set(X, y + q, Z, q === 2 ? B.TerraBrown : B.Whitestone);
  } else if (kind === 1) prop(k, { t: 'parasol', x: mx, y, z: mz, ry: 0.4, color: pick(CARAVAN, z, x, 1824) }, { t: 'barrel', x: x + 1.6, y, z: z + 1.6 });
  else if (kind === 2) prop(k, { t: 'washLine', x: x + 1.4, y, z: mz, ry: 0, len: Math.max(2.5, w - 3) });
  else prop(k, { t: 'crate', x: x + 1.7, y, z: z + d - 1.7, ry: 0.3 }, { t: 'planter', x: x + w - 2, y, z: z + 1.7, ry: 0 });
}

/** A wind tower: slots at the top on all four sides, so that whichever way it blows some of it goes down the shaft. */
function windTower(k: TownKit, x: number, z: number, from: number, h: number): void {
  for (let dz = 0; dz < 3; dz++) for (let dx = 0; dx < 3; dx++) for (let y = 0; y < h; y++) {
    const corner = dx !== 1 && dz !== 1, slot = y >= h - 5 && y < h - 1 && !corner;
    if (dx === 1 && dz === 1) { k.set(x + 1, from + y, z + 1, slot || y < h - 1 ? B.TerraBrown : B.TerraCream); continue; }
    k.set(x + dx, from + y, z + dz, slot ? (y % 2 ? B.Timber : B.TerraBrown) : y === h - 6 || y === h - 1 ? B.TerraBrown : B.TerraCream);
  }
}

/** The arcade under the wall: arches, a stair at its end, and a walk along the top where the guard goes round. */
function arcade(k: TownKit, x0: number, x1: number, zWall: number, dir: 1 | -1, base: number): void {
  for (let x = x0; x <= x1; x++) {
    const a = (x - x0) % 5, pier = a === 0;
    for (let i = 0; i <= 3; i++) {
      const z = zWall + dir * i, front = i === 3;
      k.set(x, base - 1, z, (x + z) % 2 ? B.TerraBrown : B.Sandstone); k.clearUp(x, z, base, base + 9);
      if (front) for (let y = 0; y < 4; y++) k.set(x, base + y, z, pier ? (y === 0 ? B.TerraBrown : B.TerraCream) : y === 3 && (a === 1 || a === 4) ? B.TerraCream : B.Air);
      k.set(x, base + 4, z, front ? B.TerraBrown : B.TerraCream);
    }
    if (pier && x < x1) prop(k, { t: 'wallLantern', x: x + 0.5, y: base + 2.3, z: zWall + dir * 3 + (dir > 0 ? 1.05 : -0.05), ry: dir > 0 ? 0 : Math.PI });
  }
  for (let i = 0; i < 5; i++) for (const q of [1, 2]) { const x = x1 + 5 - i, z = zWall + dir * q; for (let y = base - 1; y <= base + i; y++) k.set(x, y, z, y === base + i ? B.Sandstone : B.TerraCream); k.clearUp(x, z, base + i + 1, base + i + 6); }
}

export function buildTenwellsYard(k: TownKit, cx: number, cz: number, base: number, wells: readonly (readonly [number, number])[]): void {
  arcade(k, cx - 24, cx - 9, cz - 28, 1, base);
  arcade(k, cx - 24, cx - 14, cz + 28, -1, base);
  prop(k, { t: 'crate', x: cx - 21.5, y: base, z: cz - 27, ry: 0.2 }, { t: 'barrel', x: cx - 16.6, y: base, z: cz - 27.3 }, { t: 'trough', x: cx - 11.5, y: base, z: cz - 26.8, ry: 0 }, { t: 'trough', x: cx - 20.5, y: base, z: cz + 27, ry: 0 });
  // Shade: cloth slung from wall to wall over the street, each caravan's its own colour
  for (const [i, z] of [-12, 9, 19].entries()) {
    prop(k, { t: 'shadeSail', x: cx + 0.5, y: base + 5.6, z: cz + z + 0.5, ry: (i % 2 ? 1 : -1) * 0.05, len: 9.6, span: 4.2, h: 5.6, color: CARAVAN[i % CARAVAN.length] });
  }
  // The market by the crossing
  for (const [i, [x, z, ry]] of ([[-5.5, -8.5, Math.PI / 2], [-5.5, -16.5, Math.PI / 2], [6.5, -9, -Math.PI / 2], [6.5, -17, -Math.PI / 2]] as const).entries()) prop(k, { t: 'stall', x: cx + x, y: base, z: cz + z, ry, color: CARAVAN[(i + 2) % 6] });
  windTower(k, cx - 28, cz - 21, base, 15);
  // The houses, where the wells and the caravans leave room for them
  const homes: [number, number, number, number, Side, HouseOpts?][] = [
    [-17, 3, 7, 6, 'n', { role: 'inn', signs: true, wall: B.TerraCream }], [8, -22, 6, 6, 'w', { role: 'shop', signs: true }], [-12, -8, 6, 6, 's'], [-28, -15, 6, 6, 's'], [-28, -8, 6, 5, 's', { closed: true }],
    [-28, 3, 6, 5, 'n'], [-21, 11, 6, 5, 'n', { closed: true }], [15, -9, 7, 6, 's'], [23, -10, 6, 7, 's', { closed: true }], [13, 3, 5, 5, 'n', { closed: true }], [10, 24, 7, 5, 'w'], [23, 3, 6, 5, 'n', { closed: true }],
  ];
  for (const [i, [x, z, w, d, door, o]] of homes.entries()) clayHouse(k, i === 0 ? 1 : i, cx + x, cz + z, w, d, base, door, { role: 'home', signs: false, ...o });
  // Lamps down both streets
  for (const [dx, dz] of [[-4.5, -3.5], [4.5, -22], [-4.5, 14.5], [4.5, 24.5], [-21.5, 3.4], [-21.5, -3], [22.5, -3], [4.5, -14]] as const) prop(k, { t: 'lantern', x: cx + dx, y: base, z: cz + dz, ry: 0 });
  // Date palms by the water
  for (const [dx, dz, h] of [[-15, -13, 8], [-9, 8, 9], [-16, -4, 9], [9, -26, 9], [18, 26, 8], [-27, 22, 8]] as const) prop(k, { t: 'palm', x: cx + dx + 0.5, y: base, z: cz + dz + 0.5, ry: hash2(dx, dz, 1826) * 6.28, h });
  // Each well's number, on a post beside it
  const NUM = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'];
  for (const [i, [x, z]] of wells.entries()) prop(k, { t: 'sign', x: cx + x + 1.9, y: base, z: cz + z + 1.9, ry: Math.PI / 4, text: `${NUM[i]} Well` });
}
