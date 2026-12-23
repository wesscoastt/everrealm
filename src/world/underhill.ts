import { UNDERHILL } from './ambry';
import { B } from './blocks';
import { caveKit, type CaveTheme } from './caves';
import { hash2 } from './noise';
import type { PropDesc, PropType, Site, SiteActivity } from './sites';

// UNDER THE HILL (the raid gd-underhill: data/underhill.ts): the halls beneath the green seam, below the world's old foot.
// In at the iron door at the end of the drift (world/greenSeam.ts), down to the last valve, and then east under the city:
// the Corvo's deep engine, the brood's clutch and den, the three drifts, the hall where the ship's glass went into the
// seam, and under the crypt itself the Bed, where the Old Mother slept. In the raid's own frame x runs east from the last
// valve, z south; the Bed is at (150, 0), straight below Saint Ilse.
//
// The rock changes as you go: the fitters' iron and lamps first, then rock with her print in it and nobody's marks, then
// roots, then green in the walls enough to read by.

/** The pillars of rock left standing in the Bed: what there is to get behind (local x, z, radius). */
export const BED_PILLARS: [number, number, number][] = [[133, -13, 2.4], [167, -13, 2.4], [133, 13, 2.4], [167, 13, 2.4]];
/** Where the three things to take stand, after each of the first three fights (local). */
export const BOON_SPOTS: [number, number][][] = [
  [[70, -3], [72, -4], [74, -3]],
  [[102, 55], [104, 54], [106, 55]],
  [[159, 47], [161, 47], [163, 48]],
];
/** The four old collars round the Bed (local): the last fight's trial. */
export const COLLARS: [number, number][] = [[128, 0], [172, 0], [150, -20], [150, 19]];

/** The Corvo's winches at the corners of the Graft's hall (local): its trial. */
export const WINCHES: [number, number][] = [[146, 51], [146, 65], [164, 51], [164, 65]];

export function buildUnderhill(O: { set(x: number, y: number, z: number, id: number): void }, s: Site): void {
  const OX = UNDERHILL.x, OZ = UNDERHILL.z, F = UNDERHILL.f;
  const VALVE: CaveTheme = { wall: B.PipeIron, wall2: B.Stone, band: B.PipeIron, floor: B.Stone, floor2: B.MossyCobble, spike: B.Stone, rubble: B.Cobble, light: '#ffb878' };
  const WORKS: CaveTheme = { wall: B.StoneBrick, wall2: B.Stone, band: B.PipeIron, floor: B.StoneBrick, floor2: B.Granite, spike: B.Stone, rubble: B.Cobble, light: '#ffb060' };
  const PRINT: CaveTheme = { wall: B.ScalePrint, wall2: B.ScalePrint, band: B.Stone, floor: B.Stone, floor2: B.Gravel, spike: B.ScalePrint, rubble: B.Stone, light: '#ff9a5a' };
  const DRIFTS: CaveTheme = { wall: B.ScalePrint, wall2: B.MossyStone, band: B.GreenSeam, floor: B.Stone, floor2: B.MossyCobble, spike: B.OakLog, rubble: B.MossyCobble, light: '#a8e08a' };
  const ROOT: CaveTheme = { wall: B.MossyStone, wall2: B.OakLog, band: B.GreenSeam, floor: B.MossyCobble, floor2: B.MossyStone, spike: B.OakLog, rubble: B.MossyCobble, light: '#8af0a0' };
  const BED: CaveTheme = { wall: B.ScalePrint, wall2: B.ScalePrint, band: B.GreenSeam, floor: B.ScalePrint, floor2: B.MossyStone, spike: B.ScalePrint, rubble: B.Stone, light: '#8af0a0' };
  const k = caveKit(O, s.props, OX, OZ, F);
  const at = (x: number, z: number): [number, number, number] => [OX + x + 0.5, k.floorAt(x, z) ?? F, OZ + z + 0.5];
  const mob = (x: number, z: number, type: string): [number, number, number, string] => [...at(x, z), type];
  const P = (t: PropType, x: number, y: number, z: number, extra: Partial<PropDesc> = {}) => s.props.push({ t, x: OX + x + 0.5, y, z: OZ + z + 0.5, ...extra });
  const put = (x: number, y: number, z: number, b: number) => O.set(OX + x, y, OZ + z, b);

  // ---- The halls
  k.chamber(6, 0, 7, 7, 8, VALVE, { round: true, name: 'The last valve' });
  k.tunnel([[12, 0], [28, 0]], 5, 6, WORKS, { mine: true, frame: B.PipeIron });
  k.chamber(43, 0, 17, 14, 14, WORKS, { round: true, name: 'The deep engine' });
  k.tunnel([[58, 0], [67, 0]], 5, 6, WORKS, { mine: true, frame: B.PipeIron });
  k.chamber(72, 0, 7, 7, 8, PRINT, { name: 'The dry place' });
  k.tunnel([[72, 6], [72, 18]], 7, 7, PRINT);
  k.chamber(72, 27, 12, 11, 11, PRINT, { name: 'The clutch' });
  k.tunnel([[72, 37], [72, 46]], 5, 6, PRINT, { mine: true, frame: B.ScalePrint });
  k.chamber(72, 59, 19, 15, 16, PRINT, { name: 'Halfwing’s den' });
  k.tunnel([[89, 59], [99, 59]], 5, 6, PRINT);
  k.chamber(104, 58, 7, 7, 8, DRIFTS, { name: 'The green lamp' });
  k.tunnel([[110, 58], [116, 58]], 5, 6, DRIFTS);
  k.chamber(122, 58, 9, 8, 8, DRIFTS, { name: 'The three drifts' });
  k.tunnel([[122, 51], [122, 43]], 5, 5, DRIFTS, { mine: true, frame: B.OakLog });
  k.chamber(122, 39, 5, 4, 6, DRIFTS);
  k.tunnel([[122, 65], [122, 77]], 5, 5, DRIFTS, { mine: true, frame: B.OakLog });
  k.chamber(122, 81, 5, 4, 6, DRIFTS);
  k.tunnel([[130, 58], [139, 58]], 5, 6, DRIFTS, { mine: true, frame: B.OakLog });
  k.chamber(155, 58, 18, 14, 16, ROOT, { name: 'The Graft' });
  k.tunnel([[154, 45], [154, 26]], 5, 6, ROOT, { mine: true, frame: B.OakLog });
  k.chamber(150, 0, 31, 27, 23, BED, { round: true, pillars: BED_PILLARS, name: 'The Bed' });

  for (const [x, z] of [[4, -5], [4, 5], [16, 0], [24, 0], [32, -9], [32, 9], [43, -12], [43, 12], [54, -9], [54, 9], [63, 0], [69, -5], [75, 5], [72, 13], [64, 21], [80, 33], [72, 42],
    [58, 52], [86, 66], [94, 59], [100, 62], [116, 63], [128, 53], [122, 47], [122, 71], [120, 82], [135, 58], [142, 50], [142, 66], [166, 50], [166, 66], [154, 33]]) k.lamp(x, z);
  k.finish({ spikes: 0.04, rubble: 0.06 });

  // ---- The last valve: the wheel, hard over, and the pipe that comes down to it
  for (let y = F; y < F + 7; y++) for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (Math.abs(dx) + Math.abs(dz) < 2) put(8 + dx, y, -5 + dz, B.PipeIron);
  P('cog', 8, F + 1.6, -3.4, { ry: 0, r: 0.9 });
  P('lantern', 6, F, -4, {});
  // ---- The deep engine: two boilers against the north wall, their fires showing, the pipes going up; benches and tools
  for (const x of [38, 48]) {
    for (let y = 0; y < 5; y++) for (let dx = -2; dx <= 2; dx++) for (let dz = -1; dz <= 1; dz++) if (y < 4 || Math.abs(dx) < 2) put(x + dx, F + y, -11 + dz, B.PipeIron);
    for (let y = 5; y < 13; y++) put(x, F + y, -11, B.PipeIron);
    P('flame', x, F + 0.6, -9.3, { r: 0.7 });
    P('glow', x, F + 1.6, -8.5, { r: 4, color: '#ff8a40', lit: true });
    P('smoke', x + 1.5, F + 5, -10.5, {});
  }
  P('desk', 43, F, 11, { ry: Math.PI }); P('furn', 43, F, 9.7, { item: 'chair', ry: 0 }); P('furn', 46, F, 11, { item: 'letters', ry: 0 });
  for (const [x, z] of [[34, 10], [35, 11], [52, 10]]) P('barrel', x, F, z);
  for (const [x, z] of [[51, 11], [33, -9]]) P('crate', x, F, z, { ry: x * 0.3 });
  P('bench', 28, F, 5, { ry: Math.PI / 2, len: 2.4 });
  // ---- The clutch and the den: eggs in nests of warm gravel, along the walls and behind her
  const egg = (x: number, z: number, big: boolean) => { put(x, F, z, big ? B.LitShell : B.ShipShell); };
  for (const [x, z] of [[64, 25], [65, 30], [79, 22], [80, 28]]) { egg(x, z, false); for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (hash2(x + a, z + b, 8101) < 0.6) put(x + a, F - 1, z + b, B.Gravel); }
  for (const [x, z] of [[61, 66], [63, 68], [66, 70], [69, 69], [64, 71]]) { put(x, F - 1, z, B.Gravel); egg(x, z, (x + z) % 3 === 0); }
  P('glow', 65, F + 2, 68, { r: 6, color: '#ff9a5a', lit: true });
  // ---- The hall of the Graft: roots down the walls, the wound in the seam where the glass went in, at the east end
  for (let i = 0; i < 16; i++) {
    const a = i * 0.62 + 0.2, x = Math.round(155 + Math.cos(a) * 14.5), z = Math.round(58 + Math.sin(a) * 11), n = 3 + (i * 7) % 6;
    if (Math.abs(x - 154) < 4 && z < 50) continue; // (clear of the way north)
    if (x < 143 && Math.abs(z - 58) < 4) continue; // (and of the way in)
    if (WINCHES.some(([a2, b2]) => Math.hypot(x - a2, z - b2) < 3)) continue;
    for (let y = 0; y < n; y++) put(x, F + y, z, B.OakLog);
    if (i % 2) put(x, F + n, z, B.OakLeaves);
  }
  for (let y = 0; y < 5; y++) for (let z = -2; z <= 2; z++) if (Math.abs(z) + Math.abs(y - 2) < 4) put(171, F + y, 58 + z, B.GreenSeam);
  P('glow', 168, F + 2, 58, { r: 9, color: '#7af0a0', lit: true });
  P('motes', 155, F + 4, 58, { r: 13, h: 9, color: '#b8ffc0' });
  // ---- The Bed: the hollow she lay in, two blocks of warm green showing through its floor; the pipe hangs broken from the roof
  for (let dx = -13; dx <= 13; dx++) for (let dz = -9; dz <= 9; dz++) {
    const r = Math.hypot(dx / 13, dz / 9);
    if (r <= 1 && hash2(dx + 150, dz, 8103) < 0.26 + (1 - r) * 0.4) put(150 + dx, F - 1, dz, B.GreenSeam);
  }
  for (let y = 0; y < 9; y++) for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
    if (Math.abs(dx) + Math.abs(dz) > 1 || (y > 6 && hash2(dx, dz + y, 8104) < 0.5)) continue;
    put(150 + dx, F + 22 - y, dz, B.PipeIron);
  }
  for (const [x, z] of COLLARS) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + a, F - 1, z + b, B.PipeIron);
  P('glow', 150, F + 3, 0, { r: 16, color: '#7af0a0', lit: true });
  for (const [x, z] of [[134, -4], [166, 4], [150, -14], [150, 13]]) P('glow', x, F + 4, z, { r: 9, color: '#ff9a5a', lit: true });
  P('motes', 150, F + 6, 0, { r: 22, h: 14, color: '#c8ffd0' });
  // (what's left of the week they tried to tunnel to her from the east: a cart, a ladder of iron staples nobody finished)
  P('cart', 176, F, -9, { ry: 0.7 });

  const act: SiteActivity = {
    kind: 'group',
    arrive: at(3, 0),
    exit: at(1, 0),
    packs: [
      [mob(18, -1, 'uh_stoker'), mob(20, 1, 'uh_fitter'), mob(22, 0, 'uh_stoker')],
      [mob(34, -5, 'uh_stoker'), mob(34, 5, 'uh_stoker'), mob(37, 0, 'uh_fitter'), mob(38, 4, 'uh_fitter')],
      [mob(72, 11, 'uh_brood'), mob(70, 14, 'uh_brood')],
      [mob(96, 59, 'uh_brood'), mob(103, 60, 'uh_rootling'), mob(106, 62, 'uh_glassling')],
      [mob(134, 57, 'uh_rootling'), mob(137, 59, 'uh_glassling'), mob(137, 57, 'uh_glassling')],
      [mob(154, 34, 'uh_rootling'), mob(153, 31, 'uh_brood'), mob(155, 30, 'uh_brood')],
    ],
    bosses: [
      { at: at(48, 0), type: 'uh_renzi', crew: [mob(46, -6, 'uh_stoker'), mob(46, 6, 'uh_stoker')] },
      { at: at(72, 62), type: 'uh_halfwing' },
      { at: at(159, 58), type: 'uh_graft' },
      { at: at(150, -2), type: 'uh_mother' },
    ],
    chest: at(156, -18),
    away: at(144, -20),
    covered: k.covered(),
  };
  s.act = act;
  s.zones ??= k.zones;
  s.props.push({ t: 'furn', item: 'chest', x: act.chest![0], y: act.chest![1], z: act.chest![2], ry: Math.PI });
}
