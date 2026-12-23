import { B } from './blocks';
import { caveKit, type CaveTheme } from './caves';
import { hash2 } from './noise';
import { vault } from './vaults';
import type { PropDesc, PropType, Site, SiteActivity } from './sites';

// THE PITCH'S BOTTOM (gd-pitch: data/serraDungeons.ts): under the tar, where the first Landing went. It stood on the crust
// for thirty-one years, and in one winter, ninety years ago, it went down through it, street and all, a hand's breadth a
// day. Its Reeve called a meeting and the town voted to stay. Tar keeps things. Since the Corvo's pipe has been pouring the
// Old Mother's heat in at the bottom, the tar's been warm and the town's been up and about.
//
// In its own frame x runs east from the foot of the divers' bell, z south. East along Front Street; south to Tallow Lane;
// east under the drip to the South Outfall; north to the Meeting Hall.

export const PITCH_HALLS = { x: 1920, z: 9372, f: -12 };

interface Setter { set(x: number, y: number, z: number, id: number): void }

export function buildPitchHalls(O: Setter, s: Site): void {
  const { x: OX, z: OZ, f: F } = PITCH_HALLS;
  const TAR: CaveTheme = { wall: B.Tar, wall2: B.Tar, band: B.TarWet, floor: B.Tar, floor2: B.DarkPlanks, spike: B.TarWet, rubble: B.Tar, light: '#ffb45a' };
  const HOT: CaveTheme = { wall: B.Tar, wall2: B.Basalt, band: B.Emberstone, floor: B.Basalt, floor2: B.Tar, spike: B.TarWet, rubble: B.Basalt, light: '#ff8a40' };
  const HALL: CaveTheme = { wall: B.DarkPlanks, wall2: B.DarkPlanks, band: B.Timber, floor: B.Floorboards, floor2: B.DarkPlanks, spike: B.TarWet, rubble: B.Tar, light: '#ffd08a' };
  const k = caveKit(O, s.props, OX, OZ, F);
  const at = (x: number, z: number): [number, number, number] => [OX + x + 0.5, k.floorAt(x, z) ?? F, OZ + z + 0.5];
  const mob = (x: number, z: number, type: string): [number, number, number, string] => [...at(x, z), type];
  const P = (t: PropType, x: number, y: number, z: number, extra: Partial<PropDesc> = {}) => s.props.push({ t, x: OX + x + 0.5, y, z: OZ + z + 0.5, ...extra });
  const put = (x: number, y: number, z: number, b: number) => O.set(OX + x, y, OZ + z, b);

  // ---- The halls
  k.chamber(5, 0, 6, 6, 8, TAR, { name: 'The foot of the bell' });
  k.tunnel([[10, 0], [24, 0]], 7, 7, TAR);
  k.chamber(46, 0, 25, 13, 14, TAR, { round: true, name: 'Front Street' });
  k.tunnel([[46, 11], [46, 22]], 6, 6, TAR);
  k.chamber(46, 33, 13, 11, 11, TAR, { round: true, name: 'Tallow Lane' });
  k.tunnel([[57, 33], [82, 33]], 7, 8, HOT, { mine: true, frame: B.PipeIron });
  k.chamber(95, 33, 16, 14, 15, HOT, { name: 'The South Outfall' });
  k.tunnel([[95, 20], [95, 6]], 6, 7, TAR, { mine: true, frame: B.Timber });
  k.chamber(95, -12, 21, 17, 17, HALL, { round: true, name: 'The Meeting Hall' });
  for (const [x, z] of [[2, -5], [8, 5], [17, 4], [24, -5], [46, 17], [36, 27], [56, 27], [36, 40], [56, 40], [64, 37], [76, 29], [84, 25], [106, 25], [84, 42], [106, 42], [95, 13]] as const) k.lamp(x, z);
  k.finish({ spikes: 0.05, rubble: 0.05 });

  // ---- The divers' bell at the bottom of its chain, tipped a little where it's settled
  for (let dy = 0; dy < 4; dy++) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) { const r = Math.hypot(dx, dz); if (r > (dy === 3 ? 1.5 : 2.3) || (dy < 3 && r < 1.5) || (dy < 3 && dx > 0 && Math.abs(dz) < 1)) continue; put(3 + dx, F + dy, -3 + dz, dy === 1 && dx === 0 ? B.Glass : B.PipeIron); }
  P('crate', 7, F, -4, { ry: 0.3 }); P('barrel', 8.4, F, -3.6);

  // ---- Front Street: the first Landing's houses in their two rows, doors shut, washing out, every board black; a lamp in each window
  const house = (x0: number, w: number, side: -1 | 1, h: number, wall: number, door: number, lit: string) => {
    const z0 = side * 8;
    for (let x = x0; x < x0 + w; x++) for (let d = 0; d < 5; d++) for (let y = 0; y <= h; y++) {
      const z = z0 + side * d, front = d === 0, u = x - x0, corner = u === 0 || u === w - 1;
      if (!front && !k.isOpen(OX + x, F + y, OZ + z)) continue;
      const doorway = front && u === door && y < 3, win = front && (u === (door + 2) % w || u === (door + w - 2) % w) && !corner && (y === 1 || y === 2 || (h > 5 && y === 5));
      put(x, F + y, z, doorway ? B.Timber : win ? B.AmberPane : corner || y === h ? B.Timber : y === 3 ? B.DarkPlanks : wall);
    }
    // a roof with the tar still lying on it, running down off the eaves
    for (let x = x0 - 1; x <= x0 + w; x++) for (let d = -1; d < 4; d++) { const z = z0 + side * d; if (k.isOpen(OX + x, F + h + 1 + Math.max(0, d >> 1), OZ + z)) put(x, F + h + 1 + Math.max(0, d >> 1), z, B.Tar); if (d === -1 && hash2(x, side, 9301) > 0.6) put(x, F + h, z, B.TarWet); }
    P('glow', x0 + ((door + 2) % w), F + 1.8, z0 - side * 1.2, { r: 4.5, color: lit, lit: true });
  };
  house(27, 6, -1, 4, B.DarkPlanks, 2, '#ffb45a'); house(35, 7, -1, 6, B.Planks, 3, '#ffc878'); house(44, 6, -1, 5, B.DarkPlanks, 1, '#ffb45a'); house(52, 7, -1, 6, B.Plaster, 4, '#ffc878'); house(61, 5, -1, 4, B.DarkPlanks, 2, '#ffb45a');
  house(28, 7, 1, 5, B.Planks, 4, '#ffc878'); house(36, 6, 1, 6, B.DarkPlanks, 2, '#ffb45a'); house(50, 6, 1, 6, B.DarkPlanks, 3, '#ffc878'); house(58, 7, 1, 5, B.Plaster, 2, '#ffb45a');
  for (const x of [30, 41, 55, 64]) { for (let y = 0; y < 4; y++) put(x, F + y, x % 2 ? -6 : 6, B.PipeIron); P('lantern', x, F + 4, x % 2 ? -6 : 6, {}); }
  P('washLine', 39, F, -5.4, { ry: 0, len: 5 }); P('cart', 57, F, 5, { ry: 0.3 }); P('bench', 34, F, 5.8, { ry: Math.PI, len: 2.2 }); P('barrel', 49, F, -6.4); P('crate', 50.4, F, -6.4, { ry: 0.6 });
  P('sign', 43, F, 6.4, { ry: Math.PI, text: 'FRONT STREET\nNo sinking' }); P('well', 46, F, 0);

  // ---- Tallow Lane: the chandler's vats, and the lane's own pump
  for (const [x, z] of [[38, 30], [38, 36], [54, 30], [54, 36]]) { for (let dx = 0; dx < 2; dx++) for (let dz = 0; dz < 2; dz++) { put(x + dx, F, z + dz, B.PipeIron); put(x + dx, F + 1, z + dz, dx === dz ? B.TarWet : B.PipeIron); } }
  P('washLine', 46, F, 41, { ry: 0, len: 5 }); P('barrel', 42, F, 41); P('crate', 50, F, 41.4, { ry: 0.2 });

  // ---- The South Outfall: forty years of the bank's pipe coming in through the wall, as wide as a barn door, and what it's been pouring
  for (let y = 0; y < 10; y++) for (let z = -6; z <= 6; z++) { const r = Math.hypot(z, y - 5); if (r > 5.6) continue; for (let x = 106; x <= 112; x++) { if (r > 4.2) put(x, F + y, 33 + z, B.PipeIron); else if (x < 111) put(x, F + y, 33 + z, y < 2 ? B.TarWet : B.Air); else put(x, F + y, 33 + z, B.Emberstone); } }
  P('glow', 107, F + 5, 33, { r: 13, color: '#ff8a40', lit: true }); P('smoke', 108, F + 4, 33); P('motes', 95, F + 4, 33, { r: 11, h: 9, color: '#ffb070' });
  for (const [x, z] of [[88, 27], [100, 41], [90, 40]] as const) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [-1, 0]]) put(x + a, F - 1, z + b, B.Emberstone);

  vault(O, k.isOpen, OX, OZ, F, { x: 95, z: -12, rx: 21, rz: 17, h: 17, n: 14, turn: 0.5, col: B.Timber, rib: B.Timber, cap: B.Timber, boss: B.Timber, band: [B.AmberPane, 3, 4], clear: [[95, 5, 5]] });
  // ---- The Meeting Hall: benches facing the platform, the Reeve's table and his bell, the hands still up along the walls
  for (let x = 87; x <= 103; x++) for (let z = -26; z <= -22; z++) if (k.isOpen(OX + x, F, OZ + z)) put(x, F, z, z === -22 ? B.Timber : B.Floorboards);
  for (const z of [-3, -7]) for (const x of [84, 106]) P('bench', x, F, z, { ry: 0, len: 3.4 });
  for (const z of [-11, -15]) for (const x of [80, 110]) P('bench', x, F, z, { ry: x < 95 ? 0.6 : -0.6, len: 3 });
  P('desk', 95, F + 1, -25, { ry: 0 }); P('furn', 95, F + 2.05, -25, { item: 'letters', ry: 0 });
  for (const x of [82, 108]) for (const z of [-20, -4]) { for (let y = 0; y < 13; y++) if (k.isOpen(OX + x, F + y, OZ + z)) put(x, F + y, z, B.Timber); P('lantern', x + (x < 95 ? 1 : -1), F, z, {}); }
  P('glow', 95, F + 9, -12, { r: 15, color: '#ffd08a', lit: true });
  P('sign', 90, F + 1, -25, { ry: 0, text: 'MOTION\nThat the town stays\nCARRIED' });

  const act: SiteActivity = {
    kind: 'group', arrive: at(6, 1), exit: at(4, 2),
    packs: [
      [mob(17, 0, 'pb_neighbour'), mob(19, -1, 'pb_hound'), mob(19, 1, 'pb_hound')],
      [mob(31, -3, 'pb_neighbour'), mob(33, 3, 'pb_neighbour'), mob(36, 0, 'pb_lamper')],
      [mob(46, 16, 'pb_hound'), mob(45, 19, 'pb_neighbour')],
      [mob(88, 28, 'pb_lamper'), mob(88, 38, 'pb_neighbour')],
      [mob(95, 13, 'pb_neighbour'), mob(94, 9, 'pb_lamper'), mob(96, 10, 'pb_hound')],
    ],
    bosses: [
      { at: at(58, 0), type: 'pb_tusker' },
      { at: at(100, 33), type: 'pb_outfall' },
      { at: at(95, -15), type: 'pb_reeve' },
    ],
    chest: at(99, -20), covered: k.covered(),
  };
  s.act = act; s.zones ??= k.zones;
  s.props.push({ t: 'furn', item: 'chest', x: act.chest![0], y: act.chest![1], z: act.chest![2], ry: 0 });
}
