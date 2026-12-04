import { VERANDAH_FURN } from '../data/content/verandahFurn';
import { CISTERN_LADDER } from './ladders';
import { DOWNS, STRAIGHT as DOWNS_A, BEND as DOWNS_R, TRACK_W as DOWNS_W, POST_AT as DOWNS_POST } from '../data/races';
import { B, BLOCKS } from './blocks';
import { CRAGSBY, HOLME, POSTS, postBoxOf, SCARROW } from '../data/travel';
import { SHARDFALLS, WORLD_BOSSES } from '../data/activities';
import { HOLLIN_SHRINE, SHRINE_SOLID, type ShrineTheme } from './shrineData';
import { hash2 } from './noise';
import { landAt, landOf } from './land';
import { COCKY, COCKY_BACK, HENWIFE, LANES } from '../data/cockyRoad';
import { WH_DOOR, WH_HALLS, MORROW_OX, KINGSBARROW, CALLIS, CALLIS_PACKET, CALLIS_QUAY_X, CALLIS_RIVER_Z, CALLIS_SPOTS, CALLIS_TOWERS, BIGHT, BIGHT_BOAT, COLD_HARBOUR, COLD_SHED, COLD_TALLY, FELL_BARROWS, HOLLOW_FELL, REED_DECK, SLAB_MARKS, SLABS, TOWNS, WOLD_TREES, KB_CAMP, KB_FLOOR, KB_HALLS, KB_KING, KB_PORTAL, NG_ARCHIVE, NG_CATHEDRAL, NG_GATE, NG_WALL, NORTHGATE_TOWN, hullDoorX, SALT_COCKPIT, SALT_FLOOR, SALT_HULLS, SALT_LANDING, SALT_PIERS, SALTPENNY, VIKING, VK_SPOTS, morrowLandDist } from './morrow';
import { caveKit, type CaveTheme } from './caves';
import { type LightZone, mixHex, zoneFromLamp, type ZoneLook } from './zones';
import { DOOR_PAINTS, MORROW_PAINTS, type DoorKind } from './doorKinds';
import { hullHalf, shipDeckY, SHIPS, type ShipKind } from './shipHull';
import { BUSINESSES, bizAt, SHOP_PLAN, type BusinessDef } from '../data/businesses';
import { roofApex, roofOverhang, roofRise } from './roofShape';
import { chimneyCell, fitOut, FURN_SIZE, openDoorPlace, Role, type FurnItem } from './interiors';
import { baseHeight, rememberHeights, Flatten, GW, HEART_ROADS, heartRoadDist, heightAt, lakeDist, regionAt, RegionId, riverDist, roadDist, roadGrade, SEA, setFlattenZones, coastX, coastDist, WORLD_ROADS } from './terrain';
import { STAIR, STAIR_LANDING } from './serra';
import { AX, AZ, BRIDGES as AMBRY_BRIDGES, GATES as AMBRY_GATES, inAmbry, NEW_WALL as AMBRY_WALL, OLD_WALL, PIAZZA_NOVA, SECOND_BREACH, SECOND_WALL, STREETS as AMBRY_STREETS, TOP_SQUARE } from './ambry';
import { BUILD_SY, CHUNK, chunkKey, idxY, inWorld, keyChunk, localIdx, MINY, SY, WMAX, WMAX_X, WMIN } from './VoxelWorld';
import { BANDSTAND, CARNE, CARNE_CROSS, CARNE_HUT, CARNE_FLOOR, WAITS_HOUSE } from '../data/content/waits';
import { BONDED_STORE, LAMP_STORE, ROUND as LAMP_ROUND } from '../data/content/lamplighters';
import { TAVERN_SIGNS } from '../data/content/taverns';
import { hoistSpot, isleSpots } from './holms';
import { LAND_BOARD, lotFront, LOT_D, LOT_W, LOTS, WENDSIDE_LOTS, type Lot } from '../data/housing';
import { ESTATES, type Estate } from '../data/estates';
import { ROPEWALK } from '../data/ropewalk';
import { POTTERY, POTTERY_D, POTTERY_W, potteryAt } from '../data/pottery';
import * as SK from '../data/skua';
import { MIRADOR_GATE, MIRADOR_LANE, MIRADOR_LOOKOUT, VILLAS, villaBack, villaDoor, type Villa } from '../data/mirador';
import { HALL_CLERK, HALL_LANE, HALLS, hallAt, hallFacing, type Hall } from '../data/guildhalls';
import type { BannerKind } from './props';
import { FERRIES, FERRY_PLAN, type FerryRoute } from '../data/ferries';
import { POST_STATIONS, yardAt, yardYaw, type PostYard } from '../data/postStations';
import { hazards, stamp } from '../data/hazards';
import { PUZZLES } from '../data/puzzles';
import { JUMP_PUZZLES, type JumpPuzzle } from '../data/jumpPuzzles';
import { MC_SIGNS, MC_THINGS, MC_WAYSTONES } from '../data/mcSigns';
/** Where the owner's doors and gates stand (a door with another beside it is one of a pair). */
const MC_DOOR_CELLS = new Set<string>();
/** The ring of open fence gates round the top of the trident statue by Verandah's main bridge: the box they stand on. */
const TRIDENT_AWNING = { x0: -3094.5, x1: -3088.5, z0: 2085.5, z1: 2096.5, y: 26 };
import { MC_PIECES, mcToGame, pieceBounds } from './mclandArea';
import { DEN_BOATS, DEN_PROPS } from '../data/content/smugglersDen';
import { VERANDAH_HOMES } from '../data/verandahHomes';
import { XAVIER_SHOWROOM, SHOP_COUNTERS } from '../data/content/verandahShops';
import { THRONE } from '../data/content/verandahCourt';
import { LIBRARY_PROPS } from '../data/content/verandahLibrary';
import { POST_COUNTER } from '../data/content/verandahPost';
import { BANK_VAULT_PROPS, CITY_HALL_PROPS } from '../data/content/verandahHalls';
import { AWSCHITZ_DOCK_PROPS, AWSCHITZ_NAVY_PROPS, AWSCHITZ_YARD_PROPS, AWSCHITZ_PROPS } from '../data/content/awschitz';
import { GORRAN_PROPS, GORRAN_WAYMARK } from '../data/content/gorran';
import { SQUARE_STALLS } from '../data/content/verandahSquare';
import { STAGE_PROPS } from '../data/content/verandahStage';
import { QUARRY_PROPS, LUMBERYARD_PROPS, TIMBERYARD_PROPS, PORT_WAREHOUSE_PROPS, FARM_WAREHOUSE_PROPS, QUAY_PROPS } from '../data/content/verandahWork';
import { BUTTS_PROPS, OUTPOST_PROPS } from '../data/content/verandahGuards';
import { stableAt, STABLES, stableYaw, type StableDef } from '../data/stables';
import { lodgeAt, lodgeBase, LODGE_H, LODGE_U, LODGE_V, LODGINGS, roomBase, ROOMS, type LodgingDef } from '../data/lodgings';
import { HALL, HALL_AT, HALL_Y, THEMES as TOWER_THEMES, TOWER, type Theme as TowerTheme } from '../data/tower';
import { FORTS, type Fort } from '../data/forts';
import { GILLSBY, HYTHE, PRIORY, REEKS, UNDER_F, OLD_BED } from '../data/inkholm';
import { BRASSWICK, ESC, GATE, VENTS, WORKS } from '../data/kell';
import { CAREEN, CHAIR, GALLOWS, SMOKE } from '../data/teeth';
import { WESTHORN, GLIMMER, HOOKNESS, HOOK_QUAY, SNOWBARROWS, STEAM_WELLS } from '../data/sickle';
import { GAOL, GAOLS, REFUGE, REFUGES, type GaolDef, type RefugeDef } from '../data/justice';
import { CABINS, CABIN_ANCHOR, CABIN_BASE, cabinFixtures } from '../data/cabins';
import { MONUMENTS, type Monument } from '../data/monuments';

// Deterministic settlements and landmarks across the continent. Running plan() yields the same
// sites, block overrides and prop descriptors in every worker and on the main thread.

/** The import's uncarved pumpkins by chunk, as forage spots (game/GameWorld.ts): drawn and picked as pumpkin vines, not as props. */
export const MC_FIELD_PUMPKINS = (() => {
  const m = new Map<string, [number, number, number][]>();
  for (const t of MC_THINGS) if (t[0] === 'mcpumpkin' && !+t[5]) { const k = Math.floor(+t[1] / 32) + ',' + Math.floor(+t[3] / 32); let l = m.get(k); if (!l) m.set(k, (l = [])); l.push([+t[1], +t[2], +t[3]]); }
  return m;
})();

export type PropType = 'butt' | 'roof' | 'door' | 'sails' | 'cog' | 'pipe' | 'grave' | 'flame' | 'bellows' | 'lantern' | 'wallLantern' | 'banner' | 'stall' | 'boat' | 'tent' | 'headframe' | 'cart'
  | 'bench' | 'barrel' | 'crate' | 'firepit' | 'well' | 'glow' | 'smoke' | 'cone' | 'anvil' | 'fence' | 'sign' | 'mcsign' | 'mctorch' | 'mclantern' | 'mcladder' | 'mcfire' | 'mcfence' | 'mcbench' | 'mcfurnace' | 'mchatch' | 'mcpumpkin' | 'mcbeehive' | 'notice' | 'desk' | 'furn' | 'rails'
  /** The Mirador's (world/props.ts): a stone balustrade and a deck's rail (len along x), a sunshade (color), lamps strung on a line (len, sagging h). */
  | 'balustrade' | 'deckRail' | 'parasol' | 'stringLights'
  /** Under the ground (world/siteProps.ts): a shaft of daylight down from a crack in the roof (y its top, h how far it falls, r its width at
   *  the floor, color); a waterfall (y its lip, h its drop, len wide, facing ry); dust turning in the air (r round, h high, color). */
  | 'shaft' | 'falls' | 'motes' | 'clockHands'
  /** Iron bars across a cell (len wide, rise high); a cellar hatch set in the street. */
  | 'bars' | 'hatch'
  /** The street kit (world/props.ts): a trade's hanging sign (color, tint = emblem), a striped awning (color, len), a planter of flowers, a washing line (len), a woodpile (len), a statue on its plinth. */
  | 'shopSign' | 'awning' | 'planter' | 'washLine' | 'woodpile' | 'statue'
  /** Ambry's guild districts: a butcher's rail of hams and game under a shop front (len, hung from y), a weaver's tenter frame with new cloth on it (len, color), a floor loom with its cloth (color, the bench toward +z). */
  | 'meatRail' | 'tenter' | 'loom'
  /** A city's monument, one of a kind (data/monuments.ts; which in `monument`), and the squares' other centres: a parish pump, a horse trough, a roofless well-head, a round seat about a tree. */
  | 'monument' | 'pump' | 'trough' | 'wellhead' | 'ringSeat'
  /** A harbour's nets drying (len), its lobster pots; a village's beehive. */
  | 'netRack' | 'lobsterPots' | 'beehive'
  /** A harbour's mooring bollard, and a timber dock crane with its treadwheel (jib toward +x). */
  | 'bollard' | 'crane' | 'cannon'
  /** A box of fish on ice. */
  | 'fishBox'
  /** The trades (buildBusiness): vines or hops on a trellis (len; tint 1 white grapes, 2 hops), a wine press, barrel racks (len), cheese racks, fish racks (len), a tan-pit vat (color), hides on a frame, a pot still. */
  | 'vineRow' | 'winePress' | 'barrelRack' | 'cheeseRack' | 'smokeRack' | 'tanVat' | 'hideFrame' | 'potStill'
  /** A sagging rope along ry for len, dropping h, sagging r; a root hanging h down with a bow. */
  | 'rope' | 'root'
  /** A trading ship (props.ship): color is her stripe; sails set or furled. */
  | 'ship'
  /** A waymark shrine (world/shrines.ts) in its region's style. */
  | 'waymark'
  /** A window box of flowers, and a painted shutter (color), on a house front. */
  | 'windowBox' | 'shutter'
  /** A half-block stone step before a door a block above the ground. */
  | 'doorstep'
  /** A Charter Post box, where letters are posted and read. */
  | 'postBox'
  /** A reek-fire's hearth on Inkholm (lit by the game when its fire's been relit). */
  | 'reekhearth'
  /** A guild hall's roll of honour on the wall (len wide; text: the names, a line each). */
  | 'roll'
  /** Viking City's (world/props.ts): a neon sign on a wall (text, color, len wide, h high, tint 1 joined-up letters), a palm (h high),
   *  a carved dragon's head on a gable post (color its paint), a sun-lounger (color its stripe). */
  | 'neon' | 'palm' | 'dragonHead' | 'sunLounger';

export interface PropDesc {
  t: PropType;
  /** An altar to kneel at (a chapel's candles, a temple's): where talents and skills are unlearned. */
  altar?: boolean;
  x: number;
  y: number;
  z: number;
  ry?: number;
  len?: number;
  span?: number;
  rise?: number;
  /** Interior furniture ('furn'): which piece, and a colour variant. */
  item?: string;
  /** A seat someone in the world sits on (a ward's bench under a patient): no collision, as a house's own furniture has none. */
  sat?: boolean;
  tint?: number;
  /** A house door ('furn' doorOpen) that swings shut when nobody's near (see world/Doors.ts). */
  swing?: boolean;
  /** A swinging door's building (interiors.Role), so the townsfolk know a home from the inn. */
  role?: string;
  /** A door's kind (props.doorLeaf), for 'door' and a swinging 'furn' doorOpen; its paint is `color`. */
  doorKind?: DoorKind;
  /** Roof dormers: +1 or -1 picks the slope, 0 or absent for none. */
  dormers?: number;
  /** A house roof with plain gable ends, no half-timbering (Morrow's stone houses). */
  plain?: boolean;
  /** A roof with nothing under it: an open shelter or a lean-to (no gable ends, no attic). */
  open?: boolean;
  mat?: 'red' | 'blue' | 'thatch' | 'slate' | 'copper';
  color?: string;
  kind?: BannerKind;
  /** A ship's sails ('bare': a hull on the slip, no masts yet). */
  sails?: 'set' | 'furled' | 'bare';
  /** A 'monument': its id in data/monuments.ts. */
  monument?: string;
  /** A ship's kind (world/ships.ts; a carrack if none); her hull's colour; and the deck's height where it has to meet a walk (else y is the waterline). */
  ship?: ShipKind;
  hull?: string;
  sail?: string;
  deck?: number;
  /** A waymark shrine's style. */
  theme?: ShrineTheme;
  r?: number;
  h?: number;
  text?: string;
  /** A glow that also casts light (joins the lamp lights, in its own colour). */
  lit?: boolean;
}

export interface ImpostorBox { x: number; y: number; z: number; w: number; h: number; d: number; color: string; cone?: boolean }

export interface Site {
  id: string;
  name: string;
  region: RegionId;
  x: number;
  z: number;
  /** Activation radius: props load and the impostor hides inside it. */
  r: number;
  named: boolean;
  props: PropDesc[];
  rects: [number, number, number, number][];
  impostor: ImpostorBox[];
  /** Dungeons, delves, vistas and wonders: what the game's activities find here. */
  act?: SiteActivity;
  /** Stock kept here (a farm's cows, pigs, sheep and hens): the game puts them out as you come near. */
  animals?: AnimalSpot[];
  /** Crafting stations anyone can use here (a town smithy's furnace, anvil, bench and cook fire). */
  stations?: { station: 'furnace' | 'anvil' | 'hearth' | 'bench'; x: number; y: number; z: number }[];
  /** A ring of the old kingdom's standing stones (seven out from x, z): a rubbing of a mark can be taken here (data/content/enchanting.ts). */
  ring?: boolean;
  /** A ruin: a broken tower, an old wall in the moss or the red stone, a fallen keep (the music knows: game/Game.ts musicSpot). */
  ruin?: boolean;
  /** Under the ground: how each hall is lit (world/zones.ts), eased between as you walk. */
  zones?: LightZone[];
  /** Pots, barrels and crates that burst when struck, with a little in them (game/Breakables.ts). */
  breakables?: BreakSpot[];
}

/** Something to smash: where it stands (world), what it is, and which way it's turned. */
export interface BreakSpot { x: number; y: number; z: number; kind: 'pot' | 'barrel' | 'crate'; ry?: number }

/** A beast that lives at a site, wandering r blocks from (x, z), in its own coat (entities/creatures.ts Palette). */
export interface AnimalSpot { kind: 'cow' | 'pig' | 'sheep' | 'chicken'; x: number; z: number; r: number; pal?: { a?: string; b?: string; c?: string } }

/** What an activity site holds for the game (see game/Activities.ts). */
export interface SiteActivity {
  kind: 'dungeon' | 'delve' | 'vista' | 'scenic' | 'dive' | 'camp' | 'group' | 'fort';
  /** Creatures that live here and come back after a while: [x, floorY, z, enemy type]. */
  spawns?: [number, number, number, string][];
  /** The champion at the end: [x, floorY, z, enemy type]. */
  boss?: [number, number, number, string];
  /** A fort's lieutenants, by the chief's hall: [x, floorY, z, enemy type]. */
  guards?: [number, number, number, string][];
  /** The chest behind the champion: [x, floorY, z]. */
  chest?: [number, number, number];
  /** A public dungeon's or delve's way in: whoever falls inside comes back here (the nearest waymark if none). */
  door?: [number, number, number];
  /** Sunken caches to find and open (each refills on its own): [x, floorY, z]. */
  caches?: [number, number, number][];
  /** A vista: where to stand, and the point the camera circles [x, y, z, x, y, z]. */
  view?: [number, number, number, number, number, number];
  /**
   * A group dungeon (data/dungeons.ts, game/Dungeons.ts): its packs in the order they're met (each
   * pack pulls together), its bosses in order with their crew, where a group arrives, and the way
   * back up. Its halls are buried: covered lists each hall's footprint and ceiling, for the site check.
   */
  packs?: [number, number, number, string][][];
  bosses?: { at: [number, number, number]; type: string; crew?: [number, number, number, string][] }[];
  arrive?: [number, number, number];
  exit?: [number, number, number];
  covered?: [number, number, number, number, number][];
}

/** The lairs where the world bosses rise. */
const LAIR_NAMES: Record<string, string> = { 'wb-bramblemaw': 'The Bramble Ring', 'wb-tidewright': 'Jenny\'s Strand', 'wb-cinderhorn': 'Clinker Bottom', 'wb-rimeglass': 'The Rime Bowl', 'wb-glassmother': 'The Mother\'s Bed', 'wb-oldlantern': 'The Lantern Ring' };

/** Underworks themes: depth and reach, stone, light, who lives there, and what's left lying about. */
/** Each delve's set piece in its champion's room (the dungeon pass: sites.ts dressDelve); a theme not here gets a shaft of its own lamps' light. */
const DELVE_HERO: Partial<Record<string, { kind: 'shaft' | 'falls' | 'crystal' | 'statue'; color: string; room?: 'west' }>> = {
  badger: { kind: 'shaft', color: '#ffe6b0' }, smugglers: { kind: 'shaft', color: '#e0f0ff', room: 'west' }, tinner: { kind: 'shaft', color: '#fff0d8' },
  seep: { kind: 'shaft', color: '#d8f4ff' }, glimmer: { kind: 'crystal', color: '#bff4ff' }, gullery: { kind: 'shaft', color: '#f0f4ff' },
  hollow: { kind: 'shaft', color: '#ffd890' }, liftgallery: { kind: 'crystal', color: '#bfe8ff' }, culvert: { kind: 'falls', color: '#c8e8ff' },
  pumphouse: { kind: 'falls', color: '#8af0a0' }, foldbarrow: { kind: 'statue', color: '#9fe8ff' }, hob: { kind: 'shaft', color: '#e0ffc8' },
  shiphowe: { kind: 'statue', color: '#5ac8ff' },
};

/** The rock of the underworks that are caves or mines (the built ones keep their dressed stone). */
const CAVE_LOOK: Partial<Record<string, CaveTheme>> = {
  badger: { wall: B.Dirt, wall2: B.Loam, band: B.Gravel, floor: B.Dirt, floor2: B.Loam, spike: B.Dirt, rubble: B.Gravel, light: '#ffc880' },
  smugglers: { wall: B.Stone, wall2: B.MossyStone, band: B.Sand, floor: B.Sand, floor2: B.Gravel, spike: B.Stone, rubble: B.Cobble, light: '#ffd890' },
  seep: { wall: B.Ice, wall2: B.DeepStone, band: B.Crystal, floor: B.Snow, floor2: B.Ice, spike: B.Ice, rubble: B.Snow, light: '#9fe8ff' },
  tinner: { wall: B.TerraOrange, wall2: B.TerraBrown, band: B.TinOre, floor: B.Gravel, floor2: B.Stone, spike: B.TerraOrange, rubble: B.Cobble, light: '#ffb070' },
  blackcut: { wall: B.TerraBrown, wall2: B.DeepStone, band: B.IronOre, floor: B.Gravel, floor2: B.Stone, spike: B.TerraBrown, rubble: B.Cobble, light: '#ffb070' },
};

const UNDERWORKS = {
  mortlake: { kind: 'built', pub: true, depth: 18, reach: 32, wall: B.MossyStone, wall2: B.StoneBrick, floor: B.StoneBrick, floor2: B.MossyCobble, light: '#a8ffb0', mobs: ['sporejelly', 'thornwolf', 'sporejelly'], boss: 'thornwolf', clutter: ['mushrooms', 'candles', 'chest', 'barrel'] },
  blackcut: { kind: 'mine', pub: true, depth: 18, reach: 32, wall: B.TerraBrown, wall2: B.Timber, floor: B.Gravel, floor2: B.IronOre, light: '#ffb070', mobs: ['redback', 'dustwolf', 'redback'], boss: 'redback', clutter: ['cart', 'rails', 'crate', 'barrel'] },
  badger: { kind: 'cave', pub: false, depth: 13, reach: 19, wall: B.Dirt, wall2: B.OakLog, floor: B.Path, floor2: B.Gravel, light: '#ffc880', mobs: ['boar', 'roadwolf'], boss: 'boar', clutter: ['crate', 'barrel', 'mushrooms'] },
  culvert: { kind: 'built', pub: false, depth: 13, reach: 19, wall: B.StoneBrick, wall2: B.MossyCobble, floor: B.Cobble, floor2: B.Clay, light: '#c8e8ff', mobs: ['jelly', 'roadwolf'], boss: 'roadwolf', clutter: ['barrel', 'crate', 'candles'] },
  smugglers: { kind: 'cave', pub: false, depth: 13, reach: 19, wall: B.Stone, wall2: B.Planks, floor: B.Sand, floor2: B.Planks, light: '#ffd890', mobs: ['crab', 'brinejelly'], boss: 'crab', clutter: ['barrel', 'crate', 'chest', 'barrel'] },
  tinner: { kind: 'mine', pub: false, depth: 13, reach: 19, wall: B.TerraOrange, wall2: B.Timber, floor: B.Gravel, floor2: B.TinOre, light: '#ffb070', mobs: ['dustwolf', 'redback'], boss: 'dustwolf', clutter: ['cart', 'crate', 'rails'] },
  seep: { kind: 'cave', pub: false, depth: 13, reach: 19, wall: B.Ice, wall2: B.Crystal, floor: B.Basalt, floor2: B.Ice, light: '#9fe8ff', mobs: ['shardjelly', 'frostwolf'], boss: 'frostwolf', clutter: ['candles', 'chest'] },
  glimmer: { kind: 'cave', pub: false, depth: 13, reach: 19, wall: B.Ice, wall2: B.Snow, floor: B.Ice, floor2: B.Snow, light: '#bff4ff', mobs: ['rimewight', 'icewolf', 'rimewight'], boss: 'greymeg', clutter: ['bones', 'chest', 'candles'] },
  gullery: { kind: 'cave', pub: false, depth: 13, reach: 19, wall: B.Stone, wall2: B.MossyStone, floor: B.Gravel, floor2: B.Sand, light: '#c8e8ff', mobs: ['cavebat', 'brinejelly', 'cavebat'], boss: 'leatherwing', clutter: ['bones', 'barrel', 'chest'] },
  // Morrow's: a hollow under the roots of one of the Amberwold's great trees, where an old bear keeps the wild honey;
  // the Assembly's old white-crystal galleries off the Sunder's rim; and a herders' barrow on the Held
  hollow: { kind: 'cave', pub: false, depth: 13, reach: 19, wall: B.Dirt, wall2: B.OakLog, floor: B.Loam, floor2: B.Mycelium, light: '#ffb040', mobs: ['lampmoth', 'leafback', 'amberlynx'], boss: 'amberbear', clutter: ['mushrooms', 'barrel', 'chest'] },
  liftgallery: { kind: 'mine', pub: false, depth: 13, reach: 19, wall: B.Whitestone, wall2: B.Timber, floor: B.Gravel, floor2: B.Crystal, light: '#bfe8ff', mobs: ['liftmoth', 'slabcrawler'], boss: 'slabcrawler', clutter: ['cart', 'rails', 'crate'] },
  // the Glades': the Assembly's old white-crystal pumping house, drowned in the sawgrass, the sump gone to the marsh
  pumphouse: { kind: 'built', pub: false, depth: 13, reach: 19, wall: B.Whitestone, wall2: B.MossyStone, floor: B.MossyCobble, floor2: B.Gravel, light: '#8af0a0', mobs: ['glim', 'marshmoth', 'gladelizard'], boss: 'gladelizard', clutter: ['crate', 'barrel', 'candles'] },
  // the Glass Flats': the Assembly's old water cistern under the flats east of Tenwells, the reavers' hold now
  reavers: { kind: 'built', pub: false, depth: 13, reach: 19, wall: B.StoneBrick, wall2: B.Whitestone, floor: B.Sand, floor2: B.Gravel, light: '#ffd8a0', mobs: ['saltreaver', 'basilisk'], boss: 'basilisk', clutter: ['crate', 'barrel', 'bones'] },
  // the Bright Coast's: the black-runners' sea cave under the cliffs west of Cala Roja, where the casks come off the boats
  runnershold: { kind: 'cave', pub: false, depth: 13, reach: 19, wall: B.Sandstone, wall2: B.Timber, floor: B.Sand, floor2: B.Gravel, light: '#ffc890', mobs: ['blackrunner', 'terracejackal'], boss: 'blackrunner', clutter: ['crate', 'barrel', 'chest'] },
  // the Keys': the key wreckers' grotto in the coral rock west of Conch Key, ship's timbers propping its roof
  wreckgrotto: { kind: 'cave', pub: false, depth: 13, reach: 19, wall: B.Sandstone, wall2: B.DarkPlanks, floor: B.Sand, floor2: B.Gravel, light: '#9ae8e0', mobs: ['keywrecker', 'mangrovecrab', 'reefjelly'], boss: 'keywrecker', clutter: ['crate', 'barrel', 'bones'] },
  // the Greywaste's: an old working of the black west of Cold Harbour, abandoned when its diggers stopped coming up as themselves
  tallycut: { kind: 'mine', pub: false, depth: 13, reach: 19, wall: B.Blackstone, wall2: B.Timber, floor: B.Gravel, floor2: B.Blackstone, light: '#c8d0d8', mobs: ['risen', 'fendamp', 'wastehound'], boss: 'risen', clutter: ['cart', 'rails', 'bones'] },
  foldbarrow: { kind: 'built', pub: false, depth: 13, reach: 19, wall: B.StoneBrick, wall2: B.MossyStone, floor: B.StoneBrick, floor2: B.Blackstone, light: '#9fe8ff', mobs: ['risen', 'barrowwight'], boss: 'barrowwight', clutter: ['bones', 'candles', 'chest'] },
  // Viking City's: the first jarl's ship, buried under a mound at Harbour Isle's north end; the Shiver runners keep
  // their vials in it now, because nobody in the city will set foot in the howe
  shiphowe: { kind: 'built', pub: false, depth: 13, reach: 19, wall: B.Sandstone, wall2: B.DarkPlanks, floor: B.DarkPlanks, floor2: B.Sandstone, light: '#5ac8ff', mobs: ['strandheavy', 'keywrecker'], boss: 'strandheavy', clutter: ['crate', 'barrel', 'candles'] },
  hob: { kind: 'built', pub: false, depth: 13, reach: 19, wall: B.MossyCobble, wall2: B.StoneBrick, floor: B.Loam, floor2: B.MossyCobble, light: '#a8ffb0', mobs: ['thornwolf', 'sporejelly'], boss: 'thornwolf', clutter: ['candles', 'mushrooms', 'chest'] },
};

/** Row width for a cell's key: wider than the world, so no two cells share one. */
const KEY_W = 16384;
/** The world's edge before the outer lands were grown: the scattered places keep to it, so each keeps its number. */
const OLD_EDGE = 2432;

/** Per-chunk list of [localIndex, blockId, ...] written in order after terrain. */
export class Overrides {
  readonly map = new Map<number, number[]>();
  /** Cells last written as farmland or a barrier (a fence, a closed door), so roads can be cleared of them. */
  readonly soft = new Map<number, number>();
  set(x: number, y: number, z: number, id: number): void {
    x = Math.floor(x); z = Math.floor(z); y = Math.floor(y);
    if (!inWorld(x, z) || y < MINY || y >= SY) return;
    const cell = (x - WMIN) + (z - WMIN) * KEY_W + y * KEY_W * KEY_W;
    if (id === B.Farmland || id === B.Barrier) this.soft.set(cell, id);
    else if (this.soft.has(cell)) this.soft.delete(cell);
    const k = chunkKey(x >> 5, z >> 5);
    let a = this.map.get(k);
    if (!a) this.map.set(k, (a = []));
    a.push(localIdx(x & 31, y, z & 31), id);
  }
}

/** A waymark: its shrine, and where travellers are set down beside it (or on a vista's top). */
export interface WaymarkSpot { id: string; name: string; x: number; z: number; y: number; ax: number; az: number; ay?: number; theme: ShrineTheme; ry: number }

/** A chest hidden in the wilds or tucked by a ruin (game/Chests.ts): found, picked and looted. */
export interface HiddenChest { id: number; x: number; y: number; z: number; tier: 0 | 1 | 2; region: RegionId; ry: number }

export interface Plan {
  sites: Site[];
  /** Hidden chests across the land. */
  chests: HiddenChest[];
  overrides: Overrides;
  /** Every waymark shrine, Hollin Ford's included. */
  waymarks: WaymarkSpot[];
  /** Footprint rectangles bucketed by chunk, so trees and creatures keep out of buildings. */
  rectsByChunk: Map<number, [number, number, number, number][]>;
  /** Where each city monument went up (its plaque is read there: Game). */
  monuments: { id: string; x: number; y: number; z: number; ry: number }[];
}

/** The monuments put up so far this plan. */
const monumentSpots: Plan['monuments'] = [];
/** Put up a town's monuments that stand where they were set by hand (Monument.at, relative to the town's x0 and its z). */
function placeMonuments(s: Site, town: Monument['town'], x0: number, ground: (x: number, z: number) => number, z0 = 0): void {
  for (const m of MONUMENTS) if (m.town === town && m.at && !monumentSpots.some((p) => p.id === m.id)) {
    const [dx, dz, ry] = m.at, x = x0 + dx, z = z0 + dz, y = ground(x, z);
    monumentSpots.push({ id: m.id, x, y, z, ry });
    s.props.push({ t: 'monument', monument: m.id, x, y, z, ry });
  }
}
/**
 * The next of a town's monuments still to stand, for a square at (x, z), or none: each stands once,
 * and no two within 34 blocks of each other (22 in Callis, which has fewer gardens), so a walk across the city finds a new one every few streets.
 */
function takeMonument(town: Monument['town'], x: number, y: number, z: number, ry: number): Monument | null {
  if (monumentSpots.some((m) => Math.hypot(m.x - x, m.z - z) < (town === 'callis' ? 22 : 34))) return null;
  const m = MONUMENTS.find((k) => k.town === town && !monumentSpots.some((p) => p.id === k.id));
  if (m) monumentSpots.push({ id: m.id, x, y, z, ry });
  return m ?? null;
}

let cached: Plan | null = null;

/** The Mewstones' hamlet: the middle of its green, on the big isle's west shore. */
export const MEW = { x: 2350, z: 724 };
let mewJettyCache: { x0: number; x1: number; z: number } | null = null;
/**
 * The Mewstones' jetty: from x0 at the shore out west to x1, three blocks wide from z. Worked out
 * from the ground (after the planner's flattening), so call it once plan() has run.
 */
export function mewJetty(): { x0: number; x1: number; z: number } {
  if (mewJettyCache) return mewJettyCache;
  const z = MEW.z - 1;
  let x = MEW.x - 8;
  while (x > MEW.x - 120 && heightAt(x, z + 1) > SEA) x--;
  return (mewJettyCache = { x0: x + 2, x1: x - 26, z });
}

/** Ansbury's new (outer) wall: the line it runs along on each side. */
const NEW_WALL = { x0: 630, x1: 1010, z0: 120, z1: 474 };

/** What may not stand on a road: a cart, barrels, a bench, a fence, a stall or a tent. */
const ROAD_CLUTTER = new Set<PropType>(['cart', 'barrel', 'crate', 'bench', 'fence', 'stall', 'tent', 'anvil', 'firepit']);

/**
 * Keep every road between towns open: a garden or a field planted across one goes back to path, a
 * fence across one comes down, and anything left standing on one is moved off. Walls and houses
 * aren't touched (the roads are laid to go through gates and down streets).
 */
function clearRoads(O: Overrides, sites: Site[]): void {
  const onRoad = (x: number, z: number) => !(x < GW + 40 && z < GW + 40) && roadDist(x, z) < 1.7 && heightAt(x, z) > SEA;
  for (const [cell, id] of [...O.soft]) {
    const x = (cell % KEY_W) + WMIN, z = (Math.floor(cell / KEY_W) % KEY_W) + WMIN, y = Math.floor(cell / (KEY_W * KEY_W));
    // (only on the road itself: a dungeon's barrier far under one is the dungeon's)
    if (!onRoad(x, z) || y < heightAt(x, z) - 3) continue;
    O.set(x, y, z, id === B.Farmland ? B.Path : B.Air);
  }
  for (const s of sites) s.props = s.props.filter((p) => !(ROAD_CLUTTER.has(p.t) && onRoad(p.x, p.z) && p.y >= heightAt(Math.floor(p.x), Math.floor(p.z)) - 3));
}

/**
 * Footings: wherever something built stands a block or two over dry ground (a platform laid level on a
 * slope, a shrine's court at its downhill edge, a wall where a road was cut down beside it), the gap
 * under it is filled, so nothing hangs in the air. Left alone: anything over a road (gate arches),
 * over water (bridges, jetties), or in a doorway (walls either side of it, open through it).
 */
function footings(O: Overrides): void {
  const BUILT = new Set<number>([B.StoneBrick, B.Plaster, B.Timber, B.Planks, B.DarkPlanks, B.Window, B.Thatch, B.MossyCobble, B.Cobble, B.MossyStone, B.TerraBrown, B.TerraCream]);
  // The last write to each cell, as the game applies them
  const last = new Map<number, number>();
  const lowest = new Map<number, number>(); // column -> lowest built y
  const col = (x: number, z: number) => (x - WMIN) + (z - WMIN) * KEY_W;
  for (const [k, a] of O.map) {
    const [cx, cz] = keyChunk(k);
    for (let i = 0; i < a.length; i += 2) {
      const li = a[i], x = cx * CHUNK + (li % CHUNK), z = cz * CHUNK + (Math.floor(li / CHUNK) % CHUNK), y = idxY(li);
      last.set(col(x, z) + y * KEY_W * KEY_W, a[i + 1]);
    }
  }
  for (const [cell, id] of last) {
    if (!BUILT.has(id)) continue;
    const c = cell % (KEY_W * KEY_W), y = Math.floor(cell / (KEY_W * KEY_W));
    if (y < (lowest.get(c) ?? Infinity)) lowest.set(c, y);
  }
  const at = (x: number, y: number, z: number) => last.get(col(x, z) + y * KEY_W * KEY_W);
  const solidAt = (x: number, y: number, z: number) => {
    const o = at(x, y, z);
    if (o !== undefined) return o !== B.Air && o !== B.Water && !!BLOCKS[o]?.solid;
    return y < heightAt(x, z);
  };
  for (const [c, y] of lowest) {
    const x = (c % KEY_W) + WMIN, z = Math.floor(c / KEY_W) + WMIN;
    if (x < GW + 40 && z < GW + 40) continue;
    const h = heightAt(x, z);
    if (h <= SEA + 1 || roadDist(x, z) < 2.4) continue;
    let g = y - 1;
    while (g >= 0 && !solidAt(x, g, z)) { if (at(x, g, z) === B.Water) { g = -99; break; } g--; }
    const gap = y - 1 - g;
    if (g < 0 || gap < 1 || gap > 2) continue;
    // (never off a barrier under the ground: a cart's body in a dungeon holds nothing up)
    if (at(x, g, z) === B.Barrier && y < h - 3) continue;
    // A doorway: wall either side along one line, and open in front and behind along the other, up
    // past the lintel (a slot under a deck has the deck over it there)
    const f = g + 1, wx = solidAt(x - 1, f, z) && solidAt(x + 1, f, z), wz = solidAt(x, f, z - 1) && solidAt(x, f, z + 1);
    const open = (dx: number, dz: number) => !solidAt(x + dx, f, z + dz) && !solidAt(x + dx, y, z + dz);
    if ((wx && open(0, -1) && open(0, 1)) || (wz && open(-1, 0) && open(1, 0))) continue;
    const id = at(x, y, z)!;
    const fill = id === B.Planks || id === B.DarkPlanks || id === B.Timber || id === B.Thatch || id === B.Plaster || id === B.Window ? B.Cobble : id;
    for (let k = g + 1; k < y; k++) { O.set(x, k, z, fill); last.set(col(x, z) + k * KEY_W * KEY_W, fill); }
  }
}

const WALLISH = /window|door|glass|shutter|pane/;

/** The world as the plan leaves it, cell by cell: the last write to each, over the land and the sea. */
export function planCells(O: Overrides): { at: (x: number, y: number, z: number) => number; set: (x: number, y: number, z: number, id: number) => void; tops: Map<number, number>; col: (x: number, z: number) => number } {
  const last = new Map<number, number>(), tops = new Map<number, number>();
  const col = (x: number, z: number) => (x - WMIN) + (z - WMIN) * KEY_W;
  for (const [k, a] of O.map) {
    const [cx, cz] = keyChunk(k);
    for (let i = 0; i < a.length; i += 2) {
      const li = a[i], x = cx * CHUNK + (li % CHUNK), z = cz * CHUNK + (Math.floor(li / CHUNK) % CHUNK), y = idxY(li);
      last.set(col(x, z) + y * KEY_W * KEY_W, a[i + 1]);
      if (y > (tops.get(col(x, z)) ?? -1)) tops.set(col(x, z), y);
    }
  }
  const at = (x: number, y: number, z: number): number => {
    const o = last.get(col(x, z) + y * KEY_W * KEY_W);
    if (o !== undefined) return o;
    const h = heightAt(x, z);
    return y < h ? B.Stone : y < SEA ? B.Water : B.Air;
  };
  const set = (x: number, y: number, z: number, id: number) => { O.set(x, y, z, id); last.set(col(x, z) + y * KEY_W * KEY_W, id); };
  return { at, set, tops, col };
}

/** Where a deck by the water (a jetty, a pier, a quay's boards) meets dry ground two to five blocks above it: the deck cell, its height, the way to the land, the land's height. */
export function dockRises(O: Overrides, cells = planCells(O)): { x: number; z: number; s: number; dx: number; dz: number; n: number }[] {
  const { at, tops } = cells;
  const solid = (id: number) => id !== B.Air && id !== B.Water && id !== B.Barrier && !!BLOCKS[id]?.solid;
  const surface = (x: number, z: number, from: number): number | null => {
    for (let y = from; y > 0; y--) if (solid(at(x, y - 1, z)) && !solid(at(x, y, z)) && !solid(at(x, y + 1, z))) return y;
    return null;
  };
  const out: { x: number; z: number; s: number; dx: number; dz: number; n: number }[] = [];
  for (const [c, top] of tops) {
    const x = (c % KEY_W) + WMIN, z = Math.floor(c / KEY_W) + WMIN;
    const s = surface(x, z, top + 1);
    if (s === null || (at(x, s - 1, z) !== B.Planks && at(x, s - 1, z) !== B.DarkPlanks)) continue;
    // (boards under the water are a wreck's, not a deck anyone walks)
    if (at(x, s, z) === B.Water || at(x, s + 1, z) === B.Water) continue;
    // (boards with a roof or a floor over them are a boathouse's or a stable's, indoors: their walls aren't land)
    let covered = false;
    for (let y = s + 2; y <= s + 8 && !covered; y++) { const id = at(x, y, z); covered = id === B.Barrier || solid(id); }
    if (covered) continue;
    // (a railed edge is meant to stop you: a fence or a rail stands on the boards)
    if (at(x, s, z) === B.Barrier) continue;
    // (by the water: over it, or within a few blocks of it, where a pier's landward end stands on the shore)
    let wet = false;
    for (let dz = -4; dz <= 4 && !wet; dz++) for (let dx = -4; dx <= 4 && !wet; dx++) for (let y = s - 1; y >= Math.max(0, s - 8); y--) { const id = at(x + dx, y, z + dz); if (id === B.Water) { wet = true; break; } if (solid(id) && !(dx === 0 && dz === 0)) break; }
    if (!wet) continue;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = surface(x + dx, z + dz, s + 6);
      if (n === null || n - s < 2 || n - s > 5 || at(x + dx, n - 1, z + dz) === B.Water) continue;
      // (a building's wall beside a boathouse floor is a wall, not the land: windows and doors say so)
      let wall = false;
      for (let y = s; y < n && !wall; y++) wall = WALLISH.test(BLOCKS[at(x + dx, y, z + dz)]?.name ?? '');
      if (wall) continue;
      out.push({ x, z, s, dx, dz, n });
    }
  }
  return out;
}

/**
 * Steps from the decks up to the land (owner 2026-11-04: "some dock-to-land transitions are approximately
 * two blocks high, and players cannot climb onto the surrounding terrain"): a player steps up one block,
 * so wherever a deck meets ground two or more above it, a short wooden stair is laid along the deck away
 * from the land, one block a step, on deck boards with the headroom for it. (npm run -s docksteps checks
 * none is left.)
 */
function dockSteps(O: Overrides, sites: Site[]): void {
  // (a sign, a lamp or a bollard standing where a step goes stands on the step instead)
  const props = new Map<string, PropDesc[]>();
  for (const st of sites) for (const p of st.props) { const k = Math.floor(p.x) + ',' + Math.floor(p.z); props.set(k, [...(props.get(k) ?? []), p]); }
  // (again, a few times over: a step laid on a sloping deck can leave the next board down two below it)
  for (let pass = 0; pass < 3; pass++) if (!dockStepsOnce(O, props)) break;
}
function dockStepsOnce(O: Overrides, props: Map<string, PropDesc[]>): boolean {
  const cells = planCells(O), { at, set } = cells;
  let laid = false;
  const solid = (id: number) => id !== B.Air && id !== B.Water && !!BLOCKS[id]?.solid;
  for (const r of dockRises(O, cells)) {
    // re-read: an earlier stair may have dealt with this edge already
    if (solid(at(r.x, r.s, r.z))) continue;
    const rise = r.n - r.s, steps: [number, number, number][] = [];
    for (let k = 0; k < rise - 1; k++) {
      const x = r.x - r.dx * k, z = r.z - r.dz * k, top = r.n - 1 - k; // this step's top: one under the one before
      const boards = at(x, r.s - 1, z);
      if (boards !== B.Planks && boards !== B.DarkPlanks) { steps.length = 0; break; }
      let clear = true;
      for (let y = r.s; y <= top + 1; y++) if (solid(at(x, y, z))) clear = false;
      if (!clear) { steps.length = 0; break; }
      steps.push([x, z, top]);
    }
    for (const [x, z, top] of steps) {
      for (let y = r.s; y < top; y++) { set(x, y, z, B.Planks); laid = true; }
      for (const p of props.get(x + ',' + z) ?? []) if (typeof p.y === 'number' && p.y < top) p.y = top;
    }
    // No room on the boards for a stair (a sloping bridge, a short landing): two high is cut to a step on the high side
    if (!steps.length && rise === 2) {
      const lx = r.x + r.dx, lz = r.z + r.dz;
      if (solid(at(lx, r.n - 2, lz)) && !solid(at(lx, r.n, lz))) { set(lx, r.n - 1, lz, B.Air); laid = true; }
    }
  }
  return laid;
}

/**
 * Hidden chests, the way ESO scatters them: one by most of the small places (a ruin, a ring of
 * stones, a camp, a shrine), tucked a few strides off, and more out in the wilds, one in a square
 * of land here and there. Each stands on untouched ground (nothing built there), off the roads, out
 * of the towns, on a level spot. Most are plain; some are iron-bound; a few are ornate and worth
 * the trouble. The same seed puts them in the same places for everyone.
 */
function hideChests(O: Overrides, sites: Site[]): HiddenChest[] {
  const out: HiddenChest[] = [];
  const chunks = new Map<number, Set<number>>();
  /** Columns the plan has built in (any block at all), so chests keep to bare ground. */
  const built = (x: number, z: number): boolean => {
    const k = chunkKey(x >> 5, z >> 5);
    let m = chunks.get(k);
    if (!m) { m = new Set(); const a = O.map.get(k) ?? []; for (let i = 0; i < a.length; i += 2) m.add(a[i] % (CHUNK * CHUNK)); chunks.set(k, m); }
    return m.has(localIdx(x & 31, 0, z & 31));
  };
  const towns = sites.filter((t) => t.named || t.id.startsWith('ansbury') || t.id.startsWith('st-') || t.id.startsWith('lg-'));
  const inRect = (x: number, z: number) => sites.some((t) => Math.hypot(t.x - x, t.z - z) < t.r + 60 && t.rects.some((r) => x >= r[0] - 2 && x <= r[2] + 2 && z >= r[1] - 2 && z <= r[3] + 2));
  const tryAt = (fx: number, fz: number, tier: 0 | 1 | 2, seed: number): boolean => {
    const x = Math.floor(fx), z = Math.floor(fz);
    if (x < GW + 40 && z < GW + 40) return false; // the authored valley has its own
    if (!inWorld(x, z)) return false;
    const h = heightAt(x, z);
    if (h <= SEA + 2 || roadDist(x, z) < 6 || riverDist(x, z) < 4 || lakeDist(x, z) < 4) return false;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (Math.abs(heightAt(x + dx, z + dz) - h) > 1) return false;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (built(x + dx, z + dz)) return false;
    if (towns.some((t) => Math.hypot(t.x - x, t.z - z) < Math.max(70, t.r * 0.6))) return false;
    if (inRect(x, z)) return false;
    if (out.some((c) => Math.hypot(c.x - x, c.z - z) < 36)) return false;
    out.push({ id: out.length, x: x + 0.5, y: h, z: z + 0.5, tier, region: regionAt(x, z).a, ry: hash2(x, z, seed + 3) * Math.PI * 2 });
    return true;
  };
  const tierFor = (r: number, near: boolean): 0 | 1 | 2 => (r < (near ? 0.12 : 0.06) ? 2 : r < (near ? 0.45 : 0.32) ? 1 : 0);
  // By the small places
  for (const t of sites) {
    if (!t.id.startsWith('poi')) continue;
    for (let k = 0; k < 8; k++) {
      const a = hash2(t.x, t.z, 101 + k) * Math.PI * 2, r = 7 + hash2(t.x, t.z, 131 + k) * 7;
      if (tryAt(t.x + Math.cos(a) * r, t.z + Math.sin(a) * r, tierFor(hash2(t.x, t.z, 151), true), 151 + k)) break;
    }
  }
  // Out in the wilds: the Counties' square, then Morrow's (after, so the Counties' chests keep their numbers)
  const CELL = 170;
  for (const [x0, x1] of [[WMIN, WMAX], [WMAX, WMAX_X]]) {
    for (let cz = Math.floor(WMIN / CELL); cz <= Math.floor(WMAX / CELL); cz++) for (let cx = Math.floor(x0 / CELL) + (x0 === WMAX ? 1 : 0); cx <= Math.floor(x1 / CELL); cx++) {
      if (hash2(cx, cz, 171) > 0.72) continue;
      for (let k = 0; k < 9; k++) {
        const x = (cx + 0.1 + hash2(cx, cz, 181 + k) * 0.8) * CELL, z = (cz + 0.1 + hash2(cx, cz, 191 + k) * 0.8) * CELL;
        if (tryAt(x, z, tierFor(hash2(cx, cz, 201), false), 211 + k)) break;
      }
    }
  }
  return out;
}

/** Where a road runs into a lake or over a river (the Turnpike over the Millpond, the Waystation road west):
 *  a timber bridge, three planks wide, level with the graded road on either bank, on posts down to the bed,
 *  with a post standing up at the side every four blocks. */
function lakeBridges(O: Overrides): void {
  for (const line of WORLD_ROADS) for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1];
    const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
    let n = 0;
    for (let s = 0; s <= len; s += 0.5) {
      const cx = ax + ux * s, cz = az + uz * s;
      if (cx < GW + 2 && cz < GW + 2) continue;
      // Out to a block past the water each side, so the deck meets the bank
      const wet = [-1.5, 0, 1.5].some((k) => heightAt(Math.floor(cx + ux * k), Math.floor(cz + uz * k)) <= SEA);
      if (!wet || (lakeDist(cx, cz) > 6 && riverDist(cx, cz) > 8)) continue;
      const rg = roadGrade(Math.floor(cx), Math.floor(cz));
      const deck = Math.max(SEA, Math.round(rg?.h ?? SEA + 1) - 1);
      for (let w = -1.5; w <= 1.5; w += 0.5) {
        const x = Math.floor(cx - uz * w), z = Math.floor(cz + ux * w);
        if (heightAt(x, z) > deck) continue; // the bank itself
        O.set(x, deck, z, B.Planks);
        for (let y = Math.max(1, heightAt(x, z)); y < deck; y++) if (y >= SEA) O.set(x, y, z, B.Air);
        O.set(x, deck + 1, z, B.Air); O.set(x, deck + 2, z, B.Air);
      }
      if (n++ % 8 === 0) for (const side of [-2.2, 2.2]) {
        const x = Math.floor(cx - uz * side), z = Math.floor(cz + ux * side);
        for (let y = Math.max(1, Math.floor(heightAt(x, z))); y <= deck + 1; y++) O.set(x, y, z, B.OakLog);
      }
    }
  }
}

/**
 * Lantern posts along the roads between towns, one every 24 blocks on alternating sides, leaning
 * out over the road; the towns light their own streets. They're grouped into stretches so only the
 * lamps near the player are built and lit.
 */
function roadLamps(O: Overrides, sites: Site[]): void {
  const towns = sites.filter((s) => s.named);
  let n = 0, side = 1, stretch: Site | null = null;
  for (const line of WORLD_ROADS) for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1];
    const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
    for (let t = 12; t < len; t += 24) {
      side = -side;
      const cx = ax + ux * t, cz = az + uz * t;
      // Off the road's edge, on open dry ground, outside the towns (they have their own lamps)
      const x = Math.floor(cx - uz * 2.8 * side) + 0.5, z = Math.floor(cz + ux * 2.8 * side) + 0.5;
      const g = heightAt(Math.floor(x), Math.floor(z));
      if (g <= SEA + 1 || roadDist(x, z) < 1.8 || Math.abs(g - heightAt(Math.floor(cx), Math.floor(cz))) > 2) continue;
      if (towns.some((s) => Math.hypot(s.x - x, s.z - z) < (s.id === 'aldermere' ? 260 : 40))) continue;
      // (nor inside a place's own grounds, however wide: Kingsbarrow's avenue, Callis's walls)
      if (towns.some((s) => s.rects.some((r) => x >= r[0] - 2 && x <= r[2] + 2 && z >= r[1] - 2 && z <= r[3] + 2))) continue;
      if (sites.some((s) => !s.named && s.id.startsWith('poi') && Math.hypot(s.x - x, s.z - z) < 24)) continue;
      if (!stretch || Math.hypot(stretch.x - x, stretch.z - z) > 90) {
        stretch = { id: 'roadlamps' + n++, name: '', region: regionAt(x, z).a, x, z, r: 170, named: false, props: [], rects: [], impostor: [] };
        sites.push(stretch);
      }
      // The lamp's arm reaches back toward the middle of the road
      const ry = Math.atan2(-(cz - z), cx - x);
      stretch.props.push({ t: 'lantern', x, y: g, z, ry });
      O.set(x, g, z, B.Barrier); O.set(x, g + 1, z, B.Barrier);
    }
  }
}

/**
 * Every lantern post leans out over the way people walk: its arm turns toward the paving, path or
 * road beside it (whichever side most of it lies), whatever its builder said. A lamp with open
 * ground all round, or paving all round (the middle of a square), keeps the way it was set.
 */
/**
 * A lantern a builder set down on a doorstep is moved a stride along the wall, clear of the door
 * (a street's lamps are spaced along it, and now and then one lands in front of someone's door).
 */
function clearDoorsteps(sites: Site[]): void {
  // (any site's doors: a street's lamps and the house beside it can belong to different places)
  const doors = sites.flatMap((s) => s.props.filter((d) => d.t === 'door' || (d.t === 'furn' && d.item === 'doorOpen' && d.swing)));
  for (const s of sites) {
    for (const p of s.props) {
      if (p.t !== 'lantern') continue;
      // (a swinging door's leaf stands half a block inside: its step is a little further out)
      const d = doors.find((q) => Math.hypot(q.x - p.x, q.z - p.z) < (q.t === 'door' ? 1.3 : 1.8));
      if (!d) continue;
      // Along the wall the door is in (its tangent), to whichever side is open
      const ry = d.ry ?? 0, tx = Math.cos(ry), tz = -Math.sin(ry);
      for (const k of [1.8, -1.8, 2.8, -2.8]) {
        const nx = p.x + tx * k, nz = p.z + tz * k;
        if (doors.some((q) => Math.hypot(q.x - nx, q.z - nz) < 1.8)) continue;
        p.x = Math.floor(nx) + 0.5; p.z = Math.floor(nz) + 0.5;
        break;
      }
    }
  }
}

function aimLamps(O: Overrides, sites: Site[]): void {
  const PAVED = new Set<number>([B.Path, B.Cobble, B.StoneBrick, B.Gravel, B.MossyCobble, B.Planks, B.Whitestone]);
  const chunks = new Map<number, Map<number, number>>();
  const idAt = (x: number, y: number, z: number): number | undefined => {
    const k = chunkKey(x >> 5, z >> 5);
    let m = chunks.get(k);
    if (!m) { m = new Map(); const a = O.map.get(k) ?? []; for (let i = 0; i < a.length; i += 2) m.set(a[i], a[i + 1]); chunks.set(k, m); }
    return m.get(localIdx(x & 31, y, z & 31));
  };
  const walkway = (x: number, y: number, z: number): boolean => {
    if (roadDist(x + 0.5, z + 0.5) < 1.6) return true;
    const under = idAt(x, y - 1, z), at = idAt(x, y, z);
    return under !== undefined && PAVED.has(under) && (at === undefined || at === B.Air);
  };
  for (const s of sites) for (const p of s.props) {
    if (p.t !== 'lantern') continue;
    const lx = Math.floor(p.x), lz = Math.floor(p.z), ly = Math.floor(p.y);
    let sx = 0, sz = 0, n = 0, all = 0;
    for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx, dz);
      if (d < 0.5 || d > 4.2) continue;
      all++;
      if (!walkway(lx + dx, ly, lz + dz)) continue;
      sx += dx / (d * d); sz += dz / (d * d); n++;
    }
    if (!n || n > all * 0.85 || Math.hypot(sx, sz) < 0.15) continue;
    // Town streets run square: a lamp nearly square to one leans straight out over it
    const ry = Math.atan2(-sz, sx), sq = Math.round(ry / (Math.PI / 2)) * (Math.PI / 2);
    p.ry = s.id.startsWith('roadlamps') || Math.abs(ry - sq) > 0.35 ? ry : sq;
  }
}

/** Tools can listen for every street and paved area laid (the path check uses this). */
let streetHook: ((x0: number, z0: number, x1: number, z1: number, kind: string) => void) | null = null;
export function setStreetHook(fn: typeof streetHook): void { streetHook = fn; }

/** Viking City washes and dragon paints (buildVikingCity and the Strand). */
const VK_WASH = [B.MintPlaster, B.FlamingoPlaster, B.LilacPlaster, B.PeachPlaster, B.Plaster, B.BluePlaster, B.MintPlaster, B.PeachPlaster, B.LilacPlaster, B.RosePlaster];
const VK_DRAGON = ['#2a6a5a', '#7a2a3a', '#2a3a6a', '#d8a040', '#5a2a6a'];

export function plan(): Plan {
  if (cached) return cached;
  const g = planSteps();
  let r = g.next();
  while (!r.done) r = g.next();
  return r.value;
}

/**
 * The plan a stage at a time, for the loading screen (game/GameWorld.ts build): each yield names what's being
 * laid out, and the page breathes between them. plan() runs the same steps straight through.
 */
export function* planInSteps(): Generator<string, Plan> {
  if (cached) return cached;
  return yield* planSteps();
}

function* planSteps(): Generator<string, Plan> {
  if (cached) return cached;
  rememberHeights(true);
  try { return yield* planBody(); } finally { rememberHeights(false); }
}

function* planBody(): Generator<string, Plan> {
  if (cached) return cached;
  const sites: Site[] = [];
  const O = new Overrides();
  /** Every town street laid so far, so later builders keep off them. */
  const streets: [number, number, number, number][] = [];
  const flats: Flatten[] = [];

  // ---------------------------------------------------------------- Named sites
  const gullZ = 600, gullCoast = coastX(gullZ);
  const lightZ = 330, lightCoast = coastX(lightZ);
  /** A landmark to build (sea: it's on the sea bed, and the land's points of interest ignore it). */
  interface Named { id: string; name: string; x: number; z: number; r0: number; r1: number; h?: number; sea?: boolean; under?: boolean; build: (s: Site, base: number) => void;
    /** Further ground to level after its own (a harbour basin, a river's channel through a city). */
    flats?: Flatten[] }
  const named: Named[] = [
    { id: 'aldermere', name: 'Ansbury', x: 820, z: 300, r0: 205, r1: 250, h: 24, build: (s, b) => { buildAldermere(s, b); buildNewTown(b, extra); } },
    { id: 'cotters', name: 'Cotter\'s End', x: 486, z: 252, r0: 20, r1: 34, build: (s, b) => buildHamlet(s, b, 486, 252, 'thatch', 4) },
    { id: 'waystation', name: 'The Waystation', x: 708, z: 572, r0: 16, r1: 28, build: (s, b) => buildWaystation(s, b) },
    { id: 'hollowoak', name: 'The Hollow Oak', x: 304, z: 600, r0: 14, r1: 24, build: (s, b) => buildHollowOak(s, b) },
    { id: 'mossgate', name: 'Ketley Arches', x: 176, z: 860, r0: 18, r1: 30, build: (s, b) => buildMossgate(s, b) },
    { id: 'wendside', name: 'Wendside Cottage', x: 408, z: 200, r0: 10, r1: 18, h: 20, build: (s, b) => buildCottage(s, b) },
    { id: 'lots', name: 'Wendside Lots', x: 416, z: 214, r0: 0, r1: 0, build: (s) => buildLots(s, WENDSIDE_LOTS) },
    { id: 'collierclamp', name: 'Bevin\'s Clamp', x: 360, z: 800, r0: 8, r1: 13, build: (s, b) => buildCollierClamp(s, b) },
    { id: 'woodcamp', name: 'Fellers\' Camp', x: 446, z: 520, r0: 12, r1: 22, build: (s) => { buildCamp(s, 446, 520, true); fellersExtras(s); } },
    { id: 'gullmouth', name: 'Gullmouth', x: gullCoast - 34, z: gullZ, r0: 26, r1: 40, h: SEA + 3, build: (s, b) => buildGullmouth(s, b, gullCoast) },
    { id: 'lighthouse', name: 'Fleet Light', x: lightCoast - 14, z: lightZ, r0: 7, r1: 14, build: (s, b) => buildLighthouse(s, b) },
    { id: 'harrowgate', name: 'Harrowgate Works', x: 1000, z: 1000, r0: 30, r1: 46, build: (s, b) => buildHarrowgate(s, b) },
    { id: 'mesafort', name: 'Gallows Knap', x: 1250, z: 1250, r0: 16, r1: 26, build: (s, b) => buildFort(s, b) },
    // King Shep's Fold: a great wool ram lying in the Crownroad's meadows south of Ansbury with a king in its belly (data/content/kingShep.ts)
    { id: 'kingshep', name: 'King Shep\'s Fold', x: 610, z: 680, r0: 14, r1: 30, build: (s, b) => buildKingShep(s, b) },
    // The owner's Minecraft builds (world/mcland.ts streams their blocks): Verandah, their port town, named
    // for the island; and the signs that name its buildings, as they wrote them, gathered by the neighbourhood
    ...MC_PIECES.map((p) => { const b = pieceBounds(p); return { id: 'mc-' + p.id, name: p.id === 'city' ? 'Verandah' : p.id === 'seafort' ? 'The Fortress' : p.id === 'statue' ? 'The Mermaid Rock' : 'The House in the Snow', x: Math.round((b.x0 + b.x1) / 2), z: Math.round((b.z0 + b.z1) / 2), r0: 0, r1: 0, build: () => {} }; }),
    ...[...new Set(MC_SIGNS.map((g) => Math.floor(g.x / 64) + ',' + Math.floor(g.z / 64)))].map((cell) => {
      // (the Fortress's old storage labels came down when it became the smugglers' den: only its name stays)
      const here = MC_SIGNS.filter((g) => g.piece !== 'seafort' || /fortress/i.test(g.text)).filter((g) => Math.floor(g.x / 64) + ',' + Math.floor(g.z / 64) === cell);
      const cx = here.reduce((a, g) => a + g.x, 0) / here.length, cz = here.reduce((a, g) => a + g.z, 0) / here.length;
      return { id: 'mcsigns-' + cell, name: '', x: Math.round(cx), z: Math.round(cz), r0: 0, r1: 0, build: (s: Site) => { for (const g of here) s.props.push({ t: 'mcsign', x: g.x, y: g.y, z: g.z, ry: g.ry, h: g.kind, text: g.text }); } };
    }),
    // And the small things on them, as the owner had them: torches and lanterns (lit at night), doors, beds,
    // tables and chairs, chests and barrels, carpets: by the neighbourhood, so they come and go with the town
    ...(() => {
      const cells = new Map<string, (string | number)[][]>();
      for (const t of MC_THINGS) if (t[0] === 'mcdoor' || t[0] === 'mcgate') MC_DOOR_CELLS.add(Math.floor(+t[1]) + ',' + t[2] + ',' + Math.floor(+t[3]));
      for (const t of MC_THINGS) { const k = Math.floor(+t[1] / 48) + ',' + Math.floor(+t[3] / 48); let l = cells.get(k); if (!l) cells.set(k, (l = [])); l.push(t); }
      return [...cells].map(([cell, here]) => ({
        id: 'mcthings-' + cell, name: '', x: Math.round(here.reduce((a, t) => a + +t[1], 0) / here.length), z: Math.round(here.reduce((a, t) => a + +t[3], 0) / here.length), r0: 0, r1: 0,
        build: (s: Site) => {
          for (const [t, x, y, z, ry, extra] of here) {
            // (no torches stood on floors or the ground: only those on walls; owner 2026-11-05)
            if (t === 'mctorch' && +extra !== 1) continue;
            // a door that swings, shut across its doorway till someone comes up to it (as the game's other doors)
            // a door or a gate that swings, shut across its doorway till someone comes up to it (as the game's other doors):
            // hung on the jamb to one side, and the second of a pair on the other jamb, so the two meet in the middle
            // the open gates round the top of the trident statue by the main bridge are an awning, not gates (owner
            // 2026-11-20: "the fence gates in front of the trident are supposed to be an awning"): sea-green canvas
            // over each one, sloping out from the statue
            if (t === 'mcgate' && +y === TRIDENT_AWNING.y && +x >= TRIDENT_AWNING.x0 && +x <= TRIDENT_AWNING.x1 && +z >= TRIDENT_AWNING.z0 && +z <= TRIDENT_AWNING.z1) {
              const A = TRIDENT_AWNING, ex = +x <= A.x0 ? -1 : +x >= A.x1 ? 1 : 0, ez = +z <= A.z0 ? -1 : +z >= A.z1 ? 1 : 0;
              // a side gate faces out sideways, a gate on the end rows out along the length (the corners go with the ends)
              const r = ez ? (ez > 0 ? 0 : Math.PI) : ex > 0 ? Math.PI / 2 : -Math.PI / 2;
              s.props.push({ t: 'awning', x: +x - Math.sin(r) * 0.5, y: +y + 1.25, z: +z - Math.cos(r) * 0.5, ry: r, color: '#2f6f66', len: 1.02 });
              continue;
            }
            if (t === 'mcgate' || t === 'mcdoor') {
              let r = +ry;
              const cell = (dx: number, dz: number) => Math.floor(+x + dx) + ',' + y + ',' + Math.floor(+z + dz);
              if (MC_DOOR_CELLS.has(cell(-Math.cos(r), Math.sin(r)))) r += Math.PI;
              const nx = Math.sin(r), nz = Math.cos(r), tx = Math.cos(r), tz = -Math.sin(r);
              s.props.push({ t: 'furn', item: 'doorOpen', swing: true, doorKind: t === 'mcgate' ? 'gate' : 'cottage', x: +x - tx * 0.42 - nx * 0.5, y: +y, z: +z - tz * 0.42 - nz * 0.5, ry: r });
              continue;
            }
            const d: PropDesc = { t: t as PropType, x: +x, y: +y, z: +z, ry: +ry };
            if (t === 'furn') d.item = String(extra) as PropDesc['item'];
            // (Minecraft's beds face the other way to the game's)
            if (t === 'furn' && extra === 'bed') d.ry = +ry + Math.PI;
            else if (t === 'mctorch' || t === 'mclantern' || t === 'mcfire' || t === 'mcfence' || t === 'mcpumpkin') d.h = +extra;
            s.props.push(d);
          }
        },
      }));
    })(),
    // Verandah at work (data/content/verandahWork.ts): the quarry's carts and gear, and the lumberyard by the west road
    { id: 'ver-quarry', name: '', x: -3086, z: 2040, r0: 0, r1: 0, build: (s: Site) => { for (const p of QUARRY_PROPS) s.props.push({ ...p }); } },
    { id: 'ver-quay', name: '', x: -2895, z: 1900, r0: 0, r1: 0, build: (s: Site) => { for (const p of QUAY_PROPS) s.props.push({ ...p }); } },
    { id: 'ver-warehouse', name: '', x: -2873, z: 1937, r0: 0, r1: 0, build: (s: Site) => { for (const p of PORT_WAREHOUSE_PROPS) s.props.push({ ...p }); } },
    { id: 'ver-farmstore', name: '', x: -2685, z: 2226, r0: 0, r1: 0, build: (s: Site) => { for (const p of FARM_WAREHOUSE_PROPS) s.props.push({ ...p }); } },
    { id: 'ver-timberyard', name: '', x: -2858, z: 2180, r0: 0, r1: 0, build: (s: Site) => { for (const p of TIMBERYARD_PROPS) s.props.push({ ...p }); } },
    { id: 'ver-lumberyard', name: '', x: -3310, z: 2108, r0: 0, r1: 0, build: (s: Site) => { for (const p of LUMBERYARD_PROPS) s.props.push({ ...p }); } },
    { id: 'ver-butts', name: '', x: -3070, z: 1954, r0: 0, r1: 0, build: (s: Site) => { for (const p of BUTTS_PROPS) s.props.push({ ...p }); } },
    { id: 'ver-outpost', name: '', x: -3136, z: 2332, r0: 0, r1: 0, build: (s: Site) => { for (const p of OUTPOST_PROPS) s.props.push({ t: 'furn', item: p.item as PropDesc['item'], x: p.x, y: p.y, z: p.z, ry: p.ry }); } },
    // Black Gull Keep (data/dungeons.ts): the owner's castle west of the Charter yard, its keep held by wreckers;
    // a group goes in at the south gate, through the great hall to the gaoler, up to the chamber on the second
    // floor for the lampman, and up the tower to the captain on the top floor (no halls to build: the owner's own)
    // The Sunken Temple: the owner's temple in the pit by the bamboo house stood lower than the world reaches, so the
    // game's own stands in its place (scripts/mc/temple.cjs); a public dungeon, its dead at their offices
    // The Tregarthen Vaults: the owner's dark brick crypt on the hill south of the town, a delve from its doors on the
    // hilltop, round the ring of the upper crypt, down past the household's levels to the great vault at the bottom
    // The Drowned Cistern: the owner's flooded build under the farm, drained (its deepest pits were under the floor the
    // world reaches, and are fires now); down from the corridors under the barns to the great hall at the bottom
    { id: 'delve-cistern', name: 'The Drowned Cistern', x: -2759, z: 2246, r0: 0, r1: 0, build: (s: Site) => {
      const m = (x: number, y: number, z: number, t: string): [number, number, number, string] => [x, y, z, t];
      s.act = {
        kind: 'delve',
        door: [-2759.5, 16, 2245.5],
        // (owner 2026-11-13, the bottom half brought in: the corridor north of the hall has no floor in the owner's build, so its
        // three are down on the -4 corridor under it now; the -2 level and the great bottom hall at -13 have their own)
        spawns: [m(-2771.5, 6, 2236.5, 'zm_shambler'), m(-2747.5, 6, 2236.5, 'zm_shambler'), m(-2771.5, 6, 2244.5, 'zm_runner'),
          m(-2758.5, -4, 2239.5, 'zm_shambler'), m(-2765.5, -4, 2229.5, 'zm_runner'), m(-2755.5, -4, 2230.5, 'zm_bloat'),
          m(-2755.5, -2, 2253.5, 'zm_shambler'), m(-2755.5, -2, 2260.5, 'zm_runner'), m(-2748.5, -2, 2264.5, 'zm_shambler'), m(-2743.5, -2, 2254.5, 'zm_bloat'),
          m(-2741.5, -13, 2247.5, 'zm_shambler'), m(-2738.5, -13, 2252.5, 'zm_runner'), m(-2748.5, -13, 2263.5, 'zm_bloat'), m(-2746.5, -13, 2259.5, 'zm_shambler'),
          m(-2752.5, -13, 2244.5, 'zm_runner'), m(-2750.5, -13, 2250.5, 'zm_shambler'), m(-2754.5, -13, 2270.5, 'zm_bloat'), m(-2739.5, -13, 2264.5, 'zm_shambler'),
          m(-2764.5, 1, 2247.5, 'zm_shambler'), m(-2754.5, 1, 2247.5, 'zm_shambler'),
          m(-2770.5, 1, 2256.5, 'zm_runner'), m(-2748.5, 1, 2256.5, 'zm_bloat'), m(-2775.5, 1, 2258.5, 'zm_shambler'), m(-2744.5, 1, 2258.5, 'zm_shambler')],
        boss: [-2759.5, 1, 2256.5, 'zm_trudgeon'],
        chest: [-2766.5, 1, 2259.5],
      };
      s.props.push({ t: 'furn', item: 'chest', x: -2766.5, y: 1, z: 2259.5, ry: 0 });
      // the bottom hall: what the drowned left at the bottom, a lantern or two, and the ladder up out of it
      s.props.push({ t: 'furn', item: 'chest', x: -2749.5, y: -13, z: 2256.5, ry: Math.PI });
      for (const [x, z] of [[-2742.5, 2240.5], [-2752.5, 2266.5], [-2745.5, 2232.5]]) s.props.push({ t: 'glow', x, y: -11, z, r: 7, color: '#9ac8b0', lit: true } as PropDesc);
      for (let y = CISTERN_LADDER.y0; y <= CISTERN_LADDER.y1; y++) s.props.push({ t: 'mcladder', x: CISTERN_LADDER.x, y, z: CISTERN_LADDER.z, ry: CISTERN_LADDER.ry } as PropDesc);
      // the pits' fire, where they went down below the floor
      for (const [x, z] of [[-2776.5, 2253.5], [-2742.5, 2253.5], [-2776.5, 2260.5], [-2742.5, 2260.5], [-2765.5, 2229.5], [-2753.5, 2229.5]]) {
        s.props.push({ t: 'flame', x, y: 1.2, z, r: 1.4 } as PropDesc);
        s.props.push({ t: 'glow', x, y: 1.6, z, r: 2.6, color: '#ff7a30', lit: true } as PropDesc);
      }
      for (const [x, z] of [[-2758.5, 2236.5], [-2749.5, 2258.5], [-2772.5, 2255.5]]) s.props.push({ t: 'furn', item: 'bones', x, y: 1, z, ry: x });
    } },
    { id: 'delve-crypt', name: 'The Tregarthen Vaults', x: -2986, z: 2490, r0: 0, r1: 0, build: (s: Site) => {
      const m = (x: number, y: number, z: number, t: string): [number, number, number, string] => [x, y, z, t];
      s.act = {
        kind: 'delve',
        door: [-3002.5, 27, 2492.5],
        spawns: [m(-2989.5, 27, 2486.5, 'cr_bones'), m(-2984.5, 27, 2486.5, 'cr_bones'), m(-2988.5, 27, 2494.5, 'cr_wrapped'), m(-2985.5, 27, 2494.5, 'cr_bowman'),
          m(-2991.5, 18, 2499.5, 'cr_wrapped'), m(-2984.5, 18, 2499.5, 'cr_bones'), m(-2988.5, 18, 2501.5, 'cr_bowman'),
          m(-2990.5, 11, 2498.5, 'cr_bones'), m(-2985.5, 11, 2497.5, 'cr_wrapped'), m(-2980.5, 8, 2483.5, 'cr_wrapped'), m(-2991.5, 8, 2484.5, 'cr_bones')],
        boss: [-2986.5, 8, 2482.5, 'cr_tregarthen'],
        chest: [-2993.5, 8, 2482.5],
      };
      s.props.push({ t: 'furn', item: 'chest', x: -2993.5, y: 8, z: 2482.5, ry: Math.PI / 2 });
      for (const [x, y, z] of [[-2988.5, 8, 2480.5], [-2984.5, 8, 2480.5], [-2990.5, 11, 2500.5], [-2986.5, 18, 2496.5]]) s.props.push({ t: 'furn', item: 'candles', x, y, z, ry: 0 });
      for (const [x, y, z] of [[-2978.5, 8, 2481.5], [-2994.5, 8, 2480.5], [-2983.5, 11, 2499.5], [-2990.5, 27, 2493.5]]) s.props.push({ t: 'furn', item: 'bones', x, y, z, ry: x });
      s.props.push({ t: 'sign', x: -3001.5, y: 27, z: 2492.5, ry: -Math.PI / 2, text: 'The Tregarthen Vaults' });
    } },
    // The Sunken Temple (owner 2026-11-07: "the actual dungeon"): the owner's own temple under the hill east of the pit,
    // brought up into the game by scripts/mc/templelift.ts; a group goes in at the doorway in the pit's east wall, through
    // the west hall to the ringing chamber, up into the great hall, and down to the sanctum at the south end
    // (data/dungeons.ts 'gd-temple'). The temple in the pit (scripts/mc/temple.cjs) is its forecourt.
    { id: 'gd-temple', name: 'The Sunken Temple', x: -3384, z: 2464, r0: 0, r1: 0, build: (s: Site) => {
      s.act = {
        kind: 'group',
        arrive: [-3400.5, 1, 2452.5],
        exit: [-3401.5, 1, 2450.5],
        packs: [
          [[-3396.5, 1, 2449.5, 'tp_acolyte'], [-3392.5, 1, 2452.5, 'tp_acolyte'], [-3396.5, 1, 2456.5, 'tp_acolyte']],
          [[-3392.5, 1, 2457.5, 'tp_bellkeeper'], [-3390.5, 1, 2455.5, 'tp_sexton']],
          [[-3393.5, 1, 2476.5, 'tp_acolyte'], [-3391.5, 1, 2476.5, 'tp_sexton']],
          [[-3383.5, 8, 2447.5, 'tp_acolyte'], [-3384.5, 8, 2450.5, 'tp_bellkeeper']],
          [[-3384.5, 8, 2464.5, 'tp_sexton'], [-3382.5, 8, 2468.5, 'tp_acolyte']],
          [[-3372.5, 1, 2452.5, 'tp_acolyte'], [-3368.5, 1, 2455.5, 'tp_bellkeeper'], [-3365.5, 1, 2450.5, 'tp_acolyte']],
          [[-3369.5, 1, 2464.5, 'tp_sexton'], [-3369.5, 1, 2468.5, 'tp_acolyte']],
        ],
        bosses: [
          { at: [-3394.5, 1, 2478.5], type: 'tp_polglase', crew: [[-3392.5, 1, 2476.5, 'tp_bellkeeper']] },
          { at: [-3383.5, 8, 2456.5], type: 'tp_carlyon' },
          { at: [-3369.5, 1, 2479.5], type: 'tp_maddern', crew: [[-3372.5, 1, 2477.5, 'tp_acolyte'], [-3366.5, 1, 2477.5, 'tp_acolyte']] },
        ],
        chest: [-3364.5, 1, 2484.5],
      };
      s.props.push({ t: 'furn', item: 'chest', x: -3364.5, y: 1, z: 2484.5, ry: -Math.PI / 2 });
      // the forecourt in the pit: its candles and lanterns, the sign at the top of the stair
      for (const [x, z] of [[-3420.5, 2433.5], [-3418.5, 2433.5], [-3422.5, 2435.5], [-3416.5, 2435.5]]) s.props.push({ t: 'furn', item: 'candles', x, y: x === -3420.5 || x === -3418.5 ? 3 : 2, z, ry: 0 });
      for (const x of [-3422.5, -3416.5]) s.props.push({ t: 'lantern', x, y: 2, z: 2447.5, ry: 0 });
      for (const z of [2449.5, 2455.5]) s.props.push({ t: 'lantern', x: -3404.5, y: 2, z, ry: 0 });
      s.props.push({ t: 'sign', x: -3408.5, y: 20, z: 2478.5, ry: 0, text: 'The Sunken Temple' });
    } },
    // Black Gull Keep (owner 2026-11-07: "a public dungeon, like ESO's"): the wreckers in the owner's castle west of the
    // Charter yard, there for anyone who walks in, coming back as the open world's do; its three named Black Gulls are its
    // group bosses, Captain Ennor at the top of the tower; its chest gives the Black Gull set
    { id: 'pd-blackgull', name: 'Black Gull Keep', x: -3384, z: 2114, r0: 0, r1: 0, build: (s: Site) => {
      const m = (x: number, y: number, z: number, t: string): [number, number, number, string] => [x, y, z, t];
      s.act = {
        kind: 'dungeon',
        spawns: [
          m(-3372.5, 18, 2112.5, 'dg_bg_wrecker'), m(-3371.5, 18, 2115.5, 'dg_bg_wrecker'), m(-3374.5, 18, 2114.5, 'dg_bg_lamp'),
          m(-3380.5, 18, 2111.5, 'dg_bg_hound'), m(-3379.5, 18, 2116.5, 'dg_bg_hound'), m(-3381.5, 18, 2114.5, 'dg_bg_wrecker'),
          m(-3377.5, 29, 2105.5, 'dg_bg_wrecker'), m(-3376.5, 29, 2106.5, 'dg_bg_wrecker'), m(-3373.5, 29, 2108.5, 'dg_bg_lamp'),
          m(-3394.5, 29, 2120.5, 'dg_bg_hound'), m(-3391.5, 29, 2120.5, 'dg_bg_hound'),
          m(-3384.5, 39, 2106.5, 'dg_bg_wrecker'), m(-3382.5, 39, 2106.5, 'dg_bg_wrecker'), m(-3384.5, 39, 2120.5, 'dg_bg_lamp'), m(-3382.5, 39, 2119.5, 'dg_bg_hound'),
        ],
        guards: [m(-3395.5, 18, 2113.5, 'dg_bg_skewes'), m(-3384.5, 29, 2113.5, 'dg_bg_vellanoweth')],
        boss: m(-3384.5, 48, 2116.5, 'dg_bg_ennor'),
        chest: [-3384.5, 48, 2110.5],
        door: [-3384.5, 17, 2139.5],
      };
      s.props.push({ t: 'furn', item: 'chest', x: -3384.5, y: 48, z: 2110.5, ry: 0 });
    } },
    { id: 'ver-stage', name: '', x: -2866, z: 2040, r0: 0, r1: 0, build: (s: Site) => { for (const p of STAGE_PROPS) s.props.push({ ...p } as PropDesc); } },
    { id: 'ver-square', name: '', x: -3123, z: 2099, r0: 0, r1: 0, build: (s: Site) => { for (const p of SQUARE_STALLS) s.props.push({ t: 'stall', ...p }); } },
    { id: 'ver-gorran', name: '', x: -3376, z: 2298, r0: 0, r1: 0, build: (s: Site) => { for (const p of GORRAN_PROPS) s.props.push({ ...p }); } },
    { id: 'ver-bankvault', name: '', x: -2995, z: 2113, r0: 0, r1: 0, build: (s: Site) => { for (const p of BANK_VAULT_PROPS) s.props.push({ t: 'furn', item: p.item as PropDesc['item'], x: p.x, y: 15, z: p.z, ry: p.ry }); s.props.push({ t: 'lantern', x: -2992.5, y: 15, z: 2111.5, ry: 0 }); } },
    { id: 'ver-post', name: '', x: -2966, z: 2120, r0: 0, r1: 0, build: (s: Site) => { for (const p of POST_COUNTER) s.props.push({ t: 'furn', item: p.item as PropDesc['item'], x: p.x, y: 21, z: p.z, ry: p.ry }); } },
    // The Verandah Library, done over (data/content/verandahLibrary.ts)
    { id: 'ver-library', name: '', x: -2945, z: 2108, r0: 0, r1: 0, build: (s: Site) => { for (const p of LIBRARY_PROPS) s.props.push({ t: 'furn', item: p.item as PropDesc['item'], x: p.x, y: 23, z: p.z, ry: p.ry }); } },
    // King Edmund's throne, at the end of the red carpet in his hall (data/content/verandahCourt.ts)
    { id: 'ver-court', name: '', x: THRONE.x, z: THRONE.z, r0: 0, r1: 0, build: (s: Site) => { s.props.push({ t: 'furn', item: 'throne' as PropDesc['item'], x: THRONE.x, y: THRONE.y, z: THRONE.z, ry: THRONE.ry }); } },
    // A FOR SALE board by every door of each of Verandah's houses for sale (owner 2026-11-06: "buyable homes need for sale
    // signs out front like the rest of the world"); it comes down while someone holds the house (game/Game.ts saleBoards)
    ...VERANDAH_HOMES.map((h) => ({ id: 'vhs-' + h.id, name: '', x: h.doors[0][0], z: h.doors[0][1], r0: 0, r1: 0, build: (s: Site) => {
      for (const [dx, dz, ry] of h.doors) {
        const ox = Math.sin(ry), oz = Math.cos(ry), sx = Math.cos(ry), sz = -Math.sin(ry);
        s.props.push({ t: 'sign', x: dx + 0.5 + ox * 1.2 + sx * 1.3, y: h.base, z: dz + 0.5 + oz * 1.2 + sz * 1.3, ry, text: 'FOR SALE\n' + h.name + '\n' + h.price.toLocaleString() + ' marks' });
      }
    } })),
    // The City Hall's furnishings (data/content/verandahHalls.ts)
    { id: 'ver-cityhall', name: '', x: -2967, z: 2081, r0: 0, r1: 0, build: (s: Site) => { for (const p of CITY_HALL_PROPS) s.props.push(p.t ? ({ ...p, y: p.y ?? 23 } as PropDesc) : { t: 'furn', item: p.item as PropDesc['item'], x: p.x, y: p.y ?? 23, z: p.z, ry: p.ry }); } },
    // Awschitz Fort, the owner's walled fort west of the town, garrisoned (scripts/mc/awschitz.cjs; its garrison and props data/content/awschitz.ts)
    { id: 'awschitz', name: 'Awschitz Fort', x: -3445, z: 1960, r0: 0, r1: 0, build: (s: Site) => { for (const p of AWSCHITZ_PROPS) s.props.push(p.t ? (p as PropDesc) : { t: 'furn', item: p.item as PropDesc['item'], x: p.x, y: p.y, z: p.z, ry: p.ry }); } },
    { id: 'awschitz-dock', name: '', x: -3328, z: 1961, r0: 0, r1: 0, build: (s: Site) => { for (const p of AWSCHITZ_DOCK_PROPS) s.props.push(p as PropDesc); } },
    // The King's Dock north of the fort and more of its yard (scripts/mc/awschitz-navy.cjs; data/content/awschitz.ts)
    { id: 'awschitz-navy', name: '', x: -3441, z: 1880, r0: 0, r1: 0, build: (s: Site) => { for (const p of AWSCHITZ_NAVY_PROPS) s.props.push(p.t ? (p as PropDesc) : { t: 'furn', item: p.item as PropDesc['item'], x: p.x, y: p.y, z: p.z, ry: p.ry }); } },
    { id: 'awschitz-yard', name: '', x: -3380, z: 1955, r0: 0, r1: 0, build: (s: Site) => { for (const p of AWSCHITZ_YARD_PROPS) s.props.push(p.t ? (p as PropDesc) : { t: 'furn', item: p.item as PropDesc['item'], x: p.x, y: p.y, z: p.z, ry: p.ry }); } },
    // The Screaming Mermaid's tables and chairs, real ones where the Minecraft fence posts and stairs came over as blocks (scripts/mc/verandah-furn.cjs)
    { id: 'ver-furn', name: '', x: -2836, z: 1942, r0: 0, r1: 0, build: (s: Site) => { for (const p of VERANDAH_FURN) s.props.push({ t: 'furn', item: p.item as PropDesc['item'], x: p.x, y: p.y, z: p.z, ry: p.ry }); } },
    // Xavier's show room upstairs on the high street: one of each piece he sells (data/content/verandahShops.ts)
    { id: 'ver-xavier', name: '', x: -2861, z: 2108, r0: 0, r1: 0, build: (s: Site) => { for (const p of [...XAVIER_SHOWROOM, ...SHOP_COUNTERS]) s.props.push({ t: 'furn', item: p.item as PropDesc['item'], x: p.x, y: p.y, z: p.z, ry: p.ry }); } },
    // The smugglers' den in the Fortress (data/content/smugglersDen.ts; its blocks reworked by scripts/mc/edits.ts):
    // the cargo, the lamps, the new signs and the boats at the jetties
    { id: 'mc-den', name: '', x: Math.round(mcToGame('seafort', -985, 63, 915)[0]), z: Math.round(mcToGame('seafort', -985, 63, 915)[2]), r0: 0, r1: 0, build: (s: Site) => {
      for (const d of DEN_PROPS) { const [x, y, z] = mcToGame('seafort', d.x + 0.5, d.y, d.z + 0.5); s.props.push({ ...d, t: d.t as PropType, x, y, z, ry: (d.ry ?? 0) - (d.t === 'mcsign' ? Math.PI / 2 : 0) } as PropDesc); }
      for (const [bx, bz, ry] of DEN_BOATS) { const [x, , z] = mcToGame('seafort', bx + 0.5, 63, bz + 0.5); s.props.push({ t: 'boat', x, y: SEA - 0.55, z, ry: ry - Math.PI / 2 }); }
    } },
    // The jumping puzzles (data/jumpPuzzles.ts)
    // (the stacks stand in open sea: no ground levelled round them)
    ...JUMP_PUZZLES.map((p) => ({ id: p.id, name: p.name, x: p.x, z: p.z, r0: p.theme === 'selkie' ? 0 : 12, r1: p.theme === 'selkie' ? 0 : 22, build: (s: Site, b: number) => buildPuzzle(s, b, p) })),
    { id: 'coldhearth', name: 'Kelderby', x: 300, z: 1460, r0: 20, r1: 32, build: (s, b) => { buildHamlet(s, b, 300, 1460, 'slate', 3); placeMonuments(s, 'kelderby', 0, (x, z) => Math.floor(heightAt(x, z))); } },
    { id: 'starwatch', name: 'Scarth Watch', x: 600, z: 1700, r0: 12, r1: 22, build: (s, b) => buildObservatory(s, b) },
    { id: 'temple', name: 'Glass Kirk', x: 1190, z: 1800, r0: 18, r1: 30, build: (s, b) => buildTemple(s, b) },
    { id: 'bothy', name: 'Hale\'s Fold', x: 382, z: 1380, r0: 18, r1: 30, build: (s, b) => buildBothy(s, b) },
    { id: 'skyisles', name: 'The Weatherholms', x: 900, z: 1640, r0: 0, r1: 0, build: (s) => buildIslands(s) },
    { id: 'mewstones', name: 'The Mewstones', x: MEW.x, z: MEW.z, r0: 16, r1: 30, h: SEA + 8, build: (s, b) => buildMewstones(s, b) },
    // The rest of the isle: the stones it's named for, a croft, the bat caves under the fell, a wreck, the fell top
    { id: 'sc-mewring', name: 'The Mew Stones', x: 2735, z: 705, r0: 12, r1: 20, build: (s, b) => buildMewRing(s, b) },
    { id: 'croft-bolitho', name: 'Bolitho\'s Croft', x: 2410, z: 775, r0: 14, r1: 22, build: (s, b) => buildMewCroft(s, b) },
    { id: 'delve-gullery', name: 'The Gullery', x: 2480, z: 600, r0: 20, r1: 30, build: (s, b) => buildUnderworks(s, b, 'gullery') },
    // The great cabins of the ships players own, out in the empty north-west of the sea (data/cabins.ts)
    { id: 'cabins', name: 'Great cabins', x: CABIN_ANCHOR.x + 7, z: CABIN_ANCHOR.z + 65, r0: 0, r1: 0, build: (s) => buildCabins(s) },
    { id: 'wreck-margery', name: 'Wreck of the Margery', x: 2778, z: 585, r0: 0, r1: 0, build: (s) => buildMewWreck(s) },
    { id: 'vista-mewfell', name: 'Vista: Mew Fell', x: 2530, z: 650, r0: 0, r1: 0, build: (s) => buildVista(s) },
    // Public dungeons and delves (open to anyone who finds them), vistas, and the wonders of the realm
    { id: 'pd-mortlake', name: 'Mortlake Cellars', x: 322, z: 1018, r0: 34, r1: 50, h: 30, build: (s, b) => buildUnderworks(s, b, 'mortlake') },
    { id: 'pd-blackcut', name: 'The Black Cut', x: 1067, z: 1180, r0: 34, r1: 50, build: (s, b) => buildUnderworks(s, b, 'blackcut') },
    { id: 'delve-badger', name: 'Badger Holt', x: 567, z: 539, r0: 20, r1: 30, h: 27, build: (s, b) => buildUnderworks(s, b, 'badger') },
    { id: 'delve-culvert', name: 'Withy Culvert', x: 900, z: 640, r0: 20, r1: 30, h: 27, build: (s, b) => buildUnderworks(s, b, 'culvert') },
    { id: 'delve-smugglers', name: 'Smugglers\' Hole', x: 1660, z: 1090, r0: 20, r1: 30, h: 28, build: (s, b) => buildUnderworks(s, b, 'smugglers') },
    { id: 'delve-tinner', name: 'Tinner\'s Adit', x: 826, z: 1274, r0: 20, r1: 30, h: 28, build: (s, b) => buildUnderworks(s, b, 'tinner') },
    { id: 'delve-seep', name: 'The Cold Seep', x: 700, z: 1560, r0: 20, r1: 30, build: (s, b) => buildUnderworks(s, b, 'seep') },
    // Cocky Road (data/cockyRoad.ts): the Henwife's cottage, and the old drove road east of it, lane by lane
    { id: 'henwife', name: 'The Henwife\'s', x: HENWIFE.x, z: HENWIFE.z, r0: 9, r1: 16, h: 20, build: (s, b) => buildHenwife(s, b) },
    { id: 'cocky-road', name: 'Cocky Road', x: COCKY.x + COCKY.lanes / 2, z: COCKY.z, r0: 0, r1: 0, build: (s) => buildCockyRoad(s) },
    { id: 'delve-hob', name: 'Hob\'s Barrow', x: 150, z: 760, r0: 20, r1: 30, h: 33, build: (s, b) => buildUnderworks(s, b, 'hob') },
    { id: 'vista-northhead', name: 'Vista: Gannet Head', x: 1050, z: -200, r0: 0, r1: 0, build: (s) => buildVista(s) },
    { id: 'vista-westcape', name: 'Vista: Cape Wrath', x: -170, z: 640, r0: 0, r1: 0, build: (s) => buildVista(s) },
    { id: 'vista-gulf', name: 'Vista: the Gulf Cliffs', x: 1468, z: 1420, r0: 0, r1: 0, build: (s) => buildVista(s) },
    { id: 'vista-raddle', name: 'Vista: Red Knoll', x: 1226, z: 1080, r0: 0, r1: 0, build: (s) => buildVista(s) },
    { id: 'vista-scarth', name: 'Vista: Scarth Edge', x: 908, z: 1900, r0: 0, r1: 0, build: (s) => buildVista(s) },
    { id: 'vista-hagworm', name: 'Vista: Wychwood Rise', x: 330, z: 1150, r0: 0, r1: 0, build: (s) => buildVista(s) },
    { id: 'vista-turnpike', name: 'Vista: Beacon Hill', x: 585, z: 144, r0: 0, r1: 0, build: (s) => buildVista(s) },
    { id: 'vista-southhead', name: 'Vista: the Lizard', x: 693, z: 2269, r0: 0, r1: 0, build: (s) => buildVista(s) },
    { id: 'sc-weeping', name: 'The Weeping Stair', x: 470, z: 1250, r0: 0, r1: 0, build: (s, b) => buildWeepingStair(s, b) },
    { id: 'sc-arch', name: 'The Kelpie Arch', x: -310, z: 700, r0: 0, r1: 0, build: (s) => buildSeaArch(s) },
    { id: 'sc-colossus', name: 'The Stone King', x: 1365, z: 1054, r0: 30, r1: 44, build: (s, b) => buildColossus(s, b) },
    { id: 'sc-drowned', name: 'The Drowned Bell-tower', x: 1560, z: 1500, r0: 0, r1: 0, build: (s) => buildDrownedTower(s) },
    // A long barrow on Tolmen Moor that the frost cracked open (the Waits' storyline: data/content/waits.ts)
    { id: 'carne', name: 'Carne Barrow', x: CARNE.x, z: CARNE.z, r0: 0, r1: 0, build: (s) => buildCarne(s) },
    // A round barrow south-west of Scarrow Tor, cut into by the school (data/content/tolmenMore.ts, The Children's Barrow)
    { id: 'pellow', name: 'Pellow\'s Barrow', x: 304, z: 3012, r0: 0, r1: 0, build: (s) => buildPellow(s) },
    // The roofless chapel at Carne Cross, which keeps its bell (the Passing Bell: data/content/passingBell.ts)
    { id: 'carnecross', name: 'Carne Cross', x: CARNE_CROSS.x, z: CARNE_CROSS.z, r0: 0, r1: 0, build: (s) => buildCarneCross(s) },
    // Under the sea: the parish the tower belonged to, and a reef that wrecks ships off the Fleet Coast
    // The outer lands' towns, at the far ends of the roads over the necks
    { id: 'cragsby', name: 'Cragsby', x: CRAGSBY.x, z: CRAGSBY.z, r0: 22, r1: 34, build: (s, b) => buildOuterTown(s, b, 'cragsby') },
    { id: 'holme', name: 'Holme Staithe', x: HOLME.x, z: HOLME.z, r0: 22, r1: 34, build: (s, b) => buildOuterTown(s, b, 'holme') },
    { id: 'scarrow', name: 'Scarrow Tor', x: SCARROW.x, z: SCARROW.z, r0: 22, r1: 34, build: (s, b) => buildOuterTown(s, b, 'scarrow') },
    { id: 'delve-holmsey', name: 'Holmsey', x: 1512, z: 1500, r0: 0, r1: 0, sea: true, build: (s) => buildHolmsey(s) },
    { id: 'dive-grindles', name: 'The Grindles', x: 1905, z: 1032, r0: 0, r1: 0, sea: true, build: (s) => buildGrindles(s) },
    // Group dungeons: buried halls, entered by a door elsewhere (the Old Man's from Sallow Pit's chamber)
    { id: 'gd-oldman', name: 'The Old Man\'s Workings', x: 254, z: -58, r0: 0, r1: 0, under: true, build: (s) => buildOldMan(s) },
    // The Endless Tower (data/tower.ts): the tower by the Turnpike, and its eight halls under it
    { id: 'endless-tower', name: 'The Endless Tower', x: TOWER.x, z: TOWER.z, r0: 14, r1: 22, build: (s, b) => buildEndlessTower(s, b) },
    { id: 'tower-halls', name: 'The Endless Tower', x: TOWER.x, z: TOWER.z + 60, r0: 0, r1: 0, under: true, build: (s) => buildTowerHalls(s) },
    // The law (data/justice.ts): the Charter's cells under the Weighhouse, and the Ropewalk Cellar under Gullmouth
    ...GAOLS.filter((g) => landOf(g) === 'counties').map((g): Named => ({ id: g.id, name: 'The gaol', x: g.x, z: g.z, r0: 0, r1: 0, under: true, build: (s) => buildGaol(s, g) })),
    ...REFUGES.filter((r) => landOf(r) === 'counties').map((r): Named => ({ id: r.id, name: r.name, x: r.x, z: r.z, r0: 0, r1: 0, under: true, build: (s) => buildRefuge(s, r) })),
    { id: 'sc-pools', name: 'The Kingfisher Steps', x: 266, z: 880, r0: 0, r1: 0, build: (s, b) => buildKingfisherSteps(s, b) },
    { id: 'sc-crater', name: 'The Kettle', x: 807, z: 2070, r0: 0, r1: 0, build: (s, b) => buildGreatStarfall(s, b) },
    // (after the Kettle, so the crack into its north wall is cut through the crater's rim)
    { id: 'gd-kettle', name: 'Under the Kettle', x: 760, z: 1990, r0: 0, r1: 0, under: true, build: (s) => buildUnderKettle(s) },
    // World bosses' lairs and the Shardfalls' landing grounds (data/activities.ts says when they're used)
    ...WORLD_BOSSES.map((b): Named => ({ id: 'lair-' + b.id, name: LAIR_NAMES[b.id], x: b.x, z: b.z, r0: 20, r1: 32, build: (s, g) => buildLair(s, g, b.type) })),
    ...SHARDFALLS.map(([x, z], i): Named => ({ id: 'shardfall-' + i, name: 'Shardfall ground', x, z, r0: 12, r1: 22, build: (s, g) => buildShardGround(s, g) })),
    { id: 'wreck', name: 'The Gannet\'s Wreck', x: coastX(780) + 22, z: 780, r0: 0, r1: 0, build: (s) => buildWreck(s, coastX(780) + 22, 780) },
    // Stables outside the towns (data/stables.ts)
    ...STABLES.filter((st) => !st.bare).map((st): Named => ({ id: st.id, name: st.name, x: st.x, z: st.z, r0: 0, r1: 0, build: (s) => buildStable(s, st) })),
    // The trades in the country: vineyards, the brewhouse, the dairy, the glasshouse... (data/businesses.ts)
    ...BUSINESSES.map((b): Named => ({ id: 'bz-' + b.id, name: b.name, x: b.x, z: b.z, r0: 26, r1: 38, build: (s, g) => buildBusiness(s, g, b) })),
    // Inkholm, the mushroom isle (data/inkholm.ts)
    { id: 'ink-gillsby', name: 'Gillsby Staithe', x: GILLSBY.x, z: GILLSBY.z, r0: 26, r1: 38, h: SEA + 4, build: (s, b) => buildGillsby(s, b) },
    { id: 'ink-hythe', name: 'Black Hythe', x: HYTHE.x, z: HYTHE.z, r0: 22, r1: 34, h: SEA + 5, build: (s, b) => buildBlackHythe(s, b) },
    { id: 'ink-priory', name: 'Corra Priory', x: PRIORY.x, z: PRIORY.z, r0: 15, r1: 27, h: PRIORY.y, build: (s, b) => buildPriory(s, b) },
    ...REEKS.map((r): Named => ({ id: 'reek-' + r.id, name: r.name, x: r.x, z: r.z, r0: 7, r1: 13, build: (s, b) => buildReek(s, b, r) })),
    // The Teeth, off Saltpenny, where the captains the Table won't sit with lie up (data/teeth.ts)
    { id: 'teeth-gallows', name: 'Gallows Key', x: GALLOWS.x, z: GALLOWS.z, r0: 30, r1: 46, h: GALLOWS.y, build: (s, b) => buildGallows(s, b) },
    { id: 'teeth-careen', name: 'The Careen', x: CAREEN.x, z: CAREEN.z, r0: 14, r1: 22, h: CAREEN.y, build: (s, b) => buildCareen(s, b) },
    { id: 'teeth-smoke', name: 'Smoke Key', x: SMOKE.x, z: SMOKE.z, r0: 10, r1: 18, h: SMOKE.y, build: (s, b) => buildSmokeKey(s, b) },
    { id: 'teeth-chair', name: 'Ysolde\'s Chair', x: CHAIR.x, z: CHAIR.z, r0: 0, r1: 0, build: (s) => buildChair(s) },
    // The Sickle, the frozen isle in the far north sea (data/sickle.ts)
    { id: 'sickle-hookness', name: 'Hookness', x: HOOKNESS.x, z: HOOKNESS.z, r0: 46, r1: 66, h: HOOKNESS.y, build: (s, b) => buildHookness(s, b) },
    { id: 'sickle-westhorn', name: 'Westhorn Tower', x: WESTHORN.x, z: WESTHORN.z, r0: 0, r1: 0, build: (s) => buildWesthornTower(s) },
    { id: 'sickle-barrows', name: 'The Snowbarrows', x: SNOWBARROWS.x, z: SNOWBARROWS.z, r0: 26, r1: 40, build: (s, b) => buildSnowbarrows(s, b) },
    { id: 'sickle-wells', name: 'The Steam Wells', x: STEAM_WELLS.x, z: STEAM_WELLS.z, r0: 16, r1: 26, build: (s, b) => buildSteamWells(s, b) },
    { id: 'delve-glimmer', name: 'The Glimmer', x: GLIMMER.x, z: GLIMMER.z, r0: 20, r1: 30, build: (s, b) => buildUnderworks(s, b, 'glimmer') },
    // Kell, the clockwork isle (data/kell.ts)
    { id: 'kell-brasswick', name: 'Brasswick', x: BRASSWICK.x, z: BRASSWICK.z, r0: 42, r1: 58, h: BRASSWICK.y, build: (s, b) => buildBrasswick(s, b) },
    { id: 'kell-works', name: 'The Works', x: WORKS.x, z: WORKS.z, r0: 28, r1: 42, h: WORKS.y, build: (s, b) => buildKilnWorks(s, b) },
    ...VENTS.map((v): Named => ({ id: 'vent-' + v.id, name: v.name, x: v.x, z: v.z, r0: 7, r1: 13, build: (s, b) => buildVent(s, b, v) })),
    { id: 'gd-escapement', name: 'The Escapement', x: WORKS.x + 20, z: WORKS.z - 10, r0: 0, r1: 0, under: true, build: (s) => buildEscapement(s) },
    // Bandit forts in the back country (data/forts.ts)
    ...FORTS.map((f): Named => ({ id: 'fort-' + f.id, name: f.name, x: f.x, z: f.z, r0: 22, r1: 34, build: (s, b) => buildBanditFort(s, b, f) })),
    // Lodging houses, rooms let by the week (data/lodgings.ts)
    ...LODGINGS.filter((L) => landOf(L) === 'counties').map((L): Named => ({ id: L.id, name: L.name, x: L.x, z: L.z, r0: 0, r1: 0, build: (s) => (L.rooms ? furnishLetRooms(s, L) : buildLodging(s, L)) })),
    // Morrow's, east across the sea
    ...morrowNamed(),
    // Serra's, far south (world/serra.ts)
    ...serraNamed(),
    // Bett Rook's ropewalk outside Gullmouth, and Dora Hurst's pottery outside the Works (data/ropewalk.ts, data/pottery.ts)
    { id: 'ropewalk', name: 'Rook\'s Ropewalk', x: ROPEWALK.alongX ? ROPEWALK.x0 + ROPEWALK.len / 2 : ROPEWALK.x0 + 3.5, z: ROPEWALK.alongX ? ROPEWALK.z0 + 3.5 : ROPEWALK.z0 + ROPEWALK.len / 2, r0: 0, r1: 0, build: (s) => buildRopewalk(s) },
    // Skua Rock, the Charter's prison in the bay off Gullmouth (data/skua.ts)
    { id: 'skua-rock', name: 'Skua Rock', x: SK.SKUA.x, z: SK.SKUA.z, r0: 0, r1: 0, build: (s) => buildSkuaRock(s) },
    // The Mirador, the houses on the scarp above Callis (data/mirador.ts)
    { id: 'callis-mirador', name: 'The Mirador', x: 8590, z: 796, r0: 0, r1: 0, build: (s) => buildMirador(s) },
    // The Charter Post's coaching yards, one at every stop on the roads (data/postStations.ts)
    // (Hollin Ford's is built with the village itself, on the starter grid the planner's blocks don't reach: structures.ts)
    ...POST_STATIONS.filter((y) => y.post !== 'hollin' && !y.bare).map((y): Named => ({ id: `post-${y.post}`, name: 'Charter Post', x: y.x, z: y.z, r0: 0, r1: 0, build: (s) => buildPostStation(s, y) })),
    // The ferries' jetties, one at every stop of every route (data/ferries.ts)
    ...FERRIES.flatMap((r) => FERRY_PLAN[r.id]!.piers.map((pl, k): Named => ({ id: `pier-${r.id}-${k}`, name: `${r.ship[4].toUpperCase() + r.ship.slice(5)}'s jetty`, x: pl.to[0], z: pl.to[1], r0: 0, r1: 0, build: (s) => buildPier(s, r, k) }))),
    // Hall Row outside Ansbury's south gate, the old companies' halls let to guilds (data/guildhalls.ts)
    { id: 'ansbury-halls', name: 'Hall Row', x: 916, z: 505, r0: 0, r1: 0, build: (s) => buildHallRow(s), flats: HALLS.map((h) => ({ x: h.x0 + h.w / 2, z: h.door === 's' ? h.z0 : h.z0 + h.d, r0: 14, r1: 20, h: h.base })) },
    { id: 'pottery', name: 'Hurst\'s Pottery', x: potteryAt(POTTERY_W / 2, POTTERY_D / 2)[0], z: potteryAt(POTTERY_W / 2, POTTERY_D / 2)[1], r0: 0, r1: 0, build: (s) => buildPottery(s) },
    // The Charter's estates by the Post towns, each a site of its own (data/estates.ts)
    ...ESTATES.map((e): Named => {
      const lots = LOTS.filter((l) => l.estate === e.name && l.town === e.town);
      const x = lots.reduce((a, l) => a + l.x0 + LOT_W / 2, 0) / lots.length, z = lots.reduce((a, l) => a + l.z0 + LOT_D / 2, 0) / lots.length;
      return { id: 'estate-' + e.id, name: e.name, x, z, r0: 0, r1: 0, build: (s) => buildLots(s, lots, e) };
    }),
  ];
  for (const n of named) {
    if (n.r1 > 0) flats.push({ x: n.x, z: n.z, r0: n.r0, r1: n.r1, h: n.h ?? Math.max(SEA + 2, Math.round(baseHeight(n.x, n.z))) });
    if (n.flats) flats.push(...n.flats);
  }
  {
    // Holme Staithe's mere, west of the town, that its staithe runs out into
    flats.push({ x: HOLME.x - 40, z: HOLME.z + 4, r0: 9, r1: 14, h: SEA - 3 });
    // Gullmouth's upper town inland of the harbour; Harrowgate's Company Row west of the palisade
    flats.push({ x: Math.floor(gullCoast) - 100, z: gullZ, r0: 44, r1: 64, h: SEA + 3 });
    flats.push({ x: 952, z: 1006, r0: 30, r1: 44, h: Math.max(SEA + 2, Math.round(baseHeight(1000, 1000))) });
    // The Charter's estates: each lot levelled to its floor (data/estates.ts), easing back into the land round it
    for (const l of LOTS) if (!WENDSIDE_LOTS.includes(l)) flats.push({ x: l.x0 + LOT_W / 2, z: l.z0 + LOT_D / 2, r0: 10, r1: 15, h: l.base });
  }

  // ---------------------------------------------------------------- Scattered points of interest
  const pois: { x: number; z: number; kind: string; region: RegionId }[] = [];
  const CELL = 176;
  // (the heart's scatter: the Counties only)
  for (let cz = 0; cz < OLD_EDGE / CELL; cz++) for (let cx = 0; cx < OLD_EDGE / CELL; cx++) {
    if (hash2(cx, cz, 501) > 0.8) continue;
    let x = Math.floor(cx * CELL + 30 + hash2(cx, cz, 502) * (CELL - 60));
    let z = Math.floor(cz * CELL + 30 + hash2(cx, cz, 503) * (CELL - 60));
    // Not astride Ansbury's outer wall (a stone ring was built through it): out past the wall instead.
    // Ones nearer than a ring's width only: the town was laid out round those further in
    const W = NEW_WALL;
    if (x > W.x0 - 9 && x < W.x1 + 9 && z > W.z0 - 9 && z < W.z1 + 9) {
      const d = [Math.abs(x - W.x0), Math.abs(x - W.x1), Math.abs(z - W.z0), Math.abs(z - W.z1)], m = Math.min(...d);
      // (twenty-eight out: the ring walk and its bank reach well past the wall, and a shrine jammed into their corner sits in a hole)
      if (m < 9) { if (m === d[0]) x = W.x0 - 28; else if (m === d[1]) x = W.x1 + 28; else if (m === d[2]) z = W.z0 - 28; else z = W.z1 + 28; }
    }
    if (x < GW + 40 && z < GW + 40) continue;
    if (x > 1800 || z < 50 || x < 50 || z > OLD_EDGE - 60) continue;
    const reg = regionAt(x, z).a;
    const h = baseHeight(x, z);
    // (by the heart's own roads: the outer lands' roads came later, and mustn't move these)
    if (h <= SEA + 1 || heartRoadDist(x, z) < 16 || riverDist(x, z) < 20 || lakeDist(x, z) < 10) continue;
    // (Stables and lodging houses came later, and were placed clear of these: they don't move them)
    if (named.some((n) => !n.sea && !n.under && !/^(st|lg|bz)-/.test(n.id) && Math.hypot(n.x - x, n.z - z) < 80)) continue;
    const kinds: Record<RegionId, string[]> = {
      greenwake: ['stones'], crownroad: ['shrine', 'ruintower', 'stones', 'farm'], brambledeep: ['mossruin', 'stones', 'camp', 'shrine'],
      verandah: ['ruintower', 'camp', 'stones'], saltwind: ['ruintower', 'camp', 'stones'], redstone: ['mine', 'camp', 'mesaruin', 'mine'], starfall: ['crystals', 'stones', 'ruintower', 'crystals'],
      gannet: ['shrine', 'ruintower', 'camp'], wrath: ['mossruin', 'camp', 'shrine'], tolmen: ['stones', 'ruintower', 'crystals'], inkholm: ['mossruin', 'stones'], kell: ['mine', 'stones'], sickle: ['stones', 'ruintower'],
      vikings: ['camp'], keys: ['camp', 'ruintower'], glades: ['mossruin', 'camp'], amberwold: ['mossruin', 'shrine', 'camp'], bright: ['ruintower', 'farm', 'shrine'],
      sunder: ['crystals', 'ruintower', 'stones'], glassflats: ['mesaruin', 'camp'], greywaste: ['mossruin', 'stones'], held: ['stones', 'ruintower'],
      shingle: ['camp', 'ruintower'], sallow: ['mossruin', 'shrine', 'camp'], hill: ['farm', 'shrine', 'ruintower'], shelves: ['mesaruin', 'stones', 'mine'], cane: ['camp', 'farm'], pitch: ['camp', 'mossruin'], burnt: ['mesaruin', 'crystals'],
    };
    const list = kinds[reg];
    const kind = list[Math.floor(hash2(cx, cz, 504) * list.length)];
    pois.push({ x, z, kind, region: reg });
    flats.push({ x, z, r0: 6, r1: 12, h: Math.round(h) });
  }
  // The outer lands' own scatter, numbered after the heart's so the heart's keep their ids
  const OCELL = 240;
  const scatter = (morrow: boolean) => {
  const OX = morrow ? MORROW_OX : 0;
  const outerKinds: Partial<Record<RegionId, string[]>> = morrow
    // Morrow's scatter: what each region has standing about in it
    // (no wild camps on Viking City's isles: the whole of them is town)
    ? { keys: ['camp', 'ruintower', 'camp'], glades: ['mossruin', 'camp', 'shrine'], amberwold: ['mossruin', 'shrine', 'camp', 'stones'], bright: ['ruintower', 'farm', 'shrine', 'farm'],
      sunder: ['crystals', 'ruintower', 'stones', 'mine'], glassflats: ['mesaruin', 'camp', 'crystals'], greywaste: ['mossruin', 'stones', 'camp'], held: ['stones', 'ruintower', 'stones'] }
    : { gannet: ['shrine', 'ruintower', 'camp', 'stones'], wrath: ['mossruin', 'camp', 'shrine', 'farm'], tolmen: ['stones', 'ruintower', 'camp', 'mine'] };
  for (let cz = Math.floor(WMIN / OCELL); cz * OCELL < WMAX; cz++) for (let cx = Math.floor(WMIN / OCELL); cx * OCELL < WMAX; cx++) {
    if (hash2(cx, cz, 511) > 0.7) continue;
    const x = OX + Math.floor(cx * OCELL + 30 + hash2(cx, cz, 512) * (OCELL - 60)), z = Math.floor(cz * OCELL + 30 + hash2(cx, cz, 513) * (OCELL - 60));
    const reg = regionAt(x, z).a, list = outerKinds[reg];
    if (!list || (!morrow && x > -140 && x < OLD_EDGE + 140 && z > -140 && z < OLD_EDGE + 140)) continue;
    const h = baseHeight(x, z);
    if (h <= SEA + 1 || roadDist(x, z) < 16 || [[10, 0], [-10, 0], [0, 10], [0, -10]].some(([dx, dz]) => Math.abs(baseHeight(x + dx, z + dz) - h) > 3)) continue;
    // (Stables and lodging houses came later, and were placed clear of these: they don't move them)
    // (In Morrow, clear of each town's whole ground: Callis is a city, far wider than 90)
    if (named.some((n) => !/^(st|lg|bz)-/.test(n.id) && Math.hypot(n.x - x, n.z - z) < (morrow ? Math.max(90, n.r1 + 20) : 90))) continue;
    pois.push({ x, z, kind: list[Math.floor(hash2(cx, cz, 514) * list.length)], region: reg });
    flats.push({ x, z, r0: 6, r1: 12, h: Math.round(h) });
  }
  };
  yield 'Charting the wild';
  scatter(false);
  scatter(true);

  setFlattenZones(flats);
  yield 'Grading the roads';
  // The outer lands' roads are graded: cut through the hills and banked over the hollows, never
  // more than a block's rise in two (the towns are flat already, so the grading starts from them)
  flats.push(...gradeRoads());
  setFlattenZones(flats);

  // Sites a builder adds besides its own (Ansbury's New Town wards)
  const extra: Site[] = [];
  for (const n of named) {
    const s: Site = { id: n.id, name: n.name, region: regionAt(n.x, n.z).a, x: n.x, z: n.z, r: 220, named: true, props: [], rects: [], impostor: [] };
    n.build(s, heightAt(n.x, n.z));
    sites.push(s);
  }
  sites.push(...extra);
  // The ground as built at a point: the land, with whatever the sites have laid on it or cut out of it
  // (a landing cut into a cliff is far below the land's own height there; a board stood on the land's
  // height floats over it)
  const builtGround = (fx: number, fz: number): number => {
    const x = Math.floor(fx), z = Math.floor(fz), land = heightAt(x, z);
    const col = new Map<number, number>();
    const at = (x & 31) + 32 * (z & 31);
    const a = O.map.get(chunkKey(x >> 5, z >> 5)) ?? [];
    for (let i = 0; i < a.length; i += 2) if (a[i] % 1024 === at) col.set(Math.floor(a[i] / 1024), a[i + 1]);
    for (let y = Math.min(BUILD_SY - 2, land + 24); y > 0; y--) {
      const id = col.get(y) ?? (y < land ? B.Stone : B.Air);
      if (id !== B.Air && id !== B.Water && id !== B.Barrier) return y + 1;
    }
    return land;
  };
  // A Charter Post sign at a stop with no coaching yard (a ferry's); where there's a yard, its carter is the Post
  // (Hollin Ford's is part of the authored village).
  yield 'Raising the towns';
  for (const p of POSTS) {
    const site = sites.find((x) => x.id === p.place);
    if (site && !POST_STATIONS.some((y) => y.post === p.id)) site.props.push({ t: 'sign', x: p.x, y: p.y ?? builtGround(p.x, p.z), z: p.z, ry: p.ry, text: 'Charter Post' });
    // ...and its post box beside it, where letters are posted and read
    if (site && p.id !== 'hollin') {
      const b = postBoxOf(p), g = p.y ?? builtGround(b.x, b.z);
      site.props.push({ t: 'postBox', x: b.x, y: g, z: b.z, ry: b.ry });
      O.set(Math.floor(b.x), g, Math.floor(b.z), B.Barrier); O.set(Math.floor(b.x), g + 1, Math.floor(b.z), B.Barrier);
    }
  }
  pois.forEach((p, i) => {
    const s: Site = { id: `poi${i}`, name: '', region: p.region, x: p.x, z: p.z, r: 160, named: false, props: [], rects: [], impostor: [] };
    const b = heightAt(p.x, p.z);
    switch (p.kind) {
      case 'stones': buildStones(s, p.x, p.z, b); s.ring = true; break;
      case 'shrine': buildShrine(s, p.x, p.z, b); break;
      case 'ruintower': buildRuinTower(s, p.x, p.z, b); s.ruin = true; break;
      case 'farm': buildFarm(s, p.x, p.z, b); break;
      case 'mossruin': buildRuinWalls(s, p.x, p.z, b, B.MossyCobble); s.ruin = true; break;
      case 'mesaruin': buildRuinWalls(s, p.x, p.z, b, B.TerraBrown); s.ruin = true; break;
      case 'camp': buildSmallCamp(s, p.x, p.z); break;
      case 'mine': buildMinePOI(s, p.x, p.z, b, hash2(p.x, p.z, 9) < 0.5 ? 1 : -1); break;
      case 'crystals': buildCrystals(s, p.x, p.z, b); break;
    }
    sites.push(s);
  });

  // Fields, orchards, ribbon houses, mills and churchyards round the towns
  yield 'Building the outskirts';
  buildAllOutskirts();
  yield 'Lighting the harbours';
  buildHarbourLights();
  yield* buildCityFarms();
  /** Each smithy's furnace mouth, opened again once everything else is built (owner 2026-11-13: "gullmouth says theres a furnace in crafting area but its invisible": a later pass bricked Gullmouth's up, the fire sealed inside, and the furnace read as a chimney). */
  const smithyMouths: [number, number, number][] = [];
  yield 'Firing the smithies';
  buildSmithies();
  yield 'Clearing the roads';
  clearRoads(O, sites);
  lakeBridges(O);
  roadLamps(O, sites);
  clearDoorsteps(sites);
  aimLamps(O, sites);
  const waymarks = placeWaymarks(O, sites);
  // Every town's leftover lawn, dressed in its own way (after the waymarks have taken their spots)
  yield 'Dressing the towns';
  dressTowns(O, sites);
  // No ship or boat afloat lies in a quay, a beach or a rock: any that do are eased out to clear water
  floatHulls(O, sites);
  // Benches, stalls, barrels and the rest stand in your way, the way walls do
  propCollision(O, sites);
  // Vents, bogs and the scree under loose cliffs, built into the ground (data/hazards.ts)
  yield 'Hiding the chests';
  const hz = hazards({ sites, waymarks, overrides: O });
  stamp(hz, O);
  footings(O);
  dockSteps(O, sites);
  const chests = hideChests(O, sites);
  for (const [x, y, z] of smithyMouths) O.set(x, y, z, B.Air);
  // The taverns' signs, by their doors (data/content/taverns.ts)
  for (const t of TAVERN_SIGNS) {
    let best: Site | null = null, bd = 160;
    for (const st of sites) { const d = Math.hypot(st.x - t.x, st.z - t.z); if (d < bd) { bd = d; best = st; } }
    best?.props.push({ t: 'sign', x: t.x, y: heightAt(Math.floor(t.x), Math.floor(t.z)), z: t.z, ry: t.ry, text: t.text });
  }

  const rectsByChunk = new Map<number, [number, number, number, number][]>();
  // (trees keep off the hazards and the puzzles too)
  const hzRects = [...hz, ...PUZZLES.map((q) => ({ x: q.x, z: q.z, r: 7 }))].map((h): [number, number, number, number] => [Math.floor(h.x - h.r), Math.floor(h.z - h.r), Math.floor(h.x + h.r), Math.floor(h.z + h.r)]);
  // (and off the chests, so none is grown into a tree)
  const chestRects = chests.map((c): [number, number, number, number] => [Math.floor(c.x) - 1, Math.floor(c.z) - 1, Math.floor(c.x) + 1, Math.floor(c.z) + 1]);
  // (and off the streets, wherever they run: a street laid through a wood cut the trunks, and left the crowns in the air)
  const streetRects = streets.map((r): [number, number, number, number] => [r[0] - 3, r[1] - 3, r[2] + 3, r[3] + 3]);
  for (const r of [...sites.flatMap((s) => s.rects), ...hzRects, ...chestRects, ...streetRects]) {
    for (let cz = r[1] >> 5; cz <= r[3] >> 5; cz++) for (let cx = r[0] >> 5; cx <= r[2] >> 5; cx++) {
      const k = chunkKey(cx, cz);
      if (!rectsByChunk.has(k)) rectsByChunk.set(k, []);
      rectsByChunk.get(k)!.push(r);
    }
  }
  settleBanners(sites, O);
  settleProps(sites, O);
  cached = { sites, chests, overrides: O, rectsByChunk, waymarks, monuments: monumentSpots };
  return cached;

  // ================================================================ Builders
  // (Hoisted function declarations close over O.)

  /** Serra's named places (world/serra.ts): Stair, where the packet lands, so far. */
  function serraNamed(): Named[] {
    const SX = STAIR.x, LOW = STAIR_LANDING.y, HIGH = SEA + 12;
    // The strand under the chalk, levelled along the shore; the top of the town on the down above it
    const flats: Flatten[] = [];
    for (let x = SX - 44; x <= SX + 44; x += 22) flats.push({ x, z: 4861, r0: 13, r1: 18, h: LOW });
    flats.push({ x: SX, z: 4914, r0: 32, r1: 42, h: HIGH });
    return [
      { id: 'stair', name: 'Stair', x: SX, z: STAIR.z, r0: 0, r1: 0, flats, build: (st) => buildStair(st, LOW, HIGH) },
      // Ambry follows its Hill: nothing levelled wholesale, only its squares cut as terraces (docs/AMBRY.md)
      { id: 'ambry', name: 'Ambry', x: AX, z: AZ, r0: 0, r1: 0, build: (st) => buildAmbry(st) },
    ];
  }

  /**
   * Stair, the herring port on Serra's Shingle Coast, where the Fair Return lands from Callis. Two
   * towns, one over the other: the strand along the shore, with the quay, the fish market, the
   * smokehouses and the Cran; and the top of the town on the chalk down above, round its chapel. The
   * stair that gives the place its name climbs the chalk face between them, and the road to Ambry
   * leaves from its head.
   */
  function buildStair(s: Site, LOW: number, HIGH: number) {
    const SX = STAIR.x, QZ = Math.floor(STAIR_LANDING.z) - 6, SHORE = 4850, FACE = 4875;
    rect(s, SX - 60, QZ - 4, SX + 60, 4952);
    const chalk = (x: number, z: number) => (hash2(x, z, 1201) < 0.12 ? B.Gravel : hash2(x, z, 1202) < 0.2 ? B.TerraCream : B.Whitestone);
    const sett = (x: number, z: number) => { const h = hash2(x, z, 1203); return h < 0.08 ? B.MossyCobble : h < 0.2 ? B.Gravel : (x + z) % 6 === 0 ? B.Whitestone : B.Cobble; };
    // ---- The quay: chalk blocks faced with dressed stone, out from the strand to deep water, its head widened for the packet
    for (let z = QZ; z <= SHORE + 4; z++) for (let x = SX - 3; x <= SX + 3; x++) {
      const head = z <= QZ + 8, edge = x === SX - 3 || x === SX + 3 || z === QZ;
      for (let y = SEA - 5; y < LOW - 1; y++) O.set(x, y, z, edge ? B.StoneBrick : chalk(x, z));
      O.set(x, LOW - 1, z, edge ? B.StoneBrick : sett(x, z));
      clearUp(x, z, LOW, LOW + 8);
      if (edge && x !== SX - 3 && !head && z % 10 === 0) O.set(x, LOW, z, B.Blackstone); // bollards, along the east side where the packet's warps go
    }
    for (let z = QZ; z <= QZ + 8; z++) for (let x = SX - 7; x <= SX + 7; x++) {
      if (Math.abs(x - SX) <= 3) continue;
      const edge = Math.abs(x - SX) === 7 || z === QZ || z === QZ + 8;
      for (let y = SEA - 5; y < LOW - 1; y++) O.set(x, y, z, edge ? B.StoneBrick : chalk(x, z));
      O.set(x, LOW - 1, z, edge ? B.StoneBrick : sett(x, z));
      clearUp(x, z, LOW, LOW + 8);
      if (z === QZ && Math.abs(x - SX) === 4) O.set(x, LOW, z, B.Blackstone);
    }
    streets.push([SX - 7, QZ, SX + 7, QZ + 8], [SX - 3, QZ, SX + 3, SHORE + 4]);
    // Water steps down the quay's west side, for the boats
    for (let i = 0; i < 4; i++) for (let z = QZ + 14; z <= QZ + 16; z++) { O.set(SX - 4 - i, LOW - 2 - i, z, B.StoneBrick); clearUp(SX - 4 - i, z, LOW - 1 - i, LOW + 4); }
    s.props.push({ t: 'lantern', x: SX - 6.5, y: LOW, z: QZ + 0.5 }, { t: 'lantern', x: SX + 6.5, y: LOW, z: QZ + 0.5 }, { t: 'lantern', x: SX + 2.5, y: LOW, z: QZ + 20.5 });
    s.props.push({ t: 'furn', item: 'coil', x: SX - 5.5, y: LOW, z: QZ + 2.5, ry: 0 }, { t: 'furn', item: 'gull', x: SX + 6.4, y: LOW + 1, z: QZ + 4.5, ry: 2 });
    for (let i = 0; i < 5; i++) s.props.push({ t: i % 2 ? 'crate' : 'barrel', x: SX + 4.5 + (i % 2) * 1.2, y: LOW, z: QZ + 3.5 + i * 0.9, ry: i });
    s.props.push({ t: 'sign', x: SX - 2.5, y: LOW, z: SHORE + 2.5, ry: 0, text: 'THE FAIR RETURN\nPacket to Callis\nSixty marks, the master willing' });
    // ---- The herring jetty, timber on piles, west of the quay; the boats in from the night's shot
    const JX = SX - 34;
    for (let z = QZ + 6; z <= SHORE + 2; z++) for (let x = JX - 1; x <= JX + 1; x++) {
      if (heightAt(x, z) < LOW - 1 && Math.abs(x - JX) === 1 && z % 4 === 0) for (let y = SEA - 5; y < LOW - 1; y++) O.set(x, y, z, B.OakLog);
      O.set(x, LOW - 1, z, hash2(x, z, 1204) < 0.2 ? B.DarkPlanks : B.Planks);
      clearUp(x, z, LOW, LOW + 6);
    }
    streets.push([JX - 1, QZ + 6, JX + 1, SHORE + 2]);
    for (const [dx, z, ry] of [[3.5, QZ + 9, 0.2], [-3.5, QZ + 14, -0.3], [3.5, QZ + 20, 0.1], [-3.5, QZ + 26, 0.4], [9, QZ + 16, 1.1]] as const) s.props.push({ t: 'boat', x: JX + dx, y: SEA - 0.4, z: z + 0.5, ry });
    s.props.push({ t: 'furn', item: 'coil', x: JX + 0.5, y: LOW, z: QZ + 8.5, ry: 1 }, { t: 'lantern', x: JX + 1.5, y: LOW, z: QZ + 6.5 });
    // ---- The strand: the sea wall and the street along it
    const k = townKit(s, LOW);
    for (let x = SX - 56; x <= SX + 56; x++) {
      for (let z = SHORE; z <= SHORE + 1; z++) for (let y = SEA - 3; y < LOW - 1; y++) O.set(x, y, z, chalk(x, z));
      if ((x - SX) % 18 === 9) O.set(x, LOW, SHORE, B.Blackstone);
    }
    k.street(SX - 56, SHORE, SX + 56, SHORE + 4, sett);
    k.street(SX - 3, SHORE + 5, SX + 3, FACE - 1, sett); // the strand's square at the foot of the stair
    // ---- The fish market: an open shed of tarred timber on the strand, east of the quay
    const MX = SX + 10, MZ = SHORE + 6;
    k.claim(MX - 1, MZ - 1, MX + 16, MZ + 9);
    for (let z = MZ; z <= MZ + 8; z++) for (let x = MX; x <= MX + 15; x++) {
      O.set(x, LOW - 1, z, (x + z) % 2 ? B.Flagstone : B.StoneBrick);
      clearUp(x, z, LOW, LOW + 6);
      const post = (x === MX || x === MX + 15 || x === MX + 5 || x === MX + 10) && (z === MZ || z === MZ + 8);
      if (post) for (let y = LOW; y < LOW + 4; y++) O.set(x, y, z, B.OakLog);
    }
    s.props.push({ t: 'roof', x: MX + 8, y: LOW + 4, z: MZ + 4.5, len: 17, span: 11, rise: 2.5, ry: 0, mat: 'slate', open: true });
    for (let i = 0; i < 3; i++) s.props.push({ t: 'stall', x: MX + 3 + i * 5, y: LOW, z: MZ + 2.5, ry: Math.PI, color: ['#3a5a7a', '#a8382c', '#d8cdb0'][i] }, { t: 'stall', x: MX + 3 + i * 5, y: LOW, z: MZ + 6.5, ry: 0, color: ['#d8cdb0', '#3a5a7a', '#6a4a2a'][i] });
    for (let i = 0; i < 6; i++) s.props.push({ t: 'barrel', x: MX + 1.5 + i * 2.4, y: LOW, z: MZ - 0.6, ry: i });
    s.props.push({ t: 'sign', x: MX + 0.5, y: LOW, z: MZ - 1.5, ry: 0, text: 'Stair Fish Market\nHerring by the cran\nSold from first light' });
    // ---- The smokehouses: tall, dark, louvred at the ridge, west along the strand; smoke from every one
    for (let i = 0; i < 3; i++) {
      const hx = SX - 52 + i * 8, hz = SHORE + 6;
      k.claim(hx - 1, hz - 1, hx + 6, hz + 7);
      house(s, hx, hz, 5, 6, 2, LOW, 'slate', 'n', { wall: B.DarkPlanks, role: 'store', front: 'boarded', closed: true, signs: false });
      s.props.push({ t: 'smoke', x: hx + 2.5, y: LOW + 12, z: hz + 3 });
    }
    // Herring racks along the strand between the smokehouses and the jetty
    for (let i = 0; i < 4; i++) s.props.push({ t: 'washLine', x: SX - 26 + i * 4.5, y: LOW, z: SHORE + 3.4, ry: 0, len: 4 });
    // ---- The Cran, the strand's inn, by the foot of the stair; and the packet office across the square
    k.claim(SX - 16, SHORE + 5, SX - 5, FACE - 1);
    house(s, SX - 15, SHORE + 7, 9, 8, 2, LOW, 'red', 'e', { wall: B.OchrePlaster, role: 'inn', trim: ['shutters'] });
    s.props.push({ t: 'sign', x: SX - 5.4, y: LOW, z: SHORE + 6.5, ry: Math.PI / 2, text: 'The Cran' });
    k.claim(SX + 4, SHORE + 15, SX + 12, FACE - 1);
    house(s, SX + 5, SHORE + 16, 6, 6, 1, LOW, 'slate', 'w', { wall: B.BluePlaster, role: 'shop', closed: true, signs: false });
    // The rest of the strand: net lofts and fishers' houses, their doors on the street
    k.houses(SX - 56, SHORE + 6, SX + 56, FACE - 2, { w: [5, 7], d: [5, 6], seed: 1205, make: (n, x, z, w, d, door) => house(s, x, z, w, d, n % 3 === 0 ? 2 : 1, LOW, n % 4 === 1 ? 'slate' : 'red', door, { role: n % 5 === 2 ? 'store' : 'home', closed: n % 3 !== 0, trim: hash2(x, z, 1206) < 0.5 ? ['shutters'] : [] }) });
    // ---- The chalk face, walled where the strand meets it, and the stair up it
    for (let x = SX - 56; x <= SX + 56; x++) {
      if (Math.abs(x - SX) <= 3) continue;
      const top = heightAt(x, FACE + 2);
      for (let y = LOW; y < Math.max(LOW + 2, top); y++) O.set(x, y, FACE, chalk(x, FACE + y));
    }
    const rise = HIGH - LOW;
    for (let i = 0; i <= rise * 2 + 1; i++) for (let x = SX - 3; x <= SX + 3; x++) {
      const z = FACE + i, top = LOW + Math.min(rise, Math.floor(i / 2));
      const wall = Math.abs(x - SX) === 3;
      for (let y = LOW - 1; y < top; y++) O.set(x, y, z, wall ? B.StoneBrick : chalk(x, z));
      O.set(x, top - 1, z, wall ? B.StoneBrick : i % 2 ? B.Flagstone : B.StoneBrick);
      if (wall) O.set(x, top, z, B.Whitestone);
      clearUp(x, z, wall ? top + 1 : top, top + 8);
    }
    streets.push([SX - 2, FACE, SX + 2, FACE + rise * 2 + 1]);
    s.props.push({ t: 'lantern', x: SX + 2.5, y: LOW, z: FACE - 0.5 }, { t: 'lantern', x: SX - 2.5, y: HIGH, z: FACE + rise * 2 + 2.5 });
    // ---- The top of the town, on the down: its high street south to the Ambry road, a cross street, the chapel
    const T = FACE + rise * 2 + 2;
    const k2 = townKit(s, HIGH);
    k2.street(SX - 2, T, SX + 2, 4950, sett);
    k2.street(SX - 30, T + 14, SX + 30, T + 17, sett);
    k2.claim(SX + 8, T + 22, SX + 24, T + 40);
    house(s, SX + 9, T + 24, 13, 9, 1, HIGH, 'slate', 'w', { wall: B.Whitestone, role: 'chapel', front: 'white' });
    k2.houses(SX - 34, T, SX + 34, 4948, { w: [6, 8], d: [6, 7], seed: 1207, make: (n, x, z, w, d, door) => house(s, x, z, w, d, 1 + (n % 4 === 0 ? 1 : 0), HIGH, n % 3 === 2 ? 'slate' : 'red', door, { wall: n % 4 === 3 ? B.Whitestone : undefined, role: n === 1 ? 'shop' : 'home', closed: n % 3 !== 0, trim: hash2(x, z, 1208) < 0.5 ? ['shutters'] : [] }) });
    s.props.push({ t: 'well', x: SX + 6.5, y: HIGH, z: T + 6.5 });
    s.props.push({ t: 'sign', x: SX + 3.5, y: HIGH, z: T + 1.5, ry: 0, text: 'Stair\nAmbry by the high road, south' });
  }

  /**
   * Ambry's bones (docs/AMBRY.md, world/ambry.ts): the three walls of three centuries, the gates, the four main streets
   * climbing to the Top, the cathedral square and Piazza Nova cut level, the Lisse's stone banks, its two bridges, and
   * the moat along the north. The districts are built on these.
   */
  function buildAmbry(s: Site) {
    s.r = 560;
    rect(s, AX - 470, AZ - 445, AX + 470, AZ + 485);
    const R = (v: number) => Math.floor(v + 0.5);
    const RIVER_TOP = SEA + 11; // the banks' and bridges' walking level
    const bank = (x: number, z: number) => inAmbry(x, z) && riverDist(x, z) < 18;
    // ---- The squares, cut level: the cathedral square on the Top and Piazza Nova on the north slope
    const squares = [TOP_SQUARE, PIAZZA_NOVA].map((q) => ({ ...q, h: heightAt(q.x, q.z) }));
    const squareAt = (x: number, z: number) => squares.find((q) => Math.abs(x - q.x) <= q.rx && Math.abs(z - q.z) <= q.rz);
    for (const q of squares) {
      for (let z = q.z - q.rz; z <= q.z + q.rz; z++) for (let x = q.x - q.rx; x <= q.x + q.rx; x++) {
        const g = heightAt(x, z), edge = Math.abs(x - q.x) === q.rx || Math.abs(z - q.z) === q.rz;
        for (let y = Math.min(g, q.h) - 1; y < q.h - 1; y++) O.set(x, y, z, B.StoneBrick);
        const h = hash2(x, z, 1301);
        O.set(x, q.h - 1, z, edge ? B.Granite : (x - q.x) % 8 === 0 || (z - q.z) % 8 === 0 ? B.Granite : h < 0.06 ? B.MossyCobble : B.Flagstone);
        clearUp(x, z, q.h, Math.max(g, q.h) + 12);
        // A parapet where the ground falls away from the terrace
        if (edge && g < q.h - 2 && (x + z) % 7 !== 0) O.set(x, q.h, z, B.StoneBrick);
      }
      streets.push([q.x - q.rx, q.z - q.rz, q.x + q.rx, q.z + q.rz]);
    }
    // ---- The four main streets: each laid along its line at an eased level (one block up or down a step at most),
    // level through the squares, and left to the bridges over the river
    const streetCells = new Set<number>(), streetLvl = new Map<number, number>();
    const ck =(x: number, z: number) => (x - WMIN) * 32768 + (z - WMIN);
    for (const st of AMBRY_STREETS) {
      const pts = st.pts;
      const along: { x: number; z: number; ux: number; uz: number }[] = [];
      for (let k = 0; k < pts.length - 1; k++) {
        const [ax, az] = pts[k], [bx, bz] = pts[k + 1], L = Math.hypot(bx - ax, bz - az);
        for (let t = 0; t < L; t += 1) along.push({ x: ax + ((bx - ax) * t) / L, z: az + ((bz - az) * t) / L, ux: (bx - ax) / L, uz: (bz - az) / L });
      }
      // The level along the line: the ground smoothed over a dozen blocks, the squares' own level inside them
      const lvl = along.map((a, i) => {
        const q = squareAt(R(a.x), R(a.z));
        if (q) return q.h;
        let sum = 0, n = 0;
        for (let j = Math.max(0, i - 6); j <= Math.min(along.length - 1, i + 6); j++) { sum += heightAt(R(along[j].x), R(along[j].z)); n++; }
        return Math.round(sum / n);
      });
      // Never more than one block's step in a block (both ways, so the squares ease out into the slope)
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 1; i < lvl.length; i++) if (!squareAt(R(along[i].x), R(along[i].z))) lvl[i] = Math.max(lvl[i - 1] - 1, Math.min(lvl[i - 1] + 1, lvl[i]));
        for (let i = lvl.length - 2; i >= 0; i--) if (!squareAt(R(along[i].x), R(along[i].z))) lvl[i] = Math.max(lvl[i + 1] - 1, Math.min(lvl[i + 1] + 1, lvl[i]));
      }
      along.forEach((a, i) => {
        for (let o = -st.w - 0.5; o <= st.w + 0.5; o += 0.5) {
          const x = R(a.x - a.uz * o), z = R(a.z + a.ux * o);
          if (streetCells.has(ck(x, z)) || bank(x, z) || squareAt(x, z)) continue;
          streetCells.add(ck(x, z));
          streetLvl.set(ck(x, z), lvl[i]);
          const y = lvl[i], g = heightAt(x, z), side = Math.abs(o) >= st.w;
          for (let yy = Math.min(g, y) - 1; yy < y - 1; yy++) O.set(x, yy, z, B.StoneBrick);
          const h = hash2(x, z, 1302);
          // Big slabs of the brown stone, a granite kerb, and a gutter down the middle
          O.set(x, y - 1, z, side ? B.Granite : Math.abs(o) < 0.6 ? B.Cobble : h < 0.05 ? B.MossyCobble : (x + 2 * z) % 9 === 0 ? B.Granite : B.Flagstone);
          clearUp(x, z, y, Math.max(g, y) + 10);
        }
        if (i % 16 === 0) streets.push([R(a.x) - st.w - 1, R(a.z) - st.w - 1, R(a.x) + st.w + 1, R(a.z) + st.w + 1]);
      });
    }
    // ---- The Lisse through the city: stone banks walled down to the water, a walk along the top with a low parapet
    for (let z = AZ + 200; z <= AZ + 480; z++) for (let x = AX - 470; x <= AX + 470; x++) {
      if (!bank(x, z)) continue;
      const rd = riverDist(x, z), g = heightAt(x, z);
      if (rd < 8) continue; // the water
      for (let y = Math.min(g, SEA - 3) - 1; y < RIVER_TOP - 1; y++) O.set(x, y, z, rd < 10 ? (y % 5 === 0 ? B.Granite : B.StoneBrick) : B.Stone);
      O.set(x, RIVER_TOP - 1, z, rd < 10 ? B.Granite : hash2(x, z, 1303) < 0.06 ? B.MossyCobble : B.Flagstone);
      clearUp(x, z, RIVER_TOP, Math.max(g, RIVER_TOP) + 8);
      if (rd < 9 && !AMBRY_BRIDGES.some((b) => Math.abs(x - b.x) <= b.w + 1)) O.set(x, RIVER_TOP, z, B.StoneBrick);
    }
    // ---- The bridges: a deck on piers, the arches between them, parapets either side
    for (const b of AMBRY_BRIDGES) {
      for (let z = b.z0; z <= b.z1; z++) for (let x = b.x - b.w; x <= b.x + b.w; x++) {
        const wet = riverDist(x, z) < 9, pier = wet && (z - b.z0) % 12 === 6, nearPier = wet && Math.min((z - b.z0 - 6 + 120) % 12, (b.z0 + 6 - z + 120) % 12) <= 2;
        const from = pier ? SEA - 5 : nearPier ? RIVER_TOP - 5 : wet ? RIVER_TOP - 3 : Math.min(heightAt(x, z), RIVER_TOP) - 1;
        for (let y = from; y < RIVER_TOP - 1; y++) O.set(x, y, z, pier && (y + z) % 4 === 0 ? B.Granite : B.StoneBrick);
        O.set(x, RIVER_TOP - 1, z, Math.abs(x - b.x) === b.w ? B.Granite : B.Flagstone);
        clearUp(x, z, RIVER_TOP, RIVER_TOP + 10);
        if (Math.abs(x - b.x) === b.w) O.set(x, RIVER_TOP, z, B.StoneBrick);
      }
      // The pier ends cut back to points upstream and down
      streets.push([b.x - b.w, b.z0, b.x + b.w, b.z1]);
      s.props.push({ t: 'lantern', x: b.x - b.w + 0.5, y: RIVER_TOP + 1, z: b.z0 + 0.5 }, { t: 'lantern', x: b.x + b.w + 0.5, y: RIVER_TOP + 1, z: b.z1 + 0.5 });
    }
    // ---- The walls. A ring of wall cells along its corners, outward face known, each cell's run along the wall counted
    type Cell = { x: number; z: number; outer: boolean; i: number; k: number; o: number };
    const ring = (poly: [number, number][], thick: number, closed: boolean): Cell[] => {
      const cells = new Map<number, Cell>();
      const offs = thick === 4 ? [-1.5, -0.5, 0.5, 1.5] : [-1, 0, 1];
      let run = 0;
      for (let k = 0; k < (closed ? poly.length : poly.length - 1); k++) {
        const [ax, az] = poly[k], [bx, bz] = poly[(k + 1) % poly.length], L = Math.hypot(bx - ax, bz - az);
        const ux = (bx - ax) / L, uz = (bz - az) / L;
        let px = -uz, pz = ux;
        if (px * ((ax + bx) / 2 - AX) + pz * ((az + bz) / 2 - AZ) < 0) { px = -px; pz = -pz; }
        for (let t = 0; t <= L; t += 0.5) for (const o of offs) {
          const x = R(ax + ux * t + px * o), z = R(az + uz * t + pz * o), key = ck(x, z);
          const c = cells.get(key);
          if (c) { c.outer ||= o === offs[offs.length - 1]; continue; }
          cells.set(key, { x, z, outer: o === offs[offs.length - 1], i: Math.floor(run + t), k, o });
        }
        run += L;
      }
      return [...cells.values()];
    };
    const onStreet = (x: number, z: number, d: number) => { for (let dz = -d; dz <= d; dz++) for (let dx = -d; dx <= d; dx++) if (streetCells.has(ck(x + dx, z + dz))) return true; return false; };
    const nearGate = (x: number, z: number, r: number) => Object.values(AMBRY_GATES).some((gt) => Math.abs(x - gt.x) <= r && Math.abs(z - gt.z) <= r);
    // The New Wall: the honey-brown stone, brick courses, swallowtail merlons on the outer face; a water gate over the Lisse
    const H1 = 11;
    for (const c of ring(AMBRY_WALL, 4, true)) {
      const { x, z } = c;
      if (nearGate(x, z, 9)) continue;
      const g = heightAt(x, z), wet = riverDist(x, z) < 12, top = (wet ? RIVER_TOP : g) + H1;
      const from = wet ? RIVER_TOP + 3 : Math.min(g, top) - 1;
      for (let y = from; y < top; y++) O.set(x, y, z, (y - g) % 6 === 5 ? B.RedBrick : hash2(x, y, z) < 0.04 ? B.TerraBrown : B.Sandstone);
      clearUp(x, z, top, top + 8);
      if (c.outer && c.i % 4 !== 3) { O.set(x, top, z, B.RedBrick); if (c.i % 4 !== 1) O.set(x, top + 1, z, B.RedBrick); }
    }
    // Its stand-ins from far off: the wall in short runs, so the ring reads across the Hill Country and not only its towers
    for (let k = 0; k < AMBRY_WALL.length; k++) {
      const [ax, az] = AMBRY_WALL[k], [bx, bz] = AMBRY_WALL[(k + 1) % AMBRY_WALL.length], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
      for (let t = 5; t < L; t += 10) {
        const x = ax + ux * t, z = az + uz * t, g = heightAt(R(x), R(z));
        s.impostor.push({ x, y: g + H1 / 2, z, w: Math.abs(ux) * 10 + Math.abs(uz) * 4 + 1, h: H1 + 1, d: Math.abs(uz) * 10 + Math.abs(ux) * 4 + 1, color: '#c09a6c' });
      }
    }
    // Its towers: at the corners and between, square, standing proud of the wall's face
    const towerAt: [number, number][] = [];
    for (let k = 0; k < AMBRY_WALL.length; k++) {
      const [ax, az] = AMBRY_WALL[k], [bx, bz] = AMBRY_WALL[(k + 1) % AMBRY_WALL.length], L = Math.hypot(bx - ax, bz - az);
      const n = Math.max(1, Math.round(L / 64));
      for (let j = 0; j < n; j++) towerAt.push([R(ax + ((bx - ax) * j) / n), R(az + ((bz - az) * j) / n)]);
    }
    for (const [tx, tz] of towerAt) {
      if (nearGate(tx, tz, 22) || riverDist(tx, tz) < 16) continue;
      const d = Math.hypot(tx - AX, tz - AZ), cx = R(tx + ((tx - AX) / d) * 2), cz = R(tz + ((tz - AZ) / d) * 2), g = heightAt(cx, cz), top = g + H1 + 6;
      for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx, z = cz + dz, rim = Math.abs(dx) === 4 || Math.abs(dz) === 4, gg = heightAt(x, z);
        for (let y = Math.min(gg, g) - 1; y < top; y++) O.set(x, y, z, y === top - 3 ? B.RedBrick : (y - g) % 6 === 5 ? B.RedBrick : B.Sandstone);
        if (rim && (dx + dz + 8) % 2 === 0) { O.set(x, top, z, B.RedBrick); if (Math.abs(dx) !== Math.abs(dz)) O.set(x, top + 1, z, B.RedBrick); }
        // Arrow slits on the outer faces
        if (rim && (dx === 0 || dz === 0)) for (const y of [g + 5, g + 11]) O.set(x, y, z, B.Air);
        clearUp(x, z, top + (rim ? 2 : 0), top + 10);
      }
      s.impostor.push({ x: cx + 0.5, y: (g + top) / 2, z: cz + 0.5, w: 9, h: top - g, d: 9, color: '#b8946a' });
    }
    // The four gatehouses: tall square blocks of the wall's stone with a great arch through, brick bands, merlons
    for (const gt of Object.values(AMBRY_GATES)) {
      const g = heightAt(gt.x, gt.z), top = g + 20;
      for (let a = -9; a <= 9; a++) for (let b = -7; b <= 7; b++) {
        const x = gt.alongX ? gt.x + a : gt.x + b, z = gt.alongX ? gt.z + b : gt.z + a, gg = heightAt(x, z);
        const rim = Math.abs(a) === 9 || Math.abs(b) === 7;
        for (let y = Math.min(gg, g) - 1; y < top; y++) {
          // The passage: five wide and eight high, its head rounded
          const pass = Math.abs(a) <= 3 && (y < g + 7 || (y === g + 7 && Math.abs(a) <= 2) || (y === g + 8 && Math.abs(a) <= 1));
          if (pass && y >= g) continue;
          O.set(x, y, z, (y - g) % 7 === 6 ? B.RedBrick : rim && (y - g) % 3 === 0 && Math.abs(a) === 9 && Math.abs(b) === 7 ? B.CarvedStone : B.Sandstone);
        }
        if (rim && (a + b + 20) % 2 === 0) { O.set(x, top, z, B.RedBrick); if (Math.abs(a) !== 9 || Math.abs(b) !== 7) O.set(x, top + 1, z, B.RedBrick); }
        clearUp(x, z, top + 2, top + 10);
        if (Math.abs(a) <= 3) clearUp(x, z, g, g + 7);
      }
      // The portcullis drawn up in the arch, the lanterns either side
      const [fx, fz] = gt.alongX ? [gt.x, gt.z] : [gt.x, gt.z];
      s.props.push({ t: 'bars', x: fx + 0.5, y: g + 6, z: fz + 0.5, ry: gt.alongX ? 0 : Math.PI / 2, len: 7, rise: 2 });
      for (const sg of [-1, 1]) s.props.push({ t: 'wallLantern', x: gt.alongX ? gt.x + sg * 4.5 : gt.x + 7.6 * 1, y: g + 4, z: gt.alongX ? gt.z + 7.6 : gt.z + sg * 4.5, ry: gt.alongX ? 0 : Math.PI / 2 });
      s.impostor.push({ x: gt.x + 0.5, y: g + 10, z: gt.z + 0.5, w: gt.alongX ? 19 : 15, h: 20, d: gt.alongX ? 15 : 19, color: '#b8946a' });
    }
    // The moat before the north side, crossed on Stair Street
    {
      const north = AMBRY_WALL.slice(19).concat(AMBRY_WALL.slice(0, 4));
      for (let k = 0; k < north.length - 1; k++) {
        const [ax, az] = north[k], [bx, bz] = north[k + 1], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
        let px = -uz, pz = ux;
        if (px * ((ax + bx) / 2 - AX) + pz * ((az + bz) / 2 - AZ) < 0) { px = -px; pz = -pz; }
        for (let t = 0; t <= L; t += 0.5) for (let o = 4; o <= 10; o += 0.5) {
          const x = R(ax + ux * t + px * o), z = R(az + uz * t + pz * o);
          if (onStreet(x, z, 1) || Math.abs(x - AMBRY_GATES.north.x) <= 4 && Math.abs(z - AMBRY_GATES.north.z) < 16) continue;
          const g = heightAt(x, z), edge = o <= 4.5 || o >= 9.5;
          for (let y = g - 5; y < g; y++) O.set(x, y, z, y === g - 5 ? B.Clay : y <= g - 3 ? (edge ? B.StoneBrick : B.Water) : edge ? B.StoneBrick : B.Air);
          if (!edge) O.set(x, g - 3, z, B.Water);
          clearUp(x, z, g, g + 4);
        }
      }
    }
    // The Second Wall: older and greyer, square merlons, its gates open arches over the main streets; pulled down for the Weavers
    const H2 = 8;
    for (const c of ring(SECOND_WALL, 3, true)) {
      if (c.k === SECOND_BREACH[0]) { if (hash2(c.x, c.z, 1304) < 0.5 || c.i % 40 > 6) continue; } // only a stump or two left there
      const { x, z } = c, g = heightAt(x, z), top = g + H2;
      if (squareAt(x, z)) continue;
      const arch = onStreet(x, z, 1);
      for (let y = arch ? g + 6 : Math.min(g, top) - 1; y < top; y++) O.set(x, y, z, (y + c.i) % 11 === 0 ? B.MossyStone : hash2(x, y, z + 7) < 0.08 ? B.MossyCobble : B.StoneBrick);
      clearUp(x, z, top, top + 6);
      if (c.outer && c.i % 3 !== 2) O.set(x, top, z, B.StoneBrick);
    }
    // The Old Wall: what's left of it round the Top, broken along its head, moss in the joints
    for (const [a0, a1] of OLD_WALL.arcs) {
      const arc: [number, number][] = [];
      for (let a = a0; a <= a1 + 1e-6; a += 0.08) arc.push([AX + Math.cos(a) * OLD_WALL.r, AZ + Math.sin(a) * OLD_WALL.r * 0.97]);
      for (const c of ring(arc, 3, false)) {
        const { x, z } = c, g = heightAt(x, z), top = g + 4 + Math.floor(hash2(c.i, 3, 1305) * 3);
        if (onStreet(x, z, 1) || squareAt(x, z)) continue;
        for (let y = Math.min(g, top) - 1; y < top; y++) O.set(x, y, z, hash2(x, y, z) < 0.3 ? B.MossyStone : B.StoneBrick);
        clearUp(x, z, top, top + 6);
      }
    }
    // The Bishop's Arch, where the Old Wall's north gate stood, over Stair Street
    {
      const bx = AX + 4, bz = AZ - 112, g = heightAt(bx, bz);
      for (let dx = -6; dx <= 6; dx++) for (let dz = -1; dz <= 1; dz++) {
        const x = bx + dx, z = bz + dz, pier = Math.abs(dx) >= 4;
        for (let y = pier ? heightAt(x, z) - 1 : g + 7 - (Math.abs(dx) === 3 ? 1 : 0); y < g + 10; y++) O.set(x, y, z, y === g + 9 ? B.StoneBrick : pier ? B.StoneBrick : B.CarvedStone);
        if (!pier) clearUp(x, z, g, g + 6);
      }
      s.props.push({ t: 'sign', x: bx + 5.5, y: g, z: bz + 2.5, ry: 0, text: 'The Bishop’s Arch\nThe Old Wall’s north gate\nThe gate went; the arch stayed' });
    }
    // At every gate, the city's name and the way to the Top
    const gateText: Record<string, string> = { north: 'Ambry\nThe North Gate\nStair Street to the Top', east: 'Ambry\nThe East Gate\nThe Corso to the Top', south: 'Ambry\nThe South Gate\nOver the Goldsmiths’ Bridge to the Top', west: 'Ambry\nThe West Gate\nSallow Street to the Top' };
    for (const [id, gt] of Object.entries(AMBRY_GATES)) {
      const g = heightAt(gt.x, gt.z), inward = id === 'north' ? [5.5, 9.5] : id === 'south' ? [5.5, -9.5] : id === 'east' ? [-9.5, 5.5] : [9.5, 5.5];
      s.props.push({ t: 'sign', x: gt.x + inward[0], y: g, z: gt.z + inward[1], ry: id === 'east' || id === 'west' ? Math.PI / 2 : 0, text: gateText[id] });
    }
    buildAmbryTop(s, squares[0].h);
    buildAmbryUniversity(s, (x, z) => streetCells.has(ck(x, z)));
    buildAmbryBaths(s, (x, z) => streetCells.has(ck(x, z)));
    buildAmbryPiazza(s, squares[1].h, (x, z) => streetCells.has(ck(x, z)));
    buildAmbryShambles(s, (x, z) => streetCells.has(ck(x, z)), (x, z) => streetLvl.get(ck(x, z)));
    buildAmbryWeavers(s, (x, z) => streetCells.has(ck(x, z)), (x, z) => streetLvl.get(ck(x, z)));
  }

  /**
   * The Top (docs/AMBRY.md): Saint Ilse's cathedral facing north onto its square, the baptistery in front of it, the bell
   * tower at the square's corner, the bishop's palace on its west side, and the Builders' Yard on the east slope. A
   * hundred and forty years building: the nave and the drum are done, the dome is ribs and the first courses of tile,
   * and this winter's timber roof is half on.
   */
  function buildAmbryTop(s: Site, C: number) {
    const R = (v: number) => Math.floor(v + 0.5);
    // The marble in three colours, in panels: white ground, green-black frames and bands, rose inlay
    const marble = (x: number, y: number, z: number, u: number) => {
      const band = (y - C) % 6 === 0, frame = u % 6 === 0;
      return band || frame ? B.DarkPrismarine : (u % 6 === 3 && (y - C) % 6 === 3) ? B.RosePlaster : B.Whitestone;
    };
    const podium = (x: number, z: number) => { const g = heightAt(x, z); for (let y = Math.min(g, C) - 1; y < C - 1; y++) O.set(x, y, z, B.StoneBrick); clearUp(x, z, C, Math.max(g, C) + 3); };
    const oct = (dx: number, dz: number) => Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) / Math.SQRT2);
    // ---- The terrace the cathedral stands on: the summit cut down and the south slope built up to the square's level
    const X0 = AX - 26, X1 = AX + 26, Z0 = AZ - 4, Z1 = AZ + 108;
    for (let z = Z0; z <= Z1; z++) for (let x = X0 - 2; x <= X1 + 2; x++) {
      podium(x, z);
      const g = heightAt(x, z), edge = x === X0 - 2 || x === X1 + 2 || z === Z1;
      O.set(x, C - 1, z, (x + z) % 2 ? B.Flagstone : B.Whitestone);
      if (edge && g < C - 2) O.set(x, C, z, B.StoneBrick);
    }
    // ---- The nave: aisles under lean-to roofs, the arcade on green-black columns, a clerestory over it, a tiled gable
    const NZ0 = AZ - 2, NZ1 = AZ + 58, DZ = AZ + 82; // the façade's line, where the nave meets the drum, the drum's middle
    for (let z = NZ0; z <= NZ1; z++) for (let x = AX - 15; x <= AX + 15; x++) {
      const dx = Math.abs(x - AX), u = z - NZ0;
      // The floor: a checker of white and green, a rose band down the middle
      O.set(x, C - 1, z, dx <= 1 ? B.RosePlaster : (x + z) % 2 ? B.Whitestone : B.DarkPrismarine);
      clearUp(x, z, C, C + 40);
      // Outer walls with tall windows every eighth bay
      if (dx === 15) for (let y = C; y < C + 15; y++) O.set(x, y, z, u % 8 === 4 && y >= C + 4 && y <= C + 10 ? B.Glass : marble(x, y, z, u));
      // The arcade: columns every eight, arches between, the clerestory wall over them with round windows
      if (dx === 7) {
        const col = u % 8 === 0;
        for (let y = C; y < C + 26; y++) {
          const arch = !col && y < C + 10 + (u % 8 === 1 || u % 8 === 7 ? -1 : 0);
          if (arch) continue;
          O.set(x, y, z, col && y < C + 11 ? B.DarkPrismarine : y >= C + 18 && y <= C + 21 && u % 8 === 4 ? B.Glass : marble(x, y, z, u));
        }
      }
      // The aisle roofs, leaning in from the outer walls to the clerestory
      if (dx >= 8 && dx <= 15) O.set(x, C + 15 + (15 - dx) / 2 | 0, z, B.TerraOrange);
      // The nave's gable roof
      if (dx <= 8) O.set(x, C + 26 + (8 - dx), z, B.TerraOrange);
      if (dx < 7) O.set(x, C + 25, z, B.DarkPlanks); // the painted wooden ceiling under it
    }
    // ---- The façade on the square: three doors, the rose window, the gable, panelled in the three marbles
    for (let x = AX - 16; x <= AX + 16; x++) {
      const dx = Math.abs(x - AX);
      const top = dx <= 8 ? C + 34 - dx : C + 18;
      for (let y = C; y <= top; y++) for (const z of [NZ0 - 1, NZ0]) {
        const door = (dx <= 2 && y < C + 9 - (dx === 2 ? 1 : 0)) || (dx >= 9 && dx <= 11 && y < C + 6);
        const rose = Math.hypot(x - AX, y - (C + 19)) <= 5;
        if (door) { O.set(x, y, z, B.Air); continue; }
        if (rose && z === NZ0 - 1) { const r = Math.hypot(x - AX, y - (C + 19)); O.set(x, y, z, r > 4.4 || r < 1 || (Math.abs(x - AX) === 0 || y === C + 19) ? B.Whitestone : B.Glass); continue; }
        O.set(x, y, z, y === top ? B.DarkPrismarine : marble(x, y, z, dx + 3));
      }
    }
    // The doors themselves: bronze, gilded, shut but for the middle one standing open
    for (const [dx, w, h] of [[0, 2, 9], [10, 1, 6], [-10, 1, 6]] as const) for (let x = AX + dx - w; x <= AX + dx + w; x++) O.set(x, C + h, NZ0 - 1, B.CarvedStone);
    for (const dx of [-10, 10]) for (let y = C; y < C + 5; y++) for (let x = AX + dx - 1; x <= AX + dx + 1; x++) O.set(x, y, NZ0, B.Brass);
    // ---- The drum: an octagon forty across, its walls thirty high, round windows in every face
    const RI = 20, RO = 23, HD = 30;
    for (let dz = -RO - 13; dz <= RO + 13; dz++) for (let dx = -RO - 13; dx <= RO + 13; dx++) {
      const x = AX + dx, z = DZ + dz, d = oct(dx, dz);
      if (d > RO + 0.5) continue;
      podium(x, z);
      O.set(x, C - 1, z, d < 4 ? B.RosePlaster : (Math.floor(Math.hypot(dx, dz)) % 4 === 0) ? B.DarkPrismarine : B.Whitestone);
      clearUp(x, z, C, C + 60);
      if (d < RI - 0.5) continue;
      const ang = Math.atan2(dz, dx), face = Math.round((ang / (Math.PI / 4)) + 8) % 8, u = Math.round(Math.hypot(dx, dz) * Math.abs(Math.sin(ang * 4)));
      const northFace = dz < 0 && Math.abs(dx) <= 13; // where the nave comes in
      for (let y = C; y < C + HD; y++) {
        if (northFace && y < C + 25 && Math.abs(dx) <= 6) continue; // the crossing arch from the nave
        if (northFace && y < C + 14 && Math.abs(dx) <= 14) continue; // and from the aisles
        const oculus = Math.hypot(((dx + dz) % 8 + 8) % 8 - 4, y - (C + 26)) < 1.8 && d > RO - 1;
        O.set(x, y, z, oculus ? B.Glass : y === C + 22 || y === C + HD - 1 ? B.DarkPrismarine : marble(x, y, z, u + face));
      }
    }
    // Three apses off the drum's east, west and south faces, half-domed in tile
    for (const [ax, az] of [[RO + 1, 0], [-RO - 1, 0], [0, RO + 1]] as const) {
      for (let dz = -12; dz <= 12; dz++) for (let dx = -12; dx <= 12; dx++) {
        if (ax !== 0 && Math.sign(dx) !== Math.sign(ax) && dx !== 0) continue;
        if (az !== 0 && dz < 0) continue;
        const r = Math.hypot(dx, dz);
        if (r > 12.5) continue;
        const x = AX + ax + dx, z = DZ + az + dz;
        podium(x, z);
        O.set(x, C - 1, z, B.Whitestone);
        clearUp(x, z, C, C + 20);
        if (r > 10.5) for (let y = C; y < C + 14; y++) O.set(x, y, z, (y - C) % 5 === 2 && (Math.round(r * Math.atan2(dz, dx)) % 5 === 0) && y < C + 10 ? B.Glass : marble(x, y, z, R(r * Math.atan2(dz, dx))));
        // The half-dome: tiles stepping in over it
        const hy = C + 14 + Math.round(Math.sqrt(Math.max(0, 12.5 * 12.5 - r * r)) * 0.55);
        O.set(x, hy, z, B.TerraOrange);
      }
    }
    // ---- The dome: eight white ribs rising from the drum's corners to the lantern ring, the first courses of tile laid
    // between them, this winter's timber roof half on over the west side, and scaffolding up the east
    const HDOME = 28, RL = 5;
    const shellR = (h: number) => RL + (RO - RL) * Math.sqrt(Math.max(0, 1 - (h / HDOME) ** 2));
    for (let h = 0; h <= HDOME; h++) {
      const y = C + HD + h, rr = shellR(h);
      for (let dz = -RO; dz <= RO; dz++) for (let dx = -RO; dx <= RO; dx++) {
        const d = oct(dx, dz);
        if (d > rr + 0.5 || d < rr - 2) continue;
        const x = AX + dx, z = DZ + dz, ang = Math.atan2(dz, dx);
        const corner = Math.abs(((ang / (Math.PI / 4) + 8.5) % 1) - 0.5) < 0.09 + 1.2 / Math.max(rr, 1) / 4; // on an octagon corner: a rib
        if (corner) { O.set(x, y, z, B.Whitestone); continue; }
        if (h <= 8) { O.set(x, y, z, d > rr - 0.8 ? B.TerraOrange : B.RedBrick); continue; } // the courses laid so far
        // The winter roof: timber purlins round the west half every third course, boarded over two bays
        const west = dx < -1, sheeted = ang > 2.2 || ang < -2.2;
        if (west && (h % 3 === 0 || sheeted) && d > rr - 0.8) O.set(x, y, z, sheeted && h % 3 !== 0 ? B.Planks : B.OakLog);
      }
      if (h === HDOME) for (let dz = -RL - 1; dz <= RL + 1; dz++) for (let dx = -RL - 1; dx <= RL + 1; dx++) { const d = oct(dx, dz); if (d >= RL - 0.5 && d <= RL + 1) { O.set(AX + dx, y, DZ + dz, B.Whitestone); O.set(AX + dx, y + 1, DZ + dz, (dx + dz) % 2 ? B.Whitestone : B.Air); } }
    }
    // Scaffolding up the east side: poles, ledgers, boards every six courses, a hoist rope down to the yard
    for (let a = -1.0; a <= 1.0; a += 0.5) {
      const px = R(AX + Math.cos(a) * (RO + 3)), pz = R(DZ + Math.sin(a) * (RO + 3));
      for (let y = C; y < C + HD + 8; y++) O.set(px, y, pz, B.OakLog);
    }
    // The boards: a walk round the east side at every lift, laid on ledgers from pole to pole
    for (let a = -1.0; a <= 1.0; a += 0.03) for (let y = C + 8; y < C + HD + 8; y += 8) for (let k = 1; k <= 2; k++) {
      const x = R(AX + Math.cos(a) * (RO + 3 - k + 1)), z = R(DZ + Math.sin(a) * (RO + 3 - k + 1));
      O.set(x, y, z, k === 1 && y === C + HD + 7 ? B.OakLog : B.Planks);
    }
    s.props.push({ t: 'rope', x: AX + RO + 3.5, y: C + HD + 10, z: DZ + 0.5, ry: 0, len: 1, h: HD + 10, r: 0.2 });
    // Under the open dome: the high altar on its step in the light, candles, and the daylight coming straight down
    for (let dz = -3; dz <= 3; dz++) for (let dx = -4; dx <= 4; dx++) O.set(AX + dx, C, DZ + dz, Math.abs(dx) === 4 || Math.abs(dz) === 3 ? B.DarkPrismarine : B.Whitestone);
    for (let dx = -2; dx <= 2; dx++) O.set(AX + dx, C + 1, DZ, B.CarvedStone);
    s.props.push({ t: 'furn', item: 'candles', x: AX + 0.5, y: C + 2, z: DZ + 0.5, ry: 0, altar: true });
    s.props.push({ t: 'shaft', x: AX + 0.5, y: C + HD + HDOME, z: DZ + 0.5, h: HD + HDOME - 1, r: 5, color: '#fff0d0' });
    for (let k = 0; k < 6; k++) s.props.push({ t: 'glow', x: AX + (k % 2 ? 6.5 : -5.5), y: C + 3, z: NZ0 + 8 + k * 9 + 0.5, r: 2.2, color: '#ffc070' });
    s.props.push({ t: 'sign', x: AX + 4.5, y: C, z: NZ0 - 3.5, ry: 0, text: 'Saint Ilse\nBegun a hundred and forty years ago\nThe dome is open to the sky; mind the rain' });
    // ---- The baptistery: an octagon in front of the doors, striped, its roof a low eight-sided pyramid, bronze doors
    const BX = AX, BZ = AZ - 40;
    for (let dz = -10; dz <= 10; dz++) for (let dx = -10; dx <= 10; dx++) {
      const d = oct(dx, dz), x = BX + dx, z = BZ + dz;
      if (d > 9.5) continue;
      O.set(x, C - 1, z, d < 2 ? B.Water : (dx + dz) % 2 ? B.Whitestone : B.DarkPrismarine);
      clearUp(x, z, C, C + 22);
      if (d >= 8.5) for (let y = C; y < C + 13; y++) {
        const door = Math.abs(dx) <= 1 && y < C + 5;
        if (door) { if (dz > 0 && y < C + 4) continue; O.set(x, y, z, y < C + 4 ? B.Brass : B.CarvedStone); continue; }
        O.set(x, y, z, (y - C) % 4 === 0 ? B.DarkPrismarine : Math.abs(dx) === Math.abs(dz) || dx === 0 || dz === 0 ? B.DarkPrismarine : B.Whitestone);
      }
      O.set(x, C + 13 + Math.round((9.5 - d) * 0.6), z, B.Whitestone);
    }
    s.props.push({ t: 'sign', x: BX + 2.5, y: C, z: BZ + 10.5, ry: 0, text: 'The Baptistery\nEvery child of Ambry is named here' });
    // ---- The bell tower at the square's corner: tall, panelled, open belfries in its top two storeys
    const TX = AX + 25, TZ = AZ - 8, TH = 64;
    for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) {
      const x = TX + dx, z = TZ + dz, rim = Math.abs(dx) === 4 || Math.abs(dz) === 4, corner = Math.abs(dx) === 4 && Math.abs(dz) === 4;
      podium(x, z);
      clearUp(x, z, C, C + TH + 4);
      for (let y = C; y < C + TH; y++) {
        const st = y - C, belfry = st >= 44 && st < 60 && !corner && Math.abs(dx) <= 2 + (Math.abs(dz) === 4 ? 0 : 9) && Math.abs(dz) <= 2 + (Math.abs(dx) === 4 ? 0 : 9) && (st % 8) < 6;
        if (!rim) { if (st % 11 === 0 || st === TH - 1) O.set(x, y, z, B.Planks); continue; }
        if (belfry && (Math.abs(dx) < 3 || Math.abs(dz) < 3)) continue;
        const win = !corner && st > 8 && st < 40 && st % 11 === 6 && (dx === 0 || dz === 0);
        O.set(x, y, z, win ? B.Glass : corner || st % 11 === 0 ? B.DarkPrismarine : marble(x, y, z, dx + dz + 4));
      }
      if (rim) O.set(x, C + TH, z, (dx + dz) % 2 ? B.DarkPrismarine : B.Whitestone);
    }
    s.props.push({ t: 'monument', monument: 'bell', x: TX + 0.5, y: C + 45, z: TZ + 0.5, ry: 0 });
    // ---- The bishop's palace along the square's west side
    stoneHall(s, AX - 54, AZ - 52, 17, 34, 12, C, 'e');
    s.props.push({ t: 'sign', x: AX - 36.5, y: C, z: AZ - 34.5, ry: Math.PI / 2, text: 'The Bishop’s Palace' });
    // ---- The Builders' Yard, on a terrace cut into the east slope below the drum
    const YX = AX + 52, YZ = AZ + 40, YB = heightAt(AX + 80, AZ + 40);
    for (let z = YZ - 30; z <= YZ + 30; z++) for (let x = YX; x <= YX + 60; x++) {
      const g = heightAt(x, z);
      for (let y = Math.min(g, YB) - 1; y < YB - 1; y++) O.set(x, y, z, B.Stone);
      O.set(x, YB - 1, z, hash2(x, z, 1310) < 0.5 ? B.Gravel : B.Path);
      clearUp(x, z, YB, Math.max(g, YB) + 14);
      if ((x === YX + 60 || z === YZ - 30 || z === YZ + 30) && g < YB - 1) O.set(x, YB, z, B.StoneBrick);
    }
    streets.push([YX, YZ - 30, YX + 60, YZ + 30]);
    // A ramp up from the yard to the terrace, for the carts and the stone
    for (let i = 0; i < 12; i++) for (let dz = -2; dz <= 2; dz++) { const x = YX - i, z = YZ + dz, y = YB + Math.round((C - YB) * (i / 11)); for (let yy = Math.min(heightAt(x, z), y) - 1; yy < y - 1; yy++) O.set(x, yy, z, B.StoneBrick); O.set(x, y - 1, z, B.Cobble); clearUp(x, z, y, y + 6); }
    // The tracing floor: a white plaster floor where the masons draw the dome's curves full size, the lines scored in
    for (let z = YZ - 24; z <= YZ - 8; z++) for (let x = YX + 6; x <= YX + 34; x++) {
      const r = Math.hypot(x - (YX + 6), z - (YZ - 24));
      O.set(x, YB - 1, z, Math.abs(r - 22) < 0.6 || Math.abs(r - 14) < 0.6 || (x - YX) % 7 === 6 && z === YZ - 16 ? B.Granite : B.Whitestone);
    }
    // Stone waiting in rows to go up: the three marbles and the roof tile, sorted
    const stock = [B.Whitestone, B.DarkPrismarine, B.RosePlaster, B.TerraOrange];
    for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) {
      const x = YX + 8 + i * 4, z = YZ + 4 + row * 5, n = 1 + Math.floor(hash2(i, row, 1311) * 3);
      for (let y = YB; y < YB + n; y++) for (let dx = 0; dx < 2; dx++) O.set(x + dx, y, z, stock[row]);
    }
    // The sheds: open-sided, stone-built at the back, where the carving is done out of the weather
    for (let k = 0; k < 3; k++) {
      const x0 = YX + 38, z0 = YZ - 26 + k * 18;
      for (let z = z0; z < z0 + 14; z++) for (let x = x0; x < x0 + 18; x++) {
        if (x === x0 + 17) for (let y = YB; y < YB + 5; y++) O.set(x, y, z, B.StoneBrick);
        if ((x === x0 || x === x0 + 16) && (z === z0 || z === z0 + 13)) for (let y = YB; y < YB + 5; y++) O.set(x, y, z, B.OakLog);
      }
      s.props.push({ t: 'roof', x: x0 + 9, y: YB + 5, z: z0 + 7, len: 19, span: 15, rise: 3, ry: 0, mat: 'red', open: true });
      s.props.push({ t: 'furn', item: 'bench', x: x0 + 6.5, y: YB, z: z0 + 5.5, ry: 0 }, { t: 'crate', x: x0 + 12.5, y: YB, z: z0 + 9.5, ry: k });
    }
    // The great wheel crane: a treadwheel in its frame, the jib out over the stone
    {
      const cx = YX + 24, cz = YZ - 2;
      for (let y = YB; y < YB + 16; y++) O.set(cx, y, cz, B.OakLog);
      for (let i = 1; i <= 9; i++) O.set(cx + i, YB + 15 + (i > 6 ? 0 : 0), cz, B.OakLog);
      for (let a = 0; a < Math.PI * 2; a += 0.12) for (const dz of [-2, 2]) O.set(R(cx + Math.cos(a) * 4), R(YB + 5 + Math.sin(a) * 4), cz + dz, B.Planks);
      for (let dz = -2; dz <= 2; dz++) O.set(cx, YB + 5, cz + dz, B.OakLog);
      s.props.push({ t: 'rope', x: cx + 9.5, y: YB + 15, z: cz + 0.5, ry: 0, len: 1, h: 10, r: 0.2 });
    }
    house(s, YX + 4, YZ + 20, 10, 8, 2, YB, 'red', 'n', { wall: B.Sandstone, role: 'shop', closed: true, signs: false });
    s.props.push({ t: 'sign', x: YX + 2.5, y: YB, z: YZ + 2.5, ry: Math.PI / 2, text: 'The Works of Saint Ilse\nMasons, carvers and tilers\nThe lodge is open to the trade' });
    // Stand-ins from far off: the nave, the drum and its ribs, the tower, the baptistery
    s.impostor.push(
      { x: AX + 0.5, y: C + 15, z: (NZ0 + NZ1) / 2, w: 31, h: 30, d: NZ1 - NZ0, color: '#e8e2d4' },
      { x: AX + 0.5, y: C + HD / 2, z: DZ + 0.5, w: 46, h: HD, d: 46, color: '#e8e2d4' },
      { x: AX + 0.5, y: C + HD + 10, z: DZ + 0.5, w: 34, h: 20, d: 34, color: '#c8623a', cone: true },
      { x: TX + 0.5, y: C + TH / 2, z: TZ + 0.5, w: 9, h: TH, d: 9, color: '#e8e2d4' },
      { x: BX + 0.5, y: C + 7, z: BZ + 0.5, w: 19, h: 14, d: 19, color: '#e8e2d4' },
    );
  }

  /**
   * Piazza Nova (docs/AMBRY.md): the square the bankers cut on the north slope a century ago. The Corvo palace on its
   * east side and the Bassa palace on its west face each other across it, as the two families have for three
   * generations; the Corvo counting house stands at its north-east corner with the city's clock on its tower; the
   * loggia and the Murra glass shop are on the south side, and the Lisse fountain is in the middle.
   */
  function buildAmbryPiazza(s: Site, P: number, isStreet: (x: number, z: number) => boolean) {
    const q = PIAZZA_NOVA, PX0 = q.x - q.rx, PX1 = q.x + q.rx, PZ0 = q.z - q.rz, PZ1 = q.z + q.rz;
    const inPiazza = (x: number, z: number) => x >= PX0 && x <= PX1 && z >= PZ0 && z <= PZ1;
    const oct = (dx: number, dz: number) => Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) / Math.SQRT2);
    // ---- The ground round the square cut and built up to its level: a lane round each building, a stone face where
    // the slope stands over it, a parapet where it falls away
    const terr: [number, number, number, number][] = [
      [AX + 87, AZ - 203, AX + 128, AZ - 147], // the Corvo palace
      [AX - 48, AZ - 199, AX - 7, AZ - 149], // the Bassa palace
      [AX + 53, AZ - 239, AX + 89, AZ - 201], // the counting house
      [AX + 18, AZ - 143, AX + 58, AZ - 129], // the loggia
      [AX - 24, AZ - 149, AX + 2, AZ - 127], // the glass shop
    ];
    const inTerr = (x: number, z: number) => terr.some(([a, b, c, d]) => x >= a && x <= c && z >= b && z <= d);
    for (const [a, b, c, d] of terr) {
      for (let z = b; z <= d; z++) for (let x = a; x <= c; x++) {
        if (inPiazza(x, z) || isStreet(x, z)) continue;
        const g = heightAt(x, z);
        for (let y = Math.min(g, P) - 1; y < P - 1; y++) O.set(x, y, z, B.StoneBrick);
        O.set(x, P - 1, z, hash2(x, z, 1320) < 0.05 ? B.MossyCobble : (x + 2 * z) % 7 === 0 ? B.Granite : B.Flagstone);
        clearUp(x, z, P, Math.max(g, P) + 14);
      }
      streets.push([a, b, c, d]);
    }
    for (const [a, b, c, d] of terr) for (let z = b - 1; z <= d + 1; z++) for (let x = a - 1; x <= c + 1; x++) {
      if (inTerr(x, z) || inPiazza(x, z) || isStreet(x, z)) continue;
      if (!(inTerr(x + 1, z) || inTerr(x - 1, z) || inTerr(x, z + 1) || inTerr(x, z - 1))) continue;
      const g = heightAt(x, z);
      if (g > P + 1) for (let y = P; y < g; y++) O.set(x, y, z, hash2(x, y, z) < 0.12 ? B.MossyStone : B.StoneBrick);
      else if (g < P - 1) { for (let y = Math.min(g, P) - 1; y < P; y++) O.set(x, y, z, hash2(x, y, z + 3) < 0.1 ? B.MossyStone : B.StoneBrick); O.set(x, P, z, (x + z) % 2 ? B.Granite : B.Air); }
    }
    // The square's own parapet opened where a lane or a street goes on at its level
    for (let x = PX0; x <= PX1; x++) for (const [z, oz] of [[PZ0, PZ0 - 1], [PZ1, PZ1 + 1]]) if (inTerr(x, oz) || isStreet(x, oz)) O.set(x, P, z, B.Air);
    for (let z = PZ0; z <= PZ1; z++) for (const [x, ox] of [[PX0, PX0 - 1], [PX1, PX1 + 1]]) if (inTerr(ox, z) || isStreet(ox, z)) O.set(x, P, z, B.Air);

    // ---- The Corvo palace, east side: rough-cut stone to the first floor, dressed stone over it, two-light windows,
    // and a cornice on top like a lid. A courtyard inside with an arcade round it
    {
      const X0 = AX + 90, X1 = AX + 126, Z0 = AZ - 198, Z1 = AZ - 150, DZ = AZ - 174;
      const cx0 = AX + 102, cx1 = AX + 114, cz0 = AZ - 186, cz1 = AZ - 162;
      const stone = (u: number, st: number, corner: boolean): number => {
        if (st < 7) return corner || (u + Math.floor(st / 2) * 2) % 5 === 0 ? B.Granite : B.Cobble; // the rough-cut blocks, staggered
        if (st === 7 || st === 14) return B.CarvedStone;
        return corner && st % 2 === 0 ? B.Granite : B.Sandstone;
      };
      const window = (u: number, st: number): number | null => {
        const m = u % 8;
        if (st >= 3 && st <= 4 && m === 4) return B.Bars;
        for (const [lo, hi] of [[9, 12], [16, 18]]) {
          if (st >= lo && st <= hi && (m === 3 || m === 5)) return B.Glass;
          if (st >= lo && st <= hi && m === 4) return B.Whitestone; // the colonette between the two lights
          if (st === hi + 1 && m >= 3 && m <= 5) return B.CarvedStone; // the arch over them
          if (st === lo - 1 && m >= 2 && m <= 6) return B.CarvedStone; // the sill
        }
        return null;
      };
      for (let z = Z0; z <= Z1; z++) for (let x = X0; x <= X1; x++) {
        const court = x > cx0 && x < cx1 && z > cz0 && z < cz1;
        const rim = !court && x >= cx0 && x <= cx1 && z >= cz0 && z <= cz1;
        const outer = x === X0 || x === X1 || z === Z0 || z === Z1;
        const dOut = Math.min(x - X0, X1 - x, z - Z0, Z1 - z), dIn = Math.max(cx0 - x, x - cx1, cz0 - z, z - cz1);
        O.set(x, P - 1, z, court ? ((x + z) % 2 ? B.Flagstone : B.Granite) : (x % 4 === 0 || z % 4 === 0) ? B.Granite : B.Terrazzo);
        if (court) continue;
        if (outer) {
          const u = x === X0 || x === X1 ? z - Z0 : x - X0, corner = (x === X0 || x === X1) && (z === Z0 || z === Z1);
          for (let st = 0; st <= 20; st++) {
            const du = Math.abs(z - DZ);
            if (x === X0 && ((du <= 2 && st < 5) || (du <= 1 && st === 5))) continue; // the great door
            if (x === X0 && du <= 2 && st === 6) { O.set(x, P + st, z, B.CarvedStone); continue; }
            O.set(x, P + st, z, (!corner && window(u, st)) || stone(u, st, corner));
          }
          O.set(x, P + 21, z, B.Sandstone);
        } else if (rim) {
          // The arcade round the court: columns every four, round arches, the wall over it with plainer windows
          const uc = x === cx0 || x === cx1 ? z - cz0 : x - cx0;
          for (let st = 0; st <= 21; st++) {
            const col = uc % 4 === 0;
            if (st < 5 && !col) continue;
            if (st === 5 && uc % 4 === 2) continue;
            const win = uc % 4 === 2 && ((st >= 9 && st <= 11) || (st >= 16 && st <= 18));
            O.set(x, P + st, z, win ? B.Glass : st === 4 && col ? B.CarvedStone : st === 7 || st === 14 || st === 21 ? B.CarvedStone : B.Sandstone);
          }
        } else {
          O.set(x, P + 7, z, B.DarkPlanks);
          O.set(x, P + 14, z, B.DarkPlanks);
        }
        // The roof: low-pitched tile over each wing, hidden behind the cornice from the square
        const d = Math.min(dOut, dIn);
        if (d >= 1) O.set(x, P + 22 + Math.min(2, (d - 1) >> 1), z, B.TerraOrange);
      }
      // The cornice, two blocks out over the street at the top
      for (let z = Z0 - 2; z <= Z1 + 2; z++) for (let x = X0 - 2; x <= X1 + 2; x++) {
        const out = Math.max(X0 - x, x - X1, Z0 - z, z - Z1);
        if (out === 1) { O.set(x, P + 21, z, B.CarvedStone); O.set(x, P + 22, z, B.CarvedStone); }
        else if (out === 2) O.set(x, P + 22, z, B.CarvedStone);
        else if (out === 0) O.set(x, P + 22, z, B.CarvedStone);
      }
      // The stone bench along the front, where petitioners wait to be let in
      for (let z = Z0 + 2; z <= Z1 - 2; z++) if (Math.abs(z - DZ) > 3) O.set(X0 - 1, P, z, B.CarvedStone);
      s.props.push(
        { t: 'wallLantern', x: X0 - 0.1, y: P + 5, z: DZ - 3.5, ry: Math.PI / 2 }, { t: 'wallLantern', x: X0 - 0.1, y: P + 5, z: DZ + 4.5, ry: Math.PI / 2 },
        { t: 'banner', x: X0 - 0.35, y: P + 13.6, z: Z0 + 16.5, ry: -Math.PI / 2, kind: 'corvo' }, { t: 'banner', x: X0 - 0.35, y: P + 13.6, z: Z0 + 32.5, ry: -Math.PI / 2, kind: 'corvo' },
        { t: 'sign', x: X0 - 2.5, y: P, z: DZ + 4.5, ry: Math.PI / 2, text: 'The Corvo Palace\nThe house of the bankers Corvo\nPetitions go to the counting house, not here' },
        { t: 'wellhead', x: (cx0 + cx1) / 2 + 0.5, y: P, z: (cz0 + cz1) / 2 + 0.5, ry: 0 },
        { t: 'furn', item: 'chest', x: X1 - 2.5, y: P, z: Z0 + 3.5, ry: Math.PI / 2 }, { t: 'crate', x: X1 - 2.5, y: P, z: Z0 + 6.5, ry: 1 },
        { t: 'desk', x: X0 + 5.5, y: P, z: Z0 + 4.5, ry: 0 }, { t: 'furn', item: 'letters', x: X0 + 5.5, y: P + 1.02, z: Z0 + 4.5, ry: 0, tint: 2 },
        { t: 'furn', item: 'bench', x: X0 + 4.5, y: P, z: DZ + 0.5, ry: Math.PI / 2 },
      );
      s.impostor.push(
        { x: (X0 + X1 + 1) / 2, y: P + 11.5, z: (Z0 + Z1 + 1) / 2, w: 41, h: 23, d: 53, color: '#c9a878' },
        { x: (X0 + X1 + 1) / 2, y: P + 24, z: (Z0 + Z1 + 1) / 2, w: 37, h: 3, d: 49, color: '#c8623a', cone: true },
      );
    }

    // ---- The Bassa palace, west side: older, brick on a stone base, square battlements on top, shops let into its
    // ground floor, and the family tower on the corner over the square
    {
      const X0 = AX - 46, X1 = AX - 10, Z0 = AZ - 196, Z1 = AZ - 152, DU = 24;
      const cx0 = AX - 36, cx1 = AX - 22, cz0 = AZ - 184, cz1 = AZ - 164;
      const TX0 = X1 - 7, TZ0 = Z0, TH = 42;
      const brick = (x: number, y: number, z: number, st: number, corner: boolean): number => {
        if (st < 6) return hash2(x, y, z) < 0.1 ? B.MossyStone : B.StoneBrick;
        if (st === 6) return B.Sandstone;
        if (corner && st % 2 === 0) return B.Sandstone;
        return hash2(x, y, z + 11) < 0.06 ? B.TerraBrown : B.RedBrick;
      };
      const window = (u: number, st: number, front: boolean): number | null => {
        const m = u % 7;
        if (!front && st >= 3 && st <= 4 && m === 3) return B.Bars;
        for (const [lo, hi] of [[8, 10], [14, 16]]) {
          if (st >= lo && st <= hi && m === 3) return B.Glass;
          if (st >= lo && st <= hi && (m === 2 || m === 4)) return B.Sandstone;
          if ((st === hi + 1 || st === lo - 1) && m >= 2 && m <= 4) return B.Sandstone;
        }
        return null;
      };
      const shops = [10, 17, 31, 38];
      for (let z = Z0; z <= Z1; z++) for (let x = X0; x <= X1; x++) {
        const court = x > cx0 && x < cx1 && z > cz0 && z < cz1;
        const rim = !court && x >= cx0 && x <= cx1 && z >= cz0 && z <= cz1;
        const outer = x === X0 || x === X1 || z === Z0 || z === Z1;
        const dOut = Math.min(x - X0, X1 - x, z - Z0, Z1 - z), dIn = Math.max(cx0 - x, x - cx1, cz0 - z, z - cz1);
        O.set(x, P - 1, z, court ? (hash2(x, z, 1321) < 0.2 ? B.Grass : B.BrickPave) : B.Planks);
        if (court) continue;
        if (outer) {
          const u = x === X0 || x === X1 ? z - Z0 : x - X0, corner = (x === X0 || x === X1) && (z === Z0 || z === Z1), front = x === X1;
          for (let st = 0; st <= 19; st++) {
            if (front) {
              // The door to the court, and the shop arches either side of it
              if (Math.abs(u - DU) <= 2 && (st < 5 || (st === 5 && Math.abs(u - DU) <= 1))) continue;
              if (Math.abs(u - DU) <= 2 && st === 6) { O.set(x, P + st, z, B.Sandstone); continue; }
              const sh = shops.find((c) => Math.abs(u - c) <= 1);
              if (sh !== undefined && (st < 4 || (st === 4 && u === sh))) continue;
              if (sh !== undefined && st === 4) { O.set(x, P + st, z, B.Sandstone); continue; }
            }
            O.set(x, P + st, z, (!corner && window(u, st, front)) || brick(x, P + st, z, st, corner));
          }
          // The battlements: square merlons, two to a gap
          if (u % 3 !== 2 || corner) { O.set(x, P + 20, z, B.RedBrick); O.set(x, P + 21, z, B.Sandstone); }
        } else if (rim) {
          const uc = x === cx0 || x === cx1 ? z - cz0 : x - cx0;
          for (let st = 0; st <= 19; st++) {
            if (uc % 6 === 3 && st < 4) continue; // doors off the court
            const win = uc % 6 === 3 && ((st >= 8 && st <= 10) || (st >= 14 && st <= 16));
            O.set(x, P + st, z, win ? B.Glass : brick(x, P + st, z, st, false));
          }
        } else {
          O.set(x, P + 6, z, B.Planks);
          O.set(x, P + 12, z, B.Planks);
        }
        const d = Math.min(dOut, dIn);
        if (d >= 1) O.set(x, P + 19 + Math.min(2, (d - 1) >> 1), z, B.TerraOrange);
      }
      // Partitions between the shops and the rooms behind them
      for (const c of shops) for (const zz of [Z0 + c - 3, Z0 + c + 3]) for (let x = X1 - 6; x < X1; x++) for (let st = 0; st < 6; st++) O.set(x, P + st, zz, B.StoneBrick);
      for (const c of shops) for (let z = Z0 + c - 2; z <= Z0 + c + 2; z++) for (let st = 0; st < 6; st++) O.set(X1 - 6, P + st, z, B.StoneBrick);
      // The family tower: plain and tall, slits for windows, a crown of battlements on corbels
      for (let dz = -1; dz <= 8; dz++) for (let dx = -1; dx <= 8; dx++) {
        const x = TX0 + dx, z = TZ0 + dz, ring = dx === -1 || dx === 8 || dz === -1 || dz === 8, rimT = !ring && (dx === 0 || dx === 7 || dz === 0 || dz === 7);
        const corner = (dx === 0 || dx === 7) && (dz === 0 || dz === 7), along = dx === 0 || dx === 7 || dx === -1 || dx === 8 ? dz : dx;
        if (ring) {
          if (along % 2 === 0) O.set(x, P + TH - 6, z, B.Sandstone); // the corbels
          for (let y = P + TH - 5; y <= P + TH - 2; y++) O.set(x, y, z, B.RedBrick);
          if (along % 3 !== 2) O.set(x, P + TH - 1, z, B.Sandstone);
          continue;
        }
        if (!rimT) { for (let y = P; y < P + TH - 5; y++) O.set(x, y, z, (y - P) % 8 === 7 ? B.Planks : B.Air); O.set(x, P + TH - 5, z, B.Planks); continue; }
        for (let st = 0; st < TH - 4; st++) {
          const slit = !corner && (along === 3 || along === 4) && st > 8 && st % 8 === 3;
          if (slit || (dx === 7 && (dz === 3 || dz === 4) && st < 3)) { O.set(x, P + st, z, B.Air); continue; }
          O.set(x, P + st, z, brick(x, P + st, z, st, corner));
        }
      }
      s.props.push(
        { t: 'banner', x: X1 + 1.35, y: P + 12.6, z: Z0 + 14.5, ry: Math.PI / 2, kind: 'bassa' }, { t: 'banner', x: X1 + 1.35, y: P + 12.6, z: Z0 + 35.5, ry: Math.PI / 2, kind: 'bassa' },
        { t: 'sign', x: X1 + 2.5, y: P, z: Z0 + DU + 4.5, ry: Math.PI / 2, text: 'The Bassa Palace\nThe Bassa held this side of the hill before there was a square\nThe shops below are theirs as well' },
        { t: 'wellhead', x: (cx0 + cx1) / 2 + 0.5, y: P, z: (cz0 + cz1) / 2 + 0.5, ry: 0 },
        { t: 'furn', item: 'bench', x: cx0 + 2.5, y: P, z: cz0 + 3.5, ry: 0 },
      );
      // The shops: a cobbler, a spice seller, a cutler and a bookbinder, each with its awning and counter
      const tones = ['#7a3a2a', '#c08a2a', '#3a5a4a', '#5a3a6a'];
      shops.forEach((c, i) => {
        s.props.push({ t: 'awning', x: X1 + 1, y: P + 4.2, z: Z0 + c + 0.5, ry: Math.PI / 2, color: tones[i], len: 3.2 });
        s.props.push({ t: 'furn', item: 'counter', x: X1 - 1.6, y: P, z: Z0 + c + 0.5, ry: Math.PI / 2 });
        s.props.push({ t: 'furn', item: i % 2 ? 'shelves' : 'crocks', x: X1 - 5.2, y: P, z: Z0 + c + 0.5, ry: Math.PI / 2 });
      });
      s.impostor.push(
        { x: (X0 + X1 + 1) / 2, y: P + 10.5, z: (Z0 + Z1 + 1) / 2, w: 37, h: 21, d: 45, color: '#9a4a36' },
        { x: TX0 + 4, y: P + TH / 2, z: TZ0 + 4, w: 10, h: TH, d: 10, color: '#9a4a36' },
      );
    }

    // ---- The Corvo counting house, at the square's north-east corner: the bank. Rough granite to the top of its banking
    // hall, two floors of counting rooms over it, and the clock tower on its corner that tells the whole city the
    // hour. The ground falls away behind it, and the plinth it stands on holds the strongrooms
    {
      const X0 = AX + 56, X1 = AX + 86, Z0 = AZ - 236, Z1 = AZ - 204, DX = AX + 77;
      const TX0 = X0, TX1 = X0 + 11, TZ0 = Z1 - 11, TZ1 = Z1, TH = 50;
      const inTower = (x: number, z: number) => x >= TX0 && x <= TX1 && z >= TZ0 && z <= TZ1;
      const stone = (u: number, st: number, corner: boolean): number => {
        if (st < 10) return corner || (u + Math.floor(st / 2) * 3) % 6 === 0 ? B.Stone : B.Granite; // big granite blocks, the joints dark
        if (st === 10 || st === 16 || st === 22) return B.CarvedStone;
        return corner && st % 2 ? B.Granite : B.Sandstone;
      };
      for (let z = Z0; z <= Z1; z++) for (let x = X0; x <= X1; x++) {
        const outer = x === X0 || x === X1 || z === Z0 || z === Z1, corner = (x === X0 || x === X1) && (z === Z0 || z === Z1);
        const border = x === X0 + 1 || x === X1 - 1 || z === Z0 + 1 || z === Z1 - 1;
        O.set(x, P - 1, z, border ? B.Granite : (x - X0) % 6 === 3 && (z - Z0) % 6 === 3 ? B.Brass : B.Terrazzo);
        if (inTower(x, z)) continue;
        if (outer) {
          const u = x === X0 || x === X1 ? z - Z0 : x - X0, m = u % 6;
          for (let st = 0; st <= 22; st++) {
            if (z === Z1 && Math.abs(x - DX) <= 1 && st < 6) continue; // the door
            if (z === Z1 && Math.abs(x - DX) <= 2 && st === 6) { O.set(x, P + st, z, B.CarvedStone); continue; }
            let id = stone(u, st, corner);
            if (!corner) {
              if (m === 3 && st >= 2 && st <= 7) id = B.Bars; // the hall's tall windows, barred
              else if (m === 3 && st === 8) id = B.CarvedStone;
              else if (m === 3 && ((st >= 12 && st <= 14) || (st >= 18 && st <= 20))) id = B.Glass;
            }
            O.set(x, P + st, z, id);
          }
        } else {
          // The banking hall's coffered ceiling, the floor of counting rooms over it
          O.set(x, P + 10, z, (x - X0) % 4 === 0 || (z - Z0) % 4 === 0 ? B.Planks : B.DarkPlanks);
          O.set(x, P + 16, z, B.Planks);
        }
        const d = Math.min(x - X0, X1 - x, z - Z0, Z1 - z);
        if (d >= 1) O.set(x, P + 23 + Math.min(3, (d - 1) >> 1), z, B.TerraOrange);
      }
      // The counter across the hall: a stone front, a brass grille over it with a wicket every four, the clerks behind
      const CZ = AZ - 218;
      for (let x = TX1 + 1; x < X1 - 1; x++) { O.set(x, P, CZ, B.CarvedStone); O.set(x, P + 1, CZ, (x - TX1) % 4 === 2 ? B.Air : B.Bars); }
      // The wall between the hall and the ledger room behind the tower, a door through it
      for (let z = Z0 + 1; z < TZ0; z++) for (let st = 0; st < 10; st++) if (!(Math.abs(z - (AZ - 226)) <= 1 && st < 4)) O.set(TX1, P + st, z, B.Sandstone);
      // The strongroom door in the hall's back wall, in its granite frame
      for (let x = DX - 2; x <= DX + 2; x++) for (let st = 0; st <= 4; st++) O.set(x, P + st, Z0, Math.abs(x - DX) === 2 || st === 4 ? B.CarvedStone : B.Granite);
      // The tower: the same granite to the hall's height, dressed stone over it, the clock on two faces, a crown of
      // battlements on corbels, and an open lantern on top
      const CY = P + 33;
      const clock = (u: number, st: number): number | null => {
        const du = u - 5.5, dv = P + st - CY, r = Math.hypot(du, dv);
        if (r > 5.3) return null;
        if (r > 4.6) return B.DarkPrismarine;
        const a = Math.atan2(dv, du);
        if (r > 3.7 && Math.abs(((a / (Math.PI / 2)) % 1 + 1) % 1 - 0.5) > 0.4) return B.DarkPrismarine; // twelve, three, six and nine
        if (r < 0.8) return B.Brass;
        return B.Whitestone;
      };
      for (let dz = -1; dz <= 12; dz++) for (let dx = -1; dx <= 12; dx++) {
        const x = TX0 + dx, z = TZ0 + dz, ring = dx === -1 || dx === 12 || dz === -1 || dz === 12;
        const rimT = !ring && (dx === 0 || dx === 11 || dz === 0 || dz === 11), corner = (dx === 0 || dx === 11) && (dz === 0 || dz === 11);
        const along = dx === -1 || dx === 0 || dx === 11 || dx === 12 ? dz : dx;
        if (ring) {
          if (along % 2 === 0) O.set(x, P + TH - 7, z, B.CarvedStone);
          O.set(x, P + TH - 6, z, B.Sandstone);
          for (let y = P + TH - 5; y <= P + TH - 2; y++) O.set(x, y, z, (y - P) % 2 ? B.Sandstone : B.Granite);
          if (along % 3 !== 2) O.set(x, P + TH - 1, z, B.Sandstone);
          continue;
        }
        if (!rimT) {
          for (let y = P; y < P + TH - 6; y++) O.set(x, y, z, y > P + 10 && (y - P) % 12 === 0 ? B.Planks : B.Air);
          O.set(x, P + TH - 6, z, B.Planks);
          continue;
        }
        const face = dz === 11 ? 's' : dx === 0 ? 'w' : '';
        for (let st = 0; st < TH - 6; st++) {
          if (dx === 11 && (dz === 5 || dz === 6) && st < 4) { O.set(x, P + st, z, B.Air); continue; } // the door from the hall
          let id = st < 10 ? stone(along, st, corner) : st % 12 === 10 ? B.CarvedStone : corner && st % 2 ? B.Granite : B.Sandstone;
          if (!corner && face) { const c = clock(face === 's' ? dx : dz, st); if (c !== null) id = c; }
          if (!corner && st > 12 && st < 26 && st % 8 === 4 && (along === 5 || along === 6)) id = B.Glass;
          O.set(x, P + st, z, id);
        }
      }
      // The lantern on top: four piers, open between, a pyramid of tile, a gilded finial
      for (let dz = 3; dz <= 8; dz++) for (let dx = 3; dx <= 8; dx++) {
        const x = TX0 + dx, z = TZ0 + dz, pier = (dx === 3 || dx === 8) && (dz === 3 || dz === 8);
        if (pier) for (let y = P + TH - 5; y <= P + TH + 1; y++) O.set(x, y, z, B.Whitestone);
        if (dx === 3 || dx === 8 || dz === 3 || dz === 8) O.set(x, P + TH + 2, z, B.CarvedStone);
      }
      for (let k = 0; k < 3; k++) for (let dz = 3 + k; dz <= 8 - k; dz++) for (let dx = 3 + k; dx <= 8 - k; dx++) if (k === 2 || dx === 3 + k || dx === 8 - k || dz === 3 + k || dz === 8 - k) O.set(TX0 + dx, P + TH + 3 + k, TZ0 + dz, B.TerraOrange);
      O.set(TX0 + 5, P + TH + 6, TZ0 + 5, B.Brass);
      s.props.push(
        // The hands, on both faces: they keep the realm's hour, the minute hand round once in every hour of it
        { t: 'clockHands', x: TX0 + 6, y: CY + 0.5, z: TZ1 + 1.04, ry: 0, r: 4.4 }, { t: 'clockHands', x: TX0 - 0.04, y: CY + 0.5, z: TZ0 + 6, ry: -Math.PI / 2, r: 4.4 },
        { t: 'glow', x: TX0 + 6, y: CY + 0.5, z: TZ1 + 1.2, r: 3.2, color: '#fff2c8' }, { t: 'glow', x: TX0 - 0.2, y: CY + 0.5, z: TZ0 + 6, r: 3.2, color: '#fff2c8' },
        { t: 'banner', x: DX - 4.5, y: P + 15.6, z: Z1 + 1.35, ry: 0, kind: 'corvo' }, { t: 'banner', x: DX + 5.5, y: P + 15.6, z: Z1 + 1.35, ry: 0, kind: 'corvo' },
        { t: 'wallLantern', x: DX - 2.5, y: P + 5, z: Z1 + 1.1, ry: 0 }, { t: 'wallLantern', x: DX + 3.5, y: P + 5, z: Z1 + 1.1, ry: 0 },
        { t: 'sign', x: DX + 4.5, y: P, z: Z1 + 2.5, ry: 0, text: 'The Corvo Bank\nDeposits, bills of exchange and letters of credit\nThe strongrooms are under the Hill, by appointment' },
        { t: 'furn', item: 'vault', x: DX + 0.5, y: P, z: Z0 + 1.25, ry: 0 },
        { t: 'furn', item: 'strongbox', x: DX - 3.5, y: P, z: Z0 + 2.5, ry: 0 }, { t: 'furn', item: 'strongbox', x: DX + 4.5, y: P, z: Z0 + 2.5, ry: 0 },
      );
      for (const x of [TX1 + 3, TX1 + 7, TX1 + 11, TX1 + 15]) s.props.push({ t: 'desk', x: x + 0.5, y: P, z: CZ - 2.5, ry: 0 }, { t: 'furn', item: 'chair', x: x + 0.5, y: P, z: CZ - 4.2, ry: 0 });
      for (let z = Z0 + 3; z < TZ0 - 2; z += 4) s.props.push({ t: 'furn', item: 'shelves', x: X0 + 1.6, y: P, z: z + 0.5, ry: Math.PI / 2 }, { t: 'desk', x: X0 + 6.5, y: P, z: z + 0.5, ry: Math.PI / 2 });
      for (const [gx, gz] of [[DX - 5, AZ - 211], [DX + 5, AZ - 211], [DX, AZ - 226]]) s.props.push({ t: 'glow', x: gx + 0.5, y: P + 8, z: gz + 0.5, r: 3, color: '#ffd8a0' });
      // Air holes for the strongrooms, barred, in the plinth's back face
      for (const x of [AX + 62, AX + 70, AX + 78]) O.set(x, P - 5, AZ - 240, B.Bars);
      s.impostor.push(
        { x: (X0 + X1 + 1) / 2, y: P + 11.5, z: (Z0 + Z1 + 1) / 2, w: 31, h: 23, d: 33, color: '#b8a080' },
        { x: TX0 + 6, y: P + TH / 2, z: TZ0 + 6, w: 12, h: TH, d: 12, color: '#c9a878' },
        { x: TX0 + 6, y: P + TH + 3, z: TZ0 + 6, w: 6, h: 6, d: 6, color: '#c8623a', cone: true },
      );
    }

    // ---- The loggia on the south side: three great arches open to the square, a floor of the cathedral's marbles,
    // a balustrade round its roof. The city reads its new laws out from here
    {
      const X0 = AX + 22, X1 = AX + 54, Z0 = AZ - 142, Z1 = AZ - 132, F = P + 1;
      for (let z = Z0; z <= Z1; z++) for (let x = X0; x <= X1; x++) {
        const ox = x - X0, oz = z - Z0, pier = ox % 10 <= 2, mid = Math.floor(ox / 10) * 10 + 6;
        O.set(x, P, z, (x + z) % 2 ? B.Whitestone : B.DarkPrismarine);
        clearUp(x, z, F, F + 16);
        const front = z === Z0, back = z === Z1, side = x === X0 || x === X1;
        for (let y = F; y <= F + 12; y++) {
          let solid = false;
          if (front) solid = pier || y - F >= 7 + Math.sqrt(Math.max(0, 3.6 * 3.6 - (ox - mid) * (ox - mid)));
          else if (side) solid = oz <= 2 || oz >= 8 || y - F >= 6 + Math.sqrt(Math.max(0, 2.6 * 2.6 - (oz - 5) * (oz - 5)));
          else if (back) solid = true;
          else solid = y === F + 12;
          if (!solid) continue;
          const st = y - F;
          const ring = front ? !pier && y - F < 8.2 + Math.sqrt(Math.max(0, 3.6 * 3.6 - (ox - mid) * (ox - mid))) : side && !(oz <= 2 || oz >= 8) && y - F < 7.2 + Math.sqrt(Math.max(0, 2.6 * 2.6 - (oz - 5) * (oz - 5)));
          const pierCell = (front && pier) || (side && (oz <= 2 || oz >= 8));
          O.set(x, y, z, st === 12 ? B.Whitestone : st === 11 ? B.CarvedStone : back ? (ox % 10 === 6 && st >= 2 && st <= 6 ? B.CarvedStone : st === 0 ? B.Granite : B.OchrePlaster)
            : ring ? B.DarkPrismarine : pierCell && st === 0 ? B.Granite : pierCell && st === 6 ? B.CarvedStone : pierCell ? B.Whitestone : B.Sandstone);
        }
        if (front || back || side) O.set(x, F + 13, z, (x + z) % 2 ? B.Whitestone : B.Air);
      }
      s.props.push(
        { t: 'statue', x: AX + 38.5, y: F, z: Z1 - 2.5, ry: 0 },
        { t: 'furn', item: 'bench', x: AX + 27.5, y: F, z: Z1 - 1.5, ry: 0 }, { t: 'furn', item: 'bench', x: AX + 49.5, y: F, z: Z1 - 1.5, ry: 0 },
        { t: 'sign', x: AX + 33.5, y: P, z: Z0 - 1.5, ry: 0, text: 'The Loggia\nThe city reads its new laws out from here\nWhen it rains, the market moves in' },
      );
      s.impostor.push({ x: (X0 + X1 + 1) / 2, y: F + 6.5, z: (Z0 + Z1 + 1) / 2, w: 33, h: 13, d: 11, color: '#d4b888' });
    }

    // ---- The Murra glass shop beside the street up: a front of glass on a stone base, a plastered floor over it,
    // shelves of glass inside catching the light
    {
      const X0 = AX - 20, X1 = AX - 4, Z0 = AZ - 141, Z1 = AZ - 131, DXs = AX - 12;
      for (let z = Z0; z <= Z1; z++) for (let x = X0; x <= X1; x++) {
        const outer = x === X0 || x === X1 || z === Z0 || z === Z1, u = x - X0;
        O.set(x, P - 1, z, (x + z) % 2 ? B.Terrazzo : B.Whitestone);
        if (!outer) { O.set(x, P + 6, z, B.Planks); continue; }
        for (let st = 0; st <= 11; st++) {
          let id: number = st < 6 ? B.Sandstone : st === 6 ? B.CarvedStone : B.OchrePlaster;
          if (z === Z0) {
            if (x === DXs && st < 4) continue; // the door
            if (st >= 1 && st <= 4 && ((u >= 2 && u <= 6) || (u >= 10 && u <= 14)) && u !== 4 && u !== 12) id = B.Glass; // the shop windows
          }
          if (st >= 8 && st <= 9 && (z === Z0 || z === Z1 ? u % 4 === 2 : (z - Z0) % 4 === 1)) id = B.Glass;
          O.set(x, P + st, z, id);
        }
      }
      s.props.push(
        { t: 'roof', x: (X0 + X1 + 1) / 2, y: P + 12, z: (Z0 + Z1 + 1) / 2, len: 18, span: 13, rise: 3, ry: 0, mat: 'red' },
        { t: 'awning', x: X0 + 4.5, y: P + 5.2, z: Z0, ry: Math.PI, color: '#2f6f66', len: 5 }, { t: 'awning', x: X0 + 12.5, y: P + 5.2, z: Z0, ry: Math.PI, color: '#2f6f66', len: 5 },
        { t: 'sign', x: DXs + 2.5, y: P, z: Z0 - 1.5, ry: 0, text: 'Murra\nGlass from the furnaces on Murra Key\nLook all you like. Break it and it’s yours.' },
        { t: 'furn', item: 'counter', x: DXs + 0.5, y: P, z: Z1 - 3.5, ry: 0 }, { t: 'furn', item: 'cup', x: DXs + 0.2, y: P + 1.05, z: Z1 - 3.5, ry: 0 },
        { t: 'furn', item: 'shelves', x: X0 + 1.6, y: P, z: Z0 + 4.5, ry: Math.PI / 2 }, { t: 'furn', item: 'shelves', x: X0 + 1.6, y: P, z: Z0 + 7.5, ry: Math.PI / 2 },
        { t: 'furn', item: 'shelves', x: X1 - 0.6, y: P, z: Z0 + 4.5, ry: -Math.PI / 2 }, { t: 'furn', item: 'shelves', x: X1 - 0.6, y: P, z: Z0 + 7.5, ry: -Math.PI / 2 },
        { t: 'glow', x: X0 + 2.5, y: P + 2, z: Z0 + 6, r: 1.6, color: '#70c8d8' }, { t: 'glow', x: X1 - 1.5, y: P + 2, z: Z0 + 6, r: 1.6, color: '#e0a040' },
        { t: 'glow', x: X0 + 4.5, y: P + 2.5, z: Z0 + 1.5, r: 1.4, color: '#b060c0' }, { t: 'glow', x: X0 + 12.5, y: P + 2.5, z: Z0 + 1.5, r: 1.4, color: '#60b070' },
      );
      s.impostor.push({ x: (X0 + X1 + 1) / 2, y: P + 7, z: (Z0 + Z1 + 1) / 2, w: 17, h: 14, d: 11, color: '#d8a860' });
    }

    // ---- The Lisse fountain in the middle of the square: an eight-sided basin to sit on the edge of, a bowl held up
    // on a column, the water falling from it in four
    {
      const FX = AX + 50, FZ = AZ - 172;
      for (let dz = -7; dz <= 7; dz++) for (let dx = -7; dx <= 7; dx++) {
        const d = oct(dx, dz), x = FX + dx, z = FZ + dz;
        if (d > 6.5) continue;
        if (d > 5.5) { O.set(x, P, z, B.Whitestone); O.set(x, P - 1, z, B.Granite); continue; }
        O.set(x, P - 1, z, B.Whitestone);
        if (d > 1.5) O.set(x, P, z, B.Water);
        else for (let y = P; y <= P + 2; y++) O.set(x, y, z, y === P + 2 ? B.CarvedStone : B.Whitestone);
        if (d < 0.5) for (let y = P + 3; y <= P + 5; y++) O.set(x, y, z, B.Whitestone);
        if (d >= 0.5 && d <= 2.5) O.set(x, P + 5, z, B.Whitestone);
        if (d > 2 && d <= 2.5) O.set(x, P + 6, z, B.CarvedStone);
        if (d >= 0.5 && d <= 2) O.set(x, P + 6, z, B.Water);
        if (d < 0.5) { O.set(x, P + 6, z, B.CarvedStone); O.set(x, P + 7, z, B.CarvedStone); O.set(x, P + 8, z, B.Brass); }
      }
      for (const [ox, oz, ry] of [[3.1, 0, Math.PI / 2], [-2.1, 0, Math.PI / 2], [0, 3.1, 0], [0, -2.1, 0]] as const) s.props.push({ t: 'falls', x: FX + 0.5 + ox, y: P + 6.9, z: FZ + 0.5 + oz, h: 6, len: 1, ry });
      s.props.push({ t: 'sign', x: FX + 0.5, y: P, z: FZ + 8.5, ry: 0, text: 'The Lisse Fountain\nPiped down from the springs over the Top\nThe water is good. The coins in it belong to the city.' });
    }
    // Lamps round the square
    for (const [lx, lz] of [[PX0 + 2, PZ0 + 2], [PX0 + 30, PZ0 + 2], [PX0 + 62, PZ0 + 2], [PX1 - 2, PZ0 + 2], [PX0 + 2, PZ1 - 2], [PX0 + 30, PZ1 - 2], [PX0 + 62, PZ1 - 2], [PX1 - 2, PZ1 - 2]]) {
      if (isStreet(lx, lz)) continue;
      s.props.push({ t: 'lantern', x: lx + 0.5, y: P, z: lz + 0.5, ry: 0 });
    }
  }

  /**
   * The University of Ambry (docs/AMBRY.md), on the west slope south of Sallow Street: the college round its
   * cloister, two storeys of arcade; the gate tower on the street; the library tower at the north-east corner; the
   * anatomy theatre behind it, round, lit from a hole in its roof; the students' lodgings across the street, and the
   * Ox on the corner, where the arguments go on after the lectures stop.
   */
  function buildAmbryUniversity(s: Site, isStreet: (x: number, z: number) => boolean) {
    const level = (x0: number, z0: number, x1: number, z1: number, h: number, floor: (x: number, z: number) => number) => ambryLevel(s, isStreet, x0, z0, x1, z1, h, floor);
    const flags = (x: number, z: number) => hash2(x, z, 1330) < 0.05 ? B.MossyCobble : (x + z) % 6 === 0 ? B.Granite : B.Flagstone;

    // ---- The college: four ranges round the cloister. Grey stone below, warm plaster above, a red tile roof
    const X0 = AX - 188, X1 = AX - 124, Z0 = AZ + 18, Z1 = AZ + 74;
    const cx0 = X0 + 12, cx1 = X1 - 12, cz0 = Z0 + 12, cz1 = Z1 - 12;
    const U = heightAt(AX - 156, AZ + 46), GX = AX - 156;
    level(X0 - 3, Z0 - 3, X1 + 3, Z1 + 3, U, flags);
    for (let z = Z0; z <= Z1; z++) for (let x = X0; x <= X1; x++) {
      const court = x > cx0 && x < cx1 && z > cz0 && z < cz1;
      const rim = !court && x >= cx0 && x <= cx1 && z >= cz0 && z <= cz1;
      const outer = x === X0 || x === X1 || z === Z0 || z === Z1;
      const dOut = Math.min(x - X0, X1 - x, z - Z0, Z1 - z), dIn = Math.max(cx0 - x, x - cx1, cz0 - z, z - cz1);
      if (court) {
        // The garth: grass quartered by two paths, the old plane tree where they cross
        O.set(x, U - 1, z, Math.abs(x - GX) <= 1 || Math.abs(z - (cz0 + cz1) / 2) <= 1 ? B.Path : hash2(x, z, 1331) < 0.15 ? B.FlowerGrass : B.Grass);
        continue;
      }
      O.set(x, U - 1, z, dIn <= 3 && dIn >= 1 ? ((x + z) % 2 ? B.Flagstone : B.Granite) : B.Planks);
      if (outer) {
        const u = x === X0 || x === X1 ? z - Z0 : x - X0, corner = (x === X0 || x === X1) && (z === Z0 || z === Z1), m = u % 6;
        for (let st = 0; st <= 13; st++) {
          // The gate from Sallow Street, and the door at the back to the theatre
          if (z === Z0 && Math.abs(x - GX) <= 1 && st < 5) continue;
          if (z === Z1 && Math.abs(x - GX) <= 1 && st < 4) continue;
          let id: number = st < 6 ? (corner || st === 0 ? B.Granite : B.StoneBrick) : st === 6 ? B.CarvedStone : corner ? B.Sandstone : B.PeachPlaster;
          if (!corner && m === 3 && st >= 2 && st <= 4) id = B.Glass;
          if (!corner && m === 3 && st >= 8 && st <= 11) id = B.Glass;
          if (!corner && (m === 2 || m === 4) && st >= 8 && st <= 11) id = B.Sandstone; // the window's dressed frame
          if (!corner && m >= 2 && m <= 4 && (st === 7 || st === 12)) id = B.Sandstone;
          if (st === 13) id = B.Timber; // the eaves board
          O.set(x, U + st, z, id);
        }
      } else if (rim) {
        // The cloister: arches round the garth below, an open gallery on slim columns above
        const uc = x === cx0 || x === cx1 ? z - cz0 : x - cx0, col = uc % 4 === 0;
        for (let st = 0; st <= 13; st++) {
          if (st < 4 && !col) continue;
          if (st === 4 && uc % 4 === 2) continue;
          if (st >= 8 && st <= 11 && !col) continue;
          O.set(x, U + st, z, st === 7 ? (col || uc % 2 === 0 ? B.Sandstone : B.Air) : st === 6 || st === 12 ? B.CarvedStone : st === 13 ? B.Timber : col ? B.Sandstone : B.PeachPlaster);
        }
      } else {
        O.set(x, U + 6, z, B.Planks);
        if (dIn === 1 || dIn === 2 || dIn === 3) { /* the walks behind the arcade stay open up to the gallery floor */ }
      }
      const d = Math.min(dOut, dIn);
      if (d >= 1) O.set(x, U + 13 + Math.min(4, Math.ceil(d / 2)), z, B.TerraOrange);
    }
    // Walls between the cloister walk and the rooms behind it, with a door into each
    for (let z = Z0 + 1; z < Z1; z++) for (let x = X0 + 1; x < X1; x++) {
      const dIn = Math.max(cx0 - x, x - cx1, cz0 - z, z - cz1);
      if (dIn !== 4) continue;
      const along = Math.abs(x - GX) + Math.abs(z - (cz0 + cz1) / 2);
      for (let st = 0; st < 6; st++) if (!(st < 3 && Math.round(along) % 9 === 0)) O.set(x, U + st, z, B.PeachPlaster);
    }
    // The gate passage through the north range
    for (let z = Z0; z < cz0 - 3; z++) for (let x = GX - 1; x <= GX + 1; x++) for (let st = 0; st < 5; st++) O.set(x, U + st, z, B.Air);
    for (let z = Z0; z < cz0 - 3; z++) for (const x of [GX - 2, GX + 2]) for (let st = 0; st < 6; st++) O.set(x, U + st, z, B.StoneBrick);
    // The plane tree in the garth: a thick old trunk and a wide crown that shades half the cloister
    {
      const tx = GX, tz = Math.round((cz0 + cz1) / 2);
      for (let y = U; y < U + 9; y++) for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) O.set(tx + dx, y, tz + dz, B.OakLog);
      for (let dz = -7; dz <= 8; dz++) for (let dx = -7; dx <= 8; dx++) for (let dy = 0; dy <= 5; dy++) {
        const r = Math.hypot(dx - 0.5, (dy - 2) * 1.6, dz - 0.5);
        if (r < 6.8 - hash2(dx + tx, dy, dz + tz) * 1.4) O.set(tx + dx, U + 8 + dy, tz + dz, B.OakLeaves);
      }
    }
    // The gate tower over the passage: taller than the ranges, its own small roof, the arms of the University
    {
      const tx0 = GX - 4, tx1 = GX + 4, tz0 = Z0 - 1, tz1 = Z0 + 6, TT = U + 24;
      for (let z = tz0; z <= tz1; z++) for (let x = tx0; x <= tx1; x++) {
        const rimT = x === tx0 || x === tx1 || z === tz0 || z === tz1, corner = (x === tx0 || x === tx1) && (z === tz0 || z === tz1);
        if (z === tz0) O.set(x, U - 1, z, B.Granite);
        if (!rimT) { O.set(x, U + 13, z, B.Planks); O.set(x, U + 19, z, B.Planks); continue; }
        for (let y = U; y < TT; y++) {
          const st = y - U;
          if (Math.abs(x - GX) <= 1 && st < 5 && (z === tz0 || z === tz1)) continue;
          if (Math.abs(x - GX) <= 1 && st < 6 && (x === tx0 || x === tx1)) continue;
          let id: number = corner ? B.Sandstone : st < 6 ? B.StoneBrick : B.Sandstone;
          if (st === 5 && Math.abs(x - GX) <= 2 && (z === tz0 || z === tz1)) id = B.CarvedStone;
          if (!corner && x === GX && st >= 15 && st <= 18 && (z === tz0 || z === tz1)) id = B.Glass;
          if (st === 13 || st === 23) id = B.CarvedStone;
          O.set(x, y, z, id);
        }
      }
      for (let k = 0; k < 5; k++) for (let z = tz0 - 1 + k; z <= tz1 + 1 - k; z++) for (let x = tx0 - 1 + k; x <= tx1 + 1 - k; x++) if (k === 4 || x === tx0 - 1 + k || x === tx1 + 1 - k || z === tz0 - 1 + k || z === tz1 + 1 - k) O.set(x, TT + k, z, B.TerraOrange);
      s.props.push(
        { t: 'banner', x: GX - 2.5, y: U + 12.4, z: tz0 - 0.35, ry: Math.PI, kind: 'guild:University of Ambry' }, { t: 'banner', x: GX + 3.5, y: U + 12.4, z: tz0 - 0.35, ry: Math.PI, kind: 'guild:University of Ambry' },
        { t: 'sign', x: GX + 4.5, y: U, z: tz0 - 1.5, ry: 0, text: 'The University of Ambry\nFounded by the bishops, argued over ever since\nVisitors keep to the cloister' },
        { t: 'wallLantern', x: GX - 1.5, y: U + 4, z: tz0 - 0.1, ry: 0 }, { t: 'wallLantern', x: GX + 2.5, y: U + 4, z: tz0 - 0.1, ry: 0 },
      );
      s.impostor.push({ x: GX + 0.5, y: U + 13, z: (tz0 + tz1 + 1) / 2, w: 9, h: 26, d: 8, color: '#c9a878' });
    }
    // The steps up from Sallow Street to the gate
    {
      let gz = Z0 - 4;
      while (gz > Z0 - 14 && !isStreet(GX, gz)) gz--;
      const from = heightAt(GX, gz), n = Z0 - 4 - gz;
      for (let i = 1; i <= n; i++) for (let x = GX - 2; x <= GX + 2; x++) {
        const z = gz + i, y = Math.round(from + ((U - from) * i) / Math.max(1, n));
        for (let yy = Math.min(heightAt(x, z), y) - 1; yy < y - 1; yy++) O.set(x, yy, z, B.StoneBrick);
        O.set(x, y - 1, z, Math.abs(x - GX) === 2 ? B.Granite : B.Flagstone);
        clearUp(x, z, y, y + 8);
      }
    }
    // The library tower at the north-east corner: tall, a long window to every floor, books from floor to ceiling,
    // and an open loggia on top where the readers go to rest their eyes
    {
      const lx0 = X1 - 8, lx1 = X1, lz0 = Z0, lz1 = Z0 + 8, LT = U + 34;
      for (let z = lz0; z <= lz1; z++) for (let x = lx0; x <= lx1; x++) {
        const rimT = x === lx0 || x === lx1 || z === lz0 || z === lz1, corner = (x === lx0 || x === lx1) && (z === lz0 || z === lz1);
        const inner = !rimT && (x === lx0 + 1 || x === lx1 - 1 || z === lz0 + 1 || z === lz1 - 1);
        O.set(x, U - 1, z, B.Planks);
        for (let y = U; y < LT; y++) {
          const st = y - U;
          if (!rimT) {
            O.set(x, y, z, st % 7 === 6 ? B.Planks : inner && st % 7 < 5 && !(x === lx0 + 1 && Math.abs(z - (lz0 + 4)) <= 1 && st < 3) ? B.Bookshelf : B.Air);
            continue;
          }
          let id: number = corner ? B.Sandstone : st === 0 ? B.Granite : st % 7 === 6 ? B.CarvedStone : B.Sandstone;
          if (!corner && (x === lx0 + 4 || z === lz0 + 4) && st % 7 >= 1 && st % 7 <= 4 && st > 6) id = B.Glass;
          if (x === lx0 && Math.abs(z - (lz0 + 4)) <= 1 && st < 3 && z !== lz0 && z !== lz1) continue; // the door from the north range's upper rooms side
          O.set(x, y, z, id);
        }
        // The loggia on top: a column at each corner and mid-side, a rail between, a low roof
        if (rimT && (corner || x === lx0 + 4 || z === lz0 + 4)) for (let y = LT; y < LT + 6; y++) O.set(x, y, z, B.Whitestone);
        else if (rimT) O.set(x, LT, z, (x + z) % 2 ? B.Sandstone : B.Air);
        O.set(x, LT - 1, z, rimT ? B.CarvedStone : B.Planks);
      }
      for (let k = 0; k < 5; k++) for (let z = lz0 - 1 + k; z <= lz1 + 1 - k; z++) for (let x = lx0 - 1 + k; x <= lx1 + 1 - k; x++) if (k === 4 || x === lx0 - 1 + k || x === lx1 + 1 - k || z === lz0 - 1 + k || z === lz1 + 1 - k) O.set(x, LT + 6 + k, z, B.TerraOrange);
      // A way into the tower from the range: the range's wall opened beside it
      for (let z = lz0 + 3; z <= lz0 + 5; z++) for (let st = 0; st < 3; st++) O.set(lx0 - 1, U + st, z, B.Air);
      s.props.push(
        { t: 'sign', x: lx0 - 2.5, y: U, z: lz0 + 7.5, ry: Math.PI / 2, text: 'The Library Tower\nForty thousand books and one ladder\nThe ladder is booked until spring' },
        { t: 'desk', x: lx0 + 4.5, y: U, z: lz0 + 4.5, ry: 0 }, { t: 'furn', item: 'candles', x: lx0 + 4.5, y: U + 1.02, z: lz0 + 4.5, ry: 0 },
        { t: 'glow', x: lx0 + 4.5, y: U + 2.5, z: lz0 + 4.5, r: 2.2, color: '#ffc880' },
      );
      s.impostor.push({ x: (lx0 + lx1 + 1) / 2, y: U + 20, z: (lz0 + lz1 + 1) / 2, w: 9, h: 40, d: 9, color: '#d8b888' });
    }
    // In the ranges: the lecture hall in the west range, its benches facing the master's lectern; the hall where the
    // college eats in the south range
    for (let r = 0; r < 5; r++) for (const z of [Z0 + 18, Z0 + 23, Z0 + 28]) s.props.push({ t: 'furn', item: 'bench', x: X0 + 2.5 + r * 1.6, y: U, z: z + 0.5, ry: Math.PI / 2 });
    s.props.push({ t: 'desk', x: X0 + 10.5, y: U, z: Z0 + 23.5, ry: -Math.PI / 2 }, { t: 'furn', item: 'letters', x: X0 + 10.5, y: U + 1.02, z: Z0 + 23.5, ry: 0, tint: 3 });
    for (let k = 0; k < 4; k++) s.props.push({ t: 'furn', item: 'table', x: X0 + 18.5 + k * 7, y: U, z: Z1 - 5.5, ry: 0 }, { t: 'furn', item: 'bench', x: X0 + 18.5 + k * 7, y: U, z: Z1 - 4, ry: 0 }, { t: 'furn', item: 'bench', x: X0 + 18.5 + k * 7, y: U, z: Z1 - 7, ry: 0 });
    s.props.push({ t: 'furn', item: 'hearth', x: X1 - 2.5, y: U, z: Z1 - 5.5, ry: -Math.PI / 2 });
    for (const [bx, bz] of [[GX - 8, cz0 + 4], [GX + 9, cz0 + 4], [GX - 8, cz1 - 4], [GX + 9, cz1 - 4]]) s.props.push({ t: 'furn', item: 'bench', x: bx + 0.5, y: U, z: bz + 0.5, ry: 0 });
    s.impostor.push(
      { x: (X0 + X1 + 1) / 2, y: U + 7, z: (Z0 + Z1 + 1) / 2, w: X1 - X0 + 1, h: 14, d: Z1 - Z0 + 1, color: '#d8a880' },
      { x: (X0 + X1 + 1) / 2, y: U + 16, z: (Z0 + Z1 + 1) / 2, w: X1 - X0 + 1, h: 4, d: Z1 - Z0 + 1, color: '#c8623a', cone: true },
    );

    // ---- The anatomy theatre behind the college: round, its benches stepping up steeply round the table, no windows
    // low down, and a hole in the roof right over the table, so the light falls where the lesson is
    {
      const TX = GX, TZ = AZ + 98, A = heightAt(TX, TZ), RO = 11.5;
      level(TX - 15, TZ - 15, TX + 15, TZ + 14, A, flags);
      // The way down from the college's back door
      for (let z = Z1 + 4; z < TZ - 15; z++) for (let x = GX - 2; x <= GX + 2; x++) {
        const t = (z - (Z1 + 3)) / Math.max(1, TZ - 15 - (Z1 + 3)), y = Math.round(U + (A - U) * t);
        for (let yy = Math.min(heightAt(x, z), y) - 1; yy < y - 1; yy++) O.set(x, yy, z, B.StoneBrick);
        O.set(x, y - 1, z, Math.abs(x - GX) === 2 ? B.Granite : B.Flagstone);
        clearUp(x, z, y, y + 8);
      }
      for (let dz = -13; dz <= 13; dz++) for (let dx = -13; dx <= 13; dx++) {
        const r = Math.hypot(dx, dz), x = TX + dx, z = TZ + dz;
        if (r > RO + 1) continue;
        const door = dz < 0 && Math.abs(dx) <= 1;
        if (r > RO - 1) {
          for (let st = 0; st < 14; st++) {
            if (door && st < 4) continue;
            const ang = Math.atan2(dz, dx), win = st >= 10 && st <= 11 && Math.round(ang * 4) % 2 === 0;
            O.set(x, A + st, z, win ? B.Glass : st % 5 === 4 ? B.RedBrick : st === 13 ? B.CarvedStone : B.Sandstone);
          }
        } else if (r > 3.2) {
          // The benches: four tiers, a step up for every ring
          const k = Math.min(4, Math.floor((r - 3.2) / 1.6) + 1);
          if (!door) for (let st = 0; st < k; st++) O.set(x, A + st, z, st === k - 1 ? B.DarkPlanks : B.StoneBrick);
          O.set(x, A - 1, z, B.StoneBrick);
        } else O.set(x, A - 1, z, (dx + dz) % 2 ? B.Whitestone : B.DarkPrismarine);
        // The roof: a low cone of tile, open at the middle
        if (r >= 2.2) O.set(x, A + 14 + Math.floor((RO + 1 - r) * 0.45), z, B.TerraOrange);
      }
      // The table and the light on it
      O.set(TX, A, TZ, B.CarvedStone); O.set(TX + 1, A, TZ, B.CarvedStone);
      s.props.push(
        { t: 'shaft', x: TX + 1, y: A + 19, z: TZ + 0.5, h: 19, r: 2, color: '#fff4dc' },
        // Candles on the rail of the top bench, for the winter afternoons
        { t: 'glow', x: TX + 0.5 + Math.cos(0 * Math.PI / 3 + 0.5) * 9, y: A + 5, z: TZ + 0.5 + Math.sin(0 * Math.PI / 3 + 0.5) * 9, r: 2.4, color: '#ffc070' },
        { t: 'glow', x: TX + 0.5 + Math.cos(1 * Math.PI / 3 + 0.5) * 9, y: A + 5, z: TZ + 0.5 + Math.sin(1 * Math.PI / 3 + 0.5) * 9, r: 2.4, color: '#ffc070' },
        { t: 'glow', x: TX + 0.5 + Math.cos(2 * Math.PI / 3 + 0.5) * 9, y: A + 5, z: TZ + 0.5 + Math.sin(2 * Math.PI / 3 + 0.5) * 9, r: 2.4, color: '#ffc070' },
        { t: 'glow', x: TX + 0.5 + Math.cos(3 * Math.PI / 3 + 0.5) * 9, y: A + 5, z: TZ + 0.5 + Math.sin(3 * Math.PI / 3 + 0.5) * 9, r: 2.4, color: '#ffc070' },
        { t: 'glow', x: TX + 0.5 + Math.cos(4 * Math.PI / 3 + 0.5) * 9, y: A + 5, z: TZ + 0.5 + Math.sin(4 * Math.PI / 3 + 0.5) * 9, r: 2.4, color: '#ffc070' },
        { t: 'glow', x: TX + 0.5 + Math.cos(5 * Math.PI / 3 + 0.5) * 9, y: A + 5, z: TZ + 0.5 + Math.sin(5 * Math.PI / 3 + 0.5) * 9, r: 2.4, color: '#ffc070' },
        { t: 'sign', x: TX + 2.5, y: A, z: TZ - RO - 2.5, ry: 0, text: 'The Anatomy Theatre\nLessons in the cold months only\nThe front bench is for those with strong stomachs' },
      );
      s.impostor.push({ x: TX + 0.5, y: A + 8, z: TZ + 0.5, w: 24, h: 16, d: 24, color: '#d8b888' });
    }

    // ---- The students' lodgings across Sallow Street: six tall narrow houses, each storey jutting out over the one
    // below, every one washed a different colour by whoever last had the money for it
    {
      const washes = [B.OchrePlaster, B.RosePlaster, B.Plaster, B.PeachPlaster, B.BluePlaster, B.OchrePlaster];
      const storeys = [4, 5, 4, 4, 5, 3];
      for (let i = 0; i < 6; i++) {
        const hx = AX - 190 + i * 9, FZ = AZ - 2, BZ = AZ - 11, h = heightAt(hx + 4, AZ - 6), n = storeys[i];
        for (let z = BZ; z <= FZ + 1; z++) for (let x = hx; x <= hx + 8; x++) {
          if (isStreet(x, z)) continue;
          for (let y = Math.min(heightAt(x, z), h) - 1; y < h - 1; y++) O.set(x, y, z, B.StoneBrick);
          O.set(x, h - 1, z, z > FZ ? B.Cobble : B.Planks);
          clearUp(x, z, h, h + n * 5 + 8);
        }
        for (let k = 0; k < n; k++) {
          const fz = FZ + (k === 0 ? 0 : Math.min(2, k)); // the jetties
          for (let z = BZ; z <= fz; z++) for (let x = hx; x <= hx + 8; x++) {
            const wall = x === hx || x === hx + 8 || z === BZ || z === fz, post = (x === hx || x === hx + 8 || x === hx + 4) && z === fz;
            for (let st = 0; st < 5; st++) {
              const y = h + k * 5 + st;
              if (!wall) { if (st === 0 && k > 0) O.set(x, y, z, B.Planks); continue; }
              if (st === 0 && k > 0) { O.set(x, y, z, B.DarkPlanks); continue; } // the floor beam
              let id: number = k === 0 ? B.StoneBrick : post ? B.DarkPlanks : washes[i];
              if (z === fz && (x === hx + 2 || x === hx + 6) && st >= 2 && st <= 3) id = B.Glass;
              if (k === 0 && z === fz && x === hx + 2 && st < 3) id = B.Air; // the street door
              if (z === BZ && x === hx + 4 && st >= 2 && st <= 3 && k > 0) id = B.Glass;
              O.set(x, y, z, id);
            }
          }
        }
        s.props.push({ t: 'roof', x: hx + 4.5, y: h + n * 5, z: (BZ + FZ + 3) / 2, len: FZ + 2 - BZ + 2, span: 11, rise: 4, ry: Math.PI / 2, mat: i % 2 ? 'red' : 'slate' });
        s.impostor.push({ x: hx + 4.5, y: h + (n * 5) / 2, z: (BZ + FZ + 3) / 2, w: 9, h: n * 5, d: FZ + 3 - BZ, color: '#d8b080' });
      }
      s.props.push({ t: 'sign', x: AX - 186.5, y: heightAt(AX - 186, AZ - 6), z: AZ + 0.5, ry: 0, text: 'Rooms for scholars, by the term\nNo cooking above the first floor\nNo singing after the second bell' });
    }

    // ---- The Ox, on the corner where the lodgings end: stone below, timber above, a yard of tables beside it
    {
      const ox0 = AX - 206, ox1 = AX - 194, oz0 = AZ - 14, oz1 = AZ - 2, h = heightAt(AX - 200, AZ - 8);
      for (let z = oz0; z <= oz1 + 1; z++) for (let x = ox0 - 9; x <= ox1; x++) {
        if (isStreet(x, z)) continue;
        for (let y = Math.min(heightAt(x, z), h) - 1; y < h - 1; y++) O.set(x, y, z, B.StoneBrick);
        O.set(x, h - 1, z, x < ox0 || z > oz1 ? (hash2(x, z, 1332) < 0.3 ? B.Gravel : B.Cobble) : B.Planks);
        clearUp(x, z, h, h + 16);
      }
      for (let z = oz0; z <= oz1; z++) for (let x = ox0; x <= ox1; x++) {
        const wall = x === ox0 || x === ox1 || z === oz0 || z === oz1, corner = (x === ox0 || x === ox1) && (z === oz0 || z === oz1);
        if (!wall) { O.set(x, h + 6, z, B.Planks); continue; }
        for (let st = 0; st < 11; st++) {
          let id: number = st < 6 ? B.Cobble : st === 6 ? B.DarkPlanks : corner || (x - ox0) % 4 === 0 && (z === oz0 || z === oz1) || (z - oz0) % 4 === 0 && (x === ox0 || x === ox1) ? B.DarkPlanks : B.Plaster;
          if (z === oz1 && Math.abs(x - (ox0 + 6)) <= 1 && st < 4) continue; // the door onto the street
          if (x === ox0 && Math.abs(z - (oz0 + 6)) <= 0 && st < 3) continue; // the door to the yard
          if (!corner && st >= 2 && st <= 3 && ((z === oz1 && (x === ox0 + 2 || x === ox1 - 2)) || (x === ox0 && (z === oz0 + 3 || z === oz1 - 3)))) id = B.Glass;
          if (!corner && st >= 8 && st <= 9 && ((x - ox0) % 4 === 2 || (z - oz0) % 4 === 2)) id = B.Glass;
          O.set(x, h + st, z, id);
        }
      }
      s.props.push(
        { t: 'roof', x: (ox0 + ox1 + 1) / 2, y: h + 11, z: (oz0 + oz1 + 1) / 2, len: 15, span: 15, rise: 5, ry: 0, mat: 'red' },
        { t: 'sign', x: ox0 + 9.5, y: h, z: oz1 + 1.5, ry: 0, text: 'The Ox\nAle, bread and argument\nNo dissections at the tables' },
        { t: 'furn', item: 'hearth', x: ox0 + 6.5, y: h, z: oz0 + 1.2, ry: 0 },
        { t: 'furn', item: 'barrel', x: ox1 - 1.5, y: h, z: oz0 + 1.5, ry: 0 }, { t: 'furn', item: 'barrel', x: ox1 - 1.5, y: h, z: oz0 + 2.8, ry: 0 },
        { t: 'furn', item: 'counter', x: ox1 - 3.5, y: h, z: oz0 + 4.5, ry: -Math.PI / 2 },
        { t: 'glow', x: ox0 + 6.5, y: h + 2, z: oz0 + 2.5, r: 2.6, color: '#ffb060' },
      );
      for (const [tx, tz] of [[ox0 + 3, oz0 + 8], [ox0 + 8, oz0 + 8], [ox0 - 5, oz0 + 3], [ox0 - 5, oz0 + 9]]) s.props.push({ t: 'furn', item: 'table', x: tx + 0.5, y: h, z: tz + 0.5, ry: 0 }, { t: 'furn', item: 'stool', x: tx + 0.5, y: h, z: tz + 1.7, ry: 0 }, { t: 'furn', item: 'stool', x: tx + 0.5, y: h, z: tz - 0.7, ry: Math.PI });
      s.impostor.push({ x: (ox0 + ox1 + 1) / 2, y: h + 7, z: (oz0 + oz1 + 1) / 2, w: 13, h: 14, d: 13, color: '#e0d0b0' });
    }
  }

  /**
   * A piece of Ambry's ground cut and built to one level: stone faces where the slope stands over it, a wall where it
   * falls away. The main streets are left as they are.
   */
  function ambryLevel(s: Site, isStreet: (x: number, z: number) => boolean, x0: number, z0: number, x1: number, z1: number, h: number, floor: (x: number, z: number) => number) {
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      if (isStreet(x, z)) continue;
      const g = heightAt(x, z);
      for (let y = Math.min(g, h) - 1; y < h - 1; y++) O.set(x, y, z, B.StoneBrick);
      O.set(x, h - 1, z, floor(x, z));
      clearUp(x, z, h, Math.max(g, h) + 14);
    }
    for (let z = z0 - 1; z <= z1 + 1; z++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      if ((x >= x0 && x <= x1 && z >= z0 && z <= z1) || isStreet(x, z)) continue;
      const g = heightAt(x, z);
      if (g > h + 1) for (let y = h; y < g; y++) O.set(x, y, z, hash2(x, y, z) < 0.12 ? B.MossyStone : B.StoneBrick);
      else if (g < h - 1) { for (let y = g - 1; y < h; y++) O.set(x, y, z, B.StoneBrick); if ((x + z) % 2) O.set(x, h, z, B.StoneBrick); }
    }
    streets.push([x0, z0, x1, z1]);
  }

  /**
   * The Baths (docs/AMBRY.md), at the foot of the Hill on its east side, south of the Corso: the hot springs come up
   * under the Hill here. The Great Bath is a pool open to the sky in a square of its own, free to all, with a loggia
   * along the Corso, the spring house where the water rises and the winter bath under a roof. Its overflow runs
   * downhill in a stone channel past the private houses: the Rose House for those who can pay, Teodora's tubs for
   * those who can't, and the Sweating House.
   */
  function buildAmbryBaths(s: Site, isStreet: (x: number, z: number) => boolean) {
    const level = (x0: number, z0: number, x1: number, z1: number, h: number, floor: (x: number, z: number) => number) => ambryLevel(s, isStreet, x0, z0, x1, z1, h, floor);
    const H = heightAt(AX + 170, AZ + 46);
    const flags = (x: number, z: number) => hash2(x, z, 1340) < 0.06 ? B.MossyCobble : (x + 2 * z) % 9 === 0 ? B.Granite : B.Flagstone;
    level(AX + 140, AZ + 12, AX + 199, AZ + 80, H, flags);

    // ---- The Great Bath: the pool, a low wall round it to sit on, steps down in the middle of each side, a stone
    // bench under the water all the way round
    const PX0 = AX + 156, PX1 = AX + 186, PZ0 = AZ + 36, PZ1 = AZ + 54, PCX = AX + 171, PCZ = AZ + 45;
    for (let z = PZ0 - 1; z <= PZ1 + 1; z++) for (let x = PX0 - 1; x <= PX1 + 1; x++) {
      const wall = x === PX0 - 1 || x === PX1 + 1 || z === PZ0 - 1 || z === PZ1 + 1;
      const gap = (Math.abs(x - PCX) <= 1 && (z === PZ0 - 1 || z === PZ1 + 1)) || (Math.abs(z - PCZ) <= 1 && x === PX0 - 1);
      if (wall) {
        O.set(x, H - 1, z, B.Granite);
        if (!gap) O.set(x, H, z, B.CarvedStone);
        continue;
      }
      const seat = x === PX0 || x === PX1 || z === PZ0 || z === PZ1;
      O.set(x, H - 5, z, B.StoneBrick);
      O.set(x, H - 4, z, (x + z) % 2 ? B.MossyStone : B.StoneBrick); // the floor, green with the water
      for (let y = H - 3; y < H; y++) O.set(x, y, z, seat && y === H - 3 ? B.Sandstone : B.Water);
    }
    // The spring house on the east side, where the hot water comes up: a small stone house, a lion's head in its
    // wall pouring into a channel to the pool
    {
      const sx0 = AX + 190, sx1 = AX + 198, sz0 = AZ + 39, sz1 = AZ + 51;
      for (let z = sz0; z <= sz1; z++) for (let x = sx0; x <= sx1; x++) {
        const rim = x === sx0 || x === sx1 || z === sz0 || z === sz1, corner = (x === sx0 || x === sx1) && (z === sz0 || z === sz1);
        O.set(x, H - 1, z, rim ? B.Granite : B.Water);
        if (!rim) continue;
        for (let st = 0; st < 8; st++) {
          if (x === sx0 && Math.abs(z - PCZ) <= 1 && st < 2) { O.set(x, H + st, z, B.Air); continue; } // the outlet
          O.set(x, H + st, z, corner ? B.CarvedStone : st === 0 || st === 7 ? B.CarvedStone : st === 4 && (x + z) % 2 === 0 ? B.Glass : B.Sandstone);
        }
      }
      for (let k = 0; k < 5; k++) for (let z = sz0 - 1 + k; z <= sz1 + 1 - k; z++) for (let x = sx0 - 1 + k; x <= sx1 + 1 - k; x++) if (k === 4 || x === sx0 - 1 + k || x === sx1 + 1 - k || z === sz0 - 1 + k || z === sz1 + 1 - k) O.set(x, H + 8 + k, z, B.TerraOrange);
      // The channel from the spring house to the pool
      for (let x = PX1 + 1; x < sx0; x++) for (let z = PCZ - 1; z <= PCZ + 1; z++) { O.set(x, H - 2, z, B.StoneBrick); O.set(x, H - 1, z, B.Water); O.set(x, H, z, B.Air); }
      for (let x = PX1 + 1; x < sx0; x++) for (const z of [PCZ - 2, PCZ + 2]) O.set(x, H, z, B.CarvedStone);
      s.props.push(
        { t: 'falls', x: sx0 - 0.05, y: H + 3.6, z: PCZ + 0.5, h: 3.5, len: 1.2, ry: Math.PI / 2 },
        { t: 'sign', x: sx0 - 1.5, y: H, z: sz0 - 1.5, ry: Math.PI / 2, text: 'The Spring House\nThe water comes up here as hot as a kettle\nIt is cool enough by the time it reaches the pool' },
        { t: 'smoke', x: (sx0 + sx1 + 1) / 2, y: H + 13, z: (sz0 + sz1 + 1) / 2 },
      );
    }
    // The loggia along the Corso: a long roof on columns where bathers dry off and the bath-keepers keep the towels
    {
      const lx0 = AX + 150, lx1 = AX + 192, lz0 = AZ + 18, lz1 = AZ + 26;
      for (let z = lz0; z <= lz1; z++) for (let x = lx0; x <= lx1; x++) {
        O.set(x, H - 1, z, (x + z) % 2 ? B.Terrazzo : B.Flagstone);
        const edge = z === lz0 || z === lz1 || x === lx0 || x === lx1, col = edge && (x - lx0) % 6 === 0 && (z === lz0 || z === lz1) || (x === lx0 || x === lx1) && (z - lz0) % 4 === 0;
        if (col) for (let st = 0; st < 7; st++) O.set(x, H + st, z, st === 0 ? B.Granite : st === 6 ? B.CarvedStone : B.Whitestone);
        if (edge) O.set(x, H + 7, z, B.CarvedStone);
        O.set(x, H + 8 + Math.floor((lz1 - z) / 3), z, B.TerraOrange); // the roof, falling toward the pool
      }
      s.props.push(
        { t: 'furn', item: 'counter', x: AX + 171.5, y: H, z: lz0 + 3.5, ry: 0 }, { t: 'furn', item: 'shelves', x: AX + 168.5, y: H, z: lz0 + 1.6, ry: 0 }, { t: 'furn', item: 'shelves', x: AX + 174.5, y: H, z: lz0 + 1.6, ry: 0 },
        { t: 'sign', x: AX + 165.5, y: H, z: lz1 + 1.5, ry: 0, text: 'The Great Bath\nThe springs under the Hill, free to all\nNo washing of clothes in the pool' },
      );
      for (let x = lx0 + 3; x < lx1; x += 6) if (Math.abs(x - (AX + 171)) > 4) s.props.push({ t: 'furn', item: 'bench', x: x + 0.5, y: H, z: lz0 + 5.5, ry: 0 });
      s.impostor.push({ x: (lx0 + lx1 + 1) / 2, y: H + 5, z: (lz0 + lz1 + 1) / 2, w: lx1 - lx0 + 1, h: 10, d: lz1 - lz0 + 1, color: '#c8623a' });
    }
    // The winter bath on the south side: a long hall over a second pool, high windows, steam out of vents in the roof
    {
      const wx0 = AX + 150, wx1 = AX + 192, wz0 = AZ + 60, wz1 = AZ + 76, WCZ = AZ + 68;
      for (let z = wz0; z <= wz1; z++) for (let x = wx0; x <= wx1; x++) {
        const rim = x === wx0 || x === wx1 || z === wz0 || z === wz1, corner = (x === wx0 || x === wx1) && (z === wz0 || z === wz1);
        const pool = x >= wx0 + 4 && x <= wx1 - 4 && z >= wz0 + 4 && z <= wz1 - 4;
        if (pool) { O.set(x, H - 4, z, B.StoneBrick); for (let y = H - 3; y < H; y++) O.set(x, y, z, B.Water); }
        else O.set(x, H - 1, z, (x + z) % 2 ? B.Whitestone : B.Terrazzo);
        if (rim) for (let st = 0; st < 11; st++) {
          if (z === wz0 && Math.abs(x - PCX) <= 1 && st < 5) { O.set(x, H + st, z, B.Air); continue; } // the door from the square
          const u = z === wz0 || z === wz1 ? x - wx0 : z - wz0;
          const win = !corner && u % 6 === 3 && st >= 6 && st <= 9;
          O.set(x, H + st, z, win ? B.Glass : corner || st === 0 ? B.Granite : st === 5 || st === 10 ? B.CarvedStone : B.Sandstone);
        }
        // The roof: a long gable, a vent every eight blocks along its ridge
        const dz = Math.abs(z - WCZ), y = H + 11 + Math.floor((9 - dz) / 2);
        O.set(x, y, z, dz === 0 && (x - wx0) % 8 === 4 ? B.Air : B.TerraOrange);
        if (x === wx0 || x === wx1) for (let yy = H + 11; yy < y; yy++) O.set(x, yy, z, dz === 0 && yy === y - 2 ? B.Glass : B.Sandstone); // the gable ends
      }
      for (let x = wx0 + 4; x < wx1; x += 8) s.props.push({ t: 'smoke', x: x + 0.5, y: H + 16, z: WCZ + 0.5 });
      s.props.push(
        { t: 'motes', x: (wx0 + wx1 + 1) / 2, y: H + 1, z: WCZ + 0.5, r: 12, h: 6, color: '#f4f0ea' },
        { t: 'sign', x: PCX + 3.5, y: H, z: wz0 - 1.5, ry: 0, text: 'The Winter Bath\nThe same water, under a roof\nOpen from the first frost' },
      );
      for (let k = 0; k < 6; k++) s.props.push({ t: 'glow', x: wx0 + 4.5 + k * 7, y: H + 4, z: wz0 + 2.5, r: 2.4, color: '#ffc880' });
      s.impostor.push({ x: (wx0 + wx1 + 1) / 2, y: H + 7, z: WCZ + 0.5, w: wx1 - wx0 + 1, h: 15, d: wz1 - wz0 + 1, color: '#d8b888' });
    }
    // Steam off the open pool, and the people's benches round it
    for (let k = 0; k < 6; k++) s.props.push({ t: 'smoke', x: PX0 + 4.5 + (k % 3) * 11, y: H - 0.5, z: PZ0 + 5.5 + Math.floor(k / 3) * 8 });
    s.props.push({ t: 'motes', x: PCX + 0.5, y: H, z: PCZ + 0.5, r: 14, h: 4, color: '#f4f0ea' });
    for (const [bx, bz, ry] of [[PX0 - 4, PZ0 + 4, Math.PI / 2], [PX0 - 4, PZ1 - 4, Math.PI / 2], [PX0 + 6, PZ1 + 4, 0], [PX1 - 6, PZ1 + 4, 0], [PX0 + 6, PZ0 - 4, 0], [PX1 - 6, PZ0 - 4, 0]] as const) s.props.push({ t: 'furn', item: 'bench', x: bx + 0.5, y: H, z: bz + 0.5, ry });
    for (const [lx, lz] of [[AX + 144, AZ + 30], [AX + 144, AZ + 56], [AX + 196, AZ + 30], [AX + 196, AZ + 56]]) s.props.push({ t: 'lantern', x: lx + 0.5, y: H, z: lz + 0.5, ry: 0 });

    // ---- The overflow: out of the winter bath's east end and down the slope in a stone channel to the Second Wall,
    // stepping down with the ground
    const CHZ = AZ + 67;
    for (let x = AX + 193; x <= AX + 224; x++) {
      const g = x <= AX + 199 ? H : heightAt(x, CHZ);
      for (let z = CHZ - 2; z <= CHZ + 2; z++) {
        const side = z === CHZ - 2 || z === CHZ + 2;
        for (let y = Math.min(heightAt(x, z), g) - 3; y < g - 1; y++) O.set(x, y, z, B.StoneBrick);
        O.set(x, g - 1, z, side ? B.Granite : B.Water);
        if (!side) O.set(x, g - 2, z, B.StoneBrick);
        clearUp(x, z, g, g + 6);
      }
    }
    for (let z = CHZ - 1; z <= CHZ + 1; z++) { O.set(AX + 192, H - 1, z, B.Water); O.set(AX + 192, H, z, B.Air); O.set(AX + 192, H + 1, z, B.Air); O.set(AX + 192, H + 2, z, B.Air); }
    for (let z = CHZ - 1; z <= CHZ + 1; z++) O.set(AX + 225, heightAt(AX + 224, CHZ) - 1, z, B.Bars); // the grate where it goes under the wall

    // ---- The Rose House: private baths for those who can pay. Rose-washed, two floors, a tiled pool of its own and a
    // walled garden
    {
      const rx0 = AX + 203, rx1 = AX + 214, rz0 = AZ + 48, rz1 = AZ + 60, h = heightAt(AX + 208, AZ + 54);
      level(rx0 - 2, rz0 - 2, rx1 + 9, rz1 + 2, h, (x, z) => x > rx1 + 1 ? (hash2(x, z, 1341) < 0.3 ? B.FlowerGrass : B.Grass) : flags(x, z));
      for (let z = rz0; z <= rz1; z++) for (let x = rx0; x <= rx1; x++) {
        const rim = x === rx0 || x === rx1 || z === rz0 || z === rz1, corner = (x === rx0 || x === rx1) && (z === rz0 || z === rz1);
        const pool = x >= rx0 + 3 && x <= rx1 - 3 && z >= rz0 + 4 && z <= rz1 - 3;
        if (pool) { O.set(x, h - 3, z, B.Whitestone); O.set(x, h - 2, z, B.Water); O.set(x, h - 1, z, B.Water); }
        else O.set(x, h - 1, z, (x + z) % 2 ? B.Whitestone : B.DarkPrismarine);
        if (!rim) { O.set(x, h + 6, z, B.Planks); continue; }
        for (let st = 0; st < 11; st++) {
          if (z === rz0 && x === rx0 + 5 && st < 3) { O.set(x, h + st, z, B.Air); continue; }
          if (x === rx1 && z === rz0 + 6 && st < 3) { O.set(x, h + st, z, B.Air); continue; } // the garden door
          const u = z === rz0 || z === rz1 ? x - rx0 : z - rz0;
          const win = !corner && u % 4 === 2 && ((st >= 2 && st <= 3) || (st >= 8 && st <= 9));
          O.set(x, h + st, z, win ? B.Glass : corner ? B.Whitestone : st === 0 ? B.Granite : st === 6 ? B.CarvedStone : B.RosePlaster);
        }
      }
      // The garden wall, and a bay tree in the corner
      for (let z = rz0 - 1; z <= rz1 + 1; z++) for (let x = rx1 + 1; x <= rx1 + 9; x++) if (x === rx1 + 9 || z === rz0 - 1 || z === rz1 + 1) for (let st = 0; st < 3; st++) O.set(x, h + st, z, st === 2 ? B.CarvedStone : B.RosePlaster);
      for (let y = h; y < h + 4; y++) O.set(rx1 + 6, y, rz1 - 2, B.OakLog);
      for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) for (let dy = 0; dy < 3; dy++) if (Math.abs(dx) + Math.abs(dz) + dy < 4) O.set(rx1 + 6 + dx, h + 4 + dy, rz1 - 2 + dz, B.OakLeaves);
      s.props.push(
        { t: 'roof', x: (rx0 + rx1 + 1) / 2, y: h + 11, z: (rz0 + rz1 + 1) / 2, len: 14, span: 15, rise: 4, ry: Math.PI / 2, mat: 'red' },
        { t: 'furn', item: 'lounger', x: rx0 + 2.5, y: h, z: rz1 - 2.5, ry: 0, tint: 2 }, { t: 'furn', item: 'lounger', x: rx1 - 1.5, y: h, z: rz1 - 1.5, ry: 0, tint: 2 },
        { t: 'glow', x: (rx0 + rx1 + 1) / 2, y: h + 3, z: (rz0 + rz1 + 1) / 2, r: 3, color: '#ffc8a0' },
        { t: 'smoke', x: (rx0 + rx1 + 1) / 2, y: h + 15, z: (rz0 + rz1 + 1) / 2 },
        { t: 'sign', x: rx0 + 7.5, y: h, z: rz0 - 1.5, ry: 0, text: 'The Rose House\nPrivate baths, by the hour\nTowels warmed. Wine extra.' },
      );
      s.impostor.push({ x: (rx0 + rx1 + 1) / 2, y: h + 7, z: (rz0 + rz1 + 1) / 2, w: rx1 - rx0 + 1, h: 14, d: rz1 - rz0 + 1, color: '#d89a90' });
    }
    // ---- Teodora's, south of the channel: a timber shed of wooden tubs, a copper a soak
    {
      const tx0 = AX + 203, tx1 = AX + 216, tz0 = AZ + 74, tz1 = AZ + 85, h = heightAt(AX + 209, AZ + 80);
      level(tx0 - 2, tz0 - 2, tx1 + 2, tz1 + 2, h, flags);
      for (let z = tz0; z <= tz1; z++) for (let x = tx0; x <= tx1; x++) {
        const rim = x === tx0 || x === tx1 || z === tz0 || z === tz1, post = rim && ((x - tx0) % 4 === 0 || x === tx1) && ((z - tz0) % 4 === 0 || z === tz1 || z === tz0 || x === tx0 || x === tx1);
        O.set(x, h - 1, z, B.Planks);
        if (!rim) continue;
        for (let st = 0; st < 6; st++) {
          if (z === tz0 && Math.abs(x - (tx0 + 6)) <= 1 && st < 4) { O.set(x, h + st, z, B.Air); continue; } // the wide door, propped open
          const win = !post && st >= 2 && st <= 3 && (x - tx0) % 4 === 2;
          O.set(x, h + st, z, post ? B.DarkPlanks : st === 0 ? B.Cobble : win ? B.Air : B.Plaster);
        }
      }
      // The tubs: staves of plank, a hand of hot water in each
      for (const [cx, cz] of [[tx0 + 2, tz0 + 6], [tx0 + 6, tz0 + 6], [tx0 + 10, tz0 + 6], [tx0 + 4, tz0 + 9]]) for (let dz = -1; dz <= 2; dz++) for (let dx = -1; dx <= 2; dx++) {
        const edge = dx === -1 || dx === 2 || dz === -1 || dz === 2;
        if (edge && (Math.abs(dx - 0.5) + Math.abs(dz - 0.5) < 3)) O.set(cx + dx, h, cz + dz, B.Planks);
        else if (!edge) { O.set(cx + dx, h - 1, cz + dz, B.DarkPlanks); O.set(cx + dx, h, cz + dz, B.Water); }
      }
      s.props.push(
        { t: 'roof', x: (tx0 + tx1 + 1) / 2, y: h + 6, z: (tz0 + tz1 + 1) / 2, len: 16, span: 14, rise: 3.5, ry: 0, mat: 'slate' },
        { t: 'furn', item: 'hearth', x: tx1 - 1.5, y: h, z: tz1 - 1.5, ry: -Math.PI / 2 }, { t: 'furn', item: 'crocks', x: tx1 - 1.5, y: h, z: tz0 + 2.5, ry: -Math.PI / 2 },
        { t: 'glow', x: tx1 - 2, y: h + 1.5, z: tz1 - 2, r: 2.4, color: '#ffa850' },
        { t: 'smoke', x: tx0 + 6.5, y: h + 9, z: tz0 + 6.5 },
        { t: 'sign', x: tx0 + 9.5, y: h, z: tz0 - 1.5, ry: 0, text: 'Teodora’s\nA hot tub for a copper\nBring your own soap' },
      );
      s.impostor.push({ x: (tx0 + tx1 + 1) / 2, y: h + 4, z: (tz0 + tz1 + 1) / 2, w: tx1 - tx0 + 1, h: 8, d: tz1 - tz0 + 1, color: '#8a8a90' });
    }
    // ---- The Sweating House: round, stone, a low dome with a hole in it, a bench round the wall and a heap of
    // hot stones in the middle that glow in the dark
    {
      const cx = AX + 220, cz = AZ + 36, h = heightAt(cx, cz);
      level(cx - 8, cz - 8, cx + 8, cz + 8, h, flags);
      for (let dz = -6; dz <= 6; dz++) for (let dx = -6; dx <= 6; dx++) {
        const r = Math.hypot(dx, dz), x = cx + dx, z = cz + dz;
        if (r > 5.6) continue;
        O.set(x, h - 1, z, B.StoneBrick);
        if (r > 4.6) for (let st = 0; st < 6; st++) {
          if (dx < 0 && Math.abs(dz) <= 0 && st < 3) { O.set(x, h + st, z, B.Air); continue; } // the low door, west
          O.set(x, h + st, z, st === 5 ? B.CarvedStone : hash2(x, h + st, z) < 0.15 ? B.MossyStone : B.StoneBrick);
        }
        else if (r > 3.4) O.set(x, h, z, B.Sandstone); // the bench
        else if (r < 1.5) { O.set(x, h, z, B.Emberstone); if (r < 0.8) O.set(x, h + 1, z, B.Emberstone); }
        if (r >= 1.2) O.set(x, h + 6 + Math.floor((5.6 - r) * 0.7), z, B.StoneBrick); // the dome, open at the top
      }
      s.props.push(
        { t: 'glow', x: cx + 0.5, y: h + 1.5, z: cz + 0.5, r: 3, color: '#ff8040' },
        { t: 'smoke', x: cx + 0.5, y: h + 10, z: cz + 0.5 }, { t: 'motes', x: cx + 0.5, y: h + 1, z: cz + 0.5, r: 4, h: 4, color: '#f4f0ea' },
        { t: 'sign', x: cx - 6.5, y: h, z: cz + 2.5, ry: Math.PI / 2, text: 'The Sweating House\nSit, sweat and think of nothing\nOut by the next bell' },
      );
      s.impostor.push({ x: cx + 0.5, y: h + 4, z: cz + 0.5, w: 11, h: 9, d: 11, color: '#8a8a90', cone: true });
    }
  }

  /**
   * The Shambles (docs/AMBRY.md): Stair Street's last stretch inside the North Gate, the butchers' row. The beasts come in
   * at the gate and go no further. Tall houses lean out over the street a storey at a time until the gables nearly touch;
   * every shop has its stone slab across the window and its rail of hams and game over it. The Butchers' Hall stands among
   * them, and a room bridges Shambles Lane where it goes through the west row to the Beast Market: pens, the sale ring,
   * the toll house, the troughs.
   */
  function buildAmbryShambles(s: Site, isStreet: (x: number, z: number) => boolean, streetY: (x: number, z: number) => number | undefined) {
    const level = (x0: number, z0: number, x1: number, z1: number, h: number, floor: (x: number, z: number) => number) => ambryLevel(s, isStreet, x0, z0, x1, z1, h, floor);
    const ZN = AZ - 414;
    const washes = [B.Plaster, B.OchrePlaster, B.RosePlaster, B.Plaster, B.PeachPlaster, B.BluePlaster, B.OchrePlaster, B.Plaster, B.RosePlaster];
    const LANE = 5, HALL = [4, 5];
    const shops: Record<string, string> = {
      'w0': 'Garrow’s\nMutton and lamb from the Hill farms\nOrders taken for weddings and wakes',
      'w2': 'Pell and Sons, Pork Butchers\nHams and bacon cured on the premises\nThe sons are mostly grown',
      'w7': 'Widow Harle\nGame in season, rabbit all year\nAsk where it came from and she will tell you',
      'e1': 'Tunney’s\nBeef, by the joint or the side\nSuet free with every pie order',
      'e7': 'Agnes Coyle, Tripe and Trotters\nNothing wasted\nDon’t make that face',
    };
    // The street's level at a house's front, and the jetties: each storey above the first a block further out
    const frontY = (side: number, zc: number) => { const sx = side < 0 ? AX - 3 : AX + 4; return streetY(sx, zc) ?? heightAt(sx, zc); };
    let laneH = 0;
    for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
      const z0 = ZN + i * 7, z1 = z0 + 6, zc = z0 + 3, h = frontY(side, zc);
      if (side < 0 && i === LANE - 1) laneH = h;
      if (side < 0 && i === LANE) continue;
      if (side > 0 && HALL.includes(i)) continue;
      const f0 = side < 0 ? AX - 5 : AX + 6, back = side < 0 ? AX - 15 : AX + 16, pave = f0 - side;
      const fx = (k: number) => f0 - side * Math.min(k, 2);
      const n = 3 + (hash2(i, side, 1350) < 0.35 ? 1 : 0), wash = washes[(i + (side > 0 ? 4 : 0)) % washes.length];
      for (let z = z0; z <= z1; z++) for (let x = Math.min(back, pave); x <= Math.max(back, pave); x++) {
        if (isStreet(x, z)) continue;
        for (let y = Math.min(heightAt(x, z), h) - 1; y < h - 1; y++) O.set(x, y, z, B.StoneBrick);
        O.set(x, h - 1, z, x === pave ? B.Cobble : B.Flagstone);
        clearUp(x, z, h, h + n * 5 + 8);
      }
      for (let k = 0; k < n; k++) {
        const f = fx(k);
        for (let z = z0; z <= z1; z++) for (let x = Math.min(back, f); x <= Math.max(back, f); x++) {
          const front = x === f, wall = front || x === back || z === z0 || z === z1;
          for (let st = 0; st < 5; st++) {
            const y = h + k * 5 + st;
            if (!wall) { if (st === 0 && k > 0) O.set(x, y, z, B.Planks); continue; }
            if (st === 0 && k > 0) { O.set(x, y, z, B.DarkPlanks); continue; } // the floor beam
            let id: number;
            if (k === 0) {
              id = B.StoneBrick;
              if (front && z === z0 + 1) id = st < 3 ? B.Air : B.DarkPlanks; // the shop door
              else if (front && z > z0 + 1 && z < z1) id = st === 0 ? B.Granite : st === 4 ? B.DarkPlanks : B.Air; // the slab and the open window over it
              else if (x === back && z === zc && st < 3) id = B.Air; // the yard door
            } else {
              const post = (z === z0 || z === z1 || (front && z === zc)) || (x === back && (z === z0 || z === z1));
              id = post ? B.DarkPlanks : wash;
              if (front && (z === z0 + 2 || z === z1 - 2) && st >= 2 && st <= 3) id = B.Glass;
              if (x === back && z === zc && st >= 2 && st <= 3) id = B.Glass;
            }
            O.set(x, y, z, id);
          }
        }
      }
      // The roof: most gables to the street, the odd one turned, so the row's roofline is ragged
      const fTop = fx(n - 1), turned = hash2(i, side, 1351) < 0.25;
      s.props.push(turned
        ? { t: 'roof', x: (back + fTop + 1) / 2, y: h + n * 5, z: zc + 0.5, len: 8.4, span: Math.abs(fTop - back) + 2, ry: Math.PI / 2, mat: 'red' }
        : { t: 'roof', x: (back + fTop + 1) / 2, y: h + n * 5, z: zc + 0.5, len: Math.abs(fTop - back) + 2, span: 8.4, ry: 0, mat: hash2(i, side, 1352) < 0.3 ? 'slate' : 'red' });
      s.impostor.push({ x: (back + fTop + 1) / 2, y: h + (n * 5) / 2, z: zc + 0.5, w: Math.abs(fTop - back) + 1, h: n * 5, d: 7, color: '#d8c0a0' });
      // The rail of what came in this morning, hung inside the window over the slab; the block, the salt, the barrels
      const ry = side < 0 ? Math.PI / 2 : -Math.PI / 2, ix = (x: number) => (side < 0 ? f0 - x : f0 + x) + 0.5;
      s.props.push(
        { t: 'meatRail', x: f0 + 0.5, y: h + 3.95, z: z0 + 4, ry, len: 3.6 },
        { t: 'furn', item: 'table', x: ix(4), y: h, z: zc + 0.5, ry },
        { t: 'furn', item: 'crocks', x: ix(8), y: h, z: z0 + 1.5, ry },
        { t: 'furn', item: 'barrel', x: ix(8), y: h, z: z1 - 0.5, ry: 0 },
        { t: 'glow', x: ix(3), y: h + 2.5, z: zc + 0.5, r: 2.2, color: '#ffc070' },
      );
      const key = (side < 0 ? 'w' : 'e') + i;
      if (shops[key]) s.props.push({ t: 'sign', x: pave + 0.5, y: h, z: z1 + 0.5, ry: side < 0 ? Math.PI / 2 : -Math.PI / 2, text: shops[key] });
    }

    // ---- The Butchers' Hall, on the east side: the Company's stone house among the timber ones, two tall storeys
    {
      const z0 = ZN + HALL[0] * 7, z1 = ZN + HALL[1] * 7 + 6, zc = Math.floor((z0 + z1) / 2), h = frontY(1, zc);
      const x0 = AX + 6, x1 = AX + 18;
      for (let z = z0; z <= z1; z++) for (let x = x0 - 1; x <= x1; x++) {
        if (isStreet(x, z)) continue;
        for (let y = Math.min(heightAt(x, z), h) - 1; y < h - 1; y++) O.set(x, y, z, B.StoneBrick);
        O.set(x, h - 1, z, x < x0 ? B.Granite : (x + z) % 2 ? B.Flagstone : B.Terrazzo);
        clearUp(x, z, h, h + 22);
      }
      for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
        const wall = x === x0 || x === x1 || z === z0 || z === z1, corner = (x === x0 || x === x1) && (z === z0 || z === z1);
        if (!wall) { O.set(x, h + 7, z, B.Planks); continue; }
        const u = x === x0 || x === x1 ? z - z0 : x - x0;
        for (let st = 0; st < 15; st++) {
          let id: number = corner ? (st % 2 ? B.CarvedStone : B.Sandstone) : st === 0 ? B.Granite : st === 7 || st === 14 ? B.CarvedStone : B.Sandstone;
          if (x === x0 && Math.abs(z - zc) <= 1 && st < 5) id = st === 4 && z !== zc ? B.CarvedStone : B.Air; // the door, its head stepped
          else if (!corner && x === x0 && u % 4 === 2 && Math.abs(z - zc) > 2 && st >= 2 && st <= 5) id = B.Glass;
          else if (!corner && u % 4 === 2 && st >= 9 && st <= 12) id = B.Glass;
          O.set(x, h + st, z, id);
        }
      }
      s.props.push(
        { t: 'roof', x: (x0 + x1 + 1) / 2, y: h + 15, z: (z0 + z1 + 1) / 2, len: z1 - z0 + 3, span: x1 - x0 + 3, ry: Math.PI / 2, mat: 'red' },
        { t: 'banner', x: x0 - 0.35, y: h + 11.4, z: z0 + 4.5, ry: -Math.PI / 2, kind: 'guild:Butchers of Ambry' }, { t: 'banner', x: x0 - 0.35, y: h + 11.4, z: z0 + 8.5, ry: -Math.PI / 2, kind: 'guild:Butchers of Ambry' },
        { t: 'sign', x: x0 - 0.5, y: h, z: zc - 2.5, ry: -Math.PI / 2, text: 'The Hall of the Butchers of Ambry\nThe Company sits on the first of the month\nKnives are left at the door' },
        { t: 'furn', item: 'table', x: x0 + 6.5, y: h, z: zc + 0.5, ry: Math.PI / 2 }, { t: 'furn', item: 'table', x: x0 + 9.5, y: h, z: zc + 0.5, ry: Math.PI / 2 },
        { t: 'furn', item: 'hearth', x: x1 - 1.2, y: h, z: zc + 0.5, ry: -Math.PI / 2 },
        { t: 'furn', item: 'chest', x: x1 - 1.5, y: h, z: z0 + 1.5, ry: -Math.PI / 2 }, { t: 'furn', item: 'shelves', x: x1 - 1.5, y: h, z: z1 - 1.5, ry: -Math.PI / 2 },
        { t: 'glow', x: x0 + 7.5, y: h + 3, z: zc + 0.5, r: 3, color: '#ffb868' },
        { t: 'wallLantern', x: x0 - 0.1, y: h + 4, z: zc - 1.5, ry: -Math.PI / 2 }, { t: 'wallLantern', x: x0 - 0.1, y: h + 4, z: zc + 2.5, ry: -Math.PI / 2 },
      );
      for (const dz of [-3, 3]) s.props.push({ t: 'furn', item: 'bench', x: x0 + 8, y: h, z: zc + 0.5 + dz, ry: 0 });
      s.impostor.push({ x: (x0 + x1 + 1) / 2, y: h + 9, z: (z0 + z1 + 1) / 2, w: x1 - x0 + 1, h: 18, d: z1 - z0 + 1, color: '#c8a070' });
    }

    // ---- The Beast Market, west of the row, cut level on the slope
    const MX0 = AX - 78, MX1 = AX - 22, MZ0 = AZ - 404, MZ1 = AZ - 350, HM = heightAt(AX - 50, AZ - 378);
    level(MX0, MZ0, MX1, MZ1, HM, (x, z) => { const r = hash2(x, z, 1353); return r < 0.18 ? B.Gravel : r < 0.22 ? B.MossyCobble : B.Cobble; });
    // Shambles Lane: through the gap in the row, rising from the street to the market a block at a time
    {
      const z0 = ZN + LANE * 7, z1 = z0 + 6, xs = AX - 4;
      for (let x = xs; x >= MX1 + 1; x--) {
        const t = (xs - x) / (xs - MX1 - 1), y = Math.round(laneH + (HM - laneH) * t);
        for (let z = z0; z <= z1; z++) {
          if (isStreet(x, z)) continue;
          for (let yy = Math.min(heightAt(x, z), y) - 1; yy < y - 1; yy++) O.set(x, yy, z, B.StoneBrick);
          O.set(x, y - 1, z, z === z0 || z === z1 ? B.Granite : z === z0 + 3 ? B.Cobble : hash2(x, z, 1354) < 0.1 ? B.MossyCobble : B.Flagstone);
          clearUp(x, z, y, y + 12);
        }
      }
      // The room over the lane's mouth, a storey up, joining the houses either side
      const bx0 = AX - 10, bx1 = AX - 4, yb = laneH + 5;
      for (let z = z0; z <= z1; z++) for (let x = bx0; x <= bx1; x++) {
        const wall = x === bx0 || x === bx1;
        for (let st = 0; st < 5; st++) {
          if (st === 0) { O.set(x, yb, z, wall || z === z0 || z === z1 ? B.DarkPlanks : B.Planks); continue; }
          if (!wall) continue;
          O.set(x, yb + st, z, (z - z0) % 3 === 0 ? B.DarkPlanks : st >= 2 && st <= 3 ? B.Glass : B.OchrePlaster);
        }
      }
      s.props.push(
        { t: 'roof', x: (bx0 + bx1 + 1) / 2, y: yb + 5, z: (z0 + z1 + 1) / 2, len: z1 - z0 + 2, span: bx1 - bx0 + 2, ry: Math.PI / 2, mat: 'red' },
        { t: 'sign', x: AX - 3.5, y: laneH, z: z0 + 0.5, ry: Math.PI / 2, text: 'Shambles Lane\nTo the Beast Market\nDrovers keep to the left' },
      );
      streets.push([MX1, z0, xs, z1]);
    }
    // The pens: two blocks of eight, rails of planks on log posts, each with its hurdle for a gate on the aisle side
    const pens: [number, number, number, number, boolean][] = [];
    for (const [bz0, gateNorthRow, gateSouthRow] of [[MZ0 + 4, true, false], [MZ1 - 18, true, false]] as const) {
      const zs = [bz0, bz0 + 7, bz0 + 14];
      for (let x = MX0 + 4; x <= MX0 + 36; x++) for (const z of zs) {
        const post = (x - MX0 - 4) % 4 === 0;
        O.set(x, HM, z, post ? B.OakLog : B.DarkPlanks);
        if (post) O.set(x, HM + 1, z, B.OakLog);
      }
      for (let p = 0; p <= 4; p++) for (let z = bz0; z <= bz0 + 14; z++) {
        const x = MX0 + 4 + p * 8, post = (z - bz0) % 7 === 0 || (z - bz0) % 7 === 3;
        O.set(x, HM, z, post ? B.OakLog : B.DarkPlanks);
        if (post) O.set(x, HM + 1, z, B.OakLog);
      }
      for (let p = 0; p < 4; p++) for (const [row, gz] of [[0, gateNorthRow ? zs[0] : zs[1]], [1, gateSouthRow ? zs[1] : zs[2]]] as const) {
        const gx = MX0 + 4 + p * 8 + 4;
        for (const x of [gx, gx + 1]) { O.set(x, HM, gz, B.Air); O.set(x, HM + 1, gz, B.Air); }
        s.props.push({ t: 'furn', item: 'hurdle', x: gx + 1, y: HM, z: gz + 0.5 + (gz === zs[0] ? -0.3 : 0.3), ry: 0 });
        pens.push([MX0 + 4 + p * 8, zs[row], MX0 + 12 + p * 8, zs[row + 1], row === 0]);
      }
    }
    // Who's in today: cattle, sheep, pigs, and a pen or two of nothing but straw
    const stock: ('cow' | 'sheep' | 'pig' | null)[] = ['sheep', 'sheep', 'cow', null, 'sheep', 'cow', 'cow', 'pig', 'cow', 'pig', null, 'sheep', 'sheep', 'pig', 'sheep', null];
    pens.forEach(([x0, z0, x1, z1], k) => {
      const cx = (x0 + x1 + 1) / 2, cz = (z0 + z1 + 1) / 2, kind = stock[k % stock.length];
      for (let z = z0 + 1; z < z1; z++) for (let x = x0 + 1; x < x1; x++) if (hash2(x, z, 1355) < (kind ? 0.25 : 0.6)) O.set(x, HM - 1, z, B.Hay);
      s.props.push({ t: 'trough', x: x0 + 2, y: HM, z: z0 + 1.6, ry: 0 });
      if (!kind) { s.props.push({ t: 'furn', item: 'hayrack', x: cx, y: HM, z: cz, ry: 0 }); return; }
      const nHead = kind === 'cow' ? 2 : 3;
      for (let a = 0; a < nHead; a++) (s.animals ??= []).push({ kind, x: cx - 1.5 + a * 1.5, z: cz + (a % 2) - 0.5, r: 1.8, pal: kind === 'cow' && a % 2 ? { a: '#b87a4a', b: '#f2ece0' } : kind === 'sheep' && a === 2 && k % 3 === 0 ? { a: '#4a443e', b: '#221e1a' } : undefined });
    });
    // The sale ring in the middle aisle: a round of rails, sawdust inside, the auctioneer's box on its west side and the
    // buyers' benches round the east
    {
      const RX = AX - 54, RZ = AZ - 378, RR = 6;
      for (let z = RZ - RR - 1; z <= RZ + RR + 1; z++) for (let x = RX - RR - 1; x <= RX + RR + 1; x++) {
        const d = Math.hypot(x - RX, z - RZ);
        if (d < RR - 0.5) O.set(x, HM - 1, z, B.Sand);
        else if (d < RR + 0.5) {
          if (x - RX > 4 && Math.abs(z - RZ) <= 1) { O.set(x, HM - 1, z, B.Sand); continue; } // the gate
          O.set(x, HM, z, B.Planks);
          O.set(x, HM + 1, z, Math.round(Math.atan2(z - RZ, x - RX) * 4) % 2 ? B.DarkPlanks : B.OakLog);
        }
      }
      s.props.push({ t: 'furn', item: 'hurdle', x: RX + RR + 0.5, y: HM, z: RZ + 0.5, ry: Math.PI / 2 });
      (s.animals ??= []).push({ kind: 'cow', x: RX + 0.5, z: RZ + 0.5, r: 2.5, pal: { a: '#3a2a22', b: '#f2ece0' } });
      // The box: a platform two high with a rail, a desk on it, steps up behind
      const kx0 = RX - RR - 5, kx1 = RX - RR - 2;
      for (let z = RZ - 2; z <= RZ + 2; z++) for (let x = kx0; x <= kx1; x++) {
        O.set(x, HM, z, B.Planks); O.set(x, HM + 1, z, B.Planks);
        if (x === kx1 || z === RZ - 2 || z === RZ + 2) O.set(x, HM + 2, z, x === kx1 && Math.abs(z - RZ) < 2 ? B.Planks : B.DarkPlanks);
      }
      O.set(kx0 - 1, HM, RZ, B.Planks);
      s.props.push(
        { t: 'desk', x: kx1 - 0.5, y: HM + 2, z: RZ + 0.5, ry: Math.PI / 2 },
        { t: 'notice', x: kx0 - 1.5, y: HM, z: RZ - 3.5, ry: Math.PI / 2 },
        { t: 'sign', x: RX + RR + 2.5, y: HM, z: RZ - 2.5, ry: Math.PI / 2, text: 'The Sale Ring\nBids by the hand, not the voice\nA nod is a bid. Keep still if you mean to keep your money' },
      );
      for (let k = 0; k < 5; k++) {
        const a = -0.8 + k * 0.4, bx = RX + Math.cos(a) * (RR + 3), bz = RZ + Math.sin(a) * (RR + 3);
        s.props.push({ t: 'furn', item: 'bench', x: bx + 0.5, y: HM, z: bz + 0.5, ry: Math.PI / 2 - a });
      }
    }
    // The toll house by the lane's mouth, where every beast is counted in: stone, one room, a window on the lane
    {
      const tx0 = MX1 - 8, tx1 = MX1 - 2, tz0 = AZ - 391, tz1 = AZ - 385;
      for (let z = tz0; z <= tz1; z++) for (let x = tx0; x <= tx1; x++) {
        const wall = x === tx0 || x === tx1 || z === tz0 || z === tz1, corner = (x === tx0 || x === tx1) && (z === tz0 || z === tz1);
        if (!wall) { O.set(x, HM - 1, z, B.Planks); continue; }
        for (let st = 0; st < 5; st++) {
          let id: number = corner ? B.Sandstone : st === 4 ? B.CarvedStone : B.StoneBrick;
          if (z === tz1 && x === tx0 + 2 && st >= 1 && st <= 2) id = B.Glass;
          if (z === tz1 && x === tx0 + 5 && st < 3) id = B.Air;
          O.set(x, HM + st, z, id);
        }
      }
      s.props.push(
        { t: 'roof', x: (tx0 + tx1 + 1) / 2, y: HM + 5, z: (tz0 + tz1 + 1) / 2, len: 9, span: 9, ry: 0, mat: 'red' },
        { t: 'desk', x: tx0 + 3.5, y: HM, z: tz1 - 1.5, ry: 0 }, { t: 'furn', item: 'letters', x: tx0 + 3.5, y: HM + 0.8, z: tz1 - 1.5, ry: 0 },
        { t: 'furn', item: 'strongbox', x: tx0 + 1.5, y: HM, z: tz0 + 1.5, ry: 0 },
        { t: 'sign', x: tx0 + 0.5, y: HM, z: tz1 + 1.5, ry: 0, text: 'The Beast Market\nCattle Mondays, sheep Tuesdays, pigs when they can be caught\nTolls paid here, a penny a head' },
        { t: 'glow', x: tx0 + 3.5, y: HM + 2.5, z: tz0 + 3.5, r: 2, color: '#ffc070' },
      );
      s.impostor.push({ x: (tx0 + tx1 + 1) / 2, y: HM + 3, z: (tz0 + tz1 + 1) / 2, w: 7, h: 6, d: 7, color: '#b8946a' });
    }
    // The yard by the gate: the troughs and the pump, hay stacked under a lean-to, the drovers' carts
    {
      s.props.push(
        { t: 'pump', x: AX - 33.5, y: HM, z: AZ - 366.5, ry: 0 },
        { t: 'trough', x: AX - 31, y: HM, z: AZ - 366.5, ry: 0 }, { t: 'trough', x: AX - 36, y: HM, z: AZ - 366.5, ry: 0 },
        { t: 'cart', x: AX - 30, y: HM, z: AZ - 357, ry: 0.4 }, { t: 'cart', x: AX - 36, y: HM, z: AZ - 399, ry: -0.3 },
        { t: 'furn', item: 'bench', x: AX - 27.5, y: HM, z: AZ - 370.5, ry: 0 },
        { t: 'woodpile', x: MX1 - 5, y: HM, z: AZ - 392.2, ry: 0, len: 3 },
      );
      for (let z = AZ - 403; z <= AZ - 399; z++) for (let x = AX - 31; x <= AX - 25; x++) for (let y = HM; y < HM + (x === AX - 31 || z === AZ - 399 ? 2 : 3); y++) O.set(x, y, z, B.Hay);
      s.props.push({ t: 'roof', x: AX - 27.5, y: HM + 3, z: AZ - 400.5, len: 9, span: 7, ry: 0, mat: 'slate', open: true });
      for (const [lx, lz] of [[MX1 - 1, AZ - 380], [MX1 - 1, AZ - 372], [AX - 40, AZ - 384], [AX - 40, AZ - 372], [MX0 + 2, AZ - 378]]) s.props.push({ t: 'lantern', x: lx + 0.5, y: HM, z: lz + 0.5, ry: 0 });
    }
    // At the north end of the row, inside the gate, the street's own name
    s.props.push(
      { t: 'sign', x: AX + 5.5, y: frontY(1, ZN - 2), z: ZN - 2.5, ry: 0, text: 'The Shambles\nThe butchers’ row, by the city’s charter\nThe gutter is for the rain. Mind it anyway' },
      { t: 'lantern', x: AX - 3.5, y: frontY(-1, ZN + 20), z: ZN + 21.5, ry: 0 }, { t: 'lantern', x: AX + 5.5, y: frontY(1, ZN + 48), z: ZN + 49.5, ry: 0 },
    );
  }

  /**
   * A side street laid like the main ones: along its points at an eased level, a block up or down a block at most,
   * joined at the main street's own level where it leaves it. Returns each of its cells' levels by "x,z".
   */
  function ambryLane(s: Site, isStreet: (x: number, z: number) => boolean, streetY: (x: number, z: number) => number | undefined, pts: [number, number][], w: number): Map<string, number> {
    const R = (v: number) => Math.floor(v + 0.5), cells = new Map<string, number>();
    const along: { x: number; z: number; ux: number; uz: number }[] = [];
    for (let k = 0; k < pts.length - 1; k++) {
      const [ax, az] = pts[k], [bx, bz] = pts[k + 1], L = Math.hypot(bx - ax, bz - az);
      for (let t = 0; t < L; t += 1) along.push({ x: ax + ((bx - ax) * t) / L, z: az + ((bz - az) * t) / L, ux: (bx - ax) / L, uz: (bz - az) / L });
    }
    const lvl = along.map((_, i) => {
      let sum = 0, n = 0;
      for (let j = Math.max(0, i - 6); j <= Math.min(along.length - 1, i + 6); j++) { sum += heightAt(R(along[j].x), R(along[j].z)); n++; }
      return Math.round(sum / n);
    });
    lvl[0] = streetY(R(along[0].x), R(along[0].z)) ?? lvl[0];
    for (let pass = 0; pass < 2; pass++) {
      for (let i = lvl.length - 2; i >= 1; i--) lvl[i] = Math.max(lvl[i + 1] - 1, Math.min(lvl[i + 1] + 1, lvl[i]));
      for (let i = 1; i < lvl.length; i++) lvl[i] = Math.max(lvl[i - 1] - 1, Math.min(lvl[i - 1] + 1, lvl[i]));
    }
    along.forEach((a, i) => {
      for (let o = -w - 0.5; o <= w + 0.5; o += 0.5) {
        const x = R(a.x - a.uz * o), z = R(a.z + a.ux * o), key = x + ',' + z;
        if (cells.has(key) || isStreet(x, z)) continue;
        const y = lvl[i], g = heightAt(x, z), side = Math.abs(o) >= w;
        cells.set(key, y);
        for (let yy = Math.min(g, y) - 1; yy < y - 1; yy++) O.set(x, yy, z, B.StoneBrick);
        O.set(x, y - 1, z, side ? B.Granite : Math.abs(o) < 0.6 ? B.Cobble : hash2(x, z, 1360) < 0.05 ? B.MossyCobble : (x + 2 * z) % 9 === 0 ? B.Granite : B.Flagstone);
        clearUp(x, z, y, Math.max(g, y) + 12);
      }
      if (i % 12 === 0) streets.push([R(a.x) - w - 1, R(a.z) - w - 1, R(a.x) + w + 1, R(a.z) + w + 1]);
    });
    return cells;
  }

  /**
   * The Weavers (docs/AMBRY.md), out past the Second Wall's broken north-east side, where it came down for them: Loom
   * Street, terraces of tall brick-and-plaster houses with the loom lofts on top, a band of glass the width of each house
   * so the weavers have the light all day. Behind the north row the tenter field, the new cloth stretched on its frames;
   * behind the south row the bleaching green. At the street's end the Cloth Hall, where every bolt is measured and sealed,
   * and its belfry.
   */
  function buildAmbryWeavers(s: Site, isStreet: (x: number, z: number) => boolean, streetY: (x: number, z: number) => number | undefined) {
    const LZ = AZ - 262, END = AX + 284;
    const lane = ambryLane(s, isStreet, streetY, [[AX + 4, LZ], [AX + 70, LZ - 6], [AX + 140, LZ], [END, LZ]], 2);
    const laneY = (x: number) => lane.get(x + ',' + LZ) ?? heightAt(x, LZ);
    const washes = [B.Plaster, B.OchrePlaster, B.Plaster, B.BluePlaster, B.PeachPlaster, B.Plaster, B.RosePlaster, B.OchrePlaster];
    const cloths = ['#e8dcc4', '#d8c8a8', '#e8dcc4', '#9a948a', '#7a5a3e', '#3a5a8a', '#e8dcc4', '#9a3a2e', '#c8a840', '#4a6a3a', '#d8c8a8', '#2a2a2e'];
    const TERR = [AX + 150, AX + 192, AX + 234];
    let hn = 0;
    // ---- The terraces: four houses to a row, both sides of the street
    for (const side of [-1, 1]) TERR.forEach((tx, t) => {
      for (let i = 0; i < 4; i++) {
        hn++;
        const x0 = tx + i * 9, x1 = x0 + 8, xc = x0 + 4, h = laneY(xc);
        const F = side < 0 ? LZ - 4 : LZ + 5, BK = side < 0 ? LZ - 15 : LZ + 16, pave = F - side;
        const wash = washes[(t * 4 + i + (side > 0 ? 3 : 0)) % washes.length];
        for (let z = Math.min(BK, pave); z <= Math.max(BK, pave); z++) for (let x = x0; x <= x1; x++) {
          if (lane.has(x + ',' + z)) continue;
          for (let y = Math.min(heightAt(x, z), h) - 1; y < h - 1; y++) O.set(x, y, z, B.StoneBrick);
          O.set(x, h - 1, z, z === pave ? B.Cobble : B.Planks);
          clearUp(x, z, h, h + 22);
        }
        // Brick below on a stone plinth, a washed storey over it, and on top the loft: glass from wall to wall
        const H = [5, 5, 5];
        for (let k = 0; k < 3; k++) for (let z = Math.min(BK, F); z <= Math.max(BK, F); z++) for (let x = x0; x <= x1; x++) {
          const front = z === F, rear = z === BK, wall = front || rear || x === x0 || x === x1, corner = (x === x0 || x === x1) && (front || rear);
          for (let st = 0; st < H[k]; st++) {
            const y = h + k * 5 + st;
            if (!wall) { if (st === 0 && k > 0) O.set(x, y, z, B.Planks); continue; }
            let id: number;
            if (k === 0) {
              id = st === 0 ? B.Sandstone : corner && st % 2 ? B.Sandstone : B.RedBrick;
              if (front && x === x0 + 2 && st < 3) id = B.Air; // the door
              else if (front && (x === x0 + 5 || x === x0 + 6) && st >= 1 && st <= 2) id = B.Glass;
              else if (rear && x === x0 + 6 && st < 3) id = B.Air; // out to the yard
              else if (st === 4 && !corner) id = B.CarvedStone;
            } else if (k === 1) {
              id = st === 0 ? B.DarkPlanks : corner ? B.DarkPlanks : wash;
              if ((front || rear) && (x === x0 + 2 || x === x0 + 6) && st >= 2 && st <= 3) id = B.Glass;
            } else {
              id = st === 0 || st === 4 || corner ? B.DarkPlanks : wash;
              if ((front || rear) && !corner && st >= 1 && st <= 3) id = (x - x0) % 2 === 0 ? B.DarkPlanks : B.Glass; // the loom loft's lights
            }
            O.set(x, y, z, id);
          }
        }
        s.props.push({ t: 'roof', x: xc + 0.5, y: h + 15, z: (F + BK + 1) / 2, len: 9.2, span: Math.abs(BK - F) + 3, ry: 0, mat: 'red' });
        if (hash2(x0, side, 1361) < 0.4) s.props.push({ t: 'smoke', x: xc + 0.5, y: h + 20, z: (F + BK + 1) / 2 });
        // Every other house has its door open on the loom in the front room; the rest keep theirs to the loft
        const ry = side < 0 ? 0 : Math.PI, inZ = (d: number) => F + side * d + 0.5;
        if (i % 2 === 0) s.props.push({ t: 'loom', x: x0 + 5.5, y: h, z: inZ(4), ry, color: cloths[(hn * 5) % cloths.length] }, { t: 'glow', x: xc + 0.5, y: h + 2.5, z: inZ(4), r: 2.2, color: '#ffc880' });
        s.props.push({ t: 'furn', item: 'chest', x: x0 + 1.5, y: h, z: inZ(9), ry }, { t: 'furn', item: 'shelves', x: x1 - 1.5, y: h, z: inZ(9), ry });
      }
      s.impostor.push({ x: tx + 18, y: laneY(tx + 18) + 9, z: (side < 0 ? LZ - 10 : LZ + 10) + 0.5, w: 36, h: 18, d: 12, color: '#b86a4a' });
    });
    // Lamps along the street, and its name where it leaves Stair Street
    for (let x = AX + 20; x < END; x += 24) {
      let z = LZ + 8;
      while (z > LZ - 14 && !lane.has(x + ',' + z)) z--;
      if (lane.has(x + ',' + z) && !TERR.some((tx) => x >= tx && x <= tx + 35)) s.props.push({ t: 'lantern', x: x + 0.5, y: lane.get(x + ',' + z)!, z: z + 0.5, ry: 0 });
    }
    s.props.push({ t: 'sign', x: AX + 10.5, y: lane.get(AX + 10 + ',' + (LZ + 3)) ?? heightAt(AX + 10, LZ + 3), z: LZ + 3.5, ry: 0, text: 'Loom Street\nThe Weavers and the Cloth Hall\nThe Second Wall came down to make room for them' });

    // ---- The tenter field behind the north row: rows of frames, the new cloth stretched on them to dry true
    {
      const fx0 = AX + 150, fx1 = AX + 269, fz0 = AZ - 300, fz1 = AZ - 281;
      for (let z = fz0; z <= fz1; z++) for (let x = fx0; x <= fx1; x++) { const g = heightAt(x, z); clearUp(x, z, g, g + 14); }
      streets.push([fx0, fz0, fx1, fz1]);
      let k = 0;
      for (const z of [fz0 + 3, fz0 + 8, fz0 + 13]) for (let x = fx0 + 6; x < fx1 - 4; x += 11) {
        k++;
        s.props.push({ t: 'tenter', x: x + 0.5, y: heightAt(x, z), z: z + 0.5, ry: 0, len: 9, color: cloths[(k * 7) % cloths.length] });
      }
      // The tenter-keeper's hut, and the rule
      const hx = fx1 - 6, hz = fz0 - 1, hg = heightAt(hx + 3, hz + 3);
      for (let z = hz; z <= hz + 5; z++) for (let x = hx; x <= hx + 5; x++) {
        const wall = x === hx || x === hx + 5 || z === hz || z === hz + 5;
        for (let y = Math.min(heightAt(x, z), hg) - 1; y < hg - 1; y++) O.set(x, y, z, B.StoneBrick);
        O.set(x, hg - 1, z, B.Planks);
        clearUp(x, z, hg, hg + 8);
        if (wall) for (let st = 0; st < 4; st++) O.set(x, hg + st, z, z === hz + 5 && x === hx + 2 && st < 3 ? B.Air : z === hz + 5 && x === hx + 4 && st === 1 ? B.Glass : (x + z) % 5 === 0 ? B.DarkPlanks : B.Planks);
      }
      s.props.push(
        { t: 'roof', x: hx + 3, y: hg + 4, z: hz + 3, len: 7, span: 7, ry: 0, mat: 'slate' },
        { t: 'woodpile', x: hx - 0.6, y: hg, z: hz + 3, ry: Math.PI / 2, len: 3 },
        { t: 'sign', x: fx0 + 2.5, y: heightAt(fx0 + 2, fz1 + 1), z: fz1 + 1.5, ry: 0, text: 'The Tenter Field\nEvery piece here carries its weaver’s mark\nEvery piece is counted at dusk' },
      );
    }
    // ---- The bleaching green behind the south row: linen laid out on the grass to whiten in the sun, the washing lines
    {
      const gx0 = AX + 152, gx1 = AX + 266, gz0 = AZ - 244, gz1 = AZ - 222;
      for (let z = gz0; z <= gz1; z++) for (let x = gx0; x <= gx1; x++) { const g = heightAt(x, z); clearUp(x, z, g, g + 12); }
      streets.push([gx0, gz0, gx1, gz1]);
      for (const z of [gz0 + 4, gz0 + 9, gz0 + 14, gz0 + 19]) for (let x = gx0 + 4; x < gx1 - 14; x += 18) {
        if (hash2(x, z, 1363) < 0.2) continue;
        const len = 10 + Math.floor(hash2(x, z, 1364) * 4);
        for (let dx = 0; dx < len; dx++) for (const dz of [0, 1]) O.set(x + dx, heightAt(x + dx, z + dz) - 1, z + dz, B.Wool);
      }
      for (let k = 0; k < 4; k++) s.props.push({ t: 'washLine', x: gx0 + 12 + k * 26, y: heightAt(gx0 + 12 + k * 26, gz1), z: gz1 + 0.5, ry: 0, len: 5 });
      s.props.push(
        { t: 'pump', x: gx0 + 2.5, y: heightAt(gx0 + 2, gz0 + 10), z: gz0 + 10.5, ry: Math.PI / 2 },
        { t: 'sign', x: gx1 - 3.5, y: heightAt(gx1 - 4, gz0 + 1), z: gz0 + 1.5, ry: 0, text: 'The Bleaching Green\nLinen whitens here in the sun\nWalk round it. Every year someone walks across it, and every year they pay' },
      );
    }

    // ---- The Cloth Hall at the street's end: an open arcade below where the cloth is sold, the hall above where it is
    // measured and sealed, and over the door the belfry, whose bell opens the market and closes it
    {
      const HC = laneY(END - 1), X0 = AX + 297, X1 = AX + 327, Z0 = AZ - 276, Z1 = AZ - 248, ZC = LZ;
      ambryLevel(s, isStreet, END - 2, Z0, X1 + 2, Z1, HC, (x, z) => x < X0 ? ((x + z) % 7 === 0 ? B.Granite : B.Flagstone) : (x + z) % 2 ? B.Flagstone : B.Terrazzo);
      // (the street's own last cells, over the terrace's edge)
      for (const [k, y] of lane) { const [x, z] = k.split(',').map(Number); if (x >= END - 3) { O.set(x, y - 1, z, B.Flagstone); clearUp(x, z, y, y + 10); } }
      const pier = (u: number) => u % 4 === 0;
      for (let z = Z0; z <= Z1; z++) for (let x = X0; x <= X1; x++) {
        const wall = x === X0 || x === X1 || z === Z0 || z === Z1, corner = (x === X0 || x === X1) && (z === Z0 || z === Z1);
        const inner = !wall && (x - X0) % 8 === 0 && (z - Z0) % 7 === 0;
        if (inner) for (let st = 0; st < 7; st++) O.set(x, HC + st, z, st === 6 ? B.CarvedStone : B.StoneBrick);
        if (!wall) { O.set(x, HC + 7, z, (x - X0) % 4 === 0 ? B.DarkPlanks : B.Planks); continue; }
        const u = x === X0 || x === X1 ? z - Z0 : x - X0, near = Math.min(u % 4, 4 - (u % 4));
        for (let st = 0; st < 18; st++) {
          let id: number;
          if (st < 7) {
            if (corner || pier(u)) id = st === 0 ? B.Granite : B.Sandstone;
            else if (st === 6) id = B.CarvedStone;
            else if (st === 5 && near === 1) id = B.Sandstone; // the arch's shoulders
            else id = B.Air;
          } else {
            id = corner ? B.Sandstone : st === 7 || st === 17 ? B.CarvedStone : (st - 7) % 5 === 4 ? B.Sandstone : B.RedBrick;
            if (!corner && u % 4 === 2 && st >= 9 && st <= 14) id = B.Glass;
          }
          O.set(x, HC + st, z, id);
        }
      }
      // The belfry over the west front: through its foot the way in, the bells' stage open on four sides, a tiled spire
      const BX0 = X0 - 4, BX1 = X0 + 4, BZ0 = ZC - 4, BZ1 = ZC + 4, TOP = 36;
      for (let z = BZ0; z <= BZ1; z++) for (let x = BX0; x <= BX1; x++) {
        const rim = x === BX0 || x === BX1 || z === BZ0 || z === BZ1, corner = (x === BX0 || x === BX1) && (z === BZ0 || z === BZ1);
        if (!rim) { for (const st of [7, 17, 27]) O.set(x, HC + st, z, B.Planks); continue; }
        const u = x === BX0 || x === BX1 ? z - BZ0 : x - BX0;
        for (let st = 0; st < TOP; st++) {
          let id: number = corner ? (st % 3 === 0 ? B.CarvedStone : B.Sandstone) : (st % 6 === 5 ? B.Sandstone : B.RedBrick);
          if ((x === BX0 || x === BX1) && Math.abs(z - ZC) <= 1 && st < 6) id = st === 5 && z !== ZC ? B.Sandstone : B.Air; // the passage
          else if (!corner && Math.abs(u - 4) <= 1 && st >= 28 && st <= 33) id = st === 33 && u !== 4 ? B.Sandstone : B.Air; // the bells' stage
          else if (!corner && u === 4 && st >= 12 && st <= 15) id = B.Glass;
          else if (st === TOP - 1 || st === 27) id = B.CarvedStone;
          O.set(x, HC + st, z, id);
        }
        clearUp(x, z, HC + TOP, HC + TOP + 12);
      }
      for (let k = 0; k < 5; k++) for (let z = BZ0 + k; z <= BZ1 - k; z++) for (let x = BX0 + k; x <= BX1 - k; x++) {
        if (k < 4 && x !== BX0 + k && x !== BX1 - k && z !== BZ0 + k && z !== BZ1 - k) continue;
        O.set(x, HC + TOP + k, z, B.TerraOrange);
      }
      O.set(BX0 + 4, HC + TOP + 5, ZC, B.Brass); O.set(BX0 + 4, HC + TOP + 6, ZC, B.Brass);
      s.props.push(
        { t: 'roof', x: (X0 + X1 + 1) / 2, y: HC + 18, z: (Z0 + Z1 + 1) / 2, len: Z1 - Z0 + 3, span: X1 - X0 + 3, ry: Math.PI / 2, mat: 'red' },
        { t: 'banner', x: BX0 - 0.35, y: HC + 22, z: ZC - 1.5, ry: -Math.PI / 2, kind: 'guild:Weavers of Ambry' }, { t: 'banner', x: BX0 - 0.35, y: HC + 22, z: ZC + 2.5, ry: -Math.PI / 2, kind: 'guild:Weavers of Ambry' },
        { t: 'sign', x: BX0 - 2.5, y: HC, z: BZ1 + 1.5, ry: -Math.PI / 2, text: 'The Cloth Hall\nEvery bolt woven in Ambry is measured and sealed here\nA bolt without the seal is a bolt you were cheated on' },
        { t: 'glow', x: BX0 + 4.5, y: HC + 30, z: ZC + 0.5, r: 3, color: '#ffd08a' },
        { t: 'wallLantern', x: BX0 - 0.1, y: HC + 4, z: ZC - 1.5, ry: -Math.PI / 2 }, { t: 'wallLantern', x: BX0 - 0.1, y: HC + 4, z: ZC + 2.5, ry: -Math.PI / 2 },
        { t: 'pump', x: END + 6.5, y: HC, z: AZ - 270.5, ry: 0 },
      );
      // The cloth market under the arcade: stalls of bolts in every colour the Dyers make, the measuring tables
      let k = 0;
      for (let x = X0 + 9; x < X1 - 3; x += 6) for (const z of [Z0 + 3, Z1 - 3]) {
        k++;
        s.props.push({ t: 'stall', x: x + 0.5, y: HC, z: z + 0.5, ry: z < ZC ? 0 : Math.PI, color: cloths[(k * 5) % cloths.length] });
      }
      for (let x = X0 + 10; x < X1 - 4; x += 8) s.props.push({ t: 'furn', item: 'table', x: x + 0.5, y: HC, z: ZC + 0.5, ry: 0 }, { t: 'crate', x: x + 2.5, y: HC, z: ZC + 2.5 });
      for (let x = X0 + 6; x < X1; x += 8) s.props.push({ t: 'glow', x: x + 0.5, y: HC + 5, z: ZC + 0.5, r: 3, color: '#ffc880' });
      s.impostor.push({ x: (X0 + X1 + 1) / 2, y: HC + 10, z: (Z0 + Z1 + 1) / 2, w: X1 - X0 + 1, h: 20, d: Z1 - Z0 + 1, color: '#b86a4a' });
      s.impostor.push({ x: BX0 + 4.5, y: HC + (TOP + 8) / 2, z: ZC + 0.5, w: 9, h: TOP + 8, d: 9, color: '#b8704a', cone: true });
    }
  }

  /** Morrow's named places (world/morrow.ts): its cities, towns and landmarks. */
  function morrowNamed(): Named[] {
    // Callis: the river's channel through it and the harbour basin are levelled below the sea after the city
    const callisFlats: Flatten[] = [];
    for (let x = CALLIS.x - 214; x <= CALLIS_QUAY_X; x += 10) callisFlats.push({ x, z: CALLIS_RIVER_Z, r0: 7, r1: 8, h: SEA - 3 });
    for (let z = CALLIS.z - 190; z <= CALLIS.z + 220; z += 30) callisFlats.push({ x: CALLIS_QUAY_X + 37, z, r0: 36, r1: 38, h: SEA - 4 });
    return [
      { id: 'callis', name: 'Callis', x: CALLIS.x, z: CALLIS.z, r0: 205, r1: 250, h: SEA + 6, flats: callisFlats, build: (s, b) => buildCallis(s, b, extra) },
      // Inns and lodgings in Morrow (data/lodgings.ts), after the towns they stand in
      ...LODGINGS.filter((L) => landOf(L) === 'morrow').map((L): Named => ({ id: L.id, name: L.name, x: L.x, z: L.z, r0: 0, r1: 0, build: (s) => buildLodging(s, L) })),
      { id: 'saltpenny', name: 'Saltpenny Key', x: SALTPENNY.x, z: SALTPENNY.z, r0: 118, r1: 150, h: SALT_FLOOR, build: (s, b) => buildSaltpenny(s, b) },
      { id: 'bight', name: 'Wreckers\' Bight', x: BIGHT.x, z: BIGHT.z, r0: 16, r1: 26, build: (s, b) => buildBight(s, b) },
      { id: 'coldharbour', name: 'Cold Harbour', x: COLD_HARBOUR.x, z: COLD_HARBOUR.z, r0: 26, r1: 42, h: SEA + 2, build: (s, b) => buildColdHarbour(s, b) },
      { id: 'hollowfell', name: 'Hollow Fell', x: HOLLOW_FELL.x, z: HOLLOW_FELL.z, r0: 0, r1: 0, build: (s) => buildHollowFell(s) },
      { id: 'kingsbarrow', name: 'Kingsbarrow', x: KINGSBARROW.x, z: KINGSBARROW.z, r0: 92, r1: 122, h: KB_FLOOR, build: (s, b) => buildKingsbarrow(s, b) },
      { id: 'gd-kingsbarrow', name: 'Kingsbarrow: the king\'s barrow', x: KB_HALLS.x + 56, z: KB_HALLS.z, r0: 0, r1: 0, under: true, build: (s) => buildKingsHalls(s) },
      // The Winding House (data/dungeons.ts gd-winding): its door in the hillside south-west of Liftwick, its halls far under
      { id: 'wh-door', name: 'The Winding House', x: WH_DOOR.x, z: WH_DOOR.z, r0: 7, r1: 14, h: 52, build: (s, b) => buildWindingDoor(s, b) },
      { id: 'delve-hollow', name: 'Honeyjaw\'s Hollow', x: 7247, z: 1443, r0: 20, r1: 30, build: (s, b) => buildUnderworks(s, b, 'hollow') },
      { id: 'delve-liftgallery', name: 'The Lift Galleries', x: 7655, z: 302, r0: 20, r1: 30, build: (s, b) => buildUnderworks(s, b, 'liftgallery') },
      { id: 'delve-pumphouse', name: 'The Drowned Pump House', x: 7400, z: 2400, r0: 20, r1: 30, build: (s, b) => buildUnderworks(s, b, 'pumphouse') },
      { id: 'delve-reavers', name: 'The Reaver Cistern', x: 7650, z: -120, r0: 20, r1: 30, build: (s, b) => buildUnderworks(s, b, 'reavers') },
      { id: 'delve-tallycut', name: 'The Tally Cut', x: 8300, z: -900, r0: 20, r1: 30, build: (s, b) => buildUnderworks(s, b, 'tallycut') },
      { id: 'delve-grotto', name: 'The Wreckers\' Grotto', x: 5060, z: 3300, r0: 20, r1: 30, build: (s, b) => buildUnderworks(s, b, 'wreckgrotto') },
      { id: 'delve-runners', name: 'The Runners\' Hold', x: 8780, z: 865, r0: 20, r1: 30, build: (s, b) => buildUnderworks(s, b, 'runnershold') },
      { id: 'delve-foldbarrow', name: 'Fold Barrow', x: 6906, z: -1536, r0: 20, r1: 30, build: (s, b) => buildUnderworks(s, b, 'foldbarrow') },
      { id: 'gd-winding', name: 'The Winding House: the winding halls', x: WH_HALLS.x + 54, z: WH_HALLS.z - 10, r0: 0, r1: 0, under: true, build: (s) => buildWindingHalls(s) },
      { id: 'reedwater', name: 'Reedwater', x: TOWNS.reedwater.x, z: TOWNS.reedwater.z, r0: 0, r1: 0, build: (s) => buildReedwater(s) },
      { id: 'branchley', name: 'Branchley', x: TOWNS.branchley.x, z: TOWNS.branchley.z, r0: 44, r1: 64, h: 22, build: (s, b) => buildBranchley(s, b) },
      { id: 'cala', name: 'Cala Roja', x: TOWNS.cala.x, z: TOWNS.cala.z, r0: 36, r1: 52, h: SEA + 3, flats: [{ x: TOWNS.cala.x + 52, z: TOWNS.cala.z, r0: 18, r1: 22, h: SEA - 3 }], build: (s, b) => buildCala(s, b) },
      // The racecourse in the Amberwold (data/races.ts, game/Races.ts)
      { id: 'downs', name: 'Amberwold Downs', x: DOWNS.x, z: DOWNS.z, r0: 82, r1: 110, h: SEA + 3, build: (s, b) => buildDowns(s, b) },
      { id: 'slabs', name: 'The hanging slabs', x: MORROW_OX + 1466, z: 404, r0: 0, r1: 0, build: (s) => buildSlabs(s) },
      // The Tolbooth's cells under Callis (data/justice.ts)
      ...GAOLS.filter((g) => landOf(g) === 'morrow').map((g): Named => ({ id: g.id, name: 'The Tolbooth', x: g.x, z: g.z, r0: 0, r1: 0, under: true, build: (s) => buildGaol(s, g) })),
      { id: 'liftwick', name: 'Liftwick', x: TOWNS.liftwick.x, z: TOWNS.liftwick.z, r0: 34, r1: 48, h: 45, build: (s, b) => buildLiftwick(s, b) },
      { id: 'tenwells', name: 'Tenwells', x: TOWNS.tenwells.x, z: TOWNS.tenwells.z, r0: 40, r1: 56, h: 24, build: (s, b) => buildTenwells(s, b) },
      { id: 'fellside', name: 'Fellside', x: TOWNS.fellside.x, z: TOWNS.fellside.z, r0: 28, r1: 42, h: 25, build: (s, b) => buildFellside(s, b) },
      // Viking City and its isles (docs/VIKING_CITY.md): the old town on Harbour Isle, the Strand, the bridges, Sund's Holm
      { id: 'vikingcity', name: 'Viking City', x: VIKING.harbour.x, z: VIKING.harbour.z, r0: 110, r1: 125, h: VIKING.floor, build: (s, b) => buildVikingCity(s, b) },
      { id: 'strand', name: 'The Strand', x: VIKING.strand.x, z: (VIKING.strand.z0 + VIKING.strand.z1) / 2, r0: 0, r1: 0, h: VIKING.floor,
        flats: Array.from({ length: 13 }, (_, i) => ({ x: VIKING.strand.x - 7, z: VIKING.strand.z0 + 60 + i * 50, r0: 50, r1: 60, h: VIKING.floor })), build: (s) => buildStrand(s, VIKING.floor) },
      { id: 'vk-bridges', name: 'The bay bridges', x: VIKING.harbour.x + 200, z: (VK_SPOTS.oar + VK_SPOTS.shield) / 2, r0: 0, r1: 0, build: (s) => buildVikingBridges(s, VIKING.floor) },
      { id: 'coldkey', name: 'Cold Key', x: 10420, z: 690, r0: 18, r1: 26, h: VIKING.floor + 5, build: (s, b) => buildColdKey(s, b) },
      { id: 'gullrock', name: 'Gull Rock', x: 10390, z: 1830, r0: 5, r1: 9, h: VIKING.floor + 11, build: (s, b) => buildGullLight(s, b) },
      { id: 'mangroves', name: 'The Mangroves', x: 9683, z: 1691, r0: 0, r1: 0, build: (s) => buildMangroves(s, VIKING.floor) },
      { id: 'wreckbar', name: 'The Wreck Bar', x: 10460, z: 1300, r0: 0, r1: 0, build: (s) => buildWreckBar(s) },
      // The Ship Howe: the first jarl's ship under its mound, on the isle's quiet north end (data/rooms.ts, data/champions.ts)
      { id: 'delve-shiphowe', name: 'The Ship Howe', x: VIKING.harbour.x, z: VIKING.harbour.z - 215, r0: 20, r1: 30, build: (s, b) => buildUnderworks(s, b, 'shiphowe') },
      { id: 'holm', name: "Sund's Holm", x: VK_SPOTS.holm.x, z: VK_SPOTS.holm.z, r0: 22, r1: 28, h: VIKING.floor, build: (s, b) => buildHolm(s, b) },
      { id: 'conch', name: 'Conch Key', x: TOWNS.conch.x, z: TOWNS.conch.z, r0: 20, r1: 32, h: SEA + 2, build: (s, b) => buildConch(s, b) },
      { id: 'northgate', name: 'Northgate', x: NORTHGATE_TOWN.x, z: NORTHGATE_TOWN.z, r0: 84, r1: 104, h: 28, build: (s, b) => buildNorthgate(s, b) },
    ];
  }

  function rect(s: Site, x0: number, z0: number, x1: number, z1: number) { s.rects.push([Math.floor(x0), Math.floor(z0), Math.ceil(x1), Math.ceil(z1)]); }
  function clearUp(x: number, z: number, from: number, to = from + 14) { for (let y = from; y < Math.min(SY, to); y++) O.set(x, y, z, B.Air); }
  function foundation(x: number, z: number, base: number, id: number = B.Cobble) {
    for (let y = Math.min(heightAt(x, z), base) - 1; y < base; y++) O.set(x, y, z, id);
  }

  function house(s: Site, x0: number, z0: number, w: number, d: number, floors: number, base: number, roof: PropDesc['mat'], door: 'n' | 's' | 'e' | 'w', opts: HouseOpts = {}) {
    houseInto(O, s, x0, z0, w, d, floors, base, roof, door, { ...opts, wall: townWall(s, x0, z0, opts) });
  }

  /**
   * What a town builds its houses of, so no two streets are the same house over and over: plaster
   * washed in the town's colours (a port's blues and pinks, the capital's ochre), and among the stone
   * the capital's honey sandstone and brick, and the Works' company brick. Morrow's white stone, the
   * chapels and the banks keep what they were given.
   */
  function townWall(s: Site, x0: number, z0: number, o: HouseOpts): number | undefined {
    if (o.front === 'white' || o.role === 'chapel' || o.role === 'bank') return o.wall;
    const id = s.id, h = hash2(Math.floor(x0), Math.floor(z0), 141);
    const port = id.startsWith('gullmouth') || id === 'coldharbour' || id === 'bight' || id === 'conch' || id === 'stair';
    const works = id.startsWith('harrowgate') || id === 'tenwells' || id === 'northgate' || id === 'brasswick';
    const capital = id.startsWith('ansbury') || id.startsWith('aldermere');
    if (o.wall === undefined || o.wall === B.Plaster) {
      const wash = port ? [B.Plaster, B.BluePlaster, B.RosePlaster, B.OchrePlaster, B.BluePlaster, B.Plaster]
        : capital ? [B.Plaster, B.Plaster, B.OchrePlaster, B.Plaster, B.RosePlaster, B.Plaster, B.OchrePlaster]
          : works ? [B.Plaster, B.Plaster, B.OchrePlaster]
            : [B.Plaster, B.Plaster, B.Plaster, B.OchrePlaster, B.Plaster, B.RosePlaster, B.Plaster, B.BluePlaster];
      return wash[Math.floor(h * wash.length)];
    }
    if (o.wall === B.StoneBrick) {
      if (works && h < 0.6) return B.RedBrick;
      if (capital && h < 0.25) return B.Sandstone;
      if (capital && h < 0.45) return B.RedBrick;
      if (!port && h < 0.12) return B.Sandstone;
    }
    return o.wall;
  }

  function tower(s: Site, cx: number, cz: number, size: number, height: number, base: number, mat: number, opts: { hollow?: boolean; broken?: boolean; crenel?: boolean; door?: 'n' | 's' | 'e' | 'w'; trim?: number } = {}) {
    const h0 = Math.floor(size / 2);
    rect(s, cx - h0 - 1, cz - h0 - 1, cx + h0 + 1, cz + h0 + 1);
    for (let z = cz - h0; z <= cz + h0; z++) for (let x = cx - h0; x <= cx + h0; x++) {
      foundation(x, z, base, mat);
      clearUp(x, z, base, base + height + 4);
      const shell = Math.abs(x - cx) === h0 || Math.abs(z - cz) === h0;
      const corner = Math.abs(x - cx) === h0 && Math.abs(z - cz) === h0;
      const topY = opts.broken ? base + height - Math.floor(hash2(x, z, 61) * 6) : base + height;
      for (let y = base; y < topY; y++) {
        if (!shell && opts.hollow) { if (y === base + height - 1) O.set(x, y, z, B.Planks); continue; }
        let id = mat;
        if (opts.trim && (y - base) % 6 === 5) id = opts.trim;
        if (shell && !corner && (y - base) % 6 === 3 && (x - cx + z - cz) % 2 === 0) id = B.Window;
        O.set(x, y, z, shell || !opts.hollow ? id : B.Air);
      }
      if (opts.crenel && shell && (x + z) % 2 === 0) O.set(x, base + height, z, mat);
    }
    if (opts.door) {
      const dx = opts.door === 'e' ? h0 : opts.door === 'w' ? -h0 : 0, dz = opts.door === 's' ? h0 : opts.door === 'n' ? -h0 : 0;
      const walkIn = !!opts.hollow;
      O.set(cx + dx, base, cz + dz, walkIn ? B.Air : B.Barrier); O.set(cx + dx, base + 1, cz + dz, walkIn ? B.Air : B.Barrier);
      if (walkIn) O.set(cx + dx, base + 2, cz + dz, B.Cobble);
      const ry = opts.door === 'n' ? Math.PI : opts.door === 's' ? 0 : opts.door === 'e' ? Math.PI / 2 : -Math.PI / 2;
      if (walkIn) {
        // The leaf stands open against the jamb, inside
        const nx = Math.sign(dx), nz = Math.sign(dz), tx = -nz, tz = nx;
        s.props.push({ t: 'furn', item: 'doorOpen', x: cx + dx + 0.5 + tx * 0.42 - nx * 0.5, y: base, z: cz + dz + 0.5 + tz * 0.42 - nz * 0.5, ry: Math.atan2(nx, nz), swing: true, doorKind: 'studded' });
      } else s.props.push({ t: 'door', x: cx + dx + 0.5 + Math.sign(dx) * 0.52, y: base, z: cz + dz + 0.5 + Math.sign(dz) * 0.52, ry });
    }
  }

  function wallLine(s: Site, x0: number, z0: number, x1: number, z1: number, base: number, height: number, mat: number, gaps: [number, number][] = []) {
    const dx = Math.sign(x1 - x0), dz = Math.sign(z1 - z0);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0));
    rect(s, Math.min(x0, x1) - 2, Math.min(z0, z1) - 2, Math.max(x0, x1) + 2, Math.max(z0, z1) + 2);
    for (let i = 0; i <= n; i++) {
      const x = x0 + dx * i, z = z0 + dz * i;
      const along = dx ? x : z;
      if (gaps.some(([a, b]) => along >= a && along <= b)) continue;
      for (let t = -1; t <= 1; t++) {
        const wx = x + (dz ? t : 0), wz = z + (dx ? t : 0);
        const g = heightAt(wx, wz);
        for (let y = Math.min(g, base) - 1; y < base + height; y++) O.set(wx, y, wz, (y + i) % 9 === 0 ? B.MossyStone : mat);
        clearUp(wx, wz, base + height, base + height + 6);
        if (t === -1 || t === 1) { if (i % 2 === 0) O.set(wx, base + height, wz, mat); }
      }
    }
  }

  /**
   * A post-and-rail fence from (x0, z0) to (x1, z1), in runs of up to six blocks so it follows the
   * ground, with an invisible barrier two blocks high under it: the player steps up one block on
   * their own, so a single block would be climbed straight over.
   */
  function fence(s: Site, x0: number, z0: number, x1: number, z1: number) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    if (len < 0.5) return;
    // Where a road crosses the line the fence stops either side of it, like a field gate left open
    const onRoad = (t: number) => { const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; return !(x < GW + 40 && z < GW + 40) && roadDist(x, z) < 2.2; };
    const n = Math.ceil(len * 2);
    if ([...Array(n + 1).keys()].some((i) => onRoad(i / n))) {
      let from: number | null = null;
      for (let i = 0; i <= n; i++) {
        const t = i / n, road = onRoad(t);
        if (!road && from === null) from = t;
        if ((road || i === n) && from !== null) {
          const to = road ? (i - 1) / n : t;
          if (to - from > 0.5 / len) fence(s, x0 + (x1 - x0) * from, z0 + (z1 - z0) * from, x0 + (x1 - x0) * to, z0 + (z1 - z0) * to);
          from = null;
        }
      }
      return;
    }
    const runs = Math.max(1, Math.ceil(len / 6));
    const ry = -Math.atan2(z1 - z0, x1 - x0);
    for (let r = 0; r < runs; r++) {
      const t0 = r / runs, t1 = (r + 1) / runs;
      const mx = x0 + (x1 - x0) * (t0 + t1) / 2, mz = z0 + (z1 - z0) * (t0 + t1) / 2;
      s.props.push({ t: 'fence', x: mx, y: heightAt(Math.floor(mx), Math.floor(mz)), z: mz, len: len / runs, ry });
    }
    const steps = Math.ceil(len * 3);
    const done = new Set<string>();
    // (sampled a hair inside each end: a fence ending on a cell's edge leaves the gap beyond it open)
    const e = Math.min(0.02, len / 4) / len;
    for (let i = 0; i <= steps; i++) {
      const t = e + (i / steps) * (1 - 2 * e);
      const x = Math.floor(x0 + (x1 - x0) * t), z = Math.floor(z0 + (z1 - z0) * t);
      if (done.has(x + ',' + z)) continue;
      done.add(x + ',' + z);
      const g = heightAt(x, z);
      O.set(x, g, z, B.Barrier); // one block high: a fence is jumped, not walked over (see Player)
    }
  }
  function street(x0: number, z0: number, x1: number, z1: number) {
    streetHook?.(x0, z0, x1, z1, 'street');
    streets.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      const g = heightAt(x, z);
      // Cobbles, a dressed sett here and there and moss in the worn places (no pattern: a pattern repeats)
      const hh = hash2(x, z, 3);
      O.set(x, g - 1, z, hh < 0.1 ? B.MossyCobble : hh > 0.93 ? B.StoneBrick : hh > 0.9 ? B.Flagstone : B.Cobble);
      clearUp(x, z, g, g + 8);
    }
  }

  // ---------------------------------------------------------------- Ansbury
  // ---------------------------------------------------------------- Shared detail helpers
  /** Paved ground: cobbles with dressed stone in a pattern, worn patches of moss. */
  function pave(x0: number, z0: number, x1: number, z1: number, base: number, style: 'cobble' | 'flag' | 'yard' = 'cobble') {
    streetHook?.(x0, z0, x1, z1, style);
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      foundation(x, z, base);
      const h = hash2(x, z, 7);
      // A square's flags, laid in panels framed by dressed stone bands
      const id = style === 'flag' ? (h < 0.05 ? B.MossyCobble : (x - x0) % 7 === 3 || (z - z0) % 7 === 3 ? B.StoneBrick : B.Flagstone)
        : style === 'yard' ? (h < 0.55 ? B.Path : h < 0.8 ? B.Gravel : B.Cobble)
          : (x + z) % 5 === 0 ? B.StoneBrick : h < 0.1 ? B.MossyCobble : B.Cobble;
      O.set(x, base - 1, z, id);
      clearUp(x, z, base, base + 10);
    }
  }
  /** A planted oak: a trunk and a rounded crown, for squares and gardens where wild trees are kept out. */
  function plantTree(x: number, z: number, base: number, size = 1) {
    const trunk = 4 + Math.round(size * 2);
    for (let y = base; y < base + trunk; y++) O.set(x, y, z, B.OakLog);
    const r = 2.2 + size;
    for (let dy = -1; dy <= Math.ceil(r); dy++) for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dz * 1.05, dy * 1.3);
      if (d < r && hash2(x + dx * 3 + dy, z + dz, 33) > 0.08) {
        const yy = base + trunk - 1 + dy;
        if (dx === 0 && dz === 0 && yy < base + trunk) continue;
        O.set(x + dx, yy, z + dz, B.OakLeaves);
      }
    }
  }
  // ---------------------------------------------------------------- Outskirts
  /**
   * The land round a town, so it doesn't stop dead at its edge the way a Daggerfall town does:
   * houses strung along the roads out of it, strip fields and orchards, market gardens, hay and
   * woodpiles, a windmill on the rise, a gallows by the road, and the churchyard with its chapel.
   * Each piece goes where the ground is dry and fairly level, off the roads, and clear of everything
   * already built. It's its own site, so it loads with the land round the town.
   */
  interface Outskirts {
    id: string; name: string;
    /** The town's own extent: nothing of the outskirts goes inside it, or within `gap` of it. */
    box: [number, number, number, number];
    gap: number; reach: number;
    ribbon: number; fields: number; orchards: number; gardens: number;
    mill: boolean; gallows: boolean; churchyard: boolean;
    roof: PropDesc['mat']; wall: number;
    /** Highland fields are walled in dry stone, not fenced. */
    stone?: boolean;
  }
  function buildOutskirts(o: Outskirts): void {
    const [bx0, bz0, bx1, bz1] = o.box;
    const cx = (bx0 + bx1) / 2, cz = (bz0 + bz1) / 2;
    const s: Site = { id: 'out-' + o.id, name: '', region: regionAt(cx, cz).a, x: cx, z: cz, r: 160, named: false, props: [], rects: [], impostor: [] };
    sites.push(s);
    // How far a point is outside the town's box (0 inside it)
    const out = (x: number, z: number) => Math.max(bx0 - x, x - bx1, bz0 - z, z - bz1, 0);
    const nearRects = sites.flatMap((t) => t.rects).filter((r) => r[2] > bx0 - o.reach - 40 && r[0] < bx1 + o.reach + 40 && r[3] > bz0 - o.reach - 40 && r[1] < bz1 + o.reach + 40);
    const taken = (x0: number, z0: number, x1: number, z1: number) => [...nearRects, ...s.rects].some((r) => x0 <= r[2] && x1 >= r[0] && z0 <= r[3] && z1 >= r[1]);
    /** Dry, within `rise` of level, `road` blocks off any road, clear of rivers and of everything built. */
    const fits = (x0: number, z0: number, x1: number, z1: number, road = 4, rise = 2) => {
      if (taken(x0 - 1, z0 - 1, x1 + 1, z1 + 1)) return false;
      let lo = Infinity, hi = -Infinity;
      for (let x = x0; x <= x1; x += 2) for (let z = z0; z <= z1; z += 2) {
        const h = heightAt(x, z);
        if (h <= SEA + 1 || roadDist(x, z) < road || riverDist(x, z) < 4 || lakeDist(x, z) < 4) return false;
        lo = Math.min(lo, h); hi = Math.max(hi, h);
      }
      return hi - lo <= rise;
    };
    // Candidate spots round the ring, in an order of their own (not a sweep, so pieces spread out)
    const ring = (lo: number, hi: number, step: number, salt: number): [number, number][] => {
      const c: [number, number, number][] = [];
      for (let x = Math.floor(bx0 - hi); x <= bx1 + hi; x += step) for (let z = Math.floor(bz0 - hi); z <= bz1 + hi; z += step) {
        const d = out(x, z);
        if (d >= lo && d <= hi) c.push([x, z, hash2(x, z, salt)]);
      }
      return c.sort((a, b) => a[2] - b[2]).map(([x, z]) => [x, z]);
    };
    const doorTo = (dx: number, dz: number): 'n' | 's' | 'e' | 'w' => (Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'e' : 'w') : dz > 0 ? 's' : 'n');
    const roofs: PropDesc['mat'][] = [o.roof, o.roof, 'thatch', o.roof === 'slate' ? 'slate' : 'red'];

    // Houses along the roads out of town, a little back from the verge, their doors to the road
    let ribbon = 0;
    const ribbonOn = new Map<number, number>();
    for (const [ri, road] of WORLD_ROADS.entries()) {
      let since = 99;
      for (let i = 0; i + 1 < road.length; i++) {
        const [ax, az] = road[i], [bx, bz] = road[i + 1];
        const len = Math.hypot(bx - ax, bz - az);
        if (len < 0.5) continue;
        const ux = (bx - ax) / len, uz = (bz - az) / len;
        for (let t = 0; t < len; t += 1) {
          since++;
          const px = ax + ux * t, pz = az + uz * t, d = out(px, pz);
          if (d < o.gap || d > o.gap + 14 * o.ribbon || since < 13 || (ribbonOn.get(ri) ?? 0) >= o.ribbon * 2) continue;
          for (const side of [1, -1]) {
            const hx = Math.round(px - uz * side * 9.5), hz = Math.round(pz + ux * side * 9.5);
            const w = 7 + (hash2(hx, hz, 401) < 0.4 ? 1 : 0), dd = 6;
            const x0 = hx - Math.floor(w / 2), z0 = hz - 3;
            if (!fits(x0, z0, x0 + w - 1, z0 + dd - 1, 3.5)) continue;
            const door = doorTo(uz * side, -ux * side);
            house(s, x0, z0, w, dd, hash2(hx, hz, 402) < 0.3 ? 2 : 1, Math.floor(heightAt(hx, hz)), roofs[Math.floor(hash2(hx, hz, 403) * roofs.length)], door, { wall: hash2(hx, hz, 404) < 0.6 ? o.wall : B.Plaster });
            // A woodpile or a cart by the house, on the side away from the door
            const bxw = hx + (door === 'e' ? -w / 2 - 1.5 : door === 'w' ? w / 2 + 1.5 : 0), bzw = hz + (door === 's' ? -4.5 : door === 'n' ? 4.5 : 0);
            if (hash2(hx, hz, 405) < 0.5 && !taken(Math.floor(bxw) - 1, Math.floor(bzw) - 1, Math.floor(bxw) + 1, Math.floor(bzw) + 1)) {
              logStack(Math.floor(bxw), Math.floor(bzw), 3, 2, door === 'n' || door === 's');
              rect(s, Math.floor(bxw) - 1, Math.floor(bzw) - 1, Math.floor(bxw) + 3, Math.floor(bzw) + 3);
            }
            ribbon++; ribbonOn.set(ri, (ribbonOn.get(ri) ?? 0) + 1); since = 0;
            break;
          }
        }
      }
    }

    // Strip fields: furrowed, a headland path every fifth row, fenced (or walled) with a gate gap
    const field = (x0: number, z0: number, x1: number, z1: number) => {
      for (let z = z0 + 1; z < z1; z++) for (let x = x0 + 1; x < x1; x++) {
        const g = heightAt(x, z);
        clearUp(x, z, g, g + 6);
        O.set(x, g - 1, z, (z - z0) % 5 === 0 ? B.Path : B.Farmland);
      }
      const gx = Math.round((x0 + x1) / 2);
      if (o.stone) { drystone(x0, z0, x1, z0, [[gx, z0]]); drystone(x0, z1, x1, z1); drystone(x0, z0, x0, z1); drystone(x1, z0, x1, z1); }
      else { fence(s, x0, z0, gx - 1, z0); fence(s, gx + 1, z0, x1, z0); fence(s, x0, z1, x1, z1); fence(s, x0, z0, x0, z1); fence(s, x1, z0, x1, z1); }
      rect(s, x0, z0, x1, z1);
      // Hay at the corner by the gate, now and then
      if (hash2(x0, z0, 410) < 0.5 && !taken(x1 + 1, z0 - 3, x1 + 3, z0 - 1)) { haystack(x1 + 1, z0 - 3, 2 + Math.floor(hash2(x0, z0, 411) * 2)); rect(s, x1 + 1, z0 - 3, x1 + 3, z0 - 1); }
    };
    let fields = 0;
    for (const [x, z] of ring(o.gap + 10, o.reach, 7, 412)) {
      if (fields >= o.fields) break;
      const w = 14 + Math.floor(hash2(x, z, 413) * 10), d = 10 + Math.floor(hash2(x, z, 414) * 7);
      if (!fits(x, z, x + w, z + d, 5, 3)) continue;
      field(x, z, x + w, z + d); fields++;
    }
    // Orchards: rows of small apple trees in a fence
    let orchards = 0;
    for (const [x, z] of ring(o.gap + 6, o.reach - 10, 7, 415)) {
      if (orchards >= o.orchards) break;
      if (!fits(x, z, x + 13, z + 13, 5, 2)) continue;
      fence(s, x, z, x + 13, z); fence(s, x, z + 13, x + 13, z + 13); fence(s, x, z, x, z + 6); fence(s, x, z + 8, x, z + 13); fence(s, x + 13, z, x + 13, z + 13);
      for (let tx = x + 2; tx <= x + 11; tx += 4) for (let tz = z + 2; tz <= z + 11; tz += 4) plantTree(tx, tz, heightAt(tx, tz), 0.15);
      rect(s, x, z, x + 13, z + 13); orchards++;
    }
    // Market gardens close in: small beds and a barrow's worth of crates
    let gardens = 0;
    for (const [x, z] of ring(o.gap, o.gap + 18, 5, 416)) {
      if (gardens >= o.gardens) break;
      if (!fits(x, z, x + 7, z + 5, 4, 1)) continue;
      for (let gz = z + 1; gz < z + 5; gz++) for (let gx = x + 1; gx < x + 7; gx++) { const g = heightAt(gx, gz); clearUp(gx, gz, g, g + 4); O.set(gx, g - 1, gz, gz === z + 3 ? B.Path : B.Farmland); }
      fence(s, x, z, x + 7, z); fence(s, x, z + 5, x + 7, z + 5); fence(s, x, z, x, z + 5); fence(s, x + 7, z, x + 7, z + 2);
      s.props.push({ t: 'crate', x: x + 8.5, y: heightAt(x + 8, z + 4), z: z + 4.5 });
      rect(s, x, z, x + 9, z + 5); gardens++;
    }

    // A windmill on the highest dry ground going
    if (o.mill) {
      let best: [number, number] | null = null, bh = -Infinity;
      for (const [x, z] of ring(o.gap + 14, o.reach, 6, 417)) {
        if (!fits(x - 5, z - 5, x + 5, z + 5, 6, 2)) continue;
        const h = heightAt(x, z);
        if (h > bh) { bh = h; best = [x, z]; }
      }
      if (best) windmill(s, best[0], best[1], Math.atan2(best[0] - cx, best[1] - cz));
    }
    // A gallows on a rise by a road out of town: two posts and a beam, and the drop under it
    if (o.gallows) {
      for (const [x, z] of ring(o.gap + 12, o.gap + 40, 4, 418)) {
        const rd = roadDist(x, z);
        if (rd < 6 || rd > 14 || !fits(x - 2, z - 2, x + 2, z + 2, 5, 1)) continue;
        const g = heightAt(x, z), along = hash2(x, z, 419) < 0.5;
        for (let y = 0; y < 5; y++) { O.set(along ? x - 1 : x, g + y, along ? z : z - 1, B.OakLog); O.set(along ? x + 1 : x, g + y, along ? z : z + 1, B.OakLog); }
        for (let k = -1; k <= 1; k++) O.set(along ? x + k : x, g + 5, along ? z : z + k, B.DarkPlanks);
        s.props.push({ t: 'rope', x: x + 0.5, y: g + 5, z: z + 0.5, ry: along ? 0 : Math.PI / 2, len: 0.2, h: 1.6, r: 0.02 });
        rect(s, x - 2, z - 2, x + 2, z + 2);
        break;
      }
    }
    // The churchyard, near a road so the dead can be carried to it
    // (near a road if there's room; out by a track if the town's ground is tight)
    if (o.churchyard) for (const far of [24, 48]) {
      let done = false;
      for (const [x, z] of ring(o.gap + 4, o.gap + 46 + (far > 24 ? 20 : 0), 4, 420)) {
        const w = o.ribbon >= 4 ? 22 : 16, d = o.ribbon >= 4 ? 18 : 14;
        const rd = roadDist(x + w / 2, z + d / 2);
        if (rd < 8 || rd > far || !fits(x, z, x + w, z + d, 5, 2)) continue;
        // The gate on the side facing the nearest road
        let gate: 'n' | 's' | 'e' | 'w' = 'n', gd = Infinity;
        for (const [g, gx, gz] of [['n', x + w / 2, z - 4], ['s', x + w / 2, z + d + 4], ['w', x - 4, z + d / 2], ['e', x + w + 4, z + d / 2]] as const) { const r = roadDist(gx, gz); if (r < gd) { gd = r; gate = g; } }
        churchyard(s, x, z, w, d, gate, `${o.name} Churchyard`, o.roof);
        done = true;
        break;
      }
      if (done) break;
    }
  }

  /** A tower mill like the Gorse Mill: a round shell of plaster banded with timber, a thatched cap, sails that turn. */
  function windmill(s: Site, MX: number, MZ: number, face: number) {
    const base = Math.floor(heightAt(MX, MZ)) + 1;
    const fx = Math.round(Math.sin(face) * 4), fz = Math.round(Math.cos(face) * 4);
    const dist = (x: number, z: number) => Math.max(Math.abs(x - MX), Math.abs(z - MZ)) * 0.72 + Math.min(Math.abs(x - MX), Math.abs(z - MZ)) * 0.42;
    for (let z = MZ - 4; z <= MZ + 4; z++) for (let x = MX - 4; x <= MX + 4; x++) {
      if (dist(x, z) > 3.4) continue;
      foundation(x, z, base, B.StoneBrick);
      clearUp(x, z, base, base + 16);
    }
    for (let y = base; y < base + 11; y++) {
      const r = 3.4 - (y - base) * 0.05;
      for (let z = MZ - 4; z <= MZ + 4; z++) for (let x = MX - 4; x <= MX + 4; x++) {
        const d = dist(x, z);
        if (d > r) continue;
        const shell = d > r - 1, door = x === MX - Math.sign(fx) * 3 && z === MZ - Math.sign(fz) * 3 && y < base + 2;
        O.set(x, y, z, !shell || door ? B.Air : y < base + 3 ? B.StoneBrick : (y - base) % 4 === 3 ? B.DarkPlanks : (x + z + y) % 7 === 0 ? B.Window : B.Plaster);
      }
    }
    for (let z = MZ - 3; z <= MZ + 3; z++) for (let x = MX - 3; x <= MX + 3; x++) if (dist(x, z) <= 2.4) O.set(x, base - 1, z, B.Planks);
    s.props.push({ t: 'cone', x: MX + 0.5, y: base + 10.9, z: MZ + 0.5, r: 5, h: 3.8, mat: 'thatch' });
    s.props.push({ t: 'sails', x: MX + 0.5 + Math.sin(face) * 5.1, y: base + 9, z: MZ + 0.5 + Math.cos(face) * 5.1, ry: face });
    rect(s, MX - 6, MZ - 6, MX + 6, MZ + 6);
    void fx;
  }

  /**
   * A churchyard: a dry-stone wall with a lychgate, rows of graves (headstones, crosses, a chest tomb
   * or two, the oldest leaning), yews by the wall, and a small stone chapel at the far end.
   */
  function churchyard(s: Site, x0: number, z0: number, w: number, d: number, gate: 'n' | 's' | 'e' | 'w', name: string, roof: PropDesc['mat']) {
    const x1 = x0 + w, z1 = z0 + d;
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const g = heightAt(x, z); clearUp(x, z, g, g + 10); }
    const gx = Math.round((x0 + x1) / 2), gz = Math.round((z0 + z1) / 2);
    const gapAt: [number, number] = gate === 'n' ? [gx, z0] : gate === 's' ? [gx, z1] : gate === 'w' ? [x0, gz] : [x1, gz];
    drystone(x0, z0, x1, z0, gate === 'n' ? [gapAt] : []); drystone(x0, z1, x1, z1, gate === 's' ? [gapAt] : []);
    drystone(x0, z0, x0, z1, gate === 'w' ? [gapAt] : []); drystone(x1, z0, x1, z1, gate === 'e' ? [gapAt] : []);
    // The lychgate: two posts and a little roof over the way in
    const ns = gate === 'n' || gate === 's', g0 = heightAt(gapAt[0], gapAt[1]);
    for (const k of [-2, 2]) for (let y = 0; y < 3; y++) O.set(ns ? gapAt[0] + k : gapAt[0], g0 + y, ns ? gapAt[1] : gapAt[1] + k, B.OakLog);
    s.props.push({ t: 'roof', x: gapAt[0] + 0.5, y: g0 + 3, z: gapAt[1] + 0.5, len: 5.4, span: 2.4, rise: 1, ry: ns ? 0 : Math.PI / 2, mat: roof });
    // The name board stands out from the wall, beside the way in
    const sgx = gapAt[0] + (ns ? 3.2 : gate === 'w' ? -2.6 : 2.6), sgz = gapAt[1] + (ns ? (gate === 'n' ? -2.6 : 2.6) : 3.2);
    s.props.push({ t: 'sign', x: sgx + 0.5, y: heightAt(Math.floor(sgx), Math.floor(sgz)), z: sgz + 0.5, ry: gate === 'n' ? Math.PI : gate === 'e' ? Math.PI / 2 : gate === 'w' ? -Math.PI / 2 : 0, text: name });
    // The chapel at the far end from the gate
    const cw = 7, cd = 9;
    const cX = gate === 'w' ? x1 - cd - 1 : gate === 'e' ? x0 + 2 : gx - Math.floor(cw / 2);
    const cZ = gate === 'n' ? z1 - cd - 1 : gate === 's' ? z0 + 2 : gz - Math.floor(cw / 2);
    const cW = ns ? cw : cd, cD = ns ? cd : cw;
    house(s, cX, cZ, cW, cD, 1, Math.floor(heightAt(cX + cW / 2, cZ + cD / 2)), roof, gate, { wall: B.StoneBrick, role: 'chapel', chimney: false });
    // Graves in rows across the yard, facing the gate side, clear of the path to the chapel door
    const inChapel = (x: number, z: number) => x >= cX - 1 && x <= cX + cW && z >= cZ - 1 && z <= cZ + cD;
    const ry = gate === 'n' ? Math.PI : gate === 'e' ? Math.PI / 2 : gate === 'w' ? -Math.PI / 2 : 0;
    for (let z = z0 + 2; z <= z1 - 2; z += ns ? 3 : 2) for (let x = x0 + 2; x <= x1 - 2; x += ns ? 2 : 3) {
      if (inChapel(x, z) || (ns ? Math.abs(x - gx) <= 1 : Math.abs(z - gz) <= 1)) continue;
      const hsh = hash2(x, z, 430);
      if (hsh < 0.12) continue; // a gap in the row
      const g = heightAt(x, z);
      const kind = hsh < 0.5 ? 0 : hsh < 0.68 ? 1 : hsh < 0.8 ? 3 : hsh < 0.93 ? 4 : 2;
      s.props.push({ t: 'grave', x: x + 0.5, y: g, z: z + 0.5, ry: ry + (kind === 3 ? (hsh - 0.7) * 2 : 0), tint: kind });
      O.set(x, g, z, B.Barrier);
      // The plot in front of the stone, a little mounded and bare
      const [mx, mz] = gate === 'n' ? [x, z - 1] : gate === 's' ? [x, z + 1] : gate === 'w' ? [x - 1, z] : [x + 1, z];
      if (kind !== 2 && !inChapel(mx, mz)) O.set(mx, heightAt(mx, mz) - 1, mz, B.Dirt);
      if (kind === 2) O.set(mx, g, mz, B.Barrier);
    }
    // Yews in the corners away from the gate
    for (const [tx, tz] of [[x0 + 1, z0 + 1], [x1 - 1, z0 + 1], [x0 + 1, z1 - 1], [x1 - 1, z1 - 1]]) {
      if (Math.hypot(tx - gapAt[0], tz - gapAt[1]) < 6 || inChapel(tx, tz)) continue;
      plantTree(tx, tz, heightAt(tx, tz), 0.35);
    }
    const [ox, oz] = gate === 'n' ? [0, -1.6] : gate === 's' ? [0, 1.6] : gate === 'w' ? [-1.6, 0] : [1.6, 0];
    s.props.push({ t: 'lantern', x: gapAt[0] + 0.5 + ox + (ns ? -3 : 0), y: heightAt(Math.floor(gapAt[0] + ox + (ns ? -3 : 0)), Math.floor(gapAt[1] + oz + (ns ? 0 : -3))), z: gapAt[1] + 0.5 + oz + (ns ? 0 : -3) });
    rect(s, x0 - 1, z0 - 1, x1 + 1, z1 + 1);
  }

  function buildAllOutskirts() {
    const named = (id: string) => sites.find((t) => t.id === id);
    const W = NEW_WALL;
    buildOutskirts({ id: 'ansbury', name: 'Ansbury', box: [W.x0, W.z0, W.x1, W.z1], gap: 8, reach: 75, ribbon: 5, fields: 9, orchards: 3, gardens: 5, mill: true, gallows: true, churchyard: true, roof: 'red', wall: B.Plaster });
    const town = (id: string, half: number, o: Partial<Outskirts>) => {
      const t = named(id);
      if (!t) return;
      buildOutskirts({ id, name: t.name, box: [t.x - half, t.z - half, t.x + half, t.z + half], gap: 6, reach: 55, ribbon: 3, fields: 4, orchards: 1, gardens: 2, mill: false, gallows: false, churchyard: true, roof: 'thatch', wall: B.Plaster, ...o });
    };
    town('gullmouth', 44, { ribbon: 4, fields: 4, orchards: 1, gardens: 3, mill: true, gallows: true, roof: 'slate', wall: B.StoneBrick });
    town('harrowgate', 50, { fields: 0, orchards: 0, gardens: 2, roof: 'slate', wall: B.StoneBrick });
    town('cotters', 34, { ribbon: 2, fields: 4, orchards: 2, gardens: 1, mill: true });
    town('waystation', 28, { ribbon: 2, fields: 3, orchards: 1, gardens: 1, churchyard: false });
    town('coldhearth', 32, { ribbon: 2, fields: 3, orchards: 0, gardens: 1, roof: 'slate', wall: B.StoneBrick, stone: true });
    town('cragsby', 34, { roof: 'slate', wall: B.StoneBrick, stone: true, gallows: true });
    town('holme', 34, { fields: 3, mill: true });
    town('scarrow', 34, { fields: 2, orchards: 0, roof: 'slate', wall: B.StoneBrick, stone: true });
  }

  // ---------------------------------------------------------------- Harbour lights
  /**
   * A light for every harbour: on the nearest dry point near the town that has the most open water
   * round it (a headland or the end of the shore), a banded tower of sixteen blocks with a glazed
   * lantern room, a cap, a light that shows at night, and the keeper's woodpile. Fleet Light on the
   * Fleet Coast is the big one (buildLighthouse); these are the ports' own.
   */
  function buildHarbourLights() {
    const ports: [string, string, number, number][] = [];
    for (const [id, name] of [['gullmouth', 'Gullmouth Light'], ['cragsby', 'Cragsby Light'], ['holme', 'Staithe Light'], ['ink-gillsby', 'Gillsby Light']] as const) {
      const t = sites.find((x) => x.id === id);
      if (t) ports.push([id, name, t.x, t.z]);
    }
    for (const [id, name, tx, tz] of ports) {
      const near = sites.flatMap((t) => t.rects).filter((r) => r[2] > tx - 140 && r[0] < tx + 140 && r[3] > tz - 140 && r[1] < tz + 140);
      let best: [number, number, number] | null = null;
      for (let x = Math.floor(tx - 110); x <= tx + 110; x += 3) for (let z = Math.floor(tz - 110); z <= tz + 110; z += 3) {
        const d = Math.hypot(x - tx, z - tz);
        if (d < 30 || d > 110) continue;
        const h = heightAt(x, z);
        if (h <= SEA + 1 || h > SEA + 34) continue; // (a cliff top will do where the coast is all cliff)
        let lo = Infinity, hi = -Infinity, ok = true;
        for (let dx = -4; dx <= 4 && ok; dx += 2) for (let dz = -4; dz <= 4; dz += 2) { const g = heightAt(x + dx, z + dz); if (g <= SEA) { ok = false; break; } lo = Math.min(lo, g); hi = Math.max(hi, g); }
        if (!ok || hi - lo > 3 || roadDist(x, z) < 6) continue;
        if (near.some((r) => x - 6 <= r[2] && x + 6 >= r[0] && z - 6 <= r[3] && z + 6 >= r[1])) continue;
        // Open water round it, out to twenty blocks
        let wet = 0;
        for (let a = 0; a < 16; a++) for (const rr of [10, 15, 20]) if (heightAt(Math.round(x + Math.cos((a / 8) * Math.PI) * rr), Math.round(z + Math.sin((a / 8) * Math.PI) * rr)) <= SEA) wet++;
        const score = wet - d * 0.08 - (h - SEA) * 0.15;
        if (wet >= 14 && (!best || score > best[2])) best = [x, z, score];
      }
      if (!best) continue;
      const [cx, cz] = best;
      const s: Site = { id: 'light-' + id, name, region: regionAt(cx, cz).a, x: cx, z: cz, r: 160, named: false, props: [], rects: [], impostor: [] };
      sites.push(s);
      harbourLight(s, cx, cz, Math.floor(heightAt(cx, cz)) + 1, Math.atan2(tx - cx, tz - cz));
    }
  }

  function harbourLight(s: Site, cx: number, cz: number, base: number, toTown: number) {
    const H = 16;
    for (let dz = -5; dz <= 5; dz++) for (let dx = -5; dx <= 5; dx++) clearUp(cx + dx, cz + dz, base, base + H + 8);
    for (let y = base - 4; y < base + H + 3; y++) for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dz);
      const r = y < base + H ? 3.1 - (y - base) * 0.03 : 2.4;
      if (d > r) continue;
      const shell = d > r - 1.1;
      if (!shell && y >= base) { O.set(cx + dx, y, cz + dz, y === base + H ? B.Planks : B.Air); continue; }
      let id: number = Math.floor((y - base) / 3) % 2 === 0 ? B.Plaster : B.Clay;
      if (y < base + 2) id = B.StoneBrick;
      if (y >= base + H + 1) id = (dx + dz) % 2 === 0 ? B.Window : B.Timber;
      O.set(cx + dx, y, cz + dz, id);
    }
    // A stair winding up inside, and the door toward the town
    for (let y = base; y < base + H; y++) { const a = (y - base) * 0.8; O.set(cx + Math.round(Math.cos(a) * 1.3), y, cz + Math.round(Math.sin(a) * 1.3), B.Planks); }
    const ddx = Math.round(Math.sin(toTown) * 3), ddz = Math.round(Math.cos(toTown) * 3);
    O.set(cx + ddx, base, cz + ddz, B.Air); O.set(cx + ddx, base + 1, cz + ddz, B.Air);
    s.props.push({ t: 'cone', x: cx + 0.5, y: base + H + 3, z: cz + 0.5, r: 3, h: 3.2, mat: 'red' });
    s.props.push({ t: 'glow', x: cx + 0.5, y: base + H + 1.8, z: cz + 0.5, r: 5, color: '#ffe0a0' });
    // The keeper's woodpile and a bench by the door
    s.props.push({ t: 'bench', x: cx + 0.5 + Math.sin(toTown) * 5 + Math.cos(toTown) * 2, y: heightAt(Math.floor(cx + Math.sin(toTown) * 5), Math.floor(cz + Math.cos(toTown) * 5)), z: cz + 0.5 + Math.cos(toTown) * 5 - Math.sin(toTown) * 2, ry: toTown + Math.PI });
    s.impostor.push({ x: cx + 0.5, y: base + H / 2, z: cz + 0.5, w: 6, h: H + 3, d: 6, color: '#e8dcc8' }, { x: cx + 0.5, y: base + H + 4, z: cz + 0.5, w: 6, h: 3, d: 6, color: '#a8382c', cone: true });
    rect(s, cx - 6, cz - 6, cx + 6, cz + 6);
  }

  // ---------------------------------------------------------------- The farms that feed the towns
  /**
   * A city eats more than its walls can grow: round Ansbury and the bigger towns the land is let in
   * farms. Each is a farmstead (house, barn, yard, well, hay, fields: buildFarm) with a paddock of
   * stock (cows, pigs, sheep, hens: Site.animals, put out by the game as you come near), a pigsty,
   * and its name on a board at the gate. They stand a field or two back from the roads, on dry,
   * fairly level ground clear of everything else, between the outskirts and the wild.
   */
  function* buildCityFarms(): Generator<string> {
    const FARM_NAMES = ['Lower Farm', 'Highfield', 'Oxleaze', 'Copse Farm', 'Long Acre', 'Mill Farm', 'Coldharbour', 'Pease Hill', 'Rookery Farm', 'Dove House Farm', 'Withy Farm', 'Brook Farm',
      'Sedge End', 'Hollins Farm', 'Stonecross', 'Ashlea', 'Kiln Farm', 'Wheatley', 'Bean Close', 'Moor End', 'Hanger Farm', 'Newland', 'Thornbury', 'Lane End', 'Barrow Farm', 'Furzedown'];
    let named = 0;
    const towns: [string, number, number, number][] = [
      // town, farms, how far out (from its middle) they start and stop
      ['aldermere', 8, 215, 430], ['gullmouth', 4, 70, 230], ['harrowgate', 2, 80, 220], ['cotters', 2, 60, 200], ['holme', 2, 55, 200], ['cragsby', 2, 55, 200], ['scarrow', 1, 55, 200], ['coldhearth', 1, 55, 190],
    ];
    for (const [id, want, r0, r1] of towns) {
      yield 'Farming round the towns';
      const t = sites.find((x) => x.id === id);
      if (!t) continue;
      const near = sites.flatMap((x) => x.rects).filter((r) => r[2] > t.x - r1 - 60 && r[0] < t.x + r1 + 60 && r[3] > t.z - r1 - 60 && r[1] < t.z + r1 + 60);
      const placed: [number, number, number, number][] = [];
      const cands: [number, number, number][] = [];
      for (let x = Math.floor(t.x - r1); x <= t.x + r1; x += 7) for (let z = Math.floor(t.z - r1); z <= t.z + r1; z += 7) {
        const d = Math.hypot(x - t.x, z - t.z);
        if (d >= r0 && d <= r1) cands.push([x, z, hash2(x, z, 440)]);
      }
      cands.sort((a, b) => a[2] - b[2]);
      let n = 0;
      for (const [x, z] of cands) {
        if (n >= want) break;
        // The farm's whole lot: buildFarm's yard and fields, and the paddock and sty east of them
        const b: [number, number, number, number] = [x - 21, z - 15, x + 34, z + 36];
        if ([...near, ...placed].some((r) => b[0] - 2 <= r[2] && b[2] + 2 >= r[0] && b[1] - 2 <= r[3] && b[3] + 2 >= r[1])) continue;
        let lo = Infinity, hi = -Infinity, ok = true;
        for (let px = b[0]; px <= b[2] && ok; px += 3) for (let pz = b[1]; pz <= b[3]; pz += 3) {
          const h = heightAt(px, pz);
          if (h <= SEA + 1 || roadDist(px, pz) < 5 || riverDist(px, pz) < 5 || lakeDist(px, pz) < 5) { ok = false; break; }
          lo = Math.min(lo, h); hi = Math.max(hi, h);
        }
        // Not too far off a road: a farm sends its carts to market
        if (!ok || hi - lo > 7 || roadDist(x, z) > 90) continue;
        // The yard and the house and barn plots must be near level; the fields can roll
        const spread = (x0: number, z0: number, x1: number, z1: number) => { let l = Infinity, h = -Infinity; for (let px = x0; px <= x1; px++) for (let pz = z0; pz <= z1; pz++) { const g = heightAt(px, pz); l = Math.min(l, g); h = Math.max(h, g); } return h - l; };
        if (spread(x - 8, z - 6, x + 8, z + 5) > 1 || spread(x - 13, z - 11, x - 4, z - 3) > 2 || spread(x + 2, z - 13, x + 14, z - 4) > 2 || spread(x + 12, z + 6, x + 32, z + 22) > 3) continue;
        const name = FARM_NAMES[named++ % FARM_NAMES.length];
        const s: Site = { id: `farm-${id}-${n}`, name: '', region: regionAt(x, z).a, x, z, r: 160, named: false, props: [], rects: [], impostor: [], animals: [] };
        sites.push(s);
        buildFarm(s, x, z, heightAt(x, z));
        stockyard(s, x, z);
        s.props.push({ t: 'sign', x: x + 0.5, y: heightAt(x, z + 4), z: z + 4.6, ry: 0, text: name });
        placed.push(b);
        n++;
      }
    }
  }

  /** East of a farm's yard: a fenced paddock with its stock, a pigsty, and a hen run by the house. */
  function stockyard(s: Site, x: number, z: number) {
    const px0 = x + 12, pz0 = z + 6, px1 = x + 32, pz1 = z + 22;
    for (let pz = pz0 + 1; pz < pz1; pz++) for (let px = px0 + 1; px < px1; px++) { const g = heightAt(px, pz); clearUp(px, pz, g, g + 6); }
    fence(s, px0, pz0, px0 + 8, pz0); fence(s, px0 + 11, pz0, px1, pz0); fence(s, px0, pz1, px1, pz1); fence(s, px0, pz0, px0, pz1); fence(s, px1, pz0, px1, pz1);
    // Most farms run cattle; some sheep; every one keeps a few pigs and hens
    const h = hash2(x, z, 441);
    const herd: AnimalSpot['kind'] = h < 0.65 ? 'cow' : 'sheep';
    const coats: AnimalSpot['pal'][] = herd === 'cow' ? [{}, { a: '#26211e', b: '#efe8dc' }, { a: '#b87a4a', b: '#f2ece0' }, { a: '#5a3a26' }] : [{}, {}, { a: '#4a443e', b: '#221e1a' }];
    for (let i = 0; i < (herd === 'cow' ? 4 : 6); i++) s.animals!.push({ kind: herd, x: px0 + 4 + (i % 3) * 5 + 0.5, z: pz0 + 4 + Math.floor(i / 3) * 6 + 0.5, r: 6, pal: coats[i % coats.length] });
    s.props.push({ t: 'barrel', x: px0 + 2.5, y: heightAt(px0 + 2, pz0 + 2), z: pz0 + 2.5 }); // the trough
    // The sty, in the paddock's far corner: a low stone wall all round with a gate to the paddock, a
    // lean-to of posts and thatch over the back of it, mud, and a trough
    const sx0 = px1 - 7, sz0 = pz1 - 6, sx1 = px1 - 1, sz1 = pz1 - 1;
    // (a sty's wall is knee high: you lean on it to look at the pigs)
    const lowWall = (ax: number, az: number, bx: number, bz: number, gap?: [number, number]) => {
      const n = Math.max(Math.abs(bx - ax), Math.abs(bz - az));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + ((bx - ax) * i) / n), z = Math.round(az + ((bz - az) * i) / n);
        if (gap && Math.abs(gap[0] - x) + Math.abs(gap[1] - z) <= 1) continue;
        O.set(x, heightAt(x, z), z, hash2(x, z, 182) < 0.35 ? B.MossyCobble : B.Cobble);
      }
    };
    lowWall(sx0, sz0, sx1, sz0, [sx0 + 3, sz0]); lowWall(sx0, sz0, sx0, sz1); lowWall(sx1, sz0, sx1, sz1); lowWall(sx0, sz1, sx1, sz1);
    for (let sx = sx0 + 1; sx < sx1; sx++) for (let sz = sz0 + 1; sz < sz1; sz++) { O.set(sx, heightAt(sx, sz) - 1, sz, hash2(sx, sz, 443) < 0.7 ? B.Dirt : B.Loam); clearUp(sx, sz, heightAt(sx, sz), heightAt(sx, sz) + 6); }
    {
      const ly = Math.round(heightAt(sx1 - 2, sz1 - 2));
      for (const [qx, qz] of [[sx0 + 1, sz1 - 1], [sx1 - 1, sz1 - 1], [sx0 + 1, sz1 - 3], [sx1 - 1, sz1 - 3]]) for (let y = ly; y < ly + 3; y++) O.set(qx, y, qz, B.Timber);
      s.props.push({ t: 'roof', x: (sx0 + sx1) / 2 + 0.5, y: ly + 3, z: sz1 - 1.5, len: sx1 - sx0 - 1.2, span: 2.6, rise: 0.6, ry: 0, mat: 'thatch', open: true });
      s.props.push({ t: 'furn', item: 'counter', x: sx0 + 2.5, y: heightAt(sx0 + 2, sz0 + 1), z: sz0 + 1.4, ry: 0 }); // the trough along the wall
    }
    for (let i = 0; i < 3; i++) s.animals!.push({ kind: 'pig', x: sx0 + 2.5 + i * 1.5, z: sz0 + 2.5, r: 2, pal: i === 2 ? { b: '#3a2a26' } : {} });
    // Hens loose in the yard
    for (let i = 0; i < 4; i++) s.animals!.push({ kind: 'chicken', x: x - 4.5 + i * 2, z: z + 0.5, r: 4 });
    rect(s, x - 21, z - 15, x + 34, z + 36);
  }

  // ---------------------------------------------------------------- Smithies
  /**
   * Every town of any size keeps a smithy by its Charter Post where anyone can work: an open-sided
   * shed under a slate roof with a brick furnace (a fire in its mouth, a flue through the roof) and
   * bellows, an anvil with a quench barrel, a joiner's bench along the back, and a cook fire out in
   * front. Each is a crafting station where it stands (Site.stations; Game opens crafting there).
   */
  function buildSmithies() {
    const towns = ['aldermere', 'gullmouth', 'harrowgate', 'waystation', 'woodcamp', 'coldhearth', 'cragsby', 'holme', 'scarrow', 'ink-gillsby', 'cotters'];
    for (const id of towns) {
      const t = sites.find((x) => x.id === id);
      if (!t) continue;
      const post = POSTS.find((p) => p.place === id);
      const ax = post ? post.x : t.x, az = post ? post.z : t.z;
      // (a whole walled town's keep-the-wild-out rect is no bar: the gaps between its buildings are)
      const near = [...sites.flatMap((x) => x.rects).filter((r) => (r[2] - r[0]) * (r[3] - r[1]) < 20000), ...streets].filter((r) => r[2] > ax - 130 && r[0] < ax + 130 && r[3] > az - 130 && r[1] < az + 130);
      let best: [number, number, 'n' | 's', number] | null = null;
      for (let x = Math.floor(ax - 110); x <= ax + 110; x += 2) for (let z = Math.floor(az - 110); z <= az + 110; z += 2) {
        const d = Math.hypot(x + 5 - ax, z + 3.5 - az);
        if (d < 9 || d > 110 || (best && d >= best[3])) continue;
        const face: 'n' | 's' = az > z + 3.5 ? 's' : 'n';
        // The shed and the yard in front of it (where the cook fire is)
        const b: [number, number, number, number] = face === 's' ? [x - 1, z - 1, x + 10, z + 11] : [x - 1, z - 5, x + 10, z + 7];
        if (near.some((r) => b[0] <= r[2] && b[2] >= r[0] && b[1] <= r[3] && b[3] >= r[1])) continue;
        let lo = Infinity, hi = -Infinity, ok = true;
        for (let px = b[0]; px <= b[2] && ok; px++) for (let pz = b[1]; pz <= b[3]; pz++) {
          const h = heightAt(px, pz);
          if (h <= SEA + 1 || roadDist(px, pz) < 2.5 || riverDist(px, pz) < 3) { ok = false; break; }
          lo = Math.min(lo, h); hi = Math.max(hi, h);
        }
        if (ok && hi - lo <= 1) best = [x, z, face, d];
      }
      if (!best) continue;
      const s: Site = { id: 'smithy-' + id, name: '', region: regionAt(best[0], best[1]).a, x: best[0] + 5, z: best[1] + 3, r: 160, named: false, props: [], rects: [], impostor: [], stations: [] };
      sites.push(s);
      smithy(s, best[0], best[1], best[2]);
    }
  }

  function smithy(s: Site, x0: number, z0: number, face: 'n' | 's') {
    const W = 10, D = 7, base = Math.floor(heightAt(x0 + 5, z0 + 3));
    // v runs from the back wall (0) to the open front (D - 1)
    const Z = (v: number) => (face === 's' ? z0 + v : z0 + D - 1 - v);
    const zf = (v: number) => (face === 's' ? z0 + v : z0 + D - v); // a prop's z, from a v measured in blocks
    const ry = face === 's' ? 0 : Math.PI;
    const out = face === 's' ? 1 : -1;
    pave(x0, Math.min(Z(0), Z(D - 1)), x0 + W - 1, Math.max(Z(0), Z(D - 1)), base, 'flag');
    // Posts, a low stone back wall, the roof
    for (const [u, v] of [[0, 0], [W - 1, 0], [0, D - 1], [W - 1, D - 1], [5, D - 1]]) for (let y = base; y < base + 4; y++) O.set(x0 + u, y, Z(v), B.OakLog);
    for (let u = 1; u < W - 1; u++) for (let y = base; y < base + 2; y++) O.set(x0 + u, y, Z(0), B.StoneBrick);
    for (const u of [0, W - 1]) for (let v = 1; v < D - 1; v++) O.set(x0 + u, base, Z(v), B.StoneBrick);
    s.props.push({ t: 'roof', x: x0 + W / 2, y: base + 4, z: z0 + D / 2, len: W, span: D, rise: roofRise(D), ry: 0, mat: 'slate' });
    // The furnace: three bricks wide, two deep, its mouth open to the front with the fire in it, a flue up through the roof
    for (let u = 1; u <= 3; u++) for (let v = 1; v <= 2; v++) for (let y = base; y < base + 3; y++) O.set(x0 + u, y, Z(v), y === base + 2 ? B.Cobble : B.StoneBrick);
    O.set(x0 + 2, base, Z(2), B.Air);
    smithyMouths.push([x0 + 2, base, Z(2)]);
    for (let y = base + 3; y < base + 9; y++) O.set(x0 + 2, y, Z(1), B.Cobble);
    s.props.push({ t: 'flame', x: x0 + 2.5, y: base, z: zf(2) + 0.5 * out, r: 0.55 });
    s.props.push({ t: 'glow', x: x0 + 2.5, y: base + 0.8, z: zf(3), r: 1.6, color: '#ff8a3a' }, { t: 'smoke', x: x0 + 2.5, y: base + 9.3, z: zf(1) + 0.5 * out });
    s.props.push({ t: 'bellows', x: x0 + 4.4, y: base, z: zf(1.6), ry });
    // The anvil, the quench barrel by it, and the joiner's bench along the back
    s.props.push({ t: 'anvil', x: x0 + 5.5, y: base, z: zf(3.6), ry: ry + 0.2 }, { t: 'barrel', x: x0 + 4.4, y: base, z: zf(4.6) });
    s.props.push({ t: 'desk', x: x0 + 7.9, y: base, z: zf(1.6), ry });
    for (const [u, v] of [[5, 3], [4, 4], [7, 1], [8, 1], [4, 1]]) { O.set(x0 + u, base, Z(v), B.Barrier); O.set(x0 + u, base + 1, Z(v), B.Barrier); }
    // The cook fire in the yard in front
    s.props.push({ t: 'firepit', x: x0 + 7.5, y: heightAt(x0 + 7, Z(D + 2)), z: zf(D + 2.5) });
    for (const [u, v] of [[7, D + 2]]) { const g = heightAt(x0 + u, Z(v)); O.set(x0 + u, g, Z(v), B.Barrier); }
    s.props.push({ t: 'sign', x: x0 + 1.5, y: heightAt(x0 + 1, Z(D + 1)), z: zf(D + 1.5), ry, text: 'Smithy' });
    s.props.push({ t: 'lantern', x: x0 + 9.5, y: heightAt(x0 + 9, Z(D + 1)), z: zf(D + 1.5) });
    // Where each station works from
    s.stations!.push(
      { station: 'furnace', x: x0 + 2.5, y: base + 0.8, z: zf(3) + 0.4 * out },
      { station: 'anvil', x: x0 + 5.5, y: base + 0.9, z: zf(3.6) },
      { station: 'bench', x: x0 + 7.9, y: base + 0.9, z: zf(1.6) },
      { station: 'hearth', x: x0 + 7.5, y: heightAt(x0 + 7, Z(D + 2)) + 0.6, z: zf(D + 2.5) },
    );
    rect(s, x0 - 1, Math.min(Z(0), Z(D + 3)) - 1, x0 + W, Math.max(Z(0), Z(D + 3)) + 1);
  }

  /** Stone arch over a gate gap in a wall: a lintel course at the top of the wall with crenels. */
  function gateArch(alongX: boolean, a0: number, a1: number, at: number, base: number, height: number) {
    for (let a = a0; a <= a1; a++) for (let t = -1; t <= 1; t++) {
      const x = alongX ? a : at + t, z = alongX ? at + t : a;
      for (let y = base + height - 3; y < base + height; y++) O.set(x, y, z, y === base + height - 3 ? B.Cobble : B.StoneBrick);
      if ((t === -1 || t === 1) && a % 2 === 0) O.set(x, base + height, z, B.StoneBrick);
    }
  }

  // ---------------------------------------------------------------- Ansbury
  // The keep stands at the centre in its own square, so the four streets meet around it rather
  // than running into its walls. South of it the Charter Market fills a second square, and the
  // boulevard runs on to the south gate between the Toll Office and the Weighhouse. Houses line
  // every street and fill the four quarters in lanes; Tanners' Row is the south-west quarter.
  function buildAldermere(s: Site, base: number) {
    s.r = 280;
    const X0 = 750, X1 = 890, Z0 = 230, Z1 = 370, cx = 820, cz = 300;
    rect(s, X0, Z0, X1, Z1); // no wild trees or creatures inside the walls

    // What must stay open: streets, squares, the gate yard, and everywhere somebody stands or looks.
    const taken: [number, number, number, number][] = [];
    const claim = (x0: number, z0: number, x1: number, z1: number) => taken.push([x0, z0, x1, z1]);
    const isFree = (x0: number, z0: number, x1: number, z1: number) => !taken.some((r) => x0 <= r[2] && x1 >= r[0] && z0 <= r[3] && z1 >= r[1]);
    claim(X0 - 2, Z0 - 2, X1 + 2, Z0 + 4); claim(X0 - 2, Z1 - 4, X1 + 2, Z1 + 2); // inside the walls, a walk along them
    claim(X0 - 2, Z0 - 2, X0 + 4, Z1 + 2); claim(X1 - 4, Z0 - 2, X1 + 2, Z1 + 2);
    claim(X0, cz - 4, X1, cz + 4);           // the east-west street
    claim(cx - 4, Z0, cx + 4, cz);           // the north street
    claim(cx - 4, cz, cx + 4, Z1);           // the boulevard
    claim(cx - 21, cz - 21, cx + 21, cz + 21); // the keep square
    claim(cx - 21, cz + 16, cx + 19, cz + 40); // the Charter Market
    claim(cx - 21, Z1 - 13, cx + 21, Z1);    // the gate yard (Toll Office desk, the watch, the gate book)
    for (const [px, pz] of [[778.5, 316.2], [784.5, 316.2], [779.5, 327.5], [802.6, 331.2], [811, 332], [806, 334], [812.5, 328.5]]) claim(px - 2, pz - 2, px + 2, pz + 2);

    // ---- Streets and squares
    street(X0 + 2, cz - 3, X1 - 2, cz + 3);
    street(cx - 3, Z0 + 2, cx + 3, cz);
    street(cx - 3, cz, cx + 3, Z1 - 2);
    pave(cx - 20, cz - 20, cx + 20, cz + 20, base, 'flag');      // keep square
    pave(cx - 20, cz + 16, cx + 18, cz + 39, base, 'cobble');    // Charter Market
    pave(cx - 20, Z1 - 12, cx + 20, Z1 - 2, base, 'cobble');     // gate yard
    for (const [tx, tz] of [[cx - 17, cz - 17], [cx + 17, cz - 17], [cx - 17, cz + 14], [cx + 17, cz + 14]]) plantTree(tx, tz, base, 0.6);

    // ---- Walls, towers and gates
    wallLine(s, X0, Z0, X1, Z0, base, 9, B.StoneBrick);
    wallLine(s, X0, Z1, X1, Z1, base, 9, B.StoneBrick, [[cx - 4, cx + 4]]);
    wallLine(s, X0, Z0, X0, Z1, base, 9, B.StoneBrick, [[cz - 4, cz + 4]]);
    wallLine(s, X1, Z0, X1, Z1, base, 9, B.StoneBrick, [[cz - 4, cz + 4]]);
    for (const [tx, tz] of [[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]]) tower(s, tx, tz, 9, 15, base, B.StoneBrick, { crenel: true, trim: B.Cobble });
    for (const [tx, tz] of [[X0, cz - 7], [X0, cz + 7], [X1, cz - 7], [X1, cz + 7], [cx - 7, Z1], [cx + 7, Z1]]) tower(s, tx, tz, 5, 13, base, B.StoneBrick, { crenel: true, trim: B.Cobble });
    // Half-way towers along the long walls
    for (const tx of [785, 855]) for (const tz of [Z0, Z1]) tower(s, tx, tz, 5, 12, base, B.StoneBrick, { crenel: true });
    for (const tz of [265, 335]) for (const tx of [X0, X1]) tower(s, tx, tz, 5, 12, base, B.StoneBrick, { crenel: true });
    gateArch(true, cx - 4, cx + 4, Z1, base, 9);
    gateArch(false, cz - 4, cz + 4, X0, base, 9);
    gateArch(false, cz - 4, cz + 4, X1, base, 9);
    for (const [tx, tz] of [[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]]) s.props.push({ t: 'cone', x: tx + 0.5, y: base + 16, z: tz + 0.5, r: 6.2, h: 6, mat: 'blue' });

    // ---- The keep: the Charter's hall on the ground floor, corner turrets and a parapet above
    tower(s, cx, cz, 21, 28, base, B.StoneBrick, { crenel: true, hollow: true, trim: B.Cobble });
    tower(s, cx - 8, cz - 8, 7, 36, base, B.StoneBrick, { crenel: true });
    tower(s, cx + 8, cz - 8, 7, 34, base, B.StoneBrick, { crenel: true });
    for (const tx of [cx - 10, cx + 10]) tower(s, tx, cz + 10, 5, 32, base, B.StoneBrick, { crenel: true, trim: B.Cobble });
    s.props.push({ t: 'cone', x: cx - 7.5, y: base + 36, z: cz - 7.5, r: 5.2, h: 9, mat: 'blue' });
    s.props.push({ t: 'cone', x: cx + 8.5, y: base + 34, z: cz - 7.5, r: 5.2, h: 8, mat: 'blue' });
    for (const tx of [cx - 10, cx + 10]) s.props.push({ t: 'cone', x: tx + 0.5, y: base + 32, z: cz + 10.5, r: 3.8, h: 6, mat: 'blue' });
    // Parapet: a corbelled course stepping out from the wall top, crenellated
    for (let a = -11; a <= 11; a++) for (const [x, z] of [[cx + a, cz - 11], [cx + a, cz + 11], [cx - 11, cz + a], [cx + 11, cz + a]]) {
      O.set(x, base + 26, z, B.Cobble); O.set(x, base + 27, z, B.StoneBrick);
      if ((x + z) % 2 === 0) O.set(x, base + 28, z, B.StoneBrick);
    }
    keepHall(s, cx, cz, base);
    // The keep's roof is a stone leads walk, not planks
    for (let z = cz - 9; z <= cz + 9; z++) for (let x = cx - 9; x <= cx + 9; x++) O.set(x, base + 27, z, (x + z) % 3 === 0 ? B.Cobble : B.StoneBrick);
    // A broad dressed-stone apron along the front, flush with the square (the hall's floor is the square's level:
    // a step here was only a ledge across the door, owner 2026-11-01), and lamps and banners at the door
    for (let x = cx - 7; x <= cx + 7; x++) { O.set(x, base - 1, cz + 11, B.StoneBrick); clearUp(x, cz + 11, base, base + 4); }
    for (const [bx, bz] of [[cx - 4, cz + 11.2], [cx + 5, cz + 11.2]]) s.props.push({ t: 'banner', x: bx, y: base + 14, z: bz, kind: 'aldermere' });
    for (const lx of [cx - 3.5, cx + 4.5]) s.props.push({ t: 'wallLantern', x: lx, y: base + 3.2, z: cz + 11.05, ry: 0 });
    for (const [bx, bz, ry] of [[X0 - 2.5, cz - 5, 0], [X0 - 2.5, cz + 6, 0], [X1 + 2.5, cz - 5, 0], [X1 + 2.5, cz + 6, 0]] as const) s.props.push({ t: 'banner', x: bx, y: base + 8.5, z: bz, kind: 'aldermere', ry });

    // ---- Civic buildings on the boulevard and the market
    house(s, cx - 21, Z1 - 20, 12, 9, 2, base, 'slate', 's', { wall: B.StoneBrick, role: 'office' });   // the Toll Office
    house(s, cx - 20, cz + 41, 9, 7, 1, base, 'red', 'e', { role: 'shop' });                           // chandler by the market
    house(s, cx + 6, cz + 41, 16, 12, 2, base, 'slate', 'w', { wall: B.StoneBrick, role: 'bank' });  // the Weighhouse, with the Charter's bank in it
    s.props.push({ t: 'sign', x: cx + 4.2, y: base, z: cz + 50.5, ry: Math.PI / 2, text: 'Weighhouse' });
    s.props.push({ t: 'sign', x: cx - 15.5, y: base, z: Z1 - 10.2, ry: 0, text: 'Toll Office' });
    claim(cx - 23, Z1 - 22, cx - 7, Z1 - 10); claim(cx - 22, cz + 39, cx - 9, cz + 49); claim(cx + 4, cz + 39, cx + 24, cz + 55);

    // ---- Tanners' Row: the Gisborne foundry keeps its place, with its yard behind
    house(s, 776, 318, 8, 7, 1, base, 'blue', 'n', { role: 'workshop', wall: B.StoneBrick });
    claim(774, 316, 786, 330);
    s.props.push({ t: 'crate', x: 778.2, y: base, z: 326.6 }, { t: 'barrel', x: 781.4, y: base, z: 327.8 }, { t: 'barrel', x: 782.4, y: base, z: 327.2 });

    // ---- The Spital (data/infirmary.ts): Ansbury's infirmary on the main street, at its west end with
    // Tanners' Row behind. One long ward under a red roof: five beds along the back wall, the physician's
    // desk at the west end, the still-room's shelves and jars at the east, a candle corner, lamps.
    claim(756, 306, 775, 318);
    {
      const x0 = 757, z0 = 307, W = 18, D = 11, y = base;
      stoneHall(s, x0, z0, W, D, 8, base, 'n');
      s.props.push({ t: 'roof', x: x0 + W / 2, y: base + 8, z: z0 + D / 2, len: W, span: D, rise: roofRise(D), ry: 0, mat: 'red' });
      const F = (item: string, x: number, z: number, ry = 0, tint = 0, yy = y) => s.props.push({ t: 'furn', item, x, y: yy, z, ry, tint });
      // The ward: beds along the back wall, heads to it; a bench at the foot of three, where the patients sit up
      [759.5, 762, 764.5, 767, 769.5].forEach((bx, i) => { F('bed', bx, 315.0, Math.PI); if (i % 2 === 0) s.props.push({ t: 'furn', item: 'bench', x: bx, y, z: 313.4, ry: 0, sat: true }); });
      F('rug', 764.5, 311.5, 0, 0); F('rug', 768.5, 311.5, 0, 0);
      // The physician's corner, and the still-room at the other end
      F('desk', 758.7, 309.6, Math.PI / 2); F('chair', 759.9, 309.6, -Math.PI / 2); F('letters', 758.7, 309.6, 0, 1, y + 1.02);
      F('shelves', 773.3, 309.2, -Math.PI / 2, 1); F('shelves', 773.3, 311.4, -Math.PI / 2, 2);
      F('crocks', 772.0, 308.3, 0); F('table', 771.6, 313.2, Math.PI / 2);
      F('candles', 772.6, 315.6, 0); F('candles', 758.6, 315.6, 0);
      for (const lx of [761, 766, 771]) F('lamp', lx, 311.5, 0, 0, y + 5.0);
      // The front: its name, a lantern either side of the door, a bench for whoever's waiting
      s.props.push({ t: 'sign', x: 762.5, y, z: 305.6, ry: 0, text: 'The Spital' });
      for (const lx of [763.5, 768.5]) s.props.push({ t: 'lantern', x: lx, y, z: 305.7 });
      s.props.push({ t: 'bench', x: 771.5, y, z: 305.8, ry: 0 });
    }

    // ---- Street fronts: terraced houses facing every street
    const roofs: PropDesc['mat'][] = ['blue', 'slate', 'red', 'blue', 'slate'];
    const walls = [B.Plaster, B.Plaster, B.Planks, B.StoneBrick];
    let k = 0;
    // Every building's footprint, with a block either side for gable-end chimneys
    const built: [number, number, number, number][] = [[cx - 22, Z1 - 20, cx - 9, Z1 - 12], [cx - 21, cz + 41, cx - 11, cz + 47], [cx + 5, cz + 41, cx + 22, cz + 52], [775, 318, 784, 324], [756, 306, 775, 317]];
    const inBuilding = (x: number, z: number) => built.some((r) => r[0] <= x && x <= r[2] && r[1] <= z && z <= r[3]);
    const plot = (x0: number, z0: number, w: number, d: number, door: 'n' | 's' | 'e' | 'w', role?: Role) => {
      if (!isFree(x0 - 1, z0 - 1, x0 + w, z0 + d)) return false;
      claim(x0 - 1, z0 - 1, x0 + w, z0 + d);
      built.push(w >= d ? [x0 - 1, z0, x0 + w, z0 + d - 1] : [x0, z0 - 1, x0 + w - 1, z0 + d]);
      const h = hash2(x0, z0, 13);
      house(s, x0, z0, w, d, h < 0.45 ? 2 : 1, base, roofs[k % roofs.length], door, { wall: walls[Math.floor(h * 97) % walls.length], role: role ?? (h > 0.9 ? 'store' : h > 0.8 ? 'workshop' : 'home') });
      k++;
      return true;
    };
    // East-west street: a row each side, doors onto the street
    // An inn on the corner by the keep square, then the rows
    plot(cx - 35, cz - 14, 13, 9, 's', 'inn');
    for (let x = X0 + 5; x + 8 <= cx - 22; x += 9) { plot(x, cz - 12, 8, 7, 's'); plot(x, cz + 6, 8, 7, 'n'); }
    for (let x = cx + 23; x + 8 <= X1 - 4; x += 9) { plot(x, cz - 12, 8, 7, 's', x < cx + 33 ? 'shop' : undefined); plot(x, cz + 6, 8, 7, 'n', x < cx + 33 ? 'shop' : undefined); }
    // North street: a row each side, doors onto the street
    for (let z = Z0 + 5; z + 8 <= cz - 22; z += 9) { plot(cx - 13, z, 7, 8, 'e'); plot(cx + 6, z, 7, 8, 'w'); }
    // The four quarters: back-to-back rows with a lane in front of each
    const quarter = (x0: number, z0: number, x1: number, z1: number) => {
      for (let z = z0; z + 13 <= z1; z += 17) {
        let rowCount = 0;
        for (let x = x0; x + 8 <= x1; x += 10) {
          const w = 7 + Math.floor(hash2(x, z, 17) * 3), d = 6 + Math.floor(hash2(x, z, 19) * 2);
          if (plot(x, z, w, d, 'n')) rowCount++;
          if (plot(x, z + 7, w, d, 's')) rowCount++;
        }
        // Lanes in front of both rows: trodden earth and gravel, where nothing else stands
        if (rowCount) for (const lz of [z - 2, z - 1, z + 14, z + 15]) for (let x = x0 - 1; x <= x1; x++) {
          if (lz < Z0 + 5 || lz > Z1 - 5 || inBuilding(x, lz)) continue;
          const h = hash2(x, lz, 23);
          O.set(x, base - 1, lz, h < 0.6 ? B.Path : h < 0.85 ? B.Gravel : B.Cobble);
          claim(x, lz, x, lz);
        }
      }
    };
    quarter(X0 + 6, Z0 + 7, cx - 15, cz - 14);
    quarter(cx + 8, Z0 + 7, X1 - 5, cz - 14);
    quarter(X0 + 6, cz + 16, cx - 23, Z1 - 6);
    quarter(cx + 26, cz + 16, X1 - 5, Z1 - 6);
    // Kitchen gardens and yards in what's left at the edges of the quarters
    for (const [gx, gz] of [[X0 + 7, cz + 40], [X1 - 14, cz + 40], [X0 + 7, Z0 + 40], [X1 - 14, Z0 + 40]]) {
      if (!isFree(gx - 1, gz - 1, gx + 8, gz + 6)) continue;
      claim(gx - 1, gz - 1, gx + 8, gz + 6);
      for (let z = gz + 1; z < gz + 5; z++) for (let x = gx + 1; x < gx + 7; x++) { O.set(x, base - 1, z, (z - gz) % 2 ? B.Farmland : B.Dirt); clearUp(x, z, base, base + 6); }
      fence(s, gx, gz, gx + 7, gz); fence(s, gx, gz + 5, gx + 3, gz + 5); fence(s, gx + 4.5, gz + 5, gx + 7, gz + 5);
      fence(s, gx, gz, gx, gz + 5); fence(s, gx + 7, gz, gx + 7, gz + 5);
      plantTree(gx + 9, gz + 2, base, 0.4);
    }

    // ---- The Charter Market: two rows of stalls, the market board, carts and goods
    const stallColors = ['#a8382c', '#2f528f', '#3f7a3a', '#c8a03a'];
    for (let i = 0; i < 4; i++) s.props.push({ t: 'stall', x: cx - 12 + i * 8, y: base, z: cz + 22, ry: Math.PI, color: stallColors[i] });
    for (let i = 0; i < 3; i++) s.props.push({ t: 'stall', x: cx - 8 + i * 8, y: base, z: cz + 30, ry: 0, color: stallColors[(i + 2) % 4] });
    for (let i = 0; i < 6; i++) s.props.push({ t: 'crate', x: cx - 15 + (i % 3) * 0.8, y: base + Math.floor(i / 3) * 0.6, z: cz + 25.5 + (i % 2) * 0.4 });
    s.props.push({ t: 'barrel', x: cx + 15.5, y: base, z: cz + 25.8 }, { t: 'barrel', x: cx + 16.4, y: base, z: cz + 26.4 }, { t: 'cart', x: cx + 14, y: base, z: cz + 33, ry: 0.5 });
    s.props.push({ t: 'bench', x: cx - 4, y: base, z: cz + 36.5, ry: 0 }, { t: 'bench', x: cx + 6, y: base, z: cz + 36.5, ry: 0 });
    s.props.push({ t: 'well', x: cx - 14, y: base, z: cz + 34 });
    s.props.push({ t: 'notice', x: cx - 7.5, y: base, z: cz + 28.5 }); // the market board (side-quest postings)
    for (const [bx, bz] of [[cx - 14, cz + 34], [cx - 15, cz + 34], [cx - 14, cz + 33], [cx - 15, cz + 33]]) { O.set(bx, base, bz, B.Barrier); O.set(bx, base + 1, bz, B.Barrier); }
    // ---- Outside the south gate: toll board, Charter notice, the Toll Office table inside
    s.props.push({ t: 'notice', x: cx + 8.5, y: base, z: Z1 + 4.5 }); // toll board
    s.props.push({ t: 'notice', x: cx - 8.5, y: base, z: Z1 + 4.5 }); // the Charter's own notices
    s.props.push({ t: 'desk', x: cx - 9.5, y: base, z: Z1 - 7.5 }); // the Toll Office table, inside the gate
    rect(s, cx - 10, Z1 + 3, cx - 7, Z1 + 6);
    rect(s, cx + 7, Z1 + 3, cx + 10, Z1 + 6);

    // ---- Pavements from the street to the house fronts, and the backs dressed (dressBacks)
    const flags = (ax: number, az: number, bx: number, bz: number) => { for (let z = az; z <= bz; z++) for (let x = ax; x <= bx; x++) if (!inBuilding(x, z)) O.set(x, base - 1, z, (x * 7 + z * 3) % 5 ? B.StoneBrick : B.Cobble); };
    flags(X0 + 4, cz - 5, cx - 22, cz - 4); flags(X0 + 4, cz + 4, cx - 22, cz + 5);
    flags(cx + 22, cz - 5, X1 - 4, cz - 4); flags(cx + 22, cz + 4, cx + 22 + (X1 - 4 - cx - 22), cz + 5);
    flags(cx - 5, Z0 + 4, cx - 4, cz - 22); flags(cx + 4, Z0 + 4, cx + 5, cz - 22);
    flags(cx - 5, cz + 56, cx - 4, Z1 - 14); flags(cx + 4, cz + 56, cx + 5, Z1 - 14);
    claim(844, 356, 853, 365); // the lawn by the south gate where the waymark shrine stands (placeWaymarks)
    dressBacks(() => s, taken, X0 + 5, Z0 + 5, X1 - 5, Z1 - 5, base);

    // ---- Lamps along the streets
    for (let i = 0; i < 10; i++) s.props.push({ t: 'lantern', x: cx + (i % 2 ? 4.6 : -4.4), y: base, z: Z0 + 16 + i * 14, ry: i % 2 ? Math.PI : 0 });
    for (let x = X0 + 12; x < X1 - 6; x += 14) { if (Math.abs(x - cx) < 24) continue; s.props.push({ t: 'lantern', x: x + 0.5, y: base, z: cz - 3.6, ry: 0 }, { t: 'lantern', x: x + 7.5, y: base, z: cz + 4.6, ry: Math.PI }); }

    // Seen from across the plains
    s.impostor.push(
      { x: cx, y: base + 14, z: cz, w: 21, h: 28, d: 21, color: '#8f949c' },
      { x: cx - 7.5, y: base + 18, z: cz - 7.5, w: 7, h: 36, d: 7, color: '#8f949c' },
      { x: cx + 8.5, y: base + 17, z: cz - 7.5, w: 7, h: 34, d: 7, color: '#8f949c' },
      { x: cx - 7.5, y: base + 40.5, z: cz - 7.5, w: 10, h: 9, d: 10, color: '#2f4c78', cone: true },
      { x: cx + 8.5, y: base + 38, z: cz - 7.5, w: 10, h: 8, d: 10, color: '#2f4c78', cone: true },
      { x: cx, y: base + 4.5, z: Z0, w: 140, h: 9, d: 3, color: '#8a8f98' },
      { x: cx, y: base + 4.5, z: Z1, w: 140, h: 9, d: 3, color: '#8a8f98' },
      { x: X0, y: base + 4.5, z: cz, w: 3, h: 9, d: 140, color: '#8a8f98' },
      { x: X1, y: base + 4.5, z: cz, w: 3, h: 9, d: 140, color: '#8a8f98' },
    );
  }

  // ---------------------------------------------------------------- Ansbury's New Town
  /**
   * Greater Ansbury. The old walled city is left exactly as it was; round it the New Town fills a
   * second wall with a gate on each road. Four wards, each its own site so only the nearby ones
   * build their props: the Guild Ward (north, the guildhall and clock tower on their square), the
   * Tilt Ward (east, the tilt-yard), the Minster Ward (south, the minster on its plaza and the
   * Charter Green) and the Shambles (west, the covered market). Terraces fill the rest: shut doors
   * and lit windows mostly, with one house in five open to walk into.
   */
  function buildNewTown(base: number, extra: Site[]) {
    const X0 = 750, X1 = 890, Z0 = 230, Z1 = 370, cx = 820, cz = 300; // the old walls
    const { x0: OX0, x1: OX1, z0: OZ0, z1: OZ1 } = NEW_WALL; // the new
    const ward = (id: string, name: string, x: number, z: number): Site => {
      const w: Site = { id, name, region: 'crownroad', x, z, r: 240, named: false, props: [], rects: [], impostor: [] };
      extra.push(w);
      return w;
    };
    const north = ward('ansbury-guild', 'Guild Ward', cx, 165);
    const east = ward('ansbury-tilt', 'Tilt Ward', 955, cz);
    const south = ward('ansbury-minster', 'Minster Ward', cx, 430);
    const west = ward('ansbury-shambles', 'The Shambles', 685, cz);
    /** The ward whose wall is nearest: that site carries the props built there. */
    const wardAt = (x: number, z: number) => {
      const dn = z - OZ0, ds = OZ1 - z, de = OX1 - x, dw = x - OX0, m = Math.min(dn, ds, de, dw);
      return m === dn ? north : m === ds ? south : m === de ? east : west;
    };
    rect(north, OX0, OZ0, OX1, OZ1); // no wild trees or creatures anywhere inside the new wall

    const taken: [number, number, number, number][] = [];
    const claim = (x0: number, z0: number, x1: number, z1: number) => taken.push([x0, z0, x1, z1]);
    const isFree = (x0: number, z0: number, x1: number, z1: number) => !taken.some((r) => x0 <= r[2] && x1 >= r[0] && z0 <= r[3] && z1 >= r[1]);
    claim(X0 - 17, Z0 - 17, X1 + 17, Z1 + 17); // the old city and the walk round its walls
    // Older things the town grew round: wayside shrines, the old toll tower, farm fields
    // (a farm's fields reach well south of its yard: see buildFarm)
    for (const q of pois) if (q.x > OX0 - 20 && q.x < OX1 + 20 && q.z > OZ0 - 36 && q.z < OZ1 + 14) {
      if (q.kind === 'farm') claim(q.x - 20, q.z - 14, q.x + 19, q.z + 35); else claim(q.x - 14, q.z - 14, q.x + 14, q.z + 14);
    }
    // And the south road's quest spots: Bess Tull's letters and the wolves on the verge
    claim(780, 444, 800, 466);
    claim(OX0 - 2, OZ0 - 2, OX1 + 2, OZ0 + 6); claim(OX0 - 2, OZ1 - 6, OX1 + 2, OZ1 + 2); // inside the new wall, a lane all round
    claim(OX0 - 2, OZ0 - 2, OX0 + 6, OZ1 + 2); claim(OX1 - 6, OZ0 - 2, OX1 + 2, OZ1 + 2);
    claim(OX0, cz - 6, X0 - 17, cz + 6); claim(X1 + 17, cz - 6, OX1, cz + 6); // the avenues to the gates
    claim(cx - 6, OZ0, cx + 6, Z0 - 17); claim(cx - 6, Z1 + 17, cx + 6, OZ1);

    // ---- The new wall: towers at the corners and along it, a gate on each road
    const wallH = 8;
    wallLine(north, OX0, OZ0, OX1, OZ0, base, wallH, B.StoneBrick, [[cx - 4, cx + 4]]);
    wallLine(south, OX0, OZ1, OX1, OZ1, base, wallH, B.StoneBrick, [[cx - 4, cx + 4]]);
    wallLine(west, OX0, OZ0, OX0, OZ1, base, wallH, B.StoneBrick, [[cz - 4, cz + 4]]);
    wallLine(east, OX1, OZ0, OX1, OZ1, base, wallH, B.StoneBrick, [[cz - 4, cz + 4]]);
    gateArch(true, cx - 4, cx + 4, OZ0, base, wallH);
    gateArch(true, cx - 4, cx + 4, OZ1, base, wallH);
    gateArch(false, cz - 4, cz + 4, OX0, base, wallH);
    gateArch(false, cz - 4, cz + 4, OX1, base, wallH);
    for (const [tx, tz] of [[OX0, OZ0], [OX1, OZ0], [OX0, OZ1], [OX1, OZ1]]) {
      tower(wardAt(tx, tz), tx, tz, 9, 14, base, B.StoneBrick, { crenel: true, trim: B.Cobble });
      wardAt(tx, tz).props.push({ t: 'cone', x: tx + 0.5, y: base + 15, z: tz + 0.5, r: 6, h: 6, mat: 'slate' });
    }
    for (const [tx, tz] of [[cx - 7, OZ0], [cx + 7, OZ0], [cx - 7, OZ1], [cx + 7, OZ1], [OX0, cz - 7], [OX0, cz + 7], [OX1, cz - 7], [OX1, cz + 7]]) tower(wardAt(tx, tz), tx, tz, 5, 12, base, B.StoneBrick, { crenel: true, trim: B.Cobble });
    for (const t of [700, 760, 880, 940]) for (const tz of [OZ0, OZ1]) tower(wardAt(t, tz), t, tz, 5, 11, base, B.StoneBrick, { crenel: true });
    for (const t of [190, 245, 355, 420]) for (const tx of [OX0, OX1]) tower(wardAt(tx, t), tx, t, 5, 11, base, B.StoneBrick, { crenel: true });
    for (const [bx, bz, ry, w] of [[cx - 4, OZ0 - 2.5, 0, north], [cx + 5, OZ0 - 2.5, 0, north], [cx - 4, OZ1 + 2.6, Math.PI, south], [cx + 5, OZ1 + 2.6, Math.PI, south]] as const) w.props.push({ t: 'banner', x: bx, y: base + 7.5, z: bz, kind: 'aldermere', ry });

    // ---- Streets: the ring round the old walls, the four avenues, lamps and plane trees
    street(X0 - 15, Z0 - 15, X1 + 15, Z0 - 9);
    street(X0 - 15, Z1 + 9, X1 + 15, Z1 + 15);
    street(X0 - 15, Z0 - 15, X0 - 9, Z1 + 15);
    street(X1 + 9, Z0 - 15, X1 + 15, Z1 + 15);
    street(OX0 + 1, cz - 3, X0 - 16, cz + 3);
    street(X1 + 16, cz - 3, OX1 - 1, cz + 3);
    street(cx - 3, OZ0 + 1, cx + 3, Z0 - 16);
    street(cx - 3, Z1 + 16, cx + 3, OZ1 - 1);
    pave(cx - 24, Z1 + 3, cx + 24, Z1 + 8, base, 'flag'); // the old south gate's yard, now a square
    // Plane trees on the walk between the ring road and the old wall
    for (let t = 0; t < 1; t += 1 / 14) {
      for (const [tx, tz] of [[X0 - 6, Z0 - 4 + t * (Z1 - Z0 + 8)], [X1 + 6, Z0 - 4 + t * (Z1 - Z0 + 8)], [X0 - 4 + t * (X1 - X0 + 8), Z0 - 6], [X0 - 4 + t * (X1 - X0 + 8), Z1 + 6]]) {
        const x = Math.round(tx), z = Math.round(tz);
        if (Math.abs(x - cx) < 8 || Math.abs(z - cz) < 8) continue; // keep the gateways open
        if (Math.abs(z - (Z1 + 6)) < 1 && Math.abs(x - cx) < 26) continue; // and the south gate square
        const g = heightAt(x, z);
        if (Math.abs(g - base) > 1) continue; // (where the walk dips off the bank, no tree: it would hang in the air)
        plantTree(x, z, g, 0.55);
      }
    }
    const lamp = (x: number, z: number, ry = 0) => wardAt(x, z).props.push({ t: 'lantern', x, y: base, z, ry });
    for (let x = OX0 + 10; x < X0 - 18; x += 13) { lamp(x + 0.5, cz - 4.6); lamp(x + 6.5, cz + 4.6, Math.PI); }
    for (let x = X1 + 22; x < OX1 - 6; x += 13) { lamp(x + 0.5, cz - 4.6); lamp(x + 6.5, cz + 4.6, Math.PI); }
    for (let z = OZ0 + 10; z < Z0 - 18; z += 13) { lamp(cx - 4.6, z + 0.5, Math.PI / 2); lamp(cx + 4.6, z + 6.5, -Math.PI / 2); }
    for (let z = Z1 + 22; z < OZ1 - 6; z += 13) { lamp(cx - 4.6, z + 0.5, Math.PI / 2); lamp(cx + 4.6, z + 6.5, -Math.PI / 2); }
    for (let i = 0; i < 12; i++) {
      const t = i / 12;
      lamp(X0 - 8 + t * (X1 - X0 + 16), Z0 - 16.5); lamp(X0 - 8 + t * (X1 - X0 + 16), Z1 + 16.5, Math.PI);
    }

    // ---- Guild Ward: the guildhall and its clock tower on a flagged square with a fountain
    claim(756, 134, 816, 197);
    pave(758, 156, 815, 195, base, 'flag');
    house(north, 764, 138, 28, 15, 2, base, 'slate', 's', { wall: B.StoneBrick, role: 'office' });
    tower(north, 798, 142, 7, 30, base, B.StoneBrick, { trim: B.Cobble });
    north.props.push({ t: 'cone', x: 798.5, y: base + 30, z: 142.5, r: 5, h: 9, mat: 'blue' });
    for (const [gx, gz] of [[798.5, 146.2], [802.2, 142.5]]) north.props.push({ t: 'glow', x: gx, y: base + 25, z: gz, r: 2.6, color: '#fff2c8' }); // the clock faces, lit
    fountain(north, 787, 176, base);
    for (const [bx, bz, ry] of [[778, 176, Math.PI / 2], [796, 176, -Math.PI / 2], [787, 167, Math.PI], [787, 185, 0]] as const) north.props.push({ t: 'bench', x: bx, y: base, z: bz, ry });
    for (const [tx, tz] of [[761, 159], [812, 159], [761, 192], [812, 192]]) plantTree(tx, tz, base, 0.5);
    for (let i = 0; i < 3; i++) north.props.push({ t: 'stall', x: 768 + i * 8, y: base, z: 190, ry: Math.PI, color: ['#2f528f', '#a8382c', '#c8a03a'][i] });
    north.props.push({ t: 'sign', x: 778.5, y: base, z: 157.5, ry: 0, text: 'Guildhall' });
    // The Exchange's desk on the square, where Gideon Wray reads the guilds' book to anyone who asks
    north.props.push({ t: 'desk', x: 775.5, y: base, z: 164.2, ry: Math.PI }, { t: 'sign', x: 772.2, y: base, z: 164.5, ry: 0, text: 'The Exchange' });
    // The Collegium's music presses, out on the square under the clock till Michaelmas (its library cellar floods):
    // two presses of books, the Librarian's desk, a sign (data/content/collegium.ts)
    north.props.push({ t: 'furn', item: 'shelves', x: 796.2, y: base, z: 188.6, ry: Math.PI }, { t: 'furn', item: 'shelves', x: 798.8, y: base, z: 188.6, ry: Math.PI }, { t: 'desk', x: 797.4, y: base, z: 185.0, ry: 0 }, { t: 'furn', item: 'letters', x: 797.4, y: base + 1.02, z: 185.0, ry: 0, tint: 1 }, { t: 'sign', x: 800.6, y: base, z: 187.6, ry: 0, text: 'The Collegium' });

    // ---- Tilt Ward: the tilt-yard, banked stands round a sanded oval with the tilt down the middle
    claim(922, 192, 994, 236);
    tiltYard(east, 958, 214, base);

    // ---- Minster Ward: the minster on its plaza, and the Charter Green
    claim(826, 392, 872, 472);
    minster(south, 840, 396, base);
    pave(826, 437, 872, 470, base, 'flag');
    fountain(south, 849, 456, base);
    for (const [tx, tz] of [[829, 440], [869, 440], [829, 468], [869, 468]]) plantTree(tx, tz, base, 0.5);
    claim(646, 386, 728, 474);
    charterGreen(south, 648, 388, 726, 472, base);

    // ---- The Waits' House, on the north side of the Charter Green: one tall hall with a low stage at
    // the back, benches for anyone who comes to listen, the Great Book on its lectern and the
    // instrument cupboard. The bandstand stands on the Green's west lawn. (data/content/waits.ts)
    {
      const W = WAITS_HOUSE, ws = wardAt(W.x0 + W.w / 2, W.z0 + W.d / 2);
      claim(W.x0 - 2, W.z0 - 2, W.x0 + W.w + 1, W.z0 + W.d + 5);
      house(ws, W.x0, W.z0, W.w, W.d, 1, base, 'slate', 's', { wall: B.StoneBrick, role: 'vacant' });
      for (let x = W.x0 + 1; x < W.x0 + W.w - 1; x++) for (let z = W.z0 + 1; z <= W.z0 + 2; z++) O.set(x, base, z, B.DarkPlanks); // the stage
      for (const [bx, bz] of [[W.x0 + 3.5, W.z0 + 6.5], [W.x0 + 11.5, W.z0 + 6.5], [W.x0 + 3.5, W.z0 + 8.5], [W.x0 + 11.5, W.z0 + 8.5]]) ws.props.push({ t: 'bench', x: bx, y: base, z: bz, ry: 0 });
      ws.props.push({ t: 'furn', item: 'desk', x: W.x0 + 2.5, y: base, z: W.z0 + 4.5, ry: 0 }); // the Great Book's lectern
      ws.props.push({ t: 'furn', item: 'shelves', x: W.x0 + W.w - 1.6, y: base, z: W.z0 + 5, ry: -Math.PI / 2 }); // the instrument cupboard
      for (const lz of [W.z0 + 4, W.z0 + 8]) ws.props.push({ t: 'furn', item: 'lamp', x: W.x0 + W.w / 2, y: base + 3.9, z: lz, ry: 0 });
      for (const bx of [W.x0 + 1.2, W.x0 + W.w - 1.2]) ws.props.push({ t: 'banner', x: bx, y: base + 3, z: W.z0 + 2.5, kind: 'aldermere', ry: Math.PI / 2 });
      ws.props.push({ t: 'sign', x: W.x0 + W.w / 2 + 2.6, y: base, z: W.z0 + W.d + 0.9, ry: 0, text: 'The Waits\' House' });
      for (let x = W.x0 + 5; x <= W.x0 + 9; x++) for (let z = W.z0 + W.d; z <= W.z0 + W.d + 4; z++) O.set(x, base - 1, z, (x + z) % 3 ? B.Gravel : B.Path);
      bandstand(south, BANDSTAND.x, BANDSTAND.z, base);
    }

    // ---- The Shambles: the covered market and its yard
    claim(648, 242, 702, 295);
    pave(650, 244, 700, 293, base, 'cobble');
    shelter(west, 656, 250, 36, 14, base, 'red', 5);
    for (let i = 0; i < 4; i++) for (const [sz, ry] of [[253.5, 0], [260.5, Math.PI]] as const) west.props.push({ t: 'stall', x: 661 + i * 8.5, y: base, z: sz, ry, color: ['#a8382c', '#3f7a3a', '#2f528f', '#c8a03a'][(i + (ry ? 2 : 0)) % 4] });
    for (let i = 0; i < 8; i++) west.props.push({ t: i % 2 ? 'barrel' : 'crate', x: 658 + i * 4.2, y: base, z: 266.5 + (i % 3) * 0.6 });
    west.props.push({ t: 'sign', x: 674.5, y: base, z: 270.5, ry: 0, text: 'The Shambles' });
    fountain(west, 675, 282, base);
    for (const [cx2, cz2, ry] of [[690, 284, 0.4], [658, 286, -0.6]] as const) west.props.push({ t: 'cart', x: cx2, y: base, z: cz2, ry });
    // The Lamplighters' store (data/content/lamplighters.ts): an open shed at the yard's east end, ladders along its back
    // wall and oil under the bench; and Harrowgate's bonded store at the west end, its casks stacked inside. The six lamps
    // of the Shambles round stand on posts round the yard.
    {
      const L = LAMP_STORE, Bs = BONDED_STORE;
      shelter(west, L.x0, L.z0, L.w, L.d, base, 'slate', 4);
      for (let i = 0; i < 4; i++) west.props.push({ t: 'barrel', x: L.x0 + 1.2 + i * 1.1, y: base, z: L.z0 + L.d - 1.2 });
      west.props.push({ t: 'furn', item: 'table', x: L.x0 + 3.5, y: base, z: L.z0 + 1.4, ry: 0 });
      west.props.push({ t: 'furn', item: 'shelves', x: L.x0 + L.w - 0.8, y: base, z: L.z0 + 3, ry: -Math.PI / 2 });
      west.props.push({ t: 'sign', x: L.x0 - 0.8, y: base, z: L.z0 + 0.6, ry: -Math.PI / 2, text: 'The Lamplighters\nLicensed by the Charter' });
      shelter(west, Bs.x0, Bs.z0, Bs.w, Bs.d, base, 'red', 4);
      for (let i = 0; i < 6; i++) west.props.push({ t: i % 3 ? 'barrel' : 'crate', x: Bs.x0 + 1.2 + (i % 3) * 1.6, y: base, z: Bs.z0 + 1.5 + Math.floor(i / 3) * 1.6 });
      west.props.push({ t: 'sign', x: Bs.x0 + Bs.w + 0.8, y: base, z: Bs.z0 + 0.6, ry: Math.PI / 2, text: 'Harrowgate & Daughters\nBonded. Keep out.' });
      for (const [lx, lz] of LAMP_ROUND) west.props.push({ t: 'lantern', x: lx, y: base, z: lz, ry: 0 });
    }

    // ---- The Counting House's head office (data/company.ts), on East Avenue by the gate the sea road
    // leaves by: its own ground claimed first, so the terraces grow round it
    claim(956, 280, 979, 293);
    countingHouse(east, 957, 281, base);

    // ---- Terraces: pairs of rows back to back, a lane in front of each, gardens and yards between
    const roofs: PropDesc['mat'][] = ['slate', 'blue', 'red', 'slate', 'blue', 'red', 'thatch'];
    const walls = [B.Plaster, B.Plaster, B.Planks, B.StoneBrick, B.Plaster];
    let n = 0;
    const plot = (x0: number, z0: number, w: number, d: number, door: 'n' | 's' | 'e' | 'w', front = false) => {
      if (!isFree(x0 - 1, z0 - 1, x0 + w, z0 + d)) return false;
      claim(x0 - 1, z0 - 1, x0 + w, z0 + d);
      const h = hash2(x0, z0, 41);
      const open = front ? h < 0.35 : h < 0.2;
      const s = wardAt(x0 + w / 2, z0 + d / 2);
      house(s, x0, z0, w, d, h < 0.55 ? 2 : h < 0.62 ? 3 : 1, base, roofs[Math.floor(hash2(x0, z0, 143) * roofs.length)], door, {
        wall: walls[Math.floor(h * 113) % walls.length], closed: !open, signs: front && !open && hash2(x0, z0, 97) < 0.55 ? Math.floor(hash2(x0, z0, 99) * 6) : undefined,
        role: open ? (front ? (h < 0.06 ? 'inn' : h < 0.24 ? 'shop' : 'workshop') : h < 0.05 ? 'inn' : h < 0.1 ? 'shop' : h < 0.14 ? 'workshop' : 'home') : undefined,
      });
      n++;
      return true;
    };
    // Street fronts first: tall houses and shops shoulder to shoulder down both sides of each
    // avenue, doors onto it, over a flagged pavement
    const pavement = (x0: number, z0: number, x1: number, z1: number) => {
      for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (!(Math.abs(x - cx) <= 3 && Math.abs(z - cz) <= 3)) O.set(x, base - 1, z, hash2(x, z, 151) < 0.08 ? B.StoneBrick : B.Flagstone);
    };
    pavement(OX0 + 4, cz - 7, X0 - 16, cz - 4); pavement(OX0 + 4, cz + 4, X0 - 16, cz + 7);
    pavement(X1 + 16, cz - 7, OX1 - 4, cz - 4); pavement(X1 + 16, cz + 4, OX1 - 4, cz + 7);
    pavement(cx - 7, OZ0 + 4, cx - 4, Z0 - 16); pavement(cx + 4, OZ0 + 4, cx + 7, Z0 - 16);
    pavement(cx - 7, Z1 + 16, cx - 4, OZ1 - 4); pavement(cx + 4, Z1 + 16, cx + 7, OZ1 - 4);
    const fw = (x: number, z: number) => 7 + Math.floor(hash2(x, z, 77) * 3);
    for (let x = OX0 + 8; x + 10 <= X0 - 18; x += 0) { const w = fw(x, cz); plot(x, cz - 14, w, 7, 's', true); plot(x, cz + 8, w, 7, 'n', true); x += w + 1; }
    for (let x = X1 + 19; x + 10 <= OX1 - 6; x += 0) { const w = fw(x, cz); plot(x, cz - 14, w, 7, 's', true); plot(x, cz + 8, w, 7, 'n', true); x += w + 1; }
    for (let z = OZ0 + 8; z + 10 <= Z0 - 18; z += 0) { const d = fw(cx, z); plot(cx - 14, z, 7, d, 'e', true); plot(cx + 8, z, 7, d, 'w', true); z += d + 1; }
    for (let z = Z1 + 19; z + 10 <= OZ1 - 8; z += 0) { const d = fw(cx, z); plot(cx - 14, z, 7, d, 'e', true); plot(cx + 8, z, 7, d, 'w', true); z += d + 1; }
    for (let z = OZ0 + 10; z + 14 <= OZ1 - 8; z += 21) {
      for (let x = OX0 + 9; x + 9 <= OX1 - 8; x += 12) {
        const w = 8 + Math.floor(hash2(x, z, 43) * 3), d = 6 + Math.floor(hash2(x, z, 47) * 2);
        // Leave a yard or garden now and then, so a street isn't one long wall
        if (hash2(x, z, 53) < 0.1) continue;
        const a = plot(x, z, w, d, 'n'), b = hash2(x + 3, z, 59) < 0.15 ? false : plot(x, z + 7, w, d, 's');
        // The lane in front of each row
        const ward0 = wardAt(x + w / 2, z + 4);
        for (const [made, lz] of [[a, z - 2], [a, z - 1], [b, z + 14], [b, z + 15]] as const) if (made) for (let lx = x - 1; lx <= x + 11; lx++) {
          if (!isFree(lx, lz, lx, lz)) continue;
          const hh = hash2(lx, lz, 61);
          O.set(lx, base - 1, lz, hh < 0.55 ? B.Path : hh < 0.85 ? B.Gravel : B.Cobble);
          claim(lx, lz, lx, lz);
        }
        if (a && hash2(x, z, 67) < 0.25 && isFree(x + 4, z - 4, x + 4, z - 4)) ward0.props.push({ t: 'lantern', x: x + 4.5, y: base, z: z - 3.5, ry: 0 });
        // A kitchen garden or a tree in the gap behind the pair
        if (a && b && hash2(x, z, 71) < 0.35 && isFree(x + 3, z + 17, x + 6, z + 20)) {
          for (let gz = z + 17; gz <= z + 19; gz++) for (let gx = x + 1; gx <= x + 7; gx++) O.set(gx, base - 1, gz, (gz - z) % 2 ? B.Farmland : B.Dirt);
          claim(x, z + 16, x + 8, z + 21);
        } else if (a && b && hash2(x, z, 73) < 0.4 && isFree(x + 4, z + 18, x + 4, z + 18)) { plantTree(x + 4, z + 18, base, 0.45); claim(x + 1, z + 15, x + 7, z + 21); }
      }
    }

    // ---- The backs: no bare lawn inside the walls (dressBacks)
    dressBacks(wardAt, taken, OX0 + 8, OZ0 + 8, OX1 - 8, OZ1 - 8, base);

    // Seen from across the plains: the new wall, the minster tower, the clock tower
    north.impostor.push(
      { x: cx, y: base + 4, z: OZ0, w: OX1 - OX0, h: 8, d: 3, color: '#8a8f98' },
      { x: cx, y: base + 4, z: OZ1, w: OX1 - OX0, h: 8, d: 3, color: '#8a8f98' },
      { x: OX0, y: base + 4, z: cz, w: 3, h: 8, d: OZ1 - OZ0, color: '#8a8f98' },
      { x: OX1, y: base + 4, z: cz, w: 3, h: 8, d: OZ1 - OZ0, color: '#8a8f98' },
      { x: 836, y: base + 16, z: 432, w: 7, h: 33, d: 7, color: '#9a9ea6' },
      { x: 836, y: base + 38, z: 432, w: 8, h: 11, d: 8, color: '#4a5260', cone: true },
      { x: 798, y: base + 15, z: 142, w: 7, h: 30, d: 7, color: '#9a9ea6' },
    );
  }

  /**
   * The backs of a town: whatever its streets, houses and squares leave over inside x0..x1, z0..z1
   * becomes yards and gardens, six blocks at a time (dressPlot), then what's too narrow for that
   * three at a time: a shrub in a bed of flowers, a planter, a bench, a woodpile, a stack of barrels.
   */
  function dressBacks(siteAt: (x: number, z: number) => Site, taken: [number, number, number, number][], x0: number, z0: number, x1: number, z1: number, base: number) {
    // What's taken, as a grid over the area: a town keeps hundreds of claims, and this asks about every cell
    const W = x1 - x0 + 1, H = z1 - z0 + 1, grid = new Uint8Array(W * H);
    const mark = (a: number, b: number, c: number, d: number) => { for (let z = Math.max(b, z0); z <= Math.min(d, z1); z++) for (let x = Math.max(a, x0); x <= Math.min(c, x1); x++) grid[(z - z0) * W + (x - x0)] = 1; };
    for (const r of taken) mark(r[0], r[1], r[2], r[3]);
    const isFree = (a: number, b: number, c: number, d: number) => {
      if (a < x0 || b < z0 || c > x1 || d > z1) return false;
      for (let z = b; z <= d; z++) for (let x = a; x <= c; x++) if (grid[(z - z0) * W + (x - x0)]) return false;
      return true;
    };
    const claim = (a: number, b: number, c: number, d: number) => { mark(a, b, c, d); taken.push([a, b, c, d]); };
    for (let z = z0; z + 6 <= z1; z += 6) for (let x = x0; x + 6 <= x1; x += 6) {
      if (!isFree(x, z, x + 5, z + 5)) continue;
      claim(x, z, x + 5, z + 5);
      dressPlot(siteAt(x + 3, z + 3), x, z, base, hash2(x, z, 131));
    }
    for (let z = z0; z + 3 <= z1; z += 3) for (let x = x0; x + 3 <= x1; x += 3) {
      if (!isFree(x, z, x + 2, z + 2)) continue;
      claim(x, z, x + 2, z + 2);
      const h = hash2(x, z, 139), st = siteAt(x + 1, z + 1);
      if (h < 0.3) {
        // A shrub in a bed of turned earth with flowers round it
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) O.set(x + i, base - 1, z + j, B.Farmland);
        O.set(x + 1, base, z + 1, B.OakLeaves);
        st.props.push({ t: 'windowBox', x: x + 1.5, y: base - 0.1, z: z + 0.45, ry: Math.PI }, { t: 'windowBox', x: x + 1.5, y: base - 0.1, z: z + 2.55, ry: 0 });
      } else if (h < 0.48) st.props.push({ t: 'planter', x: x + 1.5, y: base, z: z + 1.5, ry: h * 40 > 9 ? Math.PI / 2 : 0, tint: Math.floor(h * 100) % 2 });
      else if (h < 0.6) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) O.set(x + i, base - 1, z + j, B.Gravel); st.props.push({ t: 'bench', tint: -1, x: x + 1.5, y: base, z: z + 1.5, ry: h * 77 > 40 ? Math.PI / 2 : 0 }); }
      else if (h < 0.7) st.props.push({ t: 'woodpile', x: x + 1.5, y: base, z: z + 1.2, ry: h * 99 > 60 ? Math.PI : 0, len: 2 });
      else if (h < 0.8) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) O.set(x + i, base - 1, z + j, B.Cobble); st.props.push({ t: 'barrel', x: x + 1, y: base, z: z + 1 }, { t: 'barrel', x: x + 1.9, y: base, z: z + 1.5 }, { t: 'crate', x: x + 1.3, y: base, z: z + 2.1, ry: h * 7 }); }
      else if (h < 0.9) O.set(x + 1, base, z + 1, B.OakLeaves);
    }
    // Whatever is still bare ground is a town's ground: setts and cobbles, worn to gravel here and there
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      if (!isFree(x, z, x, z)) continue;
      const h = hash2(x, z, 141);
      O.set(x, base - 1, z, h < 0.5 ? B.Cobble : h < 0.8 ? B.StoneBrick : h < 0.93 ? B.Gravel : B.MossyCobble);
    }
  }

  /**
   * A six-block patch of a town's backs, with a walk round it: a hedged garden with flowers, a
   * cobbled yard (woodpile, barrels, the washing), a little flagged square with a well or a statue
   * and benches, an allotment in rows, or an old fruit tree on the grass. h picks which.
   */
  function dressPlot(s: Site, x: number, z: number, base: number, h: number) {
    const walk = (cx: number, cz: number) => O.set(cx, base - 1, cz, hash2(cx, cz, 133) < 0.6 ? B.Gravel : B.Path);
    for (let i = 0; i < 6; i++) { walk(x + i, z); walk(x + i, z + 5); walk(x, z + i); walk(x + 5, z + i); }
    const X = x + 1, Z = z + 1; // the 4 x 4 inside
    const ring = (f: (cx: number, cz: number) => void) => { for (let i = 0; i < 4; i++) { f(X + i, Z); f(X + i, Z + 3); } for (let i = 1; i < 3; i++) { f(X, Z + i); f(X + 3, Z + i); } };
    if (h < 0.28) {
      // A garden inside a clipped hedge, the gate in the middle of the south side
      ring((cx, cz) => { if (cz === Z + 3 && (cx === X + 1 || cx === X + 2)) { O.set(cx, base - 1, cz, B.Path); return; } O.set(cx, base, cz, B.OakLeaves); });
      s.props.push({ t: 'planter', x: X + 2, y: base, z: Z + 1.6, ry: 0, tint: Math.floor(h * 30) % 2 });
      if (h < 0.14) s.props.push({ t: 'bench', tint: -1, x: X + 2, y: base, z: Z + 2.5, ry: 0 });
    } else if (h < 0.52) {
      // A working yard: cobbles, a woodpile against the back, barrels, the washing out
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) O.set(X + i, base - 1, Z + j, hash2(X + i, Z + j, 137) < 0.65 ? B.Cobble : B.Gravel);
      s.props.push({ t: 'woodpile', x: X + 2, y: base, z: Z + 0.2, ry: 0, len: 2.4 });
      s.props.push({ t: 'barrel', x: X + 0.6, y: base, z: Z + 3.3 }, { t: 'crate', x: X + 3.3, y: base, z: Z + 3.2, ry: h * 9 });
      if (h < 0.4) s.props.push({ t: 'washLine', x: X + 2, y: base, z: Z + 2, ry: 0, len: 3.6 });
      else s.props.push({ t: 'cart', x: X + 2, y: base, z: Z + 2.2, ry: Math.PI / 2 + (h - 0.45) * 3 });
    } else if (h < 0.7) {
      // A little square: flagstones, and in the middle what the square was laid out round. One in three
      // has one of the city's monuments while any are left to stand; the rest have water or shade.
      const paved = Math.floor(hash2(X, Z, 213) * 3);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) O.set(X + i, base - 1, Z + j, paved === 0 ? ((i + j) % 2 ? B.StoneBrick : B.Cobble) : paved === 1 ? (i === 0 || j === 0 || i === 3 || j === 3 ? B.StoneBrick : B.Cobble) : (hash2(X + i, Z + j, 217) < 0.7 ? B.Cobble : B.Gravel));
      const ry = Math.floor(h * 40) * (Math.PI / 2), mid = [[X + 1, Z + 1], [X + 2, Z + 1], [X + 1, Z + 2], [X + 2, Z + 2]];
      const mon = h >= 0.6 ? takeMonument('ansbury', X + 2, base, Z + 2, ry) : null;
      const kind = mon ? -1 : Math.floor(hash2(X, Z, 211) * 6);
      if (mon) {
        s.props.push({ t: 'monument', monument: mon.id, x: X + 2, y: base, z: Z + 2, ry: mon.model === 'rider' ? (Math.floor(h * 40) % 2 ? Math.PI : 0) : ry }); // (the rider runs north-south, clear of the benches)
        for (const [bx, bz] of mid) for (let y = base; y < base + 3; y++) O.set(bx, y, bz, B.Barrier);
      } else if (kind <= 1) {
        // An old covered well, its roof whatever the ward had to hand
        s.props.push({ t: 'well', x: X + 2, y: base, z: Z + 2, ry: kind * Math.PI / 2, mat: (['red', 'slate', 'thatch'] as const)[Math.floor(hash2(X, Z, 219) * 3)] });
        for (const [bx, bz] of mid) O.set(bx, base, bz, B.Barrier);
      } else if (kind === 2) {
        s.props.push({ t: 'pump', x: X + 2, y: base, z: Z + 2, ry, tint: Math.floor(hash2(X, Z, 221) * 3) });
        for (const [bx, bz] of mid) O.set(bx, base, bz, B.Barrier);
      } else if (kind === 3) {
        s.props.push({ t: 'trough', x: X + 2, y: base, z: Z + 2, ry: h * 40 % 2 < 1 ? 0 : Math.PI / 2 });
      } else if (kind === 4) {
        s.props.push({ t: 'wellhead', x: X + 2, y: base, z: Z + 2, ry });
        for (const [bx, bz] of mid) O.set(bx, base, bz, B.Barrier);
      } else {
        // A plane tree with a seat built round it
        plantTree(X + 2, Z + 2, base, 0.2);
        s.props.push({ t: 'ringSeat', x: X + 2.5, y: base, z: Z + 2.5, ry: 0 });
      }
      if (kind !== 5) {
        const side = Math.floor(hash2(X, Z, 223) * 4);
        if (side !== 3 && !mon) s.props.push({ t: 'planter', x: X + 2, y: base, z: side === 1 ? Z + 0.45 : Z + 3.55, ry: 0, tint: Math.floor(hash2(X, Z, 225) * 3) });
        // (a monument's bench stands back at the square's edge, clear of the wider plinths)
        const out = mon ? 0.6 : 0;
        if (side !== 2) s.props.push(side === 0 ? { t: 'bench', tint: -1, x: X + 0.3 - out, y: base, z: Z + 2, ry: Math.PI / 2 } : { t: 'bench', tint: -1, x: X + 3.7 + out, y: base, z: Z + 2, ry: -Math.PI / 2 });
      }
    } else if (h < 0.86) {
      // An allotment: dug rows and a path between, a water butt at the end
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) O.set(X + i, base - 1, Z + j, i % 2 ? B.Path : B.Farmland);
      s.props.push({ t: 'barrel', x: X + 3.4, y: base, z: Z + 0.5 });
    } else {
      // An old fruit tree on the grass, and a bench under it
      plantTree(X + 2, Z + 2, base, 0.35);
      s.props.push({ t: 'bench', tint: -1, x: X + 2, y: base, z: Z + 3.4, ry: 0 });
    }
  }

  /** A stone hall with tall lancet windows, buttress lines and a broad doorway (no door leaf). */
  function stoneHall(s: Site, x0: number, z0: number, w: number, d: number, h: number, base: number, door: 'n' | 's' | 'e' | 'w' | null) {
    rect(s, x0 - 2, z0 - 2, x0 + w + 1, z0 + d + 1);
    for (let z = z0; z < z0 + d; z++) for (let x = x0; x < x0 + w; x++) {
      foundation(x, z, base, B.StoneBrick);
      O.set(x, base - 1, z, (x + z) % 2 ? B.StoneBrick : B.Cobble);
      clearUp(x, z, base, base + h + 14);
      const ex = x === x0 || x === x0 + w - 1, ez = z === z0 || z === z0 + d - 1;
      if (!ex && !ez) continue;
      const along = ez ? x - x0 : z - z0, span = ez ? w : d;
      for (let y = base; y < base + h; y++) {
        const ly = y - base;
        let id: number = B.StoneBrick;
        if (ex && ez) id = B.Cobble;
        else if (along % 4 === 0) id = B.Cobble;
        else if (ly >= 3 && ly <= h - 3 && along % 4 === 2 && along > 1 && along < span - 2) id = B.Window;
        else if (ly === h - 1) id = B.Cobble;
        O.set(x, y, z, id);
      }
    }
    if (door) {
      const dx = door === 'n' || door === 's' ? x0 + Math.floor(w / 2) : door === 'e' ? x0 + w - 1 : x0;
      const dz = door === 'e' || door === 'w' ? z0 + Math.floor(d / 2) : door === 's' ? z0 + d - 1 : z0;
      for (let i = -1; i <= 1; i++) for (let y = base; y < base + 4; y++) {
        const x = door === 'n' || door === 's' ? dx + i : dx, z = door === 'n' || door === 's' ? dz : dz + i;
        O.set(x, y, z, B.Air);
      }
    }
  }

  /**
   * A house of the Counting House (data/company.ts): its office in dressed stone, the clerk's counter
   * across the room with the ledgers on the shelves behind, the factor's desk by the wall, the strongbox,
   * lamps; a plank warehouse beside it, closed and stacked; the Company's banners either side of the
   * door and its name over the forecourt. (x0, z0) is the office's corner, its door to the south.
   */
  function countingHouse(s: Site, x0: number, z0: number, base: number, W = 14) {
    const D = 12, y = base, mid = x0 + W / 2;
    stoneHall(s, x0, z0, W, D, 9, base, 's');
    s.props.push({ t: 'roof', x: mid, y: base + 9, z: z0 + D / 2, len: D, span: W, rise: roofRise(W), ry: Math.PI / 2, mat: 'blue' });
    const F = (item: string, x: number, z: number, ry = 0, tint = 0, yy = y) => s.props.push({ t: 'furn', item, x, y: yy, z, ry, tint });
    // The clerk's counter, the ledgers behind it, the strongbox and the letters waiting
    for (const dx of [-2.4, 0, 2.4]) F('counter', mid + 0.5 + dx, z0 + 4.5, 0);
    for (let i = 0; i < (W >= 14 ? 5 : 4); i++) F('shelves', x0 + 2.5 + i * 2.2, z0 + 1.4, 0, 1);
    F('strongbox', x0 + 1.6, z0 + 1.6, 0); F('letters', mid + 0.5 - 2.4, z0 + 4.5, 0, 1, y + 1.02); F('letters', mid + 0.5 + 2.4, z0 + 4.5, 0, 2, y + 1.02);
    // The factor's desk and a second for the supercargoes, either wall
    F('desk', x0 + 1.7, z0 + 8, Math.PI / 2); F('chair', x0 + 2.9, z0 + 8, -Math.PI / 2);
    F('desk', x0 + W - 1.7, z0 + 8, -Math.PI / 2); F('chair', x0 + W - 2.9, z0 + 8, Math.PI / 2);
    F('rug', mid + 0.5, z0 + 8, 0, 0);
    F('crate', x0 + W - 1.8, z0 + 2.2); F('crate', x0 + W - 2.6, z0 + 2.4); F('barrel', x0 + W - 1.8, z0 + 4.2);
    for (const [x, z] of [[mid + 0.5, z0 + 3], [mid + 0.5, z0 + 8.5]] as const) F('lamp', x, z, 0, 0, y + 5.4);
    s.props.push({ t: 'banner', x: mid + 0.5, y: y + 5.6, z: z0 + 0.9, kind: 'company' });
    // The front: its name, two banners by the door, lamps
    s.props.push({ t: 'sign', x: x0 + 3.5, y, z: z0 + D + 1.4, ry: 0, text: 'The Counting House' });
    for (const dx of [-3, 4]) s.props.push({ t: 'banner', x: mid + dx, y: y + 6.2, z: z0 + D + 0.15, kind: 'company', ry: Math.PI });
    for (const dx of [-5.5, 6.5]) s.props.push({ t: 'lantern', x: mid + dx, y, z: z0 + D + 0.6 });
    // The bonded warehouse: planks, closed, the Company's cargo stacked at its door
    house(s, x0 + W + 1, z0 + 1, 7, D - 2, 2, base, 'slate', 's', { wall: B.Planks, closed: true, chimney: false });
    for (let k = 0; k < 3; k++) s.props.push({ t: 'crate', x: x0 + W + 1.8 + k * 0.8, y, z: z0 + D - 0.4, ry: k * 0.3 });
    s.props.push({ t: 'crate', x: x0 + W + 2.2, y: y + 0.6, z: z0 + D - 0.4, ry: 0.2 }, { t: 'barrel', x: x0 + W + 6.4, y, z: z0 + D - 0.4 });
  }

  /** The minster: nave and transepts in stone under slate, a bell tower and spire at the west front. */
  function minster(s: Site, x0: number, z0: number, base: number) {
    const NW = 16, ND = 40, H = 13, tz = z0 + 8, TW = 34, TD = 12;
    stoneHall(s, x0 - 9, tz, TW, TD, H, base, null);
    stoneHall(s, x0, z0, NW, ND, H, base, 's');
    // Open the crossing: the nave and the transept are one space inside
    for (let y = base; y < base + H; y++) {
      for (let z = z0 + 1; z < z0 + ND - 1; z++) for (let x = x0 + 1; x < x0 + NW - 1; x++) O.set(x, y, z, B.Air);
      for (let z = tz + 1; z < tz + TD - 1; z++) for (let x = x0 - 8; x < x0 + NW + 8; x++) O.set(x, y, z, B.Air);
    }
    s.props.push({ t: 'roof', x: x0 + NW / 2, y: base + H, z: z0 + ND / 2, len: ND, span: NW, rise: roofRise(NW), ry: Math.PI / 2, mat: 'slate' });
    s.props.push({ t: 'roof', x: x0 + NW / 2, y: base + H, z: tz + TD / 2, len: TW, span: TD, rise: roofRise(TD), ry: 0, mat: 'slate' });
    tower(s, x0 - 4, z0 + ND - 4, 7, H + 20, base, B.StoneBrick, { trim: B.Cobble });
    s.props.push({ t: 'cone', x: x0 - 3.5, y: base + H + 20, z: z0 + ND - 3.5, r: 4.6, h: 12, mat: 'slate' });
    // Inside: pews down both sides of the aisle, the altar under the north window, lamps on chains
    for (let z = z0 + 18; z < z0 + ND - 4; z += 2.6) for (const px of [x0 + 4.2, x0 + NW - 4.2]) s.props.push({ t: 'bench', x: px, y: base, z, ry: 0 });
    s.props.push({ t: 'furn', item: 'counter', x: x0 + NW / 2, y: base, z: z0 + 3.2, ry: 0 });
    s.props.push({ t: 'furn', item: 'candles', x: x0 + NW / 2 - 0.6, y: base + 1.05, z: z0 + 3.2, ry: 0 }, { t: 'furn', item: 'candles', x: x0 + NW / 2 + 0.7, y: base + 1.05, z: z0 + 3.2, ry: 1 });
    s.props.push({ t: 'glow', x: x0 + NW / 2, y: base + 2, z: z0 + 3.2, r: 2, color: '#ffe0a8' });
    for (const [bx, bz] of [[x0 + 1.2, z0 + 6], [x0 + NW - 1.2, z0 + 6]]) s.props.push({ t: 'banner', x: bx, y: base + 9, z: bz, kind: 'aldermere', ry: Math.PI / 2 });
    for (const lz of [z0 + 6, z0 + 14, z0 + 22, z0 + 30]) s.props.push({ t: 'furn', item: 'lamp', x: x0 + NW / 2, y: base + H - 2, z: lz, ry: 0 });
    for (const lx of [x0 - 4, x0 + NW + 4]) s.props.push({ t: 'furn', item: 'lamp', x: lx, y: base + H - 2, z: tz + TD / 2, ry: 0 });
    s.props.push({ t: 'sign', x: x0 + NW / 2 + 4.5, y: base, z: z0 + ND + 2.5, ry: 0, text: 'The Minster' });
  }

  /** A fountain: a stone basin of water round a column, on a square. */
  function fountain(s: Site, x: number, z: number, base: number) {
    rect(s, x - 4, z - 4, x + 4, z + 4);
    for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dz);
      if (d > 3.4) continue;
      O.set(x + dx, base - 2, z + dz, B.Cobble);
      if (d > 2.4) { O.set(x + dx, base - 1, z + dz, B.StoneBrick); O.set(x + dx, base, z + dz, B.StoneBrick); }
      else { O.set(x + dx, base - 1, z + dz, B.Water); O.set(x + dx, base, z + dz, B.Water); }
    }
    for (let y = base - 1; y < base + 3; y++) O.set(x, y, z, y === base + 2 ? B.Cobble : B.StoneBrick);
    s.props.push({ t: 'glow', x: x + 0.5, y: base + 3.4, z: z + 0.5, r: 2, color: '#cfe8ff' });
  }

  /** The tilt-yard: an oval sanded floor, three banks of stands, the tilt barrier, pavilions. */
  function tiltYard(s: Site, ex: number, ez: number, base: number) {
    const a = 28, b = 17;
    rect(s, ex - a - 4, ez - b - 4, ex + a + 4, ez + b + 4);
    for (let z = ez - b - 4; z <= ez + b + 4; z++) for (let x = ex - a - 4; x <= ex + a + 4; x++) {
      const d = Math.sqrt(((x - ex) / a) ** 2 + ((z - ez) / b) ** 2);
      if (d > 1.36) continue;
      foundation(x, z, base);
      clearUp(x, z, base, base + 8);
      if (d < 1) { O.set(x, base - 1, z, hash2(x, z, 81) < 0.8 ? B.Sand : B.Gravel); continue; }
      const gate = Math.abs(z - ez) <= 2 && Math.abs(x - ex) > a * 0.8;
      if (gate) { O.set(x, base - 1, z, B.Gravel); continue; }
      const tier = d < 1.12 ? 1 : d < 1.24 ? 2 : 3;
      for (let y = base; y < base + tier; y++) O.set(x, y, z, tier === 3 && y === base + 2 ? B.StoneBrick : B.Planks);
      if (tier === 3) { O.set(x, base + 3, z, B.StoneBrick); if ((x + z) % 2 === 0) O.set(x, base + 4, z, B.StoneBrick); }
    }
    fence(s, ex - 18, ez, ex + 18, ez); // the tilt
    for (const [px, pz, ry, col] of [[ex - a - 9, ez - 9, Math.PI / 2, '#a8382c'], [ex + a + 9, ez + 9, -Math.PI / 2, '#2f528f']] as const) s.props.push({ t: 'tent', x: px, y: base, z: pz, ry, color: col });
    for (const [bx, bz] of [[ex - 14, ez - b - 2.2], [ex, ez - b - 3.2], [ex + 14, ez - b - 2.2], [ex - 14, ez + b + 2.2], [ex + 14, ez + b + 2.2]]) s.props.push({ t: 'banner', x: bx, y: base + 7.2, z: bz, kind: 'aldermere' });
    s.props.push({ t: 'sign', x: ex - a - 5.5, y: base, z: ez - 3.5, ry: Math.PI / 2, text: 'The Tilt-yard' });
  }

  /** The Charter Green: gravel walks, lawns, a pond, a hedge maze of a garden, benches, old trees. */
  function charterGreen(s: Site, x0: number, z0: number, x1: number, z1: number, base: number) {
    rect(s, x0, z0, x1, z1);
    const mx = Math.round((x0 + x1) / 2), mz = Math.round((z0 + z1) / 2);
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      foundation(x, z, base, B.Dirt);
      clearUp(x, z, base, base + 10);
      const walk = Math.abs(x - mx) <= 1 || Math.abs(z - mz) <= 1 || Math.abs(Math.hypot(x - mx, z - mz) - 22) < 1.2;
      O.set(x, base - 1, z, walk ? (hash2(x, z, 91) < 0.75 ? B.Gravel : B.Path) : B.Grass);
      const edge = x === x0 || x === x1 || z === z0 || z === z1;
      if (edge && !(Math.abs(x - mx) <= 2 || Math.abs(z - mz) <= 2)) O.set(x, base, z, B.OakLeaves); // a clipped hedge round it
    }
    // The pond, east of the cross walks
    const px = mx + 22, pz = mz - 16;
    for (let dz = -7; dz <= 7; dz++) for (let dx = -10; dx <= 10; dx++) {
      const d = Math.hypot(dx / 10, dz / 7);
      if (d > 1) continue;
      O.set(px + dx, base - 2, pz + dz, B.Clay);
      O.set(px + dx, base - 1, pz + dz, d > 0.85 ? B.Sand : B.Water);
    }
    for (const [tx, tz] of [[x0 + 8, z0 + 8], [x1 - 8, z0 + 8], [x0 + 8, z1 - 8], [x1 - 8, z1 - 8], [mx - 14, mz + 14], [mx + 14, mz + 14], [mx - 14, mz - 14], [mx - 30, mz + 4], [mx + 30, mz + 22]]) plantTree(tx, tz, base, 0.7);
    // A statue on the crossing: the first Speaker, on a plinth
    for (let y = base; y < base + 5; y++) O.set(mx, y, mz, y < base + 2 ? B.StoneBrick : B.Cobble);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) O.set(mx + dx, base, mz + dz, B.StoneBrick);
    for (const [bx, bz, ry] of [[mx - 5, mz - 3, 0], [mx + 5, mz + 3, Math.PI], [mx - 3, mz + 5, Math.PI / 2], [mx + 3, mz - 5, -Math.PI / 2]] as const) s.props.push({ t: 'bench', x: bx, y: base, z: bz, ry });
    for (const [lx, lz] of [[mx - 2.5, z0 + 6], [mx + 2.5, z1 - 6], [x0 + 6, mz - 2.5], [x1 - 6, mz + 2.5]]) s.props.push({ t: 'lantern', x: lx, y: base, z: lz });
    s.props.push({ t: 'sign', x: mx + 3.5, y: base, z: z0 + 2.5, ry: 0, text: 'The Charter Green' });
  }

  /** A bandstand: an eight-sided stage a step up off the grass, six posts and a pointed roof. */
  function bandstand(s: Site, cx: number, cz: number, base: number) {
    const fx = Math.floor(cx), fz = Math.floor(cz);
    for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) {
      const r = Math.max(Math.abs(dx), Math.abs(dz)) * 0.9 + Math.min(Math.abs(dx), Math.abs(dz)) * 0.42;
      if (r > 4) continue;
      const x = fx + dx, z = fz + dz;
      foundation(x, z, base, B.StoneBrick);
      O.set(x, base, z, r > 3.2 ? B.StoneBrick : B.Planks);
      clearUp(x, z, base + 1, base + 6);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6, x = fx + Math.round(Math.cos(a) * 3.2), z = fz + Math.round(Math.sin(a) * 3.2);
      if (z > fz + 2) continue; // the front stays open toward the Green
      for (let y = base + 1; y <= base + 3; y++) O.set(x, y, z, B.OakLog);
    }
    s.props.push({ t: 'cone', x: cx, y: base + 4, z: cz, r: 5, h: 3, mat: 'red' });
    s.props.push({ t: 'lantern', x: cx + 4.6, y: base, z: cz + 3.6, ry: Math.PI });
    rect(s, fx - 5, fz - 5, fx + 5, fz + 5);
  }

  /**
   * Carne Barrow: a long grass mound on Tolmen Moor, a stone passage into it from the east between
   * two standing stones, and a chamber at the far end. The frost brought part of the chamber roof
   * down last winter, so a little daylight gets in. A niche in the chamber's north wall held a bone
   * whistle (data/content/waits.ts).
   */
  /**
   * Carne Cross: a granite chapel on Tolmen Moor that lost its roof a hundred years ago and its parish fifty before that
   * (data/lorebooks.ts, "What the Moor Says About Bells"). Walls standing to the eaves in places and to the knee in
   * others, the floor gone to turf, a slate sill under the bellcote at the west end where the bell still hangs. And a
   * drover's stone hut down the slope to the east, turf-roofed, with its door to the wind (Hal Pentreath's).
   */
  function buildCarneCross(s: Site) {
    const cx = CARNE_CROSS.x, cz = CARNE_CROSS.z, G = heightAt(cx, cz);
    s.r = 120;
    rect(s, cx - 8, cz - 12, cx + 8, cz + 12);
    // the floor: levelled turf, flags where the aisle was
    for (let z = cz - 10; z <= cz + 10; z++) for (let x = cx - 6; x <= cx + 6; x++) {
      const h = heightAt(x, z);
      for (let y = Math.min(h, G) - 2; y < G; y++) O.set(x, y, z, B.Dirt);
      for (let y = G; y < Math.max(h, G) + 3; y++) O.set(x, y, z, B.Air);
      O.set(x, G - 1, z, Math.abs(x - cx) <= 1 && hash2(x, z, 71) < 0.7 ? B.Cobble : B.Grass);
    }
    // the walls, broken: full height by the bellcote, falling away toward the east end
    for (let z = cz - 10; z <= cz + 10; z++) for (let x = cx - 6; x <= cx + 6; x++) {
      const wall = x === cx - 6 || x === cx + 6 || z === cz - 10 || z === cz + 10;
      if (!wall) continue;
      if (z === cz + 10 && Math.abs(x - cx) <= 1) continue; // the east doorway
      const k = (z - (cz - 10)) / 20, full = 6 - Math.round(k * 4 + hash2(x, z, 73) * 2.2);
      for (let y = 0; y < Math.max(1, full); y++) O.set(x, G + y, z, hash2(x, y * 7 + z, 75) < 0.35 ? B.MossyStone : B.Granite);
      // the windows' gaps, where the walls still stand high enough
      if ((x === cx - 6 || x === cx + 6) && (z === cz - 5 || z === cz) && full > 3) { O.set(x, G + 2, z, B.Air); O.set(x, G + 3, z, B.Air); }
    }
    // the west gable, up into a bellcote: two piers and an arch with the bell in it
    for (let x = cx - 6; x <= cx + 6; x++) for (let y = 6; y < 6 + Math.max(0, 4 - Math.abs(x - cx)); y++) O.set(x, G + y, cz - 10, B.Granite);
    for (const px of [cx - 1, cx + 1]) for (let y = 9; y <= 12; y++) O.set(px, G + y, cz - 10, B.Granite);
    for (let x = cx - 1; x <= cx + 1; x++) O.set(x, G + 13, cz - 10, B.Granite);
    s.props.push({ t: 'monument', monument: 'bell', x: cx + 0.5, y: G, z: cz - 8.4, ry: 0 }); // the bell, brought down to the sill on its frame
    // the slate sill where the coins are left, and the fallen roof slates along the walls
    for (let x = cx - 1; x <= cx + 1; x++) O.set(x, G, cz - 9, B.StoneBrick);
    for (const [x, z] of [[cx - 4, cz - 2], [cx + 3, cz + 4], [cx - 2, cz + 6], [cx + 4, cz - 6], [cx - 5, cz + 8]]) O.set(x, G, z, B.MossyCobble);
    // the drover's hut, down the slope
    const hx = CARNE_HUT.x, hz = CARNE_HUT.z, HG = heightAt(hx, hz);
    for (let z = hz - 3; z <= hz + 3; z++) for (let x = hx - 3; x <= hx + 3; x++) {
      const h = heightAt(x, z);
      for (let y = Math.min(h, HG) - 2; y < HG; y++) O.set(x, y, z, B.Dirt);
      for (let y = HG; y < Math.max(h, HG) + 5; y++) O.set(x, y, z, B.Air);
      O.set(x, HG - 1, z, B.Dirt);
      const edge = Math.abs(x - hx) === 3 || Math.abs(z - hz) === 3;
      if (edge && !(z === hz + 3 && x === hx)) for (let y = 0; y < 3; y++) O.set(x, HG + y, z, B.Granite);
      if (edge && z === hz + 3 && x === hx) O.set(x, HG + 2, z, B.Granite);
      O.set(x, HG + 3, z, B.Grass); // the turf roof
    }
    s.props.push({ t: 'furn', item: 'bed', x: hx - 1.5, y: HG, z: hz - 1.5, ry: Math.PI / 2 }, { t: 'furn', item: 'chest', x: hx + 1.8, y: HG, z: hz - 1.8, ry: Math.PI }, { t: 'furn', item: 'stool', x: hx + 1.2, y: HG, z: hz + 1, ry: 0 });
  }

  function buildCarne(s: Site) {
    const cx = CARNE.x, cz = CARNE.z, G = CARNE_FLOOR;
    s.r = 140;
    rect(s, cx - 16, cz - 10, cx + 16, cz + 10);
    // Level ground under the mound, then the mound itself, highest along the middle
    for (let z = cz - 8; z <= cz + 8; z++) for (let x = cx - 14; x <= cx + 15; x++) {
      const h = heightAt(x, z);
      for (let y = Math.min(h, G) - 2; y < G; y++) O.set(x, y, z, B.Dirt);
      for (let y = G; y < Math.max(h, G) + 2; y++) O.set(x, y, z, B.Air);
      O.set(x, G - 1, z, B.Grass);
      const k = 1 - Math.pow((x - cx) / 12, 2) - Math.pow((z - cz) / 6, 2);
      const top = Math.round(5 * k);
      for (let y = 0; y < top; y++) O.set(x, G + y, z, y === top - 1 ? B.Grass : B.Dirt);
    }
    // The passage: in from the east end, two wide and three high, lined and roofed with stone
    for (let x = cx - 2; x <= cx + 13; x++) {
      for (let z = cz - 1; z <= cz + 2; z++) for (let y = G; y <= G + 3; y++) {
        const side = z === cz - 1 || z === cz + 2, roof = y === G + 3;
        O.set(x, y, z, side || roof ? (hash2(x, y * 3 + z, 61) < 0.4 ? B.MossyStone : B.StoneBrick) : B.Air);
      }
      for (let z = cz; z <= cz + 1; z++) O.set(x, G - 1, z, B.Cobble);
    }
    // The way in: the mound's end cut back, two standing stones and a lintel
    for (let z = cz - 1; z <= cz + 2; z++) for (let y = G; y <= G + 5; y++) for (let x = cx + 12; x <= cx + 15; x++) if (z === cz || z === cz + 1 || y > G + 3) O.set(x, y, z, B.Air);
    for (const z of [cz - 1, cz + 2]) for (let y = G; y <= G + 3; y++) O.set(cx + 13, y, z, B.StoneBrick);
    for (let z = cz - 1; z <= cz + 2; z++) O.set(cx + 13, G + 4, z, B.StoneBrick);
    // The chamber, and the hole the frost made in its roof
    for (let x = cx - 7; x <= cx - 1; x++) for (let z = cz - 3; z <= cz + 4; z++) for (let y = G - 1; y <= G + 4; y++) {
      const wall = x === cx - 7 || x === cx - 1 && (z < cz || z > cz + 1) || z === cz - 3 || z === cz + 4;
      if (y === G - 1) O.set(x, y, z, B.Cobble);
      else if (y === G + 4 || wall) O.set(x, y, z, hash2(x, y * 5 + z, 67) < 0.45 ? B.MossyStone : B.StoneBrick);
      else O.set(x, y, z, B.Air);
    }
    for (let x = cx - 5; x <= cx - 4; x++) for (let z = cz; z <= cz + 1; z++) for (let y = G + 4; y <= G + 7; y++) O.set(x, y, z, B.Air);
    for (const [x, z] of [[cx - 5, cz + 2], [cx - 3, cz], [cx - 6, cz - 1]]) O.set(x, G, z, B.MossyCobble); // the fallen roof
    // The niche in the north wall, and a faint light in it
    O.set(cx - 4, G + 1, cz - 3, B.Air);
    s.props.push({ t: 'glow', x: cx - 3.5, y: G + 1.4, z: cz - 2.4, r: 1.6, color: '#d8e8ff' });
  }

  // ---------------------------------------------------------------- Dungeons, delves, vistas, wonders
  /**
   * Underworks: a public dungeon or a delve, dug under levelled ground. A gatehouse over a stair
   * down; dressed-stone halls joined by corridors, lit by lanterns; creatures in every hall, a
   * champion in the last, and a chest behind the champion. Public dungeons are bigger, with two
   * wings and a great hall; delves are three rooms. Themes set the stone and the clutter.
   */
  /** The stone, floor and light of something dug under the ground (an underworks theme, or a group dungeon's). */
  interface DigTheme { wall: number; wall2: number; floor: number; floor2: number; light: string }
  /**
   * Digging under the ground: halls, and the corridors between them. Halls are carved as they're
   * called; corridors wait for finish(), then cut through the halls' walls. Each only walls a cell
   * nothing has opened, so a corridor never ends in a wall and a hall's wall never closes a corridor.
   * Lanterns go up last, and only on wall that's still there.
   */
  function digger(s: Site, cx: number, cz: number, F: number, T: DigTheme) {
    const open = new Set<number>();
    const K = (X: number, Z: number) => (X - WMIN) + (Z - WMIN) * KEY_W;
    const runs: [number, number, number, number][] = [];
    const lanterns: { x: number; z: number; ry: number; wx: number; wz: number }[] = [];
    const wallMat = (x: number, y: number, z: number) => (hash2(x * 3 + y, z, 301) < 0.3 ? T.wall2 : T.wall);
    const lamp = (x: number, z: number, y = F + 2.2) => s.props.push({ t: 'glow', x: x + 0.5, y, z: z + 0.5, r: 2.2, color: T.light });
    /** Carve a box (inclusive bounds, local to the centre) with dressed walls, floor and ceiling. */
    const carve = (x0: number, z0: number, x1: number, z1: number, h: number, th = T) => {
      const wm = (x: number, y: number, z: number) => (hash2(x * 3 + y, z, 301) < 0.3 ? th.wall2 : th.wall);
      for (let z = z0 - 1; z <= z1 + 1; z++) for (let x = x0 - 1; x <= x1 + 1; x++) {
        const X = cx + x, Z = cz + z, edge = x < x0 || x > x1 || z < z0 || z > z1, k = K(X, Z);
        if (edge) { if (!open.has(k)) for (let y = F - 1; y <= F + h; y++) O.set(X, y, Z, wm(X, y, Z)); continue; }
        const was = open.has(k);
        if (!was) O.set(X, F - 1, Z, hash2(X, Z, 303) < 0.22 ? th.floor2 : th.floor);
        for (let y = F; y < F + h; y++) O.set(X, y, Z, B.Air);
        if (!was) O.set(X, F + h, Z, wm(X, F + h, Z));
        open.add(k);
      }
    };
    const hall = (x0: number, z0: number, x1: number, z1: number, h: number, pillars = false, th = T) => {
      carve(x0, z0, x1, z1, h, th);
      // A vault: the roof steps in a block at each side, and ribs of the second stone cross it every four
      if (h >= 5) {
        const alongX = x1 - x0 >= z1 - z0;
        for (let a = alongX ? x0 : z0; a <= (alongX ? x1 : z1); a++) {
          const rib = (a - (alongX ? x0 : z0)) % 4 === 1;
          for (let b = alongX ? z0 : x0; b <= (alongX ? z1 : x1); b++) {
            const edge = Math.min(b - (alongX ? z0 : x0), (alongX ? z1 : x1) - b);
            const X = cx + (alongX ? a : b), Z = cz + (alongX ? b : a);
            if (edge === 0) { O.set(X, F + h - 1, Z, th.wall2); O.set(X, F + h - 2, Z, rib ? th.wall2 : th.wall); }
            else if (edge === 1) O.set(X, F + h - 1, Z, rib ? th.wall2 : th.wall);
            else if (rib) O.set(X, F + h, Z, th.wall2);
          }
        }
      }
      if (pillars) for (let z = z0 + 3; z <= z1 - 3; z += 5) for (const x of [x0 + 3, x1 - 3]) for (let y = F; y < F + h; y++) O.set(cx + x, y, cz + z, th.wall2);
      // Lanterns along the long walls
      for (let x = x0 + 2; x <= x1 - 2; x += 6) for (const [z, ry] of [[z0, 0], [z1, Math.PI]] as const) lanterns.push({ x: cx + x + 0.5, z: cz + z + (ry ? 0.92 : 0.08), ry, wx: cx + x, wz: cz + z + (ry ? 1 : -1) });
      s.props.push({ t: 'glow', x: cx + (x0 + x1) / 2 + 0.5, y: F + Math.min(h - 1, 4), z: cz + (z0 + z1) / 2 + 0.5, r: 2.2, color: th.light });
    };
    /** A corridor three wide and four high between two points on one axis (cut at finish()). */
    const run = (ax: number, az: number, bx: number, bz: number) => runs.push([ax, az, bx, bz]);
    /** Mark columns already opened by hand (a stair), so corridors run into them cleanly. */
    const opened = (X: number, Z: number) => open.add(K(X, Z));
    const isOpen = (X: number, Z: number) => open.has(K(X, Z));
    const finish = () => {
      for (const [ax, az, bx, bz] of runs) carve(Math.min(ax, bx) - (ax === bx ? 1 : 0), Math.min(az, bz) - (az === bz ? 1 : 0), Math.max(ax, bx) + (ax === bx ? 1 : 0), Math.max(az, bz) + (az === bz ? 1 : 0), 4);
      for (const l of lanterns) if (!open.has(K(l.wx, l.wz))) s.props.push({ t: 'wallLantern', x: l.x, y: F + 2.4, z: l.z, ry: l.ry });
    };
    return { hall, run, finish, lamp, wallMat, opened, isOpen };
  }

  /**
   * A gaol cut into the rock under a town (data/justice.ts): a guard room with the gaoler's desk, a
   * passage north, three cells either side of it behind iron bars, straw on their floors. No stair:
   * only the watch's wagon brings anyone here, and the gaoler walks them up when they're let go.
   */
  function buildGaol(s: Site, g: GaolDef) {
    const cx = g.x, cz = g.z, F = g.floor;
    const T: DigTheme = { wall: B.StoneBrick, wall2: B.MossyCobble, floor: B.Cobble, floor2: B.MossyCobble, light: '#ffcf8a' };
    const { hall, run, finish } = digger(s, cx, cz, F, T);
    hall(-6, -5, 6, 3, 5);
    run(0, 4, 0, 18);
    for (const [x0, x1] of [[3, 5], [-5, -3]]) for (const z0 of [7, 11, 15]) hall(x0, z0, x1, z0 + 2, 4);
    finish();
    // The bars between each cell and the passage; straw down, a plank bed along the back wall, a pail
    for (const [bx, back, ry] of [[2, 5, 0], [-2, -5, Math.PI]] as const) for (const z0 of [7, 11, 15]) {
      for (let z = z0; z <= z0 + 2; z++) for (let y = F; y < F + 4; y++) O.set(cx + bx, y, cz + z, B.Barrier);
      s.props.push({ t: 'bars', x: cx + bx + 0.5, y: F, z: cz + z0 + 1.5, ry: Math.PI / 2, len: 3, rise: 4 });
      for (let z = z0; z <= z0 + 2; z++) for (let x = bx > 0 ? 3 : -5; x <= (bx > 0 ? 5 : -3); x++) if (hash2(cx + x, cz + z, 311) < 0.6) O.set(cx + x, F - 1, cz + z, B.Hay);
      s.props.push({ t: 'bench', x: cx + (bx > 0 ? 5.5 : -4.5), y: F, z: cz + z0 + 1.5, ry: Math.PI / 2 + ry });
      s.props.push({ t: 'barrel', x: cx + (bx > 0 ? 3.6 : -2.6), y: F, z: cz + z0 + 0.4, ry: 0 });
    }
    // The guard room: the gaoler's desk and stool, the keys on the wall, the book of names, the way up
    s.props.push({ t: 'desk', x: cx + GAOL.gaoler[0], y: F, z: cz + GAOL.gaoler[1] + 1.4, ry: Math.PI });
    s.props.push({ t: 'notice', x: cx + 3.5, y: F, z: cz - 4.4, ry: 0 });
    s.props.push({ t: 'furn', item: 'chest', x: cx + 5, y: F, z: cz - 3.5, ry: -Math.PI / 2 });
    s.props.push({ t: 'furn', item: 'shelves', x: cx - 5.4, y: F, z: cz - 3.5, ry: Math.PI / 2 });
    s.props.push({ t: 'bench', x: cx + 4.5, y: F, z: cz + 1.6, ry: 0 });
    s.props.push({ t: 'crate', x: cx - 5, y: F, z: cz + 2, ry: 0.3 });
    s.props.push({ t: 'glow', x: cx + 0.5, y: F + 2.6, z: cz + 12.5, r: 2.2, color: T.light } as PropDesc);
  }

  /**
   * An outlaws' cellar under a town (data/justice.ts REFUGES): down through a hatch in the street to a
   * long low room of barrels and rope, the fixer at one table and the fence at another, and a back room.
   */
  function buildRefuge(s: Site, r: RefugeDef) {
    const cx = r.x, cz = r.z, F = r.floor;
    const T: DigTheme = { wall: B.StoneBrick, wall2: B.Cobble, floor: B.Planks, floor2: B.DarkPlanks, light: '#ffb070' };
    const { hall, run, finish } = digger(s, cx, cz, F, T);
    hall(-8, -6, 8, 5, 5, true);
    hall(-4, 9, 4, 13, 4);
    run(0, 5, 0, 9);
    finish();
    s.props.push({ t: 'hatch', x: r.hatch[0], y: heightAt(Math.floor(r.hatch[0]), Math.floor(r.hatch[1])), z: r.hatch[1], ry: 0 });
    // A ladder's foot where you come down, and the room's furniture
    for (let y = F; y < F + 4; y++) O.set(cx + REFUGE.foot[0] - 0.5, y, cz + REFUGE.foot[1] - 1.5, B.DarkPlanks);
    s.props.push({ t: 'desk', x: cx + REFUGE.fixer[0], y: F, z: cz + REFUGE.fixer[1] - 1.3, ry: 0 });
    s.props.push({ t: 'desk', x: cx + REFUGE.fence[0], y: F, z: cz + REFUGE.fence[1] - 1.3, ry: 0 });
    for (const [x, z, t] of [[-7, -5, 'barrel'], [-7, -3.6, 'barrel'], [-6, -5, 'barrel'], [7, -5, 'crate'], [7, -3.8, 'crate'], [6.8, 4, 'barrel'], [-6.8, 4, 'crate'], [0, 4.2, 'barrel']] as const) s.props.push({ t, x: cx + x + 0.5, y: F, z: cz + z + 0.5, ry: (x * 7) % 1 });
    for (const [x, z] of [[-2, 0], [2, 0]] as const) s.props.push({ t: 'bench', x: cx + x + 0.5, y: F, z: cz + z + 0.5, ry: Math.PI / 2 });
    s.props.push({ t: 'furn', item: 'candles', x: cx - 4, y: F + 1, z: cz + 1.2, ry: 0 });
    s.props.push({ t: 'furn', item: 'candles', x: cx + 5, y: F + 1, z: cz + 1.2, ry: 0 });
    s.props.push({ t: 'furn', item: 'shelves', x: cx + 2, y: F, z: cz + 12.4, ry: Math.PI });
    s.props.push({ t: 'furn', item: 'chest', x: cx - 2, y: F, z: cz + 12.4, ry: Math.PI });
    // Coils of the ropewalk's rope, hung along the beams
    s.props.push({ t: 'rope', x: cx - 7.5, y: F + 4.4, z: cz - 5.5, ry: Math.PI / 2, len: 11, h: 0.5, r: 0.04 } as PropDesc);
    s.props.push({ t: 'rope', x: cx + 7.5, y: F + 4.4, z: cz - 5.5, ry: Math.PI / 2, len: 11, h: 0.5, r: 0.04 } as PropDesc);
  }

  function buildUnderworks(s: Site, G: number, theme: keyof typeof UNDERWORKS) {
    const T = UNDERWORKS[theme];
    const cx = Math.round(s.x), cz = Math.round(s.z);
    const F = Math.max(7, G - T.depth); // the floor everything below stands on
    rect(s, cx - T.reach, cz - T.reach - 4, cx + T.reach, cz + T.reach);
    const spawns: [number, number, number, string][] = [];
    const { hall, run, finish, lamp, wallMat, opened } = digger(s, cx, cz, F, T);
    const put = (x: number, z: number, n: number, types: string[]) => { for (let i = 0; i < n; i++) spawns.push([cx + x + (i % 2 ? 2 : -2) * (i >> 1 ? 1 : 0.5), F, cz + z + (i % 2 ? 1.5 : -1.5), types[i % types.length]]); };
    /** Where the rock is open (a cave delve's kit, once it's cut): clutter only goes down where there's room for it. */
    let roomy: ((X: number, y: number, Z: number) => boolean) | null = null;
    const clutter = (x: number, z: number) => {
      const X = cx + x, Z = cz + z, k = hash2(X, Z, 305);
      // (each its own spot, a stride apart: they used to stand in one another, a cart through a crate)
      T.clutter.slice(0, 2 + Math.floor(k * 2)).forEach((c, i) => {
        const x = X + (k - 0.5) * 1.2 + (i - 1) * 1.1, z = Z + (i % 2 ? 0.6 : -0.6) * (k + 0.4);
        if (roomy && !(roomy(Math.floor(x), F, Math.floor(z)) && roomy(Math.floor(x), F + 1, Math.floor(z)))) return;
        s.props.push(c === 'mushrooms' || c === 'candles' || c === 'shelves' || c === 'chest' ? { t: 'furn', item: c, x, y: F, z, ry: k * 6 } : { t: c as PropType, x, y: F, z, ry: k * 6 + i });
      });
    };

    // The gatehouse and the stair down (south from the gate)
    const ez = -T.reach - 2;
    for (let k = 0; k < T.depth; k++) {
      const z = cz + ez + 2 + k, top = G - 1 - k;
      for (let x = cx - 2; x <= cx + 2; x++) {
        for (let y = top - 2; y < top + 5; y++) {
          const side = x === cx - 2 || x === cx + 2;
          if (y < top) O.set(x, y, z, side ? wallMat(x, y, z) : T.floor);
          else O.set(x, y, z, side && y < G - 1 ? wallMat(x, y, z) : y >= G ? (side ? T.wall : B.Air) : B.Air);
        }
      }
      if (k % 4 === 2) lamp(cx, z, top + 2);
      for (let x = cx - 1; x <= cx + 1; x++) opened(x, z);
    }
    for (let y = G; y < G + 5; y++) for (const x of [cx - 3, cx + 3]) for (const z of [cz + ez + 1, cz + ez + 2, cz + ez + 3]) O.set(x, y, z, y === G + 4 ? T.wall2 : T.wall);
    for (let x = cx - 3; x <= cx + 3; x++) for (const z of [cz + ez + 1, cz + ez + 2, cz + ez + 3]) O.set(x, G + 4, z, T.wall2);
    for (const x of [cx - 2, cx + 2]) s.props.push({ t: 'lantern', x: x + 0.5, y: G, z: cz + ez - 0.5, ry: 0 });
    s.props.push({ t: 'sign', x: cx + 5.5, y: G, z: cz + ez - 1.5, ry: 0, text: s.name.length > 15 ? s.name.replace('The ', '') : s.name });
    if (theme === 'shiphowe') shipHoweTop(s, cx, cz, G, ez);
    const stairEnd = ez + 2 + T.depth; // local z where the stair meets the floor

    if (T.kind !== 'built') {
      const mine = T.kind === 'mine';
      const CT = CAVE_LOOK[theme] ?? { wall: T.wall, wall2: B.Stone, band: T.floor2, floor: T.floor, floor2: B.Stone, spike: T.wall, rubble: B.Cobble, light: T.light };
      const k = caveKit(O, s.props, cx, cz, F);
      roomy = (X, y, Z) => k.isOpen(X, y, Z);
      const afterCut: (() => void)[] = [];
      // The stair down is already cut: the kit leaves its cells be
      for (let z = cz + ez + 2; z < cz + stairEnd; z++) for (let x = cx - 1; x <= cx + 1; x++) for (let y = F; y < G + 5; y++) k.keep(x, y, z);
      const tun = (pts: [number, number][]) => k.tunnel(pts, mine ? 4 : 4, 5, CT, { mine });
      const room = (x: number, z: number, rx: number, rz: number, h: number, pillars?: [number, number, number][]) => k.chamber(x, z, rx, rz, h, CT, { pillars });
      // Clutter only where there's floor and head room all round it
      const room3 = (x: number, z: number) => { for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (!k.isOpen(cx + x + dx, F, cz + z + dz) || !k.isOpen(cx + x + dx, F + 1, cz + z + dz)) return false; return true; };
      if (T.pub) {
        tun([[0, stairEnd + 1], [0, -9]]);
        room(0, -5, 7, 5, 7);
        tun([[-6, -5], [-11, -7], [-15, -6]]); room(-22, -5, 8, 10, 10, [[-28, -13, 1.2], [-16, 3, 1.0]]);
        tun([[6, -5], [11, -3], [15, -6]]); room(22, -5, 8, 10, 10, [[28, -13, 1.2], [16, 3, 1.0]]);
        tun([[0, 0], [2, 5], [0, 10]]); room(0, 21, 14, 12, 13, [[-11, 13, 1.4], [11, 13, 1.4], [-10, 27, 1.3], [10, 27, 1.3]]);
        put(0, -5, 2, T.mobs); put(-22, -8, 4, T.mobs); put(-22, 0, 2, T.mobs); put(22, -8, 4, T.mobs); put(22, 0, 2, T.mobs); put(-5, 16, 2, T.mobs); put(5, 16, 2, T.mobs);
        for (const [x, z] of [[-4, -8], [4, -2], [-26, -2], [-18, -12], [26, -2], [18, -12], [-11, 22], [11, 22], [-6, 28], [6, 28]] as const) k.lamp(x, z);
        if (mine) s.props.push({ t: 'rails', x: cx + 0.5, y: F, z: cz + 2.5, ry: 0, len: 12 } as PropDesc);
        s.act = { kind: 'dungeon', spawns, boss: [cx + 0.5, F, cz + 22.5, T.boss], chest: [cx + 0.5, F, cz + 28.5] };
        for (const [x, z] of [[-26, -12], [26, -12], [-26, 2], [26, 2], [-4, -8], [-10, 26], [10, 26], [-24, -2], [24, -2], [-8, 30], [8, 30]]) afterCut.push(() => { if (room3(x, z)) clutter(x, z); });
      } else {
        tun([[0, stairEnd + 1], [0, -2]]);
        room(0, 1, 6, 5, 6);
        tun([[-5, 1], [-8, -1], [-9, 0]]); room(-14, 0, 6, 6, 7, theme === 'seep' ? [[-18, 4, 0.9]] : undefined);
        tun([[5, 1], [8, 3], [9, 1]]); room(15, 2, 7, 7, 8, [[10, 7, 0.9]]);
        put(0, 1, 2, T.mobs); put(-14, 0, 3, T.mobs); put(13, -2, 2, T.mobs);
        for (const [x, z] of [[-3, -2], [3, 4], [-17, -3], [-11, 4], [17, -3], [12, 6]] as const) k.lamp(x, z);
        if (theme === 'smugglers') k.pool(-16, 3, 2.6);
        if (theme === 'seep') for (const [x, z] of [[-12, -4], [16, 6], [3, -2]] as const) k.glow(x, z, F + 2, 1.2, T.light, true);
        if (mine) s.props.push({ t: 'rails', x: cx + 7.5, y: F, z: cz + 2.5, ry: Math.PI / 2, len: 8 } as PropDesc);
        s.act = { kind: 'delve', spawns, boss: [cx + 14.5, F, cz + 2.5, T.boss], chest: [cx + 17.5, F, cz + 5.5] };
        for (const [x, z] of [[-15, -4], [-11, 4], [3, -3], [16, 5], [-13, 3], [18, 0]]) afterCut.push(() => { if (room3(x, z)) clutter(x, z); });
      }
      k.finish({ spikes: T.kind === 'cave' ? 0.06 : 0.02, rubble: 0.1 });
      // (the clutter once the rock is cut, rubble and timber sets and all, so none of it is put down inside them)
      for (const f of afterCut) f();
      s.props.push({ t: 'furn', item: 'chest', x: s.act.chest![0], y: F, z: s.act.chest![2], ry: Math.PI });
      if (T.pub) s.zones = k.zones;
      else dressDelve(s, theme, cx, cz, F, (X, y, Z) => k.isOpen(X, y, Z));
      return;
    }
    if (T.pub) {
      // Antechamber, two wings, the great hall
      run(0, stairEnd, 0, -12); hall(-6, -11, 6, -1, 6); put(0, -6, 2, T.mobs);
      run(-7, -6, -14, -6); hall(-30, -15, -15, 5, 8, true); put(-22, -8, 4, T.mobs); put(-22, 2, 2, T.mobs);
      run(7, -6, 14, -6); hall(15, -15, 30, 5, 8, true); put(22, -8, 4, T.mobs); put(22, 2, 2, T.mobs);
      run(0, 0, 0, 9); hall(-13, 10, 13, 30, 10, true); put(-6, 16, 2, T.mobs); put(6, 16, 2, T.mobs);
      for (const [x, z] of [[-26, -12], [26, -12], [-26, 3], [26, 3], [-4, -9], [-10, 27], [10, 27]]) clutter(x, z);
      s.act = { kind: 'dungeon', spawns, boss: [cx + 0.5, F, cz + 22.5, T.boss], chest: [cx + 0.5, F, cz + 28.5] };
      s.props.push({ t: 'furn', item: 'lamp', x: cx + 0.5, y: F + 9.5, z: cz + 20.5, ry: 0 }, { t: 'furn', item: 'lamp', x: cx + 0.5, y: F + 9.5, z: cz + 13.5, ry: 0 });
    } else {
      run(0, stairEnd, 0, -5); hall(-5, -4, 5, 4, 5); put(0, 0, 2, T.mobs);
      run(6, 0, 8, 0); hall(9, -7, 18, 7, 6, true); put(13, -3, 2, T.mobs);
      run(-6, 0, -8, 0); hall(-17, -6, -9, 6, 5); put(-13, 0, 3, T.mobs);
      for (const [x, z] of [[-15, -4], [-11, 4], [3, -3], [16, 5]]) clutter(x, z);
      s.act = { kind: 'delve', spawns, boss: [cx + 14.5, F, cz + 2.5, T.boss], chest: [cx + 17.5, F, cz + 5.5] };
    }
    finish();
    s.props.push({ t: 'furn', item: 'chest', x: s.act.chest![0], y: F, z: s.act.chest![2], ry: Math.PI });
    if (!T.pub) dressDelve(s, theme, cx, cz, F, null);
  }

  /**
   * A delve's rooms lit one by one, and the champion's given its set piece (the dungeon pass, after the dark-crawler
   * kit: one hero element in a room, darkness round it): a shaft of daylight down a crack or a root hole, the water
   * coming in, a cluster of the crystal, or a carved figure; a pot or two to smash in each room. open: the cave kit's
   * open cells (null for a built delve, whose halls are boxes).
   */
  /**
   * The Ship Howe above ground: the turf mound Ask the First's ship lies under, its door set in the mound's face with a
   * cut through the turf to the stair, and round the mound a stone ship, standing stones in a ship's outline with the
   * tall stem stone at the stern; the bow is left open, where the path comes in. The runners' crates by the door.
   */
  function shipHoweTop(s: Site, cx: number, cz: number, G: number, ez: number) {
    const mz = cz - 11, rx = 6, rz = 8, H = 4;
    const doorRow = (Z: number) => Z >= cz + ez + 1 && Z <= cz + ez + 3;
    for (let dx = -rx; dx <= rx; dx++) for (let dz = -rz; dz <= rz; dz++) {
      const d = (dx / (rx + 0.5)) ** 2 + (dz / (rz + 0.5)) ** 2;
      if (d > 1) continue;
      const X = cx + dx, Z = mz + dz;
      const overStair = Math.abs(dx) <= 2;
      // (smooth, so it reads as one mound and not a ploughed field; never less than turf over timber above the stair)
      const h = Math.max(Math.round(H * Math.sqrt(1 - d)), overStair ? 2 : 0);
      if (h < 1) continue;
      if (Math.abs(dx) <= 3 && doorRow(Z)) continue; // the door's own posts and lintel
      // Over the stair (which drops a block a step, so three in there's head room under the turf) the mound is carried on
      // the ship's timbers: you see them over your head going down
      for (let y = G; y < G + h; y++) O.set(X, y, Z, overStair && y === G ? B.DarkPlanks : y === G + h - 1 ? B.Grass : B.Dirt);
    }
    // The stone ship: a lens of standing stones, stem stone at the stern, the bow open to the path
    const half = 13, W = 9, sz = cz - 9;
    for (let i = -8; i <= 8; i++) {
      const u = i / 8, Z = Math.round(sz + u * half), w = W * Math.pow(Math.max(0, 1 - u * u), 0.8);
      for (const sd of i === -8 || i === 8 ? [0] : [1, -1]) {
        const X = Math.round(cx + sd * w);
        if (Z < cz + ez + 4 && Math.abs(X - cx) <= 4) continue; // the bow: where the path comes in
        const tall = i === 8 ? 5 : Math.abs(u) > 0.7 ? 3 : 2 + (hash2(X, Z, 1772) < 0.4 ? 1 : 0);
        for (let y = G; y < G + tall; y++) O.set(X, y, Z, hash2(X, y + Z, 1773) < 0.35 ? B.MossyStone : B.Stone);
      }
    }
    s.props.push({ t: 'crate', x: cx - 5.5, y: G, z: cz + ez - 2.5, ry: 0.3 }, { t: 'crate', x: cx - 6.6, y: G, z: cz + ez - 1.4, ry: 1.2 }, { t: 'barrel', x: cx - 4.6, y: G, z: cz + ez - 0.6, ry: 0 });
  }

  function dressDelve(s: Site, theme: keyof typeof UNDERWORKS, cx: number, cz: number, F: number, open: ((X: number, y: number, Z: number) => boolean) | null) {
    const T = UNDERWORKS[theme];
    const hero = DELVE_HERO[theme] ?? { kind: 'shaft', color: T.light };
    const built = T.kind === 'built';
    const [hx, hz] = hero.room === 'west' ? [-16, 3] : hero.kind === 'falls' ? [13, -7] : hero.kind === 'statue' ? [17, -3] : hero.kind === 'crystal' ? [18, -1] : [16, 4];
    const zones: LightZone[] = [];
    const base = zoneFromLamp(T.light);
    // (a built delve's halls are boxes: the first room, the west and the champion's)
    const isOpen = open ?? ((X: number, y: number, Z: number) => { const x = X - cx, z = Z - cz; return y >= F && y < F + 5 && [[-5, -4, 5, 4], [-17, -6, -9, 6], [9, -7, 18, 7]].some(([a, b, c, d]) => x >= a && x <= c && z >= b && z <= d); });
    const room = (x: number, z: number, r: number, h: number, look: Partial<ZoneLook>, name: string) => zones.push({ ...base, ...look, x: cx + x + 0.5, z: cz + z + 0.5, rx: r, rz: r, y0: F, y1: F + h, name });
    room(0, 1, 7, 6, { hemi: 1.35, near: 14, far: 70, flick: 1.7 }, 'the first room');
    room(-14, 0, 7.5, 7, { hemi: 1.2, near: 12, far: 62, flick: 1.5, fog: mixHex('#090a0c', T.light, 0.06) }, 'the west room');
    room(15, 2, 8.5, 8, {
      hemi: 1.1, near: 12, far: 60, flick: 1.3, fog: mixHex('#08090b', hero.color, 0.08), sky: mixHex('#7c8494', hero.color, 0.3),
      key: { x: cx + hx + 0.5, y: F + (hero.kind === 'shaft' ? 5 : 3), z: cz + hz + 0.5, color: hero.color, power: hero.kind === 'shaft' ? 6 : 5, reach: 20 },
    }, 'the champion\'s room');
    if (hero.room === 'west') zones.push(zones.splice(1, 1)[0]); // (the set piece's room wins where they meet)
    // The set piece
    const X = cx + hx, Z = cz + hz;
    const roofAt = (x: number, z: number) => { let y = F; while (y < F + 14 && isOpen(x, y, z)) y++; return y; };
    if (hero.kind === 'shaft') {
      // a crack up through the roof, the light coming down it onto the floor
      const top = built ? F + (hero.room === 'west' ? 5 : 6) : roofAt(X, Z);
      for (let y = top; y < top + 6; y++) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
        const ring = Math.abs(dx) === 2 || Math.abs(dz) === 2;
        if (ring && Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
        O.set(X + dx, y, Z + dz, ring ? (theme === 'hollow' || theme === 'badger' ? (hash2(dx, y, 1311) < 0.5 ? B.OakLog : B.Dirt) : T.wall) : B.Air);
      }
      if (theme === 'hollow' || theme === 'badger') for (const [dx, dz] of [[-1, 1], [1, -1], [0, 1]] as const) s.props.push({ t: 'root', x: X + dx + 0.5, y: top + 1, z: Z + dz + 0.5, ry: dx, len: 0.4, h: 2.4, r: 0.25 });
      s.props.push({ t: 'shaft', x: X + 0.5, y: top + 5, z: Z + 0.5, h: top + 5 - F, r: 1.7, color: hero.color });
      s.props.push({ t: 'glow', x: X + 0.5, y: F + 1, z: Z + 0.5, r: 2, color: hero.color, lit: true });
    } else if (hero.kind === 'falls') {
      // the water coming in at the north wall, into a pool sunk in the floor
      const lip = F + (built ? 5.6 : 6);
      s.props.push({ t: 'falls', x: X + 1, y: lip, z: Z + 0.55, h: lip - F + 0.6, len: 3, ry: 0 });
      for (let x = X - 1; x <= X + 2; x++) { O.set(x, F - 1, Z + 1, B.Water); O.set(x, F - 2, Z + 1, B.Gravel); }
      s.props.push({ t: 'smoke', x: X + 1, y: F, z: Z + 1.5 });
      s.props.push({ t: 'glow', x: X + 1, y: F + 0.6, z: Z + 1.5, r: 1.6, color: hero.color, lit: true });
    } else if (hero.kind === 'crystal') {
      // a cluster of the crystal grown out of the wall, giving its own light
      for (const [dx, dz, h] of [[0, 0, 3], [1, 0, 2], [0, 1, 2], [-1, 0, 1], [0, -1, 1], [1, 1, 1]] as const) for (let y = F; y < F + h; y++) if (isOpen(X + dx, y, Z + dz)) O.set(X + dx, y, Z + dz, B.Crystal);
      s.props.push({ t: 'glow', x: X - 0.5, y: F + 1.5, z: Z + 0.5, r: 2.2, color: hero.color, lit: true });
      s.props.push({ t: 'motes', x: X + 0.5, y: F, z: Z + 0.5, r: 3, h: 4, color: hero.color });
    } else {
      // a carved figure against the east wall, facing into the room: the barrow's own, standing over it
      for (let dz = -1; dz <= 1; dz++) for (const dx of [0, 1]) O.set(X + dx, F, Z + dz, B.CarvedStone);
      for (let y = F + 1; y <= F + 3; y++) for (let dz = -1; dz <= 1; dz++) O.set(X + 1, y, Z + dz, y === F + 1 ? T.wall2 : T.wall);
      for (let y = F + 1; y <= F + 2; y++) O.set(X, y, Z, T.wall);
      for (const dz of [-2, 2]) O.set(X + 1, F + 3, Z + dz, T.wall); // the shoulders
      O.set(X + 1, F + 4, Z, T.wall); O.set(X, F + 4, Z, B.Blackstone); // the head, and the black of the face
      for (let y = F + 1; y <= F + 4; y++) O.set(X, y, Z - 2, B.Blackstone); // the crook
      s.props.push({ t: 'glow', x: X - 0.5, y: F + 0.5, z: Z + 0.5, r: 1.2, color: hero.color, lit: true });
      s.props.push({ t: 'furn', item: 'candles', x: X - 0.7, y: F, z: Z + 1.6, ry: 0 });
    }
    s.props.push({ t: 'motes', x: cx + 0.5, y: F, z: cz + 1.5, r: 3, h: 4, color: '#e8d8c0' });
    // Pots to smash (the crates and barrels are already: propCollision)
    const brk = (s.breakables ??= []);
    for (const [x, z] of [[-4, -2], [4, 3], [-16, 3], [-11, -3], [10, -5], [11, 6]] as const) {
      if (hero.room === 'west' && x === -16) continue;
      const bx = cx + x, bz = cz + z;
      if (!isOpen(bx, F, bz) || !isOpen(bx, F + 1, bz)) continue;
      brk.push({ x: bx + 0.5, y: F, z: bz + 0.5, kind: 'pot', ry: x });
    }
    s.zones = zones;
  }

  /**
   * The Old Man's Workings, under the hills north of Sallow Pit. It begins as a mine: the shaft foot
   * where the lamps were kept, and Number Four, the shut gallery, square-cut and timbered, rails down
   * the middle and a fall of roof across one side. Off it the night shift broke into natural cave and
   * made a room of it. Past that the old drift runs on to the sump, a cavern the pumps kept dry
   * until Candlemas, now half a lake; across a flooded shaft on a bridge the night shift laid; and
   * down to the old man itself (miners' word for workings older than anyone's records): a cavern
   * black with the soot of fire-setting, copper showing in every band of the rock, where Verdigris
   * nests. Reached only through the boarded door in the Pit's chamber.
   */
  function buildOldMan(s: Site) {
    const OX = 208, OZ = -60, F = 5;
    const PIT: CaveTheme = { wall: B.Stone, wall2: B.DeepStone, band: B.Gravel, floor: B.Gravel, floor2: B.Stone, spike: B.Stone, rubble: B.Cobble, light: '#ffc880' };
    const CAVE: CaveTheme = { wall: B.Stone, wall2: B.MossyStone, band: B.Gravel, floor: B.Gravel, floor2: B.Stone, spike: B.Stone, rubble: B.MossyCobble, light: '#ffc880' };
    const SUMP: CaveTheme = { wall: B.MossyStone, wall2: B.DeepStone, band: B.Gravel, floor: B.Gravel, floor2: B.MossyCobble, spike: B.MossyStone, rubble: B.MossyCobble, light: '#b8ffc8' };
    const OLD: CaveTheme = { wall: B.Basalt, wall2: B.DeepStone, band: B.CopperOre, floor: B.Gravel, floor2: B.Stone, spike: B.Basalt, rubble: B.Cobble, light: '#ffb070' };
    const k = caveKit(O, s.props, OX, OZ, F);
    const at = (x: number, z: number): [number, number, number] => [OX + x + 0.5, k.floorAt(x, z) ?? F, OZ + z + 0.5];
    const mob = (x: number, z: number, type: string): [number, number, number, string] => [...at(x, z), type];
    const prop = (t: PropType, x: number, z: number, ry = 0) => s.props.push({ t, x: OX + x + 0.5, y: k.floorAt(x, z) ?? F, z: OZ + z + 0.5, ry });
    const furn = (item: string, x: number, z: number, ry = 0, tint = 0) => s.props.push({ t: 'furn', item, x: OX + x + 0.5, y: k.floorAt(x, z) ?? F, z: OZ + z + 0.5, ry, tint });

    // The shaft foot, where the lamps were kept: square-cut, timbered, the ladder up on the west wall
    k.tunnel([[1, 0], [9, 0]], 7, 5, PIT, { mine: true });
    // Number Four: the shut gallery, east, rails down the middle; it opens out where the night shift turned off
    k.tunnel([[9, 0], [44, 0]], 5, 5, PIT, { mine: true });
    k.chamber(38, 0, 8, 6, 7, CAVE, { seed: 4 });
    // The night shift's room, broken into natural cave off the gallery's north side
    k.tunnel([[36, -4], [34, -12], [33, -17]], 4, 5, CAVE);
    k.chamber(33, -27, 12, 9, 10, CAVE, { pillars: [[25, -31, 1.3], [42, -22, 1.5]], seed: 9 });
    // The old drift east to the sump, and the sump: a cavern half full of water since the pumps stopped
    k.tunnel([[44, -27], [52, -24], [59, -27]], 4, 5, CAVE);
    k.chamber(73, -27, 14, 12, 12, SUMP, { pillars: [[63, -37, 1.6], [84, -17, 1.4]], seed: 17 });
    k.pool(80, -35, 4.5); k.pool(64, -18, 2.5);
    // South from the sump, over the flooded shaft on the night shift's bridge, to the hatchlings' drift
    k.tunnel([[73, -15], [73, -2]], 5, 5, SUMP);
    k.pit(70, -10, 76, -5, 6, true);
    k.bridge(73, -11, 73, -4, 3);
    k.chamber(72, 4, 7, 5, 6, CAVE, { seed: 23 });
    // The old man: a cavern black with fire-setting, copper in every band of the rock
    k.tunnel([[72, 8], [73, 13], [73, 18]], 4, 5, OLD);
    k.chamber(73, 31, 19, 14, 15, OLD, { pillars: [[59, 27, 1.9], [87, 27, 1.9], [62, 38, 1.4], [84, 38, 1.4]], seed: 31 });

    // (the dungeon pass) a cleft in the sump's north wall, where an old adit lets the water in from above
    k.chamber(80, -38, 2.4, 2, 12, SUMP, { round: true });
    // Lamps: the mine's every few sets, the caves' where somebody needed to see (fewer than there were, so the set
    // pieces have the dark round them they need)
    for (const x of [14, 22, 30]) k.lamp(x, -2);
    for (const [x, z] of [[34, 4], [43, -4], [26, -23], [33, -18], [52, -24], [62, -27], [82, -22], [73, -14], [70, 6], [62, 22], [84, 22]] as const) k.lamp(x, z);
    // The shaft foot: daylight down the shaft the ladder climbs
    s.props.push({ t: 'shaft', x: OX + 2.5, y: F + 14, z: OZ + 0.5, h: 14, r: 1.5, color: '#fff4dc' });
    k.glow(2, 0, F + 1, 1.8, '#fff4dc', true);
    // Number Four: dust still hanging over the fall of roof, in the lamp's light
    s.props.push({ t: 'motes', x: OX + 24.5, y: F, z: OZ + 0.5, r: 2.2, h: 4, color: '#e8d4b0' });
    // The night shift's room: the candles at the Old Man's feet, and his lamp
    k.glow(33, -29, F + 0.6, 1.2, '#ffc070', true); k.glow(36, -30, F + 4.4, 1, '#ffd890', true);
    // The sump: the water coming in down the cleft, and the green the deep water gives back
    s.props.push({ t: 'falls', x: OX + 80.5, y: F + 11, z: OZ - 39.1, h: 11, len: 3, ry: 0 });
    k.glow(80, -35, F + 1, 1.4, '#9ae8b0', true); k.glow(66, -20, F + 2, 1.2, '#9ae8b0', true);
    // The old man: daylight down the old fire-setting chimney onto Verdigris's nest
    s.props.push({ t: 'shaft', x: OX + 73.5, y: F + 21, z: OZ + 35.5, h: 21, r: 3, color: '#eef6dc' });
    s.props.push({ t: 'motes', x: OX + 73.5, y: F, z: OZ + 35.5, r: 3.5, h: 10, color: '#c8f0c0' });
    // How each room is lit (world/zones.ts)
    k.mood(4, 0, 5.5, 4.5, { fog: '#0c0d0e', near: 12, far: 60, sky: '#a4a8aa', ground: '#4a4440', hemi: 1.25, warm: [1.04, 1.02, 0.98], key: { x: 2, y: F + 4, z: 0, color: '#fff2d8', power: 4.5, reach: 15 }, flick: 1.4 }, '#ffc880', F, 5, 'the shaft foot');
    k.mood(25, 0, 15.5, 3.6, { fog: '#120e0a', near: 10, far: 54, sky: '#9a8e7e', ground: '#4a3a2a', hemi: 1.2, warm: [1.08, 1.0, 0.9], flick: 2.2 }, '#ffc880', F, 5, 'Number Four');
    k.mood(33, -27, 13, 10, { fog: '#110b07', near: 12, far: 58, sky: '#9a8a76', ground: '#4e3824', hemi: 1.1, warm: [1.1, 1.0, 0.86], key: { x: 33, y: F + 1.5, z: -28, color: '#ffc070', power: 5, reach: 14 }, flick: 2.0 }, '#ffc880', F, 10, "the night shift's room");
    k.mood(73, -27, 15.5, 13.5, { fog: '#07100b', near: 12, far: 62, sky: '#86a494', ground: '#2a3a30', hemi: 1.15, warm: [0.98, 1.04, 0.98], cool: [0.88, 1.0, 0.96], key: { x: 80, y: F + 6, z: -34, color: '#c8ffd8', power: 5.5, reach: 22 }, flick: 1.0 }, '#b8ffc8', F, 12, 'the sump');
    k.mood(73, -8, 4.5, 7.5, { fog: '#0a0c0c', near: 10, far: 50, sky: '#8a9690', ground: '#2e3430', hemi: 1.1, key: { x: 73, y: F + 3.5, z: -13, color: '#ffc880', power: 3, reach: 12 }, flick: 1.6 }, '#ffc880', F, 5, 'the flooded shaft');
    k.mood(73, 31, 20.5, 15.5, { fog: '#0c0a08', near: 14, far: 72, sky: '#8e9a86', ground: '#3a3024', hemi: 1.1, warm: [1.0, 1.04, 0.96], cool: [0.92, 1.0, 0.98], key: { x: 73, y: F + 13, z: 35, color: '#e8f4d8', power: 7.5, reach: 28 }, flick: 1.5 }, '#ffb070', F, 15, 'the old man');
    k.finish({ spikes: 0.05, rubble: 0.12 });
    // The shaft over the shaft foot, cribbed in timber, going up out of sight
    for (let y = F + 5; y < F + 15; y++) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
      const edge = Math.abs(dx) === 2 || Math.abs(dz) === 2;
      O.set(OX + 2 + dx, y, OZ + dz, edge ? (y % 2 === 0 || (Math.abs(dx) === 2 && Math.abs(dz) === 2) ? B.Timber : B.Stone) : B.Air);
    }
    // The old man's chimney, black with the soot of the fires that split the rock
    for (let y = F + 13; y < F + 22; y++) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
      if (k.isOpen(OX + 73 + dx, y, OZ + 35 + dz)) continue;
      O.set(OX + 73 + dx, y, OZ + 35 + dz, Math.abs(dx) === 2 || Math.abs(dz) === 2 ? (hash2(dx, y + dz, 1301) < 0.3 ? B.CopperOre : B.Basalt) : B.Air);
    }
    // The Old Man himself, as the night shift cut him into the living rock: hooded, bearded, his lamp held out for
    // them, the candles at his feet that they kept burning (Assembly or no Assembly, nobody goes down without asking him)
    const SX = OX + 33, SZ = OZ - 31;
    for (let dx = -2; dx <= 2; dx++) for (let dz = -1; dz <= 1; dz++) O.set(SX + dx, F, SZ + dz, B.CarvedStone);
    for (let y = F + 1; y <= F + 5; y++) for (let dx = -2; dx <= 2; dx++) for (const dz of [-1, 0]) {
      if (y <= F + 2 && Math.abs(dx) === 2) continue; // (the robe narrows to the hem)
      O.set(SX + dx, y, SZ + dz, y === F + 1 ? B.Blackstone : B.Whitestone);
    }
    // (cut where the rock runs pale, so he stands out white against the dark of the room)
    for (const dx of [-3, 3]) for (let y = F + 3; y <= F + 4; y++) O.set(SX + dx, y, SZ, B.Whitestone); // his arms
    O.set(SX + 3, F + 4, SZ + 1, B.Whitestone); // the hand held out with the lamp
    for (let y = F + 6; y <= F + 7; y++) for (let dx = -1; dx <= 1; dx++) for (const dz of [-1, 0]) O.set(SX + dx, y, SZ + dz, y === F + 7 ? B.Blackstone : B.Whitestone);
    O.set(SX, F + 7, SZ, B.Whitestone); // his face in the shadow of the hood, and the hood itself
    O.set(SX, F + 8, SZ - 1, B.Blackstone); O.set(SX, F + 8, SZ, B.Blackstone);
    for (let y = F + 4; y <= F + 6; y++) O.set(SX, y, SZ + 1, B.Snow); // the beard, down over his chest
    furn('candles', 31.6, -29.4); furn('candles', 34.4, -29.4, 1.2);
    // Number Four's fall of roof, bigger: the set that gave way lying in it
    for (const [x, z, h] of [[22, 2, 1], [23, 1, 1], [27, 2, 1], [26, 2, 2], [25, 1, 2]] as const) for (let y = 0; y < h; y++) O.set(OX + x, F + y, OZ + z, y ? B.Gravel : B.Cobble);
    for (let y = F + 2; y < F + 5; y++) O.set(OX + 25, y, OZ + 2, B.Air);
    O.set(OX + 24, F + 2, OZ + 2, B.Timber); O.set(OX + 23, F + 1, OZ + 2, B.Timber);
    // The flooded shaft: what's left of the old bridge, its ends hanging, a beam gone down into the water
    for (const [x, y, z] of [[75, -1, -10], [76, -1, -10], [75, -1, -5], [76, -1, -5], [76, -2, -9], [76, -3, -8], [76, -4, -7], [75, -2, -6]] as const) O.set(OX + x, F + y, OZ + z, y === -1 ? B.Planks : B.Timber);
    s.props.push({ t: 'rope', x: OX + 76.5, y: F + 0.2, z: OZ - 9.4, ry: 0, len: 0.2, h: 3, r: 0.03 });
    // Verdigris's nest: a low mound of green-crusted spoil under the chimney
    for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) if (Math.hypot(dx, dz) < 2.6) O.set(OX + 73 + dx, F, OZ + 35 + dz, hash2(dx, dz, 1303) < 0.35 ? B.CopperOre : B.Gravel);

    // The ladder's frame on the west wall of the shaft foot
    for (let y = F; y < F + 5; y++) for (const z of [-2, 2]) O.set(OX, y, OZ + z, B.Timber);
    for (let z = -2; z <= 2; z++) O.set(OX, F + 4, OZ + z, B.Timber);
    s.props.push({ t: 'sign', x: OX + 1.2, y: F, z: OZ + 3.4, ry: Math.PI / 2, text: 'Shaft ladder' });
    furn('candles', 6, -3); prop('crate', 7, 3, 0.4); prop('barrel', 8, 2.6); prop('crate', 6, 3.2, 1.2); furn('shelves', 4, -3);
    // Number Four: rails, the cart left where it stopped, and the fall of roof that shut the gallery
    s.props.push({ t: 'rails', x: OX + 26.5, y: F, z: OZ + 0.5, ry: Math.PI / 2, len: 34 } as PropDesc);
    prop('cart', 33, 0, Math.PI / 2); prop('crate', 20, -2, 0.3); prop('barrel', 43, 2);
    for (const [x, z, h] of [[24, 1, 2], [25, 2, 1], [23, 2, 1], [26, 1, 1], [24, 2, 1]] as const) for (let y = 0; y < h; y++) O.set(OX + x, F + y, OZ + z, y ? B.Gravel : B.Cobble);
    furn('coil', 41, -3); furn('candles', 39, 5);
    // The night shift's room: copper sorted by hand, a table, the stove they kept going
    for (const [x, z, r] of [[25, -34, 0.2], [27, -34, 1.1], [41, -33, 0.6], [43, -31, 1.7], [24, -21, 0.9], [26, -20, 0.2]] as const) prop('crate', x, z, r);
    furn('table', 37, -21, 0.2); furn('stool', 36, -20, 0.5); furn('stool', 38.4, -22, 2.1); furn('candles', 37, -21);
    prop('firepit', 27, -25); prop('cart', 29, -20, 0.2); prop('barrel', 40, -20);
    // The sump: the pump's frame by the deep water, its barrels, a boat nobody will use again
    for (const [x, z] of [[78, -31], [82, -31]] as const) for (let y = F; y < F + 5; y++) O.set(OX + x, y, OZ + z, B.Timber);
    for (let x = 78; x <= 82; x++) O.set(OX + x, F + 4, OZ - 31, B.Timber);
    prop('barrel', 77, -30); prop('barrel', 83, -30, 1); furn('coil', 80, -30);
    furn('mushrooms', 63, -32, 0, 1); furn('mushrooms', 86, -24, 2, 1); furn('mushrooms', 70, -16, 4, 1);
    // The drift: the hatchlings have been at the walls
    furn('bones', 70, 2, 0.4); furn('mushrooms', 76, 6);
    // The old man: rotten props from whoever worked it first, the tally they cut, the nest
    for (const [x, z] of [[58, 21], [88, 21], [57, 34], [89, 34]] as const) for (let y = F; y < F + 6; y++) O.set(OX + x, y, OZ + z, B.Timber);
    for (let i = 0; i < 4; i++) { const z = 24 + i * 2; for (let y = F + 2; y < F + 4; y++) if (!k.isOpen(OX + 93, y, OZ + z)) O.set(OX + 93, y, OZ + z, B.Sand); }
    for (const [x, z] of [[62, 28], [84, 28]] as const) prop('firepit', x, z);
    furn('bones', 66, 36, 1.2, 1); furn('bones', 80, 25, 2.6, 1); furn('candles', 73, 44); prop('crate', 58, 40, 0.8); prop('barrel', 88, 40);
    for (const [x, z] of [[68, 43], [69, 44], [77, 44], [78, 43]] as const) O.set(OX + x, F, OZ + z, B.CopperOre);
    // Things to smash (game/Breakables.ts): the lamp room's jars, the night shift's pots, the diggers' stores
    for (const [x, z, kind] of [[3, 2.2, 'pot'], [2.2, -2.4, 'pot'], [6.4, 2.4, 'pot'], [42, 3, 'pot'], [38.5, -26, 'pot'], [43, -25.2, 'pot'],
      [86, -26, 'pot'], [68, -36, 'crate'], [76, 3, 'pot'], [60, 33, 'pot'], [86, 33, 'pot'], [64, 41, 'crate'], [83, 41, 'pot']] as [number, number, BreakSpot['kind']][]) k.smash(x, z, kind, (x * 3) % 2);
    s.zones = k.zones; s.breakables = k.breakables;

    s.act = {
      kind: 'group',
      arrive: at(2, 0),
      exit: at(1, 0),
      packs: [
        [mob(16, -1, 'dg_rustback'), mob(18, 1, 'dg_rustback'), mob(14, 1, 'dg_rustback')],
        [mob(37, 3, 'dg_rustback'), mob(40, -2, 'dg_rustback'), mob(39, 1, 'dg_seep'), mob(43, 3, 'dg_lampman')],
        [mob(64, -24, 'dg_seep'), mob(64, -29, 'dg_seep'), mob(62, -26, 'dg_rustback')],
        [mob(70, 4, 'dg_hatchling'), mob(74, 4, 'dg_hatchling'), mob(71, 6, 'dg_hatchling'), mob(74, 6, 'dg_hatchling'), mob(72, 5, 'dg_rustback')],
        [mob(63, 23, 'dg_rustback'), mob(65, 25, 'dg_rustback')],
        [mob(83, 23, 'dg_rustback'), mob(85, 25, 'dg_rustback')],
      ],
      bosses: [
        { at: at(33, -28), type: 'dg_coll', crew: [mob(29, -25, 'dg_nightman'), mob(37, -25, 'dg_nightman'), mob(41, -31, 'dg_lampman')] },
        { at: at(72, -25), type: 'dg_sump' },
        { at: at(73, 31), type: 'dg_verdigris' },
      ],
      chest: at(73, 41),
      covered: k.covered(),
    };
    s.zones ??= k.zones; // (each hall lit by its own lamps' colour: world/zones.ts)
    s.props.push({ t: 'furn', item: 'chest', x: s.act.chest![0], y: s.act.chest![1], z: s.act.chest![2], ry: Math.PI });
  }

  /**
   * Under the Kettle, north of the crater, going down all the way. The crack in the Kettle's north
   * wall is the shepherds' winter fold, hurdled across. Behind it the wolves' den winds back to a
   * cave with a ledge round its far side, where Brack lies up. From there an ice ramp drops to the
   * seep, where the meltwater froze into glass and kept growing; and a second ramp drops again to
   * the heart of the fall, eight blocks below the fold, where the crystal the star brought down
   * fills a cavern and the Glim lives in its light. Entered by the crack (press E); buried.
   */
  /**
   * The Endless Tower (data/tower.ts): a round tower of old grey stone by the Turnpike, taller than
   * anything between Ansbury and the coast, banded with dark stone every few courses, crenellated, a
   * lamp burning at the top. The door faces the road; the keeper waits inside it.
   */
  function buildEndlessTower(s: Site, base: number) {
    const cx = TOWER.x, cz = TOWER.z;
    rect(s, cx - 16, cz - 16, cx + 16, cz + 16);
    // A paved yard round its foot, and the way to the road
    for (let dz = -13; dz <= 13; dz++) for (let dx = -13; dx <= 13; dx++) {
      if (Math.hypot(dx, dz) > 13) continue;
      const x = cx + dx, z = cz + dz;
      foundation(x, z, base, B.StoneBrick);
      O.set(x, base - 1, z, (dx + dz) % 5 === 0 ? B.CarvedStone : hash2(x, z, 1201) < 0.2 ? B.MossyCobble : B.Flagstone);
      clearUp(x, z, base, base + 10);
    }
    for (let x = cx - 26; x <= cx - 13; x++) for (let dz = -1; dz <= 1; dz++) { const g = Math.floor(heightAt(x, cz + dz)); O.set(x, g - 1, cz + dz, B.Flagstone); clearUp(x, cz + dz, g, g + 6); }
    tower(s, cx, cz, 13, 52, base, B.StoneBrick, { crenel: true, trim: B.Blackstone, door: 'w', hollow: true });
    // Dark bands every eight courses, and narrow lit windows climbing it
    for (let y = base + 8; y < base + 52; y += 8) for (let a = 0; a < 64; a++) {
      const t = (a / 64) * Math.PI * 2, x = Math.round(cx + Math.cos(t) * 6.5), z = Math.round(cz + Math.sin(t) * 6.5);
      O.set(x, y, z, B.Blackstone);
    }
    for (let y = base + 12; y < base + 48; y += 7) for (const t of [0.6, 2.2, 3.9, 5.3]) {
      const x = Math.round(cx + Math.cos(t + y * 0.1) * 6.5), z = Math.round(cz + Math.sin(t + y * 0.1) * 6.5);
      O.set(x, y, z, B.Window); O.set(x, y + 1, z, B.Window);
    }
    s.props.push({ t: 'glow', x: cx + 0.5, y: base + 54, z: cz + 0.5, r: 6, color: '#ffd890', lit: true });
    s.props.push({ t: 'sign', x: cx - 9.5, y: base, z: cz + 2.6, ry: -Math.PI / 2, text: 'The Endless Tower' });
    for (const dz of [-2.4, 2.4]) s.props.push({ t: 'lantern', x: cx - 7.5, y: base, z: cz + dz + 0.5, ry: -Math.PI / 2 });
    for (const dz of [-3.5, 3.5]) s.props.push({ t: 'banner', x: cx - 6.9, y: base + 7, z: cz + dz + 0.5, kind: 'aldermere', ry: -Math.PI / 2 });
    // Inside: the keeper's table, the record board, the stair going down
    s.props.push({ t: 'furn', item: 'desk', x: cx - 1.5, y: base, z: cz + 2.5, ry: -Math.PI / 2 });
    s.props.push({ t: 'furn', item: 'candles', x: cx + 3.5, y: base, z: cz - 3.5, ry: 0 });
    s.props.push({ t: 'glow', x: cx + 0.5, y: base + 3, z: cz + 0.5, r: 4, color: '#ffc070', lit: true });
  }

  /**
   * The tower's halls (data/tower.ts HALL_AT), one for each theme, deep under the ground south of it:
   * the floors a run is fought on. A run takes you to the hall of the floor's theme; nothing walks
   * between them.
   */
  function buildTowerHalls(s: Site) {
    const PAL: Record<TowerTheme, { wall: number; wall2: number; floor: number; floor2: number; trim: number; pillar: number }> = {
      stone: { wall: B.StoneBrick, wall2: B.CarvedStone, floor: B.Flagstone, floor2: B.Stone, trim: B.CarvedStone, pillar: B.Stone },
      overgrown: { wall: B.MossyStone, wall2: B.MossyCobble, floor: B.MossyCobble, floor2: B.Grass, trim: B.OakLog, pillar: B.OakLog },
      frozen: { wall: B.Ice, wall2: B.Snow, floor: B.Snow, floor2: B.Ice, trim: B.Crystal, pillar: B.Ice },
      volcanic: { wall: B.Basalt, wall2: B.Blackstone, floor: B.Blackstone, floor2: B.Emberstone, trim: B.Emberstone, pillar: B.Basalt },
      haunted: { wall: B.DeepStone, wall2: B.Blackstone, floor: B.DarkPlanks, floor2: B.Timber, trim: B.Blackstone, pillar: B.DeepStone },
      crypt: { wall: B.Granite, wall2: B.CarvedStone, floor: B.Cobble, floor2: B.Gravel, trim: B.CarvedStone, pillar: B.Granite },
      arcane: { wall: B.Whitestone, wall2: B.Crystal, floor: B.Blackstone, floor2: B.Whitestone, trim: B.Crystal, pillar: B.Whitestone },
      royal: { wall: B.Sandstone, wall2: B.TerraCream, floor: B.RedBrick, floor2: B.Flagstone, trim: B.Brass, pillar: B.Sandstone },
    };
    const H = 9, Y = HALL_Y;
    for (const theme of Object.keys(HALL_AT) as TowerTheme[]) {
      const { x: ox, z: oz } = HALL_AT[theme], p = PAL[theme];
      rect(s, ox - 1, oz - 1, ox + HALL + 1, oz + HALL + 1);
      for (let dz = -1; dz <= HALL; dz++) for (let dx = -1; dx <= HALL; dx++) {
        const x = ox + dx, z = oz + dz, edge = dx < 0 || dz < 0 || dx >= HALL || dz >= HALL;
        O.set(x, Y - 1, z, edge ? p.wall : (dx + dz) % 7 === 0 || hash2(x, z, 1203) < 0.12 ? p.floor2 : p.floor);
        O.set(x, Y - 2, z, p.wall);
        for (let y = Y; y < Y + H; y++) O.set(x, y, z, edge ? (y === Y + 3 || y === Y + 7 ? p.trim : (x + y + z) % 5 === 0 ? p.wall2 : p.wall) : B.Air);
        O.set(x, Y + H, z, p.wall);
      }
      // Four pillars, and the light hung between them in the theme's colour
      for (const [px, pz] of [[5, 5], [HALL - 7, 5], [5, HALL - 7], [HALL - 7, HALL - 7]]) {
        for (let y = Y; y < Y + H; y++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) O.set(ox + px + a, y, oz + pz + b, y === Y || y === Y + H - 1 ? p.trim : p.pillar);
        s.props.push({ t: 'glow', x: ox + px + 1, y: Y + H - 2, z: oz + pz + 1, r: 7, color: TOWER_THEMES[theme].light, lit: true });
      }
      s.props.push({ t: 'glow', x: ox + HALL / 2, y: Y + 6, z: oz + HALL / 2, r: 9, color: TOWER_THEMES[theme].light, lit: true });
      // The stair's foot on the south wall, where you come in: a dark arch
      for (let dx = -1; dx <= 1; dx++) for (let y = Y; y < Y + 3; y++) O.set(ox + HALL / 2 + dx, y, oz + HALL, dx === 0 && y < Y + 2 ? B.Blackstone : p.trim);
    }
  }

  function buildUnderKettle(s: Site) {
    const OX = 712, OZ = 1990, F = 40;
    const FOLD: CaveTheme = { wall: B.Stone, wall2: B.MossyStone, band: B.Gravel, floor: B.Gravel, floor2: B.Dirt, spike: B.Stone, rubble: B.MossyCobble, light: '#ffc880' };
    const DEN: CaveTheme = { wall: B.Stone, wall2: B.DeepStone, band: B.Snow, floor: B.Gravel, floor2: B.Stone, spike: B.Ice, rubble: B.Cobble, light: '#ffd8a0' };
    const ICE: CaveTheme = { wall: B.Ice, wall2: B.DeepStone, band: B.Crystal, floor: B.Snow, floor2: B.Ice, spike: B.Ice, rubble: B.Snow, light: '#9fe8ff' };
    const HEART: CaveTheme = { wall: B.Basalt, wall2: B.DeepStone, band: B.Crystal, floor: B.Gravel, floor2: B.Ice, spike: B.Crystal, rubble: B.Ice, light: '#c8f4ff' };
    const k = caveKit(O, s.props, OX, OZ, F);
    const at = (x: number, z: number): [number, number, number] => [OX + x + 0.5, k.floorAt(x, z) ?? F, OZ + z + 0.5];
    const mob = (x: number, z: number, type: string): [number, number, number, string] => [...at(x, z), type];
    const prop = (t: PropType, x: number, z: number, ry = 0) => s.props.push({ t, x: OX + x + 0.5, y: k.floorAt(x, z) ?? F, z: OZ + z + 0.5, ry });
    const furn = (item: string, x: number, z: number, ry = 0, tint = 0) => s.props.push({ t: 'furn', item, x: OX + x + 0.5, y: k.floorAt(x, z) ?? F, z: OZ + z + 0.5, ry, tint });

    // The way in from the crater: a crack in the Kettle's north wall, the shepherds' winter fold
    {
      const cx = 807, z0 = 2038, z1 = 2045, y = 51;
      for (let z = z0; z <= z1; z++) for (let x = cx - 1; x <= cx + 1; x++) {
        O.set(x, y - 1, z, B.Gravel);
        for (let n = 0; n < 4; n++) O.set(x, y + n, z, B.Air);
      }
      for (let x = cx - 1; x <= cx + 1; x++) for (let n = 0; n < 4; n++) O.set(x, y + n, z0 - 1, n < 3 ? B.Planks : B.Basalt); // hurdles across the back
      s.props.push({ t: 'lantern', x: cx + 1.5, y, z: z1 + 0.5, ry: 0 }, { t: 'sign', x: cx - 1.6, y, z: z1 + 0.6, ry: Math.PI, text: 'The Fold' });
    }

    // The fold, where a group comes in through the hurdles
    k.tunnel([[1, 0], [6, 0]], 5, 5, FOLD);
    k.chamber(7, 0, 7, 6, 7, FOLD, { seed: 3 });
    // The den: a winding crawl back into the hill, then the wolves' cave
    k.tunnel([[13, 0], [18, 4], [24, -1], [27, 0]], 4, 5, DEN);
    k.chamber(34, 0, 10, 8, 9, DEN, { pillars: [[30, 5, 1.2]], seed: 7 });
    // Brack's cave, up the north passage, with the ledge round its back a step up
    k.tunnel([[34, -7], [31, -13], [33, -18]], 4, 5, DEN);
    k.chamber(33, -24, 12, 7, 11, DEN, { seed: 11 });
    k.chamber(33, -34, 10, 4, 9, DEN, { f: F + 1, seed: 12 });
    // The first ramp, down to the seep, where the ice grew into glass
    k.tunnel([[45, -27, F], [52, -26, F - 2], [58, -27, F - 3]], 4, 5, ICE);
    k.chamber(72, -26, 14, 12, 13, ICE, { f: F - 3, pillars: [[64, -33, 1.4], [79, -32, 1.1], [82, -19, 1.5], [65, -17, 1.0]], seed: 19 });
    // The second ramp down, and the drift where the jellies drift
    k.tunnel([[72, -14, F - 3], [72, -7, F - 5], [72, 0, F - 7], [72, 4, F - 8]], 4, 5, ICE);
    k.chamber(72, 6, 6, 4, 6, ICE, { f: F - 8, seed: 21 });
    // The heart of the fall: the crystal the star brought down, and the Glim in it
    k.tunnel([[72, 9, F - 8], [72, 16, F - 8]], 5, 6, HEART);
    k.chamber(73, 29, 19, 13, 16, HEART, { f: F - 8, pillars: [[59, 22, 1.6], [87, 22, 1.8], [60, 36, 1.3], [86, 36, 1.4]], seed: 29 });

    for (const [x, z] of [[4, -3], [10, 4], [20, 3], [32, -6], [40, 6], [28, -21], [38, -21], [33, -36]] as const) k.lamp(x, z, k.floorAt(x, z) ?? F);
    // Below the den nobody hung lamps: the light is the crystal's
    for (const [x, z, y] of [[61, -22, F], [84, -28, F + 1], [70, -36, F - 1], [77, -16, F - 1], [72, 6, F - 5], [57, 29, F - 3], [89, 29, F - 2], [66, 19, F - 5], [80, 19, F - 5], [64, 40, F - 4], [82, 40, F - 4]] as const) k.glow(x, z, y, 1.3, '#9fe8ff', true);
    k.finish({ spikes: 0.07, rubble: 0.1 });

    // The fold: hurdles, hay, the shepherds' things
    furn('hurdle', 3, -3, 0); furn('hurdle', 5, -3.5, 0.1); furn('hayrack', 9, 4, 0); furn('coil', 11, -3);
    prop('crate', 12, 3, 0.4); prop('barrel', 12, -4); furn('candles', 4, 3);
    for (const [x, z] of [[9, -4], [10, -4], [9, -5]] as const) O.set(OX + x, F, OZ + z, B.Hay);
    // The den: what the wolves dragged in
    for (const [x, z, r] of [[30, -3, 0.3], [37, 4, 1.4], [40, -4, 2.2], [27, 3, 0.9], [36, -6, 2.8]] as const) furn('bones', x, z, r);
    // Brack's cave: wool and bones heaped on the ledge
    for (const [x, z, r] of [[29, -34, 0.5], [36, -35, 1.6], [33, -36, 2.4]] as const) furn('bones', x, z, r);
    for (const [x, z] of [[31, -35], [32, -35], [35, -34]] as const) O.set(OX + x, F + 1, OZ + z, B.Snow);
    // The seep and the heart: glass growing out of the floor
    for (const [x, z, h] of [[61, -22, 3], [84, -28, 4], [70, -36, 2], [77, -16, 2]] as const) for (let y = 0; y < h; y++) O.set(OX + x, F - 3 + y, OZ + z, B.Crystal);
    for (const [x, z, h] of [[57, 29, 5], [89, 29, 6], [66, 19, 3], [80, 19, 3], [64, 40, 4], [82, 40, 4]] as const) {
      for (let y = 0; y < h; y++) for (const [dx, dz] of y < h - 2 ? [[0, 0], [1, 0], [0, 1]] : [[0, 0]]) O.set(OX + x + dx, F - 8 + y, OZ + z + dz, B.Crystal);
    }

    s.act = {
      kind: 'group',
      arrive: at(2, 0),
      exit: at(1, 0),
      packs: [
        [mob(30, -1, 'frostwolf'), mob(33, 3, 'frostwolf'), mob(29, 2, 'frostwolf')],
        [mob(39, 2, 'frostwolf'), mob(40, -3, 'moorwolf'), mob(37, 0, 'frostwolf')],
        [mob(64, -23, 'shardjelly'), mob(66, -28, 'shardjelly'), mob(67, -25, 'dg_spitter')],
        [mob(70, 5, 'shardjelly'), mob(74, 6, 'graniteback'), mob(72, 7, 'shardjelly')],
        [mob(63, 25, 'graniteback'), mob(65, 23, 'shardjelly'), mob(60, 30, 'dg_spitter')],
        [mob(83, 25, 'graniteback'), mob(81, 23, 'shardjelly')],
      ],
      bosses: [
        { at: at(33, -33), type: 'dg_brack', crew: [mob(28, -25, 'frostwolf'), mob(38, -25, 'frostwolf')] },
        { at: at(73, -25), type: 'dg_millstone' },
        { at: at(73, 29), type: 'dg_glim' },
      ],
      chest: at(73, 38),
      covered: k.covered(),
    };
    s.zones ??= k.zones; // (each hall lit by its own lamps' colour: world/zones.ts)
    s.props.push({ t: 'furn', item: 'chest', x: s.act.chest![0], y: s.act.chest![1], z: s.act.chest![2], ry: Math.PI });
  }

  /**
   * Brasswick, the Kilnfolk's harbour town on Kell's south-west shore, cut into the hillside under
   * the Kiln. Low, broad houses of dark stone framed in brass, with copper roofs gone green; brass
   * stacks letting off the Works' steam; the Wheelhouse, where the Wheel sits, with the town's cog
   * turning on its gable; the Lamp & Spanner; Agnes Lusty's forge; Harrowgate's office, which the
   * Kilnfolk let to the company for the iron trade; and the quay where Jory Tallack's boat comes in.
   */
  function buildBrasswick(s: Site, base: number) {
    const cx = BRASSWICK.x, cz = BRASSWICK.z;
    rect(s, cx - 52, cz - 38, cx + 44, cz + 38);
    pave(cx - 34, cz - 2, cx + 38, cz + 2, base, 'flag');
    pave(cx + 5, cz - 30, cx + 8, cz + 30, base, 'flag');
    const kiln = (dx: number, dz: number, w: number, d: number, floors: number, door: 'n' | 's' | 'e' | 'w', role: Role, wall: number = B.DeepStone) =>
      house(s, cx + dx, cz + dz, w, d, floors, base, 'copper', door, { wall, role, frame: B.Brass, front: 'quoined' });
    // North of the high street
    kiln(-30, -13, 8, 8, 1, 's', 'home');
    kiln(-18, -16, 11, 9, 2, 's', 'office', B.StoneBrick); // Harrowgate & Daughters, let to the company
    kiln(10, -26, 16, 12, 2, 's', 'shop', B.StoneBrick); // the Wheelhouse
    kiln(-4, -13, 8, 8, 1, 's', 'home');
    kiln(28, -15, 10, 9, 1, 's', 'shop'); // Gerens Tonkin, brass and instruments
    // South of it
    kiln(-28, 6, 8, 8, 1, 'n', 'home');
    kiln(-16, 6, 12, 10, 2, 'n', 'inn'); // the Lamp & Spanner
    kiln(12, 6, 8, 8, 1, 'n', 'home');
    kiln(28, 18, 8, 8, 1, 'n', 'home');
    kiln(-2, 14, 7, 7, 1, 'n', 'home');
    // The Wheelhouse's cog, turning on its gable over the square
    s.props.push({ t: 'cog', x: cx + 18.5, y: base + 11, z: cz - 13.6, ry: 0, r: 2.4 });
    s.props.push({ t: 'cog', x: cx + 13.4, y: base + 8.2, z: cz - 13.7, ry: 0, r: 1.1, tint: 1 });
    // Agnes Lusty's forge: open on the street, under a copper lean-to
    const fx = cx + 18, fz = cz + 6;
    for (let x = fx; x <= fx + 8; x++) for (let z = fz; z <= fz + 6; z++) {
      O.set(x, base - 1, z, B.StoneBrick);
      const post = (x === fx || x === fx + 8) && (z === fz || z === fz + 6);
      for (let y = base; y < base + 4; y++) O.set(x, y, z, post ? B.Brass : B.Air);
      if (z === fz + 6 && !post) for (let y = base; y < base + 2; y++) O.set(x, y, z, B.DeepStone);
      O.set(x, base + 4, z, B.Copper);
    }
    s.props.push({ t: 'anvil', x: fx + 3.5, y: base, z: fz + 2.5, ry: 0 }, { t: 'bellows', x: fx + 6.2, y: base, z: fz + 4.6, ry: Math.PI }, { t: 'firepit', x: fx + 6.5, y: base, z: fz + 3.2 });
    s.stations = [...(s.stations ?? []), { station: 'anvil', x: fx + 3.5, y: base, z: fz + 2.5 }];
    // Brass stacks letting off the Works' steam, and pipes along the fronts
    for (const [dx, dz] of [[-24, -4], [2, -4], [24, -4], [-10, 4], [18, 4]] as const) {
      for (let y = base; y < base + 7; y++) O.set(cx + dx, y, cz + dz, y === base + 6 ? B.Copper : B.Brass);
      s.props.push({ t: 'smoke', x: cx + dx + 0.5, y: base + 7.5, z: cz + dz + 0.5 });
    }
    for (const [x0, z, len] of [[-30, -4.3, 24], [-4, -4.3, 30], [-28, 4.6, 14], [10, 4.6, 8]] as const) s.props.push({ t: 'pipe', x: cx + x0, y: base + 3.4, z: cz + z, ry: Math.PI / 2, len, r: 0.16 });
    for (const [dx, dz, ry] of [[-26, -4.6, 0], [-1, -4.6, 0], [32, -5.6, 0], [-24, 5.6, Math.PI], [15, 5.6, Math.PI]] as const) s.props.push({ t: 'cog', x: cx + dx, y: base + 4.6, z: cz + dz, ry, r: 0.7, tint: dx > 0 ? 1 : 0 });
    // The quay: west out over the black sand to deep water, a crane at its end
    const Q0 = cx - 34, Q1 = cx - 60;
    for (let x = Q1; x <= Q0; x++) for (let z = cz - 2; z <= cz + 2; z++) {
      const g = heightAt(x, z);
      for (let y = Math.min(g, base) - 3; y < base - 1; y++) O.set(x, y, z, hash2(x * 3 + y, z, 851) < 0.25 ? B.DeepStone : B.StoneBrick);
      O.set(x, base - 1, z, (x + z) % 4 === 0 ? B.Brass : B.StoneBrick);
      clearUp(x, z, base, base + 8);
      if ((z === cz - 2 || z === cz + 2) && (x - Q1) % 5 === 2) O.set(x, base, z, B.Brass); // bollards
    }
    for (let y = base; y < base + 7; y++) O.set(Q1 + 2, y, cz - 2, B.Timber);
    for (let x = Q1 - 2; x <= Q1 + 2; x++) O.set(x, base + 7, cz - 2, B.Timber);
    s.props.push({ t: 'cog', x: Q1 + 2.5, y: base + 5, z: cz - 1.3, ry: 0, r: 0.9 }, { t: 'rope', x: Q1 - 1.5, y: base + 7.6, z: cz - 1.5, ry: 0, len: 0.2, h: 4.5, r: 0.03 });
    s.props.push({ t: 'boat', x: Q1 - 3, y: SEA - 0.55, z: cz + 5.5, ry: 0.2 }, { t: 'boat', x: Q1 + 6, y: SEA - 0.55, z: cz - 6, ry: -0.2 });
    s.props.push({ t: 'lantern', x: Q1 + 1.5, y: base, z: cz + 1.5 }, { t: 'lantern', x: Q0 - 1.5, y: base, z: cz - 1.5 });
    for (let i = 0; i < 5; i++) s.props.push({ t: i % 2 ? 'crate' : 'barrel', x: Q0 - 5.5 - i * 1.1, y: base, z: cz + 1.3, ry: i * 0.7 });
    s.props.push({ t: 'notice', x: cx - 6.5, y: base, z: cz - 3.4, ry: 0 }, { t: 'sign', x: cx + 40.5, y: base, z: cz + 3.5, ry: -Math.PI / 2, text: 'Brasswick' }, { t: 'sign', x: cx + 40.5, y: base, z: cz - 3.5, ry: -Math.PI / 2, text: 'The Works, up the Kiln' });
    for (const [x, z] of [[cx - 20.5, cz - 2.5], [cx - 4.5, cz + 2.5], [cx + 12.5, cz - 2.5], [cx + 30.5, cz + 2.5], [cx + 7.5, cz - 20.5], [cx + 7.5, cz + 22.5]]) s.props.push({ t: 'lantern', x, y: base, z });
    s.props.push({ t: 'banner', x: cx - 15.5, y: base + 6, z: cz - 6.6, ry: 0, kind: 'harrow' });
    // The Counting House's Brasswick desk (data/company.ts), in front of the half of Harrowgate's office it
    // rents: the clerk's desk, the factor's stall under Charter blue, the Company's banner beside Harrowgate's
    s.props.push({ t: 'furn', item: 'desk', x: cx - 16.5, y: base, z: cz - 6.0, ry: 0 }, { t: 'furn', item: 'letters', x: cx - 16.5, y: base + 1.02, z: cz - 6.0, ry: 0, tint: 1 });
    s.props.push({ t: 'stall', x: cx - 20.5, y: base, z: cz - 5.4, ry: Math.PI, color: '#22365a' }, { t: 'crate', x: cx - 18.6, y: base, z: cz - 6.6, ry: 0.3 });
    s.props.push({ t: 'banner', x: cx - 10.5, y: base + 6, z: cz - 6.6, ry: 0, kind: 'company' });
  }

  /**
   * The Works, on the floor of the Kiln's crater: the Escapement Gate in the middle, a squat brass
   * house over the stair down; behind it the Great Wheel turning in its stone frame, the Escapement's
   * tick made visible; the pipes that carry the Kiln's breath out to the vents; steam stacks round
   * the rim of the yard.
   */
  function buildKilnWorks(s: Site, base: number) {
    const cx = WORKS.x, cz = WORKS.z;
    rect(s, cx - 30, cz - 30, cx + 30, cz + 30);
    pave(cx - 16, cz - 14, cx + 16, cz + 20, base, 'yard');
    // The Gate: a squat house of stone banded in brass, its door facing the road up from Brasswick
    const gx = GATE.x, gz = GATE.z;
    for (let x = gx - 3; x <= gx + 3; x++) for (let z = gz - 3; z <= gz + 3; z++) {
      const edge = Math.abs(x - gx) === 3 || Math.abs(z - gz) === 3;
      for (let y = base; y < base + 6; y++) O.set(x, y, z, edge ? (y === base + 2 || y === base + 5 ? B.Brass : B.DeepStone) : y === base + 5 ? B.Copper : B.Air);
      O.set(x, base + 6, z, Math.abs(x - gx) + Math.abs(z - gz) <= 3 ? B.Copper : B.Brass);
    }
    for (let x = gx - 1; x <= gx + 1; x++) for (let y = base; y < base + 3; y++) O.set(x, y, gz + 3, B.Air);
    for (let x = gx - 2; x <= gx + 2; x++) for (let z = gz - 2; z <= gz + 2; z++) O.set(x, base - 1, z, B.Brass);
    s.props.push({ t: 'sign', x: gx + 3.6, y: base, z: gz + 4.6, ry: 0, text: 'The Escapement' }, { t: 'lantern', x: gx - 2.5, y: base, z: gz + 4.5 }, { t: 'lantern', x: gx + 2.5, y: base, z: gz + 4.5 });
    // The Great Wheel, behind the Gate in a frame of stone
    const wz = cz - 8;
    // (high enough that the wheel turns clear above the Gate's roof, seen from the road)
    for (const dx of [-8, 8]) for (let y = base; y < base + 20; y++) for (const ddz of [0, 1]) O.set(cx + dx, y, wz + ddz, y % 5 === 4 ? B.Brass : B.DeepStone);
    for (let x = cx - 8; x <= cx + 8; x++) for (const ddz of [0, 1]) O.set(x, base + 20, wz + ddz, Math.abs(x - cx) % 3 === 0 ? B.Brass : B.DeepStone);
    s.props.push({ t: 'cog', x: cx + 0.5, y: base + 13, z: wz + 1, ry: 0, r: 6.4 });
    s.props.push({ t: 'cog', x: cx + 6.4, y: base + 5.6, z: wz + 1.6, ry: 0, r: 1.8, tint: 1 });
    // The Kiln's breath, going up out of the crater where everyone on the coast can see it
    for (const [dx, dz, h] of [[-3, -16, 26], [4, -20, 30], [-8, -22, 34], [2, -12, 22]] as const) s.props.push({ t: 'smoke', x: cx + dx + 0.5, y: base + h, z: cz + dz + 0.5 });
    // The pipes out to the vents, along the crater floor; steam stacks round the yard
    for (const [x0, z0, ry, len] of [[cx + 3, cz + 2, Math.PI / 2, 26], [cx - 3, cz + 2, -Math.PI / 2, 26], [cx, cz - 12, Math.PI, 16]] as const) s.props.push({ t: 'pipe', x: x0 + 0.5, y: base + 0.5, z: z0 + 0.5, ry, len, r: 0.45 });
    for (const [dx, dz] of [[-14, -12], [14, -12], [-14, 16], [14, 16], [-20, 2], [20, 2]] as const) {
      for (let y = base; y < base + 9; y++) O.set(cx + dx, y, cz + dz, y % 3 === 0 ? B.Copper : B.Brass);
      s.props.push({ t: 'smoke', x: cx + dx + 0.5, y: base + 9.5, z: cz + dz + 0.5 });
    }
    for (const [x, z] of [[cx - 10.5, cz + 6.5], [cx + 10.5, cz + 6.5], [cx - 8.5, cz - 4.5], [cx + 8.5, cz - 4.5], [cx + 0.5, cz + 19.5]]) s.props.push({ t: 'lantern', x, y: base, z });
    s.props.push({ t: 'crate', x: cx - 12.5, y: base, z: cz + 12.5, ry: 0.3 }, { t: 'barrel', x: cx - 11.4, y: base, z: cz + 13.6 }, { t: 'crate', x: cx + 12.5, y: base, z: cz - 6.5, ry: 1.1 });
  }

  /** A relief vent on the Kiln's slope: a ring of live rock round a brass valve-house, steam pouring out. */
  function buildVent(s: Site, base: number, v: (typeof VENTS)[number]) {
    const cx = v.x, cz = v.z;
    rect(s, cx - 7, cz - 7, cx + 7, cz + 7);
    for (let x = cx - 6; x <= cx + 6; x++) for (let z = cz - 6; z <= cz + 6; z++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d < 6 && d > 2.2) O.set(x, base - 1, z, hash2(x, z, 861) < 0.5 ? B.Emberstone : B.Ash);
    }
    for (let x = cx - 1; x <= cx + 1; x++) for (let z = cz - 1; z <= cz + 1; z++) {
      O.set(x, base, z, B.Brass);
      O.set(x, base + 1, z, x === cx && z === cz ? B.Copper : B.Brass);
    }
    s.props.push({ t: 'cog', x: cx + 0.5, y: base + 1.6, z: cz + 2.05, ry: 0, r: 0.7 }, { t: 'smoke', x: cx + 0.5, y: base + 2.4, z: cz + 0.5 }, { t: 'smoke', x: cx + 1.5, y: base + 1, z: cz - 1.5 });
    s.props.push({ t: 'glow', x: cx + 0.5, y: base + 0.6, z: cz + 3.5, r: 1.3, color: '#ff9a50', lit: true });
    s.props.push({ t: 'sign', x: cx + 4.5, y: base, z: cz + 4.5, ry: 0, text: v.name });
  }

  /**
   * The Escapement, under the Kiln: the engine the Kilnfolk built to let the mountain breathe out
   * slowly. Its halls are plated, brass and copper in bands. The Gate Stair comes down to the
   * Gearhall, a long gallery of wheels; then the Lamp Gallery, where Old Tallow lights the lamps;
   * the Boiler Deep round its pit; the Governor's chamber; and the Escapement itself, the great
   * wheel on the far wall, where the Mainspring is.
   */
  function buildEscapement(s: Site) {
    const OX = ESC.x, OZ = ESC.z, F = ESC.f;
    const PLATE: CaveTheme = { wall: B.Brass, wall2: B.Copper, band: B.DeepStone, floor: B.StoneBrick, floor2: B.Brass, spike: B.Brass, rubble: B.Cobble, light: '#ffc070' };
    const BOIL: CaveTheme = { wall: B.DeepStone, wall2: B.Copper, band: B.Emberstone, floor: B.StoneBrick, floor2: B.DeepStone, spike: B.DeepStone, rubble: B.Cobble, light: '#ff9a50' };
    const HALL: CaveTheme = { wall: B.Copper, wall2: B.Brass, band: B.DeepStone, floor: B.Brass, floor2: B.StoneBrick, spike: B.Copper, rubble: B.Cobble, light: '#ffc070' };
    const k = caveKit(O, s.props, OX, OZ, F);
    const at = (x: number, z: number): [number, number, number] => [OX + x + 0.5, k.floorAt(x, z) ?? F, OZ + z + 0.5];
    const mob = (x: number, z: number, type: string): [number, number, number, string] => [...at(x, z), type];
    const P = (t: PropType, x: number, y: number, z: number, extra: Partial<PropDesc> = {}) => s.props.push({ t, x: OX + x + 0.5, y, z: OZ + z + 0.5, ...extra });

    // The Gate Stair's foot, then the Gearhall: a long gallery, ribbed in stone every four
    k.tunnel([[1, 0], [9, 0]], 7, 7, PLATE, { mine: true, frame: B.Brass });
    k.chamber(6, 0, 6, 6, 8, PLATE, { round: true });
    k.tunnel([[10, 0], [45, 0]], 9, 12, PLATE, { mine: true, frame: B.DeepStone });
    // The Lamp Gallery, round and tall
    k.chamber(57, 0, 12, 12, 16, PLATE, { round: true });
    // South to the Boiler Deep, round its pit
    k.tunnel([[57, 11], [57, 18]], 5, 6, PLATE, { mine: true, frame: B.Brass });
    k.chamber(57, 29, 12, 11, 14, BOIL, { round: true });
    k.pit(54, 26, 60, 32, 4, false);
    k.bridge(57, 21, 57, 37, 3);
    // East to the Governor
    k.tunnel([[68, 29], [81, 29]], 5, 6, PLATE, { mine: true, frame: B.Brass });
    k.chamber(93, 29, 12, 12, 18, PLATE, { round: true });
    // North to the Escapement itself
    k.tunnel([[93, 17], [93, 3]], 6, 8, PLATE, { mine: true, frame: B.Brass });
    k.chamber(93, -12, 18, 15, 26, HALL, { round: true });

    for (const [x, z] of [[4, -3], [4, 3], [16, -4], [24, 4], [32, -4], [40, 4], [50, -8], [64, -8], [50, 8], [64, 8], [57, 15], [48, 23], [66, 23], [48, 35], [66, 35], [74, 27], [86, 21], [100, 21], [86, 37], [100, 37], [93, 10], [80, -4], [106, -4], [78, -18], [108, -18]] as const) k.lamp(x, z);
    k.glow(57, 29, F - 2, 1.6, '#ff8a40', true);
    k.glow(93, -24, F + 8, 1.6, '#ffc070', true);
    k.finish({ spikes: 0, rubble: 0 });

    // The pit's bottom: live rock, and the boiler's steam coming up out of it
    for (let x = 54; x <= 60; x++) for (let z = 26; z <= 32; z++) O.set(OX + x, F - 5, OZ + z, B.Emberstone);
    for (const [x, z] of [[55, 27], [59, 31], [58, 27]] as const) P('smoke', x, F - 3.5, z);
    // The Gearhall's wheels along both walls, pipes overhead
    [14, 22, 30, 38].forEach((x, i) => {
      P('cog', x, F + 6, -4.0, { ry: 0, r: 3, tint: i % 2 });
      P('cog', x + 4, F + 6, 4.0, { ry: Math.PI, r: 3, tint: (i + 1) % 2 });
    });
    for (const z of [-3.4, 3.4]) P('pipe', 10, F + 10, z, { ry: Math.PI / 2, len: 34, r: 0.3 });
    // The Lamp Gallery: a ring of lamp-posts Old Tallow keeps lit, and small wheels round the walls
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; P('lantern', 57 + Math.cos(a) * 8.5, F, Math.sin(a) * 8.5); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.5; P('cog', 57 + Math.cos(a) * 11.3, F + 5, Math.sin(a) * 11.3, { ry: Math.atan2(-Math.cos(a), -Math.sin(a)), r: 1.4, tint: i % 2 }); }
    // The Governor's chamber: four big wheels facing in, a ring of pipe
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; P('cog', 93 + Math.cos(a) * 11, F + 7, 29 + Math.sin(a) * 11, { ry: Math.atan2(-Math.cos(a), -Math.sin(a)), r: 2.6, tint: i % 2 }); }
    // The Escapement: the great wheel on the far wall, two pallet-arms either side, the pipes out
    P('cog', 93, F + 13, -25.4, { ry: 0, r: 8.5 });
    P('cog', 81, F + 6, -22.6, { ry: 0.5, r: 3.2, tint: 1 });
    P('cog', 105, F + 6, -22.6, { ry: -0.5, r: 3.2, tint: 1 });
    for (const x of [76, 110]) for (let y = F; y < F + 16; y++) O.set(OX + x, y, OZ - 12, y % 4 === 0 ? B.Brass : B.DeepStone);
    for (const x of [78, 108]) P('pipe', x, F + 18, -24, { ry: 0, len: 20, r: 0.5 });

    s.act = {
      kind: 'group',
      arrive: at(2, 0),
      exit: at(1, 0),
      packs: [
        [mob(19, -2, 'dg_warder'), mob(21, 2, 'dg_warder'), mob(17, 0, 'dg_spring')],
        [mob(31, -3, 'dg_spring'), mob(33, 3, 'dg_spring'), mob(35, 0, 'dg_warder'), mob(41, -3, 'dg_boiler')],
        [mob(49, 26, 'dg_boiler'), mob(50, 33, 'dg_warder')],
        [mob(65, 26, 'dg_boiler'), mob(64, 33, 'dg_warder'), mob(64, 29, 'dg_spring')],
        [mob(84, -4, 'dg_warder'), mob(102, -4, 'dg_warder'), mob(93, 0, 'dg_spring')],
      ],
      bosses: [
        { at: at(59, 0), type: 'dg_tallow', crew: [mob(52, -6, 'dg_spring'), mob(52, 6, 'dg_spring')] },
        { at: at(93, 29), type: 'dg_governor' },
        { at: at(93, -13), type: 'dg_mainspring' },
      ],
      chest: at(93, -23),
      covered: k.covered(),
    };
    s.zones ??= k.zones; // (each hall lit by its own lamps' colour: world/zones.ts)
    s.props.push({ t: 'furn', item: 'chest', x: s.act.chest![0], y: s.act.chest![1], z: s.act.chest![2], ry: Math.PI });
  }

  /**
   * Saltpenny Key, the Brethren's city on the outermost of the Keys (docs/MORROW.md), built out of and
   * on top of wrecked ships. The Mercy, a galleon run up the beach, is the market, her hold full of
   * stalls; smaller hulls hold the Leaning Mast (the tavern), the Captains' Table, where the Brethren's
   * captains sit, and Low Tide, the fence's. Rope bridges run between their decks, shacks of salvaged
   * timber line the boardwalks, the Cockpit is dug in the sand for settling things, and the Brethren's
   * ships lie at the piers on the lee side.
   */
  function buildSaltpenny(s: Site, base: number) {
    const cx = SALTPENNY.x, cz = SALTPENNY.z, HL = SALT_HULLS;
    rect(s, cx - 165, cz - 165, cx + 165, cz + 165);
    const taken: [number, number, number, number][] = [];
    const claim = (x0: number, z0: number, x1: number, z1: number) => taken.push([x0, z0, x1, z1]);
    const isFree = (x0: number, z0: number, x1: number, z1: number) => !taken.some((r) => x0 <= r[2] && x1 >= r[0] && z0 <= r[3] && z1 >= r[1]);
    const land = (x: number, z: number) => heightAt(x, z) >= base;
    const mine: [number, number, number, number][] = [];
    /** A boardwalk: planks over the sand, a dark board here and there. */
    const walk = (x0: number, z0: number, x1: number, z1: number) => {
      const r: [number, number, number, number] = [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)];
      streets.push(r); mine.push(r); claim(r[0], r[1], r[2], r[3]);
      for (let z = r[1]; z <= r[3]; z++) for (let x = r[0]; x <= r[2]; x++) {
        if (!land(x, z)) continue;
        O.set(x, base - 1, z, hash2(x, z, 931) < 0.15 ? B.DarkPlanks : B.Planks);
        clearUp(x, z, base, base + 6);
      }
    };
    const DECK = base + 8;

    // ---- The boardwalks: the Long Walk from the causeway across the key, the cross walk, two lanes,
    // and a spur to each hull's door
    walk(cx - 104, cz - 2, cx + 122, cz + 2);
    walk(cx + 18, cz - 100, cx + 21, cz + 100);
    walk(cx - 70, cz - 72, cx + 100, cz - 69);
    walk(cx - 90, cz + 52, cx + 100, cz + 55);
    walk(cx - 58, cz - 100, cx - 55, cz - 72);
    walk(cx - 58, cz + 55, cx - 55, cz + 100);
    const spur = (h: { x: number; z: number; len: number; beam: number }, side: 'n' | 's') => {
      const dx = hullDoorX(h), edge = h.z + 0.5 + (side === 'n' ? -1 : 1) * (h.beam / 2 + 1);
      walk(dx - 1, Math.round(Math.min(edge, side === 'n' ? cz + 2 : cz - 2)), dx + 1, Math.round(Math.max(edge, side === 'n' ? cz + 2 : cz - 2)));
    };
    spur(HL.mercy, 's'); spur(HL.mast, 'n'); spur(HL.table, 'n'); spur(HL.lowtide, 's');
    walk(hullDoorX(HL.mercy) - 1, cz - 69, hullDoorX(HL.mercy) + 1, Math.round(HL.mercy.z - HL.mercy.beam / 2 - 1));
    // The landing by the causeway, where the packet's sign stands
    walk(SALT_LANDING.x - 8, SALT_LANDING.z - 6, SALT_LANDING.x + 10, cz - 3);
    claim(SALT_LANDING.x - 9, SALT_LANDING.z - 16, SALT_LANDING.x + 11, cz - 3);

    // ---- The hulls. Each is laid stern to bow along x, keel three blocks down in the sand; the shell
    // rounds in toward the keel, the bow closes to a point and the stern is a flat transom.
    const hull = (h: { x: number; z: number; len: number; beam: number }, o: { doors: ('n' | 's')[]; ramp: 'n' | 's'; tar?: boolean; masts: [number, number][]; cabin?: boolean }) => {
      const { x: x0, z: z0, len, beam } = h;
      const zc = z0 + 0.5, yk = base - 3, doorX = hullDoorX(h);
      const hw = (t: number) => (beam / 2) * (t > 0.68 ? Math.sqrt(Math.max(0, 1 - ((t - 0.68) / 0.32) ** 2)) : t < 0.08 ? 0.82 + t * 2.25 : 1);
      const width = (x: number, y: number) => { const t = (x + 0.5 - x0) / len; return t < 0 || t > 1 ? -1 : hw(t) * (0.5 + 0.5 * Math.sqrt(Math.max(0, (y - yk) / (DECK - yk)))); };
      const inside = (x: number, y: number, z: number) => Math.abs(z + 0.5 - zc) <= width(x, y);
      claim(x0 - 1, Math.floor(zc - beam / 2) - 3, x0 + len + 7, Math.ceil(zc + beam / 2) + 3);
      const Z0 = Math.floor(zc - beam / 2) - 1, Z1 = Math.ceil(zc + beam / 2) + 1;
      for (let x = x0; x < x0 + len; x++) for (let z = Z0; z <= Z1; z++) {
        clearUp(x, z, base, DECK + 6);
        for (let y = yk; y <= DECK + 1; y++) {
          if (y === DECK + 1) {
            // The rail round the deck's edge
            if (inside(x, DECK, z) && (!inside(x, DECK, z - 1) || !inside(x, DECK, z + 1) || x === x0 || !inside(x + 1, DECK, z))) O.set(x, y, z, B.DarkPlanks);
            continue;
          }
          if (!inside(x, y, z)) continue;
          const edge = !inside(x, y, z - 1) || !inside(x, y, z + 1) || x === x0 || !inside(x + 1, y, z) || y === yk;
          let id: number;
          if (y === DECK) id = B.Planks;
          else if (y < base - 1) id = B.Planks; // under the hold's floor: ballast and sand
          else if (y === base - 1) id = edge ? B.DarkPlanks : B.Planks; // the hold's floor
          else if (!edge) id = B.Air;
          else id = (y - base) % 3 === 1 ? (o.tar ? B.Planks : B.DarkPlanks) : (o.tar ? B.DarkPlanks : B.Planks);
          // A row of gunports along each side
          if (edge && y === base + 4 && (x - x0) % 4 === 2 && Math.abs(x - doorX) > 2 && inside(x + 1, y, z) && x !== x0) id = B.Window;
          O.set(x, y, z, id);
        }
      }
      // The doors: three wide and three high through the side, at the middle
      for (const side of o.doors) {
        const sg = side === 'n' ? -1 : 1;
        for (let x = doorX - 1; x <= doorX + 1; x++) for (let y = base; y <= base + 2; y++) {
          const w = width(x, y);
          for (let k = Math.floor(w - 2); k <= Math.ceil(w + 1); k++) O.set(x, y, Math.floor(zc + sg * (k + 0.5)), B.Air);
        }
      }
      // Masts, one broken off short: a log from the hold's floor up through the deck, with a yard
      for (const [m, mh] of o.masts) {
        const mx = x0 + Math.floor(len * m);
        for (let y = base; y < DECK + mh; y++) O.set(mx, y, z0, B.OakLog);
        if (mh > 8) for (let dz = -Math.floor(beam * 0.4); dz <= Math.floor(beam * 0.4); dz++) O.set(mx, DECK + mh - 3, z0 + dz, B.OakLog);
      }
      // The bowsprit, out over the sand
      for (let i = 1; i <= 6; i++) O.set(x0 + len - 1 + i, DECK + Math.floor(i / 2), z0, B.OakLog);
      // A cabin over the stern: walls, windows, a roof, and a door looking forward
      if (o.cabin) {
        const xe = x0 + Math.floor(len * 0.2);
        for (let x = x0; x <= xe; x++) for (let z = Z0; z <= Z1; z++) {
          if (!inside(x, DECK, z)) continue;
          const wall = x === x0 || x === xe || !inside(x, DECK, z - 1) || !inside(x, DECK, z + 1);
          for (let y = DECK + 1; y <= DECK + 3; y++) O.set(x, y, z, wall ? (y === DECK + 2 && (x + z) % 3 === 0 ? B.Window : B.DarkPlanks) : B.Air);
          O.set(x, DECK + 4, z, B.Planks);
        }
        for (let y = DECK + 1; y <= DECK + 2; y++) O.set(xe, y, z0, B.Air);
        s.props.push({ t: 'wallLantern', x: xe + 1.05, y: DECK + 3.3, z: z0 + 1.5, ry: Math.PI / 2 });
      }
      // The gangway: two planks wide, up the side from the sand to a gap in the rail
      const sg = o.ramp === 'n' ? -1 : 1, xs = doorX + 4;
      const outer = Math.floor(zc + sg * (beam / 2 + 0.5));
      for (let k = 1; k <= 9; k++) for (const r of [1, 2]) {
        const x = xs + k - 1, z = outer + sg * r;
        for (let y = base - 1; y < base + k; y++) O.set(x, y, z, r === 2 || y < base + k - 1 ? B.DarkPlanks : B.Planks);
        clearUp(x, z, base + k, base + k + 4);
      }
      for (let x = xs + 7; x <= xs + 10; x++) for (let z = Z0; z <= Z1; z++) if (Math.sign(z + 0.5 - zc) === sg) { O.set(x, DECK + 1, z, B.Air); O.set(x, DECK + 2, z, B.Air); }
      // Lamps hung in the hold, and gulls on the rail
      for (const f of [0.3, 0.62]) s.props.push({ t: 'glow', x: x0 + len * f, y: base + 5.5, z: zc, r: 2.6, color: '#ffc070', lit: true });
      for (let i = 0; i < 3; i++) {
        const gx = x0 + Math.floor(len * (0.3 + i * 0.2)), gz = Math.floor(zc + (i % 2 ? 1 : -1) * (width(gx, DECK) - 0.5));
        s.props.push({ t: 'furn', item: 'gull', x: gx + 0.5, y: DECK + 2, z: gz + 0.5, ry: i * 1.7 });
      }
      return { doorX, zc };
    };
    const mercy = hull(HL.mercy, { doors: ['n', 's'], ramp: 'n', masts: [[0.32, 16], [0.62, 6]], cabin: true });
    const mast = hull(HL.mast, { doors: ['n'], ramp: 's', tar: true, masts: [[0.5, 12]], cabin: true });
    const table = hull(HL.table, { doors: ['n'], ramp: 's', masts: [[0.45, 7]], cabin: true });
    const low = hull(HL.lowtide, { doors: ['s'], ramp: 'n', tar: true, masts: [[0.55, 10]] });

    // ---- The Mercy's hold: the market, stalls down both sides and an aisle between
    const STALL = ['#a8382c', '#2f4a7a', '#c8a050', '#2f5a3a', '#e8dcc0', '#7a3a6a', '#3a6a7a'];
    for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) {
      const x = HL.mercy.x + 8 + i * 6;
      if (Math.abs(x - mercy.doorX) < 4) continue;
      s.props.push({ t: 'stall', x: x + 0.5, y: base, z: mercy.zc + sd * 3.6, ry: sd < 0 ? 0 : Math.PI, color: STALL[(i * 2 + (sd > 0 ? 1 : 0)) % STALL.length] });
    }
    s.props.push({ t: 'sign', x: mercy.doorX + 3.5, y: base, z: Math.ceil(mercy.zc + HL.mercy.beam / 2) + 2.5, ry: 0, text: 'The Mercy: the market' });
    // The Leaning Mast: tables and chairs, a counter at the stern end, barrels behind it, a stove
    for (let i = 0; i < 4; i++) {
      const tx = HL.mast.x + 9 + i * 4.5;
      s.props.push({ t: 'furn', item: 'table', x: tx, y: base, z: mast.zc + (i % 2 ? 1.6 : -1.6), ry: 0 });
      s.props.push({ t: 'furn', item: 'chair', x: tx + 1.1, y: base, z: mast.zc + (i % 2 ? 1.6 : -1.6), ry: -Math.PI / 2 });
    }
    s.props.push({ t: 'furn', item: 'counter', x: HL.mast.x + 4.5, y: base, z: mast.zc, ry: Math.PI / 2 });
    for (const dz of [-2.4, 2.4]) s.props.push({ t: 'barrel', x: HL.mast.x + 2.5, y: base, z: mast.zc + dz, ry: 0 });
    s.props.push({ t: 'sign', x: mast.doorX + 3.5, y: base, z: Math.floor(mast.zc - HL.mast.beam / 2) - 2.5, ry: Math.PI, text: 'The Leaning Mast' });
    // The Captains' Table: one long table down the hold, chairs along it, a sea-chest at the head
    for (let i = 0; i < 5; i++) {
      const tx = HL.table.x + 7 + i * 2.2;
      s.props.push({ t: 'furn', item: 'table', x: tx, y: base, z: table.zc, ry: 0 });
      for (const sd of [-1, 1]) s.props.push({ t: 'furn', item: 'chair', x: tx, y: base, z: table.zc + sd * 1.3, ry: sd > 0 ? Math.PI : 0 });
    }
    s.props.push({ t: 'furn', item: 'chest', x: HL.table.x + 4.5, y: base, z: table.zc, ry: Math.PI / 2 }, { t: 'furn', item: 'coil', x: HL.table.x + 24.5, y: base, z: table.zc + 2.6, ry: 0 });
    s.props.push({ t: 'sign', x: table.doorX + 3.5, y: base, z: Math.floor(table.zc - HL.table.beam / 2) - 2.5, ry: Math.PI, text: 'The Captains\' Table' });
    // Low Tide: a counter across the hold, shelves and chests behind it
    s.props.push({ t: 'furn', item: 'counter', x: HL.lowtide.x + 12.5, y: base, z: low.zc - 1.6, ry: 0 });
    for (const dx of [7.5, 10.5, 13.5]) s.props.push({ t: 'furn', item: 'shelves', x: HL.lowtide.x + dx, y: base, z: low.zc - 2.6, ry: 0 });
    s.props.push({ t: 'furn', item: 'chest', x: HL.lowtide.x + 5.5, y: base, z: low.zc, ry: Math.PI / 2 });
    s.props.push({ t: 'sign', x: low.doorX + 3.5, y: base, z: Math.ceil(low.zc + HL.lowtide.beam / 2) + 2.5, ry: 0, text: 'Low Tide' });

    // ---- Rope bridges between the decks: three planks wide, posts and a rope along each side
    const bridge = (x0: number, z0: number, x1: number, z1: number) => {
      const alongX = z0 === z1, n = alongX ? x1 - x0 : z1 - z0;
      for (let i = 0; i <= n; i++) for (const k of [-1, 0, 1]) {
        const x = alongX ? x0 + i : x0 + k, z = alongX ? z0 + k : z0 + i;
        O.set(x, DECK, z, B.Planks);
        for (let y = DECK + 1; y <= DECK + 3; y++) O.set(x, y, z, B.Air);
        if (k !== 0) O.set(x, DECK + 1, z, i % 6 === 0 ? B.OakLog : B.Barrier);
      }
      for (const k of [-1, 1]) s.props.push({ t: 'rope', x: (alongX ? x0 : x0 + k) + 0.5, y: DECK + 1.9, z: (alongX ? z0 + k : z0) + 0.5, ry: alongX ? 0 : -Math.PI / 2, len: n, h: 0, r: Math.min(1.2, n / 30) });
    };
    bridge(HL.mercy.x + HL.mercy.len - 4, HL.lowtide.z + 1, HL.lowtide.x + 3, HL.lowtide.z + 1);
    bridge(HL.mercy.x + 31, HL.mercy.z + 4, HL.mercy.x + 31, HL.table.z - 2);

    // ---- The piers on the lee side, and the Brethren's ships at them
    SALT_PIERS.forEach((pz, i) => {
      for (let x = cx - 175; x <= cx - 96; x++) for (let z = pz - 2; z <= pz + 2; z++) {
        const wet = heightAt(x, z) < base;
        if (wet && (x - cx) % 5 === 0 && Math.abs(z - pz) === 2) for (let y = SEA - 5; y < base - 1; y++) O.set(x, y, z, B.OakLog);
        O.set(x, base - 1, z, B.Planks);
        clearUp(x, z, base, base + 8);
      }
      streets.push([cx - 175, pz - 2, cx - 96, pz + 2]);
      claim(cx - 176, pz - 3, cx - 95, pz + 3);
      s.props.push({ t: 'lantern', x: cx - 174.5, y: base, z: pz + 1.5 });
      if (heightAt(cx - 150, pz + 8) < SEA) s.props.push(i === 1
        ? { t: 'ship', ship: 'galleon', x: cx - 150, y: SEA - 0.14, z: pz + 8, ry: Math.PI, sails: 'furled', hull: '#1e1c20', color: '#a8382c', sail: '#2a2426' }
        : { t: 'ship', ship: i === 0 ? 'carrack' : 'cog', x: cx - 150, y: SEA - 0.14, z: pz + 8, ry: Math.PI, sails: 'set', color: i === 0 ? '#7a2a1e' : '#2a5a4a' });
      for (let k = 0; k < 4; k++) s.props.push({ t: k % 2 ? 'barrel' : 'crate', x: cx - 104.5 - k * 1.3, y: base, z: pz - 1.4 + (k % 2) * 0.4, ry: k });
    });
    s.props.push({ t: 'sign', x: cx - 120.5, y: base, z: SALT_PIERS[1] - 3.5, ry: Math.PI, text: 'The Kittiwake' });
    for (let x = cx - 104; x <= cx - 96; x++) for (const pz of SALT_PIERS) if (land(x, pz)) walk(x, pz - 2, x, pz + 2);
    walk(cx - 106, SALT_PIERS[0], cx - 103, SALT_PIERS[2]); // the quay along the pier heads

    // ---- The Cockpit: a ring of salvaged timber round a floor of sand, posts with lamps, benches outside
    const CP = SALT_COCKPIT;
    for (let dz = -CP.r - 4; dz <= CP.r + 4; dz++) for (let dx = -CP.r - 4; dx <= CP.r + 4; dx++) {
      const d = Math.hypot(dx, dz), x = CP.x + dx, z = CP.z + dz;
      if (d > CP.r + 3.5) continue;
      clearUp(x, z, base, base + 6);
      O.set(x, base - 1, z, d < CP.r ? B.Sand : B.Planks);
      const gap = Math.abs(dz) <= 1;
      if (d >= CP.r - 0.5 && d < CP.r + 0.5 && !gap) O.set(x, base, z, B.DarkPlanks);
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8, px = Math.round(CP.x + Math.cos(a) * (CP.r + 1)), pzz = Math.round(CP.z + Math.sin(a) * (CP.r + 1));
      for (let y = base; y < base + 4; y++) O.set(px, y, pzz, B.OakLog);
      s.props.push({ t: 'glow', x: px + 0.5, y: base + 4.4, z: pzz + 0.5, r: 2, color: '#ffb060', lit: i % 2 === 0 });
      s.props.push({ t: 'bench', x: CP.x + Math.cos(a + 0.4) * (CP.r + 2.6), y: base, z: CP.z + Math.sin(a + 0.4) * (CP.r + 2.6), ry: -a - 0.4 + Math.PI / 2 });
    }
    claim(CP.x - CP.r - 5, CP.z - CP.r - 5, CP.x + CP.r + 5, CP.z + CP.r + 5);
    mine.push([CP.x - CP.r - 3, CP.z - CP.r - 3, CP.x + CP.r + 3, CP.z + CP.r + 3]);
    walk(CP.x - CP.r - 4, CP.z - 1, CP.x - CP.r - 3, CP.z + 1); walk(CP.x - CP.r - 3, cz + 55, CP.x - CP.r - 3, CP.z - 1);
    s.props.push({ t: 'sign', x: CP.x - CP.r - 4.5, y: base, z: CP.z + 3.5, ry: -Math.PI / 2, text: 'The Cockpit' });

    // ---- Saltpenny's own (data/monuments.ts, town 'saltpenny'): the captains' oars and the Constancy by
    // the Long Walk, Gale's compass where the walks cross; their ground kept clear of shacks
    for (const m of MONUMENTS) if (m.town === 'saltpenny' && m.at) claim(cx + m.at[0] - 4, cz + m.at[1] - 3, cx + m.at[0] + 4, cz + m.at[1] + 3);
    placeMonuments(s, 'saltpenny', cx, () => base, cz);
    // ---- Shacks of salvaged timber, each facing a boardwalk, closed up on most
    const onWalk = (x: number, z: number) => mine.some((r) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]);
    const roofs: PropDesc['mat'][] = ['thatch', 'slate', 'thatch', 'red'];
    let n = 0;
    for (let z = cz - 112; z < cz + 112; z += 3) for (let x = cx - 112; x < cx + 112; x += 3) {
      const w = 6 + Math.floor(hash2(x, z, 932) * 3), d = 6 + Math.floor(hash2(z, x, 933) * 2);
      if (!isFree(x - 1, z - 1, x + w, z + d)) continue;
      if (![[x, z], [x + w, z], [x, z + d], [x + w, z + d]].every(([a, b]) => land(a, b) && heightAt(a, b) === base)) continue;
      const mx = x + Math.floor(w / 2), mz = z + Math.floor(d / 2);
      const door: 'n' | 's' | 'e' | 'w' | null = onWalk(mx, z - 2) ? 'n' : onWalk(mx, z + d + 1) ? 's' : onWalk(x - 2, mz) ? 'w' : onWalk(x + w + 1, mz) ? 'e' : null;
      if (!door) continue;
      claim(x - 1, z - 1, x + w, z + d);
      const k = n++;
      house(s, x, z, w, d, hash2(x, z, 934) < 0.25 ? 2 : 1, base, roofs[k % roofs.length], door, { wall: k % 3 ? B.Planks : B.DarkPlanks, front: 'boarded', role: k % 9 === 0 ? 'shop' : 'home', closed: k % 3 !== 0 });
    }

    // ---- Lamps down the Long Walk, a sign at the causeway, the odd barrel, crate and coil of rope
    for (let x = cx - 96; x <= cx + 116; x += 14) if (onWalk(x, cz)) { s.props.push({ t: 'lantern', x: x + 0.5, y: base, z: cz - 2.6, ry: 0 }); s.props.push({ t: 'lantern', x: x + 7.5, y: base, z: cz + 3.6, ry: Math.PI }); }
    s.props.push({ t: 'sign', x: cx + 116.5, y: base, z: cz + 4.5, ry: -Math.PI / 2, text: 'Saltpenny Key' });
  }

  /**
   * Cold Harbour: a cove under the Greywaste's low cliffs, where the diggers brought the black down
   * to the shingle and the Brethren loaded it. A timber jetty, the diggers' shed, carts left where they
   * stood, heaps of black nobody has shipped, and the tally board with Pryce's name down the side.
   */
  function buildColdHarbour(s: Site, base: number) {
    const cx = COLD_HARBOUR.x, cz = COLD_HARBOUR.z;
    rect(s, cx - 34, cz - 30, cx + 60, cz + 30);
    // Shingle down to the water
    for (let z = cz - 24; z <= cz + 24; z++) for (let x = cx - 6; x <= cx + 24; x++) if (heightAt(x, z) >= base && hash2(x, z, 941) < 0.85) O.set(x, base - 1, z, hash2(x, z, 942) < 0.3 ? B.Stone : B.Gravel);
    // The jetty, out into the cove
    for (let x = cx + 10; x <= cx + 56; x++) for (let z = cz - 2; z <= cz + 2; z++) {
      if (heightAt(x, z) < base && (x - cx) % 5 === 0 && Math.abs(z - cz) === 2) for (let y = SEA - 5; y < base - 1; y++) O.set(x, y, z, B.OakLog);
      O.set(x, base - 1, z, B.Planks);
      clearUp(x, z, base, base + 6);
    }
    streets.push([cx + 10, cz - 2, cx + 56, cz + 2]);
    s.props.push({ t: 'lantern', x: cx + 55.5, y: base, z: cz + 1.5 }, { t: 'furn', item: 'coil', x: cx + 40.5, y: base, z: cz - 1.3, ry: 0 }, { t: 'furn', item: 'gull', x: cx + 30.5, y: base, z: cz + 2.4, ry: 1 });
    // The diggers' shed, left open
    house(s, COLD_SHED.x, COLD_SHED.z, COLD_SHED.w, COLD_SHED.d, 1, base, 'slate', 'e', { wall: B.Planks, front: 'boarded', role: 'store' });
    // Heaps of the black, stacked to be loaded and never loaded
    for (const [hx, hz, r] of [[cx + 2, cz + 12, 3], [cx + 9, cz + 15, 2], [cx - 2, cz - 16, 3], [cx + 6, cz - 13, 2]] as const) {
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        const h = r - Math.max(Math.abs(dx), Math.abs(dz)) + (hash2(hx + dx, hz + dz, 943) < 0.4 ? 1 : 0);
        for (let y = base; y < base + h; y++) O.set(hx + dx, y, hz + dz, B.Blackstone);
      }
    }
    for (const [x, z, ry] of [[cx - 3, cz + 6, 0.3], [cx + 3, cz - 7, -0.2], [cx - 10, cz + 2, 1.4]] as const) s.props.push({ t: 'cart', x: x + 0.5, y: base, z: z + 0.5, ry });
    s.props.push({ t: 'notice', x: COLD_TALLY.x, y: base, z: COLD_TALLY.z + 1.1, ry: 0 });
    for (let i = 0; i < 6; i++) s.props.push({ t: i % 2 ? 'barrel' : 'crate', x: cx + 11.5 + i * 1.3, y: base, z: cz - 3.6 - (i % 2) * 0.5, ry: i });
    s.props.push({ t: 'tent', x: cx - 16, y: base, z: cz + 14, ry: 0.5, color: '#6a6a5e' }, { t: 'tent', x: cx - 20, y: base, z: cz + 6, ry: -0.4, color: '#5a5a50' }, { t: 'firepit', x: cx - 14.5, y: base, z: cz + 6.5 });
    s.props.push({ t: 'sign', x: cx - 24.5, y: base, z: cz - 2.5, ry: Math.PI / 2, text: 'Cold Harbour' });
    // Cold Harbour's own (data/monuments.ts): Wat's cairn, the eleven pairs of boots, the tide post
    placeMonuments(s, 'coldharbour', cx, () => base, cz);
  }

  /**
   * Hollow Fell: the old kingdom's barrows on the moor above Cold Harbour. Each is a low round mound
   * with a stone-framed door on its south side. Two are still capped with the black, as they were
   * laid; the rest the diggers stripped, and the black is heaped beside them.
   */
  function buildHollowFell(s: Site) {
    rect(s, HOLLOW_FELL.x - 50, HOLLOW_FELL.z - 60, HOLLOW_FELL.x + 46, HOLLOW_FELL.z + 46);
    for (const [bx, bz, r, state] of FELL_BARROWS) barrowMound(bx, bz, r, state);
    // Standing stones on the moor round the field, leaning
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2, x = Math.round(HOLLOW_FELL.x + Math.cos(a) * 52), z = Math.round(HOLLOW_FELL.z - 20 + Math.sin(a) * 44), g = heightAt(x, z);
      for (let y = g; y < g + 3 + (i % 2); y++) O.set(x, y, z, B.MossyStone);
    }
    s.props.push({ t: 'cart', x: MORROW_OX + 2008.5, y: heightAt(MORROW_OX + 2008, -1150), z: -1149.5, ry: 0.4 });
  }

  /**
   * One of the old kingdom's barrows: a low round mound with a stone-framed door on its south side and
   * a kerb of standing stones. 'shut': still capped with the black, its door slabbed with black.
   * Stripped ('open' or 'ma'): the turf cut back to the stone, the crown broken open, and the black
   * heaped beside it.
   */
  function barrowMound(bx: number, bz: number, r: number, state: 'shut' | 'open' | 'ma') {
    {
      const g = heightAt(bx, bz);
      for (let dz = -r - 1; dz <= r + 1; dz++) for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.5) continue;
        const h = Math.max(1, Math.round(Math.sqrt(Math.max(0, r * r - d * d)) * 0.6));
        const x = bx + dx, z = bz + dz;
        for (let y = heightAt(x, z) - 1; y < g + h; y++) O.set(x, y, z, y === g + h - 1 ? B.Grass : B.Dirt);
        // A kerb of standing stones round the foot
        if (d > r - 0.5 && (Math.round(Math.atan2(dz, dx) * 4) % 2 === 0)) O.set(x, g, z, B.MossyStone);
        // Still under the black: slabs over the crown
        if (state === 'shut' && d < r * 0.7) O.set(x, g + h, z, B.Blackstone);
        // Stripped: the turf cut back to the stone, and the crown broken open
        if (state !== 'shut' && d < r * 0.4) { O.set(x, g + h - 1, z, B.MossyStone); clearUp(x, z, g + h, g + h + 2); }
      }
      // The door: a stone frame on the south side, dark and shut with a slab
      const dz0 = bz + r - 1;
      for (let y = g; y < g + 3; y++) for (const dx of [-1, 1]) O.set(bx + dx, y, dz0 + 1, B.StoneBrick);
      O.set(bx, g + 2, dz0 + 1, B.StoneBrick); O.set(bx - 1, g + 3, dz0 + 1, B.StoneBrick); O.set(bx + 1, g + 3, dz0 + 1, B.StoneBrick); O.set(bx, g + 3, dz0 + 1, B.StoneBrick);
      for (let y = g; y < g + 2; y++) O.set(bx, y, dz0 + 1, state === 'shut' ? B.Blackstone : B.DarkPlanks);
      // The stripped black, heaped beside it
      if (state !== 'shut') for (let i = 0; i < (state === 'ma' ? 9 : 6); i++) {
        const hx = bx + r + 2 + (i % 3), hz = bz - 1 + Math.floor(i / 3), hg = heightAt(hx, hz);
        O.set(hx, hg, hz, B.Blackstone);
        if (i % 3 === 1) O.set(hx, hg + 1, hz, B.Blackstone);
      }
    }
  }

  /**
   * Kingsbarrow: the old kingdom's city of the dead. An avenue of standing stones runs north from the
   * road between rows of barrows, most of them stripped by Pryce's diggers, to the king's own: a hill
   * of a barrow, kerbed with great stones, half its black cap torn off, and a portal of three stones
   * in its south face where the diggers went in. Stone tomb-houses stand among the barrows. The
   * diggers' camp is east of the king's barrow, where the carts hauled its black: tents, carts, a fire gone out.
   */
  function buildKingsbarrow(s: Site, base: number) {
    const cx = KINGSBARROW.x, cz = KINGSBARROW.z;
    rect(s, cx - 110, cz - 110, cx + 110, cz + 110);
    // The avenue, and its stones
    for (let z = KB_PORTAL.z + 2; z <= cz + 90; z++) for (let x = cx - 3; x <= cx + 3; x++) {
      O.set(x, base - 1, z, (x + z) % 5 === 0 ? B.MossyStone : hash2(x, z, 961) < 0.3 ? B.MossyCobble : B.StoneBrick);
      clearUp(x, z, base, base + 6);
    }
    streets.push([cx - 3, KB_PORTAL.z + 2, cx + 3, cz + 90]);
    for (let z = KB_PORTAL.z + 6; z <= cz + 88; z += 8) for (const x of [cx - 5, cx + 5]) for (let y = base; y < base + 3 + ((z / 8) & 1); y++) O.set(x, y, z, B.MossyStone);
    // Rows of barrows either side
    for (let i = 0; i < 6; i++) for (const dx of [-18, -36, -56, 18, 36, 56]) {
      const bx = cx + dx + Math.round((hash2(i, dx, 962) - 0.5) * 4), bz = cz + 76 - i * 15, r = 4 + Math.floor(hash2(dx, i, 963) * 3);
      barrowMound(bx, bz, r, hash2(i, dx, 964) < 0.3 ? 'shut' : 'open');
    }
    // Tomb-houses among them: stone, a dark doorway, a slab roof
    for (const [tx, tz] of [[cx - 27, cz + 52], [cx + 27, cz + 22], [cx - 46, cz + 8], [cx + 46, cz + 60], [cx - 27, cz - 8]] as const) {
      for (let x = tx - 2; x <= tx + 2; x++) for (let z = tz - 2; z <= tz + 3; z++) {
        const edge = x === tx - 2 || x === tx + 2 || z === tz - 2 || z === tz + 3;
        for (let y = base; y < base + 4; y++) O.set(x, y, z, edge && !(z === tz + 3 && x === tx && y < base + 2) ? (y === base + 3 ? B.MossyStone : B.StoneBrick) : B.Air);
        O.set(x, base + 4, z, B.MossyStone);
      }
    }
    // The king's barrow: a hill, kerbed in great stones, half its black cap gone
    const K = KB_KING;
    for (let dz = -K.r - 1; dz <= K.r + 1; dz++) for (let dx = -K.r - 1; dx <= K.r + 1; dx++) {
      const d = Math.hypot(dx, dz);
      if (d > K.r + 0.5) continue;
      const h = Math.round(Math.sqrt(Math.max(0, K.r * K.r - d * d)) * 0.55);
      const x = K.x + dx, z = K.z + dz;
      for (let y = base - 1; y < base + h; y++) O.set(x, y, z, y === base + h - 1 ? B.Grass : B.Dirt);
      const capped = d < K.r * 0.62 && (dx < 0 || hash2(x, z, 965) < 0.18);
      if (capped) O.set(x, base + h - 1, z, B.Blackstone);
      if (d > K.r - 0.5 && Math.round(Math.atan2(dz, dx) * 6) % 2 === 0) for (let y = base; y < base + 3; y++) O.set(x, y, z, B.MossyStone);
    }
    // The torn-off black, heaped down the east side where the carts could reach it
    for (let i = 0; i < 30; i++) {
      const hx = K.x + K.r + 3 + (i % 5), hz = K.z - 6 + Math.floor(i / 5) * 2;
      for (let y = base; y < base + 1 + (i % 3 === 0 ? 1 : 0); y++) O.set(hx, y, hz, B.Blackstone);
    }
    // The portal: three great stones in the south face, and the way in cut behind them
    const PX = KB_PORTAL.x, PZ = KB_PORTAL.z;
    for (let z = PZ - 6; z <= PZ; z++) for (let x = PX - 2; x <= PX + 2; x++) for (let y = base; y < base + 5; y++) O.set(x, y, z, B.Air);
    for (let z = PZ - 6; z <= PZ; z++) for (let x = PX - 2; x <= PX + 2; x++) O.set(x, base - 1, z, B.StoneBrick);
    for (const x of [PX - 3, PX + 3]) for (let y = base; y < base + 6; y++) for (const z of [PZ, PZ - 1]) O.set(x, y, z, B.MossyStone);
    for (let x = PX - 4; x <= PX + 4; x++) for (const z of [PZ, PZ - 1]) O.set(x, base + 6, z, B.MossyStone);
    for (let x = PX - 2; x <= PX + 2; x++) for (let y = base; y < base + 5; y++) O.set(x, y, PZ - 7, y < base + 4 ? B.Blackstone : B.MossyStone);
    s.props.push({ t: 'glow', x: PX + 0.5, y: base + 2.5, z: PZ - 5.5, r: 2, color: '#9fe8ff', lit: true });
    s.props.push({ t: 'lantern', x: PX - 4.5, y: base, z: PZ + 2.5, ry: 0 }, { t: 'lantern', x: PX + 5.5, y: base, z: PZ + 2.5, ry: 0 });
    // The diggers' camp
    const C = KB_CAMP;
    s.props.push(
      { t: 'tent', x: C.x - 4, y: base, z: C.z - 4, ry: 0.3, color: '#5a5a50' }, { t: 'tent', x: C.x + 5, y: base, z: C.z - 6, ry: -0.5, color: '#6a6a5e' }, { t: 'tent', x: C.x + 1, y: base, z: C.z + 8, ry: 2.8, color: '#4a4a44' },
      { t: 'firepit', x: C.x + 0.5, y: base, z: C.z + 0.5 },
      { t: 'cart', x: C.x - 9.5, y: base, z: C.z + 3.5, ry: 1.2 }, { t: 'cart', x: C.x - 12.5, y: base, z: C.z - 6.5, ry: 0.6 },
      { t: 'crate', x: C.x + 7.5, y: base, z: C.z + 2.5, ry: 0.4 }, { t: 'barrel', x: C.x + 8.6, y: base, z: C.z + 3.6 },
      { t: 'lantern', x: C.x - 3.5, y: base, z: C.z + 4.5 },
    );
    s.props.push({ t: 'sign', x: cx + 4.5, y: base, z: cz + 92.5, ry: 0, text: 'Kingsbarrow' });
  }

  /**
   * The halls under the king's barrow (gd-kingsbarrow): dressed stone, vaulted, older than anything in
   * Morrow, with the black still banded in the walls where the diggers haven't reached. The Long
   * Barrow, a gallery of empty niches; the Diggers' Cut, where Garrow Venn's men broke through; the
   * Hall of the Kneeling, the old king's guard on their knees in rows; the Black Stair; and the King's
   * Hall, his bier at the far end.
   */
  /**
   * The Winding House's door (gd-winding): a way cut into the hillside south-west of Liftwick, dressed in the Assembly's
   * white and black, an anchor stone with a cut chain lying across it by the step, and the Assembly's board.
   */
  /**
   * The Henwife's cottage at the head of Cocky Road: whitewash and thatch, a hen coop and run beside it, a woodpile, and
   * her board at the road's start.
   */
  function buildHenwife(s: Site, base: number) {
    const X = HENWIFE.x, Z = HENWIFE.z;
    house(s, X - 4, Z - 3, 7, 6, 1, base, 'thatch', 'e', { wall: B.Plaster, front: 'boarded', role: 'home' });
    // the hen coop: a little dark-boarded house on legs, and its run of hay
    for (let x = X + 5; x <= X + 7; x++) for (let z = Z + 2; z <= Z + 4; z++) { O.set(x, base, z, B.Hay); for (let y = base + 1; y <= base + 2; y++) O.set(x, y, z, x === X + 6 && z === Z + 3 && y === base + 1 ? B.Air : B.DarkPlanks); O.set(x, base + 3, z, B.Thatch); }
    fence(s, X + 4.5, Z + 6, X + 8.5, Z + 6); fence(s, X + 8.5, Z + 1.5, X + 8.5, Z + 6);
    s.props.push({ t: 'barrel', x: X + 4.5, y: base, z: Z - 3.5 }, { t: 'crate', x: X + 4.5, y: base, z: Z - 2.2, ry: 0.4 }, { t: 'lantern', x: X + 3.5, y: base, z: Z + 1.5 });
    for (const [dx, dz] of [[-5, 4], [-5, 5]]) O.set(X + dx, base, Z + dz, B.OakLog);
  }

  /**
   * Cocky Road: the old drove road, one lane a block across, the lanes running north and south between hedges. Grass
   * with hay bales and stumps in the way; rutted cart roads; channels of water a block deep. The ground is laid level at
   * the road's height whatever the meadow does under it. The carts, logs and punts are the minigame's (game/CockyRoad.ts).
   */
  function buildCockyRoad(s: Site) {
    const Y = 20, Z = COCKY.z, H = COCKY.half;
    rect(s, COCKY.x - 4, Z - H - 2, COCKY.x + COCKY.lanes + 2, Z + H + 2);
    const ground = (x: number, z: number, top: number) => {
      const g = heightAt(x, z);
      for (let y = Math.min(g, Y) - 2; y < Y - 1; y++) O.set(x, y, z, B.Dirt);
      O.set(x, Y - 1, z, top);
      for (let y = Y; y < Y + 8; y++) O.set(x, y, z, B.Air);
    };
    // the start: three lanes of grass before the first, and the Henwife's board
    for (let x = COCKY.x - 4; x < COCKY.x; x++) for (let z = Z - H - 1; z <= Z + H + 1; z++) ground(x, z, Math.abs(z - Z) > H ? B.Path : B.Grass);
    s.props.push({ t: 'sign', x: COCKY.x - 2.5, y: Y, z: Z - H - 1.5, ry: 0, text: 'COCKY ROAD\nby order of the Henwife:\nmind the carts' });
    LANES.forEach((lane, i) => {
      const x = COCKY.x + i;
      for (let z = Z - H - 1; z <= Z + H + 1; z++) {
        const edge = Math.abs(z - Z) > H;
        if (lane.kind === 'river') {
          const g = heightAt(x, z);
          for (let y = Math.min(g, Y) - 4; y < Y - 3; y++) O.set(x, y, z, B.Dirt);
          O.set(x, Y - 3, z, B.Gravel); O.set(x, Y - 2, z, B.Water); O.set(x, Y - 1, z, B.Water);
          for (let y = Y; y < Y + 8; y++) O.set(x, y, z, B.Air);
          continue;
        }
        ground(x, z, lane.kind === 'road' ? (hashCocky(x, z) < 0.25 ? B.Gravel : B.Path) : hashCocky(x, z) < 0.1 ? B.FlowerGrass : B.Grass);
        // hedges along both sides of the grass, and a low stone kerb along the roads
        if (edge) {
          if (lane.kind === 'grass') { O.set(x, Y, z, B.OakLeaves); O.set(x, Y + 1, z, B.OakLeaves); }
          else O.set(x, Y, z, B.Cobble);
        }
      }
      // what's in the way on the grass: a hay bale, or a stump
      if (lane.kind === 'grass') for (const bz of lane.blocks ?? []) O.set(x, Y, Z + bz, (x + bz) % 3 === 0 ? B.OakLog : B.Hay);
    });
    // the far gate: two posts and a board
    const gx = COCKY.x + COCKY.lanes - 1;
    for (const z of [Z - H - 1, Z + H + 1]) for (let y = Y; y < Y + 4; y++) O.set(gx, y, z, B.OakLog);
    s.props.push({ t: 'sign', x: gx + 1.5, y: Y, z: Z + H + 2.5, ry: 0, text: 'THE FAR GATE\nyou made it, cockerel' });
    void COCKY_BACK;
  }
  function hashCocky(x: number, z: number) { return hash2(x, z, 4431); }

  function buildWindingDoor(s: Site, base: number) {
    const PX = WH_DOOR.x, PZ = WH_DOOR.z;
    for (let z = PZ - 7; z <= PZ; z++) for (let x = PX - 2; x <= PX + 2; x++) for (let y = base; y < base + 5; y++) O.set(x, y, z, B.Air);
    for (let z = PZ - 7; z <= PZ + 2; z++) for (let x = PX - 2; x <= PX + 2; x++) O.set(x, base - 1, z, z <= PZ ? B.Flagstone : B.Gravel);
    for (const x of [PX - 3, PX + 3]) for (let y = base; y < base + 6; y++) for (const z of [PZ, PZ - 1]) O.set(x, y, z, y === base + 5 ? B.Blackstone : B.Whitestone);
    for (let x = PX - 4; x <= PX + 4; x++) for (const z of [PZ, PZ - 1]) O.set(x, base + 6, z, x === PX ? B.Blackstone : B.Whitestone);
    for (let x = PX - 2; x <= PX + 2; x++) for (let y = base; y < base + 5; y++) O.set(x, y, PZ - 8, y < base + 4 ? B.Blackstone : B.Whitestone);
    // the anchor stone by the step, and a length of cut black chain across it
    for (const [dx, dz] of [[4, 2], [5, 2], [4, 3], [5, 3]]) O.set(PX + dx, base, PZ + dz, B.StoneBrick);
    O.set(PX + 4, base + 1, PZ + 2, B.Blackstone); O.set(PX + 5, base + 1, PZ + 3, B.Bars);
    s.props.push({ t: 'glow', x: PX + 0.5, y: base + 2.5, z: PZ - 6.5, r: 2, color: '#9fe8ff', lit: true });
    s.props.push({ t: 'lantern', x: PX - 4.5, y: base, z: PZ + 1.5, ry: 0 }, { t: 'lantern', x: PX + 3.5, y: base, z: PZ + 1.5, ry: 0 });
    s.props.push({ t: 'sign', x: PX - 3.5, y: base, z: PZ + 3.5, ry: 0, text: 'The Winding House\nThe Assembly of Callis' });
    s.props.push({ t: 'crate', x: PX - 4.5, y: base, z: PZ - 0.5, ry: 0.3 }, { t: 'barrel', x: PX + 5.6, y: base, z: PZ - 0.4 });
  }

  /**
   * The Winding House's halls (gd-winding), cut into the rock under Liftwick's rim and winding down: the gallery of
   * anchors, every anchor stone with its black chain going up into the dark and every chain bitten through; the Linkmen's
   * camp; north to the anchor pit, warm from the white set in the anchors, where the crawlers nest; east through the
   * chain shafts, the chains hanging down through them like a forest; and back south to the great winch.
   */
  function buildWindingHalls(s: Site) {
    const OX = WH_HALLS.x, OZ = WH_HALLS.z, F = WH_HALLS.f;
    const CUT: CaveTheme = { wall: B.Stone, wall2: B.StoneBrick, band: B.Whitestone, floor: B.Flagstone, floor2: B.Cobble, spike: B.Stone, rubble: B.Cobble, light: '#ffd090' };
    const WORK: CaveTheme = { wall: B.StoneBrick, wall2: B.Whitestone, band: B.Blackstone, floor: B.Flagstone, floor2: B.StoneBrick, spike: B.StoneBrick, rubble: B.Blackstone, light: '#9fe8ff' };
    const PIT: CaveTheme = { wall: B.Stone, wall2: B.Whitestone, band: B.Crystal, floor: B.Gravel, floor2: B.Whitestone, spike: B.Whitestone, rubble: B.Gravel, light: '#9fe8ff' };
    const k = caveKit(O, s.props, OX, OZ, F);
    const at = (x: number, z: number): [number, number, number] => [OX + x + 0.5, k.floorAt(x, z) ?? F, OZ + z + 0.5];
    const mob = (x: number, z: number, type: string): [number, number, number, string] => [...at(x, z), type];
    const P = (t: PropType, x: number, y: number, z: number, extra: Partial<PropDesc> = {}) => s.props.push({ t, x: OX + x + 0.5, y, z: OZ + z + 0.5, ...extra });

    k.tunnel([[1, 0], [8, 0]], 6, 7, CUT, { mine: true, frame: B.Timber });
    k.chamber(5, 0, 5, 5, 7, CUT, { round: true });
    // The gallery of anchors: long and high, ribbed in white
    k.tunnel([[9, 0], [40, 0]], 9, 12, WORK, { mine: true, frame: B.Whitestone });
    // The Linkmen's camp
    k.chamber(52, 0, 12, 10, 12, CUT, { round: true });
    // North to the anchor pit
    k.tunnel([[52, -9], [52, -18]], 5, 6, CUT, { mine: true, frame: B.Timber });
    k.chamber(52, -28, 13, 10, 12, PIT, { round: true });
    // East through the chain shafts
    k.tunnel([[64, -28], [78, -28]], 5, 6, WORK, { mine: true, frame: B.Blackstone });
    k.chamber(89, -28, 10, 10, 16, WORK, { round: true });
    // South to the great winch
    k.tunnel([[89, -18], [89, -6]], 6, 8, WORK, { mine: true, frame: B.Whitestone });
    k.chamber(89, 8, 18, 13, 18, WORK);
    // (the dungeon pass) a tall slot in the shafts' north wall, where the water comes down from the slabs' melt far above
    k.chamber(89, -38.5, 2.2, 1.6, 15, WORK, { round: true });
    // The light, room by room (world/zones.ts): one strong light on each room's set piece and the rest left darker.
    // Lamps on the walls where somebody needed to see, not every few strides; the rest is the set pieces' own.
    for (const [x, z] of [[3, -3], [14, -4], [38, 4], [45, -7], [59, -7], [52, -14], [71, -27], [82, -22], [96, -22], [89, -12], [74, 2], [104, 2]] as [number, number][]) k.lamp(x, z);
    // the gallery: daylight down the Assembly's inspection bore, onto the one chain they haven't cut
    P('shaft', 24, F + 15, -2, { h: 15, r: 2.2, color: '#fff0cc' });
    k.glow(24, -2, F + 1.2, 2.4, '#fff0cc', true);
    // the camp: the Linkmen's furnace, where the black is cut off the links and run into bars
    P('flame', 60, F + 1.1, 5, { r: 1.1 }); P('smoke', 60, F + 3.2, 5);
    k.glow(60, 5, F + 1.5, 2, '#ff9a50', true);
    // the pit: the white in the four anchors, warm to stand by and giving off its own light
    for (const [ax, az] of [[46, -32], [58, -32], [46, -24], [58, -24]]) k.glow(ax + 0.5, az + 0.5, F + 1.5, 1.6, '#bff4ff', true);
    P('motes', 52, F, -28, { r: 6, h: 9, color: '#cff6ff' });
    // the shafts: the water coming down, into its pool
    P('falls', 89, F + 14, -38.6, { h: 14, len: 3, ry: 0 });
    k.pool(89, -36.5, 2.4);
    // the winch: braziers on the stage either side of the drum, and the Winder's lamp
    k.glow(89, 13, F + 6, 1.2, '#ffd090', true);
    k.mood(5, 0, 6.5, 6.5, { fog: '#0e0b08', near: 14, far: 70, sky: '#9a8e7c', ground: '#4a3a2a', hemi: 1.35, warm: [1.06, 1.0, 0.92], key: { x: 5, y: F + 5.5, z: 0, color: '#ffd090', power: 3.2, reach: 12 }, flick: 1.8 }, '#ffd090', F, 7, 'the door');
    k.mood(25, 0, 17, 6.5, { fog: '#080b10', near: 12, far: 62, sky: '#7c8aa0', ground: '#3a3430', hemi: 1.05, warm: [1.08, 1.03, 0.94], cool: [0.9, 0.96, 1.08], key: { x: 24, y: F + 10, z: -2, color: '#fff0cc', power: 7, reach: 24 }, flick: 1.3 }, '#ffd090', F, 12, 'the gallery of anchors');
    k.mood(52, 0, 13.5, 11.5, { fog: '#140c07', near: 12, far: 66, sky: '#a08a70', ground: '#5a3a22', hemi: 1.2, warm: [1.12, 1.0, 0.86], cool: [0.95, 0.96, 1.04], key: { x: 60, y: F + 3.5, z: 5, color: '#ff9a50', power: 7.5, reach: 26 }, flick: 2.6 }, '#ffd090', F, 12, 'the Linkmen\'s camp');
    k.mood(52, -28, 14.5, 11.5, { fog: '#05101a', near: 12, far: 58, sky: '#7ca0b8', ground: '#2a4048', hemi: 1.0, warm: [0.96, 1.02, 1.08], cool: [0.86, 0.97, 1.1], key: { x: 52, y: F + 3, z: -28, color: '#9fe8ff', power: 6, reach: 22 }, flick: 0.8 }, '#9fe8ff', F, 12, 'the anchor pit');
    k.mood(89, -29, 11.5, 11.5, { fog: '#091014', near: 12, far: 64, sky: '#8aa0b0', ground: '#2e3a3e', hemi: 1.15, cool: [0.9, 0.98, 1.06], key: { x: 89, y: F + 7, z: -34, color: '#cfe8ff', power: 5, reach: 22 }, flick: 1.1 }, '#9fe8ff', F, 16, 'the chain shafts');
    k.mood(89, 8, 19.5, 14.5, { fog: '#0e0b09', near: 14, far: 80, sky: '#988a78', ground: '#4a3626', hemi: 1.2, warm: [1.1, 1.01, 0.88], key: { x: 89, y: F + 8, z: 11, color: '#ffb060', power: 8.5, reach: 30 }, flick: 1.9 }, '#ffd090', F, 18, 'the great winch');
    k.finish({ spikes: 0, rubble: 0.25 });
    // The inspection bore over the gallery: a square shaft going up through the rock, dark where the light comes down it
    for (let y = F + 11; y < F + 16; y++) for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) O.set(OX + 24 + dx, y, OZ - 2 + dz, B.Air);
    for (let y = F + 11; y < F + 16; y++) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) if (Math.abs(dx) === 2 || Math.abs(dz) === 2) O.set(OX + 24 + dx, y, OZ - 2 + dz, y % 3 === 0 ? B.Whitestone : B.StoneBrick);

    // The gallery: an anchor stone in every bay on both sides, each with its black chain running up to the roof, cut
    for (let x = 12; x <= 39; x += 4) for (const z of [-4, 4]) {
      O.set(OX + x, F, OZ + z, B.StoneBrick); O.set(OX + x, F + 1, OZ + z, B.Whitestone);
      // (the gaps where links were cut out; the one under the bore is whole, and the light comes down on it)
      const whole = x === 24 && z === -4;
      for (let y = F + 2; y < F + 12; y++) if (whole || (x * 7 + y) % 5 !== 0) O.set(OX + x, y, OZ + z, B.Blackstone);
    }
    // The door: the Assembly's seal set in the floor, a ring of the black in the white, a link across it
    for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) {
      const d = Math.hypot(dx, dz);
      if (d > 3.4) continue;
      O.set(OX + 5 + dx, F - 1, OZ + dz, d > 2.5 ? B.Blackstone : d > 1.6 ? B.Whitestone : Math.abs(dz) <= 0 && Math.abs(dx) <= 1 ? B.Blackstone : B.Whitestone);
    }
    // The Linkmen's camp: a cart of cut links, their stores, a fire, and the furnace against the east wall
    P('cart', 47, F, -5, { ry: 0.4 }); P('firepit', 50, F, 4, {});
    for (const [x, z] of [[44, -7], [45, -8], [44, -8], [62, 1], [62, 2], [61, 1], [62, 3]]) O.set(OX + x, F, OZ + z, B.Blackstone);
    // the furnace: a squat stone hearth with a mouth of glowing ember, a chimney going up to the roof, black bars stacked by it
    for (let x = 59; x <= 61; x++) for (let z = 5; z <= 7; z++) for (let y = F; y < F + 3; y++) {
      const mouth = z === 5 && x === 60 && y <= F + 1;
      O.set(OX + x, y, OZ + z, mouth ? (y === F ? B.Emberstone : B.Air) : y === F + 2 ? B.Blackstone : B.StoneBrick);
    }
    for (let y = F + 3; y < F + 12; y++) O.set(OX + 60, y, OZ + 7, y % 4 === 0 ? B.Blackstone : B.StoneBrick);
    for (const [x, z, h] of [[57, 7, 2], [57, 8, 1], [56, 7, 1]] as const) for (let y = 0; y < h; y++) O.set(OX + x, F + y, OZ + z, B.Blackstone);
    // The great winch: the gantry the Winder walked along over the hall, its middle gone, the planks of it on the floor
    for (const [x0, x1] of [[72, 84], [94, 106]] as [number, number][]) for (let x = x0; x <= x1; x++) for (const z of [-1, 0, 1]) {
      const end = x === 84 || x === 94;
      O.set(OX + x, F + 8 - (end && z !== 0 ? 1 : 0), OZ + z, x % 4 === 0 ? B.Timber : B.Planks);
      if (z !== 0 && (x === x0 || x === x1)) for (let y = F; y < F + 8; y++) O.set(OX + x, y, OZ + z, B.Timber);
    }
    // (the broken ends hang down a block or two, splintered)
    for (const [x, y] of [[85, 7], [86, 6], [93, 7], [92, 6]] as const) O.set(OX + x, F + y, OZ, B.Planks);
    for (const [x, z] of [[87, -1], [88, 0], [89, 1], [90, -1], [91, 0], [88, 2]] as const) O.set(OX + x, F, OZ + z, B.Planks);
    s.props.push({ t: 'rope', x: OX + 85.5, y: F + 9.2, z: OZ + 1.6, ry: 0, len: 0.2, h: 3.5, r: 0.03 }, { t: 'rope', x: OX + 93.5, y: F + 9.2, z: OZ - 0.6, ry: 0, len: 0.2, h: 2.6, r: 0.03 });
    // Things to smash (game/Breakables.ts): the gang's stores in the camp and along the halls, the Assembly's old jars
    for (const [x, z, kind] of [[7, 3, 'crate'], [8, 3.8, 'barrel'], [7.6, -3.4, 'pot'], [18, -4, 'crate'], [34.6, 3.2, 'pot'], [35.4, 2.6, 'pot'],
      [56, 6, 'crate'], [57.2, 5, 'crate'], [55, 7.5, 'barrel'], [59, -6, 'barrel'], [60.2, -5.2, 'barrel'], [44, 5, 'pot'], [45, 6.4, 'pot'], [48, 7, 'crate'],
      [42, -33, 'pot'], [62, -23, 'pot'], [83, -33, 'crate'], [95, -24, 'pot'], [74, 6, 'crate'], [75, 7.3, 'barrel'], [104, 6, 'crate'], [103, 14, 'barrel'], [102, 15, 'pot'], [76, 15, 'pot']] as [number, number, BreakSpot['kind']][]) k.smash(x, z, kind, (x * 7) % 3);
    s.zones = k.zones; s.breakables = k.breakables;
    // The anchor pit: four great anchors set in the floor, each a block of white crystal bound in black, warm to stand by
    for (const [ax, az] of [[46, -32], [58, -32], [46, -24], [58, -24]]) {
      for (let dx = 0; dx <= 1; dx++) for (let dz = 0; dz <= 1; dz++) { O.set(OX + ax + dx, F, OZ + az + dz, B.Crystal); O.set(OX + ax + dx, F + 1, OZ + az + dz, B.Blackstone); }
      for (let y = F + 2; y < F + 12; y++) O.set(OX + ax, y, OZ + az, B.Blackstone);
    }
    // The chain shafts: black chains hanging down through the room like a forest, some cut short
    for (let x = 82; x <= 96; x += 3) for (let z = -35; z <= -21; z += 3) {
      if (Math.hypot(x - 89, z + 28) > 8 || Math.hypot(x - 89, z + 28) < 3) continue;
      const short = (x + z) % 2 === 0 ? 5 : 0;
      for (let y = F + 4 + short; y < F + 16; y++) O.set(OX + x, y, OZ + z, B.Blackstone);
    }
    // The great winch: a drum taller than a house across the end of the hall, its stage above, the brake beside it
    for (let x = 80; x <= 98; x++) for (let y = F + 1; y <= F + 9; y++) for (let z = 17; z <= 19; z++) {
      const r = Math.hypot(y - (F + 5), z - 18 + (z === 18 ? 0 : 0));
      if (Math.abs(y - (F + 5)) <= 4) O.set(OX + x, y, OZ + z, x === 80 || x === 98 ? B.Blackstone : (x % 3 === 0 ? B.Timber : B.DarkPlanks));
      void r;
    }
    for (let x = 82; x <= 96; x++) for (let z = 13; z <= 15; z++) O.set(OX + x, F + 4, OZ + z, B.Planks); // the stage
    for (let y = F + 1; y <= F + 4; y++) for (const x of [82, 96]) O.set(OX + x, y, OZ + 13, B.Timber);
    for (let y = F + 1; y <= F + 7; y++) O.set(OX + 99, y, OZ + 14, y === F + 7 ? B.Brass : B.Blackstone); // the brake
    for (let x = 80; x <= 98; x += 6) for (let y = F + 10; y < F + 18; y++) O.set(OX + x, y, OZ + 18, B.Blackstone); // chains going up from the drum

    s.act = {
      kind: 'group',
      arrive: at(2, 0),
      exit: at(1, 0),
      packs: [
        [mob(18, -2, 'dg_linkman'), mob(20, 2, 'dg_linkman'), mob(16, 0, 'dg_linkthrower')],
        [mob(30, -3, 'dg_linkman'), mob(33, 3, 'dg_linkthrower'), mob(36, 0, 'dg_linkman')],
        [mob(52, -15, 'dg_crawlerkin'), mob(50, -20, 'dg_crawlerkin')],
        [mob(70, -27, 'dg_crawlerkin'), mob(75, -29, 'dg_linkman'), mob(76, -28, 'dg_linkthrower')],
        [mob(84, -30, 'dg_linkman'), mob(94, -26, 'dg_linkman'), mob(89, -31, 'dg_crawlerkin')],
        [mob(89, -10, 'dg_linkthrower'), mob(87, -3, 'dg_linkman'), mob(91, -3, 'dg_linkman')],
      ],
      bosses: [
        { at: at(54, 0), type: 'dg_tunney', crew: [mob(48, -6, 'dg_linkman'), mob(48, 6, 'dg_linkthrower')] },
        { at: at(52, -28), type: 'dg_oldcrawler' },
        { at: at(89, 8), type: 'dg_roure' },
      ],
      chest: at(97, 2),
      covered: k.covered(),
    };
    s.zones ??= k.zones; // (each hall lit by its own lamps' colour: world/zones.ts)
    s.props.push({ t: 'furn', item: 'chest', x: s.act.chest![0], y: s.act.chest![1], z: s.act.chest![2], ry: Math.PI });
  }

  function buildKingsHalls(s: Site) {
    const OX = KB_HALLS.x, OZ = KB_HALLS.z, F = KB_HALLS.f;
    const VAULT: CaveTheme = { wall: B.StoneBrick, wall2: B.MossyStone, band: B.Blackstone, floor: B.StoneBrick, floor2: B.MossyCobble, spike: B.MossyStone, rubble: B.Cobble, light: '#9fe8ff' };
    const CUT: CaveTheme = { wall: B.Stone, wall2: B.StoneBrick, band: B.Blackstone, floor: B.Cobble, floor2: B.Gravel, spike: B.Stone, rubble: B.Blackstone, light: '#ffc070' };
    const HALL: CaveTheme = { wall: B.Blackstone, wall2: B.StoneBrick, band: B.MossyStone, floor: B.StoneBrick, floor2: B.Blackstone, spike: B.Blackstone, rubble: B.MossyCobble, light: '#9fe8ff' };
    const k = caveKit(O, s.props, OX, OZ, F);
    const at = (x: number, z: number): [number, number, number] => [OX + x + 0.5, k.floorAt(x, z) ?? F, OZ + z + 0.5];
    const mob = (x: number, z: number, type: string): [number, number, number, string] => [...at(x, z), type];
    const P = (t: PropType, x: number, y: number, z: number, extra: Partial<PropDesc> = {}) => s.props.push({ t, x: OX + x + 0.5, y, z: OZ + z + 0.5, ...extra });

    k.tunnel([[1, 0], [9, 0]], 7, 7, VAULT, { mine: true, frame: B.MossyStone });
    k.chamber(6, 0, 6, 6, 8, VAULT, { round: true });
    // The Long Barrow: a high gallery, ribbed
    k.tunnel([[10, 0], [45, 0]], 9, 11, VAULT, { mine: true, frame: B.Blackstone });
    // The Diggers' Cut: rough-hewn where the diggers broke through
    k.chamber(57, 0, 12, 12, 14, CUT, { round: true });
    // South to the Hall of the Kneeling
    k.tunnel([[57, 11], [57, 18]], 5, 6, VAULT, { mine: true, frame: B.MossyStone });
    k.chamber(57, 29, 13, 11, 14, VAULT);
    // East: the Black Stair
    k.tunnel([[69, 29], [81, 29]], 5, 6, VAULT, { mine: true, frame: B.Blackstone });
    k.chamber(93, 29, 11, 11, 14, HALL, { round: true });
    // North to the King's Hall
    k.tunnel([[93, 17], [93, 3]], 6, 8, VAULT, { mine: true, frame: B.Blackstone });
    k.chamber(93, -12, 18, 14, 20, HALL);
    for (const [x, z] of [[4, -3], [4, 3], [16, -4], [24, 4], [32, -4], [40, 4], [50, -8], [64, -8], [50, 8], [64, 8], [57, 15], [47, 23], [67, 23], [47, 35], [67, 35], [75, 27], [86, 21], [100, 21], [86, 37], [100, 37], [93, 10], [80, -4], [106, -4], [80, -20], [106, -20]] as const) k.lamp(x, z);
    k.glow(93, -24, F + 5, 1.6, '#9fe8ff', true);
    k.finish({ spikes: 0, rubble: 0.3 });

    // Niches down both walls of the Long Barrow, every one empty, its black smashed on the floor
    for (let x = 12; x <= 43; x += 3) for (const z of [-4, 4]) {
      for (let y = F + 1; y < F + 3; y++) O.set(OX + x, y, OZ + z + Math.sign(z), B.Air);
      if (x % 6 === 0) O.set(OX + x, F, OZ + z - Math.sign(z), B.Blackstone);
    }
    // The Hall of the Kneeling: low plinths in rows, facing north
    for (let x = 49; x <= 65; x += 4) for (const z of [24, 28, 32, 36]) O.set(OX + x, F - 1, OZ + z, B.Blackstone);
    // The King's Hall: the bier at the far end on its step, columns down both sides
    for (let x = 89; x <= 97; x++) for (let z = -25; z <= -21; z++) { O.set(OX + x, F, OZ + z, B.StoneBrick); if (x >= 91 && x <= 95 && z >= -24 && z <= -22) O.set(OX + x, F + 1, OZ + z, B.Blackstone); }
    for (const x of [82, 104]) for (const z of [-20, -12, -4]) for (let y = F; y < F + 16; y++) O.set(OX + x, y, OZ + z, y % 5 === 0 ? B.Blackstone : B.StoneBrick);
    // Pryce's diggers' things left in the Cut: lamps, a cart, picks
    P('cart', 52, F, -5, { ry: 0.5 }); P('crate', 62, F, 6, { ry: 0.2 }); P('barrel', 63, F, 7.2, {});

    s.act = {
      kind: 'group',
      arrive: at(2, 0),
      exit: at(1, 0),
      packs: [
        [mob(19, -2, 'dg_barrowdead'), mob(21, 2, 'dg_barrowdead'), mob(17, 0, 'dg_digger')],
        [mob(31, -3, 'dg_digger'), mob(33, 3, 'dg_digger'), mob(35, 0, 'dg_barrowdead'), mob(41, -3, 'dg_wight')],
        [mob(73, 28, 'dg_barrowdead'), mob(77, 30, 'dg_barrowdead'), mob(79, 28, 'dg_wight')],
        [mob(88, 24, 'dg_wight'), mob(98, 34, 'dg_wight'), mob(93, 29, 'dg_barrowdead')],
        [mob(84, -4, 'dg_wight'), mob(102, -4, 'dg_wight'), mob(93, 0, 'dg_barrowdead')],
      ],
      bosses: [
        { at: at(59, 0), type: 'dg_venn', crew: [mob(52, -6, 'dg_digger'), mob(52, 6, 'dg_digger')] },
        { at: at(57, 31), type: 'dg_barrowwarden' },
        { at: at(93, -15), type: 'dg_oldking' },
      ],
      chest: at(98, -23),
      covered: k.covered(),
    };
    s.zones ??= k.zones; // (each hall lit by its own lamps' colour: world/zones.ts)
    s.props.push({ t: 'furn', item: 'chest', x: s.act.chest![0], y: s.act.chest![1], z: s.act.chest![2], ry: Math.PI });
  }

  /**
   * Northgate: the wall city across the pass into the Held Country. The town lies below the scarp
   * where the Held's plateau begins: grey stone houses under slate, a square with a well, the
   * cathedral and its tower, the barracks, and the Gatekeepers' Archive, a round tower by the ramp.
   * The ramp climbs to the wall along the top of the scarp, three hundred years old: towers every
   * forty strides, and the gatehouse, its gate shut, a postern beside it.
   */
  function buildNorthgate(s: Site, base: number) {
    const cx = NORTHGATE_TOWN.x, cz = NORTHGATE_TOWN.z;
    rect(s, NG_WALL.x0 - 6, NG_WALL.z - 12, NG_WALL.x1 + 6, cz + 100);
    const taken: [number, number, number, number][] = [];
    const claim = (x0: number, z0: number, x1: number, z1: number) => taken.push([x0, z0, x1, z1]);
    const isFree = (x0: number, z0: number, x1: number, z1: number) => !taken.some((r) => x0 <= r[2] && x1 >= r[0] && z0 <= r[3] && z1 >= r[1]);
    const mine: [number, number, number, number][] = [];
    const flat = (x: number, z: number) => heightAt(x, z) === base;
    /** Setts: cobbles with a dressed course every few, and moss where the cart wheels don't go. */
    const setts = (x0: number, z0: number, x1: number, z1: number) => {
      const r: [number, number, number, number] = [x0, z0, x1, z1];
      streets.push(r); mine.push(r); claim(x0, z0, x1, z1);
      for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
        if (!flat(x, z)) continue;
        O.set(x, base - 1, z, (x + z) % 6 === 0 ? B.StoneBrick : hash2(x, z, 951) < 0.12 ? B.MossyCobble : B.Cobble);
        clearUp(x, z, base, base + 8);
      }
    };
    // ---- The streets: the Gate Road north to the ramp, the cross street, the square, and lanes
    setts(cx - 3, cz - 80, cx + 3, cz + 84);
    setts(cx - 84, cz - 3, cx + 84, cz + 3);
    for (const z of [cz - 44, cz + 40]) setts(cx - 76, z - 2, cx + 76, z + 1);
    for (const x of [cx - 46, cx + 46]) setts(x - 1, cz - 72, x + 2, cz + 76);
    setts(cx - 16, cz - 12, cx + 16, cz + 12); // the square
    const g0 = base;
    for (let y = g0; y < g0 + 1; y++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (dx || dz) O.set(cx + 8 + dx, y, cz + 6 + dz, B.Cobble);
    s.props.push({ t: 'well', x: cx + 8.5, y: base, z: cz + 6.5 }, { t: 'sign', x: cx + 4.5, y: base, z: cz + 13.5, ry: 0, text: 'Northgate' });

    // ---- The ramp: from the top of the Gate Road up the scarp to the gate, a step every few strides
    const W = NG_WALL, gx = NG_GATE.x;
    const top = Math.max(heightAt(gx, W.z + 4), heightAt(gx, W.z - 4));
    const rz0 = cz - 80, rz1 = W.z + 2;
    for (let z = rz0; z >= rz1; z--) {
      const t = (rz0 - z) / (rz0 - rz1), h = Math.round(base + (top - base) * t);
      for (let x = gx - 3; x <= gx + 3; x++) {
        const edge = Math.abs(x - gx) === 3;
        for (let y = Math.min(heightAt(x, z), base) - 1; y < h; y++) O.set(x, y, z, edge ? B.StoneBrick : y === h - 1 ? ((x + z) % 4 === 0 ? B.StoneBrick : B.Cobble) : B.Stone);
        clearUp(x, z, h, h + 8);
        if (edge && (z % 5 === 0)) O.set(x, h, z, B.StoneBrick); // the parapet's posts
      }
    }
    streets.push([gx - 3, rz1, gx + 3, rz0]); claim(gx - 4, rz1, gx + 4, rz0);
    // ---- The wall along the top of the scarp, its towers, and the gatehouse
    const wb = top;
    wallLine(s, W.x0, W.z, W.x1, W.z, wb, 10, B.StoneBrick, [[gx - 3, gx + 3]]);
    for (let x = W.x0; x <= W.x1; x += 37) if (Math.abs(x - gx) > 20) tower(s, x, W.z, 7, 14, heightAt(x, W.z), B.StoneBrick, { crenel: true, trim: B.MossyStone });
    for (const tx of [gx - 7, gx + 7]) tower(s, tx, W.z, 7, 17, wb, B.StoneBrick, { crenel: true, trim: B.DarkPlanks });
    // The gate: shut, oak leaves banded in iron, under an arch; the postern in the left leaf opens
    for (let x = gx - 3; x <= gx + 3; x++) for (let dz = -1; dz <= 1; dz++) {
      for (let y = wb + 6; y <= wb + 10; y++) O.set(x, y, W.z + dz, B.StoneBrick);
      for (let y = wb; y < wb + 6; y++) O.set(x, y, W.z + dz, dz === 0 ? (y === wb + 2 || y === wb + 4 ? B.Cobble : B.DarkPlanks) : B.Air);
      O.set(x, wb - 1, W.z + dz, B.StoneBrick);
    }
    O.set(gx - 2, wb, W.z, B.Air); O.set(gx - 2, wb + 1, W.z, B.Air);
    s.props.push({ t: 'furn', item: 'doorOpen', x: gx - 2 + 0.5 - 0.42, y: wb, z: W.z + 0.5 + 0.5, ry: Math.PI, swing: true, doorKind: 'studded' });
    for (const bx of [gx - 7, gx + 7]) s.props.push({ t: 'banner', x: bx + 0.5, y: wb + 12.5, z: W.z + 4.15, kind: 'aldermere', ry: 0 });
    s.props.push({ t: 'glow', x: gx + 0.5, y: wb + 7, z: W.z + 2.2, r: 2.4, color: '#ffc070', lit: true });
    // Beyond the gate, the road on north: cleared and set with stone for a stretch
    for (let z = W.z - 2; z >= W.z - 14; z--) for (let x = gx - 2; x <= gx + 2; x++) { const g = heightAt(x, z); O.set(x, g - 1, z, B.Cobble); clearUp(x, z, g, g + 6); }

    // ---- The cathedral: a long nave of grey stone, tall windows, a tower at the west end
    const CX = NG_CATHEDRAL.x, CZ = NG_CATHEDRAL.z;
    claim(CX - 22, CZ - 12, CX + 22, CZ + 12);
    for (let x = CX - 16; x <= CX + 16; x++) for (let z = CZ - 8; z <= CZ + 8; z++) {
      foundation(x, z, base, B.StoneBrick);
      const edge = x === CX - 16 || x === CX + 16 || z === CZ - 8 || z === CZ + 8;
      O.set(x, base - 1, z, (x + z) % 2 ? B.StoneBrick : B.Cobble);
      for (let y = base; y < base + 14; y++) {
        const door = x === CX - 16 && Math.abs(z - CZ) <= 1 && y < base + 4;
        const win = edge && !door && (z === CZ - 8 || z === CZ + 8) && (x - CX) % 4 === 0 && y >= base + 4 && y < base + 11;
        O.set(x, y, z, edge && !door ? (win ? B.Window : y % 5 === 0 ? B.MossyStone : B.StoneBrick) : B.Air);
      }
    }
    s.props.push({ t: 'roof', x: CX + 0.5, y: base + 14, z: CZ + 0.5, len: 33, span: 17, ry: 0, mat: 'slate' });
    tower(s, CX - 22, CZ, 9, 30, base, B.StoneBrick, { crenel: true, trim: B.MossyStone, door: 'e', hollow: true });
    s.props.push({ t: 'cone', x: CX - 21.5, y: base + 30.5, z: CZ + 0.5, r: 6, h: 9, mat: 'slate' });
    for (let i = 0; i < 6; i++) s.props.push({ t: 'bench', x: CX - 8 + (i % 3) * 7, y: base, z: CZ + (i < 3 ? -3 : 3), ry: Math.PI / 2 });
    s.props.push({ t: 'furn', item: 'candles', x: CX + 13.5, y: base, z: CZ + 0.5, ry: -Math.PI / 2 });
    // ---- The Gatekeepers' Archive: a round tower by the foot of the ramp
    tower(s, NG_ARCHIVE.x, NG_ARCHIVE.z, 11, 22, base, B.StoneBrick, { crenel: true, trim: B.DarkPlanks, door: 'w', hollow: true });
    claim(NG_ARCHIVE.x - 8, NG_ARCHIVE.z - 8, NG_ARCHIVE.x + 8, NG_ARCHIVE.z + 8);
    for (const [dx, dz] of [[-2, -3], [2, -3], [3, 2]]) s.props.push({ t: 'furn', item: 'shelves', x: NG_ARCHIVE.x + dx + 0.5, y: base, z: NG_ARCHIVE.z + dz + 0.5, ry: dz < 0 ? 0 : Math.PI });
    s.props.push({ t: 'furn', item: 'desk', x: NG_ARCHIVE.x + 0.5, y: base, z: NG_ARCHIVE.z + 1.5, ry: Math.PI }, { t: 'sign', x: NG_ARCHIVE.x - 7.5, y: base, z: NG_ARCHIVE.z + 3.5, ry: -Math.PI / 2, text: 'The Gatekeepers\' Archive' });
    // ---- The barracks: a long two-storey hall west of the Gate Road
    house(s, cx - 40, cz - 70, 26, 10, 2, base, 'slate', 'e', { wall: B.StoneBrick, front: 'quoined', role: 'store', closed: true });
    claim(cx - 41, cz - 71, cx - 13, cz - 59);
    s.props.push({ t: 'sign', x: cx - 12.5, y: base, z: cz - 62.5, ry: Math.PI / 2, text: 'The Barracks' });
    // ---- Northgate's own (data/monuments.ts, town 'northgate'): the keepers' stones by the ramp's foot,
    // the wall bell on the square, the watch board by the barracks door; their ground kept clear of houses
    for (const m of MONUMENTS) if (m.town === 'northgate' && m.at) claim(cx + m.at[0] - 3, cz + m.at[1] - 3, cx + m.at[0] + 3, cz + m.at[1] + 3);
    placeMonuments(s, 'northgate', cx, () => base, cz);
    // ---- Houses: grey stone and slate, each facing a street, shut against the cold on most
    const onStreet = (x: number, z: number) => mine.some((r) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]);
    let n = 0;
    for (let z = cz - 84; z < cz + 92; z += 3) for (let x = cx - 90; x < cx + 92; x += 3) {
      const w = 7 + Math.floor(hash2(x, z, 952) * 3), d = 7 + Math.floor(hash2(z, x, 953) * 2);
      if (Math.hypot(x + w / 2 - cx, z + d / 2 - cz) > 86) continue;
      if (!isFree(x - 1, z - 1, x + w, z + d)) continue;
      if (![[x, z], [x + w, z], [x, z + d], [x + w, z + d]].every(([a, b]) => flat(a, b))) continue;
      const mx = x + Math.floor(w / 2), mz = z + Math.floor(d / 2);
      const door: 'n' | 's' | 'e' | 'w' | null = onStreet(mx, z - 2) ? 'n' : onStreet(mx, z + d + 1) ? 's' : onStreet(x - 2, mz) ? 'w' : onStreet(x + w + 1, mz) ? 'e' : null;
      if (!door) continue;
      claim(x - 1, z - 1, x + w, z + d);
      const k = n++;
      house(s, x, z, w, d, hash2(x, z, 954) < 0.4 ? 2 : 1, base, k % 5 === 4 ? 'thatch' : 'slate', door, { wall: k % 4 === 3 ? B.Cobble : B.StoneBrick, front: 'quoined', role: k % 10 === 0 ? 'shop' : k % 13 === 0 ? 'inn' : 'home', closed: k % 3 !== 0 });
    }
    // Lamps down the Gate Road
    for (let z = cz - 76; z <= cz + 80; z += 13) if (Math.abs(z - cz) > 14) { s.props.push({ t: 'lantern', x: cx - 3.6, y: base, z: z + 0.5, ry: Math.PI / 2 }); s.props.push({ t: 'lantern', x: cx + 4.6, y: base, z: z + 6.5, ry: -Math.PI / 2 }); }
  }

  /**
   * A small town's bones: streets, and houses set along them, each with its door on a street. Streets
   * are laid at a level (the ground's, or a boardwalk's), and houses go wherever a plot of their size
   * is free and fronts a street.
   */
  function townKit(s: Site, base: number) {
    const taken: [number, number, number, number][] = [];
    const mine: [number, number, number, number][] = [];
    const claim = (x0: number, z0: number, x1: number, z1: number) => { taken.push([x0, z0, x1, z1]); };
    const isFree = (x0: number, z0: number, x1: number, z1: number) => !taken.some((r) => x0 <= r[2] && x1 >= r[0] && z0 <= r[3] && z1 >= r[1]);
    const onStreet = (x: number, z: number) => mine.some((r) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]);
    const street = (x0: number, z0: number, x1: number, z1: number, id: (x: number, z: number) => number, y = base - 1) => {
      const r: [number, number, number, number] = [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)];
      streets.push(r); mine.push(r); claim(r[0], r[1], r[2], r[3]);
      for (let z = r[1]; z <= r[3]; z++) for (let x = r[0]; x <= r[2]; x++) { O.set(x, y, z, id(x, z)); clearUp(x, z, y + 1, y + 8); }
    };
    /** Houses on every free plot in the box that fronts a street; returns their footprints. */
    const houses = (x0: number, z0: number, x1: number, z1: number, o: { w: [number, number]; d: [number, number]; seed: number; ok?: (x: number, z: number, w: number, d: number) => boolean; make: (k: number, x: number, z: number, w: number, d: number, door: 'n' | 's' | 'e' | 'w') => void }) => {
      const out: [number, number, number, number][] = [];
      const flat = (x: number, z: number, w: number, d: number) => [[x, z], [x + w, z], [x, z + d], [x + w, z + d]].every(([a, b]) => heightAt(a, b) === base);
      let k = 0;
      for (let z = z0; z < z1; z += 3) for (let x = x0; x < x1; x += 3) {
        const w = o.w[0] + Math.floor(hash2(x, z, o.seed) * (o.w[1] - o.w[0] + 1)), d = o.d[0] + Math.floor(hash2(z, x, o.seed + 1) * (o.d[1] - o.d[0] + 1));
        if (!isFree(x - 1, z - 1, x + w, z + d) || !(o.ok ?? flat)(x, z, w, d)) continue;
        const mx = x + Math.floor(w / 2), mz = z + Math.floor(d / 2);
        const door: 'n' | 's' | 'e' | 'w' | null = onStreet(mx, z - 2) ? 'n' : onStreet(mx, z + d + 1) ? 's' : onStreet(x - 2, mz) ? 'w' : onStreet(x + w + 1, mz) ? 'e' : null;
        if (!door) continue;
        claim(x - 1, z - 1, x + w, z + d);
        o.make(k++, x, z, w, d, door);
        out.push([x, z, w, d]);
      }
      return out;
    };
    /** Keep a post sign's place clear and paved. */
    const postSpot = (px: number, pz: number, id: number, y = base - 1) => { const x = Math.floor(px), z = Math.floor(pz); claim(x - 2, z - 2, x + 3, z + 2); for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 3; dx++) { O.set(x + dx, y, z + dz, id); clearUp(x + dx, z + dz, y + 1, y + 6); } };
    return { claim, isFree, onStreet, street, houses, postSpot };
  }

  /**
   * Reedwater, in the Glades: a stilt village over the sawgrass. Its houses and boardwalks stand on
   * log stilts five blocks over the marsh, out of the floods; ladders of steps come down at the ends of
   * the walks. At night the glims light the creeks under it.
   */
  function buildReedwater(s: Site) {
    const T = TOWNS.reedwater, cx = T.x, cz = T.z, D = REED_DECK;
    rect(s, cx - 70, cz - 50, cx + 70, cz + 50);
    const k = townKit(s, D + 1);
    const deck = (x: number, z: number) => (hash2(x, z, 971) < 0.18 ? B.DarkPlanks : B.Planks);
    // Clear the marsh under a stretch of deck, and stand it on stilts
    const stilts = (x0: number, z0: number, x1: number, z1: number) => {
      for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
        const g = heightAt(x, z);
        for (let y = g; y < D; y++) O.set(x, y, z, (x === x0 || x === x1 || z === z0 || z === z1) && (x + z) % 4 === 0 ? B.OakLog : B.Air);
      }
    };
    const walk = (x0: number, z0: number, x1: number, z1: number) => { k.street(x0, z0, x1, z1, deck, D); stilts(Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)); };
    walk(cx - 60, cz - 1, cx + 60, cz + 1);
    walk(cx - 1, cz - 40, cx + 1, cz + 40);
    walk(cx - 40, cz - 22, cx - 38, cz + 22); walk(cx + 38, cz - 22, cx + 40, cz + 22);
    walk(cx - 6, cz - 6, cx + 6, cz + 6); // the platform in the middle
    k.postSpot(T.post[0], T.post[1], B.Planks, heightAt(Math.floor(T.post[0]), Math.floor(T.post[1])) - 1); // on the ground, at the foot of the east steps
    // Steps down off both ends of the long walk
    for (const sg of [-1, 1]) for (let i = 1; i <= D - 16; i++) for (let dz = -1; dz <= 1; dz++) {
      const x = cx + sg * (60 + i), z = cz + dz, top = D - i, g = heightAt(x, z);
      for (let y = Math.min(g, top) - 1; y <= top; y++) O.set(x, y, z, y === top ? B.Planks : B.OakLog);
      clearUp(x, z, top + 1, top + 6);
    }
    // Houses on stilts along the walks: weatherboard and thatch, the marsh cleared out from under them
    const ok = (x: number, z: number, w: number, d: number) => [[x, z], [x + w, z], [x, z + d], [x + w, z + d], [x + (w >> 1), z + (d >> 1)]].every(([a, b]) => heightAt(a, b) <= D - 4 && heightAt(a, b) >= SEA - 2);
    const foot = k.houses(cx - 58, cz - 38, cx + 58, cz + 38, { w: [6, 8], d: [6, 7], seed: 972, ok, make: (n, x, z, w, d, door) => {
      house(s, x, z, w, d, 1, D + 1, n % 3 ? 'thatch' : 'slate', door, { wall: n % 2 ? B.Planks : B.DarkPlanks, front: 'boarded', role: n === 0 ? 'inn' : n % 7 === 0 ? 'shop' : 'home', closed: n % 3 === 1 });
      // A landing from the door across to the walk, three boards wide
      const dx = door === 'e' ? 1 : door === 'w' ? -1 : 0, dz = door === 's' ? 1 : door === 'n' ? -1 : 0;
      const ex = door === 'n' || door === 's' ? x + Math.floor(w / 2) : door === 'e' ? x + w - 1 : x, ez = door === 'e' || door === 'w' ? z + Math.floor(d / 2) : door === 's' ? z + d - 1 : z;
      for (let i = 1; i <= 3 && !k.onStreet(ex + dx * i, ez + dz * i); i++) for (const t of [-1, 0, 1]) { const lx = ex + dx * i + (dz ? t : 0), lz = ez + dz * i + (dx ? t : 0); O.set(lx, D, lz, B.Planks); for (let y = heightAt(lx, lz); y < D; y++) O.set(lx, y, lz, t !== 0 && i === 1 ? B.OakLog : B.Air); }
    } });
    for (const [x, z, w, d] of foot) for (let zz = z; zz < z + d; zz++) for (let xx = x; xx < x + w; xx++) {
      const g = heightAt(xx, zz), post = (xx === x || xx === x + w - 1) && (zz === z || zz === z + d - 1 || (zz - z) % 3 === 0);
      for (let y = g; y < D; y++) O.set(xx, y, zz, post ? B.OakLog : B.Air);
    }
    // Glims in the creeks below, and lamps along the walks
    for (let i = 0; i < 26; i++) {
      const gx = cx - 60 + Math.floor(hash2(i, 1, 973) * 120), gz = cz - 40 + Math.floor(hash2(i, 2, 973) * 80);
      if (heightAt(gx, gz) < SEA) s.props.push({ t: 'glow', x: gx + 0.5, y: SEA + 0.3, z: gz + 0.5, r: 1.2, color: '#8af0a0', lit: i % 4 === 0 });
    }
    for (let x = cx - 56; x <= cx + 56; x += 14) s.props.push({ t: 'lantern', x: x + 0.5, y: D + 1, z: cz - 1.4, ry: 0 });
    s.props.push({ t: 'sign', x: cx + 7.5, y: D + 1, z: cz + 2.5, ry: 0, text: 'Reedwater' });
    for (let i = 0; i < 4; i++) s.props.push({ t: i % 2 ? 'barrel' : 'crate', x: cx - 5 + i * 1.3, y: D + 1, z: cz + 5.3, ry: i });
    // Reedwater's own (data/monuments.ts, town 'reedwater'), all on the deck: the bog oak through the
    // middle platform, the long lizard on the west walk, the flood punt at the platform's edge
    placeMonuments(s, 'reedwater', cx, () => D + 1, cz);
  }

  /** A great tree of the Amberwold: a trunk five strides through, its roots flared, branches, a crown. */
  function greatTree(x: number, z: number, base: number) {
    const H = 34;
    for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx, dz);
      const top = d < 2.7 ? base + H : d < 3.6 ? base + 3 : d < 4.3 && (Math.abs(dx) < 1 || Math.abs(dz) < 1) ? base + 1 : -1;
      for (let y = base - 1; y < top; y++) O.set(x + dx, y, z + dz, B.OakLog);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3, y0 = base + 20 + (i % 3) * 3;
      for (let r = 3; r < 10; r++) O.set(Math.round(x + Math.cos(a) * r), y0 + Math.floor(r / 4), Math.round(z + Math.sin(a) * r), B.OakLog);
    }
    for (let dy = 0; dy <= 14; dy++) for (let dz = -12; dz <= 12; dz++) for (let dx = -12; dx <= 12; dx++) {
      const d = Math.hypot(dx, dz * 1.05, (dy - 6) * 1.4);
      if (d < 12 && hash2(x + dx * 7 + dy, z + dz * 3 + dy, 974) > 0.12 && !(Math.hypot(dx, dz) < 2.7 && dy < 8)) O.set(x + dx, base + 24 + dy, z + dz, B.OakLeaves);
    }
  }

  /**
   * Branchley, in the Amberwold: Wold folk under two great trees. Plaster and timber houses along the
   * old road, and up each tree a stair winding round the trunk to a platform, with cabins on it and the
   * moth-dust lamps the Wold folk hang at dusk.
   */
  function buildBranchley(s: Site, base: number) {
    const T = TOWNS.branchley, cx = T.x, cz = T.z;
    rect(s, cx - 56, cz - 56, cx + 56, cz + 56);
    const k = townKit(s, base);
    const lane = (x: number, z: number) => (hash2(x, z, 975) < 0.55 ? B.Path : hash2(x, z, 976) < 0.6 ? B.Gravel : B.Cobble);
    k.street(cx - 50, cz - 2, cx + 50, cz + 2, lane);
    k.street(cx - 2, cz - 42, cx + 2, cz + 42, lane);
    k.street(cx - 30, cz + 20, cx + 30, cz + 22, lane);
    k.postSpot(T.post[0], T.post[1], B.Gravel);
    for (const t of WOLD_TREES) {
      k.claim(t.x - 13, t.z - 13, t.x + 13, t.z + 13);
      greatTree(t.x, t.z, base);
      const P = t.stand - 1; // the platform's boards
      // The stair: two boards wide, a full turn and a half round the trunk, up to the platform
      const steps = new Map<string, number>();
      for (let u = 1; u <= P - base + 1; u += 0.04) {
        const a = u * 0.42, h = base - 1 + Math.floor(u);
        for (const r of [3.3, 4.3]) { const key = Math.round(t.x + Math.cos(a) * r) + ',' + Math.round(t.z + Math.sin(a) * r); steps.set(key, Math.max(steps.get(key) ?? -1, h)); }
      }
      for (const [key, h] of steps) { const [x, z] = key.split(',').map(Number); if (Math.hypot(x - t.x, z - t.z) < 2.8) continue; O.set(x, h, z, B.Planks); for (let y = h + 1; y < h + 4; y++) O.set(x, y, z, B.Air); }
      // The platform, with a rail round it; a hole left over the stair where it comes up under it
      for (let dz = -11; dz <= 11; dz++) for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx, dz), x = t.x + dx, z = t.z + dz;
        if (d < 2.8 || d > 10.5) continue;
        const st = steps.get(x + ',' + z);
        if (st !== undefined && st < P - 2) continue;
        O.set(x, P, z, (dx + dz) % 3 === 0 ? B.DarkPlanks : B.Planks);
        if (d > 9.6) O.set(x, P + 1, z, B.DarkPlanks);
        for (let y = P + 1 + (d > 9.6 ? 1 : 0); y < P + 5; y++) O.set(x, y, z, B.Air);
      }
      // Two cabins on the platform, either side of the trunk
      for (const sg of [-1, 1]) {
        const x0 = t.x + (sg > 0 ? 4 : -8), z0 = t.z - 2;
        for (let x = x0; x < x0 + 5; x++) for (let z = z0; z < z0 + 4; z++) {
          const edge = x === x0 || x === x0 + 4 || z === z0 || z === z0 + 3;
          const door = z === z0 + 3 && x === x0 + 2;
          for (let y = P + 1; y < P + 4; y++) O.set(x, y, z, edge && !(door && y < P + 3) ? (y === P + 2 && x === x0 + 1 && z === z0 ? B.Window : B.Planks) : B.Air);
        }
        s.props.push({ t: 'roof', x: x0 + 2.5, y: P + 4, z: z0 + 2, len: 5, span: 4, ry: 0, mat: 'thatch' });
        s.props.push({ t: 'glow', x: x0 + 2.5, y: P + 2.5, z: z0 + 4.6, r: 1.6, color: '#ffb040', lit: true });
      }
      s.props.push({ t: 'glow', x: t.x + 0.5, y: P + 3, z: t.z + 7.5, r: 2, color: '#ffb040', lit: true });
    }
    // Branchley's own (data/monuments.ts, town 'branchley'): the long seat by the old road, the marks on
    // the west tree's trunk (inside the tree's own ground), the finding post by the crossing
    for (const m of MONUMENTS) if (m.town === 'branchley' && m.at && m.model !== 'heightmarks') k.claim(cx + m.at[0] - (m.model === 'longseat' ? 5 : 2), cz + m.at[1] - 2, cx + m.at[0] + (m.model === 'longseat' ? 5 : 2), cz + m.at[1] + 2);
    placeMonuments(s, 'branchley', cx, () => base, cz);
    k.houses(cx - 52, cz - 52, cx + 52, cz + 52, { w: [6, 8], d: [6, 8], seed: 977, make: (n, x, z, w, d, door) => house(s, x, z, w, d, n % 4 === 0 ? 2 : 1, base, n % 3 ? 'thatch' : 'red', door, { role: n === 0 ? 'inn' : n % 8 === 0 ? 'shop' : 'home', closed: n % 3 === 1 }) });
    for (let x = cx - 46; x <= cx + 46; x += 15) s.props.push({ t: 'lantern', x: x + 0.5, y: base, z: cz - 2.6, ry: 0 });
    s.props.push({ t: 'sign', x: cx + 4.5, y: base, z: cz + 3.5, ry: 0, text: 'Branchley' });
  }

  /**
   * Cala Roja, on the Bright Coast: a fishing town of white houses running down to a quay. Its boats
   * lie in the basin; nets hang to dry along the quay, and the fish market's stalls stand at its end.
   */
  /**
   * Amberwold Downs (owner 2026-11-13: "a horse racing track ... where you can go watch real horses race in the crowd
   * and bet marks"): a dirt oval round a grass infield, the home straight along the south in front of a covered
   * grandstand of five tiers, the winning post, the bookmaker's stall at the stand's west end, and the stables
   * behind the back straight. The rails, the runners and the crowd are game/Races.ts's.
   */
  function buildDowns(s: Site, base: number) {
    const cx = DOWNS.x, cz = DOWNS.z, A = DOWNS_A, R = DOWNS_R, half = DOWNS_W / 2;
    rect(s, cx - A - R - 12, cz - R - 24, cx + A + R + 12, cz + R + 24);
    // How far a point is from the middle of the track
    const off = (x: number, z: number) => {
      const dx = Math.abs(x + 0.5 - cx);
      return dx <= A ? Math.abs(Math.abs(z + 0.5 - cz) - R) : Math.abs(Math.hypot(dx - A, z + 0.5 - cz) - R);
    };
    for (let x = cx - A - R - 8; x <= cx + A + R + 8; x++) for (let z = cz - R - 8; z <= cz + R + 8; z++) {
      const d = off(x, z);
      if (d <= half) { O.set(x, base - 1, z, B.Path); clearUp(x, z, base, base + 8); }
      else if (d <= half + 1.6) { O.set(x, base - 1, z, B.Grass); clearUp(x, z, base, base + 8); }
    }
    // The apron along the rail in front of the stand, flagged, for those who'd rather stand
    const Z0 = cz + R + Math.ceil(half) + 2, X0 = cx - 22, X1 = cx + 36;
    pave(X0 - 8, Z0, X1 + 2, Z0 + 2, base, 'flag');
    // The grandstand: five tiers stepping up away from the track, a back wall, posts holding the roof
    const T0 = Z0 + 3;
    for (let x = X0; x <= X1; x++) {
      for (let t = 0; t < 5; t++) for (let z = T0 + t * 2; z < T0 + t * 2 + 2; z++) {
        for (let y = base - 1; y < base + t; y++) O.set(x, y, z, y === base + t - 1 ? B.DarkPlanks : B.StoneBrick);
        clearUp(x, z, base + t, base + 9);
      }
      const back = T0 + 10;
      for (let y = base - 1; y < base + 8; y++) O.set(x, y, back, y < base + 1 ? B.StoneBrick : B.Planks);
      if ((x - X0) % 6 === 0) for (let y = base; y < base + 7; y++) O.set(x, y, T0, B.OakLog);
      if ((x - X0) % 8 === 4) O.set(x, base + 4, back, B.Glass);
    }
    // the ends walled to the roof, a stair up each, and the roof itself
    for (const x of [X0 - 1, X1 + 1]) for (let z = T0; z <= T0 + 10; z++) for (let y = base - 1; y < base + 8; y++) O.set(x, y, z, y < base + 1 ? B.StoneBrick : B.Planks);
    for (const x of [X0 - 1, X1 + 1]) for (let y = base; y < base + 3; y++) O.set(x, y, T0 + 1, B.Air);
    s.props.push({ t: 'roof', x: (X0 + X1 + 1) / 2, y: base + 7, z: T0 + 5.5, len: X1 - X0 + 3, span: 12, rise: 2, ry: 0, mat: 'slate' });
    for (let x = X0 + 3; x < X1; x += 12) s.props.push({ t: 'banner', x: x + 0.5, y: base + 6, z: T0 - 0.2, kind: 'aldermere' });
    // The winning post, white with a red disc, on the rail opposite the stand's middle
    const PX = cx - A + DOWNS_POST, PZ = cz + R + Math.ceil(half) + 1;
    for (let y = base; y < base + 4; y++) O.set(PX, y, PZ, B.Whitestone);
    O.set(PX, base + 4, PZ, B.Wool);
    s.props.push({ t: 'sign', x: PX + 0.5, y: base, z: PZ + 1.2, ry: 0, text: 'WINNING POST' });
    // The bookmaker's stall at the stand's west end, his board beside it
    s.props.push({ t: 'stall', x: X0 - 5, y: base, z: Z0 + 1.5, ry: 0, color: '#2a5a3a' });
    s.props.push({ t: 'sign', x: X0 - 8.5, y: base, z: Z0 + 0.6, ry: 0, text: 'THE BOOK\nAmberwold Downs\nBets close at the stalls' });
    // The stables behind the back straight, and the weighing room
    house(s, cx - 24, cz - R - 22, 26, 7, 1, base, 'thatch', 's', { wall: B.Planks, role: 'shop' });
    house(s, cx + 8, cz - R - 21, 9, 6, 1, base, 'slate', 's', { wall: B.StoneBrick, role: 'home' });
    s.props.push({ t: 'lantern', x: cx - 15.5, y: base, z: cz - R - 14, ry: 0 }, { t: 'barrel', x: cx - 26, y: base, z: cz - R - 14 }, { t: 'crate', x: cx - 25, y: base, z: cz - R - 13.5 });
  }

  function buildCala(s: Site, base: number) {
    const T = TOWNS.cala, cx = T.x, cz = T.z, QX = cx + 32;
    rect(s, cx - 48, cz - 48, cx + 70, cz + 48);
    const k = townKit(s, base);
    const sett = (x: number, z: number) => (hash2(x, z, 978) < 0.75 ? B.Whitestone : hash2(x, z, 979) < 0.5 ? B.TerraCream : B.StoneBrick);
    // The quay: a white stone wall down into the basin, the quayside on top
    for (let z = cz - 26; z <= cz + 26; z++) for (let x = QX - 5; x <= QX; x++) { for (let y = SEA - 4; y < base - 1; y++) O.set(x, y, z, B.Whitestone); O.set(x, base - 1, z, x === QX ? B.Whitestone : sett(x, z)); clearUp(x, z, base, base + 8); if (x === QX && z % 6 === 0) O.set(x, base, z, B.Blackstone); }
    k.street(QX - 5, cz - 26, QX - 1, cz + 26, sett);
    for (const z of [cz - 16, cz, cz + 16]) k.street(cx - 34, z - 1, QX - 6, z + 1, sett);
    k.street(cx - 12, cz - 30, cx - 10, cz + 30, sett);
    k.postSpot(T.post[0], T.post[1], B.Whitestone);
    // Cala Roja's own (data/monuments.ts, town 'cala'): the boat tiles at the head of the quay, La Roja up
    // through its paving at the north end, Nuria's racks on it; the tiles' ground kept clear of houses
    for (const m of MONUMENTS) if (m.town === 'cala' && m.at) k.claim(QX + m.at[0] - 2, cz + m.at[1] - 3, QX + m.at[0] + 2, cz + m.at[1] + 3);
    placeMonuments(s, 'cala', QX, () => base, cz);
    k.houses(cx - 40, cz - 40, QX - 7, cz + 40, { w: [6, 8], d: [6, 7], seed: 980, make: (n, x, z, w, d, door) => house(s, x, z, w, d, n % 3 === 0 ? 2 : 1, base, n % 4 === 3 ? 'blue' : 'red', door, { wall: B.Whitestone, front: 'white', role: n === 0 ? 'inn' : n % 7 === 0 ? 'shop' : 'home', closed: n % 3 !== 0, trim: hash2(x, z, 981) < 0.6 ? ['shutters'] : [] }) });
    // Boats in the basin, nets drying on the quay, the fish market at its south end
    for (const [z, ry] of [[cz - 18, 1.2], [cz - 8, 1.7], [cz + 4, 1.4], [cz + 14, 1.9]] as const) s.props.push({ t: 'boat', x: QX + 5.5, y: SEA - 0.4, z: z + 0.5, ry });
    for (let z = cz - 22; z <= cz + 10; z += 8) s.props.push({ t: 'rope', x: QX - 2.5, y: base + 2.2, z: z + 0.5, ry: -Math.PI / 2, len: 5, h: 0, r: 0.5 });
    for (let i = 0; i < 4; i++) s.props.push({ t: 'stall', x: QX - 3, y: base, z: cz + 18 + i * 3 + 0.5, ry: -Math.PI / 2, color: ['#2f4a7a', '#a8382c', '#e8dcc0', '#2f5a3a'][i] });
    for (let z = cz - 24; z <= cz + 24; z += 12) s.props.push({ t: 'lantern', x: QX - 0.5, y: base, z: z + 0.5, ry: -Math.PI / 2 });
    s.props.push({ t: 'sign', x: cx - 13.5, y: base, z: cz + 2.5, ry: Math.PI / 2, text: 'Cala Roja' });
  }

  /**
   * Liftwick, on the Sunder's north rim: the skyfarmers' village. Grey stone under slate, terraced
   * fields along the rim, and the Assembly's lift tower at the edge, from which the bridges go out to
   * the hanging slabs.
   */
  function buildLiftwick(s: Site, base: number) {
    const T = TOWNS.liftwick, cx = T.x, cz = T.z;
    rect(s, cx - 46, cz - 46, cx + 46, cz + 46);
    const k = townKit(s, base);
    const sett = (x: number, z: number) => ((x + z) % 6 === 0 ? B.StoneBrick : hash2(x, z, 982) < 0.15 ? B.MossyCobble : B.Cobble);
    k.street(cx - 40, cz - 2, cx + 40, cz + 2, sett);
    k.street(cx - 2, cz - 34, cx + 2, cz + 30, sett);
    k.postSpot(T.post[0], T.post[1], B.Cobble);
    k.claim(cx - 10, cz + 24, cx + 10, cz + 46); // the lift tower and the rim
    // Liftwick's own (data/monuments.ts, town 'liftwick'): the bound stone on the west road, the
    // Assembly's notice on the lift tower, the Solers' doorstep by the rim
    for (const m of MONUMENTS) if (m.town === 'liftwick' && m.at) k.claim(cx + m.at[0] - 3, cz + m.at[1] - 3, cx + m.at[0] + 3, cz + m.at[1] + 3);
    placeMonuments(s, 'liftwick', cx, () => base, cz);
    k.houses(cx - 40, cz - 40, cx + 40, cz + 22, { w: [6, 8], d: [6, 7], seed: 983, make: (n, x, z, w, d, door) => house(s, x, z, w, d, 1 + (n % 3 === 0 ? 1 : 0), base, 'slate', door, { wall: B.StoneBrick, front: 'quoined', role: n === 0 ? 'inn' : n % 7 === 0 ? 'shop' : 'home', closed: n % 3 === 1 }) });
    // Skyfarm terraces west of the village, along the rim
    for (let i = 0; i < 3; i++) {
      const fx = cx - 44 + i * 13, fz = cz + 18;
      if (!k.isFree(fx, fz, fx + 10, fz + 12)) continue;
      for (let z = fz; z <= fz + 12; z++) for (let x = fx; x <= fx + 10; x++) { const g = heightAt(x, z); if (g !== base) continue; clearUp(x, z, g, g + 4); O.set(x, g - 1, z, (z - fz) % 4 === 0 ? B.Path : B.Farmland); }
    }
    // The Assembly's lift tower at the rim: white, pinned with black at every course
    const LX = cx, LZ = cz + 32, H = 22;
    for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) {
      const edge = Math.abs(dx) === 3 || Math.abs(dz) === 3, X = LX + dx, Z = LZ + dz;
      foundation(X, Z, base, B.Whitestone);
      for (let y = base; y < base + H; y++) {
        const door = dz === -3 && Math.abs(dx) <= 1 && y < base + 3;
        O.set(X, y, Z, edge && !door ? ((y - base) % 6 === 5 || (Math.abs(dx) === 3 && Math.abs(dz) === 3) ? B.Blackstone : B.Whitestone) : B.Air);
      }
    }
    s.props.push({ t: 'cone', x: LX + 0.5, y: base + H + 0.5, z: LZ + 0.5, r: 5, h: 5, mat: 'blue' });
    s.props.push({ t: 'sign', x: cx + 3.5, y: base, z: cz + 3.5, ry: 0, text: 'Liftwick' });
  }

  /**
   * The hanging slabs over the Sunder: ground the white tore loose and lifted. Each is a turfed top on
   * a body of rock that narrows below to a knot of white crystal, glowing, where the lift is. Rope
   * bridges climb from Liftwick's rim from slab to slab; the biggest is a skyfarm, furrows and hives
   * and a hut; a waterfall spills off the fourth into the rift; the last hangs out of reach. Loose
   * stones drift round them.
   */
  function buildSlabs(s: Site) {
    rect(s, MORROW_OX + 1360, 300, MORROW_OX + 1560, 500);
    const slab = (cx: number, cz: number, rx: number, rz: number, top: number, seed: number) => {
      const depth = Math.round(Math.max(rx, rz) * 1.3);
      for (let dz = -rz - 3; dz <= rz + 3; dz++) for (let dx = -rx - 3; dx <= rx + 3; dx++) {
        const e = Math.hypot(dx / rx, dz / rz) + (hash2(cx + dx, cz + dz, seed) - 0.5) * 0.18;
        if (e > 1) continue;
        const x = cx + dx, z = cz + dz;
        const bottom = top - Math.round(depth * Math.pow(1 - e, 0.7)) - Math.round(hash2(x, z, seed + 1) * 2);
        for (let y = bottom; y <= top; y++) {
          const fromTop = top - y, fromBottom = y - bottom;
          O.set(x, y, z, fromTop === 0 ? B.Grass : fromTop < 3 ? B.Dirt : fromBottom < 2 && e < 0.4 ? B.Crystal : fromBottom < 4 && e < 0.55 ? B.Whitestone : hash2(x, y, seed + 2) < 0.15 ? B.Gravel : B.Stone);
        }
        for (let y = top + 1; y < top + 6; y++) O.set(x, y, z, B.Air);
      }
      s.props.push({ t: 'glow', x: cx + 0.5, y: top - depth + 1, z: cz + 0.5, r: 3.2, color: '#9fe8ff', lit: true });
    };
    SLABS.forEach(([x, z, rx, rz, top], i) => slab(x, z, rx, rz, top, 1001 + i * 7));
    // Loose stones drifting round them
    for (let i = 0; i < 14; i++) {
      const x = MORROW_OX + 1380 + Math.floor(hash2(i, 3, 1050) * 170), z = 320 + Math.floor(hash2(i, 4, 1050) * 170), y = 40 + Math.floor(hash2(i, 5, 1050) * 40), r = 1 + Math.floor(hash2(i, 6, 1050) * 2);
      if (SLABS.some(([sx, sz, rx, rz]) => Math.abs(x - sx) < rx + 6 && Math.abs(z - sz) < rz + 6)) continue;
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= 0; dy++) if (Math.hypot(dx, dz, dy * 1.4) <= r + 0.3) O.set(x + dx, y + dy, z + dz, dy === 0 ? B.Grass : dy === -r ? B.Whitestone : B.Stone);
    }
    // Rope bridges: three planks wide, rising a step at a time, a rail and a rope each side
    const bridge = (x0: number, z0: number, y0: number, x1: number, z1: number, y1: number) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)), alongX = Math.abs(x1 - x0) >= Math.abs(z1 - z0);
      for (let i = 0; i <= n; i++) {
        const t = i / n, x = Math.round(x0 + (x1 - x0) * t), z = Math.round(z0 + (z1 - z0) * t), y = Math.round(y0 + (y1 - y0) * t);
        for (const k of [-1, 0, 1]) {
          const bx = alongX ? x : x + k, bz = alongX ? z + k : z;
          O.set(bx, y, bz, (i + k) % 5 === 0 ? B.DarkPlanks : B.Planks);
          for (let yy = y + 1; yy <= y + 4; yy++) O.set(bx, yy, bz, B.Air);
          if (k !== 0) O.set(bx, y + 1, bz, i % 6 === 0 ? B.OakLog : B.Barrier);
        }
      }
      const ry = Math.atan2(-(z1 - z0), x1 - x0), len = Math.hypot(x1 - x0, z1 - z0);
      for (const k of [-1, 1]) {
        const ox = alongX ? 0 : k, oz = alongX ? k : 0;
        s.props.push({ t: 'rope', x: x0 + ox + 0.5, y: y0 + 1.9, z: z0 + oz + 0.5, ry, len, h: y0 - y1, r: Math.min(1, len / 40) });
      }
    };
    const [a, b, c, d] = SLABS;
    const rimZ = 290, rimY = heightAt(MORROW_OX + 1470, rimZ) - 1;
    bridge(MORROW_OX + 1470, rimZ, rimY, MORROW_OX + 1470, a[1] - a[3] + 1, a[4]);
    bridge(a[0] + a[2] - 2, a[1] + 2, a[4], b[0] - b[2] + 1, b[1] - 2, b[4]);
    bridge(b[0] - 2, b[1] + b[3] - 1, b[4], c[0] + 6, c[1] - c[3] + 1, c[4]);
    bridge(c[0] + c[2] - 1, c[1] + 6, c[4], d[0] - d[2] + 1, d[1] - 1, d[4]);
    // The skyfarm on the big slab: furrows, a hut, hives; fences round the drop
    const [fx, fz, frx, frz, ft] = c;
    for (let z = fz - frz + 4; z <= fz + 1; z++) for (let x = fx - frx + 5; x <= fx + 2; x++) if (Math.hypot((x - fx) / frx, (z - fz) / frz) < 0.8) O.set(x, ft, z, (z - fz) % 4 === 0 ? B.Path : B.Farmland);
    for (let x = fx + 5; x <= fx + 10; x++) for (let z = fz + 3; z <= fz + 7; z++) {
      const edge = x === fx + 5 || x === fx + 10 || z === fz + 3 || z === fz + 7, door = z === fz + 3 && x === fx + 7;
      for (let y = ft + 1; y < ft + 4; y++) O.set(x, y, z, edge && !(door && y < ft + 3) ? B.Planks : B.Air);
    }
    s.props.push({ t: 'roof', x: fx + 8, y: ft + 4, z: fz + 5.5, len: 6, span: 5, ry: 0, mat: 'thatch' });
    for (let i = 0; i < 4; i++) s.props.push({ t: 'barrel', x: fx - 8.5 + i * 2, y: ft + 1, z: fz + 7.5, ry: i });
    s.props.push({ t: 'lantern', x: fx + 4.5, y: ft + 1, z: fz + 2.5, ry: 0 });
    // The waterfall off the fourth slab, all the way down into the rift
    const [wx, wz, wrx, , wt] = d;
    const lip = wx + wrx - 1;
    for (let x = wx + 2; x <= lip; x++) O.set(x, wt, wz, B.Water);
    for (let y = heightAt(lip + 1, wz); y <= wt; y++) for (const dz of [0, 1]) O.set(lip + 1, y, wz + dz, B.Water);
    s.props.push({ t: 'smoke', x: lip + 1.5, y: heightAt(lip + 1, wz) + 0.5, z: wz + 1 });
    // The plumb marks Pol Vidal reads: a post with a line and a bob, a scale scratched on a slate
    for (const m of SLAB_MARKS) {
      for (let y = m.y; y < m.y + 3; y++) O.set(Math.floor(m.x) + 1, y, Math.floor(m.z), B.OakLog);
      s.props.push({ t: 'rope', x: Math.floor(m.x) + 1.5, y: m.y + 2.6, z: Math.floor(m.z) + 0.5, ry: 0, len: 0.2, h: 1.8, r: 0.02 });
    }
  }

  /**
   * Tenwells, on the Glass Flats: the caravan fort. A square of salt-white walls round a yard of
   * wells, the caravans' tents and carts, a few stone houses, and the storm-hunters' tower at the
   * north-east corner with its copper rod.
   */
  function buildTenwells(s: Site, base: number) {
    const T = TOWNS.tenwells, cx = T.x, cz = T.z, R = 30;
    rect(s, cx - 40, cz - 40, cx + 40, cz + 40);
    const k = townKit(s, base);
    for (let z = cz - R + 2; z <= cz + R - 2; z++) for (let x = cx - R + 2; x <= cx + R - 2; x++) O.set(x, base - 1, z, hash2(x, z, 984) < 0.7 ? B.Sand : B.TerraCream);
    wallLine(s, cx - R, cz - R, cx + R, cz - R, base, 6, B.TerraCream, [[cx - 3, cx + 3]]);
    wallLine(s, cx - R, cz + R, cx + R, cz + R, base, 6, B.TerraCream, [[cx - 3, cx + 3]]);
    wallLine(s, cx - R, cz - R, cx - R, cz + R, base, 6, B.TerraCream);
    wallLine(s, cx + R, cz - R, cx + R, cz + R, base, 6, B.TerraCream);
    for (const [tx, tz] of [[cx - R, cz - R], [cx - R, cz + R], [cx + R, cz + R]] as const) tower(s, tx, tz, 5, 9, base, B.TerraCream, { crenel: true, trim: B.TerraBrown });
    tower(s, cx + R, cz - R, 7, 18, base, B.TerraCream, { crenel: true, trim: B.TerraBrown });
    for (let y = base + 18; y < base + 23; y++) O.set(cx + R, y, cz - R, B.Copper);
    const yard = (x: number, z: number) => (hash2(x, z, 985) < 0.6 ? B.Path : B.Gravel);
    k.street(cx - 3, cz - R - 6, cx + 3, cz + R + 6, yard);
    k.street(cx - R + 3, cz - 2, cx + R - 3, cz + 2, yard);
    k.postSpot(T.post[0], T.post[1], B.Path);
    // The wells round the yard
    // (ten of them, round the coaching yard and the crossing; the fourth is the one in the yard's north-east
    // corner, the one that goes salt in The Fourth Well)
    for (const [wx, wz] of [[-12, -12], [-12, 12], [12, 12], [12, -12], [-6, 6], [6, 6], [-20, -6], [20, 6], [-20, -14], [20, -14]] as const) { k.claim(cx + wx - 2, cz + wz - 2, cx + wx + 2, cz + wz + 2); s.props.push({ t: 'well', x: cx + wx + 0.5, y: base, z: cz + wz + 0.5 }); }
    // Caravans: tents in the colours of their houses, carts, crates
    const TENT = ['#a8382c', '#c8a050', '#2f4a7a', '#7a3a6a', '#e8dcc0', '#2f5a3a'];
    for (let i = 0; i < 6; i++) { const tx = cx - 22 + (i % 3) * 8, tz = cz + (i < 3 ? -22 : 20); k.claim(tx - 3, tz - 3, tx + 3, tz + 3); s.props.push({ t: 'tent', x: tx, y: base, z: tz, ry: i * 0.9, color: TENT[i] }); }
    for (const [x, z, ry] of [[cx + 18, cz - 20, 0.4], [cx + 22, cz + 18, 1.2], [cx - 6, cz + 24, 0.1]] as const) s.props.push({ t: 'cart', x: x + 0.5, y: base, z: z + 0.5, ry });
    // Tenwells' own (data/monuments.ts, town 'tenwells'): the black glass, the water law by the fourth
    // well, Cass Moran's road board inside the south gate
    for (const m of MONUMENTS) if (m.town === 'tenwells' && m.at) k.claim(cx + m.at[0] - 2, cz + m.at[1] - 2, cx + m.at[0] + 2, cz + m.at[1] + 2);
    placeMonuments(s, 'tenwells', cx, () => base, cz);
    k.houses(cx - R + 3, cz - R + 3, cx + R - 3, cz + R - 3, { w: [6, 7], d: [6, 7], seed: 986, make: (n, x, z, w, d, door) => house(s, x, z, w, d, 1, base, n % 2 ? 'red' : 'slate', door, { wall: B.TerraCream, front: 'quoined', role: n === 0 ? 'inn' : n === 1 ? 'shop' : 'home', closed: n > 1 && n % 2 === 0 }) });
    s.props.push({ t: 'sign', x: cx + 4.5, y: base, z: cz + R + 3.5, ry: 0, text: 'Tenwells' });
  }

  /**
   * Fellside, in the Greywaste: one of the villages that emptied one by one. Every door shut, the
   * chapel tower half down, carts left in the lane, and a letter nailed to the last door.
   */
  function buildFellside(s: Site, base: number) {
    const T = TOWNS.fellside, cx = T.x, cz = T.z;
    rect(s, cx - 36, cz - 36, cx + 36, cz + 36);
    const k = townKit(s, base);
    const lane = (x: number, z: number) => (hash2(x, z, 987) < 0.4 ? B.Gravel : hash2(x, z, 988) < 0.5 ? B.MossyCobble : B.Dirt);
    k.street(cx - 30, cz - 2, cx + 30, cz + 1, lane);
    k.street(cx - 1, cz - 26, cx + 1, cz + 26, lane);
    k.houses(cx - 30, cz - 30, cx + 30, cz + 30, { w: [6, 7], d: [6, 7], seed: 989, make: (n, x, z, w, d, door) => house(s, x, z, w, d, 1, base, 'slate', door, { wall: n % 3 ? B.StoneBrick : B.Cobble, front: 'quoined', role: 'home', closed: true, chimney: n % 2 === 0 }) });
    k.claim(cx + 14, cz + 10, cx + 24, cz + 20);
    tower(s, cx + 19, cz + 15, 7, 14, base, B.MossyStone, { broken: true, hollow: true, door: 'w' });
    for (const [x, z, ry] of [[cx - 14, cz + 0, 1.5], [cx + 8, cz - 1, 0.2]] as const) s.props.push({ t: 'cart', x: x + 0.5, y: base, z: z + 0.5, ry });
    s.props.push({ t: 'notice', x: cx - 4.5, y: base, z: cz + 2.6, ry: 0 }, { t: 'sign', x: cx + 31.5, y: base, z: cz + 2.5, ry: Math.PI / 2, text: 'Fellside' });
  }

  /**
   * Conch Key: a hamlet on one of the Keys along the causeway. Beach huts of salvaged boards and
   * thatch, racks of fish drying, boats drawn up, and the turtle beach below it the turtle-watchers mind.
   */
  // ================================================================ Viking City (docs/VIKING_CITY.md)
  // The old town on Harbour Isle, the Strand across the bay, the bridges between them, and Sund's Holm. Built by
  // northmen three hundred years ago and painted for the visitors since: longhalls with dragons on the gables in
  // mint, lilac, peach and flamingo, and after dark the Strand burns pink and blue.

  /** The washes, in the order the streets take them (a street isn't one colour over and over). */

  /**
   * A longhall: a house, with the north's carved dragons on both gable ends and (neon) a tube along the top of each
   * storey on its front. Returns the house's top (its eaves).
   */
  function vikingHall(s: Site, x0: number, z0: number, w: number, d: number, floors: number, base: number, roof: PropDesc['mat'], door: 'n' | 's' | 'e' | 'w', o: HouseOpts & { dragons?: boolean; neon?: number; wash?: number } = {}) {
    x0 = Math.floor(x0); z0 = Math.floor(z0);
    const wall = o.wash ?? VK_WASH[Math.floor(hash2(x0, z0, 1201) * VK_WASH.length)];
    // (half the old town weatherboarded in its wash, half framed in pale timber: a dark frame hides the colour)
    const front = hash2(x0, z0, 1203) < 0.5 ? 'boarded' as const : 'framed' as const;
    houseInto(O, s, x0, z0, w, d, floors, base, roof, door, { front, frame: B.Timber, ...o, wall });
    const top = base + floors * 4, alongX = w >= d, span = alongX ? d : w, apex = top + roofRise(span);
    if (o.dragons !== false) {
      const paint = VK_DRAGON[Math.floor(hash2(x0, z0, 1202) * VK_DRAGON.length)];
      if (alongX) for (const [x, ry] of [[x0 - 0.35, -Math.PI / 2], [x0 + w + 0.35, Math.PI / 2]] as const) s.props.push({ t: 'dragonHead', x, y: apex - 0.7, z: z0 + d / 2, ry, color: paint });
      else for (const [z, ry] of [[z0 - 0.35, Math.PI], [z0 + d + 0.35, 0]] as const) s.props.push({ t: 'dragonHead', x: x0 + w / 2, y: apex - 0.7, z, ry, color: paint });
    }
    if (o.neon) {
      // a tube along the top course of every storey on the front, clear of the door's head
      for (let f = 0; f < floors; f++) {
        const y = base + f * 4 + 3;
        if (door === 'e' || door === 'w') { const x = door === 'e' ? x0 + w - 1 : x0; for (let z = z0; z < z0 + d; z++) O.set(x, y, z, o.neon); }
        else { const z = door === 's' ? z0 + d - 1 : z0; for (let x = x0; x < x0 + w; x++) O.set(x, y, z, o.neon); }
      }
    }
    return top;
  }

  /** Lay a run of paving, the ground made up under it first. */
  function vkPave(x0: number, z0: number, x1: number, z1: number, base: number, id: (x: number, z: number) => number) {
    for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
      foundation(x, z, base); O.set(x, base - 1, z, id(x, z)); clearUp(x, z, base, base + 7);
    }
  }

  /** A swimming bath: blue tile under two blocks of water, a terrazzo rim, set into the ground at base. */
  function vkPool(x0: number, z0: number, x1: number, z1: number, base: number) {
    for (let z = z0 - 1; z <= z1 + 1; z++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const rim = x < x0 || x > x1 || z < z0 || z > z1;
      foundation(x, z, base - 2);
      if (rim) { O.set(x, base - 1, z, B.Terrazzo); clearUp(x, z, base, base + 4); continue; }
      O.set(x, base - 3, z, B.Prismarine); O.set(x, base - 2, z, B.Water); O.set(x, base - 1, z, B.Water); clearUp(x, z, base, base + 4);
    }
  }

  /** Harbour Isle: the old town, the quay, the counting-house on the Thing-stead, Gudrun Vass's yard. */
  function buildVikingCity(s: Site, base: number) {
    const H = VIKING.harbour, cx = H.x, cz = H.z;
    rect(s, cx - 175, cz - 250, cx + 175, cz + 250);
    const k = townKit(s, base);
    const sett = (x: number, z: number) => (hash2(x, z, 1211) < 0.7 ? B.Cobble : hash2(x, z, 1212) < 0.5 ? B.StoneBrick : B.Gravel);
    const deco = (x: number, z: number) => ((x + z) % 6 === 0 ? B.FlamingoPlaster : hash2(x, z, 1213) < 0.12 ? B.Flagstone : B.Terrazzo);
    // Oar Street, from the quay east to the north bridge; Rune Street, north to south through the Thing-stead
    k.street(cx - 160, VK_SPOTS.oar - 2, cx + 160, VK_SPOTS.oar + 2, sett);
    k.street(cx - 2, cz - 140, cx + 2, cz + 140, sett);
    // Longhall Lane and Shield Row east to west, the south bridge at the end of Shield Row; two lanes north to south
    k.street(cx - 110, cz - 2, cx + 140, cz, sett);
    k.street(cx - 120, VK_SPOTS.shield - 2, cx + 162, VK_SPOTS.shield + 2, sett);
    k.street(cx - 90, cz - 120, cx - 88, cz + 130, sett);
    k.street(cx + 90, cz - 120, cx + 92, cz + 130, sett);
    // The Thing-stead: where the town met, and meets; terrazzo laid in the old flags' pattern, the Jarl's Stone in the middle
    const T0x = cx - 18, T0z = VK_SPOTS.oar + 3, T1x = cx + 18, T1z = VK_SPOTS.oar + 39;
    k.claim(T0x, T0z, T1x, T1z);
    vkPave(T0x, T0z, T1x, T1z, base, deco);
    {
      const sx = cx, sz = (T0z + T1z) >> 1;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) O.set(sx + dx, base, sz + dz, B.StoneBrick);
      for (let y = base + 1; y < base + 6; y++) for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) O.set(sx + dx - (y > base + 4 ? 0 : 0), y, sz + dz, y === base + 3 ? B.CarvedStone : B.Granite);
      s.props.push({ t: 'neon', x: sx + 1, y: base + 4, z: sz + 2.05, ry: 0, text: 'THE JARL\'S STONE', color: '#3ae0ff', len: 3, h: 0.7 });
      s.props.push({ t: 'sign', x: sx + 3.5, y: base, z: sz - 2.5, ry: 0, text: 'The Thing-stead' });
      for (const [px, pz] of [[T0x + 2, T0z + 2], [T1x - 2, T0z + 2], [T0x + 2, T1z - 2], [T1x - 2, T1z - 2]]) s.props.push({ t: 'palm', x: px + 0.5, y: base, z: pz + 0.5, h: 7 + hash2(px, pz, 1214) * 3 });
      for (let i = 0; i < 4; i++) s.props.push({ t: 'bench', x: T0x + 8 + i * 7, y: base, z: T1z - 1.2, ry: Math.PI });
      // the market's stalls along the stead's south side
      for (let i = 0; i < 5; i++) s.props.push({ t: 'stall', x: T0x + 6 + i * 6.5, y: base, z: T1z - 6, ry: Math.PI, color: ['#e47aa0', '#3ab0c8', '#8ed0b4', '#f2c0a0', '#b4a0d0'][i] });
    }
    // The counting-house on the stead's north side, across Oar Street: white stone, two floors, a cyan tube round it
    k.claim(cx - 15, VK_SPOTS.oar - 20, cx + 15, VK_SPOTS.oar - 4);
    vikingHall(s, cx - 14, VK_SPOTS.oar - 19, 28, 13, 2, base, 'slate', 's', { role: 'bank', front: 'white', wash: B.Whitestone, neon: B.NeonCyan, dragons: true });
    s.props.push({ t: 'neon', x: cx, y: base + 5.5, z: VK_SPOTS.oar - 5.85, ry: 0, text: 'COUNTING-HOUSE', color: '#3ae0ff', len: 6, h: 1 });
    k.postSpot(VK_SPOTS.post.x, VK_SPOTS.post.z, B.Cobble);
    // The quay along the west shore: a stone wall down into the water, the longships alongside
    const QX = VK_SPOTS.quay;
    for (let z = VK_SPOTS.oar - 70; z <= VK_SPOTS.oar + 90; z++) for (let x = QX; x <= QX + 6; x++) {
      for (let y = SEA - 5; y < base - 1; y++) O.set(x, y, z, B.StoneBrick);
      O.set(x, base - 1, z, x === QX ? B.Granite : sett(x, z)); clearUp(x, z, base, base + 8);
      if (x === QX && z % 7 === 0) s.props.push({ t: 'bollard', x: x + 0.5, y: base, z: z + 0.5 });
    }
    k.claim(QX, VK_SPOTS.oar - 70, QX + 6, VK_SPOTS.oar + 90);
    const SHIPS = [['#e47aa0', '#f8f4ee'], ['#3ab0c8', '#f8f4ee'], ['#f2c0a0', '#2a3a6a'], ['#8ed0b4', '#7a2a3a']];
    SHIPS.forEach(([hull, stripe], i) => s.props.push({ t: 'ship', ship: 'longship', x: QX - 5, y: SEA - 0.14, z: VK_SPOTS.oar - 50 + i * 34, ry: 0, sails: i % 2 ? 'furled' : 'set', hull, color: stripe, sail: i % 2 ? '#f4e8d8' : stripe }));
    for (let z = VK_SPOTS.oar - 60; z <= VK_SPOTS.oar + 80; z += 16) s.props.push({ t: 'lantern', x: QX + 5.5, y: base, z: z + 0.5, ry: Math.PI });
    for (let z = VK_SPOTS.oar - 66; z <= VK_SPOTS.oar + 86; z += 23) s.props.push({ t: 'palm', x: QX + 4.5, y: base, z: z + 3.5, h: 8 });
    // Gudrun Vass's yard to the south-west: a slip with a hull on it, the sheds, her office
    {
      const gx = VK_SPOTS.yard.x, gz = VK_SPOTS.yard.z;
      k.claim(gx - 4, gz - 16, gx + 50, gz + 16);
      vkPave(gx - 4, gz - 16, gx + 50, gz + 16, base, (x, z) => (hash2(x, z, 1215) < 0.6 ? B.Path : B.Gravel));
      s.props.push({ t: 'ship', ship: 'longship', x: gx + 14, y: base + 0.6, z: gz + 0.5, ry: Math.PI / 2, sails: 'bare', hull: '#3a2a1e' });
      vikingHall(s, gx + 30, gz - 15, 18, 9, 1, base, 'thatch', 's', { role: 'workshop', wash: B.Planks, front: 'boarded' });
      vikingHall(s, gx + 34, gz + 6, 12, 8, 2, base, 'blue', 'n', { role: 'office', wash: B.BluePlaster });
      s.props.push({ t: 'sign', x: gx + 28.5, y: base, z: gz + 3.5, ry: 0, text: 'VASS & DAUGHTERS\nBoats built and mended' });
      for (let i = 0; i < 4; i++) s.props.push({ t: i % 2 ? 'barrel' : 'crate', x: gx + 2 + i * 1.3, y: base, z: gz - 12.5, ry: i });
      s.props.push({ t: 'crane', x: gx + 2.5, y: base, z: gz + 10.5, ry: Math.PI });
    }
    // The town: longhalls along every street, a door on each
    k.houses(cx - 150, cz - 135, cx + 150, cz + 140, { w: [8, 12], d: [6, 9], seed: 1216, ok: (x, z, w, d) => [[x, z], [x + w, z], [x, z + d], [x + w, z + d]].every(([a, b]) => Math.abs(heightAt(a, b) - base) <= 1 && vkOnIsle(a, b, 6)), make: (n, x, z, w, d, door) => {
      vikingHall(s, x, z, w, d, n % 4 === 0 ? 2 : 1, base, (['thatch', 'red', 'blue', 'thatch', 'slate'] as const)[n % 5], door, {
        role: n === 0 ? 'inn' : n % 9 === 0 ? 'shop' : n % 13 === 0 ? 'workshop' : 'home', closed: n % 3 !== 0, dragons: n % 3 !== 1,
        trim: hash2(x, z, 1217) < 0.5 ? ['shutters', 'boxes'] : ['boxes'],
      });
    } });
    // Lamps down Oar Street and Rune Street, and a palm at every other
    for (let x = cx - 150; x <= cx + 150; x += 14) { s.props.push({ t: 'lantern', x: x + 0.5, y: base, z: VK_SPOTS.oar - 1.5, ry: 0 }); if ((x / 14) % 2 === 0) s.props.push({ t: 'palm', x: x + 7.5, y: base, z: VK_SPOTS.oar + 1.5, h: 7 }); }
    for (let z = cz - 130; z <= cz + 130; z += 15) if (z < VK_SPOTS.oar - 22 || z > VK_SPOTS.oar + 42) s.props.push({ t: 'lantern', x: cx - 1.5, y: base, z: z + 0.5, ry: Math.PI / 2 });
    s.props.push({ t: 'sign', x: VK_SPOTS.post.x + 4.5, y: base, z: VK_SPOTS.post.z - 3.5, ry: 0, text: 'VIKING CITY\nHarbour Isle' });
    s.props.push({ t: 'neon', x: QX + 6.2, y: base + 5, z: VK_SPOTS.oar + 0.5, ry: -Math.PI / 2, text: 'Welcome to\nViking City', color: '#ff4fb0', len: 4, h: 1.6, tint: 1 });
    // Rune Street on south out of the town to the coast road, which runs along the south shore (the pay cart's road:
    // data/content/outlawFortnight.ts), and the old boardwalk out from it over the water to the Mangroves
    vkPave(cx - 2, cz + 141, cx + 2, 1453, base, sett);
    vkPave(cx - 70, 1453, cx + 70, 1457, base, (x, z) => (hash2(x, z, 1218) < 0.75 ? B.Path : B.Gravel));
    for (let x = cx - 66; x <= cx + 66; x += 22) s.props.push({ t: 'lantern', x: x + 0.5, y: base, z: 1452.4, ry: 0 });
    s.props.push({ t: 'sign', x: cx - 52.5, y: base, z: 1458.5, ry: Math.PI, text: 'THE MANGROVES\nBy the old boardwalk. At your own risk' });
  }

  /**
   * The Mangroves, south-west over the water from Harbour Isle: the old boardwalk out on posts, and at the end of it a
   * stilt house on a deck among the roots, where Garret and Calloway hole up in the Outlaw Fortnight.
   */
  function buildMangroves(s: Site, base: number) {
    const D = base - 1;
    const plank = (x: number, z: number) => { O.set(x, D, z, B.Planks); clearUp(x, z, base, base + 4); };
    const post = (x: number, z: number) => { for (let y = SEA - 4; y < D; y++) O.set(x, y, z, B.OakLog); };
    // the boardwalk: south from the coast road, west along the mangroves' edge, south again to the deck
    const x0 = 9798;
    rect(s, x0 - 4, 1456, x0 + 4, 1616); rect(s, 9696, 1606, x0 + 4, 1616); rect(s, 9694, 1606, 9702, 1682);
    for (let z = 1458; z <= 1612; z++) for (let x = x0 - 1; x <= x0 + 1; x++) { if (heightAt(x, z) < base) plank(x, z); if (z % 6 === 0 && x !== x0) post(x, z); }
    for (let x = 9698; x <= x0 + 1; x++) for (let z = 1610; z <= 1612; z++) { plank(x, z); if (x % 6 === 0 && z !== 1611) post(x, z); }
    for (let z = 1610; z <= 1680; z++) for (let x = 9697; x <= 9699; x++) { plank(x, z); if (z % 6 === 0 && x !== 9698) post(x, z); }
    for (let z = 1458; z <= 1612; z += 12) s.props.push({ t: 'lantern', x: x0 + 1.6, y: base, z: z + 0.5, ry: -Math.PI / 2 });
    // the deck among the roots, and the house on it, boarded and weathered
    const X0 = 9666, Z0 = 1680, X1 = 9700, Z1 = 1702;
    rect(s, X0 - 2, Z0 - 2, X1 + 2, Z1 + 2);
    for (let z = Z0; z <= Z1; z++) for (let x = X0; x <= X1; x++) { plank(x, z); if ((x - X0) % 5 === 0 && (z - Z0) % 5 === 0) post(x, z); }
    houseInto(O, s, 9680, 1682, 9, 6, 1, base, 'thatch', 's', { front: 'boarded', wall: B.Planks, role: 'home', closed: true, trim: [] });
    s.props.push({ t: 'firepit', x: 9672.5, y: base, z: 1693.5 });
    for (let i = 0; i < 3; i++) s.props.push({ t: i === 1 ? 'crate' : 'barrel', x: 9692.5 + i * 1.2, y: base, z: 1700.5, ry: i });
    s.props.push({ t: 'boat', x: 9662.5, y: SEA - 0.2, z: 1694.5, ry: Math.PI / 2 });
    s.props.push({ t: 'stringLights', x: 9676.5, y: base + 2.4, z: 1698.5, ry: 0, len: 14, h: 0.5 });
  }

  /** Is this point on one of the isles with room to spare (d blocks in from the shore)? */
  function vkOnIsle(x: number, z: number, d: number) { return morrowLandDist(x, z) > d; }

  /**
   * The Strand: the promenade down the barrier island's sea side, the beach below it, the hall-hotels along it with
   * their baths behind, Bay Street on the bay side, the Golden Prow in the middle and the Watch's house south of it.
   */
  function buildStrand(s: Site, base: number) {
    const S = VIKING.strand, X = S.x;
    rect(s, X - S.w, S.z0 - S.w, X + S.w, S.z1 + S.w);
    const k = townKit(s, base);
    const prom = (x: number, z: number) => (x === VK_SPOTS.prom || x === VK_SPOTS.prom + 5 ? B.FlamingoPlaster : (x + z * 3) % 11 === 0 ? B.PeachPlaster : B.Terrazzo);
    const bay = (x: number, z: number) => (hash2(x, z, 1221) < 0.8 ? B.BrickPave : B.Terrazzo);
    k.street(VK_SPOTS.prom, S.z0 + 20, VK_SPOTS.prom + 5, S.z1 - 20, prom);
    k.street(VK_SPOTS.bay, S.z0 + 20, VK_SPOTS.bay + 4, S.z1 - 20, bay);
    for (const z of [S.z0 + 80, S.z0 + 170, VK_SPOTS.oar, VK_SPOTS.shield, S.z0 + 530, S.z0 + 620, S.z1 - 60]) k.street(VK_SPOTS.bay, z - 1, VK_SPOTS.prom, z + 1, bay);
    // The Golden Prow: Ketil Sund's hall, the biggest on the Strand, gold and pink, a dragon over the door
    {
      const x0 = VK_SPOTS.prow.x - 15, z0 = VK_SPOTS.prow.z - 13;
      k.claim(x0 - 2, z0 - 2, x0 + 32, z0 + 28);
      vikingHall(s, x0, z0, 30, 26, 2, base, 'red', 'e', { front: 'white', role: 'inn', wash: B.OchrePlaster, neon: B.NeonPink, closed: false });
      s.props.push({ t: 'neon', x: x0 + 30.15, y: base + 10, z: z0 + 13, ry: Math.PI / 2, text: 'The Golden Prow', color: '#ffc040', len: 12, h: 2.6, tint: 1 });
      s.props.push({ t: 'neon', x: x0 + 30.15, y: base + 5.2, z: z0 + 13, ry: Math.PI / 2, text: 'MEAD  *  MUSIC  *  TILL DAWN', color: '#ff4fb0', len: 9, h: 0.8 });
      s.props.push({ t: 'dragonHead', x: x0 + 30.4, y: base + 3.2, z: z0 + 13, ry: Math.PI / 2, color: '#d8a040' });
      vkPool(x0 - 14, z0 + 4, x0 - 4, z0 + 20, base);
    }
    // The Strand Watch's house, white with a blue tube, south of the Prow
    {
      const x0 = VK_SPOTS.watch.x - 8, z0 = VK_SPOTS.watch.z - 7;
      k.claim(x0 - 2, z0 - 2, x0 + 18, z0 + 16);
      vikingHall(s, x0, z0, 16, 14, 2, base, 'slate', 'e', { role: 'office', front: 'white', wash: B.Whitestone, neon: B.NeonCyan, closed: false });
      s.props.push({ t: 'neon', x: x0 + 16.15, y: base + 9.4, z: z0 + 7, ry: Math.PI / 2, text: 'STRAND WATCH', color: '#3ae0ff', len: 6, h: 1 });
    }
    // The boathouse at the north end, where the Prow's racing boat lies
    k.claim(VK_SPOTS.prom - 26, S.z0 + 24, VK_SPOTS.prom - 1, S.z0 + 39);
    vikingHall(s, VK_SPOTS.prom - 24, S.z0 + 26, 20, 12, 1, base, 'thatch', 'e', { role: 'store', wash: B.Planks, front: 'boarded', closed: false });
    // The hall-hotels down the promenade, each with its name in neon and a bath behind it
    const NAMES = ['VALHALLA', 'The Seventh Wave', 'PINK GULL', 'Mead & Moonlight', 'THE LONG OAR', 'Freya\'s', 'KRAKEN CLUB', 'The Sundown', 'SALTY SHIELD', 'Odin\'s Rest', 'DRIFTWOOD', 'Ragnarok Lounge', 'THE CORAL HALL', 'Skald\'s Rest'];
    const TUBES = ['#ff4fb0', '#3ae0ff', '#ffc040', '#b070ff', '#4fffa0'];
    let n = 0;
    for (let z = S.z0 + 30; z < S.z1 - 40; z += 4) {
      const w = 14 + Math.floor(hash2(z, 1, 1222) * 5), d = 14 + Math.floor(hash2(z, 2, 1222) * 8);
      const x0 = VK_SPOTS.prom - 2 - w;
      if (!k.isFree(x0 - 14, z - 1, VK_SPOTS.prom - 1, z + d)) continue;
      k.claim(x0 - 14, z - 1, VK_SPOTS.prom - 1, z + d);
      const i = n++;
      vikingHall(s, x0, z, w, d, 3 + (i % 3 === 0 ? 1 : 0), base, (['red', 'blue', 'slate'] as const)[i % 3], 'e', { front: 'white', role: i % 4 === 0 ? 'inn' : i % 4 === 2 ? 'shop' : 'home', closed: i % 2 === 1, neon: i % 2 ? B.NeonCyan : B.NeonPink, dragons: i % 2 === 0, trim: ['shutters'] });
      const floors = 3 + (i % 3 === 0 ? 1 : 0), script = !/^[A-Z ]+$/.test(NAMES[i % NAMES.length]);
      s.props.push({ t: 'neon', x: VK_SPOTS.prom - 1.85, y: base + floors * 4 - 1.5, z: z + d / 2, ry: Math.PI / 2, text: NAMES[i % NAMES.length], color: TUBES[i % TUBES.length], len: Math.min(w, 9), h: script ? 2 : 1.4, tint: script ? 1 : 0 });
      if (i % 2 === 0) vkPool(x0 - 11, z + 2, x0 - 3, z + d - 3, base);
      else for (let j = 0; j < 3; j++) s.props.push({ t: 'palm', x: x0 - 6.5 - (j % 2) * 3, y: base, z: z + 3.5 + j * 5, h: 6 + j });
      z += d + 3;
    }
    // Bay Street's side: smaller halls, their doors to the bay
    k.houses(VK_SPOTS.bay + 6, S.z0 + 20, VK_SPOTS.bay + 24, S.z1 - 20, { w: [8, 10], d: [7, 9], seed: 1223, make: (m, x, z, w, d, door) => {
      vikingHall(s, x, z, w, d, 1 + (m % 3 === 0 ? 1 : 0), base, (['thatch', 'red', 'blue'] as const)[m % 3], door, { front: 'white', role: m % 7 === 0 ? 'shop' : 'home', closed: m % 2 === 0, dragons: m % 2 === 1 });
    } });
    // The beach: palms along the promenade's sea edge, loungers under sunshades, the wave-wardens' towers
    for (let z = S.z0 + 26; z < S.z1 - 24; z += 9) s.props.push({ t: 'palm', x: VK_SPOTS.prom + 7.5, y: base, z: z + 0.5, h: 7 + hash2(z, 3, 1224) * 4 });
    for (let z = S.z0 + 30; z < S.z1 - 30; z += 22) {
      const bx = VK_SPOTS.prom + 14 + Math.floor(hash2(z, 4, 1225) * 6), gy = heightAt(bx, z);
      const c = TUBES[Math.floor(hash2(z, 5, 1225) * TUBES.length)];
      s.props.push({ t: 'parasol', x: bx + 0.5, y: gy, z: z + 0.5, color: c });
      s.props.push({ t: 'sunLounger', x: bx - 0.8, y: gy, z: z + 0.5, ry: Math.PI / 2, color: c }, { t: 'sunLounger', x: bx + 1.8, y: gy, z: z + 0.5, ry: Math.PI / 2, color: c });
    }
    for (const z of [S.z0 + 120, S.z0 + 380, S.z0 + 640]) {
      // a wave-warden's tower: four posts, a deck, a flamingo roof, the ladder up the back
      const tx = VK_SPOTS.prom + 20, gy = heightAt(tx, z);
      for (const [dx, dz] of [[0, 0], [2, 0], [0, 2], [2, 2]]) for (let y = gy; y < gy + 4; y++) O.set(tx + dx, y, z + dz, B.Planks);
      for (let dz = 0; dz <= 2; dz++) for (let dx = 0; dx <= 2; dx++) O.set(tx + dx, gy + 4, z + dz, B.Planks);
      for (let y = gy + 5; y < gy + 7; y++) for (const [dx, dz] of [[0, 0], [2, 0], [0, 2], [2, 2]]) O.set(tx + dx, y, z + dz, B.Planks);
      for (let dz = -1; dz <= 3; dz++) for (let dx = -1; dx <= 3; dx++) O.set(tx + dx, gy + 7, z + dz, B.FlamingoPlaster);
      s.props.push({ t: 'banner', x: tx + 1.5, y: gy + 8, z: z + 1.5, kind: 'hollin' });
    }
    // Lamps and benches on the promenade, string lights between the lamps on the sea side
    for (let z = S.z0 + 24; z < S.z1 - 24; z += 18) {
      s.props.push({ t: 'lantern', x: VK_SPOTS.prom + 6.4, y: base, z: z + 4.5, ry: Math.PI });
      s.props.push({ t: 'bench', x: VK_SPOTS.prom + 6.2, y: base, z: z + 12.5, ry: -Math.PI / 2 });
      s.props.push({ t: 'stringLights', x: VK_SPOTS.prom + 6.4, y: base + 2.6, z: z + 13.5, ry: Math.PI / 2, len: 18, h: 0.5 });
    }
    // The boats offshore from the boathouse
    s.props.push({ t: 'sign', x: VK_SPOTS.prom + 1.5, y: base, z: S.z0 + 25.5, ry: 0, text: 'THE PROW\'S BOATHOUSE\nRowers only' });
    const RACERS = [['#f8f4ee', '#ff4fb0'], ['#1a1a24', '#3ae0ff'], ['#ffc040', '#1a1a24'], ['#e47aa0', '#f8f4ee']];
    RACERS.forEach(([hull, stripe], i) => s.props.push({ t: 'ship', ship: 'longship', x: X + S.w + 14, y: SEA - 0.14, z: S.z0 + 60 + i * 26, ry: 0, sails: 'furled', hull, color: stripe, sail: stripe }));
    s.props.push({ t: 'neon', x: VK_SPOTS.prom - 1.85, y: base + 8, z: S.z1 - 50, ry: Math.PI / 2, text: 'the Strand', color: '#ff4fb0', len: 6, h: 1.8, tint: 1 });
  }

  /** The bridges over the bay, Harbour Isle to the Strand: a plank deck on piers, rails, lamps, a blue tube along each side. */
  function buildVikingBridges(s: Site, base: number) {
    for (const z0 of [VK_SPOTS.oar, VK_SPOTS.shield]) {
      const xa = VIKING.harbour.x + 140, xb = VK_SPOTS.bay + 2;
      rect(s, xa, z0 - 4, xb, z0 + 4);
      for (let x = xa; x <= xb; x++) {
        for (let dz = -3; dz <= 3; dz++) {
          const z = z0 + dz, edge = Math.abs(dz) === 3;
          O.set(x, base - 1, z, edge ? B.DarkPlanks : B.Planks);
          clearUp(x, z, base, base + 6);
          if (edge) O.set(x, base - 2, z, B.NeonCyan);
          if ((x - xa) % 8 === 0 && edge) for (let y = SEA - 6; y < base - 2; y++) O.set(x, y, z, B.StoneBrick);
        }
        if ((x - xa) % 8 === 4) { s.props.push({ t: 'lantern', x: x + 0.5, y: base, z: z0 - 2.4, ry: 0 }); s.props.push({ t: 'lantern', x: x + 0.5, y: base, z: z0 + 3.4, ry: Math.PI }); }
      }
      s.props.push({ t: 'deckRail', x: (xa + xb) / 2 + 0.5, y: base, z: z0 - 2.6, ry: 0, len: xb - xa });
      s.props.push({ t: 'deckRail', x: (xa + xb) / 2 + 0.5, y: base, z: z0 + 3.6, ry: 0, len: xb - xa });
    }
  }

  /**
   * Sund's Holm: Ketil Sund's island, south across the bay. A white house of two floors with a flamingo band round
   * it; inside, the hall and the stair, two flights up to a gallery round three sides; a bath on the terrace; his jetty.
   */
  function buildHolm(s: Site, base: number) {
    const C = VK_SPOTS.holm, x0 = C.x - 15, z0 = C.z - 11, W = 30, D = 22, F = base + 6;
    rect(s, x0 - 12, z0 - 12, x0 + W + 12, z0 + D + 20);
    // the shell: white stone, a band of flamingo at the floor line, big windows, the door on the north (toward the city)
    for (let x = x0; x < x0 + W; x++) for (let z = z0; z < z0 + D; z++) {
      foundation(x, z, base);
      O.set(x, base - 1, z, B.Terrazzo);
      const edge = x === x0 || x === x0 + W - 1 || z === z0 || z === z0 + D - 1;
      for (let y = base; y < base + 12; y++) {
        if (!edge) { O.set(x, y, z, B.Air); continue; }
        const corner = (x === x0 || x === x0 + W - 1) && (z === z0 || z === z0 + D - 1);
        const door = z === z0 && Math.abs(x - (x0 + W / 2)) < 2 && y < base + 4;
        // (tall windows in threes between piers, along whichever way this wall runs)
        const along = z === z0 || z === z0 + D - 1 ? x - x0 : z - z0;
        const win = !corner && (y - base) % 6 >= 1 && (y - base) % 6 <= 4 && along % 4 !== 0;
        O.set(x, y, z, door ? B.Air : y === F ? B.FlamingoPlaster : y === base + 11 ? B.NeonPink : win ? B.Glass : B.Whitestone);
      }
      O.set(x, base + 12, z, B.Whitestone);
    }
    // the gallery round three sides of the hall, at the upper floor, and the stair up to it: two flights meeting
    for (let x = x0 + 1; x < x0 + W - 1; x++) for (let z = z0 + 1; z < z0 + D - 1; z++) {
      const gallery = z >= z0 + D - 6 || x <= x0 + 4 || x >= x0 + W - 5;
      if (gallery) O.set(x, F - 1, z, B.DarkPlanks);
    }
    for (let i = 0; i < 6; i++) for (const side of [-1, 1]) for (let w = 0; w < 3; w++) {
      // each flight climbs from the hall's floor toward the back wall, one up for one along
      const x = C.x + side * (3 + w), z = z0 + D - 12 + i;
      O.set(x, base + i - 1 + 1, z, B.DarkPlanks);
      for (let y = base + i + 1; y < base + i + 4; y++) if (y < F - 1 || z < z0 + D - 6) O.set(x, y, z, B.Air);
    }
    s.props.push({ t: 'roof', x: x0 + W / 2, y: base + 13, z: z0 + D / 2, len: W + 1, span: D + 1, rise: 2.4, ry: 0, mat: 'red', plain: true });
    s.props.push({ t: 'neon', x: C.x + 0.5, y: base + 9, z: z0 - 0.15, ry: Math.PI, text: 'SUND', color: '#ff4fb0', len: 4, h: 1.4 });
    for (const dx of [-8, 8]) s.props.push({ t: 'palm', x: C.x + dx + 0.5, y: base, z: z0 - 4.5, h: 9 });
    vkPool(x0 + 6, z0 + D + 3, x0 + W - 7, z0 + D + 10, base);
    for (let i = 0; i < 4; i++) s.props.push({ t: 'sunLounger', x: x0 + 8 + i * 4.5, y: base, z: z0 + D + 13.5, ry: Math.PI, color: '#ff4fb0' });
    // the jetty north toward the city, his fast boat at it
    for (let z = z0 - 46; z < z0 - 2; z++) for (let x = C.x - 1; x <= C.x + 1; x++) { O.set(x, base - 1, z, B.Planks); if ((z % 5 === 0) && x !== C.x) for (let y = SEA - 4; y < base - 1; y++) O.set(x, y, z, B.OakLog); clearUp(x, z, base, base + 5); }
    s.props.push({ t: 'ship', ship: 'longship', x: C.x + 9, y: SEA - 0.14, z: z0 - 30, ry: 0, sails: 'set', hull: '#f8f4ee', color: '#ff4fb0', sail: '#ff4fb0' });
  }

  /**
   * Cold Key: a grey stone cookhouse on the rock, its door to the landing on the south, smoke from both chimneys and
   * a blue light in the windows; the racks of jars, the barrels of rum, Ketil's boat drawn up (data/content/vikingCity.ts).
   */
  function buildColdKey(s: Site, base: number) {
    const x0 = 10412, z0 = 682, w = 13, d = 10;
    rect(s, x0 - 14, z0 - 14, x0 + w + 14, z0 + d + 24);
    houseInto(O, s, x0, z0, w, d, 1, base, 'slate', 's', { front: 'quoined', wall: B.Cobble, role: 'store', closed: false, chimney: true, trim: [] });
    for (const dx of [2, w - 3]) s.props.push({ t: 'smoke', x: x0 + dx + 0.5, y: base + 8, z: z0 + 1.5 });
    s.props.push({ t: 'glow', x: x0 + w / 2, y: base + 2, z: z0 + d / 2, r: 3, color: '#5ac8ff', lit: true });
    // the yard before the door: rum in, jars out
    for (let i = 0; i < 5; i++) s.props.push({ t: i % 2 ? 'crate' : 'barrel', x: x0 + 1.5 + i * 1.2, y: base, z: z0 + d + 1.5, ry: i * 0.7 });
    s.props.push({ t: 'firepit', x: x0 + w + 3.5, y: base, z: z0 + d + 4.5 });
    s.props.push({ t: 'sign', x: x0 + w / 2 + 3.5, y: base, z: z0 + d + 2.5, ry: 0, text: 'PRIVATE\nThis means you' });
    // the landing: a path down to the water and the boat on the shingle
    for (let z = z0 + d + 2; z <= z0 + d + 22; z++) for (let x = x0 + 7; x <= x0 + 9; x++) { foundation(x, z, base); O.set(x, base - 1, z, B.Gravel); clearUp(x, z, base, base + 5); }
    s.props.push({ t: 'ship', ship: 'longship', x: x0 + 8, y: SEA - 0.14, z: z0 + 68, ry: 0, sails: 'furled', hull: '#1a1a24', color: '#3ae0ff', sail: '#3a3a44' });
  }

  /** Gull Rock: the light at the mouth of the bay, a striped tower with a lamp room and the keeper's hut at its foot. */
  function buildGullLight(s: Site, base: number) {
    const cx = 10390, cz = 1830;
    rect(s, cx - 10, cz - 10, cx + 10, cz + 10);
    for (let y = base; y < base + 16; y++) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
      const edge = Math.abs(dx) === 2 || Math.abs(dz) === 2, corner = Math.abs(dx) === 2 && Math.abs(dz) === 2;
      if (corner) continue;
      const stripe = Math.floor((y - base) / 3) % 2 === 0;
      O.set(cx + dx, y, cz + dz, !edge ? (y === base + 15 ? B.Planks : B.Air) : dx === 0 && dz === 2 && y < base + 2 ? B.Air : (y - base) % 5 === 3 && (dx === 0 || dz === 0) ? B.Glass : stripe ? B.Whitestone : B.FlamingoPlaster);
    }
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { O.set(cx + dx, base - 1, cz + dz, B.StoneBrick); }
    // the lamp room on top: glass on four posts under a cap
    for (let y = base + 16; y < base + 19; y++) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
      const corner = Math.abs(dx) === 2 && Math.abs(dz) === 2, edge = Math.abs(dx) === 2 || Math.abs(dz) === 2;
      O.set(cx + dx, y, cz + dz, corner ? B.DarkPlanks : edge ? B.Glass : B.Air);
    }
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) O.set(cx + dx, base + 19, cz + dz, B.NeonPink);
    s.props.push({ t: 'glow', x: cx + 0.5, y: base + 17.5, z: cz + 0.5, r: 6, color: '#ffe0a0', lit: true });
    s.props.push({ t: 'sign', x: cx + 3.5, y: base, z: cz + 4.5, ry: 0, text: 'GULL ROCK LIGHT\nKeep off the rocks' });
  }

  /** The Wreck Bar: a sandbar off the Strand with a longship broken on it, a fire, and nobody you'd ask the time. */
  function buildWreckBar(s: Site) {
    const cx = 10460, cz = 1300;
    rect(s, cx - 20, cz - 20, cx + 20, cz + 20);
    s.props.push({ t: 'ship', ship: 'longship', x: cx + 2, y: SEA - 1.6, z: cz - 3, ry: 0.5, sails: 'bare', hull: '#3a2e26' });
    const gy = heightAt(cx - 6, cz + 6);
    s.props.push({ t: 'firepit', x: cx - 5.5, y: gy, z: cz + 6.5 });
    for (let i = 0; i < 3; i++) s.props.push({ t: 'barrel', x: cx - 9 + i * 1.1, y: heightAt(cx - 9 + i, cz + 9), z: cz + 9.5, ry: i });
    s.props.push({ t: 'crate', x: cx - 3, y: heightAt(cx - 3, cz + 10), z: cz + 10.5 });
  }

  function buildConch(s: Site, base: number) {
    const T = TOWNS.conch, cx = T.x, cz = T.z;
    rect(s, cx - 30, cz - 30, cx + 30, cz + 30);
    const k = townKit(s, base);
    const sand = (x: number, z: number) => (hash2(x, z, 990) < 0.25 ? B.Planks : B.Sand);
    k.street(cx - 22, cz - 1, cx + 22, cz + 1, sand);
    k.street(cx - 1, cz - 16, cx + 1, cz + 16, sand);
    k.postSpot(T.post[0], T.post[1], B.Planks);
    // Conch Key's own (data/monuments.ts, town 'conch'): the turtle horn above the beach, Sal's books
    // by her door, the big shell up from the tide; their ground kept clear of huts
    for (const m of MONUMENTS) if (m.town === 'conch' && m.at) k.claim(cx + m.at[0] - 2, cz + m.at[1] - 2, cx + m.at[0] + 2, cz + m.at[1] + 2);
    placeMonuments(s, 'conch', cx, (x, z) => Math.max(base, Math.floor(heightAt(x, z))), cz);
    k.houses(cx - 22, cz - 18, cx + 22, cz + 18, { w: [5, 7], d: [5, 6], seed: 991, make: (n, x, z, w, d, door) => house(s, x, z, w, d, 1, base, 'thatch', door, { wall: n % 2 ? B.Planks : B.DarkPlanks, front: 'boarded', role: n === 0 ? 'inn' : 'home', closed: n % 2 === 1, chimney: false }) });
    for (let i = 0; i < 3; i++) s.props.push({ t: 'rope', x: cx - 18.5 + i * 5, y: base + 1.8, z: cz + 19.5, ry: 0, len: 4, h: 0, r: 0.4 });
    for (const [x, z, ry] of [[cx + 22, cz + 20, 0.6], [cx + 26, cz + 14, 1.2]] as const) s.props.push({ t: 'boat', x: x + 0.5, y: base, z: z + 0.5, ry });
    s.props.push({ t: 'firepit', x: cx + 6.5, y: base, z: cz + 6.5 }, { t: 'sign', x: cx + 2.5, y: base, z: cz + 2.5, ry: 0, text: 'Conch Key' });
  }

  /**
   * Wreckers' Bight: the camp where Pryce's Key wreckers lie up, on a key east along the causeway from
   * Saltpenny. Two tents, a fire, salvage stacked under a sail, and their boat drawn up on the sand.
   */
  function buildBight(s: Site, base: number) {
    const cx = BIGHT.x, cz = BIGHT.z;
    rect(s, cx - 12, cz - 12, cx + 14, cz + 12);
    s.props.push(
      { t: 'tent', x: cx - 5, y: base, z: cz - 4, ry: 0.4, color: '#8a7a5a' },
      { t: 'tent', x: cx + 2, y: base, z: cz - 7, ry: -0.3, color: '#6a5a4a' },
      { t: 'firepit', x: cx + 0.5, y: base, z: cz + 0.5 },
      { t: 'boat', x: BIGHT_BOAT.x, y: base, z: BIGHT_BOAT.z, ry: 0.9 },
      { t: 'crate', x: cx - 6.5, y: base, z: cz + 3.5, ry: 0.3 }, { t: 'crate', x: cx - 7.6, y: base, z: cz + 4.6, ry: 1.1 },
      { t: 'barrel', x: cx - 5.4, y: base, z: cz + 5.2 }, { t: 'barrel', x: cx + 6.5, y: base, z: cz - 2.5 },
      { t: 'lantern', x: cx + 3.5, y: base, z: cz + 3.5 },
    );
  }

  /**
   * Callis, the Assembly city at the mouth of the Call on Morrow's Bright Coast. The river runs
   * through its middle between stone quays, under three bridges. North of it: the Towers, where
   * the Assembly sits (white towers far taller than anything in the Counties, built on the white
   * crystal that lifts and pinned at every course with keystones of the black that holds), the
   * domed Assembly Hall on its plaza, and Guild Row. South of it: the Market, the Hall of the Two
   * Stones on its rise, and terraces climbing away from the water. Along the sea: the docks, the
   * harbour's piers and the packet berth, and a light at the harbour mouth. White walls and red
   * roofs; the stone is the city's own, cut from the white quarries up the coast.
   */
  function buildCallis(s: Site, base: number, extra: Site[]) {
    const cx = CALLIS.x, cz = CALLIS.z;
    /** The river's middle through the city, and the harbour's quay line. */
    const RZ = CALLIS_RIVER_Z, QX = CALLIS_QUAY_X;
    const ward = (id: string, name: string, x: number, z: number): Site => {
      const w: Site = { id, name, region: 'bright', x, z, r: 260, named: false, props: [], rects: [], impostor: [] };
      extra.push(w);
      return w;
    };
    const towers = ward('callis-towers', 'The Towers', cx - 10, cz - 110);
    const guilds = ward('callis-guilds', 'Guild Row', cx - 120, cz - 70);
    const docks = ward('callis-docks', 'The Docks', cx + 120, cz);
    const market = ward('callis-market', 'The Market', cx + 10, cz + 80);
    const temple = ward('callis-temple', 'Hall of the Two Stones', cx - 120, cz + 110);
    const wardAt = (x: number, z: number) => (x > QX - 70 ? docks : z < RZ ? (x < cx - 60 ? guilds : towers) : x < cx - 60 ? temple : market);
    rect(s, cx - 210, cz - 190, QX + 40, cz + 190);

    const taken: [number, number, number, number][] = [];
    const claim = (x0: number, z0: number, x1: number, z1: number) => taken.push([x0, z0, x1, z1]);
    const isFree = (x0: number, z0: number, x1: number, z1: number) => !taken.some((r) => x0 <= r[2] && x1 >= r[0] && z0 <= r[3] && z1 >= r[1]);
    /** Claims that are only elbow room round a street or a house (the courts are paved up to the walls), and the houses' own walls. */
    const margins = new Set<number>(), walls: [number, number, number, number][] = [];
    /** Paving: dressed whitestone with cream stone and the odd worn grey sett. */
    const paveW = (x0: number, z0: number, x1: number, z1: number) => {
      streets.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
      for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
        foundation(x, z, base);
        const h = hash2(x, z, 881);
        O.set(x, base - 1, z, (x + z) % 7 === 0 ? B.TerraCream : h < 0.12 ? B.StoneBrick : B.Whitestone);
        clearUp(x, z, base, base + 10);
      }
    };
    const lamp = (x: number, z: number, ry = 0) => wardAt(x, z).props.push({ t: 'lantern', x, y: base, z, ry });

    // ---- The river between its quays, and the three bridges
    claim(cx - 215, RZ - 9, QX + 30, RZ + 9);
    for (let x = cx - 210; x <= QX + 8; x++) for (let dz = -8; dz <= 8; dz++) {
      const z = RZ + dz, edge = Math.abs(dz) === 8;
      if (edge) { for (let y = SEA - 4; y < base; y++) O.set(x, y, z, hash2(x, y, 882) < 0.2 ? B.StoneBrick : B.Whitestone); clearUp(x, z, base, base + 10); }
    }
    for (const bx of [cx - 120, cx - 20, cx + 70]) {
      claim(bx - 4, RZ - 12, bx + 4, RZ + 12);
      for (let dz = -9; dz <= 9; dz++) for (let dx = -3; dx <= 3; dx++) {
        const x = bx + dx, z = RZ + dz;
        O.set(x, base - 1, z, Math.abs(dx) === 3 ? B.Whitestone : (dz % 3 === 0 ? B.TerraCream : B.Whitestone));
        if (Math.abs(dx) === 3) O.set(x, base, z, B.Whitestone); // the parapets
        // The arch under it, springing from both quays
        const arch = Math.max(0, Math.round(3 - Math.abs(dz) * 0.4));
        if (Math.abs(dz) < 8) for (let y = base - 1 - arch; y < base - 1; y++) O.set(x, y, z, B.Air);
        if (Math.abs(dz) >= 7) for (let y = SEA - 4; y < base - 1; y++) O.set(x, y, z, B.Whitestone);
      }
      for (const dz of [-9, 9]) { lamp(bx - 2.5, RZ + dz); lamp(bx + 3.5, RZ + dz, Math.PI); }
    }

    // ---- The main streets: the river walks along both quays, the avenue north to the Towers and
    // south to the Market, the coast road along the docks, and the cross streets
    paveW(cx - 200, RZ - 13, QX - 2, RZ - 9);
    paveW(cx - 200, RZ + 9, QX - 2, RZ + 13);
    for (const [x0, z0, x1, z1] of [
      [cx - 24, cz - 66, cx - 16, RZ - 13], [cx - 24, RZ + 13, cx - 16, cz + 170], // the Avenue, from the Assembly's plaza to the Market
      [QX - 16, cz - 160, QX - 10, cz + 170], // the coast road behind the docks
      [cx - 124, cz - 150, cx - 117, RZ - 13], [cx - 124, RZ + 13, cx - 117, cz + 160],
      [cx + 66, cz - 140, cx + 73, RZ - 13], [cx + 66, RZ + 13, cx + 73, cz + 160],
      [cx - 200, cz - 60, QX - 16, cz - 54], [cx - 200, cz + 66, QX - 16, cz + 72], [cx - 190, cz - 130, QX - 16, cz - 124], [cx - 190, cz + 132, QX - 16, cz + 138],
    ] as const) { paveW(x0, z0, x1, z1); margins.add(taken.length); claim(x0 - 1, z0 - 1, x1 + 1, z1 + 1); }

    // ---- The Towers: the Assembly's plaza, the domed Hall, and five towers round them
    const PX = CALLIS_SPOTS.plaza.x, PZ = CALLIS_SPOTS.plaza.z; // the plaza's middle
    paveW(PX - 30, PZ - 26, PX + 30, PZ + 26);
    margins.add(taken.length);
    claim(PX - 32, PZ - 28, PX + 32, PZ + 28);
    // The Assembly Hall on the plaza's north side: a long hall, a portico of columns, a dome
    const HX0 = PX - 14, HX1 = PX + 14, HZ0 = PZ - 24, HZ1 = PZ - 6;
    for (let x = HX0; x <= HX1; x++) for (let z = HZ0; z <= HZ1; z++) {
      const edge = x === HX0 || x === HX1 || z === HZ0 || z === HZ1;
      O.set(x, base - 1, z, (x + z) % 2 ? B.Whitestone : B.TerraCream);
      for (let y = base; y < base + 12; y++) {
        const door = z === HZ1 && Math.abs(x - PX) <= 2 && y < base + 5;
        const win = edge && !door && (x - HX0) % 4 === 2 && y >= base + 4 && y < base + 9 && z !== HZ1;
        O.set(x, y, z, edge && !door ? (win ? B.Window : y === base + 11 || y === base ? B.Blackstone : B.Whitestone) : B.Air);
      }
      O.set(x, base + 12, z, B.Whitestone);
    }
    // The dome: a shell over the hall's middle, black ribs at the quarters
    for (let x = PX - 9; x <= PX + 9; x++) for (let z = PZ - 24; z <= PZ - 6; z++) for (let y = base + 12; y <= base + 24; y++) {
      const d = Math.hypot(x - PX, (z - (PZ - 15)) * 1.0, (y - (base + 12)) * 1.15);
      if (d > 9.6 || d < 8.6) continue;
      O.set(x, y, z, x === PX || z === PZ - 15 ? B.Blackstone : B.Whitestone);
    }
    // The portico: columns along the front, a pediment over them
    for (let x = HX0 + 2; x <= HX1 - 2; x += 3) for (let y = base; y < base + 9; y++) O.set(x, y, HZ1 + 3, y === base || y === base + 8 ? B.Blackstone : B.Whitestone);
    for (let x = HX0 + 1; x <= HX1 - 1; x++) for (let z = HZ1 + 1; z <= HZ1 + 4; z++) O.set(x, base + 9, z, B.Whitestone);
    for (let x = HX0 + 1; x <= HX1 - 1; x++) { const h = Math.max(0, 4 - Math.floor(Math.abs(x - PX) / 3.5)); for (let y = base + 10; y < base + 10 + h; y++) O.set(x, y, HZ1 + 4, B.Whitestone); }
    towers.props.push({ t: 'sign', x: PX + 4.5, y: base, z: HZ1 + 6.5, ry: 0, text: 'The Assembly' });
    for (const [bx, bz] of [[PX - 8, HZ1 + 5], [PX + 9, HZ1 + 5]]) towers.props.push({ t: 'banner', x: bx, y: base + 8.5, z: bz, kind: 'aldermere', ry: 0 });
    for (let i = 0; i < 6; i++) towers.props.push({ t: 'bench', x: PX - 22 + (i % 3) * 22, y: base, z: PZ + 6 + Math.floor(i / 3) * 12, ry: i % 2 ? Math.PI : 0 });
    // A lawn by the Charter Post, kerbed in dressed stone, where the waymark shrine stands (the shrine
    // goes on open ground near each post, and everywhere else round here is paved)
    for (let dz = -6; dz <= 6; dz++) for (let dx = -6; dx <= 6; dx++) O.set(PX + 20 + dx, base - 1, PZ + 12 + dz, Math.max(Math.abs(dx), Math.abs(dz)) === 6 ? B.StoneBrick : B.Grass);
    // A fountain in the plaza: a basin, and a column of the white with a black stone on top
    for (let x = PX - 4; x <= PX + 4; x++) for (let z = PZ + 4; z <= PZ + 12; z++) {
      const d = Math.hypot(x - PX, z - (PZ + 8));
      if (d < 4.6 && d > 3.4) O.set(x, base, z, B.Whitestone);
      else if (d <= 3.4) { O.set(x, base - 1, z, B.Water); O.set(x, base - 2, z, B.Whitestone); }
    }
    for (let y = base; y < base + 6; y++) O.set(PX, y, PZ + 8, B.Whitestone);
    O.set(PX, base + 6, PZ + 8, B.Blackstone);
    // The towers themselves: tall, white, pinned with black at every course
    const liftTower = (w: Site, x: number, z: number, size: number, height: number, door: 'n' | 's' | 'e' | 'w') => {
      const h0 = Math.floor(size / 2);
      margins.add(taken.length);
      claim(x - size, z - size, x + size, z + size);
      walls.push([x - h0, z - h0, x + h0, z + h0]);
      for (let dx = -h0; dx <= h0; dx++) for (let dz = -h0; dz <= h0; dz++) {
        const X = x + dx, Z = z + dz, edge = Math.abs(dx) === h0 || Math.abs(dz) === h0, corner = Math.abs(dx) === h0 && Math.abs(dz) === h0;
        foundation(X, Z, base);
        O.set(X, base - 1, Z, B.Whitestone);
        for (let y = base; y < base + height; y++) {
          if (!edge) { O.set(X, y, Z, (y - base) % 8 === 7 ? B.Whitestone : B.Air); continue; }
          const course = (y - base) % 8 === 0;
          const isDoor = y < base + 4 && Math.abs(door === 'n' || door === 's' ? dx : dz) <= 1 && ((door === 'n' && dz === -h0) || (door === 's' && dz === h0) || (door === 'w' && dx === -h0) || (door === 'e' && dx === h0));
          const win = !corner && !course && (y - base) % 4 === 2 && (Math.abs(dx) + Math.abs(dz)) % 3 === 0;
          O.set(X, y, Z, isDoor ? B.Air : corner || course ? B.Blackstone : win ? B.Window : B.Whitestone);
        }
        // A parapet round the top
        if (edge && (dx + dz) % 2 === 0) O.set(X, base + height, Z, B.Whitestone);
      }
      w.props.push({ t: 'cone', x: x + 0.5, y: base + height + 0.5, z: z + 0.5, r: h0 + 1.5, h: h0 + 3, mat: 'blue' });
      w.impostor.push({ x: x + 0.5, y: base + height / 2, z: z + 0.5, w: size, h: height, d: size, color: '#e6e4de' });
    };
    const TW = CALLIS_TOWERS;
    liftTower(towers, PX + TW.evening.dx, PZ + TW.evening.dz, 11, 58, 'e');
    liftTower(towers, PX + TW.morning.dx, PZ + TW.morning.dz, 11, 62, 'w');
    liftTower(towers, PX - 46, PZ + 34, 9, 46, 'e');
    liftTower(towers, PX + 40, PZ + 32, 9, 50, 'w');
    liftTower(towers, PX + TW.old.dx, PZ + TW.old.dz, 13, 66, 's');
    // The Assembly's notice board, by the plaza's south steps
    towers.props.push({ t: 'notice', x: PX - 9.5, y: base, z: PZ + 22.5, ry: 0 });

    // ---- The Market, south of the river: a square of stalls round a covered hall
    const MX = CALLIS_SPOTS.market.x, MZ = CALLIS_SPOTS.market.z;
    paveW(MX - 26, MZ - 20, MX + 26, MZ + 20);
    margins.add(taken.length);
    claim(MX - 28, MZ - 22, MX + 28, MZ + 22);
    const COLORS = ['#a8382c', '#2f4a7a', '#c8a050', '#2f5a3a', '#e8dcc0', '#7a3a6a'];
    for (let i = 0; i < 14; i++) {
      const side = i < 7 ? -1 : 1, k = i % 7;
      market.props.push({ t: 'stall', x: MX - 21 + k * 7, y: base, z: MZ + side * 15, ry: side < 0 ? 0 : Math.PI, color: COLORS[i % COLORS.length] });
    }
    // The covered hall: arches all round, a red roof over
    for (let x = MX - 9; x <= MX + 9; x++) for (let z = MZ - 6; z <= MZ + 6; z++) {
      const edge = x === MX - 9 || x === MX + 9 || z === MZ - 6 || z === MZ + 6;
      if (edge && ((x - MX) % 3 === 0 || Math.abs(z - MZ) === 6 && (x === MX - 9 || x === MX + 9))) for (let y = base; y < base + 5; y++) O.set(x, y, z, B.Whitestone);
      O.set(x, base + 5, z, B.Whitestone);
    }
    market.props.push({ t: 'roof', x: MX + 0.5, y: base + 6, z: MZ + 0.5, len: 21, span: 15, ry: 0, mat: 'red' });
    for (let i = 0; i < 6; i++) market.props.push({ t: i % 2 ? 'crate' : 'barrel', x: MX - 6 + i * 2.4, y: base, z: MZ + (i % 2 ? 2.5 : -2.5), ry: i });
    market.props.push({ t: 'sign', x: MX + 0.5, y: base, z: MZ + 21.5, ry: 0, text: 'The Market' });
    // The Black Pin's plot, on the square's east side (data/lodgings.ts: the inn is built after the city)
    claim(MX + 28, MZ - 12, MX + 45, MZ + 12);

    // ---- The Hall of the Two Stones, on its rise south-west of the river
    const TX = CALLIS_SPOTS.temple.x, TZ = CALLIS_SPOTS.temple.z;
    const rise = CALLIS_SPOTS.temple.rise;
    for (let x = TX - 22; x <= TX + 22; x++) for (let z = TZ - 18; z <= TZ + 22; z++) {
      for (let y = base - 1; y < base + rise - 1; y++) O.set(x, y, z, B.Whitestone);
      O.set(x, base + rise - 1, z, (x + z) % 2 ? B.Whitestone : B.TerraCream);
      clearUp(x, z, base + rise, base + rise + 22);
    }
    for (let k = 1; k <= rise; k++) for (let x = TX - 5; x <= TX + 5; x++) { O.set(x, base + k - 2, TZ + 22 + (rise - k) + 1, B.Whitestone); clearUp(x, TZ + 22 + (rise - k) + 1, base + k - 1, base + 12); }
    claim(TX - 24, TZ - 20, TX + 24, TZ + 28);
    const tb = base + rise;
    for (let x = TX - 12; x <= TX + 12; x++) for (let z = TZ - 12; z <= TZ + 8; z++) {
      const edge = x === TX - 12 || x === TX + 12 || z === TZ - 12 || z === TZ + 8;
      for (let y = tb; y < tb + 10; y++) {
        const door = z === TZ + 8 && Math.abs(x - TX) <= 2 && y < tb + 5;
        const win = edge && !door && (x - TX) % 4 === 0 && y >= tb + 3 && y < tb + 8;
        // The two stones: white walls, a black band at the floor and the eaves
        O.set(x, y, z, edge && !door ? (win ? B.Window : y === tb || y === tb + 9 ? B.Blackstone : B.Whitestone) : B.Air);
      }
    }
    temple.props.push({ t: 'roof', x: TX + 0.5, y: tb + 10, z: TZ - 1.5, len: 21, span: 25, ry: Math.PI / 2, mat: 'red' });
    // Inside: the white stone and the black stone, side by side on a dais
    for (let y = tb; y < tb + 4; y++) { O.set(TX - 2, y, TZ - 9, B.Whitestone); O.set(TX + 2, y, TZ - 9, B.Blackstone); }
    for (let i = 0; i < 8; i++) temple.props.push({ t: 'bench', x: TX + (i % 2 ? 5 : -5), y: tb, z: TZ - 4 + Math.floor(i / 2) * 3, ry: Math.PI });
    temple.props.push({ t: 'furn', item: 'candles', x: TX + 0.5, y: tb, z: TZ - 8.5, ry: 0, altar: true }, { t: 'sign', x: TX + 7.5, y: tb, z: TZ + 10.5, ry: 0, text: 'The Hall of the Two Stones' });
    for (const [x, z] of [[TX - 14, TZ + 12], [TX + 14, TZ + 12], [TX - 14, TZ - 14], [TX + 14, TZ - 14]]) plantTree(x, z, tb, 0.6);

    // ---- The harbour: the quay along the sea, four piers out into it, ships, the packet berth
    for (let z = cz - 150; z <= cz + 170; z++) for (let x = QX - 9; x <= QX; x++) {
      for (let y = SEA - 5; y < base - 1; y++) O.set(x, y, z, x === QX ? B.Whitestone : B.StoneBrick);
      O.set(x, base - 1, z, x === QX ? B.Whitestone : (z % 4 === 0 ? B.TerraCream : B.StoneBrick));
      clearUp(x, z, base, base + 10);
      if (x === QX && z % 6 === 0) O.set(x, base, z, B.Blackstone); // bollards of the black
    }
    streets.push([QX - 9, cz - 150, QX, cz + 170]);
    claim(QX - 9, cz - 152, QX + 60, cz + 172);
    const piers: [number, number, string][] = [[cz - 110, 34, 'set'], [cz - 50, 30, 'furled'], [CALLIS_PACKET.z, 40, 'set'], [cz + 140, 30, 'furled']];
    for (const [pz, len, sails] of piers) {
      for (let x = QX + 1; x <= QX + len; x++) for (let z = pz - 2; z <= pz + 2; z++) {
        const leg = (x - QX) % 5 === 0 && Math.abs(z - pz) === 2;
        for (let y = SEA - 5; y < base - 1; y++) if (leg) O.set(x, y, z, B.Whitestone);
        O.set(x, base - 1, z, B.Planks);
        clearUp(x, z, base, base + 8);
      }
      docks.props.push({ t: 'lantern', x: QX + len - 0.5, y: base, z: pz + 1.5 });
      docks.props.push({ t: 'ship', ship: pz === CALLIS_PACKET.z ? 'carrack' : 'clipper', x: QX + Math.round(len * 0.6), y: SEA - 0.14, z: pz + 8, ry: Math.PI / 2, sails: sails as 'set' | 'furled', color: pz === CALLIS_PACKET.z ? '#2f4a7a' : undefined });
    }
    docks.props.push({ t: 'sign', x: QX + 3.5, y: base, z: CALLIS_PACKET.z - 3.5, ry: -Math.PI / 2, text: 'The packet: Gullmouth' });
    for (let i = 0; i < 12; i++) docks.props.push({ t: i % 3 ? 'crate' : 'barrel', x: QX - 4.5 - (i % 2) * 1.2, y: base, z: cz - 140 + i * 25, ry: i * 0.6 });
    // The light at the harbour mouth, on the end of the northern breakwater
    const LX = QX + 50, LZ = cz - 160;
    for (let x = QX + 1; x <= LX; x++) for (let z = LZ - 2; z <= LZ + 2; z++) { for (let y = SEA - 5; y < base - 1; y++) O.set(x, y, z, B.Whitestone); O.set(x, base - 1, z, B.Whitestone); clearUp(x, z, base, base + 6); }
    tower(docks, LX, LZ, 7, 16, base, B.Whitestone, { crenel: true, trim: B.Blackstone, door: 'w' });
    docks.props.push({ t: 'glow', x: LX + 0.5, y: base + 17.5, z: LZ + 0.5, r: 3, color: '#ffe8b0', lit: true }, { t: 'cone', x: LX + 0.5, y: base + 17, z: LZ + 0.5, r: 4.5, h: 4, mat: 'blue' });

    // ---- Lanes: a grid through each district between the main streets
    const laneOK = (x0: number, z0: number, x1: number, z1: number) => isFree(x0, z0, x1, z1);
    for (let x = cx - 186; x < QX - 34; x += 22) {
      if ([cx - 20, cx - 120, cx + 70].some((m) => Math.abs(x - m) < 12)) continue;
      for (let z = cz - 182; z < cz + 182; z += 6) if (laneOK(x, z, x + 3, z + 5) && Math.abs(z - RZ) > 12) { paveW(x, z, x + 3, z + 5); claim(x, z, x + 3, z + 5); }
    }
    for (let z = cz - 176; z < cz + 182; z += 20) {
      if ([cz - 57, cz + 69, cz - 127, cz + 135].some((m) => Math.abs(z - m) < 10) || Math.abs(z - RZ) < 20) continue;
      for (let x = cx - 200; x < QX - 18; x += 6) if (laneOK(x, z, x + 5, z + 3)) { paveW(x, z, x + 5, z + 3); claim(x, z, x + 5, z + 3); }
    }
    // ---- Houses: every free plot that fronts a street gets a house facing it; along the docks
    // road, warehouses. White walls, red roofs (a blue one now and then), closed fronts on most.
    const onStreet = (x: number, z: number) => streets.some((r) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]);
    const roofs: PropDesc['mat'][] = ['red', 'red', 'red', 'blue'];
    let n = 0;
    for (let z = cz - 186; z < cz + 186; z += 3) for (let x = cx - 204; x < QX - 8; x += 3) {
      const dock = x > QX - 32;
      const w = dock ? 12 : 7 + Math.floor(hash2(x, z, 886) * 3), d = dock ? 9 : 7 + Math.floor(hash2(z, x, 887) * 3);
      if (!isFree(x - 1, z - 1, x + w, z + d)) continue;
      // The side that looks onto a street: its door goes there
      const mx = x + Math.floor(w / 2), mz = z + Math.floor(d / 2);
      const door: 'n' | 's' | 'e' | 'w' | null = onStreet(mx, z - 2) ? 'n' : onStreet(mx, z + d + 1) ? 's' : onStreet(x - 2, mz) ? 'w' : onStreet(x + w + 1, mz) ? 'e' : null;
      if (!door) continue;
      margins.add(taken.length);
      claim(x - 1, z - 1, x + w, z + d);
      walls.push([x, z, x + w - 1, z + d - 1]);
      const k = n++;
      const role: Role = dock ? 'store' : k % 11 === 0 ? 'shop' : k % 17 === 0 ? 'inn' : 'home';
      house(wardAt(mx, mz), x, z, w, d, dock ? 1 : 1 + (hash2(x, z, 885) < 0.45 ? 1 : 0), base, dock ? 'red' : roofs[k % roofs.length], door, {
        // (mostly the white, and here and there a honey sandstone, a cream plaster or a pale terracotta house)
        wall: dock ? B.Whitestone : (() => { const h = hash2(x, z, 892); return h < 0.7 ? B.Whitestone : h < 0.82 ? B.Sandstone : h < 0.92 ? B.Plaster : B.TerraCream; })(), role, closed: dock || k % 3 !== 0, front: 'white',
        trim: dock ? [] : [...(hash2(x, z, 888) < 0.7 ? ['shutters' as const] : []), ...(hash2(x, z, 889) < 0.35 ? ['boxes' as const] : []), ...(hash2(x, z, 890) < 0.2 ? ['hood' as const] : [])],
      });
    }
    // ---- What's left between the houses: paved courts, and here and there a garden with a tree
    {
      const X0 = cx - 206, Z0 = cz - 188, W = QX - 8 - X0, D = 376;
      const used = new Uint8Array(W * D);
      const mine = streets.filter((r) => r[0] >= X0 - 10 && r[2] <= X0 + W + 10 && r[1] >= Z0 - 10 && r[3] <= Z0 + D + 10);
      for (const r of [...taken.filter((_, i) => !margins.has(i)), ...walls, ...mine]) for (let z = Math.max(r[1], Z0); z <= Math.min(r[3], Z0 + D - 1); z++) for (let x = Math.max(r[0], X0); x <= Math.min(r[2], X0 + W - 1); x++) used[(z - Z0) * W + x - X0] = 1;
      const free = (x: number, z: number) => x >= X0 && z >= Z0 && x < X0 + W && z < Z0 + D && !used[(z - Z0) * W + x - X0] && heightAt(x, z) === base;
      // Gardens: here and there a block with room for a tree gets one, in a square of grass kerbed
      // with dressed stone; everything else left between the houses is paved
      const plot = new Uint8Array(W * D); // 1: the garden's grass, 2: its kerb
      const trees: [number, number][] = [];
      for (let z = Z0 + 6; z < Z0 + D; z += 12) for (let x = X0 + 6; x < X0 + W; x += 12) {
        if (hash2(Math.floor(x / 12), Math.floor(z / 12), 891) >= 0.3) continue;
        let room = true;
        for (let dz = -4; dz <= 4 && room; dz++) for (let dx = -4; dx <= 4; dx++) if (!free(x + dx, z + dz)) { room = false; break; }
        if (!room) continue;
        trees.push([x, z]);
        for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) plot[(z + dz - Z0) * W + x + dx - X0] = Math.max(Math.abs(dx), Math.abs(dz)) === 3 ? 2 : 1;
      }
      for (let z = Z0; z < Z0 + D; z++) for (let x = X0; x < X0 + W; x++) {
        if (!free(x, z)) continue;
        const g = plot[(z - Z0) * W + x - X0];
        if (g === 1) continue;
        const h = hash2(x, z, 892);
        O.set(x, base - 1, z, g === 2 ? B.StoneBrick : h < 0.72 ? B.Whitestone : h < 0.88 ? B.TerraCream : B.StoneBrick);
      }
      for (const [x, z] of trees) { plantTree(x, z, base, 0.3 + hash2(x, z, 893) * 0.4); claim(x - 3, z - 3, x + 3, z + 3); }
    }
    // Lamps down the Avenue and along the river walks
    for (let z = cz - 64; z < cz + 165; z += 14) if (Math.abs(z - RZ) > 14) { lamp(cx - 24.6, z + 0.5, Math.PI / 2); lamp(cx - 15.4, z + 7.5, -Math.PI / 2); }
    // (on the quay's edge of the river walks, clear of the doors across them)
    for (let x = cx - 195; x < QX - 20; x += 15) if (Math.abs(x - (cx - 120)) > 6 && Math.abs(x - (cx - 20)) > 6 && Math.abs(x - (cx + 70)) > 6) { lamp(x + 0.5, RZ - 9.6, Math.PI); lamp(x + 7.5, RZ + 9.6); }
    // Planes along the Avenue's broad south reach
    for (let z = RZ + 20; z < cz + 160; z += 12) for (const x of [cx - 27, cx - 13]) if (isFree(x - 1, z - 1, x + 1, z + 1)) plantTree(x, z, base, 0.5);
    s.props.push({ t: 'sign', x: cx - 26.5, y: base, z: cz + 172.5, ry: 0, text: 'Callis' });
    // ---- The Counting House's Callis house (data/company.ts), on the corner of the coast road across
    // from the quay: the office, its door east to the road and the harbour, and the Assembly's warehouse
    // the Company rents behind it to the south
    {
      const x0 = 8665, z0 = 999, y = base;
      stoneHall(s, x0, z0, 12, 11, 9, base, 'e');
      s.props.push({ t: 'roof', x: x0 + 6, y: base + 9, z: z0 + 5.5, len: 11, span: 12, rise: roofRise(12), ry: Math.PI / 2, mat: 'blue' });
      const F = (item: string, x: number, z: number, ry = 0, tint = 0, yy = y) => s.props.push({ t: 'furn', item, x, y: yy, z, ry, tint });
      for (const z of [1002.1, 1004.5, 1006.9]) F('counter', 8670.5, z, -Math.PI / 2);
      for (const z of [1001.5, 1003.7, 1005.9, 1008.1]) F('shelves', 8666.4, z, Math.PI / 2, 1);
      F('strongbox', 8666.6, 1000.6, Math.PI / 2); F('letters', 8670.5, 1002.1, 0, 1, y + 1.02);
      F('desk', 8673.5, 1000.6, 0); F('chair', 8673.5, 1001.0, Math.PI);
      F('crate', 8674.6, 1008.4); F('barrel', 8673.6, 1008.6);
      F('lamp', 8671, 1004.5, 0, 0, y + 5.4);
      s.props.push({ t: 'banner', x: 8665.9, y: y + 5.6, z: 1004.5, kind: 'company', ry: -Math.PI / 2 });
      s.props.push({ t: 'sign', x: 8678.4, y, z: 1001.2, ry: -Math.PI / 2, text: 'The Counting House' });
      for (const z of [1001.5, 1007.5]) s.props.push({ t: 'banner', x: 8677.15, y: y + 6.2, z, kind: 'company', ry: -Math.PI / 2 });
      for (const z of [1000.4, 1008.6]) s.props.push({ t: 'lantern', x: 8677.6, y, z });
      house(s, x0, z0 + 12, 12, 8, 2, base, 'slate', 'e', { wall: B.Planks, closed: true, chimney: false });
      for (let k = 0; k < 3; k++) s.props.push({ t: 'crate', x: 8677.6, y, z: 1012.5 + k * 0.9, ry: k * 0.4 });
      s.props.push({ t: 'barrel', x: 8677.6, y, z: 1016.4 });
    }
    // ---- The Assembly's Hospital (data/infirmary.ts) on the plaza across from the Charter Post: a long
    // white ward, its door west to the plaza, five beds heads to the east wall, the physician by the door
    {
      const x0 = 8551, z0 = 1058, y = base;
      stoneHall(s, x0, z0, 10, 16, 8, base, 'w');
      s.props.push({ t: 'roof', x: x0 + 5, y: base + 8, z: z0 + 8, len: 16, span: 10, rise: roofRise(10), ry: Math.PI / 2, mat: 'red' });
      const F = (item: string, x: number, z: number, ry = 0, tint = 0, yy = y) => s.props.push({ t: 'furn', item, x, y: yy, z, ry, tint });
      [1060.5, 1063, 1065.5, 1068, 1070.5].forEach((bz, i) => { F('bed', 8558.3, bz, -Math.PI / 2); if (i === 0 || i === 2) s.props.push({ t: 'furn', item: 'bench', x: 8556.3, y, z: bz, ry: Math.PI / 2, sat: true }); });
      F('desk', 8552.6, 1059.6, 0); F('letters', 8552.6, 1059.6, 0, 2, y + 1.02);
      F('shelves', 8553.0, 1072.4, Math.PI, 1); F('crocks', 8552.3, 1071.0, 0); F('candles', 8559.4, 1072.4, 0);
      F('rug', 8555, 1066, Math.PI / 2, 1);
      for (const lz of [1061, 1066, 1071]) F('lamp', 8556, lz, 0, 0, y + 5.0);
      s.props.push({ t: 'sign', x: 8549.6, y, z: 1062.5, ry: Math.PI / 2, text: 'The Assembly\'s\nHospital' });
      for (const lz of [1063.6, 1069.4]) s.props.push({ t: 'lantern', x: 8549.7, y, z: lz });
    }
  }

  /** A world boss's lair: a levelled clearing ringed with whatever suits the creature. */
  function buildLair(s: Site, G: number, type: string) {
    const cx = Math.round(s.x), cz = Math.round(s.z), R = 19;
    rect(s, cx - R - 3, cz - R - 3, cx + R + 3, cz + R + 3);
    for (let dz = -R - 2; dz <= R + 2; dz++) for (let dx = -R - 2; dx <= R + 2; dx++) {
      const d = Math.hypot(dx, dz);
      if (d > R + 2) continue;
      const x = cx + dx, z = cz + dz, h = hash2(x, z, 331);
      clearUp(x, z, G, G + 14);
      const floor = type === 'bramblemaw' ? (h < 0.5 ? B.Loam : h < 0.8 ? B.Grass : B.MossyCobble)
        : type === 'tidewright' ? (h < 0.8 ? B.Sand : B.Gravel)
          : type === 'cinderhorn' ? (h < 0.6 ? B.RedSand : h < 0.85 ? B.TerraOrange : B.Basalt)
            : type === 'glassmother' ? (h < 0.55 ? B.Blackstone : h < 0.85 ? B.Basalt : B.Emberstone)
            : type === 'oldlantern' ? (h < 0.5 ? B.Loam : h < 0.85 ? B.Grass : B.MossyCobble)
            : (h < 0.6 ? B.Ice : h < 0.85 ? B.Snow : B.Basalt);
      if (d <= R) O.set(x, G - 1, z, floor);
    }
    // The ring: twelve features round the edge
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.13, x = Math.round(cx + Math.cos(a) * (R + 1)), z = Math.round(cz + Math.sin(a) * (R + 1));
      const h = 4 + Math.floor(hash2(x, z, 333) * 5);
      if (type === 'bramblemaw') {
        // Thorn roots arching up out of the ground and back in
        for (let k = 0; k <= 6; k++) O.set(x + Math.round(Math.cos(a + Math.PI / 2) * (k - 3)), G + Math.round(Math.sin((k / 6) * Math.PI) * h), z + Math.round(Math.sin(a + Math.PI / 2) * (k - 3)), B.OakLog);
        s.props.push({ t: 'furn', item: 'mushrooms', x: x + 0.5, y: G, z: z + 0.5, ry: a, tint: i });
      } else if (type === 'tidewright') {
        for (let y = G - 1; y < G + h - 2; y++) for (const [ox, oz] of [[0, 0], [1, 0], [0, 1]]) O.set(x + ox, y, z + oz, y > G + 1 ? B.Stone : B.MossyStone);
        if (i % 4 === 0) s.props.push({ t: 'boat', x: x + 0.5 - Math.cos(a) * 4, y: G + 0.5, z: z + 0.5 - Math.sin(a) * 4, ry: a });
      } else if (type === 'oldlantern') {
        // Old trunks, snapped and hollow, each with a lamp-moth's gold on it; mushrooms at their feet
        for (let y = G - 1; y < G + h; y++) for (const [ox, oz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (y < G + h - 1 || (ox + oz) % 2 === 0) O.set(x + ox, y, z + oz, y === G + h - 1 ? B.OakLeaves : B.OakLog);
        s.props.push({ t: 'glow', x: x + 1, y: G + h - 1.5, z: z + 1, r: 3.2, color: '#ffb040' });
        if (i % 2 === 0) s.props.push({ t: 'furn', item: 'mushrooms', x: x + 0.5 - Math.cos(a) * 2.5, y: G, z: z + 0.5 - Math.sin(a) * 2.5, ry: a, tint: i });
      } else if (type === 'glassmother') {
        // Spires of sand her fire fused to black glass, leaning outward from where she lies; old bones at their feet
        for (let y = G - 1; y < G + h + 2; y++) O.set(x + Math.round(Math.cos(a) * (y - G) * 0.15), y, z + Math.round(Math.sin(a) * (y - G) * 0.15), y > G + h ? B.Crystal : B.Blackstone);
        s.props.push({ t: 'glow', x: x + 0.5, y: G + 0.6, z: z + 0.5, r: 2.4, color: '#ff8a30' });
        if (i % 3 === 0) s.props.push({ t: 'furn', item: 'bones', x: x + 0.5 - Math.cos(a) * 3, y: G, z: z + 0.5 - Math.sin(a) * 3, ry: a });
      } else if (type === 'cinderhorn') {
        for (let y = G - 1; y < G + h; y++) O.set(x, y, z, y > G + h - 3 ? B.TerraBrown : B.Basalt);
        s.props.push({ t: 'glow', x: x + 0.5, y: G + 0.6, z: z + 0.5, r: 2.2, color: '#ff7a3a' }, { t: 'smoke', x: x + 0.5, y: G + h + 0.4, z: z + 0.5 });
      } else {
        for (let y = G - 1; y < G + h + 2; y++) O.set(x, y, z, B.Crystal);
        s.props.push({ t: 'glow', x: x + 0.5, y: G + h, z: z + 0.5, r: 3, color: '#9fe8ff' });
      }
    }
    s.props.push({ t: 'sign', x: cx + R + 4.5, y: heightAt(cx + R + 4, cz), z: cz + 0.5, ry: Math.PI / 2, text: s.name.replace('The ', '') });
  }

  /** Where a Shardfall comes down: a scorched circle of basalt, old shards in it. Not on the map. */
  function buildShardGround(s: Site, G: number) {
    s.named = false;
    const cx = Math.round(s.x), cz = Math.round(s.z);
    rect(s, cx - 12, cz - 12, cx + 12, cz + 12);
    for (let dz = -11; dz <= 11; dz++) for (let dx = -11; dx <= 11; dx++) {
      const d = Math.hypot(dx, dz);
      if (d > 11) continue;
      const x = cx + dx, z = cz + dz;
      clearUp(x, z, G, G + 10);
      O.set(x, G - 1, z, d < 4 ? B.Basalt : hash2(x, z, 335) < 0.55 ? B.Gravel : B.Basalt);
      if (d > 6 && hash2(x, z, 337) < 0.04) { O.set(x, G, z, B.Crystal); if (hash2(z, x, 339) < 0.5) O.set(x, G + 1, z, B.Crystal); }
    }
  }

  /** A vista: a stepped stone cairn on the highest ground nearby, a pennant on top. */
  function buildVista(s: Site) {
    let bx = Math.round(s.x), bz = Math.round(s.z), bh = -1;
    for (let dz = -20; dz <= 20; dz += 2) for (let dx = -20; dx <= 20; dx += 2) {
      const h = heightAt(s.x + dx, s.z + dz);
      if (h > bh && h <= 84 && coastDist(s.x + dx, s.z + dz) > 8) { bh = h; bx = Math.round(s.x + dx); bz = Math.round(s.z + dz); }
    }
    if (bh < 0) bh = heightAt(bx, bz);
    rect(s, bx - 7, bz - 7, bx + 7, bz + 7);
    for (let t = 0; t < 6; t++) {
      const r = 6 - t;
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        const x = bx + dx, z = bz + dz;
        if (t === 0) for (let y = heightAt(x, z) - 1; y < bh; y++) O.set(x, y, z, B.Cobble);
        O.set(x, bh + t, z, hash2(x, z + t, 311) < 0.25 ? B.MossyCobble : (Math.abs(dx) === r || Math.abs(dz) === r) ? B.StoneBrick : B.Cobble);
        clearUp(x, z, bh + t + 1, bh + t + 4);
      }
    }
    for (let y = bh + 6; y < bh + 9; y++) O.set(bx, y, bz + 1, B.Timber);
    s.props.push({ t: 'banner', x: bx + 0.5, y: bh + 9, z: bz + 1.5, kind: 'aldermere', ry: 0 }, { t: 'glow', x: bx + 0.5, y: bh + 7, z: bz + 0.5, r: 2.4, color: '#bfe8ff' });
    s.act = { kind: 'vista', view: [bx + 0.5, bh + 6, bz - 0.5, bx + 0.5, bh + 4, bz + 0.5] };
    s.impostor.push({ x: bx + 0.5, y: bh + 3, z: bz + 0.5, w: 9, h: 6, d: 9, color: '#8a8f98' });
  }

  /** The Weeping Stair: a gorge stepping down in five pools, each spilling over its lip into the next. */
  function buildWeepingStair(s: Site, G: number) {
    const cx = Math.round(s.x), z0 = Math.round(s.z) - 32;
    rect(s, cx - 14, z0 - 4, cx + 14, z0 + 66);
    for (let t = 0; t < 5; t++) {
      const za = z0 + t * 13, top = G - t * 5; // the pool's water stands at top - 1
      for (let z = za; z < za + 13; z++) for (let x = cx - 12; x <= cx + 12; x++) {
        const half = 7 + Math.round(Math.sin((z + x * 0.3) * 0.35) * 1.5);
        const dx = Math.abs(x - cx);
        if (dx > half + 4) continue;
        if (dx > half) {
          // The gorge walls: mossy rock up to the old ground
          for (let y = top - 4; y < Math.max(top + 4, heightAt(x, z)); y++) O.set(x, y, z, hash2(x, y + z, 313) < 0.4 ? B.MossyStone : B.Stone);
          continue;
        }
        O.set(x, top - 4, z, B.Gravel);
        for (let y = top - 3; y < top - 1; y++) O.set(x, y, z, B.Water);
        for (let y = top - 1; y < G + 12; y++) O.set(x, y, z, B.Air);
        // The lip: a ledge of stone at the pool's downstream end with water spilling over the middle
        if (z === za + 12 && t < 4) {
          for (let y = top - 6; y < top - 1; y++) O.set(x, y, z, dx < 4 ? B.Water : B.MossyStone);
        }
      }
      for (const [gx, gz] of [[cx - 6, za + 4], [cx + 5, za + 8]]) O.set(gx, top - 1, gz, B.Glowcap);
      s.props.push({ t: 'furn', item: 'mushrooms', x: cx - 8.5, y: top - 1, z: za + 6.5, ry: t, tint: t });
    }
    // A footbridge over the top pool, trees on the banks
    for (let x = cx - 9; x <= cx + 9; x++) O.set(x, G - 1, z0 + 5, B.Planks);
    // Parapets along the bridge, only over the gap (not running on into the rock walls)
    for (let x = cx - 9; x <= cx + 9; x++) for (const z of [z0 + 4, z0 + 6]) {
      if (Math.abs(x - cx) > 7 + Math.round(Math.sin((z + x * 0.3) * 0.35) * 1.5)) continue;
      O.set(x, G, z, x % 3 === 0 ? B.Timber : B.DarkPlanks); O.set(x, G + 1, z, B.Barrier);
    }
    for (const [tx, tz] of [[cx - 14, z0 + 8], [cx + 14, z0 + 20], [cx - 14, z0 + 36], [cx + 14, z0 + 50]]) plantTree(tx, tz, heightAt(tx, tz), 0.6);
    s.act = { kind: 'scenic' };
  }

  /** The Kelpie Arch: a sea arch off the west cape, crystal in its veins, gulls on its crown. */
  function buildSeaArch(s: Site) {
    const cx = Math.round(s.x), cz = Math.round(s.z);
    for (let a = 0; a <= 64; a++) {
      const t = a / 64, ang = Math.PI * t;
      const z = cz + Math.round(Math.cos(ang) * 16), yTop = SEA + Math.round(Math.sin(ang) * 22) + 3;
      const legs = t < 0.12 || t > 0.88;
      for (let dz = -2; dz <= 2; dz++) for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx * 0.8, dz) > 3) continue;
        const x = cx + dx, zz = z + dz;
        const y0 = legs ? Math.min(heightAt(x, zz), SEA) - 1 : yTop - 4;
        for (let y = y0; y <= yTop; y++) O.set(x, y, zz, hash2(x, y, zz) < 0.04 ? B.Crystal : y > yTop - 1 && hash2(x, zz, 315) < 0.5 ? B.MossyStone : y < SEA + 2 ? B.Basalt : B.Stone);
      }
    }
    for (const [gz, gy] of [[cz - 3, SEA + 26], [cz + 2, SEA + 26], [cz + 6, SEA + 25]]) s.props.push({ t: 'furn', item: 'gull', x: cx + 0.5, y: gy, z: gz + 0.5, ry: gz });
    s.props.push({ t: 'glow', x: cx + 0.5, y: SEA + 18, z: cz + 0.5, r: 6, color: '#9fe8ff' });
    s.impostor.push({ x: cx, y: SEA + 12, z: cz - 16, w: 6, h: 24, d: 6, color: '#5a5a62' }, { x: cx, y: SEA + 12, z: cz + 16, w: 6, h: 24, d: 6, color: '#5a5a62' }, { x: cx, y: SEA + 23, z: cz, w: 6, h: 4, d: 34, color: '#5a5a62' });
    s.act = { kind: 'scenic' };
  }

  /**
   * The Stone King: a colossus standing knee-deep in the red sand of the barrens, crowned, a
   * shield at his side and his sword raised to the sky. Weathered and mossed; seen for miles.
   */
  function buildColossus(s: Site, G: number) {
    const cx = Math.round(s.x), cz = Math.round(s.z);
    rect(s, cx - 24, cz - 24, cx + 24, cz + 24);
    const stone = (x: number, y: number, z: number, id?: number) => O.set(x, y, z, id ?? (hash2(x * 3 + y, z, 317) < 0.16 ? B.MossyStone : hash2(z, x + y, 318) < 0.1 ? B.Cobble : B.StoneBrick));
    const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, id?: number) => {
      for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) stone(x, y, z, id);
    };
    /** A limb as a thick line between two points. */
    const limb = (a: [number, number, number], b: [number, number, number], r: number, id?: number) => {
      const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.5);
      for (let i = 0; i <= n; i++) {
        const t = i / n, px = a[0] + (b[0] - a[0]) * t, py = a[1] + (b[1] - a[1]) * t, pz = a[2] + (b[2] - a[2]) * t;
        for (let dy = -r; dy <= r; dy++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) if (Math.hypot(dx, dy, dz) <= r + 0.35) stone(Math.round(px + dx), Math.round(py + dy), Math.round(pz + dz), id);
      }
    };
    const y0 = G - 3;
    // Legs, knee-deep in a drift
    box(cx - 6, y0, cz - 3, cx - 2, G + 13, cz + 2);
    box(cx + 2, y0, cz - 3, cx + 6, G + 13, cz + 2);
    box(cx - 7, G + 10, cz - 4, cx + 7, G + 13, cz + 3, B.Cobble); // the skirt of mail
    // Torso, belt and breastplate
    box(cx - 7, G + 14, cz - 4, cx + 7, G + 27, cz + 3);
    box(cx - 7, G + 15, cz - 4, cx + 7, G + 16, cz + 3, B.TerraBrown);
    for (let y = G + 18; y <= G + 26; y++) O.set(cx, y, cz + 4, B.Cobble);
    // Shoulders, pauldrons
    box(cx - 10, G + 24, cz - 4, cx - 7, G + 28, cz + 3, B.Cobble);
    box(cx + 7, G + 24, cz - 4, cx + 10, G + 28, cz + 3, B.Cobble);
    // Head: a squared face, brows, eyes, nose, a beard, and the crown's points
    box(cx - 3, G + 28, cz - 3, cx + 3, G + 36, cz + 3);
    for (const ex of [cx - 2, cx + 2]) { O.set(ex, G + 33, cz + 4, B.Basalt); O.set(ex, G + 34, cz + 4, B.StoneBrick); }
    O.set(cx, G + 32, cz + 4, B.Cobble); O.set(cx, G + 33, cz + 4, B.Cobble);
    box(cx - 2, G + 28, cz + 4, cx + 2, G + 30, cz + 4, B.Cobble);
    for (let i = -3; i <= 3; i++) for (const z of [cz - 3, cz + 3]) { O.set(cx + i, G + 37, z, B.TerraCream); if (i % 2 === 0) O.set(cx + i, G + 38, z, B.TerraCream); }
    for (let k = -3; k <= 3; k++) for (const x of [cx - 3, cx + 3]) { O.set(x, G + 37, cz + k, B.TerraCream); if (k % 2 === 0) O.set(x, G + 38, cz + k, B.TerraCream); }
    // His left arm down at his side to a great round shield
    limb([cx - 9, G + 25, cz], [cx - 10, G + 15, cz + 2], 2);
    for (let dy = -6; dy <= 6; dy++) for (let dz = -6; dz <= 6; dz++) if (Math.hypot(dy, dz) <= 6.3) stone(cx - 13, G + 14 + dy, cz + 2 + dz, Math.hypot(dy, dz) > 5.3 ? B.TerraCream : Math.hypot(dy, dz) < 1.5 ? B.TerraBrown : undefined);
    // His right arm raised, the sword held up to the sky
    limb([cx + 9, G + 26, cz], [cx + 13, G + 33, cz + 1], 2);
    limb([cx + 13, G + 33, cz + 1], [cx + 14, G + 40, cz + 1], 2);
    box(cx + 12, G + 41, cz - 3, cx + 16, G + 41, cz + 5, B.TerraCream); // the cross-guard
    box(cx + 14, G + 38, cz + 1, cx + 14, G + 42, cz + 1, B.DarkPlanks); // the grip
    const tip = Math.min(BUILD_SY - 3, G + 60);
    for (let y = G + 42; y <= tip; y++) for (const dz of [0, 1, 2]) for (const dx of y > tip - 3 ? [0] : [-1, 0]) O.set(cx + 14 + dx, y, cz + dz, dz === 1 ? B.StoneBrick : B.Stone);
    // Drifts round his legs, sand everywhere
    for (let dz = -16; dz <= 16; dz++) for (let dx = -16; dx <= 16; dx++) {
      const d = Math.hypot(dx, dz);
      if (d > 16) continue;
      const x = cx + dx, z = cz + dz, h = Math.round(Math.max(0, 5 - d * 0.45) + hash2(x, z, 319) * 1.5);
      for (let y = heightAt(x, z) - 1; y < G - 1 + h; y++) O.set(x, y, z, B.RedSand);
      O.set(x, G - 2 + h, z, B.RedSand);
    }
    s.impostor.push({ x: cx, y: G + 20, z: cz, w: 14, h: 40, d: 8, color: '#8a8070' }, { x: cx + 14, y: G + 50, z: cz + 1, w: 2, h: 20, d: 3, color: '#9a9488' });
    s.act = { kind: 'scenic' };
  }

  /** The drowned bell-tower: a church of the old coast, the sea come in over it; the tower stands. */
  function buildDrownedTower(s: Site) {
    const cx = Math.round(s.x), cz = Math.round(s.z);
    for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
      const shell = Math.abs(dx) === 3 || Math.abs(dz) === 3;
      const topY = SEA + 12 - (shell ? Math.floor(hash2(dx, dz, 321) * 4) : 0);
      for (let y = heightAt(cx + dx, cz + dz) - 1; y < topY; y++) {
        if (!shell && y > SEA) { O.set(cx + dx, y, cz + dz, B.Air); continue; }
        const win = shell && (y - SEA) % 5 === 3 && (dx === 0 || dz === 0);
        O.set(cx + dx, y, cz + dz, win ? B.Window : hash2(dx, y, dz) < 0.3 ? B.MossyStone : B.StoneBrick);
      }
    }
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) O.set(cx + dx, SEA + 1, cz + dz, B.Planks); // a floor above the water
    // The nave's walls under the water, arches breaking the surface here and there
    for (let i = -14; i <= 14; i++) for (const side of [-6, 6]) {
      const x = cx + side, z = cz + 6 + i;
      if (i < 4 && i > -4) continue;
      const top = i % 5 === 0 ? SEA + 3 : SEA - 1 - (Math.abs(i) % 3);
      for (let y = heightAt(x, z) - 1; y < top; y++) O.set(x, y, z, hash2(x, y, z) < 0.5 ? B.MossyCobble : B.StoneBrick);
    }
    s.props.push({ t: 'glow', x: cx + 0.5, y: SEA + 13, z: cz + 0.5, r: 4, color: '#ffd8a0' }, { t: 'furn', item: 'gull', x: cx + 2.5, y: SEA + 12, z: cz + 2.5, ry: 1 });
    s.impostor.push({ x: cx + 0.5, y: SEA + 6, z: cz + 0.5, w: 7, h: 12, d: 7, color: '#7a7e86' });
    s.act = { kind: 'scenic' };
  }

  /** Mortar and stone for drowned walls: mostly weed-grown, some still dressed. */
  function drownedStone(x: number, y: number, z: number): number {
    const r = hash2(x * 5 + y, z, 333);
    return r < 0.5 ? B.MossyCobble : r < 0.75 ? B.Cobble : r < 0.9 ? B.StoneBrick : B.MossyStone;
  }

  /**
   * A cottage gone under the sea: four walls broken off at different heights, the door gap, a
   * window or two, the chimney end standing tallest and its fallen stones on the sea bed. Built on
   * a level floor cut into the slope. Returns the floor height.
   */
  function drownedCottage(s: Site, x0: number, z0: number, w: number, d: number, door: 'n' | 's') {
    const x1 = x0 + w - 1, z1 = z0 + d - 1;
    let sum = 0, n = 0;
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { sum += heightAt(x, z); n++; }
    const F = Math.round(sum / n);
    const doorX = x0 + Math.floor(w / 2), doorZ = door === 'n' ? z0 : z1;
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      const g = heightAt(x, z);
      for (let y = Math.min(g, F) - 1; y < F; y++) O.set(x, y, z, y === F - 1 ? (hash2(x, z, 334) < 0.6 ? B.Cobble : B.Gravel) : B.Stone);
      for (let y = F; y < g; y++) O.set(x, y, z, B.Water);
      const edge = x === x0 || x === x1 || z === z0 || z === z1;
      if (!edge) continue;
      const corner = (x === x0 || x === x1) && (z === z0 || z === z1);
      const chimney = x === x1 && !corner;
      const top = Math.min(SEA - 3, F + (corner ? 4 : chimney ? 5 : 1 + Math.floor(hash2(x, z, 335) * 3)));
      for (let y = F; y < top; y++) {
        if (x === doorX && z === doorZ && y < F + 2) continue; // the doorway
        if (!corner && y === F + 1 && (x + z) % 4 === 0 && !(z === doorZ && Math.abs(x - doorX) < 2)) continue; // a window
        O.set(x, y, z, drownedStone(x, y, z));
      }
    }
    // The chimney's fallen stones, scattered off the gable end
    for (let k = 0; k < 4; k++) {
      const fx = x1 + 1 + Math.floor(hash2(x0, k, 336) * 3), fz = z0 + Math.floor(hash2(z0, k, 337) * d);
      O.set(fx, heightAt(fx, fz), fz, drownedStone(fx, 0, fz));
    }
    rect(s, x0, z0, x1, z1);
    return F;
  }

  /**
   * Holmsey, the drowned parish: the sea came in over the village round the bell-tower long ago,
   * and the cottages stand roofless down the slope of the sea bed, the lane still cobbled between
   * them and the churchyard's stones leaning. Sharks hunt the lane and the bell-manes drift over the
   * square; the conger the Gullmouth boats call Old Sexton lives in the nave. A delve you swim.
   */
  function buildHolmsey(s: Site) {
    const T = { x: 1560, z: 1500 }; // the bell-tower (buildDrownedTower)
    const spawns: [number, number, number, string][] = [];
    const caches: [number, number, number][] = [];
    const glow = (x: number, y: number, z: number, color = '#7fe8d0', r = 3) => s.props.push({ t: 'glow', x, y, z, r, color });
    // The lane, east from the shallows to the church door, widening into the market square
    const lane = [[1474, 1500], [1500, 1500], [1508, 1500], [1530, 1501], [1548, 1503], [1554, 1506]];
    for (let i = 0; i < lane.length - 1; i++) {
      const [ax, az] = lane[i], [bx, bz] = lane[i + 1];
      const steps = Math.max(Math.abs(bx - ax), Math.abs(bz - az));
      for (let k = 0; k <= steps; k++) {
        const x = Math.round(ax + ((bx - ax) * k) / steps), z = Math.round(az + ((bz - az) * k) / steps);
        const half = x >= 1498 && x <= 1510 ? 4 : 1;
        for (let w = -half; w <= half; w++) {
          const Z = z + w;
          if (hash2(x, Z, 338) < 0.12) continue; // stones lifted by the sea
          O.set(x, heightAt(x, Z) - 1, Z, hash2(x, Z, 339) < 0.55 ? B.MossyCobble : hash2(x, Z, 340) < 0.5 ? B.Cobble : B.Gravel);
        }
      }
    }
    // The market cross in the square: three steps, a shaft, the arms
    {
      const cx = 1504, cz = 1500, g = heightAt(cx, cz);
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) O.set(cx + dx, g, cz + dz, B.StoneBrick);
      const top = Math.min(SEA - 2, g + 6);
      for (let y = g + 1; y < top; y++) O.set(cx, y, cz, y === g + 1 ? B.StoneBrick : B.MossyStone);
      O.set(cx - 1, top - 2, cz, B.MossyStone); O.set(cx + 1, top - 2, cz, B.MossyStone);
      glow(cx + 0.5, top, cz + 0.5);
      rect(s, cx - 1, cz - 1, cx + 1, cz + 1);
    }
    // The cottages either side of the lane, the reeve's house and the Bell inn the biggest
    const houses: [number, number, number, number, 'n' | 's'][] = [
      [1478, 1489, 7, 5, 's'], [1489, 1490, 6, 5, 's'], [1480, 1504, 7, 6, 'n'], [1492, 1505, 6, 5, 'n'],
      [1512, 1487, 8, 6, 's'], [1515, 1506, 6, 5, 'n'], [1524, 1507, 7, 5, 'n'], [1523, 1484, 9, 7, 's'],
    ];
    houses.forEach(([x, z, w, d, door], i) => {
      const F = drownedCottage(s, x, z, w, d, door);
      const mx = x + w / 2, mz = z + d / 2;
      // A table and a stool still where they were; the reeve's strongbox and the inn's cash chest
      s.props.push({ t: 'furn', item: i % 2 ? 'stool' : 'table', x: mx - 1, y: F, z: mz, ry: i });
      if (i === 4 || i === 7) {
        caches.push([x + 1.5, F, z + 1.5]);
        s.props.push({ t: 'furn', item: 'chest', x: x + 1.5, y: F, z: z + 1.5, ry: Math.PI / 2 });
        glow(x + 1.5, F + 1, z + 1.5, '#ffd890', 2);
      }
      if (i % 3 === 0) spawns.push([mx, F + 2.5, mz + (door === 's' ? 6 : -6), i % 2 ? 'porbeagle' : 'blueshark']);
    });
    // The churchyard north of the lane: a low wall, a lychgate gap, the stones leaning every way
    {
      const x0 = 1534, z0 = 1480, x1 = 1550, z1 = 1494;
      for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
        const edge = x === x0 || x === x1 || z === z0 || z === z1;
        if (edge && !(z === z1 && (x === 1541 || x === 1542))) O.set(x, heightAt(x, z), z, drownedStone(x, 1, z));
        else if (!edge && x % 3 === 0 && z % 3 === 1 && hash2(x, z, 341) < 0.8) {
          const g = heightAt(x, z), h = hash2(x, z, 342) < 0.3 ? 1 : 2;
          for (let y = g; y < g + h; y++) O.set(x, y, z, hash2(x, z, 343) < 0.5 ? B.MossyStone : B.StoneBrick);
        }
      }
      rect(s, x0, z0, x1, z1);
    }
    // The nave: Old Sexton's, with what the parish saved behind him
    const nave = { x: T.x + 0.5, z: T.z + 15.5 };
    const ng = heightAt(Math.floor(nave.x), Math.floor(nave.z));
    for (let dz = -4; dz <= 4; dz++) for (let dx = -5; dx <= 5; dx++) O.set(T.x + dx, heightAt(T.x + dx, T.z + 15 + dz) - 1, T.z + 15 + dz, (dx + dz) % 3 ? B.StoneBrick : B.MossyStone); // flagstones
    glow(nave.x, ng + 3, nave.z, '#9fe8ff', 4);
    s.props.push({ t: 'furn', item: 'chest', x: T.x + 0.5, y: heightAt(T.x, T.z + 19), z: T.z + 19.5, ry: Math.PI });
    rect(s, T.x - 6, T.z - 8, T.x + 6, T.z + 20);
    // Over the square, the bell-manes; down the slope, the sharks
    spawns.push([1504.5, heightAt(1504, 1496) + 4, 1496.5, 'bellmane'], [1520.5, heightAt(1520, 1500) + 4, 1500.5, 'bellmane'], [1540.5, heightAt(1540, 1500) + 5, 1500.5, 'blueshark']);
    s.act = { kind: 'delve', spawns, boss: [nave.x, ng + 2, nave.z, 'sexton'], chest: [T.x + 0.5, heightAt(T.x, T.z + 19), T.z + 19.5], caches };
  }

  /**
   * A hull settled on the sea bed, keel along x (or z) with the bow at the far end: narrow at the
   * keel and flaring out to the gunwale, fine at the bow with a stem post standing proud, square at
   * the transom, ribs every third frame, planks stove in between them, and heeled over by `heel`
   * blocks at the rail. `broken`: the frame where she broke her back (two frames gone, ragged either side).
   */
  function sunkenHull(x0: number, z0: number, len: number, alongZ: boolean, heel: number, broken = -1): number {
    const at = (i: number, w: number): [number, number] => (alongZ ? [x0 + w, z0 + i] : [x0 + i, z0 + w]);
    const D = 4;
    const beam = (i: number) => { const t = i / (len - 1); return t > 0.68 ? 3 * Math.cos(((t - 0.68) / 0.32) * (Math.PI / 2)) + 0.4 : t < 0.1 ? 2.4 + (t / 0.1) * 0.6 : 3; };
    let sum = 0;
    for (let i = 0; i < len; i++) sum += heightAt(...at(i, 0));
    const ky = Math.round(sum / len);
    for (let i = 0; i < len; i++) {
      if (i === broken || i === broken + 1) continue;
      const ragged = broken >= 0 && (i === broken - 1 || i === broken + 2);
      const rib = i % 3 === 0;
      for (let k = 0; k <= D; k++) {
        const hw = Math.round(beam(i) * (0.3 + 0.7 * Math.sqrt(k / D)));
        const off = Math.round((heel * k) / D), y = Math.min(SEA - 2, ky + k);
        if (ragged && k > 1 && hash2(i, k, 348) < 0.6) continue;
        for (let w = -hw; w <= hw; w++) {
          const [X, Z] = at(i, w + off);
          const shell = Math.abs(w) === hw;
          if (k === 0) {
            O.set(X, y, Z, w === 0 ? B.Timber : B.Planks);
            for (let yy = heightAt(X, Z); yy < y; yy++) O.set(X, yy, Z, B.Sand); // she's settled into a bank of sand
            continue;
          }
          if (!shell) {
            if (k === 1) O.set(X, y, Z, B.Planks); // the floor of the hold
            else if (k === D && i % 4 === 2) O.set(X, y, Z, B.Timber); // what's left of the deck beams
            else if (i === 0) O.set(X, y, Z, B.Planks); // the transom
            continue;
          }
          if (!rib && k > 1 && k < D && hash2(X * 3 + y, Z, 344) < 0.2) continue; // stove-in planks
          O.set(X, y, Z, k === D || rib ? B.Timber : k % 2 ? B.Planks : B.DarkPlanks);
        }
      }
    }
    // The stem post, standing up past the rail at the bow
    if (broken !== len - 2) for (let k = D; k <= D + 2; k++) {
      const [X, Z] = at(len - 1, Math.round(heel * Math.min(1, k / D)));
      O.set(X, Math.min(SEA - 2, ky + k), Z, B.Timber);
    }
    return ky;
  }

  /**
   * The Grindles: a reef of black rock off the Fleet Coast, one stack just breaking the surface to
   * mark it, and on the sand between the stacks the ships it caught: the brig Margery on her side,
   * a fishing smack broken in two, a stone barge with her cargo spilled. Congers live in the rock and
   * thornbacks lie on the sand. Sunken chests in all three wrecks and one in the reef.
   */
  function buildGrindles(s: Site) {
    const cx = Math.round(s.x), cz = Math.round(s.z);
    const caches: [number, number, number][] = [];
    const spawns: [number, number, number, string][] = [];
    const glow = (x: number, y: number, z: number, color = '#ffd890', r = 2) => s.props.push({ t: 'glow', x, y, z, r, color });
    // The reef: stacks of dark rock, ragged-sided, the Grindle Stone itself standing out of the water
    const stacks: [number, number, number, number][] = [[cx, cz, 4, SEA + 3], [cx - 18, cz + 10, 3, SEA - 3], [cx + 16, cz - 12, 3, SEA - 4], [cx + 22, cz + 14, 2, SEA - 5], [cx - 10, cz - 20, 3, SEA - 4], [cx - 26, cz - 6, 2, SEA - 6]];
    for (const [sx, sz, r, top] of stacks) {
      for (let dz = -r - 1; dz <= r + 1; dz++) for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.hypot(dx, dz) + hash2(sx + dx, sz + dz, 345) * 1.4;
        if (d > r + 0.6) continue;
        const X = sx + dx, Z = sz + dz;
        const h = Math.round(top - (d / (r + 0.6)) ** 2 * (top - heightAt(X, Z)) * 0.9);
        for (let y = heightAt(X, Z) - 1; y < h; y++) O.set(X, y, Z, hash2(X, y, Z * 3) < 0.25 ? B.MossyStone : hash2(X, y, Z) < 0.5 ? B.Basalt : B.Stone);
      }
      rect(s, sx - r - 1, sz - r - 1, sx + r + 1, sz + r + 1);
      spawns.push([sx + r + 2.5, heightAt(sx + r + 2, sz) + 1.5, sz + 0.5, 'conger']);
    }
    s.props.push({ t: 'furn', item: 'gull', x: cx + 0.5, y: SEA + 3, z: cz + 0.5, ry: 2 });
    // A cache in a crevice of the Grindle Stone's foot
    {
      const x = cx + 5, z = cz + 2, y = heightAt(x, z);
      caches.push([x + 0.5, y, z + 0.5]);
      s.props.push({ t: 'furn', item: 'chest', x: x + 0.5, y, z: z + 0.5, ry: -Math.PI / 2 });
      glow(x + 0.5, y + 1, z + 0.5);
    }
    // The Margery, on her side between the stacks
    const margery = sunkenHull(cx - 14, cz + 18, 22, false, 2);
    for (let k = 0; k < 9; k++) O.set(cx - 2 + k, heightAt(cx - 2 + k, cz + 24), cz + 24, B.OakLog); // her mainmast, fallen across the sand
    {
      const x = cx - 4, z = cz + 18, y = margery + 2;
      caches.push([x + 0.5, y, z + 0.5]);
      s.props.push({ t: 'furn', item: 'chest', x: x + 0.5, y, z: z + 0.5, ry: 0 }, { t: 'barrel', x: x - 2.5, y, z: z + 0.5, ry: 0.4 }, { t: 'crate', x: x + 3.5, y, z: z + 1.5, ry: 0.2 });
      glow(x + 0.5, y + 1, z + 0.5);
    }
    rect(s, cx - 15, cz + 14, cx + 9, cz + 25);
    // The smack, broken in two
    const smack = sunkenHull(cx + 10, cz - 4, 12, true, -1, 5);
    {
      const x = cx + 10, z = cz + 4, y = smack + 2; // in her hold, forward of the break
      caches.push([x + 0.5, y, z + 0.5]);
      s.props.push({ t: 'furn', item: 'chest', x: x + 0.5, y, z: z + 0.5, ry: Math.PI / 2 });
      glow(x + 0.5, y + 1, z + 0.5);
    }
    rect(s, cx + 6, cz - 5, cx + 14, cz + 9);
    // The barge, her cargo of dressed stone spilled down the sand
    sunkenHull(cx - 30, cz - 18, 12, true, 0);
    for (let k = 0; k < 7; k++) {
      const x = cx - 26 + Math.floor(hash2(k, 1, 346) * 6), z = cz - 12 + Math.floor(hash2(k, 2, 347) * 8);
      O.set(x, heightAt(x, z), z, B.StoneBrick);
    }
    {
      const x = cx - 24, z = cz - 9, y = heightAt(x, z);
      caches.push([x + 0.5, y, z + 0.5]);
      s.props.push({ t: 'furn', item: 'chest', x: x + 0.5, y, z: z + 0.5, ry: 1.2 }, { t: 'crate', x: x + 2.5, y, z: z + 1.5, ry: 0.7 });
      glow(x + 0.5, y + 1, z + 0.5);
    }
    rect(s, cx - 33, cz - 19, cx - 20, cz - 5);
    spawns.push([cx - 6.5, heightAt(cx - 6, cz) + 0.8, cz + 0.5, 'thornray'], [cx + 2.5, heightAt(cx + 2, cz - 14) + 0.8, cz - 13.5, 'thornray']);
    s.act = { kind: 'dive', spawns, caches };
    s.impostor.push({ x: cx + 0.5, y: SEA + 1.5, z: cz + 0.5, w: 6, h: 3, d: 6, color: '#3a3a3e' });
  }

  /**
   * The outer lands' towns, on one plan round a square: the inn on its north-west corner, the store
   * on its north-east, houses round the rest (the road comes in on the open side), the Charter Post
   * sign on the square, and each town's own trade at its edge. Cragsby, on the Gannet Cliffs: stone
   * and slate, the fowlers' rope and the egg store. Holme Staithe, on the Wrath Levels: plaster and
   * thatch, the staithe out into its mere, eel traps and reed stacks, and Harrowgate's new sluice on
   * the drain north of the town. Scarrow Tor, on Tolmen Moor: granite and slate, peat stacks, a
   * pony pound, and the tor with its holed stone.
   */
  function buildOuterTown(s: Site, G: number, kind: 'cragsby' | 'holme' | 'scarrow') {
    // Cragsby's green: the Callis brig's figurehead the gale threw up (data/content/gannetMore.ts, What the Sea Brought)
    if (kind === 'cragsby') s.props.push({ t: 'monument', monument: 'spfigure', x: 243.5, y: G, z: -1008.5, ry: Math.PI * 0.75 });
    const cx = Math.round(s.x), cz = Math.round(s.z);
    const roof: PropDesc['mat'] = kind === 'holme' ? 'thatch' : 'slate';
    const wall = kind === 'holme' ? B.Plaster : B.StoneBrick;
    pave(cx - 7, cz - 7, cx + 7, cz + 7, G, kind === 'scarrow' ? 'flag' : 'cobble');
    house(s, cx - 19, cz - 17, 12, 8, 2, G, roof, 's', { wall, role: 'inn' });
    house(s, cx + 8, cz - 16, 8, 7, 1, G, roof, 's', { wall, role: 'shop' });
    const homes: [number, number, number, number, 'n' | 's' | 'e' | 'w'][] = [[cx - 20, cz + 9, 7, 6, 'n'], [cx - 9, cz + 10, 7, 6, 'n'], [cx + 9, cz + 9, 7, 6, 'n'], [cx - 22, cz - 4, 6, 7, 'e']];
    homes.forEach(([x, z, w, d, door], i) => house(s, x, z, w, d, i === 1 ? 2 : 1, G, roof, door, { wall: kind !== 'holme' && i % 2 ? B.Stone : wall, closed: i !== 0, role: i === 0 ? 'home' : undefined }));
    for (const [lx, lz] of [[-6.5, -6.5], [7.5, -6.5], [-6.5, 7.5], [7.5, 7.5]]) s.props.push({ t: 'lantern', x: cx + lx, y: G, z: cz + lz });
    s.props.push({ t: 'bench', x: cx - 3, y: G, z: cz + 4.5, ry: 0 }, { t: 'bench', x: cx + 4, y: G, z: cz - 3.5, ry: Math.PI });
    if (kind === 'scarrow') {
      // A market cross of moor granite: two steps, the shaft and its arms
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) O.set(cx + dx, G, cz + dz, B.StoneBrick);
      for (let y = G + 1; y < G + 6; y++) O.set(cx, y, cz, B.Stone);
      O.set(cx - 1, G + 4, cz, B.Stone); O.set(cx + 1, G + 4, cz, B.Stone);
    } else {
      s.props.push({ t: 'well', x: cx + 0.5, y: G, z: cz + 0.5 });
      for (const [bx, bz] of [[cx, cz], [cx + 1, cz], [cx, cz + 1], [cx + 1, cz + 1]]) block2(bx, bz, G);
    }
    rect(s, cx - 2, cz - 2, cx + 2, cz + 2);

    if (kind === 'cragsby') {
      // The egg store, east of the square, and the fowlers' rope by the inn
      house(s, cx + 18, cz - 3, 6, 6, 1, G, 'slate', 'w', { wall: B.StoneBrick, role: 'store', chimney: false });
      s.props.push({ t: 'sign', x: cx + 16.5, y: G, z: cz + 4.5, ry: Math.PI / 2, text: 'Egg store' });
      for (const [fx, fz, ry] of [[-15.5, -7.6, 0], [-13, -7.8, 1.2], [14.6, 1.5, 2.1]] as const) s.props.push({ t: 'furn', item: 'coil', x: cx + fx, y: G, z: cz + fz, ry });
      s.props.push({ t: 'crate', x: cx + 15.4, y: G, z: cz - 1.6 }, { t: 'crate', x: cx + 15.4, y: G + 0.6, z: cz - 1.4 }, { t: 'barrel', x: cx + 15.2, y: G, z: cz + 2.8 });
      drystone(cx - 32, cz - 26, cx + 30, cz - 26);
      s.impostor.push({ x: cx - 13, y: G + 5, z: cz - 13, w: 12, h: 10, d: 8, color: '#8a8a8e' });
    } else if (kind === 'holme') {
      // The staithe: a timber landing stage out over the mere, eel traps along it, reed stacked to dry
      const jx0 = cx - 27, jx1 = cx - 36, jz = cz + 3;
      for (let x = jx1; x <= jx0; x++) for (let z = jz; z <= jz + 2; z++) {
        O.set(x, G - 1, z, (x + z) % 3 ? B.Planks : B.DarkPlanks);
        clearUp(x, z, G, G + 4);
        if ((x - jx1) % 4 === 0 && z !== jz + 1) for (let y = SEA - 4; y < G - 1; y++) O.set(x, y, z, B.OakLog);
      }
      for (let i = 0; i < 3; i++) s.props.push({ t: 'barrel', x: jx1 + 1.5 + i * 2.5, y: G, z: jz + 2.6, ry: i });
      s.props.push({ t: 'furn', item: 'coil', x: jx1 + 1.2, y: G, z: jz + 0.6, ry: 0.4 });
      rect(s, jx1, jz, jx0, jz + 2);
      for (const [hx, hz] of [[cx - 16, cz + 20], [cx - 12, cz + 21], [cx + 18, cz + 14]]) haystack(hx, hz, 2);
      // The old road the falling water has let up, west of the mere (data/content/holmeSunday.ts, The Old Road): split oak
      // laid end to end in black peat between two rows of stakes, out to a ring of nine posts at the old water's edge
      {
        const ax = cx - 57, az = cz + 11, bx = cx - 77, bz = cz + 24;
        const n = Math.ceil(Math.hypot(bx - ax, bz - az));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(ax + ((bx - ax) * i) / n), z = Math.round(az + ((bz - az) * i) / n), h = heightAt(x, z);
          for (const dz of [-2, -1, 1, 2]) if (hash2(x, z + dz, 41) > 0.35) O.set(x, h - 1, z + dz, B.Peat);
          if (hash2(x, z, 43) > 0.12) O.set(x, h - 1, z, B.DarkPlanks); // a timber or two rotted out
          if (i % 3 === 0) for (const dz of [-1, 1]) if (hash2(x, z + dz, 47) > 0.2) O.set(x, h, z + dz, B.PineLog);
        }
        const rx = cx - 79.5, rz = cz + 26.5;
        for (let k = 0; k < 9; k++) {
          const a = (k / 9) * Math.PI * 2, px = Math.round(rx + Math.cos(a) * 3.5 - 0.5), pz = Math.round(rz + Math.sin(a) * 3.5 - 0.5), h = heightAt(px, pz);
          for (let y = 0; y < (k % 3 === 1 ? 1 : 2); y++) O.set(px, h + y, pz, B.PineLog);
        }
        for (let x = Math.floor(rx) - 2; x <= Math.floor(rx) + 2; x++) for (let z = Math.floor(rz) - 2; z <= Math.floor(rz) + 2; z++) if (Math.hypot(x + 0.5 - rx, z + 0.5 - rz) < 2.6) O.set(x, heightAt(x, z) - 1, z, B.Peat);
        // (no trees on the road or in the ring: the fen's been under water till this year)
        for (let k = 0; k < 4; k++) { const x = ax + ((bx - ax) * k) / 3, z = az + ((bz - az) * k) / 3; rect(s, x - 2, z - 2, x + 2, z + 2); }
        rect(s, rx - 4, rz - 4, rx + 4, rz + 4);
      }
      // Harrowgate's sluice on the new drain, north of the town: stone cheeks, a timber gate between
      const sx = cx + 26, sz = cz - 34;
      for (let z = sz - 14; z <= sz + 14; z++) for (let x = sx - 1; x <= sx + 1; x++) {
        for (let y = SEA - 3; y < heightAt(x, z) + 1; y++) O.set(x, y, z, y < SEA ? B.Water : B.Air);
        O.set(x, SEA - 4, z, B.Clay);
      }
      for (const dx of [-2, 2]) for (let y = SEA - 4; y < SEA + 3; y++) O.set(sx + dx, y, sz, B.StoneBrick);
      for (let x = sx - 1; x <= sx + 1; x++) for (let y = SEA - 3; y < SEA + 2; y++) O.set(x, y, sz, B.DarkPlanks);
      for (let x = sx - 2; x <= sx + 2; x++) O.set(x, SEA + 3, sz, B.Timber);
      s.props.push({ t: 'furn', item: 'coil', x: sx + 3.5, y: heightAt(sx + 3, sz), z: sz + 1.5, ry: 1 }, { t: 'sign', x: sx + 3.5, y: heightAt(sx + 3, sz - 2), z: sz - 1.5, ry: -Math.PI / 2, text: 'H. & D. Drain No. 4' });
      rect(s, sx - 3, sz - 14, sx + 3, sz + 14);
      s.impostor.push({ x: cx - 13, y: G + 5, z: cz - 13, w: 12, h: 10, d: 8, color: '#c8b070' });
    } else {
      // Peat stacked by the doors, a pony pound in drystone, and the tor with its holed stone
      for (const [px, pz] of [[cx - 14, cz + 5], [cx + 17, cz + 7], [cx - 25, cz + 4]]) for (let y = 0; y < 2; y++) for (let k = 0; k < 2; k++) O.set(px + k, heightAt(px, pz) + y, pz, B.Loam);
      const fx = cx + 24, fz = cz - 8;
      drystone(fx - 6, fz - 5, fx + 6, fz - 5); drystone(fx - 6, fz + 5, fx + 6, fz + 5);
      drystone(fx + 6, fz - 5, fx + 6, fz + 5); drystone(fx - 6, fz - 5, fx - 6, fz + 5, [[fx - 6, fz]]);
      haystack(fx + 2, fz - 2, 2);
      const tx = cx + 22, tz = cz + 24;
      tor(tx, tz);
      // The holed stone: a slab of granite on its edge, a hole through it a child can be passed through
      const hx = tx - 9, hz = tz + 3, hg = heightAt(hx, hz);
      for (let dx = -2; dx <= 2; dx++) for (let y = hg - 1; y < hg + 5; y++) {
        const hole = (dx === 0 || dx === -1) && (y === hg + 2 || y === hg + 3);
        const edge = (Math.abs(dx) === 2 && y >= hg + 4);
        if (!hole && !edge) O.set(hx + dx, y, hz, hash2(hx + dx, y, hz) < 0.3 ? B.MossyStone : B.Stone);
      }
      rect(s, hx - 3, hz - 1, hx + 3, hz + 1);
      s.impostor.push({ x: tx, y: heightAt(tx, tz) + 5, z: tz, w: 10, h: 10, d: 9, color: '#7a7a76' });
    }
  }

  /** A tor: granite boulders stacked in rounded layers, weathered to steps you could climb. */
  function tor(x: number, z: number) {
    const g = heightAt(x, z);
    const layers: [number, number, number, number][] = [[0, 0, 5.2, 4], [1, -1, 4.2, 4], [-1, 1, 3.2, 3], [0, 0, 2.2, 3]];
    let y = g - 1;
    for (const [ox, oz, r, h] of layers) {
      for (let dz = -6; dz <= 6; dz++) for (let dx = -6; dx <= 6; dx++) {
        if (Math.hypot(dx - ox, (dz - oz) * 1.15) > r + hash2(x + dx, z + dz, 348) * 0.8) continue;
        for (let k = 0; k < h; k++) O.set(x + dx, y + k, z + dz, hash2(x + dx, y + k, z + dz) < 0.22 ? B.MossyStone : B.Stone);
      }
      y += h;
    }
  }

  /** The Kingfisher Steps: terraced pools of pale mineral stone, each spilling into the one below. */
  function buildKingfisherSteps(s: Site, G: number) {
    const cx = Math.round(s.x), cz = Math.round(s.z);
    rect(s, cx - 18, cz - 18, cx + 18, cz + 22);
    for (let t = 0; t < 7; t++) {
      const pz = cz - 14 + t * 5, py = G + 4 - t, r = 7 + (t % 3);
      for (let dz = -3; dz <= 3; dz++) for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx / r, dz / 3.4);
        if (d > 1) continue;
        const x = cx + dx + Math.round(Math.sin(t * 1.7) * 3), z = pz + dz;
        for (let y = Math.min(heightAt(x, z), py) - 1; y < py; y++) O.set(x, y, z, B.TerraCream);
        if (d < 0.82) O.set(x, py - 1, z, B.Water);
        else O.set(x, py, z, B.TerraCream);
        clearUp(x, z, py + (d < 0.82 ? 0 : 1), py + 6);
      }
    }
    s.props.push({ t: 'furn', item: 'gull', x: cx + 4.5, y: G + 5, z: cz - 13.5, ry: 2 });
    for (const [tx, tz] of [[cx - 15, cz - 6], [cx + 15, cz + 4], [cx - 13, cz + 16]]) plantTree(tx, tz, heightAt(tx, tz), 0.5);
    s.act = { kind: 'scenic' };
  }

  /** The Kettle: the crater a star blew in the highland, crystal spires grown where it lay. */
  function buildGreatStarfall(s: Site, G: number) {
    const cx = Math.round(s.x), cz = Math.round(s.z);
    rect(s, cx - 34, cz - 34, cx + 34, cz + 34);
    for (let dz = -32; dz <= 32; dz++) for (let dx = -32; dx <= 32; dx++) {
      const d = Math.hypot(dx, dz) / 28;
      if (d > 1.15) continue;
      const x = cx + dx, z = cz + dz;
      const g = heightAt(x, z);
      if (d < 1) {
        const floor = G - Math.round((1 - d * d) * 10);
        for (let y = floor; y < Math.max(g, G) + 4; y++) O.set(x, y, z, B.Air);
        O.set(x, floor - 1, z, d < 0.35 ? B.Basalt : hash2(x, z, 323) < 0.2 ? B.Crystal : B.Gravel);
      } else {
        for (let y = g; y < G + 3 - Math.round((d - 1) * 20); y++) O.set(x, y, z, B.Basalt); // the thrown-up rim
      }
    }
    for (let i = 0; i < 9; i++) {
      const a = i * 2.39, r = i === 0 ? 0 : 3 + (i % 4) * 2.5, h = 14 - (i === 0 ? 0 : 4 + (i % 3) * 2);
      const x = cx + Math.round(Math.cos(a) * r), z = cz + Math.round(Math.sin(a) * r), floor = G - 10;
      for (let y = floor; y < floor + h; y++) for (const [dx, dz] of y < floor + h - 3 ? [[0, 0], [1, 0], [0, 1]] : [[0, 0]]) O.set(x + dx, y, z + dz, B.Crystal);
      s.props.push({ t: 'glow', x: x + 0.5, y: floor + h - 1, z: z + 0.5, r: 4, color: '#9fe8ff' });
    }
    s.impostor.push({ x: cx, y: G, z: cz, w: 6, h: 10, d: 6, color: '#7fd8f0' });
    s.act = { kind: 'scenic' };
  }

  /**
   * The Charter's hall inside the keep: a flagged floor, pillars, the Speaker's dais between the two
   * north towers, long tables for a sitting, hearths on the side walls and lamps on chains. The
   * keep's shell is 21 blocks square; the hall is its ground floor, seven blocks high.
   */
  function keepHall(s: Site, cx: number, cz: number, base: number) {
    const H = 7;
    for (let z = cz - 9; z <= cz + 9; z++) for (let x = cx - 9; x <= cx + 9; x++) {
      if ((Math.abs(x - (cx - 8)) <= 3 || Math.abs(x - (cx + 8)) <= 3) && Math.abs(z - (cz - 8)) <= 3) continue; // the towers' bases
      O.set(x, base - 1, z, (x + z) % 2 === 0 ? B.StoneBrick : B.Basalt);
      for (let y = base; y < base + H; y++) O.set(x, y, z, B.Air);
      O.set(x, base + H, z, (x - cx) % 4 === 0 ? B.DarkPlanks : B.Planks); // ceiling, with beams
    }
    // Doorway: three wide, four high, through the south wall, with an open pair of doors
    for (let x = cx - 1; x <= cx + 1; x++) for (let y = base; y < base + 4; y++) O.set(x, y, cz + 10, B.Air);
    for (let x = cx - 2; x <= cx + 2; x++) O.set(x, base + 4, cz + 10, B.Cobble);
    s.props.push({ t: 'furn', item: 'doorOpen', x: cx - 1.42, y: base, z: cz + 9.4, ry: Math.PI / 2, doorKind: 'carved' }, { t: 'furn', item: 'doorOpen', x: cx + 2.42, y: base, z: cz + 9.4, ry: -Math.PI / 2, doorKind: 'carved' });
    // Pillars down both sides
    for (const px of [cx - 5, cx + 5]) for (const pz of [cz - 1, cz + 3, cz + 7]) {
      for (let y = base; y < base + H; y++) O.set(px, y, pz, y === base || y === base + H - 1 ? B.Cobble : B.StoneBrick);
    }
    // The dais between the towers, a step up, with the Speaker's chair and a table for the clerks
    for (let z = cz - 9; z <= cz - 5; z++) for (let x = cx - 4; x <= cx + 4; x++) O.set(x, base, z, z === cz - 5 ? B.StoneBrick : B.Planks);
    s.props.push({ t: 'furn', item: 'chair', x: cx + 0.5, y: base + 1, z: cz - 7.5, ry: 0 });
    s.props.push({ t: 'furn', item: 'table', x: cx + 0.5, y: base + 1, z: cz - 5.6, ry: 0 });
    for (const [x, z] of [[cx, cz - 8], [cx + 1, cz - 8], [cx - 1, cz - 6], [cx, cz - 6], [cx + 1, cz - 6]]) { O.set(x, base + 1, z, B.Barrier); O.set(x, base + 2, z, B.Barrier); }
    s.props.push({ t: 'banner', x: cx - 3, y: base + 6, z: cz - 9.3, kind: 'aldermere' }, { t: 'banner', x: cx + 4, y: base + 6, z: cz - 9.3, kind: 'aldermere' });
    // Long tables with benches for a sitting, either side of the carpet
    for (const tx of [cx - 3, cx + 3]) for (const tz of [cz - 1, cz + 2, cz + 5]) {
      s.props.push({ t: 'furn', item: 'table', x: tx + 0.5, y: base, z: tz + 0.5, ry: Math.PI / 2 });
      s.props.push({ t: 'furn', item: 'bench', x: tx - 0.55, y: base, z: tz + 0.5, ry: Math.PI / 2 }, { t: 'furn', item: 'bench', x: tx + 1.55, y: base, z: tz + 0.5, ry: Math.PI / 2 });
      for (const dz of [0, 1]) { O.set(tx, base, tz + dz, B.Barrier); O.set(tx, base + 1, tz + dz, B.Barrier); }
    }
    for (let z = cz - 4; z <= cz + 9; z += 2) s.props.push({ t: 'furn', item: 'rug', x: cx + 0.5, y: base, z: z + 0.5, ry: Math.PI / 2, tint: 0 });
    // Hearths on the side walls, and lamps
    for (const [hx, ry] of [[cx - 8.6, Math.PI / 2], [cx + 9.6, -Math.PI / 2]] as const) {
      s.props.push({ t: 'furn', item: 'hearth', x: hx, y: base, z: cz + 3.5, ry });
      O.set(Math.floor(hx), base, cz + 3, B.Barrier); O.set(Math.floor(hx), base + 1, cz + 3, B.Barrier);
    }
    for (const [lx, lz] of [[cx, cz - 2], [cx, cz + 4], [cx - 6, cz + 1], [cx + 6, cz + 1], [cx - 6, cz + 6], [cx + 6, cz + 6]]) {
      s.props.push({ t: 'furn', item: 'lamp', x: lx + 0.5, y: base + H, z: lz + 0.5, ry: 0 }, { t: 'glow', x: lx + 0.5, y: base + H - 1, z: lz + 0.5, r: 2.2 });
    }
    s.props.push({ t: 'furn', item: 'shelves', x: cx - 8.5, y: base, z: cz - 3.5, ry: Math.PI / 2 }, { t: 'furn', item: 'shelves', x: cx + 9.5, y: base, z: cz - 3.5, ry: -Math.PI / 2 });
    s.props.push({ t: 'furn', item: 'chest', x: cx - 8.4, y: base, z: cz + 7.5, ry: Math.PI / 2 }, { t: 'furn', item: 'chest', x: cx + 9.4, y: base, z: cz + 7.5, ry: -Math.PI / 2 });
  }

  function buildHamlet(s: Site, base: number, x: number, z: number, roof: PropDesc['mat'], n: number) {
    const spots: [number, number, 'n' | 's' | 'e' | 'w'][] = [[-12, -10, 's'], [4, -12, 's'], [-14, 6, 'e'], [6, 6, 'n']];
    for (let i = 0; i < n; i++) {
      const [dx, dz, door] = spots[i];
      house(s, x + dx, z + dz, 7, 6, 1, heightAt(x + dx + 3, z + dz + 3), roof, door, { wall: roof === 'slate' ? B.StoneBrick : B.Plaster });
    }
    if (n > 1) { s.props.push({ t: 'well', x: x + 0.5, y: base, z: z + 0.5 }); rect(s, x - 2, z - 2, x + 2, z + 2); }
    s.props.push({ t: 'lantern', x: x + 3.5, y: heightAt(x + 3, z + 1), z: z + 1.5 });
    if (roof !== 'slate') fence(s, x - 19, z + 18, x - 1, z + 18);
    if (n > 1) hamletExtras(s, base, x, z, roof);
  }

  function buildWaystation(s: Site, base: number) {
    house(s, 700, 560, 12, 9, 2, base, 'red', 's', { role: 'inn' });
    house(s, 716, 562, 7, 6, 1, base, 'thatch', 's', { chimney: false });
    s.props.push({ t: 'sign', x: 706, y: base, z: 572, text: 'The Waystation' });
    s.props.push({ t: 'firepit', x: 712.5, y: base, z: 574.5 }, { t: 'bench', x: 710, y: base, z: 576, ry: 0 }, { t: 'barrel', x: 699, y: base, z: 570 }, { t: 'cart', x: 724, y: base, z: 574, ry: 0.4 });
    rect(s, 708, 572, 716, 578);
    waystationExtras(s, base);
  }

  function buildHollowOak(s: Site, base: number) {
    const cx = 304, cz = 600;
    rect(s, cx - 16, cz - 16, cx + 16, cz + 16);
    // Leaf mould round the tree, and a path worn from the road to the split
    for (let dz = -12; dz <= 12; dz++) for (let dx = -12; dx <= 12; dx++) {
      const d = Math.hypot(dx, dz);
      if (d > 12 || hash2(cx + dx, cz + dz, 72) > 1.15 - d / 10) continue;
      O.set(cx + dx, heightAt(cx + dx, cz + dz) - 1, cz + dz, B.Loam);
    }
    for (let dz = 3; dz <= 15; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (Math.abs(dx) === 1 && hash2(cx + dx, cz + dz, 73) < 0.4) continue;
      O.set(cx + dx, heightAt(cx + dx, cz + dz) - 1, cz + dz, B.Path);
    }
    // The trunk: hollow enough to stand inside, flaring at the foot, with a split facing the road
    for (let y = base - 2; y < base + 30; y++) {
      const r = 3.4 + Math.max(0, base + 3 - y) * 0.45;
      for (let dz = -6; dz <= 6; dz++) for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const hollow = d <= 1.9 && y >= base && y < base + 9;
        const door = dz >= 2 && Math.abs(dx) <= (y === base + 3 ? 0 : 1) && y >= base && y <= base + 3;
        if (hollow || door) { O.set(cx + dx, y, cz + dz, B.Air); continue; }
        const floor = y === base - 1 && (d <= 1.9 || (dz >= 2 && Math.abs(dx) <= 1));
        O.set(cx + dx, y, cz + dz, floor ? B.Loam : B.OakLog);
      }
    }
    // Boughs, and buttress roots arching over the ground before they dive in (none across the door)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      for (let k = 3; k < 12; k += 0.5) for (const up of [0, 1]) O.set(cx + Math.round(Math.cos(a) * k), base + 18 + Math.floor(k / 2) + up, cz + Math.round(Math.sin(a) * k), B.OakLog);
    }
    for (let i = 0; i < 7; i++) {
      const a0 = Math.PI / 2 + 0.75 + i * ((Math.PI * 2 - 1.5) / 6);
      for (let k = 3; k <= 9.5; k += 0.5) {
        const a = a0 + (k - 3) * 0.05 * (i % 2 ? 1 : -1);
        const x = cx + Math.round(Math.cos(a) * k), z = cz + Math.round(Math.sin(a) * k);
        const top = base + Math.round(2.6 - (k - 3) * 0.5);
        const wide = k < 5.5 ? [[0, 0], [Math.round(-Math.sin(a)), Math.round(Math.cos(a))]] : [[0, 0]];
        for (const [wx, wz] of wide) for (let y = heightAt(x + wx, z + wz) - 1; y < top; y++) O.set(x + wx, y, z + wz, B.OakLog);
      }
    }
    for (let dy = -6; dy <= 8; dy++) for (let dz = -15; dz <= 15; dz++) for (let dx = -15; dx <= 15; dx++) {
      const d = (dx * dx + dz * dz) / 200 + (dy * dy) / (dy < 0 ? 30 : 60);
      if (d < 1 && hash2(dx * 7 + dy, dz, 71) > 0.06) O.set(cx + dx, base + 30 + dy, cz + dz, B.OakLeaves);
    }
    // Glowcaps in the roots' shade, toadstools between them
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + 0.3, k = 4.5 + hash2(i, 3, 74) * 2.5;
      const x = cx + Math.round(Math.cos(a) * k), z = cz + Math.round(Math.sin(a) * k);
      if (z - cz >= 3 && Math.abs(x - cx) <= 2) continue; // keep the path clear
      if (i % 3 === 0) O.set(x, heightAt(x, z), z, B.Glowcap);
      else s.props.push({ t: 'furn', item: 'mushrooms', x: x + 0.5, y: heightAt(x, z), z: z + 0.5, ry: a, tint: i });
    }
    // The post: letters pinned up the inside of the trunk and tied in bundles on the floor,
    // candle stubs and a lamp; offerings and ribbons left at the split.
    for (const y of [base + 0.3, base + 1.9, base + 3.5, base + 5.1]) {
      s.props.push({ t: 'furn', item: 'pinned', x: cx + 0.5, y, z: cz - 1, ry: 0, tint: Math.round(y) });
      s.props.push({ t: 'furn', item: 'pinned', x: cx - 1, y, z: cz + 0.5, ry: Math.PI / 2, tint: Math.round(y) + 1 });
      s.props.push({ t: 'furn', item: 'pinned', x: cx + 2, y, z: cz + 0.5, ry: -Math.PI / 2, tint: Math.round(y) + 2 });
    }
    for (const [lx, lz, t] of [[-0.6, -0.6, 0], [1.6, -0.6, 1], [-0.6, 1.4, 2]]) s.props.push({ t: 'furn', item: 'letters', x: cx + lx, y: base, z: cz + lz, ry: t, tint: t });
    s.props.push({ t: 'furn', item: 'candles', x: cx + 1.55, y: base, z: cz + 1.5, ry: 0.3 }, { t: 'glow', x: cx + 1.55, y: base + 0.5, z: cz + 1.5, r: 1.2, color: '#ffd8a0' });
    s.props.push({ t: 'furn', item: 'lamp', x: cx + 0.5, y: base + 4.6, z: cz + 0.5, ry: 0 });
    for (const [ox, t] of [[-1.6, 0], [2.6, 1]]) s.props.push({ t: 'furn', item: 'offering', x: cx + ox, y: heightAt(cx + Math.floor(ox), cz + 5), z: cz + 5.6, ry: t, tint: t });
    s.props.push({ t: 'furn', item: 'candles', x: cx - 1.1, y: heightAt(cx - 2, cz + 5), z: cz + 5.2, ry: 1 }, { t: 'glow', x: cx - 1.1, y: base + 0.5, z: cz + 5.2, r: 1.2, color: '#ffd8a0' });
    for (const ox of [-0.2, 1.2]) s.props.push({ t: 'furn', item: 'ribbons', x: cx + ox, y: base + 3.9, z: cz + 4.05, ry: 0, tint: Math.round(ox * 3) });
    s.props.push({ t: 'sign', x: cx + 3.5, y: heightAt(cx + 3, cz + 11), z: cz + 11.5, ry: 0.2, text: 'The Hollow Oak' });
    s.props.push({ t: 'glow', x: cx + 0.5, y: base + 1, z: cz + 0.5 });
    s.impostor.push({ x: cx, y: base + 15, z: cz, w: 6, h: 30, d: 6, color: '#5f4128' }, { x: cx, y: base + 31, z: cz, w: 30, h: 13, d: 30, color: '#2f5a2e' });
  }

  function buildMossgate(s: Site, base: number) {
    const cx = 176, cz = 860;
    for (let i = 0; i < 5; i++) {
      const ax = cx - 14 + i * 7;
      // Arch: two pillars and a lintel, some fallen
      const fallen = hash2(i, 3, 81) < 0.35;
      for (const px of [ax, ax + 4]) for (let y = base - 1; y < base + (fallen && px === ax + 4 ? 2 : 7); y++) O.set(px, y, cz, y % 3 === 0 ? B.MossyCobble : B.MossyStone);
      if (!fallen) for (let x = ax; x <= ax + 4; x++) O.set(x, base + 7, cz, B.MossyStone);
      else for (let x = ax + 5; x <= ax + 8; x++) O.set(x, base, cz + 2, B.MossyCobble);
    }
    buildRuinWalls(s, cx, cz + 12, base, B.MossyCobble);
    for (let i = 0; i < 6; i++) O.set(cx - 10 + i * 4, base, cz - 3 + (i % 2) * 6, B.Glowcap);
    rect(s, cx - 16, cz - 4, cx + 22, cz + 20);
    mossgateCamp(s, base);
  }

  function buildCamp(s: Site, x: number, z: number, big: boolean) {
    const base = heightAt(x, z);
    s.props.push({ t: 'firepit', x: x + 0.5, y: base, z: z + 0.5 });
    const colors = ['#8a6a3a', '#6a7a4a', '#7a3a2a'];
    for (let i = 0; i < (big ? 3 : 2); i++) {
      const a = i * 2.1 + 0.4;
      const tx = x + Math.cos(a) * 5, tz = z + Math.sin(a) * 5;
      s.props.push({ t: 'tent', x: tx, y: heightAt(tx, tz), z: tz, ry: -a + Math.PI / 2, color: colors[i % 3] });
    }
    if (big) for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) O.set(x + 7 + k, base + (i >> 1), z - 3 + (i % 2), B.OakLog);
    if (big) s.props.push({ t: 'notice', x: x - 6.5, y: heightAt(x - 6, z - 5), z: z - 5.5 }); // Harrowgate's order slip
    s.props.push({ t: 'crate', x: x - 3, y: base, z: z + 3 }, { t: 'barrel', x: x - 4, y: base, z: z + 2 });
    rect(s, x - 8, z - 8, x + 10, z + 8);
  }

  function buildGullmouth(s: Site, base: number, coast: number) {
    const z = 600;
    const roofs: PropDesc['mat'][] = ['blue', 'slate', 'blue', 'red', 'slate', 'blue', 'red', 'slate'];
    const spots: [number, number, 'n' | 's' | 'e' | 'w'][] = [[-58, -22, 's'], [-44, -24, 's'], [-58, 10, 'n'], [-44, 12, 'n'], [-30, -20, 'e'], [-30, 12, 'e'], [-16, -22, 's'], [-16, 12, 'n']];
    const roles: (Role | undefined)[] = [undefined, undefined, undefined, undefined, 'bank', 'shop', 'store', undefined]; // the harbour office (the bank), Bett's chandlery, a fish store
    // (the harbour office, the Charter Bank's counter in Gullmouth, is the grandest front on the quay: two
    // storeys of dressed stone, room inside for the counter, the clerks' side and the vault)
    spots.forEach(([dx, dz, door], i) => i === 4
      ? house(s, coast + dx - 2, z + dz - 2, 9, 8, 2, base, 'slate', door, { wall: B.StoneBrick, front: 'quoined', role: 'bank', trim: ['hood'] })
      : house(s, coast + dx, z + dz, 7, 6, 1 + (i === 1 ? 1 : 0), base, roofs[i], door, { wall: i % 2 ? B.Plaster : B.Planks, role: roles[i] }));
    street(coast - 60, z - 4, coast - 12, z + 4);
    // The harbour office's yard, between its front and the high street (owner 2026-11-07, "Gullmouth: still rough": it
    // was a bare lawn with the broker standing in it): flagged, the Exchange's desk and its sign where Morwenna Tregear
    // keeps the book, benches for whoever's waiting, planters along the front, a lamp
    const C0 = Math.floor(coast);
    pave(C0 - 33, z - 13, C0 - 11, z - 5, base, 'flag');
    s.props.push({ t: 'desk', x: C0 - 21.5, y: base, z: z - 10.4, ry: Math.PI }, { t: 'sign', x: C0 - 24.2, y: base, z: z - 10.6, ry: 0, text: 'The Exchange\nGullmouth' },
      { t: 'furn', item: 'letters', x: C0 - 21.5, y: base + 0.85, z: z - 10.4, ry: 0 } as PropDesc,
      { t: 'bench', x: C0 - 16.5, y: base, z: z - 6.6, ry: Math.PI, len: 1.8 },
      { t: 'lantern', x: C0 - 26.5, y: base, z: z - 5.4, ry: 0 });
    for (const px of [C0 - 32.5, C0 - 18.5, C0 - 11.5]) s.props.push({ t: 'planter', x: px, y: base, z: z - 12.4, ry: 0, tint: Math.floor(hash2(px, z, 5) * 3) });
    // Two jetties out from the quay (gullmouthHarbour builds it), at its height on timber piles
    for (const jz of [z - 2, z + 6]) {
      // (the north jetty runs the merchantman's length; the south one stops short of the ferry's berth off its head)
      const end = jz < z ? 42 : 34;
      for (let x = Math.floor(coast) - 2; x < coast + end; x++) for (let w = 0; w < 3; w++) {
        O.set(x, base - 1, jz + w, (x + w) % 9 === 0 ? B.DarkPlanks : B.Planks);
        clearUp(x, jz + w, base, base + 6);
        if ((x - Math.floor(coast)) % 5 === 0 && (w === 0 || w === 2)) for (let y = 2; y < base - 1; y++) O.set(x, y, jz + w, B.Timber);
      }
      for (let x = Math.floor(coast) + 18; x < coast + end; x += 6) for (const w of [0, 2]) s.props.push({ t: 'bollard', x: x + 0.5, y: base, z: jz + w + 0.5 + (w ? 0.25 : -0.25), ry: 0 });
      s.props.push({ t: 'lantern', x: coast + end - 1, y: base, z: jz + 1.5 });
    }
    // Rowing boats tied up along the jetties
    // (in the channel between the jetties, and north of the merchantman's berth, clear of the quay)
    s.props.push({ t: 'boat', x: coast + 24, y: SEA - 0.55, z: z + 3.5, ry: 0.05 }, { t: 'boat', x: coast + 34, y: SEA - 0.55, z: z + 3.4, ry: -0.08 }, { t: 'boat', x: coast + 22, y: SEA - 0.55, z: z - 11, ry: 0.1 });
    for (let i = 0; i < 4; i++) s.props.push({ t: 'barrel', x: coast + 2 + i * 1.1, y: base, z: z + 5 }, { t: 'crate', x: coast + 8, y: base, z: z - 4 + i * 0.5 });
    s.props.push({ t: 'sign', x: coast - 62, y: heightAt(coast - 62, z), z: z - 5, text: 'Gullmouth' });
    rect(s, coast - 62, z - 26, coast + 34, z + 20);
    gullmouthExtras(s, base, coast);
    gullmouthTown(s, base, coast);
    gullmouthHarbour(s, base, coast);
  }

  /**
   * Gullmouth's quay: the beach between the end of the high street and the water built over in stone,
   * from the north warehouses to the south ones, so the town runs straight down onto its waterfront.
   * Flagged on top with a granite kerb at the edge and the dressed face going down into the water;
   * bollards along it, two cranes, cargo waiting, and steps down at each end. The jetties go out from it.
   */
  function quay(s: Site, base: number, C: number): (z: number) => number {
    const Z0 = 560, Z1 = 640, top = base - 1;
    // The face: a little out into the water from where the beach ends, eased so it runs straight-ish
    const raw: number[] = [];
    for (let z = Z0 - 4; z <= Z1 + 4; z++) { let x = C - 10; while (x < C + 40 && heightAt(x, z) >= SEA - 1) x++; raw.push(x + 1); }
    // The face in three straight runs: along the jetties as far out as the beach goes there, and north and
    // south of them where the beach ends at the run's jetty end (beyond that the shore curves away and the
    // sand shows past the quay's corner). A clean line with two corners, not a block-by-block zig-zag.
    const runs: [number, number][] = [[Z0, 585], [586, 620], [621, Z1]];
    const rawAt = (z: number) => raw[z - (Z0 - 4)];
    let mid = -Infinity; for (let z = 586; z <= 620; z++) mid = Math.max(mid, rawAt(z));
    const runX = [Math.min(mid, rawAt(585)), mid, Math.min(mid, rawAt(621))];
    const face = (z: number) => runX[runs.findIndex(([a, b]) => z >= a && z <= b)] ?? runX[1];
    // Buildings already on the waterfront keep their ground: the warehouses at each end, two houses
    const keep: [number, number, number, number][] = [[C - 27, 561, C - 3, 570], [C - 27, 627, C - 3, 636], [C - 17, 577, C - 8, 584], [C - 17, 611, C - 8, 618]];
    for (let z = Z0; z <= Z1; z++) {
      const qx = face(z);
      for (let x = C - 11; x <= qx; x++) {
        if (keep.some(([a, b, c, d]) => x >= a && x <= c && z >= b && z <= d)) continue;
        const g = Math.min(heightAt(x, z), top);
        for (let y = Math.max(1, g - 3); y < top; y++) O.set(x, y, z, x >= qx - 1 ? B.StoneBrick : B.Cobble);
        // On top: big flags, a granite kerb along the edge, a gutter of setts a block in
        O.set(x, top, z, x === qx ? B.Granite : x === qx - 1 ? B.Cobble : hash2(x, z, 131) < 0.06 ? B.MossyCobble : B.Flagstone);
        clearUp(x, z, base, base + 10);
      }
      // The face goes down into the water, weeded at the tide line
      for (let y = Math.max(1, Math.min(heightAt(qx, z), SEA) - 4); y < top; y++) O.set(qx, y, z, y === SEA - 1 ? B.MossyStone : B.StoneBrick);
      // Bollards along the edge, clear of the jetties' roots
      if (z % 6 === 0 && !(z >= 597 && z <= 601) && !(z >= 605 && z <= 609)) s.props.push({ t: 'bollard', x: qx - 0.5, y: base, z: z + 0.5, ry: 0 });
    }
    streetHook?.(C - 11, Z0, face(600), Z1, 'flag');
    streets.push([C - 11, Z0, face(600), Z1]);
    // Two cranes on the quay, their jibs out over the water, cargo waiting under them
    for (const cz of [583, 622]) {
      const cx = face(cz) - 2.5;
      s.props.push({ t: 'crane', x: cx, y: base, z: cz + 0.5, ry: 0 });
      for (const [bx, by, bz] of [[-2, 0, -2.4], [-2.9, 0, -2.4], [-2.4, 0.6, -2.4]]) block2(Math.floor(cx + bx), Math.floor(cz + bz), base), s.props.push({ t: 'crate', x: cx + bx, y: base + by, z: cz + bz, ry: bx });
      s.props.push({ t: 'barrel', x: cx - 3, y: base, z: cz + 2.2 }, { t: 'barrel', x: cx - 3.8, y: base, z: cz + 2.5 });
    }
    // Lamps along the quay
    for (let z = Z0 + 6; z < Z1; z += 14) if (!(z > 594 && z < 612)) s.props.push({ t: 'lantern', x: face(z) - 3.5, y: base, z: z + 0.5, ry: Math.PI / 2 });
    rect(s, C - 12, Z0, face(600) + 2, Z1);
    return face;
  }

  /**
   * What makes Gullmouth a port and not a beach with houses near it: on the quay a fish market under
   * an open roof (boxes of the catch on ice, the gutting bench, the scales), the harbourmaster's office
   * by the north jetty, cargo in stacks by the cranes, sacks, nets and pots, benches facing the water,
   * gulls on the bollards; and in the town every strip of bare ground along a wall paved into a lane
   * or a yard, as a town that's been walked on for three hundred years is.
   */
  function gullmouthLife(s: Site, base: number, C: number) {
    // ---- Gullmouth's own set pieces (data/monuments.ts): the Jawbones over the harbour street, the Drowned
    // Board, the fog bell, the Boat Stone and Ansel's bench along the quay
    placeMonuments(s, 'gullmouth', Math.floor(C), () => base);
    // ---- The fish market: an open roof on the quay south of the jetties, the catch laid out under it
    shelter(s, C - 9, 612, 12, 7, base, 'slate', 4);
    for (let i = 0; i < 6; i++) s.props.push({ t: 'fishBox', x: C - 7.5 + i * 1.9, y: base, z: 614.6, ry: (i % 2) * 0.1 }, { t: 'fishBox', x: C - 7.5 + i * 1.9, y: base, z: 616.6, ry: 0.05 });
    s.props.push({ t: 'furn', item: 'counter', x: C - 3, y: base, z: 618.2, ry: Math.PI }, { t: 'barrel', x: C - 6.7, y: base, z: 617.6 }, { t: 'barrel', x: C + 1.4, y: base, z: 618.3 });
    s.props.push({ t: 'sign', x: C - 10.5, y: base, z: 611.2, ry: 0, text: 'Fish Market' });
    // ---- The harbourmaster's office at the root of the north jetty, its door on the quay
    house(s, C - 7, 578, 6, 5, 2, base, 'slate', 's', { wall: B.StoneBrick, role: 'office', front: 'quoined', trim: ['hood', 'shutters'] });
    s.props.push({ t: 'notice', x: C - 0.5, y: base, z: 584.2, ry: 0 }, { t: 'sign', x: C - 8.5, y: base, z: 584.4, ry: 0, text: 'Harbourmaster' });
    // ---- Cargo: crates stacked two high, sacks, barrels in rows, a cart being loaded
    const cargo = (x: number, z: number) => {
      for (let k = 0; k < 6; k++) { const cx = x + (k % 3) * 0.75, cz = z + (k > 2 ? 0.8 : 0); s.props.push({ t: 'crate', x: cx, y: base, z: cz, ry: 0 }); if (k % 2 === 0) s.props.push({ t: 'crate', x: cx, y: base + 0.6, z: cz, ry: 0.2 }); }
      for (let k = 0; k < 4; k++) s.props.push({ t: 'barrel', x: x + 3 + (k % 2) * 0.8, y: base, z: z + Math.floor(k / 2) * 0.8 });
      for (let bx = Math.floor(x); bx <= Math.floor(x + 4); bx++) for (let bz = Math.floor(z); bz <= Math.floor(z + 1); bz++) { O.set(bx, base, bz, B.Barrier); O.set(bx, base + 1, bz, B.Barrier); }
    };
    cargo(C + 4, 624.5); cargo(C - 6, 603.6);
    // ---- The Counting House's Gullmouth house (data/company.ts) at the quay's north end, which the
    // Merchants' Hall says should have been a fish store; the Company's cargo waits by its crane
    countingHouse(s, C, 560, base, 12);
    s.props.push({ t: 'crane', x: C + 18, y: base, z: 573.5, ry: 0 });
    cargo(C + 10, 574.6);
    s.props.push({ t: 'cart', x: C - 2, y: base, z: 576.5, ry: 1.5 }, { t: 'cart', x: C + 1, y: base, z: 630.5, ry: -1.4 });
    // ---- The quay market: rope, sailcloth, tar, lanterns and hooks, either side of the jetties' roots
    const stallCols = ['#2f528f', '#a8382c', '#c8a03a', '#3f7a3a', '#5a3a6a', '#2a5a5a'];
    [[C - 2, 591.5, Math.PI], [C + 3, 591.5, Math.PI], [C + 8, 591.5, Math.PI], [C - 2, 612.5, 0], [C + 3, 612.5, 0], [C + 8, 612.5, 0]].forEach(([x, z, ry], i) => {
      s.props.push({ t: 'stall', x, y: base, z, ry, color: stallCols[i] });
      s.props.push({ t: i % 2 ? 'barrel' : 'crate', x: x + 1.6, y: base, z: z + (ry ? -0.9 : 0.9), ry: i });
    });
    // ---- Benches facing the water, nets drying, pots, gulls on the bollards
    for (const z of [579, 585, 621, 633]) s.props.push({ t: 'bench', x: C + 7.5, y: base, z: z + 0.5, ry: Math.PI / 2 });
    for (const z of [636]) s.props.push({ t: 'netRack', x: C + 3, y: base, z: z + 0.5, len: 5, ry: 0 }, { t: 'lobsterPots', x: C + 6.2, y: base, z: z + 1.4, ry: z * 0.3 });
    for (const d of [...s.props]) if (d.t === 'bollard' && hash2(Math.floor(d.x), Math.floor(d.z), 199) < 0.35) s.props.push({ t: 'furn', item: 'gull', x: d.x, y: d.y + 0.65, z: d.z, ry: hash2(Math.floor(d.z), 1, 201) * 6 });

    // ---- The lanes: every strip of bare ground within two of a wall in the town, paved
    {
      const X0 = 1650, X1 = C - 9, Z0 = 556, Z1 = 644;
      const decoded = new Map<number, Map<number, number>>();
      const at = (x: number, y: number, z: number): number | undefined => {
        const k = chunkKey(x >> 5, z >> 5);
        let m = decoded.get(k);
        if (!m) { m = new Map(); const a = O.map.get(k); if (a) for (let i = 0; i < a.length; i += 2) m.set(a[i], a[i + 1]); decoded.set(k, m); }
        return m.get(localIdx(x & 31, y, z & 31));
      };
      const wall = (x: number, z: number) => { const v = at(x, base + 1, z); return v !== undefined && v !== B.Air && v !== B.Barrier; };
      const paved: [number, number][] = [];
      for (let z = Z0; z <= Z1; z++) for (let x = X0; x <= X1; x++) {
        const g = Math.round(heightAt(x, z));
        if (Math.abs(g - base) > 1 || at(x, g - 1, z) !== undefined || at(x, g, z) !== undefined || at(x, g + 1, z) !== undefined) continue;
        let near = false;
        for (let dz = -3; dz <= 3 && !near; dz++) for (let dx = -3; dx <= 3 && !near; dx++) if (wall(x + dx, z + dz)) near = true;
        // (or a strip between a street's paving and a wall, a block or two wide)
        if (!near) for (const [ax, az] of [[1, 0], [0, 1]]) for (let k = 1; k <= 3 && !near; k++) if (at(x - ax * k, g - 1, z - az * k) !== undefined && at(x + ax * k, g - 1, z + az * k) !== undefined) near = true;
        if (near) paved.push([x, z]);
      }
      for (const [x, z] of paved) {
        const g = Math.round(heightAt(x, z)), h = hash2(x, z, 203);
        O.set(x, g - 1, z, h < 0.62 ? B.Cobble : h < 0.8 ? B.Path : h < 0.9 ? B.MossyCobble : B.Gravel);
      }
    }
  }

  /**
   * A trade's place (data/businesses.ts), laid out in its own frame (u across, v toward its road) and
   * turned to front the road: the shop and the keeper's door, the workshops, what the trade does out
   * of doors (vines, hops, vats, racks, a kiln's cone), a paved yard, and a lane down to the road with
   * the place's name on a sign where it meets it.
   */
  function buildBusiness(s: Site, base: number, b: BusinessDef) {
    const F = ({ n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] } as const)[b.face];
    const at = (u: number, v: number) => bizAt(b, u, v);
    const ry = Math.atan2(F[0], F[1]), along = F[0] === 0;
    const box = (u: number, v: number, w: number, d: number): [number, number, number, number] => { const [cx, cz] = at(u, v), W = along ? w : d, D = along ? d : w; return [Math.round(cx - W / 2), Math.round(cz - D / 2), W, D]; };
    const bhouse = (u: number, v: number, w: number, d: number, floors: number, roof: PropDesc['mat'], opts: HouseOpts) => { const [x0, z0, W, D] = box(u, v, w, d); house(s, x0, z0, W, D, floors, base, roof, b.face, opts); };
    const bshelter = (u: number, v: number, w: number, d: number, roof: PropDesc['mat'], h = 3) => { const [x0, z0, W, D] = box(u, v, w, d); shelter(s, x0, z0, W, D, base, roof, h); };
    const prop = (t: PropType, u: number, v: number, extra: Partial<PropDesc> = {}) => { const [x, z] = at(u, v); s.props.push({ t, x: x + 0.5, y: base, z: z + 0.5, ry, ...extra }); };
    const fill = (u0: number, v0: number, u1: number, v1: number, id: (u: number, v: number) => number) => {
      for (let v = Math.min(v0, v1); v <= Math.max(v0, v1); v++) for (let u = Math.min(u0, u1); u <= Math.max(u0, u1); u++) { const [x, z] = at(u, v); foundation(x, z, base); O.set(x, base - 1, z, id(u, v)); clearUp(x, z, base, base + 8); }
    };
    const S = SHOP_PLAN[b.kind];
    const front = S.v + S.d / 2;
    // The yard before the buildings, and the shop
    fill(-16, front - 2, 16, front + 3, (u, v) => (hash2(u + b.x, v + b.z, 211) < 0.6 ? B.Gravel : B.Path));
    bhouse(S.u, S.v, S.w, S.d, S.floors, S.roof, { role: b.kind === 'brewery' ? 'inn' : 'shop', trim: ['hood', 'boxes'] });
    switch (b.kind) {
      case 'winery': {
        bhouse(-12, 7, 7, 6, 1, 'red', { role: 'workshop', wall: B.StoneBrick });
        bhouse(12, 7, 7, 6, 1, 'slate', { role: 'store', wall: B.StoneBrick });
        // The vines, red and white in turn, the earth dug along each row
        for (let v = -4, k = 0; v >= -22; v -= 3, k++) { fill(-14, v, 14, v, () => B.Dirt); prop('vineRow', 0, v, { len: 26, tint: k % 3 === 2 ? 1 : 0 }); }
        prop('winePress', -12, 12.5); prop('barrelRack', 12, 12.5, { len: 5 });
        for (const u of [-3.5, 3.5]) { prop('furn', u, 13, { item: 'table' }); prop('bench', u, 14.1, {}); }
        prop('lantern', 6, 14); prop('lantern', -6, 14);
        break;
      }
      case 'vinery': {
        bshelter(8.5, 5.5, 5, 5, 'thatch', 3);
        prop('winePress', 8.5, 5.5); prop('barrelRack', -7, 9.5, { len: 4 });
        for (let v = -3; v >= -18; v -= 3) { fill(-10, v, 10, v, () => B.Dirt); prop('vineRow', 0, v, { len: 20, tint: 1 }); }
        prop('lantern', 4, 11);
        break;
      }
      case 'brewery': {
        bhouse(-6, 4, 10, 7, 2, 'slate', { role: 'workshop', wall: B.RedBrick });
        // The oast: a round brick kiln with its cone, where the hops are dried
        { const [ox, oz] = at(9, -3); for (let y = base; y < base + 7; y++) for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) { const d = Math.hypot(dx, dz); if (d <= 3.2) O.set(ox + dx, y, oz + dz, d > 2.2 ? (y === base + 6 ? B.Plaster : B.RedBrick) : B.Air); }
          s.props.push({ t: 'cone', x: ox + 0.5, y: base + 7, z: oz + 0.5, r: 3.6, h: 4.5, mat: 'red' }, { t: 'smoke', x: ox + 0.5, y: base + 11.6, z: oz + 0.5 });
          s.impostor.push({ x: ox + 0.5, y: base + 3.5, z: oz + 0.5, w: 6, h: 7, d: 6, color: '#a8483a' }); }
        for (let v = -9, k = 0; v >= -24; v -= 3, k++) prop('vineRow', -4, v, { len: 18, tint: 2 });
        prop('barrelRack', -6, 10, { len: 5 }); prop('cart', 1, 12, { ry: ry + 0.4 });
        break;
      }
      case 'dairy': {
        bhouse(-10, 5, 6, 6, 1, 'slate', { role: 'workshop' });
        bshelter(9.5, 5.5, 5, 5, 'slate', 3);
        prop('cheeseRack', 8.5, 5.5); prop('cheeseRack', 10.5, 5.5);
        // The cows' pasture behind
        { const a = at(-14, -4), c = at(14, -22); const [x0, x1] = [Math.min(a[0], c[0]), Math.max(a[0], c[0])], [z0, z1] = [Math.min(a[1], c[1]), Math.max(a[1], c[1])];
          fence(s, x0, z0, x1, z0); fence(s, x0, z1, x1, z1); fence(s, x0, z0, x0, z1); fence(s, x1, z0, x1, z1);
          for (let i = 0; i < 5; i++) (s.animals ??= []).push({ kind: 'cow', x: (x0 + x1) / 2 + (i - 2) * 4, z: (z0 + z1) / 2 + (i % 2) * 4 - 2, r: 7, pal: i % 2 ? { a: '#b87a4a', b: '#f2ece0' } : {} }); }
        for (let k = 0; k < 3; k++) prop('barrel', -6 + k * 0.8, 9.5);
        break;
      }
      case 'glass': {
        // The glass cone: a brick cone over the furnace, its mouth glowing, smoke from its top
        const [gx, gz] = at(2, -1);
        for (let y = base; y < base + 13; y++) { const r = 5 - (y - base) * 0.26; for (let dz = -5; dz <= 5; dz++) for (let dx = -5; dx <= 5; dx++) { const d = Math.hypot(dx, dz); if (d <= r) O.set(gx + dx, y, gz + dz, d > r - 1.05 ? B.RedBrick : B.Air); } }
        { const [dx, dz] = F; for (let y = base; y < base + 3; y++) for (let k = -1; k <= 1; k++) O.set(gx + dx * 4 + (dz ? k : 0), y, gz + dz * 4 + (dx ? k : 0), B.Air); }
        s.props.push({ t: 'glow', x: gx + 0.5, y: base + 1, z: gz + 0.5, r: 3.6, color: '#ff8a30', lit: true }, { t: 'firepit', x: gx + 0.5, y: base, z: gz + 0.5 }, { t: 'smoke', x: gx + 0.5, y: base + 13.5, z: gz + 0.5 });
        s.impostor.push({ x: gx + 0.5, y: base + 6.5, z: gz + 0.5, w: 8, h: 13, d: 8, color: '#9a4a3a' });
        { const [mx, mz] = at(11, 3); for (let dz = 0; dz < 3; dz++) for (let dx = 0; dx < 3; dx++) O.set(mx + dx, base, mz + dz, B.Sand); O.set(mx + 1, base + 1, mz + 1, B.Sand); }
        for (let k = 0; k < 4; k++) prop('crate', 10 + (k % 2) * 0.8, 9 + Math.floor(k / 2) * 0.8);
        break;
      }
      case 'meadery': {
        // The bee garden behind, in flower, the hives in rows; the mead under a lean-to
        fill(-11, -2, 11, -17, (u, v) => (hash2(u, v, 213) < 0.85 ? B.FlowerGrass : B.Path));
        for (let v = -4; v >= -15; v -= 5) for (let u = -8; u <= 8; u += 4) prop('beehive', u + ((v / 5) % 2 ? 1 : 0), v);
        { const a = at(-12, -1), c = at(12, -18); fence(s, Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[0], c[0]), Math.min(a[1], c[1])); fence(s, Math.min(a[0], c[0]), Math.max(a[1], c[1]), Math.max(a[0], c[0]), Math.max(a[1], c[1])); }
        bshelter(-9, 6, 4, 4, 'thatch', 3);
        prop('barrelRack', -9, 6, { len: 3 });
        break;
      }
      case 'smokehouse': {
        bhouse(-5, 3, 6, 6, 2, 'slate', { role: 'workshop', wall: B.StoneBrick });
        { const [x, z] = at(-5, 3); s.props.push({ t: 'smoke', x: x + 0.5, y: base + 10, z: z + 0.5 }, { t: 'smoke', x: x + 1.5, y: base + 10, z: z - 0.5 }); }
        for (const v of [-4, -8]) for (const u of [-10, -6, -2, 2]) prop('smokeRack', u, v, { len: 3 });
        for (let k = 0; k < 4; k++) prop('fishBox', 2 + k * 1.1, 11.6);
        prop('woodpile', -11, 8, { len: 3 });
        break;
      }
      case 'tannery': {
        bhouse(-7, 4, 9, 6, 1, 'slate', { role: 'workshop', wall: B.Planks });
        const liquor = ['#6a4a22', '#8a6a2a', '#4a3a2a', '#c8c0a8'];
        for (let v = -4, k = 0; v >= -13; v -= 3) for (let u = -8; u <= 8; u += 3, k++) prop('tanVat', u, v, { color: liquor[k % 4] });
        prop('hideFrame', 12, 2); prop('hideFrame', 12, -2); prop('hideFrame', 12, -6);
        break;
      }
      case 'distillery': {
        bhouse(-6, 3, 9, 7, 1, 'slate', { role: 'workshop', wall: B.StoneBrick });
        bhouse(8, 1, 8, 6, 2, 'slate', { role: 'store', wall: B.StoneBrick });
        bshelter(-6, 12.5, 6, 4, 'slate', 3);
        prop('potStill', -6, 12.5);
        { const [px, pz] = at(-16, -2); for (let k = 0; k < 4; k++) for (let y = 0; y < 2; y++) for (let w = 0; w < 2; w++) O.set(px + (along ? k : w), base + y, pz + (along ? w : k), B.Peat); }
        prop('barrelRack', 8, -5, { len: 6 }); prop('barrelRack', 8, -7.5, { len: 6 });
        break;
      }
    }
    // The lane down to the road, three wide, and the name on a sign where it meets it
    {
      const [sx, sz] = at(0, front + 3);
      let x = Math.round(sx), z = Math.round(sz);
      for (let i = 0; i < 140 && roadDist(x, z) > 2.2; i++) {
        let nx = x, nz = z, bd = roadDist(x, z);
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const d = roadDist(x + dx, z + dz); if (d < bd) { bd = d; nx = x + dx; nz = z + dz; } }
        if (nx === x && nz === z) break;
        x = nx; z = nz;
        for (let oz = -1; oz <= 1; oz++) for (let ox = -1; ox <= 1; ox++) { const g = heightAt(x + ox, z + oz); if (g <= SEA) continue; O.set(x + ox, g - 1, z + oz, hash2(x + ox, z + oz, 215) < 0.7 ? B.Path : B.Gravel); clearUp(x + ox, z + oz, g, g + 5); }
      }
      s.props.push({ t: 'sign', x: x + 0.5 + F[0] * 2, y: heightAt(x + F[0] * 2, z + F[1] * 2), z: z + 0.5 + F[1] * 2, ry, text: b.name });
    }
    { const a = at(-18, -26), c = at(18, front + 5); rect(s, Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[0], c[0]), Math.max(a[1], c[1])); }
  }

  function buildLighthouse(s: Site, base: number) {
    const cx = s.x, cz = s.z;
    rect(s, cx - 6, cz - 6, cx + 6, cz + 6);
    for (let y = base - 3; y < base + 26; y++) for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx, dz);
      const r = y < base + 20 ? 3.6 - (y - base) * 0.03 : 2.6;
      if (d > r) { if (y >= base) O.set(cx + dx, y, cz + dz, B.Air); continue; }
      const shell = d > r - 1.1;
      if (!shell && y >= base) { O.set(cx + dx, y, cz + dz, y === base + 20 ? B.Planks : B.Air); continue; }
      const stripe = Math.floor((y - base) / 4) % 2 === 0;
      let id: number = stripe ? B.Plaster : B.Clay;
      if (y >= base + 21 && y <= base + 23) id = (dx + dz) % 2 === 0 ? B.Window : B.Timber;
      O.set(cx + dx, y, cz + dz, id);
    }
    for (let y = base; y < base + 20; y++) { const a = (y - base) * 0.8; O.set(cx + Math.round(Math.cos(a) * 1.6), y, cz + Math.round(Math.sin(a) * 1.6), B.Planks); }
    O.set(cx + 3, base, cz, B.Air); O.set(cx + 3, base + 1, cz, B.Air);
    s.props.push({ t: 'desk', x: cx + 5.5, y: base, z: cz + 1.5, ry: Math.PI / 2 }); // the keeper's oil book, outside the door
    s.props.push({ t: 'cone', x: cx + 0.5, y: base + 24, z: cz + 0.5, r: 3.6, h: 4, mat: 'red' }, { t: 'glow', x: cx + 0.5, y: base + 22.5, z: cz + 0.5, r: 6 });
    s.impostor.push({ x: cx + 0.5, y: base + 12, z: cz + 0.5, w: 6, h: 24, d: 6, color: '#e8dcc8' }, { x: cx + 0.5, y: base + 26, z: cz + 0.5, w: 7, h: 4, d: 7, color: '#a8382c', cone: true });
    lighthouseExtras(s, base);
  }

  function buildHarrowgate(s: Site, base: number) {
    const cx = 1000, cz = 1000;
    house(s, cx - 22, cz - 14, 12, 8, 2, base, 'slate', 's', { wall: B.Planks, role: 'bank' }); // the company office, the Works' bank (Pryce's trestle outside)
    house(s, cx - 6, cz - 16, 9, 7, 1, base, 'slate', 's', { wall: B.Planks, role: 'store' });
    house(s, cx + 8, cz - 14, 10, 8, 1, base, 'red', 's', { wall: B.StoneBrick, role: 'shop' }); // the company store
    // Palisade
    for (const [x0, z0, x1, z1] of [[cx - 30, cz - 24, cx + 30, cz - 24], [cx - 30, cz + 24, cx + 30, cz + 24], [cx - 30, cz - 24, cx - 30, cz + 24], [cx + 30, cz - 24, cx + 30, cz + 24]]) {
      const dx = Math.sign(x1 - x0), dz = Math.sign(z1 - z0), n = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0));
      for (let i = 0; i <= n; i++) {
        const x = x0 + dx * i, z = z0 + dz * i;
        if (Math.abs(x - cx) < 4 && z0 === z1 && z0 > cz) continue; // south gate
        if (Math.abs(z - cz) < 4 && x0 === x1 && x0 < cx) continue; // west gate
        const g = heightAt(x, z);
        for (let y = g - 1; y < base + 4; y++) O.set(x, y, z, B.OakLog);
        if (i % 2 === 0) O.set(x, base + 4, z, B.OakLog);
      }
    }
    // Mine into the slope behind
    buildMine(s, cx + 12, cz + 8, base, 1, 34);
    s.props.push({ t: 'headframe', x: cx + 12.5, y: base, z: cz + 8.5, ry: Math.PI / 2 });
    s.props.push({ t: 'banner', x: cx - 3, y: base + 5, z: cz + 24.6, kind: 'harrow' }, { t: 'banner', x: cx + 4, y: base + 5, z: cz + 24.6, kind: 'harrow' });
    for (let i = 0; i < 4; i++) s.props.push({ t: 'cart', x: cx - 10 + i * 3, y: base, z: cz + 6, ry: 0.3 * i });
    s.props.push({ t: 'desk', x: cx - 12.5, y: base, z: cz - 4.5, ry: Math.PI / 2 }); // Pryce's trestle by the office door
    // The Works' own set pieces (data/monuments.ts): the company sign over the south gate, Pryce's price
    // board by his trestle, the cracked flywheel leaned on the store's east wall
    placeMonuments(s, 'harrowgate', cx, () => base);
    // The Works' sick bay (data/infirmary.ts) in the yard's south-west corner: a small stone ward, two
    // beds heads to the west wall, a bench at the foot of one, the doctor's desk, the dresser's shelf
    {
      const x0 = cx - 28, z0 = cz + 16, y = base;
      stoneHall(s, x0, z0, 12, 7, 6, base, 'e');
      s.props.push({ t: 'roof', x: x0 + 6, y: base + 6, z: z0 + 3.5, len: 12, span: 7, rise: roofRise(7), ry: 0, mat: 'slate' });
      const F = (item: string, x: number, z: number, ry = 0, tint = 0, yy = y) => s.props.push({ t: 'furn', item, x, y: yy, z, ry, tint });
      for (const bz of [z0 + 1.8, z0 + 4.4]) F('bed', x0 + 2.3, bz, Math.PI / 2);
      s.props.push({ t: 'furn', item: 'bench', x: x0 + 4.0, y, z: z0 + 1.8, ry: Math.PI / 2, sat: true });
      F('desk', x0 + 6.5, z0 + 5.3, Math.PI); F('letters', x0 + 6.5, z0 + 5.3, 0, 2, y + 1.02);
      F('shelves', x0 + 9.4, z0 + 5.5, Math.PI, 2); F('crocks', x0 + 9.8, z0 + 1.4, 0); F('candles', x0 + 1.4, z0 + 3.1, 0);
      F('lamp', x0 + 6, z0 + 3.5, 0, 0, y + 4.2);
      s.props.push({ t: 'sign', x: x0 + 13.4, y, z: z0 + 0.6, ry: -Math.PI / 2, text: 'Sick Bay' }, { t: 'lantern', x: x0 + 13.3, y, z: z0 + 5.6 });
    }
    s.props.push({ t: 'anvil', x: cx + 13, y: base, z: cz - 4 }, { t: 'sign', x: cx - 3, y: base, z: cz + 27, text: 'Harrowgate &\nDaughters' });
    rect(s, cx - 32, cz - 26, cx + 32, cz + 26);
    harrowgateExtras(s, base);
    companyRow(s, base);
  }

  function buildMine(s: Site, x: number, z: number, base: number, dir: number, len = 22) {
    // Tunnel along +x or -x into the hillside, timbered, with ore in the walls
    rect(s, x - 3, z - 4, x + 3, z + 4);
    for (let i = 0; i < len; i++) {
      const tx = x + dir * i;
      for (let w = -2; w <= 2; w++) {
        O.set(tx, base - 1, z + w, B.Gravel);
        for (let y = base; y < base + 4; y++) O.set(tx, y, z + w, B.Air);
      }
      if (i % 4 === 0) {
        for (let y = base; y < base + 4; y++) { O.set(tx, y, z - 2, B.Timber); O.set(tx, y, z + 2, B.Timber); }
        for (let w = -2; w <= 2; w++) O.set(tx, base + 4, z + w, B.Timber);
      }
      if (i > 3 && i % 3 === 1) {
        const side = i % 2 ? -3 : 3;
        const ore = hash2(tx, z, 91) < 0.5 ? B.IronOre : B.CopperOre;
        O.set(tx, base + 1, z + side, ore);
      }
      if (i % 8 === 4) s.props.push({ t: 'wallLantern', x: tx + 0.5, y: base + 2.6, z: z - 1.5, ry: 0 }, { t: 'glow', x: tx + 0.5, y: base + 3, z: z - 1 });
    }
    s.props.push({ t: 'cart', x: x + dir * 2 + 0.5, y: base, z: z + 0.5, ry: Math.PI / 2 });
  }

  function buildFort(s: Site, base: number) {
    const cx = 1250, cz = 1250;
    for (const [x0, z0, x1, z1] of [[cx - 14, cz - 14, cx + 14, cz - 14], [cx - 14, cz + 14, cx + 14, cz + 14], [cx - 14, cz - 14, cx - 14, cz + 14], [cx + 14, cz - 14, cx + 14, cz + 14]]) {
      const dx = Math.sign(x1 - x0), dz = Math.sign(z1 - z0);
      for (let i = 0; i <= 28; i++) {
        const x = x0 + dx * i, z = z0 + dz * i;
        const hgt = Math.floor(2 + hash2(x, z, 101) * 7 * (i % 7 < 4 ? 1 : 0.3));
        for (let y = base - 1; y < base + hgt; y++) O.set(x, y, z, y % 4 === 0 ? B.TerraBrown : B.StoneBrick);
      }
    }
    tower(s, cx, cz, 7, 14, base, B.StoneBrick, { broken: true, hollow: true });
    for (let i = 0; i < 20; i++) {
      const rx = cx - 12 + Math.floor(hash2(i, 1, 102) * 24), rz = cz - 12 + Math.floor(hash2(i, 2, 102) * 24);
      if (Math.abs(rx - cx) <= 2 && rz > cz) continue; // keep the way to the stair clear
      O.set(rx, base, rz, B.StoneBrick);
    }
    buildUndercroft(s, cx, cz, base);
    fortExtras(s, base);
    s.impostor.push({ x: cx, y: base + 7, z: cz, w: 7, h: 14, d: 7, color: '#8a6a5a' });
    rect(s, cx - 15, cz - 15, cx + 15, cz + 15);
  }

  /**
   * The undercroft under Gallows Knap: the old builders' crystal workings, which Harrowgate's survey
   * crew went down into and came back out of short. Upper level at floor y 7 (stair, hall, corridor,
   * survey camp), lower level at floor y 3 (the deep cut, with the tally wall at its far end).
   * Kept below y 13 because the canyon floor above it dips to y 18.
   */
  function buildUndercroft(s: Site, cx: number, cz: number, base: number) {
    const UP = 7, LOW = 3;
    const room = (x0: number, z0: number, x1: number, z1: number, floor: number, height: number, veins = 0.04) => {
      for (let z = z0 - 1; z <= z1 + 1; z++) for (let x = x0 - 1; x <= x1 + 1; x++) {
        const edge = x < x0 || x > x1 || z < z0 || z > z1;
        for (let y = floor - 1; y <= floor + height + 1; y++) {
          if (edge || y === floor - 1 || y === floor + height + 1) {
            // Shell: worked stone where the builders dressed it, raw rock and crystal where they didn't
            const h = hash2(x * 3 + y, z, 171);
            O.set(x, y, z, h < veins ? B.Crystal : y === floor - 1 ? (h < 0.5 ? B.StoneBrick : B.Cobble) : h < 0.35 ? B.StoneBrick : h < 0.7 ? B.Stone : B.Basalt);
          } else O.set(x, y, z, B.Air);
        }
      }
    };
    // Rooms first; the stair, corridor and ramp are carved afterwards so no room wall seals a passage.
    const hallZ = cz + 3 + (base - UP) + 1;
    room(cx + 7, hallZ + 5, cx + 24, hallZ + 7, UP, 3, 0.02);              // corridor east (shell)
    room(cx - 6, hallZ, cx + 6, hallZ + 12, UP, 5);                       // the hall
    for (const [px, pz] of [[-3, 3], [3, 3], [-3, 9], [3, 9]]) for (let y = UP; y < UP + 5; y++) O.set(cx + px, y, hallZ + pz, B.StoneBrick);
    const camp = { x0: cx + 25, z0: hallZ - 2, x1: cx + 37, z1: hallZ + 14 };
    room(camp.x0, camp.z0, camp.x1, camp.z1, UP, 5);                      // Harrowgate's survey camp
    const cut = { x0: cx + 18, z0: camp.z1 + UP - LOW + 2, x1: cx + 44, z1: camp.z1 + UP - LOW + 23 };
    room(cut.x0, cut.z0, cut.x1, cut.z1, LOW, 8, 0.12);                   // the deep cut
    // Door in the tower's south wall, and the builders' stair going down under the south wall
    for (let y = base; y < base + 3; y++) for (let dx = -1; dx <= 1; dx++) O.set(cx + dx, y, cz + 3, B.Air);
    for (let k = 0; k <= base - UP; k++) {
      const z = cz + 3 + k, floor = base - k;
      for (let dx = -2; dx <= 2; dx++) {
        const wall = Math.abs(dx) === 2;
        for (let y = floor - 1; y <= floor + 4; y++) {
          if (wall) { if (y < base) O.set(cx + dx, y, z, B.StoneBrick); }
          else O.set(cx + dx, y, z, y === floor - 1 ? B.StoneBrick : B.Air);
        }
      }
    }
    // The corridor, opened through the hall's east wall and the camp's west wall
    for (let x = cx + 6; x <= cx + 25; x++) for (let z = hallZ + 5; z <= hallZ + 7; z++) {
      O.set(x, UP - 1, z, B.StoneBrick);
      for (let y = UP; y <= UP + 2; y++) O.set(x, y, z, B.Air);
    }
    // Ramp from the camp down into the deep cut
    for (let k = 0; k <= UP - LOW + 1; k++) {
      const z = camp.z1 + k, floor = Math.max(LOW, UP - k);
      for (let x = cx + 29; x <= cx + 33; x++) for (let y = floor - 1; y <= floor + 4; y++) O.set(x, y, z, y === floor - 1 ? B.StoneBrick : B.Air);
    }
    // Crystal outcrops left standing in the cut, and the cap: a dark band of basalt over the crystal
    for (const [ox, oz, hgt] of [[4, 5, 3], [21, 6, 4], [9, 15, 2], [17, 17, 3], [24, 12, 5]]) for (let y = LOW; y < LOW + hgt; y++) O.set(cut.x0 + ox, y, cut.z0 + oz, B.Crystal);
    for (let x = cut.x0; x <= cut.x1; x++) for (const y of [LOW + 7, LOW + 8]) O.set(x, y, cut.z1 + 1, B.Basalt);
    // The tally wall: a dressed panel at the far end
    for (let x = cut.x0 + 9; x <= cut.x0 + 17; x++) for (let y = LOW; y < LOW + 5; y++) O.set(x, y, cut.z1 + 1, (x + y) % 3 === 0 ? B.Basalt : B.StoneBrick);
    // Light: the survey crew's lamps, and crystal glow in the cut
    s.props.push(
      { t: 'lantern', x: cx + 0.5, y: UP, z: hallZ + 1.5 }, { t: 'glow', x: cx + 0.5, y: UP + 3, z: hallZ + 6.5, r: 9 },
      { t: 'lantern', x: cx + 16.5, y: UP, z: hallZ + 6.5 },
      { t: 'lantern', x: camp.x0 + 2.5, y: UP, z: camp.z0 + 2.5 }, { t: 'glow', x: camp.x0 + 6.5, y: UP + 3, z: camp.z0 + 8.5, r: 9 },
      { t: 'tent', x: camp.x0 + 9, y: UP, z: camp.z0 + 4, ry: Math.PI / 2, color: '#7a3a2a' },
      { t: 'crate', x: camp.x0 + 2, y: UP, z: camp.z0 + 12 }, { t: 'barrel', x: camp.x0 + 3, y: UP, z: camp.z0 + 13 },
      { t: 'desk', x: camp.x0 + 6.5, y: UP, z: camp.z0 + 1.5 },
      { t: 'glow', x: cut.x0 + 13.5, y: LOW + 4, z: cut.z0 + 10.5, r: 14, color: '#7fe0f4' },
      { t: 'glow', x: cut.x0 + 13.5, y: LOW + 2, z: cut.z1 - 1.5, r: 8, color: '#7fe0f4' },
    );
  }

  function buildObservatory(s: Site, base: number) {
    const cx = 600, cz = 1700;
    // The plateau is high (ground at y 79) and the world stops at y 95: the tower is as tall as that allows
    const H = Math.max(12, Math.min(30, BUILD_SY - 5 - base));
    tower(s, cx, cz, 9, H, base, B.StoneBrick, { crenel: true, door: 's', trim: B.Basalt, hollow: true });
    observatoryInterior(s, cx, cz, base, H);
    for (let a = -5; a <= 5; a++) for (const [x, z] of [[cx + a, cz - 5], [cx + a, cz + 5], [cx - 5, cz + a], [cx + 5, cz + a]]) {
      O.set(x, base + H - 3, z, B.Basalt); O.set(x, base + H - 2, z, B.StoneBrick);
      if ((x + z) % 2 === 0) O.set(x, base + H - 1, z, B.StoneBrick);
    }
    for (const [tx, tz] of [[cx - 5, cz - 5], [cx + 5, cz - 5], [cx - 5, cz + 5], [cx + 5, cz + 5]]) {
      for (let y = base - 1; y < base + H + 2; y++) O.set(tx, y, tz, y > base + H - 3 ? B.Cobble : B.StoneBrick);
      O.set(tx, base + H + 2, tz, B.Basalt);
      for (let y = base; y < base + 8; y++) for (const [ox, oz] of [[Math.sign(tx - cx), 0], [0, Math.sign(tz - cz)]]) O.set(tx + ox, y, tz + oz, y === base + 7 ? B.Cobble : B.StoneBrick);
    }
    s.props.push({ t: 'wallLantern', x: cx - 0.7, y: base + 2.4, z: cz + 4.6, ry: 0 }, { t: 'wallLantern', x: cx + 1.7, y: base + 2.4, z: cz + 4.6, ry: 0 });
    for (let y = 0; y < 4; y++) O.set(cx, base + H + y, cz, B.Crystal);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { O.set(cx + dx, base + H, cz + dz, B.Crystal); O.set(cx + dx, base + H + 1, cz + dz, B.Crystal); }
    house(s, cx - 16, cz + 6, 8, 7, 1, heightAt(cx - 12, cz + 9), 'slate', 'e', { wall: B.StoneBrick });
    s.props.push({ t: 'desk', x: cx - 3.5, y: heightAt(cx - 4, cz + 9), z: cz + 9.5, ry: Math.PI / 2 }); // Ilse's weather log
    s.props.push({ t: 'desk', x: cx + 3.5, y: heightAt(cx + 3, cz + 9), z: cz + 9.5, ry: Math.PI / 2 }); // the glass, set up on a trestle
    s.props.push({ t: 'glow', x: cx + 0.5, y: base + H + 2, z: cz + 0.5, r: 8, color: '#7fe0f4' });
    s.impostor.push({ x: cx + 0.5, y: base + H / 2, z: cz + 0.5, w: 9, h: H, d: 9, color: '#8a8f98' }, { x: cx + 0.5, y: base + H + 2, z: cz + 0.5, w: 3, h: 4, d: 3, color: '#7fe0f4' });
  }

  function buildTemple(s: Site, base: number) {
    const cx = 1190, cz = 1800;
    for (let z = cz - 10; z <= cz + 10; z++) for (let x = cx - 16; x <= cx + 16; x++) {
      foundation(x, z, base, B.StoneBrick);
      O.set(x, base - 1, z, (x + z) % 4 === 0 ? B.Basalt : B.StoneBrick);
      clearUp(x, z, base, base + 12);
    }
    for (let x = cx - 14; x <= cx + 14; x += 4) for (const z of [cz - 8, cz + 8]) {
      const broken = hash2(x, z, 111) < 0.3;
      for (let y = base; y < base + (broken ? 3 : 9); y++) O.set(x, y, z, B.StoneBrick);
      if (!broken) O.set(x, base + 9, z, B.Basalt);
    }
    // The fallen star: a cracked crystal mass in the middle
    for (let dy = 0; dy < 7; dy++) for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
      if (Math.hypot(dx, dz * 1.2) + dy * 0.5 < 3.4 && hash2(dx, dz + dy * 9, 112) > 0.15) O.set(cx + dx, base + dy, cz + dz, B.Crystal);
    }
    s.props.push({ t: 'glow', x: cx + 0.5, y: base + 3, z: cz + 0.5, r: 10, color: '#7fe0f4' });
    // Harrowgate's survey: stakes across the floor, a camp off the east end, and a test cut through the paving
    for (let x = cx + 6; x <= cx + 14; x += 4) for (const z of [cz - 5, cz + 5]) { s.props.push({ t: 'fence', x: x + 0.5, y: base, z: z + 0.5, len: 1 }); O.set(x, base, z, B.Barrier); O.set(x, base + 1, z, B.Barrier); }
    for (let z = cz - 2; z <= cz + 2; z++) for (let x = cx + 9; x <= cx + 13; x++) { O.set(x, base - 1, z, B.Air); O.set(x, base - 2, z, B.Crystal); }
    for (const [tx, tz, ry, col] of [[cx + 22, cz - 6, 0.4, '#7a3a2a'], [cx + 24, cz + 5, -0.3, '#8a6a3a']] as const) s.props.push({ t: 'tent', x: tx, y: heightAt(tx, tz), z: tz, ry, color: col });
    s.props.push({ t: 'cart', x: cx + 19, y: heightAt(cx + 19, cz), z: cz + 0.5, ry: Math.PI / 2 }, { t: 'crate', x: cx + 20, y: heightAt(cx + 20, cz + 2), z: cz + 2.5 });
    rect(s, cx - 17, cz - 11, cx + 26, cz + 11);
    s.impostor.push({ x: cx, y: base + 3, z: cz, w: 6, h: 7, d: 6, color: '#7fe0f4' });
    templeExtras(s, base);
  }

  function buildIslands(s: Site) {
    // Each island floats over the lowest ground nearby, so there is sky beneath it (world/holms.ts)
    const isles: [number, number, number, number][] = isleSpots().map((i) => [i.x, i.z, i.y, i.r]);
    let isleN = 0;
    for (const [ix, iz, iy, r] of isles) {
      for (let dy = -r; dy <= 2; dy++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        const depth = -dy;
        const rr = dy > 0 ? r - dy * 1.5 : r * (1 - depth / (r * 1.1)) + hash2(dx, dz, 121) * 1.2;
        if (Math.hypot(dx, dz) > rr) continue;
        let id: number = dy === 2 ? B.Grass : dy > -1 ? B.Dirt : depth > r * 0.6 ? B.Basalt : B.Stone;
        if (dy < -2 && hash2(dx + dy, dz, 122) > 0.97) id = B.Crystal;
        O.set(ix + dx, iy + dy, iz + dz, id);
      }
      // Roots trail from the underside: thin ones as props, the thickest as blocks
      for (let k = 0; k < r * 2.5; k++) {
        const a = hash2(ix, k, 125) * Math.PI * 2, d = Math.sqrt(hash2(iz, k, 126)) * r * 0.8;
        const x = Math.floor(ix + Math.cos(a) * d), z = Math.floor(iz + Math.sin(a) * d);
        const bottom = iy - Math.floor(1.1 * (r - Math.hypot(x - ix, z - iz)));
        const len = 3 + hash2(x, z, 127) * (r * 0.7);
        if (k % 4 === 0) for (let y = 1; y <= Math.min(4, len * 0.4); y++) O.set(x, bottom - y, z, y < 3 ? B.OakLog : B.Dirt);
        s.props.push({ t: 'root', x: x + 0.5, y: bottom + 0.6 - (k % 4 === 0 ? Math.min(4, Math.floor(len * 0.4)) : 0), z: z + 0.5, ry: a, len: 0.4 + hash2(z, x, 128) * 0.8, h: len, r: 0.3 });
      }
      // What stood on the isles: a ring of columns on the largest with crystal grown through its
      // floor, an arch on the next, broken piers on the rest. The tops stay under the world's ceiling.
      const top = iy + 3, room = BUILD_SY - 1 - top;
      const col = (x: number, z: number, h: number) => { for (let y = 0; y < Math.min(h, room); y++) O.set(x, top + y, z, y === 0 ? B.Cobble : (x + y + z) % 4 === 0 ? B.MossyStone : B.StoneBrick); };
      if (isleN === 0) {
        for (let dz = -5; dz <= 5; dz++) for (let dx = -5; dx <= 5; dx++) {
          if (Math.hypot(dx, dz) > 5.2 || hash2(ix + dx, iz + dz, 129) < 0.15) continue;
          O.set(ix + dx, top - 1, iz + dz, (dx + dz) % 2 === 0 ? B.StoneBrick : hash2(dx, dz, 130) < 0.5 ? B.MossyCobble : B.Cobble);
        }
        const hs = [6, 6, 2, 5, 1, 7, 3, 0];
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          if (hs[k]) col(Math.round(ix + Math.cos(a) * 5), Math.round(iz + Math.sin(a) * 5), hs[k]);
        }
        // A lintel still spanning the first two columns
        const [ax, az, bx, bz] = [ix + 5, iz, Math.round(ix + Math.cos(Math.PI / 4) * 5), Math.round(iz + Math.sin(Math.PI / 4) * 5)];
        for (let t = 0; t <= 8; t++) if (top + 6 < BUILD_SY) O.set(Math.round(ax + (bx - ax) * t / 8), top + 6, Math.round(az + (bz - az) * t / 8), B.StoneBrick);
        for (let k = 0; k < 4; k++) O.set(ix - 2 + k, top, iz + 3, B.MossyStone); // a fallen drum
        for (const [dx, dz, h] of [[0, 0, 3], [1, 0, 2], [0, 1, 1], [-1, -1, 2]]) for (let y = 0; y < h; y++) O.set(ix + dx, top + y, iz + dz, B.Crystal);
        s.props.push({ t: 'glow', x: ix + 0.5, y: top + 2, z: iz + 0.5, r: 5, color: '#9fe8ff' });
        // The forty-one's counting stones, standing inside three of the columns (the story's readings
        // are a step in from each: content/weatherholms.ts), and the fourth lying face down by the cut
        for (const deg of [0, 135, 225]) {
          const sx = Math.floor(ix + 0.5 + Math.cos((deg * Math.PI) / 180) * 4), sz = Math.floor(iz + 0.5 + Math.sin((deg * Math.PI) / 180) * 4);
          O.set(sx, top, sz, B.MossyStone); O.set(sx, top + 1, sz, B.StoneBrick);
        }
        O.set(ix + 2, top, iz + 2, B.MossyStone); O.set(ix + 3, top, iz + 2, B.MossyStone);
        // Harrowgate's cut: a square hole in the paving east of the crystal, raw crystal at the bottom
        for (let dx = 2; dx <= 3; dx++) for (let dz = -2; dz <= -1; dz++) {
          O.set(ix + dx, top - 1, iz + dz, B.Air); O.set(ix + dx, top - 2, iz + dz, B.Air); O.set(ix + dx, top - 3, iz + dz, B.Crystal);
        }
        s.props.push({ t: 'rope', x: ix + 2.2, y: top + 0.6, z: iz - 1.5, ry: 0, len: 0.2, h: 2.6, r: 0.05 });
        s.props.push({ t: 'glow', x: ix + 3, y: top - 2, z: iz - 1, r: 2.2, color: '#c8b8ff' });
        // The crew's things by the bridge: crates of crystal waiting for the basket, a barrel of water
        const dirX = Math.sign(hoistSpot().x - ix), dirZ = Math.sign(hoistSpot().z - iz);
        const camp = (k: number, w: number): [number, number] => [ix + 0.5 + dirX * k + (dirZ !== 0 ? w : 0), iz + 0.5 + dirZ * k + (dirX !== 0 ? w : 0)];
        for (const [k, w, t] of [[6.5, -3.5, 'crate'], [6.8, -2.6, 'crate'], [6.2, 3.5, 'barrel'], [6.1, -2.7, 'crate']] as const) {
          const [cx, cz] = camp(k, w);
          s.props.push({ t, x: cx, y: top, z: cz, ry: k });
        }
      } else if (isleN === 1) {
        for (const dx of [-2, 2]) col(ix + dx, iz, 6);
        for (let dx = -2; dx <= 1; dx++) if (top + 6 < BUILD_SY) O.set(ix + dx, top + 5, iz, B.StoneBrick); // the keystone end has gone
        for (let k = 0; k < 3; k++) O.set(ix - 1 + k, top - 1, iz + 2 + (k & 1), B.StoneBrick);
      } else {
        for (let k = 0; k < 2; k++) {
          const px = ix + Math.floor(hash2(ix, k, 123) * r) - (r >> 1), pz = iz + Math.floor(hash2(iz, k, 124) * r) - (r >> 1);
          col(px, pz, 2 + k * 2);
        }
      }
      // A wind-bent tree where there is headroom
      if (isleN !== 0 && r >= 7 && top + 10 < BUILD_SY) plantTree(ix + 2, iz - 2, top, 0.3);
      isleN++;
      s.impostor.push({ x: ix, y: iy - r * 0.35, z: iz, w: r * 2, h: r * 0.9, d: r * 2, color: '#6a6a72' }, { x: ix, y: iy + 2.5, z: iz, w: r * 2, h: 1, d: r * 2, color: '#6a9a4a' });
    }
    buildHoist(s);
    s.r = 260;
  }

  /**
   * Harrowgate's hoist: a timber tower beside the largest isle, a basket on a rope up its middle,
   * and a plank bridge from its top platform onto the isle. At its foot, the crew's camp and the
   * crystal store.
   */
  function buildHoist(s: Site) {
    const H = hoistSpot();
    const x0 = Math.floor(H.x), z0 = Math.floor(H.z), g = H.ground, top = H.top;
    // A level gravel yard round the tower's foot
    for (let dx = -6; dx <= 6; dx++) for (let dz = -6; dz <= 6; dz++) {
      if (Math.hypot(dx, dz) > 6.5) continue;
      const x = x0 + dx, z = z0 + dz;
      for (let y = Math.min(heightAt(x, z), g) - 3; y < g; y++) O.set(x, y, z, y === g - 1 ? (Math.abs(dx) <= 2 && Math.abs(dz) <= 2 ? B.Planks : B.Gravel) : B.Dirt);
      clearUp(x, z, g, g + 8);
    }
    // Four corner posts, braced every six blocks round the outside (the middle is the basket's shaft)
    for (let y = g; y < top - 1; y++) for (const [cx, cz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) O.set(x0 + cx, y, z0 + cz, B.Timber);
    for (let y = g + 5; y < top - 1; y += 6) for (let k = -1; k <= 1; k++) {
      O.set(x0 + k, y, z0 - 2, B.Planks); O.set(x0 + k, y, z0 + 2, B.Planks);
      O.set(x0 - 2, y, z0 + k, B.Planks); O.set(x0 + 2, y, z0 + k, B.Planks);
    }
    // The top platform, and the bridge from it to the isle's grass
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) { O.set(x0 + dx, top - 1, z0 + dz, B.Planks); clearUp(x0 + dx, z0 + dz, top, top + 4); }
    // The bridge stops where the isle's grass starts (its edge is r - 3 from the middle), short of the ring
    for (let k = 3; k <= 9; k++) for (let w = -2; w <= 2; w++) {
      const x = x0 + H.dx * k + (H.dz !== 0 ? w : 0), z = z0 + H.dz * k + (H.dx !== 0 ? w : 0);
      O.set(x, top - 1, z, B.Planks);
      if (k < 9) clearUp(x, z, top, top + 3);
    }
    // Rails along the bridge, a lantern at each end, the winch and the basket
    const side = (k: number, w: number): [number, number] => [x0 + 0.5 + H.dx * k + (H.dz !== 0 ? w : 0), z0 + 0.5 + H.dz * k + (H.dx !== 0 ? w : 0)];
    const along = Math.atan2(H.dx, H.dz);
    // Rails: two-high timber posts every other block along both edges, rope strung between them,
    // and the gaps barred two high, so nobody steps or hops off a thirty-block drop by accident
    for (let k = 3; k <= 9; k++) for (const w of [-2, 2]) {
      const x = x0 + H.dx * k + (H.dz !== 0 ? w : 0), z = z0 + H.dz * k + (H.dx !== 0 ? w : 0);
      const post = (k - 3) % 2 === 0;
      O.set(x, top, z, post ? B.Timber : B.Barrier);
      O.set(x, top + 1, z, post ? B.Timber : B.Barrier);
      if (post && k < 9) { const [rx, rz] = side(k, w); s.props.push({ t: 'rope', x: rx, y: top + 1.85, z: rz, ry: along, len: 2, h: 0.25, r: 0.05 }); }
    }
    for (const k of [2.6, 9]) { const [lx, lz] = side(k, 2); s.props.push({ t: 'lantern', x: lx, y: top, z: lz, ry: along }); }
    s.props.push({ t: 'crate', x: x0 + 0.5, y: top, z: z0 + 0.5, ry: 0.1 }); // the basket, at the top
    s.props.push({ t: 'rope', x: x0 + 0.5, y: top + 2.2, z: z0 + 0.5, ry: 0, len: 0.2, h: top - g + 1, r: 0.05 });
    const back = (k: number, w: number): [number, number] => [x0 + 0.5 - H.dx * k + (H.dz !== 0 ? w : 0), z0 + 0.5 - H.dz * k + (H.dx !== 0 ? w : 0)];
    const [wx, wz] = back(4, -2), [ex, ez] = back(4, 2.5);
    s.props.push({ t: 'cart', x: wx, y: g, z: wz, ry: along }, { t: 'barrel', x: ex, y: g, z: ez });
    // The camp: two tents, a fire, and the crystal store (crates, stacked)
    const [tx1, tz1] = back(9, -4), [tx2, tz2] = back(9, 4), [fx, fz] = back(7, 0);
    s.props.push({ t: 'tent', x: tx1, y: heightAt(tx1, tz1), z: tz1, ry: along, color: '#4a4a52' }, { t: 'tent', x: tx2, y: heightAt(tx2, tz2), z: tz2, ry: along, color: '#6a5a3a' });
    s.props.push({ t: 'firepit', x: fx, y: g, z: fz });
    const [sx, sz] = back(-1, 5);
    for (let k = 0; k < 5; k++) s.props.push({ t: 'crate', x: sx + (k % 3) * 0.75, y: g + (k >= 3 ? 0.62 : 0), z: sz + (k >= 3 ? 0.35 : 0), ry: k * 0.3 });
    s.props.push({ t: 'glow', x: sx + 0.7, y: g + 1, z: sz, r: 2, color: '#9fe8ff' });
    const [nx, nz] = back(3, -3.5);
    s.props.push({ t: 'notice', x: nx, y: g, z: nz, ry: along });
    rect(s, x0 - 12, z0 - 12, x0 + 12, z0 + 12);
  }

  function buildWreck(s: Site, x: number, z: number) {
    // A shingle bar runs out from the beach and buries the bow; the stern is still in the surf.
    // The bar steps down from the shore a block at a time, so it can be walked both ways.
    for (let xx = x - 24; xx <= x + 4; xx++) for (let w = -6; w <= 6; w++) {
      const along = (xx - (x - 10)) / 14.5;
      if (along * along + (w / 6.5) * (w / 6.5) > 1) continue;
      const zz = z + w;
      const ground = heightAt(xx, zz);
      const top = Math.min(SEA + 8, SEA + 1 + Math.max(0, Math.floor((x - 10 - xx) * 0.8)));
      if (ground >= top) continue; // the beach is already this high
      for (let y = ground - 1; y < top; y++) O.set(xx, y, zz, y >= top - 1 ? B.Sand : B.Gravel);
      for (let y = top; y <= SEA; y++) O.set(xx, y, zz, B.Air);
    }
    // The Gannet: keel along +x from the bow (buried in the bar) to the stern in the surf, heeled to
    // starboard, her port side stove in amidships so the ribs show, the starboard quarter gone.
    const half = (i: number) => (i < 2 ? 1 : i < 5 ? 2 : i < 14 ? 3 : 2);
    const keelY = (i: number) => SEA - 3 + Math.floor(i / 7);
    for (let i = 0; i < 19; i++) {
      const W = half(i), ky = keelY(i), X = x + i;
      O.set(X, ky - 1, z, B.Timber); // the keel
      for (let w = -W; w <= W; w++) {
        if (i > 13 && w > 0) continue;
        const gun = ky + 5 + (i < 3 ? 1 : 0) - (w > 0 ? 1 : 0); // sheer up to the bow; heeled
        if (Math.abs(w) < W) { O.set(X, ky + (Math.abs(w) >= 2 ? 1 : 0), z + w, B.Planks); continue; }
        const breach = w < 0 && i >= 7 && i <= 12;
        for (let y = ky + 1; y <= gun; y++) {
          if (breach && y > ky + 2 && y < gun) { if (i % 2 === 1) O.set(X, y, z + w, B.Timber); continue; } // ribs
          O.set(X, y, z + w, y === gun ? B.Timber : (y - ky) % 2 === 0 ? B.Planks : B.DarkPlanks);
        }
      }
      // Deck beams every third frame, and the foredeck still planked
      if (i % 3 === 0 || i < 4) for (let w = -W + 1; w <= W - 1; w++) if (!(i > 13 && w > 0)) O.set(X, ky + 4 + (i < 3 ? 1 : 0), z + w, i < 4 ? B.Planks : B.DarkPlanks);
    }
    for (let y = keelY(0); y <= SEA + 4; y++) O.set(x - 1, y, z, B.Timber); // stem post, out of the shingle
    for (let y = keelY(18); y <= keelY(18) + 1; y++) O.set(x + 19, y, z, B.Timber); // stump of the sternpost
    // The mainmast, snapped, with its yard fallen across the rail
    for (let y = keelY(6); y < SEA + 8; y++) O.set(x + 6, y, z, B.Timber);
    for (let k = 0; k < 5; k++) O.set(x + 7 + k, SEA + 6 - k, z - 1 + (k >> 1), B.Timber);
    s.props.push({ t: 'rope', x: x + 6.5, y: SEA + 7.8, z: z + 0.5, ry: Math.PI, len: 6.5, h: 3.2, r: 0.5 });
    s.props.push({ t: 'rope', x: x + 6.5, y: SEA + 7.6, z: z + 0.5, ry: -0.4, len: 8, h: 8, r: 0.6 });
    s.props.push({ t: 'rope', x: x + 6.5, y: SEA + 7.2, z: z + 0.5, ry: Math.PI / 2 + 0.2, len: 3.4, h: 4.6, r: 0.3 });
    // Cargo strewn up the bar and floating in the surf. Col Maddox's sea chest is under the crate by the bow.
    const onBar = (px: number, pz: number) => Math.max(heightAt(Math.floor(px), Math.floor(pz)), Math.min(SEA + 8, SEA + 1 + Math.max(0, Math.floor((x - 10 - Math.floor(px)) * 0.8))));
    s.props.push({ t: 'crate', x: x - 3, y: onBar(x - 3, z + 2), z: z + 2 }, { t: 'barrel', x: x - 5, y: onBar(x - 5, z - 2), z: z - 2 });
    for (const [dx, dz, t] of [[-7.5, -3.5, 'barrel'], [-11, 2.5, 'crate'], [-4, -4.2, 'crate'], [-12.5, -2, 'barrel'], [-8.2, 3.6, 'barrel'], [1.5, 3.4, 'crate']] as const) s.props.push({ t, x: x + dx, y: onBar(x + dx, z + dz), z: z + dz, ry: dx * 0.7 });
    for (const [dx, dz] of [[9, 5.5], [13, -4.5], [4.5, -5.5]]) s.props.push({ t: 'barrel', x: x + dx, y: SEA - 0.45, z: z + dz, ry: dx });
    s.props.push({ t: 'furn', item: 'coil', x: x - 6.5, y: onBar(x - 6.5, z + 1.2), z: z + 1.2 }, { t: 'furn', item: 'coil', x: x + 2.5, y: keelY(2) + 6, z: z - 0.5 });
    // The ship's boat, dragged up the bar and left
    s.props.push({ t: 'boat', x: x - 12, y: onBar(x - 12, z - 4) + 0.5, z: z - 4, ry: 2.6 });
    s.props.push({ t: 'rope', x: x - 11, y: onBar(x - 11, z - 3.8) + 0.6, z: z - 3.8, ry: -0.5, len: 4, h: 0.55, r: -0.1 });
    // Gulls' rocks in the surf, white with droppings, gulls on them and on the wreck
    for (const [rx, rz, rh] of [[x + 11, z - 10, 4], [x + 16, z + 9, 3], [x + 4, z - 12, 2]]) {
      for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dz * 1.2);
        if (d > 2.3) continue;
        const top = SEA + rh - Math.round(d * 1.1) - (hash2(rx + dx, rz + dz, 75) < 0.3 ? 1 : 0);
        for (let y = heightAt(rx + dx, rz + dz) - 1; y <= top; y++) O.set(rx + dx, y, rz + dz, y === top && d < 0.9 ? B.Snow : y > SEA - 1 ? (hash2(rx + dx, y + rz + dz, 78) < 0.25 ? B.Gravel : B.Stone) : B.Basalt);
      }
      s.props.push({ t: 'furn', item: 'gull', x: rx + 0.5, y: SEA + rh + 1, z: rz + 0.5, ry: rx }, { t: 'furn', item: 'gull', x: rx + 0.85, y: SEA + rh + 1, z: rz + 0.2, ry: rz });
    }
    for (const [i, ry] of [[3, 1], [9, -2], [16, 0.5]]) s.props.push({ t: 'furn', item: 'gull', x: x + i + 0.5, y: keelY(i) + 6 + (i < 3 ? 1 : 0), z: z - half(i) + 0.5, ry });
    s.props.push({ t: 'furn', item: 'gull', x: x + 6.5, y: SEA + 8, z: z + 0.5, ry: 2 });
    rect(s, x - 24, z - 13, x + 20, z + 12);
  }

  /**
   * Wendside Cottage: a small log-and-stone homestead standing empty by the road (owner 2026-11-05: a small
   * hall with a hearth). Boarded walls on a mossy stone footing, the corner logs crossed and left long, a
   * covered porch on log posts across the front, the hearth inside at the chimney, a woodpile under the
   * west eaves, and the notice on its post by the road.
   */
  function buildCottage(s: Site, base: number) {
    const X0 = 404, Z0 = 197, W = 8, D = 7;
    house(s, X0, Z0, W, D, 1, base, 'thatch', 's', { role: 'vacant', wall: B.Planks, front: 'boarded', frame: B.OakLog, trim: ['shutters'] });
    // the footing: fieldstone, moss in the joints, the doorway left clear
    for (let x = X0; x < X0 + W; x++) for (let z = Z0; z < Z0 + D; z++) {
      if (x !== X0 && x !== X0 + W - 1 && z !== Z0 && z !== Z0 + D - 1) continue;
      if (x === X0 + W / 2 && z === Z0 + D - 1) continue;
      O.set(x, base, z, hash2(x, z, 211) < 0.35 ? B.MossyCobble : B.Cobble);
    }
    // the corner logs, crossed and left long
    for (const [cx, cz, ox, oz] of [[X0, Z0, -1, -1], [X0 + W - 1, Z0, 1, -1], [X0, Z0 + D - 1, -1, 1], [X0 + W - 1, Z0 + D - 1, 1, 1]]) {
      for (const y of [base + 1, base + 3]) { O.set(cx + ox, y, cz, B.OakLog); O.set(cx, y, cz + oz, B.OakLog); }
    }
    // the porch: a plank deck the width of the house, log posts at its front, and a pent roof of dark boards
    const PZ = Z0 + D;
    for (let x = X0 - 1; x <= X0 + W; x++) for (let z = PZ; z <= PZ + 2; z++) {
      O.set(x, base - 1, z, B.Planks);
      for (let y = base; y <= base + 1; y++) O.set(x, y, z, B.Air);
      O.set(x, z === PZ + 2 ? base + 2 : base + 3, z, B.DarkPlanks);
    }
    for (const px of [X0, X0 + W - 1]) for (let y = base; y <= base + 1; y++) O.set(px, y, PZ + 2, B.OakLog);
    // the woodpile under the west eaves
    for (let z = Z0 + 1; z <= Z0 + 4; z++) for (let y = base; y <= base + (z === Z0 + 4 ? 0 : 1); y++) O.set(X0 - 1, y, z, B.OakLog);
    rect(s, X0 - 3, Z0 - 2, X0 + W + 2, PZ + 5);
    s.props.push({ t: 'sign', x: 410.5, y: base, z: PZ + 3.6, ry: 0, text: 'FOR SALE\nEnquire within' });
    s.props.push({ t: 'barrel', x: 404.6, y: base, z: 204.6 });
    // The joiner's bench under the east eaves (see COTTAGE.bench), a stack of logs beside it
    s.props.push({ t: 'desk', x: 412.6, y: base, z: 199.5, ry: -Math.PI / 2 });
    s.props.push({ t: 'crate', x: 412.7, y: base, z: 201.4 });
  }

  /**
   * The Charter's lots: the five at Wendside along the Ford road with the land board, and the estates
   * by the Post towns (data/estates.ts), each a row of lots levelled flat with their fronts on a lane of
   * their own and a track out to the road, the estate's name on a board where it meets the road. A
   * stake at each corner of a lot, a rope along its front and its number on a board; who holds it is
   * shown over that by the house that goes up (game/Building.ts).
   */
  function buildLots(s: Site, lots: Lot[], estate?: Estate) {
    for (const l of lots) {
      rect(s, l.x0, l.z0, l.x0 + LOT_W, l.z0 + LOT_D);
      for (const [cx, cz] of [[l.x0, l.z0], [l.x0 + LOT_W - 1, l.z0], [l.x0, l.z0 + LOT_D - 1], [l.x0 + LOT_W - 1, l.z0 + LOT_D - 1]]) {
        const y = heightAt(cx, cz);
        O.set(cx, y, cz, B.OakLog);
      }
      // The road side: a rope between the front stakes, and the lot's number on a board
      const f = lotFront(l), across = l.door === 'n' || l.door === 's';
      const y = heightAt(Math.floor(f.x), Math.floor(f.z));
      const n = l.name.match(/^Lot (\d+)/)![1];
      // (a strand runs along +x before it's turned: ry 0 lays it along x, -PI/2 along z)
      s.props.push(across ? { t: 'rope', x: l.x0 + 0.5, y: y + 0.9, z: f.z, ry: 0, len: LOT_W - 1, h: 0, r: 0.25 } : { t: 'rope', x: f.x, y: y + 0.9, z: l.z0 + 0.5, ry: -Math.PI / 2, len: LOT_D - 1, h: 0, r: 0.25 });
      const out = 0.6;
      s.props.push({ t: 'sign', x: f.x + (across ? 0.5 : Math.sin(f.ry) * out), y, z: f.z + (across ? Math.cos(f.ry) * out : 0.5), ry: f.ry, text: `LOT ${n}` });
    }
    if (!estate) { s.props.push({ t: 'notice', x: LAND_BOARD.x, y: heightAt(LAND_BOARD.x, LAND_BOARD.z), z: LAND_BOARD.z, ry: 0 }); return; }
    // The estate's lane along the lots' fronts, three wide, and a track two wide out to the road
    const pathLine = (ax: number, az: number, bx: number, bz: number, half: number, trees: boolean) => {
      const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
      for (let t = 0; t <= L; t += 0.5) for (let o = -half; o <= half; o += 0.5) {
        const x = Math.floor(ax + ux * t - uz * o), z = Math.floor(az + uz * t + ux * o);
        const y = heightAt(x, z);
        if (y > SEA) O.set(x, y - 1, z, hash2(x, z, 913) < 0.18 ? B.Gravel : B.Path);
      }
      // (kept clear of trees in short pieces, so a slanting track doesn't clear a great box round it)
      if (trees) for (let t = 0; t < L; t += 4) { const x = ax + ux * t, z = az + uz * t; rect(s, x - 2, z - 2, x + 2, z + 2); }
    };
    {
      const e = estate;
      const [[ax, az], [bx, bz]] = e.lane, [[tx, tz], [rx, rz]] = e.track;
      pathLine(ax, az, bx, bz, 1, true);
      pathLine(tx, tz, rx, rz, 0.5, true);
      // The estate's name where the track leaves the road, beside it, facing the road
      const L = Math.hypot(tx - rx, tz - rz), ux = (tx - rx) / L, uz = (tz - rz) / L;
      const sx = rx + ux * 4 + uz * 2, sz = rz + uz * 4 - ux * 2;
      s.props.push({ t: 'sign', x: sx, y: heightAt(Math.floor(sx), Math.floor(sz)), z: sz, ry: Math.atan2(-ux, -uz), text: `${e.name.toUpperCase()}\nLots let by the ${landAt(rx) === 'morrow' ? 'Assembly' : 'Charter'}` });
    }
  }

  /**
   * Bett Rook's ropewalk outside Gullmouth: a long open shed where the harbour's rope is laid. At its
   * head the spinning jack, a timber frame whose hooks a crank turns; down the walk the strands
   * stretched over the stakes, with the traveller (the sledge that lays them together) partway along;
   * at the foot the tar kettle, the finished coils and the hemp waiting to be spun (the people:
   * data/content/ropewalk.ts). Along +u from its head; v across it.
   */
  function buildRopewalk(s: Site) {
    const { x0, z0, len, alongX, base } = ROPEWALK, W = 7;
    const at = (u: number, v: number): [number, number] => (alongX ? [x0 + u, z0 + v] : [x0 + v, z0 + u]);
    // (a strand runs along +x before it's turned: ry 0 lays it along x, -PI/2 along z)
    const ryU = alongX ? 0 : -Math.PI / 2, ryV = alongX ? -Math.PI / 2 : 0;
    const P = (u: number, v: number) => { const [x, z] = at(u, v); return { x: x + 0.5, z: z + 0.5 }; };
    for (let u = -2; u < len + 2; u++) for (let v = -1; v <= W; v++) {
      const [x, z] = at(u, v);
      foundation(x, z, base, B.Dirt);
      O.set(x, base - 1, z, v < 0 || v >= W || u < 0 || u >= len ? B.Path : hash2(x, z, 515) < 0.25 ? B.Gravel : B.Dirt);
      clearUp(x, z, base, base + 9);
      if (u < 0 || u >= len || v < 0 || v >= W) continue;
      // Posts every four along both sides under the roof, a knee wall of boards along the weather side
      const side = v === 0 || v === W - 1;
      if (side && u % 4 === 0) for (let y = base; y < base + 4; y++) O.set(x, y, z, B.OakLog);
      else if (v === W - 1 && u > 3 && u < len - 3) O.set(x, base, z, B.Planks);
    }
    const mid = P(len / 2 - 0.5, W / 2 - 0.5);
    s.props.push({ t: 'roof', x: mid.x, y: base + 4, z: mid.z, len, span: W, rise: roofRise(W), ry: alongX ? 0 : Math.PI / 2, mat: 'slate' });
    // The jack at the head: two posts and a crossbeam, its three hooks the strands start from
    for (const v of [1, 5]) for (let y = base; y < base + 3; y++) { const [x, z] = at(2, v); O.set(x, y, z, B.Timber); }
    for (let v = 1; v <= 5; v++) { const [x, z] = at(2, v); O.set(x, base + 3, z, B.DarkPlanks); }
    // The strands, stretched down the walk over a stake every eight
    for (const v of [2, 3, 4]) { const a = P(2.6, v); s.props.push({ t: 'rope', x: a.x, y: base + 1.7, z: a.z, ry: ryU, len: len - 9, h: 0, r: 0.12 }); }
    for (let u = 10; u < len - 7; u += 8) { const [x, z] = at(u, 3); O.set(x, base, z, B.OakLog); }
    // The traveller: a sledge with a top laying the three strands together, a third of the way down
    const tr = P(Math.round(len / 3), 3);
    s.props.push({ t: 'furn', item: 'crate', x: tr.x, y: base, z: tr.z, ry: ryU });
    s.props.push({ t: 'furn', item: 'coil', x: tr.x, y: base + 0.7, z: tr.z, ry: 0 });
    // The foot: the tar kettle on its fire, coils of finished rope, hemp bales, a bench
    const k = P(len - 3, 1.5);
    s.props.push({ t: 'firepit', x: k.x, y: base, z: k.z }, { t: 'smoke', x: k.x, y: base + 1.2, z: k.z });
    s.props.push({ t: 'barrel', x: k.x + (alongX ? 0 : 1.2), y: base, z: k.z + (alongX ? 1.2 : 0) });
    for (const [u, v] of [[len - 5, 4.6], [len - 4, 5.2], [len - 6, 5.0], [len - 5, 5.6]] as const) { const c = P(u, v); s.props.push({ t: 'furn', item: 'coil', x: c.x, y: base, z: c.z, ry: u * 0.7 }); }
    for (const [u, v] of [[len - 9, 5.3], [len - 10, 5.3]] as const) { const c = P(u, v); O.set(Math.floor(c.x), base, Math.floor(c.z), B.Hay); }
    const b = P(4, 5.4);
    s.props.push({ t: 'bench', x: b.x, y: base, z: b.z, ry: ryU });
    for (const u of [6, 42, len - 10]) { const l = P(u, 0.2); s.props.push({ t: 'lantern', x: l.x, y: base + 3.2, z: l.z }); }
    { const g = P(-1.2, 1); s.props.push({ t: 'sign', x: g.x, y: base, z: g.z, ry: alongX ? -Math.PI / 2 : Math.PI, text: 'ROOK\'S ROPEWALK\nRope laid to order' }); }
    { const [ax, az] = at(-2, -1), [bx, bz] = at(len + 1, W); rect(s, Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx) + 1, Math.max(az, bz) + 1); }
  }

  /**
   * A Charter Post coaching yard (data/postStations.ts): the stable block for the Post's horses with its
   * doors to the road, a yard in front, the rail the pair are tied to, hay, a trough, a lantern and the
   * board. The cart and the horses standing in it are the game's (game/PostStations.ts).
   */
  function buildPostStation(s: Site, y: PostYard) {
    const W = (u: number, v: number) => yardAt(y, u, v);
    const box = (u0: number, v0: number, u1: number, v1: number): [number, number, number, number] => {
      const [ax, az] = W(u0, v0), [bx, bz] = W(u1, v1);
      return [Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz)];
    };
    const morrow = landAt(y.x) === 'morrow', B0 = y.base;
    // Level the ground for the whole of it
    for (let v = -7; v <= 4; v++) for (let u = -7; u <= 7; u++) {
      const [x, z] = W(u, v);
      foundation(x, z, B0, B.Dirt);
      O.set(x, B0 - 1, z, B.Grass);
      clearUp(x, z, B0, B0 + 12);
    }
    // The stable block, its doors to the road: weatherboard in the Counties, sandstone in Morrow
    const [hx0, hz0, hx1, hz1] = box(-6, -7, 6, -3);
    house(s, hx0, hz0, hx1 - hx0 + 1, hz1 - hz0 + 1, 1, B0, morrow ? 'red' : 'slate', y.face, { wall: morrow ? B.Sandstone : B.Planks, role: 'store', chimney: false, signs: false });
    // The yard in front of it
    const [yx0, yz0, yx1, yz1] = box(-6, -2, 6, 4);
    pave(yx0, yz0, yx1, yz1, B0, 'yard');
    const at = (u: number, v: number) => { const [x, z] = W(u, v); return { x: x + 0.5, y: B0, z: z + 0.5 }; };
    const ry = yardYaw(y), across = y.face === 'n' || y.face === 's' ? 0 : Math.PI / 2;
    // The rail the pair are tied to (solid, so nobody walks through it)
    {
      const a = at(4, 1.2);
      s.props.push({ t: 'fence', x: a.x, y: B0, z: a.z, ry: across, len: 4 });
      // (its cells from where it actually stands, whichever way the yard faces)
      for (let k = -1.8; k <= 1.8; k += 0.3) O.set(Math.floor(across ? a.x : a.x + k), B0, Math.floor(across ? a.z + k : a.z), B.Barrier);
    }
    // Hay against the block, a trough of two barrels, a crate of harness, the lantern and the board
    for (const [u, v, h] of [[-6, -2, 2], [-5, -2, 1], [6, -2, 1]] as const) { const [x, z] = W(u, v); for (let k = 0; k < h; k++) O.set(x, B0 + k, z, B.Hay); }
    s.props.push({ t: 'barrel', ...at(6, 2.2) }, { t: 'barrel', ...at(6, 3.1) }, { t: 'crate', ...at(-6, 0.4) });
    s.props.push({ t: 'lantern', ...at(-6.4, 3.6) });
    s.props.push({ t: 'sign', ...at(6.2, 3.8), ry, text: morrow ? 'ASSEMBLY POST\nCarts to every town' : 'CHARTER POST\nCarts to every town' });
    const [rx0, rz0, rx1, rz1] = box(-7, -7, 7, 4);
    rect(s, rx0, rz0, rx1 + 1, rz1 + 1);
  }

  /**
   * A ferry's jetty (data/ferries.ts): planks on piles three wide from the shore out to where she lies
   * alongside its head, a lantern at the end, and a board at the landward end with her name and her stops.
   */
  function buildPier(s: Site, r: FerryRoute, k: number) {
    const pl = FERRY_PLAN[r.id]!.piers[k];
    // (off a quay built above the water, Gullmouth's, the boards run level with the quay: laid at the water's height
    // they cut a pit into the quay's edge where they met it, owner 2026-11-12)
    const D = r.stops[k]?.deck ?? SEA;
    const [ax, az] = [pl.from[0] + 0.5, pl.from[1] + 0.5], [bx, bz] = [pl.to[0] + 0.5, pl.to[1] + 0.5];
    const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
    const at = (t: number, o: number): [number, number] => [ax + ux * t - uz * o, az + uz * t + ux * o];
    const done = new Set<string>();
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (let t = 0; t <= L + 0.5; t += 0.25) for (let o = -1.2; o <= 1.2; o += 0.3) {
      const [fx, fz] = at(t, o), x = Math.floor(fx), z = Math.floor(fz), key = x + ',' + z;
      if (done.has(key)) continue;
      done.add(key);
      const ground = heightAt(x, z);
      if (ground > SEA + 1) continue; // (the land end: it's ashore already)
      O.set(x, D, z, B.Planks);
      clearUp(x, z, D + 1, D + 7);
      x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z);
    }
    // Piles down to the bottom along both edges, every few blocks
    for (let t = 1; t <= L; t += 3.5) for (const o of [-1.1, 1.1]) {
      const [fx, fz] = at(t, o), x = Math.floor(fx), z = Math.floor(fz);
      for (let y = Math.max(1, heightAt(x, z) - 1); y < D; y++) O.set(x, y, z, B.Timber);
    }
    const ry = Math.atan2(ux, uz);
    { const [lx, lz] = at(L - 0.2, 1.05); s.props.push({ t: 'lantern', x: lx, y: D + 1, z: lz, ry }); }
    { const [sx, sz] = at(1.4, -1.05); s.props.push({ t: 'sign', x: sx, y: D + 1, z: sz, ry: ry + Math.PI, text: `${r.ship.replace(/^the /, '').toUpperCase()}\n${r.stops.map((q) => q.name).join(' · ')}` }); }
    { const [bx2, bz2] = at(L - 0.4, -1.0); s.props.push({ t: 'bollard', x: bx2, y: D + 1, z: bz2, ry }); }
    rect(s, x0, z0, x1 + 1, z1 + 1);
  }

  /**
   * Hall Row (data/guildhalls.ts): the lane off the south road under Ansbury's wall, the eight company
   * halls either side of it, each its own company's colours with a walled yard behind through a back
   * door, and Walter Pinnock's desk at the lane's head. What a guild has built in one comes and goes with
   * the realm's book (game/GuildHalls.ts), and so does the board at its gate.
   */
  function buildHallRow(s: Site) {
    const P = (d: PropDesc) => { s.props.push(d); };
    const at = (h: Hall, u: number, v: number) => hallAt(h, u, v);
    /** A hall's cell (u, v counted from its west end and its front wall, as data/guildhalls.ts hallAt). */
    const cell = (h: Hall, u: number, v: number): [number, number] => [h.x0 + u, h.door === 's' ? h.z0 + h.d - 1 - v : h.z0 + v];
    // ------------------------------------------------------------------ the lane
    {
      const [[ax, az], [bx, bz]] = HALL_LANE;
      for (let x = ax; x <= bx; x++) for (let o = -1; o <= 1; o++) {
        const z = Math.floor(az) + o, y = heightAt(x, z);
        O.set(x, y - 1, z, o === 0 && hash2(x, z, 917) < 0.5 ? B.Cobble : B.Flagstone);
        clearUp(x, z, y, y + 8);
      }
      rect(s, ax, az - 2, bx, bz + 2);
      // Lamps between the halls, on alternate sides
      [882, 916, 950, 984].forEach((x, i) => {
        const z = i % 2 ? az + 2.4 : az - 2.4;
        P({ t: 'lantern', x, y: heightAt(Math.floor(x), Math.floor(z)), z, ry: i % 2 ? Math.PI : 0 });
      });
      const sx = ax + 5, sz = az - 2.6;
      P({ t: 'sign', x: sx, y: heightAt(Math.floor(sx), Math.floor(sz)), z: sz, ry: -Math.PI / 2, text: 'HALL ROW\nHalls let to guilds\nApply to the Clerk' });
    }
    // ------------------------------------------------------------------ the clerk's desk at the lane's head
    {
      const { desk } = HALL_CLERK, y = heightAt(Math.floor(desk.x), Math.floor(desk.z));
      P({ t: 'furn', item: 'desk', x: desk.x, y, z: desk.z, ry: 0 });
      P({ t: 'furn', item: 'chair', x: desk.x + 1.4, y, z: desk.z - 0.9, ry: -Math.PI / 2 });
      P({ t: 'awning', x: desk.x, y: y + 2.9, z: desk.z - 1.2, ry: 0, len: 3.4, color: '#2f528f' });
      P({ t: 'furn', item: 'strongbox', x: desk.x - 1.5, y, z: desk.z - 0.9, ry: 0 });
      for (let x = Math.floor(desk.x) - 2; x <= Math.floor(desk.x) + 2; x++) for (let z = Math.floor(desk.z) - 2; z <= Math.floor(desk.z); z++) { const yy = heightAt(x, z); O.set(x, yy - 1, z, B.Flagstone); clearUp(x, z, yy, yy + 5); }
      rect(s, desk.x - 3, desk.z - 3, desk.x + 3, desk.z + 1);
    }
    // ------------------------------------------------------------------ the halls
    for (const h of HALLS) {
      const Y = h.base, back = h.door === 's' ? 'n' : 's';
      houseInto(O, s, h.x0, h.z0, h.w, h.d, 2, Y, h.roof, h.door, { role: 'vacant', wall: h.wall, front: h.front, trim: h.trim, impostor: false, signs: false });
      // The front garden, from the door to the lane: flags up the middle, grass either side, a low wall along the lane
      for (let u = -1; u <= h.w; u++) for (let v = -2; v <= -1; v++) {
        const [x, z] = cell(h, u, v);
        foundation(x, z, Y, B.Dirt);
        O.set(x, Y - 1, z, Math.abs(u - 7) <= 0 ? B.Flagstone : B.Grass);
        clearUp(x, z, Y, Y + 6);
      }
      // The yard behind: flagged, walled two high, a gate in the east wall and a back door from the hall
      for (let u = 0; u < h.w; u++) for (let v = 11; v <= 20; v++) {
        const [x, z] = cell(h, u, v);
        foundation(x, z, Y, B.Cobble);
        const wall = u === 0 || u === h.w - 1 || v === 20;
        const gate = u === h.w - 1 && (v === 12 || v === 13);
        O.set(x, Y - 1, z, wall ? B.Cobble : hash2(x, z, 919) < 0.2 ? B.Cobble : B.Flagstone);
        clearUp(x, z, Y, Y + 8);
        if (wall && !gate) { O.set(x, Y, z, B.Cobble); O.set(x, Y + 1, z, B.StoneBrick); }
      }
      {
        // (the east gate's path out to the lane, along the hall's side)
        for (let v = -2; v <= 13; v++) { const [x, z] = cell(h, h.w, v); foundation(x, z, Y, B.Dirt); O.set(x, Y - 1, z, B.Path); clearUp(x, z, Y, Y + 8); }
        const [bx, bz] = cell(h, 1, 10);
        O.set(bx, Y, bz, B.Air); O.set(bx, Y + 1, bz, B.Air); O.set(bx, Y + 2, bz, B.DarkPlanks);
        const l = openDoorPlace({ x0: h.x0, z0: h.z0, w: h.w, d: h.d, floors: 2, base: Y, door: back, doorX: bx, doorZ: bz });
        P({ t: 'furn', item: 'doorOpen', x: l.x, y: Y, z: l.z, ry: l.ry, swing: true, doorKind: 'rough', role: 'home' });
      }
      const [yx0, yz0] = cell(h, 0, 20), [yx1, yz1] = cell(h, h.w - 1, 11);
      rect(s, Math.min(yx0, yx1), Math.min(yz0, yz1), Math.max(yx0, yx1) + 1, Math.max(yz0, yz1) + 1);
      // The company's own
      const F = (item: string, u: number, v: number, way: 'front' | 'back' | 'east' | 'west') => { const p = at(h, u, v); P({ t: 'furn', item, x: p.x, y: Y, z: p.z, ry: hallFacing(h, way) }); };
      const T = (t: PropDesc['t'], u: number, v: number, way: 'front' | 'back' | 'east' | 'west', more: Partial<PropDesc> = {}) => {
        const p = at(h, u, v);
        P({ t, x: p.x, y: Y, z: p.z, ry: hallFacing(h, way), ...more });
        // (a fence along x keeps you to its side of it)
        if (t === 'fence') for (let x = Math.floor(p.x - (more.len ?? 6) / 2 + 0.2); x <= Math.floor(p.x + (more.len ?? 6) / 2 - 0.2); x++) O.set(x, Y, Math.floor(p.z), B.Barrier);
      };
      const alongU = hallFacing(h, 'east') - Math.PI / 2; // (a run laid along +u: fences, lines and racks lie along +x at ry 0)
      if (h.dress === 'tenters') {
        // Tenter frames: rails on posts, the hooks along them, where the cloth was stretched to dry
        for (const u of [4, 10.5]) T('fence', u, 13.5, 'front', { len: 5, ry: alongU });
        for (const u of [4, 10.5]) T('fence', u, 14.6, 'front', { len: 5, ry: alongU });
      } else if (h.dress === 'cloths') {
        T('washLine', 7, 13, 'front', { len: 11, ry: alongU });
        T('washLine', 7, 14.8, 'front', { len: 11, ry: alongU });
        T('tanVat', 12.4, 12.6, 'west', { color: '#2a4a8a' });
      } else if (h.dress === 'lamps') {
        for (const u of [5.6, 9.4]) { const p = at(h, u, -0.2); P({ t: 'wallLantern', x: p.x, y: Y + 2.6, z: p.z, ry: hallFacing(h, 'front') }); }
      } else if (h.dress === 'rail') {
        T('fence', 3.45, -1.4, 'front', { len: 4.5, ry: alongU });
        F('barrel', 0.8, -0.8, 'front');
      } else if (h.dress === 'casks') {
        T('barrelRack', 4.5, 13, 'front', { len: 5, ry: alongU });
        F('barrel', 9, 12.4, 'front'); F('barrel', 9.9, 12.6, 'front'); F('crate', 11.6, 12.4, 'front');
        F('barrel', 2.3, -1.2, 'front');
      } else if (h.dress === 'statue') {
        T('statue', 3, -1.4, 'front');
        T('planter', 9.2, -1.2, 'front', { tint: 2 });
      } else if (h.dress === 'vines') {
        T('vineRow', 3.6, -1.5, 'front', { len: 4.8, ry: alongU });
        T('vineRow', 7, 13.5, 'front', { len: 10, ry: alongU, tint: 1 });
      } else if (h.dress === 'hides') {
        T('hideFrame', 3, 13.4, 'front'); T('hideFrame', 6, 13.4, 'front');
        T('tanVat', 11.8, 13, 'west', { color: '#5a4024' });
      }
    }
  }

  /**
   * The Mirador above Callis (data/mirador.ts): the lane along the scarp's lip with its gatehouse and
   * lamps, the houses on it, each built its own way with a deck out over the drop, and the public
   * lookout at the lane's end. The people: data/content/mirador.ts.
   */
  function buildMirador(s: Site) {
    const P = (d: PropDesc) => { s.props.push(d); };
    const F = (item: string, x: number, y: number, z: number, ry = 0, tint = 0) => P({ t: 'furn', item, x, y, z, ry, tint });
    /** A cypress: a dark green spire on a short trunk, h high, fuller toward the foot. */
    const cypress = (x: number, z: number, h = 7) => {
      const y = heightAtO(x, z);
      O.set(x, y, z, B.PineLog); O.set(x, y + 1, z, B.PineLog);
      for (let k = 2; k <= h; k++) {
        O.set(x, y + k, z, B.PineLeaves);
        if (k >= 2 && k <= h - 3) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) O.set(x + dx, y + k, z + dz, B.PineLeaves);
      }
      rect(s, x - 1, z - 1, x + 2, z + 2);
    };
    // (the ground as the builder has left it so far: the plan's own blocks first, the land under them after)
    const laid = new Map<string, number>();
    const heightAtO = (x: number, z: number) => laid.get(x + ',' + z) ?? heightAt(x, z);
    const level = (x: number, z: number, y: number, top: number, fill: number = B.Stone) => {
      foundation(x, z, y, fill);
      O.set(x, y - 1, z, top);
      clearUp(x, z, y, y + 18);
      laid.set(x + ',' + z, y);
    };

    // ------------------------------------------------------------------ the lane
    for (let i = 0; i + 1 < MIRADOR_LANE.length; i++) {
      const [ax, az] = MIRADOR_LANE[i], [bx, bz] = MIRADOR_LANE[i + 1];
      const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
      for (let t = 0; t <= L; t += 0.5) for (let o = -2; o <= 2; o += 0.5) {
        const x = Math.floor(ax + ux * t - uz * o), z = Math.floor(az + uz * t + ux * o);
        const y = heightAt(x, z);
        O.set(x, y - 1, z, Math.abs(o) > 1.6 ? B.Cobble : B.Flagstone);
        clearUp(x, z, y, y + 6);
      }
      for (let t = 0; t < L; t += 4) { const x = ax + ux * t, z = az + uz * t; rect(s, x - 3, z - 3, x + 3, z + 3); }
    }
    // Lamps along the north side every twenty-odd blocks, the arm out over the lane; a cypress between every other pair
    {
      let run = 10;
      for (let i = 0; i + 1 < MIRADOR_LANE.length; i++) {
        const [ax, az] = MIRADOR_LANE[i], [bx, bz] = MIRADOR_LANE[i + 1];
        const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
        for (let t = 0; t < L; t += 1) {
          if (--run > 0) continue;
          run = 22;
          const x = ax + ux * t + uz * 3.2, z = az + uz * t - ux * 3.2;
          if (Math.abs(x - MIRADOR_GATE.x) < 8) { run = 3; continue; }
          P({ t: 'lantern', x, y: heightAt(Math.floor(x), Math.floor(z)), z, ry: -Math.PI / 2 });
          if (Math.floor(ax + t) % 2 === 0) cypress(Math.floor(ax + ux * t + uz * 6 + 9), Math.floor(az + uz * t - ux * 6), 7 + (i % 2));
        }
      }
    }

    // ------------------------------------------------------------------ the gatehouse and the office
    {
      const gx = MIRADOR_GATE.x, gz = MIRADOR_GATE.z, gy = heightAt(gx, gz);
      // Two white piers either side of the lane and a lintel over it, a band of carved stone under the coping
      for (let x = gx - 1; x <= gx + 1; x++) {
        for (const [za, zb] of [[gz - 5, gz - 3], [gz + 3, gz + 5]]) for (let z = za; z <= zb; z++) {
          foundation(x, z, gy, B.Whitestone);
          for (let y = gy; y < gy + 7; y++) O.set(x, y, z, y === gy ? B.Blackstone : y === gy + 5 ? B.CarvedStone : B.Whitestone);
        }
        for (let z = gz - 2; z <= gz + 2; z++) { O.set(x, gy + 5, z, B.CarvedStone); O.set(x, gy + 6, z, B.Whitestone); }
      }
      P({ t: 'wallLantern', x: gx - 1.6, y: gy + 3.2, z: gz - 3.5, ry: -Math.PI / 2 }, );
      P({ t: 'wallLantern', x: gx - 1.6, y: gy + 3.2, z: gz + 3.5, ry: -Math.PI / 2 });
      P({ t: 'sign', x: gx - 4, y: heightAt(gx - 4, gz - 4), z: gz - 4.2, ry: -Math.PI / 2, text: 'THE MIRADOR\nPrivate houses\nAsk at the office' });
      // The office: Teresa Mas's, on the north side of the lane just inside the gate
      const ox = gx + 5, oz = gz - 12, oy = heightAt(ox + 3, oz + 3);
      houseInto(O, s, ox, oz, 7, 6, 1, oy, 'red', 's', { role: 'office', front: 'white', wall: B.Whitestone, trim: ['boxes'], signs: false });
      for (let z = oz + 6; z < gz - 2; z++) { const y = heightAt(ox + 3, z); O.set(ox + 3, y - 1, z, B.Flagstone); }
      P({ t: 'planter', x: ox + 1.5, y: oy, z: oz + 6.8, ry: 0, tint: 1 });
      P({ t: 'planter', x: ox + 5.5, y: oy, z: oz + 6.8, ry: 0, tint: 2 });
    }

    // ------------------------------------------------------------------ the houses
    /** Where the lip is at x: the first row out from the house where the ground has fallen away. */
    const lipAt = (x: number, from: number, base: number) => { let z = from - 6; while (z < from + 12 && heightAt(x, z) > base - 6) z++; return z; };
    /** A deck's floor over x xa..xb, z za..zb (standing at y), of mat; the rows over the drop held up underneath. */
    const deck = (v: Villa, xa: number, xb: number, za: number, zb: number, y: number, mat: number, stone: boolean) => {
      for (let x = xa; x <= xb; x++) for (let z = za; z <= zb; z++) { O.set(x, y - 1, z, mat); clearUp(x, z, y, y + 5); }
      for (let x = xa; x <= xb; x++) {
        const e = lipAt(x, v.edge, v.base);
        if (zb < e) continue;
        // A beam out under the floor from the lip, and every third a brace from the outer end back down to the rock
        for (let z = e; z <= zb; z++) O.set(x, y - 2, z, stone ? B.StoneBrick : B.DarkPlanks);
        if ((x - xa) % 3 !== 0 && x !== xb) continue;
        for (let k = 1; ; k++) { const z = zb - k + 1, yy = y - 2 - k; if (z < e || yy < 3) break; O.set(x, yy, z, stone ? B.StoneBrick : B.OakLog); }
      }
    };
    /** A rail along x (z fixed) or along z (x fixed): invisible barrier two high in its cells, the look of it as props between the gaps. */
    const rail = (along: 'x' | 'z', a: number, b: number, at: number, y: number, stone: boolean, gaps: number[] = []) => {
      let run: number | null = null;
      for (let i = a; i <= b + 1; i++) {
        const gap = i > b || gaps.includes(i);
        if (!gap) {
          const [x, z] = along === 'x' ? [i, at] : [at, i];
          O.set(x, y, z, B.Barrier); O.set(x, y + 1, z, B.Barrier);
          if (run === null) run = i;
        } else if (run !== null) {
          const len = i - run, mid = run + len / 2;
          P(along === 'x' ? { t: stone ? 'balustrade' : 'deckRail', x: mid, y, z: at + 0.5, ry: 0, len } : { t: stone ? 'balustrade' : 'deckRail', x: at + 0.5, y, z: mid, ry: Math.PI / 2, len });
          run = null;
        }
      }
    };
    const lit = (x: number, y: number, z: number, color = '#ffc070') => P({ t: 'glow', x, y, z, r: 2.6, color, lit: true });
    /** A swinging door leaf in a doorway made by hand (houseInto makes the front one). */
    const leaf = (v: Villa, x: number, z: number, y: number, kind: DoorKind) => {
      const l = openDoorPlace({ x0: v.x0, z0: v.z0, w: v.w, d: v.d, floors: v.floors, base: v.base, door: 's', doorX: x, doorZ: z });
      P({ t: 'furn', item: 'doorOpen', x: l.x, y, z: l.z, ry: l.ry, swing: true, doorKind: kind, role: 'home' });
    };
    const doorway = (x: number, y: number, z: number) => { O.set(x, y, z, B.Air); O.set(x, y + 1, z, B.Air); O.set(x, y + 2, z, B.DarkPlanks); };

    for (const v of VILLAS) {
      const { x0, z0, w, d, base: Y, edge: E } = v;
      const padL = v.kind === 'point' ? 11 : 4, padR = v.kind === 'tower' ? 7 : 4;
      const [dx] = villaDoor(v);
      // The grounds: levelled from the garden wall to the lip, lawn with a flagged path up the middle
      const front = z0 - 6;
      for (let x = x0 - padL; x < x0 + w + padR; x++) for (let z = front; z <= E - 1; z++) {
        if (z > E - 3 && heightAt(x, z) < Y - 6) continue;
        level(x, z, Y, Math.abs(x - dx) <= 1 && z < z0 ? B.Flagstone : hash2(x, z, 4401) < 0.2 ? B.FlowerGrass : B.Grass);
      }
      rect(s, x0 - padL - 1, front - 1, x0 + w + padR + 1, E + 14);
      // The garden wall along the lane, knee high, with a gate in it; steps down to the lane where it's lower
      const wallId = v.kind === 'cistern' ? B.Sandstone : v.kind === 'point' || v.kind === 'roig' ? B.Whitestone : v.kind === 'vidal' || v.kind === 'longdeck' ? B.OchrePlaster : B.StoneBrick;
      for (let x = x0 - padL; x < x0 + w + padR; x++) {
        if (Math.abs(x - dx) <= 1) continue;
        O.set(x, Y, front, wallId);
        if (Math.abs(x - dx) === 2) { O.set(x, Y + 1, front, wallId); O.set(x, Y + 2, front, B.CarvedStone); lit(x + 0.5, Y + 3.3, front + 0.5); }
      }
      for (const x of [x0 - padL, x0 + w + padR - 1]) for (let z = front + 1; z <= E - 2; z++) O.set(x, Y, z, v.kind === 'cypress' || v.kind === 'stair' ? B.PineLeaves : wallId);
      {
        const ly = heightAt(dx, front - 1), rise = Y - ly;
        for (let r = 1; r < rise; r++) for (let x = dx - 1; x <= dx + 1; x++) for (let k = 0; k < r; k++) O.set(x, ly + k, front - 1 - (rise - 1 - r), B.StoneBrick);
      }

      // The house
      const role = v.id ? 'vacant' : 'home';
      const roof: PropDesc['mat'] = v.kind === 'lantern' ? 'blue' : v.kind === 'point' || v.kind === 'cistern' || v.kind === 'roig' || v.kind === 'vidal' ? 'red' : 'slate';
      const wall = v.kind === 'point' || v.kind === 'roig' ? B.Whitestone : v.kind === 'cistern' ? B.Sandstone : v.kind === 'stair' || v.kind === 'tower' ? B.Cobble : v.kind === 'vidal' ? B.OchrePlaster : v.kind === 'longdeck' ? B.Plaster : B.StoneBrick;
      const frontId: FrontId = v.kind === 'point' || v.kind === 'roig' ? 'white' : v.kind === 'longdeck' || v.kind === 'vidal' ? 'framed' : 'quoined';
      houseInto(O, s, x0, z0, w, d, v.floors, Y, roof, 'n', { role, wall, front: frontId, trim: v.kind === 'stair' || v.kind === 'tower' ? ['hood'] : ['shutters', 'boxes'], doorKind: 'panelled' });
      const [bx, bz] = villaBack(v);
      doorway(bx, Y, bz);
      leaf(v, bx, bz, Y, 'glazed');
      // A lamp either side of the back door, and the garden: planters along the front, a cypress at each back corner
      P({ t: 'wallLantern', x: bx + 0.5 + 1.2, y: Y + 2.3, z: bz + 1.05, ry: 0 });
      // (the Cistern House's court is all pool: its cypresses stand either side of the house instead)
      if (v.kind === 'cistern') { cypress(x0 - 3, z0 + 3, 8); cypress(x0 + w + 2, z0 + 3, 8); }
      else {
        P({ t: 'planter', x: x0 - 1.5, y: Y, z: z0 - 2.5, ry: Math.PI / 2, tint: (x0 % 3) });
        P({ t: 'planter', x: x0 + w + 0.5, y: Y, z: z0 - 2.5, ry: Math.PI / 2, tint: (x0 % 3) + 1 });
        if (v.kind !== 'tower') cypress(x0 + w + padR - 3, front + 2, 8);
        cypress(x0 - padL + 2, front + 2, 7);
      }

      if (v.kind === 'stair') {
        // A timber deck, then three stone terraces down the face, a flight of steps between each, and the
        // last flight to the foot through a gate
        deck(v, x0, x0 + w - 1, E - 1, E + 1, Y, B.Planks, false);
        rail('x', x0, x0 + w - 1, E + 1, Y, false, [x0 + w - 1]);
        rail('z', x0, E, E, Y, false); rail('z', x0 + w - 1, E, E, Y, false);
        const S = [Y, Y - 6, Y - 12, Y - 18];
        const rows = [[E, E + 3], [E + 4, E + 7], [E + 8, E + 11]];
        for (let k = 1; k <= 3; k++) {
          const [za, zb] = rows[k - 1], top = S[k];
          for (let x = x0 - 1; x <= x0 + w; x++) for (let z = za; z <= zb; z++) {
            for (let y = Math.min(heightAt(x, z), top) - 1; y < top - 1; y++) O.set(x, y, z, B.StoneBrick);
            const side = x === x0 - 1 || x === x0 + w;
            O.set(x, top - 1, z, side ? B.StoneBrick : hash2(x, z, 4402) < 0.25 ? B.FlowerGrass : B.Grass);
            for (let y = top; y < (k === 1 ? Y - 1 : S[k - 1]); y++) O.set(x, y, z, side ? (y === top ? B.StoneBrick : B.Air) : B.Air);
            if (side) O.set(x, top + 1, z, B.Barrier);
          }
          rect(s, x0 - 2, za - 1, x0 + w + 2, zb + 2);
          // The flight down onto this terrace, along its first row, from the side the last one came down
          const east = k !== 2, z = za + (k === 1 ? 2 : 0), hi = S[k - 1];
          for (let j = 0; j < 6; j++) {
            const x = east ? x0 + w - 1 - j : x0 + j;
            for (let y = top - 1; y < hi - 1 - j; y++) O.set(x, y, z, B.StoneBrick);
          }
          rail('x', x0, x0 + w - 1, zb, top, true, [k === 1 ? x0 : k === 2 ? x0 + w - 1 : x0]);
          P({ t: 'bench', x: x0 + (east ? 2 : w - 3) + 0.5, y: top, z: zb - 1 + 0.2, ry: Math.PI });
          P({ t: 'planter', x: x0 + w / 2, y: top, z: za + 1.6, ry: 0, tint: k });
          lit(x0 + w / 2, top + 1.2, zb - 0.5);
        }
        // The gate at the foot of the third terrace, and the last flight down to the Callis road
        {
          const gx = x0, gz = E + 11, top = S[3];
          F('doorOpen', gx + 0.5, top, gz + 0.1, 0);
          s.props[s.props.length - 1].swing = true; s.props[s.props.length - 1].doorKind = 'iron'; s.props[s.props.length - 1].role = 'home';
          const fz = E + 12;
          for (let j = 0; ; j++) {
            const x = x0 + j, stand = top - 1 - j;
            if (stand <= heightAt(x, fz) || j > w + 6) break;
            for (let y = heightAt(x, fz) - 1; y < stand - 1 + 1; y++) O.set(x, y, fz, B.StoneBrick);
            for (let y = stand; y < stand + 4; y++) O.set(x, y, fz, B.Air);
          }
          P({ t: 'sign', x: x0 + w + 1.5, y: heightAt(x0 + w + 1, fz + 1), z: fz + 1.5, ry: 0, text: 'THE STAIR HOUSE\nPrivate stair' });
        }
        F('table', x0 + 5.5, Y, E - 0.2, 0); F('chair', x0 + 4.5, Y, E - 0.2, Math.PI / 2); F('chair', x0 + 6.5, Y, E - 0.2, -Math.PI / 2);
        lit(x0 + 4.5, Y + 2, E + 0.5);
      } else if (v.kind === 'point') {
        // The loggia on the west wing: white piers under a flat stone roof, the afternoon side
        const lx0 = x0 - 8, lx1 = x0 - 2, lz0 = z0 + 2, lz1 = z0 + d - 1;
        for (let x = lx0; x <= lx1; x++) for (let z = lz0; z <= lz1; z++) {
          O.set(x, Y - 1, z, B.Flagstone);
          const pier = (x - lx0) % 3 === 0 && (z === lz0 || z === lz1 || (z - lz0) % 3 === 0) && (x === lx0 || x === lx1 || z === lz0 || z === lz1);
          for (let y = Y; y < Y + 4; y++) O.set(x, y, z, pier ? (y === Y ? B.Blackstone : B.Whitestone) : B.Air);
          O.set(x, Y + 4, z, x === lx0 || x === lx1 || z === lz0 || z === lz1 ? B.TerraCream : B.Whitestone);
        }
        F('lounger', lx0 + 1.5, Y, lz1 - 1.2, 0, 1); F('lounger', lx0 + 3.5, Y, lz1 - 1.2, 0, 1);
        F('table', lx0 + 3.5, Y, lz0 + 2.5, 0); F('chair', lx0 + 2.5, Y, lz0 + 2.5, Math.PI / 2); F('chair', lx0 + 4.5, Y, lz0 + 2.5, -Math.PI / 2);
        P({ t: 'wallLantern', x: lx1 + 0.5, y: Y + 3.2, z: lz0 + 1.5, ry: -Math.PI / 2 });
        // The deck: white stone on corbels, its middle running out in a bay past the rest
        const dx0 = lx0, dx1 = x0 + w, bay0 = x0 + 3, bay1 = x0 + w - 4;
        deck(v, dx0, dx1, E - 1, E + 4, Y, B.Flagstone, true);
        deck(v, bay0, bay1, E + 5, E + 6, Y, B.Flagstone, true);
        rail('x', dx0, dx1, E + 4, Y, true, Array.from({ length: bay1 - bay0 + 1 }, (_, i) => bay0 + i));
        rail('x', bay0, bay1, E + 6, Y, true);
        rail('z', bay0, E + 5, E + 5, Y, true); rail('z', bay1, E + 5, E + 5, Y, true);
        rail('z', dx0, E, E + 3, Y, true); rail('z', dx1, E, E + 3, Y, true);
        P({ t: 'firepit', x: (bay0 + bay1) / 2 + 0.5, y: Y, z: E + 5.5 });
        P({ t: 'bench', x: bay0 + 1.5, y: Y, z: E + 5.5, ry: Math.PI / 2 }); P({ t: 'bench', x: bay1 - 0.5, y: Y, z: E + 5.5, ry: -Math.PI / 2 });
        P({ t: 'parasol', x: lx0 + 3.5, y: Y, z: E + 1.5, color: '#b8463a' });
        F('table', lx0 + 3.5, Y, E + 1.5, 0); F('chair', lx0 + 2.5, Y, E + 1.5, Math.PI / 2); F('chair', lx0 + 4.5, Y, E + 1.5, -Math.PI / 2); F('chair', lx0 + 3.5, Y, E + 2.5, Math.PI);
        for (const x of [x0 + 1, x0 + w - 2]) F('lounger', x + 0.5, Y, E + 1.8, 0, 2);
        for (const x of [dx0 + 1, x0 + 1, x0 + w - 2, dx1 - 1]) P({ t: 'planter', x: x + 0.5, y: Y, z: E - 0.4, ry: 0, tint: x % 3 });
        for (const x of [dx0 + 0.5, bay0 + 0.5, bay1 + 0.5, dx1 + 0.5]) lit(x, Y + 1.4, E + (x === bay0 + 0.5 || x === bay1 + 0.5 ? 6.5 : 4.5));
      } else if (v.kind === 'longdeck') {
        // The longest deck on the hill, timber on braces, a pergola over its west half with the vines on it
        const dx0 = x0 - 5, dx1 = x0 + w + 4;
        deck(v, dx0, dx1, E - 1, E + 4, Y, B.Planks, false);
        rail('x', dx0, dx1, E + 4, Y, false);
        rail('z', dx0, E, E + 3, Y, false); rail('z', dx1, E, E + 3, Y, false);
        const px1 = x0 + 6;
        // (its posts stand clear of the house wall, a row out, so the back door opens under the sky)
        for (const x of [dx0, dx0 + 4, dx0 + 8, px1]) for (const z of [E, E + 3]) for (let y = Y; y < Y + 3; y++) O.set(x, y, z, B.OakLog);
        for (let x = dx0; x <= px1; x++) for (const z of [E, E + 3]) O.set(x, Y + 3, z, B.DarkPlanks);
        for (const x of [dx0, dx0 + 4, dx0 + 8, px1]) for (let z = E + 1; z <= E + 2; z++) O.set(x, Y + 3, z, B.DarkPlanks);
        for (let x = dx0; x <= px1; x++) for (let z = E; z <= E + 3; z++) if (hash2(x, z, 4403) < 0.45) O.set(x, Y + 4, z, B.OakLeaves);
        P({ t: 'stringLights', x: (dx0 + px1) / 2 + 0.5, y: Y + 2.9, z: E + 1.5, ry: 0, len: px1 - dx0, h: 0.35 });
        for (const x of [dx0 + 3, dx0 + 8]) lit(x + 0.5, Y + 2.6, E + 1.5);
        // The supper table under it: two tables end to end, chairs down both sides, a bench at each end
        for (const x of [dx0 + 4, dx0 + 6]) { F('table', x + 0.5, Y, E + 1.5, 0); F('chair', x + 0.5, Y, E + 0.5, 0); F('chair', x + 0.5, Y, E + 2.5, Math.PI); F('chair', x + 1.5, Y, E + 0.5, 0); F('chair', x + 1.5, Y, E + 2.5, Math.PI); }
        F('chair', dx0 + 3.5, Y, E + 1.5, Math.PI / 2); F('chair', dx0 + 8.5, Y, E + 1.5, -Math.PI / 2);
        for (const x of [x0 + 8, x0 + 10, x0 + 12]) F('lounger', x + 0.5, Y, E + 1.8, 0, x % 3);
        P({ t: 'parasol', x: dx1 - 1.5, y: Y, z: E + 1.5, color: '#2f5a8a' });
        F('table', dx1 - 1.5, Y, E + 1.5, 0); F('chair', dx1 - 1.5, Y, E + 0.5, 0);
        lit(dx1 - 0.5, Y + 1.4, E + 4.5);
      } else if (v.kind === 'lantern') {
        // Glass all round the upper floor, between stone posts at the corners and every fourth block
        for (let y = Y + 5; y <= Y + 6; y++) for (let x = x0; x < x0 + w; x++) for (let z = z0; z < z0 + d; z++) {
          const ex = x === x0 || x === x0 + w - 1, ez = z === z0 || z === z0 + d - 1;
          if (!(ex || ez) || (ex && ez)) continue;
          if (x === x0 && z === z0 + Math.floor(d / 2)) continue; // the chimney
          const along = ez ? x - x0 : z - z0;
          O.set(x, y, z, along % 4 === 0 ? B.StoneBrick : B.Window);
        }
        // A stone terrace at the garden's level, and over it the balcony off the upper floor, hung with lamps
        deck(v, x0, x0 + w - 1, E - 1, E + 1, Y, B.Flagstone, true);
        // (the balcony stands on three oak posts along the terrace's edge, the rail between them)
        const posts = [x0, x0 + Math.floor(w / 2), x0 + w - 1];
        rail('x', x0, x0 + w - 1, E + 1, Y, true, posts);
        rail('z', x0, E, E, Y, true); rail('z', x0 + w - 1, E, E, Y, true);
        for (const x of posts) for (let y = Y; y < Y + 3; y++) O.set(x, y, E + 1, B.OakLog);
        doorway(bx, Y + 4, bz);
        leaf(v, bx, bz, Y + 4, 'glazed');
        for (let x = x0; x < x0 + w; x++) for (let z = E - 1; z <= E + 1; z++) { O.set(x, Y + 3, z, B.DarkPlanks); clearUp(x, z, Y + 4, Y + 8); }
        rail('x', x0, x0 + w - 1, E + 1, Y + 4, false);
        rail('z', x0, E - 1, E, Y + 4, false); rail('z', x0 + w - 1, E - 1, E, Y + 4, false);
        P({ t: 'stringLights', x: x0 + w / 2, y: Y + 7.1, z: E + 1.4, ry: 0, len: w - 1, h: 0.5 });
        for (const x of [x0 + 2, x0 + w / 2, x0 + w - 2]) lit(x, Y + 6.5, E + 1.2, '#ffd890');
        F('chair', x0 + 5.5, Y + 4, E - 0.5, 0); F('chair', x0 + 7.5, Y + 4, E - 0.5, 0); F('table', x0 + 6.5, Y + 4, E - 0.5, 0);
        // (nothing set down on the terrace under it: the balcony's three blocks over, and the footings would take a chair for ground)
        // Lit inside all night: the house the harbour looks up at
        for (const x of [x0 + 2.5, x0 + w - 2.5]) lit(x, Y + 6, z0 + d / 2, '#ffe2a8');
      } else if (v.kind === 'tower') {
        // The old lookout tower on the cliff foot, the house built against its north-west side
        const tx0 = x0 + w + 1, tz0 = E - 3, T = Y + 12;
        for (let x = tx0; x < tx0 + 5; x++) for (let z = tz0; z < tz0 + 5; z++) {
          const wallC = x === tx0 || x === tx0 + 4 || z === tz0 || z === tz0 + 4;
          for (let y = Math.min(heightAt(x, z), Y) - 1; y < Y - 1; y++) O.set(x, y, z, B.StoneBrick);
          O.set(x, Y - 1, z, wallC ? B.StoneBrick : B.Flagstone);
          for (let y = Y; y < T; y++) O.set(x, y, z, wallC ? (hash2(x, y * 31 + z, 4404) < 0.2 ? B.MossyCobble : B.StoneBrick) : B.Air);
          O.set(x, T - 1, z, wallC ? B.StoneBrick : B.Flagstone);
          if (wallC) { O.set(x, T, z, B.StoneBrick); if ((x + z) % 2 === 0) O.set(x, T + 1, z, B.StoneBrick); }
          clearUp(x, z, wallC ? T + 2 : T, T + 6);
        }
        rect(s, tx0 - 1, tz0 - 1, tx0 + 6, tz0 + 6);
        // The stair: round the newel in the middle, a step a block, a turn and a half to the top
        const cx = tx0 + 2, cz = tz0 + 2;
        for (let y = Y; y < T - 1; y++) O.set(cx, y, cz, B.StoneBrick);
        const ring: [number, number][] = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
        for (let i = 1; i <= 12; i++) { const [ox, oz] = ring[(7 + i) % 8]; O.set(cx + ox, Y + i - 1, cz + oz, B.DarkPlanks); }
        for (const i of [9, 10, 11]) { const [ox, oz] = ring[(7 + i) % 8]; O.set(cx + ox, T - 1, cz + oz, B.Air); }
        // The way in off the deck, slits for windows, the Assembly's old banner at the top
        doorway(tx0, Y, cz);
        leaf({ ...v, x0: tx0, z0: tz0, w: 5, d: 5 }, tx0, cz, Y, 'studded');
        s.props[s.props.length - 1].ry = -Math.PI / 2;
        for (const [x, y, z] of [[cx, Y + 3, tz0 + 4], [cx, Y + 7, tz0 + 4], [tx0 + 4, Y + 5, cz], [tx0 + 4, Y + 9, cz], [cx, Y + 9, tz0]]) O.set(x, y, z, B.Window);
        lit(cx + 0.5, Y + 6, cz + 0.5, '#ffb860');
        P({ t: 'banner', x: cx + 0.5, y: T + 1.6, z: tz0 + 4.62, ry: 0, kind: 'assembly' } as PropDesc);
        // The deck between the house and the tower
        deck(v, x0, x0 + w - 1, E - 1, E + 2, Y, B.Planks, false);
        rail('x', x0, x0 + w - 1, E + 2, Y, false);
        rail('z', x0, E, E + 1, Y, false);
        F('table', x0 + 4.5, Y, E + 0.5, 0); F('chair', x0 + 3.5, Y, E + 0.5, Math.PI / 2); F('chair', x0 + 5.5, Y, E + 0.5, -Math.PI / 2);
        F('lounger', x0 + 1.5, Y, E + 0.5, 0, 0);
        lit(x0 + 0.5, Y + 1.4, E + 2.5);
      } else if (v.kind === 'cistern') {
        // The walled court in front: a long pool either side of the path, wall to path, in sandstone kerbs
        for (const [xa, xb] of [[x0 - padL + 1, dx - 2], [dx + 2, x0 + w + padR - 2]]) {
          for (let x = xa; x <= xb; x++) for (let z = front + 1; z <= z0 - 2; z++) {
            const kerb = x === xa || x === xb || z === front + 1 || z === z0 - 2;
            O.set(x, Y - 1, z, kerb ? B.Sandstone : B.Water);
            if (!kerb) { O.set(x, Y - 2, z, B.Water); O.set(x, Y - 3, z, B.Sandstone); }
          }
        }
        // The deck: sandstone on corbels, with a bathing pool let into it
        const dx0 = x0 - 2, dx1 = x0 + w + 1;
        deck(v, dx0, dx1, E - 1, E + 3, Y, B.Sandstone, true);
        for (let x = x0 + w - 6; x <= x0 + w - 1; x++) for (let z = E - 1; z <= E + 2; z++) {
          const kerb = x === x0 + w - 6 || x === x0 + w - 1 || z === E - 1 || z === E + 2;
          if (kerb) { O.set(x, Y - 1, z, B.Sandstone); continue; }
          O.set(x, Y - 1, z, B.Water); O.set(x, Y - 2, z, B.Water); O.set(x, Y - 3, z, B.Sandstone);
        }
        for (let x = x0 + w - 6; x <= x0 + w - 1; x++) O.set(x, Y - 3, E + 3, B.Sandstone);
        rail('x', dx0, dx1, E + 3, Y, true);
        rail('z', dx0, E, E + 2, Y, true); rail('z', dx1, E, E + 2, Y, true);
        F('lounger', x0 + 1.5, Y, E + 1.4, 0, 0); F('lounger', x0 + 3.5, Y, E + 1.4, 0, 0);
        P({ t: 'parasol', x: x0 + 2.5, y: Y, z: E - 0.4, color: '#c8a050' });
        lit(dx0 + 0.5, Y + 1.4, E + 3.5); lit(dx1 + 0.5, Y + 1.4, E + 3.5);
        lit(x0 + w - 3.5, Y - 0.6, E + 0.5, '#9ad8ff');
      } else if (v.kind === 'cypress') {
        // An arcade along the cliff side: piers every third block under a stone lintel, two deep
        for (let x = x0; x < x0 + w; x++) {
          for (const z of [E - 1, E]) { level(x, z, Y, B.Flagstone, B.StoneBrick); }
          const pier = (x - x0) % 3 === 0 || x === x0 + w - 1;
          for (let y = Y; y < Y + 3; y++) O.set(x, y, E, pier ? B.StoneBrick : y === Y + 2 ? B.CarvedStone : B.Air);
          for (const z of [E - 1, E]) O.set(x, Y + 3, z, z === E ? B.CarvedStone : B.StoneBrick);
        }
        // Below it the deck in two steps: a stone walk, then the lower deck out over the drop
        deck(v, x0 - 1, x0 + w, E + 1, E + 3, Y, B.Flagstone, true);
        const mid = x0 + Math.floor(w / 2);
        rail('x', x0 - 1, x0 + w, E + 3, Y, true, [mid - 1, mid, mid + 1]);
        rail('z', x0 - 1, E + 1, E + 2, Y, true); rail('z', x0 + w, E + 1, E + 2, Y, true);
        deck(v, x0 - 2, x0 + w + 1, E + 4, E + 7, Y - 2, B.Flagstone, true);
        for (let x = mid - 1; x <= mid + 1; x++) { O.set(x, Y - 2, E + 4, B.StoneBrick); O.set(x, Y - 1, E + 3, B.Flagstone); }
        rail('x', x0 - 2, x0 + w + 1, E + 7, Y - 2, true);
        rail('z', x0 - 2, E + 4, E + 6, Y - 2, true); rail('z', x0 + w + 1, E + 4, E + 6, Y - 2, true);
        P({ t: 'parasol', x: x0 + 1.5, y: Y - 2, z: E + 5.5, color: '#3f6a3a' });
        F('table', x0 + 1.5, Y - 2, E + 5.5, 0); F('chair', x0 + 0.5, Y - 2, E + 5.5, Math.PI / 2); F('chair', x0 + 2.5, Y - 2, E + 5.5, -Math.PI / 2);
        P({ t: 'bench', x: x0 + w - 2.5, y: Y - 2, z: E + 6.2, ry: Math.PI });
        for (const x of [x0 - 1, x0 + w]) P({ t: 'planter', x: x + 0.5, y: Y - 2, z: E + 4.5, ry: 0, tint: 2 });
        F('lounger', x0 + 2.5, Y, E + 1.4, 0, 2); F('lounger', x0 + w - 3.5, Y, E + 1.4, 0, 2);
        P({ t: 'wallLantern', x: x0 + 3.5, y: Y + 2.2, z: E - 0.2, ry: 0 }); P({ t: 'wallLantern', x: x0 + w - 3.5, y: Y + 2.2, z: E - 0.2, ry: 0 });
        lit(x0 - 1.5, Y - 0.6, E + 7.5); lit(x0 + w + 1.5, Y - 0.6, E + 7.5);
        // The cypresses stepping down the garden either side of the house
        for (const [x, z] of [[x0 - 3, z0], [x0 - 3, z0 + 4], [x0 + w + 2, z0 + 1], [x0 + w + 2, z0 + 5]]) cypress(x, z, 9);
      } else if (v.kind === 'roig') {
        deck(v, x0 - 1, x0 + w, E - 1, E + 2, Y, B.Flagstone, true);
        rail('x', x0 - 1, x0 + w, E + 2, Y, true);
        rail('z', x0 - 1, E, E + 1, Y, true); rail('z', x0 + w, E, E + 1, Y, true);
        F('spyglass', x0 + 5.5, Y, E + 1.2, 0);
        F('chair', x0 + 3.5, Y, E + 0.6, 0); F('table', x0 + 2.5, Y, E + 0.6, 0);
        for (const x of [x0 - 0.5, x0 + w + 0.5]) lit(x, Y + 1.4, E + 2.5);
      } else if (v.kind === 'vidal') {
        deck(v, x0, x0 + w - 1, E, E + 2, Y, B.Planks, false);
        rail('x', x0, x0 + w - 1, E + 2, Y, false);
        rail('z', x0, E, E + 1, Y, false); rail('z', x0 + w - 1, E, E + 1, Y, false);
        F('easel', x0 + 4.5, Y, E + 1.1, Math.PI);
        F('stool', x0 + 4.5, Y, E + 0.2, 0);
        P({ t: 'washLine', x: x0 + w + 2, y: Y, z: z0 + 3, ry: Math.PI / 2, len: 4 });
        lit(x0 + 0.5, Y + 1.4, E + 2.5);
      }
    }

    // ------------------------------------------------------------------ the lookout at the lane's end
    {
      const { x: lx, z: lz, edge: le } = MIRADOR_LOOKOUT, y = heightAt(lx, lz - 4);
      for (let x = lx - 7; x <= lx + 7; x++) for (let z = lz - 6; z <= le - 1; z++) if (heightAt(x, z) > y - 6) level(x, z, y, (x + z) % 2 ? B.Flagstone : B.Cobble);
      const look = { ...VILLAS[0], x0: lx - 7, z0: lz - 6, w: 15, d: 3, base: y, edge: le };
      deck(look, lx - 7, lx + 7, le, le + 3, y, B.Flagstone, true);
      rail('x', lx - 7, lx + 7, le + 3, y, true);
      rail('z', lx - 7, le, le + 2, y, true); rail('z', lx + 7, le, le + 2, y, true);
      for (const x of [lx - 4, lx, lx + 4]) P({ t: 'bench', x: x + 0.5, y, z: le + 0.8, ry: 0 });
      F('spyglass', lx + 6.5, y, le + 2.2, 0);
      P({ t: 'sign', x: lx - 6, y, z: lz - 4.5, ry: Math.PI, text: 'THE MIRADOR\nCallis and the bay\nby the Assembly\'s leave' });
      for (const x of [lx - 7, lx + 7]) P({ t: 'lantern', x: x + 0.5, y, z: lz - 5.5, ry: Math.PI / 2 });
      rect(s, lx - 9, lz - 8, lx + 9, le + 6);
    }
  }

  /**
   * Skua Rock, the Charter's prison in the bay off Gullmouth (data/skua.ts): the landing and the Steps
   * cut into the west end, the sally port, the cellhouse with its block of cells (two rows back to back
   * with the utility corridor between, two tiers, galleries and a mess at Broadway's west end), the yard
   * and its towers, the work shed, the quarry, the lighthouse, the warden's house and the barracks.
   */
  function buildSkuaRock(s: Site) {
    const P = (d: PropDesc) => { s.props.push(d); };
    const F = (item: string, x: number, y: number, z: number, ry = 0, tint = 0) => P({ t: 'furn', item, x, y, z, ry, tint });
    const lit = (x: number, y: number, z: number, color = '#ffc070') => P({ t: 'glow', x, y, z, r: 2.6, color, lit: true });
    const T = SK.TOP;
    /** Level ground at standing height y: rock under it, the top block given, air above. */
    const level = (x: number, z: number, y: number, top: number) => { foundation(x, z, y, B.Stone); O.set(x, y - 1, z, top); clearUp(x, z, y, y + 16); };
    const paveLine = (ax: number, az: number, bx: number, bz: number, half = 1) => {
      const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
      for (let t = 0; t <= L; t += 0.5) for (let o = -half; o <= half; o += 0.5) {
        const x = Math.floor(ax + ux * t - uz * o), z = Math.floor(az + uz * t + ux * o);
        level(x, z, T, hash2(x, z, 5101) < 0.15 ? B.Gravel : B.Flagstone);
      }
    };

    // ------------------------------------------------------------------ the landing, the quay and the Steps
    {
      const L = SK.LANDING, y = SK.LANDING_Y;
      // The shelf, cut back into the cliff at the west end
      for (let x = L.x0; x <= L.x1; x++) for (let z = L.z0; z <= L.z1; z++) { foundation(x, z, y, B.Stone); O.set(x, y - 1, z, hash2(x, z, 5102) < 0.3 ? B.Cobble : B.Flagstone); clearUp(x, z, y, T + 8); }
      // The quay out into the water, stone on the sea floor, bollards along it and the boat's berth on its north side
      for (let x = L.quayX; x < L.x0; x++) for (let z = L.quayZ - 2; z <= L.quayZ + 2; z++) { for (let yy = 2; yy < y; yy++) O.set(x, yy, z, yy === y - 1 ? B.StoneBrick : B.Stone); clearUp(x, z, y, y + 6); }
      for (const x of [L.quayX + 1, L.quayX + 5, L.quayX + 9]) P({ t: 'bollard', x: x + 0.5, y, z: L.quayZ - 2 + 0.3, ry: 0 });
      P({ t: 'lantern', x: L.quayX + 0.5, y, z: L.quayZ + 2.5, ry: Math.PI });
      // The guard house on the landing, the stacks of crates for the supply boat, a crane
      houseInto(O, s, L.x0 + 2, L.z0 - 5, 7, 6, 1, y, 'slate', 's', { role: 'office', wall: B.StoneBrick, front: 'quoined', signs: false, doorKind: 'iron' });
      for (const [x, z] of [[L.x0 + 3, L.z1 - 2], [L.x0 + 4, L.z1 - 2], [L.x0 + 3, L.z1 - 1]] as const) P({ t: 'crate', x: x + 0.5, y, z: z + 0.5 });
      P({ t: 'crane', x: L.x0 + 1.5, y, z: L.quayZ + 4.5, ry: Math.PI });
      P({ t: 'sign', x: L.x0 + 1, y, z: L.quayZ - 3.5, ry: -Math.PI / 2, text: 'SKUA ROCK\nThe Charter\'s prison\nNo landing without leave' });
      rect(s, L.quayX - 2, L.z0 - 8, L.x1 + 2, L.z1 + 2);
      // The Steps: three wide, a block a stride, walled either side, up to the sally port
      const St = SK.STEPS;
      for (let i = 0; i <= T - y; i++) {
        const x = St.x0 + i, stand = Math.min(T, y + i);
        for (let z = St.z0 - 1; z <= St.z1 + 1; z++) {
          const wall = z === St.z0 - 1 || z === St.z1 + 1;
          for (let yy = 2; yy < stand; yy++) O.set(x, yy, z, B.Stone);
          O.set(x, stand - 1, z, wall ? B.StoneBrick : B.Cobble);
          if (wall) { O.set(x, stand, z, B.StoneBrick); O.set(x, stand + 1, z, B.Barrier); }
          clearUp(x, z, wall ? stand + 2 : stand, T + 10);
        }
      }
      for (let i = 0; i <= T - y; i += 5) P({ t: 'wallLantern', x: St.x0 + i + 0.5, y: Math.min(T, y + i) + 2.4, z: St.z0 - 0.45, ry: Math.PI });
      rect(s, St.x0 - 1, St.z0 - 2, SK.SALLY.x + 2, St.z1 + 2);
    }

    // ------------------------------------------------------------------ the top: levelled, paved paths, the sally port
    // (from the step after the Steps' last: started at the sally port, it left a strip of the bank standing
    // between the top step and the gatehouse, a block too high to walk up)
    for (let x = Math.min(SK.SALLY.x - 2, SK.STEPS.x0 + T - SK.LANDING_Y + 1); x <= SK.QUARRY.x1 + 6; x++) for (let z = SK.SKUA.z - 34; z <= SK.SKUA.z + 34; z++) {
      if (heightAt(x, z) < T - 5) continue;
      // (owner 2026-11-04 and 2026-11-12: a prison nobody gets out of, not a green: bare rock, gravel, thin turf)
      { const h = hash2(x, z, 5103); level(x, z, T, h < 0.3 ? B.Gravel : h < 0.62 ? B.Stone : h < 0.74 ? B.Cobble : h < 0.8 ? B.MossyStone : B.Grass); }
    }
    rect(s, SK.SALLY.x - 3, SK.SKUA.z - 40, SK.QUARRY.x1 + 8, SK.SKUA.z + 40);
    {
      // The sally port: a gatehouse across the top of the Steps, an iron door in it
      const { x, z } = SK.SALLY;
      for (let zz = z - 4; zz <= z + 4; zz++) for (let yy = T; yy < T + 6; yy++) {
        const gap = Math.abs(zz - z) <= 1 && yy < T + 3;
        O.set(x, yy, zz, gap ? B.Air : yy === T + 5 && (zz + yy) % 2 === 0 ? B.Air : B.StoneBrick);
        O.set(x + 1, yy, zz, gap ? B.Air : yy === T + 5 ? B.Air : B.StoneBrick);
      }
      P({ t: 'wallLantern', x: x - 0.45, y: T + 3.4, z: z - 2.5, ry: -Math.PI / 2 });
      P({ t: 'wallLantern', x: x - 0.45, y: T + 3.4, z: z + 2.5, ry: -Math.PI / 2 });
      P({ t: 'banner', x: x - 0.62, y: T + 5.6, z: z + 0.5, ry: -Math.PI / 2, kind: 'aldermere' });
    }
    const C = SK.CELLHOUSE;
    paveLine(SK.SALLY.x + 2, SK.SALLY.z, C.x0 - 1, 469, 1);
    paveLine(C.x0 - 6, 469, SK.WARDEN.x0 + 5, SK.WARDEN.z0 - 1, 0.5);
    paveLine(SK.SALLY.x + 6, SK.SALLY.z, SK.LIGHT.x, SK.LIGHT.z + 4, 0.5);
    paveLine(C.x1 + 1, 452, SK.SHED.x0 - 1, 452, 0.5);
    paveLine(C.x1 + 1, 470, SK.QUARRY.x0 - 1, 470, 1);

    // ------------------------------------------------------------------ the cellhouse
    for (let x = C.x0; x <= C.x1; x++) for (let z = C.z0; z <= C.z1; z++) {
      foundation(x, z, T, B.Stone);
      O.set(x, T - 1, z, B.Flagstone);
      const wall = x === C.x0 || x === C.x1 || z === C.z0 || z === C.z1;
      for (let y = T; y < C.roof; y++) {
        let id: number = B.Air;
        if (wall) {
          // Tall windows in pairs between the piers, high up where nobody inside can reach them
          const along = x === C.x0 || x === C.x1 ? z - C.z0 : x - C.x0;
          const pier = along % 4 === 0;
          id = y === T ? B.Cobble : pier ? B.StoneBrick : y >= T + 5 && y <= T + 8 ? B.Bars : B.StoneBrick;
        }
        O.set(x, y, z, id);
      }
      O.set(x, C.roof, z, wall ? B.CarvedStone : B.StoneBrick);
      if (wall) O.set(x, C.roof + 1, z, (x + z) % 2 === 0 ? B.StoneBrick : B.Air);
      clearUp(x, z, C.roof + (wall ? 2 : 1), C.roof + 8);
    }
    rect(s, C.x0 - 2, C.z0 - 2, C.x1 + 3, C.z1 + 3);
    // Doors: the main one at the west end onto the path, and the yard door on Broadway's south wall
    const doorAt = (x: number, z: number, ry: number) => {
      for (let y = T; y < T + 3; y++) O.set(x, y, z, y < T + 2 ? B.Air : B.DarkPlanks);
      P({ t: 'furn', item: 'doorOpen', x: x + 0.5 - Math.sin(ry) * 0.45 + Math.cos(ry) * 0.42, y: T, z: z + 0.5 - Math.cos(ry) * 0.45 - Math.sin(ry) * 0.42, ry, swing: true, doorKind: 'iron', role: 'home' });
    };
    doorAt(C.x0, 469, -Math.PI / 2);
    doorAt(2070, C.z1, 0);
    P({ t: 'wallLantern', x: C.x0 - 0.45, y: T + 2.6, z: 467.5, ry: -Math.PI / 2 });
    P({ t: 'sign', x: C.x0 - 3, y: T, z: 466.5, ry: -Math.PI / 2, text: 'CELLHOUSE\nBy order of the Charter' });
    // The block: two rows of cells back to back, the utility corridor between them, two tiers
    const Bk = SK.BLOCK, bx0 = Bk.x0, bx1 = Bk.x0 + Bk.cells * 3;
    for (let x = bx0; x <= bx1 + 1; x++) for (let z = Bk.nFront; z <= Bk.sFront; z++) for (let y = T; y < T + 9; y++) {
      const floor2 = y === Bk.upper - 1;
      const front = z === Bk.nFront || z === Bk.sFront, back = z === Bk.nBack || z === Bk.sBack, util = z === Bk.util;
      const pier = (x - bx0) % 3 === 0 || x > bx1;
      let id: number = B.Air;
      if (floor2) id = util ? B.DarkPlanks : B.StoneBrick;
      else if (util) id = x === bx0 || x > bx1 ? B.StoneBrick : B.Air;
      else if (back || pier) id = B.StoneBrick;
      else if (front) id = B.Barrier;
      O.set(x, y, z, id);
    }
    for (let x = bx0; x <= bx1 + 1; x++) for (let z = Bk.nFront; z <= Bk.sFront; z++) O.set(x, T + 9, z, B.StoneBrick);
    for (const row of ['n', 's'] as const) for (const tier of [0, 1] as const) for (let i = 0; i < Bk.cells; i++) {
      const c = SK.cellOf(row, tier, i);
      const out = row === 's' ? 1 : -1, faceRy = row === 's' ? 0 : Math.PI;
      // Bars across the front, a bunk along the pier, a stool, and a shelf with a tin cup on it
      // (your own, B 14, has a barred door in its first column that the guards open by day: game/Rock.ts)
      const mine = c.row === SK.MY_CELL.row && c.tier === SK.MY_CELL.tier && c.i === SK.MY_CELL.i;
      if (mine) {
        P({ t: 'bars', x: c.x + 1.5, y: c.y, z: c.doorZ + 0.5 + out * 0.05, ry: faceRy, len: 1, rise: 3 });
        O.set(c.doorX, c.y, c.doorZ, B.Air); O.set(c.doorX, c.y + 1, c.doorZ, B.Air); O.set(c.doorX, c.y + 2, c.doorZ, B.Barrier);
        P({ t: 'furn', item: 'doorOpen', x: c.doorX + 0.08, y: c.y, z: c.doorZ + 0.05, ry: 0, swing: true, doorKind: 'iron', role: 'home' });
      } else P({ t: 'bars', x: c.x + 1, y: c.y, z: c.doorZ + 0.5 + out * 0.05, ry: faceRy, len: 2, rise: 3 });
      // (the bunk in the far column, so the door's column stays clear)
      F('bed', c.x + 1.5, c.y, (c.z0 + c.z1 + 1) / 2, 0, (i + tier) % 3);
      F('stool', c.x + 0.5, c.y, c.row === 's' ? c.z0 + 0.4 : c.z1 + 0.6, 0);
    }
    // The galleries along the upper tier, rails on their open side, and the stairs up at the west end
    for (const [gz0, gz1, railZ] of [[Bk.nFront - 2, Bk.nFront - 1, Bk.nFront - 3], [Bk.sFront + 1, Bk.sFront + 2, Bk.sFront + 3]] as const) {
      for (let x = bx0 - 3; x <= bx1 + 1; x++) for (let z = gz0; z <= gz1; z++) O.set(x, Bk.upper - 1, z, B.DarkPlanks);
      for (let x = bx0 - 3; x <= bx1 + 1; x++) { O.set(x, Bk.upper, railZ, B.Barrier); O.set(x, Bk.upper + 1, railZ, B.Barrier); }
      P({ t: 'deckRail', x: (bx0 - 3 + bx1 + 2) / 2, y: Bk.upper, z: railZ + 0.5, ry: 0, len: bx1 + 4 - (bx0 - 3) + 1 });
      for (let x = bx0 - 3; x <= bx1 + 1; x += 6) for (let y = T; y < Bk.upper - 1; y++) O.set(x, y, railZ, B.DarkPlanks);
      // (stairs: five steps along x from the floor, west of the block, rising toward it; inside the west
      // wall, not in it: started on it they cut stair-shaped holes in the cellhouse front)
      for (let k = 0; k < 5; k++) for (let z = gz0; z <= gz1; z++) for (let y = T; y <= T + k; y++) O.set(bx0 - 7 + k, y, z, B.StoneBrick);
      for (let k = 0; k < 5; k++) for (let z = gz0; z <= gz1; z++) for (let y = T + k + 1; y < Bk.upper + 2; y++) O.set(bx0 - 7 + k, y, z, B.Air);
      for (let z = gz0; z <= gz1; z++) O.set(bx0 - 3, Bk.upper - 1, z, B.DarkPlanks);
    }
    // The utility corridor's ladder at its east end, and the hatch over it in the roof (shut)
    for (let y = T; y < C.roof; y++) O.set(SK.ESCAPE.ladder.x, y, SK.ESCAPE.ladder.z, B.Air);
    O.set(SK.ESCAPE.ladder.x + 1, T, SK.ESCAPE.ladder.z, B.StoneBrick);
    // Broadway: lamps along it, the mess tables at its west end under the gun gallery, the guard's desk
    for (let x = C.x0 + 4; x < C.x1; x += 8) { lit(x + 0.5, T + 6, 476.5); lit(x + 0.5, T + 6, 458.5); }
    for (let i = 0; i < 6; i++) {
      const tx = C.x0 + 3 + (i % 3) * 3, tz = 475 + Math.floor(i / 3) * 3;
      F('table', tx + 0.5, T, tz + 0.5, 0); F('bench', tx + 0.5, T, tz - 0.4, 0); F('bench', tx + 0.5, T, tz + 1.4, Math.PI);
    }
    F('desk', C.x1 - 4.5, T, 476.5, -Math.PI / 2); F('chair', C.x1 - 3.5, T, 476.5, -Math.PI / 2);
    // The gun gallery across the west end: a caged walk up by the windows
    for (let z = C.z0 + 1; z < C.z1; z++) for (const x of [C.x0 + 1, C.x0 + 2]) O.set(x, T + 5, z, B.DarkPlanks);
    P({ t: 'bars', x: C.x0 + 3.05, y: T + 6, z: (C.z0 + C.z1) / 2 + 0.5, ry: Math.PI / 2, len: C.z1 - C.z0 - 1, rise: 2.5 });

    // ------------------------------------------------------------------ the yard
    {
      const Y = SK.YARD;
      for (let x = Y.x0; x <= Y.x1; x++) for (let z = C.z1 + 1; z <= Y.z1; z++) {
        if (heightAt(x, z) < T - 8) continue;
        const wall = (x === Y.x0 || x === Y.x1 || z === Y.z1) && z >= Y.z0;
        foundation(x, z, T, B.Stone);
        O.set(x, T - 1, z, z < Y.z0 ? B.Flagstone : hash2(x, z, 5105) < 0.3 ? B.Gravel : B.Cobble);
        for (let y = T; y < T + Y.wall + 2; y++) O.set(x, y, z, wall && y < T + Y.wall ? B.StoneBrick : wall && y === T + Y.wall ? B.CarvedStone : wall ? B.Barrier : B.Air);
      }
      // The north side opens off the cellhouse wall: a wall either side of the yard door
      for (let x = Y.x0; x <= Y.x1; x++) if (Math.abs(x - 2070) > 1) for (let y = T; y < T + Y.wall; y++) O.set(x, y, Y.z0, B.StoneBrick);
      for (let y = T; y < T + 2; y++) for (const x of [2069, 2070, 2071]) O.set(x, y, Y.z0, B.Air);
      // Stands: four steps of stone along the west wall, where the men sit in the sun
      for (let k = 0; k < 4; k++) for (let z = Y.z0 + 2; z <= Y.z1 - 2; z++) for (let y = T; y <= T + k; y++) O.set(Y.x0 + 4 - k, y, z, B.Cobble);
      // Towers at the two outer corners, a guard's walk along the south wall between them
      for (const tx of [Y.x0, Y.x1 - 2]) for (let x = tx; x < tx + 3; x++) for (let z = Y.z1 - 2; z <= Y.z1; z++) {
        for (let y = T; y < T + 10; y++) O.set(x, y, z, y === T + 9 ? B.StoneBrick : (x === tx + 1 && z === Y.z1 - 1 && y >= T + Y.wall) ? B.Air : y < T + Y.wall ? B.StoneBrick : (x === tx + 1 || z === Y.z1 - 1) && y < T + 8 ? B.Air : B.StoneBrick);
        O.set(x, T + Y.wall - 1, z, B.StoneBrick);
      }
      for (const tx of [Y.x0 + 1.5, Y.x1 - 0.5]) { P({ t: 'roof', x: tx, y: T + 10, z: Y.z1 - 0.5, len: 3.6, span: 3.6, rise: 1.4, ry: 0, mat: 'slate' }); lit(tx, T + 8.5, Y.z1 - 0.5); }
      P({ t: 'banner', x: (Y.x0 + Y.x1) / 2 + 0.5, y: T + Y.wall - 0.4, z: Y.z0 + 0.62, ry: 0, kind: 'aldermere' });
      rect(s, Y.x0 - 1, Y.z0 - 1, Y.x1 + 2, Y.z1 + 2);
    }

    // ------------------------------------------------------------------ the work shed, the quarry, the tank
    {
      const S2 = SK.SHED;
      houseInto(O, s, S2.x0, S2.z0, S2.w, S2.d, 1, T, 'slate', 'w', { role: 'workshop', wall: B.StoneBrick, front: 'quoined', signs: false, chimney: true });
      // Oilskins drying on lines along the shed's south side: the coats the work details wear in the wet
      for (const [x, z] of SK.OILSKIN_LINES) P({ t: 'washLine', x, y: T, z, ry: 0, len: 4 });
      const Q = SK.QUARRY;
      for (let x = Q.x0; x <= Q.x1; x++) for (let z = Q.z0; z <= Q.z1; z++) {
        if (heightAt(x, z) < T - 6) continue;
        const edge = x === Q.x0 || x === Q.x1 || z === Q.z0 || z === Q.z1;
        foundation(x, z, Q.floor, B.Stone);
        O.set(x, Q.floor - 1, z, hash2(x, z, 5106) < 0.4 ? B.Gravel : B.Stone);
        clearUp(x, z, Q.floor, T + 10);
        // (the pit's walls, the face being worked on its east side, stepped)
        if (edge && x !== Q.x0) for (let y = Q.floor; y < T; y++) O.set(x, y, z, x === Q.x1 && y < Q.floor + 2 ? B.Cobble : B.Stone);
      }
      // A ramp down into it from the path at its west side
      for (let k = 0; k < 4; k++) for (let z = 468; z <= 471; z++) { for (let y = Q.floor; y < T - k; y++) O.set(Q.x0 + k, y, z, B.Stone); O.set(Q.x0 + k, T - 1 - k, z, B.Cobble); clearUp(Q.x0 + k, z, T - k, T + 6); }
      // Blocks to break (the stone detail), the cut stone stacked, the crane, the guard's post
      for (const [x, z] of SK.QUARRY_STONES) { O.set(x, Q.floor, z, B.Stone); O.set(x + 1, Q.floor, z, B.Stone); O.set(x, Q.floor + 1, z, B.Stone); }
      for (const [x, z] of [[Q.x0 + 4, Q.z0 + 2], [Q.x0 + 5, Q.z0 + 2], [Q.x0 + 4, Q.z0 + 3]] as const) O.set(x, Q.floor, z, B.StoneBrick);
      P({ t: 'crane', x: Q.x0 + 6.5, y: Q.floor, z: Q.z1 - 2.5, ry: 0 });
      P({ t: 'cart', x: Q.x0 + 8.5, y: Q.floor, z: Q.z0 + 2.5, ry: Math.PI / 2 });
      rect(s, Q.x0 - 1, Q.z0 - 1, Q.x1 + 2, Q.z1 + 2);
      // The water tank on its legs, filled from the supply boat by the hand pump
      const K = SK.TANK;
      for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) for (let y = T; y < T + 8; y++) O.set(K.x + dx, y, K.z + dz, B.OakLog);
      for (let x = K.x - 2; x <= K.x + 2; x++) for (let z = K.z - 2; z <= K.z + 2; z++) for (let y = T + 8; y < T + 12; y++) {
        const rim = Math.abs(x - K.x) === 2 || Math.abs(z - K.z) === 2;
        O.set(x, y, z, y === T + 8 ? B.DarkPlanks : rim ? B.Planks : y === T + 11 ? B.DarkPlanks : B.Water);
      }
      rect(s, K.x - 3, K.z - 3, K.x + 4, K.z + 4);
    }

    // ------------------------------------------------------------------ the lighthouse, the warden's house, the barracks
    {
      const Lt = SK.LIGHT;
      for (let x = Lt.x - 2; x <= Lt.x + 2; x++) for (let z = Lt.z - 2; z <= Lt.z + 2; z++) {
        const d = Math.max(Math.abs(x - Lt.x), Math.abs(z - Lt.z)), corner = Math.abs(x - Lt.x) === 2 && Math.abs(z - Lt.z) === 2;
        if (corner) continue;
        foundation(x, z, T, B.Stone);
        for (let y = T; y < T + 16; y++) O.set(x, y, z, d === 2 ? (y % 6 < 3 ? B.Whitestone : B.StoneBrick) : B.Air);
        O.set(x, T + 15, z, B.StoneBrick);
        if (d <= 1) for (let y = T + 16; y < T + 19; y++) O.set(x, y, z, d === 1 && y < T + 18 ? (x === Lt.x || z === Lt.z ? B.Window : B.Brass) : y === T + 18 ? B.Brass : B.Air);
      }
      for (let y = T; y < T + 15; y++) O.set(Lt.x, y, Lt.z, B.Timber);
      for (let y = T; y < T + 2; y++) O.set(Lt.x, y, Lt.z + 2, B.Air);
      P({ t: 'glow', x: Lt.x + 0.5, y: T + 17, z: Lt.z + 0.5, r: 9, color: '#fff2c0', lit: true });
      rect(s, Lt.x - 3, Lt.z - 3, Lt.x + 4, Lt.z + 4);
      const W = SK.WARDEN;
      houseInto(O, s, W.x0, W.z0, W.w, W.d, 2, T, 'slate', 'n', { role: 'home', wall: B.StoneBrick, front: 'quoined', trim: ['hood'] });
      for (let x = W.x0 - 2; x <= W.x0 + W.w + 1; x++) if (Math.abs(x - (W.x0 + 5)) > 1) { P({ t: 'fence', x: x + 0.5, y: T, z: W.z0 - 2.5, ry: 0, len: 1 }); O.set(x, T, W.z0 - 3, B.Barrier); }
      rect(s, W.x0 - 3, W.z0 - 4, W.x0 + W.w + 3, W.z0 + W.d + 2);
      const Br = SK.BARRACKS;
      houseInto(O, s, Br.x0, Br.z0, Br.w, Br.d, 2, T, 'slate', 's', { role: 'home', wall: B.StoneBrick, front: 'quoined', trim: ['hood'] });
      rect(s, Br.x0 - 2, Br.z0 - 2, Br.x0 + Br.w + 2, Br.z0 + Br.d + 3);
    }
    // The rocks at the foot of the gully under the north-east corner: a shelf at the waterline, driftwood on it
    {
      const L = SK.ESCAPE.ledge;
      for (let dx = -2; dx <= 2; dx++) for (let dz = -1; dz <= 2; dz++) { const x = L.x + dx, z = L.z + dz; for (let y = 2; y <= SEA; y++) O.set(x, y, z, y === SEA ? (hash2(x, z, 5107) < 0.4 ? B.Gravel : B.MossyStone) : B.Stone); clearUp(x, z, SEA + 1, SEA + 5); }
      O.set(L.x - 1, SEA + 1, L.z + 1, B.OakLog); O.set(L.x, SEA + 1, L.z + 1, B.OakLog);
      rect(s, L.x - 3, L.z - 2, L.x + 4, L.z + 4);
    }
    // Lamps about the top, for the night rounds
    for (const [x, z] of [[2010, 462], [2024, 470], [2084, 466], [2104, 470], [2084, 444], [2000, 476]] as const) P({ t: 'lantern', x: x + 0.5, y: T, z: z + 0.5, ry: 0 });

    // ------------------------------------------------------------------ the curtain (owner 2026-11-04: "make it a real
    // fortress prison ... high blank walls ... so it reads as somewhere nobody gets out of"; 2026-11-12: "it was
    // unfinished when I explored"). A wall ten high, blank, across the west of the top between the warden's side and
    // the cellhouse, with a gatehouse on the path from the Steps, and along the south above the cliff; the north is
    // the cliff itself (and the way the vent's men go). Three guard towers at the corners and over the quarry road,
    // each with a lamp that sweeps the rock at night.
    {
      const H = 10, WX = 2027, Z0 = 444, Z1 = 505, X1 = 2092;
      const curtain = (x: number, z: number, gate = false) => {
        foundation(x, z, T, B.Stone);
        for (let y = T; y < T + H; y++) O.set(x, y, z, gate && y < T + 4 ? B.Air : y === T + H - 1 ? B.CarvedStone : hash2(x, y * 7 + z, 5111) < 0.06 ? B.MossyStone : B.StoneBrick);
        if ((x + z) % 2 === 0) O.set(x, T + H, z, B.StoneBrick);
        clearUp(x, z, T + H + 1, T + H + 8);
      };
      // the west curtain, two thick, its gate where the path from the sally port crosses it
      for (let z = Z0; z <= Z1; z++) for (const x of [WX, WX + 1]) curtain(x, z, z >= 466 && z <= 471);
      for (const x of [WX, WX + 1]) for (let y = T + 4; y < T + 6; y++) for (let z = 466; z <= 471; z++) O.set(x, y, z, y === T + 4 ? B.CarvedStone : B.StoneBrick);
      // the south curtain over the cliff
      for (let x = WX; x <= X1; x++) for (const z of [Z1, Z1 - 1]) if (heightAt(x, z) >= T - 6) curtain(x, z);
      // the gatehouse's iron grille over the way in, its lamps, and the board
      P({ t: 'bars', x: WX + 0.5, y: T + 2.4, z: 468.5, ry: Math.PI / 2, len: 6, rise: 1.6 } as PropDesc);
      for (const z of [465.4, 471.6]) P({ t: 'wallLantern', x: WX - 0.45, y: T + 3.2, z, ry: -Math.PI / 2 });
      P({ t: 'sign', x: WX - 2.5, y: T, z: 464.5, ry: -Math.PI / 2, text: 'SKUA ROCK\nNo one passes this gate\nwithout the warden\'s leave' });
      // guard towers: a stone shaft, a watch room with slits, a slate cap, a lamp
      const tower = (tx: number, tz: number) => {
        for (let x = tx; x < tx + 4; x++) for (let z = tz; z < tz + 4; z++) {
          foundation(x, z, T, B.Stone);
          const edge = x === tx || x === tx + 3 || z === tz || z === tz + 3;
          for (let y = T; y < T + 16; y++) O.set(x, y, z, !edge && y > T + 12 ? B.Air : y >= T + 13 && y <= T + 14 && edge && (x === tx + 1 || x === tx + 2 || z === tz + 1 || z === tz + 2) ? B.Bars : B.StoneBrick);
          clearUp(x, z, T + 16, T + 24);
        }
        P({ t: 'roof', x: tx + 2, y: T + 16, z: tz + 2, len: 5, span: 5, rise: 2.2, ry: 0, mat: 'slate' });
        P({ t: 'glow', x: tx + 2, y: T + 14, z: tz + 2, r: 5, color: '#fff2c8', lit: true } as PropDesc);
      };
      tower(WX - 1, Z0 - 2); tower(WX - 1, Z1 - 3); tower(X1 - 3, 462);
      // the warning to boats, on the landing where the prison boat ties up
      const L = SK.LANDING;
      P({ t: 'sign', x: L.x0 + 1, y: SK.LANDING_Y, z: L.quayZ + 3.5, ry: -Math.PI / 2, text: 'BOATS KEEP TWO CABLES OFF\nThe guard fires without warning\nby order of the Charter' });
      rect(s, WX - 3, Z0 - 4, X1 + 2, Z1 + 2);
    }
  }

  /**
   * Dora Hurst's pottery outside Harrowgate Works: a yard walled knee high in fieldstone with its gate on
   * the road side, the bottle kiln in the back corner (a round brick hovel drawn in above to its neck,
   * the fire in its mouth and smoke at the top), the open shed with the wheel and the drying racks, the
   * clay pit, and the day's ware set out by the gate (the people: data/content/pottery.ts).
   */
  function buildPottery(s: Site) {
    const { base, face } = POTTERY, W = POTTERY_W, D = POTTERY_D;
    const cell = (u: number, v: number): [number, number] => { const [x, z] = potteryAt(u, v); return [Math.floor(x), Math.floor(z)]; };
    const pt = (u: number, v: number) => { const [x, z] = potteryAt(u, v); return { x: x + 0.5, z: z + 0.5 }; };
    /** Facing out of the gate, toward the road. */
    const out = { n: Math.PI, s: 0, e: Math.PI / 2, w: -Math.PI / 2 }[face];
    const F = (item: string, u: number, v: number, ry = out, y = base, tint = 0) => { const p = pt(u, v); s.props.push({ t: 'furn', item, x: p.x, y, z: p.z, ry, tint }); };
    for (let u = -1; u <= W; u++) for (let v = -1; v <= D; v++) {
      const [x, z] = cell(u, v);
      foundation(x, z, base, B.Dirt);
      O.set(x, base - 1, z, hash2(x, z, 717) < 0.35 ? B.Gravel : B.Path);
      clearUp(x, z, base, base + 14);
      // The yard wall, knee high, the gate in the front
      const back = u === -1 || u === W || v === D, front = v === -1 && (u < W / 2 - 2 || u > W / 2 + 1);
      if (back || front) O.set(x, base, z, hash2(x, z, 718) < 0.25 ? B.MossyCobble : B.Cobble);
    }
    // The bottle kiln: a round brick hovel, drawn in above to its neck, its firemouth toward the yard
    const KU = 16, KV = 10, R = [3.5, 3.5, 3.5, 3.5, 3.1, 2.7, 2.3, 2.0, 1.7, 1.5, 1.5];
    for (let dy = 0; dy < R.length; dy++) for (let du = -4; du <= 4; du++) for (let dv = -4; dv <= 4; dv++) {
      const d = Math.hypot(du, dv), r = R[dy];
      if (d > r + 0.2) continue;
      const [x, z] = cell(KU + du, KV + dv);
      const mouth = dy <= 1 && dv < 0 && Math.abs(du) <= 0 && d > r - 2.2;
      O.set(x, base + dy, z, mouth || d < r - 1.6 ? B.Air : dy === R.length - 1 ? B.CarvedStone : B.RedBrick);
    }
    { const c = pt(KU, KV); s.props.push({ t: 'firepit', x: c.x, y: base, z: c.z }, { t: 'smoke', x: c.x, y: base + R.length + 0.3, z: c.z }); }
    // The shed: the wheel, the drying racks full of ware, the clay bins
    {
      const [ax, az] = cell(1, 9), [bx, bz] = cell(10, 15);
      shelter(s, Math.min(ax, bx), Math.min(az, bz), Math.abs(bx - ax) + 1, Math.abs(bz - az) + 1, base, 'red');
      F('stool', 6, 12.4, out + Math.PI); F('table', 6, 13.3, out);
      F('crocks', 6, 13.3, out, base + 0.86);
      for (const u of [2.5, 4.5, 8.5]) { F('shelves', u, 13.8, out); F('crocks', u - 0.2, 13.8, out, base + 0.92, u > 5 ? 1 : 0); }
      F('barrel', 2, 10.2); F('barrel', 2.8, 10.4); F('crate', 9.5, 10.3);
    }
    // The clay pit, a block down, wet in the corner
    for (let u = 2; u <= 7; u++) for (let v = 2; v <= 5; v++) {
      const [x, z] = cell(u, v);
      O.set(x, base - 1, z, B.Air);
      O.set(x, base - 2, z, u === 2 && v === 5 ? B.Water : B.Clay);
      if (u === 2 && v === 5) O.set(x, base - 3, z, B.Clay);
    }
    // The day's ware by the gate, and the sign
    F('table', 13, 1.6, out); F('table', 15, 1.6, out);
    F('crocks', 12.8, 1.6, out, base + 0.86, 0); F('crocks', 15.2, 1.6, out, base + 0.86, 1);
    F('crate', 17.2, 1.4); F('crate', 17.6, 2.3);
    { const g = pt(W / 2 + 3, -1.8); s.props.push({ t: 'sign', x: g.x, y: base, z: g.z, ry: out, text: 'HURST\'S POTTERY\nCrocks, jugs, crucibles' }); }
    for (const u of [W / 2 - 2.5, W / 2 + 2.5]) { const l = pt(u, -1); s.props.push({ t: 'lantern', x: l.x, y: base + 1, z: l.z }); }
    { const [ax, az] = cell(-1, -2), [bx, bz] = cell(W, D); rect(s, Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx) + 1, Math.max(az, bz) + 1); }
  }

  /**
   * Hookness, the whaling town on the Sickle's east horn, cut into the fell's foot on the inner shore and
   * facing west over Sickle Water: one street up from the quay between dark-timbered houses under slate,
   * the Flensing Knife and the reeve's house on its north side, the try-works on its south (brick furnaces,
   * the oil casks, a whale's jaws for a gate), the chapel where Ida Coulter keeps the drowned tally at its
   * head, the whaleboats drawn up on the shingle, and the ice-fishers' camp out on the frozen shallows
   * (the people: data/content/sickle.ts).
   */
  function buildHookness(s: Site, base: number) {
    const cx = HOOKNESS.x, cz = HOOKNESS.z;
    rect(s, cx - 30, cz - 32, cx + 44, cz + 20);
    pave(cx - 26, cz - 2, cx + 40, cz + 2, base, 'flag');
    const timber = (x0: number, z0: number, w: number, d: number, floors: number, door: 'n' | 's' | 'w', role: Role, roof: PropDesc['mat'] = 'slate') =>
      house(s, x0, z0, w, d, floors, base, roof, door, { wall: B.DarkPlanks, role, front: 'boarded', frame: B.Timber });
    // North of the street
    timber(cx - 22, cz - 13, 8, 8, 1, 's', 'home');
    timber(cx - 11, cz - 14, 10, 9, 2, 's', 'inn'); // the Flensing Knife
    timber(cx + 2, cz - 13, 8, 8, 2, 's', 'office'); // the reeve's house
    timber(cx + 13, cz - 13, 8, 8, 2, 's', 'home');
    timber(cx + 24, cz - 13, 7, 8, 1, 's', 'home');
    // South of it
    timber(cx - 22, cz + 5, 8, 8, 1, 'n', 'home');
    timber(cx - 11, cz + 5, 8, 8, 2, 'n', 'home');
    timber(cx + 20, cz + 5, 8, 8, 1, 'n', 'home');
    // The try-works: an open shed over two brick furnaces, the casks, and a whale's jaws for its gate
    shelter(s, cx + 2, cz + 6, 14, 8, base, 'slate');
    for (const fx of [cx + 5, cx + 11]) {
      for (let x = fx; x < fx + 3; x++) for (let z = cz + 9; z < cz + 12; z++) for (let y = base; y < base + 2; y++) O.set(x, y, z, x === fx + 1 && z === cz + 9 && y === base ? B.Air : B.RedBrick);
      s.props.push({ t: 'firepit', x: fx + 1.5, y: base, z: cz + 8.3 }, { t: 'smoke', x: fx + 1.5, y: base + 3.2, z: cz + 10.5 });
    }
    for (let i = 0; i < 7; i++) s.props.push({ t: 'barrel', x: cx + 3.2 + i * 1.6, y: base, z: cz + 12.1, ry: i * 0.8 });
    for (const side of [-1, 1]) for (let k = 0; k < 6; k++) {
      // the jawbones: two pale arcs leaning together over the yard's gate
      const x = cx + 9 + side * (2 - Math.round(Math.sin((k / 5) * Math.PI * 0.5) * 2)), y = base + k;
      O.set(x, y, cz + 5, B.TerraCream);
    }
    s.props.push({ t: 'smokeRack', x: cx - 4, y: base, z: cz + 9, ry: 0 }, { t: 'smokeRack', x: cx - 4, y: base, z: cz + 12, ry: 0 });
    // The chapel at the street's head, its door on the street
    stoneHall(s, cx + 32, cz - 10, 10, 16, 8, base, 'w');
    s.props.push({ t: 'roof', x: cx + 37, y: base + 8, z: cz - 2, len: 16, span: 10, rise: roofRise(10), ry: Math.PI / 2, mat: 'slate' });
    s.props.push({ t: 'furn', item: 'candles', x: cx + 40.4, y: base, z: cz - 2, ry: 0 }, { t: 'furn', item: 'letters', x: cx + 39.6, y: base, z: cz - 5.5, ry: 0 });
    for (const z of [cz - 6, cz - 3, cz, cz + 3]) s.props.push({ t: 'bench', x: cx + 36, y: base, z, ry: Math.PI / 2 });
    // The quay, west out over the shingle into the bay, the boats at it and drawn up beside it
    const Q0 = HOOK_QUAY.x0, Q1 = HOOK_QUAY.x1;
    for (let x = Q1; x <= Q0 + 2; x++) for (let z = cz - 2; z <= cz + 2; z++) {
      const g = heightAt(x, z);
      for (let y = Math.min(g, base) - 4; y < base - 1; y++) O.set(x, y, z, hash2(x * 3 + y, z, 951) < 0.3 ? B.MossyCobble : B.Cobble);
      O.set(x, base - 1, z, B.Planks);
      clearUp(x, z, base, base + 8);
      if ((z === cz - 2 || z === cz + 2) && (x - Q1) % 6 === 2) O.set(x, base, z, B.OakLog);
    }
    s.props.push({ t: 'boat', x: Q1 + 4, y: SEA - 0.55, z: cz + 5.5, ry: 0.3 }, { t: 'boat', x: Q1 + 12, y: SEA - 0.55, z: cz - 6, ry: -0.2 });
    s.props.push({ t: 'boat', x: Q0 + 4, y: heightAt(Q0 + 4, cz + 9), z: cz + 9, ry: 1.2 }, { t: 'boat', x: Q0 + 2, y: heightAt(Q0 + 2, cz - 10), z: cz - 10, ry: 1.9 });
    for (let i = 0; i < 4; i++) s.props.push({ t: i % 2 ? 'crate' : 'barrel', x: Q0 - 3.5 - i * 1.2, y: base, z: cz + 1.4, ry: i });
    s.props.push({ t: 'lantern', x: Q1 + 1.5, y: base, z: cz - 1.5 }, { t: 'lantern', x: Q0 - 1.5, y: base, z: cz + 1.5 });
    // The ice-fishers' camp out on the frozen shallows south of the quay: a tent, holes cut, a creel
    s.props.push({ t: 'tent', x: Q0 - 12, y: SEA, z: cz + 12, ry: 0.4 }, { t: 'furn', item: 'crate', x: Q0 - 9.5, y: SEA, z: cz + 11, ry: 0 });
    for (const [dx, dz] of [[-10, 9], [-14, 10], [-7, 13]] as const) O.set(Q0 + dx, SEA - 1, cz + dz, B.Water);
    // The notice, the town's lamps, its name where the street meets the quay
    s.props.push({ t: 'notice', x: cx + 2.5, y: base, z: cz - 3.4, ry: 0 }, { t: 'sign', x: cx - 26.5, y: base, z: cz - 3.5, ry: -Math.PI / 2, text: 'HOOKNESS' });
    for (const [x, z] of [[cx - 18.5, cz - 2.5], [cx - 3.5, cz + 2.5], [cx + 10.5, cz - 2.5], [cx + 24.5, cz + 2.5], [cx + 30.5, cz - 2.5]]) s.props.push({ t: 'lantern', x, y: base, z });
  }

  /**
   * Westhorn Tower off the tip of the west horn: a watchtower of the old kingdom that the sea came up
   * round. A round shaft of mossy stone rising out of the water, a breach in its foot at the tide line
   * that the broken causeway from the horn still reaches, a stair climbing round inside it, ice on its
   * floors, and the bell chamber at the top open to the weather on four arches, the bell still hanging
   * there (the Ringer, and the choice: data/content/sickle.ts).
   */
  function buildWesthornTower(s: Site) {
    const cx = WESTHORN.x, cz = WESTHORN.z, R = WESTHORN.r, TOP = 46;
    rect(s, cx - R - 2, cz - R - 2, cx + R + 2, cz + R + 2);
    const bed = Math.min(heightAt(cx, cz), SEA - 2);
    for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++) {
      const d = Math.hypot(dx, dz), x = cx + dx, z = cz + dz;
      if (d > R + 0.3) continue;
      for (let y = bed - 2; y < TOP + 6; y++) {
        const wall = d > R - 1.3;
        // the shaft; the breach facing the horn at the tide line; windows up the walls; the open arches at the top
        const breach = wall && dx <= -R + 2 && Math.abs(dz) <= 1 && y >= SEA && y <= SEA + 3;
        const arch = wall && y >= TOP && y < TOP + 4 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
        const win = wall && (y - SEA) % 8 === 4 && (Math.abs(dx) <= 0 || Math.abs(dz) <= 0) && y < TOP;
        if (wall) O.set(x, y, z, breach || arch || win ? B.Air : y >= TOP + 4 ? (y === TOP + 5 && (dx + dz) % 2 ? B.Air : B.StoneBrick) : hash2(x * 7 + y, z, 961) < 0.3 ? B.MossyStone : hash2(x, z * 3 + y, 962) < 0.15 ? B.MossyCobble : B.StoneBrick);
        else if (y < SEA) O.set(x, y, z, B.Water);
        else O.set(x, y, z, y === TOP - 1 ? B.Planks : y === SEA - 1 ? B.Ice : B.Air);
      }
    }
    // The stair: round the inside of the wall, a block up each step, from the water to the bell chamber's floor
    const steps = TOP - SEA;
    for (let i = 0; i < steps; i++) {
      const a = (i / 14) * Math.PI * 2;
      for (const rr of [R - 2, R - 2.8]) {
        const x = Math.round(cx + Math.sin(a) * rr), z = Math.round(cz + Math.cos(a) * rr);
        O.set(x, SEA + i - 1, z, i % 6 === 5 ? B.Ice : B.StoneBrick);
        for (let y = SEA + i; y < SEA + i + 3; y++) if (y < TOP - 1) O.set(x, y, z, B.Air);
      }
    }
    // The hole in the chamber floor the stair comes up through
    { const a = ((steps - 1) / 14) * Math.PI * 2; for (const rr of [R - 2, R - 2.8]) { const x = Math.round(cx + Math.sin(a) * rr), z = Math.round(cz + Math.cos(a) * rr); O.set(x, TOP - 1, z, B.Air); } }
    // The bell: bronze, hung from a beam across the chamber, its rope going down into the dark
    for (let x = cx - 2; x <= cx + 2; x++) O.set(x, TOP + 5, cz, B.DarkPlanks);
    for (let y = TOP + 2; y <= TOP + 4; y++) for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (y === TOP + 4 ? !dx && !dz : y === TOP + 3 || Math.abs(dx) + Math.abs(dz) < 2) O.set(cx + dx, y, cz + dz, B.Brass);
    s.props.push({ t: 'rope', x: cx + 0.5, y: TOP + 2, z: cz + 0.5, ry: 0, len: 0.1, h: 1.6, r: 0.04 });
    // The broken causeway: stones at the tide line from the horn's tip to the breach
    for (let k = 0; k < 16; k++) {
      const x = cx - R - 2 - k, z = cz - Math.round(k * 0.9);
      if (hash2(x, z, 963) < 0.18) continue;
      for (let y = Math.min(heightAt(x, z), SEA - 1) - 1; y < SEA; y++) O.set(x, y, z, hash2(x, y, 964) < 0.4 ? B.MossyCobble : B.Cobble);
      O.set(x, SEA, z, B.Air);
    }
    s.props.push({ t: 'lantern', x: cx - R - 1.5, y: SEA, z: cz + 1.5 });
  }

  /** The Snowbarrows: the old kingdom's dead under the crest across the Sickle's north, low mounds kerbed with standing stones, snow on everything. */
  function buildSnowbarrows(s: Site, base: number) {
    const cx = SNOWBARROWS.x, cz = SNOWBARROWS.z;
    rect(s, cx - 26, cz - 26, cx + 26, cz + 26);
    for (const [bx, bz, r] of [[-12, -6, 6], [8, -10, 5], [-2, 10, 7], [16, 8, 4], [-18, 12, 4]] as const) {
      for (let dx = -r - 1; dx <= r + 1; dx++) for (let dz = -r - 1; dz <= r + 1; dz++) {
        const d = Math.hypot(dx, dz), x = cx + bx + dx, z = cz + bz + dz;
        if (d > r + 0.5) continue;
        const h = Math.round((1 - (d / r) ** 2) * (r * 0.45));
        for (let y = base; y < base + h; y++) O.set(x, y, z, y === base + h - 1 ? B.Snow : B.Dirt);
      }
      // the kerb: stones every few blocks round its foot, and the way in on its south side
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2, x = Math.round(cx + bx + Math.sin(a) * (r + 1)), z = Math.round(cz + bz + Math.cos(a) * (r + 1));
        if (k === 0) continue;
        for (let y = base; y < base + 2 + (k % 3 === 0 ? 1 : 0); y++) O.set(x, y, z, y === base + 2 ? B.Snow : B.Granite);
      }
      for (let y = base; y < base + 2; y++) O.set(cx + bx, y, cz + bz + r, B.Air);
      O.set(cx + bx - 1, base + 2, cz + bz + r, B.Granite); O.set(cx + bx + 1, base + 2, cz + bz + r, B.Granite); O.set(cx + bx, base + 2, cz + bz + r, B.Granite);
    }
  }

  /** The Steam Wells: hot springs in a fold of the fell where the snow won't lie, the pools smoking in the cold. */
  function buildSteamWells(s: Site, base: number) {
    const cx = STEAM_WELLS.x, cz = STEAM_WELLS.z;
    rect(s, cx - 16, cz - 16, cx + 16, cz + 16);
    for (let dx = -14; dx <= 14; dx++) for (let dz = -14; dz <= 14; dz++) {
      const x = cx + dx, z = cz + dz, d = Math.hypot(dx, dz);
      if (d > 14) continue;
      O.set(x, base - 1, z, hash2(x, z, 971) < 0.3 ? B.Stone : hash2(x, z, 972) < 0.5 ? B.Loam : B.Grass);
    }
    for (const [px, pz, r] of [[-4, -3, 3.4], [5, 2, 2.6], [-2, 6, 2.2]] as const) {
      for (let dx = -4; dx <= 4; dx++) for (let dz = -4; dz <= 4; dz++) {
        const d = Math.hypot(dx, dz), x = cx + px + dx, z = cz + pz + dz;
        if (d > r + 1) continue;
        if (d <= r) { O.set(x, base - 2, z, B.Stone); O.set(x, base - 1, z, B.Water); }
        else O.set(x, base - 1, z, hash2(x, z, 973) < 0.5 ? B.MossyStone : B.Stone);
      }
      s.props.push({ t: 'smoke', x: cx + px + 0.5, y: base + 0.2, z: cz + pz + 0.5 });
    }
  }

  /**
   * Gallows Key: an Assembly signal fort from before the Brethren, its white-and-black walls broken in
   * three places and stopped up with logs, held now by Hob Merrick and the crews the Captains' Table
   * cast out. The signal tower at its north corner, the old commandant's hall, a stone cell with bars,
   * tents and fires in the yard, the gallows by the gate that gave the key its name and that nobody
   * uses any more, and Merrick's prize at anchor off the beach (the people: data/content/teeth.ts).
   */
  function buildGallows(s: Site, base: number) {
    const cx = GALLOWS.x, cz = GALLOWS.z, R = 15;
    rect(s, cx - R - 4, cz - R - 4, cx + R + 4, cz + R + 12);
    pave(cx - R + 1, cz - R + 1, cx + R - 1, cz + R - 1, base, 'yard');
    // The curtain: white stone pinned with black every fourth course, breaches stopped with logs, the gate south
    for (let x = cx - R; x <= cx + R; x++) for (let z = cz - R; z <= cz + R; z++) {
      if (x !== cx - R && x !== cx + R && z !== cz - R && z !== cz + R) continue;
      const gate = z === cz + R && Math.abs(x - cx) <= 1;
      const breach = (x === cx + R && z > cz - 6 && z < cz - 1) || (z === cz - R && x > cx + 3 && x < cx + 8) || (x === cx - R && z > cz + 4 && z < cz + 9);
      foundation(x, z, base, B.Whitestone);
      for (let y = base; y < base + 6; y++) {
        if (gate && y < base + 4) { O.set(x, y, z, B.Air); continue; }
        if (breach) { O.set(x, y, z, y < base + 4 ? B.OakLog : B.Air); continue; }
        O.set(x, y, z, (y - base) % 4 === 3 ? B.Blackstone : B.Whitestone);
      }
      if (!breach && (x + z) % 2 === 0) O.set(x, base + 6, z, B.Whitestone);
    }
    tower(s, cx - R, cz - R, 6, 14, base, B.Whitestone, { crenel: true });
    // The commandant's hall, and the cell beside it
    house(s, cx - 3, cz - R + 2, 12, 9, 1, base, 'red', 's', { wall: B.Whitestone, role: 'home', front: 'white' });
    for (let x = cx + 10; x <= cx + 13; x++) for (let z = cz - R + 2; z <= cz - R + 5; z++) for (let y = base; y < base + 4; y++) {
      const edge = x === cx + 10 || x === cx + 13 || z === cz - R + 2 || z === cz - R + 5;
      O.set(x, y, z, !edge ? B.Air : y === base + 3 ? B.Blackstone : z === cz - R + 5 && (x === cx + 11 || x === cx + 12) && y < base + 3 ? B.Air : B.Whitestone);
    }
    s.props.push({ t: 'bars', x: cx + 12, y: base, z: cz - R + 5.4, ry: 0 });
    // The yard: tents, fires, the crews' gear; the gallows by the gate
    for (const [dx, dz, ry] of [[-9, 2, 0.3], [-9, 8, -0.2], [7, 6, 1.4], [9, 0, 1.6]] as const) s.props.push({ t: 'tent', x: cx + dx, y: base, z: cz + dz, ry });
    for (const [dx, dz] of [[-4, 4], [4, 9]] as const) s.props.push({ t: 'firepit', x: cx + dx + 0.5, y: base, z: cz + dz + 0.5 }, { t: 'smoke', x: cx + dx + 0.5, y: base + 1, z: cz + dz + 0.5 });
    for (let i = 0; i < 6; i++) s.props.push({ t: i % 3 ? 'barrel' : 'crate', x: cx + 11.5 - (i % 3) * 1.1, y: base, z: cz + 9 + Math.floor(i / 3) * 1.2, ry: i });
    for (let y = base; y < base + 5; y++) { O.set(cx + 5, y, cz + R + 3, B.Timber); O.set(cx + 8, y, cz + R + 3, B.Timber); }
    for (let x = cx + 5; x <= cx + 8; x++) O.set(x, base + 5, cz + R + 3, B.Timber);
    s.props.push({ t: 'rope', x: cx + 6.5, y: base + 5, z: cz + R + 3.5, ry: 0, len: 0.1, h: 1.8, r: 0.02 });
    for (const [dx, dz] of [[-2, R + 1], [2, R + 1], [-7, -12], [0, 0]] as const) s.props.push({ t: 'lantern', x: cx + dx + 0.5, y: base, z: cz + dz + 0.5 });
    s.props.push({ t: 'banner', x: cx - 1 + 0.5, y: base + 8, z: cz - R + 1.4, ry: 0, kind: 'brethren' });
    // Merrick's prize at anchor off the key
    s.props.push({ t: 'ship', x: cx + 57, y: SEA, z: cz + R + 74, ry: 0, ship: 'carrack' }); // (south-east of the key, where the water's deep enough for her: the south beach shelves a long way out)
  }

  /**
   * The Careen: a shingle beach on the south-east island where the Teeth's ships are hauled out to be
   * scraped and tarred, a ship up on the shingle now with her timbers shored either side, tar fires
   * smoking, the shipwright's lean-to and his gear.
   */
  function buildCareen(s: Site, base: number) {
    const cx = CAREEN.x, cz = CAREEN.z;
    rect(s, cx - 18, cz - 14, cx + 18, cz + 14);
    s.props.push({ t: 'ship', x: cx, y: base, z: cz + 4, ry: Math.PI / 2, ship: 'cog' });
    for (const dx of [-8, -3, 3, 8]) for (const side of [-1, 1]) {
      const x = cx + dx, z = cz + 4 + side * 6;
      for (let y = base; y < base + 3; y++) O.set(x, y, z, B.OakLog);
    }
    for (const [dx, dz] of [[-12, -6], [12, -5]] as const) s.props.push({ t: 'firepit', x: cx + dx + 0.5, y: base, z: cz + dz + 0.5 }, { t: 'smoke', x: cx + dx + 0.5, y: base + 1, z: cz + dz + 0.5 }, { t: 'barrel', x: cx + dx + 1.8, y: base, z: cz + dz + 0.5 });
    shelter(s, cx - 6, cz - 12, 8, 5, base, 'thatch');
    s.props.push({ t: 'furn', item: 'coil', x: cx - 4, y: base, z: cz - 10, ry: 0 }, { t: 'furn', item: 'crate', x: cx - 1.5, y: base, z: cz - 10.5, ry: 0.3 }, { t: 'woodpile', x: cx + 4, y: base, z: cz - 9, ry: 0 });
  }

  /** Smoke Key: the beacon on the island's crown, a fire basket on a stone stand, a keeper's hut, wood stacked for burning. */
  function buildSmokeKey(s: Site, base: number) {
    const cx = SMOKE.x, cz = SMOKE.z;
    rect(s, cx - 10, cz - 10, cx + 10, cz + 10);
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (let y = base; y < base + 4; y++) O.set(cx + dx, y, cz + dz, y === base + 3 ? B.Blackstone : B.Cobble);
    s.props.push({ t: 'firepit', x: cx + 0.5, y: base + 4, z: cz + 0.5 }, { t: 'smoke', x: cx + 0.5, y: base + 5, z: cz + 0.5 });
    house(s, cx - 8, cz + 4, 6, 5, 1, base, 'thatch', 'n', { wall: B.Planks, role: 'home', front: 'boarded' });
    s.props.push({ t: 'woodpile', x: cx + 5, y: base, z: cz + 3, ry: Math.PI / 2, len: 3 }, { t: 'woodpile', x: cx + 5, y: base, z: cz - 3, ry: Math.PI / 2, len: 3 }, { t: 'lantern', x: cx - 2.5, y: base, z: cz + 2.5 });
  }

  /**
   * Ysolde's Chair: a stack of black rock off the south-west island, a stair cut round its outside to a
   * flat top where Ysolde Gale cut her compass rose, its four points set as stones you can press.
   */
  function buildChair(s: Site) {
    const cx = CHAIR.x, cz = CHAIR.z, TOP = CHAIR.top, R = 6;
    rect(s, cx - R - 3, cz - R - 3, cx + R + 3, cz + R + 3);
    const bed = Math.min(heightAt(cx, cz), SEA - 1);
    for (let dx = -R - 2; dx <= R + 2; dx++) for (let dz = -R - 2; dz <= R + 2; dz++) {
      const d = Math.hypot(dx, dz), x = cx + dx, z = cz + dz;
      for (let y = bed - 1; y < TOP; y++) {
        const r = R + 0.4 - (y - SEA) * 0.03 + hash2(x, z * 3 + y, 981) * 0.6;
        if (d <= r) O.set(x, y, z, hash2(x * 5 + y, z, 982) < 0.25 ? B.Basalt : B.Stone);
      }
    }
    // The stair, round the outside, a block up a step
    for (let i = 0; i <= TOP - SEA; i++) {
      const a = (i / 18) * Math.PI * 2, rr = R + 1.2;
      const x = Math.round(cx + Math.sin(a) * rr), z = Math.round(cz + Math.cos(a) * rr);
      O.set(x, SEA + i - 1, z, B.Cobble);
      for (let y = SEA + i; y < SEA + i + 3; y++) O.set(x, y, z, B.Air);
    }
    // The top: the rose's four points, a stone at each, and the hollow under its middle where the cache is
    for (let dx = -R + 1; dx <= R - 1; dx++) for (let dz = -R + 1; dz <= R - 1; dz++) if (Math.hypot(dx, dz) <= R - 1) O.set(cx + dx, TOP - 1, cz + dz, Math.abs(dx) === Math.abs(dz) || !dx || !dz ? B.Blackstone : B.Stone);
    for (const [dx, dz] of [[0, -3], [3, 0], [0, 3], [-3, 0]] as const) O.set(cx + dx, TOP - 1, cz + dz, B.CarvedStone);
  }

  /** Hale's Fold: a shepherds' bothy and a drystone sheepfold on the ridge above Kelderby. */
  function buildBothy(s: Site, base: number) {
    const cx = 376, cz = 1380;
    house(s, cx - 3, cz - 6, 6, 5, 1, base, 'slate', 's', { wall: B.Cobble, chimney: false });
    // The fold: a ring of drystone wall, coursed rough stone with a coping of stones on edge, open
    // to the west with a hurdle for a gate, and a creep hole low in the east side for the lambs.
    const fx = cx + 13, fz = cz + 1;
    const ring = new Set<string>();
    for (let a = 0; a < 96; a++) {
      const t = (a / 96) * Math.PI * 2;
      if (Math.cos(t) < -0.92) continue; // the gate
      const x = Math.round(fx + Math.cos(t) * 6.5), z = Math.round(fz + Math.sin(t) * 6.5);
      if (ring.has(x + ',' + z)) continue;
      ring.add(x + ',' + z);
      const creep = x === fx + 6 || x === fx + 7 ? Math.abs(z - fz) === 0 : false;
      for (let y = heightAt(x, z) - 1; y < base + 2; y++) {
        if (creep && y === base) { O.set(x, y, z, B.Air); continue; }
        O.set(x, y, z, y < base ? B.Cobble : hash2(x, y * 3 + z, 76) < 0.3 ? B.MossyCobble : hash2(x, z + y, 77) < 0.2 ? B.Stone : B.Cobble);
      }
      O.set(x, base + 2, z, (x + z) % 2 === 0 ? B.StoneBrick : B.Stone); // the coping
      if (creep) O.set(x, base + 1, z, B.StoneBrick); // lintel over the creep
    }
    s.props.push({ t: 'furn', item: 'hurdle', x: fx - 6.2, y: base, z: fz + 1.6, ry: Math.PI / 2 - 0.5 });
    // Inside: a hay rack, a water trough, hay on the ground
    s.props.push({ t: 'furn', item: 'hayrack', x: fx + 1.5, y: base, z: fz - 2.5, ry: 0 });
    for (const [bx, bz] of [[fx + 1, fz - 3], [fx + 2, fz - 3]]) block2(bx, bz, base);
    s.props.push({ t: 'barrel', x: fx + 3.5, y: base, z: fz + 2.5 }, { t: 'barrel', x: fx + 4.3, y: base, z: fz + 2.1 });
    for (const [hx, hz] of [[fx - 1, fz + 2], [fx + 3, fz - 1]]) O.set(hx, base - 1, hz, B.Hay);
    // Field walls running off along the ridge from the fold
    drystone(fx + 5, fz - 5, fx + 18, fz - 12);
    drystone(fx + 6, fz + 4, fx + 19, fz + 9);
    drystone(cx - 4, cz - 7, cx - 14, cz - 13);
    // A peat stack against the bothy's west gable: cut turves in neat courses under a slate cap
    for (let y = 0; y < 3; y++) for (let k = 0; k < 4 - (y === 2 ? 1 : 0); k++) for (const w of [0, 1]) O.set(cx - 5 - w, base + y, cz - 6 + k, y % 2 ? B.Loam : B.Dirt);
    for (let k = 0; k < 3; k++) for (const w of [0, 1]) O.set(cx - 5 - w, base + 3, cz - 6 + k, k % 2 ? B.Stone : B.StoneBrick);
    // By the door: the fire Bryn kept, a bench, a water butt and rope, the lantern Ilse watched for
    s.props.push({ t: 'firepit', x: cx + 0.5, y: base, z: cz + 4.5 }, { t: 'crate', x: cx - 4, y: base, z: cz + 2 }, { t: 'lantern', x: cx + 2.5, y: base, z: cz + 1.5 });
    s.props.push({ t: 'bench', x: cx + 3.6, y: base, z: cz + 4.5, ry: Math.PI / 2 });
    s.props.push({ t: 'barrel', x: cx - 2.2, y: base, z: cz + 0.6 }, { t: 'furn', item: 'coil', x: cx - 3.2, y: base, z: cz + 0.8 });
    rect(s, cx - 15, cz - 14, fx + 20, fz + 10);
  }

  // ---------------------------------------------------------------- Settlement detail
  /** A two-high barrier block under a prop that shouldn't be walked through. */
  function block2(x: number, z: number, y?: number) { const g = y ?? heightAt(x, z); O.set(x, g, z, B.Barrier); O.set(x, g + 1, z, B.Barrier); }
  /** An open-sided shelter: timber posts at the corners (and along long sides) under a gable roof. */
  function shelter(s: Site, x0: number, z0: number, w: number, d: number, base: number, roof: PropDesc['mat'], h = 4) {
    for (let x = x0; x < x0 + w; x++) for (let z = z0; z < z0 + d; z++) { foundation(x, z, base, B.Cobble); O.set(x, base - 1, z, hash2(x, z, 180) < 0.5 ? B.Gravel : B.Path); clearUp(x, z, base, base + h + 6); }
    const posts: [number, number][] = [];
    for (let x = x0; x < x0 + w; x += Math.max(1, Math.min(4, w - 1))) posts.push([x, z0], [x, z0 + d - 1]);
    posts.push([x0 + w - 1, z0], [x0 + w - 1, z0 + d - 1]);
    for (const [px, pz] of posts) for (let y = base; y < base + h; y++) O.set(px, y, pz, B.Timber);
    for (let x = x0; x < x0 + w; x++) for (const z of [z0, z0 + d - 1]) O.set(x, base + h - 1, z, B.DarkPlanks);
    const alongX = w >= d;
    s.props.push({ t: 'roof', x: x0 + w / 2, y: base + h, z: z0 + d / 2, len: alongX ? w : d, span: alongX ? d : w, rise: roofRise(alongX ? d : w), ry: alongX ? 0 : Math.PI / 2, mat: roof, open: true });
    rect(s, x0 - 1, z0 - 1, x0 + w, z0 + d);
  }
  /** A stack of cut logs, ends out. */
  function logStack(x0: number, z0: number, len: number, rows: number, alongX: boolean) {
    for (let r = 0; r < rows; r++) for (let i = 0; i < len - r; i++) for (const k of [0, 1]) {
      const x = alongX ? x0 + i : x0 + k, z = alongX ? z0 + k : z0 + i;
      O.set(x, heightAt(x0, z0) + r, z, B.OakLog);
    }
  }
  function haystack(x: number, z: number, h = 3) {
    for (let y = 0; y < h; y++) for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (y < h - 1 || (dx === 0 && dz === 0)) O.set(x + dx, heightAt(x, z) + y, z + dz, B.Hay);
  }
  function oreHeap(x: number, z: number, ore: number) {
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
      const h = 2 - Math.round(Math.hypot(dx, dz) * 0.8);
      for (let y = 0; y < h; y++) O.set(x + dx, heightAt(x + dx, z + dz) + y, z + dz, hash2(dx + y, dz, 181) < 0.55 ? ore : B.Gravel);
    }
  }
  /** A drystone wall along a line, one or two blocks high. */
  function drystone(x0: number, z0: number, x1: number, z1: number, gaps: [number, number][] = []) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n), z = Math.round(z0 + ((z1 - z0) * i) / n);
      if (gaps.some(([gx, gz]) => Math.abs(gx - x) + Math.abs(gz - z) <= 1)) continue;
      const g = heightAt(x, z);
      O.set(x, g, z, B.Cobble);
      O.set(x, g + 1, z, hash2(x, z, 182) < 0.4 ? B.MossyCobble : B.Cobble);
    }
  }

  /** Cotter's End and Kelderby: yards, carts, sheds, pens and gardens round the houses. */
  function hamletExtras(s: Site, base: number, x: number, z: number, roof: PropDesc['mat']) {
    if (x === 486 && z === 252) {
      // The carters' hamlet: a yard round the well, carts everywhere, Garth's wheel shed, a paddock, gardens
      pave(x - 5, z - 4, x + 5, z + 4, base, 'yard');
      for (const [bx, bz] of [[x, z], [x + 1, z], [x, z + 1], [x + 1, z + 1]]) block2(bx, bz);
      for (const [cx2, cz2, ry] of [[x + 9, z - 3, 0.3], [x - 7, z + 3, -0.4], [x + 3, z + 11, 1.4], [x + 14, z + 11, 2.0]] as const) s.props.push({ t: 'cart', x: cx2 + 0.5, y: heightAt(cx2, cz2), z: cz2 + 0.5, ry });
      shelter(s, x + 14, z, 6, 5, heightAt(x + 16, z + 2), 'thatch');
      s.props.push({ t: 'desk', x: x + 16.5, y: heightAt(x + 16, z + 2), z: z + 2.5, ry: 0 }, { t: 'crate', x: x + 18.4, y: heightAt(x + 18, z + 3), z: z + 3.2 }, { t: 'barrel', x: x + 15, y: heightAt(x + 15, z + 3), z: z + 3.4 });
      logStack(x + 14, z + 6, 5, 2, true);
      // The paddock, west of the houses, with a trough
      fence(s, x - 32, z - 22, x - 20, z - 22); fence(s, x - 32, z - 10, x - 28, z - 10); fence(s, x - 26, z - 10, x - 20, z - 10);
      fence(s, x - 32, z - 22, x - 32, z - 10); fence(s, x - 20, z - 22, x - 20, z - 10);
      s.props.push({ t: 'barrel', x: x - 23.5, y: heightAt(x - 24, z - 16), z: z - 15.5 }, { t: 'barrel', x: x - 22.7, y: heightAt(x - 23, z - 16), z: z - 15.6 });
      haystack(x - 30, z - 20); haystack(x + 15, z - 9, 2);
      // Kitchen gardens behind the two north houses
      for (const [gx, gz] of [[x + 3, z - 19], [x - 13, z - 17]]) {
        for (let zz = gz + 1; zz < gz + 4; zz++) for (let xx = gx + 1; xx < gx + 8; xx++) { O.set(xx, heightAt(xx, zz) - 1, zz, (zz - gz) % 2 ? B.Farmland : B.Dirt); clearUp(xx, zz, heightAt(xx, zz), heightAt(xx, zz) + 5); }
        fence(s, gx, gz, gx + 8, gz); fence(s, gx, gz, gx, gz + 4); fence(s, gx + 8, gz, gx + 8, gz + 4);
      }
      s.props.push({ t: 'sign', x: x - 6.5, y: heightAt(x - 7, z + 15), z: z + 15.5, ry: 0, text: 'Cotter\'s End' });
      s.props.push({ t: 'lantern', x: x - 4.5, y: heightAt(x - 5, z - 5), z: z - 4.5 }, { t: 'lantern', x: x + 12.5, y: heightAt(x + 12, z + 5), z: z + 5.5, ry: Math.PI });
      rect(s, x - 34, z - 24, x + 22, z + 18);
    } else if (roof === 'slate') {
      // A high hamlet: drystone walls, a sheepfold, a stone byre, peat stacked by the doors, a sledge
      pave(x - 4, z - 3, x + 4, z + 3, base, 'yard');
      for (const [bx, bz] of [[x, z], [x + 1, z], [x, z + 1], [x + 1, z + 1]]) block2(bx, bz);
      const fx = x + 16, fz = z - 1;
      drystone(fx - 5, fz - 5, fx + 5, fz - 5); drystone(fx - 5, fz + 5, fx + 5, fz + 5);
      drystone(fx + 5, fz - 5, fx + 5, fz + 5); drystone(fx - 5, fz - 5, fx - 5, fz + 5, [[fx - 5, fz]]);
      haystack(fx + 2, fz - 2, 2);
      house(s, x + 11, z - 16, 6, 5, 1, heightAt(x + 13, z - 14), 'slate', 's', { wall: B.StoneBrick, role: 'store', chimney: false });
      for (const [px, pz] of [[x - 12, z - 4], [x + 3, z - 5]]) for (let y = 0; y < 2; y++) for (let k = 0; k < 2; k++) O.set(px + k, heightAt(px, pz) + y, pz, B.Loam);
      s.props.push({ t: 'cart', x: x + 9.5, y: heightAt(x + 9, z + 3), z: z + 3.5, ry: 0.4 }, { t: 'lantern', x: x - 3.5, y: heightAt(x - 4, z + 4), z: z + 4.5 });
      drystone(x - 20, z + 14, x + 4, z + 14, [[x - 6, z + 14]]);
      rect(s, x - 22, z - 20, x + 24, z + 16);
    }
  }

  /** The Waystation: a stable and paddock, a yard with tables outside the inn, a well, company carts. */
  function waystationExtras(s: Site, base: number) {
    pave(696, 569, 725, 581, base, 'yard');
    shelter(s, 686, 559, 10, 8, base, 'thatch');
    for (const [hx, hz] of [[687, 560], [693, 564]]) haystack(hx, hz, 2);
    s.props.push({ t: 'barrel', x: 690.5, y: base, z: 565.5 }, { t: 'barrel', x: 691.4, y: base, z: 565.8 }, { t: 'cart', x: 689.5, y: base, z: 572.5, ry: 1.2 });
    fence(s, 684, 583, 698, 583); fence(s, 684, 571, 684, 583); fence(s, 698, 576, 698, 583); fence(s, 684, 571, 690, 571);
    // Tables outside the door, for travellers waiting on the Post
    for (const tx of [716, 720]) {
      s.props.push({ t: 'furn', item: 'table', x: tx + 0.5, y: base, z: 578.5, ry: Math.PI / 2 });
      s.props.push({ t: 'bench', x: tx - 0.6, y: base, z: 578.5, ry: Math.PI / 2 }, { t: 'bench', x: tx + 1.6, y: base, z: 578.5, ry: Math.PI / 2 });
      for (const dz of [578, 579]) block2(tx, dz, base);
    }
    s.props.push({ t: 'well', x: 713.5, y: base, z: 565.5 });
    for (const [bx, bz] of [[712, 564], [713, 564], [712, 565], [713, 565]]) block2(bx, bz, base);
    s.props.push({ t: 'cart', x: 730.5, y: base, z: 578, ry: 0.2 }, { t: 'cart', x: 734, y: base, z: 572.5, ry: -0.3 });
    logStack(724, 560, 5, 2, true);
    s.props.push({ t: 'lantern', x: 697.5, y: base, z: 579.5 }, { t: 'lantern', x: 723.5, y: base, z: 580.5, ry: Math.PI });
    rect(s, 682, 556, 738, 586);
  }

  /** Fellers' Camp: a cookhouse lean-to, log stacks, stumps of felled trees, sawhorses and a loaded cart. */
  /**
   * Jethro Bevin's charcoal clamp, east of the Colliers' Clearing (data/content/hagwormColliers.ts): a long turfed mound
   * smoking from its vents, his turf hut, the cordwood waiting for the next burn, and the bank he cuts turves from.
   */
  function buildCollierClamp(s: Site, base: number) {
    const x = Math.round(s.x), z = Math.round(s.z);
    for (let dx = -5; dx <= 5; dx++) for (let dz = -4; dz <= 4; dz++) {
      const d = Math.hypot(dx / 5.2, dz / 3.9);
      if (d > 1) continue;
      const h = d < 0.4 ? 3 : d < 0.75 ? 2 : 1;
      for (let y = 0; y < h; y++) O.set(x + dx, base + y, z + dz, y === h - 1 ? (hash2(x + dx, z + dz, 61) < 0.35 ? B.Grass : B.Dirt) : B.Dirt);
    }
    for (const [sx, sz, sy] of [[-2, -1, 3], [1, 1, 3], [3, -1, 2], [-1, 2, 2], [4, 1, 1]]) s.props.push({ t: 'smoke', x: x + sx + 0.5, y: base + sy + 0.2, z: z + sz + 0.5 });
    s.props.push({ t: 'tent', x: x - 7.5, y: base, z: z + 5.5, ry: 0.6, color: '#5a4a32' }); // the turf hut he sleeps in, when he sleeps
    s.props.push({ t: 'woodpile', x: x + 7.5, y: base, z: z + 6.2, ry: 0, len: 3 }, { t: 'woodpile', x: x + 7.5, y: base, z: z + 7.6, ry: 0, len: 3 });
    s.props.push({ t: 'barrel', x: x - 5.2, y: base, z: z + 6.8 }, { t: 'crate', x: x - 6.4, y: base, z: z + 2.2 });
    // the turf bank, cut back in steps
    for (let dx = 0; dx < 4; dx++) for (let y = 0; y < (dx < 2 ? 2 : 1); y++) O.set(x + 7 + dx, base + y, z - 6, y === (dx < 2 ? 1 : 0) ? B.Grass : B.Dirt);
    rect(s, x - 10, z - 8, x + 11, z + 9);
  }

  /**
   * Pellow's Barrow on Tolmen Moor: a round mound in a kerb of moor-stones, turfed over, with a trench the schoolmaster's
   * children cut into its east side, spoil heaped beside it, and the dark of the chamber at the end of it.
   */
  function buildPellow(s: Site) {
    const bx = 304, bz = 3012, r = 6, g = heightAt(bx, bz);
    for (let dz = -r - 1; dz <= r + 1; dz++) for (let dx = -r - 1; dx <= r + 1; dx++) {
      const d = Math.hypot(dx, dz);
      if (d > r + 0.5) continue;
      const h = Math.max(1, Math.round(Math.sqrt(Math.max(0, r * r - d * d)) * 0.55));
      const x = bx + dx, z = bz + dz;
      for (let y = heightAt(x, z) - 1; y < g + h; y++) O.set(x, y, z, y === g + h - 1 ? B.Grass : B.Dirt);
      if (d > r - 0.5 && Math.round(Math.atan2(dz, dx) * 4) % 2 === 0) O.set(x, g, z, B.MossyStone);
    }
    // the children's trench, in from the east, to the chamber's capstone
    for (let dx = 1; dx <= r + 1; dx++) for (const dz of [-1, 0, 1]) { const x = bx + dx, z = bz + dz; clearUp(x, z, g, g + 5); O.set(x, g - 1, z, B.Dirt); }
    for (const dz of [-1, 0, 1]) { O.set(bx, g, bz + dz, B.MossyStone); O.set(bx, g + 1, bz + dz, B.MossyStone); }
    O.set(bx + 1, g + 2, bz, B.MossyStone); // the capstone's lip
    for (let i = 0; i < 5; i++) { const hx = bx + r + 3 + (i % 2), hz = bz - 3 + i; O.set(hx, heightAt(hx, hz), hz, B.Dirt); }
    rect(s, bx - r - 2, bz - r - 2, bx + r + 6, bz + r + 2);
  }

  function fellersExtras(s: Site) {
    const x = 446, z = 520, base = heightAt(x, z);
    shelter(s, x - 9, z + 9, 5, 4, heightAt(x - 7, z + 10), 'thatch', 3);
    s.props.push({ t: 'furn', item: 'table', x: x - 6.5, y: heightAt(x - 7, z + 10), z: z + 10.5, ry: 0 }, { t: 'barrel', x: x - 8.2, y: heightAt(x - 8, z + 11), z: z + 11 }, { t: 'crate', x: x - 4.8, y: heightAt(x - 5, z + 11), z: z + 11.2 });
    for (const [bx, bz] of [[x - 7, z + 10], [x - 6, z + 10]]) block2(bx, bz);
    logStack(x + 10, z - 6, 7, 3, true);
    logStack(x + 12, z + 4, 5, 2, false);
    for (let i = 0; i < 14; i++) {
      const a = hash2(i, x, 183) * Math.PI * 2, r = 14 + hash2(i, z, 184) * 10;
      const px = Math.round(x + Math.cos(a) * r), pz = Math.round(z + Math.sin(a) * r);
      O.set(px, heightAt(px, pz), pz, B.OakLog);
    }
    s.props.push({ t: 'cart', x: x + 4, y: base, z: z - 9, ry: 0.4 }, { t: 'bench', x: x + 8, y: base, z: z + 9, ry: 0.3 }, { t: 'bench', x: x + 9.5, y: base, z: z + 11, ry: 0.3 });
    s.props.push({ t: 'tent', x: x - 15, y: heightAt(x - 15, z - 4), z: z - 4, ry: 1.2, color: '#5a6a3a' }, { t: 'lantern', x: x + 2.5, y: base, z: z - 4.5 });
    rect(s, x - 26, z - 26, x + 26, z + 26);
  }

  /** Wynn Carrow's camp beside the arches: eleven years of it. */
  function mossgateCamp(s: Site, base: number) {
    const x = 190, z = 852;
    pave(x - 3, z - 2, x + 6, z + 5, heightAt(x, z), 'yard');
    s.props.push({ t: 'tent', x: x, y: heightAt(x, z), z: z, ry: 0.2, color: '#6a5a3a' });
    shelter(s, x + 3, z - 2, 4, 4, heightAt(x + 4, z), 'thatch', 3);
    const b2 = heightAt(x + 4, z);
    s.props.push({ t: 'furn', item: 'shelves', x: x + 5, y: b2, z: z - 1.4, ry: 0 }, { t: 'desk', x: x + 4.5, y: b2, z: z + 0.6, ry: 0 }, { t: 'crate', x: x + 6.3, y: b2, z: z + 0.8 });
    block2(x + 4, z, b2); block2(x + 5, z, b2);
    s.props.push({ t: 'firepit', x: x + 1.5, y: heightAt(x + 1, z + 4), z: z + 4.5 }, { t: 'bench', x: x + 4, y: heightAt(x + 4, z + 4), z: z + 4.5, ry: Math.PI / 2 });
    block2(x + 1, z + 4); block2(x + 2, z + 4);
    s.props.push({ t: 'fence', x: x - 2, y: heightAt(x - 2, z + 3), z: z + 3, len: 3, ry: Math.PI / 2 });
    block2(x - 2, z + 2); block2(x - 2, z + 3); block2(x - 2, z + 4);
    rect(s, x - 5, z - 4, x + 9, z + 7);
    void base;
  }

  /** Gullmouth: net racks along the shore, boats drawn up, fish crates, lamps up the street. */
  function gullmouthExtras(s: Site, base: number, coast: number) {
    const z = 600;
    // Nets drying on racks along the quay
    for (const rz of [588, 614]) s.props.push({ t: 'netRack', x: coast - 7, y: base, z: rz + 0.5, len: 6, ry: 0 }, { t: 'lobsterPots', x: coast - 2.5, y: base, z: rz + 1.6, ry: 0.4 });
    for (let i = 0; i < 5; i++) s.props.push({ t: 'crate', x: coast - 13 + (i % 3) * 0.75, y: base + (i > 2 ? 0.6 : 0), z: z - 8 + (i % 2) * 0.5 });
    s.props.push({ t: 'barrel', x: coast - 15, y: base, z: z + 8.5 }, { t: 'barrel', x: coast - 15.9, y: base, z: z + 9 });
    for (let x = coast - 56; x < coast - 14; x += 12) s.props.push({ t: 'lantern', x: Math.floor(x) + 0.5, y: base, z: z - 4.6, ry: 0 });
    daveShed(s);
    void base;
  }

  /**
   * Fisherman Dave's net shed (owner 2026-11-12: "he says in his house but he's outside"), where his story finds
   * him drinking among nets nobody has mended: a lean board shed on the bank above the south quay, its door on
   * the lane to the north, Dave on a stool inside (data/companions.ts, his home), the nets, pots and barrels of
   * a fisherman who stopped going out.
   */
  function daveShed(s: Site) {
    const x0 = 1768, z0 = 638, W = 7, D = 6, base = 25, X1 = x0 + W - 1, Z1 = z0 + D - 1, doorX = 1771;
    rect(s, x0 - 1, z0 - 2, X1 + 1, Z1 + 1);
    for (let x = x0; x <= X1; x++) for (let z = z0; z <= Z1; z++) {
      // a footing of rubble where the bank falls away, and the floor of boards
      for (let y = Math.min(heightAt(x, z), base) - 2; y < base - 1; y++) O.set(x, y, z, B.Cobble);
      O.set(x, base - 1, z, B.Planks);
      for (let y = base; y < base + 7; y++) O.set(x, y, z, B.Air);
      const edge = x === x0 || x === X1 || z === z0 || z === Z1, corner = (x === x0 || x === X1) && (z === z0 || z === Z1);
      if (!edge) continue;
      for (let y = base; y < base + 4; y++) O.set(x, y, z, corner ? B.OakLog : B.DarkPlanks);
    }
    // the doorway on the lane, three high; a window either side
    for (let y = base; y < base + 3; y++) O.set(doorX, y, z0, B.Air);
    s.props.push({ t: 'furn', item: 'doorOpen', swing: true, doorKind: 'cottage', x: doorX + 0.92, y: base, z: z0 + 1, ry: Math.PI });
    for (const [wx, wz] of [[x0, z0 + 3], [X1, z0 + 2], [x0 + 4, Z1]] as const) O.set(wx, base + 1, wz, B.Glass);
    // the step down to the lane
    for (let z = z0 - 2; z < z0; z++) { for (let y = heightAt(doorX, z) - 1; y < base - 1; y++) O.set(doorX, y, z, B.Cobble); for (let y = base - 1; y < base + 3; y++) O.set(doorX, y, z, B.Air); }
    s.props.push({ t: 'roof', x: x0 + W / 2, y: base + 4, z: z0 + D / 2, len: W, span: D, rise: roofRise(D), ry: 0, mat: 'slate' });
    // inside: the nets on their rack, pots, the barrels, a table with a candle, the stool
    s.props.push(
      { t: 'netRack', x: x0 + 3.5, y: base, z: Z1 - 0.3, len: 3, ry: 0 },
      { t: 'lobsterPots', x: x0 + 1.5, y: base, z: z0 + 1.6, ry: 0.5 },
      { t: 'barrel', x: x0 + 1.5, y: base, z: Z1 - 0.5 },
      { t: 'barrel', x: x0 + 1.5, y: base, z: Z1 - 1.5 },
      { t: 'crate', x: X1 - 0.5, y: base, z: z0 + 1.5 },
      { t: 'furn', item: 'table', x: X1 - 0.5, y: base, z: Z1 - 1.5, ry: Math.PI / 2 },
      { t: 'furn', item: 'candles', x: X1 - 0.5, y: base + 0.9, z: Z1 - 1.5 },
      { t: 'furn', item: 'stool', x: x0 + 4.5, y: base, z: z0 + 3.5, ry: 0 },
      { t: 'lantern', x: doorX - 0.6, y: base, z: z0 - 0.6, ry: 0 },
    );
  }

  /**
   * Gullmouth's upper town: the high street carried inland to a market square with its cross and
   * stalls, rows of houses either side and behind, a chapel and bell tower, warehouses on the quay
   * north and south of the jetties, a fish market, and a stone breakwater with a harbour light.
   */
  function gullmouthTown(s: Site, base: number, coast: number) {
    const z = 600, C = Math.floor(coast);
    rect(s, C - 140, z - 36, C - 60, z + 36);
    street(C - 134, z - 4, C - 61, z + 4);
    // The market square and its cross
    pave(C - 104, z - 16, C - 80, z + 16, base, 'flag');
    for (let y = base; y < base + 5; y++) O.set(C - 92, y, z, y < base + 1 ? B.StoneBrick : y < base + 4 ? B.Cobble : B.StoneBrick);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) O.set(C - 92 + dx, base, z + dz, B.StoneBrick);
    s.props.push({ t: 'glow', x: C - 91.5, y: base + 5.4, z: z + 0.5, r: 2.2 });
    const cols = ['#2f528f', '#a8382c', '#c8a03a', '#3f7a3a'];
    for (let i = 0; i < 3; i++) { s.props.push({ t: 'stall', x: C - 100 + i * 8, y: base, z: z - 11, ry: Math.PI, color: cols[i] }, { t: 'stall', x: C - 100 + i * 8, y: base, z: z + 11, ry: 0, color: cols[(i + 2) % 4] }); }
    s.props.push({ t: 'well', x: C - 84.5, y: base, z: z + 5.5 }, { t: 'notice', x: C - 99.5, y: base, z: z + 5.5, ry: Math.PI / 2 });
    // (owner 2026-11-07, "Gullmouth: still rough": the square was flags and six bare stalls) the stalls' goods beside
    // them, a fish stall on ice, benches round the cross, lamps at the corners, planters, a trough, bunting between the rows
    for (let i = 0; i < 3; i++) for (const [zz, side] of [[z - 11, -1], [z + 11, 1]] as const) {
      const sx = C - 100 + i * 8, k = i * 2 + (side > 0 ? 1 : 0);
      s.props.push({ t: k % 3 === 0 ? 'barrel' : 'crate', x: sx + 2.3, y: base, z: zz + side * 0.4, ry: k * 0.5 }, { t: 'crate', x: sx - 2.2, y: base, z: zz + side * 0.6, ry: -k * 0.3 });
      if (k === 1) s.props.push({ t: 'fishBox', x: sx - 0.6, y: base, z: zz - side * 1.6, ry: 0 }, { t: 'fishBox', x: sx + 0.6, y: base, z: zz - side * 1.6, ry: 0 });
    }
    for (const [dx, dz, ry] of [[-3, 0, Math.PI / 2], [3, 0, -Math.PI / 2], [0, -3, 0], [0, 3, Math.PI]] as const) s.props.push({ t: 'bench', x: C - 91.5 + dx, y: base, z: z + 0.5 + dz, ry, len: 1.8 });
    for (const [lx, lz] of [[C - 103.5, z - 15.5], [C - 80.5, z - 15.5], [C - 103.5, z + 16.5], [C - 80.5, z + 16.5]]) s.props.push({ t: 'lantern', x: lx, y: base, z: lz, ry: 0 });
    for (const [px, pz] of [[C - 103.5, z - 6.5], [C - 103.5, z + 7.5], [C - 80.5, z - 6.5], [C - 80.5, z + 7.5]]) s.props.push({ t: 'planter', x: px, y: base, z: pz, ry: 0, tint: Math.floor(hash2(px, pz, 3) * 3) });
    s.props.push({ t: 'trough', x: C - 99.5, y: base, z: z - 5.5, ry: Math.PI / 2 });
    for (const zz of [z - 7.5, z + 8.5]) s.props.push({ t: 'stringLights', x: C - 91.5, y: base + 4.2, z: zz, ry: 0, len: 22, h: 0.6 });
    // The drying green where the south lane ends under the hill (it was an empty lot): washing on the lines, a bench
    // against the end wall, the woodpile, a water butt, and a tub of flowers by the gate
    {
      const gx = C - 140, gz = z + 15, gy = Math.floor(heightAt(gx, gz)) + 1;
      if (Math.abs(gy - base) <= 1) s.props.push(
        { t: 'washLine', x: gx + 4.5, y: base, z: gz + 1.5, ry: 0, len: 6 }, { t: 'washLine', x: gx + 4.5, y: base, z: gz + 5.5, ry: 0, len: 6 },
        { t: 'bench', x: gx + 12.5, y: base, z: gz + 6.4, ry: Math.PI, len: 1.8 }, { t: 'woodpile', x: gx + 13.4, y: base, z: gz + 1.5, ry: Math.PI / 2, len: 2 },
        { t: 'barrel', x: gx + 11.4, y: base, z: gz + 0.8 }, { t: 'planter', x: gx + 9.5, y: base, z: gz + 7.4, ry: 0, tint: 1 });
    }
    for (const [bx, bz] of [[C - 85, z + 5], [C - 84, z + 5], [C - 85, z + 6], [C - 84, z + 6]]) block2(bx, bz, base);
    // Houses along the high street and a row behind each side
    const roofs: PropDesc['mat'][] = ['blue', 'slate', 'blue', 'red', 'slate'];
    const row = (x0: number, x1: number, zz: number, door: 'n' | 's') => {
      for (let x = x0; x + 7 <= x1; x += 9) {
        if (x + 8 > C - 106 && x < C - 78 && Math.abs(zz - z) < 20) continue; // the square
        const h = hash2(x, zz, 85);
        house(s, x, zz, 7 + Math.floor(h * 2), 6, h < 0.5 ? 2 : 1, base, roofs[Math.floor(hash2(x, zz, 145) * roofs.length)], door, { wall: h < 0.5 ? B.Plaster : B.Planks, closed: h > 0.45, role: h < 0.15 ? 'shop' : h < 0.25 ? 'inn' : 'home' });
      }
    };
    row(C - 133, C - 63, z - 14, 's'); row(C - 133, C - 63, z + 8, 'n');
    row(C - 120, C - 63, z - 30, 's'); row(C - 120, C - 63, z + 24, 'n');
    for (const lz of [z - 22, z - 21, z + 18, z + 19]) for (let x = C - 134; x <= C - 62; x++) O.set(x, base - 1, lz, hash2(x, lz, 87) < 0.6 ? B.Path : B.Gravel);
    // The chapel, its door on the lane behind the north row, and its bell tower
    stoneHall(s, C - 140, z - 34, 11, 17, 8, base, 'e');
    s.props.push({ t: 'roof', x: C - 134.5, y: base + 8, z: z - 25.5, len: 17, span: 11, rise: roofRise(11), ry: Math.PI / 2, mat: 'slate' });
    tower(s, C - 142, z - 14, 5, 15, base, B.StoneBrick, { trim: B.Cobble });
    s.props.push({ t: 'cone', x: C - 141.5, y: base + 15, z: z - 13.5, r: 3.6, h: 6, mat: 'slate' });
    for (let zz = z - 30; zz < z - 18; zz += 2.5) s.props.push({ t: 'bench', x: C - 134.5, y: base, z: zz, ry: 0 });
    s.props.push({ t: 'furn', item: 'counter', x: C - 134.5, y: base, z: z - 32.2, ry: 0 }, { t: 'furn', item: 'lamp', x: C - 134.5, y: base + 7, z: z - 25.5, ry: 0 });
    // Warehouses on the quay, the fish market, lamps down to the water
    // ...open, each its own trade's store: crates and barrels round the walls (interiors.ts 'store'), and in
    // the middle what that store keeps: salt fish in boxes, rope on the beams, wine racked, wool in bales
    const stores: [number, number, string][] = [[C - 26, z - 38, 'Salt Store'], [C - 14, z - 38, 'Rope Loft'], [C - 26, z + 28, 'Wine Store'], [C - 14, z + 28, 'Wool Store']];
    for (const [wx, wz, name] of stores) {
      const south = wz < z, fz = south ? wz + 8.6 : wz - 0.6;
      house(s, wx, wz, 10, 8, 2, base, 'slate', south ? 's' : 'n', { wall: B.Planks, role: 'store', chimney: false, signs: false });
      s.props.push({ t: 'sign', x: wx + 2.5, y: base, z: fz, ry: south ? 0 : Math.PI, text: name }, { t: 'lantern', x: wx + 7.5, y: base, z: fz });
      // (the back half, either side of the aisle from the door; the keeper's desk is in the front half)
      const L = wx + 2.2, Rx = wx + 7.4, z1 = south ? wz + 2.5 : wz + 4.5, z2 = z1 + 1, zr = south ? wz + 3 : wz + 5;
      if (name === 'Salt Store') {
        s.props.push({ t: 'fishBox', x: L, y: base, z: z1, ry: 0 }, { t: 'fishBox', x: L, y: base, z: z2, ry: 0 }, { t: 'fishBox', x: L, y: base + 0.5, z: z1 + 0.5, ry: 0.2 });
        for (const zz of [z1, z2]) s.props.push({ t: 'barrel', x: Rx, y: base, z: zz });
      } else if (name === 'Rope Loft') {
        for (const zz of [wz + 2.5, wz + 5.5]) s.props.push({ t: 'rope', x: wx + 1.4, y: base + 3.6, z: zz, ry: Math.PI / 2, len: 7.2, h: 0.7, r: 0.07 } as PropDesc);
        for (const [xx, zz] of [[L, z1], [L, z2], [Rx, z1]]) s.props.push({ t: 'furn', item: 'chest', x: xx, y: base, z: zz, ry: 0 });
      } else if (name === 'Wine Store') {
        s.props.push({ t: 'barrelRack', x: L, y: base, z: zr, ry: Math.PI / 2, len: 2.5 }, { t: 'barrelRack', x: Rx, y: base, z: zr, ry: Math.PI / 2, len: 2.5 });
      } else {
        for (const [xx, zz, k] of [[L, z1, 0], [L, z2, 1], [L, z1 + 0.5, 2], [Rx, z1, 3], [Rx, z2, 4]] as const) s.props.push({ t: 'crate', x: xx, y: base + (k === 2 ? 0.9 : 0), z: zz, ry: k * 0.4 });
      }
      // a tally desk inside the door, for whoever keeps the store
      s.props.push({ t: 'furn', item: 'desk', x: wx + 3.5, y: base, z: south ? wz + 5.4 : wz + 2.6, ry: south ? Math.PI : 0 });
    }
    shelter(s, C - 46, z + 22, 14, 8, base, 'blue', 4);
    for (let i = 0; i < 6; i++) s.props.push({ t: i % 2 ? 'barrel' : 'crate', x: C - 44 + i * 2.1, y: base, z: z + 26 });
    for (let x = C - 130; x < C - 62; x += 13) s.props.push({ t: 'lantern', x: x + 0.5, y: base, z: z - 4.6, ry: 0 }, { t: 'lantern', x: x + 6.5, y: base, z: z + 4.6, ry: Math.PI });
    // The breakwater: a stone arm out into the bay, a light at its end
    let last: [number, number] = [C, z - 44];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60, bx = Math.round(C + 2 + t * 46), bz = Math.round(z - 46 + t * t * 20);
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        const x = bx + dx, zz = bz + dz;
        for (let y = Math.min(heightAt(x, zz), SEA) - 1; y <= SEA + 1; y++) O.set(x, y, zz, y === SEA + 1 ? (hash2(x, zz, 89) < 0.3 ? B.MossyCobble : B.Cobble) : B.StoneBrick);
      }
      last = [bx, bz];
    }
    for (let y = SEA + 2; y < SEA + 6; y++) for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) O.set(last[0] + dx, y, last[1] + dz, y === SEA + 5 ? B.Window : B.StoneBrick);
    s.props.push({ t: 'glow', x: last[0] + 1, y: SEA + 6.6, z: last[1] + 1, r: 5, color: '#ffd890' }, { t: 'smoke', x: last[0] + 1, y: SEA + 7, z: last[1] + 1 });
    s.props.push({ t: 'sign', x: C - 128.5, y: base, z: z + 5.5, ry: 0, text: 'Gullmouth' });
  }

  /**
   * Gullmouth as the Fleet Coast's trading port: a merchant ship at the north jetty (her deck
   * walkable, a plank to it), another at anchor inside the breakwater, the shipyard up the shore with
   * a hull on the slip, the merchants' quarter at the west gate on the Ansbury road, and on the high
   * ground to the south two terraces of houses climbing to the castle on the cliff, the harbour wall
   * running round to it. The ferry to the Mewstones berths at the south jetty (see GameWorld).
   */
  function gullmouthHarbour(s: Site, base: number, coast: number) {
    const C = Math.floor(coast);
    const wall = (x: number, z: number, y0: number, h: number, crenel = true) => {
      for (let y = Math.min(heightAt(x, z), y0) - 1; y < y0 + h; y++) O.set(x, y, z, y === y0 + h - 1 && (x + z) % 7 === 0 ? B.MossyCobble : B.StoneBrick);
      clearUp(x, z, y0 + h, y0 + h + 6);
      if (crenel && (x + z) % 2 === 0) O.set(x, y0 + h, z, B.StoneBrick);
    };
    // Steps up along z from (x0..x1, za, ya) to zb at yb, a rise every so often
    const stairs = (x0: number, x1: number, za: number, zb: number, ya: number, yb: number) => {
      for (let z = za; z <= zb; z++) {
        const y = ya + Math.round(((z - za) * (yb - ya)) / (zb - za));
        for (let x = x0; x <= x1; x++) { foundation(x, z, y, B.StoneBrick); O.set(x, y - 1, z, B.StoneBrick); clearUp(x, z, y, y + 8); }
      }
      streetHook?.(x0, za, x1, zb, 'street');
    };

    // ---- The quay first: everything afloat berths off its face
    const face = quay(s, base, C);
    /** How far a hull reaches along x from its middle, lying at ry. */
    const reach = (d: PropDesc) => {
      if (d.t === 'boat') return 2.4;
      const S = SHIPS[(d.ship ?? 'carrack') as ShipKind], c = Math.abs(Math.cos(d.ry ?? 0)), sn = Math.abs(Math.sin(d.ry ?? 0));
      return (S.len / 2) * c + (S.beam / 2) * sn;
    };
    // ---- Ships: a merchantman at the north jetty (her hull solid and her deck walkable: propCollision)
    const D = SEA + 2; // deck height
    const merchant: PropDesc = { t: 'ship', ship: 'carrack', x: 0, y: SEA - 0.14, deck: D, z: 594.5, ry: 0, sails: 'furled', color: '#7a2a1e' };
    merchant.x = Math.ceil(face(594) + 1.5 + reach(merchant));
    s.props.push(merchant);
    const MX = Math.floor(merchant.x);
    for (let x = MX - 7; x <= MX + 7; x++) for (let z = 593; z <= 596; z++) clearUp(x, z, SEA + 2, SEA + 6);
    for (const x of [MX - 1, MX]) O.set(x, SEA + 1, 597, B.Planks); // the gangplank, a step down from the jetty
    gullmouthLife(s, base, C);
    // Fishing smacks tied up along the south side of the south jetty, their nets over the rail
    s.props.push({ t: 'ship', ship: 'smack', x: C + 16, y: SEA - 0.14, z: 612.2, ry: Math.PI, sails: 'furled', color: '#2f528f' }, { t: 'ship', ship: 'smack', x: C + 27, y: SEA - 0.14, z: 612.6, ry: Math.PI - 0.08, sails: 'set', color: '#7a2a1e', sail: '#9a5a34' });
    s.props.push({ t: 'ship', ship: 'galleon', x: C + 30, y: SEA - 0.14, z: 580, ry: 0.15, sails: 'furled', color: '#2f528f' }); // the Charter's galleon at anchor inside the breakwater, clear of the ferry's course
    // Nothing afloat lies in the quay's stones: the smacks, the galleon and the rowing boats tied up at the
    // jetties all lie at least a block and a half off the face (the quay was built out over the beach after
    // they were first moored)
    for (const d of s.props) if ((d.t === 'ship' || d.t === 'boat') && d !== merchant && d.z >= 556 && d.z <= 644) {
      const need = face(Math.round(d.z)) + 1.5 + reach(d);
      if (d.x < need) d.x = Math.ceil(need * 2) / 2;
    }
    // ...and hulls pushed out along one berth don't end up in each other: each keeps a block from the one inshore of it
    const afloat = s.props.filter((d) => (d.t === 'ship' || d.t === 'boat') && d.z >= 556 && d.z <= 644).sort((a, b) => a.x - b.x);
    for (let i = 1; i < afloat.length; i++) for (let j = 0; j < i; j++) {
      const a = afloat[j], b = afloat[i];
      if (Math.abs(a.z - b.z) > 3.5) continue;
      const need = a.x + reach(a) + reach(b) + 1;
      if (b.x < need) b.x = Math.ceil(need * 2) / 2;
    }

    // ---- The shipyard, up the shore to the north: a slipway into the water and a hull on it
    const yg = Math.round(heightAt(C - 6, 524));
    rect(s, C - 18, 508, C + 26, 542);
    for (let z = 527; z <= 535; z++) for (let x = C - 10; x <= C + 24; x++) {
      const g = Math.max(Math.min(heightAt(x, z), yg), SEA);
      O.set(x, g - 1, z, z === 527 || z === 535 ? B.Timber : B.Planks);
      clearUp(x, z, g, g + 16);
    }
    // She stands on the stocks, not in the boards: her keel on a row of keel blocks, timber shores
    // either side, her deck four blocks up (her hull is solid to it: propCollision)
    const SD = yg + 4;
    s.props.push({ t: 'ship', ship: 'carrack', x: C + 6, y: yg, deck: SD, z: 531, ry: 0, sails: 'bare', color: '#5a6a3a' });
    const slip = (x: number) => Math.max(Math.min(heightAt(x, 531), yg), SEA);
    for (let x = C - 2; x <= C + 14; x++) for (let y = slip(x); y <= yg; y++) O.set(x, y, 531, B.Timber);
    for (const x of [C - 1, C + 3, C + 7, C + 11]) for (const z of [528, 534]) for (let y = slip(x); y <= yg + 1; y++) O.set(x, y, z, B.Timber);
    // Scaffold either side of her: posts, a plank walk at her deck, and steps up to it at the land end
    for (const z of [526, 536]) {
      for (let x = C - 2; x <= C + 14; x++) { for (let y = slip(x); y < SD - 1; y++) if ((x - C + 2) % 4 === 0) O.set(x, y, z, B.Timber); O.set(x, SD - 1, z, B.Planks); clearUp(x, z, SD, SD + 4); }
      for (let i = 1; i <= 3; i++) { const x = C - 2 - i; for (let y = Math.min(heightAt(x, z), yg) - 1; y < SD - 1 - i; y++) O.set(x, y, z, B.Timber); O.set(x, SD - 1 - i, z, B.Planks); clearUp(x, z, SD - i, SD + 3); }
    }
    shelter(s, C - 18, 512, 12, 8, yg, 'slate', 4);
    logStack(C - 16, 522, 6, 2, true);
    s.props.push({ t: 'crate', x: C - 13.5, y: yg, z: 538 }, { t: 'crate', x: C - 12.7, y: yg, z: 538.4 }, { t: 'barrel', x: C - 9.5, y: yg, z: 539 }, { t: 'desk', x: C - 12, y: yg, z: 514.5, ry: Math.PI });
    s.props.push({ t: 'lantern', x: C - 4.5, y: yg, z: 538.5 }, { t: 'lantern', x: C + 15.5, y: yg, z: 538.5 });
    street(C - 6, 539, C - 2, 560);

    // ---- The merchants' quarter at the west gate, on the road in from Ansbury
    const bm = Math.round(heightAt(1616, 596));
    rect(s, 1584, 556, 1640, 626);
    // The gate: two towers either side of the road, an arch between, a stretch of wall each way
    tower(s, 1592, 581, 5, 10, bm, B.StoneBrick, { crenel: true });
    tower(s, 1592, 601, 5, 10, bm, B.StoneBrick, { crenel: true });
    for (let z = 584; z <= 598; z++) for (let x = 1591; x <= 1593; x++) { O.set(x, bm + 6, z, B.StoneBrick); O.set(x, bm + 7, z, (x + z) % 2 ? B.StoneBrick : B.Air); }
    for (let z = 562; z <= 578; z++) for (const x of [1592, 1593]) wall(x, z, bm, 6);
    for (let z = 604; z <= 620; z++) for (const x of [1592, 1593]) wall(x, z, bm, 6);
    // Counting houses north of the road, their yard paved to it; the Merchants' Hall and a bonded warehouse south of it
    pave(1597, 581, 1638, 587, bm, 'flag');
    const roofs: PropDesc['mat'][] = ['slate', 'blue', 'slate', 'red'];
    [1598, 1608, 1618, 1628].forEach((x, i) => house(s, x, 574, 8, 7, 2, bm, roofs[i], 's', { wall: i % 2 ? B.Plaster : B.StoneBrick, role: i === 1 ? 'office' : 'shop' }));
    stoneHall(s, 1604, 606, 14, 18, 9, bm, 'n');
    s.props.push({ t: 'roof', x: 1611, y: bm + 9, z: 615, len: 18, span: 14, rise: roofRise(14), ry: Math.PI / 2, mat: 'slate' });
    s.props.push({ t: 'sign', x: 1609.5, y: bm, z: 603.6, ry: 0, text: 'Merchants\' Hall' });
    pave(1603, 598, 1637, 605, bm, 'flag'); // the forecourt the hall and the warehouse open onto
    house(s, 1624, 606, 10, 8, 2, bm, 'slate', 'n', { wall: B.Planks, closed: true, chimney: false });
    s.props.push({ t: 'cart', x: 1638.5, y: bm, z: 609.5, ry: 1.4 }, { t: 'crate', x: 1621, y: bm, z: 603 }, { t: 'crate', x: 1621.7, y: bm, z: 603.6 }, { t: 'barrel', x: 1636, y: bm, z: 604 });

    // ---- The way in: a kerbed street from the west gate to the foot of the high street (it was a track
    // worn across the grass), bending to meet it, lamps along it on alternate sides
    {
      const X0 = 1594, X1 = 1651, hs = Math.round(heightAt(X1 + 2, 600));
      const forecourt = (x: number, z: number) => x >= 1603 && x <= 1637 && z >= 598 && z <= 605;
      // Level with the quarter's paving as far as its forecourt, then a block down every few steps to the high street
      const level = (x: number) => (x <= 1638 ? bm : Math.round(bm + ((hs - bm) * (x - 1638)) / (X1 - 1638)));
      for (let x = X0; x <= X1; x++) {
        const t = (x - X0) / (X1 - X0), cz = Math.round(591 + (3 - 2 * t) * t * t * 9), g = level(x);
        for (let dz = -3; dz <= 3; dz++) {
          const z = cz + dz;
          if (forecourt(x, z)) continue;
          const hh = hash2(x, z, 157);
          foundation(x, z, g, B.Cobble);
          O.set(x, g - 1, z, Math.abs(dz) === 3 ? B.StoneBrick : hh < 0.1 ? B.MossyCobble : hh > 0.92 ? B.Flagstone : B.Cobble);
          clearUp(x, z, g, g + 8);
        }
        // A lamp every dozen steps, one side then the other, on the kerb's outer edge (never in the forecourt)
        if ((x - X0) % 12 === 6) {
          const side = Math.floor((x - X0) / 12) % 2 ? 1 : -1, lz = cz + side * 4;
          if (!forecourt(x, lz)) { foundation(x, lz, g, B.Cobble); O.set(x, g - 1, lz, B.Cobble); clearUp(x, lz, g, g + 6); s.props.push({ t: 'lantern', x: x + 0.5, y: g, z: lz + 0.5, ry: side < 0 ? 0 : Math.PI }); }
        }
      }
      streets.push([X0, 587, X1, 604]);
      streetHook?.(X0, 587, X1, 604, 'street');
    }

    // ---- The west gate and the street inside it, made to meet. The quarter was cut two blocks into the
    // ground, so the street ran between dirt banks to a two-block step under the arch. Now the passage is
    // flagged level with the street, a little flagged place opens inside the gate, the banks come down to
    // the kerbs, and outside the road comes down to the gate a step at a time between dressed stone edges.
    {
      const tower = (x: number, z: number) => x >= 1590 && x <= 1594 && ((z >= 579 && z <= 583) || (z >= 599 && z <= 603));
      const flag = (x: number, z: number, y: number, edge: boolean) => {
        foundation(x, z, y, B.Cobble);
        O.set(x, y - 1, z, edge ? B.StoneBrick : hash2(x, z, 163) < 0.08 ? B.MossyCobble : B.Flagstone);
        clearUp(x, z, y, Math.max(y + 4, heightAt(x, z) + 2));
      };
      // The passage under the arch and the place inside it (the street keeps its own setts)
      for (let z = 584; z <= 598; z++) for (let x = 1586; x <= 1596; x++) {
        if (x >= 1594 && z >= 588 && z <= 594) continue;
        flag(x, z, bm, z === 584 || z === 598);
      }
      // Outside, a step up toward the field
      for (let z = 584; z <= 598; z++) for (const x of [1584, 1585]) flag(x, z, bm + 1, z === 584 || z === 598);
      for (let z = 584; z <= 598; z++) O.set(1583, bm + 1, z, B.StoneBrick);
      // Dressed edges where the field stands above the road outside
      for (let x = 1583; x <= 1589; x++) for (const z of [583, 599]) for (let y = bm; y < heightAt(x, z); y++) O.set(x, y, z, B.StoneBrick);
      // The banks inside: down to the street's level, grassed, between the gate, the yard and the forecourt
      for (let z = 584; z <= 606; z++) for (let x = 1597; x <= 1603; x++) {
        if (tower(x, z) || (z >= 588 && z <= 594) || z <= 587 || (x === 1603 && z >= 598) || heightAt(x, z) <= bm) continue;
        clearUp(x, z, bm, heightAt(x, z) + 3);
        O.set(x, bm - 1, z, B.Grass);
      }
      for (let z = 599; z <= 606; z++) for (let x = 1594; x <= 1596; x++) {
        if (tower(x, z) || heightAt(x, z) <= bm) continue;
        clearUp(x, z, bm, heightAt(x, z) + 3);
        O.set(x, bm - 1, z, B.Grass);
      }
      // A footway from the Upper Town Rooms' door to the gate
      for (let x = 1571; x <= 1582; x++) for (let z = 590; z <= 592; z++) if (heightAt(x, z) === bm + 2) O.set(x, bm + 1, z, hash2(x, z, 164) < 0.3 ? B.Gravel : B.Path);
      streetHook?.(1583, 583, 1597, 599, 'street');
    }

    // ---- The Merchants' Hall, fitted out: the clerks' counter across the back with the ledgers on the
    // shelves behind, the factors' desks down both walls, a long table where the bargains are struck,
    // a fire, lamps, and the samples by the door (the people: data/content/merchantsHall.ts)
    {
      const y = bm, F = (item: string, x: number, z: number, ry = 0, tint = 0, yy = y) => s.props.push({ t: 'furn', item, x, y: yy, z, ry, tint });
      for (const x of [1608.4, 1610.8, 1613.2]) F('counter', x, 618.5, Math.PI);
      for (const x of [1606.5, 1608.5, 1610.5, 1612.5, 1614.5]) F('shelves', x, 621.6, Math.PI, 1);
      F('strongbox', 1615.4, 620.4, Math.PI); F('chest', 1606.3, 620.4, Math.PI);
      F('letters', 1609.6, 618.5, 0, 1, y + 1.02); F('letters', 1613.8, 618.5, 0, 2, y + 1.02);
      for (const z of [610.5, 614.5]) {
        F('desk', 1605.7, z, Math.PI / 2); F('chair', 1606.9, z, -Math.PI / 2);
        F('desk', 1615.3, z, -Math.PI / 2); F('chair', 1614.1, z, Math.PI / 2);
      }
      F('table', 1610.7, 613.5); F('table', 1612.3, 613.5);
      F('bench', 1611.5, 612.4, 0); F('bench', 1611.5, 614.6, Math.PI);
      F('rug', 1611.5, 608.5, 0, 0); F('rug', 1611.5, 611, 0, 0);
      F('hearth', 1605.5, 618.5, Math.PI / 2);
      for (const [x, z] of [[1611.5, 610.5], [1611.5, 616.5], [1606.5, 612.5], [1614.5, 612.5]] as const) F('lamp', x, z, 0, 0, y + 5.2);
      F('crate', 1606.2, 607.8); F('crate', 1607.0, 608.2); F('barrel', 1615.4, 607.9); F('barrel', 1614.6, 608.1); F('crate', 1615.3, 609.0);
      s.props.push({ t: 'banner', x: 1611.5, y: y + 5.5, z: 621.9, kind: 'aldermere' });
    }

    // ---- The terraces: the town's high ground to the south, two levels of houses and stairs between
    const T1 = 26, T2 = 30, TC = 31;
    pave(1676, 652, 1784, 668, T1, 'flag');
    for (let x = 1676; x <= 1784; x++) if (x < 1725 || x > 1729) O.set(x, T1, 652, B.StoneBrick); // a parapet along the edge
    stairs(1726, 1728, 632, 651, Math.round(heightAt(1727, 632)), T1);
    [1678, 1688, 1698, 1732, 1742, 1752, 1762, 1772].forEach((x, i) => house(s, x, 656, 7, 6, 1 + (i % 3 === 0 ? 1 : 0), T1, i % 2 ? 'blue' : 'slate', 'n', { wall: i % 2 ? B.Plaster : B.StoneBrick, closed: i % 3 === 2, role: 'home' }));
    s.props.push({ t: 'well', x: 1715.5, y: T1, z: 656.5 }, { t: 'bench', x: 1720, y: T1, z: 660, ry: 0 });
    for (const [bx, bz] of [[1715, 656], [1716, 656], [1715, 657], [1716, 657]]) block2(bx, bz, T1);
    pave(1676, 672, 1730, 690, T2, 'flag');
    for (let x = 1676; x <= 1730; x++) if (x < 1707 || x > 1709) O.set(x, T2, 672, B.StoneBrick);
    stairs(1707, 1709, 664, 671, T1, T2);
    [1680, 1690, 1714, 1722].forEach((x, i) => house(s, x, 677, 7, 6, 2, T2, i % 2 ? 'red' : 'slate', 'n', { wall: B.StoneBrick, closed: i === 3, role: 'home' }));
    // The Seamen's Sick-House (data/infirmary.ts), between the upper terrace's houses with its door to the
    // head of the stair: a ward of five beds, two with men sitting up, the physician's desk, the still-room
    {
      const x0 = 1698, z0 = 679, y = T2;
      stoneHall(s, x0, z0, 15, 10, 7, T2, 'n');
      s.props.push({ t: 'roof', x: x0 + 7.5, y: T2 + 7, z: z0 + 5, len: 15, span: 10, rise: roofRise(10), ry: 0, mat: 'blue' });
      const F = (item: string, x: number, z: number, ry = 0, tint = 0, yy = y) => s.props.push({ t: 'furn', item, x, y: yy, z, ry, tint });
      [1700.5, 1703, 1705.5, 1708, 1710.5].forEach((bx, i) => { F('bed', bx, 686.2, Math.PI); if (i === 0 || i === 2) s.props.push({ t: 'furn', item: 'bench', x: bx, y, z: 684.4, ry: 0, sat: true }); });
      F('desk', 1699.7, 681.6, Math.PI / 2); F('chair', 1700.9, 681.6, -Math.PI / 2); F('letters', 1699.7, 681.6, 0, 2, y + 1.02);
      F('shelves', 1711.3, 681.4, -Math.PI / 2, 1); F('crocks', 1710.6, 680.4, 0); F('candles', 1711.4, 684.2, 0);
      F('rug', 1705.5, 682.6, 0, 0);
      for (const lx of [1701.5, 1705.5, 1709.5]) F('lamp', lx, 683, 0, 0, y + 5.0);
      s.props.push({ t: 'sign', x: 1701.5, y, z: 677.6, ry: 0, text: 'Seamen\'s\nSick-House' });
      for (const lx of [1703.5, 1707.5]) s.props.push({ t: 'lantern', x: lx, y, z: 677.7 });
      s.props.push({ t: 'washLine', x: 1705.5, y, z: 690.0, ry: 0, len: 6 });
    }
    for (const [lx, lz, y] of [[1724, 653, T1], [1731, 653, T1], [1705, 673, T2], [1711, 673, T2]] as const) s.props.push({ t: 'lantern', x: lx + 0.5, y, z: lz + 0.5 });

    // ---- The castle on the cliff, and the road up to its gate
    stairs(1758, 1762, 669, 693, T1, TC);
    pave(1734, 696, 1786, 730, TC, 'flag');
    for (let x = 1732; x <= 1788; x++) for (const z of [694, 695, 731, 732]) if (z > 695 || x < 1757 || x > 1763) wall(x, z, TC, 6);
    for (let z = 696; z <= 730; z++) for (const x of [1732, 1733, 1787, 1788]) wall(x, z, TC, 6);
    for (let x = 1757; x <= 1763; x++) for (const z of [694, 695]) { O.set(x, TC + 5, z, B.StoneBrick); O.set(x, TC + 6, z, (x + z) % 2 ? B.StoneBrick : B.Air); }
    // The passage under the gate, paved through from the top of the stairs to the courtyard (it was open
    // ground there, five blocks down the cliff)
    for (let x = 1757; x <= 1763; x++) for (const z of [693, 694, 695]) { foundation(x, z, TC, B.StoneBrick); O.set(x, TC - 1, z, z === 693 ? B.StoneBrick : B.Flagstone); clearUp(x, z, TC, TC + 5); }
    for (const [tx, tz] of [[1733, 695], [1787, 695], [1733, 731], [1787, 731]]) tower(s, tx, tz, 7, 12, TC, B.StoneBrick, { crenel: true });
    tower(s, 1754, 694, 5, 10, TC, B.StoneBrick, { crenel: true });
    tower(s, 1766, 694, 5, 10, TC, B.StoneBrick, { crenel: true });
    stoneHall(s, 1746, 708, 20, 16, 10, TC, 'n');
    s.props.push({ t: 'roof', x: 1756, y: TC + 10, z: 716, len: 20, span: 16, rise: roofRise(16), ry: 0, mat: 'slate' });
    // The great hall, where the garrison eats and the harbour court sits (the people: data/content/gullCastle.ts):
    // the dais across the south end with the high table under the Charter's banners, long tables and
    // benches down both sides, the hearth in the west wall with its chimney up through the gable, the
    // steward's desk and the garrison's chests along the east wall, lamps hung over the tables
    {
      const F = (item: string, x: number, z: number, ry = 0, y = TC, tint = 0) => s.props.push({ t: 'furn', item, x, y, z, ry, tint });
      const D = TC + 1;
      for (let x = 1747; x <= 1764; x++) for (let z = 719; z <= 722; z++) O.set(x, TC, z, z === 719 ? B.CarvedStone : B.Flagstone);
      for (const x of [1752.7, 1754.3, 1755.9, 1757.5, 1759.1]) F('table', x, 720.4, 0, D);
      for (const x of [1752.9, 1754.6, 1757.2, 1758.9]) F('chair', x, 721.5, Math.PI, D);
      F('chair', 1755.9, 721.6, Math.PI, D, 1);
      for (const x of [1753.5, 1756.7, 1758.6]) F('candles', x, 720.4, 0, D + 0.86);
      F('letters', 1755.2, 720.3, 0, D + 0.86, 2);
      for (const x of [1750.5, 1756, 1761.5]) s.props.push({ t: 'banner', x, y: D + 4.4, z: 722.9, kind: 'aldermere' });
      F('chest', 1748.4, 721.8, Math.PI, D); F('chest', 1763.6, 721.8, Math.PI, D, 1);
      // Down the hall: two long tables, benches both sides
      for (const x of [1750.5, 1760.5]) {
        for (const z of [711.3, 712.9, 714.5, 716.1]) F('table', x, z, Math.PI / 2);
        for (const z of [711.9, 713.7, 715.5]) { F('bench', x - 1.0, z, Math.PI / 2); F('bench', x + 1.0, z, -Math.PI / 2); }
        F('candles', x, 712.9, 0, TC + 0.86); F('candles', x, 716.1, 0, TC + 0.86);
      }
      for (const z of [710.5, 713, 715.5]) F('rug', 1755.5, z, Math.PI / 2);
      // The hearth, and its chimney up the west gable
      F('hearth', 1747.5, 715.5, Math.PI / 2);
      for (let y = TC + 10; y < TC + 10 + roofRise(16) + 2; y++) for (const z of [715, 716]) O.set(1746, y, z, B.Cobble);
      s.props.push({ t: 'smoke', x: 1746.5, y: TC + 10 + roofRise(16) + 2.2, z: 716 });
      s.props.push({ t: 'woodpile', x: 1747.6, y: TC, z: 718.2, ry: Math.PI / 2, len: 1.6 });
      // The steward's desk, the shelves of rolls and the garrison's chests along the east wall
      F('desk', 1763.3, 711.5, -Math.PI / 2); F('chair', 1762.1, 711.5, Math.PI / 2);
      F('letters', 1763.3, 711.3, 0, TC + 0.82, 1);
      for (const z of [713.4, 714.9]) F('shelves', 1763.6, z, -Math.PI / 2, TC, 1);
      F('chest', 1763.5, 716.6, -Math.PI / 2); F('strongbox', 1763.5, 717.6, -Math.PI / 2);
      F('barrel', 1747.6, 709.6); F('barrel', 1748.4, 709.5); F('crate', 1763.4, 709.6);
      for (const [x, z, y] of [[1750.5, 713.7, TC + 6.5], [1760.5, 713.7, TC + 6.5], [1755.5, 711, TC + 7], [1755.5, 717, TC + 7], [1755.9, 720.4, D + 6]] as const) F('lamp', x, z, 0, y);
    }
    // The courtyard: the well, wood stacked against the hall, the stores' cart by the tower, a bench in the sun
    s.props.push({ t: 'well', x: 1742.5, y: TC, z: 701.5 }, { t: 'woodpile', x: 1744, y: TC, z: 712, ry: Math.PI / 2 }, { t: 'cart', x: 1779, y: TC, z: 703, ry: 0.3 }, { t: 'bench', x: 1748, y: TC, z: 703, ry: 0 });
    for (const [bx, bz] of [[1742, 701], [1743, 701], [1742, 702], [1743, 702]]) block2(bx, bz, TC);
    s.props.push({ t: 'crate', x: 1781, y: TC, z: 705.5 }, { t: 'barrel', x: 1782.2, y: TC, z: 705.2 }, { t: 'barrel', x: 1781.6, y: TC, z: 706.3 });
    tower(s, 1773, 712, 7, 20, TC, B.StoneBrick, { crenel: true });
    for (const [bx, bz] of [[1760, 694], [1733, 695], [1787, 695], [1773, 712]]) s.props.push({ t: 'banner', x: bx + 0.5, y: TC + (bx === 1773 ? 21 : bx === 1760 ? 8 : 13), z: bz - 1.2, kind: 'aldermere' });
    for (const [lx, lz] of [[1756, 700], [1764, 700], [1756, 726], [1776, 726]]) s.props.push({ t: 'lantern', x: lx + 0.5, y: TC, z: lz + 0.5 });
    rect(s, 1674, 646, 1790, 736);

    // ---- The harbour wall along the cliff from the warehouses to the castle, two towers on it
    for (let z = 640; z <= 693; z++) {
      const x0 = Math.floor(coastX(z)) - 6;
      for (const x of [x0, x0 + 1]) wall(x, z, Math.max(heightAt(x, z), T1 - 2), 4);
    }
    for (const tz of [660, 680]) tower(s, Math.floor(coastX(tz)) - 6, tz, 5, 8, Math.max(heightAt(Math.floor(coastX(tz)) - 6, tz), T1 - 2), B.StoneBrick, { crenel: true });
  }

  /**
   * The Mewstones: a fishing hamlet on the big isle's west shore, looking back at Gullmouth, with a
   * jetty where the ferry ties up, the lookout on the rise behind, and boats drawn up on the shingle.
   */
  function buildMewstones(s: Site, base: number) {
    const { x: cx, z: cz } = MEW;
    rect(s, cx - 20, cz - 22, cx + 44, cz + 20);
    pave(cx - 7, cz - 6, cx + 7, cz + 6, base, 'yard');
    const roofs: PropDesc['mat'][] = ['slate', 'thatch', 'slate', 'blue', 'thatch'];
    ([[-15, -16, 's'], [-3, -17, 's'], [9, -16, 's'], [-13, 10, 'n'], [7, 10, 'n']] as const).forEach(([dx, dz, door], i) =>
      house(s, cx + dx, cz + dz, 7, 6, 1, base, roofs[i], door, { wall: i % 2 ? B.Plaster : B.StoneBrick, role: i === 2 ? 'inn' : i === 4 ? 'shop' : 'home' }));
    s.props.push({ t: 'well', x: cx + 0.5, y: base, z: cz + 0.5 }, { t: 'bench', x: cx - 4, y: base, z: cz + 3, ry: Math.PI / 2 });
    for (const [bx, bz] of [[cx, cz], [cx + 1, cz], [cx, cz + 1], [cx + 1, cz + 1]]) block2(bx, bz, base);
    // The jetty: from the shore below the green straight out west
    const J = mewJetty();
    for (let x = J.x1; x <= J.x0; x++) for (let w = 0; w < 3; w++) {
      const z = J.z + w;
      O.set(x, SEA, z, B.Planks);
      clearUp(x, z, SEA + 1, SEA + 6);
      if ((x - J.x1) % 6 === 0 && (w === 0 || w === 2)) for (let y = 2; y < SEA; y++) O.set(x, y, z, B.Timber);
    }
    // Steps up the bank from the jetty's end to the green, three wide, a block at a time, on solid stone
    // with a low wall either side (the bank climbs nine in nine; a street laid up it went in ragged lumps)
    // (the stair and the bank either side are the hamlet's ground: no tree grows on it to be cut in half by the steps; owner
    // 2026-11-13, "bugged trees where you put the dock pathway")
    rect(s, J.x0 + 1, J.z - 3, cx - 7, J.z + 5);
    {
      let y = SEA + 1, x = J.x0 + 1;
      for (; x < cx - 7; x++) {
        // (and never so far below the green that the last step is a wall: it climbs at least as fast as the blocks left
        // to the green ask; owner 2026-11-13, "you never fixed this", the steps ending under a ledge)
        // (one block at a time with the bank, up and down, all the way to the green: capped at the green's height, a hump
        // in the bank past it left a two-block ledge under the street; owner 2026-11-13, "you never fixed this")
        const left = cx - 8 - x;
        y = Math.max(y - 1, Math.min(y + 1, Math.max(heightAt(x, J.z + 1), SEA + 1)));
        y = Math.max(base - left, Math.min(base + left, y));
        for (let w = -1; w <= 3; w++) {
          const z = J.z + w, side = w === -1 || w === 3;
          for (let k = Math.min(heightAt(x, z), y) - 2; k < y; k++) O.set(x, k, z, side ? B.Cobble : B.StoneBrick);
          if (side) O.set(x, y, z, B.Cobble);
          clearUp(x, z, side ? y + 1 : y, y + 6);
        }
      }
    }
    s.props.push({ t: 'lantern', x: J.x1 + 0.5, y: SEA + 1, z: J.z + 1.5 });
    // Two boats moored off the shingle, clear of the shore
    s.props.push({ t: 'boat', x: J.x0 - 7, y: SEA - 0.55, z: J.z - 5, ry: 1.2 }, { t: 'boat', x: J.x0 - 6, y: SEA - 0.55, z: J.z + 8, ry: 1.9 });
    for (let i = 0; i < 4; i++) s.props.push({ t: i % 2 ? 'barrel' : 'crate', x: cx - 6 + i * 1.1, y: base, z: cz - 8 });
    s.props.push({ t: 'lantern', x: cx - 6.5, y: base, z: cz + 6.5 }, { t: 'lantern', x: cx + 7.5, y: base, z: cz - 6.5 });
    // The lookout on the rise behind the hamlet, a fire kept in its top
    const lx = cx + 36, lz = cz, lg = heightAt(lx, lz);
    tower(s, lx, lz, 5, 10, lg, B.StoneBrick, { crenel: true });
    s.props.push({ t: 'glow', x: lx + 0.5, y: lg + 11, z: lz + 0.5, r: 4, color: '#ffc070' }, { t: 'smoke', x: lx + 0.5, y: lg + 11.5, z: lz + 0.5 });
    street(cx + 7, cz - 1, lx - 3, cz + 1);
  }

  /**
   * The Mew Stones on the isle's east headland: the ring the isle is named for, nine grey stones gone
   * white on top with the gulls that stand on them, one fallen, one leaning, and a flat stone in the
   * middle the crofters won't sit on.
   */
  function buildMewRing(s: Site, base: number) {
    const cx = Math.round(s.x), cz = Math.round(s.z), R = 8.5;
    rect(s, cx - 12, cz - 12, cx + 12, cz + 12);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, x = Math.round(cx + Math.cos(a) * R), z = Math.round(cz + Math.sin(a) * R);
      // Each stone two cells along the ring, the way the old builders set them
      const tx = Math.round(-Math.sin(a)), tz = Math.round(Math.cos(a));
      const h = 3 + Math.floor(hash2(x, z, 401) * 3);
      if (i === 4) {
        // Fallen outward, lying in the grass
        for (let k = 0; k < h; k++) for (const w of [0, 1]) { const fx = x + Math.round(Math.cos(a) * k) + tx * w, fz = z + Math.round(Math.sin(a) * k) + tz * w; O.set(fx, heightAt(fx, fz), fz, k === h - 1 ? B.MossyStone : B.Granite); }
        continue;
      }
      const lean = i === 7 ? 1 : 0;
      for (const w of [0, 1]) {
        const sx = x + tx * w, sz = z + tz * w, g = heightAt(sx, sz);
        for (let y = g - 2; y < g + h; y++) {
          const off = lean && y >= g + 2 ? 1 : 0; // the leaning one: its top a block out of true
          O.set(sx + Math.round(Math.cos(a)) * off, y, sz + Math.round(Math.sin(a)) * off, y === g + h - 1 ? (w ? B.Whitestone : B.MossyStone) : hash2(sx, y, sz) < 0.2 ? B.MossyStone : B.Granite);
        }
        if (w === 0) s.props.push({ t: 'furn', item: 'gull', x: sx + 0.5 + Math.round(Math.cos(a)) * lean, y: g + h, z: sz + 0.5 + Math.round(Math.sin(a)) * lean, ry: a + Math.PI });
      }
    }
    // The flat stone in the middle
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (Math.abs(dx) + Math.abs(dz) < 2) O.set(cx + dx, base, cz + dz, B.Granite);
    s.act = { kind: 'scenic' };
    s.impostor.push({ x: cx + 0.5, y: base + 2, z: cz + 0.5, w: 18, h: 4, d: 18, color: '#9a9a94' });
  }

  /**
   * Bolitho's Croft, half a mile up from the Mewstones: a longhouse of rough stone under thatch, the peat
   * stack against its gable, a drystone fold with the sheep in it, a kale yard, and a bench by the door
   * that faces the sea, because Jory says the sea is the only thing on the isle worth looking at twice.
   */
  function buildMewCroft(s: Site, base: number) {
    const cx = Math.round(s.x), cz = Math.round(s.z);
    rect(s, cx - 14, cz - 12, cx + 14, cz + 12);
    house(s, cx - 7, cz - 4, 10, 6, 1, base, 'thatch', 's', { wall: B.Cobble, front: 'quoined', role: 'home', chimney: true });
    // The peat stack, its turves laid in courses against the west gable
    for (let y = 0; y < 2; y++) for (let z = cz - 3; z <= cz; z++) for (const x of [cx - 9, cx - 10]) if (y === 0 || x === cx - 9) O.set(x, base + y, z, B.Peat);
    // The fold: drystone, a gap for the gate on the house side
    drystone(cx + 5, cz - 9, cx + 13, cz - 9);
    drystone(cx + 13, cz - 9, cx + 13, cz + 1);
    drystone(cx + 5, cz + 1, cx + 13, cz + 1);
    drystone(cx + 5, cz - 9, cx + 5, cz + 1, [[cx + 5, cz - 4]]);
    (s.animals ??= []).push(...[0, 1, 2, 3, 4].map((i): AnimalSpot => ({ kind: 'sheep', x: cx + 8 + (i % 3) * 1.5, z: cz - 6 + (i >> 1) * 1.5, r: 3.2, pal: i === 3 ? { a: '#3a3430' } : undefined })));
    // The kale yard: three rows dug and planted, south of the house
    for (let z = cz + 4; z <= cz + 8; z += 2) for (let x = cx - 7; x <= cx - 1; x++) { O.set(x, base - 1, z, B.Farmland); clearUp(x, z, base, base + 3); }
    s.props.push({ t: 'bench', x: cx - 3.5, y: base, z: cz + 2.6, ry: 0 }, { t: 'furn', item: 'coil', x: cx + 1.4, y: base, z: cz + 2.2, ry: 0.4 });
    s.props.push({ t: 'lantern', x: cx + 2.5, y: base, z: cz + 2.5, ry: 0 }, { t: 'barrel', x: cx - 8.5, y: base, z: cz + 1.5 });
  }

  /**
   * The wreck of the Margery on the isle's east shore: a Gullmouth cog thrown up on the shingle in the
   * winter storms, her masts gone, her cargo strung along the tideline. You can climb aboard her.
   */
  /**
   * The great cabins (data/cabins.ts): for each kind of hull, the stern of a ship from her keel to her
   * quarterdeck, and in it the captain's cabin, panelled, ribbed and beamed, its stern lights on the open
   * sea. A frigate's has a gallery outside them to sit out on. Each captain furnishes their own (Home.ts).
   */
  function buildCabins(s: Site) {
    const P = (d: PropDesc) => { s.props.push(d); };
    const Y = CABIN_BASE;
    for (const c of Object.values(CABINS)) {
      const { x0, z0, w, d } = c, x1 = x0 + w - 1, z1 = z0 + d - 1, fx = cabinFixtures(c.hull);
      const gallery = c.hull === 'frigate';
      rect(s, x0 - (gallery ? 4 : 2), z0 - 2, x1 + 6, z1 + 2);
      // Her hull: tarred planking from below the water to the rail, the waist running on forward of the cabin
      for (let x = x0 - 1; x <= x1 + 5; x++) for (let z = z0 - 1; z <= z1 + 1; z++) {
        const skin = x === x0 - 1 || z === z0 - 1 || z === z1 + 1 || x === x1 + 5;
        for (let y = SEA - 3; y < Y - 1; y++) O.set(x, y, z, skin ? (y === Y - 3 ? B.Timber : B.DarkPlanks) : B.Planks);
        // the quarterdeck over the cabin and the main deck forward of it, a rail round both
        O.set(x, Y - 1, z, B.Planks);
        if (x > x1) { O.set(x, Y + 3, z, skin ? B.DarkPlanks : B.Planks); if (skin) O.set(x, Y + 4, z, B.DarkPlanks); }
      }
      for (let x = x0 - 1; x <= x1; x++) for (let z = z0 - 1; z <= z1 + 1; z++) {
        O.set(x, Y + 3, z, B.Planks);
        if (x === x0 - 1 || z === z0 - 1 || z === z1 + 1) O.set(x, Y + 4, z, B.DarkPlanks);
      }
      // The cabin: a wainscot of dark oak, panelling above it, a rib every other plank, beams overhead
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        const wall = x === x0 || x === x1 || z === z0 || z === z1;
        O.set(x, Y - 1, z, (x + z) % 5 === 0 ? B.DarkPlanks : B.Planks);
        for (let y = Y; y < Y + 3; y++) O.set(x, y, z, !wall ? B.Air : y === Y ? B.DarkPlanks : (x - x0 + z - z0) % 2 === 0 ? B.OakLog : B.Planks);
        O.set(x, Y + 3, z, (x - x0) % 2 === 1 && !wall ? B.DarkPlanks : B.Planks);
      }
      // Stern lights across the west side, mullioned, open to the air but for glass you can't walk through
      for (let z = z0 + 1; z < z1; z++) {
        const pane = (z - z0) % 2 === 1;
        for (let y = Y + 1; y <= Y + 2; y++) O.set(x0, y, z, pane ? B.Barrier : B.DarkPlanks);
        if (pane) O.set(x0, Y, z, B.Timber);
      }
      // Ports down each side
      for (let k = 0; k < c.ports; k++) {
        const x = x0 + Math.round(((k + 1) * (w - 1)) / (c.ports + 1));
        for (const z of [z0, z1]) O.set(x, Y + 1, z, B.Barrier);
      }
      // A frigate's stern gallery: a door out of the middle light, a walk across her stern, a balustrade
      if (gallery) {
        const mz = z0 + Math.floor(d / 2) - (Math.floor(d / 2) - 1) % 2;
        for (let y = Y; y <= Y + 2; y++) O.set(x0, y, mz, B.Air);
        for (let x = x0 - 3; x < x0; x++) for (let z = z0; z <= z1; z++) {
          O.set(x, Y - 1, z, B.DarkPlanks);
          for (let y = SEA - 1; y < Y - 1; y++) O.set(x, y, z, x === x0 - 3 ? B.Timber : B.DarkPlanks);
          O.set(x, Y + 3, z, B.Planks);
          for (let y = Y; y < Y + 3; y++) O.set(x, y, z, y === Y && (x === x0 - 3 || z === z0 || z === z1) ? B.Barrier : B.Air);
        }
        P({ t: 'deckRail', x: x0 - 2.5, y: Y, z: (z0 + z1) / 2 + 0.5, ry: Math.PI / 2, len: d - 1 } as PropDesc);
        for (const z of [z0 + 0.5, z1 + 0.5]) P({ t: 'deckRail', x: x0 - 1.5, y: Y, z, ry: 0, len: 2 } as PropDesc);
        P({ t: 'furn', item: 'lounger', x: x0 - 1.5, y: Y, z: z0 + 2, ry: -Math.PI / 2 });
      }
      // The way up, the cot, the sea chest, a lantern on the beam, the chart on the table
      for (let y = Y; y < Y + 3; y++) { O.set(x1, y, Math.floor(fx.ladder.z) - 1, B.Timber); O.set(x1, y, Math.floor(fx.ladder.z) + 1, B.Timber); }
      P({ t: 'hatch', x: fx.ladder.x - 0.5, y: Y + 2.98, z: fx.ladder.z, ry: 0 });
      P({ t: 'furn', item: 'bed', x: fx.cot.x, y: Y, z: fx.cot.z, ry: Math.PI / 2 });
      P({ t: 'furn', item: 'chest', x: fx.chest.x, y: Y, z: fx.chest.z, ry: Math.PI });
      P({ t: 'glow', x: x0 + w / 2, y: Y + 2.4, z: z0 + d / 2, r: 3.4 + w * 0.15, color: '#ffc070', lit: true });
      P({ t: 'furn', item: 'lamp', x: x0 + 1.5, y: Y, z: z1 - 0.5, ry: 0 });
      P({ t: 'lantern', x: x1 + 3.5, y: Y + 3, z: z0 + 0.5, ry: 0 });
    }
  }

  function buildMewWreck(s: Site) {
    const cx = Math.round(s.x), cz = Math.round(s.z), g = heightAt(cx, cz);
    rect(s, cx - 12, cz - 10, cx + 12, cz + 10);
    // Her keel on the shingle (her hull solid to her deck: propCollision)
    s.props.push({ t: 'ship', ship: 'cog', x: cx + 0.5, y: g + SHIPS.cog.draft, z: cz + 0.5, ry: 0.5, sails: 'bare', color: '#4a4a40', hull: '#2e2620' } as PropDesc);
    // A mast along the beach where it came down, and the cargo the sea gave back
    for (let k = 0; k < 9; k++) { const x = cx - 6 + k, z = cz + 7 + Math.round(k * 0.3); O.set(x, heightAt(x, z), z, B.OakLog); }
    for (const [dx, dz, t, ry] of [[-8, -4, 'barrel', 0.3], [-9, -2, 'crate', 1.1], [-7, 3, 'barrel', 2], [6, 6, 'crate', 0.5], [8, 4, 'barrel', 1.3], [-10, 1, 'crate', 0.2]] as const) {
      s.props.push({ t, x: cx + dx + 0.5, y: heightAt(cx + dx, cz + dz), z: cz + dz + 0.5, ry });
    }
    s.props.push({ t: 'furn', item: 'coil', x: cx - 5.5, y: heightAt(cx - 6, cz + 4), z: cz + 4.5, ry: 0.8 }, { t: 'furn', item: 'gull', x: cx + 2.5, y: g + 4.2, z: cz + 0.5, ry: 2 });
  }

  /**
   * Harrowgate's Company Row, outside the west gate: two rows of the company's cottages on the
   * road, the meeting hall at the end, the smelter with its stack, and the slag heap.
   */
  function companyRow(s: Site, base: number) {
    rect(s, 916, 978, 972, 1036);
    street(932, 996, 969, 1004);
    for (let x = 934; x + 6 <= 968; x += 8) {
      house(s, x, 986, 6, 6, 1, base, 'slate', 's', { wall: B.Planks, closed: hash2(x, 986, 91) > 0.3, role: 'home', chimney: true });
      house(s, x, 1008, 6, 6, 1, base, 'slate', 'n', { wall: B.Planks, closed: hash2(x, 1008, 93) > 0.3, role: 'home', chimney: true });
    }
    house(s, 918, 992, 11, 15, 1, base, 'red', 'e', { wall: B.StoneBrick, role: 'inn' }); // the meeting hall and canteen
    // The smelter: a shed, its stack smoking, the slag heap and an ore cart
    house(s, 944, 1022, 12, 8, 1, base, 'slate', 'n', { wall: B.Cobble, closed: true, chimney: false });
    for (let y = base; y < base + 15; y++) for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) O.set(940 + dx, y, 1024 + dz, y > base + 12 ? B.StoneBrick : B.Cobble);
    s.props.push({ t: 'smoke', x: 941, y: base + 15.5, z: 1025 }, { t: 'glow', x: 950, y: base + 1, z: 1021, r: 2.2, color: '#ff9a50' });
    oreHeap(928, 1026, B.Basalt); oreHeap(932, 1030, B.Gravel);
    s.props.push({ t: 'cart', x: 936, y: base, z: 1020, ry: 0.6 }, { t: 'rails', x: 948.5, y: base, z: 1017.5, len: 14, ry: Math.PI / 2 });
    for (let x = 936; x < 968; x += 11) s.props.push({ t: 'lantern', x: x + 0.5, y: base, z: 995.4, ry: 0 });
    s.props.push({ t: 'sign', x: 966.5, y: base, z: 993.5, ry: 0, text: 'Company Row' });
  }

  /** Harrowgate Works: a bunkhouse, watchtowers on the palisade, ore stockpiles, rails, a lintel over the gate. */
  function harrowgateExtras(s: Site, base: number) {
    const cx = 1000, cz = 1000;
    house(s, cx - 24, cz + 8, 14, 8, 2, base, 'slate', 'n', { wall: B.Planks, role: 'inn' });
    for (const [tx, tz] of [[cx - 30, cz - 24], [cx + 30, cz - 24], [cx - 30, cz + 24], [cx + 30, cz + 24]]) {
      for (const [px, pz] of [[tx - 1, tz - 1], [tx + 1, tz - 1], [tx - 1, tz + 1], [tx + 1, tz + 1]]) for (let y = heightAt(px, pz) - 1; y < base + 7; y++) O.set(px, y, pz, B.OakLog);
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) O.set(tx + dx, base + 7, tz + dz, B.Planks);
      s.props.push({ t: 'roof', x: tx + 0.5, y: base + 9.5, z: tz + 0.5, len: 4, span: 4, rise: 1.6, ry: 0, mat: 'red' });
      for (const [px, pz] of [[tx - 1, tz - 1], [tx + 1, tz - 1], [tx - 1, tz + 1], [tx + 1, tz + 1]]) for (let y = base + 8; y < base + 10; y++) O.set(px, y, pz, B.Timber);
    }
    for (let x = cx - 5; x <= cx + 5; x++) { O.set(x, base + 5, cz + 24, B.OakLog); if (x % 2 === 0) O.set(x, base + 6, cz + 24, B.OakLog); }
    oreHeap(cx + 20, cz + 16, B.CopperOre); oreHeap(cx + 25, cz + 18, B.IronOre);
    s.props.push({ t: 'rails', x: cx + 8.5, y: base, z: cz + 8.5, len: 12, ry: Math.PI / 2 });
    s.props.push({ t: 'cart', x: cx + 18, y: base, z: cz + 12, ry: 0.9 }, { t: 'crate', x: cx - 7, y: base, z: cz + 18 }, { t: 'crate', x: cx - 6.2, y: base, z: cz + 18.4 }, { t: 'barrel', x: cx - 5, y: base, z: cz + 19 });
    for (const [lx, lz] of [[cx - 15, cz + 2], [cx + 5, cz - 3], [cx + 20, cz + 4], [cx - 3, cz + 20]]) s.props.push({ t: 'lantern', x: lx + 0.5, y: base, z: lz + 0.5 });
  }

  /** Fleet Light: the keeper's cottage, the oil store, and a wall along the cliff. */
  function lighthouseExtras(s: Site, base: number) {
    const cx = s.x, cz = s.z;
    house(s, Math.floor(cx - 15), Math.floor(cz - 3), 7, 6, 1, base, 'red', 'e', { wall: B.Plaster });
    house(s, Math.floor(cx - 6), Math.floor(cz + 6), 5, 4, 1, base, 'slate', 'n', { wall: B.StoneBrick, role: 'store', chimney: false });
    drystone(Math.floor(cx - 17), Math.floor(cz - 8), Math.floor(cx + 2), Math.floor(cz - 8));
    s.props.push({ t: 'barrel', x: cx - 0.5, y: base, z: cz + 5.4 }, { t: 'barrel', x: cx + 0.4, y: base, z: cz + 5.6 });
    rect(s, cx - 18, cz - 9, cx + 6, cz + 11);
  }

  /** Gallows Knap above ground: tower stubs at the corners, a ruined gatehouse, paving, fallen masonry. */
  function fortExtras(s: Site, base: number) {
    const cx = 1250, cz = 1250;
    const stair = (x: number, z: number) => Math.abs(x - cx) <= 3 && z >= cz + 2 && z <= cz + 20; // the builders' stair
    for (const [tx, tz] of [[cx - 14, cz - 14], [cx + 14, cz - 14], [cx - 14, cz + 14], [cx + 14, cz + 14]]) {
      const top = base + 6 + Math.floor(hash2(tx, tz, 185) * 6);
      for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dz);
        if (d > 2.6) continue;
        const h = d > 1.4 ? top - Math.floor(hash2(tx + dx, tz + dz, 186) * 4) : base;
        for (let y = heightAt(tx + dx, tz + dz) - 1; y < h; y++) O.set(tx + dx, y, tz + dz, y % 4 === 0 ? B.TerraBrown : weathered(tx + dx, y, tz + dz, 187, 0.05));
      }
    }
    for (const gx of [cx - 5, cx + 5]) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) for (let y = base - 1; y < base + 8 - Math.abs(dx); y++) O.set(gx + dx, y, cz + 15 + dz, weathered(gx + dx, y, cz + 15, 188, 0.05));
    for (let dz = -12; dz <= 12; dz++) for (let dx = -12; dx <= 12; dx++) {
      const x = cx + dx, z = cz + dz;
      if (stair(x, z) || Math.max(Math.abs(dx), Math.abs(dz)) <= 4 || hash2(x, z, 189) > 0.4) continue;
      O.set(x, base - 1, z, hash2(x, z, 190) < 0.5 ? B.StoneBrick : B.TerraCream);
    }
    for (let i = 0; i < 10; i++) {
      const x = cx - 18 + Math.floor(hash2(i, 5, 191) * 36), z = cz - 18 + Math.floor(hash2(i, 6, 191) * 36);
      if (!stair(x, z) && Math.max(Math.abs(x - cx), Math.abs(z - cz)) > 4) rubble(x, z, 192 + i, B.StoneBrick);
    }
    rect(s, cx - 20, cz - 20, cx + 20, cz + 22);
  }

  /** The Glass Kirk: lintels on the standing columns, steps, braziers, pilgrims' benches. */
  function templeExtras(s: Site, base: number) {
    const cx = 1190, cz = 1800;
    for (const z of [cz - 8, cz + 8]) for (let x = cx - 14; x < cx + 14; x += 4) {
      const whole = (xx: number) => hash2(xx, z, 111) >= 0.3;
      const ly = Math.min(base + 9, BUILD_SY - 1); // the world's ceiling is y 95, and this floor is high
      if (whole(x) && whole(x + 4)) for (let k = 0; k <= 4; k++) O.set(x + k, ly, z, k === 0 || k === 4 ? B.Basalt : B.StoneBrick);
    }
    // Dressed retaining walls where the hillside stands above the floor, coped with basalt; open on
    // the west where the Post road comes down, and on the east towards Harrowgate's camp.
    const retain = (x: number, z: number) => {
      const g = heightAt(x, z);
      if (g <= base) return;
      for (let y = base; y < g; y++) O.set(x, y, z, y === g - 1 ? B.Basalt : (y + x + z) % 7 === 0 ? B.Cobble : B.StoneBrick);
    };
    for (let x = cx - 17; x <= cx + 17; x++) for (const z of [cz - 11, cz + 11]) retain(x, z);
    // The hillside round the floor, dressed in stone: terraces where pilgrims stand to watch
    for (let z = cz - 24; z <= cz + 24; z++) for (let x = cx - 30; x <= cx + 30; x++) {
      if (Math.abs(x - cx) <= 17 && Math.abs(z - cz) <= 11) continue;
      if (x > cx + 17 && Math.abs(z - cz) <= 12) continue; // Harrowgate's camp keeps its ground
      const g = heightAt(x, z);
      if (g <= base || g > base + 8) continue;
      O.set(x, g - 1, z, (g - base) % 2 === 0 ? B.StoneBrick : B.Cobble);
    }
    for (let z = cz - 11; z <= cz + 11; z++) { if (z < cz + 1 || z > cz + 6) retain(cx - 17, z); if (z < cz - 2 || z > cz + 2) retain(cx + 17, z); }
    for (const [bx, bz] of [[cx - 15, cz - 9], [cx - 15, cz + 9], [cx + 15, cz - 9], [cx + 15, cz + 9]]) {
      O.set(bx, base, bz, B.Cobble); O.set(bx, base + 1, bz, B.StoneBrick);
      s.props.push({ t: 'firepit', x: bx + 0.5, y: base + 2, z: bz + 0.5 });
    }
    for (const z of [cz - 4, cz + 4]) s.props.push({ t: 'bench', x: cx - 10, y: base, z: z + 0.5, ry: 0 }, { t: 'bench', x: cx - 6.5, y: base, z: z + 0.5, ry: 0 });
    s.props.push({ t: 'glow', x: cx - 15 + 0.5, y: base + 3, z: cz + 0.5, r: 3 }, { t: 'glow', x: cx + 15.5, y: base + 3, z: cz + 0.5, r: 3 });
  }

  /** Scarth Watch inside: floors every six blocks, a stair up each storey, the count kept on the ground floor. */
  function observatoryInterior(s: Site, cx: number, cz: number, base: number, H: number) {
    const lo = cx - 3, hi = cx + 3, zlo = cz - 3, zhi = cz + 3; // the 7x7 inside of the 9-wide shell
    for (let z = zlo; z <= zhi; z++) for (let x = lo; x <= hi; x++) O.set(x, base - 1, z, (x + z) % 2 ? B.Planks : B.DarkPlanks);
    const storeys = Math.floor(H / 6);
    for (let f = 0; f < storeys; f++) {
      const y0 = base + f * 6;
      // Stairs: six steps along one wall, alternating walls each storey
      const north = f % 2 === 0;
      for (let k = 0; k < 6; k++) {
        const x = north ? lo + k : hi - k, z = north ? zlo : zhi;
        for (let y = y0; y <= y0 + k; y++) O.set(x, y, z, B.DarkPlanks);
      }
      {
        // The floor above (the roof deck over the top storey), open over the stair
        for (let z = zlo; z <= zhi; z++) for (let x = lo; x <= hi; x++) {
          const hole = (north ? z === zlo : z === zhi) && (north ? x >= lo + 2 && x <= lo + 4 : x <= hi - 2 && x >= hi - 4); // headroom over the upper steps
          O.set(x, y0 + 5, z, hole ? B.Air : f === storeys - 1 ? ((x + z) % 2 ? B.StoneBrick : B.Basalt) : B.Planks);
        }
      }
      s.props.push({ t: 'furn', item: 'lamp', x: cx + 0.5, y: y0 + 5, z: cz + 0.5, ry: 0 }, { t: 'glow', x: cx + 0.5, y: y0 + 4, z: cz + 0.5, r: 1.6 });
    }
    s.props.push({ t: 'furn', item: 'desk', x: cx + 0.5, y: base, z: cz + 1.5, ry: Math.PI }, { t: 'furn', item: 'shelves', x: hi + 0.3, y: base, z: cz + 0.5, ry: -Math.PI / 2 }, { t: 'furn', item: 'chest', x: lo + 0.7, y: base, z: cz + 1.5, ry: Math.PI / 2 });
    s.props.push({ t: 'furn', item: 'bed', x: lo + 1, y: base + 6, z: cz + 1.5, ry: Math.PI / 2 }, { t: 'furn', item: 'shelves', x: hi + 0.3, y: base + 6, z: cz - 1.5, ry: -Math.PI / 2 });
    for (const [bx, bz] of [[cx, cz + 1], [cx + 1, cz + 1]]) block2(bx, bz, base);
  }

  // ---------------------------------------------------------------- Small POIs
  /** Weathered stone: mostly dressed, some mossy, some rough, chosen per block. */
  function weathered(x: number, y: number, z: number, seed: number, mossy = 0.3): number {
    const h = hash2(x * 7 + y, z, seed);
    return h < mossy ? B.MossyStone : h < mossy + 0.15 ? B.MossyCobble : h < 0.85 ? B.StoneBrick : B.Cobble;
  }
  /** A low heap of fallen stone, a couple of blocks across. */
  function rubble(x: number, z: number, seed: number, mat?: number) {
    const n = 2 + Math.floor(hash2(x, z, seed) * 4);
    for (let i = 0; i < n; i++) {
      const px = x + Math.floor((hash2(i, x, seed + 1) - 0.5) * 3), pz = z + Math.floor((hash2(i, z, seed + 2) - 0.5) * 3);
      const g = heightAt(px, pz);
      O.set(px, g, pz, mat ?? weathered(px, g, pz, seed, 0.5));
      if (i === 0 && hash2(px, pz, seed + 3) < 0.5) O.set(px, g + 1, pz, B.MossyCobble);
    }
  }

  /** A ring of standing stones with lintels on some pairs, an altar slab, a fallen stone and a cairn. */
  /**
   * King Shep's statue (owner 2026-11-04): a giant blocky ram lying down in the grass, facing east, built of wool
   * with a dark face, white eyes, a pink nose, ears out at the sides and its hooves folded under it. A doorway in
   * its south flank opens into its belly: a room with a straw bed, a throne and candles, where King Shep holds
   * court. Twenty strides north-west, the ruined fold where the ram he was came to his end.
   */
  /**
   * A jumping puzzle (data/jumpPuzzles.ts): a spiral of steps a jump apart round a core, rising a block at a
   * time, with a landing every sixth step to catch your breath and, past the first loop, the odd narrow
   * post or longer hop on the level, up to a flat top with the chest. What it's made of is its story's:
   * vermilion posts round a mossy rock for the fox; a dead ash's trunk and branches for the wanderer;
   * basalt stacks out of the sea for the selkie; a hut on two hen's legs.
   */
  function buildPuzzle(s: Site, ground: number, p: JumpPuzzle) {
    const cx = Math.floor(p.x), cz = Math.floor(p.z), sea = p.theme === 'selkie';
    // the foot: the ground, or level with the water for the stacks
    const base = sea ? SEA - 1 : ground, TOP = base + p.top;
    rect(s, cx - 16, cz - 16, cx + 16, cz + 16);
    if (!sea) for (let x = cx - 15; x <= cx + 15; x++) for (let z = cz - 15; z <= cz + 15; z++) if (Math.hypot(x - cx, z - cz) < 15) clearUp(x, z, Math.min(base, heightAt(x, z)), TOP + 8);
    const floorAt = (x: number, z: number) => Math.min(heightAt(x, z), base) - 1;
    const core = p.theme === 'fox' ? B.StoneBrick : p.theme === 'ash' ? B.OakLog : p.theme === 'selkie' ? B.Basalt : B.OakLog;
    // The core: a rock, a trunk, a stack; for the hut, its two legs
    if (p.theme === 'hut') {
      for (const lx of [-2, 1]) {
        for (let y = floorAt(cx + lx, cz) ; y < TOP - 1; y++) {
          // (the knee: the leg kinks back halfway up, the way a hen's does)
          const k = y > base + p.top * 0.45 && y < base + p.top * 0.6 ? 1 : 0;
          for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) O.set(cx + lx + dx, y, cz + dz - k, y < base + 3 ? B.Blackstone : B.OakLog);
        }
        // the toes: three forward, one back, black and clawed
        for (const [tx, tz] of [[-1, 3], [0, 3], [1, 3], [0, -2]]) for (let k = 1; k <= 2; k++) O.set(cx + lx + tx + (tx < 0 ? 0 : tx > 0 ? 1 : 0), base, cz + (tz > 0 ? 1 + k : -k), B.Blackstone);
      }
    } else {
      for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) {
        if (Math.hypot(dx, dz) > 2.6) continue;
        for (let y = floorAt(cx + dx, cz + dz); y < TOP - 1; y++) {
          let id: number = core;
          if (p.theme === 'fox' && hash2(cx + dx, y + cz + dz, 401) < 0.3) id = B.MossyStone;
          if (p.theme === 'selkie' && y < SEA + 1 && hash2(cx + dx, y, 403) < 0.4) id = B.Stone;
          O.set(cx + dx, y, cz + dz, id);
        }
      }
    }
    // The spiral of steps
    let a = 0, y = base, i = 0;
    const R = 6;
    /** Every step's cells so far, by column: the height of the highest step there. */
    const stepTop = new Map<string, number>();
    while (y < TOP - 1) {
      const rest = i % 6 === 5, hard = i > 10 && i % 4 === 2 && !rest;
      // (the stacks wind inward as they climb, so none stands over a lower one: they go down to the sea bed)
      const r = sea ? 14 - (8.5 * (y - base)) / p.top : R;
      const size = rest ? 3 : hard ? 1 : 2;
      const px = Math.round(cx + Math.cos(a) * r - (size - 1) / 2), pz = Math.round(cz + Math.sin(a) * r - (size - 1) / 2);
      for (let dx = 0; dx < size; dx++) for (let dz = 0; dz < size; dz++) {
        const x = px + dx, z = pz + dz;
        if (p.theme === 'selkie') {
          // a stack from the sea bed, gravel-topped, white where the birds sit
          for (let yy = floorAt(x, z); yy <= y; yy++) O.set(x, yy, z, yy === y ? (hash2(x, z, 407) < 0.3 ? B.Snow : B.Gravel) : yy < SEA - 2 ? B.Stone : B.Basalt);
        } else if (p.theme === 'ash') {
          O.set(x, y, z, B.OakLog);
        } else if (p.theme === 'fox') {
          O.set(x, y, z, B.Planks);
        } else {
          O.set(x, y, z, B.DarkPlanks);
        }
      }
      // What holds it up
      const mx = px + Math.floor(size / 2), mz = pz + Math.floor(size / 2);
      // (a vermilion stilt under it, five blocks at most, so it never stands in the way of the loop below)
      // (and never down into a lower step, or the two blocks over it a body needs)
      if (p.theme === 'fox') { const low = stepTop.get(px + ',' + pz); for (let yy = y - 1; yy >= Math.max(floorAt(px, pz), y - 5) && (low === undefined || yy > low + 2); yy--) O.set(px, yy, pz, B.TerraOrange); }
      for (let dx = 0; dx < size; dx++) for (let dz = 0; dz < size; dz++) stepTop.set((px + dx) + ',' + (pz + dz), y);
      if (p.theme === 'ash') {
        // a branch out from the trunk to it
        const d = Math.hypot(mx - cx, mz - cz);
        for (let t = 2.4; t < d - 0.6; t += 0.5) O.set(Math.round(cx + ((mx - cx) * t) / d), y, Math.round(cz + ((mz - cz) * t) / d), B.OakLog);
      }
      if (rest && p.theme === 'fox') s.props.push({ t: 'lantern', x: px + 0.5, y: y + 1, z: pz + 0.5, ry: a });
      if (rest && p.theme === 'hut') s.props.push({ t: 'lantern', x: px + 0.5, y: y + 1, z: pz + 0.5, ry: a });
      a += (rest ? 3.4 : hard ? 2.8 : 3.0) / r;
      if (!rest && !hard) y++;
      i++;
    }
    // The top, and the chest on it (data/content/jumpPuzzles.ts)
    if (p.theme === 'hut') {
      // the hut: a log cabin on its legs, a door on every side (it turns its back on the rude), a thatch roof
      for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) {
        O.set(cx + dx, TOP - 1, cz + dz, B.Planks);
        const edge = Math.abs(dx) === 3 || Math.abs(dz) === 3;
        for (let yy = TOP; yy < TOP + 3; yy++) O.set(cx + dx, yy, cz + dz, edge && !((dx === 0 || dz === 0) && yy < TOP + 2) ? (Math.abs(dx) === 3 && Math.abs(dz) === 3 ? B.OakLog : B.Planks) : B.Air);
      }
      for (let k = 0; k < 4; k++) for (let dx = -4 + k; dx <= 4 - k; dx++) for (let dz = -4 + k; dz <= 4 - k; dz++) O.set(cx + dx, TOP + 3 + k, cz + dz, B.Thatch);
      O.set(cx, TOP + 7, cz, B.Thatch);
      // a walk round the outside, for the last step to land on from wherever it comes
      for (let dx = -4; dx <= 4; dx++) for (let dz = -4; dz <= 4; dz++) if (Math.abs(dx) === 4 || Math.abs(dz) === 4) O.set(cx + dx, TOP - 1, cz + dz, B.Planks);
    } else {
      for (let dx = -4; dx <= 4; dx++) for (let dz = -4; dz <= 4; dz++) {
        if (Math.hypot(dx, dz) > 3.9) continue;
        O.set(cx + dx, TOP - 1, cz + dz, p.theme === 'fox' ? B.Planks : p.theme === 'ash' ? B.OakLog : B.Grass);
      }
      if (p.theme === 'fox') {
        // a little shrine gate over the chest: two vermilion posts and a black lintel
        for (const dx of [-2, 2]) for (let yy = TOP; yy < TOP + 3; yy++) O.set(cx + dx, yy, cz - 2, B.TerraOrange);
        for (let dx = -3; dx <= 3; dx++) O.set(cx + dx, TOP + 3, cz - 2, B.Blackstone);
        for (let dx = -2; dx <= 2; dx++) O.set(cx + dx, TOP + 2, cz - 2, dx === 0 ? B.TerraOrange : B.Air);
        s.props.push({ t: 'lantern', x: cx - 1.5, y: TOP, z: cz + 1.5, ry: 0 }, { t: 'lantern', x: cx + 2.5, y: TOP, z: cz + 1.5, ry: 0 });
      }
      if (p.theme === 'ash') {
        // the crown: dead branches reaching up and out round the wanderer's seat
        for (let k = 0; k < 7; k++) {
          const b = (k / 7) * Math.PI * 2 + 0.3;
          for (let t = 2; t < 7; t++) O.set(Math.round(cx + Math.cos(b) * t), TOP + Math.floor(t * 0.7), Math.round(cz + Math.sin(b) * t), B.OakLog);
        }
      }
    }
    s.props.push({ t: 'furn', item: 'chest', x: cx + 0.5, y: TOP, z: cz + 0.5, ry: 0 });
    // The fox's gates at the foot, leading in from three sides
    if (p.theme === 'fox') for (const g of [0, 2.1, 4.2]) {
      const gx = Math.round(cx + Math.cos(g) * 11), gz = Math.round(cz + Math.sin(g) * 11);
      const ax = Math.round(-Math.sin(g) * 2), az = Math.round(Math.cos(g) * 2);
      const gy = heightAt(gx, gz);
      for (const sd of [-1, 1]) for (let yy = gy; yy < gy + 4; yy++) O.set(gx + ax * sd, yy, gz + az * sd, B.TerraOrange);
      for (let k = -3; k <= 3; k++) O.set(gx + Math.round((ax * k) / 2), gy + 4, gz + Math.round((az * k) / 2), B.Blackstone);
    }
    // The sign at the foot (the first stack, for the selkie's)
    const sx = Math.round(cx + Math.cos(-0.6) * 10), sz = Math.round(cz + Math.sin(-0.6) * 10);
    // (the stacks have none: there's no foot to stand a post on, only sea)
    if (!sea) s.props.push({ t: 'sign', x: sx + 0.5, y: heightAt(sx, sz), z: sz + 0.5, ry: 0, text: p.sign });
  }

  function buildKingShep(s: Site, base: number) {
    const x0 = s.x, z0 = s.z, Y = base;
    const put = (x: number, y: number, z: number, id: number) => O.set(x0 + x, Y + y, z0 + z, id);
    // the body: twelve long, seven wide, seven high, hollow
    for (let x = -6; x <= 5; x++) for (let z = -3; z <= 3; z++) for (let y = 0; y <= 6; y++) {
      const shell = x === -6 || x === 5 || z === -3 || z === 3 || y === 6;
      put(x, y, z, shell ? B.Wool : B.Air);
    }
    for (let x = -5; x <= 4; x++) for (let z = -2; z <= 2; z++) put(x, -1, z, B.Planks);
    // the fleece over the shoulders and rump, a little proud of the body
    for (let x = -5; x <= 4; x++) for (let z = -2; z <= 2; z++) if ((x + z) % 3 === 0) put(x, 7, z, B.Wool);
    // the folded legs: dark hooves out at the four corners
    for (const [lx, lz] of [[-5, -4], [-5, 4], [3, -4], [3, 4]]) for (let y = 0; y <= 1; y++) for (let dx = 0; dx <= 1; dx++) put(lx + dx, y, lz, B.Blackstone);
    // the head: five on a side, the face to the east, raised a little off the body
    for (let x = 6; x <= 10; x++) for (let z = -2; z <= 2; z++) for (let y = 3; y <= 8; y++) put(x, y, z, x >= 8 && y <= 7 ? B.Blackstone : B.Wool);
    // the eyes (white, the pupil to the front), the pink nose, and the ears
    for (const sz of [-1, 1]) { put(10, 6, sz * 2, B.Plaster); put(10, 6, sz, B.Blackstone); put(10, 7, sz * 2, B.Blackstone); }
    put(10, 4, 0, B.RosePlaster); put(10, 4, -1, B.RosePlaster); put(10, 4, 1, B.RosePlaster);
    for (const sz of [-1, 1]) { put(8, 7, sz * 3, B.Blackstone); put(8, 7, sz * 4, B.Blackstone); }
    // a stubby tail
    put(-7, 4, 0, B.Wool); put(-7, 5, 0, B.Wool);
    // the door in the south flank, and a step down into the belly
    for (let y = 0; y <= 2; y++) { put(-1, y, 3, B.Air); put(0, y, 3, B.Air); }
    // inside: a straw bed, a throne, candles, a lamp
    for (let x = -5; x <= -3; x++) for (let z = -2; z <= -1; z++) put(x, 0, z, B.Hay);
    s.props.push({ t: 'furn', item: 'chair', x: x0 + 4.5, y: Y, z: z0 + 0.5, ry: -Math.PI / 2 });
    s.props.push({ t: 'furn', item: 'candles', x: x0 + 3.5, y: Y, z: z0 - 1.5, ry: 0 }, { t: 'furn', item: 'candles', x: x0 + 3.5, y: Y, z: z0 + 2.5, ry: 1 });
    s.props.push({ t: 'furn', item: 'lamp', x: x0 + 0.5, y: Y + 4.6, z: z0 + 0.5, ry: 0 });
    s.props.push({ t: 'sign', x: x0 - 0.5, y: heightAt(x0 - 1, z0 + 6), z: z0 + 6.2, ry: 0, text: 'THE KINGDOM OF SHEP\nKneel' });
    // the old fold, twenty strides south-east: a ring of tumbled dry-stone walling, the gate gone
    const fx = x0 - 20, fz = z0 - 14, fy = Math.floor(heightAt(fx, fz));
    for (let a = 0; a < 40; a++) {
      const t = (a / 40) * Math.PI * 2;
      if (t > 0.2 && t < 0.75) continue;
      const wx = Math.round(fx + Math.cos(t) * 5), wz = Math.round(fz + Math.sin(t) * 5), h = Math.floor(heightAt(wx, wz));
      O.set(wx, h, wz, B.MossyCobble);
      if ((a * 7) % 3) O.set(wx, h + 1, wz, B.MossyCobble);
    }
    void fy;
  }

  function buildStones(s: Site, x: number, z: number, base: number) {
    const n = 9, R = 7;
    const tops: number[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + hash2(x, z, 130) * 0.6;
      const px = Math.round(x + Math.cos(a) * R), pz = Math.round(z + Math.sin(a) * R);
      const fallen = hash2(px, pz, 132) < 0.12;
      const hgt = fallen ? 1 : 4 + Math.floor(hash2(px, pz, 131) * 2);
      tops.push(fallen ? -1 : hgt);
      // Each upright is two blocks wide along the ring
      const tx = Math.round(-Math.sin(a)), tz = Math.round(Math.cos(a));
      for (const k of [0, 1]) for (let y = heightAt(px + tx * k, pz + tz * k) - 1; y < base + hgt; y++) O.set(px + tx * k, y, pz + tz * k, weathered(px + k, y, pz, 133, 0.35));
      if (fallen) for (let k = 2; k < 5; k++) O.set(px + Math.round(Math.cos(a)) * k, heightAt(px, pz), pz + Math.round(Math.sin(a)) * k, B.MossyStone);
    }
    // Lintels over neighbouring uprights of equal height: the trilithons
    for (let i = 0; i < n; i += 3) {
      const j = (i + 1) % n;
      if (tops[i] < 3 || tops[j] < 3) continue;
      const a0 = (i / n) * Math.PI * 2 + hash2(x, z, 130) * 0.6, a1 = (j / n) * Math.PI * 2 + hash2(x, z, 130) * 0.6;
      const y = base + Math.min(tops[i], tops[j]);
      for (let t = 0; t <= 6; t++) {
        const a = a0 + ((a1 - a0) * t) / 6;
        O.set(Math.round(x + Math.cos(a) * R), y, Math.round(z + Math.sin(a) * R), B.Stone);
      }
    }
    // The altar: a long slab on two blocks, with offerings
    for (const dx of [-1, 0, 1]) { O.set(x + dx, base, z, dx === 0 ? B.Air : B.StoneBrick); O.set(x + dx, base + 1, z, B.Stone); }
    s.props.push({ t: 'glow', x: x + 0.5, y: base + 2.2, z: z + 0.5, r: 1.6 }, { t: 'crate', x: x + 0.3, y: base + 2, z: z + 0.5, ry: 0.4 });
    // Worn ground inside the ring, and a cairn outside it
    for (let dz = -R + 1; dz < R; dz++) for (let dx = -R + 1; dx < R; dx++) {
      if (Math.hypot(dx, dz) > R - 1.5 || hash2(x + dx, z + dz, 134) > 0.35) continue;
      O.set(x + dx, heightAt(x + dx, z + dz) - 1, z + dz, hash2(dx, dz, 135) < 0.5 ? B.Path : B.Gravel);
    }
    const cx = x + R + 4, cz = z - 2;
    for (let y = 0; y < 3; y++) for (let dz = -1 + y; dz <= 1 - y; dz++) for (let dx = -1 + y; dx <= 1 - y; dx++) O.set(cx + dx, heightAt(cx, cz) + y, cz + dz, y === 2 ? B.MossyStone : B.Cobble);
    rect(s, x - R - 6, z - R - 3, x + R + 6, z + R + 3);
    s.impostor.push({ x: x + 0.5, y: base + 2, z: z + 0.5, w: R * 2, h: 4, d: R * 2, color: '#8a8f86' });
  }

  /** A wayside shrine on a stepped platform: four columns under a slate roof, the lamp in the middle. */
  function buildShrine(s: Site, x: number, z: number, base: number) {
    for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) {
      const r = Math.max(Math.abs(dx), Math.abs(dz));
      foundation(x + dx, z + dz, base, B.Cobble);
      clearUp(x + dx, z + dz, base, base + 9);
      if (r === 4) O.set(x + dx, base - 1, z + dz, hash2(dx, dz, 140) < 0.3 ? B.MossyCobble : B.Cobble);       // the court, at ground level
      else if (r === 3) O.set(x + dx, base, z + dz, B.StoneBrick);                                                 // first step
      else { O.set(x + dx, base, z + dz, B.StoneBrick); O.set(x + dx, base + 1, z + dz, (dx + dz) % 2 === 0 ? B.StoneBrick : B.Cobble); } // the floor
    }
    // Columns with a cap and a base, at the corners of the floor
    for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
      O.set(x + dx, base + 2, z + dz, B.Cobble);
      for (let y = base + 3; y < base + 6; y++) O.set(x + dx, y, z + dz, B.StoneBrick);
      O.set(x + dx, base + 6, z + dz, B.Cobble);
    }
    // Beams between the column caps, carrying the roof
    for (let k = -2; k <= 2; k++) for (const [ax, az] of [[k, -2], [k, 2], [-2, k], [2, k]]) O.set(x + ax, base + 6, z + az, B.DarkPlanks);
    s.props.push({ t: 'roof', x: x + 0.5, y: base + 7, z: z + 0.5, len: 6, span: 6, rise: 2.6, ry: 0, mat: 'slate' });
    s.props.push({ t: 'lantern', x: x + 0.5, y: base + 2, z: z + 0.5 });
    // A low wall round the court, open to the south, with a carved waymarker beside the gap
    for (let k = -4; k <= 4; k++) for (const [ax, az] of [[k, -5], [-5, k], [5, k], [k, 5]]) {
      if (az === 5 && Math.abs(ax) <= 1) continue;
      const g = heightAt(x + ax, z + az);
      O.set(x + ax, g, z + az, hash2(ax, az, 141) < 0.4 ? B.MossyCobble : B.Cobble);
    }
    for (let y = 0; y < 3; y++) O.set(x + 2, heightAt(x + 2, z + 6) + y, z + 6, y === 2 ? B.MossyStone : B.StoneBrick);
    s.props.push({ t: 'bench', x: x - 3.5, y: base, z: z + 0.5, ry: Math.PI / 2 }, { t: 'bench', x: x + 4.5, y: base, z: z + 0.5, ry: Math.PI / 2 });
    s.props.push({ t: 'glow', x: x - 1.2, y: base + 2.3, z: z - 1.5, r: 1 }, { t: 'glow', x: x + 2.2, y: base + 2.3, z: z - 1.5, r: 1 });
    rect(s, x - 6, z - 6, x + 6, z + 7);
    s.impostor.push({ x: x + 0.5, y: base + 4, z: z + 0.5, w: 6, h: 8, d: 6, color: '#7a7f88' });
  }

  /**
   * A round ruined watchtower: a broken shell with a doorway on the south, a floor's worth of beams
   * still in place, ivy on the north face, fallen stone and a stub of its outer wall.
   */
  function buildRuinTower(s: Site, x: number, z: number, base: number) {
    const R = 3.6;
    for (let dz = -5; dz <= 5; dz++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dz);
      if (d > R + 0.4) continue;
      const px = x + dx, pz = z + dz;
      foundation(px, pz, base, B.StoneBrick);
      O.set(px, base - 1, pz, d < R - 0.9 ? (hash2(dx, dz, 144) < 0.5 ? B.Gravel : B.Cobble) : B.StoneBrick);
      if (d < R - 0.9) { clearUp(px, pz, base, base + 16); continue; }
      // Wall height falls away on one side, as if the top had come down that way
      const fall = Math.max(0, Math.cos(Math.atan2(dz, dx) - 0.8)) * 7;
      const top = base + 14 - Math.floor(fall + hash2(px, pz, 145) * 3);
      for (let y = base; y < top; y++) {
        const door = dz >= R - 1.2 && Math.abs(dx) <= 0 && y < base + 3;
        const slit = (y - base) % 5 === 3 && Math.abs(dx) === 0 && Math.abs(dz) > 2;
        O.set(px, y, pz, door ? B.Air : slit && dz < 0 ? B.Air : weathered(px, y, pz, 146, 0.25));
      }
      clearUp(px, pz, top, base + 18);
      if (dz < -1 && hash2(px, pz, 147) < 0.6) for (let y = base + 2; y < top - 1; y++) if (hash2(px, y, 148) < 0.5) O.set(px, y, pz - 1, B.OakLeaves); // ivy
    }
    // Beams of the first floor, some missing
    for (let dx = -2; dx <= 2; dx++) for (const dz of [-1, 1]) if (hash2(x + dx, z + dz, 149) < 0.7) O.set(x + dx, base + 5, z + dz, B.DarkPlanks);
    for (let dx = -1; dx <= 1; dx += 2) for (let dz = -2; dz <= 2; dz++) if (hash2(x + dx, z + dz, 150) < 0.5) O.set(x + dx, base + 5, z + dz, B.Planks);
    // Lintel over the doorway
    O.set(x, base + 3, z + 3, B.Cobble); O.set(x - 1, base + 3, z + 3, B.Cobble); O.set(x + 1, base + 3, z + 3, B.Cobble);
    // Fallen stone round the foot, and a stub of the outer wall
    for (let i = 0; i < 7; i++) {
      const a = hash2(i, x, 151) * Math.PI * 2, r = 5 + hash2(i, z, 152) * 4;
      rubble(Math.round(x + Math.cos(a) * r), Math.round(z + Math.sin(a) * r), 153 + i);
    }
    for (let k = -6; k <= 4; k++) {
      const wx = x + k, wz = z - 8, g = heightAt(wx, wz);
      const h = Math.floor(hash2(wx, wz, 154) * 3) + (k < -2 ? 1 : 0);
      for (let y = g - 1; y < g + h; y++) O.set(wx, y, wz, weathered(wx, y, wz, 155, 0.4));
    }
    rect(s, x - 9, z - 9, x + 9, z + 9);
    s.impostor.push({ x: x + 0.5, y: base + 6, z: z + 0.5, w: 7, h: 12, d: 7, color: '#8a8a88' });
  }

  /**
   * A ruined building complex: an enclosing wall with a gateway, rooms inside with doorways, a row of
   * broken columns, patches of the old floor, and fallen stone. `mat` sets the local stone.
   */
  function buildRuinWalls(s: Site, x: number, z: number, base: number, mat: number) {
    const mossy = mat === B.MossyCobble;
    const wallAt = (wx: number, wz: number, h: number) => {
      const g = heightAt(wx, wz);
      for (let y = g - 1; y < base + h; y++) {
        const r = hash2(wx * 3 + y, wz, 156);
        O.set(wx, y, wz, r < 0.35 ? B.StoneBrick : r < 0.5 ? (mossy ? B.MossyStone : B.TerraCream) : mat);
      }
    };
    const heightAlong = (wx: number, wz: number, maxH: number) => Math.floor(hash2(wx, wz, 151) * maxH * 0.6 + (hash2(Math.floor(wx / 4), Math.floor(wz / 4), 157) * maxH * 0.6));
    // Enclosure, 17 across, gateway in the south side
    for (let i = -8; i <= 8; i++) for (const [ax, az] of [[i, -8], [i, 8], [-8, i], [8, i]]) {
      if (az === 8 && Math.abs(ax) <= 1) continue;
      wallAt(x + ax, z + az, heightAlong(x + ax, z + az, 6));
    }
    for (const gx of [-2, 2]) for (let y = heightAt(x + gx, z + 8) - 1; y < base + 6; y++) O.set(x + gx, y, z + 8, B.StoneBrick); // gate piers
    for (let gx = -2; gx <= 2; gx++) O.set(x + gx, base + 6, z + 8, B.Stone);
    // Inner rooms: a cross wall with doorways, and a corner room
    for (let i = -7; i <= 7; i++) if (Math.abs(i) > 1) wallAt(x + i, z - 1, heightAlong(x + i, z - 1, 5));
    for (let i = -7; i <= -2; i++) if (i !== -4) wallAt(x + 2, z + i, heightAlong(x + 2, z + i, 4));
    // Old floor, lifted in places
    for (let dz = -7; dz <= 7; dz++) for (let dx = -7; dx <= 7; dx++) {
      if (hash2(x + dx, z + dz, 158) < 0.55) O.set(x + dx, heightAt(x + dx, z + dz) - 1, z + dz, (dx + dz) % 2 === 0 ? B.StoneBrick : mossy ? B.MossyCobble : B.TerraCream);
    }
    // Columns down the south court, some whole, some broken
    for (const cxo of [-5, -2, 2, 5]) {
      const h = hash2(x + cxo, z, 159) < 0.4 ? 1 + Math.floor(hash2(cxo, z, 160) * 2) : 5;
      for (let y = base; y < base + h; y++) O.set(x + cxo, y, z + 4, y === base ? B.Cobble : B.StoneBrick);
      if (h === 5) O.set(x + cxo, base + 5, z + 4, B.Cobble);
    }
    for (let i = 0; i < 8; i++) rubble(x + Math.floor((hash2(i, x, 161) - 0.5) * 22), z + Math.floor((hash2(i, z, 162) - 0.5) * 22), 163 + i);
    if (mossy) for (let i = 0; i < 6; i++) O.set(x - 6 + Math.floor(hash2(i, 1, 164) * 12), base, z - 6 + Math.floor(hash2(i, 2, 164) * 12), B.Glowcap);
    rect(s, x - 10, z - 10, x + 10, z + 10);
  }

  /** A star-fall crater: a basalt rim, crystal spires at the heart, shards and crystal-shot boulders. */
  function buildCrystals(s: Site, x: number, z: number, base: number) {
    const R = 7;
    for (let dz = -R - 1; dz <= R + 1; dz++) for (let dx = -R - 1; dx <= R + 1; dx++) {
      const d = Math.hypot(dx, dz);
      if (d > R + 1) continue;
      const px = x + dx, pz = z + dz, g = heightAt(px, pz);
      if (d > R - 0.5) { O.set(px, g, pz, hash2(px, pz, 165) < 0.6 ? B.Basalt : B.Stone); continue; } // the rim
      const dip = Math.round((1 - d / R) * 2.2);
      for (let y = g - dip; y < g; y++) O.set(px, y, pz, B.Air);
      O.set(px, g - dip - 1, pz, hash2(px, pz, 166) < 0.25 ? B.Crystal : B.Basalt);
    }
    // The heart: spires leaning out from the middle
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2 + hash2(x, z, 167), lean = k === 0 ? 0 : 0.35;
      const hgt = k === 0 ? 8 : 3 + Math.floor(hash2(k, x, 168) * 4);
      const ox = k === 0 ? 0 : Math.round(Math.cos(a) * 2), oz = k === 0 ? 0 : Math.round(Math.sin(a) * 2);
      const floor = heightAt(x, z) - 3;
      for (let y = 0; y < hgt; y++) {
        const px = x + ox + Math.round(Math.cos(a) * lean * y), pz = z + oz + Math.round(Math.sin(a) * lean * y);
        O.set(px, floor + y, pz, B.Crystal);
        if (y < hgt / 2 && k === 0) for (const [ddx, ddz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) O.set(px + ddx, floor + y, pz + ddz, B.Crystal);
      }
    }
    // Shards and boulders around the crater
    for (let k = 0; k < 9; k++) {
      const a = hash2(k, z, 169) * Math.PI * 2, r = R + 2 + hash2(k, x, 170) * 5;
      const px = Math.round(x + Math.cos(a) * r), pz = Math.round(z + Math.sin(a) * r), g = heightAt(px, pz);
      if (k % 3 === 0) { for (let y = 0; y < 2; y++) for (const [ddx, ddz] of [[0, 0], [1, 0], [0, 1]]) O.set(px + ddx, g + y, pz + ddz, y === 1 && ddx + ddz === 0 ? B.Crystal : B.Basalt); }
      else for (let y = 0; y < 1 + (k % 3); y++) O.set(px, g + y, pz, B.Crystal);
    }
    s.props.push({ t: 'glow', x: x + 0.5, y: base + 2, z: z + 0.5, r: 8, color: '#7fe0f4' }, { t: 'glow', x: x + 0.5, y: base + 5, z: z + 0.5, r: 4, color: '#bff4ff' });
    rect(s, x - R - 7, z - R - 7, x + R + 7, z + R + 7);
    s.impostor.push({ x: x + 0.5, y: base + 3, z: z + 0.5, w: 4, h: 7, d: 4, color: '#7fe0f4' });
  }

  /** A farmstead: the house, a barn, fenced fields in rows, haystacks, a well, a cart and a trough. */
  function buildFarm(s: Site, x: number, z: number, base: number) {
    house(s, x - 12, z - 10, 7, 6, 1, heightAt(x - 9, z - 7), 'thatch', 's');
    house(s, x + 3, z - 12, 10, 7, 1, heightAt(x + 8, z - 9), 'red', 's', { wall: B.Planks, role: 'store', chimney: false });
    pave(x - 6, z - 4, x + 6, z + 3, heightAt(x, z), 'yard');
    // (everything in the yard stands on the yard's own level)
    s.props.push({ t: 'well', x: x + 0.5, y: base, z: z + 0.5 }, { t: 'cart', x: x + 4.5, y: base, z: z + 1.5, ry: 0.6 });
    for (const [bx, bz] of [[x, z], [x - 1, z], [x, z - 1], [x - 1, z - 1]]) { O.set(bx, base, bz, B.Barrier); O.set(bx, base + 1, bz, B.Barrier); }
    // Haystacks by the barn
    for (const [hx, hz, h] of [[x + 14, z - 7, 3], [x + 14, z - 4, 2], [x + 16, z - 6, 2]]) for (let y = 0; y < h; y++) for (const [ddx, ddz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (y < h - 1 || ddx + ddz === 0) O.set(hx + ddx, heightAt(hx, hz) + y, hz + ddz, B.Hay);
    // Fields: furrowed rows, a ditch every fifth row, fenced with a gate on the yard side
    const field = (fx0: number, fz0: number, fx1: number, fz1: number) => {
      for (let fz = fz0 + 1; fz < fz1; fz++) for (let fx = fx0 + 1; fx < fx1; fx++) {
        const g = heightAt(fx, fz);
        clearUp(fx, fz, g, g + 6);
        O.set(fx, g - 1, fz, (fz - fz0) % 5 === 0 ? B.Path : B.Farmland);
      }
      const gx = Math.round((fx0 + fx1) / 2);
      fence(s, fx0, fz0, gx - 1, fz0); fence(s, gx + 1, fz0, fx1, fz0);
      fence(s, fx0, fz1, fx1, fz1); fence(s, fx0, fz0, fx0, fz1); fence(s, fx1, fz0, fx1, fz1);
      rect(s, fx0, fz0, fx1, fz1);
    };
    field(x - 18, z + 6, x - 2, z + 16);
    field(x - 18, z + 18, x + 8, z + 33);
    // A trough and a lamp in the yard
    s.props.push({ t: 'barrel', x: x - 5.5, y: base, z: z + 2.5 }, { t: 'crate', x: x - 4.6, y: base, z: z + 2.8 }, { t: 'lantern', x: x - 3.5, y: base, z: z - 2.5 });
    rect(s, x - 20, z - 14, x + 18, z + 35);
  }

  /** A stable outside a town: the block to one side of a yard, a paddock to the other, a sign by the road. */
  function buildStable(s: Site, st: StableDef) {
    const W = (u: number, v: number) => stableAt(st, u, v);
    const box = (u0: number, v0: number, u1: number, v1: number): [number, number, number, number] => {
      const [ax, az] = W(u0, v0), [bx, bz] = W(u1, v1);
      return [Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz)];
    };
    const far = st.id === 'st-cragsby' || st.id === 'st-holme' || st.id === 'st-scarrow';
    // The block: eleven across and six deep, its doors to the road
    const [hx0, hz0, hx1, hz1] = box(-12, -8, -2, -3);
    house(s, hx0, hz0, hx1 - hx0 + 1, hz1 - hz0 + 1, 1, Math.floor(heightAt((hx0 + hx1) / 2, (hz0 + hz1) / 2)), far ? 'slate' : 'thatch', st.face, { wall: B.Planks, role: 'store', chimney: false });
    // The yard in front of it
    const [yx0, yz0, yx1, yz1] = box(-12, -2, 0, 4);
    pave(yx0, yz0, yx1, yz1, Math.floor(heightAt(st.x, st.z)), 'yard');
    // The paddock, with a gap for a gate on the road side
    const corner = (u: number, v: number) => W(u, v);
    const line = (a: [number, number], b: [number, number]) => fence(s, a[0], a[1], b[0], b[1]);
    line(corner(1, -9), corner(12, -9));
    line(corner(12, -9), corner(12, 2));
    line(corner(1, -9), corner(1, 2));
    line(corner(1, 2), corner(5, 2));
    line(corner(8, 2), corner(12, 2));
    // Hay by the block, a trough in the paddock, a lantern and the sign by the road
    for (const [u, v, h] of [[-13, -2, 2], [-13, 0, 1]] as const) {
      const [x, z] = W(u, v);
      for (let y = 0; y < h; y++) O.set(x, heightAt(x, z) + y, z, B.Hay);
    }
    const at = (u: number, v: number) => { const [x, z] = W(u, v); return { x: x + 0.5, y: heightAt(x, z), z: z + 0.5 }; };
    s.props.push({ t: 'barrel', ...at(3, 0) }, { t: 'barrel', ...at(4, 0) });
    s.props.push({ t: 'lantern', ...at(-12, 3) });
    s.props.push({ t: 'sign', ...at(1, 4), ry: stableYaw(st), text: st.name });
    const [rx0, rz0, rx1, rz1] = box(-13, -10, 13, 4);
    rect(s, rx0, rz0, rx1, rz1);
  }

  /**
   * A lodging house: a stone front door to a corridor, five rooms off it, windows in every room, a
   * slate roof. An inn (L.inn) is two storeys: a taproom on the ground floor with a bar, tables, a
   * hearth and the stair, and the same five rooms off a corridor upstairs.
   */
  /** A building already standing let as rooms (lodgings.ts 'rooms'): a chest in each room and the board by the street. */
  function furnishLetRooms(s: Site, L: LodgingDef) {
    for (const r of L.rooms!) s.props.push({ t: 'furn', item: 'chest', x: r.chest[0] + 0.5, y: r.base, z: r.chest[1] + 0.5, ry: Math.PI / 2 });
    const r0 = L.rooms![0];
    s.props.push({ t: 'sign', x: r0.door[0] + 2.5, y: r0.base, z: L.z + 0.5, ry: Math.PI / 2, text: `ROOMS TO LET\n${L.name}\n${L.rent} marks a week` });
  }
  function buildLodging(s: Site, L: LodgingDef) {
    const ground = lodgeBase(L), base = roomBase(L);
    const W = (u: number, v: number) => lodgeAt(L, u, v);
    const set = (u: number, v: number, y: number, id: number) => { const [x, z] = W(u, v); O.set(x, y, z, id); };
    const doors = new Set(ROOMS.map((r) => r.door.join(',')));
    // The inn's stair: up the corridor's front row from the taproom, three steps and the landing
    const STAIR = [5, 6, 7], stairV = 0;
    for (let v = -LODGE_V; v <= LODGE_V; v++) for (let u = -LODGE_U; u <= LODGE_U; u++) {
      const [x, z] = W(u, v);
      foundation(x, z, ground, B.StoneBrick);
      const edge = Math.abs(u) === LODGE_U || Math.abs(v) === LODGE_V;
      const room = ROOMS.find((r) => u > r.u0 && u < r.u1 && v > r.v0 && v < r.v1);
      if (L.inn) {
        // The taproom: one room the length of the house, boarded, lit by windows, the door to the road
        O.set(x, ground - 1, z, edge ? B.StoneBrick : B.Planks);
        for (let y = ground; y < base - 1; y++) {
          const win = edge && (y === ground + 1) && ((Math.abs(v) === LODGE_V && Math.abs(u) % 3 === 1 && u !== 0) || (Math.abs(u) === LODGE_U && Math.abs(v) % 3 === 1));
          const door = u === 0 && v === LODGE_V && y < ground + 2;
          O.set(x, y, z, edge && !door ? (win ? B.Window : y === ground ? (L.white ? B.Blackstone : B.StoneBrick) : L.white ? B.Whitestone : B.Plaster) : B.Air);
        }
        // The upper floor (open over the stair)
        const well = v === stairV && STAIR.includes(u);
        O.set(x, base - 1, z, edge ? B.DarkPlanks : well ? B.Air : room ? B.Planks : B.StoneBrick);
      } else O.set(x, base - 1, z, room ? B.Planks : B.StoneBrick);
      // Walls: the outside, the corridor's two sides, the rooms' partitions and the entrance passage's sides
      const inner = (v === 1 || v === -2) || ((u === -2 || u === 2) && v >= 1) || ((u === -4 || u === 4) && v <= -2);
      const wall = edge || inner;
      const doorway = doors.has(`${u},${v}`) || (u === 0 && v === LODGE_V && !L.inn) || (Math.abs(u) <= 1 && v === 1);
      for (let y = base; y < base + LODGE_H; y++) {
        let id: number = B.Air;
        if (wall && !(doorway && y < base + 2)) {
          // Windows in the outside walls of each room, a block up
          const win = edge && room === undefined && ROOMS.some((r) => u >= r.u0 && u <= r.u1 && v >= r.v0 && v <= r.v1) && (y === base + 1 || y === base + 2) && ((Math.abs(v) === LODGE_V && Math.abs(u) % 3 === 1) || (Math.abs(u) === LODGE_U && Math.abs(v) === 4));
          id = win ? B.Window : y === base ? (L.white ? B.TerraCream : B.StoneBrick) : edge ? (L.white ? B.Whitestone : B.Plaster) : B.Planks;
        }
        O.set(x, y, z, id);
      }
      O.set(x, base + LODGE_H, z, B.Air);
    }
    if (L.inn) {
      // The steps, each a block higher, the last a block under the landing
      STAIR.forEach((u, k) => { for (let y = ground; y <= ground + k; y++) set(u, stairV, y, B.DarkPlanks); });
      tavernRoom(s, L, ground);
    }
    // The roof, long side to the street
    const [ax, az] = W(-LODGE_U, -LODGE_V), [bx, bz] = W(LODGE_U, LODGE_V);
    const x0 = Math.min(ax, bx), z0 = Math.min(az, bz), w = Math.abs(bx - ax) + 1, d = Math.abs(bz - az) + 1;
    const alongX = L.face === 'n' || L.face === 's';
    s.props.push({ t: 'roof', x: x0 + w / 2, y: base + LODGE_H, z: z0 + d / 2, len: alongX ? w : d, span: alongX ? d : w, rise: roofRise(alongX ? d : w), ry: alongX ? 0 : Math.PI / 2, mat: L.white ? 'red' : 'slate', plain: L.white || undefined });
    // Lamps along the corridor and either side of the front door, the sign by the street, a chest in each room
    const yawOut = { n: Math.PI, s: 0, e: Math.PI / 2, w: -Math.PI / 2 }[L.face];
    const at = (u: number, v: number, y: number) => { const [x, z] = W(u, v); return { x: x + 0.5, y, z: z + 0.5 }; };
    for (const u of [-9, -3, 3, 9]) s.props.push({ t: 'glow', ...at(u, -0.5, base + 3) });
    // The forecourt: level with the taproom floor the width of the front, so nothing at the door is a
    // block up or down (owner 2026-10-30: the Packhorse's door was blocked); a path down its middle
    for (let v = LODGE_V + 1; v <= LODGE_V + 3; v++) for (let u = -5; u <= 5; u++) {
      const [x, z] = W(u, v);
      foundation(x, z, ground, B.Dirt);
      O.set(x, ground - 1, z, Math.abs(u) <= 1 ? B.Path : B.Grass);
      clearUp(x, z, ground, ground + 5);
    }
    for (const u of [-2, 2]) { const [x, z] = W(u, LODGE_V + 1); s.props.push({ t: 'lantern', x: x + 0.5, y: ground, z: z + 0.5 }); }
    { const [x, z] = W(4, LODGE_V + 2); s.props.push({ t: 'sign', x: x + 0.5, y: ground, z: z + 0.5, ry: yawOut, text: L.inn ? L.name : 'Rooms to let' }); }
    if (L.inn) { const [x, z] = W(-4, LODGE_V + 2); s.props.push({ t: 'sign', x: x + 0.5, y: ground, z: z + 0.5, ry: yawOut, text: 'Rooms to let' }); }
    for (const r of ROOMS) s.props.push({ t: 'furn', item: 'chest', ...at(r.chest[0], r.chest[1], base), ry: yawOut });
    if (L.inn) s.props.push({ t: 'smoke', ...at(-10, -2, base + LODGE_H + 4) });
    rect(s, x0 - 1, z0 - 1, x0 + w, z0 + d);
  }

  /**
   * An inn's taproom (see data/content/inns.ts for the keeper): the bar against the back wall with
   * barrels behind it, four tables with benches, the hearth on the end wall, and lamps.
   */
  function tavernRoom(s: Site, L: LodgingDef, ground: number) {
    const W = (u: number, v: number) => lodgeAt(L, u, v);
    const yawOut = { n: Math.PI, s: 0, e: Math.PI / 2, w: -Math.PI / 2 }[L.face];
    const at = (u: number, v: number) => { const [x, z] = W(u, v); return { x: x + 0.5, y: ground, z: z + 0.5 }; };
    const mid = (u0: number, v0: number, u1: number, v1: number) => { const [ax, az] = W(u0, v0), [bx, bz] = W(u1, v1); return { x: (ax + bx) / 2 + 0.5, y: ground, z: (az + bz) / 2 + 0.5 }; };
    const solid = (u: number, v: number, h = 2) => { const [x, z] = W(u, v); for (let y = ground; y < ground + h; y++) O.set(x, y, z, B.Barrier); };
    // The bar, the keeper's place behind it, the barrels on the back wall
    s.props.push({ t: 'furn', item: 'counter', ...mid(-7, -5, -3, -5), ry: yawOut });
    for (let u = -7; u <= -3; u++) solid(u, -5);
    for (const u of [-9, -8, -2, -1]) { s.props.push({ t: 'barrel', ...at(u, -6) }); solid(u, -6); }
    // Tables with a bench either side, clear of the door, the stair and the bar
    for (const [u0, v0] of [[-9, 2], [-4, 3], [3, 4], [8, -4], [-9, -2]] as const) {
      s.props.push({ t: 'furn', item: 'table', ...mid(u0, v0, u0 + 1, v0), ry: yawOut });
      s.props.push({ t: 'furn', item: 'bench', ...mid(u0, v0 + 1, u0 + 1, v0 + 1), ry: yawOut }, { t: 'furn', item: 'bench', ...mid(u0, v0 - 1, u0 + 1, v0 - 1), ry: yawOut + Math.PI });
      solid(u0, v0); solid(u0 + 1, v0);
    }
    // The hearth on the end wall, facing down the room
    s.props.push({ t: 'furn', item: 'hearth', ...at(-10, -2), ry: { n: -Math.PI / 2, s: Math.PI / 2, e: Math.PI, w: 0 }[L.face] + Math.PI / 2 });
    solid(-10, -2);
    for (const u of [-6, 0, 6]) s.props.push({ t: 'glow', ...at(u, 1), y: ground + 2.6 });
  }

  /** A travellers' or workers' camp: tents round a fire with log seats, bedrolls, a lean-to and stores. */
  // ---------------------------------------------------------------- Inkholm (data/inkholm.ts; LORE.md "Inkholm")
  /**
   * Gillsby Staithe: a stone quay out over the shingle to deep water, a lane of cottages up from it,
   * the reek-house at the top where the island's burners kept their bundles, and beyond it a fence
   * and a rope across the lane with the Grey on the far side.
   */
  function buildGillsby(s: Site, base: number) {
    const cx = GILLSBY.x, cz = GILLSBY.z;
    rect(s, cx - 50, cz - 26, cx + 30, cz + 26);
    pave(cx - 28, cz - 1, cx + 22, cz + 1, base, 'yard');
    const homes: [number, number, number, number, 'n' | 's', PropDesc['mat'], number, Role][] = [
      [-20, -10, 7, 6, 's', 'slate', B.StoneBrick, 'home'], [-10, -11, 8, 7, 's', 'thatch', B.Plaster, 'home'], [1, -10, 7, 6, 's', 'slate', B.Plaster, 'home'], [11, -11, 7, 7, 's', 'slate', B.StoneBrick, 'home'],
      [-19, 5, 8, 6, 'n', 'thatch', B.Plaster, 'home'], [-7, 5, 7, 6, 'n', 'slate', B.StoneBrick, 'inn'], [4, 5, 10, 7, 'n', 'slate', B.StoneBrick, 'workshop'],
    ];
    for (const [dx, dz, w, d, door, roof, wall, role] of homes) house(s, cx + dx, cz + dz, w, d, 1, base, roof, door, { wall, role });
    // The reek-house's chimney still smokes: Bryony Kitto keeps a bundle burning on the hearth
    s.props.push({ t: 'smoke', x: cx + 9.5, y: base + 7.5, z: cz + 9.5 });
    for (let i = 0; i < 4; i++) s.props.push({ t: 'crate', x: cx + 15.5 + (i % 2) * 0.9, y: base + (i > 1 ? 0.6 : 0), z: cz + 4.2 + (i % 2) * 0.3, ry: i * 0.4 });
    // The quay: a stone pier out over the shingle, steps down to the boats at its end
    const Q0 = cx - 28, Q1 = cx - 46;
    for (let x = Q1; x <= Q0; x++) for (let z = cz - 2; z <= cz + 2; z++) {
      const g = heightAt(x, z);
      for (let y = Math.min(g, base) - 2; y < base - 1; y++) O.set(x, y, z, hash2(x * 3 + y, z, 841) < 0.3 ? B.MossyCobble : B.StoneBrick);
      O.set(x, base - 1, z, (x + z) % 3 === 0 ? B.Cobble : B.StoneBrick);
      clearUp(x, z, base, base + 8);
      if ((z === cz - 2 || z === cz + 2) && (x - Q1) % 5 === 2) O.set(x, base, z, B.Timber); // bollards
    }
    for (let k = 1; k <= 3; k++) for (let z = cz - 1; z <= cz + 1; z++) {
      const x = Q1 - k;
      for (let y = Math.min(heightAt(x, z), base) - 2; y < base - 1 - k; y++) O.set(x, y, z, B.StoneBrick);
      clearUp(x, z, base - 1 - k, base + 8);
    }
    s.props.push({ t: 'boat', x: Q1 - 3, y: SEA - 0.55, z: cz + 5.5, ry: 0.2 }, { t: 'boat', x: Q1 + 5, y: SEA - 0.55, z: cz - 5.5, ry: -0.15 });
    s.props.push({ t: 'lantern', x: Q1 + 1.5, y: base, z: cz - 1.5 }, { t: 'lantern', x: Q0 - 1.5, y: base, z: cz + 1.5 });
    s.props.push({ t: 'barrel', x: Q0 - 4.5, y: base, z: cz - 1.4 }, { t: 'crate', x: Q0 - 7.5, y: base, z: cz - 1.3, ry: 0.3 }, { t: 'crate', x: Q0 - 7.6, y: base + 0.6, z: cz - 1.3, ry: 0.9 });
    s.props.push({ t: 'notice', x: cx - 3.5, y: base, z: cz - 3, ry: 0 }, { t: 'well', x: cx - 1.5, y: base, z: cz + 3.5 });
    rect(s, cx - 3, cz + 2, cx, cz + 5);
    for (const [x, z] of [[cx - 15.5, cz - 2.5], [cx + 0.5, cz + 2.5], [cx + 17.5, cz - 2.5]]) s.props.push({ t: 'lantern', x, y: base, z });
    // The line: a fence across the top of the village, a rope across the lane, and a board
    fence(s, cx + 24, cz - 22, cx + 24, cz - 3);
    fence(s, cx + 24, cz + 3, cx + 24, cz + 22);
    s.props.push({ t: 'rope', x: cx + 24.5, y: base + 1.15, z: cz - 2.4, ry: -Math.PI / 2, len: 5.8, h: 0, r: 0.25 });
    s.props.push({ t: 'sign', x: cx + 22.5, y: base, z: cz + 4.5, ry: Math.PI / 2, text: 'The Grey. Stop.' });
  }

  /**
   * Black Hythe: Harrowgate & Daughters' ink works on the east shore. Drying sheds for the caps, the
   * vat house and its chimney, the manager's office, open tubs of ink in the yard and the yard black
   * round them, the jetty the ink goes out from, and over a boarded shaft the headframe of the Deep
   * Gill, which went down further than anyone on the Holm wanted it to.
   */
  function buildBlackHythe(s: Site, base: number) {
    const cx = HYTHE.x, cz = HYTHE.z;
    rect(s, cx - 28, cz - 26, cx + 42, cz + 26);
    pave(cx - 22, cz - 20, cx + 20, cz + 20, base, 'yard');
    for (let z = cz - 4; z <= cz + 10; z++) for (let x = cx - 7; x <= cx + 6; x++) if (hash2(x, z, 811) < 0.4 + 0.3 * (1 - Math.hypot(x - cx, z - cz - 3) / 9)) O.set(x, base - 1, z, B.Basalt);
    house(s, cx - 20, cz - 18, 16, 9, 1, base, 'slate', 's', { wall: B.DarkPlanks, role: 'store', front: 'boarded' });
    house(s, cx - 20, cz + 9, 13, 9, 1, base, 'slate', 'n', { wall: B.DarkPlanks, role: 'workshop', front: 'boarded' });
    house(s, cx + 3, cz - 18, 9, 7, 2, base, 'slate', 's', { wall: B.StoneBrick, role: 'office', front: 'quoined' });
    for (let y = base; y < base + 16; y++) for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) O.set(cx + 6 + dx, y, cz + 12 + dz, y >= base + 15 ? B.Cobble : B.StoneBrick);
    s.props.push({ t: 'smoke', x: cx + 7, y: base + 16.5, z: cz + 13 });
    for (let i = 0; i < 6; i++) s.props.push({ t: 'barrel', x: cx - 3.5 + (i % 3) * 2.3, y: base, z: cz + 1.5 + Math.floor(i / 3) * 2.6, ry: i });
    for (let k = 0; k < 3; k++) fence(s, cx + 9, cz - 8 + k * 3, cx + 15, cz - 8 + k * 3);
    // The Deep Gill shaft, boarded over under its headframe
    const sx = cx + 13, sz = cz + 13;
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
      for (let y = base - 10; y < base - 1; y++) O.set(sx + dx, y, sz + dz, B.Air);
      O.set(sx + dx, base - 1, sz + dz, (dx + dz) % 2 ? B.Planks : B.DarkPlanks);
    }
    s.props.push({ t: 'headframe', x: sx + 0.5, y: base, z: sz + 0.5, ry: 0, text: 'HARROWGATE & DAUGHTERS\nThe Deep Gill' });
    // The jetty, out east to deep water: plank deck on timber legs
    for (let x = cx + 21; x <= cx + 40; x++) for (let z = cz - 1; z <= cz + 1; z++) {
      const g = heightAt(x, z);
      if (z !== cz && (x - cx) % 4 === 0) for (let y = Math.min(g, base) - 2; y < base - 1; y++) O.set(x, y, z, B.Timber);
      O.set(x, base - 1, z, B.Planks);
      clearUp(x, z, base, base + 8);
    }
    s.props.push({ t: 'boat', x: cx + 37, y: SEA - 0.55, z: cz + 4.5, ry: 1.3 });
    s.props.push({ t: 'sign', x: cx - 4.5, y: base, z: cz + 21.5, ry: 0, text: 'Black Hythe' });
    s.props.push({ t: 'banner', x: cx + 4.5, y: base + 6, z: cz - 10.6, ry: 0, kind: 'harrow' }, { t: 'banner', x: cx + 10.5, y: base + 6, z: cz - 10.6, ry: 0, kind: 'harrow' });
    for (const [x, z] of [[cx - 10.5, cz - 7.5], [cx + 16.5, cz + 6.5], [cx + 20.5, cz - 1.5]]) s.props.push({ t: 'lantern', x, y: base, z });
  }

  /**
   * Corra Priory on the top of Corra Fell: the roofless nave of the brothers' church, an arcade down
   * one side, Abbot Wystan's tomb in the chancel with its slab cracked and pushed aside, and under it
   * the crypt stair: three flights down to the Undercroft, where the brothers' cells, their ink
   * cistern and, deepest, the Old Bed are (data/inkholm.ts). The Grey grows from the Old Bed.
   */
  function buildPriory(s: Site, base: number) {
    const cx = PRIORY.x, cz = PRIORY.z;
    rect(s, cx - 18, cz - 16, cx + 18, cz + 18);
    for (let z = cz - 9; z <= cz + 9; z++) for (let x = cx - 5; x <= cx + 5; x++) {
      const wall = x === cx - 5 || x === cx + 5 || z === cz - 9 || z === cz + 9;
      O.set(x, base - 1, z, hash2(x, z, 821) < 0.35 ? B.MossyCobble : hash2(x, z, 822) < 0.55 ? B.Cobble : B.Grass);
      clearUp(x, z, base, base + 14);
      if (!wall) continue;
      const gable = z === cz - 9 ? Math.max(0, 4 - Math.abs(x - cx)) : 0;
      const top = base + 7 + gable - Math.floor(Math.max(0, (x - cx) * 0.5 + (z - cz) * 0.25 + hash2(x, z, 823) * 4));
      for (let y = base; y < top; y++) {
        const door = z === cz + 9 && Math.abs(x - cx) <= 1 && y < base + 4;
        const tall = z === cz - 9 && Math.abs(x - cx) <= 1 && y >= base + 3 && y < base + 9;
        const win = (x === cx - 5 || x === cx + 5) && (z - cz) % 4 === 0 && y >= base + 2 && y < base + 5;
        if (!door && !tall && !win) O.set(x, y, z, weathered(x, y, z, 824, 0.35));
      }
    }
    // The arcade down the west side of the nave, some of it fallen
    for (const z of [-6, -2, 2, 6]) { const h = 3 + Math.floor(hash2(cx, cz + z, 825) * 3); for (let y = base; y < base + h; y++) O.set(cx - 3, y, cz + z, B.StoneBrick); }
    // Abbot Wystan's tomb, its slab cracked and pushed aside off the stair
    for (const [x, z] of [[cx - 1, cz - 8], [cx, cz - 8], [cx + 1, cz - 8], [cx - 2, cz - 7], [cx - 3, cz - 7]]) O.set(x, base, z, B.StoneBrick);
    // The crypt stair: three flights and two landings, walled in dressed stone
    const opened: [number, number][] = [];
    const cut = (x: number, z: number, floor: number, wallSides: [number, number][]) => {
      O.set(x, floor - 1, z, B.StoneBrick);
      for (let y = floor; y < Math.min(base, floor + 4); y++) O.set(x, y, z, B.Air);
      if (floor + 4 < base) O.set(x, floor + 4, z, B.StoneBrick);
      for (const [wx, wz] of wallSides) for (let y = floor - 1; y < Math.min(base, floor + 5); y++) O.set(wx, y, wz, weathered(wx, y, wz, 826, 0.25));
    };
    let depth = 0;
    const flight = (x0: number, z0: number, dir: 1 | -1, n: number) => {
      for (let k = 0; k < n; k++, depth++) for (let dx = 0; dx < 3; dx++) {
        const x = cx + x0 + dx, z = cz + z0 + dir * k, f = base - 1 - depth;
        cut(x, z, f, dx === 0 ? [[x - 1, z]] : dx === 2 ? [[x + 1, z]] : []);
      }
    };
    const landing = (x0: number, z0: number, x1: number, z1: number) => {
      for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) cut(cx + x, cz + z, base - 1 - depth, []);
      for (let z = z0 - 1; z <= z1 + 1; z++) for (let x = x0 - 1; x <= x1 + 1; x++) if (x < x0 || x > x1 || z < z0 || z > z1) {
        const k = (cx + x) * 4096 + cz + z;
        if (!stairCells.has(k)) for (let y = base - 2 - depth; y < base + 3 - depth; y++) O.set(cx + x, y, cz + z, weathered(cx + x, y, cz + z, 826, 0.25));
      }
    };
    const stairCells = new Set<number>();
    const mark = (x0: number, z0: number, x1: number, z1: number) => { for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++) for (let x = x0; x <= x1; x++) stairCells.add((cx + x) * 4096 + cz + z); };
    mark(-1, -6, 1, 5); mark(-1, 6, 5, 8); mark(3, 5, 5, -5); mark(3, -8, 9, -6); mark(7, -5, 9, 6);
    flight(-1, -6, 1, 12);
    landing(-1, 6, 5, 8);
    flight(3, 5, -1, 11);
    landing(3, -8, 9, -6);
    flight(7, -5, 1, 12);
    const F = base - 1 - depth + 1;
    void opened;
    // Graves on the fell top east of the church, and fallen stone round it
    for (let i = 0; i < 7; i++) { const x = cx + 9 + (i % 4) * 2, z = cz - 5 + Math.floor(i / 4) * 4 + (i % 2); O.set(x, base, z, i % 3 ? B.StoneBrick : B.MossyStone); }
    for (let i = 0; i < 6; i++) { const a = hash2(i, cx, 827) * Math.PI * 2, r = 11 + hash2(i, cz, 828) * 4; rubble(Math.round(cx + Math.cos(a) * r), Math.round(cz + Math.sin(a) * r), 829 + i); }
    s.props.push({ t: 'glow', x: cx + 0.5, y: base + 1, z: cz - 5.5, r: 2.4, color: '#9ff0d8' });
    buildPrioryUndercroft(s, cx, cz, F === UNDER_F ? F : UNDER_F);
  }

  /** The Undercroft (see buildPriory): its halls dug at UNDER_F under the fell top. */
  function buildPrioryUndercroft(s: Site, cx: number, cz: number, F: number) {
    const CRYPT: DigTheme = { wall: B.StoneBrick, wall2: B.MossyStone, floor: B.Cobble, floor2: B.MossyCobble, light: '#9ff0d8' };
    const BED: DigTheme = { wall: B.Loam, wall2: B.Mycelium, floor: B.Mycelium, floor2: B.Loam, light: '#7affd0' };
    const { hall, run, finish, opened } = digger(s, cx, cz, F, CRYPT);
    for (let x = 7; x <= 9; x++) for (let z = 3; z <= 6; z++) opened(cx + x, cz + z);
    const mob = (x: number, z: number, t: string): [number, number, number, string] => [cx + x + 0.5, F, cz + z + 0.5, t];
    const furn = (item: string, x: number, z: number, ry = 0) => s.props.push({ t: 'furn', item, x: cx + x + 0.5, y: F, z: cz + z + 0.5, ry });
    // The brothers' cells
    run(8, 7, 8, 10);
    hall(2, 11, 16, 22, 5, true);
    for (const [x, z] of [[4, 21], [9, 21], [14, 21]]) furn('bed', x, z, Math.PI);
    furn('candles', 9, 12); furn('desk', 4, 12); furn('shelves', 14, 12);
    // The ink cistern: the brothers' own ink, in a pool still black
    run(1, 16, -6, 16);
    hall(-16, 10, -7, 26, 7);
    for (let z = 14; z <= 22; z++) for (let x = -14; x <= -9; x++) { O.set(cx + x, F - 1, cz + z, B.Water); O.set(cx + x, F - 2, cz + z, B.Water); O.set(cx + x, F - 3, cz + z, B.Basalt); }
    // The Old Bed: a cavern where the Grey grows out of the rock, under stems that reach the roof
    run(-12, 9, -12, 4);
    hall(-34, -22, -6, 3, 10, false, BED);
    for (const [x, z] of [[-29, -17], [-12, -18], [-29, 0], [-11, -1]]) {
      for (let y = F; y < F + 9; y++) for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) O.set(cx + x + dx, y, cz + z + dz, B.MushStem);
      for (let dx = -3; dx <= 4; dx++) for (let dz = -3; dz <= 4; dz++) { const d = Math.hypot(dx - 0.5, dz - 0.5); if (d < 3.6) O.set(cx + x + dx, F + 9, cz + z + dz, d < 2.4 ? B.Gills : B.CapGlow); }
    }
    for (let i = 0; i < 40; i++) {
      const x = -34 + Math.floor(hash2(i, 1, 851) * 29), z = -22 + Math.floor(hash2(i, 2, 851) * 26);
      const side = hash2(i, 3, 851);
      const X = side < 0.25 ? cx - 35 : side < 0.5 ? cx - 5 : cx + x, Z = side < 0.25 || side < 0.5 ? cz + z : side < 0.75 ? cz - 23 : cz + 4;
      O.set(X, F + 1 + Math.floor(hash2(i, 4, 851) * 6), Z, hash2(i, 5, 851) < 0.5 ? B.CapGlow : B.Glowcap);
    }
    // The bed itself: a mound of gill and cap and grey flesh, glowing where it's newest
    const bx = OLD_BED.x - cx, bz = OLD_BED.z - cz;
    for (let dx = -4; dx <= 4; dx++) for (let dz = -4; dz <= 4; dz++) {
      const d = Math.hypot(dx, dz), h = Math.max(0, Math.round(3.2 - d * 0.75 + hash2(dx, dz, 852)));
      for (let y = 0; y < h; y++) O.set(cx + bx + dx, F + y, cz + bz + dz, y === h - 1 ? (hash2(dx, dz + y, 853) < 0.3 ? B.CapGlow : hash2(dx, dz, 854) < 0.5 ? B.Gills : B.CapInk) : B.Mycelium);
    }
    s.props.push({ t: 'glow', x: OLD_BED.x + 0.5, y: F + 4, z: OLD_BED.z + 0.5, r: 3.4, color: '#7affd0' });
    finish();
    const spawns = [mob(7, 14, 'greybrother'), mob(13, 15, 'greybrother'), mob(9, 19, 'greybrother'), mob(-12, 12, 'puffball'), mob(-10, 24, 'puffball'), mob(-15, 19, 'greyed'), mob(-26, -14, 'greybrother'), mob(-26, 0, 'greybrother'), mob(-9, -16, 'puffball')];
    const chest: [number, number, number] = [cx - 31.5, F, cz - 5.5];
    s.props.push({ t: 'furn', item: 'chest', x: chest[0], y: F, z: chest[2], ry: Math.PI / 2 });
    s.act = { kind: 'delve', spawns, boss: mob(-14, -6, 'greyabbot'), chest };
  }

  /** A reek-fire: a ring of standing stones on swept ground round a hearth heaped with reek. */
  function buildReek(s: Site, base: number, r: { x: number; z: number }) {
    const cx = r.x, cz = r.z;
    rect(s, cx - 9, cz - 9, cx + 9, cz + 9);
    for (let dz = -7; dz <= 7; dz++) for (let dx = -7; dx <= 7; dx++) {
      const d = Math.hypot(dx, dz);
      if (d > 7.2) continue;
      foundation(cx + dx, cz + dz, base, B.Dirt);
      O.set(cx + dx, base - 1, cz + dz, d < 2.2 ? B.Cobble : hash2(cx + dx, cz + dz, 832) < 0.5 ? B.Gravel : B.Loam);
      clearUp(cx + dx, cz + dz, base, base + 14);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3, x = Math.round(cx + Math.cos(a) * 4.8), z = Math.round(cz + Math.sin(a) * 4.8);
      for (let y = base; y < base + 2 + (hash2(x, z, 831) < 0.5 ? 1 : 0); y++) O.set(x, y, z, B.MossyStone);
    }
    s.props.push({ t: 'reekhearth', x: cx + 0.5, y: base, z: cz + 0.5, ry: hash2(cx, cz, 833) * 6 });
    O.set(cx, base, cz, B.Barrier);
  }

  /**
   * A bandit fort (data/forts.ts): a log palisade with its gate toward the nearest road and a
   * watchtower either side inside it, tents and a fire in the yard, carts of what they've taken, and
   * the chief's hall at the back: open at the front, the gang's tally over its back wall, their
   * chest under it. Built in a frame of its own: u along the gate wall, v from the back to the gate.
   */
  function buildBanditFort(s: Site, base: number, f: Fort) {
    const cx = f.x, cz = f.z, H = 15;
    let way: [number, number] = [0, 1], bd = 1e9;
    for (const road of WORLD_ROADS) for (const [rx, rz] of road) { const d = Math.hypot(rx - cx, rz - cz); if (d < bd) { bd = d; way = [rx - cx, rz - cz]; } }
    const gz = Math.abs(way[1]) >= Math.abs(way[0]);
    const gs = (gz ? Math.sign(way[1]) : Math.sign(way[0])) || 1;
    const at = (u: number, v: number): [number, number] => (gz ? [cx + u, cz + v * gs] : [cx + v * gs, cz + u]);
    /** A prop's place and its facing (out of the gate when turn is 0). */
    const put = (u: number, v: number): { x: number; z: number } => { const [x, z] = at(u, v); return { x: x + 0.5, z: z + 0.5 }; };
    const out = gz ? (gs > 0 ? 0 : Math.PI) : (gs > 0 ? Math.PI / 2 : -Math.PI / 2);
    const logs = f.region === 'tolmen' || f.region === 'gannet' ? B.PineLog : B.OakLog;
    // The yard, trodden and cleared
    for (let u = -H + 1; u <= H - 1; u++) for (let v = -H + 1; v <= H - 1; v++) {
      const [x, z] = at(u, v);
      foundation(x, z, base);
      const h = hash2(x, z, 303);
      O.set(x, base - 1, z, h < 0.55 ? B.Path : h < 0.8 ? B.Dirt : B.Gravel);
      clearUp(x, z, base, base + 12);
    }
    // The palisade: logs four and five high, the gate three wide under a lintel between tall posts
    for (let u = -H; u <= H; u++) for (let v = -H; v <= H; v++) {
      if (Math.abs(u) !== H && Math.abs(v) !== H) continue;
      const [x, z] = at(u, v);
      foundation(x, z, base, logs);
      const gate = v === H && Math.abs(u) <= 1, post = v === H && Math.abs(u) === 2;
      const top = post ? base + 7 : gate ? base + 5 : base + 4 + (hash2(x, z, 301) < 0.5 ? 1 : 0);
      for (let y = base; y < top; y++) O.set(x, y, z, gate ? (y < base + 4 ? B.Air : B.Timber) : post ? B.Timber : logs);
      clearUp(x, z, top, top + 8);
    }
    // The tally over the gate, on both posts, facing the road
    for (const u of [-2, 2]) { const q = put(u, H + 0.6); s.props.push({ t: 'banner', x: q.x, y: base + 6.4, z: q.z, ry: out, kind: 'tally' }); }
    // Watchtowers inside the gate corners: four posts, a floor, a thatch over
    for (const su of [-1, 1]) {
      const tu = su * (H - 3), tv = H - 3;
      for (const du of [-1, 1]) for (const dv of [-1, 1]) { const [x, z] = at(tu + du, tv + dv); for (let y = base; y < base + 8; y++) O.set(x, y, z, B.Timber); }
      for (let du = -1; du <= 1; du++) for (let dv = -1; dv <= 1; dv++) { const [x, z] = at(tu + du, tv + dv); O.set(x, base + 5, z, B.Planks); }
      const q = put(tu, tv);
      s.props.push({ t: 'roof', x: q.x, y: base + 8, z: q.z, len: 3.8, span: 3.8, rise: 1.3, ry: out, mat: 'thatch' });
    }
    // The chief's hall: back and sides of plank on a timber frame, the front open on posts
    const HW = 6, V0 = -H + 1, V1 = -H + 7;
    for (let u = -HW; u <= HW; u++) for (let v = V0; v <= V1; v++) {
      const [x, z] = at(u, v);
      O.set(x, base - 1, z, B.Planks);
      const back = v === V0, side = Math.abs(u) === HW, front = v === V1;
      if (!back && !side && !(front && Math.abs(u) === 3)) continue;
      const corner = (back || front) && (side || Math.abs(u) === 3);
      for (let y = base; y < base + 4; y++) O.set(x, y, z, corner || front ? B.Timber : y === base ? B.Cobble : B.DarkPlanks);
    }
    const hall = put(0, (V0 + V1) / 2 - 0.5);
    s.props.push({ t: 'roof', x: hall.x, y: base + 4, z: hall.z, len: HW * 2 + 2.4, span: V1 - V0 + 2.4, rise: 2.6, ry: gz ? 0 : Math.PI / 2, mat: 'thatch' });
    { const q = put(0, V0 + 0.7); s.props.push({ t: 'banner', x: q.x, y: base + 3.6, z: q.z, ry: out, kind: 'tally' }); }
    const furn = (item: string, u: number, v: number, turn = 0) => { const q = put(u, v); s.props.push({ t: 'furn', item, x: q.x, y: base, z: q.z, ry: out + turn }); };
    furn('table', -3.5, V0 + 3); furn('bench', -3.5, V0 + 4, 0); furn('bench', -3.5, V0 + 2, Math.PI);
    furn('chair', 0, V0 + 1.6); furn('barrel', HW - 1, V0 + 1); furn('barrel', HW - 1, V0 + 2); furn('crate', -HW + 1, V0 + 1); furn('rug', 0, V0 + 4);
    const chest = put(2, V0 + 1);
    s.props.push({ t: 'furn', item: 'chest', x: chest.x, y: base, z: chest.z, ry: out });
    // The yard: a fire with log seats, tents along the sides, the carts they've taken, lamps
    const fire = put(0, 3);
    s.props.push({ t: 'firepit', x: fire.x, y: base, z: fire.z });
    for (const [du, dv] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const [x, z] = at(du, 3 + dv - 1); O.set(x, base, z, B.Barrier); O.set(x, base + 1, z, B.Barrier); }
    for (const [u, v] of [[-3, 2], [-3, 3], [3, 2], [3, 3]]) { const [x, z] = at(u, v); O.set(x, base, z, logs); }
    const tents: [number, number][] = [[-10, -2], [10, -2], [-10, 5], [10, 5]];
    const colors = ['#6a5a3a', '#5a4a3a', '#7a6a4a', '#4a4a3a'];
    tents.forEach(([u, v], i) => { const q = put(u, v); s.props.push({ t: 'tent', x: q.x, y: base, z: q.z, ry: out + (u < 0 ? Math.PI / 2 : -Math.PI / 2), color: colors[i] }); });
    for (const [u, v, turn] of [[-6, 9, 0.6], [7, 10, -0.4]] as const) {
      const q = put(u, v);
      s.props.push({ t: 'cart', x: q.x, y: base, z: q.z, ry: out + turn });
      s.props.push({ t: 'crate', x: q.x + 1.6, y: base, z: q.z + 0.4 }, { t: 'barrel', x: q.x - 1.5, y: base, z: q.z - 0.6 });
    }
    for (const [u, v] of [[-4, H - 1], [4, H - 1], [-HW - 1, V1 + 1], [HW + 1, V1 + 1]]) { const q = put(u, v); s.props.push({ t: 'lantern', x: q.x, y: base, z: q.z }); }
    rect(s, cx - H - 3, cz - H - 3, cx + H + 3, cz + H + 3);
    // A trodden track out of the gate, kept clear of trees
    for (let v = H + 1; v <= H + 14; v++) for (let u = -2; u <= 2; u++) {
      const [x, z] = at(u, v), g = heightAt(x, z);
      if (Math.abs(u) <= 1 && hash2(x, z, 305) < 0.75) O.set(x, g - 1, z, B.Path);
      clearUp(x, z, g, g + 10);
    }
    { const [ax, az] = at(-3, H + 1), [bx, bz] = at(3, H + 14); rect(s, Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz)); }
    // Who holds it: the gang round the yard, two seconds by the hall, the chief in it, the chest behind
    const g = f.gang, at3 = (u: number, v: number, t: string): [number, number, number, string] => { const q = put(u, v); return [q.x, base, q.z, t]; };
    const spawns = [at3(-1, H - 2, g), at3(1, H - 2, g), at3(-3, 5, g), at3(3, 5, g), at3(0, 7, g), at3(-2, 0, g), at3(-8, 1, g), at3(8, 1, g), at3(-6, -5, g), at3(6, -5, g)];
    const guards = [at3(-2, V1 + 1.5, g), at3(2, V1 + 1.5, g)];
    s.act = { kind: 'fort', spawns, guards, boss: at3(0, V0 + 4, f.chief), chest: [chest.x, base, chest.z] };
  }

  function buildSmallCamp(s: Site, x: number, z: number) {
    const base = heightAt(x, z);
    pave(x - 3, z - 3, x + 3, z + 3, base, 'yard');
    s.props.push({ t: 'firepit', x: x + 0.5, y: base, z: z + 0.5 });
    for (const [bx, bz] of [[x, z], [x + 1, z], [x, z + 1], [x + 1, z + 1]]) { O.set(bx, base, bz, B.Barrier); O.set(bx, base + 1, bz, B.Barrier); }
    const colors = ['#8a6a3a', '#6a7a4a', '#7a3a2a', '#5a5a6a'];
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + 0.5 + hash2(x, z, 171) * 0.4;
      const tx = x + Math.cos(a) * 6.5, tz = z + Math.sin(a) * 6.5;
      s.props.push({ t: 'tent', x: tx, y: heightAt(tx, tz), z: tz, ry: -a + Math.PI / 2, color: colors[i] });
      s.props.push({ t: 'furn', item: 'rug', x: x + Math.cos(a) * 4.3, y: heightAt(tx, tz), z: z + Math.sin(a) * 4.3, ry: -a, tint: i });
    }
    // Log seats round the fire
    for (const [lx, lz, along] of [[x - 2, z, false], [x + 3, z, false], [x, z - 2, true], [x, z + 3, true]] as const) {
      for (let k = 0; k < 2; k++) O.set(lx + (along ? k : 0), base, lz + (along ? 0 : k), B.OakLog);
    }
    // A lean-to over the stores
    const lx = x + 8, lz = z - 6;
    for (const [px, pz] of [[lx, lz], [lx + 3, lz], [lx, lz + 3], [lx + 3, lz + 3]]) for (let y = 0; y < 3; y++) O.set(px, heightAt(px, pz) + y, pz, B.Timber);
    s.props.push({ t: 'roof', x: lx + 2, y: heightAt(lx, lz) + 3, z: lz + 2, len: 4, span: 4, rise: 1.4, ry: 0, mat: 'thatch' });
    for (let i = 0; i < 3; i++) s.props.push({ t: 'crate', x: lx + 1 + i * 0.8, y: heightAt(lx, lz) + (i === 1 ? 0.6 : 0), z: lz + 1.5 + (i % 2) * 0.4 });
    s.props.push({ t: 'barrel', x: lx + 2.5, y: heightAt(lx, lz), z: lz + 2.8 }, { t: 'cart', x: x - 8, y: heightAt(x - 8, z + 5), z: z + 5, ry: 0.8 }, { t: 'lantern', x: x + 3.5, y: base, z: z - 3.5 });
    rect(s, x - 10, z - 10, x + 13, z + 10);
    // Whoever keeps the camp, and what they've taken: the region's bandits round the fire, their
    // chest under the lean-to
    const who: Partial<Record<RegionId, string>> = { crownroad: 'footpad', brambledeep: 'poacher', saltwind: 'wrecker', redstone: 'claimjumper', gannet: 'cliffrobber', wrath: 'fenpoacher', tolmen: 'tinthief' };
    const type = who[s.region];
    if (type) {
      const spawns: [number, number, number, string][] = [[x - 4.5, 0, z + 1.5, type], [x + 5.5, 0, z + 0.5, type], [x + 0.5, 0, z - 4.5, type], [x + 1.5, 0, z + 5.5, type]];
      for (const p of spawns) p[1] = heightAt(Math.floor(p[0]), Math.floor(p[2]));
      const cx = lx + 2.5, cz = lz + 0.6, cy = heightAt(Math.floor(cx), Math.floor(cz));
      clearUp(Math.floor(cx), Math.floor(cz), cy, cy + 3);
      s.props.push({ t: 'furn', item: 'chest', x: cx, y: cy, z: cz, ry: 0 });
      s.act = { kind: 'camp', spawns, chest: [cx, cy, cz] };
    }
  }

  /**
   * A drift mine into a built-up hillside: a rock mound with the adit cut into its face, a timber
   * portal, rails out to a spoil heap, a tool shed, ore crates and lamps.
   */
  function buildMinePOI(s: Site, x: number, z: number, base: number, dir: number) {
    // The hill: a dome of rock and earth over where the tunnel runs
    const hx = x + dir * 12, R = 12;
    for (let dz = -R; dz <= R; dz++) for (let dx = -R - 2; dx <= R + 2; dx++) {
      const d = Math.hypot(dx / 1.15, dz);
      if (d > R) continue;
      const px = hx + dx, pz = z + dz, g = heightAt(px, pz);
      const top = base + Math.round(Math.sqrt(Math.max(0, 1 - (d / R) ** 2)) * 9);
      const red = s.region === 'redstone', snow = s.region === 'starfall';
      for (let y = g - 1; y < top; y++) O.set(px, y, pz, y === top - 1 ? (red ? B.TerraOrange : snow ? B.SnowGrass : B.Grass) : y > top - 3 ? (red ? B.TerraBrown : B.Dirt) : hash2(px * 3 + y, pz, 172) < 0.2 ? B.Gravel : red ? B.TerraBrown : B.Stone);
    }
    buildMine(s, x, z, base, dir, 26);
    // The portal: squared timbers and a lintel, a bit forward of the hill face
    const px = x + dir * 1;
    for (const w of [-2, 2]) for (let y = base; y < base + 5; y++) O.set(px, y, z + w, B.Timber);
    for (let w = -3; w <= 3; w++) O.set(px, base + 5, z + w, B.DarkPlanks);
    for (let w = -1; w <= 1; w++) for (let y = base; y < base + 4; y++) O.set(px, y, z + w, B.Air);
    // Rails out of the adit to the spoil heap, and the heap itself
    s.props.push({ t: 'rails', x: x - dir * 3.5, y: base, z: z + 0.5, len: 8, ry: Math.PI / 2 });
    const sx = x - dir * 9, sz = z + 6;
    for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
      const h = 3 - Math.round(Math.hypot(dx, dz) * 0.9);
      for (let y = 0; y < h; y++) O.set(sx + dx, heightAt(sx + dx, sz + dz) + y, sz + dz, hash2(dx, dz + y, 173) < 0.3 ? B.Cobble : B.Gravel);
    }
    // A tool shed, ore waiting for the cart, lamps
    house(s, x - dir * 8 - 3, z - 11, 6, 5, 1, heightAt(x - dir * 8, z - 9), 'slate', 's', { wall: B.Planks, role: 'workshop', chimney: false });
    s.props.push({ t: 'crate', x: x - dir * 2, y: base, z: z + 3.5 }, { t: 'crate', x: x - dir * 2.8, y: base, z: z + 3.9 }, { t: 'barrel', x: x - dir * 2, y: base, z: z - 3.5 });
    s.props.push({ t: 'lantern', x: x - dir * 1.5, y: base, z: z - 3.5 }, { t: 'lantern', x: x - dir * 1.5, y: base, z: z + 4.5 });
    pave(x - dir * 6 - 2, z - 3, x - dir * 6 + 2, z + 3, base, 'yard');
    rect(s, Math.min(x - 14 * dir, hx + R) - 2, z - R - 2, Math.max(x - 14 * dir, hx + R) + 2, z + R + 2);
    s.impostor.push({ x: hx, y: base + 4, z: z, w: R * 2, h: 8, d: R * 2, color: '#6a6a5a' });
  }
}

/**
 * Waymarks: a shrine by every Charter Post stop, at the foot of every vista's cairn and at the edge
 * of every world boss's lair. Each goes on the nearest 7 by 7 patch of level open ground (off roads,
 * streets and water, clear of buildings and props), facing back toward the place it serves, with its
 * pillars solid. Hollin Ford's is placed by hand in the authored vale.
 */
/**
 * A town's leftover ground, dressed in its own way: what a town's builder left as bare lawn (no
 * block laid on it, level with the town, off the roads, clear of every prop) becomes six-block yards
 * and gardens with a walk round each, then three-block touches, a share of it (cover) so a village
 * keeps its green. Themes: a harbour's net racks, lobster pots, fish yards and boats drawn up; the
 * Works' ore heaps, timber yards and carts; a village's cottage gardens, beehives, vegetable plots
 * and washing; Morrow's white towns, with cypresses, flowers in stone troughs and mosaic floors.
 */
type TownTheme = 'harbour' | 'works' | 'village' | 'white';
function dressTowns(O: Overrides, sites: Site[]): void {
  const jobs: { id: string; x: number; z: number; r: number; theme: TownTheme; cover: number }[] = [
    { id: 'gullmouth', x: Math.floor(coastX(600)) - 70, z: 600, r: 84, theme: 'harbour', cover: 1 },
    { id: 'harrowgate', x: 975, z: 1003, r: 62, theme: 'works', cover: 0.8 },
    { id: 'coldhearth', x: 300, z: 1460, r: 30, theme: 'village', cover: 0.5 },
    { id: 'cotters', x: 486, z: 252, r: 26, theme: 'village', cover: 0.5 },
    { id: 'waystation', x: 708, z: 572, r: 22, theme: 'village', cover: 0.55 },
    { id: 'cragsby', x: CRAGSBY.x, z: CRAGSBY.z, r: 40, theme: 'harbour', cover: 0.7 },
    { id: 'holme', x: HOLME.x, z: HOLME.z, r: 40, theme: 'harbour', cover: 0.7 },
    { id: 'scarrow', x: SCARROW.x, z: SCARROW.z, r: 40, theme: 'village', cover: 0.55 },
    // Morrow's
    { id: 'callis', x: CALLIS.x, z: CALLIS.z, r: 200, theme: 'white', cover: 0.75 },
    { id: 'cala', x: TOWNS.cala.x, z: TOWNS.cala.z, r: 50, theme: 'harbour', cover: 0.7 },
    { id: 'conch', x: TOWNS.conch.x, z: TOWNS.conch.z, r: 30, theme: 'harbour', cover: 0.7 },
    { id: 'branchley', x: TOWNS.branchley.x, z: TOWNS.branchley.z, r: 60, theme: 'village', cover: 0.5 },
    { id: 'liftwick', x: TOWNS.liftwick.x, z: TOWNS.liftwick.z, r: 46, theme: 'village', cover: 0.55 },
    { id: 'tenwells', x: TOWNS.tenwells.x, z: TOWNS.tenwells.z, r: 54, theme: 'works', cover: 0.6 },
    { id: 'fellside', x: TOWNS.fellside.x, z: TOWNS.fellside.z, r: 40, theme: 'village', cover: 0.5 },
    { id: 'coldharbour', x: COLD_HARBOUR.x, z: COLD_HARBOUR.z, r: 40, theme: 'harbour', cover: 0.7 },
    { id: 'northgate', x: NORTHGATE_TOWN.x, z: NORTHGATE_TOWN.z, r: 90, theme: 'works', cover: 0.65 },
  ];
  // The planner's blocks, decoded a chunk at a time (last write wins, as in the game)
  const decoded = new Map<number, Map<number, number>>();
  const block = (x: number, y: number, z: number): number | undefined => {
    const k = chunkKey(x >> 5, z >> 5);
    let m = decoded.get(k);
    if (!m) { m = new Map(); const a = O.map.get(k); if (a) for (let i = 0; i < a.length; i += 2) m.set(a[i], a[i + 1]); decoded.set(k, m); }
    return m.get(localIdx(x & 31, y, z & 31));
  };
  const IGNORE = new Set<PropType>(['roof', 'glow', 'smoke', 'rope', 'root', 'banner', 'wallLantern', 'cone', 'windowBox', 'shutter', 'shopSign', 'awning']);
  for (const j of jobs) {
    const host = sites.find((st) => st.id === j.id);
    if (!host) continue;
    // The town's own level, and each tile's (a yard may sit a block or two up or down the slope)
    const b0 = heightAt(Math.floor(j.x), Math.floor(j.z));
    let base = b0;
    const x0 = Math.floor(j.x - j.r), z0 = Math.floor(j.z - j.r), W = Math.ceil(j.r * 2) + 1;
    const taken = new Uint8Array(W * W);
    const Hh = new Int16Array(W * W);
    // How far each cell is from a built wall: yards and clutter keep close to the houses, as they do
    const wd = new Int16Array(W * W).fill(999);
    const queue: number[] = [];
    const mark = (x: number, z: number) => { const i = x - x0, k = z - z0; if (i >= 0 && k >= 0 && i < W && k < W) taken[k * W + i] = 1; };
    for (let k = 0; k < W; k++) for (let i = 0; i < W; i++) {
      const x = x0 + i, z = z0 + k, hh = heightAt(x, z);
      Hh[k * W + i] = hh;
      if (block(x, hh + 1, z) !== undefined && block(x, hh + 2, z) !== undefined) { wd[k * W + i] = 0; queue.push(k * W + i); }
      let open = Math.hypot(x - j.x, z - j.z) <= j.r && Math.abs(hh - b0) <= 2 && hh > SEA + 1 && roadDist(x, z) > 3.5;
      if (open) open = block(x, hh - 1, z) === undefined;
      if (open) for (let y = hh; y < hh + 4 && open; y++) if (block(x, y, z) !== undefined) open = false;
      if (!open) taken[k * W + i] = 1;
    }
    for (let q = 0; q < queue.length; q++) {
      const c = queue[q], i = c % W, k = (c - i) / W, d = wd[c] + 1;
      if (d > 14) continue;
      for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ii = i + di, kk = k + dk;
        if (ii < 0 || kk < 0 || ii >= W || kk >= W || wd[kk * W + ii] <= d) continue;
        wd[kk * W + ii] = d; queue.push(kk * W + ii);
      }
    }
    const nearWall = (x: number, z: number) => wd[Math.min(W - 1, Math.max(0, z - z0)) * W + Math.min(W - 1, Math.max(0, x - x0))];
    // Thinning out toward the edge of town, so the dressing fades into the fields instead of stopping in a ring
    const fade = (x: number, z: number) => { const d = Math.hypot(x - j.x, z - j.z) / j.r; return d < 0.7 ? 1 : Math.max(0, (1 - d) / 0.3); };
    for (const st of sites) if (Math.abs(st.x - j.x) < j.r + 120 && Math.abs(st.z - j.z) < j.r + 120) for (const pr of st.props) {
      if (IGNORE.has(pr.t)) continue;
      const rr = pr.t === 'stall' || pr.t === 'cart' || pr.t === 'ship' || pr.t === 'boat' || pr.t === 'tent' || pr.t === 'well' || pr.t === 'statue' || pr.t === 'monument' || pr.t === 'pump' || pr.t === 'trough' || pr.t === 'wellhead' || pr.t === 'waymark' ? 3 : pr.t === 'sign' || pr.t === 'postBox' || pr.t === 'notice' ? 2.5 : 1.6;
      for (let dz = -Math.ceil(rr); dz <= Math.ceil(rr); dz++) for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx++) if (Math.hypot(dx, dz) <= rr) mark(Math.floor(pr.x) + dx, Math.floor(pr.z) + dz);
    }
    const free = (a: number, b: number, c: number, d: number) => {
      const h0 = a - x0 >= 0 && b - z0 >= 0 && a - x0 < W && b - z0 < W ? Hh[(b - z0) * W + (a - x0)] : -1;
      for (let z = b; z <= d; z++) for (let x = a; x <= c; x++) { const i = x - x0, k = z - z0; if (i < 0 || k < 0 || i >= W || k >= W || taken[k * W + i] || Hh[k * W + i] !== h0) return false; }
      return true;
    };
    const claimBox = (a: number, b: number, c: number, d: number) => { for (let z = b; z <= d; z++) for (let x = a; x <= c; x++) mark(x, z); };
    const ground = (x: number, z: number, id: number) => O.set(x, base - 1, z, id);
    const P = host.props;
    const T = j.theme;
    const walkId = (x: number, z: number) => (T === 'white' ? ((x + z) % 2 ? B.Whitestone : B.TerraCream) : T === 'works' ? (hash2(x, z, 151) < 0.6 ? B.Gravel : B.Path) : T === 'harbour' ? (hash2(x, z, 151) < 0.5 ? B.Gravel : B.Sand) : (hash2(x, z, 151) < 0.7 ? B.Path : B.Gravel));
    const cypress = (x: number, z: number) => { O.set(x, base, z, B.OakLog); for (let y = base + 1; y < base + 6; y++) O.set(x, y, z, B.PineLeaves); };
    const mound = (x: number, z: number, id: number) => { for (let dz = 0; dz < 3; dz++) for (let dx = 0; dx < 3; dx++) O.set(x + dx, base, z + dz, id); O.set(x + 1, base + 1, z + 1, id); };
    // Six-block yards and gardens
    for (let z = z0; z + 6 <= z0 + W; z += 6) for (let x = x0; x + 6 <= x0 + W; x += 6) {
      if (!free(x, z, x + 5, z + 5) || nearWall(x + 3, z + 3) > 11) continue;
      const h = hash2(x, z, 157);
      if (h > j.cover * fade(x + 3, z + 3)) continue;
      base = Hh[(z - z0) * W + (x - x0)];
      claimBox(x, z, x + 5, z + 5);
      for (let i = 0; i < 6; i++) { ground(x + i, z, walkId(x + i, z)); ground(x + i, z + 5, walkId(x + i, z + 5)); ground(x, z + i, walkId(x, z + i)); ground(x + 5, z + i, walkId(x + 5, z + i)); }
      const X = x + 1, Z = z + 1, v = Math.floor(hash2(x, z, 163) * 4);
      if (T === 'harbour') {
        if (v === 0) { P.push({ t: 'netRack', x: X + 2, y: base, z: Z + 0.6, ry: 0, len: 3.4 }, { t: 'netRack', x: X + 2, y: base, z: Z + 2.8, ry: 0, len: 3.4 }, { t: 'lobsterPots', x: X + 3, y: base, z: Z + 3.6, ry: h * 6 }); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) ground(X + i, Z + k, B.Sand); }
        else if (v === 1) { for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) ground(X + i, Z + k, B.Cobble); P.push({ t: 'crate', x: X + 0.6, y: base, z: Z + 0.6, ry: h }, { t: 'crate', x: X + 1.3, y: base, z: Z + 0.6, ry: h * 2 }, { t: 'barrel', x: X + 3.3, y: base, z: Z + 0.6 }, { t: 'barrel', x: X + 3.3, y: base, z: Z + 1.5 }, { t: 'washLine', x: X + 2, y: base, z: Z + 2.8, ry: 0, len: 3.6 }); }
        else if (v === 2) { for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) ground(X + i, Z + k, B.Sand); P.push({ t: 'boat', x: X + 2, y: base - 0.2, z: Z + 2, ry: Math.PI / 2 + h }, { t: 'lobsterPots', x: X + 0.6, y: base, z: Z + 3.4, ry: 0 }); }
        else { for (let i = 0; i < 4; i++) { O.set(X + i, base, Z, B.OakLeaves); O.set(X + i, base, Z + 3, B.OakLeaves); } O.set(X, base, Z + 1, B.OakLeaves); O.set(X + 3, base, Z + 1, B.OakLeaves); P.push({ t: 'planter', x: X + 2, y: base, z: Z + 1.7, ry: 0, tint: 1 }); }
      } else if (T === 'works') {
        for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) ground(X + i, Z + k, hash2(X + i, Z + k, 167) < 0.5 ? B.Gravel : B.TerraBrown);
        if (v === 0) mound(X, Z, B.IronOre);
        else if (v === 1) P.push({ t: 'woodpile', x: X + 2, y: base, z: Z + 0.3, ry: 0, len: 3 }, { t: 'woodpile', x: X + 2, y: base, z: Z + 2.6, ry: Math.PI, len: 3 });
        else if (v === 2) P.push({ t: 'rails', x: X + 2, y: base, z: Z + 2, ry: 0, len: 4 }, { t: 'cart', x: X + 2, y: base, z: Z + 2, ry: 0 }, { t: 'crate', x: X + 0.5, y: base, z: Z + 0.5 });
        else mound(X, Z, B.Basalt);
      } else if (T === 'village') {
        if (v === 0) {
          // A fenced cottage garden, a block at a time so each post stands on its barrier, the gate on the south side
          for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
            if ((i > 0 && i < 3 && k > 0 && k < 3) || (i === 1 && k === 3)) continue;
            P.push({ t: 'fence', x: X + i + 0.5, y: base, z: Z + k + 0.5, ry: k === 0 || k === 3 ? 0 : Math.PI / 2, len: 1 });
            O.set(X + i, base, Z + k, B.Barrier); O.set(X + i, base + 1, Z + k, B.Barrier);
          }
          ground(X + 1, Z + 1, B.Farmland); ground(X + 2, Z + 1, B.Farmland);
          P.push({ t: 'beehive', x: X + 2.5, y: base, z: Z + 2.5, ry: 0 });
        }
        else if (v === 1) { for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) ground(X + i, Z + k, i % 2 ? B.Path : B.Farmland); P.push({ t: 'barrel', x: X + 3.4, y: base, z: Z + 0.5 }); }
        else if (v === 2) { P.push({ t: 'beehive', x: X + 0.8, y: base, z: Z + 0.8, ry: 0 }, { t: 'beehive', x: X + 2.4, y: base, z: Z + 0.8, ry: 0.3 }, { t: 'bench', tint: -1, x: X + 2, y: base, z: Z + 3, ry: 0 }); }
        else P.push({ t: 'woodpile', x: X + 2, y: base, z: Z + 0.3, ry: 0, len: 2.6 }, { t: 'washLine', x: X + 2, y: base, z: Z + 2.6, ry: 0, len: 3.6 });
      } else {
        for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) ground(X + i, Z + k, (i + k) % 2 ? B.Whitestone : (v === 3 ? B.Blackstone : B.TerraCream));
        if (takeMonument('callis', X + 2, base, Z + 2, Math.floor(h * 40) * (Math.PI / 2))) { P.push({ t: 'monument', monument: monumentSpots[monumentSpots.length - 1].id, x: X + 2, y: base, z: Z + 2, ry: Math.floor(h * 40) * (Math.PI / 2) }); for (const [bx, bz] of [[X + 1, Z + 1], [X + 2, Z + 1], [X + 1, Z + 2], [X + 2, Z + 2]]) for (let y = base; y < base + 3; y++) O.set(bx, y, bz, B.Barrier); }
        else if (v === 0) { cypress(X, Z); cypress(X + 3, Z + 3); P.push({ t: 'planter', x: X + 2, y: base, z: Z + 1.5, ry: 0, tint: 1 }); }
        else if (v === 2) { for (let i = 0; i < 4; i++) { O.set(X + i, base, Z, B.OakLeaves); O.set(X + i, base, Z + 3, B.OakLeaves); } P.push({ t: 'planter', x: X + 2, y: base, z: Z + 1.6, ry: 0, tint: 1 }, { t: 'bench', tint: -1, x: X + 2, y: base, z: Z + 2.5, ry: 0 }); }
        else { cypress(X + 1, Z + 1); cypress(X + 2, Z + 2); }
      }
    }
    // Three-block touches in what's left
    for (let z = z0; z + 3 <= z0 + W; z += 3) for (let x = x0; x + 3 <= x0 + W; x += 3) {
      if (!free(x, z, x + 2, z + 2) || nearWall(x + 1, z + 1) > 4) continue;
      const h = hash2(x, z, 173);
      if (h > j.cover * 0.8 * fade(x + 1, z + 1)) continue;
      base = Hh[(z - z0) * W + (x - x0)];
      claimBox(x, z, x + 2, z + 2);
      const cx = x + 1.5, cz = z + 1.5, v = Math.floor(hash2(x, z, 179) * 3);
      if (T === 'harbour') P.push(v === 0 ? { t: 'lobsterPots', x: cx, y: base, z: cz, ry: h * 6 } : v === 1 ? { t: 'barrel', x: cx, y: base, z: cz } : { t: 'crate', x: cx, y: base, z: cz, ry: h * 4 });
      else if (T === 'works') { if (v === 0) P.push({ t: 'woodpile', x: cx, y: base, z: cz, ry: h * 7 > 3 ? Math.PI / 2 : 0, len: 2 }); else P.push(v === 1 ? { t: 'crate', x: cx, y: base, z: cz, ry: h * 3 } : { t: 'barrel', x: cx, y: base, z: cz }); }
      else if (T === 'village') { if (v === 0) P.push({ t: 'woodpile', x: cx, y: base, z: cz, ry: h * 7 > 3 ? Math.PI / 2 : 0, len: 2 }); else P.push(v === 1 ? { t: 'planter', x: cx, y: base, z: cz, ry: h * 7 > 3 ? Math.PI / 2 : 0, tint: 0 } : { t: 'beehive', x: cx, y: base, z: cz, ry: h }); }
      else { if (v === 0) cypress(x + 1, z + 1); else P.push({ t: 'planter', x: cx, y: base, z: cz, ry: v === 1 ? 0 : Math.PI / 2, tint: 1 }); }
    }
  }
}

/**
 * Props are drawn on top of the world's blocks, so on their own you walk through them. This gives
 * each solid one invisible barrier blocks under its footprint (its own size, turned with it), in
 * open air only, so it stops you the way a wall does: low things (a bench, a barrel, a cart, a
 * table) one block high, which you can step up onto as onto any block; a stall's counter one high
 * and its posts two; a lamp post or a sign post one cell, two high; a statue three.
 */
/**
 * Hulls afloat (ships and rowing boats, not the ones on a slip or set on land) clear of anything solid at
 * the waterline: a hull that would sit in a quay's stones, a beach or a rock is moved the shortest way
 * out to open water (up to a dozen blocks). Quays get built out and shores reshaped after a ship is first
 * moored; this keeps them honest. npm run ships checks the result.
 */
function floatHulls(O: Overrides, sites: Site[]): void {
  // What's built (last write wins), a chunk at a time, over the terrain
  const built = new Map<number, Map<number, number>>();
  const solid = (x: number, y: number, z: number): boolean => {
    x = Math.floor(x); z = Math.floor(z);
    const k = chunkKey(x >> 5, z >> 5);
    let m = built.get(k);
    if (!m) { m = new Map(); const a = O.map.get(k) ?? []; for (let i = 0; i < a.length; i += 2) m.set(a[i], a[i + 1]); built.set(k, m); }
    const id = m.get(localIdx(x & 31, y, z & 31));
    if (id !== undefined) return id !== B.Air && id !== B.Water && id !== B.Barrier && id !== B.Planks && id !== B.DarkPlanks && id !== B.Timber;
    return y < heightAt(x, z);
  };
  const aground = (d: PropDesc, x: number, z: number): boolean => {
    const S = d.t === 'boat' ? { len: 4.8, beam: 1.6 } : SHIPS[(d.ship ?? 'carrack') as ShipKind];
    const c = Math.cos(d.ry ?? 0), sn = Math.sin(d.ry ?? 0);
    for (let u = -0.45; u <= 0.46; u += 0.15) for (const v of [-0.4, 0, 0.4]) {
      const lx = u * S.len, lz = v * S.beam * (1 - Math.abs(u) * 0.9);
      const px = x + lx * c + lz * sn, pz = z - lx * sn + lz * c;
      if (solid(px, SEA, pz) || solid(px, SEA + 1, pz)) return true;
    }
    return false;
  };
  for (const st of sites) for (const d of st.props) {
    if ((d.t !== 'ship' && d.t !== 'boat') || d.sails === 'bare' || d.y > SEA + 0.5 || !aground(d, d.x, d.z)) continue;
    let best: [number, number] | null = null;
    for (let r = 0.5; r <= 12 && !best; r += 0.5) for (let a = 0; a < 16 && !best; a++) {
      const nx = d.x + Math.cos(a * Math.PI / 8) * r, nz = d.z + Math.sin(a * Math.PI / 8) * r;
      if (!aground(d, nx, nz)) best = [nx, nz];
    }
    if (best) { d.x = Math.round(best[0] * 2) / 2; d.z = Math.round(best[1] * 2) / 2; }
  }
}

function propCollision(O: Overrides, sites: Site[]): void {
  const decoded = new Map<number, Map<number, number>>();
  const block = (x: number, y: number, z: number): number | undefined => {
    const k = chunkKey(x >> 5, z >> 5);
    let m = decoded.get(k);
    if (!m) { m = new Map(); const a = O.map.get(k); if (a) for (let i = 0; i < a.length; i += 2) m.set(a[i], a[i + 1]); decoded.set(k, m); }
    return m.get(localIdx(x & 31, y, z & 31));
  };
  /** Bar the cells under a rectangle (centre cx, cz and half sizes hx, hz in the prop's own frame), h high. */
  const bar = (d: PropDesc, cx: number, cz: number, hx: number, hz: number, h: number, hard = false) => {
    const ry = d.ry ?? 0, c = Math.cos(ry), sn = Math.sin(ry), y0 = Math.floor(d.y + 0.05);
    // (under the ground keyed so a negative z comes out right; up top it keeps x * 100000 + z, which for z < 0 lands off the map and leaves
    // the prop without a body: the towns north of the origin were laid out round that, so changing it there is its own job)
    const cells = new Set<number>();
    // Sample the footprint every quarter block, so a bench thinner than a block still lands on its cells, but a
    // little inside its edges: a cell is barred only where the prop really stands in it, not where its edge grazes
    // the next one (a bench 1.6 long used to bar three cells, and a small thing a whole row; owner 2026-11-01)
    const ix = Math.max(0, hx - 0.3), iz = Math.max(0, hz - 0.3);
    for (let u = -ix; u <= ix + 1e-6; u += Math.min(0.25, ix || 0.25)) for (let w = -iz; w <= iz + 1e-6; w += Math.min(0.25, iz || 0.25)) {
      const lx = cx + u, lz = cz + w;
      const x = Math.floor(d.x + lx * c + lz * sn), z = Math.floor(d.z - lx * sn + lz * c);
      cells.add(hard ? x * 200000 + (z + 100000) : x * 100000 + z);
    }
    for (const k of cells) {
      const x = hard ? Math.floor(k / 200000) : Math.floor(k / 100000), z = hard ? k - x * 200000 - 100000 : k - x * 100000;
      // (under the ground, only where there's open air over it too: a body never holds up the rock)
      if (hard && block(x, y0 + h, z) !== B.Air) continue;
      if (!hard && POSTS.some((pt) => Math.abs(pt.x - (x + 0.5)) < 1.6 && Math.abs(pt.z - (z + 0.5)) < 1.6)) continue; // a Charter Post's spot stays open (up top: not a dungeon's under it)
      for (let y = y0; y < y0 + h; y++) {
        const id = block(x, y, z);
        // (open air only: not stone, and not the sea or a lake, which would lose its surface there)
        if ((id === undefined && y >= heightAt(x, z) && y >= SEA) || id === B.Air) {
          O.set(x, y, z, B.Barrier);
          // (under the ground nothing clears it: the roads above mustn't take a dungeon's cart for one of theirs)
          if (hard) O.soft.delete((x - WMIN) + (z - WMIN) * KEY_W + y * KEY_W * KEY_W);
        }
      }
    }
  };
  // The dungeons and delves (the dungeon pass, npm run pathscan): every crate and barrel down there is one you can
  // smash (game/Breakables.ts), and pushes you off it till you do; the bigger things (a cart, a table, a bed, shelves,
  // an anvil) stand in your way as they would anywhere
  for (const st of sites) if (st.act && (st.act.kind === 'group' || st.act.kind === 'delve' || st.act.kind === 'dungeon')) {
    const keep: PropDesc[] = [];
    for (const d of st.props) {
      // (one stood where it's half in the rock, or on nothing, stays a thing you look at)
      const here = block(Math.floor(d.x), Math.floor(d.y + 0.05), Math.floor(d.z)), under = block(Math.floor(d.x), Math.floor(d.y + 0.05) - 1, Math.floor(d.z));
      if ((d.t === 'crate' || d.t === 'barrel') && here === B.Air && under !== undefined && under !== B.Air) { (st.breakables ??= []).push({ x: d.x, y: d.y, z: d.z, kind: d.t, ry: d.ry }); continue; }
      keep.push(d);
      if (d.t === 'cart') bar(d, 0, 0, 0.4, 0.52, 3, true);
      else if (d.t === 'anvil' || d.t === 'desk') bar(d, 0, 0, 0.45, 0.3, 3, true);
      else if (d.t === 'furn' && (d.item === 'table' || d.item === 'bed')) bar(d, 0, 0, 0.5, 0.5, 3, true);
      else if (d.t === 'furn' && (d.item === 'shelves' || d.item === 'dresser' || d.item === 'wardrobe' || d.item === 'bookcase')) bar(d, 0, 0, 0.45, 0.2, 3, true);
    }
    st.props = keep;
  }
  // (the wild's camps and ruins, the delves and dungeons keep their clutter walkable: a chest or a find often
  // sits among the crates; so do the gaols' cells, where people sit on the benches, and the cramped sky isles)
  for (const st of sites) if (!st.id.startsWith('poi') && !st.id.startsWith('gaol-') && st.id !== 'skyisles' && !st.act) for (const d of st.props) {
    switch (d.t) {
      case 'bench': bar(d, 0, 0, (d.len ?? 1.6) / 2, 0.2, 1); break;
      case 'stall': bar(d, 0, 0.6, 1.5, 0.4, 1); for (const x of [-1.4, 1.4]) for (const z of [-0.8, 0.8]) bar(d, x, z, 0, 0, 2); break;
      case 'cart': bar(d, 0, 0, 0.4, 0.52, 1); break;
      case 'well': bar(d, 0, 0, 1.05, 1.05, 1); for (const x of [-1, 1]) bar(d, x, 0, 0, 0, 2); break;
      case 'statue': bar(d, 0, 0, 1.0, 1.0, 3); break;
      case 'monument':
        // (the Jawbones stand over the street: only their feet are solid; a bench is a bench)
        if (d.monument === 'jawbones') for (const k of [-1, 1]) bar(d, k * 3.5, 0, 0.45, 0.4, 3);
        else if (d.monument === 'hgsign') for (const k of [-1, 1]) bar(d, k * 3.6, 0, 0.4, 0.4, 3);
        else if (d.monument === 'hgprices') bar(d, 0, 0, 1.0, 0.15, 2);
        else if (d.monument === 'hgwheel') bar(d, 0, 0.3, 1.2, 0.5, 3);
        else if (d.monument === 'anselbench') bar(d, 0, 0, 1.0, 0.25, 1);
        else if (d.monument === 'kbtally') bar(d, 0, 0, 0.3, 0.3, 3);
        else if (d.monument === 'kbsledge') bar(d, 0, 0, 0.55, 1.05, 1);
        else if (d.monument === 'ckhorn') bar(d, 0, 0, 0.12, 0.12, 2);
        else if (d.monument === 'chcairn') bar(d, 0, 0, 0.6, 0.5, 1);
        else if (d.monument === 'chboots') bar(d, 0, 0, 1.75, 0.2, 1);
        else if (d.monument === 'chtide') bar(d, 0, 0, 0.14, 0.14, 3);
        else if (d.monument === 'ckbooks') bar(d, 0, 0, 0.65, 0.18, 2);
        else if (d.monument === 'ckshell') bar(d, 0, 0, 1.4, 1.1, 2);
        else if (d.monument === 'crtiles') bar(d, 0, 0, 1.6, 0.2, 2);
        else if (d.monument === 'crrock') bar(d, 0, 0, 0.95, 0.8, 2);
        else if (d.monument === 'crrack') bar(d, 0, 0, 1.25, 0.35, 2);
        else if (d.monument === 'rwoak') bar(d, 0, 0, 0.3, 0.3, 3);
        else if (d.monument === 'rwpunt') bar(d, 0, 0, 1.6, 0.5, 1);
        else if (d.monument === 'rwlizard') { /* chalk on the boards */ }
        else if (d.monument === 'brseat') bar(d, 0, 0, 3.6, 0.3, 1);
        else if (d.monument === 'brfound') bar(d, 0, 0, 0.15, 0.15, 3);
        else if (d.monument === 'brmarks') { /* cut in the trunk */ }
        else if (d.monument === 'lwbound') bar(d, 0, 0, 0.4, 0.35, 1);
        else if (d.monument === 'lwnotice' || d.monument === 'lwstep') { /* on the tower's wall; a course you step over */ }
        else if (d.monument === 'twglass') bar(d, 0, 0, 0.75, 0.25, 3);
        else if (d.monument === 'twlaw') bar(d, 0, 0, 0.45, 0.3, 1);
        else if (d.monument === 'twroutes') bar(d, 0, 0, 0.9, 0.1, 2);
        else if (d.monument === 'spoars') bar(d, 0, -0.12, 3.0, 0.15, 3);
        else if (d.monument === 'spfigure') bar(d, 0, 0, 0.7, 0.7, 3);
        else if (d.monument === 'spcompass') { /* let into the boards: walked on */ }
        else if (d.monument === 'ngkeepers') bar(d, 0, 0, 2.7, 0.15, 1);
        else if (d.monument === 'ngbell') bar(d, 0, 0, 0.85, 0.35, 3);
        else if (d.monument === 'ngwatch') bar(d, 0, 0, 0.9, 0.1, 2);
        else bar(d, 0, 0, d.monument === 'drowned' || d.monument === 'boatstone' ? 1.1 : 1.0, d.monument === 'riders' ? 1.4 : d.monument === 'boatstone' ? 0.3 : 1.0, 3);
        break;
      case 'pump': bar(d, 0, 0, 0.65, 0.5, 1); break;
      case 'trough': bar(d, 0, 0, 1.15, 0.4, 1); break;
      case 'wellhead': bar(d, 0, 0, 1.0, 1.0, 1); break;
      case 'planter': bar(d, 0, 0, 0.72, 0.26, 1); break;
      case 'woodpile': bar(d, 0, 0, ((d.len ?? 2) + 0.3) / 2, 0.42, 1); break;
      case 'barrel': case 'crate': case 'beehive': if (st.named && st.id !== 'bight') bar(d, 0, 0, 0.28, 0.28, 1); break; // (in the wild, and in the Bight's wreckers' camp, they're clutter to fight among)
      case 'lobsterPots': bar(d, 0, 0, 0.4, 0.4, 1); break;
      case 'ship': {
        // A moored ship: her hull solid from the water (or her slip) up to her deck, so you can't swim
        // through her and can walk her deck once aboard. The deck is a whole block (shipDeckY), and her
        // model is set to it (siteProps).
        const kind = d.ship ?? 'carrack', deckY = shipDeckY(kind, d.y, d.deck);
        const c = Math.cos(d.ry ?? 0), sn = Math.sin(d.ry ?? 0), R = SHIPS[kind].len / 2 + 1;
        for (let x = Math.floor(d.x - R); x <= Math.ceil(d.x + R); x++) for (let z = Math.floor(d.z - R); z <= Math.ceil(d.z + R); z++) {
          const dx = x + 0.5 - d.x, dz = z + 0.5 - d.z, lx = dx * c - dz * sn, lz = dx * sn + dz * c;
          const half = hullHalf(kind, lx);
          if (half < 0 || Math.abs(lz) > half - 0.15) continue;
          for (let y = Math.max(SEA, deckY - 5); y < deckY; y++) {
            const id = block(x, y, z);
            if ((id === undefined && y >= heightAt(x, z)) || id === B.Air) O.set(x, y, z, B.Barrier);
          }
        }
        break;
      }
      case 'furn': {
        const it = d.item as FurnItem | undefined;
        if (!it || !(it in FURN_SIZE) || it === 'rug' || it === 'lamp' || it === 'candles' || it === 'hearth' || d.sat) break;
        const [w, dp] = FURN_SIZE[it];
        bar(d, 0, 0, w / 2 - 0.05, dp / 2 - 0.05, it === 'shelves' || it === 'dresser' ? 2 : 1);
        break;
      }
    }
  }
}

function placeWaymarks(O: Overrides, sites: Site[]): WaymarkSpot[] {
  // The planner's blocks near a spot, decoded a chunk at a time (last write wins, as in the game)
  const decoded = new Map<number, Map<number, number>>();
  const block = (x: number, y: number, z: number): number | undefined => {
    const k = chunkKey(x >> 5, z >> 5);
    let m = decoded.get(k);
    if (!m) {
      m = new Map();
      const a = O.map.get(k);
      if (a) for (let i = 0; i < a.length; i += 2) m.set(a[i], a[i + 1]);
      decoded.set(k, m);
    }
    return m.get(localIdx(x & 31, y, z & 31));
  };
  const solid = (x: number, y: number, z: number) => { const b = block(x, y, z); return b === undefined ? y < heightAt(x, z) : b !== B.Air && b !== B.Water && !!BLOCKS[b]?.solid; };
  // (down as far as a site has cut the ground away: Skua Rock's landing is seventeen below the hill, and its shrine
  // hung in the air over it, owner 2026-11-19)
  const surface = (x: number, z: number) => { const g = heightAt(x, z); let y = g + 6; while (y > g - 40 && y > 1 && !solid(x, y - 1, z)) y--; return y; };
  const PAVED = new Set<number>([B.Path, B.Cobble, B.StoneBrick, B.MossyCobble, B.Gravel, B.Planks, B.Farmland, B.Whitestone]);
  const IGNORE = new Set<PropType>(['roof', 'glow', 'smoke', 'rope', 'root', 'banner', 'wallLantern', 'cone']);
  const fits = (x: number, z: number, slack: number): number | null => {
    const fx = Math.floor(x), fz = Math.floor(z);
    if (heightAt(fx, fz) <= SEA + 1 || roadDist(fx, fz) < 4.5 || riverDist(fx, fz) < 6 || lakeDist(fx, fz) < 4) return null;
    const y0 = surface(fx, fz);
    for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
      const X = fx + dx, Z = fz + dz, y = surface(X, Z);
      if (Math.abs(y - y0) > slack) return null;
      const top = block(X, y - 1, Z);
      if (top !== undefined && (PAVED.has(top) || top === B.Water || top === B.Barrier)) return null;
      for (let h = 0; h < 4; h++) if (solid(X, y + h, Z) || block(X, y + h, Z) === B.Barrier) return null;
    }
    for (const s of sites) if (Math.abs(s.x - x) < 300 && Math.abs(s.z - z) < 300)
      for (const p of s.props) if (!IGNORE.has(p.t) && Math.abs(p.x - x) < 4.2 && Math.abs(p.z - z) < 4.2) return null;
    // (each Post stop's own spot stays clear, sign or no sign: the waymarks stand where they always have)
    for (const p of POSTS) if (sites.some((s) => s.id === p.place) && Math.abs(p.x - x) < 4.2 && Math.abs(p.z - z) < 4.2) return null;
    return y0;
  };
  const out: WaymarkSpot[] = [{ id: 'wm-hollin', name: 'Hollin Ford', x: HOLLIN_SHRINE.x, z: HOLLIN_SHRINE.z, y: HOLLIN_SHRINE.y, ax: HOLLIN_SHRINE.x, az: HOLLIN_SHRINE.z + 3.5, theme: 'greenwake', ry: HOLLIN_SHRINE.ry }];
  const put = (id: string, name: string, s: Site | undefined, ax0: number, az0: number, opts: { slack?: number; arrive?: [number, number, number] } = {}) => {
    let best: { x: number; z: number; y: number } | null = null;
    for (let r = 4; r <= 26 && !best; r += 1) for (let k = 0; k < 24 && !best; k++) {
      const a = (k / 24) * Math.PI * 2 + r * 0.37;
      const x = Math.floor(ax0 + Math.cos(a) * r) + 0.5, z = Math.floor(az0 + Math.sin(a) * r) + 0.5;
      const y = fits(x, z, opts.slack ?? 1);
      if (y !== null) best = { x, z, y };
    }
    // Nowhere fits: stand it where the old stone stood
    if (!best) best = { x: Math.floor(ax0) + 0.5, z: Math.floor(az0) + 0.5, y: surface(Math.floor(ax0), Math.floor(az0)) };
    const ry = Math.round(Math.atan2(ax0 - best.x, az0 - best.z) / (Math.PI / 2)) * (Math.PI / 2);
    const theme = regionAt(best.x, best.z).a;
    const fx = Math.floor(best.x), fz = Math.floor(best.z);
    for (const [dx, dz] of SHRINE_SOLID[theme].cells) {
      const X = fx + Math.round(dx * Math.cos(ry) + dz * Math.sin(ry)), Z = fz + Math.round(-dx * Math.sin(ry) + dz * Math.cos(ry));
      for (let h = 0; h < SHRINE_SOLID[theme].h; h++) O.set(X, best.y + h, Z, B.Barrier);
    }
    const host = s ?? sites[0];
    host.props.push({ t: 'waymark', x: best.x, y: best.y, z: best.z, ry, theme });
    host.rects.push([fx - 3, fz - 3, fx + 3, fz + 3]);
    const arrive = opts.arrive;
    const ax = arrive ? arrive[0] : best.x + Math.sin(ry) * 3.5, az = arrive ? arrive[2] : best.z + Math.cos(ry) * 3.5;
    // arriving on the floor that's really there, not the hill's height (which a site may have cut away, or built over)
    out.push({ id, name, x: best.x, z: best.z, y: best.y, theme, ry, ax, az, ay: arrive?.[1] ?? surface(Math.floor(ax), Math.floor(az)) });
  };
  for (const p of POSTS) {
    if (p.id === 'hollin' || p.y !== undefined) continue;
    put('wm-' + p.id, p.name, sites.find((x) => x.id === p.place), p.x, p.z);
  }
  for (const s of sites) {
    const v = s.act?.kind === 'vista' ? s.act.view : undefined;
    // On a vista the shrine stands below the cairn, and travellers arrive on top of it
    if (v) put('wm-' + s.id, s.name.replace('Vista: ', ''), s, v[0] + 7, v[2] + 1, { slack: 2, arrive: [Math.floor(v[0]) + 0.5, v[1], Math.floor(v[2]) + 0.5] });
  }
  // Verandah, the owner's port town (world/mcland.ts): a waymark on each of the waystones they set there (an
  // add-on's), named for what stands by it; set by hand (the planner's ground doesn't know the town's own blocks)
  const mcHost = sites.find((x) => x.id === 'mc-city');
  // and waymarks of the game's own where the owner set no waystone (Gorran, behind the Arena)
  if (mcHost) for (const w of [GORRAN_WAYMARK]) {
    const ry = Math.PI;
    // its own little site, so the shrine is built when you come near it (the island's host site is centred far off)
    sites.push({ id: 'vwm-' + Math.floor(w.x) + '-' + Math.floor(w.z), name: '', region: 'verandah', x: w.x, z: w.z, r: 60, named: false, props: [{ t: 'waymark', x: w.x, y: w.y, z: w.z, ry, theme: 'vh_village' }], rects: [], impostor: [] });
    out.push({ id: 'wm-mc-' + w.name.toLowerCase(), name: w.name, x: w.x, z: w.z, y: w.y, theme: 'vh_village', ry, ax: w.x, az: w.z + 2.5 });
  }
  if (mcHost) for (const w of MC_WAYSTONES) {
    const near = (re: RegExp, r: number) => MC_SIGNS.some((g) => re.test(g.text.split(String.fromCharCode(10)).join(' ')) && Math.hypot(g.x - w.x, g.z - w.z) < r);
    // (the name the owner gave it in Minecraft, where the add-on kept one)
    const name = w.name ?? (near(/welcome to verandah/i, 40) ? 'Verandah Docks' : near(/arena/i, 30) ? 'Verandah Arena' : near(/airport/i, 40) ? 'Verandah Airport'
      : near(/horses/i, 120) ? 'Verandah Stables' : near(/bank of verandah/i, 130) ? 'Verandah, the Great Bridge' : 'Verandah Outskirts');
    // (Verandah Farm's stone stood in the gap between two oaks, the shrine's post in a trunk and travellers landing in
    // the canopy: owner 2026-11-19, "spawns u on top of a tree and has z fighting". Its shrine stands on the open grass
    // three blocks south instead; the id stays the stone's, so attunements hold.)
    const moved = w.name === 'Verandah Farm' ? { x: -2665.5, y: 19, z: 2194.5 } : null;
    const x = moved?.x ?? Math.floor(w.x) + 0.5, z = moved?.z ?? Math.floor(w.z) + 0.5, wy = moved?.y ?? w.y, ry = Math.PI / 2;
    // each its own shrine for the place it stands in (world/shrines.ts)
    const theme: ShrineTheme = /port|docks/i.test(name) ? 'vh_harbour' : /farm/i.test(name) ? 'vh_farm' : /arena/i.test(name) ? 'vh_arena' : /kestle/i.test(name) ? 'vh_snow'
      : /awschitz/i.test(name) ? 'vh_fort' : /mizu/i.test(name) ? 'vh_east' : /airport/i.test(name) ? 'vh_tower' : /outskirts|stables/i.test(name) ? 'vh_village' : 'vh_town';
    // its own little site, so the shrine is built when you come near it (the island's host site is centred far off)
    sites.push({ id: 'vwm-' + Math.floor(x) + '-' + Math.floor(z), name: '', region: 'verandah', x: x, z: z, r: 60, named: false, props: [{ t: 'waymark', x: x, y: wy, z: z, ry, theme: theme }], rects: [], impostor: [] });
    // arriving on the stone's own floor (the planner's height doesn't know the town's blocks, and from above a tree
    // is the first thing it meets)
    out.push({ id: 'wm-mc-' + Math.floor(w.x) + '-' + Math.floor(w.z), name, x, z, y: wy, theme, ry, ax: x + 2.5, az: z, ay: wy });
  }
  for (const b of WORLD_BOSSES) {
    const lair = sites.find((s) => s.id === 'lair-' + b.id);
    put('wm-' + b.id, lair?.name ?? b.where, lair, b.x + 0.5, b.z + 22.5);
  }
  // Amberwold Downs: by the stand's west end
  put('wm-downs', 'Amberwold Downs', sites.find((x) => x.id === 'downs'), DOWNS.x - DOWNS_A - 6, DOWNS.z + DOWNS_R + 14);
  return out;
}

/**
 * Grading for the outer lands' roads: the ground along each, sampled every two blocks, smoothed over
 * forty, and held to a rise of under a block in two; then a small levelled square every four blocks
 * to lay it into the land. Kept above the sea, so a creek gets a causeway.
 */
function gradeRoads(): Flatten[] {
  const out: Flatten[] = [];
  for (const line of WORLD_ROADS.slice(HEART_ROADS)) {
    const pts: { x: number; z: number; h: number }[] = [];
    for (let i = 0; i < line.length - 1; i++) {
      const [ax, az] = line[i], [bx, bz] = line[i + 1];
      const len = Math.hypot(bx - ax, bz - az);
      for (let t = 0; t < len; t += 2) {
        const x = ax + ((bx - ax) * t) / len, z = az + ((bz - az) * t) / len;
        pts.push({ x, z, h: heightAt(Math.floor(x), Math.floor(z)) });
      }
    }
    const sm = pts.map((_, i) => {
      let s = 0, n = 0;
      for (let k = Math.max(0, i - 20); k <= Math.min(pts.length - 1, i + 20); k++) { s += pts[k].h; n++; }
      return s / n;
    });
    // The first and last twenty blocks keep their own ground (the road it leaves, the town it reaches)
    const PIN = 10, pinned = (i: number) => i < PIN || i >= sm.length - PIN;
    for (let i = 0; i < sm.length; i++) if (pinned(i)) sm[i] = pts[i].h;
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 1; i < sm.length; i++) if (!pinned(i)) sm[i] = Math.min(sm[i - 1] + 0.9, Math.max(sm[i - 1] - 0.9, sm[i]));
      for (let i = sm.length - 2; i >= 0; i--) if (!pinned(i)) sm[i] = Math.min(sm[i + 1] + 0.9, Math.max(sm[i + 1] - 0.9, sm[i]));
    }
    for (let i = PIN; i < pts.length - PIN; i += 2) out.push({ x: Math.round(pts[i].x), z: Math.round(pts[i].z), r0: 2.5, r1: 6, h: Math.max(SEA + 2, Math.round(sm[i])) });
  }
  return out;
}

/** Roof colours for a house's far-away stand-in. */
const ROOF_TONE: Record<string, string> = { red: '#9a4a36', blue: '#3e5a86', slate: '#4a4e58', thatch: '#b89a58', copper: '#3e7a66' };

/** Settlements where hostile creatures never spawn: [x, z, radius]. */
const SAFE_R: Record<string, number> = { cragsby: 64, holme: 60, scarrow: 64, aldermere: 270, cotters: 34, waystation: 30, gullmouth: 125, harrowgate: 95, coldhearth: 34, starwatch: 26, lighthouse: 18, hollowoak: 16, woodcamp: 20 };
export function safeZones(): [number, number, number][] {
  return plan().sites.filter((s) => SAFE_R[s.id]).map((s) => [s.x, s.z, SAFE_R[s.id]]);
}

/** Sites whose footprint rectangles touch a chunk. */
export function chunkRects(cx: number, cz: number): [number, number, number, number][] {
  return plan().rectsByChunk.get(chunkKey(cx, cz)) ?? [];
}

export function inRects(rects: [number, number, number, number][], x: number, z: number, pad = 0): boolean {
  for (const r of rects) if (x >= r[0] - pad && x <= r[2] + pad && z >= r[1] - pad && z <= r[3] + pad) return true;
  return false;
}

export { CHUNK };

/**
 * How a house front is built: timber-framed, close-studded, stone with quoins, weatherboarded, or
 * Morrow's white stone (cream quoins and a cream band at each floor, a black plinth, no timber).
 */
export type FrontId = 'framed' | 'studded' | 'quoined' | 'boarded' | 'white';
/** What dresses a front: a hood over the door, shutters, window boxes. */
export type TrimId = 'hood' | 'shutters' | 'boxes';
export interface HouseOpts { /** The door's kind and paint, where the role and the front don't decide it well (props.doorLeaf). */ doorKind?: DoorKind; doorPaint?: string; wall?: number; chimney?: boolean; frame?: number; role?: Role; closed?: boolean; impostor?: boolean; front?: FrontId; trim?: TrimId[]; /** No trade sign or awning (false); or a trade's sign on a shut house front (its emblem, props.shopSign). */ signs?: boolean | number }
/** Somewhere to write a house's blocks: the plan's overrides, or a live world (a player's own house). */
export interface BlockWriter { set(x: number, y: number, z: number, id: number): void }
export type HouseSink = Pick<Site, 'props' | 'rects' | 'impostor'>;

/**
 * A voxel house: walls with timber framing and windows, a three-high doorway, floors, stairs and
 * furniture inside (by role), the roof, a porch lantern and a chimney stack. Shared by the
 * settlements and by houses players build on their own lots.
 */
export function houseInto(O: BlockWriter, s: HouseSink, x0: number, z0: number, w: number, d: number, floors: number, base: number, roof: PropDesc['mat'], door: 'n' | 's' | 'e' | 'w', opts: HouseOpts = {}) {
  // On the block grid (a coast or a curve can hand over a fraction): the walls are laid on whole blocks,
  // and the door, the signs and what's inside have to line up with them
  x0 = Math.floor(x0); z0 = Math.floor(z0);
  const rect = (_s: HouseSink, a: number, b: number, c: number, e: number) => { s.rects.push([Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(e)]); };
  const clearUp = (x: number, z: number, from: number, to = from + 14) => { for (let y = from; y < Math.min(SY, to); y++) O.set(x, y, z, B.Air); };
  const foundation = (x: number, z: number, b: number, id: number = opts.front === 'white' ? B.Whitestone : B.Cobble) => { for (let y = Math.min(heightAt(x, z), b) - 1; y < b; y++) O.set(x, y, z, id); };

  // closed: a house front with a shut door and lit windows, not fitted out inside (most of the
  // New Town's terraces; a capital has more doors than anyone needs to open)
  const top = base + floors * 4;
  rect(s, x0 - 2, z0 - 2, x0 + w + 1, z0 + d + 1);
  for (let z = z0 - 1; z <= z0 + d; z++) for (let x = x0 - 1; x <= x0 + w; x++) clearUp(x, z, base, top + 12);
  for (let z = z0; z < z0 + d; z++) for (let x = x0; x < x0 + w; x++) foundation(x, z, base);
  // The front: what the walls are made of decides most of it, and the house's place the rest, so a
  // street isn't one house over and over (a player's plans say it outright)
  const pick = hash2(x0, z0, 77);
  const masonry = opts.wall === B.RedBrick || opts.wall === B.Sandstone;
  const style: FrontId = opts.front ?? (opts.wall === B.StoneBrick ? (pick < 0.5 ? 'quoined' : 'framed') : masonry ? 'quoined' : opts.wall === B.Planks ? (pick < 0.6 ? 'boarded' : 'framed') : opts.wall === B.Cobble ? 'quoined' : pick < 0.4 ? 'studded' : 'framed');
  // Dressed fronts: brick has sandstone at its corners and courses; sandstone, grey quoins and a carved cornice
  const quoin = (ly: number) => (opts.wall === B.RedBrick ? (ly % 2 === 0 ? B.Sandstone : B.RedBrick) : opts.wall === B.Sandstone ? (ly % 2 === 0 ? B.StoneBrick : B.Sandstone) : ly % 2 === 0 ? B.Cobble : B.StoneBrick);
  const course = (f: number) => (opts.wall === B.RedBrick ? B.Sandstone : opts.wall === B.Sandstone ? (f === floors - 1 ? B.CarvedStone : B.Sandstone) : B.Cobble);
  const plinth = masonry ? B.StoneBrick : B.Cobble;
  const wall = opts.wall ?? (style === 'boarded' ? B.Planks : style === 'quoined' ? B.StoneBrick : style === 'white' ? B.Whitestone : B.Plaster);
  const frame = opts.frame ?? B.Timber;
  const trim = opts.trim ?? [...(hash2(x0, z0, 79) < 0.4 ? ['hood'] : []), ...(hash2(x0, z0, 81) < 0.32 && style !== 'boarded' ? ['shutters'] : []), ...(hash2(x0, z0, 83) < 0.45 ? ['boxes'] : [])] as TrimId[];
  const doorX = door === 'n' || door === 's' ? x0 + Math.floor(w / 2) : door === 'e' ? x0 + w - 1 : x0;
  const doorZ = door === 'e' || door === 'w' ? z0 + Math.floor(d / 2) : door === 's' ? z0 + d - 1 : z0;
  /** The front's windows, for the shutters and the window boxes: [x, z, storey]. */
  const fronts: [number, number, number][] = [];
  const onFront = (x: number, z: number) => (door === 's' ? z === z0 + d - 1 : door === 'n' ? z === z0 : door === 'e' ? x === x0 + w - 1 : x === x0);
  for (let y = base; y < top; y++) {
    const ly = (y - base) % 4, f = Math.floor((y - base) / 4);
    for (let z = z0; z < z0 + d; z++) for (let x = x0; x < x0 + w; x++) {
      const ex = x === x0 || x === x0 + w - 1, ez = z === z0 || z === z0 + d - 1;
      if (!ex && !ez) { O.set(x, y, z, B.Air); continue; }
      const along = ez ? x - x0 : z - z0, span = ez ? w : d;
      const inner = along > 0 && along < span - 1;
      let id: number = wall;
      if (style === 'studded') {
        // Close studding: a post every other block, small windows between
        if (ex && ez) id = frame;
        else if (ly === 3) id = B.DarkPlanks;
        else if (f === 0 && ly === 0) id = B.Cobble;
        else if (along % 2 === 0) id = frame;
        else if (ly === 1 && along % 4 === 1 && inner) id = B.Window;
      } else if (style === 'quoined') {
        // Dressed stone: quoins at the corners in alternate courses, a string course between storeys
        if (ex && ez) id = quoin(ly);
        else if (ly === 3) id = course(f);
        else if (f === 0 && ly === 0) id = plinth;
        else if ((ly === 1 || ly === 2) && along % 3 === 1 && inner) id = B.Window;
      } else if (style === 'white') {
        // Morrow's white stone: the two stones of Callis, the black at the foot and the white above it.
        // Each house its own rhythm, so a quay isn't one front over and over: dressed corners and tall
        // windows; windows in pairs under a sandstone band; small plain windows in limewash; or plain
        // corners under a cream band
        const wv = Math.floor(hash2(x0, z0, 101) * 4);
        if (ex && ez) id = wv === 0 ? (ly % 2 === 0 ? B.TerraCream : B.Whitestone) : wv === 3 ? B.Whitestone : wall;
        else if (f === 0 && ly === 0) id = B.Blackstone;
        else if (ly === 3) id = wv === 1 ? B.Sandstone : wv === 2 ? wall : B.TerraCream;
        else if (inner && (wv === 1 ? (ly === 1 || ly === 2) && (along % 4 === 1 || along % 4 === 2)
          : wv === 2 ? ly === 1 && along % 4 === 2
          : (ly === 1 || ly === 2) && along % 3 === 1)) id = B.Window;
      } else if (style === 'boarded') {
        // Weatherboard: posts only at the corners and either side of the door, windows in pairs
        if (ex && ez) id = frame;
        else if (ly === 3) id = B.DarkPlanks;
        else if (f === 0 && ly === 0) id = B.Cobble;
        else if (f === 0 && onFront(x, z) && Math.abs(along - (ez ? doorX - x0 : doorZ - z0)) === 1) id = frame;
        else if ((ly === 1 || ly === 2) && along % 4 !== 0 && along % 4 !== 3 && inner) id = B.Window;
      } else {
        if (ex && ez) id = frame;
        else if (ly === 3) id = B.DarkPlanks;
        else if (f === 0 && ly === 0) id = B.Cobble;
        else if (along % 3 === 0) id = frame;
        else if ((ly === 1 || ly === 2) && along % 3 === 1 && inner) id = B.Window;
      }
      if (id === B.Window && ly === 1 && onFront(x, z) && !(x === doorX && z === doorZ)) fronts.push([x, z, f]);
      // The doorway: two blocks high, under a dark lintel
      if (x === doorX && z === doorZ && f === 0 && ly <= 1) id = opts.closed ? B.Barrier : B.Air;
      else if (x === doorX && z === doorZ && f === 0 && ly === 2) id = B.DarkPlanks;
      O.set(x, y, z, id);
    }
  }
  // Inside: a boarded floor, the upper storeys, stairs, furniture and lamplight
  O.set(doorX, base - 1, doorZ, B.StoneBrick); // threshold
  const chim = opts.chimney !== false ? chimneyCell({ x0, z0, w, d, door }) : undefined;
  const shape = { x0, z0, w, d, floors, base, door, doorX, doorZ, role: opts.role, tint: Math.floor(hash2(x0, z0, 5) * 3), chimney: chim };
  const ry = door === 'n' ? Math.PI : door === 's' ? 0 : door === 'e' ? Math.PI / 2 : -Math.PI / 2;
  const ox = door === 'e' ? 0.52 : door === 'w' ? -0.52 : 0, oz = door === 's' ? 0.52 : door === 'n' ? -0.52 : 0;
  // The door the building deserves: its trade's, or a home's to suit its front, painted or bare
  const dp = hash2(x0, z0, 97);
  const doorKind: DoorKind = opts.doorKind ?? (
    opts.role === 'inn' ? 'dutch' : opts.role === 'shop' ? 'glazed' : opts.role === 'workshop' ? 'studded' : opts.role === 'bank' ? 'iron'
    : opts.role === 'chapel' ? 'carved' : opts.role === 'office' ? 'panelled' : opts.role === 'store' || opts.role === 'vacant' ? 'rough'
    : style === 'white' ? (dp < 0.75 ? 'panelled' : 'painted')
    : style === 'quoined' ? (dp < 0.55 ? 'panelled' : dp < 0.85 ? 'painted' : 'cottage')
    : style === 'boarded' ? (dp < 0.5 ? 'cottage' : dp < 0.85 ? 'painted' : 'rough')
    : dp < 0.4 ? 'cottage' : dp < 0.8 ? 'painted' : 'panelled');
  const paints = style === 'white' ? MORROW_PAINTS : DOOR_PAINTS;
  const doorPaint = opts.doorPaint ?? (doorKind === 'cottage' || doorKind === 'rough' || doorKind === 'studded' || doorKind === 'iron' || doorKind === 'carved' || (doorKind === 'dutch' && dp < 0.5) ? undefined : paints[Math.floor(hash2(x0, z0, 99) * paints.length)]);
  if (opts.closed) s.props.push({ t: 'door', x: doorX + 0.5 + ox, y: base, z: doorZ + 0.5 + oz, ry, doorKind, color: doorPaint });
  else {
    for (let z = z0 + 1; z < z0 + d - 1; z++) for (let x = x0 + 1; x < x0 + w - 1; x++) O.set(x, base - 1, z, B.Planks);
    const fit = fitOut(shape);
    for (const [bx, by, bz, kind] of fit.blocks) O.set(bx, by, bz, kind === 'floor' ? B.Planks : kind === 'step' ? B.DarkPlanks : kind === 'barrier' ? B.Barrier : B.Air);
    for (const f of fit.furn) s.props.push({ t: 'furn', item: f.item, x: f.x, y: f.y, z: f.z, ry: f.ry, tint: f.tint ?? shape.tint, altar: f.altar });
    const leaf = openDoorPlace(shape);
    s.props.push({ t: 'furn', item: 'doorOpen', x: leaf.x, y: base, z: leaf.z, ry: leaf.ry, swing: true, doorKind, color: doorPaint, role: opts.role ?? 'home' });
  }
  // The porch lantern goes on whichever side of the door has bare wall, never over a window
  const glazed = new Set(fronts.filter(([, , f]) => f === 0).map(([x, z]) => x + ',' + z));
  let lampK = 0;
  for (const k of [1, -1]) {
    const lx = doorX + (oz ? k : 0), lz = doorZ + (ox ? k : 0);
    // (nor where the next window's shutter folds back)
    if (glazed.has(lx + ',' + lz) || (trim.includes('shutters') && glazed.has((lx + (oz ? k : 0)) + ',' + (lz + (ox ? k : 0))))) continue;
    lampK = k;
    s.props.push({ t: 'wallLantern', x: doorX + 0.5 + ox * 0.9 + (oz ? 1.2 * k : 0), y: base + 2.3, z: doorZ + 0.5 + oz * 0.9 + (ox ? 1.2 * k : 0), ry });
    break;
  }
  // A door a block over the ground outside gets a half step; two blocks, a stone step and a half step before it
  const out: [number, number] = door === 's' ? [0, 1] : door === 'n' ? [0, -1] : door === 'e' ? [1, 0] : [-1, 0];
  {
    const ex = doorX + out[0], ez = doorZ + out[1], g = heightAt(ex, ez), rise = base - g;
    if (rise === 1) s.props.push({ t: 'doorstep', x: ex + 0.5 - out[0] * 0.1, y: g, z: ez + 0.5 - out[1] * 0.1, ry });
    else if (rise === 2) {
      O.set(ex, g, ez, B.StoneBrick);
      s.props.push({ t: 'doorstep', x: ex + out[0] + 0.5 - out[0] * 0.1, y: g, z: ez + out[1] + 0.5 - out[1] * 0.1, ry });
    }
  }
  // The trim: a hood over the door, shutters either side of the front windows, boxes of flowers under them
  const faceAt = (x: number, z: number): [number, number] => [x + 0.5 + out[0] * 0.53, z + 0.5 + out[1] * 0.53];
  if (trim.includes('hood')) {
    const [hx, hz] = faceAt(doorX, doorZ);
    s.props.push({ t: 'roof', x: hx + out[0] * 0.45, y: base + 2.95, z: hz + out[1] * 0.45, len: 2.6, span: 1.3, rise: 0.55, ry: out[0] ? Math.PI / 2 : 0, mat: roof });
  }
  const shutterTone = ['#3a5a7a', '#4a6a3a', '#7a3a2a', '#2a4a4a', '#5a4a6a'][Math.floor(hash2(x0, z0, 85) * 5)];
  for (const [fx, fz, f] of fronts) {
    const [cx, cz] = faceAt(fx, fz);
    const sx = out[1] !== 0 ? 1 : 0, sz = out[0] !== 0 ? 1 : 0;
    // A shutter folds back against the wall beside its window: not over the door, nor over the next window
    const glass = new Set(fronts.filter((w) => w[2] === f).map(([x, z]) => x + ',' + z));
    if (trim.includes('shutters') && style !== 'studded' && style !== 'boarded') for (const k of [-1, 1]) {
      const nx = fx + sx * k, nz = fz + sz * k;
      if ((f === 0 && nx === doorX && nz === doorZ) || glass.has(nx + ',' + nz)) continue;
      s.props.push({ t: 'shutter', x: cx + sx * k * 0.74, y: base + f * 4 + 1, z: cz + sz * k * 0.74, ry, color: shutterTone });
    }
    if (trim.includes('boxes') && f === 0) s.props.push({ t: 'windowBox', x: cx, y: base + 0.95, z: cz, ry });
  }
  // A trade hangs its sign out beside the door, on the side the lantern isn't, and a shop puts an
  // awning over its front window
  const trade = typeof opts.signs === 'number' ? opts.signs : opts.role === 'inn' ? 0 : opts.role === 'shop' ? 1 : opts.role === 'workshop' ? 2 : opts.role === 'office' || opts.role === 'bank' ? 3 : -1;
  // (only on a building you can go into: a sign on a shut door sends people knocking at a wall)
  if (trade >= 0 && opts.signs !== false && !opts.closed) {
    const sideK = lampK ? -lampK : 1;
    const [hx, hz] = faceAt(doorX, doorZ);
    const tx = out[1] !== 0 ? 1 : 0, tz = out[0] !== 0 ? 1 : 0;
    const sx = hx + tx * sideK * 1.5, sz = hz + tz * sideK * 1.5;
    const tone = ['#7a2a24', '#2f528f', '#3f6a3a', '#5a3a6a', '#2a2a30', '#8a5a1e'][Math.floor(hash2(x0, z0, 89) * 6)];
    s.props.push({ t: 'shopSign', x: sx, y: base + 3.1, z: sz, ry, color: tone, tint: trade === 1 && hash2(x0, z0, 91) < 0.3 ? 5 : trade === 2 && hash2(x0, z0, 93) < 0.3 ? 4 : trade });
    if (trade === 1 || (trade === 0 && hash2(x0, z0, 95) < 0.5)) {
      const win = fronts.find(([fx, fz, f]) => f === 0 && Math.abs(fx - doorX) + Math.abs(fz - doorZ) >= 2);
      if (win) { const [ax, az] = faceAt(win[0], win[1]); s.props.push({ t: 'awning', x: ax, y: base + 2.85, z: az, ry, color: tone, len: 2.2 }); }
    }
  }
  const alongX = w >= d;
  const span = alongX ? d : w;
  // Far off, a block in the roof's colour; a white stone house, its white walls under a roof-coloured cap
  if (opts.impostor !== false && style === 'white') s.impostor.push({ x: x0 + w / 2, y: base + floors * 2, z: z0 + d / 2, w, h: floors * 4, d, color: '#e6e2d6' }, { x: x0 + w / 2, y: top + 1.3, z: z0 + d / 2, w: Math.max(w, d) * 1.25, h: 2.6, d: 0, color: ROOF_TONE[roof ?? 'red'], cone: true });
  else if (opts.impostor !== false) s.impostor.push({ x: x0 + w / 2, y: base + floors * 2 + 1.2, z: z0 + d / 2, w, h: floors * 4 + 2.4, d, color: ROOF_TONE[roof ?? 'red'] });
  s.props.push({ t: 'roof', x: x0 + w / 2, y: top, z: z0 + d / 2, len: alongX ? w : d, span, rise: roofRise(span), ry: alongX ? 0 : Math.PI / 2, mat: roof, plain: style === 'white' || undefined, dormers: floors > 1 ? (alongX ? (door === 's' ? 1 : door === 'n' ? -1 : 0) : (door === 'e' ? 1 : door === 'w' ? -1 : 0)) : 0 });
  if (chim) {
    // A stone stack standing proud of the gable end wall, from the ground up past the ridge; the
    // wall behind it is stone too, where the hearth stands inside.
    const [wx, wz] = chim;
    const ox = wx === x0 ? -1 : wx === x0 + w - 1 ? 1 : 0, oz = ox ? 0 : wz === z0 ? -1 : 1;
    const cx = wx + ox, cz = wz + oz;
    const apex = roofApex(span, roofRise(span), roofOverhang(roof === 'thatch'));
    const stack = style === 'white' ? B.Whitestone : B.Cobble;
    for (let y = base; y < top; y++) O.set(wx, y, wz, stack);
    foundation(cx, cz, base, stack);
    for (let y = base; y < top + apex + 1.5; y++) O.set(cx, y, cz, y < top + apex + 0.5 ? stack : style === 'white' ? B.Blackstone : B.StoneBrick);
    s.props.push({ t: 'smoke', x: cx + 0.5, y: Math.ceil(top + apex + 1.5) + 0.2, z: cz + 0.5 });
  }
}

/**
 * Every banner hangs clear of the stone it's fixed to. Builders place them by eye, and a cloth set a
 * few tenths into a wall, or long enough to reach the ground, cuts through it. Each banner whose
 * cloth (1 wide, 2.2 long, plus the room it waves in) or rod meets a solid block is eased out from
 * the wall along its own normal, a twentieth at a time, then lifted if it still drags; one that
 * can't be settled within a block is taken down. scripts/sitecheck.ts checks the result.
 */
/**
 * Nothing stands on air or water (owner 2026-11-12, "Gullmouth had lots of floating props"): every prop that stands
 * on the ground (a crate, a barrel, a bench, a lamp post, a cart, a sign, a piece of furniture) whose feet have no
 * solid block under them is let down onto whatever is below, within six blocks; one with only water or air under it
 * (left on the edge of a quay that was moved, or over a hole) is taken away. Pieces stacked on another (a crate on a
 * crate) come down with the one under them. The owner's Minecraft land isn't in the plan, so its props are left be;
 * a ship's great cabin and a wreck stand on their own decks. scripts/sitecheck.ts and .walker/float.ts check it.
 */
const STANDING = new Set<string>(['crate', 'barrel', 'bench', 'bollard', 'lantern', 'cart', 'fishBox', 'lobsterPots', 'netRack', 'woodpile', 'planter', 'trough', 'firepit', 'well', 'wellhead', 'anvil', 'bellows', 'tent', 'stall', 'butt', 'pump', 'sign', 'notice', 'desk', 'crane', 'barrelRack', 'cheeseRack', 'smokeRack', 'tanVat', 'hideFrame', 'potStill', 'winePress', 'washLine', 'beehive', 'scarecrow', 'hatch', 'postBox', 'statue', 'ringSeat', 'parasol', 'doorstep', 'furn']);
const NOT_FLOOR_FURN = new Set<string>(['lamp', 'letters', 'candles', 'pinned', 'offering', 'ribbons', 'gull', 'spyglass']);
function settleProps(sites: Site[], O: Overrides): void {
  const index = new Map<number, Map<number, number>>();
  const cellOf = (x: number, y: number, z: number): number | undefined => {
    const k = chunkKey(x >> 5, z >> 5);
    let m = index.get(k);
    if (!m) { m = new Map(); const a = O.map.get(k) ?? []; for (let i = 0; i < a.length; i += 2) m.set(a[i], a[i + 1]); index.set(k, m); }
    return m.get(localIdx(x & 31, y, z & 31));
  };
  const solid = (fx: number, fy: number, fz: number): boolean => {
    if (fy < 0) return true;
    const o = cellOf(fx, fy, fz);
    // (a barrier is a prop's own collision, not ground: a crate's barrier doesn't hold the crate up)
    if (o !== undefined) return o !== B.Air && o !== B.Water && o !== B.Barrier && !!BLOCKS[o]?.solid && o !== B.OakLeaves && o !== B.BirchLeaves && o !== B.PineLeaves;
    return fy < heightAt(fx, fz);
  };
  /** The prop's own barrier in its column (feet and the block over), lifted off when the prop moves or goes; put back where it lands. */
  const lift = (fx: number, y0: number, fz: number): number => { let n = 0; for (const y of [y0, y0 + 1]) if (cellOf(fx, y, fz) === B.Barrier) { O.set(fx, y, fz, B.Air); index.get(chunkKey(fx >> 5, fz >> 5))?.set(localIdx(fx & 31, y, fz & 31), B.Air); n++; } return n; };
  const mc = MC_PIECES.map((p) => pieceBounds(p));
  const inMc = (x: number, z: number) => mc.some((b) => x >= b.x0 - 2 && x <= b.x1 + 2 && z >= b.z0 - 2 && z <= b.z1 + 2);
  let moved = 0, gone = 0;
  for (const site of sites) {
    if (site.id === 'cabins' || site.id.startsWith('wreck') || site.id.startsWith('mc')) continue;
    site.props = site.props.filter((d) => {
      if (!STANDING.has(d.t) || (d.t === 'furn' && (NOT_FLOOR_FURN.has(String(d.item)) || String(d.item).startsWith('head:')))) return true;
      if (inMc(d.x, d.z)) return true;
      const fx = Math.floor(d.x), fz = Math.floor(d.z), base = Math.floor(d.y + 0.02), frac = d.y - base;
      // (a piece set a little above a whole block sits on another piece: what counts is the block under that)
      const feet = base;
      void frac;
      if (solid(fx, feet - 1, fz) || solid(fx, feet, fz)) return true;
      for (let k = 2; k <= 6; k++) if (solid(fx, feet - k, fz)) {
        const had = lift(fx, feet, fz);
        d.y -= k - 1; moved++;
        for (let i = 0; i < had; i++) O.set(fx, feet - k + 1 + i, fz, B.Barrier);
        return true;
      }
      lift(fx, feet, fz);
      gone++;
      if ((globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.SETTLE_LOG) console.log('  gone: ' + site.id + ' ' + d.t + ' ' + (d.item ?? '') + ' ' + d.x.toFixed(1) + ',' + d.y + ',' + d.z.toFixed(1));
      return false;
    });
  }
  if ((globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.SETTLE_LOG) console.log('settled props: moved ' + moved + ', taken away ' + gone);
}

function settleBanners(sites: Site[], O: Overrides): void {
  const index = new Map<number, Map<number, number>>();
  const cellOf = (x: number, y: number, z: number): number | undefined => {
    const k = chunkKey(x >> 5, z >> 5);
    let m = index.get(k);
    if (!m) {
      m = new Map();
      const a = O.map.get(k) ?? [];
      for (let i = 0; i < a.length; i += 2) m.set(a[i], a[i + 1]);
      index.set(k, m);
    }
    return m.get(localIdx(x & 31, y, z & 31));
  };
  const solid = (x: number, y: number, z: number): boolean => {
    const fx = Math.floor(x), fy = Math.floor(y), fz = Math.floor(z);
    const o = cellOf(fx, fy, fz);
    if (o !== undefined) return o !== B.Air && o !== B.Water && !!BLOCKS[o]?.solid && o !== B.OakLeaves && o !== B.BirchLeaves && o !== B.PineLeaves;
    return fy < heightAt(fx, fz);
  };
  const clear = (x: number, y: number, z: number, c: number, s: number): boolean => {
    const at = (u: number, v: number, n: number) => solid(x + u * c + n * s, y + v, z - u * s + n * c);
    for (let u = -0.45; u <= 0.46; u += 0.15) for (let v = -0.1; v >= -2.15; v -= 0.25) for (const n of [-0.12, 0, 0.12]) if (at(u, v, n)) return false;
    for (const u of [-0.58, 0, 0.58]) if (at(u, 0.05, 0)) return false;
    return true;
  };
  for (const site of sites) {
    site.props = site.props.filter((d) => {
      if (d.t !== 'banner') return true;
      const ry = d.ry ?? 0, c = Math.cos(ry), s = Math.sin(ry);
      if (clear(d.x, d.y, d.z, c, s)) return true;
      for (const lift of [0, 0.5, 1]) for (let i = 1; i <= 20; i++) for (const sign of [1, -1]) {
        const off = sign * i * 0.05, x = d.x + off * s, z = d.z + off * c;
        if (!clear(x, d.y + lift, z, c, s)) continue;
        d.x = x; d.z = z; d.y += lift;
        return true;
      }
      return false;
    });
  }
}
