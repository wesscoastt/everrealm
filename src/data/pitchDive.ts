// PITCH DIVING (docs/CONTINENT3.md "Side activities"; the panel is game/PitchDive.ts, the people data/content/pitchDivers.ts). Down through the
// crust at the end of Pitch Landing, on a rope, greased, with your eyes shut, because there's nothing to see. You've so much air. Everything you
// do uses some, and so does coming up, and the good things are a long way down and don't want to come.

/** Lungfuls to start with; what somebody of your own on the rope is worth; the deepest anyone goes; dives a day the book pays in full. */
export const AIR = 19, MATE_AIR = 3, DEEPEST = 9, FULL_DIVES = 3;
/** Marks on top the first time a thing comes up. */
export const NEW_FIND = 40;
/** What it takes to come up from so far down. */
export const upCost = (d: number): number => Math.ceil(d / 2);

export interface Find { id: string; name: string; from: number; to: number; /** Lungfuls to get it loose. */ pull: 1 | 2 | 3; pay: number; feel: string; text: string }
const F = (id: string, name: string, from: number, to: number, pull: 1 | 2 | 3, pay: number, feel: string, text: string): Find => ({ id, name, from, to, pull, pay, feel, text });
export const FINDS: Find[] = [
  // Near the top: what the Landing's dropped lately
  F('boot', 'A left boot', 1, 3, 1, 10, 'Laces.', 'Kezia has eleven left boots and no right ones. She’s stopped asking.'),
  F('kettle', 'A kettle', 1, 3, 1, 16, 'A spout. A lid, on a chain.', 'There’s still water in it. Tomas says he’d drink it. Nobody’s stopping him.'),
  F('oar', 'Half an oar', 1, 4, 1, 14, 'Wood. It goes on for a bit and then it doesn’t.', 'The other half belongs to a man called Roy, and it’s over his fireplace.'),
  F('chess', 'A black bishop', 1, 4, 1, 22, 'Something small, with a pointed hat.', 'It was white when it went in.'),
  F('ham', 'A ham', 2, 4, 2, 30, 'It’s got a bone in it. You’d rather not think about it.', 'It’s nineteen years old, and there’s nothing wrong with it. They have it in the Sunk Bell on Sunday.'),
  F('fiddle', 'A fiddle in its case', 2, 5, 2, 46, 'A box, waisted, like a person.', 'It only needed strings. It’s a bit darker than it was, and so’s the sound.'),
  F('teeth', 'Somebody’s teeth', 2, 5, 1, 20, 'Smooth, and then not smooth. It’s closed on your finger.', 'Wooden ones, very well made. They were handed in, and claimed by three people.'),
  F('anchor', 'A small anchor', 2, 5, 3, 48, 'Iron. A ring at one end, and it’s dug in.', 'Off the boat whose bell’s in the tavern. Marta’s hung it over the other door.'),
  // The old Landing, that went down ninety years ago
  F('sign', 'A shop sign', 4, 6, 2, 54, 'A board. There are letters cut in it. You feel along them. H. A. T.', 'HATS. Griet Stroop’s bought it off the book for twice what it’s worth, and carried it home herself.'),
  F('plates', 'Six plates', 4, 6, 2, 50, 'Something thin, and under it something else thin.', 'Not a chip on them. They’d been washed up and stacked.'),
  F('doorkey', 'A door key', 4, 6, 1, 40, 'A key. It’s in a lock. The lock’s in a door.', 'You had to turn it to get it out. You can’t help wondering if you locked it.'),
  F('clock', 'A mantel clock', 4, 7, 2, 70, 'Glass, in a round. You can feel the hands.', 'Ten to four. Obi wound it up for a joke, and it went.'),
  F('doll', 'A rag doll', 4, 7, 1, 44, 'It’s soft. It’s got a dress on.', 'There’s a label sewn on her, with an address in Ambry. Somebody’d packed her to go.'),
  F('ledger', 'A shop ledger', 5, 7, 1, 60, 'Paper. A lot of it. The tar’s only got in at the edges.', 'Everybody in the street owed the baker. He’d stopped adding it up in the last week, and just written, “never mind.”'),
  F('cradle', 'A cradle', 5, 7, 3, 90, 'It rocks when you touch it.', 'It was empty. Kezia looked before she let anyone else look.'),
  F('trumpet', 'A trumpet', 5, 7, 2, 76, 'Brass. It flares out, and you can get your whole hand down it.', 'The old Landing had a band. It says SECOND CORNET, and under that, in different scratches, “finally”.'),
  F('silver', 'A box of spoons', 5, 8, 2, 104, 'A lid. A row of cold little bowls.', 'Eleven, and a gap. There’s a note in the gap that says, “Ask Hendrik.”'),
  F('hand', 'A brass hand', 5, 8, 2, 96, 'It’s a hand. It’s shaking yours. It’s a door-knocker, it’s a door-knocker.', 'Everybody who’s ever dived here has shaken it. You’re the first who’s brought it up.'),
  // And under that, older
  F('mask', 'A clay face', 7, 9, 2, 140, 'A nose. A mouth, open. It’s only as big as your palm.', 'Older than Ambry. Whoever made it had a gap in their front teeth, or knew somebody who did.'),
  F('canoe', 'The end of a canoe', 7, 9, 3, 170, 'Wood again, but nobody’s sawn it. It’s been burnt hollow.', 'There were people putting out on the Pitch when it was a lake, then. There’s a paddle mark worn in the side.'),
  F('tusk', 'A tusk', 7, 9, 3, 190, 'It curves. You follow it, and it goes on curving.', 'As long as a door. Nobody on this coast has got a name for what it came out of.'),
  F('beads', 'A string of amber beads', 7, 9, 1, 150, 'Little round things, on a thread. The thread’s held.', 'There’s a bee in the biggest. She looks very surprised.'),
  F('bird', 'A bird', 8, 9, 1, 160, 'Feathers. They’re dry.', 'It’s green and gold, and there’s not a mark on it. It weighs nothing. There aren’t any like it, and there may not have been for ten thousand years.'),
  F('scale', 'A scale', 8, 9, 3, 230, 'A plate, as big as a tray. It’s warm. It’s warmer than you are.', 'It’s hers. Kezia won’t have it on the deck after dark. She says it hums.'),
];
export const FIND_BY: Record<string, Find> = Object.fromEntries(FINDS.map((f) => [f.id, f]));
/** What anybody says about the next bit down. */
export const DOWN = ['The crust. It’s like putting your foot through a pie.', 'Warm to the knees, and it’s got hold of your boots.', 'You’re under. It’s quieter than anything you’ve ever heard.', 'Something flat. It’s a roof. You’re standing on a roof.', 'You go down past a window. You feel the sill.', 'Cobbles. This was a street.', 'You’re through the street. It’s thicker here, and it’s slow.', 'It’s hot. You can feel your own heart going in it.', 'There’s nothing under your feet at all. Tomas has stopped paying out the rope.'];
