import { B, BLOCKS } from './blocks';
import type { Sfx } from '../systems/Audio';

// What each kind of block sounds like underfoot (owner, Christmas 2026: "stepping sounds on different material but not
// overly loud"). Every block that can be stood on is named here once. It used to be a list of the first few dozen, and
// anything built with since then (marble, thin brick, glass, wool, salt, the ship's shell) fell through to grass.
// scripts/groundcheck.ts fails if a new block is left out.

export type Ground = 'grass' | 'leaves' | 'dirt' | 'mud' | 'sand' | 'gravel' | 'snow' | 'stone' | 'tile' | 'wood' | 'metal' | 'glass' | 'soft';

const LISTS: Record<Ground, (keyof typeof B)[]> = {
  grass: ['Grass', 'FlowerGrass', 'Lavender', 'Clover', 'Borage', 'Heather', 'SugarCane', 'Fairway', 'FairwayDark', 'PuttingGreen'],
  leaves: ['OakLeaves', 'BirchLeaves', 'PineLeaves', 'WillowLeaves', 'AshLeaves', 'CypressLeaves', 'MapleLeaves', 'LarchLeaves', 'YewLeaves', 'SallowLeaves'],
  dirt: ['Dirt', 'Farmland', 'Loam', 'Ash', 'Mycelium', 'Clay'],
  mud: ['Peat', 'TarWet', 'RoseBrine', 'Tar'],
  sand: ['Sand', 'RedSand'],
  gravel: ['Gravel', 'Path', 'Spoil', 'SeaGlass', 'Salt', 'SaltCrust', 'Barnacle', 'BoneWall', 'CoralRock'],
  snow: ['Snow', 'SnowGrass'],
  stone: ['Stone', 'Cobble', 'StoneBrick', 'MossyStone', 'MossyCobble', 'DeepStone', 'Basalt', 'ColumnBasalt', 'CopperOre', 'TinOre', 'SilverOre', 'IronOre', 'CobaltOre', 'WolframOre', 'SkyIronOre', 'BlueIronOre', 'Depleted', 'TerraOrange', 'TerraCream', 'TerraBrown', 'Emberstone', 'Blackstone', 'Whitestone', 'RedBrick', 'ThinBrick', 'BrickPave', 'Sandstone', 'Flagstone', 'CarvedStone', 'Granite', 'GraniteWall', 'LimeRubble', 'Prismarine', 'PrismarineBricks', 'DarkPrismarine', 'Ashlar', 'LotStone', 'ScalePrint', 'Limestone', 'BandedLime', 'PickedStone', 'DoveHoles', 'SootStone', 'OchreBeasts', 'Fresco', 'Scrawl', 'CoralRed', 'CoralGold', 'WhaleBone', 'Scute', 'ScuteSeam',
    'Plaster', 'OchrePlaster', 'RosePlaster', 'BluePlaster', 'MintPlaster', 'LilacPlaster', 'PeachPlaster', 'FlamingoPlaster', 'Lime'],
  tile: ['Marble', 'Fluted', 'Travertine', 'Mosaic', 'Terrazzo', 'Millefiori', 'ShipShell', 'ShipRib', 'LitShell', 'RollShell', 'Abalone', 'LitAbalone', 'MotherOfPearl'],
  wood: ['Planks', 'DarkPlanks', 'Timber', 'Floorboards', 'OakLog', 'BirchLog', 'PineLog', 'AshLog', 'CypressLog', 'MapleLog', 'LarchLog', 'YewLog', 'SallowLog', 'LogWall', 'TarBoard', 'Bamboo', 'Wicker', 'WornBough', 'WillowBark', 'CarvedBark', 'KingRoot', 'Bookshelf', 'Barrier'],
  metal: ['Brass', 'Copper', 'PipeIron', 'Bars'],
  glass: ['Glass', 'Window', 'Ice', 'Crystal', 'GreenSeam', 'Glowstone', 'NeonPink', 'NeonCyan', 'BottleGreen', 'BottleAmber', 'ThickGlass', 'Stained', 'AmberPane'],
  soft: ['Thatch', 'Hay', 'Wool', 'SaltSacks', 'Hide', 'Honeycomb', 'Glowcap', 'MushStem', 'CapBrown', 'CapInk', 'CapRed', 'CapGlow', 'Gills'],
};
const ON: (Ground | undefined)[] = [];
for (const g of Object.keys(LISTS) as Ground[]) for (const k of LISTS[g]) ON[B[k] as unknown as number] = g;

const SOUND: Record<Ground, Sfx> = { grass: 'stepGrass', leaves: 'stepLeaves', dirt: 'stepDirt', mud: 'stepMud', sand: 'stepSand', gravel: 'stepGravel', snow: 'stepSnow', stone: 'stepStone', tile: 'stepTile', wood: 'stepWood', metal: 'stepMetal', glass: 'stepGlass', soft: 'stepSoft' };

/** A foot on this block. */
export const stepOn = (id: number): Sfx => SOUND[ON[id] ?? 'stone'];
/** Ground a hoof thuds on instead of ringing. */
const GIVES = new Set<Sfx>(['stepGrass', 'stepLeaves', 'stepDirt', 'stepMud', 'stepSand', 'stepSnow', 'stepSoft', 'stepWater']);
export const gives = (s: Sfx): boolean => GIVES.has(s);

/** Solid blocks nobody has said the sound of (for the check). */
export const unheard = (): string[] => BLOCKS.flatMap((b, id) => (b?.solid && !ON[id] ? [b.name] : []));
