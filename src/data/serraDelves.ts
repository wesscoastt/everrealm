import type { Champion } from './champions';
import type { RoomDef } from './rooms';

// Serra's twelve delves (world/serraDelves.ts digs them): each one's champion, and the room that shuts the way to it. Places
// are from the delve's middle, on its floor, as in the other delves' rooms (data/rooms.ts DELVE_ROOMS).

export const SERRA_CHAMPIONS: Record<string, Champion> = {
  'delve-ninefathom': {
    name: 'The Ninth Man',
    phases: [{ at: 0.6, say: 'The Ninth Man knocks twice on the roof, the way miners do, and something in the galleries knocks back.', summon: 'quarrybat', n: 3 }, { at: 0.3, storm: true, say: 'The lamp in his chest goes white, and all the bad air in the seam catches at once.' }],
    move: 'Eight men went down and nine lamps came up. Knocks the bats out of the galleries, then sets the bad air alight round himself.',
  },
  'delve-herring': {
    name: 'Black Meg Tarbet',
    phases: [{ at: 0.65, say: 'Meg puts two fingers in her mouth and whistles, and the lads in the loft drop what they’re salting.', summon: 'keywrecker', n: 2 }, { at: 0.3, storm: true, say: 'Meg kicks the damper open. Thirty years of herring smoke comes down the flue, and there’s fire in it.' }],
    move: 'She fences what the wreckers bring ashore. Whistles two of them down to her, then opens the old flue and fills the vault with burning smoke.',
  },
  'delve-wethollow': {
    name: 'Old Honeysides', attack: 'charge',
    phases: [{ at: 0.6, say: 'She backs into the comb and shakes, and the moths that sleep in it come out all together.', summon: 'lampmoth', n: 3 }, { at: 0.25, storm: true, say: 'Old Honeysides stands up on her hind legs and leans on the taproot. The whole hollow comes down in lumps.' }],
    move: 'Charges the length of her bed. Shakes the moths out of the comb, then puts her weight on the taproot and brings the roof down.',
  },
  'delve-sawyers': {
    name: 'The Company Man', role: 'guard',
    phases: [{ at: 0.6, say: 'There’s a brass button in the bark, and a boot. The Company Man bangs on the root, and two more of the shift get up out of it.', summon: 'leafback', n: 2 }, { at: 0.3, storm: true, say: 'Every root in the place pulls tight.' }],
    move: 'He was the surveyor, before the wood closed over him. The planks on his back take most of a blow from in front, so go round. Later he calls up his shift, and the roots pull.',
  },
  'delve-longcellar': {
    name: 'Fat Ansaldo',
    phases: [{ at: 0.65, say: 'Ansaldo knocks the bung out of the nearest cask and throws the mallet at you. “Boys! He’s spilling the ’31!”', summon: 'blackrunner', n: 2 }, { at: 0.3, storm: true, say: 'Ansaldo puts the lamp to the brandy. “If I can’t sell it,” he says, “nobody drinks it.”' }],
    move: 'He has sold the same nine casks to eleven different people. Calls his porters, then sets fire to the brandy.',
  },
  'delve-tombs': {
    name: 'The Paymaster',
    phases: [{ at: 0.7, say: 'The Paymaster runs a finger down the roll and reads two names. They come to collect.', summon: 'risen', n: 2 }, { at: 0.4, say: 'Two more names. There are eleven hundred on the page.', summon: 'risen', n: 2 }, { at: 0.2, storm: true, say: 'The Paymaster turns the table over. The coin goes up in the air, and it doesn’t come down.' }],
    move: 'He was buried with the Eleventh’s back pay and he’s still paying it. Reads the dead men’s names two at a time, then turns the table over.',
  },
  'delve-steps': {
    name: 'The Dipper', role: 'guard',
    phases: [{ at: 0.6, say: 'The Dipper pulls its head in and drums on the stone with every foot it has. The bats leave the roof.', summon: 'quarrybat', n: 3 }, { at: 0.3, storm: true, say: 'It slams down on the lip of the spring, and the water comes up through the floor.' }],
    move: 'A slabcrawler that got in as an egg and is now too wide for the door. Its shell turns a blow from in front. Drums up the bats, then breaks the spring open under everyone.',
  },
  'delve-painted': {
    name: 'The Red Bear', attack: 'charge',
    phases: [{ at: 0.6, say: 'The Red Bear rubs along the wall and comes away with ochre all down her side. Behind you the wolves have started.', summon: 'riftwolf', n: 2 }, { at: 0.25, storm: true, say: 'She hits the wall with both feet, and the ceiling remembers it’s been up there a long time.' }],
    move: 'The one on the wall, or her great-great-granddaughter. Charges, brings the wolves in behind you, then knocks the ceiling down.',
  },
  'delve-boiling': {
    name: 'Copper Bottom', role: 'guard',
    phases: [{ at: 0.6, say: 'Copper Bottom rings itself against the wall like a gong, and the small ones run to it.', summon: 'mangrovecrab', n: 3 }, { at: 0.3, storm: true, say: 'The molasses under your feet has begun to bubble.' }],
    move: 'A crab that moved into the smallest copper and grew. The pan turns a blow from in front. Rings for its family, then the pit comes to the boil.',
  },
  'delve-teahole': {
    name: 'The Landlord',
    phases: [{ at: 0.6, say: 'The Landlord slaps the water with his tail. The moths know what that means and so, by now, do the snakes.', summon: 'mangrovesnake', n: 2 }, { at: 0.3, storm: true, say: 'He rolls. The whole pool goes up the walls, and comes back.' }],
    move: 'Fourteen feet of lizard, and he has never once had to go out for food. Slaps the water to call the snakes, then rolls and brings the pool down on everyone.',
  },
  'delve-boring': {
    name: 'The Evening Shift',
    phases: [{ at: 0.7, say: 'It has a foreman’s whistle in it somewhere. Two of the shift come up out of the tar and start work.', summon: 'risen', n: 2 }, { at: 0.35, say: 'The whistle again. Two more.', summon: 'risen', n: 2 }, { at: 0.2, storm: true, say: 'The drill turns over once by itself, and the bore blows.' }],
    move: 'Eleven men who went into the tar one at a time, each going back for the last. Blows its whistle for more of itself, twice, and then the bore blows too.',
  },
  'delve-glass': {
    name: 'Needle',
    phases: [{ at: 0.6, say: 'Needle screams, and the glass screams with her. Things that were asleep further down aren’t now.', summon: 'glassback', n: 2 }, { at: 0.3, storm: true, say: 'She holds the note. Every wall in the nest starts to come apart.' }],
    move: 'A drake with a voice that cuts. Wakes the glassbacks, then sings the walls down.',
  },
};

const line = (x0: number, x1: number, z: number): [number, number][] => Array.from({ length: x1 - x0 + 1 }, (_, i) => [x0 + i, z]);
const wall = (x: number, z0: number, z1: number): [number, number][] => Array.from({ length: z1 - z0 + 1 }, (_, i) => [x, z0 + i]);

export const SERRA_DELVE_ROOMS: Record<string, RoomDef> = {
  'delve-ninefathom': {
    id: 'lamps', kind: 'levers', leverStyle: 'lamp', title: 'The lamp niches',
    start: 'A gate of split oak shuts off the lower gallery. Four niches are cut in the chalk round this chamber, each with a chalk cup for tallow, and each with a different animal scratched under it.',
    done: 'The fourth cup catches. Down the gallery somebody who’s been dead four thousand years has left the gate on a very good pivot, and it swings.',
    box: [-31, -11, -17, 3], gate: { cells: line(-29, -18, 7), h: 6, ry: 0, early: true },
    levers: [{ at: [-28, -7], label: 'Light the cup with the deer under it' }, { at: [-20, -7], label: 'Light the cup with the fish under it' }, { at: [-28, -1], label: 'Light the cup with the dog under it' }, { at: [-19, -1], label: 'Light the cup with the child under it' }],
    order: [3, 2, 0, 1], wrong: ['quarrybat', 'quarrybat'], wrongSays: 'The cups gutter and go out together, and something comes off the roof.',
    clue: [-23, -9, 'Scratched in the chalk, a picture at a time', 'A child walks in front with a light.\nA dog walks after the child.\nThe dog is after a deer.\nThe deer is looking at a fish.\n\nUnderneath, in pencil, in a schoolmaster’s hand:\nSmall one goes first. They always send the small one first. H. Orde'],
    chest: [-26, 1],
  },
  'delve-herring': {
    id: 'tally', kind: 'keeper', title: 'The brine vault',
    start: 'An iron grille comes down at the far end of the vault. The one at the tally desk has a ring of keys on her belt and hasn’t looked up. “Shut,” she says. “Come back when we’re open.”',
    done: 'The grille key is the big one with herring scales on it. It turns.',
    box: [17, -13, 25, 9], gate: { cells: wall(28, -15, -7), h: 6, ry: Math.PI / 2 },
    keeper: { type: 'keywrecker', name: 'Tally Kate', at: [19, -5], crew: [[20, -9, 'keywrecker'], [20, 1, 'wastehound']] },
    clue: [18, 9, 'The tally book, open on a barrel', 'Lamp oil, 6 casks, off the Constance. Tally K.\nWool, wet, 11 bales, off the Good Intent. Tally K.\nBoots, 40 pr, off the people off the Good Intent. K.\n\nMeg says to stop writing the last sort down.'],
    chest: [18, -12],
  },
  'delve-wethollow': {
    id: 'comb', kind: 'carry', title: 'The bear’s share',
    start: 'The comb comes away in one piece as long as your arm, and it’s heavier than it looks. The roots across the way north have drawn in tight.',
    done: 'You set the comb down on the flat root. The roots loosen one at a time. Behind them, something very large breathes in through its nose.',
    box: [-27, -34, 28, -10], gate: { cells: line(-6, 6, -24), h: 7, ry: 0, style: 'hurdle' },
    carry: {
      thing: 'the honeycomb', look: 'bowl', from: [20, -28], to: [0, -21],
      drop: 'You go down on your back with the comb on your chest. Most of it’s still comb. Take it up again.', again: 'You take up the comb again. It’s got moss on it now.',
      harry: [[17, -20, 'lampmoth'], [4, -16, 'lampmoth'], [-6, -16, 'leafback']], every: 8,
    },
    clue: [-18, -22, 'A strip of withy, plaited in knots, with a Sallow’s translation pinned to it', 'SHE LETS YOU BY FOR HONEY.\nTake it from the east side. Put it on the flat root by her door.\nDon’t eat any on the way. She counts.'],
    chest: [-23, -30],
  },
  'delve-sawyers': {
    id: 'drift', kind: 'gauntlet', title: 'The shut drift',
    start: 'The Company hung an iron grille across the face when they pulled out. Its chain is here by the stair. Between here and there the wood has been pushing the props over, one at a time.',
    done: 'You’re under it. Behind you the last good prop goes, and the grille stays where it is with half the roof under it.',
    box: [-19, -3, 2, 3], gate: { cells: wall(-15, -4, 4), h: 6, ry: Math.PI / 2, early: true },
    gauntlet: {
      chain: [0, 2], secs: 8, every: 3, r: 1.8, past: [-22, -4, -16, 4], stones: [[-3, 1, 0], [-6, -1, 0.6], [-9, 1, 1.2], [-11, -1, 1.8], [-13, 0, 2.4]],
      haul: 'You haul the chain down hand over hand, and at the far end the grille goes up. Then it starts to come down. Run.', shut: 'The grille touches the floor. Back to the chain.',
    },
    clue: [0, -2, 'A page of the surveyor’s book, nailed to a prop', 'Day 9. 14 ft. Good dry loam.\nDay 16. 31 ft. Roots. Had them cut.\nDay 17. 29 ft.\nDay 18. 26 ft. Have asked the men not to touch the props.\nDay 19. The men say they haven’t.'],
    chest: [-2, 12],
  },
  'delve-longcellar': {
    id: 'cellarman', kind: 'keeper', title: 'The young wine',
    start: 'A grille drops across the middle of the vault, between the young casks and the old. A man with a mallet stands up from behind a barrel. “Tasting’s by arrangement,” he says. “Who arranged it?”',
    done: 'The cellarman’s keys are on a ribbon round his neck. The grille goes up on the third one.',
    box: [-29, 3, 5, 11], gate: { cells: wall(8, 1, 13), h: 9, ry: Math.PI / 2 },
    keeper: { type: 'blackrunner', name: 'Pipo the Mallet', at: [-15, 7], crew: [[-19, 6, 'terracejackal'], [-12, 9, 'blackrunner']] },
    clue: [-20, 19, 'A letter, wine-stained, on the tasting table', 'Signor Ansaldo,\nI’ve paid you for the nine casks. My brother-in-law has paid you for the nine casks. We went down together last night with a lamp, and they’re the same nine casks.\nWe’ll be back on Thursday with our cousins.\nB. Galli'],
    chest: [-28, 5],
  },
  'delve-tombs': {
    id: 'roll', kind: 'levers', leverStyle: 'slab', title: 'The burial club',
    start: 'A grille of old bronze shuts the way to the round room. In the two chapels four places on the shelves stand open, with the people gone out of them and the slabs leaning by.',
    done: 'The fourth slab goes home. In the round room somebody clears his throat, and turns over a page, and the grille goes up.',
    box: [-31, -17, 31, -4], gate: { cells: line(-4, 4, -15), h: 6, ry: 0, early: true },
    levers: [{ at: [-28, -8], label: 'Lay the slab over Vibia, who sold bread' }, { at: [-24, -15], label: 'Lay the slab over Drusus the standard-bearer' }, { at: [27, -14], label: 'Lay the slab over Little Marcus' }, { at: [24, -5], label: 'Lay the slab over Castor, somebody’s dog' }],
    order: [1, 0, 2, 3], wrong: ['risen', 'risen'], wrongSays: 'Somebody down the passage says a number, crossly, and two people get up to complain.',
    clue: [3, -8, 'The club’s roll, cut in marble by the stair', 'THE BURIAL CLUB OF THE EAST ROAD\nMembers will be laid down in the order they paid:\n\nDRUSUS, standard-bearer, in full\nVIBIA, baker, in full\nMARCUS, aged four, by his mother, in bread\nCASTOR, a good dog, by subscription'],
    chest: [27, -6],
  },
  'delve-steps': {
    id: 'cistern', kind: 'plates', title: 'The cistern',
    start: 'A stone door stands shut on the east side. There are four round slabs let into the floor, one to a corner, each worn into a dish by people standing on it. It took four of them to draw water. There’s one of you.',
    done: 'The fourth slab goes down while the first is still settling. Behind the wall a weight drops, and the door goes up.',
    box: [-14, -34, 14, -16], gate: { cells: wall(17, -30, -20), h: 7, ry: Math.PI / 2, early: true },
    plates: [[-9, -20], [9, -20], [9, -30], [-9, -30]], hold: 10,
    clue: [-2, -17, 'Cut over the cistern door, in Ostran, by somebody showing off', 'FOUR STOOD HERE AND NOBODY WENT THIRSTY\nGo round, traveller. Don’t go across. The slabs remember you for a slow count of ten.'],
    chest: [-12, -23],
  },
  'delve-painted': {
    id: 'hunt', kind: 'levers', leverStyle: 'lamp', title: 'The long wall',
    start: 'Somebody has wedged a hurdle of antlers across the way west. Four stone lamps stand along the painted wall, each under a different piece of the picture.',
    done: 'With all four lit the shadows join up, and the animals run. It lasts a breath or two. When you look round the hurdle has come down.',
    box: [12, -27, 30, -7], gate: { cells: wall(8, -25, -12), h: 6, ry: Math.PI / 2, style: 'hurdle' },
    levers: [{ at: [27, -11], label: 'Light the lamp under the hands' }, { at: [27, -19], label: 'Light the lamp under the horses' }, { at: [18, -24], label: 'Light the lamp under the bear' }, { at: [15, -12], label: 'Light the lamp under the fire' }],
    order: [1, 2, 0, 3], wrong: ['riftwolf'], wrongSays: 'The shadows fall across each other and make something that wasn’t painted. A wolf answers it.',
    clue: [20, -9, 'A notebook, dropped, the last page', 'It’s one picture if you follow it round. First the horses go by. Then the bear, who’s following the horses. Then the hands, that’s us, that’s them, all the people who saw her and were still alive after. Then everybody home round the fire telling it.\nHorses, bear, hands, fire. I’m going to try it with the lamps.\nI. Vell'],
    chest: [24, -25],
  },
  'delve-boiling': {
    id: 'coppers', kind: 'waves', title: 'The coppers',
    start: 'As you come up to the third copper the lids start to lift, all down the line. A grille drops across the way south.',
    done: 'The last of them goes back in the pan. The coppers tick as they cool, and the grille goes up.',
    box: [9, -2, 26, 4], gate: { cells: line(17, 27, 10), h: 6, ry: 0 },
    waves: [[[11, 1, 'mangrovecrab'], [19, 1, 'mangrovecrab']], [[8, 2, 'mangrovesnake'], [24, 1, 'mangrovecrab'], [16, 3, 'marshmoth']], [[10, 1, 'mangrovecrab'], [21, 2, 'mangrovecrab'], [14, 3, 'mangrovesnake'], [25, 3, 'marshmoth']]],
    waveSays: ['The snakes that live under the bench have noticed.', 'The big copper boils over, and everything that was in it is on the floor.'],
    clue: [3, 13, 'Cut in the brick over a bed', 'NONSO SLEPT HERE 2 CROPS\nADA SLEPT HERE 3 CROPS\nTHIS BED IS WARM IN WINTER. MIND THE THIRD COPPER, IT SPITS\nIF THE BOOK SAYS WE OWE FOR THE BED ASK TO SEE THE BOOK'],
    chest: [2, 16],
  },
  'delve-teahole': {
    id: 'shelf', kind: 'waves', title: 'The dry shelf',
    start: 'It’s the only dry floor in the place, and everything that lives here sleeps on it. A mat of root swings across the way north behind you. They’re awake.',
    done: 'That’s all of them. The roots hang slack, and beyond them you can hear the back of the waterfall.',
    box: [-26, -6, -15, 6], gate: { cells: line(-24, -9, -11), h: 7, ry: 0, style: 'portcullis' },
    waves: [[[-22, -3, 'marshmoth'], [-18, 3, 'marshmoth']], [[-24, 1, 'mangrovesnake'], [-17, -3, 'mangrovesnake'], [-20, 4, 'marshmoth']], [[-23, -2, 'gladelizard'], [-17, 2, 'mangrovesnake']]],
    waveSays: ['Two snakes come down off the ledge where they’d been pretending to be roots.', 'The one that owns the shelf has come back for it.'],
    clue: [-14, 4, 'A board, tied to a root with fishing line', 'HARO CAUGHT A 9 POUND BARB HERE WITH A LADDER\nTHE BIG LIZARD LIVES BEHIND THE WATER. HE’S HAD THE LADDER'],
    chest: [-18, 4],
  },
  'delve-boring': {
    id: 'bells', kind: 'levers', leverStyle: 'rope', title: 'Ringing up',
    start: 'The way down to the bore is shut with the Company’s safety gate, and a tin plate wired to it: MEN BELOW. At each corner of the workings a bell hangs on a rope.',
    done: 'Four bells, in the order for bringing a shift up. You can hear the count go down the bore. After a long time, from the bottom, somebody rings one back, and the gate lifts.',
    box: [-17, 1, 17, 20], gate: { cells: line(-5, 5, 22), h: 7, ry: 0, early: true },
    levers: [{ at: [-13, 2], label: 'Ring the stair bell', h: 5 }, { at: [13, 2], label: 'Ring the pump bell', h: 5 }, { at: [-13, 18], label: 'Ring the cart bell', h: 5 }, { at: [13, 18], label: 'Ring the face bell', h: 5 }],
    order: [3, 1, 2, 0], wrong: ['risen', 'fendamp'], how: 'Ring them up', wrongSays: 'That was the bell for going down. They come to see who’s starting.',
    clue: [-4, 4, 'The Company’s rules, on a tin plate', 'TO BRING A SHIFT UP:\nThe FACE rings first, for men leaving it.\nThen the PUMP, for the man who stops it.\nThen the CARTS.\nThe STAIR rings last, when the last man’s on it, and never before.\n\nScratched under it with a nail:\nJori went back for Pell. I’m going back for Jori.'],
    chest: [13, 6],
  },
  'delve-glass': {
    id: 'singing', kind: 'levers', leverStyle: 'glass', title: 'The singing room',
    start: 'A sheet of green glass has run down across the way north and set there. Four pillars of it stand in the room. You cough, and the smallest one coughs back.',
    done: 'The tallest pillar gives a note you feel in your teeth. The sheet across the way north takes it up, higher, and higher, and falls down in a heap.',
    box: [6, -27, 25, -10], gate: { cells: wall(5, -37, -25), h: 7, ry: Math.PI / 2, style: 'ice' },
    levers: [{ at: [10, -21], label: 'Strike the tall pillar', h: 2.4 }, { at: [20, -23], label: 'Strike the smallest pillar', h: 1.2 }, { at: [22, -15], label: 'Strike the tallest pillar', h: 3 }, { at: [13, -13], label: 'Strike the middling pillar', h: 1.8 }],
    order: [1, 3, 0, 2], wrong: ['glassback', 'glassback'], how: 'Strike them in tune', wrongSays: 'It’s a horrible noise. Two things that were asleep in the wall agree.',
    clue: [16, -12, 'Chalked on the floor by a glassblower from Cullet', 'Sing up to it. Little one first and then up and up, same as you’d warm your voice. Never the big one cold.\nIf you get it wrong don’t stand there. Dirk stood there.'],
    chest: [20, -19],
  },
};
