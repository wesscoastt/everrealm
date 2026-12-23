import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { at, compSays, type Marks } from './kit';
import type { RegionContent } from './types';
import { AX, AZ } from '../../world/ambry';
import { HUGO, LIVIA_LOOK, MAREN, MOTHER, PIETER, SQUARE, STAND, TOP } from './actSevenD';

// LANDFALL, the main story's seventh act, back in Ambry (docs/STORY_PLAN.md, "Act VII. Landfall, as built"):
//
//   LXII  Hilda in Ambry (storyHildaAmbry): you go back up the Hill to tell Livia Kroes what the chains are. A board came
//         down out of the bell tower with the irons, and nobody read it: the warden who held the lamp did write it down.
//         But there are locks on the pins since noon, and the name on the notice is Hilda Harrowgate's. She has bought the
//         Hill's debt at three in ten. She knows what the chains carry: forty forges, the bakehouses, both hospitals. She
//         means to keep the city paid, and nobody else in it will so much as mention Friday. She asks you to help her.
//         `hildaAmbry` = 'stood' (you stand by her in front of the forgemasters, and the locks come off), 'bargain' (the
//         same, and the pipe runs at half from ten at night till four) or 'refused' (you break the locks yourself).
//         `hildaWord` (stood, bargain) = 'vouched' or 'told' (you told the forgemasters what the heat comes out of).
//         Either way you draw the pins, and the Old Mother wakes and goes south, and the brood after her.
//
// Cast: Livia Kroes, Hugo Brandt, Maren Doss, Pieter Lam; Hilda Harrowgate; Griet Maes, who speaks for the forgemasters.
//
// Next: LXIII, The Brood (storyBrood, content/actSevenH.ts).

const HA = 'storyHildaAmbry';
const ACT = 'Landfall';

const st = (g: GameApi) => at(g, HA);
const deal = (g: GameApi) => g.flag('hildaAmbry') as 'stood' | 'bargain' | 'refused' | undefined;
const out = (k: number) => (g: GameApi) => !!g.flag('a13P' + k);
const allOut = (g: GameApi) => [1, 2, 3, 4].every((k) => out(k)(g));

// ================================================================ Where things are

type Pt = { x: number; z: number; y?: number };
/** Outside the Corvo palace, on Piazza Nova. */
const PALACE = { x: AX + 72, z: AZ - 178 };
const GRIET_AT = { x: PALACE.x - 5, z: PALACE.z + 1.5 };
/** The board that came down with the irons, leaning on the nave's wall by Livia. */
const BOARD = { x: SQUARE.x + 0.2, z: SQUARE.z - 4 };

export const HILDA = { skin: '#c89272', hair: '#4a2a18', hairStyle: 1, eyes: '#3a4a3a', tunic: '#4a4a52', trim: '#e0b860', trousers: '#2a2a30', boots: '#1a1614', cape: '#2a2a32', lashes: true, build: 0.95, height: 1.03, age: 0.5 } as Appearance;
export const GRIET = { skin: '#c8906a', hair: '#8a8078', hairStyle: 5, eyes: '#3a3428', tunic: '#5a4030', trim: '#2a201a', trousers: '#3a322a', boots: '#1e1814', frame: 'f', build: 1.22, age: 0.6 } as Appearance;
export const FITTER = { skin: '#d8a882', hair: '#3a2a1e', hairStyle: 3, facial: 1, eyes: '#4a4a4a', tunic: '#4a4a52', trim: '#e0b860', trousers: '#2a2a30', boots: '#1a1614', hat: 'cap', hatColor: '#2a2a32', build: 1.18, age: 0.4 } as Appearance;

const npc = (id: string, name: string, title: string, look: Appearance, p: Pt, face: Pt, when: (g: GameApi) => boolean, anim: 'idle' | 'talk' = 'idle') =>
  ({ land: 'serra' as const, id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z] as [number, number], face: [face.x, face.z] as [number, number], anim, ...(p.y === undefined ? {} : { y: p.y }) }], barks: [] as string[], when });

// ================================================================ Livia

const livia: DialogueTree = {
  start: (g) => (st(g) === 'livia' ? 'l1' : st(g) === 'board' ? (g.flag('a13Board') ? 'b1' : 'l7') : st(g) === 'pins' ? 'p1' : st(g) === 'done' ? 'z1' : 'w1'),
  nodes: {
    l1: { text: 'You\'ve come up those steps very fast for somebody with good news.', next: 'l2' },
    l2: {
      text: 'She hasn\'t moved. She hasn\'t so much as twitched. I\'ve started to not like it.',
      options: [
        { text: 'The chains are carrying the heat out of her. People are going to die of it, in the wood.', next: 'l3' },
        { text: 'Somebody did this before you, and the Sallows took the irons out again.', next: 'l3' },
      ],
    },
    l3: { text: 'The Sallows did. We always said they were taken down for cleaning.', next: 'l4' },
    l4: { text: 'A hundred and forty years. That\'s a lot of cleaning. I think I knew that was stupid while I was saying it.', next: 'l5' },
    l5: {
      text: 'Our book doesn\'t say a word. You\'d think somebody would have written it down.',
      options: [
        { text: 'One of your wardens held the lamp. He was told to write it down.', next: 'l6' },
      ],
    },
    l6: { text: 'There was a board. It was tied to the irons when we took them off the beam. Maren\'s been propping the vestry door with it.', next: 'l7', effect: (g) => g.setStage(HA, 'board') },
    l7: { text: 'It\'s there, against the wall. It\'s a good board. None of us turned it over.' },
    b1: { text: 'Lam. That\'s Pieter\'s family. I\'ll have to tell him, and he\'ll want to sit down.', next: 'b2' },
    b2: { text: 'He tied it to the irons, so whoever took them down would have it in their hands. And we did. We had it in our hands.', next: 'b3' },
    b3: {
      text: 'They come out tonight. Only we can\'t get at them. Six men came at noon and put locks on the pins.',
      options: [{ text: 'The Corvo\'s men?', next: 'b4' }],
    },
    b4: { text: 'That\'s what I thought. But there\'s a notice, and it isn\'t the Corvo\'s name on it. Harrowgate. She\'s at the palace, in the piazza. Do you know her?', effect: (g) => g.setStage(HA, 'hilda') },
    w1: { text: 'I\'ve put my hand on the chain every hour. It\'s hotter than she is now.' },
    p1: { text: (g) => (deal(g) === 'refused' ? 'You\'re going to break them? In front of me? Good. Hugo\'s got a hammer.' : 'A boy came up from the palace with four keys on a string. Go on. One pin at a time, and mind your feet when the last one goes.') },
    z1: { text: 'I\'ve copied the board into our book, on the first page. Then I wrote under it that we did it again anyway. It seemed only fair to the next ones.' },
  },
};

const warden = (a: string, b: string): DialogueTree => ({ start: (g) => (st(g) === 'done' ? 'z' : 'h'), nodes: { h: { text: a }, z: { text: b } } });

// ================================================================ Hilda

const hilda: DialogueTree = {
  start: (g) => (st(g) === 'hilda' ? 'h1' : st(g) === 'guilds' ? 'g0' : deal(g) === 'refused' ? 'zr' : 'z1'),
  nodes: {
    h1: { text: 'There you are. I\'d have sent for you, but you\'d have made a point of not coming.', next: 'h2' },
    h2: {
      text: 'I\'ve bought the Hill. Well. I\'ve bought what it owes, which is the same thing without the upkeep.',
      options: [
        { text: 'Bought it with what?', next: 'h3' },
        { text: 'You\'ve put locks on those chains. Take them off.', next: 'h6' },
        { text: 'Joan came all this way to find you.', next: 'h5' },
      ],
    },
    h3: { text: 'The Corvo called in every loan on this coast to pay for pipe. Then the coast burned down, and nobody paid. I offered them three in ten, and old Corvo cried.', next: 'h4' },
    h4: { text: 'Pryce taught me that. Three in ten. He\'d be livid. I do think of him.', next: 'h2' },
    h5: { text: 'I know. She\'s been to my rooms twice and left a number under the door. I read them. I read everything Joan writes. She never believes it.', next: 'h2' },
    h6: { text: 'Do you know what\'s on the other end of them? Nor did the Corvo. I had a man follow the pipe.', next: 'h7' },
    h7: { text: 'Forty forges. Nine bakehouses. Both hospitals, and the baths. The Corvo burned their coal contracts to pay for it, so there isn\'t anything else. It\'s December.', next: 'h8' },
    h8: {
      text: 'They\'d have let it run till it broke, and gone to live in Verrum. I\'ve got nine thousand people to pay on Friday. Has anyone else in this city said the word Friday to you?',
      options: [
        { text: 'Forty-one people died the last time somebody did this to her.', next: 'h9' },
        { text: 'You\'re cooking a living thing to run a forge.', next: 'h11' },
      ],
    },
    h9: { speaker: 'narrator', text: 'Hilda takes a small black book out of her coat, licks the pencil, and writes the number down. There\'s a column for it. There are other numbers above it.', next: 'h10' },
    h10: { text: 'Where? The forest. Thank you. That\'s the first useful thing anybody\'s told me today.', next: 'h12' },
    h11: { text: 'Yes. And if I stop, I\'m freezing a city to spare a dragon. Tell me the one where nobody\'s cold and I\'ll sign it now.', next: 'h12' },
    h12: { text: 'My father shut a pit one January, when I was eleven. The seam was bad. He was quite right. They buried nineteen children in that village by Lady Day, and he never went back to look.', next: 'h13' },
    h13: { text: 'I went. Somebody has to be the one who looks at both sides of the page. I\'m not being clever. I\'d like some help with it.', next: 'h14' },
    h14: {
      text: 'The forgemasters are coming in ten minutes to ask who owns them. They don\'t know me. They\'ve all heard of you. Stand next to me, and you can have your chains off. The pipe stays.',
      options: [
        { text: 'I\'ll stand next to you. Send up the keys.', effect: (g) => { g.setFlag('hildaAmbry', 'stood'); g.setStage(HA, 'guilds'); }, next: 'h15' },
        { text: 'Run the pipe at half, nights. Then I\'ll stand next to you.', next: 'n1' },
        { text: 'No. I put those pins in, and I\'m taking them out.', effect: (g) => { g.setFlag('hildaAmbry', 'refused'); g.setStage(HA, 'pins'); }, next: 'r1' },
      ],
    },
    h15: { text: 'Good. Don\'t smile at them, they\'ll think it\'s a sale. Here\'s Griet Maes now. She speaks for the rest.' },
    n1: { text: 'Nights. The bakers start at four. The forges bank at ten.', next: 'n2' },
    n2: { speaker: 'narrator', text: 'Hilda works it out on her fingers, quickly, against her coat, the way a child does who\'s been told not to.', next: 'n3' },
    n3: { text: 'Half, from ten till four. It\'ll cost me two hundred a week, and I\'ll get it back somewhere. You should have been one of us. We\'d have been unbearable.', effect: (g) => { g.setFlag('hildaAmbry', 'bargain'); g.setStage(HA, 'guilds'); }, next: 'h15' },
    r1: { text: 'With what? They\'re good locks.', next: 'r2' },
    r2: { text: 'No, go on. I won\'t send anyone after you. I\'ll put the locks down to breakage. But the pipe\'s mine, and it\'s running on Friday, and you\'ll have been no help at all.' },
    g0: { text: 'Griet Maes. Talk to her. She\'ll want it from you and not from me, and I don\'t blame her.' },
    z1: { text: (g) => (g.flag('hildaWord') === 'told' ? 'You told them what it comes out of. I\'d have left that for the second meeting. But they stayed in the room, and I didn\'t expect that.' : 'That\'s Friday done. Now there\'s only every other Friday.') },
    zr: { text: 'Four locks, eleven marks each. I\'m not going to send you the bill. I wanted you to know there is one.' },
  },
};

const griet: DialogueTree = {
  start: (g) => (st(g) === 'guilds' ? 'm1' : 'z'),
  nodes: {
    m1: { text: 'Griet Maes. Forty forges, and I\'m the one who drew the short nail. She says she owns us. Does she?', next: 'm2' },
    m2: {
      text: 'I don\'t care who does, tell you the truth. I\'ve had three owners. I want to know, does she pay?',
      options: [
        { text: 'She pays. I\'ve known her a long time, and she\'s never once been late.', effect: (g) => g.setFlag('hildaWord', 'vouched'), next: 'm3' },
        { text: 'She pays. And you ought to know what your heat comes out of.', effect: (g) => g.setFlag('hildaWord', 'told'), next: 'm5' },
      ],
    },
    m3: { text: 'Never late. That\'s the nicest thing anybody\'s said to me about an owner.', next: 'm4' },
    m4: { text: 'Friday, then. I\'ll tell them it\'s Friday.', effect: (g) => g.setStage(HA, 'pins') },
    m5: { text: 'Out of the Hill.', options: [{ text: 'Out of the dragon.', next: 'm6' }] },
    m6: { speaker: 'narrator', text: 'Griet looks up the Hill, to where the dome shows over the roofs with something lying across it. She has worked under it every day this week.', next: 'm7' },
    m7: { text: 'My furnace has got a sort of a beat to it. I thought that was the pump.', next: 'm8' },
    m8: { text: 'I\'ve eleven people on my floor. I can\'t send them home for that. But I\'ll tell them. They can hate it same as me. Friday?', next: 'm9' },
    m9: { as: 'a13_hilda', text: 'Friday.', effect: (g) => g.setStage(HA, 'pins') },
    z: { text: (g) => (g.flag('hildaWord') === 'told' ? 'I told them. Two walked out. They were back by the afternoon. It\'s warm in there, that\'s the trouble.' : 'First owner I ever had who knew what a crucible cost.') },
  },
};

// ================================================================ The quest

const QUESTS: Record<string, QuestDef> = {
  [HA]: {
    id: HA, name: 'Hilda in Ambry', story: { chapter: 62, title: 'Hilda in Ambry', act: ACT }, next: ['storyBrood', 'row'],
    notes: (g, s) => {
      if (s === 'livia') return 'The chains on the Old Mother have to come off before the ground opens in the Sallow Wood. Livia Kroes is on the Top of Ambry, behind Saint Ilse, where I left her.';
      if (s === 'board') return 'A board came down out of the bell tower with the irons, a hundred and forty years ago, and nobody has read it.';
      if (s === 'hilda') return 'There are locks on the pins, and the name on the notice is Harrowgate. Hilda is at the Corvo palace, on Piazza Nova.';
      if (s === 'guilds') return 'Hilda will send up the keys if I stand beside her in front of the forgemasters. Griet Maes speaks for them.';
      if (s === 'pins') return deal(g) === 'refused' ? 'Hilda won\'t unlock the pins, and she won\'t stop me breaking them. Four rings, at the drum\'s corners.' : 'Hilda has sent the keys up to the Top. Four rings, at the drum\'s corners.';
      if (s === 'up') return 'The last pin is out.';
      return `The Old Mother is awake, and gone south, and the brood have gone after her. Hilda Harrowgate owns the Hill's debt and the pipe under it. She means to keep Ambry paid. ${deal(g) === 'refused' ? 'I wouldn\'t stand beside her.' : deal(g) === 'bargain' ? 'I stood beside her, and she\'s running the pipe at half through the night.' : 'I stood beside her.'}`;
    },
    objectives: (g, s) => {
      if (s === 'livia') return [{ text: 'Tell Livia Kroes what the chains are, on the Top of Ambry', marker: 'a13_livia' }];
      if (s === 'board') return g.flag('a13Board') ? [{ text: 'Talk to Livia', marker: 'a13_livia' }] : [{ text: 'Turn over the board', marker: 'a13Board' }];
      if (s === 'hilda') return [{ text: 'Find Hilda Harrowgate at the Corvo palace, on Piazza Nova', marker: 'a13_hilda' }];
      if (s === 'guilds') return [{ text: 'Answer Griet Maes', marker: 'a13_griet' }];
      if (s === 'pins') return [1, 2, 3, 4].map((k) => ({ text: `Draw the ${['north-west', 'north-east', 'south-east', 'south-west'][k - 1]} pin`, marker: 'a13Pin' + k, done: out(k)(g) }));
      return [];
    },
    marks: (g, s): Marks => (s === 'livia' || (s === 'board' && g.flag('a13Board')) ? { a13_livia: '?' } : s === 'hilda' ? { a13_hilda: '?' } : s === 'guilds' ? { a13_griet: '?' } : {}),
    advance: (g, s) => (s === 'pins' && allOut(g) ? 'up' : null),
    walk: {
      cast: ['a13_livia', 'a13_hilda', 'a13_griet', 'a13_hugo', 'a13_maren', 'a13_pieter', 'a13_fitter'],
      auto: { up: 'done' },
      from: { quests: { storyCamp6: 'done', storyStair: 'done', storyLight: 'done', storyLanding: 'done', storyCrossingRoll: 'done', storyLetterCredit: 'done', storyWarmGround: 'done', storyWardens: 'done', storySallowWood: 'done', storyWoodRemembers: 'done', [HA]: 'livia' }, flags: { stairCarried: 'piet', sallowWord: 'spoken' } },
    },
  },
};

const here = (g: GameApi) => !!st(g);
const atPins = (g: GameApi) => st(g) === 'pins' || st(g) === 'up';
const face = { x: AX, z: TOP.z };

export const ACT_SEVEN_G: RegionContent = {
  id: 'actSevenG',
  npcs: [
    npc('a13_livia', 'Livia Kroes', 'Warden of Saint Ilse', LIVIA_LOOK, SQUARE, face, here),
    npc('a13_hugo', 'Hugo Brandt', 'Warden of Saint Ilse', HUGO, { ...STAND[0], x: STAND[0].x - 2 }, face, here),
    npc('a13_maren', 'Maren Doss', 'Warden of Saint Ilse', MAREN, { ...STAND[1], x: STAND[1].x + 2 }, face, here),
    npc('a13_pieter', 'Pieter Lam', 'Warden of Saint Ilse', PIETER, { ...STAND[2], x: STAND[2].x + 2 }, face, here),
    npc('a13_hilda', 'Hilda Harrowgate', 'Partner, Harrowgate & Daughters', HILDA, PALACE, GRIET_AT, (g) => here(g) && st(g) !== 'livia' && st(g) !== 'board' && !at(g, 'storyWarmGlass')),
    npc('a13_fitter', 'Joost', 'Fitter, Harrowgate & Daughters', FITTER, { x: PALACE.x + 2, z: PALACE.z - 3 }, GRIET_AT, (g) => here(g) && st(g) !== 'livia' && st(g) !== 'board' && !at(g, 'storyWarmGlass')),
    npc('a13_griet', 'Griet Maes', 'Speaks for the forgemasters', GRIET, GRIET_AT, PALACE, (g) => st(g) === 'guilds' || ((atPins(g) || st(g) === 'done') && deal(g) !== 'refused')),
  ],
  dialogue: {
    a13_livia: livia, a13_hilda: hilda, a13_griet: griet,
    a13_hugo: warden('She\'s cold on this side. She was never cold. I\'ve been trying to tell myself it\'s the wind.', 'I\'ve kept a link. Livia says it\'s evidence. I just didn\'t want it to be nothing.'),
    a13_maren: warden('I propped a door with it. Every day for a week. I\'m never going to stop hearing about this, am I?', 'I\'m writing a song about it. It\'s got a verse about the door. I thought I\'d better get in first.'),
    a13_pieter: warden('That\'s my great-grandfather\'s hand. We\'ve got his spectacles at home.', 'He did write it down. They always said he was a careful man. I\'m going to tell everybody. I\'ve started with the pigeons.'),
    a13_fitter: warden('I followed that pipe for her. Two days in a drain with a candle. She paid me before I\'d washed.', 'She goes down there herself, nights, and puts her hand on it. Don\'t say I said.'),
  },
  quests: QUESTS,
  scenes: [
    {
      // The last pin is out
      id: 'a13Up', land: 'serra', at: [MOTHER.x, MOTHER.z], r: 48, when: (g) => st(g) === 'up',
      beats: [
        { who: 'a13_hugo', face: [MOTHER.x, MOTHER.z], anim: 'idle', say: 'Nothing. She\'s not moving. Livia, are we too late?', wait: 4 },
        { who: 'a13_pieter', face: [MOTHER.x, MOTHER.z], anim: 'idle', say: 'Give her a minute. I take longer than that to get up, and I\'m only eighty-eight.', wait: 4 },
        { who: 'a13_maren', face: [MOTHER.x, MOTHER.z], anim: 'idle', say: 'Her eye\'s open.', wait: 2, effect: (g) => g.quake(0.4) },
        { who: 'a13_maren', face: [MOTHER.x, MOTHER.z], anim: 'idle', say: 'She\'s looking at us. She\'s looking at every one of us.', wait: 3, effect: (g) => g.quake(1) },
        { who: 'a13_livia', face: [MOTHER.x, MOTHER.z], anim: 'talk', say: 'Down! Everybody down!', effect: (g) => { g.setFlag('a13Gone', 1); g.quake(1); g.dragonOver?.(); } },
        { who: 'comp', say: (g) => compSays(g, { wenna: 'She could have burned the lot of us. She looked, and she went.', ottilie: 'She\'s going south. They\'re all going. Look, the little ones are behind her.', tam: 'I\'d like it noted that she had us, and she let us off.', ned: 'Goodbye! Goodbye, dragon! She didn\'t eat anybody!', fdave: 'Straight as a goose. She knows where she\'s off to.', daejon: 'I\'d have been angrier than that. In her place.', disa: 'I\'ve left a few towns that way myself.', wend: 'Put your hand flat on the ground. There. That\'s it going down.' }) },
        { who: 'a13_hugo', face: 'you', anim: 'idle', say: 'South. What\'s south?', wait: 3 },
        { who: 'a13_livia', face: 'you', anim: 'talk', say: 'Sugar. And everyone who cuts it.', effect: (g) => g.setStage(HA, 'done') },
      ],
    },
  ],
  readables: {
    a13Board: {
      title: 'The back of the board',
      body: `It's an oak board, as long as your arm, with a hole at each end for the rope. The front is blank. Somebody has cut letters into the back with a small knife and a lot of patience, and rubbed lampblack in so they'd show.

TO WHOEVER TAKES THESE DOWN.

DON'T PUT THEM IN HER. THEY DRAW HER HEAT AND PEOPLE DIE OF IT, IN THE FOREST, WHERE YOU WON'T SEE. NINE OF THEM CAME AND TOLD ME. I HELD THE LAMP.

I SHOULD HAVE GONE TO THE BISHOP. I MEANT TO, ON THE MONDAY. IT HAS BEEN A YEAR. I'M TELLING YOU INSTEAD.

J. LAM, WARDEN`,
      effect: (g) => { if (st(g) === 'board') g.setFlag('a13Board', 1); },
    },
    a13Notice: {
      title: 'A notice, wired to the ring',
      body: `HARROWGATE & DAUGHTERS

These fittings are the property of the Hill Works, whose debts are held by the above. They are not to be moved, struck, oiled or prayed at.

Enquiries to H. Harrowgate, the Corvo palace, Piazza Nova, any day before nine or after five. If it's about Friday's wages: yes.`,
    },
  },
  things: [
    { land: 'serra', id: 'a13Board', x: BOARD.x, z: BOARD.z, label: 'Turn over the board', radius: 1.8, read: 'a13Board', when: (g) => here(g) && st(g) !== 'livia' },
    { land: 'serra', id: 'a13Notice', x: STAND[3].x - 1.2, z: STAND[3].z + 1.2, y: TOP.y, label: 'Read the notice', radius: 1.8, read: 'a13Notice', when: (g) => here(g) && st(g) !== 'done' && st(g) !== 'up' },
    ...[1, 2, 3, 4].map((k) => ({
      land: 'serra' as const, id: 'a13Pin' + k, x: STAND[k - 1].x, z: STAND[k - 1].z, y: TOP.y, label: 'Draw the pin', radius: 2.2,
      when: (g: GameApi) => st(g) === 'pins' && !out(k)(g),
      use: (g: GameApi) => {
        g.setFlag('a13P' + k, 1); g.quake(0.25);
        g.toast(deal(g) === 'refused' ? 'It takes six blows with Hugo\'s hammer. The lock goes, and the pin comes out hot enough to smoke on the wet stone.' : 'The key turns. The pin comes out hot enough to smoke on the wet stone, and the chain goes slack all the way up the dome.');
      },
    })),
  ],
  pieces: [
    { id: 'a13BoardPiece', kind: 'sign', x: BOARD.x, z: BOARD.z - 0.6, ry: 0, small: true, fallen: true, words: ['', '', ''], when: (g) => here(g) },
    { id: 'a13NoticePiece', kind: 'sign', x: STAND[3].x - 1.2, z: STAND[3].z + 2, y: TOP.y, ry: Math.PI * 0.75, small: true, words: ['HARROWGATE', '& DAUGHTERS'], when: (g) => here(g) && st(g) !== 'done' && st(g) !== 'up' },
  ],
};
