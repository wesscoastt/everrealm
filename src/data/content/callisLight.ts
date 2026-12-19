import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { CALLIS, CALLIS_FLOOR, CALLIS_QUAY_X } from '../../world/morrow';

// A Callis story (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in docs/NARRATIVE_STYLE.md), at the
// light on the end of the northern breakwater (world/sites.ts buildCallis: a white tower, LX = QX + 50, LZ = cz - 160).
//
// clLight, THE DARK HOUR (Glòria Mir, who runs the north pier): three nights running the harbour light has gone dark
// for an hour at midnight, and a boat nearly took the breakwater. The keeper, Agustí Pla, says the wick guttered. In a
// basket at the foot of the tower, dead seabirds, shearwaters, still warm. His log: every autumn for sixty years, three
// nights, SHEARWATERS. SHADED TWELVE TO ONE, first in his father's hand, then his. The young birds leave their burrows
// on the cliffs at night and fly at the light until they break on it. Keep the light lit ('lit'), keep shading it and
// post the dark hour so the boats come in before midnight ('shade'), or ([Kind]) fetch the old red harbour glass from
// the store and burn it red for that hour: the boats can still see it, and the birds don't come ('red').

const LIGHT = 'clLight';
const LX = CALLIS_QUAY_X + 50, LZ = CALLIS.z - 160, F = CALLIS_FLOOR;
const AGUSTI = { x: LX - 6.5, z: LZ + 0.5 }, BASKET = { x: LX - 5.5, z: LZ - 1.5 }, STORE = { x: LX - 9.5, z: LZ + 1.5 };
const GLORIA = { x: CALLIS_QUAY_X - 4.5, z: LZ + 0.5 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (marks: number) => (g: GameApi) => { g.addMarks(marks); g.setStage(LIGHT, 'done'); };

const gloria: DialogueTree = {
  start: (g) => {
    const s = at(g, LIGHT);
    if (!s) return 'g1';
    if (s === 'done') return 'after';
    return 'gW';
  },
  nodes: {
    g1: narr('A hard-faced woman at the root of the breakwater with a tally board, watching every boat in as if she had paid for it.', { next: 'g2' }),
    g2: n('Glòria Mir. I run the north pier. Three nights now the harbour light has gone dark at midnight. An hour. Then it’s back.', { next: 'g3' }),
    g3: n('Last night the Sant Elm came in blind and missed the breakwater by a boat’s width. Agustí says the wick guttered. Three nights?', { next: 'g4' }),
    g4: n('He won’t tell me. He might tell you. If he’s drinking up there, I want to know before somebody drowns.', {
      options: [{ text: 'I’ll go out to the light.', effect: (g) => g.setStage(LIGHT, 'agusti') }, { text: 'Not now.' }],
    }),
    gW: n('He’s out at the end of the breakwater. He doesn’t come in. He hasn’t come in for forty years.'),
    after: n((g) => {
      const f = g.flag(LIGHT);
      if (f === 'lit') return 'The light’s lit all night. That’s all I asked. I don’t want to hear about the birds.';
      if (f === 'shade') return 'It’s on the board now. DARK HOUR, TWELVE TO ONE, THREE NIGHTS. The boats come in early. They grumble. They come in.';
      return 'Red. For an hour. I came out to see it. I didn’t know the light could be red. The boats found it fine.';
    }),
  },
};

const agusti: DialogueTree = {
  start: (g) => {
    const s = at(g, LIGHT);
    if (s === 'agusti') return 'a1';
    if (s === 'log') return 'l1';
    if (s === 'store') return 'sW';
    if (s === 'red') return 'r1';
    if (s === 'done') return 'after';
    return 'a0';
  },
  nodes: {
    a0: n('Agustí Pla. The light. Mind the steps. They’re wet even when it isn’t raining.'),
    a1: narr('An old man trimming a wick on the step of the tower door, very carefully, the way people do when they are being watched.', { next: 'a2' }),
    a2: n('Glòria sent you. The wick guttered. Wicks do. I’ll trim it closer.', { effect: (g) => g.setStage(LIGHT, 'basket') }),
    l1: narr('He sees the basket in your hands. He puts down the wick.', { next: 'l2' }),
    l2: n('Shearwaters. The young ones leave their burrows in the cliffs three nights every autumn, at midnight, and fly at the light till they break.', { next: 'l3' }),
    l3: n('My father shaded it for that hour, sixty years. Then me. Nobody ever asked. Glòria’s new. And the Sant Elm nearly drowned.', {
      options: [
        {
          text: 'Then the light stays lit. Boats before birds.',
          moral: { id: 'clLight:lit', tr: { honesty: 1, loyalty: 1 }, npc: { cl_agusti: -15, cl_gloria: 15 } },
          effect: (g) => g.setFlag(LIGHT, 'lit'), next: 'cl1',
        },
        {
          text: 'Keep shading it. Glòria posts the dark hour on her board, and the boats come in before midnight.',
          moral: { id: 'clLight:shade', tr: { compassion: 1, courage: 1 }, npc: { cl_agusti: 15, cl_gloria: -5 } },
          effect: (g) => g.setFlag(LIGHT, 'shade'), next: 'cs1',
        },
        {
          text: 'Is there coloured glass in the store? Burn it red for that hour. Boats can see red.',
          need: { trait: { compassion: [57, 100] } },
          effect: (g) => g.setStage(LIGHT, 'store'), next: 'cr1',
        },
      ],
    }),
    cl1: narr('Agustí nods slowly. That night the light burns all through midnight. In the morning there are eleven birds in the basket. He doesn’t show anyone.', { effect: finish(50) }),
    cs1: narr('Glòria swears at both of you, then chalks it on the pier board: DARK HOUR, TWELVE TO ONE. The boats come in at eleven, grumbling.', { next: 'cs2' }),
    cs2: narr('At one the light comes back on, over an empty basket.', { effect: finish(60) }),
    cr1: n('Red. There’s the old harbour glass, from when they used to burn red for the bar. In the store, behind the oil. I never thought.'),
    sW: n('Behind the oil jars. It’ll be filthy. Bring it anyway.'),
    r1: narr('Agustí wipes the red glass on his sleeve and holds it up to the evening. It turns his whole face the colour of wine.', {
      options: [{
        text: 'Burn it red at midnight. Let’s see.',
        moral: { id: 'clLight:red', a: 3, tr: { compassion: 2, generosity: 1 }, npc: { cl_agusti: 25, cl_gloria: 10 }, note: 'Had the Callis harbour light burn red for the shearwaters’ hour, so the young birds flew past and the boats still found the breakwater.' },
        effect: (g) => g.setFlag(LIGHT, 'red'), next: 'cr2',
      }],
    }),
    cr2: narr('At midnight the light at the harbour mouth turns red. The shearwaters go over in the dark, crying, out to sea. Not one comes to the glass.', { next: 'cr3' }),
    cr3: narr('At ten past, a fishing boat comes round the breakwater, steering by the red, and Glòria ticks it off on her board.', { effect: finish(80) }),
    after: n((g) => {
      const f = g.flag(LIGHT);
      if (f === 'lit') return 'Lit all night, every night. I keep the basket. Somebody should count them.';
      if (f === 'shade') return 'Three dark hours a year, on Glòria’s board in chalk. My father would laugh. He did it for sixty years and never told a soul.';
      return 'Red at midnight. Three nights a year. I’ll write it in the log for whoever comes after me. In my hand, under my father’s.';
    }),
  },
};

const quests: Record<string, QuestDef> = {
  [LIGHT]: {
    id: LIGHT, name: 'The Dark Hour', region: 'callis', depth: 'quest',
    notes: (g, s) => {
      if (s === 'agusti') return 'Three nights running, the light at Callis’s harbour mouth has gone dark for an hour at midnight. Glòria Mir of the north pier wants to know why. Ask the keeper, Agustí Pla.';
      if (s === 'basket') return 'Agustí says the wick guttered. There’s a basket by the tower door, under a sack. Look in it.';
      if (s === 'log') return 'Dead shearwaters, and the keeper’s log: every autumn for sixty years, SHEARWATERS. SHADED TWELVE TO ONE. Show Agustí.';
      if (s === 'store') return 'The old red harbour glass is in the light’s store, behind the oil jars. Fetch it.';
      if (s === 'red') return 'Take the red glass to Agustí.';
      const f = g.flag(LIGHT);
      return f === 'lit' ? 'The Callis harbour light burns all night now. The keeper keeps the basket.'
        : f === 'shade' ? 'Glòria posted the dark hour on the pier board, and the boats come in before midnight.'
        : 'The harbour light burns red for the shearwaters’ hour. The birds go past, and the boats still find it.';
    },
    objectives: (_g, s) => (s === 'agusti' || s === 'log' || s === 'red' ? [{ text: s === 'red' ? 'Take the red glass to Agustí Pla' : 'Talk to Agustí Pla at the light', marker: 'cl_agusti' }]
      : s === 'basket' ? [{ text: 'Look in the basket by the tower door', marker: 'clLightBasket' }]
      : s === 'store' ? [{ text: 'Find the red glass in the light’s store', marker: 'clLightStore' }] : []),
    marks: (_g, s): Marks => (!s ? { cl_gloria: '!' } : s === 'agusti' || s === 'log' || s === 'red' ? { cl_agusti: '?' } : {}),
    walk: { cast: ['cl_gloria', 'cl_agusti'] },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'clLightBasket', x: BASKET.x, z: BASKET.z, y: F, label: 'Look in the basket', radius: 2.2, look: 'none',
    when: (g) => at(g, LIGHT) === 'basket',
    use: (g) => { g.setStage(LIGHT, 'log'); g.toast('Dead seabirds under the sack, still warm: young shearwaters. Beside them, the log, open: SHEARWATERS. SHADED TWELVE TO ONE.'); } },
  { land: 'morrow', id: 'clLightStore', x: STORE.x, z: STORE.z, y: F, label: 'Search the store', radius: 2.2, look: 'none',
    when: (g) => at(g, LIGHT) === 'store',
    use: (g) => { g.setStage(LIGHT, 'red'); g.toast('Behind the oil jars, wrapped in a sail: a great curved pane of red glass, thick with sixty years of dust.'); } },
];

const L = { skin: '#c8946a', eyes: '#3a2a1e', boots: '#2a2018' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'cl_gloria', name: 'Glòria Mir', title: 'The north pier, Callis', look: { ...L, frame: 'f', hair: '#2a1e16', hairStyle: 4, tunic: '#2a4a6a', trim: '#e8e0d0', trousers: '#2a2a3a', lashes: true, build: 1.1, age: 0.45 },
    schedule: [{ from: 6, to: 22, at: [GLORIA.x, GLORIA.z], y: F, face: [GLORIA.x + 3, GLORIA.z], anim: 'idle' }], barks: ['Every boat in.', 'Three nights.'] },
  { land: 'morrow', id: 'cl_agusti', name: 'Agustí Pla', title: 'Keeper of the harbour light, Callis', look: { ...L, hair: '#d8d4cc', hairStyle: 1, facial: 3, tunic: '#4a4a5a', trim: '#c8a860', trousers: '#2a2a3a', build: 0.85, age: 0.8 },
    schedule: [{ from: 0, to: 24, at: [AGUSTI.x, AGUSTI.z], y: F, face: [AGUSTI.x - 3, AGUSTI.z], anim: 'seated' }], barks: ['Mind the steps.', 'The wick guttered.'] },
];

export const CALLIS_LIGHT: RegionContent = {
  id: 'callisLight',
  npcs: NPCS,
  dialogue: { cl_gloria: gloria, cl_agusti: agusti },
  quests,
  things,
  hooks: () => {},
};
