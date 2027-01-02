import { betterGround, MB, nearBetter } from './betterLand';
import { brotherGround } from './brotherLand';
import { torAmaGround } from './torAmaLand';
import { corrieGround, nearCorrie } from './corrieLand';
import { bogOf, debatableDist, debatableHeight, inDebatable } from './debatableLand';
import { B } from './blocks';
import { fbm2, hash2, smoothstep } from './noise';
import { WATER_LEVEL } from './VoxelWorld';
import { ostraGround } from './ostra';
import { verrumGround } from './verrum';

// SERRA, the third continent (docs/CONTINENT3.md), south of the Counties across the open sea. Unlike Morrow
// it is drawn in the world's own frame: everything here is in world coordinates. Its square is the band of
// the world south of z = SERRA_EDGE, under the Counties' x range (so nothing that asks inMorrow(x) ever
// mistakes it for Morrow). terrain.ts hands its questions here south of the seam.
//
// The land, north to south: the Shingle Coast (cold beaches and chalk, Stair where the packet comes in),
// the Sallow Wood down the west, the Shelves' limestone steps in the north-east, the Hill Country in the
// middle with Ambry on the Hill and its river, the Lisse, running east past the city to the sea at Ambry
// Mouth; the Cane Coast across the south with the Pitch in its jungle; and the Burnt Reach at the far end.

const SEA = WATER_LEVEL;

/** Where Serra's half of the world begins, going south: down the middle of the open sea. */
export const SERRA_EDGE = 4096;
/** Whether a point is in Serra's part of the world. */
export const inSerra = (z: number): boolean => z >= SERRA_EDGE;

export type SerraRegion = 'shingle' | 'sallow' | 'hill' | 'shelves' | 'cane' | 'pitch' | 'burnt' | 'debatable';
export const SERRA_REGIONS: SerraRegion[] = ['shingle', 'sallow', 'hill', 'shelves', 'cane', 'pitch', 'burnt', 'debatable'];

/** Ambry: the middle of the Hill, where Saint Ilse's cathedral stands on its top. */
export const AMBRY = { x: 900, z: 7500 };
/** The Hill: how far its dome runs out from Ambry, and how high it lifts the ground at the top. */
export const HILL_R = 340, HILL_LIFT = 34;
/** The ground Ambry's walls stand on round the Hill (the city is built on terraces from here up). */
export const AMBRY_FLOOR = SEA + 12;
/** Stair: the herring port on the Shingle Coast, under the chalk, where the packet from Callis comes in. */
export const STAIR = { x: 700, z: 4880 };
/** Where the packet ties up at Stair, out off the quay. */
export const STAIR_PACKET = { x: 700, z: 4790 };
/** Where the packet sets you down at Stair: the head of the quay (world/sites.ts buildStair). */
export const STAIR_LANDING = { x: 700.5, y: WATER_LEVEL + 4, z: 4826.5 };
/** The fold on the down above Stair, east of the Ambry road, where Stair's people camp the night it burns (Act VII). */
export const STAIR_FOLD = { x: 746.5, z: 5040.5 };
/** The east down, where the Long Quiet comes down the night after Stair (docs/CONTINENT3.md "The elves", Act VII). */
export const LONG_QUIET = { x: 960, y: 31, z: 4970 };
/** Ambry Mouth: the port at the Lisse's mouth on the east coast. */
export const AMBRY_MOUTH = { x: 3080, z: 7460 };

const bump = (v: number, c: number, r: number) => smoothstep(r, 0, Math.abs(v - c));
function smin(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}
const wander = (t: number, s: number) => (fbm2(t / 900, s, 3, 901) - 0.5) * 480 + (fbm2(t / 260, s + 5, 2, 902) - 0.5) * 120;

/** Where the coast holds still: the harbours and the shore towns (the coast wanders everywhere else). [x, z, radius] */
const COAST_HELD: [number, number, number][] = [
  [STAIR.x, STAIR.z, 260], [AMBRY_MOUTH.x, AMBRY_MOUTH.z, 300],
];

/** Distance inland from the main body's shores (negative at sea), before the coast is warped. */
function mainDistRaw(x: number, z: number): number {
  // The north coast, pulled in to Stair's cove; the south coast past the Burnt Reach's basalt
  const north = z - (4800 + wander(x, 1.3) * 0.7 + bump(x, STAIR.x, 220) * 90);
  const south = 11000 + wander(x, 2.9) - z;
  const west = x - (-1500 + wander(z, 3.7) - bump(z, 9200, 500) * 200);
  // The east coast, with the Lisse's estuary opening a bay at Ambry Mouth
  const east = 3200 + wander(z, 4.1) - bump(z, AMBRY_MOUTH.z, 200) * 110 - x;
  return smin(smin(smin(north, south, 420), west, 420), east, 420);
}

/** The coast on warped ground: capes and bays a few hundred blocks across, and sounds cut in between. */
function mainDist(x: number, z: number): number {
  let f = 1;
  for (const [hx, hz, r] of COAST_HELD) f = Math.min(f, smoothstep(r, r + 260, Math.hypot(x - hx, z - hz)));
  if (f <= 0) return mainDistRaw(x, z);
  const wx = (fbm2(x / 1100, z / 1100, 3, 911) - 0.5) * 820 + (fbm2(x / 330, z / 330, 2, 913) - 0.5) * 150;
  const wz = (fbm2(x / 1100 + 7.3, z / 1100, 3, 912) - 0.5) * 820 + (fbm2(x / 330 + 2.1, z / 330, 2, 914) - 0.5) * 150;
  const bay = Math.max(0, fbm2(x / 760, z / 760, 3, 921) - 0.46) * 1500 + Math.max(0, fbm2(x / 260, z / 260, 2, 922) - 0.56) * 240;
  return mainDistRaw(x + wx * f, z + wz * f) - bay * f;
}

/** The isles off Serra's coasts (docs/CONTINENT3.md): only the Lazaret, off Ambry Mouth, so far. */
export const SERRA_ISLES: { id: string; name: string; x: number; z: number; r: number }[] = [
  { id: 'lazaret', name: 'The Lazaret', x: 3560, z: 7620, r: 110 },
  { id: 'murra', name: 'Murra', x: 3640, z: 8260, r: 122 },
  { id: 'bellrocks', name: 'The Bell Rocks', x: 3640, z: 8900, r: 34 },
  { id: 'saltholm', name: 'Salt Holm', x: 3620, z: 9520, r: 92 },
  { id: 'corrie', name: 'Corrie', x: 3620, z: 6350, r: 118 },
  { id: 'better', name: 'Much Better', x: 3640, z: 5480, r: 140 },
  { id: 'oldmoney', name: 'Old Money', x: 3404, z: 5478, r: 116 },
  { id: 'overmuch', name: 'The Castle', x: 3631, z: 5254, r: 112 },
  { id: 'torama', name: 'Tor Ama', x: 3620, z: 10110, r: 90 },
  { id: 'brothers', name: 'The Brother’s Isle', x: 3600, z: 7000, r: 98 },
];
function islesDist(x: number, z: number): number {
  let d = -999;
  for (const i of SERRA_ISLES) {
    if (Math.abs(x - i.x) > i.r * 2 || Math.abs(z - i.z) > i.r * 2) continue;
    const q = (fbm2(x / 60, z / 60, 2, 931) - 0.5) * i.r * 0.5;
    d = Math.max(d, i.r + q - Math.hypot(x - i.x, z - i.z));
  }
  return d;
}

/** Inland distance from Serra's nearest shore (negative at sea). */
export function serraLandDist(x: number, z: number): number {
  // (and never out to the square's edges, nor north across the seam: open sea between the lands)
  const edge = Math.min(z - SERRA_EDGE - 400, x + 3584 - 300, 4096 - 300 - x, 11776 - 300 - z);
  return Math.max(Math.min(Math.max(mainDist(x, z), debatableDist(x, z)), edge), islesDist(x, z));
}

/** The Lisse, from the Sallow Wood's hills past the Hill's south foot and through Ambry to the sea; and two more. */
export const SERRA_RIVERS: [number, number][][] = [
  [[-900, 7300], [-500, 7380], [-100, 7520], [300, 7720], [640, 7840], [900, 7860], [1180, 7820], [1500, 7700], [1900, 7560], [2400, 7480], [2800, 7460], [3150, 7460]],
  // The Sallow's own river, north through the wood to the Shingle Coast
  [[-700, 6900], [-760, 6400], [-700, 5900], [-560, 5400], [-500, 4950]],
  // The Tea, brown and slow, across the Cane Coast to the south-west sea
  [[1400, 8700], [1000, 9000], [600, 9160], [100, 9300], [-500, 9420], [-1100, 9500], [-1500, 9520]],
];
export const SERRA_LAKES: { x: number; z: number; r: number; name: string }[] = [
  { x: 2000, z: 9350, r: 120, name: 'the Pitch' },
];
/** Where the Pitch lies: a lake of black tar in the jungle. */
export const PITCH = SERRA_LAKES[0];
/** Inside the Pitch's shore (its edge wanders: serraFinish), where what fills the ground up to the sea's level is tar. */
export const inPitch = (x: number, z: number) => Math.hypot(x - PITCH.x, z - PITCH.z) < PITCH.r * 1.2 + 6;
/** Where the tar is wet and turning over: slow pools of it, more of them toward the middle. */
export const pitchWet = (x: number, z: number) => fbm2(x / 17, z / 17, 2, 985) > 0.6 - 0.1 * Math.max(0, 1 - Math.hypot(x - PITCH.x, z - PITCH.z) / PITCH.r);

/**
 * The roads: Stair south over the downs to Ambry's north gate; Ambry's east gate down the Lisse to Ambry Mouth;
 * the south gate down to the Cane Coast and the Pitch; west into the Sallow Wood.
 */
export const SERRA_ROADS: [number, number][][] = [
  [[STAIR.x, STAIR.z + 60], [720, 5200], [760, 5600], [820, 6000], [860, 6400], [880, 6800], [AMBRY.x, AMBRY.z - 470], [AMBRY.x, AMBRY.z - 446]],
  [[AMBRY.x + 458, AMBRY.z - 40], [AMBRY.x + 520, AMBRY.z - 30], [1900, 7420], [2400, 7380], [2800, 7380], [AMBRY_MOUTH.x - 60, AMBRY_MOUTH.z - 60]],
  [[AMBRY.x, AMBRY.z + 476], [AMBRY.x + 20, AMBRY.z + 560], [1000, 8500], [1200, 8800], [1500, 9100], [1800, 9300], [1864, 9330]],
  [[AMBRY.x - 464, AMBRY.z - 20], [AMBRY.x - 560, AMBRY.z - 30], [-100, 7300], [-500, 7100], [-800, 6900]],
  // The Shelvers' road: off the Ambry Mouth road north over the Shelves' flats, round the ridges behind Ostra, to
  // the foot of the flight up to the Shepherds' Gate (world/ostra.ts SHEPHERDS_GATE)
  [[2600, 7380], [2610, 7100], [2690, 6990], [2700, 6790], [2600, 6700], [2570, 6450], [2575, 6200], [2610, 6060], [2690, 6050], [2748, 6080]],
  // The Kleft track: west off the Shelvers' road, down into the first canyon and out again, and up the second to the cave town
  // (world/kleft.ts)
  [[2570, 6450], [2470, 6447], [2440, 6447], [2335, 6445], [2296, 6442], [2258, 6444], [2244, 6476], [2244, 6530], [2245, 6572]],
  // The Black Road: south off the Cane Coast road over the Tea's headwater and the lava, to Cullet on the far coast (world/cullet.ts)
  [[1500, 9100], [1470, 9400], [1390, 9800], [1260, 10200], [1130, 10500], [1062, 10740], [1032, 10872]],
  // The Verrum road: off the Cane Coast road below Ambry's south gate, east over the Hill Country to Verrum's Ambry
  // Gate (world/verrum.ts)
  [[AMBRY.x + 20, AMBRY.z + 560], [1200, 8070], [1500, 7990], [1766, 8000]],
  // The Debatable Land's (data/war.ts): over the neck from the Sallow Wood to Threap; then round and between the holds, always past
  // a keep's gate and never through it
  [[-800, 6900], [-930, 6620], [-1090, 6300], [-1150, 6010], [-1240, 5945], [-1500, 5920], [-1726, 5884]],
  [[-1826, 5872], [-1925, 5812], [-2050, 5735], [-2204, 5668], [-2262, 5604], [-2318, 5580]],
  [[-2834, 5868], [-2735, 5812], [-2610, 5735], [-2456, 5668], [-2398, 5604], [-2342, 5580]],
  [[-2330, 4970], [-2350, 5050], [-2292, 5100], [-2288, 5180], [-2268, 5300], [-2272, 5394], [-2330, 5408], [-2330, 5532]],
  [[-1826, 5240], [-1900, 5276], [-2000, 5284], [-2026, 5345], [-2020, 5420], [-1990, 5500], [-1940, 5552], [-1922, 5620], [-1910, 5700], [-1925, 5812]],
  [[-2834, 5240], [-2760, 5276], [-2660, 5284], [-2634, 5345], [-2620, 5420], [-2540, 5500], [-2430, 5548], [-2360, 5560]],
  [[-2660, 5284], [-2610, 5230], [-2574, 5196]], [[-2026, 5345], [-2130, 5326], [-2268, 5330]], [[-2000, 5284], [-1990, 5180], [-2046, 5100]], [[-2106, 5070], [-2200, 4990], [-2282, 4928]],
  [[-2330, 6150], [-2300, 6090], [-2262, 6040], [-2256, 5960], [-2276, 5918], [-2330, 5906], [-2330, 5800], [-2330, 5590]],
  [[-2330, 5906], [-2420, 5900], [-2516, 5926]], [[-2262, 6040], [-2150, 6040], [-2074, 6024]], [[-2014, 6010], [-1900, 5960], [-1826, 5900]],
  [[-2850, 5604], [-2820, 5700], [-2856, 5834]], [[-2850, 5556], [-2800, 5420], [-2760, 5276]],
];

/**
 * Each region's heartlands: [region, x, z, reach]. A point belongs to the heartland it's nearest (less its
 * reach), on warped ground so the borders wander the way a climate's do.
 */
const HEARTS: [SerraRegion, number, number, number][] = [
  ['shingle', -800, 5150, 0], ['shingle', 100, 5050, 40], ['shingle', 900, 5000, 80], ['shingle', 1800, 5050, 40], ['shingle', 2700, 5250, 0],
  ['sallow', -800, 6200, 120], ['sallow', -1000, 7100, 120], ['sallow', -300, 6500, 0], ['sallow', -700, 8000, 40],
  ['shelves', 2300, 6000, 60], ['shelves', 2800, 6500, 60], ['shelves', 1700, 6100, 0], ['shelves', 2900, 8100, 0],
  ['hill', AMBRY.x, AMBRY.z, 320], ['hill', 1700, 7500, 60], ['hill', 2750, 7450, 60], ['hill', 400, 6900, 0], ['hill', 1300, 8200, 0], ['hill', 200, 7900, 0],
  ['cane', -800, 9000, 60], ['cane', 200, 9200, 60], ['cane', 1100, 9300, 40], ['cane', 2600, 8800, 40], ['cane', 2300, 9800, 0],
  ['pitch', PITCH.x, PITCH.z, 120],
  ['burnt', -800, 10300, 0], ['burnt', 100, 10500, 60], ['burnt', 1200, 10500, 60], ['burnt', 2300, 10300, 0],
];
function regionGround(x: number, z: number): [number, number] {
  return [
    x + (fbm2(x / 620, z / 620, 3, 961) - 0.5) * 480 + (fbm2(x / 170, z / 170, 2, 963) - 0.5) * 80,
    z + (fbm2(x / 620 + 4.2, z / 620, 3, 962) - 0.5) * 480 + (fbm2(x / 170 + 1.7, z / 170, 2, 964) - 0.5) * 80,
  ];
}
function regionDists(x: number, z: number): Map<SerraRegion, number> {
  const [wx, wz] = regionGround(x, z), out = new Map<SerraRegion, number>();
  for (const [r, hx, hz, reach] of HEARTS) {
    const d = Math.hypot(wx - hx, wz - hz) - reach;
    if (d < (out.get(r) ?? Infinity)) out.set(r, d);
  }
  // Ambry and its walls are the Hill Country whatever the borders do round them
  const a = Math.hypot(x - AMBRY.x, z - AMBRY.z);
  if (a < 1000) out.set('hill', (out.get('hill') ?? 0) - 2000 * (1 - smoothstep(800, 1000, a)));
  return out;
}

export function serraRegionId(x: number, z: number): SerraRegion {
  if (islesDist(x, z) > -60) return 'shingle';
  if (inDebatable(x, z)) return 'debatable';
  let best: SerraRegion = 'hill', bd = Infinity;
  for (const [r, d] of regionDists(x, z)) if (d < bd) { bd = d; best = r; }
  return best;
}

/** The Hill itself: a long low dome under the city, steeper on its north side. 0 off it. */
export function hillLift(x: number, z: number): number {
  const dx = x - AMBRY.x, dz = (z - AMBRY.z) * (z < AMBRY.z ? 1.15 : 0.95);
  const d = Math.hypot(dx, dz) / HILL_R;
  if (d >= 1) return 0;
  return HILL_LIFT * Math.pow(Math.cos(d * Math.PI * 0.5), 1.6);
}

/** Serra's height, sea floor included (before roads and site flattening, which terrain.ts adds). */
export function serraHeight(x: number, z: number): number {
  const L = serraLandDist(x, z);
  if (L < 0) {
    const n = fbm2(x / 55, z / 55, 3, 12);
    return torAmaGround(x, z, brotherGround(x, z, betterGround(x, z, corrieGround(x, z, ostraGround(x, z, Math.max(3, SEA - 3 - Math.min(9, -L * 0.12) - n * 3), true))))); // (Ostra's mole runs out over the sea)
  }
  if (x < -1300) {
    // The Debatable Land, and the join to the Sallow shore
    const k = smoothstep(-1300, -1460, x) * smoothstep(-160, -60, debatableDist(x, z));
    if (k > 0) { const mine = serraFinish(debatableHeight(x, z), x, z, L, 'debatable'); return k >= 1 ? mine : mine * k + serraMain(x, z, L) * (1 - k); }
  }
  return serraMain(x, z, L);
}
function serraMain(x: number, z: number, L: number): number {
  const n1 = fbm2(x / 160, z / 160, 4, 941), n2 = fbm2(x / 40, z / 40, 3, 942);
  const ds = regionDists(x, z);
  let dmin = Infinity;
  for (const d of ds.values()) dmin = Math.min(dmin, d);
  let sum = 0, wsum = 0;
  for (const [r, d] of ds) {
    const w = Math.pow(Math.max(0, 1 - (d - dmin) / 140), 2);
    if (w <= 0) continue;
    sum += w * regionHeight(r, x, z, n1, n2);
    wsum += w;
  }
  return serraFinish(sum / wsum, x, z, L, serraRegionId(x, z));
}

function regionHeight(reg: SerraRegion, x: number, z: number, n1: number, n2: number): number {
  switch (reg) {
    // Chalk downs behind cold beaches: long swells, dry valleys
    case 'shingle': return SEA + 12 + (fbm2(x / 320, z / 320, 3, 971) - 0.5) * 22 + (n2 - 0.5) * 3;
    // The forest floor: gentle, hollowed where the old trees fell
    case 'sallow': {
      const hollow = smoothstep(0.62, 0.8, fbm2(x / 70, z / 70, 2, 972));
      return SEA + 10 + (n1 - 0.5) * 16 + (n2 - 0.5) * 4 - hollow * 5;
    }
    // Warm rolling ground round the Hill: vineyards and olive terraces
    case 'hill': return SEA + 11 + (n1 - 0.5) * 14 + (n2 - 0.5) * 3;
    // Limestone steps: flat plateaus with crisp edges, cut by gorges
    case 'shelves': {
      const m = fbm2(x / 170, z / 170, 3, 973);
      let h = SEA + 14 + (n2 - 0.5) * 3;
      const lift = Math.max(0, m - 0.36) * 120;
      h += Math.floor(lift / 6) * 6 + Math.min(2, (lift % 6) * 2);
      const gorge = Math.abs(fbm2(x / 260, z / 260, 3, 974) - 0.5);
      if (gorge < 0.03) h = Math.min(h, SEA + 4 + gorge * 120);
      return h;
    }
    // Hot, wet, low: cane fields, mangrove creeks and mud
    case 'cane': {
      const creek = Math.abs(fbm2(x / 90, z / 90, 3, 975) - 0.5);
      return creek < 0.014 ? SEA - 1.5 : SEA + 2 + (n1 - 0.5) * 5 + (n2 - 0.5) * 1.6;
    }
    // The jungle round the tar lake, low and steaming
    case 'debatable': return debatableHeight(x, z);
    case 'pitch': return SEA + 3 + (n1 - 0.5) * 6 + (n2 - 0.5) * 2;
    // Black lava fields in ridges and flows, red rock desert between, the odd cone
    case 'burnt': {
      const flow = 1 - Math.abs(fbm2(x / 120, z / 120, 3, 976) * 2 - 1);
      let h = SEA + 9 + (n1 - 0.5) * 12 + Math.pow(flow, 3) * 10;
      const cx = Math.floor(x / 230), cz = Math.floor(z / 230);
      if (hash2(cx, cz, 977) > 0.82) {
        const d = Math.hypot(x - (cx * 230 + 115), z - (cz * 230 + 115));
        if (d < 70) h += Math.pow(1 - d / 70, 1.4) * 34 - (d < 12 ? (12 - d) * 1.6 : 0);
      }
      return h;
    }
  }
}

function serraFinish(h0: number, x: number, z: number, L: number, reg: SerraRegion): number {
  let h = h0 + hillLift(x, z);
  // (the Pool at Ambry Mouth: the river let out to three times its width, and dredged for ships)
  const rd = riverDistS(x, z) - (x > 3058 && x < 3240 && Math.abs(z - AMBRY_MOUTH.z) < 60 ? 12 * smoothstep(3060, 3070, x) : 0);
  if (rd < 16) h = Math.min(h, SEA - 2 + rd * 0.35 + smoothstep(7, 16, rd) * 8);
  for (const l of SERRA_LAKES) {
    const d = Math.hypot(x - l.x, z - l.z) - l.r * (0.85 + fbm2(x / 50, z / 50, 2, 981) * 0.3);
    if (d < 20) h = Math.min(h, d < 0 ? SEA - 2.5 : SEA + d * 0.35);
  }
  // The shore: chalk cliffs along the Shingle Coast, basalt in the Burnt Reach, beaches elsewhere
  if (L < 150) {
    const cliffs = (reg === 'shingle' && fbm2(x / 120, z / 120, 2, 982) > 0.42 && Math.hypot(x - STAIR.x, z - STAIR.z) > 180) || (reg === 'burnt' && fbm2(x / 90, z / 90, 2, 983) > 0.5);
    h = Math.min(h, cliffs ? SEA + 3 + L * 1.3 : SEA + 0.6 + L * 0.34);
  }
  // Ostra's terraces and harbour, over the shore (world/ostra.ts)
  h = ostraGround(x, z, h);
  // Verrum's level ground inside its walls (world/verrum.ts)
  h = verrumGround(x, z, h);
  // Corrie, a mountain with a village in it (world/corrieLand.ts)
  h = corrieGround(x, z, h);
  h = brotherGround(x, z, h);
  h = betterGround(x, z, h);
  h = torAmaGround(x, z, h);
  return Math.min(90, h);
}

let RSEGS: { ax: number; az: number; bx: number; bz: number; minX: number; maxX: number; minZ: number; maxZ: number }[] | null = null;
function riverDistS(x: number, z: number): number {
  if (!RSEGS) {
    RSEGS = [];
    for (const l of SERRA_RIVERS) for (let i = 0; i < l.length - 1; i++) {
      const [ax, az] = l[i], [bx, bz] = l[i + 1];
      RSEGS.push({ ax, az, bx, bz, minX: Math.min(ax, bx) - 40, maxX: Math.max(ax, bx) + 40, minZ: Math.min(az, bz) - 40, maxZ: Math.max(az, bz) + 40 });
    }
  }
  const px = x + (fbm2(x / 40, z / 40, 2, 55) - 0.5) * 10;
  let best = Infinity;
  for (const s of RSEGS) {
    if (px < s.minX || px > s.maxX || z < s.minZ || z > s.maxZ) continue;
    const dx = s.bx - s.ax, dz = s.bz - s.az, l2 = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, l2 ? ((px - s.ax) * dx + (z - s.az) * dz) / l2 : 0));
    best = Math.min(best, Math.hypot(px - (s.ax + dx * t), z - (s.az + dz * t)));
  }
  return best;
}

/** Top and under blocks for a Serra column (terrain.ts columnBlocks). */
export function serraColumn(x: number, z: number, h: number, maxDiff: number, region: SerraRegion, stony: number, beach: boolean): { top: number; sub: number } {
  // (Much Better: lawn, all of it, down to the sand; and white rock under the Castle)
  if (nearBetter(x, z)) return maxDiff >= 2 && z < MB.z - 128 && h > MB.y + 1 ? { top: stony > 0.62 ? B.MossyStone : stony > 0.4 ? B.Limestone : B.BandedLime, sub: B.Limestone } : maxDiff >= 1 && h > MB.y ? { top: B.FairwayDark, sub: B.FairwayDark } : h > 17 ? { top: B.Grass, sub: h > 24 ? B.Limestone : B.Dirt } : { top: B.Sand, sub: B.Sand };
  if (nearCorrie(x, z) && h > SEA + 1) return h > 62 + (fbm2(x / 14, z / 14, 3, 9104) - 0.5) * 26 + (hash2(x, z, 9105) - 0.5) * 3 && maxDiff < 3 ? { top: stony > 0.6 ? B.SnowGrass : B.Snow, sub: B.Stone } : maxDiff >= 3 ? { top: stony > 0.62 ? B.MossyStone : B.Stone, sub: B.Stone } : { top: stony > 0.76 ? B.MossyStone : h > 37 && fbm2(x / 13, z / 13, 2, 9103) + (hash2(x, z, 9106) - 0.5) * 0.12 > 0.52 ? B.Heather : B.Grass, sub: B.Dirt };
  if (h > SEA + 60 && region !== 'shelves') return { top: maxDiff >= 3 ? B.Stone : B.Snow, sub: B.Stone };
  switch (region) {
    case 'shingle':
      if (beach) return { top: hash2(x, z, 991) < 0.6 ? B.Gravel : B.Sand, sub: B.Gravel };
      if (maxDiff >= 3) return { top: B.TerraCream, sub: B.TerraCream };
      return { top: stony > 0.72 ? B.Gravel : B.Grass, sub: B.Dirt };
    case 'sallow':
      if (beach) return { top: B.Sand, sub: B.Sand };
      if (maxDiff >= 3) return { top: B.MossyStone, sub: B.Stone };
      return { top: stony > 0.7 ? B.MossyStone : stony > 0.56 ? B.Loam : B.Grass, sub: B.Loam };
    case 'debatable': {
      if (beach) return { top: hash2(x, z, 8831) < 0.5 ? B.Gravel : B.Sand, sub: B.Gravel };
      if (maxDiff >= 3) return { top: stony > 0.5 ? B.Stone : B.MossyStone, sub: B.Stone };
      // Heather on the backs, peat and moss in the wet, grass where anybody's tried
      const bog = bogOf(x, z) * 0.7 + fbm2(x / 13, z / 13, 2, 8835) * 0.5 + (hash2(x, z, 8832) - 0.5) * 0.14;
      if (bog > 0.82) return { top: B.Peat, sub: B.Peat };
      const heath = fbm2(x / 46, z / 46, 3, 8833) + (hash2(x, z, 8834) - 0.5) * 0.08;
      return { top: stony > 0.8 ? B.MossyStone : heath > 0.53 ? B.Heather : B.Grass, sub: bog > 0.3 ? B.Peat : B.Dirt };
    }
    case 'hill':
      if (beach) return { top: B.Sand, sub: B.Sand };
      if (maxDiff >= 3) return { top: stony > 0.5 ? B.Sandstone : B.TerraCream, sub: B.Stone };
      return { top: stony > 0.78 ? B.Loam : B.Grass, sub: B.Dirt };
    case 'shelves':
      if (beach) return { top: B.Gravel, sub: B.Gravel };
      // White rock where the ground breaks; down-turf over it everywhere else, with the odd scar of bare stone
      if (maxDiff >= 3) return { top: B.Limestone, sub: B.Limestone };
      return { top: stony > 0.84 ? B.Limestone : stony > 0.78 ? B.Gravel : B.Grass, sub: B.Limestone };
    case 'cane':
      if (h <= SEA + 1) return { top: B.Clay, sub: B.Clay };
      if (beach) return { top: B.Sand, sub: B.Sand };
      return { top: stony > 0.64 ? B.Loam : B.Grass, sub: B.Loam };
    case 'pitch':
      if (h <= SEA + 1) return { top: B.Blackstone, sub: B.Blackstone };
      return { top: stony > 0.6 ? B.Peat : B.Grass, sub: B.Loam };
    case 'burnt':
      if (beach) return { top: B.Ash, sub: B.Basalt };
      if (maxDiff >= 3) return { top: stony > 0.5 ? B.Basalt : B.TerraOrange, sub: B.Basalt };
      if (stony > 0.9) return { top: B.Emberstone, sub: B.Basalt };
      { // drifts of red sand between fields of black lava, their edges a little ragged
        const drift = fbm2(x / 26, z / 38, 2, 984) + (hash2(x, z, 985) - 0.5) * 0.05;
        return { top: drift > 0.56 ? B.RedSand : drift < 0.4 || stony > 0.72 ? B.Basalt : B.Ash, sub: B.Basalt };
      }
  }
}
