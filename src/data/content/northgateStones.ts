import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { MORROW_OX } from '../../world/morrow';

// A Northgate story, in the Held (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in
// docs/NARRATIVE_STYLE.md), at the one Northgate landmark no story had used: the keepers' stones at the foot of the ramp
// (data/monuments.ts, ngkeepers: SHUT IT AGAINST THE DEAD. NEVER AGAINST THE LIVING).
//
// ngStones, THE SEVENTH STONE (Wyn Snaith, of the watch): her gran always said a Snaith kept the gate once. The seventh
// stone says ANSELM KERR, cut deep over a name scraped flat. Bet Gell cuts the town's stones, as her family always has;
// her great-grandfather's daybook says he took Reuben Snaith off the seventh stone at Reuben's own asking, and kept his
// letter. In the hungry winter forty-one of the Greywaste came to the gate, and Reuben kept it shut for fear of what
// was walking behind them. His deputy, Anselm Kerr, opened the postern after midnight; nine were still alive. "Take my
// name off. Put his." Wyn's choice: leave it as he asked ('leave'), read his letter out at the stones so Northgate
// knows why ('read'), or ([Kind]) have Bet cut him on the back of the stone, facing the gate ('back').

const Q = 'ngStones';
const cx = 520 + MORROW_OX, cz = -1236, Y = 28;
const WYN = { x: cx - 2.5, z: cz - 75.5 }, BET = { x: cx - 1.5, z: cz - 69.5 };
const STONE = { x: cx - 8.5, z: cz - 72 }, DAYBOOK = { x: cx - 0.5, z: cz - 71.5 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (flag: string, marks: number) => (g: GameApi) => { g.setFlag(Q, flag); g.addMarks(marks); g.setStage(Q, 'done'); };

const wyn: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return 'w1';
    if (s === 'wyn') return 'c1';
    if (s === 'done') return 'after';
    return 'wW';
  },
  nodes: {
    w1: narr('A young woman of the watch in charcoal leather, off duty, standing over the row of stones with her hands behind her back like a sergeant.', { next: 'w2' }),
    w2: n('Wyn Snaith. My gran always said a Snaith kept the gate, once. Long before the Hales. She said it like it was something to be proud of.', { next: 'w3' }),
    w3: n('There’s no Snaith on these stones. I’ve read every one. But look at the seventh, and tell me I’m not seeing things.', {
      options: [{ text: 'I’ll look.', effect: (g) => g.setStage(Q, 'stone') }, { text: 'Not now.' }],
    }),
    wW: n((g) => (at(g, Q) === 'stone' ? 'The seventh from the gate end. Look under the name.' : 'Bet Gell cuts the stones. Her family always has. If anybody knows, she does.')),
    c1: narr('You give her the letter. She reads it twice, standing very straight, and then sits down on the step of the ramp.', { next: 'c2' }),
    c2: n('Forty-one at the gate, and nine alive. And Gran was proud of him.', { next: 'c3' }),
    c3: n('He asked to be taken off. He had the right. Hadn’t he? What do I do with this?', {
      options: [
        {
          text: 'He asked. Leave the stone as it is.',
          moral: { id: 'ngStones:leave', tr: { honesty: 1, loyalty: 1 }, npc: { ng_wyn: 5, ng_bet: 10 } },
          next: 'l1',
        },
        {
          text: 'Read it out here, at the change of the watch. Let Northgate know why his name is gone.',
          moral: { id: 'ngStones:read', tr: { honesty: 2, courage: 1 }, npc: { ng_wyn: 10, ng_bet: -5 } },
          next: 'r1',
        },
        {
          text: 'He shut it, and then he said so. That’s worth a line. Ask Bet to cut him on the back of the stone.',
          need: { trait: { compassion: [57, 100] } },
          moral: { id: 'ngStones:back', a: 3, tr: { compassion: 2, honesty: 1 }, npc: { ng_wyn: 25, ng_bet: 15 }, note: 'Had Reuben Snaith, the Gatekeeper who struck his own name, cut on the back of the seventh stone: HE SHUT IT, AND SAID SO.' },
          next: 'b1',
        },
      ],
    }),
    l1: n('Then I’ll keep his letter. Somebody in the family should know what he did, and what he did after.', { effect: finish('leave', 50) }),
    r1: narr('At the change of the watch Wyn reads the letter out at the foot of the ramp. Nobody says anything. Then an old sergeant takes his hat off.', { effect: finish('read', 60) }),
    b1: narr('Bet takes a day over it. On the back of the seventh stone, where the gate looks at it: REUBEN SNAITH. HE SHUT IT, AND SAID SO.', { next: 'b2' }),
    b2: n('It’s facing the gate. So the next one up there reads it every time they open the postern. Good.', { effect: finish('back', 80) }),
    after: n((g) => {
      const f = g.flag(Q);
      if (f === 'leave') return 'I told Gran. She said he was still a Snaith. She’s right. He just wasn’t a keeper any more.';
      if (f === 'read') return 'People nod at me on the ramp now. I didn’t expect that. I thought they’d look away.';
      return 'I check the back of the seventh stone every time I go up. Daft. It doesn’t go anywhere.';
    }),
  },
};

const bet: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'gell') return 'b1';
    if (s === 'daybook') return 'bW';
    if (s === 'done') return 'after';
    return 'b0';
  },
  nodes: {
    b0: n('Bet Gell. Stones, steps, lintels. If it’s cut in Northgate, a Gell cut it. Mind my chisels.'),
    b1: narr('A broad, grey-haired woman squaring the end of a lintel on two trestles, with white dust to the elbows.', { next: 'b2' }),
    b2: n('The seventh? My great-grandfather cut it twice. It’s in his daybook. Gells write down every stone, and why.', { next: 'b3' }),
    b3: n('The book’s on the bench. Look if you like. There’s a letter folded in at that page. Nobody’s opened it in my time.', { effect: (g) => g.setStage(Q, 'daybook') }),
    bW: n('On the bench. The page with the letter in it.'),
    after: n((g) => (g.flag(Q) === 'back'
      ? 'Best letters I’ve cut in years. I took my time over the S. Seemed only right.'
      : 'The seventh’s as it was. That’s fine. A stone doesn’t mind.')),
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Seventh Stone', region: 'held', depth: 'quest',
    notes: (g, s) => {
      if (s === 'stone') return 'Wyn Snaith of the watch says a Snaith kept the gate once, but there’s no Snaith on the keepers’ stones. Look at the seventh stone, at the foot of the ramp.';
      if (s === 'gell') return 'The seventh stone says ANSELM KERR, cut over a name scraped flat. Bet Gell cuts Northgate’s stones. Ask her.';
      if (s === 'daybook') return 'Bet’s great-grandfather cut the seventh stone twice. His daybook is on her bench, with a letter folded in at the page.';
      if (s === 'wyn') return 'Reuben Snaith shut the gate on forty-one of the Greywaste in the hungry winter, and asked to be taken off his stone. Take his letter to Wyn.';
      const f = g.flag(Q);
      return f === 'leave' ? 'The seventh stone stays as Reuben Snaith asked. Wyn keeps his letter.'
        : f === 'read' ? 'Wyn read Reuben Snaith’s letter out at the change of the watch. Northgate knows why his name is gone.'
        : 'On the back of the seventh stone, facing the gate: REUBEN SNAITH. HE SHUT IT, AND SAID SO.';
    },
    objectives: (_g, s) => (s === 'stone' ? [{ text: 'Look at the seventh keepers’ stone', marker: 'ngStonesSeventh' }]
      : s === 'gell' ? [{ text: 'Ask Bet Gell, the stonecutter', marker: 'ng_bet' }]
      : s === 'daybook' ? [{ text: 'Read the daybook on Bet’s bench', marker: 'ngStonesDaybook' }]
      : s === 'wyn' ? [{ text: 'Take the letter to Wyn Snaith', marker: 'ng_wyn' }] : []),
    marks: (_g, s): Marks => (!s ? { ng_wyn: '!' } : s === 'gell' ? { ng_bet: '?' } : s === 'wyn' ? { ng_wyn: '?' } : {}),
    walk: { cast: ['ng_wyn', 'ng_bet'] },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'ngStonesSeventh', x: STONE.x, z: STONE.z, y: Y, label: 'Look at the seventh stone', radius: 2.4, look: 'none',
    when: (g) => at(g, Q) === 'stone',
    use: (g) => { g.setStage(Q, 'gell'); g.toast('ANSELM KERR, cut deep. Under it the stone was scraped flat first. In the right light you can still make out an S and an H.'); } },
  { land: 'morrow', id: 'ngStonesDaybook', x: DAYBOOK.x, z: DAYBOOK.z, y: Y, label: 'Read the daybook', radius: 2.2, look: 'none',
    when: (g) => at(g, Q) === 'daybook',
    use: (g) => { g.setStage(Q, 'wyn'); g.toast('"Took Reuben Snaith off the seventh, at his asking. Cut Anselm Kerr." The letter: "I shut it against the living. Take my name off. Put his."'); } },
];

const L = { skin: '#e0b494', eyes: '#3a3a4a', boots: '#2a2a2a' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'ng_wyn', name: 'Wyn Snaith', title: 'Of the watch, Northgate', look: { ...L, frame: 'f', hair: '#5a3a22', hairStyle: 4, tunic: '#33302e', trim: '#8a2a22', trousers: '#2a2826', lashes: true, build: 1, age: 0.25 },
    schedule: [{ from: 7, to: 21, at: [WYN.x, WYN.z], y: Y, face: [STONE.x, STONE.z], anim: 'idle' }], barks: ['The seventh.', 'I’ve read every one.'] },
  { land: 'morrow', id: 'ng_bet', name: 'Bet Gell', title: 'Stonecutter, Northgate', look: { ...L, frame: 'f', hair: '#a8a49c', hairStyle: 2, tunic: '#6a6458', trim: '#c8c0b0', trousers: '#4a463e', lashes: true, build: 1.2, age: 0.6 },
    schedule: [{ from: 6, to: 20, at: [BET.x, BET.z], y: Y, face: [BET.x, BET.z - 3], anim: 'idle' }], barks: ['Mind my chisels.', 'Every stone, and why.'] },
];

export const NORTHGATE_STONES: RegionContent = {
  id: 'northgateStones',
  npcs: NPCS,
  dialogue: { ng_wyn: wyn, ng_bet: bet },
  quests,
  things,
  hooks: () => {},
};
