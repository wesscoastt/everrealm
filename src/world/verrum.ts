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

/** Verrum's ground at a point: the city's level inside the walls and round them, eased into the Hill Country. */
export function verrumGround(x: number, z: number, h: number): number {
  const w = verrumWeight(x, z);
  return w <= 0 ? h : h + (VERRUM_Y - h) * w;
}
