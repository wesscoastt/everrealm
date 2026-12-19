import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { CALLIS_FLOOR, CALLIS_SPOTS } from '../../world/morrow';

// A Callis story (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in docs/NARRATIVE_STYLE.md), at the
// Hall of the Two Stones (world/sites.ts: the Hall on its rise, the door in its south wall). Before the Assembly's
// Hospital, a child nobody could keep was left at the Hall's door at night, and the Hall wrote it in the book of the
// door and named it Call, after the river.
//
// clDoor, THE BOOK OF THE DOOR (Tomàs Call, eighteen, outside the Hall): a woman in the Market, Elvira Bofill, says
// she's his mother. She left a boy at the Hall's door on a night in March eighteen years ago, with half a tin medal
// stamped with a ship stitched to his wrap. Tomàs has no medal. She brings him bread on Fridays. He's afraid to look
// in the book; Isidre won't show him. The book: that night two boys at the door. Andreu Call, half a tin medal, a
// ship; died of the cough the next February, buried in the Hall's ground with his medal. Tomàs Call, nothing with him.
// Tell Elvira yourself ('told'), tell Tomàs the book doesn't say ('quiet'), or ([Honest]) tell Tomàs everything and
// let him go to her himself and ask her anyway ('asked').

const Q = 'clDoor';
const T = CALLIS_SPOTS.temple, Y = CALLIS_FLOOR + T.rise;
const TOMAS = { x: T.x + 4.5, z: T.z + 12.5 }, BOOK = { x: T.x + 6.5, z: T.z - 9.5 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (flag: string, marks: number) => (g: GameApi) => { g.setFlag(Q, flag); g.addMarks(marks); g.setStage(Q, 'done'); };

const tomas: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return 't1';
    if (s === 'book') return 'tW';
    if (s === 'tell') return 'c1';
    return 'after';
  },
  nodes: {
    t1: narr('A lanky young man with a net-hauler’s hands, sitting on the Hall’s terrace with his back to the door, as if he’s guarding it.', { next: 't2' }),
    t2: n('Tomàs Call. Every child left at this door got called Call, after the river. There’s a lot of us. I’m the only one from my winter still in Callis.', { next: 't3' }),
    t3: n('A woman in the Market says she’s my mother. Elvira Bofill. She left a boy here in March, eighteen years ago, with half a tin medal stitched to his wrap.', { next: 't4' }),
    t4: n('I’ve no medal. She says the Hall must have lost it. She brings me bread on Fridays. She cries every time.', { next: 't5' }),
    t5: n('The Hall keeps a book of the door. Isidre won’t show me. And I’m afraid to look. Will you?', {
      options: [{ text: 'I’ll look.', effect: (g) => g.setStage(Q, 'book') }, { text: 'Not now.' }],
    }),
    tW: n('The book of the door. Inside, behind the stones. March, eighteen years back.'),
    c1: narr('Tomàs stands up when he sees your face, and then sits down again.', { next: 'c2' }),
    c2: n('Say it, then. Whatever it says.', {
      options: [
        {
          text: 'Two boys that night. Hers had the medal. He died the next winter. I’ll tell her myself.',
          moral: { id: 'clDoor:told', tr: { honesty: 2 }, npc: { cl_tomas: -10, cl_elvira: -5 } },
          next: 'o1',
        },
        {
          text: 'The book doesn’t say which boy was whose. Leave it there.',
          moral: { id: 'clDoor:quiet', tr: { compassion: 1, deception: 2 }, npc: { cl_tomas: 15 } },
          next: 'q1',
        },
        {
          text: 'Two boys that night. Hers had the medal, and he died. You were the other. Go and tell her, and ask her anyway.',
          need: { trait: { honesty: [57, 100] } },
          moral: { id: 'clDoor:asked', a: 3, tr: { honesty: 2, courage: 1 }, npc: { cl_tomas: 25, cl_elvira: 20 }, note: 'Told a foundling of the Hall of the Two Stones the woman who claimed him wasn’t his mother, and sent him to ask her to keep him anyway.' },
          next: 'a1',
        },
      ],
    }),
    o1: n('Right. Right. Thank you. I’d rather have known.', { next: 'o2' }),
    o2: narr('You find Elvira Bofill at her bread stall and tell her about Andreu Call. She asks where he’s buried. On Friday no bread comes to the Hall.', { effect: finish('told', 50) }),
    q1: narr('Tomàs looks at you a long while. Then he nods, as if he’s decided not to have heard the answer he saw in your face.', { next: 'q2' }),
    q2: n('Friday, then. She brings the bread on Friday.', { effect: finish('quiet', 40) }),
    a1: narr('Tomàs walks down to the Market. You follow at a distance. He stands at Elvira’s stall, and talks, and doesn’t stop until he’s said it all.', { next: 'a2' }),
    a2: narr('Elvira puts a loaf in his hands. Then she comes round the stall and holds on to him, loaf and all.', { effect: finish('asked', 70) }),
    after: n((g) => {
      const f = g.flag(Q);
      if (f === 'told') return 'She nods to me on the quay. Just nods. She puts flowers on him in the Hall’s ground on Sundays. I go when she’s gone.';
      if (f === 'quiet') return 'Friday bread. She says I’ve his father’s ears. I don’t ask whose. Thank you. I think.';
      return 'She says she buried one son already. She wasn’t doing it twice. Fridays I take her the bread, now. She taught me the oven.';
    }),
  },
};

const elvira: DialogueTree = {
  start: () => 'e1',
  nodes: {
    e1: n((g) => {
      const f = g.flag(Q);
      if (at(g, Q) !== 'done') return 'Bread, fresh at six. The round ones are better. Have you seen a tall lad with a net-hauler’s hands, about the Hall?';
      if (f === 'told') return 'Andreu. I gave him a name and never used it. Bread, if you want it. Don’t be kind about it.';
      if (f === 'quiet') return 'My Tomàs. He’s his father’s ears. Bread for you? Take two. You’re a friend of his.';
      return 'Two sons. One under the Hall and one who can’t knead to save his life. Take a loaf. Take two.';
    }),
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Book of the Door', region: 'callis', depth: 'quest',
    notes: (g, s) => {
      if (s === 'book') return 'Elvira Bofill says Tomàs Call, a foundling of the Hall of the Two Stones, is the boy she left at its door eighteen years ago with half a tin medal. Read the Hall’s book of the door.';
      if (s === 'tell') return 'That night, two boys at the door. Andreu Call, with half a tin medal, died the next winter. Tomàs Call came with nothing. Go back to Tomàs.';
      const f = g.flag(Q);
      return f === 'told' ? 'You told Elvira Bofill her son died eighteen winters ago. Tomàs Call isn’t hers.'
        : f === 'quiet' ? 'You told Tomàs Call the book doesn’t say. Elvira still brings him bread on Fridays.'
        : 'Tomàs Call told Elvira Bofill the truth himself, and asked her to keep him. She did.';
    },
    objectives: (_g, s) => (s === 'book' ? [{ text: 'Read the Hall’s book of the door', marker: 'clDoorBook' }]
      : s === 'tell' ? [{ text: 'Go back to Tomàs Call', marker: 'cl_tomas' }] : []),
    marks: (_g, s): Marks => (!s ? { cl_tomas: '!' } : s === 'tell' ? { cl_tomas: '?' } : {}),
    walk: { cast: ['cl_tomas', 'cl_elvira'] },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'clDoorBook', x: BOOK.x, z: BOOK.z, y: Y, label: 'Read the book of the door', radius: 2.2, look: 'none',
    when: (g) => at(g, Q) === 'book',
    use: (g) => { g.setStage(Q, 'tell'); g.toast('March. Two boys at the door. Andreu Call: half a tin medal, a ship. Died of the cough, February, buried with his medal. Tomàs Call: nothing with him.'); } },
];

const L = { skin: '#d8a878', eyes: '#3a2a1e', boots: '#1a1410' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'cl_tomas', name: 'Tomàs Call', title: 'Net-hauler, a child of the door', look: { ...L, hair: '#2a1e14', hairStyle: 4, tunic: '#4a5a6a', trim: '#c8b890', trousers: '#3a3a3a', build: 1.05, age: 0.2 },
    schedule: [{ from: 7, to: 20, at: [TOMAS.x, TOMAS.z], y: Y, face: [TOMAS.x - 2, TOMAS.z + 4], anim: 'idle' }], barks: ['Every one of us got called Call.', 'Fridays, she brings bread.'] },
  { land: 'morrow', id: 'cl_elvira', name: 'Elvira Bofill', title: 'Bread, the Market', look: { ...L, frame: 'f', hair: '#6a6660', hairStyle: 2, tunic: '#8a5a3a', trim: '#e8dcc0', trousers: '#4a3a30', apron: true, lashes: true, build: 1.0, age: 0.6 },
    schedule: [{ from: 6, to: 18, at: [CALLIS_SPOTS.market.x - 9.5, CALLIS_SPOTS.market.z + 7.5], y: CALLIS_FLOOR, face: [CALLIS_SPOTS.market.x - 6, CALLIS_SPOTS.market.z + 7.5], anim: 'idle' }], barks: ['Bread, fresh at six.', 'The round ones are better.'] },
];

export const CALLIS_DOOR: RegionContent = {
  id: 'callisDoor',
  npcs: NPCS,
  dialogue: { cl_tomas: tomas, cl_elvira: elvira },
  quests,
  things,
  hooks: () => {},
};
