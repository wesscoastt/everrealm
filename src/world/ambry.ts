/**
 * Ambry, the great city on the Hill (docs/AMBRY.md): where its walls run, its gates stand, its main streets climb and
 * its bridges cross the Lisse. World coordinates. The builders are in world/sites.ts under "Ambry".
 */
import { AMBRY } from './serra';

export const AX = AMBRY.x, AZ = AMBRY.z;
type P = [number, number];
const at = (pts: P[]): P[] => pts.map(([dx, dz]) => [AX + dx, AZ + dz]);

/** The New Wall, the bankers' wall of the last century: its corners, clockwise from the North Gate. */
export const NEW_WALL: P[] = at([
  [0, -432], [150, -418], [290, -362], [388, -252], [440, -122], [444, -40], [448, 92], [432, 228], [384, 366], [252, 442],
  [112, 470], [0, 462], [-142, 468], [-282, 430], [-392, 340], [-452, 220], [-462, 92], [-450, -20], [-440, -142], [-382, -272],
  [-282, -372], [-150, -420],
]);
/** The Second Wall, at the Hill's foot: older, whole, the town spilled over it long ago. */
export const SECOND_WALL: P[] = at([
  [0, -236], [128, -202], [218, -112], [240, 10], [214, 130], [128, 214], [0, 240], [-130, 212], [-220, 120], [-242, 0],
  [-214, -120], [-122, -204],
]);
/** Where the Second Wall was pulled down for the Weavers' long houses (between these two corners, by index). */
export const SECOND_BREACH: [number, number] = [1, 2];
/** The Old Wall round the top: only these stretches still stand (arcs as [start angle, end angle] in radians, clockwise from east). */
export const OLD_WALL = { r: 112, arcs: [[-2.7, -1.75], [1.9, 2.6]] as [number, number][] };

/** The gates of the New Wall, where the four roads come in. */
export const GATES = {
  north: { x: AX, z: AZ - 432, alongX: true },
  east: { x: AX + 444, z: AZ - 40, alongX: false },
  south: { x: AX, z: AZ + 462, alongX: true },
  west: { x: AX - 450, z: AZ - 20, alongX: false },
} as const;
export type GateId = keyof typeof GATES;

/**
 * The four main streets, from each gate up to the cathedral square, and the line each climbs by: Stair Street
 * straight up the north slope through Piazza Nova and the Bishop's Arch; the Corso in from the east past the Baths;
 * Bridge Street from the south over the Goldsmiths' Bridge and round the cathedral's west side; Sallow Street from
 * the west past the University.
 */
export const STREETS: { id: string; name: string; w: number; pts: P[] }[] = [
  { id: 'stair', name: 'Stair Street', w: 3, pts: at([[0, -440], [0, -300], [6, -236], [14, -200], [14, -146], [4, -112], [0, -60]]) },
  { id: 'corso', name: 'the Corso', w: 3, pts: at([[452, -40], [330, -34], [240, 6], [170, 4], [110, -6], [60, -14], [40, -16]]) },
  { id: 'bridge', name: 'Bridge Street', w: 3, pts: at([[0, 470], [-16, 420], [-40, 392], [-40, 326], [-30, 286], [0, 240], [4, 160], [-30, 132], [-46, 100], [-46, 40], [-38, 4], [-32, -8]]) },
  { id: 'sallow', name: 'Sallow Street', w: 3, pts: at([[-458, -20], [-330, -16], [-242, 0], [-180, 8], [-120, 4], [-70, -6], [-40, -14]]) },
];

/** The bridges over the Lisse: the Goldsmiths' Bridge on Bridge Street, and the New Bridge to the east for the carts. */
export const BRIDGES = [
  { id: 'goldsmiths', name: 'The Goldsmiths’ Bridge', x: AX - 40, z0: AZ + 326, z1: AZ + 392, w: 6 },
  { id: 'newbridge', name: 'The New Bridge', x: AX + 200, z0: AZ + 304, z1: AZ + 362, w: 4 },
];

/** The cathedral square on the Top, and Piazza Nova on the north slope: cut level, walled where the slope falls away. */
export const TOP_SQUARE = { x: AX, z: AZ - 30, rx: 34, rz: 26 };
export const PIAZZA_NOVA = { x: AX + 40, z: AZ - 172, rx: 46, rz: 28 };
/**
 * The Corvo Job (docs/HEIST.md; the group dungeon gd-corvo): its door is the strongroom door in the back wall of the
 * counting house's banking hall on Piazza Nova (the piazza floor is 45), and its halls' origin and floor are deep
 * under the Hill, south of the square, where the ground stands over forty high above the whole of them.
 */
export const CORVO_DOOR = { x: AX + 77, z: AZ - 236, y: 45 };
export const CORVO_HALLS = { x: AX - 40, z: AZ - 110, f: 12 };
/**
 * Under the Hill (the raid gd-underhill: data/underhill.ts, world/underhill.ts): its origin, the last valve, and its floor (a
 * stand height, below the world's old foot). It runs east from here, and its last hall lies straight under the crypt.
 */
export const UNDERHILL = { x: AX - 150, z: AZ + 82, f: -20 };
/**
 * Saint Ilse's crypt, under the drum (world/sites.ts buildAmbryTop): round, fourteen across the middle, its floor `y`
 * (the stand height: the cathedral floor, 61, less twelve). The stair comes down from the west aisle by `stair` (the
 * top step, in the nave); the Corvo pipe comes in through the east wall and goes down the shaft in the middle.
 */
export const CRYPT = { x: AX, z: AZ + 82, y: 49, r: 14, stair: { x: AX - 12, z: AZ + 47 } };

/** Inside a polygon (even-odd). */
export function inPoly(x: number, z: number, poly: P[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
/** Inside the New Wall: Ambry proper. */
export const inAmbry = (x: number, z: number) => inPoly(x, z, NEW_WALL);
