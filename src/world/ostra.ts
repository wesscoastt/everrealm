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

/**
 * What a house in Ostra has, beyond four limed walls and a door: each family's house is put together from these
 * to suit the family (world/sites.ts, ostraHouse). court: rooms round an open courtyard. upper: a second storey
 * over the back. tiles: a low tiled roof (otherwise flat and limed, with a parapet). terrace: an outside stair up to
 * the flat roof. vine: a pergola over the door. kiln, oven: a domed kiln or a bread oven beside the house. shop: a
 * counter open onto the lane. garden: a walled yard with an olive. nets, rope, wood: the trade's gear outside. dove:
 * a dovecote on the roof. cistern: a well-head by the door. shutters: blue shutters. lamp: a lantern by the door.
 */
export type HomeHas = 'court' | 'upper' | 'tiles' | 'terrace' | 'vine' | 'kiln' | 'oven' | 'shop' | 'garden' | 'nets' | 'rope' | 'wood' | 'dove' | 'cistern' | 'shutters' | 'lamp' | 'desk' | 'loom';
/** A family's house: who lives there and what they do, where it stands (x 'back' = against the step above), its size, door paint and what it has. */
export interface OstraHome { who: string; trade: string; step: number; x: number | 'back'; z: number; w: number; d: number; paint: string; has: HomeHas[] }

const BLUE = '#2c5a92', DEEP = '#1e3f6e', SEAGREEN = '#2f7a6e', OCHRE = '#c08a2e', RED = '#9a3a2a', SKY = '#4a86c0';
export const OSTRA_HOMES: OstraHome[] = [
  // ---- The Low Town, the front row over the quay
  { who: 'Doros', trade: 'potter', step: 1, x: 2968, z: 5944, w: 11, d: 9, paint: BLUE, has: ['kiln', 'shop', 'terrace'] },
  { who: 'Mela', trade: 'net-mender', step: 1, x: 2967, z: 5961, w: 12, d: 10, paint: SKY, has: ['nets', 'vine', 'shutters', 'cistern'] },
  { who: 'Pholo', trade: 'fisherman', step: 1, x: 2969, z: 5975, w: 10, d: 8, paint: SEAGREEN, has: ['nets', 'terrace', 'lamp'] },
  { who: 'Ria and Kassen', trade: 'fullers', step: 1, x: 2967, z: 5986, w: 12, d: 11, paint: DEEP, has: ['court', 'tiles', 'cistern'] },
  { who: 'Thenos', trade: 'fishmonger', step: 1, x: 2969, z: 6000, w: 10, d: 9, paint: BLUE, has: ['shop', 'upper', 'shutters'] },
  { who: 'Nesso', trade: 'sponge diver', step: 1, x: 2966, z: 6089, w: 10, d: 8, paint: SKY, has: ['nets', 'terrace', 'shutters'] },
  // ---- The Low Town, the back row under the Agora's wall
  { who: 'Ilia', trade: 'weaver', step: 1, x: 'back', z: 5944, w: 12, d: 10, paint: OCHRE, has: ['loom', 'upper', 'vine', 'shutters'] },
  { who: 'Mikon', trade: 'boatwright', step: 1, x: 'back', z: 5958, w: 11, d: 9, paint: RED, has: ['tiles', 'wood', 'shop'] },
  { who: 'Sefa', trade: 'midwife', step: 1, x: 'back', z: 5971, w: 12, d: 12, paint: BLUE, has: ['court', 'cistern', 'lamp'] },
  { who: 'Pamo', trade: 'baker', step: 1, x: 'back', z: 5987, w: 10, d: 8, paint: OCHRE, has: ['oven', 'shop'] },
  { who: 'Delan and Oreia', trade: 'lamp-oil sellers', step: 1, x: 'back', z: 6001, w: 11, d: 10, paint: DEEP, has: ['shop', 'upper', 'dove'] },
  { who: 'Kalas', trade: 'goatherd', step: 1, x: 'back', z: 6015, w: 11, d: 8, paint: SEAGREEN, has: ['garden', 'terrace'] },
  { who: 'Ithe', trade: 'letter-teacher', step: 1, x: 'back', z: 6031, w: 11, d: 10, paint: BLUE, has: ['desk', 'upper', 'vine', 'shutters'] },
  { who: 'Tamo', trade: 'rope-maker', step: 1, x: 'back', z: 6045, w: 10, d: 9, paint: RED, has: ['rope', 'terrace', 'lamp'] },
  { who: 'Evra', trade: 'herb-seller', step: 1, x: 'back', z: 6058, w: 10, d: 9, paint: SEAGREEN, has: ['tiles', 'vine', 'shutters'] },
  { who: 'Dimo', trade: 'quarryman', step: 1, x: 'back', z: 6089, w: 11, d: 9, paint: OCHRE, has: ['upper', 'wood'] },
  // ---- The High Town: the old families, each round its own courtyard
  { who: 'the house of Kallo', trade: 'shipowners', step: 4, x: 'back', z: 5944, w: 15, d: 15, paint: DEEP, has: ['court', 'tiles', 'upper', 'lamp', 'cistern'] },
  { who: 'the house of Asteri', trade: 'keepers of the Lamp in their turn', step: 4, x: 'back', z: 5966, w: 16, d: 16, paint: BLUE, has: ['court', 'tiles', 'lamp', 'shutters'] },
  { who: 'the house of Menos', trade: 'quarry-owners', step: 4, x: 'back', z: 5990, w: 15, d: 15, paint: RED, has: ['court', 'upper', 'terrace', 'wood'] },
  { who: 'the house of Vela', trade: 'olive growers', step: 4, x: 'back', z: 6013, w: 16, d: 14, paint: SEAGREEN, has: ['court', 'tiles', 'garden', 'dove'] },
  { who: 'the house of Orrin', trade: 'archivists', step: 4, x: 'back', z: 6112, w: 15, d: 15, paint: BLUE, has: ['court', 'tiles', 'desk', 'upper', 'shutters'] },
  { who: 'the house of Siphra', trade: 'wine-shippers', step: 4, x: 'back', z: 6134, w: 16, d: 16, paint: OCHRE, has: ['court', 'tiles', 'vine', 'cistern'] },
  { who: 'the house of Nerra', trade: 'physicians', step: 4, x: 'back', z: 6158, w: 15, d: 14, paint: SKY, has: ['court', 'upper', 'garden', 'lamp'] },
  { who: 'the house of Thalla', trade: 'shepherds grown rich', step: 4, x: 'back', z: 6186, w: 15, d: 15, paint: RED, has: ['court', 'tiles', 'terrace', 'dove'] },
];

/** The west (landward) edge of the High Town's back row over a run of rows: where a building there can start. */
const backX0 = (z0: number, z1: number): number => {
  let x = 0;
  for (let z = z0 - 2; z <= z1 + 2; z++) x = Math.max(x, Math.ceil(stepEast(5, z)) + 3);
  return x;
};
/**
 * The Lot hall, on the High Town north of the stair head, where every spring the Assembly's officers are drawn: its
 * porch on the lane, and inside, the Lot Stone (a slab with a slot for every citizen's name-tile) and the bean tube.
 */
export const LOT_HALL = { x0: backX0(6040, 6064), z0: 6040, w: 15, d: 25 };
/** The archive, on the High Town south of the stair head: the city's rolls, the Lamp's book and the Assembly's minutes. */
export const ARCHIVE = { x0: backX0(6089, 6105), z0: 6089, w: 13, d: 17 };
/** The Shepherds' Gate, behind the temple on the stair's line, where the road from the Ambry Mouth road comes up. */
export const SHEPHERDS_GATE = { x: OSTRA_X0, z: OSTRA.z };
/** The Lamp's house on the top step, north of the temple: the households' oil jars, the Keepers' porch along its south front. */
export const LAMP_HOUSE = { x0: 2790, z0: 6053, w: 17, d: 8 };
/** The Menos tip on the Point, the headland north of the quay: where Doros Menos stands by the stop-beam, and the yard's level. */
export const MENOS_TIP = { x: 3030, z: 5916, y: 30 };
