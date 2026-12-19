import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { TOWNS } from '../../world/morrow';

// Two more of Conch Key's own stories, in the Keys (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in
// docs/NARRATIVE_STYLE.md), at the two landmarks no story had used yet (data/monuments.ts): the turtle horn, whose three
// short notes mean a boat in trouble, and the big shell the children use for a den.
//
// ckHorn, THREE SHORT (Moira Gage, who keeps order on the key): last night somebody blew three short, the first time in
// eleven years. The whole key ran down with lanterns. No boat. Pipe ash on the horn post; Sal Mudge knows the breath:
// Barney Pye. Eleven years ago his brother Roddy's boat went over on the reef and Barney blew three short, and nobody
// came, because the whole key was dancing at Moira's wedding. He wanted to know if they'd come now. They came in four
// minutes, Moira first. Tell Moira ('told'), say it was children ('kept'), or ([Brave]) tell her what night it was
// eleven years ago and send her to him ('own').
//
// ckShell, THE DEN (Tibby Morley, nine): the big shell has cracked across, and Moira means to break it up before it
// comes down on a child. Inside it, sixty years of children's names scratched into the bone, MOIRA and ROD PYE among
// them. Let it be broken ('break'), drag a wreck's spar up to prop it ('prop'), or ([Kind]) tell Moira whose names
// are in it ('names').

const HORN = 'ckHorn', SHELL = 'ckShell';
const T = TOWNS.conch;
const MOIRA = { x: T.x + 8.5, z: T.z + 4.5 }, BARNEY = { x: T.x + 20, z: T.z + 23 }, TIBBY = { x: T.x - 9, z: T.z + 22 };
const HORN_AT = { x: T.x + 2.5, z: T.z + 18.5 }, SHELL_AT = { x: T.x - 12, z: T.z + 24 }, HORN_LOOK = { x: T.x + 2.5, z: T.z + 16 }, SHELL_LOOK = { x: T.x - 8.5, z: T.z + 23.5 }, SPAR = { x: T.x - 5, z: T.z + 23 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (q: string, marks: number) => (g: GameApi) => { g.addMarks(marks); g.setStage(q, 'done'); };

// ================================================================ Moira Gage (both stories)

const moira: DialogueTree = {
  start: (g) => {
    const h = at(g, HORN), s = at(g, SHELL);
    if (h === 'choose') return 'hc1';
    if (s === 'moira') return 'sc1';
    if (s === 'propped') return 'sp1';
    if (!h) return 'h1';
    if (h !== 'done') return 'hW';
    if (s && s !== 'done') return 'sW';
    return 'after';
  },
  nodes: {
    h1: narr('A broad woman in a fisher’s smock, standing over the fire with her arms folded, as if she’s been there all night.', { next: 'h2' }),
    h2: n('Moira Gage. Somebody blew three short on the horn last night. First time in eleven years. Three short is a boat in trouble.', { next: 'h3' }),
    h3: n('Every soul on this key was on the beach in four minutes with a lantern. There was no boat. There was nobody.', { next: 'h4' }),
    h4: n('Do it twice and next time they’ll lie in bed. Find out who it was. Start at the horn.', {
      options: [{ text: 'I’ll find out.', effect: (g) => g.setStage(HORN, 'horn') }, { text: 'Not now.' }],
    }),
    hW: n((g) => {
      const h = at(g, HORN);
      if (h === 'horn') return 'The horn’s on its post above the beach. Look at it properly.';
      if (h === 'sal') return 'Sal Mudge can’t see, but she hears everything on this key. Ask her.';
      return 'You know who it was. I can see it on you. Go and hear it from them first, then come back.';
    }),
    hc1: n('Well? Who blew it?', {
      options: [
        {
          text: 'Barney Pye. He wanted to know if anybody would come.',
          moral: { id: 'ckHorn:told', tr: { honesty: 2 }, npc: { ck_moira: 10, ck_barney: -15 } },
          effect: (g) => g.setFlag(HORN, 'told'), next: 'ht1',
        },
        {
          text: 'Children. I’ve had a word. It won’t happen again.',
          moral: { id: 'ckHorn:kept', tr: { deception: 1, compassion: 1 }, npc: { ck_moira: -5, ck_barney: 15 } },
          effect: (g) => g.setFlag(HORN, 'kept'), next: 'hk1',
        },
        {
          text: 'Barney. Eleven years ago he blew it for Roddy, and nobody came. It was your wedding night.',
          need: { trait: { courage: [57, 100] } },
          moral: { id: 'ckHorn:own', a: 3, tr: { courage: 2, honesty: 1 }, npc: { ck_moira: 15, ck_barney: 20 }, note: 'Told Conch Key’s horn-warden that the night nobody answered Barney Pye’s three short was her own wedding.' },
          effect: (g) => g.setFlag(HORN, 'own'), next: 'ho1',
        },
      ],
    }),
    ht1: n('Barney. Of all of them.', { next: 'ht2' }),
    ht2: narr('Moira takes the mouthpiece off the horn and keeps it in her apron. Barney isn’t at the fire that night, or the next.', { effect: finish(HORN, 60) }),
    hk1: n('Children. I’ll skin them. Thank you.', { next: 'hk2' }),
    hk2: narr('Barney Pye nods to you from his boat as you pass. He doesn’t say anything. He doesn’t need to.', { effect: finish(HORN, 50) }),
    ho1: narr('Moira says nothing for a long time. Then she unfolds her arms and walks down the beach to Barney’s boat.', { next: 'ho2' }),
    ho2: narr('That night at the fire she stands up and says it out loud. By morning there’s a rota for the horn. Her name is first on it.', { effect: finish(HORN, 80) }),

    sc1: n('Tibby sent you about the shell. It’s cracked right across. One good storm and it comes down on whoever’s in it.', { next: 'sc2' }),
    sc2: n('I’ll not have a child crushed under a dead turtle for the sake of a story. It comes down tomorrow.', {
      options: [
        {
          text: 'You’re right. Break it up before it falls.',
          moral: { id: 'ckShell:break', tr: { honesty: 1 }, npc: { ck_moira: 10, ck_tibby: -20 } },
          effect: (g) => g.setFlag(SHELL, 'break'), next: 'sb1',
        },
        {
          text: 'There’s a wreck’s spar on the tide line. I’ll drag it up and prop it.',
          effect: (g) => g.setStage(SHELL, 'spar'), next: 'ss1',
        },
        {
          text: 'Your name’s in it, Moira. Scratched next to Rod Pye’s.',
          need: { trait: { compassion: [57, 100] } },
          moral: { id: 'ckShell:names', a: 3, tr: { compassion: 2 }, npc: { ck_moira: 20, ck_tibby: 20 }, note: 'Showed Conch Key’s horn-warden her own name, carved as a child inside the big turtle shell she meant to break up.' },
          effect: (g) => g.setFlag(SHELL, 'names'), next: 'sn1',
        },
      ],
    }),
    ss1: n('If you can shift that spar on your own, I’ll eat it. Go on, then.'),
    sp1: n('You shifted it. On your own. Well.', {
      options: [{
        text: 'It’ll hold. The children keep their den.',
        moral: { id: 'ckShell:prop', tr: { generosity: 1, courage: 1 }, npc: { ck_moira: 5, ck_tibby: 20 } },
        effect: (g) => g.setFlag(SHELL, 'prop'), next: 'sp2',
      }],
    }),
    sp2: narr('Moira walks round the shell twice, kicks the spar, and grunts. That evening the children are back inside it.', { effect: finish(SHELL, 60) }),
    sb1: narr('In the morning they break the shell up with mallets. Tibby keeps the piece with the names on it, and won’t speak to anyone.', { effect: finish(SHELL, 50) }),
    sn1: n('My name. I was eight. Rod Pye held the knife steady for me.', { next: 'sn2' }),
    sn2: narr('Moira goes down to the shell alone. When she comes back she sends for Barney Pye and a saw, and they prop it together.', { effect: finish(SHELL, 70) }),
    sW: n((g) => (at(g, SHELL) === 'spar' ? 'The spar’s on the tide line, by the shell. It’s still there. So’s my supper bet.' : 'Tibby Morley’s been in that shell since dawn. I can hear her from here.')),
    after: n((g) => {
      const h = g.flag(HORN);
      if (h === 'own') return 'There’s a name on the horn rota every night now. Nobody will ever blow three short on this key and not be heard.';
      if (h === 'told') return 'The mouthpiece is in my apron. Barney can ask me for it. He hasn’t.';
      return 'Quiet nights. That’s all I ask of this key.';
    }),
  },
};

// ================================================================ Three Short

const barney: DialogueTree = {
  start: (g) => (at(g, HORN) === 'barney' ? 'b1' : at(g, HORN) === 'done' ? 'after' : 'b0'),
  nodes: {
    b0: n('Barney Pye. If you’re after fish, you’re late.'),
    b1: narr('A grey, weathered man sitting on the gunwale of his boat with a cold pipe, looking out at the reef.', { next: 'b2' }),
    b2: n('Sal told you. She would. I blew it.', { next: 'b3' }),
    b3: n('Eleven years ago Roddy’s boat went over on that reef at dusk. I blew three short until my lips bled. Nobody came. Only Sal, and she can’t run.', { next: 'b4' }),
    b4: n('They were all at Moira Gage’s wedding with the fiddles going. Roddy was in the water an hour.', { next: 'b5' }),
    b5: n('Last night I wanted to know if they’d come now. They came. Four minutes. Moira first, in her nightdress. Tell her whatever you like.', { effect: (g) => g.setStage(HORN, 'choose') }),
    after: n((g) => {
      const f = g.flag(HORN);
      if (f === 'own') return 'She came down the beach to me. Stood there. Said she’d heard it that night and thought it was the fiddles. Eleven years.';
      if (f === 'told') return 'She’s got the mouthpiece. Fair enough. I know now they’ll come. That’s all I wanted.';
      return 'Children, you told her. Thank you. I’ll not do it again. I don’t need to.';
    }),
  },
};

const salNodes: Record<string, DNode> = {
  ckh1: n('Three short. I heard it. I’ve heard that horn every night of my life, and I know every breath on this key.', { next: 'ckh2' }),
  ckh2: n('That was Barney Pye. Same breath as eleven years ago, the last time. I was the only one who came down then.', { next: 'ckh3' }),
  ckh3: n('Go easy on him. He’s at his boat, mending nothing.', { effect: (g) => g.setStage(HORN, 'barney') }),
};

// ================================================================ The Den

const tibby: DialogueTree = {
  start: (g) => {
    const s = at(g, SHELL);
    if (!s) return 't1';
    if (s === 'done') return 'after';
    return 'tW';
  },
  nodes: {
    t1: narr('A girl sitting cross-legged in the mouth of the great shell with her arms round her knees, as if she means to stay.', { next: 't2' }),
    t2: n('Tibby Morley. Moira Gage says the shell comes down tomorrow. She says it’s cracked and it’ll fall on us.', { next: 't3' }),
    t3: n('It’s our den. It’s been everybody’s den. Go inside and look, and then go and tell her.', {
      options: [{ text: 'I’ll look.', effect: (g) => g.setStage(SHELL, 'shell') }, { text: 'Not now.' }],
    }),
    tW: n((g) => {
      const s = at(g, SHELL);
      if (s === 'shell') return 'Inside. Mind your head. Look at the roof.';
      if (s === 'spar') return 'That spar? It took six men to bring it up the beach the last time. Good luck.';
      return 'Moira’s at the fire. She’s always at the fire.';
    }),
    after: n((g) => {
      const f = g.flag(SHELL);
      if (f === 'break') return 'I kept the piece with the names. Moira asked to see it. I said no.';
      if (f === 'prop') return 'There’s a spar holding the roof up now. We hang our coats on it.';
      return 'Moira came and sat in the den. She’s too big. She stayed anyway, and showed me her name.';
    }),
  },
};

// ================================================================ The quests

const quests: Record<string, QuestDef> = {
  [HORN]: {
    id: HORN, name: 'Three Short', region: 'keys', depth: 'quest',
    notes: (g, s) => {
      if (s === 'horn') return 'Somebody blew three short on Conch Key’s turtle horn last night, a boat in trouble, and there was no boat. Moira Gage wants to know who. Look at the horn.';
      if (s === 'sal') return 'Pipe ash knocked out on the horn post, still fresh. Sal Mudge hears everything on Conch Key. Ask her.';
      if (s === 'barney') return 'Sal knows the breath: Barney Pye, the same as eleven years ago. He’s at his boat.';
      if (s === 'choose') return 'Barney blew it to see if the key would come. Eleven years ago they didn’t, for his brother Roddy. They were at Moira’s wedding. Go back to Moira.';
      const f = g.flag(HORN);
      return f === 'told' ? 'You told Moira it was Barney Pye. She took the mouthpiece off the horn.'
        : f === 'kept' ? 'You told Moira it was children. Barney Pye won’t blow it again.'
        : 'You told Moira what night it was eleven years ago. There’s a rota for the horn now, and her name is first.';
    },
    objectives: (_g, s) => (s === 'horn' ? [{ text: 'Look at the turtle horn above the beach', marker: 'ckHornPost' }]
      : s === 'sal' ? [{ text: 'Ask Sal Mudge', marker: 'sal_mudge' }]
      : s === 'barney' ? [{ text: 'Find Barney Pye at his boat', marker: 'ck_barney' }]
      : s === 'choose' ? [{ text: 'Go back to Moira Gage', marker: 'ck_moira' }] : []),
    marks: (_g, s): Marks => (!s ? { ck_moira: '!' } : s === 'sal' ? { sal_mudge: '?' } : s === 'barney' ? { ck_barney: '?' } : s === 'choose' ? { ck_moira: '?' } : {}),
    walk: { cast: ['ck_moira', 'ck_barney', 'sal_mudge'] },
  },
  [SHELL]: {
    id: SHELL, name: 'The Den', region: 'keys', depth: 'quest',
    notes: (g, s) => {
      if (s === 'shell') return 'Moira Gage means to break up the big turtle shell on Conch Key before its crack brings it down on a child. Tibby Morley says go inside and look first.';
      if (s === 'moira') return 'The crack is real. Inside, sixty years of children’s names are scratched into the shell, MOIRA and ROD PYE among them. Talk to Moira at the fire.';
      if (s === 'spar') return 'You told Moira you’d prop the shell with the wreck’s spar on the tide line. Drag it up.';
      if (s === 'propped') return 'The spar is under the shell. Tell Moira.';
      const f = g.flag(SHELL);
      return f === 'break' ? 'The big shell was broken up. Tibby kept the piece with the names.'
        : f === 'prop' ? 'You propped the big shell with a wreck’s spar. The children kept their den.'
        : 'Moira saw her own name in the shell, and propped it with Barney Pye.';
    },
    objectives: (_g, s) => (s === 'shell' ? [{ text: 'Look inside the big shell', marker: 'ckShellCrack' }]
      : s === 'moira' ? [{ text: 'Talk to Moira Gage', marker: 'ck_moira' }]
      : s === 'spar' ? [{ text: 'Drag the spar up to the shell', marker: 'ckSpar' }]
      : s === 'propped' ? [{ text: 'Tell Moira Gage', marker: 'ck_moira' }] : []),
    marks: (_g, s): Marks => (!s ? { ck_tibby: '!' } : s === 'moira' || s === 'propped' ? { ck_moira: '?' } : {}),
    walk: { cast: ['ck_tibby', 'ck_moira'] },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'ckHornPost', x: HORN_LOOK.x, z: HORN_LOOK.z, label: 'Look at the horn', radius: 2.4, look: 'none',
    when: (g) => at(g, HORN) === 'horn',
    use: (g) => { g.setStage(HORN, 'sal'); g.toast('The mouthpiece is still wet. Pipe ash knocked out on the post below it, fresh, and nobody’s sitting here.'); } },
  { land: 'morrow', id: 'ckShellCrack', x: SHELL_LOOK.x, z: SHELL_LOOK.z, label: 'Look inside the shell', radius: 3, look: 'none',
    when: (g) => at(g, SHELL) === 'shell',
    use: (g) => { g.setStage(SHELL, 'moira'); g.toast('A crack runs right across the roof. Under it, sixty years of names scratched into the bone. MOIRA, in big letters. ROD PYE beside it.'); } },
  { land: 'morrow', id: 'ckSpar', x: SPAR.x, z: SPAR.z, label: 'Drag the spar up', radius: 2.4, look: 'none',
    when: (g) => at(g, SHELL) === 'spar',
    use: (g) => { g.setStage(SHELL, 'propped'); g.toast('It takes an hour and most of your skin. The spar goes in under the crack, and the shell settles on it.'); } },
];

const L = { skin: '#b07a50', eyes: '#3a2a1e', boots: '#2a2018' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'ck_moira', name: 'Moira Gage', title: 'Keeps the horn, Conch Key', look: { ...L, frame: 'f', hair: '#8a7a6a', hairStyle: 4, tunic: '#4a6a6a', trim: '#e0d4b0', trousers: '#3a4a4a', lashes: true, build: 1.2, age: 0.5 },
    schedule: [{ from: 6, to: 22, at: [MOIRA.x, MOIRA.z], face: [T.x + 6.5, T.z + 6.5], anim: 'idle' }], barks: ['Quiet nights.', 'Four minutes.'] },
  { land: 'morrow', id: 'ck_barney', name: 'Barney Pye', title: 'Fisherman, Conch Key', look: { ...L, hair: '#b0a8a0', hairStyle: 1, facial: 4, tunic: '#6a5a4a', trim: '#2a2a2a', trousers: '#3a3a3a', hat: 'straw', build: 0.9, age: 0.65 },
    schedule: [{ from: 6, to: 21, at: [BARNEY.x, BARNEY.z], face: [BARNEY.x + 2, BARNEY.z + 4], anim: 'seated' }], barks: ['The reef.', 'Late for fish.'] },
  { land: 'morrow', id: 'ck_tibby', name: 'Tibby Morley', title: 'Nine, Conch Key', look: { ...L, frame: 'f', hair: '#c8a870', hairStyle: 2, tunic: '#d8a848', trim: '#2a6a7a', trousers: '#5a4a3a', lashes: true, freckles: true, build: 0.6, height: 0.7, age: 0.06 },
    schedule: [{ from: 8, to: 20, at: [TIBBY.x, TIBBY.z], face: [SHELL_AT.x, SHELL_AT.z], anim: 'seated' }], barks: ['Our den.', 'Mind your head.'] },
];

export const CONCH_TALES: RegionContent = {
  id: 'conchTales',
  npcs: NPCS,
  dialogue: { ck_moira: moira, ck_barney: barney, ck_tibby: tibby },
  quests,
  things,
  hooks: (D) => {
    hook(D, 'sal_mudge', (g) => (at(g, HORN) === 'sal' ? 'ckh1' : undefined), salNodes);
  },
};
