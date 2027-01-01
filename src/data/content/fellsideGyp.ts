import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { TOWNS } from '../../world/morrow';

// A Fellside story, on the Greywaste (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in
// docs/NARRATIVE_STYLE.md). After However They Call (gwDunn): the Dunns are home, and Fellside is filling again.
//
// gwGyp, GYP (Seth Greaves, who runs sheep on the moor above Fellside): a dog has been running with the waste hounds
// and taking his ewes, a black-and-white bitch with a collar stamped DUNN. She's Gyp, Jamie Dunn's, left behind when
// Fellside barred its doors against the family; she went up the fell after them and never came back down. Seth will
// shoot her at first light. Jamie gives you his whistle; on the moor she comes halfway to it and turns back to the
// hounds. At Seth's gate: let him shoot her ('shot'), pay for the ewes so the boy can try ('paid', 40 marks), or
// ([Brave]) take Jamie up on the moor at dusk yourself and let him whistle her in ('boy').

const Q = 'gwGyp';
const F = TOWNS.fellside;
const SETH = { x: F.x - 12.5, z: F.z + 1.5 }, JAMIE = { x: F.x + 14.5, z: F.z + 2.4 }, MOOR = { x: F.x + 34, z: F.z - 30 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (flag: string, marks: number) => (g: GameApi) => { g.setFlag(Q, flag); g.addMarks(marks); g.setStage(Q, 'done'); };
const open = (g: GameApi) => at(g, 'gwDunn') === 'done';

const seth: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return open(g) ? 's1' : 's0';
    if (s === 'seth') return 'c1';
    if (s === 'done') return 'after';
    return 'sW';
  },
  nodes: {
    s0: n('Seth Greaves. Sheep. Mind where you walk on the moor. Things up there now that weren’t.'),
    s1: narr('A raw-boned man in an oilskin with a gun broken over his arm, cleaning it slowly, the way a man does when he hasn’t decided yet.', { next: 's2' }),
    s2: n('Nine ewes this month. The waste hounds don’t take live sheep. They eat what’s dead. But there’s a dog running with them now that kills.', { next: 's3' }),
    s3: n('Black and white, with a collar. I got close enough to read it. DUNN. That’s Jamie Dunn’s bitch, Gyp. She went up the fell after them, and never came down.', { next: 's4' }),
    s4: n('I’m shooting her at first light. I’d sooner the family heard it from somebody before they hear the gun.', {
      options: [{ text: 'I’ll tell them.', effect: (g) => g.setStage(Q, 'jamie') }, { text: 'Not my business.' }],
    }),
    sW: n((g) => (at(g, Q) === 'jamie' ? 'The Dunns’ house, with the smoke. The boy’s usually on the step.' : 'Well? First light. I mean it.')),
    c1: n('She came to the whistle? Halfway. Then back to the hounds. Then she’s theirs now, not his. I’m sorry for it.', { next: 'c2' }),
    c2: n('Nine ewes. I can’t carry nine ewes for a dog.', {
      options: [
        {
          text: 'You can’t. Do what you have to.',
          moral: { id: 'gwGyp:shot', tr: { honesty: 1, loyalty: 1 }, npc: { gw_seth: 15 } },
          next: 'x1',
        },
        {
          text: 'Here. Forty marks for the ewes. Give the boy a week to bring her in.',
          cond: (g) => g.marks >= 40,
          moral: { id: 'gwGyp:paid', tr: { generosity: 2 }, npc: { gw_seth: 10 } },
          effect: (g) => g.addMarks(-40),
          next: 'p1',
        },
        {
          text: 'Not first light. Dusk. I’ll bring Jamie up on the moor myself. If she comes to him, she’s a dog. If not, shoot her.',
          need: { trait: { courage: [57, 100] } },
          moral: { id: 'gwGyp:boy', a: 3, tr: { courage: 2, compassion: 1 }, npc: { gw_seth: 15 }, note: 'Took Jamie Dunn up on the Greywaste moor at dusk, past the waste hounds, to whistle his dog home.' },
          next: 'b1',
        },
      ],
    }),
    x1: narr('At first light there is one shot from the moor. Seth comes down without looking toward the Dunns’ house and goes in and shuts his door.', { next: 'x2' }),
    x2: narr('That evening the Dunns’ boy is on the step, with the collar in his lap, and the whistle round his neck.', { effect: finish('shot', 30) }),
    p1: n('A week. Then I won’t ask anybody.', { next: 'p2' }),
    p2: narr('On the fifth evening Gyp comes down the lane on her own, thin as a rake, and lies down on the Dunns’ step as if she’d never left.', { effect: finish('paid', 40) }),
    b1: narr('At dusk you walk Jamie up past the last wall, with the hounds grey along the ridge. He puts the whistle to his mouth and blows.', { next: 'b2' }),
    b2: narr('Gyp comes over the ridge low and fast and stops at his feet, shaking. The hounds watch. Then they go. Seth lowers the gun.', { next: 'b3' }),
    b3: n('Tie her up a month. She’ll remember she’s a dog. I won’t say anything about the ewes.', { effect: finish('boy', 60) }),
    after: n((g) => {
      const f = g.flag(Q);
      if (f === 'shot') return 'Clean, I made it. Tell the boy that, if he asks. He won’t.';
      if (f === 'paid') return 'She’s back on the Dunns’ step. No more ewes gone. Your marks bought them a dog and me a quiet month.';
      return 'She walks to heel behind that boy like a shadow. I’ve had worse neighbours than a dog that came back.';
    }),
  },
};

const jamie: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'jamie') return 'j1';
    if (s === 'moor') return 'jW';
    if (s === 'done') return g.flag(Q) === 'shot' ? 'as' : 'ag';
    return 'j0';
  },
  nodes: {
    j0: narr('A boy of about ten on the Dunns’ step, whittling a stick down to nothing. He looks at you and back at the stick.'),
    j1: narr('You tell him what Seth Greaves said. He doesn’t answer. He stops whittling.', { next: 'j2' }),
    j2: narr('He takes a tin whistle off a string round his neck and puts it in your hand, and points up at the moor, toward the ridge where the hounds run.', { effect: (g) => g.setStage(Q, 'moor') }),
    jW: narr('Jamie points at the moor again, and at the whistle.'),
    as: narr('He doesn’t look up. The collar is on the step beside him.'),
    ag: narr('Gyp lies across his feet. He puts a hand on her head and says her name, the one word, as if he’s trying it out: "Gyp."'),
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Gyp', region: 'greywaste', depth: 'quest',
    notes: (g, s) => {
      if (s === 'jamie') return 'Seth Greaves says a dog with a DUNN collar runs with the waste hounds and kills his ewes. Gyp, Jamie Dunn’s. He’ll shoot her at first light. Tell the Dunns.';
      if (s === 'moor') return 'Jamie gave you his whistle and pointed up at the moor. Blow it where the waste hounds run.';
      if (s === 'seth') return 'Gyp came halfway to the whistle, then turned back to the hounds. Go back to Seth Greaves.';
      const f = g.flag(Q);
      return f === 'shot' ? 'Seth shot Gyp on the moor at first light. Jamie keeps the collar.'
        : f === 'paid' ? 'You paid Seth for his ewes. Gyp came down to the Dunns’ step on the fifth evening.'
        : 'You took Jamie up on the moor at dusk. Gyp came to his whistle.';
    },
    objectives: (_g, s) => (s === 'jamie' ? [{ text: 'Tell the Dunns: find Jamie on the step', marker: 'gw_jamie' }]
      : s === 'moor' ? [{ text: 'Blow Jamie’s whistle on the moor', marker: 'gwGypMoor' }]
      : s === 'seth' ? [{ text: 'Go back to Seth Greaves', marker: 'gw_seth' }] : []),
    marks: (g, s): Marks => (!s ? (open(g) ? { gw_seth: '!' } : {}) : s === 'jamie' ? { gw_jamie: '?' } : s === 'seth' ? { gw_seth: '?' } : {}),
    walk: { cast: ['gw_seth', 'gw_jamie'], from: { quests: { gwDunn: 'done' } } },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'gwGypMoor', x: MOOR.x, z: MOOR.z, label: 'Blow the whistle', radius: 3, look: 'none',
    when: (g) => at(g, Q) === 'moor',
    use: (g) => { g.setStage(Q, 'seth'); g.toast('A black-and-white dog comes off the ridge at the whistle, halfway, ears up. A hound barks. She turns and goes back to them.'); } },
];

const L = { skin: '#d8b090', eyes: '#3a3a3a', boots: '#2a2a22' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'gw_seth', name: 'Seth Greaves', title: 'Sheep, on the moor above Fellside', look: { ...L, hair: '#5a4a3a', hairStyle: 1, facial: 2, tunic: '#4a4a3a', trim: '#2a2a22', trousers: '#3a3a30', build: 1.1, age: 0.55 },
    schedule: [{ from: 6, to: 21, at: [SETH.x, SETH.z], face: [SETH.x + 3, SETH.z], anim: 'idle' }], barks: ['Nine ewes.', 'First light.'] },
  { land: 'morrow', id: 'gw_jamie', name: 'Jamie Dunn', title: 'Of Fellside', look: { ...L, hair: '#6a4a2a', hairStyle: 1, tunic: '#6a5a4a', trim: '#4a4a3a', trousers: '#3a3a3a', build: 0.6, age: 0.1 },
    when: (g) => at(g, 'gwDunn') === 'done',
    schedule: [{ from: 7, to: 20, at: [JAMIE.x, JAMIE.z], face: [JAMIE.x, JAMIE.z - 3], anim: 'seated', sitOn: 0.05 }], barks: [] },
];

export const FELLSIDE_GYP: RegionContent = {
  id: 'fellsideGyp',
  npcs: NPCS,
  dialogue: { gw_seth: seth, gw_jamie: jamie },
  quests,
  things,
  hooks: () => {},
};
