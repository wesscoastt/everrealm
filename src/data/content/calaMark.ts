import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { TOWNS } from '../../world/morrow';

// A Cala Roja story, on the Bright Coast (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in
// docs/NARRATIVE_STYLE.md).
//
// crMark, THE MARK (Xisco Pons, who fishes the Oak Bank): Cala's boats find their best ground by lining up two marks
// from the sea, the white house on the point against the peak of La Roja. Somebody has painted the house blue, and
// now nobody can find the bank. The house is Coloma Garau's. She won't say why. On the boat tiles at the head of the
// quay (data/monuments.ts, crtiles), the Garaus' boat, the Estel, has a black corner. Her father went out on the bank
// in a north wind because the mark said fish, and every boy in Cala goes where that house points. At her door: paint it
// white for the bank ('white'), leave it blue ('blue'), or ([Kind]) paint it white with a red shutter on the seaward
// side, which Coloma shuts whenever the wind is in the north: no fishing on the bank today ('shutter').

const Q = 'crMark';
const T = TOWNS.cala;
const XISCO = { x: T.x + 1.5, z: T.z + 9.5 }, COLOMA = { x: T.x + 6.5, z: T.z + 15.5 }, TILE = { x: T.x - 2.7, z: T.z - 9.5 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (flag: string, marks: number) => (g: GameApi) => { g.setFlag(Q, flag); g.addMarks(marks); g.setStage(Q, 'done'); };

const xisco: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return 'x1';
    if (s === 'done') return 'after';
    return 'xW';
  },
  nodes: {
    x1: narr('A square, sun-dark man mending a lobster pot on the quay with his feet in a coil of rope. He looks up at the point every few stitches, and scowls.', { next: 'x2' }),
    x2: n('Xisco Pons. You fish the Oak Bank by two marks. The white house on the point, set under the peak of La Roja. When they line up, drop your lines.', { next: 'x3' }),
    x3: n('A month ago somebody painted the house blue. Blue on a blue sea. Three boats out yesterday, and not one found the bank.', { next: 'x4' }),
    x4: n('It’s Coloma Garau’s house. She won’t talk to me. Maybe she’ll talk to somebody who isn’t from here.', {
      options: [{ text: 'I’ll talk to her.', effect: (g) => g.setStage(Q, 'coloma') }, { text: 'Not now.' }],
    }),
    xW: n('Coloma. Up the lane from the market, the door with the lemon tree. Ask her to paint it white. That’s all.'),
    after: n((g) => {
      const f = g.flag(Q);
      if (f === 'white') return 'White as a tooth. We found the bank first morning. She sold up and went to Callis. Nobody asked her to.';
      if (f === 'blue') return 'Still blue. We fish the old way now, by the market roof and the cove. Takes twice as long. We grumble. We go.';
      return 'Shutter’s shut this morning. Wind’s in the north. Nobody’s going out to the bank today, and nobody’s arguing.';
    }),
  },
};

const coloma: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'coloma') return 'c1';
    if (s === 'tile') return 'cW';
    if (s === 'choose') return 'k1';
    if (s === 'done') return 'after';
    return 'c0';
  },
  nodes: {
    c0: n('Coloma Garau. If you’re selling something, I have it.'),
    c1: narr('A woman of forty on a step under a lemon tree, with blue paint still in the cracks of her knuckles.', { next: 'c2' }),
    c2: n('Xisco sent you. It’s my house, and I’ll paint it what colour I like. If he wants to know why, tell him to read the tiles.', { effect: (g) => g.setStage(Q, 'tile') }),
    cW: n('The tiles. At the head of the quay. Look for the Estel.'),
    k1: narr('You tell her you found the Estel. She looks at the lemon tree for a while.', { next: 'k2' }),
    k2: n('My father took her out to the Oak Bank in a north wind, nine years ago. In a north wind the bank’s a reef. The mark said fish.', { next: 'k3' }),
    k3: n('Every boy in Cala goes where that house points. I’m not having my house point another one onto the rocks. So. Blue.', {
      options: [
        {
          text: 'The bank feeds half of Cala. Paint it white.',
          moral: { id: 'crMark:white', tr: { loyalty: 1, honesty: 1 }, npc: { cr_xisco: 20, cr_coloma: -25 } },
          next: 'w1',
        },
        {
          text: 'It’s your house. It stays blue.',
          moral: { id: 'crMark:blue', tr: { compassion: 1, loyalty: 1 }, npc: { cr_xisco: -15, cr_coloma: 20 } },
          next: 'b1',
        },
        {
          text: 'Paint it white, with a red shutter on the sea side. Shut it when the wind’s in the north. Then your house says when not to go.',
          need: { trait: { compassion: [57, 100] } },
          moral: { id: 'crMark:shutter', a: 3, tr: { compassion: 2, generosity: 1 }, npc: { cr_xisco: 20, cr_coloma: 25 }, note: 'Had Coloma Garau’s house on the point painted white again for the Oak Bank, with a red shutter she shuts whenever the wind is in the north.' },
          next: 's1',
        },
      ],
    }),
    w1: n('Then you can tell Xisco he can paint it himself. I won’t be here to watch.', { next: 'w2' }),
    w2: narr('By the end of the week the house on the point is white. By the end of the month Coloma’s lemon tree is in a pot on the Callis packet.', { effect: finish('white', 50) }),
    b1: narr('Coloma nods once and goes in. Xisco hears it from you on the quay and spits in the basin, and then goes back to his pot.', { next: 'b2' }),
    b2: n('Fine. We’ll fish by the market roof and the cove. My grandfather did. It’s further. It’s not a reef.', { effect: finish('blue', 40) }),
    s1: narr('Coloma looks at you for a long moment, then gets up and goes in and comes out with a brush and a pot of red.', { next: 's2' }),
    s2: narr('It takes two days, and Xisco does the high part. Now, when the wind goes north, a red square shows on the white house.', { effect: finish('shutter', 70) }),
    after: n((g) => {
      const f = g.flag(Q);
      if (f === 'white') return 'I’m going. Tell Xisco I hope the bank is kind to him. I mean it, more or less.';
      if (f === 'blue') return 'Blue. Like the Estel was. He painted her that colour himself.';
      return 'North wind today. I shut it at first light. Three boats stayed in. I watched them not go.';
    }),
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Mark', region: 'bright', depth: 'quest',
    notes: (g, s) => {
      if (s === 'coloma') return 'Cala’s boats find the Oak Bank by lining up the white house on the point with La Roja. Someone has painted the house blue. It’s Coloma Garau’s. Talk to her.';
      if (s === 'tile') return 'Coloma says to read the boat tiles at the head of the quay. Look for the Estel.';
      if (s === 'choose') return 'The Garaus’ boat, the Estel, has a black corner on her tile. Go back to Coloma.';
      const f = g.flag(Q);
      return f === 'white' ? 'The house on the point is white again. Coloma Garau sold up and left for Callis.'
        : f === 'blue' ? 'The house stays blue. Cala fishes by the market roof and the cove now.'
        : 'The house on the point is white, with a red shutter Coloma shuts whenever the wind is in the north.';
    },
    objectives: (_g, s) => (s === 'coloma' || s === 'choose' ? [{ text: s === 'choose' ? 'Go back to Coloma Garau' : 'Talk to Coloma Garau', marker: 'cr_coloma' }]
      : s === 'tile' ? [{ text: 'Find the Estel on the boat tiles', marker: 'crMarkTile' }] : []),
    marks: (_g, s): Marks => (!s ? { cr_xisco: '!' } : s === 'coloma' || s === 'choose' ? { cr_coloma: '?' } : {}),
    walk: { cast: ['cr_xisco', 'cr_coloma'] },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'crMarkTile', x: TILE.x, z: TILE.z, label: 'Find the Estel', radius: 2.4, look: 'none',
    when: (g) => at(g, Q) === 'tile',
    use: (g) => { g.setStage(Q, 'choose'); g.toast('ESTEL, blue and white, the Garaus’ colours. One corner of the tile is painted black.'); } },
];

const L = { skin: '#c8946a', eyes: '#2a1e16', boots: '#2a2018' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'cr_xisco', name: 'Xisco Pons', title: 'Fisherman, Cala Roja', look: { ...L, hair: '#1a1410', hairStyle: 1, facial: 2, tunic: '#e8e2d4', trim: '#2f4a7a', trousers: '#3a3a4a', build: 1.15, age: 0.5 },
    schedule: [{ from: 6, to: 20, at: [XISCO.x, XISCO.z], face: [XISCO.x + 3, XISCO.z], anim: 'seated' }], barks: ['Blue on a blue sea.', 'Two marks.'] },
  { land: 'morrow', id: 'cr_coloma', name: 'Coloma Garau', title: 'The house on the point, Cala Roja', look: { ...L, frame: 'f', hair: '#2a1e16', hairStyle: 4, tunic: '#2f4a7a', trim: '#e8e2d4', trousers: '#2a2a3a', lashes: true, build: 0.95, age: 0.4 },
    schedule: [{ from: 7, to: 21, at: [COLOMA.x, COLOMA.z], face: [COLOMA.x - 3, COLOMA.z], anim: 'seated' }], barks: ['My house.', 'Read the tiles.'] },
];

export const CALA_MARK: RegionContent = {
  id: 'calaMark',
  npcs: NPCS,
  dialogue: { cr_xisco: xisco, cr_coloma: coloma },
  quests,
  things,
  hooks: () => {},
};
