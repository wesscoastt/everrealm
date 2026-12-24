import type { Breed } from '../entities/creatures';
import { AMBRY, SERRA_EDGE, STAIR } from '../world/serra';

// RIDING SKYWARD (docs/CONTINENT3.md "Flying mounts"): what flies, how fast, and where it won't. Flight is Serra's: the Counties and
// Morrow were built to be walked. You learn it at the eyrie above Stair (data/content/eyrie.ts), and after that every griffin you own
// flies, the store's as well as the rest, all of them at the one pace.

/** The breeds with wings that hold you up. (A drake of the Glass Flats has wings, and uses them for shade.) */
export const FLIERS: ReadonlySet<Breed> = new Set<Breed>(['griffin', 'gull', 'seadrake', 'wyvern']);
export const THURSDAY = 'mount_griffin_thursday';

/** Along, at a stretch and flat out; up on the wing, and down in a stoop. */
export const FLY = { cruise: 15.5, fast: 21, climb: 7.5, dive: 14, sink: 0.7, ceiling: 104 };

/** Where the eyrie stands, on the cliff west of Stair: its ledge runs out north over the sea (world/eyrie.ts). */
export const EYRIE = { x: 492, z: 4852, ground: 30, top: 50, ledge: 16 };

/** Towns a flier won't come down into: no lower than `over` inside `r`. They aren't fond of chimneys. */
export const NO_LANDING: { name: string; x: number; z: number; r: number; over: number }[] = [
  { name: 'Stair', x: STAIR.x, z: STAIR.z + 10, r: 78, over: 42 },
  { name: 'Ambry', x: AMBRY.x, z: AMBRY.z, r: 400, over: 98 },
  { name: 'Ostra', x: 2890, z: 6080, r: 190, over: 71 },
  { name: 'Verrum', x: 1900, z: 8000, r: 250, over: 52 },
  { name: 'Perch', x: -742, z: 6876, r: 95, over: 95 },
];

/** Whether the sky's open here: Serra, and not off the edge of it. */
export const skyOpen = (z: number): boolean => z >= SERRA_EDGE + 40;
/** Nothing flies over the Debatable Land: all three armies have crossbows. */
export const overWar = (x: number, z: number): boolean => x < -1380 && z > SERRA_EDGE && z < 6560;
export const overTown = (x: number, z: number) => NO_LANDING.find((t) => Math.hypot(x - t.x, z - t.z) < t.r);

// ---------------------------------------------------------------- The post rounds: rings in the air, against the clock

export interface SkyRound {
  id: string; name: string; where: string;
  /** Where you take it on: the post stand. */
  at: [number, number];
  /** Each ring: x, z, and how far up over the ground or the sea. */
  rings: [number, number, number][];
  /** Seconds, for gold, silver and bronze. */
  gold: number; silver: number; bronze: number;
}
/** What a round pays the first time you fly it in a day, by how well you did. */
export const ROUND_PAY = { gold: 190, silver: 140, bronze: 100, slow: 50 };
export const RING_R = 5.5;
