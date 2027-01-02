import { ALL_LOGS, HARDNESS, ORE_COLOURS, WOOD_COLOURS, type NewWood } from '../data/woodsAndOres';
import { isRich, RICH_EXTRA, rollFind } from '../data/finds';
import { REGION_GAME } from '../data/hunting';
import { ORE_BLOCK } from '../world/chunkgen';
import { LEAF_BLOCKS } from '../world/blocks';
import { bondTier, cleanPetName, COLLAR_AT, CARE_BOND, COSMETIC_BY_ID, cosOf, DAY_BOND_MAX, freshPet, need, PET_COSMETICS, petDay, spirits, spiritsWord, type CosSlot, type PetCosmetic, type PetState } from '../data/petCare';
import { TOWER as TOWER_AT } from '../data/tower';
import { PostFX } from '../core/PostFX';
import { LIGHT } from '../world/light';
import { drawFace } from '../ui/skin';
import * as THREE from 'three';
import { SeaLife } from './SeaLife';
import { SeaBed, climateAt, depthAt } from './SeaBed';
import { Deep } from '../world/deep';
import { Birds } from './Birds';
import { PETS } from '../data/pets';
import { Companion } from '../entities/Companion';
import { BRIDGE_NEED, BRIDGES, canLearn, pointsAt, rankOf, spent, TALENTS, TIER_GATE, TREES } from '../data/talents';
import { landAt, landOf, type LandId } from '../world/land';
import { ArenaCrowd } from './ArenaCrowd';
import { StoryProps } from './StoryProps';
import { MORROW_OX } from '../world/morrow';
import { vikingDist } from '../world/morrowLocal';
import { CALLIS_PACKET } from '../world/morrow';
import { STAIR_LANDING, STAIR_PACKET } from '../world/serra';
import { plan as sitePlan } from '../world/sites';
import { applyRank, earlyPoints, MORPHS, RANK_AT, RANK_NAMES, rankFor as skillRankFor, RESPEC_PER_POINT, SHARDS_PER_POINT } from '../data/skillpoints';
/** Session storage: the character to go straight into after crossing between lands. */
const ENTER_KEY = 'everrealm.enter';
import type { Equip } from '../data/items';
import { BRIGHTCUT, REGION_ARMOUR, WEIGHTS } from '../data/armour';
import { chestColours, lookBase, looksFor, OUTFIT_SLOTS, outfitPick, shownIn, type OutfitSlot } from '../data/looks';
/** One of the five outfits kept in the wardrobe (Game.outfitTabs). */
interface OutfitTab { name: string; look: Record<string, unknown>; shows?: Record<string, string | null>; hide?: { head: boolean; hands: boolean; cape: boolean }; dyes?: Record<string, { main?: string; trim?: string }>; match?: boolean }
import { Reckoning, type BoutId } from './Reckoning';
import { OLD_WEAPON_MODELS, REGION_WEAPONS } from '../data/weapons';
import { Stage } from './Stage';
import { Chests, TIERS } from './Chests';
import { LoreBooks } from './LoreBooks';
import { FishSchools } from './FishSchools';
import type { Palette } from '../entities/creatures';
import { BOOK_BY_ID, LORE_BOOKS, SHELVES } from '../data/lorebooks';
import { BINDINGS } from '../data/lorebooks2';
import { kindOf } from '../data/reading';
import { FACTIONS, factionRank } from '../data/factions';
import { HEARING } from './Bard';
import type { PartId } from '../data/tunes';
import { BASH_POSE, FIGURE } from '../entities/humanoid';
import { DAY_MINUTES, easeStoryHour, setStoryHour, realmNow, skyHour, worldHour } from '../world/clock';
import { floodOver } from '../world/bigWater';
import { Cinema } from './Cinema';
import { CINE, CINES } from '../data/cinematics';
import { COMPANIONS as COMP_DEFS } from '../data/companions';
import { WORKS as WORKS_TIME } from '../data/worksTime';
import { swellAt, swellSize } from '../world/swell';
import { SeaStorms } from './SeaStorms';
import { GammerIsle } from '../world/GammerIsle';
import { GAMMER_CALLS } from '../data/gammerCourse';
import { GAMMER_QUAYS } from '../data/gammerQuays';
import { callIndex, GAMMER_REACH, gammerPose, groundLocal, homecoming, nextCall, SPOTS as GAMMER_SPOTS, spotNow, toLocal, toWorld, whitlowPass } from '../world/gammer';
import { WHITLOW_LANDING } from '../world/morrow';
import { STREET_JOIN, characterDetail } from '../entities/lod';
import { placeOnlyShown } from '../core/placing';
import { Activities } from './Activities';
import { legacyChunkKey, v2ChunkKey, v3ChunkKey } from '../world/VoxelWorld';
import { createRenderer } from '../core/Renderer';
import { DIALOGUE, READABLES } from '../data/dialogue';
import {
  ANIMAL_SPAWNS, ENEMIES, ENEMY_SPAWNS, FISH_TABLE, levelForXp, xpForLevel, ORE_INFO, RECIPES, REGION_SPAWNS, STATION_NAMES, SHOP_STOCK, SKILLS, Station, TREE_INFO, RIDE_PACE, RIDE_RANKS, RIDE_WIND, rideRank,
  type EnemyType,
} from '../data/gameplay';
import { activeSet, gearPoints, ITEMS, SkillId } from '../data/items';
import { TROPHY_SETS, trophiesWorn, type TrophyId } from '../data/trophies';
import { contractSteps, contractTitle, type Contract } from '../data/company';
import { INFIRMARY_BY_ID, POOR, TREAT_COST } from '../data/infirmary';
import { affixFits, AFFIXES, baseOf, MAKER_TAG, makerCode, makerOf, signed, ENCHANTS, enchantedId, NAMED_BY_SOURCE, rollGear, unidentified, withLevel, type DropSource, type NamedFx } from '../data/gear';
import { ARMOUR_LEANINGS, COLOUR_WORD, craftColour, craftPoints, PASSIVE, PASSIVES, QUALITY_STEPS, researchMinutes, WEAPON_LEANINGS } from '../data/crafting';
import { NPCS } from '../data/npcs';
import { QUESTS } from '../data/quests';
import { Animal, type AnimalKind } from '../entities/Animal';
import { Enemy, FOE_RULES, type EnemyContext } from '../entities/Enemy';
import { EFFECTS, inflictionOf, type EffectId, type Infliction } from '../data/effects';
import { Companions } from './Companions';
import { DYE_COST, DYE_SLOTS, STARTER_DYES, dyeLook, type DyeChannel, type DyeSlot } from '../data/gearDyes';
import { COMPANIONS, compShort, type CompanionId, type CompanionRole } from '../data/companions';
import { talksHad, talkWaiting } from '../data/companionTalks';
import { SlashTrail } from '../entities/slash';
import { Appearance, HeldItem, Humanoid, heldObject, offhandObject, setGearModels, type AnimState } from '../entities/humanoid';
import { shapeIcon, warmIcons } from '../ui/icons';
/** How long each skill move holds the body before walking takes it back (seconds). */
/** The sound of each calling's moment (data/rhythm.ts, systems/Foley.ts). */
const MOMENT_SFX: Record<CallingId, Sfx> = { warden: 'mWarden', reaver: 'mReaver', ashcaller: 'mKindler', wizard: 'mWizard', pathfinder: 'mPathfinder', mender: 'mMender', gravecaller: 'mGrave', prowler: 'mProwler' };
/** What each calling sets out with (startNew gives the same). */
const START_WEAPON: Partial<Record<CallingId, string>> = { pathfinder: 'w_hollin_bow', prowler: 'w_hollin_dagger', ashcaller: 'w_hollin_staff', wizard: 'w_hollin_staff', mender: 'w_hollin_staff', gravecaller: 'w_hollin_staff' };
const SKILL_ANIM: Partial<Record<AnimState, number>> = { attack: 0.4, cleave: 0.55, shoot: 0.5, cast: 0.5, stomp: 0.6, dash: 0.42, throw: 0.5, whistle: 0.85, crouch: 0.65 };
import { Npc } from '../entities/Npc';
import { Player } from '../entities/Player';
import { AudioSystem, Sfx, voiceOf, type Soundscape, type Bed } from '../systems/Audio';
import { interiorMap, interiorOrigin } from '../ui/interiorMap';
import { DUNGEON_KEYS, FRAG_CHANCE, KEY_OF } from '../data/keys';
import type { ThemeId } from '../systems/music/Score';
import { GAMMER_MUSIC, NIGHT_MUSIC, PLACE_MUSIC, REGION_PIECE, REGION_THEME, SEA_MUSIC } from '../data/regionMusic';
import { CameraRig } from '../systems/CameraRig';
import { Input } from '../systems/Input';
import { Particles } from '../systems/Particles';
import { CreatureModel, mountModel, type CreatureKind, type MountLook } from '../entities/creatures';
import { riderLift, riderPose, spareSeats, type SeatPose } from '../entities/seats';
import { cartKey, maleByDefault, mountKey, mountOf, parseMountKey, sexesOf } from '../data/mountLooks';
import { MountChooser } from '../ui/MountChooser';
import { LookingGlass } from '../ui/LookingGlass';
import { TouchControls } from '../ui/TouchControls';
import { Crowd, CrowdZone, townsLook } from './Crowd';
import { Hunting } from './Hunting';
import { Projects } from './Projects';
import { RoadHalts, WHEEL_LOGS } from './RoadHalts';
import { roadLook, Roadfolk } from './Roadfolk';
import { PrisonCart } from './PrisonCart';
import { Justice } from './Justice';
import { HorseTheft, HORSE_PRICE } from './HorseTheft';
import { mountWord } from '../systems/mountVoice';
import { BOND_LEVELS, DAILY_BOND, DOWN_MS, FEEDS, SADDLES, bagsOf, bondLevel, coatWord, coreWord, forHorse, horseFx, hurtShare, muddy, newHorse, settle as settleHorse, traitsOf, type HorseState } from '../data/horseCare';
import { Voyage, type Harbour } from './Voyage';
import { ISLAND_COURSES } from '../data/islandCourses';
import { MASTERY, MASTERY_BY_ID, masteryEarned, readMastery, type MasteryId } from '../data/mastery';
import { CockyRoad } from './CockyRoad';
import { FirstPerson, moveFor } from './FirstPerson';
import { COCKY, COCKY_BACK } from '../data/cockyRoad';
import { Sailing, type Ship, type ShipState } from './Sailing';
import { Boarding, type BoardState } from './Boarding';
import { Freight } from './Freight';
import { Calls } from './Calls';
import { Soundmarks } from './Soundmarks';
import { SceneCam } from './SceneCam';
import { goodOf, portOf } from '../data/freight';
import { type Hand, handOf, MATES, PRIZE, PRIZE_MS } from '../data/shipCrew';
import { BERTHS, HULL_PAINTS, HULLS, RAIDERS, SAIL_CLOTHS, SALVAGE, WALE_PAINTS, type HullId, type Livery } from '../data/naval';
import { buildShip, decodeDesign, PARTS, slotsOf } from '../data/shipParts';
import { applyColourVision } from '../ui/colourVision';
import { ATTACK_WAYS, BEAST_NOTES, BEAST_TIERS, bestiaryRoster, ROLE_WAYS } from '../data/bestiary';
import { CABINS, CABIN_BASE, cabinAt, cabinFixtures, cabinReserved, cabinShape } from '../data/cabins';
import { CRIME, JURISDICTIONS, jurisdictionAt } from '../data/justice';
import '../data/pledges';
import { Doll } from '../ui/Doll';
import { Dailies } from './Dailies';
import { Waymarks, waymarks, waymarkFare } from './Waymarks';
import { FEATS, FeatApi, featPoints } from '../data/feats';
import { elsewhere } from '../data/content/opening';
import { TRADE_ASK, TRADE_MASTERS } from '../data/content/tradeMasters';
import { PITCHES, PITCH_BY_ID, PITCH_RENT, PITCH_WEEKS } from '../data/pitches';
import { TRADE_BY_ID, jobDay, KEEPSAKE, TRADE_SKILL, type TradeId } from '../data/jobs';
import { Hud, MapMarker, PlateInfo, QuestEntry, ShopView , EventPanel } from '../ui/Hud';
import { SHOPS, shopBuyPrice, shopPrice } from '../data/shops';
import { SHOP_SAYS } from '../data/shopSays';
import { STABLES } from '../data/stables';
import { POSTS, postBoxOf, postFare, postHours, postKnown, seaCourse } from '../data/travel';
import { type LfgNotice, Online, type HallView, type HomeHeld, AnglBoard } from '../net/Online';
import { BOARDS, SCENES, SET_PIECES, STORY_SKIES } from '../data/content';
import { Scenes } from './Scenes';

/** Chapter numbers for the main story's quests, I to XXX. */
const ROMAN = ['', ...Array.from({ length: 199 }, (_, i) => { let n = i + 1, s = ''; for (const [v, r] of [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']] as const) while (n >= v) { s += r; n -= v; } return s; })];
/** People whose every conversation is a story scene. */
const STORY_CAST = new Set(['lowen', 'maren', 'rhosyn', 'wynn', 'sela', 'selaSitting', 'joan', 'joanSitting']);
/** The stretch of temple floor that lifts in Chapter V: centre, radius and paving height. */
const LIFT = { x: 1201, z: 1800, r: 6, y: 89 };
import { ALDERMERE, BANKS, CAMP, COLD, COTTAGE, GULL, QUEST_SPAWNS, TEMPLE, WORKS, WORLD_THINGS, WorldThing } from '../data/places_regional';
import { bigIsle } from '../world/holms';
import { B, isLeaves, isSolid } from '../world/blocks';
import { fellTree, FishSpot, LOWER_WEND, OreNode, regrowTree, TreeNode } from '../world/generate';
import { distToPolyline } from '../world/noise';
import { Interactable } from '../world/structures';
import { DialogueTree, DNode, GameApi } from './api';
import { GameWorld , ForageSpot } from './GameWorld';
import { OWN_NAME, places } from '../data/places';
import { fireMaterial, flameCard, furniture, NEON_SIGNS, PUMPKIN_GLOW } from '../world/props';
import { inRoof, roofOver } from '../world/roofVolumes';
import { coastX, heightAt, regionAt, REGION_INFO, RegionId, riverDist, SEA } from '../world/terrain';
import { hash2 } from '../world/noise';
import { weatherAt } from '../world/weather';
import { snowUnder } from '../world/snow';
import { gives, stepOn } from '../world/ground';
import type { ChunkResult } from '../world/chunkgen';
import { chunkKey } from '../world/VoxelWorld';
import { filterLanguage, fixSave, Inventory, newSave, SaveData, writeSave, INV_SIZE, DEFAULT_SETTINGS, type Settings } from './state';
import { MAX_CHARACTERS, deleteCharacter, lastPlayed, listCharacters, newCharacterId, rememberCharacter, saveKeyFor, setLastPlayed } from './roster';
import { CharSummary, FrontCtx, Frontend } from '../ui/Frontend';
import { originById } from '../data/origins';
import { ClassKit } from './ClassKit';
import { Festivals } from './Festivals';
import { Home, Piece } from './Home';
import { Building, doorCell, stallAt, type LaidBlock, type LotHouse } from './Building';
import { GuildHalls } from './GuildHalls';
import type { Friend } from './ClassKit';
import { PostStations } from './PostStations';
import { POST_CART_KEY } from '../data/postStations';
import { ARROW_SHOT, BASH, SPELL_SHOT, CALLING_POOL, CAST_TIME, EXPOSED, GCD, GUARD, INTERRUPT_AT, INTERRUPT_OF, INTERRUPTS, OFF_GCD, POOLS, PUSHBACK, QUEUE_WINDOW, SKILL_COST, SLOT_COST, type Cost, type Interrupt } from '../data/combat';
import { Tower, TOWER_DAILY, TOWER_WEEKLY } from './Tower';
import { Arena } from './Arena';
import { Survival } from './Survival';
import { restoreStash } from './survivalStash';
import { SurvivalUi, survivalTab } from '../ui/survivalUi';
import { onFkIsle } from '../world/arenaIsle';
import { BEATEN_BY, CALLING_ELEMENT, ELEMENTS, ENCHANT_ELEMENT, elementMult, foeElement, WARD_CAP, WARD_OF, type Element } from '../data/elements';
import { LINES, lineSkill, type LineSkill } from '../data/skillLines';
import { LINE_PASSIVES, LINE_PASSIVE, lineName, passiveLive, passivesOfLine, type LinePassiveId } from '../data/linePassives';
import type { ScheduledShip } from '../world/Ferry';
import { HALL_BY_ID, HALLS, forgeStations, hallArrive, hallCounter, hallMaps, hallTable, inHall, type HallId } from '../data/guildhalls';
import { LotBuild } from './LotBuild';
import { HouseGuests } from './HouseGuests';
import { COMP_SLOTS, type CompSlot } from './Companions';
import { bondOf, nextBond, BOND_GIVES, LOYAL_PERK } from '../data/companionBonds';
import { giftTag, GIFT_TAG_NAME, GIFT_TASTES, reactionTo, type GiftTag } from '../data/companionGifts';
import { Planner } from './Planner';
import { Bank } from './Bank';
import { MIRADOR_WAS, VILLA_BY_ID, VILLA_RESALE, villaDoor, villaGate, villaLocks, villaPlace, villaSeller, villaShape, VILLAS } from '../data/mirador';
import { VERANDAH_HOMES } from '../data/verandahHomes';
import { ESTATE_HOMES } from '../data/oldMoneyHomes';
import { setBuggyMaker } from '../entities/voxmounts';
import { drivenBuggy } from '../world/betterProps';
import { Buggies } from './Buggies';
import { Golf } from './Golf';
import { Hoops, type HoopMsg } from './Hoops';
import { nearCourt } from '../world/courtPlan';
import { COTTAGE_SHAPE, costOf, HomeShape, housePlace, HouseSpec, Lot, LOT_BY_ID, LOT_D, LOT_PRICE, LOT_W, LOTS, lotFront, plotShape, readPlot, WENDSIDE_LOTS } from '../data/housing';
import { updateDoors } from '../world/Doors';
import { nearestFlame } from '../world/flames';
import { weaponSounds } from '../systems/Foley';
import { Social } from './Social';
import { Exchange } from './Exchange';
import { Mail } from './Mail';
import { Seasons } from './Seasons';
import { WakeFair } from './WakeFair';
import { FrostGround } from './FrostGround';
import type { FrostGame } from '../data/frostGround';
import { Gatherings } from './Gatherings';
import { BAIT_OF, COLD_REGIONS, FEN_REGIONS, FISH_BY_ID, fishWeight, MYTHICS, ROD_STATS, rollFish, SPOT_WATER, TIER_FIGHT, TIER_NAME, WARM_REGIONS, WATER_NAME, type FishDef, type FishWater } from '../data/fish';
import { lakeDist } from '../world/terrain';
import { DragonPass } from './DragonPass';
import { SkyLight } from './SkyLight';
import { gatheringBoard } from '../data/gatherings';
import { Farming, farmPatches } from './Farming';
import { MessagePosts, Post, Post_weathered } from './Posts';
import { Rowboat, rowboatModel, hullBlocks, overHull, BOAT_FLOOR } from './Rowboat';
import { PostRide, rideMinutes, roadNet, wayLength } from './PostRide';
import { mewJetty, type Site } from '../world/sites';
import { h3 } from '../world/siteProps';
import { COSTUMES } from '../data/costumes';
import { MONUMENTS } from '../data/monuments';
import { jewelDrop, jewelsWorn } from '../data/jewellery';
import { CALLING_SCHOOL, SKILL_SCHOOL } from '../data/skillSchools';
import { BOATMEN, BOAT_HIRE, BOAT_HIRE_MS } from '../data/content/boats';
import type { FairGameId } from '../data/wakeFair';
import { REEKS } from '../data/inkholm';
import { Dungeons } from './Dungeons';
import { Breakables } from './Breakables';
import { SetPieces } from './SetPieces';
import { Hargrove } from './Hargrove';
import { SharedMobs } from './SharedMobs';
import { QuartersTable } from './QuartersTable';
import { TavernTable } from './TavernTable';
import { Clues } from './Clues';
import { Races } from './Races';
import { Doubloons } from './Doubloons';
import { Gamepad } from '../systems/Gamepad';
import type { BuiltShip } from '../data/shipParts';
import { ShipPanel } from '../ui/shipPanel';
import { HelmHands } from './HelmHands';
import { HomePicker } from '../ui/HomePicker';
import { FEST_HATS, HATS } from '../ui/Frontend';
import { CALLING_SHOW } from '../data/callingShow';
import { setHourShift } from '../world/clock';
/** A home held besides the one you live in (Game.held): its furniture, and a lot's plans, blocks and stall, or a room's tenancy. */
export interface HeldHome { id: string; kind: 'villa' | 'lot' | 'cottage' | 'room'; furn: unknown[]; plot?: unknown; blocks?: unknown; stall?: boolean; tenancy?: unknown }
import { GAMING_BY_NPC, type TavernGame } from '../data/tavernGames';
import { OPPONENT_BY_NPC, TILE_BY_ID, TILE_DROPS } from '../data/cards';
import { Hazards } from './Hazards';
import { Stables } from './Stables';
import { LODGINGS, type LodgingDef, MAX_WEEKS, NIGHT, nightRate, readTenancy, roomsOf, roomShape, WEEK } from '../data/lodgings';
import { DUNGEON_BY_ID, henchmenFor, Role } from '../data/dungeons';
import { GAINS, rankFor } from '../data/standing';
import { aptitudeOf, APTITUDE_WORD, jobHaul, jobOutcome, JOB_BY_ID, JOBS, type Trade } from '../data/companionWork';
import { COMP_MAX_RANK, COMP_XP, passiveAt, rankOf as compRankOf, skillsFor, slotsAt } from '../data/companionRanks';
import { addDeed, BANDS, reached, bandName, CHOICE_DEEDS, choiceDeedId, derive, GROUPS, meets, needTag, readBook, regardWord, tone, TRAIT_NAMES, TRAITS, traitWord, type Deed, type DeedInput, type Moral } from '../data/morality';
import { CAPE_DESIGNS, FEAT_CAPE, REGION_CAPE, type CapeDesign } from '../data/capes';
import { marksScale, regionLevel, rewardScale } from '../data/scaling';
import { HIT_XP, killXp, QUEST_KILLS } from '../data/pacing';
import { EVENTS, WORLD_BOSSES } from '../data/activities';
import { THANKS_OFF } from '../data/serraBrood';
import { Skyward } from './Skyward';
import { CanopyRun } from './CanopyRun';
import { War } from './War';
import { Airport } from './Airport';
import { Bouts } from './Bouts';
import { Quarrel } from './Quarrel';
import { brokenHallSold } from '../world/longQuiet';
import { LONG_QUIET } from '../world/serra';
import { SIDE, type Side } from '../data/war';
import { NightWash } from './NightWash';
import { PitchDive } from './PitchDive';
import type { GroupRow } from './Social';
import { FESTIVALS } from '../data/festivals';
import { DANCE_TUNES, EMOTES, EmoteAnim, WHEEL_START, emoteById } from '../data/emotes';
import { DanceBand } from './DanceBand';
import { EmoteWheel } from '../ui/emoteWheel';
import { shieldStats, type ShieldStats } from '../data/shields';
import { BOTH_HANDS, CallingDef, CallingId, callingById, CASTERS, crossUtilities, elitesOf, LIGHT_ATTACK, type SkillDef, TUNE, UNLOCK_AT, UNLOCK_NAMES, SECOND_SKILLS, WEAPON_SKILLS, weaponKit } from '../data/classes';
import { DUMMY_SPOTS, MASTER_OF } from '../data/content/masters';
import { INTRO } from '../data/intro';
import type { StorySky } from '../data/content/types';
import { NEWS_V, newsHtml } from '../data/whatsNew';
import { inOwnerHome, isHomeOwner, OWNER_HOME } from '../data/content/ownerHome';
import { HERDS, HomeFarm, type Tile as GardenTile } from './HomeFarm';
import { CROPS } from '../data/farming';
import { DECOR_OF_ITEM } from '../data/farmingSix';
import { Thievery } from './Thievery';
import { bindRule, goodDrop, LootRolls, type LrMsg } from './LootRolls';
import { COLOURS, flowerId, SPECIES } from '../data/farmingFour';
import { heartWord } from '../data/farmingThree';
import { BETTER } from '../data/quality';
import { judge, PLACE_PAY, placeOf, SHOW_CLASSES, showEntries, showSeason, type ShowClass } from '../data/farmingFive';
import { WallWatch } from './WallWatch';
import { serverUrl } from '../net/Online';
import { climbers, restoreGuest, releaseCharacter, currentAccount, deleteRemote, isDevAccount, loadClimbers, loadTravellers, recoverAccount, remoteCharacters, signIn, signOut, uploadSave , storeOwned, fetchRenames, renameCharacter } from '../net/Account';
import { carryRenames } from './renames';
import { DevPanel, type DevHost } from '../ui/DevPanel';

type Mode = 'loading' | 'title' | 'creator' | 'intro' | 'play';

/** Where the selected or new character stands on the menus, and the way the camera looks at them. */
const STAGE = { x: 153, z: 187, dir: new THREE.Vector3(4.2, 0, 0.9).normalize() };
const xyz = (v: THREE.Vector3) => ({ x: v.x, y: v.y, z: v.z });
/** Each land's own sound bed (systems/Audio.ts BEDS): what hangs in the air there, and what calls. */
const REGION_BED: Partial<Record<RegionId, Bed>> = {
  crownroad: 'farm', brambledeep: 'wood', glades: 'wood', amberwold: 'autumn', starfall: 'moor', tolmen: 'moor', held: 'moor',
  redstone: 'barrens', glassflats: 'glass', gannet: 'cliffs', saltwind: 'cliffs', wrath: 'marsh', inkholm: 'marsh', kell: 'works',
  sickle: 'ice', keys: 'isles', bright: 'isles', sunder: 'rift', greywaste: 'waste',
  verandah: 'shore', shingle: 'shingle', sallow: 'sallow', hill: 'hill', shelves: 'shelves', cane: 'cane', pitch: 'pitch', burnt: 'burnt', debatable: 'war',
};
/** Where a place has a second piece of its own, the two take turns (Ansbury's market day, Gullmouth's shanty). */
const PLACE_PIECE: Partial<Record<ThemeId, ThemeId[]>> = { ansbury: ['charter', 'crown'], harbour: ['shanty', 'crossing'], night: ['rainfall'] };
/** Each dungeon's and delve's own music, by its id (data/dungeons.ts for the group dungeons, world/sites.ts for the rest). */
const UNDER_THEME: Record<string, ThemeId> = {
  'delve-ninefathom': 'ninefathom', 'delve-herring': 'herring', 'delve-wethollow': 'wethollow', 'delve-sawyers': 'sawyers', 'delve-longcellar': 'longcellar', 'delve-tombs': 'verrumtombs', 'delve-steps': 'steps', 'delve-painted': 'painted', 'delve-boiling': 'boiling', 'delve-teahole': 'teahole', 'delve-boring': 'boring', 'delve-glass': 'cellarglass',
  'gd-abbey': 'abbey', 'gd-pitch': 'pitchbottom', 'gd-bones': 'bonegallery', 'gd-root': 'sallowking', 'gd-corvo': 'countinghouse', 'gd-underhill': 'underhill', 'gd-oldman': 'oldman', 'gd-kettle': 'kettle', 'gd-escapement': 'escapement', 'gd-kingsbarrow': 'kingsbarrow', 'pd-blackgull': 'blackgull', 'gd-temple': 'tidebell', 'delve-crypt': 'tregarthen', 'delve-cistern': 'cistern',
  'pd-mortlake': 'mortlake', 'pd-blackcut': 'blackcut', 'delve-badger': 'badger', 'delve-culvert': 'culvert', 'delve-smugglers': 'smugglers',
  'delve-tinner': 'tinner', 'delve-seep': 'seep', 'delve-hollow': 'badger', 'delve-liftgallery': 'tinner', 'delve-foldbarrow': 'kingsbarrow', 'delve-pumphouse': 'seep', 'delve-reavers': 'tinner', 'delve-runners': 'badger', 'delve-grotto': 'seep', 'delve-tallycut': 'kingsbarrow', 'delve-glimmer': 'glimmer', 'delve-gullery': 'gullery', 'delve-hob': 'hob', 'delve-shiphowe': 'tinner', 'delve-holmsey': 'holmsey', 'ink-priory': 'priory',
};

/** Furniture that works as a crafting station once it's set down at home, and what using it says. */
const HOME_STATIONS: Record<string, { station: Station; label: string }> = {
  furn_workbench: { station: 'bench', label: 'Work at your bench' },
  furn_range: { station: 'hearth', label: 'Cook at your range' },
  furn_anvil: { station: 'anvil', label: 'Use your anvil' },
  furn_forge: { station: 'furnace', label: 'Use your forge' },
};

/** Hand-laid blocks as saved (in the 'lotBlocks' flag, or the book): anything malformed is dropped. */
function readLaid(v: unknown): LaidBlock[] {
  return Array.isArray(v) ? (v as unknown[]).filter((c): c is LaidBlock => Array.isArray(c) && c.length === 4 && c.every((n) => Number.isInteger(n))) : [];
}

/** Where townsfolk walk, and how many of them, busiest in the capital. */
/** Each land's packet harbour: where the packet lies at the quay, and the way out to the open sea (east from Gullmouth and Callis, north from Stair). */
const HARBOURS: Record<LandId, Harbour> = {
  counties: { berth: [1822, 590.5], heading: Math.PI / 2 },
  morrow: { berth: [CALLIS_PACKET.x + 12, CALLIS_PACKET.z], heading: Math.PI / 2 },
  serra: { berth: [STAIR_PACKET.x, STAIR_PACKET.z], heading: Math.PI },
};

import { VERANDAH_CROWDS } from '../data/content/verandahWork';
import { CITY_CROWDS } from '../data/cityCrowds';
import { Neighbours } from './Neighbours';
import { Evenings } from './Evenings';
import { Manners } from './Manners';
import { SkyScenes } from './SkyScenes';
import { Chronicle } from './Chronicle';
import { Families } from './Families';
import { Expeditions } from './Expeditions';
import type { CrewId, SupplyId } from '../data/expeditions';
import { curtain } from '../ui/expedition';
import { Councils } from './Councils';
import { PROJECTS } from '../data/projects';
import { holds } from '../data/reasons';
import { MAP_TOWNS } from '../data/mapTowns';
import { SKY_SCENES } from '../data/skyScenes';
import { EARSHOT, HOLD, readHeard, talkedOf, TELLS, tellOf, TRUE_ENOUGH, writeHeard, type Heard } from '../data/hearsay';
import { nameUp, sayDue } from '../data/content/partnerSay';
import { BOUGHT_ARMOUR, BOUGHT_WEAPON, nameWorth, readSigned, TAKEN, writeSigned, type Sold } from '../data/makers';
import { changesIn, ENOUGH, going, readSold, SPELL, wantsIn, writeSold, type Want } from '../data/trade';
import { Trespass } from './Trespass';
import { called, FRIEND_OFF, HAIL, KNOWN_WORD, knownAt, presentFrom, PRESENT_EVERY, PUT_BY, readRegulars, TITLED, writeRegulars, type Known, type Regular } from '../data/regulars';
import { EXCHANGES, tiesOf } from '../data/lives';
import { NewYear } from './NewYear';
import { MuchBetter } from './MuchBetter';
import { BETTER_DRESS } from '../data/cityCrowds';
import { MB } from '../world/betterLand';
import { LAKE } from '../world/oldMoneyPlan';
/** Where Hollin Ford's privy comes out. */
const FALL_AT = { x: MB.x + LAKE.u + 10.5, y: 108, z: MB.z + LAKE.v + 0.5 };
import { ROCKET } from '../data/newYear';
import { storySoFar } from '../data/storySoFar';
/** The towns whose chapels have altars, by their outer-town site (for the map's temple pins). */
const CHAPEL_TOWN: Record<string, string> = { ansbury: 'Ansbury', harrowgate: 'Harrowgate', cotters: 'Cotter’s End', coldhearth: 'Kelderby', cragsby: 'Cragsby', holme: 'Holme Staithe' };
function crowdZones(): CrowdZone[] {
  return [
    ...VERANDAH_CROWDS,
    { id: 'ansbury', x: 820, z: 300, r: 196, n: 40, lines: [
      'The minster bell\'s cracked. You can hear it on the low note.',
      'They\'re tilting Saturday. My money\'s on the Harrowgate lad.',
      'Wipe your boots before the Charter Hall, they take your name.',
      'Somebody\'s left a dray across the Shambles again.',
      'The guildhall clock\'s five minutes fast. It always is.',
      'If the Weighhouse says a pound, it\'s a pound.',
    ] },
    { id: 'hollinford', x: 165, z: 182, r: 42, n: 8, lines: [
      'The ford\'s up to my knees today.',
      'Haverwood\'s thick with mushrooms after the rain.',
    ] },
    // Gullmouth (owner 2026-11-12: "it should feel bustling like Verandah as a port city"): the upper town and its
    // market, the high street down to the quay, and the quay itself, each with its own crowd
    { id: 'gullmouth', x: coastX(600) - 92, z: 600, r: 48, n: 16, lines: [
      'Tide\'s turning. Get the nets in.',
      'The light wants oil again.',
      'A gull had my pie. The whole pie.',
      'Market\'s dear this week. Blame the weather, everyone does.',
      'The chapel bell\'s for a wedding Saturday. Not mine, thank the sea.',
    ] },
    { id: 'gullmouth-lanes', x: coastX(600) - 45, z: 600, r: 30, n: 10, lines: [
      'The Exchange has salt cod up two marks.',
      'Bett\'s got new hooks in. Proper steel ones.',
      'Somebody\'s rowed out to the Rock with a letter again.',
    ] },
    { id: 'gullmouth-quay', x: coastX(600) + 6, z: 600, r: 40, n: 16, lines: [
      'Is that the Plover coming in?',
      'Don\'t stand under the crane, friend.',
      'Wine for the Merchants\' Hall. Mind it.',
      'Boats are in. Fish is cheap till noon.',
      'My brother sailed on the Wren. Sick the whole way to the Rock.',
    ] },
    { id: 'harrowgate', x: 975, z: 1003, r: 60, n: 12, lines: [
      'Shift bell\'s in ten.',
      'Company store\'s put candles up again.',
      'Slag\'s still warm. Don\'t sit on it.',
    ] },
    { id: 'kelderby', x: 300, z: 1460, r: 30, n: 4, lines: ['Wind\'s got teeth up here today.'] },
    { id: 'cotters', x: 486, z: 252, r: 26, n: 3 },
  ];
}

interface Candidate {
  kind: 'npc' | 'ore' | 'tree' | 'fish' | 'forage' | 'thing' | 'wthing' | 'act';
  forage?: ForageSpot;
  act?: () => void;
  label: string;
  pos: THREE.Vector3;
  npc?: Npc;
  ore?: OreNode;
  tree?: TreeNode;
  spot?: FishSpot;
  thing?: Interactable;
  wthing?: WorldThing;
  warn?: string;
  sub?: string;
}

interface GatherAction {
  kind: 'mine' | 'chop' | 'fish';
  ore?: OreNode;
  tree?: TreeNode;
  spot?: FishSpot;
  tool: string;
  t: number;
  swings: number;
  phase: 'cast' | 'wait' | 'bite' | 'fight' | 'reel';
  waitFor: number;
  /** Fishing: the kind of water, the bait on the hook, this cast's number (the realm's mythic roll answers to it). */
  water?: FishWater; bait?: string | null; cast?: number;
  /** Fishing from Gammer's deck: where the float is in her frame, so it rides alongside as she swims, not left behind. */
  onGammer?: [number, number, number];
  /** The fight on the line: the fish, its weight, the line's tension, how far in it is, and its safe band. */
  fight?: { fish: FishDef | 'megalodon' | 'ice_spice_fish'; lb: number; tension: number; progress: number; lo: number; hi: number; pull: number; surge: number; short: number };
}

interface CraftAction { recipe: string; left: number; t: number; station: Station; cost: Record<string, number>; out: string; xp: number; time: number }
/** How a piece at the anvil is to be made: a researched leaning worked in, and its quality (data/crafting.ts). */
export interface CraftOpts { affix?: string; q?: number }

const UP = new THREE.Vector3(0, 1, 0);
const tmpV = new THREE.Vector3();
/** A training dummy's count starts again after this many seconds without a blow (and the dummy's whole again: Enemy.ts). */
const PRACTICE_REST = 6;
const tmpV2 = new THREE.Vector3();
/** How far a melee Strike reaches for its foe: from a few blocks off, the swing lunges in. */
const MELEE_REACH = 5.5;
const handL = new THREE.Vector3(), handR = new THREE.Vector3();

export class Game implements GameApi {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  private shadowTurn = 0;
  readonly camera = new THREE.PerspectiveCamera(58, 1, 0.1, 2600);
  /** The picture after it's drawn: light shafts, bloom and the grade (core/PostFX.ts). */
  private picture!: PostFX;
  world!: GameWorld;
  readonly input: Input;
  /** A controller, ESO's layout (systems/Gamepad.ts). */
  private pad!: Gamepad;
  rig!: CameraRig;
  readonly audio = new AudioSystem();
  readonly particles = new Particles();
  hud!: Hud;
  save: SaveData;
  inv: Inventory;
  player!: Player;
  npcs: Npc[] = [];
  enemies: Enemy[] = [];
  /** Events, world bosses, Shardfalls, dungeon creatures and chests, vistas (see Activities.ts). */
  private activities!: Activities;
  /** Quarters, the tavern game (game/QuartersTable.ts): made the first time someone sits down. */
  private quartersT: QuartersTable | null = null;
  private get quarters(): QuartersTable {
    return (this.quartersT ??= new QuartersTable({
      renderer: this.renderer,
      tiles: () => ({ ...((this.flag('qTiles') as Record<string, number> | undefined) ?? {}) }),
      setTiles: (t) => this.setFlag('qTiles', t),
      deck: () => ((this.flag('qDeck') as string[] | undefined) ?? []),
      setDeck: (d) => this.setFlag('qDeck', d),
      nameOf: (npc) => this.npcs.find((n) => n.def.id === npc)?.def.name ?? 'They',
      sound: (n) => this.sfx(n === 'open' ? 'shuffle' : n === 'click' ? 'card' : n as Sfx),
      system: (t) => this.hud.system(t),
      persist: () => this.persist(),
      done: (npc, won) => { const up = (k: string) => this.setFlag(k + npc, Number(this.flag(k + npc) ?? 0) + 1); up('qtPlayed:'); if (won) up('qtWon:'); },
    }));
  }
  /** The tavern tables: dice, the Lady and BS (game/TavernTable.ts). */
  private tavernT: TavernTable | null = null;
  private get tavern(): TavernTable {
    const today = () => new Date().toDateString();
    const tally = () => { const t = this.flag('tavernWon') as { day: string; n: number } | undefined; return t && t.day === today() ? t.n : 0; };
    return (this.tavernT ??= new TavernTable({
      marks: () => this.save.marks,
      addMarks: (n) => { this.save.marks = Math.max(0, this.save.marks + n); this.hud.refresh(); },
      myName: () => this.save.name,
      nameOf: (npc) => this.npcs.find((n) => n.def.id === npc)?.def.name ?? 'The keeper',
      sound: (n) => this.sfx(n),
      system: (t) => this.hud.system(t),
      persist: () => this.persist(),
      won: tally,
      addWon: (n) => this.setFlag('tavernWon', { day: today(), n: tally() + n }),
      // (anyone in the taproom with you, grouped or not, and your groupmates a little further off)
      mates: () => {
        const p = this.player.position, me = this.social.myId, out = new Map<number, string>();
        if (this.social.inGroup) for (const m of this.social.group!.members) if (m.id !== me && Math.hypot(m.x - p.x, m.z - p.z) < 40) out.set(m.id, m.name);
        for (const r of this.online.remotes.values()) if (Math.hypot(r.to.x - p.x, r.to.z - p.z) < 20 && Math.abs(r.to.y - p.y) < 6) out.set(r.id, r.name);
        return [...out].map(([id, name]) => ({ id, name }));
      },
      send: (to, data) => this.online.table(to, data),
      ask: (text, yes, no, secs) => this.hud.ask(text, yes, no, secs),
      bump: (k) => this.bump(k),
    }));
  }
  /** Flying (game/Skyward.ts). */
  private skyT: Skyward | null = null;
  private get sky(): Skyward {
    return (this.skyT ??= new Skyward({
      scene: this.scene, voxels: this.world.voxels, player: this.player,
      look: () => (this.horse && !this.stolen && !this.lent ? this.mountLook : undefined), steed: () => (this.stolen || this.lent ? null : this.horse), lookOf: (id) => mountOf(this.mountKeyOf(id)) ?? ITEMS[id]?.mount ?? null,
      mountNow: (id) => this.mountNow(id), flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v as number), stage: (q) => this.stage(q), setStage: (q, s) => this.setStage(q, s),
      has: (i) => this.inv.count(i), take: (i, n) => this.take(i, n), system: (t) => this.hud.system(t), banner: (t, s) => this.hud.banner(t, s), sound: (n, v) => this.sfx(n, v ?? 0.7),
      addMarks: (n) => this.addMarks(n), addXp: (n) => this.addXp('melee', n), now: () => realmNow() / 1000,
    }));
  }
  /** The wash-house's skiff, and the customs' lights (game/NightWash.ts). */
  private washT: NightWash | null = null;
  private get wash(): NightWash {
    return (this.washT ??= new NightWash({
      scene: this.scene, M: () => this.world.props, voxels: this.world.voxels, at: () => this.player.position, aboard: () => this.boat.aboard,
      launch: (x, z, yaw) => { if (this.dead || this.boat.aboard || this.inInstance()) return false; if (this.horse) this.dismount(true); const s = this.boat.surface(x, z, 17); if (s === null) return false; this.setFlag('boatHire', Date.now() + 20 * 60000); this.boat.launch(x, z, s, yaw, true); this.boardBoat(); return true; },
      putAshore: (x, z) => { const P = this.player; this.boat.aboard = false; this.boat.stow(); P.teleport(x, this.world.voxels.groundBelow(x, 24, z), z); P.velocity.set(0, 0, 0); P.fallStartY = P.position.y; },
      stow: () => this.boat.stow(),
      rowers: () => [...this.online.remotes.values()].filter((r) => r.mount === 'boat_row').map((r) => ({ x: r.model.root.position.x, z: r.model.root.position.z })),
      now: () => realmNow() / 1000, hour: () => this.hour(), flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v), stage: (q) => this.stage(q), setStage: (q, s) => this.setStage(q, s),
      system: (t) => this.hud.system(t), banner: (t, s) => this.hud.banner(t, s), sound: (n, v) => this.sfx(n, v ?? 0.7), marks: () => this.save.marks, addMarks: (n) => this.addMarks(n), addXp: (n) => this.addXp('melee', n),
      pin: (x, z, label) => { this.hud.pin = { x, z }; this.hud.system(`${label}: pinned on your map (M).`); },
    }));
  }
  nightWash(id: string): void { this.wash.begin(id); }
  /** Down the Pitch on a rope (game/PitchDive.ts). */
  private diveT: PitchDive | null = null;
  pitchDive(): void {
    (this.diveT ??= new PitchDive({
      mates: () => { const p = this.player.position; return this.social.inGroup ? this.social.group!.members.filter((m) => m.id !== this.online.myId && Math.hypot(m.x - p.x, m.z - p.z) < 16).map((m) => m.name) : []; },
      now: () => realmNow() / 1000, flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v), system: (t) => this.hud.system(t), banner: (t, s) => this.hud.banner(t, s), sound: (n) => this.sfx(n),
      addMarks: (n) => this.addMarks(n), addXp: (n) => this.addXp('melee', n), persist: () => this.persist(),
    })).begin();
  }
  hour(): number { return worldHour(); }
  /** The High Road, round Perch by the boughs (game/CanopyRun.ts). */
  private roadT: CanopyRun | null = null;
  /** The war in the Debatable Land (game/War.ts). */
  war!: War;
  private raiseWar(): void {
    this.war = new War({
      scene: this.scene, voxels: this.world.voxels, at: () => this.player.position, alive: () => !this.dead, now: () => realmNow(), online: () => this.online.online,
      riding: () => !!this.horse, dismount: () => this.dismount(true), hp: () => this.hp / this.maxHp,
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v), count: (i) => this.inv.count(i), take: (i, n) => this.inv.remove(i, n), give: (i, n) => this.give(i, n),
      system: (t) => this.hud.system(t), banner: (t, s) => this.hud.banner(t, s), read: (t, b) => this.hud.showReadable(t, b), sound: (n) => this.sfx(n), shake: (n) => { if (this.save.settings.shake !== false) this.rig.addShake(n); },
      dust: (at) => this.particles.dust(at, 8), addMarks: (n) => this.addMarks(n), addXp: (n) => this.addXp('melee', n), persist: () => this.persist(),
      addNpc: (n) => { this.npcs.push(n); this.scene.add(n.model.root); }, removeNpc: (n) => { this.npcs = this.npcs.filter((x) => x !== n); this.scene.remove(n.model.root); },
      addEnemy: (e) => { this.enemies.push(e); this.scene.add(e.model.root, e.telegraph); }, removeEnemy: (e) => { this.scene.remove(e.model.root, e.telegraph); this.enemies = this.enemies.filter((x) => x !== e); if (this.target === e) this.target = null; },
      hazards: (a, rm) => { this.hazards.add(a); this.hazards.remove(rm); }, live: () => this.activities.warLive(), work: (s) => this.activities.warWork(s.def),
      tell: (id, key) => { this.online.eventStart(id, [], 30, 30, { extra: 1, after: null, ws: [key, '', '', ''] }); this.online.eventWork(id); },
      rivals: () => [...this.online.remotes.values()].map((r) => ({ id: r.id, name: r.name, x: r.model.root.position.x, y: r.model.root.position.y, z: r.model.root.position.z, riding: !!r.mount })),
      send: (m) => this.online.pvp(m), hurt: (share, from) => { const d = this.armour.defense; this.hitPlayer(share * this.maxHp * (1 + d / 40), from); },
    });
    this.activities.war = this.war;
  }
  /** The Arena at Verandah, against other players (game/Bouts.ts). */
  bouts!: Bouts;
  private raiseBouts(): void {
    this.bouts = new Bouts({
      voxels: this.world.voxels, at: () => this.player.position, alive: () => !this.dead, online: () => this.online.online, me: () => this.online.myId ?? -1,
      busy: () => this.dead || !!this.dungeons.run || !!this.tower.run || !!this.arena.fight || !!this.reckoning.active || !!this.survival.active,
      hp: () => this.hp / this.maxHp, heal: () => { this.hp = this.maxHp; this.energy = 100; }, lock: (on) => { this.player.locked = on || this.dead; },
      place: (x, y, z, yaw) => { this.dismount(true); this.hud.closeAll(); this.cancelActions(); this.endDialogue(); this.target = null; this.player.teleport(x, y, z); this.player.yaw = yaw; },
      rivals: () => [...this.online.remotes.values()].map((r) => ({ id: r.id, name: r.name, x: r.model.root.position.x, y: r.model.root.position.y, z: r.model.root.position.z, riding: !!r.mount })),
      send: (m) => this.online.pvp(m), hurt: (share, from) => { const d = this.armour.defense; this.hitPlayer(share * this.maxHp * (1 + d / 40), from); },
      addEnemy: (e) => { this.enemies.push(e); this.scene.add(e.model.root, e.telegraph); }, removeEnemy: (e) => { this.scene.remove(e.model.root, e.telegraph); this.enemies = this.enemies.filter((x) => x !== e); if (this.target === e) this.target = null; },
      ask: (t, y, n, s) => this.hud.ask(t, y, n, s), system: (t) => this.hud.system(t), banner: (t, s) => this.hud.banner(t, s), sound: (n) => this.sfx(n),
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v), persist: () => this.persist(),
    });
  }
  arenaWalk(to: 'steps' | 'gate'): void { this.bouts.walk(to); }
  /** The Quarrel, five a side at Nether Quarrel (game/Quarrel.ts). */
  private quarrelT: Quarrel | null = null;
  get quarrel(): Quarrel {
    return (this.quarrelT ??= new Quarrel({
      scene: this.scene, voxels: this.world.voxels, ui: this.hud.root, at: () => this.player.position, yaw: () => this.player.yaw, alive: () => !this.dead, online: () => this.online.online, me: () => this.online.myId ?? -1, level: () => this.level('melee'),
      why: () => this.dead ? 'You are down.' : this.inInstance() ? `You are in ${this.inInstance()}.` : this.bouts.fighting || this.reckoning.active || this.activities.duels.active ? 'You are in a fight already.' : this.boat.aboard || this.voyage.active || this.post.active ? 'Finish your journey first.' : this.startPending ? 'You are on your way somewhere.' : null,
      hp: () => this.hp / this.maxHp, heal: () => { this.hp = this.maxHp; this.energy = 100; this.harms.clear(); }, lock: (on) => { this.player.locked = on || this.dead; }, loading: () => !!this.startPending || this.mode !== 'play',
      down: (on) => { this.attack = null; this.cancelActions(); if (on) { this.spell = null; this.autoFoe = null; this.target = null; this.sfx('death', 0.6); } else this.iframes = 2; },
      put: (x, y, z, yaw) => { this.target = null; this.player.teleport(x, y, z); this.player.yaw = yaw; this.rig.yaw = yaw + Math.PI; this.rig.snap(this.player.position); },
      travel: (at, yaw, banner, sub, loading) => { this.endDialogue(); this.travelInto(at, yaw, banner, sub, loading); },
      rivals: () => [...this.online.remotes.values()].map((r) => ({ id: r.id, name: r.name, x: r.model.root.position.x, y: r.model.root.position.y, z: r.model.root.position.z, riding: !!r.mount })),
      send: (m) => this.online.pvp(m), hurt: (share, from) => { const d = this.armour.defense; this.hitPlayer(share * this.maxHp * (1 + d / 40), from); },
      addEnemy: (e) => { this.enemies.push(e); this.scene.add(e.model.root, e.telegraph); }, removeEnemy: (e) => { this.scene.remove(e.model.root, e.telegraph); this.enemies = this.enemies.filter((x) => x !== e); if (this.target === e) this.target = null; },
      ask: (t, y, n, s) => this.hud.ask(t, y, n, s), system: (t) => this.hud.system(t), banner: (t, s) => this.hud.banner(t, s), sound: (n) => this.sfx(n),
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v), addMarks: (n) => this.addMarks(n), addXp: (n) => this.addXp('melee', n), give: (i, n) => this.give(i, n), persist: () => this.persist(),
    }));
  }
  /** Put your name down for it, or take it off (Wat Sibley, and the Group Finder). */
  quarrelGo(what: 'join' | 'leave'): void { if (what === 'join') this.quarrel.join(); else this.quarrel.leave(); this.hud.refresh('finder'); }
  /** The Far Folk's broken hall, once they've sold it and it's been carted off (world/longQuiet.ts): taken out of each piece of ground as it loads. */
  private soldHall: Map<string, [number, number, number, number][]> | null = null;
  private hallGone(cx?: number, cz?: number): void {
    if (this.stage('storyCorvoOffer') !== 'done') return;
    if (cx !== undefined && Math.hypot(cx * 32 + 16 - LONG_QUIET.x, cz! * 32 + 16 - LONG_QUIET.z) > 130) return;
    if (!this.soldHall) { this.soldHall = new Map(); for (const c of brokenHallSold(heightAt)) { const k = (c[0] >> 5) + ',' + (c[2] >> 5), l = this.soldHall.get(k); if (l) l.push(c); else this.soldHall.set(k, [c]); } }
    for (const [k, l] of this.soldHall) if (cx === undefined || k === cx + ',' + cz) for (const [x, y, z, b] of l) this.world.voxels.set(x, y, z, b);
  }
  /** Carried to a side's camp: the carrier's cart from Stair or Ambry, or home from anywhere. */
  warCamp(side: Side): void {
    this.dismount(true); this.hud.closeAll(); this.cancelActions(); this.target = null; const c = this.war.campAt(side);
    this.save.pos = [c.x, c.y + 0.5, c.z]; this.save.hour = this.world.sky.hour; this.save.hp = this.hp;
    this.arriving = SIDE[side].camp; this.arrivingBy = 'dungeon'; this.arrivingSub = 'Two days on a cart, most of it uphill.';
    this.startPlay(false, 'On the carrier’s cart…');
  }
  canopyRun(): void {
    (this.roadT ??= new CanopyRun({
      scene: this.scene, at: () => this.player.position, riding: () => !!this.horse || this.player.flying,
      mates: () => { const p = this.player.position; return this.social.inGroup ? this.social.group!.members.filter((m) => m.id !== this.online.myId && Math.hypot(m.x - p.x, m.z - p.z) < 160).map((m) => ({ name: m.name, x: m.x, y: 99, z: m.z })) : []; },
      now: () => realmNow() / 1000, flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v), stage: (q) => this.stage(q), setStage: (q, s) => this.setStage(q, s),
      system: (t) => this.hud.system(t), banner: (t, s) => this.hud.banner(t, s), sound: (n) => this.sfx(n), addMarks: (n) => this.addMarks(n), addXp: (n) => this.addXp('melee', n),
    })).begin();
  }
  /** Take on one of the Island Post's rounds (data/skyRounds.ts). */
  skyRound(id: string): void { this.sky.begin(id); }
  /** Up onto one of your own where you are, in the air or out of it. */
  private mountNow(id: string): void {
    this.dismount(true); this.cancelActions();
    const m = mountOf(this.mountKeyOf(id)) ?? ITEMS[id].mount!, P = this.player;
    if (this.parked) { this.scene.remove(this.parked.model.root); this.parked = null; }
    if (this.coming) { this.scene.remove(this.coming.model.root); this.coming = null; }
    this.horse = mountModel(m); P.footPosition(this.horse.root.position); this.horse.root.rotation.y = P.facing; this.scene.add(this.horse.root);
    P.seat = riderLift(m); this.steedBuilt = this.mountKeyOf(id); this.setFlag('mount', id);
  }
  /** Amberwold Downs: the races and the book (game/Races.ts). */
  private racesT: Races | null = null;
  private get races(): Races {
    return (this.racesT ??= new Races({
      scene: this.scene,
      player: () => this.player.position,
      now: () => realmNow(),
      marks: () => this.save.marks,
      addMarks: (n) => { this.save.marks = Math.max(0, this.save.marks + n); this.hud.refresh(); },
      flag: (k) => this.flag(k),
      setFlag: (k, v) => this.setFlag(k, v),
      say: (from, text) => this.hud.chat(from, text, 'local'),
      system: (t) => this.hud.system(t),
      sound: (n) => this.sfx(n),
      persist: () => this.persist(),
    }));
  }
  /** The Black Gull's doubloons out in the Counties, ten a week (game/Doubloons.ts). */
  private doubloonsT: Doubloons | null = null;
  private get doubloons(): Doubloons {
    return (this.doubloonsT ??= new Doubloons({
      scene: this.scene,
      player: () => this.player.position,
      now: () => realmNow(),
      loaded: (x, z) => this.world.voxels.isLoaded(x, z),
      ground: (x, z) => this.world.voxels.groundBelow(x, 110, z),
      block: (x, y, z) => this.world.voxels.get(x, y, z),
      flag: (k) => this.flag(k),
      setFlag: (k, v) => this.setFlag(k, v),
      give: (it, n) => this.give(it, n),
      addMarks: (n) => this.addMarks(n),
      banner: (t, sub) => this.hud.banner(t, sub, true),
      system: (t) => this.hud.system(t),
      sound: (n) => this.sfx(n),
      tellGroup: (data) => { if (this.social.inGroup) this.online.table(null, data); },
      persist: () => this.persist(),
    }));
  }
  /** The year let in: fireworks over every city, and who's out to see them (game/NewYear.ts). */
  private newYearT: NewYear | null = null;
  private get newYear(): NewYear {
    return (this.newYearT ??= new NewYear({
      scene: this.scene, camera: this.camera, voxels: this.world.voxels, sky: this.world.sky,
      now: realmNow, player: () => this.player.position, size: () => this.renderer.domElement.getBoundingClientRect().width ? { x: this.renderer.domElement.width, y: this.renderer.domElement.height } : { x: 1440, y: 810 },
      indoors: () => this.world.voxels.topSolid(this.player.position.x, this.player.position.z) > this.player.position.y + 3,
      away: () => !!this.inInstance() || this.mode !== 'play', busy: () => !!this.dialogue || this.dead,
      look: () => townsLook(),
      say: (pos, h, text) => this.floatAt(pos, h, text, 'chatter'),
      banner: (t, sub, small) => this.hud.banner(t, sub, small), system: (t) => this.hud.system(t),
      sfx: (n, v) => this.sfx(n, v), playFrom: (n, x, y, z, v, big) => this.audio.playFrom(n, x, y, z, v, big),
      give: (id, n) => { this.give(id, n); }, take: (id, n) => { if (this.inv.count(id) < n) return false; this.take(id, n); return true; }, marks: (n) => this.addMarks(n),
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v as never), persist: () => this.persist(),
      tell: (k) => this.online.rocket(k), ui: this.hud.root,
    }));
  }
  /** Much Better's carts, lights, horns and followers (game/MuchBetter.ts). */
  private betterT: MuchBetter | null = null;
  /** Basket Ball at Much Better (game/Hoops.ts). */
  private hoopsT: Hoops | null = null;
  hoops(foe?: string): void { const q = this.hoopsHere; if (this.dialogue) this.endDialogue(); setTimeout(() => q.open(foe), 60); }
  private get hoopsHere(): Hoops {
    if (this.hoopsT) return this.hoopsT; const P = () => this.player, v = { x: 0, z: 0 }; let far = 0;
    const q = this.hoopsT = new Hoops({
      scene: this.scene, particles: this.particles, ui: this.hud.root, player: () => P().position, speed: () => { v.x = P().velocity.x; v.z = P().velocity.z; return v; }, facing: () => P().yaw, away: () => !!this.inInstance() || this.mode !== 'play' || this.dead, busy: () => !!this.dialogue || !!this.scenes.playing, riding: () => !!this.horse, small: () => document.body.classList.contains('touch'), camera: () => this.camera.position,
      screen: (x, y, z) => { const q = this.hoopV.set(x, y, z).project(this.camera); return q.z > 1 ? null : { x: (q.x + 1) / 2 * innerWidth, y: (1 - q.y) / 2 * innerHeight }; }, clear: () => this.buggies.tow((x, z) => nearCourt(x, z, 1)),
      put: (x, y, z) => { const p = P(); p.position.set(x, y, z); p.velocity.set(0, 0, 0); }, face: (x, z) => P().faceTowards(x, z), hop: (n) => { const p = P(); if (p.onGround) { p.velocity.y = n; p.onGround = false; } }, hang: (n) => { P().velocity.y += n; }, knock: (x, z) => { P().velocity.set(x, 2.2, z); P().onGround = false; }, nudge: (x, z) => { P().position.x += x; P().position.z += z; },
      view: (yaw, pitch, d) => { far = this.rig.targetDistance; this.rig.yaw = yaw; this.rig.pitch = pitch; this.rig.targetDistance = d; if (far < 1) this.rig.distance = d; }, unview: () => { if (far) this.rig.targetDistance = far; far = 0; },
      look: () => townsLook(BETTER_DRESS), lookOf: (id) => { const n = this.npcs.find((m) => m.def.id === id); return n ? { ...n.def.look, ...(n.def.looks?.(this) ?? {}) } : null; },
      flag: (k) => this.flag(k), setFlag: (k, x) => this.setFlag(k, x as never), marks: (n) => this.addMarks(n), xp: (n) => this.addXp('melee', n), persist: () => this.persist(), now: realmNow,
      system: (t) => this.hud.system(t), sfx: (n, k) => this.sfx(n, k), playFrom: (n, x, y, z, k, big) => this.audio.playFrom(n, x, y, z, k, big), say: (pos, h, text) => this.floatAt(pos, h, text, 'chatter'),
      grouped: () => this.social.inGroup, tell: (to, data) => this.online.table(to, data), ask: (t, yes, no) => this.hud.ask(t, yes, no, 12), remote: (id) => { const r = this.online.remotes.get(id); return r ? { x: r.to.x, y: r.model.root.position.y, z: r.to.z, yaw: r.model.root.rotation.y } : null; }, name: () => this.save.name,
      taken: () => { for (const r of this.online.remotes.values()) if (nearCourt(r.to.x, r.to.z) && String(r.anim).startsWith('hoop') || (r.anim === 'dribble' && nearCourt(r.to.x, r.to.z))) { this.courtAt = this.elapsed; break; } return this.courtAt > 0 && this.elapsed - this.courtAt < 8; },
    });
    q.body = () => this.player.model; q.remoteBody = (id) => this.online.remotes.get(id)?.model ?? null; return q;
  }
  private courtAt = 0; private readonly hoopV = new THREE.Vector3();
  /** Golf at Old Money, and the steam buggies you go round it in (game/Golf.ts, game/Buggies.ts). */
  private golfT: Golf | null = null; private buggiesT: Buggies | null = null; private golfSwing: number | null = null;
  get golf(): Golf {
    return (this.golfT ??= new Golf({
      scene: this.scene, voxels: this.world.voxels, particles: this.particles, ui: this.hud.root, player: () => this.player.position, yaw: () => this.rig.yaw + Math.PI, away: () => !!this.inInstance() || this.mode !== 'play' || this.dead, busy: () => !!this.dialogue || !!this.scenes.playing, riding: () => !!this.horse, dismount: () => this.dismount(true),
      stand: (x, z, yaw) => { const P = this.player; if (Math.hypot(P.position.x - x, P.position.z - z) > 0.05) P.teleport(x, this.world.voxels.groundBelow(x, P.position.y + 3, z), z); P.faceTowards(x + Math.sin(yaw) * 4, z + Math.cos(yaw) * 4); }, look: (yaw, pitch) => { this.rig.yaw = yaw - Math.PI; if (pitch !== undefined) this.rig.pitch = pitch; },
      stroll: (x, z, yaw) => { const P = this.player; this.dismount(true); P.teleport(x, this.world.voxels.groundBelow(x, 60, z), z); this.rig.yaw = yaw - Math.PI; }, swing: (s) => { this.golfSwing = s; },
      now: realmNow, flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v as never), marks: (n) => this.addMarks(n), xp: (n) => this.addXp('melee', n), persist: () => this.persist(), system: (t) => this.hud.system(t), banner: (t, sub, small) => this.hud.banner(t, sub, small), sfx: (n, v) => this.sfx(n, v), playFrom: (n, x, y, z, v, big) => this.audio.playFrom(n, x, y, z, v, big),
      say: (pos, h, text) => this.floatAt(pos, h, text, 'chatter'), tell: (data) => { if (this.social.inGroup) this.online.table(null, data); }, name: () => this.save.name, feat: (id) => { this.setFlag('golf:' + id, 1); },
    }));
  }
  get buggies(): Buggies {
    if (!this.buggiesT) setBuggyMaker((n) => drivenBuggy(this.world.props, n));
    return (this.buggiesT ??= new Buggies({
      scene: this.scene, particles: this.particles, player: () => this.player.position, camera: () => this.camera.position, ground: (x, y, z) => this.world.voxels.groundBelow(x, y, z), wet: (x, y, z) => this.world.voxels.isWater(Math.floor(x), Math.floor(y), Math.floor(z)),
      away: () => !!this.inInstance() || this.mode !== 'play', busy: () => !!this.dialogue || this.dead || !!this.scenes.playing, small: () => document.body.classList.contains('touch'), look: () => townsLook(BETTER_DRESS), golfing: () => this.golf.playing,
      ride: (m, look, key) => this.rideLent(m, look, key), riding: () => (this.lent ? this.horse : null), off: () => this.dismount(true), marks: () => this.save.marks, pay: (n) => this.addMarks(-n), flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v as never),
      say: (pos, h, text) => this.floatAt(pos, h, text, 'chatter'), system: (t) => this.hud.system(t), sfx: (n, v) => this.sfx(n, v), playFrom: (n, x, y, z, v, big) => this.audio.playFrom(n, x, y, z, v, big),
    }));
  }
  /** What you're driving, if it's hired: how it looks, and what it's called to everybody who sees you in it. */
  private lent: { look: MountLook; key: string } | null = null;
  private rideLent(m: CreatureModel, look: MountLook, key: string): void {
    this.dismount(true); this.cancelActions(); const at = m.root.position, P = this.player; P.teleport(at.x, at.y, at.z); P.faceTowards(at.x + Math.sin(m.root.rotation.y) * 4, at.z + Math.cos(m.root.rotation.y) * 4);
    this.horse = m; this.lent = { look, key }; P.seat = riderLift(look); this.sfx('sizzle', 0.35);
  }
  private get better(): MuchBetter {
    return (this.betterT ??= new MuchBetter({
      scene: this.scene, M: () => this.world.props, ui: this.hud.root, now: realmNow, player: () => this.player.position, camera: () => this.camera.position, ground: (x, z) => heightAt(x, z),
      away: () => !!this.inInstance() || this.mode !== 'play', busy: () => !!this.dialogue || this.dead || !!this.scenes.playing, small: () => document.body.classList.contains('touch'),
      look: () => townsLook(BETTER_DRESS), say: (pos, h, text) => this.floatAt(pos, h, text, 'chatter'), system: (t) => this.hud.system(t), banner: (t, sub, small) => this.hud.banner(t, sub, small),
      playFrom: (n, x, y, z, v, big) => this.audio.playFrom(n, x, y, z, v, big), sfx: (n, v) => this.sfx(n, v),
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v as never), marks: (n) => this.addMarks(n), xp: (n) => this.addXp('melee', n), persist: () => this.persist(),
    }));
  }
  /** The storms at sea (world/swell.ts, game/SeaStorms.ts). */
  private stormsT: SeaStorms | null = null;
  private get storms(): SeaStorms {
    return (this.stormsT ??= new SeaStorms({
      scene: this.scene, player: this.player, boat: this.boat, wood: this.world.props.wood,
      sailing: () => this.sailing,
      night: () => this.world.sky.night,
      dead: () => this.dead,
      loose: () => !this.horse && !this.voyage.active && !this.player.locked && !this.dialogue,
      overboard: () => this.leaveBoat(null),
      hurt: (share, at) => this.hurtByGround(share, at, 'A waterspout'),
      banner: (t, sub) => this.hud.banner(t, sub, true),
      system: (t) => this.hud.system(t),
      sfx: (n, v) => this.sfx(n as Sfx, v),
      flash: (k) => { this.world.sky.flash = Math.max(this.world.sky.flash, k); },
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v),
      cask: () => this.stormCask(),
      rodeOut: (name) => {
        const m = 60;
        this.addMarks(m);
        this.addXp('melee', Math.round(killXp(this.level('melee')) * 6));
        this.setFlag('stormsRode', Number(this.flag('stormsRode') ?? 0) + 1);
        this.hud.banner('Still afloat', `Three minutes in ${name}. Not many can say it`, true);
        this.hud.system(`You’ve been out in ${name} and you’re still here: ${m} marks’ worth of story in any harbour.`);
        this.sfx('quest');
        this.persist();
      },
      spoutBroken: (mine) => {
        if (mine) this.setFlag('spoutsBroken', Number(this.flag('spoutsBroken') ?? 0) + 1);
        const m = mine ? 35 : 20;
        this.addMarks(m);
        this.addXp('melee', Math.round(killXp(this.level('melee')) * 3));
        this.hud.system(`The spout drops fish, weed and somebody’s sea chest: ${m} marks in it.`);
      },
      tellGroup: (data) => { if (this.social.inGroup) this.online.table(null, data); },
    }));
  }
  /** What's in a cask off a storm's wreck. */
  private stormCask(): string {
    const m = 14 + Math.floor(Math.random() * 16), got = [`${m} marks`];
    this.addMarks(m);
    const kinds = [['ship_cable', 1, 3], ['sailcloth', 1, 2], ['iron_fittings', 1, 3], ['pine_tar', 2, 4], ['rum_ration', 2, 4], ['salt_cod', 3, 6]] as [string, number, number][], [it, a, b] = kinds[Math.floor(Math.random() * kinds.length)];
    const n = a + Math.floor(Math.random() * (b - a + 1));
    if (ITEMS[it] && this.give(it, n)) got.push(`${n} ${ITEMS[it].name}`);
    this.setFlag('stormCasksN', Number(this.flag('stormCasksN') ?? 0) + 1);
    this.persist();
    return got.join(' and ');
  }
  /** Barnabas Quick's book at the Downs. */
  openBook(): void {
    this.hud.closeAll();
    this.cancelActions();
    this.races.openBook();
  }
  /** Up to the keeper's table for a game of chance. */
  playTavern(npc: string, game: TavernGame | 'menu' = 'menu'): void {
    const h = GAMING_BY_NPC.get(npc);
    if (!h) return;
    this.hud.closeAll();
    this.cancelActions();
    this.tavern.start(h, game);
  }
  /** Sit down with someone who plays. */
  playQuarters(npc: string): void {
    const o = OPPONENT_BY_NPC.get(npc);
    if (!o) return;
    this.hud.closeAll();
    this.cancelActions();
    this.quarters.start(o);
  }
  /** The open world's creatures, the same for every player by them (game/SharedMobs.ts). */
  private shared!: SharedMobs;
  /** Hidden chests across the land (game/Chests.ts). */
  private chests!: Chests;
  /** The towns' dogs and cats, spawned near the player (one list, so each keeps its place). */
  /** Your pet, following you (data/pets.ts), if one is out. */
  private companion: Companion | null = null;
  /** Where feet stand at (x, z) near a height: the floor under a step's reach, for a pet at your heels. */
  private footing(x: number, z: number, near: number): number | null {
    const V = this.world.voxels, ix = Math.floor(x), iz = Math.floor(z);
    for (let y = Math.floor(near) + 2; y > Math.floor(near) - 5; y--) if (isSolid(V.get(ix, y - 1, iz)) && !isSolid(V.get(ix, y, iz))) return y;
    return null;
  }
  /** Town pets, and farm stock (world/sites.ts Site.animals): put out as you come near, each keeping its own spot. */
  /** Whether the Leave dungeon button is up. */
  private leaveShown = false;
  private pets: { kind: AnimalKind; x: number; z: number; r?: number; pal: Palette; a: Animal | null; own?: boolean }[] = [];
  /** Which of your stock is set up (game/HomeFarm.ts herds), so their animals are about the yard. */
  private herdKey = '';
  /** Lore books lying open by the places they're about (game/LoreBooks.ts). */
  private books!: LoreBooks;
  /** Schools of fish in the water near you (game/FishSchools.ts). */
  private fish!: FishSchools;
  private crowd!: Crowd;
  private neighbours!: Neighbours;
  private evenings!: Evenings;
  private manners!: Manners;
  private trespass!: Trespass;
  /** What some weather brings out (data/skyScenes.ts). */
  private skyScenes!: SkyScenes;
  /** What's happened in the realm, and who did it. */
  private chronicle!: Chronicle;
  /** What the towns are voting on (game/Councils.ts). */
  private councils!: Councils;
  private families!: Families;
  /** Oake & Tripp's expeditions, and the three who come with you (data/expeditions.ts). */
  private expeditions!: Expeditions; private exDusk = false;
  votesPage(): string { return this.councils.board(); }
  readChronicle(): void { this.hud.openJournalAt('chron'); }
  chroniclePage(): string { return this.chronicle.page(6); }
  /** Everybody a quest on the go is pointing at just now, looked over again every couple of seconds. */
  private pointed = { at: -1e9, ids: new Set<string>() };
  private pointedAt(): Set<string> {
    const t = performance.now();
    if (t - this.pointed.at > 2000) {
      const ids = new Set<string>();
      for (const [id, stage] of Object.entries(this.save.quests)) { if (!stage || stage === 'done') continue; for (const o of QUESTS[id]?.objectives(this, stage) ?? []) if (o.marker) ids.add(o.marker); }
      this.pointed = { at: t, ids };
    }
    return this.pointed.ids;
  }
  private roadfolk!: Roadfolk;
  private roadHalts!: RoadHalts;
  private hunting!: Hunting;
  private projects!: Projects;
  private works!: Building;
  /** The watch's cart going by with a prisoner in the back (game/PrisonCart.ts). */
  private prisonCart!: PrisonCart;
  /** The law: prices on your head, the watch, the wagon and the cells (game/Justice.ts). */
  justice!: Justice;
  /** The light of a torch carried on horseback at night (always in the scene, dark when unused, so nothing recompiles). */
  // (reaching further, owner 2026-11-12: "torches you hold lighting up may be bugged": it lit eight blocks and no more)
  private torchLight = new THREE.PointLight('#ffb060', 0, 34, 0.9);
  private darkT = 0;
  private underCover = false;
  /** Looking out of Gammer's eye: how long, which eye, and the lines shown over it, each at its second. */
  private eyeLook: { t: number; side: number; lines: [number, string][]; next: number } | null = null;
  /** Whether Gammer's Homecoming was on last frame (undefined till the first), to tell the realm when it starts. */
  private homecomingWas: boolean | undefined;
  /** The Constant under way with you aboard, between the lands (game/Voyage.ts). */
  voyage!: Voyage;
  /** Ships of your own under sail, the raiders and the guns (game/Sailing.ts). */
  sailing!: Sailing;
  boarding!: Boarding;
  private soundmarks?: Soundmarks;
  /** How far down the quest pointer can come before it's over the skill bar, and when that was last measured. */
  private barTop = 1e6; private barHalf = 0; private barSeen = -9;
  /** The quest list down the right, under the map: its left side and its foot, so the pointer stands beside it. */
  private listAt: [number, number] = [1e6, 0];
  private readonly sceneCam = new SceneCam(() => this.world.voxels);
  private touchPad?: TouchControls;
  freight!: Freight;
  /** Cocky Road (game/CockyRoad.ts): the Henwife's curse, a run down the old drove road as a cockerel. */
  cocky!: CockyRoad;
  /** Your own hands in first person (game/FirstPerson.ts), drawn over the frame. */
  private readonly fp = new FirstPerson();
  /** A blow landing holds the world still a moment: seconds left (resolveAttack, dealDamage; frame slows the clock). */
  private hitstop = 0;
  private slash = new SlashTrail(this.scene);
  private slashAt = { a: new THREE.Vector3(), b: new THREE.Vector3() };
  private fpLook = { yaw: 0, pitch: 0 };
  /** The skill just used, for its first-person move: what it is, when, and (once it asks the body for one) its move. */
  private fpSkill: { id?: string; name: string; desc: string; at: number; move: string | null } | null = null;
  /** The camera's distance before you took a ship's helm, to go back to. */
  private rigBeforeHelm = 0;
  private readonly helmHands = new HelmHands();
  /** The field of view the settings ask for, and what it's eased to now: wider at a ship's helm and at the oars. */
  private fovSet = 58;
  private fovNow = 58;
  private easeFov(dt: number): void {
    const sh = this.sailing.atHelm ? this.sailing.mine : null, out = !this.cine && !this.dialogue && this.mode === 'play';
    const wide = !out ? 0 : sh ? 14 + Math.min(1, Math.max(0, sh.speed) / sh.hull.speed) * 4 : this.boat.aboard ? 8 : 0, want = Math.min(96, this.fovSet + wide);
    if (Math.abs(want - this.fovNow) < 0.02) { if (this.fovNow === want) return; this.fovNow = want; } else this.fovNow += (want - this.fovNow) * Math.min(1, dt * 2.5);
    this.camera.fov = this.fovNow; this.camera.updateProjectionMatrix();
  }
  /** Off the helm, however it came about: the camera back where you had it. */
  private offHelm(): void {
    this.sailing.atHelm = false;
    this.rig.far = 18;
    if (this.rigBeforeHelm) { if (!this.rig.firstPerson) this.rig.targetDistance = this.rigBeforeHelm; this.rigBeforeHelm = 0; }
  }
  private readonly shipPanel = new ShipPanel();
  private shipPanelT = 0;
  /** A pose the law holds you in (on the wagon's bench, picking oakum, lying in a cell). */
  private lawPose: AnimState | null = null;
  private doll = new Doll();
  readonly dailies = new Dailies({
    flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v),
    addMarks: (n) => this.addMarks(n), addXp: (s, n) => { this.writXp = true; this.addXp(s, n); this.writXp = false; }, level: (s) => this.level(s),
    give: (it, n) => this.give(it, n), banner: (t, s) => this.hud.banner(t, s, true), system: (t) => this.hud.system(t), sound: () => this.sfx('quest'),
    also: (k, n) => this.festivals?.bump(k, n),
  });
  /** The festival that's on, its stalls and its writ. */
  festivals!: Festivals;
  /** The festival's round, boss, bags and hats (data/seasons.ts). */
  seasons!: Seasons;
  /** The Wake Fair at Hollin Ford, and its games, while the Lantern Wake is on. */
  private fair!: WakeFair;
  private frost!: FrostGround;
  /** A fair's game has you: the feet stay put and E does nothing else. */
  private get atFair(): boolean { return this.fair.playing || this.frost.playing || !!this.golfT?.playing; }
  /** The towns' fires, lit in turn on the realm clock (data/gatherings.ts). */
  gatherings!: Gatherings;
  /** Serra's Old Mother going over, now and then (game/DragonPass.ts). */
  dragonPass!: DragonPass;
  /** The Long Quiet's light coming down, the night after Stair (game/SkyLight.ts). */
  skyLights!: SkyLight;
  /** Your farming patches (data/farming.ts). */
  private farming!: Farming;
  /** The guard on Verandah's walls (game/WallWatch.ts). */
  private wallWatch!: WallWatch;
  /** The garden round your own house (game/HomeFarm.ts). */
  private garden!: HomeFarm;
  /** Your rowing boat, or the one you've hired (game/Rowboat.ts). */
  private boat!: Rowboat;
  /**
   * Trying something on at a shop, ESO's way: your own figure wearing it (or the mount led out beside
   * you), the camera brought round in front of you, until you walk on, close the shop, or half a minute
   * passes. Nothing is bought or kept.
   */
  private trying: { id: string; at: THREE.Vector3; t: number; mount: CreatureModel | null } | null = null;
  canPreview(id: string): boolean {
    const d = ITEMS[id];
    return !!(d && (d.costume || d.hat || d.capeDesign || d.armor?.look || d.mount));
  }
  previewItem(id: string): void {
    const d = ITEMS[id];
    if (!d || !this.canPreview(id) || this.horse || this.dead) return;
    this.endPreview(false);
    const look = this.wornLook();
    if (d.costume) look.costume = d.costume;
    if (d.hat) look.hat = d.hat as Appearance['hat'];
    if (d.capeDesign) { look.capeDesign = d.capeDesign; look.cape = look.cape ?? '#2a3a5a'; }
    if (d.armor?.look) Object.assign(look, d.armor.look);
    this.player.setAppearance(look, this.scene);
    let mount: CreatureModel | null = null;
    const P = this.player.position, f = this.player.facing;
    if (d.mount) {
      // You up on it where you stand, the camera round to its side (owner 2026-11-06: "show you on the mount
      // where your player is, so it's the main focus")
      mount = mountModel(d.mount);
      this.player.footPosition(mount.root.position);
      mount.root.rotation.y = f;
      this.scene.add(mount.root);
      this.player.seat = riderLift(d.mount);
    }
    this.trying = { id, at: P.clone(), t: 0, mount };
    // The camera round in front of you, a little above, to see it
    this.rig.yaw = f + (d.mount ? Math.PI / 2 + 0.35 : d.capeDesign ? Math.PI * 0.85 : 0.35);
    this.rig.pitch = 0.18;
    this.hud.setTrying(d.name, () => this.endPreview());
    this.hud.system(`Trying ${d.name}. Back to the shop, or walk on, to take it off.`);
    this.sfx('click');
  }
  /** Take off whatever you were trying, and (unless something else is about to be tried) dress as you were. */
  private endPreview(dress = true): void {
    const t = this.trying;
    if (!t) return;
    if (t.mount) { this.scene.remove(t.mount.root); if (!this.horse) this.player.seat = 0; }
    this.trying = null;
    this.hud.setTrying(null);
    if (dress) this.dress();
  }
  /** The Charter Post cart you're riding, when you are (game/PostRide.ts). */
  private post!: PostRide;
  /** The way along the roads between two post stops, worked out once. */
  private rideWays = new Map<string, [number, number][] | null>();
  private wayBetween(a: { id: string; x: number; z: number }, b: { id: string; x: number; z: number }): [number, number][] | null {
    const k = a.id + '>' + b.id;
    if (!this.rideWays.has(k)) this.rideWays.set(k, roadNet().route([a.x, a.z], [b.x, b.z]));
    return this.rideWays.get(k)!;
  }
  /** The Mewstones ferry runs between these two stops: she's the way across, not the board. */
  private static ferryPair(a: string, b: string): boolean { return (a === 'gullmouth' && b === 'mewstones') || (a === 'mewstones' && b === 'gullmouth'); }
  /** Off the post cart: set down at the stop you were bound for, or (getting off on the way) beside her. */
  private endRide(arrived: boolean, stay = false): void {
    const r = this.post;
    if (!r.active) return;
    const there = POSTS.find((x) => x.id === r.dest), s = r.seat();
    r.end();
    if (stay) return;
    const P = this.player;
    if (arrived && there) {
      const fx = Math.sin(there.ry), fz = Math.cos(there.ry), x = there.x + fx * 2, z = there.z + fz * 2;
      P.teleport(x, this.world.voxels.groundBelow(x, s.y + 4, z), z);
      P.yaw = Math.atan2(fx, fz);
      this.currentPost = there.id;
      this.hud.banner(there.name, 'The Charter Post', true);
    } else {
      // Down off the side of the cart
      const x = s.x + Math.cos(s.yaw) * 1.6, z = s.z - Math.sin(s.yaw) * 1.6;
      P.teleport(x, this.world.voxels.groundBelow(x, s.y + 3, z), z);
      this.hud.system('You climb down off the cart.');
    }
    P.velocity.set(0, 0, 0);
    P.fallStartY = P.position.y;
  }
  fairOn(): boolean { return !!this.fair?.on; }
  /** Hire a rowing boat from the boatman you're talking to: into the water and you in her. */
  betterRound(): void { this.better.startRound(); }
  hireBoat(): void {
    const P = this.player.position;
    const bm = BOATMEN.slice().sort((a, b) => Math.hypot(a.at[0] - P.x, a.at[1] - P.z) - Math.hypot(b.at[0] - P.x, b.at[1] - P.z))[0];
    if (!bm) return;
    if (this.boat.aboard) { this.hud.system('You\'re in a boat already.'); return; }
    if (this.save.marks < BOAT_HIRE) { this.hud.system(`A boat's ${BOAT_HIRE} marks for the hour.`); return; }
    const surf = this.boat.surface(bm.water[0], bm.water[1], P.y);
    if (surf === null) return;
    this.addMarks(-BOAT_HIRE);
    this.setFlag('boatHire', Date.now() + BOAT_HIRE_MS);
    this.persist();
    this.boat.launch(bm.water[0], bm.water[1], surf, bm.yaw, true);
    this.boardBoat();
    this.hud.system('Dan pushes you off. An hour, and both oars back. W and S row, A and D turn; E by the shore to step out.');
  }
  private boardBoat(): void {
    if (this.horse) { this.hud.system('Get down off your mount first.'); return; }
    this.cancelActions();
    this.seated = null;
    this.emote = null;
    this.boat.aboard = true;
    // Into her seat at once (out of reach of it, you'd count as carried off and be put back out)
    this.boat.seat(this.player.position);
    this.player.velocity.set(0, 0, 0);
    this.sfx('click');
  }
  /** Out of the boat: onto the shore beside her, or over the side into the water. */
  private leaveBoat(to: THREE.Vector3 | null): void {
    const b = this.boat;
    if (!b.aboard) return;
    b.aboard = false;
    const P = this.player;
    if (to) P.teleport(to.x, to.y, to.z);
    else P.position.y -= 0.4;
    P.velocity.set(0, 0, 0);
    P.fallStartY = P.position.y;
    // A hired boat whose hour is up goes back to the boatman once you're out of her
    if (b.hired && Number(this.flag('boatHire') ?? 0) < Date.now()) { b.stow(); this.hud.system('Dan\'s boy rows her back.'); }
  }
  markOnMap(x: number, z: number, label: string): void { this.hud.pin = { x, z }; this.hud.system(`${label}: pinned on your map (M).`); this.sfx('click'); }
  fairPlay(game: string): void { this.fair.play(game as FairGameId); }
  fairPlaysLeft(game: string): number { return this.fair.playsLeft(game as FairGameId); }
  fairGuessed(): boolean { return this.fair.guessedToday(); }
  frostPlay(game: string): void { this.frost.play(game as FrostGame); }
  frostLeft(game: string): number { return this.frost.playsLeft(game as FrostGame); }
  home!: Home;
  /** The great cabin of a ship of your own, a second home with its own furniture (data/cabins.ts). */
  private cabin!: Home;
  building!: Building;
  /** The halls on Hall Row, dressed as the realm's book has them (game/GuildHalls.ts); your guild's, as its members see it. */
  halls!: GuildHalls;
  /** The carts and horses waiting in the Post's coaching yards (game/PostStations.ts). */
  private postStations!: PostStations;
  hallView: HallView | null = null;
  /** The Post's fares at half: the travel board was opened from the map room of your guild's hall. */
  private hallFare = false;
  /** Laying and digging blocks by hand on your own lot. */
  lotBuild!: LotBuild;
  /** Companions you've sent to live at your house (game/HouseGuests.ts). */
  private houseGuests!: HouseGuests;
  /** Blocks laid since the realm's book last heard (sent a moment after you stop). */
  private laidDirty = -1;
  planner!: Planner;
  readonly bank: Bank = new Bank({
    pack: () => this.social['host'].pack(),
    count: (id) => this.inv.count(id), canAdd: (id, n) => this.inv.canAdd(id, n),
    give: (id, n) => this.inv.add(id, n), take: (id, n) => this.inv.remove(id, n),
    drop: (id, n) => { for (let i = this.save.inv.length - 1; i >= 0 && n > 0; i--) { const s = this.save.inv[i]; if (s?.id === id) { const k = Math.min(n, s.n); this.inv.removeAt(i, k); n -= k; } } },
    freeSlots: () => this.inv.freeSlots(),
    staysWith: () => {
      // (what the quests you're on count, found by asking them; a lock you set yourself, not the ones epics have of themselves)
      const mine = this.flag('keep') as Record<string, boolean> | undefined, asked = (this.counted = new Set<string>());
      try { this.questEntries(); } finally { this.counted = null; }
      return (id) => (mine && typeof mine === 'object' && mine[id] === true ? 'locked' : asked.has(id) || [...asked].some((a) => BETTER[a]?.includes(id)) ? 'quest' : null);
    },
    marks: () => this.save.marks, addMarks: (n) => { this.save.marks = Math.max(0, this.save.marks + n); },
    sound: (n) => this.sfx(n as Sfx), system: (t) => this.hud.system(t),
    persist: () => this.persist(), refresh: () => this.hud.refresh(),
    player: () => this.player.position,
    guildName: () => (this.online.status === 'online' ? this.social.guild?.name ?? null : null),
    guildSend: (op, item, n) => (op === 'get' ? this.online.guildVaultGet() : op === 'in' ? this.online.guildDeposit(item, n) : this.online.guildWithdraw(item, n)),
  });
  /** While visiting: the home whose door is open to you (a lot's id, or 'cottage'). */
  private visitLot: string | null = null;
  /**
   * The realm's book of homes once it's come (server/homes.mjs): which are held, by whom, and what's
   * built on them. Null offline, where only your own home counts and no other is shown.
   */
  private homesBook: Map<string, HomeHeld> | null = null;
  /** The market pitches let (server/pitches.mjs), and which is yours; a rent waiting on the book's answer. */
  private pitchBook: Map<string, { owner: string; until: number }> | null = null;
  private myPitch: string | null = null;
  private pitchAsk: { id: string; weeks: number; cost: number } | null = null;
  /** The pitch whose clerk you're talking to. */
  private pitchAt: string | null = null;
  /** Bumped whenever the book changes, so the lots round you are looked at again. */
  private homesVer = 0;
  /** A home asked of the book, what to do once it's granted, and what to do if it isn't. */
  private pendingClaim: { id: string; then: () => void; fail?: () => void; leaving?: string | null } | null = null;
  /** The lots last shown, and where from (they're looked at again as you move or anything changes). */
  private lotsShown: { key: string; x: number; z: number; laid: unknown } = { key: '', x: 1e9, z: 1e9, laid: null };
  /** When the friends list last asked the realm where everyone is (game seconds). */
  friendsAsked = -99;
  /** The online group's frames as the server last sent them (null: not in one). */
  private groupRows: GroupRow[] | null = null;
  /** Group dungeons: the finder, a run, the henchmen (game/Dungeons.ts). */
  dungeons!: Dungeons;
  /** Pots, barrels and crates in the dungeons and delves that burst when struck (game/Breakables.ts). */
  breakables!: Breakables;
  /** Story set pieces: things that stand in the world only while a chapter needs them. */
  private setPieces!: SetPieces;
  /** Old Man Hargrove, wherever he is today (game/Hargrove.ts, data/content/hargrove.ts). */
  private hargrove!: Hargrove;
  scenes!: Scenes;
  /** Vents, bogs and loose cliffs (game/Hazards.ts). */
  private hazards!: Hazards;
  /** The horses for sale in the stables' paddocks (game/Stables.ts). */
  private stables!: Stables;
  /** The frames under your own: the online group, and any henchmen with you. */
  private showGroup(): void {
    const extra = this.dungeons?.rows() ?? [];
    if (!extra.length) { this.hud.setGroup(this.groupRows); return; }
    const me: GroupRow = { id: -1, name: this.save.name, hp: this.hp, max: this.maxHp, level: this.level('melee'), leader: true, me: true, near: true, calling: this.calling };
    this.hud.setGroup([...(this.groupRows ?? [me]), ...extra]);
  }
  /** Groups and trades with other players. */
  readonly social: Social = new Social({
    net: () => this.online,
    system: (t) => this.hud.system(t),
    ask: (t, y, n, s) => this.hud.ask(t, y, n, s),
    setGroup: (rows) => { this.groupRows = rows; this.showGroup(); },
    openTrade: (open) => { if (open) { this.hud.show('trade'); } else this.hud.close('trade'); },
    refreshTrade: () => this.hud.refresh('trade'),
    refreshGuild: () => this.hud.refresh('guild'),
    player: () => ({ x: this.player.position.x, z: this.player.position.z, hp: this.hp, max: this.maxHp, level: this.level('melee'), calling: this.calling }),
    pack: () => {
      const m = new Map<string, number>();
      for (const s of this.save.inv) if (s) m.set(s.id, (m.get(s.id) ?? 0) + s.n);
      return [...m].map(([id, n]) => ({ id, n }));
    },
    count: (id) => this.inv.count(id),
    take: (id, n) => this.inv.remove(id, n),
    give: (id, n) => this.give(id, n),
    freeSlots: () => this.inv.freeSlots(),
    marks: () => this.save.marks,
    addMarks: (n) => { this.save.marks = Math.max(0, this.save.marks + n); this.hud.refresh(); },
    sound: (n) => this.sfx(n),
    persist: () => this.persist(),
    flag: (k) => this.flag(k),
    setFlag: (k, v) => this.setFlag(k, v),
    refreshFriends: () => this.hud.refresh('guild'),
  });
  /** Music: instruments, the songbook, bands, and everyone near who's playing (game/Stage.ts). */
  readonly music: Stage = new Stage({
    audio: this.audio,
    particles: this.particles,
    online: () => this.online,
    myPos: () => this.player.position,
    myModel: () => this.player.model,
    remote: (id) => { const r = this.online?.remotes.get(id); return r ? { pos: r.model.root.position, model: r.model } : null; },
    npc: (id) => { const n = this.npcs.find((x) => x.id === id); return n ? { pos: n.pos, model: n.model } : null; },
    camRight: () => { const f = this.camera.getWorldDirection(new THREE.Vector3()); return new THREE.Vector3(-f.z, 0, f.x).normalize(); },
    group: () => this.social.group,
    myId: () => this.online?.myId ?? -1,
    system: (t) => this.hud.system(t),
    refresh: () => this.hud.refresh('music'),
    flag: (k) => this.flag(k),
    setFlag: (k, v) => this.setFlag(k, v),
    addMarks: (n) => this.addMarks(n),
    played: (tune, spot, band) => this.tunePlayed(tune, spot, band),
  }, () => this.save.inv.filter((x): x is NonNullable<typeof x> => !!x).map((x) => x.id));
  /** The auction house: one book for the realm, read at any broker. */
  readonly exchange: Exchange = new Exchange({
    net: () => this.online,
    online: () => this.online?.status === 'online',
    system: (t) => this.hud.system(t),
    count: (id) => this.inv.count(id),
    take: (id, n) => this.inv.remove(id, n),
    give: (id, n) => this.give(id, n),
    marks: () => this.save.marks,
    addMarks: (n) => { this.save.marks = Math.max(0, this.save.marks + n); this.hud.refresh(); },
    sound: (n) => this.sfx(n),
    persist: () => this.persist(),
    refresh: () => this.hud.refresh('exchange'),
  });
  /** Letters by the Charter Post, read and posted at its boxes. */
  readonly mail: Mail = new Mail({
    net: () => this.online,
    online: () => this.online?.status === 'online',
    myName: () => this.save.name,
    system: (t) => this.hud.system(t),
    count: (id) => this.inv.count(id),
    take: (id, n) => this.inv.remove(id, n),
    give: (id, n) => this.give(id, n),
    room: (stacks) => {
      let need = 0;
      const seen = new Set<string>();
      for (const st of stacks) {
        const d = ITEMS[st.id];
        if (!d) continue;
        if (!d.stack) need += st.n;
        else if (!seen.has(st.id) && this.inv.count(st.id) === 0) need++;
        seen.add(st.id);
      }
      return this.inv.freeSlots() >= need;
    },
    marks: () => this.save.marks,
    addMarks: (n) => { if (n > 0) this.addMarks(n); else { this.save.marks = Math.max(0, this.save.marks + n); this.hud.refresh(); } },
    sound: (n) => this.sfx(n),
    persist: () => this.persist(),
    refresh: () => { this.hud.refresh('mail'); this.hud.setMailBadge(this.mail.unread); },
  });
  /** Swimming strokes, every other ripple; and what's round the listener (see listen()). */
  private strokes = 0;
  private listenT = 0;
  private scape: Partial<Soundscape> = {};
  private wasUnder = false;
  private underAt = 0;
  private heartT = 0;
  private readonly towns = crowdZones();
  /** When each creature last cried out at a blow (so a flurry isn't a chorus). */
  private voiced = new WeakMap<Enemy, number>();
  /** Where the post box is that the letters page was opened at. */
  private mailAt: { x: number; z: number } | null = null;
  /** Set while a writ pays its experience, so the payment doesn't count toward other writs. */
  private writXp = false;
  private travelled = 0;
  private waymarkStones!: Waymarks;
  private weatherT = 0;
  /** The horse under the player, while riding. */
  private horse: CreatureModel | null = null;
  /** Pulling riders down off their horses, and the one you're on if it isn't yours (game/HorseTheft.ts). */
  private horseTheft!: HorseTheft;
  private stolen: { look: MountLook; key: string } | null = null;
  /** What's under you: a stolen horse's look, or your own mount's. */
  private get mountLook(): MountLook | undefined { const id = this.flag('mount') as string; return this.stolen?.look ?? this.lent?.look ?? (id ? mountOf(this.mountKeyOf(id)) ?? ITEMS[id]?.mount : undefined); }
  /** Riding with someone in your group, behind their saddle or in their wagon: their id on the realm, or null. */
  private pillion: number | null = null;
  /** How a passenger sits: astride behind a saddle, or on a wagon's bench. */
  private pillionPose: SeatPose = 'ride';
  /** The birds over the land round you, the same for everyone (game/Birds.ts). */
  /** Fish shoals, dolphins, whales and jellyfish about you at sea (game/SeaLife.ts). */
  private seaLife!: SeaLife;
  /** What grows on the bed round you, and the water's own light, specks and bubbles (world/deep.ts). */
  private seaBed!: SeaBed;
  private deep!: Deep;
  private readonly breathAt = new WeakMap<object, number>();
  /** Quest clues drawn where they lie (game/Clues.ts). */
  private clues!: Clues;
  private storyProps!: StoryProps;
  /** Who's in the seats at Verrum's Arena (game/ArenaCrowd.ts): for a bout, and for the Hare. */
  private arenaCrowd!: ArenaCrowd;
  private birds!: Birds;
  /** Every bench, chair and stool in the world (sit on one with E), and the seat you're on. */
  private seats: { x: number; y: number; z: number; ry: number; half: number; both: boolean; h: number }[] = [];
  private seated: { x: number; y: number; z: number; yaw: number; h: number } | null = null;
  /** A wagon left standing where you got down from it: its bed opens beside it, and G drives it on. */
  private parked: { id: string; model: CreatureModel } | null = null;
  /** Your horse coming to your whistle, at a run (data/horseCare.ts). */
  private coming: { id: string; model: CreatureModel; t: number } | null = null;
  /** The pace and gallop of the horse under you, from her bond and cores, worked out now and then. */
  private hfx = { speed: 1, drain: 1 };
  private hfxT = 0;
  /** A vista's camera: circling the view for a few seconds, then back to the player. */
  private cine: { view: [number, number, number, number, number, number]; t: number; then: () => void } | null = null;
  animals: Animal[] = [];
  mode: Mode = 'loading';
  hasSave = false;
  /** Roster id of the character in this.save (null before any character exists). */
  charId: string | null = null;
  front!: Frontend;
  private previewSpin = 0;
  private creatorView: 'body' | 'face' = 'body';
  private menuCam: { pos: THREE.Vector3; look: THREE.Vector3 } | null = null;
  private intro: { t: number; shot: number } | null = null;
  private menuPending = false;
  /** When the world began to be built (for the load times: window.__loadLog). */
  private loadT0 = 0;

  // Combat and status
  hp = 100;
  energy = 100;
  dead = false;
  private deadTimer = 0;
  private cds = { strike: 0, cleave: 0, roll: 0, eat: 0 };
  /** The calling's skills (keys 3 to 5), mechanic and the effects they leave. */
  kit!: ClassKit;
  /**
   * Blows that caught someone in town, by who: a blow counts once a second at most (a combo is one), and only
   * the third inside twelve seconds is meant. Before that it's an accident, and you're told so once.
   */
  private blows = new Map<unknown, { n: number; last: number; first: number }>();
  private meant(who: unknown, at: THREE.Vector3, kind: 'guard' | 'person' | 'beast'): boolean {
    const now = performance.now() / 1000, b = this.blows.get(who);
    for (const [k, v] of this.blows) if (now - v.first > 12) this.blows.delete(k);
    if (b && now - b.last < 1) return false;
    const r = b && now - b.first <= 12 ? { n: b.n + 1, last: now, first: b.first } : { n: 1, last: now, first: now };
    this.blows.set(who, r);
    if (r.n >= 3) { this.blows.delete(who); return true; }
    if (r.n === 1) this.hud.system(kind === 'guard' ? "You caught one of the watch with that swing. They let it go as an accident. Don't do it again." : kind === 'beast' ? 'You caught a town beast with that swing. Nobody minds an accident. Leave it be.' : "You caught someone with that swing. They take it for an accident. Keep at it and it's a crime.");
    if (kind === 'guard' && r.n === 2) this.floatAt(at, 2.3, "Once more and you're coming with me.", 'chatter');
    return false;
  }
  /** The emote being played (until it ends, or you move). */
  private emote: { id: EmoteAnim; left: number } | null = null;
  private emoteWheel!: EmoteWheel;
  private danceBand: DanceBand | null = null;
  private danceT = 0;
  /** Speech bubbles over heads: -1 is you, otherwise a player's id on the server. */
  private bubbles: { el: HTMLElement; who: number; until: number }[] = [];
  /** A leap or a shadowstep under way. */
  private dash: { fx: number; fy: number; fz: number; tx: number; tz: number; ty: number; t: number; dur: number } | null = null;
  /** A skill's move playing out (ClassKit host.anim), and how long it has yet. */
  private skillAnim: { st: AnimState; left: number } | null = null;
  /** The hands at work on what you just used, for a second or so (ESO's way): kneeling to pick, a spade to dig, a lid lifted. */
  private doAnim: { st: AnimState; left: number } | null = null;
  /** How long you've been off the ground (the jump pose waits for a real jump or fall, not a frame's slip off a ledge or a bush). */
  private airT = 0;
  /** Which of those suits a thing by what it's called: nothing for talking, fighting or what has its own (mining, fishing). */
  private static animFor(label: string): AnimState | null {
    const l = label.toLowerCase();
    if (/^(talk|speak|ask|greet|pet)|\b(ride|mount|sit|sleep|travel)\b/.test(l)) return null;
    if (/\bdig\b|treasure|bury|unearth|spade/.test(l)) return 'dig';
    if (/\btill\b|\bhoe\b|scythe|reap/.test(l)) return 'chop';
    if (/\bwater\b/.test(l)) return 'water';
    if (/\bread\b|study|letter|notice|board|rubbing|book|sign\b|look at/.test(l)) return 'read';
    if (/open|chest|unlock|lockpick|pick the lock|strongbox|crate|barrel|coffer|cache/.test(l)) return 'open';
    if (/^skin |pick|gather|forage|harvest|loot|search|collect|take|plant|sow|compost|weed|rake|pull|catch|fill|herb|mushroom|berr|egg|milk|shear/.test(l)) return 'gather';
    return null;
  }
  private attack: { kind: 'strike' | 'cleave'; t: number; dur: number; hitAt: number; hit: boolean; combo: number } | null = null;
  private comboIndex = 0;
  private comboWindow = 0;
  private queuedStrike = false;
  /** A skill pressed mid-swing: it fires the moment the swing lands (ESO's weaving), not after the follow-through. */
  private queuedSkill = -1;
  /**
   * Auto-attack (GW2's): Strike once at a foe and you keep striking it, moving or not, until it falls,
   * you turn to something else, or it gets well away. Off in Settings for those who'd rather press.
   */
  private autoFoe: Enemy | null = null;
  /** A blow rolled through clean opens a riposte: the next Strike within it is a sure critical. */
  private riposteUntil = 0;
  private healOverTime = { left: 0, perSec: 0 };
  private healAnim = 0;
  private hitAnim = 0;
  private iframes = 0;
  private rolledThrough = false;
  private wakeTimer = 0;
  private lastCombat = -99;
  target: Enemy | null = null;

  // Activities
  private action: GatherAction | null = null;
  /** Each cast's number, and what the realm's roll said for it (a mythic, or nothing). */
  private castN = 0;
  private mythicFor = new Map<number, string | null>();
  /** Fishing anywhere: the water in front of you, looked for every so often (null: none in reach). */
  private openWater: { at: number; spot: FishSpot | null } = { at: -1, spot: null };
  private craftAction: CraftAction | null = null;
  currentStation: Station | null = null;
  /** Which trader's panel is open (a key of SHOPS). */
  currentShop = 'tamsin';
  /** The Charter Post stop whose panel is open. */
  currentPost = 'hollin';
  /** Connection to a world server; inert unless the page was opened with ?online or ?server=. */
  private online!: Online;
  /** True while reloading onto a save fetched from the server: nothing may save over it. */
  private restoring = false;
  /** Set while the post cart is on the road, so arrival can be announced. */
  private arriving: string | null = null;
  private arrivingBy: 'post' | 'waymark' | 'dungeon' = 'post';
  private arrivingSub = '';
  /** Live creatures placed by QUEST_SPAWNS, by tag. */
  private questSpawned = new Map<string, Enemy[]>();
  /** Ground height under each regional world thing, found once its chunk has loaded. */
  private thingY = new Map<string, number>();
  private readonly plateHid = new Map<string, { t: number; hid: boolean }>();
  private dialogue: { npc: Npc; tree: DialogueTree; node: string; text?: string; /** The node it opened on. */ first?: string; /** Everything said so far. */ said?: Set<string>; /** The lines whose films have been watched. */ seen?: Set<string> } | null = null;
  private casting: { t: number; dur: number } | null = null;
  private candidate: Candidate | null = null;
  private outline: THREE.LineSegments;
  private bobber: THREE.Group;
  private fishLine: THREE.Line;
  private stepTimer = 0;
  private regionTimer = 0;
  private currentRegion = '';
  /** Dev tools (ui/DevPanel.ts): F8, for developers' accounts only. */
  private devPanel!: DevPanel;
  private dev = { god: false, fast: false };
  /** What the named pieces you wear do (data/gear.ts), worked out again when what you wear changes. */
  private fxKey = '';
  private fxSet = new Set<NamedFx>();
  /** Blows in a row on one foe (the Clinker tusk); a fury after a kill (Tallow Jack's knife); when you were
   *  last hurt (Whiteface's ruff); when the sexton's helm last warded you; a leaping crit in flight (the Kettle light). */
  private streak: { e: Enemy | null; n: number } = { e: null, n: 0 };
  private furyUntil = 0;
  private lastHurt = -99;
  /** Blows landed toward the Night Office set's tenth. */
  private rung = 0;
  /** When the Wide Water set last gave a quarter back. */
  private wideAt = -99;
  /** The Reeve's trophy: blows in a row on one foe. The Wide Water's: when you last moved, and its next second's healing. */
  private tarred: { e: Enemy | null; n: number } = { e: null, n: 0 };
  private movedAt = 0;
  private rootTick = 0;
  private get rooted(): boolean { return this.trophy === 'widewater' && this.elapsed - this.movedAt > 2; }
  /** When the Scaled set last put its weight behind a blow. */
  private scaledAt = -99;
  private glassAt = -99;
  private chaining = false;
  private autosave = 0;
  private hudTimer = 0;
  private elapsed = 0;
  private previewModel: Humanoid | null = null;
  private orbit = 0;
  private fpsAcc = { t: 0, n: 0 };
  private debug = new URLSearchParams(location.search).has('debug');
  private smokeTimer = 0;
  private fishFx = 0;
  private anvilTimer = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = createRenderer(canvas);
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // The world's meshes keep no copy in the page once on the GPU (ChunkManager), so a context the GPU gives back
    // can't be refilled from them: save and reload instead, as a context that never comes back does (watchGraphics)
    canvas.addEventListener('webglcontextrestored', () => { if (this.mode === 'play') this.persist(); location.reload(); });
    this.picture = new PostFX(this.renderer, this.scene, this.camera);
    this.input = new Input(canvas);
    this.pad = new Gamepad(this.input, {
      rotate: (dx, dy) => { this.input.dragX += dx; this.input.dragY += dy; },
      windowOpen: () => this.hud?.anyOpen() || !!this.tavernT?.open || !!this.racesT?.bookOpen || !!this.diveT?.open || this.homePicker.open || !!this.quartersT?.open,
      inDialogue: () => !!this.dialogue,
      court: () => (this.hoopsT?.playing ? 'play' : this.hoopsT?.running ? 'menu' : null),
      steering: () => (this.cocky?.active ? 'cocky' : this.sailing?.mine && this.sailing.atHelm ? 'helm' : this.boat?.aboard ? 'row' : null),
      building: () => !!this.lotBuild?.active || !!this.home?.active || !!this.cabin?.active,
      swimming: () => !!this.player?.swimming,
      padMode: (on, id) => { this.hud?.padUsed(on, id); if (on) this.touchPad?.other(); },
      canInteract: () => !!this.candidate,
      snowballs: () => !!this.frost?.snowballs,
      flying: () => !!this.player?.flying,
      spin: (by) => { if (this.mode === 'play') this.hud?.spinDoll(by); else this.previewSpin += by; },
      meet: () => this.meetPlayer(innerWidth / 2, innerHeight / 2) || this.meetNear(),
      map: () => (this.hud?.isOpen('map') ? this.hud.mapPad : null),
      reading: () => !!this.hud?.isOpen('journal') || !!this.hud?.reading(),
      turnPage: (by) => this.hud?.turnPage(by) ?? false,
      zoom: (step) => { if (this.mode === 'play') this.rig.zoom(step); },
      emotes: () => EMOTES.map((e) => ({ label: `${e.icon} ${e.name}`, text: `/${e.id}` })),
      wheel: () => this.emoteWheel ?? null,
      openWheel: () => this.openWheel(true),
      label: (b) => this.hud?.padButton(b) ?? b,
      toggleView: () => { if (this.mode === 'play' && !this.dialogue) this.rig.toggleView(); },
      hello: () => this.hud?.system('A controller, laid out as ESO\'s: left stick to move, right stick to look, RT to attack, LT to block (LT and A to dodge), X, Y, B and RB for skills 2 to 5 (hold LB for 6 to 8; LB and RB together for 8), A to talk, use or jump, the D-pad for food, your horse, your light and your weapon, Start for the menu, View for the map, R3 for first person (held, the next target; held and pushed up or down, the camera closer or further). LB and A opens the chat. In a window the D-pad moves a gold ring and A presses what it’s on. The rest is in the menu, under Controls.'),
    });
    // The last character played, so the menus start on them and their settings apply
    const chars = listCharacters();
    const lastChar = chars.find((c) => c.id === lastPlayed()) ?? chars[0];
    const loaded = lastChar?.save ?? null;
    this.charId = lastChar?.id ?? null;
    this.hasSave = !!loaded;
    this.save = loaded ?? newSave('Rowan', { skin: '#e0b090', hair: '#5a3a22', hairStyle: 0, eyes: '#3a5a7a', tunic: '#3a5a8a', trim: '#e0bd64', trousers: '#4a3a2c', boots: '#3a2a1c', cape: '#7a2a24' });
    this.inv = new Inventory(this.save);
    // Weapons and off-hand pieces are drawn from their items (data/weapons.ts, data/offhand.ts)
    // (and a few held only by people in the world, with no item behind them: Dave's gaff, the Reckoner's hook)
    setGearModels((id) => ITEMS[id]?.weapon?.model ?? OLD_WEAPON_MODELS[id] ?? null, (id) => ITEMS[id]?.trinket?.model ?? null, (id) => ITEMS[id]?.instrument ?? null);
    this.hud = new Hud(this.uiCtx());
    this.emoteWheel = new EmoteWheel(this.hud.root, {
      look: () => this.wornLook(),
      page: () => (typeof this.flag('wheel') === 'string' ? (this.flag('wheel') as string).split(',') as EmoteAnim[] : WHEEL_START),
      setPage: (p) => { this.setFlag('wheel', p.join(',')); this.persist(); },
      play: (id) => this.doEmote(id), hello: () => this.manners.hello,
      sfx: (w) => this.sfx(w === 'over' ? 'card' : w === 'page' ? 'page' : w === 'put' ? 'pickup' : 'cloth', w === 'over' ? 0.22 : 0.5),
      pad: () => (this.hud.padIn ? (b) => this.hud.padButton(b) : null),
      key: () => this.hud.keyLabel('Z'),
      touch: () => document.body.classList.contains('touch'),
    });
    this.touchPad = new TouchControls(this.input, this.hud.root, {
      show: () => this.save?.settings.touchButtons ?? 'auto',
      mode: () => (this.mode !== 'play' || this.dialogue || this.dead || this.hud.anyOpen() || this.emoteWheel.open ? 'off'
        : this.cocky?.active ? 'cocky' : this.sailing?.mine && this.sailing.atHelm ? 'helm' : this.boat?.aboard ? 'row'
        : this.lotBuild?.active || this.home?.active || this.cabin?.active ? 'build' : this.horse ? 'ride' : this.player?.swimming ? 'swim' : 'foot'),
      ability: (i) => this.useAbility(i),
      more: (w) => {
        if (w === 'emotes') this.openWheel(false);
        else if (w === 'chat') this.hud.openChat((t) => this.say(t));
        else if (w === 'companions') this.openCompanions();
        else if (w === 'light') this.input.tap('KeyL');
        else if (w === 'sheathe') this.input.tap('KeyH');
        else this.hud.toggle(w as Parameters<Hud['toggle']>[0]);
      },
      view: () => this.rig.toggleView(),
      buzz: () => this.save.settings.buzz !== false,
    });
    this.front = new Frontend(this.frontCtx(), this.hud.root);
    this.devPanel = new DevPanel(this.hud.root, this.devHost(), isDevAccount);
    this.hud.showTitle('Preparing Hollindale');

    const outlineGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.04, 1.04, 1.04));
    this.outline = new THREE.LineSegments(outlineGeo, new THREE.LineBasicMaterial({ color: '#fff3c0', transparent: true, opacity: 0.85, depthTest: true }));
    this.outline.visible = false;
    this.scene.add(this.outline);

    this.bobber = new THREE.Group();
    const bob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshLambertMaterial({ color: '#e8402a' }));
    const bobTop = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshLambertMaterial({ color: '#f4f0e8' }));
    bobTop.position.y = 0.08;
    this.bobber.add(bob, bobTop);
    this.bobber.visible = false;
    this.scene.add(this.bobber);
    this.fishLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(new Array(10).fill(0).map(() => new THREE.Vector3())), new THREE.LineBasicMaterial({ color: '#f0f0f0', transparent: true, opacity: 0.7 }));
    this.fishLine.frustumCulled = false;
    this.fishLine.visible = false;
    this.scene.add(this.fishLine);
    this.scene.add(this.particles.group);

    window.addEventListener('pointerdown', () => this.audio.unlock(), { once: false });
    window.addEventListener('keydown', () => this.audio.unlock());

    // Let the title paint before the heavy generation work.
    setTimeout(() => void this.buildWorld(), 60);
    let last = performance.now();
    const loop = (now: number) => {
      // (the next frame's asked for first, so one that goes wrong is one lost and not the end of the game)
      requestAnimationFrame(loop);
      // (a frame cap from the options: frames skipped until it's time)
      const cap = this.save.settings.fpsCap ?? 0;
      if (cap > 0 && now - last < 1000 / cap - 1.5) return;
      this.fpsTick(now);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // (held while the trailer steps the frames itself: src/dev/trailer.ts)
      if (!(window as unknown as { __erHold?: boolean }).__erHold) this.frame(dt);
    };
    requestAnimationFrame(loop);
    (window as unknown as { __EVERREALM__: unknown }).__EVERREALM__ = this.debugApi();
  }

  /** The world and everything in it, built in steps with a breath between each (see GameWorld.build). */
  private built = false;
  private async buildWorld(): Promise<void> {
    // a moment for the page: the title repaints and the browser answers, between the heavy steps
    const breathe = () => new Promise<void>((r) => requestAnimationFrame(() => setTimeout(r, 0)));
    const t0 = performance.now(), loadLog: [string, number][] = [];
    (window as unknown as { __loadLog: unknown }).__loadLog = loadLog;
    this.loadT0 = t0;
    const mark = (l: string) => loadLog.push([l, Math.round(performance.now() - t0)]);
    const world = new GameWorld(this.scene);
    for (const l of world.build()) { mark(l); this.hud.showTitle(l + '…'); await breathe(); }
    this.world = world;
    mark('world built');
    this.hud.mapLabels = this.world.buildingLabels();
    this.rig = new CameraRig(this.camera, this.world.voxels);
    this.player = new Player(this.world.voxels, this.save.look);
    this.waymarkStones = new Waymarks(this.scene, this.world.voxels, (id) => !!this.flag(id), (w) => {
      this.setFlag(w.id, 1);
      this.hud.banner('Waymark attuned', w.name, true);
      this.hud.system(`Waymark attuned: ${w.name}. Open the map (M) and click it to travel here from anywhere.`);
      this.sfx('discover');
    });
    mark('player and camera');
    await breathe();
    this.crowd = new Crowd(this.scene, this.world.voxels, [...crowdZones(), ...CITY_CROWDS], (pos, h, text) => this.floatAt(pos, h, text, 'chatter'), () => this.world.doors(), (pos) => this.gossipAt(pos));
    this.crowd.watch = () => this.newYear.watching();
    this.neighbours = new Neighbours({
      people: () => this.npcs, player: () => this.player.position, hour: () => this.world.sky.hour,
      hush: () => !!this.dialogue || this.dead || (!!this.horse && this.player.speed > 7) || this.inCombat() || !!this.inInstance() || !!this.scenes.playing || this.newYear.out,
      sky: () => { const w = this.world.sky.weather, P = this.player.position; return { rain: w.precip, snow: w.snow, storm: w.precip > 0.75, fog: w.mist, indoors: this.rig.indoor || this.world.roofed > 0.6 || P.y < -2 || this.world.sky.underground }; },
      feel: (id) => this.moral().feel[id] ?? 0,
      news: (id) => this.heardBy(id), hail: (id) => this.hailFrom(id),
      line: (text) => this.hud.said(text), place: (el, at, lift) => this.placeSaid(el, at, lift),
      overheard: (id) => { const h = this.flag('heard'), had = Array.isArray(h) ? h as string[] : []; if (!had.includes(id)) this.setFlag('heard', [...had, id]); },
    });
    // (who keeps something open: shops by their owner, and the gaming houses)
    const trading = new Set([...Object.keys(SHOPS), ...Object.values(SHOPS).flatMap((s) => (s.owner ? [s.owner] : [])), ...GAMING_BY_NPC.keys()]);
    this.manners = new Manners({
      player: () => this.player.position, hush: () => !!this.dialogue || this.dead || !!this.horse || this.inCombat() || !!this.inInstance() || !!this.scenes.playing || this.newYear.out || this.hooping || this.rig.indoor || this.mode !== 'play',
      folk: (r) => { const p = this.player.position; return [...this.npcs.filter((n) => n.placed && n.shown && !n.talking && !n.stage && !n.def.aboard && Math.abs(n.pos.y - p.y) < 2.5 && n.pos.distanceTo(p) < r).map((n) => ({ key: n as object, pos: n.pos, free: n.idle && !n.override, do: (anim: EmoteAnim, secs: number, wait: number) => { n.react = { anim, wait, left: secs, to: { x: p.x, z: p.z } }; } })), ...this.crowd.folk(p, r)].sort((a, b) => a.pos.distanceToSquared(p) - b.pos.distanceToSquared(p)); },
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v as never), persist: () => this.persist(), say: (at, text) => this.floatAt(at, 2.3, text, 'chatter'), quiet: (s) => this.neighbours.clear(s),
      system: (t) => this.hud.system(t), standing: (n) => this.gainStanding(regionAt(this.player.position.x, this.player.position.z).a, n), key: () => this.hud.keyLabel('Z'),
    });
    this.skyScenes = new SkyScenes({
      scene: this.scene, voxels: this.world.voxels, player: () => this.player.position, region: (x, z) => regionAt(x, z).a, hour: () => this.world.sky.hour, now: () => realmNow() / 1000, flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v as never),
      mine: () => this.save.look.tunic, show: (t, b) => this.hud.showReadable(t, b), system: (t) => this.hud.system(t), sees: (q) => { const f = this.camera.getWorldDirection(tmpV2); return f.x * (q.x - this.camera.position.x) + f.z * (q.z - this.camera.position.z) > 0; },
      found: (s, n) => { if (n === 1) { this.bump('skyScenes'); this.addXp('melee', 120 + this.level('melee') * 12); this.hud.banner(s.name, s.word); this.sfx('discover'); } else { this.bump('skyAgain'); this.addMarks(25); } },
    });
    this.trespass = new Trespass({
      whose: () => (this.world.roofed > 0.5 || this.rig.indoor ? this.evenings.within(this.player.position) : null), known: (id) => this.knownBy(id), sneaking: () => this.sneaking, hush: () => !!this.dialogue || this.dead || this.inCombat() || !!this.inInstance() || !!this.scenes.playing || this.mode !== 'play' || (this.homeHere.owned && this.homeHere.inside(this.player.position)),
      errand: () => [...this.pointedAt()].some((id) => { const at = this.markerPos(id); return !!at && Math.hypot(at.x - this.player.position.x, at.z - this.player.position.z) < 16; }),
      say: (at, text) => { this.neighbours.clear(6); this.floatAt(at, 1.2, text, 'chatter'); }, system: (t) => this.hud.system(t), crime: (at) => { this.justice.crime('trespass', at); this.chronicle.tale('night'); }, sfx: () => this.sfx('knock', 0.3),
    });
    this.evenings = new Evenings({
      people: () => this.npcs, player: () => this.player.position, hour: () => this.world.sky.hour, voxels: this.world.voxels, doors: () => this.world.doors(),
      wanted: (n) => !!this.npcMark(n) || this.pointedAt().has(n.id), trades: (id) => trading.has(id),
      hush: () => !!this.scenes.playing || this.newYear.out || this.mode !== 'play', say: (at, text) => this.floatAt(at, 2.3, text, 'chatter'), knocked: () => { this.sfx('knock', 0.7); this.neighbours.clear(8); },
    });
    // The watch keeps every town's peace: the Counties' busy towns, and Morrow's (data/justice.ts)
    // (the Counties' busy towns, and Morrow's: data/justice.ts)
    this.prisonCart = new PrisonCart({
      scene: this.scene, voxels: this.world.voxels, player: () => this.player.position,
      count: (id) => this.inv.count(id), take: (id, n) => { this.take(id, n); },
      say: (pos, h, text) => this.floatAt(pos, h, text, 'chatter'), sfx: (n, v) => this.sfx(n, v),
      burst: (pos, color, n) => this.particles.burst(pos, color, n),
      prisonerLook: () => ({ ...townsLook(), tunic: '#6a5a4a', cape: null, apron: false, hat: 'none' }),
      constable: () => ({ ...townsLook(), costume: null, tunic: '#2a3a5a', trim: '#c8b070', hat: 'coif', hatColor: '#9aa0a6', cape: '#2a3a5a' } as Appearance),
    });
    this.roadfolk = new Roadfolk(this.scene, this.world.voxels, [...crowdZones(), ...JURISDICTIONS.filter((j) => landOf(j) === 'morrow').map((j) => ({ id: j.id, x: j.x, z: j.z, r: j.r }))], (pos, h, text) => this.floatAt(pos, h, text, 'chatter'));
    this.hunting = new Hunting({
      scene: this.scene, voxels: this.world.voxels,
      player: () => this.player.position, enemies: () => this.enemies,
      addEnemy: (e) => { this.enemies.push(e); this.scene.add(e.model.root, e.telegraph); },
      removeEnemy: (e) => { this.scene.remove(e.model.root, e.telegraph); this.enemies = this.enemies.filter((x) => x !== e); if (this.target === e) this.target = null; },
      knack: () => this.calls.perk('bounty'), level: () => this.level('hunting'), sneaking: () => this.sneaking, speed: () => Math.hypot(this.player.velocity.x, this.player.velocity.z), riding: () => !!this.horse, wearing: (s) => this.gearSet === s,
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v as never),
      give: (item, n) => { this.give(item, n); return true; }, canTake: (item) => this.inv.canAdd(item),
      xp: (n) => { this.addXp('hunting', n); this.persist(); }, bump: (s) => this.bump(s),
      say: (t) => this.hud.system(t), banner: (a, b) => this.hud.banner(a, b, true), floatAt: (at, h, t) => this.floatAt(at, h, t, 'chatter'), sfx: (n, v) => this.sfx(n, v ?? 0.8),
      pose: (secs) => { this.doAnim = { st: 'gather', left: secs }; }, discovered: (r) => this.save.discovered.includes(r),
      tellGroup: (data) => { if (this.social.inGroup) this.online.table(null, data); },
    });
    this.roadHalts = new RoadHalts({
      scene: this.scene, voxels: this.world.voxels, props: this.world.props, look: roadLook,
      player: () => this.player.position,
      count: (id) => this.inv.count(id), take: (id, n) => { this.take(id, n); },
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v as never),
      say: (at, h, text) => this.floatAt(at, h, text, 'chatter'), sfx: (n, v) => this.sfx(n, v ?? 0.7), system: (t) => this.hud.system(t),
      hammer: () => { this.doAnim = { st: 'hammer', left: 1.8 }; },
      reward: (marks, xp) => {
        this.addMarks(marks); this.addXp('woodcutting', xp); this.persist();
        this.hud.system(`You wedge the wheel with three logs and drive the pin home. The carter pays you ${marks} marks.`);
      },
    });
    this.horseTheft = new HorseTheft({
      scene: this.scene, roadfolk: this.roadfolk, player: this.player,
      pose: (st, secs) => { if (st) this.doAnim = { st, left: secs }; },
      rideStolen: (m, look) => this.rideStolen(m, look),
      crime: (guard, at, town) => { this.setFlag('horsesStolen', Number(this.flag('horsesStolen') ?? 0) + 1); this.justice.crime(guard ? 'guard' : 'theft', at, undefined, undefined, HORSE_PRICE, town ?? Justice.nearestTown(at.x, at.z)); },
      ground: (x, z, y) => this.world.voxels.groundBelow(x, y, z),
      say: (pos, h, text) => this.floatAt(pos, h, text, 'chatter'),
      sfx: (n, v) => this.sfx(n as never, v), system: (t) => this.hud.system(t),
    });
    this.scene.add(this.torchLight);
    this.voyage = new Voyage({
      scene: this.scene, props: this.world.props, player: this.player,
      sfx: (n, v) => this.sfx(n as Sfx, v), banner: (t, sub) => this.hud.banner(t, sub, true),
    });
    this.cocky = new CockyRoad({
      scene: this.scene, camera: this.camera,
      pressed: (c) => this.input.pressedOnce(c),
      banner: (t, sub) => this.hud.banner(t, sub, true), system: (t) => this.hud.system(t), sfx: (n) => this.sfx(n as Sfx),
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v as never),
      follow: (x, y, z) => this.player.teleport(x, y, z),
      ended: (score, best, how) => {
        this.player.locked = false;
        this.player.teleport(COCKY_BACK.x, COCKY.y + 0.05, COCKY_BACK.z);
        const line = how === 'through the far gate' ? `Through the far gate! ${score} lanes, the whole of Cocky Road.` : how === 'gave up' ? `You give up at lane ${score}.` : `${how === 'squashed' ? 'Squashed by a cart' : how === 'drowned' ? 'Drowned in the river' : 'Swept away down the river'} at lane ${score}.`;
        this.hud.banner(how === 'through the far gate' ? 'The far gate!' : 'The curse lifts', `${line} Best: ${best}.`, true);
        this.hud.system(`Cocky Road: ${line} Your best is ${best}. The Henwife will put the curse on you again any time.`);
        this.hud.setTracker(this.questEntries());
      },
    });
    this.sailing = new Sailing({
      scene: this.scene, props: this.world.props, voxels: this.world.voxels,
      sfx: (n, v) => this.sfx(n as Sfx, v), system: (t) => this.hud.system(t), banner: (t, sub) => this.hud.banner(t, sub, true),
      floatAt: (pos, h, text, kind) => this.floatAt(pos, h, text, kind),
      sank: (kind, name, at) => this.raiderSunk(kind.id, kind.name, kind.level, kind.marks, kind.plunder, name, at),
      lost: () => this.shipLost(),
      wanted: () => this.justice.prices()[0]?.n ?? 0,
      gunMul: () => 1 + this.mastery('gunnery'), hullMul: () => 1 + this.mastery('timbers'),
      // (the Black Hen is out east of the Mewstones while the Margery's Bell wants her: data/content/gullmouthSide.ts)
      raiderName: (lane) => (lane === 0 && this.stage('gullMargery') === 'hen' ? 'Black Hen' : null),
      sendState: (st) => { if (this.online.online) this.online.shipState(st); },
      sendHit: (name, dmg) => { if (this.online.online) this.online.shipHit(name, dmg); },
      sendSunk: (by) => { if (this.online.online) this.online.shipSunk(by); },
      spoutShot: (at, mine) => this.storms.shot(at, mine),
      boarding: () => this.boarding?.state() ?? null,
      boardingBy: (name, s, b) => this.boardingBy(name, s, b),
    });
    this.calls = new Calls({
      scene: this.scene, voxels: this.world.voxels, player: () => this.player.position,
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v as never),
      npc: (id) => this.npcs.find((n) => n.id === id),
      known: (n) => (!n.def.when || n.def.when(this)) && this.save.discovered.includes('region:' + regionAt(n.def.schedule[0].at[0], n.def.schedule[0].at[1]).a),
      busy: (id) => this.isStoryScene(id) || ((n) => !!n && !!this.markFor(n))(this.npcs.find((q) => q.id === id)),
      level: () => this.level('melee'), who: () => this.save.name,
      marks: (n) => { this.addMarks(n); this.hud.refresh(); }, give: (id, n) => { this.give(id, n); }, itemName: (id) => (ITEMS[id]?.name ?? id).toLowerCase(), present: (n, k) => presentFrom(regionAt(n.def.schedule[0].at[0], n.def.schedule[0].at[1]).a, k),
      xp: (t, n) => { const k = TRADE_SKILL[t]; if (k) this.addXp(k, n * (30 + this.level(k) * 12)); else this.addMarks(n * 10); },
      addEnemy: (e) => { this.enemies.push(e); this.scene.add(e.model.root, e.telegraph); }, removeEnemy: (e) => { this.scene.remove(e.model.root, e.telegraph); this.enemies = this.enemies.filter((q) => q !== e); if (this.target === e) this.target = null; },
      say: (t) => this.hud.system(t), banner: (t, q) => this.hud.banner(t, q, true), sfx: (n) => this.sfx(n as Sfx), save: () => this.persist(), changed: () => { this.hud.setTracker(this.questEntries()); this.marksSeen.clear(); },
    });
    this.freight = new Freight({
      ship: () => this.sailing.mine, flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v as never),
      day: () => new Date().toISOString().slice(0, 10), gale: () => this.storms.k, far: () => this.save.discovered.includes('callis') || !!this.flag('metPau'),
      pay: (m) => { this.addMarks(Math.round(m * (1 + this.calls.perk('factor')))); this.hud.refresh(); },
      seek: () => { if (this.sailing.seekYou('revenue')) { this.hud.banner('A revenue cutter', 'She’s heard about the vinegar', true); this.sfx('bell'); } },
      system: (t) => this.hud.system(t), banner: (t, s) => this.hud.banner(t, s, true), sfx: (n, v) => this.sfx(n as Sfx, v), save: () => this.persist(),
    });
    this.boarding = new Boarding({
      scene: this.scene, voxels: this.world.voxels,
      player: () => ({ pos: this.player.position, dead: this.dead, level: this.level('melee'), hp: this.hp, max: this.maxHp, swimming: this.player.swimming }),
      put: (x, y, z, yaw) => { const P = this.player; P.teleport(x, y, z); P.velocity.set(0, 0, 0); P.fallStartY = y; P.yaw = yaw; this.rig.yaw = yaw + Math.PI; },
      offHelm: () => this.offHelm(), takeHelm: () => this.takeHelm(),
      addFoe: (e) => { this.enemies.push(e); this.scene.add(e.model.root, e.telegraph); if (!this.target?.alive) this.target = e; },
      dropFoe: (e) => this.dropCalled(e),
      hit: (e, d) => this.dealDamage(e, d * (0.9 + Math.random() * 0.2), Math.random() < 0.1, true),
      heal: (n) => { if (this.dead) return; const h = Math.min(this.maxHp - this.hp, Math.round(n)); if (h > 0) { this.hp += h; this.floatAt(this.player.position, 2.2, `+${h}`, 'heal'); } },
      hands: () => this.shipHands(),
      say: (pos, h, text) => this.floatAt(pos, h, text, 'chatter'),
      system: (t) => this.hud.system(t), banner: (t, s) => this.hud.banner(t, s, true), sfx: (n, v) => this.sfx(n as Sfx, v),
      won: (s) => { const k = s.npc!.kind; this.raiderSunk(k.id, k.name, k.level, k.marks, k.plunder, s.npc!.name, s.pos, true); },
      plunder: (s) => this.plunderShip(s),
      prize: (s) => this.sendPrize(s),
      scuttle: (s) => this.sailing.scuttle(s), drop: (s) => this.sailing.drop(s),
    });
    this.justice = new Justice({
      confiscate: () => { const n = this.thief.confiscate((id, k) => this.inv.remove(id, k), (id) => this.inv.count(id)); if (n) { this.hud.system(`The watch goes through your pack and takes back ${n} stolen thing${n === 1 ? '' : 's'}.`); this.hud.refresh('inv'); } },
      noticed: () => this.companions?.event('crime'),
      committed: (kind, town) => this.crimeDeed(kind, town),
      scene: this.scene, camera: this.camera, player: this.player, look: this.save.look,
      lookKey: () => { const L = this.wornLook(); return JSON.stringify([L.costume ?? null, L.hat ?? null, L.hatColor ?? null, L.cape ?? null, L.tunic, L.trim, L.top ?? null, L.hair, L.hairStyle, L.trousers]); },
      stolenKey: () => this.stolen?.key ?? this.horseTheft.pendingKey,
      setPose: (st) => { this.lawPose = st; },
      marks: () => this.save.marks, spend: (n) => { this.save.marks = Math.max(0, this.save.marks - n); this.hud.refresh(); },
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v),
      system: (t) => this.hud.system(t), banner: (t, sub) => this.hud.banner(t, sub, true), sfx: (n, v) => this.sfx(n as Sfx, v),
      say: (pos, h, text) => this.floatAt(pos, h, text, 'chatter'),
      hp: () => [this.hp, this.maxHp],
      hurt: (n, from) => {
        if (this.dead) return;
        this.hp = Math.max(1, this.hp - n);
        this.hitAnim = 0.3;
        this.sfx('hurt');
        this.rig.addShake(0.2);
        this.floatAt(this.player.position, 2.2, `-${n}`, 'player');
        this.hud.hurt(n / this.maxHp);
        this.player.velocity.addScaledVector(tmpV.subVectors(this.player.position, from).setY(0).normalize(), 3);
        this.lastCombat = this.elapsed;
      },
      guards: (p, r) => this.roadfolk.guards(p, r),
      chase: (id, target) => this.roadfolk.chase(id, target),
      swing: (id) => this.roadfolk.swing(id),
      // One of the watch with blades out: a fighter in their place, in their coat and with their blade, that you
      // can strike back at and cut down (owner 2026-11-12). Off the beat a quarter of an hour if it falls.
      fight: (id, name) => {
        const g = this.roadfolk.takeOff(id, 900);
        if (!g) return null;
        const base = ENEMIES.footpad;
        const e = new Enemy({ ...base, name, look: { ...g.look }, held: g.held === 'none' ? 'sword' : g.held, hp: Math.round(base.hp * 1.6), damage: Math.round(base.damage * 1.2), aggro: 30, leash: 60, loot: [], marks: [0, 0], xp: Math.round(base.xp * 1.5), respawn: 99999 } as typeof base, Math.floor(g.pos.x), Math.floor(g.pos.z), this.world.voxels);
        e.home.set(g.pos.x, this.world.voxels.groundBelow(g.pos.x, g.pos.y + 3, g.pos.z), g.pos.z);
        e.pos.copy(e.home);
        e.state = 'chase';
        this.enemies.push(e);
        this.scene.add(e.model.root, e.telegraph);
        return e;
      },
      unfight: (foe, id, back) => {
        const e = foe as Enemy;
        this.scene.remove(e.model.root, e.telegraph);
        this.enemies = this.enemies.filter((x) => x !== e);
        if (this.target === e) this.target = null;
        if (back) this.roadfolk.putBack(id);
      },
      witnesses: (p, r) => this.crowd.near(p, r) + this.npcs.filter((n) => n.placed !== false && n.shown && n.pos.distanceTo(p) < r).length,
      ground: (x, z, fromY) => this.world.voxels.groundBelow(x, fromY, z),
      voxels: this.world.voxels,
      dozing: () => this.input.held('Space'),
      dismount: () => { this.dismount(true); if (this.pillion !== null) this.leavePillion(); },
      hudHidden: (on) => this.hud.setHudHidden(on),
      lockpick: () => { const T = TIERS[1]; return this.hud.lockpick(T.name, T.pins, T.zone, T.speed, () => this.inv.count('lockpick'), () => { this.inv.remove('lockpick', 1); this.sfx('pickSnap' as Sfx); }); },
      busy: () => !!this.dialogue || this.dead || !!this.cine || !!this.eyeLook,
      props: this.world.props, hour: () => this.world.sky.hour,
      count: (it) => this.inv.count(it), give: (it, n = 1) => this.give(it, n), take: (it, n = 1) => { this.inv.remove(it, n); this.hud.refresh(); },
      xp: (skill, n) => this.addXp(skill, n),
      travel: (x, y, z, label) => {
        this.hud.closeAll();
        this.cancelActions();
        this.save.pos = [x, y, z];
        this.save.hour = this.world.sky.hour;
        this.save.hp = this.hp;
        this.startPlay(false, label);
      },
      lockDoorway: (x, y0, z, shut) => {
        const V = this.world.voxels;
        if (!V.isLoaded(x, z)) return;
        for (const y of [y0, y0 + 1]) { const b = V.get(x, y, z); if (shut && b === B.Air) V.set(x, y, z, B.Barrier); else if (!shut && b === B.Barrier) V.set(x, y, z, B.Air); }
        for (const d of this.world.doors()) if (Math.abs(d.hinge.y - y0) < 2 && Math.abs(d.hinge.x - x - 0.5) < 1.6 && Math.abs(d.hinge.z - z - 0.5) < 1.6) d.locked = shut;
      },
    });
    this.festivals = new Festivals({
      scene: this.scene, voxels: this.world.voxels, particles: this.particles, lamps: this.world.extraLamps,
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v),
      give: (it, n) => this.give(it, n), count: (it) => this.inv.count(it), addMarks: (n) => this.addMarks(n),
      banner: (t, s) => this.hud.banner(t, s, true), system: (t) => this.hud.system(t), sound: (n) => this.sfx(n),
    });
    this.birds = new Birds(this.scene);
    this.deep = new Deep(); this.scene.add(this.deep.group);
    this.seaBed = new SeaBed(this.scene, this.world.voxels);
    this.seaLife = new SeaLife(this.scene, this.world.voxels, this.seaBed);
    this.seaLife.splash = (x, y, z, n) => { this.particles.splash(new THREE.Vector3(x, y, z), n); if (n > 10) this.audio.playFrom('splash', x, y, z, 0.35, 5); };
    this.seaLife.bubble = (x, y, z, n) => this.deep.let(x, y, z, n, 0.15, 0.8);
    this.seaLife.voice = (name, x, y, z) => this.audio.playFrom(name, x, y, z, 0.8, 4);
    this.storyProps = new StoryProps(this.scene, () => this.world.props, this, (x, z) => this.world.voxels.isLoaded(x, z));
    const hare = () => ['show', 'choose'].includes(String(this.stage('gfHare')));
    this.arenaCrowd = new ArenaCrowd(this.scene, () => !!this.arena.fight || hare(), (v) => this.sfx('cheer', v),
      () => (this.arena.fight ? this.arena.fight.all.filter((e) => !e.alive).length + (this.arena.fight.state === 'won' ? 1 : 0) : Number(this.flag('gfLaughs') ?? 0) + (this.stage('gfHare') === 'choose' ? 1 : 0)));
    this.clues = new Clues({
      scene: this.scene, api: this, player: () => this.player.position,
      ground: (wt, nearY) => this.thingGround(wt, nearY),
      groundAt: (x, z, nearY) => { if (!this.world.voxels.isLoaded(x, z)) return null; const y = this.world.voxels.groundBelow(x, nearY + 2.5, z); return Math.abs(y - nearY) <= 2.5 ? y : null; },
    });
    this.seasons = new Seasons({
      scene: this.scene, voxels: this.world.voxels, particles: this.particles, fest: () => this.festivals.fest,
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v),
      give: (it, n) => this.give(it, n), count: (it) => this.inv.count(it), addMarks: (n) => this.addMarks(n),
      banner: (t, s) => this.hud.banner(t, s, true), system: (t) => this.hud.system(t), toast: (t) => this.hud.system(t), sound: (n) => this.sfx(n),
      doorsNear: (x, z, r) => [...this.world.doors()].filter((d) => Math.hypot(d.hinge.x - x, d.hinge.z - z) < r).map((d) => {
        // The way out of a door, from the angle it opens to (see world/Doors.ts)
        const nx = Math.round(Math.sin(d.open)), nz = Math.round(Math.cos(d.open));
        return { x: d.hinge.x + nz * 0.42, y: d.hinge.y, z: d.hinge.z - nx * 0.42, ry: Math.atan2(nx, nz) };
      }),
      addEnemy: (e) => { this.enemies.push(e); this.scene.add(e.model.root, e.telegraph); },
      removeEnemy: (e) => { this.scene.remove(e.model.root, e.telegraph); this.enemies = this.enemies.filter((x) => x !== e); if (this.target === e) this.target = null; },
      hour: () => this.world.sky.hour,
      lamps: this.world.extraLamps,
      others: () => [...this.online.remotes.values()].map((r) => r.model.root.position),
    });
    this.player.extraSolid = (x, y, z, half, height) => this.world.boardable.some((f) => (!this.riding || f === this.riding) && f.blocks(x, y, z, half, height))
      || this.boat.blocks(x, y, z, half, height)
      || !!this.frost?.blocks(x, y, z, half, height)
      || !!this.storyProps?.blocks(x, y, z, half, height)
      || [...this.online.remotes.values()].some((r) => !!r.boat && hullBlocks(r.boat.position.x, r.boat.position.y, r.boat.position.z, r.boat.rotation.y, x, y, z, half, height));
    this.farming = new Farming({
      scene: this.scene, voxels: this.world.voxels,
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v),
      give: (it, n) => this.give(it, n), take: (it, n) => this.take(it, n), count: (it) => this.inv.count(it),
      level: (sk) => this.level(sk), addXp: (sk, n) => this.addXp(sk, n),
      system: (t) => this.hud.system(t), sound: (n) => this.sfx(n), persist: () => this.persist(),
      player: () => this.player.position,
    }, farmPatches(sitePlan().sites).filter((p) => p.kind === 'orchard'));
    // (the allotments are public fields now, worked a tile at a time: game/HomeFarm.ts)
    const fields = farmPatches(sitePlan().sites).filter((p) => p.kind === 'allotment').map((p) => ({ name: p.name, rect: [p.x0, p.z0, p.x1, p.z1] as [number, number, number, number] }));
    setInterval(() => this.handsTick(), 4000);
    this.garden = new HomeFarm({
      scene: this.scene, voxels: this.world.voxels,
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v),
      give: (it, n) => this.give(it, n), take: (it, n) => this.take(it, n), count: (it) => this.inv.count(it),
      level: (sk) => this.level(sk), addXp: (sk, n) => this.addXp(sk, n),
      system: (t) => this.hud.system(t), sound: (n) => this.sfx(n), persist: () => this.persist(),
      player: () => this.player.position, facing: () => this.player.facing,
      raining: () => { const w = this.world.sky.weather; return !w.snow && w.precip > 0.25; },
      fields: () => fields,
      groupNearby: () => this.social.groupNearby(),
      knack: () => this.calls.perk('grower'),
      scarecrow: () => this.home.pieces().some(([item]) => ITEMS[item]?.furn?.model === 'scarecrow'),
      groupPlot: () => (this.online.online ? this.groupPlotTiles : null),
      handGarden: () => (this.online.online && this.handGardenAt ? this.handGardenAt : null),
      handGardenSet: (k, t) => { if (this.handGardenAt) { this.handGardenAt.tiles[k] = t; this.online.gardenSet(this.handGardenAt.owner, k, t); } },
      gardenChanged: () => { this.handsDirty = true; },
      clearGrass: (cells) => this.world.chunks.hideVegAt(cells),
      groupPlotSet: (k, t) => { if (this.groupPlotTiles) { if (t) this.groupPlotTiles[k] = t; else delete this.groupPlotTiles[k]; } this.online.groupPlotSet(k, t); },
      garden: () => {
        // your house's footprint, and ten blocks of yard round it; the owner's house in Verandah, its grounds
        if (isHomeOwner(this.accountName())) return { house: [-2482, 2383, -2466, 2402], yard: [OWNER_HOME.x0, OWNER_HOME.z0, OWNER_HOME.x1, OWNER_HOME.z1] };
        const h = this.myHome();
        if (!h) return null;
        const x1 = h.x0 + h.w - 1, z1 = h.z0 + h.d - 1;
        return { house: [h.x0, h.z0, x1, z1], yard: [h.x0 - 10, h.z0 - 10, x1 + 10, z1 + 10] };
      },
    });
    // Hollin Ford's own (world/structures.ts places them, the ford post where the stones start)
    for (const m of MONUMENTS) if (m.town === 'hollin' && m.at && !WORLD_THINGS.some((w) => w.id === 'monument:' + m.id)) {
      WORLD_THINGS.push({ id: 'monument:' + m.id, x: m.at[0], z: m.at[1], label: m.model === 'pump' ? 'Look at the village pump' : 'Read ' + m.title.replace(/^The /, 'the '), radius: 2.4, read: 'monument:' + m.id });
    }
    // The cities' monuments stand where the planner put them; each has its plaque to read
    for (const m of sitePlan().monuments) if (!WORLD_THINGS.some((w) => w.id === 'monument:' + m.id)) {
      const def = MONUMENTS.find((k) => k.id === m.id)!;
      WORLD_THINGS.push({ land: def.town === 'callis' || def.town === 'northgate' || def.town === 'saltpenny' || def.town === 'tenwells' || def.town === 'liftwick' || def.town === 'branchley' || def.town === 'reedwater' || def.town === 'cala' || def.town === 'conch' ? 'morrow' : undefined, id: 'monument:' + m.id, x: m.x, z: m.z, y: m.y, label: (def.model === 'drownedboard' || def.model === 'tallystone' || def.model === 'priceboard' || def.model === 'companysign' || def.model === 'tallypost' || def.model === 'keeperstones' || def.model === 'watchboard' || def.model === 'oarrack' || def.model === 'lawstone' || def.model === 'routeboard' || def.model === 'assemblynotice' || def.model === 'heightmarks' || def.model === 'chalklizard' || def.model === 'floodpunt' || def.model === 'tilewall' || def.model === 'countshelf' ? 'Read ' : def.model === 'flywheel' || def.model === 'cairn' || def.model === 'sledge' || def.model === 'wallbell' || def.model === 'figurehead' || def.model === 'compassrose' || def.model === 'glassslab' || def.model === 'boundstone' || def.model === 'doorstep' || def.model === 'longseat' || def.model === 'findingpost' || def.model === 'bogoak' || def.model === 'redrock' || def.model === 'fishrack' || def.model === 'conchhorn' || def.model === 'turtleshell' ? 'Look at ' : 'Read the plaque: ') + def.title.replace(/^The /, 'the '), radius: def.model === 'jawbones' || def.model === 'companysign' ? 4.5 : 2.8, read: 'monument:' + m.id });
    }
    mark('towns and people');
    await breathe();
    this.boat = new Rowboat(this.scene, this.world.voxels, this.world.props);
    this.post = new PostRide(this.scene, this.world.voxels);
    this.fair = new WakeFair({
      scene: this.scene, voxels: this.world.voxels, particles: this.particles, lamps: this.world.extraLamps,
      fest: () => this.festivals.fest,
      flag: (k) => this.flag(k), setFlag: (k, v) => { this.setFlag(k, v); this.persist(); },
      give: (it, n) => this.give(it, n), take: (it, n) => this.take(it, n), count: (it) => this.inv.count(it),
      marks: () => this.save.marks, addMarks: (n) => { if (n < 0) this.save.marks = Math.max(0, this.save.marks + n); else this.addMarks(n); this.hud.refresh(); },
      system: (t) => this.hud.system(t), banner: (t, sub) => this.hud.banner(t, sub, true), sound: (n) => this.sfx(n),
      player: () => this.player.position,
    });
    this.frost = new FrostGround({
      scene: this.scene, voxels: this.world.voxels, particles: this.particles, lamps: this.world.extraLamps,
      fest: () => this.festivals.fest,
      flag: (k) => this.flag(k), setFlag: (k, v) => { this.setFlag(k, v); this.persist(); }, stage: (q) => this.stage(q),
      give: (it, n) => this.give(it, n),
      system: (t) => this.hud.system(t), banner: (t, sub) => this.hud.banner(t, sub, true), sound: (n, v) => this.sfx(n, v),
      bell: (m, v) => { const I = this.audio.instruments, ctx = this.audio.ctx; if (I && ctx) I.handbell(ctx.currentTime, m, v, I.bus); },
      player: () => this.player.position, slick: (v) => { this.player.slick = v; },
      others: () => [...this.online.remotes.values()].map((r) => r.model.root.position),
      people: () => [...this.npcs.filter((n) => n.shown && n.pos.distanceTo(this.player.position) < 34).map((n) => ({ pos: n.pos, id: n.def.id, say: (line: string) => this.floatAt(n.pos, 2.3, line, 'chatter') })), ...[...this.online.remotes.values()].map((r) => ({ pos: r.model.root.position }))],
      ray: (x, y) => { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1), this.camera); return r.ray; },
      look: (at) => { const P = this.player.position; this.player.yaw = Math.atan2(at.x - P.x, at.z - P.z); this.rig.yaw = this.player.yaw + Math.PI; },
    });
    this.dragonPass = new DragonPass({
      scene: this.scene, voxels: this.world.voxels,
      player: () => this.player.position,
      land: () => landAt(this.player.position.x, this.player.position.z),
      covered: () => { const P = this.player.position; for (let y = Math.floor(P.y) + 2; y < Math.floor(P.y) + 26; y++) { const b = this.world.voxels.get(Math.floor(P.x), y, Math.floor(P.z)); if (b && b !== B.Barrier && !isLeaves(b)) return true; } return false; },
      people: () => this.npcs.filter((n) => n.shown && n.pos.distanceTo(this.player.position) < 30).sort((a, b) => a.pos.distanceTo(this.player.position) - b.pos.distanceTo(this.player.position)).map((n) => ({ pos: n.pos })),
      say: (at, line) => this.floatAt(at, 2.3, line, 'chatter'),
      system: (t) => this.hud.system(t), sound: (n, v) => this.sfx(n, v), quake: (k) => this.quake(k),
    });
    this.skyLights = new SkyLight({ scene: this.scene, player: () => this.player.position, sound: (n, v) => this.sfx(n, v), system: (t) => this.hud.system(t) });
    this.gatherings = new Gatherings({
      scene: this.scene, voxels: this.world.voxels, particles: this.particles, lamps: this.world.extraLamps,
      player: () => this.player.position,
      others: () => [...this.online.remotes.values()].map((r) => r.model.root.position),
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v),
      system: (t) => this.hud.system(t), banner: (t, sub) => this.hud.banner(t, sub, true), sound: (n) => this.sfx(n),
    });
    this.home = new Home({
      scene: this.scene, flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v),
      count: (it) => this.inv.count(it), give: (it) => this.give(it), take: (it) => this.take(it),
      player: () => this.player.position, yaw: () => this.player.yaw,
      system: (t) => this.hud.system(t), sound: (n) => this.sfx(n as Sfx),
      shape: () => this.myHome(),
    });
    // (the cabin keeps its furniture under 'cabin:<hull>', one layout for each kind of ship you own)
    const cabinFlag = (k: string) => (k === 'home' ? 'cabin:' + (this.cabinHull() ?? 'none') : k);
    this.cabin = new Home({
      scene: this.scene, flag: (k) => this.flag(cabinFlag(k)), setFlag: (k, v) => this.setFlag(cabinFlag(k), v),
      count: (it) => this.inv.count(it), give: (it) => this.give(it), take: (it) => this.take(it),
      player: () => this.player.position, yaw: () => this.player.yaw,
      system: (t) => this.hud.system(t), sound: (n) => this.sfx(n as Sfx),
      shape: () => { const h = this.cabinHull(); return h ? cabinShape(h) : null; },
      reserved: () => { const h = this.cabinHull(); return h ? cabinReserved(h) : new Set(); },
    });
    this.building = new Building({ scene: this.scene, voxels: this.world.voxels, buildProps: (s) => this.world.buildProps(s) });
    this.halls = new GuildHalls({ scene: this.scene, buildProps: (s) => this.world.buildProps(s) });
    this.works = new Building({ scene: this.scene, voxels: this.world.voxels, buildProps: (s) => this.world.buildProps(s) });
    this.chronicle = new Chronicle({
      online: () => this.online.online, send: (m) => this.online.pvp(m as never), now: () => Date.now(), me: () => this.save.name, feat: (id) => Number(this.flag('feat:' + id)) || 0, flag: (k) => this.flag(k),
      been: (r) => this.save.discovered.includes('region:' + r), land: () => regionAt(this.player.position.x, this.player.position.z).a, item: (id) => ITEMS[id]?.name ?? 'something', event: (id) => EVENTS.find((e) => e.id === id)?.name ?? null, war: () => this.war.lastEnding(),
      redraw: () => { if (this.hud.isOpen('journal')) this.hud.refresh('journal'); },
    });
    this.councils = new Councils({
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v as never), now: () => Date.now(), online: () => this.online.online, send: (m) => this.online.pvp(m as never),
      rank: (r) => rankFor(Number(this.flag('rep:' + r) ?? 0)).i, gave: (r) => PROJECTS.some((p) => p.region === r && Number(this.flag('projg:' + p.id) ?? 0) > 0),
      friends: (r) => this.friendsIn(r), been: (r) => this.save.discovered.includes('region:' + r), count: (i) => this.inv.count(i), take: (i, n) => this.take(i, n),
      standing: (r, n) => this.gainStanding(r, n), marks: (n) => { this.addMarks(n); this.hud.refresh(); }, bump: (k) => this.bump(k), system: (t) => this.hud.system(t), banner: (a, b) => this.hud.banner(a, b),
      who: (id) => { const d = NPCS.find((n) => n.id === id); if (!d) return null; const [x, z] = d.schedule[0].at; return { name: d.name, title: d.title, look: d.look, x, z }; }, away: (x, z) => Math.hypot(x - this.player.position.x, z - this.player.position.z),
      free: () => !this.dialogue && this.level('melee') >= 3, redraw: () => { if (this.hud.isOpen('journal')) this.hud.refresh('journal'); },
    });
    this.expeditions = new Expeditions({
      api: this, scene: this.scene, voxels: this.world.voxels, props: this.world.props, player: () => this.player.position, yaw: () => this.player.yaw, speed: () => this.player.speed, dead: () => this.dead, level: () => this.level('melee'), marks: () => this.save.marks,
      free: () => !this.dialogue && this.mode === 'play' && !this.scenes.playing && !this.inInstance(),
      talk: (id, name, title, tree, at, look) => {
        if (tree) DIALOGUE[id] = tree; const l = look ? this.npcs.find((n) => n.def.id === look) : null;
        this.startDialogue({ id, talking: false, look: l?.look, def: { id, name, title, look: l?.def.look, schedule: [{ from: 0, to: 24, at: [at.x, at.z], face: [at.x, at.z], anim: 'idle' }] }, pos: at.clone() } as unknown as Npc);
      },
      plan: () => this.hud.show('expedition'), curtain, say: (at, t) => this.floatAt(at, 2.5, t, 'chatter'), system: (t) => this.hud.system(t), banner: (t, s) => this.hud.banner(t, s, true), sfx: (n) => this.sfx(n), track: () => this.hud.setTracker(this.questEntries()),
      add: (e) => { this.enemies.push(e); this.scene.add(e.model.root, e.telegraph); }, remove: (e) => { this.scene.remove(e.model.root, e.telegraph); this.enemies = this.enemies.filter((q) => q !== e); if (this.target === e) this.target = null; },
      hit: (e, n) => this.dealDamage(e, n * (0.9 + Math.random() * 0.2), false, true), mend: () => { if (!this.dead) this.hp = this.maxHp; }, give: (id, n) => this.give(id, n), bump: (k) => this.bump(k),
      reward: (xp0, m0, items, why) => { const w = regionLevel(regionAt(this.player.position.x, this.player.position.z).a), xp = Math.round(xp0 * rewardScale(this.level('melee'), w)), m = Math.round(m0 * marksScale(this.level('melee'), w)); if (xp) this.addXp('melee', xp); if (m) this.addMarks(m); for (const it of items) this.give(it, 1); this.hud.system(`${why}.${xp ? ` (+${xp} XP)` : ''}`); },
      hush: (at, r) => { for (const e of this.enemies) if (e.alive && !e.questTag && e.pos.distanceTo(at) < r && e.state !== 'idle' && e.state !== 'wander') e.state = 'return'; },
      tell: (site, i) => { if (this.social.inGroup) this.online.groupRoom(site, i, 1); }, me: () => this.online?.myId ?? 0, where: (id) => this.online?.remotes.get(id)?.model.root.position ?? null,
    });
    this.families = new Families({
      api: this, now: () => realmNow(), at: () => this.player.position, met: () => (Array.isArray(this.flag('met')) ? this.flag('met') as string[] : []), look: (id) => NPCS.find((n) => n.id === id)?.look ?? null,
      system: (t) => this.hud.system(t), bump: (k) => this.bump(k), redraw: () => { if (this.hud.isOpen('journal')) this.hud.refresh('journal'); }, free: () => !this.dialogue,
    });
    this.projects = new Projects({
      building: this.works, player: () => this.player.position, online: () => this.online.online, name: () => this.save.name, send: (m) => this.online.pvp(m as never),
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v as never),
      count: (i) => this.inv.count(i), stored: (i) => this.bank.stored(i), fetch: (m) => this.bank.fetchMats(m),
      take: (i, n) => { n = Math.min(n, this.inv.count(i)); if (n > 0) this.inv.remove(i, n); return n; }, give: (i, n) => { if (!this.inv.canAdd(i)) return false; this.give(i, n); return true; },
      xp: (s, n) => this.addXp(s, n), standing: (r, n) => this.gainStanding(r, n), bump: (k, by) => this.bump(k, by),
      say: (t) => this.hud.system(t), banner: (a, b) => this.hud.banner(a, b, true), sfx: (n) => this.sfx(n),
      redraw: () => { if (this.hud.isOpen('project')) this.hud.refresh('project'); if (this.hud.isOpen('inv')) this.hud.refresh('inv'); }, save: () => this.persist(),
    });
    this.world.extraDoors = () => [...this.building.doors(), ...this.works.doors()];
    this.houseGuests = new HouseGuests({
      scene: this.scene, voxels: this.world.voxels,
      shape: () => (this.home.visiting ? null : this.myHome()),
      yard: () => { const pl = readPlot(this.flag('plot')); const l = pl?.spec ? LOTS.find((x) => x.id === pl.lot) : null; return l ? { x0: l.x0, z0: l.z0, x1: l.x0 + LOT_W, z1: l.z0 + LOT_D } : null; },
      pieces: () => this.home.pieces(),
      garden: () => { const v = this.flag('garden'); return v && typeof v === 'object' ? Object.keys(v) : []; },
      player: () => this.player.position,
      hour: () => this.world.sky.hour,
      who: () => (this.save.flags['comp:houseHidden'] ? [] : this.atHouse()),
      look: (id) => this.companions.henchmanOf(id).look as Appearance,
      say: (pos, h, text) => this.floatAt(pos, h, text, 'chatter'),
      tending: () => !this.save.flags['comp:houseRest'],
      tend: (tile) => this.garden.tendTile(tile),
    });
    this.lotBuild = new LotBuild({
      scene: this.scene, voxels: this.world.voxels,
      lot: () => { const pl = readPlot(this.flag('plot')); return pl ? LOTS.find((l) => l.id === pl.lot) ?? null : null; },
      laid: () => readLaid(this.flag('lotBlocks')),
      setLaid: (b) => { this.setFlag('lotBlocks', b); this.laidDirty = this.elapsed; },
      count: (i) => this.inv.count(i), take: (i) => this.take(i), give: (i) => this.give(i),
      player: () => this.player.position,
      aim: () => {
        const ray = new THREE.Raycaster(), touch = document.body.classList.contains('touch');
        ray.setFromCamera(new THREE.Vector2(touch ? 0 : (this.input.mouseX / innerWidth) * 2 - 1, touch ? 0 : -(this.input.mouseY / innerHeight) * 2 + 1), this.camera);
        return { o: ray.ray.origin.clone(), d: ray.ray.direction.clone() };
      },
      system: (t) => this.hud.system(t), sound: (n) => this.sfx(n as Sfx),
    });
    this.planner = new Planner({
      count: (it) => this.inv.count(it), marks: () => this.save.marks,
      preview: (l, s) => this.building.showPlan(l, s),
      build: (l, s) => this.buildHouse(l, s),
      sound: (n) => this.sfx(n as Sfx),
      player: () => this.player.position,
      standing: () => !!readPlot(this.flag('plot'))?.spec,
    });
    this.kit = new ClassKit({
      scene: this.scene,
      particles: this.particles,
      player: () => this.player.position,
      yaw: () => this.player.yaw,
      enemies: () => this.enemies,
      faceTarget: (r) => this.faceTarget(r),
      setTarget: (e) => { this.target = e; },
      power: () => this.swingPower(),
      hit: (e, d, o) => {
        // (a light attack's bolt or arrow carries its own name to the combat log)
        const was = this.hitLabel; if (o?.label) this.hitLabel = o.label;
        const n = this.dealDamage(e, d * (0.9 + Math.random() * 0.2), o?.crit ?? (!o?.quiet && Math.random() < 0.12 + (this.blade?.crit ?? 0)), !!o?.quiet, this.weaponElement() ?? CALLING_ELEMENT[this.calling] ?? null);
        this.hitLabel = was; return n;
      },
      heal: (n) => {
        n *= this.healingTaken();
        const h = Math.min(this.maxHp - this.hp, Math.round(n));
        if (h > 0 && !this.dead) { this.hp += h; this.floatAt(this.player.position, 2.2, `+${h}`, 'heal'); }
        this.dungeons.shareHeal(n);
      },
      maxHp: () => this.maxHp,
      cleanse: (n) => this.cleanse(n),
      friends: () => this.friendsNear(),
      hp: () => this.hp,
      level: () => this.level('melee'),
      voxels: () => this.world.voxels,
      bow: () => this.bowInHand,
      anim: (st) => {
        // (a caster's staff is never swung for a spell: only for the sweep that clears the room)
        const spell = this.staffCaster && !!this.fpSkill && this.fpSkill.id !== 'sweep';
        if (this.fpSkill && !this.fpSkill.move && this.elapsed - this.fpSkill.at < 0.05) this.fpSkill.move = moveFor(st, this.fpSkill.name, this.fpSkill.desc, this.bowInHand, spell);
        if (spell && (st === 'attack' || st === 'cleave' || st === 'throw')) st = 'cast';
        if (st === 'heal') { this.healAnim = 0.6; return; }
        // (held for its own length, so walking doesn't take the pose back the next frame)
        this.skillAnim = { st, left: SKILL_ANIM[st] ?? 0.45 };
        this.player.model.swingDur = 0; if (st === 'attack') this.player.model.comboIndex = 3; // (a skill's own blow: up and through)
        this.player.model.setState(st); this.player.model.stateTime = 0; this.healAnim = 0;
      },
      muzzle: (out) => {
        if (this.rig.firstPerson && this.fp.muzzle(this.camera, out)) return true;
        const M = this.player.model;
        if (!M.root.visible || (!this.staffCaster && !this.bowInHand)) return false;
        M.root.updateWorldMatrix(true, true); M.heldTip(out);
        return true;
      },
      sfx: (n) => {
        // (as the skill goes off its school speaks for it: a bell or a growl on top only muddied it. A blade's swing stays)
        if (this.firing && n !== 'heal' && n !== 'splash') { if (n === 'swing' && /blade|staff|beast|shadow|poison/.test(this.firing)) this.sfx(this.weaponSfx.swing, 0.8); else if (n === 'hitHeavy' && /blade|shield|earth|staff/.test(this.firing)) this.sfx('hitHeavy', 0.6); return; }
        this.sfx(n === 'swing' ? (this.bowInHand ? 'bowLoose' : this.staffCaster ? 'cast' : this.weaponSfx.swing) : n);
      },
      school: () => this.firing ?? (this.bowInHand ? 'bow' : this.staffCaster ? CALLING_SCHOOL[this.kit.calling.id] ?? 'arcane' : 'arcane'),
      struck: (school, at, big) => this.audio.skillHit(school, at.x, at.y, at.z, big ? 1 : 0.75),
      moveTo: (x, z, secs, y) => {
        const p = this.player.position;
        this.dash = { fx: p.x, fy: p.y, fz: p.z, tx: x, tz: z, ty: y ?? p.y, t: 0, dur: Math.max(0.05, secs) };
      },
      canReach: (e) => {
        // Leaps and steps go to a creature you could walk to: not up a cliff, not through a wall
        const p = this.player.position;
        const why = Math.abs(e.pos.y - p.y) > (this.player.swimming && e.swims ? 8 : 3) ? (e.pos.y > p.y ? "It's too far above you." : "It's too far below you.") : null;
        const dx = e.pos.x - p.x, dy = e.pos.y + 0.9 - (p.y + 1.2), dz = e.pos.z - p.z, d = Math.hypot(dx, dy, dz);
        const hit = d > 0.8 ? this.world.voxels.raycast(p.x, p.y + 1.2, p.z, dx / d, dy / d, dz / d, d - 0.6) : null;
        const msg = why ?? (hit ? 'Something is in the way.' : null);
        if (msg) { this.hud.system(msg); this.sfx('fail'); return false; }
        return true;
      },
      inCombat: () => { this.lastCombat = this.elapsed; this.dismount(); },
      recharge: (id) => (lineSkill(id)?.line === 'wheel' ? 1 - this.linePassive('pw_oiled') : 1),
      sustainScale: () => (this.gearSet === 'tolley' ? 2 / 3 : 1),
      skillHaste: () => this.armour.haste * (this.gearSet === 'escapement' ? 1.1 : 1),
      aim: (range) => this.aimPoint(range),
      dash: (dir, dist) => this.springAlong(dir, dist),
      used: (id) => this.skillUsed(id),
      target: () => this.target,
      restore: (st, mag) => { this.energy = Math.min(100, this.energy + st); this.magicka = Math.min(this.maxMagicka, this.magicka + mag); },
      knows: (id) => this.skillUnlocked(id),
      moment: (name, color, lit) => { this.floatAt(this.player.position, 2.75, name, 'moment', color); this.sfx(lit ? 'lit' : MOMENT_SFX[this.calling], 0.75); },
      clear: (at) => {
        const p = this.player.position;
        if (Math.abs(at.y - p.y) > 3) { this.hud.system(at.y > p.y ? "That's too far above you." : "That's too far below you."); this.sfx('fail'); return false; }
        const dx = at.x - p.x, dy = at.y - p.y, dz = at.z - p.z, d = Math.hypot(dx, dy, dz);
        if (d > 0.8 && this.world.voxels.raycast(p.x, p.y + 1.2, p.z, dx / d, dy / d, dz / d, d - 0.6)) { this.hud.system('Something is in the way.'); this.sfx('fail'); return false; }
        return true;
      },
    });
    mark('kits and classes');
    await breathe();
    this.chests = new Chests({
      scene: this.scene,
      voxels: this.world.voxels,
      player: () => this.player.position,
      flag: (k) => this.flag(k),
      setFlag: (k, v) => this.setFlag(k, v),
      count: (id) => this.inv.count(id),
      take: (id, n) => this.take(id, n),
      reward: (marks0, items, why) => {
        const marks = Math.round(marks0 * marksScale(this.level('melee'), regionLevel(regionAt(this.player.position.x, this.player.position.z).a)));
        if (marks) this.addMarks(marks);
        for (const it of items) this.give(it.source ? this.dropped(it.id, it.source) : this.atMyLevel(it.id), 1);
        this.hud.system(`${why}: ${marks} marks${items.length ? ' and ' + items.map((it) => ITEMS[it.id]?.name ?? it.id).join(', ') : ''}.`);
      },
      system: (t) => this.hud.system(t),
      sound: (n) => this.sfx(n),
      lockpick: (tier, picks, snap) => { const T = TIERS[tier]; return this.hud.lockpick(T.name, T.pins, T.zone, T.speed, picks, snap); },
      known: (id) => this.inv.count(id) > 0,
    });
    this.fish = new FishSchools(this.scene, this.world.voxels);
    this.books = new LoreBooks({
      scene: this.scene,
      voxels: this.world.voxels,
      player: () => this.player.position,
      api: () => this,
      flag: (k) => this.flag(k),
      setFlag: (k, v) => this.setFlag(k, v),
      read: (title, text, style) => this.hud.showReadable(title, text, style),
      learn: (k) => { const n = 90 + this.level(k) * 14; this.addXp(k, n); return `${n} experience in ${k}.`; }, marks: (n) => this.addMarks(n), shelf: (name) => { this.bump('shelves'); this.hud.banner('A whole shelf', `You’ve found every book on “${name}”. 150 marks`, true); },
      system: (t) => this.hud.system(t),
      sound: (n) => this.sfx(n),
      sparkle: (at) => this.particles.note(at, '#fff4d0'),
    });
    this.activities = new Activities({
      hour: () => this.world.sky.hour,
      shake: (n) => { if (this.save.settings.shake !== false) this.rig.addShake(n); },
      standing: (r, n) => this.gainStanding(r as RegionId, n),
      daily: (k) => { this.dailies.bump(k); this.gainStanding(regionAt(this.player.position.x, this.player.position.z).a, k === 'event' ? GAINS.event : GAINS.task); },
      killed: (e) => this.onEnemyKilled(e),
      rooms: { sfx: (n, v) => this.sfx(n as Sfx, v), read: (t, b) => this.hud.showReadable(t, b), hp: () => this.hp, ground: (a, rm) => { this.hazards.add(a); this.hazards.remove(rm); }, share: (site, i, s) => { if (this.social.group) this.online.groupRoom(site, i, s); } },
      count: (id) => this.inv.count(id),
      take: (id, n = 1) => { const ok = this.inv.remove(id, n); if (ok) this.persist(); return ok; },
      shared: {
        on: () => !!this.online?.online,
        sync: (id, cycle, max) => this.online.bossSync(id, cycle, max),
        hit: (id, cycle, dmg, max) => this.online.bossHit(id, cycle, dmg, max),
        evStart: (id, waves, time, cooldown, more) => this.online.eventStart(id, waves, time, cooldown, more),
        evKill: (id) => this.online.eventKill(id),
        evWork: (id) => this.online.eventWork(id),
        evFail: (id) => this.online.eventFail(id),
      },
      scene: this.scene,
      voxels: this.world.voxels,
      player: () => this.player.position,
      alive: () => !this.dead,
      addEnemy: (e) => { this.enemies.push(e); this.scene.add(e.model.root, e.telegraph); },
      removeEnemy: (e) => { this.scene.remove(e.model.root, e.telegraph); this.enemies = this.enemies.filter((x) => x !== e); if (this.target === e) this.target = null; },
      hitPlayer: (d, from) => this.hitPlayer(d, from),
      rewardHere: (xp, marks, items, why) => { if (xp) this.addXp('melee', xp); if (marks) this.addMarks(marks); for (const it of items) this.give(this.dropped(it, 'elite'), 1); this.hud.system(why + (xp ? ` (+${xp} XP)` : '')); },
      reward: (xp0, marks0, items, why) => {
        // Written for the region's own level, paid at yours (data/scaling.ts)
        const w = regionLevel(regionAt(this.player.position.x, this.player.position.z).a);
        const xp = Math.round(xp0 * rewardScale(this.level('melee'), w)), marks = Math.round(marks0 * marksScale(this.level('melee'), w));
        if (xp) this.addXp('melee', xp);
        if (marks) this.addMarks(marks);
        for (const it of items) this.give(this.dropped(it, 'elite'), 1);
        this.hud.system(why + (xp ? ` (+${xp} XP)` : ''));
        return { xp, marks };
      },
      level: () => this.level('melee'),
      banner: (t, sub) => this.hud.banner(t, sub),
      card: (c) => this.hud.eventCard(c),
      system: (t) => this.hud.system(t),
      sound: (n) => this.sfx(n),
      flag: (k) => this.flag(k),
      setFlag: (k, v) => this.setFlag(k, v),
      discovered: (id) => this.save.discovered.includes(id),
      cinematic: (view, then) => { this.cine = { view, t: 0, then }; this.player.locked = true; this.hud.setHudHidden(true); },
      setEvent: (panel) => { this.actPanel = panel; this.hud.setEvent(this.boardPanel ?? panel ?? this.expeditions?.panel() ?? this.anglPanel); },
      fx: { smoke: (at) => this.particles.smoke(at, this.world.sky.night), splash: (at, n) => this.particles.splash(at, n), fire: (at) => this.particles.fire(at), dust: (at) => this.particles.dust(at, 5) },
      nearbyPlayers: (x, z, r) => { let n = 0; for (const p of this.online?.remotes.values() ?? []) if (Math.hypot(p.model.root.position.x - x, p.model.root.position.z - z) < r) n++; return n; },
      say: (who, text, bubble) => {
        this.hud.chat(who, text, 'say');
        if (bubble !== undefined) this.addBubble(bubble, text, false);
      },
    });
    this.raiseWar();
    this.raiseBouts();
    this.scene.add(this.player.model.root);
    this.player.model.root.visible = false;
    placeOnlyShown(this.scene);
    Npc.onBuilt = (n) => this.scene.add(n.model.root);
    for (const def of NPCS) this.npcs.push(new Npc(def, this.world.voxels));
    for (const s of ENEMY_SPAWNS) {
      const e = new Enemy(ENEMIES[s.type], s.x, s.z, this.world.voxels, this.world.grid);
      e.spawnKey = `${s.type}@${s.x},${s.z}`;
      this.enemies.push(e);
      this.scene.add(e.model.root, e.telegraph);
    }
    // Training dummies in the masters' yards (data/content/masters.ts)
    for (const d of DUMMY_SPOTS) {
      const e = new Enemy(ENEMIES.dummy, d.x, d.z, this.world.voxels, this.world.grid);
      e.yaw = d.yaw;
      this.enemies.push(e);
      this.scene.add(e.model.root, e.telegraph);
    }
    for (const a of ANIMAL_SPAWNS) {
      const an = new Animal(a.kind, a.x, a.z, a.radius, this.world.voxels, this.world.grid, a.kind === 'duck' && a.x % 2 < 1 ? {} : a.kind === 'duck' ? { a: '#8a6a4a', b: '#7a5a3a' } : {});
      this.animals.push(an);
      this.scene.add(an.model.root);
    }
    this.stables = new Stables(this.scene, this.world.voxels);
    this.postStations = new PostStations(this.scene, this.world.voxels);
    this.airport = new Airport(this.scene, this.world.voxels);
    this.wallWatch = new WallWatch(this.scene, this.world.voxels);
    // Dogs and cats about the towns: by every Charter Post sign and in Hollin Ford, coats from a few kinds
    {
      const dogCoats: Palette[] = [{ a: '#26211e', b: '#efe8dc', c: '#a8682e' }, { a: '#8a5a2e', b: '#e8d8b8', c: '#5a3a1e' }, { a: '#c8a060', b: '#f0e4c8', c: '#8a6a3a' }, { a: '#3a3a3a', b: '#d8d8d8', c: '#6a6a6a' }];
      const catCoats: Palette[] = [{ a: '#d8843a', b: '#9a5420', c: '#f2e8d8' }, { a: '#2a2626', b: '#1a1616', c: '#3a3434' }, { a: '#8a8a8e', b: '#5a5a60', c: '#d8d8dc' }, { a: '#f0ece4', b: '#c8843a', c: '#ffffff' }];
      const spots: [number, number][] = [[171.5, 188.5], [147.5, 183.5], [182.5, 196.5], ...POSTS.filter((q) => !q.ferryFrom).flatMap((q): [number, number][] => [[q.x + 4.5, q.z + 3.5], [q.x - 4.5, q.z + 2.5]]), [687.5, 420.5], [675.5, 286.5], [787.5, 182.5]];
      spots.forEach(([x, z], i) => this.pets.push({ kind: i % 3 === 1 ? 'dog' : 'cat', x, z, pal: i % 3 === 1 ? dogCoats[i % dogCoats.length] : catCoats[(i * 7) % catCoats.length], a: null }));
      for (const st of this.world.sites) for (const ws of st.stations ?? []) this.worldStations.push(ws);
      // Hollin Ford's own (world/structures.ts)
      this.seats.push(...this.world.structures.seats);
      // People sit where a seat is: the nearest within a stride and a half, on its middle, facing out from it
      // (one to a place: a place someone else has is passed over; a bench seats several, a stride apart)
      const taken = new Map<string, string>();
      Npc.seatNear = (x, y, z, who) => {
        let best: { x: number; y: number; z: number; yaw: number; h: number } | null = null, bd = 1.6;
        for (const st of this.seats) {
          if (Math.abs(st.y - y) > 1.2 || Math.abs(st.x - x) > 2 || Math.abs(st.z - z) > 2) continue;
          const ax = Math.cos(st.ry), az = -Math.sin(st.ry), nx = Math.sin(st.ry), nz = Math.cos(st.ry);
          const along = THREE.MathUtils.clamp((x - st.x) * ax + (z - st.z) * az, -st.half, st.half);
          const side = st.both && (x - st.x) * nx + (z - st.z) * nz < 0 ? -1 : 1;
          for (const off of [0, 0.7, -0.7, 1.4, -1.4]) {
            const al = along + off;
            if (Math.abs(al) > st.half + 0.001) continue;
            const sx = st.x + ax * al, sz = st.z + az * al, d = Math.hypot(sx - x, sz - z), key = Math.round(sx * 2) + ',' + Math.round(sz * 2);
            const holder = taken.get(key);
            if (holder && holder !== who) continue;
            if (d < bd) { bd = d; best = { x: sx, y: st.y, z: sz, yaw: Math.atan2(nx * side, nz * side), h: st.h }; }
            break;
          }
        }
        if (best) { for (const [k, v] of taken) if (v === who) taken.delete(k); taken.set(Math.round(best.x * 2) + ',' + Math.round(best.z * 2), who); }
        return best;
      };
      for (const st of this.world.sites) for (const d of st.props) {
        // (a bench drawn with a back, the slatted and the iron kinds (world/siteProps.ts styles 1 and 3), is sat on from the front only)
        if (d.t === 'bench') { const style = d.tint === -1 ? Math.floor(h3(d.x, d.z, 41) * 5) : 0; this.seats.push({ x: d.x, y: d.y, z: d.z, ry: d.ry ?? 0, half: (d.len ?? 1.6) / 2 - 0.3, both: style !== 1 && style !== 3, h: style === 4 ? 0.49 : 0.48 }); }
        else if (d.t === 'furn' && (d.item === 'chair' || d.item === 'stool' || d.item === 'bench' || d.item === 'f_armchair' || d.item === 'f_settle' || d.item === 'f_stoneseat' || d.item === 'throne')) this.seats.push({ x: d.x + (d.item === 'throne' ? Math.sin(d.ry ?? 0) * 0.32 : 0), y: d.y, z: d.z + (d.item === 'throne' ? Math.cos(d.ry ?? 0) * 0.32 : 0), ry: d.ry ?? 0, half: d.item === 'bench' || d.item === 'f_settle' ? 0.6 : 0, both: d.item !== 'chair' && d.item !== 'throne' && d.item !== 'f_armchair' && d.item !== 'f_settle', h: d.item === 'throne' ? 0.72 : d.item === 'chair' ? 0.62 : d.item === 'f_armchair' ? 0.5 : 0.48 });
      }
      for (const st of this.world.sites) for (const an of st.animals ?? []) this.pets.push({ kind: an.kind, x: an.x, z: an.z, r: an.r, pal: an.pal ?? {}, a: null });
    }
    Animal.voice = (kind, at) => this.audio.playFrom(({ dog: 'bark', cat: 'meow', duck: 'quack', goose: 'honk', sheep: 'baa', cow: 'moo', pig: 'oink' } as Record<string, Sfx>)[kind] ?? 'click', at.x, at.y, at.z, 0.8);
    this.hazards = new Hazards({
      scene: this.scene,
      voxels: this.world.voxels,
      particles: this.particles,
      player: () => this.player.position,
      hurt: (share, at, what) => this.hurtByGround(share, at, what),
      enemies: () => this.enemies,
      hitEnemy: (e, dmg) => {
        e.takeDamage(dmg, e.pos.clone().add(new THREE.Vector3(0.1, 0, 0.1)), this.elapsed);
        this.floatAt(e.pos, e.model.plateHeight + 0.2, String(dmg), 'tick');
        if (e.justDied) this.onEnemyKilled(e);
      },
      sound: (name, at) => this.soundAt(name, at, 0.8),
      firstNear: (kind, text) => { if (this.flag('hz:' + kind)) return; this.setFlag('hz:' + kind, true); this.hud.system(text); },
    });
    this.companions = new Companions({
      scene: this.scene,
      voxels: this.world.voxels,
      player: () => ({ pos: this.player.position, yaw: this.player.yaw, speed: this.player.speed, dead: this.dead, riding: !!this.horse, swimming: this.player.swimming, hp: this.hp, max: this.maxHp }),
      level: () => this.level('melee'),
      target: () => this.target,
      fighting: () => this.elapsed - this.lastCombat < 4,
      magic: (from, to, color, big) => {
        // a run of light from the caster to the mark, and a flash where it lands
        for (let i = 1; i <= 6; i++) this.particles.sparks(tmpV.copy(from).lerp(to, i / 6), big ? 3 : 2, color);
        this.particles.burst(to, color, big ? 30 : 12);
        if (big) this.sfx('discover', 0.4);
      },
      hit: (e, d) => this.dealDamage(e, d * (0.9 + Math.random() * 0.2), Math.random() < 0.1, true),
      healPlayer: (n) => { if (this.dead) return; const h = Math.min(this.maxHp - this.hp, Math.round(n)); if (h > 0) { this.hp += h; this.floatAt(this.player.position, 2.2, `+${h}`, 'heal'); this.particles.heal(this.player.position); } },
      flag: (k) => this.flag(k),
      setFlag: (k, v) => this.setFlag(k, v),
      say: (pos, h, text) => this.floatAt(pos, h, text, 'chatter'),
      system: (t) => this.hud.system(t),
      hour: () => this.world.sky.hour,
      quiet: () => !this.dialogue && !this.sceneCam.on && !this.hud.anyOpen() && !this.dungeons.run && !this.tower.run && !this.arena.fight && !this.save.flags.jail,
      raining: () => { const w = this.world.sky.weather; return !w.snow && w.precip > 0.25; },
      api: this,
      word: () => this.sfx('open', 0.5),
      festival: () => (this.festivals.view().on?.name === 'The Lantern Wake' ? 'lantern' : null),
      town: (x, z) => {
        const towns: [string, number, number, number][] = [['ansbury', 845, 360, 70], ['gullmouth', coastX(600) - 30, 595, 60], ['harrowgate', 1000, 1010, 60], ['kelderby', 303, 1470, 40], ['kirk', 1174, 1816, 30]];
        const t = towns.find(([, tx, tz, r]) => Math.hypot(x - tx, z - tz) < r);
        // (Viking City's isles, as a whole: morrowLocal vikingDist, in Morrow's own frame)
        if (!t && vikingDist(x - MORROW_OX, z) > -20) return 'vikings';
        return t ? (t[0] as never) : null;
      },
    });
    this.shared = new SharedMobs({
      others: () => [...this.online.remotes.values()].map((r) => [r.id, r.model.root.position] as [number, THREE.Vector3]),
      me: () => this.player.position,
      send: (key, share) => this.online.mobHit(key, share),
      claimed: (e) => this.dungeons.owns(e),
      now: () => this.elapsed,
    });
    this.setPieces = new SetPieces(this.scene, this.world.voxels, this.world.props, SET_PIECES);
    this.hargrove = new Hargrove({
      api: this, npcs: () => this.npcs, player: () => this.player.position,
      shout: (at, who, text) => { this.floatAt(at, 2.4, text, 'chatter'); this.hud.chat(who, text, 'local'); },
      voice: (text) => { if (!this.audio.speakLine(text)) this.audio.bark('Old Man Hargrove'); },
    });
    this.scenes = new Scenes({
      api: this,
      npc: (id) => this.npcs.find((n) => n.id === id && n.placed !== false),
      comp: () => this.companions?.beside ?? null,
      you: () => this.player.position,
      yourName: () => this.save.name,
      float: (pos, h, text) => this.floatAt(pos, h, text, 'chatter'),
      chat: (from, text) => this.hud.chat(from, text, 'local'),
      loaded: (x, z) => this.world.voxels.isLoaded(x, z),
      busy: () => !!this.dialogue,
      roll: () => this.sceneCam.begin(this.player.position, this.hp),
      shot: (b, who, pos, other, text) => { this.sceneCam.cut(pos, other, b.shot ?? 'over'); if (this.sceneCam.on) { this.hud.setCinema(true, true); this.hud.subtitle(who, text ?? ''); } },
      over: () => { this.sceneCam.end(); this.hud.setCinema(false, true); this.hud.subtitle('', ''); },
    }, SCENES);
    this.tower = new Tower({
      scene: this.scene, voxels: this.world.voxels, player: () => this.player.position, dead: () => this.dead,
      partySize: () => (this.social.inGroup ? this.social.group!.members.length : 1),
      level: () => this.level('melee'),
      hurt: (dmg) => { if (this.dead || this.dev.god) return; this.hp -= dmg; this.floatAt(this.player.position, 2.2, `-${dmg}`, 'player'); this.sfx('hurt'); if (this.hp <= 0) this.die(); },
      addEnemy: (e) => { this.enemies.push(e); this.scene.add(e.model.root, e.telegraph); },
      removeEnemy: (e) => { this.scene.remove(e.model.root, e.telegraph); this.enemies = this.enemies.filter((x) => x !== e); if (this.target === e) this.target = null; },
      travel: (at, yaw, banner, sub) => this.travelInto([at.x, at.y || Math.floor(heightAt(at.x, at.z)), at.z], yaw, banner, sub),
      banner: (t, sub) => this.hud.banner(t, sub),
      system: (t) => this.hud.system(t),
      reward: (xp, marks, items, why) => { if (xp) this.addXp('melee', xp); if (marks) this.addMarks(marks); for (const it of items) this.give(it, 1); this.hud.system(why + (xp ? ` (+${xp} XP)` : '')); },
      flag: (k) => this.flag(k), setFlag: (k, v) => { this.setFlag(k, v); this.persist(); },
      sfx: (n) => this.sfx(n),
      floor: () => this.guildPart('floors'),
      net: { event: (run, k, i, dmg) => this.online.dEv(run, k, i, dmg), leaveRun: (run) => this.online.dLeave(run) },
      remote: (id) => this.online.remotes.get(id)?.model.root.position ?? null,
      killed: (e) => this.onEnemyKilled(e),
    });
    // The Arena of Verrum's weekly card (game/Arena.ts), fought on the sand outside the city's south gate
    this.arena = new Arena({
      scene: this.scene, voxels: this.world.voxels, player: () => this.player.position, dead: () => this.dead,
      partySize: () => (this.social.inGroup ? this.social.group!.members.length : 1),
      level: () => this.level('melee'),
      addEnemy: (e) => { this.enemies.push(e); this.scene.add(e.model.root, e.telegraph); },
      removeEnemy: (e) => { this.scene.remove(e.model.root, e.telegraph); this.enemies = this.enemies.filter((x) => x !== e); if (this.target === e) this.target = null; },
      travel: (at, yaw, banner, sub) => this.travelInto([at.x, at.y || Math.floor(heightAt(at.x, at.z)), at.z], yaw, banner, sub),
      banner: (t, sub) => this.hud.banner(t, sub),
      system: (t) => this.hud.system(t),
      reward: (xp, marks, items, why) => { if (xp) this.addXp('melee', xp); if (marks) this.addMarks(marks); for (const it of items) this.give(it, 1); this.hud.system(why + (xp ? ` (+${xp} XP)` : '')); },
      flag: (k) => this.flag(k), setFlag: (k, v) => { this.setFlag(k, v); this.persist(); },
      sfx: (n) => this.sfx(n),
      net: { event: (run, k, i, dmg) => this.online.dEv(run, k, i, dmg), leaveRun: (run) => this.online.dLeave(run) },
      remote: (id) => this.online.remotes.get(id)?.model.root.position ?? null,
      killed: (e) => this.onEnemyKilled(e),
    });
    // The Survival Games on the Forgotten Kingdom (game/Survival.ts, docs/SURVIVAL.md)
    this.survival = new Survival({
      scene: this.scene, voxels: this.world.voxels,
      player: () => this.player.position, dead: () => this.dead, hp: () => this.hp, maxHp: () => this.maxHp,
      level: () => this.level('melee'), now: () => this.elapsed,
      busy: () => this.dead ? 'You are down.' : this.inInstance() ? `You are in ${this.inInstance()}.` : this.activities.duels.active ? 'You are in a duel.' : this.boat.aboard || this.voyage.active || this.post.active ? 'Finish your journey first.' : this.dungeons.active || this.tower.grouped ? 'You are in a group activity. Leave it first.' : this.elapsed - this.lastCombat < 6 ? 'You are in a fight.' : this.dialogue ? 'Finish your conversation first.' : null,
      hurt: (dmg) => { if (this.dead || this.dev.god || this.survivalOut) return; this.hp -= dmg; this.floatAt(this.player.position, 2.2, `-${dmg}`, 'player'); this.sfx('hurt', 0.6); if (this.hp <= 0) this.die(); },
      addEnemy: (e) => { this.enemies.push(e); this.scene.add(e.model.root, e.telegraph); },
      removeEnemy: (e) => { this.scene.remove(e.model.root, e.telegraph); this.enemies = this.enemies.filter((x) => x !== e); if (this.target === e) this.target = null; },
      travel: (at, yaw, banner, sub, loading) => { this.travelInto(at, yaw, banner, sub, loading); },
      teleport: (x, y, z, yaw) => { this.player.teleport(x, y, z); if (yaw !== undefined) this.player.yaw = yaw; },
      freeze: (on) => { this.player.locked = on || this.dead || this.survivalOut; },
      save: () => this.save,
      give: (id, n) => this.give(id, n),
      dressed: () => { this.dress(); this.hp = Math.min(this.hp, this.maxHp); this.hud.refresh(); },
      wearBest: () => this.equipBest(),
      eliminated: () => {
        this.survivalOut = true;
        this.dead = false; this.hp = this.maxHp;
        this.attack = null; this.cancelActions(); this.target = null;
        this.player.locked = true;
        this.hud.setDeath(false);
        this.sfx('death');
      },
      revive: () => { this.survivalOut = false; this.dead = false; this.player.locked = false; this.hp = this.maxHp; this.iframes = 1; this.hud.setDeath(false); },
      showBody: (on) => { this.player.model.root.visible = on; },
      banner: (t, sub, small) => this.hud.banner(t, sub, small),
      system: (t) => this.hud.system(t),
      sfx: (n) => this.sfx(n),
      addXp: (n) => this.addXp('melee', n),
      addMarks: (n) => this.addMarks(n),
      feats: () => { this.featT = 0; },
      persist: () => this.persist(),
      ui: this.svUi = new SurvivalUi(this.hud.root, {
        take: (i, wear) => this.survival.take(i, wear),
        closeLoot: () => this.survival.closeLoot(),
        watchNext: () => this.survival.watchNext(),
        again: () => this.survival.again(),
        home: () => this.survival.leave(true),
        watch: () => this.svUi.results(null),
        sfx: () => this.sfx('click', 0.6),
      }),
    });
    this.breakables = new Breakables({
      scene: this.scene, props: this.world.props, particles: this.particles, sites: () => this.world.sites, player: () => this.player.position,
      sound: (n, d, v) => this.audio.playAt(n, d, v),
      loot: (m, items, at) => {
        const marks = Math.round(m * marksScale(this.level('melee'), regionLevel(regionAt(at.x, at.z).a)));
        if (marks) { this.addMarks(marks); this.floatAt(at, 0.4, '+' + marks + ' marks', 'heal'); }
        for (const it of items) { this.give(it, 1); this.hud.system('Inside: ' + (ITEMS[it]?.name ?? it) + '.'); }
      },
    });
    this.dungeons = new Dungeons({
      cleared: () => { this.dailies.bump('dungeon'); this.guildPart('dungeons'); },
      companion: () => (this.companions.active ? this.companions.henchmanOf(this.companions.active) : null),
      scene: this.scene,
      voxels: this.world.voxels,
      particles: this.particles,
      player: () => this.player.position,
      dead: () => this.dead,
      invulnerable: () => this.iframes > 0,
      swimming: () => this.player.swimming,
      level: () => this.level('melee'),
      hp: () => ({ hp: this.hp, max: this.maxHp }),
      calling: () => this.calling,
      inCombat: () => this.elapsed - this.lastCombat < 6,
      hurtPlayer: (d, from) => this.hitPlayer(d, from),
      ground: (a, rm) => { this.hazards.add(a); this.hazards.remove(rm); },
      count: (id) => this.inv.count(id),
      take: (id) => { const ok = this.inv.remove(id, 1); if (ok) this.persist(); return ok; },
      healPlayer: (n) => { if (this.dead || n <= 0) return; this.hp = Math.min(this.maxHp, this.hp + n); this.floatAt(this.player.position, 2.2, `+${Math.round(n)}`, 'heal'); this.particles.heal(this.player.position); },
      raise: (share) => this.raise(share),
      addEnemy: (e) => { this.enemies.push(e); this.scene.add(e.model.root, e.telegraph); },
      removeEnemy: (e) => { this.scene.remove(e.model.root, e.telegraph); this.enemies = this.enemies.filter((x) => x !== e); if (this.target === e) this.target = null; },
      killed: (e) => this.onEnemyKilled(e),
      target: () => this.target,
      travel: (at, yaw, banner, sub) => this.travelInto(at, yaw, banner, sub),
      reward: (xp, marks, items, why) => {
        if (xp) this.addXp('melee', xp);
        if (marks) this.addMarks(marks);
        for (const it of items) this.give(this.dropped(it, 'boss'), 1);
        this.hud.system(why + (xp ? ` (+${xp} XP)` : ''));
      },
      banner: (t, sub) => this.hud.banner(t, sub),
      system: (t) => this.hud.system(t),
      say: (who, text, bubble) => {
        if (who) this.hud.chat(who, text, 'say'); else this.hud.system(text);
        if (bubble !== undefined) this.addBubble(bubble, text, false);
      },
      float: (at, h, text, cls) => this.floatAt(at, h, text, cls),
      sound: (name, at) => this.soundAt(name, at, 0.8),
      sfx: (n, v) => this.sfx(n, v),
      ask: (t, y, n, s) => this.hud.ask(t, y, n, s),
      flag: (k) => this.flag(k),
      setFlag: (k, v) => this.setFlag(k, v),
      persist: () => this.persist(),
      standing: (region, n) => this.gainStanding(region as RegionId, n),
      net: {
        on: () => this.online.status === 'online',
        queue: (d, role) => this.online.qJoin(d, role),
        unqueue: () => this.online.qLeave(),
        queueNow: () => this.online.qNow(),
        groupGo: (d) => this.online.qGroup(d),
        answer: (run, yes, role) => this.online.qAnswer(run, yes, role),
        event: (run, k, i, dmg) => this.online.dEv(run, k, i, dmg),
        rejoin: (run, role) => this.online.dRejoin(run, role),
        leaveRun: (run) => this.online.dLeave(run),
      },
      remote: (id) => this.online.remotes.get(id)?.model.root.position ?? null,
      group: () => (this.social.inGroup ? { leader: this.social.group!.leader === this.online.myId, size: this.social.group!.members.length } : null),
      refresh: () => { this.showGroup(); this.hud.refresh('finder'); },
      read: (title, text) => this.hud.showReadable(title, text),
    });
    mark('game systems');
    await breathe();
    this.online = new Online({
      scene: this.scene,
      night: () => this.world.sky.night,
      groundAt: (x, y, z) => this.world.voxels.isLoaded(x, z) ? this.world.voxels.groundBelow(x, y + 0.5, z) : y,
      rowboatModel: () => rowboatModel(this.world.props),
      ground: (x, z, nearY) => this.footing(x, z, nearY) ?? nearY,
      mySeat: () => {
        // On the Post: the cart, with its spare benches for whoever climbs up
        if (this.post.active) return { ...this.post.where, mount: POST_CART_KEY };
        const id = this.flag('mount') as string;
        return this.horse && !this.stolen && spareSeats(this.mountLook) > 0 ? { x: this.horse.root.position.x, y: this.horse.root.position.y, z: this.horse.root.position.z, yaw: this.horse.root.rotation.y, mount: this.lent?.key ?? id } : null;
      },
      system: (t) => this.hud.system(t),
      qStatus: (d, n) => this.dungeons.onQueue(d, n),
      uGrant: (id, ok, n, cap, first) => {
        const d = ITEMS[id];
        if (!ok || !d?.named) return;
        const item = `${id}__n${n}`;
        this.setFlag('u:' + item, first);
        if (!this.give(item)) { this.setFlag('uPending', [...((this.flag('uPending') as string[] | undefined) ?? []), item]); return; }
        this.hud.banner(d.name, `Named · No. ${n} of ${cap} in the realm`, true);
        this.hud.system(`${d.name}, No. ${n} of the ${cap} in the realm. ${d.named.text}`);
        this.audio.sting('victory');
      },
      qReady: (run, d, names, hench, secs) => (d.startsWith('ar-') ? this.arenaReady(run, d, names, secs) : d.startsWith('tw-') ? this.towerReady(run, d, names, secs) : this.dungeons.onReady(run, d, names, hench, secs)),
      dStart: (run, d, members, missing, state) => d.startsWith('ar-') ? void this.arena.begin(Number(d.slice(3)), { id: run, others: members.filter((m) => m.id !== this.online.myId).map((m) => ({ id: m.id, name: m.name })) }) : d.startsWith('tw-') ? void this.tower.begin(Number(d.slice(3)), { id: run, others: members.map((m) => ({ id: m.id, name: m.name })) }) : this.dungeons.onStart(run, d, members.map((m) => ({ id: m.id, name: m.name, role: (m.role === 'tank' || m.role === 'healer' ? m.role : 'damage') as Role })), henchmenFor(missing.filter((r): r is Role => r === 'tank' || r === 'healer' || r === 'damage')).map((h) => h.id), state),
      dResume: (run, d) => {
        // still in it here: straight back in; otherwise asked
        if (this.dungeons.inRun(run)) { this.dungeons.rejoin(run); return; }
        const name = DUNGEON_BY_ID[d.replace(/-(vet|cor)$/, '')]?.name ?? 'the dungeon';
        this.hud.ask(`Your group is still in ${name}. Go back in to them?`, () => this.dungeons.rejoin(run), () => {}, 60);
      },
      dBack: (id, name, role) => this.dungeons.onBack(id, name, (role === 'tank' || role === 'healer' ? role : 'damage') as Role),
      dEv: (from, k, i, dmg) => (this.arena.grouped ? this.arena.onEvent(from, k, i, dmg) : this.tower.grouped ? this.tower.onEvent(from, k, i, dmg) : this.dungeons.onEvent(from, k, i, dmg)),
      dLeft: (name, back) => { this.tower.onLeft(name); this.arena.onLeft(name); this.dungeons.onLeft(name, back); },
      pledged: (withName) => this.onPledged(withName),
      parted: (from) => this.onParted(from),
      ...this.social.hooks(),
      ...this.exchange.hooks(),
      ...this.mail.hooks(),
      ...this.music.hooks(),
      mobDead: (key: string, leftMs: number) => this.mobDeadElsewhere(key, leftMs),
      guildVault: (v) => this.bank.guildState(v),
      guildRefund: (item, n, why) => this.bank.guildRefund(item, n, why),
      guildWithdrawn: (item, n) => this.bank.guildOut(item, n),
      halls: (list) => { this.halls.book = list; },
      hall: (v) => { this.hallView = v?.guild ? v : null; this.hud.refresh('guild'); },
      table: (from, name, data) => { if (String((data as { k?: string })?.k ?? '').startsWith('lr')) this.lootRolls.onNet(from, name, data as LrMsg); else if ((data as { k?: string })?.k === 'hp') this.hoopsHere.net(from, name, data as HoopMsg); else if ((data as { k?: string })?.k === 'golf') this.hud.system(String((data as { say?: unknown }).say ?? '').slice(0, 120)); else if ((data as { k?: string })?.k === 'hunt') this.hunting.onMate(data as { id?: unknown }, name); else if ((data as { k?: string })?.k === 'spt') this.storms.onMate(data as { id?: unknown }, name); else if ((data as { k?: string })?.k === 'dbl') this.doubloons.onMate(data as { week?: number; i?: number }, name); else this.tavern.onNet(from, name, data); },
      aid: (from, heal, ward, secs) => {
        if (this.dead) return;
        // (capped here, by your own health: the realm passes it on, it doesn't keep anyone's)
        const h = Math.min(this.maxHp - this.hp, Math.round(Math.min(heal, this.maxHp * 0.6)));
        if (h > 0) { this.hp += h; this.floatAt(this.player.position, 2.2, `+${h}`, 'heal'); }
        if (ward > 0) { this.kit.addShield(Math.min(ward, this.maxHp * 0.5), Math.min(secs, 12)); this.floatAt(this.player.position, 2.6, `Warded by ${from}`, 'heal'); }
      },
      hallRefund: (item, n, why) => { if (item) this.give(item, n); else this.save.marks += n; if (why) this.hud.system(why); this.hud.refresh(); },
      mobHit: (key: string, share: number, from: number) => {
        const e = this.shared.theirs(this.enemies, key, share, from);
        if (!e) return;
        if (this.target === e) this.target = null;
        // Your blow was in it: the kill is yours too
        if (this.shared.wasMine(e)) this.onEnemyKilled(e, true);
      },
      groupRoom: (site: string, i: number, s: number) => { if (!this.expeditions.remote(site, i)) this.activities.groupRoom(site, i, s); },
      fishRoll: (n: number, pick: string | null) => { this.mythicFor.set(n, pick); },
      friendAt: (name: string, x: number, y: number, z: number) => this.arriveByFriend(name, x, y, z),
      posts: (list: Post[]) => this.posts.setAll(list),
      post: (p: Post) => { this.posts.add(p); if (p.mine) { this.hud.system('Your post is up. Anyone passing can read it.'); this.sfx('quest'); } },
      postGone: (id: number) => { this.posts.gone(id); if (this.reading === id) { this.hud.postCard(null); this.reading = null; } },
      postUp: (id: number, n: number, until?: number) => this.posts.up(id, n, false, until),
      postTime: (id: number, until: number) => this.posts.time(id, until),
      anglBoard: (b) => { this.anglBoard = b; },
      anglPrize: (marks, why) => { this.addMarks(marks); this.hud.system(`The Angling Match: ${why}. ${marks} marks.`); this.sfx('coin'); },
      anglOver: (best, bag) => {
        if (!best.length) return;
        this.hud.system(`The Angling Match is over. Heaviest fish: ${best.map((b) => `${b.name}, ${b.lb} lb ${b.fish}`).join('; ')}. Biggest bag: ${bag.map((b) => `${b.name}, ${b.lb.toFixed(1)} lb`).join('; ')}.`);
        this.anglBoard = null;
      },
      postNo: (why: string) => this.hud.system(why),
      groupKill: (type: string) => {
        this.setFlag('killed:' + type, Number(this.flag('killed:' + type) ?? 0) + 1);
        this.hud.setTracker(this.questEntries());
      },
      rocket: (k: number, x: number, y: number, z: number) => this.newYear.rocket(k, x, y, z),
      revived: (by: string) => { if (this.dead) { this.raise(0.5); this.hud.system(`${by} helps you to your feet.`); this.sfx('quest', 0.5); } },
      wbSeek: (boss: string | null) => { this.wbSeek = boss; this.hud.refresh('finder'); },
      lfg: (list) => { this.lfg = list; this.hud.refresh('finder'); },
      mobLedger: (list: [string, number][]) => { for (const [k, ms] of list) this.mobDeadElsewhere(k, ms); },
      homeAsked: (from: string) => {
        if (!this.home.owned) { this.online.homeShow(from, true, null); return; }
        const where = this.myVilla() ? { lot: this.myVilla()!.id } : readPlot(this.flag('plot'));
        this.hud.ask(`${from} would like to visit your home.`, () => this.online.homeShow(from, true, this.home.pieces(), where), () => this.online.homeShow(from, false, null), 60);
      },
      shipState: (name: string, st: unknown) => this.sailing.remoteShip(name, st as ShipState | null),
      shipHurt: (from: string, dmg: number) => this.sailing.hurtByRemote(dmg, from),
      shipKill: (name: string) => {
        this.setFlag('captainsSunk', Number(this.flag('captainsSunk') ?? 0) + 1);
        this.hud.banner(`${name}'s ship is going down`, 'Sunk in the Freewater', true);
        this.sfx('quest');
      },
      homeShow: (owner: string, pieces: unknown[], plot: unknown) => {
        const vl = VILLA_BY_ID.get(String((plot as { lot?: unknown } | null)?.lot ?? ''));
        const hp = vl ? null : readPlot(plot);
        const shape = vl ? villaShape(vl) : plotShape(hp) ?? COTTAGE_SHAPE;
        this.visitLot = vl ? vl.id! : hp?.spec ? hp.lot : 'cottage';
        this.home.visit(owner, pieces as Piece[], shape);
        const lot = hp?.spec ? LOTS.find((l) => l.id === hp.lot)! : null;
        this.hud.system(vl ? `${owner}'s home is ${vl.name} on the Mirador, above Callis. The door's open to you.` : lot ? `${owner}'s house stands on ${lot.name}, ${WENDSIDE_LOTS.includes(lot) ? 'east of Hollin Ford' : `by ${(POSTS.find((q) => q.id === lot.town)?.name ?? 'the road').split(',')[0]}`}. The door's open to you.` : `${owner}'s home is Wendside Cottage, on the road east of Hollin Ford. The door's open to you.`);
        this.hud.pin = { x: shape.x0 + shape.w / 2, z: shape.z0 + shape.d / 2 };
      },
      homes: (list: Record<string, HomeHeld>, mine: string | null, lapsed: string | null, mineAll?: string[]) => {
        this.homesBook = new Map(Object.entries(list));
        this.homesVer++;
        // (not while the page is about to reload onto the server's newer copy of this character)
        if (!this.restoring) this.reconcileHome(mine, lapsed, mineAll ?? (mine ? [mine] : []));
      },
      pitches: (list, mine) => { this.pitchBook = new Map(Object.entries(list)); this.myPitch = mine; },
      pitch: (id, pt) => {
        if (!this.pitchBook) return;
        if (pt) this.pitchBook.set(id, pt); else this.pitchBook.delete(id);
        if (!pt && this.myPitch === id) { this.myPitch = null; this.hud.system('Your pitch in the Charter Market has been let go. Whatever was on it is coming back to your pack.'); }
      },
      pitchRented: (id, ok, why, owner, until) => this.pitchRented(id, ok, why, owner, until),
      home: (id: string, h: HomeHeld | null) => {
        if (!this.homesBook) return;
        if (h) this.homesBook.set(id, h); else this.homesBook.delete(id);
        this.homesVer++;
      },
      handGarden: (owner, tiles, reap, mine) => {
        if (mine) { if (tiles) this.garden?.takeHandsWork(tiles as Record<string, GardenTile>); return; }
        const was = this.handGardenAt?.owner ?? null;
        this.handGardenAt = owner && tiles ? { owner, tiles: tiles as Record<string, GardenTile>, reap } : null;
        if (owner && owner !== was) this.hud.system(`${owner}'s garden: you can work it as a farm hand${reap ? ', and pick what’s ripe' : ' (the picking is theirs)'}.`);
        this.garden?.refresh();
      },
      groupPlot: (owner, tiles) => { const had = !!this.groupPlotTiles; this.groupPlotTiles = tiles as Record<string, GardenTile> | null; if (tiles && !had && owner) this.hud.system(`Your group farms together: what you till on the public fields is ${owner}'s group plot, sown, watered and picked by any of you.`); this.garden.refresh(); },
      homeOffered: (id, from, price, furnished) => this.homeOffered(id, from, price, furnished),
      homeOfferAns: (ok, why, to) => {
        this.hud.system(ok ? `Your offer has gone to ${to}. It stands for ten minutes.` : why === 'declined' ? `${to} turned your offer down.` : why === 'hasHome' ? `${to} has a home already: they would have to give it up first.` : `There is nobody called ${to} in the world just now.`);
      },
      homeBought: (id, ok, price, from, why, pieces) => this.homeBought(id, ok, price, from, why, pieces),
      homeSold: (id, price, to, furnished) => this.homeSold(id, price, to, furnished),
      homeClaimed: (id: string, ok: boolean, why: string, owner: string) => {
        const c = this.pendingClaim;
        if (!c || c.id !== id) return;
        this.pendingClaim = null;
        if (ok) { c.then(); return; }
        // Not granted: keep hold of the one you were leaving, and say why
        if (c.leaving) this.online.homeClaim(c.leaving);
        if (c.fail) { c.fail(); return; }
        this.hud.system(why === 'taken' ? `${owner} has just taken ${this.homeName(id)}.` : why === 'one' ? 'The Charter\'s book already has a home in your name.' : 'The Charter\'s book won\'t take another lease just now.');
        this.sfx('fail');
      },
      chat: (from, t0, id, kind) => {
        // Someone you've ignored isn't heard, aloud or in a whisper
        if (from !== this.save.name && this.isIgnored(from)) return;
        if (kind === 'trade' && this.save.settings.hideTrade && from !== this.save.name) return;
        const t = this.save.settings.filterChat ? filterLanguage(t0) : t0;
        this.hud.chat(from, t, kind);
        if (kind === 'whisper') { this.social.lastWhisper = from; this.sfx('click'); }
        // Only what's said aloud shows over a head: group, guild and whispers are private
        if (id !== undefined && (kind === 'say' || kind === 'local' || kind === 'emote' || !kind)) this.addBubble(id === this.online.myId ? -1 : id, kind === 'emote' ? `${from} ${t}` : t, kind === 'emote');
      },
      status: (s, n) => {
        if (s === 'online') this.social.watch();
        this.hud.setOnline(s === 'off' ? null : s === 'online' ? `Online · ${n}` : s === 'connecting' ? 'Connecting…' : s === 'denied' ? 'Offline: not let in' : 'Reconnecting…', s === 'online');
        // (turned away by the realm: say so plainly, not only in a line of chat that scrolls by)
        if (s === 'denied') this.hud.banner('Playing offline', "The realm didn't let this character in. The chat says why.", true);
      },
      bossState: (id, cycle, hp) => this.activities.bossState(id, cycle, hp),
      bossDown: (id, cycle, by) => this.activities.bossDown(id, cycle, by, this.save.name),
      eventState: (id, killed, total, wave, left, work, extra, waves) => this.activities.eventState(id, killed, total, wave, left, work, extra, waves),
      eventDone: (id, ok, total, shares, states) => this.activities.eventDone(id, ok, total, shares, this.save.name, states),
      eventRealm: (outs, states) => this.activities.eventRealm(outs, states),
      war: (m) => this.war.message(m),
      project: (m) => this.projects.message(m), chronicle: (m) => this.chronicle.message(m), councils: (m) => this.councils.message(m),
      pvp: (m) => this.bouts.message(m),
      quarrel: (m) => this.quarrel.message(m),
      eventCool: (id, left) => this.activities.eventCool(id, left),
      newerSave: (save) => {
        // Another browser played this character further. Take the server's copy and restart on it.
        this.hud.system('The server has newer progress for this character. Loading it…');
        this.restoring = true;
        writeSave(save, saveKeyFor(this.charId ?? 'main'));
        setTimeout(() => location.reload(), 1200);
      },
    });
    // Closing the tab saves locally and sends the server the final copy (uploads are otherwise throttled).
    window.addEventListener('pagehide', () => { if (this.restoring) return; this.persist(); this.online.save(this.save, true); if (this.mode === 'play') uploadSave(this.save, true); });
    this.world.onChunk = (cx, cz, r) => { this.spawnChunk(cx, cz, r); this.building?.chunkLoaded(cx, cz); this.works?.chunkLoaded(cx, cz); this.hallGone(cx, cz); if (this.homesBook) this.lockCottage(); this.saleBoards(); };
    this.world.onChunkGone = (cx, cz) => this.despawnChunk(cx, cz);
    this.mode = 'title';
    this.applySettings();
    // Keep the loading screen up until the square is built, so the menu never shows half a village.
    // (Come here to cross from the other land: straight back into the character who crossed.)
    try { this.autoEnter = sessionStorage.getItem(ENTER_KEY); sessionStorage.removeItem(ENTER_KEY); } catch { this.autoEnter = null; }
    this.hud.showTitle(this.autoEnter ? 'Coming home…' : 'Raising Hollin Ford…');
    mark('all built');
    this.built = true;
    this.menuPending = true;
  }

  // =================================================================== GameApi
  flag(key: string): unknown { return this.save.flags[key]; }
  setFlag(key: string, value: unknown = true): void {
    // A companion notices the first time you stand on a vista, find a wonder, read a book
    if (value && !this.save.flags[key] && this.companions) {
      if (key.startsWith('vista:')) this.companions.event('vista');
      else if (key.startsWith('found:sc-')) this.companions.event('wonder');
      else if (key.startsWith('book:')) this.companions.event('book');
    }
    this.save.flags[key] = value;
    if (typeof value === 'string' && key !== 'moral') for (const c of CHOICE_DEEDS) if (c.flag === key && c.value === value) this.deed({ id: choiceDeedId(key, value), ...c.deed });
  }
  // =================================================================== Morality (data/morality.ts)
  private moralCache: Moral | null = null;
  /** The character's alignment, traits, regard and people's feelings, worked out from the book of deeds. */
  moral(): Moral { return (this.moralCache ??= derive(readBook(this.save.flags.moral))); }
  /** Write a deed: once per id. Says what changed that a person would notice in themselves, and the companion with you has their say. */
  deed(d: DeedInput): boolean {
    const book = readBook(this.save.flags.moral);
    const p = this.player?.position;
    const comp = this.companions?.active;
    const input: DeedInput = { ...d, where: d.where ?? (p ? (regionAt(p.x, p.z).a as DeedInput['where']) : undefined), who: comp ? [...(d.who ?? []), 'comp:' + comp] : d.who };
    const before = this.moral();
    if (!addDeed(book, input)) return false;
    this.save.flags.moral = book;
    this.moralCache = null;
    const after = this.moral();
    if (after.align !== before.align) {
      const up = after.align > before.align;
      this.hud?.system(`${up ? 'Light' : 'Dark'}: ${up ? '+' : ''}${after.align - before.align} alignment (${after.align}, ${bandName(after.band)})`);
      if (after.band !== before.band) this.hud?.banner(bandName(after.band), up ? 'Your alignment has risen' : 'Your alignment has fallen', false);
    }
    this.companions?.moralDeed(input);
    return true;
  }
  /**
   * A crime that was seen, in the book of deeds: each kind at most once a day in each town, so a spree doesn't count
   * as a lifetime (the owner's brief: only meaningful events move traits). The town and its watch think less of you.
   */
  private crimeDeed(kind: 'beast' | 'assault' | 'guard' | 'theft', town: string): void {
    const day = Math.floor(Date.now() / 86_400_000);
    const w = {
      theft: { a: -3, tr: { greed: 2, honesty: -2 }, rep: { [town]: -4, watch: -2 }, note: 'Caught stealing in ' },
      assault: { a: -5, tr: { cruelty: 3 }, rep: { [town]: -6, watch: -4 }, note: 'Seen attacking someone in ' },
      beast: { a: -2, tr: { cruelty: 2 }, rep: { [town]: -3 }, note: 'Seen hurting the animals in ' },
      guard: { a: -8, tr: { cruelty: 2, courage: 2 }, rep: { [town]: -8, watch: -12 }, note: 'Fought the watch in ' },
    }[kind];
    const name = town[0].toUpperCase() + town.slice(1);
    this.deed({ id: `crime:${kind}:${town}:${day}`, a: w.a, tr: w.tr, rep: w.rep, note: w.note + name + '.', spread: 'witness', fame: kind === 'guard' ? 'fought the watch' : undefined });
  }
  /**
   * What a passer-by says about you: something they've heard you did, if word of it has reached this district (a
   * deed's `fame`, through knows()), or, for a name that's gone round, how they take you. Null when they've heard nothing.
   */
  gossipAt(pos: THREE.Vector3): string | null {
    // (now and then it's what the shops have run out of: data/trade.ts)
    const news = Math.random() < 0.15 ? this.chronicle.street() : Math.random() < 0.18 ? this.councils.street(regionAt(pos.x, pos.z).a) : null; if (news) return news;
    const w = Math.random() < 0.3 ? wantsIn(regionAt(pos.x, pos.z).a, realmNow() / 1000)[0] : null;
    return w ? (Math.random() < 0.5 ? `There’s no ${w.what} to be had. ${w.why}.` : `They’ll pay anything for ${w.what} just now. A third over, anyway.`) : this.gossip(pos);
  }
  private countryAt: Map<string, { x: number; z: number }> | null = null;
  /** How far off a country is from somewhere, along the road word would come by. */
  private farFrom(x: number, z: number): (r: RegionId) => number {
    const here = regionAt(x, z).a;
    const at = (this.countryAt ??= new Map(places().filter((q) => q.kind === 'region').map((q) => [q.id, q])));
    return (r) => { if (r === here) return 0; const p = at.get('region:' + r); return p ? Math.max(0, Math.hypot(p.x - x, p.z - z) - 300) : 99_999; };
  }
  /** The latest thing people tell of you that's reached this person by now, and which of their family told them (data/lives.ts). */
  private heardBy(id: string): { deed: Deed; from: string | null } | null {
    const book = readBook(this.save.flags.moral), n = this.npcs.find((o) => o.def.id === id);
    if (!n || !book.deeds.some((d) => d.fame)) return null;
    const home = n.def.schedule[0].at, region = (i: string) => { const o = this.npcs.find((q) => q.def.id === i)?.def.schedule[0].at; return o ? (regionAt(o[0], o[1]).a as RegionId) : undefined; };
    const me = { id, region: regionAt(home[0], home[1]).a as RegionId, kin: tiesOf(id).filter((t) => t.kind === 'kin').map((t) => ({ id: t.id, region: region(t.id) })) }, far = this.farFrom(home[0], home[1]), now = Date.now();
    for (let i = book.deeds.length - 1; i >= 0; i--) { const d = book.deeds[i], got = d.fame ? reached(me, d, far, now) : null; if (got) return { deed: d, from: got.from }; }
    return null;
  }
  /** Words kept over somebody's head, whichever way you turn. */
  private placeSaid(el: HTMLElement, at: THREE.Vector3, lift: number): void {
    const fwd = this.camera.getWorldDirection(tmpV2);
    tmpV.set(at.x, at.y + lift, at.z);
    const behind = (tmpV.x - this.camera.position.x) * fwd.x + (tmpV.y - this.camera.position.y) * fwd.y + (tmpV.z - this.camera.position.z) * fwd.z < 0.5;
    const v = tmpV.project(this.camera);
    el.style.display = behind || v.z > 1 ? 'none' : '';
    el.style.left = (v.x * 0.5 + 0.5) * window.innerWidth + 'px';
    el.style.top = (-v.y * 0.5 + 0.5) * window.innerHeight + 'px';
  }
  private gossip(pos: THREE.Vector3): string | null {
    const book = readBook(this.save.flags.moral);
    if (!book.deeds.length) return null;
    const region = regionAt(pos.x, pos.z).a as DeedInput['where'];
    const far = this.farFrom(pos.x, pos.z), heard = book.deeds.filter((d) => reached({ id: 'townsfolk', region }, d, far)).reverse();
    const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
    if (heard.length) {
      const d = pick(heard.slice(0, 4));
      return (d.a ?? 0) >= 0
        ? pick([`That's the one who ${d.fame}.`, `Is that them? The one who ${d.fame}?`, `My cousin says that one ${d.fame}. Didn't believe her.`, `Good day to you. You're the one who ${d.fame}, aren't you?`])
        : pick([`Don't look. That's the one who ${d.fame}.`, `Keep walking. They ${d.fame}, my sister says.`, `Mind your purse. That one ${d.fame}.`, `I heard they ${d.fame}. Brazen, walking about.`]);
    }
    const band = this.moral().band;
    if (band === 'heroic') return pick(['Is that...? It is.', 'Mam, look! No, don\'t point.', 'Good day to you. And thank you, for all of it.']);
    if (band === 'evil') return pick(['Don\'t catch their eye.', 'Get inside, the both of you.', 'Not here. Please, not here.']);
    return null;
  }
  /** Old saves: the quest choices made before the book existed, written in once. */
  private bookFromChoices(): void {
    for (const c of CHOICE_DEEDS) if (this.save.flags[c.flag] === c.value) {
      const book = readBook(this.save.flags.moral);
      if (addDeed(book, { id: choiceDeedId(c.flag, c.value), ...c.deed }, 0)) { this.save.flags.moral = book; this.moralCache = null; }
    }
  }
  stage(q: string): string | undefined { return this.save.quests[q]; }
  questsDone(): number { return Object.values(this.save.quests).filter((v) => v === 'done').length; }
  setStage(q: string, s: string): void {
    const prev = this.save.quests[q];
    if (prev === s) return;
    this.save.quests[q] = s;
    if (s === 'done') { this.dailies?.bump('quest'); this.guildPart('quests'); }
    const def = QUESTS[q];
    if (s === 'done' && def?.story) {
      this.audio.sting('chapter');
      this.hud.banner(`Chapter ${ROMAN[def.story.chapter]} complete`, def.story.title, true);
      this.sfx('quest');
      // The next chapter opens a moment later, on the game clock (browser timers stall in background tabs).
      if (def.next && !this.stage(def.next[0])) this.chapterQueue.push({ q: def.next[0], s: def.next[1], t: 2.6 });
    } else if (s === 'done') {
      this.hud.banner(def.secret ? 'Secret found' : 'Quest complete', def.name, true);
      this.sfx('quest');
      this.companions?.event('quest');
      if (this.companions?.active) this.companions.addXp(this.companions.active, COMP_XP.quest);
    } else if (def.secret && !prev) {
      // Found, not offered (data/quests.ts secret): no banner, only a line, and the journal keeps your notes
      this.hud.system(`Something to look into: ${def.name}. (In your journal.)`);
      this.sfx('pickup');
    } else if (def.secret) {
      this.sfx('pickup');
    } else if (!prev && def.story) {
      this.hud.chapterCard(`${def.story.act ?? 'The Charter\'s Debt'} · Chapter ${ROMAN[def.story.chapter]}`, def.story.title);
      this.sfx('levelUp');
    } else if (!prev) {
      this.hud.banner('New quest', def.name, true);
      this.sfx('quest');
    } else {
      this.hud.system(`${def.name}: updated`);
      this.sfx('pickup');
    }
    if (s === 'done' && !this.flag('qxp:' + q)) {
      // A finished quest is worth so many kills at your level (data/pacing.ts), once
      this.setFlag('qxp:' + q, 1);
      const xp = Math.round(killXp(this.level('melee')) * (def.story ? QUEST_KILLS.story : QUEST_KILLS[def.depth ?? 'quest']));
      this.addXp('melee', xp);
      this.hud.system(`${def.name}: +${xp.toLocaleString()} XP`);
    }
    if (s === 'done') {
      const reg = def.region && def.region in REGION_INFO ? (def.region as RegionId) : regionAt(this.player.position.x, this.player.position.z).a;
      this.gainStanding(reg, def.story ? GAINS.story : GAINS[def.depth ?? 'quest']);
    }
    this.hud.setJournalAlert(true);
    this.persist();
  }

  // =================================================================== Standing (data/standing.ts)
  /** Standing in a region goes up; a new rank is announced. */
  gainStanding(region: RegionId, n: number): void {
    if (!REGION_INFO[region] || n <= 0) return;
    const k = 'rep:' + region, before = Number(this.flag(k) ?? 0), after = before + n;
    this.setFlag(k, after);
    const a = rankFor(before), b = rankFor(after);
    if (b.i > a.i) {
      this.hud.banner(`${b.rank.name} in ${REGION_INFO[region].name}`, b.rank.off ? `Its traders sell to you for ${Math.round(b.rank.off * 100)}% less` : 'People there know your name now', true);
      this.sfx('levelUp', 0.6);
      const cape = REGION_CAPE[region];
      if (cape && b.next === null) this.unlockCape(cape);
    }
  }
  /** Add a cloak design to the wardrobe for good (data/capes.ts). */
  private unlockCape(id: CapeDesign): void {
    const d = CAPE_DESIGNS[id];
    if (!d || this.flag('capeD:' + id)) return;
    this.setFlag('capeD:' + id, 1);
    this.hud.banner(d.name, 'Added to your wardrobe', true);
    this.hud.system(`${d.name} is in your wardrobe now: pick it under Cloak with Change look, on the character screen. It is worked in your trim colour.`);
    this.sfx('discover');
  }
  /** What the shops of a region take off for you. */
  /** What a merchant adds for who you are (data/morality.ts): their town's regard for you, and a Bad or Evil name where it's known. */
  private moralMarkup(region: RegionId): number {
    const m = this.moral();
    const towns = GROUPS.filter((g) => g.kind === 'town' && g.region === region && g.id in m.regard).map((g) => m.regard[g.id]);
    const regard = towns.length ? Math.min(...towns) : 0;
    const byRegard = regard <= -60 ? 0.15 : regard <= -25 ? 0.08 : regard >= 60 ? -0.05 : regard >= 25 ? -0.03 : 0;
    const known = readBook(this.save.flags.moral).deeds.some((d) => d.where === region && (d.a ?? 0) < 0 && d.spread && d.spread !== 'self');
    const byName = known ? ({ bad: 0.05, evil: 0.1 } as Record<string, number>)[m.band] ?? 0 : 0;
    return byRegard + byName;
  }
  private standingOff(region: RegionId): number { return rankFor(Number(this.flag('rep:' + region) ?? 0)).rank.off + (Number(this.flag('thanks:' + region) ?? 0) > Date.now() ? THANKS_OFF : 0); }
  /** The journal's Standing page. */
  /** The Character page (journal): alignment and its band, traits as words, regard with the groups you're known to, the people who feel strongly, the major decisions and the record. */
  characterView() {
    const m = this.moral(), book = readBook(this.save.flags.moral), band = BANDS.find((b) => b.id === m.band)!;
    const nameOf = (id: string) => id.startsWith('comp:') ? COMPANIONS[id.slice(5) as CompanionId]?.name : (NPCS.find((n) => n.id === id)?.name ?? this.npcs.find((n) => n.def.id === id)?.def.name);
    const feelWord = (v: number) => (v >= 60 ? 'Devoted to you' : v >= 25 ? 'Fond of you' : v > -25 ? 'Warm' : v > -60 ? 'Bitter' : 'Hates you');
    return {
      align: m.align, band: band.name, blurb: band.blurb,
      traits: TRAITS.map((t) => ({ name: TRAIT_NAMES[t], word: traitWord(t, m.traits[t]) })),
      regard: GROUPS.filter((g) => g.id in m.regard).map((g) => ({ name: g.name, kind: g.kind, word: regardWord(m.regard[g.id]), value: m.regard[g.id] })),
      // Nobody who has died since is on the list
      people: Object.entries(m.feel).filter(([id, v]) => Math.abs(v) >= 15 && !(id === 'joan' && this.flag('lastWord'))).map(([id, v]) => ({ name: nameOf(id) ?? '', word: v > 0 ? feelWord(v) : feelWord(v), value: v })).filter((p) => p.name).sort((a, b) => Math.abs(b.value) - Math.abs(a.value)).slice(0, 10),
      decisions: book.deeds.filter((d) => d.major && d.note).map((d) => d.note!).reverse(),
      history: book.deeds.filter((d) => d.note && !d.major).map((d) => d.note!).reverse().slice(0, 12),
    };
  }
  /**
   * The People page (journal): everybody you've stopped and talked to, by where they live: how they take you, who they
   * belong to, and what they've heard about you. Somebody who stands in several places over the story is one person.
   */
  mannersView() { return this.manners.view(); }
  /** People who've got to know you, by being talked to on different days (data/regulars.ts). */
  private regulars(): Map<string, Regular> { return (this.regularsCache ??= readRegulars(this.flag('kn'))); }
  private regularsCache: Map<string, Regular> | null = null;
  /** How many people who live in a land count you as a friend. */
  private friendsIn(land: RegionId): number { let k = 0; for (const [id, r] of this.regulars()) { if (knownAt(r.days) < 3) continue; const d = NPCS.find((n) => n.id === id)?.schedule[0].at; if (d && regionAt(d[0], d[1]).a === land) k++; } return k; }
  knownBy(id: string): Known { return knownAt(this.regulars().get(id)?.days ?? 0); }
  private hailFrom(id: string): string | null {
    const mine = this.boughtSay(id); if (mine) return mine;
    const due = sayDue(this, id); if (due) return due === 'ask' ? 'There’s my partner! Have you a minute? It’s not bad. It’s not good.' : 'Partner! Come here. You’ll want to hear how that went.';
    const k = this.knownBy(id), w = this.flag('title'), title = w ? FEATS.find((f) => f.id === w)?.title : null, one = (a: readonly string[]) => a[Math.floor(Math.random() * a.length)];
    if (title && Math.random() < (k ? 0.25 : 0.4)) return one(TITLED).replace('{called}', called(this.save.name, title));
    return k ? one(HAIL[k]).replaceAll('{name}', this.save.name) : null;
  }
  private spokeTo(npc: Npc): void {
    if (npc.def.aboard || npc.stage || this.isStoryScene(npc.id)) return;
    const m = this.regulars(), today = Math.floor(realmNow() / 60000 / DAY_MINUTES), r = m.get(npc.id) ?? { days: 0, last: 0, gave: 0 }; if (r.last === today) return;
    const was = knownAt(r.days); r.days++; r.last = today; m.set(npc.id, r); const now = knownAt(r.days), who = npc.def.name;
    if (now > was && now === 2) this.hud.system(`${who} knows your name now.`);
    if (now > was && now === 3) { this.bump('friends'); this.hud.system(`${who} counts you as a friend.${Object.values(SHOPS).some((s) => s.owner === npc.id) ? ' You’ll pay a bit less at their counter.' : ''}`); }
    if (now === 3 && today - r.gave >= PRESENT_EVERY && Number(this.flag('knGave') ?? 0) !== today && (this.moral().feel[npc.id] ?? 0) > -10) {
      const [x, z] = npc.def.schedule[0].at, item = presentFrom(regionAt(x, z).a, today + npc.id.length);
      if (this.give(item, 1)) { r.gave = today; this.setFlag('knGave', today); const say = PUT_BY[(today + npc.id.length) % PUT_BY.length]; this.hud.system(say.replace('{who}', who).replace('{what}', ITEMS[item].name.charAt(0).toLowerCase() + ITEMS[item].name.slice(1))); }
    }
    this.setFlag('kn', writeRegulars(m));
    this.mention(npc);
  }
  /** It's raining on you, and you're out in it. */
  private get wetOut(): boolean { const w = this.world.sky.weather; return !w.snow && w.precip > 0.2 && !this.world.sky.underground; }
  /** It's raining here or has in the last quarter of an hour (data/reasons.ts). */
  private get rained(): boolean { const p = this.player.position; return holds({ sky: 'rain' }, '', { region: regionAt(p.x, p.z).a, hour: this.world.sky.hour, now: realmNow() / 1000, flag: () => 0 }); }
  /** How far anything sees in this: four fifths in thick mist, heavy rain or a blizzard. Nothing changes indoors or underground. */
  private get murk(): number { const w = this.world.sky.weather; return !this.world.sky.underground && !this.rig.indoor && (w.mist > 0.5 || w.precip > 0.6) ? 0.78 : 1; }
  // ---- What people have told you about places you've not been to (data/hearsay.ts)
  private get heardOf(): Heard[] { return readHeard(this.flag('hs')); }
  /** Somebody you've stopped to talk to mentions somewhere near, or something you'd see in the right weather. */
  private mention(npc: Npc): void {
    const l = this.heardOf, been = this.save.discovered, today = this.tradeDay; if (Math.random() > TELLS[this.knownBy(npc.id)]) return;
    const at = npc.pos, r = regionAt(at.x, at.z).a, first = npc.def.name.split(' ')[0], has = (id: string) => l.some((h) => h.id === id);
    const sky = SKY_SCENES.find((s) => s.region === r && !this.flag('sky:' + s.id) && !has('sky:' + s.id));
    if (sky && Math.random() < 0.3) { l.push({ id: 'sky:' + sky.id, who: npc.def.name }); this.hud.system(`${first}: “${sky.hint}”`); this.setFlag('hs', writeHeard(l)); return; }
    if (l.filter((h) => !h.id.startsWith('sky:') && !been.includes(h.id)).length >= HOLD) return;
    const can = places().filter((p) => talkedOf(p) && !MAP_TOWNS.has(p.id) && !been.includes(p.id) && !has(p.id) && Math.hypot(p.x - at.x, p.z - at.z) < EARSHOT && Math.hypot(p.x - at.x, p.z - at.z) > p.r + 40 && !inOwnerHome(p.x, p.z)).sort((a, b) => Math.hypot(a.x - at.x, a.z - at.z) - Math.hypot(b.x - at.x, b.z - at.z)).slice(0, 6);
    if (!can.length) return;
    const p = can[Math.floor(Math.random() * can.length)]; l.push({ id: p.id, who: npc.def.name }); this.setFlag('hs', writeHeard(l));
    this.hud.system(`${first}: “${tellOf(p, p.x - at.x, p.z - at.z, today + npc.id.length * 3 + p.name.length * 7)}” It’s on your map.`);
  }
  /** You've got to somewhere you'd been told about. */
  private toldAbout(id: string): void {
    const h = this.heardOf.find((q) => q.id === id); if (!h) return; this.bump('heardFound'); this.addXp('melee', 40 + this.level('melee') * 4);
    setTimeout(() => this.hud.system(TRUE_ENOUGH[id.length % TRUE_ENOUGH.length].replaceAll('{who}', h.who)), 2200);
  }
  /** The Hearsay page (journal, Atlas). */
  hearsayView() {
    const l = this.heardOf, all = places(), been = this.save.discovered;
    const to = l.filter((h) => !h.id.startsWith('sky:') && !been.includes(h.id)).flatMap((h) => { const p = all.find((q) => q.id === h.id); return p ? [{ id: p.id, name: p.name, land: REGION_INFO[regionAt(p.x, p.z).a].name, who: h.who, away: Math.hypot(p.x - this.player.position.x, p.z - this.player.position.z) }] : []; }).reverse();
    const sky = SKY_SCENES.flatMap((s) => { const n = this.skyScenes.seen(s.id), h = l.find((q) => q.id === 'sky:' + s.id); return n || h ? [{ name: n ? s.name : s.hint, seen: n, word: s.word, land: REGION_INFO[s.region].name, who: h?.who ?? '', text: n ? s.read[n > 1 ? 1 : 0] : '' }] : []; });
    return { to, sky, scenes: SKY_SCENES.length, found: Number(this.flag('n:heardFound') ?? 0) };
  }
  private get hooping(): boolean { return !!this.hoopsT?.running; }
  peopleView() {
    const met = this.flag('met'), ids = Array.isArray(met) ? met as string[] : [], m = this.moral(), by = new Map<string, Npc>();
    for (const id of ids) { const n = this.npcs.find((o) => o.def.id === id); if (!n || n.def.aboard) continue; const had = by.get(n.def.name); if (!had || n.def.id === (had.def.like ?? '')) by.set(n.def.name, n); }
    const signedOut = this.signedOut, towns = places().filter((p) => p.kind === 'place' && p.r > 0), name = (id: string) => this.npcs.find((o) => o.def.id === id)?.def.name;
    const out = new Map<string, { name: string; title: string; mood: string; ties: string; heard: string; has: string; news: string; x: number; z: number }[]>();
    for (const n of by.values()) {
      const [x, z] = n.def.schedule[0].at, v = m.feel[n.def.id] ?? 0, got = this.heardBy(n.def.id);
      const t = towns.filter((p) => Math.hypot(p.x - x, p.z - z) < p.r + 12).sort((a, b) => b.r - a.r)[0], where = t?.name ?? REGION_INFO[regionAt(x, z).a].name;
      const from = got?.from ? tiesOf(n.def.id).find((k) => k.id === got.from) : null;
      (out.get(where) ?? out.set(where, []).get(where)!).push({
        name: n.def.name, title: n.def.title, x, z, mood: v >= 60 ? 'Devoted to you' : v >= 25 ? 'Fond of you' : v >= 10 ? 'Warm' : v <= -60 ? 'Hates you' : v <= -25 ? 'Bitter' : v <= -10 ? 'Cool' : KNOWN_WORD[this.knownBy(n.def.id)],
        ties: tiesOf(n.def.id).map((k) => `${name(k.id) ?? ''}, ${k.word}`).filter((k) => !k.startsWith(',')).join('; '),
        has: ((s) => (s ? `Has one of yours: ${/^[aeiou]/i.test(ITEMS[s.item]?.name ?? '') ? 'an' : 'a'} ${(ITEMS[s.item]?.name ?? 'thing').toLowerCase()}.` : ''))(signedOut.find((s) => s.who === n.def.id && s.told)),
        heard: got && from ? `${name(from.id)} wrote that you ${got.deed.fame}.` : '', news: got?.deed.fame ?? '',
      });
    }
    return { total: by.size, heard: Array.isArray(this.flag('heard')) ? (this.flag('heard') as string[]).length : 0, talks: EXCHANGES.length, towns: [...out.entries()].map(([town, people]) => ({ town, news: people.find((p) => p.news && !p.heard)?.news ?? '', people: people.sort((a, b) => a.name.localeCompare(b.name)) })).sort((a, b) => b.people.length - a.people.length) };
  }
  standingView() {
    return (Object.keys(REGION_INFO) as RegionId[]).map((r) => {
      const points = Number(this.flag('rep:' + r) ?? 0), x = rankFor(points);
      return { id: r, name: REGION_INFO[r].name, points, rank: x.rank.name, off: x.rank.off, from: x.rank.at, next: x.next ? { name: x.next.name, at: x.next.at, off: x.next.off } : null };
    });
  }
  // ---------------------------------------------------------------- Loot like an MMO's (game/LootRolls.ts)
  private lootRollsT: LootRolls | null = null;
  private get lootRolls(): LootRolls {
    return (this.lootRollsT ??= new LootRolls({
      myId: () => this.online.myId, myName: () => this.accountName() ?? this.save.name,
      mates: () => { const g = this.social.group, p = this.player.position; return g ? g.members.filter((m) => m.id !== this.online.myId && Math.hypot(m.x - p.x, m.z - p.z) < 60).map((m) => ({ id: m.id, name: m.name })) : []; },
      send: (to, data) => this.online.table(to, data),
      give: (item) => { this.give(item, 1); },
      canWear: (item) => this.canWear(item),
      system: (t) => this.hud.system(t),
      sound: (n) => this.sfx(n),
    }));
  }
  /** Pieces bound to you (by their full id): they can't be traded, mailed or sold on the Exchange. */
  isBound(item: string): boolean { const b = this.flag('bound'); return Array.isArray(b) && b.includes(item); }
  private bind(item: string): void { if (this.isBound(item)) return; const b = this.flag('bound'); this.setFlag('bound', [...(Array.isArray(b) ? b : []), item].slice(-400)); }
  /** Refused, with a word, if it's bound. */
  private boundNo(item: string): boolean { if (!this.isBound(item)) return false; this.hud.system(`${ITEMS[item]?.name ?? item} is bound to you: it can't be traded, mailed or sold on the Exchange.`); this.sfx('fail'); return true; }
  /** A drop from a kill: a good piece sends up a beam where it fell. It's yours: everyone in a group gets their own. */
  private dropLoot(item: string, at: THREE.Vector3): void {
    const d = ITEMS[item];
    if (goodDrop(d)) this.lootBeam(at, d!.rarity);
    if (d?.weapon || d?.armor || d?.jewel || (d && offhandObject(item))) this.lootFly(item, at, goodDrop(d) ? d.rarity : null);
    // Personal loot, as Guild Wars 2 and ESO do it (owner 2026-12-03: "we dont need the need pass greed"): everyone near a
    // kill gets their own drops, so there's nothing to roll for. (LootRolls.ts still answers a roll another player's older
    // client opens.)
    this.give(item, 1);
    // (and now and then the glass to look it over with)
    if (d?.unid && Math.random() < 0.3) this.give('loupe', 1);
  }
  private beams: { m: THREE.Mesh; t: number }[] = [];
  private lootBeam(at: THREE.Vector3, rarity: string): void {
    const col = rarity === 'legendary' ? '#ffb040' : rarity === 'epic' ? '#c070ff' : '#60a8ff';
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.4, 14, 10, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    m.position.set(at.x, at.y + 7, at.z);
    this.scene.add(m);
    this.beams.push({ m, t: 0 });
  }
  /**
   * A weapon a foe drops, seen (owner 2026-11-27, the crawler kit's "the same model lies on the floor"): the weapon
   * itself, as it's drawn in a hand, jumps up out of the body, turns over in the air and arcs into yours, with a spark of
   * its rarity's colour as you catch it. (Loot still goes straight to the pack: this is the sight of it coming.)
   */
  private flying: { m: THREE.Object3D; from: THREE.Vector3; t: number; spin: number; col: string | null }[] = [];
  private lootFly(item: string, at: THREE.Vector3, rarity: string | null): void {
    if (this.flying.length > 6) return;
    // a weapon as the hand holds it, a shield or a lamp or a book as the off hand does; a piece of armour or a ring as its
    // own painted picture, turning in the air the same way (owner 2026-11-27,
    // the crawler kit: gear seen as itself when it drops)
    let mesh: THREE.Object3D | null = ITEMS[item]?.weapon ? heldObject(item).mesh : offhandObject(item);
    if (!mesh) {
      // (its flat painted icon: the studio one is drawn on a mannequin, and a helm would fly up as a head)
      const ic = ITEMS[item]!.icon;
      const tex = new THREE.TextureLoader().load(shapeIcon(ic.shape, ic.a, ic.b));
      tex.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
      sp.scale.setScalar(0.9);
      mesh = sp;
    }
    mesh.position.copy(at).setY(at.y + 0.8);
    this.scene.add(mesh);
    const col = rarity === 'legendary' ? '#ffb040' : rarity === 'epic' ? '#c070ff' : rarity ? '#60a8ff' : null;
    this.flying.push({ m: mesh, from: mesh.position.clone(), t: 0, spin: (Math.random() < 0.5 ? -1 : 1) * (7 + Math.random() * 3), col });
  }
  private flyTick(dt: number): void {
    const P = this.player.position;
    for (const f of this.flying) {
      f.t += dt;
      const up = Math.min(1, f.t / 0.45), k = Math.max(0, Math.min(1, (f.t - 0.45) / 0.45));
      // up out of the body, turning; then in an arc to your hands, quicker as it comes, smaller at the last
      const hand = tmpV2.set(P.x, P.y + 1.1, P.z);
      f.m.position.set(f.from.x + (hand.x - f.from.x) * k * k, f.from.y + Math.sin(up * Math.PI * 0.5) * 1.4 * (1 - k) + (hand.y - f.from.y) * k * k + Math.sin(k * Math.PI) * 0.8, f.from.z + (hand.z - f.from.z) * k * k);
      f.m.rotation.set(f.t * f.spin * 0.6, f.t * f.spin, 0);
      f.m.scale.setScalar(1 - k * k * 0.6);
      if (f.t >= 0.9 && f.col) this.particles.burst(tmpV.copy(hand), f.col, 10);
    }
    for (const f of this.flying.filter((x) => x.t >= 0.9)) { this.scene.remove(f.m); if (f.m instanceof THREE.Sprite) { f.m.material.map?.dispose(); f.m.material.dispose(); } }
    this.flying = this.flying.filter((x) => x.t < 0.9);
  }
  /**
   * What a blast leaves where it comes down (owner 2026-11-27: the voxel-destruction kit, "destruction maybe for combat"):
   * earth thrown up, a scorch on the ground that fades over half a minute, and if the blast was fire, the circle burning
   * a few seconds with smoke off it. Only the sight of it: the blow is the blow it always was.
   */
  private scorches: { m: THREE.Mesh; t: number; flames: THREE.Mesh[]; burn: number; at: THREE.Vector3; smoke: number }[] = [];
  private static readonly SCORCH_GEO = new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2);
  private static readonly FLAME_GEO = new THREE.BoxGeometry(0.28, 0.6, 0.28);
  private static readonly FLAME_MATS = ['#ff6a1a', '#ffa030', '#ffd060'].map((c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }));
  private blastMark(at: THREE.Vector3, r: number, from: Enemy): void {
    if (at.distanceTo(this.player.position) > 70) return;
    const V = this.world.voxels, gy = V.groundBelow(at.x, at.y + 2, at.z);
    if (V.isWater(at.x, gy + 0.1, at.z)) { this.particles.splash(tmpV.set(at.x, gy, at.z), 12); return; }
    const fire = foeElement(from.def.type) === 'fire';
    this.particles.debris(tmpV.set(at.x, gy + 0.2, at.z), fire ? ['#3a2a1e', '#5a4632', '#2a2420'] : ['#5a4632', '#7a6a4a', '#4a3e30'], 8 + Math.round(r * 2), 4 + r);
    this.particles.dust(tmpV.set(at.x, gy + 0.1, at.z), 6);
    if (this.scorches.length >= 18) { const old = this.scorches.shift()!; this.scene.remove(old.m); for (const f of old.flames) this.scene.remove(f); }
    const m = new THREE.Mesh(Game.SCORCH_GEO, new THREE.MeshBasicMaterial({ color: fire ? '#140c08' : '#2a2018', transparent: true, opacity: 0.6, depthWrite: false }));
    m.position.set(at.x, gy + 0.03 + Math.random() * 0.01, at.z); m.scale.setScalar(r * 0.85); m.rotation.y = Math.random() * 6;
    this.scene.add(m);
    const flames: THREE.Mesh[] = [];
    if (fire) for (let i = 0; i < 3 + Math.round(r); i++) {
      const a = Math.random() * Math.PI * 2, d = Math.random() * r * 0.7, f = new THREE.Mesh(Game.FLAME_GEO, Game.FLAME_MATS[i % 3]);
      const fx = at.x + Math.cos(a) * d, fz = at.z + Math.sin(a) * d;
      f.position.set(fx, V.groundBelow(fx, gy + 2, fz) + 0.3, fz);
      this.scene.add(f); flames.push(f);
    }
    this.scorches.push({ m, t: 0, flames, burn: fire ? 3 + Math.random() * 2 : 0, at: at.clone().setY(gy), smoke: 0 });
  }
  private scorchTick(dt: number): void {
    for (const s of this.scorches) {
      s.t += dt;
      (s.m.material as THREE.MeshBasicMaterial).opacity = 0.6 * Math.max(0, 1 - Math.max(0, s.t - 20) / 10);
      if (s.flames.length) {
        if (s.t > s.burn) { for (const f of s.flames) this.scene.remove(f); s.flames = []; continue; }
        s.flames.forEach((f, i) => { f.scale.y = 0.6 + 0.7 * Math.abs(Math.sin(s.t * (9 + i * 2) + i)); });
        if ((s.smoke -= dt) <= 0) { s.smoke = 0.35; this.particles.smoke(tmpV.copy(s.at).setY(s.at.y + 0.8), this.world.sky.night); }
      }
    }
    for (const s of this.scorches.filter((x) => x.t > 30)) { this.scene.remove(s.m); (s.m.material as THREE.Material).dispose(); }
    this.scorches = this.scorches.filter((x) => x.t <= 30);
  }
  private beamsTick(dt: number): void {
    this.flyTick(dt);
    this.scorchTick(dt);
    for (const b of this.beams) {
      b.t += dt;
      (b.m.material as THREE.MeshBasicMaterial).opacity = 0.55 * Math.min(1, b.t * 4) * Math.max(0, 1 - Math.max(0, b.t - 3) / 1.5);
      b.m.scale.set(1 + Math.sin(b.t * 6) * 0.08, 1, 1 + Math.sin(b.t * 6) * 0.08);
    }
    for (const b of this.beams.filter((x) => x.t > 4.5)) { this.scene.remove(b.m); b.m.geometry.dispose(); (b.m.material as THREE.Material).dispose(); }
    this.beams = this.beams.filter((x) => x.t <= 4.5);
  }
  // ---------------------------------------------------------------- Sneaking, looting and stealing (game/Thievery.ts)
  /** Sneaking (Left Ctrl toggles it): slower, crouched, seen from half as far, and a pocket can be picked from behind. */
  sneaking = false;
  private thiefT: Thievery | null = null;
  private get thief(): Thievery {
    return (this.thiefT ??= new Thievery({
      props: () => [...this.world.sites.flatMap((s) => s.props as { t: string; item?: string; x: number; y: number; z: number }[]), ...this.world.structures.furn],
      player: () => this.player.position, facing: () => this.player.facing, sneaking: () => this.sneaking,
      night: () => { const h = this.world.sky.hour ?? 12; return h >= 21 || h < 5; },
      watched: () => (({ bad: 1.15, evil: 1.3 } as Record<string, number>)[this.moral().band] ?? 1) * this.murk,
      people: () => this.npcs.filter((n) => n.placed !== false && n.shown).map((n) => ({ id: n.def.id, name: n.def.name, pos: n.pos, yaw: n.model.root.rotation.y })),
      witnesses: (at, r) => this.crowd.near(at, r) + this.npcs.filter((n) => n.placed !== false && n.shown && n.pos.distanceTo(at) < r).length,
      crime: (at, price, what) => { this.chronicle.tale('stole'); return this.justice.crime('theft', at, what, undefined, price); },
      lockpick: () => this.hud.lockpick('a strongbox lock', 3, 0.22, 1.1, () => this.inv.count('lockpick'), () => { this.inv.remove('lockpick', 1); this.sfx('pickSnap' as Sfx); }),
      count: (it) => this.inv.count(it), give: (it, n) => this.give(it, n ?? 1), addMarks: (n) => this.addMarks(n), level: () => this.level('melee'),
      flag: (k) => this.flag(k), setFlag: (k, v) => this.setFlag(k, v), system: (t) => this.hud.system(t),
      say: (at, t) => this.floatAt(at, 2.3, t, 'chatter'), sfx: (n) => this.sfx(n), bump: (k) => this.bump(k),
    }));
  }
  /** Everything asked after while the quests are being read (the bank leaves those in your pack). */
  private counted: Set<string> | null = null;
  count(item: string): number { this.counted?.add(item); return this.inv.count(item); }
  has(item: string, n = 1): boolean { return this.inv.count(item) >= n; }
  give(item: string, n = 1): boolean {
    const ok = this.inv.add(item, n);
    if (ok) {
      const d = ITEMS[item];
      // (a rare piece or better rings out as it comes)
      this.hud.loot(item, n); this.sfx((d.weapon || d.armor) && (d.rarity === 'rare' || d.rarity === 'epic' || d.rarity === 'legendary') ? 'discover' : 'pickup');
      if (d.weapon || d.armor) this.setFlag('found:' + lookBase(item)); // the armoury remembers every piece, and its look (data/looks.ts)
      if (bindRule(d) === 'pickup') this.bind(item);
    } else if (ITEMS[item]) {
      // A full pack loses nothing: it goes ahead by Charter Post, to be collected at any post box
      this.toParcel(item, n);
      this.hud.refresh('inv');
      return true;
    }
    this.hud.refresh('inv');
    return ok;
  }

  /** What wouldn't fit in the pack, held at the Charter Post until it's collected at any post box. */
  private get parcel(): { id: string; n: number }[] { return (this.save.flags.parcel as { id: string; n: number }[] | undefined) ?? []; }
  private toParcel(item: string, n: number): void {
    const p = this.parcel.map((x) => ({ ...x }));
    const same = ITEMS[item]?.stack ? p.find((x) => x.id === item) : undefined;
    if (same) same.n += n; else p.push({ id: item, n });
    this.setFlag('parcel', p);
    this.persist();
    this.hud.system(`Your pack is full, so ${ITEMS[item].name}${n > 1 ? ` ×${n}` : ''} has gone ahead by Charter Post. Collect it at any post box.`);
    this.sfx('click');
  }
  /** The parcel's window at a post box: every piece in it, to take one by one or all that fits. */
  private openParcel(): void {
    const rows = this.parcel.filter((st) => ITEMS[st.id]).map((st, i) => ({
      id: st.id, name: ITEMS[st.id].name, n: st.n, fits: this.inv.canAdd(st.id, ITEMS[st.id].stack ? st.n : 1),
      take: () => this.takeFromParcel(i),
    }));
    this.hud.parcelWindow(rows, () => { this.collectParcel(); this.openParcel(); });
    this.sfx('open');
  }
  /** One line of the parcel into the pack: the whole stack, or as many of a kind that doesn't stack as there's room for. */
  private takeFromParcel(i: number): void {
    const p = this.parcel.filter((st) => ITEMS[st.id]).map((x) => ({ ...x }));
    const st = p[i];
    if (!st) return;
    let k = 0;
    if (ITEMS[st.id].stack) { if (this.inv.canAdd(st.id, st.n)) { this.inv.add(st.id, st.n); k = st.n; } }
    else while (k < st.n && this.inv.canAdd(st.id, 1)) { this.inv.add(st.id, 1); k++; }
    if (!k) { this.hud.system('No room in your pack for that. Make some room first.'); return; }
    st.n -= k;
    const left = p.filter((x) => x.n > 0);
    if (left.length) this.setFlag('parcel', left); else delete this.save.flags.parcel;
    this.persist();
    this.hud.refresh('inv');
    this.sfx('pickup');
    this.openParcel();
  }
  /** Take what will fit out of the parcel. */
  private collectParcel(): void {
    const left: { id: string; n: number }[] = [];
    let got = 0;
    for (const st of this.parcel) {
      if (!ITEMS[st.id]) continue;
      if (ITEMS[st.id].stack) { if (this.inv.canAdd(st.id, st.n)) { this.inv.add(st.id, st.n); got += st.n; } else left.push(st); continue; }
      let k = st.n;
      while (k > 0 && this.inv.canAdd(st.id, 1)) { this.inv.add(st.id, 1); k--; got++; }
      if (k > 0) left.push({ id: st.id, n: k });
    }
    if (left.length) this.setFlag('parcel', left); else delete this.save.flags.parcel;
    this.persist();
    this.hud.refresh('inv');
    if (got) this.sfx('pickup');
    this.hud.system(left.length ? `You take what fits. ${left.reduce((a, x) => a + x.n, 0)} still waiting: make some room and come back.` : got ? 'Your parcel, all of it.' : 'Nothing will fit. Make some room first.');
  }
  take(item: string, n = 1): boolean {
    const ok = this.inv.remove(item, n);
    this.hud.refresh('inv');
    return ok;
  }
  get marks(): number { return this.save.marks; }
  /** Cocky Road (game/CockyRoad.ts): the Henwife's curse; and the best run so far. */
  cockyRoad(): void { this.player.locked = true; this.cocky.start(); }
  cockyBest(): number { return this.cocky?.best ?? 0; }

  addMarks(n: number): void {
    this.save.marks += n;
    if (n > 0) { this.hud.system(`+${n} marks`); this.sfx('coin'); }
    this.hud.refresh();
  }
  level(s: SkillId): number { return levelForXp(this.save.xp[s], s); }
  /** A fish tank at home: what's in it, put in a fish you caught (its record weight on the plate), or take one out. */
  private tendTank(i: number): void {
    const list = this.home.pieces(), pc = list[i];
    if (!pc) return;
    const room = { furn_tank_s: 1, furn_tank_m: 3, furn_tank_l: 6 }[pc[0]] ?? 0;
    const inTank = Array.isArray(pc[5]) ? [...pc[5]] : [];
    const book = (this.flag('fishlog') as Record<string, [number, number]> | undefined) ?? {};
    const save = (next: string[]) => { const all = this.home.pieces().map((x) => [...x] as typeof x); const p0 = all[i]; all[i] = [p0[0], p0[1], p0[2], p0[3], p0[4] ?? 0, next]; this.setFlag('home', all); this.home.render(); this.sfx('splash', 0.4); };
    const items: { label: string; act: () => void }[] = [];
    for (const [k, e] of inTank.entries()) { const [id, lb] = e.split(':'); items.push({ label: `Take out: ${ITEMS[id]?.name ?? id} (${lb} lb)`, act: () => { if (!this.give(id)) return; save(inTank.filter((_, j) => j !== k)); } }); }
    if (inTank.length < room) {
      const fish = [...new Set(this.save.inv.filter((s) => s && FISH_BY_ID[s.id]).map((s) => s!.id))];
      for (const id of fish) items.push({ label: `Put in: ${ITEMS[id].name}${book[id] ? ` (record ${book[id][1]} lb)` : ''}`, act: () => { if (!this.take(id)) return; save([...inTank, `${id}:${book[id]?.[1] ?? 0}`]); this.hud.system(`The ${ITEMS[id].name.toLowerCase()} goes in. ${book[id] ? `Its plate says ${book[id][1]} lb, your best.` : ''}`); } });
      if (!fish.length) items.push({ label: 'You have no fish with you to put in.', act: () => {} });
    } else items.push({ label: 'It\'s full. Take one out to make room.', act: () => {} });
    this.hud.playerMenu(`${ITEMS[pc[0]].name} (${inTank.length} of ${room})`, innerWidth / 2 - 120, innerHeight / 2 - 80, items);
  }

  /** The Swimming skill: experience for the water you cover (double under it), and the pace it gives. */
  private swum = 0;
  private swimTraining(dt: number): void {
    const P = this.player;
    if (!this.flag('nedHeard') && this.level('melee') >= 15) { this.setFlag('nedHeard', 1); this.hud.system('Your name has got about. A young man in Ansbury\'s market has been asking everyone where you are. He has a book.'); }
    P.swimSkill = (this.level('swimming') - 1) / 99 / 3 + (this.gearSet === 'eelskin' ? 0.25 : 0) + this.linePassive('pw_bornwet');
    if (this.gearSet === 'trollhide' && !this.dead && this.hp < this.maxHp) { this.trollT += dt; if (this.trollT >= 3) { this.trollT = 0; this.hp = Math.min(this.maxHp, this.hp + Math.max(1, Math.round(this.maxHp * 0.01))); } }
    if (!P.swimming || P.speed < 0.6) return;
    this.swum += P.speed * dt * (P.underwater ? 2 : 1);
    if (this.swum >= 12) { this.swum -= 12; this.addXp('swimming', Math.round(6 * (1 + this.level('swimming') / 12))); } // (grows with the skill: flat, the top took 400 hours; the XP audit, 2026-11-12)
  }

  /** Travel to a friend or a group member (ESO's): asked of the realm, which checks they may be travelled to. */
  travelToFriend(name: string): void {
    if (this.survival?.active) { this.hud.system('Not from the isle. Row home first: Leave, or the button on your result.'); return; }
    if (this.online.status !== 'online') { this.hud.system('That needs the online realm.'); return; }
    if (this.dead) { this.hud.system('Not while you\'re down.'); return; }
    if (this.inCombat()) { this.hud.system('Not in the middle of a fight.'); return; }
    if (this.dungeons.active || this.tower.grouped || this.arena.fight || this.voyage.active || this.post.active || this.boat.aboard) { this.hud.system('Not from here: finish where you are first.'); return; }
    this.online.goToFriend(name);
  }
  /** The realm says where they are: firm ground at their side (never in the water or in a wall), then the travel. */
  private arriveByFriend(name: string, x: number, y: number, z: number): void {
    if (this.inCombat() || this.dungeons.active) return;
    const V = this.world.voxels;
    let spot: [number, number, number] | null = null;
    for (const r of [1.5, 2.5, 0.6, 3.5]) for (let k = 0; k < 8 && !spot; k++) {
      const a = (k / 8) * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
      if (!V.isLoaded(px, pz)) continue;
      const g = V.groundBelow(px, y + 3, pz);
      if (Math.abs(g - y) > 2.5 || V.get(Math.floor(px), g - 1, Math.floor(pz)) === B.Water) continue;
      if (isSolid(V.get(Math.floor(px), g, Math.floor(pz))) || isSolid(V.get(Math.floor(px), g + 1, Math.floor(pz)))) continue;
      spot = [px, g, pz];
    }
    // (their part of the world isn't loaded here yet: where they stand, the ground found on arrival)
    const at: [number, number, number] = spot ?? [x, Math.max(y, Math.floor(heightAt(x, z))), z];
    this.travelInto(at, Math.atan2(x - at[0], z - at[2]), name, 'You arrive at their side');
  }

  /**
   * The wardrobe in the world (owner 2026-11-12: "add a way to equip and unequip outfits in game"): your costumes and hats,
   * and five saved outfits (a costume, a hat, a cloak and your clothes' colours) to change into at a click, as ESO's are.
   */
  private static readonly OUTFIT_KEYS = ['costume', 'hat', 'hatColor', 'cape', 'capeDesign', 'tunic', 'trim', 'shirt', 'sleeves', 'trousers', 'hose', 'boots', 'belt', 'top', 'legs', 'shoes'] as const;
  wardrobe() {
    const L = this.save.look, frame = L.frame ?? 'm';
    const costumes = Object.values(COSTUMES).filter((c) => this.flag('costume:' + c.id) && (!c.frame || c.frame === frame)).map((c) => ({ id: c.id, name: c.name }));
    const hats = [...HATS, ...FEST_HATS.filter(([, id]) => this.flag('hat:' + id))].map(([name, id]) => ({ id: String(id), name }));
    const saved = this.outfitTabs();
    const f = this.save.flags, e = this.save.equip, held = this.lookHeld();
    const looks = OUTFIT_SLOTS.map((slot) => {
      const worn = e[slot] ?? null;
      return {
        slot, worn: worn ? ITEMS[worn]?.name ?? null : null, pick: outfitPick(slot, f, e.weapon),
        hidden: (slot === 'head' && !!f.hideHead) || (slot === 'hands' && !!f.hideHands), options: looksFor(slot, f, held, e.weapon),
      };
    });
    const designs = (Object.keys(CAPE_DESIGNS) as CapeDesign[]).filter((id) => f['capeD:' + id]).map((id) => ({ id, name: CAPE_DESIGNS[id].name }));
    const cloak = { has: !!L.cape, hidden: !!f.hideCape, design: L.capeDesign ?? null, designs };
    const tab = typeof f.outfitTab === 'number' && saved[f.outfitTab] ? f.outfitTab : null;
    return {
      costumes, costume: L.costume ?? null, hats, hat: String(L.hat ?? 'none'), hairStyle: L.hairStyle ?? 0, race: L.race, looks, cloak,
      gearShown: !!f.outfitOff, matchChest: !!f.matchChest, tab, outfits: [0, 1, 2, 3, 4].map((i) => (saved[i] ? { name: saved[i]!.name } : null)),
    };
  }
  /** Everything worn or in the pack: their looks count as collected even before the flag is written. */
  private lookHeld(): (string | null | undefined)[] { return [...Object.values(this.save.equip), ...this.save.inv.map((s) => s?.id)]; }
  /**
   * Put a look in one of the outfit's slots (Outfits, beside your gear: data/looks.ts): a piece from the collection,
   * null to leave the slot empty (what you wear there shows), or 'hide' (a helm or gloves only; they still guard
   * you). Free, once collected: the price was finding the piece.
   */
  showLook(slot: OutfitSlot, id: string | null): void {
    if (!OUTFIT_SLOTS.includes(slot)) return;
    const f = this.save.flags;
    if (id === 'hide') {
      if (slot !== 'head' && slot !== 'hands') return;
      this.setFlag(slot === 'head' ? 'hideHead' : 'hideHands', true);
    } else {
      if (id && !looksFor(slot, f, this.lookHeld(), this.save.equip.weapon).some((o) => o.id === id)) { this.hud.system('That look isn\'t in your collection.'); return; }
      if (id) { this.setFlag('found:' + id); this.setFlag('shows:' + slot, id); } else delete f['shows:' + slot];
      if (slot === 'head') delete f.hideHead;
      if (slot === 'hands') delete f.hideHands;
      // (a look picked while your gear is showing is a look you want to see)
      if (id && f.outfitOff) delete f.outfitOff;
    }
    this.keepOutfit(); this.dress(); this.persist(); this.sfx('cloth');
  }
  /** The cloak in Outfits: hidden, plain, or one of the designs you have (data/capes.ts). */
  showCloak(choice: string): void {
    const L = this.save.look;
    if (choice === 'hide') this.setFlag('hideCape', true);
    else {
      if (choice !== 'plain' && !(choice in CAPE_DESIGNS && this.flag('capeD:' + choice))) return;
      delete this.save.flags.hideCape;
      L.cape = L.cape ?? '#2a3a5a';
      L.capeDesign = choice === 'plain' ? null : choice as CapeDesign;
    }
    this.keepOutfit(); this.dress(); this.persist(); this.sfx('cloth');
  }
  /** Show your outfit, or the gear you really wear (the outfit is kept for when you switch back). */
  toggleOutfitShown(): void {
    const off = !this.flag('outfitOff');
    if (off) this.setFlag('outfitOff', true); else delete this.save.flags.outfitOff;
    this.hud.system(off ? 'You show your gear as it is. Your outfit is kept for later.' : 'You show your outfit over your gear.');
    this.dress(); this.persist(); this.sfx('cloth'); this.hud.refresh('inv');
  }
  /** Every piece of the outfit in the chest's colours (its dyes, or the chest piece's own), or each slot in its own. */
  toggleMatchChest(): void {
    if (this.flag('matchChest')) delete this.save.flags.matchChest; else this.setFlag('matchChest', true);
    this.keepOutfit(); this.dress(); this.persist(); this.sfx('click'); this.hud.refresh('inv');
  }
  /** Every armour piece and weapon worn or held goes into the collection of looks (pieces that came some way other than give()). */
  private noteLooks(): void {
    for (const id of this.lookHeld()) if (id && (ITEMS[id]?.armor || ITEMS[id]?.weapon)) this.save.flags['found:' + lookBase(id)] = true;
  }
  /** Your hair done another way (Outfits, in the pack): tied back, cropped, braided; enough for the watch to look past you. */
  restyleHair(i: number): void {
    this.save.look.hairStyle = i;
    this.keepOutfit(); this.dress(); this.persist(); this.sfx('cloth');
  }
  /** A crime done here, worth this much to the nearest town's book (data/content/outlawFortnight.ts). */
  crimeHere(worth: number): void {
    const P = this.player.position;
    this.justice.crime('theft', P, undefined, undefined, worth, Justice.nearestTown(P.x, P.z));
  }
  wearHat(id: string): void {
    this.save.look.hat = id as Appearance['hat'];
    this.keepOutfit(); this.dress(); this.persist(); this.sfx('equip');
  }
  /**
   * The five outfits: each keeps a costume, a hat, a cloak and your clothes' colours, the look in every slot, what's
   * hidden, the dyes and whether it matches the chest. The one you're wearing (outfitTab) keeps every change you
   * make in Outfits, so switching to another and back finds it as you left it.
   */
  private outfitTabs(): (OutfitTab | null)[] { return (this.flag('outfits') as (OutfitTab | null)[] | undefined) ?? []; }
  private outfitNow(name: string): OutfitTab {
    const L = this.save.look as unknown as Record<string, unknown>, f = this.save.flags;
    const look: Record<string, unknown> = {}, shows: Record<string, string | null> = {}, dyes: Record<string, { main?: string; trim?: string }> = {};
    for (const k of Game.OUTFIT_KEYS) look[k] = L[k] ?? null;
    for (const s of OUTFIT_SLOTS) shows[s] = typeof f['shows:' + s] === 'string' ? f['shows:' + s] as string : null;
    for (const s of DYE_SLOTS) { const d = this.gearDye(s); if (d.main || d.trim) dyes[s] = { ...d }; }
    return { name, look, shows, hide: { head: !!f.hideHead, hands: !!f.hideHands, cape: !!f.hideCape }, dyes, match: !!f.matchChest };
  }
  /** Write what you're wearing into the outfit being worn, if there is one. */
  private keepOutfit(): void {
    const t = this.flag('outfitTab'), saved = [...this.outfitTabs()];
    if (typeof t !== 'number' || !saved[t]) return;
    saved[t] = this.outfitNow(saved[t]!.name);
    this.setFlag('outfits', saved);
  }
  /** Keep what you're wearing as outfit i (an empty one, or over what was there), and wear it from now on. */
  saveOutfit(i: number): void {
    const saved = [...this.outfitTabs()];
    while (saved.length < 5) saved.push(null);
    const costume = this.save.look.costume ? COSTUMES[this.save.look.costume]?.name : null;
    saved[i] = this.outfitNow(saved[i]?.name ?? costume ?? `Outfit ${i + 1}`);
    this.setFlag('outfits', saved);
    this.setFlag('outfitTab', i);
    this.hud.system(`You keep this look as ${saved[i]!.name}. While you wear it, it keeps what you change in Outfits.`);
    this.persist(); this.sfx('click');
  }
  wearOutfit(i: number): void {
    const o = this.outfitTabs()[i];
    if (!o) return;
    const L = this.save.look as unknown as Record<string, unknown>;
    // (a costume that has since gone from the wardrobe, or doesn't fit this frame, isn't put on)
    const cos = o.look.costume as string | null;
    for (const k of Game.OUTFIT_KEYS) { if (k === 'costume') continue; if (o.look[k] === null || o.look[k] === undefined) delete L[k]; else L[k] = o.look[k]; }
    this.save.look.costume = cos && this.flag('costume:' + cos) && (!COSTUMES[cos]?.frame || COSTUMES[cos].frame === (this.save.look.frame ?? 'm')) ? cos : null;
    // (an outfit saved before the slots, dyes and matching were kept leaves those as they are)
    const f = this.save.flags;
    if (o.shows) for (const s of OUTFIT_SLOTS) { const id = o.shows[s]; if (id && f['found:' + id]) f['shows:' + s] = id; else delete f['shows:' + s]; }
    if (o.hide) for (const [k, on] of [['hideHead', o.hide.head], ['hideHands', o.hide.hands], ['hideCape', o.hide.cape]] as const) { if (on) f[k] = true; else delete f[k]; }
    if (o.dyes) for (const s of DYE_SLOTS) { const d = o.dyes[s]; if (d && (d.main || d.trim)) f['gdye:' + s] = { ...d }; else delete f['gdye:' + s]; }
    if (o.match !== undefined) { if (o.match) f.matchChest = true; else delete f.matchChest; }
    delete f.outfitOff;
    f.outfitTab = i;
    this.dress(); this.persist(); this.sfx('equip');
  }

  /** Wear a costume from the wardrobe now (null takes it off): the same as Change look's Costume, without leaving the world. */
  wearCostume(id: string | null): void {
    if (id && !this.flag('costume:' + id)) { this.hud.system('That costume isn\'t in your wardrobe.'); return; }
    if (id && COSTUMES[id]?.frame && COSTUMES[id].frame !== (this.save.look.frame ?? 'm')) { this.hud.system(`The ${COSTUMES[id].name.toLowerCase()} is cut for a woman’s frame. It stays in your wardrobe.`); return; }
    this.save.look.costume = id;
    this.keepOutfit();
    this.dress();
    this.persist();
    this.hud.system(id ? `You put on the ${COSTUMES[id]?.name.toLowerCase() ?? 'costume'}.` : 'You take the costume off.');
    this.sfx('equip');
  }

  /**
   * The light you carry (the Light slot on the character panel): a torch in the free hand or a lantern at the
   * belt, chosen by clicking it in your pack and taken off from the slot. A character made before the slot
   * wears the torch they have.
   */
  lightWorn(): string | null {
    const f = this.flag('light') as string | null | undefined;
    if (f === undefined) return this.inv.count('torch') > 0 ? 'torch' : this.inv.count('belt_lantern') > 0 ? 'belt_lantern' : null;
    return f && this.inv.count(f) > 0 ? f : null;
  }
  setLight(id: string | null): void {
    this.setFlag('light', id);
    if (id) { this.setFlag('lightOff', false); this.hud.system(`You carry the ${ITEMS[id].name.toLowerCase()}. It's lit once it's dark; L lights it or puts it away.`); this.sfx('equip'); }
    else { this.hud.system('You put your light in your pack. Click a torch or lantern there to carry it again.'); this.sfx('click'); }
    this.hud.refresh();
  }
  /** Is your light burning this moment? */
  private lightLit = false;
  /** What everyone else sees of it: 1 a torch in the hand, 2 the lantern at the belt, 0 nothing. */
  private lightShown = 0;

  /** Which piece the Enchant window chose for the glyph being used. */
  private glyphSlot: keyof SaveData['equip'] | null = null;
  /**
   * The Enchant window: what the glyph does, and every piece you wear it could go into, with what's in it now
   * and what you'd have after; pieces that can't take it shown, and why.
   */
  openEnchant(glyph: string): void {
    const g = ITEMS[glyph]?.glyph;
    if (!g) return;
    const E = ENCHANTS[g.id], eq = this.save.equip;
    const tierName = (t: number) => ['minor', 'full', 'greater'][t - 1];
    const slots = (E.kind === 'weapon' ? ['weapon'] : ['chest', 'legs', 'head', 'hands', 'feet']) as (keyof SaveData['equip'])[];
    const SLOT: Record<string, string> = { weapon: 'Weapon', chest: 'Chest', legs: 'Legs', head: 'Head', hands: 'Hands', feet: 'Feet' };
    const rows = slots.map((slot) => {
      const id = eq[slot] ?? null, d = id ? ITEMS[id] : null;
      const why = !d ? (slot === 'weapon' ? 'Nothing in your hand.' : 'Nothing worn here.') : d.named ? 'A named piece: it takes no glyph.' : (E.kind === 'weapon' ? !d.weapon : !d.armor) ? 'It won\'t take this kind of glyph.' : !ITEMS[enchantedId(id!, g.id, g.tier)] ? 'Too plain a piece to hold an enchantment: a smithed or bought one will take it.' : '';
      const cur = d?.enchant ? `${ENCHANTS[d.enchant.id]?.word ?? d.enchant.id} (${tierName(d.enchant.tier)}): ${ENCHANTS[d.enchant.id]?.text(d.enchant.tier) ?? ''}` : 'None';
      return { slot: SLOT[slot], item: d?.name ?? '', icon: id, now: cur, after: !why && id ? ITEMS[enchantedId(id, g.id, g.tier)].name : '', replaces: !!d?.enchant, why, pick: () => this.applyGlyph(glyph, slot) };
    });
    this.hud.enchantWindow({ glyph, name: ITEMS[glyph].name, kind: E.kind, effect: E.text(g.tier), strength: tierName(g.tier), rows });
  }
  /** Put the glyph into the piece chosen in the Enchant window. */
  private applyGlyph(glyph: string, slot: keyof SaveData['equip']): void {
    const i = this.save.inv.findIndex((s) => s?.id === glyph);
    if (i < 0) return;
    this.glyphSlot = slot;
    this.useSlot(i);
  }

  /** The rod you fish with: the one you chose (clicked in your pack), or else your best. */
  fishingRod(): string | null {
    const pick = this.flag('rod') as string | undefined;
    return pick && ITEMS[pick]?.tool?.skill === 'fishing' && this.inv.count(pick) > 0 ? pick : this.inv.bestTool('fishing', 99);
  }
  /** The bait on your hook, if you still have some. */
  baitOnHook(): string | null {
    const b = this.flag('bait') as string | undefined;
    return b && this.inv.count(b) > 0 ? b : null;
  }
  hasTool(s: SkillId): boolean {
    return this.save.inv.some((st) => st && ITEMS[st.id]?.tool?.skill === s);
  }
  toast(text: string): void { this.hud.system(text); }

  /**
   * The Back's boat (data/content/gammer.ts): out to Gammer's landing from a harbour she's lying off or coming in to,
   * or ashore from her landing to the quay of the harbour she's lying off. False (and nothing done) if she isn't there.
   */
  gammerBoat(dir: 'out' | 'ashore', call?: string): boolean {
    const pose = gammerPose();
    // Whitlow isn't one of her calls: she passes its point once a round, and the boats go between her and its beach then
    if (call === 'whitlow') {
      if (!whitlowPass().near) return false;
      if (dir === 'out') {
        const [x, y, z] = spotNow('landing');
        this.ride(x, y, z, 'Annis Rudd rows you out across her wake and the Back\'s ladder comes down.');
      } else {
        const L = WHITLOW_LANDING, gx = L.x + 6, gz = L.z - 1;
        const y = this.world.voxels.isLoaded(gx, gz) ? this.world.voxels.groundBelow(gx, 90, gz) : heightAt(gx, gz) + 1;
        this.ride(gx + 0.5, y, gz + 0.5, 'Dunstan rows you in to Whitlow\'s beach and is gone again before the keel stops grating.');
      }
      return true;
    }
    if (dir === 'out') {
      const i = call ? callIndex(call) : -1, n = i >= 0 ? nextCall(i) : null;
      if (!n || (!n.there && n.wait > 45)) return false;
      const [x, y, z] = spotNow('landing');
      this.ride(x, y, z, 'The Back\'s boat puts you on Gammer\'s landing.');
      return true;
    }
    if (pose.calling === null) return false;
    const c = GAMMER_CALLS[pose.calling], q = GAMMER_QUAYS[c.id];
    if (!q) return false;
    const y = this.world.voxels.isLoaded(q[0], q[1]) ? this.world.voxels.groundBelow(q[0], 90, q[1]) : heightAt(Math.floor(q[0]), Math.floor(q[1])) + 1;
    this.ride(q[0], y, q[1], `Dunstan rows you in to ${c.name}.`);
    return true;
  }

  ride(x: number, y: number, z: number, line?: string): void {
    this.dismount(true);
    this.cancelActions();
    this.player.teleport(x, y + 0.05, z);
    this.rig.snap(this.player.position);
    this.particles.dust(this.player.position, 10);
    this.sfx('roll', 0.7);
    if (line) this.hud.system(line);
  }

  quake(strength = 0.6): void {
    if (this.save.settings.shake !== false) this.rig.addShake(strength);
    this.sfx('hitHeavy');
    this.particles.dust(this.player.position, 24);
  }
  /** The Old Mother straight over you, low (the story's pass, Act VII at Stair). */
  dragonOver(): void { this.dragonPass.begin(true); }
  /** A light crossing the night sky and coming down at (x, y, z) (the Long Quiet, Act VII). */
  skyLight(x: number, y: number, z: number): void { this.skyLights.begin(x, y, z); }
  /** The festival stall trades through the shop panel, in tokens. */
  private openFestivalStall(): void {
    const f = this.festivals.fest;
    if (!f) return;
    SHOPS.festival = {
      id: 'festival', name: f.name + ' stall', owner: '', who: 'The stallholder',
      stock: f.stall, currency: f.token, buyRate: () => 0,
      footer: () => `Prices in ${f.tokenPlural}. The stall takes nothing else.`,
    };
    this.currentShop = 'festival';
    this.hud.show('shop');
    this.sfx('open');
  }

  /** Who's behind the counter, and what they've got to say today. */
  private shopKeeper(id: string, owner?: (typeof NPCS)[number]): ShopView['keeper'] {
    const ped = owner ? undefined : this.roadfolk?.pedlarWho(id.replace('pedlar_', '')), says = owner?.barks?.length ? owner.barks : ped?.hello ?? SHOP_SAYS[id];
    const day = says?.[Math.floor(Date.now() / 864e5) % says.length];
    if (owner) return { name: owner.name, title: owner.title, look: owner.look, says: day };
    return ped ? { name: ped.name, title: ped.title, look: ped.look, says: day } : undefined;
  }

  /** A pedlar's pack, on the road (data/content/pedlars.ts). */
  private openPedlar(id: string): void {
    this.currentShop = 'pedlar_' + id;
    this.hud.show('shop');
    this.roadfolk.pedlarSay(id);
    this.sfx('open');
  }

  /** The Endless Tower (game/Tower.ts). */
  tower!: Tower;
  survival!: Survival;
  private svUi!: SurvivalUi;
  /** Out of the match you're in on the isle, watching: neither down nor up (game/Survival.ts). */
  private survivalOut = false;
  /** Verandah Airport's birds, pottering about the field (game/Airport.ts). */
  private airport!: Airport;
  private loginTold = '';
  /** The Arena of Verrum's weekly card (game/Arena.ts, data/arena.ts). */
  arena!: Arena;
  arenaBegin(n: number): string | null { return this.inInstance() && !this.arena.fight ? `You are in ${this.inInstance()}.` : this.arena.begin(n); }
  /** Take your group out onto the sand for bout n: the realm asks everyone, and out you all go together. */
  arenaGroup(n: number): string | null {
    if (this.arena.fight) return 'You are already on the sand.';
    if (this.online.status !== 'online') return 'Fighting together needs the online realm.';
    if (!this.social.inGroup) return 'You need a group to fight together.';
    if (this.social.group!.leader !== this.online.myId) return 'Your group\'s leader takes the group out.';
    this.online.qGroup('ar-' + n);
    this.hud.system('Asking your group whether they\'re ready to go out on the sand.');
    return null;
  }
  private arenaReady(run: number, d: string, names: string[], secs: number): void {
    const n = Number(d.slice(3)), bout = this.arena.card().find((b) => b.n === n);
    this.sfx('bell');
    this.hud.ask(`Your group is going out for bout ${n} of the Arena of Verrum's card, ${bout?.name ?? 'the next bout'}, with ${names.join(', ')}. Fight?`, () => {
      if (this.arena.fight || this.tower.run || this.dungeons.run) { this.hud.system('You\'re busy elsewhere. Leave that first.'); this.online.qAnswer(run, false, 'damage'); return; }
      this.online.qAnswer(run, true, 'damage');
    }, () => this.online.qAnswer(run, false, 'damage'), secs);
  }
  arenaNext(): number { return this.arena.next(); }
  arenaWon(): number { const w = this.arena.week().won; let k = 0; for (let i = 0; i < 5; i++) if (w & (1 << i)) k++; return k; }
  arenaFighting(): boolean { return !!this.arena.fight; }
  towerBegin(from: number): string | null { return this.tower.begin(from); }
  /** Lead your group up the tower: the realm asks everyone, and in you all go together. */
  towerGroup(from: number): string | null {
    if (this.tower.run) return 'You are already climbing.';
    if (this.online.status !== 'online') return 'Climbing together needs the online realm.';
    if (!this.social.inGroup) return 'You need a group to climb together.';
    if (this.social.group!.leader !== this.online.myId) return 'Your group\'s leader takes the group up.';
    const cp = from <= 1 ? 1 : from;
    if (cp > 1 && cp > this.tower.best()) return `You have not cleared floor ${cp} yet.`;
    this.online.qGroup('tw-' + cp);
    this.hud.system('Asking your group whether they\'re ready to climb.');
    return null;
  }
  /** Leading a group (for Crowle's offer). */
  towerLeads(): boolean { return this.online.status === 'online' && this.social.inGroup && this.social.group!.leader === this.online.myId; }
  /** The realm asks whether you're ready to climb with your group. */
  private towerReady(run: number, d: string, names: string[], secs: number): void {
    const from = Number(d.slice(3));
    this.sfx('bell');
    this.hud.ask(`Your group is going up the Endless Tower from ${from <= 1 ? 'the first floor' : 'floor ' + (from + 1)}, with ${names.join(', ')}. Climb?`, () => {
      if (this.tower.run || this.dungeons.run) { this.hud.system('You\'re busy elsewhere. Leave that first.'); this.online.qAnswer(run, false, 'damage'); return; }
      this.online.qAnswer(run, true, 'damage');
    }, () => this.online.qAnswer(run, false, 'damage'), secs);
  }
  towerBest(): number { return this.tower.best(); }
  climbers(): { name: string; floor: number }[] | null { void loadClimbers(); return climbers.loaded ? climbers.list : null; }
  towerStarts(): number[] { return this.tower.starts(); }
  towerClimbing(): boolean { return !!this.tower.run; }
  towerTally() { return this.tower.tally(); }
  /** An infirmary's physician sees to you (data/infirmary.ts): every harm off, and full health. */
  treat(): string | null {
    if (this.harms.size === 0 && this.hp >= this.maxHp) return 'There\'s nothing wrong with you that wants mending.';
    const free = this.save.marks < POOR;
    if (!free && this.save.marks < TREAT_COST) return `Treatment is ${TREAT_COST} marks.`;
    if (!free) this.save.marks -= TREAT_COST;
    this.harms.clear();
    this.hp = this.maxHp;
    this.sfx('heal', 0.9);
    this.floatAt(this.player.position, 2.4, 'Mended', 'heal');
    this.hud.refresh();
    this.persist();
    return null;
  }
  /** The looking glass in the big towns (ui/LookingGlass.ts): change body, face and hair in front of it, for nothing. */
  private glass = new LookingGlass({
    look: () => this.save.look,
    set: (patch) => { Object.assign(this.save.look, patch); this.keepOutfit(); this.dress(); this.persist(); },
    sfx: (n) => this.sfx(n as Parameters<Game['sfx']>[0]),
    closed: () => this.glassShut(),
  });
  /** Where you stood at the glass, and the camera as it was before it turned round to face you. */
  private mirrorAt: { at: THREE.Vector3; yaw: number; pitch: number; dist: number } | null = null;
  openLookingGlass(keeper: string, words: string): void {
    this.endPreview();
    if (!this.mirrorAt) this.mirrorAt = { at: this.player.position.clone(), yaw: this.rig.yaw, pitch: this.rig.pitch, dist: this.rig.targetDistance };
    // The camera round in front of you and close, as a glass would show you
    this.rig.yaw = this.player.facing + 0.25;
    this.rig.pitch = 0.06;
    this.rig.targetDistance = 2.5;
    this.glass.open(keeper, words);
  }
  private glassShut(): void {
    const g = this.mirrorAt;
    this.mirrorAt = null;
    if (g) { this.rig.pitch = g.pitch; this.rig.targetDistance = g.dist; }
  }
  openShop(id = 'tamsin'): void { this.currentShop = SHOPS[id] ? id : 'tamsin'; this.hud.show('shop'); }
  /** Where you stood when the Post's board opened: it closes when you walk off from there. */
  private travelAt = new THREE.Vector3();
  openTravel(from: string): void { this.currentPost = from; this.hallFare = false; this.travelAt.copy(this.player.position); this.hud.show('travel'); }
  /** A ferry calling at both these Post stops, and their places on her route. */
  private ferryBetween(a: string, b: string): { ship: ScheduledShip; from: number; to: number } | null {
    for (const ship of this.world.ferries) {
      if (ship.route.ticket) continue; // (the long run: the Post sells a place on her too)
      const i = ship.route.stops.findIndex((q) => q.post === a), j = ship.route.stops.findIndex((q) => q.post === b);
      if (i >= 0 && j >= 0) return { ship, from: i, to: j };
    }
    return null;
  }
  /** A ferry to a stop from somewhere not on her route: the ship, and her stop the Post can take you to. */
  private ferryTo(a: string, b: string): { ship: ScheduledShip; home: (typeof POSTS)[number] } | null {
    const here = POSTS.find((q) => q.id === a);
    // (only to an island: to a ship's home port the Post goes by road, and sent there by way of itself it went round for ever)
    if (!POSTS.find((q) => q.id === b)?.ferryFrom) return null;
    for (const ship of this.world.ferries) {
      if (ship.route.ticket) continue;
      if (!ship.route.stops.some((q) => q.post === b) || ship.route.stops.some((q) => q.post === a)) continue;
      // (her stop with a road to here: the nearest that isn't an island)
      const homes = ship.route.stops.map((q) => POSTS.find((x) => x.id === q.post)!).filter((x) => here && landOf(x) === landOf(here) && !x.ferryFrom);
      const home = homes.sort((x, y) => Math.hypot(x.x - here!.x, x.z - here!.z) - Math.hypot(y.x - here!.x, y.z - here!.z))[0];
      if (home) return { ship, home };
    }
    return null;
  }
  /** A wait, as the timetables say it. */
  private static wait(sec: number): string { return sec < 50 ? `${Math.max(5, Math.round(sec / 5) * 5)} seconds` : `${Math.round(sec / 60)} minute${Math.round(sec / 60) === 1 ? '' : 's'}`; }
  /** What each ferry was doing last frame, so the bell rings when she comes in and before she goes. */
  /** The ship whose deck you're on. */
  private riding: GameWorld['boardable'][number] | null = null;
  private ferryLast = new Map<ScheduledShip, { spell: number; warned: boolean; checked: boolean }>();
  /** The ferries' bells and the mates' calls, for anyone near; the Assembly's passes looked at before she sails. */
  private ferryCalls(): void {
    const now = realmNow() / 1000, P = this.player.position;
    for (const ship of this.world.ferries) {
      const st = ship.state(now), last = this.ferryLast.get(ship), R = ship.route;
      const near = ship.root.position.distanceTo(P) < 110, aboard = ship.aboard(P);
      const Ship = R.ship[0].toUpperCase() + R.ship.slice(1);
      if (!last || last.spell !== st.spell) {
        if (last && st.docked !== null) {
          const stop = R.stops[st.docked];
          if (near) { this.sfx('bell', 0.7); this.hud.system(`${Ship} is in at ${stop.name}. She sails for ${R.stops[st.to].name} in ${Game.wait(st.left)}.`); }
          if (aboard) this.hud.banner(stop.name, Ship, true);
        } else if (last && aboard) this.hud.system(`${Ship} casts off for ${R.stops[st.to].name}.`);
        this.ferryLast.set(ship, { spell: st.spell, warned: false, checked: false });
        continue;
      }
      if (st.docked === null) continue;
      if (!last.warned && st.left < 15) {
        last.warned = true;
        if (near) { this.sfx('bell', 0.5); this.hud.system(`The mate of ${R.ship}: "All aboard for ${R.stops[st.to].name}!"`); }
      }
      // Bound for a stop you need a pass for: the mate puts you back on the jetty
      const gate = R.stops[st.to].gate;
      if (!last.checked && st.left < 2 && aboard && gate && !this.flag(gate)) {
        last.checked = true;
        const pl = ship.plan.piers[st.docked], dx = pl.to[0] - pl.from[0], dz = pl.to[1] - pl.from[1], L = Math.hypot(dx, dz);
        this.player.teleport(pl.to[0] + 0.5 - (dx / L) * 2, (R.stops[st.docked]?.deck ?? SEA) + 1.05, pl.to[1] + 0.5 - (dz / L) * 2);
        this.player.velocity.set(0, 0, 0);
        this.hud.system(`The mate of ${R.ship}: "${R.stops[st.to].refused ?? 'Not without a pass.'}"`);
      }
    }
  }
  /** Each ferry's timetable as her jetty's board gives it. */
  private readTimetable(ship: ScheduledShip, stop: number): void {
    const now = realmNow() / 1000, R = ship.route;
    const lines = this.world.ferries.filter((x) => x.route.id === R.id).map((x) => {
      const nx = x.nextFrom(stop, now);
      return nx.alongside ? `Alongside now, and sails for ${R.stops[nx.to].name} in ${Game.wait(nx.wait)}.` : `Next sails from here for ${R.stops[nx.to].name} in ${Game.wait(nx.wait)}.`;
    });
    this.hud.system(`${R.ship[0].toUpperCase() + R.ship.slice(1)}, ${R.stops.map((q) => q.name).join(' · ')}, there and back. ${[...new Set(lines)].join(' ')} No fare: ${R.land === 'serra' ? 'Ambry' : 'the Charter'} pays her out of the harbour dues.`);
  }

  /**
   * You and everyone on your side near you, for a Mender's heals and wards (game/ClassKit.ts): you first,
   * then a dungeon's henchmen still standing, then groupmates within forty blocks (theirs go by the realm).
   */
  private friendsNear(): Friend[] {
    const P = this.player.position, out: Friend[] = [];
    out.push({
      name: this.save.name, pos: P, hp: this.hp, max: this.maxHp, me: true,
      heal: (n) => { const h = Math.min(this.maxHp - this.hp, Math.round(n * this.healingTaken() * (this.gearSet === 'mothsilk' ? 7 / 6 : 1))); if (h > 0 && !this.dead) { this.hp += h; this.floatAt(P, 2.2, `+${h}`, 'heal'); } },
      ward: (n, secs) => this.kit.addShield(n, secs),
    });
    for (const a of this.dungeons.run?.allies ?? []) {
      if (a.down || a.pos.distanceTo(P) > 40) continue;
      out.push({
        name: a.name, pos: a.pos, hp: a.hp, max: a.max,
        heal: (n) => { const h = a.heal(n); if (h > 0) this.floatAt(a.pos, 2.4, `+${h}`, 'heal'); },
        ward: (n, secs) => { a.ward = Math.max(a.ward, n); a.wardUntil = performance.now() / 1000 + secs; },
      });
    }
    const grp = this.social.group;
    if (grp && this.online.status === 'online') for (const m of grp.members) {
      if (m.id === this.online.myId || m.hp <= 0) continue;
      const r = this.online.remotes.get(m.id);
      if (!r || r.model.root.position.distanceTo(P) > 40) continue;
      out.push({
        name: m.name, pos: r.model.root.position, hp: m.hp, max: m.max,
        heal: (n) => { this.online.aid(m.id, n, 0, 0); m.hp = Math.min(m.max, m.hp + n); this.floatAt(r.model.root.position, 2.4, `+${Math.round(n)}`, 'heal'); },
        ward: (n, secs) => this.online.aid(m.id, 0, n, secs),
      });
    }
    return out;
  }

  /** A Post fare: half, from the map room of your guild's hall. */
  private fareOf(a: (typeof POSTS)[number], b: (typeof POSTS)[number]): number { const f = Math.ceil(postFare(a, b) * this.councils.fare(regionAt(a.x, a.z).a, regionAt(b.x, b.z).a) * this.families.fare(regionAt(a.x, a.z).a, regionAt(b.x, b.z).a)); return this.hallFare ? Math.ceil(f / 2) : f; }

  // =================================================================== Guild halls (data/guildhalls.ts)
  guildHall() {
    const v = this.hallView, rank = this.social.guild?.rank ?? null;
    // (the free halls from the book everyone hears, so they're right for someone with no guild too)
    const free = HALLS.filter((h) => !this.halls.holder(h.id)).map((h) => h.id);
    return { online: this.online.status === 'online', guild: this.social.guild?.name ?? null, officer: rank === 'leader' || rank === 'officer', hall: v?.hall ?? null, free, vaultMarks: v?.vaultMarks ?? 0 };
  }
  leaseHall(id: string): void { if (this.online.status === 'online') this.online.hallLease(id); }
  openHallPage(): void { this.hud.socialPage('hall'); this.hud.show('guild'); if (this.online.status === 'online') this.online.hallGet(); }
  /** Your guild's hall, if it has one. */
  myHall() { const id = this.hallView?.hall as HallId | undefined; return id ? HALL_BY_ID.get(id) ?? null : null; }
  /** To your guild's hall from anywhere, once an hour: you arrive inside the front door. */
  goToHall(): void {
    const h = this.myHall();
    if (!h) { this.hud.system('Your guild has no hall.'); return; }
    const wait = 3600_000 - (Date.now() - Number(this.flag('hallGoAt') ?? 0));
    if (wait > 0) { this.hud.system(`You can go straight to the hall again in ${Math.ceil(wait / 60000)} min. The Charter Post rides to Ansbury's south gate from anywhere.`); return; }
    if (this.dead || this.dialogue || this.voyage.active || this.post.active) return;
    this.dismount(true);
    this.cancelActions();
    this.hud.closeAll();
    const a = hallArrive(h);
    this.player.teleport(a.x, a.y + 0.05, a.z);
    this.player.velocity.set(0, 0, 0);
    this.player.fallStartY = this.player.position.y;
    this.setFlag('hallGoAt', Date.now());
    this.sfx('open', 0.6);
    this.hud.system(`${h.name[0].toUpperCase() + h.name.slice(1)}, Hall Row, outside Ansbury's south gate.`);
    this.persist();
  }
  /** Goods (or marks, item null) toward the hall's next wing: from your pack, or an officer's from the vault. */
  hallGive(item: string | null, n: number, vault = false): void {
    if (this.online.status !== 'online' || !this.hallView?.project || n <= 0) return;
    if (!vault) {
      if (item) { n = Math.min(n, this.inv.count(item)); if (n <= 0) return; this.inv.remove(item, n); }
      else { n = Math.min(n, this.save.marks); if (n <= 0) return; this.save.marks -= n; }
    }
    this.online.hallGive(item, n, vault);
    this.sfx('coin');
    this.hud.refresh();
    this.persist();
  }
  /** Supper at the long table, once a day. */
  private hallSupper(): void {
    const today = Math.floor(Date.now() / 86_400_000);
    if (Number(this.flag('hallSupper') ?? -1) === today) { this.hud.system('You\'ve had your supper in hall today. Come back tomorrow.'); return; }
    this.setFlag('hallSupper', today);
    this.setFlag('buff:food', { id: 'hall_supper', left: 45 * 60 });
    this.hp = this.maxHp;
    this.sfx('eat', 0.8);
    this.hud.system('Supper in hall: a tenth more health, and stamina back a quarter faster, for three-quarters of an hour.');
    this.hud.refresh();
  }
  duel(id: string): void { this.activities.duels.start(id); }

  /** Dave Kitto's fights (data/content/fishermanDave.ts): Kezia on the quay, the Reckoner at Gullmouth Light. */
  private _reck: Reckoning | null = null;
  private get reckoning(): Reckoning {
    return (this._reck ??= new Reckoning({
      scene: this.scene,
      voxels: this.world.voxels,
      player: () => this.player.position,
      movePlayer: (x, z) => { this.player.position.x = x; this.player.position.z = z; },
      say: (pos, h, text) => this.floatAt(pos, h, text, 'chatter'),
      system: (text) => this.hud.system(text),
      banner: (t, s) => this.hud.banner(t, s),
      sfx: (n, v) => this.sfx(n, v),
      daveLook: () => this.companions.henchmanOf('dave').look as Appearance,
      hideCompanion: () => {},
      skill: () => Number(this.flag('dk:skill') ?? 0),
      done: (id) => {
        if (id === 'kezia') { this.setFlag('dk:skill', Number(this.flag('dk:skill') ?? 0) + 1); this.setStage('dkTeach', 'ready'); }
        else this.setStage('dkReckoner', 'free');
        this.persist();
      },
    }));
  }
  bout(id: BoutId): void { this.reckoning.start(id); }
  boutActive(): boolean { return !!this.reckoning.active; }
  /** The Lamp Company's pledge today, and how it stands; taking it; going back with it done (keys paid). */
  pledge(): { name: string; state: 'open' | 'taken' | 'done' | 'paid' } | null { return this.dungeons.pledge(); }
  takePledge(): void { this.dungeons.takePledge(); }
  turnInPledge(): number { return this.dungeons.turnInPledge(); }
  /** Every town's price on you added up, and what a fixer charges to make it go away. */
  bounties(): { total: number; fee: number } { return { total: this.justice.total, fee: this.justice.fixerPrice }; }
  /** A fixer clears every book, if you can pay. */
  clearName(): boolean {
    const fee = this.justice.fixerPrice;
    if (fee <= 0 || this.save.marks < fee) return false;
    this.save.marks -= fee;
    this.justice.clearAll();
    this.sfx('coin');
    this.hud.refresh();
    return true;
  }
  crossLand(to: LandId, from: LandId = landAt(this.player.position.x, this.player.position.z)): void {
    if (this.inCombat()) { this.hud.system('Not in the middle of a fight.'); return; }
    if (this.voyage.active || to === from) return;
    // Where the packet sets you down: the end of Callis's packet pier, Gullmouth's quay, or Stair's quay
    const at: [number, number, number] = to === 'morrow' ? [CALLIS_PACKET.x - 6.5, 23, CALLIS_PACKET.z + 0.5] : to === 'serra' ? [STAIR_LANDING.x, STAIR_LANDING.y, STAIR_LANDING.z] : [1724.5, 24, 597.5];
    const yaw = to === 'morrow' ? -Math.PI / 2 : to === 'serra' ? 0 : Math.PI / 2;
    const port: Record<LandId, string> = { counties: 'Gullmouth', morrow: 'Callis', serra: 'Stair' };
    this.dismount(true);
    this.hud.closeAll();
    // Out to sea with you on her deck, across the sea between the lands, and in on the far side
    this.rig.yaw = HARBOURS[from].heading + Math.PI;
    const course = seaCourse(from, to);
    this.voyage.depart(HARBOURS[from], () => {
      this.hud.banner('The open sea', `Bound for ${port[to]}`);
      this.voyage.cross([Voyage.offing(HARBOURS[from], Voyage.OUT), ...course, Voyage.offing(HARBOURS[to], Voyage.IN)], () => {
        this.rig.yaw = HARBOURS[to].heading;
        this.voyage.arrive(HARBOURS[to], () => { this.player.teleport(at[0], at[1], at[2]); this.player.yaw = yaw; this.hud.banner(port[to], to === 'serra' ? 'Serra' : 'Ashore'); });
      });
    });
  }

  private petCheerT = 0;
  /** Your pet, in the talk panel (data/content/petCare.ts: the tree 'mypet'). */
  private talkToPet(): void {
    const info = this.petInfo();
    if (!info || !this.companion) return;
    const speaker = { id: 'mypet', talking: false, def: { id: 'mypet', name: info.name, title: `${info.breed} · ${info.tier}`, schedule: [{ from: 0, to: 24, at: [this.companion.pos.x, this.companion.pos.z], face: [this.companion.pos.x, this.companion.pos.z], anim: 'idle' }] }, pos: this.companion.pos.clone() } as unknown as Npc;
    this.startDialogue(speaker);
  }
  /** A notice board talks like a person with no face: the dialogue panel, headed with the board's name. */
  project(id: string): { stage: number; open: boolean; gift: boolean } { return this.projects.facts(id); }
  openProject(id: string): void { this.projects.at = id; this.hud.show('project'); }
  projectGift(id: string): void { this.projects.gift(id); }
  openBoard(id: string): void {
    const b = BOARDS.find((x) => x.id === id);
    if (!b) return;
    const y = b.y ?? this.world.voxels.groundBelow(b.x, 95, b.z);
    const speaker = {
      id: 'board:' + b.id, talking: false,
      def: { id: 'board:' + b.id, name: b.name, title: 'Notice board', schedule: [{ from: 0, to: 24, at: [b.x, b.z], face: [b.x, b.z], anim: 'idle' }] },
      pos: new THREE.Vector3(b.x, y, b.z),
    } as unknown as Npc;
    this.startDialogue(speaker);
  }

  private travelView() {
    const here = POSTS.find((p) => p.id === this.currentPost)!;
    return {
      from: here.name,
      // (this land's stops: the other land is the packet's, from Gullmouth or Callis)
      stops: POSTS.filter((p) => landOf(p) === landOf(here)).map((p) => ({
        id: p.id, name: p.name, here: p.id === here.id,
        known: postKnown(p, this.save.discovered) && (!p.gate || !!this.flag(p.gate)),
        fare: this.ferryBetween(here.id, p.id) ? 0 : this.fareOf(here, this.ferryTo(here.id, p.id)?.home ?? p),
        ...((): { note: string; by: 'ride' | 'cross' | 'ferry' } => {
          if (p.id === here.id) return { note: '', by: 'ride' };
          if (Game.ferryPair(here.id, p.id)) return { note: 'By the ferry from the jetty: she sails every few minutes', by: 'ferry' };
          const fb = this.ferryBetween(here.id, p.id);
          if (fb) { const nx = fb.ship.nextFrom(fb.from, realmNow() / 1000); return { note: `Aboard ${fb.ship.route.ship} from her jetty: ${nx.alongside ? `alongside now, sails in ${Game.wait(nx.wait)}` : `next sails in ${Game.wait(nx.wait)}`}`, by: 'ferry' }; }
          const ft = this.ferryTo(here.id, p.id);
          if (ft) return { note: `The Post to ${ft.home.name}, then ${ft.ship.route.ship} from her jetty`, by: 'ride' };
          const way = this.wayBetween(here, p);
          if (way) { const m = rideMinutes(wayLength(way)); return { note: `About ${m} minute${m === 1 ? '' : 's'} on the cart`, by: 'ride' }; }
          const h = postHours(here, p), packet = this.world.ferries.find((x) => x.route.ticket && x.route.stops.some((q) => q.post === here.id) && x.route.stops.some((q) => q.post === p.id));
          return { note: packet ? `A place on ${packet.route.ship}, and there directly. Or walk aboard her at her jetty for nothing, and see the sea` : `A crossing by boat, ${h} ${h === 1 ? 'hour' : 'hours'}`, by: 'cross' };
        })(),
      })),
    };
  }

  /** Ride the post cart: pay, lose some hours, and wake up at the other stop once its ground has loaded. */
  waymarkFareTo(id: string): number | null {
    const w = waymarks().find((x) => x.id === id);
    if (!w || !this.flag(id) || this.mode !== 'play' || this.dead || this.dialogue) return null;
    if (this.elapsed - this.lastCombat < 5) return null;
    return waymarkFare(this.player.position, w);
  }

/**
   * Home, from anywhere (owner 2026-11-12: "allow players to teleport home"), free, as ESO's travel to your house:
   * the house on your lot, your house in Verandah or on the Mirador, the room you rent, or Wendside Cottage. You
   * arrive inside. Not in a fight, a conversation, a cell or a dungeon run.
   */
  myHomeName(): string | null { return this.myHome()?.name ?? null; }
  /** The owner's house in Verandah: in at the ground floor, the cellar and its chests under your feet. */
  travelOwnerHome(): void {
    if (this.justice.jailed) { this.hud.system('Not from a cell.'); return; }
    if (this.dungeons.run) { this.hud.system('Not from inside a dungeon. Leave it first.'); return; }
    if (this.mode !== 'play' || this.dead || this.dialogue || this.elapsed - this.lastCombat < 5) { this.hud.system('Not just now: not in a fight, and not in the middle of a conversation.'); return; }
    this.dismount(true); this.hud.closeAll(); this.cancelActions(); this.target = null;
    this.save.pos = [-2469.5, 16.05, 2391.5];
    this.save.hour = this.world.sky.hour; this.save.hp = this.hp;
    this.arriving = 'your house above the farm'; this.arrivingBy = 'waymark';
    this.startPlay(false, 'Going home…');
  }
  travelHome(): void {
    if (this.survival?.active) { this.hud.system('Not from the isle. Row home first: Leave, or the button on your result.'); return; }
    const h = this.myHome();
    if (!h && isHomeOwner(this.accountName())) { this.travelOwnerHome(); return; }
    if (!h) { this.hud.system('You have no home yet: buy a house, lease a lot, or rent a room, and you can travel there from the map.'); return; }
    if (this.justice.jailed) { this.hud.system('Not from a cell.'); return; }
    if (this.dungeons.run) { this.hud.system('Not from inside a dungeon. Leave it first.'); return; }
    if (this.mode !== 'play' || this.dead || this.dialogue || this.elapsed - this.lastCombat < 5) { this.hud.system('You can\'t travel home just now (not in a fight, not in a conversation).'); return; }
    this.dismount(true);
    this.hud.closeAll();
    this.cancelActions();
    this.target = null;
    // the middle of the ground floor, a little in from the door side
    this.save.pos = [h.x0 + h.w / 2, h.base + 0.05, h.z0 + h.d / 2];
    this.save.hour = this.world.sky.hour;
    this.save.hp = this.hp;
    this.arriving = h.name.replace(/^your /, '');
    this.arrivingBy = 'waymark';
    this.startPlay(false, 'Going home…');
  }

  /** Go by waymark: pay, and the world loads round the stone. */
  travelWaymark(id: string): void {
    if (this.survival?.active) { this.hud.system('Not from the isle. Row home first: Leave, or the button on your result.'); return; }
    if (this.justice.jailed) { this.hud.system('Not from a cell.'); return; }
    const w = waymarks().find((x) => x.id === id);
    const fare = this.waymarkFareTo(id);
    if (!w || fare === null) { this.hud.system('You can\'t travel by waymark just now (not in a fight, not in a conversation).'); return; }
    if (this.save.marks < fare) { this.hud.system('You don\'t have the marks for that.'); return; }
    this.save.marks -= fare;
    this.sfx('coin');
    this.dismount(true);
    this.hud.closeAll();
    this.cancelActions();
    this.target = null;
    const y = w.ay ?? heightAt(w.ax, w.az) + 1;
    this.save.pos = [w.ax, y + 0.5, w.az];
    this.save.hour = this.world.sky.hour;
    this.save.hp = this.hp;
    this.arriving = w.name;
    this.arrivingBy = 'waymark';
    this.startPlay(false, 'Following the waymarks…');
  }

  /** Into a group dungeon or back out of it: the world loads round the point. */
  /** Down Hollin Ford's privy, and out of the sky over Old Money's lake (data/content/betterMore.ts). */
  private falling = 0; // (1 from the moment you go in; the three on the jetty do the rest)
  mounted(): boolean { return !!this.horse; }
  fallIn(): void {
    this.endDialogue(); this.setFlag('mbFell', Number(this.flag('mbFell') ?? 0) + 1); this.falling = 1; this.sfx('doorOpen', 0.8);
    this.travelInto([FALL_AT.x, FALL_AT.y, FALL_AT.z], -Math.PI / 2, 'Down you go', 'There was a board. It said NO, REALLY.', 'Down the privy…');
  }
  /** Three people on a jetty have been waiting for you. */
  private landIn(): void {
    const first = this.flag('mbFell') === 1, sets = [['“Nine.”', '“Four. The hat.”', '“Nine and a half!”'], ['“Six.”', '“Two.”', '“I had my eyes shut.”'], ['“Ten!”', '“Ten!”', '“Ten! They shouted the whole way!”']], marks = sets[Math.floor(Math.random() * sets.length)];
    this.falling = 0; const P = this.player; P.teleport(P.position.x, Math.max(P.position.y, 14.4), P.position.z); this.rig.yaw = 2.18; this.rig.pitch = 0.16; this.sfx('splash', 1); // (up you come, looking the right way)
    ['om_judge', 'om_judge2', 'om_judge3'].forEach((id, i) => window.setTimeout(() => { const n = this.npcs.find((q) => q.def.id === id); if (n) this.floatAt(n.model.root.position, 2.3, marks[i].replace(/[“”]/g, ''), 'chatter'); }, 1500 + i * 1300));
    this.hud.system(first ? 'You’re in a lake. It’s a private one. There are three people on a jetty, and they’re holding up numbers.' : 'You’re in the lake again. They’ve got better chairs now.'); if (first) this.addXp('melee', 250); this.persist();
  }
  private travelInto(at: [number, number, number], yaw: number, banner: string, sub: string, loading?: string): void {
    this.dismount(true);
    this.hud.closeAll();
    this.cancelActions();
    this.target = null;
    this.save.pos = [at[0], at[1] + 0.05, at[2]];
    this.save.yaw = yaw;
    this.save.hour = this.world.sky.hour;
    this.save.hp = this.hp;
    this.arriving = banner;
    this.arrivingBy = 'dungeon';
    this.arrivingSub = sub;
    this.startPlay(false, loading ?? (sub.startsWith('Group dungeon') ? 'Down the shaft ladder…' : 'Up the ladder…'));
  }

  /** The Group Finder, open at a dungeon (the door, or key P). */
  openFinder(id?: string): void {
    if (id) this.hud.finderAt = id;
    this.hud.show('finder');
  }

  private travelTo(id: string): void {
    if (this.survival?.active) { this.hud.system('Not from the isle. Row home first: Leave, or the button on your result.'); return; }
    const here = POSTS.find((p) => p.id === this.currentPost);
    const there = POSTS.find((p) => p.id === id);
    if (!here || !there || here === there || landOf(here) !== landOf(there) || !postKnown(there, this.save.discovered) || (there.gate && !this.flag(there.gate))) return;
    // The Mewstones ferry is a ship you board, not a ticket: show where she berths
    if (Game.ferryPair(here.id, there.id)) {
      const J = mewJetty(), at: [number, number] = here.id === 'gullmouth' ? [Math.floor(coastX(600)) + 34, 608] : [J.x1 + 1, J.z + 1];
      this.hud.close('travel');
      this.markOnMap(at[0], at[1], 'The ferry\'s berth');
      return;
    }
    // The ferries are ships you board, not tickets: from a stop on her route, where her jetty is and when
    // she sails; from anywhere else, the Post as far as her home port
    {
      const fb = this.ferryBetween(here.id, there.id);
      if (fb) {
        const pier = fb.ship.plan.piers[fb.from], nx = fb.ship.nextFrom(fb.from, realmNow() / 1000);
        this.hud.close('travel');
        this.markOnMap(pier.from[0], pier.from[1], `${fb.ship.route.ship[0].toUpperCase() + fb.ship.route.ship.slice(1)}'s jetty`);
        this.hud.system(`${fb.ship.route.ship[0].toUpperCase() + fb.ship.route.ship.slice(1)} ${nx.alongside ? 'is alongside now and sails' : 'next sails'} for ${fb.ship.route.stops[nx.to].name} in ${Game.wait(nx.wait)}. Walk aboard; she calls at ${fb.ship.route.stops.map((q) => q.name).join(', ')}.`);
        return;
      }
      const ft = this.ferryTo(here.id, there.id);
      if (ft && ft.home.id !== here.id) {
        this.hud.system(`The Post goes as far as ${ft.home.name}. ${ft.ship.route.ship[0].toUpperCase() + ft.ship.route.ship.slice(1)} sails from her jetty there for ${there.name.replace(/ \(.*\)$/, '')}.`);
        this.travelTo(ft.home.id);
        return;
      }
    }
    const fare = this.fareOf(here, there);
    if (this.save.marks < fare || this.dead || this.dialogue) return;
    this.save.marks -= fare;
    this.sfx('coin');
    this.hud.closeAll();
    this.cancelActions();
    this.target = null;
    // On the cart, along the roads, in real time
    const way = this.wayBetween(here, there);
    if (way) {
      this.dismount(true);
      this.post.start(way, this.player.position.y, there.id);
      const st = this.post.seat();
      this.player.position.set(st.x, st.y, st.z);
      this.hud.system(`On the Charter Post to ${there.name}, about ${rideMinutes(wayLength(way))} min. Sit back and watch the country go by; Space or E to get off.`);
      return;
    }
    // No road there (an island): the island packet, the Plover, out of Gullmouth and over the sea, and in to
    // the island's landing (or back the other way). Set down a couple of blocks in front of the sign, facing away from it.
    const fx = Math.sin(there.ry), fz = Math.cos(there.ry);
    // (between two stops on the same island, a short way over land: no voyage)
    const isle = here.harbour && there.harbour && here.harbour.join() === there.harbour.join() ? undefined : ISLAND_COURSES[there.id] ?? ISLAND_COURSES[here.id];
    if (isle && !this.voyage.active) {
      const outward = there.id in ISLAND_COURSES, island: Harbour = { berth: isle.berth, heading: isle.heading };
      const from = outward ? HARBOURS.counties : island, to = outward ? island : HARBOURS.counties;
      this.dismount(true);
      this.voyage.style = { kind: 'cog', wale: '#2f528f', flag: '#d8b04a', name: there.place === 'mc-city' || here.place === 'mc-city' ? 'DUNLIN' : 'PLOVER', banner: [there.place === 'mc-city' || here.place === 'mc-city' ? 'The Dunlin casts off' : 'The Plover casts off', `For ${there.name.split(' (')[0]}`] };
      this.rig.yaw = from.heading + Math.PI;
      this.voyage.depart(from, () => this.voyage.cross(outward ? isle.course : [...isle.course].reverse(), () => {
        this.rig.yaw = to.heading;
        this.voyage.arrive(to, () => {
          const x = there.x + fx * 2, z = there.z + fz * 2;
          this.player.teleport(x, heightAt(x, z) + 1, z);
          this.player.yaw = Math.atan2(fx, fz);
          this.voyage.style = {};
          this.hud.banner(there.name.split(' (')[0], 'Ashore', true);
        });
      }));
      return;
    }
    const x = there.x + fx * 2, z = there.z + fz * 2;
    this.save.pos = [x, heightAt(x, z) + 1, z];
    this.save.yaw = Math.atan2(fx, fz);
    this.save.hp = this.hp;
    this.arriving = there.name;
    this.arrivingBy = 'post';
    this.startPlay(false, here.ferryFrom || there.ferryFrom ? 'Crossing on the ferry…' : 'On the Charter Post…');
  }

  /** The pack opens beside a trader or a station, where there's room for both; on a phone, one panel at a time. */
  // (a phone has room for the one window: the shop has its own Sell tab)
  private showPackBeside(): void { if (innerWidth > (document.body.classList.contains('touch') ? 1000 : 520)) this.hud.show('inv'); }

  /** Where a crafting station stands: the joiner's bench is at the cottage, the rest in Hollin Ford. */
  private stationAt(st: Station): { x: number; y: number; z: number } {
    if (this.stationPos) return this.stationPos;
    if (st === 'bench') return { ...COTTAGE.bench, y: COTTAGE.floor };
    return this.world.structures.interactables.find((i) => i.kind === st)!;
  }

  /** Where the station you're working at stands, when it isn't Hollin Ford's (a town smithy's: world/sites.ts). */
  private stationPos: { x: number; y: number; z: number } | null = null;
  /** Every station anyone can use out in the world. */
  private worldStations: { station: Station; x: number; y: number; z: number }[] = [];
  /** How far you can step from it before the window shuts: a little over where you opened it from. (Four blocks flat shut
   *  Agnes Thew's bench as it opened, from the front of her counter: owner 2026-12-26.) */
  private stationReach = 4;
  openCrafting(st: Station, at?: { x: number; y: number; z: number }): void {
    this.currentStation = st; this.stationPos = at ?? null;
    const s = this.stationAt(st), P = this.player.position;
    this.stationReach = Math.max(4, Math.min(8, Math.hypot(s.x - P.x, s.z - P.z) + 1.5));
    this.hud.show('craft'); this.showPackBeside();
    // (what's in the material storage counts here too)
    void this.bank.lookIn().then(() => { if (this.hud.isOpen('craft')) this.hud.refresh('craft'); });
  }
  startCasting(): void { this.casting = { t: 0, dur: 30 }; }
  get playerName(): string { return this.save.name; }
  /** Human or elf (data/peoples.ts): the story speaks to an elf differently in places (Act VII). */
  race(): 'human' | 'elf' { return this.save.look.race ?? 'human'; }

  /** A night in your own bed: well rested for 30 minutes of play, once every 8 hours. */
  private sleep(): void {
    const last = Number(this.flag('slept') ?? 0), now = Date.now();
    if (now - last < 8 * 3600_000) {
      const h = Math.ceil((8 * 3600_000 - (now - last)) / 3600_000);
      this.hud.system(`You lie down for a while, but you're not tired. Try again in ${h} hour${h === 1 ? '' : 's'}.`);
      return;
    }
    this.setFlag('slept', now);
    this.setFlag('rested', 30 * 60);
    this.hp = this.maxHp;
    this.hud.banner('Well rested', 'A quarter more experience for half an hour', true);
    this.sfx('heal');
    this.hud.refresh();
  }

  /** Your home: the house on your lot once it's built, otherwise Wendside Cottage if you bought it. */
  private myHome(): HomeShape | null {
    const plot = plotShape(readPlot(this.flag('plot')));
    if (plot) return plot;
    const villa = this.myVilla();
    if (villa) return villaShape(villa);
    // A room let by the week is home while the rent is paid
    const t = readTenancy(this.flag('flat'));
    if (t) return t.until > Date.now() ? roomShape(LODGINGS.find((l) => l.id === t.house)!, t.room) : null;
    return this.flag('home') ? COTTAGE_SHAPE : null;
  }

  /**
   * Your other homes (owner 2026-11-13: "a ui/menu like eso to choose what house you want to go to for people that own or
   * rent multiple"): up to three owned, and a let room besides. The one you live in is kept in the old flags (plot, villa,
   * flat, home) so everything that knew one home still does; the others wait here, each with its furniture, and moving
   * into one (the picker on Travel home) swaps them, like ESO's primary residence.
   */
  static readonly MAX_HOMES = 3;
  private readonly homePicker = new HomePicker((n) => this.sfx(n));
  private held(): HeldHome[] {
    const v = this.flag('held');
    const list = Array.isArray(v) ? (v as HeldHome[]).filter((h) => h && typeof h.id === 'string') : [];
    // (a let room whose rent ran out goes back to its landlord; its furniture comes by the Post)
    const live = list.filter((h) => h.kind !== 'room' || (readTenancy(h.tenancy)?.until ?? 0) > Date.now());
    if (live.length !== list.length) {
      for (const h of list) if (!live.includes(h)) { const parcel = [...this.parcel.map((x) => ({ ...x }))]; for (const pc of h.furn ?? []) { const it = (pc as [string])[0]; if (ITEMS[it]) parcel.push({ id: it, n: 1 }); } this.setFlag('parcel', parcel); this.hud.system('The rent ran out on a room you let, and the landlord took it back. Your furniture is waiting at a post box.'); }
      this.setFlag('held', live);
    }
    return live;
  }
  /** Owned homes, the one you live in among them (a let room doesn't count). */
  private ownedCount(): number { return (this.myHomeId() && !(readTenancy(this.flag('flat')) && !this.flag('plot') && !this.flag('villa')) ? 1 : 0) + this.held().filter((h) => h.kind !== 'room').length; }
  /** The home you live in, taken out of the flags (to be kept with the others), or null. */
  private packPrimary(): HeldHome | null {
    const plot = readPlot(this.flag('plot')), villa = this.myVilla(), flat = readTenancy(this.flag('flat')), furn = this.home.pieces();
    let h: HeldHome | null = null;
    if (plot) h = { id: plot.lot, kind: 'lot', furn, plot: this.flag('plot'), blocks: this.flag('lotBlocks') ?? [], stall: !!this.flag('stall') };
    else if (villa) h = { id: villa.id!, kind: 'villa', furn };
    else if (flat) h = { id: `${flat.house}:${flat.room}`, kind: 'room', furn, tenancy: this.flag('flat') };
    else if (this.flag('home')) h = { id: 'cottage', kind: 'cottage', furn };
    for (const k of ['plot', 'lotBlocks', 'stall', 'villa', 'flat', 'home']) this.setFlag(k, null);
    return h;
  }
  private unpackHome(h: HeldHome): void {
    if (h.kind === 'lot') { this.setFlag('plot', h.plot ?? { lot: h.id }); this.setFlag('lotBlocks', h.blocks ?? []); this.setFlag('stall', h.stall ? true : null); }
    if (h.kind === 'villa') this.setFlag('villa', h.id);
    if (h.kind === 'room') { this.setFlag('flat', h.tenancy); this.letPaid = true; }
    this.setFlag('home', Array.isArray(h.furn) ? h.furn : []);
  }
  /** Move into another of your homes: it's the one you live in now, with its furniture; the one you left keeps its own. */
  private moveInto(id: string): boolean {
    const list = this.held(), target = list.find((h) => h.id === id);
    if (!target) return false;
    const cur = this.packPrimary();
    this.unpackHome(target);
    this.setFlag('held', [...list.filter((h) => h !== target), ...(cur ? [cur] : [])]);
    this.homesVer++;
    this.home.render();
    this.hud.refresh();
    this.persist();
    return true;
  }
  /** Your homes for the picker: the one you live in first. */
  homeList(): { id: string; name: string; where: string; current: boolean; kind: HeldHome['kind'] }[] {
    const out: { id: string; name: string; where: string; current: boolean; kind: HeldHome['kind'] }[] = [];
    const cur = this.myHome(), curId = this.myHomeId() ?? (readTenancy(this.flag('flat')) ? 'room' : null);
    const place = (id: string, kind: HeldHome['kind']) => (kind === 'room' ? (LODGINGS.find((l) => l.id === id.split(':')[0])?.town ?? '') : kind === 'lot' ? (LOT_BY_ID.get(id)?.name ?? '') : kind === 'cottage' ? 'Hollin Ford' : (VILLA_BY_ID.get(id) ? villaPlace(VILLA_BY_ID.get(id)!) : ''));
    if (cur && curId) out.push({ id: curId, name: cur.name.replace(/^your /, ''), where: '', current: true, kind: this.flag('plot') ? 'lot' : this.flag('villa') ? 'villa' : this.flag('flat') ? 'room' : 'cottage' });
    // (the owner's own house in Verandah, theirs by their account: owner 2026-11-14, "it says I don't have a home but
    // mine's in Verandah, with the cellar")
    if (isHomeOwner(this.accountName())) out.push({ id: 'owner', name: 'Your house above the farm', where: 'Verandah', current: !cur, kind: 'villa' });
    for (const h of this.held()) {
      const name = h.kind === 'room' ? (() => { const t = readTenancy(h.tenancy); const L = t && LODGINGS.find((l) => l.id === t.house); return L && t ? `${roomsOf(L)[t.room].name}, ${L.name}` : 'A let room'; })() : this.homeName(h.id);
      out.push({ id: h.id, name, where: place(h.id, h.kind), current: false, kind: h.kind });
    }
    return out;
  }
  /** Travel home: straight there with one home, or the picker with several. */
  travelHomeMenu(): void {
    const list = this.homeList();
    if (list.length <= 1) { this.travelHome(); return; }
    this.homePicker.show(list, (id) => this.travelHomeTo(id));
  }
  travelHomeTo(id: string): void {
    if (id === 'owner') { this.travelOwnerHome(); return; }
    const list = this.homeList(), h = list.find((x) => x.id === id);
    if (!h) return;
    if (!h.current && !this.moveInto(id)) return;
    this.travelHome();
  }

  /** Whether the room you rent is paid up (watched, so its furniture goes when the rent runs out). */
  private letPaid = false;

  /** A bed at an inn for the one night: what your own bed does for you, and whatever there is for breakfast (data/lodgings.ts). */
  private nightAt(L: LodgingDef, cost: number): void {
    if (this.save.marks < cost) { this.hud.system(`A night is ${cost} marks and you have ${this.save.marks}.`); this.sfx('fail'); return; }
    this.addMarks(-cost); this.sleep(); this.bump('innNights');
    const k = Number(this.flag('n:innNights') ?? 0), says = NIGHT[L.id] ?? NIGHT.any, food = presentFrom(regionAt(L.x, L.z).a, k);
    this.hud.system(says[k % says.length]);
    if (this.give(food, 1)) this.hud.system(`There’s breakfast with it: ${ITEMS[food].name.charAt(0).toLowerCase() + ITEMS[food].name.slice(1)}.`);
    this.persist();
  }

  /** A lodging room's door: rent it, pay another week, or move into it from another. */
  private roomDoor(house: string, room: number, week = false): void {
    const L = LODGINGS.find((l) => l.id === house)!;
    const name = roomsOf(L)[room].name;
    const t = readTenancy(this.flag('flat'));
    const until = (ms: number) => new Date(ms).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
    if (t && t.house === house && t.room === room) {
      const from = Math.max(Date.now(), t.until);
      if (from - Date.now() >= (MAX_WEEKS - 1) * WEEK) { this.hud.system(`${name} is yours until ${until(t.until)}. The landlord won't take more than ${MAX_WEEKS} weeks ahead.`); return; }
      this.hud.ask(`${name}, ${L.name}: ${t.until > Date.now() ? `paid until ${until(t.until)}` : 'the rent has run out, and the door is shut on your things'}. Pay a week for ${L.rent} marks?`, () => {
        if (this.save.marks < L.rent) { this.hud.system(`A week is ${L.rent} marks and you have ${this.save.marks}.`); this.sfx('fail'); return; }
        this.addMarks(-L.rent);
        this.setFlag('flat', { house, room, until: Math.max(Date.now(), t.until) + WEEK });
        this.sfx('open');
        this.hud.system(`Paid. ${name} is yours until ${until(Math.max(Date.now(), t.until) + WEEK)}.`);
        this.persist();
      }, () => {
        // (owner 2026-11-05: "a player can stop renting a place if they choose")
        this.hud.ask(`Hand back the key to ${name} instead? The rent stops, and the room goes back to the landlord.`, () => { if (this.leaveRoom()) { this.home.render(); this.hud.refresh(); this.persist(); } }, () => {}, 30);
      }, 30);
      return;
    }
    // A room you let but don't live in just now (you live in a house of yours): pay its rent here, or move back in from the map
    const heldRoom = this.held().find((h) => h.kind === 'room' && h.id === `${house}:${room}`);
    if (heldRoom) {
      const ht = readTenancy(heldRoom.tenancy)!;
      this.hud.ask(`${name}, ${L.name}: yours, paid until ${until(ht.until)}. You live elsewhere just now (the map's Travel home moves you back in). Pay a week for ${L.rent} marks?`, () => {
        if (this.save.marks < L.rent) { this.hud.system(`A week is ${L.rent} marks and you have ${this.save.marks}.`); this.sfx('fail'); return; }
        if (Math.max(Date.now(), ht.until) - Date.now() >= (MAX_WEEKS - 1) * WEEK) { this.hud.system(`The landlord won't take more than ${MAX_WEEKS} weeks ahead.`); return; }
        this.addMarks(-L.rent);
        this.setFlag('held', this.held().map((h) => (h === heldRoom ? { ...h, tenancy: { house, room, until: Math.max(Date.now(), ht.until) + WEEK } } : h)));
        this.sfx('open'); this.persist();
      }, () => {}, 30);
      return;
    }
    // (tired: a bed for the night first, and the week if you'd rather)
    if (!week && Date.now() - Number(this.flag('slept') ?? 0) >= 8 * 3600_000) {
      const cost = nightRate(L), asked = Date.now();
      this.hud.ask(`${name}, ${L.name}: free tonight. A bed and breakfast for ${cost} marks? Decline, and you can have it by the week.`, () => this.nightAt(L, cost), () => { if (Date.now() - asked < 29_000) this.roomDoor(house, room, true); }, 30);
      return;
    }
    // (with a house of your own, a let room is kept beside it: owner 2026-11-13, "for people that own or rent multiple")
    const besideHouse = !!(readPlot(this.flag('plot')) || this.myVilla() || (this.flag('home') && !t));
    if (besideHouse && this.held().some((h) => h.kind === 'room')) { this.hud.system(`${name}: to let by the week. You already let a room elsewhere; one at a time.`); return; }
    if (t && this.home.pieces().length) { this.hud.system(`You already rent ${roomsOf(LODGINGS.find((l) => l.id === t.house)!)[t.room].name} at ${LODGINGS.find((l) => l.id === t.house)!.name}. Pick up your furniture there first (Arrange the furniture, then X), and you can move.`); return; }
    this.hud.ask(`${name}, ${L.name}: a room of your own, ${L.rent} marks a week. Furnish it, sleep in it, keep things in the chest.${t ? ' You give up your other room.' : ''} Rent it?`, () => {
      if (this.save.marks < L.rent) { this.hud.system(`A week is ${L.rent} marks and you have ${this.save.marks}.`); this.sfx('fail'); return; }
      this.addMarks(-L.rent);
      if (besideHouse) {
        this.setFlag('held', [...this.held(), { id: `${house}:${room}`, kind: 'room', furn: [], tenancy: { house, room, until: Date.now() + WEEK } }]);
        this.hud.banner(name, `${L.name}, ${L.town}`, true);
        this.hud.system(`The key's yours until ${until(Date.now() + WEEK)}. You still live in your house; the map's Travel home takes you to either.`);
        this.sfx('discover'); this.hud.refresh(); this.persist();
        return;
      }
      this.setFlag('flat', { house, room, until: Date.now() + WEEK });
      if (!Array.isArray(this.flag('home'))) this.setFlag('home', []);
      this.letPaid = true;
      this.home.render();
      this.hud.banner(name, `${L.name}, ${L.town}`, true);
      this.sfx('discover');
      this.hud.system(`The key's yours until ${until(Date.now() + WEEK)}. Inside, use the prompt to arrange furniture; the chest by the wall opens your Charter Bank vault. Pay again at the door any time.`);
      this.hud.refresh();
      this.persist();
    }, () => {}, 30);
  }

  /** Give up a let room (moving into a house of your own): false if its furniture is still out. */
  private leaveRoom(): boolean {
    if (!readTenancy(this.flag('flat'))) return true;
    if (this.home.pieces().length) { this.hud.system('Your furniture is still set out in your rented room. Pick it up first (Arrange the furniture, then X).'); this.sfx('fail'); return false; }
    this.setFlag('flat', null);
    this.setFlag('home', null);
    this.hud.system('You hand back the key to your rented room.');
    return true;
  }

  openExchange(): void {
    this.hud.closeAll();
    this.stallOpenAt = null;
    this.exchange.open();
    this.hud.show('exchange');
    this.showPackBeside();
  }

  openMail(): void {
    this.hud.closeAll();
    this.mailAt = { x: this.player.position.x, z: this.player.position.z };
    this.mail.open();
    this.hud.show('mail');
  }

  accountName(): string | null { return currentAccount()?.user ?? null; }

  openVaultAt(name: string, x: number, z: number): void {
    this.hud.closeAll();
    void this.bank.show(name, x, z);
  }

  openBank(id: string): void {
    const b = BANKS.find((x) => x.id === id);
    if (!b) return;
    this.hud.closeAll();
    void this.bank.show(b.name, b.x, b.z);
  }

  lotAction(id: string): void {
    const lot = LOTS.find((l) => l.id === id)!;
    const mine = readPlot(this.flag('plot'));
    if (mine?.lot === id) { this.hud.closeAll(); this.planner.open(lot, mine.spec); return; }
    const held = this.homesBook?.get(id);
    if (held) { this.hud.system(held.spec ? `${lot.name}: ${held.owner}'s house.` : `${lot.name}: leased to ${held.owner}, not built on yet.`); return; }
    const keepLot = !!this.myHomeId() && this.myHomeId() !== 'cottage' && this.ownedCount() < Game.MAX_HOMES;
    if (this.ownedCount() >= Game.MAX_HOMES) { this.hud.system(`${lot.name}: to let. You hold three homes already, the most anyone may.`); return; }
    if (mine && !keepLot) { this.hud.system(`${lot.name}: to let. You already hold ${LOTS.find((l) => l.id === mine.lot)!.name}.`); return; }
    // Moving out of Wendside Cottage: the Charter takes it back when you lease, empty
    const cottage = this.myHomeId() === 'cottage';
    if (cottage && this.home.pieces().length) { this.hud.system(`${lot.name}: to let. You hold Wendside Cottage: pick up your furniture there first (Arrange the furniture, then X), and the Charter will buy it back when you lease.`); this.sfx('fail'); return; }
    if (this.save.marks < LOT_PRICE) { this.hud.system(`${lot.name}: to let for ninety-nine years, ${LOT_PRICE} marks to the Charter. You have ${this.save.marks}.`); this.sfx('fail'); return; }
    this.hud.ask(`Lease ${lot.name} from the Charter for ${LOT_PRICE} marks?${cottage ? ` The Charter takes Wendside Cottage back and pays you ${this.cottageBack()} for it.` : ''} Then draw up plans and have a house built on it.`, () => {
      if ((readPlot(this.flag('plot')) && !keepLot) || this.save.marks < LOT_PRICE) return;
      this.claimHome(id, () => {
        if ((readPlot(this.flag('plot'))?.lot === id) || this.save.marks < LOT_PRICE) return;
        this.addMarks(-LOT_PRICE);
        this.setFlag('paid:lot', LOT_PRICE);
        if (keepLot || readTenancy(this.flag('flat'))) { const cur = this.packPrimary(); if (cur) this.setFlag('held', [...this.held(), cur]); }
        if (cottage) { const cb = this.cottageBack(); this.addMarks(cb); this.setFlag('home', null); this.hud.system(`You give Wendside Cottage back to the Charter, and Maud Ashby pays you ${cb} marks for it.`); }
        this.setFlag('plot', { lot: id });
        this.hud.banner(lot.name, 'Leased for ninety-nine years', true);
        this.sfx('discover');
        this.hud.refresh();
        this.persist();
        this.planner.open(lot);
      }, cottage ? 'cottage' : null);
    }, () => {}, 30);
  }

  /** A stall at your lot's gate: stock it at your own prices, and anyone passing can buy, you there or not. */
  private stallUp(): void {
    const pl = readPlot(this.flag('plot'));
    if (!pl) return;
    if (!this.homesBook || !this.online.online) { this.hud.system('A stall sells through the realm\'s Exchange book. Play online to keep one.'); this.sfx('fail'); return; }
    this.setFlag('stall', true);
    this.online.homeStall(pl.lot, true);
    this.sfx('open');
    this.hud.system('You put up a stall at your gate. Set out what you\'d sell and at what price: anyone passing can buy, and the takings come to you.');
    this.openStall(pl.lot, this.save.name, true);
    this.persist();
  }
  /** Take your stall down; its stock comes back to your pack. */
  stallDown(): void {
    const pl = readPlot(this.flag('plot'));
    if (!pl || !this.flag('stall')) return;
    this.exchange.clearStall();
    this.setFlag('stall', null);
    this.online.homeStall(pl.lot, false);
    this.hud.close('exchange');
    this.hud.system('You take the stall down. Whatever was on it is coming back to your pack.');
    this.persist();
  }
  // ---------------------------------------------------------------- Market pitches (data/pitches.ts, server/pitches.mjs)

  pitchView() {
    const pt = this.pitchAt ? PITCH_BY_ID.get(this.pitchAt) : undefined;
    if (!pt) return null;
    const h = this.pitchBook?.get(pt.id) ?? null, mine = this.myPitch === pt.id;
    const days = h ? Math.max(0, Math.ceil((h.until - Date.now()) / 864e5)) : 0;
    const other = this.myPitch && !mine ? PITCH_BY_ID.get(this.myPitch)?.name ?? null : null;
    return { id: pt.id, name: pt.name, holder: h?.owner ?? null, mine, other, days, rent: PITCH_RENT, ahead: Math.max(0, PITCH_WEEKS - Math.ceil(days / 7)), online: !!this.online.online && !!this.pitchBook };
  }
  /** Take the pitch, or pay on it: the marks go once the book has said yes. */
  pitchRent(weeks: number): void {
    const v = this.pitchView();
    if (!v || !v.online) { this.hud.system('The market book is kept in the realm. Play online to take a pitch.'); return; }
    const cost = PITCH_RENT * weeks;
    if (this.marks < cost) { this.hud.system(`${weeks === 1 ? 'A week' : `${weeks} weeks`} on a pitch is ${cost} marks, and you have ${this.marks}.`); this.sfx('fail'); return; }
    this.pitchAsk = { id: v.id, weeks, cost };
    this.online.pitchRent(v.id, weeks);
  }
  private pitchRented(id: string, ok: boolean, why: string, owner: string, until: number): void {
    const ask = this.pitchAsk;
    this.pitchAsk = null;
    if (!ask || ask.id !== id) return;
    if (!ok) {
      this.hud.system(why === 'taken' ? `${owner} has just taken that pitch.` : why === 'one' ? 'You already hold a pitch in the market. One to a trader.' : why === 'ahead' ? `The clerk won't take more than ${PITCH_WEEKS} weeks ahead.` : 'The clerk can\'t let you that pitch.');
      this.sfx('fail');
      return;
    }
    const had = this.myPitch === id;
    this.addMarks(-ask.cost);
    this.myPitch = id;
    this.pitchBook?.set(id, { owner: this.save.name, until });
    this.sfx('coin');
    const left = Math.ceil((until - Date.now()) / 864e5);
    this.hud.system(had ? `Paid on: your pitch is yours for ${left} more days.` : `The pitch is yours for ${left} days. Set out what you'd sell and at what price: anyone passing can buy, and the takings come to you.`);
    this.persist();
    if (!had) this.openStall(id, this.save.name, true);
  }
  pitchGive(): void {
    const v = this.pitchView();
    if (!v?.mine) return;
    this.online.pitchGive(v.id);
    this.myPitch = null;
    this.pitchBook?.delete(v.id);
    this.hud.system('You give up the pitch. Whatever was on it is coming back to your pack.');
  }
  pitchStock(): void {
    const v = this.pitchView();
    if (v?.mine) this.openStall(v.id, this.save.name, true);
  }
  private pitchClerk(id: string): void {
    this.pitchAt = id;
    this.playScene('pitch_let', { name: 'Huw Penhallow', title: 'Clerk of the Charter Market', look: { skin: '#d8a882', hair: '#8a847c', hairStyle: 1, facial: 1, eyes: '#4a3a2a', tunic: '#3a3a52', trim: '#c8b070', trousers: '#2a2a32', boots: '#1e1a16', hat: 'cap', hatColor: '#3a3a52', age: 0.7 } as Appearance });
  }

  /** Where the stall whose page is open stands (null: a broker's book). */
  private stallOpenAt: { x: number; z: number } | null = null;
  private openStall(id: string, owner: string, mine: boolean): void {
    if (!this.online.online) { this.hud.system('A stall sells through the realm\'s Exchange book. Play online to trade at one.'); return; }
    this.hud.closeAll();
    const lt = LOT_BY_ID.get(id);
    const mp = PITCH_BY_ID.get(id);
    this.stallOpenAt = lt ? stallAt(lt) : mp ? { x: mp.x, z: mp.z } : { x: this.player.position.x, z: this.player.position.z };
    this.exchange.open({ id, owner, mine });
    this.hud.show('exchange');
    if (mine) this.showPackBeside();
  }

  /** Which home is yours in the book: your lot's id, 'cottage' for Wendside Cottage, or null (a let room isn't in it). */
  myHouseId(): string | null { return this.myHomeId(); }
  private myHomeId(): string | null {
    const plot = readPlot(this.flag('plot'));
    if (plot) return plot.lot;
    const villa = this.myVilla();
    if (villa) return villa.id;
    return this.flag('home') && !readTenancy(this.flag('flat')) ? 'cottage' : null;
  }

  /** Who holds a home (a lot's id, or 'cottage'): the book's word online; offline only your own is known. */
  homeHolder(id: string): string | null {
    if (this.myHomeId() === id) return this.save.name;
    return this.homesBook?.get(id)?.owner ?? null;
  }
  private homeName(id: string): string { const v = VILLA_BY_ID.get(id); return id === 'cottage' ? 'Wendside Cottage' : v ? v.name[0].toUpperCase() + v.name.slice(1) : LOTS.find((l) => l.id === id)?.name ?? id; }
  /** The house on the Mirador that's yours, if one is. */
  private myVilla() { return VILLA_BY_ID.get(String(this.flag('villa') ?? '')) ?? null; }

  /**
   * Buy a house on the Mirador outright from the family selling it. One home to a household, so the one
   * you have goes: Wendside Cottage back to the Charter for what it pays, a lot's lease back to the
   * Charter for half what it cost (the house on it comes down), another villa back to its family for two
   * thirds, a let room simply given up.
   */
  buyVilla(id: string): void {
    const v = VILLA_BY_ID.get(id);
    if (!v) return;
    const name = this.homeName(id);
    if (this.myHomeId() === id) return;
    const held = this.homesBook?.get(id);
    if (held) { this.hud.system(`${name} is ${held.owner}'s.`); return; }
    const was = this.myHomeId(), plot = readPlot(this.flag('plot')), other = this.myVilla();
    if (was && this.home.pieces().length && this.ownedCount() >= Game.MAX_HOMES) { this.hud.system(`Your furniture is still set out at ${this.myHome()?.name ?? 'home'}. Pick it up first (Arrange the furniture, then X), and you can move.`); this.sfx('fail'); return; }
    // (with fewer than three homes, the one you have is kept: you move into the new one, and the map's Travel home takes you to either)
    const keep = !!was && this.ownedCount() < Game.MAX_HOMES;
    const back = keep ? 0 : was === 'cottage' ? this.cottageBack() : plot ? this.lotBack() : other ? this.resaleOf(other) : 0;
    const cost = v.price - back;
    if (this.save.marks < cost) { this.hud.system(`${name}: ${v.price.toLocaleString()} marks${back ? ` (${cost.toLocaleString()} once your home is paid back)` : ''}. You have ${this.save.marks.toLocaleString()}.`); this.sfx('fail'); return; }
    const leaving = keep ? ` You keep ${this.homeName(was!)} too: you'll live in the new one, and can travel to either from the map.` : was === 'cottage' ? ' The Charter takes Wendside Cottage back and pays you ' + this.cottageBack() + '.'
      : plot ? ` The Charter takes back your lease on ${LOT_BY_ID.get(plot.lot)?.name ?? 'your lot'} for ${back} marks, and the house on it comes down.`
      : other ? ` ${this.homeName(other.id!)} goes back to its family for ${back.toLocaleString()}.` : '';
    this.hud.ask(`Buy ${v.name} for ${v.price.toLocaleString()} marks? It's yours for good: furnish it however you like.${leaving}`, () => {
      if (this.myHomeId() === id || this.homesBook?.get(id) || this.save.marks < cost) return;
      if (!keep && readTenancy(this.flag('flat')) && !this.flag('plot') && !this.flag('villa') && !this.leaveRoom()) return;
      this.claimHome(id, () => {
        if (this.myHomeId() === id || this.save.marks < cost) return;
        this.addMarks(-cost);
        this.setFlag('paid:' + id, v.price);
        // (a home you're keeping, or a let room, goes in with your others, furniture and all)
        if (keep || readTenancy(this.flag('flat'))) { const cur = this.packPrimary(); if (cur) this.setFlag('held', [...this.held(), cur]); }
        this.setFlag('plot', null); this.setFlag('lotBlocks', null); this.setFlag('stall', null);
        this.setFlag('villa', id);
        this.setFlag('home', []);
        this.home.render();
        this.hud.banner(name, `Your house ${villaPlace(v)}`, true);
        this.sfx('discover');
        this.hud.system(`${villaSeller(v)[0].toUpperCase() + villaSeller(v).slice(1)} hands you the keys. ${name} is yours: inside, use the prompt to arrange the furniture.`);
        this.hud.refresh();
        this.persist();
      }, keep ? null : was);
    }, () => {}, 30);
  }

/**
   * The owner moved into their own house in Verandah (owner 2026-11-05: "you can release the previous home from
   * my ownership", "refund me the money in marks"): once, for their account, whatever home they held goes back,
   * every mark it cost them paid back (a villa's price, a lot's lease and its builders' wages, the cottage's
   * price), its furniture into the pack (what won't fit, paid for at its worth), and a let room given up.
   */
  private ownerMovesHome(): void {
    if (!isHomeOwner(this.accountName()) || this.flag('ownerHomeMoved')) return;
    if (this.online.online && !this.homesBook) { setTimeout(() => this.ownerMovesHome(), 4000); return; }
    const id = this.myHomeId(), plot = readPlot(this.flag('plot')), villa = this.myVilla(), flat = readTenancy(this.flag('flat'));
    this.setFlag('ownerHomeMoved', 1);
    if (!id && !flat) { this.persist(); return; }
    const name = id ? this.homeName(id) : 'your room';
    const price = villa ? villa.price : plot ? LOT_PRICE + (plot.spec ? costOf(plot.spec).marks : 0) : id === 'cottage' ? COTTAGE.price : 0;
    let worth = 0, back = 0;
    for (const [item] of this.home.pieces()) { if (this.give(item)) back++; else worth += ITEMS[item]?.value ?? 0; }
    if (id && this.homesBook && this.online.online) this.online.homeRelease(id);
    this.setFlag('plot', null); this.setFlag('lotBlocks', null); this.setFlag('stall', null); this.setFlag('villa', null); this.setFlag('home', null);
    if (flat) this.setFlag('flat', null);
    this.addMarks(price + worth);
    this.home.render();
    this.hud.system(`Your house in Verandah is yours now, and ${name} is given up: ${(price + worth).toLocaleString()} marks paid back to you${back ? `, and ${back} piece${back === 1 ? '' : 's'} of furniture in your pack` : ''}.`);
    this.sfx('coin');
    this.hud.refresh();
    this.persist();
  }

/**
   * Homes sold between players (owner 2026-11-05: "allow players to sell homes to other players or back to the city").
   * A house you bought (one of Verandah's, a villa on the Mirador) can go to another player in the world for what you
   * ask: they're asked, they pay, the book of homes puts it in their name, and the marks are yours. Your furniture
   * comes out first; theirs goes in after.
   */
  sellHomeTo(to: string, price: number, furnished = false): void {
    const v = this.myVilla();
    if (!v) { this.hud.system('Only a house you bought outright can be sold to another player (a lot\u2019s lease goes back to the Charter).'); return; }
    if (!this.online.online || !this.homesBook) { this.hud.system('Selling a house to another player needs the realm: you\u2019re playing offline.'); return; }
    if (!to || !Number.isFinite(price) || price < 1) { this.hud.system('Say who to and for how much: /sellhome Name 5000'); return; }
    if (!furnished && this.home.pieces().length) { this.hud.system(`Your furniture is still set out at ${this.homeName(v.id!)}. Pick it up first (Arrange the furniture, then X), or sell it furnished.`); this.sfx('fail'); return; }
    this.online.homeOffer(v.id!, to, Math.floor(price), furnished ? this.home.pieces() : []);
    this.hud.system(`You offer ${this.homeName(v.id!)} to ${to} for ${Math.floor(price).toLocaleString()} marks${furnished && this.home.pieces().length ? `, furnished (${this.home.pieces().length} pieces)` : ''}. They have ten minutes to answer.`);
  }

  private offerAt: { id: string; price: number; from: string } | null = null;
  /** Your group's plot on the public fields, as the realm last sent it (null: no group). */
  private groupPlotTiles: Record<string, GardenTile> | null = null;
  /** A friend's garden you're on as a farm hand (server/gardens.mjs). */
  private handGardenAt: { owner: string; tiles: Record<string, GardenTile>; reap: boolean } | null = null;
  /** Your own garden changed since it was last sent for your farm hands. */
  private handsDirty = true;
  private handsOnline = false;
  /**
   * Farm hands, every few seconds online: your garden sent up while it's open to them; your hands' work taken in when
   * you come into the world; and, on someone else's ground, whether it's a garden you may work.
   */
  private handsTick(): void {
    if (!this.online?.online || this.mode !== 'play' || !this.garden || !this.player) { this.handsOnline = false; return; }
    const open = this.handsOpen();
    if (!this.handsOnline) { this.handsOnline = true; this.handsDirty = true; if (open !== 'off') this.online.gardenGet(); }
    if (this.handsDirty) { this.handsDirty = false; this.online.gardenPut(open === 'off' ? {} : this.garden.homeOnly(), open, this.social.friends(), this.flag('gardenReap') === true); }
    const p = this.player.position;
    this.online.gardenNear(p.x, p.z);
  }
  private handsOpen(): 'off' | 'friends' | 'group' { const v = this.flag('gardenHands'); return v === 'friends' || v === 'group' ? v : 'off'; }
  private homeOffered(id: string, from: string, price: number, furnished = 0): void {
    const name = this.homeName(id);
    this.hud.ask(`${from} offers to sell you ${name} for ${price.toLocaleString()} marks${furnished ? `, furnished as it stands (${furnished} pieces)` : ', empty'}. Buy it?`, () => {
      if (this.myHomeId()) { this.hud.system('You have a home already: sell it or give it up first, and ask them again.'); this.online.homeDecline(id); return; }
      if (this.save.marks < price) { this.hud.system(`${name} is ${price.toLocaleString()} marks and you have ${this.save.marks.toLocaleString()}.`); this.online.homeDecline(id); this.sfx('fail'); return; }
      if (readTenancy(this.flag('flat')) && !this.leaveRoom()) { this.online.homeDecline(id); return; }
      this.offerAt = { id, price, from };
      this.online.homeAccept(id);
    }, () => this.online.homeDecline(id), 60);
  }

  private homeBought(id: string, ok: boolean, price: number, from: string, why: string, pieces: unknown[] = []): void {
    const o = this.offerAt;
    this.offerAt = null;
    if (!ok || !o || o.id !== id) {
      this.hud.system(why === 'sellerAway' ? `${from || 'The seller'} has left the world, so the sale can\u2019t go through.` : why === 'hasHome' ? 'The book has a home in your name already.' : 'That offer is no longer good.');
      return;
    }
    this.addMarks(-price);
    this.setFlag('paid:' + id, price);
    this.setFlag('plot', null); this.setFlag('lotBlocks', null); this.setFlag('stall', null);
    this.setFlag('villa', id);
    // (sold furnished: the seller's pieces come with it, as they stood; anything the game doesn't know is left out)
    const furn = pieces.filter((p): p is Piece => Array.isArray(p) && typeof p[0] === 'string' && !!ITEMS[p[0]]?.furn).slice(0, 400);
    this.setFlag('home', furn);
    this.home.render();
    this.hud.banner(this.homeName(id), `Bought from ${from}${furn.length ? ', furnished' : ''}`, true);
    this.sfx('discover');
    this.hud.system(`${from} hands you the keys. ${this.homeName(id)} is yours for ${price.toLocaleString()} marks: inside, use the prompt to arrange the furniture.`);
    this.hud.refresh();
    this.persist();
  }

  private homeSold(id: string, price: number, to: string, furnished = false): void {
    if (this.flag('villa') !== id) return;
    // (sold furnished, the furniture went with it; sold empty, anything still out comes back to you)
    if (!furnished) this.furnitureBack(false);
    this.setFlag('villa', null);
    this.setFlag('home', null);
    this.addMarks(price);
    this.home.render();
    this.sfx('coin');
    this.hud.system(`${to} has bought ${this.homeName(id)}${furnished ? ', furniture and all' : ''}: ${price.toLocaleString()} marks are yours.`);
    this.hud.refresh();
    this.persist();
  }

/**
   * The Hollin Ford Show (data/farmingFive.ts; the produce show at Harvest Home goes through it too): six classes, a
   * day's entry in each, your best for the class picked for you. Judged on what it is, its grade, your Farming and a
   * little luck, with a family entry if your group is about you; four firsts in a season bring the cup.
   */
  showView(): { id: ShowClass; name: string; says: string; best: { item: string; name: string } | null; today: boolean; place: number }[] {
    const day = Math.floor(Date.now() / 86_400_000), season = showSeason();
    return SHOW_CLASSES.map((c) => {
      const b = this.showBest(c.id);
      return { id: c.id, name: c.name, says: c.says, best: b ? { item: b.item, name: ITEMS[b.item]?.name ?? b.item } : null, today: this.flag(`show:${c.id}:day`) === day, place: Number(this.flag(`show:${season}:${c.id}`) ?? 0) };
    });
  }
  /** The best thing you carry for a class: the one the judges would mark highest. */
  private showBest(cls: ShowClass): { item: string; tier: number; grade: 0 | 1 | 2 } | null {
    const exact = (id: string) => this.inv.slots.reduce((n, s) => n + (s && s.id === id ? s.n : 0), 0);
    let best: { item: string; tier: number; grade: 0 | 1 | 2 } | null = null;
    for (const [id, tier] of Object.entries(showEntries(CROPS)[cls])) {
      const [fine, prize] = BETTER[id] ?? [];
      for (const [item, grade] of [[prize, 2], [fine, 1], [id, 0]] as [string | undefined, 0 | 1 | 2][]) {
        if (!item || exact(item) < 1) continue;
        if (!best || tier + grade * 14 > best.tier + best.grade * 14) best = { item, tier, grade };
      }
    }
    return best;
  }
  showEnter(cls: ShowClass): void {
    const day = Math.floor(Date.now() / 86_400_000), season = showSeason(), c = SHOW_CLASSES.find((x) => x.id === cls);
    if (!c) return;
    if (this.flag(`show:${cls}:day`) === day) { this.hud.system(`You have an entry in ${c.name.toLowerCase()} today already. The judges go round again tomorrow.`); return; }
    const b = this.showBest(cls);
    if (!b) { this.hud.system(`Nothing of yours for ${c.name.toLowerCase()}: ${c.says}.`); this.sfx('fail'); return; }
    if (!this.take(b.item, 1)) return;
    const family = this.social.groupNearby();
    const place = placeOf(judge(b.tier, b.grade, this.level('farming'), family, cls === 'giants'));
    this.setFlag(`show:${cls}:day`, day);
    const name = (ITEMS[b.item]?.name ?? b.item).toLowerCase();
    if (!place) { this.hud.system(`The judges turn your ${name} over, write something, and move on. No card this time: there's always tomorrow.`); this.persist(); return; }
    const was = Number(this.flag(`show:${season}:${cls}`) ?? 0);
    if (!was || place < was) this.setFlag(`show:${season}:${cls}`, place);
    this.give(place === 1 ? 'show_rosette' : place === 2 ? 'show_card_blue' : 'show_card_yellow', 1);
    this.addMarks(PLACE_PAY.marks[place]);
    this.addXp('farming', PLACE_PAY.xp[place]);
    const fair = this.festivals.fest?.id === 'harvest';
    if (fair) this.give('corn_dolly', PLACE_PAY.dollies[place] + (family ? 1 : 0));
    if (place === 1) this.bump('showFirsts');
    this.sfx(place === 1 ? 'discover' : 'coin');
    this.hud.banner(['', 'First prize', 'Second prize', 'Third prize'][place], `${c.name}: your ${name}${family ? ', a family entry' : ''}`, true);
    this.hud.system(`${['', 'First', 'Second', 'Third'][place]} in ${c.name.toLowerCase()} for your ${name}: ${PLACE_PAY.marks[place]} marks${place === 1 ? ' and the rosette' : ' and the card'}${fair ? ', and corn dollies for Harvest Home' : ''}.`);
    // four firsts in a season: the cup
    const firsts = SHOW_CLASSES.filter((x) => Number(this.flag(`show:${season}:${x.id}`) ?? 0) === 1).length;
    if (firsts >= 4 && !this.flag(`show:${season}:cup`)) {
      this.setFlag(`show:${season}:cup`, 1);
      this.give('furn_show_cup', 1);
      this.bump('showCups');
      this.hud.banner('The show cup', `Four firsts at Hollin Ford this ${season.split('-')[1]}`, true);
      this.hud.system('Hester Wragg hands you the show cup and makes you hold it up while everyone claps. It goes on your mantel at home.');
    }
    this.persist();
  }
  /** At the Harvest Home stall: the class your best entry is in, entered for you. */
  private enterShow(): void {
    const open = this.showView().filter((c) => c.best && !c.today);
    if (!open.length) { this.hud.system('The show is for what you grew or made yourself, an entry a class a day: bring something from your garden, your yard or your larder.'); this.sfx('fail'); return; }
    const pick = open.map((c) => ({ c, b: this.showBest(c.id)! })).sort((a, z) => z.b.tier + z.b.grade * 14 - (a.b.tier + a.b.grade * 14))[0];
    this.showEnter(pick.c.id);
  }

  /** Sell your house on the Mirador back to its family, for two thirds of what it cost. */
  /** What a home's seller pays back for it (owner 2026-11-17, the prices rebalanced): half what you paid, and anyone who
   *  bought before the change is paid on the old price, so nobody profits from the rise. */
  private resaleOf(v: { id: string | null; price: number; was?: number }): number {
    const paid = Number(this.flag('paid:' + v.id) ?? 0) || v.was || MIRADOR_WAS[v.id ?? ''] || v.price;
    return Math.round(Math.min(v.price, paid) * VILLA_RESALE);
  }
  private cottageBack(): number { return Math.round(Math.min(COTTAGE.price, Number(this.flag('paid:cottage') ?? 0) || 2500) / 2); }
  private lotBack(): number { return Math.round(Math.min(LOT_PRICE, Number(this.flag('paid:lot') ?? 0) || 2000) / 2); }
  /** At your house's gate: sell it back, or to another player, furnished as it stands or empty. */
  private sellChoice(): void {
    const v = this.myVilla();
    if (!v) return;
    this.playScene('home_sell', { name: villaSeller(v)[0].toUpperCase() + villaSeller(v).slice(1), title: this.homeName(v.id!), look: { skin: '#e0b48e', hair: '#5a4a3a', hairStyle: 1, eyes: '#4a3a2a', tunic: '#2a2a32', trim: '#c8b070', trousers: '#2a2a32', boots: '#1e1a16' } as Appearance });
  }
  /** The chooser's answers (data/content/homeSale.ts). */
  homeSellView(): { name: string; back: number; price: number; pieces: number; online: boolean } | null {
    const v = this.myVilla();
    return v ? { name: this.homeName(v.id!), back: this.resaleOf(v), price: v.price, pieces: this.home.pieces().length, online: !!this.online.online && !!this.homesBook } : null;
  }
  homeSellBack(): void { this.sellVilla(); }
  homeSellToPlayer(furnished: boolean): void {
    const v = this.myVilla();
    if (!v) return;
    this.hud.askLine(`Who are you selling ${this.homeName(v.id!)} to, and for how much? Their name, then the price.`, 'Name 45000', 40, (line) => {
      const m = line.trim().match(/^(.+?)\s+([\d,]+)$/);
      if (!m) { this.hud.system('Their name, a space, then the price: Wren 45000.'); return; }
      this.sellHomeTo(m[1].trim(), Number(m[2].replace(/,/g, '')), furnished);
    });
  }
  sellVilla(): void {
    const v = this.myVilla();
    if (!v) return;
    if (this.home.pieces().length) { this.hud.system(`Your furniture is still set out at ${this.homeName(v.id!)}. Pick it up first (Arrange the furniture, then X).`); this.sfx('fail'); return; }
    const back = this.resaleOf(v);
    this.hud.ask(`Sell ${v.name} back ${v.town ? 'to the town' : 'to its family'} for ${back.toLocaleString()} marks? Someone else can buy it after.`, () => {
      if (this.myVilla() !== v) return;
      if (this.homesBook && this.online.online) this.online.homeRelease(v.id!);
      this.addMarks(back);
      this.setFlag('villa', null);
      this.setFlag('home', null);
      this.home.render();
      this.sfx('coin');
      this.hud.system(`${villaSeller(v)[0].toUpperCase() + villaSeller(v).slice(1)} takes the keys back and counts out ${back.toLocaleString()} marks.`);
      this.hud.refresh();
      this.persist();
    }, () => {}, 30);
  }

  /** Someone else's purchase of your villa got into the book first: the family pays you back in full. */
  private villaLost(id: string, owner: string): void {
    const v = VILLA_BY_ID.get(id);
    if (!v) return;
    this.furnitureBack(false);
    this.setFlag('villa', null);
    this.setFlag('home', null);
    this.addMarks(v.price);
    this.hud.system(`${this.homeName(id)} was sold to ${owner} before your money reached the family. They've paid you back all ${v.price.toLocaleString()} marks, and your furniture is in your pack.`);
    this.hud.refresh();
    this.persist();
  }

  /** Ask the book for a home (giving up the one you're leaving), and act once it's yours. Offline it's yours at once. */
  private claimHome(id: string, then: () => void, leaving: string | null = null, spec?: HouseSpec): void {
    if (!this.homesBook || !this.online.online) { then(); return; }
    if (leaving) this.online.homeRelease(leaving);
    this.pendingClaim = { id, then, leaving };
    this.online.homeClaim(id, spec);
  }

  /**
   * On coming in: your home and the book brought into step. Yours and theirs agree, or the book hears of
   * your home for the first time (homes kept from before there was a book), or someone else was down for
   * it first and you're given the next lot like it, or you were away three months and it lapsed.
   */
  private reconcileHome(mine: string | null, lapsed: string | null, all: string[] = mine ? [mine] : []): void {
    const local = this.myHomeId(), plot = readPlot(this.flag('plot'));
    if (lapsed && lapsed === local) { this.loseHome(local); return; }
    // Your other homes (held besides the one you live in): one that lapsed goes, one the book hasn't heard of is claimed,
    // and the book's own homes in your name that the save doesn't know of are kept beside the rest
    if (lapsed && this.held().some((h) => h.id === lapsed)) { this.setFlag('held', this.held().filter((h) => h.id !== lapsed)); this.hud.system(`You were away three months and more, and the Charter took ${this.homeName(lapsed)} back.`); }
    const heldIds = new Set(this.held().filter((h) => h.kind !== 'room').map((h) => h.id));
    for (const id of heldIds) {
      const b = this.homesBook?.get(id);
      if (!b && this.online.online) this.online.homeClaim(id);
      else if (b && !all.includes(id)) { this.setFlag('held', this.held().filter((h) => h.id !== id)); this.hud.system(`${this.homeName(id)} is ${b.owner}'s now. The Charter kept one book, and they were in it first.`); }
    }
    for (const id of all) {
      if (id === local || heldIds.has(id) || this.homesBook?.get(id)?.granted) continue;
      if (!local) break; // (the first is taken up as your home below)
      if (this.ownedCount() >= Game.MAX_HOMES) { this.online.homeRelease(id); continue; }
      const b = this.homesBook?.get(id);
      const kind: HeldHome['kind'] = id === 'cottage' ? 'cottage' : VILLA_BY_ID.has(id) ? 'villa' : 'lot';
      this.setFlag('held', [...this.held(), { id, kind, furn: [], ...(kind === 'lot' ? { plot: { lot: id, ...(b?.spec ? { spec: b.spec } : {}) }, blocks: b?.blocks ?? [] } : {}) }]);
      heldIds.add(id);
    }
    if (mine && heldIds.has(mine)) mine = local && all.includes(local) ? local : null;
    if (local && mine === local) {
      const held = this.homesBook?.get(local);
      if (plot?.spec && JSON.stringify(held?.spec ?? null) !== JSON.stringify(plot.spec)) this.online.homeSpec(local, plot.spec);
      if (!!held?.stall !== !!this.flag('stall') && plot) this.online.homeStall(local, !!this.flag('stall'));
      return;
    }
    // A home the keeper gave you (/granthome) outranks the one your save had (owner 2026-11-13: "i gave billie eyelash
    // the house but it still says for sale": her save's other home won, and handed the gift back to the town)
    const gift = mine && mine !== local && this.homesBook?.get(mine)?.granted;
    if (gift && (local || readTenancy(this.flag('flat')))) {
      // (the home you had is kept: you live in the gift now, and can go back to the old one from the map)
      const cur = this.packPrimary();
      if (cur) this.setFlag('held', [...this.held(), cur]);
      this.hud.system(`The keeper has given you a home. You live there now; ${cur ? this.homeName(cur.id) : 'your old place'} is still yours, and the map's Travel home will take you to either.`);
    }
    // The book has a home in your name this save doesn't know of (it was leased on another device, say, or given): it's yours
    if (mine && (gift || (!local && !readTenancy(this.flag('flat'))))) {
      const held = this.homesBook?.get(mine), spec = held && mine !== 'cottage' ? readPlot({ lot: mine, spec: held.spec })?.spec : undefined;
      if (mine === 'cottage') this.setFlag('home', this.home.pieces());
      else if (VILLA_BY_ID.has(mine)) { this.setFlag('villa', mine); this.setFlag('home', this.home.pieces()); }
      else this.setFlag('plot', { lot: mine, ...(spec ? { spec } : {}) });
      if (held?.blocks?.length) this.setFlag('lotBlocks', held.blocks);
      if (held?.stall) this.setFlag('stall', true);
      this.persist();
      return;
    }
    // Two homes, one in the book and one in this save, from before the book: both are kept if there's room (above), or the save's stands
    if (mine && mine !== local && !heldIds.has(mine)) this.online.homeRelease(mine);
    if (!local) return;
    const other = this.homesBook?.get(local);
    const lost = (owner: string) => (VILLA_BY_ID.has(local) ? this.villaLost(local, owner) : this.moveHome(local, owner, 0));
    if (!other) { this.pendingClaim = { id: local, then: () => { if (this.flag('stall') && plot) this.online.homeStall(local, true); }, fail: () => lost(this.homesBook?.get(local)?.owner ?? 'someone') }; this.online.homeClaim(local, plot?.spec, plot ? this.flag('lotBlocks') : undefined); return; }
    lost(other.owner);
  }

  /**
   * Two leases on one home from before the Charter kept one book: the one it heard of first stands, and
   * you're given the next free lot like it (on the same estate if there's room, facing the same way if
   * not) with the same house raised on it, or a cottage for Wendside Cottage. Your furniture's in your pack.
   */
  private moveHome(id: string, owner: string, tries: number): void {
    const plot = readPlot(this.flag('plot'));
    const was = LOTS.find((l) => l.id === id);
    const free = LOTS.filter((l) => !this.homesBook?.has(l.id));
    const like = free.find((l) => was && l.estate === was.estate) ?? free.find((l) => was && l.door === was.door) ?? free[0];
    if (!like || tries > 4) { this.hud.system(`The Charter's book has ${owner} down for ${this.homeName(id)}, and no lot free to give you instead. Your home stays as it was for now.`); return; }
    const spec: HouseSpec = plot?.spec ?? { size: 'cottage', floors: 1, wall: 'plaster', roof: 'thatch' };
    this.pendingClaim = {
      id: like.id,
      then: () => {
        this.furnitureBack(false);
        this.setFlag('plot', { lot: like.id, spec });
        this.setFlag('home', []);
        this.setFlag('lotBlocks', null);
        this.setFlag('stall', null);
        this.hud.system(`The Charter's book had ${owner} down for ${this.homeName(id)} before you. Their lease stands, and the Charter has given you ${like.name} instead, with ${plot?.spec ? 'your house' : 'a cottage'} raised on it. Your furniture is in your pack.`);
        this.hud.pin = { x: like.x0 + 7.5, z: like.z0 + 6.5 };
        this.hud.refresh();
        this.persist();
      },
      fail: () => this.moveHome(id, owner, tries + 1),
    };
    this.online.homeClaim(like.id, spec);
  }

  /** Every piece of furniture set out at home, back in the pack (or sent on by the Post if it won't fit). */
  private furnitureBack(post: boolean): void {
    const parcel = this.parcel.map((x) => ({ ...x }));
    for (const [item] of this.home.pieces()) {
      if (!ITEMS[item]) continue;
      if (!post && this.inv.canAdd(item, 1)) { this.inv.add(item, 1); continue; }
      const same = ITEMS[item].stack ? parcel.find((x) => x.id === item) : undefined;
      if (same) same.n++; else parcel.push({ id: item, n: 1 });
    }
    if (parcel.length) this.setFlag('parcel', parcel);
    this.setFlag('home', []);
    this.home.render();
  }

  /** Away three months and more, and the lease lapsed: the Charter has the home back and sent your furniture on by the Post. */
  private loseHome(id: string): void {
    const name = this.homeName(id);
    this.furnitureBack(true);
    this.setFlag('home', null);
    this.setFlag('plot', null);
    this.setFlag('villa', null);
    this.setFlag('lotBlocks', null);
    this.setFlag('stall', null);
    this.hud.system(`You were away three months and more, and the Charter took ${name} back and put it up for sale. Your furniture went ahead by the Charter Post: collect it at any post box.`);
    this.hud.refresh();
    this.persist();
  }

  /** The step outside a held home's front door (for knocking), or null for a lot not built on. */
  private homeDoorOutside(id: string, h: HomeHeld): { x: number; y: number; z: number } | null {
    if (id === 'cottage') return { x: COTTAGE.x0 + Math.floor(COTTAGE.w / 2) + 0.5, y: COTTAGE.floor, z: COTTAGE.z0 + COTTAGE.d + 0.5 };
    const v = VILLA_BY_ID.get(id);
    if (v) { const [dx, dz] = villaDoor(v); return v.doorAt ? { x: dx + 0.5, y: v.base, z: dz + 0.5 } : { x: dx + 0.5, y: v.base, z: dz - 0.7 }; }
    const lot = LOT_BY_ID.get(id), spec = lot && readPlot({ lot: id, spec: h.spec })?.spec;
    if (!lot || !spec) return null;
    const at = housePlace(lot, spec), [dx, dz] = doorCell(at);
    const [nx, nz] = at.door === 's' ? [0, 1] : at.door === 'n' ? [0, -1] : at.door === 'e' ? [1, 0] : [-1, 0];
    return { x: dx + 0.5 + nx * 1.2, y: at.base, z: dz + 0.5 + nz * 1.2 };
  }

  /** The lots round you as the book has them (yours as you've built it), looked at again as you move or anything changes. */
  private syncLots(): void {
    const P = this.player.position, S = this.lotsShown;
    const plot = readPlot(this.flag('plot'));
    // (the blocks you've laid by reference: every change sets a new list)
    const key = `${this.homesVer}|${JSON.stringify(plot)}|${this.visitLot}|${!!this.flag('stall')}`, laid = this.flag('lotBlocks');
    if (key === S.key && laid === S.laid && Math.hypot(P.x - S.x, P.z - S.z) < 16) return;
    S.key = key; S.laid = laid; S.x = P.x; S.z = P.z;
    const list: LotHouse[] = [];
    for (const lot of LOTS) {
      if (Math.abs(lot.x0 + 7 - P.x) > 220 || Math.abs(lot.z0 + 6 - P.z) > 220) continue;
      if (plot?.lot === lot.id) { list.push({ lot, spec: plot.spec ?? null, blocks: readLaid(this.flag('lotBlocks')), owner: this.save.name, locked: false, stall: !!this.flag('stall') }); continue; }
      if (!this.homesBook) continue;
      const h = this.homesBook.get(lot.id);
      list.push({ lot, spec: h ? readPlot({ lot: lot.id, spec: h.spec })?.spec ?? null : null, blocks: h ? readLaid(h.blocks) : [], owner: h?.owner ?? null, locked: this.visitLot !== lot.id, stall: !!h?.stall });
    }
    this.building.sync(list);
    this.lockCottage();
    this.saleBoards();
  }

  /** Wendside Cottage is someone else's and you're not their guest: its door stays shut and the doorway is barred. */
  /** Take down the board on a house or lot someone holds (owner 2026-11-05: it stayed up after buying). */
  private saleBoards(): void {
    const mine = this.myHomeId();
    for (const sg of this.world.saleSigns()) {
      let id = 'cottage';
      const vh = sg.text.startsWith('FOR SALE\nNo. ') ? VERANDAH_HOMES.find((h) => sg.text.split('\n')[1] === h.name) : ESTATE_HOMES.find((h) => sg.text.startsWith(`FOR SALE\n${h.name}\n`));
      if (vh) id = vh.id;
      else if (!sg.text.startsWith('FOR SALE')) {
        let bd = 6;
        for (const l of LOTS) { const f = lotFront(l), d = Math.hypot(f.x - sg.x, f.z - sg.z); if (d < bd) { bd = d; id = l.id; } }
        if (bd >= 6) continue;
      }
      sg.obj.visible = !(mine === id || this.homesBook?.has(id));
    }
  }
  private lockCottage(): void {
    const h = this.homesBook?.get('cottage');
    const lock = !!h && this.myHomeId() !== 'cottage' && this.visitLot !== 'cottage';
    const dx = COTTAGE.x0 + Math.floor(COTTAGE.w / 2), dz = COTTAGE.z0 + COTTAGE.d - 1, V = this.world.voxels;
    if (V.isLoaded(dx, dz)) for (const y of [COTTAGE.floor, COTTAGE.floor + 1]) {
      const b = V.get(dx, y, dz);
      if (lock && b === B.Air) V.set(dx, y, dz, B.Barrier);
      else if (!lock && b === B.Barrier) V.set(dx, y, dz, B.Air);
    }
    for (const d of this.world.doors()) if (Math.abs(d.hinge.x - dx - 0.5) < 1.6 && Math.abs(d.hinge.z - dz - 0.5) < 1.6) d.locked = lock;
    // The houses on the Mirador: every door into one (an empty one stands open for anyone to look round)
    const P = this.player.position;
    for (const v of VILLAS) {
      if (!v.id || Math.abs(v.x0 - P.x) > 200 || Math.abs(v.z0 - P.z) > 200) continue;
      const shut = !!this.homesBook?.get(v.id) && this.myHomeId() !== v.id && this.visitLot !== v.id;
      for (const [x, y0, z] of villaLocks(v)) {
        if (!V.isLoaded(x, z)) continue;
        for (const y of [y0, y0 + 1]) { const b = V.get(x, y, z); if (shut && b === B.Air) V.set(x, y, z, B.Barrier); else if (!shut && b === B.Barrier) V.set(x, y, z, B.Air); }
        for (const d of this.world.doors()) if (Math.abs(d.hinge.y - y0) < 2 && Math.abs(d.hinge.x - x - 0.5) < 1.6 && Math.abs(d.hinge.z - z - 0.5) < 1.6) d.locked = shut;
      }
    }
  }

  /** The builders raise the house: they take the timber, ironwork and wages, and it stands. */
  private buildHouse(lot: Lot, spec: HouseSpec): void {
    const mine = readPlot(this.flag('plot'));
    if (!mine || mine.lot !== lot.id) return;
    const pieces = this.home.pieces();
    if (pieces.length) { this.hud.system(`Your furniture is still set out at ${this.myHome()?.name ?? 'home'}. Pick it up first (Arrange the furniture, then X): the builders won't shift it.`); this.sfx('fail'); return; }
    const cost = costOf(spec);
    for (const [id, n] of Object.entries(cost.items)) if (this.inv.count(id) < n) { this.hud.system(`The builders need ${n} ${ITEMS[id].name} and you have ${this.inv.count(id)}.`); this.sfx('fail'); return; }
    if (this.save.marks < cost.marks) { this.hud.system(`The builders want ${cost.marks} marks and you have ${this.save.marks}.`); this.sfx('fail'); return; }
    const rebuild = !!mine.spec;
    if (!rebuild && !this.leaveRoom()) return;
    const fromCottage = !rebuild && !!this.flag('home');
    for (const [id, n] of Object.entries(cost.items)) this.inv.remove(id, n);
    this.addMarks(-cost.marks);
    if (fromCottage) { const cb = this.cottageBack(); this.addMarks(cb); this.hud.system(`You give Wendside Cottage back to the Charter, and Maud Ashby pays you ${cb} marks for it.`); }
    this.setFlag('plot', { lot: lot.id, spec });
    this.setFlag('home', []);
    if (this.homesBook) this.online.homeSpec(lot.id, spec);
    this.planner.close();
    this.hud.banner(rebuild ? 'Rebuilt' : 'Your house stands', `${lot.name}, the Wendside lots`, true);
    this.sfx('levelUp');
    this.hud.system('The Ansbury builders raise it in an afternoon and leave you the key. Furnish it however you like: inside, use the prompt to arrange the furniture.');
    this.hud.refresh();
    this.persist();
  }

  buyHome(): void {
    const held = this.homesBook?.get('cottage');
    if (held && this.myHomeId() !== 'cottage') { this.hud.system(`Wendside Cottage is ${held.owner}'s now. The Charter has lots to let by every Post town: ask a land clerk.`); return; }
    if (this.myVilla()) { this.hud.system(`You hold ${this.myVilla()!.name} on the Mirador; one home to a household.`); return; }
    if (readTenancy(this.flag('flat')) && !this.leaveRoom()) return;
    if (this.home.owned) return;
    const price = COTTAGE.price;
    if (this.save.marks < price) { this.hud.system(`"Wendside Cottage. Two rooms' worth of floor, a sound roof, a good hearth. ${price} marks to the Charter." You have ${this.save.marks}.`); this.sfx('fail'); return; }
    this.hud.ask(`Buy Wendside Cottage for ${price} marks? It's yours for good: furnish it however you like.`, () => this.claimHome('cottage', () => {
      if (this.home.owned || this.save.marks < price) return;
      this.addMarks(-price);
      this.setFlag('paid:cottage', price);
      this.setFlag('home', []);
      this.home.render();
      this.hud.banner('Wendside Cottage', 'A home of your own', true);
      this.sfx('discover');
      this.hud.system('The key is under the barrel. Buy furniture from Tamsin or Perrin, then use the prompt inside to arrange it.');
      this.hud.refresh();
      this.persist();
    }), () => {}, 30);
  }

  /** Ships of your own, as saved: what she is, how she's painted, how she was left, and whether she's on the bottom. */
  private myShips(): { hull: HullId; livery: Livery; hp: number; sunk?: boolean; design?: string }[] {
    const v = this.flag('ships');
    return Array.isArray(v) ? (v as { hull: HullId; livery: Livery; hp: number; sunk?: boolean; design?: string }[]).filter((x) => x && x.hull in HULLS && x.livery) : [];
  }
  private nearestBerth() { const P = this.player.position; return BERTHS.slice().sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; }
  private defaultLivery(id: HullId): Livery { return { hull: HULL_PAINTS[0], wale: WALE_PAINTS[0], sail: SAIL_CLOTHS[0], name: `${this.save.name}'s ${HULLS[id].name}` }; }

  naval(action: 'hire' | 'build' | 'call' | 'salvage' | 'paint' | 'sail' | 'name' | 'below' | 'refit' | 'hand' | 'prize' | 'load', arg?: string): void {
    const berth = this.nearestBerth(), ships = this.myShips();
    const sailOut = (hull: HullId, livery: Livery, hp?: number, design?: string) => {
      if (this.horse) this.dismount(true);
      this.boat.aboard = false;
      this.sailing.launch(hull, livery, berth.x, berth.z, berth.heading, hp, design);
      this.takeHelm();
      this.sfx('bell' as Sfx, 0.6);
    };
    if (action === 'hire') {
      const id = (arg as HullId) in HULLS ? arg as HullId : 'cutter', h = HULLS[id];
      if (this.save.marks < h.hire) { this.hud.system(`A ${h.name.toLowerCase()} is ${h.hire} marks for the hour.`); this.sfx('fail'); return; }
      this.addMarks(-h.hire);
      this.setFlag('shipHire', { hull: id, until: Date.now() + 3600_000 });
      sailOut(id, { hull: '#3a2a1e', wale: '#7a2a1e', sail: '#efe3c4', name: 'Yard ' + h.name }, h.hp);
      this.hud.system(`The yard's ${h.name.toLowerCase()} is yours for the hour. W and S set and take in sail, A and D the helm. F fires the broadside on the side you're looking at (Z port, C starboard). Mind the wind.`);
      this.persist();
      return;
    }
    // Built or refitted to a design of your own (data/shipParts.ts; the yard's designer, data/content/naval.ts)
    const pay = (marks: number, items: Record<string, number>, what: string): boolean => {
      for (const [it, n] of Object.entries(items)) if (n > 0 && this.inv.count(it) < n) { this.hud.system(`For ${what} the yard needs ${n} ${ITEMS[it]?.name ?? it}, and you have ${this.inv.count(it)}.`); this.sfx('fail'); return false; }
      if (this.save.marks < marks) { this.hud.system(`The yard wants ${marks.toLocaleString()} marks for ${what}, and you have ${this.save.marks.toLocaleString()}.`); this.sfx('fail'); return false; }
      for (const [it, n] of Object.entries(items)) if (n > 0) this.inv.remove(it, n);
      this.addMarks(-marks);
      return true;
    };
    if (action === 'build' && arg && arg.includes(':')) {
      const d = decodeDesign(arg);
      if (!d) return;
      if (ships.length >= 3) { this.hud.system('The yard won\'t lay down a fourth keel for one captain. Three ships is a fleet.'); return; }
      const h = HULLS[d.keel], b = buildShip(d), items: Record<string, number> = { ...h.build.items };
      for (const [it, n] of Object.entries(b.cost.items)) items[it] = (items[it] ?? 0) + n;
      if (!pay(h.build.marks + b.cost.marks, items, `your ${h.name.toLowerCase()}`)) return;
      this.setFlag('ships', [...ships, { hull: d.keel, livery: this.defaultLivery(d.keel), hp: b.hp, design: b.code }]);
      this.setFlag('shipDraft', null);
      this.hud.banner('Launched', `Your ${h.name.toLowerCase()} is in the water, built to your design`, true);
      this.sfx('levelUp');
      this.hud.system('Ask at any shipwright to bring her round, refit her, paint her or name her.');
      this.hud.refresh();
      this.persist();
      return;
    }
    if (action === 'refit') {
      const [si, code] = String(arg ?? '').split('|'), i = Number(si), sh = ships[i], d = decodeDesign(code);
      if (!sh || !d || d.keel !== sh.hull) return;
      if (sh.sunk) { this.hud.system(`The ${sh.livery.name} is on the bottom. Raise her first.`); return; }
      // only what changes is paid for: the new part in every slot that's different
      const old = decodeDesign(sh.design ?? sh.hull + ':')!;
      let marks = 0, changed = 0; const items: Record<string, number> = {};
      for (const s of slotsOf(d.keel)) if (d.parts[s.key] !== old.parts[s.key]) { changed++; const p = PARTS[d.parts[s.key]]; if (!p) continue; marks += p.marks; for (const [it, n] of Object.entries(p.items ?? {})) items[it] = (items[it] ?? 0) + n; }
      if (!changed) { this.hud.system('She\'s built that way already.'); return; }
      if (!pay(marks, items, `the ${sh.livery.name}'s refit`)) return;
      const b = buildShip(d);
      this.setFlag('ships', ships.map((x, k) => (k === i ? { ...x, design: b.code, hp: b.hp } : x)));
      this.setFlag('shipDraft', null); this.setFlag('shipDraftFor', null);
      this.hud.system(`The yard's carpenters go over the ${sh.livery.name}. She's refitted to your design, and sound.`);
      this.sfx('levelUp');
      this.persist();
      return;
    }
    if (action === 'build') {
      const id = (arg as HullId) in HULLS ? arg as HullId : 'cutter', h = HULLS[id];
      if (ships.length >= 3) { this.hud.system('The yard won\'t lay down a fourth keel for one captain. Three ships is a fleet.'); return; }
      for (const [it, n] of Object.entries(h.build.items)) if (this.inv.count(it) < n) { this.hud.system(`For a ${h.name.toLowerCase()} the yard needs ${n} ${ITEMS[it]?.name ?? it}, and you have ${this.inv.count(it)}.`); this.sfx('fail'); return; }
      if (this.save.marks < h.build.marks) { this.hud.system(`The yard wants ${h.build.marks.toLocaleString()} marks for the labour, and you have ${this.save.marks.toLocaleString()}.`); this.sfx('fail'); return; }
      for (const [it, n] of Object.entries(h.build.items)) this.inv.remove(it, n);
      this.addMarks(-h.build.marks);
      this.setFlag('ships', [...ships, { hull: id, livery: this.defaultLivery(id), hp: h.hp }]);
      this.hud.banner('Launched', `Your ${h.name.toLowerCase()} is in the water`, true);
      this.sfx('levelUp');
      this.hud.system('Ask at any shipwright to bring her round, paint her or name her.');
      this.hud.refresh();
      this.persist();
      return;
    }
    // A hand who's signed on: aboard, or ashore
    if (action === 'hand') {
      const h = handOf(String(arg)), list = (k: string) => (Array.isArray(this.flag(k)) ? this.flag(k) as string[] : []);
      if (!h) return;
      if (!list('hands').includes(h.id)) {
        if (this.save.marks < h.fee) { this.hud.system(`${h.name} wants ${h.fee} marks to sign on, and you have ${this.save.marks.toLocaleString()}.`); this.sfx('fail'); return; }
        this.addMarks(-h.fee);
        this.setFlag('hands', [...list('hands'), h.id]); this.setFlag('handsAboard', [...list('handsAboard'), h.id]);
        this.hud.banner(`${h.name} signs on`, h.title, true); this.hud.system(`${h.name}: "${h.says.sign[0]}"`); this.sfx('quest');
      } else if (list('handsAboard').includes(h.id)) { this.setFlag('handsAboard', list('handsAboard').filter((x) => x !== h.id)); this.hud.system(`${h.name} stays ashore.`); }
      else { this.setFlag('handsAboard', [...list('handsAboard'), h.id]); this.hud.system(`${h.name} sails with you. The first you chose go aboard first, as many as there’s room for.`); }
      this.persist();
      return;
    }
    // A load from the yard: which of the three
    if (action === 'load') { const o = this.freight.offers(String(arg).split(':')[0]).find((q) => q.key.endsWith(':' + String(arg).split(':')[1])); if (o) this.freight.take(o); return; }
    if (action === 'prize') {
      const all = this.prizes(), due = all.filter((p) => p.at <= Date.now());
      if (!due.length) return;
      const m = due.reduce((a, p) => a + p.worth, 0);
      this.addMarks(m); this.setFlag('prizes', all.filter((p) => p.at > Date.now()));
      this.hud.system(`The yard counts out ${m.toLocaleString()} marks for the ${due.map((p) => p.name).join(' and the ')}.`); this.sfx('coin' as Sfx); this.persist();
      return;
    }
    const i = Math.max(0, Math.min(ships.length - 1, Number(arg ?? 0) || 0)), sh = ships[i];
    if (!sh) { this.hud.system('You have no ship of your own at the yard.'); return; }
    if (action === 'below') {
      if (sh.sunk) { this.hud.system(`The ${sh.livery.name} is on the bottom. Nobody's sleeping aboard her.`); return; }
      this.hud.closeAll();
      this.hud.system(`The yard's boy rows you out to the ${sh.livery.name} where she lies at her mooring.`);
      this.goBelow(sh.hull, this.player.position.clone());
      return;
    }
    if (action === 'call') {
      if (sh.sunk) { this.hud.system(`The ${sh.livery.name} is on the bottom. The yard can raise her for ${Math.round(HULLS[sh.hull].build.marks * SALVAGE)} marks.`); return; }
      sailOut(sh.hull, sh.livery, sh.hp, sh.design);
      this.setFlag('shipOut', i);
      this.hud.system(`The ${sh.livery.name} comes round to the berth.`);
      return;
    }
    if (action === 'salvage') {
      const cost = Math.round(HULLS[sh.hull].build.marks * SALVAGE);
      if (!sh.sunk) { this.hud.system(`The ${sh.livery.name} is afloat. Nothing to raise.`); return; }
      if (this.save.marks < cost) { this.hud.system(`Raising her is ${cost} marks. You have ${this.save.marks}.`); this.sfx('fail'); return; }
      this.addMarks(-cost);
      this.setFlag('ships', ships.map((x, k) => (k === i ? { ...x, sunk: false, hp: HULLS[x.hull].hp } : x)));
      this.hud.system(`The yard's divers and the sheer hulk have her up. The ${sh.livery.name} is sound again.`);
      this.persist();
      return;
    }
    if (action === 'paint' || action === 'sail' || action === 'name') {
      const L = { ...sh.livery };
      if (action === 'paint') { const k = HULL_PAINTS.indexOf(L.hull); L.hull = HULL_PAINTS[(k + 1) % HULL_PAINTS.length]; L.wale = WALE_PAINTS[(WALE_PAINTS.indexOf(L.wale) + (k % 2 ? 1 : 0) + 1) % WALE_PAINTS.length]; }
      if (action === 'sail') L.sail = SAIL_CLOTHS[(SAIL_CLOTHS.indexOf(L.sail) + 1) % SAIL_CLOTHS.length];
      if (action === 'name') { const names = ['Plover', 'Swift', 'Constance', 'Good Intent', 'Margery', 'Kestrel', 'Second Chance', 'Fair Wind', 'Wren', 'Last Word']; L.name = names[(names.indexOf(L.name) + 1) % names.length]; }
      this.setFlag('ships', ships.map((x, k) => (k === i ? { ...x, livery: L } : x)));
      this.hud.system(action === 'name' ? `She's the ${L.name} now, in gilt on her stern.` : 'The yard\'s painters go over her. She\'ll be dry by morning.');
      this.persist();
    }
  }

  /** Working at a training dummy: what you've put into it since you started, and the best single blow. */
  private practice: { first: number; last: number; total: number; hits: number; best: number; bestCrit: boolean; drawn: number } | null = null;
  private practiced(dmg: number, crit: boolean): void {
    const now = this.elapsed;
    if (!this.practice || now - this.practice.last > PRACTICE_REST) this.practice = { first: now, last: now, total: 0, hits: 0, best: 0, bestCrit: false, drawn: -1 };
    const pr = this.practice;
    pr.last = now; pr.total += dmg; pr.hits++;
    if (dmg > pr.best) { pr.best = dmg; pr.bestCrit = crit; }
  }
  /** The dummy's count over the action bar, a few times a second, gone a while after you stop. */
  private drawPractice(): void {
    const pr = this.practice;
    if (!pr) return;
    const now = this.elapsed;
    if (now - pr.last > PRACTICE_REST) { this.practice = null; this.hud.dpsMeter(null); return; }
    if (now - pr.drawn < 0.25) return;
    pr.drawn = now;
    const secs = Math.max(1, pr.last - pr.first + 0.5), n = (v: number) => Math.round(v).toLocaleString();
    this.hud.dpsMeter(`Training dummy · ${secs.toFixed(1)} s<b>${n(pr.total / secs)}</b>a second<small>${n(pr.total)} in ${pr.hits} blow${pr.hits === 1 ? '' : 's'} · best ${n(pr.best)}${pr.bestCrit ? ' (critical)' : ''} · it's whole again ${PRACTICE_REST} s after you stop</small>`);
  }

  /** The world boss you're on the Group Finder's list for (the realm says), if any. */
  wbSeek: string | null = null;
  private lfgAsk = 0;
  /** Your part in the guild's mission for the week, gathered and sent every few seconds (server/guilds.mjs). */
  private guildParts = new Map<string, number>();
  private guildPartT = 0;
  guildPart(kind: string, n = 1): void {
    const m = this.social?.guild?.mission;
    if (!m || m.done || m.kind !== kind) return;
    this.guildParts.set(kind, (this.guildParts.get(kind) ?? 0) + n);
  }
  private sendGuildParts(dt: number): void {
    if ((this.guildPartT -= dt) > 0 || !this.guildParts.size) return;
    this.guildPartT = 8;
    if (this.online.status === 'online') for (const [k, n] of this.guildParts) for (let left = n; left > 0; left -= 10) this.online.guildMission(k, Math.min(10, left));
    this.guildParts.clear();
  }
  /** The open world's board, as the realm last sent it. */
  lfg: LfgNotice[] = [];
  /** The notices you could put up now: what you're questing, the land you're in, the tower, exploring. */
  lfgChoices(): { kind: string; label: string; region: string }[] {
    const P = this.player.position, reg = REGION_INFO[regionAt(P.x, P.z).a]?.name ?? 'the Counties';
    const q = this.questEntries().find((e) => !e.done && e.tracked !== false && (e.focus || e.story)) ?? this.questEntries().find((e) => !e.done && e.tracked !== false);
    const out = [];
    if (q) out.push({ kind: 'quest', label: `Questing: ${q.name}`, region: reg });
    out.push({ kind: 'region', label: `Anything in ${reg}`, region: reg });
    out.push({ kind: 'tower', label: 'Climbing the Endless Tower', region: 'The Endless Tower' });
    out.push({ kind: 'explore', label: `Exploring ${reg}`, region: reg });
    return out;
  }
  private finderTick = 0;

  /** The cabin you live in aboard: the kind of the ship you last went below in, while you still own one afloat. */
  private cabinHull(): HullId | null {
    const h = this.flag('cabinHull') as HullId | null;
    return h && h in CABINS && this.myShips().some((x) => x.hull === h && !x.sunk) ? h : null;
  }
  /** Whichever home you're standing in: your ship's cabin, or the one ashore. */
  private get homeHere(): Home { return this.cabin.owned && this.cabin.inside(this.player.position) ? this.cabin : this.home; }
  /** Dry land near a point (a berth's water): where you come ashore if your ship isn't there to come up on. */
  private shoreNear(x: number, z: number): THREE.Vector3 {
    for (let r = 0; r <= 80; r += 2) for (let a = 0; a < 16; a++) {
      const qx = Math.floor(x + Math.cos((a / 16) * Math.PI * 2) * r), qz = Math.floor(z + Math.sin((a / 16) * Math.PI * 2) * r);
      const top = this.world.voxels.isLoaded(qx, qz) ? this.world.voxels.groundBelow(qx + 0.5, 140, qz + 0.5) : heightAt(qx, qz);
      if (top > SEA + 0.5) return new THREE.Vector3(qx + 0.5, top + 0.2, qz + 0.5);
    }
    return new THREE.Vector3(x, SEA + 2, z);
  }
  /** Down the companion ladder into her cabin; you come up again where she lies (or ashore by her berth, if she's gone back to the yard). */
  private goBelow(hull: HullId, ashore: THREE.Vector3): void {
    if (this.horse) this.dismount(true);
    if (this.sailing.atHelm) this.offHelm();
    this.cancelActions();
    this.setFlag('cabinHull', hull);
    this.setFlag('cabinBack', [Math.round(ashore.x * 10) / 10, Math.round(ashore.y * 10) / 10, Math.round(ashore.z * 10) / 10]);
    if (!Array.isArray(this.flag('cabin:' + hull))) this.setFlag('cabin:' + hull, []);
    const fx = cabinFixtures(hull);
    this.player.teleport(fx.ladder.x - 1.2, CABIN_BASE + 0.05, fx.ladder.z);
    this.player.velocity.set(0, 0, 0);
    this.player.fallStartY = this.player.position.y;
    this.player.yaw = -Math.PI / 2;
    this.cabin.render();
    this.sfx('open', 0.6);
    if (!this.flag('cabinSeen:' + hull)) {
      this.setFlag('cabinSeen:' + hull, 1);
      this.hud.system(`${CABINS[hull].blurb} It's yours to furnish: Arrange the furniture, as at home. The cot is made up, and the sea chest is your bank.`);
    }
    this.persist();
  }
  private goUp(): void {
    const sh = this.sailing.mine, out = Number(this.flag('shipOut') ?? -1);
    if (sh && sh.sinking < 0 && out >= 0 && this.myShips()[out]?.hull === this.cabinHull()) {
      const at = sh.helm(new THREE.Vector3()), f = sh.fwd;
      this.player.teleport(at.x + f.x * 1.5, at.y + 0.1, at.z + f.z * 1.5);
    } else {
      const b = this.flag('cabinBack');
      const at = Array.isArray(b) && b.length === 3 && b.every((n) => typeof n === 'number') ? new THREE.Vector3(b[0], b[1], b[2]) : this.shoreNear(BERTHS[0].x, BERTHS[0].z);
      this.player.teleport(at.x, at.y, at.z);
    }
    this.player.velocity.set(0, 0, 0);
    this.player.fallStartY = this.player.position.y;
    this.sfx('open', 0.6);
  }

  /** Take the helm of your ship: the camera pulled back to see all of her. */
  private takeHelm(): void {
    const sh = this.sailing.mine;
    if (!sh) return;
    this.cancelActions();
    this.seated = null;
    this.emote = null;
    this.sailing.atHelm = true;
    // (the camera out to see all of her, and as far again on the wheel; it used to be set and then eased straight back in)
    if (!this.rigBeforeHelm) this.rigBeforeHelm = Math.min(18, this.rig.firstPerson ? 8 : this.rig.targetDistance);
    this.rig.far = 16 + sh.hull.len * 1.4;
    if (!this.rig.firstPerson) this.rig.targetDistance = Math.max(this.rig.targetDistance, 7 + sh.hull.len * 0.8);
    sh.helm(this.player.position);
    this.player.velocity.set(0, 0, 0);
  }

  /** Off the helm: onto the shore beside her (she's left moored there), or over the side into the sea. */
  private leaveHelm(to: THREE.Vector3 | null): void {
    const sh = this.sailing.mine;
    this.offHelm();
    const P = this.player;
    if (to) P.teleport(to.x, to.y, to.z);
    else if (sh) { const side = sh.side(1); P.teleport(sh.pos.x + side.x * (sh.hull.beam * 0.5 + 1.5), SEA - 0.5, sh.pos.z + side.z * (sh.hull.beam * 0.5 + 1.5)); }
    P.velocity.set(0, 0, 0);
    P.fallStartY = P.position.y;
    if (!sh) return;
    // Your own ship remembers how she was left; a hired one whose hour is up goes back to the yard
    const out = Number(this.flag('shipOut') ?? -1), ships = this.myShips();
    if (out >= 0 && ships[out]) this.setFlag('ships', ships.map((x, k) => (k === out ? { ...x, hp: Math.round(sh.hp) } : x)));
    const hire = this.flag('shipHire') as { until: number } | null;
    if (hire && hire.until < Date.now() && out < 0) { this.sailing.stow(); this.setFlag('shipHire', null); this.hud.system('The yard\'s boy takes her back round to the berth.'); }
  }

  /** Dry land beside her to step onto: within a few blocks of her side, a little above the sea. */
  private shipShore(): THREE.Vector3 | null {
    const sh = this.sailing.mine;
    if (!sh) return null;
    const V2 = this.world.voxels, r = Math.ceil(sh.hull.beam * 0.5 + 3);
    let best: THREE.Vector3 | null = null, bd = Infinity;
    for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
      const x = Math.floor(sh.pos.x) + dx, z = Math.floor(sh.pos.z) + dz;
      if (!V2.isLoaded(x, z)) continue;
      const g = V2.groundBelow(x + 0.5, SEA + 6, z + 0.5);
      if (g < SEA + 0.5 || g > SEA + 5 || V2.get(x, g - 1, z) === B.Water || isSolid(V2.get(x, g, z)) || isSolid(V2.get(x, g + 1, z))) continue;
      const d = Math.hypot(x + 0.5 - sh.pos.x, z + 0.5 - sh.pos.z);
      if (d < bd) { bd = d; best = new THREE.Vector3(x + 0.5, g, z + 0.5); }
    }
    return best;
  }

  /** A raider sunk by your guns: what floats up, what the Charter pays for it, and the feat. */
  private raiderSunk(id: string, kindName: string, level: number, marks: [number, number], plunder: [string, number, number][], name: string, _at: THREE.Vector3, taken = false): void {
    const m = marks[0] + Math.floor(Math.random() * (marks[1] - marks[0] + 1));
    this.addMarks(m);
    const got: string[] = [];
    if (!taken) for (const [it, a, b] of plunder) { const n = a + Math.floor(Math.random() * (b - a + 1)); if (n > 0 && ITEMS[it] && this.give(it, n)) got.push(`${n} ${ITEMS[it].name}`); }
    // (in kills' worth at your level, as fighting on land is: the XP audit, 2026-11-12; it was a flat level * 18)
    this.addXp('melee', Math.round(killXp(this.level('melee')) * (level >= 40 ? 10 : 8)));
    this.setFlag('raidersSunk', Number(this.flag('raidersSunk') ?? 0) + 1);
    if (name === 'Black Hen' && this.stage('gullMargery') === 'hen' && this.give('margery_bell', 1)) { this.setStage('gullMargery', 'nessa'); this.hud.system(taken ? 'Hanging by the Black Hen’s wheel, with a tea towel over it: a ship’s bell. MARGERY GULLMOUTH, cut round the lip.' : 'Floating up out of the Black Hen as she goes: a ship\'s bell on a broken plank. MARGERY GULLMOUTH, cut round the lip.'); }
    this.setFlag('sunk:' + id, Number(this.flag('sunk:' + id) ?? 0) + 1);
    if (taken) this.setFlag('raidersTaken', Number(this.flag('raidersTaken') ?? 0) + 1);
    this.hud.banner(taken ? `The ${name} strikes her colours` : `The ${name} is going down`, `${kindName}, ${taken ? 'taken' : 'sunk'}`, true);
    this.hud.system(taken ? `There are ${m} marks in her captain’s cabin. Her cargo’s under the hatch.` : `You pick ${m} marks${got.length ? ' and ' + got.join(', ') : ''} out of the wreckage.`);
    this.sfx('quest');
    this.hud.setTracker(this.questEntries());
  }

  // ------------------------------------------------------------------- boarding, and the hands who sail with you
  /** Everyone you've signed on, and who of them sails with you; those gone off with a prize aren't here till she's in. */
  private shipHands(): Hand[] {
    const ids = this.flag('handsAboard'), away = this.flag('handsAway') as { ids: string[]; until: number } | null;
    if (!Array.isArray(ids)) return [];
    const sh = this.sailing.mine, berths = Object.values((sh?.hull as Partial<BuiltShip> | undefined)?.design?.parts ?? {}).includes('berths') ? 1 : 0;
    return (ids as string[]).filter((id) => !(away && away.until > Date.now() && away.ids.includes(id))).map(handOf).filter((h): h is Hand => !!h).slice(0, sh ? MATES[sh.hull.id] + berths : 5);
  }
  /** The nearest ship you might throw a line to, and what's in the way of it. */
  private boardable(): { s: Ship; no: string | null } | null {
    const me = this.sailing.mine;
    if (!me || me.sinking >= 0 || this.boarding.active) return null;
    let best: { s: Ship; no: string | null } | null = null, bd = 60;
    for (const s of this.sailing.ships) { if (!s.npc || s.sinking >= 0 || s.spared) continue; const d = s.pos.distanceTo(me.pos); if (d < bd) { bd = d; best = { s, no: Boarding.ripe(me, s, this.storms.k) }; } }
    return best;
  }
  private boardWord(): string | null {
    const q = this.boardable();
    if (!q) return null;
    const n = q.s.npc!.name;
    if (!q.no) return `Near enough to board the ${n}`;
    if (q.no === 'fast') return 'Take in sail to board her';
    if (q.no === 'storm') return 'Too much sea running to board her';
    if (q.no === 'far') return q.s.hp <= q.s.hull.hp * 0.5 || q.s.rig <= 0.4 ? `The ${n} is beaten. Lay alongside to board her` : null;
    return 'Beat her down to half before you board her';
  }
  cargoOffers(port: string) { return this.freight.offers(port); }
  cargoRoom(): number { return this.freight.room(); }
  shipOut(): boolean { return !!this.sailing.mine; }
  private handTick = 0;
  /** The last boarding of a friend's you were in on: once you're out of it, you're out. */
  private boardSeen = '';
  private sightedAt = -999;
  private updateBoarding(dt: number): void {
    const sh = this.sailing.mine;
    this.boarding.update(dt, sh);
    if (this.sailing.volleys) { this.sailing.volleys = 0; this.freight.fired(); }
    this.freight.update(dt);
    this.calls.update(dt);
    if ((this.handTick -= dt) > 0) return;
    this.handTick = 0.3;
    // What the hands aboard do for her
    if (sh) {
      const H = this.shipHands(), mul = (k: 'reload' | 'mend' | 'turn' | 'speed') => H.reduce((a, h) => a * (h.perk[k] ?? 1), 1), sum = (k: 'repair' | 'upwind') => H.reduce((a, h) => a + (h.perk[k] ?? 0), 0);
      Object.assign(sh.mates, { reload: mul('reload'), mend: mul('mend'), turn: mul('turn'), speed: mul('speed') * this.freight.drag(), repair: sum('repair'), upwind: sum('upwind') });
      const foe = this.sailing.nearestFoe();
      if (foe?.ship.npc && !foe.ship.spared && foe.d < 170 && this.elapsed - this.sightedAt > 90) this.boarding.saySome('sight');
      if (foe?.ship.npc && foe.d < 170) this.sightedAt = this.elapsed;
      if (this.storms.k > 0.45 && Math.random() < 0.006) this.boarding.saySome('storm');
    }
    // Word from the yard: a prize is in
    const prizes = this.prizes();
    for (const p of prizes) if (!p.told && p.at <= Date.now()) { p.told = true; this.setFlag('prizes', prizes); this.hud.system(`The ${p.name} is in, and your hands are back. Any shipwright has ${p.worth.toLocaleString()} marks for you.`); this.sfx('quest'); break; }
    const note = this.boarding.note;
    if (note || this.boardPanel) {
      const all = this.boarding.foes.length, down = this.boarding.foes.filter((e) => !e.alive).length;
      this.boardPanel = note ? { kind: 'event', title: note.title, goal: note.sub, progress: this.boarding.phase === 'won' ? 1 : all ? down / (down + this.boarding.left) : 0, count: this.boarding.phase === 'won' ? 'Taken' : `${down} down` } : null;
      this.hud.setEvent(this.boardPanel ?? this.actPanel ?? this.anglPanel);
    }
  }
  private prizes(): { name: string; worth: number; at: number; told?: boolean }[] { const v = this.flag('prizes'); return Array.isArray(v) ? v as { name: string; worth: number; at: number; told?: boolean }[] : []; }
  /** Her hold, up through the hatch: twice what floats up when she's sunk, and some of it in coin. */
  private plunderShip(s: Ship): void {
    const k = s.npc?.kind;
    if (!k) return;
    const got: string[] = [], m = Math.round((k.marks[0] + Math.random() * (k.marks[1] - k.marks[0])) * 0.6);
    this.addMarks(m);
    for (const [it, a, b] of k.plunder) { const n = (a + Math.floor(Math.random() * (b - a + 1))) * 2; if (n > 0 && ITEMS[it] && this.give(it, n)) got.push(`${n} ${ITEMS[it].name}`); }
    this.hud.system(`Up out of her hold: ${m} marks${got.length ? ', ' + got.join(', ') : ''}.`);
    this.sfx('pickup' as Sfx); this.hud.refresh(); this.persist();
  }
  /** Two of yours take her in to the yard. What's in the way, or null if they're off. */
  private sendPrize(s: Ship): string | null {
    const H = this.shipHands(), busy = this.flag('handsAway') as { until: number } | null;
    if (busy && busy.until > Date.now()) return 'You’ve a prize crew away already. Wait till they’re back.';
    if (H.length < 2) return 'It takes two hands to sail her in, and you’d need them aboard. Sign some on at the quays.';
    const go = H.slice(-2), name = s.npc?.name ?? s.livery.name, worth = Math.round(PRIZE[s.hull.id] * (0.75 + 0.5 * Math.max(0, s.hp / s.hull.hp))), at = Date.now() + PRIZE_MS;
    this.setFlag('handsAway', { ids: go.map((h) => h.id), until: at });
    this.setFlag('prizes', [...this.prizes(), { name, worth, at }]);
    this.hud.system(`${go[0].name} and ${go[1].name} take the ${name} in. They’ll be about twelve minutes, and the yard will give you ${worth.toLocaleString()} marks for her.`);
    this.sfx('bell' as Sfx, 0.6); this.persist();
    return null;
  }
  /** Somebody in your group has lines on a raider near you: the same decks, the same people to fight (or that's over). */
  private boardingBy(name: string, s: Ship, b: BoardState | null): void {
    const B0 = this.boarding;
    if (!B0) return;
    if (!b || typeof b.x !== 'number') { if (B0.active && B0.guest && B0.mine === s) B0.guestOver(); return; }
    const key = `${b.n}@${b.x},${b.z}`;
    if (B0.active || b.w || this.dead || this.boardSeen === key || !(this.social.group?.members ?? []).some((m) => m.name === name) || this.player.position.distanceTo(s.pos) > 140) return;
    const kind = RAIDERS.find((r) => r.id === b.k);
    if (!kind) return;
    const foe = this.sailing.raider(kind, String(b.n).slice(0, 32), s.pos.x, s.pos.z, s.yaw, 0);
    foe.hp = foe.hull.hp * Math.max(0.05, Math.min(1, b.h / 100));
    this.boardSeen = key;
    if (B0.lay(s, foe, b, true)) { this.sailing.drop(foe); return; }
    this.hud.system(`${name} is boarding the ${b.n}. Swim or sail alongside and climb up.`);
  }

  /** Your ship went down under you: you're in the sea where she was; your own goes on the yard's books to be raised. */
  private shipLost(): void {
    this.offHelm();
    const out = Number(this.flag('shipOut') ?? -1), ships = this.myShips();
    if (out >= 0 && ships[out]) this.setFlag('ships', ships.map((x, k) => (k === out ? { ...x, sunk: true, hp: 0 } : x)));
    this.setFlag('shipOut', null);
    this.setFlag('shipHire', null);
    this.freight.lost();
    this.player.velocity.set(0, 0, 0);
    this.hud.system(out >= 0 ? 'She\'s gone. Swim for it. Any shipwright can raise her again, for a tenth of what she cost.' : 'The yard\'s ship is gone, and the yard will want words. Swim for it.');
    this.persist();
  }

  /** The helm's display (ui/shipPanel.ts), in the bar's place while you've the wheel. */
  private updateShipPanel(dt: number): void {
    const sh = this.sailing.mine;
    if (!sh || !this.sailing.atHelm || sh.sinking >= 0) { this.shipPanel.hide(); return; }
    this.shipPanelT -= dt;
    if (this.shipPanelT > 0) return;
    this.shipPanelT = 0.1;
    const w = this.sailing.wind(sh), load = sh.loading(), foe = this.sailing.nearestFoe(), h = sh.hull as Partial<BuiltShip>;
    const to = foe && foe.d < 300 ? Math.atan2(foe.ship.pos.x - sh.pos.x, foe.ship.pos.z - sh.pos.z) : 0;
    // (yaw goes round to port, the dial to starboard)
    this.shipPanel.show({
      name: sh.livery.name, hp: sh.hp, max: sh.hull.hp, rig: sh.rig, sails: sh.sails, knots: Math.max(0, sh.speed * 0.9), wind: sh.yaw - w.dir, force: Math.min(1, w.strength),
      guns: load, chase: h.bowChaser || h.sternChaser ? sh.chaserReload : null,
      foe: foe && foe.d < 300 ? { name: foe.ship.npc?.name ?? foe.ship.remote ?? 'A ship', off: foe.d, bearing: sh.yaw - to } : null, gale: this.storms.k, label: (key) => this.hud.keyLabel(key), word: this.boardWord() ?? this.freight.word(sh.pos.x, sh.pos.z),
    });
  }

  arrangeHome(): void { this.hud.closeAll(); const H = this.cabin.active ? this.cabin : this.homeHere; if (H.active) H.stop(); else H.start(); }

  // =================================================================== XP and items
  addXp(skill: SkillId, amount: number): void {
    this.first('xp:' + skill);
    if (this.social.groupNearby()) amount = Math.round(amount * 1.1);
    // The Pledge: out together with the one you've pledged to
    if (this.social.spouseNearby(this.spouse())) amount = Math.round(amount * 1.1);
    if (Number(this.flag('rested') ?? 0) > 0) amount = Math.round(amount * 1.25);
    // Good company: an hour's more after a while at a town's fire (game/Gatherings.ts)
    const company = this.gatherings?.bonus() ?? 0;
    if (company) amount = Math.round(amount * (1 + company));
    // A town's project, built and open (data/projects.ts): a tenth more at its trade in that country
    const voted = this.councils?.xp(regionAt(this.player.position.x, this.player.position.z).a, skill) ?? 1; if (voted > 1) amount = Math.round(amount * voted);
    const works = this.projects?.bonus(skill, regionAt(this.player.position.x, this.player.position.z).a) ?? 0;
    if (works) amount = Math.round(amount * (1 + works));
    if (skill !== 'melee' && this.mastery('scholar')) amount = Math.round(amount * (1 + this.mastery('scholar')));
    if (!this.writXp && skill !== 'melee') this.dailies.bump(`xp:${skill}`, Math.round(amount));
    const before = this.level(skill);
    this.save.xp[skill] += Math.round(amount);
    const after = this.level(skill);
    this.hud.xpDrop(skill, Math.round(amount));
    if (skill !== 'melee') this.hud.skillXp(skill, this.save.xp[skill]);
    if (after > before) {
      const name = SKILLS.find((s) => s.id === skill)!.name;
      this.hud.banner(`${name} ${after}`, 'Level up', true);
      this.sfx('levelUp');
      this.particles.burst(tmpV.copy(this.player.position).setY(this.player.position.y + 1.2), SKILLS.find((s) => s.id === skill)!.color, 40);
      if (skill === 'melee') {
        this.hp = this.maxHp;
        // A new skill on the bar
        UNLOCK_AT.forEach((lv, i) => {
          if (lv <= before || lv > after) return;
          const s = i === 2 ? this.kit.weaponSkill : i >= 3 ? this.kit.bar[i - 3] : null;
          this.hud.system(`New skill: ${s?.name ?? UNLOCK_NAMES[i]}, on key ${i + 1}.`);
          this.hud.banner(s?.name ?? UNLOCK_NAMES[i], `New skill · key ${i + 1}`, true);
        });
      }
    }
    this.hud.refresh('skills');
  }

  get maxHp(): number { return Math.round((100 + (this.level('melee') - 1) * 6 + this.armour.vigor) * (1 + this.buffSum('hp')) * (1 + this.mastery('hardiness'))); }

  /** A meal's and a drink's good together (data/items.ts buff). */
  private buffSum(k: 'hp' | 'regen' | 'power'): number {
    let n = 0;
    for (const slot of ['food', 'drink'] as const) {
      const b = this.flag('buff:' + slot) as { id: string; left: number } | undefined;
      if (b && b.left > 0) n += ITEMS[b.id]?.buff?.[k] ?? 0;
    }
    return n;
  }
  /** Time the meals and drinks down, and say when one wears off. */
  private tickBuffs(dt: number): void {
    for (const slot of ['food', 'drink'] as const) {
      const b = this.flag('buff:' + slot) as { id: string; left: number } | undefined;
      if (!b || b.left <= 0) continue;
      b.left -= dt;
      if (b.left <= 0) { this.setFlag('buff:' + slot, null); this.hp = Math.min(this.hp, this.maxHp); this.hud.system(`${ITEMS[b.id]?.name ?? 'It'} has worn off.`); }
    }
  }
  /** What's working on you now, for the frame under your health. */
  buffList(): { name: string; left: number; kind: string }[] {
    const out: { name: string; left: number; kind: string }[] = [];
    for (const slot of ['food', 'drink'] as const) {
      const b = this.flag('buff:' + slot) as { id: string; left: number } | undefined;
      if (b && b.left > 0) out.push({ name: ITEMS[b.id]?.name ?? b.id, left: b.left, kind: slot });
    }
    if (this.winded) out.push({ name: 'Winded', left: 0, kind: 'winded' });
    if (this.kit.hidden()) out.push({ name: 'Hidden', left: 0, kind: 'hidden' });
    for (const [id, h] of this.harms) out.push({ name: EFFECTS[id].name + (h.stacks > 1 ? ` ×${h.stacks}` : ''), left: Math.max(0, h.until - this.elapsed), kind: 'harm' });
    return out;
  }

  // ---- Harms (data/effects.ts): what foes' blows leave on you
  /** The harms on you: how deep, until when, when they last ticked, and when they came (for cleansing the newest). */
  private harms = new Map<EffectId, { stacks: number; until: number; tick: number; at: number }>();
  private inflictions = new WeakMap<object, Infliction | null>();
  /** A harm on you, or deeper and fresh again. */
  harm(id: EffectId, secs: number): void {
    const d = EFFECTS[id], h = this.harms.get(id);
    secs *= 1 - this.linePassive('pw_salted');
    if (h) { h.stacks = Math.min(d.max, h.stacks + 1); h.until = this.elapsed + secs; h.at = this.elapsed; }
    else { this.harms.set(id, { stacks: 1, until: this.elapsed + secs, tick: 1, at: this.elapsed }); this.floatAt(this.player.position, 2.8, d.name, 'player'); }
  }
  /** Take off the newest harms (a heal, a Restoration's tick). */
  cleanse(n = 1): number {
    let done = 0;
    for (; done < n && this.harms.size; done++) {
      const [id] = [...this.harms].sort((a, b) => b[1].at - a[1].at)[0];
      this.harms.delete(id);
      this.floatAt(this.player.position, 2.6, 'Cleansed', 'heal');
    }
    return done;
  }
  /** The sum of one number over the harms on you (slow, weak, vuln), or the product (healing). */
  private harmed(k: 'slow' | 'weak' | 'vuln'): number { let v = 0; for (const [id] of this.harms) v += EFFECTS[id][k] ?? 0; return v; }
  private healingTaken(): number { let v = 1 + this.linePassive('pw_sap'); for (const [id] of this.harms) v *= EFFECTS[id].healing ?? 1; return v; }
  /** Harms tick (the ones that hurt, each second) and wear off. */
  private tickHarms(dt: number): void {
    for (const [id, h] of this.harms) {
      if (h.until <= this.elapsed || this.dead) { this.harms.delete(id); continue; }
      const dot = EFFECTS[id].dot;
      if (!dot || (h.tick -= dt) > 0) continue;
      h.tick = 1;
      if (this.dev.god) continue;
      const n = Math.max(1, Math.round(this.maxHp * dot * h.stacks));
      // (something still eating at you keeps you in the fight: no resting it off)
      this.lastCombat = this.elapsed;
      this.hp -= n;
      this.floatAt(this.player.position, 2.0, `-${n}`, 'tick');
      if (this.hp <= 0) { this.die(); return; }
    }
  }
  /** Out of breath: run dry and you trudge until a third of it is back. */
  private winded = false;
  /** Magicka (docs/COMBAT.md): what spells are paid in. Stamina is `energy`. */
  magicka = 100;
  get maxMagicka(): number { return Math.round(POOLS.magicka.max * (1 + this.armour.light * 0.04)); }
  /** Holding the guard up (V): and when it went up, for the perfect block's window. */
  private guarding = false;
  private guardAt = -9;
  /** When the last "not enough" was said, so it isn't said every frame a key is held. */
  private shortAt = -9;
  /** What a skill on the bar costs (slot: 2 the weapon skill, 3 the heal, 4-6 utilities, 7 the elite). */
  skillCost(slot: number): Cost | null {
    const sk = slot === 1 ? this.kit.secondSkill : slot === 2 ? this.kit.weaponSkill : this.kit.bar[slot - 3];
    if (!sk || (slot > 2 && this.kit.isLit(sk.id))) return null; // (lit: it's free)
    const listed = SKILL_COST[sk.id] ?? lineSkill(sk.id)?.cost;
    if (listed) return listed;
    const pool = slot <= 2 ? 'stamina' : CALLING_POOL[this.kit.calling.id] ?? 'stamina';
    return { pool, n: slot === 1 ? 10 : slot === 2 ? 12 : slot === 3 ? SLOT_COST.heal : slot === 7 ? SLOT_COST.elite : SLOT_COST.utility };
  }
  /** Can the skill be paid for now? */
  canPay(c: Cost | null): boolean {
    if (!c) return true;
    // A blood price: Lifeblood first, and it never takes your last
    if (c.pool === 'health') return this.hp - Math.max(0, c.n / 100 - this.kit.lifeblood) * this.maxHp >= 1;
    return (c.pool === 'stamina' ? this.energy : this.magicka) >= c.n;
  }

  /**
   * Everything the armour adds up to (data/armour.ts): defense off each hit, health, energy, roll
   * time, and the weights' own effects (light: skill haste; medium: crits and cheaper rolls; heavy:
   * health, slower energy).
   */
  private get armour() {
    const e = this.save.equip;
    const a = { defense: 0, vigor: 0, wind: 0, roll: 0, crit: 0, rollCost: 25, haste: 1, light: 0, medium: 0, heavy: 0, thorns: 0, swift: 0, wards: {} as Partial<Record<Element, number>> };
    for (const id of [e.head, e.shoulders, e.chest, e.legs, e.hands, e.feet]) {
      const r = id ? ITEMS[id]?.armor : undefined;
      if (!r) continue;
      // Its enchantment, if it has one (data/gear.ts ENCHANTS)
      const en = ITEMS[id!]?.enchant;
      if (en?.id === 'warding') a.vigor += [15, 25, 35][en.tier - 1];
      else if (en?.id === 'vigour') a.wind += [0.05, 0.08, 0.11][en.tier - 1];
      else if (en?.id === 'thorns') a.thorns += [0.06, 0.09, 0.12][en.tier - 1];
      else if (en?.id === 'swift') a.swift = Math.min(0.08, a.swift + [0.02, 0.03, 0.04][en.tier - 1]);
      else if (en && WARD_OF[en.id]) { const el = WARD_OF[en.id]; a.wards[el] = Math.min(WARD_CAP, (a.wards[el] ?? 0) + [0.06, 0.09, 0.12][en.tier - 1]); }
      a.defense += r.defense; a.vigor += r.vigor ?? 0; a.wind += r.wind ?? 0; a.roll += r.roll ?? 0;
      if (r.weight) a[r.weight]++;
    }
    for (const id of [e.ring1, e.ring2, e.neck, e.ear]) {
      const j = id ? ITEMS[id]?.jewel : undefined;
      if (!j) continue;
      a.vigor += j.vigor ?? 0; a.crit += j.crit ?? 0; a.wind += j.wind ?? 0; a.haste += j.haste ?? 0;
    }
    // The shield worn (data/shields.ts): its armour, health and roll count while it's on the arm
    const sh = e.offhand ? shieldStats(ITEMS[e.offhand]) : null;
    if (sh) { a.defense += sh.defense; a.vigor += sh.vigor; a.roll += sh.roll; }
    // A trophy set's piece, one or both (data/trophies.ts)
    for (const t of this.trophies.keys()) { const o = TROPHY_SETS[t].one; a.vigor += o.vigor ?? 0; a.wind += o.wind ?? 0; a.crit += o.crit ?? 0; a.rollCost -= o.rollCost ?? 0; }
    a.haste += a.light * 0.04;
    a.crit += a.medium * 0.015; a.rollCost -= a.medium * 2;
    a.vigor += a.heavy * 12; a.wind -= a.heavy * 0.03;
    return a;
  }

  /** What the gear panel says about the armour worn. */
  armourSummary(): { defense: number; weights: string; set: string | null; trophy: string | null } {
    const a = this.armour;
    const w = (['light', 'medium', 'heavy'] as const).filter((k) => a[k] > 0).map((k) => `${a[k]} ${WEIGHTS[k].name.toLowerCase()} (${WEIGHTS[k].desc})`);
    const s = this.gearSet;
    return { defense: a.defense, weights: w.join('; ') || 'none', set: s, trophy: this.trophy };
  }

  /** Put the worn look on the character, and show it to everyone else. */
  private dress(): void {
    const look = this.wornLook();
    this.player.setAppearance(look, this.scene);
    this.online.setLook(look);
  }
  /**
   * Anything in the pack or worn that the game no longer knows (an old save's, or one made on a newer build than this
   * one) is set aside, not lost: kept under the flag 'setAside' and said in chat, so nothing that reads the pack trips
   * on it (owner 2026-11-13: the pack drew empty and you couldn't move until a refresh).
   */
  private sweepUnknown(): void {
    const aside = [...((this.flag('setAside') as { id: string; n: number }[] | undefined) ?? [])];
    let n = 0;
    this.save.inv.forEach((st, i) => { if (st && !ITEMS[st.id]) { aside.push({ id: st.id, n: st.n }); this.save.inv[i] = null; n++; } });
    const eq = this.save.equip as unknown as Record<string, string | null | undefined>;
    for (const k of Object.keys(eq)) { const id = eq[k]; if (id && !ITEMS[id]) { aside.push({ id, n: 1 }); eq[k] = null; n++; } }
    if (!n) return;
    this.setFlag('setAside', aside.slice(-50));
    this.persist();
    console.warn('set aside', aside);
    this.hud.system(`${n === 1 ? 'Something' : n + ' things'} in your pack the game doesn't know any more (${aside.slice(-n).map((a) => a.id).join(', ')}) ${n === 1 ? 'has' : 'have'} been set aside, so they can be given back. Tell the game's maker.`);
  }
  /** The pack's room: the base slots and whatever the pack you've strapped on adds. */
  private fitPack(): void {
    const want = INV_SIZE + Number(this.flag('packSlots') ?? 0);
    while (this.save.inv.length < want) this.save.inv.push(null);
  }
  /** The pack you wear, for the pack panel; and hiding it (it still holds what it holds). */
  packInfo(): { name: string; slots: number; hidden: boolean } | null {
    const look = Number(this.flag('packLook') ?? 0);
    if (!look) return null;
    const def = Object.values(ITEMS).find((d) => d.pack?.look === look);
    return { name: def?.name ?? 'Pack', slots: Number(this.flag('packSlots') ?? 0), hidden: !!this.flag('hidePack') };
  }
  togglePack(): void { this.setFlag('hidePack', !this.flag('hidePack')); this.dress(); this.hud.refresh(); }
  /** A mastery passive's worth (data/mastery.ts): its points times its share per point. */
  private mastery(id: MasteryId): number {
    const n = readMastery(this.save.flags.mastery)[id] ?? 0;
    return n ? n * MASTERY_BY_ID.get(id)!.per : 0;
  }
  /** Mastery, for its tab on the talent screen. */
  masteryView() {
    const earned = masteryEarned(this.save.xp.melee), put = readMastery(this.save.flags.mastery);
    const spent = Object.values(put).reduce((a, b) => a + (b ?? 0), 0);
    return {
      open: this.level('melee') >= 100, earned: earned.points, next: earned.next, spent, left: earned.points - spent, temple: this.atTemple(),
      sets: MASTERY.map((st) => ({ id: st.id, name: st.name, blurb: st.blurb, icon: st.icon, color: st.color, passives: st.passives.map((d) => ({ id: d.id, name: d.name, n: put[d.id] ?? 0, cap: d.cap, now: d.desc(put[d.id] ?? 0), at: d.desc(Math.min(d.cap, (put[d.id] ?? 0) + 1)) })) })),
    };
  }
  /** A point into a passive (or, at a temple, every point back). */
  masterySpend(id: MasteryId | 'reset'): string | null {
    const v = this.masteryView(), put = readMastery(this.save.flags.mastery);
    if (id === 'reset') {
      if (!v.temple && this.mode === 'play') return 'Mastery is put back at a temple: kneel at the altar of any chapel, the Glass Kirk or the Hall of the Two Stones.';
      this.save.flags.mastery = {};
    } else {
      const d = MASTERY_BY_ID.get(id);
      if (!d) return null;
      if (v.left <= 0) return v.open ? 'No mastery points left. Every so much experience past level 100 is another.' : 'Mastery opens at level 100.';
      if ((put[id] ?? 0) >= d.cap) return `${d.name} is as far as it goes.`;
      this.save.flags.mastery = { ...put, [id]: (put[id] ?? 0) + 1 };
    }
    this.sfx(id === 'reset' ? 'open' : 'click');
    this.hud.refresh();
    this.persist();
    return null;
  }
  /** Horsemanship: your rank, and how far to the next (blocks), for the pack panel. */
  ridingInfo(): { rank: number; next: number | null } {
    const d = Number(this.flag('rideDist') ?? 0), rank = rideRank(d);
    return { rank, next: rank < RIDE_RANKS.length ? RIDE_RANKS[rank] - d : null };
  }
  /** Ground covered in the saddle counts toward horsemanship; a new rank is announced. */
  private rodeOn(dist: number): void {
    if (dist <= 0 || dist > 20) return;
    const was = Number(this.flag('rideDist') ?? 0), now = was + dist;
    this.save.flags.rideDist = now;
    // (your own horse: the road takes it out of her, and gives a little bond back)
    const mid = this.flag('mount') as string;
    if (!this.stolen && !this.lent && mid && this.isSteed(mid)) {
      const st = this.horseState(mid);
      st.stamina = Math.max(0, st.stamina - dist * 0.004);
      st.dirt = Math.min(100, st.dirt + dist * 0.005);
      st.rode += dist;
      if (st.rode >= 1500) { st.rode -= 1500; this.horseBond(mid, st, 1); }
      this.saveHorse(mid, st);
    }
    const a = rideRank(was), b = rideRank(now);
    if (b > a) {
      this.hud.banner(`Horsemanship ${b}`, b >= RIDE_RANKS.length ? 'As good in the saddle as anyone in the realm' : 'A surer seat: a little more pace, and the gallop tires you less', true);
      this.sfx('levelUp');
      this.hud.refresh();
    }
  }
  private rideLast: THREE.Vector3 | null = null;

  // ---------------------------------------------------------------- your horse as a horse (data/horseCare.ts)

  /** A horse of yours by its halter: its name, bond, cores and coat, as they stand now. */
  horseState(id: string): HorseState {
    const v = this.flag('horse:' + id) as HorseState | undefined;
    return settleHorse(v && typeof v === 'object' ? { ...newHorse(), ...v } : newHorse());
  }
  private saveHorse(id: string, st: HorseState): void { this.setFlag('horse:' + id, st); }
  /** What a horse of yours is called. */
  horseName(id: string): string { return this.horseState(id).name ?? ITEMS[id]?.name ?? 'your horse'; }
  /** Bond for care: so much a day and no more. A new level is announced. Returns what was given. */
  private horseBond(id: string, st: HorseState, n: number): number {
    const day = Math.floor(Date.now() / 86_400_000);
    if (st.day !== day) { st.day = day; st.today = 0; }
    const give = Math.max(0, Math.min(n, DAILY_BOND - st.today, 100 - st.bond));
    const was = bondLevel(st.bond);
    st.bond += give; st.today += give;
    const now = bondLevel(st.bond);
    if (now > was) { const l = BOND_LEVELS[now - 1]; this.hud.banner(`Bond ${now}: ${l.name}`, `${st.name ?? ITEMS[id]?.name ?? 'Your horse'}. ${l.gives}`, true); this.sfx('levelUp'); }
    return give;
  }
  /** Her breed's traits (data/horseCare.ts). */
  private traits(id: string) { return traitsOf(id, ITEMS[id]?.rarity, ITEMS[id]?.mount?.breed); }
  /** A horse of yours drawn as she is: her coat as muddy as the road has left it. */
  private steedModel(id: string): CreatureModel {
    const look = mountOf(this.mountKeyOf(id)) ?? ITEMS[id].mount!;
    return mountModel(this.isSteed(id) ? { ...look, coat: muddy(look.coat, this.horseState(id).dirt) } : look);
  }
  /** A blow you took in the saddle: some of it falls on her. Too much, and she goes down under you. */
  private horseHurt(taken: number): void {
    const mid = this.flag('mount') as string;
    if (!this.horse || this.stolen || this.lent || !mid || !this.isSteed(mid) || taken <= 0) return;
    const st = this.horseState(mid);
    st.health = Math.max(0, st.health - (taken / Math.max(1, this.maxHp)) * 100 * hurtShare(st, this.traits(mid)));
    if (st.health <= 0) {
      st.downAt = Date.now();
      this.saveHorse(mid, st);
      const h = this.horse;
      this.dismount(true);
      h.setAnim('sit');
      this.hud.banner(this.asIts(mid, `${st.name ?? 'Your horse'} is down`), forHorse('A tonic gets her up, or rest', this.horseMale(mid)), true);
      this.horseSay(mid, `${st.name ?? 'Your horse'} goes down under you and throws you clear. She's hurt: give her a horse tonic from any stable, or let her rest (${Math.round(DOWN_MS / 60000)} minutes) and she'll get up on her own.`);
      this.audio.mount(ITEMS[mid]?.mount?.breed, 'call', 0.8);
      return;
    }
    if (st.health < 25 && Math.random() < 0.3) this.horseSay(mid, `${st.name ?? 'Your horse'} is hurt and stumbling. Get her out of this.`);
    this.saveHorse(mid, st);
  }
  /** Her saddlebags, where she stands: goods kept in them stay with her. */
  private openSaddlebags(): void {
    const pk = this.parked;
    if (!pk || !this.isSteed(pk.id)) return;
    const st = this.horseState(pk.id), at = pk.model.root.position, key = `bags:${pk.id}`;
    this.hud.closeAll();
    void this.bank.show(`${st.name ?? ITEMS[pk.id]?.name ?? 'Your horse'}: the saddlebags`, at.x, at.z, {
      title: `${st.name ?? ITEMS[pk.id]?.name ?? 'Your horse'}: the saddlebags`, kinds: bagsOf(st, this.traits(pk.id)), note: forHorse('What you put in her saddlebags stays with her, wherever she goes.', this.horseMale(pk.id)),
      load: () => ({ ...((this.flag(key) as Record<string, number> | undefined) ?? {}) }),
      save: (items) => this.setFlag(key, items),
    });
  }
  /** Put the next saddle you own on her (and after the last, the plain one she came with). */
  private changeSaddle(): void {
    const pk = this.parked;
    if (!pk || !this.isSteed(pk.id)) return;
    const st = this.horseState(pk.id), own = Object.keys(SADDLES).filter((k) => this.inv.count(k) > 0);
    const order = [undefined, ...own], i = order.indexOf(st.saddle);
    st.saddle = order[(i + 1) % order.length];
    this.saveHorse(pk.id, st);
    this.hfxT = 0;
    this.sfx('equip');
    this.horseSay(pk.id, st.saddle ? `You put the ${SADDLES[st.saddle].name.toLowerCase()} on ${st.name ?? 'her'}. ${SADDLES[st.saddle].desc}` : `You put ${st.name ?? 'her'} back in the plain saddle she came with.`);
  }
  /** Your own horse not under you, for everyone else to see (owner 2026-11-27: "cant see others mounts following them"): standing where you left her, or coming at a run to your whistle. */
  private steedShown(): { key: string; x: number; y: number; z: number; yaw: number; run: boolean } | null {
    const h = this.coming ?? this.parked;
    if (!h || this.horse) return null;
    const p = h.model.root.position;
    return { key: this.mountKeyOf(h.id), x: p.x, y: p.y, z: p.z, yaw: h.model.root.rotation.y, run: h === this.coming };
  }
  /** Is this halter a horse (not a wagon)? */
  private isSteed(id: string): boolean { return !!ITEMS[id]?.mount && !ITEMS[id]!.mount!.wagon; }
  /** A stallion (or stag, ram, bull) rather than a mare: as you chose at the stable, or as the halter falls. */
  horseMale(id: string): boolean { return !!sexesOf(id) && parseMountKey(this.mountKeyOf(id)).male; }
  /** A line about this horse, he or she as the horse is (data/horseCare.ts forHorse). */
  private horseSay(id: string, text: string): void { this.hud.system(forHorse(this.asIts(id, text), this.horseMale(id))); }
  /** "Your horse" is a griffin, if that's what it is. */
  private asIts(id: string, text: string): string { const w = mountWord(ITEMS[id]?.mount?.breed); return w === 'horse' ? text : text.replace(/\b([Yy]our) horse\b/g, `$1 ${w}`); }
  /** Pat, brush or feed your horse where she stands. */
  private tendHorse(how: 'pat' | 'brush' | 'feed', feed?: string): void {
    const pk = this.parked;
    if (!pk || !this.isSteed(pk.id)) return;
    const st = this.horseState(pk.id), name = st.name ?? 'She';
    let line = '';
    if (how === 'pat') {
      if (Date.now() - st.patted < 60_000) { this.horseSay(pk.id, `${name} leans into your hand, but she's had her fuss for now.`); return; }
      st.patted = Date.now();
      const g = this.horseBond(pk.id, st, 1);
      line = `You run a hand down ${st.name ? st.name + "'s" : 'her'} neck and talk to her. She blows warm air into your collar.${g ? '' : ' (She has had all the fuss a day can hold. The bond grows again tomorrow.)'}`;
      this.doAnim = { st: 'petting', left: 2.2 };
    } else if (how === 'brush') {
      if (st.dirt < 10) { this.horseSay(pk.id, `${name} is as clean as she gets.`); return; }
      st.dirt = 0;
      const g = this.horseBond(pk.id, st, 2);
      line = `You brush ${st.name ?? 'her'} down, neck to tail, and the road comes out of her coat in clouds. She shuts her eyes.${g ? '' : ' (The bond grows again tomorrow.)'}`;
      this.doAnim = { st: 'petting', left: 2.6 };
      this.particles.dust(pk.model.root.position, 10);
      // (she looks it: her coat drawn clean)
      this.saveHorse(pk.id, st);
      const fresh = this.steedModel(pk.id), old = pk.model;
      fresh.root.position.copy(old.root.position); fresh.root.rotation.y = old.root.rotation.y;
      this.scene.remove(old.root); this.scene.add(fresh.root); pk.model = fresh;
    } else if (feed) {
      const f = FEEDS[feed];
      if (!f || this.inv.count(feed) <= 0) return;
      this.inv.remove(feed, 1);
      if (st.downAt && feed === 'horse_tonic') { st.downAt = undefined; pk.model.setAnim('idle'); }
      st.health = Math.min(100, st.health + f.health);
      st.stamina = Math.min(100, st.stamina + f.stamina);
      if (f.bond) this.horseBond(pk.id, st, f.bond);
      line = f.line;
      this.doAnim = { st: 'gather', left: 1.4 };
      this.hud.refresh('inv');
    }
    this.saveHorse(pk.id, st);
    this.audio.mount(ITEMS[pk.id]?.mount?.breed, 'rest', 0.5);
    if (line) this.horseSay(pk.id, line);
  }
  horseInfo() {
    const pk = this.parked;
    if (!pk || !this.isSteed(pk.id)) return null;
    const st = this.horseState(pk.id), lvl = bondLevel(st.bond), nx = BOND_LEVELS[lvl];
    return {
      name: st.name ?? ITEMS[pk.id]?.name ?? 'Your horse', named: !!st.name, level: lvl, levelName: BOND_LEVELS[lvl - 1].name, next: nx ? Math.max(1, Math.round(nx.at - st.bond)) : null,
      health: st.health, stamina: st.stamina, dirt: st.dirt, healthWord: coreWord(st.health, 'health'), staminaWord: coreWord(st.stamina, 'stamina'), coat: coatWord(st.dirt),
      feeds: Object.keys(FEEDS).filter((k) => this.inv.count(k) > 0).map((k) => ({ id: k, label: `${ITEMS[k]?.name ?? k} (${this.inv.count(k)})` })),
      down: !!st.downAt, kind: this.traits(pk.id).kind, male: this.horseMale(pk.id),
      traits: (({ pace, wind, tough }) => `pace ${pace}, wind ${wind}, toughness ${tough} of 5`)(this.traits(pk.id)),
      saddle: st.saddle ? SADDLES[st.saddle].name : 'the plain saddle', saddles: Object.keys(SADDLES).filter((k) => this.inv.count(k) > 0).length,
      bags: bagsOf(st, this.traits(pk.id)),
    };
  }
  horseTend(how: 'pat' | 'brush' | 'feed' | 'bags' | 'saddle', feed?: string): void {
    if (how === 'bags') { this.openSaddlebags(); return; }
    if (how === 'saddle') { this.changeSaddle(); return; }
    this.tendHorse(how, feed);
  }
  horseRename(): void { this.nameHorse(); }
  /** Your horse, in the talk panel (data/content/horseCare.ts: the tree 'myhorse'). */
  private talkToHorse(): void {
    const pk = this.parked;
    if (!pk || !this.isSteed(pk.id)) return;
    const st = this.horseState(pk.id), at = pk.model.root.position;
    const speaker = { id: 'myhorse', talking: false, def: { id: 'myhorse', name: st.name ?? ITEMS[pk.id]?.name ?? 'Your horse', title: `Bond ${bondLevel(st.bond)} · ${BOND_LEVELS[bondLevel(st.bond) - 1].name}`, schedule: [{ from: 0, to: 24, at: [at.x, at.z], face: [at.x, at.z], anim: 'idle' }] }, pos: at.clone() } as unknown as Npc;
    this.startDialogue(speaker);
  }
  /** How she is: name, bond, cores and coat, in words. */
  private checkHorse(): void {
    const pk = this.parked;
    if (!pk || !this.isSteed(pk.id)) return;
    const st = this.horseState(pk.id), lvl = bondLevel(st.bond), next = BOND_LEVELS[lvl];
    const name = st.name ?? ITEMS[pk.id]?.name ?? 'Your horse';
    this.horseSay(pk.id, `${name}: bond ${lvl} of 4, ${BOND_LEVELS[lvl - 1].name}${next ? ` (${Math.round(next.at - st.bond)} to go to ${next.name})` : ''}. ${coreWord(st.health, 'health')[0].toUpperCase() + coreWord(st.health, 'health').slice(1)}, ${coreWord(st.stamina, 'stamina')}, and ${coatWord(st.dirt)}.${st.health < 50 || st.stamina < 50 ? ' Feed her: apples, carrots, or hay and oats from any stable.' : ''}${st.dirt >= 40 ? ' A brush would do her good.' : ''}`);
    this.saveHorse(pk.id, st);
  }
  private nameHorse(): void {
    const pk = this.parked;
    if (!pk || !this.isSteed(pk.id)) return;
    const male = this.horseMale(pk.id);
    this.hud.askLine(forHorse('What will you call her?', male), male ? 'Bram' : 'Bess', 16, (raw) => {
      const n = cleanPetName(filterLanguage(raw));
      if (!n) { this.hud.system('A name of two letters or more, please: letters, spaces, an apostrophe or a hyphen.'); return; }
      const st = this.horseState(pk.id); st.name = n; this.saveHorse(pk.id, st);
      this.audio.mount(ITEMS[pk.id]?.mount?.breed, 'call', 0.6);
      this.horseSay(pk.id, `${n} it is. She flicks an ear at it, which you decide is a yes.`);
    });
  }
  /** Your whistle: she comes to you from where she stands, or, far off or out of mind, from just out of sight. */
  private whistleHorse(id: string): void {
    const P = this.player.position, st = this.horseState(id), lvl = bondLevel(st.bond);
    const reach = [120, 200, 320, 99999][lvl - 1];
    let model: CreatureModel;
    if (this.parked?.id === id && this.parked.model.root.position.distanceTo(P) < reach && this.world.voxels.isLoaded(this.parked.model.root.position.x, this.parked.model.root.position.z)) {
      model = this.parked.model;
      this.parked = null;
    } else {
      if (this.parked?.id === id) { this.scene.remove(this.parked.model.root); this.parked = null; }
      model = this.steedModel(id);
      // (from just out of sight behind you)
      const back = this.player.facing + Math.PI, r = 28;
      const x = P.x + Math.sin(back) * r, z = P.z + Math.cos(back) * r;
      model.root.position.set(x, this.world.voxels.groundBelow(x, P.y + 12, z), z);
      this.scene.add(model.root);
    }
    if (this.coming) this.scene.remove(this.coming.model.root);
    this.coming = { id, model, t: 0 };
    this.setFlag('mount', id);
    this.sfx('whistle', 0.7);
    setTimeout(() => this.audio.mount(ITEMS[id]?.mount?.breed, 'call', 0.6), 700);
    this.hud.system(this.asIts(id, `You whistle for ${st.name ?? 'your horse'}.`));
  }
  /** Her run in to your whistle: at a canter, quicker the better she knows you, and she stops at your shoulder. */
  private updateComing(dt: number): void {
    const c = this.coming;
    if (!c) return;
    c.t += dt;
    const P = this.player.position, at = c.model.root.position;
    const dx = P.x - at.x, dz = P.z - at.z, d = Math.hypot(dx, dz);
    const lvl = bondLevel(this.horseState(c.id).bond), pace = 8.5 + lvl * 1.2;
    if (d < 2.4 || c.t > 40) {
      c.model.setAnim('idle');
      this.parked = { id: c.id, model: c.model };
      this.coming = null;
      this.audio.mount(ITEMS[c.id]?.mount?.breed, 'rest', 0.6);
      this.horseSay(c.id, `${this.horseName(c.id)} is here. G to ride, or E to see to her.`);
      return;
    }
    const step = Math.min(d - 2.2, pace * dt);
    at.x += (dx / d) * step; at.z += (dz / d) * step;
    at.y += (this.world.voxels.groundBelow(at.x, at.y + 3, at.z) - at.y) * Math.min(1, dt * 10);
    let dy = Math.atan2(dx, dz) - c.model.root.rotation.y;
    while (dy > Math.PI) dy -= Math.PI * 2;
    while (dy < -Math.PI) dy += Math.PI * 2;
    c.model.root.rotation.y += dy * Math.min(1, dt * 6);
    c.model.setAnim(d > 6 ? 'run' : 'walk');
    c.model.update(dt, pace);
  }
  /** Your helm and gloves: shown, or hidden (they still guard you). */
  gearShown(): { head: boolean; hands: boolean } { return { head: !this.flag('hideHead'), hands: !this.flag('hideHands') }; }
  toggleGearShown(slot: 'head' | 'hands'): void {
    const k = slot === 'head' ? 'hideHead' : 'hideHands';
    this.setFlag(k, !this.flag(k));
    this.dress();
    this.hud.refresh();
    this.persist();
  }

  /** The look the character shows: their own, with what they're wearing over it. */
  private wornLook(): Appearance { return Game.wornLookOf(this.save); }
  /** Any character's look as they stand, armour and its dyes over their own (the character list shows this too: owner
   *  2026-11-14, "dye colors dont show on char select screen"). */
  static wornLookOf(save: SaveData): Appearance {
    const e = save.equip, flags = save.flags ?? {};
    const look: Appearance = { ...save.look };
    const dyeOf = (slot: string) => { const d = flags['gdye:' + slot]; return d && typeof d === 'object' ? (d as { main?: string; trim?: string }) : {}; };
    // (the outfit's piece in each slot, or what's worn there; and every slot in the chest's colours, if asked: data/looks.ts)
    const chestId = shownIn('chest', e?.chest, flags);
    const match = flags.matchChest && !flags.outfitOff ? chestColours(chestId ? ITEMS[chestId]?.armor?.look : undefined, dyeOf('chest')) : null;
    for (const slot of ['chest', 'shoulders', 'legs', 'hands', 'feet', 'head'] as const) {
      // (a helm or gloves you'd rather not see still guard you: they just aren't drawn)
      if ((slot === 'head' && flags.hideHead) || (slot === 'hands' && flags.hideHands)) continue;
      const id = shownIn(slot, e?.[slot], flags);
      const l = id ? ITEMS[id]?.armor?.look : undefined;
      if (l) Object.assign(look, dyeLook(slot, l, match && slot !== 'chest' ? match : dyeOf(slot)));
    }
    // (a cloak you'd rather not show keeps its colour and design for when it's back on)
    if (flags.hideCape) { look.cape = null; look.capeDesign = null; }
    look.jewels = e ? jewelsWorn(ITEMS, e) : undefined;
    // (the pack on your back goes with the look, so everyone else sees it too)
    look.pack = flags.hidePack ? 0 : Number(flags.packLook ?? 0);
    // (the pet's name and what it wears go with the look, so everyone sees them: data/petCare.ts)
    const ps = save.look.pet ? flags['petSt:' + save.look.pet] as PetState | undefined : undefined;
    const on = ps ? cosOf(ps) : {};
    look.petDress = ps ? { name: ps.name, collar: ps.collar, neck: on.neck, head: on.head, back: on.back, neckCol: ps.neckCol ?? (on.neck === 'neckerchief' ? ps.wearColor : undefined), headCol: ps.headCol ?? (on.head && !ps.head ? ps.wearColor : undefined), backCol: ps.backCol, low: spirits(ps) < 30 } : null;
    return look;
  }
  /** The dyes on a worn slot (data/gearDyes.ts). */
  private gearDye(slot: DyeSlot): { main?: string; trim?: string } {
    const v = this.save.flags['gdye:' + slot];
    return v && typeof v === 'object' ? (v as { main?: string; trim?: string }) : {};
  }
  gearDyes(): Record<DyeSlot, { main?: string; trim?: string }> {
    return Object.fromEntries(DYE_SLOTS.map((k) => [k, this.gearDye(k)])) as Record<DyeSlot, { main?: string; trim?: string }>;
  }
  /** Every dye you can use on armour: the common ones and the ones you've found. */
  dyePalette(): { name: string; hex: string }[] {
    const found = Object.keys(this.save.flags).filter((k) => k.startsWith('dye:')).map((k) => ({ name: String(this.save.flags[k] === true ? 'Found dye' : this.save.flags[k]), hex: k.slice(4) }));
    return [...STARTER_DYES, ...found.filter((d) => !STARTER_DYES.some((x) => x.hex === d.hex))];
  }
  /** Dye one channel of a worn slot (null washes it back to the piece's own colour, free). */
  dyeGear(slot: DyeSlot, channel: DyeChannel, hex: string | null): void {
    if (!DYE_SLOTS.includes(slot)) return;
    const cur = { ...this.gearDye(slot) };
    if (hex) {
      if (!this.dyePalette().some((d) => d.hex === hex)) return;
      if (cur[channel] === hex) return;
      if (this.mode === 'play' && this.save.marks < DYE_COST) { this.toast(`Dyeing costs ${DYE_COST} marks.`); this.sfx('fail'); return; }
      if (this.mode === 'play') this.save.marks -= DYE_COST;
      cur[channel] = hex;
    } else delete cur[channel];
    this.setFlag('gdye:' + slot, cur.main || cur.trim ? cur : undefined);
    if (!cur.main && !cur.trim) delete this.save.flags['gdye:' + slot];
    this.keepOutfit();
    this.sfx('click');
    this.dress();
    this.persist();
    this.hud.refresh();
  }
  /** The equipped weapon's and helm's traits (gear is horizontal: see GEAR_BUDGET in items.ts). */
  private get blade() { return this.save.equip.weapon ? ITEMS[this.save.equip.weapon].weapon : undefined; }
  private get helm() { return this.save.equip.head ? ITEMS[this.save.equip.head].armor : undefined; }
  /** The regional set bonus in force (GEAR_SETS), if both pieces match. */
  private get gearSet() { return activeSet(this.save.equip); }
  /** The trophy sets worn (data/trophies.ts), and how many pieces of each. */
  private get trophies() { const e = this.save.equip; return trophiesWorn(e.head ? ITEMS[e.head] : undefined, e.shoulders ? ITEMS[e.shoulders] : undefined); }
  /** The trophy set whose move is in force: both its pieces worn. */
  private get trophy(): TrophyId | null { for (const [t, n] of this.trophies) if (n >= 2) return t; return null; }
  /** When each trophy's move last went off; the Mainspring's turns; the Long Stair's steps. */
  private trophyAt: Partial<Record<TrophyId, number>> = {};
  private spring = 0;
  private stair = { n: 0, until: 0 };
  /** A trophy set's move on a blow you landed (data/trophies.ts). */
  private trophyHit(tr: TrophyId, e: Enemy, raw: number, crit: boolean, sprung: boolean): void {
    const ready = (secs: number) => this.elapsed - (this.trophyAt[tr] ?? -999) >= secs;
    const P = this.player.position;
    if (tr === 'mainspring') {
      if (sprung) {
        const away = tmpV2.copy(e.pos).sub(P).setY(0);
        if (away.lengthSq() > 0.01 && !e.def.elite) e.knock.addScaledVector(away.normalize(), 9);
        this.particles.burst(tmpV2.copy(e.pos).setY(e.pos.y + 1), '#ffc860', 22);
        this.floatAt(e.pos, e.model.plateHeight + 1.1, 'Sprung!', 'crit');
        this.rig.addShake(0.2);
        this.sfx('hitHeavy', 0.8);
      } else if (++this.spring === 10) { this.floatAt(P, 2.6, 'Wound tight', 'heal'); this.sfx('click', 0.8); }
    } else if (tr === 'glim' && crit && ready(6)) {
      this.trophyAt[tr] = this.elapsed;
      this.particles.burst(tmpV2.copy(e.pos).setY(e.pos.y + 0.8), '#9fe8ff', 28);
      this.chaining = true;
      for (const o of [...this.enemies]) if (o.alive && o.pos.distanceTo(e.pos) < 4) { this.dealDamage(o, raw * 0.5, false, true, ENCHANT_ELEMENT.frost); o.slowLeft = Math.max(o.slowLeft, 3); }
      this.chaining = false;
      this.floatAt(e.pos, e.model.plateHeight + 1.1, 'Starfall', 'crit');
      this.sfx('crit', 0.5);
    } else if (tr === 'warden' && e.alive && e.state === 'windup' && ready(10)) {
      // Shut the door: the blow you caught it winding up for doesn't come
      this.trophyAt[tr] = this.elapsed;
      e.stun = 1.5;
      this.chaining = true;
      this.dealDamage(e, raw * 0.5, false, true);
      this.chaining = false;
      this.particles.sparks(tmpV2.copy(e.pos).setY(e.pos.y + 1), 14, '#d8b050');
      this.floatAt(e.pos, e.model.plateHeight + 1.1, 'Shut!', 'crit');
      this.sfx('hitHeavy', 0.8);
    } else if (tr === 'reeve') {
      // The motion's carried: the fifth blow in a row on one foe sticks it, and everything by it, in tar
      this.tarred = this.tarred.e === e ? { e, n: this.tarred.n + 1 } : { e, n: 1 };
      if (this.tarred.n >= 5) {
        this.tarred = { e: null, n: 0 };
        this.chaining = true;
        for (const o of [...this.enemies]) if (o.alive && o.pos.distanceTo(e.pos) < 3) { this.dealDamage(o, raw * 0.5, false, true); o.slowLeft = Math.max(o.slowLeft, 4); }
        this.chaining = false;
        this.particles.burst(tmpV2.copy(e.pos).setY(e.pos.y + 0.5), '#2a2420', 26);
        this.floatAt(e.pos, e.model.plateHeight + 1.1, 'Carried!', 'crit');
        this.sfx('hitHeavy', 0.7);
      }
    } else if (tr === 'pale' && crit && ready(10)) {
      // Breathe in: pale fire, out in front of you
      this.trophyAt[tr] = this.elapsed;
      const yaw = this.player.yaw, fx = Math.sin(yaw), fz = Math.cos(yaw);
      this.chaining = true;
      for (const o of [...this.enemies]) {
        if (!o.alive) continue;
        const dx = o.pos.x - P.x, dz = o.pos.z - P.z, d = Math.hypot(dx, dz);
        if (d > 7 || (d > 0.6 && (dx * fx + dz * fz) / d < 0.6)) continue;
        this.dealDamage(o, raw * 0.75, false, true);
      }
      this.chaining = false;
      for (let k = 1; k <= 7; k++) this.particles.burst(tmpV2.set(P.x + fx * k, P.y + 1.1, P.z + fz * k), k % 2 ? '#ffd8a0' : '#fff4e0', 6 + k);
      this.floatAt(P, 2.7, 'Breathe in', 'crit');
      this.sfx('hitHeavy', 0.7);
    } else if (tr === 'oldking' && ready(8)) {
      this.trophyAt[tr] = this.elapsed;
      const yaw = this.player.yaw, fx = Math.sin(yaw), fz = Math.cos(yaw);
      for (const o of [...this.enemies]) {
        if (!o.alive) continue;
        const dx = o.pos.x - P.x, dz = o.pos.z - P.z, d = Math.hypot(dx, dz);
        if (d > 5 || (d > 0.6 && (dx * fx + dz * fz) / d < 0.45)) continue;
        this.dealDamage(o, raw, false, true);
      }
      for (let k = -4; k <= 4; k++) this.particles.sparks(tmpV2.set(P.x + Math.sin(yaw + k * 0.27) * 2.6, P.y + 1, P.z + Math.cos(yaw + k * 0.27) * 2.6), 5, '#9fe8ff');
      this.floatAt(P, 2.7, 'The king\'s sweep', 'crit');
      this.rig.addShake(0.18);
      this.sfx('hitHeavy', 0.7);
    }
  }
  private get fx(): Set<NamedFx> {
    const e = this.save.equip, worn = [e.weapon, e.head, e.chest, e.legs, e.hands, e.feet], key = worn.join('|');
    if (key !== this.fxKey) {
      this.fxKey = key;
      this.fxSet = new Set(worn.map((id) => (id ? ITEMS[id]?.named?.fx : undefined)).filter((f): f is NamedFx => !!f));
    }
    return this.fxSet;
  }
  /** How fast you swing: the weapon, the calling's haste, and a fury after a kill. */
  private get pace(): number { return (this.blade?.speed ?? 1) * this.kit.attackSpeed() * (this.furyUntil > this.elapsed ? 1.25 : 1) * (this.stair.until > this.elapsed && this.trophy === 'longstair' ? 1 + 0.03 * this.stair.n : 1); }
  /** A drop: weapons and armour come rolled (data/gear.ts), anything else as it is. */
  private dropped(id: string, source: DropSource): string { const d = ITEMS[id]; return d ? this.atMyLevel(unidentified(rollGear(d, source), (k) => ITEMS[k]), source === 'mob' ? 2 : 0) : id; }
  /** Gear made at your level (data/gear.ts levels): a drop, a piece from the bench, a quest's reward, the shops'. A
   *  creature's plain drops come at your level or a little under; an elite's or a boss's at your level. Named pieces and
   *  anything not worn come as they are. */
  atMyLevel(id: string, under = 0): string {
    const d = ITEMS[id];
    if (!d || d.stack || !(d.weapon || d.armor) || d.named || id === 'worn_sword') return id;
    return withLevel(id, this.level('melee') - Math.floor(Math.random() * (under + 1)));
  }
  /** Whether you're the level to wear a piece. */
  private canWear(id: string): boolean { return (ITEMS[id]?.ilvl ?? 1) <= this.level('melee'); }
  /** A named piece has dropped: the realm numbers it, if any are left (server/uniques.mjs). Offline there's
   *  no count to keep, so none drop. */
  private claimNamed(id: string): void {
    if (this.online.status !== 'online') return;
    if (this.inv.freeSlots() < 1) { this.hud.system('Something glints in what\'s left of it, but your pack is full.'); return; }
    this.online.uClaim(id);
  }
  private healSelf(n: number): void {
    const h = Math.min(this.maxHp - this.hp, Math.round(n * this.healingTaken()));
    if (h > 0 && !this.dead) { this.hp += h; this.floatAt(this.player.position, 2.2, `+${h}`, 'heal'); }
  }

  private sfx(name: Sfx, vol = 1): void { this.audio.play(name, vol); }
  hear(name: Sfx): void { this.sfx(name); }
  /** A sound at a place in the world: from its side, and duller the further off it is. */
  private soundAt(name: Sfx, at: { x: number; y: number; z: number }, vol = 1, big = 1): void { this.audio.playFrom(name, at.x, at.y, at.z, vol, big); }
  /** The swing and the blow of the weapon in your hand. */
  private get weaponSfx(): ReturnType<typeof weaponSounds> { return weaponSounds(this.blade ? this.blade.model?.family ?? 'sword' : undefined); }
  /** A skill going off this moment: its school's own sound is about to play, so the kit's stand-ins (a bell, a growl) keep quiet. */
  private firing: string | null = null;
  /** Everyone else's feet: how far each has come since their last step. */
  private readonly strides = new WeakMap<object, { x: number; z: number; run: number; st?: string; t?: number }>();
  private tread(who: object, at: THREE.Vector3, stride: number, reach: number, vol: number, name?: Sfx): void {
    const P = this.player.position, dx = at.x - P.x, dz = at.z - P.z;
    if (dx * dx + dz * dz > reach * reach || Math.abs(at.y - P.y) > 6) return;
    let s = this.strides.get(who);
    if (!s) { this.strides.set(who, (s = { x: at.x, z: at.z, run: Math.random() * stride })); return; }
    const d = Math.hypot(at.x - s.x, at.z - s.z);
    s.x = at.x; s.z = at.z;
    if (d > 2) return; // (put somewhere else, not walked there)
    if ((s.run += d) < stride) return;
    s.run = 0;
    this.soundAt(name ?? this.stepSound(at), at, vol * (0.8 + Math.random() * 0.4));
  }
  /** What the other people and creatures about you sound like as they move, and what your friends' weapons do. */
  private othersHeard(): void {
    for (const n of this.npcs) if (n.placed && n.shown && n.model.state === 'walk') this.tread(n, n.pos, 1.05, 15, 0.3);
    this.crowd.each((w, at) => this.tread(w, at, 1.0, 14, 0.26));
    for (const r of this.online.remotes.values()) {
      const M = r.model, at = M.root.position;
      this.tread(r, at, 1.55, 20, 0.42);
      const s = this.strides.get(r); if (!s) continue;
      // (a second blow in the same stance starts its time over)
      const again = s.st === M.state && M.stateTime >= (s.t ?? 0);
      s.st = M.state; s.t = M.stateTime;
      if (again) continue;
      const fam = typeof M.heldKind === 'string' ? ITEMS[M.heldKind]?.weapon?.model?.family : undefined;
      if (M.state === 'attack' || M.state === 'cleave') this.soundAt(weaponSounds(fam ?? 'sword').swing, at, 0.7);
      else if (M.state === 'shoot') this.soundAt(fam === 'crossbow' ? 'xbowLoose' : 'bowLoose', at, 0.7);
      else if (M.state === 'cast') this.soundAt('cast', at, 0.7);
      else if (M.state === 'roll') this.soundAt('roll', at, 0.6);
    }
    for (const e of this.enemies) {
      if (!e.alive || !e.model.root.visible || e.swims || e.def.anchored) continue;
      const m = e.def.model ?? e.def.type;
      if (m === 'jelly' || m === 'medusa') continue;
      const tall = e.model.plateHeight;
      if (tall > 3) this.tread(e, e.pos, 2.1, 34, Math.min(1, 0.35 + tall * 0.08), 'stepHeavy');
      else if (e.def.held || m === 'bandit') this.tread(e, e.pos, 1.4, 18, 0.42);
      else this.tread(e, e.pos, 1.3, 14, 0.4, 'stepClaw');
    }
  }

  // =================================================================== Settings and save
  private keepVideo(): void {
    const s = this.save.settings;
    try { localStorage.setItem('everrealm.video', JSON.stringify({ viewDist: s.viewDist, renderScale: s.renderScale, shadows: s.shadows, finePicture: s.finePicture !== false })); } catch { /* storage blocked */ }
  }
  /** The save whose picture settings have been set for this device (applySettings). */
  private videoFor: Settings | null = null;
  private applySettings(): void {
    const s = this.save.settings;
    this.hud?.applyPadPrompts(); // (the button prompts as chosen)
    if (this.rig) { this.rig.sens = s.mouseSens ?? 1; this.rig.invertY = !!s.invertY; }
    // The picture's settings belong to the device, not the character: the same one's played on a PC and on a phone.
    // A phone or tablet starts on the lighter ones; Settings can raise them again, on that phone
    const phone = matchMedia('(pointer: coarse)').matches;
    if (this.videoFor !== s) {
      this.videoFor = s;
      let own: Partial<Settings> | null = null;
      try { own = JSON.parse(localStorage.getItem('everrealm.video') ?? 'null'); } catch { /* storage blocked */ }
      if (own) Object.assign(s, own);
      else if (phone) Object.assign(s, { viewDist: 5, renderScale: 0.75, shadows: false, finePicture: false });
      else if (s.onPhone) Object.assign(s, { viewDist: DEFAULT_SETTINGS.viewDist, renderScale: DEFAULT_SETTINGS.renderScale, shadows: DEFAULT_SETTINGS.shadows, finePicture: true });
      s.onPhone = phone;
    }
    // A PC-first game sees further (owner 2026-11-05): the old default of 6 chunks raised to 9 once, on a computer
    const FAR = 'everrealm.viewFar';
    let far = true;
    try { far = !!localStorage.getItem(FAR); } catch { /* storage blocked */ }
    if (!far && !matchMedia('(pointer: coarse)').matches) {
      if (s.viewDist <= 6) s.viewDist = 9;
      try { localStorage.setItem(FAR, '1'); } catch { /* as above */ }
    }
    this.keepVideo();
    this.audio.volumes = { master: s.master, sfx: s.sfx, ambience: s.ambience, music: s.music };
    this.audio.applyVolumes();
    // The interface's size (the world's own labels keep theirs), and colour vision
    document.documentElement.style.setProperty('--ui-scale', String(Math.min(1.3, Math.max(0.8, s.uiScale ?? 1))));
    applyColourVision(s.colourVision);
    this.renderer.shadowMap.enabled = s.shadows;
    // The usual PC options: field of view, keys moved, the frame counter
    this.fovSet = this.fovNow = Math.min(90, Math.max(50, s.fov ?? 58)); this.camera.fov = this.fovNow; this.camera.updateProjectionMatrix();
    Input.remap = {};
    for (const [from, to] of Object.entries(s.keys ?? {})) if (to && to !== from) { Input.remap[to] = from; if (!Input.remap[from]) Input.remap[from] = to; }
    this.fpsEl.style.display = s.showFps ? '' : 'none';
    if (this.world) this.world.chunks.viewRadius = s.viewDist;
    if (this.world) this.world.farWoods.reach = s.viewDist <= 5 ? 400 : s.viewDist <= 7 ? 650 : 850;
    if (this.world) this.world.sky.sun.castShadow = s.shadows;
    this.scene.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m && 'needsUpdate' in m) m.needsUpdate = true; });
  }

  persist(): void {
    if (this.mode !== 'play' || this.restoring) return;
    // A named piece the realm numbered for you while your pack was full
    const owed = this.flag('uPending') as string[] | undefined;
    if (owed?.length && !this.survival?.active && this.inv.freeSlots() > 0 && this.give(owed[0])) this.setFlag('uPending', owed.slice(1));
    const p = this.player.position;
    this.save.pos = this.dungeons?.savePos() ?? [p.x, p.y, p.z];
    // Aboard Gammer: where on her, so the next login finds you on her wherever she's swum to meanwhile
    this.setFlag('gammerAt', GammerIsle.over(gammerPose(), p.x, p.y, p.z, this.player.onGround) ? toLocal(gammerPose(), p.x, p.y, p.z) : null);
    this.save.yaw = this.player.yaw;
    this.save.hour = this.world.sky.hour;
    this.save.hp = this.hp;
    this.save.explored = this.world.exploredKeys();
    writeSave(this.save, saveKeyFor(this.charId ?? 'main'));
    this.hasSave = true;
    this.online?.save(this.save);
    uploadSave(this.save);
  }

  // =================================================================== UI context
  private uiCtx() {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const g = this;
    return {
      get save() { return g.save; },
      get inv() { return g.inv; },
      get inMenu() { return g.mode !== 'play'; },
      get mapImage() { return g.world?.mapImage ?? document.createElement('canvas'); },
      get mapImageEast() { return g.world?.mapImageEast ?? null; },
      get mapImageSouth() { return g.world?.mapImageSouth ?? null; },
      get currentStation() { return g.currentStation; },
      level: (s: SkillId) => g.level(s),
      useSlot: (i: number) => g.useSlot(i),
      panelShown: (p: string) => g.first('panel:' + p),
      bankMats: () => { void g.bank.bankMats(); },
      stored: (id: string) => g.bank.stored(id),
      sortPack: () => { g.inv.sort(); g.hud.refresh(); g.persist(); },
      equipBest: () => g.equipBest(),
      daily: () => g.dailies.view(),
      festival: () => ({ ...g.festivals.view(), extra: [...g.newYear.journal(), ...g.seasons.journal()] }),
      trade: () => g.social.ui(),
      tradeAdd: (id: string, n?: number) => { if (!g.boundNo(id)) g.social.add(id, n); },
      tradeRemove: (i: number) => g.social.remove(i),
      tradeMarks: (n: number) => g.social.setMarks(n),
      tradeLock: () => g.social.lock(),
      tradeAccept: () => g.social.accept(),
      tradeCancel: () => g.social.cancel(),
      exchange: () => g.exchange.view(),
      exBuy: (id: number) => g.exchange.buy(id),
      exPost: (item: string, n: number, price: number) => { if (!g.boundNo(item)) g.exchange.post(item, n, price); },
      exStallDown: () => g.stallDown(),
      exTakeBack: (id: number) => g.exchange.takeBack(id),
      exWant: (item: string, n: number, price: number) => g.exchange.want(item, n, price),
      exFill: (id: number) => g.exchange.fill(id),
      exUnwant: (id: number) => g.exchange.unwant(id),
      exReload: () => g.exchange.open(),
      mail: () => g.mail.view(),
      mailDo: (what: 'read' | 'back' | 'write' | 'reply' | 'attach' | 'send' | 'take' | 'delete' | 'return' | 'reload', id?: number, item?: string, n?: number) => {
        if (what === 'read' && id !== undefined) g.mail.read(id);
        else if (what === 'back') g.mail.back();
        else if (what === 'write') g.mail.write();
        else if (what === 'reply' && id !== undefined) g.mail.reply(id);
        else if (what === 'attach' && item) { if (!g.boundNo(item)) g.mail.attach(item, n ?? 1); }
        else if (what === 'send') g.mail.send();
        else if (what === 'take' && id !== undefined) g.mail.takeFrom(id);
        else if (what === 'delete' && id !== undefined) g.mail.remove(id);
        else if (what === 'return' && id !== undefined) g.mail.sendBack(id);
        else if (what === 'reload') g.mail.open();
      },
      music: () => g.music.view(),
      musicDo: (what: 'take' | 'away' | 'play' | 'stop' | 'part' | 'strike', arg?: string) => {
        if (what === 'take' && arg) { if (g.music.out?.item === arg) g.music.away(); else g.music.take(arg); }
        else if (what === 'away') g.music.away();
        else if (what === 'play' && arg) g.music.play(arg);
        else if (what === 'stop') g.music.stop();
        else if (what === 'part' && arg) g.music.pickPart(arg as PartId);
        else if (what === 'strike' && arg) g.music.strikeUp(arg);
        g.hud.refresh('music');
      },
      finder: () => ({ ...g.dungeons.view(), bosses: g.activities.bossBoard(), gatherings: gatheringBoard(), wbSeek: g.wbSeek, lfg: g.lfg, lfgChoices: g.lfgChoices() }),
      finderDo: (what: 'role' | 'hench' | 'find' | 'now' | 'cancel' | 'leave' | 'vet' | 'rhench' | 'rfind' | 'wbfind' | 'wbstop' | 'lfgpost' | 'lfgstop' | 'lfgjoin', id?: string) => {
        let why: string | null = null;
        if (what === 'wbfind' && id) {
          const b = g.activities.bossBoard().find((x) => x.id === id);
          if (!b) return null;
          if (g.online.status !== 'online') why = 'Finding a group needs the online realm.';
          else g.online.wbLook(b.id, b.name);
        } else if (what === 'wbstop') g.online.wbStop();
        else if (what === 'lfgpost' && id !== undefined) { const c = g.lfgChoices()[Number(id)]; if (g.online.status !== 'online') why = 'The board needs the online realm.'; else if (c) g.online.lfgPost(c.kind, c.label, c.region); }
        else if (what === 'lfgstop') g.online.lfgStop();
        else if (what === 'lfgjoin' && id) { if (g.online.status !== 'online') why = 'The board needs the online realm.'; else g.online.lfgJoin(Number(id)); }
        if (what === 'vet') { g.dungeons.setVet(id === '1' || id === '2'); g.dungeons.setCor(id === '2'); }
        if (what === 'role' && (id === 'tank' || id === 'healer' || id === 'damage')) g.dungeons.setRole(id);
        else if (what === 'hench' && id) why = g.dungeons.goWithHenchmen(id);
        else if (what === 'rhench') why = g.dungeons.random('hench');
        else if (what === 'rfind') why = g.dungeons.random('find');
        else if (what === 'find' && id) why = g.dungeons.findGroup(id);
        else if (what === 'now') g.dungeons.goNow();
        else if (what === 'cancel') g.dungeons.unqueue();
        else if (what === 'leave') g.dungeons.leave();
        if (why) g.hud.system(why);
        g.hud.refresh('finder');
        return why;
      },
      guild: () => ({ view: g.social.guild, online: g.online.status === 'online' }),
      friends: () => {
        // Where friends are: asked of the realm again now and then while the list is open
        if (g.online.status === 'online' && g.elapsed - g.friendsAsked > 10) { g.friendsAsked = g.elapsed; g.social.watch(); }
        return {
        online: g.online.status === 'online',
        rows: g.social.friendRows().map((r) => ({ name: r.name, online: r.online, where: r.online && r.x !== undefined && (r.x !== 0 || r.z !== 0) ? REGION_INFO[regionAt(r.x, r.z!).a].name : null })),
        };
      },
      friendDo: (what: 'add' | 'remove' | 'whisper' | 'invite' | 'travel', name: string) => {
        if (what === 'travel') g.travelToFriend(name);
        else if (what === 'add') g.social.addFriend(name);
        else if (what === 'remove') g.social.removeFriend(name);
        else if (what === 'invite') g.social.invite(name);
        else { g.hud.close('guild'); g.hud.openChat((t) => g.say(t), `/w ${name} `); }
      },
      groupDo: (what: 'leave' | 'promote' | 'kick' | 'whisper', name?: string) => {
        if (what === 'leave' && !g.social.inGroup && g.dungeons.active) g.dungeons.leave();
        else if (what === 'leave') g.social.leave();
        else if (what === 'promote' && name) g.social.promote(name);
        else if (what === 'kick' && name) g.social.kick(name);
        else if (what === 'whisper' && name) g.hud.openChat((t) => g.say(t), `/w ${name} `);
      },
      groupLeader: () => !!g.social.group && g.social.group.leader === g.online.myId,
      hall: () => (g.online.status === 'online' ? g.hallView : null),
      hallDo: (what: 'give' | 'vault' | 'pick' | 'go' | 'leave', a?: string | null, n?: number) => {
        if (what === 'give' || what === 'vault') g.hallGive(a ?? null, n ?? 0, what === 'vault');
        else if (what === 'pick' && a) g.online.hallPick(a);
        else if (what === 'go') g.goToHall();
        else if (what === 'leave') g.online.hallLeave();
      },
      guildDo: (what: 'found' | 'leave' | 'kick' | 'rank' | 'motto', a?: string, b?: string) => {
        if (what === 'found') g.social.guildFound(a ?? '', b ?? '');
        else if (what === 'leave') g.social.guildLeave();
        else if (what === 'kick') g.social.guildKick(a ?? '');
        else if (what === 'rank') g.social.guildRank(a ?? '', (b ?? 'member') as 'leader' | 'officer' | 'member');
        else g.social.guildMotto(a ?? '');
      },
      claimLogin: () => { g.dailies.claimLogin(); g.hud.refresh(); },
      respawnNow: () => { if (g.dead) g.respawn(); },
      standing: () => g.standingView(),
      character: () => g.characterView(),
      library: () => SHELVES.map((shelf) => ({ shelf, books: LORE_BOOKS.filter((b) => b.shelf === shelf).map((b) => ({ id: b.id, title: b.title, where: b.where, read: !!g.flag('book:' + b.id), cover: BINDINGS[b.id]?.cover ?? '#5a2a24', slim: b.shelf === 'Mabel Gout' })) })),
      storySoFar: () => storySoFar(g),
      cines: () => g.cinesSeen(), watchCine: (id: string) => g.cinematic(id),
      readBook: (id: string) => { const b = BOOK_BY_ID[id]; if (b && g.flag('book:' + id)) g.books.open(b); },
      factions: () => FACTIONS.map((f) => {
        const r = factionRank(g, f.id);
        const nextQ = f.storyline.find((q) => g.stage(q) !== 'done');
        const cur = nextQ ? g.stage(nextQ) : undefined;
        const next = f.id === 'guilds' ? (r >= 0 && r < 2 ? 'Next: bring your warden the day’s three orders, until they say you’re ready.' : null) : !nextQ ? null : cur ? `Under way: "${QUESTS[nextQ]?.name ?? nextQ}". See its page in the journal.` : `Next: "${QUESTS[nextQ]?.name ?? nextQ}". Ask at the hall.`;
        return { id: f.id, name: f.name, where: f.where, blurb: f.blurb, join: f.join, rank: r >= 0 ? f.ranks[r] : null, rankIdx: r, ranks: f.ranks, next, open: f.open };
      }),
      tradeView: () => g.tradeView(),
      bindOf: (id: string) => (g.isBound(id) ? 'bound' : bindRule(ITEMS[id])),
      gardenView: () => g.gardenView(),
      takeTrade: (id: string) => g.takeTrade(id as TradeId),
      feats: () => {
        const api = g.featApi();
        const worn = g.flag('title');
        return FEATS.map((f) => ({ id: f.id, name: f.name, group: f.group, desc: f.desc, have: f.have(api), need: f.need, done: !!g.flag('feat:' + f.id), marks: f.marks, title: f.title, worn: worn === f.id, points: featPoints(f), dye: f.dye, hidden: !!f.hidden }));
      },
      calling: () => g.calling,
      setCalling: (id: CallingId) => g.setCalling(id),
      talents: () => g.talentView(),
      mastery: () => g.masteryView(),
      people: () => g.peopleView(), manners: () => g.mannersView(), markets: () => g.marketsView(), hearsay: () => g.hearsayView(), chronicle: () => g.chronicle.view(), votes: () => g.councils.view(), families: () => g.families.view(), expedition: () => g.expeditions.view(), expeditionGo: (id: string, crew: CrewId[], sup: Record<SupplyId, number>) => { if (g.expeditions.start(id, crew, sup)) { g.hud.close('expedition'); g.hud.setTracker(g.questEntries()); } }, faceOf: (id: string) => g.npcs.find((n) => n.def.id === id)?.look ?? null,
      bestiary: () => ({
        tiers: BEAST_TIERS,
        entries: bestiaryRoster().map(({ type, regions }) => {
          const d = ENEMIES[type];
          return {
            type, name: d.name, level: d.level, where: regions.map((r) => REGION_INFO[r]?.name ?? r), kills: Number(g.flag('killed:' + type) ?? 0),
            how: [ATTACK_WAYS[d.attack] ?? '', d.role ? ROLE_WAYS[d.role] : ''].filter(Boolean).join(' '), loot: [...new Set(d.loot.map((l) => ITEMS[l.item]?.name).filter((n): n is string => !!n))], note: BEAST_NOTES[type],
          };
        }),
      }),
      masterySpend: (id: string) => g.masterySpend(id as MasteryId | 'reset'),
      callingFree: () => !g.flag('callingSet'),
      apprentice: () => { const a = g.apprentice; return a ? { name: a.name, master: MASTER_OF[a.id]?.name ?? '' } : null; },
      bar: () => ({ chosen: g.kit.bar.slice(2, 4).map((s) => s.id), pool: [...g.kit.calling.utilities, ...crossUtilities(g.apprentice), ...g.lineSkills().filter((s) => g.skillUnlocked(s.id))], cross: crossUtilities(g.apprentice).map((s) => s.id), signature: g.kit.calling.skills[1], heal: g.kit.calling.skills[0], elite: g.kit.elite, elites: elitesOf(g.kit.calling), weapon: g.kit.weaponSkill }),
      setUtilities: (ids: string[]) => g.setUtilities(ids),
      setElite: (id: string) => g.setElite(id),
      learnTalent: (id: string) => g.learnTalent(id),
      skillsView: () => g.skillsView(),
      learnLinePassive: (id: string) => g.learnLinePassive(id),
      unlockSkill: (id: string) => g.unlockSkill(id),
      morphSkill: (id: string, w: 'a' | 'b') => g.morphSkill(id, w),
      saveBuild: (i: number) => g.saveBuild(i),
      loadBuild: (i: number) => g.loadBuild(i),
      resetTalents: () => g.resetTalents(),
      wearTitle: (id: string | null) => { g.setFlag('title', id); g.hud.setTitle(id ? FEATS.find((f) => f.id === id)?.title ?? null : null); },
      unequip: (slot: keyof Equip) => g.unequip(slot),
      gearDyes: () => g.gearDyes(),
      wardrobe: () => g.wardrobe(),
      wearCostume: (id: string | null) => g.wearCostume(id),
      wearHat: (id: string) => g.wearHat(id),
      restyleHair: (i: number) => g.restyleHair(i),
      saveOutfit: (i: number) => g.saveOutfit(i),
      wearOutfit: (i: number) => g.wearOutfit(i),
      showLook: (slot: OutfitSlot, id: string | null) => g.showLook(slot, id),
      showCloak: (choice: string) => g.showCloak(choice),
      toggleOutfitShown: () => g.toggleOutfitShown(),
      toggleMatchChest: () => g.toggleMatchChest(),
      dyePalette: () => g.dyePalette(),
      dyeGear: (slot: DyeSlot, channel: DyeChannel, hex: string | null) => g.dyeGear(slot, channel, hex),
      armourSummary: () => g.armourSummary(),
      packInfo: () => g.packInfo(),
      togglePack: () => g.togglePack(),
      gearShown: () => g.gearShown(),
      ridingInfo: () => g.ridingInfo(),
      toggleGearShown: (slot: 'head' | 'hands') => g.toggleGearShown(slot),
      dropSlot: (i: number) => g.dropSlot(i),
      craft: (r: string, n: number, o?: CraftOpts) => g.startCraft(r, n, o),
      craftView: () => g.craftView(),
      craftCost: (id: string, o: CraftOpts) => g.costOf(id, o),
      takeApart: (id: string) => g.takeApart(id),
      passivesOf: (k: SkillId) => g.passivesOf(k),
      learnPassive: (id: string) => g.learnPassive(id),
      buy: (item: string) => g.buy(item),
      sell: (slot: number) => g.sell(slot),
      kept: (id: string) => g.kept(id),
      toggleKeep: (id: string) => g.toggleKeep(id),
      junk: (id: string) => g.junk(id),
      toggleJunk: (id: string) => g.toggleJunk(id),
      sellSome: (id: string, n: number) => g.sellSome(id, n),
      fishingRod: () => g.fishingRod(),
      lightWorn: () => g.lightWorn(),
      setLight: (id: string | null) => g.setLight(id),
      baitOnHook: () => g.baitOnHook(),
      buyMax: (item: string) => g.buyMax(item),
      buySome: (item: string, n: number) => g.buySome(item, n),
      sellAllPlan: (only?: 'junk') => g.sellAllPlan(only),
      sellAll: (only?: 'junk') => g.sellAll(only),
      writePost: () => g.writePost(),
      buyBack: (i: number, n?: number) => g.buyBack(i, n),
      quests: () => g.questEntries(),
      trackQuest: (id: string, on: boolean) => g.trackQuest(id, on),
      focusQuest: (id: string | null) => g.focusQuest(id),
      showQuestOnMap: (id: string) => g.showQuestOnMap(id),
      questSpot: (id: string) => (id === 'lead:hollin' ? g.markerPos('maud') : id === 'lead:story' ? g.markerPos('charterNotice') : g.questWhere(id)),
      abandonQuest: (id: string) => g.abandonQuest(id),
      dialogueChoose: (i: number) => g.chooseOption(i),
      settingsChanged: () => g.applySettings(),
      sfx: (n: 'click' | 'open' | 'close') => g.sfx(n),
      resetSave: () => { if (g.charId) deleteCharacter(g.charId); location.reload(); },
      ability: (i: number) => g.useAbility(i),
      companions: () => g.openCompanions(),
      emoteWheel: () => { g.openWheel(false); },
      say: (t: string) => g.say(t),
      mapMarkers: () => g.mapMarkers(true),
      waymarkFare: (id: string) => g.waymarkFareTo(id),
      travelWaymark: (id: string) => g.travelWaymark(id),
      homeName: () => g.myHomeName(),
      travelHome: () => g.travelHomeMenu(),
      homeList: () => g.homeList(),
      postList: () => g.postList(), postFind: (id: number) => g.postFind(id), postUp: (id: number) => g.postUp(id),
      travelHomeTo: (id: string) => g.travelHomeTo(id),
      instance: () => g.inInstance(),
      leaveInstance: () => { g.leaveInstance(); },
      towerView: () => { void loadClimbers(); const t = g.tower.tally(); return { best: g.tower.best(), reached: g.tower.reached(), climbing: g.tower.run?.floor ?? null, day: [t.day.floors, TOWER_DAILY.floors, t.day.paid] as [number, number, boolean], week: [t.week.floors, TOWER_WEEKLY.floors, t.week.paid] as [number, number, boolean], board: climbers.list }; },
      survivalPage: () => survivalTab(g.survival.view(), g.survival.active ? null : g.survivalBusy()),
      survivalDo: (what: 'go' | 'leave', id?: string) => g.survivalGo(what, id),
      quarrelView: () => g.quarrel.view(),
      quarrelDo: (what: 'join' | 'leave') => g.quarrelGo(what),
      shop: () => g.shopView(),
      travel: () => g.travelView(),
      project: () => g.projects?.view() ?? null,
      projectGive: (item: string, n: number) => { void g.projects.give(item, n); },
      travelTo: (id: string) => g.travelTo(id),
      canPreview: (id: string) => g.canPreview(id),
      previewItem: (id: string) => g.previewItem(id),
    };
  }

  // =================================================================== Menus
  private frontCtx(): FrontCtx {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const g = this;
    const summary = (id: string, s: SaveData): CharSummary => {
      fixSave(s); // (a character from the realm server may predate a change)
      const total = SKILLS.reduce((a, k) => a + levelForXp(s.xp[k.id] ?? 0, k.id), 0);
      const level = levelForXp(s.xp.melee ?? 0, 'melee');
      const calling = callingById(s.flags?.class)?.name ?? 'Warden';
      const dyes = Object.keys(s.flags ?? {}).filter((k) => k.startsWith('dye:')).map((k) => k.slice(4));
      const hats = Object.keys(s.flags ?? {}).filter((k) => k.startsWith('hat:')).map((k) => k.slice(4));
      const capes = Object.keys(s.flags ?? {}).filter((k) => k.startsWith('capeD:')).map((k) => k.slice(6));
      const costumes = Object.keys(s.flags ?? {}).filter((k) => k.startsWith('costume:')).map((k) => k.slice(8));
      const pets = Object.keys(s.flags ?? {}).filter((k) => k.startsWith('petOwn:')).map((k) => k.slice(7));
      return { id, name: s.name, look: s.look, worn: Game.wornLookOf(s), origin: s.origin ?? null, level, total, calling, place: REGION_INFO[regionAt(s.pos[0], s.pos[2]).a].name, playTime: s.playTime, dyes, hats, capes, costumes, pets };
    };
    return {
      renderer: () => g.renderer,
      characters: () => listCharacters().map((c) => summary(c.id, c.save)),
      maxCharacters: MAX_CHARACTERS,
      selected: () => g.charId,
      select: (id) => g.selectCharacter(id),
      enter: (id) => { g.selectCharacter(id); if (g.charId) setLastPlayed(g.charId); g.front.hide(); g.startPlay(); },
      deleteCharacter: (id) => {
        const gone = listCharacters().find((c) => c.id === id);
        if (gone) void deleteRemote(gone.save.name);
        deleteCharacter(id);
        if (id === g.charId) g.selectCharacter(listCharacters()[0]?.id ?? null);
      },
      renameCharacter: async (id, to) => {
        // A name change token spent: the realm gets this browser's latest copy first, then renames it and everything
        // that knows it; this copy takes the new name after (server.mjs /api/rename)
        const c = listCharacters().find((x) => x.id === id);
        if (!c) return 'That character isn’t in this browser.';
        await uploadSave(c.save, true);
        // (the character list keeps a connection to the realm as this character: it closes first, so the realm sees
        // them out of the world, and opens again under the new name when they go in)
        g.online.disconnect();
        let r = await renameCharacter(c.save.name, to);
        if (!r.ok && /in the world/.test(r.error ?? '')) { await new Promise((ok) => setTimeout(ok, 1500)); r = await renameCharacter(c.save.name, to); }
        if (!r.ok) return r.error ?? 'The realm couldn’t be reached.';
        c.save.name = r.name!;
        writeSave(c.save, saveKeyFor(id));
        if (id === g.charId) { g.charId = null; g.selectCharacter(id); }
        return null;
      },
      create: (name, look, origin, calling) => g.newGame(name, look, origin, calling),
      restyle: (id, look) => {
        // A new look for a character already made: saved here and sent up to the account
        const c = listCharacters().find((x) => x.id === id);
        if (!c) return;
        c.save.look = look;
        writeSave(c.save, saveKeyFor(id));
        // If the realm holds a newer copy (played on another browser), the look goes onto that one instead,
        // so the new look is kept and none of the progress is lost (owner 2026-11-04: looks save correctly)
        void uploadSave(c.save, true)?.then(async (err) => {
          if (!err) return;
          const theirs = (await remoteCharacters())?.find((r) => r.name.toLowerCase() === c.save.name.toLowerCase())?.save;
          if (!theirs) return;
          theirs.look = look;
          writeSave(theirs, saveKeyFor(id));
          void uploadSave(theirs, true);
        });
        g.previewLook(null);
        g.charId = null;
        g.selectCharacter(id);
        g.front.showSelect();
      },
      preview: (look) => {
        if (look) { g.previewSpin = g.mode === 'creator' ? g.previewSpin : 0; g.previewLook(look, 'creator'); } else g.previewLook(null);
      },
      creatorView: (v) => { g.creatorView = v; },
      show: (id, armoured) => { g.showing = id ? { id, armoured } : null; g.showAt = { i: -1, left: 0.9 }; },
      dressed: (look, id) => g.dressedAs(look, id, true),
      perform: (id) => g.performShown(id),
      spin: (r) => { g.previewSpin += r; },
      realmUrl: serverUrl(),
      account: () => currentAccount()?.user ?? null,
      signIn: async (user, pass, create, code) => {
        const err = await signIn(user, pass, create, code);
        if (!err) await g.syncAccount();
        return err;
      },
      recover: async (user, code, pass) => {
        const err = await recoverAccount(user, code, pass);
        if (!err) await g.syncAccount();
        return err;
      },
      signOut: async () => { await signOut(); },
      openSettings: () => g.hud.toggle('settings'),
      sfx: (n) => g.sfx(n),
      skipIntro: () => g.endIntro(),
    };
  }

  /**
   * Bring the account's characters into this browser and send up the ones only this browser has.
   * A character in both places keeps whichever copy has been played longer.
   */
  async syncAccount(): Promise<void> {
    const remote = await remoteCharacters();
    if (!remote) return;
    // Names changed lately (a store token, maybe from another browser): this browser's copies take the new names, and
    // the friends, ignores and Pledges kept in them follow, before anything is matched or sent up (server.mjs renamedTo)
    const renamed = await fetchRenames();
    if (renamed) for (const c of listCharacters()) if (carryRenames(c.save, renamed, remote.map((r) => r.name))) writeSave(c.save, saveKeyFor(c.id));
    const local = listCharacters();
    for (const r of remote) {
      if (!r.save) continue;
      const mine = local.find((c) => c.save.name.toLowerCase() === r.name.toLowerCase());
      if (!mine) {
        if (listCharacters().length >= MAX_CHARACTERS) continue;
        const id = newCharacterId();
        writeSave(r.save, saveKeyFor(id));
        rememberCharacter(id);
      } else if (r.save.playTime > mine.save.playTime + 1) writeSave(r.save, saveKeyFor(mine.id));
    }
    for (const c of local) if (!remote.some((r) => r.name.toLowerCase() === c.save.name.toLowerCase())) await uploadSave(c.save, true);
    if (this.mode !== 'play') { const keep = this.charId ?? listCharacters()[0]?.id ?? null; this.charId = null; this.selectCharacter(keep); if (this.front.active === 'select') this.front.showSelect(); }
  }

  /** Character select over the vale, with the last-played character standing in the square. */
  private showMenu(): void {
    if (currentAccount()) void this.syncAccount();
    void loadTravellers(); // (the board at Hollin Ford)
    this.hud.hideTitle();
    this.hud.setHudHidden(true);
    this.selectCharacter(this.charId);
    // The front page the first time; straight to the characters after that (leaving the world)
    if (!this.homeShown) { this.homeShown = true; this.front.showHome(); } else this.front.showSelect();
  }
  private homeShown = false;
  /** A character to go straight into once the world is built (back from a crossing). */
  private autoEnter: string | null = null;

  /** Load a character from the roster into this.save and stand them in the scene. */
  private selectCharacter(id: string | null): void {
    const c = id ? listCharacters().find((x) => x.id === id) : undefined;
    if (!c) {
      this.charId = null;
      this.hasSave = false;
      this.previewLook(null);
      return;
    }
    if (c.id !== this.charId || this.mode !== 'title' || !this.previewModel) {
      const settings = this.save.settings;
      this.charId = c.id;
      this.save = c.save;
      fixSave(this.save);
      // Volume and graphics are the browser's, not the character's: keep them across a switch.
      this.save.settings = settings;
      this.inv = new Inventory(this.save);
      this.hasSave = true;
      this.player.setAppearance(this.save.look, this.scene);
      this.player.model.root.visible = false;
      this.previewLook(Game.wornLookOf(this.save), 'title');
    }
  }

  private previewLook(look: Appearance | null, mode: 'title' | 'creator' = 'creator'): void {
    if (this.previewModel) { this.scene.remove(this.previewModel.root); this.previewModel = null; }
    if (!this.world) return;
    this.mode = look ? mode : 'title';
    // (the creator's morning is only its own: back to the realm's clock after)
    if (this.morning && this.mode !== 'creator') { this.morning = false; setHourShift(0); }
    if (!look) return;
    const as = mode === 'creator' ? this.showing : null;
    this.previewModel = new Humanoid(as ? this.dressedAs(look, as.id, as.armoured) : look);
    // Armed on the select screen, and as a calling in the creator; empty-handed for the rest of it, where a sword hides the face.
    const S = as ? CALLING_SHOW[as.id] : null, arm = S ? (as!.armoured ? S.weapon : START_WEAPON[as!.id] ?? 'worn_sword') : null;
    this.previewModel.setHeld(mode === 'title' ? 'sword' : arm && ITEMS[arm] ? arm : 'none');
    if (S?.offhand && ITEMS[S.offhand]) this.previewModel.setOffhand(S.offhand);
    this.previewModel.root.position.set(STAGE.x, 19, STAGE.z);
    this.scene.add(this.previewModel.root);
  }

  private morning = false;
  // ---- Choosing a calling: the figure stands as one of them and goes through its moves (data/callingShow.ts)
  private showing: { id: CallingId; armoured: boolean } | null = null;
  private showAt = { i: -1, left: 0.9 };
  private dressedAs(look: Appearance, id: CallingId, armoured: boolean): Appearance {
    if (!armoured) return look;
    const S = CALLING_SHOW[id], out: Appearance = { ...look, cape: null, collar: null, hat: 'none', costume: null };
    for (const w of ['chest', 'legs', 'hands', 'feet']) Object.assign(out, ITEMS[`${S.armour}_${w}`]?.armor?.look);
    return out;
  }
  private performShown(skill: string): void {
    if (!this.showing || !this.previewModel) return;
    const c = callingById(this.showing.id)!, sk = [...c.skills, ...c.utilities, ...(c.elites ?? [])].find((x) => x.id === skill), known = CALLING_SHOW[c.id].moves.find((m) => m.skill === skill);
    if (!sk) return;
    const caster = CASTERS.has(c.id), st = known?.st ?? (/heal|lamp|light|mend|breath/i.test(sk.name + sk.desc) ? 'heal' : caster ? 'cast' : c.id === 'pathfinder' ? 'shoot' : 'cleave');
    this.showAt = { i: -2, left: 0.95 }; this.showMove(st, known?.combo ?? 3, true);
  }
  private showMove(st: AnimState, combo: number, big: boolean): void {
    const m = this.previewModel!;
    m.comboIndex = combo; m.setState(st); m.stateTime = 0;
    if (st === 'attack' || st === 'cleave' || st === 'guard') { if (st !== 'guard') this.sfx('swing', big ? 0.35 : 0.16); } else this.audio.skillCast(st === 'shoot' ? 'bow' : CALLING_SCHOOL[this.showing!.id] ?? 'arcane', big ? 0.4 : 0.18);
    if (big) this.showBurst = 0.22;
  }
  private showBurst = 0;
  /** The figure's turn at each move, a breath between rounds, and its light. */
  private showFrame(dt: number): void {
    const m = this.previewModel!, S = this.showing ? CALLING_SHOW[this.showing.id] : null, tint = this.showing ? callingById(this.showing.id)!.mechanic.color : '';
    if (!S) { m.ready = false; m.guard = false; m.setState('idle'); m.update(dt, 0); this.slash.update(dt, null); return; }
    const A = this.showAt;
    if ((A.left -= dt) <= 0) {
      A.i = A.i < -1 ? S.moves.length : A.i + 1;
      if (A.i >= S.moves.length) { A.i = -1; A.left = 1.7; m.setState('idle'); } else { const v = S.moves[A.i]; A.left = v.secs; this.showMove(v.st, v.combo ?? 0, !!v.skill); }
    }
    m.ready = true; m.guard = m.state === 'guard';
    m.update(dt, 0);
    if (this.showBurst > 0 && (this.showBurst -= dt) <= 0) this.particles.burst(m.heldTip(tmpV), tint, 22);
    const spin = m.state === 'cleave', u = m.state === 'attack' ? m.stateTime / 0.44 : spin ? m.stateTime / 0.58 : -1, on = spin ? u > 0.24 && u < 0.84 : u > 0.32 && u < 0.7;
    this.slash.update(dt, on && m.edge(this.slashAt.a, this.slashAt.b) ? this.slashAt : null, on ? (spin ? tint : null) : undefined, spin ? 1 : 0);
  }

  /** The character's calling (characters made before callings start as Wardens until they choose). */
  get calling(): CallingId { return callingById(this.flag('class'))?.id ?? 'warden'; }

  /** The calling you're apprenticed to (data/content/masters.ts), if any and if it isn't your own. */
  private get apprentice(): CallingDef | null {
    const a = this.flag('apprentice') as CallingId | undefined;
    return a && a !== this.calling ? callingById(a) ?? null : null;
  }
  private appliedApprentice: unknown = undefined;

  private applyCalling(): void {
    this.kit.set(this.calling);
    this.kit.setElite(this.flag('elite:' + this.calling));
    this.kit.setUtilities(this.flag('bar:' + this.calling), this.apprentice, this.lineSkills());
    this.migrateSkills();
    this.migrateCompanionDeaths();
    this.retune();
    this.appliedApprentice = this.flag('apprentice');
    this.kit.weapon = weaponKit(this.blade?.model?.family, this.blade?.speed, this.kit.calling.id);
    this.migrateCasterStaff();
    this.hud.setCalling(this.kit.calling, this.kit.bar, this.kit.weaponSkill, this.kit.secondSkill);
  }

  /** Choose the two utilities beside the signature (from the calling's other three). */
  /** Choose the elite for key 8 (out of a fight). */
  setElite(id: string): string | null {
    if (this.mode === 'play' && this.elapsed - this.lastCombat < 6) return 'Not while you are fighting.';
    this.setFlag('elite:' + this.calling, id);
    this.kit.setElite(id);
    this.sfx('page');
    this.hud.setCalling(this.kit.calling, this.kit.bar, this.kit.weaponSkill, this.kit.secondSkill);
    this.persist();
    return null;
  }
  setUtilities(ids: string[]): string | null {
    if (this.mode === 'play' && this.elapsed - this.lastCombat < 6) return 'Not while you are fighting.';
    this.setFlag('bar:' + this.calling, ids.slice(0, 2));
    this.kit.setUtilities(ids, this.apprentice, this.lineSkills());
    this.sfx('page');
    this.hud.setCalling(this.kit.calling, this.kit.bar, this.kit.weaponSkill, this.kit.secondSkill);
    this.persist();
    return null;
  }

  // =================================================================== Talents (data/talents.ts)
  /** The talents learned for the current calling. */
  private learned(): string[] {
    const v = this.flag('talents:' + this.calling);
    return Array.isArray(v) ? (v as string[]).filter((id) => TALENTS[id]?.calling === this.calling) : [];
  }

  /** Learn a talent; returns why not, or null. */
  learnTalent(id: string): string | null {
    const have = this.learned();
    const why = canLearn(id, have, this.calling, this.level('melee'), this.poolExtra());
    if (why) return why;
    this.setFlag('talents:' + this.calling, [...have, id]);
    this.retune();
    this.sfx('levelUp', 0.6);
    this.persist();
    return null;
  }

  /**
   * Unlearn everything for the current calling (talents, unlocked skills, morphs) and have the points
   * back: only kneeling at a temple's altar, out of a fight, for a few marks a point (ESO's shrines).
   */
  resetTalents(): string | null {
    if (this.mode === 'play' && this.elapsed - this.lastCombat < 6) return 'Not while you are fighting.';
    if (this.mode === 'play' && !this.atTemple()) return 'Unlearning is done at a temple: kneel at the altar of any chapel, the Glass Kirk or the Hall of the Two Stones in Callis.';
    const pool = this.skillPool(), cost = (pool.total - pool.left) * RESPEC_PER_POINT;
    if (this.mode === 'play' && this.save.marks < cost) return `It costs ${cost} marks to unlearn ${pool.total - pool.left} points. You have ${this.save.marks}.`;
    if (this.mode === 'play') this.save.marks -= cost;
    this.setFlag('talents:' + this.calling, []);
    for (const id of [...this.skillIds(), ...this.weaponSkillIds()]) { this.setFlag('skun:' + id, null); this.setFlag('skmorph:' + id, null); }
    for (const p of LINE_PASSIVES) this.setFlag('skun:' + p.id, null);
    this.retune();
    this.hud.setCalling(this.kit.calling, this.kit.bar, this.kit.weaponSkill, this.kit.secondSkill);
    if (this.mode === 'play') { this.hud.banner('Unlearned', 'Your points are yours to spend again', true); this.sfx('quest', 0.6); }
    this.persist();
    return null;
  }

  // =================================================================== Skill points, ranks and morphs (data/skillpoints.ts)
  /** Shards of Insight: every waymark attuned, every vista stood on, every wonder found (ESO's skyshards). */
  private insight(): number {
    const f = this.save.flags;
    return Object.keys(f).filter((k) => f[k] && (k.startsWith('wm-') || k.startsWith('vista:') || k.startsWith('found:sc-'))).length;
  }
  /** The calling's skills the points unlock: its heal, signature, elite and utilities, and an apprentice's borrowed ones. */
  private skillIds(): string[] {
    const c = this.kit.calling;
    return [...c.skills.map((x) => x.id), ...(c.elites ?? []).map((x) => x.id), ...c.utilities.map((x) => x.id), ...crossUtilities(this.apprentice).map((x) => x.id), ...this.lineSkills().map((x) => x.id)];
  }
  /** The realm's lines open to you (data/skillLines.ts): by level, or by having been in their country. */
  private openLines() {
    const been = (r: string) => this.save.discovered.includes('region:' + r);
    return LINES.filter((l) => l.opens({ level: this.level('melee'), been }));
  }
  /** Every skill of the lines open to you. */
  lineSkills(): LineSkill[] { return this.openLines().flatMap((l) => l.skills); }
  /** What a line's passive is worth just now (data/linePassives.ts): nothing unless it's learned, its line's open and, for a fighting one, one of the line's skills is carried. */
  linePassive(id: LinePassiveId): number {
    if (!this.flag('skun:' + id)) return 0;
    const p = LINE_PASSIVE.get(id)!;
    return passiveLive(p, this.kit.bar) ? p.n : 0;
  }
  /** How far a line has come: the ranks of its learned skills, added up. */
  private lineRanks(line: string): number { return LINES.find((l) => l.id === line)!.skills.reduce((n, s) => n + (this.skillUnlocked(s.id) ? this.skillRank(s.id) : 0), 0); }
  /** Learn a line's passive, for a point. */
  learnLinePassive(id: string): string | null {
    const p = LINE_PASSIVE.get(id);
    if (!p) return 'No such passive.';
    if (this.flag('skun:' + id)) return 'Already learned.';
    if (!this.openLines().some((l) => l.id === p.line)) return `${lineName(p.line)} isn't open to you yet.`;
    const have = this.lineRanks(p.line);
    if (have < p.ranks) return `Use the line's skills more: it opens at ${p.ranks} ranks between them, and you have ${have}.`;
    if (this.skillPool().left < 1) return 'No skill points left to spend. They come with levels and with Insight.';
    this.setFlag('skun:' + id, 1);
    this.hud.banner(p.name, 'Learned for good', true);
    this.sfx('levelUp', 0.6);
    this.persist();
    return null;
  }
  private weaponSkillIds(): string[] { return [...new Set([...Object.values(WEAPON_SKILLS), ...Object.values(SECOND_SKILLS)].map((x) => x!.id))]; } // (two kinds of weapon can share one: once each, or its morph would be paid for twice)
  /** Is a calling skill unlocked (weapon skills come with the weapon)? */
  skillUnlocked(id: string): boolean { if (id === 'spark') id = 'frostbolt'; return this.weaponSkillIds().includes(id) || !!this.flag('skun:' + id); }
  private skillRank(id: string): number { return skillRankFor(Number(this.flag('skuse:' + id) ?? 0)); }
  private morphOf(id: string): 'a' | 'b' | null { const m = this.flag('skmorph:' + id); return m === 'a' || m === 'b' ? m : null; }
  /** The pool: points from levels (the talents' own and the early ones) and Insight, and what's spent of it. */
  skillPool(): { total: number; left: number; insight: number; skills: number; morphs: number; talents: number } {
    const lvl = this.level('melee'), ins = this.insight();
    const total = pointsAt(lvl) + earlyPoints(lvl) + Math.floor(ins / SHARDS_PER_POINT);
    const skills = this.skillIds().filter((id) => this.flag('skun:' + id)).length + LINE_PASSIVES.filter((p) => this.flag('skun:' + p.id)).length;
    const morphs = [...this.skillIds(), ...this.weaponSkillIds()].filter((id) => this.morphOf(id)).length;
    const talents = spent(this.learned());
    return { total, left: total - skills - morphs - talents, insight: ins, skills, morphs, talents };
  }
  /** What the pool holds for talents beyond the talents' own level points (for canLearn). */
  private poolExtra(): number {
    const P = this.skillPool();
    return P.total - pointsAt(this.level('melee')) - P.skills - P.morphs;
  }
  /** The kit's numbers: talents, then each skill's rank and morph. */
  private retune(): void {
    const ids = [...this.skillIds(), ...this.weaponSkillIds()];
    this.kit.setTalents(this.learned(), (t) => {
      for (const id of ids) {
        applyRank(t, id, this.skillRank(id));
        const m = this.morphOf(id);
        if (m && MORPHS[id]) MORPHS[id][m === 'a' ? 0 : 1].mod(t);
      }
    });
  }
  /** A skill went off: it counts towards its next rank. */
  private skillUsed(id: string): void {
    const before = this.skillRank(id);
    const uses = Number(this.flag('skuse:' + id) ?? 0) + 1;
    this.setFlag('skuse:' + id, uses);
    const after = skillRankFor(uses);
    if (after > before) {
      const name = [...this.kit.calling.skills, ...this.kit.calling.utilities, ...Object.values(WEAPON_SKILLS), ...crossUtilities(this.apprentice), ...this.lineSkills()].find((x) => x.id === id)?.name ?? id;
      this.hud.banner(`${name} ${RANK_NAMES[after - 1]}`, after === 4 ? 'Ready to morph: open your skills (T)' : 'Rank up', true);
      this.sfx('levelUp', 0.5);
      this.retune();
    }
  }
  /** Unlock a calling skill for a point, once your level allows it. */
  unlockSkill(id: string): string | null {
    if (!this.skillIds().includes(id)) return 'That isn\'t one of your skills.';
    if (this.skillUnlocked(id)) return 'Already unlocked.';
    const c = this.kit.calling, lvl = this.level('melee');
    const need = lineSkill(id)?.need ?? (id === c.skills[0].id ? UNLOCK_AT[3] : id === c.skills[1].id ? UNLOCK_AT[4] : id === c.skills[2].id || c.elites?.some((x) => x.id === id) ? UNLOCK_AT[7] : UNLOCK_AT[5]);
    if (lvl < need) return `That opens at level ${need}.`;
    if (this.skillPool().left < 1) return 'No skill points left to spend. They come with levels and with Insight.';
    this.setFlag('skun:' + id, 1);
    this.retune();
    this.hud.setCalling(this.kit.calling, this.kit.bar, this.kit.weaponSkill, this.kit.secondSkill);
    this.sfx('levelUp', 0.6);
    this.persist();
    return null;
  }
  /** Morph a rank IV skill one of its two ways, for a point. Changing your mind is done at a temple. */
  morphSkill(id: string, which: 'a' | 'b'): string | null {
    if (!MORPHS[id]) return 'That skill doesn\'t morph.';
    if (!this.skillUnlocked(id)) return 'Unlock it first.';
    if (this.skillRank(id) < 4) return `Use it more: it morphs at rank IV (${RANK_AT[3]} uses).`;
    if (this.morphOf(id)) return 'Already morphed. Unlearn it at a temple to choose again.';
    if (this.skillPool().left < 1) return 'No skill points left to spend.';
    this.setFlag('skmorph:' + id, which);
    this.retune();
    const m = MORPHS[id][which === 'a' ? 0 : 1];
    this.hud.banner(m.name, 'Morphed', true);
    this.sfx('discover');
    this.persist();
    return null;
  }
  /** Characters from before skill points: what their level had opened on the bar is unlocked, from the new early points. */
  /** Companions never die (owner 2026-12-05): anyone the Old Tower took for good under the old story is back. */
  private migrateCompanionDeaths(): void {
    for (const id of ['wenna', 'tam'] as const) {
      if (!this.flag(`comp:${id}:dead`)) continue;
      this.setFlag(`comp:${id}:dead`, null);
      this.setFlag(`comp:${id}:gone`, null);
      this.hud.system(`${COMPANIONS[id].name} is alive. The Old Tower no longer takes a companion for good: they were hurt in the fall, and have mended. Call them from your companions (the story is in What’s New).`);
    }
  }

  /**
   * A caster made before a staff was their weapon (2026-12-18): a Hollin crook, once, in hand if all they carried was
   * the worn shortsword they started with, otherwise in the bag.
   */
  private migrateCasterStaff(): void {
    // (and a Warden made before shields were carried gets a Hollin heater, once: on the arm if it's free)
    if (this.mode === 'play' && this.kit.calling.id === 'warden' && !this.flag('wardenShield') && ITEMS.s_hollin_heater) {
      this.setFlag('wardenShield', 1);
      const fam = this.blade?.model?.family;
      if (!this.save.equip.offhand && !(fam && BOTH_HANDS.has(fam))) this.save.equip.offhand = 's_hollin_heater';
      else this.inv.add('s_hollin_heater', 1);
      this.hud.system('Wardens carry shields now: a Hollin heater shield is on your arm (or in your pack beside a two-handed weapon). Blocking with a shield takes more off a blow, and each kind of shield stands differently.');
    }
    if (this.mode !== 'play' || !CASTERS.has(this.kit.calling.id) || this.flag('casterStaff') || !ITEMS.w_hollin_staff) return;
    this.setFlag('casterStaff', 1);
    const hasStaff = this.blade?.model?.family === 'staff' || this.save.inv.some((s) => s && ITEMS[s.id]?.weapon?.model?.family === 'staff');
    if (hasStaff) return;
    const worn = !this.save.equip.weapon || this.save.equip.weapon === 'worn_sword';
    if (worn) { if (this.save.equip.weapon) this.inv.add(this.save.equip.weapon, 1); this.save.equip.weapon = 'w_hollin_staff'; this.dress(); }
    else this.inv.add('w_hollin_staff', 1);
    this.hud.system(worn ? 'A caster fights with a staff: a Hollin crook is in your hand now, and your spells come off the end of it. Your old shortsword is in your bag.' : 'A caster fights with a staff: there\'s a Hollin crook in your bag. With a staff in hand your spells come off the end of it.');
  }

  private migrateSkills(): void {
    const key = 'skv2:' + this.calling;
    if (this.flag(key)) return;
    const lvl = this.level('melee'), c = this.kit.calling;
    if (lvl >= UNLOCK_AT[3]) this.setFlag('skun:' + c.skills[0].id, 1);
    if (lvl >= UNLOCK_AT[4]) this.setFlag('skun:' + c.skills[1].id, 1);
    if (lvl >= UNLOCK_AT[7]) this.setFlag('skun:' + c.skills[2].id, 1);
    const bar = this.kit.bar.slice(2, 4).map((x) => x.id);
    if (lvl >= UNLOCK_AT[5] && bar[0]) this.setFlag('skun:' + bar[0], 1);
    if (lvl >= UNLOCK_AT[6] && bar[1]) this.setFlag('skun:' + bar[1], 1);
    this.setFlag(key, 1);
  }
  /** Every skill as the Skills page shows it: unlocked or not, rank and progress, morphs. */
  skillsView() {
    const c = this.kit.calling, lvl = this.level('melee');
    const one = (sk: { id: string; name: string; icon: string; desc: string }, need: number, kind: string) => {
      const uses = Number(this.flag('skuse:' + sk.id) ?? 0), rank = skillRankFor(uses), m = this.morphOf(sk.id);
      const next = RANK_AT[rank] ?? null;
      return {
        id: sk.id, name: m ? MORPHS[sk.id][m === 'a' ? 0 : 1].name : sk.name, base: sk.name, icon: sk.icon, desc: sk.desc, kind, need,
        open: lvl >= need, unlocked: this.skillUnlocked(sk.id), free: this.weaponSkillIds().includes(sk.id), carried: sk.id === this.kit.weaponSkill.id || sk.id === this.kit.secondSkill?.id,
        rank, uses, next, from: RANK_AT[rank - 1], morph: m,
        morphs: (MORPHS[sk.id] ?? []).map((x, i) => ({ key: (i ? 'b' : 'a') as 'a' | 'b', name: x.name, desc: x.desc })),
      };
    };
    const cross = crossUtilities(this.apprentice);
    return {
      pool: this.skillPool(), temple: this.atTemple(), respec: (this.skillPool().total - this.skillPool().left) * RESPEC_PER_POINT,
      calling: [one(c.skills[0], UNLOCK_AT[3], 'Heal · key 4'), one(c.skills[1], UNLOCK_AT[4], 'Signature · key 5'), one(c.skills[2], UNLOCK_AT[7], 'Elite · key 8'), ...(c.elites ?? []).map((x) => one(x, UNLOCK_AT[7], 'Elite · key 8, chosen instead'))],
      utilities: [...c.utilities, ...cross].map((u) => one(u, UNLOCK_AT[5], cross.includes(u) ? 'Borrowed from your master' : 'Utility · keys 6 and 7')),
      weapons: [...Object.values(SECOND_SKILLS).map((w) => one(w!, UNLOCK_AT[1], 'Weapon skill · key 2')), ...Object.values(WEAPON_SKILLS).map((w) => one(w, UNLOCK_AT[2], 'Weapon skill · key 3'))].filter((w, i, all) => all.findIndex((o) => o.id === w.id) === i),
      lines: LINES.map((l) => ({ id: l.id, name: l.name, blurb: l.blurb, opensWhen: l.opensWhen, open: this.openLines().includes(l), ranks: this.lineRanks(l.id), passives: passivesOfLine(l.id).map((p) => ({ id: p.id, name: p.name, desc: p.desc, icon: p.icon, carried: p.carried, need: p.ranks, got: !!this.flag('skun:' + p.id), live: passiveLive(p, this.kit.bar) })), skills: l.skills.map((s) => one(s, s.need, `${s.cost.pool === 'magicka' ? 'Magicka' : 'Stamina'} ${s.cost.n} · keys 6 and 7`)) })),
    };
  }

  // ---- Temples: kneel at the altar to unlearn, or to change build
  private templeSpots: { x: number; y: number; z: number }[] | null = null;
  private temples(): { x: number; y: number; z: number }[] {
    if (this.templeSpots) return this.templeSpots;
    const out: { x: number; y: number; z: number }[] = [];
    for (const site of sitePlan().sites) for (const pr of site.props) if (pr.altar) out.push({ x: pr.x, y: pr.y, z: pr.z });
    out.push({ x: TEMPLE.x + 0.5, y: heightAt(TEMPLE.x, TEMPLE.z), z: TEMPLE.z + 0.5 });
    return (this.templeSpots = out);
  }
  /** Kneeling distance from an altar. */
  atTemple(): boolean {
    const p = this.player.position;
    return this.temples().some((t) => Math.hypot(t.x - p.x, t.z - p.z) < 6 && Math.abs(t.y - p.y) < 4);
  }

  /** What the talent screen shows of the trees: each talent with the icon of the skill it changes, and the saved builds. */
  talentView() {
    const have = this.learned(), lvl = this.level('melee'), c = this.kit.calling;
    const skills = [...c.skills, ...(c.elites ?? []), ...c.utilities, this.kit.weaponSkill];
    // A talent's icon: the skill its words name, or the calling's signature for its mechanic and the rest
    const iconFor = (text: string) => skills.find((sk) => text.includes(sk.name))?.icon ?? c.skills[1].icon;
    return {
      points: this.skillPool().left, total: this.skillPool().total, level: lvl,
      calling: { name: c.name, role: c.role, color: c.mechanic.color, icon: c.skills[1].icon, mechanic: c.mechanic.name, plays: c.mechanic.desc, element: (() => { const el = this.weaponElement() ?? CALLING_ELEMENT[this.calling]; return el ? { ...ELEMENTS[el], weapon: !!this.weaponElement() } : null; })() },
      fighting: this.mode === 'play' && this.elapsed - this.lastCombat < 6,
      trees: TREES[this.calling].map((t) => ({
        id: t.id, name: t.name, desc: t.desc, icon: iconFor(t.desc),
        spent: spent(have, t.id), gate: TIER_GATE, bar: t.bar.map((u) => c.utilities.find((s) => s.id === u)?.name ?? u),
        talents: t.talents.map((d) => ({ id: d.id, name: d.name, desc: d.desc, tier: d.tier, ranks: d.ranks, rank: rankOf(d.id, have), capstone: !!d.capstone, turn: !!d.turn, why: canLearn(d.id, have, this.calling, lvl, this.poolExtra()), icon: d.icon ?? iconFor(d.name + ' ' + d.desc) })),
      })),
      bridges: BRIDGES[this.calling].map((d) => ({ id: d.id, name: d.name, desc: d.desc, between: d.between, row: d.row, need: BRIDGE_NEED[d.row], tier: d.tier, ranks: 1, rank: rankOf(d.id, have), capstone: false, why: canLearn(d.id, have, this.calling, lvl, this.poolExtra()), icon: iconFor(d.name + ' ' + d.desc) })),
      builds: this.builds().map((b) => b && {
        name: b.name,
        // (how it's spread: the tree names and their points, most first)
        sum: TREES[this.calling].map((t) => [t.name, spent(b.talents, t.id)] as const).filter(([, n]) => n > 0).sort((a, z) => z[1] - a[1]).map(([n, k]) => `${n} ${k}`).join(' · ') || 'No talents',
        on: b.talents.length === have.length && [...b.talents].sort().join() === [...have].sort().join() && b.bar.join() === this.kit.bar.slice(2, 4).map((x) => x.id).join(),
      }),
    };
  }

  // Builds (GW2's build templates): three saved sets of talents and utilities for each calling, to
  // switch between out of a fight, so a Warden can hold the line in a dungeon and go back to the
  // Toll for the open world without learning it all again.
  private builds(): ({ name: string; talents: string[]; bar: string[]; elite?: string } | null)[] {
    const v = this.flag('builds:' + this.calling);
    const list = Array.isArray(v) ? (v as ({ name: string; talents: string[]; bar: string[]; elite?: string } | null)[]) : [];
    return [0, 1, 2].map((i) => list[i] ?? null);
  }
  saveBuild(i: number): string | null {
    if (i < 0 || i > 2) return null;
    const list = this.builds(), have = this.learned();
    const top = TREES[this.calling].map((t) => [t.name, spent(have, t.id)] as const).sort((a, z) => z[1] - a[1])[0];
    list[i] = { name: have.length ? top[0] : 'Untrained', talents: have, bar: this.kit.bar.slice(2, 4).map((x) => x.id), elite: this.kit.elite.id };
    this.setFlag('builds:' + this.calling, list);
    this.persist();
    return null;
  }
  loadBuild(i: number): string | null {
    const b = this.builds()[i];
    if (!b) return 'Nothing saved there yet.';
    if (this.mode === 'play' && this.elapsed - this.lastCombat < 6) return 'Not while you are fighting.';
    if (this.mode === 'play' && !this.atTemple()) return 'Builds are changed at a temple: kneel at the altar of any chapel, the Glass Kirk or the Hall of the Two Stones.';
    // Learned again in order, as far as the points and tiers allow now (a build saved at a higher level
    // than you are fills what it can)
    const lvl = this.level('melee'), got: string[] = [];
    this.setFlag('talents:' + this.calling, []);
    for (const id of b.talents) if (!canLearn(id, got, this.calling, lvl, this.poolExtra())) got.push(id);
    this.setFlag('talents:' + this.calling, got);
    this.retune();
    if (b.elite) this.setElite(b.elite);
    this.setUtilities(b.bar);
    this.sfx('levelUp', 0.5);
    this.persist();
    return got.length < b.talents.length ? `Some of that build needs a higher level: ${got.length} of its ${b.talents.length} points are in.` : null;
  }

  /** Change calling: only out of a fight. Returns why not, or null. */
  setCalling(id: CallingId): string | null {
    if (this.mode === 'play' && this.elapsed - this.lastCombat < 6) return 'Not while you are fighting.';
    const c = callingById(id);
    if (!c) return 'No such calling.';
    // A calling is for life, as in WoW and ESO. Characters made before that keep one change.
    if (this.mode === 'play' && this.flag('callingSet')) return 'Your calling is yours for life. To learn another\'s skills, apprentice yourself to one of its masters from level 25.';
    if (this.mode === 'play') this.setFlag('callingSet', 1);
    this.setFlag('class', id);
    this.applyCalling();
    if (this.mode === 'play') {
      this.hud.banner(c.name, c.role, true);
      this.particles.burst(tmpV.copy(this.player.position).setY(this.player.position.y + 1), c.mechanic.color, 24);
      this.sfx('discover');
    }
    return null;
  }

  private newGame(name: string, look: Appearance, origin: string, calling: CallingId = 'warden'): void {
    this.online.disconnect(); // the new character connects under its own name once it is in the world
    const settings = this.save.settings;
    this.charId = newCharacterId();
    this.save = newSave(name, look);
    this.save.settings = settings;
    this.save.origin = origin;
    this.save.flags.class = calling;
    this.save.flags.callingSet = 1; // chosen at creation, for life
    // A Pathfinder starts with a hunting bow from the Hollin smithy, the old sword in the pack beside it
    if (calling === 'pathfinder' && ITEMS.w_hollin_bow) { this.save.equip.weapon = 'w_hollin_bow'; const slot = this.save.inv.indexOf(null); if (slot >= 0) this.save.inv[slot] = { id: 'worn_sword', n: 1 }; }
    // (a Warden starts with a shield on the arm: a Hollin heater)
    if (calling === 'warden' && ITEMS.s_hollin_heater) { this.save.equip.offhand = 's_hollin_heater'; this.save.flags.wardenShield = 1; }
    // (a Prowler starts with a dagger: quick, and made for the back of a foe that's looking elsewhere)
    if (calling === 'prowler' && ITEMS.w_hollin_dagger) { this.save.equip.weapon = 'w_hollin_dagger'; const slot = this.save.inv.indexOf(null); if (slot >= 0) this.save.inv[slot] = { id: 'worn_sword', n: 1 }; }
    // (a caster starts with a staff in hand: their spells come off the end of it. The sword goes in the bag)
    if (CASTERS.has(calling) && ITEMS.w_hollin_staff) { this.save.equip.weapon = 'w_hollin_staff'; const slot = this.save.inv.indexOf(null); if (slot >= 0) this.save.inv[slot] = { id: 'worn_sword', n: 1 }; this.save.flags.casterStaff = 1; }
    const o = originById(origin);
    if ('marks' in o.start) this.save.marks += o.start.marks;
    else this.save.xp[o.start.skill] = xpForLevel(o.start.level, o.start.skill);
    this.inv = new Inventory(this.save);
    (this.hud as unknown as { ctx: unknown }).ctx = this.uiCtx();
    writeSave(this.save, saveKeyFor(this.charId));
    setLastPlayed(this.charId);
    this.hasSave = true;
    this.previewLook(null);
    this.front.hide();
    this.player.setAppearance(look, this.scene);
    this.startPlay(true);
  }

  // =================================================================== Arrival intro
  private beginIntro(): void {
    this.startPending = null;
    this.mode = 'intro';
    this.hud.hideTitle();
    this.hud.setHudHidden(true);
    this.hud.setCinema(true, true);
    this.dress();
    this.player.model.root.visible = true;
    this.player.yaw = this.save.yaw;
    // A new character's first time: the storybook of the land, then down the Wend into Hollin Ford
    const flyover = () => { if (this.mode !== 'intro') return; this.intro = { t: 0, shot: -1 }; this.front.showIntro(); };
    if (this.flag('prologueSeen')) { flyover(); return; }
    this.setFlag('prologueSeen', 1);
    this.intro = null;
    this.front.showPrologue(flyover);
  }

  private endIntro(): void {
    if (this.mode !== 'intro') return;
    this.intro = null;
    this.hud.setCinema(false, true);
    this.front.hide();
    this.finishStart(true);
  }

  // =================================================================== Cinematics (game/Cinema.ts)
  private cinema: Cinema | null = null;
  private cineHid: THREE.Object3D[] = [];
  private cineBell = false;
  /** Play one, then get on with `after`. Seen once, it's in the journal to watch again. */
  cinematic(id: string, after?: () => void): void {
    const film = CINE.get(id);
    if (!film || this.mode !== 'play' || this.cinema?.on) { after?.(); return; }
    this.cinema ??= new Cinema({
      scene: this.scene, camera: this.camera, fx: this.particles, api: this, ui: document.body,
      voxels: () => this.world.voxels, mats: () => this.world.props, blocks: () => this.world.looseMat,
      look: (who) => (who.startsWith('comp:') ? COMP_DEFS[who.slice(5) as keyof typeof COMP_DEFS]?.look : NPCS.find((n) => n.id === who)?.look) as Appearance ?? null,
      name: (who) => (who === 'you' ? this.save.name : who === 'comp' ? COMP_DEFS[this.compActive() as keyof typeof COMP_DEFS]?.name ?? '' : NPCS.find((n) => n.id === who)?.name ?? ''),
      you: () => this.player.model, yourPos: () => this.player.position,
      ready: (x, z) => this.world.chunks.isReady(x, z, 3),
      sfx: (n, v) => this.sfx(n, v), theme: (t) => this.storyTheme(t, 9999),
      hour: (h) => setStoryHour(h),
      sky: (rain) => { if (rain === null) this.weatherT = 0; else this.world.sky.setWeather({ cloud: rain > 0 ? 0.6 + rain * 0.4 : 0.12, precip: rain, snow: false, mist: rain * 0.3, name: '' }, true); },
      clear: (on, keep) => this.cineClear(on, keep),
      ring: () => { this.sfx('bell'); (this.world.structures.bell.userData as { swing?: number }).swing = 1; },
    });
    this.dismount(true);
    this.cancelActions();
    this.hud.closeAll();
    this.cinema.play(film, () => { this.storyMusic = null; this.mode = 'play'; this.hud.setHudHidden(false); this.setFlag('cine:' + id, 1); after?.(); setStoryHour(this.skyOfStory()?.hour ?? null); });
    this.mode = 'intro';
    this.hud.setHudHidden(true);
  }
  /** The ones this character's seen, for the journal's story page. */
  cinesSeen(): { id: string; title: string; quest: string }[] { return CINES.filter((c) => this.flag('cine:' + c.id) || this.stage(c.quest) === 'done').map((c) => ({ id: c.id, title: c.title, quest: c.quest })); }
  private cineClear(on: boolean, keep = false): void {
    if (on) {
      // (everybody there is, whoever put them there: every figure and every beast says it's one. You're put where the film wants you)
      const all: THREE.Object3D[] = this.newYearT ? [this.newYearT.quiet()] : [], you = this.player.model.root;
      this.scene.traverseVisible((o) => { if (o.userData.figure && o !== you && !this.cinema?.owns(o)) all.push(o); });
      for (const e of this.enemies) all.push(e.telegraph as unknown as THREE.Object3D);
      if (!this.cineHid.length) { this.cineBell = this.world.structures.bell.visible; this.world.structures.bell.visible = true; }
      this.cineHid.push(...all.filter((o) => o?.visible));
      for (const o of this.cineHid) o.visible = false;
    } else { for (const o of this.cineHid) o.visible = true; this.cineHid = []; this.world.structures.bell.visible = this.cineBell; }
    this.setPieces.show(!on || keep);
  }
  /** The world itself, as well as this computer's asked to draw it: in play, and in a cinematic. */
  private drawWorld(dt: number): void {
    const fine = this.save.settings.finePicture !== false;
    if (this.world) this.deep.update(dt, this.camera, this.world.sky.waterTint, this.world.sky.night, fine, this.renderer.domElement.height);
    if (this.world) {
      // The fine picture's share of the world's own drawing: relief on the blocks, and shadows that reach further ahead
      LIGHT.uFine.value = fine ? 1 : 0;
      this.world.sky.reachShadows(fine);
      const e = this.camera.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1;
      this.world.sky.look.set(-e[8] / l, -e[10] / l);
    }
    // Shadows are drawn on every other frame: they're half the work of a town, and the sun's in no hurry
    { const sm = this.renderer.shadowMap; sm.autoUpdate = false; if ((this.shadowTurn = (this.shadowTurn + 1) % (this.storms.k > 0.5 ? 4 : 2)) === 0) sm.needsUpdate = true; }
    if (fine && this.world) {
      const sky = this.world.sky;
      this.picture.setLight(sky.sunDir, sky.sun.color, sky.night, sky.weather.cloud, sky.underwater, sky.underground, sky.weather.precip, sky.weather.snow);
      this.picture.render(dt);
    } else this.renderer.render(this.scene, this.camera);
    this.renderer.shadowMap.autoUpdate = true; // (for whatever else is drawn: the hands, a portrait)
  }
  /** A frame of one: the film, the land and the sky round it, and nothing else. */
  private cineFrame(dt: number): void {
    const C = this.cinema!, focus = C.update(dt), sky = this.world.sky, P = this.player.position, sc = C.on ? C.scape : null;
    this.world.update(dt, focus, this.elapsed, 0);
    this.birds.none = C.noBirds;
    this.birds.update(dt, focus, sky.night);
    this.particles.update(dt);
    // (the realm still hears from you, standing where you were)
    this.social.update(dt);
    this.online.update(dt, { x: P.x, y: P.y, z: P.z, yaw: this.player.yaw, anim: 'idle', held: 'none', mount: null } as Parameters<typeof this.online.update>[1]);
    this.swingBell(dt);
    const c = this.camera.position;
    this.audio.hear(c.x, c.y, c.z, Math.atan2(this.camera.matrixWorld.elements[8], this.camera.matrixWorld.elements[10]));
    this.audio.ambience(dt, { night: sky.night, river: sc?.river ?? 0, fire: 0, underground: false, inTown: !!sc?.crowd, crowd: sc?.crowd ?? 0, rain: sc?.rain ?? 0, bed: sc?.bed } as Parameters<typeof this.audio.ambience>[1]);
    this.audio.musicContext({ theme: this.storyMusic?.theme ?? 'greenwake', combat: false });
    this.input.endFrame();
    this.camera.updateMatrixWorld();
    this.drawWorld(dt);
  }

  /** One frame of the intro: which shot, where the camera is on it, and the fades between shots. */
  private introFrame(dt: number): void {
    const it = this.intro!;
    it.t += dt;
    let acc = 0, i = 0;
    while (i < INTRO.length && it.t > acc + INTRO[i].seconds) { acc += INTRO[i].seconds; i++; }
    if (i >= INTRO.length) { this.endIntro(); return; }
    const shot = INTRO[i];
    const local = it.t - acc;
    if (i !== it.shot) {
      it.shot = i;
      this.front.caption(shot.kicker, typeof shot.text === 'function' ? shot.text(originById(this.save.origin)) : shot.text);
    }
    const k = THREE.MathUtils.smootherstep(local / shot.seconds, 0, 1);
    const lerp3 = (a: [number, number, number], b: [number, number, number]) => new THREE.Vector3(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
    this.camera.position.copy(lerp3(shot.from.at, shot.to.at));
    this.camera.lookAt(lerp3(shot.from.look, shot.to.look));
    // Fade up from black at the start, dip to black between shots, and hold the last shot clear.
    const last = i === INTRO.length - 1;
    const fadeIn = i === 0 ? 1 - local / 1.6 : 1 - local / 0.6;
    const fadeOut = last ? 0 : (local - (shot.seconds - 0.6)) / 0.6;
    this.front.fade(THREE.MathUtils.clamp(Math.max(fadeIn, fadeOut), 0, 1));
  }

  private startPending: { fresh: boolean } | null = null;
  /** The sky the chapter you're in wants, if it does (data/content/types.ts StorySky). */
  private storySky: StorySky | null = null;
  private skyOfStory(): StorySky | null { const P = this.player.position; return STORY_SKIES.find((s) => Math.hypot(s.at[0] - P.x, s.at[1] - P.z) < s.r && s.when(this)) ?? null; }

  private startPlay(fresh = false, title = 'Finding your feet…'): void {
    if (!this.world || this.startPending) return;
    // A character saved in Morrow when it was a map of its own: set down where Morrow is now, east over the sea
    if (this.save.land === 'morrow') { this.save.pos[0] += MORROW_OX; this.save.land = undefined; this.setFlag('voyage', null); }
    this.previewLook(null);
    this.front.hide();
    for (const q of ['dkQuay', 'dkOwed', 'dkTeach', 'dkReckoner', 'dkBecky']) delete this.save.quests[q];
    // (back from a reload in one of the tower's halls with no climb going: put out at its door, not left in a sealed room)
    if (!this.tower?.run && Tower.inHall(this.save.pos[0], this.save.pos[1], this.save.pos[2])) this.save.pos = [TOWER_AT.x - 9.5, Math.floor(heightAt(TOWER_AT.x - 9.5, TOWER_AT.z + 0.5)) + 0.1, TOWER_AT.z + 0.5];
    // (back from a reload on the Forgotten Kingdom with no match going: your own things back, and home where you set out from)
    if (!this.survival?.active && this.save.flags['sv:stash']) { restoreStash(this.save); this.dress(); }
    // (logged out aboard Gammer: back on her, at the same place on her deck, wherever she is now)
    const onGammer = this.flag('gammerAt') as [number, number, number] | null | undefined;
    if (onGammer) this.save.pos = toWorld(gammerPose(), onGammer[0], onGammer[1] + 0.05, onGammer[2]);
    const [sx, , sz] = this.save.pos;
    this.player.teleport(this.save.pos[0], this.save.pos[1], this.save.pos[2]);
    // Explored chunks are saved by chunk key, and a key depends on the world's size: convert saves
    // from before the world grew past 0, and from before the outer lands
    if (!this.flag('mapV2')) { this.save.explored = this.save.explored?.map(legacyChunkKey); this.setFlag('mapV2'); this.setFlag('mapV3'); this.setFlag('mapV4'); }
    else if (!this.flag('mapV3')) { this.save.explored = this.save.explored?.map(v2ChunkKey); this.setFlag('mapV3'); this.setFlag('mapV4'); }
    // (the world grew west and north for Verandah: the map's chunks renumbered)
    else if (!this.flag('mapV4')) { this.save.explored = this.save.explored?.map(v3ChunkKey); this.setFlag('mapV4'); }
    // (counted as explored at once, not as each tile is painted back: a save in the meantime used to write out only the
    // tiles painted so far, and the map forgot the rest; owner 2026-11-19, "the map doesn't always keep where you've been")
    if (this.save.explored?.length) { for (const k of this.save.explored) this.world.explored.add(k); this.world.chunks.queueMapTiles(this.save.explored); }
    const worn = this.flag('title') as string | undefined;
    this.hud.setTitle(worn ? FEATS.find((f) => f.id === worn)?.title ?? null : null);
    this.startPending = { fresh };
    this.hud.showTitle(title);
    void sx; void sz;
  }

  /** Called once the chunks around the player are generated and meshed. */
  private finishStart(fresh: boolean): void {
    dispatchEvent(new Event('touchbuttons')); // (a phone that's set to show them always, or never)
    this.startPending = null;
    this.mode = 'play';
    if (this.falling) { this.player.teleport(FALL_AT.x, FALL_AT.y, FALL_AT.z); this.rig.pitch = 0.9; this.sfx('fwRise', 0.5); } // (the lake's ready for you)
    warmIcons(this.inv.slots.flatMap((s) => (s ? [s.id] : []))); // (the pack's pictures, ready for when it's opened)
    this.moralCache = null; this.regularsCache = null;
    this.bookFromChoices();
    this.hud.hideTitle();
    this.fitPack();
    this.sweepUnknown();
    this.noteLooks();
    // What's new since this player last looked (once an update, for the whole account on this computer)
    {
      let seen = 0;
      try { seen = Number(localStorage.getItem('everrealm.newsSeen') ?? 0); } catch { /* private window */ }
      if (seen < NEWS_V && !fresh) setTimeout(() => { if (this.mode === 'play') this.hud.showNews(newsHtml(seen ? Math.max(1, NEWS_V - seen) : 1)); }, 2500);
      try { localStorage.setItem('everrealm.newsSeen', String(NEWS_V)); } catch { /* private window */ }
    }
    setTimeout(() => this.ownerMovesHome(), 5000);
    // A torch for everyone (it comes out after dark); given once to characters made before torches
    if (!this.flag('gotTorch')) { if (this.inv.count('torch') > 0 || this.give('torch', 1)) this.setFlag('gotTorch', true); }
    // What the account owns from the store, to this character (once each; the server says what's owned)
    void storeOwned().then((owned) => {
      for (const id of owned ?? []) {
        if (!ITEMS[id] || this.flag('store:' + id)) continue;
        if (this.give(id, 1)) { this.setFlag('store:' + id, true); this.hud.system(`From the Everrealm store: ${ITEMS[id].name}. Thank you for keeping the lights on.`); }
      }
    });
    this.dress();
    this.player.model.root.visible = true;
    this.player.yaw = this.save.yaw;
    this.rig.yaw = this.save.yaw + Math.PI;
    // Never start the game stuck inside something built since the save
    this.player.standClear();
    this.rig.snap(this.player.position);
    this.hp = Math.min(this.maxHp, Math.max(1, this.save.hp));
    for (const n of this.npcs) n.placed = false;
    // Old Notch stays dead across sessions.
    for (const e of this.enemies) if (e.def.type === 'notch' && this.flag('notchKilled')) { e.hp = 0; e.state = 'dead'; e.respawnIn = Infinity; e.model.root.visible = false; }
    // A pour interrupted by closing the tab finishes off-screen.
    if (this.stage('fordBell') === 'casting') this.save.quests.fordBell = 'report';
    this.world.structures.bell.visible = ['report', 'done'].includes(this.stage('fordBell') ?? '');
    this.hud.setPortrait(this.save.look);
    this.applyCalling();
    this.festivals.greet(fresh);
    // A new character's first day: Davy Ashby is waiting by the road to show them round (data/content/firstDay.ts)
    if (fresh && !this.stage('firstDay')) this.setStage('firstDay', 'meet');
    // Characters from before it are offered the tour once, on the tracker; telling Davy they know the way ends it (owner 2026-11-26)
    else if (!fresh && !this.stage('firstDay') && !this.flag('firstDayOffered')) {
      this.setFlag('firstDayOffered', 1);
      this.setStage('firstDay', 'meet');
      setTimeout(() => { if (this.mode === 'play') this.hud.system('Davy Ashby, the reeve’s lad, is showing people round Hollin Ford: every part of the game, one thing at a time. Find him by the road into the village if you’d like the tour. It’s on your tracker.'); }, 4000);
    }
    if (!this.flag('class')) {
      // Characters from before callings: show them the choice once (they play as Wardens until they pick)
      this.setFlag('class', 'warden');
      this.hud.system('Callings have come to the Charter Counties. Choose how you fight in the journal (J): you can change it any time out of a fight.');
      setTimeout(() => this.hud.openJournalAt('calling'), 1200);
    }
    this.audio.unlock();
    this.hud.setTracker(this.questEntries());
    if (this.online.enabled && this.online.status === 'off') this.online.connect(this.save.name, this.wornLook(), this.save.playTime);
    // The day's login reward, waiting in the journal. A new character gets to see the world first;
    // someone coming back gets the journal opened for them, as long as nothing else is on screen.
    // (and told once a day, not after every journey)
    if (this.dailies.loginReady && this.loginTold !== this.save.name + new Date().toDateString()) setTimeout(() => {
      if (this.mode !== 'play' || !this.dailies.loginReady) return;
      this.loginTold = this.save.name + new Date().toDateString();
      this.hud.setJournalAlert(true);
      this.hud.system('A login reward is waiting in your journal (J), under Today.');
      if (!fresh && this.save.playTime > 600 && !this.dialogue && !this.hud.anyOpen()) this.hud.openJournalAt('login');
    }, fresh ? 30000 : 2500);
    if (this.arriving) {
      this.hud.banner(this.arriving, this.arrivingBy === 'waymark' ? 'By waymark' : this.arrivingBy === 'dungeon' ? this.arrivingSub : 'The post cart sets you down');
      this.arriving = null;
    }
    if (fresh) {
      this.hud.banner('Hollin Ford', 'Hollindale');
      this.currentRegion = 'hollin';
      if (!this.save.discovered.includes('hollin')) this.save.discovered.push('hollin');
      const touch = document.body.classList.contains('touch');
      setTimeout(() => this.hud.system(touch ? 'The stick on the left moves you. Drag anywhere else to look around.' : 'WASD to move. Drag the mouse to look around.'), 1500);
      setTimeout(() => this.hud.system(touch ? 'People with a gold ! have something to say. Tap the prompt, or Use, to talk.' : 'People with a gold ! have something to say. Press E to talk.'), 5000);
    }
    this.persist();
  }

  // =================================================================== Inventory actions
  /** Look over the unidentified piece in pack slot i with a loupe (one used up): it becomes what it was all along. */
  private identify(i: number): void {
    const st = this.save.inv[i], def = st && ITEMS[st.id];
    if (!st || !def?.unid) return;
    if (this.count('loupe') < 1) {
      // (and whoever's nearest that sells one, pinned on the map)
      const P = this.player.position, sells = new Set(Object.values(SHOPS).filter((s) => s.stock.some((q) => q.item === 'loupe')).map((s) => s.owner));
      let near: Npc | null = null, best = Infinity;
      for (const n of this.npcs) { if (!sells.has(n.def.id)) continue; const d = Math.hypot(n.pos.x - P.x, n.pos.z - P.z); if (d < best) { best = d; near = n; } }
      this.hud.system(`${def.name}: you'll need a jeweller's loupe to see what it is. ${near ? `The nearest for sale is with ${near.def.name}, ${best < 1000 ? `${Math.max(10, Math.round(best / 10) * 10)} m` : `${(best / 1000).toFixed(1)} km`} away.` : 'General merchants and the pedlars sell them.'}`);
      if (near) this.markOnMap(near.pos.x, near.pos.z, near.def.name);
      this.sfx('fail');
      return;
    }
    this.take('loupe', 1);
    this.inv.removeAt(i, 1);
    this.inv.add(def.unid, 1);
    const now = ITEMS[def.unid];
    this.hud.banner(now.name, 'Identified', true);
    this.hud.system(`Identified: ${now.name}.${now.enchant ? ' It\'s enchanted.' : ''}`);
    this.sfx(now.rarity === 'epic' || now.enchant ? 'discover' : 'pickup');
    this.hud.refresh('inv');
  }

  /**
   * Put on the best of what you carry (owner 2026-11-13: "add a way to equip the best equipment you have"): for the
   * weapon, each piece of armour and each piece of jewellery, whatever in the pack scores higher than what's worn there,
   * by the same measure the tooltips compare with, the rarer and then the dearer winning where two score alike. Unidentified pieces are left for you to look at first.
   */
  equipBest(): void {
    const eq = this.save.equip as unknown as Record<string, string | null | undefined>;
    const score = (id: string | null | undefined): number => {
      const d = id ? ITEMS[id] : undefined;
      if (!d) return -1;
      // (gear is horizontal: pieces for a slot mostly score alike, so the rarer and then the dearer is the better)
      const sh = shieldStats(d);
      if (sh) return sh.guard / 0.03 + sh.defense + sh.vigor / 10 + sh.bash / 0.2 + sh.roll / 0.04 + ['common', 'uncommon', 'rare', 'epic', 'legendary'].indexOf(d.rarity) * 0.3 + Math.min(d.value, 9999) / 100000;
      const base = d.jewel ? (d.jewel.vigor ?? 0) / 10 + (d.jewel.crit ?? 0) / 0.01 + (d.jewel.wind ?? 0) / 0.02 + (d.jewel.haste ?? 0) / 0.01 : gearPoints(d);
      return base + ['common', 'uncommon', 'rare', 'epic', 'legendary'].indexOf(d.rarity) * 0.3 + Math.min(d.value, 9999) / 100000;
    };
    const slotOf = (id: string): string[] => {
      const d = ITEMS[id];
      // (nothing still unidentified, and nothing you're not yet the level to wear)
      if (!d || d.unid || !this.canWear(id)) return [];
      // (a shield only beside a one-handed weapon)
      if (shieldStats(d)) { const fam = this.blade?.model?.family; return fam && BOTH_HANDS.has(fam) ? [] : ['offhand']; }
      return d.weapon ? ['weapon'] : d.armor ? [d.armor.slot] : d.jewel ? (d.jewel.slot === 'ring' ? ['ring1', 'ring2'] : [d.jewel.slot]) : [];
    };
    const changed: string[] = [];
    for (let pass = 0; pass < 2; pass++) {
      // the best candidate for each slot, highest first, so a ring goes to the weaker of the two
      const cands = this.save.inv.map((st, i) => (st ? { i, id: st.id, s: score(st.id), slots: slotOf(st.id) } : null)).filter((c): c is { i: number; id: string; s: number; slots: string[] } => !!c && c.slots.length > 0).sort((a, b) => b.s - a.s);
      let any = false;
      for (const c of cands) {
        const st = this.save.inv[c.i];
        if (!st || st.id !== c.id) continue;
        const slot = c.slots.slice().sort((a, b) => score(eq[a]) - score(eq[b]))[0];
        if (c.s <= score(eq[slot]) + 0.01) continue;
        const old = eq[slot] ?? null;
        this.inv.removeAt(c.i, 1);
        eq[slot] = c.id;
        if (old) this.inv.add(old, 1);
        // (a two-hander put in hand takes the shield off the arm)
        const fam = slot === 'weapon' ? ITEMS[c.id].weapon?.model?.family : undefined;
        if (fam && BOTH_HANDS.has(fam) && eq.offhand) { this.inv.add(eq.offhand, 1); eq.offhand = null; }
        changed.push(ITEMS[c.id].name);
        any = true;
      }
      if (!any) break;
    }
    if (!changed.length) { this.hud.system('You already wear the best of what you carry.'); this.sfx('click'); return; }
    this.hp = Math.min(this.hp, this.maxHp);
    this.dress();
    this.sfx('equip');
    this.hud.system(`You put on the best you have: ${changed.join(', ')}.`);
    this.persist();
    this.hud.refresh();
  }
  private useSlot(i: number): void {
    const st = this.save.inv[i];
    if (!st) return;
    const def = ITEMS[st.id];
    if (def.furn) { this.hud.system(this.home.owned ? `Furniture goes down at home: press E inside ${this.myHome()?.name ?? 'your home'} and choose Arrange the furniture.` : 'Furniture needs a house to go in. There\'s a cottage for sale on the road east of Hollin Ford.'); return; }
    if (def.unid) { this.identify(i); return; }
    // A shield: onto the left arm. A two-handed weapon in hand goes into the pack to make room for it.
    if (shieldStats(def)) {
      const eq = this.save.equip, fam = this.blade?.model?.family;
      if (fam && BOTH_HANDS.has(fam)) {
        if (!this.inv.canAdd(eq.weapon!)) { this.hud.system('A shield needs a hand free, and your pack is too full to put the weapon away.'); this.sfx('fail'); return; }
        this.hud.system(`A shield needs a hand free: your ${ITEMS[eq.weapon!].name.toLowerCase()} goes into your pack.`);
        this.inv.add(eq.weapon!, 1); eq.weapon = null;
      }
      const old = eq.offhand ?? null;
      this.inv.removeAt(i, 1);
      eq.offhand = st.id;
      if (old) this.inv.add(old, 1);
      this.hp = Math.min(this.hp, this.maxHp);
      this.setFlag('found:' + st.id);
      this.first('equip'); this.hud.system(`Equipped ${def.name}.`);
      this.sfx('equip');
      this.hud.refresh();
      return;
    }
    if (def.jewel) {
      const eq = this.save.equip, slot = def.jewel.slot === 'ring' ? (!eq.ring1 ? 'ring1' : !eq.ring2 ? 'ring2' : 'ring1') : def.jewel.slot;
      const old = eq[slot] ?? null;
      this.inv.removeAt(i, 1);
      eq[slot] = st.id;
      if (old) this.inv.add(old, 1);
      this.hp = Math.min(this.hp, this.maxHp);
      this.hud.system(`You put on the ${def.name.toLowerCase()}.`);
      this.sfx('equip');
      this.dress();
      this.hud.refresh();
      return;
    }
    // A torch or a belt lantern: into the Light slot
    if (st.id === 'torch' || st.id === 'belt_lantern' || st.id === 'becky_lantern') { this.setLight(st.id); return; }
    // A rod: fish with this one from now on (until you choose another, or it leaves your pack)
    if (def.tool?.skill === 'fishing') { this.setFlag('rod', st.id); this.hud.system(`You'll fish with the ${def.name.toLowerCase()}.`); this.sfx('equip'); this.hud.refresh(); return; }
    // Bait: on the hook, or (the bait already on it) off again
    if (BAIT_OF[st.id] && def.kind !== 'food' && this.flag('bait') === st.id) { this.setFlag('bait', null); this.hud.system('You take the bait off. Fishing with a bare hook.'); this.sfx('click'); this.hud.refresh(); return; }
    if (BAIT_OF[st.id] && def.kind !== 'food') { this.setFlag('bait', st.id); this.hud.refresh(); this.hud.system("You'll fish with " + def.name.toLowerCase() + ' on the hook (one a cast). You have ' + this.inv.count(st.id) + '.'); this.sfx('click'); return; }
    // A garden piece: start laying it in your yard, or stop (data/farmingSix.ts)
    if (DECOR_OF_ITEM[st.id]) { if (this.flag('decorPick') === st.id) { this.setFlag('decorPick', null); this.hud.system(`You stop laying ${def.name.toLowerCase()}.`); } else { this.setFlag('decorPick', st.id); this.hud.system(`Laying ${def.name.toLowerCase()}: face where it goes in your yard and press E. Use it again from your bag to stop.`); } this.sfx('click'); this.hud.refresh(); this.garden.refresh(); return; }
    // A seed: sow this one next in tilled ground (farming part four: flowers made the best-seed guess wrong too often)
    { const crop = CROPS.find((c) => c.seed === st.id && c.patch === 'allotment'); if (crop) { this.setFlag('sowing', st.id); this.hud.system(`You'll sow ${def.name.toLowerCase()} next, while you have it. (Farming ${crop.level}.)`); this.sfx('click'); this.hud.refresh(); this.garden.refresh(); return; } }
    if (st.id.startsWith('petcos_')) {
      const cid = st.id.slice(7);
      this.inv.removeAt(i, 1);
      this.setFlag('petCos:' + cid, 1);
      this.hud.system(`${def.name.replace(/ \(for a pet\)$/, '')} is in your pets' wardrobe now. Talk to your pet (E) and choose Dress them.`);
      this.sfx('discover'); this.hud.refresh(); this.persist();
      return;
    }
    if (def.kind === 'food') this.eat(st.id);
    else if ((def.weapon || def.armor) && !this.canWear(st.id)) { this.hud.system(`You must be level ${def.ilvl} to wear ${def.name.toLowerCase()}. You're ${this.level('melee')}.`); this.sfx('fail'); return; }
    else if (def.weapon) {
      const old = this.save.equip.weapon;
      this.inv.removeAt(i, 1);
      this.save.equip.weapon = st.id;
      if (old) this.inv.add(old, 1);
      // (a two-hander, a bow or a staff takes both hands: the shield goes into the pack)
      const fam = def.weapon.model?.family, sh = this.save.equip.offhand;
      if (sh && fam && BOTH_HANDS.has(fam)) { this.inv.add(sh, 1); this.save.equip.offhand = null; this.hud.system(`Your ${ITEMS[sh].name.toLowerCase()} goes into your pack: the ${def.name.toLowerCase()} takes both hands.`); }
      if (bindRule(def) === 'equip') this.bind(st.id);
      this.setFlag('found:' + lookBase(st.id)); // (its look goes into the collection: data/looks.ts)
      this.first('equip'); this.hud.system(`Equipped ${def.name}.`);
      this.sfx('pickup');
    } else if (def.armor) {
      const slot = def.armor.slot;
      const old = this.save.equip[slot] ?? null;
      this.inv.removeAt(i, 1);
      this.save.equip[slot] = st.id;
      if (old) this.inv.add(old, 1);
      if (bindRule(def) === 'equip') this.bind(st.id);
      this.setFlag('found:' + lookBase(st.id)); // (its look goes into the collection: data/looks.ts)
      this.hp = Math.min(this.hp, this.maxHp);
      this.dress();
      this.sfx('equip');
      this.first('equip'); this.hud.system(`Equipped ${def.name}.`);
      this.sfx('pickup');
    } else if (def.instrument) {
      this.hud.toggle('inv');
      if (this.music.out?.item === st.id) this.music.away();
      else { this.cancelActions(); this.emote = null; this.music.take(st.id); this.hud.show('music'); }
    } else if (def.mount) {
      this.hud.toggle('inv');
      this.toggleMount(st.id);
    } else if (def.cart) {
      this.hitchCart(st.id);
    } else if (def.rims) {
      this.fitRims(i, st.id);
    } else if (def.dye) {
      // A dye joins the wardrobe for good: the item is used up
      this.inv.removeAt(i, 1);
      this.setFlag('dye:' + def.dye.color, def.dye.name);
      this.hud.banner(def.dye.name, 'Added to your wardrobe', true);
      this.hud.system(`${def.dye.name} is in your wardrobe now: pick it from any cloth swatch with Change look, on the character screen.`);
      this.sfx('discover');
    } else if (st.id === ROCKET) {
      this.newYear.letOff();
    } else if (def.bag) {
      // A festival bag: opened from the pack (game/Seasons.ts)
      this.inv.removeAt(i, 1);
      const what = this.seasons.openBag(st.id);
      if (what) this.hud.system(what);
      this.sfx('pickup');
    } else if (def.pack) {
      // A bigger pack: strapped on for good, the old one left behind
      const have = Number(this.flag('packSlots') ?? 0);
      if (def.pack.slots <= have) { this.hud.system(`Your pack already holds more than the ${def.name.toLowerCase()} would.`); return; }
      this.inv.removeAt(i, 1);
      this.setFlag('packSlots', def.pack.slots);
      this.setFlag('packLook', def.pack.look);
      this.fitPack();
      this.dress();
      this.hud.banner(def.name, `${INV_SIZE + def.pack.slots} slots in your pack now`, true);
      this.sfx('equip');
      this.hud.refresh();
    } else if (def.capeDesign) {
      this.inv.removeAt(i, 1);
      this.unlockCape(def.capeDesign);
    } else if (def.pet) {
      // A pet joins the wardrobe for good, and comes to heel at once if none is out
      this.inv.removeAt(i, 1);
      this.setFlag('petOwn:' + def.pet, 1);
      if (!this.flag('petSt:' + def.pet)) this.setFlag('petSt:' + def.pet, freshPet());
      if (!this.save.look.pet) { this.save.look.pet = def.pet; this.dress(); }
      this.hud.banner(def.name, 'Your pet now', true);
      this.hud.system(`${def.name} is yours now and follows you about. Walk up to them and press E to name them, feed, brush and play with them. Change pets under Pet with Change look, on the character screen.`);
      this.sfx('discover');
    } else if (def.glyph && !this.glyphSlot) {
      // A glyph: the Enchant window, to choose which piece you wear takes it (owner 2026-11-04: make it clear)
      this.openEnchant(st.id);
      return;
    } else if (def.glyph) {
      // (applying a glyph to the piece chosen in the Enchant window: applyGlyph)
      const E = ENCHANTS[def.glyph.id];
      const eq = this.save.equip;
      const slot = this.glyphSlot;
      if (!slot || !eq[slot]) return;
      const old = eq[slot]!, now = enchantedId(old, def.glyph.id, def.glyph.tier);
      if (!ITEMS[now]) { this.hud.system('That piece won\'t take an enchantment.'); return; }
      this.inv.removeAt(i, 1);
      (eq as unknown as Record<string, string | null | undefined>)[slot] = now;
      this.hud.banner(ITEMS[now].name, 'Enchanted', true);
      this.hud.system(`${def.name} goes into ${ITEMS[old].name}: ${E.text(def.glyph.tier)}`);
      // the glyph's light runs into the piece: a burst in its colour, and a ring of sparks rising
      const col = ITEMS[st.id]?.icon.a ?? '#c8a0ff';
      this.particles.burst(tmpV.copy(this.player.position).setY(this.player.position.y + 1.2), col, 28);
      this.particles.sparks(tmpV.copy(this.player.position).setY(this.player.position.y + 0.4), 18, col);
      this.sfx('discover');
      this.dress();
      this.hud.refresh();
      this.glyphSlot = null;
    } else if (def.teaches) {
      // A recipe card: learned for good, the card used up
      if (this.flag('recipe:' + def.teaches)) { this.hud.system('You already know that one.'); return; }
      this.inv.removeAt(i, 1);
      this.setFlag('recipe:' + def.teaches, 1);
      const r = RECIPES.find((x) => x.id === def.teaches);
      this.hud.banner(ITEMS[r?.output ?? '']?.name ?? def.name, 'Recipe learned', true);
      this.hud.system(`You learn ${ITEMS[r?.output ?? '']?.name ?? 'the recipe'}: it's at any ${r ? STATION_NAMES[r.station].toLowerCase() : 'station'} now.`);
      this.sfx('discover');
    } else if (def.costume) {
      // A costume joins the wardrobe for good
      this.inv.removeAt(i, 1);
      this.setFlag('costume:' + def.costume, 1);
      this.hud.banner(def.name, 'Added to your wardrobe', true);
      this.sfx('discover');
      const cos = def.costume;
      this.hud.ask(`${def.name} is in your wardrobe. Put it on now? It goes over your clothes and armour. (/costume to change or take it off later.)`, () => this.wearCostume(cos), () => this.hud.system('It\'s in your wardrobe: /costume, or Change look on the character screen, puts it on.'), 30);
    } else if (def.hat) {
      // A festival hat joins the wardrobe for good
      this.inv.removeAt(i, 1);
      this.setFlag('hat:' + def.hat, 1);
      this.hud.banner(def.name, 'Added to your wardrobe', true);
      this.hud.system(`${def.name} is in your wardrobe now: pick it under Headwear with Change look, on the character screen.`);
      this.sfx('discover');
    } else if (st.id === 'wren_whistle') {
      this.sfx('whistle');
    }
    this.hud.refresh();
  }

  private unequip(slot: keyof Equip): void {
    const id = this.save.equip[slot];
    if (!id) return;
    if (!this.inv.canAdd(id)) { this.hud.system('Your pack is full.'); return; }
    this.inv.add(id);
    this.save.equip[slot] = null;
    this.hp = Math.min(this.hp, this.maxHp);
    this.sfx('equip', 0.7);
    if (slot !== 'weapon') this.dress();
    this.hud.refresh();
  }

  private dropSlot(i: number, sure = false): void {
    const st = this.save.inv[i];
    if (!st) return;
    const def = ITEMS[st.id];
    if (def.kind === 'quest' || def.kind === 'collectible' || def.kind === 'trophy' || def.rarity === 'rare') {
      if (!sure) { this.hud.ask(`Drop ${def.name}? It will be gone for good.`, () => this.dropSlot(i, true), () => {}, 20); return; }
    }
    this.inv.removeAt(i, st.n);
    this.hud.system(`Dropped ${def.name}.`);
    this.sfx('land', 0.45); // (it hits the ground)
    this.hud.refresh();
  }

  /** Whose prices these are: the land the trader's in, or the one you're in if they've come to you (data/trade.ts). */
  private tradeLand(): RegionId {
    const s = SHOPS[this.currentShop], o = s && NPCS.find((n) => n.id === s.owner), at = o?.schedule[0].at;
    return at ? regionAt(at[0], at[1]).a : regionAt(this.player.position.x, this.player.position.z).a;
  }
  private get tradeDay(): number { return Math.floor(realmNow() / 60000 / DAY_MINUTES); }
  private goingFor(id: string): { mult: number; want: Want | null } { return going(this.tradeLand(), id, realmNow() / 1000, readSold(this.flag('mk'), this.tradeDay)); }
  /** Sold: they've that much more of it, and that much less need. */
  private soldHere(list: [string, number][]): void {
    const r = this.tradeLand(), now = realmNow() / 1000, m = readSold(this.flag('mk'), this.tradeDay), slot = Math.floor(now / SPELL);
    for (const [id, n] of list) {
      if (this.mine(id)) { for (let i = 0; i < n; i++) this.boughtByName(id, r); continue; }
      if (!ITEMS[id]?.stack || ITEMS[id].value < 3) continue;
      const was = going(r, id, now, m), k = `${r}|${id}`, s = m.get(k) ?? { n: 0, day: this.tradeDay, w: 0, slot };
      if (was.want) { if (s.slot !== slot) { s.w = 0; s.slot = slot; } s.w += n; this.bump('shortGoods', n); if (s.w >= ENOUGH) this.hud.system(`That’s all the ${ITEMS[id].name.toLowerCase()} they need for now. It’s back to the usual price.`); } else s.n += n;
      m.set(k, s);
    }
    this.setFlag('mk', writeSold(m));
  }
  /** Whether it's one of yours: made by you, with your name on it (data/makers.ts). */
  private mine(id: string): boolean { return !!id.includes('_mk') && MAKER_TAG.exec(id)?.[1] === makerCode(this.save.name); }
  private get signedOut(): Sold[] { return readSigned(this.flag('mks')); }
  /** One of yours has gone over the counter: somebody in this land has it by tomorrow, and will say so when they see you. */
  private boughtByName(id: string, r: RegionId): void {
    const l = this.signedOut, has = new Set(l.map((s) => s.who)), keep = new Set(Object.values(SHOPS).map((s) => s.owner));
    const can = this.npcs.filter((n) => n.shown && !n.def.aboard && !n.stage && !keep.has(n.id) && !has.has(n.id) && !this.isStoryScene(n.id) && regionAt(n.def.schedule[0].at[0], n.def.schedule[0].at[1]).a === r);
    this.bump('signedSold');
    if (can.length) { l.push({ who: can[Math.floor(Math.random() * can.length)].id, item: baseOf(id), day: this.tradeDay, told: false }); this.setFlag('mks', writeSigned(l)); }
    if (Math.random() < 0.4) this.hud.system(`${NPCS.find((n) => n.id === SHOPS[this.currentShop]?.owner)?.name ?? 'The trader'}: “${TAKEN[Math.floor(Math.random() * TAKEN.length)]}”`);
  }
  /** What somebody who bought one of yours says about it, the first time they see you after. */
  private boughtSay(id: string): string | null {
    const l = this.signedOut, s = l.find((x) => x.who === id && !x.told); if (!s || s.day >= this.tradeDay) return null;
    s.told = true; this.setFlag('mks', writeSigned(l)); this.bump('signedMet');
    const d = ITEMS[s.item], a = d?.armor ? BOUGHT_ARMOUR : BOUGHT_WEAPON; return a[(s.day + id.length) % a.length].replaceAll('{name}', this.save.name).replaceAll('{item}', (d?.name ?? 'thing').toLowerCase());
  }
  /** Who's short of what, in the lands you've been to (the journal, Today). */
  marketsView(): { land: string; towns: string; what: string; why: string; left: string; got: boolean }[] {
    const now = realmNow() / 1000, been = new Map<RegionId, string>(); for (const p of places()) if (p.kind === 'place' && p.r > 0 && this.save.discovered.includes(p.id)) { const r = regionAt(p.x, p.z).a; if (!been.has(r)) been.set(r, p.name); }
    const out: { land: string; towns: string; what: string; why: string; left: string; got: boolean }[] = [];
    for (const [r, town] of been) for (const w of wantsIn(r, now)) { const h = changesIn(r, now) / 3600; out.push({ land: REGION_INFO[r].name, towns: town, what: w.what, why: w.why, left: w.sky ? 'While the weather lasts' : h < 1 ? `${Math.max(1, Math.round(h * 60))} minutes left` : `${Math.round(h)} hour${Math.round(h) === 1 ? '' : 's'} left`, got: w.items.some((i) => this.inv.count(i) > 0) }); }
    return out.sort((a, b) => Number(b.got) - Number(a.got));
  }
  private shopView(): ShopView {
    const shop = SHOPS[this.currentShop];
    const owner = NPCS.find((n) => n.id === shop.owner);
    // Standing in the trader's region takes a share off (not off festival tokens)
    const where = owner ? regionAt(owner.schedule[0].at[0], owner.schedule[0].at[1]).a : null;
    const off = where && !shop.currency ? this.standingOff(where) - this.moralMarkup(where) + (owner && this.knownBy(owner.id) === 3 ? FRIEND_OFF : 0) : 0, vote = where && !shop.currency ? this.councils.off(where) : 0;
    return {
      name: nameUp(this, shop.owner) ? `${shop.name}, with ${this.save.name}` : shop.name,
      keeper: this.shopKeeper(shop.id, owner),
      who: shop.who ?? (owner ? owner.name.split(' ')[0] : shop.name),
      stock: shop.stock.filter((x) => !x.when || x.when(this)).map((x) => ({ item: x.item, price: Math.max(1, Math.round(shopPrice(this, shop, x.price) * (1 - off - vote))) })),
      sellPrice: (id: string) => { const base = shopBuyPrice(this, shop, id); return base <= 0 || shop.currency ? base : Math.max(1, Math.round(base * ((m) => (m > 1 ? m : m * this.councils.sell(where ?? this.tradeLand(), id) * this.families.sell(where ?? this.tradeLand(), id)))(this.goingFor(id).mult) * (this.mine(id) ? nameWorth(Number(this.flag('n:signedSold') ?? 0)) : 1))); },
      going: (id: string) => { const m = shop.currency ? 1 : this.goingFor(id).mult; return m > 1 ? 'up' : m < 1 ? 'down' : null; },
      short: shop.currency ? [] : wantsIn(this.tradeLand(), realmNow() / 1000).filter((w) => w.items.some((i) => shopBuyPrice(this, shop, i) > 0)).map((w) => `They’re short of ${w.what}, and paying a third over. ${w.why}.`),
      buyback: this.soldLately().map(({ id, n, price }) => ({ id, n, price })),
      footer: shop.footer(this) + (off > 0 ? ` · ${rankFor(Number(this.flag('rep:' + where) ?? 0)).rank.name} in ${REGION_INFO[where!].name}: ${Math.round(off * 100)}% off` : off < 0 ? ` · They know your name here: ${Math.round(-off * 100)}% on` : '') + (vote ? ` · ${this.councils.because(where!)} voted for 5% off` : ''),
      currency: shop.currency ? { id: shop.currency, name: FESTIVALS.find((f) => f.token === shop.currency)?.tokenPlural ?? ITEMS[shop.currency].name, have: this.inv.count(shop.currency) } : undefined,
    };
  }

  /** The most of a thing you could buy here now: what you can pay for, and what your pack has room for (a mount: one). */
  buyMax(item: string): number {
    const view = this.shopView(), s = view.stock.find((x) => x.item === item), def = ITEMS[item];
    if (!s || !def || s.price <= 0) return 0;
    if (def.mount) return 1;
    const purse = view.currency ? view.currency.have : this.save.marks;
    const room = def.stack ? (this.inv.canAdd(item) ? Infinity : 0) : this.inv.freeSlots();
    return Math.max(0, Math.min(Math.floor(purse / s.price), room, 250));
  }
  /** Buy so many of one thing at once (the Buy tab's slider); a mount still goes through its look chooser. */
  buySome(item: string, n: number): void {
    const def = ITEMS[item];
    if (!def) return;
    if (def.mount || n <= 1) { this.buy(item); return; }
    const view = this.shopView(), s = view.stock.find((x) => x.item === item);
    const k = Math.min(Math.floor(n), this.buyMax(item));
    if (!s || k <= 0) return;
    if (view.currency) this.inv.remove(view.currency.id, s.price * k);
    else this.save.marks -= s.price * k;
    this.give(item, k);
    this.hud.system(`Bought ${k} ${def.name.toLowerCase()} for ${s.price * k} ${view.currency ? view.currency.name.toLowerCase() : 'marks'}.`);
    this.sfx('coin');
    this.hud.refresh();
  }

  private buy(item: string): void {
    const view = this.shopView();
    const s = view.stock.find((x) => x.item === item);
    if (!s) return;
    if (view.currency) {
      if (view.currency.have < s.price) return;
      this.inv.remove(view.currency.id, s.price);
      this.give(this.atMyLevel(item), 1);
      this.sfx('coin');
      this.hud.refresh();
      return;
    }
    if (this.save.marks < s.price) return;
    if (ITEMS[item]?.mount && !this.inv.canAdd(item)) { this.hud.system('Your pack is full.'); return; }
    if (ITEMS[item]?.mount && !this.mountPick.open) {
      // A mount: choose its coat and cloth before paying
      this.mountPick.show(item, `${s.price} marks`, true, (coat, cloth, male) => {
        if (this.save.marks < s.price || !this.inv.canAdd(item)) return;
        this.save.marks -= s.price;
        this.give(item, 1);
        this.setFlag('look:' + item, `${Math.min(9, coat)}${Math.min(9, cloth)}${male ? 'm' : 'f'}`);
        this.sfx('coin');
        this.hud.refresh();
      });
      return;
    }
    this.save.marks -= s.price;
    this.first('buy');
    // (a piece to wear comes at your level, as a vendor's does in any MMO)
    this.give(this.atMyLevel(item), 1);
    this.sfx('coin');
    this.hud.refresh();
  }

  /** The look chooser for a mount on sale (ui/MountChooser.ts). */
  private _mountPick: MountChooser | null = null;
  private get mountPick(): MountChooser { return (this._mountPick ??= new MountChooser(this.renderer)); }

  private sell(slot: number): void {
    const st = this.save.inv[slot];
    if (!st) return;
    const def = ITEMS[st.id];
    const view = this.shopView();
    const price = view.sellPrice(st.id);
    if (def.stolen && price <= 0) { this.hud.system(`${view.who} looks at it, and then at you. "I don't buy stolen goods. Try a fence."`); return; }
    if (def.kind === 'quest' || price <= 0) { this.hud.system(`${view.who} won't take that.`); return; }
    this.inv.removeAt(slot, 1);
    this.soldHere([[st.id, 1]]);
    this.save.marks += price;
    // On the buy-back list, with the last of the same sold at the same price if it's on top
    const list = this.soldLately(), top = list[0];
    if (top && top.id === st.id && top.price === price) { top.n++; top.at = Date.now(); } else list.unshift({ id: st.id, n: 1, price, at: Date.now() });
    this.setFlag('buyback', list.slice(0, Game.BUYBACK_MAX));
    this.sfx('coin');
    this.hud.refresh();
  }

  /**
   * Kept: never sold by Sell all. Tools, trophies and anything epic or better are kept unless you say
   * otherwise; anything else only if you lock it. Your choices are the 'keep' flag (item id to true or false).
   */
  kept(id: string): boolean {
    const d = ITEMS[id];
    if (!d) return true;
    const mine = this.flag('keep') as Record<string, boolean> | undefined;
    if (mine && typeof mine === 'object' && typeof mine[id] === 'boolean') return mine[id];
    return d.kind === 'tool' || d.kind === 'trophy' || d.rarity === 'epic' || d.rarity === 'legendary';
  }
  toggleKeep(id: string): void {
    if (!ITEMS[id]) return;
    const raw = this.flag('keep'), mine: Record<string, boolean> = raw && typeof raw === 'object' && !Array.isArray(raw) ? { ...(raw as Record<string, boolean>) } : {};
    mine[id] = !this.kept(id);
    this.setFlag('keep', mine);
    this.hud.refresh();
  }
  /**
   * Junk: what Sell junk sells. Plain (common) weapons and armour in your pack are junk unless you say
   * otherwise; anything else only if you mark it. Your choices are the 'junk' flag (item id to true or false).
   * A locked thing is never junk.
   */
  junk(id: string): boolean {
    const d = ITEMS[id];
    if (!d || d.kind === 'quest' || this.kept(id)) return false;
    const mine = this.flag('junk') as Record<string, boolean> | undefined;
    if (mine && typeof mine === 'object' && typeof mine[id] === 'boolean') return mine[id];
    return d.rarity === 'common' && (d.kind === 'weapon' || d.kind === 'armor');
  }
  toggleJunk(id: string): void {
    if (!ITEMS[id]) return;
    const raw = this.flag('junk'), mine: Record<string, boolean> = raw && typeof raw === 'object' && !Array.isArray(raw) ? { ...(raw as Record<string, boolean>) } : {};
    const now = !this.junk(id);
    mine[id] = now;
    this.setFlag('junk', mine);
    // marking something junk takes its lock off (the two can't both hold)
    if (now && this.kept(id)) this.toggleKeep(id); else this.hud.refresh();
  }
  /** Sell so many of one thing, from whichever stacks hold it, at the trader's price: the Sell tab's amount. */
  sellSome(id: string, n: number): void {
    if (!this.hud.isOpen('shop')) return;
    const def = ITEMS[id], view = this.shopView(), price = view.sellPrice(id);
    const have = this.inv.count(id), k = Math.min(Math.floor(n), have);
    if (!def || k <= 0) return;
    if (def.kind === 'quest' || price <= 0) { this.hud.system(`${view.who} won't take that.`); return; }
    let left = k;
    for (let i = this.save.inv.length - 1; i >= 0 && left > 0; i--) {
      const st = this.save.inv[i];
      if (!st || st.id !== id) continue;
      const take = Math.min(left, st.n);
      this.inv.removeAt(i, take);
      left -= take;
    }
    const sold = k - left;
    this.soldHere([[id, sold]]);
    this.save.marks += price * sold;
    const list = this.soldLately(), top = list[0];
    if (top && top.id === id && top.price === price) { top.n += sold; top.at = Date.now(); } else list.unshift({ id, n: sold, price, at: Date.now() });
    this.setFlag('buyback', list.slice(0, Game.BUYBACK_MAX));
    if (sold > 1) this.hud.system(`Sold ${sold} ${def.name.toLowerCase()} for ${price * sold} marks.`);
    this.sfx('coin');
    this.hud.refresh();
  }

  /** What Sell all (or Sell junk) would sell to the trader you're with: every stack in your pack they'll buy, less quest things and whatever's kept. */
  sellAllPlan(only?: 'junk'): { slots: number[]; things: number; marks: number } {
    const view = this.shopView(), slots: number[] = [];
    let things = 0, marks = 0;
    this.save.inv.forEach((st, i) => {
      if (!st || !ITEMS[st.id] || ITEMS[st.id].kind === 'quest' || this.kept(st.id) || (only === 'junk' && !this.junk(st.id))) return;
      const price = view.sellPrice(st.id);
      if (price <= 0) return;
      slots.push(i); things += st.n; marks += price * st.n;
    });
    return { slots, things, marks };
  }
  /** Sell all: each stack sold whole, at the price shown, and every one on the buy-back list for a day. */
  sellAll(only?: 'junk'): void {
    if (!this.hud.isOpen('shop')) return;
    const view = this.shopView(), plan = this.sellAllPlan(only);
    if (!plan.slots.length) { this.hud.system(only === 'junk' ? 'You have no junk on you.' : 'Nothing to sell: everything left is kept, or wanted for a quest.'); return; }
    const list = this.soldLately(), went: [string, number][] = [];
    let got = 0, n = 0;
    for (const i of plan.slots) {
      const st = this.save.inv[i];
      if (!st || this.kept(st.id) || ITEMS[st.id]?.kind === 'quest' || (only === 'junk' && !this.junk(st.id))) continue;
      const price = view.sellPrice(st.id);
      if (price <= 0) continue;
      const k = st.n;
      this.inv.removeAt(i, k);
      got += price * k; n += k; went.push([st.id, k]);
      const same = list.find((e) => e.id === st.id && e.price === price);
      if (same) { same.n += k; same.at = Date.now(); } else list.unshift({ id: st.id, n: k, price, at: Date.now() });
    }
    this.soldHere(went);
    this.save.marks += got;
    this.setFlag('buyback', list.sort((a, b) => b.at - a.at).slice(0, Game.BUYBACK_MAX));
    this.hud.system(`Sold ${n} ${only === 'junk' ? (n === 1 ? 'bit of junk' : 'bits of junk') : `thing${n === 1 ? '' : 's'}`} to ${view.who} for ${got} marks. You can buy any of it back today.`);
    this.sfx('coin');
    this.hud.refresh();
  }

  /** The rings of standing stones (world/sites.ts), found once. */
  private _rings: Site[] | null = null;
  private ringNear(p: THREE.Vector3): Site | null {
    const rings = (this._rings ??= this.world.sites.filter((s) => s.ring));
    for (const s of rings) { const d = Math.hypot(s.x - p.x, s.z - p.z); if (d > 4.5 && d < 9.5) return s; }
    return null;
  }
  /**
   * A ring's three marks (owner 2026-11-27: "enchanting system is confusing"; a rubbing used to be any of fifteen at
   * random): every ring has its own three, one on each third of the ring, so you choose by which stones you stand at,
   * and five rings between them carry all fifteen.
   */
  ringMarks(s: Site): string[] {
    const rings = (this._rings ??= this.world.sites.filter((r) => r.ring)), j = Math.max(0, rings.indexOf(s)), kinds = Object.keys(ENCHANTS);
    return [0, 1, 2].map((k) => kinds[(j * 3 + k) % kinds.length]);
  }
  /** Which of the ring's marks is on the stones you stand at. */
  private ringMarkAt(s: Site, p: THREE.Vector3): string {
    const a = Math.atan2(p.z - s.z, p.x - s.x);
    return this.ringMarks(s)[Math.floor(((a + Math.PI) / (Math.PI * 2)) * 3) % 3];
  }
  /** A rubbing of the mark on the stones you stand at: the same ring gives another after five minutes. */
  private takeRubbing(s: Site): void {
    const key = 'rub:' + s.id, last = Number(this.flag(key) ?? 0), now = realmNow();
    // (five minutes, not twenty, and the rubbing worth more as you rise: enchanting was starved, the XP audit 2026-11-12)
    if (now - last < 5 * 60_000) { this.hud.system(`The marks on these stones are rubbed faint. Come back in ${Math.ceil((5 * 60_000 - (now - last)) / 60_000)} minutes.`); return; }
    const pick = this.ringMarkAt(s, this.player.position), others = this.ringMarks(s).filter((k) => k !== pick).map((k) => ENCHANTS[k].word);
    this.setFlag(key, now);
    this.give('rubbing_' + pick, 1);
    this.hud.system(`You take a rubbing of the ${ENCHANTS[pick].word} mark: ${ENCHANTS[pick].text(1)} This ring's other stones carry ${others[0]} and ${others[1]}.`);
    // (Touch Nothing That Hums, data/content/magesGuild.ts: the first rubbing for Selina is the one where the stone hums, so
    // her question about the jump in the line asks about something you felt)
    if (this.stage('mgHum') === 'rub' && !this.flag('mgHumFelt')) {
      this.setFlag('mgHumFelt', 1);
      this.toast('Halfway down the stone it starts to hum under your palm, a low note you feel in your teeth more than hear. The charcoal skips a hair\'s width. You can stop here, or go on to the edge. You go on.');
    }
    this.bump('rubbings');
    this.addXp('enchanting', Math.round(15 * (1 + this.level('enchanting') / 6)));
    this.sfx('page');
    if (!this.flag('rubbedOnce')) { this.setFlag('rubbedOnce', 1); this.hud.system('Charcoal on paper, flat against the stone: one of the old kingdom\'s marks. Agnes Thew in Ansbury\'s market will show you how to cut it into a glyph.'); }
  }

  /** Message posts: the ones near you, and which you're reading. */
  private _posts: MessagePosts | null = null;
  private get posts(): MessagePosts { return (this._posts ??= new MessagePosts(this.scene, this.world.props)); }
  private reading: number | null = null;
  writePost(): void {
    if (this.online.status !== 'online') { this.hud.system('Message posts need the realm: you\'re playing offline.'); return; }
    if (this.player.swimming || !this.player.onGround) { this.hud.system('Find your feet first: a post goes in the ground where you stand.'); return; }
    this.hud.postWrite((t) => this.putPost(t));
  }
  private putPost(text: string): void {
    if (this.online.status !== 'online') { this.hud.system('Message posts need the realm: you\'re playing offline.'); return; }
    const P = this.player.position, yaw = this.player.yaw;
    // a step in front of you, facing back the way you came, so the next one to come along reads it
    this.bump('posts');
    this.online.putPost(text, P.x + Math.sin(yaw) * 0.9, P.y, P.z + Math.cos(yaw) * 0.9, yaw + Math.PI);
  }
  /** The Social window's sign posts: every one standing, where it is and how long it has. */
  postList() {
    const P = this.player.position;
    return [...this.posts.list.values()].map((p) => ({
      id: p.id, text: p.text, by: p.by, up: p.up, mine: p.mine, voted: !!p.voted,
      where: REGION_INFO[regionAt(p.x, p.z).a]?.name ?? '', dist: Math.hypot(p.x - P.x, p.z - P.z),
      daysLeft: p.until ? Math.max(0, Math.floor((p.until - Date.now()) / 86_400_000)) : null, weathered: Post_weathered(p),
    }));
  }
  postFind(id: number): void {
    const p = this.posts.list.get(id);
    if (p) this.markOnMap(p.x, p.z, `${p.by}'s sign post`);
  }
  postUp(id: number): void {
    const p = this.posts.list.get(id);
    if (!p || p.mine || p.voted || this.online.status !== 'online') return;
    this.online.upPost(id); this.posts.up(id, p.up + 1, true);
    this.sfx('click');
  }
  private readPost(p: Post): void {
    this.reading = p.id;
    this.hud.postCard(p, {
      up: () => { this.online.upPost(p.id); this.posts.up(p.id, p.up + 1, true); },
      report: (why) => this.online.reportPost(p.id, why),
      remove: () => this.online.removePost(p.id),
      // (three logs of any wood, for three more days)
      mend: () => {
        const logs = ALL_LOGS;
        if (logs.reduce((n, id) => n + this.inv.count(id), 0) < 3) { this.hud.system('Mending a post takes three logs, any wood.'); this.sfx('fail'); return; }
        let need = 3;
        for (const id of logs) { const k = Math.min(need, this.inv.count(id)); if (k) { this.take(id, k); need -= k; } if (!need) break; }
        this.online.mendPost(p.id);
        this.hud.system('You set the post straighter and pin a fresh slip over the old. It will stand three days longer.');
        this.sfx('chop');
      },
    });
  }

  /** How many sales the traders remember, and for how long. */
  private static readonly BUYBACK_MAX = 12;
  private static readonly BUYBACK_MS = 24 * 3600_000;
  /** What you've sold lately, newest first (the 'buyback' flag), less anything a day old. */
  private soldLately(): { id: string; n: number; price: number; at: number }[] {
    const raw = this.flag('buyback');
    const now = Date.now();
    return (Array.isArray(raw) ? raw : [])
      .filter((e): e is { id: string; n: number; price: number; at: number } => !!e && typeof e.id === 'string' && !!ITEMS[e.id] && Number.isInteger(e.n) && e.n > 0 && typeof e.price === 'number' && typeof e.at === 'number')
      .filter((e) => now - e.at < Game.BUYBACK_MS)
      .map((e) => ({ ...e }));
  }
  /** Buy one back of something you sold, for what you got for it. */
  private buyBack(i: number, n = 1): void {
    const list = this.soldLately(), e = list[i];
    if (!e) return;
    let got = 0;
    for (; got < Math.min(n, e.n); got++) {
      if (this.save.marks < e.price) { this.hud.system('You haven\'t the marks.'); break; }
      if (!this.inv.canAdd(e.id)) { this.hud.system('Your pack is full.'); break; }
      this.save.marks -= e.price;
      this.give(e.id, 1);
    }
    if (!got) return;
    // (one of yours bought back was never sold: data/makers.ts)
    if (this.mine(e.id)) { const l = this.signedOut; for (let k = 0; k < got; k++) { const j = l.map((s) => !s.told && s.item === baseOf(e.id)).lastIndexOf(true); if (j >= 0) l.splice(j, 1); } this.setFlag('mks', writeSigned(l)); this.setFlag('n:signedSold', Math.max(0, Number(this.flag('n:signedSold') ?? 0) - got)); }
    if ((e.n -= got) <= 0) list.splice(i, 1);
    this.setFlag('buyback', list);
    this.sfx('coin');
    this.hud.refresh();
  }

  private eat(id?: string): void {
    if (this.cds.eat > 0 || this.dead) return;
    // A meal or a brew with lasting good is always welcome; plain food only when you're hurt
    if (this.hp >= this.maxHp && !(id && ITEMS[id]?.buff)) { this.hud.system('You\'re not hungry.'); return; }
    let best = id ?? null;
    if (!best) {
      let heal = 0;
      for (const st of this.save.inv) {
        const h = st ? this.healOf(st.id) : 0;
        if (h > heal) { heal = h; best = st!.id; }
      }
    }
    if (!best) { this.hud.system('You have nothing to eat.'); return; }
    const def = ITEMS[best];
    this.inv.remove(best, 1);
    if (def.buff) {
      const longer = [1, 1.25, 1.5][this.passive(def.buff.slot === 'food' ? 'ck_chef' : 'ck_brewer')] * (1 + this.linePassive('pw_steeped'));
      this.setFlag('buff:' + def.buff.slot, { id: best, left: def.buff.mins * 60 * longer });
      const parts = [def.buff.hp ? `${Math.round(def.buff.hp * 100)}% more health` : '', def.buff.regen ? `stamina back ${Math.round(def.buff.regen * 100)}% faster` : '', def.buff.power ? `blows ${Math.round(def.buff.power * 100)}% harder` : ''].filter(Boolean);
      this.hud.system(`${def.name}: ${parts.join(', ')}, for ${def.buff.mins} minutes.`);
    }
    const healed = this.healOf(best);
    this.hp = Math.min(this.maxHp, this.hp + healed);
    this.cds.eat = 1.5;
    this.sfx(/(_ale|_beer|_porter|_wine|_cider)$/.test(best) ? 'drink' : 'eat', 0.8);
    this.sfx('heal', 0.35);
    this.floatAt(this.player.position, 2.2, `+${healed}`, 'heal');
    this.hud.refresh('inv');
  }
  /** What a thing heals you now: its own amount, or (the isle's supplies) a share of your health. */
  private healOf(id: string): number { const d = ITEMS[id]; return Math.round((d?.heal ?? (d?.healShare ?? 0) * this.maxHp) * (1 + (this.calls?.perk('physician') ?? 0))); }

  // =================================================================== Crafting
  /** Is this recipe known? Most are from the start; a card teaches the rest (data/content/recipes.ts). */
  recipeKnown(id: string): boolean {
    const r = RECIPES.find((x) => x.id === id);
    return !!r && (!r.learn || !!this.flag('recipe:' + id));
  }
  /** Leanings researched, for weapons ('w') or armour ('a'). */
  leanings(kind: 'w' | 'a'): string[] {
    return (kind === 'w' ? WEAPON_LEANINGS : ARMOUR_LEANINGS).filter((a) => this.flag(`known:${kind}:${a}`));
  }
  /** A craft passive's rank (data/crafting.ts PASSIVES). */
  passive(id: string): number { return Number(this.flag('cpass:' + id) ?? 0); }
  /** What a recipe costs made this way: its inputs, the extra metal a better quality takes, a silver bar for Masterwork. */
  private craftCost(r: (typeof RECIPES)[number], o: CraftOpts): Record<string, number> {
    const cost = { ...r.inputs };
    const step = QUALITY_STEPS.find((x) => x.q === (o.q ?? 1)) ?? QUALITY_STEPS[0];
    if (step.extra) {
      const [main, n] = Object.entries(r.inputs).sort((a, b) => b[1] - a[1])[0];
      const thrift = [1, 2 / 3, 1 / 2][this.passive('sm_thrift')];
      cost[main] = n + Math.max(1, Math.ceil(n * step.extra * thrift));
    }
    if (step.silver) cost.silver_bar = (cost.silver_bar ?? 0) + step.silver;
    return cost;
  }
  /** What a recipe costs made this way (for the crafting window). */
  costOf(id: string, o: CraftOpts): Record<string, number> {
    const r = RECIPES.find((x) => x.id === id);
    return r ? this.craftCost(r, o) : {};
  }
  /** Why this recipe can't be made here and now, made this way (null: it can). */
  craftBlock(id: string, o: CraftOpts = {}): string | null {
    const r = RECIPES.find((x) => x.id === id);
    if (!r) return 'No such recipe.';
    if (!this.recipeKnown(id)) return 'You don\'t know this recipe yet.';
    const lv = this.level(r.skill);
    if (lv < r.level) return `Needs ${SKILLS.find((k) => k.id === r.skill)!.name} ${r.level}.`;
    if (r.region) {
      const st = this.stationAt(r.station), here = regionAt(st.x, st.z).a;
      if (here !== r.region) return `Made only at an anvil in ${REGION_INFO[r.region].name}.`;
      if (this.leanings('a').length < (r.research ?? 0)) return `Needs ${r.research} armour leanings researched (you have ${this.leanings('a').length}).`;
    }
    const out = ITEMS[r.output];
    if (o.affix) {
      const kind = out?.weapon ? 'w' : out?.armor ? 'a' : null;
      if (!kind || !this.leanings(kind).includes(o.affix) || !affixFits(out, o.affix)) return 'That leaning can\'t go into this.';
    }
    const step = QUALITY_STEPS.find((x) => x.q === (o.q ?? 1));
    if (!step || ((o.q ?? 1) !== 1 && !(out?.weapon || out?.armor))) return 'No such quality.';
    if (lv < r.level + step.over) return `${step.word} needs ${SKILLS.find((k) => k.id === r.skill)!.name} ${r.level + step.over}.`;
    return null;
  }
  private startCraft(id: string, count: number, o: CraftOpts = {}, fetched = false): void {
    const r = RECIPES.find((x) => x.id === id);
    if (!r) return;
    const why = this.craftBlock(id, o);
    if (why) { this.hud.system(why); return; }
    const cost = this.craftCost(r, o);
    let can = Math.min(...Object.entries(cost).map(([k, n]) => Math.floor(this.inv.count(k) / n)));
    // Short of something that's in the material storage: it's brought from there first, then the work starts
    if (can < count) {
      const all = Math.min(count, ...Object.entries(cost).map(([k, n]) => Math.floor((this.inv.count(k) + this.bank.stored(k)) / n)));
      if (all > can && !fetched) {
        const at = this.currentStation;
        void this.bank.fetchMats(Object.fromEntries(Object.entries(cost).map(([k, n]) => [k, n * all]))).then((ok) => {
          if (this.currentStation !== at) return;
          if (!ok && can < 1) { this.hud.system('Your materials wouldn\'t come from the bank: is there room in your pack?'); this.sfx('fail'); return; }
          this.startCraft(id, count, o, true);
        });
        return;
      }
    }
    if (can < 1) return;
    const q = o.q ?? 1, step = QUALITY_STEPS.find((x) => x.q === q)!;
    // (made at your level, as anything worn is: data/gear.ts)
    const made = this.atMyLevel(o.affix || q !== 1 ? `${r.output}__${o.affix ?? ''}${q}` : r.output), out = q >= 2 ? signed(made, this.save.name) : made; // (your name on your best work: data/makers.ts)
    // Experience: the recipe's colour for you (WoW's), more for a better piece or a leaning worked in
    const xp = Math.max(1, Math.round(r.xp * craftColour(this.level(r.skill), r.level).xp * step.xp * (o.affix ? 1.1 : 1)));
    const time = r.time / (r.station === 'bench' ? [1, 1.2, 1.33][this.passive('wc_quick')] : 1) / (1 + this.mastery('quick') + this.linePassive('pw_gearing'));
    this.cancelActions();
    this.craftAction = { recipe: id, left: Math.min(count, can), t: 0, station: r.station, cost, out, xp, time };
    // The work starting: the hammer on the anvil, the furnace drawing, the pan going on, the saw at the bench
    this.sfx(r.station === 'anvil' ? 'anvil' : r.station === 'furnace' ? 'sizzle' : r.station === 'hearth' ? 'sizzle' : 'chop', 0.8);
    this.player.locked = true;
  }

  private updateCraft(dt: number): void {
    const c = this.craftAction;
    if (!c) return;
    const r = RECIPES.find((x) => x.id === c.recipe)!;
    c.t += dt;
    const st = this.stationAt(c.station);
    this.player.faceTowards(st.x, st.z);
    if (c.station === 'anvil') {
      this.anvilTimer -= dt;
      if (this.anvilTimer <= 0) {
        this.anvilTimer = 0.7;
        this.sfx('anvil');
        this.particles.sparks(tmpV.set(st.x, st.y + 0.2, st.z), 8);
      }
    } else if (c.station === 'furnace' && Math.random() < dt * 8) this.particles.fire(tmpV.set(st.x, st.y, st.z - 0.4));
    else if (c.station === 'hearth' && Math.random() < dt * 3) this.sfx('sizzle', 0.5);
    this.hud.setCast(`${ITEMS[c.out]?.name ?? ITEMS[r.output].name} (${c.left} left)`, c.t / c.time);
    if (c.t < c.time) return;
    c.t = 0;
    // (a craftsman's knack: now and then there's nothing used up. Not for what's being taken apart.)
    if (!r.id.startsWith('unglyph_') && Math.random() < this.calls.perk('craftsman')) this.floatAt(this.player.position, 2.5, 'Nothing used up', 'heal');
    else for (const [k, n] of Object.entries(c.cost)) this.inv.remove(k, n);
    let out = c.out;
    if (r.failAtReq !== undefined) {
      const fail = Math.max(0, r.failAtReq - (this.level(r.skill) - r.level) * 0.05) * [1, 2 / 3, 1 / 3][this.passive('ck_steady')];
      if (Math.random() < fail) out = r.failItem!;
    }
    if (out === c.out) {
      // The passives' extras: a second bar from the furnace, one more from the pot, a log left over at the bench
      const extra = (c.station === 'furnace' && Math.random() < [0, 0.1, 0.2][this.passive('sm_yield')]) || (c.station === 'hearth' && Math.random() < [0, 0.1, 0.2][this.passive('ck_plenty')]) ? 1 : 0;
      this.give(out, r.count + extra);
      if (extra) this.floatAt(this.player.position, 2.2, `+1 ${ITEMS[out].name}`, 'heal');
      if (c.station === 'bench' && Math.random() < [0, 1 / 6, 1 / 3][this.passive('wc_saw')]) { const log = Object.keys(c.cost).find((k) => k.endsWith('_logs')); if (log) this.give(log, 1); }
      if (makerOf(out)) { this.bump('signed'); if (!this.flag('ft:signed')) { this.first('signed'); this.hud.system(`You cut your name into it. ${this.save.name} made this, and now everybody’ll know who to blame.`); } }
      this.addXp(r.skill, c.xp);
      // A glyph taken apart: the blank back, and half the time the rubbing (data/enchanting.ts)
      if (r.id.startsWith('unglyph_') && Math.random() < 0.5) { const rub = 'rubbing_' + r.id.slice(8).replace(/_\d$/, ''); if (ITEMS[rub]) this.give(rub, 1); }
      if (c.station === 'furnace') this.particles.sparks(tmpV.set(st.x, st.y + 0.2, st.z), 16, '#ffd070');
    } else {
      this.give(out, 1);
      this.hud.system('You burnt it.');
      this.addXp(r.skill, Math.round(c.xp * 0.2));
    }
    c.left--;
    this.bump('crafted');
    this.bump(c.station === 'hearth' ? 'cooked' : c.station === 'bench' ? 'joinery' : 'smithed');
    const can = Math.min(...Object.entries(c.cost).map(([k, n]) => Math.floor(this.inv.count(k) / n)));
    if (c.left <= 0 || can < 1) {
      this.craftAction = null;
      this.player.locked = false;
      this.hud.setCast(null);
    }
    this.hud.refresh();
  }

  // ---- Research: take a leaning piece apart at the anvil, and in a while its leaning is yours to work in
  /** What's being researched, by kind: each leaning and when it's done (ms, the realm's clock). */
  research(kind: 'w' | 'a'): { affix: string; until: number }[] {
    const v = this.flag('research:' + kind);
    return Array.isArray(v) ? (v as { affix: string; until: number }[]) : [];
  }
  /** Take a piece apart for its leaning: returns why not, or null. */
  takeApart(id: string): string | null {
    const def = ITEMS[id];
    if (!def?.affix || !(def.weapon || def.armor)) return 'Only a piece with a leaning teaches anything taken apart.';
    if (!this.inv.count(id)) return 'You don\'t have that.';
    const kind = def.weapon ? 'w' : 'a', what = kind === 'w' ? 'weapons' : 'armour';
    const name = AFFIXES[def.affix].word;
    if (this.leanings(kind).includes(def.affix)) return `You already know ${name} for ${what}.`;
    const now = this.research(kind);
    if (now.some((x) => x.affix === def.affix)) return `${name} is already being researched.`;
    const slots = this.passive('sm_bench') ? 2 : 1;
    if (now.length >= slots) return `You're already researching ${slots === 1 ? 'a leaning' : 'two leanings'} for ${what}. Quick Study and Two at the Bench (smithing passives) help.`;
    const mins = researchMinutes(this.leanings(kind).length) * [1, 0.75, 0.5][this.passive('sm_study')];
    this.inv.remove(id, 1);
    this.setFlag('research:' + kind, [...now, { affix: def.affix, until: realmNow() + mins * 60_000 }]);
    this.hud.system(`You take ${def.name} apart to see how it was made. ${name} for ${what} will be understood in ${Math.round(mins)} minutes, whether you're at the anvil or not.`);
    this.sfx('anvil');
    this.persist();
    return null;
  }
  /** Research that's finished becomes known (checked every few seconds). */
  private researchT = 0;
  private tickResearch(dt: number): void {
    this.researchT -= dt;
    if (this.researchT > 0) return;
    this.researchT = 3;
    for (const kind of ['w', 'a'] as const) {
      const now = this.research(kind), done = now.filter((x) => x.until <= realmNow());
      if (!done.length) continue;
      for (const d of done) {
        this.setFlag(`known:${kind}:${d.affix}`, 1);
        this.hud.banner(`${AFFIXES[d.affix].word} ${kind === 'w' ? 'weapons' : 'armour'}`, 'Research done: work it into what you smith', true);
        this.sfx('discover');
      }
      this.setFlag('research:' + kind, now.filter((x) => x.until > realmNow()));
      this.persist();
    }
  }
  /** Spend a craft point on a passive (data/crafting.ts): returns why not, or null. */
  learnPassive(id: string): string | null {
    const p = PASSIVE[id];
    if (!p) return 'No such passive.';
    const have = this.passive(id);
    if (have >= p.ranks) return 'Every rank learned.';
    const pts = craftPoints(this.level(p.craft)) - PASSIVES.filter((x) => x.craft === p.craft).reduce((n, x) => n + this.passive(x.id), 0);
    if (pts < 1) return `No ${SKILLS.find((k) => k.id === p.craft)!.name.toLowerCase()} points to spend: one comes every ten levels.`;
    this.setFlag('cpass:' + id, have + 1);
    this.sfx('levelUp', 0.5);
    this.persist();
    return null;
  }
  /** A craft's passives as the skills page shows them. */
  passivesOf(craft: SkillId): { points: number; list: { id: string; name: string; ranks: number; rank: number; desc: string[] }[] } {
    const list = PASSIVES.filter((x) => x.craft === craft);
    return { points: craftPoints(this.level(craft)) - list.reduce((n, x) => n + this.passive(x.id), 0), list: list.map((x) => ({ id: x.id, name: x.name, ranks: x.ranks, rank: this.passive(x.id), desc: x.desc })) };
  }
  /** What the crafting window needs beyond the recipes: known recipes, colours, leanings, research, pieces to take apart. */
  craftView() {
    const st = this.currentStation;
    const pos = st ? this.stationAt(st) : null;
    const kinds = (['w', 'a'] as const).map((kind) => ({
      kind, known: this.leanings(kind),
      researching: this.research(kind).map((x) => ({ affix: x.affix, word: AFFIXES[x.affix].word, mins: Math.max(0, Math.ceil((x.until - realmNow()) / 60_000)) })),
      slots: this.passive('sm_bench') ? 2 : 1,
    }));
    const apart = [...new Set(this.save.inv.filter((x): x is NonNullable<typeof x> => !!x).map((x) => x.id))]
      .filter((id) => ITEMS[id]?.affix && (ITEMS[id].weapon || ITEMS[id].armor))
      .map((id) => ({ id, name: ITEMS[id].name, kind: (ITEMS[id].weapon ? 'w' : 'a') as 'w' | 'a', affix: ITEMS[id].affix!, word: AFFIXES[ITEMS[id].affix!].word, known: this.leanings(ITEMS[id].weapon ? 'w' : 'a').includes(ITEMS[id].affix!) }));
    return {
      region: pos ? regionAt(pos.x, pos.z).a : null,
      kinds, apart,
      recipes: Object.fromEntries(RECIPES.filter((r) => r.station === st).map((r) => {
        const c = craftColour(this.level(r.skill), r.level);
        return [r.id, { known: this.recipeKnown(r.id), colour: c.colour, word: COLOUR_WORD[c.colour], xp: Math.max(1, Math.round(r.xp * c.xp)), block: this.craftBlock(r.id) }];
      })),
    };
  }

  // =================================================================== Dialogue
  private startDialogue(npc: Npc): void {
    // (someone with no conversation written still answers: one of their own lines, and goodbye; owner 2026-11-13, "they have E to talk but you can't interact")
    const tree = DIALOGUE[npc.id] ?? this.smallTalk(npc);
    if (!tree) return;
    Object.assign(tree.nodes, this.councils.nodes(npc.id));
    this.cancelActions();
    this.hud.closeAll();
    const met = this.flag('met'), known = Array.isArray(met) ? met as string[] : [];
    if (!known.includes(npc.id)) this.setFlag('met', [...known, npc.id]);
    this.spokeTo(npc);
    npc.talking = true;
    this.dialogue = { npc, tree, node: '' };
    if (this.isStoryScene(npc.id)) this.hud.setCinema(true, true);
    // (they greet you in their own voice, data/soundBank.ts: in a story scene too, as a quest giver does in WoW; owner
    // 2026-12-18, on the early quests: "i dont hear the voices")
    this.audio.bark(npc.def.name, npc.def.id);
    this.player.faceTowards(npc.pos.x, npc.pos.z);
    const first = tree.start(this);
    this.dialogue.first = first;
    this.enterNode(first);
  }

  /**
   * Which way to face in a fight, whichever way your feet go: at your target while a blow, a shot or a spell is on its
   * way, and between blows while you're trading them. Turn and run out of reach and you face where you're running.
   */
  private fightYaw(): number | null {
    const e = this.target, p = this.player.position;
    if (!e?.alive || this.horse || this.player.swimming) return null;
    const dx = e.pos.x - p.x, dz = e.pos.z - p.z, d = Math.hypot(dx, dz), far = this.bowInHand || this.staffCaster;
    if (d < 0.2) return null;
    const busy = !!this.attack || !!this.spell || (!!this.skillAnim && this.skillAnim.st !== 'dash');
    if (busy ? d < (far ? 30 : 9) : this.autoFoe === e && this.elapsed - this.lastCombat < 2 && d < (far ? 22 : this.attackReach + 1.2)) return Math.atan2(dx, dz);
    return null;
  }
  /** Which way to face behind the guard. */
  private guardYaw(): number {
    const p = this.player.position, ahead = this.camera.getWorldDirection(tmpV2), cam = Math.atan2(ahead.x, ahead.z);
    const off = (e: Enemy) => { const a = Math.atan2(e.pos.x - p.x, e.pos.z - p.z) - cam; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); };
    let foe: Enemy | null = this.target instanceof Enemy && this.target.alive && this.target.pos.distanceTo(p) < 16 ? this.target : null;
    if (!foe) { let best = 9; for (const e of this.enemies) { if (!e.alive || e.def.anchored) continue; const d = e.pos.distanceTo(p); if (d < best && off(e) < 1.3) { best = d; foe = e; } } }
    return foe ? Math.atan2(foe.pos.x - p.x, foe.pos.z - p.z) : cam;
  }

  /** Out of the dungeon or the Endless Tower you're in, ESO's way (owner 2026-11-13: "add a way to leave dungeons like ESO"); false when you're in neither. */
  leaveInstance(): boolean {
    if (this.survival.active) { this.survival.leave(true); return true; }
    if (this.quarrelT?.fighting) { this.quarrelT.leave(); return true; }
    if (this.tower.run) { this.tower.leave('You walk out of the tower.'); return true; }
    if (this.arena.fight) { this.arena.leave(); return true; }
    if (this.dungeons.run) { this.dungeons.leave(); return true; }
    return false;
  }
  /** The Survival Games from the Group Finder: out to the isle, or home from it. */
  survivalGo(what: 'go' | 'leave', id?: string): void {
    if (what === 'leave') { this.survival.leave(true); return; }
    const why = this.survival.begin(id);
    if (why) { this.hud.system(why); this.sfx('fail'); return; }
    this.hud.close('finder');
  }
  survivalBusy(): string | null { return this.survival.why(); }
  inInstance(): string | null { return this.survival.active ? 'the Survival Games' : this.quarrelT?.fighting ? 'the Quarrel' : this.tower.run ? 'the Endless Tower' : this.arena?.fight ? 'a bout in the Arena of Verrum' : this.dungeons.run ? 'the dungeon' : null; }

  /** A word from someone with no conversation of their own: one of their lines, or a nod. */
  private smallTalk(npc: Npc): (typeof DIALOGUE)[string] {
    const lines = npc.def.barks ?? [];
    const said = lines.length ? lines[Math.floor(Math.random() * lines.length)] : null;
    return { start: () => 'a', nodes: { a: said ? { text: said, options: [{ text: 'Goodbye.' }] } : { speaker: 'narrator', text: `${npc.def.name} nods to you and goes on with the work.`, options: [{ text: '(Leave them to it)' }] } } } as unknown as (typeof DIALOGUE)[string];
  }

  private enterNode(id: string): void {
    if (!this.dialogue) return;
    this.dialogue.node = id;
    (this.dialogue.said ??= new Set()).add(id);
    const node = this.dialogue.tree.nodes[id];
    if (!node) { this.endDialogue(); return; }
    // A film that comes before this line (DNode.film): it's watched, and then they go on
    const d = this.dialogue;
    if (node.film && CINE.has(node.film) && !(d.seen ??= new Set()).has(id)) {
      d.seen.add(id);
      this.dialogue = null; this.hud.showDialogue(null); this.hud.setCinema(false, true);
      this.cinematic(node.film, () => { this.dialogue = d; d.npc.talking = true; if (this.isStoryScene(d.npc.id)) this.hud.setCinema(true, true); this.enterNode(id); });
      return;
    }
    // A companion's line in a scene, and they aren't with you: they don't say it (owner: companions speak only when with you)
    if (node.ifWith && node.as && this.save.flags['comp:active'] !== node.as) {
      node.effect?.(this);
      if (!this.dialogue) return;
      if (node.next) this.enterNode(node.next); else this.endDialogue();
      return;
    }
    // Resolve the line before the node's effect runs, so a greeting can check a "met" flag the effect sets.
    this.dialogue.text = typeof node.text === 'function' ? node.text(this) : node.text;
    // (said aloud, if it's been recorded; and the lines it leads to fetched, so they're ready: docs/VOICE_LINES.md)
    this.audio.speakLine(this.dialogue.text);
    for (const nx of [node.next, ...(node.options ?? []).map((o) => o.next)]) { const n2 = nx ? this.dialogue.tree.nodes[nx] : null; if (n2 && typeof n2.text === 'string') this.audio.warmLine(n2.text); }
    node.effect?.(this);
    if (!this.dialogue) return;
    this.renderNode(node);
  }

  private nodeOptions(node: DNode): { text: string; next?: string; effect?: (g: GameApi) => void; leave?: boolean; moral?: DeedInput; tag?: string; tone?: 'light' | 'dark' }[] {
    const m = this.moral();
    type Opt = { text: string; next?: string; effect?: (g: GameApi) => void; leave?: boolean; moral?: DeedInput; tag?: string; tone?: 'light' | 'dark' };
    const opts: Opt[] = (node.options ?? []).filter((o) => (!o.cond || o.cond(this)) && meets(m, o.need)).map((o) => ({
      text: typeof o.text === 'function' ? o.text(this) : o.text,
      next: o.next,
      effect: o.effect,
      leave: !o.next && !o.effect && !o.moral,
      moral: o.moral,
      tag: needTag(o.need) ?? undefined,
      tone: o.quiet || (o.moral && this.moral().done.has(o.moral.id)) ? undefined : tone(o.moral?.a) ?? undefined,
    }));
    if (!opts.length) opts.push(node.next ? { text: 'Continue', next: node.next, effect: undefined, leave: false } : { text: 'Leave', next: undefined, effect: undefined, leave: true });
    // Where you could say goodbye and they've something else to do with you, you can turn to that instead
    if (this.dialogue && opts[opts.length - 1].leave) { const more = elsewhere(this.dialogue.tree, this, this.dialogue.said ?? new Set()); if (more) opts.splice(opts.length - 1, 0, { text: 'There\'s something else.', next: more, effect: undefined, leave: false }); }
    // A master of a trade takes on hands (data/content/tradeMasters.ts): asked when they first turn to you, unless they're mid-speech
    const d = this.dialogue, trade = d ? TRADE_MASTERS[d.npc.id] : undefined;
    if (d && trade && opts[opts.length - 1].leave && !/^(jb|tr|cn)_/.test(d.node) && d.tree.nodes[TRADE_ASK] && !this.isStoryScene(d.npc.id)) {
      const t = TRADE_BY_ID[trade as TradeId];
      const text = this.trade() === trade ? (this.calls.due(trade as TradeId) ? 'You wanted to see me?' : `About my work as ${/^[AEIOU]/.test(t.name) ? 'an' : 'a'} ${t.name.toLowerCase()}.`) : `I'm looking for work. Would you take me on as ${/^[AEIOU]/.test(t.name) ? 'an' : 'a'} ${t.name.toLowerCase()}?`;
      opts.splice(Math.max(0, opts.length - 1), 0, { text, next: TRADE_ASK, effect: undefined, leave: false });
    }
    // And somebody who's sent for you about a job (data/calls.ts)
    if (d && opts[opts.length - 1].leave && !/^(jb|tr|cn)_/.test(d.node) && !this.isStoryScene(d.npc.id)) { const c = this.calls.talk(d.npc.id); if (c && d.tree.nodes[c.next]) opts.splice(Math.max(0, opts.length - 1), 0, { text: c.text, next: c.next, effect: undefined, leave: false }); }
    // And somebody with something to say about what the town's voting on (data/councils.ts)
    if (d && opts[opts.length - 1].leave && !/^(jb|tr|cn)_/.test(d.node) && !this.isStoryScene(d.npc.id)) { const c = this.councils.talk(d.npc.id); if (c && d.tree.nodes[c.next]) opts.splice(Math.max(0, opts.length - 1), 0, { text: c.text, next: c.next, effect: undefined, leave: false }); }
    return opts;
  }

  /** Who says a line spoken by somebody else in the scene (DNode.as): a companion, or another person. */
  private whoIs(id: string): { name: string; title: string; look: Appearance } | null {
    const c = COMPANIONS[id as CompanionId];
    if (c) return { name: c.name, title: c.title, look: c.look as Appearance };
    const n = this.npcs.find((x) => x.def.id === id);
    return n ? { name: n.def.name, title: n.def.title, look: n.look } : null;
  }

  private renderNode(node: DNode): void {
    const d = this.dialogue!;
    const who = node.as ? this.whoIs(node.as) : null;
    this.hud.showDialogue({
      speaker: who?.name ?? d.npc.def.name,
      title: who?.title ?? d.npc.def.title,
      text: d.text ?? (typeof node.text === 'function' ? node.text(this) : node.text),
      narrator: node.speaker === 'narrator',
      look: who?.look ?? d.npc.look,
      options: this.nodeOptions(node).map((o) => ({ text: o.text, leave: o.leave, tag: o.tag, tone: o.tone })),
    });
    this.sfx('click');
  }

  private chooseOption(i: number): void {
    const d = this.dialogue;
    if (!d) return;
    const node = d.tree.nodes[d.node];
    const opt = this.nodeOptions(node)[i];
    if (!opt) return;
    if (opt.moral) this.deed({ ...opt.moral, who: opt.moral.who ?? [d.npc.def.id] });
    opt.effect?.(this);
    if (!this.dialogue) return;
    if (opt.next) this.enterNode(opt.next);
    else this.endDialogue();
  }

  private endDialogue(): void {
    if (this.dialogue) this.dialogue.npc.talking = false;
    this.dialogue = null;
    this.hud.setCinema(false, true);
    this.hud.showDialogue(null);
    this.hud.setTracker(this.questEntries());
    this.persist();
  }

  // =================================================================== Quests
  questEntries(): QuestEntry[] {
    const out: QuestEntry[] = [];
    // A run up the Endless Tower, first while it lasts (game/Tower.ts)
    const tw = this.tower?.objective();
    if (tw) out.push({ id: 'tower', name: tw.title, notes: '', objectives: tw.lines.map((text) => ({ text })), done: false, tracked: true, focus: true });
    // The war in the Debatable Land, while you're in it (game/War.ts)
    const wr = this.war?.tracker();
    if (wr) out.push({ id: 'war', name: wr.title, notes: '', objectives: wr.lines.map((text) => ({ text })), done: false, tracked: true });
    // Two players on the sand at Verandah, for them and for whoever's watching (game/Bouts.ts)
    const bt = this.bouts?.tracker();
    if (bt) out.push({ id: 'bout', name: bt.title, notes: '', objectives: bt.lines.map((text) => ({ text })), done: false, tracked: true, focus: this.bouts.fighting });
    const qr = this.quarrelT?.tracker();
    if (qr) out.push({ id: 'quarrel', name: qr.title, notes: '', objectives: qr.lines.map((text) => ({ text })), done: false, tracked: true, focus: true });
    // A bout on the Arena of Verrum's card (game/Arena.ts)
    const ar = this.arena?.objective();
    if (ar) out.push({ id: 'arena', name: ar.title, notes: '', objectives: ar.lines.map((text) => ({ text })), done: false, tracked: true, focus: true });
    // A Counting House contract you hold (data/company.ts)
    const co = this.save.flags['co:job'] as Contract | false | undefined;
    if (co && typeof co === 'object') out.push({ id: 'company', name: 'The Counting House: ' + contractTitle(co), notes: '', objectives: contractSteps(co, (it) => this.inv.count(it) > 0).map((text) => ({ text })), done: false, tracked: true, focus: !tw });
    const hidden = this.questHidden(), focus = this.questFocus();
    // What's in your hold (data/freight.ts)
    for (const l of this.freight?.loads ?? []) { const q = portOf(l.to), d = goodOf(l.good); if (q && d) out.push({ id: 'freight:' + l.key, name: `Cargo: ${d.name} for ${q.name}`, notes: `${d.blurb} ${d.care} ${l.pay.toLocaleString()} marks for the whole of it.`, objectives: [{ text: `Sail ${d.name} to ${q.name}, and furl your sails near the quay` }], done: false, onMap: true, tracked: true }); }
    for (const [id, stage] of Object.entries(this.save.quests)) {
      const def = QUESTS[id];
      if (!def) continue;
      const objs = def.objectives(this, stage).map((o) => {
        const p = o.marker ? this.markerPos(o.marker) : null;
        return { text: o.text, done: o.done, dist: p ? Math.hypot(p.x - this.player.position.x, p.z - this.player.position.z) : undefined };
      });
      if (id === 'fordBell' && stage === 'casting' && this.casting) objs[0].text = `Wait while Bram pours the bell (${Math.ceil(this.casting.dur - this.casting.t)}s)`;
      const done = stage === 'done';
      out.push({
        id, name: def.story ? `${ROMAN[def.story.chapter]}. ${def.name}` : def.name, notes: def.notes(this, stage), objectives: objs, done, story: !!def.story,
        tracked: !hidden.includes(id), focus: focus === id, canAbandon: !done && !def.story, onMap: !done && !!this.questWhere(id),
      });
    }
    // Breadcrumbs: where a new character starts, and where the main story starts once they've found their feet
    const lead = (id: string, name: string, notes: string, text: string, marker: string, story = false) => {
      const p = this.markerPos(marker);
      out.unshift({ id, name, notes, objectives: [{ text, dist: p ? Math.hypot(p.x - this.player.position.x, p.z - this.player.position.z) : undefined }], done: false, story });
    };
    if (!this.stage('fordBell')) lead('lead:hollin', 'Hollin Ford', 'The reeve runs the village from the square. If anyone needs a hand, she\'ll know.', 'Talk to Maud Ashby, the reeve, in the square', 'maud');
    else if (this.stage('fordBell') === 'done' && !this.stage('storyNotice')) lead('lead:story', 'The Charter\'s Debt', 'Everyone on the road is talking about a notice the Charter has posted by Ansbury\'s south gate.', 'Read the Charter notice by Ansbury\'s south gate', 'charterNotice', true);
    // Jobs under way (data/calls.ts)
    for (const { j, c } of this.calls.active()) { const w = this.calls.where(j); if (w) out.unshift({ id: 'lead:job:' + c.id, name: c.name, notes: c.card, objectives: [{ text: w.text, dist: Math.hypot(w.p.x - this.player.position.x, w.p.z - this.player.position.z) }], done: false }); }
    // The focused quest leads the list (and so the tracker), ahead of the breadcrumbs
    out.sort((a, b) => Number(!!b.focus) - Number(!!a.focus));
    return out;
  }

  private markerPos(key: string): THREE.Vector3 | null {
    // A spot on the ground, "at:x,z" (owner 2026-11-27: "cant find the mire jellies for intro"; a place with nobody at it)
    if (key.startsWith('at:')) {
      const [x, z] = key.slice(3).split(',').map(Number);
      if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
      const y = this.world.voxels.isLoaded(x, z) ? this.world.voxels.groundBelow(x, 140, z) : this.player.position.y;
      return new THREE.Vector3(x, y, z);
    }
    if (key.startsWith('ore:')) {
      const kind = key.slice(4);
      const P = this.player.position;
      let best: OreNode | null = null;
      let bd = Infinity;
      for (const o of this.world.layout.ores) {
        if (o.kind !== kind || o.depletedUntil) continue;
        const d = Math.hypot(o.x - P.x, o.z - P.z) + Math.abs(o.y - P.y) * 2;
        if (d < bd) { bd = d; best = o; }
      }
      return best ? new THREE.Vector3(best.x + 0.5, best.y, best.z + 0.5) : this.world.structures.poi.pitMouth;
    }
    if (key.startsWith('tree:')) {
      // Nearest standing tree of a kind in the loaded area around the player.
      const kind = key.slice(5);
      const P = this.player.position;
      let best: TreeNode | null = null;
      let bd = Infinity;
      for (const t of this.world.nodesNear(P.x, P.z).flatMap((b) => b.trees)) {
        if (t.kind !== kind || t.depletedUntil > this.elapsed) continue;
        const d = Math.hypot(t.x - P.x, t.z - P.z);
        if (d < bd) { bd = d; best = t; }
      }
      return best ? new THREE.Vector3(best.x + 0.5, best.y + 1, best.z + 0.5) : null;
    }
    const npc = this.npcs.find((n) => n.id === key);
    // Far-off NPCs aren't placed until their chunk loads; point at where they stand.
    if (npc) return npc.placed ? npc.pos : new THREE.Vector3(npc.def.schedule[0].at[0], this.player.position.y, npc.def.schedule[0].at[1]);
    const it = this.world.structures.interactables.find((i) => i.id === key);
    if (it) return new THREE.Vector3(it.x, it.y, it.z);
    const wt = WORLD_THINGS.find((w) => w.id === key);
    if (wt) return new THREE.Vector3(wt.x, wt.y ?? this.thingY.get(wt.id) ?? this.player.position.y, wt.z);
    return this.world.structures.poi[key] ?? null;
  }

  /** Quests taken off the tracker and the map in the journal (Track), and the one put first (Focus). */
  private questHidden(): string[] { return (this.flag('qHidden') as string[] | undefined) ?? []; }
  /**
   * Your hands in first person (game/FirstPerson.ts): what you hold, how you're moving and what you're doing, given to
   * the view each frame and drawn over it. In the water they take a stroke, and the weapon comes up for a fight. Not
   * while riding, sitting, talking, down, or a cockerel.
   */
  private drawHands(dt: number): void {
    const show = this.rig.firstPerson && this.mode === 'play' && !this.horse && !this.seated && !this.dialogue && !this.dead
      && !this.cocky?.active && !this.cine && !this.eyeLook && !this.justice.busy && !this.boat.aboard && !this.sailing.atHelm;
    const dYaw = this.rig.yaw - this.fpLook.yaw, dPitch = this.rig.pitch - this.fpLook.pitch;
    this.fpLook.yaw = this.rig.yaw; this.fpLook.pitch = this.rig.pitch;
    if (!show) { this.fp.visible = false; return; }
    const M = this.player.model, a = this.attack, sky = this.world.sky, ready = this.elapsed - this.lastCombat < 6 || !!this.autoFoe;
    const swim = this.player.swimming, empty = swim && !ready && !a && !this.spell && !this.skillAnim;
    this.fp.update(dt, {
      // (sheathed with H, the hand keeps the weapon and carries it down out of the view, ESO's way; owner 2026-11-27: "neeed to be able to sheathe in 1st pov")
      look: this.wornLook(), held: empty ? 'none' : swim ? this.fpHeld() : this.fpSheathed() ?? M.heldKind, offhand: empty ? null : M.offhandKind, torch: M.torchLit && !swim, swim, caster: this.staffCaster, spellColor: this.kit.spellColor, ready, anim: M.state, animT: M.stateTime, sheathed: !swim && this.fpSheathed() !== null,
      swing: a ? { u: Math.min(1, a.t / a.dur), combo: a.combo, cleave: a.kind === 'cleave' } : null,
      blocking: this.guarding, speed: swim ? this.player.velocity.length() : Math.hypot(this.player.velocity.x, this.player.velocity.z),
      sprint: this.input.held('ShiftLeft') || this.input.held('ShiftRight'),
      dYaw: Math.abs(dYaw) > 1 ? 0 : dYaw, dPitch: Math.abs(dPitch) > 1 ? 0 : dPitch,
      hemi: sky.hemi, sun: sky.sun, shade: sky.underground ? 0.45 : this.rig.indoor ? 0.7 : 1,
      skill: this.fpSkill?.move && this.elapsed - this.fpSkill.at < 1.2 ? { move: this.fpSkill.move, t: this.elapsed - this.fpSkill.at, color: this.fpSkillColor(this.fpSkill.move) } : null,
      // (a spell gathering: the off hand up and the light growing in it, docs/COMBAT.md stage I)
      casting: this.spell ? { u: this.spell.t / this.spell.dur, color: this.fpSkillColor(this.spell.id === 'mend' ? 'heal' : 'cast') } : null,
    }, this.camera.aspect);
    const kick = this.fp.takeKick(); if (kick) this.rig.addShake(kick);
    this.fp.render(this.renderer);
  }

  /** The weapon you'd fight with, whatever the figure has in hand just now (it swims with its hands free). */
  private fpHeld(): string {
    const wid = this.save.equip.weapon;
    return !wid ? 'none' : ITEMS[wid]?.weapon?.model ? wid : ITEMS[wid]?.weapon?.held ?? 'none';
  }

  /** Sheathed with a weapon to sheathe: the weapon's held id (first person carries it down out of the view), else null. */
  private fpSheathed(): string | null {
    const wid = this.save.equip.weapon;
    if (!this.sheathed || !wid || this.attack || this.skillAnim) return null;
    return ITEMS[wid]?.weapon?.model ? wid : ITEMS[wid]?.weapon?.held ?? null;
  }

  /** A skill's colour in the hands: gold for a heal or a ward or a war cry, else the calling's own element. */
  private fpSkillColor(move: string): string {
    if (move === 'heal' || move === 'ward' || move === 'warcry') return '#ffd87a';
    const el = CALLING_ELEMENT[this.kit.calling.id];
    return el ? ELEMENTS[el].color : '#ffd080';
  }

  /** Where the tracked objective is on screen (Hud.objectivePin): the focused quest's, else the story's, else the first. */
  private pinV = new THREE.Vector3();
  private pinT = 0;
  private pinMark: { p: THREE.Vector3; label?: string; sub?: string } | null = null;
  private placeObjectivePin(): void {
    if (this.mode !== 'play' || this.dialogue || this.dead) { this.hud.objectivePin(null); return; }
    // (the choice of objective every half second; where it is on screen every frame)
    if ((this.pinT -= 1 / 60) <= 0) {
      this.pinT = 0.5;
      const m = this.questMarkers().filter((q) => !q.giver);
      this.pinMark = m.find((q) => q.focus) ?? m[0] ?? null;
    }
    const m = this.pinMark, P = this.player.position;
    if (!m) { this.hud.objectivePin(null); return; }
    const dist = Math.hypot(m.p.x - P.x, m.p.z - P.z);
    if (dist < 3) { this.hud.objectivePin(null); return; }
    const W = window.innerWidth, H = window.innerHeight, pad = 56;
    const v = this.pinV.set(m.p.x, m.p.y + 2.2, m.p.z).project(this.camera);
    const behind = v.z > 1;
    let x = (v.x * 0.5 + 0.5) * W, y = (-v.y * 0.5 + 0.5) * H;
    if (behind) { x = W - x; y = H - y; }
    const off = behind || x < pad || x > W - pad || y < pad || y > H - pad;
    let angle = 0, beside = false;
    if (off) {
      // Pinned to the edge, on the line from the middle of the screen toward it; the arrow points along that line
      const cx = W / 2, cy = H / 2, dx = x - cx, dy = behind && Math.abs(y - cy) < 1 ? 1 : y - cy;
      const k = Math.min((W / 2 - pad) / Math.max(1e-3, Math.abs(dx)), (H / 2 - pad) / Math.max(1e-3, Math.abs(dy)));
      x = cx + dx * k; y = cy + dy * k;
      angle = Math.atan2(dy, dx);
    }
    // (at the helm the ship's display has the foot of the screen: ui/shipPanel.ts)
    if (this.sailing.atHelm && y > H - 200 && Math.abs(x - W / 2) < 420) y = H - 200;
    // (nor over the skill bar, or the line over that saying what E does: when what you're after is behind you, that's where it pointed)
    else if (off) {
      if (this.elapsed - this.barSeen > 1) { this.barSeen = this.elapsed; const r = document.getElementById('xpbar')?.getBoundingClientRect(); this.barTop = r && r.height ? r.top - 95 : H; this.barHalf = r && r.height ? r.width / 2 + 140 : 0;
        const t = document.getElementById('tracker')?.getBoundingClientRect(); this.listAt = t && t.height > 10 && t.left > W / 2 ? [t.left, t.bottom] : [1e6, 0]; }
      if (y > this.barTop && x > W / 2 - this.barHalf) y = this.barTop; // (the menu's buttons are along from it)
      if (x > this.listAt[0] - 30 && y < this.listAt[1] + 24) { x = this.listAt[0] - 30; beside = true; }
    }
    this.hud.objectivePin({ x, y, edge: off, beside, angle, label: m.sub ?? m.label ?? '', dist });
  }
  /** What kind of water this is, for the fish (data/fish.ts): sea at sea level away from rivers and lakes,
   *  warm in the Keys and the Bright Coast, fen in the Levels and Inkholm, cold in the high country. */
  waterKind(x: number, y: number, z: number): FishWater {
    const r = regionAt(x, z), reg = r.t < 0.5 ? r.a : r.b;
    // (the Wend through Hollindale runs below sea level on the starter grid, which the river map doesn't cover: it's a river, never the sea)
    const rv = Math.min(riverDist(x, z), distToPolyline(x, z, LOWER_WEND).d), lk = lakeDist(x, z), inDale = x < 320 && z < 320;
    if (y <= 17 && rv > 6 && lk > 6 && !inDale) return WARM_REGIONS.has(reg) ? 'warmsea' : 'sea';
    if (FEN_REGIONS.has(reg)) return 'swamp';
    if (COLD_REGIONS.has(reg)) return 'cold';
    if (rv <= 6) return WARM_REGIONS.has(reg) ? 'warmriver' : 'river';
    return lk <= 6 ? 'lake' : 'pond';
  }
  /** Open water in front of you, near enough to cast to: its surface, as a fishing spot. */
  private findOpenWater(): FishSpot | null {
    const P = this.player.position, V = this.world.voxels, yaw = this.player.yaw;
    // (on Gammer's deck the world can't see her: sea under her own planks isn't open water)
    const pose = gammerPose(), her = Math.hypot(P.x - pose.x, P.z - pose.z) < GAMMER_REACH + 6;
    for (const r of [2.5, 3.5, 4.5, 1.8]) for (const da of [0, 0.4, -0.4, 0.8, -0.8]) {
      const x = Math.floor(P.x + Math.sin(yaw + da) * r), z = Math.floor(P.z + Math.cos(yaw + da) * r);
      if (her) { const [lx, , lz] = toLocal(pose, x + 0.5, 0, z + 0.5); if (groundLocal(lx, lz) !== null) continue; }
      for (let y = Math.floor(P.y); y >= Math.floor(P.y) - 4; y--) {
        if (V.get(x, y, z) === B.Water && V.get(x, y + 1, z) !== B.Water && !isSolid(V.get(x, y + 1, z))) return { id: -1, x: x + 0.5, y: y + 1, z: z + 0.5, water: 'lake' };
        if (isSolid(V.get(x, y, z))) break;
      }
    }
    return null;
  }
  private questFocus(): string | undefined { return (this.flag('qFocus') as string | undefined) || undefined; }

  /** Where a quest's next objective is, if it points anywhere. */
  private questWhere(id: string): THREE.Vector3 | null {
    const def = QUESTS[id], stage = this.save.quests[id];
    if (!def || !stage || stage === 'done') return null;
    for (const o of def.objectives(this, stage)) if (o.marker && !o.done) { const p = this.markerPos(o.marker); if (p) return p; }
    return null;
  }

  /** Journal: show a quest on the tracker and the map, or hide it. Hiding the focused quest unfocuses it. */
  trackQuest(id: string, on: boolean): void {
    const hidden = this.questHidden().filter((q) => q !== id);
    if (!on) hidden.push(id);
    this.setFlag('qHidden', hidden);
    if (!on && this.questFocus() === id) this.setFlag('qFocus', '');
    this.hud.setTracker(this.questEntries());
    this.sfx('click');
  }

  /** Journal: put one quest first on the tracker, its objectives marked brighter on the map (or none). */
  focusQuest(id: string | null): void {
    this.setFlag('qFocus', id ?? '');
    if (id) this.setFlag('qHidden', this.questHidden().filter((q) => q !== id));
    this.hud.setTracker(this.questEntries());
    this.sfx('click');
  }

  /** Journal: open the map on where a quest points next. */
  showQuestOnMap(id: string): void {
    const p = this.questWhere(id);
    if (!p) { this.hud.system('That quest doesn\'t point anywhere on the map just now.'); return; }
    this.hud.showOnMap(p.x, p.z);
  }

  /**
   * Journal: give up a side quest. Its stage and its own bookkeeping (the counts it started from, a choice
   * half-made) go; what you did in the world stays done, and whoever gave it will offer it again.
   * The main story can't be abandoned.
   */
  abandonQuest(id: string): void {
    const def = QUESTS[id], stage = this.save.quests[id];
    if (!def || def.story || !stage || stage === 'done') return;
    delete this.save.quests[id];
    for (const k of Object.keys(this.save.flags)) if (k === id || k.startsWith(id + ':')) delete this.save.flags[k];
    this.setFlag('qHidden', this.questHidden().filter((q) => q !== id));
    if (this.questFocus() === id) this.setFlag('qFocus', '');
    this.hud.system(`Abandoned: ${def.name}. Whoever gave you it will offer it again.`);
    this.hud.setTracker(this.questEntries());
    this.sfx('click');
    this.persist();
  }

  /** Where the journal's objectives point (not the quests you've hidden), and (giver) the people with a quest to offer. */
  private questMarkers(): { p: THREE.Vector3; giver?: boolean; label?: string; sub?: string; focus?: boolean }[] {
    const out: { p: THREE.Vector3; giver?: boolean; label?: string; sub?: string; focus?: boolean }[] = [];
    const hidden = this.questHidden(), focus = this.questFocus();
    // (what's in your hold, and where it's wanted)
    for (const l of this.freight?.loads ?? []) { const q = portOf(l.to); if (q && this.sailing.mine) out.push({ p: new THREE.Vector3(q.x, SEA + 1, q.z), label: `${goodOf(l.good)?.name.replace(/^./, (c) => c.toUpperCase())} for ${q.name}`, sub: 'Bring her in near the quay and furl your sails' }); }
    // (and any job you've said you'll do)
    for (const { j } of this.calls.active()) { const w = this.calls.where(j); if (w) out.push({ p: w.p, label: w.name, sub: w.text }); }
    for (const [id, stage] of Object.entries(this.save.quests)) {
      const def = QUESTS[id];
      if (!def || hidden.includes(id)) continue;
      for (const o of def.objectives(this, stage)) if (o.marker && !o.done) { const p = this.markerPos(o.marker); if (p) out.push({ p, label: def.name, sub: o.text, focus: focus === id }); }
    }
    if (!this.stage('fordBell')) { const m = this.npcs.find((n) => n.id === 'maud'); if (m) out.push({ p: m.pos, label: 'Hollin Ford', sub: 'Talk to Maud Ashby, the reeve' }); }
    else if (this.stage('fordBell') === 'done' && !this.stage('storyNotice')) { const p = this.markerPos('charterNotice'); if (p) out.push({ p, label: "The Charter's Debt", sub: "Read the notice by Ansbury's south gate" }); }
    const seen = new Set<string>();
    for (const def of Object.values(QUESTS)) {
      if (this.stage(def.id) || !def.marks) continue;
      for (const id of Object.keys(def.marks(this, undefined))) {
        const n = this.npcs.find((x) => x.id === id);
        if (n?.placed && !seen.has(id)) { seen.add(id); out.push({ p: n.pos, giver: true }); }
      }
    }
    return out;
  }

  /** Each person's quest mark, looked up again twice a second: it asks every quest in the game. */
  private marksSeen = new Map<string, { at: number; mark: string | undefined }>();
  private npcMark(n: Npc): string | undefined {
    const seen = this.marksSeen.get(n.id), now = performance.now();
    if (seen && now - seen.at < 500) return seen.mark;
    const mark = this.markFor(n) ?? this.calls.mark(n.id);
    // (not all in the same frame)
    this.marksSeen.set(n.id, { at: now - Math.random() * 200, mark });
    return mark;
  }
  private markFor(n: Npc): string | undefined {
    const fb = this.stage('fordBell');
    if (n.id === 'maud' && !fb) return '!';
    if (n.id === 'maud' && fb === 'report') return '?';
    if (n.id === 'bram' && (fb === 'askBram' || (fb === 'deliver' && this.count('bronze_bar') >= 3))) return '?';
    if (n.id === 'bram' && (fb === 'done') && !this.flag('tolleyPickGiven') && !this.flag('bramPaid') && this.flag('bellChoice') !== 'report') return '?';
    if (n.id === 'pell' && !this.stage('pellTrout') && this.flag('pellMet')) return '!';
    if (n.id === 'pell' && this.stage('pellTrout') === 'catch' && this.has('raw_trout')) return '?';
    let mark: string | undefined;
    for (const def of Object.values(QUESTS)) {
      const m = def.marks?.(this, this.stage(def.id))[n.id];
      if (!m) continue;
      const tagged = def.story ? m + '*' : m;
      if (m === '?' || def.story) return tagged;
      mark = tagged;
    }
    return mark;
  }

  private updateQuests(dt: number): void {
    for (const [id, stage] of Object.entries(this.save.quests)) {
      const nxt = QUESTS[id]?.advance?.(this, stage);
      if (nxt) this.setStage(id, nxt);
    }
    this.updateQuestSpawns();
    this.updateLift();
    // Any finished chapter whose successor never started (a save made in between) queues it now.
    for (const def of Object.values(QUESTS)) {
      if (def.next && this.stage(def.id) === 'done' && !this.stage(def.next[0]) && !this.chapterQueue.some((c) => c.q === def.next![0])) this.chapterQueue.push({ q: def.next[0], s: def.next[1], t: 2.6 });
    }
    for (const c of this.chapterQueue) c.t -= dt;
    const due = this.chapterQueue.filter((c) => c.t <= 0);
    this.chapterQueue = this.chapterQueue.filter((c) => c.t > 0);
    for (const c of due) if (!this.stage(c.q)) this.setStage(c.q, c.s);
    if (this.casting) {
      this.casting.t += dt;
      const bram = this.npcs.find((n) => n.id === 'bram')!;
      const wren = this.npcs.find((n) => n.id === 'wren')!;
      bram.override = { anim: 'hammer', held: 'hammer' };
      wren.override = { anim: 'bellows' };
      const furnace = this.world.structures.interactables.find((i) => i.kind === 'furnace')!;
      if (Math.random() < dt * 10) this.particles.fire(tmpV.set(furnace.x, furnace.y - 0.2, furnace.z - 0.5));
      if (Math.random() < dt * 3) this.particles.sparks(tmpV.set(furnace.x, furnace.y, furnace.z), 6, '#ffb040');
      if (this.casting.t >= this.casting.dur) {
        this.casting = null;
        bram.override = null;
        wren.override = null;
        this.world.structures.bell.visible = true;
        const bell = this.world.structures.bell.position;
        this.audio.playAt('bell', bell.distanceTo(this.player.position) * 0.3, 1);
        this.hud.banner('The Ford Bell', 'It hangs on the bridge again', true);
        this.setStage('fordBell', 'report');
      }
    }
  }

  // =================================================================== Interaction
  private findCandidate(): Candidate | null {
    const p = this.player.position;
    const chest = tmpV.set(p.x, p.y + 1.1, p.z);
    const face = new THREE.Vector3(Math.sin(this.player.yaw), 0, Math.cos(this.player.yaw));
    let best: Candidate | null = null;
    let bestScore = Infinity;
    const consider = (c: Candidate, dist: number) => {
      const dir = tmpV2.set(c.pos.x - p.x, 0, c.pos.z - p.z);
      const l = dir.length();
      const ang = l > 0.3 ? Math.acos(THREE.MathUtils.clamp(dir.dot(face) / l, -1, 1)) : 0;
      const score = dist + ang * 1.2;
      if (score < bestScore) { bestScore = score; best = c; }
    };
    // On the isle: the chests and the fallen's packs (game/Survival.ts)
    for (const c of this.survival.candidates(p)) consider({ kind: 'act', label: c.label, pos: c.pos, act: c.act }, c.d);
    // Your companion: talk to them
    if (this.companions.active && this.companions.body && !this.horse) {
      const b = this.companions.body, d = Math.hypot(b.pos.x - p.x, b.pos.z - p.z);
      const id = this.companions.active;
      if (d < 2.8) consider({ kind: 'act', label: `Talk to ${compShort(id as CompanionId)}`, pos: b.pos.clone().setY(b.pos.y + 1.8), act: () => this.talkToCompanion(id) }, d + 0.3);
    }
    // An altar: kneel and pray, to unlearn or change build (the talent screen, in the temple's light)
    if (!this.horse) for (const t of this.temples()) {
      const d = Math.hypot(t.x - p.x, t.z - p.z);
      if (d < 3.2 && Math.abs(t.y - p.y) < 3) consider({ kind: 'act', label: 'Pray at the altar', pos: new THREE.Vector3(t.x, t.y + 1, t.z), act: () => this.pray() }, d);
    }
    // Someone down: kneel and help them up
    if (!this.horse && !this.reviving) for (const r of this.online.remotes.values()) {
      if (r.anim !== 'dead') continue;
      const at = r.model.root.position, d = Math.hypot(at.x - p.x, at.z - p.z);
      if (d < 2.6 && Math.abs(at.y - p.y) < 2) consider({ kind: 'act', label: `Help ${r.name} up`, pos: at.clone().setY(at.y + 0.6), act: () => this.startRevive(r.id, r.name) }, d);
    }
    // Somebody dancing: join in, and it's one more in the band
    if (!this.horse && this.player.speed < 0.3) for (const r of this.online.remotes.values()) {
      const e = emoteById(r.anim), at = r.model.root.position, d = Math.hypot(at.x - p.x, at.z - p.z);
      if (e?.group === 'dance' && this.emote?.id !== e.id && d < 4 && Math.abs(at.y - p.y) < 2) consider({ kind: 'act', label: `Dance with ${r.name}`, sub: e.name, pos: at.clone().setY(at.y + 1.2), act: () => this.doEmote(e.id) }, d);
    }
    // Someone in your group on a mount with a seat free: behind the saddle, or in the back of the wagon
    // (and anyone at all on the Post: the carter doesn't mind company, and a bench is a bench)
    if (!this.horse && this.pillion === null && !this.post.active) {
      for (const r of this.online.remotes.values()) {
        const rm = mountOf(r.mount), post = r.mount === POST_CART_KEY;
        if (!rm || !spareSeats(rm) || (!post && !this.social.group?.members.some((m) => m.id === r.id))) continue;
        if (this.online.passengers(r.id).length >= spareSeats(rm) - (post ? 1 : 0)) continue;
        const at = r.horse?.root.position ?? r.model.root.position, back = rm.wagon ? 1.3 : 0;
        const d = Math.hypot(at.x - Math.sin(r.model.root.rotation.y) * back - p.x, at.z - Math.cos(r.model.root.rotation.y) * back - p.z);
        if (d < (rm.wagon ? 3.2 : 3)) consider({ kind: 'act', label: post ? `Climb onto the Post cart with ${r.name}` : rm.wagon ? `Climb into ${r.name}'s wagon` : `Ride behind ${r.name}`, pos: at.clone(), act: () => this.takePillion(r.id, r.name) }, d);
      }
    }
    // Your own wagon, standing where you left it: its bed to load, its box to climb back onto
    // Your own horse, where you left her: see to her, or get up
    if (this.parked && !this.horse && this.isSteed(this.parked.id)) {
      const pk = this.parked, at = pk.model.root.position, d = Math.hypot(at.x - p.x, at.z - p.z);
      if (d < 3.6) {
        const st = this.horseState(pk.id), nm = st.name ?? this.asIts(pk.id, 'your horse'), top = new THREE.Vector3(at.x, at.y + 1.8, at.z);
        consider({ kind: 'act', label: `See to ${nm}`, sub: st.downAt ? 'Down and hurt: a tonic, or rest' : `Bond ${bondLevel(st.bond)}, ${coreWord(st.health, 'health')}, ${coatWord(st.dirt)} · G to ride`, pos: top, act: () => this.talkToHorse() }, d - 0.3);
      }
      // ...and the cart behind her, if she's in the shafts of one: its bed, from the tail
      const cart = this.hitched();
      if (cart) {
        const yaw = pk.model.root.rotation.y, bx = at.x - Math.sin(yaw) * 1.3, bz = at.z - Math.cos(yaw) * 1.3, db = Math.hypot(bx - p.x, bz - p.z);
        if (db < 3.4) consider({ kind: 'act', label: `Open the ${ITEMS[cart].name.toLowerCase()}'s bed`, pos: new THREE.Vector3(bx, at.y + 1.2, bz), act: () => this.openWagonBed() }, db);
      }
    }
    if (this.parked && !this.horse && !this.isSteed(this.parked.id)) {
      const pk = this.parked, at = pk.model.root.position, yaw = pk.model.root.rotation.y;
      const bx = at.x - Math.sin(yaw) * 1.3, bz = at.z - Math.cos(yaw) * 1.3, d = Math.hypot(bx - p.x, bz - p.z);
      if (d < 3.4) {
        const def = ITEMS[pk.id];
        consider({ kind: 'act', label: `Open the ${def.name.toLowerCase()}'s bed`, pos: new THREE.Vector3(bx, at.y + 1.2, bz), act: () => this.openWagonBed() }, d);
        consider({ kind: 'act', label: `Drive the ${def.name.toLowerCase()}`, pos: new THREE.Vector3(at.x, at.y + 1.4, at.z), act: () => this.toggleMount(pk.id) }, d + 0.5);
      }
    }
    for (const n of this.npcs) {
      const d = n.pos.distanceTo(p);
      if (d < 3.6 && n.shown) consider({ kind: 'npc', label: `Talk to ${n.def.name}`, pos: n.pos, npc: n }, d);
      if (d < 10) this.audio.warmVoice(n.def.name, n.def.id); // (their voice fetched as you come up, ready when you talk)
    }
    const abed = this.evenings.knock(p);
    if (abed) consider({ kind: 'act', label: `Knock for ${abed.who.def.name}`, pos: abed.pos, act: abed.use }, 1.6);
    const near = this.world.nodesNear(p.x, p.z);
    for (const o of near.flatMap((b) => b.ores)) {
      if (o.depletedUntil > this.elapsed) continue;
      const c = new THREE.Vector3(o.x + 0.5, o.y + 0.5, o.z + 0.5);
      const d = c.distanceTo(chest);
      if (d < 2.9) {
        const info = ORE_INFO[o.kind];
        const tool = this.inv.bestTool('mining', this.level('mining'));
        consider({ kind: 'ore', label: `Mine ${this.rich(o) ? 'rich ' : ''}${info.name.toLowerCase()}`, pos: c, ore: o, warn: !tool ? 'Needs a pickaxe' : this.level('mining') < info.level ? `Needs Mining ${info.level}` : '' }, d);
      }
    }
    for (const t of near.flatMap((b) => b.trees)) {
      if (!t.choppable || t.depletedUntil > this.elapsed) continue;
      const dx = t.x + 0.5 - p.x, dz = t.z + 0.5 - p.z;
      if (Math.abs(dx) > 3 || Math.abs(dz) > 3 || Math.abs(t.y - p.y) > 2.5) continue;
      const d = Math.hypot(dx, dz);
      if (d < 2.4) {
        const info = TREE_INFO[t.kind];
        const tool = this.inv.bestTool('woodcutting', this.level('woodcutting'));
        consider({ kind: 'tree', label: `Chop ${this.rich(t) ? 'fine ' : ''}${info.name.toLowerCase()}`, pos: new THREE.Vector3(t.x + 0.5, t.y + 1, t.z + 0.5), tree: t, warn: !tool ? 'Needs a hatchet' : this.level('woodcutting') < info.level ? `Needs Woodcutting ${info.level}` : '' }, d);
      }
    }
    // A bench, chair or stool to sit on: the nearest place along it, facing out from the side you're on
    if (!this.horse && !this.seated && !this.player.swimming) {
      let best: { x: number; y: number; z: number; yaw: number; h: number } | null = null, bd = 1.9;
      for (const st of this.seats) {
        if (Math.abs(st.y - p.y) > 1.2 || Math.abs(st.x - p.x) > 4 || Math.abs(st.z - p.z) > 4) continue;
        const ax = Math.cos(st.ry), az = -Math.sin(st.ry), nx = Math.sin(st.ry), nz = Math.cos(st.ry);
        const along = THREE.MathUtils.clamp((p.x - st.x) * ax + (p.z - st.z) * az, -st.half, st.half);
        const side = st.both && (p.x - st.x) * nx + (p.z - st.z) * nz < 0 ? -1 : 1;
        const sx = st.x + ax * along, sz = st.z + az * along, dd = Math.hypot(sx - p.x, sz - p.z);
        if (dd >= bd || !this.clearTo(p, sx, st.y + 0.9, sz)) continue;
        bd = dd; best = { x: sx, y: st.y, z: sz, yaw: Math.atan2(nx * side, nz * side), h: st.h };
      }
      if (best) { const b = best; consider({ kind: 'act', label: 'Sit', pos: new THREE.Vector3(b.x, b.y + 0.7, b.z), act: () => this.sitDown(b) }, bd + 0.4); }
    }
    // A ring of the old kingdom's standing stones: a rubbing of one of their marks (once a stone, then leave it a while)
    {
      const ring = this.ringNear(p);
      if (ring) {
        // (the nearest stone of the ring, as near as it stands to you)
        const d = Math.max(0.1, Math.hypot(p.x - ring.x, p.z - ring.z)), sx = ring.x + ((p.x - ring.x) / d) * 7, sz = ring.z + ((p.z - ring.z) / d) * 7;
        const mark = this.ringMarkAt(ring, p);
        consider({ kind: 'act', label: `Take a rubbing: ${ENCHANTS[mark].word}`, sub: `Enchanting · ${ENCHANTS[mark].kind} mark · walk round the ring for ${this.ringMarks(ring).filter((k) => k !== mark).map((k) => ENCHANTS[k].word).join(' and ')}`, pos: new THREE.Vector3(sx, p.y + 1.2, sz), act: () => this.takeRubbing(ring) }, Math.abs(d - 7) + 0.6);
      }
    }
    // A fish tank of your own, at home: put a fish you caught in it, or take one out
    if (!this.home.active && !this.home.visiting && this.home.owned) {
      const h = this.myHome();
      if (h) this.home.pieces().forEach((pc, i) => {
        const m = ITEMS[pc[0]]?.furn?.model;
        if (m !== 'tank_s' && m !== 'tank_m' && m !== 'tank_l') return;
        const d = Math.hypot(pc[1] - p.x, pc[2] - p.z);
        if (d < 2.2 && Math.abs(h.base + (pc[4] ?? 0) * 4 - p.y) < 2) consider({ kind: 'act', label: 'Tend the fish tank', pos: new THREE.Vector3(pc[1], p.y + 1, pc[2]), act: () => this.tendTank(i) }, d);
      });
    }
    // A message post someone left: read it
    {
      const mp = this.posts.nearest(p);
      if (mp) consider({ kind: 'act', label: 'Read the post', sub: mp.by, pos: new THREE.Vector3(mp.x, mp.y + 1.1, mp.z), act: () => this.readPost(mp) }, Math.hypot(mp.x - p.x, mp.z - p.z) + 0.2);
    }
    // Your own pet: talk to it (data/content/petCare.ts)
    if (this.companion && !this.horse) {
      // (only when you've stopped and turned to it, not every time it trots past your heels: owner 2026-11-15)
      const d = this.companion.pos.distanceTo(p), yaw = this.player.yaw;
      const facing = ((this.companion.pos.x - p.x) * Math.sin(yaw) + (this.companion.pos.z - p.z) * Math.cos(yaw)) / Math.max(0.01, d);
      if (d < 2.2 && this.player.speed < 0.3 && facing > 0.7) { const info = this.petInfo(); if (info) consider({ kind: 'act', label: info.named ? info.name : `Your ${info.breed.toLowerCase()}`, sub: `${info.tier} · ${info.mood}`, pos: this.companion.pos.clone().setY(this.companion.pos.y + 1), act: () => this.talkToPet() }, d + 0.3); }
    }
    // Another player's pet: give it a fuss (owner 2026-11-15: "other players should see you pet yours and their pets")
    if (!this.horse && this.player.speed < 0.3) for (const r of this.online.remotes.values()) {
      const pt = r.pet;
      if (!pt) continue;
      const d = pt.pos.distanceTo(p), yaw = this.player.yaw;
      const facing = ((pt.pos.x - p.x) * Math.sin(yaw) + (pt.pos.z - p.z) * Math.cos(yaw)) / Math.max(0.01, d);
      if (d < 2 && facing > 0.7) consider({ kind: 'act', label: `Pet ${r.name}'s ${PETS[pt.pet]?.kind ?? 'pet'}`, pos: pt.pos.clone().setY(pt.pos.y + 1), act: () => { this.petting(pt.pos); pt.cheer(); this.sfx(PETS[pt.pet]?.kind === 'dog' ? 'bark' : PETS[pt.pet]?.kind === 'cat' ? 'purr' : 'pickup'); } }, d + 0.4);
    }
    // Forage: berries, mushrooms and herbs, picked by hand
    for (const f of near.flatMap((b) => b.forage)) {
      if (f.bareUntil > this.elapsed) continue;
      const d = Math.hypot(f.x - p.x, f.z - p.z);
      if (d < 2.2 && Math.abs(f.y - p.y) < 2) consider({ kind: 'forage', label: `Pick ${ITEMS[f.kind]?.name.toLowerCase() ?? f.kind}`, pos: new THREE.Vector3(f.x, f.y + 0.4, f.z), forage: f }, d);
    }
    if (!this.player.swimming && this.hasTool('fishing') && !this.action) {
      if (this.elapsed - this.openWater.at > 0.3) this.openWater = { at: this.elapsed, spot: this.findOpenWater() };
      const w = this.openWater.spot;
      if (w) consider({ kind: 'fish', label: 'Fish here', pos: new THREE.Vector3(w.x, w.y, w.z), spot: w, sub: WATER_NAME[this.waterKind(w.x, w.y, w.z)] }, 4.5);
    }
    if (!this.player.swimming) {
      for (const f of near.flatMap((b) => b.fish)) {
        const d = Math.hypot(f.x - p.x, f.z - p.z);
        if (d < 5.2 && Math.abs(f.y - p.y) < 3.5) {
          consider({ kind: 'fish', label: f.water === 'eelpool' ? 'Fish the still pool' : 'Fish here', pos: new THREE.Vector3(f.x, f.y, f.z), spot: f, warn: !this.hasTool('fishing') ? 'Needs a fishing rod' : '', sub: f.water === 'spill' ? 'The Spill' : f.water === 'eelpool' ? '' : f.water === 'sea' ? 'Open water' : f.water === 'highland' ? 'Mountain tarn' : f.water === 'lake' ? 'Still water' : 'The Wend' }, d + 0.8);
        }
      }
    }
    for (const it of this.world.structures.interactables) {
      const pos = new THREE.Vector3(it.x, it.y, it.z);
      const d = Math.hypot(it.x - p.x, it.z - p.z);
      if (d < it.radius && Math.abs(it.y - p.y - 1) < 2.5) {
        let label = it.label;
        if (it.kind === 'bellframe' && this.world.structures.bell.visible) label = 'Ring the bell';
        if (it.kind === 'chest' && this.flag('lanternOpened')) label = 'Look in the tin box';
        consider({ kind: 'thing', label, pos, thing: it }, d);
      }
    }
    const stall = this.festivals.stallNear(p);
    if (stall && this.festivals.fest) consider({ kind: 'act', label: `Talk to the stallholder: ${this.festivals.fest.name} goods and outfits`, pos: new THREE.Vector3(stall.x, stall.y + 1, stall.z), act: () => this.openFestivalStall() }, Math.hypot(stall.x - p.x, stall.z - p.z));
    if (stall && this.festivals.fest?.id === 'harvest') consider({ kind: 'act', label: 'Enter the Harvest Home produce show', pos: new THREE.Vector3(stall.x + 1, stall.y + 1, stall.z), act: () => this.enterShow() }, Math.hypot(stall.x - p.x, stall.z - p.z) + 0.1);
    // The festival's round: a spot near you (game/Seasons.ts)
    for (const c of [...this.seasons.candidates(p), ...this.newYear.candidates(p), ...this.better.candidates(p), ...this.buggies.candidates(p), ...this.golf.candidates(p), ...this.hoopsHere.candidates(p)]) consider({ kind: 'act', label: c.label, pos: c.pos, act: c.use }, Math.hypot(c.pos.x - p.x, c.pos.z - p.z));
    for (const c of [...this.fair.candidates(p), ...this.frost.candidates(p)]) consider({ kind: 'act', label: c.label, pos: c.pos, act: c.use }, Math.hypot(c.pos.x - p.x, c.pos.z - p.z));
    // Somebody riding by: pull them down and take the horse (game/HorseTheft.ts)
    if (!this.horse && !this.dead && this.pillion === null) for (const c of this.horseTheft.candidates(p)) consider({ kind: 'act', label: c.label, sub: c.sub, pos: c.pos, act: c.use, warn: c.warn }, Math.hypot(c.pos.x - p.x, c.pos.z - p.z) + 0.1);
    // (with someone in front of you to talk to, that comes before the crates they're stood behind, unless you're sneaking)
    const facing = !this.sneaking && this.npcs.some((n) => { const x = n.pos.x - p.x, z = n.pos.z - p.z, l = Math.hypot(x, z); return l < 3.6 && Math.abs(n.pos.y - p.y) < 2 && n.shown && (x * face.x + z * face.z) / (l || 1) > 0.7; });
    if (!this.horse) for (const c of this.thief.candidates()) consider({ kind: 'act', label: c.label, sub: c.sub, pos: c.pos, act: c.use, warn: c.warn }, Math.hypot(c.pos.x - p.x, c.pos.z - p.z) + (facing ? 3.6 : 0.2));
    for (const c of this.garden.candidates()) consider({ kind: 'act', label: c.label, sub: c.sub, pos: c.pos, act: c.use, warn: c.warn }, Math.hypot(c.pos.x - p.x, c.pos.z - p.z) - 0.6);
    for (const c of this.farming.candidates(p)) consider({ kind: 'act', label: c.label, pos: c.pos, act: c.use, warn: c.warn }, Math.hypot(c.pos.x - p.x, c.pos.z - p.z) - 0.5);
    // On the post cart: get off whenever you like
    if (this.post.active) { const st = this.post.seat(); consider({ kind: 'act', label: 'Get off the cart', pos: new THREE.Vector3(st.x, st.y + 1.6, st.z), act: () => this.endRide(false) }, 0.05); }
    // The rowing boat: step out of her, climb into her, take her up, or launch her (game/Rowboat.ts)
    {
      const b = this.boat;
      if (b.aboard) {
        const to = b.shore();
        if (to) consider({ kind: 'act', label: 'Step ashore', pos: to.clone().setY(to.y + 0.6), act: () => this.leaveBoat(to) }, 0.1);
      } else {
        const d = b.afloat ? Math.hypot(b.pos.x - p.x, b.pos.z - p.z) : Infinity;
        if (d < 3) {
          consider({ kind: 'act', label: b.hired ? 'Climb into the hired boat' : 'Climb into your boat', pos: b.pos.clone().setY(b.pos.y + 0.8), act: () => this.boardBoat() }, d);
          if (!b.hired) consider({ kind: 'act', label: 'Haul your boat out', pos: b.pos.clone().setY(b.pos.y + 0.5), act: () => { b.stow(); this.hud.system('You haul her out and stow her.'); } }, d + 0.3);
        } else if (this.inv.count('rowboat') > 0 && !this.horse) {
          const at = b.launchSpot(p);
          if (at) consider({ kind: 'act', label: 'Launch your rowing boat', pos: new THREE.Vector3(at.x, at.surf + 0.6, at.z), act: () => { b.launch(at.x, at.z, at.surf, at.yaw, false); this.boardBoat(); } }, 2.5);
        }
      }
    }
    // Your ship: step ashore when she's alongside, take her helm again when she's moored and you're by her
    {
      const sh = this.boarding.active ? null : this.sailing.mine;
      for (const q of this.boarding.prompts(p)) consider({ kind: 'act', label: q.label, sub: q.sub, pos: q.pos, act: q.act }, q.d);
      if (sh && this.sailing.atHelm && sh.sinking < 0) {
        const prey = this.boardable();
        if (prey && !prey.no) consider({ kind: 'act', label: `Throw the grapples at the ${prey.s.npc!.name}`, sub: 'Board her', pos: sh.helm(new THREE.Vector3()).setY(p.y + 1.4), act: () => { const no = this.boarding.begin(sh, prey.s); if (no) { this.hud.system(no); this.sfx('fail'); } } }, 0.01);
        for (const q of this.freight.prompts()) consider({ kind: 'act', label: q.label, sub: q.sub, pos: sh.helm(new THREE.Vector3()).setY(p.y + 1.4), act: q.act }, 0.05);
        const to = this.shipShore();
        if (to) consider({ kind: 'act', label: 'Step ashore', pos: to.clone().setY(to.y + 0.6), act: () => this.leaveHelm(to) }, 0.1);
      } else if (sh && !this.sailing.atHelm && sh.sinking < 0) {
        const d = Math.hypot(sh.pos.x - p.x, sh.pos.z - p.z);
        if (d < sh.hull.len * 0.5 + 5 && p.y > SEA - 1) consider({ kind: 'act', label: `Take the helm of the ${sh.livery.name}`, pos: sh.helm(new THREE.Vector3()).setY(p.y + 1), act: () => this.takeHelm() }, Math.max(0.5, d - sh.hull.len * 0.4));
      }
      // Below, to her cabin, from by the helm (yours, not a hired one: the yard keeps its cabins locked)
      const own = this.myShips()[Number(this.flag('shipOut') ?? -1)];
      if (sh && own && sh.sinking < 0 && p.y > SEA) {
        const hm = sh.helm(new THREE.Vector3()), d = Math.hypot(hm.x - p.x, hm.z - p.z);
        if (d < 3.2) consider({ kind: 'act', label: `Go below to ${CABINS[own.hull].name}`, pos: hm.clone().setY(p.y + 1), act: () => { const berth = BERTHS.slice().sort((a, b) => Math.hypot(a.x - sh.pos.x, a.z - sh.pos.z) - Math.hypot(b.x - sh.pos.x, b.z - sh.pos.z))[0]; this.goBelow(own.hull, this.shoreNear(berth.x, berth.z)); } }, 1.2 + d * 0.3);
      }
    }
    // In her cabin: up the ladder, into the cot, into the sea chest
    {
      const hull = cabinAt(p.x, p.y, p.z);
      if (hull) {
        const fx = cabinFixtures(hull), near = (q: { x: number; z: number }) => Math.hypot(q.x - p.x, q.z - p.z);
        if (near(fx.ladder) < 2.6) consider({ kind: 'act', label: 'Go up on deck', pos: new THREE.Vector3(fx.ladder.x, CABIN_BASE + 1.6, fx.ladder.z), act: () => this.goUp() }, near(fx.ladder) * 0.4);
        if (this.cabinHull() === hull) {
          if (near(fx.cot) < 2.6) consider({ kind: 'act', label: 'Sleep in your cot', pos: new THREE.Vector3(fx.cot.x, CABIN_BASE + 1, fx.cot.z), act: () => this.sleep() }, near(fx.cot) * 0.3);
          if (near(fx.chest) < 2.6) consider({ kind: 'act', label: 'Open your sea chest', sub: 'Your bank, aboard', pos: new THREE.Vector3(fx.chest.x, CABIN_BASE + 1, fx.chest.z), act: () => { this.hud.closeAll(); void this.bank.show('Sea chest', fx.chest.x, fx.chest.z); } }, near(fx.chest) * 0.4);
        }
      }
    }
    // A parcel waiting: collect it at any post box
    if (this.parcel.length) for (const pt of POSTS) {
      const b = postBoxOf(pt), d = Math.hypot(b.x - p.x, b.z - p.z);
      if (d < 2.4) consider({ kind: 'act', label: `Collect your parcel (${this.parcel.reduce((a, x) => a + x.n, 0)})`, pos: new THREE.Vector3(b.x, p.y + 1.4, b.z), act: () => this.openParcel() }, d - 0.2);
    }
    // A pedlar on the road: they stop for you, and open their pack
    for (const c of this.hunting.candidates(p)) consider({ kind: 'act', label: c.label, sub: c.sub, pos: c.pos, act: c.use }, Math.hypot(c.pos.x - p.x, c.pos.z - p.z) - 0.3);
    for (const c of this.projects.candidates(p)) consider({ kind: 'act', label: c.label, sub: c.sub, pos: c.pos, act: () => this.openProject(c.id) }, Math.hypot(c.pos.x - p.x, c.pos.z - p.z));
    const wheel = this.roadHalts.wheelNear(p);
    if (wheel) consider({ kind: 'act', label: 'Mend the wheel', sub: `${WHEEL_LOGS} logs, any wood (you have ${this.roadHalts.logs()})`, pos: wheel.pos, act: () => this.roadHalts.mend(wheel.i) }, Math.hypot(wheel.pos.x - p.x, wheel.pos.z - p.z));
    const verge = this.roadHalts.fireNear(p);
    if (verge) consider({ kind: 'act', label: 'Cook at the fire', sub: 'They won’t mind', pos: verge, act: () => this.openCrafting('hearth', verge) }, Math.hypot(verge.x - p.x, verge.z - p.z));
    for (const pd of this.roadfolk.pedlarsNear(p, 3.4)) consider({ kind: 'act', label: `Trade with ${pd.name}`, sub: pd.title, pos: new THREE.Vector3(pd.pos.x, pd.pos.y + 1, pd.pos.z), act: () => this.openPedlar(pd.id) }, Math.hypot(pd.pos.x - p.x, pd.pos.z - p.z));
    const H = this.homeHere;
    const bed = !H.active && H.bed();
    if (bed && H.inside(p) && Math.abs(bed.y - p.y) < 2) consider({ kind: 'act', label: 'Sleep in your bed', pos: new THREE.Vector3(bed.x, bed.y + 1, bed.z), act: () => this.sleep() }, Math.hypot(bed.x - p.x, bed.z - p.z) * 0.3);
    // Someone else's house: knock, and if they're in the world they're asked to let you in
    if (this.homesBook && !this.home.visiting) for (const [id, h] of this.homesBook) {
      const lt = LOT_BY_ID.get(id), vl = VILLA_BY_ID.get(id);
      const cx = lt ? lt.x0 + 7 : vl ? vl.x0 + vl.w / 2 : COTTAGE.x0 + 4, cz = lt ? lt.z0 + 6 : vl ? vl.z0 + vl.d / 2 : COTTAGE.z0 + 4;
      if (Math.abs(cx - p.x) > 16 || Math.abs(cz - p.z) > 16) continue;
      const at = this.homeDoorOutside(id, h);
      if (!at || id === this.myHomeId()) continue;
      const d = Math.hypot(at.x - p.x, at.z - p.z);
      if (d < 2.4 && Math.abs(at.y - p.y) < 3) consider({ kind: 'act', label: `Knock at ${h.owner}'s door`, pos: new THREE.Vector3(at.x, at.y + 1.4, at.z), act: () => { this.online.homeAsk(h.owner); this.sfx('click'); } }, d);
    }
    // At a gate on the Mirador: a house for sale to buy (the door stands open to look round first), or yours to sell back
    for (const v of VILLAS) {
      if (!v.id || Math.abs(v.x0 - p.x) > 20 || Math.abs(v.z0 - p.z) > 20) continue;
      const g = villaGate(v), d = Math.hypot(g.x - p.x, g.z - p.z);
      if (d > 2.6 || Math.abs(v.base - p.y) > 3) continue;
      const name = this.homeName(v.id);
      if (this.myHomeId() === v.id) consider({ kind: 'act', label: `Sell ${v.name}`, sub: `back for ${this.resaleOf(v).toLocaleString()} marks, or to another player`, pos: new THREE.Vector3(g.x, v.base + 1.4, g.z), act: () => this.sellChoice() }, d + 0.5);
      else if (!this.homesBook?.get(v.id)) consider({ kind: 'act', label: `Buy ${v.name}`, sub: `For sale, ${v.price.toLocaleString()} marks`, pos: new THREE.Vector3(g.x, v.base + 1.4, g.z), act: () => this.buyVilla(v.id!) }, d);
      else consider({ kind: 'act', label: name, sub: `${this.homesBook.get(v.id)!.owner}'s house`, pos: new THREE.Vector3(g.x, v.base + 1.4, g.z), act: () => this.hud.system(`${name}: ${this.homesBook!.get(v.id!)!.owner}'s house. Knock at the door if you'd like to be let in.`) }, d + 0.5);
    }
    // The market pitches: an empty one to take, yours to mind, anyone else's to browse
    for (const pt of PITCHES) {
      const d = Math.hypot(pt.x - p.x, pt.z - p.z);
      if (d > 3) continue;
      const h = this.pitchBook?.get(pt.id), at = new THREE.Vector3(pt.x, p.y + 1.4, pt.z);
      if (this.myPitch === pt.id) consider({ kind: 'act', label: 'Mind your stall', sub: h ? `paid for ${Math.max(0, Math.ceil((h.until - Date.now()) / 864e5))} more days` : undefined, pos: at, act: () => this.pitchClerk(pt.id) }, d);
      else if (h) consider({ kind: 'act', label: `Browse ${h.owner}'s stall`, pos: at, act: () => this.openStall(pt.id, h.owner, false) }, d);
      else consider({ kind: 'act', label: 'An empty pitch', sub: `to let, ${PITCH_RENT} marks a week`, pos: at, act: () => this.pitchClerk(pt.id) }, d + 0.3);
    }
    // Stalls at the lots' gates: put one up at yours and mind it; browse anyone else's
    {
      const pl = readPlot(this.flag('plot')), mineLot = pl ? LOT_BY_ID.get(pl.lot) : undefined;
      if (mineLot) {
        const st = stallAt(mineLot), d = Math.hypot(st.x - p.x, st.z - p.z);
        if (d < 3 && Math.abs(mineLot.base - p.y) < 3) consider(this.flag('stall')
          ? { kind: 'act', label: 'Mind your stall', pos: new THREE.Vector3(st.x, mineLot.base + 1.4, st.z), act: () => this.openStall(mineLot.id, this.save.name, true) }
          : { kind: 'act', label: 'Put up a stall at your gate', pos: new THREE.Vector3(st.x, mineLot.base + 1.4, st.z), act: () => this.stallUp() }, d);
      }
      if (this.homesBook) for (const [id, h] of this.homesBook) {
        if (!h.stall || id === pl?.lot) continue;
        const lt = LOT_BY_ID.get(id);
        if (!lt || Math.abs(lt.x0 + 7 - p.x) > 16 || Math.abs(lt.z0 + 6 - p.z) > 16) continue;
        const st = stallAt(lt), d = Math.hypot(st.x - p.x, st.z - p.z);
        if (d < 3 && Math.abs(lt.base - p.y) < 3) consider({ kind: 'act', label: `Browse ${h.owner}'s stall`, pos: new THREE.Vector3(st.x, lt.base + 1.4, st.z), act: () => this.openStall(id, h.owner, false) }, d);
      }
    }
    // A companion living at your house: talk to them, the way you would anywhere
    { const hg = this.houseGuests.near(p); if (hg) consider({ kind: 'act', label: `Talk to ${compShort(hg.id)}`, pos: hg.pos.clone().setY(hg.pos.y + 2.1), act: () => { const npc = this.npcs.find((n) => n.def.id === 'comp_' + hg.id); if (npc) { npc.pos.copy(hg.pos); this.startDialogue(npc); } } }, 1.6); }
    // The Endless Tower: walk out from where the hall lets you in (the climb ends; your best stands)
    { const ent = this.tower.entry(); if (ent && Math.hypot(ent.x - p.x, ent.z - p.z) < 3) consider({ kind: 'act', label: 'Walk out of the tower', pos: new THREE.Vector3(ent.x, ent.y + 1.6, ent.z), act: () => this.tower.leave('You walk out of the tower.') }, 1.5); }
    // On your own lot: lay blocks and dig them out by hand
    if (!this.lotBuild.active && !this.home.active && this.lotBuild.onLot(p)) consider({ kind: 'act', label: 'Build on your lot', pos: new THREE.Vector3(p.x, p.y + 1, p.z), act: () => { this.hud.closeAll(); this.lotBuild.start(); } }, 2.2);
    // Stations of your own at home: a bench, a range, an anvil, a forge, each works like the town's
    if (!H.active && !H.visiting && H.owned) {
      const h = H.where();
      if (h) for (const [item, x, z, , f] of H.pieces()) {
        const st = HOME_STATIONS[item];
        if (!st) continue;
        const y = h.base + (f ?? 0) * 4, d = Math.hypot(x - p.x, z - p.z);
        if (d < 2.2 && Math.abs(y - p.y) < 2) consider({ kind: 'act', label: st.label, pos: new THREE.Vector3(x, y + 1, z), act: () => this.openCrafting(st.station, { x, y, z }) }, d);
      }
    }
    // Indoors at home: arrange the furniture from anywhere in the house
    if (!H.active && !H.visiting && H.owned && H.inside(p)) consider({ kind: 'act', label: 'Arrange the furniture', pos: new THREE.Vector3(p.x, p.y + 1, p.z), act: () => this.arrangeHome() }, 1.6);
    // Lodging houses: every room's door, and your own room's chest
    for (const L of LODGINGS) {
      if (Math.hypot(L.x - p.x, L.z - p.z) > (L.rooms ? 45 : 20)) continue;
      const t = readTenancy(this.flag('flat'));
      roomsOf(L).forEach((r, i) => {
        const base = r.base, [dx, dz] = r.door;
        const d = Math.hypot(dx + 0.5 - p.x, dz + 0.5 - p.z);
        const mine = t?.house === L.id && t.room === i;
        if (d < 1.8 && Math.abs(p.y - base) < 2) consider({ kind: 'act', label: mine ? `${r.name}: yours (pay rent)` : `${r.name}: rent it (${L.rent} marks a week)`, pos: new THREE.Vector3(dx + 0.5, base + 2.2, dz + 0.5), act: () => this.roomDoor(L.id, i) }, d);
        const [cx, cz] = r.chest;
        const dc = Math.hypot(cx + 0.5 - p.x, cz + 0.5 - p.z);
        if (mine && t.until > Date.now() && dc < 2) consider({ kind: 'act', label: 'Open your chest', pos: new THREE.Vector3(cx + 0.5, base + 1, cz + 0.5), act: () => { this.hud.closeAll(); void this.bank.show(`your chest, ${L.name}`, cx + 0.5, cz + 0.5); } }, dc);
      });
    }
    for (const a of this.animals) {
      if (a.kind !== 'dog' && a.kind !== 'cat') continue;
      const d = Math.hypot(a.pos.x - p.x, a.pos.z - p.z);
      if (d > 2 || Math.abs(a.pos.y - p.y) > 1.5) continue;
      consider({ kind: 'act', label: a.kind === 'dog' ? 'Pet the dog' : 'Stroke the cat', pos: a.pos.clone().add(new THREE.Vector3(0, 0.9, 0)), act: () => {
        a.pet();
        this.petting(a.pos);
        this.sfx(a.kind === 'dog' ? 'bark' : 'purr');
        for (let i = 0; i < 4; i++) this.particles.note(new THREE.Vector3(a.pos.x + (Math.random() - 0.5) * 0.5, a.pos.y + 0.9 + i * 0.1, a.pos.z + (Math.random() - 0.5) * 0.5), '#ff8aa8');
        this.setFlag(`pet:${a.kind}@${Math.round(a.home.x)},${Math.round(a.home.z)}`, true);
      } }, d);
    }
    for (const a of this.books.candidates(p)) consider({ kind: 'act', label: a.label, pos: a.pos, act: a.use }, Math.hypot(a.pos.x - p.x, a.pos.z - p.z));
    for (const a of this.chests.candidates(p)) consider({ kind: 'act', label: a.label, pos: a.pos, act: a.use }, Math.hypot(a.pos.x - p.x, a.pos.z - p.z));
    for (const a of this.calls.candidates(p)) consider({ kind: 'act', label: a.label, pos: a.pos, act: a.use }, Math.hypot(a.pos.x - p.x, a.pos.z - p.z));
    for (const a of this.justice.candidates(p)) consider({ kind: 'act', label: a.label, pos: a.pos, act: a.use }, Math.hypot(a.pos.x - p.x, a.pos.z - p.z));
    for (const a of this.prisonCart.candidates(p)) consider({ kind: 'act', label: a.label, pos: a.pos, act: a.use }, Math.hypot(a.pos.x - p.x, a.pos.z - p.z) * 0.5);
    for (const a of this.bouts.candidates(p)) consider({ kind: 'act', label: a.label, pos: a.pos, act: a.use }, 3);
    for (const a of this.war.candidates(p)) consider({ kind: 'act', label: a.label, pos: a.pos, act: a.use }, Math.hypot(a.pos.x - p.x, a.pos.z - p.z) * 0.6);
    for (const a of this.activities.candidates(p)) consider({ kind: 'act', label: a.label, pos: a.pos, act: a.use }, Math.hypot(a.pos.x - p.x, a.pos.z - p.z));
    for (const a of this.dungeons.candidates(p, (id) => this.openFinder(id))) consider({ kind: 'act', label: a.label, pos: a.pos, act: a.use }, Math.hypot(a.pos.x - p.x, a.pos.z - p.z));
    for (const c of this.skyScenes.candidates(p)) consider({ kind: 'act', label: c.label, pos: c.pos, act: c.act }, c.d);
    for (const c of this.expeditions.candidates(p)) consider({ kind: 'act', label: c.label, pos: c.pos, act: c.act }, c.d);
    // A ferry's timetable, on the board at her jetty's landward end
    for (const ship of this.world.ferries) ship.plan.piers.forEach((pl, k) => {
      const d = Math.hypot(pl.from[0] + 0.5 - p.x, pl.from[1] + 0.5 - p.z);
      if (d < 4 && Math.abs((ship.route.stops[k]?.deck ?? SEA) + 1 - p.y) < 3) consider({ kind: 'act', label: `Read ${ship.route.ship}'s timetable`, pos: new THREE.Vector3(pl.from[0] + 0.5, (ship.route.stops[k]?.deck ?? SEA) + 2.4, pl.from[1] + 0.5), act: () => this.readTimetable(ship, k) }, d + 0.5);
    });
    // In your guild's hall: what its wings are for
    {
      const hall = this.myHall(), built = new Set(this.hallView?.built ?? []);
      if (hall && inHall(hall, p.x, p.z)) {
        const at = (q: { x: number; y: number; z: number }, r: number) => { const d = Math.hypot(q.x - p.x, q.z - p.z); return d < r && Math.abs(q.y - p.y) < 2.5 ? d : -1; };
        const t = hallTable(hall), c = hallCounter(hall), m = hallMaps(hall);
        let d = at(t, 3.6);
        if (built.has('table') && d >= 0) consider({ kind: 'act', label: 'Sit down to supper in hall', pos: new THREE.Vector3(t.x, t.y + 1, t.z), act: () => this.hallSupper() }, d);
        if (built.has('forge')) for (const ws of forgeStations(hall)) { d = at(ws, 2.2); if (d >= 0) consider({ kind: 'act', label: ws.label, pos: new THREE.Vector3(ws.x, ws.y + 0.6, ws.z), act: () => this.openCrafting(ws.station, ws) }, d); }
        d = at(c, 2.6);
        if (built.has('counting') && d >= 0) consider({ kind: 'act', label: 'The counting room: your bank and the guild vault', pos: new THREE.Vector3(c.x, c.y + 1, c.z), act: () => { this.hud.closeAll(); void this.bank.show('The counting room', c.x, c.z); } }, d);
        d = at(m, 2.6);
        if (built.has('maproom') && d >= 0) consider({ kind: 'act', label: 'The map room: the Charter Post at half fare', pos: new THREE.Vector3(m.x, m.y + 1, m.z), act: () => { this.openTravel('aldermere'); this.hallFare = true; this.hud.refresh('travel'); } }, d);
      }
    }
    // A town smithy's stations
    for (const ws of this.worldStations) {
      const d = Math.hypot(ws.x - p.x, ws.z - p.z);
      if (d > 2.4 || Math.abs(ws.y - p.y) > 2.5) continue;
      consider({ kind: 'act', label: ws.station === 'furnace' ? 'Use the furnace' : ws.station === 'anvil' ? 'Use the anvil' : ws.station === 'bench' ? "Work at the joiner's bench" : 'Cook at the fire', pos: new THREE.Vector3(ws.x, ws.y + 0.4, ws.z), act: () => this.openCrafting(ws.station, ws) }, d);
    }
    for (const wt of WORLD_THINGS) {
      const d = Math.hypot(wt.x - p.x, wt.z - p.z);
      if (d > wt.radius || (wt.when && !wt.when(this))) continue;
      const y = this.thingGround(wt, p.y);
      if (y === null || Math.abs(y - p.y) > 2.5) continue;
      consider({ kind: 'wthing', label: wt.label, pos: new THREE.Vector3(wt.x, y + 1, wt.z), wthing: wt }, d);
    }
    return best;
  }

  private interact(c: Candidate): void {
    this.dismount();
    if (c.warn) { this.hud.system(c.warn + '.'); this.sfx('fail'); return; }
    // the hands at work on it (not for talking, nor what has its own: mining, felling, fishing)
    if (c.kind !== 'npc' && c.kind !== 'ore' && c.kind !== 'tree' && c.kind !== 'fish') {
      const st = c.kind === 'forage' ? 'gather' : Game.animFor(c.label);
      if (st) { this.doAnim = { st, left: st === 'dig' ? 1.8 : st === 'read' ? 1.6 : 1.1 }; this.player.faceTowards(c.pos.x, c.pos.z); }
    }
    switch (c.kind) {
      case 'npc': this.startDialogue(c.npc!); break;
      case 'ore': this.startGather({ kind: 'mine', ore: c.ore, tool: this.inv.bestTool('mining', this.level('mining'))! }); break;
      case 'tree': this.startGather({ kind: 'chop', tree: c.tree, tool: this.inv.bestTool('woodcutting', this.level('woodcutting'))! }); break;
      case 'fish': this.startGather({ kind: 'fish', spot: c.spot, tool: this.fishingRod()! }); break;
      case 'forage': {
        // A handful, and the bush is bare for ten minutes
        // (and after rain, half as much again: mushrooms twice over)
        const f = c.forage!, n = (1 + (Math.random() < 0.35 ? 1 : 0)) + (this.rained ? (f.kind === 'chanterelles' ? 2 : Math.random() < 0.5 ? 1 : 0) : 0);
        if (!this.give(f.kind, n)) { this.hud.system('Your pack is full.'); this.sfx('fail'); break; }
        f.bareUntil = this.elapsed + 600;
        this.bump('forage', n);
        this.addXp('cooking', 14);
        this.sfx('pickup');
        this.particles.leaves(tmpV.set(f.x, f.y + 0.4, f.z), f.kind === 'chanterelles' ? '#d89028' : '#4a7a32', 6);
        this.player.faceTowards(f.x, f.z);
        this.persist();
        break;
      }
      case 'thing': this.useThing(c.thing!); break;
      case 'act': c.act!(); this.hud.refresh(); this.persist(); break;
      case 'wthing': {
        const wt = c.wthing!;
        if (wt.read) this.read(wt.read);
        else { wt.use?.(this); this.hud.setTracker(this.questEntries()); this.hud.refresh(); this.persist(); }
        break;
      }
    }
  }

  /** True for conversations that belong to the main story: the cast, or anyone a story objective points at. */
  private isStoryScene(id: string): boolean {
    if (STORY_CAST.has(id)) return true;
    for (const [qid, stage] of Object.entries(this.save.quests)) {
      const def = QUESTS[qid];
      if (!def?.story || stage === 'done') continue;
      if (def.objectives(this, stage).some((o) => o.marker === id)) return true;
    }
    return false;
  }

  private chapterQueue: { q: string; s: string; t: number }[] = [];
  /** Chapter V: walking up to the cut while Harrowgate's crew is stripping it sets the ground moving. */
  private updateLift(): void {
    const P = this.player.position;
    // (once the crew at the cut have had their scene: content/liftScenes.ts)
    if (this.stage('storyLift') !== 'cut' || this.flag('templeLifted') || !this.flag('scene:n7Cut') || this.cinema?.on || this.mode !== 'play' || Math.hypot(P.x - LIFT.x, P.z - LIFT.z) >= 16) return;
    // (the floor going up is a film, data/cinematics/liftFloor.ts; what it leaves behind is done here, whether it's watched or not)
    this.cinematic('liftFloor', () => {
      if (this.flag('templeLifted')) return;
      this.raiseTemple(2);
      // (and anybody standing on it goes up with it)
      if ((P.x - LIFT.x) ** 2 / (LIFT.r * LIFT.r) + (P.z - LIFT.z) ** 2 / ((LIFT.r - 1) * (LIFT.r - 1)) <= 1.1) P.y += 2.05;
      this.setFlag('templeLifted', true);
      this.rig.addShake(0.5);
      this.hud.banner('The ground lifts', 'Two feet, in four seconds', false);
      this.setStage('storyLift', 'fight');
    });
  }

  /** Raise the temple floor east of the crystal by n blocks, exposing crystal underneath. */
  private raiseTemple(n: number): void {
    const V = this.world.voxels;
    if (!V.isLoaded(LIFT.x, LIFT.z)) return;
    for (let step = 0; step < n; step++) {
      for (let z = LIFT.z - LIFT.r; z <= LIFT.z + LIFT.r; z++) for (let x = LIFT.x - LIFT.r; x <= LIFT.x + LIFT.r; x++) {
        if ((x - LIFT.x) ** 2 / (LIFT.r * LIFT.r) + (z - LIFT.z) ** 2 / ((LIFT.r - 1) * (LIFT.r - 1)) > 1) continue;
        const top = V.topSolid(x, z, LIFT.y + 14);
        for (let y = top; y >= LIFT.y - 4; y--) V.set(x, y + 1, z, V.get(x, y, z));
        V.set(x, LIFT.y - 4, z, B.Crystal);
      }
    }
  }

  /** Ground under a regional world thing, or null while its chunk isn't loaded. */
  /**
   * The floor a thing stands on. Looked for near the player's own height first, so a thing on a
   * keep's steps, under an arch or inside a building isn't taken to be up on the roof above it.
   */
  private thingGround(wt: WorldThing, nearY?: number): number | null {
    if (wt.y !== undefined) return this.world.voxels.isLoaded(wt.x, wt.z) ? wt.y : null;
    if (nearY !== undefined && this.world.voxels.isLoaded(wt.x, wt.z)) {
      const y = this.world.voxels.groundBelow(wt.x, nearY + 2.5, wt.z);
      if (Math.abs(y - nearY) <= 2.5) return y;
    }
    const known = this.thingY.get(wt.id);
    if (known !== undefined) return known;
    if (!this.world.voxels.isLoaded(wt.x, wt.z)) return null;
    // The ground under it, looking down through any canopy.
    let y = this.world.voxels.groundBelow(wt.x, 95, wt.z);
    const leaf = (b: number) => LEAF_BLOCKS.has(b);
    while (y > 1 && leaf(this.world.voxels.get(Math.floor(wt.x), y - 1, Math.floor(wt.z)))) y = this.world.voxels.groundBelow(wt.x, y - 2, wt.z);
    this.thingY.set(wt.id, y);
    return y;
  }

  /** Puts quest creatures into the world while their quest needs them, and takes them away after. */
  private updateQuestSpawns(): void {
    for (const qs of QUEST_SPAWNS) {
      const live = this.questSpawned.get(qs.tag);
      const want = qs.when(this);
      const loaded = qs.at.every(([x, z]) => this.world.voxels.isLoaded(x, z));
      if (live && (!want || !loaded)) {
        // Gone out of range or no longer needed: remove the ones still standing (kills are already counted).
        for (const e of live) { this.scene.remove(e.model.root, e.telegraph); if (this.target === e) this.target = null; }
        const gone = new Set(live);
        this.enemies = this.enemies.filter((e) => !gone.has(e));
        this.questSpawned.delete(qs.tag);
        continue;
      }
      if (!live && want && loaded) {
        const left = Math.max(0, qs.at.length - Number(this.flag('kills:' + qs.tag) ?? 0));
        const list: Enemy[] = [];
        for (const [x, z] of qs.at.slice(0, left)) {
          const e = new Enemy(ENEMIES[qs.type], Math.floor(x), Math.floor(z), this.world.voxels);
          if (qs.y !== undefined) { e.home.y = qs.y; e.pos.copy(e.home); }
          e.questTag = qs.tag;
          list.push(e);
          this.enemies.push(e);
          this.scene.add(e.model.root, e.telegraph);
        }
        this.questSpawned.set(qs.tag, list);
      }
    }
  }

  private useThing(it: Interactable): void {
    switch (it.kind) {
      case 'furnace': this.openCrafting('furnace'); break;
      case 'anvil': this.openCrafting('anvil'); break;
      case 'hearth': this.openCrafting('hearth'); break;
      case 'bellframe':
        if (this.world.structures.bell.visible) {
          this.sfx('bell');
          (this.world.structures.bell.userData as { swing?: number }).swing = 1;
          if (!this.flag('rungBell')) { this.setFlag('rungBell'); setTimeout(() => this.hud.system('From across the water, someone shouts: "About time!"'), 1400); }
        } else this.read('bellframe');
        break;
      case 'chest':
        if (!this.flag('lanternOpened')) {
          if (!this.inv.canAdd('wren_whistle')) { this.hud.system('Your pack is full.'); return; }
          this.setFlag('lanternOpened');
          this.give('wren_whistle');
          this.addMarks(12);
          this.hud.showReadable('A note in the tin box', 'PRIVATE.\nproperty of W. Tolley age 9.\nif your reading this put it BACK', { kind: 'letter' });
        } else this.hud.showReadable('The tin box', 'Empty, apart from a pressed daisy and some crumbs.');
        break;
      default: {
        const board = BOARDS.find((b) => b.interactable === it.kind);
        if (board) this.openBoard(board.id);
        else this.read(it.kind);
      }
    }
  }

  private read(key: string): void {
    const r = READABLES[key];
    if (!r) return;
    const body = typeof r.body === 'function' ? r.body(this) : r.body;
    r.effect?.(this);
    this.hud.showReadable(r.title, body, { kind: kindOf(key, r.title) });
    this.hud.setTracker(this.questEntries());
    if (r.effect) this.persist();
  }

  // =================================================================== Gathering
  private startGather(a: Omit<GatherAction, 't' | 'swings' | 'phase' | 'waitFor'>): void {
    this.cancelActions();
    const act: GatherAction = { ...a, t: 0, swings: 0, phase: 'cast', waitFor: 0 };
    if (a.kind === 'mine' && a.ore) {
      const info = ORE_INFO[a.ore.kind];
      if (this.level('mining') < info.level) { this.hud.system(`You need Mining ${info.level}.`); return; }
    }
    if (a.kind === 'chop' && a.tree) {
      const info = TREE_INFO[a.tree.kind];
      if (this.level('woodcutting') < info.level) { this.hud.system(`You need Woodcutting ${info.level}.`); return; }
    }
    if (!this.inv.freeSlots() && !this.save.inv.some((s) => s && ITEMS[s.id].stack)) { this.hud.system('Your pack is full.'); return; }
    this.action = act;
    this.player.locked = true;
    if (a.kind === 'fish') {
      const pose = gammerPose(), P = this.player.position;
      if (GammerIsle.over(pose, P.x, P.y, P.z, this.player.onGround)) { act.spot = { ...a.spot! }; act.onGammer = toLocal(pose, a.spot!.x, a.spot!.y, a.spot!.z); }
      this.player.faceTowards(a.spot!.x, a.spot!.z);
      this.sfx('castLine');
      this.beginCast(act);
      this.hargrove.cast();
    }
  }

  /** A cast: the kind of water, the bait on the hook (one goes each cast), and the realm's roll for a mythic. */
  private beginCast(a: GatherAction): void {
    const s = a.spot!;
    a.water = s.id >= 0 ? SPOT_WATER[s.water] ?? 'lake' : this.waterKind(s.x, s.y, s.z);
    const b = this.flag('bait') as string | undefined;
    a.bait = b && this.inv.count(b) > 0 ? b : null;
    if (b && !a.bait) { this.setFlag('bait', null); this.hud.system("You're out of bait. Fishing with a bare hook."); }
    if (a.bait) this.take(a.bait, 1);
    a.cast = ++this.castN;
    // The mythics: only in their water, and the realm's roll (offline, the same odds here)
    const eligible = Object.values(MYTHICS).some((m) => (m.waters as readonly string[]).includes(a.water!));
    if (!eligible) this.mythicFor.set(a.cast, null);
    else if (this.online.status === 'online') this.online.fishRoll(a.cast, a.water);
    else {
      const u = () => { const v = new Uint32Array(2); crypto.getRandomValues(v); return (v[0] * 2 ** 21 + (v[1] >>> 11)) / 2 ** 53; };
      this.mythicFor.set(a.cast, a.water === 'cold' && u() < MYTHICS.ice_spice_fish.odds ? 'ice_spice_fish' : (a.water === 'sea' || a.water === 'warmsea') && u() < MYTHICS.megalodon.odds ? 'megalodon' : null);
    }
  }

  private cancelActions(): void {
    if (this.action) {
      this.action = null;
      this.bobber.visible = false;
      this.fishLine.visible = false;
      this.hud.showBite(false);
      this.hud.setReel(null);
    }
    if (this.craftAction) this.craftAction = null;
    this.player.locked = false;
    this.hud.setCast(null);
  }

  private updateGather(dt: number): void {
    const a = this.action;
    if (!a) return;
    a.t += dt;
    const P = this.player;
    if (a.kind === 'mine' || a.kind === 'chop') {
      const target = a.ore ? new THREE.Vector3(a.ore.x + 0.5, a.ore.y + 0.5, a.ore.z + 0.5) : new THREE.Vector3(a.tree!.x + 0.5, a.tree!.y + 1, a.tree!.z + 0.5);
      P.faceTowards(target.x, target.z);
      const tool = ITEMS[a.tool].tool!;
      const skill: SkillId = a.kind === 'mine' ? 'mining' : 'woodcutting';
      const period = 0.9;
      P.model.actionSpeed = 1;
      const swingAt = period * 0.62;
      const prevSwings = a.swings;
      const k = Math.floor((a.t - swingAt) / period) + 1;
      this.hud.setCast(a.kind === 'mine' ? ORE_INFO[a.ore!.kind].name : TREE_INFO[a.tree!.kind].name, ((a.t % period) / period));
      if (k > prevSwings && a.t >= swingAt) {
        a.swings = k;
        const lvl = this.level(skill);
        const req = a.ore ? ORE_INFO[a.ore.kind].level : TREE_INFO[a.tree!.kind].level;
        const hard = HARDNESS[a.ore ? a.ore.kind : a.tree!.kind] ?? 0;
        const chance = THREE.MathUtils.clamp(0.3 + (lvl - req) * 0.04 + (tool.power - 1 - hard) * 0.16, 0.15, 0.92);
        const hitPos = target.clone().lerp(tmpV.copy(P.position).setY(P.position.y + 1), 0.45);
        if (a.kind === 'mine') {
          this.sfx('clink');
          const col = ORE_COLOURS[a.ore!.kind] ?? ['#e4ecf6', '#7f8389'];
          this.particles.debris(hitPos, col, 6, 3);
          this.particles.sparks(hitPos, 4);
          this.rig.addShake(0.04);
        } else {
          this.sfx('chop');
          const own = WOOD_COLOURS[a.tree!.kind as NewWood];
          this.particles.debris(hitPos, own ? own.chip : ['#7a5636', '#c49a64'], 5, 2.5);
          this.particles.leaves(new THREE.Vector3(a.tree!.x + 0.5, a.tree!.y + 4, a.tree!.z + 0.5), own ? own.leaf : a.tree!.kind === 'birch' ? '#8ab848' : a.tree!.kind === 'pine' ? '#2b5e3e' : '#4f8f2c', 3);
        }
        if (Math.random() < chance) this.gatherSuccess(a);
      }
      return;
    }
    // Fishing
    const spot = a.spot!;
    if (a.onGammer) { const w = toWorld(gammerPose(), a.onGammer[0], a.onGammer[1], a.onGammer[2]); spot.x = w[0]; spot.z = w[2]; }
    const rodTip = P.model.heldTip(new THREE.Vector3());
    const bobPos = new THREE.Vector3(spot.x + Math.sin(a.t * 0.7) * 0.15, spot.y - 0.08, spot.z + Math.cos(a.t * 0.5) * 0.15);
    if (a.phase === 'cast') {
      this.hud.setCast(`Casting · ${ITEMS[a.tool]?.name ?? 'rod'}${a.bait ? ' · ' + ITEMS[a.bait]?.name.toLowerCase() : ', bare hook'}`, a.t / 0.7);
      if (a.t > 0.7) {
        a.phase = 'wait';
        a.t = 0;
        const lvl = this.level('fishing');
        a.waitFor = Math.max(1.8, (3 + Math.random() * 5 - lvl * 0.1) * (1 - (ROD_STATS[a.tool]?.bite ?? 0)) * (this.wetOut ? 0.75 : 1)); // (fish rise in the rain)
        this.sfx('splash', 0.5);
        this.particles.ripple(bobPos);
      }
    } else if (a.phase === 'wait') {
      this.hud.setCast('Waiting for a bite…', a.t / a.waitFor);
      bobPos.y += Math.sin(a.t * 3) * 0.02;
      if (a.t > a.waitFor) {
        a.phase = 'bite';
        a.t = 0;
        this.sfx('bite');
        this.particles.splash(bobPos, 8);
        this.hud.showBite(true);
      }
    } else if (a.phase === 'bite') {
      bobPos.y -= 0.18 + Math.sin(a.t * 30) * 0.05;
      // (a steadier rod gives you longer to answer the bite)
      const win = 1.15 + (ROD_STATS[a.tool]?.steady ?? 0.3) * 1.4;
      this.hud.setCast('Pull! (E or click)', 1 - a.t / win, true);
      if (a.t > win) {
        this.hud.showBite(false);
        this.hud.system('It got away.');
        a.phase = 'reel';
        a.t = 0;
      }
    } else if (a.phase === 'fight' && a.fight) {
      const f = a.fight, hold = this.input.held('KeyE') || this.input.held('Space');
      bobPos.y -= 0.25 + Math.sin(a.t * 18) * 0.06 * f.pull;
      // The fish surges now and then; holding reels in (and tightens the line), letting go gives it line
      // (tuned so every fish can be landed with the right rod: a Megalodon parts an ordinary line, a sea rod holds her most times)
      if ((f.surge -= dt) <= 0) f.surge = 0.9 + Math.random() * Math.max(0.6, 2.2 - f.pull);
      if (hold && Math.floor(a.t * 5) !== Math.floor((a.t - dt) * 5)) this.sfx('reelLine', 0.7);
      const surge = f.surge < 0.35 ? f.pull * 0.5 * (1 + f.short * 0.8) : 0;
      f.tension = Math.max(0, Math.min(1.05, f.tension + (hold ? 0.35 + f.pull * 0.2 : -(0.4 + f.pull * 0.35)) * dt + surge * dt));
      const inBand = f.tension >= f.lo && f.tension <= f.hi;
      f.progress = Math.max(0, Math.min(1, f.progress + (inBand ? (0.26 - f.pull * 0.12) : -0.05) * dt));
      this.hud.setCast(null);
      this.hud.setReel({ tension: f.tension, lo: f.lo, hi: f.hi, progress: f.progress, name: typeof f.fish === 'string' ? '???' : TIER_NAME[f.fish.tier] });
      if (Math.random() < dt * 6) this.particles.ripple(bobPos);
      if (f.tension >= 1.04) { this.hud.setReel(null); this.hud.system(f.fish === 'megalodon' ? 'The line goes with a crack like a mast. Something vast turns away under you, and is gone.' : 'Snap. The line goes slack, and so do you.'); this.sfx('pickSnap'); a.fight = undefined; a.phase = 'reel'; a.t = 0; }
      else if (f.progress <= 0) { this.hud.setReel(null); this.hud.system('It throws the hook and is gone.'); a.fight = undefined; a.phase = 'reel'; a.t = 0; }
      else if (f.progress >= 1) { this.hud.setReel(null); this.landFish(f.fish, f.lb); a.fight = undefined; a.phase = 'reel'; a.t = 0; }
    } else if (a.phase === 'reel') {
      this.hud.setCast('Recasting', a.t / 1);
      if (a.t > 1) { a.phase = 'cast'; a.t = 0; this.sfx('castLine'); }
      else if (Math.floor(a.t * 5) !== Math.floor((a.t - dt) * 5)) this.sfx('reelLine', 0.6);
    }
    const show = a.phase !== 'cast' || a.t > 0.45;
    this.bobber.visible = show;
    this.fishLine.visible = show;
    if (show) {
      this.bobber.position.copy(bobPos);
      const pos = this.fishLine.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < 10; i++) {
        const t = i / 9;
        const x = rodTip.x + (bobPos.x - rodTip.x) * t;
        const z = rodTip.z + (bobPos.z - rodTip.z) * t;
        const y = rodTip.y + (bobPos.y - rodTip.y) * t - Math.sin(t * Math.PI) * 0.6;
        pos.setXYZ(i, x, y, z);
      }
      pos.needsUpdate = true;
    }
  }

  /** A fish landed: it goes in the pack (a sea turtle goes free), into the catch book, and the skill. */
  private landFish(fish: FishDef | 'megalodon' | 'ice_spice_fish', lb: number): void {
    this.bump('fish'); if (lb >= 10) this.bump('fishBig');
    this.sfx('catch'); this.particles.splash(this.bobber.position, 22);
    if (fish === 'megalodon') {
      this.give('megalodon_tooth'); this.addMarks(2500); this.addXp('fishing', 20000); this.quake(0.9);
      this.hud.banner('MEGALODON', 'A shark the size of a ship, brought to the boat and let go: one tooth to prove it', true);
      this.logCatch('megalodon', 'Megalodon', 52000); return;
    }
    if (fish === 'ice_spice_fish') {
      this.give('ice_spice_fish'); this.addXp('fishing', 15000);
      this.hud.banner('ICE SPICE FISH', 'One cast in a hundred million', true);
      this.logCatch('ice_spice_fish', 'Spicy Fish', 3.1); return;
    }
    const item = fish.id === 'seaturtle_find' ? 'seaturtle_scale' : fish.id;
    if (!this.inv.canAdd(item)) { this.hud.system('Your pack is full. You let it go.'); return; }
    this.give(item);
    if (Math.random() < this.calls.perk('fisher') && this.inv.canAdd(item)) { this.give(item); this.floatAt(this.player.position, 2.4, 'And another on the line', 'heal'); }
    this.companionTally('fish');
    this.addXp('fishing', fish.xp);
    if (fish.tier !== 'common') this.hud.banner(fish.name, TIER_NAME[fish.tier] + ' · ' + lb + ' lb', true);
    this.logCatch(fish.id, fish.name, lb);
  }
  /** The catch book: how many of each, and the heaviest (flag fishlog). */
  /**
   * The Angling Match (owner 2026-11-12: "fishing tournaments that players can compete in"; server/angling.mjs): every
   * three hours for half an hour, any water, the heaviest fish and the biggest bag. The realm keeps the boards; this
   * sends each fish landed, says when a match is coming and has begun, and shows where you stand.
   */
  private anglBoard: AnglBoard | null = null;
  private anglSaid = '';
  private static readonly ANGL_EVERY = 3 * 3600_000;
  private static readonly ANGL_LEN = 30 * 60_000;
  private anglOn(): boolean { return this.online.status === 'online' && realmNow() % Game.ANGL_EVERY < Game.ANGL_LEN; }
  private anglTick(): void {
    if (this.online.status !== 'online') return;
    const t = realmNow(), into = t % Game.ANGL_EVERY, m = Math.floor(t / Game.ANGL_EVERY);
    const say = (k: string, text: string) => { if (this.anglSaid === k) return; this.anglSaid = k; this.hud.system(text); };
    if (into < Game.ANGL_LEN) say('on' + m, 'The Angling Match has begun: half an hour, any water in the realm. The heaviest fish and the biggest bag take the prizes, and everyone who weighs in is paid for it. Cast a line.');
    else if (Game.ANGL_EVERY - into < 5 * 60_000) say('soon' + m, 'The Angling Match starts in five minutes. Find some water.');
    const b = this.anglBoard;
    if (into < Game.ANGL_LEN && b?.me) this.anglPanel = { kind: 'event', title: 'The Angling Match', goal: `Heaviest: ${b.me.best} lb (${b.me.rankBest ? '#' + b.me.rankBest : '-'}) · Bag: ${b.me.bag.toFixed(1)} lb (${b.me.rankBag ? '#' + b.me.rankBag : '-'})${b.best[0] ? ` · Leads: ${b.best[0].name}, ${b.best[0].lb} lb` : ''}`, progress: into / Game.ANGL_LEN, count: '', time: Math.max(0, Math.round((Game.ANGL_LEN - into) / 1000)) };
    else this.anglPanel = null;
    // (a world event on hand keeps the panel; otherwise the match has it)
    if (!this.actPanel && (this.anglPanel || this.anglShown)) this.hud.setEvent(this.anglPanel);
    this.anglShown = !!this.anglPanel;
  }
  private anglShown = false;
  private anglPanel: EventPanel | null = null;
  private actPanel: EventPanel | null = null;
  private boardPanel: EventPanel | null = null;
  private anglT = 0;

  private logCatch(id: string, name: string, lb: number): void {
    if (this.anglOn()) this.online.anglCatch(id, name, lb);
    const book = (this.flag('fishlog') as Record<string, [number, number]> | undefined) ?? {};
    const was = book[id];
    book[id] = [(was?.[0] ?? 0) + 1, Math.max(was?.[1] ?? 0, lb)];
    this.setFlag('fishlog', { ...book });
    if (!was) this.hud.system(name + ': ' + lb + ' lb. A new one for your catch book (' + Object.keys(book).length + ' kinds now; /catches to see them).');
    else if (lb > was[1]) this.hud.system(name + ': ' + lb + ' lb, your heaviest yet.');
    else this.hud.system(name + ': ' + lb + ' lb.');
  }

  /** Called by E / click while fishing. */
  private pullLine(): boolean {
    const a = this.action;
    if (!a || a.kind !== 'fish') return false;
    if (a.phase === 'bite') {
      this.hud.showBite(false);
      const lvl = this.level('fishing'), rod = ROD_STATS[a.tool] ?? ROD_STATS.fishing_rod;
      const myth = this.mythicFor.get(a.cast ?? -1) ?? null;
      this.mythicFor.delete(a.cast ?? -1);
      const fish: FishDef | 'megalodon' | 'ice_spice_fish' | null = myth === 'megalodon' || myth === 'ice_spice_fish' ? myth : rollFish(a.water ?? 'lake', lvl, a.bait ? BAIT_OF[a.bait] : null, rod.luck);
      if (!fish) { this.hud.system('Nothing here takes a bare hook. Try some bait.'); a.phase = 'reel'; a.t = 0; return true; }
      // The fight: harder for a rarer, heavier fish; the rod's line and steadiness widen the safe band (and a
      // line too light for the fish takes the strain worse in its runs). Hold E or Space to reel.
      const lb = typeof fish === 'string' ? (fish === 'megalodon' ? 52000 : 3.1) : fishWeight(fish);
      const fight = fish === 'megalodon' ? 1.15 : fish === 'ice_spice_fish' ? 0.9 : TIER_FIGHT[fish.tier] + Math.min(0.2, lb / 900);
      const width = Math.max(0.07, 0.2 + rod.steady * 0.4 - fight * 0.1 - Math.max(0, fight - rod.line) * 0.15);
      a.fight = { fish, lb, tension: 0.35, progress: 0.3, lo: 0.5 - width / 2, hi: 0.5 + width / 2, pull: fight, surge: 0, short: Math.max(0, fight - rod.line) };
      if (fish === 'megalodon') { this.hud.banner('Something enormous', 'The line goes taut as an anchor chain', true); this.quake(0.6); this.sfx('thunder', 0.6); this.particles.splash(this.bobber.position, 40); }
      else if (fish === 'ice_spice_fish') { this.hud.banner('The water goes cold', 'Something bright is on the line', true); this.sfx('bell'); }
      else this.sfx('catch');
      a.phase = 'fight';
      a.t = 0;
      return true;
    }
    if (a.phase === 'fight' || a.phase === 'cast' || a.phase === 'reel') return true;
    if (a.phase === 'wait') {
      this.hud.system('Too early. You reel in and cast again.');
      a.phase = 'reel';
      a.t = 0.4;
      return true;
    }
    return false;
  }

  private gatherSuccess(a: GatherAction): void {
    if (a.kind === 'mine' && a.ore) {
      const info = ORE_INFO[a.ore.kind];
      if (!this.inv.canAdd(info.item)) { this.hud.system('Your pack is full.'); this.cancelActions(); return; }
      this.give(info.item);
      this.gatherExtra(a, info);
      this.addXp('mining', info.xp);
      this.sfx('oreBreak');
      this.particles.debris(new THREE.Vector3(a.ore.x + 0.5, a.ore.y + 0.5, a.ore.z + 0.5), ['#7f8389', '#5d6066'], 14, 4);
      a.ore.depletedUntil = this.elapsed + info.respawn;
      this.world.voxels.set(a.ore.x, a.ore.y, a.ore.z, B.Depleted);
      this.cancelActions();
    } else if (a.kind === 'chop' && a.tree) {
      const info = TREE_INFO[a.tree.kind];
      if (!this.inv.canAdd(info.item)) { this.hud.system('Your pack is full.'); this.cancelActions(); return; }
      this.give(info.item);
      this.gatherExtra(a, info);
      this.addXp('woodcutting', info.xp);
      a.tree.logs--;
      if (a.tree.logs <= 0) {
        this.sfx('treeFall');
        const top = new THREE.Vector3(a.tree.x + 0.5, a.tree.y + 4, a.tree.z + 0.5);
        this.particles.leaves(top, WOOD_COLOURS[a.tree.kind as NewWood]?.leaf ?? (a.tree.kind === 'birch' ? '#8ab848' : a.tree.kind === 'pine' ? '#2b5e3e' : '#4f8f2c'), 30);
        this.particles.debris(top, ['#7a5636', '#5f4128'], 12, 3);
        fellTree(this.world.voxels, a.tree);
        a.tree.depletedUntil = this.elapsed + info.respawn;
        this.cancelActions();
      }
    }
  }

  /** Trollhide: how long since it last mended you. */
  private trollT = 0;
  /** Sky iron: a blow's been dodged, and the next of yours lands harder for it. */
  private dodgedFor = false;
  /** Whether a seam or a tree is one of today's rich ones (data/finds.ts): the same ones for everybody. */
  private rich(n: { x: number; z: number }): boolean { return isRich(n.x, n.z, realmNow()); }
  /**
   * What comes away besides the one: a second for the prospector's knack, one in ten for each step of power the tool has to
   * spare, two more from a rich seam or a fine tree, and now and then something that isn't ore or wood at all (data/finds.ts).
   */
  private gatherExtra(a: GatherAction, info: { item: string; level: number }): void {
    const n = (a.ore ?? a.tree)!, rich = this.rich(n), spare = (ITEMS[a.tool].tool?.power ?? 1) - 1 - (HARDNESS[a.ore ? a.ore.kind : a.tree!.kind] ?? 0) - 2;
    let more = (this.fx.has('prospector') || this.gearSet === 'brightcut') && Math.random() < 0.2 ? 1 : 0;
    if (spare > 0 && Math.random() < Math.min(0.5, spare * 0.1)) more++;
    if (Math.random() < this.linePassive('pw_struck')) more++;
    // (a seam's worked out in one go, so its riches come at once; a tree gives a log at a time, and so does a fine one)
    if (rich) more += a.ore ? RICH_EXTRA : Math.random() < 0.5 ? 1 : 0;
    for (let i = 0; i < more && this.inv.canAdd(info.item); i++) this.give(info.item);
    const find = rollFind(a.kind === 'mine' ? 'mine' : 'chop', info.level, rich, this.gearSet === 'brightcut' ? 0.25 : 0);
    if (!find) return;
    if (!this.inv.canAdd(find.item)) { this.hud.system(`There's something else in there (${ITEMS[find.item].name.toLowerCase()}), but your pack's full.`); return; }
    this.give(find.item, find.n);
    this.hud.system(find.say);
    if (find.rare) {
      this.hud.banner(find.banner, a.kind === 'mine' ? 'Found in the rock' : 'Found in the tree', true);
      this.sfx('discover');
      this.particles.sparks(new THREE.Vector3(n.x + 0.5, n.y + 1, n.z + 0.5), 22, '#ffe6a0');
    }
    this.bump('finds');
  }
  /** The glint on a rich seam and the light in a fine tree, now and then, as far off as you'd see one. */
  private glintAt = 0;
  private glintRich(): void {
    if (this.elapsed < this.glintAt) return;
    this.glintAt = this.elapsed + 0.45;
    const p = this.player.position;
    for (const b of this.world.nodesNear(p.x, p.z)) {
      for (const o of b.ores) if (o.depletedUntil <= this.elapsed && Math.abs(o.x - p.x) < 40 && Math.abs(o.z - p.z) < 40 && this.rich(o)) this.particles.sparks(tmpV2.set(o.x + 0.5, o.y + 0.9, o.z + 0.5), 2, '#fff0b8');
      for (const t of b.trees) if (t.choppable && t.depletedUntil <= this.elapsed && Math.abs(t.x - p.x) < 34 && Math.abs(t.z - p.z) < 34 && this.rich(t)) this.particles.sparks(tmpV2.set(t.x + 0.5 + (Math.random() - 0.5) * 1.6, t.y + 1 + Math.random() * 2.5, t.z + 0.5 + (Math.random() - 0.5) * 1.6), 1, '#fff0b8');
    }
  }

  private respawnNodes(): void {
    const buckets = [...this.world.loadedBuckets()];
    for (const o of buckets.flatMap((b) => b.ores)) {
      if (o.depletedUntil && o.depletedUntil <= this.elapsed) {
        o.depletedUntil = 0;
        this.world.voxels.set(o.x, o.y, o.z, ORE_BLOCK[o.kind]);
      }
    }
    for (const t of buckets.flatMap((b) => b.trees)) {
      if (t.depletedUntil && t.depletedUntil <= this.elapsed) {
        // Don't regrow on top of the player.
        if (Math.hypot(t.x + 0.5 - this.player.position.x, t.z + 0.5 - this.player.position.z) < 4) continue;
        t.depletedUntil = 0;
        t.logs = 2 + Math.floor(Math.random() * 3);
        regrowTree(this.world.voxels, t);
      }
    }
  }

  // =================================================================== Combat
  featApi(): FeatApi {
    const flags = this.save.flags;
    return {
      flag: (k) => flags[k],
      countFlags: (prefix) => Object.keys(flags).filter((k) => k.startsWith(prefix) && flags[k]).length,
      explored: this.save.explored?.length ?? 0,
      owns: (id) => this.inv.count(id) > 0,
      totalLevel: SKILLS.reduce((a, k) => a + this.level(k.id), 0),
      questsDone: Object.values(this.save.quests).filter((v) => v === 'done').length,
    };
  }

  // ---------------------------------------------------------------- Pets (data/petCare.ts)

  private petState(id: string): PetState {
    const v = this.flag('petSt:' + id) as PetState | undefined;
    const st = v && typeof v === 'object' ? { ...freshPet(), ...v } : freshPet();
    // (left more than two days with no care at all, the bond slips back two a day)
    const idle = Math.floor((Date.now() - Math.max(st.fed, st.washed, st.played)) / 86_400_000) - 2;
    if (idle > 0) st.bond = Math.max(0, st.bond - idle * 2);
    return st;
  }
  private savePet(id: string, s: PetState): void {
    this.setFlag('petSt:' + id, s);
    this.dress();
    this.persist();
  }
  /** Whether a pet cosmetic is yours to put on: by the bond (of the pet out now), bought, or earned. */
  private cosOwned(c: PetCosmetic, bond: number): boolean {
    if (c.bond !== undefined) return bond >= c.bond;
    if (c.feat) return !!this.flag('feat:' + c.feat);
    return !!this.flag('petCos:' + c.id);
  }
  petInfo() {
    const id = this.save.look.pet;
    const def = id ? PETS[id] : undefined;
    if (!id || !def) return null;
    const s = this.petState(id), now = Date.now(), sp = spirits(s, now), on = cosOf(s);
    const slot = (k: CosSlot) => PET_COSMETICS.filter((c) => c.slot === k).map((c) => ({ id: c.id, name: c.name, owned: this.cosOwned(c, s.bond), dyed: !!c.dyed, how: c.bond !== undefined ? `at a bond of ${bondTier(c.bond).name}` : c.feat ? `from an achievement` : `${c.price} marks at an adoption centre` }));
    return {
      id, kind: def.kind, breed: def.name, name: s.name ?? def.name, named: !!s.name, bond: s.bond, tier: bondTier(s.bond).name,
      fed: Math.round(need(s.fed, 'fed', now)), washed: Math.round(need(s.washed, 'washed', now)), played: Math.round(need(s.played, 'played', now)),
      spirits: sp, mood: spiritsWord(sp), collarOpen: s.bond >= COLLAR_AT, collar: s.collar,
      neck: on.neck, head: on.head, back: on.back,
      wardrobe: { neck: slot('neck'), head: slot('head'), back: slot('back') },
    };
  }
  petCare(k: 'fed' | 'washed' | 'played' | 'fuss'): void {
    const id = this.save.look.pet;
    if (!id || !PETS[id]) return;
    const s = this.petState(id), now = Date.now(), name = s.name ?? PETS[id].name;
    // A fuss: kneel and stroke it (everyone sees), a little bond, any time
    if (k === 'fuss') {
      this.petting(this.companion?.pos ?? null);
      const day = petDay(now);
      if (s.day !== day) { s.day = day; s.today = 0; }
      if (s.today < DAY_BOND_MAX) { s.bond = Math.min(100, s.bond + 1); s.today += 1; }
      this.savePet(id, s);
      this.hud.system([`${name} leans into your hand and shuts their eyes.`, `${name} rolls over for more.`, `You scratch ${name} behind the ears. ${name} would like that to go on for ever.`][Math.floor(Math.random() * 3)]);
      return;
    }
    if (need(s[k], k, now) >= 90) {
      this.hud.system(k === 'fed' ? `${name} sniffs it and looks at you: not hungry.` : k === 'washed' ? `${name} is as clean as ${name} is going to get.` : `${name} has played enough for now and would like a lie down.`);
      return;
    }
    if (k === 'fed' && !this.take('pet_treats', 1)) { this.hud.system('You have no pet treats. The adoption centres sell them.'); this.sfx('fail'); return; }
    if (k === 'washed' && this.inv.count('pet_brush') < 1) { this.hud.system('You need a grooming brush. The adoption centres sell them.'); this.sfx('fail'); return; }
    s[k] = now;
    const day = petDay(now);
    if (s.day !== day) { s.day = day; s.today = 0; }
    const was = bondTier(s.bond);
    const gain = Math.max(0, Math.min(CARE_BOND[k], DAY_BOND_MAX - s.today));
    s.bond = Math.min(100, s.bond + gain); s.today += gain;
    this.savePet(id, s);
    if (k === 'washed') this.petting(this.companion?.pos ?? null);
    else this.companion?.cheer();
    const kind = PETS[id].kind;
    this.sfx(kind === 'dog' ? 'bark' : kind === 'cat' ? 'purr' : kind === 'duck' ? 'quack' : kind === 'goose' ? 'honk' : kind === 'pig' ? 'oink' : 'pickup');
    this.hud.system(k === 'fed' ? `${name} eats it in one go and looks at your pocket for more.` : k === 'washed' ? `You brush ${name} down. ${name} pretends not to enjoy it and leans into the brush.` : `You play with ${name} till you're both out of breath.`);
    const tier = bondTier(s.bond);
    if (tier.name !== was.name) {
      this.hud.banner(tier.name, `${name} and you`, true);
      const opened = [...(tier.at === COLLAR_AT ? ['a collar'] : []), ...PET_COSMETICS.filter((c) => c.bond === tier.at).map((c) => c.name.toLowerCase())];
      if (opened.length) this.hud.system(`${name} would wear ${opened.join(' and ')} for you now. Talk to ${name} to dress them.`);
    } else if (!gain) this.hud.system(`(${name} has had all the fuss a day can hold. The bond grows again tomorrow.)`);
  }
  petRename(): void {
    const id = this.save.look.pet;
    if (!id || !PETS[id]) return;
    this.hud.askLine(`What will you call your ${PETS[id].name.toLowerCase()}?`, 'Biscuit', 16, (raw) => {
      const n = cleanPetName(filterLanguage(raw));
      if (!n) { this.hud.system('A name of two letters or more, please: letters, spaces, an apostrophe or a hyphen.'); return; }
      const s = this.petState(id); s.name = n; this.savePet(id, s);
      this.companion?.cheer();
      this.hud.system(`${n} it is. ${n} seems to agree.`);
    });
  }
  /** Dress the pet: a collar's colour, or a cosmetic in a slot (null takes it off), with its colour if it takes one. */
  petDress(slot: 'collar' | CosSlot, value: string | null, color?: string): void {
    const id = this.save.look.pet;
    if (!id || !PETS[id]) return;
    const s = this.petState(id);
    if (slot === 'collar') { if (value && s.bond < COLLAR_AT) return; s.collar = value ?? undefined; }
    else {
      const c = value ? COSMETIC_BY_ID[value] : undefined;
      if (value && (!c || c.slot !== slot || !this.cosOwned(c, s.bond))) return;
      s[slot] = value ?? undefined;
      const ck = (slot + 'Col') as 'neckCol' | 'headCol' | 'backCol';
      s[ck] = c?.dyed ? color ?? s[ck] ?? '#a8382c' : undefined;
      if (slot !== 'back') { s.wear = undefined; s.wearColor = undefined; }
    }
    this.savePet(id, s);
  }
  /**
   * Kneel and pet an animal (yours, a town dog, another player's): you stoop and stroke it, which everyone sees (the
   * 'petting' pose goes out with your movement), and the animal perks up.
   */
  petting(at: THREE.Vector3 | null): void {
    if (at) this.player.faceTowards(at.x, at.z);
    this.doAnim = { st: 'petting', left: 2.2 };
    this.companion && at && this.companion.pos.distanceTo(at) < 0.5 ? this.companion.cheer() : undefined;
  }

  /** One more of something the achievements count (data/feats.ts: the flags "n:<what>"). */
  bump(k: string, by = 1): void { this.setFlag('n:' + k, Number(this.flag('n:' + k) ?? 0) + by); }
  /** The first time a player does a thing (flag 'ft:' + what): the new player's intro quest reads these (data/content/firstDay.ts). */
  first(k: string): void { if (!this.flag('ft:' + k)) this.setFlag('ft:' + k, 1); }

  // ---------------------------------------------------------------- Trades (data/jobs.ts)

  calls!: Calls;
  /** The trade you follow, if any; taking one up; and being made up a rank in it. Your ranks in the others are kept. */
  trade(): TradeId | null { return this.calls.trade(); }
  takeTrade(id: TradeId): void {
    if (!this.calls.take(id)) return;
    const t = TRADE_BY_ID[id];
    this.hud.system(`Your trade: ${t.name.toLowerCase()} (${t.ranks[this.calls.rank(id)]}). Today’s board is in your journal, under Trade.`);
    this.sfx('quest');
  }
  promote(id: TradeId): void { this.calls.promote(id); const k = this.calls.rank(id) >= 4 ? KEEPSAKE[id] : null; if (k && !this.flag('keep:' + id)) { this.setFlag('keep:' + id, 1); this.give(k, 1); } this.checkFeats(9); }
  tradeGift(id: TradeId) { return this.calls.gift(id); }
  takeTradeGift(id: TradeId): void { this.calls.takeGift(id); }
  callState(id: string) { return this.calls.job(id); }
  callStep(id: string, n: number): void { this.calls.step(id, n); }
  callDone(id: string, how: string): void { this.calls.settle(id, how); }
  /** A tune gets a coin or two in the hat, if you're a bard and there's anybody to hear it, eight times a day. */
  private hat(): void {
    const n = Math.round(this.calls.perk('bard') * 100), P = this.player.position; if (!n || !this.npcs.some((q) => q.shown && q.pos.distanceTo(P) < 12)) return;
    const h = this.flag('hat') as { d: number; n: number } | undefined, d = jobDay(), k = h?.d === d ? h.n : 0; if (k >= 8) return;
    this.setFlag('hat', { d, n: k + 1 }); this.addMarks(n); this.floatAt(P, 2.2, `+${n} marks`, 'heal');
  }
  /** What the journal's Garden page shows. */
  gardenView() {
    const gr = (this.flag('grown') as Record<string, [number, number]> | undefined) ?? {};
    const grown = CROPS.filter((c) => gr[c.id]).map((c) => ({ name: c.name.replace(/^An? /, ''), n: gr[c.id][0], best: gr[c.id][1] }));
    const colours = SPECIES.map((sp) => ({ name: sp.name, of: Object.keys(COLOURS).length, found: (Object.keys(COLOURS) as (keyof typeof COLOURS)[]).filter((k) => gr[flowerId(sp.id, k)]).map((k) => COLOURS[k].name) }));
    const animals = this.garden.herds().map((h) => { const heart = this.garden.heartOf(h); return { name: h.n ?? HERDS[h.k].name, heart, word: heartWord(heart) }; });
    const show = this.showView().map((c) => ({ name: c.name, place: c.place, today: c.today }));
    const n = (k: string) => Number(this.flag('n:' + k) ?? 0);
    const totals: [string, number][] = [['Harvests', n('harvest')], ['Prize grown', n('prize')], ['Colours crossed', n('crossed')], ['Made at home', n('made')], ['Giants', n('giant')], ['Firsts at the show', n('showFirsts')]];
    return { grown, colours, animals, show, totals };
  }
  /** What the journal's Trade page shows. */
  tradeView() { return this.calls.view(); }

  private featT = 2;
  /** Every couple of seconds: anything newly earned pays out and says so. */
  private checkFeats(dt: number): void {
    this.featT -= dt;
    if (this.featT > 0) return;
    this.featT = 2;
    this.calls.tally();
    const api = this.featApi();
    for (const f of FEATS) {
      if (this.flag('feat:' + f.id) || f.have(api) < f.need) continue;
      this.setFlag('feat:' + f.id, Date.now());
      this.chronicle.deed(f.id);
      this.addMarks(f.marks);
      this.hud.banner('Achievement', f.name, true);
      this.hud.system(`Achievement: ${f.name}. ${featPoints(f)} points, ${f.marks} marks, and the title "${f.title}" (wear it from the journal's Achievements page).`);
      if (FEAT_CAPE[f.id]) this.unlockCape(FEAT_CAPE[f.id]);
      // (a dye it unlocks, in the wardrobe and for armour from now on)
      if (f.dye && !this.flag('dye:' + f.dye[0])) { this.setFlag('dye:' + f.dye[0], f.dye[1]); this.hud.system(`Unlocked: the dye ${f.dye[1]}, in Change look and for your armour.`); }
      this.sfx('quest');
      break;
    }
  }

  /** The halters in the pack, the chosen one first. */
  /** Your mount's key as others see it: its halter and the coat and cloth you chose. */
  private mountKeyOf(id: string): string {
    const v = String(this.flag('look:' + id) ?? '');
    const key = v ? mountKey(id, Number(v[0]) || 0, Number(v[1]) || 0, v[2] === 'm' ? true : v[2] === 'f' ? false : maleByDefault(id)) : id;
    // ...and a cart hitched behind her, on its rims (data/content/carts.ts)
    return this.isSteed(id) ? key + cartKey(this.hitched(), this.flag('cartRims') as string | null) : key;
  }
  /** The cart you have hitched, if it's still in your pack. */
  private hitched(): string | undefined {
    const c = this.flag('cart') as string | undefined;
    return c && ITEMS[c]?.cart && this.count(c) > 0 ? c : undefined;
  }
  /** Hitch a cart behind your mount, or unhitch it (using it again). */
  private hitchCart(id: string): void {
    if (this.inCombat()) { this.hud.system('Not while you\'re fighting.'); return; }
    const on = this.hitched() === id;
    this.setFlag('cart', on ? null : id);
    this.sfx('chop', 0.5);
    this.hud.system(on ? `You unhitch the ${ITEMS[id].name.toLowerCase()}. Use it again to hitch it back up.` : `You hitch the ${ITEMS[id].name.toLowerCase()} behind your mount. Your group can ride in the back (E beside it), and its bed holds goods: get down, and load it from beside it.`);
    this.refreshSteed();
  }
  /** Fit a set of Poll Boll's rims: yours for good, on every cart you hitch. */
  private fitRims(i: number, id: string): void {
    const style = ITEMS[id].rims!;
    this.inv.removeAt(i, 1);
    this.setFlag('rimsOwn:' + style, true);
    this.setFlag('cartRims', style);
    this.sfx('quest');
    this.hud.system(`${ITEMS[id].name} on your cart, for good. Poll Boll will change them over for nothing whenever you like.`);
    this.refreshSteed();
  }
  /** What your horse was last drawn as, so a change of cart or rims draws her again. */
  private steedBuilt = '';
  private steedCheck = 0;
  /** Draw your horse again if her cart or its rims have changed: under you, or where she stands. */
  private refreshSteed(): void {
    const mid = this.flag('mount') as string;
    if (!mid || !this.isSteed(mid) || this.stolen || this.lent) return;
    const want = this.mountKeyOf(mid);
    if (want === this.steedBuilt) return;
    this.steedBuilt = want;
    if (this.horse) {
      // in the saddle: get down, draw her again, and straight back up
      this.dismount(true);
      this.redrawParked(mid);
      this.toggleMount(mid);
      return;
    }
    this.redrawParked(mid);
  }
  private redrawParked(mid: string): void {
    const pk = this.parked;
    if (pk && pk.id === mid) {
      const m = this.steedModel(mid);
      m.root.position.copy(pk.model.root.position);
      m.root.rotation.y = pk.model.root.rotation.y;
      this.scene.remove(pk.model.root);
      this.scene.add(m.root);
      pk.model = m;
    }
  }

  private halters(): string[] {
    const own = this.save.inv.filter((st) => st && ITEMS[st.id]?.mount).map((st) => st!.id);
    const pick = this.flag('mount') as string | undefined;
    return pick && own.includes(pick) ? [pick, ...own.filter((x) => x !== pick)] : own;
  }

  /** Call your horse and get up, or get down. */
  private toggleMount(which?: string): void {
    if (this.survival?.active) { this.hud.system('Not from the isle. Row home first: Leave, or the button on your result.'); return; }
    if (this.pillion !== null) { this.leavePillion(); return; }
    if (this.justice.jailed || this.justice.busy) { this.hud.system('Not now.'); return; }
    if (this.horse && !which) { this.dismount(); return; }
    // Near your parked wagon, G drives it on
    const pk = this.parked, nearWagon = pk && pk.model.root.position.distanceTo(this.player.position) < 9 ? pk.id : undefined;
    const id = which ?? nearWagon ?? this.halters()[0];
    if (!id) { this.hud.system('You have no horse. The stables outside Ansbury, Gullmouth and Harrowgate Works sell them, and so does Cai Morgan in Kelderby. The far towns over the necks breed rarer ones.'); return; }
    const P = this.player;
    if (this.dialogue || this.dead || this.mode !== 'play') return;
    if (P.swimming) { this.hud.system('Not in the water.'); return; }
    // Fighting means a hit given or taken lately, or something hostile after you: not a swing at the air
    if (this.inCombat()) { this.hud.system('Not while you\'re fighting.'); return; }
    if (!this.roomForHorse()) { this.hud.system('There\'s no room to ride here.'); return; }
    // Down and hurt: she won't carry you, and can't come to your whistle
    if (this.isSteed(id) && this.horseState(id).downAt) { this.horseSay(id, `${this.horseName(id)} is down and hurt where you left her. Give her a horse tonic (any stable has them), or let her rest.`); return; }
    // A horse of yours not at your shoulder: you whistle, and she comes (wagons still come round at once)
    if (this.isSteed(id) && !(this.parked?.id === id && this.parked.model.root.position.distanceTo(P.position) < 9)) {
      if (this.coming?.id === id) { this.horseSay(id, `${this.horseName(id)} is on her way.`); return; }
      this.whistleHorse(id);
      return;
    }
    this.dismount(true);
    this.cancelActions();
    const m = ITEMS[id].mount!;
    let horse: CreatureModel;
    if (this.parked?.id === id && this.parked.model.root.position.distanceTo(P.position) < 9) {
      // Back up onto the box of the wagon where it stands
      horse = this.parked.model;
      this.parked = null;
      const at = horse.root.position;
      P.teleport(at.x, at.y, at.z);
      P.yaw = horse.root.rotation.y;
    } else {
      // A wagon called from somewhere else comes round with its bed as you left it
      if (this.parked?.id === id) { this.scene.remove(this.parked.model.root); this.parked = null; }
      horse = mountModel(mountOf(this.mountKeyOf(id)) ?? m);
      P.footPosition(horse.root.position);
      horse.root.rotation.y = P.facing;
      this.scene.add(horse.root);
    }
    this.horse = horse;
    P.seat = riderLift(mountOf(this.mountKeyOf(id)) ?? m);
    this.steedBuilt = this.mountKeyOf(id);
    this.setFlag('mount', id);
    this.particles.dust(P.position, 14);
    this.sfx('whistle', 0.6);
    setTimeout(() => { this.audio.mount(ITEMS[id]?.mount?.breed, 'call', 0.7); this.sfx('saddle', 0.8); }, 450);
  }

  /** Up into the saddle of a horse pulled out from under its rider (game/HorseTheft.ts): yours until you get down. */
  private rideStolen(horse: CreatureModel, look: MountLook): void {
    this.dismount(true);
    this.cancelActions();
    const at = horse.root.position, P = this.player;
    P.teleport(at.x, at.y, at.z);
    P.faceTowards(at.x + Math.sin(horse.root.rotation.y) * 4, at.z + Math.cos(horse.root.rotation.y) * 4);
    this.horse = horse;
    this.stolen = { look, key: HorseTheft.keyOf(look) };
    P.seat = riderLift(look);
    this.audio.mount(look.breed, 'call', 0.7);
    this.hud.system('You\'re up and away on a stolen horse. The watch knows the horse as well as your face: get down somewhere out of sight and change your clothes, your hat or your hair (Outfits, in your pack), and they\'ll walk past you.');
  }

  private dismount(quiet = false): void {
    if (!this.horse) return;
    if (this.player.flying && !this.stolen) {
      // Off in mid-air: she goes home on her own, and you go down on yours
      this.sky.bail(); this.scene.remove(this.horse.root); this.horse = null; this.player.seat = 0;
      if (!quiet) this.sfx('saddle', 0.5);
      return;
    }
    if (this.lent) {
      // A hired buggy stays where you get out of it, hissing (game/Buggies.ts)
      const h = this.horse, yaw = h.root.rotation.y, P = this.player.position; this.horse = null; this.lent = null; this.player.seat = 0; this.buggies.leave(h);
      const x = P.x + Math.cos(yaw) * 1.5, z = P.z - Math.sin(yaw) * 1.5; if (!this.player.swimming) this.player.teleport(x, this.world.voxels.groundBelow(x, P.y + 2.5, z), z); if (!quiet) this.sfx('sizzle', 0.3);
      return;
    }
    if (this.stolen) {
      // A stolen horse stays where you leave it, grazing, and goes home after a while
      const h = this.horse, yaw = h.root.rotation.y, P = this.player.position;
      this.horseTheft.leave(h);
      this.horse = null;
      this.stolen = null;
      this.player.seat = 0;
      const x = P.x - Math.cos(yaw) * 1.3, z = P.z + Math.sin(yaw) * 1.3;
      this.player.teleport(x, this.world.voxels.groundBelow(x, P.y + 2.5, z), z);
      if (!quiet) { this.sfx('snort', 0.5); this.hud.system('You leave the horse to find its own way home.'); }
      return;
    }
    const id = this.flag('mount') as string;
    if (ITEMS[id]?.mount?.wagon) {
      // A wagon stays where you leave it; you step down beside the box
      if (this.parked) this.scene.remove(this.parked.model.root);
      this.parked = { id, model: this.horse };
      this.horse.setAnim('idle');
      this.horse = null;
      this.player.seat = 0;
      const P = this.player.position, yaw = this.parked.model.root.rotation.y;
      const x = P.x - Math.cos(yaw) * 1.3, z = P.z + Math.sin(yaw) * 1.3;
      this.player.teleport(x, this.world.voxels.groundBelow(x, P.y + 2.5, z), z);
      if (!quiet) { this.audio.mount(ITEMS[id]?.mount?.breed, 'rest', 0.5); this.hud.system('The wagon stands where you left it. Load its bed beside it; G drives it on.'); }
      return;
    }
    // Your own horse stands where you leave her (and grazes), and comes to your whistle (data/horseCare.ts)
    if (this.parked) this.scene.remove(this.parked.model.root);
    this.parked = { id, model: this.horse };
    this.horse.setAnim('idle');
    const yaw = this.horse.root.rotation.y;
    this.horse = null;
    this.player.seat = 0;
    const P = this.player.position, x = P.x - Math.cos(yaw) * 1.3, z = P.z + Math.sin(yaw) * 1.3;
    this.player.teleport(x, this.world.voxels.groundBelow(x, P.y + 2.5, z), z);
    if (!quiet) { this.particles.dust(this.player.position, 8); this.audio.mount(ITEMS[id]?.mount?.breed, 'rest', 0.5); }
  }

  /** Up behind a friend on their two-seat mount: you go where they ride until you jump down (Space or G). */
  private takePillion(id: number, name: string): void {
    if (this.dead || this.dialogue || this.elapsed - this.lastCombat < 5) { this.hud.system('Not while you\'re fighting.'); return; }
    this.dismount(true);
    this.cancelActions();
    this.pillion = id;
    this.hud.system(`You climb up behind ${name}. Jump, or press G, to get down.`);
    this.sfx('pickup', 0.5);
  }

  /** Kneel at an altar: the talent screen opens, where unlearning and builds can be done here. */
  private pray(): void {
    this.cancelActions();
    this.emote = { id: 'kneel', left: 4 } as typeof this.emote;
    this.hud.show('talents');
    this.hud.system('You kneel at the altar. Here you can unlearn your talents, skills and morphs, or change to a saved build.');
    this.sfx('bell', 0.4);
    // Two in a group, side by side at the altar, neither pledged: the Pledge is offered
    const other = this.social.onlyOther();
    if (other && !this.spouse()) this.hud.ask(`Ask ${other} to take the Pledge with you, here at the altar?`, () => this.pledgeWith(other), () => {}, 30);
  }

  // ---- The Pledge (owner 2026-11-07: "marriage at the chapels and churches, as in ESO"). Two people at any chapel's
  // altar, both willing, each asked in turn: each gets a pledge ring, and the two of them earn a tenth more
  // experience when they're out together in a group. Either may part, at any time, anywhere.
  spouse(): string { const v = this.flag('spouse'); return typeof v === 'string' ? v : ''; }
  pledgeWith(name: string): void {
    if (this.online.status !== 'online') { this.hud.system('The Pledge is taken with another player: you need to be in the world with them.'); return; }
    if (this.spouse()) { this.hud.system(`You have taken the Pledge with ${this.spouse()} already. Part first (/part) if that has changed.`); return; }
    if (!this.atTemple()) { this.hud.system('The Pledge is taken at an altar: any chapel, the Glass Kirk, or the Hall of the Two Stones. Stand there together.'); return; }
    this.online.pledgeAsk(name);
  }
  private onPledged(withName: string): void {
    if (this.spouse()) return;
    this.setFlag('spouse', withName);
    this.setFlag('spouse_since', Date.now());
    this.give('pledge_ring', 1);
    this.emote = { id: 'kneel', left: 3 } as typeof this.emote;
    this.hud.banner('The Pledge', `You and ${withName}`);
    this.hud.system(`You and ${withName} have taken the Pledge. Each of you has a ring. While you're out together in a group, you both earn a tenth more experience.`);
    this.sfx('bell', 0.7);
    this.persist();
  }
  private onParted(from: string): void {
    if (this.spouse().toLowerCase() !== from.toLowerCase()) return;
    this.setFlag('spouse', null);
    this.take('pledge_ring', 1);
    this.hud.system(`${from} has parted from you. The Pledge between you is ended.`);
    this.persist();
  }
  part(): void {
    const s = this.spouse();
    if (!s) { this.hud.system('You haven\'t taken the Pledge with anyone.'); return; }
    this.hud.ask(`Part from ${s}? The Pledge between you ends, for both of you.`, () => {
      if (this.online.status === 'online') this.online.pledgePart(s);
      this.setFlag('spouse', null);
      this.take('pledge_ring', 1);
      this.hud.system(`You have parted from ${s}.`);
      this.persist();
    }, () => {}, 30);
  }

  /** Your weapon put away across your back (H), drawn again when you strike. */
  private sheathed = false;
  /** Kneeling by someone who's down, helping them up: who, and how long you've been at it. */
  private reviving: { id: number; name: string; t: number } | null = null;
  /** Your companion (game/Companions.ts). */
  private companions!: Companions;

  // ---- Companions: what their conversations can ask of the game (api.ts)
  compJoin(id: string): void { if (COMPANIONS[id as CompanionId]) { this.companions.join(id as CompanionId); this.persist(); } }
  compDismiss(): void { this.companions.dismiss(); this.persist(); }
  compLeave(id: string): void { this.companions.leave(id as CompanionId); this.persist(); }
  compRapport(id: string, delta: number): void { this.companions.addRapport(id as CompanionId, delta); }
  compActive(): string | null { return this.companions?.active ?? null; }
  /** What's in your pack that could be given: each kind of item once, with how many. */
  private giftables(): { id: string; n: number; tag: GiftTag }[] {
    const seen = new Map<string, { id: string; n: number; tag: GiftTag }>();
    for (const st of this.save.inv) {
      if (!st) continue;
      const tag = giftTag(st.id);
      if (!tag) continue;
      const e = seen.get(st.id);
      if (e) e.n += st.n; else seen.set(st.id, { id: st.id, n: st.n, tag });
    }
    return [...seen.values()];
  }
  compCanGift(): boolean { return this.giftables().length > 0; }
  /**
   * A companion's gear, ESO's and SWTOR's way: a weapon and armour from your pack, which count for them as yours do
   * for you (a weapon's damage on each blow, armour's defence off each hit and its vigour on their health) and show
   * on them, under any outfit you've chosen past their first. Take a piece off and it comes back to your pack.
   */
  compGear(id: string): void {
    const cid = id as CompanionId;
    if (!COMPANIONS[cid] || !this.save.flags[`comp:${cid}:joined`]) return;
    const C = this.companions, gear = C.gearOf(cid), st = C.gearStats(cid), first = compShort(cid);
    const NAME: Record<CompSlot, string> = { weapon: 'Weapon', head: 'Head', shoulders: 'Shoulders', chest: 'Chest', legs: 'Legs', hands: 'Hands', feet: 'Feet' };
    const set = (slot: CompSlot, item: string | null) => {
      const g = { ...C.gearOf(cid) };
      if (item) g[slot] = item; else delete g[slot];
      this.setFlag(`comp:${cid}:gear`, g);
      C.refresh();
      this.persist();
    };
    const slots = COMP_SLOTS.map((slot) => {
      const it = gear[slot] ? ITEMS[gear[slot]!] : undefined;
      return {
        label: NAME[slot], id: it ? gear[slot] : undefined, name: it?.name,
        off: it ? () => { if (this.give(gear[slot]!, 1)) { set(slot, null); this.compGear(id); } else this.hud.system('No room in your pack for it.'); } : undefined,
      };
    });
    const pack: { id: string; name: string; where: string; on: () => void }[] = [];
    const seen = new Set<string>();
    for (const stk of this.save.inv) {
      if (!stk || seen.has(stk.id)) continue;
      const it = ITEMS[stk.id], slot: CompSlot | null = it?.weapon ? 'weapon' : it?.armor ? it.armor.slot as CompSlot : null;
      if (!it || !slot) continue;
      seen.add(stk.id);
      const what = it.weapon ? `Weapon: ${it.weapon.damage} to each blow` : `${NAME[slot]}: ${it.armor!.defense} off each hit${it.armor!.vigor ? `, ${it.armor!.vigor} health` : ''}`;
      pack.push({ id: stk.id, name: it.name, where: what, on: () => {
        if (!this.take(stk.id, 1)) return;
        const old = C.gearOf(cid)[slot];
        if (old && !this.give(old, 1)) this.toParcel(old, 1);
        set(slot, stk.id);
        this.sfx('open');
        this.compGear(id);
      } });
    }
    const L = Math.max(1, this.level('melee'));
    const hit = Math.round(st.hit), def = Math.round(st.defense), vig = Math.round(st.vigor);
    const summary = hit || def || vig
      ? `With the gear you've given ${first}: ${hit} more on each blow, ${def} less from each hit taken${vig ? `, ${vig} more health` : ''}. ${first} fights at your level, ${L}.`
      : `${first} has only their own things. Give them a weapon or armour from your pack and it counts for them as it would for you. ${first} fights at your level, ${L}.`;
    // what the bond adds, as it stands
    const r = C.rapport(cid), b = bondOf(r), gives: string[] = [];
    for (const k of ['friend', 'trusted'] as const) if (r >= (k === 'friend' ? 25 : 45) && BOND_GIVES[k]) gives.push(BOND_GIVES[k]!);
    if (b.id === 'loyal') gives.push(LOYAL_PERK[cid].text);
    const bondNote = ` ${first} is your ${b.name.toLowerCase()}${gives.length ? ': ' + gives.join(' ') : '.'}${b.id !== 'loyal' ? ` As a loyal companion: ${LOYAL_PERK[cid].text.charAt(0).toLowerCase() + LOYAL_PERK[cid].text.slice(1)}` : ''}`;
    // Their mount: one of your horses, or their own (you keep the halter)
    const mine = this.halters().filter((h) => !ITEMS[h]?.mount?.wagon && !/^(boat|wagon)_/.test(h));
    const rides = this.save.flags[`comp:${cid}:steed`] as string | undefined;
    const mounts = [{ id: '', name: `${first}'s own horse` }, ...mine.map((h) => ({ id: h, name: ITEMS[h]?.name ?? h }))].map((m) => ({
      id: m.id, name: m.name, on: (m.id || null) === (rides ?? null), pick: () => { this.companions.setSteed(cid, m.id || null); this.persist(); this.sfx('open'); this.compGear(id); },
    }));
    this.hud.gearWindow(`${COMPANIONS[cid].name}'s gear`, summary + bondNote, slots, pack, () => this.openCompanions(), mounts);
  }
  /**
   * A gift (data/companionGifts.ts): choose it from your pack. One a day counts with them; what they think of a
   * kind of thing is remembered once you've seen it, and shown beside it next time.
   */
  compGift(id: string): void {
    const cid = id as CompanionId;
    if (!COMPANIONS[cid]) return;
    const today = new Date().toDateString(), first = compShort(cid);
    const rows = this.giftables().map((g) => {
      const known = this.save.flags[`comp:${cid}:gift:${g.tag}`] as string | undefined;
      return {
        id: g.id, name: ITEMS[g.id]?.name ?? g.id, n: g.n,
        known: known ? `${first} ${known === 'love' ? 'loves' : known === 'like' ? 'likes' : known === 'dislike' ? 'would rather not have' : 'doesn\'t mind'} ${GIFT_TAG_NAME[g.tag]}` : undefined,
        give: () => this.giveGift(cid, g.id, g.tag, today),
      };
    });
    // (what they love first, then what they like; what they'd rather not have last)
    const rank = (k?: string) => (!k ? 2 : k.includes('loves') ? 0 : k.includes('likes') ? 1 : k.includes('rather') ? 4 : 3);
    rows.sort((a, b) => rank(a.known) - rank(b.known) || a.name.localeCompare(b.name));
    const done = this.save.flags[`comp:${cid}:giftDay`] === today;
    this.hud.giftWindow(COMPANIONS[cid].name, done ? `${first} has had a gift from you today. Anything more can wait until tomorrow.` : `Choose something from your pack. What you learn of ${first}'s tastes is noted beside each thing.`, done ? [] : rows);
  }
  private giveGift(id: CompanionId, item: string, tag: GiftTag, today: string): void {
    const first = compShort(id), where = this.companionAt(id);
    if (this.save.flags[`comp:${id}:giftDay`] === today) { if (where) this.floatAt(where, 2.4, GIFT_TASTES[id].enough, 'chatter'); return; }
    if (!this.take(item, 1)) return;
    const r = reactionTo(id, tag);
    this.setFlag(`comp:${id}:giftDay`, today);
    this.setFlag(`comp:${id}:gift:${tag}`, r.reaction);
    this.companions.addRapport(id, r.rapport);
    if (where) this.floatAt(where, 2.4, r.line, 'chatter');
    this.hud.system(`${first}: "${r.line}"`);
    this.sfx(r.reaction === 'dislike' ? 'close' : 'open');
    this.persist();
  }
  /** Where a companion is standing, to say a line there: beside you, at your house, or where they wait. */
  private companionAt(id: CompanionId): THREE.Vector3 | null {
    if (this.companions.active === id && this.companions.body) return this.companions.body.pos;
    const hg = this.houseGuests.near(this.player.position, 8);
    if (hg?.id === id) return hg.pos;
    return this.npcs.find((n) => n.def.id === 'comp_' + id)?.pos ?? null;
  }

  /**
   * The companions window (U, or Allies on the bar): everyone who has joined you, called to your side from wherever
   * they are, or sent back. Not into a dungeon or the tower (they have their own parties), nor from a cell.
   */
  openCompanions(): void {
    const bondLine = (r: number) => { const b = bondOf(r), n = nextBond(r); return n ? `${b.name}, ${n.at - r} more to ${n.name.toLowerCase()}` : b.name; };
    const busy = this.dead ? 'Not while you\'re down.' : this.dungeons.run || this.tower.run || this.arena.fight ? 'Not from in here. They\'ll be waiting outside.' : this.reckoning.active ? 'Not in the middle of this.' : this.save.flags.jail ? 'The watch won\'t let anyone in to see you.' : null;
    const ids = (Object.keys(COMPANIONS) as CompanionId[]).filter((id) => this.save.flags[`comp:${id}:joined`] && !this.save.flags[`comp:${id}:gone`]);
    const home = !!this.myHome(), canGift = this.compCanGift();
    const rows = ids.map((id) => {
      const c = COMPANIONS[id], h = this.companions.henchmanOf(id), on = this.companions.active === id;
      const house = !!this.save.flags[`comp:${id}:house`];
      // (hurt in the Old Tower's fall, data/content/actSixB.ts: back after the Sixth Camp)
      const hurt = !!this.save.flags[`comp:${id}:hurt`];
      const inStory = !on && this.compInStory(id, 140);
      const job = this.compJob(id), away = job ? (job.left > 0 ? `Away ${JOB_BY_ID[job.t].verb}, ${Math.ceil(job.left / 60000)} min left` : `Back from ${JOB_BY_ID[job.t].verb}`) : null;
      return {
        name: c.name, title: c.title, look: h.look as Appearance, with: on,
        state: hurt ? 'Hurt in the Old Tower’s fall, mending in Callis' : inStory ? 'Here already, in the thick of it' : away ?? (on ? 'With you' : house ? `At ${home ? 'your house' : c.home.place}` : `At ${c.home.place}`), mood: bondLine(this.companions.rapport(id)),
        why: hurt ? 'Mending. They’ll be at the Sixth Camp, and back at your side after it.' : inStory ? 'They’re here already. Talk to them where they are.' : !on && busy ? busy : undefined,
        summon: on || busy || job || hurt || inStory ? undefined : () => this.summonCompanion(id),
        collect: job && job.left <= 0 ? () => this.collectJob(id) : undefined,
        work: job ? undefined : () => this.compWork(id),
        gear: () => this.compGear(id),
        skills: () => this.compSkills(id),
        rank: (() => { const x = compRankOf(this.companions.xp(id)); return x.next ? `Rank ${x.rank}` : `Rank ${x.rank}, the highest`; })(),
        word: (() => { const [n, of] = talksHad(this, id); return on && talkWaiting(this, id) ? 'Would like a word with you' : n ? `${n} of ${of} conversations had on the road` : undefined; })(),
        gift: canGift ? () => this.compGift(id) : undefined,
        house: home && !house && !busy ? () => { this.companions.toHouse(id); this.persist(); this.openCompanions(); } : undefined,
        dismiss: on || house ? () => { if (on) this.compDismiss(); else { this.setFlag(`comp:${id}:house`, null); this.hud.system(`${compShort(id)} goes back to ${c.home.place}.`); this.persist(); } this.openCompanions(); } : undefined,
      };
    });
    const more = (Object.keys(COMPANIONS) as CompanionId[]).some((id) => id !== 'dave' && !this.save.flags[`comp:${id}:joined`]) ? 'Others you meet on the road may walk with you too, if you ask them.' : '';
    // (owner 2026-11-12: "ability to hide them from walking around also": they still live there, just out of sight)
    const anyHome = home && ids.some((id) => this.save.flags[`comp:${id}:house`]);
    const hidden = !!this.save.flags['comp:houseHidden'];
    // (owner 2026-11-12: "have a way to turn them on and off for tending to your stuff": on, they use the place and water the garden; off, they only sit and stand about)
    const resting = !!this.save.flags['comp:houseRest'];
    this.hud.companionWindow(rows, more, anyHome ? [
      { label: hidden ? 'Show them about the house' : 'Hide them about the house', use: () => { this.setFlag('comp:houseHidden', hidden ? null : 1); this.persist(); this.openCompanions(); } },
      { label: resting ? 'Tending your things: off' : 'Tending your things: on', use: () => { this.setFlag('comp:houseRest', resting ? null : 1); this.hud.system(resting ? 'They\'ll see to the house and water the garden.' : 'They\'ll leave your things be and take their ease.'); this.persist(); this.openCompanions(); } },
    ] : undefined);
  }
  // ---------------------------------------------------------------- Companions at work (data/companionWork.ts)
  /** The job a companion is out on: its trade, and how long until they're back (ms; 0 or less: back). */
  compJob(id: CompanionId): { t: Trade; left: number } | null {
    const j = this.save.flags[`comp:${id}:job`] as { t: Trade; t1: number } | undefined;
    return j && JOB_BY_ID[j.t] ? { t: j.t, left: j.t1 - Date.now() } : null;
  }
  /** The trades, each with what they're like at it, how long, and what it brings. */
  compWork(raw: CompanionId | string): void {
    if (!COMPANIONS[raw as CompanionId]) return;
    const id = raw as CompanionId;
    const first = compShort(id);
    const rows = JOBS.map((j) => {
      const apt = aptitudeOf(id, j.id), times = Number(this.save.flags[`comp:${id}:trade:${j.id}`] ?? 0), o = jobOutcome(apt, times);
      const mins = Math.round(j.mins * o.timeMul);
      const brings = j.yields.map(([it, n]) => `${Math.max(1, Math.round(n * o.yieldMul))} ${ITEMS[it]?.name.toLowerCase() ?? it}`).join(', ');
      return { name: `${j.name} · ${APTITUDE_WORD[apt]}${times ? ` · done ${times} time${times > 1 ? 's' : ''}` : ''}`, desc: `${j.blurb} About ${brings}, and sometimes ${ITEMS[j.special[0]]?.name.toLowerCase() ?? j.special[0]}.`, rank: 0, open: true, on: false, status: `${mins} min`, label: 'Send', toggle: () => this.startJob(id, j.id) };
    });
    this.hud.compSkillsWindow(`${COMPANIONS[id].name}: work`, `Send ${first} off to a trade. It takes real time and goes on while you're away; they bring back what an honest stint turns up, and get better at a trade each time. They can't walk with you while they're out.`, rows, () => this.openCompanions());
  }
  startJob(id: CompanionId, t: Trade): void {
    const j = JOB_BY_ID[t];
    if (!j || this.compJob(id)) return;
    if (this.companions.active === id) this.compDismiss();
    const o = jobOutcome(aptitudeOf(id, t), Number(this.save.flags[`comp:${id}:trade:${t}`] ?? 0));
    this.setFlag(`comp:${id}:job`, { t, t1: Date.now() + Math.round(j.mins * o.timeMul) * 60_000 });
    this.setFlag(`comp:${id}:jobSaid`, null);
    this.hud.system(`${compShort(id)} goes off ${j.verb}. Back in about ${Math.round(j.mins * o.timeMul)} minutes.`);
    this.persist();
    this.openCompanions();
  }
  /** What they brought back, into your pack (or the post, if it won't fit). */
  collectJob(id: CompanionId): void {
    const job = this.compJob(id);
    if (!job || job.left > 0) return;
    const times = Number(this.save.flags[`comp:${id}:trade:${job.t}`] ?? 0);
    const haul = jobHaul(JOB_BY_ID[job.t], aptitudeOf(id, job.t), times, Math.random());
    for (const [it, n] of haul) if (!this.give(it, n)) this.toParcel(it, n);
    this.setFlag(`comp:${id}:trade:${job.t}`, times + 1);
    this.setFlag(`comp:${id}:job`, null);
    this.hud.system(`${compShort(id)} brings back ${haul.map(([it, n]) => `${n} ${ITEMS[it]?.name.toLowerCase() ?? it}`).join(', ')}.`);
    this.sfx('open');
    this.persist();
    this.openCompanions();
  }
  /** Now and then: say when someone's back from a job. */
  private compJobsTick(): void {
    for (const id of Object.keys(COMPANIONS) as CompanionId[]) {
      const job = this.compJob(id);
      if (job && job.left <= 0 && !this.save.flags[`comp:${id}:jobSaid`]) {
        this.save.flags[`comp:${id}:jobSaid`] = 1;
        this.hud.system(`${compShort(id)} is back from ${JOB_BY_ID[job.t].verb}. Collect what they brought in Companions (U).`);
      }
    }
  }
  private compJobsClock = 0;
  private compSelfClock = 0;
  /** Someone who walks with you, here already in a part of the story: the same person can't be in two places. */
  private compInStory(id: CompanionId, within: number): boolean {
    const p = this.player.position, full = COMPANIONS[id].name, short = compShort(id);
    return this.npcs.some((n) => n.def.id !== 'comp_' + id && (n.def.name === full || (n.def.name === short && n.def.id.includes(id))) && (!n.def.when || n.def.when(this)) && Math.hypot(n.pos.x - p.x, n.pos.z - p.z) < within);
  }
  /** Your companion steps out while the story has them, and comes back to you after. */
  private compSelfTick(): void {
    if (this.dead || this.dungeons.run || this.tower.run || this.arena.fight || this.reckoning.active || this.bouts.fighting || this.quarrelT?.fighting || this.survival.active) return;
    const on = this.companions.active, wait = this.save.flags['comp:waiting'] as CompanionId | undefined;
    if (on && this.compInStory(on, 140)) {
      this.setFlag('comp:waiting', on); this.companions.dismiss(true);
      this.hud.system(`${compShort(on)} has a part in what’s going on here, and will come back to you afterwards.`); this.persist();
    } else if (wait && (on || !COMPANIONS[wait] || this.save.flags[`comp:${wait}:gone`] || this.save.flags[`comp:${wait}:hurt`] || this.save.flags[`comp:${wait}:house`] || this.compJob(wait))) this.setFlag('comp:waiting', null);
    else if (wait && !this.save.flags.jail && !this.compInStory(wait, 220)) { this.setFlag('comp:waiting', null); this.companions.join(wait); this.hud.system(`${compShort(wait)} is back with you.`); this.persist(); }
  }
  /** A companion's rank and skills (data/companionRanks.ts): what's open, what they carry, and the slots for it. */
  compSkills(raw: CompanionId | string): void {
    if (!COMPANIONS[raw as CompanionId]) return;
    const id = raw as CompanionId;
    const C = this.companions, x = compRankOf(C.xp(id)), first = compShort(id);
    const role = this.companions.henchmanOf(id).role, lo = C.loadout(id), slots = slotsAt(x.rank);
    const note = (x.next ? `Rank ${x.rank}: ${C.xp(id) - x.from} of ${x.next - x.from} to rank ${x.rank + 1}. ` : `Rank ${COMP_MAX_RANK}, as high as it goes. `)
      + `${first} carries ${slots} skill${slots > 1 ? 's' : ''} as a ${role}${passiveAt(x.rank) ? `, and hits and holds ${Math.round(passiveAt(x.rank) * 100)}% better for their rank` : ''}. `
      + 'They learn beside you: foes, quests, bosses. Their strength still meets the land you\'re in.';
    const rows = skillsFor(role).map((sk) => ({
      name: sk.name, desc: sk.desc, rank: sk.rank, open: sk.rank <= x.rank, on: lo.includes(sk.id),
      toggle: sk.rank <= x.rank ? () => { if (!C.toggleSkill(id, sk.id)) this.hud.system(`${first} has no free slot: take a skill out first.`); this.persist(); this.compSkills(id); } : undefined,
    }));
    this.hud.compSkillsWindow(`${COMPANIONS[id].name}`, note, rows, () => this.openCompanions());
  }
  /** The companions living at your house, and not out with you. */
  private atHouse(): CompanionId[] {
    if (!this.myHome()) return [];
    return (Object.keys(COMPANIONS) as CompanionId[]).filter((id) => this.save.flags[`comp:${id}:house`] && this.save.flags[`comp:${id}:joined`] && !this.save.flags[`comp:${id}:gone`] && this.companions.active !== id && !this.compJob(id));
  }
  /** Called to your side: they come in at a run from just out of sight, and say so. */
  private summonCompanion(id: CompanionId): void {
    this.companions.join(id);
    this.persist();
    const b = this.companions.body;
    if (b) {
      this.particles.burst(tmpV.set(b.pos.x, b.pos.y + 1, b.pos.z), '#e8d8a0', 18);
      const lines = COMPANIONS[id].banter.called ?? COMPANIONS[id].banter.idle;
      this.hud.system(`${compShort(id)} comes to your side.`);
      if (lines?.length) this.floatAt(b.pos, 2.4, lines[Math.floor(Math.random() * lines.length)], 'chatter');
    }
    this.sfx('open');
    this.openCompanions();
  }
  playScene(id: string, who: { name: string; title: string; look: Appearance }): void {
    const tree = DIALOGUE[id];
    if (!tree) return;
    this.cancelActions();
    this.hud.closeAll();
    // (a voice with no body: the scene's lines come from it, where you stand)
    const npc = { id, def: { id, name: who.name, title: who.title, look: who.look }, pos: this.player.position.clone(), talking: true } as unknown as Npc;
    this.dialogue = { npc, tree, node: '' };
    this.hud.setCinema(true, true);
    this.enterNode(tree.start(this));
  }
  /** What you've done with each companion beside you, counted (Fisherman Dave's training and his fishing, and any quest like it): 'comp_kills:<id>', 'comp_fish:<id>'. */
  private companionTally(kind: 'kills' | 'fish'): void {
    const c = this.companions?.active;
    if (!c) return;
    const k = 'comp_' + kind + ':' + c;
    this.setFlag(k, Number(this.flag(k) ?? 0) + 1);
    this.hud.setTracker(this.questEntries());
  }
  /**
   * Gammer's eye in first person (data/content/gammer.ts gmEye): you look into it from the Brow, and for a while you see
   * out of it, low on the sea, carried by her head as it rises with her strokes. The eye that faces the nearer shore;
   * what she sees told in a few lines; Escape or E to come back sooner.
   */
  herEye(): void {
    if (this.cine || this.eyeLook || !this.world.gammer) return;
    const p = gammerPose(), fx = Math.cos(p.yaw), fz = -Math.sin(p.yaw);
    // which side the land is: her left and right, sampled out to two hundred blocks (three.js turns +x toward -z)
    const landOn = (side: number) => { let h = 0; for (const r of [60, 120, 200]) h += Math.max(0, heightAt(Math.floor(p.x - fz * side * r), Math.floor(p.z + fx * side * r)) - SEA); return h; };
    const side = landOn(1) >= landOn(-1) ? 1 : -1;
    const night = this.world.sky.night > 0.5, call = GAMMER_CALLS[p.calling ?? p.next]?.name ?? 'the next harbour';
    const lines: [number, string][] = [
      [1.2, night ? 'Black water an arm\'s length below, with the stars lying on it. Everything is slow from here.' : 'Grey water an arm\'s length below, and the light lying flat across it. Everything is slow from here.'],
      [7.5, p.calling !== null ? `${call} lies off her flank: the quay, the boats drawn up, people on the steps. A child waves. She was coming here before there was a quay.`
        : `${call} is ahead, too far off to see. She knows the way by the water, not the land.`],
      [14, 'Weed streams past below her. A shoal turns all at once, silver, and is gone.'],
      [20, 'Someone is scrubbing at her eyelid with a stiff brush. She lets them.'],
    ];
    this.eyeLook = { t: 0, side, lines, next: 0 };
    this.player.locked = true;
    this.hud.setHudHidden(true);
    this.sfx('splash', 0.3);
  }
  private updateEye(dt: number): void {
    const e = this.eyeLook;
    if (!e) return;
    e.t += dt;
    if (this.world.gammer.eyeView(e.side, tmpV, tmpV2)) { this.camera.position.copy(tmpV); this.camera.lookAt(tmpV2); }
    if (e.next < e.lines.length && e.t >= e.lines[e.next][0]) this.hud.caption(e.lines[e.next++][1]);
    const DUR = 26;
    if (e.t >= DUR || this.input.pressedOnce('Escape') || (e.t > 1 && this.input.pressedOnce('KeyE'))) {
      this.eyeLook = null;
      this.player.locked = false;
      this.hud.setHudHidden(false);
      this.hud.caption(null);
      this.hud.system('The eye shuts, slowly, and you are standing on the Brow again.');
    }
  }
  playersNear(x: number, z: number, r: number): number {
    let n = 0;
    for (const o of this.online.remotes.values()) if (Math.hypot(o.model.root.position.x - x, o.model.root.position.z - z) < r) n++;
    return n;
  }
  compNear(x: number, z: number, r: number): boolean { return Math.hypot(this.player.position.x - x, this.player.position.z - z) < r; }
  compHour(): number { return this.world.sky.hour; }
  compOutfit(id: string, outfit: string): void { this.setFlag(`comp:${id}:outfit`, outfit); this.companions.refresh(); this.persist(); }
  compRole(id: string, role: string): void { if (COMPANIONS[id as CompanionId]?.roles.includes(role as CompanionRole)) { this.setFlag(`comp:${id}:role`, role); this.companions.refresh(); this.persist(); } }
  compStory(id: string, part: number): void {
    const c = COMPANIONS[id as CompanionId];
    if (!c) return;
    const names: Record<string, string[]> = { wenna: ['', '', 'Six Barrels', 'The Gate Book'], ottilie: ['', '', 'The Thirtieth Name', 'A True Measure'], tam: ['', '', 'The Kittiwake\'s Man', 'Clean Hands'] };
    this.hud.banner(names[id]?.[part] ?? c.name, `${c.name} · their story, part ${part === 2 ? 'two' : 'three'}`, true);
    this.sfx('quest');
    this.persist();
  }
  /** Talk to the companion beside you: their conversation, the way you'd talk to anyone. */
  private talkToCompanion(id: CompanionId): void {
    const npc = this.npcs.find((n) => n.def.id === 'comp_' + id), body = this.companions.body;
    if (!npc || !body) return;
    npc.pos.copy(body.pos);
    this.startDialogue(npc);
  }
  private startRevive(id: number, name: string): void {
    if (this.dead || this.horse || this.inCombat()) { if (this.inCombat()) this.hud.system('Not while you\'re fighting.'); return; }
    this.cancelActions();
    this.reviving = { id, name, t: 0 };
  }
  /** Each frame while helping: three seconds, broken off by moving, a blow, or them getting up or going. */
  private keepReviving(dt: number, moving: boolean): void {
    const rv = this.reviving;
    if (!rv) return;
    const r = this.online.remotes.get(rv.id);
    const p = this.player.position;
    if (!r || r.anim !== 'dead' || moving || this.dead || this.horse || this.elapsed - this.lastCombat < 0.3 || Math.hypot(r.model.root.position.x - p.x, r.model.root.position.z - p.z) > 3.2) {
      this.reviving = null; this.hud.setCast(null); return;
    }
    // Face them while you work
    this.player.yaw = Math.atan2(r.model.root.position.x - p.x, r.model.root.position.z - p.z);
    rv.t += dt;
    this.hud.setCast(`Helping ${rv.name} up`, rv.t / 3);
    if (rv.t >= 3) {
      this.online.revive(rv.id);
      this.companions.event('revive');
      this.hud.system(`You help ${rv.name} to their feet.`);
      this.reviving = null; this.hud.setCast(null);
    }
  }

  /** Sit on a seat: held there until you move or jump (the same way a pillion rider is). */
  private sitDown(at: { x: number; y: number; z: number; yaw: number; h: number }): void {
    if (this.horse || this.dead || this.inCombat()) return;
    this.cancelActions();
    this.seated = { ...at };
    // (the pose is made for a bench's height: a taller seat lifts you to it)
    this.player.seat = at.h - 0.48;
    this.sfx('seat');
  }
  /** Is the way from you to a point clear (no wall or closed door between), sampled every half block at that height? */
  private clearTo(p: THREE.Vector3, x: number, y: number, z: number): boolean {
    const V = this.world.voxels, d = Math.hypot(x - p.x, z - p.z), n = Math.max(1, Math.ceil(d / 0.4));
    for (let i = 1; i < n; i++) { const t = i / n; if (isSolid(V.get(Math.floor(p.x + (x - p.x) * t), Math.floor(y), Math.floor(p.z + (z - p.z) * t)))) return false; }
    return true;
  }
  private standUp(): void {
    const s = this.seated;
    if (!s) return;
    this.seated = null;
    this.player.seat = 0;
    this.sfx('cloth', 0.8);
    // Up and a step forward, clear of the seat (or, if that's a table or a wall, where you came from)
    const fx = s.x + Math.sin(s.yaw) * 0.85, fz = s.z + Math.cos(s.yaw) * 0.85, V = this.world.voxels;
    const free = (x: number, z: number) => !isSolid(V.get(Math.floor(x), Math.floor(s.y + 0.1), Math.floor(z))) && !isSolid(V.get(Math.floor(x), Math.floor(s.y + 1.1), Math.floor(z)));
    if (free(fx, fz) && this.clearTo(new THREE.Vector3(s.x, s.y, s.z), fx, s.y + 0.9, fz)) this.player.position.set(fx, s.y + 0.05, fz);
    else this.player.position.set(s.x - Math.sin(s.yaw) * 0.85, s.y + 0.05, s.z - Math.cos(s.yaw) * 0.85);
  }

  private leavePillion(): void {
    if (this.pillion === null) return;
    this.pillion = null;
    this.player.seat = 0;
    // Down beside the horse, on the ground
    const P = this.player.position, side = new THREE.Vector3(Math.cos(this.player.yaw), 0, -Math.sin(this.player.yaw)).multiplyScalar(1.2);
    const x = P.x + side.x, z = P.z + side.z;
    this.player.teleport(x, this.world.voxels.groundBelow(x, P.y + 2.5, z), z);
    this.particles.dust(this.player.position, 8);
  }

  /** Your parked wagon's bed: goods kept in it stay with that wagon, wherever it stands. */
  private openWagonBed(): void {
    const pk = this.parked;
    if (!pk) return;
    const cart = this.isSteed(pk.id) ? this.hitched() : undefined;
    if (this.isSteed(pk.id) && !cart) return;
    const bedId = cart ?? pk.id, def = ITEMS[bedId], at = pk.model.root.position, yaw = pk.model.root.rotation.y, key = `wagon:${bedId}`;
    const kinds = cart ? ITEMS[cart].cart!.bed : def.mount!.wagon!.bed;
    this.hud.closeAll();
    void this.bank.show(def.name, at.x - Math.sin(yaw) * 1.3, at.z - Math.cos(yaw) * 1.3, {
      title: `${def.name}: the bed`, kinds, note: cart ? 'What you load stays with this cart, wherever you leave it.' : 'What you load stays with this wagon, wherever you leave it.',
      load: () => ({ ...((this.flag(key) as Record<string, number> | undefined) ?? {}) }),
      save: (items) => this.setFlag(key, items),
    });
  }

  /** Headroom for a rider: nothing solid over the saddle. */
  private roomForHorse(): boolean {
    const p = this.player.position, V = this.world.voxels;
    for (let y = 2; y <= 3; y++) for (const [dx, dz] of [[0, 0], [0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]]) {
      if (isSolid(V.get(Math.floor(p.x + dx), Math.floor(p.y + y), Math.floor(p.z + dz)))) return false;
    }
    return true;
  }

  /** The skill on a key (1: key 2's, 2: the weapon skill, 3-7: the calling's bar), or null. */
  private skillAt(i: number): SkillDef | null {
    return i === 1 ? this.kit.secondSkill : i === 2 ? this.kit.weaponSkill : i >= 3 && i <= 7 ? this.kit.bar[i - 3] ?? null : null;
  }
  /** How far a skill that needs a target reaches (its tune's range), or 0 if it needs none. */
  private skillRange(id: string): number {
    const t = (TUNE as unknown as Record<string, { range?: number; r?: number } | undefined>)[id];
    return typeof t?.range === 'number' ? t.range : 0;
  }
  /** Say why a key did nothing, once in a while rather than every press. */
  private why(text: string): void {
    if (this.elapsed - this.shortAt < 1.2) return;
    this.shortAt = this.elapsed; this.hud.system(text); this.sfx('fail');
  }

  /**
   * The bar (docs/COMBAT.md, stage I). 0 (key 1) attack: auto-attack on or off; 1-7 (keys 2 to 8) the skills, on the
   * global cooldown; 8 the dodge (Q); 9 food (0 or F); 10 the interrupt (9).
   */
  private useAbility(i: number): void {
    if (this.mode !== 'play' || this.dead) return;
    if (i === 10) { this.interruptSkill(); return; }
    if (i < UNLOCK_AT.length && this.level('melee') < UNLOCK_AT[i]) { this.hud.system(`That skill comes at level ${UNLOCK_AT[i]}.`); this.sfx('fail'); return; }
    this.dismount();
    this.hud.pressAbility(i);
    if (i === 0) { this.attackKey(); return; }
    if (i === 8) { this.roll(); return; }
    if (i === 9) { this.eat(); return; }
    if (i === 1 && !this.kit.secondSkill) {
      // (Cleave is on the global cooldown like any other skill)
      const wait = Math.max(this.gcd, this.spell ? this.spell.dur - this.spell.t : 0);
      if (wait > 0) { if (wait <= QUEUE_WINDOW) this.queuedSkill = i; return; }
      if (this.cds.cleave > 0 || this.attack) { if (this.attack && !this.attack.hit) this.queuedSkill = i; return; }
      this.cleave(); this.gcd = this.gcdTotal = GCD; this.engage();
      return;
    }
    if (this.dash) return;
    const sk = this.skillAt(i);
    if (i > 2 && sk && !this.skillUnlocked(sk.id)) { this.hud.system(`${sk.name} isn't unlocked yet: spend a skill point on it in your skills (T).`); this.sfx('fail'); return; }
    // The global cooldown and a cast in progress: a key pressed near their end waits and goes the moment they're done
    if (!sk || !OFF_GCD.has(sk.id)) {
      const wait = Math.max(this.gcd, this.spell ? this.spell.dur - this.spell.t : 0);
      if (wait > 0) { if (wait <= QUEUE_WINDOW) this.queuedSkill = i; return; }
    }
    // Mid-swing: once the blow has landed the follow-through is cut short for the skill; before that, the skill
    // waits for the blow and goes the instant it lands (ESO's weaving)
    if (this.attack) {
      if (!this.attack.hit) { this.queuedSkill = i; return; }
      this.attack = null;
    }
    const cost = this.skillCost(i);
    if (!this.canPay(cost)) { this.why(`Not enough ${cost!.pool} for that.`); return; }
    // (cooling down: the sweep on the key says so; nothing to say in the chat)
    if (sk && (i > 2 ? this.kit.cds[i - 3] > 0 && !this.kit.isLit(sk.id) : i === 2 ? this.kit.wcd > 0 : this.kit.w2cd > 0)) return;
    // A spell with a cast time: you gather it, walking if you like (a jump or a dodge stops it, at no cost); it goes off when the bar fills
    const cast = sk && (i > 2 || i === 1) && !this.kit.quick(sk.id) ? CAST_TIME[sk.id] ?? 0 : 0;
    if (sk && cast) {
      const range = this.skillRange(sk.id);
      if (range && !this.faceTarget(range)) { this.why(`Nothing in reach for ${sk.name}: it reaches ${range} blocks. Tab picks the next foe ahead.`); return; }
      this.cancelActions();
      const dur = cast;
      this.spell = { i, id: sk.id, name: sk.name, t: 0, dur, pushes: 0 };
      this.gcd = this.gcdTotal = Math.max(GCD, dur);
      this.fpSkill = null;
      this.player.model.setState('cast'); this.player.model.stateTime = 0;
      this.sfx('click', 0.25);
      this.engage();
      return;
    }
    this.fireSkill(i);
  }

  /** A skill on the bar goes off now (after its cast, if it has one): paid for, its sound and move, the global cooldown. */
  private fireSkill(i: number, castFor = 0): boolean {
    const sk = this.skillAt(i);
    const cost = this.skillCost(i);
    if (!this.canPay(cost)) { this.why(`Not enough ${cost!.pool} for that.`); return false; }
    this.cancelActions();
    this.fpSkill = sk ? { id: sk.id, name: sk.name, desc: sk.desc, at: this.elapsed, move: null } : null;
    this.firing = sk ? SKILL_SCHOOL[sk.id] ?? null : null;
    const ok = i === 1 ? this.kit.useSecond() : i === 2 ? this.kit.useWeapon() : this.kit.use(i - 3);
    this.firing = null;
    if (!ok) {
      this.fpSkill = null;
      // (said, not swallowed: a key that does nothing should tell you why)
      if (sk) { const range = this.skillRange(sk.id); this.why(range ? `Nothing in reach for ${sk.name}: it reaches ${range} blocks.` : sk.aim ? `${sk.name} can't land there.` : `${sk.name} can't be used just now.`); }
      return false;
    }
    if (castFor > 0 && i > 2) this.kit.shortenCd(i - 3, castFor);
    // The skill's own sound, by its school (data/skillSchools.ts)
    const school = sk ? SKILL_SCHOOL[sk.id] : undefined; if (school) this.audio.skillCast(school);
    if (i > 2 && sk?.id === 'attune') this.hud.setCalling(this.kit.calling, this.kit.bar, this.kit.weaponSkill, this.kit.secondSkill);
    this.first('skill');
    this.cds.strike = Math.max(this.cds.strike, TUNE.skillLock); this.comboWindow = 0;
    if (cost) {
      if (cost.pool === 'stamina') this.energy = Math.max(0, this.energy - cost.n);
      else if (cost.pool === 'health') { const rest = this.kit.payBlood(cost.n / 100); if (rest > 0) this.hp = Math.max(1, this.hp - Math.round(rest * this.maxHp)); }
      else this.magicka = Math.max(0, this.magicka - cost.n);
    }
    if (sk && !OFF_GCD.has(sk.id) && !castFor) this.gcd = this.gcdTotal = GCD;
    if (sk) { this.lastSkill = sk.name; this.lastSkillAt = this.elapsed; }
    this.engage();
    return true;
  }

  /** A cast in progress (data/combat.ts CAST_TIME): which key, how far, how long, and the blows that set it back. */
  private spell: { i: number; id: string; name: string; t: number; dur: number; pushes: number } | null = null;
  /** The global cooldown: seconds left, and how long it was when it started (for the sweep on the keys). */
  private gcd = 0;
  private gcdTotal = GCD;
  /** The interrupt's cooldown (key 9). */
  private icd = 0;
  /** The last skill that went off, for the combat log's names on its blows. */
  private lastSkill = '';
  private lastSkillAt = -9;
  /** What the blow being dealt is called in the combat log (the auto-attack sets it), else the last skill's name. */
  private hitLabel: string | null = null;

  /** A cast stopped before it went off: nothing paid, nothing on cooldown, only the global cooldown spent. */
  private breakCast(why: string): void {
    if (!this.spell) return;
    const c = this.spell; this.spell = null;
    this.gcd = Math.min(this.gcd, 0.25);
    this.hud.combatLog(`Your ${c.name} was stopped: ${why}.`, 'miss');
    this.floatAt(this.player.position, 2.4, 'Stopped', 'dodge');
    this.sfx('fail', 0.5);
  }

  /** Each frame: a cast gathers (or stops if you move), and a key waiting on the global cooldown goes when it can. */
  private updateCasting(dt: number): void {
    this.audio.gathering(this.spell ? Math.max(0.02, this.spell.t / this.spell.dur) : 0, this.spell ? SKILL_SCHOOL[this.spell.id] : undefined);
    this.gcd = Math.max(0, this.gcd - dt);
    this.icd = Math.max(0, this.icd - dt);
    this.bashCd = Math.max(0, this.bashCd - dt);
    const c = this.spell;
    if (c) {
      // (you can walk as you cast, slower; a jump, a dodge or a dash stops it. Owner 2026-12-31: "the combat needs to feel fluid")
      const moved = this.input.held('Space') || !!this.dash;
      if (this.dead || this.horse || this.dialogue) { this.spell = null; }
      else if (moved) this.breakCast('you jumped');
      else {
        c.t += dt;
        if (c.t >= c.dur) { this.spell = null; this.fireSkill(c.i, c.dur); }
      }
    }
    if (this.queuedSkill >= 0 && this.gcd <= 0 && !this.spell && !(this.attack && !this.attack.hit)) {
      const q = this.queuedSkill; this.queuedSkill = -1;
      this.useAbility(q);
    }
  }

  /**
   * Key 1: attack. Auto-attack on against your target (one ahead in reach if you have none); pressed again it keeps
   * on (never a toggle that a quick second press turns off). Escape lets the target go and stops it. Off in
   * Settings: a single swing each press.
   */
  private attackKey(): void {
    // (the guard up: a bash, never a swing)
    if (this.guarding) { this.bash(); return; }
    if (this.save.settings.autoAttack === false) { this.strike(); return; }
    const reach = this.attackReach;
    const e = this.target?.alive ? this.target : this.faceTarget(reach);
    // (nothing about: a swing at the air, for the pots and crates)
    if (!e) { this.strike(); return; }
    this.target = e;
    this.autoFoe = e;
    if (!this.attack && this.cds.strike <= 0 && !this.spell) this.strike();
  }

  /** Target a foe and attack it: auto-attack on, and a first blow at once if it's in reach. */
  private attackFoe(e: Enemy): void {
    this.target = e;
    if (this.guarding) { this.bash(); return; }
    if (this.save.settings.autoAttack !== false) this.autoFoe = e;
    const d = Math.hypot(e.pos.x - this.player.position.x, e.pos.z - this.player.position.z);
    if (!this.attack && this.cds.strike <= 0 && !this.spell && d <= this.attackReach) this.strike();
  }
  /** The foe under the first-person crosshair, if any (updateHud). */
  private fpAim: Enemy | null = null;

  /** A blow struck at your target (a skill, a right click) starts the auto-attack on it, as in WoW. */
  private engage(): void {
    if (this.save.settings.autoAttack === false) return;
    const t = this.target;
    if (t && t.alive && t.pos.distanceTo(this.player.position) < 40) this.autoFoe = t;
  }

  private bashCd = 0;
  /** The foe a bash would land on: in front and in reach, one winding up something breakable first, then your target, then the nearest. */
  private bashFoe(): Enemy | null {
    const P = this.player.position;
    let best: Enemy | null = null, score = Infinity;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const dx = e.pos.x - P.x, dz = e.pos.z - P.z, d = Math.hypot(dx, dz);
      if (d > BASH.reach + (e.def.elite || e.isBoss ? 1 : 0) || Math.abs(e.pos.y - P.y) > 2) continue;
      const off = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - this.player.yaw), Math.cos(Math.atan2(dx, dz) - this.player.yaw)));
      if (off > BASH.arc && e !== this.target) continue;
      const s = d - (e.interruptible ? 20 : 0) - (e === this.target ? 5 : 0);
      if (s < score) { score = s; best = e; }
    }
    return best;
  }

  /**
   * The bash (ESO's): attack with the guard up and the shield, the blade's flat or the forearm goes into the foe in
   * front, for stamina, and the guard stays up. A breakable wind-up or cast (the gold rim) is lost, and the foe reels
   * and is exposed for three seconds; a signature blow is too heavy to stop; anything else takes a light knock.
   */
  private bash(): void {
    if (this.mode !== 'play' || this.dead || this.bashCd > 0 || this.player.rolling > 0) return;
    const sh = this.shieldHeld, bashCost = Math.max(8, Math.round(BASH.cost * (1 - (sh?.bash ?? 0) / 2)));
    if (this.energy < bashCost) { this.why('Not enough stamina to bash.'); return; }
    this.bashCd = BASH.every;
    this.energy = Math.max(0, this.energy - bashCost);
    this.lastCombat = this.elapsed;
    this.player.model.bashLeft = BASH_POSE;
    this.fpSkill = { name: 'Bash', desc: '', at: this.elapsed, move: 'guardbash' };
    this.sfx('swing', 0.7);
    const e = this.bashFoe();
    if (!e) return;
    this.player.faceTowards(e.pos.x, e.pos.z);
    if (!this.target?.alive) this.target = e;
    const what = e.casting?.label, heavy = e.state === 'windup' && !e.interruptible;
    const broke = e.interruptNow();
    this.hitLabel = 'Bash';
    this.dealDamage(e, this.swingPower() * BASH.dmg * (1 + (sh?.bash ?? 0)), false, false, null);
    this.hitLabel = null;
    const at = tmpV2.copy(e.pos).setY(e.pos.y + 1.1);
    if (broke) {
      this.floatAt(e.pos, 2.7, 'Interrupted!', 'dodge');
      this.hud.combatLog(`You bash ${e.name}${what && what !== 'Casting' ? `: ${what} is lost` : e.def.attack === 'cast' ? ' out of its spell' : ' out of its blow'}. It reels, exposed for three seconds.`, 'good');
      this.sfx('hitHeavy', 0.9);
      this.rig.addShake(0.14);
      this.particles.sparks(at, 12, '#ffe08a');
    } else {
      if (heavy) { this.floatAt(e.pos, 2.7, 'Too heavy to stop', 'miss'); this.hud.combatLog(`${e.name}'s blow is too heavy to bash aside: get out of its way.`, 'miss'); }
      this.sfx('hit', 0.8);
      this.rig.addShake(0.06);
      this.particles.sparks(at, 5, '#ffc860');
    }
    if (this.rig.firstPerson) this.fp.hit(broke);
  }

  /** The interrupt your calling carries (key 9). */
  private get interruptDef(): Interrupt { return INTERRUPTS[INTERRUPT_OF[this.kit.calling.id] ?? 'melee']; }

  /** Key 9: break what your target is gathering (off the global cooldown). Anywhere else it's a light blow. */
  private interruptSkill(): void {
    if (this.mode !== 'play' || this.dead) return;
    const I = this.interruptDef;
    if (this.level('melee') < INTERRUPT_AT) { this.why(`${I.name} comes at level ${INTERRUPT_AT}.`); return; }
    if (this.icd > 0) return;
    if (!this.canPay(I.cost)) { this.why(`Not enough ${I.cost.pool} for ${I.name}.`); return; }
    const e = this.faceTarget(I.range);
    if (!e) { this.why(`Nothing in reach to interrupt: ${I.name} reaches ${I.range} blocks.`); return; }
    this.dismount();
    this.hud.pressAbility(10);
    this.icd = I.cd;
    if (I.cost.pool === 'stamina') this.energy = Math.max(0, this.energy - I.cost.n); else this.magicka = Math.max(0, this.magicka - I.cost.n);
    const what = e.casting?.label;
    const broke = e.interruptNow();
    this.hitLabel = I.name;
    this.dealDamage(e, this.swingPower() * 0.5, false, false, null);
    this.hitLabel = null;
    this.hud.combatLog(broke ? `You interrupt ${e.name}${what && what !== 'Casting' ? `: ${what} is lost` : ''}. It is exposed for three seconds.` : `${I.name} lands on ${e.name}, but it wasn't gathering anything.`, broke ? 'good' : 'miss');
    const kind = INTERRUPT_OF[this.kit.calling.id] ?? 'melee';
    this.fpSkill = { name: I.name, desc: I.desc, at: this.elapsed, move: kind === 'spell' ? 'cast' : kind === 'bow' ? 'throw' : 'bash' };
    this.player.model.setState(kind === 'bow' ? 'shoot' : kind === 'spell' ? 'cast' : 'attack'); this.player.model.stateTime = 0;
    this.sfx('hitHeavy', broke ? 0.8 : 0.4);
    if (broke) this.rig.addShake(0.12);
    this.engage();
  }

  /**
   * Where a ground-aimed skill lands: the ground under the cursor, or on a touch screen (or with
   * the cursor off the ground) on your target or a little ahead; never further than the skill
   * reaches. You turn to face it.
   */
  private aimPoint(range: number): THREE.Vector3 {
    const P = this.player.position;
    let at: THREE.Vector3 | null = null;
    // (on a controller it falls on your target, if you've one in reach; else where you're looking)
    if (document.body.classList.contains('pad') && this.target?.alive && this.target.pos.distanceTo(P) <= range) at = this.target.pos.clone();
    else if (!document.body.classList.contains('touch')) {
      const ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2((this.input.mouseX / innerWidth) * 2 - 1, -(this.input.mouseY / innerHeight) * 2 + 1), this.camera);
      const o = ray.ray.origin, d = ray.ray.direction;
      const hit = this.world.voxels.raycast(o.x, o.y, o.z, d.x, d.y, d.z, 90);
      // (Underground the camera's line can strike the ceiling, or the ground above it: only a point near your own height counts)
      if (hit && Math.abs(hit.y + 1 - P.y) < 6) at = new THREE.Vector3(hit.x + 0.5, hit.y + 1, hit.z + 0.5);
    }
    if (!at) at = this.target?.alive ? this.target.pos.clone() : P.clone().add(new THREE.Vector3(Math.sin(this.player.yaw), 0, Math.cos(this.player.yaw)).multiplyScalar(range * 0.6));
    const flat = new THREE.Vector3(at.x - P.x, 0, at.z - P.z);
    if (flat.length() > range) { flat.setLength(range); at.set(P.x + flat.x, at.y, P.z + flat.z); }
    at.y = this.world.voxels.groundBelow(at.x, Math.min(Math.max(at.y, P.y) + 3, P.y + 6), at.z);
    if (flat.length() > 0.5) this.player.yaw = Math.atan2(flat.x, flat.z);
    return at;
  }

  /** Spring along a direction (Cinder Step, Quickstep): as far as there's open, level-enough ground. */
  private springAlong(dir: THREE.Vector3, dist: number): boolean {
    const P = this.player.position, d = dir.clone().setY(0).normalize();
    for (let k = dist; k >= 2; k -= 1) {
      const x = P.x + d.x * k, z = P.z + d.z * k;
      const g = this.world.voxels.groundBelow(x, P.y + 2.5, z);
      if (Math.abs(g - P.y) > 2.5 || this.world.voxels.raycast(P.x, P.y + 1, P.z, d.x, 0, d.z, k)) continue;
      this.dash = { fx: P.x, fy: P.y, fz: P.z, tx: x, tz: z, ty: g, t: 0, dur: 0.2 };
      this.sfx('roll');
      return true;
    }
    this.hud.system('No room to spring back.');
    return false;
  }

  /**
   * Whether a training dummy is what you mean (owner 2026-12-31: "players will lock on to target dummies near them and
   * always shoot at them"). It never falls and never moves off, so it's only ever picked for you when you're right by it,
   * looking at it, with nothing alive to fight. Clicking one always works.
   */
  private dummyMeant(e: Enemy): boolean {
    const P = this.player.position, dx = e.pos.x - P.x, dz = e.pos.z - P.z, d = Math.hypot(dx, dz);
    if (d > 9 || Math.abs(e.pos.y - P.y) > 3) return false;
    const off = Math.atan2(-dx, -dz) - this.rig.yaw;
    if (d > 2.5 && Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) > 0.45) return false;
    return !this.enemies.some((o) => o.alive && !o.def.anchored && (o.state === 'chase' || o.state === 'windup' || o.state === 'attack' || o.state === 'recover') && o.pos.distanceTo(P) < 24);
  }
  /** Foes you can see ahead, best first: near, and in front of the camera. */
  private targetOrder(): Enemy[] {
    const P = this.player.position, cy = this.rig.yaw;
    const ahead = new THREE.Vector3(-Math.sin(cy), 0, -Math.cos(cy));
    const score = (e: Enemy) => {
      const dx = e.pos.x - P.x, dz = e.pos.z - P.z, d = Math.hypot(dx, dz);
      const ang = d > 0.5 ? Math.acos(THREE.MathUtils.clamp((dx * ahead.x + dz * ahead.z) / d, -1, 1)) : 0;
      return d * (1 + ang * 0.8) + (e.def.game && !e.atBay ? 40 : 0) + (e.def.anchored ? 80 : 0); // (a deer's never before something with teeth)
    };
    return this.enemies
      .filter((e) => e.alive && e.model.root.visible && e.pos.distanceTo(P) < 32 && (!e.def.anchored || this.dummyMeant(e)))
      .sort((a, b) => score(a) - score(b));
  }

  /** Tab: the next foe in front of you (GW2): nearest and most ahead first, then the next on each press. */
  private cycleTarget(): void {
    const list = this.targetOrder();
    if (!list.length) { this.target = null; return; }
    const i = this.target ? list.indexOf(this.target) : -1;
    this.target = list[(i + 1) % list.length];
    this.sfx('click', 0.4);
  }

  private faceTarget(range: number): Enemy | null {
    let best: Enemy | null = null;
    if (this.target && this.target.alive && this.target.pos.distanceTo(this.player.position) < range + 1.5) best = this.target;
    else {
      // The foe you're looking at first: nearest and most in front of the camera (targetOrder), within reach;
      // failing that, whatever's nearest
      best = this.targetOrder().find((e) => e.pos.distanceTo(this.player.position) < range) ?? null;
      if (!best) {
        let bd = range;
        for (const e of this.enemies) {
          if (!e.alive || e.def.anchored || (e.def.game && !e.atBay)) continue;
          const d = e.pos.distanceTo(this.player.position);
          if (d < bd) { bd = d; best = e; }
        }
      }
    }
    if (best) {
      this.player.faceTowards(best.pos.x, best.pos.z);
      if (!this.target) this.target = best;
    }
    return best;
  }

  /** The shield on your arm (data/shields.ts), if one is worn beside a one-handed weapon that's out. */
  private get shieldHeld(): ShieldStats | null {
    const fam = this.blade?.model?.family, id = this.save.equip.offhand;
    if (!id || this.sheathed || !fam || BOTH_HANDS.has(fam)) return null;
    return shieldStats(ITEMS[id]);
  }
  /**
   * How much of a blocked blow the guard takes off (docs/COMBAT.md): half with nothing on the arm, more with a shield
   * and more again by its kind; a Warden blocks as if with a shield whatever they hold, and better with one.
   */
  private get guardCut(): number {
    const sh = this.shieldHeld, warden = this.kit.calling.id === 'warden';
    const cut = sh ? GUARD.shieldCut + sh.guard + (warden ? 0.05 : 0) : warden ? GUARD.shieldCut : GUARD.cut;
    return Math.min(0.85, cut);
  }
  /** A caster with a staff in hand: key 1 throws their light attack (data/classes.ts LIGHT_ATTACK) instead of swinging. */
  private get staffCaster(): boolean { return this.kit.weapon === 'spellstaff'; }
  /** How far key 1 reaches with the weapon in hand: a bow's arrow, a caster's bolt, or a blade. */
  private get attackReach(): number { return this.bowInHand ? ARROW_SHOT.range : this.staffCaster ? SPELL_SHOT.range : MELEE_REACH; }

  /** A caster's light attack: a small bolt of their own off the end of the staff, a little slower than a swing. */
  private spellShot(): void {
    if (this.cds.strike > 0) return;
    const L = LIGHT_ATTACK[this.kit.calling.id];
    const e = this.faceTarget(SPELL_SHOT.range);
    if (!e) { this.why(`Nothing in reach for ${L?.name ?? 'your staff'}: target something (Tab) within ${SPELL_SHOT.range} blocks.`); this.cds.strike = 0.4; return; }
    this.autoFoe = e;
    const dur = SPELL_SHOT.every / this.pace;
    this.cds.strike = dur;
    this.skillAnim = { st: 'cast', left: Math.min(0.4, dur) };
    this.player.model.setState('cast');
    this.player.model.stateTime = 0;
    this.fpSkill = { name: L?.name ?? 'Attack', desc: '', at: this.elapsed, move: 'flick' };
    const bonus = this.kit.strikeBonus();
    const crit = bonus.crit || Math.random() < 0.08 + (this.blade?.crit ?? 0) + this.armour.crit + this.mastery('keen') + this.linePassive('pw_belowbelt');
    this.kit.spellShot(e, this.swingPower() * SPELL_SHOT.dmg * bonus.mult * (0.9 + Math.random() * 0.2), crit, L?.name);
    this.audio.skillCast(CALLING_SCHOOL[this.kit.calling.id] ?? 'arcane', 0.5);
  }

  /** Whether the weapon in hand is a bow (Strike looses an arrow instead of swinging). */
  private get bowInHand(): boolean { const f = this.blade?.model?.family; return f === 'bow' || f === 'crossbow'; }

  private strike(): void {
    if (this.guarding) { this.bash(); return; }
    if (this.action || this.craftAction) this.cancelActions();
    if (this.bowInHand) { this.loose(); return; }
    if (this.staffCaster) { this.spellShot(); return; }
    if (this.attack) { this.queuedStrike = true; return; }
    if (this.cds.strike > 0) return;
    const at = this.faceTarget(this.player.swimming ? 6 : MELEE_REACH);
    if (at) this.autoFoe = at;
    // A few blocks off: close the gap in a quick lunge, so a swing never whiffs at the air in front of you
    const lunge = at && this.lungeTo(at);
    if (lunge) { this.dash = lunge; this.particles.dust(this.player.position, 4); }
    if (this.player.swimming && at) {
      const P = this.player.position;
      const to = tmpV.set(at.pos.x - P.x, at.pos.y + 0.4 - (P.y + 0.9), at.pos.z - P.z);
      const d = to.length();
      if (d > 2 && d < 7.5) this.player.velocity.addScaledVector(to.normalize(), Math.min(7, d * 1.5));
    }
    const combo = this.comboWindow > 0 ? (this.comboIndex + 1) % 3 : 0;
    this.comboIndex = combo;
    const dur = (combo === 2 ? 0.55 : 0.42) / this.pace;
    this.attack = { kind: 'strike', t: 0, dur, hitAt: dur * 0.48, hit: false, combo };
    this.player.model.comboIndex = combo;
    this.player.model.setState('attack');
    this.player.model.stateTime = 0;
    this.cds.strike = dur * 0.9;
    this.sfx(this.weaponSfx.swing, combo === 2 ? 1.15 : 0.9);
  }

  /** Where a Strike's lunge would carry you to reach this foe, if it's a few blocks off over open, level-enough ground. */
  private lungeTo(at: Enemy): { fx: number; fy: number; fz: number; tx: number; tz: number; ty: number; t: number; dur: number } | null {
    if (this.player.swimming || this.horse || !this.player.onGround) return null;
    const P0 = this.player.position, dx = at.pos.x - P0.x, dz = at.pos.z - P0.z, d = Math.hypot(dx, dz);
    const stop = 1.3 + (at.def.elite ? 0.5 : 0);
    if (d <= 2.4 || d > MELEE_REACH || Math.abs(at.pos.y - P0.y) > 1.6) return null;
    const k = (d - stop) / d, tx = P0.x + dx * k, tz = P0.z + dz * k;
    const ty = this.world.voxels.groundBelow(tx, P0.y + 2, tz);
    if (Math.abs(ty - P0.y) >= 1.6 || this.world.voxels.raycast(P0.x, P0.y + 1, P0.z, dx / d, 0, dz / d, d - stop)) return null;
    return { fx: P0.x, fy: P0.y, fz: P0.z, tx, tz, ty, t: 0, dur: 0.14 };
  }

  /** A bow's Strike: an arrow at the target, up to twenty-four blocks off, a little slower than a swing. */
  private loose(): void {
    if (this.cds.strike > 0) return;
    const e = this.faceTarget(ARROW_SHOT.range);
    if (!e) { this.hud.system('Nothing in range to shoot at: target something (Tab) within twenty-four blocks.'); this.cds.strike = 0.6; return; }
    this.autoFoe = e;
    const dur = ARROW_SHOT.every / this.pace;
    this.cds.strike = dur;
    this.skillAnim = { st: 'shoot', left: Math.min(0.45, dur) };
    this.player.model.setState('shoot');
    this.player.model.stateTime = 0;
    // (Shadowstep's heavy blow goes into the next arrow as it would a swing)
    const bonus = this.kit.strikeBonus();
    const crit = bonus.crit || Math.random() < 0.08 + (this.blade?.crit ?? 0) + this.armour.crit + this.mastery('keen') + this.linePassive('pw_belowbelt');
    this.kit.loose(e, this.swingPower() * ARROW_SHOT.dmg * bonus.mult * (0.9 + Math.random() * 0.2), crit);
    this.sfx(this.blade?.model?.family === 'crossbow' ? 'xbowLoose' : 'bowLoose', 1);
  }

  private cleave(): void {
    if (this.cds.cleave > 0 || this.attack) return;
    this.cancelActions();
    const pace = this.pace;
    this.attack = { kind: 'cleave', t: 0, dur: 0.6 / pace, hitAt: 0.28 / pace, hit: false, combo: 0 };
    this.player.model.setState('cleave');
    this.player.model.stateTime = 0;
    this.cds.cleave = this.gearSet === 'harrow' ? 4 : 6;
    this.sfx(this.weaponSfx.swing, 1.25);
  }

  /** An ordinary swing's damage at this level with this weapon, before the roll and crits. */
  private swingPower(): number {
    const lvl = this.level('melee');
    return (7 + lvl * 1.45 + (this.blade?.damage ?? 0)) * (1 + (lvl - 1) * 0.02) * (1 + this.buffSum('power')) * (1 + this.mastery('edge'));
  }

  /** A foe that's turned on one of a Gravecaller's raised dead goes for it instead of you (ClassKit.drawnTo). */
  private raisedCtx(e: Enemy, base: EnemyContext): EnemyContext | null {
    const b = this.kit.drawnTo(e);
    if (!b) return null;
    return { ...base, player: b.pos, playerAlive: true, playerInvulnerable: false, playerSwimming: false, hitPlayer: (d: number) => this.kit.hurtRaised(b, d) };
  }

  /** When a guard's shield last said so (once a second or so, not every blow). */
  private guardSaid = -9;

  /** What a foe did this frame besides its blows (stage F): a heal, a call, a boss's words, a full stagger. */
  private foeDid(e: Enemy): void {
    const P = this.player.position;
    if (e.mended) {
      const { e: t, n } = e.mended; e.mended = null;
      if (t.pos.distanceTo(P) < 60) { this.floatAt(t.pos, t.model.plateHeight + 0.4, '+' + n, 'heal'); this.particles.heal(t.pos); }
    }
    if (e.calling) {
      const { type, n } = e.calling; e.calling = null;
      this.callUp(e, type, n);
    }
    if (e.says) {
      if (e.pos.distanceTo(P) < 60) this.hud.system(e.says);
      e.says = null;
    }
    if (e.staggered) {
      e.staggered = false;
      if (e.pos.distanceTo(P) < 60) {
        this.floatAt(e.pos, e.model.plateHeight + 0.8, 'Staggered!', 'crit');
        this.rig.addShake(0.3);
        this.sfx('hitHeavy', 0.9);
        this.particles.burst(tmpV.copy(e.pos).setY(e.pos.y + 1.2), '#ffd23a', 26);
      }
    }
  }

  /** A summoner's call answered: n of a kind come up beside it, fight for a while, and go when it falls. */
  private callUp(m: Enemy, type: EnemyType, n: number): void {
    const base = ENEMIES[type];
    if (!base) return;
    // Each has a place in the ring, and is named for it and for its caller's own spawn point, so everyone near sees the
    // same ones standing there and shares their blows and the kill (game/SharedMobs.ts)
    const at = m.spawnKey?.split('@')[1], held = new Set(this.enemies.filter((x) => x.master === m && x.alive).map((x) => x.spawnKey));
    let slot = -1;
    for (let i = 0; i < n; i++) {
      do slot++; while (at && held.has(`called_${slot}@${at}`));
      const a = slot * 2.4 + 0.6, x = m.pos.x + Math.cos(a) * 2.5, z = m.pos.z + Math.sin(a) * 2.5;
      // (no loot, a little experience, and never back: they were only ever borrowed)
      const e = new Enemy({ ...base, loot: [], marks: [0, 0], xp: Math.round(base.xp * 0.3), respawn: 99999 }, Math.floor(x), Math.floor(z), this.world.voxels);
      e.home.set(x, this.world.voxels.groundBelow(x, m.pos.y + 3, z), z);
      e.pos.copy(e.home);
      e.master = m;
      if (at) e.spawnKey = `called_${slot}@${at}`;
      e.lifeLeft = FOE_RULES.summon.life;
      e.state = 'chase';
      this.enemies.push(e);
      this.scene.add(e.model.root, e.telegraph);
      this.particles.burst(tmpV.copy(e.pos).setY(e.pos.y + 0.6), '#b890ff', 14);
    }
    if (m.pos.distanceTo(this.player.position) < 60) this.floatAt(m.pos, m.model.plateHeight + 0.6, 'Called!', 'crit');
  }

  /** Clear away a called foe once it's fallen or gone back. */
  private dropCalled(e: Enemy): void {
    this.scene.remove(e.model.root, e.telegraph);
    this.enemies = this.enemies.filter((x) => x !== e);
    if (this.target === e) this.target = null;
  }

  /** The element of the weapon in hand, from its enchantment (data/elements.ts), or none. */
  weaponElement(): Element | null { const en = ITEMS[this.save.equip.weapon ?? '']?.enchant; return en ? ENCHANT_ELEMENT[en.id] ?? null : null; }
  private elementSaid = -9;
  /** Every blow the player lands goes through here: the calling's bonuses, the boss share, numbers, experience, a kill. */
  private dealDamage(e: Enemy, raw: number, crit: boolean, quiet = false, element: Element | null | undefined = undefined): number {
    if (!e.alive) return 0;
    // (Fisherman Dave's story: the Cursekeeper keeps curses, and no blow lands on him unless the Magical Pilgrim Hat is in the fight)
    if (e.def.type === 'fd_cursekeeper' && this.flag('fd:hatOn') !== 'dave' && !(this.flag('fd:hatOn') === 'player' && this.save.equip?.head === 'pilgrim_hat')) {
      raw *= 0.04;
      if (!quiet && Math.random() < 0.25) this.hud.system('The blow goes through him like a hand through smoke. The hat: someone has to be wearing the hat.');
    }
    // Game that hasn't seen you: a clean blow, worth more than two of any other
    if (e.unaware && !quiet) raw *= 2.4;
    // Deadeye: every blow a critical hit while it lasts
    if (!quiet && this.kit.deadeye()) crit = true;
    const fx = this.fx;
    // The Clinker tusk: blows in a row on one foe build, 5% a blow up to a quarter
    if (fx.has('momentum') && !quiet) { this.streak = this.streak.e === e ? { e, n: Math.min(5, this.streak.n + 1) } : { e, n: 0 }; raw *= 1 + this.streak.n * 0.05; }
    // Shut away (a raid boss's trial, game/Dungeons.ts): nothing marks it, and it says so
    if (e.warded) { if (!quiet) this.floatAt(e.pos, e.model.plateHeight + 0.6, 'Closed', 'dodge'); this.dungeons.onPlayerHit(e, 0); return 0; }
    // Scaled (the raid's own set): five seconds unstruck, and a blow lands half as hard again
    if (!quiet && this.gearSet === 'underhill' && this.elapsed - Math.max(this.lastHurt, this.scaledAt) > 5) { raw *= 1.5; this.scaledAt = this.elapsed; }
    // The Night Office (the Drowned Abbey's set): every tenth blow rings
    if (!quiet && this.gearSet === 'abbey' && ++this.rung >= 10) { this.rung = 0; raw *= 1.5; if (!this.dead) this.hp = Math.min(this.maxHp, this.hp + Math.round(this.maxHp * 0.04)); this.floatAt(e.pos, e.model.plateHeight + 0.9, 'Rung!', 'crit'); }
    // The Motion (the Pitch's Bottom's set): struck in the last three seconds, a tenth harder
    if (!quiet && this.gearSet === 'landing' && this.elapsed - this.lastHurt < 3) raw *= 1.1;
    // Sky iron: the first blow after a dodge. Blue iron: the more of them round you, the harder you hit
    if (!quiet && this.gearSet === 'skyiron' && this.dodgedFor) { raw *= 4 / 3; this.dodgedFor = false; }
    if (this.gearSet === 'cinderpelt' && e.hp < e.def.hp / 3) raw *= 1.1;
    if (this.gearSet === 'drakescale' && this.hp > this.maxHp * 0.8) raw *= 13 / 12;
    if (this.gearSet === 'whitefell' && !quiet) e.slowLeft = Math.max(e.slowLeft, 1.5);
    if (this.gearSet === 'blueiron') { let n = 0; for (const o of this.enemies) if (o.alive && n < 5 && o.pos.distanceToSquared(this.player.position) < 64) n++; raw *= 1 + n * 0.04; }
    if (e.stun > 0 || e.slowLeft > 0) raw *= 1 + this.linePassive('pw_ridedown');
    if (quiet) raw *= 1 + this.linePassive('pw_slowburn');
    raw *= this.dungeons.blows; // (and what you took from the stones in a raid)
    const flank = (this.gearSet === 'oldman' && this.dungeons.onSomeoneElse(e) ? 1.1 : 1) * (e.exposedLeft > 0 ? 1 + EXPOSED : 1);
    // A guard's shield, if you're in front of it: most of the blow is turned (go round it, or stun it)
    const guarded = e.guarding(this.player.position);
    // The element in the blow (the weapon's enchantment) against the foe's own (data/elements.ts)
    // (a skill's blow carries its own element; a swing, the weapon's)
    const wEl = this.weaponElement(), elMult = elementMult(element === undefined ? wEl : element, foeElement(e.def.type), element !== undefined && element !== wEl);
    // The Mainspring, wound ten turns: this blow lands twice as hard
    const sprung = !quiet && this.trophy === 'mainspring' && this.spring >= 10;
    if (sprung) { raw *= 2; this.spring = 0; }
    const dmg = Math.max(1, Math.round(this.kit.outgoing(e, raw, quiet) * (crit ? (this.gearSet === 'gallery' ? 1.84 : 1.6) * (1 + this.linePassive('pw_forked')) : 1) * flank * elMult * (guarded ? 1 - FOE_RULES.guard.cut : 1) * (1 - this.harmed('weak'))));
    if (!quiet && elMult !== 1 && this.elapsed - this.elementSaid > 1.5) { this.elementSaid = this.elapsed; this.floatAt(e.pos, e.model.plateHeight + 0.9, elMult > 1 ? 'Weak!' : 'Resisted', elMult > 1 ? 'crit' : 'dodge'); }
    if (guarded && !quiet && this.elapsed - this.guardSaid > 1.2) { this.guardSaid = this.elapsed; this.floatAt(e.pos, e.model.plateHeight + 0.6, 'Guarded', 'dodge'); this.sfx('hitHeavy', 0.4); }
    const hit0 = this.bouts.beforeHit(e, this.war.beforeHit(e, this.activities.beforeHit(e, dmg))), landed = this.quarrelT?.beforeHit(e, hit0) ?? hit0;
    e.takeDamage(landed, this.player.position, this.elapsed);
    this.shared.mine(e, landed);
    if (e.def.anchored && e.questTag !== 'rival') this.practiced(landed, crit);
    this.dungeons.onPlayerHit(e, dmg);
    this.tower?.onPlayerHit(e, dmg);
    this.arena?.onPlayerHit(e, dmg);
    this.activities.escorts.onPlayerHit(e);
    this.activities.onPlayerHit(e);
    // Barrowborn: below half health, a tenth of every blow comes back to you
    if (this.gearSet === 'barrow' && !this.dead && this.hp < this.maxHp / 2) this.hp = Math.min(this.maxHp, this.hp + Math.round(dmg * 0.1));
    if (this.gearSet === 'fold' && !this.dead && e.alive && (e.state === 'chase' || e.state === 'windup' || e.state === 'attack' || e.state === 'recover') && !this.dungeons.onSomeoneElse(e)) {
      const h = Math.min(this.maxHp - this.hp, Math.round(dmg * 0.05));
      if (h > 0) this.hp += h;
    }
    this.kit.landed(quiet, crit, e);
    // (a dummy caught in a sweep isn't made your target)
    if (!this.target?.alive) this.target = e.def.anchored ? null : e;
    this.floatAt(e.pos, e.model.plateHeight + 0.2, String(dmg), crit ? 'crit' : quiet ? 'tick' : '');
    // The combat log (the chat box's Combat tab): every blow you land, by name (ticks of a burn or a bleed left out)
    if (!quiet) {
      const by = this.hitLabel ?? (this.elapsed - this.lastSkillAt < 1.6 ? this.lastSkill : 'attack');
      this.hud.combatLog(`Your ${by === 'Attack' || by === 'Cleave' ? by.toLowerCase() : by} hits ${e.name} for ${dmg}${crit ? ', a critical hit' : ''}${guarded ? ' (most of it turned by its shield)' : ''}.`, crit ? 'crit' : 'hit');
    }
    if (e.justDied) this.hud.combatLog(`${e.name} falls.`, 'good');
    if (!quiet) this.particles.sparks(tmpV2.copy(e.pos).setY(e.pos.y + 0.8), crit ? 14 : 7, crit ? '#ffe080' : '#ffb060');
    if (crit) { e.punch = Math.max(e.punch, e.def.elite ? 0.12 : 0.24); this.hitstop = Math.max(this.hitstop, 0.08); this.rig.addShake(0.16); this.sfx('crit', 0.7); }
    if (!quiet && e.alive && this.elapsed - (this.voiced.get(e) ?? -9) > 0.9) { this.voiced.set(e, this.elapsed); this.soundAt(voiceOf(e.def.model ?? e.def.type, 'hurt'), e.pos, 0.7); }
    // (a training dummy teaches you your build, not your trade: no experience off it)
    if (!e.def.anchored && e.questTag !== 'sv') this.addXp('melee', Math.max(1, Math.round(dmg * HIT_XP)));
    if (!quiet) {
      if (fx.has('bleed') && e.alive) this.kit.addDot(e, (dmg * 0.33) / 4, 4);
      // The weapon's enchantment (data/gear.ts ENCHANTS)
      const en = ITEMS[this.save.equip.weapon ?? '']?.enchant;
      if (en && e.alive) {
        const k = en.tier - 1;
        if (en.id === 'flame') this.kit.addDot(e, dmg * [0.06, 0.09, 0.12][k], 3);
        else if (en.id === 'frost' && Math.random() < [0.2, 0.25, 0.33][k]) { e.slowLeft = 3; this.particles.sparks(tmpV2.copy(e.pos).setY(e.pos.y + 0.8), 6, '#c8f4ff'); }
        else if (en.id === 'leech') this.healSelf(dmg * [0.02, 0.03, 0.04][k]);
        else if (en.id === 'stone' && Math.random() < 1 / [7, 6, 5][k]) { e.stun = Math.max(e.stun, 0.5); this.particles.sparks(tmpV2.copy(e.pos).setY(e.pos.y + 0.6), 10, '#b8c890'); }
        else if (en.id === 'gale' && Math.random() < 1 / [6, 5, 4][k]) { const away = tmpV2.copy(e.pos).sub(this.player.position).setY(0); if (away.lengthSq() > 0.01) e.knock.addScaledVector(away.normalize(), 6); this.particles.sparks(tmpV.copy(e.pos).setY(e.pos.y + 1), 10, '#e8f4ff'); }
        else if (en.id === 'storm' && Math.random() < 0.125 && !this.chaining) { this.chaining = true; this.particles.sparks(tmpV2.copy(e.pos).setY(e.pos.y + 1.4), 16, '#d8d0ff'); this.dealDamage(e, raw * [0.3, 0.45, 0.6][k], false, true); this.chaining = false; }
      }
      if (fx.has('chill')) e.slowLeft = 3;
      if (fx.has('weaken')) e.weakLeft = 4;
      if (crit && fx.has('crit_heal')) this.healSelf(this.maxHp * 0.02);
      // The Kettle light: a critical hit leaps to the nearest other foe
      if (crit && fx.has('chain') && !this.chaining) {
        const o = this.enemies.filter((x) => x !== e && x.alive && x.pos.distanceTo(e.pos) < 5).sort((a, b) => a.pos.distanceTo(e.pos) - b.pos.distanceTo(e.pos))[0];
        if (o) { this.chaining = true; this.particles.sparks(tmpV2.copy(o.pos).setY(o.pos.y + 0.8), 10, '#c8f4ff'); this.dealDamage(o, raw * 0.5, false, true); this.chaining = false; }
      }
      // A trophy set's move (data/trophies.ts)
      const tr = this.trophy;
      if (tr && !this.chaining) this.trophyHit(tr, e, raw, crit, sprung);
    }
    if (e.justDied) this.onEnemyKilled(e);
    return dmg;
  }

  private rollNext = false;
  private roll(): void {
    const cost = this.armour.rollCost * (1 - this.linePassive('pw_lightline'));
    if (this.energy < cost) return;
    // (pressed a moment early, it goes the moment it can)
    if (this.cds.roll > 0) { if (this.cds.roll < 0.25) this.rollNext = true; return; }
    this.rollNext = false;
    this.cancelActions();
    this.breakCast('you rolled');
    if (this.elapsed - this.lastCombat < 6) this.kit.dodged();
    this.energy -= cost;
    if (this.fx.has('tide')) { this.energy = Math.min(100, this.energy + 10); this.healSelf(this.maxHp * 0.04); }
    this.cds.roll = 0.8;
    this.iframes = 0.46 + this.armour.roll;
    this.rolledThrough = false;
    const P = this.player;
    const mv = this.moveVector();
    const dir = mv.lengthSq() > 0.01 ? mv.clone() : new THREE.Vector3(Math.sin(P.yaw), 0, Math.cos(P.yaw));
    // Under the surface the kick goes the way you're swimming, along the camera's aim
    if (P.swimming && mv.lengthSq() > 0.01 && (P.underwater || P.swimAim < -0.45)) dir.set(mv.x * Math.cos(P.swimAim), Math.sin(P.swimAim), mv.z * Math.cos(P.swimAim));
    P.startRoll(dir);
    this.attack = null;
    if (P.swimming) { this.sfx('splash', 0.5); this.particles.bubbles(tmpV.copy(P.position).setY(P.position.y + 0.9), 14); }
    else { this.sfx('roll'); this.particles.dust(P.position, 8); }
  }

  private resolveAttack(): void {
    const a = this.attack!;
    const P = this.player.position;
    const face = new THREE.Vector3(Math.sin(this.player.yaw), 0, Math.cos(this.player.yaw));
    const blade = this.blade;
    const power = this.swingPower();
    const bonus = a.kind === 'strike' ? this.kit.strikeBonus() : { mult: 1, crit: false };
    this.hitLabel = a.kind === 'cleave' ? 'Cleave' : 'Attack';
    // A riposte after a clean dodge: this blow is a sure critical
    const riposte = a.kind === 'strike' && this.riposteUntil > this.elapsed;
    if (riposte) { this.riposteUntil = 0; bonus.crit = true; }
    const swim = this.player.swimming;
    let drawn = 0;
    let any = false;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const to = tmpV.subVectors(e.pos, P);
      const flat = Math.hypot(to.x, to.z);
      if (!swim && Math.abs(to.y) > 2.2) continue;
      const dist = swim ? Math.hypot(flat, e.pos.y + (e.swims ? 0.4 : 0.8) - (P.y + 0.9)) : flat;
      const reach = (a.kind === 'cleave' ? 3.4 : 2.7 + (e.def.elite ? 0.6 : 0)) + (blade?.reach ?? 0) + (e.def.girth ?? 0);
      if (dist > reach) continue;
      if (a.kind === 'strike') {
        const ang = Math.acos(THREE.MathUtils.clamp((to.x * face.x + to.z * face.z) / Math.max(0.01, flat), -1, 1));
        if (ang > 1.35 && flat > 1.1) continue;
      }
      const mult = a.kind === 'cleave' ? 1.5 : [1, 1.1, 1.5][a.combo];
      const crit = bonus.crit || Math.random() < 0.12 + (blade?.crit ?? 0) + this.armour.crit + this.mastery('keen') + this.linePassive('pw_belowbelt') || (this.gearSet === 'thornback' && e.hp >= e.def.hp);
      if (crit && this.gearSet === 'starglass') this.energy = Math.min(100, this.energy + 6);
      const dmg = this.dealDamage(e, power * mult * bonus.mult * (0.9 + Math.random() * 0.2), crit);
      drawn += dmg * (blade?.leech ?? 0);
      // in first person, the blow is felt: the hands jolt back, the view kicks, sparks where it bit (the hitstop is resolveAttack's own)
      if (!any && this.rig.firstPerson) {
        this.fp.hit(crit); this.rig.addShake(crit ? 0.12 : 0.06);
        this.particles.sparks(tmpV2.copy(e.pos).setY(e.pos.y + 1.1), crit ? 10 : 6, crit ? '#ffe08a' : '#ffc860');
      }
      any = true;
    }
    // Pots, barrels and crates in reach go to pieces (game/Breakables.ts)
    if (this.breakables.strike(P, face, (a.kind === 'cleave' ? 3.4 : 2.7) + (blade?.reach ?? 0), a.kind === 'cleave') && !any && this.rig.firstPerson) { this.fp.hit(false); this.rig.addShake(0.05); }
    // Nothing hostile in reach: a blow at the town itself, its watch, its people or its beasts, goes in its book (game/Justice.ts)
    // (not a swing auto-attack makes at a foe that stepped out of it: only a blow you threw yourself)
    if (!any && !this.autoFoe?.alive && jurisdictionAt(P.x, P.z)) {
      const reach = (a.kind === 'cleave' ? 3.4 : 2.7) + (blade?.reach ?? 0);
      const inFront = (q: THREE.Vector3) => {
        const to = tmpV.subVectors(q, P), flat = Math.hypot(to.x, to.z);
        if (flat > reach || Math.abs(to.y) > 2.2) return false;
        return a.kind === 'cleave' || flat < 1.1 || Math.acos(THREE.MathUtils.clamp((to.x * face.x + to.z * face.z) / Math.max(0.01, flat), -1, 1)) <= 1.1;
      };
      const guard = this.roadfolk.guards(P, reach + 1).find((g) => inFront(g.pos));
      const npc = !guard && this.npcs.find((n) => n.placed !== false && n.shown && inFront(n.pos));
      const beast = !guard && !npc && this.animals.find((x) => x.kind in CRIME.beast && inFront(x.pos));
      // (a blow or two is an accident, a swing at the air that caught someone: only keeping at it is a crime)
      if (guard) { this.sfx('hit'); if (this.meant('g:' + guard.id, guard.pos, 'guard')) this.justice.crime('guard', guard.pos, undefined, guard.id); }
      else if (npc) { this.sfx('hit'); this.floatAt(npc.pos, 2.3, ['Ow!', 'Watch! Watch!', 'What was that for?', 'Mind where you swing that!'][Math.floor(Math.random() * 4)], 'chatter'); if (this.meant('n:' + npc.id, npc.pos, 'person')) this.justice.crime('assault', npc.pos); }
      else if (beast) { this.sfx('hit', 0.7); beast.scare(P); this.particles.dust(beast.pos, 6); if (this.meant(beast, beast.pos, 'beast')) this.justice.crime('beast', beast.pos, beast.kind); }
    }
    if (drawn >= 1 && !this.dead) {
      const healed = Math.min(this.maxHp - this.hp, Math.round(drawn));
      if (healed > 0) { this.hp += healed; this.floatAt(this.player.position, 2.2, `+${healed}`, 'heal'); }
    }
    if (any) {
      const big = a.kind === 'cleave' || a.combo === 2;
      if (a.kind === 'strike' && a.combo === 2) this.kit.thirdBlow();
      this.sfx(this.weaponSfx.hit, big ? 1.05 : 0.9);
      if (big) this.sfx('hitHeavy', 0.45); // (the weight behind it)
      this.hitstop = a.combo === 2 || a.kind === 'cleave' ? 0.07 : 0.04;
      this.rig.addShake(a.combo === 2 || a.kind === 'cleave' ? 0.18 : 0.08);
      this.lastCombat = this.elapsed;
    }
    this.hitLabel = null;
  }

  /**
   * Spawn points remember their dead: a creature killed here stays gone for its full respawn time,
   * even if its chunk streams out and back in, and (online) a kill anyone makes counts for everyone.
   */
  private readonly ledger = new Map<string, number>();
  private applyLedger(e: Enemy): void {
    const until = e.spawnKey ? this.ledger.get(e.spawnKey) : undefined;
    if (until === undefined) return;
    const left = (until - realmNow()) / 1000;
    if (left <= 0) { this.ledger.delete(e.spawnKey!); return; }
    e.vanish(left);
  }
  /** Another player killed the creature at this spawn point: ours goes too, unless it's fighting us. */
  private mobDeadElsewhere(key: string, leftMs: number): void {
    this.ledger.set(key, realmNow() + leftMs);
    const e = this.enemies.find((x) => x.spawnKey === key);
    if (e && e.alive && (e.state === 'idle' || e.state === 'wander' || e.state === 'return')) {
      if (this.target === e) this.target = null;
      e.vanish(leftMs / 1000);
    }
  }

  /** byOther: someone else landed the last blow on a creature you'd hurt (game/SharedMobs.ts); they tell the realm and the group. */
  private onEnemyKilled(e: Enemy, byOther = false): void {
    // (a rival or the Crowned Dead on the isle: the match counts it, and nothing else does)
    if (this.survival.onKilled(e)) return;
    // (game isn't a fight: no marks, no gear, nothing for the bestiary. It lies there to be skinned; game/Hunting.ts)
    if (e.def.game) {
      this.soundAt(voiceOf(e.def.model ?? e.def.type, 'die'), e.pos, 0.6);
      if (e.spawnKey && !e.questTag) { this.ledger.set(e.spawnKey, realmNow() + e.def.respawn * 1000); if (!byOther) this.online.mobDead(e.spawnKey, e.def.respawn); }
      if (!e.bolted) this.floatAt(e.pos, e.model.plateHeight + 0.4, 'Clean kill', 'crit');
      if (e.def.elite) this.audio.sting('victory');
      if (!byOther) this.addXp('melee', e.def.xp);
      if (this.target === e) this.target = null;
      return;
    }
    if (!byOther) { this.first('kill'); this.kit.killed(e); }
    if (!byOther) { this.bump('kills'); if (e.def.elite) this.bump('elites'); }
    // The Long Stair: a step up for every foe you bring down (data/trophies.ts)
    if (!byOther && this.trophy === 'longstair') {
      this.stair = { n: this.stair.until > this.elapsed ? Math.min(8, this.stair.n + 1) : 1, until: this.elapsed + 12 };
      this.floatAt(this.player.position, 2.6, `Step ${this.stair.n}`, 'heal');
    }
    // The Crowd's Favourite (the arena's set): a foe down gives back a twentieth of your health, an elite a fifth
    if (!byOther && this.trophy === 'champion' && !this.dead) this.hp = Math.min(this.maxHp, this.hp + Math.round(this.maxHp * (e.def.elite ? 0.2 : 0.05)));
    // Corvo black (the Corvo Job's set): a foe down gives back a little
    if (!byOther && this.gearSet === 'corvo' && !this.dead) { this.energy = Math.min(100, this.energy + 10); this.hp = Math.min(this.maxHp, this.hp + Math.round(this.maxHp * 0.03)); }
    this.soundAt(voiceOf(e.def.model ?? e.def.type, 'die'), e.pos, 0.9);
    if (e.spawnKey && !e.questTag && Number.isFinite(e.def.respawn) && e.def.respawn < 99999) {
      this.ledger.set(e.spawnKey, realmNow() + e.def.respawn * 1000);
      if (!byOther) this.online.mobDead(e.spawnKey, e.def.respawn);
    }
    this.dailies.bump('kill');
    this.guildPart('kills');
    // a delve's champion down counts as the delve done
    if (e.def.elite && this.activities.undergroundSite(e.pos, 40)?.startsWith('delve')) this.guildPart('dungeons');
    this.festivals.onKill(!!e.def.elite);
    if (WORLD_BOSSES.some((b) => b.type === e.def.type)) { this.dailies.bump('boss'); if (this.hallView?.hall) this.online.hallHonour(e.def.name); }
    // A Quarters tile off the great ones: Old Notch's always, a world boss's now and then
    const tileChance = TILE_DROPS[e.def.type];
    if (tileChance && TILE_BY_ID.has(e.def.type) && Math.random() < tileChance) {
      const t = { ...((this.flag('qTiles') as Record<string, number> | undefined) ?? {}) };
      t[e.def.type] = (t[e.def.type] ?? 0) + 1;
      this.setFlag('qTiles', t);
      this.hud.banner(`${e.def.name}: a Quarters tile`, 'A great tile, for the tables', true);
    }
    if (e.isBoss || WORLD_BOSSES.some((b) => b.type === e.def.type)) this.companions?.event('boss');
    // The companion with you learns from it (data/companionRanks.ts)
    if (this.companions?.active) this.companions.addXp(this.companions.active, e.isBoss || WORLD_BOSSES.some((b) => b.type === e.def.type) ? COMP_XP.boss : e.def.elite ? COMP_XP.elite : COMP_XP.foe);
    else if (e.def.type.startsWith('r_')) this.companions?.event('rare');
    if (e.def.elite) this.audio.sting('victory');
    this.activities.onKilled(e);
    this.dungeons.onKilled(e);
    this.tower?.onKilled(e);
    this.arena?.onKilled(e);
    // A Bright-cut piece (data/armour.ts): anything, anywhere, about one kill in four thousand, and
    // always a piece you haven't found before
    if (Math.random() < 1 / 4000) {
      const left = BRIGHTCUT.filter((id) => !this.flag('brightcut:' + id));
      if (left.length && this.inv.canAdd(left[0])) {
        const id = left[Math.floor(Math.random() * left.length)];
        this.setFlag('brightcut:' + id, 1);
        this.give(id, 1);
        this.hud.banner(ITEMS[id].name, 'Something very rare', true);
        this.audio.sting('victory');
        this.hud.system(`Among what the ${e.def.name.toLowerCase()} left behind: ${ITEMS[id].name}. Pale blue, cut square. Nobody knows who made it. (${5 - left.length + 1} of 5)`);
      }
    }
    this.addXp('melee', e.def.xp);
    const [lo, hi] = e.def.marks;
    const m = Math.round((lo + Math.floor(Math.random() * (hi - lo + 1))) * (this.fx.has('fortune') ? 1.33 : 1) * (1 + this.mastery('thrift') + this.linePassive('pw_tenth')));
    if (m > 0) this.addMarks(m);
    if (e.pocket > 0) { const back = Math.round(e.pocket * 1.5); e.pocket = 0; this.addMarks(back); this.hud.system(`It had a purse of its own. You take ${back} marks off it: yours, and somebody else's.`); }
    if (this.fx.has('howl')) this.furyUntil = this.elapsed + 6;
    if (this.fx.has('second_wind')) this.healSelf(this.maxHp * 0.06);
    if (!e.questTag) for (const d of NAMED_BY_SOURCE.get(e.def.type) ?? []) if (Math.random() < d.named!.chance) this.claimNamed(d.id);
    const reg = regionAt(e.home.x, e.home.z).a, pieces = REGION_ARMOUR[reg];
    this.fragmentDrop(e, reg);
    if (e.def.type.startsWith('r_')) this.gainStanding(reg, GAINS.rare);
    else if (WORLD_BOSSES.some((b) => b.type === e.def.type)) this.gainStanding(reg, GAINS.boss);
    const source: DropSource = e.isBoss ? 'boss' : e.def.elite || e.def.type.startsWith('r_') ? 'elite' : 'mob';
    if (pieces && !e.questTag && Math.random() < (e.def.elite ? 0.25 : 0.03)) this.dropLoot(this.dropped(pieces[Math.floor(Math.random() * pieces.length)], source), e.pos);
    // A glyph, now and then: elites and bosses more often, and stronger
    if (!e.questTag && Math.random() < (source === 'boss' ? 0.5 : source === 'elite' ? 0.12 : 0.015)) {
      const kinds = Object.keys(ENCHANTS), tier = source === 'boss' ? (Math.random() < 0.5 ? 3 : 2) : source === 'elite' ? (Math.random() < 0.3 ? 2 : 1) : 1;
      this.give(`glyph_${kinds[Math.floor(Math.random() * kinds.length)]}_${tier}`, 1);
    }
    // A rubbing of one of the old kingdom's marks, now and then (the creatures chew on everything)
    if (!e.questTag && Math.random() < (source === 'boss' ? 0.35 : source === 'elite' ? 0.08 : 0.02)) { const kinds = Object.keys(ENCHANTS); this.give('rubbing_' + kinds[Math.floor(Math.random() * kinds.length)], 1); }
    // Jewellery, now and then: elites and bosses more often
    if (!e.questTag && Math.random() < (source === 'boss' ? 0.2 : source === 'elite' ? 0.06 : 0.004)) { const j = jewelDrop(e.def.level); if (j) this.dropLoot(this.dropped(j, source), e.pos); }
    // The region's own weapons, now and then
    const arms = REGION_WEAPONS[reg];
    if (arms && !e.questTag && Math.random() < (e.def.elite ? 0.15 : 0.02)) this.dropLoot(this.dropped(arms[Math.floor(Math.random() * arms.length)], source), e.pos);
    for (const l of e.def.loot) {
      if (Math.random() < l.chance) {
        const got = this.dropped(l.item, source);
        if ((l.min ?? 1) === 1) this.dropLoot(got, e.pos); else this.give(got, l.min ?? 1);
        // Gear is a sidegrade, so say what it trades
        const d = ITEMS[got];
        if ((d.weapon || d.armor) && d.stats) this.hud.system(`${d.name}: ${d.stats}`);
      }
    }
    // Old Notch is one wolf, not a kind of wolf: once he's dead, he stays dead.
    if (e.def.type === 'notch') e.respawnIn = Infinity;
    if (e.def.type === 'notch' && !this.flag('notchKilled')) {
      this.setFlag('notchKilled');
      this.hud.banner('Old Notch', 'Felled near the Lantern', true);
    }
    // Every kill is counted by creature type, for bounties and quests; in a group it counts for everyone near
    // (a kill someone in your group finished is already counted, by theirs)
    if (!byOther || !this.social.group) this.setFlag('killed:' + e.def.type, Number(this.flag('killed:' + e.def.type) ?? 0) + 1);
    if (!e.questTag && this.social.group && !byOther) this.online.groupKill(e.def.type);
    this.companionTally('kills');
    if (e.questTag) {
      const k = 'kills:' + e.questTag;
      this.setFlag(k, Number(this.flag(k) ?? 0) + 1);
      e.respawnIn = Infinity;
      this.hud.setTracker(this.questEntries());
    }
    if (this.target === e) this.target = null;
    this.particles.burst(tmpV.copy(e.pos).setY(e.pos.y + 0.6), '#ffd080', 16);
  }

  private hitPlayer(dmg: number, from: Enemy): void {
    if (this.dead || this.dev.god) return;
    if (this.survivalOut || this.quarrelT?.downed) return;
    this.lastFoe = from; this.lastFoeAt = this.elapsed;
    // Out of sight (a Prowler's hiding): the blow goes where you were; and a Prowler slips a share of the rest
    if (this.kit.hidden()) return;
    if (this.kit.calling.id === 'prowler' && Math.random() < TUNE.openings.dodge) { this.floatAt(this.player.position, 2.4, 'Dodged!', 'dodge'); this.lastCombat = this.elapsed; return; }
    if (this.iframes > 0) {
      // Rolled clean through a blow: a riposte is open, and a little wind comes back
      if (this.player.rolling > 0 && this.riposteUntil < this.elapsed) {
        this.riposteUntil = this.elapsed + 1.8;
        this.energy = Math.min(100, this.energy + 8);
        this.floatAt(this.player.position, 2.4, 'Dodged!', 'dodge');
        this.dodgedFor = true;
        if (this.gearSet === 'basilisk') this.energy = Math.min(100, this.energy + 12);
        this.sfx('click', 0.6);
        this.hud.combatLog(`You roll through ${from.name}'s blow. Your next attack is a sure critical.`, 'good');
      }
      // Brine: an attack rolled through gives back a little health, once a roll
      if (this.gearSet === 'brine' && !this.rolledThrough) {
        this.rolledThrough = true;
        const h = Math.min(this.maxHp - this.hp, Math.round(this.maxHp * 0.06));
        if (h > 0) { this.hp += h; this.floatAt(this.player.position, 2.2, `+${h}`, 'heal'); }
      }
      return;
    }
    // The guard (docs/COMBAT.md): a blow from in front, held up in time, comes to nothing and staggers
    // whoever threw it; held up already, it takes half (more with a shield) for a little stamina
    let blocked = false;
    if (this.guarding) {
      const toFoe = Math.atan2(from.pos.x - this.player.position.x, from.pos.z - this.player.position.z);
      const off = Math.abs(Math.atan2(Math.sin(toFoe - this.player.yaw), Math.cos(toFoe - this.player.yaw)));
      if (off < GUARD.arc) {
        this.energy = Math.max(0, this.energy - GUARD.cost);
        this.lastCombat = this.elapsed;
        // (the blow lands on it: it's knocked back, and sparks off whatever took it)
        const clean = this.elapsed - this.guardAt < GUARD.perfect, yaw = this.player.yaw;
        this.player.model.guardHit = clean ? 0.55 : 1;
        this.particles.sparks(tmpV2.set(this.player.position.x + Math.sin(yaw) * 0.55, this.player.position.y + 1.25, this.player.position.z + Math.cos(yaw) * 0.55), clean ? 18 : 8, clean ? '#fff0b8' : '#ffc860');
        if (clean) {
          from.stun = GUARD.stagger;
          this.floatAt(this.player.position, 2.4, 'Perfect block!', 'dodge');
          this.hud.combatLog(`A perfect block: ${from.name}'s blow comes to nothing and it reels.`, 'good');
          this.sfx('perfect', 0.9);
          this.rig.addShake(0.12);
          this.kit.perfectBlock();
          return;
        }
        dmg *= 1 - this.guardCut;
        blocked = true;
        this.floatAt(this.player.position, 2.6, 'Blocked', 'dodge');
        if (this.gearSet === 'cobalt') this.energy = Math.min(100, this.energy + 10);
        this.sfx(this.energy <= 0 ? 'guardBreak' : 'block', 0.85);
        if (this.energy <= 0) { this.guarding = false; this.floatAt(this.player.position, 2.9, 'Guard broken', 'player'); }
      }
    }
    const armor = this.armour.defense;
    // Defence takes a share of the blow, with diminishing returns (D/(D+40)): see data/armour.ts
    const fx = this.fx;
    if (from.weakLeft > 0) dmg *= 0.85; // tarnished by Verdigris greaves
    let taken = Math.round(this.kit.incoming(Math.max(1, dmg * (0.9 + Math.random() * 0.2) * (1 - armor / (armor + 40))), from));
    if (taken <= 0) { this.floatAt(this.player.position, 2.2, 'Absorbed', 'heal'); this.lastCombat = this.elapsed; return; }
    // The barnacle coat when you're low; Whiteface's ruff after a quiet spell
    if (fx.has('last_stand') && this.hp < this.maxHp / 3) taken = Math.max(1, Math.round(taken * 0.75));
    if (fx.has('stone_skin') && this.elapsed - this.lastHurt > 8) taken = Math.max(1, Math.round(taken * 0.5));
    if (this.mastery('bracing')) taken = Math.max(1, Math.round(taken * (1 - this.mastery('bracing'))));
    if (this.rooted) taken = Math.max(1, Math.round(taken * 0.8)); // (Master of the Wide Water: standing still)
    // Greencoat (made at a Sallow anvil): two seconds on one spot, and blows land an eighth lighter till you shift
    if (this.gearSet === 'greencoat' && this.elapsed - this.movedAt > 2) taken = Math.max(1, Math.round(taken * 0.875));
    this.lastHurt = this.elapsed;
    taken = Math.round(taken * (1 + this.harmed('vuln')));
    if (this.gearSet === 'bearskin' && this.hp < this.maxHp / 2) taken = Math.max(1, Math.round(taken * 0.9));
    if (this.gearSet === 'wolfram' && taken > this.maxHp * 0.2) taken = Math.round(taken * 2 / 3);
    // A foe's blow is of its element (data/elements.ts): wards against it on your armour turn some of it
    const fel = foeElement(from.def.type), ward = fel ? this.armour.wards[fel] ?? 0 : 0;
    if (ward > 0) taken = Math.max(1, Math.round(taken * (1 - ward)));
    this.hp -= taken;
    // (a monkey's after your purse as much as you: it's on it when it falls, and what it had before)
    if (from.def.steals && this.save.marks > 0) { const n = Math.min(this.save.marks, 4 + Math.floor(Math.random() * 9)); this.addMarks(-n); from.pocket += n; this.floatAt(this.player.position, 2.8, `-${n} marks`, 'player'); }
    this.horseHurt(taken);
    this.hud.combatLog(`${from.name} hits you for ${taken}${blocked ? ' (blocked)' : ''}.`, 'hurt');
    // A blow mid-cast sets the spell back a little, a couple of times at most (data/combat.ts PUSHBACK)
    if (this.spell && this.spell.pushes < PUSHBACK.max) { this.spell.t = Math.max(0, this.spell.t - PUSHBACK.secs); this.spell.pushes++; }
    // Verdigris: below half, a shell of green copper closes over you (data/trophies.ts)
    if (this.trophy === 'verdigris' && this.hp > 0 && this.hp < this.maxHp / 2 && this.elapsed - (this.trophyAt.verdigris ?? -999) >= 20) {
      this.trophyAt.verdigris = this.elapsed;
      this.kit.addShield(this.maxHp * 0.2, 8);
      this.particles.burst(tmpV2.copy(this.player.position).setY(this.player.position.y + 1), '#7ac8a0', 24);
      this.floatAt(this.player.position, 2.6, 'Shed shell', 'heal');
    }
    // Agnes: a blow rings, and everything close by is stunned (data/trophies.ts)
    if (this.trophy === 'agnes' && this.hp > 0 && this.elapsed - (this.trophyAt.agnes ?? -999) >= 20) {
      this.trophyAt.agnes = this.elapsed;
      for (const o of this.enemies) if (o.alive && !o.warded && o.pos.distanceTo(this.player.position) < 5) o.stun = Math.max(o.stun, 1.5);
      this.particles.burst(tmpV2.copy(this.player.position).setY(this.player.position.y + 1.4), '#ffd890', 24);
      this.floatAt(this.player.position, 2.7, 'Answered', 'heal');
      this.sfx('perfect', 0.9);
    }
    // The Wide Water (the Sallow King's Root's set): below a third, a quarter of your health back, once a minute
    if (this.gearSet === 'wide' && this.hp > 0 && this.hp < this.maxHp / 3 && this.elapsed - this.wideAt >= 60) {
      this.wideAt = this.elapsed;
      this.healSelf(this.maxHp * 0.25);
      this.particles.heal(this.player.position);
    }
    // Whitehair: a blow that would fell you leaves you standing, once every three minutes
    if (this.hp <= 0 && this.trophy === 'whitehair' && this.elapsed - (this.trophyAt.whitehair ?? -999) >= 180) {
      this.trophyAt.whitehair = this.elapsed;
      this.hp = 1;
      this.iframes = 3;
      this.particles.burst(tmpV2.copy(this.player.position).setY(this.player.position.y + 1.2), '#e8f4ff', 34);
      this.floatAt(this.player.position, 2.8, 'Came down white', 'heal');
      this.sfx('levelUp', 0.5);
    }
    // What the blow leaves behind (data/effects.ts)
    if (!this.inflictions.has(from.base)) this.inflictions.set(from.base, inflictionOf(from.base));
    const inf = this.inflictions.get(from.base);
    if (inf && Math.random() < inf.chance) this.harm(inf.id, inf.secs);
    // In the Cockpit nobody dies: a duellist's blow that leaves you at a quarter, and you yield
    if (this.activities.duels.playerHit(from, this.hp, this.maxHp)) this.hp = Math.max(this.hp, 1);
    // The Rust Queen's gauntlets give a third of it back; the sexton's helm wards you below half health
    if (fx.has('thorns') && from.alive) this.dealDamage(from, taken * 0.33, false, true);
    else if (this.armour.thorns > 0 && from.alive) this.dealDamage(from, taken * this.armour.thorns, false, true);
    if (fx.has('glassward') && this.hp > 0 && this.hp < this.maxHp / 2 && this.elapsed - this.glassAt > 60) {
      this.glassAt = this.elapsed;
      this.kit.addShield(this.maxHp * 0.2, 8);
      this.floatAt(this.player.position, 2.6, 'Warded', 'heal');
    }
    this.lastCombat = this.elapsed;
    this.dismount();
    this.hitAnim = 0.3;
    this.sfx('hurt');
    this.rig.addShake(0.25);
    this.floatAt(this.player.position, 2.2, `-${taken}`, 'player');
    this.hud.hurt(taken / this.maxHp);
    const away = tmpV.subVectors(this.player.position, from.pos).setY(0).normalize();
    if (!this.kit.steady()) this.player.velocity.addScaledVector(away, 5);
    // (whatever's just hit you matters more than a dummy)
    if (!this.target?.alive || (this.target.def.anchored && !from.def.anchored)) this.target = from;
    if (this.action || this.craftAction) this.cancelActions();
    if (this.hp <= 0) this.die();
  }

  /** Caught by the ground itself (a vent, a falling stone): so much of your health. Rolling clear, or a
   *  shield, saves you; armour doesn't. */
  private hurtByGround(share: number, at: THREE.Vector3, what: string): void {
    if (this.dead || this.iframes > 0) return;
    const taken = Math.round(this.kit.incoming(this.maxHp * share));
    if (taken <= 0) { this.floatAt(this.player.position, 2.2, 'Absorbed', 'heal'); return; }
    this.hp -= taken;
    this.dismount();
    this.hitAnim = 0.3;
    this.sfx('hurt');
    this.rig.addShake(0.3);
    this.floatAt(this.player.position, 2.2, `-${taken}`, 'player');
    this.hud.hurt(taken / this.maxHp);
    const away = tmpV.subVectors(this.player.position, at).setY(0);
    if (away.lengthSq() < 0.01) away.set(Math.sin(this.player.yaw), 0, Math.cos(this.player.yaw));
    if (!this.kit.steady()) this.player.velocity.addScaledVector(away.normalize(), 6);
    if (this.action || this.craftAction) this.cancelActions();
    if (this.hp <= 0) { this.hud.system(`${what}: you went down.`); this.die(); }
  }

  /**
   * How long you stay down before coming round: a minute when there's anyone up and about near you to
   * help you up (GW2's and ESO's way), a few seconds when you're alone; a dungeon's raise has its own.
   */
  private downFor = 3.5;
  /** What last struck you, and when (the isle's result names who put you down). */
  private lastFoe: Enemy | null = null;
  private lastFoeAt = -99;
  private die(): void {
    // (in god mode, the trailer's and the tester's, nothing puts you down: hazards and drowning included)
    if (this.dev.god) { this.hp = this.maxHp; return; }
    // (on the isle you're out of the match, not down: you watch the rest, game/Survival.ts)
    if (this.survival.onPlayerDown(this.elapsed - this.lastFoeAt < 3 ? this.lastFoe : null)) return;
    // (in the Arena at Verandah you yield, and nobody's hurt: game/Bouts.ts)
    if (this.bouts.onPlayerDown()) { this.hp = 1; return; }
    // (in the Quarrel you're on your back a few seconds, then up at your own end: game/Quarrel.ts)
    if (this.quarrelT?.onPlayerDown()) { this.hp = 1; return; }
    // (a spell gathering is lost, and the attack stops)
    this.spell = null; this.autoFoe = null; this.queuedSkill = -1;
    this.hud.combatLog(this.elapsed - this.lastFoeAt < 3 && this.lastFoe ? `Knocked out by ${this.lastFoe.name}.` : 'Knocked out.', 'hurt');
    this.hp = 0;
    this.dead = true;
    this.deadTimer = 0;
    const P = this.player.position;
    this.downFor = this.dungeons.raising ? 9 : this.online.online && this.online.standingNear(P.x, P.z, 40) > 0 ? 60 : 3.5;
    this.attack = null;
    this.cancelActions();
    this.endDialogue();
    this.player.locked = true;
    this.hud.setDeath(true, this.downFor > 10 ? this.downFor : 0);
    this.sfx('death');
  }

  /** Up again where you fell (a healer's work), with this share of your health. */
  private raise(share: number): void {
    if (!this.dead) return;
    this.sfx('heal'); this.sfx('levelUp', 0.35); // (breath back, and the light of it)
    this.dead = false;
    this.player.locked = false;
    this.hp = Math.max(1, Math.round(this.maxHp * share));
    this.hud.setDeath(false);
    this.iframes = 1.2;
  }

  private respawn(): void {
    this.sfx('heal', 0.8);
    this.harms.clear();
    this.dead = false;
    this.player.locked = false;
    this.hp = Math.round(this.maxHp * 0.6);
    // Back on your feet at the start of the group dungeon you're in; in a public dungeon or delve, at its way in;
    // anywhere else, at the nearest waymark (owner 2026-11-07: "when you die you should resurrect at the closest
    // waymark; in a dungeon, at the entrance, unless revived by a teammate or henchman")
    const fell = this.player.position.clone();
    const start = this.dungeons.respawnAt() ?? this.activities.fellIn(fell)?.door ?? null;
    const land = landAt(fell.x);
    const camp = this.war.wakeAt(fell.x, fell.z);
    // (one you've found: owner 2026-12-31, "you should respawn at the nearest waypoint youve discovered". Somebody who's found
    // none in this land yet still gets the nearest there is, sooner than be sent back over the sea)
    const here = waymarks().filter((w) => landAt(w.x) === land && (w.z >= 4096) === (fell.z >= 4096)).sort((a, b) => Math.hypot(a.x - fell.x, a.z - fell.z) - Math.hypot(b.x - fell.x, b.z - fell.z));
    const near = start ? null : (camp && waymarks().find((w) => w.id === camp)) || (here.find((w) => !!this.flag(w.id)) ?? here[0] ?? null);
    // (or at the infirmary you asked to keep a bed for you, in this land: there, mended)
    const bed = INFIRMARY_BY_ID.get(String(this.flag('bind') ?? ''));
    if (!start && bed && landAt(bed.bed[0]) === land && (!near || Math.hypot(bed.bed[0] - fell.x, bed.bed[2] - fell.z) < Math.hypot(near.x - fell.x, near.z - fell.z))) {
      this.hp = this.maxHp;
      // From far off, they carry you in while the place loads round you (a ward's floor isn't there until
      // its ground is: arriving before it, you'd fall through); from near, you're simply there
      if (Math.hypot(bed.bed[0] - this.player.position.x, bed.bed[2] - this.player.position.z) > 96) {
        this.hud.setDeath(false);
        this.target = null;
        this.save.pos = [bed.bed[0], bed.bed[1] + 0.05, bed.bed[2]];
        this.save.yaw = Math.PI;
        this.save.hour = this.world.sky.hour;
        this.save.hp = this.hp;
        this.arriving = bed.name;
        this.arrivingBy = 'dungeon';
        this.arrivingSub = 'They carried you in. You wake on your feet, mended.';
        this.startPlay(false, `Carried to ${bed.name}…`);
        return;
      }
      this.player.teleport(bed.bed[0], bed.bed[1], bed.bed[2]);
    } else if (start) this.player.teleport(start[0], start[1], start[2]);
    else if (near) {
      // where a traveller by waymark arrives; from far off, the place loads round you first
      const at: [number, number, number] = [near.ax, (near.ay ?? heightAt(near.ax, near.az) + 1) + 0.5, near.az];
      if (Math.hypot(at[0] - fell.x, at[2] - fell.z) > 96) {
        this.hud.setDeath(false);
        this.target = null;
        this.save.pos = at; this.save.yaw = near.ry; this.save.hour = this.world.sky.hour; this.save.hp = this.hp;
        this.arriving = near.name ?? 'the waymark';
        this.arrivingBy = 'dungeon';
        this.arrivingSub = 'You come round at the waymark.';
        this.startPlay(false, `Back to ${near.name ?? 'the waymark'}…`);
        return;
      }
      this.player.teleport(at[0], at[1], at[2]);
    } else this.player.teleport(152.5, 19, 185.5);
    this.player.standClear();
    this.rig.snap(this.player.position);
    this.target = null;
    this.hud.setDeath(false);
    for (const e of this.enemies) if (e.alive && e.state !== 'idle') e.state = 'return';
  }

  // =================================================================== Frame
  private moveVector(): THREE.Vector3 {
    const f = this.input.held('KeyW') || this.input.held('ArrowUp') ? 1 : 0;
    const b = this.input.held('KeyS') || this.input.held('ArrowDown') ? 1 : 0;
    const l = this.input.held('KeyA') || this.input.held('ArrowLeft') ? 1 : 0;
    const r = this.input.held('KeyD') || this.input.held('ArrowRight') ? 1 : 0;
    const yaw = this.rig.yaw;
    const fwd = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const v = fwd.multiplyScalar(f - b - this.input.moveY).addScaledVector(right, r - l + this.input.moveX);
    if (this.input.leftDown && this.input.rightDown) v.add(new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)));
    if (v.lengthSq() > 1) v.normalize();
    if (this.sneaking) v.multiplyScalar(0.5);
    return v;
  }

  /** Camera and model for character select (model faces the camera) and the creator (drag to turn, two framings). */
  private menuFrame(dt: number): void {
    const m = this.previewModel!;
    const d = STAGE.dir;
    // The square's chunk may still be loading when the model is placed: keep it on the ground.
    const V = this.world.voxels;
    if (V.isLoaded(STAGE.x, STAGE.z)) m.root.position.y = V.groundBelow(STAGE.x, 40, STAGE.z);
    const base = m.root.position;
    const face = Math.atan2(d.x, d.z);
    const creator = this.mode === 'creator';
    // (a fair morning, the sun on their face: nobody should have to choose a hair colour at dusk)
    if (creator) { this.world.sky.hour = 9.5; this.morning = true; }
    m.root.rotation.y = creator ? face + this.previewSpin - (this.showing ? 0.45 : 0) : face + Math.sin(this.elapsed * 0.35) * 0.18;
    this.showFrame(dt);
    // (framed for the figure as it stands: everyone is scaled by FIGURE)
    const h = (m.look.height ?? 1) * FIGURE;
    const close = creator && this.creatorView === 'face';
    const right = new THREE.Vector3(d.z, 0, -d.x);
    const pos = base.clone().addScaledVector(d, creator ? (close ? 1.62 : this.showing?.armoured ? 3.9 : 3.4) : 4.5).add(new THREE.Vector3(0, (close ? 1.8 : 1.35) * h, 0));
    const look = base.clone().add(new THREE.Vector3(0, (close ? 1.6 : 1.05) * h, 0));
    // In the creator the options panel covers the left of the screen, so frame the model right of centre.
    if (creator && innerWidth <= innerHeight && !close) { pos.addScaledVector(d, 1.5); look.y -= 1.35 * h; } // (and upright, the bottom half)
    if (creator && innerWidth <= 860 && innerWidth > innerHeight) look.addScaledVector(right, (close ? -0.7 : -1.5)); // (a phone on its side: the panel has the left half)
    if (creator && innerWidth > 860) look.addScaledVector(right, close ? -0.28 : this.showing?.armoured ? -0.1 : -0.54); // (a calling has a card on the right as well)
    // On a narrow screen the character list runs across the top: stand back and aim higher so the model sits below it
    if (!creator && innerWidth <= 860) { pos.addScaledVector(d, 0.4); pos.y += 0.25 * h; look.y += 0.85 * h; }
    if (!this.menuCam) this.menuCam = { pos: pos.clone(), look: look.clone() };
    const k = 1 - Math.exp(-dt * 5);
    this.menuCam.pos.lerp(pos, k);
    this.menuCam.look.lerp(look, k);
    this.camera.position.copy(this.menuCam.pos);
    this.camera.lookAt(this.menuCam.look);
  }

  /** Graphics watchdog: the renderer's frame count, and how long it has stood still. */
  private gfxFrame = -1;
  private gfxStuck = 0;

  /**
   * If the GPU drops the WebGL context (a phone rotating, the app going to the background, a driver
   * reset) and it doesn't come back, three.js quietly stops drawing and the world goes black. Save,
   * and reload once; if it happens again straight away, say so instead of reloading in a loop.
   */
  private watchGraphics(dt: number): void {
    const f = this.renderer.info.render.frame;
    if (f !== this.gfxFrame || document.hidden) { this.gfxFrame = f; this.gfxStuck = 0; return; }
    this.gfxStuck += dt;
    if (this.gfxStuck < 2.5) return;
    this.gfxStuck = -1e9; // once
    let last = 0;
    try { last = Number(sessionStorage.getItem('everrealm.gfxReset') ?? 0); } catch { /* none */ }
    if (Date.now() - last < 30000) { this.hud.system('The graphics stopped drawing. Reloading the page will bring them back; your progress is saved.'); return; }
    try { sessionStorage.setItem('everrealm.gfxReset', String(Date.now())); } catch { /* none */ }
    if (this.mode === 'play') this.persist();
    location.reload();
  }

  private frame(dt: number): void {
    this.elapsed += dt;
    // (off the field, on the title and character screens, the pad works the menus)
    this.pad?.poll(dt, this.mode !== 'play');
    this.watchGraphics(dt);
    const w = this.canvasResize();
    void w;
    if (!this.world || !this.built) { this.renderer.render(this.scene, this.camera); return; }
    const timeScale = 60 / Math.max(1, this.save.settings.dayLength);

    if (this.cinema?.on) { this.cineFrame(dt); return; }
    if (this.mode !== 'play') {
      this.orbit += dt * 0.05;
      if (this.mode === 'intro' && this.intro) {
        this.introFrame(dt);
        this.player.update(dt, new THREE.Vector3(), 0, false);
        this.player.model.setState('idle');
        this.player.model.update(dt, 0);
      } else if (this.previewModel) {
        this.menuFrame(dt);
      } else {
        const cx = 166, cz = 186;
        this.camera.position.set(cx + Math.cos(this.orbit) * 46, 40, cz + Math.sin(this.orbit) * 46);
        this.camera.lookAt(cx, 22, cz);
      }
      const focus = this.startPending || this.mode === 'intro' ? this.player.position.clone() : new THREE.Vector3(166, 19, 184);
      if (this.menuPending && this.autoEnter) {
        // Back from a crossing: into the world at once
        this.menuPending = false;
        const id = this.autoEnter;
        this.autoEnter = null;
        this.selectCharacter(id);
        if (id) setLastPlayed(id);
        this.front.hide();
        this.startPlay(false, 'Coming home…');
      } else if (this.menuPending && this.world.chunks.isReady(STAGE.x, STAGE.z, 2)) { this.menuPending = false; (window as unknown as { __loadLog?: [string, number][] }).__loadLog?.push(['menu', Math.round(performance.now() - this.loadT0)]); this.showMenu(); }
      this.world.update(dt, focus, this.elapsed, timeScale * 0.3);
      if (this.startPending && this.world.chunks.isReady(focus.x, focus.z, 2)) {
        // Drop the player onto solid ground if the saved height is stale
        const g = this.world.voxels.groundBelow(focus.x, Math.max(focus.y + 1, 0) + 0.5, focus.z);
        const top = this.world.voxels.topSolid(focus.x, focus.z) + 1;
        // Post-cart arrivals always stand on the real ground at the stop; nothing should be overhead there.
        if ((this.arriving && this.arrivingBy !== 'dungeon') || this.world.voxels.solidAt(focus.x, focus.y + 0.2, focus.z) || focus.y - g > 30) this.player.teleport(focus.x, top, focus.z);
        if (this.startPending.fresh) this.beginIntro();
        else this.finishStart(false);
        return;
      }
      for (const n of this.npcs) { const at = n.placed || n.built ? n.pos : tmpV.set(n.def.schedule[0].at[0], 0, n.def.schedule[0].at[1]); if (this.world.voxels.isLoaded(at.x, at.z) && Math.hypot(at.x - this.camera.position.x, at.z - this.camera.position.z) < 110) n.update(dt, this.world.sky.hour, this.camera.position); }
      // On the menus: only people present for this character, and nobody wandering into the portrait. (And only those near
      // enough to be seen: everyone and every creature in the world was being drawn, twenty-four thousand pieces a frame,
      // which on a slower machine made "Finding your feet" minutes long.)
      const eye = this.camera.position, seen = (p: THREE.Vector3) => (p.x - eye.x) ** 2 + (p.z - eye.z) ** 2 < 90 * 90;
      if (this.mode === 'title' || this.mode === 'creator') {
        for (const n of this.npcs) {
          const p = n.pos;
          n.shown = n.built && seen(p) && (!n.def.when || n.def.when(this)) && (!this.previewModel || Math.hypot(p.x - STAGE.x, p.z - STAGE.z) > 8);
        }
      } else for (const n of this.npcs) n.shown = n.built && seen(n.pos) && (!n.def.when || n.def.when(this));
      for (const e of this.enemies) if (!seen(e.pos)) e.model.root.visible = false;
      for (const a of this.animals) a.update(dt, this.camera.position);
      this.particles.update(dt);
      this.audio.musicContext({ theme: this.mode === 'intro' ? 'greenwake' : 'title', combat: false });
      this.input.endFrame();
      this.renderer.render(this.scene, this.camera);
      return;
    }

    if (this.hitstop > 0) { this.hitstop -= dt; dt *= 0.15; }
    this.save.playTime += dt;
    this.handleInput(dt);
    this.devPanel.update(dt);
    this.updatePlayer(dt);
    this.updateGather(dt);
    this.updateCraft(dt);
    this.tickResearch(dt);
    // (Dave's companion body steps aside while the bout's Dave fights: game/Reckoning.ts)
    if (this.dungeons.run || this.reckoning.active || this.bouts.fighting || this.quarrelT?.fighting) { if (this.companions.body) this.companions.body.model.root.visible = false; }
    else { if (this.companions.body) this.companions.body.model.root.visible = true; this.companions.update(dt); }
    if ((this.compJobsClock += dt) > 5) { this.compJobsClock = 0; this.compJobsTick(); if (this.player.position.z >= 4096) this.hallGone(); }
    if ((this.compSelfClock += dt) > 1) { this.compSelfClock = 0; this.compSelfTick(); }
    this.bouts.update(dt);
    this.airport.update(dt, this.player.position);
    this.quarrelT?.update(dt);
    if (this.reckoning.active) { if (this.reckoning.tooFar()) { this.reckoning.cancel(); this.hud.system('You walked away. The fight is off, for now.'); } else this.reckoning.update(dt); }
    this.updateQuests(dt);

    const P = this.player.position;
    const ctx = {
      player: P,
      playerAlive: !this.dead,
      playerInvulnerable: this.iframes > 0 || this.kit.hidden(),
      playerSwimming: this.player.swimming,
      level: this.level('melee'),
      noise: this.hunting.noise(),
      eyes: this.expeditions.quiet ? 0 : (1 - this.linePassive('pw_saynothing')) * this.murk,
      slowFade: 1 - this.linePassive('pw_itholds'),
      hitPlayer: (d: number, from: Enemy) => this.hitPlayer(d, from),
      sound: (name: 'growl' | 'squelch' | 'skitter' | 'swing', at: THREE.Vector3) => this.soundAt(name, at, 0.8),
      allies: (at: THREE.Vector3, r: number) => this.enemies.filter((o) => o.alive && !o.def.anchored && o.pos.distanceTo(at) < r),
      landed: (at: THREE.Vector3, r: number, from: Enemy) => this.blastMark(at, r, from),
    };
    for (const e of this.enemies) {
      if (!this.world.voxels.isLoaded(e.pos.x, e.pos.z)) { e.model.root.visible = false; continue; }
      const d = e.pos.distanceTo(P);
      if (d > 90 && e.state !== 'dead' && e.questTag !== 'sv') { e.model.root.visible = false; continue; }
      e.model.root.visible = e.state !== 'dead' || e.model.root.visible;
      e.update(dt, this.boarding.ctxFor(e, ctx) ?? this.survival.ctxFor(e, ctx) ?? this.dungeons.ctxFor(e, ctx) ?? this.activities.escorts.ctxFor(e, ctx) ?? this.activities.ctxFor(e, ctx) ?? this.raisedCtx(e, ctx) ?? this.shared.ctxFor(e, ctx) ?? ctx);
      if (e.interrupted) { e.interrupted = false; this.floatAt(e.pos, 2.8, 'Interrupted!', 'crit'); this.sfx('hitHeavy', 0.6); }
      if (e.resisted) { e.resisted = false; this.floatAt(e.pos, 2.6, 'Resisted', 'dodge'); }
      this.foeDid(e);
      characterDetail(e.model.root, e.pos.distanceTo(this.camera.position));
    }
    // Foes called up by a summoner, fallen or sent back, are cleared away
    for (const e of this.enemies) if (e.master && e.gone) this.dropCalled(e);
    let make = 2; // (new bodies this frame: a town's worth at once would be felt)
    for (const n of this.npcs) {
      const home = n.def.schedule[0].at;
      // (their own ground first: most of the world's people are nowhere near, and that's the cheaper thing to ask)
      if (!n.def.aboard && !this.world.voxels.isLoaded(home[0], home[1])) { if (n.placed || n.shown) { n.shown = false; n.placed = false; } continue; }
      if (n.def.when && !n.def.when(this)) { n.shown = false; n.placed = false; continue; }
      if (n.def.looks) n.wear(n.def.looks(this));
      // (somebody who's had a few: round and round, never quite over, with a catch now and then)
      if (n.def.sways && n.built) { const t = this.elapsed, k = n.def.sways(this) ? 1 : 0, R = n.model.root.rotation; R.z = k * (Math.sin(t * 1.15) * 0.06 + Math.sin(t * 2.7) * 0.018); R.x = k * (Math.cos(t * 0.95) * 0.045 + Math.max(0, Math.sin(t * 0.41) - 0.85) * 0.5); }
      // An NPC not yet placed still sits at the origin, so only its home chunk matters until it is.
      if (!this.world.voxels.isLoaded(home[0], home[1]) || (n.placed && !this.world.voxels.isLoaded(n.pos.x, n.pos.z))) { n.shown = false; n.placed = false; continue; }
      if (!n.placed) { n.place(this.world.sky.hour); n.placed = true; this.evenings.settle(n); }
      if (n.inside || this.hoopsT?.hides(n.def.id)) { n.shown = false; continue; }
      if (!n.built && !n.def.aboard) { const d = Math.hypot(n.pos.x - P.x, n.pos.z - P.z); if (d > 130 || (d > 24 && make-- <= 0)) continue; }
      n.shown = true;
      n.update(dt, this.world.sky.hour, P);
      characterDetail(n.model.root, n.pos.distanceTo(this.camera.position), STREET_JOIN);
      if (n.striking && n.pos.distanceTo(P) < 18) {
        const t = n.model.stateTime % 0.7;
        if (t < dt * 1.01) {
          this.soundAt('anvil', n.pos, 0.6, 1.4);
          this.particles.sparks(tmpV.set(185.4, 20.1, 179.6), 6);
        }
      }
    }
    this.npcMusic();
    this.activities.update(dt);
    this.dungeons.update(dt);
    this.breakables.update(dt);
    this.tower?.update(dt);
    this.arena?.update(dt);
    this.survival.update(dt);
    if (this.survivalOut) this.hp = this.maxHp; // (out and watching: nothing touches you, and the bar says so)
    this.survival.tick();
    this.setPieces.update(dt, this, this.player.position);
    this.hargrove.update(dt);
    if (!this.dead && !this.inInstance()) this.scenes.update(dt);
    this.shared.update(dt);
    // Out of a cleared dungeon with a click, not a walk back to the ladder
    const cleared = !!this.dungeons.run?.done;
    if (cleared !== this.leaveShown) { this.leaveShown = cleared; this.hud.setLeaveButton(cleared ? `Leave ${this.dungeons.run!.def.name}` : null, () => this.dungeons.leave()); }
    this.hazards.update(dt);
    this.sendGuildParts(dt);
    this.stables.update(dt, P);
    this.postStations.update(dt, P);
    this.wallWatch.update(dt, P);
    // (nobody goes in to bed with the year still to come in)
    this.crowd.update(dt, P, this.camera.position, this.newYear.out ? 17 : this.world.sky.hour, !!this.dialogue || this.dead, this.newYear.out || this.world.sky.weather.snow ? 0 : this.world.sky.weather.precip);
    this.neighbours.update(dt); this.evenings.update(dt); this.manners.update(dt); this.trespass.update(dt); this.skyScenes.update(dt); this.chronicle.update(dt); this.councils.update(dt); this.families.update(dt); this.expeditions.update(dt); if (this.expeditions.dusk !== null) { setStoryHour(this.expeditions.dusk); this.exDusk = true; } else if (this.exDusk) { this.exDusk = false; setStoryHour(null); }
    this.races.update(dt);
    if ((this.anglT -= dt) <= 0) { this.anglT = 1; this.anglTick(); }
    if (this.mode === 'play') this.doubloons.update(dt);
    this.roadfolk.update(dt, P, this.camera.position, this.enemies, this.elapsed, !!this.dialogue || this.dead);
    this.hunting.update(dt);
    this.projects.update(dt);
    this.roadHalts.update(dt, this.camera.position, !!this.dialogue || this.dead);
    this.horseTheft.update(dt);
    this.prisonCart.update(dt);
    this.checkFeats(dt);
    this.waymarkStones.update(P, this.elapsed);
    this.festivals.update(dt, P);
    this.seasons.update(dt, P);
    this.newYear.update(dt);
    if (this.falling) { if (this.player.swimming) this.landIn(); else if (this.player.onGround && (this.falling += dt) > 6) this.falling = 0; }
    this.better.update(dt); this.buggies.update(dt); this.golf.update(dt); this.hoopsHere.update(dt);
    this.fair.update(dt, this.world.sky.night);
    this.frost.update(dt, this.world.sky.night);
    this.gatherings.update(dt);
    // Gammer's Homecoming (data/content/gammerHome.ts): everyone in Morrow is told when she comes in off Conch Key
    {
      const hc = homecoming().on;
      if (hc !== this.homecomingWas) {
        if (hc && this.homecomingWas !== undefined && landAt(this.player.position.x, this.player.position.z) === 'morrow') {
          this.hud.system('Gammer has come in off Conch Key, and the round is done: the Homecoming is on in the Long Room on her back. The Back\'s boat is at Conch Key quay; all are welcome aboard.');
          this.sfx('bell', 0.4);
        }
        this.homecomingWas = hc;
      }
    }
    this.dragonPass.update(dt);
    this.skyLights.update(dt);
    this.farming.update(dt);
    this.garden.update(dt);
    // your stock at home, about the yard: hens round the coop, the ewes and the cow by their trough
    const herdKey = this.garden.herds().map((h) => h.k + h.x + ',' + h.z).join(';');
    if (herdKey !== this.herdKey) {
      this.herdKey = herdKey;
      for (const pt of this.pets.filter((q) => q.own)) if (pt.a) { this.scene.remove(pt.a.model.root); this.animals = this.animals.filter((x) => x !== pt.a); }
      this.pets = this.pets.filter((q) => !q.own);
      for (const h of this.garden.herds()) { const d = HERDS[h.k]; for (let i = 0; i < d.head; i++) this.pets.push({ kind: d.animal, x: h.x + 0.5 + (i - 1) * 1.2, z: h.z + 2, r: d.animal === 'chicken' ? 3 : 4, pal: {}, a: null, own: true }); }
    }
    // Trying something on: it comes off when you walk on, close the shop, or after half a minute
    if (this.trying) {
      const t = this.trying;
      t.t += dt;
      t.mount?.update(dt, 0);
      if (t.t > 30 || this.player.position.distanceTo(t.at) > 0.8 || (!this.hud.isOpen('shop') && t.t > 0.5)) this.endPreview();
    }
    // A boat left at the shore rocks at her mooring; a hired one goes home when the hour's up
    if (this.boat.afloat && !this.boat.aboard) {
      this.boat.place(dt);
      if (this.boat.hired && Number(this.flag('boatHire') ?? 0) < Date.now()) { this.boat.stow(); this.hud.system('Your hour\'s up: Dan\'s boy has rowed the boat back.'); }
    }
    // Every carved face glows brighter as it gets dark
    PUMPKIN_GLOW.emissiveIntensity = 0.3 + this.world.sky.night * 1.4;
    // Viking City's neon: a coloured tube by day, burning after dark
    { const k = 0.35 + this.world.sky.night * 1.5; for (const m of NEON_SIGNS) m.emissiveIntensity = k; }
    this.birds.none = !!this.cinema?.noBirds;
    this.birds.update(dt, P, this.underCover ? 1 : this.world.sky.night);
    this.seaBed.update(dt, P);
    this.seaLife.update(dt, P, this.world.sky.night, this.world.sky.underwater);
    this.breaths();
    this.clues.update(dt, WORLD_THINGS);
    this.storyProps.update(dt, P);
    this.arenaCrowd.update(dt, P);
    if (this.flag('apprentice') !== this.appliedApprentice) this.applyCalling();
    if (this.flag('talentsRedrawn')) {
      this.setFlag('talentsRedrawn', 0);
      this.hud.banner('Talents redrawn', 'Your points are back to spend', true);
      this.hud.system('The talent trees have been redrawn: six tiers each, with ranks, and a capstone that changes how your calling plays. Your old picks are gone and every point is back. Spend them in the journal, under Calling.');
    }
    this.home.update();
    this.cabin.update();
    // The Group Finder's boss clocks run while it's open
    if (this.hud.isOpen('finder') && (this.finderTick += dt) > 1) {
      this.finderTick = 0; this.hud.refresh('finder');
      // the board, every few seconds while the finder's open
      if ((this.lfgAsk -= 1) <= 0) { this.lfgAsk = 5; if (this.online.status === 'online') this.online.lfgList(); }
    } else if (!this.hud.isOpen('finder')) this.lfgAsk = 0;
    this.drawPractice();
    this.lotBuild.update();
    if (!this.dungeons.run) this.houseGuests.update(dt);
    // What you've laid on your lot goes to the realm's book a moment after you stop
    if (this.laidDirty >= 0 && this.elapsed - this.laidDirty > 1.5) {
      this.laidDirty = -1;
      const pl = readPlot(this.flag('plot'));
      if (pl && this.homesBook) this.online.homeBlocks(pl.lot, readLaid(this.flag('lotBlocks')));
      this.persist();
    }
    // A let room's furniture goes when the rent runs out, and comes back when it's paid
    const paid = !!readTenancy(this.flag('flat')) && (readTenancy(this.flag('flat'))!.until > Date.now());
    if (paid !== this.letPaid) { this.letPaid = paid; if (!this.home.visiting) this.home.render(); if (!paid && readTenancy(this.flag('flat'))) this.hud.system('The rent on your room has run out. Your things are safe; pay at the door to get back in.'); }
    this.planner.update();
    this.bank.update();
    if (this.parked && this.parked.model.root.position.distanceTo(this.player.position) < 90) {
      const pm = this.parked.model;
      if (this.isSteed(this.parked.id) && Math.random() < dt / 6) pm.setAnim(this.horseState(this.parked.id).downAt ? 'sit' : pm.anim === 'graze' ? 'idle' : 'graze');
      pm.update(dt, 0);
    }
    this.updateComing(dt);
    if ((this.steedCheck -= dt) <= 0) { this.steedCheck = 0.5; this.refreshSteed(); }
    // The lots round you, as the book has them; a host's door open while you visit them
    if (!this.home.visiting) this.visitLot = null;
    this.syncLots();
    this.halls.sync(this.player.position.x, this.player.position.z);
    this.ferryCalls();
    // Well rested: half an hour of play at a quarter more experience, after a night in your own bed
    const rested = Number(this.flag('rested') ?? 0);
    if (rested > 0) {
      const left = rested - dt;
      this.setFlag('rested', left > 0 ? left : 0);
      if (left <= 0) this.hud.system("The good night's sleep has worn off.");
    }
    this.social.update(dt);
    for (const a of this.animals) {
      const far = a.pos.distanceTo(P) > 90 || !this.world.voxels.isLoaded(a.pos.x, a.pos.z);
      a.model.root.visible = !far;
      if (far) continue;
      a.update(dt, P, this.player.speed);
      characterDetail(a.model.root, a.pos.distanceTo(this.camera.position));
    }
    this.particles.update(dt);
    this.world.update(dt, P, this.elapsed, timeScale);
    // Standing on the ferry's deck, you go where she goes
    {
      // (every ship's carry is asked each frame, so each keeps track of how she's moved since the last)
      // (and the one you're on keeps you: another crossing her bows doesn't pick you off her deck, or knock you down)
      let ride: { pos: THREE.Vector3; turn: number } | null = null, on: typeof this.riding = null;
      for (const f of this.world.boardable) { const r = f.carry(this.player.position, this.player.onGround); if (r && (!ride || f === this.riding)) { ride = r; on = f; } }
      this.riding = on;
      if (ride) this.player.carried(ride.pos, ride.turn);
      // Standing in someone's rowing boat: she takes you with her as they row
      if (!ride && this.player.onGround) for (const r of this.online.remotes.values()) {
        const b = r.boat, was = r.boatPrev;
        if (!b || !was || !overHull(was.x, was.z, was.yaw, P.x, P.z) || Math.abs(P.y - (was.y + BOAT_FLOOR)) > 0.3) continue;
        const dx = P.x - was.x, dz = P.z - was.z, turn = b.rotation.y - was.yaw, c = Math.cos(turn), s = Math.sin(turn);
        this.player.carried(tmpV.set(b.position.x + dx * c + dz * s, b.position.y + BOAT_FLOOR, b.position.z - dx * s + dz * c), turn);
        break;
      }
    }
    // Doors open for anyone walking up to them: you, other players, the villagers
    const movers = [P, ...[...this.online.remotes.values()].map((r) => r.model.root.position), ...this.npcs.filter((n) => n.placed !== false && !n.inside).map((n) => n.pos), ...this.crowd.movers()];
    updateDoors(this.world.doors(), dt, movers, P, (open, at) => this.soundAt(open ? 'doorOpen' : 'doorShut', at, 0.6));
    this.othersHeard();
    this.voyage.update(dt);
    this.sailing.update(dt, P);
    this.updateBoarding(dt);
    this.storms.update(dt);
    this.world.sky.gloom = this.storms.k;
    if (this.horse && !this.dead && !this.lent) { if (this.rideLast) this.rodeOn(Math.hypot(P.x - this.rideLast.x, P.z - this.rideLast.z)); (this.rideLast ??= new THREE.Vector3()).copy(P); } else this.rideLast = null;
    this.updateShipPanel(dt);
    this.rig.ceiling = this.player.underwater ? this.player.waterTop - 0.3 : Infinity; // follow a diver down
    // Walking off from the looking glass closes it
    if (this.mirrorAt && Math.hypot(P.x - this.mirrorAt.at.x, P.z - this.mirrorAt.at.z) > 4) this.glass.shut();
    // (at the helm your eyes are a step back from the wheel and over it; from outside, it's her you look at, not your own head)
    const sh = this.sailing.atHelm ? this.sailing.mine : null, fp = this.rig.firstPerson;
    this.rig.update(dt, sh ? tmpV.copy(P).addScaledVector(sh.fwd, fp ? -0.34 : sh.hull.len * 0.12).setY(P.y + (fp ? 0.16 : 1.4)) : this.golfT?.eye ?? this.hoopsT?.eye ?? (this.horse ? tmpV.set(P.x, P.y + (this.lent ? 0.45 : 0.9), P.z) : P));
    this.easeFov(dt);
    this.helmHands.update(!!sh && fp, sh?.wheeled ? sh.wheel : null, -(sh?.rudder ?? 0), () => this.wornLook());
    const ind = this.world.shared.uIndoor;
    ind.value += ((this.rig.indoor || this.world.roofed > 0.6 ? 1 : 0) - ind.value) * Math.min(1, dt * 4);
    if (this.cine) {
      const c = this.cine, [vx, vy, vz, lx, ly, lz] = c.view, DUR = 7;
      c.t += dt;
      const a = (c.t / DUR) * Math.PI * 1.25 - 0.4, r = 26 + c.t * 2.2;
      this.camera.position.set(vx + Math.cos(a) * r, vy + 10 + Math.sin(c.t * 0.6) * 2, vz + Math.sin(a) * r);
      this.camera.lookAt(lx, ly, lz);
      if (c.t >= DUR) { this.cine = null; this.player.locked = false; this.hud.setHudHidden(false); c.then(); }
    }
    if (this.sceneCam.on) { this.sceneCam.update(dt, this.camera, P, this.dead ? -1 : this.hp); if (!this.sceneCam.on) { this.hud.setCinema(false, true); this.hud.subtitle('', ''); } }
    // Out among the waves the camera keeps its head above them, unless you're under yourself
    if (!this.player.underwater && !this.cine) { const c = this.camera.position; if (c.y < 24 && swellSize(c.x, c.z) > 0.3) { const low = 15.86 + swellAt(c.x, c.z) + (sh && !fp ? 2.6 : 0.55); if (c.y < low && c.y > 9) c.y = low; } }
    this.updateEye(dt);
    this.justice.update(dt);
    // (the water's drawn a little lower than its block's top: an eye in the gap between is out of it)
    { const c = this.camera.position, V = this.world.voxels; this.world.sky.underwater = V.isWater(c.x, c.y, c.z) && V.isWater(c.x, c.y + 0.15, c.z); }
    if (this.world.sky.underwater) {
      const c = this.camera.position, V = this.world.voxels, sky = this.world.sky, d = depthAt(V, c.x, c.z);
      let top = Math.floor(c.y); while (top < c.y + 40 && V.isWater(c.x, top + 1, c.z)) top++;
      sky.waterTop = top + 0.86;
      if (top === 15 || top === 16) { const lift = swellAt(c.x, c.z); if (lift) sky.waterTop = 15.86 + lift; }
      const now = d ? climateAt(c.x, c.z) : 'fresh';
      if (now !== sky.waters) sky.waters = now;
    }
    this.player.model.root.visible = (this.rig.actualDistance > 1.1 || this.justice.busy) && !this.cocky?.active;
    if (this.cocky?.active) this.cocky.aim();
    // In first person you face where you look
    if (this.rig.firstPerson && !this.dialogue && !this.action && !this.craftAction) this.player.yaw = this.rig.yaw - Math.PI;
    this.ambientFx(dt);
    this.respawnNodes();
    this.glintRich();
    this.updateHud(dt);

    this.autosave += dt;
    if (this.autosave > 20) { this.autosave = 0; this.persist(); }
    this.input.endFrame();
    this.emoteWheel.draw(this.renderer, dt);
    // Your character in the pack, while it's open (drawn first; the frame goes over it)
    const dc = this.hud.dollCanvas;
    if (dc?.isConnected && dc.clientWidth) {
      // (the weapon as itself, by its id where it has a model; the shield on the arm)
      const wd = this.save.equip.weapon ? ITEMS[this.save.equip.weapon]?.weapon : undefined;
      this.doll.set(this.wornLook(), wd ? (wd.model ? this.save.equip.weapon! : wd.held) : 'none', this.save.equip.offhand ?? null);
      this.doll.yaw = this.hud.dollYaw += dt * 0.25;
      this.doll.draw(this.renderer, dt, dc);
    }
    this.placeObjectivePin();
    this.drawWorld(dt);
    this.drawHands(dt);
    if (this.debug) {
      this.fpsAcc.t += dt; this.fpsAcc.n++;
      if (this.fpsAcc.t > 0.5) {
        const i = this.renderer.info;
        this.hud.setFps(`${Math.round(this.fpsAcc.n / this.fpsAcc.t)} fps · ${i.render.calls} calls · ${(i.render.triangles / 1000).toFixed(0)}k tris · ${P.x.toFixed(1)}, ${P.y.toFixed(1)}, ${P.z.toFixed(1)}`);
        this.fpsAcc = { t: 0, n: 0 };
      }
    }
  }

  /** How deep under the water the camera is, in blocks (0 above it): for the sound of the rain overhead. */
  private waterAbove(): number {
    if (!this.world?.sky.underwater) return 0;
    const V = this.world.voxels, c = this.camera.position;
    let d = 0;
    while (d < 12 && V.isWater(c.x, c.y + d + 1, c.z)) d++;
    return d + 0.5;
  }

  /** What everyone else was last told of your companion, and when. */
  private compSent = { key: '', at: 0 };
  private sendComp(): void {
    if (!this.online?.online) { this.compSent.key = ''; return; }
    const id = this.companions?.active, body = this.companions?.body;
    const c = id && body ? { name: compShort(id), look: body.model.look, held: this.companions.henchmanOf(id).held, steed: this.companions.steedOf(id) } : null;
    const key = c ? JSON.stringify(c) : 'none';
    if (key === this.compSent.key && this.elapsed - this.compSent.at < 30) return;
    this.compSent = { key, at: this.elapsed };
    this.online.setComp(c as never);
  }

  /** The frame counter in the corner, when the options ask for it. */
  private readonly fpsEl = (() => { const e = document.createElement('div'); e.id = 'fps-meter'; e.style.display = 'none'; document.body.append(e); return e; })();
  private fpsN = 0;
  /** How long the frame rate has been low (ms), for easing the picture off on a slow machine. */
  private slowT = 0;
  private fpsAt = 0;
  private fpsTick(now: number): void {
    this.fpsN++;
    if (now - this.fpsAt >= 500) {
      const fps = (this.fpsN * 1000) / (now - this.fpsAt);
      if (this.save.settings.showFps) this.fpsEl.textContent = `${Math.round(fps)} fps`;
      // (a slow machine: ten seconds under 35 a second with the new light on, and it goes off, once, with word why)
      const cap = this.save.settings.fpsCap ?? 0;
      if (this.mode === 'play' && this.save.settings.finePicture !== false && !this.flag('pictureEased') && (!cap || cap > 40)) {
        this.slowT = fps < 35 ? this.slowT + (now - this.fpsAt) : 0;
        if (this.slowT > 10_000) { this.save.settings.finePicture = false; this.keepVideo(); this.setFlag('pictureEased', 1); this.hud.system('The light shafts, bloom and colour were turned off to keep the game smooth on this computer. Turn them on again in the options (Picture).'); this.persist(); }
      }
      this.fpsN = 0; this.fpsAt = now;
    }
  }

  private canvasResize(): boolean {
    const canvas = this.renderer.domElement;
    const scale = this.save.settings.renderScale;
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * scale;
    const w = Math.max(1, Math.floor(canvas.clientWidth)), h = Math.max(1, Math.floor(canvas.clientHeight));
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(w, h, false);
      this.picture?.resize(w, h, dpr);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      return true;
    }
    return false;
  }

  private handleInput(dt: number): void {
    if (this.cocky?.active) { this.cocky.update(dt); return; } // (a cockerel has two keys' worth of wits, and Escape)
    if (this.eyeLook) return; // looking out of Gammer's eye: Escape and E are its own (updateEye)
    const I = this.input;
    // Dialogue captures number keys and Escape.
    if (this.dialogue) {
      for (let k = 1; k <= 9; k++) if (I.pressedOnce('Digit' + k)) this.hud.dialogueKey(k - 1);
      if (I.pressedOnce('ArrowUp')) this.hud.dialogueMove(-1);
      if (I.pressedOnce('ArrowDown')) this.hud.dialogueMove(1);
      if (I.pressedOnce('Space') || I.pressedOnce('Enter')) this.hud.dialogueKey(-1);
      if (I.pressedOnce('Escape')) this.endDialogue();
      if (this.dialogue && this.dialogue.npc.pos.distanceTo(this.player.position) > 6) this.endDialogue();
      if (I.dragX || I.dragY) this.rig.rotate(I.dragX, I.dragY);
      if (I.wheel) this.rig.zoom(I.wheel);
      return;
    }
    if (this.hoopsT?.running) { this.hoopsT.keys(I); if (I.dragX || I.dragY) this.rig.rotate(I.dragX * 0.4, I.dragY * 0.4); return; }
    if (this.golfT?.running) { this.golfT.keys(I); if (this.golfT.playing) { if (I.dragX || I.dragY) this.rig.rotate(I.dragX, I.dragY); if (I.wheel) this.rig.zoom(I.wheel); return; } }
    if (I.pressedOnce('F8')) this.devPanel.toggle();
    if (this.planner.lot && I.pressedOnce('Escape')) this.planner.close();
    if (this.emoteWheel.open) {
      if (I.pressedOnce('Escape')) this.emoteWheel.back();
      if (this.emoteWheel.held && !this.hud.padIn && !I.held('KeyZ')) this.emoteWheel.letGo();
      else if (!this.emoteWheel.held && I.pressedOnce('KeyZ')) this.emoteWheel.again();
      if (this.dead || this.hud.anyOpen()) this.emoteWheel.close();
    } else if (!(this.sailing.atHelm && this.sailing.mine) && I.pressedOnce('KeyZ')) this.openWheel(true);
    if (this.bank.open && I.pressedOnce('Escape')) this.bank.close();
    if (this._mountPick?.open && I.pressedOnce('Escape')) this._mountPick.close();
    if (this.lotBuild.active) {
      // Building on your lot: E lays the block in hand, X digs out the one you point at
      if (I.pressedOnce('KeyE')) { this.lotBuild.place(); this.hud.refresh('inv'); }
      if (I.pressedOnce('KeyX')) { this.lotBuild.dig(); this.hud.refresh('inv'); }
      if (I.pressedOnce('Escape')) this.lotBuild.stop();
    }
    for (const H of [this.home, this.cabin]) if (H.active) {
      // Arranging the house: E sets the held piece down, R turns it, X picks up the nearest
      if (I.pressedOnce('KeyE')) { H.place(); this.hud.refresh(); this.persist(); }
      if (I.pressedOnce('KeyR')) H.rotate();
      if (I.pressedOnce('KeyX')) { H.pickUp(); this.hud.refresh(); this.persist(); }
      if (I.pressedOnce('Escape')) H.stop();
    }
    if (I.pressedOnce('Escape')) {
      if (!this.devPanel.close() && !this.hud.closeCompanions() && !this.hud.closeBook() && !this.hud.closeAll()) {
        if (this.target) this.target = null;
        else this.hud.show('settings');
      }
      this.currentStation = null;
    }
    if (I.pressedOnce('KeyI') || I.pressedOnce('KeyB')) this.hud.toggle('inv');
    if (I.pressedOnce('KeyK')) this.hud.toggle('skills');
    if (I.pressedOnce('KeyT')) this.hud.toggle('talents');
    if (I.pressedOnce('KeyJ')) this.hud.toggle('journal');
    if (I.pressedOnce('KeyM')) this.hud.toggle('map');
    if (I.pressedOnce('KeyH') && this.save.equip.weapon) { this.sheathed = !this.sheathed; this.sfx(this.sheathed ? 'sheathe' : 'unsheathe', 0.8); }
    if (I.pressedOnce('KeyO')) this.hud.toggle('guild');
    if (I.pressedOnce('KeyP')) this.hud.toggle('finder');
    if (I.pressedOnce('KeyU')) { if (!this.hud.closeCompanions()) this.openCompanions(); }
    const enter = I.pressedOnce('Enter'), slash = I.pressedOnce('Slash');
    if (enter || slash) {
      this.input.down.clear();
      this.hud.openChat((t) => this.say(t), slash && !enter ? '/' : '');
    }
    if (I.dragX || I.dragY) this.rig.rotate(I.dragX, I.dragY);
    if (I.wheel) this.rig.zoom(I.wheel);
    if (this.dead) return;

    if (this.hud.picking) return; // the lock has your hands
    if (this.homePicker.open && this.input.pressedOnce('Escape')) this.homePicker.close();
    if (this.racesT?.bookOpen) { if (this.input.pressedOnce('Escape')) this.racesT.closeBook(); }
    if (this.diveT?.open) { if (this.input.pressedOnce('Escape')) this.diveT.escape(); }
    if (this.tavernT?.open) { if (this.input.pressedOnce('Escape')) this.tavernT.close(); return; } // at a tavern table
    if (this.quartersT?.open) { if (this.input.pressedOnce('Escape')) this.quartersT.close(); return; } // at the Quarters table
    if (I.pressedOnce('KeyN')) this.hud.toggle('music');
    if (this.music.out) {
      const up = I.held('ShiftLeft') || I.held('ShiftRight');
      for (let k = 1; k <= 8; k++) if (I.pressedOnce('Digit' + k)) this.music.key(k - 1, up);
    } else {
      for (let k = 1; k <= 8; k++) if (I.pressedOnce('Digit' + k)) this.useAbility(k - 1);
      // 9 the interrupt, 0 food (as F)
      if (I.pressedOnce('Digit9')) this.useAbility(10);
      if (I.pressedOnce('Digit0')) this.useAbility(9);
      if (I.pressedOnce('KeyQ')) this.useAbility(8);
      if (I.pressedOnce('KeyF')) this.useAbility(9);
    }
    if (I.pressedOnce('Tab')) this.cycleTarget();
    if (I.pressedOnce('KeyG')) this.toggleMount();
    if (I.pressedOnce('KeyL')) {
      const light = this.lightWorn();
      if (!light) this.hud.system('You have no light in your Light slot. Click a torch or a belt lantern in your pack to wear it.');
      else {
        // lit now (or after dark of itself) and put away again: by day as well as by night
        const lit = this.lightLit;
        this.setFlag('lightOff', lit);
        this.setFlag('lightDay', !lit);
        this.hud.system(lit ? 'You put your light away. L takes it out again.' : `You light your ${ITEMS[light].name.toLowerCase()}. L puts it away.`);
        this.sfx(lit ? 'snuff' : 'flint');
      }
    }

    const ePressed = I.pressedOnce('KeyE');
    if (ePressed) {
      if (!this.pullLine()) {
        if (this.candidate && !(this.action && this.action.kind !== 'fish')) this.interact(this.candidate);
        else if (this.action) this.cancelActions();
      }
    }
    if (I.click && (this.rig.firstPerson ? this.frost.click(innerWidth / 2, innerHeight / 2) : this.frost.click(I.click.x, I.click.y))) { /* a snowball */ }
    else if (I.click) {
      if (this.action?.kind === 'fish' && this.pullLine()) return;
      if (this.meetPlayer(I.click.x, I.click.y)) return;
      // (docs/COMBAT.md stage I) A click on a foe targets it; a second click on your target, a tap on a touch screen
      // or a right click attacks it. Nothing else in the world swings: key 1 does. In first person what's under the
      // crosshair is what you click, and a click is a blow, ESO's way.
      const fp = this.rig.firstPerson;
      const picked = fp ? this.fpAim ?? this.pick(innerWidth / 2, innerHeight / 2) : this.pick(I.click.x, I.click.y);
      // (the guard up: any click is a bash, on what's in front of you, as ESO's is)
      if (this.guarding && !this.horse && !(picked instanceof Npc)) { if (picked instanceof Enemy) this.target = picked; this.bash(); }
      else if (picked instanceof Enemy) {
        const again = this.target === picked;
        this.target = picked;
        if (fp || again || document.body.classList.contains('touch')) this.attackFoe(picked);
        else this.sfx('click', 0.4);
      } else if (picked instanceof Npc) {
        if (picked.pos.distanceTo(this.player.position) < 4.5) this.startDialogue(picked);
        else this.hud.system(`${picked.def.name} is too far away to talk to.`);
      } else if (fp && !this.hud.isOpen('map') && !this.horse) {
        if (this.target?.alive) this.attackFoe(this.target); else this.strike();
      }
    }
    if (I.rclick && !this.horse) {
      const picked = this.rig.firstPerson ? this.fpAim : this.pick(I.rclick.x, I.rclick.y);
      if (picked instanceof Enemy) this.attackFoe(picked);
      else if (picked instanceof Npc && picked.pos.distanceTo(this.player.position) < 4.5) this.startDialogue(picked);
    }
    // Moving cancels gathering and crafting.
    const mv = this.moveVector();
    if (mv.lengthSq() > 0.01 && (this.action || this.craftAction)) this.cancelActions();
    if (this.currentStation && this.hud.isOpen('craft')) {
      const st = this.stationAt(this.currentStation);
      if (Math.hypot(st.x - this.player.position.x, st.z - this.player.position.z) > this.stationReach) { this.hud.close('craft'); this.currentStation = null; }
    } else if (!this.hud.isOpen('craft')) this.currentStation = null;
    if (this.hud.isOpen('travel')) {
      // (from where you opened it: the carter in the yard, the boatman, the map room; not the stop's old sign, which
      // stands a good way off from the yard at most stops, so the board shut the moment it opened: owner 2026-11-04, Ansbury)
      const p = POSTS.find((x) => x.id === this.currentPost);
      if (!p || Math.hypot(this.travelAt.x - this.player.position.x, this.travelAt.z - this.player.position.z) > 5) this.hud.close('travel');
    }
    // The letters close when you walk away from the post box, and the book when you leave the broker
    if (this.hud.isOpen('mail') && this.mailAt && Math.hypot(this.mailAt.x - this.player.position.x, this.mailAt.z - this.player.position.z) > 5) this.hud.close('mail');
    // (a broker's book closes when you walk away from the broker, a stall's when you walk away from the stall)
    if (this.hud.isOpen('exchange') && (this.stallOpenAt
      ? Math.hypot(this.stallOpenAt.x - this.player.position.x, this.stallOpenAt.z - this.player.position.z) > 6
      : !this.npcs.some((n) => (n.id === 'wray' || n.id === 'tregear' || n.id === 'pound' || n.id === 'hall_josiah') && n.pos.distanceTo(this.player.position) < 6))) this.hud.close('exchange');
    if (this.hud.isOpen('shop')) {
      if (this.currentShop === 'festival') { if (!this.festivals.stallNear(this.player.position, 6)) this.hud.close('shop'); }
      else if (this.currentShop.startsWith('pedlar_')) { if (!this.roadfolk.pedlarsNear(this.player.position, 6).some((x) => 'pedlar_' + x.id === this.currentShop)) this.hud.close('shop'); }
      else {
        const t = this.npcs.find((n) => n.id === SHOPS[this.currentShop].owner);
        if (!t || t.pos.distanceTo(this.player.position) > 6) this.hud.close('shop');
      }
    }
    void dt;
  }

  /** Another player under the cursor, nearer than anything else in the way. */
  /** What you'd say or do to the player at a point on the screen, in a little menu; false if there's nobody there. */
  private meetPlayer(x: number, y: number, other = this.pickPlayer(x, y)): boolean {
    if (!other) return false;
    const name = other.name;
    this.hud.playerMenu(name, x, y, [
      ...(this.social.isAlly(other.id) ? [] : [{ label: 'Invite to group', act: () => this.social.invite(name) }]),
      ...(this.social.canInviteToGuild && !this.online.remotes.get(other.id)?.guild ? [{ label: 'Invite to guild', act: () => this.social.guildInvite(name) }] : []),
      ...((r) => (r ? this.bouts.challenges(other.id, r.model.root.position.x, r.model.root.position.z) : []))(this.online.remotes.get(other.id)),
      { label: 'Trade', act: () => this.social.ask(name) },
      { label: 'Whisper', act: () => this.hud.openChat((t) => this.say(t), `/w ${name} `) },
      ...(this.social.isFriend(name) ? [] : [{ label: 'Add friend', act: () => this.social.addFriend(name) }]),
      { label: 'Visit their home', act: () => this.online.homeAsk(name) },
      { label: 'Wave', act: () => this.doEmote('wave') },
      this.isIgnored(name) ? { label: 'Stop ignoring', act: () => this.say('/unignore ' + name) } : { label: 'Ignore', act: () => this.say('/ignore ' + name) },
      { label: 'Report…', act: () => this.hud.openChat((t) => this.say(t), `/report ${name} `) },
    ]);
    return true;
  }
  /** On a controller: the player nearest you, if one's within a few steps and ahead of the camera. */
  private meetNear(): boolean {
    const P = this.player.position, d = this.camera.getWorldDirection(new THREE.Vector3());
    let best: { id: number; name: string } | null = null, bd = 7;
    for (const r of this.online.remotes.values()) {
      const c = r.model.root.position, dx = c.x - P.x, dz = c.z - P.z, far = Math.hypot(dx, dz);
      if (far < bd && Math.abs(c.y - P.y) < 4 && dx * d.x + dz * d.z > -0.5) { bd = far; best = { id: r.id, name: r.name }; }
    }
    return !!best && this.meetPlayer(innerWidth / 2, innerHeight / 2, best);
  }

  private pickPlayer(x: number, y: number): { id: number; name: string } | null {
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1), this.camera);
    let best: { id: number; name: string } | null = null, bd = 30;
    for (const r of this.online.remotes.values()) {
      const c = r.model.root.position;
      const hit = ray.ray.intersectSphere(new THREE.Sphere(new THREE.Vector3(c.x, c.y + 1.1, c.z), 0.8), tmpV);
      if (!hit) continue;
      const d = hit.distanceTo(this.camera.position);
      if (d < bd) { bd = d; best = { id: r.id, name: r.name }; }
    }
    return best;
  }

  private pick(x: number, y: number): Enemy | Npc | null {
    const ndc = new THREE.Vector2((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    let best: Enemy | Npc | null = null;
    let bestD = Infinity;
    const test = (obj: THREE.Object3D, center: THREE.Vector3, r: number, ref: Enemy | Npc) => {
      if (!obj.visible) return;
      const s = new THREE.Sphere(center, r);
      const hit = ray.ray.intersectSphere(s, tmpV);
      if (hit) { const d = hit.distanceTo(this.camera.position); if (d < bestD) { bestD = d; best = ref; } }
    };
    for (const e of this.enemies) if (e.alive) test(e.model.root, tmpV2.copy(e.pos).setY(e.pos.y + 0.6), e.def.elite ? 1.4 : 0.9, e);
    for (const n of this.npcs) if (n.shown) test(n.model.root, new THREE.Vector3(n.pos.x, n.pos.y + 1.1, n.pos.z), 0.75, n);
    return best;
  }

  private updatePlayer(dt: number): void {
    const P = this.player;
    for (const k of Object.keys(this.cds) as (keyof typeof this.cds)[]) this.cds[k] = Math.max(0, this.cds[k] - dt);
    this.comboWindow = Math.max(0, this.comboWindow - dt);
    if (this.rollNext && this.cds.roll <= 0) this.roll();
    this.iframes = Math.max(0, this.iframes - dt);
    this.hitAnim = Math.max(0, this.hitAnim - dt);
    this.healAnim = Math.max(0, this.healAnim - dt);
    if (this.skillAnim && (this.skillAnim.left -= dt) <= 0) this.skillAnim = null;
    if (this.doAnim && ((this.doAnim.left -= dt) <= 0 || this.player.speed > 0.6)) this.doAnim = null;
    this.kit.update(dt);

    if (this.quarrelT?.downed && !this.dead) {
      // (on your back in the Quarrel: everyone sees it, nobody has to help)
      P.model.setState('dead'); P.update(dt, new THREE.Vector3(), 0, false); P.model.update(dt, 0);
      this.online.update(dt, { x: P.position.x, y: P.position.y, z: P.position.z, yaw: P.yaw, anim: 'dead', held: 'none', mount: null, pillion: null });
      return;
    }
    if (this.dead) {
      this.deadTimer += dt;
      P.model.setState('dead');
      P.update(dt, new THREE.Vector3(), 0, false);
      P.model.update(dt, 0);
      // (others see you down, so they can come and help you up)
      this.online.update(dt, { x: P.position.x, y: P.position.y, z: P.position.z, yaw: P.yaw, anim: 'dead', held: 'none', mount: null, pillion: null });
      if (this.downFor > 10) this.hud.setDeath(true, this.downFor - this.deadTimer);
      if (this.deadTimer > this.downFor) this.respawn();
      return;
    }

    // Attacks
    if (this.attack) {
      const a = this.attack;
      a.t += dt;
      if (!a.hit && a.t >= a.hitAt) {
        a.hit = true; this.resolveAttack();
        if (this.queuedSkill >= 0) { const q = this.queuedSkill; this.queuedSkill = -1; this.attack = null; this.useAbility(q); }
      }
      if (this.attack && a.t >= a.dur) {
        this.attack = null;
        this.comboWindow = 0.6;
        if (this.queuedStrike) { this.queuedStrike = false; this.cds.strike = 0; this.strike(); }
      }
    }

    // The global cooldown, a cast gathering, a key waiting its turn (docs/COMBAT.md stage I)
    this.updateCasting(dt);

    // Auto-attack (WoW's): on, it swings at your target whenever it's in reach, on the weapon's own timer and
    // through the global cooldown; change target and it goes with you; it stops when the target falls or is let go,
    // or on key 1 again. Out of reach it waits: walk in and it picks up (never a run at the foe on its own).
    if (this.autoFoe) {
      if (this.target && this.target !== this.autoFoe && this.target.alive) this.autoFoe = this.target;
      const e = this.autoFoe, d = Math.hypot(e.pos.x - P.position.x, e.pos.z - P.position.z);
      const bow = this.bowInHand || this.staffCaster, reach = this.attackReach;
      // (at a dummy it stops when you walk off or look away: nothing else would ever stop it)
      if (e.def.anchored) {
        const off = Math.atan2(P.position.x - e.pos.x, P.position.z - e.pos.z) - this.rig.yaw, away = Math.abs(Math.atan2(Math.sin(off), Math.cos(off)));
        if (d > 14 || (d > 3 && away > 1.3)) { this.autoFoe = null; this.target = null; }
      }
      if (!this.autoFoe) { /* let go */ }
      else if (!e.alive || this.target !== e || this.dead || this.horse || this.dialogue || this.action || this.craftAction || d > 40 || this.save.settings.autoAttack === false) this.autoFoe = null;
      // (in reach of a swing, or of a lunge; never while a spell is gathering)
      else if (!this.attack && !this.dash && !this.spell && !this.guarding && P.rolling <= 0 && this.cds.strike <= 0 && (bow ? d <= reach : d <= 3 || !!this.lungeTo(e))) this.strike();
    }

    // Healing
    if (this.healOverTime.left > 0) {
      const h = Math.min(this.healOverTime.left, dt) * this.healOverTime.perSec;
      this.healOverTime.left -= dt;
      this.hp = Math.min(this.maxHp, this.hp + h);
      if (Math.random() < dt * 6) this.particles.heal(P.position);
    }
    const moss = this.fx.has('regrowth');
    if (this.elapsed - this.lastCombat > (moss ? 3 : 6) - this.linePassive('pw_banked') && this.hp < this.maxHp) this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.035 * (moss ? 1.5 : 1) * dt);

    const mv = this.dialogue || this.atFair || this.hoopsT?.rooted ? new THREE.Vector3() : this.moveVector();
    const sprint = this.input.held('ShiftLeft') || this.input.held('ShiftRight');
    // A wagon rolls a little slower than a horse alone
    const haul = this.horse && this.mountLook?.wagon ? 0.85 : 1;
    this.magicka = Math.min(this.maxMagicka, this.magicka + dt * (this.elapsed - this.lastCombat > 3 ? POOLS.magicka.regenCalm : POOLS.magicka.regenFight) * (1 + this.armour.light * 0.05 + this.buffSum('regen')));
    // The guard: held up while V is down (not mounted, swimming, rolling or swinging); it drops when the stamina's gone
    {
      const want = this.input.down.has('KeyV') && !this.hoopsT?.running && !this.horse && !this.player.swimming && this.player.rolling <= 0 && !this.dead && this.mode === 'play' && !this.dialogue && this.energy > 1;
      if (want && !this.guarding) this.sfx('guardUp', 0.8);
      if (want && !this.guarding) { this.guardAt = this.elapsed; this.attack = null; this.queuedStrike = false; }
      this.guarding = want;
      this.player.model.guard = want;
    }
    if (this.energy <= 0.5 && !this.winded) { this.winded = true; this.sfx('pant', 0.7); this.hud.system('You\'re winded. Walk it off.'); }
    else if (this.winded && this.energy >= 50) this.winded = false;
    // (horsemanship: a little more pace each rank, and the gallop tires you less)
    const rank = this.horse ? rideRank(Number(this.flag('rideDist') ?? 0)) : 1;
    if (this.horse && (this.hfxT -= dt) <= 0) { this.hfxT = 1; const mid = this.flag('mount') as string; this.hfx = !this.stolen && !this.lent && mid && this.isSteed(mid) ? horseFx(this.horseState(mid), this.traits(mid)) : { speed: 1, drain: 1 }; }
    const hf = this.horse ? this.hfx : { speed: 1, drain: 1 };
    const sure = (1 + (rank - 1) * RIDE_PACE) * hf.speed * (1 + this.linePassive('pw_seat')), wind = (1 - (rank - 1) * RIDE_WIND) * hf.drain;
    // Master of the Wide Water: stand still two seconds and you take root, and mend a little every second you stay
    if (mv.lengthSq() > 0.01 || this.player.rolling > 0 || this.horse || this.dead) this.movedAt = this.elapsed;
    else if (this.rooted && (this.rootTick -= dt) <= 0) { this.rootTick = 1; if (this.hp < this.maxHp) this.healSelf(this.maxHp * 0.01); }
    let speed = this.horse ? 9.6 * haul * sure : this.winded || this.guarding ? 3.6 : 5.4;
    if (sprint && mv.lengthSq() > 0.01 && this.energy > 1 && !this.winded) { speed = this.horse ? 13 * haul * sure : 8.0; this.energy = Math.max(0, this.energy - dt * (this.gearSet === 'tollriders' ? 7 : 14) * (1 - this.linePassive('pw_roadlegs')) * (this.horse ? 0.6 * wind : 1)); }
    else this.energy = Math.min(100, this.energy + dt * (this.elapsed - this.lastCombat > 3 ? 22 : 12) * (1 + this.armour.wind + this.buffSum('regen') + this.mastery('wind') + this.linePassive('pw_keepon')) * (this.winded ? 0.5 : 1));
    this.tickBuffs(dt);
    this.hud.setBuffs(this.buffList());
    // (a swing doesn't slow your feet; a spell gathering does, and you can't run with one)
    if (this.attack?.kind === 'cleave') speed *= 0.85;
    if (this.spell) speed = Math.min(speed, 5.4) * 0.62;
    if (this.hoopsT?.playing) speed = this.hoopsT.pace();
    speed *= 1 - this.harmed('slow');
    this.tickHarms(dt);
    if (this.horse) this.sky.before(dt, this.input.held('Space'), !this.dialogue && !this.atFair); else this.skyT?.before(dt, false, false);
    if (this.player.flying) speed = this.sky.speed(sprint && this.energy > 1 && !this.winded, sure);
    if (this.dev.fast) speed *= 2.5;
    if (!this.fx.has('mudwalker')) speed *= this.hazards.slow;
    speed *= 1 + this.armour.swift;
    if (this.fx.has('drover') && this.elapsed - this.lastCombat > 3) speed *= 1.12;
    const jump = this.input.pressedOnce('Space') && !this.dialogue && !this.atFair && !this.hoopsT?.running;
    // Moving, jumping, fighting or working puts an instrument away, and ends an emote (the short ones end on their own)
    if (this.music.out && (mv.lengthSq() > 0.01 || jump || this.attack || this.action || this.craftAction || P.swimming || this.horse || this.dead)) this.music.away();
    if (this.emote) {
      this.emote.left -= dt;
      if (mv.lengthSq() > 0.01 || jump || this.attack || this.action || this.craftAction || P.swimming || this.horse || this.hitAnim > 0 || (this.emote.left <= 0 && emoteById(this.emote.id)!.secs > 0)) this.emote = null;
    }
    // Swimming: Space rises, C dives, and underwater you swim where the camera looks
    const wasSwimming = P.swimming;
    P.rise = !this.dialogue && !this.atFair && !this.hoopsT?.running && this.input.held('Space');
    P.sink = !this.dialogue && this.input.held('KeyC');
    // Left Ctrl: sneak, or stand up again (swimming or riding stands you up)
    if (!this.dialogue && this.input.pressedOnce('ControlLeft') && !P.swimming && !this.horse) { this.sneaking = !this.sneaking; this.hud.system(this.sneaking ? 'Sneaking: slower, and seen from half as far. Left Ctrl again to stand.' : 'You stand up.'); }
    if (this.sneaking && (P.swimming || this.horse)) this.sneaking = false;
    P.swimAim = THREE.MathUtils.clamp((0.32 - this.rig.pitch) * 1.2, -1.2, 1.2);
    let fall: number;
    const seat = this.pillion !== null ? this.online.seatOf(this.pillion) : null;
    // (up behind somebody on the wing, a tap of Space isn't getting down)
    if (this.pillion !== null && (!seat || (jump && seat.y - this.world.voxels.groundBelow(seat.x, seat.y + 0.5, seat.z) < 4) || this.dead)) this.leavePillion();
    // On a bench: any step, a jump, a fight or a fall and you're up again
    const stepping = !this.dialogue && ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].some((k) => this.input.held(k));
    if (this.seated && (jump || stepping || this.dead || this.horse || this.elapsed - this.lastCombat < 0.5)) this.standUp();
    this.keepReviving(dt, jump || stepping);
    // Off the cart if you've died or been carried off elsewhere
    if (this.post.active) { const st = this.post.seat(); if (this.dead || Math.hypot(P.position.x - st.x, P.position.z - st.z) > 4) this.endRide(false, true); }
    // Out of the boat if you've died, or been carried off elsewhere (a waymark, a summons)
    if (this.boat.aboard && (this.dead || P.position.distanceTo(this.boat.seat(new THREE.Vector3())) > 3)) this.boat.aboard = false;
    // ...and off a ship's helm the same way
    if (this.sailing.atHelm && this.sailing.mine && (this.dead || P.position.distanceTo(this.sailing.mine.helm(new THREE.Vector3())) > 4)) this.offHelm();
    if (this.post.active) {
      // On the post cart: she goes where she's going; you look about
      const done = this.post.update(dt), st = this.post.seat();
      P.position.set(st.x, st.y, st.z);
      P.velocity.set(0, 0, 0);
      P.yaw = st.yaw;
      P.fallStartY = st.y;
      P.model.root.position.set(st.x, st.y + st.lift, st.z);
      P.model.root.rotation.y = st.yaw;
      fall = 0;
      if (done) this.endRide(true);
      else if (jump) this.endRide(false);
    } else if (this.sailing.mine && this.sailing.atHelm) {
      // At a ship's helm: W and S set and take in sail, A and D the helm, F fires the broadside on the side
      // you're looking toward (Z port, C starboard), Space over the side (game/Sailing.ts)
      const sh = this.sailing.mine, I = this.input, free = !this.dialogue && !this.atFair;
      const sails = free ? (I.pressedOnce('KeyW') || I.pressedOnce('ArrowUp') ? 1 : 0) - (I.pressedOnce('KeyS') || I.pressedOnce('ArrowDown') ? 1 : 0) : 0;
      const turn = free ? (I.held('KeyA') || I.held('ArrowLeft') ? 1 : 0) - (I.held('KeyD') || I.held('ArrowRight') ? 1 : 0) : 0;
      let fire: -1 | 0 | 1 = 0;
      if (free && I.pressedOnce('KeyZ')) fire = -1;
      else if (free && I.pressedOnce('KeyC')) fire = 1;
      else if (free && I.pressedOnce('KeyF')) { const look = this.rig.yaw - Math.PI, off = Math.atan2(Math.sin(look - sh.yaw), Math.cos(look - sh.yaw)); fire = off < 0 ? 1 : -1; }
      // (R: the chasers, bow and stern, data/shipParts.ts)
      this.sailing.steer(dt, sails, turn, fire, free && I.pressedOnce('KeyR'));
      sh.helm(P.position);
      P.velocity.set(0, 0, 0);
      P.yaw = sh.yaw;
      P.fallStartY = P.position.y;
      P.model.root.position.copy(P.position);
      P.model.root.rotation.y = sh.yaw;
      fall = 0;
      if (jump && !sh.lash) this.leaveHelm(null);
    } else if (this.boat.aboard) {
      // Rowing: W and S pull and back the oars, A and D turn her, Space over the side (game/Rowboat.ts)
      const b = this.boat, I = this.input, free = !this.dialogue && !this.atFair;
      const pull = free ? (I.held('KeyW') || I.held('ArrowUp') ? 1 : 0) - (I.held('KeyS') || I.held('ArrowDown') ? 1 : 0) : 0;
      const turn = free ? (I.held('KeyA') || I.held('ArrowLeft') ? 1 : 0) - (I.held('KeyD') || I.held('ArrowRight') ? 1 : 0) : 0;
      b.row(dt, pull, turn);
      b.seat(P.position);
      P.velocity.set(0, 0, 0);
      P.yaw = b.yaw;
      P.fallStartY = P.position.y;
      P.model.root.position.copy(P.position);
      P.model.root.rotation.y = b.yaw;
      fall = 0;
      if (jump) this.leaveBoat(null);
    } else if (this.seated) {
      const s = this.seated;
      P.position.set(s.x, s.y, s.z);
      P.velocity.set(0, 0, 0);
      P.yaw = s.yaw;
      P.fallStartY = s.y;
      P.hold(dt);
      fall = 0;
    } else if (this.pillion !== null && seat) {
      P.seat = seat.lift;
      this.pillionPose = seat.pose;
      P.position.set(seat.x, seat.y, seat.z);
      P.velocity.set(0, 0, 0);
      P.yaw = seat.yaw;
      P.fallStartY = seat.y;
      P.hold(dt);
      fall = 0;
    } else if (this.dash) {
      // A leap arcs; a shadowstep is near enough instant
      const d = this.dash, V = this.world.voxels;
      d.t += dt;
      const k = Math.min(1, d.t / d.dur);
      const wet = V.get(Math.floor(d.tx), Math.floor(d.ty + 1), Math.floor(d.tz)) === B.Water && P.swimming;
      const gy = wet ? d.fy + (d.ty - d.fy) * k : Math.max(d.fy, P.position.y);
      P.position.set(d.fx + (d.tx - d.fx) * k, gy + (d.dur > 0.2 && !wet ? Math.sin(Math.PI * k) * 2.2 : 0), d.fz + (d.tz - d.fz) * k);
      P.velocity.set(0, 0, 0);
      if (k >= 1 && wet) {
        // In the water there's no ground to land on: stop where the leap was going, if there's room
        this.dash = null;
        const tx = Math.floor(d.tx), ty = Math.floor(d.ty), tz = Math.floor(d.tz);
        if (isSolid(V.get(tx, ty, tz)) || isSolid(V.get(tx, ty + 1, tz))) P.position.set(d.fx, d.fy, d.fz);
        this.particles.bubbles(tmpV.copy(P.position).setY(P.position.y + 0.9), 12);
      } else if (k >= 1) {
        this.dash = null;
        // Land where there's room to stand, at the target's height: next to it if the spot itself is
        // taken, back where you started if nowhere near is free. Never up onto a roof or a hilltop.
        const free = (x: number, y: number, z: number) => !isSolid(V.get(x, y, z)) && !isSolid(V.get(x, y + 1, z)) && isSolid(V.get(x, y - 1, z));
        let spot: [number, number, number] | null = null;
        const baseY = Math.round(d.ty);
        search: for (const r of [0, 0.8, 1.5]) for (let a = 0; a < (r ? 8 : 1); a++) {
          const x = Math.floor(d.tx + Math.cos((a * Math.PI) / 4) * r), z = Math.floor(d.tz + Math.sin((a * Math.PI) / 4) * r);
          for (const dy of [0, 1, -1, 2, -2]) if (free(x, baseY + dy, z)) { spot = [x + 0.5, baseY + dy, z + 0.5]; break search; }
        }
        if (spot) P.position.set(spot[0], spot[1], spot[2]);
        else P.position.set(d.fx, d.fy, d.fz);
        this.particles.dust(P.position, 10);
      }
      fall = P.update(dt, new THREE.Vector3(), 0, false);
      // A leap, a step or a spring is never a fall
      fall = 0;
      P.fallStartY = P.position.y;
    } else {
      const grounded = P.onGround;
      // Behind your guard you face what you're guarding against, whichever way you step: your target, else the nearest
      // foe in front of the camera, else straight ahead (owner 2026-12-26: it turned its back as you backed away)
      P.facingHeld = this.rig.firstPerson ? null : this.guarding ? this.guardYaw() : this.fightYaw();
      fall = P.update(dt, mv, speed, jump);
      if (jump && grounded && !P.onGround && !P.swimming && !this.horse) this.sfx('jump', 0.6);
    }
    if (P.swimming !== wasSwimming) document.body.classList.toggle('swimming', P.swimming);
    // The first dive: how fighting works down here
    if (P.underwater && !this.flag('tipDive')) {
      this.setFlag('tipDive', 1);
      this.hud.system('Underwater you fight as you do on land, and your dodge is a kick in any direction. Sea creatures only hunt swimmers: climb out and they leave you be.');
    }
    this.travelled += P.speed * dt;
    if (this.travelled >= 50) { this.dailies.bump('travel', Math.floor(this.travelled)); this.travelled %= 1; }
    document.body.classList.toggle('riding', !!this.horse);
    // After dark or underground, the light you carry: a torch in your free hand (on foot or riding),
    // or the lantern at your belt when a bow fills both hands; L puts it out
    {
      if ((this.darkT -= dt) <= 0) { this.darkT = 0.5; this.underCover = this.world.voxels.topSolid(P.position.x, P.position.z) > P.position.y + 3; }
      // (the light in your Light slot, out after dark of itself, or by day once you've taken it out with L)
      const light = this.lightWorn();
      const want = !!light && !this.flag('lightOff') && (this.world.sky.night > 0.45 || this.underCover || !!this.flag('lightDay')) && !P.swimming && !this.dead && !this.justice.jailed;
      // (a bow, or the Warden's shield, fills the off hand: the light goes to the belt)
      const hand = want && light === 'torch' && !this.bowInHand && !this.shieldHeld && !this.music.out;
      const belt = want && !hand && (light === 'belt_lantern' || light === 'becky_lantern' || this.inv.count('belt_lantern') > 0 || (light === 'torch' && !!this.shieldHeld));
      this.lightLit = hand || belt;
      this.lightShown = hand ? 1 : belt ? 2 : 0;
      P.model.setTorch(hand);
      P.model.setLantern(belt);
      if ((hand || belt) && !this.flag('lightHint')) { this.setFlag('lightHint', 1); this.hud.system('Your light is lit for the dark. Press L to put it away, or to take it out again.'); }
      P.model.setPack(this.flag('hidePack') ? 0 : Number(this.flag('packLook') ?? 0));
      const at = hand ? P.model.torchAt(tmpV2) : belt ? P.model.lanternAt(tmpV2) : null;
      if (at) { this.torchLight.position.copy(at); this.torchLight.intensity = (hand ? 8.5 : 7) + Math.sin(performance.now() * 0.02) * 0.6 + Math.sin(performance.now() * 0.047) * 0.45 + Math.sin(performance.now() * 0.11) * 0.25; /* (lower than it was: right beside the face it burned it white) */ }
      else this.torchLight.intensity = 0;
    }
    if (this.horse) {
      if (P.swimming || !this.roomForHorse()) this.dismount();
      else {
        P.footPosition(this.horse.root.position);
        this.horse.root.rotation.y = P.facing;
        if (!P.flying) this.horse.setAnim(!P.onGround ? 'run' : P.speed > 10.5 ? 'run' : P.speed > 0.4 ? 'walk' : 'idle');
        if (!P.flying) this.horse.update(dt, P.speed);
        characterDetail(this.horse.root, this.horse.root.position.distanceTo(this.camera.position));
        if (P.onGround && P.speed > 9 && Math.random() < dt * 8) this.particles.dust(P.position, 1);
      }
    }
    if (P.position.z >= 4096) this.sky.after(dt);
    this.roadT?.update(dt);
    if (P.position.z >= 4096) this.war.update(dt);
    if (P.position.z >= 8000 || this.washT) this.wash.update(dt);
    if (P.swimming && !wasSwimming && P.velocity.y < -3) {
      this.particles.splash(tmpV.set(P.position.x, P.waterTop, P.position.z), 22);
      this.sfx('splash', 0.8);
    }
    if (P.swimming && !P.underwater && P.speed > 1) {
      this.wakeTimer -= dt;
      if (this.wakeTimer <= 0) {
        this.wakeTimer = 0.28;
        this.particles.ripple(tmpV.set(P.position.x, P.waterTop - 0.05, P.position.z));
        if ((this.strokes = (this.strokes + 1) % 2) === 0) this.sfx('swim', 0.4);
      }
    }
    if (fall > 5 && !this.dev.god) {
      const dmg = Math.round((fall - 4) * 7 * (1 - this.linePassive('pw_downrope')));
      this.hp -= dmg;
      this.floatAt(P.position, 2.2, `-${dmg}`, 'player');
      this.sfx('hurt');
      this.rig.addShake(0.2);
      if (this.hp <= 0) this.die();
    }
    if (fall > 1.5) { this.particles.dust(P.position, 6); this.sfx('land', Math.min(1, fall / 4) * 0.7); this.sfx(this.stepSound(), 0.4); }

    // Footsteps
    if (P.onGround && P.speed > 1) {
      this.stepTimer -= dt * (P.speed / 5);
      if (this.stepTimer <= 0) { this.stepTimer = this.horse ? 0.62 : 0.36; if (this.lent) { /* (it hisses for itself) */ } else if (this.horse) this.audio.mount(this.mountLook?.breed, 'step', 0.6, gives(this.stepSound())); else this.sfx(this.stepSound(), this.sneaking ? 0.16 : P.speed > 6.5 ? 0.62 : 0.46); if (!this.horse && this.armour.heavy > 1 && !this.sneaking) this.sfx('jingle', 0.25 + this.armour.heavy * 0.06); }
    } else if (P.onLadder && Math.abs(P.velocity.y) > 0.5) {
      if ((this.stepTimer -= dt) <= 0) { this.stepTimer = 0.34; this.sfx('rung', 0.6); }
    }
    // Head under, and up again: the plunge, and the breath after a long one
    if (P.underwater !== this.wasUnder) {
      this.wasUnder = P.underwater;
      if (P.underwater) { this.underAt = this.elapsed; this.sfx('dive', 0.7); this.deep.let(P.position.x, P.position.y + 1.2, P.position.z, 46, 1.1, 1.3); } else if (this.elapsed - this.underAt > 3) this.sfx('gasp', 0.8); else this.sfx('swim', 0.6);
    }
    // Your heart, when there's not much of you left
    if (this.hp > 0 && this.hp < this.maxHp * 0.25 && !this.dead) { if ((this.heartT -= dt) <= 0) { this.heartT = 0.75 + (this.hp / this.maxHp) * 1.6; this.sfx('heart', 0.5); } } else this.heartT = 0;

    // Animation state
    const M = P.model;
    this.airT = P.onGround || P.swimming ? 0 : this.airT + dt;
    const aloft = !P.onGround && !P.swimming && (this.airT > 0.15 || P.velocity.y > 0.5);
    // A weapon by its id, so it's drawn as itself (and others see it so); tools by name
    // (the outfit's weapon, if it has one of the same kind: data/looks.ts)
    const wid = shownIn('weapon', this.save.equip.weapon, this.save.flags);
    let held: HeldItem | string = wid ? (ITEMS[wid]?.weapon?.model ? wid : ITEMS[wid]?.weapon?.held ?? 'none') : 'none';
    const hp = this.hoopsT?.playing ? this.hoopsT.pose : null; if (this.hoopsT?.running) held = 'none';
    if (hp) { M.setState(hp.st); M.hoopStyle = hp.style; M.hoopK = hp.k; }
    else if (this.golfSwing !== null) { M.golf = this.golfSwing; M.setState('golf'); held = 'club'; }
    else if (this.lawPose) { M.setState(this.lawPose); held = 'none'; }
    else if (P.rolling > 0) M.setState('roll');
    else if (this.attack) { if (M.state !== 'attack' && M.state !== 'cleave') M.setState(this.attack.kind === 'cleave' ? 'cleave' : 'attack'); }
    else if (this.spell) M.setState('cast');
    else if (this.healAnim > 0) M.setState('heal');
    else if (this.skillAnim) M.setState(this.skillAnim.st);
    // at a tavern table, with the cards in hand (dice and all: the keeper's games are played sat over a hand)
    else if (this.tavernT?.open && !this.horse && P.speed < 0.6) { M.setState('cards'); if (this.tavernT.handsFull) held = 'cards'; }
    else if (this.guarding && !this.horse && !P.swimming && !aloft) M.setState('guard');
    else if (this.sneaking && !this.horse && !P.swimming && !this.attack && !aloft && !this.action && !this.craftAction) M.setState('sneak');
    // (never while you're on the move: a pick at a run stays a run. Owner 2026-12-18, "if you pick a plant it makes you glide")
    else if (this.doAnim && !this.horse && P.speed <= 0.6) { M.setState(this.doAnim.st); held = this.doAnim.st === 'dig' || this.doAnim.st === 'chop' || this.doAnim.st === 'mine' ? 'pickaxe' : 'none'; }
    else if (this.music.out && !this.horse) { M.setState('perform'); held = this.music.out.item; }
    else if (this.emote && !this.horse) { M.setState(this.emote.id); }
    else if (this.action) {
      held = ITEMS[this.action.tool].tool!.held;
      if (this.action.kind === 'fish') M.setState(this.action.phase === 'cast' ? 'fishCast' : 'fishWait');
      else M.setState(this.action.kind === 'mine' ? 'mine' : 'chop');
    } else if (this.craftAction) {
      const st = this.craftAction.station;
      M.setState(st === 'anvil' || st === 'bench' ? 'hammer' : st === 'hearth' ? 'cook' : 'bellows');
      held = st === 'anvil' ? 'hammer' : st === 'furnace' ? 'tongs' : 'none';
    } else if (this.horse || this.pillion !== null) { M.setState(this.horse ? riderPose(this.mountLook) : this.pillionPose); held = 'none'; }
    else if (this.trying?.mount) { M.setState(riderPose(ITEMS[this.trying.id]?.mount)); held = 'none'; }
    else if (this.sailing.atHelm && this.sailing.mine) { M.setState(this.sailing.mine.wheeled ? 'helm' : 'tiller'); M.rudder = this.sailing.mine.rudder; held = 'none'; } // (both hands on her: owner 2026-12-25)
    else if (this.seated || this.boat.aboard || this.post.active) { M.setState('seated'); held = 'none'; }
    else if (this.reviving) { M.setState('kneel'); held = 'none'; }
    else if (P.swimming) M.setState(P.speed > 0.6 || Math.abs(P.velocity.y) > 1.2 ? 'swim' : 'tread');
    else if (aloft) M.setState('jump');
    else if (P.speed > 0.4) M.setState(P.speed > 6.5 ? 'run' : 'walk');
    else M.setState('idle');
    // Sheathed (H): the weapon across the back until you strike or use a skill, which draws it (ESO's)
    if ((this.attack || this.skillAnim) && this.sheathed) { this.sheathed = false; this.sfx('unsheathe', 0.7); }
    const weaponOut = !!wid && held === (ITEMS[wid]?.weapon?.model ? wid : ITEMS[wid]?.weapon?.held ?? 'none');
    // (an emote's done with empty hands: the weapon goes on your back for it)
    if ((this.sheathed || (this.emote && !this.horse)) && weaponOut) { M.setSlung(held); held = 'none'; } else M.setSlung('none');
    M.setHeld(P.swimming && (M.state === 'swim' || M.state === 'tread') ? 'none' : held);
    // The shield on your arm, beside a one-handed weapon that's out (not with a torch in that hand, or in the water)
    M.setOffhand(this.shieldHeld && weaponOut && held !== 'none' && !M.torchLit && !P.swimming ? this.save.equip.offhand! : null);
    M.swimPitch = P.swimPitch;
    M.straddle = this.horse?.girth ?? 0.38;
    if (this.guarding) { const s = Math.sin(P.yaw), c = Math.cos(P.yaw), v = Math.max(0.1, P.speed); M.guardStep.on = (P.velocity.x * s + P.velocity.z * c) / v; M.guardStep.side = (P.velocity.x * c - P.velocity.z * s) / v; }
    if (this.hitAnim > 0.29) M.flinch = 1;
    M.ready = (this.elapsed - this.lastCombat < 5 || !!this.autoFoe) && !this.sheathed && !this.horse && !P.swimming;
    { const w = Math.atan2(P.velocity.x, P.velocity.z) - M.root.rotation.y; M.heading = P.speed > 0.6 && !P.swimming ? Math.atan2(Math.sin(w), Math.cos(w)) : 0; }
    M.swingDur = this.attack?.dur ?? 0;
    M.charge = this.spell ? Math.max(0.01, this.spell.t / this.spell.dur) : 0;
    M.update(dt, P.speed, aloft);
    // The light the edge leaves as a blow goes through
    {
      const a = this.attack, u = a ? a.t / a.dur : this.skillAnim?.st === 'attack' ? M.stateTime / 0.44 : this.skillAnim?.st === 'cleave' ? M.stateTime / 0.58 : -1;
      const spin = a ? a.kind === 'cleave' : this.skillAnim?.st === 'cleave', cutting = !this.rig.firstPerson && (spin ? u > 0.24 && u < 0.84 : u > 0.32 && u < 0.7);
      const el = cutting ? this.weaponElement() : null;
      this.slash.update(dt, cutting && M.edge(this.slashAt.a, this.slashAt.b) ? this.slashAt : null, cutting ? (el ? ELEMENTS[el].color : null) : undefined, spin || a?.combo === 2 || !a ? 1 : 0);
    }
    this.horse?.holdReins(M.state === 'ride' ? M.handsAt(handL, handR) : null);
    // (on the Post, everyone sees the cart go by with you on its bench)
    if (this.post.active) { const w = this.post.where; this.online.update(dt, { x: w.x, y: w.y, z: w.z, yaw: w.yaw, anim: 'seated', held: 'none', mount: POST_CART_KEY, pillion: null }); }
    else this.online.update(dt, { x: P.position.x, y: P.position.y, z: P.position.z, yaw: P.yaw, anim: M.state, held, off: M.offhandKind, mount: this.lent ? this.lent.key : this.horse ? this.mountKeyOf(this.flag('mount') as string) : this.boat.aboard ? 'boat_row' : null, pillion: this.pillion, light: this.lightShown, steed: this.steedShown(), sum: this.kit?.summonsPub() });
    this.sendComp();
    this.music.update();
    this.danceUpdate(dt);
    this.chests.update();
    this.posts.update(dt, P.position);
    this.swimTraining(dt);
    // Your own pet at your heels (data/pets.ts), the one your look names
    const petId = this.save.look.pet && PETS[this.save.look.pet] ? this.save.look.pet : null;
    const petDress = petId ? Game.wornLookOf(this.save).petDress ?? null : null;
    if ((this.companion?.pet ?? null) !== petId || (this.companion && this.companion.dressKey !== JSON.stringify(petDress ?? {}))) {
      const was = this.companion?.pos.clone();
      if (this.companion) this.scene.remove(this.companion.model.root);
      this.companion = petId ? new Companion(petId, was ?? P.position, petDress) : null;
      if (this.companion) this.scene.add(this.companion.model.root);
    }
    this.companion?.update(dt, P.position, P.yaw, (x, z, near) => this.footing(x, z, near));
    if (this.beams.length || this.flying.length || this.scorches.length) this.beamsTick(dt);
    // (someone else petting: the pet nearest them perks up, yours or theirs, as everyone sees)
    if ((this.petCheerT -= dt) <= 0) {
      this.petCheerT = 0.8;
      for (const r of this.online.remotes.values()) {
        if (r.anim !== 'petting') continue;
        const rp = r.model.root.position;
        const pets = [this.companion, ...[...this.online.remotes.values()].map((x) => x.pet)].filter((x): x is Companion => !!x);
        const near = pets.sort((a, b) => a.pos.distanceTo(rp) - b.pos.distanceTo(rp))[0];
        if (near && near.pos.distanceTo(rp) < 2.2) near.cheer();
      }
    }
    // Town pets come and go with you, each keeping its own spot
    for (const pt of this.pets) {
      const d = Math.hypot(pt.x - this.player.position.x, pt.z - this.player.position.z);
      if (!pt.a && d < 90 && this.world.voxels.isLoaded(pt.x, pt.z)) {
        pt.a = new Animal(pt.kind, pt.x, pt.z, pt.r ?? (pt.kind === 'dog' ? 9 : 5), this.world.voxels, undefined, pt.pal);
        this.animals.push(pt.a);
        this.scene.add(pt.a.model.root);
      } else if (pt.a && d > 130) {
        this.scene.remove(pt.a.model.root);
        this.animals = this.animals.filter((x) => x !== pt.a);
        pt.a = null;
      }
    }
    this.books.update(dt);
    this.updateReekFires(dt);
    this.fish.update(dt, this.player.position);

    // Interaction candidate
    this.candidate = this.dialogue || this.atFair || this.hoopsT?.running || this.hud.picking || this.quartersT?.open || this.tavernT?.open || this.racesT?.bookOpen || this.diveT?.open || this.voyage.active || this.justice.busy ? null : this.findCandidate();
    if (this.candidate?.kind === 'ore') {
      this.outline.visible = true;
      this.outline.position.set(this.candidate.ore!.x + 0.5, this.candidate.ore!.y + 0.5, this.candidate.ore!.z + 0.5);
      this.outline.scale.set(1, 1, 1);
    } else if (this.candidate?.kind === 'tree') {
      const t = this.candidate.tree!;
      this.outline.visible = true;
      this.outline.position.set(t.x + 0.5, t.y + 1, t.z + 0.5);
      this.outline.scale.set(1, 2, 1);
    } else this.outline.visible = false;
    (this.outline.material as THREE.LineBasicMaterial).opacity = 0.55 + Math.sin(this.elapsed * 6) * 0.3;

    this.swingBell(dt);
  }

  /** The Ford Bell, swinging after it's rung. */
  private swingBell(dt: number): void {
    const bell = this.world.structures.bell;
    const sw = (bell.userData as { swing?: number }).swing ?? 0;
    if (sw > 0) {
      (bell.userData as { swing: number }).swing = Math.max(0, sw - dt * 0.35);
      bell.rotation.x = Math.sin(this.elapsed * 7) * 0.35 * sw;
    }
  }

  private ambientFx(dt: number): void {
    const P = this.player.position;
    this.smokeTimer -= dt;
    if (this.smokeTimer <= 0) {
      this.smokeTimer = 0.35;
      for (const s of this.world.structures.smoke) if (s.distanceTo(P) < 80) this.particles.smoke(s, this.world.sky.night);
    }
    const hearth = this.world.structures.interactables.find((i) => i.kind === 'hearth')!;
    if (Math.hypot(hearth.x - P.x, hearth.z - P.z) < 40 && Math.random() < dt * 9) this.particles.fire(new THREE.Vector3(hearth.x, hearth.y - 0.4, hearth.z));
    this.fishFx -= dt;
    if (this.fishFx <= 0) {
      this.fishFx = 0.9;
      for (const f of this.world.nodesNear(P.x, P.z).flatMap((b) => b.fish)) if (Math.hypot(f.x - P.x, f.z - P.z) < 40) this.particles.ripple(new THREE.Vector3(f.x + (Math.random() - 0.5), f.y - 0.1, f.z + (Math.random() - 0.5)));
    }
    // Ore glints so rare veins catch the eye without glowing constantly
    if (Math.random() < dt * 2) {
      for (const o of this.world.nodesNear(P.x, P.z).flatMap((b) => b.ores)) {
        if (o.depletedUntil || (o.kind !== 'silver' && o.kind !== 'crystal')) continue;
        if (Math.hypot(o.x - P.x, o.z - P.z) < 18) this.particles.sparks(new THREE.Vector3(o.x + 0.5 + (Math.random() - 0.5) * 0.9, o.y + 0.5 + (Math.random() - 0.5) * 0.9, o.z + 0.5 + (Math.random() - 0.5) * 0.9), 1, '#e8f4ff');
      }
    }
    const waterNear = Math.min(distToPolyline(P.x, P.z, LOWER_WEND).d - 3, Math.hypot(P.x - 94, P.z - 96) * 0.5, riverDist(P.x, P.z) - 4, (coastX(P.z) - P.x) * 0.6);
    const river = Math.max(0, 1 - waterNear / 22);
    const fire = Math.max(this.fireNear, 0);
    this.audio.hear(P.x, P.y + 1.6, P.z, this.rig.yaw + Math.PI);
    const underground = this.world.voxels.topSolid(P.x, P.z) > P.y + 3;
    easeStoryHour(this.storySky?.hour ?? null, dt);
    // Weather follows the region you're in, on a clock every player shares
    const sky = this.world.sky;
    this.weatherT -= dt;
    if (this.weatherT <= 0) {
      this.weatherT = 1;
      this.storySky = this.skyOfStory();
      const own = this.storySky?.rain, w0 = this.storms.weather(weatherAt(regionAt(P.x, P.z).a, sky.hour), P.x, P.z);
      const w = own === undefined ? w0 : { ...w0, precip: own, cloud: own > 0 ? 0.6 + own * 0.4 : 0.1, mist: own * 0.3, snow: false, name: this.storySky!.name ?? (own > 0.6 ? 'Heavy rain' : own > 0 ? 'Rain' : 'Clear') };
      sky.setWeather(w);
      this.hud.setWeather(w.name);
    }
    sky.sheltered = this.world.voxels.topSolid(P.x, P.z) > P.y + 1.9 || roofOver(P.x, P.z) > P.y + 1.9;
    if (!sky.coverAt) {
      // Rain stops at the highest thing over a column that isn't a tree (it comes through the leaves),
      // or under a roof (a roof is a mesh over the walls, not blocks)
      const V = this.world.voxels;
      sky.coverAt = (x, z) => {
        let y = V.topSolid(x, z);
        if (y < 0) return -1e4;
        while (y > 0 && isLeaves(V.get(Math.floor(x), y, Math.floor(z)))) y--;
        // (and at the top of any water: snow lay on the beds of lakes and rivers)
        // (by the blocks, not the waves on them: that was most of what a storm cost the processor)
        while (V.get(Math.floor(x), y + 1, Math.floor(z)) === B.Water) y++;
        return Math.max(y + 1, roofOver(x, z));
      };
    }
    const wet = sky.weather.snow ? 0 : sky.weather.precip;
    if (wet > 0.75 && !underground && this.storms.k < 0.2 && Math.random() < dt / 25) {
      sky.flash = 1;
      setTimeout(() => this.sfx('thunder', 0.8), 600 + Math.random() * 2200);
    }
    this.listenT -= dt;
    if (this.listenT <= 0) { this.listenT = 1; this.listen(P, sky.night, sky.sheltered); }
    this.audio.ambience(dt, { night: sky.night, river, fire, underground, inTown: this.currentRegion === 'hollin' || (this.scape.crowd ?? 0) > 0, rain: underground ? 0 : wet * (sky.sheltered ? 0.6 : 1), ...this.scape, seas: P.y < 60 ? Math.min(1, swellSize(P.x, P.z) * 0.7) : 0, gale: Math.max(this.storms.k, sky.whiteout * (sky.sheltered ? 0.2 : 0.45)), spout: this.storms.roar, underwater: this.waterAbove() });
    this.soundmarks ??= new Soundmarks(this.audio, () => { const S = this.world.structures, at = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3()); return [{ kind: 'mill' as const, ...xyz(at(S.sails)) }, { kind: 'wheel' as const, ...xyz(at(S.wheel)) }]; });
    WORKS_TIME.fast = this.save.flags.rdTenEnd === 'six' ? 0 : 10;
    this.soundmarks.update(dt, P, sky.hour, wet, Math.max(sky.weather.mist ?? 0, this.storms.k), underground);
    this.audio.musicContext({ theme: this.musicTheme(underground), combat: this.inCombat(), boss: this.bossFight(), land: landAt(this.player.position.x, this.player.position.z) });
  }

  /** Inkholm's relit reek-fires (data/inkholm.ts): flames on the hearth and a glow, built near the player. */
  private reekFlames = new Map<string, THREE.Group>();
  private reekGlow: THREE.Texture | null = null;
  private updateReekFires(dt: number): void {
    const P = this.player.position;
    for (const r of REEKS) {
      const on = !!this.flag('reekLit:' + r.id) && Math.hypot(P.x - r.x, P.z - r.z) < 150;
      let f = this.reekFlames.get(r.id);
      if (on && !f) {
        f = new THREE.Group();
        const flame = fireMaterial(), core = flame;
        for (let i = 0; i < 4; i++) {
          const c = new THREE.Mesh(flameCard(0.8 - i * 0.1, 1.5 + (i % 2) * 0.4, 0, 0, i * 0.7), i === 3 ? core : flame);
          c.position.set(Math.cos(i * 2.1) * 0.18, 0.4, Math.sin(i * 2.1) * 0.18);
          f.add(c);
        }
        if (!this.reekGlow) {
          const cv = document.createElement('canvas'); cv.width = cv.height = 64;
          const x = cv.getContext('2d')!, gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
          gr.addColorStop(0, 'rgba(255,190,110,0.85)'); gr.addColorStop(1, 'rgba(255,140,60,0)');
          x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
          this.reekGlow = new THREE.CanvasTexture(cv);
        }
        const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.reekGlow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
        glow.scale.setScalar(5.5); glow.position.y = 1.3;
        f.add(glow);
        f.position.set(r.x + 0.5, heightAt(r.x, r.z), r.z + 0.5);
        this.scene.add(f);
        this.reekFlames.set(r.id, f);
      } else if (!on && f) { this.scene.remove(f); this.reekFlames.delete(r.id); f = undefined; }
      if (!f) continue;
      const t = this.elapsed;
      f.children.forEach((c, i) => { if (c instanceof THREE.Mesh) { c.scale.y = 0.85 + Math.sin(t * 9 + i * 1.7) * 0.18; c.rotation.y += dt * (1 + i * 0.3); } });
      if (Math.random() < dt * 3) this.particles.sparks(tmpV.set(f.position.x, f.position.y + 1.4, f.position.z), 2, '#ffd080');
    }
  }

  /**
   * Underground in a dungeon or a delve, the minimap shows its plan (ui/interiorMap.ts): redrawn when
   * you've gone far enough to need more of it, a level up or down, or every five seconds (a gate opens).
   */
  private interiorT = 0;
  private updateInterior(P: THREE.Vector3): void {
    const under = this.world.voxels.topSolid(P.x, P.z) > P.y + 3 && (!!this.dungeons.run?.spawned || this.activities.undergroundSite(P, 70) !== null || !!this.tower?.run);
    if (!under) { this.hud.interior = null; return; }
    const I = this.hud.interior, [x0, z0] = interiorOrigin(P.x, P.z);
    this.interiorT -= 0.2;
    if (I && I.x0 === x0 && I.z0 === z0 && Math.abs(Math.floor(P.y + 0.1) - I.y) < 2 && this.interiorT > 0) return;
    this.interiorT = 5;
    this.hud.interior = interiorMap(this.world.voxels, P.x, P.y, P.z);
  }

  /**
   * A group dungeon's fragment (data/keys.ts): now and then off a creature in its country, more often an
   * elite, and off its own creatures inside more often still.
   */
  /** (a region with more than one dungeon in it gives a fragment of any of them) */
  private fragRegions: Map<string, string[]> | null = null;
  private fragmentDrop(e: Enemy, reg: string): void {
    const run = this.dungeons.run;
    if (run && e.questTag === 'dungeon') { const k = KEY_OF[run.def.id]; if (k && Math.random() < FRAG_CHANCE.inside) this.give(k.frag, 1); return; }
    if (e.questTag) return;
    if (!this.fragRegions) {
      this.fragRegions = new Map();
      for (const k of DUNGEON_KEYS) { const d = DUNGEON_BY_ID[k.dungeon]?.door; if (!d) continue; const r = regionAt(d[0], d[2]).a, l = this.fragRegions.get(r); if (l) l.push(k.frag); else this.fragRegions.set(r, [k.frag]); }
    }
    const own = this.fragRegions.get(reg), frag = own?.[Math.floor(Math.random() * own.length)];
    if (frag && Math.random() < (e.def.elite ? FRAG_CHANCE.elite : FRAG_CHANCE.common)) this.give(frag, 1);
  }

  private fireNear = 0;
  /** Everyone under the water lets a breath go now and then: you, your companion and your friends. */
  private breaths(): void {
    const V = this.world.voxels, one = (who: object, x: number, y: number, z: number, mine: boolean) => {
      if (!V.isWater(x, y, z)) { this.breathAt.delete(who); return; }
      const due = this.breathAt.get(who);
      if (due === undefined) { this.breathAt.set(who, this.elapsed + 2 + Math.random() * 2); return; }
      if (this.elapsed < due) return;
      this.breathAt.set(who, this.elapsed + 3.2 + Math.random() * 2);
      this.deep.let(x, y, z, 7 + Math.floor(Math.random() * 6), 0.16, 1.1);
      if (mine) this.sfx('breathOut', 0.45); else this.soundAt('breathOut', { x, y, z }, 0.35);
    };
    const P = this.player.position, yaw = this.player.yaw, fp = this.rig.firstPerson;
    // (in first person they go up past the edge of what you see, not through the middle of it)
    one(this.player, P.x + Math.sin(yaw) * (fp ? 0.55 : 0.3), P.y + (fp ? 1.35 : 1.55), P.z + Math.cos(yaw) * (fp ? 0.55 : 0.3), true);
    for (const r of this.online.remotes.values()) { const at = r.model.root.position; if (at.distanceToSquared(P) < 900) one(r, at.x, at.y + 1.55, at.z, false); }
    const mate = this.companions?.body?.model.root.position; if (mate && mate.distanceToSquared(P) < 900) one(this.companions, mate.x, mate.y + 1.55, mate.z, false);
    // Swimming hard leaves a trail
    if (this.player.underwater && this.player.speed > 4 && Math.random() < 0.18) this.deep.let(P.x, P.y + 0.5, P.z, 1, 0.5, 0.6);
  }
  /** What the feet are on (yours, or anyone's): grass, stone, boards, gravel, sand, snow, or shallow water. */
  private stepSound(P: THREE.Vector3 = this.player.position): Sfx {
    const V = this.world.voxels;
    if (floodOver(P.x, P.y, P.z) || V.get(Math.floor(P.x), Math.floor(P.y + 0.1), Math.floor(P.z)) === B.Water) return 'stepWater';
    if (snowUnder(P.x, P.y, P.z)) return 'stepSnow';
    const ix = Math.floor(P.x), iz = Math.floor(P.z);
    let under = V.get(ix, Math.floor(P.y - 0.1), iz);
    if (under === B.Air) under = V.get(ix, Math.floor(P.y - 1.1), iz);
    // (the Amberwold's grass is under a season of leaves; every other block's in world/ground.ts)
    if (under === B.Air || under === B.Grass) return this.scape.bed === 'autumn' ? 'stepLeaves' : 'stepGrass';
    return stepOn(under);
  }

  /** What's round the listener, for the ambience, looked at once a second: sea, woods, falls, a crowd. */
  private listen(P: THREE.Vector3, night: number, sheltered: boolean): void {
    const V = this.world.voxels;
    let sea = 0, wood = 0, n = 0, sx = 0, sz = 0;
    const flame = nearestFlame(P, 11);
    this.fireNear = flame ? Math.min(1, 1.15 - flame.d / 11) : 0;
    // (which way the river is: the nearest it comes, looking round you)
    let riverAt = this.scape.riverAt ?? 0, close = 1e9;
    const rd = (x: number, z: number) => Math.min(distToPolyline(x, z, LOWER_WEND).d - 3, Math.hypot(x - 94, z - 96) * 0.5, riverDist(x, z) - 4);
    if (rd(P.x, P.z) < 26) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, d = rd(P.x + Math.sin(a) * 6, P.z + Math.cos(a) * 6); if (d < close) { close = d; riverAt = a; } }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      for (const r of [9, 26, 48]) {
        const x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r;
        n++;
        if (heightAt(Math.floor(x), Math.floor(z)) < SEA - 1) { sea++; sx += Math.cos(a) / r; sz += Math.sin(a) / r; }
        const top = V.topSolid(x, z);
        const id = top > 0 ? V.get(Math.floor(x), top, Math.floor(z)) : 0;
        if (LEAF_BLOCKS.has(id)) wood++;
      }
    }
    const town = this.towns.find((t) => Math.hypot(t.x - P.x, t.z - P.z) < t.r);
    this.scape = {
      coast: Math.min(1, (sea / n) * 2.2), forest: Math.min(1, (wood / n) * 4),
      falls: Math.max(0, 1 - Math.hypot(P.x - 94, P.z - 95) / 38),
      crowd: town ? (night < 0.5 ? (town.r > 100 ? 1 : 0.6) : sheltered ? 0.9 : 0.1) : 0,
      indoors: sheltered,
      riverAt, seaAt: sx || sz ? Math.atan2(sx, sz) : undefined, fireAt: flame?.at, fallsAt: Math.atan2(94 - P.x, 95 - P.z),
      dawn: this.world.sky.hour > 4.8 && this.world.sky.hour < 8, dusk: this.world.sky.hour > 18 && this.world.sky.hour < 20.5,
      bed: this.currentRegion === 'hollin' ? 'vale' : (() => { const r = regionAt(P.x, P.z); return REGION_BED[r.t < 0.5 ? r.a : r.b] ?? 'vale'; })(),
    };
  }

  /** Theme for where the player is and the time of day. */
  /**
   * The music for where the player is: underground, a festival green, indoors in a town, then the
   * place itself (each town and the big landmarks have their own), and otherwise the region by day
   * and the night theme after dark.
   */
  private musicTheme(underground: boolean): ThemeId {
    // Underground: the dungeon's or delve's own piece, if it's one of them
    if (underground) return UNDER_THEME[this.dungeons.run?.def.id ?? ''] ?? UNDER_THEME[this.activities.undergroundSite(this.player.position) ?? ''] ?? 'deep';
    const P = this.player.position;
    const near = (x: number, z: number, r: number) => Math.hypot(P.x - x, P.z - z) < r;
    const place: ThemeId | null = this.currentRegion === 'hollin' ? 'hollin'
      : near(ALDERMERE.cx, ALDERMERE.cz, 95) ? 'ansbury'
      : near(GULL.coast - 34, GULL.z, 50) ? 'harbour'
      : near(WORKS.cx, WORKS.cz, 50) ? 'works'
      : near(TEMPLE.x, TEMPLE.z, 45) ? 'kirk'
      : near(COLD.x, COLD.z, 40) || near(CAMP.x, CAMP.z, 30) || near(708, 572, 30) ? 'hearth'
      : near(bigIsle().x, bigIsle().z, 70) ? 'holms'
      : null;
    // Morrow's and Serra's towns (data/regionMusic.ts): their own pieces, taking turns
    const away = place ? null : PLACE_MUSIC.find((q) => near(q.x, q.z, q.r)) ?? null;
    if (((place || away) && this.festivals.stallNear(P, 14)) || this.frost.near(P)) return 'festival';
    // a hard moment in the story: the lament, for as long as it asked
    if (this.storyMusic && this.storyMusic.until > this.elapsed) return this.storyMusic.theme;
    // In the air over Serra, the Island Post's own
    if (this.player.flying && !this.player.onGround) return 'skyward';
    // Aboard Gammer, her own
    if (GammerIsle.over(gammerPose(), P.x, P.y, P.z, this.player.onGround)) return GAMMER_MUSIC[Math.floor(Date.now() / 480000) % GAMMER_MUSIC.length];
    // the ruins and abandoned keeps, and the strange places (the stone rings, the wonders, the views)
    if (!place && !away) {
      const spot = this.musicSpot(P);
      if (spot) return spot;
    }
    if (((place && place !== 'holms' && place !== 'kirk') || away) && this.world.sky.sheltered) return 'inn';
    const turn = Math.floor(Date.now() / 480000);
    if (place) { const all = [place, ...(PLACE_PIECE[place] ?? [])]; return all[turn % all.length]; }
    if (away) return away.themes[turn % away.themes.length];
    // Out of sight of land (on a ship, or swimming a long way): the open sea
    if (this.openSea(P)) return SEA_MUSIC[turn % SEA_MUSIC.length];
    // After dark, each land its own night
    const land = landAt(P.x, P.z);
    if (this.world.sky.night > 0.65) { const nights = NIGHT_MUSIC[land]; return nights[turn % nights.length]; }
    // First light and evening have pieces of their own in the Counties (further off, the land's own music goes on)
    const h = this.world.sky.hour;
    if (land === 'counties' && h >= 5.6 && h < 7.8) return 'dawn';
    if (land === 'counties' && h >= 18.4 && h < 20.2) return 'dusk';
    // Out in the country, the region's own theme and its long piece take turns, eight minutes each
    const own = this.regionTheme(), r = regionAt(P.x, P.z), pieces = REGION_PIECE[r.t < 0.35 ? r.a : r.b] ?? [];
    const all = [own, ...pieces];
    return all[turn % all.length];
  }

  /** Whether there's nothing but sea for 120 blocks round (looked at once a second, for the music). */
  private openSeaAt = { t: -1, v: false };
  private openSea(P: THREE.Vector3): boolean {
    if (Math.abs(this.elapsed - this.openSeaAt.t) < 1) return this.openSeaAt.v;
    let v = heightAt(Math.floor(P.x), Math.floor(P.z)) < SEA - 2;
    for (let i = 0; v && i < 12; i++) for (const r of [50, 120]) if (heightAt(Math.floor(P.x + Math.cos(i * Math.PI / 6) * r), Math.floor(P.z + Math.sin(i * Math.PI / 6) * r)) >= SEA - 1) { v = false; break; }
    this.openSeaAt = { t: this.elapsed, v };
    return v;
  }

  /** The story's music for a while (the lament, at a hard moment): game/quests ask for it with storyTheme. */
  private storyMusic: { theme: ThemeId; until: number } | null = null;
  storyTheme(theme: ThemeId, seconds = 150): void { this.storyMusic = { theme, until: this.elapsed + seconds }; }
  /** Ruins (a broken tower, a mossy or red-stone ruin, a fort) or a strange place (a stone ring, a wonder, a vista) near you. */
  private _musicSpots: { x: number; z: number; theme: ThemeId; r: number }[] | null = null;
  private musicSpot(P: THREE.Vector3): ThemeId | null {
    const spots = (this._musicSpots ??= this.world.sites.flatMap((s) => {
      if (s.ring) return [{ x: s.x, z: s.z, theme: 'wonder' as ThemeId, r: 34 }];
      const k = s.act?.kind as string | undefined;
      if (k === 'wonder' || k === 'vista') return [{ x: s.x, z: s.z, theme: 'wonder' as ThemeId, r: 40 }];
      if (s.ruin) return [{ x: s.x, z: s.z, theme: 'ruins' as ThemeId, r: 40 }];
      return [];
    }));
    for (const s of spots) if (Math.hypot(s.x - P.x, s.z - P.z) < s.r) return s.theme;
    return null;
  }

  /** In a fight with something big: an elite, a story boss or a world boss nearby and awake. */
  private bossFight(): boolean {
    return this.enemies.some((e) => e.alive && e.def.elite && (e.state === 'chase' || e.state === 'windup' || e.state === 'attack') && e.pos.distanceTo(this.player.position) < 30);
  }

  /** Region theme; Hollindale by default. */
  private regionTheme(): ThemeId {
    const p = this.player.position;
    const r = regionAt(p.x, p.z);
    return REGION_THEME[r.t < 0.35 ? r.a : r.b];
  }

  private inCombat(): boolean {
    if (this.dead) return false;
    if (this.elapsed - this.lastCombat < 5) return true;
    return this.enemies.some((e) => e.alive && (e.state === 'chase' || e.state === 'windup' || e.state === 'attack') && e.pos.distanceTo(this.player.position) < 22);
  }

  private floatAt(pos: THREE.Vector3, height: number, text: string, cls: string, color?: string): void {
    // (the floating numbers of a fight, off in the options; what people say stays)
    if (this.save.settings.combatText === false && cls !== 'chatter' && /^[-+]?\d/.test(text)) return;
    const fwd = this.camera.getWorldDirection(new THREE.Vector3());
    if (tmpV.set(pos.x, pos.y + height, pos.z).sub(this.camera.position).dot(fwd) < 0.5) return;
    const v = tmpV.set(pos.x, pos.y + height, pos.z).project(this.camera);
    if (v.z > 1) return;
    this.hud.floater((v.x * 0.5 + 0.5) * window.innerWidth, (-v.y * 0.5 + 0.5) * window.innerHeight, text, cls, color);
  }

  /**
   * Banks, places to craft, merchants and stables, for the maps: in places you've found. A workshop's
   * stations (furnace, anvil, bench, hearth) show as one badge with what's there.
   */
  private serviceList: MapMarker[] | null = null;

  private serviceSeen = -1;
  private serviceAt = 0;
  private serviceMarkers(): MapMarker[] {
    // (worked out again on a new discovery, and every half minute, so a merchant who opens up for a quest shows)
    if (this.serviceList && this.serviceSeen === this.save.discovered.length && performance.now() - this.serviceAt < 30_000) return this.serviceList;
    // (found: near a place you've found; or, for one in no named place at all, like Verandah's taverns, once you've been in its region)
    const near = (p: { x: number; z: number; r: number }, x: number, z: number) => Math.hypot(p.x - x, p.z - z) < p.r + 30;
    const found = (x: number, z: number) => {
      const named = places().filter((p) => p.kind === 'place' && near(p, x, z));
      return named.length ? named.some((p) => this.save.discovered.includes(p.id)) : this.save.discovered.includes('region:' + regionAt(x, z).a);
    };
    const out: MapMarker[] = [];
    for (const t of WORLD_THINGS) if (t.id.startsWith('bank:') && found(t.x, t.z)) out.push({ x: t.x, z: t.z, kind: 'service', svc: 'bank', label: 'Bank' });
    const shops: { x: number; z: number; n: string[] }[] = [];
    for (const ws of this.worldStations) {
      if (!found(ws.x, ws.z)) continue;
      const near = shops.find((c) => Math.hypot(c.x - ws.x, c.z - ws.z) < 10);
      const nm = ws.station === 'bench' ? 'workbench' : ws.station === 'hearth' ? 'cook fire' : ws.station;
      if (near) { if (!near.n.includes(nm)) near.n.push(nm); } else shops.push({ x: ws.x, z: ws.z, n: [nm] });
    }
    for (const c of shops) out.push({ x: c.x, z: c.z, kind: 'service', svc: 'craft', label: 'Crafting: ' + c.n.join(', ') });
    // The altars where you unlearn skill points (owner 2026-11-13: "wheres the temples and chapels where you respec")
    for (const site of sitePlan().sites) {
      const alt = site.props.find((pr) => pr.altar);
      if (alt && found(alt.x, alt.z)) out.push({ x: alt.x, z: alt.z, kind: 'service', svc: 'temple', label: site.name || `${CHAPEL_TOWN[site.id.replace(/^out-/, '')] ?? 'The'} chapel` });
    }
    if (found(TEMPLE.x, TEMPLE.z)) out.push({ x: TEMPLE.x + 0.5, z: TEMPLE.z + 0.5, kind: 'service', svc: 'temple', label: 'Glass Kirk' });
    // (shops are found by their owner, not by an id that happens to match: inns, taverns, Counting Houses, still-rooms
    // and builders' yards are keyed 'inn_…', 'tavern_…' and so on, and never showed; fixed 2026-12-12)
    const byOwner = new Map<string, (typeof SHOPS)[string]>();
    for (const s of Object.values(SHOPS)) if (s.owner && !byOwner.has(s.owner)) byOwner.set(s.owner, s);
    for (const n of this.npcs) {
      const shop = SHOPS[n.def.id] ?? byOwner.get(n.def.id), games = GAMING_BY_NPC.get(n.def.id);
      if ((!shop && !games) || (n.def.when && !n.def.when(this))) continue;
      // (where they stand at midday, which is where they trade, not wherever their first schedule line puts them)
      const sch = n.def.schedule, noon = sch.find((e) => e.from <= 12 && 12 < e.to) ?? sch[0];
      const [hx, hz] = noon.at;
      // (a tavern whose keeper runs the games says so on the map)
      if (found(hx, hz)) out.push({ x: hx, z: hz, kind: 'service', svc: games ? 'tavern' : 'shop', label: games ? games.house : shop!.name });
    }
    for (const st of STABLES) if (found(st.x, st.z)) out.push({ x: st.x, z: st.z, kind: 'service', svc: 'stable', label: st.name });
    this.serviceList = out;
    this.serviceSeen = this.save.discovered.length;
    this.serviceAt = performance.now();
    return out;
  }

  private mapMarkers(full = false): MapMarker[] {
    const out: MapMarker[] = [];
    for (const q of this.questMarkers()) out.push({ x: q.p.x, z: q.p.z, kind: q.giver ? 'giver' : 'quest', label: q.label, sub: q.sub, focus: q.focus });
    for (const n of this.npcs) {
      // Only people who are there (see NpcDef.when), in places the player has found.
      const [hx, hz] = n.def.schedule[0].at, x = n.placed ? n.pos.x : hx, z = n.placed ? n.pos.z : hz;
      // (the little map asks every frame, and only shows what's near)
      if (!n.def.title || (!full && Math.hypot(x - this.player.position.x, z - this.player.position.z) > 160) || (n.def.when && !n.def.when(this))) continue;
      if (!places().some((p) => p.kind === 'place' && this.save.discovered.includes(p.id) && Math.hypot(p.x - hx, p.z - hz) < p.r + 30)) continue;
      out.push({ x, z, kind: 'npc', label: full ? n.def.name.split(' ')[0] : undefined });
    }
    for (const pd of this.roadfolk.pedlarsNear(this.player.position, 95)) out.push({ x: pd.pos.x, z: pd.pos.z, kind: 'npc', label: full ? pd.name.split(' ')[0] : undefined });
    if (!full) for (const e of this.enemies) if (e.alive && (!e.def.game || e.atBay) && e.pos.distanceTo(this.player.position) < 55) out.push({ x: e.pos.x, z: e.pos.z, kind: e.def.elite ? 'elite' : 'enemy' });
    for (const r of this.online.remotes.values()) out.push({ x: r.model.root.position.x, z: r.model.root.position.z, kind: this.social.isAlly(r.id) ? 'ally' : 'other', label: full || this.social.isAlly(r.id) ? r.name : undefined });
    if (full) for (const p of POSTS) if (this.save.discovered.includes(p.place)) out.push({ x: p.x, z: p.z, kind: 'post', label: p.name });
    out.push(...this.expeditions.markers(), ...this.activities.markers(), ...this.seasons.markers(), ...this.newYear.markers(), ...this.better.markers(), ...this.buggies.markers(), ...this.golf.markers(), ...this.fair.markers(), ...this.frost.markers(), ...this.gatherings.markers(), ...this.farming.markers());
    out.push(...this.waymarkStones.markers());
    out.push(...this.war.markers());
    if (full) out.push(...this.hunting.markers(), ...this.projects.markers());
    // Gammer, the island that swims: wherever the realm clock has her (world/gammer.ts)
    for (const s of this.storms.markers()) out.push({ x: s.x, z: s.z, kind: 'storm', label: s.name, r: s.r, left: s.left });
    { const gp = gammerPose(); out.push({ x: gp.x, z: gp.z, kind: 'gammer', label: 'Gammer', yaw: gp.yaw }); }
    out.push(...this.festivals.markers());
    out.push(...this.serviceMarkers().filter((m) => full || Math.hypot(m.x - this.player.position.x, m.z - this.player.position.z) < 160));
    if (full) out.push({ x: this.player.position.x, z: this.player.position.z, kind: 'player', yaw: this.player.yaw });
    return out;
  }

  // =================================================================== Chat and emotes
  /** What was typed in the chat box: a /command, or a line to say. */
  private say(raw: string): void {
    const text = raw.replace(/\s+/g, ' ').trim().slice(0, 200);
    if (!text) return;
    if (text.startsWith('/')) {
      const [cmd, ...rest] = text.slice(1).split(' ');
      const arg = rest.join(' ');
      const c = cmd.toLowerCase();
      if (emoteById(c)) { this.doEmote(c); return; }
      switch (c) {
        case 'news': case 'whatsnew': this.hud.showNews(newsHtml(3)); return;
        case 'help': case '?':
          this.hud.system('Groups and trades: click another player, or /invite <name>, /p <message> (group chat), /leave, /kick <name>, /trade <name>. The Pledge: kneel at a chapel’s altar together, in a group of two, or /pledge <name> there; /part ends it.');
          this.hud.system('Guilds (O): /gu <message> (guild chat), /ginvite <name>, /gleave, /gkick, /gpromote, /gdemote.');
          this.hud.system('Dungeons: /joinrun takes you into the run your group is already in, if there is room. Friends: /goto <name> (or Travel to, on your friends list) takes you to a friend or a group member.');
          this.hud.system('Message posts: the ✎ by the chat tabs (or /post <words>) leaves a few words where you stand for whoever comes by. Walk up to one to read it, say it helped, or report it.');
          this.hud.system('Safety: /ignore <name> hides someone\'s chat and whispers (/unignore, /ignored); /report <name> <what happened> tells the realm\'s keeper. Or click them.');
          this.hud.system('Chat: just type and press Enter, and everyone in the realm hears. /s <message> for those nearby only, /trade <message> for the Trade channel, /w <name> for a whisper, /g for your group and /gu for your guild. Also: /me <action> (e.g. /me tips a hat), /roll [max], /emotes, /who, /played, /clear. Emotes: ' + EMOTES.map((e) => '/' + e.id).join(' ') + '. Moving ends an emote.');
          return;
        case 'restore': {
          // The realm's keeper: /restore <guest character> to <account> (server checks it's the keeper, and a guest)
          const mm = arg.match(/^(.+?)\s+to\s+(\S+)$/i);
          if (!mm) { this.hud.system("/restore <character> to <account>: puts a guest character into the account it belongs to. The realm's keeper only."); return; }
          void restoreGuest(mm[1].trim(), mm[2]).then((t) => this.hud.system(t));
          return;
        }
        case 'release': {
          // The realm's keeper: /release <character> deletes it, frees the name, and keeps its place on the travellers' board
          const rm = arg.trim().match(/^(.+?)(?:\s+for\s+(\S+))?$/i), name = rm?.[1].trim() ?? '';
          if (!name) { this.hud.system("/release <character> [for <account>]: sets that character aside so its player can make it again (only that account, if named); the name keeps its place on the travellers' board. The realm's keeper only."); return; }
          this.hud.ask(`Set ${name} aside? Its player makes it again from scratch; the name keeps its place on the travellers' board.`, () => { void releaseCharacter(name, rm?.[2]).then((t) => this.hud.system(t)); }, () => {}, 30);
          return;
        }
        case 'farmhands': {
          // /farmhands friends | group | off, and /farmhands pick on | off (owner 2026-11-13: friends to help on your farm)
          const a = arg.trim().toLowerCase();
          if (a === 'friends' || a === 'group' || a === 'off') { this.setFlag('gardenHands', a); this.handsDirty = true; this.persist(); }
          else if (a === 'pick on' || a === 'pick off') { this.setFlag('gardenReap', a === 'pick on'); this.handsDirty = true; this.persist(); }
          else if (a) { this.hud.system('/farmhands friends, /farmhands group or /farmhands off; /farmhands pick on or /farmhands pick off.'); return; }
          const o = this.handsOpen(), pick = this.flag('gardenReap') === true;
          this.hud.system(o === 'off' ? 'Your garden is yours alone. /farmhands friends lets the people on your friends list work it; /farmhands group, the people in your group.' : `Your garden is open to ${o === 'friends' ? 'your friends (and your group)' : 'your group'}: they can water, plant and compost it${pick ? ', and pick what’s ripe' : '; the picking is yours (/farmhands pick on to share it)'}. /farmhands off closes it.`);
          return;
        }
        case 'goto': case 'tp': {
          // /goto <name>: travel to a friend or a group member
          if (!arg.trim()) { this.hud.system('/goto <name>: travel to a friend or someone in your group.'); return; }
          this.travelToFriend(arg.trim());
          return;
        }
        case 'joinrun': {
          // into the dungeon run your group is already in (a henchman steps out for you, if there's one in your place)
          if (this.online.status !== 'online') { this.hud.system('That needs the online realm.'); return; }
          this.dungeons.rejoin();
          return;
        }
        case 'costume': {
          // /costume: what's in your wardrobe; /costume <name> puts one on; /costume off takes it off
          const owned = Object.values(COSTUMES).filter((c) => this.flag('costume:' + c.id));
          const want = arg.trim().toLowerCase();
          if (!want) { this.hud.system(owned.length ? `Your costumes: ${owned.map((c) => c.name).join(', ')}. /costume <name> to wear one, /costume off to take it off.` : 'You have no costumes yet. The festival stalls sell them.'); return; }
          if (want === 'off' || want === 'none') { this.wearCostume(null); return; }
          const c = owned.find((x) => x.name.toLowerCase().includes(want) || x.id.includes(want));
          if (!c) { this.hud.system(`No costume called "${arg.trim()}" in your wardrobe.`); return; }
          this.wearCostume(c.id);
          return;
        }
        case 'outfit': {
          // /outfit: switch between your outfit and your gear; /outfit 1 to 5 wears that outfit (data/looks.ts)
          const n = Number(arg.trim());
          if (n >= 1 && n <= 5) { if (this.outfitTabs()[n - 1]) this.wearOutfit(n - 1); else this.hud.system(`Outfit ${n} is empty. Keep a look in it from Outfits, beside your gear.`); return; }
          this.toggleOutfitShown();
          return;
        }
        case 'home': { const want = arg.trim().toLowerCase(); const hit = want ? this.homeList().find((h) => h.name.toLowerCase().includes(want)) : null; if (hit) this.travelHomeTo(hit.id); else this.travelHomeMenu(); return; }
        // (the keeper's own: /granthome <character> <home id>, e.g. /granthome Billie Eyelash vh36; the server checks it's the keeper)
        case 'granthome': { const m = arg.trim().match(/^(.+?)\s+([a-z]{1,3}\d{1,2}|cottage)$/i); if (!m) { this.hud.system('/granthome <character> <home id>, for example /granthome Billie Eyelash vh36'); return; } this.online.grantHome(m[1], m[2].toLowerCase()); return; }
        case 'pledge': if (arg) this.pledgeWith(arg); else this.hud.system(this.spouse() ? `You have taken the Pledge with ${this.spouse()}.` : 'Stand at a chapel\'s altar with them and say /pledge and their name.'); return;
        case 'part': this.part(); return;
        case 'sellhome': {
          // /sellhome Name 5000 [furnished]: offer the house you bought to another player in the world, empty or as it stands
          const m = arg.trim().match(/^(.+?)\s+(\d[\d,]*)(\s+furnished)?$/i);
          if (!m) { this.hud.system('Sell your house to another player: /sellhome Name price, or /sellhome Name price furnished (they must be in the world). Or use the gate.'); return; }
          this.sellHomeTo(m[1].trim(), Number(m[2].replace(/,/g, '')), !!m[3]);
          return;
        }
        case 'post': {
          // a message post where you stand: with words, put up straight away; without, the writer opens
          if (arg.trim()) this.putPost(arg.trim()); else this.writePost();
          return;
        }
        case 'posts': case 'postback': case 'postdel': {
          // the keeper: reported posts, putting one back, taking one away for good
          const id = parseInt(arg, 10);
          if (cmd === 'posts') this.online.reviewPosts();
          else if (!Number.isInteger(id)) this.hud.system(`/${cmd} <post number>`);
          else if (cmd === 'postback') this.online.reviewPosts(id); else this.online.removePost(id);
          return;
        }
        case 'catches': {
          const book = (this.flag('fishlog') as Record<string, [number, number]> | undefined) ?? {};
          const rows = Object.entries(book).map(([id, [n, lb]]) => (FISH_BY_ID[id]?.name ?? ITEMS[id]?.name ?? id) + ' ×' + n + ' (best ' + lb + ' lb)');
          this.hud.system(rows.length ? 'Your catch book, ' + rows.length + ' kinds: ' + rows.join(', ') + '.' : 'Your catch book is empty. Go and fish.');
          return;
        }
        case 'emotes': this.hud.system('Emotes: ' + EMOTES.map((e) => `/${e.id}`).join(', ') + '. Or hold Z for the wheel.'); return;
        case 'me': case 'e': case 'em':
          if (!arg) { this.hud.system('Try /me looks out over the valley.'); return; }
          this.sendEmoteLine(arg.slice(0, 120));
          return;
        case 's': case 'say': case 'near': if (arg) this.speak(arg, 'local'); else this.hud.system('Nearby: /s <message>, heard by everyone within shouting distance.'); return;
        case '1': case 'general': if (arg) this.speak(arg); return;
        case '2': case 'trade': case 'wts': case 'wtb':
          if (!arg) { this.hud.system('Trade: /trade <message>, to everyone in the realm who has the Trade channel on.'); return; }
          if (this.save.settings.hideTrade) { this.save.settings.hideTrade = false; this.hud.system('The Trade channel is on again (Settings to hide it).'); }
          this.speak(arg, 'trade');
          return;
        case 'who': {
          const others = [...this.online.remotes.values()].map((r) => r.name);
          this.hud.system(this.online.status !== 'online' ? 'You are playing offline.' : others.length ? `In the world with you (${others.length}): ${others.slice(0, 30).join(', ')}${others.length > 30 ? '…' : ''}` : 'Nobody else is in the world right now.');
          return;
        }
        case 'played': {
          const h = Math.floor(this.save.playTime / 3600), m = Math.floor((this.save.playTime % 3600) / 60);
          this.hud.system(`${this.save.name} has played for ${h ? h + 'h ' : ''}${m}m.`);
          return;
        }
        case 'clear': document.querySelectorAll('#chatbox .cb-line').forEach((l) => l.remove()); return;
        case 'roll': case 'dice': {
          const max = Math.max(2, Math.min(1000, Math.floor(Number(arg) || 100)));
          if (this.online.status === 'online') this.online.roll(max);
          else this.hud.system(`${this.save.name} rolls ${1 + Math.floor(Math.random() * max)} (1-${max}).`);
          return;
        }
        case 'invite': case 'inv': if (arg) this.social.invite(arg); else this.hud.system('Who? /invite <name>, or click them and choose Invite.'); return;
        // (/leave: out of a dungeon or the tower first, as ESO's Leave Instance; then the group)
        case 'leave': if (this.leaveInstance()) return; this.social.leave(); return;
        case 'leavegroup': this.social.leave(); return;
        case 'promote': if (arg) this.social.promote(arg); return;
        case 'w': case 'whisper': case 'tell': case 't': case 'msg': {
          const sp = arg.indexOf(' ');
          if (sp < 1) { this.hud.system('Whisper: /w <name> <message>'); return; }
          this.social.whisper(arg.slice(0, sp), arg.slice(sp + 1));
          return;
        }
        case 'r': case 'reply':
          if (!this.social.lastWhisper) { this.hud.system('Nobody has whispered to you yet.'); return; }
          if (arg) this.social.whisper(this.social.lastWhisper, arg);
          return;
        case 'friend': case 'addfriend': if (arg) this.social.addFriend(arg); else this.hud.system('Who? /friend <name>, or click them and choose Add friend.'); return;
        case 'unfriend': case 'removefriend': if (arg) this.social.removeFriend(arg); return;
        case 'kick': if (arg) this.social.kick(arg); return;
        case 'ignore': case 'block': {
          if (!arg) { this.hud.system('Ignore whom? /ignore <name>. /ignored lists them, /unignore <name> lets them back.'); return; }
          const n = arg.trim().toLowerCase();
          if (n === this.save.name.toLowerCase()) return;
          if (!this.save.settings.ignored.includes(n)) this.save.settings.ignored.push(n);
          this.persist();
          this.hud.system(`You won't see ${arg.trim()}'s chat or whispers now. /unignore ${arg.trim()} to undo it.`);
          return;
        }
        case 'unignore': case 'unblock': {
          const n = arg.trim().toLowerCase();
          this.save.settings.ignored = this.save.settings.ignored.filter((x) => x !== n);
          this.persist();
          this.hud.system(arg ? `${arg.trim()} is no longer ignored.` : 'Unignore whom? /unignore <name>.');
          return;
        }
        case 'ignored': this.hud.system(this.save.settings.ignored.length ? 'Ignoring: ' + this.save.settings.ignored.join(', ') + '.' : "You aren't ignoring anyone."); return;
        case 'report': {
          const sp = arg.indexOf(' ');
          if (sp < 1) { this.hud.system('Report: /report <name> <what happened>. It goes to the realm\'s keeper with what they said lately.'); return; }
          if (this.online.status !== 'online') { this.hud.system('Reports go to the realm server: you need to be playing online.'); return; }
          this.online.report(arg.slice(0, sp), arg.slice(sp + 1));
          return;
        }
        case 'reports': this.online.reportsList(); return;
        case 'p': case 'party': case 'g': case 'group': if (arg) this.social.say(arg); return;
        case 'trade': if (arg) this.social.ask(arg); else this.hud.system('Who? /trade <name>, or click them and choose Trade.'); return;
        case 'gu': case 'gc': if (arg) this.social.guildSay(arg); return;
        case 'ginvite': if (arg) this.social.guildInvite(arg); return;
        case 'gleave': this.social.guildLeave(); return;
        case 'gkick': if (arg) this.social.guildKick(arg); return;
        case 'gpromote': if (arg) this.social.guildRank(arg, 'officer'); return;
        case 'gdemote': if (arg) this.social.guildRank(arg, 'member'); return;
        default: this.hud.system(`There's no /${cmd}. Type /help for the list.`); return;
      }
    }
    this.speak(text);
  }

  private isIgnored(name: string): boolean { return this.save.settings.ignored.includes(name.toLowerCase()); }

  private speak(text: string, kind: 'say' | 'local' | 'trade' = 'say'): void {
    this.first('chat');
    if (this.online.status === 'online') { this.online.chat(text, kind); return; } // the server echoes it back to everyone, you included
    this.hud.chat(this.save.name, text, kind);
    this.addBubble(-1, text, false);
  }

  /** An action line ("Ada waves."): shown to everyone nearby on the server, or just you offline. */
  private sendEmoteLine(text: string): void {
    if (this.online.status === 'online') { this.online.chat(text, 'emote'); return; }
    this.hud.chat(this.save.name, text, 'emote');
    this.addBubble(-1, `${this.save.name} ${text}`, true);
  }

  /**
   * The Waits, and anyone else with tunes in their day, play on the realm clock: a tune starts every
   * forty seconds, the same one for everyone, so all who stand near hear the same bar.
   */
  private npcMusic(): void {
    const now = realmNow(), P = this.player.position;
    for (const n of this.npcs) {
      const play = n.performing, who = 'npc:' + n.id;
      const voice = play ? ITEMS[n.model.heldKind]?.instrument : undefined;
      if (!play || !voice || n.pos.distanceTo(P) > HEARING + 10) { if (this.music.bard.playing(who)) this.music.bard.stop(who); continue; }
      const slot = Math.floor(now / 40_000), start = slot * 40_000;
      if (this.music.bard.playing(who)?.start === start || now - start > 32_000) continue;
      this.music.bard.start(who, { tune: play.tunes[slot % play.tunes.length], part: play.part, voice, start, reps: 1 });
    }
  }

  /** A tune played through to the end: noted for the quests (data/content/waits.ts reads these flags). */
  private tunePlayed(tune: string, spot: string | null, band: number): void {
    this.setFlag('played:' + tune, true);
    this.bump('tunes'); this.calls.heard(); this.hat();
    if (spot) this.setFlag(`played:${tune}@${spot}`, true);
    const hour = this.world.sky.hour;
    if (spot && hour >= 4.5 && hour < 8) this.setFlag(`played:${tune}@${spot}:dawn`, true);
    if (band > 1) this.setFlag('playedBand:' + tune, Math.max(band, Number(this.flag('playedBand:' + tune) ?? 0)));
    this.setFlag('tunesPlayed', Number(this.flag('tunesPlayed') ?? 0) + 1);
  }

  doEmote(id: string): void {
    const e = emoteById(id);
    if (!e || this.mode !== 'play') return;
    if (this.dead) { this.hud.system('Not while you are down.'); return; }
    if (this.horse || this.player.swimming) { this.hud.system(this.horse ? 'Get down from your mount first (G).' : 'Not while swimming.'); return; }
    this.cancelActions();
    this.attack = null;
    this.emote = { id: e.id, left: e.secs };
    this.player.model.setState(e.id);
    this.sfx(({ clap: 'clapHands', cheer: 'cheer', laugh: 'laughEmote', sit: 'seat', dance: 'clapHands' } as Record<string, Sfx>)[e.id] ?? 'cloth', e.id === 'dance' ? 0.5 : 1);
    // (when somebody's answering you, it's their words that float, and not "so-and-so waves" over your own head)
    if (!this.townJoins(e.id)) this.sendEmoteLine(e.text);
    this.setFlag('emo:' + e.id, true);
  }

  /** The emote wheel: up while its key's held, or left open to click at. */
  private openWheel(held: boolean): boolean {
    if (this.mode !== 'play' || this.dead || this.dialogue || this.hud.anyOpen() || this.lotBuild.active || this.home.active || this.cabin?.active || this.cocky?.active || this.boat.aboard) return false;
    if (this.horse || this.player.swimming) { this.hud.system(this.horse ? 'Get down from your mount first (G).' : 'Not while swimming.'); return false; }
    this.emoteWheel.show(held);
    return true;
  }

  /** Townsfolk with nothing to do answer you: a wave for a wave, and they'll clap along to a dance. */
  private townJoins(id: EmoteAnim): boolean {
    if (this.manners.saw(id)) return !this.online.remotes.size;
    const dance = emoteById(id)?.group === 'dance', P = this.player.position;
    const back = dance ? 'clap' : ({ wave: 'wave', bow: 'bow', salute: 'salute', cheer: 'cheer', laugh: 'laugh', flex: 'clap', clap: 'clap' } as Partial<Record<EmoteAnim, EmoteAnim>>)[id];
    if (!back) return false;
    this.npcs.filter((n) => (n.idle || n.react) && n.pos.distanceTo(P) < (dance ? 11 : 8)).sort((a, b) => a.pos.distanceToSquared(P) - b.pos.distanceToSquared(P)).slice(0, dance ? 5 : 3)
      .forEach((n, i) => { n.react = { anim: back, wait: n.react ? 0 : 0.45 + i * 0.35, left: dance ? 6 : emoteById(back)!.secs, to: { x: P.x, z: P.z } }; });
    return false;
  }

  /** Everybody dancing near you: the band they make between them, and the town clapping along. */
  private danceUpdate(dt: number): void {
    this.danceBand ??= new DanceBand(this.audio, () => ({ pos: this.player.position, right: tmpV2.set(1, 0, 0).applyQuaternion(this.camera.quaternion).clone() }));
    const all: { emote: EmoteAnim; pos: THREE.Vector3 }[] = [];
    if (this.emote && DANCE_TUNES[this.emote.id]) all.push({ emote: this.emote.id, pos: this.player.position });
    for (const r of this.online.remotes.values()) if (DANCE_TUNES[r.anim as EmoteAnim]) all.push({ emote: r.anim as EmoteAnim, pos: r.model.root.position });
    this.danceBand.update(all);
    this.music.bard.also = this.danceBand.loud;
    if (!this.emote || !DANCE_TUNES[this.emote.id]) { this.danceT = 0; return; }
    if ((this.danceT += dt) < 4) return;
    this.danceT = 0;
    this.townJoins(this.emote.id);
    const kinds = new Set(all.filter((a) => a.pos.distanceTo(this.player.position) < 16).map((a) => a.emote)).size;
    if (kinds > Number(this.flag('n:danceBand') ?? 0)) this.setFlag('n:danceBand', kinds);
  }

  private addBubble(who: number, text: string, emote: boolean): void {
    // One bubble per head: a new line replaces the old
    for (const b of this.bubbles) if (b.who === who) b.el.remove();
    this.bubbles = this.bubbles.filter((b) => b.who !== who);
    this.bubbles.push({ el: this.hud.bubble(text.length > 120 ? text.slice(0, 117) + '…' : text, emote), who, until: this.elapsed + Math.min(9, 3.5 + text.length * 0.05) });
  }

  /** Keep bubbles over their heads; hide them behind the camera or far off. */
  private placeBubbles(): void {
    const fwd = this.camera.getWorldDirection(tmpV2);
    this.bubbles = this.bubbles.filter((b) => {
      const pos = b.who === -1 ? this.player.position : b.who <= -100 ? this.dungeons.bubbleAt(b.who) ?? this.activities.escorts.bubbleAt(b.who) : this.online.remotes.get(b.who)?.model.root.position;
      if (!pos || this.elapsed > b.until) { b.el.remove(); return false; }
      const lift = b.who === -1 ? 2.35 + (this.horse ? 1.1 : 0) : 2.35;
      tmpV.set(pos.x, pos.y + lift, pos.z);
      const far = tmpV.distanceTo(this.camera.position) > 45;
      const behind = tmpV.clone().sub(this.camera.position).dot(fwd) < 0.5;
      const v = tmpV.project(this.camera);
      b.el.style.display = far || behind || v.z > 1 ? 'none' : '';
      b.el.style.left = (v.x * 0.5 + 0.5) * window.innerWidth + 'px';
      b.el.style.top = (-v.y * 0.5 + 0.5) * window.innerHeight + 'px';
      b.el.classList.toggle('fading', b.until - this.elapsed < 0.4);
      return true;
    });
  }

  /** Whom a foe is after, for the target frame: you, a henchman or a groupmate, and in a dungeon your share of its threat. */
  private threatLine(e: Enemy): { text: string; you: boolean; mine?: number } | null {
    const d = this.dungeons.threatOn(e);
    if (d) return { text: d.on ? `On ${d.on}` : 'On you', you: !d.on, mine: Math.min(1.5, d.mine) };
    const o = this.shared.onOther(e);
    if (o !== null) return { text: `On ${this.online.remotes.get(o)?.name ?? 'a groupmate'}`, you: false };
    if (e.state === 'chase' || e.state === 'windup' || e.state === 'attack' || e.state === 'recover') return { text: 'On you', you: true };
    return null;
  }

  private teleRay = new THREE.Raycaster();
  /** Standing in a foe's telegraph as it fills (the ground circle or cone you'd dodge out of): a ray down through it. */
  private inTelegraph(): boolean {
    const P = this.player.position;
    this.teleRay.set(tmpV.set(P.x, P.y + 1.5, P.z), tmpV2.set(0, -1, 0));
    this.teleRay.far = 3.5;
    for (const e of this.enemies) {
      if (!e.alive || e.state !== 'windup' || !e.telegraph.visible || e.pos.distanceTo(P) > 14) continue;
      for (const h of this.teleRay.intersectObject(e.telegraph, true)) {
        let o: THREE.Object3D | null = h.object, seen = true;
        while (o && o !== e.telegraph) { if (!o.visible) { seen = false; break; } o = o.parent; }
        if (seen) return true;
      }
    }
    return false;
  }

  /**
   * First person (docs/COMBAT.md stage I): the crosshair in the middle of the view. The foe nearest it, within a small
   * circle and 32 blocks, is what a click strikes (fpAim); under it, the foe's name, your target's health and its cast
   * bar, so a cast can be read and broken without looking up; and the edges go red while you stand in a telegraph.
   */
  private updateCrosshair(): void {
    const on = this.rig.firstPerson && this.mode === 'play' && !this.dialogue && !this.dead && !this.horse && !this.cine && !this.sceneCam.on && !this.eyeLook;
    this.fpAim = null;
    if (!on) { this.hud.setCrosshair(null); return; }
    // What's under the crosshair: the line of sight against each foe's body (feet, middle, head), so a wolf at
    // your knees counts as well as a giant's chest; a little give further off, where bodies are small.
    const P = this.player.position, C = this.camera.position;
    const fwd = this.camera.getWorldDirection(tmpV2);
    let best: Enemy | null = null, bd = Infinity;
    for (const e of this.enemies) {
      if (!e.alive || !e.model.root.visible || e.pos.distanceTo(P) > 32) continue;
      const h = e.model.plateHeight, r = Math.max(0.45, h * 0.32);
      for (const k of [0.2, 0.5, 0.8]) {
        const dx = e.pos.x - C.x, dy = e.pos.y + h * k - C.y, dz = e.pos.z - C.z;
        const along = dx * fwd.x + dy * fwd.y + dz * fwd.z;
        if (along < 0.3) continue;
        const perp = Math.hypot(dx - fwd.x * along, dy - fwd.y * along, dz - fwd.z * along);
        if (perp > r && perp / along > 0.06) continue;
        const score = along + perp * 4;
        if (score < bd) { bd = score; best = e; }
      }
    }
    this.fpAim = best;
    const t = this.target?.alive ? this.target : null;
    this.hud.setCrosshair({
      foe: !!best, targeted: !!best && best === t, name: best ? best.name : '',
      hp: t ? t.hp / t.def.hp : null, cast: t?.casting ?? null,
      danger: this.inTelegraph(),
    });
  }

  private updateHud(dt: number): void {
    this.placeBubbles();
    const P = this.player.position;
    this.hud.setPlayer(this.save.name, this.level('melee'), this.hp, this.maxHp, this.energy, (this.magicka / this.maxMagicka) * 100);
    if (this.target && (!this.target.alive || this.target.pos.distanceTo(P) > (this.target.def.anchored ? 16 : 40))) this.target = null;
    this.hud.setLowHealth(!this.dead && this.hp < this.maxHp * 0.3);
    // A big fight: the nearest awake boss, or the one you've targeted
    let boss: Enemy | null = this.target && this.target.alive && this.target.isBoss ? this.target : null;
    if (!boss) {
      let bd = 40;
      for (const e of this.enemies) {
        if (!e.alive || !e.isBoss || e.state === 'idle' || e.state === 'wander' || e.state === 'return') continue;
        const d = e.pos.distanceTo(P);
        if (d < bd) { bd = d; boss = e; }
      }
    }
    this.hud.setBoss(boss ? { name: boss.name, level: boss.def.level, hp: boss.hp, max: boss.def.hp, enraged: boss.enraged, stagger: boss.staggerBar, staggerLocked: boss.staggerLocked, cast: boss.casting } : null);
    for (const e of this.enemies) if (e.justEnraged) {
      e.justEnraged = false;
      if (e.pos.distanceTo(P) > 50) continue;
      this.hud.system(`${e.name} is enraged: it hits faster now. Watch for the wide circle.`);
      this.floatAt(e.pos, e.model.plateHeight + 0.8, 'Enraged', 'crit');
      this.soundAt('growl', e.pos, 1);
      this.rig.addShake(0.35);
      this.particles.burst(tmpV.copy(e.pos).setY(e.pos.y + 1.2), '#ff5a2a', 30);
    }
    // A target that dies, or that you leave far behind, is let go
    if (this.target && (!this.target.alive || this.target.pos.distanceTo(this.player.position) > 48)) this.target = null;
    const t = this.target;
    // (a boss you've targeted is on the boss bar already, with its cast and stagger: the frame steps aside)
    const tel = t ? foeElement(t.def.type) : null;
    this.hud.setTarget(t && t !== boss ? { name: t.name, level: t.def.level, hp: t.hp, max: t.def.hp, elite: t.def.elite, cast: t.casting, threat: this.threatLine(t), element: tel ? { ...ELEMENTS[tel], weak: ELEMENTS[BEATEN_BY[tel]].name, weakColor: ELEMENTS[BEATEN_BY[tel]].color } : null } : null);
    this.updateCrosshair();
    { const b = this.guarding && !this.dead ? this.bashFoe() : null; this.hud.setBashHint(b ? (b.interruptible ? 'now' : 'ready') : null); }
    const foodCount = this.save.inv.reduce((s, st) => s + (st && ITEMS[st.id].heal ? st.n : 0), 0);
    const L = this.level('melee');
    const lock = <T extends object>(c: T, i: number): T & { locked?: number } => (L < UNLOCK_AT[i] ? { ...c, locked: UNLOCK_AT[i] } : c);
    // What each key costs, for the pip on its corner (Cleave and Strike are free)
    const price = (i: number) => (i === 1 && !this.kit.secondSkill ? null : this.skillCost(i));
    // The global cooldown sweeps every skill key that waits on it (a cast holds them too); a skill that needs a
    // target is reddened when yours is out of its reach (docs/COMBAT.md stage I)
    const gcdLeft = Math.max(this.gcd, this.spell ? this.spell.dur - this.spell.t : 0);
    const g = <T extends { left: number; total: number }>(c: T, i: number): T => {
      const sk = this.skillAt(i);
      return gcdLeft > c.left && !(sk && OFF_GCD.has(sk.id)) ? { ...c, left: gcdLeft, total: Math.max(this.gcdTotal, gcdLeft) } : c;
    };
    const tgtD = t?.alive ? t.pos.distanceTo(P) : -1;
    const far = (i: number): boolean => { const sk = this.skillAt(i), r = sk ? this.skillRange(sk.id) : 0; return r > 0 && tgtD > r + 0.5; };
    const I = this.interruptDef;
    this.hud.setAbilities([
      lock({ left: this.cds.strike, total: 0.5, on: !!this.autoFoe }, 0),
      lock(g(this.kit.secondSkill ? { ...this.kit.secondSlot(), disabled: !this.canPay(this.skillCost(1)), cost: price(1), far: far(1) } : { left: this.cds.cleave, total: 6, cost: null }, 1), 1),
      // (a skill you can't pay for just now is greyed: data/combat.ts)
      lock(g({ ...this.kit.weaponSlot(), disabled: !this.canPay(this.skillCost(2)), cost: price(2), far: far(2) }, 2), 2),
      // (open by level but not unlocked with a point: marked for the skills page, T)
      ...this.kit.slots().map((c, k) => (L >= UNLOCK_AT[3 + k] && this.kit.bar[k] && !this.skillUnlocked(this.kit.bar[k].id) ? { ...c, locked: -1 } : lock(g({ ...c, disabled: !this.canPay(this.skillCost(3 + k)), cost: price(3 + k), far: far(3 + k), casting: this.spell?.i === 3 + k }, 3 + k), 3 + k))),
      { left: this.cds.roll, total: 0.8, disabled: this.energy < this.armour.rollCost },
      { left: this.cds.eat, total: 1.5, disabled: foodCount === 0, count: foodCount },
      L < INTERRUPT_AT ? { left: 0, total: 0, locked: INTERRUPT_AT } : { left: this.icd, total: I.cd, disabled: !this.canPay(I.cost), cost: I.cost, far: tgtD > I.range + 0.5, alert: !!t?.casting?.breakable && this.icd <= 0 && tgtD >= 0 && tgtD <= I.range + 0.5 },
    ]);
    // The weapon skill follows the weapon in hand
    if (this.mode === 'play') this.migrateCasterStaff();
    const line = weaponKit(this.blade?.model?.family, this.blade?.speed, this.kit.calling.id);
    if (line !== this.kit.weapon) { this.kit.weapon = line; this.kit.wcd = 0; this.kit.w2cd = 0; this.hud.setCalling(this.kit.calling, this.kit.bar, this.kit.weaponSkill, this.kit.secondSkill); }
    const gauge = this.kit.gauge();
    this.hud.setGauge(gauge, this.kit.calling.id);
    // Prompt
    const c = this.candidate;
    if (this.action?.kind === 'fish' && this.action.phase === 'bite') this.hud.setPrompt('E', 'Pull in the line');
    else if (this.action) this.hud.setPrompt('E', 'Stop', 'or move');
    else if (c && !this.craftAction) this.hud.setPrompt('E', c.label, c.sub ?? '', c.warn ?? '');
    else this.hud.setPrompt(null);
    // Your own cast (a spell with a cast time) on the bar over the keys; else gathering and crafting have it
    if (this.spell) this.hud.setCast(this.spell.name, this.spell.t / this.spell.dur, false, true);
    else if (!this.action && !this.craftAction) this.hud.setCast(null);

    // Plates
    const plates: PlateInfo[] = [];
    const W = window.innerWidth, H = window.innerHeight;
    const camFwd = this.camera.getWorldDirection(new THREE.Vector3());
    const project = (x: number, y: number, z: number) => {
      // Skip anything behind the camera; projection alone can fold it back onto the screen.
      if ((x - this.camera.position.x) * camFwd.x + (y - this.camera.position.y) * camFwd.y + (z - this.camera.position.z) * camFwd.z < 0.5) return null;
      const v = tmpV.set(x, y, z).project(this.camera);
      if (v.z > 1 || v.x < -1.1 || v.x > 1.1 || v.y < -1.1 || v.y > 1.1) return null;
      return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H };
    };
    // Somebody on another floor, with a floor between: their name isn't drawn through it (the gaol under Ansbury's street
    // put its prisoners' names on the paving: owner 2026-12-26). Looked at twice a second for each.
    const cam = this.camera.position, buried = (id: string, x: number, y: number, z: number): boolean => {
      if (Math.abs(y - P.y) < 2.6) return false;
      const was = this.plateHid.get(id);
      if (was && this.elapsed - was.t < 0.5) return was.hid;
      const dx = x - cam.x, dy = y + 1.6 - cam.y, dz = z - cam.z, far = Math.hypot(dx, dy, dz), hit = this.world.voxels.raycast(cam.x, cam.y, cam.z, dx / far, dy / far, dz / far, Math.max(0.1, far - 0.5));
      if (this.plateHid.size > 400) this.plateHid.clear();
      this.plateHid.set(id, { t: this.elapsed, hid: !!hit });
      return !!hit;
    };
    for (const n of this.npcs) {
      const d = n.pos.distanceTo(P);
      if (d > 28 || !n.shown || buried('n' + n.id, n.pos.x, n.pos.y, n.pos.z)) continue;
      const s = project(n.pos.x, n.pos.y + 2.3 * FIGURE * (n.def.look.height ?? 1), n.pos.z);
      const mark = this.npcMark(n);
      // (names over people off in the options: a quest's mark still shows)
      if (this.save.settings.npcNames === false && !mark) continue;
      if (s) plates.push({ key: 'n' + n.id, x: s.x, y: s.y, name: this.save.settings.npcNames === false ? '' : n.def.name, sub: d < 12 && this.save.settings.npcNames !== false ? n.def.title : undefined, kind: 'npc', mark });
    }
    // Your companion, when they've something to say (data/companionTalks.ts)
    const cb = this.companions.body, cid = this.companions.active;
    if (cb && cid && cb.model.root.visible && talkWaiting(this, cid)) {
      const s = project(cb.pos.x, cb.pos.y + 2.35 * FIGURE * (COMPANIONS[cid].look.height ?? 1), cb.pos.z);
      if (s) plates.push({ key: 'ctalk', x: s.x, y: s.y, name: compShort(cid), sub: 'Would like a word', kind: 'npc', mark: '…' });
    }
    // Verandah's mounted conscripts and the watch on its walls
    for (const g of this.roadfolk.plates()) {
      const d = Math.hypot(g.x - P.x, g.y - P.y, g.z - P.z);
      if (d > 28) continue;
      const s = project(g.x, g.y, g.z);
      if (s) plates.push({ key: 'rf' + g.id, x: s.x, y: s.y, name: g.name, sub: d < 12 ? g.sub : undefined, kind: 'npc' });
    }
    for (const g of this.quarrelT?.plates() ?? []) { const s = Math.hypot(g.x - P.x, g.z - P.z) < 34 ? project(g.x, g.y, g.z) : null; if (s) plates.push({ key: 'qv' + g.id, x: s.x, y: s.y, name: g.name, sub: g.sub, kind: 'npc' }); }
    for (const g of [...this.wallWatch.plates(), ...this.activities.outlaws.plates()]) {
      const d = Math.hypot(g.x - P.x, g.y - P.y, g.z - P.z);
      if (d > 28) continue;
      const s = project(g.x, g.y, g.z);
      if (s) plates.push({ key: 'vg' + Math.round(g.x * 10) + ',' + Math.round(g.z * 10), x: s.x, y: s.y, name: g.name, sub: d < 12 ? g.sub : undefined, kind: 'npc' });
    }
    for (const pd of this.roadfolk.pedlarsNear(P, 28)) {
      const s = project(pd.pos.x, pd.pos.y + 2.3 * FIGURE * pd.height, pd.pos.z);
      if (s) plates.push({ key: 'pd' + pd.id, x: s.x, y: s.y, name: pd.name, sub: pd.pos.distanceTo(P) < 12 ? pd.title : undefined, kind: 'npc' });
    }
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const d = e.pos.distanceTo(P);
      if (d > 26 || (e !== this.target && buried('e' + e.id, e.pos.x, e.pos.y, e.pos.z))) continue;
      const s = project(e.pos.x, e.pos.y + e.model.plateHeight + 0.3, e.pos.z);
      const showHp = e === this.target || e.hp < e.def.hp;
      const fel = foeElement(e.def.type);
      if (s) plates.push({ key: 'e' + e.id, x: s.x, y: s.y, name: d < 16 || e === this.target ? `${e.name} · ${e.def.level}` : '', kind: e.def.game && !e.atBay ? 'npc' : e.def.elite ? 'elite' : 'enemy', hp: showHp ? e.hp / e.def.hp : undefined, targeted: e === this.target, el: fel ? ELEMENTS[fel] : undefined });
    }
    for (const r of this.online.remotes.values()) {
      const rp = r.model.root.position;
      if (rp.distanceTo(P) > 40 || buried('p' + r.id, rp.x, rp.y, rp.z)) continue;
      const s = project(rp.x, rp.y + 2.3 * FIGURE * (r.model.look.height ?? 1), rp.z);
      if (s && this.save.settings.playerNames !== false) plates.push({ key: 'p' + r.id, x: s.x, y: s.y, name: r.name, sub: r.guild ? `<${r.guild}>` : undefined, kind: 'player' });
    }
    this.hud.updatePlates(plates);

    this.hudTimer -= dt;
    if (this.hudTimer > 0) return;
    this.hudTimer = 0.2;
    this.updateInterior(P);
    this.hud.drawMinimap(P.x, P.z, this.rig.yaw, this.player.yaw, this.mapMarkers());
    this.hud.setClock(skyHour());
    this.hud.setXpBar(this.save.xp.melee);
    this.hud.setTracker(this.questEntries());
    if (this.hud.isOpen('map')) this.hud.refresh('map');

    // Region discovery
    this.regionTimer -= 0.2;
    if (this.regionTimer <= 0) {
      this.regionTimer = 0.5;
      const reg = regionAt(P.x, P.z);
      const regionId = 'region:' + (reg.t < 0.35 ? reg.a : reg.b);
      const r = places().find((g) => g.kind === 'place' && Math.hypot(g.x - P.x, g.z - P.z) < g.r && (!g.y || (P.y >= g.y[0] && P.y <= g.y[1])))
        ?? places().find((g) => g.id === regionId)!;
      // (the owner's own house in Verandah: home to them, a private house to everyone else)
      const atHome = inOwnerHome(P.x, P.z);
      const id = atHome ? 'ownerHome' : r.id;
      if (id !== this.currentRegion) {
        this.currentRegion = id;
        if (atHome) { const mine = isHomeOwner(this.accountName()); this.hud.setZone(mine ? 'Home' : 'A private house', 'Verandah'); if (mine) this.hud.banner('Home', 'Verandah'); else this.hud.system('Private land: somebody lives here. Look all you like, but leave things be.'); }
        else this.hud.setZone(r.name, r.id === 'fk-isle' || OWN_NAME[r.id] ? r.sub : places().find((p) => p.id === regionId)?.name);
        // Entering a region for the first time announces it with its level range (the isle is in none)
        if (r.id !== 'fk-isle' && !OWN_NAME[r.id] && !this.save.discovered.includes(regionId)) {
          const rp = places().find((g) => g.id === regionId)!;
          this.save.discovered.push(regionId);
          if (regionId !== 'region:greenwake') { this.hud.banner(rp.name, rp.sub); this.sfx('discover'); this.audio.sting('discover'); }
        } else if (!this.save.discovered.includes(r.id)) {
          this.toldAbout(r.id);
          this.save.discovered.push(r.id);
          this.hud.banner(r.name, r.sub);
          this.sfx('discover');
          this.audio.sting('discover');
        }
        if (!this.save.discovered.includes(r.id)) this.save.discovered.push(r.id);
        this.persist();
      }
    }
  }

  // =================================================================== Streamed creatures
  private spawned = new Map<number, { enemies: Enemy[]; animals: Animal[] }>();

  private spawnChunk(cx: number, cz: number, r: ChunkResult | null): void {
    if (this.flag('templeLifted') && cx === LIFT.x >> 5 && cz === LIFT.z >> 5) this.raiseTemple(2);
    if (!r) return;
    const list = { enemies: [] as Enemy[], animals: [] as Animal[] };
    // Ducks on inland water: now and then a pair, where a river or a pond is deep enough to float on
    if (hash2(cx, cz, 313) < 0.4) {
      const V = this.world.voxels;
      for (let k = 0; k < 14; k++) {
        const x = cx * 32 + 2 + Math.floor(hash2(cx * 7 + k, cz, 317) * 28) + 0.5, z = cz * 32 + 2 + Math.floor(hash2(cx, cz * 7 + k, 319) * 28) + 0.5;
        let y = 90;
        while (y > 2 && V.get(Math.floor(x), y, Math.floor(z)) === B.Air) y--;
        if (V.get(Math.floor(x), y, Math.floor(z)) !== B.Water || V.get(Math.floor(x), y - 1, Math.floor(z)) !== B.Water || y <= SEA + 1) continue;
        for (const pal of [{}, { a: '#8a6a4a', b: '#7a5a3a' }]) {
          const a = new Animal('duck', x + (pal.a ? 1.2 : 0), z, 6, V, undefined, pal);
          list.animals.push(a); this.animals.push(a); this.scene.add(a.model.root);
        }
        break;
      }
    }
    for (const s of r.spawns) {
      // (no wild foes on the Forgotten Kingdom or the water round it: the isle's fights are the match's)
      if (!s.animal && onFkIsle(s.x, s.z, 60)) continue;
      const table = REGION_SPAWNS[s.region];
      if (s.animal) {
        if (!table.animals.length) continue;
        const kind = table.animals[Math.floor(s.roll * table.animals.length)];
        // Deer and hares are game (data/hunting.ts), whichever kind that country has
        const game = REGION_GAME[s.region];
        if (game && (kind === 'deer' || kind === 'rabbit')) {
          const type = game[Math.floor(((s.roll * 53) % 1) * game.length)], e = new Enemy(ENEMIES[type], Math.floor(s.x), Math.floor(s.z), this.world.voxels);
          e.spawnKey = `${type}@${Math.floor(s.x)},${Math.floor(s.z)}`;
          this.applyLedger(e);
          list.enemies.push(e); this.enemies.push(e); this.scene.add(e.model.root, e.telegraph);
          continue;
        }
        // A flock has the odd black sheep, and a ram
        const pal = kind !== 'sheep' ? {} : s.roll * 97 % 1 < 0.12 ? { a: '#4a443e', b: '#221e1a' } : s.roll * 31 % 1 < 0.15 ? { breed: 'ram' as const } : {};
        const a = new Animal(kind, s.x, s.z, 10, this.world.voxels, undefined, pal);
        list.animals.push(a);
        this.animals.push(a);
        this.scene.add(a.model.root);
      } else {
        const from = s.sea ? table.sea : table.enemies;
        const type = from[Math.floor(s.roll * from.length)];
        const e = new Enemy(ENEMIES[type], Math.floor(s.x), Math.floor(s.z), this.world.voxels);
        e.spawnKey = `${type}@${Math.floor(s.x)},${Math.floor(s.z)}`;
        this.applyLedger(e);
        list.enemies.push(e);
        this.enemies.push(e);
        this.scene.add(e.model.root, e.telegraph);
      }
    }
    this.spawned.set(chunkKey(cx, cz), list);
  }

  private despawnChunk(cx: number, cz: number): void {
    const key = chunkKey(cx, cz);
    const list = this.spawned.get(key);
    if (!list) return;
    this.spawned.delete(key);
    for (const e of list.enemies) {
      this.scene.remove(e.model.root, e.telegraph);
      if (this.target === e) this.target = null;
    }
    for (const a of list.animals) this.scene.remove(a.model.root);
    const gone = new Set<unknown>([...list.enemies, ...list.animals]);
    this.enemies = this.enemies.filter((e) => !gone.has(e));
    this.animals = this.animals.filter((a) => !gone.has(a));
  }

  // =================================================================== Debug hooks (used for automated checks)
  /** What the dev tools can do, all of it to your own character. A jump goes the way a waymark does. */
  private devHost(): DevHost {
    const dev = this.dev;
    return {
      waymarks: () => waymarks().map((w) => ({ name: w.name, x: w.ax, y: w.ay ?? heightAt(w.ax, w.az) + 1, z: w.az })),
      teleport: (x, z, y) => {
        if (this.dungeons.active) return null;
        const V = this.world.voxels;
        const gy = y ?? (V.isLoaded(Math.floor(x), Math.floor(z)) ? V.groundBelow(x, 94, z) : heightAt(Math.floor(x), Math.floor(z)) + 1);
        this.devPanel.close();
        this.dismount(true);
        this.hud.closeAll();
        this.cancelActions();
        this.target = null;
        this.save.pos = [x, gy + 0.5, z];
        this.save.hour = this.world.sky.hour;
        this.save.hp = this.hp;
        this.startPlay(false, 'Going there…');
        return `Off to ${Math.round(x)}, ${Math.round(z)}.`;
      },
      where: () => { const p = this.player.position, r = regionAt(p.x, p.z).a; return { x: p.x, y: p.y, z: p.z, region: REGION_INFO[r]?.name ?? r }; },
      setLevel: (L) => {
        for (const s of SKILLS) this.save.xp[s.id] = xpForLevel(L, s.id);
        this.applyCalling();
        this.hp = this.maxHp;
        this.hud.refresh();
        this.persist();
      },
      heal: () => { this.hp = this.maxHp; this.energy = 100; this.hud.refresh(); },
      give: (id, n) => { const ok = this.give(id, n); this.hud.refresh(); this.persist(); return ok; },
      addMarks: (n) => { this.addMarks(n); this.persist(); },
      hour: () => this.world.sky.hour,
      setHour: (h) => { this.world.sky.hour = h; },
      get god() { return dev.god; },
      set god(v) { dev.god = v; },
      get fast() { return dev.fast; },
      set fast(v) { dev.fast = v; },
      clearFoes: () => {
        let n = 0;
        for (const e of this.enemies) {
          if (!e.alive || e.pos.distanceTo(this.player.position) > 40) continue;
          e.takeDamage(e.hp + 1, this.player.position, this.elapsed);
          if (e.justDied) this.onEnemyKilled(e);
          n++;
        }
        return n;
      },
    };
  }

  private debugApi() {
    return {
      game: this,
      tp: (x: number, y: number, z: number) => { this.player.teleport(x, y, z); this.rig.snap(this.player.position); },
      /** Places aboard Gammer, in her frame (world/gammer.ts SPOTS). */
      gammerSpots: GAMMER_SPOTS,
      region: () => { const p = this.player.position; return { region: regionAt(p.x, p.z), zone: this.currentRegion, theme: this.regionTheme(), chunks: this.world.chunks.entries.size, covered: this.world.chunks.coveredRadius, gen: this.world.chunks.stats }; },
      info: REGION_INFO,
      give: (id: string, n = 1) => this.give(id, n),
      item: (id: string) => ITEMS[id],
      books: () => LORE_BOOKS,
      xp: (s: SkillId, n: number) => this.addXp(s, n),
      stage: (q: string, s: string) => this.setStage(q, s),
      hour: (h: number) => { this.world.sky.hour = h; },
      creature: (kind: CreatureKind, pal = {}) => new CreatureModel(kind, pal),
      figure: (look: Appearance) => new Humanoid(look),
      face: (canvas: HTMLCanvasElement, look: Appearance) => drawFace(canvas, look),
      prop: (item: string) => furniture(this.world.props, item, 0),
      inRoof: (x: number, y: number, z: number, m = 0) => inRoof(x, y, z, m),
      state: () => ({
        mode: this.mode, hp: this.hp, pos: this.player?.position.toArray().map((v) => +v.toFixed(2)), quests: { ...this.save.quests }, flags: { ...this.save.flags },
        marks: this.save.marks, inv: this.save.inv.filter(Boolean), levels: Object.fromEntries(SKILLS.map((s) => [s.id, this.level(s.id)])),
        calls: this.renderer.info.render.calls, tris: this.renderer.info.render.triangles, candidate: this.candidate?.label, dialogue: this.dialogue?.node,
      }),
      dragon: () => this.dragonPass.begin(),
      talk: (id: string) => { const n = this.npcs.find((x) => x.id === id); if (n) this.startDialogue(n); },
      choose: (i: number) => this.chooseOption(i),
      interact: () => { if (this.candidate) this.interact(this.candidate); return this.candidate?.label; },
      pull: () => this.pullLine(),
      key: (code: string) => { (this.input as unknown as { pressed: Set<string> }).pressed.add(code); },
      festival: () => this.festivals.view(),
      finishCasting: () => { if (this.casting) this.casting.t = this.casting.dur; },
      calling: (id: CallingId) => this.setCalling(id),
      skill: (i: number) => this.useAbility(3 + i),
      say: (t: string) => this.say(t),
      emoteWheel: () => { this.openWheel(false); },
    };
  }
}

void UP;
