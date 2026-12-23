import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { at, compSays, type Marks } from './kit';
import type { RegionContent } from './types';
import { AX, AZ, CRYPT } from '../../world/ambry';
import { TAVET } from './actSevenB';
import { JOAN_LOOK } from './actSevenC';
import { FITTER, HILDA } from './actSevenG';

// THE GREEN, the main story's eighth act, fourth part (docs/STORY_PLAN.md, "Act VIII. The Green, as built"):
//
//   LXVIII  What the Glass Does (storyWarmGlass): the baths have gone cold in a night. Joan ought to be pleased and isn't:
//           the heat's gone somewhere. Down in the crypt the pipe's collared with warm glass, the hall you helped sell, and
//           Tavet is sitting by it. Whole, it drank heat and gave it back. Broken, it only drinks. It has pulled so hard the
//           Corvo's fitters followed it down to the green seam, and the green is coming up: the pews have put out leaves, and
//           so has everything else down there that was ever wood. The pipe has stopped knocking. There's nothing under it now
//           to knock. Hilda signed for it as "insulation, various". She sends to have it shut, and the valve has grown shut
//           open, with roots in it. `emptyWarn` = 'bells' (tell the old town tonight) or 'quiet' (be sure first), for LXIX.
//
// Cast: Joan and Hilda Harrowgate; Tavet; Joost, the fitter.
//
// Next: LXIX, The Empty Hill (storyEmptyHill).

const WG = 'storyWarmGlass';
const ACT = 'The Green';

const st = (g: GameApi) => at(g, WG);
const here = (g: GameApi) => !!st(g);
const lent = (g: GameApi) => g.flag('offerWord') === 'lend';

type Pt = { x: number; z: number; y?: number };
const P = (dx: number, dz: number): Pt => ({ x: AX + dx, z: AZ + dz });
const JOAN = P(188.5, 41.5), OUTLET = P(188.5, 45.5);
const C = (dx: number, dz: number): Pt => ({ x: CRYPT.x + dx, z: CRYPT.z + dz, y: CRYPT.y });
/** Under the run of pipe from the east wall, where it's low enough to put an ear to. */
const COLLAR = C(5.4, 2.4);
const PALACE = { x: AX + 72, z: AZ - 178 };

const npc = (id: string, name: string, title: string, look: Appearance, p: Pt, face: Pt, when: (g: GameApi) => boolean, anim: 'idle' | 'talk' | 'sit' = 'idle') =>
  ({ land: 'serra' as const, id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z] as [number, number], face: [face.x, face.z] as [number, number], anim, ...(p.y === undefined ? {} : { y: p.y }) }], barks: [] as string[], when });

// ================================================================ Joan, at the spring

const joan: DialogueTree = {
  start: (g) => (st(g) === 'spring' ? 'j1' : st(g) === 'done' ? 'z1' : 'j7'),
  nodes: {
    j1: { text: 'Put your hand in that.', next: 'j2' },
    j2: { speaker: 'narrator', text: 'It\'s cold. It\'s as cold as any stream. Yesterday it would have taken the skin off you.', next: 'j3' },
    j3: { text: 'Nineteen lines in a night. There\'s a man over there with a towel who thinks I did it.', next: 'j4' },
    j4: {
      text: 'I should be dancing, shouldn\'t I? It\'s cold. She\'s stopped cooking. And I sat down on that wall and I felt sick.',
      options: [
        { text: 'The heat\'s gone somewhere.', next: 'j5' },
        { text: 'Maybe somebody shut the pipe.', next: 'j6' },
      ],
    },
    j5: { text: 'You\'ve been listening. Do you know how rare that is? Yes. It\'s gone somewhere. And it went all at once, and I can\'t find one thing in the book that does that.', next: 'j7' },
    j6: { text: 'Then the forges would be cold. Go and stand in Forge Lane. They\'ve had to prop the doors open.', next: 'j5' },
    j7: { text: 'Go down to the crypt and look at the foot of the pipe. I\'d come. I\'ve got a stone in my chest today, and there are fifty-one steps.', effect: (g) => { if (st(g) === 'spring') g.setStage(WG, 'crypt'); } },
    z1: { text: 'Roots. In a gate valve. I\'d give a year\'s pay to draw it, if it was anybody else\'s.' },
  },
};

// ================================================================ Tavet, in the crypt

const tavet: DialogueTree = {
  start: (g) => (st(g) === 'crypt' ? 't1' : st(g) === 'listen' ? 't9' : 'z1'),
  nodes: {
    t1: { text: 'I told him it would keep an old man\'s knees warm.', next: 't2' },
    t2: {
      text: 'I came with the carts. I wanted to see it put in somewhere. They brought it down those stairs in straw, and I thought, there aren\'t any windows down here.',
      options: [
        { text: 'What is it doing?', next: 't3' },
        { text: 'Why are there leaves?', next: 't5' },
      ],
    },
    t3: { text: 'Drinking. It\'s what it\'s for. When we left home it lay out along the hull for a year and drank the last of our sun. Then it gave it back, a little at a time, the whole way here.', next: 't4' },
    t4: { text: 'It\'s broken. I broke it. It can still drink. It can\'t remember the other half.', next: 't2' },
    t5: { text: 'They followed the heat down. They had to keep putting in more pipe. This morning a boy came up with his hands green and said they\'d got to the bottom of it.', next: 't6' },
    t6: { text: 'It\'s that light. The one we came for. It\'s coming up round the outside of the pipe. Look at the benches. They\'ve been benches for a hundred years.', next: 't7' },
    t7: {
      text: (g) => (lent(g) ? 'It says "lent" on the paper. I went and said that to the foreman. He was very nice about it. He asked if I\'d brought a crane.' : 'I asked them to take it off. The foreman showed me the paper. It\'s a very clear hand.'),
      options: [{ text: 'The pipe used to knock.', next: 't8' }],
    },
    t8: { text: 'It did, when I came down. It stopped about noon. Put your ear on it. I\'d like somebody else to have heard it.', effect: (g) => { if (st(g) === 'crypt') g.setStage(WG, 'listen'); } },
    t9: { text: 'Mind the glass. It\'s cold now on the outside. It\'ll take your skin.' },
    z1: { text: 'I\'ll stay with it. It\'s silly. It\'s only that nobody else here knows its name.' },
  },
};

// ================================================================ Hilda, and the schedule

const hilda: DialogueTree = {
  start: (g) => (st(g) === 'hilda' ? 'h1' : 'z1'),
  nodes: {
    h1: { text: 'Before you start, the forges are up a third since Tuesday. I\'ve had Griet Maes in here, smiling. I didn\'t know she could.', next: 'h2' },
    h2: {
      text: 'You\'re not smiling.',
      options: [
        { text: 'Your fitters have put a dragon-sized drain on the bottom of the Hill.', next: 'h3' },
        { text: 'What did you sign for this week?', next: 'h3' },
      ],
    },
    h3: { text: 'Old Corvo\'s repairs. He sends me a list on Mondays. Gaskets. Straw. "Insulation, various." I passed it.', next: 'h4' },
    h4: { speaker: 'narrator', text: 'She finds the page. She reads it down with her finger, and the finger stops, and she reads it again from the top.', next: 'h5' },
    h5: { text: 'I read every page of that contract but the schedule. I thought, who hides anything in a schedule? I do. I hide things in schedules.', next: 'h6' },
    h6: {
      text: 'All right. What\'s under us?',
      options: [
        { text: 'Nothing. That\'s the trouble. The pipe\'s stopped knocking.', next: 'h7' },
      ],
    },
    h7: { text: 'She lay there three hundred years, and they built a city on her, and she got up. And the only thing holding the roof up was that it was hot.', next: 'h8' },
    h8: { text: 'Joost! Shut it. All of it. I don\'t care who\'s got a crucible on.', next: 'h9' },
    h9: { as: 'a19_joost', text: 'I tried at noon, miss. On my own account. The gate won\'t come down. There\'s roots in it. It\'s grown open.', next: 'h10' },
    h10: { text: 'Then it\'s shut from the bottom or it isn\'t shut.', next: 'h11' },
    h11: {
      text: 'There are nineteen hundred people asleep between here and the river, on top of a hole. I could be wrong about when. I\'m not wrong about what. Do I ring the bells?',
      options: [
        { text: 'Ring them. Tonight. Let them be angry with you in the morning.', effect: (g) => { g.setFlag('emptyWarn', 'bells'); g.setStage(WG, 'done'); }, next: 'h12' },
        { text: 'Not yet. Nineteen hundred people on those stairs in the dark will kill somebody.', effect: (g) => { g.setFlag('emptyWarn', 'quiet'); g.setStage(WG, 'done'); }, next: 'h14' },
      ],
    },
    h12: { text: 'They\'ll say I\'m clearing the street to build on it.', next: 'h13' },
    h13: { text: 'I\'d say it. Joost, get your coat. Get everybody\'s coat.' },
    h14: { text: 'No. You\'re right. Street by street, then. Knock on doors. Quietly. With a list.', next: 'h15' },
    h15: { text: 'I do hope you\'re right. I\'ve got a book for when I\'m not.' },
    z1: { text: 'Find Joan. I know where she is. I\'ve always known where she is. Tell her I\'d like to be shouted at in person.' },
  },
};
const joost: DialogueTree = { start: () => 'x', nodes: { x: { text: 'Nineteen years I\'ve hung valves. I\'ve never had to prune one.' } } };

// ================================================================ The quest

const QUESTS: Record<string, QuestDef> = {
  [WG]: {
    id: WG, name: 'What the Glass Does', story: { chapter: 68, title: 'What the Glass Does', act: ACT }, next: ['storyEmptyHill', 'lane'],
    notes: (g, s) => {
      if (s === 'spring') return 'The baths of Ambry went cold overnight. Joan is at the hot spring outlet, and she doesn\'t like it.';
      if (s === 'crypt') return 'The heat has gone somewhere, all at once. Joan wants me to look at the foot of the pipe, in the crypt under Saint Ilse.';
      if (s === 'listen') return 'The Corvo have collared the pipe with the Far Folk\'s warm glass. It drinks heat and can\'t give it back. They\'ve followed it down as far as the green, and the old benches have put out leaves.';
      if (s === 'hilda') return 'The pipe has stopped knocking. There\'s only a sound like wind over the neck of a bottle. The ground under Ambry is hollow.';
      return g.flag('emptyWarn') === 'bells' ? 'The valve has grown open and can only be shut from the bottom. Hilda is ringing the bells to clear the old town.' : 'The valve has grown open and can only be shut from the bottom. Hilda\'s people are knocking on doors in the old town, street by street.';
    },
    objectives: (_g, s) => {
      if (s === 'spring') return [{ text: 'Find Joan at the hot spring, by the baths of Ambry', marker: 'a19_joan' }];
      if (s === 'crypt') return [{ text: 'Go down to the crypt under Saint Ilse', marker: 'a19_tavet' }];
      if (s === 'listen') return [{ text: 'Put your ear to the pipe', marker: 'a19Pipe' }];
      if (s === 'hilda') return [{ text: 'Tell Hilda, outside the Corvo palace', marker: 'a19_hilda' }];
      return [];
    },
    marks: (_g, s): Marks => (s === 'spring' ? { a19_joan: '?' } : s === 'crypt' ? { a19_tavet: '?' } : s === 'hilda' ? { a19_hilda: '?' } : {}),
    walk: {
      cast: ['a19_joan', 'a19_tavet', 'a19_hilda', 'a19_joost'],
      from: { quests: { storyCamp7: 'done', storyBrood: 'done', storyCanePitch: 'done', storyStrike: 'done', storyCorvoOffer: 'done', [WG]: 'spring' }, flags: { stairCarried: 'piet', broodEnd: 'led', hildaAmbry: 'stood', bassaDeal: 'told', strikeEnd: 'day', offerWord: 'lend', corvoFee: 'left' } },
    },
  },
};

/** The benches along the crypt's wall that have come into leaf, and the ivy on the founders. */
const GREEN: [number, number, number][] = [[9.4, -4.2, 1.9], [-9, -4.5, 1.2], [-3.5, 9.6, 2.2], [3.5, 9.4, 2.9], [-3, -9.6, 0.9], [8.6, 5, 1.8]];

export const ACT_EIGHT_D: RegionContent = {
  id: 'actEightD',
  npcs: [
    npc('a19_joan', 'Joan Harrowgate', 'Engineer, Harrowgate & Daughters', JOAN_LOOK, JOAN, OUTLET, (g) => here(g) && !at(g, 'storySisters')),
    npc('a19_tavet', 'Tavet', 'Pilot of the broken hall', TAVET, C(4.4, 4.8), COLLAR, here),
    npc('a19_hilda', 'Hilda Harrowgate', 'Partner, Harrowgate & Daughters', HILDA, PALACE, { x: PALACE.x - 5, z: PALACE.z + 1.5 }, (g) => here(g) && !at(g, 'storyEmptyHill')),
    npc('a19_joost', 'Joost', 'Fitter, Harrowgate & Daughters', FITTER, { x: PALACE.x + 2, z: PALACE.z - 3 }, PALACE, here),
  ],
  dialogue: { a19_joan: joan, a19_tavet: tavet, a19_hilda: hilda, a19_joost: joost },
  quests: QUESTS,
  scenes: [
    {
      id: 'a19Leaves', land: 'serra', at: [CRYPT.x - 8, CRYPT.z], r: 9, when: (g) => st(g) === 'crypt',
      beats: [
        { who: 'comp', say: (g) => compSays(g, { wend: 'That bench is alive. It\'s been dead since before my mother, and it\'s alive, and it doesn\'t know what to do.', wenna: 'There\'s a coffin over there with a twig on it. I don\'t want to look at the coffin.', ottilie: 'It\'s oak. That\'s an oak leaf. On a chair leg. I\'m writing it down, and nobody\'s going to believe me.', tam: 'I\'ve been in a good many cellars. I\'ve never been in one with a spring.', ned: 'Can you eat them?', fdave: 'My mam used to say, never sit on a green chair. I see what she meant now.', daejon: 'That\'s how the cane does. Same green.', disa: 'It\'s almost pretty. That\'s how you know to leave.' }) },
      ],
    },
  ],
  readables: {
    a19Listen: {
      title: 'The pipe, close to',
      body: () => `You find a place between two plates of the glass and put your ear to the iron.

You're listening for the knock. You've got used to it. You've heard it in the baths, in the wood, in the ground under your blanket.

There isn't one.

There's a long low note, like somebody blowing across the neck of a jug. It goes on without a breath. After a while something falls, a small thing, a stone. You count. You get to nine before you hear it land.`,
      effect: (g) => { if (st(g) === 'listen') g.setStage(WG, 'hilda'); },
    },
  },
  things: [
    { land: 'serra', id: 'a19Pipe', x: COLLAR.x, z: COLLAR.z, y: CRYPT.y, label: 'Put your ear to the pipe', radius: 2, read: 'a19Listen', when: (g) => st(g) === 'listen' },
  ],
  pieces: [
    { id: 'a19Collar', kind: 'warmglass', x: CRYPT.x + 0.5, z: CRYPT.z + 0.5, y: CRYPT.y, len: 3, when: here },
    ...GREEN.map(([dx, dz, ry], i) => ({ id: 'a19Leaf' + i, kind: 'leafbench' as const, x: CRYPT.x + dx, z: CRYPT.z + dz, y: CRYPT.y, ry, when: here })),
  ],
};
