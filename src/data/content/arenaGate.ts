import type { DialogueTree } from '../../game/api';
import type { RegionContent } from './types';

// The gate below Verandah's Arena, where players challenge each other (game/Bouts.ts, server/arena.mjs). Morwenna Hocking keeps it: she
// says how it's done, and takes you up to the steps to watch.

const num = (v: unknown) => Number(v ?? 0);
const keeper: DialogueTree = {
  start: (g) => (num(g.flag('n:bouts')) ? 'again' : 'hello'),
  nodes: {
    hello: {
      text: 'Fighting or watching? Watching’s free. Fighting’s free as well, it only feels like it costs more.',
      options: [
        { text: 'How do I fight somebody?', next: 'how' },
        { text: 'What do I get if I win?', next: 'win' },
        { text: 'Take me up to the steps.', effect: (g) => g.arenaWalk?.('steps') },
        { text: 'Another time.' },
      ],
    },
    again: {
      text: (g) => {
        const all = num(g.flag('n:bouts')), won = num(g.flag('n:boutsWon'));
        return won === 0 ? `${all === 1 ? 'One bout' : all + ' bouts'}, and you’ve lost ${all === 1 ? 'it' : 'the lot'}. You keep coming back, though. The steps like that.`
          : won === all ? `${all === 1 ? 'One bout and you won it' : all + ' bouts and you’ve won every one'}. Somebody’ll fix that for you.`
            : `${all} bouts, ${won} won. I write them all down. The ones who say they’ve lost count haven’t.`;
      },
      options: [
        { text: 'Remind me how it works.', next: 'how' },
        { text: 'Take me up to the steps.', effect: (g) => g.arenaWalk?.('steps') },
        { text: 'Good day.' },
      ],
    },
    how: { text: 'Find somebody here at the gate or up on the steps. Click on them, and challenge them. If they say yes you’re both put on the sand, one at each end, and I count five.', next: 'how2' },
    how2: { text: 'For two against two, you bring one friend in your group and they bring one in theirs. Whoever’s with you for company waits outside. I don’t care how good they are.', next: 'how3' },
    how3: {
      text: 'You’re done when you yield, and you’ll yield before anything breaks. Step off the sand and that’s a yield too. Four minutes, then I ring it, and it goes to whoever’s in better shape.',
      options: [{ text: 'What do I get if I win?', next: 'win' }, { text: 'I’ve got it.' }],
    },
    win: {
      text: 'Your name in my book. No purse. We had a purse once, and in a month I had brothers taking turns to fall over.',
      options: [{ text: 'How do I fight somebody?', next: 'how' }, { text: 'Fair enough.' }],
    },
  },
};

export const ARENA_GATE_FOLK: RegionContent = {
  id: 'arenaGate',
  npcs: [{
    id: 'ar_keeper', name: 'Morwenna Hocking', title: 'Keeps the Arena gate',
    look: { skin: '#b88a68', hair: '#6a6460', hairStyle: 3, eyes: '#3a4a3a', tunic: '#7a2a24', trim: '#c8a050', trousers: '#3a3430', boots: '#2a1e14', build: 1.15, age: 0.62 },
    schedule: [{ from: 0, to: 24, at: [-3205.5, 2272.5], face: [-3201.5, 2276.5], anim: 'idle', y: 31 }],
    barks: ['Bottles stay on the steps. There’s beans over that wall.', 'If you’ve yielded, you’ve yielded. Don’t come and argue it with me.', 'Four minutes. I’ve got a bell and I like it.'],
  }],
  dialogue: { ar_keeper: keeper },
};
