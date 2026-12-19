import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { REED_DECK, TOWNS } from '../../world/morrow';

// A Reedwater story, in the Glades (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in
// docs/NARRATIVE_STYLE.md). After The Reed Roofs (rwRoofs): the east walk burned on glim night.
//
// rwGlimborn, GLIM-BORN (Lally Tench, the east walk): her son was born on glim night, while the roofs burned. Her
// husband's mother, Dorrie Tench, won't hold him or come in the door. The Glades say a child born on glim night calls
// the fire. Dorrie tells you why she believes it: the year she was a girl there was a glim-born child, the west walk
// burned that autumn, and the village put the family, the Gadds, out on the causeway. Hettie Marr, the midwife, keeps
// her mother's birth book. Two girls were born on that glim night: one to the Gadds, and one to the Breams, Dorrie's
// people, scraped out and written in again on the day after. Dorrie was glim-born. Her mother hid it, and let the Gadds
// carry it. At Dorrie's door: tell Lally ('told'), leave it to Dorrie and say nothing ('kept'), or ([Kind]) walk her to
// the east walk to hold the boy and tell Lally herself ('held').
//
// Glades names are plain and short: Fenn, Pike, Rush, Reddy, Tench, Marr.

const Q = 'rwGlimborn';
const T = TOWNS.reedwater, Y = REED_DECK + 1;
const P = (dx: number, dz: number) => ({ x: T.x + 0.5 + dx, z: T.z + 0.5 + dz });
const LALLY = P(39, -12), DORRIE = P(0, 26), HETTIE = P(-39, -12), BOOK = P(-39, -14.5);

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (flag: string, marks: number) => (g: GameApi) => { g.setFlag(Q, flag); g.addMarks(marks); g.setStage(Q, 'done'); };
const open = (g: GameApi) => at(g, 'rwRoofs') === 'done';

const lally: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return open(g) ? 'l1' : 'l0';
    if (s === 'done') return 'after';
    return 'lW';
  },
  nodes: {
    l0: n('Mind the boards. There’s a baby asleep in there and I’ve only just got him down.'),
    l1: narr('A young woman on a stool outside a door with fresh thatch, rocking a basket with her foot. Her eyes are red from not sleeping, not from crying. Not lately.', { next: 'l2' }),
    l2: n('Lally Tench. That’s Robin’s boy in the basket. Born on glim night, while the roofs were going up across the walk.', { next: 'l3' }),
    l3: n('Robin’s mother lives on the north walk. Dorrie. Six weeks, and she hasn’t been in the door. She won’t hold him.', { next: 'l4' }),
    l4: n('She says a child born on glim night calls the fire. Half the walk says it too, when they think I can’t hear. Would you talk to her?', {
      options: [{ text: 'I’ll talk to her.', effect: (g) => g.setStage(Q, 'dorrie') }, { text: 'Not now.' }],
    }),
    lW: n('The north walk. The house with the blue shutters. She’ll be sitting outside, watching the door, the way she does.'),
    after: n((g) => {
      const f = g.flag(Q);
      if (f === 'told') return 'She came. She held him like he was hot. I can’t hate her for her mother. I’m trying not to.';
      if (f === 'kept') return 'Something on the step again this morning. A bib, this time. She still won’t come in. I don’t know what changed, but something did.';
      return 'She comes every evening now. Sits with him while I sleep. She told me what she is. Glim-born. Like him.';
    }),
  },
};

const dorrie: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'dorrie') return 'd1';
    if (s === 'hettie' || s === 'book') return 'dW';
    if (s === 'choose') return 'c1';
    if (s === 'done') return 'after';
    return 'd0';
  },
  nodes: {
    d0: n('Dorrie Tench. Sit if you like. Don’t if you don’t.'),
    d1: narr('A straight-backed old woman on a bench by blue shutters, shelling beans into her lap. She doesn’t look up.', { next: 'd2' }),
    d2: n('Lally sent you. It isn’t spite. I’ve nothing against the girl, or the boy. It’s the night he came on.', { next: 'd3' }),
    d3: n('The year I was eleven, a girl was born on glim night. That autumn the west walk burned, end to end. Nobody died. It burned.', { next: 'd4' }),
    d4: n('The village put her people out on the causeway with what they could carry. The Gadds. Nobody’s seen a Gadd in Reedwater since.', { next: 'd5' }),
    d5: n('I’m not putting anyone out. But I won’t hold him. Ask Hettie Marr if you don’t believe me. Her mother brought that girl.', { effect: (g) => g.setStage(Q, 'hettie') }),
    dW: n('Hettie Marr, on the west walk. Her mother wrote every one of us down.'),
    c1: narr('You hold out the book, open at the page. Dorrie stops shelling. She doesn’t take it.', { next: 'c2' }),
    c2: n('My mother told me the Gadd girl was born on glim night, and I was born the day after. I was eleven before I asked why the Gadds had gone.', { next: 'c3' }),
    c3: n('She sat me down and told me. And that I was never to say it. Sixty years. Robin doesn’t know. Nobody alive knows but Hettie, and now you.', {
      options: [
        {
          text: 'Lally should know why you won’t come in. I’m going to tell her.',
          moral: { id: 'rwGlimborn:told', tr: { honesty: 2 }, npc: { rw_lally: 15, rw_dorrie: -20 } },
          next: 't1',
        },
        {
          text: 'It’s yours to tell, not mine. I’ll say nothing.',
          moral: { id: 'rwGlimborn:kept', tr: { loyalty: 2 }, npc: { rw_dorrie: 20 } },
          next: 'k1',
        },
        {
          text: 'You didn’t burn the west walk. Neither will he. Come and hold him, and tell her yourself.',
          need: { trait: { compassion: [57, 100] } },
          moral: { id: 'rwGlimborn:held', a: 3, tr: { compassion: 2, courage: 1 }, npc: { rw_lally: 25, rw_dorrie: 25 }, note: 'Walked Dorrie Tench to the east walk to hold her glim-born grandson, and let her tell Lally she was born on glim night too.' },
          next: 'h1',
        },
      ],
    }),
    t1: n('Then tell her. I should have, before she had to send a stranger.', { next: 't2' }),
    t2: narr('That evening Dorrie comes down the east walk. She holds the boy a long minute, stiff as a post, and hands him back.', { effect: finish('told', 50) }),
    k1: n('You’re kinder than my mother was. Or meaner. I can’t tell yet.', { next: 'k2' }),
    k2: narr('Dorrie still doesn’t go in. But in the morning there’s a knitted cap on Lally’s step, and the next week a bib, with no name on either.', { effect: finish('kept', 60) }),
    h1: narr('For a long time she says nothing. Then she tips the beans off her lap into the bowl and stands up.', { next: 'h2' }),
    h2: narr('On the east walk she takes the boy out of the basket as if she has been doing it all her life. She tells Lally herself: "Glim-born. Like me."', { next: 'h3' }),
    h3: n('The Gadds were Kezzy and Obed. The girl was Jinny. Somebody should write the names down in this village where people can read them.', { effect: finish('held', 80) }),
    after: n((g) => {
      const f = g.flag(Q);
      if (f === 'told') return 'She knows. I go in now. I don’t stay long. Give it time.';
      if (f === 'kept') return 'I’m knitting him a jacket. Don’t say who it’s from. Not yet.';
      return 'He has my mother’s ears. She’d hate that. I find I don’t mind.';
    }),
  },
};

const hettie: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'hettie') return 'h1';
    if (s === 'book') return 'hW';
    if (s === 'done') return 'after';
    return 'h0';
  },
  nodes: {
    h0: n('Hettie Marr. If nobody’s having a baby, I’m mending nets. Same hands.'),
    h1: narr('A big, calm woman of sixty with a net across her knees and a needle in her teeth.', { next: 'h2' }),
    h2: n('The Gadd girl. My mother brought her. My mother brought everybody on these walks for forty years, Dorrie Tench included.', { next: 'h3' }),
    h3: n('Her book’s in the box by my door. Look for yourself. I’ve never liked that page.', { effect: (g) => g.setStage(Q, 'book') }),
    hW: n('The box by my door. The year the west walk burned. Turn to glim night.'),
    after: n((g) => (g.flag(Q) === 'held'
      ? 'Dorrie came and asked me for the page. She wants the Gadds’ names cut on the bog oak with the rest. I said I’d hold the ladder.'
      : 'My mother wasn’t a liar. She was a frightened woman with two babies on one night and a village that wanted one of them.')),
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Glim-Born', region: 'glades', depth: 'quest',
    notes: (g, s) => {
      if (s === 'dorrie') return 'Lally Tench’s son was born on glim night, while the east walk burned. Her husband’s mother, Dorrie, won’t hold him. Talk to Dorrie on the north walk.';
      if (s === 'hettie') return 'Dorrie says a glim-born girl was born the year the west walk burned, and the village put her family out. Ask Hettie Marr, the midwife, on the west walk.';
      if (s === 'book') return 'Hettie’s mother’s birth book is in the box by her door. Find glim night, the year the west walk burned.';
      if (s === 'choose') return 'Two girls on one glim night: a Gadd, and a Bream, scraped out and written in on the day after. Dorrie was born a Bream. Take the book to her.';
      const f = g.flag(Q);
      return f === 'told' ? 'You told Lally why Dorrie wouldn’t come in. Dorrie held the boy, once.'
        : f === 'kept' ? 'You left Dorrie’s secret with her. Things turn up on Lally’s step with no name on them.'
        : 'Dorrie held her grandson and told Lally herself: glim-born, like him.';
    },
    objectives: (_g, s) => (s === 'dorrie' || s === 'choose' ? [{ text: s === 'choose' ? 'Take the book to Dorrie Tench' : 'Talk to Dorrie Tench on the north walk', marker: 'rw_dorrie' }]
      : s === 'hettie' ? [{ text: 'Ask Hettie Marr, the midwife', marker: 'rw_hettie' }]
      : s === 'book' ? [{ text: 'Read the birth book by Hettie’s door', marker: 'rwGlimbornBook' }] : []),
    marks: (g, s): Marks => (!s ? (open(g) ? { rw_lally: '!' } : {}) : s === 'dorrie' || s === 'choose' ? { rw_dorrie: '?' } : s === 'hettie' ? { rw_hettie: '?' } : {}),
    walk: { cast: ['rw_lally', 'rw_dorrie', 'rw_hettie'], from: { quests: { rwRoofs: 'done' } } },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'rwGlimbornBook', x: BOOK.x, z: BOOK.z, y: Y, label: 'Read the birth book', radius: 2.2, look: 'none',
    when: (g) => at(g, Q) === 'book',
    use: (g) => { g.setStage(Q, 'choose'); g.toast('Glim night: "A girl to Kezzy Gadd." Under it, scraped thin: "A girl to Lizzie Bream." The Bream girl is written in on the next day.'); } },
];

const L = { skin: '#d8a882', eyes: '#4a3a2a', boots: '#3a2a1a' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'rw_lally', name: 'Lally Tench', title: 'The east walk, Reedwater', look: { ...L, frame: 'f', hair: '#8a5a32', hairStyle: 3, tunic: '#6a7a5a', trim: '#c8b890', trousers: '#4a4a3a', lashes: true, build: 0.95, age: 0.25 },
    schedule: [{ from: 6, to: 22, at: [LALLY.x, LALLY.z], y: Y, face: [LALLY.x - 3, LALLY.z], anim: 'seated' }], barks: ['Shh. He’s down.', 'Six weeks.'] },
  { land: 'morrow', id: 'rw_dorrie', name: 'Dorrie Tench', title: 'The north walk, Reedwater', look: { ...L, frame: 'f', hair: '#d0ccc4', hairStyle: 2, tunic: '#3a4a6a', trim: '#a8b8c8', trousers: '#3a3a3a', lashes: true, build: 0.9, age: 0.85 },
    schedule: [{ from: 6, to: 21, at: [DORRIE.x, DORRIE.z], y: Y, face: [DORRIE.x, DORRIE.z - 3], anim: 'seated' }], barks: ['Sit if you like.', 'It isn’t spite.'] },
  { land: 'morrow', id: 'rw_hettie', name: 'Hettie Marr', title: 'Midwife, Reedwater', look: { ...L, frame: 'f', hair: '#6a5040', hairStyle: 4, tunic: '#7a5a4a', trim: '#d8c8a8', trousers: '#3a3a2a', lashes: true, build: 1.2, age: 0.6 },
    schedule: [{ from: 6, to: 22, at: [HETTIE.x, HETTIE.z], y: Y, face: [HETTIE.x + 3, HETTIE.z], anim: 'seated' }], barks: ['Same hands.', 'Mending, mostly.'] },
];

export const REEDWATER_GLIMBORN: RegionContent = {
  id: 'reedwaterGlimborn',
  npcs: NPCS,
  dialogue: { rw_lally: lally, rw_dorrie: dorrie, rw_hettie: hettie },
  quests,
  things,
  hooks: () => {},
};
