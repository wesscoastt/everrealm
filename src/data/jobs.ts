import { CALLS, CALL_BY_ID, type Call } from './calls';

// Trades: a job to take up (owner 2026-11-14, "work on the jobs next": "mix of 1 and 2", a trade you rise in and jobs every day), made over on 2027-01-02
// ("overhaul the jobs"). You follow one at a time and keep your rank in each. A day's board has five cards. Two are calls (data/calls.ts): somebody who's asked for
// you, somewhere to go, and something to settle. The rest is piecework, counted off the game's own counters (flags "n:<what>", Game.bump) from when the board went up.
// Any three make a day's work, and every fifth day's work brings a wage packet. Enough jobs, and your trade's master will make you up a rank, in person.
// Each rank makes you a bit better at the trade (PERKS). The board is game/Calls.ts, and the page is the journal's Trade page.

export type TradeId = 'physician' | 'fisher' | 'grower' | 'bard' | 'factor' | 'bounty' | 'craftsman';

export interface JobKind { counter: string; /** What's asked, with {n} for how many. */ text: string; /** Who wants it, as the card's signed. */ by: string; /** How many at rank 0; more as you rise. */ base: number }

export interface TradeDef {
  id: TradeId; name: string;
  /** Who takes you on (data/content/tradeMasters.ts): their id, and their name. */
  master: [string, string];
  /** Where its work is, in a line. */
  where: string;
  blurb: string;
  ranks: [string, string, string, string, string];
  title: string; dye: [string, string];
  /** What you're better at for your rank, with {n} for the chance in a hundred. */
  perk: string;
  /** What's in a wage packet, besides the marks. */
  packet: [string, number][];
  jobs: JobKind[];
}

export const TRADES: TradeDef[] = [
  {
    id: 'physician', master: ['inf_hesper', 'Hesper Galloway'], name: 'Physician', where: 'The infirmaries at Ansbury, Harrowgate, Gullmouth, Callis and Verandah, and wherever it hurts',
    blurb: 'You go to people who’d sooner you hadn’t come. Half of it’s herbs, and half of it’s sitting down.',
    ranks: ['Dresser', 'Apothecary’s Hand', 'Physician', 'Senior Physician', 'Master of the Wards'], title: 'Master of the Wards', dye: ['#e8e2d4', 'Ward linen'],
    perk: 'Food and medicine do you {n}% more good', packet: [['inf_bandage', 4], ['potion_mend', 3]],
    jobs: [
      { counter: 'rounds', text: 'Do {n} of an infirmary’s rounds', by: 'H. Galloway. I’d do it, but I’m doing the others.', base: 1 },
      { counter: 'forage', text: 'Gather {n} herbs, berries or mushrooms', by: 'The still-room. Not the red ones.', base: 6 },
      { counter: 'cooked', text: 'Cook {n} dishes at a hearth', by: 'The wards. Something with no gristle in it, for once.', base: 3 },
      { counter: 'skinned', text: 'Skin {n} creatures, for the fat', by: 'The still-room. It’s for liniment. Don’t ask.', base: 3 },
      { counter: 'fish', text: 'Land {n} fish', by: 'The Seamen’s Sick-House. It’s good for the blood, they say. They’re sailors.', base: 3 },
    ],
  },
  {
    id: 'fisher', master: ['nessa', 'Nessa Crane'], name: 'Fisher', where: 'Any water with fish in it, and everybody who’d like some',
    blurb: 'You’re up before the gulls and home after them. It’s mostly waiting. You get good at it.',
    ranks: ['Deckhand', 'Netter', 'Fisher', 'Skipper', 'Master Fisher'], title: 'Master Fisher', dye: ['#2a4a5a', 'Sea-dark'],
    perk: '{n} times in a hundred, there’s a second fish on the line', packet: [['raw_seabass', 3], ['raw_char', 2]],
    jobs: [
      { counter: 'fish', text: 'Land {n} fish', by: 'N. Crane, harbourmaster. Any sort. They all get eaten.', base: 5 },
      { counter: 'fishBig', text: 'Land {n} fish over ten pounds', by: 'N. Crane. Weigh it. I’ll know.', base: 1 },
      { counter: 'cooked', text: 'Cook {n} dishes at a hearth', by: 'The night boats. They come in at four, and they’re not nice till they’ve eaten.', base: 2 },
      { counter: 'tableWins', text: 'Come out ahead at a tavern table', by: 'The crew of the Patience. Somebody’s got to beat the cook.', base: 1 },
      { counter: 'forage', text: 'Gather {n} things from the shore or the hedges', by: 'The bait shed. If it’s slimy, we’ll have it.', base: 4 },
    ],
  },
  {
    id: 'grower', master: ['seed_bertram', 'Bertram Sowerby'], name: 'Grower', where: 'Your own garden, the public fields, and other people’s weeds',
    blurb: 'You put things in the ground and you turn up every day. Some of them come up. You don’t find out why.',
    ranks: ['Hand', 'Gardener', 'Grower', 'Market Grower', 'Master Grower'], title: 'Master Grower', dye: ['#5a7a2a', 'Fresh sward'],
    perk: '{n} times in a hundred, a plant gives you one more', packet: [['seed_herbs', 2], ['seed_strawberry', 4], ['compost', 5]],
    jobs: [
      { counter: 'harvest', text: 'Bring in {n} harvests', by: 'B. Sowerby. Before the rain. There’s always rain.', base: 4 },
      { counter: 'prize', text: 'Grow something fit for a prize', by: 'The Show. We’ve had nothing but bent ones.', base: 1 },
      { counter: 'forage', text: 'Gather {n} things from the hedgerows', by: 'B. Sowerby. It’s all seed, if you wait.', base: 5 },
      { counter: 'orders', text: 'Fill one of Bertram Sowerby’s orders', by: 'B. Sowerby. It’s in the book.', base: 1 },
      { counter: 'cooked', text: 'Cook {n} dishes at a hearth', by: 'The harvest hands. Lots of it, please. We’re not fussy.', base: 2 },
    ],
  },
  {
    id: 'bard', master: ['tabitha', 'Tabitha Gant'], name: 'Bard', where: 'The Charter Green, the taverns, and anywhere with somebody to listen',
    blurb: 'You play what they want, and then you play what they need. They’ll tell you the first one.',
    ranks: ['Busker', 'Player', 'Bard', 'Town Musician', 'Master of the Song'], title: 'Master of the Song', dye: ['#8a2a5a', 'Ballad plum'],
    perk: 'People put {n} marks in your hat for a tune, up to eight times a day', packet: [['brown_ale', 3], ['mulled_wine', 2], ['weighhouse_pie', 2]],
    jobs: [
      { counter: 'tunes', text: 'Play {n} tunes through to the end', by: 'T. Gant, the Waits. To the END. I’ve heard you.', base: 3 },
      { counter: 'tableWins', text: 'Come out ahead at a tavern table', by: 'The Waits. We owe a man some money.', base: 1 },
      { counter: 'posts', text: 'Leave a message post where somebody’ll read it', by: 'T. Gant. Tell them where we’re playing.', base: 1 },
      { counter: 'innNights', text: 'Take a bed at an inn for the night', by: 'R. Spence, horn. Find out what they’re singing. I’m not allowed back.', base: 1 },
      { counter: 'friends', text: 'Make a friend of somebody', by: 'T. Gant. One who’ll clap.', base: 1 },
    ],
  },
  {
    id: 'factor', master: ['co_constance', 'Constance Ferrars'], name: 'Factor', where: 'The Counting House at Ansbury, Gullmouth, Brasswick and Callis, and everybody who owes it',
    blurb: 'You know what things cost, who’s got them and who hasn’t paid. People are very polite to you.',
    ranks: ['Porter', 'Clerk', 'Supercargo', 'Factor', 'Chief Factor'], title: 'Chief Factor', dye: ['#1e3a6a', 'Company blue'],
    perk: 'A ship’s cargo pays you {n}% more', packet: [],
    jobs: [
      { counter: 'contracts', text: 'Finish {n} of the Counting House’s contracts', by: 'C. Ferrars. It’s on the sheet. Read the sheet.', base: 1 },
      { counter: 'crafted', text: 'Make {n} things worth selling', by: 'C. Ferrars. I don’t mind what. I’ll find somebody.', base: 5 },
      { counter: 'orders', text: 'Fill one of Bertram Sowerby’s orders', by: 'The seed desk. He keeps writing to us.', base: 1 },
      { counter: 'looted', text: 'Go through {n} crates and barrels, out in the wilds', by: 'Lost Goods. NOT in the towns. That’s a different job.', base: 4 },
      { counter: 'finds', text: 'Turn up something that’s been lost', by: 'Lost Goods. It’s the best part of the job. Don’t tell the others.', base: 1 },
    ],
  },
  {
    id: 'bounty', master: ['mus_holroyd', 'Agnes Holroyd'], name: 'Bounty Hunter', where: 'Wherever the farms and the parishes want something gone',
    blurb: 'Somebody has to go out after the thing that took the sheep. Now and then it isn’t a thing.',
    ranks: ['Tracker', 'Hunter', 'Bounty Hunter', 'Warden of the Roads', 'Master of the Hunt'], title: 'Master of the Hunt', dye: ['#4a3a24', 'Hide brown'],
    perk: '{n} times in a hundred, you get two hides off it', packet: [['wolf_pelt', 3], ['tonic_vigour', 2]],
    jobs: [
      { counter: 'kills', text: 'Bring down {n} creatures in the wilds', by: 'A. Holroyd, Sergeant-at-Muster. Bring yourself back as well.', base: 15 },
      { counter: 'elites', text: 'Bring down {n} of the big ones', by: 'A. Holroyd. Take somebody with you.', base: 1 },
      { counter: 'rubbings', text: 'Take a rubbing at a standing stone', by: 'A. Holroyd. So I know you went.', base: 1 },
      { counter: 'skinned', text: 'Skin {n} creatures', by: 'Tanners’ Row. Mind the belly.', base: 5 },
      { counter: 'cleankills', text: 'Take {n} hides clean', by: 'Tanners’ Row. Last week’s had eleven holes in it.', base: 1 },
    ],
  },
  {
    id: 'craftsman', master: ['bram', 'Bram Tolley'], name: 'Craftsman', where: 'The anvils, the benches and the hearths of any town',
    blurb: 'You make what people use. If it’s any good, they never think about it again.',
    ranks: ['Apprentice', 'Improver', 'Journeyman', 'Master', 'Master of the Guilds'], title: 'Master of the Guilds', dye: ['#7a5a32', 'Oak and brass'],
    perk: '{n} times in a hundred, you make a thing and there’s nothing used up', packet: [['iron_bar', 4], ['oak_logs', 6]],
    jobs: [
      { counter: 'smithed', text: 'Make {n} things at an anvil or a furnace', by: 'B. Tolley. Tap it twice at the end.', base: 3 },
      { counter: 'joinery', text: 'Make {n} things at a bench', by: 'The Carters. Something that stays up.', base: 3 },
      { counter: 'cooked', text: 'Cook {n} dishes at a hearth', by: 'B. Tolley. Nance burnt it.', base: 3 },
      { counter: 'crafted', text: 'Make {n} things, of any sort', by: 'The Guilds. We’ve a stall to fill.', base: 5 },
      { counter: 'signed', text: 'Make something good enough to put your name on', by: 'B. Tolley. Go on. Show off.', base: 1 },
    ],
  },
];
/** The skill a trade's jobs teach. (A bard's and a factor's pay a bit more instead.) */
export const TRADE_SKILL: Partial<Record<TradeId, 'cooking' | 'fishing' | 'farming' | 'hunting' | 'smithing'>> = { physician: 'cooking', fisher: 'fishing', grower: 'farming', bounty: 'hunting', craftsman: 'smithing' };
/** What a trade's master hands over, when there's nothing left to teach you (data/content/tradeCalls.ts). */
export const KEEPSAKE: Record<TradeId, string> = { physician: 'keep_thimble', fisher: 'keep_hat', grower: 'keep_pear', bard: 'keep_tune', factor: 'keep_key', bounty: 'keep_offcut', craftsman: 'keep_hammer' };
export const TRADE_BY_ID = Object.fromEntries(TRADES.map((t) => [t.id, t])) as Record<TradeId, TradeDef>;

/** Jobs done in a trade before its master will make you up to each rank. */
export const TRADE_RANK_AT = [0, 8, 25, 60, 120];
/** What the ranks used to take, for anybody who'd earned one before they had to be given (Game.tradeRankOf). */
const BEFORE = [0, 6, 18, 40, 80];
export const rankBefore = (done: number) => BEFORE.reduce((r, at, i) => (done >= at ? i : r), 0);
/** What you're better at, by rank: a chance in a hundred, or so much in the hundred more. */
export const PERKS = [0, 5, 8, 11, 15];
/** How many a piece of work asks for at a rank. */
export const jobNeed = (j: JobKind, rank: number) => Math.max(1, Math.round(j.base * (1 + rank * (j.base > 1 ? 0.35 : 0.2))));
/** Marks for piecework, and for a call, at a rank. */
export const jobPay = (rank: number) => 30 + rank * 20;
export const callPay = (rank: number) => 50 + rank * 25;
/** How much of it you get: for doing it as asked, for letting them off, for leaning on them, and for guessing wrong. */
export const HOW: Record<string, number> = { full: 1, kind: 0.5, sharp: 1.5, half: 0.5 };
export const DAYS_WORK = 3, PACKET_EVERY = 5, NAME_EVERY = 5;
export const packetPay = (rank: number) => 120 + rank * 60;

/** A card on the board: a call (c, and how far on it is: 0 not begun, 1 under way, 2 only needs telling), or a count off a counter (from base). k: a call's own count. */
export interface BoardJob { c?: string; s?: number; k?: number; again?: boolean; counter?: string; need: number; base: number; done: boolean; how?: string }
export interface JobBoard { v: 2; day: number; trade: TradeId; jobs: BoardJob[] }

/** The day number for boards (a new board each real day). */
export const jobDay = (now = Date.now()) => Math.floor(now / 86_400_000);
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return h >>> 0; };
/** How many days before the same person asks again. */
const REST = 5;
/** The day's five cards: two calls you've not had lately, from people you can get to, and piecework to fill. `when` is the day you last had each call. */
export function drawBoard(trade: TradeId, day: number, rank: number, can: (c: Call) => boolean, when: Record<string, number>, count: (k: string) => number, who = ''): JobBoard {
  const t = TRADE_BY_ID[trade], order = (k: string) => hash(`${who}:${day}:${k}`);
  const calls = CALLS.filter((c) => c.trade === trade && !(c.once && when[c.id]) && day - (when[c.id] ?? -99) >= REST && can(c)).sort((a, b) => (when[a.id] ?? 0) - (when[b.id] ?? 0) || order(a.id) - order(b.id));
  const pick: Call[] = []; for (const c of calls) if (pick.length < 2 && !pick.some((p) => p.who === c.who)) pick.push(c);
  const small = [...t.jobs].sort((a, b) => order(a.counter) - order(b.counter)).slice(0, 5 - pick.length);
  return { v: 2, day, trade, jobs: [...pick.map((c): BoardJob => ({ c: c.id, s: 0, again: !!when[c.id], need: 1, base: 0, done: false })), ...small.map((j): BoardJob => ({ counter: j.counter, need: jobNeed(j, rank), base: count(j.counter), done: false }))] };
}
export const jobKind = (t: TradeId, counter: string) => TRADE_BY_ID[t].jobs.find((j) => j.counter === counter);
export { CALL_BY_ID };
