import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { DAYS_WORK, PACKET_EVERY, TRADE_BY_ID, type TradeId } from '../jobs';
import type { RegionContent } from './types';

// The masters of the trades (owner 2026-12-03, on how players find the jobs: "yes do both"). Each trade in data/jobs.ts has someone in the world who already does it for
// a living, and they'll take you on, tell you what's on your board, hand over what's been left for you, and make you up a rank when you've earned it (2027-01-02).
// The engine adds the opening line to whatever they're saying when you walk up (game/Game.ts nodeOptions, TRADE_MASTERS); the talk itself is here.

interface Master {
  npc: string;
  trade: TradeId;
  /** What they say when you ask about the work, when you take it up, and when you come back for the day's. */
  pitch: string; welcome: string; board: string;
  /** What they say when they make you up, from the second rank to the top. */
  rise: [string, string, string, string];
}

export const MASTERS: Master[] = [
  {
    npc: 'inf_hesper', trade: 'physician',
    pitch: 'It’s herbs, and it’s buckets, and it’s sitting with people. I can teach you the herbs. Can you sit still for an hour?',
    welcome: 'Good. Wash your hands. No, now. That’s the first lesson, and it’s most of the others.',
    board: 'They’ve been writing in again. I can read about half of it.',
    rise: [
      'Joss Wether says his back’s better. He also says it’s because of a hen. I’m putting you up to Apothecary’s Hand. You can have the key to the still-room. Don’t drink the blue one.',
      'You’ve stopped running. Did you notice? They all run, the first year. You’re a Physician. Get yourself a bag. It doesn’t matter what’s in it. They like to see a bag.',
      'I was off for two days with a cold. Nobody asked where I was. They asked where YOU were. That’s Senior Physician, and I’m not sulking.',
      'My old master gave me this thimble when I got the wards. There’s nothing it’s for. You just keep it in your pocket, for the bad nights. Here. You’ll know which ones.'],
  },
  {
    npc: 'nessa', trade: 'fisher',
    pitch: 'Every boat on this quay’s short of a hand. Can you get up at three? Nobody can. You just do.',
    welcome: 'Then you’re crew. River or sea, I don’t mind. Don’t get between a gull and a knife.',
    board: 'Here’s what they want landed. And there’s a couple of letters. People write to us. It’s mostly complaints.',
    rise: [
      'You smell right now. It took me a year. That’s Netter. Your mother’ll make you undress in the yard.',
      'I’ve watched you go out on mornings I wouldn’t. And I’ve watched you not go out, on the one when nobody should have. That’s the one that counts. You’re a Fisher.',
      'I’ve three boats, and there’s one of them with nobody I’d trust to bring her back. Well, there wasn’t. Skipper. Don’t say anything soft.',
      'There’s a nail in the harbour office, with a hat on it. It was the last Master Fisher’s. He said whoever came after could have it. I’ve tried it. It’s far too big. Go on.'],
  },
  {
    npc: 'seed_bertram', trade: 'grower',
    pitch: 'You put it in, and you go and look at it every day. That’s it, really. I’ve been trying to think of the rest of it for forty years.',
    welcome: 'In the book you go. Your garden counts, and so do the public fields. Have a radish. They’re for nervous people. They come up in a week.',
    board: 'Half of these want something growing, and half of them want something pulling up. Mind you don’t mix them.',
    rise: [
      'I walked past your beans. I wasn’t going to say anything. Then I walked back, and had another look. That’s Gardener.',
      'You lost a row to the frost, and you dug it over and started again. You didn’t even write to tell me. I heard it from Joss. You’re a Grower. That’s all a Grower is.',
      'They’re asking for yours by name, down the market. I said I’d never heard of you. Then I bought six. Market Grower.',
      'I planted a pear tree the day I got the shop. It’s thirty years, before you get a good pear. I had one this morning. I’ve saved you the other half. It’s gone a bit brown. You’re a Master Grower.'],
  },
  {
    npc: 'tabitha', trade: 'bard',
    pitch: 'Anybody can start a tune. I want somebody who’ll finish one, in the rain, with a man at the back shouting for a different one.',
    welcome: 'Then play. You’ll be terrible. I was terrible. I’ve still got the turnip.',
    board: 'That’s your day. There’s some who want a dance, and some who just want somebody to come round. It’s the same tune. You play it slower.',
    rise: [
      'I heard you from the bridge, last night. I didn’t know it was you. I stopped to listen. So that’s Player, then. I was late for my tea.',
      'A woman stopped me in the Cornmarket. She said, “That one played at my dad’s burying.” That’s all she said. You’re a Bard.',
      'You’ve got your own corner now. I didn’t give it you. I just noticed that nobody else stands there. Town Musician. They’ll want you for the speeches. Say you’re ill.',
      'I’ve a tune that I’ve never played anybody. I wrote it when I was nineteen. It isn’t finished. I’ve got to the end of everything I know how to do with it. You have it. Master of the Song.'],
  },
  {
    npc: 'co_constance', trade: 'factor',
    pitch: 'I want somebody who can add up. I’ve eleven who say they can. I’ve also got a cellar with four hundred left boots in it.',
    welcome: 'You’re on the books. You start as a porter. Everybody does. It stops you writing “two tons” as if it was nothing.',
    board: 'Contracts are at the window. These came by hand. They’re the interesting ones. They’re always the ones without a stamp.',
    rise: [
      'I went through your figures. I was hoping for a mistake. I’d set the afternoon aside. That’s Clerk. You get a stool.',
      'You let somebody have time to pay. It’s in the book. I’ve had a man in here saying it’s weakness. I showed him that they paid. He’s gone very quiet. Supercargo.',
      'I sold a boat this week, on your word. I didn’t check. I got as far as the door, and I thought, no, I’ll have my dinner. That’s a Factor. That’s what the word’s FOR.',
      'This is the key to the cellar. It’s mostly the boots. But behind the boots there’s a chair, and a lamp, and it’s the only room in this building where nobody can find you. Chief Factor.'],
  },
  {
    npc: 'mus_holroyd', trade: 'bounty',
    pitch: 'Something’s had their sheep. They want it dead. Half the time it’s a wolf. The other half, you want to have a good look before you draw anything.',
    welcome: 'Signed on. I want you back in one piece. I’ve a form for if you aren’t, and it’s four pages.',
    board: 'This is what’s come in. Read it twice. People leave out the important bit. “It had a knife,” they tell you, after.',
    rise: [
      'You came back with mud on your knees. That means you looked at the ground. The last lad came back with a statue. That’s Hunter.',
      'I’ve sent you out a lot, and I’ve stopped standing at the gate. I didn’t decide to. I was just having my tea one day, and there you were. You’re a Bounty Hunter.',
      'There are children walking to school on the North Road. I didn’t know there WAS a school on the North Road. Nobody’d been able to get to it. Warden of the Roads. That’s what it’s for.',
      'There’s a board in the back with the names on. There are six. Four of them died in bed. That’s what I’m proud of. I’ve cut yours in, and I’ve left plenty of room after it. Master of the Hunt.'],
  },
  {
    npc: 'bram', trade: 'craftsman',
    pitch: 'You’ll hit your thumb. Then you’ll hit it again. About the fourth time, you’ll start making things.',
    welcome: 'Right. Any anvil, any bench, any hearth. That end’s hot. They’re both hot. Just have that one.',
    board: 'This is what’s wanted. I’ve put the easy ones at the top. There aren’t any easy ones. It’s just how I was taught to do a list.',
    rise: [
      'I picked up a hinge off the bench, and I thought, that’s one of mine. It wasn’t. That’s Improver. Nance has stopped speaking to you.',
      'I’ve seen you throw one away. It was good! Nobody’d have known. You knew. You’re a Journeyman, so go on a journey.',
      'A woman came in with a pan of yours. I thought she’d a complaint. She just wanted to show me. She’d come four miles. That’s Master.',
      'My dad’s hammer. I don’t use it. I’ve not had the nerve. It’s been on that hook since I was twenty. You hit something with it. Go on. I want to hear what it sounds like. Master of the Guilds.'],
  },
];

/** The engine's list: who opens the trade talk, by their id. */
export const TRADE_MASTERS: Record<string, string> = Object.fromEntries(MASTERS.map((m) => [m.npc, m.trade]));
/** The opening line the engine adds to a master's conversation. */
export const TRADE_ASK = 'tr_ask';

function nodes(m: Master): Record<string, DNode> {
  const t = TRADE_BY_ID[m.trade];
  const mine = (g: GameApi) => g.trade?.() === m.trade;
  const view = (g: GameApi) => g.tradeView?.();
  const own = (g: GameApi) => view(g)?.trades.find((x) => x.id === m.trade);
  const due = (g: GameApi) => mine(g) && !!view(g)?.due;
  return {
    [TRADE_ASK]: {
      text: (g) => (mine(g) ? m.board : m.pitch),
      options: [
        { text: 'You wanted a word?', cond: due, next: 'tr_up' },
        { text: 'Has anybody left me something?', cond: (g) => mine(g) && !!view(g)?.gift, next: 'tr_gift' },
        { text: 'What’s on my board today?', cond: mine, next: 'tr_board' },
        { text: `Take me on. (Your trade: ${t.name.toLowerCase()})`, cond: (g) => !mine(g), next: 'tr_take' },
        { text: 'How does it work?', next: 'tr_what' },
        { text: 'How am I getting on?', cond: mine, next: 'tr_rise' },
        { text: 'That’s all for now.' },
      ],
    },
    tr_what: {
      text: `You get five cards a day. Some are piecework. Some are people who’ve asked for you. Do any ${DAYS_WORK}, and that’s a day’s work. Every ${PACKET_EVERY}th day’s work, there’s a wage packet.`,
      next: TRADE_ASK,
    },
    tr_take: {
      text: (g) => (g.trade?.() ? `You’ve a trade already. You’ll keep what you’ve learnt in it. ${m.welcome}` : m.welcome),
      effect: (g) => g.takeTrade?.(m.trade),
      next: TRADE_ASK,
    },
    tr_board: {
      text: (g) => {
        const v = view(g), left = v?.cards.filter((c) => !c.done) ?? [], calls = left.filter((c) => c.call);
        if (!v || !left.length) return 'You’ve done the lot. Go home. There’ll be more tomorrow.';
        const ask = calls.map((c) => `${c.who}’s asked for you${c.under ? ', and you’ve started on that' : ''}.`).join(' ');
        return `${v.today ? `That’s ${v.today} done. ` : ''}${ask} ${left.length > calls.length ? 'The rest’s piecework. It’s all in your journal, under Trade.' : ''}`.trim();
      },
      next: TRADE_ASK,
    },
    tr_rise: {
      text: (g) => {
        const v = own(g); if (!v) return m.pitch;
        const k = v.next === null ? 0 : v.next - v.done;
        return `You’ve done ${v.done} ${v.done === 1 ? 'job' : 'jobs'} for me. ${v.next === null ? 'There’s nowhere up from there. You’re as good as anybody.' : k > 0 ? `Another ${k}, and I’ll make you up to ${t.ranks[v.rankIdx + 1]}.` : 'And I’ve been meaning to have a word with you.'}`;
      },
      next: TRADE_ASK,
    },
    tr_up: {
      text: (g) => m.rise[Math.min(3, own(g)?.rankIdx ?? 0)],
      effect: (g) => { g.promote?.(m.trade); },
      options: [{ text: 'Thank you.', next: TRADE_ASK }, { text: '(Say nothing, and shake on it)', next: TRADE_ASK }],
    },
    tr_gift: {
      text: (g) => { const x = g.tradeGift?.(m.trade); return x ? `${x.from} came by, and left you this. Wouldn’t stop. It’s because of something you didn’t charge for.` : 'No. Not today.'; },
      effect: (g) => { g.takeTradeGift?.(m.trade); },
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
