import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { SALT_FLOOR, SALT_HULLS } from '../../world/morrow';

// A Saltpenny story, in the Keys (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in
// docs/NARRATIVE_STYLE.md), about the Leaning Mast herself: the tavern is a ship that ran up the beach in a gale forty
// years ago and settled on her side, with the bar at the low end (docs/LORE.md "Saltpenny Key").
//
// spMast, KING TIDE (Fergal Ruane, at the low end of the bar): the king tide comes Thursday, the highest of the year,
// and Fergal wants to dig the Mast off the sand and take her round the key once. Annie Coe says over her dead bar, but
// tells you to look in the hold: every seam freshly caulked, and a beam cut with ten years of nightly tallies. She was
// the Curlew, and Fergal was at her helm, drunk, the night she came up the beach. The Table took his ticket and never
// gave him a deck again. He wants to take her off the sand sober, once. ([Brave]) Dig her off with the whole Mast
// ('float': she floats an hour and settles back a little less on her side), pay Mara Coyle to let him take the
// Kittiwake out of the pier ('helm'), or tell him she's a tavern now ('no').

const MAST = 'spMast';
const H = SALT_HULLS, F = SALT_FLOOR;
const zc = (h: { z: number }) => h.z + 0.5;
const FERGAL = { x: H.mast.x + 10.5, z: zc(H.mast) - 2 }, BEAM = { x: H.mast.x + 13.5, z: zc(H.mast) - 1 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (marks: number) => (g: GameApi) => { g.addMarks(marks); g.setStage(MAST, 'done'); };

const fergal: DialogueTree = {
  start: (g) => {
    const s = at(g, MAST);
    if (!s) return 'f1';
    if (s === 'fergal') return 'c1';
    if (s === 'done') return 'after';
    return 'fW';
  },
  nodes: {
    f1: narr('An old man at the low end of the bar, where the floor tilts most, with a caulking iron in his belt and his hand flat on the planks.', { next: 'f2' }),
    f2: n('Fergal Ruane. The king tide comes Thursday. Highest water of the year. Highest in twenty, the old men say.', { next: 'f3' }),
    f3: n('Dig the sand out from under her bilge, and she’ll float. I’d take her round the key once. Once. Then put her back.', { next: 'f4' }),
    f4: n('Annie won’t hear it from me. She might from you.', {
      options: [{ text: 'I’ll ask Annie.', effect: (g) => g.setStage(MAST, 'annie') }, { text: 'Not now.' }],
    }),
    fW: n((g) => (at(g, MAST) === 'annie' ? 'Annie’s behind the bar. She’s always behind the bar.' : 'Down in the hold, is it? Go on, then. I know what you’ll find.')),
    c1: n('You’ve seen the beam. Ten years of nights. Well. She was the Curlew. I was her master, and I was drunk the night she came up the beach.', { next: 'c2' }),
    c2: n('Nobody died. The Table took my ticket anyway, and no captain in Saltpenny has given me a deck since. Forty years.', { next: 'c3' }),
    c3: n('I want to take her off this sand sober. Once. That’s all it is.', {
      options: [
        {
          text: 'Thursday, then. I’ll dig, and I’ll get the whole Mast digging.',
          need: { trait: { courage: [57, 100] } },
          moral: { id: 'spMast:float', a: 3, tr: { courage: 2, generosity: 1 }, npc: { sp_fergal: 25, annie_coe: 10 }, note: 'Dug the Leaning Mast off Saltpenny’s beach on the king tide so her disgraced old master could take her helm sober, once.' },
          effect: (g) => g.setFlag(MAST, 'float'), next: 'cf1',
        },
        {
          text: '[50 marks] Not the Mast. I’ll pay Mara Coyle to give you the Kittiwake’s helm out of the pier.',
          cond: (g) => g.marks >= 50,
          moral: { id: 'spMast:helm', tr: { generosity: 2 }, npc: { sp_fergal: 15, mara_coyle: 5 } },
          effect: (g) => { g.addMarks(-50); g.setFlag(MAST, 'helm'); }, next: 'ch1',
        },
        {
          text: 'She’s a tavern now, Fergal. Let her be one.',
          moral: { id: 'spMast:no', tr: { honesty: 1 }, npc: { sp_fergal: -10, annie_coe: 15 } },
          effect: (g) => g.setFlag(MAST, 'no'), next: 'cn1',
        },
      ],
    }),
    cf1: narr('Thursday night half of Saltpenny digs by lantern, Annie with them, swearing. At the top of the tide the Mast shudders, rights herself, and floats.', { next: 'cf2' }),
    cf2: narr('Fergal takes her round the key once with the bar full. When they ground her again she settles a little less on her side. Annie has to move the bar.', { effect: finish(80) }),
    ch1: narr('Mara Coyle takes your marks, looks Fergal up and down, and stands aside. He takes the Kittiwake off the middle pier and round the key without a word.', { next: 'ch2' }),
    ch2: narr('He brings her alongside so gently the fenders barely creak. “He’ll do,” Mara says, to nobody.', { effect: finish(60) }),
    cn1: n('No. No, she is. You’re right.', { next: 'cn2' }),
    cn2: narr('Fergal puts the caulking iron on the bar. Annie hangs it on a nail over his stool, and that’s where it stays.', { effect: finish(50) }),
    after: n((g) => {
      const f = g.flag(MAST);
      if (f === 'float') return 'Did you feel her lift? Forty years on the sand, and she lifted like she’d been waiting. I was sober. Every minute.';
      if (f === 'helm') return 'Mara offered me the helm again. Twice a month, out of the pier. I said I’d think about it. I’m thinking about it now.';
      return 'The iron’s on its nail. I don’t go down in the hold now. Annie gives me the stool at the high end. It’s warmer.';
    }),
  },
};

const annieNodes: Record<string, DNode> = {
  lm1: n('Float the Mast? Over my dead bar. Where would they drink? On the beach?', { next: 'lm2' }),
  lm2: n('But go down in the hold before you go back to him. He’s been down there every night for ten years with a caulking iron. I let him.', { effect: (g) => g.setStage(MAST, 'hold') }),
};

const quests: Record<string, QuestDef> = {
  [MAST]: {
    id: MAST, name: 'King Tide', region: 'saltpenny', depth: 'quest',
    notes: (g, s) => {
      if (s === 'annie') return 'Fergal Ruane wants to dig the Leaning Mast off the sand on Thursday’s king tide and take her round the key once. Ask Annie Coe.';
      if (s === 'hold') return 'Annie says no, but says to look in the Mast’s hold first. Fergal has been down there every night for ten years.';
      if (s === 'fergal') return 'Every seam in the Mast’s hold is freshly caulked, and a beam is cut with ten years of nightly tallies. Go back to Fergal.';
      const f = g.flag(MAST);
      return f === 'float' ? 'Half of Saltpenny dug the Leaning Mast off the sand on the king tide, and Fergal Ruane took her round the key once, sober.'
        : f === 'helm' ? 'You paid Mara Coyle to give Fergal the Kittiwake’s helm. He brought her alongside without a creak.'
        : 'You told Fergal the Mast is a tavern now. His caulking iron hangs over his stool.';
    },
    objectives: (_g, s) => (s === 'annie' ? [{ text: 'Ask Annie Coe', marker: 'annie_coe' }]
      : s === 'hold' ? [{ text: 'Look in the Mast’s hold', marker: 'spMastBeam' }]
      : s === 'fergal' ? [{ text: 'Go back to Fergal Ruane', marker: 'sp_fergal' }] : []),
    marks: (_g, s): Marks => (!s ? { sp_fergal: '!' } : s === 'annie' ? { annie_coe: '?' } : s === 'fergal' ? { sp_fergal: '?' } : {}),
    walk: { cast: ['sp_fergal', 'annie_coe'] },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'spMastBeam', x: BEAM.x, z: BEAM.z, y: F, label: 'Look at the hold', radius: 2.4, look: 'none',
    when: (g) => at(g, MAST) === 'hold',
    use: (g) => { g.setStage(MAST, 'fergal'); g.toast('Every seam freshly caulked, tight as a new boat. On the beam, ten years of tallies, one a night. Carved under them: CURLEW.'); } },
];

const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'sp_fergal', name: 'Fergal Ruane', title: 'Once master of the Curlew', look: { skin: '#c8946a', eyes: '#3a3a4a', hair: '#d8d4cc', hairStyle: 1, facial: 6, tunic: '#3a4a6a', trim: '#c8a860', trousers: '#2a2a3a', boots: '#2a2018', build: 0.9, age: 0.8 },
    schedule: [{ from: 0, to: 24, at: [FERGAL.x, FERGAL.z], y: F, face: [FERGAL.x - 3, FERGAL.z], anim: 'seated' }], barks: ['Thursday.', 'Highest in twenty years.'] },
];

export const SALTPENNY_MAST: RegionContent = {
  id: 'saltpennyMast',
  npcs: NPCS,
  dialogue: { sp_fergal: fergal },
  quests,
  things,
  hooks: (D) => {
    hook(D, 'annie_coe', (g) => (at(g, MAST) === 'annie' ? 'lm1' : undefined), annieNodes);
  },
};
