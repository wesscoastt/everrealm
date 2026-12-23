import { B } from './blocks';
import { caveKit, type CaveTheme } from './caves';
import { hash2 } from './noise';
import { vault, type Vault } from './vaults';
import type { PropDesc, PropType, Site, SiteActivity } from './sites';

// THE DROWNED ABBEY (gd-abbey: data/serraDungeons.ts): the rooms under the Old House on the Lazaret. When the end of the
// island went into the sea, two hundred and fourteen years ago, the abbey's church and half its cellars went with it, and
// the rock closed over them with the air still in. Salvors out of Ambry Mouth have come for its great bell, Agnes: eleven
// tons of bronze. Something got to her first, and it wears her.
//
// In its own frame x runs east from the foot of the night stair, z south. East along the cloister to the lavatorium, where
// the salvors have their diving bell; south to the ringers' floor; east to the quire; north by the sluice to the nave.

export const ABBEY_HALLS = { x: 3650, z: 7580, f: -19 };
/** The night stair's door, in the north wall of the Old House's nave (world/lazaret.ts ABBEY). */
export const ABBEY_DOOR = { x: 3650.5, y: 15, z: 7604.5 };
/** The nave's four standing piers: what there is to get behind when Agnes rings (local x, z, radius). */
export const NAVE_PIERS: [number, number, number][] = [[79, -42, 2], [103, -42, 2], [79, -28, 2], [103, -28, 2]];

interface Setter { set(x: number, y: number, z: number, id: number): void }

/** The way down, out in the Old House: a pointed arch in the north aisle, and the salvors' winch and air-pump beside it. */
export function buildAbbeyDoor(O: Setter, prop: (p: PropDesc) => void): void {
  const X = Math.floor(ABBEY_DOOR.x), Z = 7603, F = ABBEY_DOOR.y;
  for (let dx = -3; dx <= 3; dx++) for (let y = F - 1; y < F + 7; y++) {
    const k = y - F, open = Math.abs(dx) <= 1 && k >= 0 && k < (dx === 0 ? 5 : 4), arch = Math.abs(dx) <= 2 + (k < 1 ? 1 : 0) && k < 6 - Math.max(0, Math.abs(dx) - 1);
    if (!arch && k >= 0) continue;
    O.set(X + dx, y, Z, open ? B.Air : k < 0 ? B.Flagstone : (k + dx) % 3 === 0 ? B.Whitestone : B.Limestone);
    O.set(X + dx, y, Z - 1, open ? B.Blackstone : B.Limestone);
  }
  // (the nave's floor is a foot under at every tide: the salvors keep their things on boards, either side of the arch)
  for (const dx of [-5, -4, -3, 3, 4, 5]) for (const dz of [1, 2]) O.set(X + dx, F, Z + dz, B.Planks);
  prop({ t: 'lantern', x: X + 3.5, y: F + 1, z: Z + 1.6 });
  prop({ t: 'barrel', x: X - 2.4, y: F + 1, z: Z + 1.5 }); prop({ t: 'crate', x: X - 3.6, y: F + 1, z: Z + 1.8, ry: 0.4 });
  prop({ t: 'sign', x: X + 4.6, y: F + 1, z: Z + 1.8, ry: 0, text: 'VROOM & CO.\nSALVAGE\nKeep out. Bell coming up.' });
}

export function buildAbbeyHalls(O: Setter, s: Site): void {
  const { x: OX, z: OZ, f: F } = ABBEY_HALLS;
  const DRY: CaveTheme = { wall: B.Ashlar, wall2: B.Limestone, band: B.Limestone, floor: B.Flagstone, floor2: B.StoneBrick, spike: B.Limestone, rubble: B.Cobble, light: '#ffc880' };
  const WET: CaveTheme = { wall: B.Limestone, wall2: B.StoneBrick, band: B.Barnacle, floor: B.Flagstone, floor2: B.MossyStone, spike: B.Limestone, rubble: B.Barnacle, light: '#9fe0e8' };
  const CHURCH: CaveTheme = { wall: B.Ashlar, wall2: B.Whitestone, band: B.Limestone, floor: B.Flagstone, floor2: B.Whitestone, spike: B.Barnacle, rubble: B.Barnacle, light: '#8ad0f0' };
  const k = caveKit(O, s.props, OX, OZ, F);
  const at = (x: number, z: number): [number, number, number] => [OX + x + 0.5, k.floorAt(x, z) ?? F, OZ + z + 0.5];
  const mob = (x: number, z: number, type: string): [number, number, number, string] => [...at(x, z), type];
  const P = (t: PropType, x: number, y: number, z: number, extra: Partial<PropDesc> = {}) => s.props.push({ t, x: OX + x + 0.5, y, z: OZ + z + 0.5, ...extra });
  const put = (x: number, y: number, z: number, b: number) => O.set(OX + x, y, OZ + z, b);

  // ---- The halls
  k.chamber(5, 0, 6, 6, 8, DRY, { round: true, name: 'The foot of the night stair' });
  k.tunnel([[10, 0], [42, 0]], 11, 10, DRY, { mine: true, frame: B.Whitestone });
  k.chamber(55, 0, 14, 12, 13, WET, { round: true, name: 'The lavatorium' });
  k.tunnel([[55, 11], [55, 21]], 5, 6, WET, { mine: true, frame: B.Limestone });
  k.chamber(55, 32, 12, 11, 15, DRY, { round: true, name: 'The ringers’ floor' });
  k.tunnel([[66, 32], [78, 32]], 5, 6, WET, { mine: true, frame: B.Limestone });
  k.chamber(91, 32, 14, 12, 14, CHURCH, { round: true, name: 'The quire' });
  k.tunnel([[91, 21], [91, 11]], 5, 6, WET, { mine: true, frame: B.Whitestone });
  k.chamber(91, 3, 11, 9, 9, WET, { round: true, name: 'The sluice' });
  k.tunnel([[91, -5], [91, -18]], 7, 8, CHURCH, { mine: true, frame: B.Whitestone });
  k.chamber(91, -35, 21, 18, 18, CHURCH, { round: true, pillars: NAVE_PIERS, name: 'The nave' });
  k.pool(26, 0, 3); k.pool(55, -3, 4.4); k.pool(84, 32, 2.2); k.pool(98, 32, 2.2); k.pool(91, -35, 3.4);
  for (const [x, z] of [[2, -5], [8, 5], [18, -5], [34, 5], [45, -8], [65, -8], [46, 8], [64, 8], [55, 16], [47, 25], [64, 25], [47, 40], [64, 40], [72, 32], [80, 24], [102, 24], [80, 40], [102, 40], [91, 16], [82, 0], [100, 0], [91, -11], [75, -24], [107, -24], [73, -40], [109, -40]] as const) k.lamp(x, z);
  k.finish({ spikes: 0, rubble: 0.08 });
  // Columns, ribs and the painted band: the monks' fish go all the way round, room to room, toward the altar
  const V = (x: number, z: number, rx: number, rz: number, h: number, n: number, extra: Partial<Vault> = {}) => vault(O, k.isOpen, OX, OZ, F, { x, z, rx, rz, h, n, ...extra });
  V(5, 0, 6, 6, 8, 8, { turn: 0.5, clear: [[11, 0, 5], [-1, 0, 2.5]] });
  V(55, 0, 14, 12, 13, 12, { turn: 0.5, band: [B.Fresco, 3, 4], clear: [[41, 0, 7], [55, 12, 4]] });
  V(55, 32, 12, 11, 15, 8, { turn: 0.5, band: [B.Fresco, 3, 3], clear: [[55, 21, 4], [67, 32, 4]] });
  V(91, 32, 14, 12, 14, 12, { turn: 0.5, band: [B.Fresco, 3, 5], boss: B.Brass, clear: [[77, 32, 4], [91, 20, 4]] });
  V(91, 3, 11, 9, 9, 8, { turn: 0.5, clear: [[91, 12, 4], [91, -6, 5]] });
  V(91, -35, 21, 18, 18, 16, { turn: 0.5, band: [B.Fresco, 3, 5], boss: B.Brass, clear: [[91, -17, 5], [112, -35, 6]] });

  // ---- The cloister: a walk round a garth nobody's cut in two hundred years; its arches down both sides, sea light behind them
  for (let x = 13; x <= 40; x += 4) for (const z of [-7, 7]) {
    const sg = Math.sign(z);
    for (let y = 1; y < 5; y++) for (let dx = 0; dx <= 1; dx++) put(x + dx, F + y, z - sg, y === 4 && (x + dx) % 2 ? B.Limestone : B.Air);
    for (let dx = 0; dx <= 1; dx++) { put(x + dx, F, z - sg, B.Whitestone); for (let y = 1; y < 4; y++) put(x + dx, F + y, z, (x + y) % 5 === 0 ? B.AmberPane : B.Glass); }
    P('glow', x + 0.5, F + 2.4, z - sg * 1.6, { r: 2.4, color: '#7ac8e0', lit: (x / 4 | 0) % 2 === 0 });
  }
  P('bench', 16, F, 3.6, { ry: Math.PI, len: 2.6 }); P('bench', 33, F, -3.6, { ry: 0, len: 2.6 });
  for (const [x, z, r] of [[14, -3.4, 0.2], [15.4, -3.6, 1], [37, 3.5, 0.6]] as const) P('crate', x, F, z, { ry: r });
  P('barrel', 38.4, F, 3.6); P('barrel', 5, F, -4); P('crate', 7, F, -4, { ry: 0.5 });

  // ---- The lavatorium: the monks' long basin, and over it on chains the salvors' diving bell; their air-pump and their beds
  for (let y = 4; y < 12; y++) put(55, F + y, -3, B.Bars);
  for (let dy = 0; dy < 4; dy++) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
    const r = Math.hypot(dx, dz), w = dy === 3 ? 1.5 : 2.3; if (r > w || (dy < 3 && r < 1.5)) continue;
    put(55 + dx, F + 2 + dy, -3 + dz, dy === 1 && (dx === 0 || dz === 0) ? B.Glass : B.PipeIron);
  }
  for (let x = 47; x <= 50; x++) for (let y = 0; y < 2; y++) put(x, F + y, -8, y ? B.PipeIron : B.StoneBrick);
  P('cog', 48.5, F + 2.6, -7.6, { ry: 0, r: 0.8 });
  for (const [x, z] of [[62, 6], [64, 4], [60, 8]]) P('furn', x, F, z, { item: 'bedroll', ry: x });
  P('flame', 61, F + 0.2, 4, { r: 0.6 }); P('smoke', 61, F + 1.2, 4); P('glow', 61, F + 1.4, 4, { r: 5, color: '#ff9a50', lit: true });
  P('falls', 55, F + 11, -10.8, { h: 11, len: 3, ry: 0 });

  // ---- The ringers' floor: four ropes from four bells in the roof, a bench for the ringers, their card on the wall
  for (const [x, z, h] of [[49, 27, 11], [61, 27, 10], [49, 38, 10], [61, 38, 11]]) {
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (let y = 0; y < 2; y++) if (y || Math.abs(dx) + Math.abs(dz) > 0) put(x + dx, F + h + y, z + dz, y && Math.abs(dx) + Math.abs(dz) === 2 ? B.Air : B.Brass);
  }
  P('bench', 55, F, 41, { ry: Math.PI, len: 3 }); P('motes', 55, F + 4, 32, { r: 9, h: 9, color: '#f0e4c0' });

  // ---- The quire: the stalls, in two rows facing, and the light that has been hanging over them
  for (const z of [26, 38]) for (let x = 85; x <= 97; x++) { if (x % 6 === 1) continue; put(x, F, z, B.DarkPlanks); put(x, F + 1, z + (z < 32 ? -1 : 1), B.DarkPlanks); put(x, F, z + (z < 32 ? -1 : 1), B.DarkPlanks); }
  P('glow', 91, F + 7, 32, { r: 12, color: '#8ae0ff', lit: true }); P('motes', 91, F + 3, 32, { r: 11, h: 9, color: '#bff0ff' });

  // ---- The sluice: three wheels on the abbey's old pipes, and the water coming in
  P('falls', 81, F + 7, 2, { h: 7, len: 3, ry: Math.PI / 2 }); P('falls', 101, F + 7, 2, { h: 7, len: 3, ry: Math.PI / 2 });

  // ---- The nave: the broken pavement, the rose window in the east end with the deep green of the sea behind it, the pews in heaps
  for (let dz = -6; dz <= 6; dz++) for (let dy = -6; dy <= 6; dy++) {
    const r = Math.hypot(dz, dy); if (r > 6.3) continue;
    const spoke = dz === 0 || dy === 0 || Math.abs(dz) === Math.abs(dy);
    for (let x = 107; x <= 112; x++) if (x < 112) put(x, F + 9 + dy, -35 + dz, B.Air);
    put(112, F + 9 + dy, -35 + dz, r > 5.4 ? B.Whitestone : r < 1.3 ? B.AmberPane : Math.abs(r - 3.3) < 0.5 ? B.Whitestone : spoke ? B.Limestone : r < 3.3 ? B.Stained : (dz * 3 + dy) % 2 ? B.Crystal : B.Stained);
  }
  P('glow', 109, F + 9, -35, { r: 11, color: '#6ad8d0', lit: true }); P('shaft', 104, F + 15, -35, { h: 15, r: 3, color: '#9fe8e0' });
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.35, x = 91 + Math.cos(a) * 17, z = -35 + Math.sin(a) * 14.5; if ((z > -22 && Math.abs(x - 91) < 6) || NAVE_PIERS.some(([px, pz]) => Math.hypot(x - px, z - pz) < 4.4)) continue; P('bench', x, F, z, { ry: hash2(i, 3, 9201) * 6, len: 2.6 }); }
  P('motes', 91, F + 5, -35, { r: 16, h: 11, color: '#c8f4f0' });

  const act: SiteActivity = {
    kind: 'group',
    arrive: at(3, 0),
    exit: at(1, 0),
    packs: [
      [mob(18, -2, 'ab_salvor'), mob(20, 2, 'ab_salvor'), mob(22, -3, 'ab_diver')],
      [mob(33, -3, 'ab_salvor'), mob(35, 3, 'ab_diver'), mob(36, 0, 'ab_salvor')],
      [mob(55, 16, 'ab_crab'), mob(54, 19, 'ab_crab')],
      [mob(71, 32, 'ab_eel'), mob(74, 31, 'ab_eel'), mob(76, 33, 'ab_lamp')],
      [mob(91, 17, 'ab_crab'), mob(90, 14, 'ab_eel')],
      [mob(90, -11, 'ab_lamp'), mob(92, -14, 'ab_crab'), mob(90, -15, 'ab_crab')],
    ],
    bosses: [
      { at: at(58, 2), type: 'ab_vroom', crew: [mob(51, 4, 'ab_salvor'), mob(62, -5, 'ab_diver')] },
      { at: at(92, 32), type: 'ab_vigil' },
      { at: at(91, -42), type: 'ab_agnes' },
    ],
    chest: at(91, -49),
    covered: k.covered(),
  };
  s.act = act; s.zones ??= k.zones;
  s.props.push({ t: 'furn', item: 'chest', x: act.chest![0], y: act.chest![1], z: act.chest![2], ry: 0 });
}
