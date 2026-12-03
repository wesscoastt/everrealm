import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { TRADE_BY_ID, type TradeId } from '../jobs';
import type { RegionContent } from './types';

// The masters of the trades (owner 2026-12-03, on how players find the jobs: "yes do both"). Each trade in
// data/jobs.ts has someone in the world who already does it for a living, and they'll take you on: ask them about
// the work and the trade is offered in conversation, not only on the journal's Trade page. The engine adds the
// opening line to whatever they're saying when you walk up (game/Game.ts nodeOptions, TRADE_MASTERS); the talk
// itself is here, added to their own conversations.

interface Master {
  npc: string;
  trade: TradeId;
  /** What they say when you ask about the work: who they are to this trade. */
  pitch: string;
  /** What they say when you take it up. */
  welcome: string;
  /** What they say when you already follow it and ask for the day's work. */
  board: string;
}

export const MASTERS: Master[] = [
  {
    npc: 'inf_hesper', trade: 'physician',
    pitch: 'The wards always want hands. Herbs for the still-room, an hour sat with somebody who\'s frightened, broth that does more good than half my bottles. It isn\'t glorious. It is the most use you will ever be.',
    welcome: 'Good. Wash your hands before anything, and after everything. Your rounds are in your journal; any infirmary will count them, not only mine.',
    board: 'Here is what the wards want of you today.',
  },
  {
    npc: 'nessa', trade: 'fisher',
    pitch: 'Every boat on this quay is short a pair of hands. Land fish, the bigger the better, and cook what the quay eats. The sea pays what it pays. Some days that\'s nothing, and you go out again.',
    welcome: 'Then you\'re crew. Any water with fish in it counts, river or sea. Don\'t ever stand between a gull and a gutting knife.',
    board: 'Here\'s what the quay wants landed today.',
  },
  {
    npc: 'seed_bertram', trade: 'grower',
    pitch: 'Growing is turning up. Every day, in the rain, for things that don\'t say thank you. Bring in harvests, grow me something I\'d put in a show, and keep the hedgerows honest. I\'ll write you in my order book.',
    welcome: 'In the book you go. Your own garden counts, and the public fields. Water before you think you need to.',
    board: 'This is what the ground wants from you today.',
  },
  {
    npc: 'tabitha', trade: 'bard',
    pitch: 'A bard plays tunes through to the end, which is harder than it sounds, and drinks where the cards are, which is easier. Leave a word behind you where people will read it. Being remembered is most of the job.',
    welcome: 'Then play. Badly at first. Everyone does, and everyone forgives the first year. The Waits will hear about you either way.',
    board: 'Here\'s your set for today.',
  },
  {
    npc: 'co_constance', trade: 'factor',
    pitch: 'A factor moves goods and keeps the book honest. Finish the Counting House\'s contracts, make things worth selling, and fill the orders that come in. You\'ll learn more about this realm from a ledger than from a sword.',
    welcome: 'I\'ll have you on the books by tonight. Any Counting House window counts your contracts: here, Gullmouth, Brasswick or Callis.',
    board: 'This is what the book wants from you today.',
  },
  {
    npc: 'mus_holroyd', trade: 'bounty',
    pitch: 'The farms and the parishes post what they want brought down, and the Muster pays for it. Clear the wilds, take the big ones when you can, and bring back rubbings from the stones out there so we know where you\'ve been.',
    welcome: 'Signed on. You answer to the board, not to me, and the board doesn\'t care how. Come back with all your fingers.',
    board: 'Here\'s what the board wants brought down today.',
  },
  {
    npc: 'bram', trade: 'craftsman',
    pitch: 'Anvil, bench and hearth. Make things people use, every day, until your hands know the work before you do. There\'s no trick to it. That\'s the trick.',
    welcome: 'Right. Any anvil, any bench, any hearth in the realm. Mind the tongs: the hot end looks like the cold one.',
    board: 'This is what wants making today.',
  },
];

/** The engine's list: who opens the trade talk, by their id. */
export const TRADE_MASTERS: Record<string, string> = Object.fromEntries(MASTERS.map((m) => [m.npc, m.trade]));
/** The opening line the engine adds to a master's conversation. */
export const TRADE_ASK = 'tr_ask';

function nodes(m: Master): Record<string, DNode> {
  const t = TRADE_BY_ID[m.trade];
  const mine = (g: GameApi) => g.trade?.() === m.trade;
  const view = (g: GameApi) => g.tradeView?.().trades.find((x) => x.id === m.trade);
  return {
    [TRADE_ASK]: {
      text: (g) => (mine(g) ? `You're one of mine now. ${m.board}` : m.pitch),
      options: [
        { text: 'What does the work ask of me?', next: 'tr_what' },
        { text: `I'll take up the trade of ${t.name.toLowerCase()}.`, cond: (g) => !mine(g), next: 'tr_take' },
        { text: 'What\'s on my board today?', cond: mine, next: 'tr_board' },
        { text: 'How do I rise in it?', next: 'tr_rise' },
        { text: 'That\'s all for now.' },
      ],
    },
    tr_what: {
      text: `${t.blurb} Where the work is: ${t.where}. A ${t.name.toLowerCase()} gets three jobs a day, each one paid, and the jobs grow as you do.`,
      next: TRADE_ASK,
    },
    tr_take: {
      text: (g) => (g.trade?.() ? `You'll put down your other trade for this one? You keep what you've learnt in it. ${m.welcome}` : m.welcome),
      effect: (g) => g.takeTrade?.(m.trade),
      next: TRADE_ASK,
    },
    tr_board: {
      text: (g) => {
        const v = g.tradeView?.();
        if (!v || !v.jobs.length) return 'Nothing on your board yet. Come back tomorrow.';
        const list = v.jobs.map((j) => `${j.done ? 'Done' : `${Math.max(0, j.have)} of ${j.need}`}: ${j.text}.`).join(' ');
        return `${list} Each one pays ${v.pay} marks.${v.jobs.every((j) => j.done) ? " That's the day's work done. New jobs tomorrow." : ''}`;
      },
      next: TRADE_ASK,
    },
    tr_rise: {
      text: (g) => {
        const v = view(g);
        const ranks = t.ranks.join(', then ');
        if (!v) return `Five ranks: ${ranks}. The last one comes with the title ${t.title}, and a dye.`;
        const at = `You're ${/^[AEIOU]/.test(v.rank) ? 'an' : 'a'} ${v.rank} now, with ${v.done} jobs done.`;
        return `Five ranks: ${ranks}. ${at} ${v.next !== null ? `Do ${v.next - v.done} more for the next.` : "There's nowhere higher. The title is yours."} The last rank gives the title ${t.title}, and a dye, ${t.dye[1].toLowerCase()}.`;
      },
      next: TRADE_ASK,
    },
  };
}

export const TRADE_MASTERS_CONTENT: RegionContent = {
  id: 'tradeMasters',
  hooks: (D: Record<string, DialogueTree>) => {
    for (const m of MASTERS) {
      const t = D[m.npc];
      if (!t) throw new Error(`tradeMasters: no conversation for ${m.npc}`);
      Object.assign(t.nodes, nodes(m));
    }
  },
};

