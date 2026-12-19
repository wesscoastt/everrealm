import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { TOWNS } from '../../world/morrow';

// A Tenwells story, on the Glass Flats (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in
// docs/NARRATIVE_STYLE.md), at Cass Moran's road board inside the south gate (data/monuments.ts, twroutes), where the
// nail at the top of the north road has been pulled and FELLSIDE painted over. After However They Call (gwDunn), once
// Fellside's people have gone home.
//
// twNail, THE TOP NAIL (Sukey Harrow, of Fellside): Fellside is lived in again, and she has come to Tenwells to ask
// the caravans to call. Josiah Dowling drives the north road and keeps the board. He says Fellside is finished. His
// waybill for the last run: at the Fellside halt, three on the road at night, a man, a woman and a boy, asking to be
// carried south. Not taken: the letter on Rhoda Alden's door said not to answer the Dunns. He painted the stop out so
// he would never have to pass it. Put the nail back and drive it, and let them see you every week ('nail'), give the
// north road to another driver ('south'), or ([Honest]) drive the first run yourself and stop at the Dunns' door and
// say it to their faces ('door').

const Q = 'twNail';
const T = TOWNS.tenwells, cx = T.x, cz = T.z;
const SUKEY = { x: cx + 2.5, z: cz + 28.5 }, JOSIAH = { x: cx - 12.5, z: cz + 14.5 }, BILL = { x: cx - 14.5, z: cz + 12.5 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (flag: string, marks: number) => (g: GameApi) => { g.setFlag(Q, flag); g.addMarks(marks); g.setStage(Q, 'done'); };
const open = (g: GameApi) => at(g, 'gwDunn') === 'done' && g.flag('gwDunn') !== 'bread';

const sukey: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return open(g) ? 's1' : 's0';
    if (s === 'done') return 'after';
    return 'sW';
  },
  nodes: {
    s0: n('Sukey Harrow. Waiting on a ride north, if anybody’s going. Nobody is.'),
    s1: narr('A sturdy young woman with a carter’s whip coiled over her shoulder, standing in front of the road board with her arms folded.', { next: 's2' }),
    s2: n('Sukey Harrow, from Fellside. We’re going home, one house at a time. But the caravans don’t call, and we can’t live on what we carry on our backs.', { next: 's3' }),
    s3: n('Look. The top nail on the north road. Pulled out and painted over. Cass says the board’s Josiah Dowling’s business. He drives the north road.', { next: 's4' }),
    s4: n('He won’t talk to me. He looks at the ground when I come by. Will you ask him?', {
      options: [{ text: 'I’ll ask him.', effect: (g) => g.setStage(Q, 'josiah') }, { text: 'Not now.' }],
    }),
    sW: n('Josiah. By his cart in the yard, the one with the blue wheels.'),
    after: n((g) => {
      const f = g.flag(Q);
      if (f === 'nail') return 'He calls every Thursday. He doesn’t get down. Lyddy Dunn brings the post out to him. They don’t speak. It’s a start.';
      if (f === 'south') return 'There’s a new lad on the north road. Calls every week, cheerful as a bird. Josiah drives south now. Nobody asks why.';
      return 'He stopped at the Dunns’ door and said it. Tom Dunn shook his hand. The boy rode on the box as far as the halt.';
    }),
  },
};

const josiah: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'josiah') return 'j1';
    if (s === 'bill') return 'jW';
    if (s === 'choose') return 'c1';
    if (s === 'done') return 'after';
    return 'j0';
  },
  nodes: {
    j0: n('Josiah Dowling. North road, if Cass sends me. Stand clear of the wheels.'),
    j1: narr('A heavy, quiet man greasing an axle, slowly, so he doesn’t have to look up.', { next: 'j2' }),
    j2: n('Fellside’s finished. There’s nothing up there for a caravan. I don’t stop there. That’s all there is to it.', { effect: (g) => g.setStage(Q, 'bill') }),
    jW: n('I said what I said.'),
    c1: narr('You hold up his waybill, open at the last run. He stops greasing the axle and sits back on his heels.', { next: 'c2' }),
    c2: n('Three of them at the halt, in the dark. The boy hadn’t a coat. They asked to go south. I’d read the letter. Don’t answer them.', { next: 'c3' }),
    c3: n('So I didn’t. I drove past. I painted the stop out so I’d never have to pass it again. And now they’re home, and you want me to call.', {
      options: [
        {
          text: 'Put the nail back and drive it. They’ll see you every week. That’s what it costs.',
          moral: { id: 'twNail:nail', tr: { courage: 1, honesty: 1 }, npc: { tw_sukey: 15, tw_josiah: 5 } },
          next: 'n1',
        },
        {
          text: 'Give the north road to another driver. Fellside gets its caravans, and you get the south road.',
          moral: { id: 'twNail:south', tr: { compassion: 1, loyalty: 1 }, npc: { tw_sukey: 10, tw_josiah: 15 } },
          next: 'o1',
        },
        {
          text: 'Drive the first run yourself, and stop at the Dunns’ door, and say it to their faces.',
          need: { trait: { honesty: [57, 100] } },
          moral: { id: 'twNail:door', a: 3, tr: { honesty: 2, courage: 1 }, npc: { tw_sukey: 25, tw_josiah: 20 }, note: 'Had the Tenwells carter who left the Dunns on the road at night drive the first run back to Fellside and tell them so at their door.' },
          next: 'd1',
        },
      ],
    }),
    n1: narr('In the morning there is a new nail at the top of the north road, and FELLSIDE chalked beside it in Josiah’s square hand. He drives it on Thursday.', { effect: finish('nail', 50) }),
    o1: n('Cass won’t ask why. She never does. Thank you.', { next: 'o2' }),
    o2: narr('Josiah hammers the nail in himself before he goes south. A new lad takes the north road, and Fellside’s name goes up in chalk.', { effect: finish('south', 50) }),
    d1: narr('Josiah drives the first run with Sukey beside him. At Fellside he gets down at the Dunns’ door, takes his hat off, and says it.', { next: 'd2' }),
    d2: narr('Tom Dunn listens with his white head down. Then he puts out his hand. Josiah takes it.', { effect: finish('door', 70) }),
    after: n((g) => {
      const f = g.flag(Q);
      if (f === 'nail') return 'Thursdays. I don’t get down. One of these days I will.';
      if (f === 'south') return 'South road. It’s easier. That’s not the same as better, I know.';
      return 'Thursdays. They give me tea at the Dunns’ now. Can you credit it.';
    }),
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Top Nail', region: 'glassflats', depth: 'quest',
    notes: (g, s) => {
      if (s === 'josiah') return 'Sukey Harrow wants the caravans to call at Fellside again. The top nail on the north road of Tenwells’s road board has been pulled and painted out. Ask Josiah Dowling, who drives the north road.';
      if (s === 'bill') return 'Josiah says Fellside is finished. His waybill is on the seat of his cart.';
      if (s === 'choose') return 'Josiah’s last run: three on the road at the Fellside halt, a man, a woman, a boy, asking south. Not taken. Show him.';
      const f = g.flag(Q);
      return f === 'nail' ? 'The Fellside nail is back, and Josiah drives the north road every Thursday.'
        : f === 'south' ? 'A new driver takes the north road to Fellside. Josiah drives south.'
        : 'Josiah drove the first run to Fellside and told the Dunns to their faces. Tom Dunn shook his hand.';
    },
    objectives: (_g, s) => (s === 'josiah' || s === 'choose' ? [{ text: s === 'choose' ? 'Show Josiah his waybill' : 'Ask Josiah Dowling in the yard', marker: 'tw_josiah' }]
      : s === 'bill' ? [{ text: 'Read the waybill on Josiah’s cart', marker: 'twNailBill' }] : []),
    marks: (g, s): Marks => (!s ? (open(g) ? { tw_sukey: '!' } : {}) : s === 'josiah' || s === 'choose' ? { tw_josiah: '?' } : {}),
    walk: { cast: ['tw_sukey', 'tw_josiah'], from: { quests: { gwDunn: 'done' }, flags: { gwDunn: 'home' } } },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'twNailBill', x: BILL.x, z: BILL.z, label: 'Read the waybill', radius: 2.2, look: 'none',
    when: (g) => at(g, Q) === 'bill',
    use: (g) => { g.setStage(Q, 'choose'); g.toast('The last north run, in Josiah’s square hand: "Fellside halt. Three on the road, man, woman, boy, asking south. Not taken. The letter."'); } },
];

const L = { skin: '#b07a52', eyes: '#2a2018', boots: '#2a2018' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'tw_sukey', name: 'Sukey Harrow', title: 'Of Fellside', look: { ...L, skin: '#d8b090', frame: 'f', hair: '#6a4a2a', hairStyle: 3, tunic: '#5a5a4a', trim: '#8a7a5a', trousers: '#3a3a30', lashes: true, build: 1.05, age: 0.25 },
    schedule: [{ from: 7, to: 20, at: [SUKEY.x, SUKEY.z], face: [SUKEY.x + 3, SUKEY.z - 1], anim: 'idle' }], barks: ['One house at a time.', 'The top nail.'] },
  { land: 'morrow', id: 'tw_josiah', name: 'Josiah Dowling', title: 'Carter, the north road', look: { ...L, hair: '#3a2e24', hairStyle: 1, facial: 2, tunic: '#d8c8a0', trim: '#6a4a2a', trousers: '#4a3a2a', build: 1.2, age: 0.55 },
    schedule: [{ from: 6, to: 20, at: [JOSIAH.x, JOSIAH.z], face: [BILL.x, BILL.z], anim: 'idle' }], barks: ['Stand clear of the wheels.', 'North road.'] },
];

export const TENWELLS_NAIL: RegionContent = {
  id: 'tenwellsNail',
  npcs: NPCS,
  dialogue: { tw_sukey: sukey, tw_josiah: josiah },
  quests,
  things,
  hooks: () => {},
};
