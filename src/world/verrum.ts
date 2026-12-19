/**
 * Verrum, the old city in the warm south (docs/SERRA_CITIES.md): the Old Dominion's seat, laid out as a grid inside a
 * square wall. Its ground, its streets and where its great buildings stand. World coordinates. The builders are in
 * world/sites.ts under "Verrum".
 *
 * Two great streets cross in the middle: the Long Street north to south and the Cross Street east to west, each
 * with a gate where it meets the wall. Lanes run parallel to them every 29 blocks, and the blocks of houses (the
 * Dominion called them islands) stand square between. The Forum fills four islands where the great streets cross,
 * the Basilica across its north end, the old temple at its south end.
 */
const smooth = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Where the Long Street and the Cross Street cross, in the middle of the Forum. */
export const VERRUM = { x: 1900, z: 8000 };
/** The city's level: its streets are paved at this height (the paving's top block is a step under it). */
export const VERRUM_Y = 27;
/** The wall's outer faces. */
export const VERRUM_X0 = 1780, VERRUM_X1 = 2020, VERRUM_Z0 = 7880, VERRUM_Z1 = 8120;
/** The wall's thickness, and its height over the street. */
export const WALL_T = 3, WALL_H = 9;
/** The lanes' lines, every 29 blocks: the great streets on the middle one, a lane inside the wall on the outer ones. */
export const GRID = 29;
export const LANES_X = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((k) => VERRUM.x + k * GRID);
export const LANES_Z = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((k) => VERRUM.z + k * GRID);
/** A great street's half-width (nine blocks across) and a lane's (five). */
export const GREAT_HW = 4, LANE_HW = 2;

/** Which street a cell is on: 'great' (the Long or the Cross Street), 'lane', or null (inside an island). */
export function streetAt(x: number, z: number): 'great' | 'lane' | null {
  if (Math.abs(x - VERRUM.x) <= GREAT_HW || Math.abs(z - VERRUM.z) <= GREAT_HW) return 'great';
  for (const l of LANES_X) if (Math.abs(x - l) <= LANE_HW) return 'lane';
  for (const l of LANES_Z) if (Math.abs(z - l) <= LANE_HW) return 'lane';
  return null;
}

/** An island (a block of houses between lanes): its column and row from the north-west, and its inside edges. */
export interface Island { col: number; row: number; x0: number; z0: number; x1: number; z1: number }
export function islandAt(x: number, z: number): Island | null {
  if (streetAt(x, z)) return null;
  const col = LANES_X.findIndex((l, i) => i < LANES_X.length - 1 && x > l && x < LANES_X[i + 1]);
  const row = LANES_Z.findIndex((l, i) => i < LANES_Z.length - 1 && z > l && z < LANES_Z[i + 1]);
  if (col < 0 || row < 0) return null;
  const hw = (k: number) => (k === 4 ? GREAT_HW : LANE_HW);
  return { col, row, x0: LANES_X[col] + hw(col) + 1, z0: LANES_Z[row] + hw(row) + 1, x1: LANES_X[col + 1] - hw(col + 1) - 1, z1: LANES_Z[row + 1] - hw(row + 1) - 1 };
}

/** The Forum: the paved square, from the Basilica's steps to the temple's back wall, between its colonnades. */
export const FORUM = { x0: LANES_X[3] + LANE_HW + 1, x1: LANES_X[5] - LANE_HW - 1, z0: LANES_Z[2] + LANE_HW + 1, z1: LANES_Z[6] - LANE_HW - 1 };
/** The colonnades down both long sides: how deep they are. */
export const COLONNADE_D = 6;
/** The Basilica, the law court and the exchange, across the Forum's north end: its walls' outer faces. */
export const BASILICA = { x0: LANES_X[2] + LANE_HW + 1, x1: LANES_X[6] - LANE_HW - 1, z0: LANES_Z[1] + LANE_HW + 1, z1: LANES_Z[2] - LANE_HW - 1 };
/** The senate house, west of the Forum, its door onto the colonnade; and the speakers' steps in front of it. */
export const CURIA = { x0: LANES_X[2] + LANE_HW + 4, x1: FORUM.x0 - 1, z0: VERRUM.z - 26, z1: VERRUM.z - 9 };
export const ROSTRA = { x0: FORUM.x0 + COLONNADE_D + 3, x1: FORUM.x0 + COLONNADE_D + 8, z0: VERRUM.z - 21, z1: VERRUM.z - 13 };
/** The old Dominion temple, now the city granary, on its podium at the Forum's south end, facing north up it. */
export const TEMPLE = { x0: VERRUM.x - 10, x1: VERRUM.x + 10, z0: FORUM.z1 - 30, z1: FORUM.z1 - 3, podium: 4 };

/** A gate: where a great street meets the wall, and which way it faces out. */
export interface VerrumGate { id: 'north' | 'south' | 'east' | 'west'; name: string; x: number; z: number; ax: 'x' | 'z' }
export const VERRUM_GATES: VerrumGate[] = [
  { id: 'north', name: 'the Legion Gate', x: VERRUM.x, z: VERRUM_Z0 + 1, ax: 'z' },
  { id: 'south', name: 'the Arena Gate', x: VERRUM.x, z: VERRUM_Z1 - 1, ax: 'z' },
  { id: 'east', name: 'the Water Gate', x: VERRUM_X1 - 1, z: VERRUM.z, ax: 'x' },
  { id: 'west', name: 'the Ambry Gate', x: VERRUM_X0 + 1, z: VERRUM.z, ax: 'x' },
];

/** How much of Verrum's level ground a point is on: 1 inside the walls and a strip round them, easing out to 0. */
export function verrumWeight(x: number, z: number): number {
  if (x < VERRUM_X0 - 60 || x > VERRUM_X1 + 60 || z < VERRUM_Z0 - 60 || z > VERRUM_Z1 + 60) return 0;
  const out = Math.hypot(Math.max(VERRUM_X0 - 8 - x, x - VERRUM_X1 - 8, 0), Math.max(VERRUM_Z0 - 8 - z, z - VERRUM_Z1 - 8, 0));
  return 1 - smooth(0, 44, out);
}

/**
 * The arena outside the Arena Gate: an oval, its long axis east to west. t (arenaT) is how far out a point is, 0 at
 * the middle and 1 on the outer wall's face. The sand floor is two blocks down inside the podium wall; the seats rise
 * from the podium to the outer wall. The Fighters' Gate is at the east end, the Beast Gate at the west.
 */
export const ARENA = { x: VERRUM.x, z: 8206, a: 44, b: 34, floorY: VERRUM_Y - 2 };
export const arenaT = (x: number, z: number): number => Math.hypot((x - ARENA.x) / ARENA.a, (z - ARENA.z) / ARENA.b);
/** Where the sand ends and the podium wall begins (in t), and where the cells behind it end. */
export const ARENA_FLOOR_T = 0.52, ARENA_PODIUM_T = 0.57, ARENA_CELLS_T = 0.66;
/** The sand's middle, and where the fighters come in and the beasts come out, on the floor. */
export const ARENA_FIGHTERS = { x: ARENA.x + Math.floor(ARENA.a * ARENA_FLOOR_T) - 3, z: ARENA.z };
export const ARENA_BEASTS = { x: ARENA.x - Math.floor(ARENA.a * ARENA_FLOOR_T) + 3, z: ARENA.z };
const arenaWeight = (x: number, z: number): number => 1 - smooth(1.2, 1.7, arenaT(x, z));

/** Verrum's ground at a point: the city's level inside the walls and round them, and the arena's pad, eased into the Hill Country. */
export function verrumGround(x: number, z: number, h: number): number {
  const w = Math.max(verrumWeight(x, z), arenaWeight(x, z));
  if (w > 0) h += (VERRUM_Y - h) * w;
  // the villas' platforms in the fields round the city
  if (x > VERRUM_X0 - 400 && x < VERRUM_X1 + 400 && z > VERRUM_Z0 - 400 && z < VERRUM_Z1 + 400) for (const V of VERRUM_VILLAS) {
    const vw = villaWeight(V, x, z);
    if (vw > 0) h += (V.y - h) * vw;
  }
  return h;
}

/**
 * The aqueduct: from the spring-house on the Shelves' slope west along one line, in a cutting through the hillside
 * and then on arches, two tiers where the fields are lowest, over the east wall and the lane inside it into the
 * water castle. The water's level in the channel steps down twice on the way.
 */
export const AQUEDUCT = { z: 7980, x0: 2013, x1: 2198 };
export const aqueductWater = (x: number): number => 41 + (x >= 2074 ? 1 : 0) + (x >= 2144 ? 1 : 0);
/** The water castle inside the east wall, where the channel ends in a tank and the pipes go out to the fountains. */
export const WATER_CASTLE = { x0: 2000, x1: 2012, z0: 7974, z1: 7986 };
/** The spring-house at the aqueduct's head, cut into the slope. */
export const SPRING_HOUSE = { x0: 2198, x1: 2210, z0: 7974, z1: 7986 };
/** The baths: four islands east of the Forum and south of the Cross Street, the lanes between them closed. */
export const BATHS = { x0: LANES_X[5] + LANE_HW + 1, x1: LANES_X[7] - LANE_HW - 1, z0: VERRUM.z + GREAT_HW + 1, z1: LANES_Z[6] - LANE_HW - 1 };

/** An island's inside edges by its column and row (as islandAt gives them). */
export function islandRect(col: number, row: number): Island {
  const hw = (k: number) => (k === 4 ? GREAT_HW : LANE_HW);
  return { col, row, x0: LANES_X[col] + hw(col) + 1, z0: LANES_Z[row] + hw(row) + 1, x1: LANES_X[col + 1] - hw(col + 1) - 1, z1: LANES_Z[row + 1] - hw(row + 1) - 1 };
}

/**
 * The streets' islands (docs/SERRA_CITIES.md step 7), each built for whoever owns it. domus: a family's house round
 * an atrium and a garden court, shops let along its front. insula: a block of flats over shops, round a yard. bakers:
 * an insula whose shops are bakeries, a mill room in the yard. inn: a coaching inn by a gate, a yard for carts, stalls
 * and rooms. garden: a walled market garden. fuller: the fullers' works. armourers: the legion's smiths. barracks and
 * principia: the city legion's, inside the Legion Gate.
 */
export type QuarterKind = 'domus' | 'insula' | 'bakers' | 'inn' | 'garden' | 'fuller' | 'armourers' | 'barracks' | 'principia';
/** What a ground-floor shop sells, and so how it's fitted. */
export type Taberna = 'wine' | 'bread' | 'cloth' | 'pots' | 'lamps' | 'cobbler' | 'barber' | 'smith' | 'oil' | 'grain' | 'fish' | 'herbs' | 'scribe';
/** What a house has beyond the plan: a pool in the garden court, a private bath, a library, an upper storey over the shops, fruit trees, a shrine to the family's dead. */
export type DomusHas = 'pool' | 'bath' | 'library' | 'upper' | 'trees' | 'shrine' | 'vines' | 'dog';
export interface Quarter { col: number; row: number; kind: QuarterKind; who: string; note: string; shops?: Taberna[]; storeys?: number; has?: DomusHas[] }

export const VERRUM_QUARTERS: Quarter[] = [
  // ---- Inside the Legion Gate: the city legion, and the trades that live off it
  { col: 3, row: 0, kind: 'barracks', who: 'the First Cohort', note: 'ten messes to a block, eight men to a mess' },
  { col: 4, row: 0, kind: 'principia', who: 'the Legate', note: 'the legion\'s headquarters: the shrine of the standards, the armoury, the drill yard' },
  { col: 5, row: 0, kind: 'armourers', who: 'Sabro Venn', note: 'the legion\'s smiths, under contract since before anyone can remember' },
  { col: 2, row: 0, kind: 'insula', who: 'Rufa Dannet', note: 'flats over a wine shop that sells to soldiers at soldiers\' prices', shops: ['wine', 'barber', 'cobbler', 'wine', 'oil'], storeys: 3 },
  { col: 6, row: 0, kind: 'insula', who: 'Ottavo Pellan', note: 'flats let to legion families', shops: ['bread', 'cloth', 'lamps', 'herbs'], storeys: 3 },
  { col: 1, row: 0, kind: 'insula', who: 'Ennia Hask', note: 'four storeys, the tallest in the north quarter, and the worst stair', shops: ['pots', 'oil', 'fish', 'wine'], storeys: 4 },
  { col: 0, row: 0, kind: 'garden', who: 'the Marrow family', note: 'cabbages and leeks in the corner of the walls' },
  { col: 7, row: 0, kind: 'garden', who: 'Decima Fold', note: 'beans, onions and the city\'s best figs, against the east wall' },
  // ---- The Basilica's row and the rich streets round the Forum
  { col: 0, row: 1, kind: 'insula', who: 'Ennia Hask', note: 'her second block, built with what the first one made', shops: ['cloth', 'scribe', 'lamps'], storeys: 3 },
  { col: 1, row: 1, kind: 'domus', who: 'the Corro family', note: 'Livia Corro\'s house: the oldest money in Verrum, and the oldest furniture', has: ['library', 'shrine', 'trees'] },
  { col: 6, row: 1, kind: 'domus', who: 'the Tullo family', note: 'Marcen Tullo\'s house, three senators in three generations', has: ['pool', 'upper', 'shrine', 'dog'] },
  { col: 7, row: 1, kind: 'insula', who: 'Ottavo Pellan', note: 'flats over the clerks\' shops', shops: ['scribe', 'scribe', 'lamps', 'barber'], storeys: 3 },
  { col: 0, row: 2, kind: 'insula', who: 'Caio Mettel', note: 'a block let by the room, cheap, and full of students from Ambry', shops: ['wine', 'bread', 'cobbler'], storeys: 4 },
  { col: 1, row: 2, kind: 'domus', who: 'the Vell family', note: 'Aurea Vell\'s house; the garden is the finest in the city and she will tell you so', has: ['pool', 'trees', 'vines', 'bath'] },
  { col: 2, row: 2, kind: 'domus', who: 'the Brand family', note: 'Cassius Brand\'s house, bought with army contracts', has: ['upper', 'dog', 'shrine'] },
  { col: 5, row: 2, kind: 'insula', who: 'the Tullo family', note: 'the Tullos\' rents: shops on the Forum\'s corner', shops: ['wine', 'cloth', 'oil', 'herbs', 'lamps'], storeys: 3 },
  { col: 6, row: 2, kind: 'domus', who: 'the Messor family', note: 'the grain-factors\' house, a short walk from the granary', has: ['pool', 'library', 'upper'] },
  { col: 7, row: 2, kind: 'insula', who: 'Caio Mettel', note: 'flats by the water castle; the pipes sing at night', shops: ['bread', 'fish', 'pots'], storeys: 3 },
  // ---- The middle rows, by the Ambry Gate and the Water Gate
  { col: 0, row: 3, kind: 'insula', who: 'Gaia Stern', note: 'flats over the dyers\' and potters\' shops', shops: ['pots', 'pots', 'cloth', 'wine'], storeys: 3 },
  { col: 1, row: 3, kind: 'domus', who: 'the Calder family', note: 'an old house let go: two rooms shut and the garden gone to grass', has: ['shrine'] },
  { col: 5, row: 3, kind: 'domus', who: 'the Oster family', note: 'the judge\'s house; the Basilica\'s cases are argued again at his dinners', has: ['library', 'pool', 'shrine'] },
  { col: 6, row: 3, kind: 'insula', who: 'Gaia Stern', note: 'her best block, with a fountain in the yard', shops: ['herbs', 'barber', 'wine', 'lamps'], storeys: 3 },
  { col: 0, row: 4, kind: 'inn', who: 'Varia Lusk', note: 'the Ambry Gate inn: the coaches stop here, and so does the gossip' },
  { col: 1, row: 4, kind: 'insula', who: 'Varia Lusk', note: 'rooms let by the week over a wine shop', shops: ['wine', 'bread', 'smith', 'cobbler'], storeys: 3 },
  { col: 2, row: 4, kind: 'domus', who: 'the Ferrant family', note: 'the bankers\' house; Ambry\'s banks lend through them', has: ['upper', 'pool', 'dog'] },
  { col: 7, row: 4, kind: 'inn', who: 'Tasso Brell', note: 'the Water Gate inn, for carters off the Shelves' },
  { col: 0, row: 5, kind: 'insula', who: 'Caio Mettel', note: 'his third block, the one he lives in', shops: ['oil', 'grain', 'wine'], storeys: 3 },
  { col: 1, row: 5, kind: 'insula', who: 'Gaia Stern', note: 'flats over a row of cloth shops', shops: ['cloth', 'cloth', 'barber', 'fish'], storeys: 3 },
  { col: 2, row: 5, kind: 'domus', who: 'the Sabro family', note: 'the armourer\'s family house, a long way from the forges', has: ['trees', 'shrine', 'vines'] },
  { col: 7, row: 5, kind: 'fuller', who: 'Brisa Kade', note: 'the fullers\' works: treading vats, the press, and the smell' },
  // ---- Bakers' Row and the south quarter, toward the Arena Gate
  { col: 2, row: 6, kind: 'bakers', who: 'Gallo Sterne', note: 'Bakers\' Row: three bakeries round a mill yard', shops: ['bread', 'bread', 'bread', 'grain'], storeys: 2 },
  { col: 3, row: 6, kind: 'bakers', who: 'the Bakers\' College', note: 'Bakers\' Row: the college\'s own ovens, and the mills', shops: ['bread', 'bread', 'grain', 'bread'], storeys: 2 },
  { col: 4, row: 6, kind: 'insula', who: 'Rufa Dannet', note: 'her second wine shop, the one by the Arena Gate', shops: ['wine', 'wine', 'fish', 'oil'], storeys: 3 },
  { col: 5, row: 6, kind: 'insula', who: 'Ottavo Pellan', note: 'flats where the arena\'s fighters lodge', shops: ['barber', 'smith', 'herbs', 'wine'], storeys: 3 },
  { col: 6, row: 6, kind: 'insula', who: 'Ennia Hask', note: 'a narrow block of narrow flats', shops: ['lamps', 'pots', 'bread'], storeys: 4 },
  { col: 7, row: 6, kind: 'garden', who: 'the Bakers\' College', note: 'the college\'s herb garden and its beehives' },
  { col: 0, row: 6, kind: 'insula', who: 'Gaia Stern', note: 'flats over the cobblers\' shops', shops: ['cobbler', 'cobbler', 'oil', 'wine'], storeys: 3 },
  { col: 1, row: 6, kind: 'insula', who: 'Caio Mettel', note: 'his newest block; the plaster isn\'t dry', shops: ['grain', 'bread', 'pots'], storeys: 3 },
  { col: 0, row: 7, kind: 'garden', who: 'the Calder family', note: 'all that\'s left of their land: an orchard in the city\'s corner' },
  { col: 1, row: 7, kind: 'insula', who: 'Ennia Hask', note: 'flats by the south-west tower', shops: ['wine', 'fish', 'lamps'], storeys: 3 },
  { col: 2, row: 7, kind: 'insula', who: 'Rufa Dannet', note: 'over her cellars', shops: ['wine', 'oil', 'grain'], storeys: 3 },
  { col: 3, row: 7, kind: 'insula', who: 'Ottavo Pellan', note: 'flats inside the Arena Gate', shops: ['wine', 'bread', 'herbs', 'barber'], storeys: 3 },
  { col: 4, row: 7, kind: 'insula', who: 'the Tullo family', note: 'more of the Tullos\' rents', shops: ['cloth', 'lamps', 'wine', 'oil'], storeys: 3 },
  { col: 5, row: 7, kind: 'insula', who: 'Gaia Stern', note: 'flats over the fishmongers', shops: ['fish', 'fish', 'herbs'], storeys: 3 },
  { col: 6, row: 7, kind: 'insula', who: 'Caio Mettel', note: 'flats over the arena crowd\'s wine shops', shops: ['wine', 'wine', 'bread', 'cobbler'], storeys: 3 },
  { col: 7, row: 7, kind: 'garden', who: 'Decima Fold', note: 'her second garden: melons, and the scarecrow everyone knows' },
];

/**
 * The villas: the old families' farms outside the walls, each a level platform in the fields with its house, its
 * farmyard and its crop round it. A house faces south over its land (ry 0) unless it says otherwise. y is the
 * platform's height, the lie of the ground there.
 */
export type VillaCrop = 'vines' | 'olives' | 'wheat';
export interface Villa {
  id: string; who: string; x: number; z: number; y: number; crop: VillaCrop;
  /** What this family has kept up, or let go: the bath, the wine or oil press, a pool, a dovecote; 'let go' leaves half of it shut. */
  has: ('bath' | 'press' | 'pool' | 'dovecote' | 'granary' | 'letgo')[];
  note: string;
}
export const VERRUM_VILLAS: Villa[] = [
  { id: 'tullo', who: 'the Tullo family', x: 2080, z: 7800, y: 27, crop: 'vines', has: ['bath', 'press', 'pool'], note: 'Marcen Tullo\'s vineyard, and the wine the Senate drinks' },
  { id: 'vell', who: 'the Vell family', x: 1650, z: 7800, y: 28, crop: 'olives', has: ['bath', 'press', 'dovecote'], note: 'Aurea Vell\'s olives: the oldest trees in the Hill Country' },
  { id: 'calder', who: 'the Calder family', x: 1650, z: 8250, y: 28, crop: 'olives', has: ['bath', 'press', 'letgo'], note: 'the Calder land, what the bank has left of it' },
  { id: 'messor', who: 'the Messor family', x: 2075, z: 8125, y: 25, crop: 'wheat', has: ['granary', 'dovecote'], note: 'the grain-factors\' own fields, and the granary they fill first' },
];
/** A villa's platform: its half-width and half-depth, and the ground's slope to it. */
export const VILLA_HW = 34, VILLA_HD = 28, VILLA_FALL = 18;
export function villaWeight(v: Villa, x: number, z: number): number {
  const out = Math.hypot(Math.max(Math.abs(x - v.x) - VILLA_HW, 0), Math.max(Math.abs(z - v.z) - VILLA_HD, 0));
  return 1 - smooth(0, VILLA_FALL, out);
}
