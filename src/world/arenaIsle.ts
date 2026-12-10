/**
 * The Forgotten Kingdom: the isle the Survival Games are fought on (docs/SURVIVAL.md, data/survival.ts), far out
 * in the open sea off the Counties' north-west corner, eight hundred blocks from any other shore. Its ground is
 * its own (world/terrain.ts asks here first); its buildings are in world/sites.ts under "The Forgotten Kingdom".
 *
 * The isle is round, about two hundred blocks across. North is -z.
 *   The Crown Ring, in the middle: a paved round court where every match starts.
 *   Kingsfall Keep, north, on the isle's one hill: the ruined castle, and under it the King's Vault.
 *   Marrowby, east: the village the kingdom left, roofs fallen in.
 *   The Long Wall, south: the old curtain wall along the shore, its gatehouse and two broken towers.
 *   The King's Chase, west: the royal wood, thick, with the hunters' lodge in it.
 *   Brackwater, north-west: a sunk bog of black pools that burns where the gas comes up.
 */
import { fbm2, smoothstep } from './noise';

const SEA = 16;

/** The isle's middle (the Crown Ring's centre) and its radius at the shore. */
export const FK = { x: -3000, z: -3000, R: 104 };
/** Ground levels: the Crown Ring's court, the keep's hilltop, and the plain. */
export const FK_RING_Y = SEA + 6, FK_KEEP_Y = SEA + 12;
/** The keep's upper floor (stand height over the hall's), and the King's Vault's floor (under the hall's). */
export const FK_KEEP_FLOOR2 = 6, FK_VAULT_DY = -10;
/** Where the places are, as offsets from the middle (x east, z south). */
export const FK_PLACES = {
  keep: { x: 0, z: -54, w: 26, d: 22 },
  village: { x: 54, z: 6 },
  wall: { z: 64, x0: -44, x1: 44 },
  chase: { x: -56, z: 4 },
  bog: { x: -52, z: -50, r: 24 },
} as const;

/** Inland distance from the isle's shore (negative at sea; -999 far from it). */
export function fkDist(x: number, z: number): number {
  const dx = x - FK.x, dz = z - FK.z;
  if (Math.abs(dx) > 220 || Math.abs(dz) > 220) return -999;
  const a = Math.atan2(dz, dx);
  const wob = (fbm2(Math.cos(a) * 2 + 40, Math.sin(a) * 2 + 40, 3, 951) - 0.5) * 22;
  return FK.R + wob - Math.hypot(dx, dz);
}

/** Whether a point is on (or just off) the isle: the open world keeps its creatures off it. */
export const onFkIsle = (x: number, z: number, pad = 30): boolean => fkDist(x, z) > -pad;

/** The isle's ground at a point, L = fkDist(x, z): the sea floor shelving up to beaches, a plain, the keep's hill and the bog. */
export function fkHeight(x: number, z: number, L: number): number {
  if (L < 0) return Math.max(3, SEA - 1.5 + L * 0.3);
  const dx = x - FK.x, dz = z - FK.z;
  // the plain: a beach, then low rolling ground
  let h = SEA + 0.6 + Math.min(L, 10) * 0.32 + smoothstep(10, 40, L) * (2 + (fbm2(x / 34, z / 34, 3, 952) - 0.5) * 4);
  // the keep's hill, rising to a flat top
  const K = FK_PLACES.keep;
  const kd = Math.hypot((dx - K.x) / 1.15, dz - K.z);
  const hill = 1 - smoothstep(16, 44, kd);
  h += (FK_KEEP_Y - h) * hill;
  // Brackwater: the ground sinks to black pools a block under the plain, some of them water
  const G = FK_PLACES.bog;
  const bd = Math.hypot(dx - G.x, dz - G.z);
  const sink = 1 - smoothstep(G.r * 0.55, G.r, bd);
  if (sink > 0) h += (SEA - 0.6 + (fbm2(x / 9, z / 9, 2, 953) - 0.5) * 2.4 - h) * sink;
  // the Crown Ring's court is flat, and the ground eases to it
  const cd = Math.hypot(dx, dz);
  const court = 1 - smoothstep(15, 30, cd);
  h += (FK_RING_Y - h) * court;
  return h;
}
