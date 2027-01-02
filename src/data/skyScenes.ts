import type { RegionId } from '../world/terrain';
import type { Reason } from './reasons';

// Small scenes only some weather brings out (docs/LIVING_WORLD.md, milestone 5: stories in the land, weather that matters). Somebody left each of them, and
// nobody'll tell you who. There's nothing to do but look and read, and the next time they've changed a little. People mention them (data/hearsay.ts), and the
// journal keeps the ones you've seen. world/skySets.ts builds each; game/SkyScenes.ts puts it out while its weather holds.
//
// To add one: a level spot four blocks across with nothing on it, a `when`, a model in skySets.ts under the same id, and two things to read.

export interface SkyScene {
  id: string; name: string; region: RegionId; x: number; z: number; ry?: number;
  when: Reason; /** When, in words: for the journal, and for whoever mentions it. */ word: string;
  /** What people say about it before you've seen it. */ hint: string;
  label: string;
  /** What's there to read: the first time, and every time after. */ read: [string, string];
}
export const SKY_SCENES: SkyScene[] = [
  { id: 'lamp', name: 'The lamp at the landing', region: 'wrath', x: -1425, z: 1102, ry: Math.PI / 2, when: { sky: 'mist' }, word: 'In mist',
    hint: 'There’s a landing out on the Levels that nobody uses. When the mist’s down, there’s a lamp lit on it. I’ve never seen who lights it.',
    label: 'Read the card on the lamp',
    read: ['Fenn. You went out for eels, and you said an hour. I don’t mind about the eels.\n\nI light this when it’s thick, so you’ll know which side is home. The soup’s on the back of the stove.', 'There’s a new card.\n\nFenn. I’ve moved house. It’s the blue door now. I light this one anyway.\n\nSomebody’s written under it, in pencil: “Saw the light. Wasn’t Fenn, sorry. Got home, though. Thank you.” There are eleven more like it.'] },
  { id: 'tea', name: 'The small table', region: 'brambledeep', x: 225, z: 614, when: { sky: 'rain' }, word: 'In rain, or just after',
    hint: 'In the Hagworm, when it rains, somebody lays a table. It’s about so high. I didn’t sit down. I wasn’t asked.',
    label: 'Look at the place card',
    read: ['The card’s the size of your thumbnail. It says RESERVED.\n\nThe tea’s hot.', 'There are three cups out now. The third one’s much bigger than the others. It’s a bucket, and it’s clean.\n\nThe card says YOU ARE LATE.'] },
  { id: 'snowman', name: 'The snowman at the roadside', region: 'starfall', x: 485, z: 1556, when: { sky: 'snow' }, word: 'In snow',
    hint: 'The Scarth children build a snowman of everybody who comes up the road. You’ll want to see yours. You mightn’t like it.',
    label: 'Read the board round its neck',
    read: ['THIS IS THE ONE WHO KEEPS GOING BY.\nWe made it in case you stopped.\n\nIt’s wearing your colours. It’s better looking than you, and somebody’s given it a fish.', 'The board’s been changed.\n\nIT STOPPED. I TOLD YOU IT WOULD.\nYou owe me a carrot, Ewan.'] },
  { id: 'chair', name: 'The chair on the cliff', region: 'gannet', x: 970, z: -696, when: { sky: 'storm' }, word: 'In a storm',
    hint: 'Up at Gannet, when it really blows, there’s a chair roped down on the cliff top. It looks out to sea. It’s a good chair, as well.',
    label: 'Read what’s carved on the chair',
    read: ['FRONT ROW.\n\nUnder that, smaller: Bring your own blanket. Hold your hat. If you shout at it, shout something nice. It’s doing its best.', 'There’s a second chair now, roped to the first.\n\nIt says: I BROUGHT MY SISTER. SHE THINKS IT’S LOUD.'] },
  { id: 'stars', name: 'The count', region: 'tolmen', x: 315, z: 2718, when: { sky: 'clear', hours: [21, 4] }, word: 'On a clear night',
    hint: 'Somebody’s counting the stars, over on Tolmen. They’ve a blanket and a book. They’re only out when it’s clear, and they’re never there when I am.',
    label: 'Read the book on the blanket',
    read: ['4,004\n4,005\n4,006\nA moth. Start again.\n1\n2\n3\n\nThe blanket’s still warm.', '4,811\n4,812\nSomebody came and read this while I was fetching a pie. They didn’t shut the book.\n4,813. That’s theirs. I’ve put them down for that one.\n\nThere’s a bit of pie in a cloth, and it’s got your name on it. It’s spelled nearly right.'] },
  { id: 'hunger', name: 'The dry stone', region: 'redstone', x: 905, z: 962, when: { sky: 'dry' }, word: 'After a long dry spell, by day',
    hint: 'There’s a stone in the Raddle you can only read when it’s been dry for days. The dust blows off it. My grandad read it. He came home and dug a well.',
    label: 'Read the stone',
    read: ['The letters are deep, and very old.\n\nIF YOU CAN READ ME, IT HAS NOT RAINED. SAVE YOUR WATER. SAVE SOME FOR NEXT DOOR.\n\nUnder it, newer: We did. J. and M.\nUnder that, newer still: So did we.', 'IF YOU CAN READ ME, IT HAS NOT RAINED.\n\nThere are fourteen pairs of letters under it now. The last one’s still got chalk in it. Somebody’s left a full cup at the foot of the stone, with a saucer on top to keep the dust out.'] },
  { id: 'band', name: 'The chairs by the water', region: 'glades', x: 6414, z: 2806, ry: -Math.PI / 4, when: { sky: 'rain' }, word: 'In rain, or just after',
    hint: 'Go and sit by the water in the Glades, after it’s rained. They’ve put chairs out. It’s the frogs, see. They’re ever so good.',
    label: 'Read the programme',
    read: ['THIS EVENING\n1. Frogs\n2. Frogs (slow)\n3. A heron. There will be a short silence.\n4. Frogs\n\nPatrons are asked not to join in.', 'THIS EVENING\n1. Frogs\n2. Frogs, by request\n3. The heron is unwell.\n4. Everybody\n\nSomebody’s left a cushion on the chair you had last time.'] },
  { id: 'chess', name: 'The game under the awning', region: 'bright', x: 8410, z: 1450, when: { sky: 'rain' }, word: 'In rain, or just after',
    hint: 'There’s a game of chess set out near Callis, under a bit of awning. They only put the awning up for the rain. I don’t think they’ve ever finished it.',
    label: 'Read the note under the board',
    read: ['It’s your move.\nIt’s been your move since the olives came in.\nI don’t want to hurry you.', 'You moved! The BISHOP? I had that all worked out!\n\nIt’s my move. I don’t want to be hurried.\n\nThere’s dust on the bishop already.'] },
];
