import { B } from './blocks';
import { hash2 } from './noise';

// THE LAZARET, the quarantine island off Ambry Mouth (docs/CONTINENT3.md). If there's fever aboard, you stop here for forty days. The
// forty are counted by a bell at dawn. Hardly anybody comes now. There are two doctors, a priest, a man who smokes the letters, and
// fourteen people in the cells who've got better, or haven't, and have nowhere else to be. And there's a ship.
//
//   the Court          a brick wall with one gate. Eight cells down each side, each with its own door, its own chimney and its number
//   the Airing Hall    where a ship's cargo was hung in the wind till it was fit to touch. Four hundred years of bored sailors have
//                      drawn on the walls
//   the Halves         the doctors' house. There's a white line down the middle of the floor
//   the Talking Shed   two rows of bars with a gap between them that you can't reach across. Visitors stand on one side
//   the Landing        the island packet's jetty, and the long jetty, where the Patience lies under a yellow flag
//   the Old House      an abbey, before the sea took the end of the island off. Its nave goes down under the water

export const LAZARET = { x: 3560, z: 7618, y: 22 };
const T = LAZARET.y;
export const COURT = { x0: 3524, x1: 3596, z0: 7584, z1: 7660 };
export const LANDING = 17;
export const PATIENCE = { x: 3532, z: 7742.6, deck: 18 };
/** The cells, 1 to 16: odd numbers down the west side, even down the east. */
export const CELLS = Array.from({ length: 16 }, (_, i) => ({ n: i + 1, west: i % 2 === 0, z: 7588 + (i >> 1) * 8 }));
/** Inside cell n, `inn` steps from its door and `side` along (south is +). */
export const inCell = (n: number, inn: number, side = 0) => { const c = CELLS[n - 1]; return { x: c.west ? COURT.x0 + 8.5 - inn : COURT.x1 - 7.5 + inn, y: T, z: c.z + 4.5 + side }; };
export const HALL = { x0: 3536, x1: 3584, z0: 7586, z1: 7599 };
export const HALVES = { x0: 3566, x1: 3582, z0: 7622, z1: 7632 };
export const CHAPEL = { x0: 3538, x1: 3548, z0: 7616, z1: 7632 };
export const SMOKE = { x0: 3541, x1: 3548, z0: 7644, z1: 7650 };
export const SHED = { x: 3573, z: 7672 };
export const ABBEY = { x0: 3638, x1: 3674, z0: 7602, z1: 7622, y: 15 };
export const YARD = { x0: 3536, x1: 3584, z0: 7562, z1: 7580 };

type PropIn = { t: string; x: number; y: number; z: number; ry?: number; r?: number; h?: number; len?: number; span?: number; rise?: number; mat?: string; plain?: boolean; open?: boolean; color?: string; hull?: string; ship?: string; sails?: string; lit?: boolean; item?: string; tint?: number; swing?: boolean; doorKind?: string; text?: string; altar?: boolean };

export function buildLazaret(ground: (x: number, z: number) => number, set: (x: number, y: number, z: number, b: number) => void, prop: (p: PropIn) => void): void {
  const E = Math.PI / 2, W = -Math.PI / 2, S = 0, N = Math.PI;
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, b: number) => { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) set(x, y, z, b); };
  const door = (x: number, y: number, z: number, nx: number, nz: number, color: string, kind = 'painted') => prop({ t: 'furn', item: 'doorOpen', swing: true, doorKind: kind, color, x: x + 0.5 - nz * 0.42 - nx * 0.5, y, z: z + 0.5 + nx * 0.42 - nz * 0.5, ry: Math.atan2(nx, nz) });
  const furn = (item: string, x: number, y: number, z: number, ry = 0, tint?: number) => prop({ t: 'furn', item, x, y, z, ry, ...(tint === undefined ? {} : { tint }) });
  const lamp = (x: number, y: number, z: number, r = 6, post = false) => { if (post) prop({ t: 'lantern', x, y, z }); else furn('lamp', x, y, z); prop({ t: 'glow', x, y: y + 0.6, z, r, color: '#ffcf8a', lit: true }); };
  const roof = (x0: number, x1: number, z0: number, z1: number, y: number, alongZ: boolean, rise: number, over = 1.6, open = false) => prop({ t: 'roof', x: (x0 + x1 + 1) / 2, y, z: (z0 + z1 + 1) / 2, len: (alongZ ? z1 - z0 : x1 - x0) + 1 + over, span: (alongZ ? x1 - x0 : z1 - z0) + 1 + over, rise, ry: alongZ ? E : 0, mat: 'red', plain: true, ...(open ? { open: true } : {}) });
  const C = COURT, green = (x: number, z: number) => (hash2(x, z, 7801) > 0.9 ? B.FlowerGrass : B.Grass);

  // ---- The ground: level for the court and the graves; a road from the gate to the landing; the landing itself
  for (let z = 7558; z <= 7690; z++) for (let x = 3518; x <= 3602; x++) {
    const g = ground(x, z), yard = x >= C.x0 && x <= C.x1 && z >= C.z0 && z <= C.z1, walk = yard && (Math.abs(x - 3560) < 3 || Math.abs(z - 7610) < 2 || Math.abs(z - 7638) < 2 || x === C.x0 + 9 || x === C.x1 - 9 || x === C.x0 + 10 || x === C.x1 - 10), road = z > C.z1 && Math.abs(x - 3560) < 3;
    if (!yard && !road && Math.abs(g - T) > 5) continue;
    for (let y = Math.min(g, T) - 2; y < T; y++) set(x, y, z, y === T - 1 ? (walk || road ? (hash2(x, z, 7802) > 0.8 ? B.Cobble : B.BrickPave) : green(x, z)) : B.Dirt);
    for (let y = T; y < Math.max(g, T) + 12; y++) set(x, y, z, B.Air);
  }
  const stairY = (z: number) => Math.max(LANDING, Math.min(T, T - Math.floor((z - 7704) / 3)));
  for (let z = 7691; z <= 7721; z++) for (let x = 3554; x <= 3566; x++) { const mid = Math.abs(x - 3560) < 3, y0 = stairY(z), g = ground(x, z); if (!mid && Math.abs(x - 3560) > 3 && g <= y0) continue; const y = mid || Math.abs(x - 3560) === 3 ? y0 + (mid ? 0 : 1) : g; if (Math.abs(x - 3560) > 3) continue; for (let q = Math.min(g, y) - 2; q < y; q++) set(x, q, z, mid ? (hash2(x, z, 7803) > 0.8 ? B.Cobble : B.BrickPave) : B.RedBrick); for (let q = y; q < Math.max(g, y) + 12; q++) set(x, q, z, B.Air); }
  for (let z = 7719; z <= 7728; z++) for (let x = 3512; x <= 3580; x++) { const g = ground(x, z), edge = z === 7728 || x === 3512 || x === 3580; for (let y = 6; y < LANDING; y++) set(x, y, z, y === LANDING - 1 ? (edge ? B.Ashlar : hash2(x, z, 7804) > 0.88 ? B.Cobble : B.Flagstone) : B.StoneBrick); for (let y = LANDING; y < Math.max(g, LANDING) + 12; y++) set(x, y, z, B.Air); if (z === 7719 && Math.abs(x - 3560) > 3) { const top = Math.max(ground(x, z - 1), LANDING + 1), butt = (x - 3512) % 8 === 4; for (let y = LANDING - 1; y <= top; y++) set(x, y, z - 1, y === top ? B.Ashlar : y < LANDING + 1 ? B.StoneBrick : (y - LANDING) % 4 === 0 ? B.Ashlar : B.RedBrick); if (butt) for (let y = LANDING; y < top - 1; y++) set(x, y, z, B.Ashlar); } }

  // ---- The court wall, and its one gate
  for (let x = C.x0 - 1; x <= C.x1 + 1; x++) for (let z = C.z0 - 1; z <= C.z1 + 1; z++) {
    if (x > C.x0 - 1 && x < C.x1 + 1 && z > C.z0 - 1 && z < C.z1 + 1) continue; const gate = z === C.z1 + 1 && Math.abs(x - 3560) <= 2;
    for (let k = -2; k < 6; k++) set(x, T + k, z, gate && k >= 0 && k < 4 ? B.Air : k < 1 ? B.StoneBrick : k === 5 ? B.Ashlar : hash2(x, z + k * 7, 7805) > 0.93 ? B.Ashlar : B.RedBrick);
  }
  for (const x of [3556, 3564]) box(x, x, T, T + 7, C.z1 + 1, C.z1 + 2, B.Ashlar); box(3556, 3564, T + 4, T + 7, C.z1 + 1, C.z1 + 2, B.Ashlar); box(3557, 3563, T + 5, T + 6, C.z1 + 2, C.z1 + 2, B.Lime);
  prop({ t: 'sign', x: 3565.8, y: T, z: C.z1 + 4.2, ry: S, text: 'THE LAZARET\nForty days' }); for (const x of [3555, 3565.6]) lamp(x, T, C.z1 + 3.4, 8, true);
  prop({ t: 'yellowJack', x: 3560.5, y: T + 8, z: C.z1 + 2, h: 7 });

  // ---- The cells: two long rows, a chimney to each
  for (const c of CELLS) {
    const x0 = c.west ? C.x0 : C.x1 - 7, x1 = x0 + 7, front = c.west ? x1 : x0, back = c.west ? x0 : x1, dir = c.west ? 1 : -1, z0 = c.z, z1 = c.z + 8;
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const wall = x === x0 || x === x1 || z === z0 || z === z1; set(x, T - 1, z, wall ? B.StoneBrick : B.Flagstone); for (let k = 0; k < 5; k++) set(x, T + k, z, k === 4 ? (wall ? B.Ashlar : B.Floorboards) : wall ? (k === 0 ? B.StoneBrick : B.Lime) : B.Air); }
    const zm = c.z + 4; for (let k = 0; k < 2; k++) set(front, T + k, zm, B.Air); set(front, T - 1, zm, B.Ashlar); door(front, T, zm, dir, 0, c.n === 9 ? '#4a7a3a' : '#5a4632', 'rough'); set(front, T + 1, zm + 2, B.Window);
    for (let k = 0; k < 12; k++) for (const dz of [0, 1]) set(back, T + k, zm + dz, k === 11 ? B.SootStone : k === 9 ? B.Ashlar : B.RedBrick); for (const dz of [-1, 2]) set(back, T + 10, zm + dz, B.RedBrick);
    const bx = back + 0.5; furn('hearth', bx + dir * 1, T, zm + 1, c.west ? E : W); furn('bed', bx + dir * 2.4, T, z0 + 1.9, dir > 0 ? E : W); furn('stool', bx + dir * 4.4, T, z1 - 1.8); if (c.n % 3) furn('table', bx + dir * 2.8, T, z1 - 1.4, N); else furn('chest', bx + dir * 2.8, T, z1 - 1.4, N);
    prop({ t: 'glow', x: bx + dir * 2, y: T + 1.4, z: zm + 1, r: 5, color: '#ffb070', lit: c.n % 2 === 1 || c.n > 8 }); if (c.n % 4 !== 2) prop({ t: 'smoke', x: bx, y: T + 12.2, z: zm + 1 });
    prop({ t: 'sign', x: front + 0.5 + dir * 1.1, y: T, z: zm - 1.6, ry: dir > 0 ? E : W, text: String(c.n) }); if (c.n % 3 === 1) prop({ t: 'planter', x: front + 0.5 + dir * 1.2, y: T, z: zm + 2.6, ry: dir > 0 ? E : W });
  }
  for (const west of [true, false]) { const x0 = west ? C.x0 : C.x1 - 7; roof(x0, x0 + 7, 7588, 7652, T + 5, true, 3.4); }

  // ---- The Airing Hall
  {
    const H = HALL; for (let z = H.z0; z <= H.z1; z++) for (let x = H.x0; x <= H.x1; x++) {
      const side = z === H.z0 || z === H.z1, end = x === H.x0 || x === H.x1, u = (x - H.x0) % 6, pier = u === 0;
      set(x, T - 1, z, side || end ? B.StoneBrick : (x + z) % 2 ? B.BrickPave : B.Flagstone);
      for (let k = 0; k < 7; k++) { const arch = z === H.z1 && !pier && (k < 4 || (k === 4 && u > 1 && u < 5)); set(x, T + k, z, !side && !end ? B.Air : arch ? B.Air : z === H.z0 && k > 0 && k < 5 && !pier ? B.Scrawl : k === 6 ? B.Ashlar : k === 0 ? B.StoneBrick : B.RedBrick); }
      if (pier && !side && !end) set(x, T + 6, z, B.OakLog);
    }
    for (let x = H.x0 + 9; x < H.x1; x += 12) for (const z of [7591]) for (let k = 0; k < 6; k++) set(x + 3, T + k, z + 1, B.OakLog);
    roof(H.x0, H.x1, H.z0, H.z1, T + 7, false, 5.5, 2);
    for (let i = 0; i < 5; i++) prop({ t: 'washLine', x: 3541 + i * 9, y: T, z: 7596.2, ry: 0, len: 5 });
    for (const [x, z, b] of [[3539, 7588, B.Wool], [3540, 7588, B.Wool], [3539, 7589, B.Hay], [3578, 7588, B.Hay], [3579, 7588, B.Wool], [3579, 7589, B.Hay], [3580, 7588, B.Hay]] as const) set(x, T, z, b); set(3539, T + 1, 7588, B.Hay); set(3579, T + 1, 7588, B.Wool);
    for (const x of [3546.5, 3556.5, 3567.5, 3573.5]) { furn('crate', x, T, 7588.4, 0.2); furn('barrel', x + 1.2, T, 7588.2); } furn('desk', 3560.5, T, 7590.2, S); for (const x of [3545, 3575]) lamp(x, T, 7593.6, 8, true);
  }

  // ---- The Halves: one house, two doors, two of everything, and the line
  {
    const H = HALVES, mid = (H.x0 + H.x1) / 2, h = T;
    for (let z = H.z0; z <= H.z1; z++) for (let x = H.x0; x <= H.x1; x++) {
      const wall = x === H.x0 || x === H.x1 || z === H.z0 || z === H.z1, left = x < mid;
      set(x, h - 1, z, wall ? B.StoneBrick : x === mid ? B.Lime : left ? B.Floorboards : B.DarkPlanks);
      for (let k = 0; k < 5; k++) set(x, h + k, z, k === 4 ? (wall ? B.Ashlar : B.Floorboards) : wall ? (k === 0 ? B.StoneBrick : x === mid ? B.Ashlar : left ? B.BluePlaster : B.OchrePlaster) : B.Air);
    }
    for (const [x, col] of [[mid - 4, '#2f4a6a'], [mid + 4, '#8a4a2a']] as const) { for (let k = 0; k < 2; k++) set(x, h + k, H.z1, B.Air); door(x, h, H.z1, 0, 1, col); for (const d of [-2, 2]) set(x + d, h + 1, H.z1, B.Window); prop({ t: 'glow', x: x + 0.5, y: h + 2.6, z: 7627.5, r: 6, color: '#ffcf8a', lit: true }); }
    roof(H.x0, H.x1, H.z0, H.z1, h + 5, false, 4);
    for (const [x, d, r] of [[H.x0 + 1.5, 1, E], [H.x1 - 0.5, -1, W]] as const) { furn('hearth', x, h, 7627.5, r); furn('bed', x + d * 0.9, h, H.z0 + 1.9, r); furn('desk', x + d * 3.6, h, H.z0 + 1.7, S); furn('f_bookcase', x + d * 5.6, h, H.z0 + 1.4, S); furn('table', x + d * 3.8, h, 7627.2, r); furn('chair', x + d * 5.2, h, 7627.2, -r); const cx = d > 0 ? H.x0 : H.x1; for (let k = 0; k < 11; k++) set(cx, h + k, 7627, B.RedBrick); prop({ t: 'smoke', x: cx + 0.5, y: h + 11.2, z: 7627.5 }); }
    prop({ t: 'planter', x: mid - 6.4, y: h, z: H.z1 + 1.9, ry: S }); prop({ t: 'bench', x: mid + 7, y: h, z: H.z1 + 2, ry: S });
  }

  // ---- The chapel, and the bell that counts the days
  {
    const K = CHAPEL, xm = (K.x0 + K.x1) / 2; for (let z = K.z0; z <= K.z1; z++) for (let x = K.x0; x <= K.x1; x++) { const wall = x === K.x0 || x === K.x1 || z === K.z0 || z === K.z1; set(x, T - 1, z, wall ? B.StoneBrick : x === xm ? B.Ashlar : B.Flagstone); for (let k = 0; k < 6; k++) set(x, T + k, z, k === 5 ? (wall ? B.Ashlar : B.Floorboards) : wall ? ((x + z) % 4 === 0 && (z === K.z0 || z === K.z1) ? B.Ashlar : B.Lime) : B.Air); if ((x === K.x0 || x === K.x1) && (z - K.z0) % 4 === 2) for (const k of [1, 2]) set(x, T + k, z, B.Window); }
    for (let k = 0; k < 3; k++) set(xm, T + k, K.z1, k < 2 ? B.Air : B.Ashlar); door(xm, T, K.z1, 0, 1, '#4a3a52', 'carved'); roof(K.x0, K.x1, K.z0, K.z1, T + 6, true, 4.6);
    box(xm - 2, xm + 2, T + 6, T + 10, K.z1, K.z1, B.Lime); box(xm - 1, xm + 1, T + 11, T + 13, K.z1, K.z1, B.Air); for (const x of [xm - 2, xm + 2]) box(x, x, T + 11, T + 13, K.z1, K.z1, B.Lime); box(xm - 2, xm + 2, T + 14, T + 14, K.z1, K.z1, B.Ashlar); set(xm, T + 15, K.z1, B.Ashlar); set(xm, T + 13, K.z1, B.OakLog); set(xm, T + 12, K.z1, B.Brass);
    for (let z = 7621; z <= 7628; z += 2.4) for (const x of [xm - 2.4, xm + 3.4]) prop({ t: 'bench', x, y: T, z, ry: N }); prop({ t: 'furn', item: 'candles', x: xm + 0.5, y: T, z: K.z0 + 1.8, ry: S, altar: true }); prop({ t: 'glow', x: xm + 0.5, y: T + 1.8, z: K.z0 + 2, r: 7, color: '#ffc070', lit: true }); furn('desk', K.x1 - 1.2, T, K.z0 + 1.8, S);
  }

  // ---- The smokehouse, for the letters; the well; trees; the long table where they all eat in summer
  {
    const K = SMOKE; for (let z = K.z0; z <= K.z1; z++) for (let x = K.x0; x <= K.x1; x++) { const wall = x === K.x0 || x === K.x1 || z === K.z0 || z === K.z1; set(x, T - 1, z, wall ? B.StoneBrick : B.Flagstone); for (let k = 0; k < 5; k++) set(x, T + k, z, k === 4 ? (wall ? B.RedBrick : B.SootStone) : wall ? (k === 0 ? B.StoneBrick : B.RedBrick) : B.Air); }
    for (let k = 0; k < 2; k++) set(K.x1, T + k, 7647, B.Air); door(K.x1, T, 7647, 1, 0, '#7a2a24', 'dutch'); set(K.x1, T + 1, 7649, B.Window); set(K.x1, T + 1, 7645, B.Window); roof(K.x0, K.x1, K.z0, K.z1, T + 5, true, 3);
    for (let k = 0; k < 10; k++) set(K.x0, T + k, 7647, B.RedBrick); prop({ t: 'smoke', x: K.x0 + 0.5, y: T + 10.2, z: 7647.5 }); furn('hearth', K.x0 + 1.5, T, 7647.5, E); prop({ t: 'sheetLine', x: 3544, y: T, z: 7645.6, ry: 0, len: 4 }); furn('desk', 3545.4, T, 7649.4, N); furn('shelves', 3543, T, 7649.6, N); prop({ t: 'glow', x: 3544.5, y: T + 2, z: 7647.5, r: 5, color: '#ff9a5a', lit: true });
  }
  prop({ t: 'well', x: 3560.5, y: T, z: 7638.5 }); furn('table', 3553.4, T, 7626.5, E); for (const z of [7624.6, 7628.4]) prop({ t: 'bench', x: 3553.4, y: T, z, ry: z < 7626 ? S : N });
  for (const [x, z] of [[3552, 7606.5], [3569, 7606.5], [3551, 7641], [3570, 7645], [3554.5, 7655], [3567, 7655]]) lamp(x, T, z, 9, true);
  prop({ t: 'washLine', x: 3574, y: T, z: 7649, ry: 0.1, len: 6 }); for (let i = 0; i < 3; i++) prop({ t: 'bedPlants', x: 3576, y: T, z: 7612 + i * 2, ry: 0, len: 7, tint: i % 3 }); prop({ t: 'beehive', x: 3582.5, y: T, z: 7611.5 });

  // ---- The Talking Shed, outside the gate: bars, a gap, and bars
  {
    const { x, z } = SHED; for (let dz = -5; dz <= 5; dz++) for (let dx = -7; dx <= 7; dx++) set(x + dx, T - 1, z + dz, Math.abs(dz) < 2 ? B.Gravel : B.Flagstone);
    for (const dx of [-7, 0, 7]) for (const dz of [-5, 5]) for (let k = 0; k < 4; k++) set(x + dx, T + k, z + dz, B.OakLog); for (let dx = -7; dx <= 7; dx++) for (const dz of [-5, 5]) set(x + dx, T + 4, z + dz, B.OakLog); prop({ t: 'roof', x: x + 0.5, y: T + 5, z: z + 0.5, len: 17, span: 13, rise: 3, ry: 0, mat: 'red', open: true });
    for (const dz of [-1.8, 1.8]) prop({ t: 'bars', x: x + 0.5, y: T, z: z + 0.5 + dz, ry: 0, len: 13, rise: 3 }); for (const dx of [-7, 7]) for (let dz = -1; dz <= 1; dz++) for (let k = 0; k < 3; k++) set(x + dx, T + k, z + dz, B.RedBrick);
    prop({ t: 'bench', x: x + 3, y: T, z: z + 4, ry: N }); prop({ t: 'bench', x: x + 3, y: T, z: z - 3, ry: S }); lamp(x - 5, T, z + 4, 7);
  }

  // ---- The graves, in rows, north of the wall. Whoever they were, they get a stone and a number
  for (let r = 0; r < 5; r++) for (let i = 0; i < 12; i++) if (hash2(r, i, 7806) > 0.08) prop({ t: 'grave', x: YARD.x0 + 2.5 + i * 4 + (hash2(i, r, 7807) - 0.5) * 0.5, y: T, z: YARD.z0 + 2 + r * 3.6, ry: (hash2(i, r, 7808) - 0.5) * 0.16, tint: (r + i) % 3 });
  for (let k = 0; k < 2; k++) set(3590, T + k, C.z0 - 1, B.Air); set(3590, T - 1, C.z0 - 1, B.Ashlar); door(3590, T, C.z0 - 1, 0, -1, '#4a3a2a', 'rough'); // (a back gate to them)
  prop({ t: 'bench', x: 3586.5, y: T, z: 7571, ry: W });

  // ---- The landing: the packet's sheds, and the long jetty with the Patience at it
  prop({ t: 'crane', x: 3574.5, y: LANDING, z: 7723.5, ry: S }); furn('crate', 3570, LANDING, 7721.4, 0.2); furn('barrel', 3571.6, LANDING, 7721.2); for (const x of [3516.5, 3538.5, 3552.5]) lamp(x, LANDING, 7726.6, 8, true); prop({ t: 'bench', x: 3547, y: LANDING, z: 7721.4, ry: S }); prop({ t: 'lobsterPots', x: 3521, y: LANDING, z: 7721.6, ry: 0 });
  box(3531, 3533, LANDING - 1, LANDING - 1, 7729, 7738, B.Planks); for (let z = 7731; z <= 7738; z += 3) for (const x of [3531, 3533]) for (let y = 2; y < LANDING - 1; y++) if (y >= ground(x, z) - 1) set(x, y, z, B.OakLog); for (let z = 7729; z <= 7738; z++) for (let x = 3531; x <= 3533; x++) for (let y = LANDING; y < LANDING + 8; y++) set(x, y, z, B.Air);
  prop({ t: 'sign', x: 3530.2, y: LANDING, z: 7727.6, ry: S, text: 'NOBODY ASHORE\nNobody aboard' }); prop({ t: 'yellowJack', x: 3535.5, y: LANDING, z: 7727.4, h: 6 });
  prop({ t: 'ship', ship: 'carrack', x: PATIENCE.x + 0.5, y: 15.86, z: PATIENCE.z, ry: 0, sails: 'furled', color: '#c8a050', hull: '#4a5a4a' }); prop({ t: 'boat', x: 3518.5, y: 15.9, z: 7731.5, ry: 0.2 });

  // ---- The Old House: an abbey with its feet in the sea
  {
    const A = ABBEY, zm = (A.z0 + A.z1) / 2, floor = (x: number) => A.y - Math.max(0, Math.floor((x - 3654) / 4));
    for (let x = 3598; x < A.x0; x++) for (let z = zm - 1; z <= zm + 1; z++) { const u = (x - 3598) / (A.x0 - 3598), y = Math.round(T + (A.y + 1 - T) * Math.min(1, Math.max(0, u * 1.15 - 0.1))), g = ground(x, z); for (let q = Math.min(g, y) - 2; q < y; q++) set(x, q, z, hash2(x, z, 7809) > 0.6 ? B.MossyCobble : B.Gravel); for (let q = y; q < Math.max(g, y) + 10; q++) set(x, q, z, B.Air); }
    for (let x = A.x0; x <= A.x1; x++) for (let z = A.z0; z <= A.z1; z++) {
      const side = z === A.z0 || z === A.z1, west = x === A.x0, east = x === A.x1, f = floor(x), g = ground(x, z), u = (x - A.x0) % 6, col = (z === A.z0 + 6 || z === A.z1 - 6) && u === 3;
      const top = Math.round((west ? 15 : side ? 11 : 0) - (x - A.x0) * 0.16 + hash2(x >> 1, z >> 1, 7810) * 5 - (side ? hash2(x >> 3, z, 7811) * 7 : 0));
      for (let y = Math.min(g, f) - 2; y < f; y++) set(x, y, z, y === f - 1 ? (hash2(x, z, 7812) > 0.5 ? B.MossyCobble : B.MossyStone) : B.StoneBrick);
      for (let y = f; y < Math.max(g, 16) + 16; y++) {
        const k = y - f, win = side && u > 1 && u < 5 && k > 2 && k < 9, doorway = west && Math.abs(z - zm) <= 1 && k < 5, rose = west && Math.hypot(z - zm, k - 10) < 2.6;
        const solid = (side || west || (east && k < 4)) ? k < Math.max(2, top) && !win && !doorway && !rose : col ? k < 7 - hash2(x, z, 7813) * 5 : false;
        set(x, y, z, solid ? (y < 17 && hash2(x, y * 3 + z, 7814) > 0.6 ? B.Barnacle : hash2(x + y, z, 7815) > 0.55 ? B.MossyStone : B.Limestone) : y < 16 ? B.Water : B.Air);
      }
    }
    prop({ t: 'motes', x: 3650, y: 18, z: zm, r: 7, h: 6, color: '#cfe8e0' });
  }
}
