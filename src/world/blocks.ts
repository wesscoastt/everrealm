// Block registry. Tile indices refer to layers in the procedural texture array.

export enum T {
  GrassTop, GrassSide, Dirt, Stone, Cobble, Sand, Gravel, Snow,
  OakLog, LogTop, OakLeaves, Planks, DarkPlanks, Plaster, StoneBrick, Path,
  CopperOre, TinOre, SilverOre, Depleted, BirchLog, BirchLeaves, PineLeaves, Clay,
  MossyStone, Window, Thatch, Farmland, HayTop, HaySide, MossyCobble, SnowSide,
  DeepStone, PineLog, Timber, Glowcap, RoofRed,
  RedSand, TerraOrange, TerraCream, TerraBrown, IronOre, Crystal, Ice, Loam, Basalt,
  MyceliumTop, MyceliumSide, MushStem, StemTop, CapBrown, CapInk, CapRed, Gills, CapGlow,
  // Kell: the Kilnfolk's brass and copper plate, the volcano's ash and its ember rock
  Brass, Copper, Ash, Emberstone,
  // Morrow: the white stone that lifts, worked smooth, and the black that holds it down
  Whitestone, Blackstone,
  // Towns: brick, honey sandstone, flagstones, brick paving, a carved frieze, and lime washed in colour
  RedBrick, Sandstone, Flagstone, BrickPave, CarvedStone, OchrePlaster, RosePlaster, BluePlaster,
  // The wilds: a meadow in flower, granite, peat
  FlowerGrass, Granite, Peat,
  // King Shep's statue: sheep's wool, off-white and curled
  Wool,
  // Verandah (the owner's Minecraft town, world/mcland.ts): clear glass, iron bars, a bookcase, glowstone
  Glass, Bars, Bookshelf, Glowstone,
  // Bamboo planks, pale gold (a Verandah house of bamboo, the side-slab add-on)
  Bamboo,
  // Viking City (docs/VIKING_CITY.md): its four washes, mint, lilac, peach and flamingo; neon tubes, pink and blue, that
  // light up after dark; and terrazzo, chips of stone in a pale floor
  MintPlaster, LilacPlaster, PeachPlaster, FlamingoPlaster, NeonPink, NeonCyan, Terrazzo,
  // Ostra (docs/SERRA_CITIES.md): marble with a grey vein, a fluted column drum, dressed white ashlar for the terraces
  Marble, FlutedSide, Ashlar, Lime,
  // Gammer, the great turtle (docs/GAMMER.md): her shell's horn plates, the dark seams between them, the barnacle
  // crust along her rim and flanks, and her hide
  Scute, ScuteSeam, Barnacle, Hide,
  // Ostra's Lot Stone: a marble face cut with rows of slots, a citizen's bronze name-tile in most of them
  LotFace,
  // Quarry spoil: broken white limestone tipped loose, the waste of the Menos quarry on Ostra's Point
  Spoil,
  // Verrum: the Dominion thin brick and travertine
  ThinBrick,
  Travertine,
  Mosaic,
  Floorboards,
  // The Long Quiet, the Far Folk's ship (docs/CONTINENT3.md "The elves"): its pale shell, its ribs, and the shell with
  // light running through it
  ShipShell, ShipRib, LitShell, RollShell, PipeIron,
  // The Sallow Wood (Act VII): the great willows' silver-green bark, and the same bark with the Sallows' words cut in it and
  // grown over at the edges (content/actSevenE.ts, world/sallowDoor.ts)
  WillowBark, CarvedBark,
  // Sugar cane, standing in its rows (the Long Row, world/longRow.ts)
  SugarCane,
  // The Pitch: tar with a crust on it that will hold you, and the same where it is still wet and slowly turning over
  Tar, TarWet,
  // Rock that lay soft and hot against the Old Mother for three hundred years and set with the print of her scales in it
  ScalePrint,
  // Star crystal that lay in her heat till it turned: green right through, and it makes things grow
  GreenSeam,
  // Perch (world/perch.ts): green withies woven tight and left to grow, and the top of a limb worn flat by four hundred years of feet
  Wicker, WornBough, WillowLeaves,
  // The Shelves (world/kleft.ts): raw limestone, weathered in the bed; a harder yellow bed of it, full of shells; the same rock
  // cut by hand, every stroke of the pick still in it; and a wall of holes for doves
  Limestone, BandedLime, PickedStone, DoveHoles, SootStone,
  // Cullet (world/cullet.ts): walls built of bottles that went wrong, ends out, green or amber; a beach of broken glass the sea has
  // rubbed smooth; and basalt that cooled in columns, six-sided on top
  BottleGreen, BottleAmber, SeaGlass, BasaltTop, BasaltSide, ThickGlass,
  // The Lazaret's Airing Hall (world/lazaret.ts): limewash with four hundred years of sailors' drawings on it, in red ochre
  Scrawl,
  // Murra (world/murra.ts): a floor of flowers cut from glass rod, and a wall of coloured panes
  Millefiori, Stained,
  // Salt Holm (world/saltHolm.ts): heaped salt, a pan dried to a crust, brine the week it goes pink, and sacks of it
  Salt, SaltCrust, RoseBrine, SaltSacks,
  // Corrie (world/corrie.ts): heather on the hill, and whalebone
  Heather, WhaleBone,
  // The Brother's Isle (world/brotherIsle.ts): three flowers in drills, comb, and amber glass
  Lavender, Clover, Borage, Honeycomb, AmberPane,
  // Tor Ama (world/torAma.ts): coral, alive and cut for building, and the inside of a shell
  CoralRed, CoralGold, CoralRock, MotherOfPearl,
  // Serra's dungeons: a wall the monks painted with fish (world/drownedAbbey.ts), and one built of bones (world/boneGallery.ts);
  // and a king's gold with a root grown round it (world/kingsRoot.ts)
  Fresco, BoneWall, KingRoot,
  // The Painted Cave (world/serraDelves.ts): limestone with somebody's hunt on it, in ochre and soot
  OchreBeasts,
  // The counties' own ways of building (world/vernacular.ts): squared logs laid flat with moss between, for the snow; boards
  // black with tar, for the wet; coursed moor granite with the lichen on it; and field stone under four hundred coats of limewash
  LogWall, TarBoard, GraniteWall, LimeRubble,
  // The Long Quiet’s keel, ribs and crest: dark shell, polished, blue going to green and violet as you walk past; and the same with her light in it
  Abalone, LitAbalone,
  // The far countries' own woods and ores (data/woodsAndOres.ts): bark, leaf and seam
  AshLog, AshLeaves, CypressLog, CypressLeaves, MapleLog, MapleLeaves, LarchLog, LarchLeaves, YewLog, YewLeaves, SallowLog, SallowLeaves,
  CobaltOre, WolframOre, SkyIronOre, BlueIronOre,
  // Old Money’s golf course (world/oldMoney.ts): grass mown one way, grass mown the other, and grass that’s been ironed
  Fairway, FairwayDark, PuttingGreen,
  Count,
}

export enum B {
  Air = 0,
  Grass, Dirt, Stone, Cobble, Sand, Gravel, Snow,
  OakLog, OakLeaves, Planks, DarkPlanks, Plaster, StoneBrick, Path,
  CopperOre, TinOre, SilverOre, Depleted,
  BirchLog, BirchLeaves, PineLog, PineLeaves, Clay, MossyStone,
  Window, Thatch, Farmland, Hay, MossyCobble, DeepStone, Timber, Glowcap,
  Water, Barrier, SnowGrass,
  RedSand, TerraOrange, TerraCream, TerraBrown, IronOre, Crystal, Ice, Loam, Basalt,
  // Inkholm: the mushroom isle's ground, and its giant mushrooms' stems, caps and gills
  Mycelium, MushStem, CapBrown, CapInk, CapRed, Gills, CapGlow,
  // Kell (the clockwork isle): riveted brass and verdigris copper plate, black ash, rock with live cracks
  Brass, Copper, Ash, Emberstone,
  // Morrow (the second continent): dressed white crystal-stone, and the black keystone that holds it
  Whitestone, Blackstone,
  // Towns: red brick, honey sandstone ashlar, big paving flags, brick laid in a basket weave, a carved
  // frieze for a cornice or a string course, and plaster limewashed ochre, Suffolk pink and pale blue
  RedBrick, Sandstone, Flagstone, BrickPave, CarvedStone, OchrePlaster, RosePlaster, BluePlaster,
  // The wilds: grass full of flowers, speckled granite on the high ground, black peat on the moor
  FlowerGrass, Granite, Peat,
  Wool,
  // Verandah's: clear glass and iron bars you see through, a bookcase, glowstone that lights a street
  Glass, Bars, Bookshelf, Glowstone,
  // Bamboo planks, pale gold (a Verandah house of bamboo, the side-slab add-on)
  Bamboo,
  // Prismarine, its bricks and the dark kind (the trident on Verandah's green, owner 2026-11-19): teal stone
  Prismarine, PrismarineBricks, DarkPrismarine,
  // Viking City's washes, its neon, and its terrazzo floors
  MintPlaster, LilacPlaster, PeachPlaster, FlamingoPlaster, NeonPink, NeonCyan, Terrazzo,
  // Ostra's: marble, a fluted column drum (marble on its ends), the dressed white ashlar of its terrace walls, and the
  // lime its houses are washed in
  Marble, Fluted, Ashlar, Lime,
  // Gammer's shell, its seams, the barnacles on it, and her hide (docs/GAMMER.md)
  Scute, ScuteSeam, Barnacle, Hide,
  // Ostra's Lot Stone, the slab in the Lot hall with a slot for every citizen's name-tile (docs/SERRA_CITIES.md)
  LotStone,
  // The Menos quarry's spoil, white down the Point's cliff and over the sponge beds (Sponge and Salt)
  Spoil,
  // Verrum's: the Dominion's thin red brick in deep mortar beds, and the pale pitted travertine it faces and paves with
  ThinBrick,
  Travertine,
  // Verrum's great houses: a floor of black and white tesserae
  Mosaic,
  // Verrum's upper floors: wide boards on beams, pale with lime where the plaster's been swept
  Floorboards,
  // The Long Quiet's: a hull like the inside of a shell, nacre-pale; the ribs that stand out of it; and the shell where
  // light moves through it like water (the voxel shader runs it: world/materials.ts)
  ShipShell, ShipRib, LitShell, RollShell, PipeIron,
  // The Sallow Wood (Act VII): the great willows' silver-green bark, and the same bark with the Sallows' words cut in it and
  // grown over at the edges (content/actSevenE.ts, world/sallowDoor.ts)
  WillowBark, CarvedBark,
  // Sugar cane, standing in its rows (the Long Row, world/longRow.ts)
  SugarCane,
  // The Pitch: tar with a crust on it that will hold you, and the same where it is still wet and slowly turning over
  Tar, TarWet,
  // Rock that lay soft and hot against the Old Mother for three hundred years and set with the print of her scales in it
  ScalePrint,
  // Star crystal that lay in her heat till it turned: green right through, and it makes things grow
  GreenSeam,
  // Perch (world/perch.ts): green withies woven tight and left to grow, and the top of a limb worn flat by four hundred years of feet
  Wicker, WornBough, WillowLeaves,
  // The Shelves (world/kleft.ts): raw limestone, weathered in the bed; a harder yellow bed of it, full of shells; the same rock
  // cut by hand, every stroke of the pick still in it; and a wall of holes for doves
  Limestone, BandedLime, PickedStone, DoveHoles, SootStone,
  // Cullet (world/cullet.ts): walls built of bottles that went wrong, ends out, green or amber; a beach of broken glass the sea has
  // rubbed smooth; and basalt that cooled in columns, six-sided on top
  BottleGreen, BottleAmber, SeaGlass, ColumnBasalt, ThickGlass,
  // The Lazaret's Airing Hall (world/lazaret.ts): limewash with four hundred years of sailors' drawings on it, in red ochre
  Scrawl,
  // Murra (world/murra.ts): a floor of flowers cut from glass rod, and a wall of coloured panes
  Millefiori, Stained,
  // Salt Holm (world/saltHolm.ts): heaped salt, a pan dried to a crust, brine the week it goes pink, and sacks of it
  Salt, SaltCrust, RoseBrine, SaltSacks,
  // Corrie (world/corrie.ts): heather on the hill, and whalebone
  Heather, WhaleBone,
  // The Brother's Isle (world/brotherIsle.ts): three flowers in drills, comb, and amber glass
  Lavender, Clover, Borage, Honeycomb, AmberPane,
  // Tor Ama (world/torAma.ts): coral, alive and cut for building, and the inside of a shell
  CoralRed, CoralGold, CoralRock, MotherOfPearl,
  // Serra's dungeons: a wall the monks painted with fish (world/drownedAbbey.ts), and one built of bones (world/boneGallery.ts);
  // and a king's gold with a root grown round it (world/kingsRoot.ts)
  Fresco, BoneWall, KingRoot,
  // The Painted Cave (world/serraDelves.ts): limestone with somebody's hunt on it, in ochre and soot
  OchreBeasts,
  // The counties' own ways of building (world/vernacular.ts): squared logs laid flat with moss between, for the snow; boards
  // black with tar, for the wet; coursed moor granite with the lichen on it; and field stone under four hundred coats of limewash
  LogWall, TarBoard, GraniteWall, LimeRubble,
  // The Long Quiet’s keel, ribs and crest: dark shell, polished, blue going to green and violet as you walk past; and the same with her light in it
  Abalone, LitAbalone,
  // The far countries' own woods and ores (data/woodsAndOres.ts): bark, leaf and seam
  AshLog, AshLeaves, CypressLog, CypressLeaves, MapleLog, MapleLeaves, LarchLog, LarchLeaves, YewLog, YewLeaves, SallowLog, SallowLeaves,
  CobaltOre, WolframOre, SkyIronOre, BlueIronOre,
  // Old Money’s golf course (world/oldMoney.ts): grass mown one way, grass mown the other, and grass that’s been ironed
  Fairway, FairwayDark, PuttingGreen,
  Count,
}

export interface BlockDef {
  name: string;
  top: number;
  side: number;
  bottom: number;
  solid: boolean;
  /** Rendered but neighbours still draw faces against it (leaves, glass). */
  seeThrough?: boolean;
  invisible?: boolean;
  /** Base tint multiplier (r,g,b) applied as vertex colour. */
  tint?: [number, number, number];
  /** Amount of per-block brightness jitter. */
  jitter?: number;
  emissive?: number;
}

const D = (name: string, top: number, side = top, bottom = side, extra: Partial<BlockDef> = {}): BlockDef => ({
  name, top, side, bottom, solid: true, jitter: 0.06, ...extra,
});

export const BLOCKS: BlockDef[] = [];
BLOCKS[B.Air] = { name: 'air', top: 0, side: 0, bottom: 0, solid: false, invisible: true };
BLOCKS[B.Grass] = D('grass', T.GrassTop, T.GrassSide, T.Dirt, { jitter: 0.05 });
BLOCKS[B.Dirt] = D('dirt', T.Dirt);
BLOCKS[B.Stone] = D('stone', T.Stone);
BLOCKS[B.Cobble] = D('cobblestone', T.Cobble);
BLOCKS[B.Sand] = D('sand', T.Sand, T.Sand, T.Sand, { jitter: 0.03 });
BLOCKS[B.Gravel] = D('gravel', T.Gravel);
BLOCKS[B.Snow] = D('snow', T.Snow, T.Snow, T.Snow, { jitter: 0.02 });
BLOCKS[B.OakLog] = D('oak log', T.LogTop, T.OakLog, T.LogTop);
BLOCKS[B.OakLeaves] = D('oak leaves', T.OakLeaves, T.OakLeaves, T.OakLeaves, { seeThrough: true, jitter: 0.12 });
BLOCKS[B.Planks] = D('planks', T.Planks);
BLOCKS[B.DarkPlanks] = D('dark planks', T.DarkPlanks);
BLOCKS[B.Plaster] = D('plaster', T.Plaster, T.Plaster, T.Plaster, { jitter: 0.025 });
BLOCKS[B.StoneBrick] = D('stone brick', T.StoneBrick);
BLOCKS[B.Path] = D('path', T.Path, T.Dirt, T.Dirt, { jitter: 0.05 });
BLOCKS[B.CopperOre] = D('copper ore', T.CopperOre, T.CopperOre, T.CopperOre, { jitter: 0.02 });
BLOCKS[B.TinOre] = D('tin ore', T.TinOre, T.TinOre, T.TinOre, { jitter: 0.02 });
BLOCKS[B.SilverOre] = D('silver ore', T.SilverOre, T.SilverOre, T.SilverOre, { jitter: 0.02, emissive: 0.25 });
BLOCKS[B.Depleted] = D('worked rock', T.Depleted);
BLOCKS[B.BirchLog] = D('birch log', T.LogTop, T.BirchLog, T.LogTop);
BLOCKS[B.BirchLeaves] = D('birch leaves', T.BirchLeaves, T.BirchLeaves, T.BirchLeaves, { seeThrough: true, jitter: 0.1 });
BLOCKS[B.PineLog] = D('pine log', T.LogTop, T.PineLog, T.LogTop);
BLOCKS[B.PineLeaves] = D('pine needles', T.PineLeaves, T.PineLeaves, T.PineLeaves, { seeThrough: true, jitter: 0.08 });
BLOCKS[B.Clay] = D('clay', T.Clay);
BLOCKS[B.MossyStone] = D('mossy stone', T.MossyStone);
BLOCKS[B.Window] = D('window', T.Planks, T.Window, T.Planks, { jitter: 0, emissive: 1 });
BLOCKS[B.Thatch] = D('thatch', T.Thatch);
BLOCKS[B.Farmland] = D('farmland', T.Farmland, T.Dirt, T.Dirt);
BLOCKS[B.Hay] = D('hay', T.HayTop, T.HaySide, T.HayTop);
BLOCKS[B.MossyCobble] = D('mossy cobble', T.MossyCobble);
BLOCKS[B.DeepStone] = D('deep stone', T.DeepStone);
BLOCKS[B.Timber] = D('timber', T.Timber);
BLOCKS[B.Glowcap] = D('glowcap', T.Glowcap, T.Glowcap, T.Glowcap, { emissive: 0.7 });
BLOCKS[B.Water] = { name: 'water', top: 0, side: 0, bottom: 0, solid: false, invisible: true };
BLOCKS[B.Barrier] = { name: 'barrier', top: 0, side: 0, bottom: 0, solid: true, invisible: true };
BLOCKS[B.SnowGrass] = D('snowy grass', T.Snow, T.SnowSide, T.Dirt);
BLOCKS[B.RedSand] = D('red sand', T.RedSand, T.RedSand, T.RedSand, { jitter: 0.04 });
BLOCKS[B.TerraOrange] = D('orange clay', T.TerraOrange, T.TerraOrange, T.TerraOrange, { jitter: 0.03 });
BLOCKS[B.TerraCream] = D('pale clay', T.TerraCream, T.TerraCream, T.TerraCream, { jitter: 0.03 });
BLOCKS[B.TerraBrown] = D('brown clay', T.TerraBrown, T.TerraBrown, T.TerraBrown, { jitter: 0.03 });
BLOCKS[B.IronOre] = D('iron ore', T.IronOre, T.IronOre, T.IronOre, { jitter: 0.02 });
BLOCKS[B.Crystal] = D('star crystal', T.Crystal, T.Crystal, T.Crystal, { jitter: 0, emissive: 1 });
BLOCKS[B.Ice] = D('ice', T.Ice, T.Ice, T.Ice, { jitter: 0.02 });
BLOCKS[B.Loam] = D('forest loam', T.Loam, T.Dirt, T.Dirt, { jitter: 0.05 });
BLOCKS[B.Basalt] = D('basalt', T.Basalt, T.Basalt, T.Basalt);
BLOCKS[B.Mycelium] = D('mycelium', T.MyceliumTop, T.MyceliumSide, T.Dirt, { jitter: 0.05 });
BLOCKS[B.MushStem] = D('mushroom stem', T.StemTop, T.MushStem, T.StemTop, { jitter: 0.03 });
BLOCKS[B.CapBrown] = D('mushroom cap', T.CapBrown, T.CapBrown, T.Gills, { jitter: 0.05 });
BLOCKS[B.CapInk] = D('ink cap', T.CapInk, T.CapInk, T.CapInk, { jitter: 0.04 });
BLOCKS[B.CapRed] = D('red cap', T.CapRed, T.CapRed, T.Gills, { jitter: 0.04 });
BLOCKS[B.Gills] = D('gills', T.Gills, T.Gills, T.Gills, { jitter: 0.03 });
BLOCKS[B.CapGlow] = D('lantern cap', T.CapGlow, T.CapGlow, T.Gills, { jitter: 0.03, emissive: 0.9 });
BLOCKS[B.Brass] = D('brass plate', T.Brass, T.Brass, T.Brass, { jitter: 0.02 });
BLOCKS[B.Copper] = D('copper plate', T.Copper, T.Copper, T.Copper, { jitter: 0.03 });
BLOCKS[B.Ash] = D('ash', T.Ash, T.Ash, T.Ash, { jitter: 0.05 });
BLOCKS[B.Emberstone] = D('ember rock', T.Emberstone, T.Emberstone, T.Emberstone, { jitter: 0.03, emissive: 1 });
BLOCKS[B.Whitestone] = D('whitestone', T.Whitestone, T.Whitestone, T.Whitestone, { jitter: 0.03 });
BLOCKS[B.Blackstone] = D('blackstone', T.Blackstone, T.Blackstone, T.Blackstone, { jitter: 0.02 });
BLOCKS[B.RedBrick] = D('red brick', T.RedBrick, T.RedBrick, T.RedBrick, { jitter: 0.04 });
BLOCKS[B.Sandstone] = D('sandstone', T.Sandstone, T.Sandstone, T.Sandstone, { jitter: 0.04 });
BLOCKS[B.Flagstone] = D('flagstones', T.Flagstone, T.Sandstone, T.Sandstone, { jitter: 0.05 });
BLOCKS[B.BrickPave] = D('brick paving', T.BrickPave, T.RedBrick, T.RedBrick, { jitter: 0.04 });
BLOCKS[B.CarvedStone] = D('carved stone', T.Sandstone, T.CarvedStone, T.Sandstone, { jitter: 0.02 });
BLOCKS[B.OchrePlaster] = D('ochre limewash', T.OchrePlaster, T.OchrePlaster, T.OchrePlaster, { jitter: 0.025 });
BLOCKS[B.RosePlaster] = D('pink limewash', T.RosePlaster, T.RosePlaster, T.RosePlaster, { jitter: 0.025 });
BLOCKS[B.Wool] = D('wool', T.Wool, T.Wool, T.Wool, { jitter: 0.03 });
BLOCKS[B.Glass] = D('glass', T.Glass, T.Glass, T.Glass, { seeThrough: true, jitter: 0 });
BLOCKS[B.Bars] = D('iron bars', T.Bars, T.Bars, T.Bars, { seeThrough: true, jitter: 0 });
BLOCKS[B.Bookshelf] = D('bookshelf', T.Planks, T.Bookshelf, T.Planks, { jitter: 0.02 });
BLOCKS[B.Glowstone] = D('glowstone', T.Glowstone, T.Glowstone, T.Glowstone, { emissive: 1, jitter: 0 });
BLOCKS[B.Bamboo] = D('bamboo planks', T.Bamboo, T.Bamboo, T.Bamboo);
BLOCKS[B.Prismarine] = D('prismarine', T.Stone, T.Stone, T.Stone, { tint: [0.5, 0.92, 0.84], jitter: 0.08 });
BLOCKS[B.PrismarineBricks] = D('prismarine bricks', T.StoneBrick, T.StoneBrick, T.StoneBrick, { tint: [0.56, 0.96, 0.88], jitter: 0.04 });
BLOCKS[B.DarkPrismarine] = D('dark prismarine', T.StoneBrick, T.StoneBrick, T.StoneBrick, { tint: [0.26, 0.5, 0.44], jitter: 0.04 });
BLOCKS[B.BluePlaster] = D('blue limewash', T.BluePlaster, T.BluePlaster, T.BluePlaster, { jitter: 0.025 });
BLOCKS[B.MintPlaster] = D('mint wash', T.MintPlaster, T.MintPlaster, T.MintPlaster, { jitter: 0.02 });
BLOCKS[B.LilacPlaster] = D('lilac wash', T.LilacPlaster, T.LilacPlaster, T.LilacPlaster, { jitter: 0.02 });
BLOCKS[B.PeachPlaster] = D('peach wash', T.PeachPlaster, T.PeachPlaster, T.PeachPlaster, { jitter: 0.02 });
BLOCKS[B.FlamingoPlaster] = D('flamingo wash', T.FlamingoPlaster, T.FlamingoPlaster, T.FlamingoPlaster, { jitter: 0.02 });
BLOCKS[B.NeonPink] = D('pink neon', T.NeonPink, T.NeonPink, T.NeonPink, { jitter: 0 });
BLOCKS[B.NeonCyan] = D('blue neon', T.NeonCyan, T.NeonCyan, T.NeonCyan, { jitter: 0 });
BLOCKS[B.Terrazzo] = D('terrazzo', T.Terrazzo, T.Terrazzo, T.Terrazzo, { jitter: 0.02 });
BLOCKS[B.Marble] = D('marble', T.Marble, T.Marble, T.Marble, { jitter: 0.015 });
BLOCKS[B.Fluted] = D('fluted column', T.Marble, T.FlutedSide, T.Marble, { jitter: 0 });
BLOCKS[B.Ashlar] = D('white ashlar', T.Ashlar, T.Ashlar, T.Ashlar, { jitter: 0.02 });
BLOCKS[B.Lime] = D('limewash', T.Lime, T.Lime, T.Lime, { jitter: 0.02 });
BLOCKS[B.Scute] = D('turtle shell', T.Scute, T.Scute, T.Scute, { jitter: 0.05 });
BLOCKS[B.ScuteSeam] = D('shell seam', T.ScuteSeam, T.ScuteSeam, T.ScuteSeam, { jitter: 0.04 });
BLOCKS[B.Barnacle] = D('barnacles', T.Barnacle, T.Barnacle, T.Barnacle, { jitter: 0.06 });
BLOCKS[B.Hide] = D('turtle hide', T.Hide, T.Hide, T.Hide, { jitter: 0.04 });
BLOCKS[B.LotStone] = D('lot stone', T.Marble, T.LotFace, T.Marble, { jitter: 0 });
BLOCKS[B.Spoil] = D('quarry spoil', T.Spoil);
BLOCKS[B.ThinBrick] = D('thin brick', T.ThinBrick);
BLOCKS[B.Travertine] = D('travertine', T.Travertine);
BLOCKS[B.Mosaic] = D('mosaic', T.Mosaic);
BLOCKS[B.Floorboards] = D('floorboards', T.Floorboards);
BLOCKS[B.ShipShell] = D('ship shell', T.ShipShell, T.ShipShell, T.ShipShell, { jitter: 0.02 });
BLOCKS[B.ShipRib] = D('ship rib', T.ShipRib, T.ShipRib, T.ShipRib, { jitter: 0.03 });
BLOCKS[B.Abalone] = D('dark shell', T.Abalone, T.Abalone, T.Abalone, { jitter: 0.02 });
BLOCKS[B.LitAbalone] = D('lit dark shell', T.LitAbalone, T.LitAbalone, T.LitAbalone, { jitter: 0 });
BLOCKS[B.LitShell] = D('lit shell', T.LitShell, T.LitShell, T.LitShell, { jitter: 0 });
BLOCKS[B.RollShell] = D('roll shell', T.RollShell, T.RollShell, T.RollShell, { jitter: 0 });
BLOCKS[B.PipeIron] = D('pipe iron', T.PipeIron, T.PipeIron, T.PipeIron, { jitter: 0.03 });
BLOCKS[B.Tar] = D('tar', T.Tar, T.Tar, T.Tar, { jitter: 0.03 });
BLOCKS[B.TarWet] = D('wet tar', T.TarWet, T.TarWet, T.TarWet, { jitter: 0 });
BLOCKS[B.ScalePrint] = D('printed rock', T.ScalePrint, T.ScalePrint, T.ScalePrint, { jitter: 0.03 });
BLOCKS[B.GreenSeam] = D('green crystal', T.GreenSeam, T.GreenSeam, T.GreenSeam, { jitter: 0.02, emissive: 0.75 });
BLOCKS[B.WillowLeaves] = D('willow leaves', T.WillowLeaves, T.WillowLeaves, T.WillowLeaves, { seeThrough: true, jitter: 0.1 });
BLOCKS[B.Limestone] = D('limestone', T.Limestone, T.Limestone, T.Limestone, { jitter: 0.04 });
BLOCKS[B.BandedLime] = D('shell limestone', T.Limestone, T.BandedLime, T.Limestone, { jitter: 0.04 });
BLOCKS[B.PickedStone] = D('picked stone', T.PickedStone, T.PickedStone, T.PickedStone, { jitter: 0.03 });
BLOCKS[B.BottleGreen] = D('bottle wall', T.BottleGreen, T.BottleGreen, T.BottleGreen, { jitter: 0.03, emissive: 0.55 });
BLOCKS[B.BottleAmber] = D('amber bottle wall', T.BottleAmber, T.BottleAmber, T.BottleAmber, { jitter: 0.03, emissive: 0.55 });
BLOCKS[B.SeaGlass] = D('sea glass', T.SeaGlass, T.SeaGlass, T.SeaGlass, { jitter: 0.04 });
BLOCKS[B.CoralRed] = D('red coral', T.CoralRed, T.CoralRed, T.CoralRed, { jitter: 0.05 });
BLOCKS[B.CoralGold] = D('gold coral', T.CoralGold, T.CoralGold, T.CoralGold, { jitter: 0.05 });
BLOCKS[B.CoralRock] = D('coral rock', T.CoralRock, T.CoralRock, T.CoralRock, { jitter: 0.03 });
BLOCKS[B.OchreBeasts] = D('painted rock', T.Limestone, T.OchreBeasts, T.Limestone, { jitter: 0.03 });
BLOCKS[B.Fresco] = D('painted wall', T.Fresco, T.Fresco, T.Lime, { jitter: 0.03 });
BLOCKS[B.BoneWall] = D('bone wall', T.WhaleBone, T.BoneWall, T.WhaleBone, { jitter: 0.04 });
BLOCKS[B.KingRoot] = D('king’s root', T.KingRoot, T.KingRoot, T.KingRoot, { jitter: 0.04 });
BLOCKS[B.MotherOfPearl] = D('mother of pearl', T.MotherOfPearl, T.MotherOfPearl, T.MotherOfPearl, { jitter: 0.02 });
BLOCKS[B.Lavender] = D('lavender', T.Lavender, T.Dirt, T.Dirt, { jitter: 0.04 });
BLOCKS[B.Fairway] = D('mown grass', T.Fairway, T.Fairway, T.Dirt, { jitter: 0.02 });
BLOCKS[B.FairwayDark] = D('mown grass', T.FairwayDark, T.FairwayDark, T.Dirt, { jitter: 0.02 });
BLOCKS[B.PuttingGreen] = D('putting green', T.PuttingGreen, T.Dirt, T.Dirt, { jitter: 0.01 });
BLOCKS[B.Clover] = D('clover', T.Clover, T.Dirt, T.Dirt, { jitter: 0.04 });
BLOCKS[B.Borage] = D('borage', T.Borage, T.Dirt, T.Dirt, { jitter: 0.04 });
BLOCKS[B.Honeycomb] = D('honeycomb', T.Honeycomb, T.Honeycomb, T.Honeycomb, { jitter: 0.02 });
BLOCKS[B.AmberPane] = D('amber glass', T.AmberPane, T.AmberPane, T.AmberPane, { jitter: 0, emissive: 0.4 });
BLOCKS[B.Heather] = D('heather', T.Heather, T.Dirt, T.Dirt, { jitter: 0.05 });
BLOCKS[B.WhaleBone] = D('whalebone', T.WhaleBone, T.WhaleBone, T.WhaleBone, { jitter: 0.03 });
BLOCKS[B.Salt] = D('salt', T.Salt, T.Salt, T.Salt, { jitter: 0.02 });
BLOCKS[B.SaltCrust] = D('salt crust', T.SaltCrust, T.Salt, T.Salt, { jitter: 0.02 });
BLOCKS[B.RoseBrine] = D('pink brine', T.RoseBrine, T.RoseBrine, T.RoseBrine, { jitter: 0.015 });
BLOCKS[B.SaltSacks] = D('sacks of salt', T.SaltSacks, T.SaltSacks, T.SaltSacks, { jitter: 0.04 });
BLOCKS[B.Millefiori] = D('glass-flower floor', T.Millefiori, T.Millefiori, T.Millefiori, { jitter: 0.02 });
BLOCKS[B.Stained] = D('coloured glass', T.Stained, T.Stained, T.Stained, { jitter: 0, emissive: 0.4 });
BLOCKS[B.Scrawl] = D('drawn-on wall', T.Scrawl, T.Scrawl, T.Lime, { jitter: 0.04 });
BLOCKS[B.ThickGlass] = D('thick glass', T.ThickGlass, T.ThickGlass, T.ThickGlass, { jitter: 0, emissive: 0.3 });
BLOCKS[B.ColumnBasalt] = D('column basalt', T.BasaltTop, T.BasaltSide, T.BasaltTop, { jitter: 0.09 });
BLOCKS[B.SootStone] = D('sooted rock', T.SootStone, T.SootStone, T.SootStone, { jitter: 0.06 });
BLOCKS[B.DoveHoles] = D('dove holes', T.PickedStone, T.DoveHoles, T.PickedStone);
BLOCKS[B.Wicker] = D('wicker', T.Wicker, T.Wicker, T.Wicker, { jitter: 0.05 });
BLOCKS[B.WornBough] = D('worn bough', T.WornBough, T.WillowBark, T.WillowBark, { jitter: 0.04 });
BLOCKS[B.SugarCane] = D('sugar cane', T.SugarCane, T.SugarCane, T.SugarCane, { seeThrough: true, jitter: 0.1 });
BLOCKS[B.WillowBark] = D('willow bark', T.WillowBark, T.WillowBark, T.WillowBark, { jitter: 0.04 });
BLOCKS[B.CarvedBark] = D('carved bark', T.WillowBark, T.CarvedBark, T.WillowBark);
BLOCKS[B.FlowerGrass] = D('meadow', T.FlowerGrass, T.GrassSide, T.Dirt, { jitter: 0.05 });
BLOCKS[B.Granite] = D('granite', T.Granite, T.Granite, T.Granite, { jitter: 0.04 });
BLOCKS[B.LogWall] = D('log wall', T.LogWall, T.LogWall, T.LogWall, { jitter: 0.05 });
BLOCKS[B.TarBoard] = D('tarred boards', T.TarBoard, T.TarBoard, T.TarBoard, { jitter: 0.05 });
BLOCKS[B.GraniteWall] = D('granite wall', T.GraniteWall, T.GraniteWall, T.GraniteWall, { jitter: 0.05 });
BLOCKS[B.LimeRubble] = D('limewashed stone', T.LimeRubble, T.LimeRubble, T.LimeRubble, { jitter: 0.03 });
BLOCKS[B.Peat] = D('peat', T.Peat, T.Peat, T.Peat, { jitter: 0.05 });

BLOCKS[B.AshLog] = D('ash log', T.LogTop, T.AshLog, T.LogTop);
BLOCKS[B.AshLeaves] = D('ash leaves', T.AshLeaves, T.AshLeaves, T.AshLeaves, { seeThrough: true, jitter: 0.1 });
BLOCKS[B.CypressLog] = D('cypress log', T.LogTop, T.CypressLog, T.LogTop);
BLOCKS[B.CypressLeaves] = D('cypress leaves', T.CypressLeaves, T.CypressLeaves, T.CypressLeaves, { seeThrough: true, jitter: 0.1 });
BLOCKS[B.MapleLog] = D('maple log', T.LogTop, T.MapleLog, T.LogTop);
BLOCKS[B.MapleLeaves] = D('maple leaves', T.MapleLeaves, T.MapleLeaves, T.MapleLeaves, { seeThrough: true, jitter: 0.1 });
BLOCKS[B.LarchLog] = D('larch log', T.LogTop, T.LarchLog, T.LogTop);
BLOCKS[B.LarchLeaves] = D('larch leaves', T.LarchLeaves, T.LarchLeaves, T.LarchLeaves, { seeThrough: true, jitter: 0.1 });
BLOCKS[B.YewLog] = D('yew log', T.LogTop, T.YewLog, T.LogTop);
BLOCKS[B.YewLeaves] = D('yew leaves', T.YewLeaves, T.YewLeaves, T.YewLeaves, { seeThrough: true, jitter: 0.1 });
BLOCKS[B.SallowLog] = D('great sallow log', T.LogTop, T.SallowLog, T.LogTop);
BLOCKS[B.SallowLeaves] = D('great sallow leaves', T.SallowLeaves, T.SallowLeaves, T.SallowLeaves, { seeThrough: true, jitter: 0.1 });
BLOCKS[B.CobaltOre] = D('cobalt ore', T.CobaltOre, T.CobaltOre, T.CobaltOre, { jitter: 0.02 });
BLOCKS[B.WolframOre] = D('wolfram', T.WolframOre, T.WolframOre, T.WolframOre, { jitter: 0.02 });
BLOCKS[B.SkyIronOre] = D('sky iron', T.SkyIronOre, T.SkyIronOre, T.SkyIronOre, { jitter: 0.02 });
BLOCKS[B.BlueIronOre] = D('blue iron ore', T.BlueIronOre, T.BlueIronOre, T.BlueIronOre, { jitter: 0.02 });

export function isSolid(id: number): boolean {
  return BLOCKS[id]?.solid ?? false;
}

/** Every kind of leaf on a tree, and every trunk under one. */
export const LEAF_BLOCKS = new Set<number>(BLOCKS.map((_, i) => i).filter(isLeaves));
export const LOG_BLOCKS = new Set<number>(BLOCKS.map((_, i) => i).filter(isLog));

/** Plaster in any wash: a house front built of it is a plastered one (see sites.houseInto). */
export function isPlaster(id: number | undefined): boolean {
  return id === B.Plaster || id === B.OchrePlaster || id === B.RosePlaster || id === B.BluePlaster
    || id === B.MintPlaster || id === B.LilacPlaster || id === B.PeachPlaster || id === B.FlamingoPlaster;
}

/** True if a face of a neighbouring opaque block should be drawn against this block. */
export function exposesFace(id: number): boolean {
  if (id === B.Air || id === B.Water || id === B.Barrier) return true;
  return !!BLOCKS[id].seeThrough;
}

export function isLeaves(id: number): boolean {
  return id === B.OakLeaves || id === B.BirchLeaves || id === B.PineLeaves || id === B.WillowLeaves || (id >= B.AshLog && id <= B.SallowLeaves && (id - B.AshLog) % 2 === 1);
}

/** The trunk of a tree you could fell (not a house's log wall). */
export function isLog(id: number): boolean {
  return id === B.OakLog || id === B.BirchLog || id === B.PineLog || (id >= B.AshLog && id <= B.SallowLeaves && (id - B.AshLog) % 2 === 0);
}
