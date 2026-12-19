import type { DialogueTree, GameApi } from '../../game/api';
import { at, killed, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { QuestSpawn, WorldThing } from '../places_regional';
import { COLD_SHED, MORROW_OX } from '../../world/morrow';

// The Greywaste moor between Cold Harbour and Hollow Fell (docs/LORE.md "Cold Harbour, Hollow Fell and Northgate";
// after Lie Still, greywaste.ts tdHeld).
//
// gwRing, THE RING OF BLACK (Ellen Dacre, at Cold Harbour): a cart of black tipped coming down off the fell in the
// spring, the night before the diggers stopped, and spilled across the Dacres' sheep pasture. Jos Dacre raked it into
// a ring round the flock, and the Held won't cross it. It was one cart. The ring has a gap on the north side, and Jos
// sits in the gap every night with a crook. Ellen wants a sack from the heaps at Cold Harbour, the black Wat Aske is
// carrying back up to the barrows a cart at a time. Take it up, hold the gap with Jos while it's raked in, then: close
// the ring and leave them their sheep, talk them down to the Kittiwake and the black back to Wat, or tell Wat and let
// him bring a cart up and do it properly, and take back whatever's over. gwRing = 'ring' | 'south' | 'wat'.
//
// Rewritten 2026-12-12 (side quest bar): no kill-three. You hold the gap with Jos at dusk and the Held stand and
// look and go (a thing, gwGap). The turn: the cart didn't tip. It was Pryce's cart ("A.P."), running black down in the
// dark the night before the diggers stopped, to sell. Jos put his crook through the spokes. The three choices now
// weigh that: the black was stolen twice, and Wat is carrying it back up the fell not knowing Pryce sold any.

const RING = 'gwRing';
const ELLEN = { x: COLD_SHED.x + COLD_SHED.w + 2.5, y: 18, z: COLD_SHED.z - 2.5 };
const HEAP = { x: COLD_SHED.x - 2.5, y: 18, z: COLD_SHED.z + 3.5 };
const JOS = { x: 2100.5 + MORROW_OX, y: 30, z: -1135.5 };
const GAP = { x: 2100.5 + MORROW_OX, y: 30, z: -1145.5 };
const HELD: [number, number][] = [[2096 + MORROW_OX, -1154], [2104 + MORROW_OX, -1156], [2100 + MORROW_OX, -1160]];
const heldDown = (g: GameApi) => !!g.flag('gwRingHeld') || killed(g, 'gwRingHeld') >= HELD.length;

const ellen: DialogueTree = {
  start: (g) => (g.flag('gwMetEllen') ? 'hello' : 'e0'),
  nodes: {
    e0: { speaker: 'narrator', text: 'A broad, weathered woman in a man\'s coat with a lamb under one arm, standing under the awning by the diggers\' shed and watching the track down off the moor, not the sea.', effect: (g) => g.setFlag('gwMetEllen', 1), next: 'hello' },
    hello: {
      text: (g) => (at(g, RING) === 'heap' ? 'A sack off the heaps by the shed. Wat won\'t miss one. He will, but he\'ll not say.' : at(g, RING) === 'up' ? 'Up the track, a mile, where the sheep are. You\'ll see Jos. He\'ll be in the gap.' : 'Ellen Dacre. Dacre\'s pasture, up the track.'),
      options: [
        { text: 'You\'re watching the moor, not the boats.', cond: (g) => !at(g, RING) && at(g, 'tdHeld') === 'done', next: 'e1' },
        { text: 'How\'s the ring?', cond: (g) => at(g, RING) === 'done', next: 'after' },
        { text: 'Good day.' },
      ],
    },
    e1: { text: 'A cart tipped coming down off the fell in the spring, the night before the diggers gave up. Spilled the black right across our pasture. Jos raked it into a ring round the flock, and when they came down off the fell, the dead, they walked right up to it and stopped. They won\'t cross it.', next: 'e2' },
    e2: { text: 'It was one cart. It doesn\'t go all the way round. There\'s a gap on the north side, the width of a door, and Jos sits in it every night with his crook. Every night. He\'s sixty.', next: 'e3' },
    e3: {
      text: 'There\'s heaps of it here by the shed that nobody shipped. Wat\'s carrying it back up to the barrows a cart at a time. One sack would close the gap. One sack.',
      options: [{ text: 'I\'ll take a sack up to Jos.', effect: (g) => g.setStage(RING, 'heap') }, { text: 'Not now.' }],
    },
    after: {
      text: (g) => (g.flag(RING) === 'wat'
          ? 'Wat raked a ring you could set a wheel on. Jos told him about Pryce\'s cart, and Wat sat on the bucket a long while. He took a cheese.'
          : 'The ring\'s closed. Jos sleeps in the house now. I can hear the dead on the moor some nights, walking round and round it, looking for the door.'),
    },
  },
};

const jos: DialogueTree = {
  start: (g) => (at(g, RING) === 'up' ? (heldDown(g) ? 'j4' : 'j1') : 'hello'),
  nodes: {
    hello: {
      text: (g) => (g.flag(RING) === 'ring' ? 'Closed. Look at it. Not a gap in it.' : 'Sheep don\'t mind the dark. I mind it for them.'),
      options: [{ text: 'Good day.' }],
    },
    j1: { speaker: 'narrator', text: 'A lean old man in a sheepskin, sitting on an upturned bucket in a gap in a long ring of black dust, with a shepherd\'s crook across his knees and three hundred sheep packed together behind him. He looks at your sack and closes his eyes for a moment.', next: 'j2' },
    j2: {
      text: 'Ellen sent you. Course she did. Rake it in while I hold the gap. They come at dusk, three or four. They stand in the gap and look at me. Tonight they\'ll look at you as well.',
      options: [{ text: 'Then let them look.', effect: (g) => g.setFlag('gwHold', 1) }],
    },
    j4: { text: 'Gone back up the moor. That\'s the first night they\'ve gone back without me having to get up off the bucket.', next: 'j4b' },
    j4b: { text: 'You looked at the cart. I saw you. You saw the spokes. That cart didn\'t tip. I put my crook through the wheel.', next: 'j4c' },
    j4c: { text: 'It came down with no lamp, the night before the diggers stopped. Pryce\'s cart, Pryce\'s man. Black, going to Callis to be sold.', next: 'j4d' },
    j4d: { text: 'The man ran. I kept the black. Stolen off thieves, Ellen says. Wat doesn\'t know Pryce sold any. Now. You\'ve a sack, and there\'s a gap.', next: 'j5' },
    j5: {
      text: 'Ellen wants it closed. Ellen\'s right, mostly. Mostly.',
      options: [
        { text: 'Close the ring. Keep your sheep.', moral: { id: 'gwRing:ring', tr: { compassion: 2 }, npc: { gw_jos: 20, gw_ellen: 20, wat_aske: -5 } }, effect: (g) => { g.take('gw_sack', 1); g.setFlag(RING, 'ring'); g.addMarks(90); g.setStage(RING, 'done'); }, next: 'jR' },
        { text: 'Come down with Ellen and take the Kittiwake south. The black goes back to Wat\'s barrows.', moral: { id: 'gwRing:south', tr: { honesty: 1, loyalty: 1, courage: 1 }, npc: { gw_jos: -5, gw_ellen: 10, wat_aske: 15 } }, effect: (g) => { g.take('gw_sack', 1); g.setFlag(RING, 'south'); g.addMarks(90); g.setStage(RING, 'done'); }, next: 'jS' },
        { text: 'It\'s Wat\'s black. Let him bring a cart up and do it properly, and take back what\'s over.', moral: { id: 'gwRing:wat', tr: { honesty: 2, loyalty: 1 }, npc: { gw_jos: 10, gw_ellen: 10, wat_aske: 20 } }, effect: (g) => { g.take('gw_sack', 1); g.setFlag(RING, 'wat'); g.addMarks(90); g.setStage(RING, 'done'); }, next: 'jW' },
      ],
    },
    jR: { speaker: 'narrator', text: 'Jos rakes the black into the gap himself, slowly, the way a man smooths a bed, then stands back and looks at the ring for a long time. Then he picks up the bucket and walks back to the house without a word, and you hear the door bar go across. Ellen will want paying you. She\'ll want it to come from her.' },
    jS: { text: 'Leave the flock. Well. I\'ve thought it. Every night on that bucket I\'ve thought it. The Brethren\'ll buy the sheep, at their price. Tell Ellen yes. Tell her before I change my mind.' },
    jW: { text: 'Wat. He\'s been carrying it back up all spring. I\'ll tell him myself, and about Pryce\'s cart. He ought to know what he\'s carrying.' },
  },
};

const quests: Record<string, QuestDef> = {
  [RING]: {
    id: RING, name: 'The Ring of Black', region: 'greywaste', depth: 'quest',
    notes: (g, s) => {
      if (s === 'heap') return 'Jos Dacre keeps his flock on the moor above Cold Harbour inside a ring of spilled black, and the Held won\'t cross it, but there\'s a gap. Ellen Dacre wants a sack off the heaps by the diggers\' shed taken up to close it.';
      if (s === 'up') return heldDown(g) ? 'The Held have gone back up the moor. Talk to Jos.' : 'Take the sack up to Jos Dacre in the gap, and hold it with him when the Held come. The tipped cart is by the gap.';
      const f = g.flag(RING);
      const p = ' The cart never tipped: Jos stopped Pryce\'s man running black down to Callis to sell.';
      return (f === 'south' ? 'The Dacres sold their flock and took the Kittiwake south.' : f === 'wat' ? 'Wat Aske closed the Dacres\' ring with a cart, and heard about Pryce\'s cart from Jos.' : 'The Dacres\' ring is closed.') + p;
    },
    objectives: (g, s) => (s === 'heap' ? [{ text: 'Take a sack from the heaps of black by the diggers\' shed', marker: 'gwHeap' }]
      : s === 'up' ? [
        { text: 'Take the sack up to Jos Dacre', marker: 'gw_jos', done: !!g.flag('gwHold') },
        ...(g.flag('gwHold') ? [{ text: 'Hold the gap with Jos at dusk', marker: 'gwGap', done: heldDown(g) }] : []),
      ] : []),
    marks: (g, s): Marks => (!s && at(g, 'tdHeld') === 'done' ? { gw_ellen: '!' } : s === 'up' && (heldDown(g) || !g.flag('gwHold')) ? { gw_jos: '?' } : {}),
    walk: { cast: ['gw_ellen', 'gw_jos'], from: { quests: { tdHeld: 'done' } } },
  },
};

const spawns: QuestSpawn[] = [];

const things: WorldThing[] = [
  {
    land: 'morrow', id: 'gwHeap', x: HEAP.x, z: HEAP.z, y: HEAP.y, label: 'Fill a sack with black', radius: 2.6, look: 'crate',
    when: (g) => at(g, RING) === 'heap',
    use: (g) => { g.give('gw_sack', 1); g.setStage(RING, 'up'); g.toast('The heap is cold and heavier than coal, broken slabs and dust. You shovel a sack full. Over by the shed, a tally board says "Wat says no more" in chalk. Up the track, a mile, the Dacres\' pasture.'); },
  },
  {
    land: 'morrow', id: 'gwGapCart', x: GAP.x - 2, z: GAP.z, y: GAP.y, label: 'The tipped cart', radius: 2, look: 'saltcart',
    when: (g) => at(g, RING) === 'up',
    use: (g) => { g.toast('The cart on its side, its bed scraped clean. "A.P." is chalked on the tailboard. Three spokes of the near wheel are snapped, and the break is too clean for a rut.'); },
  },
  {
    land: 'morrow', id: 'gwGap', x: GAP.x, z: GAP.z - 1.5, y: GAP.y, label: 'Hold the gap with Jos', radius: 2.4,
    when: (g) => at(g, RING) === 'up' && !!g.flag('gwHold') && !heldDown(g),
    use: (g) => { g.setFlag('gwRingHeld', 1); g.toast('Dusk. Three of the Held come down off the moor and stand in the gap, a door\'s width from you. Nobody moves. You rake the black in behind you. After a long time they turn and walk back up.'); },
  },
];

const JOS_LOOK = { skin: '#c89878', hair: '#c8c4bc', hairStyle: 0, facial: 3, eyes: '#4a5a6a', tunic: '#d8ccb0', trim: '#8a7a5a', shirt: '#c8c0b0', trousers: '#4a4038', boots: '#2a2018', build: 0.9, age: 0.75 };

const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'gw_ellen', name: 'Ellen Dacre', title: 'Dacre\'s pasture', look: { frame: 'f', lashes: true, skin: '#d8a888', hair: '#8a7a6a', hairStyle: 5, eyes: '#4a5a6a', tunic: '#4a4038', trim: '#6a5a4a', shirt: '#c8c0b0', trousers: '#3a3430', boots: '#2a2018', build: 1.1, age: 0.6 },
    schedule: [{ from: 0, to: 24, at: [ELLEN.x, ELLEN.z], face: [ELLEN.x - 4, ELLEN.z - 2], anim: 'idle', y: ELLEN.y }],
    when: (g) => !(at(g, RING) === 'done' && g.flag(RING) === 'south'),
    barks: ['Watch the track, not the sea.', 'One sack.'] },
  { land: 'morrow', id: 'gw_jos', name: 'Jos Dacre', title: 'Shepherd, the Greywaste', look: JOS_LOOK,
    schedule: [{ from: 0, to: 24, at: [GAP.x, GAP.z + 1], face: [GAP.x, GAP.z - 4], anim: 'seated', y: GAP.y }],
    when: (g) => at(g, RING) !== 'done',
    barks: ['Sheep don\'t mind the dark.', 'Not past me.'] },
  // (the gap closed: Jos by his own door, sleeping nights; gone south with Ellen if that was the choice)
  { land: 'morrow', id: 'gw_jos_home', name: 'Jos Dacre', title: 'Shepherd, the Greywaste', look: JOS_LOOK,
    schedule: [{ from: 0, to: 24, at: [JOS.x, JOS.z], face: [GAP.x, GAP.z], anim: 'idle', y: JOS.y }],
    when: (g) => at(g, RING) === 'done' && g.flag(RING) !== 'south',
    barks: ['Slept the night through.', 'Not a gap in it.'] },
];

export const COLD_RING: RegionContent = {
  id: 'coldRing',
  items: [{ id: 'gw_sack', name: 'Sack of black', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'bag', a: '#2a2a2e', b: '#5a5a5e' }, desc: 'A sack of the old kingdom\'s black, off the heaps at Cold Harbour. Cold, and heavier than it should be.' }],
  npcs: NPCS,
  dialogue: { gw_ellen: ellen, gw_jos: jos, gw_jos_home: jos },
  quests,
  spawns,
  things,
};
