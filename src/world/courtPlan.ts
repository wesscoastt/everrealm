import { MB } from './betterLand';

// The Basket Ball court at Much Better (docs/MUCH_BETTER.md): where it is and how big. world/court.ts builds it, game/HoopSim.ts plays on it.
//
// On the court `x` is how far along you are from the middle (east is up) and `y` how far across (south is up). Blue throws at the east basket.

export const COURT = { u0: 71, u1: 98, v0: -20, v1: -6, cu: 85, cv: -12.5 };
/** How high the baskets are; how far along from the middle; how far out a throw starts counting three; and half the court each way. */
export const RIM_H = 3, RIM_X = 12.4, LINE = 6.6, HX = 14, HY = 7.5;
export const outAt = (x: number, y: number): { x: number; z: number } => ({ x: MB.x + COURT.cu + x, z: MB.z + COURT.cv + y });
export const inAt = (x: number, z: number): { x: number; y: number } => ({ x: x - MB.x - COURT.cu, y: z - MB.z - COURT.cv });
export const nearCourt = (x: number, z: number, r = 0): boolean => x > MB.x + COURT.u0 - r && x < MB.x + COURT.u1 + 1 + r && z > MB.z + COURT.v0 - r && z < MB.z + COURT.v1 + 1 + r;
