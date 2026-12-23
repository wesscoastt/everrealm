import { B } from './blocks';
import { caveKit, type CaveTheme } from './caves';
import { hash2 } from './noise';
import type { PropDesc, PropType, Site, SiteActivity } from './sites';

// THE SALLOW KING'S ROOT (gd-root: data/serraDungeons.ts): under the Long Table's tree in Perch. The Sallows came to Serra a
// thousand years ago in a ship called the Wide Water, three hundred and six of them, and ninety lived. The story they tell
// strangers is that the ship came down hard. It didn't. Her master wouldn't let anyone off her. When it was over they put
// him in the ground in his chair, with a seed in his hand, as they do for everybody, and it grew. They eat over him.
//
// In its own frame x runs east from the foot of the root stair, z south. East to the bunks, and the boatswain at his
// capstan; north to the stores; and round by the tiller flat to the master's cabin, which is mostly willow now.

export const ROOT_HALLS = { x: -806, z: 6852, f: -17 };
/** The way down, between two roots of the Long Table's tree. */
export const ROOT_DOOR = { x: -727.5, y: 27, z: 6853.5 };
/** The four great roots in the master's cabin: what there is to get behind (local x, z, radius). */
export const CABIN_ROOTS: [number, number, number][] = [[87, 5, 2.2], [109, 5, 2.2], [87, 21, 2.2], [109, 21, 2.2]];

interface Setter { set(x: number, y: number, z: number, id: number): void }

export function buildRootDoor(O: Setter, s: Site, base: number): void {
  const X = Math.floor(ROOT_DOOR.x), Z = Math.floor(ROOT_DOOR.z) - 2;
  for (const sd of [-1, 1]) for (let i = 0; i < 9; i++) { const t = i / 8, x = X + Math.round(sd * (2 + t * 1.6)), y = Math.round((1 - t) * 4.4), z = Z - 1 + i; for (let q = -1; q <= y; q++) { O.set(x, base + q, z, B.WillowBark); if (i < 6) O.set(x + sd, base + q - (q === y ? 1 : 0), z, B.WillowBark); } }
  for (let dx = -3; dx <= 3; dx++) for (let y = 0; y < 6; y++) { if (Math.abs(dx) < 2 && y < 4) { O.set(X + dx, base + y, Z - 2, B.Blackstone); O.set(X + dx, base + y, Z - 1, B.Air); } else if (Math.hypot(dx, y - 2) < 4.2) { O.set(X + dx, base + y, Z - 1, y === 4 && Math.abs(dx) < 2 ? B.CarvedBark : B.WillowBark); O.set(X + dx, base + y, Z - 2, B.WillowBark); } }
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz < 4; dz++) O.set(X + dx, base - 1, Z + dz, B.WornBough);
  s.props.push({ t: 'glow', x: X + 0.5, y: base + 2.4, z: Z - 0.4, r: 4, color: '#d8c86a', lit: true }, { t: 'sign', x: X + 4.6, y: base, z: Z + 5.6, ry: 0.2, text: 'WE DON’T HAVE A KING\nMind the step' });
}

export function buildRootHalls(O: Setter, s: Site): void {
  const { x: OX, z: OZ, f: F } = ROOT_HALLS;
  const ROOT: CaveTheme = { wall: B.WillowBark, wall2: B.Loam, band: B.MossyStone, floor: B.Loam, floor2: B.MossyCobble, spike: B.WillowBark, rubble: B.WillowBark, light: '#c8e08a' };
  const HULL: CaveTheme = { wall: B.ShipShell, wall2: B.ShipShell, band: B.ShipRib, floor: B.WornBough, floor2: B.ShipRib, spike: B.WillowBark, rubble: B.WillowBark, light: '#d8f0e4' };
  const KING: CaveTheme = { wall: B.WillowBark, wall2: B.WillowBark, band: B.KingRoot, floor: B.WornBough, floor2: B.ShipRib, spike: B.KingRoot, rubble: B.WillowBark, light: '#ffe08a' };
  const k = caveKit(O, s.props, OX, OZ, F);
  const at = (x: number, z: number): [number, number, number] => [OX + x + 0.5, k.floorAt(x, z) ?? F, OZ + z + 0.5];
  const mob = (x: number, z: number, type: string): [number, number, number, string] => [...at(x, z), type];
  const P = (t: PropType, x: number, y: number, z: number, extra: Partial<PropDesc> = {}) => s.props.push({ t, x: OX + x + 0.5, y, z: OZ + z + 0.5, ...extra });
  const put = (x: number, y: number, z: number, b: number) => O.set(OX + x, y, OZ + z, b);
  const inAir = (x: number, y: number, z: number, b: number) => { if (k.isOpen(OX + x, F + y, OZ + z)) put(x, F + y, z, b); };

  // ---- The halls
  k.chamber(5, 0, 6, 6, 8, ROOT, { name: 'Under the table' });
  k.tunnel([[10, 0], [21, 0]], 6, 6, ROOT);
  k.chamber(35, 0, 15, 11, 11, HULL, { round: true, name: 'The bunks' });
  k.tunnel([[49, 0], [57, 0]], 5, 6, HULL, { mine: true, frame: B.ShipRib });
  k.chamber(71, 0, 15, 13, 14, HULL, { round: true, name: 'The capstan' });
  k.tunnel([[71, -12], [71, -22]], 5, 6, HULL, { mine: true, frame: B.ShipRib });
  k.chamber(71, -34, 14, 12, 12, HULL, { round: true, name: 'The stores' });
  k.tunnel([[84, -34], [92, -34]], 5, 6, ROOT);
  k.chamber(98, -28, 10, 10, 9, HULL, { round: true, name: 'The tiller flat' });
  k.tunnel([[98, -19], [98, -6]], 6, 7, KING, { mine: true, frame: B.KingRoot });
  k.chamber(98, 13, 21, 18, 19, KING, { round: true, pillars: CABIN_ROOTS, name: 'The master’s cabin' });
  for (const [x, z] of [[2, -5], [8, 5], [16, 3], [24, -7], [46, -7], [24, 7], [46, 7], [53, 0], [61, -9], [81, -9], [61, 9], [81, 9], [71, -17], [62, -26], [81, -42], [62, -42], [90, -28], [106, -28], [98, -12], [82, 0], [114, 0], [80, 22], [116, 22]] as const) k.lamp(x, z);
  k.finish({ spikes: 0.04, rubble: 0.05 });

  // ---- The hull's ribs, room by room: they stand out of the wall and meet over your head, as they do in the Long Quiet
  const ribs = (cx: number, cz: number, rx: number, rz: number, h: number, n: number, b: number, skip: [number, number, number][] = []) => {
    for (let i = 0; i < n; i++) { const x = Math.round(cx - rx + ((i + 0.5) / n) * rx * 2), w = rz * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)); if (w < 4) continue; for (const sd of [-1, 1]) for (let q = 0; q <= 40; q++) { const a = (q / 40) * Math.PI * 0.5, z = Math.round(cz + sd * Math.cos(a) * (w - 0.4)), y = Math.round(Math.sin(a) * h * 0.92); if (skip.some(([a2, b2, r]) => Math.hypot(x - a2, z - b2) < r)) continue; for (let e = 0; e < 2; e++) inAir(x, y + e, z, b); } }
  };
  ribs(35, 0, 15, 11, 10, 5, B.ShipRib); ribs(71, 0, 15, 13, 13, 5, B.ShipRib, [[71, -13, 4]]); ribs(71, -34, 14, 12, 11, 5, B.ShipRib, [[71, -22, 4]]); ribs(98, 13, 21, 18, 18, 7, B.WillowBark, [[98, -5, 5]]);

  // ---- The bunks: three high down both sides, for three hundred and six; the blankets have gone somewhere
  for (const z of [-8, 8]) for (let x = 26; x <= 44; x++) { if (x % 5 === 0) { for (let y = 0; y < 6; y++) inAir(x, y, z, B.ShipRib); continue; } for (const y of [0, 2, 4]) { inAir(x, y, z, B.WornBough); inAir(x, y, z + Math.sign(z), B.WornBough); } if (x % 5 === 2) inAir(x, 1, z, B.Wool); }
  P('motes', 35, F + 3, 0, { r: 12, h: 7, color: '#e8f4d8' });

  // ---- The capstan, in the middle of the floor, its bars still in
  for (let y = 0; y < 3; y++) for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (Math.abs(dx) + Math.abs(dz) < 2 || y === 2) put(66 + dx, F + y, dz, y === 1 ? B.ShipRib : B.Brass);
  for (const [dx, dz] of [[2, 0], [3, 0], [-2, 0], [-3, 0], [0, 2], [0, 3], [0, -2], [0, -3]]) put(66 + dx, F + 2, dz, B.WornBough);

  // ---- The stores: casks to the roof, every one still sealed, and a slate with the count on it
  for (const [x, z] of [[62, -30], [63, -31], [62, -38], [63, -40], [65, -42], [79, -41], [80, -39], [81, -31]] as const) for (let y = 0; y < 3; y++) for (let e = 0; e < 2; e++) inAir(x + e, y, z, y % 2 ? B.DarkPlanks : B.OakLog);
  P('glow', 71, F + 6, -34, { r: 11, color: '#e8e0b0', lit: true }); P('motes', 71, F + 4, -34, { r: 10, h: 7, color: '#fff4d0' });
  P('sign', 77, F, -28, { ry: -0.6, text: 'WATER: 611 casks\nISSUED TODAY: none\nby order of the master' });

  // ---- The master's cabin: his chair at the far end with the first willow grown up through it; gold in the grain; roots across the floor
  for (let y = 0; y < 17; y++) { const r = 3.2 - y * 0.07 + (y < 3 ? (3 - y) * 0.5 : 0); for (let dx = -5; dx <= 5; dx++) for (let dz = -4; dz <= 4; dz++) if (Math.hypot(dx, dz) <= r) put(98 + dx, F + y, 28 + dz, hash2(dx + y, dz * 3 + y, 9501) > 0.7 ? B.KingRoot : B.WillowBark); }
  for (let i = 0; i < 11; i++) { let a = Math.PI + (i / 10) * Math.PI, x = 98 + Math.cos(a) * 4, z = 27 + Math.sin(a) * 3.4; for (let q = 0; q < 13; q++) { x += Math.cos(a) * 1; z += Math.sin(a) * 1; a += (hash2(i, q, 9502) - 0.5) * 0.7; if (k.isOpen(OX + Math.round(x), F, OZ + Math.round(z))) put(Math.round(x), F - 1, Math.round(z), q % 4 ? B.WillowBark : B.KingRoot); } }
  P('glow', 98, F + 5, 23, { r: 14, color: '#ffe08a', lit: true }); P('glow', 98, F + 12, 12, { r: 16, color: '#d8f0c8', lit: true }); P('motes', 98, F + 5, 13, { r: 17, h: 11, color: '#fff0b0' });

  const act: SiteActivity = {
    kind: 'group', arrive: at(3, 0), exit: at(1, 0),
    packs: [
      [mob(16, 0, 'rk_beetle'), mob(18, -1, 'rk_beetle'), mob(18, 1, 'rk_taproot')],
      [mob(53, 0, 'rk_hand'), mob(55, 1, 'rk_moth')],
      [mob(71, -16, 'rk_hand'), mob(70, -19, 'rk_taproot'), mob(72, -19, 'rk_taproot')],
      [mob(98, -14, 'rk_hand'), mob(97, -11, 'rk_hand'), mob(99, -9, 'rk_moth')],
    ],
    bosses: [
      { at: at(74, 0), type: 'rk_boatswain', crew: [mob(68, -6, 'rk_hand'), mob(68, 6, 'rk_hand')] },
      { at: at(72, -35), type: 'rk_purser', crew: [mob(66, -36, 'rk_moth'), mob(77, -32, 'rk_moth')] },
      { at: at(98, 17), type: 'rk_king' },
    ],
    chest: at(104, 26), covered: k.covered(),
  };
  s.act = act; s.zones ??= k.zones;
  s.props.push({ t: 'furn', item: 'chest', x: act.chest![0], y: act.chest![1], z: act.chest![2], ry: Math.PI });
}
