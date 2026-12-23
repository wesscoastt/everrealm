// Rooms in the dungeons (docs/DELVES.md; run by game/Rooms.ts): a stretch of the halls that shuts behind
// you and asks something before it lets you on. A gate (an iron portcullis over barrier blocks) seals the
// way out until the room's objective is met; then it rises, and the room's chest is there to open.
//
// Places are in the dungeon's own frame: (x, z) blocks from its origin, as its builder in world/sites.ts
// lays them out; heights are found on the floor at run time.

import { ESC } from './kell';
import { KB_HALLS } from '../world/morrow';
import { CORVO_HALLS, UNDERHILL } from '../world/ambry';
import { SERRA_ROOMS } from './serraDungeons';
import { SERRA_DELVE_ROOMS } from './serraDelves';

export type RoomKind = 'levers' | 'plates' | 'keeper' | 'waves' | 'carry' | 'gauntlet' | 'lock';

export interface RoomDef {
  id: string;
  kind: RoomKind;
  /** What the log says when it shuts on you, and when it lets you go. */
  title: string;
  start: string;
  done: string;
  /** The room's floor, in blocks from the dungeon's (rooms down a ramp sit lower). */
  f?: number;
  /** Standing in here starts the room: [x0, z0, x1, z1]. */
  box: [number, number, number, number];
  /**
   * The way on that shuts: the cells across it (only the open ones are filled), and which way it faces.
   * A portcullis (iron, or the Kilnfolk's brass) drops when the room starts and rises when it's done; hurdles (wattle panels wedged across
   * a cave) are there from the start and are pulled down flat when it's done; ice is there from the start
   * and breaks up.
   */
  gate: { cells: [number, number][]; h: number; ry: number; style?: 'portcullis' | 'brass' | 'hurdle' | 'ice'; early?: boolean };
  // (early: a portcullis that's down from the start, like hurdles and ice: a delve's way on to its champion)
  /** levers: where each is, what its label says, the order they go in (by index), and a wrong pull's punishment. */
  levers?: { at: [number, number]; label: string; h?: number }[];
  /** What the levers are: lamp hooks (lit), glass pillars (struck; h is each one's height), black slabs (laid back over a niche), or bell ropes (h: how far up the bell is). */
  leverStyle?: 'lamp' | 'glass' | 'slab' | 'rope';
  /** levers, in a room's own words: what the banner asks, and what the log says at a wrong one. */
  how?: string;
  wrongSays?: string;
  order?: number[];
  wrong?: string[];
  /** plates: where each is; each stays down this long after you step off; all down at once opens the gate. */
  plates?: [number, number][];
  hold?: number;
  /** keeper: the one that carries the gate's key, and who comes with them. */
  keeper?: { type: string; name: string; at: [number, number]; crew: [number, number, string][] };
  /** waves: who comes, wave by wave ([x, z, type] each), and what the log says as each after the first comes. */
  waves?: [number, number, string][][];
  waveSays?: string[];
  /**
   * carry: a thing to take up where it lies and carry to where it goes, the room starting when it's first
   * taken up. Struck while you carry it, you drop it, and must take it up again; while the room runs its
   * harriers come, one every so often, a few at a time ([x, z, type], in turn). from's floor is fromF
   * above the room's.
   */
  carry?: { thing: string; look?: 'pot' | 'bowl' | 'case'; from: [number, number]; fromF?: number; to: [number, number]; drop: string; again: string; harry: [number, number, string][]; every: number };
  /**
   * gauntlet: a chain to haul that lifts the gate for so many seconds, stones coming down along the way
   * between ([x, z, how far into the cycle each starts], every so many seconds, so wide), and the far
   * side of the gate: be in it while the gate's up and you're through.
   */
  gauntlet?: { chain: [number, number]; secs: number; stones: [number, number, number][]; r: number; every: number; past: [number, number, number, number]; haul: string; shut: string };
  /**
   * lock: brass wheels round a door, each turning while someone stands at it and for hold seconds after; while
   * every one turns at once the lock works, and it's open after work seconds of that (the time adds up, it isn't
   * lost when a wheel stops). The guard comes at the door the whole time, a few at once ([x, z, type] in turn,
   * one every so often). says: the log as each quarter of the lock goes over; known: said at the start when the
   * plans help (the heist's builders' book, and then the lock takes six tenths of the time).
   */
  lock?: { wheels: [number, number][]; hold: number; work: number; harry: [number, number, string][]; every: number; says: string[]; known: string };
  /** Shut until this boss of the run is down (the room waits behind its fight). */
  after?: number;
  /**
   * A heist's setup that does the room for you (data/dungeons.ts Heist: 'boat'): walk in with it and the room is
   * done at once, skipped (what the log says) instead of done, and boat shows where a barge waits.
   */
  skipWith?: 'boat';
  skipped?: string;
  boat?: [number, number];
  /** The room's chest. */
  chest: [number, number];
  /** A clue to read on the wall, if the room has one: [x, z, title, text]. */
  clue?: [number, number, string, string];
}

export interface DungeonRooms { origin: [number, number]; floor: number; rooms: RoomDef[] }

export const ROOMS: Record<string, DungeonRooms> = {
  ...SERRA_ROOMS,
  // Under the Hill, the raid (world/underhill.ts, origin UNDERHILL): henchmen take wheels and plates here, all but one
  'gd-underhill': {
    origin: [UNDERHILL.x, UNDERHILL.z], floor: UNDERHILL.f,
    rooms: [
      {
        id: 'engine', kind: 'lock', title: 'The deep engine', after: 0,
        start: 'Nobody has told the engine that Renzi’s gone. It’s still drawing, and the grille on the far side is chained to the drive shaft. There’s a wheel for each of the four valves. Shut them all together, before the rest of his shift get here.',
        done: 'The engine runs on for a few turns out of habit, and stops. It’s the first time this hall has been quiet in thirty years. The grille goes up.',
        box: [28, -9, 58, 9],
        gate: { cells: [[62, -1], [62, 0], [62, 1]], h: 6, ry: Math.PI / 2, style: 'brass', early: true },
        lock: {
          wheels: [[35, -6], [51, -6], [36, 7], [51, 7]],
          hold: 4, work: 24, every: 8,
          harry: [[30, -1, 'uh_stoker'], [30, 1, 'uh_fitter'], [30, 0, 'uh_stoker']],
          says: ['The first valve seats. The floor stops shaking under your left foot.', 'The second. The near boiler ticks as it cools.', 'The third. One more, and it’s only a room.'],
          known: '',
        },
        chest: [55, 4],
      },
      {
        id: 'clutch', kind: 'waves', title: 'The clutch',
        start: 'There are eggs in the gravel, and something small and quick has just run behind one. Then a lot of small quick things. There’s an iron hurdle across the way down, left by whoever got this far last time. It won’t shift with these on your back.',
        done: 'The last of them backs away into the walls. They aren’t dead, most of them. They’ve only decided you aren’t worth it. You get the hurdle down between you.',
        box: [62, 18, 82, 36],
        gate: { cells: [[70, 39], [71, 39], [72, 39], [73, 39], [74, 39]], h: 6, ry: 0, early: true },
        waves: [
          [[66, 33, 'uh_hatchling'], [78, 33, 'uh_hatchling'], [64, 28, 'uh_hatchling'], [80, 25, 'uh_hatchling']],
          [[68, 34, 'uh_brood'], [76, 34, 'uh_brood'], [64, 22, 'uh_hatchling'], [80, 31, 'uh_hatchling']],
          [[72, 34, 'uh_brood'], [66, 30, 'uh_brood'], [78, 28, 'uh_brood']],
        ],
        waveSays: ['Two of the big ones come up the passage to see what the noise is.', 'Three more. They’ve stopped being curious.'],
        chest: [64, 32],
      },
      {
        id: 'drifts', kind: 'plates', title: 'The three drifts',
        start: 'The Corvo split the drift here and set a counterweight at the end of each arm, so that no gang could open the last gate without the other two knowing. Three iron plates: one here, one up the north arm, one down the south. Someone has to be standing on each.',
        done: 'The third plate goes down, and you hear chain running in the rock on both sides. The gate lifts.',
        box: [114, 51, 130, 65],
        gate: { cells: [[132, 56], [132, 57], [132, 58], [132, 59], [132, 60]], h: 6, ry: Math.PI / 2, early: true },
        plates: [[122, 38], [122, 58], [122, 82]],
        hold: 14,
        chest: [127, 62],
      },
      {
        id: 'plate', kind: 'carry', title: 'The ship’s glass', after: 2,
        start: 'You get your arms round the plate of glass and lift it off the floor. It’s light, and it hums against your ribs. The green in the wall behind you starts to dim, and everything that was living on it turns round to see why.',
        done: 'You set the glass down in the mouth of the passage, a long way from the seam. The roots across the way north lose their hold on each other and fall down in a heap.',
        box: [140, 45, 170, 71],
        gate: { cells: [[152, 42], [153, 42], [154, 42], [155, 42], [156, 42]], h: 6, ry: 0, early: true },
        carry: {
          thing: 'the ship’s glass', look: 'case', from: [167, 58], to: [154, 46],
          drop: 'You’re struck, and the glass goes out of your arms. It doesn’t break. It sounds annoyed. Take it up again.',
          again: 'You have the glass again. Keep going.',
          harry: [[166, 54, 'uh_glassling'], [165, 63, 'uh_rootling'], [160, 50, 'uh_glassling']],
          every: 7,
        },
        chest: [143, 63],
      },
    ],
  },
  // Kingsbarrow (world/sites.ts buildKingsHalls: origin KB_HALLS)
  // The Corvo Job (world/sites.ts buildCorvoHalls: origin CORVO_HALLS; docs/HEIST.md, build step 5)
  'gd-corvo': {
    origin: [CORVO_HALLS.x, CORVO_HALLS.z], floor: CORVO_HALLS.f,
    rooms: [
      {
        id: 'vaultlock', kind: 'lock', title: 'The vault door', after: 1,
        start: 'Ottone Grisi’s keys are no use on this door. It opens the old way: four brass wheels round it, turned together and held there while the wards inside go over, one at a time. Upstairs, somebody has started ringing a bell.',
        done: 'The last ward goes over. Somewhere inside the door, bolts as thick as your arm slide back, and the inner grille winds up into the arch.',
        box: [80, -6, 93, 6],
        gate: { cells: [[98, -2], [98, -1], [98, 0], [98, 1], [98, 2]], h: 6, ry: Math.PI / 2, style: 'brass', early: true },
        lock: {
          wheels: [[89, -5], [89, 5], [93, -4], [93, 4]],
          hold: 6, work: 30, every: 8,
          harry: [[80, -2, 'dg_cvguard'], [80, 2, 'dg_cvhound'], [80, 0, 'dg_cvguard'], [80, -2, 'dg_cvlantern']],
          says: ['The first ward goes over inside the door, with a sound like a dropped bar.', 'The second ward. The bell upstairs is joined by another.', 'The third ward. One more.'],
          known: 'Abel Fyfe’s copy of the builders’ book has the lock drawn in it: which way each wheel goes, and how far. The wards will go over faster.',
        },
        chest: [84, 3],
      },
      // The getaway: the Watch at the vault, the chart carried down the bullion drain, the water gate on the river
      {
        id: 'bells', kind: 'waves', title: 'The bells', after: 2,
        start: 'The Warden is down, and every bell on Piazza Nova is going. There are boots on the counting house stair. The old bullion drain behind the Warden’s stool runs down to the river, and its grille winches up a turn at a time. Hold the vault while it does.',
        done: 'The last of them goes down, and the drain grille stands open. Somewhere above you, the Watch are breaking in the banking hall’s doors.',
        box: [101, -10, 125, 10],
        gate: { cells: [[111, 14], [112, 14], [113, 14], [114, 14], [115, 14]], h: 6, ry: 0, early: true },
        waves: [
          [[103, -2, 'dg_cvguard'], [103, 2, 'dg_cvguard']],
          [[103, 0, 'dg_cvhound'], [104, -3, 'dg_cvlantern'], [104, 3, 'dg_cvguard']],
        ],
        waveSays: ['More of them through the vault door: the second watch, the ones who were asleep upstairs, half of them without their boots.'],
        chest: [122, -5],
      },
      {
        id: 'chart', kind: 'carry', title: 'The chart', after: 2,
        start: 'You lift the chart out of the glass case, and the green stone with it. It is warm through the cloth. Down the drain with it to the river, and the Watch are coming down through the street gratings.',
        done: 'You set the case down at the far end of the cistern, and the grille across the drain beyond it lifts.',
        box: [111, 54, 115, 58],
        gate: { cells: [[111, 61], [112, 61], [113, 61], [114, 61], [115, 61]], h: 6, ry: 0, early: true },
        carry: {
          thing: 'the chart in its case', look: 'case', from: [121, 0], to: [113, 57],
          drop: 'You’re struck, and the case goes out of your arms and skids across the bricks. Take it up again.',
          again: 'You have the case again. Keep going.',
          harry: [[111, 30, 'dg_cvguard'], [115, 40, 'dg_cvhound'], [107, 47, 'dg_cvlantern'], [119, 53, 'dg_cvguard']],
          every: 9,
        },
        chest: [120, 46],
      },
      {
        id: 'watergate', kind: 'waves', title: 'The water gate',
        start: 'The drain comes out at the water gate under the Goldsmiths’ Bridge, and the Watch got here first: lanterns on the quay, and the grille across the river mouth down.',
        done: 'The grille over the river mouth winds up. Beyond it is the Lisse, black and fast, and the steps up to the bridge.',
        skipWith: 'boat', boat: [113, 104],
        skipped: 'The drain comes out at the water gate under the Goldsmiths’ Bridge, and there is the Woad House barge under the arch, low and blue under its tarpaulin, with one of Brecht’s men on the pole. The Watch are up on the bridge, looking at the wrong water.',
        box: [103, 82, 123, 96],
        gate: { cells: [[111, 99], [112, 99], [113, 99], [114, 99], [115, 99]], h: 6, ry: 0, early: true },
        waves: [
          [[108, 94, 'dg_cvguard'], [118, 94, 'dg_cvguard'], [113, 96, 'dg_cvlantern']],
          [[106, 88, 'dg_cvhound'], [120, 88, 'dg_cvhound'], [113, 95, 'dg_cvguard'], [113, 92, 'dg_cvlantern']],
        ],
        waveSays: ['More come down the arch steps from the bridge, and they’ve brought the dogs.'],
        chest: [106, 92],
      },
    ],
  },
  'gd-kingsbarrow': {
    origin: [KB_HALLS.x, KB_HALLS.z], floor: KB_HALLS.f,
    rooms: [
      {
        id: 'niches', kind: 'levers', leverStyle: 'slab', title: 'The Long Barrow',
        start: 'A grille of black iron comes down at the end of the Long Barrow. The niches down both walls are empty, the guard in them up and gone, and their black slabs broken on the floor. Four are still whole.',
        done: 'The fourth slab goes back over its niche, and the grille at the end of the barrow lifts. Somewhere down the gallery, something that was walking lies down.',
        box: [12, -4, 44, 4],
        gate: { cells: [[45, -4], [45, -3], [45, -2], [45, -1], [45, 0], [45, 1], [45, 2], [45, 3], [45, 4]], h: 9, ry: Math.PI / 2 },
        levers: [
          { at: [15, -4], label: 'Lay the black over the harper\'s niche' },
          { at: [24, 4], label: 'Lay the black over the king\'s own man\'s niche' },
          { at: [33, -4], label: 'Lay the black over the horse-thane\'s niche' },
          { at: [39, 4], label: 'Lay the black over the shield-bearer\'s niche' },
        ],
        order: [1, 3, 2, 0],
        wrong: ['dg_barrowdead', 'dg_barrowdead'],
        clue: [13, 3, 'Edda Rusk\'s copy of the roll', 'Copied from the Gatekeepers\' oldest roll for whoever goes down there. E. Rusk\n\nTHE KING\'S GUARD AS THEY WERE LAID, NEAREST HIM FIRST:\nHis own man.\nHis shield-bearer.\nThe thane of his horses.\nHis harper, last, by the door, so the king would hear him go.\n\nThey were laid in that order and the black went over them in that order. Do it any other way and the barrow will think you are robbing it.'],
        chest: [42, -3],
      },
      {
        id: 'kneeling', kind: 'waves', title: 'The round hall',
        start: 'A grille drops across the Black Stair behind the round hall. The dead kneeling in rows round the walls lift their heads, one row at a time.',
        done: 'The last row goes back down on its knees, and stays there. The grille over the Black Stair rises.',
        box: [83, 19, 103, 39],
        gate: { cells: [[90, 17], [91, 17], [92, 17], [93, 17], [94, 17], [95, 17], [96, 17]], h: 8, ry: 0 },
        waves: [
          [[86, 22, 'dg_barrowdead'], [100, 22, 'dg_barrowdead']],
          [[86, 36, 'dg_barrowdead'], [100, 36, 'dg_wight'], [93, 39, 'dg_barrowdead']],
          [[84, 29, 'dg_wight'], [102, 29, 'dg_wight'], [86, 22, 'dg_barrowdead'], [100, 36, 'dg_barrowdead']],
        ],
        waveSays: ['The second row gets up off its knees.', 'The last row, the king\'s own, with their swords still in their hands.'],
        chest: [99, 37],
      },
    ],
  },
  // The Escapement (world/sites.ts buildEscapement: origin data/kell.ts ESC)
  'gd-escapement': {
    origin: [ESC.x, ESC.z], floor: ESC.f,
    rooms: [
      {
        id: 'treadles', kind: 'plates', title: 'The Gearhall treadles',
        start: 'A brass grille drops across the far end of the Gearhall. Three treadles in the floor, a long way apart: the night winders\' way of opening it, one man to a treadle.',
        done: 'The third treadle goes down with the other two still down. The wheels along the walls take up, and the grille winds up into the roof.',
        box: [12, -4, 40, 4],
        gate: { cells: [[45, -4], [45, -3], [45, -2], [45, -1], [45, 0], [45, 1], [45, 2], [45, 3], [45, 4]], h: 9, ry: Math.PI / 2, style: 'brass' },
        plates: [[14, 0], [29, -3], [43, 2]],
        hold: 7,
        chest: [40, -3],
      },
      {
        id: 'boilerdeep', kind: 'waves', title: 'The Boiler Deep',
        start: 'The way east shuts with a bang of brass. Down in the pit the boiler\'s fire comes up white, and the Works\' brass men climb off their line to see to whoever is in the Deep.',
        done: 'The fire in the pit drops back to red. Something in the wall lets go, and the brass door east swings open under its own weight.',
        box: [47, 20, 67, 39],
        gate: { cells: [[70, 27], [70, 28], [70, 29], [70, 30], [70, 31]], h: 6, ry: Math.PI / 2, style: 'brass' },
        waves: [
          [[49, 24, 'dg_spring'], [65, 34, 'dg_spring']],
          [[57, 19, 'dg_boiler'], [49, 34, 'dg_warder'], [65, 24, 'dg_spring']],
          [[57, 39, 'dg_boiler'], [49, 24, 'dg_warder'], [65, 24, 'dg_warder'], [65, 34, 'dg_spring']],
        ],
        waveSays: ['The safety valves go, and the steam brings a scald up out of the pit with it.', 'The last of the line, all at once. The boiler\'s gauge is in the red and staying there.'],
        chest: [62, 37],
      },
      {
        id: 'winder', kind: 'keeper', title: 'The winder\'s stair',
        start: 'A grille closes the last stretch to the Escapement. The night winder has its key on a chain round his neck, and he is not going to hand it over.',
        done: 'The winder\'s key fits the grille. It goes up a tooth at a time, ticking.',
        box: [90, 4, 96, 16],
        gate: { cells: [[90, 1], [91, 1], [92, 1], [93, 1], [94, 1], [95, 1], [96, 1]], h: 8, ry: 0, style: 'brass' },
        keeper: { type: 'dg_warder', name: 'The night winder', at: [93, 8], crew: [[91, 13, 'dg_spring'], [95, 13, 'dg_spring']] },
        chest: [95, 5],
      },
    ],
  },
  // Under the Kettle (world/sites.ts buildUnderKettle: origin 712, 1990, floor 40)
  'gd-kettle': {
    origin: [712, 1990], floor: 40,
    rooms: [
      {
        id: 'den', kind: 'waves', title: 'The wolves\' den',
        start: 'The crawl opens into the den, and the shepherds have been here first: hurdles wedged across the north passage, to pen the wolves in. You\'re in the pen with them.',
        done: 'The last of them goes down in the straw. The hurdles across the north passage come away when you pull, the withies brittle with frost.',
        box: [27, -6, 41, 6],
        gate: { cells: [[31, -9], [32, -9], [33, -9], [34, -9], [35, -9], [36, -9]], h: 4, ry: 0, style: 'hurdle' },
        waves: [
          [[30, 6, 'frostwolf'], [38, 6, 'frostwolf']],
          [[24, 0, 'moorwolf'], [42, 4, 'frostwolf'], [42, -4, 'frostwolf']],
          [[30, -6, 'frostwolf'], [38, -6, 'moorwolf'], [24, 2, 'frostwolf'], [42, 0, 'frostwolf']],
        ],
        waveSays: ['More of them, out of the crawls in the back wall. The pack was bigger than the shepherds thought.', 'The rest of the pack, all at once. One of them is wearing a shepherd\'s collar bell.'],
        chest: [40, 5],
      },
      {
        id: 'glassdrift', kind: 'levers', leverStyle: 'glass', title: 'The singing drift',
        f: -8,
        start: 'Ice has grown right across the way down to the heart, thick as a door. Four pillars of glass stand in the drift, and when you brush one the ice hums back.',
        done: 'The smallest pillar rings, the ice across the way answers it, and a crack runs up it floor to roof. It falls in pieces.',
        box: [66, 2, 78, 10],
        gate: { cells: [[70, 13], [71, 13], [72, 13], [73, 13], [74, 13]], h: 5, ry: 0, style: 'ice' },
        levers: [
          { at: [68, 4], label: 'Strike the middling pillar', h: 1.8 },
          { at: [76, 4], label: 'Strike the tallest pillar', h: 3.0 },
          { at: [68, 8], label: 'Strike the smallest pillar', h: 1.2 },
          { at: [76, 8], label: 'Strike the tall pillar', h: 2.4 },
        ],
        order: [1, 3, 0, 2],
        wrong: ['shardjelly', 'shardjelly'],
        clue: [70, 3, 'Scratched in the ice wall', 'Struck them all. Wrong order and the jellies come up out of the floor.\nRight order is biggest first, down to the smallest. The ice by the heart rings back and cracks.\nTook us four goes.\nDai Prosser, Michaelmas'],
        chest: [74, 9],
      },
      {
        id: 'firepot', kind: 'carry', title: 'The shepherds\' fire-pot',
        start: 'The fire-pot is heavier than it looks, and the coals in it are still live under the ash. Back in the crawls a wolf has smelt the smoke.',
        done: 'You set the pot down against the ice and blow on it. The coals come up red, the ice across the ramp sweats and slumps, and comes away in sheets.',
        box: [21, -31, 45, -17],
        gate: { cells: [[44, -28], [44, -27], [44, -26], [44, -25]], h: 5, ry: Math.PI / 2, style: 'ice' },
        carry: {
          thing: 'the fire-pot', from: [21, -25], to: [43, -26],
          drop: 'The wolf\'s weight takes you off your feet and the pot goes down, coals and all. They\'re still live. Take it up again.',
          again: 'You get the pot up again, and scrape the coals back in with your boot.',
          harry: [[24, -29, 'frostwolf'], [40, -19, 'frostwolf'], [22, -20, 'moorwolf'], [36, -30, 'frostwolf']],
          every: 7,
        },
        clue: [41, -29, 'Chalked on the rock by the ramp', 'Ice right across the way down since the March frost. Fire takes it, we found.\nThe shepherds\' fire-pot is in Brack\'s cave, where he dragged it. Carry it here and set it to the ice.\nThe wolves come for the smoke. If one has you over you\'ll drop it, and then you go back for it.\nD. P.'],
        chest: [40, -29],
      },
    ],
  },
  // The Old Man's Workings (world/sites.ts buildOldMan: origin 208, -60, floor 5)
  'gd-oldman': {
    origin: [208, -60], floor: 5,
    rooms: [
      {
        id: 'lamproom', kind: 'levers', title: 'The lamp room',
        start: 'The gate into Number Four drops behind the ladder. Four lamp hooks on the walls, every one cold. A board by the ladder lists the shifts.',
        done: 'The fourth lamp catches, and somewhere above the gallery a counterweight drops. The gate into Number Four rises.',
        box: [2, -3, 8, 3],
        gate: { cells: [[10, -2], [10, -1], [10, 0], [10, 1], [10, 2]], h: 5, ry: Math.PI / 2 },
        levers: [
          { at: [3, -2], label: 'Light the first lamp hook' },
          { at: [4, 2], label: 'Light the second lamp hook' },
          { at: [6, -2], label: 'Light the third lamp hook' },
          { at: [7, 2], label: 'Light the fourth lamp hook' },
        ],
        order: [1, 3, 0, 2],
        wrong: ['dg_rustback', 'dg_rustback'],
        clue: [2, 3, 'The shift board', 'NUMBER FOUR. LAMPS LIT BY SHIFT, IN THIS ORDER:\nTHE DAY MEN (second hook)\nTHE NIGHT MEN (fourth hook)\nTHE BOYS (first hook)\nTHE FOREMAN (third hook)\n\nA lamp lit out of turn and the gate stays down. H. Dunmore\n\nUnder it, in pencil: "and wakes whatever is eating the props"'],
        chest: [5, 0],
      },
      {
        id: 'roof', kind: 'gauntlet', title: 'Number Four\'s roof',
        start: 'A grille drops across the far end of the gallery. The props here are eaten hollow, and the roof is coming down in pieces. By the ladder hangs the chain that hauls the far grille up on its counterweight.',
        done: 'You\'re under the grille and through. Behind you a prop gives and a slab of the roof comes down across the counterweight\'s well, and the grille stays up, jammed.',
        box: [11, -2, 29, 2],
        gate: { cells: [[31, -2], [31, -1], [31, 0], [31, 1], [31, 2]], h: 5, ry: Math.PI / 2 },
        gauntlet: {
          chain: [12, 2], secs: 8, every: 3, r: 1.8, past: [32, -3, 36, 3],
          stones: [[15, -1, 0], [18, 1, 0.6], [21, 0, 1.2], [24, -1, 1.8], [27, 1, 2.4]],
          haul: 'You haul the chain down hand over hand, and at the far end of the gallery the grille goes up. The counterweight is already coming back down. Run.',
          shut: 'The counterweight touches bottom and the far grille drops. Back to the chain.',
        },
        clue: [11, -2, 'Chalked on a prop', 'CHAIN LIFTS THE FAR GRILLE. WEIGHT TAKES 8 COUNT TO COME DOWN. WATCH THE ROOF WHERE IT DUSTS.\nDon\'t stand under the dust. H.D.'],
        chest: [28, -1],
      },
      {
        id: 'lookout', kind: 'keeper', title: 'Number Four\'s end',
        start: 'A grille drops across the drift to the north. The night shift\'s lookout has its key on his belt, and he has seen you.',
        done: 'The lookout\'s key turns in the grille, stiff with rust, and it lifts.',
        box: [32, -5, 45, 5],
        gate: { cells: [[33, -7], [34, -7], [35, -7], [36, -7], [37, -7], [38, -7]], h: 5, ry: 0 },
        keeper: { type: 'dg_lampman', name: 'The night shift\'s lookout', at: [36, -3], crew: [[34, 3, 'dg_nightman']] },
        chest: [44, -3],
      },
      {
        id: 'drift', kind: 'plates', title: 'The hatchlings\' drift',
        start: 'A grille comes down across the way to the old man. Three flagstones in the floor are worn smooth: the night shift\'s plates. Each one stays down a little while after you step off it.',
        done: 'The third plate goes down while the first two are still down, and the grille grinds up into the rock.',
        box: [66, 0, 78, 8],
        gate: { cells: [[70, 11], [71, 11], [72, 11], [73, 11], [74, 11], [75, 11], [76, 11]], h: 5, ry: 0 },
        plates: [[67, 2], [77, 2], [72, 7]],
        hold: 5,
        chest: [69, 7],
      },
    ],
  },
};

// ---------------------------------------------------------------- The delves' rooms
// One room each, before the champion (world/sites.ts buildUnderworks): in the west cave, or the west
// vault of a built delve, with the gate across the way east to the champion shut from the start. Places
// are from the delve's middle, on its floor; the gate's cells are a line across the neck at x 7, and
// only the ones open at run time are filled (game/Activities.ts).
const NECK: [number, number][] = [-2, -1, 0, 1, 2, 3, 4, 5, 6].map((z) => [7, z]);
const CAVE_BOX: [number, number, number, number] = [-19, -5, -9, 5];
const VAULT_BOX: [number, number, number, number] = [-16, -5, -10, 5];

export const DELVE_ROOMS: Record<string, RoomDef> = {
  ...SERRA_DELVE_ROOMS,
  'delve-hollow': {
    id: 'larder', kind: 'waves', title: 'The honey larder',
    start: 'The west hollow is Honeyjaw\'s larder: wild comb packed into the roots, and the smell of it brings everything in the Amberwold. Roots grow down across the way east as you watch.',
    done: 'The last of them goes down in the honey. The roots across the way east sag, and part, and somewhere ahead something big turns over in its sleep.',
    box: CAVE_BOX,
    gate: { cells: NECK, h: 4, ry: Math.PI / 2, style: 'hurdle' },
    waves: [
      [[-17, -3, 'leafback'], [-11, 3, 'lampmoth']],
      [[-18, 2, 'amberlynx'], [-12, -4, 'lampmoth'], [-16, 4, 'leafback']],
      [[-19, 0, 'amberlynx'], [-10, -3, 'amberlynx'], [-14, 4, 'lampmoth']],
    ],
    waveSays: ['A lynx comes in down a root, after the moths, or after you.', 'The big ones last, a pair of lynxes that have been fat on this larder all summer.'],
    chest: [-17, -3],
  },
  'delve-liftgallery': {
    id: 'pins', kind: 'levers', title: 'The winch-pins',
    start: 'An iron grille is down across the gallery east, and its chain runs back through four winch-pins in the walls of the west working, the way the Assembly\'s cutters left it. They pulled them in an order.',
    done: 'The fourth pin comes out with a crack, and the grille east winds up into the roof.',
    box: CAVE_BOX,
    gate: { cells: NECK, h: 5, ry: Math.PI / 2, early: true },
    levers: [
      { at: [-15, -5], label: 'Pull the pin by the white face' },
      { at: [-13, 4], label: 'Pull the pin by the cart' },
      { at: [-19, 0], label: 'Pull the pin at the end of the working' },
      { at: [-10, -4], label: 'Pull the pin by the way out' },
    ],
    order: [2, 0, 3, 1],
    wrong: ['liftmoth', 'liftmoth'],
    clue: [-18, -1, 'Chalked on a prop', 'PINS OUT: FAR END, THE FACE, BY THE DOOR, THE CART.\nAny other way and the white lets go.\nCutter A. Oms'],
    chest: [-15, 4],
  },
  'delve-pumphouse': {
    id: 'sluice', kind: 'waves', title: 'The open sluice',
    start: 'The west hall is the pump house\'s old sluice, its gates rusted open, and as you come in the marsh starts to come in after you. Everything that lives in the sawgrass comes with it. An iron grate drops across the way east.',
    done: 'The last of them goes down in the green water. The sluice gates groan shut on their own, the water drains away, and the grate across the way east lifts.',
    box: VAULT_BOX,
    gate: { cells: NECK, h: 4, ry: Math.PI / 2 },
    waves: [
      [[-14, -3, 'glim'], [-11, 3, 'marshmoth']],
      [[-15, 2, 'gladelizard'], [-11, -4, 'glim'], [-13, 4, 'marshmoth']],
      [[-15, 0, 'gladelizard'], [-11, -3, 'gladelizard'], [-13, 4, 'glim']],
    ],
    waveSays: ['A marsh lizard comes in with the water, slow and heavy.', 'The big ones last: two lizards that have been living in the sump.'],
    chest: [-15, 4],
  },
  'delve-tallycut': {
    id: 'tally', kind: 'plates', title: 'The tally stones',
    start: 'A door of black-stained planks is barred across the cut east. In the floor of the west working are three tally stones, worn hollow where the diggers stood to be counted at the end of a shift. The door was the foreman\'s: it opened when the shift stood its count.',
    done: 'The third stone goes down with the others still down. Somewhere a bell that isn\'t there rings once, and the bar on the door east lifts.',
    box: VAULT_BOX,
    gate: { cells: NECK, h: 4, ry: Math.PI / 2, early: true },
    plates: [[-16, -4], [-11, 0], [-16, 4]],
    hold: 6,
    chest: [-12, -4],
  },
  'delve-grotto': {
    id: 'lamps', kind: 'levers', title: 'The wreckers\' signal',
    start: 'A gate of ship\'s timbers is barred across the grotto east, and four lamps hang dark round the west cave on hooks. The wreckers light them in an order when a boat comes in: that\'s the signal, and that\'s what opens the gate.',
    done: 'The fourth lamp catches. Somewhere behind the timbers a bar is lifted, and the gate east swings in on its rope.',
    box: CAVE_BOX,
    gate: { cells: NECK, h: 5, ry: Math.PI / 2, early: true },
    levers: [
      { at: [-15, -5], label: 'Light the lamp by the casks' },
      { at: [-13, 4], label: 'Light the lamp on the ladder' },
      { at: [-19, 0], label: 'Light the high lamp at the back' },
      { at: [-10, -4], label: 'Light the lamp by the sea door' },
    ],
    order: [2, 0, 3, 1],
    wrong: ['keywrecker', 'mangrovecrab'],
    clue: [-18, -1, 'A scrap of sailcloth nailed to a timber', 'HIGH LAMP FIRST. THEN THE CASKS. THEN THE SEA DOOR. LADDER LAST.\nGet it wrong and the lads come down to see who\'s lighting their lamps.'],
    chest: [-15, 4],
  },
  'delve-runners': {
    id: 'tally', kind: 'waves', title: 'The tally room',
    start: 'The west cave is where the runners count the casks in off the boats, a plank table with the tally book still open on it. As you come in a bell rings somewhere up in the stores, and a grille drops across the way east.',
    done: 'The last of them goes down across the tally table. Nobody rings the bell again, and the grille across the way east rattles up.',
    box: CAVE_BOX,
    gate: { cells: NECK, h: 4, ry: Math.PI / 2 },
    waves: [
      [[-14, -3, 'blackrunner'], [-11, 3, 'terracejackal']],
      [[-16, 2, 'blackrunner'], [-12, -4, 'blackrunner'], [-13, 4, 'terracejackal']],
      [[-16, 0, 'blackrunner'], [-12, -3, 'blackrunner'], [-14, 4, 'blackrunner']],
    ],
    waveSays: ['More of them, down from the stores with their knives out.', 'The last of the runners, and they know they\'ve nowhere else to go.'],
    chest: [-15, 4],
  },
  'delve-reavers': {
    id: 'valves', kind: 'plates', title: 'The cistern\'s three valves',
    start: 'A sluice gate of old Assembly iron stands shut across the way east. In the floor of the west hall are three valve stones, each marked with a well: the cistern\'s own valves, and they open the gate only when all three are down at once.',
    done: 'The third valve goes down with the others still down. Somewhere under the floor water moves for the first time in years, and the sluice gate ratchets up.',
    box: VAULT_BOX,
    gate: { cells: NECK, h: 4, ry: Math.PI / 2, early: true },
    plates: [[-15, -4], [-11, 0], [-15, 4]],
    hold: 6,
    chest: [-12, -4],
  },
  'delve-foldbarrow': {
    id: 'herdsmen', kind: 'plates', title: 'The herdsmen\'s stones',
    start: 'A slab of the black stands across the way east. Three worn stones in the floor of the west vault are cut with a crook, a horn and a fleece: where the Herd-Thane\'s three herdsmen stood to open it, together.',
    done: 'The third stone goes down with the other two still down. The black slab grinds aside, and the cold comes up out of the dark beyond it.',
    box: VAULT_BOX,
    gate: { cells: NECK, h: 4, ry: Math.PI / 2, early: true },
    plates: [[-16, -5], [-10, -5], [-13, 5]],
    hold: 6,
    chest: [-15, 4],
  },
  'delve-badger': {
    id: 'litter', kind: 'waves', title: 'The old boar\'s litter',
    start: 'The west cave is where the old boar\'s litter lies up, and they come out of the side crawls one after another to see you off.',
    done: 'The last of the litter goes down. Back by the hurdles something heavy shoulders into them, and they go over flat, pushed from the other side. The old boar is coming.',
    box: CAVE_BOX,
    gate: { cells: NECK, h: 4, ry: Math.PI / 2, style: 'hurdle' },
    waves: [
      [[-17, -3, 'boar'], [-11, 3, 'boar']],
      [[-18, 2, 'roadwolf'], [-12, -4, 'boar'], [-16, 4, 'boar']],
      [[-19, 0, 'boar'], [-10, -3, 'roadwolf'], [-14, 4, 'boar'], [-13, -5, 'roadwolf']],
    ],
    waveSays: ['More of them, and a roadwolf that has been living off what the boars leave.', 'The last of the litter, the big ones, all at once.'],
    chest: [-17, -3],
  },
  'delve-culvert': {
    id: 'sluice', kind: 'plates', title: 'The sluice boards',
    start: 'The sluice gate east is down, and the water behind it seeps round your boots. Three boards in the floor of the west vault work it; the culvert-keepers stood on them together.',
    done: 'The third board goes down with the other two still down. Chains run in the walls, and the sluice gate winds up out of the water.',
    box: VAULT_BOX,
    gate: { cells: NECK, h: 4, ry: Math.PI / 2, early: true },
    plates: [[-16, -5], [-10, -5], [-13, 5]],
    hold: 6,
    chest: [-15, 4],
  },
  'delve-smugglers': {
    id: 'signal', kind: 'levers', title: 'The signal lamps',
    start: 'An iron grating is down across the way to the cache, and four lamp hooks hang cold round the west cave: the signal that told the boats it was safe to come in.',
    done: 'The fourth lamp takes, and somewhere a weight drops. The grating across the way east lifts, the way it did for every boat that saw the right lights.',
    box: CAVE_BOX,
    gate: { cells: NECK, h: 5, ry: Math.PI / 2, early: true },
    levers: [
      { at: [-15, -5], label: 'Light the lamp on the north wall' },
      { at: [-13, 4], label: 'Light the lamp by the water' },
      { at: [-19, 0], label: 'Light the lamp at the far west end' },
      { at: [-9, -1], label: 'Light the lamp by the passage' },
    ],
    order: [1, 0, 3, 2],
    wrong: ['crab', 'brinejelly'],
    clue: [-18, -3, 'A page out of Jem Coker\'s book', 'THE LIGHT FOR THE BOATS\nBy the water first, so it shows low on the sea.\nThen the north wall.\nThen the one by the passage.\nThe far west last.\nAny other way and the lads at the cache will take it for the excise and bar the grating.\nJ. C.'],
    chest: [-17, -3],
  },
  'delve-tinner': {
    id: 'adit', kind: 'gauntlet', title: 'The bad roof',
    start: 'An iron grille is down across the adit east. The props between here and there are rotten through, and the roof comes down where they used to stand. The grille\'s chain hangs in the west cave.',
    done: 'You\'re through the grille. Behind you a prop goes, and the roof comes down across the counterweight\'s well and wedges the grille up.',
    box: CAVE_BOX,
    gate: { cells: NECK, h: 5, ry: Math.PI / 2, early: true },
    gauntlet: {
      chain: [-17, -3], secs: 9, every: 2.5, r: 1.8, past: [8, -1, 12, 5],
      stones: [[-9, 0, 0], [-5, 1, 0.5], [-1, 0, 1.0], [2, 2, 1.5], [5, 1, 2.0]],
      haul: 'You haul the chain down, and away east the grille rattles up. The counterweight is coming back down already. Run, and watch the roof where it dusts.',
      shut: 'The weight touches bottom and the grille drops. Back to the chain.',
    },
    clue: [-18, -1, 'Chalked on a prop', 'CHAIN HERE LIFTS THE EAST GRILLE. YOU HAVE ABOUT NINE COUNT.\nThe roof is bad all the way. Where it dusts, it falls.\nW. Treloar'],
    chest: [-15, 4],
  },
  'delve-seep': {
    id: 'pillars', kind: 'levers', leverStyle: 'glass', title: 'The seep\'s glass',
    start: 'Ice has grown right across the way east. Four pillars of glass stand in the west cave, and the ice hums back when you brush past one.',
    done: 'The tallest pillar rings last and longest. The ice across the way east answers it, cracks top to bottom and falls in pieces.',
    box: CAVE_BOX,
    gate: { cells: NECK, h: 5, ry: Math.PI / 2, style: 'ice' },
    levers: [
      { at: [-17, -3], label: 'Strike the tall pillar', h: 2.4 },
      { at: [-11, -3], label: 'Strike the smallest pillar', h: 1.0 },
      { at: [-17, 3], label: 'Strike the tallest pillar', h: 3.0 },
      { at: [-11, 3], label: 'Strike the middling pillar', h: 1.6 },
    ],
    order: [1, 3, 0, 2],
    wrong: ['shardjelly', 'shardjelly'],
    clue: [-19, 0, 'Scratched in the ice', 'Not like the Kettle. Here the glass wants the small ones first, up to the big one.\nGot it the Kettle way and the floor came up at us.\nD. P.'],
    chest: [-14, 4],
  },
  'delve-glimmer': {
    id: 'warden', kind: 'keeper', title: 'The frozen key',
    start: 'The way east is iced over, and set in the ice is a lock of old black iron. The rimewight that walks the west cave has the key frozen into its fist.',
    done: 'You break the key out of the rimewight\'s fist and put it to the lock. The ice round it goes white and splits, and comes down in slabs.',
    box: CAVE_BOX,
    gate: { cells: NECK, h: 5, ry: Math.PI / 2, style: 'ice' },
    keeper: { type: 'rimewight', name: 'The Glimmer\'s warden', at: [-14, 0], crew: [[-17, -3, 'icewolf'], [-11, 3, 'icewolf']] },
    chest: [-17, -3],
  },
  'delve-gullery': {
    id: 'colony', kind: 'waves', title: 'The colony',
    start: 'A grating the egg-takers put up is down across the way east. The west cave\'s roof is black with bats, and as you come in the whole colony comes down.',
    done: 'The last of them goes back up into the dark and stays there. The egg-takers\' grating has a pin through it and nothing else, and the pin comes out.',
    box: CAVE_BOX,
    gate: { cells: NECK, h: 5, ry: Math.PI / 2, early: true },
    waves: [
      [[-17, -3, 'cavebat'], [-11, 3, 'cavebat'], [-14, 0, 'cavebat']],
      [[-18, 2, 'cavebat'], [-12, -4, 'brinejelly'], [-16, 4, 'cavebat'], [-10, 0, 'cavebat']],
      [[-19, 0, 'cavebat'], [-10, -3, 'cavebat'], [-14, 4, 'brinejelly'], [-13, -5, 'cavebat'], [-16, -2, 'cavebat']],
    ],
    waveSays: ['More of them out of the roof, and something wet comes up out of the floor with them.', 'The rest of the colony, all at once, close enough that you can feel the wings.'],
    chest: [-17, 3],
  },
  'delve-shiphowe': {
    id: 'tally', kind: 'keeper', title: 'The tallyman’s key',
    start: 'A portcullis of new iron, bolted into the old ship’s timbers, shuts the way east to the hold. The runners’ tallyman keeps its key on a cord round his neck, with his tally sticks.',
    done: 'The tallyman’s key turns, and the portcullis winds up into the ship’s ribs. Beyond it the cold comes up blue out of the hold.',
    box: VAULT_BOX,
    gate: { cells: NECK, h: 4, ry: Math.PI / 2, early: true },
    keeper: { type: 'strandheavy', name: 'Snorri Lamb, the tallyman', at: [-13, 0], crew: [[-16, -4, 'strandheavy'], [-11, 4, 'keywrecker']] },
    clue: [-16, 4, 'Runes cut in a rib of the ship', 'HERE LIES ASK THE FIRST, WHO BROUGHT THE SHIPS SOUTH WHEN THE KINGDOM FELL.\nSomebody has scratched under it, in fresh marks: 40 CASES IN. 12 OUT. DON’T TOUCH THE JARL.'],
    chest: [-15, -4],
  },
  'delve-hob': {
    id: 'cream', kind: 'carry', title: 'The hob\'s cream',
    start: 'The bowl is old turned wood, cream to the brim, none of it spilt, as if someone fills it every night. Roots have grown right across the way east since you came in.',
    done: 'You set the bowl on the flat stone by the roots. For a while nothing happens. Then the roots draw back into the walls, slow as a tide, and the way east is open.',
    box: VAULT_BOX,
    gate: { cells: NECK, h: 4, ry: Math.PI / 2, style: 'hurdle' },
    carry: {
      thing: 'the hob\'s bowl', look: 'bowl', from: [-15, 3], to: [5, 0],
      drop: 'You go down hard and the bowl with you, but it lands upright and hardly a drop is gone. Take it up again.',
      again: 'You take the bowl up again, in both hands this time.',
      harry: [[-13, -4, 'thornwolf'], [-3, 3, 'sporejelly'], [-16, 0, 'thornwolf']],
      every: 8,
    },
    clue: [-16, -4, 'Cut in a stone by the door', 'CREAM FOR THE HOB ON THE STONE BY HIS DOOR\nAND HE\'LL LET YOU BY AS HE LET US BEFORE'],
    chest: [-11, -4],
  },
};
