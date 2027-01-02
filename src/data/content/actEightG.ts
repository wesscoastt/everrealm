import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { COMPANIONS } from '../companions';
import { at, compSays, type Marks } from './kit';
import type { RegionContent } from './types';
import { DROP } from '../../world/cellarRow';
import { DRIFT, driftAt, hollowAt, hollowFloor, MOUTHPIECE, SEAM } from '../../world/greenSeam';
import { JOAN_LOOK } from './actSevenC';

// THE GREEN, the main story's eighth act, seventh part (docs/STORY_PLAN.md, "Act VIII. The Green, as built"):
//
//   LXXI   The Green Seam (storyGreenSeam): down the watch's stair into the Drop with Joan and Ottilie, and along the hollow
//          where the dragon lay (world/greenSeam.ts). Three collars on the way have to be shut first, and the pipe kicks if
//          you shut a hot one while there's a cooler one still open, so you read all three and start with the coolest. The
//          cavern: everything that was ever wood is in leaf. Ottilie cries, and measures it. The speaking tube still works.
//   LXXII  The Speaking Tube (storySpeakingTube): Joan goes through the iron door with the plumb bob and bars it behind her.
//          She reads the numbers up the tube, and Ottilie reads them back. The wheel stops at thirty-six turns of forty. She
//          asks you what the gauge at your end says. It says four. `lastWord` = 'true' (you read it out) or 'home' (you tell
//          her it's shut, and to come up). She can hear it, so she knows. She shuts it. The fifth of the story's losses.
//
// Cast: Joan Harrowgate; Ottilie Fenn (she's here whether or not she travels with you).
//
// Next: LXXIII, What Joan Left (storyJoanLeft, actEightH.ts).

const GS = 'storyGreenSeam', TU = 'storySpeakingTube';
const ACT = 'The Green';

const gs = (g: GameApi) => at(g, GS), tu = (g: GameApi) => at(g, TU);
const told = (g: GameApi) => g.flag('doorWord') === 'told';

type Pt = { x: number; z: number; y?: number };
const OTT = COMPANIONS.ottilie.look as Appearance;

// ---- The three collars, coolest first is the order to shut them. In the order you pass them: 61, 84, 47 on Joan's glass
const COLLARS = [
  { id: 'a', t: 0.24, side: 2.2, line: 61, order: 1 },
  { id: 'b', t: 0.52, side: -2.2, line: 84, order: 2 },
  { id: 'c', t: 0.8, side: 2.2, line: 47, order: 0 },
];
const beside = (t: number, s: number): Pt => { const p = hollowAt(t), q = hollowAt(t + 0.01), l = Math.hypot(q.x - p.x, q.z - p.z) || 1, x = p.x - (q.z - p.z) / l * s, z = p.z + (q.x - p.x) / l * s, y = hollowFloor(x, z); return { x, z, y: Number.isFinite(y) ? y : p.y }; };
const readAll = (g: GameApi) => COLLARS.every((c) => g.flag('a22R' + c.id));
const shutN = (g: GameApi) => Number(g.flag('a22Shut') ?? 0);

// Where they are: at the bottom of the Drop, then by the pipe, then at the iron door
const FOOT: Pt = { ...beside(0.07, 1.2) }, FOOT2: Pt = { ...beside(0.09, -1.3) };
const BY_PIPE: Pt = { x: SEAM.x + 4.5, z: SEAM.z + 1.5, y: SEAM.y };
const AT_TUBE: Pt = { x: MOUTHPIECE.x - 1.4, z: MOUTHPIECE.z + 1.2, y: SEAM.y };
const AT_DOOR: Pt = { ...driftAt(DRIFT.len - 2.4) }, DOOR: Pt = { ...driftAt(DRIFT.len) };

const npc = (id: string, name: string, title: string, look: Appearance, p: Pt, face: Pt, when: (g: GameApi) => boolean, anim: 'idle' | 'talk' | 'sit' = 'idle') =>
  ({ land: 'serra' as const, id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z] as [number, number], face: [face.x, face.z] as [number, number], anim, y: p.y }], barks: [] as string[], when });

// ================================================================ LXXI. Going down

const joanDown: DialogueTree = {
  start: (g) => (gs(g) === 'drop' ? 'j1' : gs(g) === 'collars' ? (shutN(g) ? 'j8' : 'j6') : gs(g) === 'seam' ? 'k1' : 'z'),
  nodes: {
    j1: {
      text: (g) => (told(g) ? 'Delia\'s cut my hair. I look like a boiled egg. Don\'t say anything.' : 'I\'ve told Delia we\'ll be back for supper. She\'s getting a chicken.'),
      next: 'j2',
    },
    j2: { text: 'I\'ve brought Ottilie. She came down on the packet with Delia, or she was here already, I don\'t know, I turned round and she had the other end of the tape.', next: 'j3' },
    j3: { as: 'a22_ottilie', text: 'I was here already.', next: 'j4' },
    j4: { text: 'She writes a sevens like a one. Otherwise she\'ll do.', next: 'j5' },
    j5: { text: 'Now. Three collars between here and the seam. We shut them on the way down, so there\'s less behind that last one when I get to it. Here\'s my glass. Read all three before you touch any.', next: 'j6', effect: (g) => { if (gs(g) === 'drop') { if (g.compActive() === 'ottilie') g.compDismiss(); g.setStage(GS, 'collars'); } } },
    j6: { text: 'Coolest first. Then the next, and the hottest last. If you shut a hot one while there\'s a cool one still pulling, it\'ll kick, and it\'ll open the lot again. I\'d show you the scar, but I\'d have to sit down.', next: 'j7' },
    j7: { text: 'It\'s not a hard sum. It\'s only that nobody does it.' },
    j8: { text: 'I heard that go home. Lovely. Next coolest.' },

    // ---- By the pipe
    k1: { speaker: 'narrator', text: 'Joan has stopped a few feet from the pipe with her hands in her coat pockets. The light\'s on her face. She looks about nineteen.', next: 'k2' },
    k2: { text: 'I\'ve spent thirty years telling people how much of this stuff they could take. I never once thought to go and look at some that nobody had.', next: 'k3' },
    k3: {
      text: 'It\'s an oak prop, that. It was cut in February. It\'s got acorns on.',
      options: [
        { text: 'It\'s beautiful.', next: 'k4' },
        { text: 'What is it doing here?', next: 'k5' },
      ],
    },
    k4: { text: 'It is. That\'s not a word I get to use at work.', next: 'k6' },
    k5: { text: 'Same as anywhere. It wants to get up. Only she lay on it for three hundred years, and it got warm, and it stopped wanting to go up and started wanting to grow. I expect there\'s a better word. Ask Ottilie.', next: 'k6' },
    k6: { as: 'a22_ottilie', text: 'I haven\'t got one. I\'ve been looking.', next: 'k7' },
    k7: { text: 'That brass thing on the post is a speaking tube. It goes along the wall to the last valve. The fitters used it to order their dinners. See if it works. I\'ll walk on to the far end.', effect: (g) => { if (gs(g) === 'seam') g.setStage(GS, 'tube'); } },
    z: { text: 'Go and say something down that tube. Something sensible.' },
  },
};

const ottDown: DialogueTree = {
  start: (g) => (gs(g) === 'done' ? 'z' : gs(g) === 'seam' || gs(g) === 'tube' ? 'p1' : 'o1'),
  nodes: {
    o1: {
      text: 'She lay on her left side. You can see it, it\'s all here. I keep wanting to walk round the edge, so I don\'t tread on her.',
      options: [
        { text: 'How\'s Joan?', next: 'o2' },
        { text: 'How are you?', next: 'o3' },
      ],
    },
    o2: { text: 'She let me carry the glass. She doesn\'t let anyone carry the glass. I don\'t like it.', next: 'o4' },
    o3: { text: 'I\'m writing everything down. That\'s how I am.', next: 'o4' },
    o4: { text: 'She\'s left her drills up at the table. All of them, wiped. Why would she wipe them?' },
    p1: { text: 'Two hundred and six feet round. I paced it twice. I got the same number both times, and I was crying, so I think it must be right.' },
    z: { text: 'It works! She said "Is that you?" and I said "Yes," and she said "Well, don\'t shout."' },
  },
};

// ================================================================ LXXII. At the door, and at the tube

const joanDoor: DialogueTree = {
  start: (g) => (tu(g) === 'door' ? 'a1' : 'z'),
  nodes: {
    a1: { text: 'It\'s a good door. Somebody cared about that door.', next: 'a2' },
    a2: { speaker: 'narrator', text: 'There\'s a bar for it, as thick as your arm, leaning on the wall. It\'s leaning on the far side.', next: 'a3' },
    a3: {
      text: 'You know, then. Hilda told you. She went grey in the middle of the soup.',
      options: [
        { text: 'Let me do it. Tell me what to listen for.', next: 'a4' },
        { text: 'There must be another way.', next: 'a5' },
        { text: 'I know. I came to walk down with you.', next: 'a6' },
      ],
    },
    a4: { text: 'It\'s like the last bit of a jar lid, but it\'s a church. There. Now you know as much as I can tell you. It took me thirty years to get the rest, and we\'ve got till about teatime.', next: 'a7' },
    a5: { text: 'I had three. I did them properly, with the working. They\'re in the blue book. They all come out at the same number of people, and it\'s got two noughts on it.', next: 'a7' },
    a6: { text: 'Did you? That\'s nice. People generally want to argue.', next: 'a7' },
    a7: { text: (g) => (told(g) ? 'Delia knows, so that\'s done. She threw a bowl at me. It was the best conversation we\'ve had in years.' : 'I didn\'t tell Delia. I had it all ready. And she was so pleased about the chicken.'), next: 'a8' },
    a8: { text: 'I used to be right to win. I want to say that to somebody. I\'d be right at people. I\'d look round to see who minded.', next: 'a9' },
    a9: { text: 'I don\'t mind who minds, today. It\'s very restful.', next: 'a10' },
    a10: {
      text: 'You\'ll want to go back to the tube. Ottilie has to read me every number back, or I\'ll lose count. Tell her not to do voices.',
      options: [
        { text: 'Thank you, Joan.', next: 'a11' },
        { text: 'What do I tell Hilda?', next: 'a12' },
      ],
    },
    a11: { text: 'Send me a bill. And you can tell Hilda something.', next: 'a12' },
    a12: { text: (g) => (told(g) ? 'Tell her the ten feet of cap was right. No. She knows that. Tell her she reads a drawing very well.' : 'Tell her the ten feet of cap was right. No. She knows that. Tell her I liked the bread.'), next: 'a13' },
    a13: { speaker: 'narrator', text: 'She takes the plumb line out of her pocket and looks at it, and hangs it on the bolt by the door, on this side. Then she goes through. You hear the bar go across.', effect: (g) => { if (tu(g) === 'door') g.setStage(TU, 'tube'); } },
    z: { text: 'It\'s a good door.' },
  },
};

const ottTube: DialogueTree = {
  start: (g) => (tu(g) === 'door' ? 'w1' : tu(g) === 'tube' ? 't1' : 'y1'),
  nodes: {
    w1: { text: 'She\'s down at the end by the door. She said she wanted a word with you, and I was to test the tube. I\'ve tested it. It\'s fine. It was fine the first time.' },

    t1: { as: 'a22_joan', text: 'Is it on? How do you tell if it\'s on?', next: 't2' },
    t2: { text: 'It\'s a tube, Joan. It\'s just a tube.', next: 't3' },
    t3: { as: 'a22_joan', text: 'Right. It\'s hot. It\'s ninety-four on the glass, put that. The wheel\'s about as big as a cart\'s. There\'s a root through it, and it\'s got a daisy on. I\'m cutting the root. I\'m leaving the daisy.', next: 't4' },
    t4: { text: 'Ninety-four. One daisy.', next: 't5' },
    t5: { as: 'a22_joan', text: 'One. Two. It turns. Oh, you beauty. Three.', next: 't6' },
    t6: { text: 'Three.', next: 't7' },
    t7: { speaker: 'narrator', text: 'It goes on like that. Joan says a number, and Ottilie says it back and puts a stroke in the book. By fifteen, Joan has stopped saying anything in between. By twenty, you can hear her breathing before each one.', next: 't8' },
    t8: { as: 'a22_joan', text: 'Twenty-eight. Did I ever tell you about Ennis and Pol?', next: 't9' },
    t9: { text: 'Twenty-eight. No.', next: 't10' },
    t10: { as: 'a22_joan', text: 'They worked for me at the Rill. I said the shaft was sound. It was sound. It was what was in it. I\'ve gone through that sum every night for years, and there\'s nothing wrong with it. I\'d so like there to have been something wrong with it. Twenty-nine.', next: 't11' },
    t11: { text: 'Twenty-nine.', next: 't12' },
    t12: { as: 'a22_joan', text: 'You check everything, Ottilie. Even mine. Especially mine.', next: 't13' },
    t13: { text: 'I do. I will. Joan, what does the glass say?', next: 't14' },
    t14: { as: 'a22_joan', text: 'I\'ve put the glass down. Thirty.', next: 't15' },
    t15: { speaker: 'narrator', text: 'Thirty-four takes a long time. Thirty-five takes longer. Behind you, the pipe has started to tick, the way a kettle does after you\'ve taken it off.', next: 't16' },
    t16: { as: 'a22_joan', text: 'Thirty-six. It\'s stopped. It feels shut. If I were anybody else I\'d say it was shut.', next: 't17' },
    t17: { speaker: 'narrator', text: 'Ottilie\'s looking at the brass dial on the pipe. So are you. It ought to be at nothing. It\'s at four.', next: 't18' },
    t18: { as: 'a22_joan', text: 'There\'s a dial your end. What does it say? Not you, Ottilie, you\'ve got a voice on. You, the other one. What does it say?', next: 't19' },
    t19: {
      text: 'Don\'t. Please. She\'d come up. If we said, she\'d come up.',
      options: [
        { text: 'It says four, Joan.', effect: (g) => g.setFlag('lastWord', 'true'), next: 'u1' },
        { text: 'It says nothing. It\'s shut. Come on up.', effect: (g) => g.setFlag('lastWord', 'home'), next: 'v1' },
      ],
    },
    u1: { as: 'a22_joan', text: 'Four. Thank you. I thought it was four.', next: 'u2' },
    v1: { speaker: 'narrator', text: 'There\'s a gap. You can hear the metal creaking, and under it, very small, somebody laughing through their nose.', next: 'v2' },
    v2: { as: 'a22_joan', text: 'That was kind. You\'re a terrible liar. It\'s four, I can hear it from here.', next: 'u2' },
    u2: { as: 'a22_joan', text: 'Ottilie. There\'s a plumb line on the bolt by the door. It hangs straight. That\'s all it\'s for. Have you got your pencil?', next: 'u3' },
    u3: { text: 'Yes.', next: 'u4' },
    u4: { as: 'a22_joan', text: 'Thirty-seven.', next: 'u5' },
    u5: { text: 'Thirty-seven.', next: 'u6' },
    u6: { as: 'a22_joan', text: 'Thirty-eight. There\'s a good girl.', next: 'u7' },
    u7: { text: 'Thirty-eight.', next: 'u8' },
    u8: { as: 'a22_joan', text: 'Thirty-nine. Oh, listen to that. Can you hear that? It\'s going to seat.', next: 'u9' },
    u9: { text: 'Thirty-nine. I can hear it. Joan, I can hear it.', next: 'u10' },
    u10: { film: 'thirtyNine', speaker: 'narrator', text: 'You felt it through your boots before you heard it: one deep note, like a door closing in a house where you used to live. The dial\'s at nothing. All over the cavern the pipe has stopped ticking.', next: 'u11', effect: (g) => { if (tu(g) === 'tube') { g.quake(0.8); g.storyTheme('lament', 90); g.setStage(TU, 'after'); } } },
    u11: { text: 'Forty.', next: 'u12' },
    u12: { speaker: 'narrator', text: 'She waits, with her pencil on the paper. Nobody has said forty.' },

    y1: { text: 'Forty.', next: 'y2' },
    y2: { speaker: 'narrator', text: 'She says it down the tube. She listens. She says it again, a bit louder, in case it\'s that.', next: 'y3' },
    y3: {
      text: 'She has to say it first, and then I say it back. That\'s how it goes. I can\'t put the stroke in till she\'s said it.',
      options: [
        { text: 'It\'s shut, Ottilie. She did it.', next: 'y4' },
        { text: 'Say nothing. Sit down beside her.', next: 'y5' },
      ],
    },
    y4: { text: 'I know. I\'ve got the dial. It\'s nothing. It\'s exactly nothing, she got it exactly.', next: 'y6' },
    y5: { speaker: 'narrator', text: 'You sit with your backs against the pipe. It\'s going cold already. She leans, a bit at a time, until most of her is leaning on you.', next: 'y6' },
    y6: { text: 'I\'m going to stay by the tube. Only for a bit. Somebody ought to be on this end of it.', effect: (g) => { if (tu(g) === 'after') { g.compRapport('ottilie', 5); g.setStage(TU, 'done'); } } },
  },
};

// ================================================================ The quests

const FROM = { stairCarried: 'piet', broodEnd: 'led', hildaAmbry: 'stood', bassaDeal: 'told', strikeEnd: 'day', offerWord: 'lend', corvoFee: 'left', emptyWarn: 'bells', emptyLast: 'school', doorWord: 'told', 'comp:ottilie:joined': 1 };
const DONE = { storyCamp7: 'done', storyBrood: 'done', storyCanePitch: 'done', storyStrike: 'done', storyCorvoOffer: 'done', storyWarmGlass: 'done', storyEmptyHill: 'done', storySisters: 'done' };

const QUESTS: Record<string, QuestDef> = {
  [GS]: {
    id: GS, name: 'The Green Seam', story: { chapter: 71, title: 'The Green Seam', act: ACT }, next: [TU, 'door'],
    notes: (_g, s) => {
      if (s === 'drop') return 'Joan is going down to shut the last valve. She and Ottilie are waiting at the bottom of the Drop. The watch have pinned a stair to the side of it.';
      if (s === 'collars') return 'Three collars on the pipe have to be shut on the way down. Read all three with Joan\'s glass first, then shut the coolest, the next, and the hottest last. A mistake opens them all again.';
      if (s === 'seam') return 'The three collars are shut. The hollow opens out under the cathedral, where the Corvo\'s pipe goes into the green.';
      if (s === 'tube') return 'A speaking tube runs from a post by the pipe to the last valve. Joan has walked on to the far end.';
      return 'We found the green seam. Everything down there that was ever wood has come into leaf. The tube to the last valve still works.';
    },
    objectives: (g, s) => {
      if (s === 'drop') return [{ text: 'Meet Joan and Ottilie at the bottom of the Drop, in Cellar Row', marker: 'a22_joan_foot' }];
      if (s === 'collars') return readAll(g)
        ? [{ text: `Shut the collars, coolest first (${shutN(g)}/3)` }, ...COLLARS.map((c) => ({ text: `The one at ${c.line}`, done: shutN(g) > c.order, marker: 'a22C' + c.id }))]
        : COLLARS.map((c, i) => ({ text: `Read the ${['first', 'second', 'third'][i]} collar`, done: !!g.flag('a22R' + c.id), marker: 'a22R' + c.id }));
      if (s === 'seam') return [{ text: 'Go on down to where the pipe meets the green', marker: 'a22_joan_pipe' }];
      if (s === 'tube') return [{ text: 'Try the speaking tube', marker: 'a22Tube' }];
      return [];
    },
    marks: (_g, s): Marks => (s === 'drop' ? { a22_joan_foot: '?' } : s === 'seam' ? { a22_joan_pipe: '?' } : {}),
    walk: { cast: ['a22_joan_foot', 'a22_ottilie_foot', 'a22_joan_pipe', 'a22_ottilie'], from: { quests: { ...DONE, [GS]: 'drop' }, flags: FROM } },
  },
  [TU]: {
    id: TU, name: 'The Speaking Tube', story: { chapter: 72, title: 'The Speaking Tube', act: ACT }, next: ['storyJoanLeft', 'bob'],
    notes: (g, s) => {
      if (s === 'door') return 'Joan is at the iron door at the end of the drift. The last valve is behind it.';
      if (s === 'tube') return 'Joan has barred the door behind her. She\'ll call the turns up the tube, and Ottilie will read them back.';
      if (s === 'after') return 'The last valve is shut. Nobody has said forty.';
      return `Joan Harrowgate shut the last valve by ear, and it cost her life. ${g.flag('lastWord') === 'home' ? 'I told her it was already shut. She thanked me, and went on turning.' : 'She asked me what the dial said, and I told her.'}`;
    },
    objectives: (_g, s) => {
      if (s === 'door') return [{ text: 'Go to Joan, at the iron door', marker: 'a22_joan' }];
      if (s === 'tube') return [{ text: 'Go back to Ottilie at the speaking tube', marker: 'a22_ottilie' }];
      if (s === 'after') return [{ text: 'Stay with Ottilie', marker: 'a22_ottilie' }];
      return [];
    },
    marks: (_g, s): Marks => (s === 'door' ? { a22_joan: '?' } : s === 'tube' || s === 'after' ? { a22_ottilie: '?' } : {}),
    walk: { cast: ['a22_joan', 'a22_ottilie'], from: { quests: { ...DONE, [GS]: 'done', [TU]: 'door' }, flags: FROM } },
  },
};

const down = (g: GameApi) => gs(g) === 'drop' || gs(g) === 'collars';
const deep = (g: GameApi) => gs(g) === 'seam' || gs(g) === 'tube' || (gs(g) === 'done' && !!tu(g) && !at(g, 'storyJoanLeft')) || (gs(g) === 'done' && !tu(g));

export const ACT_EIGHT_G: RegionContent = {
  id: 'actEightG',
  npcs: [
    npc('a22_joan_foot', 'Joan Harrowgate', 'Engineer, Harrowgate & Daughters', JOAN_LOOK, FOOT, DROP, down),
    npc('a22_ottilie_foot', 'Ottilie Fenn', 'Surveyor\'s apprentice', OTT, FOOT2, DROP, down),
    npc('a22_joan_pipe', 'Joan Harrowgate', 'Engineer, Harrowgate & Daughters', JOAN_LOOK, BY_PIPE, SEAM, (g) => gs(g) === 'seam'),
    npc('a22_joan', 'Joan Harrowgate', 'Engineer, Harrowgate & Daughters', JOAN_LOOK, AT_DOOR, DOOR, (g) => gs(g) === 'tube' || tu(g) === 'door'),
    npc('a22_ottilie', 'Ottilie Fenn', 'Surveyor\'s apprentice', OTT, AT_TUBE, MOUTHPIECE, deep),
  ],
  dialogue: { a22_joan_foot: joanDown, a22_joan_pipe: joanDown, a22_ottilie_foot: ottDown, a22_joan: joanDoor, a22_ottilie: { start: (g) => (tu(g) ? ottTube.start(g) : ottDown.start(g)), nodes: { ...ottDown.nodes, ...ottTube.nodes } } },
  quests: QUESTS,
  scenes: [
    {
      id: 'a22Cavern', land: 'serra', at: [SEAM.x + 3, SEAM.z + 3], r: 13, when: (g) => gs(g) === 'seam',
      beats: [
        { who: 'a22_ottilie', face: 'you', anim: 'talk', say: 'Oh. Oh, look. Look at it.', wait: 2.4, effect: (g) => g.storyTheme('wonder', 60) },
        { who: 'comp', say: (g) => compSays(g, { wenna: 'I don\'t want to touch anything. I want to touch all of it.', tam: 'All right. I\'ve seen a thing. I can go home now, I\'ve seen a thing.', ned: 'It\'s spring down here. Nobody\'s told it.', fdave: 'There\'s moss like this up the Rill. You find a good trout under moss like this.', daejon: 'My mother would have known the word for that colour. She had words for green.', disa: 'So this is what they were burning to make horseshoes.', wend: 'Everything my mothers planted in that wood, they planted to keep somebody away from this.' }) },
      ],
    },
  ],
  things: [
    ...COLLARS.flatMap((c) => {
      const p = beside(c.t, c.side), where = { land: 'serra' as const, x: p.x, z: p.z, y: p.y, radius: 2.4 };
      return [
        {
          ...where, id: 'a22R' + c.id, label: 'Hold Joan\'s glass to the collar', when: (g: GameApi) => gs(g) === 'collars' && !g.flag('a22R' + c.id),
          use: (g: GameApi) => { g.setFlag('a22R' + c.id, 1); g.toast(`The silver goes up to ${c.line} and stops.`); },
        },
        {
          ...where, id: 'a22C' + c.id, label: `Shut the collar at ${c.line}`, when: (g: GameApi) => gs(g) === 'collars' && readAll(g) && shutN(g) <= c.order,
          use: (g: GameApi) => {
            if (shutN(g) !== c.order) { g.setFlag('a22Shut', 0); g.quake(0.7); g.toast('The pipe kicks like a mule, and every collar you\'ve shut bangs open again. Coolest first.'); return; }
            g.setFlag('a22Shut', c.order + 1); g.quake(0.2);
            if (c.order === 2) { g.toast('The last collar grinds home. Behind you, all the way back up the hollow, the pipe goes quiet.'); g.setStage(GS, 'seam'); } else g.toast(`The collar at ${c.line} goes home with a clunk.`);
          },
        },
      ];
    }),
    {
      land: 'serra', id: 'a22Tube', x: MOUTHPIECE.x, z: MOUTHPIECE.z + 1, y: SEAM.y, label: 'Speak into the tube', radius: 2.4, when: (g) => gs(g) === 'tube',
      use: (g) => { g.toast('"Hello?" you say. A long way off, very small and very clear, Joan Harrowgate says, "You\'re standing too close to it."'); g.setStage(GS, 'done'); },
    },
  ],
  pieces: [
    ...COLLARS.map((c) => { const p = beside(c.t, c.side + Math.sign(c.side) * 0.5); return { id: 'a22P' + c.id, kind: 'collar' as const, x: p.x, z: p.z, y: p.y, ry: 0, when: (g: GameApi) => !!gs(g) }; }),
    { id: 'a22Bob', kind: 'plumb', x: driftAt(DRIFT.len - 1.6, 0.3).x, z: driftAt(DRIFT.len - 1.6, 0.3).z, y: SEAM.y, ry: -DRIFT.a + Math.PI / 2, when: (g) => (tu(g) === 'tube' || tu(g) === 'after' || tu(g) === 'done') && !g.flag('a23Bob') },
  ],
};
