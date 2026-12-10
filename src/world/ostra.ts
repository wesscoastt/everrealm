/**
 * Ostra, the white city on the Shelves (docs/SERRA_CITIES.md): its ground, five terraces stepping down east to a
 * harbour on the sea, and where its stair, squares and temple stand. World coordinates. The builders are in
 * world/sites.ts under "Ostra".
 *
 * The terraces run north to south and every building stands square to them, the temple facing east over the sea.
 * The coast is left where it lies: it runs in from the north-east, so in the north the lower steps are wide round
 * the harbour, and in the south they run out and the upper terraces end in cliffs over the water.
 */
import { WATER_LEVEL } from './VoxelWorld';

const SEA = WATER_LEVEL;
const smooth = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** The Lamp Stair's line (z) and the temple's door (x): the stair climbs west from the harbour to it. */
export const OSTRA = { x: 2890, z: 6080 };
/** The city's ground: north and south ends, and its west (landward) edge behind the top step. */
export const OSTRA_Z0 = 5940, OSTRA_Z1 = 6220, OSTRA_X0 = 2770;

/** The terraces from the harbour up: each one's level and the x of its seaward (east) edge on the stair's line. */
export const STEPS = [
  { id: 'harbour', name: 'the Harbour', h: SEA + 2, east: 3060 },
  { id: 'low', name: 'the Low Town', h: SEA + 8, east: 2988 },
  { id: 'agora', name: 'the Agora', h: SEA + 14, east: 2948 },
  { id: 'theatre', name: 'the Theatre step', h: SEA + 20, east: 2898 },
  { id: 'high', name: 'the High Town', h: SEA + 26, east: 2860 },
  { id: 'top', name: 'the Top Step', h: SEA + 32, east: 2828 },
] as const;
export type StepId = typeof STEPS[number]['id'];

/** How a terrace's edge bends north and south of the stair: the upper ones draw in towards the temple at both ends. */
export const stepBend = (i: number, z: number): number => {
  const t = Math.min(1, Math.abs(z - OSTRA.z) / 150);
  return i <= 1 ? 0 : -Math.pow(t, 1.7) * (4 + i * 6) + Math.sin(z / 29 + i * 1.7) * 1.5;
};
/** A terrace's seaward edge at a row. */
export const stepEast = (i: number, z: number): number => STEPS[i].east + stepBend(i, z);

/** Which terrace a point stands on (its index in STEPS), -1 off the city's ground. */
export function stepAt(x: number, z: number): number {
  if (z < OSTRA_Z0 || z > OSTRA_Z1 || x < OSTRA_X0) return -1;
  for (let i = STEPS.length - 1; i >= 0; i--) if (x <= stepEast(i, z)) return i;
  return -1;
}

/** The harbour: a round basin cut half into the quay, a mole round its seaward side with a mouth to the south-east. */
export const HARBOUR = { x: 3004, z: 6064, r: 22, mole: 6 };
export const inBasin = (x: number, z: number): boolean => Math.hypot(x - HARBOUR.x, z - HARBOUR.z) < HARBOUR.r;
export function moleAt(x: number, z: number): boolean {
  const r = Math.hypot(x - HARBOUR.x, z - HARBOUR.z);
  if (r < HARBOUR.r || r > HARBOUR.r + HARBOUR.mole) return false;
  const ang = Math.atan2(z - HARBOUR.z, x - HARBOUR.x);
  return ang < 0.3 || ang > 0.95; // (the mouth faces south-east, down the coast)
}

/** How much of Ostra's own ground a point is on (1 in the city, easing to 0 round it). */
export function ostraWeight(x: number, z: number): number {
  if (x < OSTRA_X0 - 40 || x > 3100 || z < OSTRA_Z0 - 40 || z > OSTRA_Z1 + 40) return 0;
  const out = Math.hypot(Math.max(OSTRA_Z0 - z, z - OSTRA_Z1, 0), Math.max(OSTRA_X0 - x, 0));
  return 1 - smooth(0, 34, out);
}

/**
 * Ostra's ground at a point. On land: its terrace, or the harbour basin, eased into the Shelves round the city. Out
 * at sea (sea): the mole round the basin, and the Agora and the steps above it.
 */
export function ostraGround(x: number, z: number, h: number, sea = false): number {
  const w = ostraWeight(x, z);
  if (w <= 0) return h;
  if (inBasin(x, z)) return h + (Math.min(h, SEA - 4) - h) * w;
  if (moleAt(x, z)) return h + (SEA + 2 - h) * w;
  const i = stepAt(x, z);
  // over the water, only the Agora and the steps above it are built out, ending in a sea wall (the coast cuts in
  // under the south of the city, and the lower steps stop where it does)
  if (sea && i < 2) return h;
  return i < 0 ? h : h + (STEPS[i].h - h) * w;
}
