import { B } from './blocks';
import { regionAt, type RegionId } from './terrain';

// What the weather does to a wall: moss where the ground splashes up at its foot and along its top, green at the
// waterline, and dark streaks down from the coping where the rain runs off. world/meshCore.ts works out where each
// stone face is between its foot and its top as it lays the surface, and world/materials.ts paints it, so it costs
// nothing to look at and is there as far off as you can see the wall.
//
// It wants three things: a stone that holds the damp, a country that has some, and soil (or water) at the foot,
// which is how a wall out of doors is told from one in somebody's parlour.

/** How far each block takes it: 1 is rough old stone, a tenth is polished marble. */
const HOLDS: [number, number][] = [
  [B.MossyStone, 1], [B.MossyCobble, 1], [B.Cobble, 1], [B.StoneBrick, 0.95], [B.GraniteWall, 1], [B.CarvedStone, 0.8], [B.Granite, 0.7],
  [B.LogWall, 0.75], [B.LimeRubble, 0.6], [B.PickedStone, 0.7], [B.Limestone, 0.6], [B.BandedLime, 0.5], [B.Ashlar, 0.5], [B.Sandstone, 0.6],
  [B.RedBrick, 0.7], [B.ThinBrick, 0.6], [B.Travertine, 0.35], [B.Flagstone, 0.6], [B.CoralRock, 0.6], [B.SootStone, 0.4], [B.Blackstone, 0.45],
  [B.Whitestone, 0.3], [B.Marble, 0.16], [B.Fluted, 0.16], [B.Plaster, 0.34], [B.OchrePlaster, 0.3], [B.RosePlaster, 0.3], [B.BluePlaster, 0.3], [B.Lime, 0.25],
];
export const STONE = new Float32Array(256);
for (const [id, k] of HOLDS) STONE[id] = k;

/** Ground that's only found out of doors. */
export const SOIL = new Uint8Array(256);
for (const id of [B.Grass, B.SnowGrass, B.FlowerGrass, B.Dirt, B.Path, B.Gravel, B.Sand, B.Snow, B.Loam, B.Peat, B.Farmland, B.Clay, B.Mycelium, B.Heather, B.Cobble, B.MossyCobble, B.Stone, B.MossyStone, B.Lavender, B.Clover, B.Borage]) SOIL[id] = 1;

/** How much damp there is in the air (none in a desert; a wood in a valley has it all). */
const DAMP: Partial<Record<RegionId, number>> = {
  greenwake: 0.75, crownroad: 0.65, brambledeep: 1, saltwind: 0.8, redstone: 0.06, starfall: 0.35, gannet: 0.7, wrath: 1, tolmen: 0.95, inkholm: 0.9, kell: 0.35, sickle: 0.8, verandah: 0.5,
  keys: 0.55, glades: 1, amberwold: 0.8, bright: 0.35, sunder: 0.4, glassflats: 0.03, greywaste: 0.6, held: 0.85, debatable: 0.85,
  shingle: 0.5, sallow: 1, hill: 0.55, shelves: 0.14, cane: 0.6, pitch: 0.12, burnt: 0.08,
};
const dampAt = (x: number, z: number): number => { const r = regionAt(x, z), a = DAMP[r.a] ?? 0.5; return a + ((DAMP[r.b] ?? 0.5) - a) * r.t; };
/** The damp at a chunk's four corners: [x0z0, x1z0, x0z1, x1z1]. */
export const chunkDamp = (ox: number, oz: number, n = 32): [number, number, number, number] => [dampAt(ox, oz), dampAt(ox + n, oz), dampAt(ox, oz + n), dampAt(ox + n, oz + n)];
