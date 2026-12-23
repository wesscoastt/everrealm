import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { DROP, dropAt, lipAt } from '../../world/cellarRow';
import { DELIA_LOOK } from './actSixB';
import { JOAN_LOOK } from './actSevenC';
import { HILDA } from './actSevenG';

// THE GREEN, the main story's eighth act, sixth part (docs/STORY_PLAN.md, "Act VIII. The Green, as built"):
//
//   LXX  Sisters (storySisters): the morning after the Drop took the rest of Cellar Row. Delia has come south on the packet
//        with one bag, and somebody has handed her a ladle without asking her name. She wants all three of them at one table,
//        which hasn't happened since their father's will was read, nine years ago. You fetch Joan, who is lying on the edge of
//        the hole listening to it. Over soup, with Nerina Bassa's drawing of the valves: the one at the bottom has to be shut
//        by hand, by somebody who can hear when it's home. Joan says it's hers. Hilda has read the drawing too, and seen what
//        Joan didn't mention: with the valve shut the heat backs up the drift, and the iron door has to be shut on it first,
//        from the inside. She asks you whether to say so in front of Delia. `doorWord` = 'told' or 'kept', for LXXIII.
//
// Cast: Delia, Joan and Hilda Harrowgate.
//
// Next: LXXI, The Green Seam (storyGreenSeam, actEightG.ts).

const SI = 'storySisters';
const ACT = 'The Green';

const st = (g: GameApi) => at(g, SI);
const here = (g: GameApi) => !!st(g) && !at(g, 'storyJoanLeft');
/** Joan's gone down with you. */
const below = (g: GameApi) => !!at(g, 'storyGreenSeam');
const bells = (g: GameApi) => g.flag('emptyWarn') === 'bells';

type Pt = { x: number; z: number };
/** The soup table, on the grass by Founders' Lane, well back from the edge. */
export const SOUP: Pt = { x: DROP.x - 40.5, z: DROP.z + 9.5 };
const S = (dx: number, dz: number): Pt => ({ x: SOUP.x + dx, z: SOUP.z + dz });
/** Where Joan's lying, on the west lip. */
const EDGE = dropAt(3.05, lipAt(3.05) + 2.6);
const ASIDE = S(-6.5, 3.5);

const npc = (id: string, name: string, title: string, look: Appearance, p: Pt, face: Pt, when: (g: GameApi) => boolean, anim: 'idle' | 'talk' | 'sit' = 'idle') =>
  ({ land: 'serra' as const, id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z] as [number, number], face: [face.x, face.z] as [number, number], anim }], barks: [] as string[], when });

// ================================================================ Delia, with a ladle

const delia: DialogueTree = {
  start: (g) => { const s = st(g); return s === 'delia' ? 'd1' : s === 'joan' ? 'd9' : s === 'soup' ? 's1' : below(g) ? 'z3' : 'z1'; },
  nodes: {
    d1: { text: 'Bowl. Hold it flat. Oh, it\'s you. Hold it flat anyway.', next: 'd2' },
    d2: { text: 'I got off the packet at six with one bag, and I asked a man where I\'d find the Harrowgates. He said, "Which one do you want to hit?" Then a woman put this in my hand and went off to have a cry.', next: 'd3' },
    d3: {
      text: 'So I\'ve done two hundred and ten bowls. I\'ve never been any use to anybody before breakfast in my life.',
      options: [
        { text: 'You said you had to stay and sign things.', next: 'd4' },
        { text: 'Does Hilda know you\'re here?', next: 'd5' },
      ],
    },
    d4: { text: 'I signed one that said Aubrey Pryce is in charge of the pens till I\'m back. He cried as well. It\'s been that sort of a month.', next: 'd5' },
    d5: {
      text: (g) => (bells(g) ? 'Hilda\'s over there with her leg on a crate, telling the bonesetter what he ought to charge. She saw me. She said, "You\'ve got thin," and went back to it.' : 'Hilda\'s over there on that crate. She saw me. She didn\'t say anything, and she had her book out. I know what it is when she\'s got the book out.'),
      next: 'd6',
    },
    d6: { text: 'And Joan\'s lying on her face on the edge of a hole. I called her. She put her hand up, like that. Wait. I\'ve been told to wait by that hand since I was four.', next: 'd7' },
    d7: { text: 'We haven\'t sat at one table since they read Father\'s will. Nine years. Hilda got the seal, and Joan got the drills. I got the house, and I\'ve been in it ever since.', next: 'd8' },
    d8: { text: 'There are three bowls on this table with nobody\'s name on them. Go and get her for me. Say it\'s soup. Don\'t say it\'s me.', effect: (g) => { if (st(g) === 'delia') g.setStage(SI, 'joan'); } },
    d9: { text: 'I can keep it warm. I\'ve found out how. You stir it.' },

    // ---- All three, and the drawing
    s1: { speaker: 'narrator', text: 'Nobody sits down first. Then Hilda does, and Joan takes the end furthest from her, and Delia looks at the gap in the middle and sits in that.', next: 's2' },
    s2: { text: 'Well. This is nice.', next: 's3' },
    s3: { as: 'a21_joan', text: 'It wants salt.', next: 's4' },
    s4: { as: 'a21_hilda', text: 'It\'s relief soup, Joan. The salt\'s four marks a sack.', next: 's5' },
    s5: { as: 'a21_joan', text: 'Of course you know what the salt is.', next: 's6' },
    s6: {
      text: 'Father used to do this. He\'d wait till the pair of you had got going, and he\'d put something in the middle of the table.',
      options: [{ text: 'Put Nerina Bassa\'s drawing in the middle of the table.', next: 's7' }],
    },
    s7: { speaker: 'narrator', text: 'Two heads go down over it from two ends. Delia moves the soup.', next: 's8' },
    s8: { as: 'a21_joan', text: 'Those are gates. Three collars on the way down, you could shut those with a decent bar. And that\'s the one that matters. That\'s sat in the seam itself.', next: 's9' },
    s9: { as: 'a21_hilda', text: 'It\'s the one with roots in it.', next: 's10' },
    s10: { as: 'a21_joan', text: 'It\'s a screw, with a wheel on it. It\'ll shut. It\'ll be stiff as a church, and there\'s forty turns, and you can\'t see the seat. You\'ve got to do it by the sound. If you stop short it\'ll look shut, and it won\'t be.', next: 's11' },
    s11: {
      text: 'And who can do that? By the sound?',
      options: [{ text: 'Look at Joan.', next: 's12' }],
    },
    s12: { as: 'a21_joan', text: 'Me. And there was a man at Kingsbarrow, but he\'s dead.', next: 's13' },
    s13: { as: 'a21_hilda', text: 'Pass me that. I\'d like to see the scale.', next: 's14' },
    s14: { speaker: 'narrator', text: 'Hilda reads the drawing the way she reads everything, from the top left, with one finger. The finger goes along the last passage to the end, and it stays there.', next: 's15' },
    s15: { as: 'a21_joan', text: 'You\'ll wear a hole in it.', next: 's16' },
    s16: { as: 'a21_hilda', text: 'Yes. It\'s a good drawing. I need some air.', next: 's17' },
    s17: { text: 'We\'re outdoors, Hilda.', effect: (g) => { if (st(g) === 'soup') g.setStage(SI, 'aside'); } },
    z3: { text: (g) => (g.flag('doorWord') === 'told' ? 'I\'m wiping bowls. They\'re clean. I\'m wiping them anyway.' : 'Supper\'s at six. Tell Joan I mean six.') },
    z1: {
      text: (g) => (st(g) === 'aside' ? 'She\'s read something. She goes a sort of grey. Go and see what it is, she won\'t tell me.'
        : g.flag('doorWord') === 'told' ? 'I threw a bowl at her. At Joan. I\'ve never thrown anything at anyone. She ducked, and she laughed, and then we both had to sit down.'
          : 'They\'ve been civil to each other for a whole hour. I keep looking round for what\'s wrong.'),
    },
  },
};

// ================================================================ Joan, on the edge

const joan: DialogueTree = {
  start: (g) => (st(g) === 'joan' ? 'j1' : st(g) === 'done' ? (g.flag('doorWord') === 'told' ? 'z2' : 'z1') : 'z0'),
  nodes: {
    j1: { text: 'Shh.', next: 'j2' },
    j2: { speaker: 'narrator', text: 'She\'s flat on her front with her chin over the edge. There\'s a brass weight on a waxed line in her hand, hanging down into the dark, and she isn\'t looking at it. She\'s got her eyes shut.', next: 'j3' },
    j3: { text: 'It\'s breathing. In, when they draw at the forges. Out, when they bank them. I can tell you what time they have their dinner.', next: 'j4' },
    j4: {
      text: 'It takes more every breath. It\'s taken the warm. Now it\'s taking whatever the warm was holding up. There\'s the cathedral over it, and both the hospitals. If it isn\'t shut this week, I wouldn\'t want to be a bishop.',
      options: [
        { text: 'There\'s soup.', next: 'j5' },
        { text: 'Delia\'s here.', next: 'j6' },
      ],
    },
    j5: { text: 'Is that what she told you to say? She\'s been standing on that lane since seven with her hat on. I can hear her shoes. Nobody else buys those shoes.', next: 'j7' },
    j6: { text: 'I know. I put my hand up. That\'s rude, isn\'t it? I was in the middle of a number.', next: 'j7' },
    j7: { text: 'I don\'t know what to say to them. I\'ve got a good deal to say about gate valves. After that I run out.', next: 'j8' },
    j8: {
      text: 'Is Hilda there?',
      options: [
        { text: 'She is. She looks worse than you do.', next: 'j9' },
        { text: 'She\'s read everything you ever wrote.', next: 'j10' },
      ],
    },
    j9: { text: 'Good. No. That\'s not what I mean. Help me up, my knee\'s gone.', effect: (g) => { if (st(g) === 'joan') g.setStage(SI, 'soup'); } },
    j10: { text: 'Has she? She might have said. I\'d have put more jokes in.', effect: (g) => { if (st(g) === 'joan') g.setStage(SI, 'soup'); } },
    z0: { text: 'It does want salt.' },
    z1: { text: 'Hilda passed me the bread. Without being asked. I nearly wrote it down.' },
    z2: { text: 'I\'d worked it out on Tuesday. I can read a drawing. I only hadn\'t found the place in the conversation to put it.' },
  },
};

// ================================================================ Hilda, for a breath of air

const hilda: DialogueTree = {
  start: (g) => (st(g) === 'aside' ? 'h1' : below(g) ? 'z3' : st(g) === 'done' ? 'z1' : 'z0'),
  nodes: {
    z3: { text: 'Go down with her. I can\'t. I\'d only tell her what it costs.' },
    h1: { text: 'Look at the end of that passage. There\'s a line across it. That\'s a door. Iron. What\'s it for?', next: 'h2' },
    h2: { text: 'She shuts the valve. The heat\'s got nowhere to go, so it comes back up the way she went in. It has to be stopped before it gets to the pipe, or it goes up through the crypt and we lose the Top anyway.', next: 'h3' },
    h3: { text: 'So the door\'s shut first. And look which side they\'ve drawn the bar.', next: 'h4' },
    h4: { speaker: 'narrator', text: 'It\'s a very small mark. It\'s on the inside.', next: 'h5' },
    h5: {
      text: 'She knows. She said "forty turns", and she said "stiff", and she never said "door". She\'s hoping nobody reads to the end. I always read to the end.',
      options: [
        { text: 'Could somebody else go?', next: 'h6' },
        { text: 'Could you stop her?', next: 'h7' },
      ],
    },
    h6: { text: 'I\'d go. I\'d go this minute. I\'d get it nearly shut. I\'d be very proud of myself, and it would all come down on Thursday.', next: 'h8' },
    h7: { text: 'I\'ve been trying to stop Joan doing the right thing for thirty years. I\'ve got it down to about one time in nine.', next: 'h8' },
    h8: {
      text: 'Delia hasn\'t seen it. She thinks this is the nice part. She\'s waited nine years for it. Do I go back over there and say it out loud?',
      options: [
        { text: 'Tell her. She\'ll want to have said goodbye.', effect: (g) => { g.setFlag('doorWord', 'told'); g.setStage(SI, 'done'); }, next: 'h9' },
        { text: 'Let them have the soup. It\'s Joan\'s to tell.', effect: (g) => { g.setFlag('doorWord', 'kept'); g.setStage(SI, 'done'); }, next: 'h11' },
      ],
    },
    h9: { text: 'Yes. She\'ll shout. Then she\'ll be marvellous, and I shan\'t be able to look at her.', next: 'h10' },
    h10: { speaker: 'narrator', text: 'You see it from where you\'re standing. Hilda says it in about six words. Delia gets up. There\'s the sound of a bowl breaking, and then, which you weren\'t expecting, of somebody laughing.' },
    h11: { text: 'It is, isn\'t it? Then I\'ll sit there and pass the bread. I can do that. It\'s only till they\'ve finished.', next: 'h12' },
    h12: { speaker: 'narrator', text: 'She goes back and sits down. She doesn\'t eat anything. She watches Joan get soup on the drawing, and says nothing about it at all.' },
    z0: { text: 'Four marks a sack. It\'s robbery. I looked into who\'s doing it, and it\'s us.' },
    z1: { text: (g) => (g.flag('doorWord') === 'told' ? 'Delia\'s cutting her hair. Joan\'s. She said if Joan was going down there she was going down there tidy.' : 'Joan\'s telling the one about the goat and the theodolite. Delia hasn\'t heard it. I have. I\'d forgotten how it ends.') },
  },
};

// ================================================================ The quest

const QUESTS: Record<string, QuestDef> = {
  [SI]: {
    id: SI, name: 'Sisters', story: { chapter: 70, title: 'Sisters', act: ACT }, next: ['storyGreenSeam', 'drop'],
    notes: (g, s) => {
      if (s === 'delia') return 'The rest of Cellar Row went in the night. They\'re feeding the people who got out, at a table by Founders\' Lane. Delia Harrowgate has come off the morning packet from the north.';
      if (s === 'joan') return 'Delia wants both her sisters at one table. Joan is on the edge of the Drop, listening to it.';
      if (s === 'soup') return 'All three Harrowgates are at the soup table. I still have Nerina Bassa\'s drawing of the Corvo\'s valves.';
      if (s === 'aside') return 'The last valve has to be shut by hand, by ear, and Joan is the only one who can. Hilda read the drawing to the end, and went for some air.';
      return `Joan will go down and shut the last valve. There's an iron door on the way, and it has to be barred behind her, from the inside. ${g.flag('doorWord') === 'told' ? 'Hilda told Delia at the table.' : 'Hilda and I know. Delia doesn\'t.'}`;
    },
    objectives: (_g, s) => {
      if (s === 'delia') return [{ text: 'Find Delia at the soup table, by Founders\' Lane in Cellar Row', marker: 'a21_delia' }];
      if (s === 'joan') return [{ text: 'Fetch Joan from the edge of the Drop', marker: 'a21_joan_edge' }];
      if (s === 'soup') return [{ text: 'Sit down with the three sisters', marker: 'a21_delia' }];
      if (s === 'aside') return [{ text: 'See what Hilda has read', marker: 'a21_hilda' }];
      return [];
    },
    marks: (_g, s): Marks => (s === 'delia' || s === 'soup' ? { a21_delia: '?' } : s === 'joan' ? { a21_joan_edge: '?' } : s === 'aside' ? { a21_hilda: '?' } : {}),
    walk: {
      cast: ['a21_delia', 'a21_joan_edge', 'a21_joan', 'a21_hilda'],
      from: { quests: { storyCamp7: 'done', storyBrood: 'done', storyCanePitch: 'done', storyStrike: 'done', storyCorvoOffer: 'done', storyWarmGlass: 'done', storyEmptyHill: 'done', [SI]: 'delia' }, flags: { stairCarried: 'piet', broodEnd: 'led', hildaAmbry: 'stood', bassaDeal: 'told', strikeEnd: 'day', offerWord: 'lend', corvoFee: 'left', emptyWarn: 'bells', emptyLast: 'school' } },
    },
  },
};

const before = (g: GameApi) => st(g) === 'delia' || st(g) === 'joan';
const aside = (g: GameApi) => st(g) === 'aside';

export const ACT_EIGHT_F: RegionContent = {
  id: 'actEightF',
  npcs: [
    npc('a21_delia', 'Delia Harrowgate', 'Harrowgate & Daughters', DELIA_LOOK as Appearance, S(0, -1.3), S(0, 6), here),
    npc('a21_joan_edge', 'Joan Harrowgate', 'Engineer, Harrowgate & Daughters', JOAN_LOOK, EDGE, DROP, before),
    npc('a21_joan', 'Joan Harrowgate', 'Engineer, Harrowgate & Daughters', JOAN_LOOK, S(2.6, 1.4), SOUP, (g) => here(g) && !before(g) && !below(g)),
    npc('a21_hilda', 'Hilda Harrowgate', 'Partner, Harrowgate & Daughters', HILDA, ASIDE, SOUP, (g) => here(g) && (before(g) || aside(g))),
    npc('a21_hilda_table', 'Hilda Harrowgate', 'Partner, Harrowgate & Daughters', HILDA, S(-2.6, 1.4), SOUP, (g) => here(g) && !before(g) && !aside(g)),
  ],
  dialogue: { a21_delia: delia, a21_joan_edge: joan, a21_joan: joan, a21_hilda: hilda, a21_hilda_table: hilda },
  quests: QUESTS,
  pieces: [
    { id: 'a21Soup', kind: 'soup', x: SOUP.x, z: SOUP.z, when: (g) => !!st(g) },
    { id: 'a21Crates', kind: 'barrels', x: S(-8, 5).x, z: S(-8, 5).z, when: (g) => !!st(g) },
    { id: 'a21TentA', kind: 'tent', x: S(-9, -1).x, z: S(-9, -1).z, ry: 0.4, when: (g) => !!st(g) },
    { id: 'a21TentB', kind: 'tent', x: S(9, 5).x, z: S(9, 5).z, ry: -0.7, when: (g) => !!st(g) },
  ],
};
