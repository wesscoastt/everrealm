import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { QuestSpawn } from '../places_regional';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { TOWNS } from '../../world/morrow';

// STRUCK GLASS, a side story of the Glass Flats (Morrow's thinnest regions first: docs/OWED.md).
//
// Tenwells keeps a lamp on its tower through the night, and the caravans steer home by it across the flats. Last
// week's storm cracked its lens. Lark Wade, the fort's glazier, can cast a new one, but plain sand makes cloudy glass:
// she needs storm glass, the glass lightning makes where it strikes the flats, clear as water.
//
// Flats names are short and dry: Wade, Moran.
//
// Rewritten 2026-12-12 (side quest bar): no glassbacks. The old lens's crack runs out from a struck star: a hammer,
// not the storm.
// Rewritten again 2026-12-18 (the regrade's C: "give Lark a stake and put Hab on stage, so the player finds the hammer
// star's meaning instead of being told it"). The Wades have glazed for the fort three generations, and the yard is
// saying Lark's glass can't stand weather. gfStruck:
//   'glass'  three pieces of storm glass, east of the fort where the storm walked.
//   'lark'   Lark sets the mould and shows you the old lens: a white star in the middle, the crack running out of it.
//            She doesn't know what that is; she knows she'll be blamed for it.
//   'tower'  the watch room at the foot of the lamp tower: the key on its nail, a chipping hammer with a fleck of lens
//            glass in its face, and the watch log (reavers at the north wells in August, unseen till they were in; the
//            lamp asked north, and Cass Moran said no).
//   'hab'    Hab Moran of the watch, Cass's brother, at the tower door. He did it, and says why.
//   'choose' back to Lark: the lamp east and say nothing (Lark's name stays under the storm), north and say nothing,
//            or east and Cass hears what her brother did (gfStruck = 'east' | 'north'; gfStruckHab = 'told').

const Q = 'gfStruck';
const T = TOWNS.tenwells;
const [LX, LZ] = [T.x + 6.5, T.z + 9.5]; // Lark, by the fort's well-house
/** The lamp tower is the fort's tall north-east corner tower; the watch room is at its foot, inside the wall. */
const [WX, WZ] = [T.x + 24.5, T.z - 24.5];
const [HX, HZ] = [T.x + 23.5, T.z - 20.5]; // Hab, by the watch room door
const GLASS: [string, number, number, string][] = [
  ['sgGlass1', T.x + 60.5, T.z + 30.5, 'A root of glass in the sand where the lightning went in, branching like a frozen tree, as long as your arm. You dig it out whole. It is rough outside and clear as water inside.'],
  ['sgGlass2', T.x + 95.5, T.z + 4.5, 'A second strike: a rough tube of glass standing up out of a scorched ring. It breaks off clean at the sand line and rings when you tap it.'],
  ['sgGlass3', T.x + 130.5, T.z + 40.5, 'The biggest of them, three branches thick, half eaten away at one side where something has been gnawing at the melt. It comes up out of the sand with a sigh.'],
];
const found = (g: GameApi) => GLASS.filter(([id]) => g.flag(id)).length;

const larkNodes: Record<string, DNode> = {
  sg1: { speaker: 'narrator', text: 'A young woman with a leather apron and singed eyebrows, holding a curved disc of glass up to the light. There is a crack across it from edge to edge.', next: 'sg2' },
  sg2: { text: 'The tower lamp\'s lens. The storm did it, they say, the night before last. Without it the lamp\'s a candle, and the caravans come home by that lamp.', next: 'sg2b' },
  sg2b: { text: 'My grandmother glazed this fort, and her father. Now the yard says Wade glass can\'t stand weather. Nobody hires a glazier whose glass breaks in the wind.', next: 'sg3' },
  sg3: { text: 'I can cast another, but not from sand. Sand makes it cloudy. I need storm glass: where lightning hits the flats it melts the sand into glass, and that glass is clear.', next: 'sg4' },
  sg4: {
    text: 'The storm came in from the east and walked right past us. There\'ll be strikes out there. Three good pieces would do it. Will you go?',
    options: [
      { text: 'I\'ll find you storm glass.', effect: (g) => g.setStage(Q, 'glass') },
      { text: 'Not now.' },
    ],
  },
  sgWait: { text: (g) => (at(g, Q) === 'glass' ? `East of the fort, where the storm walked. Look for scorched rings in the sand. ${found(g)} of three found.`
    : at(g, Q) === 'tower' ? 'The watch room, at the foot of the lamp tower. Somebody had the key.'
      : 'Hab? He\'s at the tower door most nights. Go on. I\'ll be here.') },
  sgB1: { speaker: 'narrator', text: 'Lark lays the three pieces on her bench and turns them over one by one, holding each up to the window, and doesn\'t say anything for a long time.', next: 'sgB2' },
  sgB2: { text: 'These are good. Better than good. I\'ll have a lens by morning. Look at the old one while I set the mould. Tell me what you see.', next: 'sgB2b' },
  sgB2b: { speaker: 'narrator', text: 'The crack doesn\'t start at the edge. It runs out from a small white star in the middle of the glass, a bruise the size of a fingertip, as if something small and hard met it square.', next: 'sgB2c' },
  sgB2c: {
    text: 'A star. Wind cracks a lens from the rim, where the frame holds it. I\'ve never had one go from the middle. I hung that lens myself.',
    options: [
      { text: 'Something hit it. Who goes up to the lamp?', next: 'sgB2d' },
      { text: 'Hail, maybe. It was a bad storm.', next: 'sgB2e' },
    ],
  },
  sgB2d: { text: 'The watch. The key hangs in the watch room at the foot of the tower. Have a look, if you like. I\'ve the mould to see to.', effect: (g) => g.setStage(Q, 'tower') },
  sgB2e: { text: 'The lamp has a hood. Hail comes down; it doesn\'t come in sideways at that height. Have a look in the watch room, if you like. The key hangs there.', effect: (g) => g.setStage(Q, 'tower') },
  // ('choose': back from Hab)
  sgC1: {
    text: (g) => (g.flag('gfStruckSaw') ? 'You\'ve been to the watch room. You\'ve the look of somebody who found a hammer.' : 'Well?'),
    next: 'sgC2',
  },
  sgC2: { speaker: 'narrator', text: 'You tell her: the hammer with the fleck of glass in its face, the log, Hab at the tower door and the two men of the watch with reaver arrows in them.', next: 'sgC3' },
  sgC3: {
    text: 'So it wasn\'t my glass, and it wasn\'t the storm. It was Cass\'s own brother, with a hammer, because Cass wouldn\'t listen.',
    next: 'sgC4',
  },
  sgC4: {
    text: 'The lens is ready, and it can only face one way. You found all this. You choose.',
    options: [
      { text: 'East, for the caravans. Say nothing about Hab.', moral: { id: 'gfStruck:east', tr: { loyalty: 1 }, npc: { gf_lark: -5, gf_hab: 10 } }, next: 'sgEast' },
      { text: 'East. And Cass hears what her brother did, and why.', moral: { id: 'gfStruck:told', tr: { honesty: 2, courage: 1 }, npc: { gf_lark: 15, cass_moran: 10, gf_hab: -10 } }, effect: (g) => g.setFlag('gfStruckHab', 'told'), next: 'sgTold' },
      { text: 'North. He broke it for a reason. Let the watch see what\'s coming, and say nothing.', moral: { id: 'gfStruck:north', tr: { courage: 1, deception: 1 }, npc: { gf_lark: -5, gf_hab: 15 } }, next: 'sgNorth' },
    ],
  },
  sgEast: {
    text: 'East, and quiet. Then the yard goes on blaming my glass, and I let it. I\'ll know. Here: the offcut. It catches the light like nothing else.',
    options: [{ text: 'Thank you, Lark.', effect: (g) => { g.setFlag(Q, 'east'); g.addMarks(420); g.give('storm_glass', 1); g.setStage(Q, 'done'); } }],
  },
  sgTold: {
    text: 'Then I\'ll tell her with you. She should hear it from the one whose name was on the glass. Here: the offcut. It catches the light like nothing else.',
    options: [{ text: 'Thank you, Lark.', effect: (g) => { g.setFlag(Q, 'east'); g.addMarks(420); g.give('storm_glass', 1); g.setStage(Q, 'done'); } }],
  },
  sgNorth: {
    text: 'North, and quiet, and Hab gets what he broke it for. The yard still blames my glass. Here: the offcut. It catches the light.',
    options: [{ text: 'Thank you, Lark.', effect: (g) => { g.setFlag(Q, 'north'); g.addMarks(420); g.give('storm_glass', 1); g.setStage(Q, 'done'); } }],
  },
  sgAfter: {
    text: (g) => (g.flag(Q) === 'east'
      ? (g.flag('gfStruckHab') === 'told' ? 'The Tuesday train came in by the lamp. Cass took the tower key off her brother in front of the whole yard, and then she put two lanterns on the north wall. Separate fires, the pair of them. But two lanterns.' : 'The Tuesday train came in two hours after dark last week, first time in years. A carter told me Wade glass used to be good. Used to be. I smiled at him.')
      : 'The watch saw a reaver party out past the north wells three nights ago, by the lamp. Hab Moran bought me a drink. I didn\'t drink it.'),
  },
};

const lark: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'sg1' : s === 'lark' ? 'sgB1' : s === 'choose' ? 'sgC1' : s === 'done' ? 'sgAfter' : 'sgWait'; },
  nodes: larkNodes,
};

const hab: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'hab' ? 'h1' : s === 'choose' ? 'hWait' : s === 'done' ? 'hAfter' : 'h0'; },
  nodes: {
    h0: { text: 'Watch. Move along, unless you\'ve seen something north.' },
    h1: { speaker: 'narrator', text: 'A broad man in a sand-coloured coat with the watch\'s red cord at the shoulder, sitting on the step of the watch room with a cold pipe. He sees the hammer in your face before you say anything.', next: 'h2' },
    h2: {
      text: 'You\'ve been in my log.',
      options: [
        { text: 'There\'s glass in your hammer, Hab.', next: 'h3' },
        { text: 'Why the lens?', next: 'h3' },
      ],
    },
    h3: { text: 'August. Reavers came down on the north wells in the dark. We didn\'t see them till they were drinking.', next: 'h3b' },
    h3b: { text: 'Two of the watch took arrows. One walks with a stick now. The other\'s buried by the fourth well.', next: 'h4' },
    h4: { text: 'I asked for the lamp north. Three times, in the log. Cass said the caravans pay for the lamp.', next: 'h4b' },
    h4b: { text: 'She\'s my sister. She\'s not wrong. She\'s just not on the wall at night.', next: 'h5' },
    h5: { text: 'So I went up with the hammer. One tap. A new lens gets hung fresh, and somebody might listen. I didn\'t think about Lark. I should have.', next: 'h6' },
    h6: {
      text: 'Tell who you like. If it\'s Cass, she\'ll have the key off me, and the watch with it. If it\'s nobody, the lamp still has to face somewhere.',
      options: [{ text: 'Lark\'s the one who has to hang it.', effect: (g) => g.setStage(Q, 'choose') }],
    },
    hWait: { text: 'Go and see Lark. It\'s her lamp. It always was.' },
    hAfter: {
      text: (g) => (g.flag('gfStruckHab') === 'told' ? 'Cass took the key. Then she came up the wall that night and stood with me till the lamp was lit, and didn\'t say a word. Two lanterns on the north wall now.'
        : g.flag(Q) === 'north' ? 'We saw them coming, the last time. All of them. Nobody took an arrow.' : 'Lamp\'s east. I watch north in the dark, same as before. I owe Lark a lens, and I haven\'t the money or the face to pay it.'),
    },
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Struck Glass', region: 'glassflats', depth: 'quest',
    notes: (g, s) => {
      if (s === 'glass') return `The lens of Tenwells' tower lamp, which the caravans steer home by, is cracked, and the yard is blaming Lark Wade's glass. She needs three pieces of storm glass from the flats east of the fort to cast a new one. (${found(g)}/3)`;
      if (s === 'lark') return 'Three pieces of storm glass. Lark Wade is waiting at her bench by the well-house.';
      if (s === 'tower') return 'The old lens didn\'t crack from the rim, where wind cracks glass. It cracked out from a white star in the middle. The lamp tower\'s key hangs in the watch room at the tower\'s foot.';
      if (s === 'hab') return 'A chipping hammer in the watch room with a fleck of lens glass in its face, and the watch log asking three times for the lamp to face north. Cass Moran said no. Her brother Hab keeps the watch.';
      if (s === 'choose') return 'Hab Moran broke the lens, so the lamp would be hung fresh and might be turned north. Two of the watch took reaver arrows at the north wells in August. Lark Wade has the new lens ready.';
      return g.flag(Q) === 'east' ? (g.flag('gfStruckHab') === 'told' ? 'Hab Moran of the watch broke the lamp\'s lens to have it turned north. It faces east now, onto the caravan road, and Cass knows what her brother did, and why.' : 'Hab Moran of the watch broke the lamp\'s lens to have it turned north. It faces east now, onto the caravan road. I said nothing, and the yard still blames Lark\'s glass.') : 'Hab Moran of the watch broke the lamp\'s lens to have it turned north, and north it faces. I said nothing.';
    },
    objectives: (g, s) => (s === 'glass'
      ? GLASS.map(([id], i) => ({ text: `Dig out the ${['first', 'second', 'third'][i]} piece of storm glass`, marker: id, done: !!g.flag(id) }))
      : s === 'lark' ? [{ text: 'Take the storm glass to Lark Wade', marker: 'gf_lark' }]
        : s === 'tower' ? [{ text: 'Look in the watch room at the foot of the lamp tower', marker: 'sgWatch' }]
          : s === 'hab' ? [{ text: 'Talk to Hab Moran at the tower door', marker: 'gf_hab' }]
            : s === 'choose' ? [{ text: 'Go back to Lark Wade', marker: 'gf_lark' }] : []),
    advance: (g, s) => (s === 'glass' && found(g) >= 3 ? 'lark' : null),
    marks: (_g, s): Marks => (!s ? { gf_lark: '!' } : s === 'lark' || s === 'choose' ? { gf_lark: '?' } : s === 'hab' ? { gf_hab: '?' } : {}),
    walk: { cast: ['gf_lark', 'gf_hab'] },
  },
};

const spawns: QuestSpawn[] = [];

const NPCS: NpcDef[] = [
  { id: 'gf_lark', name: 'Lark Wade', title: 'Glazier, Tenwells', land: 'morrow',
    look: { frame: 'f', skin: '#a8704a', hair: '#3a2418', hairStyle: 6, eyes: '#4a3a2a', tunic: '#8a6a4a', trim: '#c8b890', trousers: '#4a3e30', boots: '#2a2018', apron: true, gloves: '#6a4a2a', lashes: true, build: 0.95, age: 0.3 },
    schedule: [{ from: 0, to: 24, at: [LX, LZ], face: [LX + 4, LZ - 2], anim: 'idle' }], barks: ['Clear as water, it has to be.', 'Mind the bench, it\'s hot.'] },
  // Cass Moran's brother, of the fort's watch (morrowTowns.ts has Cass)
  { id: 'gf_hab', name: 'Hab Moran', title: 'The watch, Tenwells', land: 'morrow',
    look: { skin: '#a8704a', hair: '#2a1e16', hairStyle: 0, facial: 2, eyes: '#3a2a1e', tunic: '#c8b490', trim: '#a8382c', trousers: '#4a3e30', boots: '#2a2018', build: 1.15, age: 0.5 },
    schedule: [{ from: 0, to: 24, at: [HX, HZ], face: [HX - 4, HZ + 2], anim: 'idle' }], barks: ['Watch north.', 'Nothing yet.'] },
];

const ITEMS: ItemDef[] = [
  { id: 'storm_glass', name: 'Storm glass', kind: 'collectible', rarity: 'rare', stack: false, value: 60, icon: { shape: 'gem', a: '#e8f4f8', b: '#8aa8c8' },
    desc: 'An offcut of the glass lightning made in the sand of the Glass Flats: rough outside, clear as water inside, and full of the light from anywhere you hold it.' },
];

export const STRUCK_GLASS_CONTENT: RegionContent = {
  id: 'struckGlass', quests, items: ITEMS, npcs: NPCS, spawns,
  dialogue: { gf_lark: lark, gf_hab: hab },
  things: [
    ...GLASS.map(([id, x, z, text]) => ({
      land: 'morrow' as const, id, x, z, label: 'Dig out the storm glass', radius: 2.6,
      when: (g: GameApi) => at(g, Q) === 'glass' && !g.flag(id),
      use: (g: GameApi) => { g.setFlag(id, 1); g.toast(text); if (found(g) >= 3) g.setStage(Q, 'lark'); },
    })),
    {
      land: 'morrow' as const, id: 'sgWatch', x: WX, z: WZ, label: 'Look round the watch room', radius: 2.6,
      when: (g: GameApi) => at(g, Q) === 'tower',
      use: (g: GameApi) => {
        g.setFlag('gfStruckSaw', 1);
        g.toast('The tower key hangs on its nail. On the bench under it lies a glazier\'s chipping hammer, and in the steel of its face, caught in a nick, a fleck of glass that throws the light back at you. The watch log is open on the bench. Three times since August, in the same square hand: "Reavers at the north wells, not seen till they were in. Asked for the lamp north." And under each, in another hand: "No. C. M."');
        g.setStage(Q, 'hab');
      },
    },
  ],
};
