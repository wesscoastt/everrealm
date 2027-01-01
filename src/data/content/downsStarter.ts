import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { BEND, DOWNS, TRACK_W } from '../races';

// An Amberwold Downs story (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in docs/NARRATIVE_STYLE.md).
//
// abStarter, THE STARTER (Hattie Tozer, the starter's granddaughter): Gabriel Tozer has let the stalls go at the Downs
// for forty years. Last week he let them go with a horse half-turned, and Barnabas Quick paid out on a bad start. Hattie
// thinks he can't see any more, and won't say it. Watch him at the stalls: his eyes are shut. He listens. Gabriel
// owns it: he can tell the colours, not the feet, and he starts them by ear, by the moment the last horse stops
// shifting. Last week a stall door rattled in the wind and he heard it as quiet. Tell the stewards ('told'), keep his
// secret for one more Cup ('kept'), or ([Kind]) put Hattie at the stalls with her hand on his arm, to press when the
// line is square, and let him teach her the rest ('pair').

const Q = 'abStarter';
const Z0 = DOWNS.z + BEND + Math.ceil(TRACK_W / 2) + 2, X0 = DOWNS.x - 22;
const HATTIE = { x: X0 + 6.5, z: Z0 + 1.9 }, GABRIEL = { x: X0 + 14.5, z: Z0 + 2.5 }, WATCH = { x: X0 + 11.5, z: Z0 + 3.5 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (flag: string, marks: number) => (g: GameApi) => { g.setFlag(Q, flag); g.addMarks(marks); g.setStage(Q, 'done'); };

const hattie: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return 'h1';
    if (s === 'done') return 'after';
    return 'hW';
  },
  nodes: {
    h1: narr('A young woman at the rail with a race card she isn’t reading, watching an old man by the stalls.', { next: 'h2' }),
    h2: n('Hattie Tozer. That’s my grandad, Gabriel. He’s let the stalls go at the Downs for forty years. Every race. He’s never missed one.', { next: 'h3' }),
    h3: n('Last week he let them go with Red Sedge half-turned in her stall. Barnabas paid out on a bad start. Grandad says the mare moved after.', { next: 'h4' }),
    h4: n('I think he can’t see. He won’t say it, not to me. Will you watch him at the next start? Just watch.', {
      options: [{ text: 'I’ll watch him.', effect: (g) => g.setStage(Q, 'watch') }, { text: 'Not now.' }],
    }),
    hW: n((g) => (at(g, Q) === 'watch' ? 'Watch him at the stalls. Not the horses. Him.' : 'Well? You’ve seen it now. Talk to him. He might listen to somebody who isn’t family.')),
    after: n((g) => {
      const f = g.flag(Q);
      if (f === 'told') return 'They gave him a dinner and a silver pin. He wore it once. He comes and stands at the rail and listens to somebody else get it wrong.';
      if (f === 'kept') return 'He started the Cup. It went clean. I held my breath through all of it. I don’t know how many more I can hold my breath through.';
      return 'I press his arm when they’re square. He lets them go. He says I’m early, mostly. He’s teaching me to hear it.';
    }),
  },
};

const gabriel: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'gabriel') return 'g1';
    if (s === 'done') return 'after';
    return 'g0';
  },
  nodes: {
    g0: n('Gabriel Tozer. Starter. Stand back of the stalls, if you please. Horses don’t like a stranger at their tails.'),
    g1: narr('He turns his face toward you before you speak, the way the blind do, and then a little past you.', { next: 'g2' }),
    g2: n('You were watching. Hattie sent you. Yes. I can tell the colours. Not the feet. Not for two years.', { next: 'g3' }),
    g3: n('I start them by ear. Every horse in a stall shifts. When the last one stops, there’s a moment. You let them go in it.', { next: 'g4' }),
    g4: n('Last week a stall door rattled in the wind. I heard it as quiet. That’s all it was. Forty years, and a door.', {
      options: [
        {
          text: 'The stewards have to know. Somebody will get hurt.',
          moral: { id: 'abStarter:told', tr: { honesty: 2 }, npc: { ab_hattie: 10, ab_gabriel: -20 } },
          next: 't1',
        },
        {
          text: 'One more Cup. I won’t say anything. After that, you tell them yourself.',
          moral: { id: 'abStarter:kept', tr: { loyalty: 1, courage: 1 }, npc: { ab_hattie: -10, ab_gabriel: 20 } },
          next: 'k1',
        },
        {
          text: 'Put Hattie at the stalls with you. Her hand on your arm when the line’s square. Teach her the rest.',
          need: { trait: { compassion: [57, 100] } },
          moral: { id: 'abStarter:pair', a: 3, tr: { compassion: 2, honesty: 1 }, npc: { ab_hattie: 25, ab_gabriel: 20 }, note: 'Put Hattie Tozer beside her blind grandfather at the Downs’ stalls, her eyes and his ears, until she could hear the start herself.' },
          next: 'p1',
        },
      ],
    }),
    t1: n('Yes. Somebody will. I knew that. I wanted somebody else to say it.', { next: 't2' }),
    t2: narr('The stewards hear it from Gabriel himself, that evening. There’s a new starter by the next race day, a young man from Callis who never shuts his eyes.', { effect: finish('told', 50) }),
    k1: narr('Gabriel nods slowly. On Cup day you stand by the rail and watch him shut his eyes. The stalls go clean, and the crowd roars, and he doesn’t move.', { next: 'k2' }),
    k2: n('That was the last. I’ll tell them tonight. Thank you for the one.', { effect: finish('kept', 50) }),
    p1: narr('Gabriel is quiet a long time. Then he calls Hattie over the rail by name, without turning his head. He knew where she was all along.', { next: 'p2' }),
    p2: n('Hand here. Above the elbow. Don’t squeeze. Press, once, when the last one’s square. And then listen. I’ll do the rest till you can.', { effect: finish('pair', 70) }),
    after: n((g) => {
      const f = g.flag(Q);
      if (f === 'told') return 'I come and listen. The new lad’s good. He’s early, every time. They all are, at first.';
      if (f === 'kept') return 'I told them. They were kind about it. Worse than if they weren’t.';
      return 'She pressed early twice today. Once she pressed right, and I didn’t need her. Don’t tell her that.';
    }),
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Starter', region: 'amberwold', depth: 'quest',
    notes: (g, s) => {
      if (s === 'watch') return 'Hattie Tozer thinks her grandfather Gabriel, who lets the stalls go at the Downs, can’t see any more. Watch him at the start.';
      if (s === 'gabriel') return 'Gabriel shuts his eyes at the stalls and listens. Talk to him.';
      const f = g.flag(Q);
      return f === 'told' ? 'Gabriel Tozer told the stewards himself. The Downs has a new starter.'
        : f === 'kept' ? 'You kept Gabriel’s secret for one last Cup. He told the stewards after.'
        : 'Hattie stands at the stalls with her hand on her grandfather’s arm, learning to hear the start.';
    },
    objectives: (_g, s) => (s === 'watch' ? [{ text: 'Watch Gabriel Tozer at the stalls', marker: 'abStarterWatch' }]
      : s === 'gabriel' ? [{ text: 'Talk to Gabriel Tozer', marker: 'ab_gabriel' }] : []),
    marks: (_g, s): Marks => (!s ? { ab_hattie: '!' } : s === 'gabriel' ? { ab_gabriel: '?' } : {}),
    walk: { cast: ['ab_hattie', 'ab_gabriel'] },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'abStarterWatch', x: WATCH.x, z: WATCH.z, label: 'Watch the starter', radius: 2.6, look: 'none',
    when: (g) => at(g, Q) === 'watch',
    use: (g) => { g.setStage(Q, 'gabriel'); g.toast('The horses shift in the stalls. Gabriel Tozer stands with his hand on the lever and his eyes shut, his head tipped, listening.'); } },
];

const L = { skin: '#d8a882', eyes: '#4a3a2a', boots: '#2a2018' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'ab_hattie', name: 'Hattie Tozer', title: 'At the rail, Amberwold Downs', look: { ...L, frame: 'f', hair: '#8a5a2a', hairStyle: 3, tunic: '#4a6a3a', trim: '#e8dcc0', trousers: '#3a3a2a', lashes: true, build: 0.95, age: 0.25 },
    schedule: [{ from: 8, to: 20, at: [HATTIE.x, HATTIE.z], face: [GABRIEL.x, GABRIEL.z], anim: 'idle' }], barks: ['Watch him. Not the horses.', 'Forty years.'] },
  { land: 'morrow', id: 'ab_gabriel', name: 'Gabriel Tozer', title: 'Starter, Amberwold Downs', look: { ...L, hair: '#d8d4cc', hairStyle: 1, facial: 1, tunic: '#2a2a3a', trim: '#a8382c', trousers: '#2a2620', hat: 'wide', build: 0.9, age: 0.85 },
    schedule: [{ from: 8, to: 20, at: [GABRIEL.x, GABRIEL.z], face: [GABRIEL.x, GABRIEL.z - 3], anim: 'idle' }], barks: ['Stand back of the stalls.', 'Listen.'] },
];

export const DOWNS_STARTER: RegionContent = {
  id: 'downsStarter',
  npcs: NPCS,
  dialogue: { ab_hattie: hattie, ab_gabriel: gabriel },
  quests,
  things,
  hooks: () => {},
};
