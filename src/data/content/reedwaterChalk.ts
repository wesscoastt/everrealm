import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { addOption, at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { REED_DECK, TOWNS } from '../../world/morrow';

// A Reedwater story, in the Glades (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in
// docs/NARRATIVE_STYLE.md), at the one landmark of Reedwater's no story had used (data/monuments.ts, rwlizard): the
// long lizard chalked on the west walk, THE ONE ORLA'S FATHER TOOK. UNDER THIS WALK.
//
// rwChalk, UNDER THIS WALK (Feliu Roca, who stuffs beasts for the Assembly's cabinet in Callis): he has come for the
// skull of the great lizard Orla Pike's father killed, and Orla won't speak to him. Everybody knows the story: Aldo
// Pike took the lizard, then went to Callis for the Works and never came back. Lorne Rush says nobody ever saw a skull.
// Under forty springs of chalk at the lizard's head, a child's letters scratched into the board: DA, and an arrow
// pointing down between the boards. Orla was seven. The lizard took her father, under the west walk, at night. She
// chalked it in the morning. Her mother told the village he'd gone to Callis, because if Reedwater believed a lizard
// that size lived under the west walk, nobody would live at that end again. Orla tells Reedwater ('told'), keeps it and
// sends Feliu home ('kept'), or ([Honest]) this spring chalks the true words with the children watching ('words').

const CHALK = 'rwChalk';
const T = TOWNS.reedwater, Y = REED_DECK + 1;
const P = (dx: number, dz: number) => ({ x: T.x + 0.5 + dx, z: T.z + 0.5 + dz });
const FELIU = P(-16, 0.8), HEAD = P(-18.5, 0.5);

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (marks: number) => (g: GameApi) => { g.addMarks(marks); g.setStage(CHALK, 'done'); };

const feliu: DialogueTree = {
  start: (g) => {
    const s = at(g, CHALK);
    if (!s) return 'f1';
    if (s === 'done') return 'after';
    return 'fW';
  },
  nodes: {
    f1: narr('A neat man in a Callis coat, on one knee beside the chalk lizard, measuring it with a folding rule and frowning.', { next: 'f2' }),
    f2: n('Feliu Roca. I keep the beasts in the Assembly’s cabinet in Callis. Stuffed, mostly. Skulls, where I can get them.', { next: 'f3' }),
    f3: n('The one Orla Pike’s father took. Every boatman on the Glades tells it. I’ll pay well for the skull. She won’t speak to me.', { next: 'f4' }),
    f4: n('She might speak to you. You’re not from Callis.', {
      options: [{ text: 'I’ll ask her.', effect: (g) => g.setStage(CHALK, 'orla') }, { text: 'Not now.' }],
    }),
    fW: n((g) => {
      const s = at(g, CHALK);
      if (s === 'orla') return 'She’s on the middle platform. She’ll pretend she can’t see you. Persist.';
      if (s === 'lorne') return 'The innkeeper, then. Innkeepers know everything.';
      if (s === 'chalk') return 'The drawing’s right here. Fourteen feet, nose to tail. Nothing in the Glades is fourteen feet.';
      return 'You’ve found something. I can see it. Talk to her first.';
    }),
    after: n((g) => {
      const f = g.flag(CHALK);
      if (f === 'told') return 'No skull. I’m going home with a story instead. I don’t think I’ll put it on a card.';
      if (f === 'kept') return 'No skull, she says. Sunk in the mere. A pity. I’ll go home tomorrow.';
      return 'I watched her chalk it with the children. I measured it after. Fourteen feet and a hand. I didn’t say anything.';
    }),
  },
};

const orlaNodes: Record<string, DNode> = {
  oc1: n('He’s still here, is he. There’s no skull. Tell him to go home.', { next: 'oc2' }),
  oc2: narr('She turns back to the walk, and that’s all you’ll get from her.', { effect: (g) => g.setStage(CHALK, 'lorne') }),
  oc3: narr('Orla sees where you’ve been kneeling. She doesn’t pretend any more.', { next: 'oc4' }),
  oc4: n('I was seven. He went out on the west walk after a lizard at his eel traps. I watched from the door. It took him under the boards.', { next: 'oc5' }),
  oc5: n('In the morning I chalked it, so it wouldn’t be forgotten. The one that took my father. Nobody read it that way. Mother let them not.', { next: 'oc6' }),
  oc6: n('She told them he’d gone to Callis. If Reedwater knew that thing lived under the west walk, nobody would live at that end again.', { next: 'oc7' }),
  oc7: n('I draw it as big as I remember it. Every year I remember it bigger. So. What do I tell the man from Callis?', {
    options: [
      {
        text: 'Tell Reedwater. They’ve read it wrong for forty years.',
        moral: { id: 'rwChalk:told', tr: { honesty: 2 }, npc: { orla_pike: 10, rw_feliu: 5 } },
        effect: (g) => g.setFlag(CHALK, 'told'), next: 'ot1',
      },
      {
        text: 'Tell him the skull went into the mere. Keep the rest.',
        moral: { id: 'rwChalk:kept', tr: { loyalty: 1, deception: 1 }, npc: { orla_pike: 15, rw_feliu: -5 } },
        effect: (g) => g.setFlag(CHALK, 'kept'), next: 'ok1',
      },
      {
        text: 'Chalk it this spring with the children. Write it the right way round.',
        need: { trait: { honesty: [57, 100] } },
        moral: { id: 'rwChalk:words', a: 3, tr: { honesty: 2, compassion: 1 }, npc: { orla_pike: 20, rw_feliu: 10 }, note: 'Helped Reedwater’s reeve chalk the true words under the long lizard on the west walk: the one that took her father.' },
        effect: (g) => g.setFlag(CHALK, 'words'), next: 'ow1',
      },
    ],
  }),
  ot1: narr('Orla tells it that night on the middle platform, standing up, in about six sentences. Nobody says anything for a long time.', { next: 'ot2' }),
  ot2: narr('In the morning the west-walk families hang lamps under their boards. Orla sleeps past dawn for the first time anyone can remember.', { effect: finish(70) }),
  ok1: narr('Orla tells Feliu the skull went into Heron Mere with her father’s punt. He believes her. Most people do.', { next: 'ok2' }),
  ok2: narr('That spring the lizard is chalked again, a little longer, by Orla alone, before anyone is up.', { effect: finish(60) }),
  ow1: narr('On the morning of the spring chalking Orla kneels on the west walk with the children round her, and draws it as she always has.', { next: 'ow2' }),
  ow2: narr('Underneath, where it used to say THE ONE ORLA’S FATHER TOOK, she writes: THE ONE THAT TOOK ORLA’S FATHER. The children read it out.', { effect: finish(80) }),
  ocAfter: n((g) => {
    const f = g.flag(CHALK);
    if (f === 'told') return 'Forty years I thought they’d leave the west walk. Nobody left. They hung lamps. I should have trusted them.';
    if (f === 'kept') return 'The man from Callis has gone. The lizard’s chalked. Mind your feet.';
    return 'The children chalk the words now. Every spring. They get the letters wrong. I let them.';
  }),
};

const lorneNodes: Record<string, DNode> = {
  lc1: n('The skull? Nobody’s ever seen a skull. Aldo Pike took the lizard and went to Callis for the Works. That’s the story.', { next: 'lc2' }),
  lc2: n('Orla was seven. Her mother never said his name again. Orla chalks it every spring, on her own, before anyone’s up.', { next: 'lc3' }),
  lc3: n('If you want to know something about that lizard, look at the head end. She always starts at the head.', { effect: (g) => g.setStage(CHALK, 'chalk') }),
};

const quests: Record<string, QuestDef> = {
  [CHALK]: {
    id: CHALK, name: 'Under This Walk', region: 'glades', depth: 'quest',
    notes: (g, s) => {
      if (s === 'orla') return 'Feliu Roca, who keeps beasts for the Assembly’s cabinet in Callis, wants the skull of the great lizard Orla Pike’s father took. Orla won’t speak to him. Ask her.';
      if (s === 'lorne') return 'Orla says there’s no skull, and won’t say more. Lorne Rush has kept Reedwater’s inn a long time. Ask him.';
      if (s === 'chalk') return 'Lorne says nobody ever saw a skull, and that Orla chalks the lizard every spring, always starting at the head. Look at the head end.';
      if (s === 'orla2') return 'Scratched into the board under the chalk: DA, and an arrow pointing down between the boards. Go back to Orla.';
      const f = g.flag(CHALK);
      return f === 'told' ? 'Orla told Reedwater the lizard took her father under the west walk. The west-walk families hung lamps under their boards.'
        : f === 'kept' ? 'Orla told Feliu the skull went into Heron Mere, and kept the rest.'
        : 'Orla chalked the long lizard with the children watching, and wrote the true words under it.';
    },
    objectives: (_g, s) => (s === 'orla' || s === 'orla2' ? [{ text: 'Talk to Orla Pike', marker: 'orla_pike' }]
      : s === 'lorne' ? [{ text: 'Ask Lorne Rush', marker: 'tam_rush' }]
      : s === 'chalk' ? [{ text: 'Look at the head of the chalk lizard', marker: 'rwChalkHead' }] : []),
    marks: (_g, s): Marks => (!s ? { rw_feliu: '!' } : s === 'orla' || s === 'orla2' ? { orla_pike: '?' } : s === 'lorne' ? { tam_rush: '?' } : {}),
    walk: { cast: ['rw_feliu', 'orla_pike', 'tam_rush'] },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'rwChalkHead', x: HEAD.x, z: HEAD.z, y: Y, label: 'Look at the head end', radius: 2.4, look: 'none',
    when: (g) => at(g, CHALK) === 'chalk',
    use: (g) => { g.setStage(CHALK, 'orla2'); g.toast('Under forty springs of chalk, scratched into the board with a nail: DA, in a child’s letters, and an arrow pointing down.'); } },
];

const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'rw_feliu', name: 'Feliu Roca', title: 'Keeper of the Assembly’s cabinet, Callis', look: { skin: '#d0a07a', eyes: '#3a2a1e', hair: '#3a2a1e', hairStyle: 3, facial: 2, tunic: '#2a3a5a', trim: '#c8b070', trousers: '#2a2a3a', boots: '#1e1610', build: 0.85, age: 0.45 },
    schedule: [{ from: 7, to: 21, at: [FELIU.x, FELIU.z], y: Y, face: [HEAD.x, HEAD.z], anim: 'idle' }], barks: ['Fourteen feet.', 'Nothing is fourteen feet.'] },
];

export const REEDWATER_CHALK: RegionContent = {
  id: 'reedwaterChalk',
  npcs: NPCS,
  dialogue: { rw_feliu: feliu },
  quests,
  things,
  hooks: (D) => {
    hook(D, 'orla_pike', (g) => {
      const s = at(g, CHALK);
      return s === 'orla' ? 'oc1' : s === 'orla2' ? 'oc3' : s === 'done' && at(g, 'rwPunt') === 'done' ? 'ocAfter' : undefined;
    }, orlaNodes);
    Object.assign(D['tam_rush'].nodes, lorneNodes);
    addOption(D, 'tam_rush', 'a', { text: 'Did anybody ever see the skull of Orla’s father’s lizard?', cond: (g) => at(g, CHALK) === 'lorne', next: 'lc1' });
  },
};
