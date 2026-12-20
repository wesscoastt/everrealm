import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { AnimState } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { at, killed, type Marks } from './kit';
import type { RegionContent } from './types';
import { STAIR } from '../../world/serra';
import { lqAt, lqHall, LQ_FLOOR } from '../../world/longQuiet';
import { GERRIT, KIT, MOLL, PIET, SENNET, WEND } from './actSeven';

// LANDFALL, the main story's seventh act, continued (docs/STORY_PLAN.md, "Act VII. Landfall, as built"): the Long
// Quiet, the Far Folk's ship, on the east down above Stair (world/longQuiet.ts), and the ledgers out of Stair's fire.
//
//   LV    The Landing Ground (storyLanding): first light. A ship on the down, pale and ribbed, steam still coming off
//         her, and three of the brood on her back, tearing at one of her halls. Drive them off. In the broken hall,
//         Tavet, its pilot, is pinned under a fallen rib and won't be lifted until her three people are carried out.
//         At the stern Ammet, the ship's elder, comes out onto the grass. She looks at Wend a long time and takes her
//         hand. Then she hears Sennet's name and goes still.
//   LVI   The Crossing Roll (storyCrossingRoll): the bow hall's far wall is grown with the names of everyone who has
//         died on the crossing. Sennet's is on it, with his mother's: the fourth sounding, a boat sent down ahead to
//         look for the green, lost sixty years ago. He asks you whether to have it taken off (flag sennetRoll: 'off',
//         'wait' or 'his'; Act IX decides). Ammet says why they came: a green light under Serra, a lamp left in a
//         window, that flared last spring. A thousand years ago one of their ships went down toward it and was never
//         heard from.
//   LVII  A Letter of Credit (storyLetterCredit): the chapel at the top of Stair is a hospital. The Corvo's ledgers,
//         read on its steps with Piet (or with Gerrit, if Piet died at Stair): every loan on the coast called in the
//         same week, on a letter from the partners at Ambry, to meet a letter of credit drawn by the Hill Works. They
//         lay pipe under the Hill.
//
// Elf players: Ammet knows them for one of her own at sight, and asks which sounding they came down in.

const LANDING = 'storyLanding', ROLL = 'storyCrossingRoll', CREDIT = 'storyLetterCredit';
const ACT = 'Landfall';

const ld = (g: GameApi) => at(g, LANDING);
const rl = (g: GameApi) => at(g, ROLL);
const cr = (g: GameApi) => at(g, CREDIT);
const elf = (g: GameApi) => g.race?.() === 'elf';
const carried = (g: GameApi) => g.flag('stairCarried') as 'piet' | 'moll' | undefined;
const pietLives = (g: GameApi) => carried(g) === 'piet';

/** Whoever walks with you, a line each when it matters (the scene skips it with nobody beside you). */
function comp(g: GameApi, lines: Partial<Record<'wenna' | 'ottilie' | 'tam' | 'wat', string>>): string {
  const c = g.compActive() as keyof typeof lines | null;
  return (c && lines[c]) || '';
}

// ================================================================ Where things are

/** Off the stern, on the grass, where the way in is. */
const STERN = lqAt(-74, 0);
const TV = lqHall('tavet'), RL = lqHall('roll');
/** A point in a hall: `along` its length (outward from the keel), `across` it. */
const inHall = (h: ReturnType<typeof lqHall>, along: number, across: number) => ({ x: h.x + h.dx * along - h.dz * across, z: h.z + h.dz * along + h.dx * across });
const Y = LQ_FLOOR;
/** The Crossing Roll, the bow hall's far wall, and where you stand to read it. */
const ROLL_AT = inHall(RL, RL.hall.a - 2.6, 0);

/** The top of Stair: the chapel (world/sites.ts buildStair, a house at SX + 9, T + 24, its door west) and the yard south of it. */
const SX = STAIR.x;
const CHAPEL = { x: SX + 15.5, z: 4921.5 };
const YARD = { x: SX + 15.5, z: 4929.5 };

// ================================================================ The people

const AMMET = { race: 'elf', marks: '#c8b8f0', skin: '#e4dcd8', hair: '#ecebf2', hairStyle: 16, eyes: '#b8c8f0', tunic: '#c8c4d4', trim: '#7a7a9a', shirt: '#e8e6ee', trousers: '#5a5a72', boots: '#3a3a4a', cape: '#8a8ea8', frame: 'f', lashes: true, build: 0.9, age: 0.9 } as Appearance;
const TAVET = { race: 'elf', marks: '#9ee0ee', skin: '#d8c4bc', hair: '#6a2e22', hairStyle: 17, eyes: '#a8e8e0', tunic: '#3e5262', trim: '#bfe8ee', shirt: '#d8e4e8', trousers: '#2e3a46', boots: '#262c34', frame: 'f', lashes: true, build: 0.98, age: 0.38 } as Appearance;
const CALLET = { race: 'elf', marks: '#a8f0c8', skin: '#e0d0c4', hair: '#d8d0b8', hairStyle: 16, eyes: '#a8f0c8', tunic: '#5a6a5a', trim: '#c8e8d0', trousers: '#3a4038', boots: '#2a2e2a', build: 0.95, age: 0.3 } as Appearance;
const OSKA = { race: 'elf', marks: '#f0c8e0', skin: '#c8a89c', hair: '#1e2230', hairStyle: 17, eyes: '#e0c8f0', tunic: '#6a5a72', trim: '#e8d8f0', trousers: '#3a3446', boots: '#2a2630', frame: 'f', lashes: true, build: 0.92, age: 0.5 } as Appearance;
const PELL = { race: 'elf', marks: '#f0c8e0', skin: '#c8a89c', hair: '#2a2e3e', hairStyle: 16, eyes: '#e0c8f0', tunic: '#4a5a6e', trim: '#c8e0e8', trousers: '#2e3440', boots: '#262a30', build: 0.66, age: 0.1 } as Appearance;
const ANKE = { skin: '#e0b898', hair: '#8a6a4a', hairStyle: 5, eyes: '#4a5a6a', tunic: '#3a3a48', trim: '#d8d4cc', shirt: '#e8e2d4', trousers: '#2a2a30', boots: '#1e1a16', frame: 'f', build: 0.95, age: 0.55 } as Appearance;
const BRAM = { skin: '#d8a882', hair: '#5a4a3a', hairStyle: 3, facial: 1, eyes: '#4a3a2a', tunic: '#6a5a4a', trim: '#8a7a5a', trousers: '#3a3028', boots: '#2a2018', build: 1.1, age: 0.5 } as Appearance;
const LIJN = { skin: '#e8c4a0', hair: '#c89a5a', hairStyle: 6, eyes: '#5a6a7a', tunic: '#7a4a4a', trim: '#d8cdb0', trousers: '#3a3028', boots: '#2a2018', frame: 'f', build: 0.88, age: 0.2 } as Appearance;

type P = { x: number; z: number };
const npc = (id: string, name: string, title: string, look: Appearance, p: P, face: P, when: (g: GameApi) => boolean, anim: AnimState = 'idle', y?: number) =>
  ({ land: 'serra' as const, id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z] as [number, number], face: [face.x, face.z] as [number, number], anim, ...(y === undefined ? {} : { y }) }], barks: [] as string[], when });

// Who is where, chapter by chapter
const atShip = (g: GameApi) => ['walk', 'brood', 'hall', 'carry', 'step'].includes(ld(g) ?? '');
const inTavetHall = (g: GameApi) => ld(g) === 'hall' || ld(g) === 'carry';
/** Ammet, Tavet and Sennet stay aboard once the roll is read: the ship stays on the down for good. */
const aboard = (g: GameApi) => !!rl(g);
const hospital = (g: GameApi) => !!cr(g) && cr(g) !== 'done';
const stayed = (g: GameApi) => cr(g) === 'done';
const out = (n: 1 | 2 | 3) => (g: GameApi) => (inTavetHall(g) && !!g.flag('a8C' + n)) || ld(g) === 'step' || (ld(g) === 'done' && !rl(g));
const inside = (n: 1 | 2 | 3) => (g: GameApi) => inTavetHall(g) && !g.flag('a8C' + n);
const allOut = (g: GameApi) => !!(g.flag('a8C1') && g.flag('a8C2') && g.flag('a8C3'));

// ================================================================ LV. The Landing Ground

const wendShip: DialogueTree = {
  start: (g) => (ld(g) === 'brood' || ld(g) === 'walk' ? 'w1' : ld(g) === 'step' ? 'w3' : 'w2'),
  nodes: {
    w1: { text: 'Three on her back. Get them off her and I\'ll take any that come down at me.' },
    w2: { text: 'Somebody\'s calling in there. Go on. I\'ll watch the sky.' },
    w3: { text: 'Somebody\'s coming out. Stand where they can see your hands.' },
  },
};

const sennetShip: DialogueTree = {
  start: (g) => (ld(g) === 'step' ? 's3' : ld(g) === 'hall' || ld(g) === 'carry' ? 's2' : 's1'),
  nodes: {
    s1: { text: 'Put your hand on her. Go on. She\'s warm the way an animal is warm.' },
    s2: { text: 'I know this smell. I couldn\'t tell you how I know it.' },
    s3: { text: 'My hands won\'t keep still. Is that usual? I don\'t know what\'s usual any more.' },
  },
};

const tavetPinned: DialogueTree = {
  start: (g) => (ld(g) !== 'carry' ? 't3' : allOut(g) ? 't5' : g.flag('a8tT') ? 't3' : 't1'),
  nodes: {
    t1: { text: (g) => (elf(g) ? 'You\'ve got our face, and their clothes. Never mind. Listen to me.' : 'You\'re not ours. You\'re from here. Never mind. Listen to me.'), next: 't2' },
    t2: {
      text: 'Callet, Oska and Pell. They can\'t walk. Take them out first.',
      options: [
        { text: 'And you?', next: 't3' },
        { text: 'I\'ll get them out.', effect: (g) => g.setFlag('a8tT', 1) },
      ],
    },
    t3: { text: 'The rib\'s on my legs, not my chest. I can wait. They can\'t.', effect: (g) => g.setFlag('a8tT', 1) },
    t5: {
      text: 'All three? Then me. Lift it from the narrow end. It\'s lighter there.',
      options: [{ text: 'Lift the rib.', next: 't6' }, { text: 'In a moment.' }],
    },
    t6: { text: 'There. Oh, there. I\'m Tavet. I was this hall\'s pilot. I didn\'t bring it down well.', next: 't7', effect: (g) => g.setStage(LANDING, 'step') },
    t7: { text: 'Help me out to the others. The elder will want to see who did this.' },
  },
};

const wounded = (n: 1 | 2 | 3, lines: { hurt: string; lift: string; after: (g: GameApi) => string }): DialogueTree => ({
  start: (g) => (g.flag('a8C' + n) || ld(g) !== 'carry' ? 'after' : 'hurt'),
  nodes: {
    hurt: { text: lines.hurt, options: [{ text: lines.lift, next: 'lift' }, { text: 'In a moment.' }] },
    lift: { text: 'Out through the break in the wall, over the shards, onto the grass by the stern.', speaker: 'narrator', effect: (g) => g.setFlag('a8C' + n, 1) },
    after: { text: lines.after },
  },
});

const callet = wounded(1, {
  hurt: 'My leg won\'t take me. I\'m sorry. I\'m heavier than I look.',
  lift: 'Get him across your shoulders and carry him out.',
  after: () => 'It hurts less with the sky over it. Thank you.',
});
const oska = wounded(2, {
  hurt: 'I can\'t see. Dust in my eyes, or worse. Is Pell out? Tell me Pell\'s out.',
  lift: 'Take her arm and lead her out.',
  after: (g) => (g.flag('a8C3') ? 'Pell\'s here. I can hear him breathing. Thank you.' : 'Pell\'s still in there. Please. He\'s only small.'),
});
const pell = wounded(3, {
  hurt: 'Mother said not to move. I didn\'t move. Are the black ones gone?',
  lift: 'Pick him up and carry him out.',
  after: () => 'I didn\'t move, Mother. Not once.',
});

const ammetStern: DialogueTree = { start: () => 'x', nodes: { x: { text: 'Come to the bow hall when you\'re ready. Bring the old man. Gently.' } } };
const tavetOut: DialogueTree = { start: () => 'x', nodes: { x: { text: 'The elder\'s coming. Don\'t bow. She hates it.' } } };

// ================================================================ LVI. The Crossing Roll

const ammetRoll: DialogueTree = {
  start: (g) => (rl(g) === 'ammet' ? 'a1' : rl(g) === 'sennet' ? 'r2' : rl(g) === 'done' ? 'z1' : 'r1'),
  nodes: {
    r1: { text: 'The fourth sounding. Fourth line up from the floor, on the left. Read it.' },
    r2: { text: 'Talk to him. I\'ve said all I know how to.' },
    a1: { text: 'You\'ll want to know why we came. Everyone on that down wants to, and nobody\'s asked.', next: 'a2' },
    a2: { text: 'Your ground shines. From out there, there\'s a green light under this land. Like a lamp left in a window.', next: 'a3' },
    a3: { text: 'Our world went cold. When your world goes cold, you go looking for a lamp.', next: 'a4' },
    a4: {
      text: 'Ask what you like. I\'ll answer what I can.',
      options: [
        { text: 'Was anyone here before you?', next: 'a5' },
        { text: 'Why now?', next: 'a7' },
        { text: 'Sennet is old. He came down sixty years ago.', next: 'a9' },
        { text: 'What will you do now?', next: 'a11' },
      ],
    },
    a5: { text: 'A thousand years ago one of our ships turned toward that light and went down to it.', next: 'a6' },
    a6: { text: 'We never heard from it again. We\'ve looked ever since. That\'s what the soundings were for.', next: 'a4' },
    a7: { text: 'Last spring the light flared. Brighter than in all the time we\'ve watched it. So we turned toward it.', next: 'a8' },
    a8: {
      text: 'You look as if that means something.',
      options: [
        { text: 'The dragon under Ambry woke last spring.', next: 'a8b' },
        { text: 'Go on.', next: 'a4' },
      ],
    },
    a8b: { text: 'Then the light and your dragon are one story. I\'d like to know how. So would you, I think.', next: 'a4' },
    a9: { text: 'Sixty years. They were aimed at the green and came down in your north. Aboard, he\'d be young still.', next: 'a10' },
    a10: { text: 'Or the ground is only honest, and we\'re the strange ones. Ask me again in a year.', next: 'a4' },
    a11: { text: 'Mend Tavet\'s hall. Bury our dead in your ground, if your reeve will let us. Then see.', next: 'a12' },
    a12: { text: 'Go and see to your people at Stair. You\'ll find the way back here. Everyone does, now.', effect: (g) => g.setStage(ROLL, 'done') },
    z1: { text: (g) => (elf(g) ? 'You come and stand by the roll when you think nobody\'s looking. Everybody does.' : 'Tavet\'s hall is closing over. She grows back slowly, but she grows.') },
  },
};

const sennetRoll: DialogueTree = {
  start: (g) => (rl(g) === 'sennet' ? 's1' : rl(g) === 'done' || rl(g) === 'ammet' ? 'z1' : 'r1'),
  nodes: {
    r1: { text: 'Read it for me. I can\'t. Not the letters. I can\'t make myself look.' },
    s1: { text: 'Hessa. Ammet says she was the pilot. My mother.', next: 's2' },
    s2: { text: 'When I was small I had a word for the first light of the morning. Hessa. I thought that\'s what it meant.', next: 's3' },
    s3: { text: 'The other four, I don\'t remember at all. The shepherd only ever found me.', next: 's4' },
    s4: {
      text: 'Ammet says a name comes off the wall when the one it belongs to asks. Should I ask?',
      options: [
        { text: 'Ask. You\'re alive. It isn\'t yours.', next: 's5' },
        { text: 'Not yet. Find out who you are to them first.', next: 's6' },
        { text: 'That\'s for you to say, not me.', next: 's7' },
      ],
    },
    s5: { text: 'Alive. Yes. Though if mine comes off, she\'s up there by herself.', effect: (g) => { g.setFlag('sennetRoll', 'off'); g.setStage(ROLL, 'ammet'); } },
    s6: { text: 'I\'ve been nobody\'s for sixty years. I can be patient a little longer.', effect: (g) => { g.setFlag('sennetRoll', 'wait'); g.setStage(ROLL, 'ammet'); } },
    s7: { text: 'That\'s what Ilse would say. She\'d be right, and I\'d hate it.', effect: (g) => { g.setFlag('sennetRoll', 'his'); g.setStage(ROLL, 'ammet'); } },
    z1: { text: (g) => (g.flag('sennetRoll') === 'off' ? 'I haven\'t asked yet. I stand here every morning meaning to.' : 'I come and look at it in the mornings. Hessa. The first light.') },
  },
};

const tavetRoll: DialogueTree = {
  start: () => 't1',
  nodes: {
    t1: { text: 'You lifted the rib. I\'ve told everyone. Some of them twice.', next: 't2' },
    t2: {
      text: 'What is it?',
      options: [
        { text: 'You speak our language well.', next: 't3' },
        { text: 'What were those black things to you?', next: 't4' },
        { text: 'Goodbye, Tavet.' },
      ],
    },
    t3: { text: 'We\'ve listened to you a hundred years. The soundings did. Mostly we learned your songs, so I talk like a ballad.', next: 't2' },
    t4: { text: 'Nothing. We\'d never seen them. They came up at us before we\'d stopped, as if they\'d been waiting.', next: 't2' },
  },
};

// ================================================================ LVII. A Letter of Credit

const pietBooks: DialogueTree = {
  start: (g) => (cr(g) === 'talk' ? 'p1' : cr(g) === 'done' ? 'z1' : 'b1'),
  nodes: {
    b1: { text: 'Read them. Loan book, letter book, cash book. I\'ve read them till the numbers move. I need somebody else\'s eyes.' },
    p1: { text: 'You\'ve seen it, then. The Hill Works. Three hundred letters, and I never once asked what for.', next: 'p2' },
    p2: { text: 'Every bank in Ambry called in what it was owed, in the same week, to pay a company that lays pipe.', next: 'p3' },
    p3: {
      text: 'Hot water, up out of the Hill, sold to the forges. That\'s what they say the pipe is for.',
      options: [
        { text: 'The dragon woke the same spring.', next: 'p4' },
        { text: 'Who are the Hill Works?', next: 'p5' },
        { text: 'What will you do?', next: 'p6' },
      ],
    },
    p4: { text: 'Yes. I keep putting the two dates side by side. Then I take them apart again.', next: 'p3' },
    p5: { text: 'A company on paper, in Ambry. Its partners are the Corvo\'s partners. I don\'t know who else.', next: 'p3' },
    p6: { text: 'Copy every page, twice. Go to Ambry and find out what the pipe is for. Somebody there signed that letter.', effect: (g) => g.setStage(CREDIT, 'done') },
    z1: { text: 'Second copy\'s nearly done. Anke says I\'ll go blind. I\'ve told her it\'ll be worth it.' },
  },
};

const gerritBooks: DialogueTree = {
  start: (g) => (cr(g) === 'talk' && !pietLives(g) ? 'g1' : cr(g) === 'done' ? 'z1' : pietLives(g) ? 'b2' : 'b1'),
  nodes: {
    b1: { text: 'Piet Hoek pushed that sack out under the beam. Last thing he did. Read it. I have, and I want to be wrong.' },
    b2: { text: 'Piet\'s on the steps with his books. He hasn\'t slept. Read them with him. He won\'t stop till somebody does.' },
    g1: { text: 'Every boat on this coast called in the same week. On a letter from Ambry. To pay the Hill Works.', next: 'g2' },
    g2: { text: 'Moll says the Hill Works lay pipe under the Hill. Hot water up out of the ground, sold to the forges.', next: 'g3' },
    g3: {
      text: 'Pipe. My town\'s boats went to pay for pipe.',
      options: [
        { text: 'The dragon woke the same spring.', next: 'g4' },
        { text: 'What will you do?', next: 'g5' },
      ],
    },
    g4: { text: 'Don\'t say that where Moll can hear. She\'ll walk to Ambry and set fire to somebody.', next: 'g3' },
    g5: { text: 'Count. A hundred and thirty-five still to find. Go to Ambry. Somebody there signed that letter.', effect: (g) => g.setStage(CREDIT, 'done') },
    z1: { text: (g) => (pietLives(g) ? 'Ninety-one found. Forty-four to go. I don\'t write anybody dead till I\'ve looked.' : 'Ninety-one found. Forty-four to go. Piet\'s on it. Found, under the beam. I wrote that one myself.') },
  },
};

// ================================================================ The quests

const QUESTS: Record<string, QuestDef> = {
  [LANDING]: {
    id: LANDING, name: 'The Landing Ground', story: { chapter: 55, title: 'The Landing Ground', act: ACT }, next: [ROLL, 'roll'],
    notes: (_g, s) => {
      if (s === 'walk') return 'A light came down on the east down above Stair in the night. Wend and Sennet have gone ahead to it.';
      if (s === 'brood') return 'It\'s a ship. Pale and ribbed, longer than Stair\'s quay, lying on the down with steam coming off it. Three of the Old Mother\'s brood are on it, tearing at one of its halls.';
      if (s === 'hall') return 'The brood are off the ship. Somebody is calling from inside the hall they broke open.';
      if (s === 'carry') return 'Inside the broken hall, a woman called Tavet is pinned under a fallen rib. She won\'t be lifted until her three people are carried out.';
      if (s === 'step') return 'Tavet is free, and her people are out on the grass. Somebody is coming out of the ship.';
      return 'The ship is the Long Quiet. Her people came across the dark to this land. Their elder, Ammet, took Wend\'s hand, and went still when she heard Sennet\'s name.';
    },
    objectives: (g, s) => {
      if (s === 'walk') return [{ text: 'Go to the east down, where the light came down', marker: 'a8_wend' }];
      if (s === 'brood') return [{ text: `Drive the brood off the ship (${Math.min(3, killed(g, 'a8Brood'))}/3)` }];
      if (s === 'hall') return [{ text: 'Go into the broken hall', marker: 'a8HallIn' }];
      if (s === 'carry') return [
        { text: 'Carry Callet out', marker: 'a8_callet', done: !!g.flag('a8C1') },
        { text: 'Lead Oska out', marker: 'a8_oska', done: !!g.flag('a8C2') },
        { text: 'Carry Pell out', marker: 'a8_pell', done: !!g.flag('a8C3') },
        ...(allOut(g) ? [{ text: 'Lift the rib off Tavet', marker: 'a8_tavet' }] : []),
      ];
      if (s === 'step') return [{ text: 'Go out to the stern', marker: 'a8_tavet_out' }];
      return [];
    },
    marks: (g, s): Marks => {
      if (s === 'carry') return {
        ...(g.flag('a8C1') ? {} : { a8_callet: '?' as const }),
        ...(g.flag('a8C2') ? {} : { a8_oska: '?' as const }),
        ...(g.flag('a8C3') ? {} : { a8_pell: '?' as const }),
        ...(allOut(g) || !g.flag('a8tT') ? { a8_tavet: '!' as const } : {}),
      };
      return {};
    },
    advance: (g, s) => {
      if (s === 'brood' && killed(g, 'a8Brood') >= 3) return 'hall';
      if (s === 'hall' && g.compNear(TV.x, TV.z, 7)) return 'carry';
      return null;
    },
    walk: {
      cast: ['a8_wend', 'a8_sennet', 'a8_tavet', 'a8_callet', 'a8_oska', 'a8_pell', 'a8_ammet'],
      auto: { walk: 'brood', brood: 'hall', hall: 'carry', step: 'done' },
      from: { quests: { storyCamp6: 'done', storyStair: 'done', storyLight: 'done', [LANDING]: 'walk' }, flags: { stairCarried: 'piet' } },
    },
  },
  [ROLL]: {
    id: ROLL, name: 'The Crossing Roll', story: { chapter: 56, title: 'The Crossing Roll', act: ACT }, next: [CREDIT, 'word'],
    notes: (g, s) => {
      if (s === 'roll') return 'Ammet, the Long Quiet\'s elder, has asked Sennet and me to the bow hall. There\'s something on its wall.';
      if (s === 'read') return 'The bow hall\'s far wall is the Crossing Roll: the names of everyone who has died on the crossing, grown into the ship. Ammet wants me to read the fourth sounding.';
      if (s === 'sennet') return 'Sennet\'s name is on the Crossing Roll, with his mother\'s. He came down in one of the ship\'s sounding boats sixty years ago, and they wrote him off.';
      if (s === 'ammet') return 'Ammet says she\'ll tell me why they came.';
      const said = g.flag('sennetRoll');
      return 'The Far Folk crossed the dark toward a green light under Serra. It flared last spring, when the dragon woke. A thousand years ago another of their ships went down toward it and was never heard from.'
        + (said === 'off' ? ' I told Sennet to have his name taken off the wall.' : said === 'wait' ? ' I told Sennet to wait.' : ' I told Sennet it was his to decide.');
    },
    objectives: (g, s) => {
      if (s === 'roll') return [{ text: 'Go to the bow hall of the Long Quiet', marker: 'a8_ammet_roll' }];
      if (s === 'read') return [{ text: 'Read the Crossing Roll', marker: 'a8Roll' }];
      if (s === 'sennet') return [{ text: 'Talk to Sennet', marker: 'a8_sennet_roll' }];
      if (s === 'ammet') return [{ text: 'Talk to Ammet', marker: 'a8_ammet_roll' }];
      return [];
    },
    marks: (_g, s): Marks => (s === 'sennet' ? { a8_sennet_roll: '?' } : s === 'ammet' ? { a8_ammet_roll: '?' } : {}),
    advance: () => null,
    walk: {
      cast: ['a8_ammet_roll', 'a8_sennet_roll', 'a8_tavet_roll'],
      auto: { roll: 'read' },
      from: { quests: { storyCamp6: 'done', storyStair: 'done', storyLight: 'done', [LANDING]: 'done', [ROLL]: 'roll' }, flags: { stairCarried: 'piet' } },
    },
  },
  [CREDIT]: {
    id: CREDIT, name: 'A Letter of Credit', story: { chapter: 57, title: 'A Letter of Credit', act: ACT }, next: ['storyWarmGround', 'road'],
    notes: (g, s) => {
      if (s === 'word') return `Gerrit Daal has sent word up the road: the chapel at the top of Stair is a hospital now, and the Corvo's ledgers came out of the fire.${pietLives(g) ? ' Piet Hoek wants somebody to read them with him.' : ' He wants somebody to read them.'}`;
      if (s === 'books') return 'The ledgers from the Corvo\'s office at Stair, laid out by the chapel: the loan book, the letter book and the cash book.';
      if (s === 'talk') return 'Every loan on the Shingle Coast was called in the same week, on a letter from Ambry, to meet one bill.';
      return 'Every bank in Ambry called in its loans in the same week, to pay the Hill Works, a company that lays pipe under the Hill. Hot water up out of the ground, they say, for the forges. The dragon woke the same spring.';
    },
    objectives: (g, s) => {
      if (s === 'word') return [{ text: 'Go to the chapel at the top of Stair', marker: 'a8_gerrit_top' }];
      if (s === 'books') return [
        { text: 'Read the loan book', marker: 'a8Loans', done: !!g.flag('a8L1') },
        { text: 'Read the letter book', marker: 'a8Letters', done: !!g.flag('a8L2') },
        { text: 'Read the cash book', marker: 'a8Cash', done: !!g.flag('a8L3') },
      ];
      if (s === 'talk') return [{ text: pietLives(g) ? 'Talk to Piet Hoek' : 'Talk to Gerrit Daal', marker: pietLives(g) ? 'a8_piet_top' : 'a8_gerrit_top' }];
      return [];
    },
    marks: (g, s): Marks => (s === 'talk' ? { [pietLives(g) ? 'a8_piet_top' : 'a8_gerrit_top']: '?' } : {}),
    advance: (g, s) => {
      if (s === 'word' && g.compNear(CHAPEL.x - 8, CHAPEL.z, 12)) return 'books';
      if (s === 'books' && g.flag('a8L1') && g.flag('a8L2') && g.flag('a8L3')) return 'talk';
      return null;
    },
    walk: {
      cast: ['a8_gerrit_top', 'a8_piet_top', 'a8_moll_top', 'a8_kit_top', 'a8_anke'],
      auto: { word: 'books' },
      from: { quests: { storyCamp6: 'done', storyStair: 'done', storyLight: 'done', [LANDING]: 'done', [ROLL]: 'done', [CREDIT]: 'word' }, flags: { stairCarried: 'moll' } },
    },
  },
};

// ================================================================ The ledgers

const LOANS = (g: GameApi) => `A long book bound in green cloth, the Corvo's crow stamped on the board. A page to every borrower on the coast.

The Vanders' boats, the Grey Gull and the Second Chance: forty marks at the spring rate. The Cran: two hundred, on the building. Moll Tarrow: twelve marks, on nets.${carried(g) === 'piet' ? ' Somebody has drawn a line under her name since.' : ''}

At the foot of every page, in the same hand, the same words: "Called. Whole sum, thirty days." The same date on every one, in the second week of last spring.

Not one of them was behind with a payment.`;

const LETTERS = `Piet Hoek's copies of every letter he sent, in a clerk's round hand. Three hundred and twelve letters in nine days, every one beginning "By instruction of the house at Ambry".

Pasted inside the front board is the instruction itself, on heavy Ambry paper:

"To every branch. Call everything that can be called. The house, with every other house in Ambry, has accepted a letter of credit drawn by the Hill Works, and it will be met in full by midsummer. Make no exceptions. The partners."`;

const CASH = (g: GameApi) => `The money that came in after the calls. Boats sold, nets sold, houses sold to the bank at the bank's price, line after line.

None of it stayed at Stair. Every week it went out again on the Ambry coach, in a single entry: "To the Hill Works, on account."

On the last page, in pencil, ${pietLives(g) ? 'Piet has' : 'somebody has'} added it all up, twice. Under the total is one word: "Pipe?"`;

// ================================================================ The content

export const ACT_SEVEN_B: RegionContent = {
  id: 'actSevenB',
  npcs: [
    // At the ship: Wend and Sennet off the stern, the brood's work in Tavet's hall
    npc('a8_wend', 'Wend', 'A Sallow ranger', WEND, lqAt(-72, 3.5), lqAt(-50, 0), atShip),
    npc('a8_sennet', 'Sennet', 'Star-counter, Scarth Watch', SENNET, lqAt(-73.5, -2.5), lqAt(-50, 0), atShip),
    npc('a8_tavet', 'Tavet', 'Pilot of the broken hall', TAVET, inHall(TV, 7.5, 0.5), inHall(TV, 0, 0), inTavetHall, 'sleep', Y),
    npc('a8_callet', 'Callet', 'Of the Long Quiet', CALLET, inHall(TV, -4, 2.5), inHall(TV, 4, 2.5), inside(1), 'sleep', Y),
    npc('a8_oska', 'Oska', 'Of the Long Quiet', OSKA, inHall(TV, 0.5, -3), inHall(TV, 6, -3), inside(2), 'sleep', Y),
    npc('a8_pell', 'Pell', 'Oska\'s son', PELL, inHall(TV, 3.5, 2.8), inHall(TV, 9, 2.8), inside(3), 'crouch', Y),
    // carried out: on the grass off the stern, to port
    npc('a8_callet_out', 'Callet', 'Of the Long Quiet', CALLET, lqAt(-78, -8), lqAt(-70, -8), out(1), 'sleep'),
    npc('a8_oska_out', 'Oska', 'Of the Long Quiet', OSKA, lqAt(-79.5, -11.5), lqAt(-72, -11.5), out(2), 'sleep'),
    npc('a8_pell_out', 'Pell', 'Oska\'s son', PELL, lqAt(-77, -12.5), lqAt(-79.5, -11.5), out(3), 'crouch'),
    npc('a8_tavet_out', 'Tavet', 'Pilot of the broken hall', TAVET, lqAt(-75.5, -6.5), lqAt(-66, 0), (g) => ld(g) === 'step' || (ld(g) === 'done' && !rl(g))),
    npc('a8_ammet', 'Ammet', 'Elder of the Long Quiet', AMMET, lqAt(-67, 0.5), STERN, (g) => ld(g) === 'step' || (ld(g) === 'done' && !rl(g))),
    // In the bow hall, by the roll: they stay aboard for good once you've been
    npc('a8_ammet_roll', 'Ammet', 'Elder of the Long Quiet', AMMET, inHall(RL, RL.hall.a - 4.5, 2), ROLL_AT, aboard, 'idle', Y),
    npc('a8_sennet_roll', 'Sennet', 'Star-counter, Scarth Watch', SENNET, inHall(RL, RL.hall.a - 3.6, -1.8), inHall(RL, RL.hall.a, -1.8), aboard, 'idle', Y),
    npc('a8_tavet_roll', 'Tavet', 'Pilot of the broken hall', TAVET, inHall(RL, -2.5, 2.6), inHall(RL, 2, 0), aboard, 'idle', Y),
    // The top of Stair: the chapel's a hospital, and the ones who can sit up are outside it, in the yard
    npc('a8_gerrit_top', 'Gerrit Daal', 'Reeve of Stair', GERRIT, { x: YARD.x - 4, z: YARD.z - 1.5 }, YARD, (g) => hospital(g) || stayed(g)),
    npc('a8_piet_top', 'Piet Hoek', 'Clerk to the Corvo bank, Stair', PIET, { x: YARD.x + 1.2, z: YARD.z + 0.6 }, { x: YARD.x + 1.2, z: YARD.z - 3 }, (g) => (hospital(g) || stayed(g)) && pietLives(g), 'crouch'),
    npc('a8_moll_top', 'Moll Tarrow', 'Netmaker', MOLL, { x: YARD.x + 4.5, z: YARD.z + 1.5 }, YARD, (g) => (hospital(g) || stayed(g)) && carried(g) === 'moll', 'crouch'),
    npc('a8_kit_top', 'Kit Tarrow', 'Moll\'s grandson', KIT, { x: YARD.x + 3, z: YARD.z - 1.8 }, { x: YARD.x, z: YARD.z }, (g) => hospital(g) || stayed(g)),
    npc('a8_anke', 'Anke Smit', 'Warden of the chapel', ANKE, { x: YARD.x - 1.5, z: YARD.z - 2.8 }, { x: YARD.x - 4, z: YARD.z + 2 }, hospital),
    npc('a8_bram', 'Bram Visser', 'Smokehouse man', BRAM, { x: YARD.x - 5.5, z: YARD.z + 2 }, { x: YARD.x, z: YARD.z + 2 }, hospital, 'sleep'),
    npc('a8_lijn', 'Lijn Kok', 'Of Stair', LIJN, { x: YARD.x - 2, z: YARD.z + 2.6 }, { x: YARD.x + 4, z: YARD.z + 2.6 }, hospital, 'sleep'),
  ],
  dialogue: {
    a8_wend: wendShip,
    a8_sennet: sennetShip,
    a8_tavet: tavetPinned,
    a8_callet: callet, a8_callet_out: callet,
    a8_oska: oska, a8_oska_out: oska,
    a8_pell: pell, a8_pell_out: pell,
    a8_tavet_out: tavetOut,
    a8_ammet: ammetStern,
    a8_ammet_roll: ammetRoll,
    a8_sennet_roll: sennetRoll,
    a8_tavet_roll: tavetRoll,
    a8_gerrit_top: gerritBooks,
    a8_piet_top: pietBooks,
    a8_moll_top: { start: () => 'x', nodes: { x: { text: 'Bandages or nets, it\'s all knots. Anke says I\'m the fastest she\'s got. I said I know.' } } },
    a8_kit_top: { start: () => 'x', nodes: { x: { text: (g) => (cr(g) === 'done' ? 'Is it true there\'s a ship on the down? A real one? Nan won\'t let me go and look.' : 'I\'m fetching water. Anke says it\'s the most important job. I think she says that to everyone.') } } },
    a8_anke: { start: () => 'x', nodes: { x: { text: 'Every pew\'s a bed, and the floor between. The ones who can sit up, sit up out here.' } } },
    a8_bram: { start: () => 'x', nodes: { x: { text: 'Hands. Just my hands. I went back in for the kippers. Don\'t tell my wife it was for the kippers.' } } },
    a8_lijn: { start: () => 'x', nodes: { x: { text: 'My brother\'s on Gerrit\'s list. Not found yet. Not found isn\'t the same as dead. Gerrit says.' } } },
  },
  quests: QUESTS,
  scenes: [
    {
      // First light at the ship
      id: 'a8Arrive', land: 'serra', at: [STERN.x, STERN.z], r: 18, when: (g) => ld(g) === 'walk',
      beats: [
        { who: 'a8_wend', face: [TV.x, TV.z], anim: 'idle', say: 'She came down soft. Look at the grass under her. Hardly flattened.', effect: (g) => g.storyTheme('wonder', 50) },
        { who: 'a8_sennet', face: [STERN.x + 10, STERN.z], anim: 'idle', say: 'Steam still coming off her. She came a long way very fast, and then very slowly.' },
        { who: 'a8_wend', face: [TV.x, TV.z], anim: 'point', say: 'Crows. Three of them, on that hall. They\'ve broken it open.' },
        { who: 'comp', say: (g) => comp(g, { wenna: 'That isn\'t wood, and it isn\'t stone. What is it?', ottilie: 'It\'s grown. Look at the ribs. Nobody carved those. They grew.', tam: 'I don\'t know what it is, but somebody will want to buy it.', wat: 'Mind the crows first. Wonder after.' }) },
        { who: 'a8_wend', face: 'you', anim: 'talk', say: 'Get them off her. I\'ll take any that come down at me.', effect: (g) => g.setStage(LANDING, 'brood') },
      ],
    },
    {
      // A voice from the broken hall
      id: 'a8Voice', land: 'serra', at: [TV.x, TV.z], r: 40, when: (g) => ld(g) === 'hall',
      beats: [
        { who: 'a8_tavet', anim: 'sleep', say: 'Here! In here! Please, somebody!' },
        { who: 'comp', say: (g) => comp(g, { wenna: 'In the broken hall. Go, I\'m behind you.', ottilie: 'That\'s a person. That\'s a person in there.', tam: 'Well. They talk like us, at least.', wat: 'In there. Mind the edges, they\'ll be sharp.' }) },
      ],
    },
    {
      // The elder comes out
      id: 'a8Step', land: 'serra', at: [STERN.x, STERN.z], r: 16, when: (g) => ld(g) === 'step',
      beats: [
        { who: 'a8_tavet_out', face: [STERN.x + 8, STERN.z], anim: 'talk', say: 'Elder. They\'re out. All of them.' },
        { who: 'a8_ammet', to: [lqAt(-70, 0.5).x, lqAt(-70, 0.5).z], face: 'you', anim: 'idle', say: 'So. This is what it\'s like on the ground.' },
        { who: 'a8_ammet', face: 'a8_wend', anim: 'talk', say: 'You. Come here. Let me look at you.' },
        { who: 'a8_wend', face: 'a8_ammet', anim: 'idle', say: 'Look, then. Wend, of the Sallows. These are our downs, as much as anyone\'s.' },
        { who: 'a8_ammet', face: 'a8_wend', anim: 'idle', say: 'You have our eyes.', wait: 3 },
        { who: 'a8_wend', face: 'a8_ammet', anim: 'idle', say: 'I have my mother\'s eyes.', wait: 3 },
        { who: 'a8_ammet', face: 'a8_wend', anim: 'idle', say: 'Your hand. Please.', wait: 3 },
        { who: 'a8_wend', face: 'a8_ammet', anim: 'idle', say: 'Your hand\'s cold.' },
        { who: 'a8_ammet', face: 'a8_wend', anim: 'idle', say: 'It\'s been cold for a long time.', wait: 3 },
        { who: 'comp', say: (g) => comp(g, { wenna: 'They know each other. They don\'t know they do, but they do.', ottilie: 'Did you see the old one\'s face?', tam: 'I\'d give a lot to know what that was.', wat: 'Some things you don\'t ask about. That was one.' }) },
        { who: 'a8_ammet', face: 'you', anim: 'talk', say: (g) => (elf(g) ? 'You lifted the rib off Tavet. And you\'re one of ours. You don\'t know which sounding, do you?' : 'Tavet says you lifted the rib off her. We\'ll owe you that a long time.') },
        { who: 'a8_ammet', face: 'a8_sennet', anim: 'talk', say: 'And you. The old man at the back. What are you called?' },
        { who: 'a8_sennet', face: 'a8_ammet', anim: 'idle', say: 'Sennet.', wait: 3 },
        { who: 'a8_ammet', face: 'a8_sennet', anim: 'idle', say: 'Say it again.', wait: 2 },
        { who: 'a8_sennet', face: 'a8_ammet', anim: 'idle', say: 'Sennet. Of Scarth Watch, in the Counties. I count the stars.' },
        { who: 'a8_ammet', face: 'you', anim: 'talk', say: 'Come to the bow hall. Both of you. There\'s something on our wall you should see.', effect: (g) => g.setStage(LANDING, 'done') },
      ],
    },
    {
      // The Crossing Roll
      id: 'a8Roll', land: 'serra', at: [ROLL_AT.x, ROLL_AT.z], r: 7, when: (g) => rl(g) === 'roll',
      beats: [
        { who: 'a8_ammet_roll', face: [ROLL_AT.x, ROLL_AT.z], anim: 'idle', say: 'Everyone on this wall died on the crossing. We grow them into her, so she carries them.' },
        { who: 'a8_tavet_roll', face: 'you', anim: 'talk', say: 'The soundings are on the left. Boats we sent down ahead of us, to look. Most didn\'t come back.' },
        { who: 'a8_sennet_roll', face: [ROLL_AT.x, ROLL_AT.z], anim: 'idle', wait: 3 },
        { who: 'comp', say: (g) => comp(g, { wenna: 'There must be thousands.', ottilie: 'They light up. The names. Look, they light up as you walk past.', tam: 'Every family\'s got one of these. Ours is a drawer.', wat: 'I knew a church with a wall like this. Fewer names.' }) },
        { who: 'a8_ammet_roll', face: 'you', anim: 'talk', say: 'Read it. The fourth sounding. Fourth line up from the floor, on the left.', effect: (g) => g.setStage(ROLL, 'read') },
      ],
    },
  ],
  readables: {
    a8Roll: {
      title: 'The Crossing Roll: the fourth sounding',
      body: `The names are grown into the shell in lines of light, a hand's width high, and the light runs along them as you look, like water down a window. Tavet reads you the old letters, one line at a time.

The fourth sounding. Sent down toward the green with six aboard, in the hundred and eighty-first year of the crossing. Not heard from again.

Hessa, the pilot. Orran, who mended things. Dace and Ilm, who watched the sky. Tobin, who kept the stores.

And at the end of the line, smaller, the way a child's name is grown: Sennet, Hessa's son. Six years old.`,
      effect: (g) => { if (rl(g) === 'read') g.setStage(ROLL, 'sennet'); },
    },
    a8Loans: { title: 'The loan book, Shingle Coast', body: LOANS, effect: (g) => g.setFlag('a8L1', 1) },
    a8Letters: { title: 'The letter book', body: LETTERS, effect: (g) => g.setFlag('a8L2', 1) },
    a8Cash: { title: 'The cash book', body: CASH, effect: (g) => g.setFlag('a8L3', 1) },
  },
  things: [
    { land: 'serra', id: 'a8HallIn', x: TV.x, z: TV.z, y: Y, label: 'The broken hall', radius: 4, look: 'none', when: (g) => ld(g) === 'hall' },
    { land: 'serra', id: 'a8Roll', x: ROLL_AT.x, z: ROLL_AT.z, y: Y, label: 'Read the Crossing Roll', radius: 2.6, read: 'a8Roll', look: 'none', when: (g) => !!rl(g) && rl(g) !== 'roll' },
    { land: 'serra', id: 'a8Loans', x: YARD.x - 0.4, z: YARD.z + 0.2, label: 'Read the loan book', radius: 1.6, read: 'a8Loans', when: (g) => cr(g) === 'books' || cr(g) === 'talk' },
    { land: 'serra', id: 'a8Letters', x: YARD.x + 0.6, z: YARD.z + 1.4, label: 'Read the letter book', radius: 1.6, read: 'a8Letters', when: (g) => cr(g) === 'books' || cr(g) === 'talk' },
    { land: 'serra', id: 'a8Cash', x: YARD.x + 2.2, z: YARD.z + 0.4, label: 'Read the cash book', radius: 1.6, read: 'a8Cash', when: (g) => cr(g) === 'books' || cr(g) === 'talk' },
  ],
  spawns: [
    // The brood at the broken hall: out on the grass past its far end, and either side of it
    { land: 'serra', tag: 'a8Brood', type: 'brood', at: [[inHall(TV, TV.hall.a + 9, 0).x, inHall(TV, TV.hall.a + 9, 0).z], [inHall(TV, TV.hall.a + 3, 12).x, inHall(TV, TV.hall.a + 3, 12).z], [inHall(TV, TV.hall.a + 3, -12).x, inHall(TV, TV.hall.a + 3, -12).z]], when: (g) => ld(g) === 'brood' },
  ],
  pieces: [
    // The rib that came down across Tavet's hall (lying aside once she's out from under it)
    { id: 'a8Rib', kind: 'rib', x: inHall(TV, 7.2, 0.3).x, z: inHall(TV, 7.2, 0.3).z, y: Y, len: 5.5, ry: Math.atan2(TV.dx, TV.dz), when: (g) => !!ld(g) && ld(g) !== 'walk' && ld(g) !== 'brood' },
    // The hospital yard at Stair: bedding for the ones outside, a barrel of water, the sack the books came out of
    { id: 'a8Bed1', kind: 'bedroll', x: YARD.x - 5.5, z: YARD.z + 2, ry: 1.57, tint: '#6a5a4a', when: hospital },
    { id: 'a8Bed2', kind: 'bedroll', x: YARD.x - 2, z: YARD.z + 2.6, ry: 1.57, tint: '#3a5a7a', when: hospital },
    { id: 'a8Bed3', kind: 'bedroll', x: YARD.x + 6, z: YARD.z + 3, ry: 1.2, tint: '#7a3a2e', when: hospital },
    { id: 'a8Water', kind: 'barrels', x: YARD.x + 6.5, z: YARD.z - 2.5, ry: 0.3, when: hospital },
  ],
};
