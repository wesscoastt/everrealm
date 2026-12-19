import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { QuestSpawn } from '../places_regional';
import { at, killed, type Marks } from './kit';
import type { RegionContent } from './types';
import { MORROW_OX } from '../../world/morrow';

// THE LATE SLEDGE, a side story on the Held (Morrow's thinnest regions first: docs/OWED.md).
//
// Every ten days Oswy Hale runs a sledge up from Northgate to the herders' folds: flour, lamp oil, and this month
// the cough syrup for Aud Garth's two youngest, who've been coughing since the first snow. He is two days late,
// and there was a storm.
//
// hdSledge (Aud Garth, at the folds north-east of Northgate):
//   'sledge'  follow the road up from the gate: the sledge over on its side in a drift, the runners snapped.
//   'barrow'  his tracks and a crate's drag mark go off the road to a barrow mound, dug open.
//   'oswy'    the barrow's dead are walking because he opened it. Put down the one at the mound; he gets up.
//   'torc'    he has a bronze torc in his coat, out of the barrow: he dug in for shelter and found it, and without his
//             sledge he has nothing to sell. He wants to keep it. Choose:
//               'back'  put it back in the barrow, where the old king's guard will stop looking for it;
//               'keep'  let him keep it and sell it in Northgate for a new sledge.
//   'aud'     bring the crates to Aud.
//
// Rewritten 2026-12-12 (side quest bar; the audit's Garth fold): Aud is Lew Garth's wife (The Last Fold), and once
// Oswy's been up, the Garths come down off the Held for good. The torc now costs something either way: kept, there
// are lights on the barrow at night and Oswy goes the long way round and is late again; put back, he has no sledge
// and carries it all on his back, and is never late.
//
// Regraded 2026-12-18: one discovery instead of three crates and three wights. The sledge is in the drift with
// its flour and oil still lashed on; the syrup crate has been dragged off to the barrow ('sledge'). The barrow has
// been dug open by hand, its stone moved, a green ring-mark in the dust where something was lifted off a dead man's
// neck, and the syrup inside wrapped in Oswy's own coat ('barrow'). Coming out, the one that walks there stands in the
// way ('oswy': a single wight, tag slWight). Oswy is in the lee, coatless; he dug for shelter, hit stone, and kept
// digging. Then the torc, as before.
//
// Northern names are short and old: Hale, Garth.

const Q = 'hdSledge';
const W = (x: number, z: number): [number, number] => [x + MORROW_OX, z];
const [AX, AZ] = W(598.5, -1462.5); // Aud, at the folds
const [SX, SZ] = W(556.5, -1430.5); // the sledge, on the road up from the gate
const [OX, OZ] = W(592.5, -1418.5); // Oswy, in the lee of the barrow mound
const BARROW = W(596.5, -1414.5);
/** Down by the barrow's mouth once you've been in: the one that walks there. */
const wights = (g: GameApi) => Math.min(1, killed(g, 'slWight'));

const audNodes: Record<string, DNode> = {
  sl1: { speaker: 'narrator', text: 'A broad woman in three coats at the fold gate, looking down the road toward Northgate with her hand over her eyes. Behind her, from one of the huts, a child is coughing.', next: 'sl2' },
  sl2: { text: 'You came up the road? Did you pass a sledge? Oswy Hale. Brown dog, red runners, a bell on the shaft you can hear a mile off.', next: 'sl3' },
  sl3: { text: 'He comes every ten days. This time he\'s bringing syrup for my two youngest. That\'s them you hear. He was due two days ago, and the storm came down the night before.', next: 'sl4' },
  sl4: {
    text: (g) => (at(g, 'hdFold') === 'done'
      ? 'Lew sold the cats. You were there, he says. When Oswy\'s been, we go down to Northgate for good. Will you walk down the road and look for him?'
      : 'I can\'t leave them, and Lew\'s at Northgate with the cats. Will you walk down the road and look? If he\'s in a drift, he\'ll need digging out.'),
    options: [
      { text: 'I\'ll go and look for him.', effect: (g) => g.setStage(Q, 'sledge') },
      { text: 'Not now.' },
    ],
  },
  slWait: { text: (g) => (at(g, Q) === 'sledge' ? 'Down the road toward the gate. Listen for the bell.' : at(g, Q) === 'barrow' ? 'You found the sledge and not him? Then he walked. Find which way.' : 'Is he all right? Is the syrup all right?') },
  slB1: { speaker: 'narrator', text: 'You set the crate of brown bottles down at Aud\'s feet. She has one open before you have straightened up, and is gone into the hut with a spoon.', next: 'slB2' },
  slB2: {
    text: (g) => (g.flag(Q) === 'keep'
      ? 'Oswy came up behind you an hour ago, walking, and said he\'s getting a new sledge in Northgate. A better one. He wouldn\'t say how he was paying for it. Here. Take this, from all of us at the folds.'
      : 'Oswy came up behind you an hour ago, walking, and sat by our fire and didn\'t say much. He said he left something where he found it. He said you made him. Here. Take this, from all of us at the folds.'),
    options: [{ text: 'Look after them.', effect: (g) => { g.addMarks(460); g.give('fold_cheese', 3); g.setStage(Q, 'done'); } }],
  },
  slAfter: {
    text: (g) => (g.flag(Q) === 'keep'
      ? 'They\'re sleeping through. There are lights on the barrow at night now, and Oswy goes the long way round it. He was late again. Lew\'s coming up for us on the tenth.'
      : 'They\'re sleeping through. Oswy carries it all up on his back now, no sledge, and he\'s never been late since. Lew\'s coming up for us on the tenth.'),
  },
};

const oswyNodes: Record<string, DNode> = {
  so1: { speaker: 'narrator', text: 'A man without a coat, crouched in the lee of the mound with a dog\'s lead round his fist and no dog on it. He sees the brown bottles under your arm and shuts his eyes.', next: 'so2' },
  so2: { text: 'The syrup. You went in for it. Then you\'ve seen.', next: 'so3' },
  so3: { text: 'The storm had the sledge over and the dog ran. I dug into the mound for shelter. That\'s true. Then my spade hit stone, and the stone moved.', next: 'so4' },
  so4: { text: 'I should have stopped. There was a man in there with bronze round his neck. The sledge is kindling. I thought, he doesn\'t need it.', next: 'so5' },
  so5: { speaker: 'narrator', text: 'He opens his shirt. The torc is round his own neck, old bronze, green at the ends, thick as a thumb.', next: 'so6' },
  so6: {
    text: 'Then they came up out of the ground and stood between me and the hole, and I couldn\'t get back to the syrup. Two nights. What would you do?',
    options: [
      { text: 'Give it to me. I\'ll put it back where you found it.', next: 'soBack' },
      { text: 'Keep it. You nearly died out here, and the dead have enough.', next: 'soKeep' },
    ],
  },
  soBack: {
    text: 'Back. Yes. All right. It was warm, you know, against my neck, the whole two nights. Here. On him, where it was. Then take Aud her syrup.',
    options: [{ text: 'I will.', effect: (g) => { g.setFlag(Q, 'back'); g.give('barrow_torc', 1); g.setStage(Q, 'torc'); } }],
  },
  soKeep: {
    text: 'You think so? Then I\'ll take it to Northgate and not say where it came from, and I\'ll buy a sledge with a better bell. Go on. Take the syrup up. I\'ll follow.',
    options: [{ text: 'Go carefully.', effect: (g) => { g.setFlag(Q, 'keep'); g.setStage(Q, 'aud'); } }],
  },
  soAfter: { text: (g) => (g.flag(Q) === 'keep' ? 'A new sledge. Red runners again. I go the long way round the barrow now. There\'s a light on it, nights.' : 'It\'s back where it was. No sledge, so I carry it. My back says it was a mistake. The rest of me sleeps.') },
};

const aud: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'sl1' : s === 'aud' ? 'slB1' : s === 'done' ? 'slAfter' : 'slWait'; },
  nodes: audNodes,
};
const oswy: DialogueTree = {
  start: (g) => (at(g, Q) === 'oswy' && wights(g) >= 1 ? 'so1' : 'soAfter'),
  nodes: oswyNodes,
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Late Sledge', region: 'held', depth: 'quest',
    notes: (g, s) => {
      if (s === 'sledge') return 'Oswy Hale\'s sledge brings flour, oil and the Garth children\'s cough syrup up from Northgate every ten days. He\'s two days late, after a storm. Aud Garth asked me to walk down the road and look.';
      if (s === 'barrow') return 'Oswy\'s sledge is over in a drift, the flour and oil still lashed on. The syrup crate is gone: a drag mark and one man\'s boot prints go off the road to a barrow mound.';
      if (s === 'oswy') return wights(g) >= 1 ? 'The barrow\'s dead are walking because Oswy Hale dug into it and took a torc off the man inside. I have the syrup. Oswy is in the lee of the mound.' : 'Oswy Hale dug into the barrow and took a torc off the man inside. I have the syrup, wrapped in his coat. Something is walking at the barrow\'s mouth.';
      if (s === 'torc') return 'Oswy dug into the barrow for shelter, hit stone, and kept digging, and took an old bronze torc off the man inside. I said I\'d put it back on him.';
      if (s === 'aud') return 'Oswy is on his feet and the syrup is whole. Aud Garth is waiting at the folds.';
      return g.flag(Q) === 'keep' ? 'Oswy kept the barrow\'s torc and bought a new sledge with it. There are lights on the barrow at night now, and he goes the long way round. The Garths come down off the Held for good on the tenth.' : 'The torc is back in the barrow, and Oswy carries the folds\' goods up on his back every ten days, never late. The Garths come down off the Held for good on the tenth.';
    },
    objectives: (g, s) => (s === 'sledge' ? [{ text: 'Find the sledge on the road down toward Northgate', marker: 'slSledge' }]
      : s === 'barrow' ? [{ text: 'Follow the tracks to the barrow mound', marker: 'slBarrow' }]
        : s === 'oswy' ? (wights(g) >= 1 ? [{ text: 'Find Oswy Hale', marker: 'hd_oswy' }] : [{ text: 'Put down what walks at the barrow\'s mouth', marker: `at:${BARROW[0]},${BARROW[1]}` }])
          : s === 'torc' ? [{ text: 'Put the torc back on the man in the barrow', marker: 'slTorc' }]
            : s === 'aud' ? [{ text: 'Take the syrup up to Aud Garth at the folds', marker: 'hd_aud' }] : []),
    marks: (_g, s): Marks => (!s ? { hd_aud: '!' } : s === 'oswy' ? { hd_oswy: '?' } : s === 'aud' ? { hd_aud: '?' } : {}),
    walk: { cast: ['hd_aud', 'hd_oswy'], from: { quests: { hdFold: 'done' } } },
  },
};

const spawns: QuestSpawn[] = [
  { land: 'morrow', tag: 'slWight', type: 'barrowwight', at: [W(599.5, -1417.5)], when: (g) => at(g, Q) === 'oswy' },
];

const NPCS: NpcDef[] = [
  { id: 'hd_aud', name: 'Aud Garth', title: 'Of the folds', land: 'morrow',
    look: { frame: 'f', skin: '#e0b898', hair: '#8a6a4a', hairStyle: 2, eyes: '#4a5a6a', tunic: '#5a4a3a', trim: '#a8a8a0', trousers: '#3a3430', boots: '#2a2018', cape: '#6a5a48', hat: 'hood', hatColor: '#6a5a48', lashes: true, build: 1.15, age: 0.5 },
    schedule: [{ from: 0, to: 24, at: [AX, AZ], face: [AX - 4, AZ + 6], anim: 'idle' }], barks: ['Listen for a bell.', 'Hush, now. Hush.'] },
  { id: 'hd_oswy', name: 'Oswy Hale', title: 'Sledge-runner', land: 'morrow', when: (g) => at(g, Q) === 'oswy' || at(g, Q) === 'torc',
    look: { skin: '#d8b090', hair: '#5a4a3a', hairStyle: 3, beard: true, eyes: '#4a4a3a', tunic: '#4a3a2e', trim: '#c8c0b0', trousers: '#3a3430', boots: '#2a2018', cape: '#8a8a88', hat: 'cap', hatColor: '#3a2e24', build: 1.05, age: 0.6 },
    schedule: [{ from: 0, to: 24, at: [OX, OZ], face: [OX - 4, OZ - 4], anim: 'idle' }], barks: ['They walk round and round.', 'The dog ran. Good dog.'] },
];

const ITEMS: ItemDef[] = [
  { id: 'barrow_torc', name: 'Bronze torc', kind: 'material', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'ring', a: '#8a7a3a', b: '#4a8a6a' },
    desc: 'Old bronze, thick as a thumb, green at the ends. It is warmer than it ought to be.', stats: 'It belongs round the neck of the man in the barrow.' },
  { id: 'fold_cheese', name: 'Fold cheese', kind: 'food', rarity: 'common', stack: true, value: 14, icon: { shape: 'bread', a: '#e8d8a8', b: '#a88a4a' }, heal: 40,
    desc: 'Hard ewe\'s cheese from the herders\' folds on the Held, aged in the cold. It keeps all winter and tastes of it.' },
];

export const LATE_SLEDGE_CONTENT: RegionContent = {
  id: 'lateSledge', quests, items: ITEMS, npcs: NPCS, spawns,
  dialogue: { hd_aud: aud, hd_oswy: oswy },
  things: [
    {
      land: 'morrow' as const, id: 'slSledge', x: SX, z: SZ, label: 'Look at the sledge', radius: 2.8,
      when: (g: GameApi) => at(g, Q) === 'sledge',
      use: (g: GameApi) => { g.setStage(Q, 'barrow'); g.toast('A sledge on its side in a drift, red runners snapped, the bell half buried. The flour and oil are still lashed on. The small crate is gone: a drag mark and one man\'s boot prints lead off the road to a long low mound to the north-east.'); },
    },
    {
      land: 'morrow' as const, id: 'slBarrow', x: BARROW[0], z: BARROW[1], label: 'Look into the hole in the mound', radius: 2.8,
      when: (g: GameApi) => at(g, Q) === 'barrow',
      use: (g: GameApi) => { g.setStage(Q, 'oswy'); g.toast('Not a hollow scraped for shelter: a passage, dug by hand into the mound\'s side, deeper than any storm needs. At its end a slab has been levered aside. A man\'s bones lie on a stone bed, and round the neck bones, in the dust, a ring of green where something round lay a long time.'); g.toast('The syrup crate is just inside, wrapped in a man\'s coat. As you drag it out, the snow at the mouth of the passage begins to move.'); },
    },
    {
      land: 'morrow' as const, id: 'slTorc', x: BARROW[0], z: BARROW[1], label: 'Put the torc back on him', radius: 2.6,
      when: (g: GameApi) => at(g, Q) === 'torc',
      use: (g: GameApi) => { g.take('barrow_torc', 1); g.toast('You crawl back down Oswy\'s passage and lay the torc round the dead man\'s neck, on the green ring it left, and push the stone back as far as it will go. The snow round the barrow is very quiet.'); g.setStage(Q, 'aud'); },
    },
  ],
};
