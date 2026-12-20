import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { AX, AZ, CRYPT } from '../../world/ambry';

// LANDFALL, the main story's seventh act, in Ambry (docs/STORY_PLAN.md, "Act VII. Landfall, as built"; the city is
// docs/AMBRY.md):
//
//   LVIII  Warm Ground (storyWarmGround): Joan Harrowgate came south after Hilda and found a number she couldn't
//          leave alone. Ambry's springs have run hotter every month since last spring. She has a glass of quicksilver
//          ruled in her own hand and wants three readings: the spring house, the Great Bath, and the crypt under
//          Saint Ilse's dome, shut since the spring for the heat. In the crypt the Corvo's pipe comes through the
//          founders' wall and goes down a shaft broken through the floor, and it knocks, slow, like a heart. Livia
//          Kroes, a warden of Saint Ilse, keeps the founders company down there because nobody else will. Joan
//          reads the three numbers together: pipes don't make heat, they take it. Whatever is under the Hill kept
//          warm for a thousand years, and the Corvo have been selling its warmth to the forges. Everything that
//          sleeps keeps warm. Take the warm away and it wakes.
//
// Next: LIX, The Wardens (storyWardens, content/actSevenD.ts).

const WARM = 'storyWarmGround';
const ACT = 'Landfall';

const wg = (g: GameApi) => at(g, WARM);
const read = (n: 1 | 2 | 3) => (g: GameApi) => !!g.flag('a9R' + n);
const allRead = (g: GameApi) => read(1)(g) && read(2)(g) && read(3)(g);

/** Whoever walks with you, a line each when it matters (the scene skips it with nobody beside you). */
function comp(g: GameApi, lines: Partial<Record<'wenna' | 'ottilie' | 'tam' | 'wat', string>>): string {
  const c = g.compActive() as keyof typeof lines | null;
  return (c && lines[c]) || '';
}

// ================================================================ Where things are

const P = (dx: number, dz: number) => ({ x: AX + dx, z: AZ + dz });
/** By the spring house's outlet, where the hot water comes out under the lion and runs to the pool. */
const JOAN = P(188.5, 41.5); // on the flags between the pool wall (x 187) and the spring house (x 190), north of the channel
const OUTLET = P(188.5, 45.5);
/** The Great Bath's north steps. */
const STEPS = P(171.5, 34.5);
/** In the crypt: by the bars round the shaft, and where the warden sits by the founders. */
const SHAFT = { x: CRYPT.x - 4.5, z: CRYPT.z + 0.5 };
const LIVIA = { x: CRYPT.x - 9.5, z: CRYPT.z + 3.5 };

// ================================================================ The people

/** Joan as she was at the Kirk (data/npcs.ts 'joan'), a coat on for the road and a glass case at her belt. */
const JOAN_LOOK = { skin: '#c89272', hair: '#6a3a22', hairStyle: 0, eyes: '#3a4a3a', tunic: '#6a4a2a', trim: '#e0b860', trousers: '#3a3028', boots: '#2a1e14', hat: 'cap', hatColor: '#c8a040', shoulderPads: '#5a3a24', cape: '#4a3a2a', lashes: true, build: 1.05, age: 0.47 } as Appearance;
const LIVIA_LOOK = { skin: '#d8b49a', hair: '#9a9a96', hairStyle: 6, eyes: '#5a6a5a', tunic: '#2e4a3a', trim: '#e8e2d4', shirt: '#e8e2d4', trousers: '#2a2e2a', boots: '#2a2420', cape: '#1e3a2e', frame: 'f', lashes: true, build: 0.95, age: 0.7 } as Appearance;

const npc = (id: string, name: string, title: string, look: Appearance, p: { x: number; z: number }, face: { x: number; z: number }, when: (g: GameApi) => boolean, y?: number) =>
  ({ land: 'serra' as const, id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z] as [number, number], face: [face.x, face.z] as [number, number], anim: 'idle' as const, ...(y === undefined ? {} : { y }) }], barks: [] as string[], when });

// ================================================================ Talk

const joan: DialogueTree = {
  start: (g) => (wg(g) === 'road' ? 'j1' : wg(g) === 'read' ? (allRead(g) ? 'k1' : 'r1') : wg(g) === 'done' ? 'z1' : 'r1'),
  nodes: {
    j1: { text: 'You. Good. Hold this. No, by the case, not the glass.', next: 'j2' },
    j2: { text: 'Delia wrote you were coming. Hilda hasn\'t written at all. I\'ve been here eleven days.', next: 'j3' },
    j3: {
      text: 'And I found a number I can\'t leave alone.',
      options: [
        { text: 'What number?', next: 'j4' },
        { text: 'Where\'s Hilda?', next: 'j8' },
      ],
    },
    j4: { text: 'This spring ran at blood heat for as long as anyone has kept a book of it. Two hundred years.', next: 'j5' },
    j5: { text: 'Last spring it began to climb. A little every month. It hasn\'t stopped.', next: 'j6' },
    j6: { text: 'One reading is a rumour. Three is a line. Take this glass and get me three.', next: 'j7' },
    j7: {
      text: 'Here, the Great Bath, and the crypt under the cathedral. Nobody will go down there. They say it\'s too hot.',
      options: [{ text: 'I\'ll get your three.', effect: (g) => g.setStage(WARM, 'read') }, { text: 'Where\'s Hilda?', next: 'j8' }],
    },
    j8: { text: 'Somewhere in this city, not answering letters. Someone saw her go into the Corvo palace. Twice.', next: 'j9' },
    j9: { text: 'Hilda never goes anywhere twice unless she means to own it. Readings first. Then Hilda.', next: 'j6' },
    r1: { text: (g) => `${allRead(g) ? 'All three? Give it here.' : 'Three readings. Here, the Great Bath, the crypt.'} Hold the glass still till the silver stops.` },
    k1: { text: 'Here, ninety-one. The Great Bath, eighty-four. The crypt, past the top of the glass.', next: 'k2' },
    k2: { text: 'Pipes don\'t make heat. They move it. The Corvo pipe goes down, so the heat is coming up from down there.', next: 'k3' },
    k3: {
      text: 'And the further down you go, the hotter. So whatever\'s down there is what\'s warm.',
      options: [
        { text: 'The dragon slept under the Hill.', next: 'k4' },
        { text: 'The pipe knocks. Like a heart.', next: 'k6' },
      ],
    },
    k4: { text: 'Three hundred years, they say. Keeping warm, the way anything asleep keeps warm.', next: 'k5' },
    k5: { text: 'Then the Corvo put a pipe down and sold her warmth to every forge in the Hill Country.', next: 'k7' },
    k6: { text: 'I timed it in the spring house. Once every eleven breaths. It was once every fourteen in the spring, Sander says.', next: 'k5' },
    k7: { text: 'Everything that sleeps keeps warm. Take the warm away, and it wakes.', next: 'k8' },
    k8: {
      text: 'They didn\'t find her. They woke her. And they called in every loan on the coast to pay for the pipe.',
      options: [
        { text: 'Will it stop if they shut the pipe?', next: 'k9' },
        { text: 'Who do we tell?', next: 'k10' },
      ],
    },
    k9: { text: 'A cold kettle doesn\'t go back to sleep because you put it back on the fire. I don\'t know. Nobody does.', next: 'k10' },
    k10: { text: 'Not the Corvo. The warden you met. The cathedral was here before the bank, and its people want her gone.', next: 'k11' },
    k11: { text: 'Go and tell her what the glass says. I\'m going to find out what my sister has been buying.', effect: (g) => g.setStage(WARM, 'done') },
    z1: { text: 'I\'m writing it up for Delia. Three readings and a line through them. She\'ll know what it means. She always does.' },
  },
};

const livia: DialogueTree = {
  start: (g) => (wg(g) === 'done' ? 'z1' : 'l1'),
  nodes: {
    l1: { text: 'Mind the bars. The last man who leaned on them is still getting the skin back on his hands.', next: 'l2' },
    l2: {
      text: 'Livia Kroes. A warden of Saint Ilse. We keep the Top, and the founders. Someone has to sit with them.',
      options: [
        { text: 'Who put the pipe in?', next: 'l3' },
        { text: 'You sit down here in this heat?', next: 'l5' },
        { text: 'Goodbye.' },
      ],
    },
    l3: { text: 'The Corvo, the summer before last. The chapter let them. The Corvo pay for the dome.', next: 'l4' },
    l4: { text: 'They took up Saint Ilse\'s own floor to do it. Under the altar. The bishop signed. I didn\'t.', next: 'l2' },
    l5: { text: 'She comes and lies on the dome at night. Right over us. You can hear her breathe through the stone.', next: 'l6' },
    l6: { text: 'The wardens have an answer for that. When you\'ve done your reading, come and ask me what it is.', next: 'l2' },
    z1: { text: 'The engineer\'s glass agrees with my hands. Come to the Top at dusk. The wardens have work, and we need arms.' },
  },
};

// ================================================================ The quest

const QUESTS: Record<string, QuestDef> = {
  [WARM]: {
    id: WARM, name: 'Warm Ground', story: { chapter: 58, title: 'Warm Ground', act: ACT }, next: ['storyWardens', 'square'],
    notes: (g, s) => {
      if (s === 'road') return 'Joan Harrowgate has written from Ambry: she is at the spring house at the baths, and she has found a number she can\'t leave alone.';
      if (s === 'read') return `Ambry's springs have run hotter every month since last spring. Joan wants three readings with her glass: the spring house, the Great Bath, and the crypt under Saint Ilse's dome.${allRead(g) ? ' I have all three.' : ''}`;
      return 'The Corvo\'s pipe goes down under the Hill, and the heat comes up it. Whatever slept down there kept warm for three hundred years, and the Corvo sold its warmth to the forges. Joan says: everything that sleeps keeps warm; take the warm away, and it wakes.';
    },
    objectives: (g, s) => {
      if (s === 'road') return [{ text: 'Find Joan Harrowgate at the spring house in Ambry\'s baths', marker: 'a9_joan' }];
      if (s === 'read') return [
        { text: 'Take a reading at the spring house', marker: 'a9Spring', done: read(1)(g) },
        { text: 'Take a reading at the Great Bath', marker: 'a9Bath', done: read(2)(g) },
        { text: 'Take a reading in the crypt under Saint Ilse', marker: 'a9Crypt', done: read(3)(g) },
        ...(allRead(g) ? [{ text: 'Bring the readings to Joan', marker: 'a9_joan' }] : []),
      ];
      return [];
    },
    marks: (g, s): Marks => (s === 'road' || (s === 'read' && allRead(g)) ? { a9_joan: '?' } : {}),
    advance: () => null,
    walk: {
      cast: ['a9_joan', 'a9_livia'],
      auto: {},
      from: { quests: { storyCamp6: 'done', storyStair: 'done', storyLight: 'done', storyLanding: 'done', storyCrossingRoll: 'done', storyLetterCredit: 'done', [WARM]: 'road' }, flags: { stairCarried: 'piet' } },
    },
  },
};

// ================================================================ The readings

const reading = (n: 1 | 2 | 3, body: string) => ({ body, effect: (g: GameApi) => { if (wg(g) === 'read') g.setFlag('a9R' + n, 1); } });

export const ACT_SEVEN_C: RegionContent = {
  id: 'actSevenC',
  npcs: [
    npc('a9_joan', 'Joan Harrowgate', 'Engineer, Harrowgate & Daughters', JOAN_LOOK, JOAN, OUTLET, (g) => !!wg(g)),
    npc('a9_livia', 'Livia Kroes', 'Warden of Saint Ilse', LIVIA_LOOK, LIVIA, SHAFT, (g) => !!wg(g), CRYPT.y),
  ],
  dialogue: { a9_joan: joan, a9_livia: livia },
  quests: QUESTS,
  scenes: [
    {
      // Down the crypt stair: the heat, the knock
      id: 'a9Crypt', land: 'serra', at: [CRYPT.x - 8, CRYPT.z], r: 9, when: (g) => wg(g) === 'read' && !read(3)(g),
      beats: [
        { who: 'a9_livia', face: 'you', anim: 'talk', say: 'Shut the door behind you. No. There isn\'t one. Never mind.' },
        { who: 'comp', say: (g) => comp(g, { wenna: 'It\'s like breathing soup. How does anyone stand it?', ottilie: 'The floor\'s wet. It\'s sweating. Stone doesn\'t sweat.', tam: 'I\'ve been in bakehouses cooler than this.', wat: 'Feel that? Through your boots. Something knocked.' }) },
        { who: 'a9_livia', face: [SHAFT.x + 4, SHAFT.z], anim: 'idle', say: 'Wait for it. There. Every few breaths. It\'s been getting quicker all year.', wait: 3 },
        { who: 'a9_livia', face: 'you', anim: 'talk', say: 'Take your reading at the bars. Don\'t touch them.' },
      ],
    },
  ],
  readables: {
    a9Spring: {
      title: 'A reading: the spring house',
      ...reading(1, `You hold Joan's glass in the water where it comes out under the lion's head. It's hot enough that you want your hand back. The silver climbs steadily and stops at the ninety-first line Joan has scratched on the glass.

Somewhere under the floor of the spring house, something knocks: one dull thump, and the water from the lion's mouth jumps. A long while later, another.`),
    },
    a9Bath: {
      title: 'A reading: the Great Bath',
      ...reading(2, `You go down the north steps till the water is at your knees and hold the glass under. People on the wall watch you do it. A woman tells you it's too hot before noon, as if you might not have noticed.

The silver stops at the eighty-fourth line. Cooler than the spring house, the length of the channel cooler. Still a good deal hotter than blood.`),
    },
    a9Crypt: {
      title: 'A reading: the crypt of Saint Ilse',
      ...reading(3, `You kneel at the bars round the shaft and hold the glass out over the dark. The heat comes up off it like the open door of an oven. The pipe goes down past you, beaded with water, and you can hear water moving in it.

The silver climbs past the last line Joan ruled, into the bulb at the top, and stays there. You take the glass back before it breaks.`),
    },
  },
  things: [
    { land: 'serra', id: 'a9Spring', x: OUTLET.x, z: OUTLET.z, label: 'Take a reading', radius: 1.8, read: 'a9Spring', when: (g) => wg(g) === 'read' && !read(1)(g) },
    { land: 'serra', id: 'a9Bath', x: STEPS.x, z: STEPS.z, label: 'Take a reading', radius: 1.8, read: 'a9Bath', when: (g) => wg(g) === 'read' && !read(2)(g) },
    { land: 'serra', id: 'a9Crypt', x: SHAFT.x, z: SHAFT.z, y: CRYPT.y, label: 'Take a reading', radius: 1.8, read: 'a9Crypt', when: (g) => wg(g) === 'read' && !read(3)(g) },
  ],
};
