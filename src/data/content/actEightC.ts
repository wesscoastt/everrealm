import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { at, compSays, type Marks } from './kit';
import type { RegionContent } from './types';
import { AX, AZ } from '../../world/ambry';
import { AMMET, TAVET } from './actSevenB';

// THE GREEN, the main story's eighth act, third part (docs/STORY_PLAN.md, "Act VIII. The Green, as built"):
//
//   LXVII  The Corvo Make an Offer (storyCorvoOffer), the act's wrong turn. The Far Folk can't live on a ship that will
//          never fly again, and in Ambry you can't stand anywhere that somebody doesn't own. Ammet has walked in to buy
//          ground and doesn't know what a deed is. Old Cornelis Corvo has a valley he'll part with, Cold Acre, for one thing:
//          the hall the brood broke open, that's no use to anybody. Warm glass. What does he want it for? Windows. Every
//          word he says is true, and Wend, if she's with you, will say so. Ammet asks you to read her the paper.
//          `offerWord` = 'sign', 'lend' (you get "sold" changed to "lent") or 'wait'. She signs whichever: she has three
//          hundred children who have never stood on anything. `corvoFee` = 'took' or 'left', for what he offers you after.
//
// Cast: Ammet; Tavet; Cornelis Corvo; Lapo Sarti's junior, Filip, with the ink.
//
// Next: LXVIII, What the Glass Does (storyWarmGlass).

const CO = 'storyCorvoOffer';
const ACT = 'The Green';

const st = (g: GameApi) => at(g, CO);
const here = (g: GameApi) => !!st(g);
const word = (g: GameApi) => g.flag('offerWord') as 'sign' | 'lend' | 'wait' | undefined;
const elf = (g: GameApi) => g.race?.() === 'elf';

type Pt = { x: number; z: number; y?: number };
const P = (dx: number, dz: number, y?: number): Pt => ({ x: AX + dx, z: AZ + dz, ...(y === undefined ? {} : { y }) });
/** The loggia's own floor, under its roof: the west bay, clear of the crier. */
const LF = 46;
const TABLE = P(28.5, -137, LF);
const FOUNTAIN = P(38, -166);

export const CORNELIS = { skin: '#e0bca0', hair: '#f0ece4', hairStyle: 1, facial: 3, eyes: '#4a5a6a', tunic: '#2a2024', trim: '#8a6a3a', trousers: '#241c20', boots: '#161214', cape: '#3a2a30', hat: 'cap', hatColor: '#2a2024', build: 0.86, height: 0.95, age: 1 } as Appearance;
export const FILIP = { skin: '#d8b090', hair: '#7a4a2a', hairStyle: 2, eyes: '#4a3a2a', tunic: '#3a3038', trim: '#8a6a3a', trousers: '#2a2428', boots: '#1a1614', build: 0.85, age: 0.1 } as Appearance;

const npc = (id: string, name: string, title: string, look: Appearance, p: Pt, face: Pt, when: (g: GameApi) => boolean, anim: 'idle' | 'talk' = 'idle') =>
  ({ land: 'serra' as const, id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z] as [number, number], face: [face.x, face.z] as [number, number], anim, ...(p.y === undefined ? {} : { y: p.y }) }], barks: [] as string[], when });

// ================================================================ At the fountain

const ammet: DialogueTree = {
  start: (g) => (st(g) === 'fountain' ? 'a1' : 'a9'),
  nodes: {
    a1: { text: 'I have been moved four times. I was standing on somebody\'s step. Then I was standing on somebody\'s view.', next: 'a2' },
    a2: { text: (g) => (elf(g) ? 'You were born here. Is it all like this? Is there any of it that\'s nobody\'s?' : 'Is it all like this? Is there any of it that\'s nobody\'s?'), next: 'a3' },
    a3: {
      text: 'There are three thousand and eleven of us. The ship won\'t rise again, and she isn\'t a house. The young ones have begun to cough. So I came to buy some ground, and I don\'t know how you do that.',
      options: [
        { text: 'Who have you asked?', next: 'a4' },
        { text: 'The Sallows would have you.', next: 'a6' },
      ],
    },
    a4: { text: 'The Council. They were kind. They said it would be discussed in the spring. I asked them if they meant this one.', next: 'a5' },
    a5: { text: 'Then a lady from the Bassa house asked how many of us were unmarried. So I left.', next: 'a3' },
    a6: { text: 'They would. They\'ve offered. And they\'d make room, and be polite, and in ten years they\'d hate us for it. I\'ve seen people share a hall.', next: 'a7' },
    a7: { text: 'There\'s an old man on the steps over there who says he\'ll sell. He has a paper. I can read your letters, but I can\'t hear what they\'re up to. Will you come and listen to it with me?', effect: (g) => { if (st(g) === 'fountain') g.setStage(CO, 'loggia'); }, next: 'a8' },
    a8: { text: 'He\'s been very courteous. He got up, and I don\'t think it\'s easy for him to get up.' },
    a9: { text: 'Under the arches. I\'ll come when you do.' },
  },
};

// ================================================================ Under the loggia

const cornelis: DialogueTree = {
  start: (g) => (st(g) === 'loggia' ? 'c1' : st(g) === 'paper' ? 'c10' : g.flag('corvoFee') ? 'z1' : 'f1'),
  nodes: {
    c1: { text: 'Cornelis Corvo. You\'ll forgive me if I sit when we\'ve done the hands. You\'re the one who pulled the pins out. I was in the cellar, with my granddaughters, under a table. She took the top off my chimney.', next: 'c2' },
    c2: { text: 'I\'m not cross. I\'ve buried two brothers who were cross. I\'ve got a valley, and this lady hasn\'t.', next: 'c3' },
    c3: {
      text: 'Ask me anything you want. I\'m seventy-nine. I\'ve no time to be caught out.',
      options: [
        { text: 'What\'s wrong with the valley?', next: 'c4' },
        { text: 'What do you want for it?', next: 'c5' },
        { text: 'I thought Hilda Harrowgate owned everything you had.', next: 'c7' },
        { text: 'Show me the paper.', next: 'c9' },
      ],
    },
    c4: { text: 'It\'s cold. Cold Acre, nine miles east, sheep and a well. It faces the wrong way. My tenants went when the coal did. A roof or two still on. There\'s a stream, and it\'s good water, and I learned to swim in it.', next: 'c3' },
    c5: { text: 'The hall the beasts broke open. The lady says it won\'t mend. It\'s lying on the down in the rain. I\'d fetch it myself, at my own cost.', next: 'c6' },
    c6: {
      text: 'It\'s warm to the hand. Did you ever touch it? I had them bring me a piece the size of a plate. I\'ve had it on my knees all week.',
      options: [
        { text: 'What\'s it for?', next: 'c8' },
        { text: 'Tavet, what does it do?', next: 't1' },
      ],
    },
    c7: { text: 'She owns my debts. I\'ve still got my hands and a contract to keep the works in repair. She\'s a clever girl. She read every page of it but the schedule.', next: 'c3' },
    c8: { text: 'Windows. I\'m old, and I\'ve got a palace with a hundred and six windows, and I\'m cold from September.', next: 'c3' },
    t1: { as: 'a18_tavet', text: 'It holds warmth. You put some in and it stays in. It held enough for all of us for a very long time. That hall\'s forgotten how, mostly. It would keep an old man\'s knees warm.', next: 't2' },
    t2: { as: 'a18_tavet', text: 'I flew it, and I broke it. I\'d as soon it kept somebody warm.', next: 'c3' },
    c9: { text: 'Filip, the paper. Not that one. The other one. Give it to our friend, and give them some light.', effect: (g) => { if (st(g) === 'loggia') g.setStage(CO, 'paper'); } },
    c10: { text: 'Take your time. It\'s only two pages. I had them take out everything I\'d have been ashamed to have read to me.' },
    f1: { text: 'Now, you. There\'s a custom. Whoever brings two people to a table has something for his trouble. Two hundred marks. It\'s in the schedule, with everything else.', next: 'f2' },
    f2: {
      text: 'You look as if I\'d offered you a fish.',
      options: [
        { text: 'Take it.', effect: (g) => { g.setFlag('corvoFee', 'took'); g.addMarks(200); g.setStage(CO, 'done'); }, next: 'f3' },
        { text: 'Put it toward the roofs at Cold Acre.', effect: (g) => { g.setFlag('corvoFee', 'left'); g.setStage(CO, 'done'); }, next: 'f4' },
      ],
    },
    f3: { text: 'Good. I never trust anyone who won\'t. Filip, give me your arm. Not that one, that\'s the one with the ink.' },
    f4: { text: 'Then they\'ll have slates. You see? I\'ve done a good thing this morning, and it hardly hurt.' },
    z1: { text: 'The carts went up to the down at noon. My man says it sings when you load it. I told him to wrap it in straw.' },
  },
};
const ammetIn: DialogueTree = {
  start: (g) => (st(g) === 'loggia' ? 'b0' : st(g) === 'paper' ? (g.flag('a18Read') ? 'b1' : 'b0') : 'z1'),
  nodes: {
    b0: { text: 'I like his face. I\'ve been wrong about faces.' },
    b1: {
      text: 'You\'ve read it. What does it want?',
      options: [
        { text: 'It\'s fair. It\'s better than fair. Sign it.', effect: (g) => { g.setFlag('offerWord', 'sign'); g.setStage(CO, 'signed'); }, next: 'b2' },
        { text: 'Change "sold" to "lent". Then sign it.', effect: (g) => { g.setFlag('offerWord', 'lend'); g.setStage(CO, 'signed'); }, next: 'b3' },
        { text: 'Wait. He wants it too much.', effect: (g) => { g.setFlag('offerWord', 'wait'); g.setStage(CO, 'signed'); }, next: 'b5' },
      ],
    },
    b2: { text: 'Fair. I\'d forgotten people did that. Give me the pen. Is it this end?', next: 'b7' },
    b3: { as: 'a18_cornelis', text: 'Lent! For how long? No, put it in. Put "lent". It\'ll be the longest loan in the building.', next: 'b4' },
    b4: { speaker: 'narrator', text: 'The boy scratches out one word and writes another over it. Cornelis Corvo puts his initials beside it without looking down.', next: 'b7' },
    b5: { text: 'I think so too. I\'ve been watching his hands. He strokes that bit of glass as if it was a cat.', next: 'b6' },
    b6: { text: 'And I\'ve three hundred children who have never stood on anything. The youngest asked me what "down" was. You may be right. I\'ll be sorry then. Give me the pen.', next: 'b7' },
    b7: { speaker: 'narrator', text: 'She writes her name in letters that lean the wrong way. Then she gets down on her knees on the marble, quite slowly, and puts her palm flat on it. She seems to be introducing herself.' },
    z1: { text: 'Nine miles. We\'ll walk it. I want to see their faces when it goes on being there.' },
  },
};
const tavet: DialogueTree = {
  start: (g) => (st(g) === 'done' || st(g) === 'signed' ? 'z1' : 't1'),
  nodes: {
    t1: { text: 'You can hear money here. Have you noticed? It stops when you come near, and it starts again behind you.' },
    z1: { text: 'A hundred and six windows. I counted, while they were doing the pen. I\'ll go with the carts. I want to see it put in somewhere.' },
  },
};
const filip: DialogueTree = { start: (g) => (st(g) === 'done' ? 'z' : 'x'), nodes: { x: { text: 'I\'m only the ink.' }, z: { text: 'There was a schedule. I had it here. He said not to trouble you with it. He said it was only where it was all going.' } } };

// ================================================================ The quest

const QUESTS: Record<string, QuestDef> = {
  [CO]: {
    id: CO, name: 'The Corvo Make an Offer', story: { chapter: 67, title: 'The Corvo Make an Offer', act: ACT }, next: ['storyWarmGlass', 'spring'],
    notes: (g, s) => {
      if (s === 'fountain') return 'Ammet has walked into Ambry to buy ground for the Far Folk. She\'s by the fountain on Piazza Nova, being moved along.';
      if (s === 'loggia') return 'There are three thousand and eleven Far Folk, and the ship won\'t fly again. Old Cornelis Corvo says he\'ll sell them a valley. He\'s under the arches on the south side of the Piazza, and Ammet wants me to listen to it with her.';
      if (s === 'paper') return g.flag('a18Read') ? 'Cold Acre, for the broken hall. The paper says what he says it says. Ammet wants to know what I think.' : 'Cornelis Corvo will give the Far Folk a cold valley for the hall the brood broke open. He says he wants the warm glass for his windows.';
      if (s === 'signed') return 'Ammet has signed. Cornelis Corvo wants a word with me.';
      return `The Far Folk have Cold Acre, nine miles east, and Cornelis Corvo has the broken hall. ${word(g) === 'lend' ? 'The paper says "lent".' : word(g) === 'wait' ? 'I told Ammet to wait. She couldn\'t.' : 'I told Ammet it was fair.'} His clerk says there was a schedule nobody read us.`;
    },
    objectives: (g, s) => {
      if (s === 'fountain') return [{ text: 'Find Ammet by the fountain on Piazza Nova, in Ambry', marker: 'a18_ammet' }];
      if (s === 'loggia') return [{ text: 'Hear Cornelis Corvo out, under the loggia', marker: 'a18_cornelis' }];
      if (s === 'paper') return [
        { text: 'Read the paper', done: !!g.flag('a18Read'), marker: 'a18Paper' },
        ...(g.flag('a18Read') ? [{ text: 'Tell Ammet what you think', marker: 'a18_ammet_in' }] : []),
      ];
      if (s === 'signed') return [{ text: 'See what Cornelis Corvo wants', marker: 'a18_cornelis' }];
      return [];
    },
    marks: (g, s): Marks => (s === 'fountain' ? { a18_ammet: '?' } : s === 'loggia' || s === 'signed' ? { a18_cornelis: '?' } : s === 'paper' && g.flag('a18Read') ? { a18_ammet_in: '?' } : {}),
    walk: {
      cast: ['a18_ammet', 'a18_cornelis', 'a18_ammet_in', 'a18_tavet', 'a18_filip'],
      from: { quests: { storyCamp7: 'done', storyBrood: 'done', storyCanePitch: 'done', storyStrike: 'done', [CO]: 'fountain' }, flags: { stairCarried: 'piet', broodEnd: 'led', hildaAmbry: 'stood', bassaDeal: 'told', strikeEnd: 'day' } },
    },
  },
};

const under = (g: GameApi) => here(g) && st(g) !== 'fountain';
/** (Tavet goes with the carts: actEightD.ts.) */
const carting = (g: GameApi) => !!at(g, 'storyWarmGlass');

export const ACT_EIGHT_C: RegionContent = {
  id: 'actEightC',
  npcs: [
    npc('a18_ammet', 'Ammet', 'Elder of the Long Quiet', AMMET, FOUNTAIN, P(42.5, -171.5), (g) => st(g) === 'fountain'),
    npc('a18_ammet_in', 'Ammet', 'Elder of the Long Quiet', AMMET, P(26.4, -138.6, LF), TABLE, under),
    npc('a18_tavet', 'Tavet', 'Pilot of the broken hall', TAVET, P(25.6, -136, LF), TABLE, (g) => under(g) && !carting(g)),
    npc('a18_cornelis', 'Cornelis Corvo', 'Of the Corvo bank', CORNELIS, P(30.8, -136.4, LF), TABLE, under),
    npc('a18_filip', 'Filip', 'Holds the ink', FILIP, P(30.6, -134.4, LF), TABLE, under),
  ],
  dialogue: { a18_ammet: ammet, a18_ammet_in: ammetIn, a18_tavet: tavet, a18_cornelis: cornelis, a18_filip: filip },
  quests: QUESTS,
  scenes: [
    {
      // Whoever's with you, having listened to him
      id: 'a18Windows', land: 'serra', at: [TABLE.x, TABLE.z], r: 9, when: (g) => st(g) === 'paper',
      beats: [
        { who: 'comp', say: (g) => compSays(g, { wend: 'He does want windows. That was true. I kept waiting for the rest of it, and he stopped.', wenna: 'He\'s nice. I don\'t like how nice he is. I had a landlord like that.', ottilie: 'It keeps heat in. So if you put it round something hot... no. Windows. He said windows.', tam: 'I\'ve sold a man his own horse with that voice.', ned: 'Do they really not know what "down" is?', fdave: 'Never sign anything a man brings two copies of.', daejon: 'My mother\'s people signed one of those. It was two pages as well.', disa: 'A hundred and six windows. I\'d marry him.' }) },
      ],
    },
  ],
  readables: {
    a18Paper: {
      title: 'Between C. Corvo and the Far Folk',
      body: () => `Two pages, in a good clear hand, with wide margins.

"Cornelis Corvo, for his house, makes over to the people called the Far Folk, being three thousand and eleven, the valley called Cold Acre from the ridge to the stream and both banks of the stream, with the wells, roofs and walls on it, to be theirs and their children's and not to be asked for again.

In return the elder of the Far Folk makes over to the said house one hall of their vessel, broken, being the hall that lies apart from the rest on the down above Stair, sold as it lies.

The said house to bear the cost of carting.

Neither party to say afterwards that they were not told."

At the foot, smaller: "See Schedule, for destination of materials." The schedule isn't with it.`,
      effect: (g) => { if (st(g) === 'paper') g.setFlag('a18Read', 1); },
    },
  },
  things: [
    { land: 'serra', id: 'a18Paper', x: TABLE.x, z: TABLE.z, y: LF, label: 'Read the paper', radius: 2.2, read: 'a18Paper', when: (g) => st(g) === 'paper' },
  ],
  pieces: [
    { id: 'a18Table', kind: 'desk', x: TABLE.x, z: TABLE.z, y: LF, when: under },
  ],
};
