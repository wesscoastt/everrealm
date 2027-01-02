import { onFkIsle } from './arenaIsle';
import { SKY_SCENES } from '../data/skyScenes';
import { PLANT_KINDS } from './plantKinds';
import { mcApply, mcChunk } from './mcland';
import { B, isLeaves } from './blocks';
import { growTree, TreeKind } from './generate';
import { woodOf } from '../data/woodsAndOres';
import { fbm2, hash2 } from './noise';
import { inPitch, pitchWet } from './serra';
import { chunkRects, inRects, planned, safeZones, writeAt, writeId } from './planned';
import { columnBlocks, columnNoise, deepBlock, GW, heightAt, regionAt, RegionId, RegionSample, REGION_INFO, roadDist, SEA, tintAt } from './terrain';
import { BASEMENT, CHUNK, CHUNK_VOL, chunkKey, idxY, localIdx, SY, WMIN, WSIZE } from './VoxelWorld';
import { createSeededRandom } from '../utils/random';

/** 0 in open country, 1 in the middle of a copse (the outer lands' patches of woodland). */
const smoothCopse = (x: number, z: number) => { const v = fbm2(x / 140, z / 140, 2, 760); return v < 0.6 ? 0 : v > 0.7 ? 1 : (v - 0.6) / 0.1; };

// Generates one streamed chunk outside Hollindale. Pure and deterministic: every worker produces
// identical blocks for the same chunk.

export type OreKind = 'copper' | 'tin' | 'silver' | 'iron' | 'crystal' | 'cobalt' | 'wolfram' | 'skyiron' | 'blueiron';
/** The block each ore is in the rock. */
export const ORE_BLOCK: Record<OreKind, number> = { copper: B.CopperOre, tin: B.TinOre, silver: B.SilverOre, iron: B.IronOre, crystal: B.Crystal, cobalt: B.CobaltOre, wolfram: B.WolframOre, skyiron: B.SkyIronOre, blueiron: B.BlueIronOre };
export interface GenTree { kind: TreeKind; x: number; y: number; z: number; trunk: number[]; leaves: number[]; logs: number }
export interface GenOre { kind: OreKind; x: number; y: number; z: number }
export interface GenFish { x: number; y: number; z: number; water: 'wend' | 'lake' | 'sea' | 'highland' }
/** Something to pick (game: foraging): blackberries, wild garlic, chanterelles, samphire, bilberries, cloudberries. */
export interface GenForage { x: number; y: number; z: number; kind: string }

export interface GenSpawn { x: number; z: number; region: RegionId; roll: number; animal: boolean; sea?: boolean }

export interface ChunkResult {
  cx: number;
  cz: number;
  data: Uint8Array;
  tint: Float32Array;
  trees: GenTree[];
  ores: GenOre[];
  fish: GenFish[];
  veg: Float32Array;
  /** Stone treads on the roads' steep runs: x, y, z and the way down, four numbers a tread (ChunkManager draws them). */
  steps: Float32Array;
  map: Uint8ClampedArray;
  spawns: GenSpawn[];
  forage: GenForage[];
  /** Shaped cells (world/shapes.ts), the owner's island's: (data index << 8) | shape. */
  shapes?: Uint32Array;
}

// Heights are precomputed for the chunk plus a one-block border; anything further out (tree
// roots in neighbouring chunks) is computed on demand.
const M = 1;
const AW = CHUNK + M * 2;

export const MAP_COLORS: Record<number, [number, number, number]> = {
  [B.Prismarine]: [96, 170, 150], [B.PrismarineBricks]: [104, 178, 160], [B.DarkPrismarine]: [44, 88, 78],
  [B.Grass]: [104, 160, 60], [B.Dirt]: [135, 90, 58], [B.Stone]: [128, 130, 136], [B.Cobble]: [140, 138, 132], [B.Sand]: [222, 204, 142],
  [B.Gravel]: [130, 124, 118], [B.Snow]: [236, 242, 248], [B.OakLeaves]: [62, 118, 42], [B.BirchLeaves]: [110, 160, 60], [B.PineLeaves]: [40, 86, 58],
  [B.Path]: [176, 146, 104], [B.StoneBrick]: [150, 150, 154], [B.Farmland]: [92, 64, 40], [B.Plaster]: [200, 120, 90], [B.Timber]: [70, 50, 36],
  [B.DarkPlanks]: [150, 80, 60], [B.Window]: [150, 80, 60], [B.MossyStone]: [104, 128, 88], [B.Planks]: [160, 116, 72], [B.Hay]: [210, 170, 70],
  [B.SnowGrass]: [210, 220, 220], [B.Clay]: [168, 90, 54], [B.MossyCobble]: [110, 130, 96], [B.OakLog]: [100, 70, 44], [B.RedSand]: [196, 104, 56],
  [B.TerraOrange]: [184, 104, 54], [B.TerraCream]: [214, 184, 146], [B.TerraBrown]: [106, 62, 42], [B.Crystal]: [120, 220, 240], [B.Ice]: [168, 208, 234],
  [B.Loam]: [70, 58, 36], [B.Basalt]: [56, 56, 64], [B.IronOre]: [150, 120, 110], [B.CopperOre]: [170, 120, 80], [B.TinOre]: [170, 170, 176],
  [B.AshLeaves]: [124,154,74], [B.AshLog]: [140,136,118], [B.CypressLeaves]: [53,105,78], [B.CypressLog]: [124,92,72], [B.MapleLeaves]: [196,96,31], [B.MapleLog]: [110,98,88], [B.LarchLeaves]: [188,150,50], [B.LarchLog]: [116,74,56], [B.YewLeaves]: [41,74,52], [B.YewLog]: [124,64,50], [B.SallowLeaves]: [134,164,98], [B.SallowLog]: [110,118,96],
  [B.Fairway]: [112, 174, 74], [B.FairwayDark]: [94, 154, 64], [B.PuttingGreen]: [132, 200, 96], [B.CobaltOre]: [104, 116, 158], [B.WolframOre]: [96, 92, 94], [B.SkyIronOre]: [150, 146, 140], [B.BlueIronOre]: [88, 100, 140],
  [B.PineLog]: [80, 50, 40], [B.BirchLog]: [220, 216, 204], [B.Glowcap]: [80, 180, 200], [B.DeepStone]: [70, 72, 80],
  [B.Mycelium]: [104, 92, 116], [B.MushStem]: [220, 212, 192], [B.CapBrown]: [120, 76, 46], [B.CapInk]: [150, 148, 156], [B.CapRed]: [170, 44, 34], [B.Gills]: [210, 180, 156], [B.CapGlow]: [110, 200, 186],
  [B.Fresco]: [92, 124, 148], [B.OchreBeasts]: [186, 140, 104], [B.BoneWall]: [206, 192, 156], [B.KingRoot]: [128, 98, 52], [B.WillowBark]: [104, 110, 92], [B.Wicker]: [150, 132, 78], [B.Limestone]: [206, 198, 178], [B.BandedLime]: [204, 180, 132], [B.PickedStone]: [214, 202, 176], [B.DoveHoles]: [150, 138, 116], [B.SootStone]: [104, 94, 80], [B.BottleGreen]: [92, 132, 98], [B.BottleAmber]: [170, 116, 62], [B.SeaGlass]: [132, 170, 150], [B.ColumnBasalt]: [70, 70, 76], [B.ThickGlass]: [186, 220, 224], [B.Scrawl]: [214, 200, 184], [B.CoralRed]: [206, 84, 88], [B.CoralGold]: [232, 170, 78], [B.CoralRock]: [222, 208, 186], [B.MotherOfPearl]: [214, 218, 222], [B.Lavender]: [142, 116, 178], [B.Clover]: [206, 196, 150], [B.Borage]: [84, 112, 176], [B.Honeycomb]: [222, 160, 58], [B.AmberPane]: [226, 158, 52], [B.Heather]: [138, 96, 128], [B.WhaleBone]: [222, 212, 190], [B.Salt]: [238, 236, 230], [B.SaltCrust]: [230, 226, 220], [B.RoseBrine]: [226, 150, 160], [B.SaltSacks]: [170, 150, 118], [B.Millefiori]: [150, 150, 170], [B.Stained]: [170, 140, 160], [B.WillowLeaves]: [112, 144, 78], [B.WornBough]: [158, 142, 108], [B.CarvedBark]: [112, 112, 90], [B.SugarCane]: [118, 148, 62], [B.Tar]: [38, 34, 34], [B.TarWet]: [22, 20, 24], [B.ScalePrint]: [72, 62, 58], [B.GreenSeam]: [64, 176, 108], [B.Brass]: [190, 150, 70], [B.Copper]: [70, 140, 118], [B.Ash]: [58, 58, 62], [B.Emberstone]: [150, 70, 34], [B.Whitestone]: [226, 224, 216], [B.Marble]: [234, 232, 226], [B.Fluted]: [230, 228, 222], [B.Ashlar]: [222, 216, 200], [B.Lime]: [240, 240, 236], [B.LotStone]: [214, 206, 186], [B.Spoil]: [222, 218, 208], [B.ThinBrick]: [168, 88, 62], [B.Travertine]: [214, 204, 178], [B.Mosaic]: [196, 192, 184], [B.Floorboards]: [140, 116, 88], [B.ShipShell]: [232, 228, 218], [B.ShipRib]: [204, 198, 184], [B.LitShell]: [196, 232, 226], [B.RollShell]: [200, 234, 228], [B.PipeIron]: [64, 62, 60], [B.Blackstone]: [36, 30, 44],
  [B.Abalone]: [48, 92, 104], [B.LitAbalone]: [130, 220, 206], [B.LogWall]: [128, 88, 52], [B.TarBoard]: [52, 46, 44], [B.GraniteWall]: [150, 148, 142], [B.LimeRubble]: [226, 222, 208],
  [B.RedBrick]: [160, 70, 52], [B.Sandstone]: [200, 164, 110], [B.Flagstone]: [140, 134, 122], [B.BrickPave]: [150, 66, 48], [B.CarvedStone]: [200, 164, 110],
  [B.OchrePlaster]: [200, 154, 76], [B.RosePlaster]: [208, 154, 138], [B.Wool]: [232, 226, 214], [B.Glass]: [190, 210, 214], [B.Bars]: [60, 62, 66], [B.Bookshelf]: [120, 80, 50], [B.Glowstone]: [240, 190, 90], [B.Bamboo]: [206, 178, 82], [B.BluePlaster]: [156, 172, 186], [B.FlowerGrass]: [118, 166, 70], [B.Granite]: [148, 138, 134], [B.Peat]: [42, 32, 22],
};

/** Whose ore lies about in boulders, and which it is. */
const BOULDERS: Partial<Record<RegionId, OreKind>> = {
  kell: 'cobalt', sickle: 'cobalt', keys: 'cobalt', glades: 'cobalt', amberwold: 'wolfram', bright: 'wolfram', vikings: 'wolfram', sunder: 'wolfram', debatable: 'wolfram',
  glassflats: 'skyiron', greywaste: 'skyiron', held: 'blueiron', shingle: 'blueiron', sallow: 'blueiron', hill: 'blueiron', shelves: 'blueiron', cane: 'blueiron', pitch: 'blueiron', burnt: 'blueiron',
};

/** Blocks to a tree's cell: one in each at most. */
const CELLT = 5;
/** Spots kept open that no building's footing covers (x, z, how far round): the way into the Old Man's Workings, and the lobster pots at Cragsby. */
const OPEN: [number, number, number][] = [[254, -58, 9], [250, -1012, 4]];
/** Where no wild foe is set down, boxes of x0, z0, x1, z1: the way into the Old Man's Workings, and Cocky Road with the Henwife's (data/cockyRoad.ts: nobody there can fight back). */
const QUIET: [number, number, number, number][] = [[226, -86, 282, -30], [35, -178, 252, -116]];
interface TreeSpot { x: number; z: number; kind: TreeKind; shape: TreeKind; seed: number }
/** The tree rooted in a cell of the wood (at x, z, the cell's own spot), or null: the one rule for the chunks and for the woods seen from far off. */
function treeAt(gx: number, gz: number, x: number, z: number, hAt: (x: number, z: number) => number): TreeSpot | null {
  // (Hollindale has its own trees; the land past its north and west edges, Wrath and Gannet among it, grows them by this rule)
  if (x >= -6 && z >= -6 && x < GW + 2 && z < GW + 2) return null;
  // (nor on the Survival Games' isle, which was planted by hand)
  if (onFkIsle(x, z) || OPEN.some(([ox, oz, r]) => Math.hypot(x - ox, z - oz) < r)) return null;
  const reg = regionAt(x, z).a;
  const h = hAt(x, z);
  if (h <= SEA + 1) return null;
  const density: Record<RegionId, number> = { greenwake: 0.1, crownroad: 0.07, brambledeep: 0.7, verandah: 0, saltwind: 0.12, redstone: 0.03, starfall: 0.3, gannet: 0.04, wrath: 0.06, tolmen: 0.03, inkholm: 0.62, kell: 0.025, sickle: 0.02, vikings: 0.06, keys: 0.05, glades: 0.08, amberwold: 0.72, bright: 0.07, sunder: 0.06, glassflats: 0, greywaste: 0.05, held: 0.03, shingle: 0.03, sallow: 0.75, hill: 0.08, shelves: 0.03, cane: 0.12, pitch: 0.4, burnt: 0.004, debatable: 0.016 };
  const forest = hash2(Math.floor(x / 60), Math.floor(z / 60), 712) * 0.18;
  // The outer lands grow their trees in copses: beech hangers on the downs, willow clumps in the marsh, stands on the moor
  const copse = reg === 'gannet' || reg === 'wrath' || reg === 'tolmen' ? smoothCopse(x, z) * (reg === 'gannet' ? 0.55 : reg === 'wrath' ? 0.3 : 0.18) : 0;
  if (hash2(gx, gz, 713) > density[reg] + copse + (reg === 'crownroad' || reg === 'saltwind' ? forest : 0)) return null;
  let steep = 0;
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) steep = Math.max(steep, Math.abs(h - hAt(x + dx, z + dz)));
  if (steep > 1) return null;
  if (roadDist(x, z) < 4) return null;
  if (inRects(chunkRects(x >> 5, z >> 5), x, z, 2)) return null;
  let kind: TreeKind = 'oak';
  const k = hash2(gx, gz, 714);
  // Inkholm grows mushrooms, not trees: broad caps, ink caps in the damp, lantern caps here and there
  if (reg === 'inkholm') { if (h <= SEA + 3) return null; kind = k < 0.48 ? 'capshroom' : k < 0.8 ? 'inkcap' : 'lanterncap'; }
  // Kell: a few wind-bent pines on the lower slopes, nothing on the upper cone
  else if (reg === 'kell') { if (h > SEA + 30) return null; kind = 'pine'; }
  // The Sickle: a few stunted pines low in the bay's lee, nothing on the fells
  else if (reg === 'sickle') { if (h > SEA + 16) return null; kind = 'pine'; }
  // Morrow: the Amberwold's giants (its leaves stay gold all year), birch in the Greywaste, pine up north and on the spine
  else if (reg === 'amberwold') kind = gx % 4 === 0 && gz % 4 === 0 && k < 0.4 ? 'ancient' : k < 0.35 && gx % 2 === 0 && gz % 2 === 0 ? 'giant' : k < 0.5 ? 'birch' : 'oak';
  // Serra: the Sallow Wood's trees five times the Counties' height, ancients thick among the giants; olives and oaks
  // on the Hill's warm ground; pine on the Shelves; nothing much in the Burnt Reach but the odd survivor
  else if (reg === 'sallow') kind = gx % 3 === 0 && gz % 3 === 0 && k < 0.6 ? 'ancient' : k < 0.55 && gx % 2 === 0 && gz % 2 === 0 ? 'giant' : k < 0.3 ? 'birch' : 'oak';
  else if (reg === 'shelves' || reg === 'shingle') kind = k < 0.7 ? 'pine' : 'oak';
  else if (reg === 'burnt') { if (h > SEA + 14) return null; kind = 'pine'; }
  // The Debatable Land: birch and thin pine down in the sykes, nothing on the backs
  else if (reg === 'debatable') { if (h > SEA + 10) return null; kind = k < 0.6 ? 'birch' : 'pine'; }
  else if (reg === 'hill' || reg === 'cane' || reg === 'pitch') kind = k < 0.25 ? 'birch' : 'oak';
  else if (reg === 'greywaste') kind = 'birch';
  else if (reg === 'held' || reg === 'sunder') kind = 'pine';
  else if (reg === 'starfall' || h > 50) kind = h > 62 ? 'pine' : k < 0.85 ? 'pine' : 'birch';
  // Hagworm Wood: an ancient every twenty blocks or so, giants between, oak and birch under them
  else if (reg === 'brambledeep') kind = gx % 4 === 0 && gz % 4 === 0 && k < 0.45 ? 'ancient' : k < 0.3 && gx % 2 === 0 && gz % 2 === 0 ? 'giant' : k < 0.45 ? 'birch' : 'oak';
  else if (reg === 'saltwind') kind = k < 0.6 ? 'pine' : 'oak';
  else if (reg === 'redstone') kind = 'pine';
  else if (reg === 'wrath') kind = 'birch';
  else kind = k < 0.25 ? 'birch' : 'oak';
  // An ancient needs room for its roots and crown: near a road or a building it grows as a giant
  if (kind === 'ancient' && (roadDist(x, z) < 10 || inRects(chunkRects(x >> 5, z >> 5), x, z, 8))) kind = 'giant';
  if (h > 66) return null;
  // (the country's own wood, where it has one, in the shape the tree would have had: data/woodsAndOres.ts)
  return { x, z, kind: woodOf(kind, reg, hash2(x, z, 716)), shape: kind, seed: Math.floor(hash2(x, z, 715) * 1e9) };
}


const STONEY = new Set<number>([B.Stone, B.DeepStone, B.TerraOrange, B.TerraBrown, B.TerraCream, B.Basalt, B.MossyStone, B.Ash, B.Emberstone]);

export const genProfile: Record<string, number> = {};
let _pt = 0;
const mark = (k: string) => { const n = performance.now(); genProfile[k] = (genProfile[k] ?? 0) + n - _pt; _pt = n; };

export function generateChunk(cx: number, cz: number): ChunkResult {
  _pt = performance.now();
  planned();
  const ox = cx * CHUNK, oz = cz * CHUNK;
  const data = new Uint8Array(CHUNK_VOL);
  data.fill(B.Stone, 0, BASEMENT); // (rock under the world's old foot)
  const H = new Int16Array(AW * AW);
  const far = new Map<number, number>();
  const hAt = (x: number, z: number) => {
    const lx = x - ox + M, lz = z - oz + M;
    if (lx >= 0 && lz >= 0 && lx < AW && lz < AW) return H[lx + AW * lz];
    const k = x * 16384 + z;
    let h = far.get(k);
    if (h === undefined) { h = heightAt(x, z); far.set(k, h); }
    return h;
  };
  for (let z = 0; z < AW; z++) for (let x = 0; x < AW; x++) H[x + AW * z] = heightAt(ox + x - M, oz + z - M);

  const rects = chunkRects(cx, cz);
  const tint = new Float32Array(CHUNK * CHUNK * 6);
  const regions: RegionId[] = new Array(CHUNK * CHUNK);
  const roads = new Uint8Array(CHUNK * CHUNK);
  const steps: number[] = [];

  mark("heights");
  // ------------------------------------------------------------ Terrain columns
  for (let lz = 0; lz < CHUNK; lz++) for (let lx = 0; lx < CHUNK; lx++) {
    const x = ox + lx, z = oz + lz;
    const h = hAt(x, z);
    const rs: RegionSample = regionAt(x, z);
    const reg = rs.a;
    regions[lx + lz * CHUNK] = reg;
    const cn = columnNoise(x, z);
    const rd = roadDist(x, z);
    const road = rd < 1.5 && h > SEA;
    roads[lx + lz * CHUNK] = rd < 4 ? 1 : 0;
    let maxDiff = 0;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) maxDiff = Math.max(maxDiff, h - hAt(x + dx, z + dz));
    const { top } = columnBlocks(x, z, h, maxDiff, reg, road);
    let { sub } = columnBlocks(x, z, h, maxDiff, reg, road);
    // Where the road climbs a block a block, it's a stair: a stone tread half a block high in front
    // of each rise, so the climb reads as steps (walking it is the same: a rise is still one block)
    if (road && maxDiff >= 1) {
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const lower = hAt(x + dx, z + dz);
        if (h - lower === 1 && (hAt(x - dx, z - dz) > h || h - hAt(x + 2 * dx, z + 2 * dz) >= 2) && roadDist(x + dx, z + dz) < 1.5) steps.push(x + dx + 0.5 - dx * 0.25, lower, z + dz + 0.5 - dz * 0.25, Math.atan2(dx, dz));
      }
      sub = B.Stone;
    }
    for (let y = 0; y < h; y++) {
      let id: number;
      if (y === h - 1) id = top;
      else if (y >= h - 4) id = sub;
      else id = deepBlock(x, y, z, reg, cn);
      data[localIdx(lx, y, lz)] = id;
    }
    // (the shallows freeze in the high country, and all round the Sickle)
    // (the Pitch is tar all the way down, crusted over, and wet here and there where it's turning)
    if (h < SEA && inPitch(x, z)) { const wet = pitchWet(x, z); for (let y = h; y < SEA; y++) data[localIdx(lx, y, lz)] = y === SEA - 1 && !wet ? B.Tar : B.TarWet; }
    else for (let y = h; y < SEA; y++) data[localIdx(lx, y, lz)] = y === SEA - 1 && ((reg === 'starfall' && h >= SEA - 3) || (reg === 'sickle' && h >= SEA - 5)) ? B.Ice : B.Water;
    const g = tintAt(x, z, false, rs), l = tintAt(x, z, true, rs);
    tint.set([g[0], g[1], g[2], l[0], l[1], l[2]], (lz * CHUNK + lx) * 6);
  }

  mark("columns");
  // ------------------------------------------------------------ Ore seams in exposed rock
  const ores: GenOre[] = [];
  const ORE_TABLE: Record<RegionId, [GenOre['kind'], number][]> = {
    greenwake: [], crownroad: [['tin', 0.0025], ['copper', 0.0015]], brambledeep: [['silver', 0.0015], ['copper', 0.0015]],
    verandah: [['tin', 0.003], ['iron', 0.0015]], saltwind: [['tin', 0.003], ['iron', 0.0015]], redstone: [['copper', 0.004], ['iron', 0.0045]], starfall: [['iron', 0.003], ['silver', 0.002]],
    gannet: [['tin', 0.002], ['copper', 0.0015]], wrath: [], tolmen: [['tin', 0.003], ['silver', 0.0025], ['iron', 0.002]],
    inkholm: [['silver', 0.0015]],
    kell: [['iron', 0.004], ['copper', 0.002], ['silver', 0.0015], ['cobalt', 0.003]],
    sickle: [['iron', 0.003], ['silver', 0.002], ['crystal', 0.0015], ['cobalt', 0.003]],
    vikings: [['wolfram', 0.004]], keys: [['cobalt', 0.004]], glades: [['cobalt', 0.004]], amberwold: [['copper', 0.0015], ['silver', 0.001], ['cobalt', 0.0025], ['wolfram', 0.0025]], bright: [['copper', 0.002], ['tin', 0.002], ['wolfram', 0.003]],
    sunder: [['crystal', 0.002], ['iron', 0.003], ['silver', 0.002], ['wolfram', 0.003]], glassflats: [['iron', 0.003], ['skyiron', 0.004]], greywaste: [['iron', 0.003], ['tin', 0.002], ['skyiron', 0.003]], held: [['iron', 0.003], ['silver', 0.003], ['skyiron', 0.002], ['blueiron', 0.002]],
    shingle: [['tin', 0.002], ['blueiron', 0.002]], sallow: [['blueiron', 0.003]], hill: [['copper', 0.002], ['silver', 0.0015], ['blueiron', 0.003]], shelves: [['iron', 0.003], ['silver', 0.002], ['blueiron', 0.0025]], cane: [['blueiron', 0.003]], pitch: [['blueiron', 0.003]], burnt: [['iron', 0.003], ['crystal', 0.0015], ['blueiron', 0.004]], debatable: [['iron', 0.002], ['wolfram', 0.002]],
  };
  for (let lz = 0; lz < CHUNK; lz++) for (let lx = 0; lx < CHUNK; lx++) {
    const x = ox + lx, z = oz + lz;
    const h = hAt(x, z);
    const table = ORE_TABLE[regions[lx + lz * CHUNK]];
    if (!table.length) continue;
    for (let y = Math.max(SEA, h - 7); y < h; y++) {
      const id = data[localIdx(lx, y, lz)];
      if (!STONEY.has(id)) continue;
      let exposed = false;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (hAt(x + dx, z + dz) <= y) exposed = true;
      if (!exposed) continue;
      const r = hash2(x * 3 + y, z, 700);
      let acc = 0;
      for (const [kind, p] of table) {
        acc += p * 12;
        if (r < acc) { data[localIdx(lx, y, lz)] = ORE_BLOCK[kind]; ores.push({ kind, x, y, z }); break; }
      }
    }
  }

  mark("ores");
  // ------------------------------------------------------------ Trees (including ones rooted in neighbours)
  const trees: GenTree[] = [];
  const sink = {
    get: (x: number, y: number, z: number) => {
      const lx = x - ox, lz = z - oz;
      if (lx < 0 || lz < 0 || lx >= CHUNK || lz >= CHUNK || y < 0 || y >= SY) return B.Air;
      return data[localIdx(lx, y, lz)];
    },
    put: (x: number, y: number, z: number, id: number) => {
      const lx = x - ox, lz = z - oz;
      if (lx < 0 || lz < 0 || lx >= CHUNK || lz >= CHUNK || y < 0 || y >= SY) return;
      data[localIdx(lx, y, lz)] = id;
    },
  };
  // Trees rooted in the neighbouring chunks reach in with their crowns: grow every tree whose
  // crown can touch this chunk (an ancient's is eleven across from the trunk), keeping what lands here
  const TM = 13;
  const candidates: TreeSpot[] = [];
  const gx0 = Math.floor((ox - TM) / CELLT), gx1 = Math.floor((ox + CHUNK + TM) / CELLT);
  const gz0 = Math.floor((oz - TM) / CELLT), gz1 = Math.floor((oz + CHUNK + TM) / CELLT);
  for (let gz = gz0; gz <= gz1; gz++) for (let gx = gx0; gx <= gx1; gx++) {
    const x = gx * CELLT + Math.floor(hash2(gx, gz, 710) * CELLT);
    const z = gz * CELLT + Math.floor(hash2(gx, gz, 711) * CELLT);
    if (x < ox - TM || x >= ox + CHUNK + TM || z < oz - TM || z >= oz + CHUNK + TM) continue;
    const t = treeAt(gx, gz, x, z, hAt);
    if (t) candidates.push(t);
  }
  candidates.sort((a, b) => a.x - b.x || a.z - b.z);
  for (const c of candidates) {
    const y = hAt(c.x, c.z);
    const groundId = sink.get(c.x, y - 1, c.z);
    if (groundId !== B.Air) sink.put(c.x, y - 1, c.z, B.Dirt);
    const t = growTree(sink, c.kind, c.x, y, c.z, createSeededRandom(c.seed), c.shape);
    const inside = c.x >= ox && c.x < ox + CHUNK && c.z >= oz && c.z < oz + CHUNK;
    if (inside) trees.push({ kind: c.kind, x: c.x, y, z: c.z, trunk: t.trunk.flat(), leaves: t.leaves.flat(), logs: t.logs });
  }

  mark("trees");
  // ------------------------------------------------------------ Sites (buildings carve trees and terrain)
  const ov = planned().writes(chunkKey(cx, cz));
  if (ov) {
    for (const w of ov) {
      const li = writeAt(w), id = writeId(w);
      data[li] = id;
      if (id === B.CopperOre || id === B.TinOre || id === B.SilverOre || id === B.IronOre) {
        const lx = li % CHUNK, lz = Math.floor(li / CHUNK) % CHUNK, y = idxY(li);
        ores.push({ kind: id === B.CopperOre ? 'copper' : id === B.TinOre ? 'tin' : id === B.SilverOre ? 'silver' : 'iron', x: ox + lx, y, z: oz + lz });
      }
    }
  }
  // Crystal outcrops count as ore in Scarth
  for (let lz = 0; lz < CHUNK; lz += 2) for (let lx = 0; lx < CHUNK; lx += 2) {
    const x = ox + lx, z = oz + lz;
    if (regions[lx + lz * CHUNK] !== 'starfall') continue;
    const h = hAt(x, z);
    if (h < 52 || hash2(x, z, 720) > 0.012 || inRects(rects, x, z)) continue;
    for (let y = 0; y < 2 + Math.floor(hash2(x, z, 721) * 3); y++) data[localIdx(lx, h + y, lz)] = B.Crystal;
    ores.push({ kind: 'crystal', x, y: h, z });
  }
  // The far countries' ore lies about in the open too, in boulders (data/woodsAndOres.ts): one or two chunks in three have one,
  // so that a miner on the flats or in the woods needn't go looking for a cliff
  for (let i = 0; i < 2; i++) {
    const lx = 2 + Math.floor(hash2(cx, cz, 730 + i) * 27), lz = 2 + Math.floor(hash2(cz, cx, 732 + i) * 27), x = ox + lx, z = oz + lz, reg = regions[lx + lz * CHUNK];
    const kind = BOULDERS[reg], h = hAt(x, z);
    if (!kind || hash2(x, z, 734) > 0.34 || h <= SEA + 1 || roadDist(x, z) < 5 || inRects(rects, x, z, 3)) continue;
    if ([[2, 0], [-2, 0], [0, 2], [0, -2]].some(([dx, dz]) => Math.abs(hAt(x + dx, z + dz) - h) > 1)) continue;
    const rock = hash2(x, z, 735) < 0.4 ? B.MossyStone : B.Stone, seams = 1 + Math.floor(hash2(x, z, 736) * 3);
    // (a hump of rock two or three across, set a block into the ground; the seams show on its sides, one above another)
    const cells: [number, number, number][] = [[0, 0, 2], [1, 0, hash2(x, z, 737) < 0.5 ? 2 : 1], [0, 1, 1], [-1, 0, 1], [0, -1, hash2(x, z, 738) < 0.5 ? 1 : 0], [1, 1, hash2(x, z, 739) < 0.5 ? 1 : 0]];
    let left = seams;
    for (const [dx, dz, tall] of cells) for (let y = h - 1; y < h + tall; y++) {
      const li = localIdx(lx + dx, y, lz + dz);
      if (y >= h && data[li] !== B.Air) continue;
      const seam = left > 0 && y >= h && y === h + tall - 1 && hash2(x + dx * 7, z + dz * 5, 740 + left) < 0.6;
      data[li] = seam ? ORE_BLOCK[kind] : rock;
      if (seam) { left--; ores.push({ kind, x: x + dx, y, z: z + dz }); }
    }
  }
  // Ores swallowed by trees or buildings are dropped
  const liveOres = ores.filter((o) => {
    const id = data[localIdx(o.x - ox, o.y, o.z - oz)];
    return id === ORE_BLOCK[o.kind];
  });

  mark("sites");
  // ------------------------------------------------------------ Surface pass: fish, grass, map, spawns
  const fish: GenFish[] = [];
  const forage: GenForage[] = [];
  const veg: number[] = [], sets = SKY_SCENES.filter((q) => q.x > ox - 4 && q.x < ox + CHUNK + 4 && q.z > oz - 4 && q.z < oz + CHUNK + 4);
  // What each region grows to pick, and on what ground (sand: samphire, by the sea)
  const FORAGE: Partial<Record<RegionId, string[]>> = {
    greenwake: ['blackberries', 'wild_garlic', 'wild_garlic'], crownroad: ['blackberries', 'wild_garlic', 'wild_garlic'], brambledeep: ['chanterelles', 'wild_garlic', 'wild_garlic', 'blackberries'],
    verandah: ['blackberries'], saltwind: ['blackberries'], starfall: ['bilberries', 'cloudberries'], gannet: ['blackberries'], wrath: ['chanterelles'], tolmen: ['bilberries', 'cloudberries'],
    inkholm: ['chanterelles', 'chanterelles', 'wild_garlic'],
    kell: ['bilberries'],
    sickle: ['bilberries'],
    keys: [], glades: ['wild_garlic'], amberwold: ['chanterelles', 'blackberries', 'chanterelles'], bright: ['blackberries', 'wild_garlic'], sunder: ['bilberries'], greywaste: ['bilberries'], held: ['cloudberries'],
  };
  const FORAGE_TINT: Record<string, [number, number, number, number]> = {
    blackberries: [10, 1, 1, 1], bilberries: [13, 1, 1, 1], cloudberries: [14, 1, 1, 1],
    wild_garlic: [12, 1, 1, 1], samphire: [12, 0.6, 0.95, 0.55], chanterelles: [11, 1, 1, 1],
  };
  const map = new Uint8ClampedArray(CHUNK * CHUNK * 4);
  const tops = new Int16Array(CHUNK * CHUNK);
  for (let lz = 0; lz < CHUNK; lz++) for (let lx = 0; lx < CHUNK; lx++) {
    let y = SY - 1;
    for (; y >= 0; y--) { const id = data[localIdx(lx, y, lz)]; if (id !== B.Air && id !== B.Barrier) break; }
    tops[lx + lz * CHUNK] = y;
  }
  for (let lz = 0; lz < CHUNK; lz++) for (let lx = 0; lx < CHUNK; lx++) {
    const x = ox + lx, z = oz + lz;
    const y = tops[lx + lz * CHUNK];
    const id = y >= 0 ? data[localIdx(lx, y, lz)] : B.Stone;
    const reg = regions[lx + lz * CHUNK];
    // Map colour with hill shading
    let col: [number, number, number];
    if (id === B.Water) {
      let d = 0;
      while (d < 8 && y - d >= 0 && data[localIdx(lx, y - d, lz)] === B.Water) d++;
      col = [70 - d * 6, 150 - d * 10, 200 - d * 6];
    } else col = MAP_COLORS[id] ?? [120, 120, 120];
    if (id === B.Grass || isLeaves(id)) {
      const t = tint.subarray((lz * CHUNK + lx) * 6 + (isLeaves(id) ? 3 : 0));
      col = [col[0] * t[0], col[1] * t[1], col[2] * t[2]];
    }
    const yN = lz > 0 ? tops[lx + (lz - 1) * CHUNK] : y, yW = lx > 0 ? tops[lx - 1 + lz * CHUNK] : y;
    const shade = 1 + (y - (yN + yW) / 2) * 0.06 + (y - 22) * 0.005;
    const mi = (lz * CHUNK + lx) * 4;
    map[mi] = col[0] * shade; map[mi + 1] = col[1] * shade; map[mi + 2] = col[2] * shade; map[mi + 3] = 255;

    // (where somebody's always setting something out, the grass is trodden down: data/skyScenes.ts)
    if (sets.length && sets.some((q) => Math.hypot(q.x - x, q.z - z) < 2.7 + hash2(x, z, 77) * 0.9)) continue;
    const above = y + 1 < SY ? data[localIdx(lx, y + 1, lz)] : B.Air;
    // Crops on farmland, inside settlements too (wild grass and flowers stay out of them)
    if (id === B.Farmland && above === B.Air) {
      const r = hash2(x, z, 909);
      for (let k = 0; k < 2; k++) veg.push(x + 0.25 + k * 0.5, y + 1, z + 0.5 + (r - 0.5) * 0.3, 6, 1 + r * 0.2, r * 3, 1, 1, 1);
      continue;
    }
    if (inRects(rects, x, z)) continue;
    // Fishing spots: open water next to land
    if (id === B.Water && y === SEA - 1 && fish.length < 2 && hash2(x, z, 730) < 0.03) {
      let shore = false;
      for (const [dx, dz] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) if (hAt(x + dx, z + dz) > SEA) shore = true;
      if (shore) fish.push({ x: x + 0.5, y: SEA, z: z + 0.5, water: REGION_INFO[reg].water === 'river' ? 'wend' : REGION_INFO[reg].water });
    }
    // The sea bed: kelp forests in water four to fourteen deep, sea grass in the sandy shallows
    if (id === B.Water && y === SEA - 1) {
      let fl = y;
      while (fl > 0 && data[localIdx(lx, fl, lz)] === B.Water) fl--;
      const depth = SEA - 1 - fl, bed = data[localIdx(lx, fl, lz)], r = hash2(x, z, 913);
      if (bed !== B.Sand && bed !== B.Gravel && bed !== B.Stone && bed !== B.Dirt && bed !== B.Clay) continue;
      const forest = fbm2(x / 70, z / 70, 2, 914);
      if (depth >= 4 && depth <= 14 && forest > 0.56 && r < (forest - 0.52) * 2.2) {
        const tall = Math.min(depth - 1.2, 2.5 + hash2(x, z, 915) * (depth - 2.5)); // never up through the surface
        veg.push(x + 0.2 + r * 0.6, fl + 1, z + 0.2 + hash2(x, z, 916) * 0.6, 8, tall, r * 6.28, 0.85 + r * 0.3, 0.9 + r * 0.2, 0.85);
      } else if (depth >= 1 && depth <= 5 && bed === B.Sand && r < 0.18) {
        veg.push(x + 0.5, fl + 1, z + 0.5, 9, 0.9 + r * 2, r * 31, 1, 1, 1);
      }
      continue;
    }
    if (above !== B.Air) continue;
    const r = hash2(x, z, 909), r2 = hash2(x, z, 910);
    // Forage: about four to a chunk, off the roads
    // (samphire is likelier: there are few beach columns to a chunk)
    if (forage.length < 5 && hash2(x, z, 917) < (id === B.Sand ? 0.03 : 0.0045) && !roads[lx + lz * CHUNK]) {
      const list = (id === B.Sand && y + 1 <= SEA + 2) ? ['samphire'] : (id === B.Grass || id === B.SnowGrass || id === B.Loam || id === B.Mycelium) ? FORAGE[reg] : undefined;
      if (list) {
        const field = (id === B.Grass || id === B.Loam) && hash2(x * 5 + 1, z * 3 + 7, 952) < 0.17; // a wild pumpkin, anywhere there's grass
        const kind = field ? 'pumpkin' : list[Math.floor(hash2(x * 7 + 3, z * 13 + 5, 951) * list.length)], t = FORAGE_TINT[kind];
        forage.push({ x: x + 0.5, y: y + 1, z: z + 0.5, kind });
        // (drawn as a plant of its own now: world/foragePlants.ts; the old picture card only for a kind it doesn't know)
        if (!PLANT_KINDS.includes(kind)) veg.push(x + 0.5, y + 1, z + 0.5, t[0], 1.15, r * 6.28, t[1], t[2], t[3]);
        continue;
      }
    }
    const t = tint.subarray((lz * CHUNK + lx) * 6);
    if (id === B.Mycelium) {
      // Inkholm's floor: pale tufts, and small mushrooms in every colour the Holm grows
      if (r < 0.32) veg.push(x + 0.2 + r * 0.6, y + 1, z + 0.2 + r2 * 0.6, r2 < 0.3 ? 1 : 0, 0.8 + r2 * 0.4, r * 6.28, 0.82, 0.78, 0.9);
      else if (r < 0.5) {
        const c = Math.floor(hash2(Math.floor(x / 7), Math.floor(z / 7), 918) * 4);
        const tints: [number, number, number][] = [[1, 1, 1], [0.78, 0.74, 0.86], [1.25, 0.55, 0.45], [0.95, 0.85, 0.7]];
        const tt = tints[c];
        veg.push(x + 0.5, y + 1, z + 0.5, 11, 0.7 + r2 * 0.9, r * 6.28, tt[0], tt[1], tt[2]);
      }
    } else if (id === B.Grass || id === B.SnowGrass || id === B.Loam) {
      const dens: Record<RegionId, number> = { greenwake: 0.4, crownroad: 0.42, brambledeep: 0.55, verandah: 0.38, saltwind: 0.38, redstone: 0.18, starfall: 0.22, gannet: 0.42, wrath: 0.6, tolmen: 0.3, inkholm: 0.4, kell: 0.22, sickle: 0.12, vikings: 0.3, keys: 0.3, glades: 0.7, amberwold: 0.45, bright: 0.42, sunder: 0.32, glassflats: 0.02, greywaste: 0.3, held: 0.1, shingle: 0.36, sallow: 0.6, hill: 0.42, shelves: 0.2, cane: 0.65, pitch: 0.55, burnt: 0.04, debatable: 0.34 };
      if (r < dens[reg] && id !== B.SnowGrass) {
        const tall = r2 < (reg === 'brambledeep' ? 0.55 : 0.18);
        veg.push(x + 0.2 + r * 0.6, y + 1, z + 0.2 + r2 * 0.6, tall ? 1 : 0, 0.9 + r2 * 0.5, r * 6.28, t[0], t[1], t[2]);
      }
      const patch = hash2(Math.floor(x / 9), Math.floor(z / 9), 911);
      if (patch > 0.78 && r2 < 0.35 && reg !== 'starfall') {
        const species = reg === 'brambledeep' ? 3 : reg === 'redstone' ? 4 : 2 + Math.floor(hash2(Math.floor(x / 40), Math.floor(z / 40), 912) * 4);
        veg.push(x + 0.5, y + 1, z + 0.5, Math.min(5, species), 0.8, r2 * 6.28, 1, 1, 1);
      }
    } else if ((id === B.Sand || id === B.RedSand) && y + 1 <= SEA + 2 && r < 0.25) {
      veg.push(x + 0.5, y + 1, z + 0.5, 7, 1 + r2 * 0.3, r * 6, 1, 1, 1);
    } else if (id === B.RedSand && r < 0.08) {
      veg.push(x + 0.5, y + 1, z + 0.5, 0, 0.8, r * 6, 1.3, 0.9, 0.5);
    }
  }

  // Creature spawn points (types chosen on the main thread from the region tables)
  const spawns: GenSpawn[] = [];
  for (let i = 0; i < 3; i++) {
    const roll = hash2(cx * 7 + i, cz, 740);
    if (roll > (i === 2 ? 0.35 : 0.55)) continue;
    const lx = Math.floor(hash2(cx, cz + i * 13, 741) * 28) + 2, lz = Math.floor(hash2(cx + i * 17, cz, 742) * 28) + 2;
    const x = ox + lx, z = oz + lz;
    const y = tops[lx + lz * CHUNK];
    const id = data[localIdx(lx, Math.max(0, y), lz)];
    if (id === B.Water || id === B.Ice || roads[lx + lz * CHUNK] || inRects(rects, x, z, 6)) continue;
    // (Hollindale's own are set down by hand, data/gameplay.ts ENEMY_SPAWNS: only the vale itself is left out, not all the land north and west of it)
    if (x >= -20 && z >= -20 && x < GW + 20 && z < GW + 20) continue;
    if (onFkIsle(x, z) || (i !== 2 && QUIET.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1))) continue;
    if (i !== 2 && safeZones().some(([sx, sz, r]) => Math.hypot(x - sx, z - sz) < r)) continue;
    spawns.push({ x: x + 0.5, z: z + 0.5, region: regions[lx + lz * CHUNK], roll: hash2(x, z, 743), animal: i === 2 });
  }
  // Sea creatures, in open water at least six deep (never in a harbour or off a bathing beach)
  for (let i = 0; i < 2; i++) {
    if (hash2(cx * 11 + i, cz, 744) > 0.32) continue; // sparser than on land: the sea is open and you see far
    const lx = Math.floor(hash2(cx, cz + i * 19, 745) * 28) + 2, lz = Math.floor(hash2(cx + i * 23, cz, 746) * 28) + 2;
    const x = ox + lx, z = oz + lz;
    if (tops[lx + lz * CHUNK] !== SEA - 1 || data[localIdx(lx, SEA - 1, lz)] !== B.Water) continue;
    let floor = SEA - 1;
    while (floor > 0 && data[localIdx(lx, floor, lz)] === B.Water) floor--;
    if (SEA - 1 - floor < 6 || inRects(rects, x, z, 16)) continue;
    if (safeZones().some(([sx, sz, r]) => Math.hypot(x - sx, z - sz) < r + 30)) continue;
    spawns.push({ x: x + 0.5, z: z + 0.5, region: regions[lx + lz * CHUNK], roll: hash2(x, z, 747), animal: false, sea: true });
  }

  mark("surface");
  const res: ChunkResult = { cx, cz, data, tint, trees, ores: liveOres, fish, forage, veg: new Float32Array(veg), steps: new Float32Array(steps), map, spawns };
  // The owner's Minecraft island, laid over the sea it stands in (world/mcland.ts; the worker fetched its file first)
  if (mcChunk(cx, cz)) mcApply(res, (id) => MAP_COLORS[id] ?? [120, 120, 120]);
  return res;
}

/** Coarse heights and colours for the far-terrain mesh: a sample every step blocks over one square of the world (from x0: WMIN, or WMAX for Morrow's). */
export function generateLod(step: number, x0 = WMIN, z0 = WMIN): { heights: Float32Array; colors: Uint8Array; n: number } {
  planned();
  const n = Math.floor(WSIZE / step) + 1;
  const heights = new Float32Array(n * n);
  const colors = new Uint8Array(n * n * 3);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = x0 + Math.min(WSIZE - 1, i * step), z = z0 + Math.min(WSIZE - 1, j * step);
    const h = heightAt(x, z);
    heights[i + j * n] = h;
    const reg = regionAt(x, z).a;
    let c: [number, number, number];
    // (the bed, which shows through the shallows and lines the shore)
    if (h <= SEA) c = inPitch(x, z) ? [34, 30, 32] : [150, 134, 96];
    else {
      const { top } = columnBlocks(x, z, h, 0, reg, false);
      c = MAP_COLORS[top] ?? [110, 140, 80];
      if (top === B.Grass) { const t = tintAt(x, z, false); c = [c[0] * t[0] * 0.72, c[1] * t[1] * 0.72, c[2] * t[2] * 0.72]; }
      if (reg === 'brambledeep' || (reg === 'starfall' && h < 60)) c = [c[0] * 0.6, c[1] * 0.75, c[2] * 0.6];
    }
    colors.set(c.map((v) => Math.max(0, Math.min(255, v))), (i + j * n) * 3);
  }
  return { heights, colors, n };
}

// ---------------------------------------------------------------- The woods from far off (world/farLand.ts)
/** Blocks a side of a square of far woodland, and how many numbers a tree is (see sumUp). */
export const WOOD = 256;
export const TREE_NUMS = 12;
/** The leaves' own colours, as the paint averages out (linear). */
const LEAF: Record<number, [number, number, number]> = { [B.OakLeaves]: [0.08, 0.216, 0.045], [B.BirchLeaves]: [0.209, 0.347, 0.069], [B.PineLeaves]: [0.034, 0.119, 0.069], [B.AshLeaves]: [0.205,0.33,0.066], [B.CypressLeaves]: [0.032,0.142,0.074], [B.MapleLeaves]: [0.56,0.117,0.01], [B.LarchLeaves]: [0.511,0.311,0.028], [B.YewLeaves]: [0.018,0.066,0.03], [B.SallowLeaves]: [0.243,0.379,0.122] };
/**
 * A grown tree, summed up: x, y, z, half the trunk's width, the foot of the crown and its height, the crown's half
 * width in its lower, middle and upper third, and its colour. Null for a tree with no crown.
 */
export function sumUp(t: { x: number; y: number; z: number; leaves: ArrayLike<number> }, tint: [number, number, number]): number[] | null {
  const L = t.leaves;
  if (!L.length) return null;
  let lo = Infinity, hi = -Infinity;
  const kinds = new Map<number, number>();
  for (let i = 0; i < L.length; i += 4) { lo = Math.min(lo, L[i + 1]); hi = Math.max(hi, L[i + 1] + 1); kinds.set(L[i + 3], (kinds.get(L[i + 3]) ?? 0) + 1); }
  const n = [0, 0, 0], H = hi - lo;
  for (let i = 0; i < L.length; i += 4) n[Math.min(2, Math.floor(((L[i + 1] + 0.5 - lo) / H) * 3))]++;
  // (by how much leaf there is in each third, so a ragged crown isn't drawn as wide as its longest twig)
  const w = n.map((k) => Math.max(0.5, Math.sqrt((k / Math.max(1, H / 3)) * 1.12) / 2));
  const id = [...kinds].sort((a, b) => b[1] - a[1])[0][0], c = LEAF[id], m = MAP_COLORS[id] ?? [110, 120, 80];
  const col = c ? [c[0] * tint[0], c[1] * tint[1], c[2] * tint[2]] : m.map((v) => (v / 255) ** 2.2);
  return [t.x + 0.5, t.y, t.z + 0.5, H > 14 ? 1.2 : 0.42, lo - t.y, H, w[0], w[1], w[2], col[0], col[1], col[2]];
}
/** Every tree in a square of the world as it will stand when its chunk is made, TREE_NUMS numbers each. */
export function generateFarTrees(x0: number, z0: number): Float32Array {
  planned();
  const out: number[] = [], put = new Map<number, number>(), key = (x: number, y: number, z: number) => ((x + 8192) * 32768 + z + 8192) * 512 + y + 64;
  const sink = { get: (x: number, y: number, z: number) => put.get(key(x, y, z)) ?? B.Air, put: (x: number, y: number, z: number, id: number) => { put.set(key(x, y, z), id); } };
  for (let gz = Math.floor(z0 / CELLT); gz * CELLT < z0 + WOOD; gz++) for (let gx = Math.floor(x0 / CELLT); gx * CELLT < x0 + WOOD; gx++) {
    const x = gx * CELLT + Math.floor(hash2(gx, gz, 710) * CELLT), z = gz * CELLT + Math.floor(hash2(gx, gz, 711) * CELLT);
    if (x < x0 || x >= x0 + WOOD || z < z0 || z >= z0 + WOOD) continue;
    const c = treeAt(gx, gz, x, z, heightAt);
    if (!c) continue;
    put.clear();
    const t = growTree(sink, c.kind, x, heightAt(x, z), z, createSeededRandom(c.seed), c.shape), s = sumUp({ x, y: t.y, z, leaves: t.leaves.flat() }, tintAt(x, z, true));
    if (s) out.push(...s);
  }
  return Float32Array.from(out);
}
