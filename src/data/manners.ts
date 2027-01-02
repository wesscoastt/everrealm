import { AMBRY } from '../world/serra';
import { MB } from '../world/betterLand';
import { CALLIS, NORTHGATE_TOWN } from '../world/morrow';
import { OSTRA } from '../world/ostra';
import { VERRUM } from '../world/verrum';
import type { EmoteAnim } from './emotes';

// How people say hello (docs/LIVING_WORLD.md, milestone 2: culture). Every town has a way of its own, done with the gestures you've had all along, and
// every town has one you don't do. Nobody explains it: they do it at you as you go by, and you do it back. game/Manners.ts watches; the journal keeps what
// you've learnt (Atlas, Manners). Each one comes out of what the place is.

export interface Custom {
  id: string; place: string; x: number; z: number; r: number;
  /** What they do, as the journal puts it, and why. */
  hello: EmoteAnim; how: string; why: string;
  /** What you don't do, and why. */
  rude: EmoteAnim; not: string; whyNot: string;
  /** What they say when you've got it right, and when you haven't. */
  back: string[]; tut: string[];
}

export const CUSTOMS: Custom[] = [
  { id: 'hollin', place: 'Hollin Ford', x: 166, z: 184, r: 90, hello: 'wave', how: 'A wave, with the whole arm.', why: 'Most people you’d want to say hello to are at the far side of a field.',
    rude: 'bow', not: 'A bow.', whyNot: 'They think you’ve dropped something, and then everybody’s looking for it.',
    back: ['There you are!', 'Hello! Mind the ford, it’s up.', 'Afternoon! Or is it?', 'I saw you coming. I waved earlier.'], tut: ['Have you lost something?', 'What is it? Is it a ring?', 'Is it your back?'] },
  { id: 'ansbury', place: 'Ansbury', x: 820, z: 300, r: 190, hello: 'bow', how: 'A bow, and a small one.', why: 'The streets are narrow, and there isn’t room for an arm.',
    rude: 'wave', not: 'A wave.', whyNot: 'It’s how you stop a carrier. One will stop, and he’ll want paying.',
    back: ['Good day to you.', 'And to you. Lovely manners.', 'Quite so.', 'Good day. Is that the time?'], tut: ['He’ll stop, you know. Then you’ll have to have a cart.', 'Are you drowning?', 'I’m only here. There’s no need for all that.'] },
  { id: 'gullmouth', place: 'Gullmouth', x: 1750, z: 600, r: 150, hello: 'point', how: 'You point to where the wind is.', why: 'It’s the first thing anybody wants to know. If you’ve got it wrong, they’ll tell you, and then you’re talking.',
    rude: 'clap', not: 'Clapping.', whyNot: 'One clap’s a rope gone. Everybody on the quay will look up.',
    back: ['So it is. It’ll go round by tonight.', 'That’s what I said. I said that.', 'A bit further over. There. You’ve got it.', 'Aye. And it can stay there.'], tut: ['What’s gone? What’s gone?', 'Don’t DO that. Not on a quay.', 'I’ve been hit by a boom. I don’t like a clap.'] },
  { id: 'harrowgate', place: 'Harrowgate Works', x: 1000, z: 1000, r: 120, hello: 'clap', how: 'Two claps.', why: 'Half of them can’t hear, after the hammers. They’ll feel a clap.',
    rude: 'beckon', not: 'Beckoning.', whyNot: 'It’s what the overseer does, and it’s never once been good news.',
    back: ['WHAT? Oh. Hello.', 'HELLO. Am I shouting?', 'And you. Mind your eyebrows.', 'I felt that.'], tut: ['What have I done?', 'I’m on my break. I’m ON it.', 'Was it the boiler? It wasn’t me.'] },
  { id: 'holme', place: 'Holme Staithe', x: -890, z: 1010, r: 110, hello: 'sit', how: 'You sit down.', why: 'The mist comes up to your chest. If you want to be seen, you get under it.',
    rude: 'cheer', not: 'Cheering.', whyNot: 'The eels hear it. That’s a night’s work gone back to bed.',
    back: ['That’s better. There you are.', 'Comfortable? It isn’t, is it?', 'Stop there as long as you like. I am.', 'I knew your boots.'], tut: ['Shh. SHH. They’ve got ears.', 'That’s tonight’s supper gone.', 'They’ll have heard that in Cragsby.'] },
  { id: 'cragsby', place: 'Cragsby', x: 250, z: -1000, r: 110, hello: 'stamp', how: 'You stamp your feet.', why: 'It’s so they know the ground’s still there.',
    rude: 'point', not: 'Pointing at anybody.', whyNot: 'If you point at a man on a cliff, he looks down.',
    back: ['Still there, is it? Good.', 'Sounds all right to me.', 'That bit’s sound. I’d not stand on that bit.', 'And to you. Hold on to something.'], tut: ['Don’t. I’ll look. Now I’ve looked.', 'What? Is it behind me?', 'We had a cousin got pointed at.'] },
  { id: 'scarrow', place: 'Scarrow Tor', x: 340, z: 2966, r: 110, hello: 'kneel', how: 'You go down on one knee, and put a hand on the ground.', why: 'There’s always somebody under you. It’s them you’re saying it to.',
    rude: 'laugh', not: 'Laughing out of doors.', whyNot: 'It goes down the shafts, and comes back up as something else.',
    back: ['They’ll have heard that.', 'Our Jory says hello. He’s about there. Left a bit.', 'Good. Wipe your knee.', 'You’ve done that before.'], tut: ['Listen. Listen to it. That’s not you any more.', 'They’ll think we’ve had our tea.', 'You’ll set the dog off. He’s underneath.'] },
  { id: 'verandah', place: 'Verandah', x: -2915, z: 2340, r: 260, hello: 'salute', how: 'A hand to your forehead.', why: 'Everybody was something in the old King’s guard. It saves asking what.',
    rude: 'shrug', not: 'A shrug.', whyNot: 'It means you’ve seen the goods, and you think they’re too dear. Somebody will come down after you.',
    back: ['At ease! I’ve always wanted to say that.', 'And to you, captain. Are you a captain?', 'I was a drummer. Don’t tell him.', 'Very smart.'], tut: ['All right, forty. Thirty-five!', 'You haven’t even looked at it!', 'My brother has the same one. His is worse.'] },
  { id: 'callis', place: 'Callis', x: CALLIS.x, z: CALLIS.z, r: 230, hello: 'shrug', how: 'A shrug.', why: 'It means you don’t know how it’ll turn out either. Everybody in Callis has money in something.',
    rude: 'salute', not: 'A salute.', whyNot: 'They had an admiral once. They still pay for him.',
    back: ['Who knows?', 'Well. Exactly.', 'Ask me on Thursday.', 'That’s what my uncle said, and he lost a ship.'], tut: ['We voted that out.', 'Who are you collecting for?', 'Put it down. People will think we’re at war.'] },
  { id: 'northgate', place: 'Northgate', x: NORTHGATE_TOWN.x, z: NORTHGATE_TOWN.z, r: 110, hello: 'flex', how: 'You show them your arms move.', why: 'The Held come over the wall looking just like anybody. They don’t bend, though.',
    rude: 'sleep', not: 'Lying down.', whyNot: 'Somebody will come with a stick, to see. They won’t be gentle with it.',
    back: ['Good. And the other one.', 'That’s warm enough for me. Come by the fire.', 'You’ll do. I’ll put the axe down.', 'Lovely. Bend your knees, if you’ve time.'], tut: ['UP! Up! Say something!', 'That one’s gone. Fetch the, oh. It’s awake.', 'Don’t you ever do that here.'] },
  { id: 'ostra', place: 'Ostra', x: OSTRA.x, z: OSTRA.z, r: 200, hello: 'think', how: 'A hand to your chin, as if you’re thinking about it.', why: 'It shows you’re ready to be talked round.',
    rude: 'clap', not: 'Clapping.', whyNot: 'It counts as a vote. There’s a man who writes it down.',
    back: ['Yes! Yes. On the other hand.', 'I thought so too, until this morning.', 'You’ve a point. What is it?', 'Good. Now say the opposite.'], tut: ['Seconded! What have we passed?', 'You’ve just bought a drain.', 'Carried. Oh, that’s carried. That’s the lemons again.'] },
  { id: 'verrum', place: 'Verrum', x: VERRUM.x, z: VERRUM.z, r: 220, hello: 'cheer', how: 'Both arms up.', why: 'It’s how they say hello to a winner, and nobody likes to be the one who wasn’t sure.',
    rude: 'kneel', not: 'Kneeling.', whyNot: 'It’s what the other fellow does. You’ll get a thumb, and it might not be the good one.',
    back: ['You beauty! Who are you?', 'HEY! Did we win?', 'That’s the spirit! Greens?', 'I’ve no idea who that is, but well done.'], tut: ['Get up! It’s not even the afternoon!', 'I’m not doing the thumb. You can’t make me.', 'Was it the lion?'] },
  { id: 'ambry', place: 'Ambry', x: AMBRY.x, z: AMBRY.z, r: 230, hello: 'laugh', how: 'A laugh, as though they’d said something.', why: 'Nobody can be sure who anybody is, this winter. It’s safest to have got the joke.',
    rude: 'facepalm', not: 'A hand over your face.', whyNot: 'It means you’ve just seen the bank. There’ll be a queue there before you’ve put it down.',
    back: ['Ha! Yes! Very good. What was it?', 'Ha! You’re one of Lord, one of, ha!', 'Ha ha! I owe you nothing, do I?', 'Ha! Don’t tell the Council.'], tut: ['Which bank? WHICH bank?', 'I’ve forty marks in there!', 'He’s seen something. Run. Don’t look as if you’re running.'] },
  { id: 'sallow', place: 'The Sallows', x: -850, z: 6700, r: 620, hello: 'sway', how: 'You sway a little, and say nothing.', why: 'The trees were here first, and it’s how they do it.',
    rude: 'wave', not: 'Waving.', whyNot: 'It’s what a branch does before it comes down. They’ll all step back.',
    back: ['Good. You waited for the wind.', 'The old one behind you says the same.', 'You’ve done that somewhere with no trees. It shows. Thank you.', 'Slower. Yes.'], tut: ['Where? Which one?', 'We thought you were falling.', 'You did that very fast, and there was no wind.'] },
  { id: 'better', place: 'Much Better', x: MB.x, z: MB.z, r: 330, hello: 'dance', how: 'A bit of a dance, on the spot.', why: 'It shows you’d love to stop, and you can’t.',
    rude: 'sit', not: 'Sitting down.', whyNot: 'You’re meant to buy something first.',
    back: ['Same! Same! Can’t stop!', 'We MUST have lunch!', 'Look at you! I’m not looking, I’m late!', 'Busy? Oh, me too! Busy!'], tut: ['Are you all right? Shall I shout somebody?', 'You can’t sit there. That’s for customers.', 'Is it closed? Has it closed?'] },
];
export const customAt = (x: number, z: number): Custom | null => { let best: Custom | null = null, d = 1; for (const c of CUSTOMS) { const q = Math.hypot(x - c.x, z - c.z) / c.r; if (q < d) { d = q; best = c; } } return best; };
/** How many people you've said it to before they stop counting you as a visitor. */
export const KNOWN = 8;
