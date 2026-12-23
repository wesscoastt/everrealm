import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { at, compSays, type Marks } from './kit';
import type { RegionContent } from './types';
import { GATES } from '../../world/ambry';
import { DOOR, MOOT, WORDS, doorAt } from '../../world/sallowDoor';
import { WEND } from './actSeven';

// LANDFALL, the main story's seventh act, in the Sallow Wood (docs/STORY_PLAN.md, "Act VII. Landfall, as built"):
//
//   LX   The Sallow Wood (storySallowWood): the night the wardens chained the Old Mother, the springs in the Sallow Wood
//        went hot. Wend walks in to Ambry to find you. The oldest writing on the continent is cut in an oak in the wood,
//        and it's about the Hill; but nobody goes into the wood unless a Sallow speaks for them. Before one does, she asks
//        three things she already knows the answers to: who you went to at Stair, whether you knew what that meant for the
//        other one, and whose hands put the pins through the rings. Then west, past the Hill Works' survey stakes and the
//        surveyor who was turned back, to the Door Trees (world/sallowDoor.ts), and the ring where they sit to hear you.
//        Tell Wend the truth and she speaks for you. Lie to her and she won't, and you answer Rook yourself.
//        Flags: wendLied (you lied to her: kept for Act IX), sallowWord = 'spoken' | 'owned' | 'watched'.
//        Wend joins you (data/companions.ts), whichever it was.
//
// Cast: Wend; Rook, who sits at the head of the ring; Tamsel, who keeps the oak; Ash, who'd sooner you'd stayed at home;
// Fen, who keeps the Door; Dirk Maas, surveyor for the Hill Works.
//
// Next: LXI, What the Wood Remembers (storyWoodRemembers, content/actSevenF.ts).

const WOOD = 'storySallowWood';
const ACT = 'Landfall';

const sw = (g: GameApi) => at(g, WOOD);
const lied = (g: GameApi) => !!g.flag('wendLied');
const word = (g: GameApi) => g.flag('sallowWord') as 'spoken' | 'owned' | 'watched' | undefined;
const carried = (g: GameApi) => (g.flag('stairCarried') === 'moll' ? 'moll' : 'piet');
/** Whether she told you, at the foot of the stair, that there was only time for one. */
const toldOne = (g: GameApi) => !!g.flag('a7tW');
const elf = (g: GameApi) => g.race?.() === 'elf';
const lie = (g: GameApi) => g.setFlag('wendLied', 1);

// ================================================================ Where things are

type Pt = { x: number; z: number };
const F = DOOR.y;
/** Outside Ambry's west gate, on the verge. */
const GATE = { x: GATES.west.x - 12.5, z: GATES.west.z - 5.5 };
/** Dirk Maas's camp on the verge, a little short of the wood, and his stakes along the road. */
const CAMP = doorAt(-70, 7);
const STAKES = [-96, -78, -58, -38, -22].map((a) => doorAt(a, -5.5));

// ================================================================ The people

const sallow = (o: Partial<Appearance>): Appearance => ({ race: 'elf', trim: '#8a7a4a', trousers: '#2e3424', boots: '#3a2e22', ...o }) as Appearance;
export const ROOK = sallow({ skin: '#cdb4b0', hair: '#d8d8d0', hairStyle: 1, eyes: '#a8c890', tunic: '#5a6250', trim: '#c4b890', cape: '#3e4438', build: 0.95, age: 0.85 });
export const TAMSEL = sallow({ frame: 'f', skin: '#c8a8a0', hair: '#8a8478', hairStyle: 6, eyes: '#b8d8a0', tunic: '#7a6a4e', trim: '#c4b890', cape: '#4a5438', lashes: true, build: 1.0, age: 0.7 });
export const ASH = sallow({ frame: 'f', skin: '#d8c4c8', hair: '#5a2e1e', hairStyle: 4, eyes: '#d0e0a0', tunic: '#46382a', trim: '#6a5a3a', lashes: true, build: 1.05, age: 0.45 });
export const FEN = sallow({ skin: '#d6bcc4', hair: '#3a4a3a', hairStyle: 3, eyes: '#c8e4a0', tunic: '#4e5a36', build: 0.9, age: 0.15 });
const DIRK = { skin: '#d8a484', hair: '#b8864a', hairStyle: 3, facial: 2, eyes: '#4a5a6a', tunic: '#5a5048', trim: '#a83a2a', trousers: '#3a3632', boots: '#2a2018', hat: 'cap', hatColor: '#a83a2a', build: 1.15, age: 0.5 } as Appearance;

const npc = (id: string, name: string, title: string, look: Appearance, p: Pt, face: Pt, when: (g: GameApi) => boolean, y?: number, anim: 'idle' | 'talk' = 'idle') =>
  ({ land: 'serra' as const, id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z] as [number, number], face: [face.x, face.z] as [number, number], anim, ...(y === undefined ? {} : { y }) }], barks: [] as string[], when });

/** From setting out until it's done, the ring is sitting. */
const sitting = (g: GameApi) => sw(g) === 'road' || sw(g) === 'ring' || sw(g) === 'wend';

// ================================================================ Wend at the gate

const wendGate: DialogueTree = {
  start: () => 'w1',
  nodes: {
    w1: { text: 'You\'ve walked past me twice this morning. I thought I\'d let you have one more go.', next: 'w2' },
    w2: { text: 'I went home and told them about the ship. They were still arguing when the springs in the wood went hot. All of them, in one night.', next: 'w3' },
    w3: { text: 'Fen had his feet in one at the time. He can walk, if he doesn\'t hurry. It was the night you put the chains on her.', next: 'w4' },
    w4: {
      text: 'So I came to see what you\'d done.',
      options: [
        { text: 'It worked. She\'s asleep.', next: 'w5' },
        { text: 'What have your springs got to do with her?', next: 'w6' },
      ],
    },
    w5: { text: 'Is she? I went up this morning and put my hand on one of those chains. It\'s been cold all week, and the chain\'s warm.', next: 'w6' },
    w6: { text: 'I don\'t know why. There\'s a writing at home that might. It\'s cut in an oak, it\'s older than this town, and it\'s about that hill.', next: 'w7' },
    w7: { text: 'You can\'t just walk in and read it. Nobody comes into the wood unless one of us stands up in the ring and speaks for them.', next: 'w8' },
    w8: {
      text: 'Before I do that I ask you three things. I know the answers already. I\'m telling you so because it\'s only fair.',
      options: [
        { text: 'Ask.', next: 'q1' },
        { text: 'Why ask, if you know?', next: 'w9' },
      ],
    },
    w9: { text: 'To see what you do with it.', next: 'q1' },
    q1: {
      text: 'There were two people left under those roofs at Stair. Who did you go to?',
      options: [
        { text: 'Piet Hoek. The clerk.', effect: (g) => { if (carried(g) !== 'piet') lie(g); }, next: 'q2' },
        { text: 'Moll Tarrow. The old woman in the net loft.', effect: (g) => { if (carried(g) !== 'moll') lie(g); }, next: 'q2' },
      ],
    },
    q2: {
      text: 'And the other one. Did you know they wouldn\'t get out?',
      options: [
        { text: 'I knew.', next: 'q3' },
        { text: 'I hoped somebody else would get there. I didn\'t stop to find out.', next: 'q3' },
        { text: 'No. Nobody told me there was only time for one.', effect: (g) => { if (toldOne(g)) lie(g); }, next: 'q3' },
      ],
    },
    q3: {
      text: 'Last one. On the Top, with the chains. Who put the pins through the rings?',
      options: [
        { text: 'I did. All four.', next: 'end' },
        { text: 'The wardens did. I only watched.', effect: lie, next: 'end' },
      ],
    },
    end: { text: (g) => (lied(g) ? 'That isn\'t how it was.' : 'That\'s how it was. I\'d wondered what you\'d say to the second one.'), next: 'end2' },
    end2: {
      text: (g) => (lied(g) ? 'I told you I knew. I even told you why I was telling you.' : 'I\'ll speak for you, then.'),
      options: [
        { text: 'You\'re right. It wasn\'t.', cond: lied, next: 'no' },
        { text: 'It\'s near enough.', cond: lied, next: 'no2' },
        { text: 'Thank you.', cond: (g) => !lied(g), next: 'yes' },
      ],
    },
    no: { text: 'No. Well, that\'s one. It\'s late, but it\'s one.', next: 'no3' },
    no2: { text: 'Near enough to what?', next: 'no3' },
    no3: { text: 'I can\'t speak for you. They\'d ask me, and I\'d have to say. Come anyway. You\'ll have to do your own talking.', next: 'yes' },
    yes: {
      text: 'Take the west road till it goes under two willows. That\'s the Door. I\'ll be ahead of you. Don\'t look for me, I\'ll only find it distracting.',
      effect: (g) => g.setStage(WOOD, 'road'),
    },
  },
};

// ================================================================ On the road: Dirk Maas

const dirk: DialogueTree = {
  start: () => 'd1',
  nodes: {
    d1: { text: 'If you\'re going to the wood, don\'t bother. I\'ve been going to the wood for eight days. This is as far as it goes.', next: 'd2' },
    d2: {
      text: 'Dirk Maas. Survey, for the Hill Works. Those are my stakes. Mind the one behind you, I\'ve only forty left.',
      options: [
        { text: 'What are you surveying?', next: 'd3' },
        { text: 'Who stopped you?', next: 'd5' },
        { text: 'Good luck with it.', next: 'd7' },
      ],
    },
    d3: { text: 'The West Line. Eleven miles of pipe, from the Hill to the middle of that wood. There\'s something down there hotter than what we\'ve got.', next: 'd4' },
    d4: { text: 'You can feel it from here on. I haven\'t had to light a fire since Tuesday, I only keep it in for the company.', next: 'd2' },
    d5: { text: 'A boy with a bow and wet feet. He asked who spoke for me. I said the bank did. He wanted to know if the bank was here.', next: 'd6' },
    d6: { text: 'I said no, it\'s a bank. And he said then he\'d wait. That was eight days ago. I think he\'s enjoying it.', next: 'd2' },
    d7: { text: 'I\'ve a wife in Ambry who thinks I\'m nearly finished.' },
  },
};

// ================================================================ The Door, and the ring

const fen: DialogueTree = {
  start: (g) => (sw(g) === 'done' ? 'z' : 'f'),
  nodes: {
    f: { text: 'They\'re all in the ring. It\'s down there past the tree. The third root gets everybody.' },
    z: { text: (g) => (word(g) === 'watched' ? 'I\'m meant to walk behind you. Wend says she\'s doing it. Is that allowed? She\'s already gone.' : 'You can go straight in now. I still have to stand here. It\'s mostly standing.') },
  },
};

const rook: DialogueTree = {
  start: (g) => (sw(g) === 'ring' ? 'r1' : 'z1'),
  nodes: {
    r1: { text: 'You\'ll be the one with the chains. Come in where we can see you. You can sit, if you like. It takes some people that way.', next: 'r2' },
    r2: { text: 'I\'m Rook. That\'s Tamsel, who keeps the oak. That\'s Ash, who\'d sooner you had stayed at home.', next: 'r3' },
    r3: { as: 'a11_ash', text: 'There was a heron standing in the long pool when it went hot. I had to finish it.', next: 'r4' },
    r4: { as: 'a11_tamsel', text: (g) => (elf(g) ? 'Rook, look at them. Look at the bones of the face. Where did you say your people were from?' : 'Let them get their breath, Ash.'), next: 'r5' },
    r5: { text: (g) => (elf(g) ? 'One thing, Tamsel, and then another thing. Who speaks for this one?' : 'Who speaks for this one?'), next: 'r6' },
    // ---- Wend speaks for you, or doesn't
    r6: { as: 'a11_wend', text: (g) => (lied(g) ? 'I don\'t.' : 'I do.'), next: 'r7' },
    r7: {
      as: 'a11_wend',
      text: (g) => (lied(g) ? 'I asked them three things. They told me something that wasn\'t so. I said I\'d bring them as far as this, and I have.'
        : `There were two under the roofs at Stair, and time for one. They went to ${carried(g) === 'moll' ? 'the old woman' : 'the clerk'}. I asked them about the other, and they didn't dress it up.`),
      options: [
        { text: 'It\'s true. I lied to her.', cond: lied, next: 'o1' },
        { text: 'She must have misheard me.', cond: lied, next: 'x1' },
        { text: '(Let her finish)', cond: (g) => !lied(g), next: 's1' },
      ],
    },
    // spoken for
    s1: { as: 'a11_wend', text: 'They put the pins through those rings themselves. We don\'t know yet what that\'s done. When I asked who did it, they said they did.', next: 's2' },
    s2: { text: 'Have they ever told you a thing that wasn\'t so?', next: 's3' },
    s3: { as: 'a11_wend', text: 'No. I was listening for it.', next: 's4' },
    s4: { as: 'a11_ash', text: 'Everybody lies, Wend.', next: 's5' },
    s5: { text: 'They do. She says not to her, and I\'ve never known her miss one. That\'ll do me.', effect: (g) => g.setFlag('sallowWord', 'spoken'), next: 'in1' },
    // owned to it
    o1: {
      text: 'Did you? What for?',
      options: [
        { text: 'I didn\'t like how the true answer sounded.', next: 'o2' },
        { text: 'I wanted to be let in, and I thought it would help.', next: 'o3' },
      ],
    },
    o2: { text: 'No. They often sound like that.', next: 'o4' },
    o3: { text: 'It\'s usually that.', next: 'o4' },
    o4: { as: 'a11_ash', text: 'So we\'ve a liar who says so. What do we do with one of those? Have we ever had one?', next: 'o5' },
    o5: { text: 'Twice that I remember. One of them married my aunt. Let them in, and let them do better.', effect: (g) => g.setFlag('sallowWord', 'owned'), next: 'in1' },
    // and wouldn't
    x1: { speaker: 'narrator', text: 'Nobody in the ring says anything. A drip falls off one of the lantern caps. Wend looks at the ground, and she\'s the only one who does.', next: 'x2' },
    x2: { as: 'a11_ash', text: 'Send them home.', next: 'x3' },
    x3: { text: 'I\'d like to. But they pinned that creature to her hill, and it boiled our water. I want them to look at the oak.', next: 'x4' },
    x4: { text: 'You can come in. Fen will walk behind you. If you tell him it\'s raining he\'ll put his hand out to check.', effect: (g) => g.setFlag('sallowWord', 'watched'), next: 'in1' },
    // in
    in1: { text: 'Take nothing you\'re not given. Put your fires out twice. If something in there looks at you, let it finish.', next: 'in2' },
    in2: { as: 'a11_tamsel', text: 'And come to the oak. My mother showed me how to read it, and hers showed her, and we can all read it but for the start.', next: 'in3' },
    in3: { as: 'a11_tamsel', text: 'The first thing cut on it isn\'t a word. It\'s a shape. Nine keepers, and not one of us could tell you what it is.', effect: (g) => g.setStage(WOOD, 'wend') },
    z1: { text: (g) => (word(g) === 'watched' ? 'You\'ve been let in. I\'d not call it more than that.' : 'Go on in. Tamsel will be at the oak. She\'s always at the oak.') },
  },
};

const ash: DialogueTree = {
  start: () => 'a',
  nodes: { a: { text: (g) => (word(g) === 'spoken' ? 'Wend\'s never spoken for anyone before. Did she tell you that? No. She wouldn\'t have.' : sw(g) === 'road' || sw(g) === 'ring' ? 'Talk to Rook. I\'ve nothing to say that you\'d like.' : 'I\'ll be civil. Rook asked me to.') } },
};
const tamsel: DialogueTree = {
  start: () => 't',
  nodes: { t: { text: 'Is it true there\'s a light runs along the walls of that ship? I made Wend tell me twice. Then I had to go and sit down.' } },
};

const wendRing: DialogueTree = {
  start: (g) => (sw(g) === 'wend' ? 'v1' : 'v0'),
  nodes: {
    v0: { text: 'Talk to Rook. I say my part when he asks for it.' },
    v1: {
      text: (g) => (word(g) === 'spoken' ? 'I\'ve never done that before. Stood up for somebody. My knees didn\'t like it.'
        : word(g) === 'owned' ? 'That was harder than telling me would have been.'
          : 'Fen was told to walk behind you. I\'ve told him I\'ll do it.'),
      next: 'v2',
    },
    v2: { text: 'Rook thinks somebody ought to go about with you from here. He\'s going to ask me tonight. I packed yesterday.', next: 'v3' },
    v3: {
      text: (g) => (word(g) === 'spoken' ? 'I\'ll walk where you walk, if you\'ll have me.' : 'I couldn\'t speak for you. I can walk with you. They\'re different things.'),
      options: [
        { text: 'Come with me.', effect: (g) => { joinWend(g); g.compJoin('wend'); }, next: 'v4' },
        { text: 'I\'d be glad of you. Wait here at the Door till I send.', effect: joinWend, next: 'v5' },
      ],
    },
    v4: { text: 'Good. You go in front. I like to see where people put their feet.' },
    v5: { text: 'I\'ll be here. I\'m good at it.' },
  },
};
function joinWend(g: GameApi): void {
  g.setFlag('comp:wend:met', 1); g.setFlag('comp:wend:joined', 1); g.setFlag('comp:wend:part', 1);
  g.compRapport('wend', word(g) === 'spoken' ? 20 : word(g) === 'owned' ? 10 : -5);
  g.setStage(WOOD, 'done');
}

// ================================================================ The quest

const QUESTS: Record<string, QuestDef> = {
  [WOOD]: {
    id: WOOD, name: 'The Sallow Wood', story: { chapter: 60, title: 'The Sallow Wood', act: ACT }, next: ['storyWoodRemembers', 'oak'],
    notes: (g, s) => {
      if (s === 'gate') return 'Wend, the Sallow ranger who got us up the stair at Stair, is in Ambry. She is waiting outside the west gate.';
      if (s === 'road') return `The night we chained the Old Mother, every spring in the Sallow Wood went hot. The Sallows have a writing about the Hill, cut in an oak, older than Ambry. Nobody goes into the wood unless a Sallow speaks for them at the Door. ${lied(g) ? 'I lied to Wend, and she knew it. She won\'t speak for me.' : 'Wend says she will speak for me.'}`;
      if (s === 'ring') return `The Sallows are sitting in the ring by the Door Trees to hear who speaks for me.${lied(g) ? ' Wend won\'t. I shall have to do it myself.' : ''}`;
      if (s === 'wend') return 'They have let me into the wood. Wend is waiting to talk to me at the ring.';
      return `${word(g) === 'spoken' ? 'Wend stood up in the ring and spoke for me, which she had never done for anybody.' : word(g) === 'owned' ? 'I lied to Wend, and owned to it in the ring, and they let me in to do better.' : 'I lied to Wend, and then I lied to the ring. They let me in because they need to know what the chains have done.'} Wend walks with me now. Tamsel keeps the oak, and there is a shape at the start of it that nobody has ever been able to read.`;
    },
    objectives: (_g, s) => {
      if (s === 'gate') return [{ text: 'Find Wend outside Ambry\'s west gate', marker: 'a11_wend_gate' }];
      if (s === 'road') return [{ text: 'Follow the west road to the Door Trees', marker: 'a11_fen' }];
      if (s === 'ring') return [{ text: 'Go into the ring and speak to Rook', marker: 'a11_rook' }];
      if (s === 'wend') return [{ text: 'Talk to Wend at the ring', marker: 'a11_wend' }];
      return [];
    },
    marks: (_g, s): Marks => (s === 'gate' ? { a11_wend_gate: '?' } : s === 'ring' ? { a11_rook: '?' } : s === 'wend' ? { a11_wend: '?' } : {}),
    advance: () => null,
    walk: {
      cast: ['a11_wend_gate', 'a11_dirk', 'a11_fen', 'a11_rook', 'a11_ash', 'a11_tamsel', 'a11_wend'],
      auto: { road: 'ring' },
      from: { quests: { storyCamp6: 'done', storyStair: 'done', storyLight: 'done', storyLanding: 'done', storyCrossingRoll: 'done', storyLetterCredit: 'done', storyWarmGround: 'done', storyWardens: 'done', [WOOD]: 'gate' }, flags: { stairCarried: 'piet', a7tW: 1 } },
    },
  },
};

export const ACT_SEVEN_E: RegionContent = {
  id: 'actSevenE',
  npcs: [
    npc('a11_wend_gate', 'Wend', 'A Sallow ranger', WEND, GATE, { x: GATE.x - 1, z: GATE.z + 6 }, (g) => sw(g) === 'gate'),
    npc('a11_dirk', 'Dirk Maas', 'Surveyor, the Hill Works', DIRK, CAMP, doorAt(-70, 0), (g) => !!sw(g) && sw(g) !== 'gate'),
    npc('a11_fen', 'Fen', 'Keeps the Door', FEN, doorAt(-7.5, 4.4), doorAt(-30, 0), (g) => !!sw(g) && sw(g) !== 'gate', F),
    npc('a11_rook', 'Rook', 'Head of the ring', ROOK, doorAt(5, -28.6), MOOT, sitting, F),
    npc('a11_tamsel', 'Tamsel', 'Keeps the oak', TAMSEL, doorAt(9.2, -25.6), MOOT, sitting, F),
    npc('a11_ash', 'Ash', 'A Sallow hunter', ASH, doorAt(0.8, -25.6), MOOT, sitting, F),
    npc('a11_wend', 'Wend', 'A Sallow ranger', WEND, doorAt(8, -20.8), MOOT, (g) => sitting(g), F),
  ],
  dialogue: { a11_wend_gate: wendGate, a11_dirk: dirk, a11_fen: fen, a11_rook: rook, a11_ash: ash, a11_tamsel: tamsel, a11_wend: wendRing },
  quests: QUESTS,
  scenes: [
    {
      // Coming up to the Door
      id: 'a11Door', land: 'serra', at: [DOOR.x, DOOR.z], r: 20, when: (g) => sw(g) === 'road',
      beats: [
        { who: 'a11_fen', face: 'you', anim: 'talk', say: 'That\'s far enough. Who speaks for you? And if it\'s a bank, I\'ve heard that one.' },
        { who: 'comp', say: (g) => compSays(g, { wenna: 'He\'s got an arrow on the string. He\'s polite about it, but he has.', ottilie: 'Those two trees are holding hands. Has anybody measured them? Can I?', tam: 'I\'ve been turned away from better doors than this. Not taller ones.', ned: 'It\'s a door made of trees. It\'s a door made of trees!', fdave: 'Look at the size of that. You\'d get a whole fleet out of that. I\'d never, though.', daejon: 'Keep your hands where he can see them. Both of us.', disa: 'Nobody ever put a door this nice between me and a place I wanted to get into.' }) },
        { who: 'a11_fen', face: 'you', anim: 'talk', say: (g) => (lied(g) ? 'Oh, it\'s you. Wend said. She said she wasn\'t speaking for anybody and she didn\'t want to talk about it.' : 'Oh. You\'re Wend\'s. She\'s down there now. She\'s been walking up and down.') },
        { who: 'a11_fen', face: [MOOT.x, MOOT.z], anim: 'point', say: 'The ring\'s that way, past the tree. Mind the third root. Everybody falls over the third root.', effect: (g) => g.setStage(WOOD, 'ring') },
      ],
    },
  ],
  readables: {
    a11Words: {
      title: 'Cut in the south tree',
      body: `The bark has been cut through to the pale wood and has grown back over the edges of the cuts, so that you could put your fingers into the words. Most of them are in a writing you can't read, narrow strokes with a hook at the foot of each.

Under those, in letters you can, and not so old:

SPEAK, OR BE SPOKEN FOR.

And under that, smaller, and fresh enough to be sticky:

mind the root`,
    },
    a11Line: {
      title: 'Hill Works: the West Line',
      body: `THE WEST LINE. Survey for the Hill Works of the house of Corvo. D. Maas.

From the head under Saint Ilse to the middle of the wood: 11 miles. Two pipes, laid together.

Stake 1 to 29: chalk and clay. Ground cold.
Stake 30: ground warm to the hand.
Stake 38: warm through the boot. No frost on the verge.
Stake 41, by the willows: depth to the green, 19 fathoms. It was 23 when I first sounded it. I have sounded it twice more and I am not mistaken. It is coming up.

Trees to come down: 214.
Right of way: applied for. Refused. Applied for. Refused. Applied for. Boy asked if I would like some soup.`,
    },
  },
  things: [
    { land: 'serra', id: 'a11Words', x: WORDS.x, z: WORDS.z, y: F, label: 'Read the words cut in the tree', radius: 1.8, read: 'a11Words', look: 'none' },
    { land: 'serra', id: 'a11Line', x: doorAt(-72.5, 6.5).x, z: doorAt(-72.5, 6.5).z, label: 'Read the survey sheet', radius: 1.8, read: 'a11Line', when: (g) => !!sw(g) && sw(g) !== 'gate' },
  ],
  pieces: [
    { id: 'a11Tent', kind: 'tent', x: doorAt(-70, 12).x, z: doorAt(-70, 12).z, ry: Math.atan2(-0.4472, 0.8944), tint: '#b8a888', when: (g) => !!sw(g) && sw(g) !== 'gate' },
    { id: 'a11Fire', kind: 'campfire', x: doorAt(-66.5, 8.5).x, z: doorAt(-66.5, 8.5).z, when: (g) => !!sw(g) && sw(g) !== 'gate' },
    { id: 'a11Barrels', kind: 'barrels', x: doorAt(-74.5, 9).x, z: doorAt(-74.5, 9).z, when: (g) => !!sw(g) && sw(g) !== 'gate' },
    ...STAKES.map((p, i) => ({ id: 'a11Stake' + i, kind: 'sign' as const, x: p.x, z: p.z, ry: Math.atan2(0.8944, 0.4472), small: true, words: ['HILL WORKS', 'WEST LINE', String(33 + i * 2)], when: (g: GameApi) => !!sw(g) })),
  ],
};
