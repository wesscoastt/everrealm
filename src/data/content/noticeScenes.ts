import type { DialogueTree, GameApi } from '../../game/api';
import type { NpcDef } from '../npcs';
import { at } from './kit';
import type { RegionContent } from './types';
// Ansbury (data/places_regional.ts ALDERMERE), literal: content that imports places_regional makes a cycle
const A = { cx: 820, cz: 300, south: 370 };

// I. THE NOTICE, staged (docs/STORY_ACT_ONE_REBUILD.md; owner 2026-12-03: the opening chapters were "very boring" and
// went "fast"; the main story should be "high standard like guild waars 2/eso main storylines").
//
// The chapter's talk is still in story.ts (Lowen Pike, Hilda Harrowgate). What's here happens in front of you:
//   - at the south gate, a crier for Harrowgate reads the notice to a crowd, a barley grower shouts him down, and
//     Corporal Strake moves them on;
//   - at the Toll Office, a carter is arguing her toll with Lowen Pike when you come in;
//   - on the keep steps, Hilda speaks for the tender to the town's factors, and Joan answers a question she'd
//     rather not have been asked. Then a new step: Joan wants a word with you before you go to Ketley.

const Q = 'storyNotice';
const NOTICE = { x: A.cx - 8.5, z: A.south + 4.5 };
const LOWEN = { x: A.cx - 9.5, z: A.south - 9 };
const HILDA = { x: A.cx - 4.5, z: A.cz + 13.5 };
const JOAN = { x: A.cx - 10.5, z: A.cz + 16.5 };

const notStarted = (g: GameApi) => !at(g, Q);
const gateCrowd = (g: GameApi) => !at(g, Q) || at(g, Q) === 'pike';
const onSteps = (g: GameApi) => at(g, Q) === 'maren' || at(g, Q) === 'joan';

const NPCS: NpcDef[] = [
  {
    id: 'n1_crier', name: 'Harry Penrose', title: 'Crier, Harrowgate & Daughters',
    look: { skin: '#e0b898', hair: '#a87a4a', hairStyle: 1, eyes: '#4a5a4a', tunic: '#4a4a52', trim: '#e0b860', shirt: '#f0e8d8', trousers: '#2a2a30', boots: '#1a1614', hat: 'wide', hatColor: '#2a2a32', build: 1.0, age: 0.35 },
    schedule: [{ from: 0, to: 24, at: [NOTICE.x + 1.5, NOTICE.z + 1.6], face: [NOTICE.x + 2, NOTICE.z + 7], anim: 'idle' }],
    barks: ['Hear the Charter.', 'Objections in writing.'],
    when: gateCrowd,
  },
  {
    id: 'n1_farmer', name: 'Jory Treloar', title: 'Grows barley, Hollindale',
    look: { skin: '#c8906a', hair: '#6a5a4a', hairStyle: 0, facial: 2, eyes: '#4a3a2a', tunic: '#6a6a3a', trim: '#8a7a4a', trousers: '#4a3a2a', boots: '#3a2a1c', hat: 'straw', build: 1.12, age: 0.55 },
    schedule: [{ from: 0, to: 24, at: [NOTICE.x + 1.2, NOTICE.z + 6.4], face: [NOTICE.x + 1.5, NOTICE.z + 1.6], anim: 'idle' }],
    barks: ['Four marks a cart.', 'Paving I\'ve never stood on dry.'],
    when: (g) => gateCrowd(g) && !g.flag('scene:n1Gate'),
  },
  {
    id: 'n1_carter', name: 'Bet Rowe', title: 'Carter',
    look: { frame: 'f', skin: '#d8a882', hair: '#3a2a1e', hairStyle: 4, eyes: '#4a4a3a', tunic: '#7a4a2a', trim: '#c8a060', trousers: '#3a3028', boots: '#2a1e14', hat: 'kerchief', hatColor: '#3a5a4a', lashes: true, build: 1.08, age: 0.4 },
    schedule: [{ from: 0, to: 24, at: [NOTICE.x + 3.8, NOTICE.z + 5.6], face: [NOTICE.x + 1.5, NOTICE.z + 1.6], anim: 'idle' }],
    barks: ['Ask him who the Kirk belongs to.'],
    when: (g) => gateCrowd(g) && !g.flag('scene:n1Gate'),
  },
  {
    id: 'n1_queue', name: 'Agnes Kitto', title: 'Carter, owed a toll back',
    look: { frame: 'f', skin: '#e8c0a0', hair: '#8a6a4a', hairStyle: 2, eyes: '#5a6a5a', tunic: '#5a3a3a', trim: '#c8b080', trousers: '#3a3430', boots: '#2a1e14', apron: true, lashes: true, build: 1.0, age: 0.6 },
    schedule: [{ from: 0, to: 24, at: [LOWEN.x, LOWEN.z + 2.2], face: [LOWEN.x, LOWEN.z], anim: 'idle' }],
    barks: ['Four marks.'],
    when: (g) => at(g, Q) === 'pike' && !g.flag('ilseLetterRead') && !g.flag('scene:n1Office'),
  },
  {
    id: 'n1_factor', name: 'Walter Hext', title: 'Wool factor, Ansbury',
    look: { skin: '#e8c8a8', hair: '#c8c4bc', hairStyle: 0, facial: 4, eyes: '#5a5a6a', tunic: '#3a4a3a', trim: '#c8b070', shirt: '#f0e8d8', trousers: '#2a2a2e', boots: '#1a1614', cape: '#2a3a2a', build: 1.1, age: 0.7 },
    schedule: [{ from: 0, to: 24, at: [HILDA.x - 1.5, HILDA.z + 4.5], face: [HILDA.x, HILDA.z], anim: 'idle' }],
    barks: ['And the pilgrims?'],
    when: (g) => at(g, Q) === 'maren' && !g.flag('scene:n1Steps'),
  },
  {
    id: 'n1_chandler', name: 'Lettice Gwyn', title: 'Chandler, Ansbury',
    look: { frame: 'f', skin: '#c89272', hair: '#2a1a12', hairStyle: 6, eyes: '#3a2a1e', tunic: '#6a2a3a', trim: '#e0c070', trousers: '#2a2228', boots: '#1e1a18', lashes: true, build: 0.95, age: 0.45 },
    schedule: [{ from: 0, to: 24, at: [HILDA.x + 2, HILDA.z + 4.2], face: [HILDA.x, HILDA.z], anim: 'idle' }],
    barks: ['How far under?'],
    when: (g) => at(g, Q) === 'maren' && !g.flag('scene:n1Steps'),
  },
  {
    // Joan is in Ansbury for a day before she goes back to her camp at the Kirk (storyStar finds her there)
    id: 'n1_joan', name: 'Joan Harrowgate', title: 'Engineer, Harrowgate & Daughters',
    look: { skin: '#c89272', hair: '#6a3a22', hairStyle: 0, eyes: '#3a4a3a', tunic: '#6a4a2a', trim: '#e0b860', trousers: '#3a3028', boots: '#2a1e14', hat: 'cap', hatColor: '#c8a040', shoulderPads: '#5a3a24', lashes: true, build: 1.05, age: 0.45 },
    schedule: [{ from: 0, to: 24, at: [JOAN.x, JOAN.z], face: [HILDA.x, HILDA.z], anim: 'idle' }],
    barks: ['Ten feet. At least.'],
    when: onSteps,
  },
];

const joan: DialogueTree = {
  start: (g) => (at(g, Q) === 'joan' ? 'j1' : 'wait'),
  nodes: {
    wait: { text: 'My sister is talking. She\'s better at it than I am. Let her finish.' },
    j1: { speaker: 'narrator', text: 'Joan Harrowgate is half a head taller than her sister and doesn\'t seem to know it. She has a folding rule in one hand, and opens and shuts it while she talks, one joint at a time.', next: 'j2' },
    j2: { text: 'You\'re the one Pike sent. Ketley, is it? Ilse Blewitt has written to everyone in the Counties who\'ll take a letter. Most of them don\'t.', next: 'j3' },
    j3: { text: 'I\'m an engineer. I don\'t hold with feelings. But I put a crew under a hill for the company in the spring, and I didn\'t get all of them back, and I would like to know why before I put anyone under the Kirk.', options: [{ text: 'What happened under the hill?', next: 'j4' }, { text: 'Does your sister know you think this?', next: 'j5' }] },
    j4: { text: 'The ground did something ground doesn\'t do. That\'s all I know, and it isn\'t enough. It\'s written down at the Works. You may need it later. I hope you don\'t.', next: 'j6' },
    j5: { text: 'She knows. She heard me say ten feet just now and said I say "at least" about everything. I do. That\'s what at least is for.', next: 'j6' },
    j6: {
      text: 'Go to Ketley. If you find something, show me before you show Hilda. Not because she\'d hide it. Because she\'d price it.',
      options: [
        { text: 'I\'ll come to you first.', effect: (g) => { g.setFlag('joanFirst', 1); g.addMarks(10); g.setStage(Q, 'done'); } },
        { text: 'I\'ll show whoever needs to see it.', effect: (g) => { g.addMarks(10); g.setStage(Q, 'done'); } },
      ],
    },
  },
};

export const NOTICE_SCENES: RegionContent = {
  id: 'noticeScenes',
  npcs: NPCS,
  dialogue: { n1_joan: joan },
  scenes: [
    {
      // The first thing anyone sees of the main story: the notice, read aloud at the south gate
      id: 'n1Gate', at: [NOTICE.x, NOTICE.z], r: 20, when: notStarted,
      beats: [
        { who: 'n1_crier', anim: 'talk', say: 'Hear the Charter! At its next sitting, the Charter will hear a tender for the star crystal under the Glass Kirk.' },
        { who: 'n1_crier', anim: 'talk', say: 'Harrowgate & Daughters offers, in exchange, to clear the Charter\'s paving debt. In full. Every mark of it.' },
        { who: 'n1_farmer', anim: 'talk', say: 'And the tolls? When the debt goes, do the tolls go with it?' },
        { who: 'n1_crier', anim: 'idle', say: 'The notice doesn\'t say.' },
        { who: 'n1_farmer', anim: 'talk', say: 'It never does. I paid four marks to bring barley up this road, and three of them were for paving I\'ve never stood on dry.' },
        { who: 'n1_carter', anim: 'talk', say: 'Ask him who the Kirk belongs to. Go on, Jory. Ask him.' },
        { who: 'n1_crier', anim: 'talk', say: 'Objections in writing, to the Clerk of the Toll Office. Not to me. I only read it.' },
        { who: 'strake', to: [NOTICE.x + 2.6, NOTICE.z + 3.8], face: 'n1_farmer', anim: 'talk', say: 'That\'s enough. Read it, write to Pike, and move. You\'re in the way of the gate.' },
        { who: 'n1_farmer', face: 'strake', anim: 'talk', say: 'Write to Pike. Pike\'s the one sending the money to Harrowgate.' },
        { who: 'strake', anim: 'talk', say: 'Then write to him twice. Move.' },
        { who: 'n1_farmer', to: [A.cx - 2, A.south - 10], anim: 'idle', wait: 0.2 },
        { who: 'n1_carter', to: [A.cx + 1.5, A.south - 12], anim: 'idle', wait: 0.2 },
        { who: 'strake', to: [A.cx + 7, A.south - 4.5], face: [A.cx, A.south - 4], anim: 'idle', wait: 0.2 },
        { who: 'n1_crier', face: 'you', anim: 'talk', say: 'You. You look like someone who reads notices. Read this one, then go and object to it if you like. Everyone else has.' },
      ],
    },
    {
      // Inside the gate: Lowen Pike, a carter, and a toll she can't make sense of
      id: 'n1Office', at: [LOWEN.x, LOWEN.z], r: 10, when: (g) => at(g, Q) === 'pike' && !g.flag('ilseLetterRead'),
      beats: [
        { who: 'n1_queue', anim: 'talk', say: 'Four marks. It was three at Lady Day, Mr Pike. Three. I\'ve the ticket.' },
        { who: 'lowen', anim: 'talk', say: 'It was three at Lady Day, Mrs Kitto. It\'s four now. The new board is by the gate.' },
        { who: 'n1_queue', anim: 'talk', say: 'And where does the fourth go?' },
        { who: 'lowen', anim: 'idle', say: 'Where the other three go.', wait: 3.4 },
        { who: 'n1_queue', anim: 'talk', say: 'Thieves with ink. That\'s what the Charter is now.' },
        { who: 'n1_queue', to: [LOWEN.x + 6, LOWEN.z + 6], anim: 'idle', wait: 0.2 },
        { who: 'lowen', face: 'you', anim: 'talk', say: 'Next. If you\'re paying, the Corporal takes it. If you\'re complaining, you\'ll have to wait for me to finish being complained at.' },
      ],
    },
    {
      // The keep steps: Hilda sells the tender to the town, and Joan says what she'd rather not
      id: 'n1Steps', at: [HILDA.x, HILDA.z], r: 18, when: (g) => at(g, Q) === 'maren',
      beats: [
        { who: 'maren', face: 'n1_factor', anim: 'talk', say: 'You all know what the Charter owes. Forty thousand marks, and you\'ve paid it a cart at a time.' },
        { who: 'maren', face: 'n1_chandler', anim: 'talk', say: 'Harrowgate will take the crystal under the Kirk instead. The debt goes. The tolls come down. I\'ll put that in writing for anyone who asks.' },
        { who: 'n1_factor', anim: 'talk', say: 'And the Kirk? The pilgrims come to that floor from as far as Gullmouth.' },
        { who: 'maren', face: 'n1_factor', anim: 'talk', say: 'They\'ll still have their floor, Mr Hext. We\'re cutting under it, not through it.' },
        { who: 'n1_chandler', anim: 'talk', say: 'How far under?' },
        { who: 'maren', anim: 'idle', say: 'As far as the crystal goes. My sister has the measures. Joan?' },
        { who: 'n1_joan', face: 'maren', anim: 'talk', say: 'Ten feet of cap left on it. At least ten. I\'ve said so in writing.' },
        { who: 'maren', face: 'n1_joan', anim: 'talk', say: 'At least ten. Joan says "at least" about everything. It\'s why we\'ve never had a wall come down.' },
        { who: 'n1_factor', anim: 'cheer', wait: 1.4 },
        { who: 'n1_factor', to: [HILDA.x - 6, HILDA.z + 12], anim: 'idle', wait: 0.2 },
        { who: 'n1_chandler', to: [HILDA.x + 7, HILDA.z + 12], anim: 'idle', wait: 0.2 },
        { who: 'n1_joan', face: 'you', anim: 'idle', wait: 1.2 },
        { who: 'maren', face: 'you', anim: 'idle', say: 'And you\'ve been to the Toll Office. Come up. Say it to my face; it\'s quicker.' },
      ],
    },
  ],
};
