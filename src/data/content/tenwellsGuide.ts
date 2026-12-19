import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { TOWNS } from '../../world/morrow';

// A Tenwells story, on the Glass Flats (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in
// docs/NARRATIVE_STYLE.md). The caravans cross the salt pans east of the fort, where the crust is thin over brine and
// a loaded cart goes through. A guide walks ahead tapping the crust with a staff: thin crust rings high.
//
// twGuide, NIP'S EARS (Mairi Tullis): her grandfather Eben has guided the salt trains across the pans for forty years.
// Lately he won't let anyone walk beside him, and Cass Moran is sending him out with the big train on Friday. Walk
// out with him: he taps, cocks his head, and stops, but his old dog Nip stops first, ears flat back. You shout a
// warning and he doesn't turn. He's been deaf two years. Nip hears the crust ring; Eben watches Nip. Tell Cass
// ('cass': Cass chalks NIP on the route board under the guides), keep it with Mairi walking at his elbow ('quiet'),
// or ([Kind]) Mairi takes the train out with Nip, and Eben rides the lead cart and tells her what she's hearing
// ('mairi').

const GUIDE = 'twGuide';
const T = TOWNS.tenwells, cx = T.x, cz = T.z;
const MAIRI = { x: cx + 8.5, z: cz + 22.5 }, EBEN = { x: cx + 11.5, z: cz + 20.5 }, PANS = { x: cx + 46, z: cz + 12 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (marks: number) => (g: GameApi) => { g.addMarks(marks); g.setStage(GUIDE, 'done'); };

const mairi: DialogueTree = {
  start: (g) => {
    const s = at(g, GUIDE);
    if (!s) return 'm1';
    if (s === 'mairi') return 'c1';
    if (s === 'done') return 'after';
    return 'mW';
  },
  nodes: {
    m1: narr('A young woman in a guide’s wide hat, sitting on a cart tongue and watching an old man and an older dog across the yard.', { next: 'm2' }),
    m2: n('Mairi Tullis. That’s my grandda, Eben. Forty years he’s walked the salt trains over the pans. Never lost a cart.', { next: 'm3' }),
    m3: n('This last year he won’t let anyone walk beside him out there. Not even me. And Cass is sending him out with the big train on Friday.', { next: 'm4' }),
    m4: n('Something’s wrong. He won’t tell me. Go out on the pans with him tomorrow and watch. Please.', {
      options: [{ text: 'I’ll walk out with him.', effect: (g) => g.setStage(GUIDE, 'eben') }, { text: 'Not now.' }],
    }),
    mW: n((g) => {
      const s = at(g, GUIDE);
      if (s === 'eben') return 'He’s by the carts with Nip. He’ll say no. Go anyway.';
      if (s === 'pans') return 'The pans are east of the gate. Watch where he puts his feet.';
      return 'You saw something. Tell him you saw it. Then tell me.';
    }),
    c1: n('Well? What’s wrong with him?', {
      options: [
        {
          text: 'He’s deaf. Nip hears the crust for him. Cass has to know before Friday.',
          moral: { id: 'twGuide:cass', tr: { honesty: 2 }, npc: { tw_mairi: 10, tw_eben: -10, cass_moran: 10 } },
          effect: (g) => g.setFlag(GUIDE, 'cass'), next: 'cc1',
        },
        {
          text: 'He can’t hear the crust any more. Walk at his elbow and listen for him. Nobody else needs to know.',
          moral: { id: 'twGuide:quiet', tr: { loyalty: 2 }, npc: { tw_mairi: 10, tw_eben: 15 } },
          effect: (g) => g.setFlag(GUIDE, 'quiet'), next: 'cq1',
        },
        {
          text: 'You take the train out Friday, with Nip. He rides the lead cart and tells you what you’re hearing.',
          need: { trait: { compassion: [57, 100] } },
          moral: { id: 'twGuide:mairi', a: 3, tr: { compassion: 2, honesty: 1 }, npc: { tw_mairi: 20, tw_eben: 20 }, note: 'Had a deaf old caravan guide on the Glass Flats hand the salt pans to his granddaughter from the lead cart.' },
          effect: (g) => g.setFlag(GUIDE, 'mairi'), next: 'cm1',
        },
      ],
    }),
    cc1: narr('Cass Moran hears it out, looks at the dog for a long moment, and laughs until she has to sit down.', { next: 'cc2' }),
    cc2: narr('That evening the route board has a new name chalked under the guides: NIP. Eben draws his wage for walking beside him.', { effect: finish(60) }),
    cq1: narr('On Friday the big train crosses the pans with Eben ahead and Mairi at his elbow, a hand on his sleeve. Nobody thinks anything of it.', { next: 'cq2' }),
    cq2: narr('Twice she squeezes his arm, and twice he stops. Not a cart goes through.', { effect: finish(60) }),
    cm1: narr('On Friday Mairi walks ahead with the staff and Nip. Eben rides the lead cart, calling down to her what the crust should be saying.', { next: 'cm2' }),
    cm2: narr('Halfway over she stops before Nip does. Eben sees it from the cart, and doesn’t say anything for the rest of the crossing.', { effect: finish(80) }),
    after: n((g) => {
      const f = g.flag(GUIDE);
      if (f === 'cass') return 'Nip’s on the board. He gets fed before Grandda does now. Grandda says that’s only right.';
      if (f === 'quiet') return 'I walk at his elbow every crossing. I hear the crust ring now. I never could, before.';
      return 'I stopped before Nip did. Grandda saw. He still hasn’t said anything. He doesn’t need to.';
    }),
  },
};

const eben: DialogueTree = {
  start: (g) => {
    const s = at(g, GUIDE);
    if (s === 'eben') return 'e1';
    if (s === 'told') return 't1';
    if (s === 'done') return 'after';
    return 'e0';
  },
  nodes: {
    e0: narr('An old man with a guide’s staff across his knees, a grey dog asleep on his boots. He doesn’t look up.'),
    e1: narr('An old man with a guide’s staff across his knees and a grey dog on his boots. He watches your mouth while you talk.', { next: 'e2' }),
    e2: n('Eben Tullis. Mairi sent you. Walk out on the pans with me? Stay behind me. Behind Nip, too.', { effect: (g) => g.setStage(GUIDE, 'pans') }),
    t1: n('You shouted. I saw you shout, after. I didn’t hear it.', { next: 't2' }),
    t2: n('Thin crust rings high under a staff. Forty years I listened for it. Two years ago it went quiet. Everything did.', { next: 't3' }),
    t3: n('Nip hears it. His ears go back. I watch the dog, and the dog listens. Tell Mairi. She’ll have guessed half.', { effect: (g) => g.setStage(GUIDE, 'mairi') }),
    after: n((g) => {
      const f = g.flag(GUIDE);
      if (f === 'cass') return 'NIP, on Cass Moran’s board. In chalk. Forty years, and my dog’s name is higher than mine.';
      if (f === 'quiet') return 'Mairi walks with me. She squeezes my arm. I stop. It’s a good way to cross.';
      return 'She stopped before the dog. I saw it from the cart. That’s all a guide ever wants to see.';
    }),
  },
};

const quests: Record<string, QuestDef> = {
  [GUIDE]: {
    id: GUIDE, name: 'Nip’s Ears', region: 'glassflats', depth: 'quest',
    notes: (g, s) => {
      if (s === 'eben') return 'Mairi Tullis’s grandfather Eben has guided the salt trains over the pans for forty years, and lately won’t let anyone walk beside him. Cass sends him out Friday. Talk to Eben.';
      if (s === 'pans') return 'Eben will let you walk out on the salt pans east of Tenwells, behind him and his dog Nip. Watch him.';
      if (s === 'told') return 'Nip stopped first, ears back, then Eben. You shouted and he didn’t turn. Talk to him.';
      if (s === 'mairi') return 'Eben has been deaf two years. Nip hears the thin crust ring; Eben watches Nip. Go back to Mairi.';
      const f = g.flag(GUIDE);
      return f === 'cass' ? 'Cass Moran chalked NIP on the route board under the guides.'
        : f === 'quiet' ? 'Mairi walks at Eben’s elbow on the pans and listens for him.'
        : 'Mairi took the salt train over the pans with Nip, and Eben rode the lead cart.';
    },
    objectives: (_g, s) => (s === 'eben' || s === 'told' ? [{ text: 'Talk to Eben Tullis by the carts', marker: 'tw_eben' }]
      : s === 'pans' ? [{ text: 'Walk out on the salt pans east of the fort', marker: 'twGuidePans' }]
      : s === 'mairi' ? [{ text: 'Go back to Mairi Tullis', marker: 'tw_mairi' }] : []),
    marks: (_g, s): Marks => (!s ? { tw_mairi: '!' } : s === 'eben' || s === 'told' ? { tw_eben: '?' } : s === 'mairi' ? { tw_mairi: '?' } : {}),
    walk: { cast: ['tw_mairi', 'tw_eben'] },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'twGuidePans', x: PANS.x, z: PANS.z, label: 'Walk out behind Eben', radius: 3, look: 'none',
    when: (g) => at(g, GUIDE) === 'pans',
    use: (g) => { g.setStage(GUIDE, 'told'); g.toast('Tap, tap. Nip stops dead, ears flat back. Then Eben stops. You shout a warning about the brine. He doesn’t turn round.'); } },
];

const L = { skin: '#a8704a', eyes: '#3a2a1e', boots: '#2a2018' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'tw_mairi', name: 'Mairi Tullis', title: 'Guide’s granddaughter, Tenwells', look: { ...L, frame: 'f', hair: '#3a2a1e', hairStyle: 2, tunic: '#d8c8a0', trim: '#a8382c', trousers: '#5a4a3a', hat: 'wide', hatColor: '#c8b490', lashes: true, build: 0.9, age: 0.25 },
    schedule: [{ from: 6, to: 21, at: [MAIRI.x, MAIRI.z], face: [EBEN.x, EBEN.z], anim: 'seated' }], barks: ['Forty years.', 'Watch his feet.'] },
  { land: 'morrow', id: 'tw_eben', name: 'Eben Tullis', title: 'Guide, Tenwells', look: { ...L, hair: '#d8d4cc', hairStyle: 1, facial: 6, tunic: '#c8b490', trim: '#5a4a3a', trousers: '#4a3e30', hat: 'wide', hatColor: '#a89470', build: 0.85, age: 0.85 },
    schedule: [{ from: 6, to: 21, at: [EBEN.x, EBEN.z], face: [EBEN.x + 3, EBEN.z], anim: 'seated' }], barks: ['Behind Nip.', 'Thin crust rings high.'] },
];

export const TENWELLS_GUIDE: RegionContent = {
  id: 'tenwellsGuide',
  npcs: NPCS,
  dialogue: { tw_mairi: mairi, tw_eben: eben },
  quests,
  things,
  hooks: () => {},
};
