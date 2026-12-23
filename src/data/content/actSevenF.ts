import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { at, compSays, type Marks } from './kit';
import type { RegionContent } from './types';
import { CARVED, OAK, OAK_WAY, POOLS, SHAPE_AT } from '../../world/sallowOak';
import { WEND } from './actSeven';
import { AMMET } from './actSevenB';
import { ASH, FEN, ROOK, TAMSEL } from './actSevenE';

// LANDFALL, the main story's seventh act, at the carved oak (docs/STORY_PLAN.md, "Act VII. Landfall, as built"):
//
//   LXI  What the Wood Remembers (storyWoodRemembers): Tamsel wants you to read the oak before she tells you what she
//        thinks it says. Three parts of it matter. The first keeper: "we came down here", which the Sallows have always
//        taken to mean down from the hills. The third: a beast was asleep on the Hill already, and the green keeps her so.
//        The eighth, Tamsel's mother: the hill people pinned her with irons once before, iron carries heat off, she went
//        cold, and the green came up through the wood to find her and killed forty-one. And at the start, the shape nobody
//        can read, which is the Long Quiet from above, or a ship like her. You put it together with Tamsel: the Corvo had
//        the wardens' rings reset on their own pipe, so the chains are more pipe.
//        Then Ammet walks into the clearing, having followed the light, and somebody has to speak for her. You say who
//        she is: `woodAmmet` = 'plain' (you told them the Far Folk stopped looking for their lost), 'left' (you left it
//        to her to say) or 'smoothed' (you said she was a friend and could be trusted). She puts her hand on the hull.
//        The irons have to come out, and the rings are the Corvo's. That's the next chapter.
//
// Cast: Tamsel, Rook, Fen, Ash, Wend, Ammet.
//
// Next: LXII, Hilda in Ambry (storyHildaAmbry, content/actSevenG.ts).

const WR = 'storyWoodRemembers';
const ACT = 'Landfall';

const st = (g: GameApi) => at(g, WR);
const elf = (g: GameApi) => g.race?.() === 'elf';
const seen = (k: number) => (g: GameApi) => !!g.flag('a12R' + k);
const allSeen = (g: GameApi) => [1, 2, 3, 4].every((k) => seen(k)(g));
/** Wend, when she isn't already walking with you (then she says her part herself: compSays). */
const wendHere = (g: GameApi) => g.compActive() !== 'wend';

// ================================================================ Where things are

type Pt = { x: number; z: number };
const F = OAK.y;
const o = (dx: number, dz: number): Pt => ({ x: OAK.x + 0.5 + dx, z: OAK.z + 0.5 + dz });
const HOLLOW = o(0, -1);
/** Where Ammet is asked, in front of the split, and where she stands to touch the hull. */
const ASKED = o(0.5, 19), TOUCH = o(1.2, -3.2);

const npc = (id: string, name: string, title: string, look: Appearance, p: Pt, face: Pt, when: (g: GameApi) => boolean, anim: 'idle' | 'talk' = 'idle') =>
  ({ land: 'serra' as const, id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z] as [number, number], face: [face.x, face.z] as [number, number], anim, y: F }], barks: [] as string[], when });

const outside = (g: GameApi) => st(g) === 'ammet';
const inside = (g: GameApi) => st(g) === 'hand' || st(g) === 'irons';

// ================================================================ Tamsel

const tamsel: DialogueTree = {
  start: (g) => (st(g) === 'oak' ? 't1' : st(g) === 'read' ? (allSeen(g) ? 'k1' : 't5') : st(g) === 'done' ? 'z1' : 'w1'),
  nodes: {
    t1: { text: 'You came, then. Mind your head. No, the other side.', next: 't2' },
    t2: { text: 'It starts at the back and goes round the way the sun does. Nine of us have cut it. That\'s my mother\'s by the door, and there\'s a bit of mine under it about a flood.', next: 't3' },
    t3: { text: 'Rook wanted me to tell you what it says. I\'d sooner you read it. I\'ve tied the words up beside each part in letters you\'ll know.', next: 't4' },
    t4: { text: 'Start with the shape. Tell me what you see. I won\'t say what I think it is, it\'d only get in your way.', effect: (g) => g.setStage(WR, 'read') },
    t5: { text: 'Take your time. It\'s waited longer than you have.' },
    k1: {
      text: 'You stood at the back a good while. What is it?',
      options: [
        { text: 'It\'s a ship. I\'ve been aboard one like it.', next: 'k3' },
        { text: 'What do you think it is?', next: 'k2' },
      ],
    },
    k2: { text: 'My mother said a fishbone. Her mother said a hand. I\'ve always thought it was somebody\'s idea of a joke.', next: 'k1' },
    k3: {
      text: 'A ship. We\'re thirty miles from the sea.',
      options: [
        { text: 'It didn\'t come by sea.', next: 'k4' },
        { text: 'There\'s one on the down above Stair. It came out of the sky. That\'s its shape.', next: 'k4' },
      ],
    },
    k4: { text: '"We came down here." We tell the children that\'s the hills. That the Sallows walked down out of the hills, one bad winter.', next: 'k5' },
    k5: {
      text: '"She won\'t go up again." We always thought she was somebody\'s grandmother. With knees.',
      options: [
        { text: 'That pale root you keep your lamp on. I don\'t think it\'s a root.', next: 'k6' },
        { text: '(Give her a moment)', next: 'k6b' },
      ],
    },
    k6: { speaker: 'narrator', text: 'Tamsel puts her palm flat on the pale root, the way she must have every morning for eighty years. Then she takes it off again and looks at her hand.', next: 'k7' },
    k6b: { speaker: 'narrator', text: 'Tamsel looks at the shape, and down at the pale root it stands on, and moves her lamp off it as if it were somebody\'s good table.', next: 'k7' },
    k7: { text: (g) => (elf(g) ? 'You\'ve got our bones, and you came from the north. How many of these ships were there? No. Not now. Later.' : 'I can\'t think about that yet. I\'ll have to go and stand somewhere else first.'), next: 'k8' },
    k8: { text: 'Do the irons. I know about the irons. My mother was there. Four pins in the rock, and it was weeks before the pools so much as steamed.', next: 'k9' },
    k9: {
      text: 'Yours boiled them in a night. So what\'s different?',
      options: [
        { text: 'The Corvo had the rings reset, the summer they put their pipe in.', next: 'k11' },
        { text: 'I don\'t know.', next: 'k10' },
      ],
    },
    k10: { text: 'Wend says those rings are bright. New lead, new iron. They were rust when my mother saw them. Who\'d pay for that?', options: [{ text: 'The Corvo. When they put their pipe in.', next: 'k11' }] },
    k11: { text: 'And what\'s under the rings now?', options: [{ text: 'The pipe.', next: 'k12' }] },
    k12: {
      text: 'Then they\'re not chains at all. They\'re more pipe. You\'ve plumbed her in.',
      options: [
        { text: 'I put the pins through. All four.', next: 'k13' },
        { text: 'The wardens thought it would make her sleep.', next: 'k14' },
      ],
    },
    k13: { text: 'I know you did. You didn\'t know what it was. That\'s only good for the once, mind.', next: 'k15' },
    k14: { text: 'It has. So would bleeding her.', next: 'k15' },
    k15: { text: 'They\'ll have to come out. Rook will want to hear you say it. Is that him shouting?', effect: (g) => g.setStage(WR, 'ammet') },
    w1: { text: (g) => (st(g) === 'ammet' ? 'Go and see. I\'ll come when my legs do.' : 'I moved my lamp. Did you see? I\'ve kept it on that root since I was thirty.') },
    z1: { text: 'I\'ve started a new part. I\'ve got as far as "We were wrong about the hills."' },
  },
};

// ================================================================ Rook, and Ammet

const rook: DialogueTree = {
  start: (g) => (st(g) === 'ammet' ? 'a1' : st(g) === 'irons' ? 'i1' : 'z1'),
  nodes: {
    a1: {
      text: 'You know her. None of us do. Who is she, and what does she want in here?',
      options: [
        { text: 'Her people lost a ship here a thousand years ago. When they lose somebody they stop looking, and write the name on a wall.', effect: (g) => g.setFlag('woodAmmet', 'plain'), next: 'p1' },
        { text: 'She\'s looking for a ship. There\'s more, and she ought to be the one who says it.', effect: (g) => g.setFlag('woodAmmet', 'left'), next: 'l1' },
        { text: 'She\'s a friend. You can trust her.', effect: (g) => g.setFlag('woodAmmet', 'smoothed'), next: 'm1' },
      ],
    },
    p1: { as: 'a12_ammet', text: 'That\'s so. We left a boy in your north for sixty years. He was alive all of them. It was easier to write him down.', next: 'p2' },
    p2: { text: 'And you\'d say that in front of anybody?', next: 'p3' },
    p3: { as: 'a12_ammet', text: 'I\'ve said it to him. After that the rest of you are easy.', next: 'v1' },
    l1: { speaker: 'narrator', text: 'Ammet looks at you for a moment. Then she lets go of Fen\'s arm and stands up straight to do it.', next: 'l2' },
    l2: { as: 'a12_ammet', text: 'When we lose somebody, we write the name on a wall and go on. We wrote down a boy of six. He\'s an old man, and he counts stars.', next: 'l3' },
    l3: { text: 'Good. I\'d rather have it from you than about you.', next: 'v1' },
    m1: { text: 'Can I? You\'d know. Is there anything about her I\'d be cross to find out on my own?', next: 'm2' },
    m2: { as: 'a12_ammet', text: 'They mean it kindly. Yes, there is. We left a boy in your north for sixty years, because it was easier to write him down as dead.', next: 'm3' },
    m3: { text: 'There. That took her one breath, and she\'s older than I am.', next: 'v1' },
    v1: { text: 'So who speaks for this one?', next: 'v2' },
    v2: { as: 'a12_wend', text: 'I do.', next: 'v3' },
    v3: { text: (g) => (g.flag('sallowWord') === 'spoken' ? 'That\'s two in a week, Wend. Forty years I couldn\'t get you to speak for the soup.' : 'You\'ve never spoken for anybody, Wend.'), next: 'v4' },
    v4: { as: 'a12_wend', text: 'She\'s got my mother\'s hands. I told her she hadn\'t. That wasn\'t so, and I\'d like it put right.', next: 'v5' },
    v5: { text: 'Then she\'d better come in out of the steam. Tamsel! Put the kettle somewhere that isn\'t history.', effect: (g) => g.setStage(WR, 'hand') },
    // ---- after: what's to be done about the irons
    i1: { text: 'I\'ll want a week to think about that, and I don\'t suppose I\'ve got one. The irons. They come out. Who do we ask?', next: 'i2' },
    i2: {
      text: 'My aunt drew one of the last lot with a crowbar, in the dark. I don\'t think that\'ll do it this time.',
      options: [
        { text: 'The rings are on the Corvo\'s pipe. They\'ll have men on them.', next: 'i3' },
        { text: 'I put them in. I\'ll get them out.', next: 'i4' },
      ],
    },
    i3: { text: 'Then somebody will have to talk to the Corvo, or go round them. I know which I\'d try. But it\'s your town, more than ours.', next: 'i5' },
    i4: { text: 'Good. I was going to say so, and it\'s better that you did.', next: 'i5' },
    i5: { text: 'It was twenty-six days, in Tamsel\'s mother\'s time, from the pools boiling to the ground opening. Don\'t count on twenty-six.', effect: (g) => g.setStage(WR, 'done') },
    z1: { text: (g) => (st(g) === 'done' ? 'We\'re moving the children up to the high road. We\'ve told them it\'s a holiday. Not one of them believes it.' : 'Go in, go in. I\'ve heard a thousand years of that wall. I\'d like to see her face.') },
  },
};

const ammet: DialogueTree = {
  start: (g) => (st(g) === 'ammet' ? 'a' : st(g) === 'done' ? 'z' : 'h'),
  nodes: {
    a: { text: 'The light was under your hill, in the east. Since the night you chained her it\'s been here. I followed it. I\'m told I can\'t come in.' },
    h: { text: 'She\'s warm. A thousand years, and a tree on top of her. We\'d have said she was dead.' },
    z: {
      text: 'We say the names aloud, one a day. There are three hundred and six. I\'ve asked Tamsel if I may stay till I\'ve done them.',
      options: [
        { text: 'What did Tamsel say?', next: 'z2' },
        { text: 'I\'ll leave you to it.' },
      ],
    },
    z2: { text: 'She asked if I took milk.' },
  },
};

const fen: DialogueTree = {
  start: (g) => (st(g) === 'ammet' ? 'a' : 'b'),
  nodes: {
    a: { text: 'I did ask who spoke for her. She said she was hoping we\'d know.' },
    b: { text: 'So are we from up there? All of us? Does my mum know?' },
  },
};
const ash: DialogueTree = {
  start: () => 'a',
  nodes: { a: { text: (g) => (st(g) === 'ammet' ? 'She walked past me. I had a bow on her the whole way in, and she said good morning.' : 'Forty-one, last time. My grandfather\'s on that wall. Get the irons out.') } },
};
const wend: DialogueTree = {
  start: () => 'a',
  nodes: {
    a: { text: (g) => (st(g) === 'ammet' ? 'Rook\'s asking you, not me. I know who she is.' : st(g) === 'oak' || st(g) === 'read' ? 'I learned my letters on that wall. Everybody does. You start at the bottom, where the short words are.' : 'They could have told us. They wrote down that they weren\'t going to. I don\'t know if that\'s better.') },
  },
};

// ================================================================ The quest

const QUESTS: Record<string, QuestDef> = {
  [WR]: {
    id: WR, name: 'What the Wood Remembers', story: { chapter: 61, title: 'What the Wood Remembers', act: ACT }, next: ['storyHildaAmbry', 'livia'],
    notes: (g, s) => {
      if (s === 'oak') return 'Tamsel keeps the carved oak, north of the west road, deeper in the wood. The Sallows\' record is cut round the inside of it. She wants me to look at the shape at the start, which none of them can read.';
      if (s === 'read') return 'The writing starts at the back of the hollow and goes round. Tamsel wants me to read it before she says what she thinks.';
      if (s === 'ammet') return 'The wardens\' rings were reset on the Corvo\'s pipe. The chains are drawing the heat out of the Old Mother, and the green is coming up through the wood to find her. Somebody has walked in past the Door, and Rook is asking who she is.';
      if (s === 'hand') return 'Wend spoke for Ammet. She has gone into the oak to see the shape for herself.';
      if (s === 'irons') return 'The Sallows came down in the first ship, a thousand years ago, and forgot it on purpose. Rook wants to talk about the irons.';
      return `The oldest thing in the Sallow Wood is a ship. The first of the Far Folk came down in her, and the oak grew up over her, and the Sallows are their children. The chains we put on the Old Mother are more of the Corvo's pipe. The last time she went cold, the ground in the wood opened and forty-one Sallows died. The irons have to come out, and the rings belong to the Corvo.`;
    },
    objectives: (g, s) => {
      if (s === 'oak') return [{ text: 'Find Tamsel at the carved oak, off the west road past the Door Trees', marker: 'a12_tamsel' }];
      if (s === 'read') return [
        { text: 'Look at the shape at the back of the oak', marker: 'a12Shape', done: seen(1)(g) },
        { text: 'Read the first keeper\'s part', marker: 'a12First', done: seen(2)(g) },
        { text: 'Read the third keeper\'s part', marker: 'a12Third', done: seen(3)(g) },
        { text: 'Read the eighth keeper\'s part', marker: 'a12Eighth', done: seen(4)(g) },
        ...(allSeen(g) ? [{ text: 'Tell Tamsel what you saw', marker: 'a12_tamsel' }] : []),
      ];
      if (s === 'ammet') return [{ text: 'Answer Rook, in front of the oak', marker: 'a12_rook' }];
      if (s === 'hand') return [{ text: 'Go into the oak with Ammet', marker: 'a12_ammet_in' }];
      if (s === 'irons') return [{ text: 'Talk to Rook about the irons', marker: 'a12_rook_in' }];
      return [];
    },
    marks: (g, s): Marks => (s === 'oak' || (s === 'read' && allSeen(g)) ? { a12_tamsel: '?' } : s === 'ammet' ? { a12_rook: '?' } : s === 'irons' ? { a12_rook_in: '?' } : {}),
    advance: () => null,
    walk: {
      cast: ['a12_tamsel', 'a12_rook', 'a12_rook_in', 'a12_ammet', 'a12_ammet_in', 'a12_fen', 'a12_ash', 'a12_wend'],
      auto: { hand: 'irons' },
      from: { quests: { storyCamp6: 'done', storyStair: 'done', storyLight: 'done', storyLanding: 'done', storyCrossingRoll: 'done', storyLetterCredit: 'done', storyWarmGround: 'done', storyWardens: 'done', storySallowWood: 'done', [WR]: 'oak' }, flags: { stairCarried: 'piet', sallowWord: 'spoken' } },
    },
  },
};

const part = (k: number, body: string) => ({ body, effect: (g: GameApi) => { if (st(g) === 'read') g.setFlag('a12R' + k, 1); } });
const reading = (g: GameApi) => !!st(g) && st(g) !== 'oak';

/** Ammet's hand is on the hull: the lines are lit from here on. */
const lit = (g: GameApi) => !!g.flag('a12Lit');

export const ACT_SEVEN_F: RegionContent = {
  id: 'actSevenF',
  npcs: [
    npc('a12_tamsel', 'Tamsel', 'Keeps the oak', TAMSEL, o(-2.6, -1.6), o(0, 6), (g) => !!st(g)),
    npc('a12_rook', 'Rook', 'Head of the ring', ROOK, o(-2.5, 16.5), ASKED, outside),
    npc('a12_ammet', 'Ammet', 'Elder of the Long Quiet', AMMET, ASKED, o(-1, 12), outside),
    npc('a12_fen', 'Fen', 'Keeps the Door', FEN, o(2.6, 20), o(-2, 16), (g) => outside(g) || inside(g)),
    npc('a12_ash', 'Ash', 'A Sallow hunter', ASH, o(4.5, 17), ASKED, (g) => outside(g) || inside(g)),
    npc('a12_wend', 'Wend', 'A Sallow ranger', WEND, o(-3.2, 13.6), ASKED, (g) => !!st(g) && st(g) !== 'done' && !inside(g) && wendHere(g)),
    npc('a12_wend_in', 'Wend', 'A Sallow ranger', WEND, o(4, 1.4), SHAPE_AT, (g) => inside(g) && wendHere(g)),
    npc('a12_ammet_in', 'Ammet', 'Elder of the Long Quiet', AMMET, TOUCH, { x: TOUCH.x, z: TOUCH.z - 4 }, (g) => inside(g) || (st(g) === 'done' && !at(g, 'storyCorvoOffer'))),
    npc('a12_rook_in', 'Rook', 'Head of the ring', ROOK, o(-3.4, 2.4), SHAPE_AT, inside),
    npc('a12_rook_after', 'Rook', 'Head of the ring', ROOK, o(-3.5, 15.5), o(0, 24), (g) => st(g) === 'done'),
  ],
  dialogue: { a12_tamsel: tamsel, a12_rook: rook, a12_rook_in: rook, a12_rook_after: rook, a12_ammet: ammet, a12_ammet_in: ammet, a12_fen: fen, a12_ash: ash, a12_wend: wend, a12_wend_in: wend },
  quests: QUESTS,
  scenes: [
    {
      // The clearing: the steam, the size of it
      id: 'a12Clearing', land: 'serra', at: [OAK_WAY.x, OAK_WAY.z], r: 12, when: (g) => st(g) === 'oak',
      beats: [
        { who: 'comp', say: (g) => compSays(g, { wenna: 'That\'s one tree. That\'s all one tree.', ottilie: 'The pools are steaming. Don\'t put your hand in. I\'d want to, too.', tam: 'You could get a decent-sized inn in there. I don\'t say you should.', ned: 'There\'s a door in it! There\'s a door in the tree!', fdave: 'Water\'s cooking. There\'ll have been trout in that.', daejon: 'My gran had a story with a tree like that in it. I\'m not going to tell you how it ended.', disa: 'If anyone jumps out of that thing I\'m leaving, and I\'m leaving loudly.', wend: 'That\'s the oak. I fell out of it when I was nine. Twice.' }) },
      ],
    },
    {
      // Somebody's walked in
      id: 'a12Ammet', land: 'serra', at: [o(0, 12).x, o(0, 12).z], r: 13, when: outside,
      beats: [
        { who: 'a12_rook', face: 'a12_fen', anim: 'talk', say: 'You were to keep her at the Door, Fen.' },
        { who: 'a12_fen', face: 'a12_rook', anim: 'talk', say: 'I did. I said that\'s far enough, and she said no, it was a bit further. And it was.' },
        { who: 'a12_ammet', face: 'you', anim: 'idle', say: 'There you are. Somebody I know. They\'d like to be told who I am, and I find I\'m tired of saying it.' },
        { who: 'a12_rook', face: 'you', anim: 'talk', say: 'Then you\'d better do it.' },
      ],
    },
    {
      // Her hand on the hull
      id: 'a12Hand', land: 'serra', at: [HOLLOW.x, HOLLOW.z], r: 6, when: (g) => st(g) === 'hand',
      beats: [
        { who: 'a12_ammet_in', face: 'a12_tamsel', anim: 'idle', say: 'How old is your tree?' },
        { who: 'a12_tamsel', face: 'a12_ammet_in', anim: 'talk', say: 'As old as we are. They planted it the first winter, on top of...', wait: 2 },
        { who: 'a12_tamsel', face: [SHAPE_AT.x, SHAPE_AT.z - 3], anim: 'idle', say: 'Oh.', wait: 3 },
        { who: 'a12_ammet_in', face: [SHAPE_AT.x, SHAPE_AT.z - 3], anim: 'idle', say: 'The Wide Water. She was the best of us. There were three hundred and six aboard her.', wait: 4 },
        { who: 'a12_ammet_in', face: [SHAPE_AT.x, SHAPE_AT.z - 3], anim: 'talk', say: 'Hello, my dear.', wait: 3, effect: (g) => { g.setFlag('a12Lit', 1); g.storyTheme('wonder', 50); } },
        { who: 'a12_rook_in', face: [SHAPE_AT.x, SHAPE_AT.z - 3], anim: 'idle', say: 'Tamsel. Your root\'s lit.', wait: 3 },
        { who: 'a12_tamsel', face: 'a12_ammet_in', anim: 'talk', say: 'Ninety of them lived. It says so. The first keeper counted.', wait: 3 },
        { who: 'a12_ammet_in', face: 'a12_tamsel', anim: 'idle', say: 'Ninety.', wait: 4 },
        { who: 'a12_ammet_in', face: 'a12_tamsel', anim: 'idle', say: 'We\'ve been carrying three hundred and six.', wait: 4 },
        { who: 'a12_wend_in', face: 'a12_ammet_in', anim: 'idle', say: 'You asked me where I got my eyes.', wait: 3 },
        { who: 'comp', say: (g) => compSays(g, { wenna: 'Come away a bit. Let them have it to themselves.', ottilie: 'I\'ve nothing to say. Write that down, it won\'t happen again.', tam: 'I\'ll be outside. There\'s something in my eye. It\'s the steam.', ned: 'Are they all cousins? They\'re all cousins!', fdave: 'Thousand years late, and she still came. That\'s something, that is.', daejon: 'My people know a bit about being written down wrong. Give her a minute.', disa: 'I don\'t cry. I\'m telling you that so you\'ll look the other way.', wend: 'You asked me where I got my eyes.' }) },
        { who: 'a12_rook_in', face: 'you', anim: 'talk', say: 'Well. That\'s the hills dealt with. Come here a minute. We\'ve still got the irons.', effect: (g) => g.setStage(WR, 'irons') },
      ],
    },
  ],
  readables: {
    a12Shape: {
      title: 'The first thing on the oak',
      ...part(1, `Over the pale root at the back of the hollow, somebody has cut a shape as wide as you can reach, and filled it with the same pale stuff the root is made of. One long bar. Three short ones above it and three below, all leaning back the same way.

Nine keepers have put their hands on it, and it has gone smooth at the edges.

You know it. You've walked all round it, on the down above Stair, with the grass hardly flattened under her. Whoever cut this was looking at a ship like the Long Quiet, from above, the way you'd draw your own house.`),
    },
    a12First: {
      title: 'The first keeper\'s part',
      ...part(2, `Tamsel has pinned a slip of paper beside the oldest writing.

WE CAME DOWN HERE. SHE WON'T GO UP AGAIN.

THERE WERE MORE OF US. THERE ARE NINETY. THE GROUND IS WARM AND THINGS GROW.

WE HAVE TALKED ABOUT IT FOR FOUR NIGHTS, AND WE'RE NOT GOING TO TELL THE CHILDREN. THEY WOULD ONLY LOOK UP. LET THEM BE FROM HERE.

IF YOU CAN READ THIS, YOU ARE FROM HERE. IT WORKED.`),
    },
    a12Third: {
      title: 'The third keeper\'s part',
      ...part(3, `THERE'S A BEAST ON THE HILL IN THE EAST, AS LONG AS THE HILL IS. SHE WAS ASLEEP THERE BEFORE US.

ORREL WALKED OVER AND PUT A HAND ON HER. SHE SAYS THE GREEN COMES UP UNDER THE HILL AND KEEPS HER WARM, AND SO LONG AS SHE'S WARM SHE SLEEPS.

ORREL SAYS LEAVE HER ALONE. I THINK SO TOO.

And under that, a different hand, not so deep:

PEOPLE HAVE BUILT A TOWN ON HER.`),
    },
    a12Eighth: {
      title: 'The eighth keeper\'s part',
      ...part(4, `This is Tamsel's mother's. The letters are small and very neat, and there are a lot of them.

THE HILL PEOPLE HAVE PUT FOUR IRONS IN THE BEAST, TO KEEP HER. ANY SMITH COULD HAVE TOLD THEM. IRON CARRIES THE HEAT OFF. SHE WENT COLD. WHEN SHE'S COLD THE GREEN COMES UP TO LOOK FOR HER, AND IT COMES BY WAY OF US.

THE POOLS BOILED. ON THE TWENTY-SIXTH DAY THE GROUND OPENED AT LONG POOL. FORTY-ONE. THEIR NAMES ARE BELOW.

NINE OF US WENT TO THE HILL AT NIGHT AND DREW THE PINS. A WARDEN CAUGHT US AT THE LAST ONE. HE HELD THE LAMP. HE SAID HE'D HANG THE IRONS UP IN THE TOWER, AND SAY NOTHING ABOUT WHY, SO NOBODY WOULD BE ASHAMED.

I TOLD HIM TO WRITE IT DOWN. I DON'T THINK HE DID.`),
    },
  },
  things: [
    { land: 'serra', id: 'a12Shape', x: SHAPE_AT.x, z: SHAPE_AT.z, y: F, label: 'Look at the shape', radius: 1.8, read: 'a12Shape', when: reading, look: 'none' },
    { land: 'serra', id: 'a12First', x: CARVED[0].x, z: CARVED[0].z, y: F, label: 'Read the first keeper\'s part', radius: 1.7, read: 'a12First', when: reading, look: 'none' },
    { land: 'serra', id: 'a12Third', x: CARVED[1].x, z: CARVED[1].z, y: F, label: 'Read the third keeper\'s part', radius: 1.7, read: 'a12Third', when: reading, look: 'none' },
    { land: 'serra', id: 'a12Eighth', x: CARVED[2].x, z: CARVED[2].z, y: F, label: 'Read the eighth keeper\'s part', radius: 1.7, read: 'a12Eighth', when: reading, look: 'none' },
  ],
  pieces: [
    ...POOLS.map((p, i) => ({ id: 'a12Steam' + i, kind: 'steam' as const, x: p.x, z: p.z, y: F, len: p.r * 2, when: () => true })),
    { id: 'a12Lines', kind: 'shiplight', x: OAK.x + 0.5, z: OAK.z - 4, y: F, when: lit },
  ],
};
