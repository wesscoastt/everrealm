import { COURSES } from '../dome';
import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { compSays, at, killed, type Marks } from './kit';
import type { RegionContent, SetPiece } from './types';
import { AX, AZ, CRYPT } from '../../world/ambry';

// LANDFALL, the main story's seventh act, in Ambry (docs/STORY_PLAN.md, "Act VII. Landfall, as built"):
//
//   LIX  The Wardens (storyWardens): the Old Mother comes down in the afternoon and lies across Saint Ilse's dome like a
//        cat on a warm stone. The wardens of Saint Ilse were raised, the year the cathedral was begun, to keep "the
//        sleeper", and their book says what to do when she stirs: chain her to the Hill, and she sleeps. There are four
//        rings let into the rock of the Top at the drum's corners, older than the cathedral. Livia Kroes and three
//        wardens carry the founders' irons up out of the bell tower; you make the chains fast while the brood come down
//        at the wardens. The last chain goes tight. She lifts her head once and pulls, and the whole Top shakes, and the
//        chains hold. She lays her head down and goes still. It works. (It's the wrong turn: the Sallows will say why,
//        in What the Wood Remembers. Livia mentions in passing that the Corvo paid to have the rings reset, the summer
//        they put the pipe in, and down in the crypt the pipe knocks faster once she's chained.)
//
// Next: LX, The Sallow Wood (storySallowWood, content/actSevenE.ts).

const WARDENS = 'storyWardens';
const ACT = 'Landfall';

const wd = (g: GameApi) => at(g, WARDENS);
const fast = (k: number) => (g: GameApi) => !!g.flag('a10C' + k);
const allFast = (g: GameApi) => [1, 2, 3, 4].every((k) => fast(k)(g));

// ================================================================ Where things are

/** The cathedral floor and the drum (world/sites.ts buildAmbryTop): its middle, its walls' top, the dome's. */
const C = CRYPT.y + 12, DZ = CRYPT.z, DRUM_TOP = C + 30, CROWN = DRUM_TOP + COURSES;
/** The drum's middle, and the terrace floor round it. */
export const TOP = { x: AX, z: DZ, y: C };
/** On the terrace where the nave's west wall meets the drum: the one place on the Top you can see the whole dome from
 *  (the façade hides it from the square). Round the nave from the square, along its west side. */
export const SQUARE = { x: AX - 21.5, z: AZ + 56.5 };
/** A point on the octagon's diagonal `d` out from the drum's middle, toward corner (sx, sz). */
const diag = (sx: number, sz: number, d: number, y: number) => ({ x: AX + (sx * d) / Math.SQRT2, z: DZ + (sz * d) / Math.SQRT2, y });
/** The four rings, at the drum's diagonal corners, out on the terrace: north-west, north-east, south-east, south-west. */
const CORNERS: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
const RING = CORNERS.map(([sx, sz]) => diag(sx, sz, 26.9, C));
/** Where you stand to make a chain fast: a step out from its ring. */
export const STAND = CORNERS.map(([sx, sz]) => diag(sx, sz, 29.5, C));
/** The Old Mother lying on the dome's crown, on the lantern ring, her head to the north over the nave. */
export const MOTHER = { x: AX + 0.5, z: DZ + 0.5, y: CROWN + 2 };
/** How high her back stands over the ring she lies on (SetPieces 'mother' settles her belly on it). */
const BACK = 6.4;

// ================================================================ The people

export const LIVIA_LOOK = { skin: '#d8b49a', hair: '#9a9a96', hairStyle: 6, eyes: '#5a6a5a', tunic: '#2e4a3a', trim: '#e8e2d4', shirt: '#e8e2d4', trousers: '#2a2e2a', boots: '#2a2420', cape: '#1e3a2e', frame: 'f', lashes: true, build: 0.95, age: 0.7 } as Appearance;
export const HUGO = { skin: '#c89070', hair: '#3a2a1e', hairStyle: 3, facial: 2, eyes: '#3a3020', tunic: '#2e4a3a', trim: '#e8e2d4', trousers: '#2a2e2a', boots: '#2a2420', cape: '#1e3a2e', build: 1.22, age: 0.45 } as Appearance;
export const MAREN = { skin: '#e0c0a8', hair: '#c8a060', hairStyle: 5, eyes: '#4a5a6a', tunic: '#2e4a3a', trim: '#e8e2d4', trousers: '#2a2e2a', boots: '#2a2420', cape: '#1e3a2e', frame: 'f', lashes: true, build: 0.92, age: 0.25 } as Appearance;
export const PIETER = { skin: '#d8a882', hair: '#e8e6e0', hairStyle: 1, facial: 1, eyes: '#4a4a4a', tunic: '#2e4a3a', trim: '#e8e2d4', trousers: '#2a2e2a', boots: '#2a2420', cape: '#1e3a2e', build: 0.88, age: 0.9 } as Appearance;

type Pt = { x: number; z: number; y?: number };
const npc = (id: string, name: string, title: string, look: Appearance, p: Pt, face: Pt, when: (g: GameApi) => boolean, anim: 'idle' | 'talk' = 'idle') =>
  ({ land: 'serra' as const, id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z] as [number, number], face: [face.x, face.z] as [number, number], anim, ...(p.y === undefined ? {} : { y: p.y }) }], barks: [] as string[], when });

/** At their rings from the chains on, till you come back about the pins (actSevenG.ts); the square's for the asking. */
const atRings = (g: GameApi) => (wd(g) === 'chains' || wd(g) === 'tight' || wd(g) === 'done') && !at(g, 'storyHildaAmbry');

// ================================================================ Talk

const livia: DialogueTree = {
  start: (g) => (wd(g) === 'square' ? 'l1' : wd(g) === 'tight' ? 'c2' : wd(g) === 'done' ? 'z1' : 'c1'),
  nodes: {
    l1: { text: 'There she is. She came down an hour before you did and hasn\'t moved since. The dome\'s warm under her.', next: 'l2' },
    l2: { text: 'The wardens were raised the year this cathedral was begun. To keep the sleeper. Most of us thought that was a figure of speech.', next: 'l3' },
    l3: {
      text: 'Our book says what to do if she ever stirs. Chain her to the Hill, and she sleeps.',
      options: [
        { text: 'Chain her? With what?', next: 'l4' },
        { text: 'Tell me what Joan\'s glass said first.', next: 'l7' },
        { text: 'Does your book say why that works?', next: 'l9' },
      ],
    },
    l4: { text: 'The founders\' irons. They\'ve hung in the bell tower for a hundred and forty years. We\'ve brought them down.', next: 'l5' },
    l5: { text: 'Four rings at the drum\'s corners, let into the rock. Older than the cathedral. The founders built round them.', next: 'l6' },
    l6: {
      text: 'Hugo, Maren and old Pieter have a ring each. I have the fourth. We need someone to make each chain fast.',
      options: [
        { text: 'I\'ll make them fast.', effect: (g) => g.setStage(WARDENS, 'chains') },
        { text: 'The Corvo paid for these rings, didn\'t they?', next: 'l8' },
      ],
    },
    l7: { text: 'I know what it said. It said what my hands have said all year. The Hill is cooking. This is what we can do about it.', next: 'l3' },
    l8: { text: 'They had them reset, the summer they put the pipe in. The old lead had gone. Why?', next: 'l6' },
    l9: { text: 'It says she sleeps. It doesn\'t say why. The founders weren\'t much for why.', next: 'l3' },
    c1: { text: (g) => `${[1, 2, 3, 4].filter((k) => fast(k)(g)).length} of four fast. Keep the brood off Hugo. He can't hold a chain and a sword at once.` },
    c2: { text: 'All four. Then take hold. All of you, take hold!' },
    z1: { text: 'I\'ll sit up here with her tonight. Somebody should. The founders would have.' },
  },
};

const warden = (lines: { hello: string; after: string }): DialogueTree => ({
  start: (g) => (wd(g) === 'done' ? 'z' : 'h'),
  nodes: { h: { text: lines.hello }, z: { text: lines.after } },
});

// ================================================================ The quest

const QUESTS: Record<string, QuestDef> = {
  [WARDENS]: {
    id: WARDENS, name: 'The Wardens', story: { chapter: 59, title: 'The Wardens', act: ACT }, next: ['storySallowWood', 'gate'],
    notes: (g, s) => {
      if (s === 'square') return 'Livia Kroes, a warden of Saint Ilse, asked me up to the Top at dusk: the terrace behind the cathedral, where the nave meets the drum. The wardens have work, and need arms.';
      if (s === 'chains') return `The Old Mother is lying across Saint Ilse's dome. The wardens' book says to chain her to the Hill, and she will sleep. Four rings at the drum's corners; a warden at each. (${[1, 2, 3, 4].filter((k) => fast(k)(g)).length} of four made fast.)`;
      if (s === 'tight') return 'All four chains are fast. The wardens are taking hold.';
      return 'The chains held. The Old Mother lifted her head once and pulled, and the Top shook, and then she laid her head down and went still. The wardens say she sleeps. Down in the crypt the pipe is knocking faster.';
    },
    objectives: (g, s) => {
      if (s === 'square') return [{ text: 'Meet Livia Kroes behind Saint Ilse, where the nave meets the drum', marker: 'a10_livia' }];
      if (s === 'chains') return [
        ...[1, 2, 3, 4].map((k) => ({ text: `Make the ${['north-west', 'north-east', 'south-east', 'south-west'][k - 1]} chain fast`, marker: 'a10Ring' + k, done: fast(k)(g) })),
        { text: `Keep the brood off the wardens (${Math.min(3, killed(g, 'a10Brood'))}/3)`, done: killed(g, 'a10Brood') >= 3 },
      ];
      if (s === 'tight') return [{ text: 'Take hold of the chains with the wardens', marker: 'a10_livia_ring' }];
      return [];
    },
    marks: (g, s): Marks => (s === 'square' ? { a10_livia: '!' } : s === 'tight' ? { a10_livia_ring: '!' } : {}),
    advance: (g, s) => (s === 'chains' && allFast(g) && killed(g, 'a10Brood') >= 3 ? 'tight' : null),
    walk: {
      cast: ['a10_livia', 'a10_livia_ring', 'a10_hugo', 'a10_maren', 'a10_pieter'],
      auto: { chains: 'tight', tight: 'done' },
      from: { quests: { storyCamp6: 'done', storyStair: 'done', storyLight: 'done', storyLanding: 'done', storyCrossingRoll: 'done', storyLetterCredit: 'done', storyWarmGround: 'done', [WARDENS]: 'square' }, flags: { stairCarried: 'piet' } },
    },
  },
};

// ================================================================ The chains

/** One length of chain, from A to B: the set piece climbs `rise` over `len`. */
const length = (id: string, A: { x: number; z: number; y: number }, B: { x: number; z: number; y: number }, when: (g: GameApi) => boolean): SetPiece =>
  ({ id, kind: 'chain', x: A.x, z: A.z, y: A.y, ry: Math.atan2(B.x - A.x, B.z - A.z), len: Math.hypot(B.x - A.x, B.z - A.z), rise: B.y - A.y, small: !id.endsWith('_0'), when });
/** Each chain in five lengths: up the drum's wall, along the dome's rib, over her flank and onto her spine, the north
 *  pair across her shoulders and the south pair across her hips (she lies head to the north, her middle a little south
 *  of the drum's). */
const chain = (k: number): SetPiece[] => {
  const [sx, sz] = CORNERS[k - 1], when = (g: GameApi) => (fast(k)(g) || wd(g) === 'tight' || wd(g) === 'done') && !g.flag('a13P' + k);
  const over = DZ + (sz < 0 ? -3 : 9);
  const pts = [RING[k - 1], diag(sx, sz, 24.6, DRUM_TOP + 0.6), diag(sx, sz, 22.6, DRUM_TOP + COURSES * 0.5), diag(sx, sz, 16.6, DRUM_TOP + COURSES * 0.875),
    { x: AX + 0.5 + sx * 6.2, z: over, y: MOTHER.y + BACK - 2 }, { x: AX + 0.5 + sx * 0.6, z: over, y: MOTHER.y + BACK + 0.4 }];
  return pts.slice(0, -1).map((A, i) => length(`a10Chain${k}_${i}`, A, pts[i + 1], when));
};

export const ACT_SEVEN_D: RegionContent = {
  id: 'actSevenD',
  npcs: [
    npc('a10_livia', 'Livia Kroes', 'Warden of Saint Ilse', LIVIA_LOOK, SQUARE, { x: AX, z: DZ }, (g) => wd(g) === 'square'),
    npc('a10_livia_ring', 'Livia Kroes', 'Warden of Saint Ilse', LIVIA_LOOK, { ...STAND[3], y: C }, RING[3], atRings),
    npc('a10_hugo', 'Hugo Brandt', 'Warden of Saint Ilse', HUGO, { ...STAND[0], y: C }, RING[0], atRings),
    npc('a10_maren', 'Maren Doss', 'Warden of Saint Ilse', MAREN, { ...STAND[1], y: C }, RING[1], atRings),
    npc('a10_pieter', 'Pieter Lam', 'Warden of Saint Ilse', PIETER, { ...STAND[2], y: C }, RING[2], atRings),
  ],
  dialogue: {
    a10_livia: livia,
    a10_livia_ring: livia,
    a10_hugo: warden({ hello: 'Iron\'s heavy. Heavier than it looks from the bell tower. Make it fast, I\'ll hold.', after: 'My hands still haven\'t stopped shaking. Don\'t tell Livia.' }),
    a10_maren: warden({ hello: 'I\'m the youngest warden in forty years. I joined for the singing. Make it fast, please.', after: 'She was warm. When the chain went over her, I touched her side. She was warm as bread.' }),
    a10_pieter: warden({ hello: 'My grandmother sat with the founders. Her grandmother before her. None of them ever saw her. Fast, now.', after: 'Seventy-one years I\'ve kept the Top. I thought it would feel like more than this.' }),
  },
  quests: QUESTS,
  scenes: [
    {
      // Coming up onto the square: her, on the dome
      id: 'a10Square', land: 'serra', at: [SQUARE.x, SQUARE.z], r: 16, when: (g) => wd(g) === 'square',
      beats: [
        { who: 'comp', say: (g) => compSays(g, { wenna: 'Oh. Oh, she\'s just lying there. On the church.', ottilie: 'Look at her sides. She\'s breathing. You can see it from here.', tam: 'Nobody\'s running. Why is nobody running?', daejon: 'Easy. Easy. Don\'t look her in the eye.' }) },
        { who: 'a10_livia', face: [AX, DZ], anim: 'idle', say: 'Like a cat on a warm stone. She\'s done it every few nights since the spring.', wait: 3 },
        { who: 'a10_livia', face: 'you', anim: 'talk', say: 'Come here. I\'ll tell you what the wardens mean to do.' },
      ],
    },
    {
      // The last chain goes tight
      id: 'a10Tight', land: 'serra', at: [AX + 0.5, DZ + 0.5], r: 46, when: (g) => wd(g) === 'tight',
      beats: [
        { who: 'a10_livia_ring', face: [AX, DZ], anim: 'talk', say: 'Take hold! All of you, now!', effect: (g) => g.quake(0.5) },
        { who: 'a10_hugo', face: [AX, DZ], anim: 'idle', say: 'She\'s moving. Livia, she\'s moving!', effect: (g) => g.quake(1) },
        { who: 'a10_pieter', face: [AX, DZ], anim: 'idle', say: 'Hold. Hold. Saint Ilse, hold.', wait: 3, effect: (g) => g.quake(1) },
        { who: 'comp', say: (g) => compSays(g, { wenna: 'The whole hill\'s shaking. Hold on to something!', ottilie: 'The chains are singing. Can you hear them?', tam: 'If those rings go, we go with them.', daejon: 'Don\'t let go. Whatever happens, don\'t let go.' }) },
        { who: 'a10_maren', face: [AX, DZ], anim: 'idle', say: 'She\'s putting her head down. Look. She\'s putting her head down.', wait: 4 },
        { who: 'a10_livia_ring', face: [AX, DZ], anim: 'idle', say: 'Three hundred years asleep. One year awake. And now asleep again.', wait: 3 },
        { who: 'a10_livia_ring', face: 'you', anim: 'talk', say: 'It worked. It actually worked. Go and get some sleep. We\'ll keep the Top tonight.' },
        { who: 'comp', say: (g) => compSays(g, { wenna: 'Listen. Under your feet. That knocking. It\'s quicker.', ottilie: 'Why does it feel worse now than it did a minute ago?', tam: 'Nobody ever got rich chaining something down and walking away. Somebody\'s getting rich.', daejon: 'I\'ve seen a dog chained up like that. It didn\'t sleep. It waited.' }), effect: (g) => g.setStage(WARDENS, 'done') },
      ],
    },
  ],
  things: [1, 2, 3, 4].map((k) => ({
    land: 'serra' as const, id: 'a10Ring' + k, x: STAND[k - 1].x, z: STAND[k - 1].z, y: C, label: 'Make the chain fast', radius: 2.2,
    when: (g: GameApi) => wd(g) === 'chains' && !fast(k)(g),
    use: (g: GameApi) => {
      g.setFlag('a10C' + k, 1); g.quake(0.3);
      g.toast(k === 4 || allFast(g) ? 'The last pin goes through the ring and you hammer it home. Above you the chain lifts off the dome and goes tight across her back.' : 'You run the pin through the ring and drive it home with the warden\'s mallet. The chain goes up the drum, over the dome, onto her back.');
    },
  })),
  spawns: [
    // The brood come down off the dome at the wardens
    { land: 'serra', tag: 'a10Brood', type: 'brood', at: [[STAND[0].x - 4, STAND[0].z - 6], [STAND[1].x + 5, STAND[1].z - 4], [STAND[2].x + 4, STAND[2].z + 4]], y: C, when: (g) => wd(g) === 'chains' },
  ],
  pieces: [
    { id: 'a10Mother', kind: 'mother', x: MOTHER.x, z: MOTHER.z, y: MOTHER.y, ry: Math.PI, when: (g) => !!wd(g) && !g.flag('a13Gone') },
    ...[1, 2, 3, 4].flatMap(chain),
  ],
};
