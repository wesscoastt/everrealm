import { WAR } from '../data/war';
import { fbm2, smoothstep } from './noise';
import { WATER_LEVEL } from './VoxelWorld';

// The ground of the Debatable Land (docs/DEBATABLE.md, data/war.ts): a round of low moor off Serra's north-west corner, joined to the
// Sallow Wood's coast by a neck you could throw a stone across. Long whale-backed rises with peat between them, and a few black
// tarns. The holds, towns and camps are levelled by their own sites (world/debatable.ts).

const SEA = WATER_LEVEL;
/** The neck: from Threap's side of the moor east to the Sallow shore. */
const NECK = { x0: -1840, z0: 5880, x1: -1060, z1: 5960, r: 62 };

/** Three deep bays and two small: which way from the middle, how far they cut in, how wide at the mouth. */
const BAYS: [number, number, number][] = [[-1.12, 190, 86], [-2.62 + Math.PI * 2, 120, 60], [2.12, 230, 96], [0.98, 150, 70], [3.18, 150, 66]];
function bayNear(x: number, z: number): number {
  let d = 999;
  for (const [a, reach, wide] of BAYS) {
    const c = Math.cos(a), n = Math.sin(a), dx = x - WAR.x, dz = z - WAR.z, along = dx * c + dz * n - (WAR.r - reach), across = Math.abs(-dx * n + dz * c);
    const w = along < 0 ? 0 : wide * (0.25 + 0.75 * (along / reach));
    d = Math.min(d, along < 0 ? Math.hypot(along, Math.max(0, across - wide * 0.25)) : across - w);
  }
  return Math.max(-999, d);
}

/** How far inside the Debatable Land's shore a point is (negative at sea); far from it, a long way out. */
export function debatableDist(x: number, z: number): number {
  if (x < WAR.x - 1000 || x > NECK.x1 + 100 || z < WAR.z - 1000 || z > WAR.z + 1000) return -999;
  const wob = (fbm2(x / 190, z / 190, 3, 8811) - 0.5) * 300 + (fbm2(x / 48, z / 48, 2, 8812) - 0.5) * 44;
  // The bays come in between the towns and the camps, and the heads run out past them
  const px = x + (fbm2(x / 110, z / 110, 2, 8815) - 0.5) * 120, pz = z + (fbm2(x / 110 + 4.7, z / 110, 2, 8816) - 0.5) * 120;
  const moor = Math.min(WAR.r + 25 + wob - Math.hypot(x - WAR.x, z - WAR.z), bayNear(px, pz));
  const dx = NECK.x1 - NECK.x0, dz = NECK.z1 - NECK.z0, t = Math.max(0, Math.min(1, ((x - NECK.x0) * dx + (z - NECK.z0) * dz) / (dx * dx + dz * dz)));
  const neck = NECK.r + (fbm2(x / 90, z / 90, 2, 8813) - 0.5) * 40 - Math.hypot(x - NECK.x0 - dx * t, z - NECK.z0 - dz * t);
  return Math.max(moor, neck);
}
/** Whether a point is the Debatable Land's own ground, and not the wood's across the neck. */
export const inDebatable = (x: number, z: number): boolean => x < -1420 && debatableDist(x, z) > -60;

/** The moor's height. */
export function debatableHeight(x: number, z: number): number {
  // Whalebacks lying north-east to south-west, as the ice left them
  const u = (x + z) * 0.7071, v = (x - z) * 0.7071, rise = fbm2(u / 300, v / 120, 3, 8821), small = fbm2(x / 34, z / 34, 3, 8822);
  let h = SEA + 9 + (rise - 0.5) * 30 + (small - 0.5) * 2.6;
  // Sykes: narrow wet cuts between them
  const syke = Math.abs(fbm2(x / 210, z / 210, 3, 8823) - 0.5);
  if (syke < 0.022) h -= (1 - syke / 0.022) * 3.4;
  return Math.max(SEA + 3, h);
}
/** How wet the ground is (peat, cotton grass, tarns): 0 dry to 1. */
export const bogOf = (x: number, z: number): number => smoothstep(0.54, 0.72, fbm2(x / 95, z / 95, 3, 8824));
