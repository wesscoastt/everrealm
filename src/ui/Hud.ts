import { padWords, setPadWords } from './padWords';
import { quarrelPage } from './quarrelUi';
import { paintTree, talentSpot, TREE_Y } from './talentTree';
import { hairChoices } from '../data/hairStyles';
import type { Race } from '../data/peoples';
import { NEWS_V, newsHtml } from '../data/whatsNew';
import { HELP } from '../data/help';
import { Input } from '../systems/Input';
import { lastSfx } from '../systems/Audio';
import './styles.css';
import { SLOT_NAMES } from '../data/armour';
import type { OutfitSlot } from '../data/looks';
import { DYE_COST, DYE_SLOTS, type DyeChannel, type DyeSlot } from '../data/gearDyes';
import type { Equip } from '../data/items';
import './theme.css';
import './hearth.css';
import './reader.css';
import { Reader } from './reader';
import { kindOf, type ReadStyle } from '../data/reading';
import './shop.css';
import './mobile.css';
import { glyph } from './glyphs';
import type { EventCard, EventPanel } from '../game/Activities';
import type { ChronicleView } from '../game/Chronicle';
import { MAP_TOWNS } from '../data/mapTowns';
import { regionAt } from '../world/terrain';
import { bead, mapIcon, mapIconUrl, placeIcon, rimDart, townIcon, youDart } from './mapIcons';
import { carve } from './carve';
import { activeSet, GEAR_SETS, gearPoints, ITEMS, RARITY_COLOR, SkillId, type ItemDef } from '../data/items';
import { TROPHY_IDS, TROPHY_SETS, trophiesWorn, type TrophyId } from '../data/trophies';
import { baseOf, ENCHANTS, QUALITY } from '../data/gear';
import { levelForXp, MAX_LEVEL, RECIPES, SHOP_STOCK, SKILLS, Station, STATION_NAMES, UNLOCKS, xpForLevel } from '../data/gameplay';
import { places } from '../data/places';
import { continentChart } from '../world/atlas';
import { drawWorldMap, GAMMER_ROUTE, gammerNote, stormGlyph, turtleGlyph } from './worldMap';
import { MAP_SCALE, SQUARES, type SquareId, WMAX, WMAX_X, WMAX_Z, WMIN, WSIZE } from '../world/VoxelWorld';
import type { Interior } from './interiorMap';
import { POSTS } from '../data/travel';
import type { DailyView } from '../game/Dailies';
import type { FestivalView } from '../game/Festivals';
import type { GroupRow, TradeUi } from '../game/Social';
import type { ExchangeView } from '../game/Exchange';
import { MAIL_STACKS, postage, type MailView } from '../game/Mail';
import type { FinderView } from '../game/Dungeons';
import type { MusicView } from '../game/Stage';
import { PART_NAMES, type PartId } from '../data/tunes';
import { HENCHMEN, ROLE_DESC, ROLE_NAMES, ROLES } from '../data/dungeons';
import type { GuildRank, GuildView, HallView } from '../net/Online';
import { HALL_BY_ID, HALL_PROJECTS, PROJECT_BY_ID, type HallId } from '../data/guildhalls';

/** Settlements the Charter's chart marks before you've been (the rest of the map waits to be found). */
/** Minimap zoom steps, in CSS pixels per block, and the CSS width they're measured across. */
const MM_ZOOM = [0.55, 0.9, 1.4, 2.1, 3.2];
const MM_SPAN = 176;

/** Colours for activity markers. */
const ACT_COLOR: Record<string, string> = { event: '#ff9a2a', boss: '#e8402e', bossSoon: '#c0786a', shard: '#7fe0f4', task: '#ffd23a', taskDone: '#b8a878', treasure: '#d8402a', hunt: '#e0b070', project: '#d8a860' };
const ACT_KINDS = new Set(['event', 'boss', 'bossSoon', 'shard', 'task', 'taskDone', 'treasure', 'hunt', 'project']);


/** A filter's picture for the map's legend. */
const LEGEND: Record<string, string> = { quests: 'quest', towns: 'town', waymarks: 'waymark', events: 'event', bosses: 'boss', tasks: 'task', landmarks: 'mill', services: 'bank', post: 'post', people: 'giver' };
/** What each sort of thing under way is drawn as, and its dart on the rim of the small map: light side, dark side. */
const RIM: Record<string, [string, string]> = { quest: ['#fff0a0', '#e09a18'], event: ['#ffc070', '#d0600c'], boss: ['#ff9a80', '#b8261a'], shard: ['#d8faff', '#2c90c8'], hunt: ['#e8c490', '#8c5c2c'], project: ['#e8b080', '#8a5028'], pin: ['#b8ecff', '#1f7ac0'] };
import type { Appearance } from '../entities/humanoid';
import type { CouncilsView } from '../game/Councils';
import type { ColourVision, Inventory, SaveData } from '../game/state';
import { COLOUR_VISION_NAMES } from './colourVision';
import { FESTIVALS } from '../data/festivals';
import { abilityIcon, itemIcon, shapeIcon } from './icons';

/**
 * Puts an item's icon in front of its name wherever a message mentions it ("You no longer have
 * 3 Bronze bar."). Longest names first, so "Cooked trout" wins over "trout"; names are matched
 * whole and case-sensitively, so ordinary words in a sentence are left alone.
 */
let itemNameRe: RegExp | null = null;
const itemByName = new Map<string, string>();
function withItemIcons(html: string): string {
  if (!itemNameRe) {
    const names: string[] = [];
    for (const d of Object.values(ITEMS)) if (d.name.length >= 4 && !itemByName.has(esc(d.name))) { itemByName.set(esc(d.name), d.id); names.push(esc(d.name)); }
    names.sort((a, b) => b.length - a.length);
    itemNameRe = new RegExp('(^|[^\\w>])(' + names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![\\w])', 'g');
  }
  return html.replace(itemNameRe, (_m, pre: string, name: string) => `${pre}<img class="ric" src="${itemIcon(itemByName.get(name)!)}" alt="">${name}`);
}

/** The marks coin, for reward lines. */
const COIN_ICON = () => shapeIcon('coin', '#e8c050', '#a87a20');
import { CALLINGS, CallingDef, CallingId, callingById, LIGHT_ATTACK, type SkillDef } from '../data/classes';
import { INTERRUPT_OF, INTERRUPTS } from '../data/combat';
import { callingCard } from './callingCard';
import { applySkin, drawFace } from './skin';
import type { Calls } from '../game/Calls';
import './trade.css';
import './votes.css';
import { familyTree, familyWords } from './familyTree';
import { renderExpedition } from './expedition';
import './expedition.css';
import type { Expeditions } from '../game/Expeditions';
import type { CrewId, SupplyId } from '../data/expeditions';
import type { Families } from '../game/Families';
import { ShopWindow } from './shopWindow';
import type { StorySoFar } from '../data/storySoFar';

/** The pack's filter tabs, and which tab a thing belongs under. */
type BagFilter = 'all' | 'gear' | 'food' | 'mat' | 'tool' | 'other';
function bagKind(d: ItemDef): BagFilter {
  if (d.weapon || d.armor || d.jewel || d.unid) return 'gear';
  return d.kind === 'food' ? 'food' : d.kind === 'material' ? 'mat' : d.kind === 'tool' ? 'tool' : 'other';
}

export interface QuestEntry {
  id: string; name: string; notes: string; objectives: { text: string; done?: boolean; dist?: number }[]; done: boolean; story?: boolean;
  /** On the tracker and the map (false: hidden from both in the journal); the one put first; can be given up; points somewhere on the map. */
  tracked?: boolean; focus?: boolean; canAbandon?: boolean; onMap?: boolean;
}
/** How each service shows on the maps: a badge with a letter. */
const SERVICE_LOOK: Record<NonNullable<MapMarker['svc']>, { bg: string; fg: string; letter: string; name: string }> = {
  bank: { bg: '#e8c040', fg: '#2a1a00', letter: 'B', name: 'Bank' },
  craft: { bg: '#8a96a8', fg: '#191410', letter: 'C', name: 'Crafting' },
  shop: { bg: '#5fbf6a', fg: '#0a2410', letter: 'M', name: 'Merchant' },
  stable: { bg: '#b07a48', fg: '#2a1406', letter: 'S', name: 'Stable' },
  temple: { bg: '#e8e4f4', fg: '#3a2a6a', letter: '✚', name: 'Temple: kneel at the altar to unlearn skill points' },
  tavern: { bg: '#c8602a', fg: '#2a0e04', letter: 'T', name: 'Tavern: dice, cards and the Lady' },
};

export interface MapMarker { x: number; z: number; kind: 'quest' | 'npc' | 'enemy' | 'elite' | 'poi' | 'player' | 'post' | 'other' | 'event' | 'boss' | 'bossSoon' | 'shard' | 'task' | 'taskDone' | 'treasure' | 'waymark' | 'waymarkDim' | 'fair' | 'giver' | 'ally' | 'service' | 'gammer' | 'storm' | 'hunt' | 'project'; /** A storm at sea: how far it reaches, and the seconds left in it. */ r?: number; left?: number; label?: string; yaw?: number; id?: string;
  /** A service (kind 'service'): a bank, a place to craft, a merchant, a stable. */
  svc?: 'bank' | 'craft' | 'shop' | 'stable' | 'temple' | 'tavern';
  /** An objective's line under its quest's name, and whether it's the focused quest's. */
  sub?: string; focus?: boolean }

/** A town's project, as its window shows it. */
export interface ProjectView {
  name: string; town: string; blurb: string; stage: number; stages: string[]; what: string; status: string; perk: string; busy: boolean;
  needs: { item: string; need: number; got: number; have: number }[]; givers: { name: string; n: number; you: boolean }[]; mine: number; /** Your own count: there's no realm to share one with. */ alone: boolean;
}

/** The tracker for a running event, world boss or Shardfall (see game/Activities.ts). */
export type { EventCard, EventPanel } from '../game/Activities';
export interface PlateInfo { key: string; x: number; y: number; name: string; sub?: string; kind: 'npc' | 'enemy' | 'elite' | 'player'; hp?: number; mark?: string; targeted?: boolean; /** A foe's element (data/elements.ts): its glyph and colour before the name. */ el?: { glyph: string; color: string; name: string } }
export interface DialogueView { speaker: string; title: string; text: string; narrator: boolean; look?: Appearance; options: { text: string; leave?: boolean; tag?: string; tone?: 'light' | 'dark' }[] }

export interface FeatView { id: string; name: string; group: string; desc: string; have: number; need: number; done: boolean; marks: number; title: string; worn: boolean; points?: number; dye?: [string, string]; hidden?: boolean }

/** One skill as the Skills page shows it. */
export interface SkillCard { id: string; name: string; base: string; icon: string; desc: string; kind: string; need: number; open: boolean; unlocked: boolean; free: boolean; /** The weapon in your hand's own skill. */ carried?: boolean; rank: number; uses: number; next: number | null; from: number; morph: 'a' | 'b' | null; morphs: { key: 'a' | 'b'; name: string; desc: string }[] }
export interface SkillsView {
  pool: { total: number; left: number; insight: number; skills: number; morphs: number; talents: number };
  temple: boolean; respec: number;
  calling: SkillCard[]; utilities: SkillCard[]; weapons: SkillCard[];
  /** The realm's skill lines (data/skillLines.ts): open or not, and how they open. */
  lines: { id: string; name: string; blurb: string; opensWhen: string; open: boolean; skills: SkillCard[]; ranks: number; passives: { id: string; name: string; desc: string; icon: string; carried: boolean; need: number; got: boolean; live: boolean }[] }[];
}

/** The talent screen's view of a calling's trees (game/Game.ts talentView). */
export interface TalentView {
  points: number; total: number; level: number;
  calling: { name: string; role: string; color: string; icon: string; mechanic: string; plays: string; element: { name: string; color: string; glyph: string; weapon: boolean } | null };
  fighting: boolean;
  trees: { id: string; name: string; desc: string; icon: string; spent: number; gate: number; bar: string[]; talents: { id: string; name: string; desc: string; tier: number; ranks: number; rank: number; capstone: boolean; turn?: boolean; why: string | null; icon: string }[] }[];
  builds: ({ name: string; sum: string; on: boolean } | null)[];
  /** The paths between the trees (data/talents.ts BRIDGES): each joins two trees, on one of two rows. */
  bridges: { id: string; name: string; desc: string; between: [string, string]; row: number; need: number; tier: number; ranks: number; rank: number; capstone: boolean; why: string | null; icon: string }[];
}

/** What the crafting window shows besides the recipes themselves. */
export interface CraftView {
  region: string | null;
  kinds: { kind: 'w' | 'a'; known: string[]; researching: { affix: string; word: string; mins: number }[]; slots: number }[];
  apart: { id: string; name: string; kind: 'w' | 'a'; affix: string; word: string; known: boolean }[];
  recipes: Record<string, { known: boolean; colour: 'orange' | 'yellow' | 'green' | 'grey'; word: string; xp: number; block: string | null }>;
}

export interface UiCtx {
  /** A window opened (the new player's intro quest counts the first of each). */
  panelShown?(p: PanelId): void;
  save: SaveData;
  inv: Inventory;
  level(s: SkillId): number;
  useSlot(i: number): void;
  /** Tidy the pack: stacks together, in order. */
  sortPack(): void;
  /** Send every crafting material in the pack to the bank's material storage, and how many of a thing are there. */
  bankMats(): void;
  stored(id: string): number;
  /** Put on the best gear you carry. */
  equipBest(): void;
  daily(): DailyView;
  festival(): FestivalView;
  /** The trade on the table, if any, and what to do with it. */
  trade(): TradeUi | null;
  tradeAdd(id: string, n?: number): void;
  tradeRemove(i: number): void;
  tradeMarks(n: number): void;
  tradeLock(): void;
  tradeAccept(): void;
  tradeCancel(): void;
  /** The guild panel: your guild (null: none), whether you're online at all, and what you can do. */
  guild(): { view: GuildView | null; online: boolean };
  guildDo(what: 'found' | 'leave' | 'kick' | 'rank' | 'motto', a?: string, b?: string): void;
  /** Your guild's hall (null: none heard, or offline), and what you can do about it. */
  hall(): HallView | null;
  hallDo(what: 'give' | 'vault' | 'pick' | 'go' | 'leave', a?: string | null, n?: number): void;
  /** Friends: the list (with where each online one is), and what to do with one. */
  friends(): { rows: { name: string; online: boolean; where: string | null }[]; online: boolean };
  friendDo(what: 'add' | 'remove' | 'whisper' | 'invite' | 'travel', name: string): void;
  /** The group frame's buttons: leave, or (leading) promote or remove someone. */
  groupDo(what: 'leave' | 'promote' | 'kick' | 'whisper', name?: string): void;
  /** Leading the group (for the frame's menu). */
  groupLeader(): boolean;
  claimLogin(): void;
  /** Down and waiting for help: give up waiting and come round at the usual place. */
  respawnNow(): void;
  feats(): FeatView[];
  /** The garden journal: what you've grown and how well, the flower colours, the animals, the season's show. */
  gardenView(): { grown: { name: string; n: number; best: number }[]; colours: { name: string; found: string[]; of: number }[]; animals: { name: string; heart: number; word: string }[]; show: { name: string; place: number; today: boolean }[]; totals: [string, number][] };
  /** How a piece binds, or that it's bound to you (game/LootRolls.ts). */
  bindOf?(id: string): 'bound' | 'pickup' | 'equip' | null;
  /** Your trade and today's jobs (data/jobs.ts). */
  tradeView(): ReturnType<Calls['view']>;
  takeTrade(id: string): void;
  /** The library: every lore book, shelf by shelf, and which you've read (data/lorebooks.ts). */
  library(): { shelf: string; books: { id: string; title: string; where: string; read: boolean; cover: string; slim: boolean }[] }[];
  readBook(id: string): void;
  /** The factions: which you've joined, your rank, and what's next (data/factions.ts). */
  /** The main story in plain words: the short version, what we know, and every finished chapter (data/storySoFar.ts). */
  storySoFar(): StorySoFar;
  /** The cinematics this character's seen, and watching one again. */
  cines(): { id: string; title: string; quest: string }[];
  watchCine(id: string): void;
  factions(): { id: string; name: string; where: string; blurb: string; join: string; rank: string | null; rankIdx: number; ranks: string[]; next: string | null; open: boolean }[];
  /** Standing in each region (data/standing.ts). */
  character(): { align: number; band: string; blurb: string; traits: { name: string; word: string }[]; regard: { name: string; kind: string; word: string; value: number }[]; people: { name: string; word: string; value: number }[]; decisions: string[]; history: string[] };
  standing(): { id: string; name: string; points: number; rank: string; off: number; from: number; next: { name: string; at: number; off: number } | null }[];
  calling(): CallingId;
  /** The calling's talent trees: points to spend, and each talent's state (why it can't be learned yet, if not). */
  talents(): TalentView;
  /** Mastery past level 100 (data/mastery.ts): points earned and spent, the three sets; a point into a passive, or (at a temple) all back. */
  mastery(): MasteryView;
  /** The journal's bestiary: every creature of the wilds, with how many you've killed (data/bestiary.ts). */
  chronicle(): ChronicleView;
  hearsay(): { to: { id: string; name: string; land: string; who: string; away: number }[]; sky: { name: string; seen: number; word: string; land: string; who: string; text: string }[]; scenes: number; found: number };
  /** What the towns are voting on (game/Councils.ts). */
  votes(): CouncilsView; families(): ReturnType<Families['view']>; expedition(): ReturnType<Expeditions['view']>; expeditionGo(id: string, crew: CrewId[], sup: Record<SupplyId, number>): void; faceOf(id: string): Appearance | null;
  markets(): { land: string; towns: string; what: string; why: string; left: string; got: boolean }[];
  manners(): ReturnType<import('../game/Manners').Manners['view']>;
  people(): { total: number; heard: number; talks: number; towns: { town: string; news: string; people: { name: string; title: string; mood: string; ties: string; heard: string; has: string; x: number; z: number }[] }[] };
  bestiary(): { tiers: readonly number[]; entries: BestiaryEntry[] };
  masterySpend(id: string): string | null;
  /** Skills (ESO's): unlocked with points, ranked by use, morphed at rank IV (game/Game.ts skillsView). */
  skillsView(): SkillsView;
  /** One of a skill line's passives, for a point (data/linePassives.ts). */
  learnLinePassive(id: string): string | null;
  unlockSkill(id: string): string | null;
  morphSkill(id: string, which: 'a' | 'b'): string | null;
  /** Builds: save what's learned (and the utilities) into slot i, or put slot i's back. */
  saveBuild(i: number): string | null;
  loadBuild(i: number): string | null;
  learnTalent(id: string): string | null;
  resetTalents(): string | null;
  /** The bar: the two utilities chosen, the three to choose from, the signature, heal and elite, and the weapon skill. */
  bar(): { chosen: string[]; pool: SkillDef[]; cross: string[]; signature: SkillDef; heal: SkillDef; elite: SkillDef; elites: SkillDef[]; weapon: SkillDef };
  setUtilities(ids: string[]): string | null;
  setElite(id: string): string | null;
  /** Change calling; returns why it can't be done, or null. */
  setCalling(id: CallingId): string | null;
  /** Whether this character still has its one change of calling (characters from before callings were for life). */
  callingFree(): boolean;
  /** The calling you're apprenticed to, and the master who taught you. */
  apprentice(): { name: string; master: string } | null;
  /** Wear a feat's title (null for none). */
  wearTitle(id: string | null): void;
  unequip(slot: keyof Equip): void;
  /** Armour dyes (data/gearDyes.ts): what's on each slot, the dyes you have, and dyeing a channel. */
  gearDyes(): Record<DyeSlot, { main?: string; trim?: string }>;
  /** The wardrobe in the world (owner 2026-11-12: "add a way to equip and unequip outfits in game"): costumes, hats, saved outfits. */
  wardrobe(): {
    costumes: { id: string; name: string }[]; costume: string | null; hats: { id: string; name: string }[]; hat: string; hairStyle: number; race?: Race;
    /** The five outfits (null: empty), and the one being worn, which keeps what's changed. */
    outfits: ({ name: string } | null)[]; tab: number | null;
    /** Each outfit slot: what's worn, the outfit's piece there (null: empty, the gear shows), hidden, and the looks collected (data/looks.ts). */
    looks: { slot: OutfitSlot; worn: string | null; pick: string | null; hidden: boolean; options: { id: string; name: string }[] }[];
    cloak: { has: boolean; hidden: boolean; design: string | null; designs: { id: string; name: string }[] };
    /** The real gear shown instead of the outfit; every piece in the chest's colours. */
    gearShown: boolean; matchChest: boolean;
  };
  /** Put a collected piece's look in an outfit slot (null: empty, the gear shows; 'hide': a helm or gloves only). */
  showLook(slot: OutfitSlot, id: string | null): void;
  /** The cloak: 'hide', 'plain', or a design you have. */
  showCloak(choice: string): void;
  /** Show the outfit, or the gear as it is. */
  toggleOutfitShown(): void;
  /** Every piece in the chest's colours, or each in its own. */
  toggleMatchChest(): void;
  restyleHair(i: number): void;
  wearCostume(id: string | null): void;
  wearHat(id: string): void;
  saveOutfit(i: number): void;
  wearOutfit(i: number): void;
  dyePalette(): { name: string; hex: string }[];
  dyeGear(slot: DyeSlot, channel: DyeChannel, hex: string | null): void;
  /** The armour worn: what it takes off a hit, the weights and what they do, the set in force. */
  armourSummary(): { defense: number; weights: string; set: string | null; trophy: string | null };
  /** The backpack you wear (null: none yet), and hiding or showing it. */
  packInfo(): { name: string; slots: number; hidden: boolean } | null;
  togglePack(): void;
  /** Helm and gloves drawn or hidden (they guard you either way). */
  gearShown(): { head: boolean; hands: boolean };
  /** Horsemanship rank, and blocks to the next (null at the top). */
  ridingInfo(): { rank: number; next: number | null };
  toggleGearShown(slot: 'head' | 'hands'): void;
  dropSlot(i: number): void;
  craft(recipe: string, count: number, opts?: { affix?: string; q?: number }): void;
  /** The crafting window's state (game/Game.ts craftView): known recipes and their colours, leanings, research. */
  craftView(): CraftView;
  craftCost(recipe: string, opts: { affix?: string; q?: number }): Record<string, number>;
  /** Take a piece apart at the anvil to research its leaning: why not, or null. */
  takeApart(id: string): string | null;
  /** A craft's passives (data/crafting.ts), and spending a point on one. */
  passivesOf(craft: SkillId): { points: number; list: { id: string; name: string; ranks: number; rank: number; desc: string[] }[] };
  learnPassive(id: string): string | null;
  buy(item: string): void;
  sell(slot: number): void;
  /** Kept things are never sold by Sell all (the padlock); tools, trophies and epics start kept. */
  kept(id: string): boolean;
  toggleKeep(id: string): void;
  /** Junk is what Sell junk sells: plain weapons and armour, and whatever you mark. */
  junk(id: string): boolean;
  toggleJunk(id: string): void;
  /** Sell so many of one thing (the Sell tab's amount). */
  sellSome(id: string, n: number): void;
  /** The rod you fish with and the bait on your hook (chosen by clicking them in your pack). */
  fishingRod(): string | null;
  /** The light you carry (the Light slot), and putting one there or taking it off. */
  lightWorn(): string | null;
  setLight(id: string | null): void;
  baitOnHook(): string | null;
  /** The most of a thing you could buy now, and buying so many at once. */
  buyMax(item: string): number;
  buySome(item: string, n: number): void;
  sellAllPlan(only?: 'junk'): { slots: number[]; things: number; marks: number };
  sellAll(only?: 'junk'): void;
  /** Open the writer for a message post where you stand. */
  writePost(): void;
  /** Buy one back of the i-th thing on the buy-back list (ShopView.buyback). */
  buyBack(i: number, n?: number): void;
  quests(): QuestEntry[];
  trackQuest(id: string, on: boolean): void;
  focusQuest(id: string | null): void;
  showQuestOnMap(id: string): void;
  /** Where a quest (or a lead) points next, if it points anywhere. */
  questSpot(id: string): { x: number; z: number } | null;
  abandonQuest(id: string): void;
  dialogueChoose(i: number): void;
  settingsChanged(): void;
  sfx(name: 'click' | 'open' | 'close' | 'page'): void;
  /** Deletes the character being played and goes back to character select. */
  resetSave(): void;
  ability(i: number): void;
  /** Open the companions window (U). */
  companions(): void;
  /** The emote wheel (ui/emoteWheel.ts), left open to click at. */
  emoteWheel(): void;
  /** Send what was typed in the chat box (lines and /commands). */
  say(text: string): void;
  /** True on the menus (character select, creator), false in the world. */
  inMenu: boolean;
  mapImage: HTMLCanvasElement;
  /** The explored map of Morrow's half of the world, once any of it has been seen. */
  mapImageEast: HTMLCanvasElement | null;
  mapImageSouth: HTMLCanvasElement | null;
  mapMarkers(): MapMarker[];
  /** Marks to go to a waymark from here, or null if it can't be reached that way now. */
  waymarkFare(id: string): number | null;
  travelWaymark(id: string): void;
  /** Your home's name (null if you have none), and going there. */
  homeName(): string | null;
  travelHome(): void;
  /** Every home you hold, the one you live in first (the Homes page in Social). */
  homeList(): { id: string; name: string; where: string; current: boolean; kind: string }[];
  /** Every sign post standing in the realm (owner 2026-11-27: "put sign posts in social so people can reinforce them or find them"). */
  postList(): { id: number; text: string; by: string; up: number; mine: boolean; voted: boolean; where: string; dist: number; daysLeft: number | null; weathered: boolean }[];
  postFind(id: number): void;
  postUp(id: number): void;
  /** Travel to one of them. */
  travelHomeTo(id: string): void;
  /** The dungeon or tower you're in (null: none), and leaving it. */
  instance?(): string | null;
  leaveInstance?(): void;
  /** The Endless Tower at a glance, for the group finder's tab. */
  towerView?(): { best: number; reached: number; climbing: number | null; day: [number, number, boolean]; week: [number, number, boolean]; board: { name: string; floor: number }[] };
  /** The Survival Games' tab (game/Survival.ts): its page, and what its buttons do. */
  survivalPage?(): string;
  /** The Quarrel, five a side (game/Quarrel.ts), for its page in the finder. */
  quarrelView?(): import('../game/Quarrel').QuarrelView;
  quarrelDo?(what: 'join' | 'leave'): void;
  survivalDo?(what: 'go' | 'leave', id?: string): void;
  currentStation: Station | null;
  /** The trader whose panel is open. */
  shop(): ShopView;
  /** The Charter Post stop the player is standing at. */
  travel(): TravelView;
  /** The town project whose window's open (game/Projects.ts), and giving to it. */
  project(): ProjectView | null;
  projectGive(item: string, n: number): void;
  travelTo(id: string): void;
  /** Whether a shop's item can be tried on (worn, or a mount led out beside you), and trying it. */
  canPreview(id: string): boolean;
  previewItem(id: string): void;
  /** The Exchange's book (game/Exchange.ts). */
  exchange(): ExchangeView;
  exBuy(id: number): void;
  exPost(item: string, n: number, price: number): void;
  exTakeBack(id: number): void;
  exWant(item: string, n: number, price: number): void;
  exFill(id: number): void;
  exUnwant(id: number): void;
  exReload(): void;
  /** Take your stall down (its stock comes back to your pack). */
  exStallDown(): void;
  /** Letters by the Charter Post (game/Mail.ts). */
  mail(): MailView;
  mailDo(what: 'read' | 'back' | 'write' | 'reply' | 'attach' | 'send' | 'take' | 'delete' | 'return' | 'reload', id?: number, item?: string, n?: number): void;
  /** The Group Finder (game/Dungeons.ts). */
  finder(): FinderView;
  /** The songbook: instruments, tunes, the band (game/Stage.ts). */
  music(): MusicView;
  musicDo(what: 'take' | 'away' | 'play' | 'stop' | 'part' | 'strike', arg?: string): void;
  finderDo(what: 'role' | 'hench' | 'find' | 'now' | 'cancel' | 'leave' | 'vet' | 'rhench' | 'rfind' | 'wbfind' | 'wbstop' | 'lfgpost' | 'lfgstop' | 'lfgjoin', id?: string): string | null;
}

export interface TravelView {
  from: string;
  /** How each stop is reached from here: the cart along the roads, a boat crossing, or the ferry (pinned on the map). */
  stops: { id: string; name: string; fare: number; note: string; by: 'ride' | 'cross' | 'ferry'; known: boolean; here: boolean }[];
}

export interface ShopView {
  name: string;
  /** First name used in price lines, e.g. "Tamsin offers 6 each". */
  who: string;
  stock: { item: string; price: number }[];
  sellPrice(id: string): number;
  /** Whether they're paying over for it, or have had too much of it (data/trade.ts); and what they're short of. */
  going(id: string): 'up' | 'down' | null;
  short: string[];
  /** What you've sold lately, newest first, to buy back at what you got for it. */
  buyback: { id: string; n: number; price: number }[];
  footer: string;
  /** Prices in a festival token instead of marks: its name and how many you have. */
  currency?: { id: string; name: string; have: number };
  /** Who stands behind it. */
  keeper?: { name: string; title: string; look: Appearance; says?: string };
}

/** The controller's buttons, for the Controls page while you're using one (systems/Gamepad.ts). */
const PAD_HELP: [string, string][] = [
  ['Left stick', 'Move; click it to sprint'], ['Right stick', 'Look; click it for first person, hold it for the next target'], ['Right stick, held in and pushed up or down', 'Bring the camera in or out'],
  ['RT', 'Strike'], ['LT', 'Hold to block; with A, dodge. In the water or the air, down'], ['X Y B RB', 'Skills 2 to 5; with LB held, 6 to 9'], ['A', 'Talk, use, gather, or jump; hold it to reel in a fish'],
  ['LB + A', 'Answer an invite or a roll for loot; the player in front of you; or the chat, with the emotes'], ['LB + RT', 'Songbook'], ['LB + LT', 'Hold for the emote wheel: the right stick picks, let go to do it'],
  ['▲ ▼ ◀ ▶', 'Food, horse, light, weapon away'], ['LB + ▲ ▼ ◀ ▶', 'Skills, group finder, companions, social'], ['LB + left stick', 'Click it for talents'], ['LB + right stick', 'Click it to sneak'],
  ['⧉', 'Map; with LB, the journal'], ['Start', 'This menu; with LB, your pack'], ['In a window', 'The D-pad or left stick picks, A presses, B goes back, LB and RB change tab, the right stick scrolls'],
  ['In your pack', 'X locks a thing, Y marks it junk, LT + A drops it'], ['On the map', 'The right stick moves it, LT and RT zoom, X sets a waypoint or picks a waymark, Y comes back to you'], ['At the helm', 'The stick sets the sails and steers; X fires to port, B to starboard, RT where you look, Y the chasers, A over the side'], ['Building', 'A lays, X digs or picks up, Y turns, LB and RB change what you hold, B stops'],
];
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
};
/** How long ago, roughly: 'just now', '5 min ago', '3 h ago', '2 days ago'. */
const ago = (t: number) => { const s = (Date.now() - t) / 1000; return s < 90 ? 'just now' : s < 5400 ? `${Math.round(s / 60)} min ago` : s < 129600 ? `${Math.round(s / 3600)} h ago` : `${Math.round(s / 86400)} days ago`; };
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Make `el`'s children match `next`'s, keeping every node that's still the same kind of thing in place
 * (so its hover, scroll, focus and running animation stay) and changing only text and attributes that differ. */
export function patchChildren(el: Element, next: Element): void {
  const want = Array.from(next.childNodes), have = Array.from(el.childNodes);
  want.forEach((n, i) => {
    const o = have[i];
    if (!o) { el.appendChild(n); return; }
    if (o.nodeType !== n.nodeType || (o instanceof Element && (o.tagName !== (n as Element).tagName))) { el.replaceChild(n, o); return; }
    if (!(o instanceof Element)) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; return; }
    const ne = n as Element;
    for (const a of Array.from(o.attributes)) if (!ne.hasAttribute(a.name)) o.removeAttribute(a.name);
    for (const a of Array.from(ne.attributes)) if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value);
    patchChildren(o, ne);
  });
  for (let i = have.length - 1; i >= want.length; i--) have[i].remove();
}

export interface MasteryView {
  open: boolean; earned: number; next: number | null; spent: number; left: number; temple: boolean;
  sets: { id: string; name: string; blurb: string; icon: string; color: string; passives: { id: string; name: string; n: number; cap: number; now: string; at: string }[] }[];
}

export interface BestiaryEntry { type: string; name: string; level: number; where: string[]; kills: number; how: string; loot: string[]; note?: string }

export type PanelId = 'inv' | 'skills' | 'talents' | 'journal' | 'craft' | 'shop' | 'map' | 'settings' | 'read' | 'travel' | 'trade' | 'guild' | 'exchange' | 'finder' | 'music' | 'mail' | 'project' | 'expedition';

/** The keys you can move in the options: the key each starts on, and what it does. */
const KEY_ACTIONS: [string, string][] = [
  ['KeyW', 'Forward'], ['KeyS', 'Back'], ['KeyA', 'Left'], ['KeyD', 'Right'], ['Space', 'Jump'], ['ShiftLeft', 'Sprint'],
  ['KeyQ', 'Dodge roll'], ['KeyV', 'Block'], ['Tab', 'Target the nearest'], ['KeyE', 'Talk, use, gather'],
  ['Digit1', 'Skill 1'], ['Digit2', 'Skill 2'], ['Digit3', 'Skill 3'], ['Digit4', 'Skill 4'], ['Digit5', 'Skill 5'], ['Digit6', 'Skill 6'], ['Digit7', 'Skill 7'], ['Digit8', 'Skill 8'],
  ['KeyF', 'Eat'], ['KeyG', 'Mount'], ['KeyH', 'Sheathe your weapon'], ['KeyL', 'Your light'], ['KeyZ', 'Emote wheel'],
  ['KeyB', 'Pack'], ['KeyK', 'Skills'], ['KeyT', 'Talents'], ['KeyJ', 'Journal'], ['KeyM', 'Map'], ['KeyP', 'Group finder'], ['KeyO', 'Social'], ['KeyU', 'Companions'], ['KeyN', 'Songbook'],
];
/** A key's name as it's written on it. */
const keyName = (code: string) => code.replace(/^Key/, '').replace(/^Digit/, '').replace(/^Arrow/, '').replace(/(Left|Right)$/, (m, side) => (/^(Shift|Control|Alt|Meta)/.test(code) ? '' : side)).replace(/^Control$/, 'Ctrl') || code;

export class Hud {
  readonly root = document.getElementById('ui')!;
  private q = <T extends HTMLElement = HTMLElement>(sel: string) => this.root.querySelector(sel) as T;
  private plates = new Map<string, HTMLElement>();
  private platesLayer!: HTMLElement;
  private floaters!: HTMLElement;
  private mm!: HTMLCanvasElement;
  private mmCtx!: CanvasRenderingContext2D;
  /** Minimap zoom step (MM_ZOOM) and whether it turns with the camera; remembered in this browser. */
  private mmZoom = 2;
  /** Buildings' names, shown on the minimap at the two closest zooms (GameWorld.buildingLabels). */
  mapLabels: { x: number; z: number; text: string }[] = [];
  /** Underground in a dungeon or delve: its plan (ui/interiorMap.ts), drawn on the minimap in place of the land above. */
  interior: Interior | null = null;
  private mmRotate = false;
  /** Listening for full screen ending (Esc, F11), so the Settings box stays right. */
  private fsWatch = false;
  private eventEl!: HTMLElement;
  private eventKey = '';
  /** Attuned waymarks where they were last drawn on the world map (canvas pixels), for clicks. */
  private wmHits: { x: number; y: number; id: string; name: string }[] = [];
  /** The world map's view (centre, canvas pixels per block, zoom limits), hover point and hidden icon kinds. */
  /** Turn the figure in your pack window (the right stick). */
  spinDoll(by: number): void { this.dollYaw += by; }
  /** The open map in a controller's hands (buildMap). */
  mapPad: { pan(dx: number, dy: number): void; zoom(k: number): void; pick(): void; home(): void } | null = null;
  private mapView = { cx: 1024, cz: 1024, k: 1, kMin: 0.2, kMax: 7, dpr: 1, fresh: true, world: false, hover: null as { x: number; y: number } | null, hits: [] as { x: number; y: number; name: string; sub: string }[], hidden: new Set<string>(['people']) };
  /** A waypoint the player dropped on the map; it shows on the minimap too. */
  pin: { x: number; z: number } | null = null;
  private portrait!: HTMLCanvasElement;
  open = new Set<PanelId>();
  private selQuest = '';
  /** The talent tree open on the Calling page (by index), or -1 for the one with the most points in it. */
  private talTree = -1;
  private openSkill: SkillId | null = null;
  private counter!: ShopWindow;
  /** The Exchange panel: which page, what's typed in the search, the stack being priced. */
  private exTab: 'buy' | 'sell' | 'want' = 'buy';
  /** The Wanted page's order form: the search, and the item picked. */
  private exWantQuery = '';
  private exWantPick: string | null = null;
  /** The dungeon the Group Finder shows first (the door you came to). */
  finderAt: string | null = null;
  private exQuery = '';
  private exSell: string | null = null;
  private dlgOptions: HTMLButtonElement[] = [];
  /** The answer picked out for the controller and the arrow keys (owner 2026-11-27: "scroll thru answer choices on controller"). */
  private dlgSel = 0;
  private dragFrom = -1;
  /** Your character in the pack (ui/Doll.ts): the canvas it's drawn into, and which way it faces. */
  dollCanvas: HTMLCanvasElement | null = null;
  dollYaw = 0.45;
  dialogueOpen = false;
  private lastBanner = '';

  constructor(private ctx: UiCtx) {
    // Any button, tab, option or slot that made no sound of its own when pressed gets a soft click
    // (after the press is handled, so a button that opens a window or plays its own sound isn't doubled)
    document.addEventListener('click', (e) => {
      const t = e.target as HTMLElement | null;
      if (!t?.closest('button, .opt, .slot, .ab-slot, .menu-btn, .tab, .gm, [data-st], [data-ch], [data-pick], [data-add]')) return;
      if (performance.now() - lastSfx.at < 80) return;
      ctx.sfx('click');
    });
    window.addEventListener('keydown', (e) => this.journalKey(e), true);
    applySkin();
    carve(document.documentElement.style);
    setTimeout(() => continentChart(), 3000); // paint the map's chart ahead of the first look
    this.build();
  }

  // ------------------------------------------------------------------ Construction
  private build(): void {
    const r = this.root;
    r.innerHTML = '';
    this.platesLayer = el('div'); this.platesLayer.id = 'plates'; this.platesLayer.className = 'hud-only';
    this.floaters = el('div'); this.floaters.id = 'floaters'; this.floaters.className = 'hud-only';
    r.append(this.platesLayer, this.floaters);

    const pf = el('div', 'unit frame hud-only');
    pf.id = 'player-frame';
    pf.innerHTML = `<div class="portrait"><canvas width="32" height="32"></canvas><div class="lvl">1</div></div>
      <div class="info"><div class="name"><span class="pn">Traveller</span><small class="pt">Hollindale</small></div>
      <div class="bar hp"><i class="lag"></i><i class="fill"></i><b></b></div><div class="bar en" title="Stamina: running, the dodge, the guard and the body's skills"><i></i><b></b></div><div class="bar mg" title="Magicka: what spells are paid in"><i></i><b></b></div></div>`;
    r.append(pf);
    this.portrait = pf.querySelector('canvas')!;

    const tf = el('div', 'unit frame hud-only');
    tf.id = 'target-frame';
    tf.innerHTML = `<div class="portrait"><span class="tl">3</span></div><div class="info"><div class="name"><span class="tn"></span><small class="ts"></small><small class="tel"></small></div><div class="bar hp"><i class="fill"></i><b></b></div><div class="tthreat"></div><div class="castbar"><i></i><b></b></div></div>`;
    r.append(tf);

    const boss = el('div', 'hud-only'); boss.id = 'bossbar';
    boss.innerHTML = '<div class="bb-head"><b class="bb-name"></b><span class="bb-rage">Enraged</span><small class="bb-lvl"></small></div><div class="bb-bar"><i class="bb-fill"></i><i class="bb-mark"></i><span class="bb-num"></span></div><div class="bb-stagger" title="Stagger: stuns and knockdowns fill it; full, it reels"><i></i></div><div class="castbar"><i></i><b></b></div>';
    r.append(boss);
    const hurt = el('div', ''); hurt.id = 'hurt'; r.prepend(hurt);
    const evp = el('div', 'event-panel hud-only');
    evp.innerHTML = '<div class="ev-head"><img alt=""><div><small class="ev-kind"></small><b class="ev-title"></b></div><span class="ev-time"></span></div><div class="ev-in"><div class="ev-goal"></div><div class="ev-rows"></div><div class="ev-share"></div></div>';
    const evc = el('div', 'hud-only'); evc.id = 'evcard'; r.append(evc);
    r.append(evp);
    this.eventEl = evp;
    const mmw = el('div', 'minimap-wrap hud-only');
    mmw.innerHTML = `<div class="zone-label">Hollindale</div><div class="minimap" title="Click to open the map (M)"><canvas width="352" height="352"></canvas><button class="mm-b mm-in" title="Zoom in">+</button><button class="mm-b mm-out" title="Zoom out">−</button><button class="mm-b mm-rot" title="Turn the map with the camera">⟲</button></div><div class="mm-row"><span class="clock">08:30</span><span class="daypart">Morning</span><span class="net"></span></div><div class="mm-mail" title="Letters waiting at the Charter Post"><img alt=""><b></b></div>`;
    r.append(mmw);
    this.mm = mmw.querySelector('canvas')!;
    this.mmCtx = this.mm.getContext('2d')!;
    const mmEl = mmw.querySelector('.minimap') as HTMLElement;
    mmEl.addEventListener('click', () => this.toggle('map'));
    const zoom = (d: number) => { this.mmZoom = Math.max(0, Math.min(MM_ZOOM.length - 1, this.mmZoom + d)); this.saveMinimap(); };
    const btn = (sel: string, fn: () => void) => mmw.querySelector(sel)!.addEventListener('click', (e) => { e.stopPropagation(); fn(); this.ctx.sfx('click'); });
    btn('.mm-in', () => zoom(1));
    btn('.mm-out', () => zoom(-1));
    btn('.mm-rot', () => { this.mmRotate = !this.mmRotate; mmw.querySelector('.mm-rot')!.classList.toggle('on', this.mmRotate); this.saveMinimap(); });
    mmEl.addEventListener('wheel', (e) => { e.preventDefault(); e.stopPropagation(); zoom(e.deltaY < 0 ? 1 : -1); }, { passive: false });
    try {
      const saved = JSON.parse(localStorage.getItem('everrealm.minimap') ?? '{}');
      if (typeof saved.zoom === 'number') this.mmZoom = Math.max(0, Math.min(MM_ZOOM.length - 1, saved.zoom));
      if (saved.rotate) { this.mmRotate = true; mmw.querySelector('.mm-rot')!.classList.add('on'); }
    } catch { /* storage unavailable: defaults */ }

    const tr = el('div', 'hud-only'); tr.id = 'tracker'; r.append(tr);
    window.addEventListener('resize', () => { this.stackTracker(); this.fitChat(); });
    // The bar's width changes with the calling and the screen: keep the chat clear of it
    setInterval(() => { this.placeMenu(); this.fitChat(); }, 1000);

    this.buildChat();
    const ab = el('div', 'hud-only'); ab.id = 'actionbar';
    const slot = (i: number, k: string, key: string, t: string) => `<div class="ab-slot" data-ab="${i}" title="${t} (${key})"><img src="${abilityIcon(k)}" alt=""><span class="key">${key}</span><div class="cd"></div><div class="cdt"></div></div>`;
    ab.innerHTML = `<div id="xpbar" title="Your level: earned by fighting and by quests"><div id="skillxp"><span></span><div class="bar"><i></i><b></b></div></div><div class="label">Level 1</div><div class="bar xp"><i></i><b></b></div></div>
      <div id="ab-gauge"><i></i><span></span></div>
      <div class="ab-plate frame">
        ${[['strike', '1', 'Attack: auto-attack on or off'], ['cleave', '2', 'Cleave'], ['riposte', '3', 'Weapon skill']].map(([k, key, t], i) => slot(i, k, key, t)).join('')}
        <div class="ab-sep"></div>
        ${slot(3, 'dressing', '4', 'Heal')}
        <div class="ab-sep"></div>
        ${[5, 6, 7].map((key, j) => slot(4 + j, 'strike', String(key), 'Utility')).join('')}
        <div class="ab-sep"></div>
        ${slot(7, 'star', '8', 'Elite')}
        ${slot(10, 'bash', '9', 'Interrupt')}
        <div class="ab-sep"></div>
        ${slot(8, 'roll', 'Q', 'Dodge roll')}
        <div class="ab-slot" data-ab="9" title="Eat the best food you're carrying (0 or F)"><img src="${abilityIcon('eat')}" alt=""><span class="key">0</span><span class="count"></span><div class="cd"></div><div class="cdt"></div></div>
      </div>`;
    r.append(ab);
    ab.querySelectorAll<HTMLElement>('.ab-slot').forEach((s) => s.addEventListener('click', () => this.ctx.ability(Number(s.dataset.ab))));
    // The windows' own strip in the corner; on a touch screen it goes back in under the skills (placeMenu)
    const mm = el('div', 'menu-btns hud-only'); mm.id = 'micromenu';
    mm.innerHTML = `
      <button class="menu-btn" data-p="inv" title="Your pack (B)">${glyph('inv')}<b>B</b></button>
      <button class="menu-btn" data-p="skills" title="Skills (K)">${glyph('skills')}<b>K</b></button>
      <button class="menu-btn" data-p="talents" title="Talents and builds (T)">${glyph('talents')}<b>T</b></button>
      <button class="menu-btn" data-p="journal" title="Journal (J)">${glyph('journal')}<b>J</b></button>
      <button class="menu-btn" data-p="map" title="Map (M)">${glyph('map')}<b>M</b></button>
      <button class="menu-btn" data-p="finder" title="Group Finder: dungeons, with a group or henchmen (P)">${glyph('finder')}<b>P</b></button>
      <button class="menu-btn" data-p="guild" title="Friends and guild (O)">${glyph('guild')}<b>O</b></button>
      <button class="menu-btn" data-c="1" title="Your companions: call one to your side, or send them back (U)">${glyph('allies')}<b>U</b></button>
      <button class="menu-btn" data-p="settings" title="Menu (Esc)">${glyph('settings')}<b>Esc</b></button>`;
    r.append(mm);
    mm.querySelectorAll<HTMLElement>('.menu-btn').forEach((b) => b.addEventListener('click', () => (b.dataset.c ? this.ctx.companions() : this.toggle(b.dataset.p as PanelId))));

    r.append(Object.assign(el('div', 'frame hud-only'), { id: 'prompt' }));
    const cb = el('div', 'frame hud-only'); cb.id = 'castbar'; cb.innerHTML = '<div class="label"></div><div class="bar"><i></i></div>'; r.append(cb);
    // First person: the crosshair, with what's under it, and the red at the edges when you stand in a telegraph
    // The bash cue: held guard, a foe in reach (gold and pulsing when what it's winding up can be broken)
    const bh = el('div', 'hud-only'); bh.id = 'bash-hint'; bh.innerHTML = '<b></b><span></span>'; r.append(bh);
    const ch = el('div', 'hud-only'); ch.id = 'crosshair'; ch.innerHTML = '<div class="ch-mark"><i></i><i></i><i></i><i></i></div><div class="ch-name"></div><div class="ch-hp"><i></i></div><div class="castbar"><i></i><b></b></div>'; r.append(ch);
    r.append(Object.assign(el('div', 'hud-only'), { id: 'fp-danger' }));
    r.append(Object.assign(el('div', 'hud-only', 'Pull!'), { id: 'bite' }));
    r.append(Object.assign(el('div', 'hud-only'), { id: 'loot' }));
    r.append(Object.assign(el('div', 'hud-only'), { id: 'xpdrops' }));
    r.append(Object.assign(el('div'), { id: 'banner' }));
    r.append(Object.assign(el('div'), { id: 'caption' }));
    r.append(Object.assign(el('div', 'frame'), { id: 'tooltip' }));
    const death = el('div', '', '<h2>Knocked out</h2><p class="dt-where">You come round on a bench under the Moot Oak.</p><p class="dt-wait"></p><button class="btn dt-up">Come round now</button>'); death.id = 'death'; r.append(death);
    death.querySelector('.dt-up')!.addEventListener('click', () => this.ctx.respawnNow());
    r.append(Object.assign(el('div'), { id: 'fps' }));

    // Panels
    const panel = (id: string, title: string, pid: PanelId) => {
      const p = el('div', 'panel frame');
      p.id = id;
      p.innerHTML = `<header><div class="sign">${glyph(pid)}<h3>${title}</h3></div><button class="x" aria-label="Close">✕</button></header><div class="body"></div><div class="footer"></div>`;
      p.querySelector('.x')!.addEventListener('click', () => this.close(pid));
      r.append(p);
      this.draggable(p);
      return p;
    };
    panel('inv-panel', 'Pack', 'inv');
    panel('skills-panel', 'Skills', 'skills');
    panel('journal-panel', 'Journal', 'journal');
    panel('talents-panel', 'Talents', 'talents');
    panel('craft-panel', 'Crafting', 'craft');
    panel('shop-panel', 'Tamsin\'s Stall', 'shop');
    panel('map-panel', 'The Everrealm', 'map');
    panel('settings-panel', 'Menu', 'settings');
    panel('read-panel', '', 'read');
    panel('travel-panel', 'Charter Post', 'travel');
    // Closing the trade window by hand calls the trade off
    panel('trade-panel', 'Trade', 'trade').querySelector('.x')!.addEventListener('click', () => this.ctx.tradeCancel());
    panel('guild-panel', 'Friends', 'guild');
    panel('exchange-panel', 'The Exchange', 'exchange');
    panel('mail-panel', 'The Charter Post', 'mail');
    panel('finder-panel', 'Group Finder', 'finder');
    panel('project-panel', 'Town project', 'project');
    panel('expedition-panel', 'Oake & Tripp', 'expedition');
    panel('music-panel', 'Songbook', 'music');
    const grp = el('div', 'hud-only'); grp.id = 'group'; r.append(grp);
    // A message post: reading one (what it says, who left it, how many it's helped) and writing your own
    const pc = el('div', 'frame'); pc.id = 'postcard'; r.append(pc);
    const ask = el('div', 'frame'); ask.id = 'askbox'; ask.innerHTML = '<p></p><div class="row"><button class="btn yes">Accept</button><button class="btn ghost no">Decline</button></div><i class="tm"></i>'; r.append(ask);
    const pm = el('div', 'frame'); pm.id = 'pmenu'; r.append(pm);
    window.addEventListener('pointerdown', (e) => { if (!(e.target as HTMLElement).closest('#pmenu')) pm.classList.remove('show'); }, true);

    const dlg = el('div', 'dlg'); dlg.innerHTML = '<div class="face"><canvas></canvas></div><div class="who"></div><div class="line"></div><div class="opts"></div>'; r.append(dlg);
  }

  // ------------------------------------------------------------------ Frames
  setPortrait(look: Appearance): void {
    drawFace(this.portrait, look);
  }

  /** The meals, drinks and states working on you, under your health bar. */
  private buffKey = '';
  setBuffs(list: { name: string; left: number; kind: string }[]): void {
    const key = list.map((b) => b.name + (b.kind === 'harm' ? Math.ceil(b.left) : Math.ceil(b.left / 60))).join('|');
    if (key === this.buffKey) return;
    this.buffKey = key;
    let box = document.getElementById('buffs');
    if (!box) { box = el('div', 'hud-only'); box.id = 'buffs'; this.root.append(box); }
    box.innerHTML = list.map((b) => `<span class="bf ${b.kind}">${esc(b.name)}${b.left > 0 ? ` <i>${b.kind === 'harm' ? Math.ceil(b.left) + 's' : Math.ceil(b.left / 60) + 'm'}</i>` : ''}</span>`).join('');
  }

  setPlayer(name: string, level: number, hp: number, maxHp: number, energy: number, magicka = 100): void {
    this.q('#player-frame .pn').textContent = name;
    const lv = this.q('#player-frame .lvl');
    if (lv.textContent !== String(level)) { lv.textContent = String(level); lv.title = `Level ${level}`; }
    const pct = Math.max(0, hp / maxHp) * 100;
    (this.q('#player-frame .bar.hp .fill') as HTMLElement).style.width = pct + '%';
    (this.q('#player-frame .bar.hp .lag') as HTMLElement).style.width = pct + '%';
    this.q('#player-frame .bar.hp b').textContent = `${Math.ceil(hp)} / ${maxHp}`;
    (this.q('#player-frame .bar.en i') as HTMLElement).style.width = energy + '%';
    (this.q('#player-frame .bar.mg i') as HTMLElement).style.width = magicka + '%';
  }

  /** A cast bar (the target's, the boss's): what it's gathering and how far, gold if a stun would break it. */
  private fillCast(bar: HTMLElement, c: { label: string; k: number; breakable: boolean } | null | undefined): void {
    bar.classList.toggle('show', !!c);
    if (!c) return;
    bar.classList.toggle('breakable', c.breakable);
    (bar.firstElementChild as HTMLElement).style.width = c.k * 100 + '%';
    bar.lastElementChild!.textContent = c.breakable ? c.label + ' · 9 to interrupt' : c.label;
  }

  setTarget(t: { name: string; level: number; hp: number; max: number; elite?: boolean; friendly?: boolean; sub?: string; cast?: { label: string; k: number; breakable: boolean } | null; threat?: { text: string; you: boolean; mine?: number } | null; element?: { name: string; color: string; glyph: string; weak: string; weakColor: string } | null } | null): void {
    const f = this.q('#target-frame');
    if (!t) { f.classList.remove('show'); return; }
    f.classList.add('show');
    f.classList.toggle('elite', !!t.elite);
    f.classList.toggle('friendly', !!t.friendly);
    this.q('#target-frame .tn').textContent = t.name;
    this.q('#target-frame .ts').textContent = t.sub ?? (t.elite ? 'Elite' : '');
    this.q('#target-frame .tl').textContent = t.friendly ? '' : String(t.level);
    // Its element and what beats it (data/elements.ts)
    const tel = this.q('#target-frame .tel');
    tel.innerHTML = t.element ? `<span style="color:${t.element.color}">${t.element.glyph} ${t.element.name}</span> · weak to <span style="color:${t.element.weakColor}">${t.element.weak}</span>` : '';
    (this.q('#target-frame .fill') as HTMLElement).style.width = (t.hp / t.max) * 100 + '%';
    this.q('#target-frame .bar b').textContent = t.friendly ? '' : `${Math.ceil(t.hp)} / ${t.max}`;
    this.fillCast(this.q('#target-frame .castbar'), t.cast);
    // Whom it's after (docs/COMBAT.md stage I): on you, or on whoever holds it; in a dungeon your share of its threat
    const th = this.q('#target-frame .tthreat');
    const thText = t.threat ? t.threat.text + (t.threat.mine !== undefined && !t.threat.you ? ` · your threat ${Math.round(t.threat.mine * 100)}%` : '') : '';
    if (th.textContent !== thText) th.textContent = thText;
    th.className = 'tthreat' + (t.threat ? (t.threat.you ? ' you' : ' other') + (t.threat.mine !== undefined && !t.threat.you && t.threat.mine > 0.8 ? ' warn' : '') : '');
  }

  /**
   * The first-person crosshair (docs/COMBAT.md stage I): red over a foe, gold over your target; under it the foe's name,
   * your target's health and cast bar; the edges red while you stand in a telegraph. Null hides it.
   */
  /** The bash cue over the bar (docs/COMBAT.md, the bash): null, a foe in reach of a bash, or one to break now. */
  private bashShown: string | null = null;
  setBashHint(k: 'ready' | 'now' | null): void {
    const key = k ? (this.padOn ? this.padLabel('1') : 'Click or 1') + k : null;
    if (key === this.bashShown) return;
    this.bashShown = key;
    const x = this.q('#bash-hint');
    x.classList.toggle('show', !!k); x.classList.toggle('now', k === 'now');
    if (!k) return;
    x.querySelector('b')!.textContent = this.padOn ? this.padLabel('1') : 'Click or 1';
    x.querySelector('span')!.textContent = k === 'now' ? 'Bash: break it!' : 'Bash';
  }
  setCrosshair(c: { foe: boolean; targeted: boolean; name: string; hp: number | null; cast: { label: string; k: number; breakable: boolean } | null; danger: boolean } | null): void {
    const x = this.q('#crosshair');
    document.body.classList.toggle('fpview', !!c);
    if (!c) { x.classList.remove('show'); this.q('#fp-danger').classList.remove('show'); return; }
    x.classList.add('show');
    x.classList.toggle('foe', c.foe); x.classList.toggle('targeted', c.targeted);
    const nm = x.querySelector('.ch-name')!; if (nm.textContent !== c.name) nm.textContent = c.name;
    const hp = x.querySelector<HTMLElement>('.ch-hp')!;
    hp.classList.toggle('show', c.hp !== null);
    if (c.hp !== null) (hp.firstElementChild as HTMLElement).style.width = Math.max(0, Math.min(1, c.hp)) * 100 + '%';
    this.fillCast(x.querySelector('.castbar') as HTMLElement, c.cast);
    this.q('#fp-danger').classList.toggle('show', c.danger);
  }

/** The level bar over the action bar: your level, always (the trades show their own, briefly, above it). */
  /** The level the bar last showed (null until it's first drawn, so loading a character never "dings"). */
  private xpLv: number | null = null;
  setXpBar(xp: number): void {
    const lv = levelForXp(xp, 'melee');
    const a = xpForLevel(lv, 'melee'), b = xpForLevel(lv + 1, 'melee');
    const top = lv >= MAX_LEVEL;
    this.q('#xpbar > .label').textContent = `Level ${lv}`;
    const fill = this.q('#xpbar > .bar > i') as HTMLElement;
    // A real level gained: the fill starts the new level from empty (not sliding back), and the bar pulses once
    if (this.xpLv !== null && lv > this.xpLv) {
      fill.style.transition = 'none'; fill.style.width = '0%'; void fill.offsetWidth; fill.style.transition = '';
      const bar = this.q('#xpbar'); bar.classList.remove('ding'); void bar.offsetWidth; bar.classList.add('ding');
      window.setTimeout(() => bar.classList.remove('ding'), 1500);
    }
    this.xpLv = lv;
    fill.style.width = (top ? 100 : ((xp - a) / (b - a)) * 100) + '%';
    this.q('#xpbar > .bar > b').textContent = top ? 'The highest level there is' : `${(xp - a).toLocaleString()} / ${(b - a).toLocaleString()} XP`;
  }

  /** A trade's progress, shown for a few seconds over the level bar when it earns experience. */
  skillXp(skill: SkillId, xp: number): void {
    const s = SKILLS.find((k) => k.id === skill)!;
    const lv = levelForXp(xp, skill), a = xpForLevel(lv, skill), b = xpForLevel(lv + 1, skill);
    const box = this.q('#skillxp');
    box.querySelector('span')!.textContent = `${s.name} ${lv}`;
    const fill = box.querySelector('i') as HTMLElement;
    fill.style.width = (lv >= MAX_LEVEL ? 100 : ((xp - a) / (b - a)) * 100) + '%';
    fill.style.background = `linear-gradient(#ffffff55 0 2px, ${s.color} 2px 65%, #00000040 65%)`;
    box.querySelector('b')!.textContent = lv >= MAX_LEVEL ? 'Mastered' : `${(xp - a).toLocaleString()} / ${(b - a).toLocaleString()}`;
    box.classList.add('show');
    clearTimeout(this.skillXpT);
    this.skillXpT = window.setTimeout(() => box.classList.remove('show'), 4500);
  }
  private skillXpT = 0;

  /** locked: the level a key opens at; -1, open but not unlocked with a skill point yet. */
  setAbilities(cds: { left: number; total: number; disabled?: boolean; count?: number; locked?: number; cost?: { pool: string; n: number } | null; on?: boolean; far?: boolean; casting?: boolean; alert?: boolean; lit?: boolean }[]): void {
    // (by each key's own number, data-ab: the interrupt, 10, sits beside the elite)
    this.root.querySelectorAll<HTMLElement>('.ab-slot').forEach((s) => {
      const c = cds[Number(s.dataset.ab)];
      if (!c) return;
      // Attack on (key 1 lit), out of your target's reach (red), the one being cast, a cast to break (key 9 pulses)
      s.classList.toggle('on', !!c.on); s.classList.toggle('far', !!c.far && !c.locked); s.classList.toggle('casting', !!c.casting); s.classList.toggle('alert', !!c.alert); s.classList.toggle('lit', !!c.lit && !c.locked);
      // Not yet learned: dark, with the level it comes at
      const lockText = c.locked === -1 ? 'T' : c.locked ? `Lv ${c.locked}` : '';
      if ((s.dataset.lock ?? '') !== lockText) { s.dataset.lock = lockText; s.classList.toggle('locked', !!c.locked); }
      const p = c.total > 0 ? Math.max(0, c.left / c.total) : 0;
      (s.querySelector('.cd') as HTMLElement).style.setProperty('--p', String(p));
      (s.querySelector('.cdt') as HTMLElement).textContent = c.left > 0.05 && c.total > 1.5 ? Math.ceil(c.left).toString() : '';
      // A skill coming off a real cooldown: a short flash on its slot, so you know it's back
      const cooling = c.left > 0.05 && c.total > 1.5;
      if (s.dataset.cd === '1' && !cooling && !c.locked) { s.classList.remove('ready'); void s.offsetWidth; s.classList.add('ready'); window.setTimeout(() => s.classList.remove('ready'), 650); }
      s.dataset.cd = cooling ? '1' : '';
      s.classList.toggle('disabled', !!c.disabled);
      const cnt = s.querySelector('.count');
      if (cnt) cnt.textContent = c.count ? String(c.count) : '';
      // The price on the corner: blue for magicka, green for stamina, red for blood
      const pk = c.cost && !c.locked ? `${c.cost.pool}:${c.cost.n}` : '';
      if ((s.dataset.pip ?? '') !== pk) {
        s.dataset.pip = pk;
        let pip = s.querySelector<HTMLElement>('.pip');
        if (!pk) pip?.remove();
        else {
          if (!pip) { pip = document.createElement('i'); s.append(pip); }
          pip.className = 'pip ' + c.cost!.pool;
          pip.textContent = c.cost!.pool === 'health' ? c.cost!.n + '%' : String(c.cost!.n);
          pip.title = `${c.cost!.n}${c.cost!.pool === 'health' ? '% of your health' : ' ' + c.cost!.pool}`;
        }
      }
    });
  }

/** Put the weapon skill on key 3 and the calling's bar on 4 to 8 (heal, three utilities, elite), and colour its gauge. */
  setCalling(c: CallingDef, bar: SkillDef[], weapon: SkillDef, second: SkillDef | null = null): void {
    const slots = [...this.root.querySelectorAll<HTMLElement>('.ab-slot')].sort((a, b) => Number(a.dataset.ab) - Number(b.dataset.ab));
    // Key 9: the calling's interrupt (data/combat.ts)
    const I = INTERRUPTS[INTERRUPT_OF[c.id] ?? 'melee'], nine = this.root.querySelector<HTMLElement>('.ab-slot[data-ab="10"]');
    if (nine) { nine.querySelector('img')!.src = abilityIcon(I.icon); nine.title = `${I.name} (9) · Interrupt, off the global cooldown: ${I.desc}`; }
    // Key 1: a caster's staff throws its light attack (data/classes.ts LIGHT_ATTACK); anything else swings
    const one = slots[0], light = second?.id === 'heavybolt' ? LIGHT_ATTACK[c.id] : null;
    if (one) {
      one.querySelector('img')!.src = abilityIcon(light ? 'mote' : 'strike');
      one.title = light ? `${light.name} (1) · Attack, auto-attack from range: ${light.desc}` : 'Attack (1): auto-attack on your target.';
    }
    // Key 2: the weapon's own skill, or Cleave
    const two = slots[1];
    if (two) {
      two.querySelector('img')!.src = abilityIcon(second ? second.icon : 'cleave');
      two.title = second ? `${second.name} (2) · Weapon skill: ${second.desc}` : 'Cleave (2): a wide swing at everything in front of you.';
    }
    [weapon, ...bar].forEach((sk, j) => {
      const s = slots[2 + j];
      if (!s) return;
      s.querySelector('img')!.src = abilityIcon(sk.icon);
      const kind = j === 0 ? 'Weapon skill' : j === 1 ? 'Heal' : j === 5 ? 'Elite' : 'Utility';
      s.title = `${sk.name} (${3 + j}) · ${kind}${sk.aim ? ', aimed at the ground' : ''}: ${sk.desc}`;
    });
    const g = this.q('#ab-gauge');
    g.title = `${c.mechanic.name}: ${c.mechanic.desc}`;
    (g.querySelector('i') as HTMLElement).style.background = c.mechanic.color;
  }

  /** The calling's gauge over the keys: a shape of its own for each (shields, flames, icicles, candles, knives), or a bar where it fills smoothly. */
  setGauge(v: { label: string; value: number; max: number; color: string; pips?: boolean; hot?: boolean }, calling: string): void {
    const g = this.q('#ab-gauge');
    const key = `${calling}|${v.pips ? v.max : 0}`;
    if (g.dataset.k !== key) {
      g.dataset.k = key; g.dataset.c = calling;
      g.classList.toggle('pipped', !!v.pips);
      g.querySelector('.gp')?.remove();
      if (v.pips) { const row = el('div', 'gp'); row.innerHTML = '<b><u></u></b>'.repeat(v.max); g.prepend(row); }
    }
    g.style.setProperty('--gc', v.color);
    if (v.pips) g.querySelectorAll<HTMLElement>('.gp b').forEach((b, i) => { const on = i < Math.floor(v.value + 0.01); if (b.classList.contains('on') !== on) b.classList.toggle('on', on); });
    else (g.querySelector('i') as HTMLElement).style.width = Math.min(100, (v.value / v.max) * 100) + '%';
    const sp = g.querySelector('span')!;
    if (sp.textContent !== v.label) sp.textContent = v.label;
    g.classList.toggle('full', !!v.hot || (!v.pips && calling === 'reaver' && v.value >= v.max));
  }

  pressAbility(i: number): void {
    const s = this.root.querySelector<HTMLElement>(`.ab-slot[data-ab="${i}"]`);
    if (!s) return;
    s.classList.add('pressed');
    setTimeout(() => s.classList.remove('pressed'), 110);
  }

  /** The controller's name for a key (systems/Gamepad.ts lays them out as ESO does). */
  static readonly PAD_LABEL: Record<string, string> = { E: 'A', F: '▲', G: '▼', L: '◀', H: '▶', Q: 'LT+A', V: 'LT', Tab: 'R3', '1': 'RT', '2': 'X', '3': 'Y', '4': 'B', '5': 'RB', '6': 'LB+X', '7': 'LB+Y', '8': 'LB+B', '9': 'LB+RB', '0': '▲', Space: 'A', Esc: 'B', M: '⧉', B: 'LB ≡', K: 'LB ▲', T: 'LB L3', J: 'LB ⧉', P: 'LB ▼', O: 'LB ▶', U: 'LB ◀', '☰': '≡' };
  private padOn = false;
  /** A controller is what you're playing with. */
  get padIn(): boolean { return this.padOn; }
  /** Which maker's buttons: Xbox's names, PlayStation's shapes, Nintendo's letters (their A and B, X and Y swapped about). */
  private padStyle: 'xbox' | 'ps' | 'nintendo' = 'xbox';
  private padDetected: 'xbox' | 'ps' | 'nintendo' = 'xbox';
  private static readonly PAD_STYLES: Record<'ps' | 'nintendo', Record<string, string>> = {
    ps: { A: '✕', B: '○', X: '□', Y: '△', RT: 'R2', LT: 'L2', RB: 'R1', LB: 'L1' },
    nintendo: { A: 'B', B: 'A', X: 'Y', Y: 'X', RT: 'ZR', LT: 'ZL', RB: 'R', LB: 'L' },
  };
  /** A key's controller name, in the chosen maker's buttons. */
  private padLabel(kb: string): string {
    const x = Hud.PAD_LABEL[kb] ?? kb;
    if (this.padStyle === 'xbox') return x;
    const m = Hud.PAD_STYLES[this.padStyle];
    return x.replace(/\b(RT|LT|RB|LB|A|B|X|Y)\b/g, (t) => m[t] ?? t);
  }
  /** A button by its Xbox name, as this maker writes it. */
  padButton(b: string): string { return this.padStyle === 'xbox' ? b : Hud.PAD_STYLES[this.padStyle][b] ?? (b === 'Start' ? (this.padStyle === 'ps' ? 'Options' : '+') : b); }
  /** What to press at a ship's helm: the key, or the controller's button for it there (systems/Gamepad.ts, steering). */
  keyLabel(key: string): string {
    if (!this.padOn) return key;
    const b = ({ Z: 'X', C: 'B', R: 'Y', F: 'RT', W: '▲', S: '▼' } as Record<string, string>)[key] ?? key;
    return this.padStyle === 'xbox' ? b : Hud.PAD_STYLES[this.padStyle][b] ?? b;
  }
  /** The pad used, or a key or the mouse: what the settings say the prompts should show then. */
  padUsed(on: boolean, id = ''): void {
    if (id) this.padDetected = /dualsense|dualshock|playstation|054c/i.test(id) ? 'ps' : /nintendo|pro controller|057e|joy-con/i.test(id) ? 'nintendo' : 'xbox';
    this.applyPadPrompts(on);
  }
  /** Apply the prompts setting: keys always, one maker's buttons always, or (auto) whichever you're using. */
  applyPadPrompts(using = this.padOn): void {
    const pref = this.ctx.save.settings.padPrompts ?? 'auto';
    if (pref === 'keys') { this.setPadMode(false); return; }
    if (pref === 'auto') { this.padStyle = this.padDetected; this.setPadMode(using); return; }
    this.padStyle = pref;
    this.setPadMode(true);
  }
  /** Show the controller's buttons on the prompts, the bar and the menu buttons, or the keys again. */
  setPadMode(on: boolean): void {
    this.padOn = on;
    setPadWords(on, (b) => this.padButton(b));
    document.body.style.setProperty('--pad-lb', JSON.stringify(this.padButton('LB'))); document.body.style.setProperty('--pad-rb', JSON.stringify(this.padButton('RB')));
    if (this.isOpen('journal')) this.renderJournal();
    document.body.classList.toggle('pad', on);
    document.body.style.setProperty('--pad-reach', JSON.stringify(`${this.padButton('LB')} + ${this.padButton('A')} to answer`));
    document.body.style.setProperty('--pad-map', JSON.stringify(`${this.padButton('X')} waypoint or waymark · ${this.padButton('Y')} back to you · ${this.padButton('LT')} ${this.padButton('RT')} zoom · right stick moves the map`));
    document.body.style.setProperty('--pad-pack', JSON.stringify(`${this.padButton('A')} use · ${this.padButton('X')} lock · ${this.padButton('Y')} junk · ${this.padButton('LT')} + ${this.padButton('A')} drop`));
    this.root.querySelectorAll<HTMLElement>('.ab-slot .key, .menu-btn b').forEach((e) => {
      const t = e.firstChild;
      if (!t || t.nodeType !== 3) return;
      const kb = e.dataset.kb ?? (e.dataset.kb = t.textContent ?? '');
      t.textContent = on ? this.padLabel(kb) : kb;
    });
    const p = this.q('#prompt kbd');
    if (p) { const kb = p.dataset.kb ?? p.textContent ?? ''; p.dataset.kb = kb; p.textContent = on ? this.padLabel(kb) : kb; }
  }
  setPrompt(key: string | null, text = '', sub = '', warn = ''): void {
    const p = this.q('#prompt');
    if (!key) { p.classList.remove('show'); return; }
    p.classList.add('show');
    // On a touch screen the prompt itself is the button (TouchControls)
    const k = key === 'E' && document.body.classList.contains('touch') ? 'Tap' : this.padOn ? this.padLabel(key) : key;
    p.innerHTML = `<kbd data-kb="${esc(key)}">${k}</kbd><span>${esc(text)}</span>${sub ? `<span class="sub">${esc(sub)}</span>` : ''}${warn ? `<span class="warn">${esc(warn)}</span>` : ''}`;
  }

  /** spell: your own cast (docs/COMBAT.md stage I), in the calling's blue, with the time left; else gathering's bar. */
  setCast(label: string | null, progress = 0, alert = false, spell = false): void {
    const c = this.q('#castbar');
    if (!label) { c.classList.remove('show'); return; }
    c.classList.add('show');
    c.classList.toggle('alert', alert);
    c.classList.toggle('spell', spell);
    this.q('#castbar .label').textContent = label;
    (this.q('#castbar i') as HTMLElement).style.width = Math.min(100, progress * 100) + '%';
  }

  /** The fight on the line: the tension marker, the safe band, how far the fish is in (null: put away). */
  private reelEl: HTMLElement | null = null;
  setReel(r: { tension: number; lo: number; hi: number; progress: number; name: string } | null): void {
    if (!r) { if (this.reelEl) this.reelEl.style.display = 'none'; return; }
    if (!this.reelEl) {
      this.reelEl = el('div', 'reel');
      this.reelEl.innerHTML = '<div class="rl-head"><b>On the line</b><span></span></div><div class="rl-bar"><i class="rl-band"></i><i class="rl-mark"></i></div><div class="rl-prog"><i></i></div><small>Hold E or Space to reel in. Keep the line in the gold: too slack and it throws the hook, too tight and it snaps.</small>';
      this.root.append(this.reelEl);
    }
    const e = this.reelEl;
    e.style.display = '';
    const sm = e.querySelector('small') as HTMLElement, say = padWords(sm.dataset.say ??= sm.textContent ?? '');
    if (sm.textContent !== say) sm.textContent = say;
    (e.querySelector('.rl-head span') as HTMLElement).textContent = r.name;
    const band = e.querySelector('.rl-band') as HTMLElement, mark = e.querySelector('.rl-mark') as HTMLElement;
    band.style.left = (r.lo * 100).toFixed(1) + '%'; band.style.width = ((r.hi - r.lo) * 100).toFixed(1) + '%';
    mark.style.left = (Math.min(1, r.tension) * 100).toFixed(1) + '%';
    mark.classList.toggle('hot', r.tension > r.hi);
    (e.querySelector('.rl-prog i') as HTMLElement).style.width = (r.progress * 100).toFixed(1) + '%';
  }

  showBite(on: boolean): void {
    this.q('#bite').classList.toggle('show', on);
  }

  loot(itemId: string, n: number): void {
    const def = ITEMS[itemId];
    // (a piece to wear says its level; anything rare or better comes in lit, the way a good drop does in any MMO)
    const lv = !def.stack && (def.weapon || (def.armor && !def.jewel)) ? ` <span class="loot-lv">Lv ${def.ilvl ?? 1}</span>` : '';
    const good = def.rarity === 'rare' || def.rarity === 'epic' || def.rarity === 'legendary';
    const line = el('div', `loot-line${good ? ' loot-good r-' + def.rarity : ''}`, `<img src="${itemIcon(itemId)}" alt=""><span style="color:${RARITY_COLOR[def.rarity]}">${esc(def.name)}</span>${lv}${n > 1 ? ` <span>×${n}</span>` : ''}`);
    this.pushLoot(line);
  }

  /** A chat line from a player (or yourself): said, an emote ("Ada waves."), or group chat. */
  chat(from: string, text: string, kind: 'say' | 'emote' | 'local' | 'trade' | 'group' | 'guild' | 'whisper' | 'whisperTo' = 'say'): void {
    this.chatLine('chat', kind === 'emote' ? `<i><b>${esc(from)}</b> ${esc(text)}</i>`
      : kind === 'local' ? `<b>[Nearby] ${esc(from)}:</b> ${esc(text)}`
      : kind === 'trade' ? `<b>[Trade] ${esc(from)}:</b> ${esc(text)}`
      : kind === 'group' ? `<b>[Group] ${esc(from)}:</b> ${esc(text)}`
      : kind === 'guild' ? `<b>[Guild] ${esc(from)}:</b> ${esc(text)}`
      : kind === 'whisper' ? `<b>${esc(from)} whispers:</b> ${esc(text)}`
      : kind === 'whisperTo' ? `<b>To ${esc(from)}:</b> ${esc(text)}`
      : `<b>${esc(from)}:</b> ${esc(text)}`, kind);
  }

  // ------------------------------------------------------------------ Groups and trades
  /** The group's frames, under your own (null: not in a group). */
  private groupHtml = '';
  setGroup(rows: GroupRow[] | null): void {
    const box = this.q('#group');
    if (!rows) { if (this.groupHtml) { box.innerHTML = ''; this.groupHtml = ''; } box.classList.remove('show'); return; }
    box.classList.add('show');
    box.classList.toggle('many', rows.length > 5); // (a raid's ten: the same frames, thinner)
    const html = '<h6>Group <button class="gleave" title="Leave the group">Leave</button></h6>' + rows.map((m) => `<div class="gm${m.me ? ' me' : ''}${m.hench ? ' hench' : ''}${m.near ? '' : ' far'}" data-n="${esc(m.name)}" title="${m.hench ? 'A henchman, with you for this dungeon' : m.near ? 'Click for options' : 'Too far away to share in the group bonus'}"><div class="gn">${m.leader ? '<span class="crown">♛</span>' : ''}${esc(m.name)}<small>${m.level}${m.calling ? ' · ' + esc(m.calling[0].toUpperCase() + m.calling.slice(1)) : ''}</small></div><div class="bar hp"><i class="fill" style="width:${Math.max(0, Math.min(100, (m.hp / Math.max(1, m.max)) * 100))}%"></i></div></div>`).join('');
    // (only when something in it changed: rebuilt every frame, the frame flickered; owner 2026-11-13)
    if (html === this.groupHtml) return;
    this.groupHtml = html;
    box.innerHTML = html;
    const henchOnly = rows.every((m) => m.me || m.hench);
    box.querySelector('.gleave')!.addEventListener('click', () => this.ask(henchOnly ? 'Leave the dungeon? Your henchmen go home.' : 'Leave the group?', () => this.ctx.groupDo('leave'), () => {}, 30));
    box.querySelectorAll<HTMLElement>('.gm:not(.me):not(.hench)').forEach((row) => row.addEventListener('click', (e) => {
      const name = row.dataset.n!;
      const lead = this.ctx.groupLeader();
      this.playerMenu(name, e.clientX, e.clientY, [
        { label: 'Whisper', act: () => this.ctx.groupDo('whisper', name) },
        ...(lead ? [{ label: 'Make leader', act: () => this.ctx.groupDo('promote', name) }, { label: 'Remove from group', act: () => this.ask(`Remove ${name} from the group?`, () => this.ctx.groupDo('kick', name), () => {}, 30) }] : []),
      ]);
    }));
  }

  private renderFriends(): void {
    const { rows, online } = this.ctx.friends();
    const body = this.q('#guild-panel .body');
    const foot = this.q('#guild-panel .footer');
    this.q('#guild-panel h3').textContent = 'Friends';
    const on = rows.filter((r) => r.online).length;
    body.innerHTML = `<div class="fadd"><input class="fname" maxlength="20" placeholder="Add a friend by name"><button class="btn sm fgo">Add</button></div>
      ${online ? '' : '<p class="gnote">You\'re playing offline: friends show as in the world only on the online realm.</p>'}
      <div class="groster">${rows.length ? rows.map((r) => `<div class="gmember${r.online ? ' on' : ''}"><span class="dot"></span><b>${esc(r.name)}</b><small>${r.online ? esc(r.where ?? 'In the world') : 'Away'}</small><span class="gacts">${r.online ? `<button class="btn ghost sm" data-ft="${esc(r.name)}" title="Travel to them: you arrive at their side">Travel to</button><button class="btn ghost sm" data-fw="${esc(r.name)}">Whisper</button><button class="btn ghost sm" data-fi="${esc(r.name)}">Invite</button>` : ''}<button class="btn ghost sm danger" data-fr="${esc(r.name)}">Remove</button></span></div>`).join('') : '<p class="gnote">No friends on your list yet. Add someone by name, or click a player and choose <i>Add friend</i>.</p>'}</div>
      <p class="gnote">Whisper: /w name message, and /r to answer the last whisper.</p>`;
    const inp = body.querySelector<HTMLInputElement>('.fname')!;
    const add = () => { if (inp.value.trim()) { this.ctx.friendDo('add', inp.value); inp.value = ''; } };
    inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') add(); });
    body.querySelector('.fgo')!.addEventListener('click', add);
    body.querySelectorAll<HTMLElement>('[data-fw]').forEach((b) => b.addEventListener('click', () => this.ctx.friendDo('whisper', b.dataset.fw!)));
    body.querySelectorAll<HTMLElement>('[data-ft]').forEach((b) => b.addEventListener('click', () => this.ctx.friendDo('travel', b.dataset.ft!)));
    body.querySelectorAll<HTMLElement>('[data-fi]').forEach((b) => b.addEventListener('click', () => this.ctx.friendDo('invite', b.dataset.fi!)));
    body.querySelectorAll<HTMLElement>('[data-fr]').forEach((b) => b.addEventListener('click', () => this.ask(`Take ${b.dataset.fr} off your friends list?`, () => this.ctx.friendDo('remove', b.dataset.fr!), () => {}, 30)));
    foot.innerHTML = `<span>${on} of ${rows.length} in the world</span>`;
  }

  private askT = 0;
  private askNo: (() => void) | null = null;
  /** A yes-or-no from another player (a group invite, a trade), answered or let lapse. */
  ask(text: string, yes: () => void, no: () => void, secs: number): void {
    const box = this.q('#askbox');
    if (this.askNo) this.askNo();
    clearTimeout(this.askT);
    box.querySelector('p')!.textContent = text;
    const done = (fn: () => void) => { box.classList.remove('show'); clearTimeout(this.askT); this.askNo = null; fn(); this.ctx.sfx('click'); };
    (box.querySelector('.yes') as HTMLElement).onclick = () => done(yes);
    (box.querySelector('.no') as HTMLElement).onclick = () => done(no);
    this.askNo = no;
    const tm = box.querySelector('.tm') as HTMLElement;
    tm.style.animation = 'none'; void tm.offsetWidth; tm.style.animation = `askTime ${secs}s linear forwards`;
    box.classList.add('show');
    this.ctx.sfx('open');
    this.askT = window.setTimeout(() => { if (this.askNo) done(no); }, secs * 1000);
  }

  /** Read a message post: Helpful (once), Report, or Take it down if it's yours. Null closes it. */
  postCard(p: { text: string; by: string; up: number; mine: boolean; voted: boolean; at: number; until?: number } | null, acts?: { up(): void; report(why: string): void; remove(): void; mend?(): void }): void {
    const box = this.q('#postcard');
    if (!p || !acts) { box.classList.remove('show'); return; }
    const days = Math.floor((Date.now() - p.at) / 86_400_000);
    const when = days <= 0 ? 'today' : days === 1 ? 'yesterday' : days < 30 ? `${days} days ago` : 'a long while ago';
    // how long it will stand (posts weather away: server/signs.mjs)
    const left = p.until ? p.until - Date.now() : 0, lasts = !p.until ? '' : left < 3_600_000 ? 'It won’t stand another hour.' : left < 86_400_000 ? `Weathered: it will stand about ${Math.max(1, Math.round(left / 3_600_000))} more hours.` : `It will stand ${Math.round(left / 86_400_000)} more day${Math.round(left / 86_400_000) === 1 ? '' : 's'}.`;
    box.innerHTML = `<div class="pc-slip"><p class="pc-text"></p><div class="pc-by">Left by <b></b>, ${when}</div></div><div class="pc-up">${p.up ? `${p.up} found this helpful` : 'Nobody has said yet whether it helped.'}</div><div class="row">${p.mine ? '<button class="btn ghost pc-rm">Take it down</button>' : `<button class="btn pc-yes"${p.voted ? ' disabled' : ''}>${p.voted ? 'You found it helpful' : 'Helpful'}</button><button class="btn ghost pc-rep">Report</button>`}<button class="btn ghost pc-x">Close</button></div>`;
    box.querySelector('.pc-text')!.textContent = p.text;
    if (lasts && acts.mend) { const m = document.createElement('div'); m.className = 'pc-up pc-time'; m.innerHTML = `<span></span> <button class="btn ghost pc-mend">Mend it (3 logs)</button>`; m.querySelector('span')!.textContent = lasts; box.querySelector('.pc-up')?.after(m); m.querySelector('.pc-mend')!.addEventListener('click', () => { acts.mend!(); close(); }); }
    box.querySelector('.pc-by b')!.textContent = p.by;
    const close = () => box.classList.remove('show');
    box.querySelector('.pc-x')!.addEventListener('click', close);
    box.querySelector('.pc-yes')?.addEventListener('click', () => { acts.up(); close(); this.ctx.sfx('click'); });
    box.querySelector('.pc-rm')?.addEventListener('click', () => { acts.remove(); close(); });
    box.querySelector('.pc-rep')?.addEventListener('click', () => {
      // what's wrong with it, in a few words (or none)
      box.innerHTML = '<p class="pc-q">What\'s wrong with it?</p><div class="row pc-why"><button class="btn ghost" data-w="Hateful or abusive">Hateful or abusive</button><button class="btn ghost" data-w="Rude or crude">Rude or crude</button><button class="btn ghost" data-w="Spam or an advert">Spam or an advert</button><button class="btn ghost" data-w="Misleading on purpose">Misleading on purpose</button></div><div class="row"><button class="btn ghost pc-x">Never mind</button></div>';
      box.querySelectorAll<HTMLElement>('[data-w]').forEach((b) => b.addEventListener('click', () => { acts.report(b.dataset.w!); close(); }));
      box.querySelector('.pc-x')!.addEventListener('click', close);
    });
    box.classList.add('show');
    this.ctx.sfx('open');
  }

  /** How many: a slider from one to the most, the number beside it (typed, or stepped with − and +), and All. */
  private qtyPicker(max: number, start: number, changed: (n: number) => void, enter?: () => void): { el: HTMLElement; n: () => number } {
    const el = document.createElement('div');
    el.className = 'qty';
    el.innerHTML = `<input type="range" class="q-slide" min="1" max="${max}" step="1" value="${start}" aria-label="How many"><button class="q-dn" aria-label="Fewer">−</button><input type="number" class="q-num" min="1" max="${max}" value="${start}" aria-label="How many"><button class="q-up" aria-label="More">+</button><button class="q-all">All</button>`;
    const slide = el.querySelector('.q-slide') as HTMLInputElement, num = el.querySelector('.q-num') as HTMLInputElement;
    const n = () => Math.max(1, Math.min(max, Math.floor(Number(num.value)) || 1));
    const set = (v: number) => { const k = Math.max(1, Math.min(max, v)); num.value = slide.value = String(k); changed(k); };
    slide.addEventListener('input', () => set(Number(slide.value)));
    num.addEventListener('input', () => { slide.value = String(n()); changed(n()); });
    num.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' && enter) enter(); });
    el.querySelector('.q-dn')!.addEventListener('click', () => set(n() - 1));
    el.querySelector('.q-up')!.addEventListener('click', () => set(n() + 1));
    el.querySelector('.q-all')!.addEventListener('click', () => set(max));
    changed(start);
    return { el, n };
  }

  /**
   * A window you can move (the MMO way): drag it by its title bar, and it stays where you put it, this visit
   * and the next (kept in this browser). Double-click the title bar and it goes back to its own place.
   */
  private draggable(p: HTMLElement): void {
    const head = p.querySelector('header') as HTMLElement | null;
    if (!head) return;
    const key = 'er.win.' + p.id;
    const place = (x: number, y: number) => {
      // kept on screen: at least the title bar can always be reached
      const w = p.offsetWidth || 320;
      x = Math.max(-w + 80, Math.min(window.innerWidth - 80, x));
      y = Math.max(0, Math.min(window.innerHeight - 40, y));
      // (its size is kept as it was where it stood: a window sized by its edges, like the map, would otherwise shrink to its contents)
      if (!p.style.width) { const r = p.getBoundingClientRect(); if (r.width > 0 && r.height > 0) { p.style.width = Math.round(r.width) + 'px'; p.style.height = Math.round(r.height) + 'px'; } }
      Object.assign(p.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto', transform: 'none', margin: '0' });
      return { x, y };
    };
    try { const s = JSON.parse(localStorage.getItem(key) ?? 'null'); if (s && Number.isFinite(s.x) && Number.isFinite(s.y)) place(s.x, s.y); } catch { /* no saved place */ }
    let from: { px: number; py: number; x: number; y: number } | null = null;
    head.style.cursor = 'grab';
    head.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement).closest('button, input, select')) return;
      const r = p.getBoundingClientRect();
      from = { px: e.clientX, py: e.clientY, x: r.left, y: r.top };
      head.setPointerCapture(e.pointerId);
      head.style.cursor = 'grabbing';
      e.preventDefault();
    });
    head.addEventListener('pointermove', (e) => { if (from) place(from.x + e.clientX - from.px, from.y + e.clientY - from.py); });
    const drop = () => {
      if (!from) return;
      from = null;
      head.style.cursor = 'grab';
      const r = p.getBoundingClientRect();
      try { localStorage.setItem(key, JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top) })); } catch { /* not kept */ }
    };
    head.addEventListener('pointerup', drop);
    head.addEventListener('pointercancel', drop);
    head.addEventListener('dblclick', (e) => {
      if ((e.target as HTMLElement).closest('button')) return;
      try { localStorage.removeItem(key); } catch { /* nothing kept */ }
      for (const k of ['left', 'top', 'right', 'bottom', 'transform', 'margin', 'width', 'height'] as const) p.style[k] = '';
    });
  }

  /** Trying something on at a shop: the windows step aside so you can see yourself, with a bar to go back. Null: done. */
  setTrying(name: string | null, back?: () => void): void {
    let bar = this.root.querySelector<HTMLElement>('#trybar');
    this.root.classList.toggle('trying', !!name);
    if (!name) { bar?.remove(); return; }
    if (!bar) { bar = el('div', 'frame'); bar.id = 'trybar'; this.root.append(bar); }
    bar.innerHTML = `<span>Trying on <b></b></span><button class="btn sm">Back to the shop</button>`;
    bar.querySelector('b')!.textContent = name;
    bar.querySelector('button')!.addEventListener('click', () => back?.());
  }

  /** The Enchant window: the glyph and what it does, and each piece you wear that could take it (Game.openEnchant). */
  enchantWindow(v: { glyph: string; name: string; kind: string; effect: string; strength: string; rows: { slot: string; item: string; icon: string | null; now: string; after: string; replaces: boolean; why: string; pick: () => void }[] }): void {
    const box = this.q('#postcard');
    box.innerHTML = `<div class="en-head"><div class="slot"><img src="${itemIcon(v.glyph)}" alt=""></div><div><b class="en-name"></b><div class="en-what"></div></div></div>
      <p class="en-effect"></p>
      <p class="pc-q">Choose the ${v.kind === 'weapon' ? 'weapon' : 'piece of armour'} to set it in. The glyph is used up; the enchantment stays with the piece, traded, banked or worn.</p>
      <div class="en-rows"></div><div class="row"><button class="btn ghost pc-x">Not now</button></div>`;
    box.querySelector('.en-name')!.textContent = v.name;
    box.querySelector('.en-what')!.textContent = `A ${v.strength} ${v.kind} glyph`;
    box.querySelector('.en-effect')!.textContent = v.effect;
    const list = box.querySelector('.en-rows')!;
    for (const r of v.rows) {
      const row = el('div', 'en-row' + (r.why ? ' no' : ''));
      row.innerHTML = `<div class="slot">${r.icon ? `<img src="${itemIcon(r.icon)}" alt="">` : ''}</div><div class="en-mid"><b></b><small class="en-now"></small><small class="en-after"></small></div>${r.why ? '' : `<button class="btn sm">${r.replaces ? 'Replace' : 'Enchant'}</button>`}`;
      row.querySelector('b')!.textContent = r.item ? `${r.slot}: ${r.item}` : r.slot;
      row.querySelector('.en-now')!.textContent = r.why || `Now: ${r.now}`;
      row.querySelector('.en-after')!.textContent = r.why ? '' : `After: ${r.after}${r.replaces ? ' (the old enchantment is lost)' : ''}`;
      row.querySelector('button')?.addEventListener('click', () => { box.classList.remove('show'); r.pick(); });
      list.append(row);
    }
    box.querySelector('.pc-x')!.addEventListener('click', () => box.classList.remove('show'));
    box.classList.add('show');
    this.ctx.sfx('open');
  }

  /**
   * The parcel at a post box (owner 2026-11-07: "parcels and the post box with a menu of everything, to take what you
   * want"): everything waiting, each with Take, and Take all that fits.
   */
  parcelWindow(rows: { id: string; name: string; n: number; fits: boolean; take: () => void }[], takeAll: () => void): void {
    const box = this.q('#postcard');
    if (!rows.length) { box.classList.remove('show'); return; }
    box.innerHTML = `<p class="pc-q">Your parcel at the Charter Post: what wouldn't fit in your pack. Take what you want; the rest waits here, at any post box.</p>
      <div class="en-rows"></div><div class="row"><button class="btn pc-all">Take all that fits</button><button class="btn ghost pc-x">Close</button></div>`;
    const list = box.querySelector('.en-rows')!;
    for (const r of rows) {
      const row = el('div', 'en-row' + (r.fits ? '' : ' no'));
      row.innerHTML = `<div class="slot"><img src="${itemIcon(r.id)}" alt=""></div><div class="en-mid"><b></b><small class="en-now"></small></div>${r.fits ? '<button class="btn sm">Take</button>' : ''}`;
      row.querySelector('b')!.textContent = r.n > 1 ? `${r.name} ×${r.n}` : r.name;
      row.querySelector('.en-now')!.textContent = r.fits ? '' : 'No room in your pack for it';
      row.querySelector('button')?.addEventListener('click', () => r.take());
      list.append(row);
    }
    box.querySelector('.pc-all')!.addEventListener('click', () => takeAll());
    box.querySelector('.pc-x')!.addEventListener('click', () => box.classList.remove('show'));
    box.classList.add('show');
  }

  /**
   * Your companions, ESO's way (owner 2026-11-12: "a menu where you can summon your companions like ESO so you don't have
   * to remember where each goes to on the map"): everyone who's joined you, their face, how they feel about you and what
   * they're doing, with Summon to call them to your side from wherever they are, and Send back.
   */
  companionWindow(rows: { name: string; title: string; look: Appearance; state: string; mood: string; with: boolean; why?: string; word?: string; summon?: () => void; gear?: () => void; skills?: () => void; rank?: string; work?: () => void; collect?: () => void; gift?: () => void; house?: () => void; dismiss?: () => void }[], more: string, toggles?: { label: string; use: () => void }[]): void {
    const box = this.q('#postcard');
    box.classList.add('wide');
    box.innerHTML = `<h3 class="cw-h">Companions</h3><p class="pc-q">${rows.length ? 'Call one to your side, wherever they are, or send them to live at your house. One walks with you at a time.' : 'Nobody walks with you yet. People you meet on the road may, if you ask them.'}</p>
      <div class="en-rows"></div><p class="pc-rules cw-more"></p><div class="row"><button class="btn ghost pc-x">Close</button></div>`;
    if (toggles?.length) { const tr = el('div', 'row cw-togs'); for (const t of toggles) { const b = el('button', 'btn sm ghost cw-tog', t.label); b.addEventListener('click', t.use); tr.append(b); } box.querySelector('.cw-more')!.after(tr); }
    const list = box.querySelector('.en-rows')!;
    for (const r of rows) {
      const row = el('div', 'en-row cw-row' + (r.with ? ' on' : '') + (r.why ? ' no' : ''));
      row.innerHTML = '<div class="slot cw-face"><canvas width="32" height="32"></canvas></div><div class="en-mid"><b></b><small class="cw-t"></small><small class="en-now"></small></div><div class="cw-btns"></div>';
      drawFace(row.querySelector('canvas')!, r.look);
      row.querySelector('b')!.textContent = r.name;
      row.querySelector('.cw-t')!.textContent = r.title;
      if (r.word) { const w = el('small', 'cw-word'); w.textContent = r.word; row.querySelector('.en-mid')!.append(w); }
      row.querySelector('.en-now')!.textContent = r.why ?? `${r.state} · ${r.rank ? r.rank + ' · ' : ''}${r.mood}`;
      const btns = row.querySelector('.cw-btns')!;
      const button = (label: string, fn: () => void, ghost = false) => { const b = el('button', 'btn sm' + (ghost ? ' ghost' : ''), label); b.addEventListener('click', fn); btns.append(b); };
      if (r.collect) button('Collect', r.collect);
      if (r.summon) button('Summon', r.summon);
      if (r.gear) button('Gear', r.gear, true);
      if (r.skills) button('Skills', r.skills, true);
      if (r.work) button('Work', r.work, true);
      if (r.gift) button('Gift', r.gift, true);
      if (r.house) button('To your house', r.house, true);
      if (r.dismiss) button('Send back', r.dismiss, true);
      list.append(row);
    }
    box.querySelector('.cw-more')!.textContent = more;
    box.querySelector('.pc-x')!.addEventListener('click', () => { box.classList.remove('show', 'wide'); this.ctx.sfx('close'); });
    if (!box.classList.contains('show')) this.ctx.sfx('open');
    box.classList.add('show');
  }
  /** A companion's skills: each in their role, open or not yet (and at what rank), carried or not; click to carry or set down. */
  compSkillsWindow(who: string, note: string, rows: { name: string; desc: string; rank: number; open: boolean; on: boolean; status?: string; label?: string; toggle?: () => void }[], back: () => void): void {
    const box = this.q('#postcard');
    box.classList.add('wide');
    box.innerHTML = '<h3 class="cw-h"></h3><p class="pc-q"></p><div class="en-rows"></div><div class="row"><button class="btn ghost pc-back">Back</button></div>';
    box.querySelector('.cw-h')!.textContent = who.includes(':') ? who : who + ': skills';
    box.querySelector('.pc-q')!.textContent = note;
    const list = box.querySelector('.en-rows')!;
    for (const r of rows) {
      const row = el('div', 'en-row cw-row cs-row' + (r.on ? ' on' : '') + (r.open ? '' : ' no'));
      row.innerHTML = '<div class="en-mid"><b></b><small class="cw-t"></small><small class="en-now"></small></div><div class="cw-btns"></div>';
      row.querySelector('b')!.textContent = r.name;
      row.querySelector('.cw-t')!.textContent = r.desc;
      row.querySelector('.en-now')!.textContent = r.status ?? (r.open ? (r.on ? 'Carried' : 'Open') : `Opens at rank ${r.rank}`);
      if (r.toggle) { const b = el('button', 'btn sm' + (r.on ? ' ghost' : ''), r.label ?? (r.on ? 'Set down' : 'Carry')); b.addEventListener('click', r.toggle); row.querySelector('.cw-btns')!.append(b); }
      list.append(row);
    }
    box.querySelector('.pc-back')!.addEventListener('click', () => { this.ctx.sfx('click'); back(); });
    box.classList.add('show');
  }
  /** Something from your pack for a companion: each thing, with what they make of that kind of thing if you know. */
  giftWindow(who: string, note: string, rows: { id: string; name: string; n: number; known?: string; give: () => void }[]): void {
    const box = this.q('#postcard');
    box.classList.add('wide');
    box.innerHTML = '<h3 class="cw-h"></h3><p class="pc-q"></p><div class="en-rows cw-gifts"></div><div class="row"><button class="btn ghost pc-x">Not now</button></div>';
    box.querySelector('.cw-h')!.textContent = `A gift for ${who}`;
    box.querySelector('.pc-q')!.textContent = note;
    const list = box.querySelector('.en-rows')!;
    for (const r of rows) {
      const row = el('div', 'en-row');
      row.innerHTML = `<div class="slot"><img src="${itemIcon(r.id)}" alt=""></div><div class="en-mid"><b></b><small class="en-now"></small></div><button class="btn sm">Give</button>`;
      row.querySelector('b')!.textContent = r.n > 1 ? `${r.name} ×${r.n}` : r.name;
      row.querySelector('.en-now')!.textContent = r.known ?? '';
      row.querySelector('button')!.addEventListener('click', () => { box.classList.remove('show', 'wide'); r.give(); });
      list.append(row);
    }
    box.querySelector('.pc-x')!.addEventListener('click', () => { box.classList.remove('show', 'wide'); this.ctx.sfx('close'); });
    this.ctx.sfx('open');
    box.classList.add('show');
  }
  /**
   * A companion's gear (owner 2026-11-12: "customize your companions like ESO and SWTOR"): each place they wear
   * something, what's there, and Take off; then what in your pack would suit them, with Put on.
   */
  gearWindow(title: string, summary: string, slots: { label: string; id?: string; name?: string; off?: () => void }[], pack: { id: string; name: string; where: string; on: () => void }[], back: () => void, mounts: { id: string; name: string; on: boolean; pick: () => void }[] = []): void {
    const box = this.q('#postcard');
    box.classList.add('wide');
    box.innerHTML = '<h3 class="cw-h"></h3><p class="pc-q"></p><div class="en-rows cw-gifts cw-worn"></div><p class="pc-rules cw-sub">From your pack</p><div class="en-rows cw-gifts cw-pack"></div><div class="row"><button class="btn ghost pc-back">Back</button><button class="btn ghost pc-x">Close</button></div>';
    box.querySelector('.cw-h')!.textContent = title;
    box.querySelector('.pc-q')!.textContent = summary;
    const worn = box.querySelector('.cw-worn')!, mine = box.querySelector('.cw-pack')!;
    for (const r of slots) {
      const row = el('div', 'en-row' + (r.id ? '' : ' no'));
      row.innerHTML = `<div class="slot">${r.id ? `<img src="${itemIcon(r.id)}" alt="">` : ''}</div><div class="en-mid"><b></b><small class="en-now"></small></div>${r.off ? '<button class="btn sm ghost">Take off</button>' : ''}`;
      row.querySelector('b')!.textContent = r.label;
      row.querySelector('.en-now')!.textContent = r.name ?? 'Their own';
      row.querySelector('button')?.addEventListener('click', () => r.off!());
      worn.append(row);
    }
    if (!pack.length) mine.append(el('p', 'pc-rules', 'Nothing in your pack they could wear or carry.'));
    for (const r of pack) {
      const row = el('div', 'en-row');
      row.innerHTML = `<div class="slot"><img src="${itemIcon(r.id)}" alt=""></div><div class="en-mid"><b></b><small class="en-now"></small></div><button class="btn sm">Put on</button>`;
      row.querySelector('b')!.textContent = r.name;
      row.querySelector('.en-now')!.textContent = r.where;
      row.querySelector('button')!.addEventListener('click', () => r.on());
      mine.append(row);
    }
    // Their mount: a row of choices, the one they ride lit
    if (mounts.length) {
      const sec = el('div', 'cw-mounts');
      sec.append(el('p', 'pc-rules cw-sub', 'Their mount'));
      const row = el('div', 'cw-mrow');
      for (const m of mounts) {
        const b = el('button', 'btn sm' + (m.on ? '' : ' ghost'), m.name);
        if (m.id) b.prepend(Object.assign(document.createElement('img'), { src: itemIcon(m.id), alt: '' }));
        b.addEventListener('click', () => m.pick());
        row.append(b);
      }
      sec.append(row);
      box.querySelector('.cw-pack')!.after(sec);
    }
    box.querySelector('.pc-back')!.addEventListener('click', () => back());
    box.querySelector('.pc-x')!.addEventListener('click', () => { box.classList.remove('show', 'wide'); this.ctx.sfx('close'); });
    if (!box.classList.contains('show')) this.ctx.sfx('open');
    box.classList.add('show');
  }
  /** Close the companions window, if it's the one open; true if it was. */
  closeCompanions(): boolean {
    const box = this.q('#postcard');
    if (!box.classList.contains('wide') || !box.classList.contains('show')) return false;
    box.classList.remove('show', 'wide');
    return true;
  }

  /** Write a message post to leave where you stand. */
  postWrite(send: (text: string) => void): void {
    const box = this.q('#postcard');
    box.innerHTML = '<p class="pc-q">Leave a few words here for whoever comes by: a way up, a danger, a good spot, a kind word.</p><textarea class="pc-in" maxlength="140" rows="3" spellcheck="true" placeholder="The ledge past the waterfall takes you to the top."></textarea><div class="pc-n">0 / 140</div><div class="row"><button class="btn pc-send" disabled>Put it up</button><button class="btn ghost pc-x">Cancel</button></div><p class="pc-rules">Everyone can read it, and can report it. No links, nothing unkind.</p>';
    const ta = box.querySelector('textarea') as HTMLTextAreaElement, n = box.querySelector('.pc-n') as HTMLElement, go = box.querySelector('.pc-send') as HTMLButtonElement;
    const close = () => box.classList.remove('show');
    const sendIt = () => { const t = ta.value.replace(/\s+/g, ' ').trim(); if (t.length >= 3) { send(t); close(); } };
    ta.addEventListener('input', () => { n.textContent = `${ta.value.length} / 140`; go.disabled = ta.value.trim().length < 3; });
    ta.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendIt(); } if (e.key === 'Escape') close(); });
    go.addEventListener('click', sendIt);
    box.querySelector('.pc-x')!.addEventListener('click', close);
    box.classList.add('show');
    setTimeout(() => ta.focus(), 30);
  }

  /** A line of text to type (a pet's name and the like), in the post card's box: Enter or the button sends it. */
  askLine(question: string, placeholder: string, max: number, send: (text: string) => void): void {
    const box = this.q('#postcard');
    box.innerHTML = `<p class="pc-q">${esc(question)}</p><input class="pc-in pc-line" maxlength="${max}" spellcheck="false" placeholder="${esc(placeholder)}"><div class="row"><button class="btn pc-send" disabled>That's it</button><button class="btn ghost pc-x">Cancel</button></div>`;
    const inp = box.querySelector('input') as HTMLInputElement, go = box.querySelector('.pc-send') as HTMLButtonElement;
    const close = () => box.classList.remove('show');
    const sendIt = () => { const t = inp.value.replace(/\s+/g, ' ').trim(); if (t.length >= 2) { send(t); close(); } };
    inp.addEventListener('input', () => { go.disabled = inp.value.trim().length < 2; });
    inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); sendIt(); } if (e.key === 'Escape') close(); });
    go.addEventListener('click', sendIt);
    box.querySelector('.pc-x')!.addEventListener('click', close);
    box.classList.add('show');
    setTimeout(() => inp.focus(), 30);
  }

  /** A little menu by the cursor for another player: invite, trade and so on. */
  playerMenu(title: string, x: number, y: number, items: { label: string; act: () => void }[]): void {
    const pm = this.q('#pmenu');
    pm.innerHTML = `<b>${esc(title)}</b>`;
    for (const it of items) {
      const b = el('button', 'btn ghost sm', esc(it.label));
      b.addEventListener('click', () => { pm.classList.remove('show'); it.act(); });
      pm.append(b);
    }
    pm.classList.add('show');
    pm.style.left = Math.min(innerWidth - pm.offsetWidth - 8, x + 8) + 'px';
    pm.style.top = Math.min(innerHeight - pm.offsetHeight - 8, y - 10) + 'px';
  }

  /**
   * The guild's hall (data/guildhalls.ts): where it is and the way there, the wings built, and the one
   * being built with what it still wants, each line with what you've got to give toward it. Officers
   * choose the next wing and can pay from the vault; the leader can give the hall up.
   */
  /**
   * Your homes, ESO's way (owner 2026-11-14: "create a UI for owned houses in Social that you can choose to go to"):
   * every house, lot, villa and let room you hold, the one you live in first, each with Go to travel there.
   */
  private renderHomes(): void {
    const body = this.q('#guild-panel .body'), foot = this.q('#guild-panel .footer');
    this.q('#guild-panel h3').textContent = 'Homes';
    const list = this.ctx.homeList();
    const kindName: Record<string, string> = { cottage: 'Cottage', lot: 'Your own build', villa: 'House', room: 'A let room' };
    if (!list.length) {
      body.innerHTML = '<p class="gnote">You have no home yet. Look for the For Sale and To Let boards on houses in the towns, lease a lot from the Charter, or rent a room at an inn. Every home you hold is listed here, and you can travel to any of them.</p>';
      foot.innerHTML = '';
      return;
    }
    body.innerHTML = `<div class="home-list">${list.map((h) => `<div class="home-row${h.current ? ' cur' : ''}"><div class="hr-t"><b>${esc(h.name)}</b><span>${esc([kindName[h.kind] ?? '', h.where].filter(Boolean).join(' · '))}${h.current ? ' · <i>where you live</i>' : ''}</span></div><button class="btn sm" data-gohome="${esc(h.id)}">Go</button></div>`).join('')}</div>`;
    body.querySelectorAll<HTMLElement>('[data-gohome]').forEach((b) => b.addEventListener('click', () => { this.ctx.sfx('click'); this.toggle('guild'); this.ctx.travelHomeTo(b.dataset.gohome!); }));
    foot.innerHTML = `<span>${list.length} home${list.length === 1 ? '' : 's'}</span><span>Going to one you don't live in moves you in there</span>`;
  }
  /** How the sign posts are listed: the ones about to weather first, the nearest, or the best liked. */
  private postSort: 'weather' | 'near' | 'liked' = 'weather';
  /**
   * Sign posts (owner 2026-11-27): every post standing in the realm, to find (pinned on your map) or to vote up from
   * wherever you are. Mending one, three logs for three more days, is done at the post itself.
   */
  private renderPosts(): void {
    const body = this.q('#guild-panel .body'), foot = this.q('#guild-panel .footer');
    this.q('#guild-panel h3').textContent = 'Sign posts';
    const all = this.ctx.postList();
    if (!all.length) {
      body.innerHTML = '<p class="gnote">No sign posts are standing, or you\'re playing offline. Leave one yourself with the pen beside the chat tabs: it goes in the ground where you stand, for whoever comes by after.</p>';
      foot.innerHTML = '';
      return;
    }
    const list = [...all].sort((a, b) => this.postSort === 'near' ? a.dist - b.dist : this.postSort === 'liked' ? b.up - a.up : (a.daysLeft ?? 99) - (b.daysLeft ?? 99));
    const sorts: [typeof this.postSort, string][] = [['weather', 'Weathering soonest'], ['near', 'Nearest'], ['liked', 'Most liked']];
    const days = (p: (typeof all)[number]) => p.daysLeft === null ? '' : p.weathered ? 'weathering away' : `${p.daysLeft} day${p.daysLeft === 1 ? '' : 's'} left`;
    body.innerHTML = `<div class="post-sorts">${sorts.map(([k, n]) => `<button class="btn sm${k === this.postSort ? ' sel' : ''}" data-psort="${k}">${n}</button>`).join('')}</div>
      <div class="home-list">${list.slice(0, 60).map((p) => `<div class="home-row post-row${p.weathered ? ' weathered' : ''}"><div class="hr-t"><b>${esc(p.text)}</b><span>${esc(p.by)} · ${esc(p.where)} · ${p.dist >= 1000 ? (p.dist / 1000).toFixed(1) + ' km' : Math.round(p.dist) + ' m'} · ${p.up} liked${days(p) ? ' · ' + days(p) : ''}${p.mine ? ' · <i>yours</i>' : ''}</span></div><div class="post-acts"><button class="btn sm" data-pfind="${p.id}">Find</button>${p.mine || p.voted ? '' : `<button class="btn sm" data-pup="${p.id}">Like</button>`}</div></div>`).join('')}</div>`;
    body.querySelectorAll<HTMLElement>('[data-psort]').forEach((b) => b.addEventListener('click', () => { this.postSort = b.dataset.psort as typeof this.postSort; this.ctx.sfx('click'); this.renderPosts(); }));
    body.querySelectorAll<HTMLElement>('[data-pfind]').forEach((b) => b.addEventListener('click', () => { this.ctx.postFind(Number(b.dataset.pfind)); }));
    body.querySelectorAll<HTMLElement>('[data-pup]').forEach((b) => b.addEventListener('click', () => { this.ctx.postUp(Number(b.dataset.pup)); this.renderPosts(); }));
    foot.innerHTML = `<span>${all.length} post${all.length === 1 ? '' : 's'} standing${all.length > 60 ? ' (the first 60 shown)' : ''}</span><span>Find one to mend it: three logs, three more days</span>`;
  }
  private renderHall(): void {
    const body = this.q('#guild-panel .body');
    const foot = this.q('#guild-panel .footer');
    const { view: g, online } = this.ctx.guild();
    const v = this.ctx.hall();
    this.q('#guild-panel h3').textContent = g?.name ?? 'Guild hall';
    foot.innerHTML = '';
    if (!online || !g) {
      body.innerHTML = `<p class="gnote">${!online ? 'Guild halls are on the online realm. You\'re playing offline.' : 'A hall is a guild\'s. Found a guild, or join one, first.'}</p>`;
      return;
    }
    if (!v) { body.innerHTML = '<p class="gnote">Asking after the hall…</p>'; return; }
    const officer = v.rank === 'leader' || v.rank === 'officer';
    const hall = v.hall ? HALL_BY_ID.get(v.hall as HallId) : null;
    if (!hall) {
      body.innerHTML = `<p class="gnote">${esc(g.name ?? "Your guild")} has no hall. Walter Pinnock, Clerk of the Halls, lets the old company halls on Hall Row, outside Ansbury's south gate, for ${v.lease.toLocaleString()} marks from the guild vault. ${officer ? 'As an officer you can take the lease: see him at his desk at the head of the lane.' : 'An officer or the leader takes the lease.'}</p>
        <div class="gcount">The vault holds ${v.vaultMarks.toLocaleString()} marks · ${v.free.length} of 8 halls free</div>`;
      return;
    }
    const name = (id: string) => ITEMS[id]?.name ?? id;
    const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
    const built = HALL_PROJECTS.filter((pr) => v.built.includes(pr.id));
    const cur = v.project ? PROJECT_BY_ID.get(v.project as never) : null;
    let html = `<div class="hall-head"><b>${esc(cap(hall.name))}</b><span>Hall Row, outside Ansbury's south gate</span><button class="btn sm hgo">Go to the hall</button></div>`;
    html += `<div class="hall-built">${HALL_PROJECTS.map((pr) => `<span class="${v.built.includes(pr.id) ? 'on' : ''}${pr.id === v.project ? ' cur' : ''}" title="${esc(pr.perk)}">${esc(pr.name)}</span>`).join('')}</div>`;
    if (cur) {
      const cost = v.costs[cur.id], got = v.got[cur.id] ?? {};
      const line = (item: string | null) => {
        const need = item ? cost.items[item] : cost.marks, have = item ? got[item] ?? 0 : got.marks ?? 0, left = Math.max(0, need - have);
        const mine = item ? this.ctx.inv.count(item) : this.ctx.save.marks;
        const pct = Math.min(100, Math.round((have / need) * 100));
        return `<div class="hall-need${left ? '' : ' done'}"><div class="nm">${item ? `<img src="${itemIcon(item)}" alt="">${esc(name(item))}` : 'Marks'}</div><div class="bar"><i style="width:${pct}%"></i><span>${have.toLocaleString()} / ${need.toLocaleString()}</span></div>${left ? `<button class="btn sm" data-give="${item ?? ''}" data-n="${Math.min(left, item ? mine : Math.min(mine, 500))}"${mine > 0 ? '' : ' disabled'}>Give ${Math.min(left, item ? mine : Math.min(mine, 500)).toLocaleString()}</button>${officer ? `<button class="btn ghost sm" data-vault="${item ?? ''}" data-n="${left}" title="Pay it from the guild vault">From the vault</button>` : ''}` : '<span class="ok">Enough</span>'}</div>`;
      };
      html += `<div class="hall-proj"><b>Building: ${esc(cur.name)}</b><p>${esc(cur.blurb)} <i>${esc(cur.perk)}</i></p>${Object.keys(cost.items).map((k) => line(k)).join('')}${line(null)}</div>`;
    } else if (built.length < HALL_PROJECTS.length) {
      html += `<p class="gnote">Nothing is being built. ${officer ? 'Choose what the guild builds next:' : 'An officer chooses what the guild builds next.'}</p>`;
      if (officer) html += HALL_PROJECTS.filter((pr) => !v.built.includes(pr.id)).map((pr) => {
        const c = v.costs[pr.id];
        const what = [...Object.entries(c.items).map(([k, n]) => `${n} ${name(k).toLowerCase()}`), `${c.marks.toLocaleString()} marks`].join(', ');
        return `<div class="hall-pick"><div><b>${esc(pr.name)}</b><p>${esc(pr.blurb)} <i>${esc(pr.perk)}</i></p><small>${esc(what)}</small></div><button class="btn sm" data-pick="${pr.id}">Build this next</button></div>`;
      }).join('');
    } else html += '<p class="gnote">Every wing of the hall is built.</p>';
    if (v.honour.length) html += `<p class="gnote">On the roll of honour${v.built.includes('honour') ? '' : ' (once the board is up)'}: ${v.honour.map(esc).join(', ')}.</p>`;
    body.innerHTML = html;
    body.querySelector('.hgo')!.addEventListener('click', () => this.ctx.hallDo('go'));
    body.querySelectorAll<HTMLButtonElement>('[data-give]').forEach((b) => b.addEventListener('click', () => this.ctx.hallDo('give', b.dataset.give || null, Number(b.dataset.n))));
    body.querySelectorAll<HTMLButtonElement>('[data-vault]').forEach((b) => b.addEventListener('click', () => this.ctx.hallDo('vault', b.dataset.vault || null, Number(b.dataset.n))));
    body.querySelectorAll<HTMLButtonElement>('[data-pick]').forEach((b) => b.addEventListener('click', () => this.ctx.hallDo('pick', b.dataset.pick)));
    foot.innerHTML = `<span>The vault holds ${v.vaultMarks.toLocaleString()} marks</span>${v.rank === 'leader' ? '<button class="btn ghost sm hleave">Give up the hall</button>' : ''}`;
    foot.querySelector('.hleave')?.addEventListener('click', () => this.ask(`Give up ${hall.name}? The lease isn't refunded, and everything built in it goes with it.`, () => this.ctx.hallDo('leave'), () => {}, 30));
  }

  /** The social panel (O) opens on Friends, Guild or the guild's Hall. */
  private socialTab: 'friends' | 'guild' | 'hall' | 'homes' | 'posts' = 'friends';
  /** Open the social panel on this page next time it's shown. */
  socialPage(t: 'friends' | 'guild' | 'hall' | 'homes' | 'posts'): void { this.socialTab = t; }
  private renderGuild(): void {
    const panel = this.q('#guild-panel');
    let tabs = panel.querySelector<HTMLElement>('.stabs');
    if (!tabs) {
      tabs = el('div', 'stabs', '<button data-st="friends">Friends</button><button data-st="guild">Guild</button><button data-st="hall">Hall</button><button data-st="homes">Homes</button><button data-st="posts">Sign posts</button>');
      panel.querySelector('.body')!.before(tabs);
      tabs.querySelectorAll<HTMLElement>('[data-st]').forEach((b) => b.addEventListener('click', () => { this.socialTab = b.dataset.st as 'friends' | 'guild' | 'hall' | 'homes' | 'posts'; this.ctx.sfx('click'); this.renderGuild(); }));
    }
    tabs.querySelectorAll<HTMLElement>('[data-st]').forEach((b) => b.classList.toggle('sel', b.dataset.st === this.socialTab));
    if (this.socialTab === 'friends') { this.renderFriends(); return; }
    if (this.socialTab === 'hall') { this.renderHall(); return; }
    if (this.socialTab === 'homes') { this.renderHomes(); return; }
    if (this.socialTab === 'posts') { this.renderPosts(); return; }
    const { view: g, online } = this.ctx.guild();
    const body = this.q('#guild-panel .body');
    const foot = this.q('#guild-panel .footer');
    this.q('#guild-panel h3').textContent = g?.name ?? 'Guild';
    if (!online) {
      body.innerHTML = '<p class="gnote">Guilds live on the online realm. You\'re playing offline: connect to a realm from the character screen to found or join one.</p>';
      foot.innerHTML = '';
      return;
    }
    if (!g) {
      body.innerHTML = `<p class="gnote">You aren't in a guild. Found one, or ask someone in a guild to invite you (they click you and choose <i>Invite to guild</i>).</p>
        <label class="gl">Name <input class="gname" maxlength="24" placeholder="The Lantern Watch"></label>
        <label class="gl">Motto <input class="gmotto" maxlength="140" placeholder="A line for the roster (optional)"></label>
        <button class="btn gfound">Found the guild</button>`;
      body.querySelectorAll('input').forEach((i) => i.addEventListener('keydown', (e) => e.stopPropagation()));
      body.querySelector('.gfound')!.addEventListener('click', () => this.ctx.guildDo('found', (body.querySelector('.gname') as HTMLInputElement).value, (body.querySelector('.gmotto') as HTMLInputElement).value));
      foot.innerHTML = '<span>Free to found. Up to 200 members.</span>';
      return;
    }
    const lead = g.rank === 'leader', officer = lead || g.rank === 'officer';
    const order: Record<GuildRank, number> = { leader: 0, officer: 1, member: 2 };
    const members = [...g.members].sort((a, b) => Number(b.online) - Number(a.online) || order[a.rank] - order[b.rank] || a.name.localeCompare(b.name));
    const seen = (t: number) => { const d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`; };
    const rankName: Record<GuildRank, string> = { leader: 'Leader', officer: 'Officer', member: 'Member' };
    body.innerHTML = `<div class="gmotto-row">${officer ? `<input class="gmotto-edit" maxlength="140" value="${esc(g.motto)}" placeholder="Set a motto for the guild">` : `<i>${esc(g.motto || 'No motto yet.')}</i>`}</div>
      <div class="gcount">${g.members.filter((m) => m.online).length} of ${g.members.length} in the world · your rank: ${rankName[g.rank ?? 'member']}</div>
      ${g.mission ? `<div class="gmission${g.mission.done ? ' done' : ''}"><div class="gm-head"><b>This week: ${esc(g.mission.title)}</b><span>${g.mission.done ? 'Done' : `${g.mission.progress} of ${g.mission.target}`}</span></div><small>${esc(g.mission.ask)} ${g.mission.done ? `${g.mission.reward} marks went into the vault.` : `Done, it pays ${g.mission.reward} marks into the vault.`}</small><div class="bar xp"><i style="width:${Math.round((g.mission.progress / Math.max(1, g.mission.target)) * 100)}%"></i></div>${g.mission.top.length ? `<small class="gm-top">Most of it: ${g.mission.top.map((t) => `${esc(t.name)} (${t.n})`).join(', ')}</small>` : ''}</div>` : ''}
      <div class="groster">${members.map((m) => {
        const acts: string[] = [];
        if (lead && m.rank !== 'leader') {
          acts.push(m.rank === 'member' ? `<button class="btn ghost sm" data-rank="officer" data-n="${esc(m.name)}">Promote</button>` : `<button class="btn ghost sm" data-rank="member" data-n="${esc(m.name)}">Demote</button>`);
          acts.push(`<button class="btn ghost sm" data-lead="${esc(m.name)}">Make leader</button>`);
        }
        if ((lead && m.rank !== 'leader') || (g.rank === 'officer' && m.rank === 'member')) acts.push(`<button class="btn ghost sm danger" data-kick="${esc(m.name)}">Remove</button>`);
        return `<div class="gmember${m.online ? ' on' : ''}"><span class="dot"></span><b>${esc(m.name)}</b><span class="grank ${m.rank}">${rankName[m.rank]}</span><small>${m.online ? 'In the world' : 'Seen ' + seen(m.seen)}</small><span class="gacts">${acts.join('')}</span></div>`;
      }).join('')}</div>
      <p class="gnote">Guild chat: /gu message. Invite: click a player and choose <i>Invite to guild</i>, or /ginvite name.</p>`;
    const motto = body.querySelector<HTMLInputElement>('.gmotto-edit');
    if (motto) { motto.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') motto.blur(); }); motto.addEventListener('change', () => this.ctx.guildDo('motto', motto.value)); }
    body.querySelectorAll<HTMLElement>('[data-rank]').forEach((b) => b.addEventListener('click', () => this.ctx.guildDo('rank', b.dataset.n!, b.dataset.rank!)));
    body.querySelectorAll<HTMLElement>('[data-lead]').forEach((b) => b.addEventListener('click', () => this.ask(`Hand the guild to ${b.dataset.lead}? You'll become an officer.`, () => this.ctx.guildDo('rank', b.dataset.lead!, 'leader'), () => {}, 30)));
    body.querySelectorAll<HTMLElement>('[data-kick]').forEach((b) => b.addEventListener('click', () => this.ask(`Remove ${b.dataset.kick} from the guild?`, () => this.ctx.guildDo('kick', b.dataset.kick!), () => {}, 30)));
    foot.innerHTML = `<span>Founded ${new Date(g.founded).toLocaleDateString()}</span><button class="btn ghost sm gleave">Leave the guild</button>`;
    foot.querySelector('.gleave')!.addEventListener('click', () => this.ask(`Leave ${g.name}?${g.members.length === 1 ? ' You are its only member: it will be gone.' : ''}`, () => this.ctx.guildDo('leave'), () => {}, 30));
  }

  private renderTrade(): void {
    const t = this.ctx.trade();
    const body = this.q('#trade-panel .body');
    if (!t) { body.innerHTML = ''; return; }
    this.q('#trade-panel h3').textContent = `Trade with ${t.with}`;
    const stack = (s: { id: string; n: number }, i: number, mine: boolean) => {
      const d = ITEMS[s.id];
      return `<div class="tslot r-${d?.rarity ?? 'common'}" data-i="${mine ? i : -1}" title="${esc(d?.name ?? s.id)}${mine ? ' (click to take back)' : ''}"><img src="${itemIcon(s.id)}" alt="">${s.n > 1 ? `<span class="n">${s.n}</span>` : ''}</div>`;
    };
    const side = (who: string, o: { items: { id: string; n: number }[]; marks: number }, mine: boolean, locked: boolean, accepted: boolean) => `
      <div class="tside${locked ? ' locked' : ''}">
        <h5>${esc(who)} <span>${accepted ? 'Accepted' : locked ? 'Locked' : 'Choosing'}</span></h5>
        <div class="tslots">${o.items.map((s, i) => stack(s, i, mine)).join('') || '<em>Nothing yet</em>'}</div>
        <div class="tmarks">${mine ? `<label>Marks <input type="number" min="0" max="${this.ctx.save.marks}" value="${o.marks}" ${locked ? 'disabled' : ''}></label>` : `<span class="coin">${o.marks} marks</span>`}</div>
      </div>`;
    body.innerHTML = `<div class="tsides">${side('You', t.mine, true, t.myLock, t.myAccept)}${side(t.with, t.theirs, false, t.theirLock, t.theirAccept)}</div>
      <h6 class="tpack-h">Your pack: click something to put it on the table <label class="tamt">Amount <input type="number" min="1" step="1" placeholder="all" value="${this.tradeAmount ?? ''}"></label></h6>
      <div class="tpack">${t.pack.map((s) => `<div class="tslot r-${ITEMS[s.id]?.rarity ?? 'common'}" data-add="${s.id}" title="${esc(ITEMS[s.id]?.name ?? s.id)}"><img src="${itemIcon(s.id)}" alt="">${s.n > 1 ? `<span class="n">${s.n}</span>` : ''}</div>`).join('') || '<em>Nothing in your pack that can be traded.</em>'}</div>
      <p class="tnote">Changing either side unlocks both. When both of you have locked, accept.</p>`;
    if (!t.myLock) {
      // How many go on the table from a stack: the amount typed, or the lot
      const amt = body.querySelector<HTMLInputElement>('.tamt input');
      if (amt) { amt.addEventListener('keydown', (e) => e.stopPropagation()); amt.addEventListener('input', () => { const v = Math.floor(Number(amt.value)); this.tradeAmount = v > 0 ? v : null; }); }
      body.querySelectorAll<HTMLElement>('[data-add]').forEach((e) => e.addEventListener('click', () => this.ctx.tradeAdd(e.dataset.add!, this.tradeAmount ?? undefined)));
      body.querySelectorAll<HTMLElement>('.tside [data-i]').forEach((e) => { const i = Number(e.dataset.i); if (i >= 0) e.addEventListener('click', () => this.ctx.tradeRemove(i)); });
      const inp = body.querySelector<HTMLInputElement>('.tmarks input');
      inp?.addEventListener('change', () => this.ctx.tradeMarks(Number(inp.value)));
      inp?.addEventListener('keydown', (e) => e.stopPropagation());
    }
    const both = t.myLock && t.theirLock;
    this.q('#trade-panel .footer').innerHTML = `<button class="btn ghost tcancel">Cancel</button><button class="btn ghost tlock">${t.myLock ? 'Unlock' : 'Lock'}</button><button class="btn taccept" ${both && !t.myAccept ? '' : 'disabled'}>${t.myAccept ? 'Waiting…' : 'Accept'}</button>`;
    this.q('#trade-panel .tcancel').addEventListener('click', () => this.ctx.tradeCancel());
    this.q('#trade-panel .tlock').addEventListener('click', () => this.ctx.tradeLock());
    this.q('#trade-panel .taccept').addEventListener('click', () => this.ctx.tradeAccept());
  }

  private chatFilter: 'all' | 'chat' | 'world' | 'combat' = 'all';
  private chatIdle = 0;
  private chatHistory: string[] = [];
  private chatHistoryAt = 0;

  /** Add a line to the chat box: channel 'chat' (players) or 'world' (the game's own messages). */
  private chatLine(ch: 'chat' | 'world', html: string, cls = ''): void {
    const log = this.q('#chatbox .cb-log');
    const atEnd = log.scrollTop + log.clientHeight >= log.scrollHeight - 8;
    const d = new Date();
    const line = el('div', `cb-line ${ch} ${cls}`, `<time>${((d.getHours() + 11) % 12) + 1}:${String(d.getMinutes()).padStart(2, '0')}${d.getHours() < 12 ? 'am' : 'pm'}</time> ${html}`);
    line.hidden = this.chatFilter !== 'all' && this.chatFilter !== ch;
    log.append(line);
    while (log.children.length > 150) log.firstElementChild!.remove();
    if (atEnd) log.scrollTop = log.scrollHeight;
    this.chatWake();
  }

  /**
   * The combat log (docs/COMBAT.md stage I): the chat box's Combat tab, every blow you deal and take by name, what
   * was blocked, rolled through or interrupted, and what fell. Its own page, kept to the last two hundred lines.
   */
  combatLog(text: string, kind: 'hit' | 'crit' | 'hurt' | 'good' | 'miss' = 'hit'): void {
    const log = this.root.querySelector<HTMLElement>('#chatbox .cb-combat');
    if (!log) return;
    const atEnd = log.scrollTop + log.clientHeight >= log.scrollHeight - 8;
    const d = new Date();
    log.append(el('div', `cb-line combat ${kind}`, `<time>${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}</time> ${esc(text)}`));
    while (log.children.length > 200) log.firstElementChild!.remove();
    if (atEnd) log.scrollTop = log.scrollHeight;
    if (this.chatFilter === 'combat') this.chatWake();
  }

  /** The chat box fades back when nothing has happened in it for a while. */
  private chatWake(): void {
    const box = this.q('#chatbox');
    box.classList.remove('idle');
    clearTimeout(this.chatIdle);
    this.chatIdle = window.setTimeout(() => { if (!box.matches(':hover') && document.activeElement !== box.querySelector('input')) box.classList.add('idle'); }, 14000);
  }

  private buildChat(): void {
    const box = el('div', 'hud-only'); box.id = 'chatbox';
    box.innerHTML = `<div class="cb-tabs">${(['all', 'chat', 'world', 'combat'] as const).map((c) => `<button data-ch="${c}" class="${c === 'all' ? 'sel' : ''}"${c === 'combat' ? ' title="Every blow you deal and take, by name"' : ''}>${c === 'all' ? 'All' : c === 'chat' ? 'Chat' : c === 'world' ? 'World' : 'Combat'}</button>`).join('')}<button class="cb-post" title="Leave a message post here">✎</button><button class="cb-emo" title="Emotes">☺</button></div>
      <div class="cb-log"></div>
      <div class="cb-log cb-combat" hidden></div>
      <input class="cb-input" maxlength="200" autocomplete="off" spellcheck="false" placeholder="Say something · /help for commands">`;
    this.root.append(box);
    box.querySelectorAll<HTMLElement>('[data-ch]').forEach((b) => b.addEventListener('click', () => {
      this.chatFilter = b.dataset.ch as typeof this.chatFilter;
      box.querySelectorAll('[data-ch]').forEach((x) => x.classList.toggle('sel', x === b));
      box.querySelectorAll<HTMLElement>('.cb-log:not(.cb-combat) .cb-line').forEach((l) => { l.hidden = this.chatFilter !== 'all' && !l.classList.contains(this.chatFilter); });
      // (the combat log is a page of its own: too many lines to mix into the rest)
      const combat = this.chatFilter === 'combat';
      box.querySelector<HTMLElement>('.cb-log:not(.cb-combat)')!.hidden = combat;
      box.querySelector<HTMLElement>('.cb-combat')!.hidden = !combat;
      const log = box.querySelector(combat ? '.cb-combat' : '.cb-log:not(.cb-combat)')!; log.scrollTop = log.scrollHeight;
    }));
    box.querySelector('.cb-emo')!.addEventListener('click', () => this.ctx.emoteWheel());
    box.querySelector('.cb-post')!.addEventListener('click', () => this.ctx.writePost());
    box.addEventListener('mouseenter', () => this.chatWake());
    // Tapping the log opens the line on phones
    box.querySelector('.cb-log')!.addEventListener('click', () => { if (document.body.classList.contains('touch')) this.openChat((t) => this.ctx.say(t)); });
  }

  /** Online status next to the clock; null hides it (offline play). */
  setOnline(text: string | null, online = false): void {
    const e = this.q('.mm-row .net');
    e.textContent = text ?? '';
    e.classList.toggle('online', online);
  }

  /** Opens the chat line; Enter sends, Escape closes, up and down go through what you've said. Returns false if it was already open. */
  openChat(send: (text: string) => void, prefill = ''): boolean {
    const box = this.q('#chatbox');
    const input = box.querySelector<HTMLInputElement>('.cb-input')!;
    if (box.classList.contains('typing')) return false;
    box.classList.add('typing');
    input.value = prefill;
    input.focus();
    this.chatWake();
    this.chatHistoryAt = this.chatHistory.length;
    const done = () => { box.classList.remove('typing'); input.blur(); input.onkeydown = null; this.chatWake(); };
    input.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') {
        const t = input.value.trim();
        if (t) { send(t); if (this.chatHistory[this.chatHistory.length - 1] !== t) this.chatHistory.push(t); if (this.chatHistory.length > 30) this.chatHistory.shift(); }
        done();
      } else if (e.key === 'Escape') done();
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        this.chatHistoryAt = Math.max(0, Math.min(this.chatHistory.length, this.chatHistoryAt + (e.key === 'ArrowUp' ? -1 : 1)));
        input.value = this.chatHistory[this.chatHistoryAt] ?? '';
      }
    };
    input.onblur = () => { box.classList.remove('typing'); input.onkeydown = null; };
    return true;
  }

  /** The game's own messages: they go to the chat box's World channel. */
  system(text: string): void {
    this.chatLine('world', withItemIcons(esc(padWords(text))));
  }

  /** A speech bubble that follows a head: the game moves it each frame with placeBubble. */
  bubble(text: string, emote = false): HTMLElement {
    const b = el('div', 'bubble' + (emote ? ' emote' : ''), esc(text));
    this.floaters.append(b);
    return b;
  }

  /** What somebody says as you go by (game/Neighbours.ts): the words alone, kept over their head. */
  said(text: string): HTMLElement {
    const b = el('div', 'bubble said', esc(text));
    this.floaters.append(b);
    return b;
  }

  private pushLoot(line: HTMLElement): void {
    const box = this.q('#loot');
    this.fitChat();
    box.prepend(line);
    while (box.children.length > 7) box.lastElementChild!.remove();
    setTimeout(() => line.remove(), 5000);
  }

  xpDrop(skill: SkillId, amount: number): void {
    const s = SKILLS.find((k) => k.id === skill)!;
    const d = el('div', 'xpdrop', `<img src="${shapeIcon(s.icon as 'ore', s.color)}" alt=""><span style="color:${s.color}">+${amount} ${s.name}</span>`);
    this.q('#xpdrops').append(d);
    setTimeout(() => d.remove(), 1900);
  }

  /** Full-screen chapter card for the main story. */
  chapterCard(kicker: string, title: string): void {
    let c = this.q('#chapter');
    if (!c) { c = el('div'); c.id = 'chapter'; this.root.append(c); }
    c.classList.remove('show');
    c.innerHTML = `<div><div class="k">${esc(kicker)}</div><h1>${esc(title)}</h1><div class="rule"></div></div>`;
    void c.offsetWidth;
    c.classList.add('show');
    this.setCinema(true);
    setTimeout(() => { if (!this.cinemaHeld) this.setCinema(false); }, 5200);
  }

  private cinemaHeld = false;
  /** What's being said in a staged scene with the camera on it: along the bottom, over the bar. */
  subtitle(who: string, text: string): void {
    let s = this.q('#subtitle');
    if (!s) { if (!text) return; s = el('div'); s.id = 'subtitle'; this.root.append(s); }
    s.classList.toggle('show', !!text);
    if (text) s.innerHTML = `<b>${esc(who)}</b><span>${esc(text)}</span>`;
  }
  /** Letterbox bars, held while a story conversation is open. */
  setCinema(on: boolean, hold = false): void {
    if (hold) this.cinemaHeld = on;
    this.root.classList.toggle('cinema', on || this.cinemaHeld);
  }

  /**
   * Something to tell you: an oak board let down on two chains from the top of the screen (owner 2026-12-31: "overhaul the
   * pop down discovered tab ui the green one"). A place has its own drawing on it, the same as on the map; other news has a
   * sign that suits it. Big ones (a new country, a town) have a line over the name. The next waits till this one's gone up.
   */
  banner(title: string, sub = '', small = false): void {
    sub = padWords(sub);
    const key = title + sub;
    if (key === this.lastBanner && small) return;
    this.lastBanner = key;
    setTimeout(() => { if (this.lastBanner === key) this.lastBanner = ''; }, 4200);
    this.boards.push({ title, sub, small });
    if (this.boards.length > 4) this.boards.splice(0, this.boards.length - 4);
    if (!this.boardUp) this.nextBoard();
  }
  private boards: { title: string; sub: string; small: boolean }[] = [];
  private boardUp = false;
  private nextBoard(): void {
    const n = this.boards.shift(), box = this.q('#banner');
    this.boardUp = !!n;
    if (!n) { box.innerHTML = ''; return; }
    const { title, sub, small } = n;
    // What it's about, by what it says: a place first, then the sort of news
    const named = (n: string) => places().find((p) => p.name === n);
    let at = named(title);
    const NEWS: [RegExp, string][] = [[/quest complete|chapter .* complete|secret found/i, 'Gold'], [/new quest/i, 'giver'], [/waymark/i, 'waymark'], [/post/i, 'post'], [/world boss/i, 'boss'], [/vista/i, 'vista'], [/ashore|sea|ferry|water|ship|sunk|going down/i, 'boat'],
      [/house|home|lease|bought|cottage/i, 'key'], [/level up|rank|new skill|morph|rise as|horsemanship|bond|standing|trusted|honoured|revered/i, 'star'], [/enchant|recipe|research|identified/i, 'craft'], [/lb\b|fish/i, 'dive'], [/rested/i, 'tavern'], [/found in|named/i, 'treasure'], [/pet|horse/i, 'stable'], [/wardrobe|pack/i, 'shop']];
    const news = at ? undefined : NEWS.find(([re]) => re.test(title + ' · ' + sub))?.[1];
    if (!news) at ??= named(sub);
    const land = at?.kind === 'region' && at.name === title, icon = at && at.kind === 'place' ? (MAP_TOWNS.has(at.id) ? townIcon(at.id) : placeIcon(at)) : land ? 'land' : news ?? 'star';
    const over = land ? 'A new country' : at && at.name === title && !small ? (MAP_TOWNS.has(at.id) ? 'You’ve come to' : 'You’ve found') : '';
    box.innerHTML = `<div class="bd${small ? ' small' : ''}${land ? ' land' : ''}"><i class="ch"></i><i class="ch"></i><div class="plank"><img src="${mapIconUrl(icon, 160)}" alt=""><div>${over ? `<small>${over}</small>` : ''}<h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div></div></div>`;
    // (quicker when there's more waiting)
    const up = this.boards.length ? 2300 : land ? 4600 : 3700, b = box.firstElementChild as HTMLElement;
    b.style.setProperty('--up', `${up}ms`);
    setTimeout(() => this.nextBoard(), up + 380);
  }

  private region = '';
  private worn: string | null = null;

  setZone(name: string, region?: string): void {
    this.q('.zone-label').textContent = name;
    if (region) this.region = region;
    this.q('#player-frame .pt').textContent = this.worn ?? this.region;
  }

  /** Open the journal on one of its pages (the login reward, a writ). */
  openJournalAt(page: string): void {
    this.selQuest = page;
    if (!this.isOpen('journal')) this.toggle('journal'); else this.renderJournal();
  }

  /** The title worn under the player's name, in place of the region. */
  setTitle(title: string | null): void {
    this.worn = title;
    this.q('#player-frame .pt').textContent = title ?? this.region;
  }

  setClock(hour: number): void {
    const h = Math.floor(hour), m = Math.floor((hour - h) * 60);
    // (the twelve-hour clock: 5:25 pm, not 17:25)
    this.q('.clock').textContent = `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
    const part = hour < 5 ? 'Night' : hour < 8 ? 'Dawn' : hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : hour < 20 ? 'Evening' : 'Night';
    this.q('.daypart').textContent = this.weatherName && this.weatherName !== 'Clear' && this.weatherName !== 'Fair' ? `${part} · ${this.weatherName}` : part;
  }

  private weatherName = '';
  /** The weather's word, shown with the time of day under the minimap. */
  setWeather(name: string): void { this.weatherName = name; }

  /** The knocked-out screen; wait is the seconds left to be helped up, when there's anyone near to do it. */
  setDeath(on: boolean, wait = 0): void {
    const d = this.q('#death');
    d.classList.toggle('show', on);
    d.classList.toggle('waiting', on && wait > 0);
    if (on && wait > 0) this.q('#death .dt-wait').textContent = `Someone nearby can help you up. Waiting ${Math.ceil(wait)}s, or come round now.`;
  }

  setFps(text: string): void {
    this.q('#fps').textContent = text;
  }

  setTracker(entries: QuestEntry[]): void {
    const active = entries.filter((e) => !e.done && e.tracked !== false);
    // What kind each is, for the tracker's hierarchy: the main story, a lead to a place, or a side quest
    const kind = (e: QuestEntry) => (e.story ? 'story' : e.id.startsWith('lead:') ? 'lead' : 'side');
    const html = active.map((e) => `<div class="q ${kind(e)}${e.focus ? ' focus' : ''}" data-q="${esc(e.id)}"><h4>${esc(e.name)}</h4>${e.objectives.map((o) => `<div class="obj${o.done ? ' done' : ''}">${esc(o.text)}${o.dist !== undefined && !o.done ? `<span class="dist">${Math.round(o.dist)}m</span>` : ''}</div>`).join('')}</div>`).join('');
    const tr = this.q('#tracker');
    const fresh = this.trackerHtml !== html;
    if (fresh) { this.trackerHtml = html; tr.innerHTML = html; }
    if (!tr.dataset.wired) {
      tr.dataset.wired = '1';
      tr.addEventListener('click', (ev) => { const q = (ev.target as HTMLElement).closest<HTMLElement>('.q[data-q]'); if (q?.dataset.q) this.openJournalAt(q.dataset.q); });
    }
    tr.style.display = active.length ? 'block' : 'none';
    if (fresh) this.stackTracker();
  }
  private trackerHtml = '';

  setJournalAlert(on: boolean): void {
    this.q('.menu-btn[data-p="journal"]').classList.toggle('alert', on);
  }

  // ------------------------------------------------------------------ World-space labels
  updatePlates(list: PlateInfo[]): void {
    const seen = new Set<string>();
    for (const p of list) {
      seen.add(p.key);
      let e = this.plates.get(p.key);
      if (!e) {
        e = el('div', 'plate');
        this.platesLayer.append(e);
        this.plates.set(p.key, e);
      }
      e.className = `plate ${p.kind}${p.targeted ? ' targeted' : ''}`;
      // A trailing * marks a main-story marker, drawn in the story colour.
      const html = `${p.mark ? `<div class="mark${p.mark.endsWith('*') ? ' story' : ''}">${p.mark.replace('*', '')}</div>` : ''}<div>${p.el && p.name ? `<span class="pel" style="color:${p.el.color}" title="${p.el.name}">${p.el.glyph}</span> ` : ''}${esc(p.name)}</div>${p.sub ? `<div class="t">${esc(p.sub)}</div>` : ''}${p.hp !== undefined ? `<div class="hpb"><i style="width:${Math.max(0, p.hp * 100)}%"></i></div>` : ''}`;
      if (e.dataset.h !== html) { e.innerHTML = html; e.dataset.h = html; }
      e.style.left = p.x + 'px';
      e.style.top = p.y + 'px';
      e.style.display = 'block';
    }
    for (const [k, e] of this.plates) if (!seen.has(k)) e.style.display = 'none';
  }

  /** Recent numbers, so a quick run of hits stacks upward instead of printing over itself. */
  private recentFloats: { x: number; y: number; at: number }[] = [];

  floater(x: number, y: number, text: string, cls = '', color?: string): void {
    const f = el('div', 'floater ' + cls, esc(text));
    if (color) f.style.color = `color-mix(in srgb, ${color} 70%, #fff)`;
    const now = performance.now();
    this.recentFloats = this.recentFloats.filter((r) => now - r.at < 450);
    const crowd = cls === 'chatter' ? 0 : this.recentFloats.filter((r) => Math.abs(r.x - x) < 60 && Math.abs(r.y - y) < 60).length;
    if (cls !== 'chatter') this.recentFloats.push({ x, y, at: now });
    f.style.left = x + (Math.random() - 0.5) * 24 + (crowd % 2 ? 14 : -6) + 'px';
    f.style.top = y - crowd * 17 + 'px';
    this.floaters.append(f);
    setTimeout(() => f.remove(), cls === 'chatter' ? 3400 : cls.includes('crit') ? 1250 : 1000);
  }

  /** The red at the screen's edges when you're hit, stronger for a bigger share of your health. */
  hurt(share: number): void {
    const v = this.q('#hurt');
    v.style.setProperty('--hurt', String(Math.min(1, 0.35 + share * 3)));
    v.classList.remove('hit');
    void v.offsetWidth;
    v.classList.add('hit');
  }

  /** A slow red pulse at the edges while health is low. */
  setLowHealth(on: boolean): void {
    this.q('#hurt').classList.toggle('low', on);
  }

  private bossKey = '';
  /** The bar across the top in a big fight. */
  setBoss(b: { name: string; level: number; hp: number; max: number; enraged: boolean; stagger?: number; staggerLocked?: boolean; cast?: { label: string; k: number; breakable: boolean } | null } | null): void {
    const box = this.q('#bossbar');
    box.classList.toggle('show', !!b);
    if (!b) { this.bossKey = ''; return; }
    if (this.bossKey !== b.name) {
      this.bossKey = b.name;
      box.querySelector('.bb-name')!.textContent = b.name;
      box.querySelector('.bb-lvl')!.textContent = `Level ${b.level}`;
    }
    box.classList.toggle('enraged', b.enraged);
    const pct = Math.max(0, b.hp / b.max);
    (box.querySelector('.bb-fill') as HTMLElement).style.width = `${pct * 100}%`;
    box.querySelector('.bb-num')!.textContent = `${Math.ceil(b.hp).toLocaleString()} / ${b.max.toLocaleString()} · ${Math.ceil(pct * 100)}%`;
    const st = box.querySelector('.bb-stagger') as HTMLElement;
    st.classList.toggle('locked', !!b.staggerLocked);
    (st.firstElementChild as HTMLElement).style.width = (b.staggerLocked ? 100 : (b.stagger ?? 0) * 100) + '%';
    this.fillCast(box.querySelector('.castbar') as HTMLElement, b.cast);
  }

  // ------------------------------------------------------------------ Minimap
  /** Shows (or hides) the tracker for the event, world boss or Shardfall you're in. */
  setEvent(ev: EventPanel | null): void {
    const p = this.eventEl;
    const was = p.classList.contains('show');
    p.classList.toggle('show', !!ev);
    if (was !== !!ev) this.stackTracker();
    if (!ev) { this.eventKey = this.eventBody = ''; return; }
    const part = (c: string) => p.querySelector(c) as HTMLElement;
    const key = ev.kind + ev.title;
    if (key !== this.eventKey) {
      this.eventKey = key;
      p.dataset.kind = ev.kind;
      part('.ev-kind').textContent = ev.kind === 'event' ? 'Event' : ev.kind === 'boss' ? 'World boss' : ev.kind === 'task' ? 'Parish task' : ev.kind === 'escort' ? 'Escort' : 'Shardfall';
      part('.ev-title').textContent = ev.title;
      (p.querySelector('.ev-head img') as HTMLImageElement).src = mapIconUrl(ev.kind, 96);
    }
    const t = ev.time;
    part('.ev-time').textContent = t === undefined ? '' : `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
    p.classList.toggle('late', t !== undefined && t < 60);
    // (the rest is only written again when something in it has changed)
    const rows = ev.rows?.length ? ev.rows : [{ text: '', at: ev.progress, count: ev.count }];
    const body = JSON.stringify([ev.goal, rows.map((r) => [r.text, Math.round(r.at * 100), r.count]), Math.round((ev.share ?? -1) * 50), ev.others]);
    if (body === this.eventBody) return;
    const tall = p.offsetHeight;
    this.eventBody = body;
    part('.ev-goal').textContent = ev.goal;
    part('.ev-rows').innerHTML = rows.map((r) => `<div class="ev-row${r.keep ? ' keep' + (r.at < 0.35 ? ' low' : '') : r.at >= 1 ? ' done' : ''}">${r.text || r.count ? `<span>${esc(r.text)}<b>${esc(r.count)}</b></span>` : ''}<div class="bar ev"><i style="width:${Math.round(Math.max(0, Math.min(1, r.at)) * 100)}%"></i></div></div>`).join('');
    // Your own part in it, and the medal it would be
    const sh = ev.share, medal = sh === undefined || sh <= 0 ? '' : sh >= 0.75 ? 'Gold' : sh >= 0.4 ? 'Silver' : 'Bronze';
    part('.ev-share').innerHTML = sh === undefined ? '' : `<span>Your part${ev.others ? ` <small>${ev.others} ${ev.others === 1 ? 'other' : 'others'} here</small>` : ''}</span><div class="ev-track"><i style="width:${Math.round(Math.min(1, sh) * 100)}%"></i>${([['Bronze', 4], ['Silver', 40], ['Gold', 75]] as const).map(([m, at]) => `<img class="${m === medal ? 'on' : sh * 100 >= at && sh > 0 ? 'past' : ''}" style="left:${at}%" src="${mapIconUrl(m, 64)}" alt="${m}" title="${m}">`).join('')}</div>`;
    if (p.offsetHeight !== tall) this.stackTracker();
  }
  private eventBody = '';

  /** An event beginning, or how it ended, on a card under the top of the screen; a second one waits its turn. */
  private cardQueue: EventCard[] = [];
  private cardUp = false;
  eventCard(c: EventCard): void { this.cardQueue.push(c); if (this.cardQueue.length > 3) this.cardQueue.shift(); if (!this.cardUp) this.nextCard(); }
  private nextCard(): void {
    const c = this.cardQueue.shift(), box = this.q('#evcard');
    this.cardUp = !!c;
    if (!c) { box.innerHTML = ''; return; }
    const pay = [c.xp ? `<span><b>${c.xp.toLocaleString()}</b> XP</span>` : '', c.marks ? `<span><img src="${COIN_ICON()}" alt=""><b>${c.marks.toLocaleString()}</b></span>` : '', ...(c.items ?? []).map((i) => `<span><img src="${itemIcon(i)}" alt="">${esc(ITEMS[i]?.name ?? i)}</span>`)].filter(Boolean).join('');
    const word = c.state === 'won' ? (c.icon === 'boss' ? 'World boss down' : 'Event won') : c.state === 'lost' ? 'Event lost' : c.icon === 'boss' ? 'World boss' : c.icon === 'shard' ? 'From the sky' : 'Event nearby';
    box.innerHTML = `<div class="evc ${c.state} ${c.icon}${pay ? ' pays' : ''}"><img class="evc-ic" src="${mapIconUrl(c.icon, 192)}" alt=""><div class="evc-in"><small>${word}</small><h3>${esc(c.title)}</h3><p>${esc(c.sub)}</p>${pay ? `<div class="evc-pay">${pay}</div>` : ''}</div></div>`;
    setTimeout(() => this.nextCard(), pay ? 6200 : 4600);
  }

  /**
   * The event panel and the quest tracker share the column under the minimap: while an event is
   * showing there, the tracker goes below it. (On a phone the event panel has its own corner.)
   */
  /**
   * Lift the chat box above the action bar wherever the two would overlap (any screen size, any bar),
   * and stack what you pick up (ore, loot, quest items) just above the chat box, never over it.
   */
  private placeMenu(): void {
    const m = document.getElementById('micromenu'), want = this.root; // (a phone has it in the More sheet: TouchControls)
    if (m && want && m.parentElement !== want) want.append(m);
  }
  /** The strip's buttons are lit while their windows are open. */
  private lightMenu(): void { for (const b of this.root.querySelectorAll<HTMLElement>('.menu-btn[data-p]')) b.classList.toggle('on', this.open.has(b.dataset.p as PanelId)); }

  private fitChat(): void {
    const bar = document.getElementById('actionbar'), chat = document.getElementById('chatbox'), loot = document.getElementById('loot');
    if (loot) loot.style.bottom = '';
    if (!bar || !chat || document.body.classList.contains('touch')) return;
    chat.style.bottom = '';
    const b = bar.getBoundingClientRect(), c = chat.getBoundingClientRect();
    if (!b.width || !c.width) return;
    if (c.right > b.left - 8 && c.bottom > b.top - 8) chat.style.bottom = `${Math.ceil(window.innerHeight - b.top + 10)}px`;
    if (loot) loot.style.bottom = `${Math.ceil(window.innerHeight - chat.getBoundingClientRect().top + 8)}px`;
  }

  private stackTracker(): void {
    const tr = this.q('#tracker'), p = this.eventEl;
    tr.style.top = '';
    if (p.classList.contains('show')) {
      // Only when they share a column: their boxes overlap side to side
      const a = p.getBoundingClientRect(), b = tr.getBoundingClientRect();
      if (a.left < b.right && b.left < a.right) tr.style.top = `${Math.max(tr.offsetTop, p.offsetTop + p.offsetHeight + 8)}px`;
    }
    // Quests that would run under the carved signs at the bottom right wait till there's room (the one you're following is first)
    const qs = [...tr.querySelectorAll<HTMLElement>('.q')], signs = document.getElementById('micromenu');
    for (const q of qs) q.style.display = '';
    const touch = document.body.classList.contains('touch');
    if (touch ? window.innerHeight <= 500 : !signs) return;
    // (on a tablet or a handheld it's the thumb's arcs of skills they mustn't run under)
    const top = touch ? Math.min(...[...document.querySelectorAll('#actionbar .ab-slot:not(.locked), #touch .tb.arc')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.right > tr.getBoundingClientRect().left).map((r) => r.top), window.innerHeight) : signs!.getBoundingClientRect().top;
    tr.style.maxHeight = touch && top > 0 ? `${Math.max(60, Math.round(top - 6 - tr.getBoundingClientRect().top))}px` : ''; tr.style.overflow = touch ? 'hidden' : '';
    if (top > 0) for (const [i, q] of qs.entries()) if (i && q.getBoundingClientRect().bottom > top - 4) q.style.display = 'none';
  }

  private saveMinimap(): void {
    try { localStorage.setItem('everrealm.minimap', JSON.stringify({ zoom: this.mmZoom, rotate: this.mmRotate })); } catch { /* not kept */ }
    (this.mm.parentElement as HTMLElement).title = `Click to open the map (M) · wheel to zoom · ${Math.round(MM_SPAN / MM_ZOOM[this.mmZoom])} m across`;
  }

  /**
   * The minimap, in the manner of the big online games: round, the same chart and explored land as
   * the world map, north-up or turning with the camera, five zoom steps. Towns, found landmarks and
   * Charter Post stops have their own glyphs; people, foes and other players are dots; objectives
   * off the edge become arrows on the rim pointing the way. Drawn at twice the CSS size for crispness.
   */
  drawMinimap(px: number, pz: number, camYaw: number, playerYaw: number, markers: MapMarker[]): void {
    const c = this.mmCtx;
    const W = this.mm.width, R = W / 2;
    const k = MM_ZOOM[this.mmZoom] * (W / 176); // canvas pixels per block
    const rot = this.mmRotate ? camYaw - Math.PI : 0;
    const cos = Math.cos(rot), sin = Math.sin(rot);
    const at = (x: number, z: number): [number, number] => { const dx = (x - px) * k, dz = (z - pz) * k; return [dx * cos - dz * sin, dx * sin + dz * cos]; };
    c.save();
    c.clearRect(0, 0, W, W);
    c.beginPath(); c.arc(R, R, R, 0, Math.PI * 2); c.clip();
    const I = this.interior;
    c.fillStyle = I ? '#1e1a16' : '#b8c6c8';
    c.fillRect(0, 0, W, W);
    // Chart and explored land, turned and scaled about the player
    c.save();
    c.translate(R, R); c.rotate(rot); c.scale(k, k); c.translate(-px, -pz);
    if (I) {
      // Underground: the halls' own plan, and nothing of the land overhead
      c.imageSmoothingEnabled = false;
      c.drawImage(I.canvas, I.x0, I.z0, I.size, I.size);
    } else {
    c.imageSmoothingEnabled = true;
    const span = (W / k) * 1.5;
    // (the world is three squares: the Counties', Morrow's east of it across the sea, and Serra's south of it)
    const near = ([sx, sz]: [number, number]) => px + span / 2 > sx && px - span / 2 < sx + WSIZE && pz + span / 2 > sz && pz - span / 2 < sz + WSIZE;
    const shown = ([0, 1, 2] as SquareId[]).filter((q) => near(SQUARES[q]));
    for (const q of shown) c.drawImage(continentChart(q), SQUARES[q][0], SQUARES[q][1], WSIZE, WSIZE);
    c.fillStyle = 'rgba(236, 222, 186, 0.35)';
    c.fillRect(px - 400, pz - 400, 800, 800);
    c.imageSmoothingEnabled = k < 2.5;
    for (const q of shown) {
      const img = q === 0 ? this.ctx.mapImage : q === 1 ? this.ctx.mapImageEast : this.ctx.mapImageSouth;
      if (img) c.drawImage(img, (px - span / 2 - SQUARES[q][0]) / MAP_SCALE, (pz - span / 2 - SQUARES[q][1]) / MAP_SCALE, span / MAP_SCALE, span / MAP_SCALE, px - span / 2, pz - span / 2, span, span);
    }
    }
    c.restore();
    // Inner shadow at the rim
    const vg = c.createRadialGradient(R, R, R * 0.62, R, R, R);
    vg.addColorStop(0, 'rgba(32, 22, 13, 0)'); vg.addColorStop(1, 'rgba(32, 22, 13, 0.5)');
    c.fillStyle = vg; c.fillRect(0, 0, W, W);
    c.translate(R, R);
    const inside = R - 14;

    // Towns, found landmarks and post stops
    const found = this.ctx.save.discovered;
    for (const p of I ? [] : places()) {
      if (p.kind === 'region') continue;
      const town = MAP_TOWNS.has(p.id);
      if (!town && !found.includes(p.id)) continue;
      const [x, y] = at(p.x, p.z);
      if (Math.hypot(x, y) > inside) continue;
      c.globalAlpha = found.includes(p.id) ? 1 : 0.55;
      mapIcon(c, town ? townIcon(p.id) : placeIcon(p), x, y, town ? 34 : 27, !!this.ctx.save.flags['cleared:' + p.id]);
      c.globalAlpha = 1;
    }
    for (const p of I ? [] : POSTS) {
      if (!found.includes(p.place)) continue;
      const [x, y] = at(p.x, p.z);
      if (Math.hypot(x, y) > inside) continue;
      mapIcon(c, 'post', x, y, 26);
    }
    // Close in, the buildings' names: nearest first, and none drawn over another
    if (this.mmZoom >= 3 && !I) {
      c.font = '600 19px "Alegreya Sans", sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      const taken: [number, number, number, number][] = [];
      const near = this.mapLabels.map((L) => ({ L, p: at(L.x, L.z) })).filter((e) => Math.hypot(e.p[0], e.p[1]) < inside - 18).sort((a, b) => Math.hypot(a.p[0], a.p[1]) - Math.hypot(b.p[0], b.p[1]));
      for (const { L, p: [x, y] } of near) {
        const w = c.measureText(L.text).width / 2 + 4, ty = y - 14;
        if (Math.hypot(Math.abs(x) + w, Math.abs(ty) + 10) > R - 8) continue; // whole, inside the rim
        if (taken.some((r) => x - w < r[2] && x + w > r[0] && ty - 11 < r[3] && ty + 11 > r[1])) continue;
        taken.push([x - w, ty - 11, x + w, ty + 11]);
        c.lineWidth = 5; c.strokeStyle = 'rgba(16, 12, 8, 0.85)'; c.strokeText(L.text, x, ty);
        c.fillStyle = '#f2e4bc'; c.fillText(L.text, x, ty);
        c.fillStyle = '#f2e4bc'; c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fill();
      }
    }
    // Events, world bosses, the Shardfall: glyphs, or arrows on the rim when they're out of range
    // (on the rim only the four nearest, none over a kilometre and a half off: the big map has the rest)
    const QUIET = new Set(['bossSoon', 'task', 'taskDone', 'treasure', 'hunt', 'project']), far = new Set(markers.filter((m) => ACT_KINDS.has(m.kind) && !QUIET.has(m.kind)).map((m) => ({ m, d: Math.hypot(m.x - px, m.z - pz), p: at(m.x, m.z) })).filter((e) => Math.hypot(e.p[0], e.p[1]) > inside && e.d < 1500).sort((u, v) => u.d - v.d).slice(0, 4).map((e) => e.m));
    for (const m of markers) {
      if (!ACT_KINDS.has(m.kind)) continue;
      const [x, y] = at(m.x, m.z), d = Math.hypot(x, y);
      if (d > inside) {
        if (!far.has(m)) continue;
        rimDart(c, x / d, y / d, R - 16, ...(RIM[m.kind] ?? RIM.event));
      } else {
        // (what's happening now has a ring going out from it, so the eye finds it)
        if (m.kind === 'event' || m.kind === 'boss' || m.kind === 'shard') {
          const t = (performance.now() / 1600) % 1;
          c.strokeStyle = m.kind === 'boss' ? '#ff6a4a' : m.kind === 'shard' ? '#9fe6ff' : '#ffb04a'; c.globalAlpha = (1 - t) * 0.8; c.lineWidth = 3;
          c.beginPath(); c.arc(x, y, 13 + t * 16, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1;
        }
        mapIcon(c, m.kind, x, y, m.kind === 'taskDone' ? 22 : m.kind === 'boss' ? 38 : 32);
      }
    }
    // People, foes, other players; objectives last, pinned to the rim when out of range
    for (const m of markers) {
      if (m.kind === 'quest' || ACT_KINDS.has(m.kind)) continue;
      if (m.kind === 'giver') {
        const [gx, gy] = at(m.x, m.z);
        if (Math.hypot(gx, gy) > inside) continue;
        mapIcon(c, 'giver', gx, gy - 6, 26);
        continue;
      }
      if (m.kind === 'service') {
        const [sx2, sy2] = at(m.x, m.z);
        if (Math.hypot(sx2, sy2) > inside) continue;
        mapIcon(c, m.svc ?? 'shop', sx2, sy2, 22);
        continue;
      }
      if (m.kind === 'fair') {
        const [fx, fy] = at(m.x, m.z);
        if (Math.hypot(fx, fy) > inside) continue;
        mapIcon(c, 'fair', fx, fy, 26);
        continue;
      }
      if (m.kind === 'waymark' || m.kind === 'waymarkDim') {
        const [wx, wy] = at(m.x, m.z);
        if (Math.hypot(wx, wy) > inside) continue;
        mapIcon(c, m.kind, wx, wy, m.kind === 'waymark' ? 30 : 24);
        continue;
      }
      if (m.kind === 'gammer') {
        // Gammer: the turtle, heading her way, when she's in range
        const [tx, ty] = at(m.x, m.z);
        if (Math.hypot(tx, ty) > inside || I) continue;
        turtleGlyph(c, tx, ty, 1.5, rot - (m.yaw ?? 0));
        continue;
      }
      const [x, y] = at(m.x, m.z);
      if (Math.hypot(x, y) > inside || m.kind === 'storm') continue;
      const [hi, lo] = m.kind === 'ally' ? ['#c4ffa4', '#4a9a2a'] : m.kind === 'other' ? ['#c0e8ff', '#2f86c0'] : m.kind === 'npc' ? ['#fff8dc', '#c8aa6a'] : m.kind === 'elite' ? ['#ffe08a', '#d87a10'] : m.kind === 'enemy' ? ['#ff9a84', '#c42a1a'] : ['#ffffff', '#b8b8b8'];
      bead(c, x, y, m.kind === 'elite' ? 7.5 : m.kind === 'npc' ? 4.2 : 5.4, hi, lo);
      if (m.kind === 'elite') { c.strokeStyle = '#ffb020'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 12.5, 0, Math.PI * 2); c.stroke(); }
    }
    for (const m of markers) {
      if (m.kind !== 'quest') continue;
      let [x, y] = at(m.x, m.z);
      const d = Math.hypot(x, y);
      if (d > inside) {
        // A dart on the rim, pointing the way
        rimDart(c, x / d, y / d, R - 16, ...RIM.quest, m.focus ? 1.25 : 1);
        continue;
      }
      mapIcon(c, m.focus ? 'questfocus' : 'quest', x, y, m.focus ? 42 : 34);
    }
    if (this.pin) {
      const [x, y] = at(this.pin.x, this.pin.z);
      const d = Math.hypot(x, y);
      if (d > inside) rimDart(c, x / d, y / d, R - 16, ...RIM.pin); else mapIcon(c, 'pin', x, y - 12, 32);
    }
    // View cone (what the camera sees) and the player's arrow. The camera looks along -sin/-cos of
    // its yaw while the player faces along +sin/+cos of theirs, so the cone takes no half turn.
    const look = rot - camYaw;
    c.save(); c.rotate(look);
    const cone = c.createRadialGradient(0, 0, 0, 0, 0, 110);
    cone.addColorStop(0, 'rgba(255, 244, 210, 0.42)'); cone.addColorStop(1, 'rgba(255, 244, 210, 0)');
    c.fillStyle = cone;
    c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 110, -Math.PI / 2 - 0.62, -Math.PI / 2 + 0.62); c.closePath(); c.fill();
    c.restore();
    c.save(); c.rotate(rot - playerYaw + Math.PI);
    youDart(c);
    c.restore();
    // Compass points on the rim (north in gold); they ride round when the map turns
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [lt, a] of [['N', 0], ['E', Math.PI / 2], ['S', Math.PI], ['W', -Math.PI / 2]] as const) {
      const ang = a + rot, cx = Math.sin(ang) * (R - 13), cy = -Math.cos(ang) * (R - 13);
      c.fillStyle = 'rgba(33, 22, 13, 0.85)';
      c.beginPath(); c.arc(cx, cy, 11, 0, Math.PI * 2); c.fill();
      c.font = '700 17px "Alegreya Sans SC", sans-serif';
      c.fillStyle = lt === 'N' ? '#f3d58a' : '#e8e0c8';
      c.fillText(lt, cx, cy + 1);
    }
    c.restore();
  }

  // ------------------------------------------------------------------ Panels
  isOpen(p: PanelId): boolean { return this.open.has(p); }
  anyOpen(): boolean { return this.open.size > 0; }

  toggle(p: PanelId): void {
    if (this.open.has(p)) this.close(p);
    else this.show(p);
  }

  show(p: PanelId): void {
    if (p === 'craft' || p === 'shop' || p === 'travel' || p === 'exchange' || p === 'finder' || p === 'project' || p === 'expedition') { this.close('journal'); this.close('map'); this.close('settings'); }
    if (p === 'map' || p === 'journal' || p === 'settings' || p === 'talents') for (const o of ['craft', 'shop', 'travel', 'exchange', 'finder', 'map', 'journal', 'settings', 'talents', 'inv', 'skills'] as PanelId[]) if (o !== p) this.close(o);
    if (p === 'shop') this.counter?.open();
    this.open.add(p);
    this.ctx.panelShown?.(p);
    this.panelEl(p).classList.add('show'); this.lightMenu();
    this.layoutBeside();
    this.ctx.sfx(p === 'journal' || p === 'map' || p === 'read' || p === 'mail' ? 'page' : 'open');
    // (the map opens on you, or on where Show on map asked for: set before the first draw)
    if (p === 'map') this.mapView.fresh = true;
    this.refresh(p);
    if (p === 'journal') this.setJournalAlert(false);
  }

  close(p: PanelId): void {
    if (!this.open.has(p)) return;
    this.open.delete(p); if (p === 'read') this.reader?.close();
    this.panelEl(p).classList.remove('show'); this.lightMenu();
    this.hideTooltip();
    this.ctx.sfx('close');
    this.layoutBeside();
  }

  /**
   * The pack beside a trader, a bench or the Exchange: just the bag, narrower, on the right, and the
   * other window to its left, so neither covers the other (the full pack, you and your gear and the
   * bag, is too wide to sit beside anything).
   */
  private layoutBeside(): void {
    const beside = this.open.has('inv') && (['shop', 'craft', 'exchange', 'trade'] as PanelId[]).some((p) => this.open.has(p));
    document.getElementById('ui')?.classList.toggle('pack-beside', beside);
  }

  /** Put down a book that's open over something else (the library), and leave the something else as it was. */
  closeBook(): boolean { if (!this.reading() || this.open.size < 2) return false; this.close('read'); return true; }

  closeAll(): boolean {
    const had = this.open.size > 0;
    for (const p of [...this.open]) this.close(p);
    return had;
  }

  private panelEl(p: PanelId): HTMLElement {
    return this.q(`#${p === 'inv' ? 'inv' : p}-panel`);
  }

  refresh(p?: PanelId): void {
    if (this.padOn) this.setPadMode(true); // (anything redrawn on the bar keeps the pad's buttons)
    const list = p ? [p] : [...this.open];
    for (const id of list) {
      if (!this.open.has(id)) continue;
      switch (id) {
        case 'inv': this.renderInventory(); break;
        case 'skills': this.renderSkills(); break;
        case 'talents': this.renderTalents(); break;
        case 'journal': this.renderJournal(); break;
        case 'craft': this.renderCraft(); break;
        case 'shop': this.renderShop(); break;
        case 'travel': this.renderTravel(); break;
        case 'trade': this.renderTrade(); break;
        case 'guild': this.renderGuild(); break;
        case 'exchange': this.renderExchange(); break;
        case 'mail': this.renderMail(); break;
        case 'finder': this.renderFinder(); break;
        case 'project': this.renderProject(); break;
        case 'expedition': renderExpedition(this.q('#expedition-panel .body'), this.q('#expedition-panel .footer'), this.ctx.expedition(), (id) => this.ctx.faceOf(id), (n) => this.ctx.sfx(n === 'error' ? 'close' : n), (id, crew, sup) => this.ctx.expeditionGo(id, crew, sup)); break;
        case 'music': this.renderMusic(); break;
        case 'map': this.renderMap(); break;
        case 'settings': this.renderSettings(); break;
      }
    }
  }

  /**
   * The armoury: every regional set, which pieces this character has found (they're remembered
   * after they're sold or dropped), and what each set does when its pair is worn.
   */
  /** Dye your armour: pick a worn slot's main colour or trim, then a dye. */
  private dyePick: { slot: DyeSlot; channel: DyeChannel } = { slot: 'chest', channel: 'main' };
  private dyeOpen = false;
  /** Outfits: put a costume on or take it off, change hats, and five saved outfits to change into at a click (ESO's). */
  private outfitOpen = false;
  private outfitBox(): HTMLElement {
    const box = el('details', 'armoury outfits') as HTMLDetailsElement;
    box.open = this.outfitOpen;
    box.addEventListener('toggle', () => { this.outfitOpen = box.open; });
    const w = this.ctx.wardrobe();
    const tabName = w.tab !== null ? w.outfits[w.tab]?.name ?? null : null;
    const showing = w.costume ? esc(w.costumes.find((c) => c.id === w.costume)?.name ?? 'a costume') : w.gearShown ? 'your gear' : tabName ? esc(tabName) : 'your outfit';
    box.append(el('summary', '', `Outfits · ${showing}`));
    // The five outfits, as tabs: one to wear, an empty one to keep this look in
    const tabs = el('div', 'of-tabs');
    w.outfits.forEach((o, i) => {
      const b = el('button', 'of-tab' + (w.tab === i ? ' on' : '') + (o ? '' : ' empty'), o ? esc(o.name) : `+ Outfit ${i + 1}`) as HTMLButtonElement;
      b.title = o ? (w.tab === i ? 'Wearing it. Changes here are kept in it.' : `Wear ${o.name}`) : 'Keep the look you have on as a new outfit';
      b.addEventListener('click', () => { if (o) { if (w.tab !== i) this.ctx.wearOutfit(i); } else this.ctx.saveOutfit(i); this.refresh('inv'); });
      tabs.append(b);
    });
    box.append(tabs);
    const sw = el('div', 'of-switches');
    const gear = el('button', 'of-switch' + (w.gearShown ? ' on' : ''), w.gearShown ? 'Showing your gear' : 'Showing your outfit') as HTMLButtonElement;
    gear.title = 'Switch between the outfit and the gear you really wear. The outfit is kept either way.';
    gear.addEventListener('click', () => this.ctx.toggleOutfitShown());
    const match = el('button', 'of-switch' + (w.matchChest ? ' on' : ''), `${w.matchChest ? '■' : '□'} Match chest colours`) as HTMLButtonElement;
    match.title = 'Every piece takes the chest’s colours: its dyes, or the chest piece’s own.';
    match.addEventListener('click', () => this.ctx.toggleMatchChest());
    sw.append(gear, match);
    box.append(sw);
    const chips = (label: string, items: { id: string; name: string }[], cur: string, act: (id: string) => void) => {
      const row = el('div', 'of-row');
      row.append(el('span', 'k', label));
      const list = el('div', 'chips');
      for (const it of items) {
        const b = el('button', 'chip' + (it.id === cur ? ' sel' : ''), esc(it.name)) as HTMLButtonElement;
        b.addEventListener('click', () => { act(it.id); this.ctx.sfx('click'); this.refresh('inv'); });
        list.append(b);
      }
      row.append(list);
      return row;
    };
    if (w.costumes.length) box.append(chips('Costume', [{ id: '', name: 'None' }, ...w.costumes], w.costume ?? '', (id) => this.ctx.wearCostume(id || null)));
    else box.append(el('p', 'of-none', 'No costumes yet: the festival stalls, the store, the puzzles and the road all have them.'));
    box.append(chips('Hat', w.hats, w.hat, (id) => this.ctx.wearHat(id)));
    box.append(chips('Hair', hairChoices(w.race).map(([name, i]) => ({ id: String(i), name })), String(w.hairStyle), (id) => this.ctx.restyleHair(Number(id))));
    box.append(this.looksPart(w));
    return box;
  }

  /**
   * The outfit's slots (data/looks.ts): each one a look from the collection over what you wear, or left empty to show
   * the gear itself. One slot open at a time, as the dyes are.
   */
  private lookPick: OutfitSlot | 'cloak' | null = null;
  private looksPart(w: ReturnType<UiCtx['wardrobe']>): HTMLElement {
    const part = el('div', 'of-looks' + (w.gearShown ? ' off' : ''));
    part.append(el('div', 'of-lh', `<span class="k">Outfit</span><small>${w.gearShown ? 'Your gear is showing. Switch back to see the outfit.' : 'Show any piece you’ve found over what you wear. Only the look changes; your gear keeps its stats.'}</small>`));
    const rows = el('div', 'of-lrows');
    const names: Record<OutfitSlot, string> = { ...SLOT_NAMES, weapon: 'Weapon' };
    const row = (key: OutfitSlot | 'cloak', label: string, what: string) => {
      const b = el('button', 'of-lrow' + (this.lookPick === key ? ' on' : '')) as HTMLButtonElement;
      b.innerHTML = `<span class="dy-slot">${esc(label)}</span><span class="of-lwhat">${what}</span>`;
      b.addEventListener('click', () => { this.ctx.sfx('click'); this.lookPick = this.lookPick === key ? null : key; this.refresh('inv'); });
      rows.append(b);
    };
    for (const L of w.looks) {
      const shown = L.pick ? L.options.find((o) => o.id === L.pick)?.name ?? '' : '';
      const gear = L.worn ? esc(L.worn) : 'nothing worn';
      const what = L.hidden ? `<i>hidden</i> · ${gear}` : shown ? `<b>${esc(shown)}</b>${L.worn ? ` over ${esc(L.worn)}` : ''}` : `<i>empty:</i> ${gear}`;
      row(L.slot, names[L.slot], what);
    }
    const c = w.cloak, cName = c.design ? c.designs.find((d) => d.id === c.design)?.name ?? 'Cloak' : 'Plain cloak';
    row('cloak', 'Cloak', !c.has ? '<i>none</i>' : c.hidden ? `<i>hidden</i> · ${esc(cName)}` : esc(cName));
    part.append(rows);
    const pick = this.lookPick;
    if (pick) {
      const list = el('div', 'chips of-lpick');
      const chip = (label: string, on: boolean, act: () => void, title = '') => {
        const b = el('button', 'chip' + (on ? ' sel' : ''), esc(label)) as HTMLButtonElement;
        if (title) b.title = title;
        b.addEventListener('click', () => { act(); this.refresh('inv'); });
        list.append(b);
      };
      let hint = '';
      if (pick === 'cloak') {
        chip('Hidden', c.has && c.hidden, () => this.ctx.showCloak('hide'));
        chip('Plain', c.has && !c.hidden && !c.design, () => this.ctx.showCloak('plain'));
        for (const d of c.designs) chip(d.name, !c.hidden && c.design === d.id, () => this.ctx.showCloak(d.id));
        hint = c.designs.length ? 'Cloak designs you have.' : 'Cloak designs come from the Charter Market’s tailor, feats, the group dungeons and a region’s highest standing.';
      } else {
        const L = w.looks.find((x) => x.slot === pick)!;
        chip('Empty', !L.pick && !L.hidden, () => this.ctx.showLook(pick, null), 'Show what you wear here.');
        if (pick === 'head' || pick === 'hands') chip('Hidden', L.hidden, () => this.ctx.showLook(pick, 'hide'), 'Not drawn. It still guards you.');
        for (const o of L.options) chip(o.name, !L.hidden && L.pick === o.id, () => this.ctx.showLook(pick, o.id));
        hint = pick === 'weapon'
          ? (L.worn ? `${L.options.length} weapons of this kind collected. A weapon's look goes over one of the same kind.` : 'Hold a weapon first: its look goes over one of the same kind.')
          : `${L.options.length} looks collected for the ${names[pick].toLowerCase()}. Every piece you pick up or wear adds its look, for good.`;
      }
      part.append(list, el('div', 'dy-hint', esc(hint)));
    }
    return part;
  }

  private dyeBox(): HTMLElement {
    const box = el('details', 'armoury dyes') as HTMLDetailsElement;
    box.open = this.dyeOpen;
    box.addEventListener('toggle', () => { this.dyeOpen = box.open; });
    box.append(el('summary', '', `Dye your armour · ${DYE_COST} marks a colour`));
    const eq = this.ctx.save.equip, dyes = this.ctx.gearDyes(), pal = this.ctx.dyePalette();
    const names: Record<DyeSlot, string> = { head: 'Head', shoulders: 'Shoulders', chest: 'Chest', legs: 'Legs', hands: 'Hands', feet: 'Feet' };
    const nameOf = (hex?: string) => (hex ? pal.find((d) => d.hex === hex)?.name ?? hex : 'its own');
    const rows = el('div', 'dy-rows');
    for (const slot of DYE_SLOTS) {
      const worn = eq[slot];
      const row = el('div', 'dy-row' + (worn ? '' : ' none'));
      row.append(el('span', 'dy-slot', names[slot]));
      for (const ch of ['main', 'trim'] as const) {
        const hex = dyes[slot][ch];
        const b = el('button', 'dy-chan' + (this.dyePick.slot === slot && this.dyePick.channel === ch ? ' on' : '')) as HTMLButtonElement;
        b.innerHTML = `<i style="background:${hex ?? 'transparent'}"${hex ? '' : ' class="own"'}></i>${ch === 'main' ? 'Main' : 'Trim'}`;
        b.title = `${names[slot]} ${ch === 'main' ? 'main colour' : 'trim'}: ${nameOf(hex)}`;
        b.addEventListener('click', () => { this.ctx.sfx('click'); this.dyePick = { slot, channel: ch }; this.refresh(); });
        row.append(b);
      }
      row.append(el('span', 'dy-what', worn ? ITEMS[worn]?.name ?? '' : 'nothing worn'));
      rows.append(row);
    }
    box.append(rows);
    const { slot, channel } = this.dyePick;
    box.append(el('div', 'dy-hint', `${names[slot]}, ${channel === 'main' ? 'main colour' : 'trim'}: ${esc(nameOf(dyes[slot][channel]))}. Pick a dye.`));
    const sw = el('div', 'dy-pal');
    const wash = el('button', 'dy-sw wash', '×') as HTMLButtonElement;
    wash.title = 'Wash it out (free)';
    wash.addEventListener('click', () => this.ctx.dyeGear(slot, channel, null));
    sw.append(wash);
    for (const d of pal) {
      const b = el('button', 'dy-sw' + (dyes[slot][channel] === d.hex ? ' on' : '')) as HTMLButtonElement;
      b.style.background = d.hex;
      b.title = d.name;
      b.addEventListener('click', () => this.ctx.dyeGear(slot, channel, d.hex));
      sw.append(b);
    }
    box.append(sw);
    box.append(el('div', 'dy-note', 'The colour stays with the slot, so a new piece comes in it too. Festival and rare dyes join the list once you find them.'));
    return box;
  }

  private armoury(): HTMLElement {
    const save = this.ctx.save;
    // (a rolled piece counts as the piece it was rolled from)
    const owned = new Set([save.equip.weapon, save.equip.head, save.equip.shoulders, save.equip.chest, save.equip.legs, save.equip.hands, save.equip.feet, ...save.inv.map((s) => s?.id)].map((x) => x && baseOf(x)));
    const found = (id: string) => owned.has(id) || !!save.flags['found:' + id];
    const pieces = Object.values(ITEMS).filter((d) => d.set);
    const box = el('details', 'armoury');
    const n = pieces.filter((d) => found(d.id)).length;
    box.append(el('summary', '', `Armoury · ${n} of ${pieces.length} found`));
    const active = activeSet(save.equip);
    for (const [id, S] of Object.entries(GEAR_SETS)) {
      const mine = pieces.filter((d) => d.set === id);
      const row = el('div', 'set' + (id === active ? ' on' : ''));
      const names = mine.map((d) => found(d.id) ? `<span class="got">${esc(d.name)}</span>` : '<span class="miss">?</span>').join(' · ');
      row.innerHTML = `<div class="nm">${esc(S.name)} <span class="where">${esc(S.where)}</span></div><div class="pc">${names}</div><div class="bn">${esc(S.bonus)}</div>`;
      box.append(row);
    }
    // The trophy sets (data/trophies.ts): a helm and shoulders each
    box.append(el('div', 'set-h', 'Trophies'));
    const worn = trophiesWorn(save.equip.head ? ITEMS[save.equip.head] : undefined, save.equip.shoulders ? ITEMS[save.equip.shoulders] : undefined);
    for (const t of TROPHY_IDS) {
      const S = TROPHY_SETS[t], mine = [`trophy_${t}_helm`, `trophy_${t}_shoulders`];
      const row = el('div', 'set trophy' + ((worn.get(t) ?? 0) >= 2 ? ' on' : ''));
      const names = mine.map((id) => found(id) ? `<span class="got">${esc(ITEMS[id].name)}</span>` : '<span class="miss">?</span>').join(' · ');
      row.innerHTML = `<div class="nm">${esc(S.name)} <span class="where">${esc(S.where)}</span></div><div class="pc">${names}</div><div class="bn">One: ${esc(S.one.text)}<br>Both: ${esc(S.two)}</div>`;
      box.append(row);
    }
    return box;
  }

  /** For a piece in the pack: what you wear in the same place, its line, and whether this one is better. */
  private compareWith(id: string): string {
    const d = ITEMS[id], eq = this.ctx.save.equip;
    if (!d || d.unid) return '';
    const worn = d.weapon ? [eq.weapon] : d.armor ? [eq[d.armor.slot]] : d.jewel ? (d.jewel.slot === 'ring' ? [eq.ring1, eq.ring2] : [eq[d.jewel.slot]]) : [];
    if (!worn.length || worn.includes(id)) return '';
    const on = worn.filter((w): w is string => !!w).map((w) => ITEMS[w]).filter(Boolean);
    if (!on.length) return '<div class="cmp"><span class="cmp-h">Nothing worn there</span></div>';
    const score = (x: typeof d) => (x.jewel ? (x.jewel.vigor ?? 0) / 10 + (x.jewel.crit ?? 0) / 0.01 + (x.jewel.wind ?? 0) / 0.02 + (x.jewel.haste ?? 0) / 0.01 : gearPoints(x));
    return on.map((w) => {
      const diff = score(d) - score(w), word = Math.abs(diff) < 0.5 ? '<i class="cmp-same">about the same</i>' : diff > 0 ? '<i class="cmp-up">▲ better</i>' : '<i class="cmp-down">▼ worse</i>';
      return `<div class="cmp"><span class="cmp-h">Worn now ${word}</span><b style="color:${RARITY_COLOR[w.rarity]}">${esc(w.name)}</b>${w.stats ? `<span class="cmp-s">${esc(w.stats)}</span>` : ''}</div>`;
    }).join('');
  }

  private tooltipFor(id: string, extra = ''): string {
    const d = ITEMS[id];
    // an enchanted piece says what's in it; a glyph says what it does and how to use it
    if (d?.enchant && ENCHANTS[d.enchant.id]) extra = `<b class="en-tip">Enchanted: ${esc(ENCHANTS[d.enchant.id].word)} (${['minor', 'full', 'greater'][d.enchant.tier - 1]})</b><br>${esc(ENCHANTS[d.enchant.id].text(d.enchant.tier))}` + (extra ? '<br>' + extra : '');
    else if (d?.glyph && ENCHANTS[d.glyph.id]) extra = `<b class="en-tip">${esc(ENCHANTS[d.glyph.id].text(d.glyph.tier))}</b><br>Use it to choose a ${ENCHANTS[d.glyph.id].kind === 'weapon' ? 'weapon' : 'piece of armour'} you wear to set it in.` + (extra ? '<br>' + extra : '');
    if (d.set) {
      // Which set it belongs to, how much of it is worn, and what the pair does
      const S = GEAR_SETS[d.set], eq = this.ctx.save.equip;
      const worn = [eq.weapon, eq.head, eq.chest, eq.legs, eq.hands, eq.feet].filter((x) => x && ITEMS[x]?.set === d.set).length;
      extra = `<b>${esc(S.name)}</b> set (${worn}/2 worn): ${esc(S.bonus)}` + (extra ? '<br>' + extra : '');
    }
    if (d.trophy) {
      // A trophy set (data/trophies.ts): how much of it is worn, what one piece gives and what both do
      const S = TROPHY_SETS[d.trophy as TrophyId], eq = this.ctx.save.equip;
      const n = trophiesWorn(eq.head ? ITEMS[eq.head] : undefined, eq.shoulders ? ITEMS[eq.shoulders] : undefined).get(S.id) ?? 0;
      extra = `<b>${esc(S.name)}</b> trophy (${n}/2 worn)<br><span class="${n >= 1 ? 'tr-on' : 'tr-off'}">One piece: ${esc(S.one.text)}</span><br><span class="${n >= 2 ? 'tr-on' : 'tr-off'}">Both: ${esc(S.two)}</span><br><i>${esc(S.where)}</i>` + (extra ? '<br>' + extra : '');
    }
    const kindName: Record<string, string> = { material: 'Material', tool: 'Tool', weapon: 'Weapon', armor: d.jewel ? 'Jewellery' : 'Armour', food: 'Food', quest: 'Quest item', collectible: 'Collectible', trophy: 'Trophy' };
    // Rolled gear says its quality; a named piece says what it does, its number, and where it comes from
    const grade = d.named ? 'Named' : d.quality !== undefined ? QUALITY[d.quality].word : d.rarity !== 'common' ? d.rarity[0].toUpperCase() + d.rarity.slice(1) : '';
    let named = '';
    if (d.named) {
      const first = d.serial ? this.ctx.save.flags['u:' + id] : undefined;
      named = `<div class="named"><b>${esc(d.named.text)}</b><span>${d.serial ? `No. ${d.serial} of the ${d.named.cap} in the realm` : `The realm holds ${d.named.cap}`}${first ? ` · first found by ${esc(String(first))}` : ''}</span><span>From ${esc(d.named.where)}</span></div>`;
    }
    // A piece to wear says its level, in red while you're under it (data/gear.ts levels)
    const wearable = !d.stack && !!(d.weapon || (d.armor && !d.jewel));
    const mine = levelForXp(this.ctx.save.xp.melee ?? 0, 'melee'), need = d.ilvl ?? 1;
    const lvl = wearable ? ` · <span class="${need > mine ? 'lv-no' : 'lv-ok'}">Level ${need}</span>` : '';
    return `<h5 style="color:${RARITY_COLOR[d.rarity]}">${esc(d.name)}</h5><div class="kind">${kindName[d.kind]}${grade ? ' · ' + grade : ''}${lvl}</div>${wearable && need > mine ? `<div class="lv-need">Requires level ${need}</div>` : ''}${(() => { const b = this.ctx.bindOf?.(id); return b ? `<div class="bind">${b === 'bound' ? 'Bound to you' : b === 'pickup' ? 'Binds when picked up' : 'Binds when worn'}</div>` : ''; })()}<div class="desc">${esc(d.desc)}</div>${d.stats ? `<div class="stats">${esc(d.stats.replace(/^Level \d+\. /, ''))}</div>` : ''}${d.maker ? `<div class="made">${esc(d.maker)} made this</div>` : ''}${named}<div class="val">Worth about ${d.value} marks</div>${extra ? `<div class="hint">${extra}</div>` : ''}`;
  }

  showTooltip(html: string, x: number, y: number): void {
    const t = this.q('#tooltip');
    t.innerHTML = padWords(html);
    t.classList.add('show');
    const w = 280;
    t.style.left = Math.min(window.innerWidth - w - 10, x + 16) + 'px';
    t.style.top = Math.max(10, Math.min(window.innerHeight - t.offsetHeight - 10, y - 20)) + 'px';
  }

  hideTooltip(): void {
    this.q('#tooltip').classList.remove('show');
  }

  private slotEl(id: string | null, n: number, idx: number, hint: string): HTMLElement {
    const s = el('div', 'slot');
    if (id && !ITEMS[id]) {
      // something the game no longer knows (an old save's): shown, not fatal to the window
      s.classList.add('r-common', 'unknown');
      s.innerHTML = `<span class="n">?</span>`;
      s.title = `Something the game doesn't know any more (${id}). Shift-click to drop it.`;
      return s;
    }
    if (id) {
      const d = ITEMS[id];
      s.classList.add('r-' + d.rarity);
      s.innerHTML = `<img src="${itemIcon(id)}" alt="${esc(d.name)}">${n > 1 ? `<span class="n">${n}</span>` : ''}`;
      s.addEventListener('mousemove', (e) => this.showTooltip(this.tooltipFor(id, hint) + (idx >= 0 ? this.compareWith(id) : ''), e.clientX, e.clientY));
      s.addEventListener('mouseleave', () => this.hideTooltip());
    }
    s.dataset.i = String(idx);
    return s;
  }

  /**
   * The pack window. If any part of it fails to draw (something in a save it doesn't expect), the rest still draws,
   * the window still closes and you can still move, and the fault is said in chat so it can be put right (owner
   * 2026-11-13: "my bag broke ... when I back out I can't move or anything and have to refresh").
   */
  private renderInventory(): void {
    try { this.renderInventoryAll(); }
    catch (e) {
      console.error('pack window', e);
      this.packFault(e);
      // the pack alone, plainly, so what you carry can still be used
      try {
        const body = this.q('#inv-panel .body');
        body.innerHTML = '';
        const grid = el('div', 'inv-grid');
        this.ctx.save.inv.forEach((st, i) => { try { grid.append(this.slotEl(st?.id ?? null, st?.n ?? 0, i, st ? 'Shift-click to drop' : '')); } catch { grid.append(el('div', 'slot')); } });
        body.append(grid);
      } catch { /* the window stays empty, but closes */ }
    }
  }
  private packFaultSaid = '';
  /** Say in chat what went wrong drawing the pack window (once per fault). */
  private packFault(e: unknown): void {
    const msg = e instanceof Error ? `${e.message} (${(e.stack ?? '').split(String.fromCharCode(10))[1]?.trim() ?? ''})` : String(e);
    if (msg === this.packFaultSaid) return;
    this.packFaultSaid = msg;
    this.system(`The pack window couldn't draw part of itself: ${msg}. Please send this line to the game's maker.`);
  }
  /** One part of the pack window, kept apart: if it fails, the rest still draws. */
  private packPart(make: () => HTMLElement): HTMLElement {
    try { return make(); } catch (e) { console.error('pack window part', e); this.packFault(e); return el('div', ''); }
  }
  private renderInventoryAll(): void {
    const body = this.q('#inv-panel .body');
    const save = this.ctx.save;
    body.innerHTML = '';
    const eq = el('div', 'equip-row');
    // Like an MMO's character panel: armour down the left, you in the middle, the rest on the right
    const doll = el('div', 'paperdoll');
    const column = (list: readonly ('weapon' | 'offhand' | 'head' | 'shoulders' | 'chest' | 'legs' | 'hands' | 'feet')[]) => {
      const col = el('div', 'col');
      for (const slot of list) {
        const id = save.equip[slot] ?? null;
        const wrap = el('div', 'eq');
        const s = this.slotEl(id, 1, -1, 'Click to unequip');
        if (id) s.addEventListener('click', () => { this.ctx.unequip(slot); this.hideTooltip(); });
        else s.dataset.ghost = slot; // (an empty slot shows the outline of what goes in it)
        wrap.append(s, el('span', '', slot === 'weapon' ? 'Weapon' : slot === 'offhand' ? 'Off hand' : SLOT_NAMES[slot]));
        if (slot === 'offhand' && !id) s.title = 'Off hand: a shield, beside a one-handed weapon';
        col.append(wrap);
      }
      return col;
    };
    const canvas = document.createElement('canvas');
    canvas.className = 'doll';
    canvas.title = 'Drag to turn';
    let dragX: number | null = null;
    canvas.addEventListener('pointerdown', (e) => { dragX = e.clientX; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', (e) => { if (dragX === null) return; this.dollYaw += (e.clientX - dragX) * 0.012; dragX = e.clientX; });
    canvas.addEventListener('pointerup', () => { dragX = null; });
    this.dollCanvas = canvas;
    const right = column(['weapon', 'offhand', 'hands', 'feet']);
    {
      // The Light slot: a torch in your free hand, or a lantern at your belt (L lights it or puts it away)
      const id = this.ctx.lightWorn();
      const wrap = el('div', 'eq');
      const s = this.slotEl(id, 1, -1, 'Click to put it in your pack · L lights it or puts it away');
      if (id) s.addEventListener('click', () => { this.ctx.setLight(null); this.hideTooltip(); });
      else { s.dataset.ghost = 'light'; s.title = 'Light: click a torch or belt lantern in your pack'; }
      wrap.append(s, el('span', '', 'Light'));
      right.append(wrap);
    }
    doll.append(column(['head', 'shoulders', 'chest', 'legs']), canvas, right);
    eq.append(doll);
    const jw = el('div', 'jewel-row');
    for (const [slot, name] of [['neck', 'Neck'], ['ear', 'Ear'], ['ring1', 'Ring'], ['ring2', 'Ring']] as const) {
      const id = save.equip[slot] ?? null;
      const wrap = el('div', 'eq');
      const s = this.slotEl(id, 1, -1, 'Click to take off');
      if (id) s.addEventListener('click', () => { this.ctx.unequip(slot); this.hideTooltip(); });
      else s.dataset.ghost = slot === 'ring1' || slot === 'ring2' ? 'ring' : slot;
      wrap.append(s, el('span', '', name));
      jw.append(wrap);
    }
    eq.append(jw);
    // Gear is horizontal: show the weapon's style, the armour's weights and the set in force, not a bigger number
    const style = (id: string | null) => (id && ITEMS[id] ? (ITEMS[id].stats ?? (ITEMS[id].named ? 'Named' : '')).split('.')[0] : 'None');
    const stats = this.packPart(() => {
      const a = this.ctx.armourSummary();
      const pk = this.ctx.packInfo();
      const stats = el('div', 'stats', `Weapon <b>${esc(style(save.equip.weapon))}</b><br>Armour <b>defence ${a.defense}, ${Math.round((a.defense / (a.defense + 40)) * 100)}% off each blow</b><br>Weights <b>${esc(a.weights)}</b><br>${a.set ? `Set <b>${esc(GEAR_SETS[a.set].name)}</b>: ${esc(GEAR_SETS[a.set].bonus)}<br>` : ''}${a.trophy ? `Trophy <b>${esc(TROPHY_SETS[a.trophy as TrophyId].name)}</b>: ${esc(TROPHY_SETS[a.trophy as TrophyId].two)}<br>` : ''}${pk ? `Pack <b>${esc(pk.name)}</b> (+${pk.slots}) <button class="link" data-hidepack>${pk.hidden ? 'Show it' : 'Hide it'}</button>` : 'Pack <b>none</b>'}<br>Horsemanship <b>${this.ctx.ridingInfo().rank}</b>${this.ctx.ridingInfo().next !== null ? ` (${(this.ctx.ridingInfo().next! / 1000).toFixed(1)} km to the next)` : ' (the top)'}<br>Look <b>${save.flags.outfitOff ? 'your gear' : 'your outfit'}</b> <button class="link" data-outfit>${save.flags.outfitOff ? 'Show outfit' : 'Show gear'}</button>${save.equip.head || save.equip.hands ? `<br>Shown ${save.equip.head ? `<button class="link" data-showgear="head">${this.ctx.gearShown().head ? 'Hide helm' : 'Show helm'}</button>` : ''} ${save.equip.hands ? `<button class="link" data-showgear="hands">${this.ctx.gearShown().hands ? 'Hide gloves' : 'Show gloves'}</button>` : ''}` : ''}`);
      // (a sheet of label and value, one row each, rather than lines of text)
      stats.innerHTML = stats.innerHTML.split('<br>').map((ln) => `<div class="st-row">${ln.replace(/^([^<]+?)s*(?=<)/, '<span class="k">$1</span>')}</div>`).join('');
      stats.querySelector('[data-hidepack]')?.addEventListener('click', () => { this.ctx.sfx('click'); this.ctx.togglePack(); });
      stats.querySelector('[data-outfit]')?.addEventListener('click', () => { this.ctx.toggleOutfitShown(); });
      stats.querySelectorAll<HTMLElement>('[data-showgear]').forEach((b) => b.addEventListener('click', () => { this.ctx.sfx('click'); this.ctx.toggleGearShown(b.dataset.showgear as 'head' | 'hands'); }));
        return stats;
    });
    eq.append(stats);
    // Two columns: you and what you wear on the left, the pack on the right, always in view
    const layout = el('div', 'inv-layout'), charCol = el('div', 'inv-char'), bagCol = el('div', 'inv-bag');
    charCol.append(eq, this.packPart(() => this.outfitBox()), this.packPart(() => this.armoury()), this.packPart(() => this.dyeBox()));
    layout.append(charCol, bagCol);
    body.append(layout);
    // The pack's own bar: what kind of thing to show, a search, and sorting
    const used = save.inv.filter(Boolean).length;
    const kinds: [BagFilter, string][] = [['all', 'All'], ['gear', 'Gear'], ['food', 'Food'], ['mat', 'Materials'], ['tool', 'Tools'], ['other', 'Other']];
    const bar = el('div', 'bag-bar');
    bar.innerHTML = `<div class="bag-tabs">${kinds.map(([k, n]) => `<button class="bag-tab${this.bagFilter === k ? ' sel' : ''}" data-bf="${k}">${n}</button>`).join('')}</div>
      <div class="bag-tools"><input class="bag-search" type="search" placeholder="Search the pack" value="${esc(this.bagSearch)}" aria-label="Search the pack"><button class="btn ghost sm" data-bestgear title="Put on the best weapon, armour and jewellery you carry">Equip best</button><button class="btn ghost sm" data-bankmats title="Send every crafting material to your bank from here. Locked ones stay, and so does anything a quest wants">Bank materials</button><button class="btn ghost sm" data-sortpack title="Sort the pack by kind and worth">Sort</button></div>`;
    bar.querySelectorAll<HTMLElement>('[data-bf]').forEach((b) => b.addEventListener('click', () => { this.ctx.sfx('click'); this.bagFilter = b.dataset.bf as BagFilter; this.renderInventory(); }));
    bar.querySelector('[data-sortpack]')!.addEventListener('click', () => { this.ctx.sfx('click'); this.hideTooltip(); this.ctx.sortPack(); });
    bar.querySelector('[data-bankmats]')!.addEventListener('click', () => { this.hideTooltip(); this.ctx.bankMats(); });
    bar.querySelector('[data-bestgear]')!.addEventListener('click', () => { this.hideTooltip(); this.ctx.equipBest(); });
    const search = bar.querySelector<HTMLInputElement>('.bag-search')!;
    search.addEventListener('input', () => { this.bagSearch = search.value; this.markBag(grid); });
    search.addEventListener('keydown', (e) => e.stopPropagation()); // (typing a name doesn't walk you about)
    bagCol.append(bar);
    const grid = el('div', 'inv-grid');
    save.inv.forEach((st, i) => {
      const def = st ? ITEMS[st.id] : null;
      const rod = def?.tool?.skill === 'fishing', bait = !!def && /^bait_/.test(def.id);
      const isLight = !!def && (def.id === 'torch' || def.id === 'belt_lantern' || def.id === 'becky_lantern');
      const fishing = isLight ? (this.ctx.lightWorn() === st!.id ? 'In your Light slot' : 'Click to carry it (the Light slot)') : rod ? (this.ctx.fishingRod() === st!.id ? 'The rod you fish with' : 'Click to fish with this rod') : bait ? (this.ctx.baitOnHook() === st!.id ? 'On your hook: click to take it off' : 'Click to put it on your hook') : '';
      const hint0 = !def ? '' : fishing ? `${fishing} · Shift-click to drop` : def.kind === 'food' ? 'Click to eat · Shift-click to drop' : def.kind === 'weapon' || def.kind === 'armor' ? 'Click to equip · Shift-click to drop' : this.open.has('shop') ? 'Click to sell' : 'Shift-click to drop';
      const kept = !!st && this.ctx.kept(st.id);
      const hint = def ? `${hint0} · Alt-click to ${kept ? 'unlock' : 'lock'} · Ctrl-click to mark as junk` : '';
      const s = this.slotEl(st?.id ?? null, st?.n ?? 0, i, hint);
      // the rod you fish with and the bait on your hook, marked with a little hook
      if (st && (this.ctx.fishingRod() === st.id || this.ctx.baitOnHook() === st.id)) s.append(el('span', 'hookmark', ''));
      if (st && this.ctx.lightWorn() === st.id) s.append(el('span', 'litmark', ''));
      if (kept) s.append(el('span', 'keep', ''));
      else if (st && this.ctx.junk(st.id)) s.append(el('span', 'junkmark', ''));
      s.draggable = !!st;
      s.addEventListener('click', (e) => {
        if (!st) return;
        this.hideTooltip();
        if (e.altKey) { e.preventDefault(); this.ctx.toggleKeep(st.id); }
        else if (e.ctrlKey || e.metaKey) { e.preventDefault(); this.ctx.toggleJunk(st.id); }
        else if (e.shiftKey) this.ctx.dropSlot(i);
        else if (this.open.has('shop')) this.ctx.sell(i);
        else this.ctx.useSlot(i);
      });
      s.addEventListener('dragstart', () => { this.dragFrom = i; });
      s.addEventListener('dragover', (e) => { e.preventDefault(); s.classList.add('drag-over'); });
      s.addEventListener('dragleave', () => s.classList.remove('drag-over'));
      s.addEventListener('drop', (e) => {
        e.preventDefault();
        if (this.dragFrom >= 0 && this.dragFrom !== i) { this.ctx.inv.swap(this.dragFrom, i); this.renderInventory(); }
        this.dragFrom = -1;
      });
      s.dataset.slot = String(i);
      grid.append(s);
    });
    bagCol.append(grid);
    this.markBag(grid);
    const foot = el('div', 'bag-foot');
    foot.innerHTML = `<span class="bag-used${used >= save.inv.length ? ' full' : ''}"><b>${used}</b> / ${save.inv.length} slots<i class="bag-meter"><i style="width:${Math.round((used / save.inv.length) * 100)}%"></i></i></span><span class="bag-hint">Click to use or wear · Shift-click to drop · Drag to move</span>`;
    bagCol.append(foot);
    // (your stats under the pack, where there is room, so the gear column needs no scrolling)
    bagCol.append(stats);
    stats.classList.add('bag-stats');
    this.q('#inv-panel .footer').innerHTML = `<span>${used >= save.inv.length ? 'Your pack is full' : `${save.inv.length - used} slots free`}</span><span class="coin">${save.marks.toLocaleString()} marks</span>`;
  }

  /** The pack's filter tab and search (kept while the window is open and between visits). */
  private bagFilter: BagFilter = 'all';
  private bagSearch = '';
  /** Dim the slots that don't match the tab or the search (they keep their places: dragging still works). */
  private markBag(grid: HTMLElement): void {
    const q = this.bagSearch.trim().toLowerCase(), inv = this.ctx.save.inv;
    grid.querySelectorAll<HTMLElement>('.slot[data-slot]').forEach((s) => {
      const st = inv[Number(s.dataset.slot)], d = st ? ITEMS[st.id] : null;
      const fits = !d ? this.bagFilter === 'all' && !q : bagKind(d) === this.bagFilter || this.bagFilter === 'all';
      const named = !q || (d ? d.name.toLowerCase().includes(q) : false);
      s.classList.toggle('dim', !(fits && named));
    });
  }

  /** Which build slot's menu is open on the talent screen, and the talent under the pointer. */
  private talHover: string | null = null;
  /** The talent screen's page: the skills (ESO's lines) or the talent trees. */
  private talTab: 'skills' | 'talents' | 'mastery' = 'skills';
  /** Mastery's page: the points, and the three sets side by side, a bar for each passive filling to its cap. */
  private masteryPage(): string {
    const m = this.ctx.mastery();
    if (!m.open) return `<div class="ms-closed"><h4>Mastery opens at level 100</h4><p>Past the top, experience doesn't stop: every so much of it is a mastery point, up to three hundred, to put into the Blade, the Shield and the Hand. Small things, a little at a time, and more of them than any one character can have.</p></div>`;
    return `<div class="ms-head"><div class="ms-pts${m.left > 0 ? ' some' : ''}"><b>${m.left}</b><small>to spend</small></div><p>${m.earned} of 300 earned · ${m.next !== null ? `${m.next.toLocaleString()} experience to the next` : 'every point earned'}<br><span>Click a passive for a point. ${m.temple ? 'You kneel at the altar: you can put every point back.' : 'Points are put back only at a temple.'}</span></p>${m.temple && m.spent ? '<button class="btn ghost sm" data-msreset>Put every point back</button>' : ''}</div>
      <div class="ms-sets">${m.sets.map((st) => `<section class="ms-set" style="--mc:${st.color}"><header><img src="${abilityIcon(st.icon)}" alt=""><div><h4>${esc(st.name)}</h4><p>${esc(st.blurb)}</p></div></header>${st.passives.map((d) => `<button class="ms-p${d.n >= d.cap ? ' full' : d.n ? ' some' : ''}" data-ms="${d.id}"><span class="ms-row"><b>${esc(d.name)}</b><em>${d.n}/${d.cap}</em></span><i class="ms-bar"><i style="width:${Math.round((d.n / d.cap) * 100)}%"></i></i><small>${esc(d.n ? d.now : d.at)}${d.n && d.n < d.cap ? ` <span>Next: ${esc(d.at)}</span>` : ''}</small></button>`).join('')}</section>`).join('')}</div>`;
  }
  /**
   * The talent screen (T): the calling's three trees side by side, each a column of six tiers that open
   * as points go in, its capstone at the foot; the details of whatever's under the pointer; points to
   * spend; and three builds to save and switch between.
   */
  private renderTalents(): void {
    const panel = this.q('#talents-panel');
    const body = panel.querySelector('.body') as HTMLElement, foot = panel.querySelector('.footer') as HTMLElement;
    const tv = this.ctx.talents();
    const sv = this.ctx.skillsView();
    const all = [...tv.trees.flatMap((t) => t.talents.map((d) => ({ d, t }))), ...tv.bridges.map((d) => ({ d, t: { ...tv.trees[0], name: 'Between ' + d.between.map((x) => tv.trees.find((t) => t.id === x)?.name ?? x).join(' and ') } }))];
    panel.style.setProperty('--cc', tv.calling.color);
    const pips = (d: TalentView['trees'][number]['talents'][number]) => d.ranks > 1 ? `<span class="tn-pips">${Array.from({ length: d.ranks }, (_, k) => `<i class="${k < d.rank ? 'on' : ''}"></i>`).join('')}</span>` : '';
    const node = (d: TalentView['trees'][number]['talents'][number]) => {
      const full = d.rank >= d.ranks, cls = full ? 'got' : d.why ? (d.rank ? 'part no' : 'no') : d.rank ? 'part can' : 'can';
      return `<button class="tn ${cls}${d.capstone ? ' cap' : d.turn ? ' turn' : ''}" data-tal="${d.id}" aria-label="${esc(d.name)}"><span class="tn-gem"><img src="${abilityIcon(d.icon)}" alt=""></span>${pips(d)}<span class="tn-name">${esc(d.name)}</span></button>`;
    };
    // Each tree grows up from the ground (ui/talentTree.ts): its first talents on the lowest boughs, the capstone in its crown
    const spotOf = (t: TalentView['trees'][number], d: TalentView['trees'][number]['talents'][number]) => {
      const pair = t.talents.filter((o) => o.tier === d.tier && !o.turn);
      return d.turn || d.capstone ? talentSpot(d.tier, 0, 1) : talentSpot(d.tier, pair.indexOf(d), 2);
    };
    const at = ([x, y]: [number, number]) => `left:${(x * 100).toFixed(2)}%;top:${(y * 100).toFixed(2)}%`;
    const tree = (t: TalentView['trees'][number], i: number) => `<section class="tl-tree${t.spent ? ' used' : ''}" style="grid-column:${i * 2 + 1}">
        <header class="tl-banner"><img class="tl-sigil" src="${abilityIcon(t.icon)}" alt=""><div><h4>${esc(t.name)}</h4><p>${esc(t.desc)}</p><small>Plays best with ${t.bar.map(esc).join(' and ')}</small></div><b class="tl-spent">${t.spent}</b></header>
        <div class="tl-grid"><canvas data-tree="${i}"></canvas>${[1, 2, 3, 4, 5].map((k) => `<span class="tl-gate${t.spent < k * t.gate ? ' shut' : ''}${k === 2 || k === 3 ? ' side' : ''}" style="top:${((TREE_Y[k] + TREE_Y[k - 1]) * 50).toFixed(2)}%" title="The talents above open at ${k * t.gate} points in ${esc(t.name)}">${k * t.gate}</span>`).join('')}${t.talents.map((d) => `<div class="tl-at" style="${at(spotOf(t, d))}">${node(d)}</div>`).join('')}</div>
      </section>`;
    // The paths across, slung between the trees at the height they open: on a row, one or the other
    const bridges = () => [0, 1].map((gap) => `<div class="tl-gap" style="grid-column:${gap * 2 + 2}">${tv.bridges.filter((b) => tv.trees.findIndex((t) => t.id === b.between[0]) === gap).map((b) => `<div class="tl-bridge${b.rank ? ' got' : ''}" style="top:${(TREE_Y[b.row ? 4 : 2] * 100).toFixed(2)}%">${node(b)}</div>`).join('')}</div>`).join('');
    const detailOf = (id: string | null) => { const hov = all.find((x) => x.d.id === id) ?? null; return hov ? (() => {
      const { d, t } = hov, full = d.rank >= d.ranks;
      return `<img src="${abilityIcon(d.icon)}" alt=""><div><h5>${esc(d.name)} <em>${d.capstone ? 'Capstone' : (d as { turn?: boolean }).turn ? 'Turning point' : `Rank ${d.rank} of ${d.ranks}`}</em> <small>${esc(t.name)} · tier ${d.tier + 1}</small></h5><p>${d.ranks > 1 ? '<b>Each rank:</b> ' : ''}${esc(d.desc)}</p><p class="tl-why ${full ? 'full' : d.why ? 'no' : 'can'}">${full ? 'Every rank learned.' : d.why ? esc(d.why) : 'Click to learn a rank.'}</p></div>`;
    })() : `<div><h5>${esc(tv.calling.name)} <em>${esc(tv.calling.role)}</em></h5><p>Point at a talent to read it; click to learn a rank. Five points in a tree open the next boughs up, and you can hold one capstone. Three points come every five levels, from level 3. Unlearning is free, out of a fight.</p></div>`; };
    body.innerHTML = `<div class="tl-top">
        <div class="tl-calling"><span class="tl-crest"><img src="${abilityIcon(tv.calling.icon)}" alt=""></span><div><b>${esc(tv.calling.name)}</b><small>${esc(tv.calling.role)} · level ${tv.level}${tv.calling.element ? ` · <span style="color:${tv.calling.element.color}" title="${tv.calling.element.weapon ? 'From your weapon’s enchantment' : 'Your calling’s own; an enchanted weapon’s element takes over'}">${tv.calling.element.glyph} ${tv.calling.element.name} skills</span>` : ''}</small></div></div>
        <div class="tl-points${tv.points > 0 ? ' some' : ''}" title="Skill points come with levels, and with Insight: every waymark attuned, vista stood on and wonder found is a shard, and three shards make a point."><b>${tv.points}</b><small>skill ${tv.points === 1 ? 'point' : 'points'} to spend<br>of ${tv.total} · Insight ${sv.pool.insight}</small></div>
        <div class="tl-builds">${tv.builds.map((b, i) => `<div class="tl-build${b?.on ? ' on' : ''}"><span class="tl-bn">${i + 1}</span><div><b>${b ? esc(b.name) : 'Empty'}</b><small>${b ? esc(b.sum) : 'Save what you have here'}</small></div><button class="btn ghost sm" data-bsave="${i}" title="Save your talents and utilities here">Save</button>${b ? `<button class="btn sm" data-bload="${i}"${b.on || tv.fighting || !sv.temple ? ' disabled' : ''} title="${tv.fighting ? 'Not while you are fighting' : !sv.temple ? 'Builds are changed kneeling at a temple\'s altar' : 'Switch to this build'}">${b.on ? 'In use' : 'Use'}</button>` : ''}</div>`).join('')}</div>
      </div>
      <div class="tl-tabs"><button class="tl-tab${this.talTab === 'skills' ? ' on' : ''}" data-ttab="skills">Skills</button><button class="tl-tab${this.talTab === 'talents' ? ' on' : ''}" data-ttab="talents">Talents</button><button class="tl-tab${this.talTab === 'mastery' ? ' on' : ''}" data-ttab="mastery">Mastery</button>${sv.temple ? '<span class="tl-temple">You kneel at the altar: unlearning and builds can be done here</span>' : ''}</div>
      ${this.talTab === 'talents' ? `<div class="tl-trees">${tv.trees.map(tree).join('')}${bridges()}</div>` : this.talTab === 'mastery' ? this.masteryPage() : this.skillsPage(sv)}
      <p class="tl-msg"></p>`;
    foot.innerHTML = `<span>${this.talTab === 'talents' ? 'Click a talent to learn a rank · five points in a tree open the next boughs up · one capstone at a time' : this.talTab === 'mastery' ? 'A point for every so much experience past level 100' : 'Skills rank up as you use them; at rank IV they morph one of two ways'} · T to close</span>${sv.temple ? `<button class="btn ghost sm tl-reset"${tv.fighting ? ' disabled' : ''}>Unlearn everything (${sv.respec} marks)</button>` : '<span class="tl-hint">Unlearn at a temple: kneel at any chapel\'s altar</span>'}`;
    const msg = (t: string) => { body.querySelector('.tl-msg')!.textContent = t; };
    body.querySelectorAll<HTMLCanvasElement>('canvas[data-tree]').forEach((cv) => {
      const t = tv.trees[Number(cv.dataset.tree)], box = cv.parentElement!;
      paintTree(cv, box.clientWidth, box.clientHeight, tv.calling.color, Number(cv.dataset.tree) + tv.calling.name.length * 3, 1 + Math.min(5, Math.floor(t.spent / t.gate)),
        t.talents.map((d) => { const pair = t.talents.filter((o) => o.tier === d.tier && !o.turn); return { tier: d.tier, slot: pair.indexOf(d), of: d.turn || d.capstone ? 1 : 2, k: d.rank / d.ranks }; }));
    });
    body.querySelectorAll<HTMLElement>('[data-tal]').forEach((b) => {
      // The talent's card, floating beside it (to the left of it near the right edge)
      // (by touch the first tap shows it, and the second learns it)
      let told = false;
      const tell = () => {
        this.talHover = b.dataset.tal!;
        const card = panel.querySelector<HTMLElement>('.tl-detail') ?? panel.appendChild(el('div', 'tl-detail'));
        const byTouch = document.body.classList.contains('touch');
        card.innerHTML = detailOf(this.talHover) + (byTouch ? '<div class="tl-again">Tap it again to learn a rank</div>' : '');
        const r = b.getBoundingClientRect(), pr = panel.getBoundingClientRect();
        const right = r.right + 360 < pr.right;
        card.style.left = (right ? r.right - pr.left + 6 : Math.max(6, r.left - pr.left - 356)) + 'px';
        card.style.top = Math.min(r.top - pr.top, pr.height - (byTouch ? Math.min(card.offsetHeight + 12, pr.height - 8) : 150)) + 'px';
        card.classList.add('show');
      };
      b.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') tell(); });
      b.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') panel.querySelector('.tl-detail')?.classList.remove('show'); });
      b.addEventListener('click', () => {
        if (document.body.classList.contains('touch') && !this.padIn && !told) { tell(); told = true; const other = (ev: Event) => { if (!b.contains(ev.target as Node)) { told = false; panel.querySelector('.tl-detail')?.classList.remove('show'); document.removeEventListener('click', other, true); } }; document.addEventListener('click', other, true); return; }
        const why = this.ctx.learnTalent(b.dataset.tal!);
        if (why) { msg(why); return; }
        this.renderTalents();
        const again = this.q(`#talents-panel [data-tal="${b.dataset.tal}"]`);
        again?.classList.add('just');
      });
    });
    body.querySelectorAll<HTMLElement>('[data-bsave]').forEach((b) => b.addEventListener('click', () => { this.ctx.saveBuild(Number(b.dataset.bsave)); this.ctx.sfx('click'); this.renderTalents(); }));
    body.querySelectorAll<HTMLElement>('[data-bload]').forEach((b) => b.addEventListener('click', () => { const why = this.ctx.loadBuild(Number(b.dataset.bload)); this.renderTalents(); if (why) msg(why); }));
    foot.querySelector('.tl-reset')?.addEventListener('click', () => this.ask(`Unlearn every talent, skill and morph for ${sv.respec} marks? Save this build first if you want it back.`, () => { const why = this.ctx.resetTalents(); this.renderTalents(); if (why) msg(why); }, () => {}, 20));
    body.querySelectorAll<HTMLElement>('[data-ttab]').forEach((b) => b.addEventListener('click', () => { this.talTab = b.dataset.ttab as 'skills' | 'talents' | 'mastery'; this.ctx.sfx('click'); this.renderTalents(); }));
    body.querySelectorAll<HTMLElement>('[data-ms]').forEach((b) => b.addEventListener('click', () => { const why = this.ctx.masterySpend(b.dataset.ms!); if (why) msg(why); else this.renderTalents(); }));
    body.querySelector('[data-msreset]')?.addEventListener('click', () => { const why = this.ctx.masterySpend('reset'); if (why) msg(why); else this.renderTalents(); });
    body.querySelectorAll<HTMLElement>('[data-sunlock]').forEach((b) => b.addEventListener('click', () => { const why = this.ctx.unlockSkill(b.dataset.sunlock!); this.renderTalents(); if (why) msg(why); }));
    body.querySelectorAll<HTMLElement>('[data-spass]').forEach((b) => b.addEventListener('click', () => { const why = this.ctx.learnLinePassive(b.dataset.spass!); this.renderTalents(); if (why) msg(why); }));
    body.querySelectorAll<HTMLElement>('[data-smorph]').forEach((b) => b.addEventListener('click', () => { const [id, w] = b.dataset.smorph!.split(':'); const why = this.ctx.morphSkill(id, w as 'a' | 'b'); this.renderTalents(); if (why) msg(why); }));
  }

  /** The Skills page: each skill's rank, its progress, unlocking it, and its morphs at rank IV. */
  private skillsPage(sv: SkillsView): string {
    const card = (k: SkillCard) => {
      const state = !k.open ? 'shut' : !k.unlocked ? 'locked' : k.morph ? 'morphed' : k.rank >= 4 ? 'ready' : 'got';
      const pct = k.next === null ? 100 : Math.round(((k.uses - k.from) / Math.max(1, k.next - k.from)) * 100);
      const rank = k.unlocked ? `<div class="sk-rank"><span class="sk-pips">${[1, 2, 3, 4].map((r) => `<i class="${r <= k.rank ? 'on' : ''}"></i>`).join('')}</span><em>Rank ${['I', 'II', 'III', 'IV'][k.rank - 1]}</em>${k.next !== null ? `<span class="sk-bar"><i style="width:${pct}%"></i></span><small>${k.uses}/${k.next} uses</small>` : ''}</div>` : '';
      const act = !k.open ? `<p class="sk-why">Opens at level ${k.need}</p>`
        : !k.unlocked ? `<button class="btn sm" data-sunlock="${k.id}"${sv.pool.left < 1 ? ' disabled' : ''}>Unlock · 1 point</button>`
        : k.morph ? `<p class="sk-morph"><b>Morphed:</b> ${esc(k.morphs.find((m) => m.key === k.morph)?.desc ?? '')}</p>`
        : k.morphs.length ? `<div class="sk-morphs${k.rank < 4 ? ' far' : ''}">${k.morphs.map((m) => `<button class="sk-mo" data-smorph="${k.id}:${m.key}"${k.rank < 4 || sv.pool.left < 1 ? ' disabled' : ''}><b>${esc(m.name)}</b><span>${esc(m.desc)}</span></button>`).join('')}</div>${k.rank < 4 ? '<p class="sk-why">Morphs at rank IV</p>' : ''}` : '';
      return `<div class="sk-card ${state}"><img src="${abilityIcon(k.icon)}" alt=""><div><b>${esc(k.name)}</b>${k.morph ? `<small class="sk-was">${esc(k.base)}</small>` : ''}<small>${esc(k.kind)}${k.free ? ' · comes with the weapon' : ''}</small><p>${esc(k.desc)}</p>${rank}${act}</div></div>`;
    };
    const col = (title: string, list: SkillCard[], cls = '') => `<section class="sk-col${cls}"><h4>${title}</h4>${list.map(card).join('')}</section>`;
    // (each line's two passives: one for the road that always works, one for a fight that wants the line carried)
    const passives = (l: SkillsView['lines'][number]) => `<div class="sk-pass">${l.passives.map((p) => {
      const far = l.ranks < p.need, state = p.got ? (p.live ? 'on' : 'idle') : far ? 'far' : 'can';
      const foot = p.got ? (p.live ? (p.carried ? 'Working: you’re carrying the line' : 'Always working') : 'Asleep: put one of this line’s skills in key 6 or 7')
        : far ? `Opens at ${p.need} ranks across the line (${l.ranks} now)` : '';
      return `<div class="sk-pv ${state}"><img src="${abilityIcon(p.icon)}" alt=""><div><b>${esc(p.name)}</b><small>${p.carried ? 'In a fight, while you carry the line' : 'Always'}</small><p>${esc(p.desc)}</p>${foot ? `<em>${foot}</em>` : `<button class="btn sm" data-spass="${p.id}"${sv.pool.left < 1 ? ' disabled' : ''}>Learn · 1 point</button>`}</div></div>`;
    }).join('')}</div>`;
    // The realm's lines below: anyone's to learn, whatever their calling; each skill goes in key 6 or 7
    const open = sv.lines.filter((l) => l.open), shut = sv.lines.filter((l) => !l.open);
    const lines = `<details class="sk-lines"><summary><h4>Skill lines (${open.length} open) <span>Learned from the realm's people, whatever your calling. Unlock a skill for a point, then put it in key 6 or 7 from the Skills page of your journal. Use a line, and its two passives open.</span></h4></summary>
      <div class="sk-linegrid">${open.map((l) => `<div class="sk-line"><header><b>${esc(l.name)}</b><small>${l.skills.filter((s) => s.unlocked).length} of ${l.skills.length} learned</small><p>${esc(l.blurb)}</p></header>${passives(l)}${l.skills.map(card).join('')}</div>`).join('')}
      ${shut.map((l) => `<div class="sk-line shut"><header><b>${esc(l.name)}</b><small>Opens: ${esc(l.opensWhen)}</small><p>${esc(l.blurb)}</p></header><p class="sk-why">${l.skills.length} skills to learn when it opens</p></div>`).join('')}</div></details>`;
    // Weapon skills: those of the weapon you carry and any you've used, as ESO shows only the lines you have; the rest folded away
    const near = sv.weapons.filter((k) => k.carried || k.uses > 0 || k.morph), far = sv.weapons.filter((k) => !near.includes(k));
    const weapons = `<section class="sk-col sk-weapons"><h4>Weapon skills</h4>${near.map(card).join('') || '<p class="sk-why">Carry a weapon, and its skills show here.</p>'}${far.length ? `<details class="sk-more"><summary>Every other weapon's skills (${far.length})</summary><div class="sk-weapons">${far.map(card).join('')}</div></details>` : ''}</section>`;
    return `<p class="sk-plays"><b>${esc(this.ctx.talents().calling.mechanic)}</b>${esc(this.ctx.talents().calling.plays)}</p><div class="sk-page">${col('Your calling', sv.calling)}${col('Utilities', sv.utilities)}${weapons}</div>${lines}`;
  }

  /**
   * Skills, every one at a glance (owner 2026-11-12: "the UI has too much scrolling, not fluid"): a grid of tiles,
   * each its level and how near the next, and beside it the one you've picked, its progress, what it opens and its
   * passives. Nothing to scroll past to find a skill.
   */
  private renderSkills(): void {
    const body = this.q('#skills-panel .body');
    body.innerHTML = '';
    let total = 0;
    const pick = this.openSkill ?? SKILLS[0].id;
    const grid = el('div', 'sk-grid'), detail = el('div', 'sk-detail');
    for (const s of SKILLS) {
      const xp = this.ctx.save.xp[s.id];
      const lv = levelForXp(xp, s.id);
      total += lv;
      const a = xpForLevel(lv, s.id), b = xpForLevel(lv + 1, s.id), share = Math.max(0, Math.min(1, (xp - a) / (b - a)));
      const tile = el('button', 'sk-tile' + (pick === s.id ? ' sel' : ''));
      tile.style.setProperty('--sk', s.color);
      tile.innerHTML = `<img src="${shapeIcon(s.icon as 'ore', s.color)}" alt=""><span class="nm">${s.name}</span><span class="lv">${lv}</span><i class="sk-fill" style="width:${share * 100}%"></i>`;
      tile.title = `${s.name}: level ${lv}, ${(b - xp).toLocaleString()} XP to level ${lv + 1}`;
      tile.addEventListener('click', () => { this.openSkill = s.id; this.renderSkills(); });
      grid.append(tile);
      if (s.id !== pick) continue;
      detail.style.setProperty('--sk', s.color);
      const pv = this.ctx.passivesOf(s.id), next = UNLOCKS[s.id].find((u) => u.level > lv);
      detail.innerHTML = `<div class="sk-head"><img src="${shapeIcon(s.icon as 'ore', s.color)}" alt=""><div><h4>${s.name}</h4><small>Level ${lv}${next ? ` · next at ${next.level}: ${esc(next.text)}` : ''}</small></div><b>${lv}</b></div>
        <div class="bar xp"><i style="width:${share * 100}%;background:linear-gradient(180deg,${s.color},#2a1a10)"></i></div>
        <div class="xpt">${xp.toLocaleString()} XP · ${(b - xp).toLocaleString()} to level ${lv + 1}</div>
        <div class="sk-unl">${UNLOCKS[s.id].map((u) => `<div class="${lv >= u.level ? 'got' : ''}"><em>${u.level}</em>${esc(u.text)}</div>`).join('')}</div>
        ${pv.list.length ? `<div class="cpass"><h6>Passives <span>${pv.points} ${pv.points === 1 ? 'point' : 'points'} to spend · one every ten levels</span></h6>${pv.list.map((x) => `<div class="cp${x.rank >= x.ranks ? ' full' : ''}"><b>${esc(x.name)} <em>${x.rank}/${x.ranks}</em></b><span>${esc(x.desc[Math.min(x.rank, x.ranks - 1)])}</span>${x.rank < x.ranks ? `<button class="btn sm" data-cp="${x.id}"${pv.points < 1 ? ' disabled' : ''}>Learn</button>` : ''}</div>`).join('')}</div>` : ''}`;
      detail.querySelectorAll<HTMLElement>('[data-cp]').forEach((bt) => bt.addEventListener('click', () => { const why = this.ctx.learnPassive(bt.dataset.cp!); if (why) this.system(why); this.renderSkills(); }));
    }
    body.append(grid, detail);
    this.q('#skills-panel .footer').innerHTML = `<span>Pick a skill to see what it opens</span><span>Total level ${total}</span>`;
  }

  /** The quest the journal page shows (for its buttons). */
  private questControls: QuestEntry | null = null;
  /** Under a quest's page: Track, Focus, Show on map, and Abandon (side quests; it asks twice). */
  private questButtons(q: QuestEntry): HTMLElement {
    const row = el('div', 'qctl');
    const btn = (label: string, cls: string, title: string, fn: () => void) => { const b = el('button', 'btn sm ' + cls, esc(label)) as HTMLButtonElement; b.title = title; b.addEventListener('click', fn); row.append(b); return b; };
    btn(q.tracked === false ? 'Track' : 'Tracking', q.tracked === false ? '' : 'on', 'Show this quest on the tracker and the map', () => { this.ctx.trackQuest(q.id, q.tracked === false); this.renderJournal(); });
    btn(q.focus ? 'Focused' : 'Focus', q.focus ? 'on' : '', 'Put this quest first, its objectives brightest on the map', () => { this.ctx.focusQuest(q.focus ? null : q.id); this.renderJournal(); });
    if (q.onMap) btn('Show on map', '', 'Open the map on where this quest points next', () => this.ctx.showQuestOnMap(q.id));
    if (q.canAbandon) {
      const ab = btn('Abandon', 'danger', 'Give up this quest. Whoever gave it will offer it again.', () => {
        if (ab.dataset.sure) { this.ctx.abandonQuest(q.id); this.selQuest = ''; this.renderJournal(); return; }
        ab.dataset.sure = '1'; ab.textContent = 'Abandon? Click again';
        setTimeout(() => { if (ab.isConnected) { delete ab.dataset.sure; ab.textContent = 'Abandon'; } }, 3500);
      });
    }
    return row;
  }

  /** Open the map on a spot (the journal's Show on map). */
  private mapFocus: { x: number; z: number } | null = null;
  showOnMap(x: number, z: number): void {
    this.mapFocus = { x, z };
    this.mapView.world = false;
    if (this.isOpen('map')) { this.mapView.fresh = true; this.renderMap(); } else this.toggle('map');
  }

  // ---- The journal: an open book (owner 2026-12-31: "journal needs work too, its not really controller friendly ... lots of
  // scrolling with mouse needed"). Five sections along the top, each with a short list of entries; what's picked is on the
  // two pages beside it, and a long one runs on to the next pages, which turn. Nothing in it scrolls (but on a phone).
  // On a pad: LB and RB for the section, up and down for the entry, LT and RT to turn the page. On the keys: Tab, and the
  // arrows. On the mouse: the wheel or the page's corners.
  private static JOURNAL: { id: string; name: string; gly: string; pages: string[] }[] = [
    { id: 'quests', name: 'Quests', gly: 'journal', pages: ['sofar', 'finished'] },
    { id: 'today', name: 'Today', gly: 'today', pages: ['writs', 'weekly', 'login', 'votes', 'markets', 'festival'] },
    { id: 'you', name: 'You', gly: 'you', pages: ['calling', 'character', 'trade', 'garden', 'standing', 'factions'] },
    { id: 'atlas', name: 'Atlas', gly: 'map', pages: ['places', 'hearsay', 'people', 'families', 'manners', 'bestiary'] },
    { id: 'deeds', name: 'Deeds', gly: 'deeds', pages: ['chron', 'chronTalk', 'chronOld', 'feats', 'library'] },
  ];
  /** The section an entry is in (any quest: Quests), and the entry last open in each. */
  private jSection(sel: string): string { return Hud.JOURNAL.find((x) => x.pages.includes(sel.split(':')[0]))?.id ?? 'quests'; }
  private jLast: Record<string, string> = {};
  /** The spread showing, of which entry, and how many it has. */
  private jSpread = 0;
  private jShown = '';
  private jSpreads = 1;
  private jEntries: string[] = [];

  /** The rows of a section: its groups, each entry with a line of its own about how it stands. */
  private journalRows(sec: string, qs: QuestEntry[]): { head?: string; id?: string; name?: string; sub?: string; cls?: string; dot?: boolean }[] {
    const out: { head?: string; id?: string; name?: string; sub?: string; cls?: string; dot?: boolean }[] = [];
    if (sec === 'quests') {
      const far = (d?: number) => (d === undefined ? '' : d > 1500 ? ` · ${(d / 1000).toFixed(1)} km` : ` · ${Math.round(d)} m`);
      const group = (head: string, list: QuestEntry[]) => {
        if (!list.length) return;
        out.push({ head });
        for (const q of list) { const o = q.objectives.find((x) => !x.done) ?? q.objectives[0]; out.push({ id: q.id, name: q.name, sub: o ? o.text + far(o.dist) : '', cls: (q.story ? 'story' : q.id.startsWith('lead:') ? 'lead' : '') + (q.focus ? ' focus' : '') + (q.tracked === false ? ' untracked' : '') }); }
      };
      const now = qs.filter((q) => !q.done), done = qs.filter((q) => q.done);
      group('The main story', now.filter((q) => q.story));
      group('Side quests', now.filter((q) => !q.story && !q.id.startsWith('lead:')));
      group('Somewhere to start', now.filter((q) => !q.story && q.id.startsWith('lead:')));
      if (done.length) {
        out.push({ head: 'Behind you' });
        if (done.some((q) => q.story)) out.push({ id: 'sofar', name: 'The story so far', sub: 'Every chapter, told short', cls: 'story' });
        out.push({ id: 'finished', name: 'Finished quests', sub: `${done.length} done`, cls: 'done' });
      }
      return out;
    }
    if (sec === 'today') {
      const d = this.ctx.daily(), fv = this.ctx.festival(), w = d.writs.filter((x) => x.done).length, k = d.weekly.writs.filter((x) => x.done).length;
      out.push({ id: 'writs', name: 'Charter writs', sub: `${w} of ${d.writs.length} done today`, dot: w < d.writs.length }, { id: 'weekly', name: 'This week', sub: `${k} of ${d.weekly.writs.length} commissions done`, dot: k < d.weekly.writs.length },
        { id: 'login', name: 'Charter Calendar', sub: d.login.claimedToday ? `Day ${d.login.count} taken` : `Day ${d.login.count + 1} is waiting`, dot: !d.login.claimedToday },
        { id: 'votes', name: 'Town votes', sub: ((v) => (v.open.some((q) => q.said) ? `You’ve spoken at ${v.open.filter((q) => q.said).length} of ${v.open.length}` : `${v.left} to go`))(this.ctx.votes()), dot: this.ctx.votes().open.some((q) => q.been && !q.said) },
        { id: 'markets', name: 'Markets', sub: ((m) => (m.length ? `${m.length === 1 ? 'One land' : `${m.length} lands`} short of something` : 'Nobody’s short of anything'))(this.ctx.markets()) },
        { id: 'festival', name: fv.on ? fv.on.name : 'Festivals', sub: fv.on ? `On until ${fv.on.closes}` : 'None on just now', dot: !!fv.on && !fv.on.writ.done });
    } else if (sec === 'you') {
      const c = this.ctx.character(), t = this.ctx.tradeView(), cur = t.trades.find((x) => x.id === t.current), st = this.ctx.standing(), fs = this.ctx.factions();
      const best = [...st].sort((a, b) => b.points - a.points)[0], jobs = Math.max(0, 3 - t.today) + (t.due || t.gift ? 1 : 0);
      out.push({ id: 'calling', name: callingById(this.ctx.calling())?.name ?? 'Calling', sub: 'Your calling and your bar' }, { id: 'character', name: 'Character', sub: c.band }, { id: 'trade', name: 'Trade', sub: cur ? `${cur.name}, ${cur.rank.toLowerCase()}` : 'None taken up yet', dot: !!cur && jobs > 0 },
        { id: 'garden', name: 'Garden', sub: 'What you’ve grown' }, { id: 'standing', name: 'Standing', sub: best && best.points ? `${best.rank} in ${best.name}` : 'Nobody knows you yet' }, { id: 'factions', name: 'Factions', sub: `${fs.filter((f) => f.rankIdx >= 0).length} joined` });
    } else if (sec === 'atlas') {
      const all = places().filter((p) => p.kind === 'place'), v = this.ctx.bestiary().entries;
      out.push({ id: 'places', name: 'Places found', sub: `${all.filter((p) => this.ctx.save.discovered.includes(p.id)).length} of ${all.length}` }, { id: 'hearsay', name: 'Hearsay', sub: ((v) => (v.to.length ? `${v.to.length === 1 ? 'One place' : `${v.to.length} places`} to look for` : 'Nobody’s said'))(this.ctx.hearsay()) }, { id: 'people', name: 'People', sub: ((n) => (n ? `${n} you’ve talked to` : 'Nobody yet'))(this.ctx.people().total) }, { id: 'families', name: 'Families', sub: ((v) => (v.families.length ? `${v.met} of ${v.of} people met` : 'None yet'))(this.ctx.families()) }, { id: 'manners', name: 'Manners', sub: ((m) => `${m.known} of ${m.of} towns`)(this.ctx.manners()) }, { id: 'bestiary', name: 'Bestiary', sub: `${v.filter((e) => e.kills > 0).length} of ${v.length} met` });
    } else {
      const a = this.ctx.feats(), b = this.ctx.library().flatMap((x) => x.books);
      const ch = this.ctx.chronicle(), nd = ch.days.reduce((k, d) => k + d.lines.length, 0);
      out.push({ head: 'The Chronicle' }, { id: 'chron', name: 'What’s happened', sub: !ch.live && !nd ? 'The realm isn’t answering' : nd ? `${nd} ${nd === 1 ? 'entry' : 'entries'}` : 'Nothing yet' }, { id: 'chronTalk', name: 'What people say', sub: ch.tales.length ? `${ch.tales.length} in pencil` : 'It’s quiet' }, { id: 'chronOld', name: 'Old accounts', sub: `${ch.old.length} of ${ch.old.length + ch.more}` });
      out.push({ head: 'Achievements' });
      for (const g of new Set(a.map((x) => x.group))) { const m = a.filter((x) => x.group === g); out.push({ id: `feats:${g}`, name: g, sub: `${m.filter((x) => x.done).length} of ${m.length} done` }); }
      out.push({ head: 'Books' }, { id: 'library', name: 'Library', sub: `${b.filter((x) => x.read).length} of ${b.length} books found` });
    }
    return out;
  }

  /** Your trade (game/Calls.ts view): the board with today's cards pinned to it, your wage book, how you're rising, and the other trades' signs. */
  private tradePage(page: HTMLElement): void {
    const v = this.ctx.tradeView(), cur = v.trades.find((t) => t.id === v.current), a = (w: string) => (/^[AEIOU]/.test(w) ? 'an' : 'a');
    const away = (d: number) => (d > 1500 ? `${(d / 1000).toFixed(1)} km` : `${Math.round(d)} m`);
    page.innerHTML = `<h4>${cur ? esc(cur.name) : 'Trade'}</h4><div class="feat-sum">${cur ? `${esc(cur.blurb)}` : 'Take up a trade, and every day there’ll be five cards on your board. Some are piecework. Some are people who’ve asked for you. You can change trades when you like, and you’ll keep what you’ve earned in each.'}</div>`;
    if (cur) {
      if (v.due || v.gift) page.append(el('div', 'tb-word', v.due ? `“A word, when you’ve a minute.” ${cur.master}` : `“There’s something here for you.” ${cur.master}`));
      const calls = el('div', 'tb-board'), pieces = el('div', 'tb-board');
      v.cards.forEach((c, i) => {
        const card = el('div', `tb-card ${c.call ? 'call' : 'piece'}${c.done ? ' done' : ''}${c.under ? ' under' : ''} t${i}`);
        card.innerHTML = `<i class="pin"></i>${c.call ? `<div class="tb-who"><canvas width="44" height="44"></canvas><div><span>${esc(c.who)}${c.title ? `, ${esc(c.title.charAt(0).toLowerCase() + c.title.slice(1))}` : ''}</span><h5>${esc(c.name)}</h5></div></div>` : `<h5>${esc(c.name)}</h5>`}<p>${esc(c.text)}</p>`
          + (c.call ? '' : `<div class="tb-count"><span>${Math.max(0, c.have)} of ${c.need}</span><i><b style="width:${Math.min(100, (c.have / c.need) * 100)}%"></b></i></div>`)
          + `<div class="tb-foot">${c.done || !c.at ? '<span></span>' : `<button class="btn sm" data-map>${c.under ? 'Show on map' : 'Where?'}</button><span class="tb-to">${esc(c.todo)}, ${away(c.away)}</span>`}<em>${c.pay}</em></div>${c.done ? `<div class="tb-stamp">${c.how === 'kind' ? 'Half pay' : c.how === 'sharp' ? 'Paid up' : 'Paid'}</div>` : ''}`;
        const cv = card.querySelector('canvas'); if (cv && c.look) drawFace(cv, c.look); else cv?.remove();
        card.querySelector('[data-map]')?.addEventListener('click', () => this.showOnMap(c.x, c.z));
        (c.call ? calls : pieces).append(card);
      });
      const d = v.days % 5, today = Math.min(3, v.today), book = el('div', 'tb-book');
      book.innerHTML = `<div><h5>Today</h5><div class="tb-ticks">${[0, 1, 2].map((k) => `<i class="${k < today ? 'on' : ''}"></i>`).join('')}</div><p>${v.today >= 3 ? 'That’s a day’s work. Anything more’s extra.' : ['Any three make a day’s work.', 'Two more make a day’s work.', 'One more makes a day’s work.'][v.today]}</p></div>
        <div><h5>Wage packet</h5><div class="tb-stamps">${[0, 1, 2, 3, 4].map((k) => `<i class="${k < (d === 0 && v.days && v.today >= 3 ? 5 : d) ? 'on' : ''}"></i>`).join('')}</div><p>Five days’ work: ${v.packet + (cur.id === 'factor' ? 80 : 0)} marks${cur.id === 'factor' ? '' : ' and supplies'}.</p></div>
        <div><h5>Good name</h5><div class="tb-name">${[0, 1, 2, 3, 4].map((k) => `<i class="${k < v.name % 5 ? 'on' : ''}"></i>`).join('')}</div><p>${v.name ? 'People you let off remember it.' : 'Take half pay, now and then. They’ll remember it.'}</p></div>`;
      page.append(book);
      if (calls.childElementCount) page.append(calls);
      page.append(pieces);
      const ladder = el('div', 'tb-ladder');
      ladder.innerHTML = cur.ranks.map((r, k) => `<div class="${k === cur.rankIdx ? 'here' : k < cur.rankIdx ? 'past' : ''}"><b>${esc(r)}</b><span>${k ? esc(cur.perks[k]) : 'Everybody starts here'}</span><em>${k === cur.rankIdx ? 'You' : k < cur.rankIdx ? '' : `${cur.at[k]} jobs`}</em></div>`).join('');
      page.append(el('h5', 'feat-group', cur.next ? `${Math.min(cur.done, cur.next)} of ${cur.next} jobs, to be ${a(cur.ranks[cur.rankIdx + 1])} ${esc(cur.ranks[cur.rankIdx + 1])}` : `${cur.done} jobs done`), ladder);
    }
    page.append(el('h5', 'feat-group', cur ? 'Other trades' : 'The trades'));
    const row = el('div', 'tb-signs');
    for (const t of v.trades) {
      if (t.id === v.current) continue;
      const s = el('div', 'tb-sign');
      s.innerHTML = `<div><b>${esc(t.name)}</b><span>${t.started ? `${esc(t.rank)}, ${t.done} ${t.done === 1 ? 'job' : 'jobs'}` : esc(t.master)}</span></div><button class="btn sm">${cur ? 'Change' : 'Take it up'}</button><p>${esc(t.blurb)}</p>`;
      s.querySelector('button')!.addEventListener('click', () => { this.ctx.takeTrade(t.id); this.renderJournal(); });
      row.append(s);
    }
    page.append(row);
  }

  /** The families the stories are about, as trees: a face for everybody you've talked to, and what's happened to them since (data/families.ts). */
  private familiesPage(page: HTMLElement): void {
    const v = this.ctx.families();
    page.innerHTML = `<h4>Families</h4><div class="feat-sum">${v.families.length ? `You’ve talked to ${v.met} of the ${v.of} people on these trees. They get on with it while you’re away. They marry, and have children, and can’t agree who’s to have the house.${v.more ? ` There ${v.more === 1 ? 'is one more family' : `are ${v.more} more families`}, and you haven’t met any of them.` : ''}` : 'You don’t know any families yet. Stop and talk to people, and you’ll find that half of them are somebody’s cousin.'}</div>`;
    const late = v.families.flatMap((f) => f.news.map((n) => ({ ...n, f: f.name })));
    if (v.families.length) page.append(el('div', 'fam-late', late.length ? `<h5 class="feat-group">The latest</h5>${late.slice(0, 1).map((n) => `<div class="fam-news"><b>${esc(n.when)}. ${esc(n.f)}</b>${esc(n.text)}</div>`).join('')}` : '<p class="jtalk">Nothing’s happened to any of them lately, that you know about.</p>'));
    if (v.families.length) page.append(el('div', 'fam-list', v.families.map((f) => `<button data-fam="${f.id}"><b>${esc(f.name)}</b><span>${esc(f.news[0]?.when ?? f.seat)}</span></button>`).join('')));
    for (const f of v.families) { const t = familyTree(f); t.dataset.fam = f.id; page.append(t, familyWords(f)); }
    page.querySelectorAll<HTMLElement>('button[data-fam]').forEach((b) => b.addEventListener('click', () => this.showFamily(page, b.dataset.fam!)));
  }

  /** To one of them: the pages that it's on, or down to it on a phone. */
  private showFamily(page: HTMLElement, id: string): void {
    const t = page.querySelector<HTMLElement>(`.fam-tree[data-fam="${id}"]`), book = this.q('#journal-panel .jbody') as HTMLElement | null, flow = this.q('#journal-panel .jflow') as HTMLElement | null; if (!t || !book || !flow) return;
    const cs = getComputedStyle(flow); if (cs.columnCount === 'auto') { t.scrollIntoView({ block: 'start' }); return; }
    const at = t.getBoundingClientRect().left - flow.getBoundingClientRect().left, step = (book.clientWidth + (parseFloat(cs.columnGap) || 0)) * (flow.getBoundingClientRect().height / (flow.offsetHeight || 1));
    this.jSpread = Math.max(0, Math.min(this.jSpreads - 1, Math.floor(at / step + 0.05))); this.ctx.sfx('page'); this.layJournal();
  }

  /** What the towns are voting on this week, and what they settled last week (game/Councils.ts). */
  private votesPage(page: HTMLElement): void {
    const v = this.ctx.votes(), away = (d: number) => (d > 1500 ? `${(d / 1000).toFixed(1)} km` : `${Math.round(d)} m`), hand = '<svg viewBox="0 0 14 18"><path d="M4 18v-4.600L.6 9.200c-.8-1.100.7-2.200 1.600-1.200L3.700 9.600V2.900c0-1.200 1.500-1.200 1.600 0l.2 4.300.3-5.900c.1-1.300 1.700-1.300 1.700 0l.1 5.900.6-5.300c.2-1.200 1.700-1 1.600.2l-.3 5.600.9-3.700c.3-1.100 1.700-.8 1.500.4L11 10.300c-.1 1.500-.6 2.500-1.300 3.300V18z"/></svg>';
    page.innerHTML = `<h4>Town votes</h4><div class="feat-sum">Three towns are voting this week. Talk to one of the people who wants something, and you can speak for them at the meeting. The better you’re known in a place, the more hands go up with yours. They’re counted at the end of Sunday, with ${esc(v.left)} to go.</div>`;
    const decided = v.now.length ? [el('h5', 'feat-group', 'Decided last week'), ...v.now.map((d) => el('div', `vt-now${d.yours ? ` ${d.yours}` : ''}`, `<b>${esc(d.text)}.</b><span>${esc(d.does)}.${d.yours === 'won' ? ' You spoke for that.' : d.yours === 'lost' ? ' You spoke against it.' : ''}</span>`))] : [];
    const touch = document.body.classList.contains('touch'); if (!touch) page.append(...decided);
    for (const q of v.open) {
      const c = el('div', `vt${q.said ? ' said' : ''}`), ahead = q.a.n >= q.b.n ? 'a' : 'b';
      c.innerHTML = `<header><b>${esc(q.town)}</b><span>${q.said ? `You’ve spoken${q.fed ? ', and brought supper' : ''}` : q.been ? `Your word’s worth ${q.worth === 1 ? 'one hand' : `${q.worth} hands`}` : 'You’ve not been there'}</span></header><h5>${esc(q.ask)}</h5><div class="vt-two">${(['a', 'b'] as const).map((s) => { const d = q[s]; return `<section class="${s}${ahead === s ? ' up' : ''}${q.said === s ? ' mine' : ''}"><div class="vt-who"><canvas width="44" height="44"></canvas><div><b>${esc(d.card)}</b><span>${esc(d.who)}</span></div><em>${d.n}</em></div><div class="vt-hands" aria-hidden="true">${Array.from({ length: Math.min(60, d.n) }, (_, i) => `<i class="${i < d.mine ? 'me' : ''}">${hand}</i>`).join('')}</div><p>${esc(d.does)}.</p><div class="vt-foot"><span>${esc(d.at.charAt(0).toUpperCase() + d.at.slice(1))}</span><button class="btn sm" data-map="${s}">Where?</button><em>${away(d.away)}</em></div></section>`; }).join('')}</div>${q.said && !q.fed ? `<p class="vt-more">Bring ${esc(q.supper)} back to ${esc(q[q.said].who.split(' ')[0])} for the meeting, and three more will come.</p>` : ''}`;
      c.querySelectorAll('canvas').forEach((cv, i) => { const l = q[i ? 'b' : 'a'].look; if (l) drawFace(cv, l as Appearance); else cv.remove(); });
      c.querySelectorAll<HTMLElement>('[data-map]').forEach((b) => b.addEventListener('click', () => { const d = q[b.dataset.map as 'a' | 'b']; this.showOnMap(d.x, d.z); }));
      page.append(c);
    }
    if (touch) page.append(...decided);
    page.append(el('p', 'jtalk', v.spoken ? `You’ve had your say in ${v.spoken} of the ${v.of} towns that vote.` : 'Each town that votes comes round about once a month.'));
  }

  /** Pick an entry (its page from the start), or a section (the entry last open there). */
  private jPick(id: string): void { if (id === this.selQuest) return; this.selQuest = id; this.ctx.sfx('click'); this.renderJournal(); }
  private jTab(id: string): void {
    const qs = this.ctx.quests(), rows = this.journalRows(id, qs).filter((r) => r.id), last = this.jLast[id];
    this.selQuest = rows.some((r) => r.id === last) ? last : rows[0]?.id ?? 'none';
    this.ctx.sfx('click'); this.renderJournal();
  }
  /** Turn the page: 1 on, -1 back. False where there's no more (or the journal's shut). */
  turnPage = (by: number): boolean => {
    if (this.reading()) return this.reader?.turn(by) ?? false;
    if (!this.isOpen('journal')) return false;
    const to = Math.max(0, Math.min(this.jSpreads - 1, this.jSpread + Math.sign(by)));
    if (to === this.jSpread) return false;
    this.jSpread = to; this.ctx.sfx('page'); this.layJournal();
    return true;
  };
  /** The keys, while it's open: Tab for the section, the arrows for the entry and the page. */
  private journalKey(e: KeyboardEvent): void {
    if (this.reading() && this.reader?.turns && (e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'PageUp' || e.code === 'PageDown')) { this.reader.turn(e.code === 'ArrowLeft' || e.code === 'PageUp' ? -1 : 1); e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (!this.isOpen('journal') || (e.target as HTMLElement)?.matches?.('input, textarea, select') || this.root.classList.contains('talking')) return;
    const k = e.code, step = (list: string[], cur: string, by: number) => list[(list.indexOf(cur) + by + list.length) % list.length];
    if (k === 'ArrowLeft' || k === 'PageUp') this.turnPage(-1);
    else if (k === 'ArrowRight' || k === 'PageDown') this.turnPage(1);
    else if ((k === 'ArrowUp' || k === 'ArrowDown') && this.jEntries.length) this.jPick(step(this.jEntries, this.jEntries.includes(this.selQuest) ? this.selQuest : 'finished', k === 'ArrowUp' ? -1 : 1));
    else if (k === 'Tab') this.jTab(step(Hud.JOURNAL.map((x) => x.id), this.jSection(this.selQuest), e.shiftKey ? -1 : 1));
    else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }
  /** Lay the pages out: how many spreads what's written runs to, and the one showing. */
  private layJournal(): void {
    const book = this.q('#journal-panel .jbody') as HTMLElement | null, flow = this.q('#journal-panel .jflow') as HTMLElement | null, foot = this.q('#journal-panel .jfoot') as HTMLElement | null;
    if (!book || !flow || !foot || !book.clientWidth) return;
    const cs = getComputedStyle(flow), paged = cs.columnCount !== 'auto', gap = parseFloat(cs.columnGap) || 0, step = book.clientWidth + gap;
    this.jSpreads = paged ? Math.max(1, Math.ceil((flow.scrollWidth + gap) / step - 0.02)) : 1;
    this.jSpread = Math.min(this.jSpread, this.jSpreads - 1);
    flow.style.transform = this.jSpread ? `translateX(${-this.jSpread * step}px)` : '';
    foot.classList.toggle('one', this.jSpreads < 2);
    foot.querySelector('b')!.textContent = `${this.jSpread + 1} of ${this.jSpreads}`;
    (foot.querySelector('.jback') as HTMLButtonElement).disabled = !this.jSpread;
    (foot.querySelector('.jon') as HTMLButtonElement).disabled = this.jSpread >= this.jSpreads - 1;
  }

  /** The chart on a quest's right-hand page: the country round where it goes next, and you, if you're on it. */
  private questChart(q: QuestEntry): HTMLElement | null {
    const at = this.ctx.questSpot(q.id);
    if (!at) return null;
    const box = el('div', 'jchart'), cv = document.createElement('canvas'), c = cv.getContext('2d')!;
    cv.width = 760; cv.height = 620;
    const me = this.ctx.mapMarkers().find((m) => m.kind === 'player'), away = me ? Math.hypot(me.x - at.x, me.z - at.z) : 0;
    // (close in when it's near, further out when it's far, so you and it are both on the sheet if they can be)
    const k = Math.max(0.55, Math.min(3, 250 / Math.max(60, away))), span = 760 / k;
    const mid = me && away * k < 300 ? { x: (me.x + at.x) / 2, z: (me.z + at.z) / 2 } : at;
    const X = (x: number) => (x - mid.x) * k + 380, Y = (z: number) => (z - mid.z) * k + 310;
    c.fillStyle = '#cdbb90'; c.fillRect(0, 0, 760, 620); c.imageSmoothingQuality = 'high';
    for (const sq of [0, 1, 2] as SquareId[]) {
      const [x0, z0] = SQUARES[sq];
      if (mid.x + span < x0 || mid.x - span > x0 + WSIZE || mid.z + span < z0 || mid.z - span > z0 + WSIZE) continue;
      c.drawImage(continentChart(sq), X(x0), Y(z0), WSIZE * k, WSIZE * k);
      const img = sq === 0 ? this.ctx.mapImage : sq === 1 ? this.ctx.mapImageEast : this.ctx.mapImageSouth;
      if (img) { c.globalAlpha = 0.8; c.drawImage(img, X(x0), Y(z0), WSIZE * k, WSIZE * k); c.globalAlpha = 1; }
    }
    // Brown ink on old paper: the colour drawn down, and the sheet's edge gone dark
    c.globalCompositeOperation = 'saturation'; c.fillStyle = 'rgba(150, 120, 80, 0.45)'; c.fillRect(0, 0, 760, 620);
    c.globalCompositeOperation = 'multiply'; c.fillStyle = '#f2ddb0'; c.fillRect(0, 0, 760, 620);
    c.globalCompositeOperation = 'source-over';
    const vg = c.createRadialGradient(380, 310, 200, 380, 310, 480); vg.addColorStop(0, 'rgba(90, 56, 20, 0)'); vg.addColorStop(1, 'rgba(90, 56, 20, 0.6)'); c.fillStyle = vg; c.fillRect(0, 0, 760, 620);
    c.textAlign = 'center'; c.lineJoin = 'round';
    const near = places().filter((p) => p.kind === 'place' && (MAP_TOWNS.has(p.id) || this.ctx.save.discovered.includes(p.id))).map((p) => ({ p, d: Math.hypot(p.x - at.x, p.z - at.z) })).sort((a, b) => a.d - b.d);
    const taken: [number, number][] = [[X(at.x), Y(at.z)]];
    for (const { p } of near.slice(0, 30)) {
      const x = X(p.x), y = Y(p.z), town = MAP_TOWNS.has(p.id);
      if (x < 40 || y < 40 || x > 720 || y > 560 || taken.some(([a, b]) => Math.abs(a - x) < 90 && Math.abs(b - y) < 62)) continue;
      taken.push([x, y]);
      mapIcon(c, town ? townIcon(p.id) : placeIcon(p), x, y, town ? 62 : 46);
      c.font = `700 ${town ? 27 : 23}px "Alegreya", Georgia, serif`; c.lineWidth = 6; c.strokeStyle = 'rgba(246, 232, 200, 0.85)'; c.strokeText(p.name, x, y + (town ? 52 : 44)); c.fillStyle = '#3a2008'; c.fillText(p.name, x, y + (town ? 52 : 44));
    }
    if (me && Math.abs(X(me.x) - 380) < 360 && Math.abs(Y(me.z) - 310) < 290) {
      if (away * k > 60) { c.strokeStyle = '#8e2a14'; c.lineWidth = 5; c.lineCap = 'round'; c.setLineDash([4, 15]); c.beginPath(); c.moveTo(X(me.x), Y(me.z)); c.lineTo(X(at.x), Y(at.z)); c.stroke(); c.setLineDash([]); }
      c.save(); c.translate(X(me.x), Y(me.z)); c.rotate(-(me.yaw ?? 0) + Math.PI); youDart(c, 1.7); c.restore();
    }
    mapIcon(c, 'questfocus', X(at.x), Y(at.z) - 6, 74);
    const way = me ? ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west'][Math.round(Math.atan2(at.x - me.x, at.z - me.z) / (Math.PI / 4) + 8) % 8] : '';
    const by = near[0], where = by && by.d < 400 ? (by.d < 45 ? by.p.name : `Near ${by.p.name}`) : '';
    box.append(cv, el('p', '', esc([where, away < 12 ? 'You’re there' : `${away > 1500 ? (away / 1000).toFixed(1) + ' km' : Math.round(away) + ' m'} ${way} of you`].filter(Boolean).join(' · '))));
    return box;
  }

  private renderJournal(): void {
    const body = this.q('#journal-panel .body');
    const qs = this.ctx.quests();
    const known = (this.selQuest.startsWith('feats:') || Hud.JOURNAL.some((x) => x.pages.includes(this.selQuest))) || this.selQuest === 'none';
    if (this.selQuest === 'feats') this.selQuest = `feats:${this.ctx.feats()[0].group}`;
    if (!this.selQuest || (!known && !qs.some((q) => q.id === this.selQuest))) this.selQuest = (qs.find((q) => q.focus) ?? qs.find((q) => q.story && !q.done) ?? qs.find((q) => !q.done) ?? qs[0])?.id ?? 'places';
    const sec = this.jSection(this.selQuest), rows = this.journalRows(sec, qs);
    this.jEntries = rows.filter((r) => r.id).map((r) => r.id!);
    this.jLast[sec] = this.selQuest;
    // (the same page drawn again stays where you'd read to)
    const readTo = this.jShown === this.selQuest ? this.q('#journal-panel .jbody')?.scrollTop ?? 0 : 0;
    if (this.jShown !== this.selQuest) { this.jShown = this.selQuest; this.jSpread = 0; }
    const keep = (this.q('#journal-panel .jlist') as HTMLElement | null)?.scrollTop ?? 0;
    const daily = this.ctx.daily(), waiting = !daily.login.claimedToday || daily.writs.some((w) => !w.done);
    const tabs = el('div', 'tabs jtabs');
    for (const t of Hud.JOURNAL) {
      const b = el('button', 'tab' + (t.id === sec ? ' sel' : ''), `${glyph(t.gly)}<span>${t.name}</span>${t.id === 'today' && waiting ? '<i class="dot-new"></i>' : ''}`);
      b.addEventListener('click', () => this.jTab(t.id));
      tabs.append(b);
    }
    const list = el('div', 'jlist');
    // (a finished quest's page is reached from the list of them)
    const lit = this.jEntries.includes(this.selQuest) ? this.selQuest : 'finished';
    for (const r of rows) {
      if (!r.id) { list.append(el('h6', '', esc(r.head ?? ''))); continue; }
      const id = r.id, ji = el('div', `ji${id === lit ? ' sel' : ''} ${r.cls ?? ''}`, `<b>${esc(r.name ?? '')}${r.dot ? ' <i class="dot-new"></i>' : ''}</b><small>${esc(r.sub ?? '')}</small>`);
      ji.dataset.live = '1';
      ji.addEventListener('click', () => this.jPick(id));
      list.append(ji);
    }
    const page = el('div', 'jflow');
    if (this.selQuest === 'weekly') {
      // The week's commissions, and what's coming: the resets, the world bosses' next risings, the festivals
      const d = this.ctx.daily(), wk = d.weekly;
      const dh = (s: number) => (s >= 86_400 ? `${Math.floor(s / 86_400)}d ${Math.floor((s % 86_400) / 3600)}h` : `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`);
      const mm = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
      page.innerHTML = `<h4>This week</h4><div class="feat-sum">Three Charter commissions a week, the same for everyone. New ones in ${dh(wk.resetIn)}.${wk.bundleDone ? ' All three done this week.' : ` Finish all three for ${wk.bundle.marks} marks and a glyph.`}</div>`;
      for (const w of wk.writs) {
        const row = el('div', 'feat' + (w.done ? ' done' : ''));
        row.innerHTML = `<div class="ft"><b>${esc(w.name)}</b><span>${w.done ? 'Done' : `${w.have.toLocaleString()} / ${w.need.toLocaleString()}`}</span></div><div class="fd">${esc(w.desc)} ${w.marks} marks.</div>${w.done ? '' : `<div class="bar feat-bar"><i style="width:${Math.min(100, (w.have / w.need) * 100)}%"></i></div>`}`;
        page.append(row);
      }
      const bosses = (this.ctx.finder().bosses ?? []).slice().sort((a, b) => a.until - b.until);
      const now = new Date(), md = (m: number, d2: number) => new Date(Date.UTC(now.getUTCFullYear(), m - 1, d2));
      const fest = FESTIVALS.map((f) => {
        let from = md(f.from[0], f.from[1]), to = md(f.to[0], f.to[1]);
        if (to < from) to = new Date(Date.UTC(now.getUTCFullYear() + 1, f.to[0] - 1, f.to[1]));
        if (to.getTime() + 86_400_000 < now.getTime()) { from = new Date(Date.UTC(now.getUTCFullYear() + 1, f.from[0] - 1, f.from[1])); to = new Date(Date.UTC(now.getUTCFullYear() + 1 + (f.to[0] < f.from[0] ? 1 : 0), f.to[0] - 1, f.to[1])); }
        return { name: f.name, from, to, on: now >= from && now.getTime() <= to.getTime() + 86_400_000 };
      }).sort((a, b) => Number(b.on) - Number(a.on) || a.from.getTime() - b.from.getTime()).slice(0, 4);
      const day = (t: Date) => t.toLocaleDateString(undefined, { day: 'numeric', month: 'long', timeZone: 'UTC' });
      const cal = el('div', 'cal');
      cal.innerHTML = `<h5>Coming up</h5>`
        + `<div class="cal-row"><b>Writs</b><span>new in ${dh(d.resetIn)}</span></div><div class="cal-row"><b>Commissions</b><span>new in ${dh(wk.resetIn)}</span></div>`
        + (this.ctx.finder().gatherings ?? []).map((f) => `<div class="cal-row${f.until < 0 ? ' up' : ''}"><b>${esc(f.name)}</b><span>${f.until < 0 ? `lit now in ${esc(f.where)}, ${mm(-f.until)} left` : `lit in ${esc(f.where)} in ${f.until >= 3600 ? dh(f.until) : mm(f.until)}`}</span></div>`).join('')
        + bosses.map((b) => `<div class="cal-row${b.until < 0 ? ' up' : ''}"><b>${esc(b.name)}</b><span>${b.until < 0 ? `up now in ${esc(b.where)}, ${mm(-b.until)} left` : `rises in ${esc(b.where)} in ${mm(b.until)}`}</span></div>`).join('')
        + fest.map((f) => `<div class="cal-row${f.on ? ' up' : ''}"><b>${esc(f.name)}</b><span>${f.on ? `on now, until ${day(f.to)}` : `${day(f.from)} to ${day(f.to)}`}</span></div>`).join('');
      page.append(cal);
    } else if (this.selQuest === 'writs' || this.selQuest === 'login') {
      const d = this.ctx.daily();
      const h = Math.floor(d.resetIn / 3600), m = Math.floor((d.resetIn % 3600) / 60);
      if (this.selQuest === 'writs') {
        page.innerHTML = `<h4>Charter writs</h4><div class="feat-sum">Three a day, the same for everyone. New ones in ${h}h ${m}m.${d.bundleDone ? ' All three done today.' : ` Finish all three for a bundle on top: <img class="ric" src="${COIN_ICON()}" alt="">${d.bundle.marks} marks and one of ${d.bundle.items.map((it) => `<img class="ric" src="${itemIcon(it)}" alt="" title="${esc(ITEMS[it]?.name ?? it)}">`).join('')}`}</div>`;
        for (const w of d.writs) {
          const row = el('div', 'feat' + (w.done ? ' done' : ''));
          row.innerHTML = `<div class="ft"><b>${esc(w.name)}</b><span>${w.done ? 'Done' : `${w.have.toLocaleString()} / ${w.need.toLocaleString()}`}</span></div><div class="fd">${esc(w.desc)}</div>${w.done ? '' : `<div class="bar feat-bar"><i style="width:${Math.min(100, (w.have / w.need) * 100)}%"></i></div>`}<div class="fr"><img class="ric" src="${COIN_ICON()}" alt="">${w.marks} marks and experience</div>`;
          page.append(row);
        }
      } else {
        const L = d.login;
        const WHAT: Record<string, string> = { dye: 'The month’s dye', furn: 'For your house', pet: 'A pet', mount: 'The month’s mount' };
        page.innerHTML = `<h4>${esc(L.name)}</h4><div class="feat-sum">${esc(L.line)} One reward for each day you play (${L.count} of ${L.track.length} taken). Every month has its own calendar, and it comes round again next year.${L.catchUp && L.count < L.track.length ? ' <b>It’s the month’s last week: you can take two a day to catch up.</b>' : ''}</div>
          <div class="cal-stand">${L.standouts.map((x) => `<div class="cal-big${x.what === 'mount' ? ' mount' : ''}${L.count >= x.day ? ' got' : ''}" title="${esc(ITEMS[x.item]?.desc ?? '')}"><img src="${itemIcon(x.item)}" alt=""><span><small>Day ${x.day} · ${WHAT[x.what]}</small><b>${esc(ITEMS[x.item]?.name ?? x.item)}</b></span></div>`).join('')}</div>`;
        const grid = el('div', 'login-grid');
        L.track.forEach((r, i) => {
          const cell = el('div', 'lday' + (i < L.count ? ' got' : '') + (i === L.count && !L.claimedToday ? ' today' : '') + (r.rare ? ' rare' : ''));
          const ic = r.items.length ? itemIcon(r.items[0][0]) : COIN_ICON();
          cell.innerHTML = `<small>Day ${i + 1}</small><img class="lico" src="${ic}" alt=""><span>${esc(r.label)}</span>`;
          if (r.items.length) cell.title = ITEMS[r.items[0][0]]?.desc ?? '';
          grid.append(cell);
        });
        page.append(grid);
        const claim = el('button', 'btn' + (L.claimedToday ? ' ghost' : ''), L.count >= L.track.length ? 'All taken this month' : L.claimedToday ? `Come back in ${h}h ${m}m` : `Claim day ${L.count + 1}`) as HTMLButtonElement;
        claim.disabled = L.claimedToday || L.count >= L.track.length;
        claim.classList.add('claim');
        claim.addEventListener('click', () => { this.ctx.claimLogin(); this.renderJournal(); });
        page.append(claim);
      }
    } else if (this.selQuest === 'festival') {
      const fv = this.ctx.festival();
      const on = fv.on;
      page.innerHTML = on
        ? `<h4>${esc(on.name)}</h4><div class="feat-sum">On until ${esc(on.closes)}. ${esc(on.blurb)}</div>
          <div class="feat${on.writ.done ? ' done' : ''}"><div class="ft"><b>Festival writ: ${esc(on.writ.name)}</b><span>${on.writ.done ? 'Done' : `${on.writ.have.toLocaleString()} / ${on.writ.need.toLocaleString()}`}</span></div><div class="fd">${esc(on.writ.desc)}</div>${on.writ.done ? '' : `<div class="bar feat-bar"><i style="width:${Math.min(100, (on.writ.have / on.writ.need) * 100)}%"></i></div>`}<div class="fr"><img class="ric" src="${itemIcon(on.token)}" alt="">8 ${esc(on.tokenName)} and <img class="ric" src="${COIN_ICON()}" alt="">20 marks · a new one every day</div></div>
          <div class="feat"><div class="ft"><b><img class="tok" src="${itemIcon(on.token)}" alt=""> ${on.have} ${esc(on.tokenName)}</b></div><div class="fd">Creatures drop them while the festival's on (big ones always do). Spend them at the festival stall beside any Charter Post: the pennant on your map.</div></div>`
        : `<h4>Festivals</h4><div class="feat-sum">No festival is on just now. They come round every year on the same days, for everyone.</div>`;
      for (const x of fv.extra ?? []) page.append(el('div', 'feat', `<div class="ft"><b>${esc(x.title)}</b></div><div class="fd">${esc(x.text)}</div>`));
      page.append(el('h5', 'feat-group', 'The festival year'));
      for (const y of fv.year) page.append(el('div', 'feat' + (y.on ? ' done' : ''), `<div class="ft"><b>${esc(y.name)}</b><span>${y.on ? 'On now' : esc(y.when)}</span></div>`));
    } else if (this.selQuest === 'calling') {
      const tv = this.ctx.talents();
      const tal = (d: (typeof tv.trees)[number]['talents'][number]) => { const full = d.rank >= d.ranks; return `<button class="tal${full ? ' got' : d.rank ? ' part' : ''}${!full && !d.why ? ' can' : ''}${!full && d.why ? ' no' : ''}${d.capstone ? ' cap' : ''}" data-tal="${d.id}" title="${esc(full ? 'Every rank learned' : d.why ?? 'Click to learn a rank')}"><b>${esc(d.name)}</b><span>${d.ranks > 1 ? 'Each rank: ' : ''}${esc(d.desc)}</span><i>${d.capstone ? (full ? 'Capstone · learned' : 'Capstone') : `Rank ${d.rank} of ${d.ranks}`}</i></button>`; };
      if (this.talTree < 0 || this.talTree >= tv.trees.length) this.talTree = tv.trees.reduce((b, t, i) => (t.spent > tv.trees[b].spent ? i : b), 0);
      const tabs = `<div class="ttabs">${tv.trees.map((t, i) => `<button class="ttab${i === this.talTree ? ' on' : ''}" data-ttab="${i}">${esc(t.name)}<em>${t.spent}</em></button>`).join('')}</div>`;
      const tree = (t: (typeof tv.trees)[number]) => `<div class="ttree"><div class="tdesc">${esc(t.desc)} <b>Wants ${t.bar.map(esc).join(' and ')} on the bar.</b></div>${[0, 1, 2, 3, 4, 5].map((k) => `<div class="ttier${t.spent < k * t.gate ? ' shut' : ''}"><u>${k ? `Tier ${k + 1} · opens at ${k * t.gate} points in ${esc(t.name)}` : 'Tier 1'}</u><div class="trow">${t.talents.filter((d) => d.tier === k).map(tal).join('')}</div></div>`).join('')}</div>`;
      const bv = this.ctx.bar();
      const sk = (s: SkillDef, key: string, extra = '') => `<button class="bsk${extra}" data-u="${s.id}" title="${esc(s.desc)}"><img src="${abilityIcon(s.icon)}" alt=""><span><b>${key ? key + ' · ' : ''}${esc(s.name)}${s.aim ? ' <i>aimed</i>' : ''}</b><small>${esc(s.desc)} ${s.cd >= 2 ? `(${s.cd} s)` : ''}</small></span></button>`;
      page.innerHTML = `<h4>Your bar</h4><div class="feat-sum">Keys 1 to 3 are your weapon's: Strike, then two that depend on the weapon in your hand (Cleave and a third for a sword). Then your calling's heal (4), its signature (5), two utilities you choose (6 and 7) and its elite (8). They come as you level: Cleave at 2, the heal at 3, the signature at 4, the weapon skill at 6, the utilities at 8 and 12, the elite at 16. Aimed skills land where the cursor points. Click a utility or an elite to put it on the bar, out of a fight.</div>
        <div class="bar-pick">${sk(bv.weapon, '3')}${sk(bv.heal, '4')}${sk(bv.signature, '5')}${bv.pool.map((s) => sk(s, bv.chosen.includes(s.id) ? String(6 + bv.chosen.indexOf(s.id)) : '', (bv.chosen.includes(s.id) ? ' on' : ' off') + (bv.cross.includes(s.id) ? ' cross' : ''))).join('')}${bv.elites.map((s) => sk(s, s.id === bv.elite.id ? '8' : '', (s.id === bv.elite.id ? ' on' : ' off') + ' elite')).join('')}</div><div class="bar-msg"></div>
        <h4>Your calling</h4>${this.ctx.callingFree()
          ? `<div class="feat-sum">A calling is for life now. Because yours was chosen when callings could still be changed, you may change it once more, out of a fight.</div><div class="callings">${CALLINGS.map((c) => callingCard(c, c.id === this.ctx.calling())).join('')}</div>`
          : `<div class="callings">${CALLINGS.filter((c) => c.id === this.ctx.calling()).map((c) => callingCard(c, true)).join('')}</div>`}
        <div class="feat-sum">${((ap) => ap ? `<b>Apprenticed to ${esc(ap.master)}</b> (${esc(ap.name)}): one of their skills, marked above, can take your second utility key.` : `<b>Apprenticeship.</b> Your calling is for life, but from level 25 a master of another calling will teach you their skills, for 500 marks: one can take your second utility key. Hugh Caddick at the Waystation toll (Warden), Bet Hollis in the Harrowgate slag yard (Reaver), Tobias Fenwick at the Glass Kirk (Kindler), Jabez Thackery at Fellers' Camp (Pathfinder), Rosalind Eyre at Kelderby (Wizard).`)(this.ctx.apprentice())}</div><div class="calling-msg"></div>
        <h4 class="tal-h">Talents <span>${tv.points} of ${tv.total} points to spend</span><button class="btn tal-open">Open the talent trees (T)</button></h4>
        <div class="feat-sum">${tv.trees.map((t) => `<b>${esc(t.name)}</b> ${t.spent}`).join(' · ')}. Three trees, one for each way of playing ${esc(tv.calling.name)}; three builds to switch between out of a fight.</div>`;
      void tabs; void tree;
      page.querySelector('.tal-open')?.addEventListener('click', () => { this.show('talents'); });
      // An elite: the one chosen takes key 8
      page.querySelectorAll<HTMLElement>('.bsk.elite').forEach((b) => b.addEventListener('click', () => {
        if (b.dataset.u === bv.elite.id) return;
        const why = this.ctx.setElite(b.dataset.u!);
        this.ctx.sfx('click');
        if (why) page.querySelector('.bar-msg')!.textContent = why; else this.renderJournal();
      }));
      page.querySelectorAll<HTMLElement>('.bsk.on:not(.elite), .bsk.off:not(.elite)').forEach((b) => b.addEventListener('click', () => {
        // Swap a utility in: it takes the place of the one chosen longest ago that isn't it
        const id = b.dataset.u!, cur = bv.chosen;
        if (cur.includes(id)) return;
        const why = this.ctx.setUtilities([...cur.slice(1), id]);
        this.ctx.sfx('click');
        if (why) page.querySelector('.bar-msg')!.textContent = why; else this.renderJournal();
      }));
      // Learning keeps your place on the page
      const again = () => { const sc = page.scrollTop; this.renderJournal(); const pg = this.q('#journal-panel .jbody'); if (pg) pg.scrollTop = sc; };
      page.querySelectorAll<HTMLElement>('[data-ttab]').forEach((b) => b.addEventListener('click', () => { this.talTree = Number(b.dataset.ttab); this.ctx.sfx('click'); again(); }));
      page.querySelectorAll<HTMLElement>('[data-tal]').forEach((b) => b.addEventListener('click', () => {
        const why = this.ctx.learnTalent(b.dataset.tal!);
        if (why) page.querySelector('.tal-msg')!.textContent = why; else again();
      }));
      page.querySelector('.tal-reset')?.addEventListener('click', () => { const why = this.ctx.resetTalents(); if (why) page.querySelector('.calling-msg')!.textContent = why; else this.renderJournal(); });
      page.querySelectorAll<HTMLElement>('[data-calling]').forEach((b) => b.addEventListener('click', () => {
        const why = this.ctx.setCalling(b.dataset.calling as CallingId);
        this.ctx.sfx('click');
        if (why) page.querySelector('.calling-msg')!.textContent = why;
        else this.renderJournal();
      }));
    } else if (this.selQuest === 'sofar') {
      const sf = this.ctx.storySoFar(), films = this.ctx.cines();
      page.innerHTML = '<h4>The story so far</h4>' + (sf.short ? `<div class="sofar-short">${esc(sf.short)}</div>` : '');
      if (sf.known.length) {
        page.append(el('h5', 'feat-group', 'What we know'));
        const ul = el('ul', 'sofar-known');
        for (const k of sf.known) ul.append(el('li', '', esc(k)));
        page.append(ul);
      }
      // Newest act first, and its chapters newest first: the last thing that happened is what you most want
      for (const a of [...sf.acts].reverse()) {
        page.append(el('h5', 'feat-group', esc(a.title)));
        for (const c of [...a.chapters].reverse()) {
          const row = el('div', 'sofar-ch');
          row.innerHTML = `<b>${c.n}. ${esc(c.title)}</b><p>${esc(c.text)}</p>`;
          for (const v of films.filter((x) => x.quest === c.quest)) { const b = el('button', 'cn-again btn ghost', `Watch again: ${esc(v.title)}`); b.addEventListener('click', () => { this.ctx.sfx('click'); this.ctx.watchCine(v.id); }); row.append(b); }
          page.append(row);
        }
      }
    } else if (this.selQuest === 'finished') {
      const done = qs.filter((q) => q.done);
      page.innerHTML = `<h4>Finished quests</h4><div class="feat-sum">${done.length} behind you. Pick one to read how it went.</div>`;
      for (const [head, some] of [['The main story', done.filter((q) => q.story)], ['Side quests', done.filter((q) => !q.story)]] as const) {
        if (!some.length) continue;
        page.append(el('h5', 'feat-group', head));
        for (const q of some) { const row = el('button', 'jdone', esc(q.name)); row.addEventListener('click', () => this.jPick(q.id)); page.append(row); }
      }
    } else if (this.selQuest === 'chron' || this.selQuest === 'chronTalk' || this.selQuest === 'chronOld') {
      // The realm's own book (data/chronicle.ts): what's known, what's said, and what was written down a long time ago
      const v = this.ctx.chronicle(), line = (t: string, a?: string, mine = false) => `<div class="bz${mine ? ' mine' : ''}"><div class="bz-how">${esc(t)}</div>${a ? `<div class="bz-note">${esc(a)}</div>` : ''}</div>`;
      if (this.selQuest === 'chron') page.innerHTML = `<h4>What’s happened</h4><div class="feat-sum">${v.live ? 'The same book for everybody in the realm. The first three to do anything worth the ink are in it, and they stay in it.' : 'The realm isn’t answering, so there’s only what you’ve already read.'}</div>` + (v.days.map((d) => `<h5 class="bz-region">${esc(d.day)}</h5>` + d.lines.map((l) => line(l.text, l.aside, l.mine)).join('')).join('') || '<div class="bz-note">There’s a date at the top of the page, and a blot.</div>');
      else if (this.selQuest === 'chronTalk') page.innerHTML = `<h4>What people say</h4><div class="feat-sum">It’s in pencil, and there aren’t any names. It gets bigger the longer it’s left.</div>` + (v.tales.map((t) => line(`“${t}”`)).join('') || '<div class="bz-note">Nobody’s said a thing. That’s suspicious in itself.</div>');
      else page.innerHTML = `<h4>Old accounts</h4><div class="feat-sum">What the old book says, and what somebody said when they were asked.${v.more ? ` There ${v.more === 1 ? 'is one more' : `are ${v.more} more`}, about places you haven’t been.` : ''}</div>` + v.old.map((a) => `<div class="bz"><div class="bz-head"><b>${esc(a.title)}</b><span>${esc(a.when)}</span></div><div class="bz-how">${esc(a.book)}</div><div class="bz-how"><span>${esc(a.who)}:</span> “${esc(a.said)}”</div>${a.aside ? `<div class="bz-note">${esc(a.aside)}</div>` : ''}</div>`).join('');
    } else if (this.selQuest === 'library') {
      const shelves = this.ctx.library();
      const all = shelves.flatMap((x) => x.books), have = all.filter((b) => b.read).length;
      // A bookcase: the ones you've found stand on it, spine out, and the gaps say where the others were left
      page.innerHTML = `<h4>Library</h4><div class="feat-sum">${have} of ${all.length} found. People left them by the places they’re about. Take one down to read it again.${have < all.length ? ' Point at a gap to see where the book was left.' : ' That’s every one there is.'}</div><div class="lib-say"></div>`;
      const say = page.querySelector('.lib-say') as HTMLElement, tell = (t: string) => { say.textContent = t; };
      for (const sh of shelves) {
        const got = sh.books.filter((b) => b.read).length, sec = el('div', 'lib-shelf'), row = el('div', 'lib-row'); sec.append(el('h5', '', `${esc(sh.shelf)}<small>${got} of ${sh.books.length}</small>`), row);
        sh.books.forEach((b, i) => {
          const o = el('button', 'lib-book' + (b.read ? '' : ' gap') + (b.slim ? ' slim' : ''), b.read ? `<span>${esc(b.title.replace(/ \((a copy|a broadside|Rejected)\)$/, '').replace(/^Mabel Gout, Highwaywoman\. |^Mabel Gout\. /, ''))}</span>` : '<span>?</span>') as HTMLButtonElement;
          const r = Math.abs(Math.sin(i * 12.9 + b.id.length * 4.1)); o.style.cssText = `--cover:${b.cover};--tall:${Math.round(118 + r * 16)}px${i && i === sh.books.length - 1 && b.read && r > 0.5 ? ';rotate:-4deg;transform-origin:0 100%' : ''}`; o.setAttribute('aria-label', b.read ? b.title : `Not found yet. Somewhere near ${b.where}`);
          const word = b.read ? b.title : `Not found yet. It’s somewhere near ${b.where}.`; o.addEventListener('pointerenter', () => tell(word)); o.addEventListener('focus', () => tell(word));
          o.addEventListener('click', () => { tell(word); if (!b.read) return; this.ctx.readBook(b.id); });
          row.append(o);
        });
        page.append(sec);
      }
    } else if (this.selQuest === 'factions') {
      const rows = this.ctx.factions();
      page.innerHTML = '<h4>Factions</h4><div class="feat-sum">Companies you can join, each with its own hall, people and storyline. Every chapter of a storyline raises your rank; the last gives a title.</div>';
      for (const f of rows) {
        const row = el('div', 'feat' + (f.rankIdx === f.ranks.length - 1 ? ' done' : ''));
        const pct = f.rankIdx < 0 ? 0 : ((f.rankIdx + 1) / f.ranks.length) * 100;
        row.innerHTML = `<div class="ft"><b>${esc(f.name)}</b><span>${f.rank ? esc(f.rank) : f.open ? 'Not joined' : 'Not yet open'}</span></div><div class="fd">${esc(f.blurb)}</div>`
          + (f.rankIdx >= 0 ? `<div class="bar feat-bar"><i style="width:${pct}%"></i></div><div class="fd">${esc(f.ranks.join(' · '))}</div>` : '')
          + `<div class="fd"><b>${esc(f.where)}.</b> ${esc(f.rankIdx >= 0 ? f.next ?? 'You have risen as high as it goes.' : f.join)}</div>`;
        page.append(row);
      }
    } else if (this.selQuest === 'character') {
      // Alignment, traits, regard, people, decisions (data/morality.ts; the owner's brief, docs/briefs/morality.md 9)
      const c = this.ctx.character();
      const pos = ((c.align + 100) / 200) * 100;
      page.innerHTML = '<h4>Character</h4><div class="feat-sum">Who you have become, by what you have done. Nothing here is fixed: a hero can fall, and anyone can come back.</div>'
        + `<div class="align-card"><div class="ft"><b>${esc(c.band)}</b><span>${c.align > 0 ? '+' : ''}${c.align}</span></div>`
        + `<div class="align-scale"><i class="ev"></i><i class="bad"></i><i class="nt"></i><i class="gd"></i><i class="hr"></i><b style="left:${pos}%"></b></div>`
        + '<div class="align-names"><span>Evil</span><span>Bad</span><span>Neutral</span><span>Good</span><span>Heroic</span></div>'
        + `<div class="fd">${esc(c.blurb)}</div></div>`
        + '<h5>Temperament</h5><div class="trait-grid">' + c.traits.map((t) => `<div><span>${esc(t.name)}</span><b>${esc(t.word)}</b></div>`).join('') + '</div>'
        + '<h5>Major decisions</h5>' + (c.decisions.length ? c.decisions.map((d) => `<div class="fd moral-line">${esc(d)}</div>`).join('') : '<div class="fd">None yet. They will come.</div>')
        + '<h5>Regard</h5>' + (c.regard.length ? c.regard.map((r) => `<div class="feat"><div class="ft"><b>${esc(r.name)}</b><span>${esc(r.word)}</span></div><div class="bar feat-bar regard${r.value < 0 ? ' neg' : ''}"><i style="width:${Math.abs(r.value)}%"></i></div></div>`).join('') : '<div class="fd">No kingdom, town or company has made up its mind about you yet.</div>')
        + (c.people.length ? '<h5>People</h5>' + c.people.map((p) => `<div class="ft moral-person"><b>${esc(p.name)}</b><span>${esc(p.word)}</span></div>`).join('') : '')
        + (c.history.length ? '<h5>What you have done</h5>' + c.history.map((d) => `<div class="fd moral-line">${esc(d)}</div>`).join('') : '');
    } else if (this.selQuest === 'standing') {
      const rows = this.ctx.standing();
      page.innerHTML = '<h4>Standing</h4><div class="feat-sum">How well each region knows you. Its quests, parish tasks, events, rares, world boss and group dungeon all count. Trusted takes 5% off its traders\' prices, Honoured 10% and Revered 15%, and Revered gives a title.</div>';
      for (const r of rows) {
        const row = el('div', 'feat' + (r.next ? '' : ' done'));
        const pct = r.next ? Math.min(100, ((r.points - r.from) / Math.max(1, r.next.at - r.from)) * 100) : 100;
        const pc = (n: number) => `${Math.round(n * 100)}% off`;
        row.innerHTML = `<div class="ft"><b>${esc(r.name)}</b><span>${esc(r.rank)}${r.off ? ' · ' + pc(r.off) : ''}</span></div>`
          + (r.next ? `<div class="bar feat-bar"><i style="width:${pct}%"></i></div><div class="fd">${r.points.toLocaleString()} of ${r.next.at.toLocaleString()} to ${esc(r.next.name)}${r.next.off ? ` (${pc(r.next.off)})` : ''}</div>` : `<div class="fd">${r.points.toLocaleString()} standing: as high as it goes.</div>`);
        page.append(row);
      }
    } else if (this.selQuest === 'garden') {
      // The farming journal (docs/briefs/farming-cozy.md, 13): what you've grown, your best of each, the colours, the hearts
      const v = this.ctx.gardenView(), grade = ['plain', 'fine', 'prize'];
      page.innerHTML = `<h4>Garden</h4><div class="feat-sum">${v.totals.map(([k, n]) => `${esc(k)}: <b>${n.toLocaleString()}</b>`).join(' · ')}</div>`;
      page.append(el('h5', 'feat-group', 'The season\'s show at Hollin Ford'));
      { const row = el('div', 'feat'); row.innerHTML = `<div class="fd">${v.show.map((c) => `${esc(c.name)}: ${c.place ? ['', 'first', 'second', 'third'][c.place] : c.today ? 'entered today' : '–'}`).join(' · ')}. Four firsts in a season win the cup.</div>`; page.append(row); }
      if (v.animals.length) {
        page.append(el('h5', 'feat-group', 'The yard'));
        for (const a of v.animals) { const row = el('div', 'feat'); row.innerHTML = `<div class="ft"><b>${esc(a.name)}</b><span>${esc(a.word)}</span></div><div class="bar feat-bar"><i style="width:${a.heart}%"></i></div>`; page.append(row); }
      }
      page.append(el('h5', 'feat-group', 'Flower colours'));
      for (const c of v.colours) { const row = el('div', 'feat' + (c.found.length === c.of ? ' done' : '')); row.innerHTML = `<div class="ft"><b>${esc(c.name)}</b><span>${c.found.length} of ${c.of}</span></div><div class="fd">${c.found.length ? esc(c.found.join(', ')) : 'None grown yet.'}</div>`; page.append(row); }
      page.append(el('h5', 'feat-group', 'What you\'ve grown'));
      if (!v.grown.length) page.append(el('div', 'feat', '<div class="fd">Nothing yet. A hoe, a seed and some water: Bertram Sowerby at Hollin Ford sells all three.</div>'));
      for (const c of v.grown) { const row = el('div', 'feat'); row.innerHTML = `<div class="ft"><b>${esc(c.name)}</b><span>${c.n.toLocaleString()} · best ${grade[c.best]}</span></div>`; page.append(row); }
    } else if (this.selQuest === 'trade') {
      this.tradePage(page);
    } else if (this.selQuest.startsWith('feats:')) {
      const one = this.selQuest.slice(6);
      const fs = this.ctx.feats();
      const done = fs.filter((f) => f.done).length, pts = fs.filter((f) => f.done).reduce((a, f) => a + (f.points ?? 0), 0), all = fs.reduce((a, f) => a + (f.points ?? 0), 0);
      // (owner 2026-11-14: "add achievements with unlockables": points, dyes to unlock, and some kept hidden till they're done)
      page.innerHTML = `<h4>${esc(one)}</h4><div class="feat-sum"><b class="ach-pts">${pts.toLocaleString()}</b> of ${all.toLocaleString()} points in all · ${done} of ${fs.length} done. Each pays out once and gives a title to wear; some unlock a dye.</div>`;
      {
        // (what's nearest done first, then what's done, then what's hidden)
        const near = (f: FeatView) => (f.done ? -1 : f.hidden ? -2 : f.have / f.need);
        for (const f of fs.filter((x) => x.group === one).sort((a, b) => near(b) - near(a))) {
          if (f.hidden && !f.done) { page.append(el('div', 'feat ach-hidden', '<div class="ft"><b>Hidden</b><span>?</span></div><div class="fd">Something to find out by doing it.</div>')); continue; }
          const row = el('div', 'feat' + (f.done ? ' done' : ''));
          const pct = Math.min(100, (f.have / f.need) * 100);
          row.innerHTML = `<div class="ft"><b>${esc(f.name)}</b><span>${f.done ? 'Done' : `${Math.min(f.have, f.need).toLocaleString()} / ${f.need.toLocaleString()}`}</span></div>
            <div class="fd">${esc(f.desc)}</div>
            ${f.done ? '' : `<div class="bar feat-bar"><i style="width:${pct}%"></i></div>`}
            <div class="fr"><span class="ach-p">${f.points ?? 0} pts</span> <img class="ric" src="${COIN_ICON()}" alt="">${f.marks} marks · title <i>${esc(f.title)}</i>${f.dye ? ` · dye <span class="ach-dye" style="background:${f.dye[0]}"></span> ${esc(f.dye[1])}` : ''}${f.done ? ` <button class="btn sm${f.worn ? ' on' : ''}" data-t="${f.id}">${f.worn ? 'Worn' : 'Wear'}</button>` : ''}</div>`;
          row.querySelector('button')?.addEventListener('click', () => { this.ctx.wearTitle(f.worn ? null : f.id); this.renderJournal(); });
          page.append(row);
        }
      }
    } else if (this.selQuest === 'bestiary') {
      // Every creature of the wilds by where it lives: met ones by name, the rest a hint; each part of an
      // entry opens at so many kills (data/bestiary.ts)
      const v = this.ctx.bestiary();
      const met = v.entries.filter((e) => e.kills > 0).length;
      const groups = new Map<string, BestiaryEntry[]>();
      for (const e of v.entries) { const k = e.where[0] ?? 'The wilds'; groups.set(k, [...(groups.get(k) ?? []), e]); }
      const part = (open: boolean, need: number, html: string) => (open ? html : `<div class="bz-locked">Kill ${need} to learn more</div>`);
      page.innerHTML = `<h4>Bestiary</h4><div class="feat-sum">${met} of ${v.entries.length} met. One kill writes an entry; ten tell you how it fights and what it leaves; fifty, what the hunters say.</div>`
        + [...groups.entries()].map(([region, list]) => `<h5 class="bz-region">${esc(region)}</h5>${((u) => (u.length ? `<div class="bz unmet"><div class="bz-head"><b>${u.length === 1 ? 'One' : u.length} you haven’t met</b><span>level ${[...new Set([Math.min(...u.map((e) => e.level)), Math.max(...u.map((e) => e.level))])].join(' to ')}</span></div></div>` : ''))(list.filter((e) => !e.kills))}${list.filter((e) => e.kills).map((e) => {
          const next = v.tiers.find((t) => t > e.kills);
          return `<div class="bz"><div class="bz-head"><b>${esc(e.name)}</b><span>level ${e.level} · ${e.kills.toLocaleString()} killed${next ? ` · ${next - e.kills} to the next` : ''}</span></div>`
            + `<div class="bz-where">${esc(e.where.join(', '))}</div>`
            + part(e.kills >= v.tiers[1], v.tiers[1], `<div class="bz-how">${esc(e.how)}${e.loot.length ? ` <span>Leaves: ${esc(e.loot.join(', '))}.</span>` : ''}</div>`)
            + part(e.kills >= v.tiers[2], v.tiers[2], e.note ? `<div class="bz-note">${esc(e.note)}</div>` : '<div class="bz-note">Nobody\'s told you anything about these worth repeating.</div>')
            + '</div>';
        }).join('')}`).join('');
    } else if (this.selQuest === 'people') {
      // Everybody you've stopped to talk to, by where they live (Game.peopleView)
      const v = this.ctx.people();
      page.innerHTML = `<h4>People</h4><div class="feat-sum">${v.total ? `${v.total === 1 ? 'One person' : `${v.total} people`} you’ve stopped and talked to.${v.heard ? ` You’ve listened to ${v.heard} of ${v.talks} conversations that weren’t with you.` : ''}` : 'Stop and talk to somebody, and they’ll be written down here: who they are, who they belong to, and what they’ve heard about you.'}</div>`
        + v.towns.map((t) => `<h5 class="bz-region">${esc(t.town)}</h5>${t.news ? `<p class="jtalk">What they’re saying here: you ${esc(t.news)}.</p>` : ''}${t.people.map((p) => `<div class="bz jwho"><div class="bz-head"><b>${esc(p.name)}</b><span>${esc(p.mood)}</span></div>${p.title ? `<div class="bz-where">${esc(p.title)}</div>` : ''}${p.has ? `<div class="bz-how">${esc(p.has)}</div>` : ''}${p.ties ? `<div class="bz-how">${esc(p.ties)}.</div>` : ''}${p.heard ? `<div class="bz-note">${esc(p.heard)}</div>` : ''}</div>`).join('')}`).join('');
    } else if (this.selQuest === 'votes') {
      this.votesPage(page);
    } else if (this.selQuest === 'families') {
      this.familiesPage(page);
    } else if (this.selQuest === 'markets') {
      // Who's short of what (data/trade.ts)
      const v = this.ctx.markets();
      page.innerHTML = `<h4>Markets</h4><div class="feat-sum">What they’re short of, in the lands you’ve been to. Any trader there pays a third over for it, till you’ve brought thirty. Bring a land too much of anything else, and it pays less for a day or two.</div>`
        + v.map((m) => `<div class="bz jwho"><div class="bz-head"><b>${esc(m.land)}</b><span>${esc(m.left)}</span></div><div class="bz-how">Short of ${esc(m.what)}. ${esc(m.why)}.</div><div class="bz-note">${m.got ? 'You’ve some of that in your pack.' : `Try ${esc(m.towns)}.`}</div></div>`).join('')
        + (v.length ? '' : '<p class="jtalk">Nobody’s short of anything just now. Give it an hour or two.</p>');
    } else if (this.selQuest === 'manners') {
      // How they say hello, and what you don't do (game/Manners.ts)
      const v = this.ctx.manners();
      page.innerHTML = `<h4>Manners</h4><div class="feat-sum">${v.rows.length ? 'How they say hello, town by town, and what’s best not done. Say it to eight people, and they’ll stop counting you as a visitor.' : 'Every town says hello in its own way, and every town has something you don’t do. Walk about, and watch what people do as you go by.'}</div>`
        + v.rows.map((r) => `<div class="bz jwho"><div class="bz-head"><b>${esc(r.place)}</b><span>${esc(r.word)}</span></div>${r.how ? `<div class="bz-how">${esc(r.how)}${r.why ? ` ${esc(r.why)}` : ''}</div>` : ''}<div class="bz-note">${r.not ? `Never: ${esc(r.not.charAt(0).toLowerCase() + r.not.slice(1))} ${esc(r.whyNot)}` : 'There’s something you don’t do here. Nobody’s told you what.'}</div></div>`).join('')
        + (v.more ? `<p class="jtalk">${v.more === 1 ? 'One town' : `${v.more} towns`} you haven’t watched yet.</p>` : '');
    } else if (this.selQuest === 'hearsay') {
      // What you've been told about, and what only some weather shows you (data/hearsay.ts, data/skyScenes.ts)
      const v = this.ctx.hearsay();
      page.innerHTML = `<h4>Hearsay</h4><div class="feat-sum">${v.to.length ? 'Places you’ve been told about, and not been to. They’re marked on your map.' : 'Stop and talk to people. Now and then they’ll tell you about somewhere.'}${v.found ? ` You’ve found ${v.found === 1 ? 'one' : v.found} so far.` : ''}</div>`
        + v.to.map((t) => `<div class="bz jwho"><div class="bz-head"><b>${esc(t.name)}</b><span>${t.away > 1500 ? (t.away / 1000).toFixed(1) + ' km' : Math.round(t.away) + ' m'}</span></div><div class="bz-where">${esc(t.land)}</div><div class="bz-how">${esc(t.who)} told you.</div></div>`).join('')
        + (v.sky.length ? `<h5 class="bz-region">When the weather’s right<small>${v.sky.filter((s) => s.seen).length} of ${v.scenes} seen</small></h5>` + v.sky.map((s) => `<div class="bz jwho"><div class="bz-head"><b>${s.seen ? esc(s.name) : esc(s.land)}</b><span>${esc(s.word)}</span></div>${s.seen ? `<div class="bz-where">${esc(s.land)}</div><div class="bz-how">${esc(s.text).replace(/\n+/g, '<br>')}</div>` : `<div class="bz-how">“${esc(s.name)}”</div><div class="bz-note">${esc(s.who)} told you.</div>`}</div>`).join('') : '');
    } else if (this.selQuest === 'places') {
      // By country: the names of what you've found there, and how much is still out there
      const found = new Set(this.ctx.save.discovered), all = places(), spots = all.filter((p) => p.kind === 'place');
      const by = new Map<string, typeof spots>();
      for (const p of spots) { const k = 'region:' + regionAt(p.x, p.z).a; by.set(k, [...(by.get(k) ?? []), p]); }
      const regions = all.filter((p) => p.kind === 'region'), been = regions.filter((r) => found.has(r.id) || by.get(r.id)?.some((p) => found.has(p.id))), left = regions.filter((r) => !been.includes(r));
      page.innerHTML = `<h4>Places found</h4><div class="feat-sum">${spots.filter((p) => found.has(p.id)).length} of ${spots.length} places, in ${been.length} of ${regions.length} countries.</div>${been.map((r) => {
        const here = by.get(r.id) ?? [], got = here.filter((p) => found.has(p.id)), rest = here.length - got.length;
        return `<div class="jland"><h5 class="bz-region">${esc(r.name)}<small>${esc(r.sub)}</small></h5>${got.map((p) => `<span class="jspot"><img src="${mapIconUrl(MAP_TOWNS.has(p.id) ? townIcon(p.id) : placeIcon(p), 48)}" alt="">${esc(p.name)}</span>`).join('')}${rest ? `<em>${rest === 1 ? 'One place' : `${rest} places`} still to find</em>` : here.length ? '<em>Everything found</em>' : ''}</div>`;
      }).join('')}${left.length ? `<div class="jland"><h5 class="bz-region">Not been to yet</h5><p>${left.length === 1 ? 'One country' : `${left.length} countries`} you’ve never set foot in. The map shows where their coasts lie.</p></div>` : ''}`;
    } else {
      const q = qs.find((x) => x.id === this.selQuest);
      if (q) this.questControls = q;
      if (q) {
        const kind = q.done ? 'Finished' : q.story ? 'The main story' : q.id.startsWith('lead:') ? 'Somewhere to start' : 'Side quest';
        page.innerHTML = `<div class="jkind${q.story ? ' story' : ''}">${kind}</div><h4>${esc(q.name)}</h4><div class="jnotes">${esc(q.notes)}</div>`
          + (q.objectives.length ? `<div class="objs">${q.objectives.map((o) => `<div class="${o.done ? 'done' : ''}">${esc(o.text)}${o.dist !== undefined && !o.done ? ` <small>${o.dist > 1500 ? (o.dist / 1000).toFixed(1) + ' km' : Math.round(o.dist) + ' m'}</small>` : ''}</div>`).join('')}</div>` : '')
          + (q.done ? '<div class="objs"><div class="done">Done</div></div>' : '');
        if (!q.done && !q.id.startsWith('lead:')) page.append(this.questButtons(q));
        const chart = q.done ? null : this.questChart(q);
        if (chart) page.append(chart);
        else if (!q.done) page.append(el('div', 'jnowhere', `${glyph('journal')}<p>Nobody’s marked this one on a map. Go by what you’ve been told.</p>`));
      } else page.innerHTML = '<h4>Nothing yet</h4><div>Talk to people. Hollin Ford\'s reeve looks like she has a problem.</div>';
    }
    const wrap = el('div', 'journal'), book = el('div', 'jbook'), leaf = el('div', 'jbody');
    leaf.append(page);
    const foot = el('div', 'jfoot pad-skip', '<button class="jback" title="Back a page">◀</button><b></b><button class="jon" title="On a page">▶</button>');
    foot.querySelector('.jback')!.addEventListener('click', () => this.turnPage(-1));
    foot.querySelector('.jon')!.addEventListener('click', () => this.turnPage(1));
    book.append(leaf, foot);
    // The wheel turns the pages, one for each push of it; a finger drawn across does too
    let last = 0;
    book.addEventListener('wheel', (e) => { if (this.jSpreads < 2) return; e.preventDefault(); const now = performance.now(); if (now - last < 260 || Math.abs(e.deltaY) < 4) return; last = now; this.turnPage(e.deltaY); }, { passive: false });
    let x0 = 0;
    book.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    book.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 60) this.turnPage(-dx); }, { passive: true });
    leaf.addEventListener('scroll', () => { leaf.scrollLeft = 0; });
    wrap.append(tabs, list, book);
    body.innerHTML = '';
    body.append(wrap);
    list.scrollTop = keep; if (readTo) leaf.scrollTop = readTo;
    const at = list.querySelector<HTMLElement>('.ji.sel');
    if (at && list.scrollHeight > list.clientHeight && (at.offsetTop < list.scrollTop || at.offsetTop + at.offsetHeight > list.scrollTop + list.clientHeight)) list.scrollTop = at.offsetTop - list.clientHeight / 2;
    // (on a phone the list is a strip: keep the open entry in view)
    if (at && list.scrollWidth > list.clientWidth) list.scrollLeft = at.offsetLeft - list.clientWidth / 2 + at.offsetWidth / 2;
    const b = (x: string) => esc(this.padButton(x)), key = (k: string, what: string) => `<span class="jk"><kbd>${k}</kbd> ${what}</span>`;
    this.q('#journal-panel .footer').innerHTML = document.body.classList.contains('touch') ? '' : this.padIn
      ? key(`${b('LB')} ${b('RB')}`, 'section') + key('▲ ▼', 'entry') + key(`${b('LT')} ${b('RT')}`, 'turn the page') + key(b('A'), 'press') + key(b('B'), 'close')
      : key('Tab', 'section') + key('↑ ↓', 'entry') + key('← →', 'turn the page') + key(esc(this.keyLabel('J')), 'close');
    this.layJournal();
    requestAnimationFrame(() => this.layJournal());
  }

  /** The leaning and quality chosen for each gear recipe at the anvil, kept while the window's open. */
  private craftPick: Record<string, { affix?: string; q?: number }> = {};
  /** The Post's parcel tab (a letter with things in it, laid out as a box). */
  private mailParcel = false;
  /** The amount typed in the trade window: how many of a stack go on the table. */
  private tradeAmount: number | null = null;
  /** How many the crafting window's Make makes (null: one). */
  private craftAmount: number | null = null;
  private renderCraft(): void {
    const st = this.ctx.currentStation;
    if (!st) return;
    this.q('#craft-panel h3').textContent = STATION_NAMES[st];
    const body = this.q('#craft-panel .body');
    body.innerHTML = '';
    const cv = this.ctx.craftView();
    // The research bench (ESO's): what's known and being learned, and pieces to take apart for their leanings
    if (st === 'anvil') {
      const kindName = { w: 'Weapons', a: 'Armour' } as const;
      const box = el('div', 'research', `<h5>Research</h5><p>Take apart a piece with a leaning to learn it; then you can work that leaning into what you smith. It takes real time, wherever you are.</p>
        <div class="rk">${cv.kinds.map((k) => `<div><b>${kindName[k.kind]}</b> ${k.known.length ? k.known.map((a) => `<span class="lean">${esc(a[0].toUpperCase() + a.slice(1))}</span>`).join('') : '<i>none yet</i>'}${k.researching.map((x) => `<span class="lean busy">${esc(x.word)} · ${x.mins} min</span>`).join('')}</div>`).join('')}</div>
        ${cv.apart.length ? `<div class="apart">${cv.apart.map((a) => `<button class="btn ghost sm" data-apart="${esc(a.id)}"${a.known ? ' disabled' : ''} title="${a.known ? 'Already known' : 'Take it apart: learn ' + esc(a.word)}">Take apart ${esc(a.name)}</button>`).join('')}</div>` : '<p class="none">Nothing in your pack has a leaning to learn from.</p>'}<p class="rmsg"></p>`);
      box.querySelectorAll<HTMLElement>('[data-apart]').forEach((b) => b.addEventListener('click', () => {
        const why = this.ctx.takeApart(b.dataset.apart!);
        if (why) { box.querySelector('.rmsg')!.textContent = why; return; }
        this.renderCraft();
      }));
      body.append(box);
    }
    // The glyph-cutter's bench: what can be cut from the rubbings you carry, and the glyphs you could take apart
    if (st === 'glyph') body.append(el('div', 'research', '<h5>Glyphs</h5><p>A blank and a rubbing cut together make a glyph: the blank sets how strong, the rubbing what it does. Use a glyph from your pack to set it in your weapon or armour. Take one apart here for its blank back, and sometimes its rubbing. Rubbings come from the standing stones out in the wild, and from creatures.</p>'));
    // The list runs long now: a search, what sort of thing, and whether it can be made this minute; the newest to you first
    const sortOf = (r: (typeof RECIPES)[number]): string => { const o = ITEMS[r.output]; return o.weapon || o.trinket ? 'arms' : o.jewel ? 'jewels' : o.armor ? 'armour' : o.tool ? 'tools' : 'other'; };
    const here = RECIPES.filter((x) => x.station === st);
    const SORTS: [string, string][] = [['arms', 'Weapons'], ['armour', 'Armour'], ['jewels', 'Jewellery'], ['tools', 'Tools'], ['other', 'Materials and the rest']];
    const canNow = (r: (typeof RECIPES)[number]): boolean => !!cv.recipes[r.id]?.known && !cv.recipes[r.id].block && this.ctx.level(r.skill) >= r.level && Object.entries(r.inputs).every(([id, n]) => this.ctx.inv.count(id) + this.ctx.stored(id) >= n);
    const F = this.craftFilter, words = F.q.trim().toLowerCase();
    if (here.length > 14 && st !== 'glyph') {
      const kinds = SORTS.filter(([k]) => here.some((r) => sortOf(r) === k));
      if (F.sort && !kinds.some(([k]) => k === F.sort)) F.sort = '';
      const bar = el('div', 'craft-find', `<input type="search" placeholder="Search by name or material" value="${esc(F.q)}" aria-label="Search what you can make">
        <div class="cf">${kinds.length > 1 ? [['', 'All'] as [string, string], ...kinds].map(([k, n]) => `<button class="btn ghost sm${F.sort === k ? ' on' : ''}" data-sort="${k}">${n}</button>`).join('') : ''}<label><input type="checkbox"${F.now ? ' checked' : ''}> Only what I can make now</label></div>`);
      bar.querySelectorAll<HTMLElement>('[data-sort]').forEach((b) => b.addEventListener('click', () => { F.sort = b.dataset.sort!; this.renderCraft(); }));
      bar.querySelector<HTMLInputElement>('[type=checkbox]')!.addEventListener('change', (e) => { F.now = (e.target as HTMLInputElement).checked; this.renderCraft(); });
      const q = bar.querySelector<HTMLInputElement>('[type=search]')!;
      q.addEventListener('keydown', (e) => e.stopPropagation());
      q.addEventListener('input', () => { F.q = q.value; const at = q.selectionStart; this.renderCraft(); const again = this.q('#craft-panel .craft-find input') as HTMLInputElement | null; again?.focus(); again?.setSelectionRange(at, at); });
      body.append(bar);
    }
    // (in reach first, hardest at the top, then what's still to come, nearest first)
    const reach = (r: (typeof RECIPES)[number]): number => { const d = this.ctx.level(r.skill) - r.level; return d >= 0 ? d : 1000 - d; };
    const list = st === 'glyph' || here.length <= 14 ? here : here
      .filter((r) => (!F.sort || sortOf(r) === F.sort) && (!F.now || canNow(r)) && (!words || ITEMS[r.output].name.toLowerCase().includes(words) || Object.keys(r.inputs).some((k) => ITEMS[k].name.toLowerCase().includes(words))))
      .sort((a, b) => reach(a) - reach(b));
    if (!list.length && here.length) body.append(el('p', 'gnote', F.now ? 'Nothing you can make with what you have, here or in the bank.' : 'Nothing by that name here.'));
    let shownAny = false;
    for (const r of list) {
      if (st === 'glyph' && !Object.keys(r.inputs).every((k) => k.startsWith('blank_') || this.ctx.inv.count(k) + this.ctx.stored(k) > 0)) continue;
      shownAny = true;
      const info = cv.recipes[r.id];
      const lv = this.ctx.level(r.skill);
      // (taking a glyph apart is named for the glyph, not for the blank it gives back)
      const out = r.id.startsWith('unglyph_') ? { ...ITEMS[r.output], name: 'Take apart: ' + ITEMS[Object.keys(r.inputs)[0]].name } : ITEMS[r.output];
      const skillName = SKILLS.find((s) => s.id === r.skill)!.name;
      // Not learned yet: shown faint, with where the recipe comes from (WoW's trainers and drops)
      if (!info?.known) {
        const row = el('div', 'recipe locked unknown', `<div class="slot r-${out.rarity}"><img src="${itemIcon(r.output)}" alt=""></div><div><div class="nm">${esc(out.name)}</div><div class="req"><span>${skillName} ${r.level}</span><span class="src">Recipe not known. ${esc(r.learn ?? '')}</span></div></div><div></div>`);
        body.append(row);
        continue;
      }
      const gear = st === 'anvil' && !!(out.weapon || out.armor);
      const pick = (this.craftPick[r.id] ??= {});
      const okLevel = lv >= r.level;
      const cost = gear ? this.ctx.craftCost(r.id, pick) : r.inputs;
      const maxMake = Math.min(...Object.entries(cost).map(([id, n]) => Math.floor((this.ctx.inv.count(id) + this.ctx.stored(id)) / n)));
      const row = el('div', 'recipe' + (okLevel && !info.block ? '' : ' locked'));
      const reqs = Object.entries(cost).map(([id, n]) => {
        const have = this.ctx.inv.count(id), kept = this.ctx.stored(id);
        return `<span class="${have + kept >= n ? 'ok' : 'no'}"${kept ? ` title="${have} with you, ${kept} in the bank"` : ''}><img class="ric" src="${itemIcon(id)}" alt="">${n}× ${esc(ITEMS[id].name)} (${have}${kept ? ` + ${kept} banked` : ''})</span>`;
      }).join('');
      // A gear recipe's choices: a researched leaning that fits, and how fine to make it
      const kind = out.weapon ? 'w' : 'a';
      const leanings = gear ? (cv.kinds.find((k) => k.kind === kind)?.known ?? []) : [];
      const choose = gear ? `<div class="choose"><label>Leaning <select data-pick="affix"><option value="">Plain</option>${leanings.map((a) => `<option value="${a}"${pick.affix === a ? ' selected' : ''}>${esc(a[0].toUpperCase() + a.slice(1))}</option>`).join('')}</select></label>
        <label>Quality <select data-pick="q">${[[1, 'Fine', 0], [2, 'Superior', 8], [3, 'Masterwork', 16]].map(([q, w, o]) => `<option value="${q}"${(pick.q ?? 1) === q ? ' selected' : ''}${lv < r.level + Number(o) ? ' disabled' : ''}>${w}${o ? ` (${skillName} ${r.level + Number(o)})` : ''}</option>`).join('')}</select></label></div>` : '';
      const where = r.region ? `<span class="${info.block ? 'no' : 'ok'}">${esc(info.block ?? 'Set piece: this region\'s anvil')}</span>` : '';
      row.innerHTML = `<div class="slot r-${out.rarity}"><img src="${itemIcon(r.output)}" alt=""></div><div><div class="nm" style="color:${RARITY_COLOR[out.rarity]}">${esc(out.name)}</div><div class="req"><span class="dif dif-${info.colour}" title="${esc(info.word)}">${skillName} ${r.level}</span>${where}${reqs}<span>+${info.xp} XP</span></div>${choose}</div><div class="btns"><button class="btn" data-n="1">Make${this.craftAmount ? ` ${this.craftAmount}` : ''}</button><button class="btn ghost" data-n="99">All (${Math.max(0, maxMake)})</button></div>`;
      row.querySelectorAll<HTMLSelectElement>('select[data-pick]').forEach((sel) => sel.addEventListener('change', () => {
        if (sel.dataset.pick === 'affix') pick.affix = sel.value || undefined; else pick.q = Number(sel.value);
        this.renderCraft();
      }));
      row.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
        b.disabled = !okLevel || maxMake < 1 || !!info.block;
        b.addEventListener('click', () => this.ctx.craft(r.id, b.dataset.n === '1' ? this.craftAmount ?? 1 : Number(b.dataset.n), gear ? pick : undefined));
      });
      const slot = row.querySelector('.slot') as HTMLElement;
      slot.addEventListener('mousemove', (e) => this.showTooltip(this.tooltipFor(r.output), e.clientX, e.clientY));
      slot.addEventListener('mouseleave', () => this.hideTooltip());
      body.append(row);
    }
    if (st === 'glyph' && !shownAny) body.append(el('p', 'gnote', 'You have no rubbings or glyphs with you. Agnes sells the blanks; the standing stones give the rubbings.'));
    const foot = this.q('#craft-panel .footer');
    foot.innerHTML = `<span><i class="dif dif-orange">●</i> new <i class="dif dif-yellow">●</i> <i class="dif dif-green">●</i> <i class="dif dif-grey">●</i> outgrown: less experience</span><label class="camt">Make <input type="number" min="1" step="1" placeholder="1" value="${this.craftAmount ?? ''}"> at a time</label>`;
    const ca = foot.querySelector<HTMLInputElement>('.camt input')!;
    ca.addEventListener('keydown', (e) => e.stopPropagation());
    ca.addEventListener('change', () => { const v = Math.floor(Number(ca.value)); this.craftAmount = v > 0 ? v : null; this.renderCraft(); });
  }

  /** What the crafting window is showing: a search, a sort of thing, and only what can be made now. */
  private craftFilter = { q: '', sort: '', now: false };
  /** The trader's counter (ui/shopWindow.ts). */
  private renderShop(): void {
    const c = this.ctx;
    this.counter ??= new ShopWindow({
      panel: this.q('#shop-panel'), shop: () => c.shop(), marks: () => c.save.marks, level: () => levelForXp(c.save.xp.melee ?? 0, 'melee'),
      worn: () => Object.values(c.save.equip as unknown as Record<string, string | null | undefined>), pack: () => c.save.inv, count: (id) => c.inv.count(id),
      kept: (id) => c.kept(id), junk: (id) => c.junk(id), canWear: (id) => (ITEMS[id]?.ilvl ?? 1) <= levelForXp(c.save.xp.melee ?? 0, 'melee'),
      toggleKeep: (id) => c.toggleKeep(id), toggleJunk: (id) => c.toggleJunk(id), buy: (id) => c.buy(id), buyMax: (id) => c.buyMax(id), buySome: (id, n) => c.buySome(id, n), buyBack: (i, n) => c.buyBack(i, n),
      sellSome: (id, n) => c.sellSome(id, n), sellAll: (only) => c.sellAll(only), sellAllPlan: (only) => c.sellAllPlan(only), canPreview: (id) => c.canPreview(id), previewItem: (id) => c.previewItem(id),
      about: (id) => this.tooltipFor(id), picker: (max, start, changed, enter) => this.qtyPicker(max, start, changed, enter), ask: (text, yes) => this.ask(text, yes, () => {}, 30), click: () => c.sfx('click'),
    });
    this.counter.render();
  }

  /** The Exchange: Buy (the book, cheapest first, searchable) and Sell (your stacks, and pricing one from your pack). */
  // ------------------------------------------------------------------ The Group Finder
  /** The group finder's open section (its tabs). */
  private finderTab = 'dungeons';
  /** The dungeon picked in the finder's list ('random', or a dungeon's id). */
  private finderPick: string | null = null;
  private renderFinder(): void {
    const v = this.ctx.finder();
    const body = this.q('#finder-panel .body');
    const mm = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    let status = '';
    if (v.run) {
      const with_ = [...v.run.others, ...v.run.henchmen];
      status = `<div class="gf-status in"><b>In ${esc(v.run.name)}${v.run.done ? ' (cleared)' : ''}</b><span>With ${with_.length ? esc(with_.join(', ')) : 'nobody'}.</span><button class="btn ghost" data-gf="leave">Leave the dungeon</button></div>`;
    } else if (v.queue) {
      const d = v.dungeons.find((x) => x.id === v.queue!.dungeon);
      const left = Math.max(0, 90 - v.queue.secs);
      status = `<div class="gf-status"><b>Looking for players: ${esc(d?.name ?? '')}</b><span>${v.queue.count} of ${d?.party ?? 4} queued · ${mm(v.queue.secs)}${left ? ` · henchmen fill the empty places in ${mm(left)}` : ' · filling with henchmen'}</span><div class="gf-btns"><button class="btn" data-gf="now" title="Go in with whoever is queued; henchmen take the other places">Go now</button><button class="btn ghost" data-gf="cancel">Stop looking</button></div></div>`;
    }
    const roles = `<div class="gf-roles"><span class="lbl">Go in as</span>${ROLES.map((r) => `<button class="gf-role${v.role === r ? ' sel' : ''}" data-role="${r}" title="${esc(ROLE_DESC[r])}"><b>${ROLE_NAMES[r]}</b></button>`).join('')}<small>${esc(ROLE_DESC[v.role])}${v.role === 'healer' ? ' Six tenths of the damage you deal goes to them, and your calling\'s heal (key 4) mends everyone near you as well.' : v.role === 'tank' ? ' What you hit stays on you: your blows count three times for keeping its attention.' : ''}</small></div>`;
    const anyVet = v.dungeons.some((d) => d.clears > 0), anyCor = v.dungeons.some((d) => d.vetClears > 0 && d.keys > 0);
    const vetRow = `<div class="gf-roles"><span class="lbl">Difficulty</span><button class="gf-role${v.vet ? '' : ' sel'}" data-vet="0"><b>Normal</b></button><button class="gf-role${v.vet && !v.cor ? ' sel' : ''}" data-vet="1"${anyVet ? '' : ' disabled'} title="${anyVet ? 'Harder creatures, faster boss moves, better rewards' : 'Clear a dungeon once to open its veteran mode'}"><b>Veteran</b></button><button class="gf-role${v.cor ? ' sel' : ''}" data-vet="2"${anyCor || v.cor ? '' : ' disabled'} title="${anyCor ? 'Veteran and worse, with the dungeon\'s key' : 'Clear a dungeon on veteran and make its key (four of its fragments and a corrupted shard, at any anvil)'}"><b>Corrupted</b></button><small>${v.cor ? 'Corrupted: veteran\'s numbers and more, the bosses\' turns a step sooner, and every room harder (the waves come quicker, plates stay down less long, a gauntlet\'s gate drops sooner). It takes the dungeon\'s key, used going in: bring your own group (the leader\'s key opens it for everyone) or go with henchmen. It isn\'t in the open queue. The room chests pay corrupted shards, the last chest two, and your first corrupted clear gives the Unlit cloak.' : ''}${anyVet ? (v.cor ? '' : v.vet ? 'Veteran: creatures have 70% more health and hit a third harder, bosses\' big moves come sooner and land heavier. The chest pays more, every boss is likelier to drop its piece, and the first veteran clear gives the Laurel cloak. Only for dungeons you\'ve cleared.' : 'The dungeons as they come.') : 'Clear a dungeon once and its veteran mode opens: harder, and better paid.'}</small></div>${anyVet ? "" : "<small>Veteran opens on a dungeon once you have cleared it on normal: harder creatures, faster boss moves, better rewards and the Laurel cloak.</small>"}`;
    const order = [...v.dungeons].sort((a, b) => Number(b.id === this.finderAt) - Number(a.id === this.finderAt));
    // The random dungeon, ESO's way: any of them, and the day's first pays the Lamp Company's bonus
    const busyR = !!v.run || !!v.queue, findOffR = busyR || !v.online || (!!v.group && !v.group.leader);
    const pl = v.pledge;
    const pledgeLine = pl ? `<div class="gf-meta">The Lamp Company's pledge today: <b>${esc(pl.name)}</b>. ${pl.state === 'open' ? 'Take it from Thomasina Penhale at Ansbury\'s south gate (or Xisca Mir in Callis), clear it, and go back for Lamp keys.' : pl.state === 'taken' ? 'Taken: clear it (veteran pays double), then go back for your keys.' : pl.state === 'done' ? 'Cleared: go back to the Company for your keys.' : 'Done and paid. A new one at midnight.'}</div>` : '';
    const randomCard = `<div class="gf-card gf-random"><h5>Random dungeon<small>any of them · for four · at your level</small></h5>
      <p>The finder picks one for you. ${v.randomReady ? 'The day\'s first random clear pays the Lamp Company\'s bonus: a heap of experience, marks, and a Lamp key.' : 'Today\'s bonus is taken; it comes back at midnight. The chest pays as always.'}</p>${pledgeLine}
      <div class="gf-go"><button class="btn" data-gf="rfind"${findOffR ? ' disabled' : ''}>${v.group ? (v.group.leader ? `Take your group (${v.group.size})` : 'Your leader takes you in') : 'Find players'}</button><button class="btn ghost" data-gf="rhench"${busyR ? ' disabled' : ''}>Go alone with henchmen</button></div></div>`;
    const cardOf = new Map<string, string>();
    order.forEach((d) => cardOf.set(d.id, (() => {
      const busy = !!v.run || !!v.queue;
      const findLabel = v.group ? (v.group.leader ? `Take your group in (${v.group.size})` : 'Your group\'s leader takes you in') : 'Find players';
      // (corrupted: a group you bring yourself, never the open queue)
      const findOff = busy || !v.online || (!!v.group && !v.group.leader) || (v.cor && !v.group);
      return `<div class="gf-card${d.id === this.finderAt ? ' sel' : ''}"><h5>${esc(d.name)}<small>${esc(d.where)} · ${d.party > 4 ? 'a raid for ten' : 'for four'} · at your level</small></h5>
        <p>${esc(d.blurb)}</p>
        ${d.week ? `<div class="gf-meta">This week: ${d.week.normal} of ${d.week.of} bosses have paid you on normal, ${d.week.vet} of ${d.week.of} on veteran. Each gives a piece of the raid's own gear and its scales the first time it falls in a week.</div>` : ''}
        <div class="gf-meta">${d.clears ? `Cleared ${d.clears === 1 ? 'once' : d.clears + ' times'}${d.vetClears ? `, ${d.vetClears === 1 ? 'once' : d.vetClears + ' times'} on veteran` : ''}. The day's first clear pays half again.${v.cor ? (d.vetClears ? (d.keys ? ` You'll go in corrupted (keys: ${d.keys}).` : ' You need its key for a corrupted run.') : ' Clear it on veteran to open its corrupted run.') : v.vet ? ' You\'ll go in on veteran.' : ''}${d.corClears ? ` Corrupted clears: ${d.corClears}.` : ''}` : `Not cleared yet.${v.vet ? ' Veteran opens once you have: this one goes in on normal.' : ''}`}</div>
        <div class="gf-go"><button class="btn" data-gf="find" data-id="${d.id}"${findOff ? ' disabled' : ''} title="${v.online ? 'Real players first; henchmen take any place still empty after a minute and a half' : 'Finding other players needs the online realm.'}">${findLabel}</button><button class="btn ghost" data-gf="hench" data-id="${d.id}"${busy ? ' disabled' : ''}>Go alone with henchmen</button></div>${v.online && !v.group ? '<div class="gf-meta">Real players first. Any place still empty after 1:30 goes to a henchman, so you might go in two and two.</div>' : ''}</div>`;
    })()));
    // World bosses: when each rises next, and a group to take it on with
    const bosses = v.bosses ?? [];
    const bossCard = bosses.length ? `<div class="gf-card gf-bosses"><h5>World bosses<small>out in the world · anyone may join in · groups of up to five</small></h5>
      <p>Find a group for one and the realm puts you in a group already going after it, or with the next player who looks. If you lead a group, looking opens yours to them.</p>
      ${bosses.map((b) => { const up = b.until < 0, seeking = v.wbSeek === b.id; return `<div class="gf-boss${up ? ' up' : ''}"><div><b>${esc(b.name)}</b><small>${esc(b.where)}</small></div><span class="gf-when">${up ? `Up now · ${mm(-b.until)} left` : `Rises in ${mm(b.until)}`}</span>${seeking ? '<button class="btn ghost sm" data-gf="wbstop">Stop looking</button>' : `<button class="btn sm" data-gf="wbfind" data-id="${b.id}"${v.online ? '' : ' disabled'} title="${v.online ? 'Join or start a group for it' : 'Needs the online realm'}">Find a group</button>`}</div>`; }).join('')}</div>` : '';
    // The open world's board: notices from people doing something now, joined with a click (GW2's and WoW's way)
    const lf = v.lfg ?? [], mineUp = lf.some((n) => n.mine);
    const lfgCard = `<div class="gf-card gf-bosses gf-lfg"><h5>Out in the world<small>people doing something now · join with a click · groups of up to five</small></h5>
      <p>Put up a notice for what you're doing, and anyone can join you. Or join someone: you go into their group.</p>
      ${lf.length ? lf.map((n) => `<div class="gf-boss"><div><b>${esc(n.name)}</b><small>${esc(n.label)} · level ${n.level}${n.size > 1 ? ` · a group of ${n.size}` : ''}</small></div>${n.mine ? '<button class="btn ghost sm" data-gf="lfgstop">Take it down</button>' : `<button class="btn sm" data-gf="lfgjoin" data-id="${n.id}"${v.online ? '' : ' disabled'}>Join</button>`}</div>`).join('') : `<p class="gf-meta">${v.online ? 'Nobody has a notice up just now.' : 'The board needs the online realm.'}</p>`}
      ${mineUp ? '' : `<div class="gf-go">${(v.lfgChoices ?? []).map((c, i) => `<button class="btn ghost sm" data-gf="lfgpost" data-id="${i}"${v.online ? '' : ' disabled'}>${esc(c.label)}</button>`).join('')}</div>`}</div>`;
    const hench = HENCHMEN.map((h) => `<b>${esc(h.name)}</b> (${esc(h.title.toLowerCase())}, ${ROLE_NAMES[h.role].toLowerCase()})`).join(', ');
    // The towns' fires: where the realm gathers next
    const fires = v.gatherings ?? [];
    const when = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m` : mm(s));
    const fireCard = fires.length ? `<div class="gf-card gf-bosses"><h5>Gatherings<small>a town lights its fire · music and company · stay a while for more experience, more with others there</small></h5>
      ${fires.map((f) => `<div class="gf-boss${f.until < 0 ? ' up' : ''}"><div><b>${esc(f.name)}</b><small>${esc(f.where)}</small></div><span class="gf-when">${f.until < 0 ? `Lit now · ${mm(-f.until)} left` : `Lit in ${when(f.until)}`}</span></div>`).join('')}</div>` : '';
    // One section at a time under tabs (owner 2026-11-12: "too much scrolling around"): dungeons, the open world's board, world bosses, gatherings
    const tabs: [string, string][] = [['dungeons', 'Dungeons'], ['world', `Out in the world${lf.length ? ` (${lf.length})` : ''}`]];
    if (bosses.length) tabs.push(['bosses', `World bosses${bosses.some((b) => b.until < 0) ? ' (one is up)' : ''}`]);
    if (fires.length) tabs.push(['fires', 'Gatherings']);
    if (this.ctx.towerView) tabs.push(['tower', 'Endless Tower']);
    if (this.ctx.quarrelView) tabs.push(['quarrel', 'The Quarrel']);
    if (this.ctx.survivalPage) tabs.push(['survival', 'Survival Games']);
    if (!tabs.some(([k]) => k === this.finderTab)) this.finderTab = 'dungeons';
    // The Endless Tower: your climb, its checkpoints, the day's and the week's, and the realm's highest (the brief's board)
    const towerPage = (() => {
      const t = this.ctx.towerView?.();
      if (!t) return '';
      const cps = Array.from({ length: Math.floor(t.best / 10) }, (_, i) => (i + 1) * 10).slice(-6);
      const goal = (name: string, [n, need, paid]: [number, number, boolean]) => `<div class="gf-boss${paid ? ' up' : ''}"><div><b>${name}</b><small>${Math.min(n, need)} of ${need} floors${paid ? ', paid' : ''}</small></div></div>`;
      return `<div class="gf-card gf-bosses"><h5>Your climb<small>Annot Crowle keeps the door, east of Ansbury on the Turnpike</small></h5>
        <p>${t.climbing ? `You're on floor ${t.climbing} now.` : 'Not climbing.'} Your best: floor <b>${t.best}</b>. Highest reached: floor ${t.reached}.${cps.length ? ` You can start from floor ${cps.map((c) => c + 1).join(', ')}.` : ' Clear floor ten and you can start from eleven.'}</p>
        ${goal('The day\'s climb', t.day)}${goal('The week\'s climb', t.week)}</div>
        <div class="gf-card gf-bosses"><h5>The realm's highest<small>Crowle's book</small></h5>${t.board.length ? t.board.slice(0, 10).map((c, i) => `<div class="gf-boss"><div><b>${i + 1}. ${esc(c.name)}</b></div><span class="gf-when">floor ${c.floor}</span></div>`).join('') : '<p class="gf-meta">The book is empty, or the realm isn\'t answering.</p>'}</div>`;
    })();
    const page = this.finderTab === 'quarrel' ? quarrelPage(this.ctx.quarrelView!()) : this.finderTab === 'survival' ? this.ctx.survivalPage?.() ?? '' : this.finderTab === 'tower' ? towerPage : this.finderTab === 'world' ? lfgCard : this.finderTab === 'bosses' ? bossCard : this.finderTab === 'fires' ? fireCard
      : roles + vetRow + (() => {
        // the dungeons as a list, the one you pick beside it (WoW's dungeon finder): nothing to scroll past
        const pick = this.finderPick && (this.finderPick === 'random' || cardOf.has(this.finderPick)) ? this.finderPick : this.finderAt && cardOf.has(this.finderAt) ? this.finderAt : 'random';
        const item = (id: string, name: string, sub: string) => `<button class="gf-item${id === pick ? ' sel' : ''}" data-gfp="${id}"><b>${esc(name)}</b><small>${esc(sub)}</small></button>`;
        const list = item('random', 'Random dungeon', v.randomReady ? 'the day\'s bonus waiting' : 'any of them') + v.dungeons.map((d) => item(d.id, d.name, (d.party > 4 ? 'raid for ten · ' : '') + (d.clears ? `cleared ${d.clears}${d.vetClears ? `, veteran ${d.vetClears}` : ''}` : 'not cleared yet'))).join('');
        return `<div class="gf-split"><div class="gf-list">${list}</div><div class="gf-one">${pick === 'random' ? randomCard : cardOf.get(pick)}</div></div>`;
      })() + `<p class="gf-note">Henchmen fill any place a player doesn't: ${hench}. They follow you, step out of what they see coming, and fight to their role.${v.online ? '' : ' You\'re offline, so it\'s henchmen only.'}</p>`;
    const html = status + `<div class="gf-tabs bag-tabs">${tabs.map(([k, n]) => `<button class="bag-tab${k === this.finderTab ? ' sel' : ''}" data-gft="${k}">${esc(n)}</button>`).join('')}</div><div class="gf-page">${page}</div>`;
    // The game refreshes this every second while it's open (the clocks) and on every board reply. Rewriting
    // the whole body each time replayed the page's fade-in (theme.css .gf-page / .gf-one > .gf-card) and lost
    // hover and scroll: the flicker. So: nothing when nothing changed, a fresh page only when you change the
    // tab or the pick, and otherwise the changed text and attributes patched in place.
    const shown = `${this.finderTab}|${this.finderPick ?? ''}`;
    if (html !== this.finderHtml || body.dataset.gfShown !== shown) {
      if (body.dataset.gfShown === shown && body.childNodes.length) {
        const next = document.createElement('div');
        next.innerHTML = html;
        patchChildren(body, next);
      } else body.innerHTML = html;
      this.finderHtml = html;
      body.dataset.gfShown = shown;
      this.finderRenders++;
    }
    const foot = `<span>${document.body.classList.contains('touch') ? 'The Group button' : 'P'} opens this anywhere. ${this.finderTab === 'quarrel' ? 'Wat Sibley takes names too, at the gate of the field.' : this.finderTab === 'dungeons' ? "Each also has a door to walk to: the boarded one in Sallow Pit's chamber, and the crack in the Kettle's north wall." : ''}</span>`;
    const footEl = this.q('#finder-panel .footer');
    if (footEl.innerHTML !== foot) footEl.innerHTML = foot;
    if (body.dataset.gfWired) return;
    // One listener for the panel (the buttons inside are patched, not remade, so they can't each carry their own)
    body.dataset.gfWired = '1';
    body.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-gfp],[data-gft],[data-sv],[data-qr],[data-role],[data-vet],[data-gf]');
      if (!b || !body.contains(b) || b.disabled) return;
      this.ctx.sfx('click');
      const d = b.dataset;
      if (d.gfp) { this.finderPick = d.gfp; this.renderFinder(); }
      else if (d.gft) { this.finderTab = d.gft; this.renderFinder(); }
      else if (d.qr) this.ctx.quarrelDo?.(d.qr as 'join' | 'leave');
      else if (d.sv) this.ctx.survivalDo?.(d.sv as 'go' | 'leave', d.id);
      else if (d.role) this.ctx.finderDo('role', d.role);
      else if (d.vet) this.ctx.finderDo('vet', d.vet);
      else if (d.gf) {
        const what = d.gf as 'hench' | 'find' | 'now' | 'cancel' | 'leave' | 'rhench' | 'rfind' | 'wbfind' | 'wbstop' | 'lfgpost' | 'lfgstop' | 'lfgjoin';
        if (what === 'leave') { this.ask('Leave the dungeon?', () => this.ctx.finderDo('leave'), () => {}, 30); return; }
        this.ctx.finderDo(what, d.id);
      }
    });
  }
  /** The finder's last drawn body, so an unchanged refresh does nothing. */
  private finderHtml = '';
  /** How many times the finder's body actually changed (for tests). */
  finderRenders = 0;

  private renderMusic(): void {
    const v = this.ctx.music();
    const body = this.q('#music-panel .body');
    const keys = document.body.classList.contains('touch') ? 'the skill buttons' : 'keys 1 to 8';
    this.q('#music-panel .footer').innerHTML = `<span>${document.body.classList.contains('touch') ? 'Your instrument in the pack' : 'N'} opens the songbook. With an instrument out, ${keys} play the scale${document.body.classList.contains('touch') ? '' : ' (Shift for the octave above)'}. Walking off puts it away.</span>`;
    if (!v.owned.length) {
      body.innerHTML = '<p class="mu-note">You don\'t carry an instrument. The Waits\' House in Ansbury, on the Charter Green, takes on apprentices, and starts them with a tin whistle.</p>';
      return;
    }
    const inst = v.owned.map((o) => `<button class="btn${v.out?.item === o.item ? '' : ' ghost'} mu-inst" data-mu="take" data-a="${o.item}"><img src="${itemIcon(o.item)}" alt=""> ${esc(o.name)}</button>`).join('');
    let html = `<div class="mu-row">${inst}${v.out ? '<button class="btn ghost" data-mu="away">Put it away</button>' : ''}</div>`;
    if (v.playing) {
      const t = v.tunes.find((x) => x.id === v.playing!.tune);
      html += `<div class="mu-now"><b>Playing "${esc(t?.name ?? v.playing.tune)}"</b><span>${PART_NAMES[v.playing.part]} · ${Math.floor(v.playing.left / 60)}:${String(v.playing.left % 60).padStart(2, '0')} left</span><button class="btn ghost" data-mu="stop">Stop</button></div>`;
    }
    if (v.spot) html += `<p class="mu-note">You're at ${esc(v.spot)}. Play a tune through and people will stop to listen.</p>`;
    if (v.out) {
      // Your part, for the songbook and for the band
      const parts = (['lead', 'harmony', 'bass', 'drum'] as PartId[]).filter((k) => v.tunes.some((t) => t.parts.includes(k)) || k === v.myPart);
      html += `<div class="mu-row mu-parts"><span class="lbl">You play</span>${parts.map((k) => `<button class="gf-role${v.myPart === k ? ' sel' : ''}" data-mu="part" data-a="${k}"><b>${PART_NAMES[k]}</b></button>`).join('')}</div>`;
    }
    if (v.band) {
      const rows = v.band.map((m) => `<li${m.me ? ' class="me"' : ''}><b>${esc(m.name)}</b><span>${m.voice ? `${esc(m.voice)} · ${PART_NAMES[m.part!]}` : 'no instrument out'}</span></li>`).join('');
      html += `<div class="mu-band"><h5>Your band</h5><ul>${rows}</ul><p class="mu-note">${v.leader ? 'Strike up any tune in your songbook below: everyone in your group with an instrument out comes in on the same beat, each on their own part.' : 'Your group\'s leader strikes the band up. Have your instrument out, and pick your part.'}${v.online ? '' : ' Bands need the online realm.'}</p></div>`;
    }
    if (!v.tunes.length) html += '<p class="mu-note">No tunes in your songbook yet. You can still play by ear on the number keys.</p>';
    else html += v.tunes.map((t) => {
      const can = !!v.out && t.parts.includes(v.myPart);
      const strike = v.band && v.leader && v.online ? `<button class="btn ghost" data-mu="strike" data-a="${t.id}"${v.out ? '' : ' disabled'}>Strike up the band</button>` : '';
      return `<div class="mu-tune"><h5>${esc(t.name)}<small>${Math.floor(t.secs / 60)}:${String(t.secs % 60).padStart(2, '0')} · from ${esc(t.from)}</small></h5><p>${esc(t.desc)}</p><div class="mu-row"><button class="btn" data-mu="play" data-a="${t.id}"${can ? '' : ' disabled'} title="${v.out ? (can ? 'Play it through twice' : 'Your instrument can\'t take that part of this tune') : 'Take an instrument out first'}">Play</button>${strike}</div></div>`;
    }).join('');
    body.innerHTML = html;
    body.querySelectorAll<HTMLButtonElement>('[data-mu]').forEach((b) => b.addEventListener('click', () => {
      if (b.disabled) return;
      this.ctx.sfx('click');
      this.ctx.musicDo(b.dataset.mu as 'take' | 'away' | 'play' | 'stop' | 'part' | 'strike', b.dataset.a);
    }));
  }

  /**
   * A button at the top of the screen that takes you out of a group dungeon once it's cleared
   * (Dungeons: the last boss down), so nobody has to walk back to the ladder. Null hides it.
   */
  /** A training dummy's count over the action bar (null takes it away). */
  dpsMeter(html: string | null): void {
    let e = this.root.querySelector<HTMLElement>('#dps');
    if (!html) { e?.remove(); return; }
    if (!e) { e = el('div', 'hud-only'); e.id = 'dps'; this.root.append(e); }
    if (e.innerHTML !== html) e.innerHTML = html;
  }

  setLeaveButton(label: string | null, onClick?: () => void): void {
    let b = document.getElementById('leave-btn') as HTMLButtonElement | null;
    if (!label) { if (b) b.style.display = 'none'; return; }
    if (!b) { b = document.createElement('button'); b.id = 'leave-btn'; b.className = 'btn hud-only'; this.root.append(b); }
    b.textContent = label;
    b.style.display = '';
    b.onclick = () => { this.ctx.sfx('click'); onClick?.(); };
  }

  /** The envelope by the minimap while letters wait unread at the Charter Post. */
  setMailBadge(n: number): void {
    const b = this.q('.mm-mail') as HTMLElement | null;
    if (!b) return;
    if (!b.querySelector('img')!.getAttribute('src')) b.querySelector('img')!.src = shapeIcon('letter', '#efe4c8', '#b03a2e');
    b.classList.toggle('show', n > 0);
    b.querySelector('b')!.textContent = n > 1 ? String(n) : '';
    b.title = n === 1 ? 'A letter waits for you at the Charter Post' : `${n} letters wait for you at the Charter Post`;
  }

  private renderMail(): void {
    const v = this.ctx.mail();
    const body = this.q('#mail-panel .body');
    body.innerHTML = '';
    const marks = this.ctx.save.marks;
    this.q('#mail-panel .footer').innerHTML = `<span>Postage: a mark a letter, and a mark for each stack sent with it</span><span class="coin">${marks} marks</span>`;
    if (!v.online) {
      body.append(el('p', 'ex-note', 'The Charter Post keeps everyone\'s letters on the realm server. You\'re playing offline, so the clerk has nothing to hand you. Play online to read and send letters.'));
      return;
    }
    const slot = (id: string, n: number) => `<div class="slot r-${ITEMS[id]?.rarity ?? 'common'}" data-tip="${id}"><img src="${itemIcon(id)}" alt="">${n > 1 ? `<span class="n">${n}</span>` : ''}</div>`;
    const tips = (root: HTMLElement) => root.querySelectorAll<HTMLElement>('[data-tip]').forEach((s) => {
      s.addEventListener('mousemove', (e) => this.showTooltip(this.tooltipFor(s.dataset.tip!), e.clientX, e.clientY));
      s.addEventListener('mouseleave', () => this.hideTooltip());
    });
    const stopKeys = (i: HTMLElement) => i.addEventListener('keydown', (e) => e.stopPropagation());
    const tabs = el('div', 'tabs');
    const tab = (label: string, on: boolean, go: () => void) => { const t = el('div', 'tab' + (on ? ' sel' : ''), label); t.addEventListener('click', () => { this.ctx.sfx('click'); go(); }); tabs.append(t); };
    tab(`Letters${v.unread ? ` (${v.unread} new)` : ''}`, !v.writing, () => { this.mailParcel = false; this.ctx.mailDo('back'); });
    tab('Write a letter', v.writing && !this.mailParcel, () => { this.mailParcel = false; this.ctx.mailDo('write'); });
    tab('Send a parcel', v.writing && this.mailParcel, () => { this.mailParcel = true; if (!v.writing) this.ctx.mailDo('write'); else this.renderMail(); });
    const reload = el('button', 'btn ghost ex-reload', 'Refresh');
    reload.addEventListener('click', () => this.ctx.mailDo('reload'));
    tabs.append(reload);
    body.append(tabs);

    // ---- A parcel: six places in a box, filled from your pack, a note, and what it costs
    if (v.writing && this.mailParcel) {
      const d = v.draft;
      if (!d.subject) d.subject = 'A parcel';
      const top = el('div', 'ml-write');
      top.innerHTML = `<label>To <input class="ml-to" maxlength="20" placeholder="A character's name"></label><label>Note <input class="ml-subj" maxlength="60" placeholder="A parcel"></label>`;
      const to = top.querySelector('.ml-to') as HTMLInputElement, subj = top.querySelector('.ml-subj') as HTMLInputElement;
      to.value = d.to; subj.value = d.subject;
      for (const i of [to, subj]) stopKeys(i);
      to.addEventListener('input', () => { d.to = to.value; });
      subj.addEventListener('input', () => { d.subject = subj.value; });
      body.append(top);
      const boxEl = el('div', 'parcel');
      boxEl.innerHTML = '<div class="parcel-lid">The parcel <small>click a slot to take it out</small></div><div class="parcel-slots"></div>';
      const slots = boxEl.querySelector('.parcel-slots')!;
      for (let k = 0; k < MAIL_STACKS; k++) {
        const st = d.items[k], cell = el('div', 'parcel-slot' + (st ? ' full' : ''));
        if (st) {
          const have = this.ctx.save.inv.reduce((a, x) => a + (x && x.id === st.id ? x.n : 0), 0);
          cell.innerHTML = `${slot(st.id, st.n)}<input type="number" min="1" max="${have}" value="${st.n}" title="How many">`;
          const nIn = cell.querySelector('input') as HTMLInputElement;
          stopKeys(nIn);
          nIn.addEventListener('change', () => { st.n = Math.min(have, Math.max(1, Math.floor(Number(nIn.value) || 1))); this.renderMail(); });
          cell.querySelector('.slot')!.addEventListener('click', () => this.ctx.mailDo('attach', undefined, st.id));
        } else cell.innerHTML = '<div class="slot empty"></div>';
        slots.append(cell);
      }
      const mk = el('label', 'ml-marks');
      mk.innerHTML = `Marks inside <input type="number" min="0" max="1000000" value="${d.marks || 0}">`;
      const mIn = mk.querySelector('input') as HTMLInputElement;
      stopKeys(mIn);
      mIn.addEventListener('change', () => { d.marks = Math.max(0, Math.min(1_000_000, Math.floor(Number(mIn.value) || 0))); this.renderMail(); });
      boxEl.append(mk);
      body.append(boxEl);
      const cost = postage(d.items.length);
      const go = el('div', 'ml-go');
      go.innerHTML = `<span>Postage ${cost} ${cost === 1 ? 'mark' : 'marks'} (a mark, and one a stack)${d.marks ? `, and ${d.marks} inside` : ''}</span><button class="btn">${v.sending ? 'Posting…' : 'Wrap it and post it'}</button>`;
      const b = go.querySelector('button')!;
      b.disabled = v.sending || !d.items.length && !d.marks || marks < cost + (d.marks || 0);
      b.addEventListener('click', () => { d.to = to.value; d.subject = subj.value || 'A parcel'; this.ctx.mailDo('send'); });
      body.append(go);
      body.append(el('h6', 'ex-h', 'From your pack: click to put it in'));
      const grid = el('div', 'ml-pack');
      const seen = new Map<string, number>();
      for (const st of this.ctx.save.inv) if (st && ITEMS[st.id] && ITEMS[st.id].kind !== 'quest') seen.set(st.id, (seen.get(st.id) ?? 0) + st.n);
      if (!seen.size) grid.append(el('p', 'ex-note', 'Nothing in your pack the Post will carry.'));
      for (const [id, n] of seen) {
        const cell = el('div', 'ml-cell' + (d.items.some((x) => x.id === id) ? ' on' : ''));
        cell.innerHTML = slot(id, n);
        cell.addEventListener('click', () => this.ctx.mailDo('attach', undefined, id, n));
        grid.append(cell);
      }
      body.append(grid);
      tips(body);
      return;
    }

    // ---- Writing
    if (v.writing) {
      const d = v.draft;
      const form = el('div', 'ml-write');
      form.innerHTML = `<label>To <input class="ml-to" maxlength="20" placeholder="A character's name"></label>
        <label>Subject <input class="ml-subj" maxlength="60"></label>
        <textarea class="ml-body" maxlength="1200" placeholder="Dear…"></textarea>`;
      const to = form.querySelector('.ml-to') as HTMLInputElement, subj = form.querySelector('.ml-subj') as HTMLInputElement, text = form.querySelector('.ml-body') as HTMLTextAreaElement;
      to.value = d.to; subj.value = d.subject; text.value = d.body;
      for (const i of [to, subj, text]) stopKeys(i);
      to.addEventListener('input', () => { d.to = to.value; });
      subj.addEventListener('input', () => { d.subject = subj.value; });
      text.addEventListener('input', () => { d.body = text.value; });
      body.append(form);
      // What goes with it
      body.append(el('h6', 'ex-h', `Sent with it (${d.items.length} of ${MAIL_STACKS} stacks)`));
      const sent = el('div', 'ml-with');
      for (const st of d.items) {
        const have = this.ctx.save.inv.reduce((a, x) => a + (x && x.id === st.id ? x.n : 0), 0);
        const row = el('div', 'shop-row');
        row.innerHTML = `${slot(st.id, st.n)}<div><div class="nm" style="color:${RARITY_COLOR[ITEMS[st.id]?.rarity ?? 'common']}">${esc(ITEMS[st.id]?.name ?? st.id)}</div><div class="d">You have ${have}</div></div>${have > 1 ? `<input type="number" class="ml-n" min="1" max="${have}" value="${st.n}">` : '<span></span>'}<button class="btn ghost">Take out</button>`;
        const nIn = row.querySelector('.ml-n') as HTMLInputElement | null;
        if (nIn) { stopKeys(nIn); nIn.addEventListener('change', () => { st.n = Math.min(have, Math.max(1, Math.floor(Number(nIn.value) || 1))); nIn.value = String(st.n); this.renderMail(); }); }
        row.querySelector('button')!.addEventListener('click', () => this.ctx.mailDo('attach', undefined, st.id));
        sent.append(row);
      }
      const mk = el('label', 'ml-marks');
      mk.innerHTML = `Marks <input type="number" min="0" max="1000000" value="${d.marks || 0}">`;
      const mIn = mk.querySelector('input') as HTMLInputElement;
      stopKeys(mIn);
      mIn.addEventListener('change', () => { d.marks = Math.max(0, Math.min(1_000_000, Math.floor(Number(mIn.value) || 0))); this.renderMail(); });
      sent.append(mk);
      body.append(sent);
      const cost = postage(d.items.length);
      const go = el('div', 'ml-go');
      go.innerHTML = `<span>Postage ${cost} ${cost === 1 ? 'mark' : 'marks'}${d.marks ? `, and ${d.marks} sent` : ''}</span><button class="btn">${v.sending ? 'Posting…' : 'Post it'}</button>`;
      const b = go.querySelector('button')!;
      b.disabled = v.sending || marks < cost + (d.marks || 0);
      b.addEventListener('click', () => { d.to = to.value; d.subject = subj.value; d.body = text.value; this.ctx.mailDo('send'); });
      body.append(go);
      // Your pack, to choose from
      body.append(el('h6', 'ex-h', 'From your pack'));
      const grid = el('div', 'ml-pack');
      const seen = new Map<string, number>();
      for (const st of this.ctx.save.inv) if (st && ITEMS[st.id] && ITEMS[st.id].kind !== 'quest') seen.set(st.id, (seen.get(st.id) ?? 0) + st.n);
      if (!seen.size) grid.append(el('p', 'ex-note', 'Nothing in your pack the Post will carry.'));
      for (const [id, n] of seen) {
        const cell = el('div', 'ml-cell' + (d.items.some((x) => x.id === id) ? ' on' : ''));
        cell.innerHTML = slot(id, n);
        cell.addEventListener('click', () => this.ctx.mailDo('attach', undefined, id, n));
        grid.append(cell);
      }
      body.append(grid);
      tips(body);
      return;
    }

    // ---- Reading one
    const l = v.reading;
    if (l) {
      const card = el('div', 'ml-letter');
      card.innerHTML = `<div class="ml-head"><b>${esc(l.subject)}</b><span>${l.returned ? 'The Charter Post' : 'From ' + esc(l.from)} · ${ago(l.at)}</span></div><div class="ml-text">${esc(l.body) || '<i>No letter, only what came with it.</i>'}</div>`;
      if (l.items.length || l.marks) {
        const w = el('div', 'ml-in');
        w.innerHTML = `<span>In the letter</span>${l.items.map((x) => slot(x.id, x.n)).join('')}${l.marks ? `<span class="coin">${l.marks}</span>` : ''}<button class="btn">Take it out</button>`;
        w.querySelector('button')!.addEventListener('click', () => this.ctx.mailDo('take', l.id));
        card.append(w);
      }
      const acts = el('div', 'ml-acts');
      const act = (label: string, ghost: boolean, go: () => void) => { const b = el('button', 'btn' + (ghost ? ' ghost' : ''), label); b.addEventListener('click', go); acts.append(b); };
      act('Back to the letters', true, () => this.ctx.mailDo('back'));
      if (l.fromKey) act('Reply', false, () => this.ctx.mailDo('reply', l.id));
      if (l.fromKey && !l.returned) act('Send it back', true, () => this.ctx.mailDo('return', l.id));
      if (!l.items.length && !l.marks) act('Throw away', true, () => this.ctx.mailDo('delete', l.id));
      card.append(acts);
      body.append(card);
      tips(card);
      return;
    }

    // ---- The box
    if (!v.letters.length) {
      body.append(el('p', 'ex-note', v.loading ? 'The clerk is looking through the pigeonholes…' : 'Nothing has come for you. Letters other players send you wait here, at any Charter Post box.'));
      return;
    }
    const list = el('div', 'ex-list');
    for (const x of v.letters) {
      const row = el('div', 'shop-row ml-row' + (x.read ? '' : ' unread'));
      const holds = x.items.length || x.marks;
      row.innerHTML = `<div class="slot"><img src="${shapeIcon('letter', x.read ? '#d8cfb6' : '#f4ead0', x.returned ? '#6a6a6a' : '#b03a2e')}" alt=""></div><div><div class="nm">${esc(x.subject)}</div><div class="d">${x.returned ? 'Returned by the Post' : esc(x.from)} · ${ago(x.at)}${holds ? ' · something in it' : ''}</div></div><span></span><button class="btn ghost">Read</button>`;
      if (x.items.length) {
        // a parcel: its things shown, and collected without opening the letter
        const tag = el('div', 'ml-parcel');
        tag.innerHTML = `<span class="ml-ptag">Parcel</span>${x.items.slice(0, 4).map((s) => slot(s.id, s.n)).join('')}${x.items.length > 4 ? `<small>+${x.items.length - 4}</small>` : ''}<button class="btn sm">Collect</button>`;
        tag.querySelector('button')!.addEventListener('click', (e) => { e.stopPropagation(); this.ctx.mailDo('take', x.id); });
        row.append(tag);
      }
      row.addEventListener('click', () => this.ctx.mailDo('read', x.id));
      list.append(row);
    }
    body.append(list);
  }

  private renderExchange(): void {
    const v = this.ctx.exchange();
    const body = this.q('#exchange-panel .body');
    body.innerHTML = '';
    const marks = this.ctx.save.marks;
    // A stall's page: whose it is in the title, no cut, and only the side of it that's yours to use
    const stall = v.stall;
    this.q('#exchange-panel header h3').textContent = stall ? (stall.mine ? 'Your stall' : `${stall.owner}'s stall`) : 'The Exchange';
    if (stall) this.exTab = stall.mine ? 'sell' : 'buy';
    this.q('#exchange-panel .footer').innerHTML = `<span>${stall ? (stall.mine ? 'No cut: a stall\'s takings are all yours' : `Paid to ${esc(stall.owner)}, there or not`) : 'A mark in twenty of every sale goes to the Exchange'}</span><span class="coin">${marks} marks</span>`;
    if (!v.online) {
      body.append(el('p', 'ex-note', 'The Exchange keeps one book for the whole realm, on the realm server. You\'re playing offline, so the broker can\'t read it to you. Play online to buy and sell here.'));
      return;
    }
    const tabs = el('div', 'tabs');
    for (const t of (stall ? [this.exTab] : ['buy', 'sell', 'want']) as ('buy' | 'sell' | 'want')[]) {
      const e = el('div', 'tab' + (this.exTab === t ? ' sel' : ''), t === 'buy' ? 'Buy' : t === 'want' ? `Wanted${v.myWants.length ? ` (${v.myWants.length})` : ''}` : `Sell${v.mine.length ? ` (${v.mine.length})` : ''}`);
      e.addEventListener('click', () => { this.exTab = t; this.ctx.sfx('click'); this.renderExchange(); });
      tabs.append(e);
    }
    const reload = el('button', 'btn ghost ex-reload', 'Refresh');
    reload.addEventListener('click', () => this.ctx.exReload());
    tabs.append(reload);
    body.append(tabs);
    const slot = (id: string, n: number) => `<div class="slot r-${ITEMS[id]?.rarity ?? 'common'}"><img src="${itemIcon(id)}" alt="">${n > 1 ? `<span class="n">${n}</span>` : ''}</div>`;
    const tip = (row: HTMLElement, id: string) => {
      const s = row.querySelector('.slot') as HTMLElement;
      s.addEventListener('mousemove', (e) => this.showTooltip(this.tooltipFor(id), e.clientX, e.clientY));
      s.addEventListener('mouseleave', () => this.hideTooltip());
    };
    if (this.exTab === 'buy') {
      const search = el('input', 'ex-search') as HTMLInputElement;
      search.placeholder = 'Search the book';
      search.value = this.exQuery;
      search.addEventListener('keydown', (e) => e.stopPropagation());
      search.addEventListener('input', () => { this.exQuery = search.value; this.renderExchangeRows(list, v.rows, marks, slot, tip); });
      body.append(search);
      const list = el('div', 'ex-list');
      body.append(list);
      this.renderExchangeRows(list, v.rows, marks, slot, tip);
      if (!v.rows.length) list.append(el('p', 'ex-note', v.loading ? (stall ? 'Looking over the stall…' : 'The broker is finding the page…') : stall ? `Nothing on ${esc(stall.owner)}'s stall just now.` : 'Nothing is for sale in the book just now. Be the first: the Sell page posts a stack.'));
      setTimeout(() => { if (this.exQuery) search.focus(); }, 0);
      return;
    }
    if (this.exTab === 'want') { this.renderWanted(body, v, marks, slot, tip); return; }
    // Sell: your stacks in the book, then your pack
    body.append(el('h6', 'ex-h', stall ? `On your stall (${v.mine.length} of 24)` : `Your stacks in the book (${v.mine.length} of 20)`));
    if (!v.mine.length) body.append(el('p', 'ex-note', stall ? 'Nothing yet. Choose something from your pack below to set it out.' : 'None. Choose something from your pack below to post it.'));
    if (stall) {
      const down = el('button', 'btn ghost ex-reload', 'Take the stall down');
      down.addEventListener('click', () => this.ctx.exStallDown());
      body.append(down);
    }
    for (const r of v.mine) {
      const d = ITEMS[r.item];
      const row = el('div', 'shop-row');
      row.innerHTML = `${slot(r.item, r.n)}<div><div class="nm" style="color:${RARITY_COLOR[d?.rarity ?? 'common']}">${esc(d?.name ?? r.item)}</div><div class="d">Posted ${ago(r.at)}</div></div><span class="coin">${r.price}</span><button class="btn ghost">Take back</button>`;
      row.querySelector('button')!.addEventListener('click', () => this.ctx.exTakeBack(r.id));
      tip(row, r.item);
      body.append(row);
    }
    body.append(el('h6', 'ex-h', 'Post from your pack'));
    const seen = new Map<string, number>();
    for (const st of this.ctx.save.inv) if (st && ITEMS[st.id] && ITEMS[st.id].kind !== 'quest') seen.set(st.id, (seen.get(st.id) ?? 0) + st.n);
    if (!seen.size) body.append(el('p', 'ex-note', 'Nothing in your pack the broker will take.'));
    if (this.exSell && !seen.has(this.exSell)) this.exSell = null;
    for (const [id, have] of seen) {
      const d = ITEMS[id];
      const row = el('div', 'shop-row ex-pick' + (this.exSell === id ? ' sel' : ''));
      const each = v.cheapest.get(id);
      row.innerHTML = `${slot(id, have)}<div><div class="nm" style="color:${RARITY_COLOR[d.rarity]}">${esc(d.name)}</div><div class="d">${each !== undefined ? `In the book from ${Math.ceil(each)} each` : 'None in the book'}</div></div><span></span><button class="btn">${this.exSell === id ? 'Choosing' : 'Sell'}</button>`;
      row.querySelector('button')!.addEventListener('click', () => { this.exSell = this.exSell === id ? null : id; this.renderExchange(); });
      tip(row, id);
      body.append(row);
      if (this.exSell !== id) continue;
      // Pricing: how many, at what price, and what you'll see after the cut
      const guide = Math.max(1, Math.round(each ?? Math.max(2, d.value * 1.5)));
      const form = el('div', 'ex-form');
      form.innerHTML = `<label>How many <input type="number" class="ex-n" min="1" max="${have}" value="${have}"></label><label>Price for the stack <input type="number" class="ex-p" min="1" max="1000000" value="${guide * have}"></label><span class="ex-net"></span><button class="btn ex-post">Post</button>`;
      const nIn = form.querySelector('.ex-n') as HTMLInputElement, pIn = form.querySelector('.ex-p') as HTMLInputElement, net = form.querySelector('.ex-net') as HTMLElement;
      const upd = () => { const p = Math.max(0, Math.floor(Number(pIn.value) || 0)); net.textContent = `You get ${stall ? p : p - Math.floor(p * 0.05)} when it sells`; };
      for (const i of [nIn, pIn]) { i.addEventListener('keydown', (e) => e.stopPropagation()); i.addEventListener('input', upd); }
      nIn.addEventListener('change', () => { const n = Math.min(have, Math.max(1, Math.floor(Number(nIn.value) || 1))); nIn.value = String(n); pIn.value = String(guide * n); upd(); });
      upd();
      form.querySelector('.ex-post')!.addEventListener('click', () => {
        const n = Math.min(have, Math.max(1, Math.floor(Number(nIn.value) || 1)));
        this.ctx.exPost(id, n, Math.floor(Number(pIn.value) || 0));
        this.exSell = null;
      });
      body.append(form);
    }
  }

  /**
   * The Wanted page: everyone's orders (fill one from your pack and be paid now), your own (withdraw them),
   * and a form to post one: find the item, say how many and what you'll pay, and the marks are held.
   */
  private renderWanted(body: HTMLElement, v: ExchangeView, marks: number, slot: (id: string, n: number) => string, tip: (row: HTMLElement, id: string) => void): void {
    body.append(el('p', 'ex-note', 'Orders: what people want, and what they\'ll pay. Fill one from your pack and you\'re paid on the spot, less a mark in twenty. Post your own and your marks are held till someone fills it; it\'s how you get a crafter to make something for you.'));
    body.append(el('h6', 'ex-h', `Wanted (${v.wants.length})`));
    if (!v.wants.length) body.append(el('p', 'ex-note', v.loading ? 'The broker is finding the page…' : 'Nobody wants anything just now.'));
    for (const w of v.wants) {
      const d = ITEMS[w.item], have = this.ctx.save.inv.reduce((a, st) => a + (st && st.id === w.item ? st.n : 0), 0);
      const row = el('div', 'shop-row');
      row.innerHTML = `${slot(w.item, w.n)}<div><div class="nm" style="color:${RARITY_COLOR[d?.rarity ?? 'common']}">${esc(d?.name ?? w.item)}${w.n > 1 ? ` × ${w.n}` : ''}</div><div class="d">Wanted by ${esc(w.seller)}, ${ago(w.at)} · you have ${have}</div></div><span class="coin">${w.price}</span><button class="btn"${have >= w.n ? '' : ' disabled'}>Fill</button>`;
      row.querySelector('button')!.addEventListener('click', () => this.ctx.exFill(w.id));
      tip(row, w.item);
      body.append(row);
    }
    body.append(el('h6', 'ex-h', `Your orders (${v.myWants.length} of 10)`));
    if (!v.myWants.length) body.append(el('p', 'ex-note', 'None.'));
    for (const w of v.myWants) {
      const d = ITEMS[w.item];
      const row = el('div', 'shop-row');
      row.innerHTML = `${slot(w.item, w.n)}<div><div class="nm" style="color:${RARITY_COLOR[d?.rarity ?? 'common']}">${esc(d?.name ?? w.item)}${w.n > 1 ? ` × ${w.n}` : ''}</div><div class="d">Posted ${ago(w.at)}; held till filled, or a week</div></div><span class="coin">${w.price}</span><button class="btn ghost">Withdraw</button>`;
      row.querySelector('button')!.addEventListener('click', () => this.ctx.exUnwant(w.id));
      tip(row, w.item);
      body.append(row);
    }
    body.append(el('h6', 'ex-h', 'Post an order'));
    const search = el('input', 'ex-search') as HTMLInputElement;
    search.placeholder = 'What do you want? Type part of its name';
    search.value = this.exWantQuery;
    search.addEventListener('keydown', (e) => e.stopPropagation());
    body.append(search);
    const picks = el('div', 'ex-list');
    body.append(picks);
    const draw = () => {
      picks.innerHTML = '';
      const q = this.exWantQuery.trim().toLowerCase();
      if (q.length < 2) { picks.append(el('p', 'ex-note', 'Two letters or more.')); return; }
      const found = Object.values(ITEMS).filter((d) => d.kind !== 'quest' && d.name.toLowerCase().includes(q)).slice(0, 8);
      if (!found.length) { picks.append(el('p', 'ex-note', 'The broker doesn\'t know that one.')); return; }
      for (const d of found) {
        const row = el('div', 'shop-row ex-pick' + (this.exWantPick === d.id ? ' sel' : ''));
        const each = v.cheapest.get(d.id);
        row.innerHTML = `${slot(d.id, 1)}<div><div class="nm" style="color:${RARITY_COLOR[d.rarity]}">${esc(d.name)}</div><div class="d">${each !== undefined ? `For sale from ${Math.ceil(each)} each` : 'None for sale'}</div></div><button class="btn ghost">${this.exWantPick === d.id ? 'Close' : 'Order'}</button>`;
        row.querySelector('button')!.addEventListener('click', () => { this.exWantPick = this.exWantPick === d.id ? null : d.id; this.renderExchange(); });
        tip(row, d.id);
        picks.append(row);
        if (this.exWantPick !== d.id) continue;
        const guide = Math.max(1, Math.round(each ?? Math.max(2, d.value * 1.5)));
        const form = el('div', 'ex-form');
        form.innerHTML = `<label>How many <input type="number" class="ex-n" min="1" max="999" value="1"></label><label>You'll pay, for all of them <input type="number" class="ex-p" min="1" max="1000000" value="${guide}"></label><span class="ex-net"></span><button class="btn ex-post">Post the order</button>`;
        const nIn = form.querySelector('.ex-n') as HTMLInputElement, pIn = form.querySelector('.ex-p') as HTMLInputElement, net = form.querySelector('.ex-net') as HTMLElement;
        const upd = () => { const pr = Math.max(0, Math.floor(Number(pIn.value) || 0)); net.textContent = pr > marks ? `You have ${marks} marks` : `${pr} marks held by the Exchange`; };
        for (const i of [nIn, pIn]) { i.addEventListener('keydown', (e) => e.stopPropagation()); i.addEventListener('input', upd); }
        nIn.addEventListener('change', () => { const n = Math.min(999, Math.max(1, Math.floor(Number(nIn.value) || 1))); nIn.value = String(n); pIn.value = String(guide * n); upd(); });
        upd();
        form.querySelector('.ex-post')!.addEventListener('click', () => {
          this.ctx.exWant(d.id, Math.min(999, Math.max(1, Math.floor(Number(nIn.value) || 1))), Math.floor(Number(pIn.value) || 0));
          this.exWantPick = null;
        });
        picks.append(form);
      }
    };
    search.addEventListener('input', () => { this.exWantQuery = search.value; this.exWantPick = null; draw(); });
    draw();
    setTimeout(() => { if (this.exWantQuery) search.focus(); }, 0);
  }

  private renderExchangeRows(list: HTMLElement, rows: { id: number; item: string; n: number; price: number; seller: string }[], marks: number, slot: (id: string, n: number) => string, tip: (row: HTMLElement, id: string) => void): void {
    list.innerHTML = '';
    const q = this.exQuery.trim().toLowerCase();
    const shown = rows.filter((r) => !q || (ITEMS[r.item]?.name ?? r.item).toLowerCase().includes(q)).slice(0, 120);
    if (q && !shown.length) list.append(el('p', 'ex-note', 'Nothing in the book matches that.'));
    for (const r of shown) {
      const d = ITEMS[r.item];
      const row = el('div', 'shop-row');
      const each = r.n > 1 ? ` · ${Math.ceil(r.price / r.n)} each` : '';
      row.innerHTML = `${slot(r.item, r.n)}<div><div class="nm" style="color:${RARITY_COLOR[d?.rarity ?? 'common']}">${esc(d?.name ?? r.item)}${r.n > 1 ? ` × ${r.n}` : ''}</div><div class="d">${esc(r.seller)}${each}</div></div><span class="coin">${r.price}</span><button class="btn">Buy</button>`;
      const b = row.querySelector('button')!;
      b.disabled = marks < r.price;
      b.addEventListener('click', () => this.ctx.exBuy(r.id));
      tip(row, r.item);
      list.append(row);
    }
  }

  /** A town's project: how far it's got, what's still wanted, what you've got of it, and who's given most. */
  private renderProject(): void {
    const v = this.ctx.project(), body = this.q('#project-panel .body');
    if (!v) return;
    const done = v.stage >= v.stages.length, title = this.q('#project-panel h3, #project-panel h2, #project-panel .title');
    if (title && title.textContent !== v.name) title.textContent = v.name;
    body.innerHTML = `<p class="pj-blurb">${esc(v.blurb)}</p>
      <ol class="pj-track">${v.stages.map((s, i) => `<li class="${i < v.stage ? 'done' : i === v.stage ? 'now' : ''}"><i></i><span>${esc(s)}</span></li>`).join('')}</ol>
      <div class="pj-cols"><section><h4>${esc(v.what)}<small>${esc(v.status)}</small></h4><div class="pj-needs"></div></section>
      <aside><h4>${done ? 'Built by' : 'Given most'}</h4>${v.givers.length ? `<ol class="pj-givers">${v.givers.map((g) => `<li class="${g.you ? 'you' : ''}"><span>${esc(g.name)}</span><b>${g.n.toLocaleString()}</b></li>`).join('')}</ol>` : '<p class="pj-none">Nobody yet. Be the first name on the board.</p>'}</aside></div>
      <p class="pj-perk">${esc(v.perk)}</p>`;
    const list = body.querySelector('.pj-needs')!;
    for (const n of v.needs) {
      const left = n.need - n.got, can = Math.min(left, n.have), row = el('div', 'pj-need' + (left ? '' : ' full'));
      row.innerHTML = `<div class="slot"><img src="${itemIcon(n.item)}" alt=""></div><div class="pj-mid"><div class="nm"><b>${esc(ITEMS[n.item]?.name ?? n.item)}</b><span>${n.got} of ${n.need}</span></div><div class="pj-bar"><i style="width:${(n.got / n.need) * 100}%"></i></div><small>${left ? (n.have ? `You’ve ${n.have.toLocaleString()}` : 'You’ve none') : 'That’s all that’s wanted'}</small></div><div class="pj-btns"></div>`;
      const btns = row.querySelector('.pj-btns')!;
      if (left) for (const [t, k] of [['Give 10', Math.min(10, can)], ['Give all', can]] as const) { if (t === 'Give 10' && can <= 10) continue; const b = el('button', 'btn', t) as HTMLButtonElement; b.disabled = !k || v.busy; b.addEventListener('click', () => this.ctx.projectGive(n.item, k)); btns.append(b); }
      list.append(row);
    }
    this.q('#project-panel .footer').innerHTML = `<span>${v.alone ? 'You’re on your own here: this is your own count' : 'Everybody’s gifts go to the same building'}</span><span>You’ve given ${v.mine.toLocaleString()}</span>`;
  }

  private renderTravel(): void {
    const v = this.ctx.travel();
    const body = this.q('#travel-panel .body');
    body.innerHTML = '';
    for (const s of v.stops) {
      const row = el('div', 'shop-row' + (s.here ? ' here' : s.known ? '' : ' unknown'));
      const sub = s.here ? 'You are here' : s.known ? s.note : 'You haven\'t been there yet';
      row.innerHTML = `<div><div class="nm">${esc(s.name)}</div><div class="d">${esc(sub)}</div></div><span class="coin">${s.here || !s.known || s.by === 'ferry' ? '' : s.fare}</span><button class="btn">${s.by === 'ride' ? 'Ride' : s.by === 'ferry' ? 'Show me' : 'Cross'}</button>`;
      const b = row.querySelector('button')!;
      b.disabled = s.here || !s.known || this.ctx.save.marks < s.fare;
      b.addEventListener('click', () => this.ctx.travelTo(s.id));
      body.append(row);
    }
    this.q('#travel-panel .footer').innerHTML = `<span>Fares by Charter. Ride to any stop you've visited, and get off when you like</span><span class="coin">${this.ctx.save.marks} marks</span>`;
  }

  /**
   * The world map (M), in the manner of the big online games: it opens on you, the wheel zooms
   * from the whole continent down to the streets, dragging pans, and labels come and go with the
   * zoom (regions far out, towns and landmarks nearer, people's names close in). Hover an icon for
   * its name; click to drop a waypoint (shown on the minimap too), right-click to clear it. The
   * legend's chips hide or show each kind of icon.
   */
  private renderMap(): void {
    const body = this.q('#map-panel .body');
    let c = body.querySelector('canvas');
    if (!c) c = this.buildMapView(body);
    const V = this.mapView;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    // (the canvas fills the window by CSS; its pixels follow its own inner size, so clicks land true)
    const cw = Math.max(200, Math.round((c.clientWidth || body.clientWidth) * dpr)), ch = Math.max(200, Math.round((c.clientHeight || body.clientHeight) * dpr));
    if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
    const WORLD = WSIZE;
    const kMin = Math.min(cw, ch) / WORLD * 0.92, kMax = 7 * dpr;
    const markers = this.ctx.mapMarkers();
    const me = markers.find((m) => m.kind === 'player');
    // The World view: every land on one sea, and the ships between them (ui/worldMap.ts)
    if (V.world) {
      V.hits = [];
      drawWorldMap(c, dpr, me ? { x: me.x, z: me.z } : null, V.hover, () => { if (this.isOpen('map')) this.renderMap(); });
      this.q('#map-panel .footer').innerHTML = '<span>The whole known world: the Charter Counties, Morrow and Serra, and the ships between. Back to the land you are in with the button at the top.</span><span>M to close</span>';
      return;
    }
    if (V.fresh && this.mapFocus) { V.fresh = false; V.cx = this.mapFocus.x; V.cz = this.mapFocus.z; V.k = Math.max(kMin, 1.6 * dpr); this.mapFocus = null; }
    // (underground it opens close in, on the halls)
    if (V.fresh && me) { V.fresh = false; V.cx = me.x; V.cz = me.z; V.k = Math.max(kMin, (this.interior ? 4.5 : 1.1) * dpr); }
    V.k = Math.max(kMin, Math.min(kMax, V.k));
    V.kMin = kMin; V.kMax = kMax; V.dpr = dpr;
    const k = V.k, z = k / dpr; // z: CSS pixels per block, for deciding what to label
    const sx = (wx: number) => (wx - V.cx) * k + cw / 2, sy = (wz: number) => (wz - V.cz) * k + ch / 2;
    const x = c.getContext('2d')!;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.fillStyle = '#21160d';
    x.fillRect(0, 0, cw, ch);
    // The chart, faded like an old survey, and the land you've walked on top of it
    const SW = WORLD * k;
    // Each square (the Counties', Morrow's east of it, Serra's south of it), drawn (and its chart painted) only when it's in view
    const squaresIn = ([0, 1, 2] as SquareId[]).filter((q) => { const a = sx(SQUARES[q][0]), b = sy(SQUARES[q][1]); return a < cw && a + SW > 0 && b < ch && b + SW > 0; });
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    for (const q of squaresIn) x.drawImage(continentChart(q), sx(SQUARES[q][0]), sy(SQUARES[q][1]), SW, SW);
    x.fillStyle = 'rgba(236, 222, 186, 0.4)';
    for (const q of squaresIn) x.fillRect(sx(SQUARES[q][0]), sy(SQUARES[q][1]), SW, SW);
    x.imageSmoothingEnabled = z < 1.6;
    x.globalAlpha = 0.86;
    for (const q of squaresIn) {
      const img = q === 0 ? this.ctx.mapImage : q === 1 ? this.ctx.mapImageEast : this.ctx.mapImageSouth;
      if (img) x.drawImage(img, sx(SQUARES[q][0]), sy(SQUARES[q][1]), SW, SW);
    }
    x.globalAlpha = 1;
    const vg = x.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.4, cw / 2, ch / 2, Math.max(cw, ch) * 0.75);
    vg.addColorStop(0, 'rgba(20, 14, 6, 0)'); vg.addColorStop(1, 'rgba(20, 14, 6, 0.45)');
    x.fillStyle = vg; x.fillRect(0, 0, cw, ch);
    // Underground: the land put in shadow, and the halls' own plan where they lie (ui/interiorMap.ts)
    const I = this.interior;
    if (I) {
      x.fillStyle = 'rgba(14, 11, 8, 0.82)'; x.fillRect(0, 0, cw, ch);
      x.imageSmoothingEnabled = false;
      x.drawImage(I.canvas, sx(I.x0), sy(I.z0), I.size * k, I.size * k);
    }

    const hits: { x: number; y: number; name: string; sub: string }[] = [];
    this.wmHits = [];
    const on = (f: string) => !V.hidden.has(f);
    const label = (text: string, lx: number, ly: number, font: string, fill: string, halo = 'rgba(250, 242, 220, 0.85)', width = 4) => {
      x.font = font; x.lineJoin = 'round'; x.lineWidth = width * dpr; x.strokeStyle = halo; x.fillStyle = fill;
      x.strokeText(text, lx, ly); x.fillText(text, lx, ly);
    };
    const px = (n: number) => Math.round(n * dpr);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    const found = this.ctx.save.discovered;
    // Regions: big and faint far out, gone close in
    const regionA = Math.max(0, Math.min(0.85, (2.2 - z) / 1.2));
    if (regionA > 0.02) for (const r of I ? [] : places()) {
      if (r.kind !== 'region') continue;
      x.globalAlpha = regionA * (found.includes(r.id) ? 1 : 0.55);
      x.letterSpacing = px(5) + 'px';
      label(r.name.toUpperCase(), sx(r.x), sy(r.z), `700 ${px(Math.max(13, Math.min(30, 12 + z * 16)))}px "Alegreya Sans SC", "Alegreya", serif`, 'rgb(58, 36, 14)', 'rgba(250, 242, 220, 0.6)', 5);
      x.letterSpacing = '0px';
      x.globalAlpha = 1;
    }
    // Gammer's round of Morrow, faint and dashed, from far out (her marker is placed with the rest below)
    if (!I && z < 1.6) {
      x.save(); x.strokeStyle = 'rgba(70, 120, 60, 0.7)'; x.lineWidth = px(2); x.setLineDash([px(7), px(6)]);
      x.beginPath();
      GAMMER_ROUTE.forEach(([rx, rz], i) => (i ? x.lineTo(sx(rx), sy(rz)) : x.moveTo(sx(rx), sy(rz))));
      x.closePath(); x.stroke(); x.restore();
    }
    // Everything on the chart is gathered first, then placed by importance, the way the big games keep a map readable
    // (owner 2026-11-27: "this mess of a map its not user friendly or beginner friendly lets clean it up like triple a
    // mmo map icons"). Each thing shows from the zoom where it matters: towns, your quests, events and waymarks from
    // anywhere; tasks, the Post and the waymarks you haven't touched as you come in; a town's bank, smiths, shops and
    // the rest only close up (from further out a town says what it has when you hover it). Where two would overlap the
    // less important gives way, and so do names.
    type Placed = { pri: number; X: number; Y: number; r: number; keep?: boolean; draw: () => void; label?: { text: string; dy: number; font: string; fill: string; plaque?: boolean; alpha?: number }; hit?: { name: string; sub: string }; wm?: { id: string; name: string }; alpha?: number };
    const items: Placed[] = [];
    const inView = (X: number, Y: number) => X > -40 && Y > -40 && X < cw + 40 && Y < ch + 40;
    const add = (it: Placed) => { if (inView(it.X, it.Y)) items.push(it); };
    const SVC_SHORT: Record<string, string> = { bank: 'Bank', craft: 'Crafting', shop: 'Merchant', stable: 'Stable', temple: 'Temple', tavern: 'Tavern' };
    const services = markers.filter((m) => m.kind === 'service');
    const townHas = (tx: number, tz: number) => {
      const got = new Set<string>();
      for (const m of services) if (Math.hypot(m.x - tx, m.z - tz) < 70) got.add(SVC_SHORT[m.svc ?? 'shop']);
      return [...got];
    };
    // Towns (on every chart) and the landmarks you've found; faint, the ones you've only been told about
    const heardOf = new Set(this.ctx.hearsay().to.map((h) => h.id));
    for (const r of I ? [] : places()) {
      if (r.kind === 'region') continue;
      const town = MAP_TOWNS.has(r.id), seen = found.includes(r.id);
      const told = !seen && !town && heardOf.has(r.id);
      if (town ? !on('towns') : ((!seen && !told) || !on('landmarks') || z < 0.42)) continue;
      const X = sx(r.x), Y = sy(r.z), cleared = !!this.ctx.save.flags['cleared:' + r.id];
      const gw = r.x < 320 && r.z < 320;
      const show = town ? z > (gw ? 0.9 : 0.3) : z > (gw ? 1.2 : 0.75);
      const has = town ? townHas(r.x, r.z) : [];
      add({
        pri: town ? 70 : 40, X, Y, r: px(town ? 13 : 10), keep: town, alpha: seen ? 1 : 0.6,
        draw: () => mapIcon(x, town ? townIcon(r.id) : placeIcon(r), X, Y, px(town ? 34 : 26), cleared),
        label: show ? { text: seen ? r.name : r.name + '?', dy: px(town ? 23 : 19), font: `${town ? 700 : 600} ${px(town ? 15 : 13)}px "Alegreya", Georgia, serif`, fill: town ? '#f3e2b4' : '#3a2408', plaque: town, alpha: seen ? 1 : 0.7 } : undefined,
        hit: { name: seen ? r.name : r.name + ' (not yet visited)', sub: cleared ? `${r.sub ? r.sub + ' · ' : ''}Cleared` : town && has.length ? `${r.sub ? r.sub + ' · ' : ''}${has.join(', ')}` : r.sub },
      });
    }
    for (const m of markers) {
      const X = sx(m.x), Y = sy(m.z);
      if (!inView(X, Y)) continue;
      if ((m.kind === 'waymark' || m.kind === 'waymarkDim') && on('waymarks')) {
        const lit = m.kind === 'waymark';
        if (!lit && z < 0.8) continue;
        const fare = lit && m.id ? this.ctx.waymarkFare(m.id) : null;
        add({
          pri: lit ? 55 : 20, X, Y, r: px(9), keep: lit,
          draw: () => mapIcon(x, m.kind, X, Y, px(lit ? 28 : 22)),
          label: m.label && z > 1.3 ? { text: m.label, dy: px(19), font: `600 ${px(12)}px "Alegreya Sans", sans-serif`, fill: lit ? '#1e3a52' : '#645649' } : undefined,
          hit: { name: m.label ?? 'Waymark', sub: lit ? (fare !== null ? `Waymark · click to travel (${fare} marks)` : 'Waymark') : 'Waymark · walk up to it to attune' },
          wm: lit && m.id ? { id: m.id, name: m.label ?? 'Waymark' } : undefined,
        });
      } else if (m.kind === 'service' && on('services') && z > 1) {
        const svc = m.svc ?? 'shop', st = SERVICE_LOOK[svc];
        add({ pri: 25, X, Y, r: px(9), draw: () => mapIcon(x, svc, X, Y, px(24)), label: m.label && z > 2.6 ? { text: m.label, dy: px(17), font: `600 ${px(11)}px "Alegreya Sans", sans-serif`, fill: '#2a1a0a' } : undefined, hit: { name: m.label ?? st.name, sub: st.name } });
      } else if (m.kind === 'fair' && on('post')) {
        add({ pri: 35, X, Y, r: px(10), draw: () => mapIcon(x, 'fair', X, Y, px(26)), hit: { name: m.label ?? 'Festival stall', sub: 'Festival stall: trade tokens here' } });
      } else if (m.kind === 'post' && on('post') && z > 1) {
        add({ pri: 30, X, Y, r: px(9), draw: () => mapIcon(x, 'post', X, Y, px(24)), hit: { name: m.label ?? 'Charter Post', sub: 'Charter Post stop: a coach to other towns' } });
      } else if (m.kind === 'npc' && on('people') && z > 1.4) {
        add({ pri: 10, X, Y, r: px(5), draw: () => bead(x, X, Y, px(3.6), '#fff8dc', '#c8aa6a'),
          label: m.label && z > 2.6 ? { text: m.label, dy: px(13), font: `600 ${px(11)}px "Alegreya Sans", sans-serif`, fill: '#2a1a0a' } : undefined, hit: m.label ? { name: m.label, sub: 'Townsperson' } : undefined });
      } else if (m.kind === 'ally' || m.kind === 'other') {
        const ally = m.kind === 'ally';
        add({ pri: ally ? 85 : 50, X, Y, r: px(6), keep: true, draw: () => bead(x, X, Y, px(ally ? 6 : 5), ally ? '#c4ffa4' : '#c0e8ff', ally ? '#4a9a2a' : '#2f86c0'),
          label: m.label ? { text: m.label, dy: px(15), font: `700 ${px(12)}px "Alegreya Sans", sans-serif`, fill: ally ? '#1f4a10' : '#24435a' } : undefined, hit: m.label ? { name: m.label, sub: ally ? 'In your group' : 'Another player' } : undefined });
      } else if (ACT_KINDS.has(m.kind)) {
        const task = m.kind === 'task' || m.kind === 'taskDone' || m.kind === 'treasure';
        if (!on(m.kind === 'event' ? 'events' : task ? 'tasks' : 'bosses')) continue;
        if ((m.kind === 'task' || m.kind === 'taskDone') && z < 0.7) continue;
        if (m.kind === 'taskDone' && z < 1.2) continue;
        const big = m.kind === 'boss' || m.kind === 'event' || m.kind === 'shard';
        add({
          pri: m.kind === 'boss' ? 80 : m.kind === 'event' || m.kind === 'shard' ? 75 : m.kind === 'treasure' ? 60 : m.kind === 'bossSoon' ? 45 : m.kind === 'task' ? 38 : 15,
          X, Y, r: px(big ? 12 : 10), keep: big || m.kind === 'treasure',
          draw: () => mapIcon(x, m.kind, X, Y, px(m.kind === 'boss' ? 38 : big ? 32 : m.kind === 'taskDone' ? 20 : 26)),
          label: m.label && (big || m.kind === 'treasure' || m.kind === 'hunt' || m.kind === 'project' || m.kind === 'bossSoon' ? z > 0.35 : z > 1.2) ? { text: m.label, dy: px(21), font: `700 ${px(13)}px "Alegreya", serif`, fill: ACT_COLOR[m.kind] === '#ffd23a' ? '#5a3a00' : '#4a1208' } : undefined,
          hit: { name: m.label ?? '', sub: m.kind === 'treasure' ? 'Dig a few strides from the landmark here' : m.kind === 'task' ? 'Parish task: the locals want a hand' : m.kind === 'taskDone' ? 'Parish task: done' : m.kind === 'event' ? 'Event under way' : m.kind === 'boss' ? 'World boss: up now' : m.kind === 'bossSoon' ? 'World boss: rising soon' : 'A Shardfall: a star has come down' },
        });
      } else if (m.kind === 'storm' && !I) {
        // A storm at sea: its cloud drawn at its true size, arms winding in, and its name
        const R = Math.max(px(13), (m.r ?? 300) * k);
        add({ pri: 71, X, Y, r: Math.max(px(14), R * 0.5), keep: true, draw: () => stormGlyph(x, X, Y, R),
          label: z > 0.25 ? { text: m.label ?? 'Storm', dy: R + px(12), font: `700 ${px(14)}px "Alegreya", serif`, fill: '#1f2c44' } : undefined,
          hit: { name: m.label ?? 'Storm', sub: `Storm at sea, with waterspouts. Blows out in about ${Math.max(1, Math.round((m.left ?? 60) / 60))} minutes` } });
      } else if (m.kind === 'gammer' && !I) {
        // Gammer: a turtle heading the way she swims, sized to be found from far out, and where she's bound
        const s = Math.max(1.3, Math.min(3.2, z * 1.6));
        add({ pri: 72, X, Y, r: px(10 * s), keep: true, draw: () => turtleGlyph(x, X, Y, dpr * s, -(m.yaw ?? 0)),
          label: z > 0.25 ? { text: 'Gammer', dy: px(12 * s + 10), font: `700 ${px(14)}px "Alegreya", serif`, fill: '#22380e' } : undefined,
          hit: { name: 'Gammer', sub: gammerNote() } });
      } else if (m.kind === 'giver' && on('quests') && z > 1.1) {
        add({ pri: 42, X, Y, r: px(8), draw: () => mapIcon(x, 'giver', X, Y - px(5), px(24)), hit: { name: 'Someone with work', sub: 'Has a quest to offer' } });
      } else if (m.kind === 'quest' && on('quests')) {
        const s = m.focus ? 1.35 : 1;
        add({
          pri: m.focus ? 100 : 90, X, Y, r: px(11 * s), keep: true,
          draw: () => mapIcon(x, m.focus ? 'questfocus' : 'quest', X, Y, px(m.focus ? 40 : 32)),
          label: m.focus && m.label ? { text: m.label, dy: px(27), font: `700 ${px(14)}px "Alegreya", serif`, fill: '#5a3a00' } : undefined,
          hit: { name: m.label ?? 'Objective', sub: m.sub ?? 'From your journal' },
        });
      }
    }
    // Place them, most important first: anything that would sit on top of one already placed gives way (unless it's one
    // that must always show), then draw the least important first so the rest sit over it
    items.sort((a, b) => b.pri - a.pri);
    const placed: Placed[] = [];
    for (const it of items) {
      if (!it.keep && placed.some((p) => Math.hypot(p.X - it.X, p.Y - it.Y) < (p.r + it.r) * 0.8)) continue;
      placed.push(it);
    }
    for (const it of [...placed].reverse()) { x.globalAlpha = it.alpha ?? 1; it.draw(); x.globalAlpha = 1; }
    // Names, most important first, each only where it has room
    const boxes: [number, number, number, number][] = [];
    x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const it of placed) {
      if (it.hit) hits.push({ x: it.X, y: it.Y, ...it.hit });
      if (it.wm) this.wmHits.push({ x: it.X, y: it.Y, ...it.wm });
      const L = it.label;
      if (!L) continue;
      x.font = L.font;
      const w = x.measureText(L.text).width + px(L.plaque ? 16 : 6), h = px(L.plaque ? 20 : 15), bx = it.X - w / 2, by = it.Y + L.dy - h / 2;
      if (boxes.some(([a, b, c2, d]) => bx < a + c2 && bx + w > a && by < b + d && by + h > b)) continue;
      if (placed.some((p) => p !== it && p.pri > it.pri && Math.hypot(p.X - it.X, p.Y - (it.Y + L.dy)) < p.r + h * 0.4)) continue;
      boxes.push([bx, by, w, h]);
      x.globalAlpha = L.alpha ?? 1;
      if (L.plaque) {
        // A town's name on a small dark plaque, gold-edged, like the big games' city labels
        x.fillStyle = 'rgba(38, 25, 13, 0.88)'; x.strokeStyle = 'rgba(243, 213, 138, 0.7)'; x.lineWidth = px(1.2);
        x.beginPath(); x.roundRect(bx, by, w, h, px(4)); x.fill(); x.stroke();
        x.fillStyle = L.fill; x.fillText(L.text, it.X, it.Y + L.dy + px(0.5));
      } else label(L.text, it.X, it.Y + L.dy, L.font, L.fill);
      x.globalAlpha = 1;
    }
    if (this.pin) {
      const X = sx(this.pin.x), Y = sy(this.pin.z);
      mapIcon(x, 'pin', X, Y - px(12), px(32));
      hits.push({ x: X, y: Y - px(14), name: 'Your waypoint', sub: `${Math.round(this.pin.x)}, ${Math.round(this.pin.z)} · ${padWords('right-click to clear')}` });
    }
    if (me) {
      x.save(); x.translate(sx(me.x), sy(me.z)); x.rotate(-(me.yaw ?? 0) + Math.PI); x.scale(dpr, dpr);
      youDart(x);
      x.restore();
    }
    // A scale bar that picks a round length for the zoom
    const steps = [10, 25, 50, 100, 250, 500, 1000];
    const len = steps.find((m) => m * k > px(90)) ?? 1000;
    x.fillStyle = 'rgba(33, 22, 13, 0.75)';
    x.fillRect(px(14), ch - px(40), len * k + px(70), px(28));
    x.fillStyle = '#f3d58a';
    x.fillRect(px(22), ch - px(24), len * k, px(3));
    for (const t of [0, 0.5, 1]) x.fillRect(px(22) + len * k * t - px(1), ch - px(30), px(2), px(12));
    x.textAlign = 'left';
    label(len + ' m', px(30) + len * k, ch - px(24), `600 ${px(13)}px "Alegreya Sans", sans-serif`, '#f3d58a', 'rgba(33, 22, 13, 0.8)', 3);
    // Hover: the nearest icon's name
    V.hits = hits;
    if (V.hover) {
      let best: (typeof hits)[number] | null = null, bd = px(16);
      for (const h of hits) { const d = Math.hypot(h.x - V.hover.x * dpr, h.y - V.hover.y * dpr); if (d < bd) { bd = d; best = h; } }
      if (best) {
        x.font = `700 ${px(15)}px "Alegreya", serif`;
        const w1 = x.measureText(best.name).width;
        x.font = `500 ${px(12)}px "Alegreya Sans", sans-serif`;
        const w = Math.max(w1, x.measureText(best.sub).width) + px(20);
        const bx = Math.min(cw - w - px(6), best.x + px(14)), by = Math.max(px(6), best.y - px(48));
        x.fillStyle = 'rgba(35, 24, 14, 0.95)'; x.strokeStyle = 'rgba(243, 213, 138, 0.6)'; x.lineWidth = px(1);
        x.beginPath(); x.roundRect(bx, by, w, px(42), px(6)); x.fill(); x.stroke();
        x.textAlign = 'left'; x.textBaseline = 'alphabetic';
        x.fillStyle = '#f3d58a'; x.font = `700 ${px(15)}px "Alegreya", serif`; x.fillText(best.name, bx + px(10), by + px(18));
        x.fillStyle = '#c8c2d4'; x.font = `500 ${px(12)}px "Alegreya Sans", sans-serif`; x.fillText(best.sub, bx + px(10), by + px(34));
      }
    }
    const home = this.ctx.homeName();
    const homeBtn = home ? `<button class="btn small map-home" title="Free, from anywhere outside a fight or a dungeon (/home)">Travel home: ${esc(home.replace(/^your /, ''))}</button>` : '';
    this.q('#map-panel .footer').innerHTML = (document.body.classList.contains('touch')
      ? '<span>Pinch to zoom · drag to pan · tap a blue waymark to travel · tap elsewhere to set a waypoint</span>'
      : '<span>Wheel to zoom · drag to pan · click a blue waymark to travel · click elsewhere for a waypoint (right-click clears it)</span><span>M to close</span>') + homeBtn;
    this.q('#map-panel .footer .map-home')?.addEventListener('click', () => this.ctx.travelHome());
  }

  /** The map canvas, its zoom buttons and legend chips, and the mouse handling. */
  private buildMapView(body: HTMLElement): HTMLCanvasElement {
    body.innerHTML = '';
    const c = document.createElement('canvas');
    const V = this.mapView;
    const ctl = el('div', 'map-ctl');
    ctl.innerHTML = '<button class="mm-b wide" data-world title="The whole known world, and the ships between its lands">World</button><button class="mm-b" data-z="1" title="Zoom in">+</button><button class="mm-b" data-z="-1" title="Zoom out">−</button><button class="mm-b me" title="Centre on you">◎</button>';
    const legend = el('div', 'map-legend');
    for (const [f, name, tip] of [['quests', 'Quests', 'Your objectives, and people with work'], ['towns', 'Towns', 'Towns and villages (hover one to see what it has)'], ['waymarks', 'Waymarks', 'Blue: travel by clicking. Grey: walk up to one to attune it'], ['events', 'Events', 'Events under way'], ['bosses', 'Bosses', 'World bosses and Shardfalls'], ['tasks', 'Tasks', 'Parish tasks and treasure maps'], ['landmarks', 'Places', 'Dungeons, delves, vistas and the places you have found'], ['services', 'Services', 'Bank, crafting, merchants, stables, temples, taverns (zoom in to a town)'], ['post', 'Post', 'Charter Post stops and festival stalls'], ['people', 'People', 'Townsfolk (zoom right in)']] as const) {
      const chip = el('button', 'chip' + (V.hidden.has(f) ? '' : ' on'));
      chip.innerHTML = `<img src="${mapIconUrl(LEGEND[f] ?? 'star')}" alt="">${name}`;
      chip.title = tip;
      chip.addEventListener('click', () => { if (V.hidden.has(f)) V.hidden.delete(f); else V.hidden.add(f); chip.classList.toggle('on', !V.hidden.has(f)); this.ctx.sfx('click'); });
      legend.append(chip);
    }
    body.append(c, ctl, legend);
    const zoomAt = (f: number, mx: number, my: number) => {
      const before = { x: V.cx + (mx * V.dpr - c.width / 2) / V.k, z: V.cz + (my * V.dpr - c.height / 2) / V.k };
      V.k = Math.max(V.kMin, Math.min(V.kMax, V.k * f));
      V.cx = before.x - (mx * V.dpr - c.width / 2) / V.k; V.cz = before.z - (my * V.dpr - c.height / 2) / V.k;
    };
    ctl.querySelectorAll('[data-z]').forEach((btn) => btn.addEventListener('click', () => zoomAt((btn as HTMLElement).dataset.z === '1' ? 1.6 : 1 / 1.6, c.clientWidth / 2, c.clientHeight / 2)));
    ctl.querySelector('.me')!.addEventListener('click', () => { V.fresh = true; V.world = false; this.renderMap(); });
    const wb = ctl.querySelector<HTMLElement>('[data-world]')!;
    wb.addEventListener('click', () => { V.world = !V.world; wb.textContent = V.world ? 'Here' : 'World'; wb.title = V.world ? 'Back to the land you are in' : 'The whole known world, and the ships between its lands'; this.ctx.sfx('click'); this.renderMap(); });
    c.addEventListener('wheel', (e) => { e.preventDefault(); const r = c.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.25 : 0.8, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    // Pointer events, so a finger drags the map and two fingers pinch it, as a mouse drags and wheels it
    const pick = (mx: number, my: number): void => {
      if (V.world) return;
      const wx = V.cx + (mx * V.dpr - c.width / 2) / V.k, wz = V.cz + (my * V.dpr - c.height / 2) / V.k;
      // A waymark there: offer the trip instead of setting a waypoint
      const wm = this.wmHits.find((h) => Math.hypot(h.x - mx * V.dpr, h.y - my * V.dpr) < 16 * V.dpr);
      if (wm) { this.offerWaymark(wm.id, wm.name); return; }
      // Tapping the waypoint again takes it away (a finger has no right button)
      if (this.pin && Math.hypot(this.pin.x - wx, this.pin.z - wz) * V.k / V.dpr < 16) { this.pin = null; this.ctx.sfx('click'); return; }
      if (wx >= WMIN && wz >= WMIN && (wz < WMAX ? wx < WMAX_X : wx < WMAX && wz < WMAX_Z)) { this.pin = { x: wx, z: wz }; this.ctx.sfx('click'); }
    };
    // A controller's hold on it: a mark in the middle, and the map moved about under it (systems/Gamepad.ts)
    body.append(el('div', 'map-cross'));
    this.mapPad = {
      pan: (dx, dy) => { V.cx += (dx * V.dpr) / V.k; V.cz += (dy * V.dpr) / V.k; V.hover = { x: c.clientWidth / 2, y: c.clientHeight / 2 }; },
      zoom: (k) => zoomAt(k, c.clientWidth / 2, c.clientHeight / 2), pick: () => pick(c.clientWidth / 2, c.clientHeight / 2),
      home: () => { V.fresh = true; V.world = false; this.renderMap(); },
    };
    let drag: { x: number; y: number; moved: number } | null = null;
    const fingers = new Map<number, { x: number; y: number }>();
    let pinch = 0;
    c.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      c.setPointerCapture(e.pointerId);
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (fingers.size === 2) { const [p, q] = [...fingers.values()]; pinch = Math.hypot(p.x - q.x, p.y - q.y); drag = null; }
      else drag = { x: e.clientX, y: e.clientY, moved: 0 };
    });
    const lift = (e: PointerEvent) => { fingers.delete(e.pointerId); if (fingers.size < 2) pinch = 0; };
    c.addEventListener('pointercancel', (e) => { lift(e); drag = null; });
    window.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      if (e.pointerType === 'mouse') V.hover = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom ? { x: e.clientX - r.left, y: e.clientY - r.top } : null;
      if (fingers.has(e.pointerId)) fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && fingers.size === 2) {
        const [p, q] = [...fingers.values()];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d > 0) zoomAt(d / pinch, (p.x + q.x) / 2 - r.left, (p.y + q.y) / 2 - r.top);
        pinch = d;
        return;
      }
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY;
      V.cx -= (dx * V.dpr) / V.k; V.cz -= (dy * V.dpr) / V.k;
      c.style.cursor = 'grabbing';
    });
    window.addEventListener('pointerup', (e) => {
      lift(e);
      if (!drag) return;
      const click = drag.moved < 5;
      drag = null; c.style.cursor = '';
      if (!click) return;
      const r = c.getBoundingClientRect();
      pick(e.clientX - r.left, e.clientY - r.top);
    });
    c.addEventListener('contextmenu', (e) => { e.preventDefault(); this.pin = null; });
    return c;
  }

  /** A small box over the map: go to this waymark for so many marks? */
  private offerWaymark(id: string, name: string): void {
    const body = this.q('#map-panel .body');
    body.querySelector('.wm-go')?.remove();
    const fare = this.ctx.waymarkFare(id);
    const box = el('div', 'wm-go frame');
    box.innerHTML = fare === null
      ? `<b>${esc(name)}</b><span>You can't travel by waymark just now.</span><div class="row"><button class="btn sm no">Close</button></div>`
      : `<b>${esc(name)}</b><span>Travel there for ${fare} mark${fare === 1 ? '' : 's'}? You have ${this.ctx.save.marks}.</span><div class="row"><button class="btn sm no">Stay</button><button class="btn sm go"${this.ctx.save.marks < fare ? ' disabled' : ''}>Travel</button></div>`;
    box.querySelector('.no')!.addEventListener('click', () => box.remove());
    box.querySelector('.go')?.addEventListener('click', () => { box.remove(); this.ctx.travelWaymark(id); });
    body.append(box);
    this.ctx.sfx('click');
  }

  /** The options' open tab. */
  private settingsTab = 'video';
  private renderSettings(): void {
    if (!this.fsWatch) {
      this.fsWatch = true;
      document.addEventListener('fullscreenchange', () => { const b = this.root.querySelector<HTMLInputElement>('#settings-panel input[data-fs]'); if (b) b.checked = !!document.fullscreenElement; });
    }
    const body = this.q('#settings-panel .body');
    const st = this.ctx.save.settings;
    const sliders: [keyof typeof st, string, number, number, number][] = [
      ['viewDist', 'View distance', 4, 16, 1],
      ['master', 'Master volume', 0, 1, 0.05], ['sfx', 'Effects', 0, 1, 0.05], ['ambience', 'Ambience', 0, 1, 0.05], ['music', 'Music', 0, 1, 0.05],
      ['renderScale', 'Render scale', 0.5, 1, 0.05],
      ['mouseSens', 'Mouse look speed', 0.3, 2.5, 0.05],
      ['uiScale', 'Interface size', 0.8, 1.3, 0.05],
      ['fov', 'Field of view', 50, 90, 1],
    ];
    const slider = ([k, label, min, max, step]: (typeof sliders)[number]) => `<div class="setting"><span>${label}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${st[k]}" data-k="${k}"><span class="v">${typeof st[k] === 'number' ? (k === 'dayLength' || k === 'viewDist' || k === 'fov' ? st[k] : Math.round((st[k] as number) * 100) + '%') : ''}</span></div>`;
    const S = (k: string) => slider(sliders.find((x) => x[0] === k)!);
    // In tabs, as the big games keep their options (owner 2026-11-12: "too much scrolling around")
    const colourVision = `<div class="setting"><span>Colour vision</span><select data-cv>${(Object.keys(COLOUR_VISION_NAMES) as ColourVision[]).map((k) => `<option value="${k}"${(st.colourVision ?? 'standard') === k ? ' selected' : ''}>${COLOUR_VISION_NAMES[k]}</option>`).join('')}</select><span></span></div>`;
    const rest = `<div class="setting"><span>Shadows</span><input type="checkbox" ${st.shadows ? 'checked' : ''} data-k="shadows"><span></span></div>`
      + `<div class="setting"><span>Light shafts, bloom and colour (turn off on a slow computer)</span><input type="checkbox" ${st.finePicture !== false ? 'checked' : ''} data-k="finePicture"><span></span></div>`
      + `<div class="setting"><span>Invert mouse look</span><input type="checkbox" ${st.invertY ? 'checked' : ''} data-k="invertY"><span></span></div>`
      + (document.body.classList.contains('touch') && 'vibrate' in navigator ? `<div class="setting"><span>Buzz under your thumb</span><input type="checkbox" ${st.buzz !== false ? 'checked' : ''} data-k="buzz"><span></span></div>` : '')
      + `<div class="setting"><span>Auto-attack: Strike keeps striking your target</span><input type="checkbox" ${st.autoAttack !== false ? 'checked' : ''} data-k="autoAttack"><span></span></div>`
      + `<div class="setting"><span>Show the Trade channel (/trade)</span><input type="checkbox" ${st.hideTrade ? '' : 'checked'} data-trade><span></span></div>`
      + `<div class="setting"><span>Filter strong language</span><input type="checkbox" ${st.filterChat ? 'checked' : ''} data-k="filterChat"><span></span></div>`
      + (st.ignored.length ? `<div class="setting"><span>Ignoring</span><span class="v" style="flex:2">${st.ignored.map(esc).join(', ')} <small>(/unignore name)</small></span></div>` : '')
      // Full screen on a computer (phones and tablets go full screen their own way, or can't)
      + (document.fullscreenEnabled && !document.body.classList.contains('touch') ? `<div class="setting"><span>Full screen</span><input type="checkbox" ${document.fullscreenElement ? 'checked' : ''} data-fs><span></span></div>` : '')
      ;
    const padB = (b: string) => b.replace(/\b(RT|LT|RB|LB|A|B|X|Y|Start)\b/g, (t) => this.padButton(t));
    const keys = this.padOn ? `<div class="help-grid">${PAD_HELP.map(([b, t]) => `<kbd>${padB(b)}</kbd><span>${t}</span>`).join('')}</div>` : `<div class="help-grid">
        <kbd>W A S D</kbd><span>Move (relative to the camera)</span>
        <kbd>Mouse drag</kbd><span>Turn the camera · wheel zooms</span>
        <kbd>Shift</kbd><span>Sprint (uses energy)</span>
        <kbd>Space</kbd><span>Jump</span>
        <kbd>Click / 1</kbd><span>Strike · three-hit combo</span>
        <kbd>2</kbd><span>Cleave with a sword or a great blade; with anything else, that weapon's own skill</span>
        <kbd>3 – 8</kbd><span>Weapon skill, heal, your calling's skills and elite, as you reach their levels</span>
        <kbd>Q</kbd><span>Dodge roll, invulnerable while rolling</span>
        <kbd>V</kbd><span>Hold to block: half the blow from in front, for stamina; raised just as it lands, none of it, and the attacker reels</span>
        <kbd>Tab</kbd><span>Target the nearest enemy</span>
        <kbd>G</kbd><span>Call your horse, or get down (halters are sold in the towns)</span>
        <kbd>E</kbd><span>Talk, gather, use, pull in a bite</span>
        <kbd>Enter</kbd><span>Chat, when playing online</span>
        <kbd>P</kbd><span>Group finder</span>
        <kbd>O</kbd><span>Social</span>
        <kbd>F</kbd><span>Eat food</span>
        <kbd>Touch</kbd><span>Left thumb moves · drag elsewhere to look · pinch to zoom · tap the action bar for skills</span>
        <kbd>B / I</kbd><span>Pack</span>
        <kbd>K</kbd><span>Skills</span>
        <kbd>J</kbd><span>Journal</span>
        <kbd>M</kbd><span>Map</span>
        <kbd>Esc</kbd><span>Close windows</span>
      </div>`;
    const restRows = rest.split('<div class="setting">').filter(Boolean).map((r) => '<div class="setting">' + r);
    const row = (label: string) => restRows.find((r) => r.includes(`<span>${label}`)) ?? '';
    // (the usual PC options, owner 2026-11-12: quality at a click, a frame cap and counter, field of view, names, numbers, shake, keys)
    const tick = (k: string, label: string) => `<div class="setting"><span>${label}</span><input type="checkbox" ${(st as unknown as Record<string, unknown>)[k] !== false && (k !== 'showFps' || st.showFps) ? 'checked' : ''} data-k="${k}"><span></span></div>`;
    if (st.fov === undefined) st.fov = 58;
    const presets = `<div class="setting"><span>Quality</span><span class="set-q">${(['Low', 'Medium', 'High', 'Ultra'] as const).map((q) => `<button class="btn sm ghost" data-q="${q}">${q}</button>`).join('')}</span><span></span></div>`;
    const touchB = navigator.maxTouchPoints > 0 ? `<div class="setting"><span>Touch buttons</span><select data-touchb>${([['auto', 'While you use the touch screen'], ['always', 'Always'], ['never', 'Never']] as const).map(([v, n]) => `<option value="${v}"${(st.touchButtons ?? 'auto') === v ? ' selected' : ''}>${n}</option>`).join('')}</select></div>` : '';
    const padP = touchB + `<div class="setting"><span>Button prompts</span><select data-padp>${([['auto', 'Whatever you are using'], ['keys', 'Keyboard and mouse'], ['xbox', 'Xbox controller'], ['ps', 'PlayStation controller'], ['nintendo', 'Nintendo controller']] as const).map(([v, n]) => `<option value="${v}"${(st.padPrompts ?? 'auto') === v ? ' selected' : ''}>${n}</option>`).join('')}</select><span></span></div>`;
    const cap = `<div class="setting"><span>Frame rate limit</span><select data-cap>${[0, 30, 60, 120, 144].map((n) => `<option value="${n}"${(st.fpsCap ?? 0) === n ? ' selected' : ''}>${n ? n + ' a second' : 'None'}</option>`).join('')}</select><span></span></div>`;
    const bindRows = KEY_ACTIONS.map(([code, label]) => { const now = st.keys?.[code] ?? code; return `<div class="setting key-row"><span>${label}</span><button class="btn sm ghost key-b${now !== code ? ' moved' : ''}" data-bind="${code}">${keyName(now)}</button><span></span></div>`; }).join('');
    const pages: Record<string, [string, string]> = {
      news: ['What\'s new', `<div class="set-news">${newsHtml(3)}</div>`],
      video: ['Picture', presets + S('viewDist') + S('renderScale') + S('fov') + cap + row('Shadows') + row('Light shafts') + tick('showFps', 'Show the frame rate') + row('Full screen') + colourVision],
      sound: ['Sound', S('master') + S('sfx') + S('ambience') + S('music')],
      controls: ['Controls', (this.padOn ? '<h4 class="sec">Controller</h4>' + keys : '') + padP + S('mouseSens') + row('Invert mouse look') + row('Auto-attack') + tick('shake', 'Camera shake') + `<h4 class="sec">Keys <small>click one, then press the key you want; Esc leaves it</small></h4><div class="key-list">${bindRows}</div><button class="btn sm ghost" data-keyreset>Put every key back</button>`],
      help: ['Help', `<div class="set-help">${HELP.map(([sec, qs]) => `<h4 class="sec">${esc(sec)}</h4>` + qs.map(([q, a]) => `<details class="help-q"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')).join('')}</div>`],
      ui: ['Interface and chat', S('uiScale') + tick('playerNames', 'Names over players') + tick('npcNames', 'Names over people') + tick('combatText', 'Numbers in a fight') + row('Show the Trade channel') + row('Filter strong language') + row('Ignoring')],
    };
    // Leaving a dungeon or the tower, ESO's way: here at the top of the menu while you're in one
    const inst = this.ctx.instance?.();
    if (inst) for (const k of Object.keys(pages)) pages[k][1] = `<div class="setting"><span>You're in ${esc(inst)}</span><button class="btn sm danger" data-leaveinst>Leave it</button><span></span></div>` + pages[k][1];
    if (!this.ctx.inMenu) pages.char = ['Character', '<div style="display:flex;flex-direction:column;gap:8px;margin-top:6px"><button class="btn ghost" data-act="title">Save and quit to character select</button><button class="btn danger" data-act="reset">Delete character</button></div>'];
    try { if (localStorage.getItem('everrealm.menuNews') !== String(NEWS_V)) { localStorage.setItem('everrealm.menuNews', String(NEWS_V)); this.settingsTab = 'news'; } } catch { /* private window */ }
    if (!pages[this.settingsTab]) this.settingsTab = 'video';
    body.innerHTML = `<div class="bag-tabs set-tabs">${Object.entries(pages).map(([k, [n]]) => `<button class="bag-tab${k === this.settingsTab ? ' sel' : ''}" data-sett="${k}">${n}</button>`).join('')}</div><div class="set-page">${pages[this.settingsTab][1]}</div>`;
    body.querySelectorAll<HTMLElement>("[data-sett]").forEach((b) => b.addEventListener("click", () => { this.settingsTab = b.dataset.sett!; this.renderSettings(); }));
    body.querySelector<HTMLInputElement>('input[data-trade]')?.addEventListener('change', (e) => { st.hideTrade = !(e.target as HTMLInputElement).checked; this.ctx.settingsChanged(); });
    body.querySelector<HTMLSelectElement>('select[data-cap]')?.addEventListener('change', (e) => { st.fpsCap = Number((e.target as HTMLSelectElement).value); this.ctx.settingsChanged(); });
    body.querySelector<HTMLSelectElement>('select[data-touchb]')?.addEventListener('change', (e) => { st.touchButtons = (e.target as HTMLSelectElement).value as typeof st.touchButtons; this.ctx.settingsChanged(); dispatchEvent(new Event('touchbuttons')); });
    body.querySelector<HTMLSelectElement>('select[data-padp]')?.addEventListener('change', (e) => { st.padPrompts = (e.target as HTMLSelectElement).value as typeof st.padPrompts; this.ctx.settingsChanged(); this.applyPadPrompts(); });
    body.querySelectorAll<HTMLElement>('[data-q]').forEach((b) => b.addEventListener('click', () => {
      const q = b.dataset.q as 'Low' | 'Medium' | 'High' | 'Ultra';
      const set = { Low: { viewDist: 5, renderScale: 0.7, shadows: false, finePicture: false }, Medium: { viewDist: 7, renderScale: 0.85, shadows: true, finePicture: false }, High: { viewDist: 9, renderScale: 1, shadows: true, finePicture: true }, Ultra: { viewDist: 13, renderScale: 1, shadows: true, finePicture: true } }[q];
      Object.assign(st, set);
      this.ctx.settingsChanged();
      this.system(`Picture set to ${q}.`);
      this.renderSettings();
    }));
    body.querySelectorAll<HTMLElement>('[data-bind]').forEach((b) => b.addEventListener('click', () => {
      const action = b.dataset.bind!;
      b.textContent = 'Press a key';
      b.classList.add('waiting');
      Input.capture = (code) => {
        if (code === 'Escape') { this.renderSettings(); return; }
        const keys = { ...(st.keys ?? {}) }, was = keys[action] ?? action;
        // (whatever was on that key takes this one's old key: a swap, so nothing is left without a key)
        const other = KEY_ACTIONS.map(([c]) => c).find((c) => c !== action && (keys[c] ?? c) === code);
        keys[action] = code;
        if (other) keys[other] = was;
        st.keys = keys;
        this.ctx.settingsChanged();
        this.renderSettings();
      };
    }));
    body.querySelector('[data-leaveinst]')?.addEventListener('click', () => this.ask('Leave and go back outside? A group carries on without you.', () => { this.closeAll(); this.ctx.leaveInstance?.(); }, () => {}, 30));
    body.querySelector('[data-keyreset]')?.addEventListener('click', () => { st.keys = {}; this.ctx.settingsChanged(); this.renderSettings(); });
    body.querySelector<HTMLSelectElement>('select[data-cv]')?.addEventListener('change', (e) => { st.colourVision = (e.target as HTMLSelectElement).value as ColourVision; this.ctx.settingsChanged(); });
    body.querySelector<HTMLInputElement>('input[data-fs]')?.addEventListener('change', (e) => {
      const on = (e.target as HTMLInputElement).checked;
      (on ? document.documentElement.requestFullscreen() : document.exitFullscreen()).catch(() => { (e.target as HTMLInputElement).checked = !!document.fullscreenElement; });
    });
    body.querySelectorAll<HTMLInputElement>('input[data-k]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const k = inp.dataset.k as keyof typeof st;
        if (inp.type === 'checkbox') (st as unknown as Record<string, unknown>)[k] = inp.checked;
        else (st as unknown as Record<string, unknown>)[k] = Number(inp.value);
        const v = inp.nextElementSibling as HTMLElement;
        if (v && inp.type !== 'checkbox') v.textContent = k === 'dayLength' || k === 'viewDist' || k === 'fov' ? inp.value : Math.round(Number(inp.value) * 100) + '%';
        this.ctx.settingsChanged();
      });
    });
    body.querySelector('[data-act="title"]')?.addEventListener('click', () => location.reload());
    body.querySelector('[data-act="reset"]')?.addEventListener('click', () => {
      this.ask(`Delete ${this.ctx.save.name} and all their progress? This cannot be undone.`, () => this.ctx.resetSave(), () => {}, 30);
    });
    this.q('#settings-panel .footer').innerHTML = '<span>Progress saves to this browser automatically</span>';
  }

  /** True while the lockpicking overlay is up (the game ignores its own keys then). */
  picking = false;

  /**
   * Picking a lock: a row of pins, each tumbler bobbing past the shear line. Press E, Space or
   * click as it crosses the line to set the pin. A slip snaps a pick and the pin drops back.
   * Resolves true when the last pin sets, false on Esc or when the picks run out.
   */
  lockpick(title: string, pins: number, zone: number, speed: number, picks: () => number, snap: () => void): Promise<boolean> {
    const box = el('div', 'frame');
    box.id = 'lockpick';
    const lines = Array.from({ length: pins }, (_, i) => 0.28 + ((Math.sin(i * 12.9898 + pins * 7.1) + 1) / 2) * 0.44);
    box.innerHTML = `<h4>${esc(title)}</h4><div class="lp-pins">${lines.map((b) => `<div class="lp-pin"><i class="lp-line" style="bottom:calc(${(b - zone / 2) * 100}% );height:${zone * 100}%"></i><b class="lp-tumbler"></b></div>`).join('')}</div><p class="lp-help"></p>`;
    this.root.append(box);
    this.picking = true;
    const cols = [...box.querySelectorAll<HTMLElement>('.lp-pin')];
    const help = box.querySelector<HTMLElement>('.lp-help')!;
    let i = 0, t0 = performance.now(), raf = 0, done = false, y = 0;
    const touch = document.body.classList.contains('touch');
    const say = () => { help.textContent = padWords(`Lockpicks: ${picks()} · ${touch ? 'Tap' : 'E, Space or click'} as the pin crosses the line · ${touch ? 'Back' : 'Esc'} to stop`); };
    say();
    return new Promise<boolean>((resolve) => {
      const finish = (ok: boolean) => {
        if (done) return;
        done = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('keydown', key, true);
        setTimeout(() => { box.remove(); this.picking = false; resolve(ok); }, ok ? 380 : 120);
      };
      const press = () => {
        if (done || i >= pins) return;
        if (Math.abs(y - lines[i]) <= zone / 2) {
          cols[i].classList.add('set');
          cols[i].querySelector<HTMLElement>('.lp-tumbler')!.style.bottom = `calc(${lines[i] * 100}% - 7px)`;
          this.ctx.sfx('click');
          i++;
          t0 = performance.now();
          if (i >= pins) finish(true);
        } else {
          snap();
          cols[i].classList.remove('slip'); void cols[i].offsetWidth; cols[i].classList.add('slip');
          if (picks() < 1) { help.textContent = 'The last pick snaps.'; finish(false); return; }
          say();
          t0 = performance.now();
        }
      };
      const key = (e: KeyboardEvent) => {
        if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(false); return; }
        if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) press(); }
      };
      window.addEventListener('keydown', key, true);
      box.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
      const frame = () => {
        if (done) return;
        if (i < pins) {
          // The tumbler bobs up and down, a little quicker on each pin
          const t = (performance.now() - t0) / 1000;
          y = 0.5 - Math.cos(t * speed * (2.2 + i * 0.25)) * 0.45;
          cols[i].querySelector<HTMLElement>('.lp-tumbler')!.style.bottom = `calc(${y * 100}% - 7px)`;
          cols.forEach((c, k) => c.classList.toggle('on', k === i));
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    });
  }

  /** What's new (data/whatsNew.ts): the read panel, with the updates' lists. */
  showNews(html: string): void {
    const p = this.q('#read-panel');
    delete p.dataset.read; this.reader?.close(); p.querySelector('h3')!.textContent = "What's new";
    p.querySelector('.body')!.innerHTML = `<div class="paper news-paper">${html}<p class="news-foot">/news shows this again.</p></div>`;
    this.open.add('read');
    p.classList.add('show');
    this.ctx.sfx('open');
  }

  private reader: Reader | null = null;
  /** Something to read, on whatever it's written on (ui/reader.ts). With no style given, its title says. */
  showReadable(title: string, text: string, style?: ReadStyle): void {
    const p = this.q('#read-panel'), s = style ?? { kind: kindOf('', title) };
    p.querySelector('h3')!.textContent = title; p.style.left = p.style.top = '';
    const b = (x: string) => esc(this.padButton(x)), key = (k: string, what: string) => `<span class="jk"><kbd>${k}</kbd> ${what}</span>`;
    this.reader ??= new Reader(p, { sfx: (n) => this.ctx.sfx(n), esc, keys: (turns) => (document.body.classList.contains('touch') ? '' : this.padIn ? (turns ? key(`${b('LT')} ${b('RT')}`, 'turn the page') : '') + key(b('B'), 'close') : (turns ? key('← →', 'turn the page') : '') + key('Esc', 'close')) });
    this.open.add('read');
    p.classList.add('show');
    this.reader.show(title, text, s);
    this.ctx.sfx(s.kind === 'look' || s.kind === 'stone' || s.kind === 'wood' ? 'open' : 'page');
  }
  /** A book or a letter's open, with the journal behind it or not. */
  reading = (): boolean => this.isOpen('read') && !!this.q('#read-panel').dataset.read;

  // ------------------------------------------------------------------ Dialogue
  showDialogue(v: DialogueView | null): void {
    const d = this.q('.dlg');
    this.dialogueOpen = !!v;
    // (small screens clear the way for the conversation: see body.talking in styles.css)
    document.body.classList.toggle('talking', !!v);
    if (!v) { d.classList.remove('show', 'arrowed'); return; }
    d.classList.add('show');
    // (a speaker with no face, a pet or a notice board, shows no empty frame: owner 2026-11-15)
    (d.querySelector('.face') as HTMLElement).style.display = v.look ? '' : 'none';
    if (v.look) drawFace(d.querySelector('.face canvas') as HTMLCanvasElement, v.look);
    d.querySelector('.who')!.innerHTML = `${esc(v.speaker)}${v.title ? `<small>${esc(v.title)}</small>` : ''}`;
    const line = d.querySelector('.line')!;
    line.className = 'line' + (v.narrator ? ' narr' : '');
    line.textContent = /\bW and S\b|\b[Pp]ress [A-Z]\b/.test(v.text) ? padWords(v.text) : v.text; // (only where somebody's telling you which keys)
    const opts = d.querySelector('.opts')!;
    opts.innerHTML = '';
    this.dlgOptions = v.options.map((o, i) => {
      const b = el('button', 'opt' + (o.leave ? ' leave' : '') + (o.tone ? ' ' + o.tone : ''), `<span class="k">${i + 1}.</span>${o.tag ? `<span class="atag">[${esc(o.tag)}]</span> ` : ''}${esc(o.text)}`);
      b.addEventListener('click', () => this.ctx.dialogueChoose(i));
      opts.append(b);
      return b;
    });
    this.dlgSel = 0;
    this.dialogueMove(0);
  }
  /** Move the picked-out answer up or down (round from the last to the first), and keep it in sight. */
  dialogueMove(d: number): void {
    const n = this.dlgOptions.length;
    if (!n) return;
    this.dlgSel = (((this.dlgSel + d) % n) + n) % n;
    this.dlgOptions.forEach((b, i) => b.classList.toggle('sel', i === this.dlgSel));
    if (d) this.dlgOptions[this.dlgSel].scrollIntoView({ block: 'nearest' });
    this.q('.dlg').classList.toggle('arrowed', !!d || this.q('.dlg').classList.contains('arrowed') && this.dialogueOpen);
  }

  // ------------------------------------------------------------------ Loading screen
  /** The logo with a loading line under it. The menus themselves are in Frontend. */
  showTitle(loadingText: string): void {
    let t = this.root.querySelector<HTMLElement>('.title-screen');
    if (!t) {
      t = el('div', 'title-screen');
      t.innerHTML = `<div class="logo"><div class="gem"></div><h1>EVER<span>REALM</span></h1><div class="ea">Early Access</div><p>EXPLORE<i></i>CRAFT<i></i>BUILD<i></i>BELONG</p></div><div class="loading"></div>`;
      this.root.append(t);
    }
    t.classList.remove('hide');
    this.root.classList.add('hidden-hud');
    t.querySelector('.loading')!.textContent = loadingText;
  }

  hideTitle(): void {
    this.root.querySelector('.title-screen')?.classList.add('hide');
    this.root.classList.remove('hidden-hud');
  }

  /** Hide the in-game HUD (bars, minimap, action bar) behind the menus and the intro. */
  /**
   * The tracked objective, on screen: a gold diamond over it with its name and how far, or (when it's
   * behind you or off the side) the same at the screen's edge with an arrow pointing the way to turn.
   */
  private objPin: HTMLElement | null = null;
  objectivePin(p: { x: number; y: number; edge: boolean; /** Standing to the left of the quest list: its words run the other way. */ beside?: boolean; angle: number; label: string; dist: number } | null): void {
    if (!p) { if (this.objPin) this.objPin.style.display = 'none'; return; }
    if (!this.objPin) {
      this.objPin = el('div', 'obj-pin');
      this.objPin.innerHTML = '<i class="op-arrow"></i><b class="op-dia"></b><span class="op-text"><em></em><small></small></span>';
      this.root.append(this.objPin);
    }
    const e = this.objPin;
    e.style.display = '';
    e.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px)`;
    e.classList.toggle('edge', p.edge);
    e.classList.toggle('lt', p.edge && p.x < 150); e.classList.toggle('rt', p.edge && (!!p.beside || p.x > window.innerWidth - 150));
    (e.querySelector('.op-arrow') as HTMLElement).style.transform = `rotate(${p.angle}rad)`;
    const t = e.querySelector('em')!, d = e.querySelector('small')!;
    if (t.textContent !== p.label) t.textContent = p.label;
    const ds = p.dist >= 1000 ? `${(p.dist / 1000).toFixed(1)} km` : `${Math.round(p.dist)} m`;
    if (d.textContent !== ds) d.textContent = ds;
  }

  /**
   * A quiet line low in the middle of the screen, over a view with the HUD hidden (looking out of Gammer's eye:
   * Game.herEye); null to fade it out. Not one of the HUD's own pieces, so hiding the HUD leaves it showing.
   */
  caption(text: string | null): void {
    const c = this.q('#caption');
    if (text === null) { c.classList.remove('on'); return; }
    c.textContent = text;
    c.classList.remove('on');
    void c.offsetWidth; // (restart the fade for each new line)
    c.classList.add('on');
  }

  setHudHidden(on: boolean): void {
    this.root.classList.toggle('hidden-hud', on);
  }

  /** Choose an answer by its number, or (-1) the one picked out. */
  dialogueKey(i: number): boolean {
    if (!this.dialogueOpen) return false;
    if (i < 0) i = this.dlgSel;
    if (i < this.dlgOptions.length) { this.ctx.dialogueChoose(i); return true; }
    return false;
  }
}

export function sellPrice(id: string): number {
  return Math.floor(ITEMS[id].value * 0.6);
}
