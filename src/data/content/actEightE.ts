import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { at, compSays, type Marks } from './kit';
import type { RegionContent } from './types';
import { DROP, doorstep, dropAt, houseAt, lipAt } from '../../world/cellarRow';
import { HILDA } from './actSevenG';

// THE GREEN, the main story's eighth act, fifth part (docs/STORY_PLAN.md, "Act VIII. The Green, as built"):
//
//   LXIX  The Empty Hill (storyEmptyHill): Cellar Row, the oldest quarter, round the hole its middle went down the night the
//         dragon got up (world/cellarRow.ts). Tonight more of it goes. Hilda is on the lane with a list. Three houses on the
//         edge have somebody in them who won't or can't come out: Old Griet Zoet, who taught the whole street to read, at
//         the school; Bastian and his father's coffin-boards at the chapel end; the widow Aafke Bol with her lodger's baby.
//         You can get to two before the ground goes, and you choose which. Whoever's third is Hilda's: she goes in herself.
//         `emptyWarn` 'bells': the street's half empty already, and all three live, and Hilda's leg doesn't. 'quiet': the
//         one you leave till last dies, and Hilda comes out with the list. `emptyLast` = 'school', 'chapel' or 'widow'.
//
// Cast: Hilda Harrowgate; Griet Zoet; Bastian Prins; Aafke Bol; Constable Wil Terpstra.
//
// Next: LXX, Sisters (storySisters).

const EH = 'storyEmptyHill';
const ACT = 'The Green';

const st = (g: GameApi) => at(g, EH);
const here = (g: GameApi) => !!st(g) && !g.flag('a24Mother');
const bells = (g: GameApi) => g.flag('emptyWarn') === 'bells';
type Who = 'school' | 'chapel' | 'widow';
const WHO: Who[] = ['school', 'chapel', 'widow'];
const out = (g: GameApi, w: Who) => !!g.flag('a20_' + w);
const count = (g: GameApi) => WHO.filter((w) => out(g, w)).length;
/** The one there wasn't time for. */
const last = (g: GameApi) => g.flag('emptyLast') as Who | undefined;
const fetched = (g: GameApi, w: Who) => { g.setFlag('a20_' + w, 1); if (count(g) === 2) { g.setFlag('emptyLast', WHO.find((x) => !out(g, x))); g.setStage(EH, 'going'); } };

type Pt = { x: number; z: number };
/** The lane's safe side, by the Second Wall end, where they're bringing everyone. */
const MUSTER = dropAt(2.36, 31), LIST = dropAt(2.3, 28.5);

const GRIETZ = { skin: '#e4c4ac', hair: '#f4f0ea', hairStyle: 5, eyes: '#4a5a6a', tunic: '#4a4a5a', trim: '#c8c0b0', trousers: '#3a3a44', boots: '#1e1a18', frame: 'f', build: 0.8, height: 0.92, age: 1 } as Appearance;
const BASTIAN = { skin: '#d0a080', hair: '#4a3020', hairStyle: 3, eyes: '#3a4a3a', tunic: '#6a5a44', trim: '#3a2e22', trousers: '#4a4034', boots: '#2a2018', build: 1.2, age: 0.3 } as Appearance;
const AAFKE = { skin: '#dcb498', hair: '#8a5a34', hairStyle: 6, eyes: '#4a3a2a', tunic: '#8a4a4a', trim: '#e0d4c0', trousers: '#5a4238', boots: '#2e2420', frame: 'f', lashes: true, build: 1.14, age: 0.45 } as Appearance;
const WIL = { skin: '#c89878', hair: '#2a2220', hairStyle: 1, facial: 2, eyes: '#3a3a3a', tunic: '#3a4a6a', trim: '#c8b070', trousers: '#2a2e3a', boots: '#1a1a1e', build: 1.15, age: 0.5 } as Appearance;

const npc = (id: string, name: string, title: string, look: Appearance, p: Pt, face: Pt, when: (g: GameApi) => boolean, anim: 'idle' | 'talk' = 'idle') =>
  ({ land: 'serra' as const, id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z] as [number, number], face: [face.x, face.z] as [number, number], anim }], barks: [] as string[], when });

// ================================================================ On the lane

const hilda: DialogueTree = {
  start: (g) => (st(g) === 'lane' ? 'h1' : st(g) === 'three' ? 'h5' : st(g) === 'after' ? (bells(g) ? 'r1' : 'q1') : 'z1'),
  nodes: {
    h1: { text: (g) => (bells(g) ? 'They came out for the bells. They\'re furious. There\'s a man over there in his nightshirt who\'s told me what I am in four languages.' : 'Sixty-one doors since supper. It\'s slow. They want to find their good shoes.'), next: 'h2' },
    h2: { text: 'I\'ve three left on the list, and they\'re all on the edge. The school, the chapel house, and the Widow Bol\'s. The constable won\'t send his men. I\'d think less of him if he would.', next: 'h3' },
    h3: {
      text: 'It moved while I was writing that down. Look at the ink.',
      options: [
        { text: 'I\'ll get them.', next: 'h4' },
        { text: 'How long have we got?', next: 'h3b' },
      ],
    },
    h3b: { text: 'Joan would know. I can tell you what it\'ll cost.', next: 'h3' },
    h4: { text: 'You won\'t get round all three. I\'ve walked it. Start with whichever you couldn\'t stand not to have started with. That\'s how I\'d do it. That\'s how I do everything.', effect: (g) => { if (st(g) === 'lane') g.setStage(EH, 'three'); } },
    h5: { text: 'Go on. I\'m only counting. I\'m good at counting.' },
    // The bells were rung: everyone's out, and she's paid for it
    r1: { speaker: 'narrator', text: 'Hilda is sitting on a doorstep with one leg straight out in front of her. Somebody\'s tied it to a chair rung. She\'s ticking off the last name on the list.', next: 'r2' },
    r2: { text: 'All of them. Isn\'t that ridiculous? Every single one. I shall have to rule a line under it, and I never get to do that.', next: 'r3' },
    r3: {
      text: 'It\'s broken. I heard it. It made a noise like a pencil.',
      options: [{ text: 'You went in yourself.', next: 'r4' }],
    },
    r4: { text: 'There wasn\'t anyone else on the list. Don\'t tell Joan. Tell Joan I fell off something. No. She\'ll want to know the height.', effect: (g) => { if (st(g) === 'after') g.setStage(EH, 'done'); } },
    // It was done quietly: one of them was still inside
    q1: { speaker: 'narrator', text: 'Hilda is standing at the new edge with the list in her hand. There\'s dust in her hair and all down one side of her. She doesn\'t look round.', next: 'q2' },
    q2: { text: (g) => (last(g) === 'school' ? 'I got as far as the stairs. She was at the top. She said, "Take your hat off indoors, dear." I hadn\'t got a hat.' : last(g) === 'chapel' ? 'I had hold of his sleeve. He\'d got the last two boards under his arm. He said they were for his father, he couldn\'t leave them.' : 'She threw me the baby. She didn\'t say anything. She looked where I was standing, and she threw it. It was a very good throw.'), next: 'q3' },
    q3: {
      text: 'If I\'d rung the bells.',
      options: [
        { text: 'I told you not to. That\'s mine.', next: 'q4' },
        { text: 'You might have killed ten on the stairs.', next: 'q5' },
      ],
    },
    q4: { text: 'Is it? I\'ve only the one column. I\'ll put it down to both of us.', next: 'q6' },
    q5: { text: 'I might. That\'s how it works. You never get to see the ten.', next: 'q6' },
    q6: { speaker: 'narrator', text: 'She gets the small black book out. She holds the pencil over it for a while, and then she puts it away again without writing anything.', effect: (g) => { if (st(g) === 'after') g.setStage(EH, 'done'); } },
    z1: { text: (g) => (bells(g) ? 'They\'ve given me a stick. I\'ve asked what it cost.' : 'I\'ll write it down. I will. I only want to get the name right.') },
  },
};
const wil: DialogueTree = {
  start: (g) => (st(g) === 'done' || st(g) === 'after' ? 'z' : 'w1'),
  nodes: {
    w1: { text: 'I\'ve got four men, and they\'ve all got children. I\'ll hold the rope this end for anyone who\'s going. I won\'t tell anyone to.' },
    z: { text: (g) => (bells(g) ? 'She went past me on that lane like I was a post. I had the rope. She didn\'t want the rope.' : 'I should have gone in. You can say I shouldn\'t have. I\'ve been saying it myself.') },
  },
};

// ================================================================ The three

const school: DialogueTree = {
  start: (g) => (out(g, 'school') || st(g) === 'after' || st(g) === 'done' ? 'z' : 'g1'),
  nodes: {
    g1: { text: 'We\'re closed. Lessons are at eight. Good heavens, what have you got on your boots?', next: 'g2' },
    g2: {
      text: 'I know what it\'s doing. I\'m eighty-one, I\'m not deaf. There are fifty-four slates in that cupboard, and every one\'s got a name on it.',
      options: [
        { text: 'Give me the slates. You take my arm.', next: 'g3' },
        { text: 'The names are all down the lane, asking where you are.', next: 'g4' },
      ],
    },
    g3: { speaker: 'narrator', text: 'It takes three trips. On the third one the step you\'ve just stood on isn\'t there any more.', next: 'g5', effect: (g) => { if (st(g) === 'three' && !out(g, 'school')) fetched(g, 'school'); } },
    g4: { text: 'Are they? Well. They might have put their hands up.', next: 'g5', effect: (g) => { if (st(g) === 'three' && !out(g, 'school')) fetched(g, 'school'); } },
    g5: { text: 'You may carry me if you must. Mind the lintel. Everybody forgets the lintel.' },
    z: { text: 'I taught that constable. He couldn\'t do sevens. He stood there tonight with a rope and I thought, he still can\'t.' },
  },
};
const chapel: DialogueTree = {
  start: (g) => (out(g, 'chapel') || st(g) === 'after' || st(g) === 'done' ? 'z' : 'b1'),
  nodes: {
    b1: { text: 'I\'m nearly done. It\'s only the lid. He\'s in the back.', next: 'b2' },
    b2: { text: 'My dad. Tuesday. It was his chest. You can\'t get elm for love nor money, so I\'ve been using the pews. They keep sprouting. I plane it off, and it comes back.', next: 'b3' },
    b3: {
      text: 'I can\'t leave him in a hole with no lid on.',
      options: [
        { text: 'Take that end. We\'ll carry him out as he is.', next: 'b4' },
        { text: 'He\'d want you out of here, Bastian.', next: 'b5' },
      ],
    },
    b4: { speaker: 'narrator', text: 'He\'s heavier than you\'d think, and then, at the door, he isn\'t, because there are four men on the other end of the rope and one of them\'s the constable.', effect: (g) => { if (st(g) === 'three' && !out(g, 'chapel')) fetched(g, 'chapel'); } },
    b5: { text: 'He\'d want me to have measured it right the first time. All right. All right, I\'m coming. Dad, I\'m only going to the end of the lane.', effect: (g) => { if (st(g) === 'three' && !out(g, 'chapel')) fetched(g, 'chapel'); } },
    z: { text: 'There\'s leaves on it. The lid. I\'ve stopped planing them. I think he\'d have laughed.' },
  },
};
const widow: DialogueTree = {
  start: (g) => (out(g, 'widow') || st(g) === 'after' || st(g) === 'done' ? 'z' : 'a1'),
  nodes: {
    a1: { text: 'Ssh! I\'ve only just got him down. He\'s not mine. He\'s my lodger\'s. She\'s on nights at the forge.', next: 'a2' },
    a2: { text: 'I can\'t do the stairs with him, there\'s a bit gone out of the middle. I\'ve been stood here an hour singing. I only know the one about the bishop.', next: 'a3' },
    a3: {
      text: 'You\'re tall. Are you steady?',
      options: [
        { text: 'Pass him down to me.', next: 'a4' },
        { text: 'Hold on to him. I\'ll hold on to you.', next: 'a5' },
      ],
    },
    a4: { speaker: 'narrator', text: 'He weighs about as much as a loaf. He looks at you with great suspicion the whole way to the end of the lane, and doesn\'t make a sound until you give him back.', effect: (g) => { if (st(g) === 'three' && !out(g, 'widow')) fetched(g, 'widow'); } },
    a5: { speaker: 'narrator', text: 'You go down backwards, a stair at a time. She sings all five verses. The bishop comes out of it very badly.', effect: (g) => { if (st(g) === 'three' && !out(g, 'widow')) fetched(g, 'widow'); } },
    z: { text: 'His mother came running up from the forge with her apron still smoking. She counted his fingers. They always count the fingers.' },
  },
};

// ================================================================ The quest

const NAMES: Record<Who, string> = { school: 'Griet Zoet', chapel: 'Bastian Prins', widow: 'Aafke Bol' };

const QUESTS: Record<string, QuestDef> = {
  [EH]: {
    id: EH, name: 'The Empty Hill', story: { chapter: 69, title: 'The Empty Hill', act: ACT }, next: ['storySisters', 'delia'],
    notes: (g, s) => {
      if (s === 'lane') return `Hilda is in Cellar Row, the oldest quarter of Ambry, on the south slope of the Hill below the cathedral. The middle of it fell in the night the dragon got up. ${bells(g) ? 'The bells have been ringing for an hour.' : 'Her people are knocking on doors.'}`;
      if (s === 'three') return 'Three houses on the edge of the Drop still have somebody in them: the school, the chapel house, and the Widow Bol\'s. There won\'t be time for all three.';
      if (s === 'going') return 'It\'s going.';
      if (s === 'after') return bells(g) ? 'More of Cellar Row has gone. I got two of them out. Hilda went in for the third.' : `More of Cellar Row has gone. I got two of them out. ${NAMES[last(g) ?? 'school']} was still inside.`;
      return bells(g) ? 'Everyone got out of Cellar Row. Hilda went in for the last of them herself, and broke her leg.' : `${NAMES[last(g) ?? 'school']} died in Cellar Row. ${last(g) === 'widow' ? 'She threw the baby clear.' : 'Hilda had gone in to get them, and couldn\'t.'}`;
    },
    objectives: (g, s) => {
      if (s === 'lane') return [{ text: 'Find Hilda in Cellar Row, below the cathedral on the south side', marker: 'a20_hilda' }];
      if (s === 'three') return [
        { text: 'The school', done: out(g, 'school'), marker: 'a20_school' },
        { text: 'The chapel house', done: out(g, 'chapel'), marker: 'a20_chapel' },
        { text: 'The Widow Bol\'s', done: out(g, 'widow'), marker: 'a20_widow' },
      ];
      if (s === 'going') return [{ text: 'Get back from the edge', marker: 'a20List' }];
      if (s === 'after') return [{ text: 'Go to Hilda', marker: 'a20_hilda' }];
      return [];
    },
    marks: (g, s): Marks => {
      if (s === 'three') { const m: Marks = {}; for (const w of WHO) if (!out(g, w)) m['a20_' + w] = '!'; return m; }
      return s === 'lane' || s === 'after' ? { a20_hilda: '?' } : {};
    },
    walk: {
      cast: ['a20_hilda', 'a20_school', 'a20_chapel', 'a20_widow', 'a20_wil'],
      auto: { going: 'after' },
      from: { quests: { storyCamp7: 'done', storyBrood: 'done', storyCanePitch: 'done', storyStrike: 'done', storyCorvoOffer: 'done', storyWarmGlass: 'done', [EH]: 'lane' }, flags: { stairCarried: 'piet', broodEnd: 'led', hildaAmbry: 'stood', bassaDeal: 'told', strikeEnd: 'day', offerWord: 'lend', corvoFee: 'left', emptyWarn: 'quiet' } },
    },
  },
};

const inside = (w: Who) => (g: GameApi) => st(g) === 'three' && !out(g, w);
/** Out on the lane's end: whoever you brought, and with the bells rung, the third as well. */
const safe = (w: Who) => (g: GameApi) => !g.flag('a24Mother') && ((here(g) && out(g, w)) || ((st(g) === 'after' || st(g) === 'done') && (bells(g) || out(g, w))));
const spot = (a: number, r: number) => dropAt(a, r);

export const ACT_EIGHT_E: RegionContent = {
  id: 'actEightE',
  npcs: [
    npc('a20_hilda', 'Hilda Harrowgate', 'Partner, Harrowgate & Daughters', HILDA, LIST, DROP, (g) => here(g) && !at(g, 'storySisters')),
    npc('a20_wil', 'Constable Wil Terpstra', 'Of the watch', WIL, dropAt(2.42, 24.5), DROP, here),
    npc('a20_school', 'Griet Zoet', 'Schoolmistress', GRIETZ, houseAt('school', -1.5, 0), doorstep('school'), inside('school')),
    npc('a20_chapel', 'Bastian Prins', 'Joiner', BASTIAN, houseAt('chapel', -1.5, 0), doorstep('chapel'), inside('chapel')),
    npc('a20_widow', 'Aafke Bol', 'Lets rooms', AAFKE, houseAt('widow', -1.5, 0), doorstep('widow'), inside('widow')),
    npc('a20_school_out', 'Griet Zoet', 'Schoolmistress', GRIETZ, spot(2.24, 33), LIST, safe('school')),
    npc('a20_chapel_out', 'Bastian Prins', 'Joiner', BASTIAN, spot(2.3, 34), LIST, safe('chapel')),
    npc('a20_widow_out', 'Aafke Bol', 'Lets rooms', AAFKE, spot(2.42, 33), LIST, safe('widow')),
  ],
  dialogue: { a20_hilda: hilda, a20_wil: wil, a20_school: school, a20_chapel: chapel, a20_widow: widow, a20_school_out: school, a20_chapel_out: chapel, a20_widow_out: widow },
  quests: QUESTS,
  scenes: [
    {
      id: 'a20Edge', land: 'serra', at: [LIST.x, LIST.z], r: 16, when: (g) => st(g) === 'lane',
      beats: [
        { who: 'a20_wil', face: 'you', anim: 'talk', say: 'Stay on the wall side. The wall side!', wait: 2.6, effect: (g) => g.quake(0.4) },
        { who: 'comp', say: (g) => compSays(g, { wenna: 'There\'s somebody\'s kitchen down there. There\'s a pan still on the hook.', ottilie: 'That\'s rock at the bottom. That\'s rock, and it\'s got scales on it. That\'s where she was. That\'s the shape of her.', tam: 'I had a room on this street once. Third floor. I don\'t think I\'ll be getting the deposit.', ned: 'It goes all the way down. I dropped a stone. I shouldn\'t have dropped a stone.', fdave: 'I don\'t hold with holes.', daejon: 'My mother\'s house went into the sea like that. A bit, and then a bit, and then all of it.', disa: 'I\'ll hold your coat. I\'ll hold everyone\'s coat.', wend: 'She was here longer than anyone. Nobody asked her what she was holding up.' }) },
      ],
    },
    {
      // It goes, and somebody runs the wrong way
      id: 'a20Going', land: 'serra', at: [DROP.x, DROP.z], r: 46, when: (g) => st(g) === 'going',
      beats: [
        { who: 'a20_wil', face: 'you', anim: 'talk', say: 'That\'s it! That\'s it, it\'s going! Everyone off the lane!', wait: 2.4, effect: (g) => g.quake(0.7) },
        { who: 'a20_hilda', face: [DROP.x, DROP.z], anim: 'idle', say: (g) => `There's one left. ${NAMES[last(g) ?? 'school']}. It's on the list.`, wait: 2.2 },
        { who: 'a20_hilda', to: [dropAt(2.36, 20).x, dropAt(2.36, 20).z], face: [DROP.x, DROP.z], anim: 'idle', wait: 0.6 },
        { who: 'a20_wil', face: 'a20_hilda', anim: 'talk', say: 'Miss! Miss Harrowgate! The rope!', wait: 1.6, effect: (g) => g.quake(1) },
        { who: 'a20_wil', face: [DROP.x, DROP.z], anim: 'idle', wait: 3.4, effect: (g) => { g.quake(1.2); g.storyTheme('lament', 40); } },
        { who: 'a20_hilda', to: [LIST.x, LIST.z], face: [DROP.x, DROP.z], anim: 'idle', wait: 1, effect: (g) => g.setStage(EH, 'after') },
      ],
    },
  ],
  readables: {
    a20Print: {
      title: 'At the bottom of the Drop',
      body: () => `The rock down here isn't like rock. It's in rows, like slates on a roof, every one as long as your arm and hollowed a little toward the middle. You can put your whole hand in and it fits against something that isn't there.

She lay on her left side. You can walk along her. Here's the shoulder. Here's a long smooth place that must have been the wing, folded. The builders' bricks stop just above where her back was, all along, in a line. Somebody dug down that far, three hundred years ago, and stopped, and put the bricks on top, and didn't write it down.

It's still a little warm.

Down where her head would have been, someone has stood a jam jar with three daisies in it.`,
    },
  },
  things: [
    { land: 'serra', id: 'a20Print', x: DROP.x + 0.5 + 6, z: DROP.z + 0.5 + 5, y: 26, label: 'Put your hand in the print', radius: 2.4, read: 'a20Print', when: () => true },
    { land: 'serra', id: 'a20List', x: MUSTER.x, z: MUSTER.z, label: '', radius: 0, when: (g) => st(g) === 'going' },
  ],
  pieces: [
    // what comes down in the lane when it goes
    ...[0.42, 1.05, 3.05, 3.75, 5.1].map((a, i) => ({ id: 'a20Fall' + i, kind: 'rubble' as const, x: dropAt(a, lipAt(a) + 4.2).x, z: dropAt(a, lipAt(a) + 4.2).z, ry: a, when: (g: GameApi) => st(g) === 'after' || st(g) === 'done' })),
  ],
};
