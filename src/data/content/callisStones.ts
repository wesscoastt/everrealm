import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import { CALLIS_FLOOR, CALLIS_SPOTS } from '../../world/morrow';

// A Callis story (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in docs/NARRATIVE_STYLE.md), at the
// one landmark of Callis no story had used (data/monuments.ts, first): the First Stones, white on black, where the white
// block has risen off the black by a knife blade and you can see daylight through the joint.
//
// clStones, THROUGH THE JOINT (Quirze Dalmau, mason): the Assembly sent him to point the joint, because the daylight
// frightens people. He found it stuffed with folded notes, posted through the gap for weeks, and pulled them out. He
// can't mortar them back, can't burn them, can't read them. You read them: Callis writing to its own first stones. Let
// it hold till my daughter's wedding. I sold my mother's house for the Works. And one: Quirze won't leave, because the
// Dalmaus have always mended this city. I'm frightened for the baby. If the stones hold, I'll stay. Cinta, his wife,
// asks you not to tell him. Mortar them all back in unread ('seal'), tell him ('tell'), or ([Kind]) mortar the rest,
// leave the joint a finger open for Callis to keep writing, and send him home to ask ('slot').

const STONES = 'clStones';
const P = CALLIS_SPOTS.plaza, M = CALLIS_SPOTS.market, F = CALLIS_FLOOR;
const QUIRZE = { x: P.x - 8.5, z: P.z + 6.5 }, CINTA = { x: M.x - 12.5, z: M.z + 6.5 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (marks: number) => (g: GameApi) => { g.addMarks(marks); g.setStage(STONES, 'done'); };

const quirze: DialogueTree = {
  start: (g) => {
    const s = at(g, STONES);
    if (!s) return 'q1';
    if (s === 'notes') return 'r1';
    if (s === 'choose') return 'c1';
    if (s === 'done') return 'after';
    return 'qW';
  },
  nodes: {
    q1: narr('A stocky mason sitting on his toolbag with a bucket of mortar going stiff beside him and a bundle of folded paper in his apron.', { next: 'q2' }),
    q2: n('Quirze Dalmau. The Assembly sent me to point the joint in the First Stones. People don’t like seeing daylight under the white.', { next: 'q3' }),
    q3: n('It was stuffed with these. Folded small and pushed through the gap. Weeks of them. I can’t mortar them back. I can’t burn them.', { next: 'q4' }),
    q4: n('And I can’t read them. They’re not mine. You’re not from Callis. Would you?', {
      options: [{ text: 'I’ll read them.', effect: (g) => g.setStage(STONES, 'notes'), next: 'r1' }, { text: 'Not now.' }],
    }),
    r1: narr('He puts the bundle in your hands. You unfold them one at a time.', { next: 'r2' }),
    r2: narr('LET IT HOLD TILL MY DAUGHTER’S WEDDING. Another: I SOLD MY MOTHER’S HOUSE FOR THE WORKS. SHE NEVER KNEW. FORGIVE ME.', { next: 'r3' }),
    r3: narr('A child’s: DEAR JOAN FERRER, PLEASE TELL THE WHITE TO STOP. And then one in a careful hand, folded smaller than the rest.', { next: 'r4' }),
    r4: narr('QUIRZE WON’T LEAVE. THE DALMAUS HAVE ALWAYS MENDED THIS CITY. I’M FRIGHTENED FOR THE BABY. IF THE STONES HOLD, I’LL STAY. C.', { next: 'r5' }),
    r5: n('Well? What are they?', {
      options: [{ text: 'Letters to the stones. Give me a while with them.', effect: (g) => g.setStage(STONES, 'cinta') }],
    }),
    qW: n('The mortar’s going off in the bucket. Take your time. It’ll keep. I won’t.'),
    c1: n('You’re back. You look like you’ve read something you wish you hadn’t. What do I do with them?', {
      options: [
        {
          text: 'Mortar them back in. All of them. Unread. They were posted to the stones, not to you.',
          moral: { id: 'clStones:seal', tr: { loyalty: 1, honesty: 1 }, npc: { cl_quirze: 5, cl_cinta: 15 } },
          effect: (g) => g.setFlag(STONES, 'seal'), next: 'cs1',
        },
        {
          text: 'One of them is Cinta’s. You should read it.',
          moral: { id: 'clStones:tell', tr: { honesty: 2 }, npc: { cl_quirze: 10, cl_cinta: -15 } },
          effect: (g) => g.setFlag(STONES, 'tell'), next: 'ct1',
        },
        {
          text: 'Mortar the rest, leave the joint a finger open for Callis, and go home and ask Cinta what frightens her.',
          need: { trait: { compassion: [57, 100] } },
          moral: { id: 'clStones:slot', a: 3, tr: { compassion: 2, loyalty: 1 }, npc: { cl_quirze: 20, cl_cinta: 20 }, note: 'Had the joint in Callis’s First Stones left open for the city’s letters, and sent the mason home to ask his wife what frightened her.' },
          effect: (g) => g.setFlag(STONES, 'slot'), next: 'cl1',
        },
      ],
    }),
    cs1: narr('Quirze pushes every note back through the joint with a trowel, Cinta’s among them, and points it smooth. The daylight is gone.', { next: 'cs2' }),
    cs2: narr('That evening Cinta walks past the First Stones, stops, and puts her hand flat on the new mortar for a moment before going on.', { effect: finish(60) }),
    ct1: narr('You give him the small one. He reads it twice. He folds it, and puts it in his shirt, not his apron.', { next: 'ct2' }),
    ct2: narr('The bucket of mortar sets solid while he sits there. In the morning there’s a new mason at the First Stones. Quirze has gone home.', { effect: finish(60) }),
    cl1: narr('Quirze points the joint and leaves a slot a finger wide along the top. By evening there are two new notes in it.', { next: 'cl2' }),
    cl2: narr('He goes home with mortar on his knees. You don’t hear what’s said. In the morning he and Cinta walk to the market together.', { effect: finish(80) }),
    after: n((g) => {
      const f = g.flag(STONES);
      if (f === 'seal') return 'Pointed it smooth. Best joint I ever made. Somebody’s already scratched a crack in the mortar, to post through. I left it.';
      if (f === 'tell') return 'We’re going to the Counties in the spring. After the baby. The Dalmaus mended this city long enough.';
      return 'The slot fills every week. I empty it into the joint and point over. Callis writes, the stones keep it. And I ask at home now.';
    }),
  },
};

const cinta: DialogueTree = {
  start: (g) => (at(g, STONES) === 'cinta' ? 'k1' : at(g, STONES) === 'done' ? 'after' : 'k0'),
  nodes: {
    k0: n('Cinta Dalmau. If you want my husband, he’s at the plaza with a bucket.'),
    k1: narr('A young woman at a fruit stall, one hand on the small of her back. She sees the folded paper in your hand and goes still.', { next: 'k2' }),
    k2: n('That’s mine. I know my own fold. He sent you. Did he read it?', { next: 'k3' }),
    k3: n('Don’t tell him. Please. He’d stay for the Dalmaus or go for me, and either way he’d hate it. I wrote it to the stones, not to him.', { effect: (g) => g.setStage(STONES, 'choose') }),
    after: n((g) => {
      const f = g.flag(STONES);
      if (f === 'seal') return 'It’s in the stones. They’re holding. I’m staying. Ask me again when the baby comes.';
      if (f === 'tell') return 'He read it. He said, why didn’t you tell me. I said, I just did.';
      return 'He came home and asked. He’s never asked me anything in his life without a plan in his hand. We talked till two.';
    }),
  },
};

const quests: Record<string, QuestDef> = {
  [STONES]: {
    id: STONES, name: 'Through the Joint', region: 'callis', depth: 'quest',
    notes: (g, s) => {
      if (s === 'notes') return 'Quirze Dalmau, sent to point the joint in Callis’s First Stones, found it stuffed with folded notes. He wants you to read them.';
      if (s === 'cinta') return 'Callis has been writing to its own first stones. One note is from Quirze’s wife Cinta: she’s frightened for the baby, and he won’t leave. Find her at the market.';
      if (s === 'choose') return 'Cinta begs you not to tell Quirze. Go back to him at the plaza.';
      const f = g.flag(STONES);
      return f === 'seal' ? 'Quirze mortared every note back into the First Stones, unread.'
        : f === 'tell' ? 'You gave Quirze his wife’s note. They’ll go to the Counties after the baby.'
        : 'The joint in the First Stones has a slot a finger wide for Callis’s letters, and Quirze went home and asked.';
    },
    objectives: (_g, s) => (s === 'notes' ? [{ text: 'Read the notes with Quirze Dalmau', marker: 'cl_quirze' }]
      : s === 'cinta' ? [{ text: 'Find Cinta Dalmau at the market', marker: 'cl_cinta' }]
      : s === 'choose' ? [{ text: 'Go back to Quirze Dalmau', marker: 'cl_quirze' }] : []),
    marks: (_g, s): Marks => (!s ? { cl_quirze: '!' } : s === 'notes' || s === 'choose' ? { cl_quirze: '?' } : s === 'cinta' ? { cl_cinta: '?' } : {}),
    walk: { cast: ['cl_quirze', 'cl_cinta'] },
  },
};

const L = { skin: '#c8946a', eyes: '#3a2a1e', boots: '#2a2018' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'cl_quirze', name: 'Quirze Dalmau', title: 'Mason, Callis', look: { ...L, hair: '#2a1e16', hairStyle: 1, facial: 3, tunic: '#a8a090', trim: '#5a4a3a', trousers: '#4a4a4a', apron: true, build: 1.25, age: 0.35 },
    schedule: [{ from: 7, to: 20, at: [QUIRZE.x, QUIRZE.z], y: F, face: [QUIRZE.x + 3, QUIRZE.z], anim: 'seated' }], barks: ['The white lifts.', 'Mortar’s going off.'] },
  { land: 'morrow', id: 'cl_cinta', name: 'Cinta Dalmau', title: 'Fruit stall, Callis', look: { ...L, frame: 'f', hair: '#3a2a1e', hairStyle: 2, tunic: '#d8a848', trim: '#6a3a2a', trousers: '#4a3a2a', lashes: true, build: 1.05, age: 0.3 },
    schedule: [{ from: 7, to: 19, at: [CINTA.x, CINTA.z], y: F, face: [CINTA.x + 3, CINTA.z], anim: 'idle' }], barks: ['Oranges.', 'Figs, today.'] },
];

export const CALLIS_STONES: RegionContent = {
  id: 'callisStones',
  npcs: NPCS,
  dialogue: { cl_quirze: quirze, cl_cinta: cinta },
  quests,
  things: [],
  hooks: () => {},
};
