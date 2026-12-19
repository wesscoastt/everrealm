import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { arenaCard, BOUTS, weeksChampion } from '../arena';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import { ARENA } from '../../world/verrum';
import type { RegionContent } from './types';

// The Arena of Verrum's weekly card (data/arena.ts, game/Arena.ts). Corvin Daro makes up the card and keeps
// the book of who fought; he stands by the arena's north door, where the Long Street comes out of the Arena
// Gate. He signs you on for the next bout, alone or with your group, and pays in palms, which buy the
// Champion's set from him (data/trophies.ts) and nothing anywhere else.
//
// Daro is a showman before he is anything else. He talks about the crowd the way a farmer talks about weather.
// The Card (the quest: a fixer who wants you to lose a bout) is step 7's, and comes to him later.

const ITEMS: ItemDef[] = [
  { id: 'arena_palm', name: 'Palm', kind: 'material', rarity: 'uncommon', stack: true, value: 0, icon: { shape: 'sheaf', a: '#6a8a3a', b: '#c8a050' },
    desc: 'A dried palm frond with Verrum’s seal pressed into a disc of wax at the stem. The arena gives one for every bout won. Corvin Daro takes them back for the Champion’s kit.' },
];

const DARO_AT: [number, number] = [ARENA.x - 3.5, ARENA.z - ARENA.b - 4.5];

const npcs: NpcDef[] = [{
  land: 'serra', id: 'arena_daro', name: 'Corvin Daro', title: 'Master of the Card',
  look: { skin: '#c8946a', hair: '#2a2420', hairStyle: 1, facial: 4, eyes: '#3a2a1e', tunic: '#e8e0d0', trim: '#7a2a24', shirt: '#7a2a24', trousers: '#3a2a24', boots: '#2a1e14', cape: '#7a2a24', earring: '#c8a050', build: 1.15, age: 0.55 },
  schedule: [{ from: 0, to: 24, at: DARO_AT, face: [DARO_AT[0], DARO_AT[1] - 6], anim: 'idle' }],
  barks: ['Five bouts! New every Monday!', 'Fighters to the east door!', 'Seats are free. The shade is not.', 'Who wants to be on the card?'],
}];

/** "the Morning Hunt, the Pairs, …" for this week. */
const cardList = () => {
  const c = arenaCard();
  return c.slice(0, -1).map((b) => b.name.replace(/^The /, 'the ')).join(', ');
};
const won = (g: GameApi) => g.arenaWon();
const nextName = (g: GameApi) => arenaCard().find((b) => b.n === g.arenaNext())?.name ?? '';

const begin = (g: GameApi, n: number) => { const why = g.arenaBegin(n); if (why) g.toast(why); };
const group = (g: GameApi, n: number) => { const why = g.arenaGroup(n); if (why) g.toast(why); };

const startOptions: DNode['options'] = [
  { text: (g) => `Bout ${g.arenaNext()}, ${nextName(g)}. On my own.`, cond: (g) => !g.arenaFighting() && g.arenaNext() <= BOUTS, effect: (g) => begin(g, g.arenaNext()) },
  { text: (g) => `Bout ${g.arenaNext()}, ${nextName(g)}. My group's coming with me.`, cond: (g) => !g.arenaFighting() && g.arenaNext() <= BOUTS && g.towerLeads(), effect: (g) => group(g, g.arenaNext()) },
  { text: 'The champion again. For the crowd.', cond: (g) => !g.arenaFighting() && g.arenaNext() > BOUTS, effect: (g) => begin(g, BOUTS) },
  { text: 'The champion again, with my group.', cond: (g) => !g.arenaFighting() && g.arenaNext() > BOUTS && g.towerLeads(), effect: (g) => group(g, BOUTS) },
  { text: 'Not yet.' },
];

const dialogue: Record<string, DialogueTree> = {
  arena_daro: {
    start: (g) => (g.flag('arena:met') ? 'again' : 'hello'),
    nodes: {
      hello: {
        text: 'Corvin Daro. I make up the card. Five bouts a week, a new card every Monday: a hunt in the morning, then the pairs, a big beast, the legion\'s line, and a champion to finish. You\'ve got the look of someone who wants to be on it.',
        effect: (g) => g.setFlag('arena:met', 1),
        options: [
          { text: 'How does it work?', next: 'how' },
          { text: 'What does it pay?', next: 'pay' },
          { text: 'Who\'s on this week?', next: 'week' },
          { text: 'Put me on the card.', next: 'start' },
          { text: 'Not today.' },
        ],
      },
      again: {
        text: (g) => {
          const n = won(g);
          if (g.arenaFighting()) return 'You\'re meant to be on the sand. They\'re waiting.';
          if (n >= BOUTS) return 'The whole card this week. They\'re still talking about it in the baths. You want the champion again? The crowd would.';
          return n ? `${n} of ${BOUTS} this week. Next is ${nextName(g).replace(/^The /, 'the ')}.` : 'Back again. The card\'s still open.';
        },
        options: [
          { text: 'Put me on.', next: 'start' },
          { text: 'Who\'s on this week?', next: 'week' },
          { text: 'Show me what palms buy.', effect: (g) => g.openShop('arena_daro') },
          { text: 'How does it work again?', next: 'how' },
          { text: 'Not today.' },
        ],
      },
      how: {
        text: 'You fight the bouts in order. Win one and you\'re on for the next. Lose, and you can go again; the crowd doesn\'t mind a second try, they mind a dull one. My people take you round to the east door, the Fighters\' Gate. Walk back out of it and you\'ve given the bout up. If you have a company, bring them. I make the bout up for however many walk out.',
        options: [
          { text: 'What does it pay?', next: 'pay' },
          { text: 'And if I\'m carried out?', next: 'carried' },
          { text: 'Put me on.', next: 'start' },
          { text: 'Thanks.' },
        ],
      },
      carried: {
        text: 'Then you\'re carried out, and the surgeons under the seats see to you, and you come back and ask me again. Nobody dies on my sand. Not for thirty years. The city wouldn\'t stand for it, and neither would I.',
        next: 'how',
      },
      pay: {
        text: 'Marks, and a palm for every bout, the first time you win it in a week. Three for the champion. Win the whole card and I put two more in your hand. Palms buy the champion\'s kit from me: the helm with the white crest, and the plates. They don\'t buy anything anywhere else, so don\'t try it at the baker\'s.',
        options: [{ text: 'Show me the kit.', effect: (g) => g.openShop('arena_daro') }, { text: 'Put me on.', next: 'start' }, { text: 'Later.' }],
      },
      week: {
        text: () => `This week: ${cardList()}. And to finish, ${weeksChampion().line}`,
        options: [{ text: 'Put me on.', next: 'start' }, { text: 'Later.' }],
      },
      start: {
        text: (g) => g.arenaFighting() ? 'You\'re on the sand already. Go on, they\'re waiting.'
          : g.arenaNext() > BOUTS ? 'You\'ve won the lot this week. I can put you up against the champion again, for the crowd and a few marks. No palms.'
          : `Bout ${g.arenaNext()}. I\'ll have you taken round to the Fighters\' Gate. When the bell goes, the Beast Gate goes up.`,
        options: startOptions,
      },
    },
  },
};

export const VERRUM_ARENA_CONTENT: RegionContent = { id: 'verrumArena', npcs, dialogue, items: ITEMS };
