import { QUESTIONS } from '../../server/councilVotes.mjs';
import { SKY_ROUNDS } from './skyRounds';
import { FINDS } from './pitchDive';
import { ribbons } from './isleDays';
import { FROST_COSTUMES, WAKE_COSTUMES } from './costumes';
import { LID_FEATS, LIDS } from './lids';
import { TROPHY_BEASTS } from './hunting';
import { SERRA_DELVE_ROOMS } from './serraDelves';
import { SERRA_EVENTS, SERRA_TASKS } from './serraEvents';
import { EVENTS, TASKS, WORLD_BOSSES } from './activities';
import { ITEMS } from './items';
import { LORE_BOOKS } from './lorebooks';
import { EMOTES } from './emotes';
import { RANKS, REVERED_TITLE } from './standing';
import { FACTIONS, factionRank } from './factions';
import { rankBefore, TRADES, TRADE_RANK_AT } from './jobs';
import { REGION_INFO, type RegionId } from '../world/terrain';
import { bestiaryRoster } from './bestiary';
import { TILES } from './cards';
import { MORROW_REGIONS } from '../world/morrowLocal';
import { OMH_RECURRING } from './content/hargrove';

// Achievements (the journal\'s page; "feats" in the code): long goals for exploring and joining in. Each pays out marks
// once, adds its points to your tally, and gives a title to wear under your name; some unlock a dye for the wardrobe
// too (owner 2026-11-14: "add achievements with unlockables"), and a few stay hidden until you\'ve done them. Nothing
// here makes a character stronger. Counters some of them read are flags "n:<what>", kept by the game as it happens.

export interface FeatApi {
  flag(key: string): unknown;
  /** How many flags start with this prefix. */
  countFlags(prefix: string): number;
  /** Explored map chunks. */
  explored: number;
  owns(item: string): boolean;
  /** Total level across all skills. */
  totalLevel: number;
  /** Quests finished, side stories and story chapters alike. */
  questsDone: number;
}

export interface FeatDef {
  id: string;
  name: string;
  group: 'Exploration' | 'The open world' | 'Stable' | 'Craft and trade' | 'Factions' | 'Collections' | 'Combat' | 'The garden' | 'The tables' | 'The Survival Games' | 'Hidden';
  desc: string;
  need: number;
  have(g: FeatApi): number;
  marks: number;
  title: string;
  /** What it adds to your achievement points (else a tenth of its marks). */
  points?: number;
  /** A dye it unlocks for the wardrobe and armour: its colour and name. */
  dye?: [hex: string, name: string];
  /** Not shown, not even its name, until it\'s done. */
  hidden?: boolean;
}

/** An achievement\'s points. */
export const featPoints = (f: FeatDef) => f.points ?? Math.max(5, Math.round(f.marks / 10));
const n = (g: FeatApi, k: string) => Number(g.flag('n:' + k) ?? 0);

// Not the Charter Calendar's mounts, nor the two the old login track gave: those come once a year, or came once
const HALTERS = Object.values(ITEMS).filter((d) => d.mount && !d.id.startsWith('cal_') && d.id !== 'halter_dun' && d.id !== 'halter_roan').map((d) => d.id);

/** Creatures of the wilds by which half of the world they live in, for the bestiary\'s feats. */
const MORROW_SET = new Set<string>(MORROW_REGIONS);
const BEASTS = bestiaryRoster();
const COUNTY_BEASTS = BEASTS.filter((b) => b.regions.some((r) => !MORROW_SET.has(r))).map((b) => b.type);
const MORROW_BEASTS = BEASTS.filter((b) => b.regions.every((r) => MORROW_SET.has(r))).map((b) => b.type);
const killedOf = (g: FeatApi, t: string) => Number(g.flag('killed:' + t) ?? 0);

const SERRA_BOSSES = WORLD_BOSSES.filter((b) => b.z >= 4096 && !b.perches), BROOD = WORLD_BOSSES.filter((b) => b.perches), OLD_BOSSES = WORLD_BOSSES.filter((b) => b.z < 4096);
const SERRA_EV_IDS = new Set(SERRA_EVENTS.map((e) => e.id));
const SERRA_TASK_IDS = new Set(SERRA_TASKS.map((t) => t.id));
export const FEATS: FeatDef[] = [
  { id: 'vistas', name: 'Eyes on the Horizon', group: 'Exploration', desc: 'Stand at every vista: the headlands, the summits and the passes.', need: 8, have: (g) => g.countFlags('vista:'), marks: 80, title: 'Horizon-Walker' },
  { id: 'rares', name: 'Rare Hunter', group: 'The open world', desc: 'Kill five different rares: the named creatures that turn up at the landmarks.', need: 5, have: (g) => g.countFlags('rareKill:'), marks: 120, title: 'the Tracker' },
  { id: 'skinner', name: 'Something for the Pot', group: 'The open world', desc: 'Skin a hundred deer, hares and goats.', need: 100, have: (g) => Number(g.flag('n:skinned') ?? 0), marks: 80, title: 'the Hunter' },
  { id: 'cleankill', name: 'It Never Knew', group: 'The open world', desc: 'Bring down fifty head of game before it runs.', need: 50, have: (g) => Number(g.flag('n:cleankills') ?? 0), marks: 120, title: 'Softfoot' },
  { id: 'trophies', name: 'Twelve on the Wall', group: 'The open world', desc: 'Follow the trail of each of the twelve trophy beasts to the end, and bring it down or lay a hand on it.', need: 12, have: (g) => TROPHY_BEASTS.filter((t) => g.flag('tbk:' + t.id) || g.flag('tbt:' + t.id)).length, marks: 300, title: 'Trailmaster' },
  { id: 'touched', name: 'Let It Go', group: 'The open world', desc: 'Get close enough to a trophy beast to lay a hand on it, and let it go, six times.', need: 6, have: (g) => Number(g.flag('n:touched') ?? 0), marks: 200, title: 'the Gentle' },
  { id: 'given', name: 'Many Hands', group: 'The open world', desc: 'Give five hundred worth of timber, metal and leather to the towns’ projects.', need: 500, have: (g) => Number(g.flag('n:given') ?? 0), marks: 150, title: 'the Builder' },
  { id: 'givenall', name: 'A Brick in Every Wall', group: 'The open world', desc: 'Give something to the project in each of the eight towns.', need: 8, have: (g) => g.countFlags('projg:'), marks: 200, title: 'Friend of Eight Towns' },
  { id: 'finds', name: 'What’s This, Then?', group: 'The open world', desc: 'Find a hundred things in rock and trees that weren’t ore or wood.', need: 100, have: (g) => Number(g.flag('n:finds') ?? 0), marks: 100, title: 'the Lucky' },
  { id: 'treasure', name: 'X Marks It', group: 'Exploration', desc: 'Dig up the treasure from six different maps.', need: 6, have: (g) => g.countFlags('dug:'), marks: 100, title: 'the Digger' },
  { id: 'wonders', name: 'Stumbled Upon', group: 'Exploration', desc: 'Find the six wonders: the Weeping Stair, the Kelpie Arch, the Stone King, the Drowned Bell-tower, the Kingfisher Steps and the Kettle.', need: 6, have: (g) => g.countFlags('found:sc-'), marks: 100, title: 'the Wide-Eyed' },
  { id: 'mabel', name: 'The Last Part', group: 'Exploration', desc: 'Read all six parts of Mabel Gout, and tell the printer.', need: 1, have: (g) => (g.flag('mgTold') ? 1 : 0), marks: 120, title: 'Penny Reader' },
  { id: 'booksAll', name: 'The Whole Library', group: 'Exploration', desc: 'Find and read every book that people have left about the realm.', need: LORE_BOOKS.length, have: (g) => LORE_BOOKS.filter((b) => g.flag('book:' + b.id)).length, marks: 400, title: 'the Librarian' },
  { id: 'books', name: 'Well Read', group: 'Exploration', desc: 'Find and read twenty of the books people have left about the realm. Your library’s in the journal.', need: 20, have: (g) => g.countFlags('book:'), marks: 100, title: 'the Well-Read' },
  { id: 'earwig', name: 'None of My Business', group: 'The open world', desc: 'Stand near and hear out twenty conversations between other people.', need: 20, have: (g) => { const h = g.flag('heard'); return Array.isArray(h) ? h.length : 0; }, marks: 80, title: 'Big Ears' },
  { id: 'acquainted', name: 'How’s Your Mother?', group: 'The open world', desc: 'Stop and talk to a hundred and fifty people. They’re in the journal, under Atlas, People.', need: 150, have: (g) => { const m = g.flag('met'); return Array.isArray(m) ? m.length : 0; }, marks: 120, title: 'Everybody’s Friend' },
  { id: 'pets', name: 'Friend to Every Dog', group: 'The open world', desc: 'Pet or stroke fifteen of the dogs and cats about the towns. They\'re about every Charter Post sign.', need: 15, have: (g) => g.countFlags('pet:'), marks: 40, title: 'Dog\'s Best Friend' },
  { id: 'inkholm', name: 'Burn It Again', group: 'Exploration', desc: 'Cross to Inkholm, relight the five reek-fires, and burn the Old Bed under Corra Fell.', need: 1, have: (g) => (g.owns('reek_sprig') ? 1 : 0), marks: 120, title: 'Reeker' },
  // The festivals (data/seasons.ts, content/seasons.ts): these take a year of fairs
  { id: 'festRound', name: 'Doorstep to Doorstep', group: 'The open world', desc: 'Make a hundred calls on the festival rounds: the doors, fires and griddles round every Post while a fair is on.', need: 100, have: (g) => Number(g.flag('sroundTotal') ?? 0), marks: 100, title: 'Guiser' },
  { id: 'festBosses', name: 'Every Fair in the Year', group: 'The open world', desc: 'Bring down all seven festival creatures, from Jack-a-Lent at Shrovetide to Old Rime at the Frostfair.', need: 7, have: (g) => g.countFlags('sbossKills:'), marks: 150, title: 'Lord of Misrule' },
  { id: 'festStories', name: 'Seven Fairs', group: 'The open world', desc: 'Help seven of the people who come for the fairs: to Hollin Ford square, or to the Strand for the Regatta.', need: 7, have: (g) => g.countFlags('story:'), marks: 150, title: 'Of the Seven Fairs' },
  { id: 'mbFell', name: 'No, Really', group: 'Hidden', hidden: true, desc: 'Go in where it says OUT OF ORDER.', need: 1, have: (g) => (g.flag('mbFell') ? 1 : 0), marks: 50, title: 'Out of Order' },
  { id: 'mbRode', name: 'Small Cart', group: 'The open world', desc: 'Get what you ordered out of the ride-through at Grabbit & Go, in Much Better.', need: 1, have: (g) => (g.flag('mbRode') ? 1 : 0), marks: 40, title: 'The Small Cart' },
  { id: 'golfPar', name: 'Good Walk', group: 'The open world', desc: 'Go round all five holes at Old Money in 17 or better.', need: 1, have: (g) => (Number(g.flag('golfBest') ?? 99) <= 17 ? 1 : 0), marks: 80, title: 'Member' },
  { id: 'golfAce', name: 'I’m Sitting Down Inside', group: 'The open world', desc: 'Get a hole in one at Old Money, and tell the steward.', need: 1, have: (g) => (g.flag('golfAce') ? 1 : 0), marks: 120, title: 'In One' },
  { id: 'hpDunk', name: 'Posted', group: 'The open world', desc: 'Put ten in with both hands at the Basket Ball court in Much Better.', need: 10, have: (g) => Math.min(10, Number(g.flag('hpDunk') ?? 0)), marks: 60, title: 'Both Hands' },
  { id: 'hpFire', name: 'There’s a Bucket', group: 'The open world', desc: 'Catch fire at Basket Ball. Three in a row will do it.', need: 1, have: (g) => (g.flag('hpFire') ? 1 : 0), marks: 60, title: 'Alight' },
  { id: 'sky1', name: 'Nobody Told Me It Did That', group: 'The open world', desc: 'Find something that’s only there in the right weather.', need: 1, have: (g) => n(g, 'skyScenes'), marks: 80, title: 'the Rained On' },
  { id: 'skyAll', name: 'Weather Permitting', group: 'The open world', desc: 'See all eight things the weather brings out.', need: 8, have: (g) => n(g, 'skyScenes'), marks: 500, title: 'the Weathered' },
  { id: 'votes1', name: 'Hands Up', group: 'The open world', desc: 'Speak for one side of a town’s vote.', need: 1, have: (g) => n(g, 'votes'), marks: 60, title: 'the Opinionated' },
  { id: 'votesWon6', name: 'Carried', group: 'The open world', desc: 'Have six towns’ votes go the way you spoke.', need: 6, have: (g) => n(g, 'votesWon'), marks: 300, title: 'the Persuasive' },
  { id: 'votesAll', name: 'A Word in Every Town', group: 'The open world', desc: 'Speak at the votes of all twelve towns that hold one.', need: 12, have: (g) => QUESTIONS.filter((q) => g.flag('cnDid:' + q)).length, marks: 400, title: 'the Voice of the People' },
  { id: 'fmWed', name: 'One, Walking, Armed', group: 'The open world', desc: 'Go to a wedding in the Counties.', need: 1, have: (g) => (g.flag('fmWedAt') ? 1 : 0), marks: 120, title: 'the Wedding Guest' },
  { id: 'exFirst', name: 'Back, as a Rule', group: 'The open world', desc: 'Get to the end of an expedition.', need: 1, have: (g) => Number(g.flag('n:exDone') ?? 0), marks: 100, title: 'the Out-of-Doors' },
  { id: 'exHappy', name: 'Nobody Wants to Go Home', group: 'The open world', desc: 'Get to the end of an expedition with everybody in the best of heart.', need: 1, have: (g) => Number(g.flag('n:exHappy') ?? 0), marks: 200, title: 'the Good Company' },
  { id: 'exOake', name: 'Went Round', group: 'The open world', desc: 'See Mrs Tripp into her own office.', need: 1, have: (g) => (g.flag('exEnd') ? 1 : 0), marks: 400, title: 'of Oake & Tripp' },
  { id: 'fmHeir', name: 'No Toll', group: 'The open world', desc: 'See the Ansbury scale handed on.', need: 1, have: (g) => (g.flag('fmHeirEnd') ? 1 : 0), marks: 250, title: 'Friend of the Family' },
  { id: 'heard10', name: 'Worth the Walk', group: 'The open world', desc: 'Get to ten places that somebody told you about.', need: 10, have: (g) => n(g, 'heardFound'), marks: 200, title: 'the Well Informed' },
  { id: 'signed1', name: 'Name Side Out', group: 'The open world', desc: 'Have somebody tell you about a thing they bought with your name on it.', need: 1, have: (g) => n(g, 'signedMet'), marks: 100, title: 'the Maker' },
  { id: 'signed20', name: 'Ask for It by Name', group: 'The open world', desc: 'Sell twenty weapons and pieces of armour with your name cut into them.', need: 20, have: (g) => n(g, 'signedSold'), marks: 400, title: 'the Master Smith' },
  { id: 'partner1', name: 'He Charged by the Letter', group: 'The open world', desc: 'Settle enough for one trade to get your name put up with theirs.', need: 1, have: (g) => n(g, 'partnerNamed'), marks: 150, title: 'the Partner' },
  { id: 'short1', name: 'Just What We Needed', group: 'The open world', desc: 'Sell a hundred things to lands that were short of them.', need: 100, have: (g) => n(g, 'shortGoods'), marks: 120, title: 'the Timely' },
  { id: 'friend1', name: 'The Usual?', group: 'The open world', desc: 'Have somebody count you as a friend, by talking to them on ten different days.', need: 1, have: (g) => n(g, 'friends'), marks: 60, title: 'the Regular' },
  { id: 'friend12', name: 'A Long Christmas List', group: 'The open world', desc: 'Have twelve people count you as a friend.', need: 12, have: (g) => n(g, 'friends'), marks: 300, title: 'Everybody’s Friend' },
  { id: 'manners1', name: 'And to You', group: 'The open world', desc: 'Say hello the local way, to eight people in the same town.', need: 1, have: (g) => Math.min(1, Number(g.flag('mnKnown') ?? 0)), marks: 40, title: 'the Polite' },
  { id: 'mannersAll', name: 'Well Brought Up', group: 'The open world', desc: 'Have all fifteen towns stop counting you as a visitor, by the way you say hello.', need: 15, have: (g) => Number(g.flag('mnKnown') ?? 0), marks: 400, title: 'the Well Brought Up' },
  { id: 'hpKing', name: 'Same Time Tomorrow', group: 'The open world', desc: 'Beat the King and Queen of Much Better at Basket Ball, two a side.', need: 1, have: (g) => (g.flag('hp:castle') ? 1 : 0), marks: 200, title: 'Of the Basket' },
  { id: 'buggySunk', name: 'They Did Say', group: 'Hidden', hidden: true, desc: 'Put three steam buggies in the water.', need: 3, have: (g) => Math.min(3, Number(g.flag('buggySunk') ?? 0)), marks: 30, title: 'Damp' },
  { id: 'wakeCostumes', name: 'Guiser', group: 'The open world', desc: 'Put all six Lantern Wake costumes in your wardrobe.', need: 6, have: (g) => WAKE_COSTUMES.filter((id) => g.flag('costume:' + id)).length, marks: 60, title: 'Guiser' },
  { id: 'frostTwelve', name: 'All Twelve', group: 'The open world', desc: 'Open all twelve presents under the great fir at the Frostfair. One a day, and any twelve days will do.', need: 12, have: (g) => Math.min(12, (g.flag('fpres') as { n: number } | undefined)?.n ?? 0), marks: 100, title: 'the Twelfth Guest' },
  { id: 'frostSnowmen', name: 'Snow on Your Gloves', group: 'The open world', desc: 'Build ten snowmen. There\'s one waiting in every town with a Charter Post while the Frostfair\'s on, and a new one each day.', need: 10, have: (g) => Number(g.flag('fsnowTotal') ?? 0), marks: 60, title: 'Snowmaker' },
  { id: 'frostBells', name: 'Wrist, Not Elbow', group: 'The open world', desc: 'Ring a whole carol on the handbells at the Frostfair and get 95% of it right.', need: 95, have: (g) => Number(g.flag('fbest:bells') ?? 0), marks: 60, title: 'the Ringer' },
  { id: 'frostCostumes', name: 'Dressed for the Weather', group: 'The open world', desc: 'Put all four Frostfair costumes in your wardrobe.', need: 4, have: (g) => FROST_COSTUMES.filter((id) => g.flag('costume:' + id)).length, marks: 60, title: 'Father Christmas' },
  { id: 'festHats', name: 'A Hat for Every Fair', group: 'The open world', desc: 'Put all seven festival hats in your wardrobe.', need: 7, have: (g) => g.countFlags('hat:'), marks: 80, title: 'Well Turned Out' },
  { id: 'forts', name: 'Tally-Burner', group: 'The open world', desc: 'Clear all seven bandit forts in the counties, chief and all. Every troubled region has one, well off the road.', need: 7, have: (g) => g.countFlags('fort:'), marks: 150, title: 'the Tally-Burner' },
  { id: 'outlawFive', name: 'Off the Road', group: 'The open world', desc: 'Clear five different outlaw camps. There\'s one in the back country of nearly every region: look for the smoke.', need: 5, have: (g) => g.countFlags('ol:'), marks: 60, title: 'of the Watch' },
  { id: 'outlawAll', name: 'Every Bill on the Board', group: 'The open world', desc: 'Clear all twenty-seven outlaw camps, in the Counties, the islands, Morrow and Serra.', need: 27, have: (g) => g.countFlags('ol:'), marks: 250, title: 'the Bill-Collector' },
  { id: 'chests', name: 'Light Fingers', group: 'Exploration', desc: 'Pick the locks of twenty-five hidden chests. They\'re tucked by ruins and stones, and out in the wilds.', need: 25, have: (g) => Number(g.flag('chestsOpened') ?? 0), marks: 100, title: 'the Locksmith' },
  { id: 'delves', name: 'Lamp and Rope', group: 'Exploration', desc: 'Open the chests at the bottom of six delves.', need: 6, have: (g) => g.countFlags('chest:delve-'), marks: 90, title: 'Delver' },
  { id: 'oldman', name: 'Older Than the Pit', group: 'Exploration', desc: 'Clear the Old Man\'s Workings, the group dungeon under Sallow Pit, with a group or with henchmen.', need: 1, have: (g) => Math.min(1, Number(g.flag('gdClears:gd-oldman') ?? 0)), marks: 60, title: 'of Number Four' },
  { id: 'kettle', name: 'What the Shepherds Saw', group: 'Exploration', desc: 'Clear Under the Kettle, the group dungeon in Scarth, with a group or with henchmen.', need: 1, have: (g) => Math.min(1, Number(g.flag('gdClears:gd-kettle') ?? 0)), marks: 120, title: 'of the Fold' },
  { id: 'corvo', name: 'The Corvo Job', group: 'Exploration', desc: 'Rob the Corvo vault under Piazza Nova in Ambry and get out again, with a group or with henchmen.', need: 1, have: (g) => Math.min(1, Number(g.flag('gdClears:gd-corvo') ?? 0)), marks: 150, title: 'of the Bullion Drain' },
  { id: 'abbey', name: 'The Second Bell', group: 'Exploration', desc: 'Clear the Drowned Abbey, the group dungeon under the Lazaret, with a group or with henchmen.', need: 1, have: (g) => Math.min(1, Number(g.flag('gdClears:gd-abbey') ?? 0)), marks: 150, title: 'of the Night Office' },
  { id: 'pitch', name: 'The Motion Falls', group: 'Exploration', desc: 'Clear the Pitch’s Bottom, the group dungeon under Pitch Landing, with a group or with henchmen.', need: 1, have: (g) => Math.min(1, Number(g.flag('gdClears:gd-pitch') ?? 0)), marks: 150, title: 'of Front Street' },
  { id: 'bones', name: 'By the Pound', group: 'Exploration', desc: 'Clear the Bone Gallery, the group dungeon on the Burnt Reach, with a group or with henchmen.', need: 1, have: (g) => Math.min(1, Number(g.flag('gdClears:gd-bones') ?? 0)), marks: 150, title: 'Bone Collector' },
  { id: 'root', name: 'Everybody Off', group: 'Exploration', desc: 'Clear the Sallow King’s Root, the group dungeon under Perch, with a group or with henchmen.', need: 1, have: (g) => Math.min(1, Number(g.flag('gdClears:gd-root') ?? 0)), marks: 150, title: 'of the Wide Water' },
  { id: 'underhill', name: 'Under the Hill', group: 'Exploration', desc: 'Go down through the iron door under Ambry and clear the raid, with nine others or with henchmen.', need: 1, have: (g) => Math.min(1, Number(g.flag('gdClears:gd-underhill') ?? 0)), marks: 400, title: 'of the Tenth Lamp' },
  { id: 'underhillVet', name: 'Woken Three Times', group: 'Exploration', desc: 'Clear Under the Hill on veteran.', need: 1, have: (g) => Math.min(1, Number(g.flag('gdVetClears:gd-underhill') ?? 0)), marks: 600, title: 'the Hill’s Own' },
  { id: 'corvoQuiet', name: 'Rats on the Stair', group: 'Exploration', desc: 'Go into the Corvo Job the quiet way and cross the night counting floor without raising the alarm.', need: 1, have: (g) => Math.min(1, Number(g.flag('gdQuiet:gd-corvo') ?? 0)), marks: 200, title: 'Quiet as a Clerk' },
  { id: 'dungeons', name: 'The Deep Halls', group: 'Exploration', desc: 'Open the chest in Mortlake Cellars and in the Black Cut.', need: 2, have: (g) => g.countFlags('chest:pd-'), marks: 90, title: 'of the Deep Halls' },
  { id: 'waymarks', name: 'Every Stone Woken', group: 'Exploration', desc: 'Attune every waymark in the counties.', need: 20, have: (g) => g.countFlags('wm-'), marks: 120, title: 'Waymarker' },
  { id: 'chart', name: 'Ink to the Edges', group: 'Exploration', desc: 'Explore enough of the continent to fill in 1,600 squares of the map.', need: 1600, have: (g) => g.explored, marks: 120, title: 'Mapmaker' },
  { id: 'events1', name: 'Answered the Bell', group: 'The open world', desc: 'See a world event through to the end.', need: 1, have: (g) => g.countFlags('ev:'), marks: 20, title: 'Neighbourly' },
  { id: 'events', name: 'Known in Every Parish', group: 'The open world', desc: 'See every world event through at least once.', need: EVENTS.filter((e) => !e.after && !e.gate && !e.stone && !e.war && !SERRA_EV_IDS.has(e.id)).length, have: (g) => EVENTS.filter((e) => !e.stone && !e.war && !SERRA_EV_IDS.has(e.id) && g.flag('ev:' + e.id)).length, marks: 150, title: 'Friend of the Counties' },
  // The Arena at Verandah (game/Bouts.ts): against other players, and by how many different ones, so nobody can fall over for you ten times
  { id: 'bout1', name: 'On the Sand', group: 'Combat', desc: 'Fight another player in the Arena at Verandah, whoever wins.', need: 1, have: (g) => n(g, 'bouts'), marks: 20, title: 'of the Sand' },
  { id: 'quarrel1', name: 'Over a Cow', group: 'Combat', desc: 'Win a match of the Quarrel, five a side at Nether Quarrel.', need: 1, have: (g) => n(g, 'quarrelsWon'), marks: 30, title: 'of Nether Quarrel' },
  { id: 'quarrelPosts', name: 'This Is Ours Now', group: 'Combat', desc: 'Be there when your side takes a post, forty times.', need: 40, have: (g) => n(g, 'quarrelPosts'), marks: 120, title: 'Post-Holder' },
  { id: 'quarrel25', name: 'Two Hundred Years of This', group: 'Combat', desc: 'Win twenty-five matches of the Quarrel.', need: 25, have: (g) => n(g, 'quarrelsWon'), marks: 250, title: 'the Quarrelsome' },
  { id: 'bout10', name: 'Ten in Her Book', group: 'Combat', desc: 'Beat ten different players in the Arena at Verandah.', need: 10, have: (g) => g.countFlags('bout:beat:'), marks: 200, title: 'Arena-Proven' },
  { id: 'eventsSerra', name: 'Good in a Crisis', group: 'The open world', desc: 'See every event on Serra’s roads through, whichever way it goes.', need: SERRA_EV_IDS.size, have: (g) => [...SERRA_EV_IDS].filter((id) => g.flag('ev:' + id)).length, marks: 320, title: 'the Neighbourly' },
  { id: 'gold', name: 'First Over the Wall', group: 'The open world', desc: 'Win gold in six different world events.', need: 6, have: (g) => EVENTS.filter((e) => g.flag('ev:' + e.id) === 'Gold').length, marks: 120, title: 'Gilded' },
  { id: 'delvesSerra', name: 'Twelve Ways Down', group: 'Exploration', desc: 'Open the chest at the bottom of every delve in Serra.', need: Object.keys(SERRA_DELVE_ROOMS).length, have: (g) => Object.keys(SERRA_DELVE_ROOMS).filter((id) => g.flag('chest:' + id)).length, marks: 260, title: 'the Undergrounder' },
  // Serra's standing stones (data/lids.ts): one for each region's, and one for the lot
  ...LID_FEATS.map((x): FeatDef => { const l = LIDS.filter((s) => s.region === x.region); return { id: 'lids_' + x.region, name: x.name, group: 'The open world', desc: `Shut every standing stone ${x.where}: ${l.map((s) => s.name).join(', ')}.`, need: l.length, have: (g) => l.filter((s) => g.flag('lids:' + s.id)).length, marks: 120, title: x.title }; }),
  { id: 'lids_all', name: 'Good Morning, All', group: 'The open world', desc: 'Shut all twenty-one of Serra’s standing stones.', need: LIDS.length, have: (g) => LIDS.filter((s) => g.flag('lids:' + s.id)).length, marks: 600, title: 'the Lid-Keeper', dye: ['#7aba5a', 'Resin green'] },
  { id: 'bosses', name: 'The Terrors Laid Low', group: 'The open world', desc: 'Help bring down every world boss in the Counties and Morrow, the Glassmother among them.', need: OLD_BOSSES.length, have: (g) => OLD_BOSSES.filter((b) => Number(g.flag('killed:' + b.id) ?? 0) > 0).length, marks: 200, title: 'Terror-Breaker' },
  { id: 'pitchFinds', name: 'Everything It Had', group: 'The open world', desc: 'Bring up all twenty-four things the Pitch has got, at Pitch Landing.', need: FINDS.length, have: (g) => FINDS.filter((f) => !!g.flag('pd:' + f.id)).length, marks: 400, title: 'Up to the Elbows' },
  { id: 'nightWash', name: 'It All Comes Out', group: 'The open world', desc: 'Row twenty-five baskets out past the customs for the wash-house on the Cane Coast.', need: 25, have: (g) => Number(g.flag('nwRuns') ?? 0), marks: 400, title: 'of the Night Washing' },
  { id: 'domeTiles', name: 'Nobody Will Ever Know', group: 'The open world', desc: 'Lay twelve tiles on Saint Ilse’s dome, in Ambry, one a week, and write what you like on the bottom of them.', need: 12, have: (g) => String(g.flag('dmTiles') ?? '').length, marks: 400, title: 'of the Works' },
  { id: 'roadside', name: 'By the Side of the Road', group: 'The open world', desc: 'Finish all six of the stories beside Serra’s roads: the beacon, the coffin, the lime, the granary, the fig and the glass.', need: 6, have: (g) => g.countFlags('roadside:'), marks: 600, title: 'the Good Listener' },
  { id: 'warSong', name: 'Not Very Accurate', group: 'The open world', desc: 'Earn ninety merit in one campaign in the Debatable Land, and be paid for it.', need: 1, have: (g) => (g.flag('warSong') ? 1 : 0), marks: 600, title: 'of the Debatable Land' },
  { id: 'warWon', name: 'Home for a Wash', group: 'The open world', desc: 'Be on the winning side in a campaign in the Debatable Land, with something to show for it.', need: 1, have: (g) => Number(g.flag('warWon') ?? 0), marks: 400, title: 'Marshal’s Own' },
  { id: 'isleDays', name: 'What Day Is It?', group: 'The open world', desc: 'Get a ribbon from each of Serra’s seven isles, on its own day of the week.', need: 7, have: (g) => ribbons(g), marks: 500, title: 'of the Seven Isles' },
  { id: 'highRoad', name: 'With a Wasp Behind You', group: 'The open world', desc: 'Run Perch’s High Road in time for gold.', need: 1, have: (g) => (g.flag('hrGold') ? 1 : 0), marks: 300, title: 'of the Boughs' },
  { id: 'skyRounds', name: 'The Second Post', group: 'The open world', desc: 'Fly gold on every one of the Island Post’s rounds.', need: SKY_ROUNDS.length, have: (g) => SKY_ROUNDS.filter((r) => !!g.flag('sky:' + r.id + ':gold')).length, marks: 500, title: 'Postmaster of the Air' },
  { id: 'brood', name: 'All Her Children', group: 'The open world', desc: 'Help bring down every dragon of the brood: the Whistler, Old Bracken, the Taxman, the Lamplighter, Sweet Tooth and Little Sorrow.', need: BROOD.length, have: (g) => BROOD.filter((b) => Number(g.flag('killed:' + b.id) ?? 0) > 0).length, marks: 500, title: 'Dragon-Settler' },
  { id: 'bossesSerra', name: 'Bigger Than the Boat', group: 'The open world', desc: 'Help bring down Jack Tarry, the Verderer, Old Bellows and Eleven Boats.', need: SERRA_BOSSES.length, have: (g) => SERRA_BOSSES.filter((b) => Number(g.flag('killed:' + b.id) ?? 0) > 0).length, marks: 320, title: 'the Whaler' },
  { id: 'saddle', name: 'Born in the Saddle', group: 'The open world', desc: 'Ride a hundred and twenty kilometres, and reach the top rank of horsemanship.', need: 120000, have: (g) => Math.floor(Number(g.flag('rideDist') ?? 0)), marks: 150, title: 'Horse-Master' },
  { id: 'newYear', name: 'Midnight, Again', group: 'The open world', desc: 'Watch the year let in from a town square, in five different shows.', need: 5, have: (g) => Number(g.flag('nyShows') ?? 0), marks: 120, title: 'First Foot' },
  { id: 'nyRockets', name: 'Stand Well Back', group: 'The open world', desc: 'Let off thirty New Year rockets of your own.', need: 30, have: (g) => Number(g.flag('nyRockets') ?? 0), marks: 60, title: 'One Eyebrow' },
  { id: 'storms', name: 'Heavy Weather', group: 'The open world', desc: 'Stay afloat for three minutes in the thick of a storm at sea, in five different storms.', need: 5, have: (g) => Number(g.flag('stormsRode') ?? 0), marks: 150, title: 'the Weathered' },
  { id: 'spouts', name: 'Shot Through', group: 'The open world', desc: 'Break five waterspouts with your ship’s guns.', need: 5, have: (g) => Number(g.flag('spoutsBroken') ?? 0), marks: 150, title: 'Spout-Breaker' },
  { id: 'stormCasks', name: 'Finders’ Law', group: 'The open world', desc: 'Pick up twenty-five lots of casks adrift in storms at sea.', need: 25, have: (g) => Number(g.flag('stormCasksN') ?? 0), marks: 120, title: 'the Wrecker' },
  { id: 'raiders', name: 'Prize Money', group: 'The open world', desc: 'Sink ten Brethren raiders or revenue cutters in a ship of your own or a hired one.', need: 10, have: (g) => Number(g.flag('raidersSunk') ?? 0), marks: 200, title: 'Privateer' },
  { id: 'freewater', name: 'Freewater Captain', group: 'The open world', desc: 'Sink another captain\'s ship in the Freewater.', need: 1, have: (g) => Number(g.flag('captainsSunk') ?? 0), marks: 150, title: 'Captain of the Freewater' },
  { id: 'rock', name: 'Off the Rock', group: 'The open world', desc: 'Go out through the vent behind your bunk on Skua Rock, and live.', need: 1, have: (g) => Number(g.flag('rockEscapes') ?? 0), marks: 0, title: 'The One Who Got Away' },
  { id: 'shards', name: 'Sealer of Stars', group: 'The open world', desc: 'Seal five Shardfalls.', need: 5, have: (g) => Number(g.flag('shardsSealed') ?? 0), marks: 120, title: 'Star-Sealer' },
  { id: 'tasks5', name: 'A Good Neighbour', group: 'The open world', desc: 'Finish five parish tasks.', need: 5, have: (g) => g.countFlags('task:'), marks: 60, title: 'Good Neighbour' },
  { id: 'tasks', name: 'Every Parish Helped', group: 'The open world', desc: 'Finish every parish task in the counties.', need: TASKS.filter((t) => !SERRA_TASK_IDS.has(t.id)).length, have: (g) => TASKS.filter((t) => !SERRA_TASK_IDS.has(t.id) && g.flag('task:' + t.id)).length, marks: 200, title: 'Friend of the Parishes' },
  { id: 'tasksSerra', name: 'Fourteen Good Turns', group: 'The open world', desc: 'Finish every parish task in Serra.', need: SERRA_TASK_IDS.size, have: (g) => [...SERRA_TASK_IDS].filter((id) => g.flag('task:' + id)).length, marks: 320, title: 'Friend of the Hill' },
  { id: 'horse', name: 'Up in the Saddle', group: 'Stable', desc: 'Buy a halter and ride.', need: 1, have: (g) => HALTERS.filter((h) => g.owns(h)).length, marks: 10, title: 'Rider' },
  { id: 'stable', name: 'The Whole Stable', group: 'Stable', desc: 'Own every horse in the counties, the Cinder-shod mare included.', need: HALTERS.length, have: (g) => HALTERS.filter((h) => g.owns(h)).length, marks: 150, title: 'Horse-Lord' },
  // Collections: the bestiary filled in, the week\'s commissions, people helped
  { id: 'calendarOne', name: 'A Full Calendar', group: 'Collections', desc: 'Claim all twenty-four days of a month’s Charter Calendar, its mount and all.', need: 1, have: (g) => Number(g.flag('daily:months') ?? 0), marks: 50, title: 'the Regular' },
  { id: 'calendarYear', name: 'The Almanac', group: 'Collections', desc: 'Claim all twenty-four days of twelve months’ Charter Calendars.', need: 12, have: (g) => Number(g.flag('daily:months') ?? 0), marks: 300, title: 'Almanac-Keeper' },
  { id: 'beastsWell', name: 'Known Well', group: 'Collections', desc: 'Kill fifty of twenty different creatures, and have the hunters\' word on each in your bestiary.', need: 20, have: (g) => BEASTS.filter((b) => killedOf(g, b.type) >= 50).length, marks: 150, title: 'the Naturalist' },
  { id: 'beastsCounties', name: 'Every Creature of the Counties', group: 'Collections', desc: 'Meet every creature of the Charter Counties and the isles, by land and sea, in your bestiary.', need: COUNTY_BEASTS.length, have: (g) => COUNTY_BEASTS.filter((t) => killedOf(g, t) > 0).length, marks: 200, title: 'the Countryman' },
  { id: 'beastsMorrow', name: 'Every Creature of Morrow', group: 'Collections', desc: 'Meet every creature of Morrow in your bestiary, from the Keys to the Held.', need: MORROW_BEASTS.length, have: (g) => MORROW_BEASTS.filter((t) => killedOf(g, t) > 0).length, marks: 250, title: 'Far-Travelled' },
  { id: 'commissions', name: 'On the Charter\'s Books', group: 'Collections', desc: 'Finish all three of the week\'s commissions, five weeks over.', need: 5, have: (g) => Number(g.flag('weeklyBundles') ?? 0), marks: 200, title: 'Charter Hand' },
  { id: 'tiles20', name: 'A Fair Hand', group: 'Collections', desc: 'Hold twenty different Quarters tiles.', need: 20, have: (g) => Object.keys((g.flag('qTiles') as Record<string, number> | undefined) ?? {}).length, marks: 120, title: 'Table-Wise' },
  { id: 'tilesAll', name: 'A Full Box', group: 'Collections', desc: 'Hold every Quarters tile there is, the great ones too.', need: TILES.length, have: (g) => TILES.filter((t) => ((g.flag('qTiles') as Record<string, number> | undefined) ?? {})[t.id]).length, marks: 400, title: 'Card Sharp' },
  { id: 'quests25', name: 'Errands and Favours', group: 'Collections', desc: 'Finish twenty-five quests.', need: 25, have: (g) => g.questsDone, marks: 100, title: 'the Obliging' },
  { id: 'quests100', name: 'Known Everywhere', group: 'Collections', desc: 'Finish a hundred quests.', need: 100, have: (g) => g.questsDone, marks: 300, title: 'Known Everywhere' },
  { id: 'level', name: 'Turned Your Hand', group: 'Craft and trade', desc: 'Reach a total level of 100 across your skills.', need: 100, have: (g) => g.totalLevel, marks: 100, title: 'Journeyman' },
  { id: 'level2', name: 'Master of None', group: 'Craft and trade', desc: 'Reach a total level of 250 across your skills.', need: 250, have: (g) => g.totalLevel, marks: 250, title: 'Many-Handed' },
  // Combat
  { id: 'kills100', name: 'Blooded', group: 'Combat', desc: 'Win a hundred fights in the wilds.', need: 100, have: (g) => n(g, 'kills'), marks: 60, title: 'the Blooded' },
  { id: 'kills1000', name: 'A Thousand Stories', group: 'Combat', desc: 'Win a thousand fights.', need: 1000, have: (g) => n(g, 'kills'), marks: 250, title: 'Storied', dye: ['#5a1a1a', 'Old blood'] },
  { id: 'kills5000', name: 'The Long War', group: 'Combat', desc: 'Win five thousand fights.', need: 5000, have: (g) => n(g, 'kills'), marks: 600, title: 'the Unwearied', dye: ['#2a2a30', 'Gunmetal'] },
  // The Survival Games on the Forgotten Kingdom (game/Survival.ts)
  { id: 'svCrown', name: 'Crowned on the Isle', group: 'The Survival Games', desc: 'Be the last one standing in a match of the Survival Games.', need: 1, have: (g) => n(g, 'svCrowned'), marks: 80, title: 'Arena Champion', dye: ['#c8a24a', 'Crown gold'] },
  { id: 'svCrown10', name: 'Ten Crowns', group: 'The Survival Games', desc: 'Be crowned in ten matches.', need: 10, have: (g) => n(g, 'svCrowned'), marks: 300, title: 'the Last Adventurer', dye: ['#5a3a6a', 'Shroud violet'] },
  { id: 'svUnbroken', name: 'Untouched by the Shroud', group: 'The Survival Games', desc: 'Be crowned without the Shroud touching you once.', need: 1, have: (g) => n(g, 'svUnbroken'), marks: 150, title: 'the Unbroken' },
  { id: 'svChests', name: 'A Hundred Lids', group: 'The Survival Games', desc: 'Open a hundred chests on the isle.', need: 100, have: (g) => n(g, 'svChests'), marks: 120, title: 'Treasure Seeker' },
  { id: 'svVault', name: 'The King’s Strongbox', group: 'The Survival Games', desc: 'Open the strongbox in the King’s Vault under Kingsfall Keep three times.', need: 3, have: (g) => n(g, 'svVault'), marks: 120, title: 'Relic Hunter' },
  { id: 'svDead', name: 'Below the Keep', group: 'The Survival Games', desc: 'Put down the Crowned Dead in the King’s Vault.', need: 1, have: (g) => n(g, 'svDead'), marks: 80, title: 'Vault-Breaker' },
  { id: 'svKills', name: 'The Company’s Favourite', group: 'The Survival Games', desc: 'Put down fifty rivals on the isle.', need: 50, have: (g) => n(g, 'svKills'), marks: 150, title: 'the Company’s Favourite' },
  // The garden (game/HomeFarm.ts)
  { id: 'harvest50', name: 'Green Fingers', group: 'The garden', desc: 'Bring in fifty harvests from tilled ground.', need: 50, have: (g) => n(g, 'harvest'), marks: 80, title: 'Green-Fingered', dye: ['#4a3a24', 'Loam'] },
  { id: 'harvest500', name: 'Five Hundred Rows', group: 'The garden', desc: 'Bring in five hundred harvests.', need: 500, have: (g) => n(g, 'harvest'), marks: 300, title: 'the Grower' },
  { id: 'prize25', name: 'Ribbon-Worthy', group: 'The garden', desc: 'Grow twenty-five pieces of prize produce.', need: 25, have: (g) => n(g, 'prize'), marks: 120, title: 'Ribbon-Worthy', dye: ['#b0242a', 'Rosette red'] },
  { id: 'made40', name: 'From Our Own Kitchen', group: 'The garden', desc: 'Make forty goods at home: butter, cheese, cloth, preserves, cider, ale or wine.', need: 40, have: (g) => n(g, 'made'), marks: 150, title: 'of the Larder', dye: ['#c8a040', 'Cider gold'] },
  { id: 'crossed10', name: 'Neither Colour', group: 'The garden', desc: 'Set ten seeds of a new colour by growing two colours of a flower side by side.', need: 10, have: (g) => n(g, 'crossed'), marks: 140, title: 'the Plant-Breeder', dye: ['#3a5ac8', 'Cornflower blue'] },
  { id: 'showFirst', name: 'First in Class', group: 'The garden', desc: 'Take a first at the Hollin Ford Show.', need: 1, have: (g) => n(g, 'showFirsts'), marks: 60, title: 'First in Class', dye: ['#c8302a', 'Show-card red'] },
  { id: 'showCup', name: 'Best in Show', group: 'The garden', desc: 'Win the Hollin Ford show cup: four firsts in one season.', need: 1, have: (g) => n(g, 'showCups'), marks: 300, title: 'Champion Grower' },
  { id: 'giant1', name: 'Too Big for the Barrow', group: 'The garden', desc: 'Grow a giant crop and cut it.', need: 1, have: (g) => n(g, 'giant'), marks: 120, title: 'of the Giant Marrow', dye: ['#e8801e', 'Pumpkin'] },
  // Craft and trade
  { id: 'craft100', name: 'Made by Hand', group: 'Craft and trade', desc: 'Make a hundred things at the bench, the anvil, the furnace or the hearth.', need: 100, have: (g) => n(g, 'crafted'), marks: 100, title: 'the Maker' },
  { id: 'craft1000', name: 'Calloused', group: 'Craft and trade', desc: 'Make a thousand things.', need: 1000, have: (g) => n(g, 'crafted'), marks: 350, title: 'Master of the Bench', dye: ['#8a5a2a', 'Workshop tan'] },
  { id: 'rubbings25', name: 'Charcoal Hands', group: 'Craft and trade', desc: 'Take twenty-five rubbings from the standing stones.', need: 25, have: (g) => n(g, 'rubbings'), marks: 100, title: 'Stone-Reader', dye: ['#3a3a44', 'Charcoal'] },
  // The tables (game/TavernTable.ts, game/CardRoom.ts)
  { id: 'tables10', name: 'Luck Be a Lady', group: 'The tables', desc: 'Come out ahead at a tavern table ten times: the dice, the Lady, or the cards.', need: 10, have: (g) => n(g, 'tableWins'), marks: 80, title: 'the Lucky', dye: ['#1e5a32', 'Baize green'] },
  { id: 'tables100', name: 'The House Remembers You', group: 'The tables', desc: 'Come out ahead at the tables a hundred times.', need: 100, have: (g) => n(g, 'tableWins'), marks: 250, title: 'Card Sharp of the Counties' },
  { id: 'chess10', name: 'Mate in the Taproom', group: 'The tables', desc: 'Win ten games of chess at the tavern tables, against the regulars or another player.', need: 10, have: (g) => n(g, 'chessWins'), marks: 120, title: 'the Tactician', dye: ['#e2c99a', 'Boxwood'] },
  { id: 'emotesAll', name: 'Life and Soul', group: 'The tables', desc: 'Do every emote on the wheel at least once.', need: EMOTES.length, have: (g) => EMOTES.filter((e) => g.flag('emo:' + e.id)).length, marks: 80, title: 'the Life and Soul' },
  { id: 'danceBand', name: 'A Band of Feet', group: 'The tables', desc: 'Dance in company, with three different dances going at once.', need: 3, have: (g) => n(g, 'danceBand'), marks: 100, title: 'the Light-Footed' },
  { id: 'looted25', name: 'Finders Keepers', group: 'The tables', desc: 'Search twenty-five barrels, crates and chests out in the country.', need: 25, have: (g) => n(g, 'looted'), marks: 60, title: 'the Rummager' },
  { id: 'pockets20', name: 'Light Fingers', group: 'The tables', desc: 'Pick twenty pockets without a hand on your wrist.', need: 20, have: (g) => n(g, 'pockets'), marks: 120, title: 'Light-Fingered', dye: ['#2a2a32', 'Cellar black'], hidden: true },
  { id: 'stolen50', name: 'Abe Rowse\'s Best Customer', group: 'The tables', desc: 'Steal fifty times in the towns of the Counties.', need: 50, have: (g) => n(g, 'stolen'), marks: 150, title: 'of the Ropewalk Cellar', hidden: true },
  // The open world
  { id: 'posts10', name: 'Wayside Writer', group: 'The open world', desc: 'Leave ten message posts for whoever comes after.', need: 10, have: (g) => n(g, 'posts'), marks: 60, title: 'the Signpost' },
  // Factions: in more than one at once
  { id: 'manyHats', name: 'Many Hats', group: 'Factions', desc: 'Join four of the realm\'s factions.', need: 4, have: (g) => FACTIONS.filter((x) => factionRank(g, x.id) >= 0).length, marks: 150, title: 'of Many Halls', dye: ['#7a4a8a', 'Motley'] },
  // Hidden: choices with a story behind them
  { id: 'hArithmetic', name: 'Arithmetic', group: 'Hidden', desc: 'Let Kit Bawden stand up for the casks.', need: 1, have: (g) => (g.flag('lampEnd') === 'kit' ? 1 : 0), marks: 50, title: 'the Quiet One', hidden: true },
  { id: 'hSand', name: 'Sand by the Door', group: 'Hidden', desc: 'Keep the lifting mark, and teach it.', need: 1, have: (g) => (g.flag('mgEnd') === 'teach' ? 1 : 0), marks: 50, title: 'the Bold Teacher', hidden: true },
  { id: 'hFree', name: 'Poor and Free', group: 'Hidden', desc: 'Turn down a king.', need: 1, have: (g) => (g.flag('fgEnd') === 'free' ? 1 : 0), marks: 50, title: 'Nobody\'s Sword', hidden: true, dye: ['#c8c0a8', 'Unbleached'] },
  // Old Man Hargrove (data/content/hargrove.ts): the end of the Great Property Dispute, whichever end; and every place he turns up
  { id: 'hLake', name: 'Lake Protector', group: 'Hidden', desc: 'See the Great Property Dispute through to the sea.', need: 1, have: (g) => (g.flag('omh:end') ? 1 : 0), marks: 120, title: 'Lake Protector', hidden: true, dye: ['#3a5a8a', 'Dungaree Blue'] },
  { id: 'hUnwelcome', name: 'The Unwelcome Guest', group: 'Hidden', desc: 'Be shouted at by Old Man Hargrove everywhere he turns up: at home, at a river, a tarn, a pond, a puddle, a tree and a sign.', need: OMH_RECURRING.length, have: (g) => OMH_RECURRING.filter((k) => g.flag('omh:seen:' + k)).length, marks: 200, title: 'the Unwelcome Guest', hidden: true },
  { id: 'hWarden', name: 'A Year in Office', group: 'Hidden', desc: 'Be drawn by the Lot in Ostra, and serve a year as Warden of the Harbour.', need: 1, have: (g) => (g.flag('osLot') === 'serve' ? 1 : 0), marks: 50, title: 'Warden of the Harbour', hidden: true },
  { id: 'hGazette', name: 'Thursday’s Gazette', group: 'Hidden', desc: 'Give the Corvo chart to the Lisse Gazette.', need: 1, have: (g) => (g.flag('cj:end') === 'gazette' ? 1 : 0), marks: 50, title: 'the Printer’s Friend', hidden: true },
  { id: 'hBassa', name: 'Across the Square', group: 'Hidden', desc: 'Sell the Corvo chart to the Bassa.', need: 1, have: (g) => (g.flag('cj:end') === 'bassa' ? 1 : 0), marks: 50, title: 'Bassa-Bought', hidden: true },
  { id: 'hStone', name: 'Still Warm', group: 'Hidden', desc: 'Keep the Corvo chart, and the green stone.', need: 1, have: (g) => (g.flag('cj:end') === 'kept' ? 1 : 0), marks: 50, title: 'Keeper of the Stone', hidden: true },
  // Trades (data/jobs.ts): the last rank gives its title and dye
  ...TRADES.map((t): FeatDef => ({ id: 'trade_' + t.id, name: t.ranks[4], group: 'Craft and trade', desc: `Be made up to ${t.ranks[4]} as a ${t.name.toLowerCase()}. It takes ${TRADE_RANK_AT[4]} jobs, and then somebody has to say so.`, need: TRADE_RANK_AT[4], have: (g) => { const d = Number(g.flag('tradeDone:' + t.id) ?? 0), up = g.flag('tradeUp:' + t.id); return (typeof up === 'number' ? up : rankBefore(d)) >= 4 ? TRADE_RANK_AT[4] : Math.min(TRADE_RANK_AT[4] - 1, d); }, marks: 300, title: t.title, dye: t.dye })),
  // Standing (data/standing.ts): the last rank in a region gives its title
  // Factions (data/factions.ts): the last rank gives its title
  ...FACTIONS.filter((f) => f.open).map((f): FeatDef => ({ id: 'fac_' + f.id, name: f.ranks[(f.titleAt ?? f.ranks.length) - 1], group: 'Factions', desc: `Rise to ${f.ranks[(f.titleAt ?? f.ranks.length) - 1]} in ${f.name}, through its ${f.titleAt ? 'first ' + f.titleAt + ' chapters' : 'whole storyline'}.`, need: f.titleAt ?? f.ranks.length, have: (g) => factionRank(g, f.id) + 1, marks: 150, title: f.title })),
  ...(Object.keys(REVERED_TITLE) as RegionId[]).map((r): FeatDef => ({ id: 'rep_' + r, name: 'Revered in ' + REGION_INFO[r].name, group: 'The open world', desc: `Reach Revered standing in ${REGION_INFO[r].name}: its quests, parish tasks, events, rares and world boss all count.`, need: RANKS[RANKS.length - 1].at, have: (g) => Number(g.flag('rep:' + r) ?? 0), marks: 100, title: REVERED_TITLE[r] })),
];
