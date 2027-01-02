import type { CrowdZone } from '../game/Crowd';
import { CALLIS, TOWNS } from '../world/morrow';
import { NORTHGATE_TOWN } from '../world/morrow';
import { AMBRY, STAIR } from '../world/serra';
import { OSTRA } from '../world/ostra';
import { VERRUM } from '../world/verrum';
import { B } from '../world/blocks';
import { MB } from '../world/betterLand';

// The streets of Morrow and Serra (docs/LIVING_WORLD.md, milestone 1): their cities were built with everybody in them
// standing at a stall, and nobody walking past. Each has its own people, in its own colours, with its own things to say:
// nobody in Verrum has ever heard of Old Pruett. Lines are for anybody, so they name only places and offices.

/** What the people of a place wear (game/Crowd.ts townsLook): the colours of the cloth, and how many go bareheaded. */
const CALLIS_DRESS = { tunic: ['#3a6a8a', '#e6dcc4', '#c8553a', '#2f5a74', '#d8a850', '#f0e8d8'], trim: ['#f0e8d8', '#2f5a74', '#c8553a'], legs: ['#d8ccb0', '#3a4a5a', '#8a7a5c'], hats: 0.5 };
const NORTH_DRESS = { tunic: ['#4a4a52', '#5a3a30', '#6a5a48', '#3a4a4a', '#70604a'], trim: ['#a89878', '#c8c0b0', '#7a5a3a'], legs: ['#3a3430', '#4a4038'], hats: 0.95 };
const WEST_DRESS = { tunic: ['#c8a468', '#a0623a', '#8a7a50', '#d8c090', '#6a7a5a'], trim: ['#7a4a2a', '#e8d8b0'], legs: ['#8a7454', '#6a543c'], hats: 0.8 };
const STAIR_DRESS = { tunic: ['#5a7a88', '#8a9a98', '#3c5864', '#b8a888', '#7a5648'], trim: ['#e0d8c4', '#2c4450'], legs: ['#3a4448', '#5a5448'], hats: 0.7 };
const OSTRA_DRESS = { tunic: ['#e8e0cc', '#4a86a0', '#d0b070', '#c0684a', '#f4efe2'], trim: ['#4a86a0', '#b8503a', '#e8c860'], legs: ['#e0d6bc', '#a89878'], hats: 0.35 };
const VERRUM_DRESS = { tunic: ['#efe6d2', '#b0482e', '#d8c49a', '#8a3a34', '#e6d4b4'], trim: ['#8a2a2a', '#c8a050'], legs: ['#d8c8a8', '#b09a74'], hats: 0.15 };
const AMBRY_DRESS = { tunic: ['#3a2c44', '#2c3040', '#5a2c3c', '#40403a', '#6a5a3a', '#2f443c'], trim: ['#b8984a', '#c8c0b0', '#7a3a4a'], legs: ['#26242c', '#3a3630'], hats: 0.7 };

export const BETTER_DRESS = { tunic: ['#f4efe2', '#3a86b8', '#e0702a', '#c8322a', '#ffd23a', '#2c3038', '#3a9a54'], trim: ['#1c1c20', '#f4efe2', '#e8c24a'], legs: ['#2c3038', '#4a5a7a', '#8a8478'], hats: 0.3 };

export const CITY_CROWDS: CrowdZone[] = [
  { id: 'callis', x: CALLIS.x, z: CALLIS.z, r: 110, n: 30, own: true, dress: CALLIS_DRESS, lines: [
    'The Assembly’s sitting late again. You can tell by the candles.',
    'Oranges are down. Nobody tell the stall.',
    'If it’s slate, it’s from the Counties. If it’s good slate, they kept it.',
    'My aunt votes the way her knee feels.',
    'They’ve washed the steps. Everybody go round.',
    'The packet’s in. Somebody’ll have a letter and somebody won’t.',
    'It was my grandfather’s table, that. He lost it at cards.',
    'You can’t park a mule there. Ask me how I know.',
    'She painted the shutters blue. Everybody’s shutters are blue.',
    'Don’t look up while you’re walking. You’ll know why when it happens.',
  ] },
  { id: 'northgate', x: NORTHGATE_TOWN.x, z: NORTHGATE_TOWN.z, r: 52, n: 9, own: true, dress: NORTH_DRESS, lines: [
    'Cold enough to hear it.',
    'That’s three nights with nobody on the road.',
    'Garrison’s bought up all the candles again.',
    'You get used to the wall. Then you go away, and there’s too much sky.',
    'Don’t lick anything. I know, but people do.',
  ] },
  { id: 'reedwater', x: TOWNS.reedwater.x, z: TOWNS.reedwater.z, r: 36, n: 6, own: true, dress: WEST_DRESS, lines: [
    'Mind the planks. That one’s new and that one isn’t.',
    'Water’s up a hand since Sunday.',
    'If it looks like a log, give it a minute.',
    'She dropped her ring off the east walk. The whole town’s been in after it.',
  ] },
  { id: 'cala', x: TOWNS.cala.x, z: TOWNS.cala.z, r: 36, n: 7, own: true, dress: CALLIS_DRESS, lines: [
    'Boats are in. Hold your nose or buy something.',
    'There’s a cat follows that man everywhere. He sells sardines.',
    'He’s painted it blue. It’s on the sea. We’ll never find it again.',
    'Lunch, then sleep, then we’ll see about it.',
  ] },
  { id: 'tenwells', x: TOWNS.tenwells.x, z: TOWNS.tenwells.z, r: 38, n: 8, own: true, dress: WEST_DRESS, lines: [
    'It’s nine wells. We don’t talk about the other one.',
    'Salt in my boots, salt in my tea.',
    'Caravan’s due. It was due on Friday.',
    'Wind’s round. Get the glass in.',
    'Drink before you’re thirsty. After’s no good.',
  ] },
  { id: 'stair', x: STAIR.x, z: STAIR.z, r: 70, n: 14, own: true, dress: STAIR_DRESS, lines: [
    'Up’s the market. Down’s the boats. You can’t get lost, only tired.',
    'I counted the steps once. I’d only to go back for my hat, and I lost it.',
    'You’re off the packet, aren’t you? You’re holding on to the wall.',
    'My knees were born here. The rest of me came later.',
    'If you drop it, don’t chase it. Just walk down and wait.',
    'They’re taking names at the top again. Nobody knows what for.',
  ] },
  { id: 'ostra', x: OSTRA.x, z: OSTRA.z, r: 110, n: 24, own: true, dress: OSTRA_DRESS, paving: [B.Marble, B.Ashlar], lines: [
    'Did you vote? You did? What for?',
    'The clock ran out on him in the middle of a word. It was “and”.',
    'Octopus again. I’m not complaining. I’m telling you.',
    'He spoke against the new drain, and now he wants to borrow my bucket.',
    'There’s shade on the east side until noon. Everybody knows, so there isn’t.',
    'My sister’s on the jury. She’s taken a cushion.',
    'That’s the Shelves’ oil. Ours is better. Don’t say I said so up there.',
    'A tie! On lemons! They’re doing it again tomorrow.',
  ] },
  { id: 'verrum', x: VERRUM.x, z: VERRUM.z, r: 120, n: 28, own: true, dress: VERRUM_DRESS, paving: [B.Basalt, B.Travertine, B.Marble], lines: [
    'Are you for the Greens or are you wrong?',
    'The baths are hot till the ninth hour. After that they’re soup.',
    'My cousin had a statue put up. It’s got somebody else’s legs.',
    'They’re at the Arena. Who? Everybody. Listen.',
    'Mind the cart. He won’t mind you.',
    'I’ve stood in this queue since the third hour. I don’t know what it’s for.',
    'He’s only standing for office because he’s got the clothes.',
    'If it’s old it’s holy, and if it’s holy you can’t move it. That’s why the road bends.',
  ] },
  { id: 'ambry', x: AMBRY.x, z: AMBRY.z, r: 120, n: 30, own: true, dress: AMBRY_DRESS, paving: [B.Whitestone], lines: [
    'Everything’s for sale on this street but the street. That’s been sold.',
    'Who do you owe? No, I’m only asking. Everybody does.',
    'The bank’s put its shutters up early. I don’t like it when they do that.',
    'Students. You can hear them from here, and they’re not even singing yet.',
    'He’s a count. He’s a count with a hole in his boot.',
    'Don’t cut through there after the second bell.',
    'I’d a stall on the bridge once. Then there was more river.',
    'She’s marrying money. He’s marrying it as well. Neither of them’s got any.',
  ] },
  // Much Better (docs/MUCH_BETTER.md): everybody on the pavement's late for the thing after the thing they're late for
  { id: 'better', x: MB.x, z: MB.z + 20, r: 84, n: 26, own: true, dress: BETTER_DRESS, lines: [
    'Can’t stop. Can’t stop. What is it? Can’t stop.',
    'I’ll have to shout you back.',
    'I’m five minutes away. I’m behind you. No, I’m five minutes away.',
    'I don’t eat bread now. I don’t know why. Everybody stopped.',
    'I had a day off once. I got such a lot done.',
    'We should have lunch! We won’t, but we should.',
    'It’s the same pie. It’s a smaller box. It’s the SAME PIE.',
    'I’m on my ninth cup. Can you hear a hum?',
    'He’s moved to Meadow View. He can’t find which.',
    'I joined Toil in the spring. I’ve not been. I think about it, and my legs ache.',
    'You’ve got to have a five-year plan. Mine’s to get through the lights.',
    'I’ve got eleven hundred friends. I’m having my tea on my own.',
    'Somebody ought to write a letter. Somebody ought to write a STRONG letter.',
    'Did you hear the Pipe this morning? I think soup’s a food.',
  ] },
];
