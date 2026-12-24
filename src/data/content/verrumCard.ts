import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import { BOUTS, weeksChampion, ARENA_BEAT, ARENA_LOST } from '../arena';
import { islandRect, VERRUM_Y } from '../../world/verrum';

// VERRUM: "The Card" (docs/SERRA_CITIES.md, build step 7): the arena's weekly fights, and a fixer who wants you to
// lose one. (The card itself is data/arena.ts and game/Arena.ts; Corvin Daro's tree is data/content/verrumArena.ts.)
//
// vrCard (Fausto Renn, who takes bets outside Rufa Dannet's wine shop by the Arena Gate):
//   (offer)  Once you've won a bout, Fausto has a proposal: Ambry money is on this week's champion at long odds, and
//            three hundred marks are yours if you fall to the champion this week. Take it ('deal'); take his
//            hundred down and mean to win anyway ('double'); or tell Corvin Daro ('daro').
//   'fix'    Fight the champion (bout five). The arena sets the stage: 'lost' if you fall or walk off the sand,
//            'beat' if you win.
//   'lost'   Fausto pays.
//   'beat'   Fausto, who has lost a great deal of someone else's money.
//   'daro'   Corvin Daro, who has seen this before.
const Q = 'vrCard';
const SHOP = islandRect(4, 6); // Rufa Dannet's block, facing north: its corner wine shop is at the north-west
const FAUSTO: [number, number] = [SHOP.x0 + 4.5, SHOP.z0 - 1.5];

const LOOK = {
  fausto: { skin: '#c8966e', hair: '#3a2a20', hairStyle: 5, facial: 6, eyes: '#2a2018', tunic: '#5a3a5a', trim: '#c8a050', shirt: '#e8dcc8', trousers: '#3a2a3a', boots: '#2a1e14', earring: '#c8a050', build: 1.0, age: 0.45 },
};
const npcs: NpcDef[] = [
  // (beaten out of his money he's off on the evening coach: gone by the time Corvin Daro's talking about it)
  { land: 'serra', id: 'vr_fausto', name: 'Fausto Renn', title: 'Takes bets', look: LOOK.fausto,
    when: (g) => !(g.flag('vrCard') === 'crossed' && g.flag('vrCard:daroBeat')),
    schedule: [{ from: 0, to: 24, at: FAUSTO, face: [FAUSTO[0], FAUSTO[1] - 4], anim: 'idle', y: VERRUM_Y }],
    barks: ['Three to one on the hunt. Five on the champion.', 'Cash or a name. I know most of the names.', 'Not here. Over here.'] },
];

const flag = (g: GameApi) => g.flag(Q) as string | undefined;
const champ = () => weeksChampion().line.split(/[,.]/)[0]; // the champion's name, from the card's line

// ---- Fausto Renn
const faustoNodes: Record<string, DNode> = {
  fr1: { speaker: 'narrator', text: 'A man in a plum-coloured tunic is leaning on the wine shop’s counter with a cup he isn’t drinking from.', next: 'fr1_2' },
  fr1_2: { speaker: 'narrator', text: 'He has been watching you since you came round the corner.', next: 'fr2' },
  fr2: { text: 'Fausto Renn. I take bets. I saw your bout. Very good. The crowd liked you.', next: 'fr2_2' },
  fr2_2: { text: 'The crowd is going to like you a great deal this week, when you fight the champion.', next: 'fr3' },
  fr3: { text: (g: GameApi) => `Friends of mine in Ambry have money on ${champ()}, at very long odds. Nobody thinks the champion can lose to you. They’d like it to stay that way.` },
  fr4: { text: 'Three hundred marks if you fall to the champion this week. Fall, or walk off the sand; I don’t mind which.', next: 'fr4_2' },
  fr4_2: { text: 'A hundred now. The rest after. Nobody gets hurt but a few people in Ambry who can afford it.', options: [
    { text: 'Three hundred. I’ll lose.', effect: (g) => { g.addMarks(100); g.setFlag(Q, 'deal'); g.setFlag(ARENA_LOST, 0); g.setFlag(ARENA_BEAT, 0); g.setStage(Q, 'fix'); },
      moral: { id: 'vrCard:deal', a: -1, tr: { greed: 3, deception: 1 }, npc: { vr_fausto: 20, arena_daro: -20 } } },
    { text: 'A hundred now. Done. (Take it, and win anyway.)', effect: (g) => { g.addMarks(100); g.setFlag(Q, 'double'); g.setFlag(ARENA_LOST, 0); g.setFlag(ARENA_BEAT, 0); g.setStage(Q, 'fix'); },
      moral: { id: 'vrCard:double', a: 0, tr: { deception: 3, courage: 1 }, npc: { vr_fausto: -10 } } },
    { text: 'No. And Corvin Daro is going to hear about this.', effect: (g) => { g.setFlag(Q, 'daro'); g.setStage(Q, 'daro'); },
      moral: { id: 'vrCard:daro', a: 1, tr: { honesty: 3, courage: 1 }, npc: { vr_fausto: -30, arena_daro: 20 } } },
  ] },
  frWait: { text: (g: GameApi) => (at(g, Q) === 'daro'
    ? 'Go on, tell Corvin. He’s heard it before. Ask him what happened last time.'
    : 'The champion is bout five. Off you go. Don’t look at me in the street.') },
  // 'lost'
  fl1: { text: (g: GameApi) => (flag(g) === 'deal'
    ? 'Beautifully done. I almost believed it myself. Two hundred, as promised. My friends in Ambry send their thanks, and won’t remember your name. That’s a compliment, in my trade.'
    : 'You took my hundred, swore to win, and then you lost anyway. I don’t know whether to pay you or pity you. Here. The other two hundred. Business is business.'), options: [
    { text: 'Take it.', effect: (g) => { g.addMarks(200); g.setFlag(Q, 'thrown'); g.setStage(Q, 'done'); } },
  ] },
  // 'beat'
  fb1: { speaker: 'narrator', text: 'Fausto’s cup is empty, and he isn’t leaning on anything.', next: 'fb1_2' },
  fb1_2: { speaker: 'narrator', text: 'When he sees you he puts the cup down very carefully, as if it might go off.', next: 'fb2' },
  fb2: { text: (g: GameApi) => (flag(g) === 'deal'
    ? 'You won. We had a deal, and you won. Do you know what that cost? No. You don’t. My friends in Ambry will want to know too, and I’m going to tell them it was you.'
    : 'You took my hundred and won. That was always what you meant to do, wasn’t it. Fine. I’m leaving Verrum on the evening coach. When my friends in Ambry ask, I’ll tell them where you drink.'), options: [
    { text: 'Leave him to it.', effect: (g) => { g.setFlag(Q, 'crossed'); g.setStage(Q, 'done'); } },
  ] },
  frAfter: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'thrown') return 'You again. The odds on you are very short this week. People remember a fall. Don’t worry. They forget faster than you’d think.';
    if (f === 'told') return 'I don’t take bets inside the gate any more. I stand out here and think about it.';
    return 'Still here? I’m on the evening coach. Don’t walk me to it.';
  } },
  frHi: { text: 'Fausto Renn. I take bets. Small ones out here, big ones somewhere else. Watch the card, and come and see me when you’ve won something.' },
};
const fausto: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return g.arenaWon() > 0 ? 'fr1' : 'frHi';
    if (s === 'fix' || s === 'daro') return 'frWait';
    if (s === 'lost') return 'fl1';
    if (s === 'beat') return 'fb1';
    return 'frAfter';
  },
  nodes: faustoNodes,
};
faustoNodes.fr3.next = 'fr4';

// ---- Corvin Daro's part, on the arena's north door
const DARO_NODES: Record<string, DNode> = {
  vcd1: { text: 'Fausto Renn. In Rufa Dannet’s doorway, with a cup he doesn’t drink. Third one this year.', next: 'vcd1_2' },
  vcd1_2: { text: 'They come down from Ambry with their friends’ money and they all think the crowd can’t tell.', next: 'vcd2' },
  vcd2: { text: 'The crowd can always tell. A fighter who falls when she doesn’t have to, they never cheer for again. You did right.', next: 'vcd2_2' },
  vcd2_2: { text: 'I’ll have a word with the Legate. Fausto will find the arena closed to him, and so will his friends.', next: 'vcd3' },
  vcd3: { text: 'For an honest card. Two palms, from the arena’s own purse. Don’t tell the others. They’ll all want to be offered money.', options: [
    { text: 'Take them.', effect: (g) => { g.give('arena_palm', 2); g.setFlag(Q, 'told'); g.setStage(Q, 'done'); } },
  ] },
  vcdBeat: { text: 'They tell me you beat the champion with a hundred of Fausto Renn’s marks in your purse.', next: 'vcdBeat_2' },
  vcdBeat_2: { text: 'I didn’t hear that. The crowd did, I expect, and liked it more.' },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Card', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'fix') return flag(g) === 'deal'
        ? `Fausto Renn, who takes bets by the Arena Gate, paid me a hundred marks to fall to ${champ()} in bout five this week, and will pay two hundred more after. His friends in Ambry have money on the champion.`
        : `Fausto Renn paid me a hundred marks to fall to ${champ()} in bout five this week. I took it. I mean to win.`;
      if (s === 'lost') return 'I fell to the champion. Fausto Renn owes me two hundred marks, outside Rufa Dannet’s wine shop by the Arena Gate.';
      if (s === 'beat') return 'I beat the champion. Fausto Renn has lost his friends a great deal of money. He’s outside Rufa Dannet’s wine shop.';
      if (s === 'daro') return 'Fausto Renn offered me three hundred marks to fall to the champion this week. I should tell Corvin Daro at the arena’s north door.';
      const f = flag(g);
      return f === 'thrown' ? 'I fell to the champion for Fausto Renn’s friends in Ambry, and they paid.'
        : f === 'told' ? 'I told Corvin Daro about Fausto Renn, and the arena is closed to him.'
          : 'I beat the champion with Fausto Renn’s hundred in my purse. He’s left Verrum.';
    },
    objectives: (_g, s) => (s === 'fix' ? [{ text: 'Fight the champion, bout five, at the Arena of Verrum', marker: 'arena_daro' }]
      : s === 'lost' || s === 'beat' ? [{ text: 'Go back to Fausto Renn by the Arena Gate', marker: 'vr_fausto' }]
        : s === 'daro' ? [{ text: 'Tell Corvin Daro at the arena’s north door', marker: 'arena_daro' }] : []),
    // The champion's bout decides it: Arena.ts notes the last bout won or lost this week
    advance: (g, s) => (s !== 'fix' ? null : g.flag(ARENA_LOST) === BOUTS ? 'lost' : g.flag(ARENA_BEAT) === BOUTS ? 'beat' : null),
    marks: (g, s): Marks => (!s ? (g.arenaWon() > 0 ? { vr_fausto: '!' } : {}) : s === 'lost' || s === 'beat' ? { vr_fausto: '?' } : s === 'daro' ? { arena_daro: '?' } : {}),
    walk: { cast: ['vr_fausto', 'arena_daro'], auto: { fix: ['lost', 'beat'] }, from: { flags: { 'arena:week': { n: 0, won: 1, full: false } } } },
  },
};

export const VERRUM_CARD_CONTENT: RegionContent = {
  id: 'verrumCard', npcs, quests,
  dialogue: { vr_fausto: fausto },
  hooks: (D) => hook(D, 'arena_daro', (g) => {
    const s = at(g, Q);
    if (s === 'daro') return 'vcd1';
    if (s === 'done' && flag(g) === 'crossed' && !g.flag('vrCard:daroBeat')) { g.setFlag('vrCard:daroBeat', 1); return 'vcdBeat'; }
    return undefined;
  }, DARO_NODES),
};
