import { B } from './blocks';
import { hash2 } from './noise';

// KLEFT, the Shelvers' cave town (docs/CONTINENT3.md, the Shelves). A canyon in the limestone, forty wide and sixty deep,
// two hours west of the Ostra road, with a town in both its walls:
//
//   The Front   the west wall: four galleries cut one over another in the sheer face of the Loaf, a pillar of rock with
//               pasture on its top. Doors, windows, a hall with a carved front, the cheese caves, and a wall of dove holes.
//   The Brow    the east wall: the old town, under an overhang as big as a cathedral. Free-standing houses with flat roofs,
//               round corn stores, a tower that goes right up and touches the rock, a fig tree, and the spring.
//   The Line    the rope bridge between them, sixteen blocks up.
//
// The Shelvers built Ostra out of the stone they took from walls like these. Nobody here has ever built a room. When you
// want one you cut it, and what you cut out you carry down to the canyon floor yourself, which is why the rooms are small.

/** The Front's line (the first open cell is one more) and the Brow's (the first cell of rock), at z. */
export const frontAt = (z: number) => Math.floor(2222 - 8 * ((z - 6607) / 26) ** 2);
export const browAt = (z: number) => Math.round(2268 - (z - 6612) * 0.4);
/** The hard yellow beds, by height: the same ones all across the Shelves (world/terrain.ts deepBlock). */
export const yellowBed = (y: number) => y === 27 || y === 35 || y === 43 || y === 44 || y === 58 || y === 59 || y === 60 || y === 77 || y === 85;
const BACK = 2177; // the Loaf's far side, which nobody in the town looks at
export const KLEFT = { x: 2245, z: 6600 };
/** The galleries' floors, the Brow's floor, the shelf over the Front and the top of the Loaf. Stand heights. */
export const L1 = 30, L2 = 38, L3 = 46, L4 = 54, BROW = 38, SHELF = 80, TOP = 90, LEDGE = 72;

interface Room { id: string; /** Inside, along the wall. */ z0: number; z1: number; y: number; /** How far in, and how high. */ d: number; h: number; door: number; win: number[]; wash: number; paint: string }
/** The rooms of the Front: every one cut by whoever wanted it. */
export const ROOMS: Room[] = [
  { id: 'potter', z0: 6603, z1: 6607, y: L1, d: 8, h: 4, door: 6605, win: [6607], wash: B.Lime, paint: '#2f5a7a' },
  { id: 'mason', z0: 6610, z1: 6617, y: L1, d: 7, h: 4, door: 6614, win: [6611, 6616], wash: B.OchrePlaster, paint: '#7a2a24' },
  { id: 'school', z0: 6588, z1: 6592, y: L2, d: 8, h: 4, door: 6590, win: [6588, 6592], wash: B.BluePlaster, paint: '#c8a040' },
  { id: 'hall', z0: 6596, z1: 6606, y: L2, d: 13, h: 5, door: 6601, win: [6598, 6604], wash: B.CarvedStone, paint: '#3a5a4a' },
  { id: 'bridge', z0: 6614, z1: 6617, y: L2, d: 6, h: 4, door: 6615, win: [6617], wash: B.RosePlaster, paint: '#2a5a5a' },
  { id: 'varo', z0: 6608, z1: 6612, y: L3, d: 9, h: 4, door: 6610, win: [6608, 6612], wash: B.Lime, paint: '#2f4a6a' },
  { id: 'hadri', z0: 6620, z1: 6625, y: L3, d: 8, h: 4, door: 6622, win: [6620, 6624], wash: B.OchrePlaster, paint: '#4a6a3a' },
  { id: 'gavro', z0: 6628, z1: 6630, y: L3, d: 6, h: 4, door: 6629, win: [], wash: B.Lime, paint: '#5a3a4a' },
  { id: 'cheese', z0: 6586, z1: 6592, y: L4, d: 14, h: 5, door: 6589, win: [], wash: B.PickedStone, paint: '#5a4630' },
  { id: 'keeper', z0: 6595, z1: 6598, y: L4, d: 7, h: 4, door: 6597, win: [6595], wash: B.RosePlaster, paint: '#6a2a1a' },
];
/** A room's front wall: straight, set back behind the deepest part of its stretch of gallery. */
const front = (r: Room) => { let m = Infinity; for (let z = r.z0 - 1; z <= r.z1 + 1; z++) m = Math.min(m, frontAt(z)); return m - 3; };
/** A spot in a room: `inn` cells back from its front wall, at `z`. */
export const inRoom = (id: string, inn: number, z: number) => { const r = ROOMS.find((q) => q.id === id)!; return { x: front(r) - inn + 0.5, y: r.y, z: z + 0.5 }; };
/** On the gallery outside a room's door. */
export const outside = (id: string, along = 0) => { const r = ROOMS.find((q) => q.id === id)!; return { x: front(r) + 2.5, y: r.y, z: r.door + 0.5 + along }; };

/** The room between two rooms, which nobody had a door to for sixty years (The Party Wall): its middle, and the holes into it. */
export const BETWEEN = { x: 2211.5, y: L3, z: 6616.5, varo: { x: 2212, z: 6614 }, hadri: { x: 2212, z: 6619 } };
/** On the Loaf's far side: the ledge cut for nobody, and its one room. */
export const HIDE = { x: 2179.5, y: LEDGE, z: 6591.5, inside: { x: 2184.5, z: 6591.5 } };
/** The way down to it, off the pasture (its head), and the pen on top. */
export const GOATWAY = { x: 2178.5, y: TOP, z: 6616.5 };
export const FOLD = { x: 2190.5, y: TOP, z: 6611.5, r: 6.6 };
export const HUT = { x: 2196.5, y: TOP, z: 6602.5 };
/** The Brow: the Long House's counter and hearth, the fig tree, the fire in the middle, the weaver's door. */
export const LONG_HOUSE = { x0: 2279, x1: 2287, z0: 6604, z1: 6615, door: 6610 };
export const FIG = { x: 2274, z: 6616 };
export const HEARTH = { x: 2273.5, y: BROW, z: 6605.5 };
export const inBrow = (x: number, z: number) => ({ x: x + 0.5, y: BROW, z: z + 0.5 });
export const inKleft = (x: number, z: number) => x > 2170 && x < 2300 && z > 6568 && z < 6660;

const alcove = (z: number) => 20 * Math.sqrt(Math.max(0, 1 - ((z - 6612) / 19.5) ** 2));

export function buildKleft(
  ground: (x: number, z: number) => number,
  set: (x: number, y: number, z: number, b: number) => void,
  prop: (p: { t: string; x: number; y: number; z: number; ry?: number; r?: number; h?: number; len?: number; color?: string; lit?: boolean; item?: string; tint?: number; swing?: boolean; doorKind?: string; text?: string }) => void,
): void {
  const E = Math.PI / 2, W = -Math.PI / 2, S = 0, N = Math.PI;
  // ---- The rock: laid down in beds, some pale and soft, some hard and yellow, every one of them level
  const rock = (_x: number, y: number, _z: number) => (yellowBed(y) ? B.BandedLime : B.Limestone);
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, b: number) => { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) set(x, y, z, b); };
  const door = (x: number, y: number, z: number, nx: number, nz: number, color: string, kind = 'painted') => prop({ t: 'furn', item: 'doorOpen', swing: true, doorKind: kind, color, x: x + 0.5 - nz * 0.42 - nx * 0.5, y, z: z + 0.5 + nx * 0.42 - nz * 0.5, ry: Math.atan2(nx, nz) });
  const furn = (item: string, x: number, y: number, z: number, ry = 0, tint?: number) => prop({ t: 'furn', item, x, y, z, ry, ...(tint === undefined ? {} : { tint }) });
  /** Indoors, an oil lamp on the floor in a corner; a lantern on its post out under the sky (`post`). */
  const lamp = (x: number, y: number, z: number, r = 6, post = false) => { if (post) prop({ t: 'lantern', x, y, z }); else furn('lamp', x, y, z); prop({ t: 'glow', x, y: y + 0.6, z, r, color: '#ffcf8a', lit: true }); };

  // the Front's face, made true: filled out where the cliff falls short of its line, pared back where it stands proud
  for (let z = 6580; z <= 6634; z++) {
    const f = frontAt(z), end = z < 6584 || z > 6630;
    for (let x = f - 22; x <= f; x++) { const g = ground(x, z), top = g > 70 ? g : SHELF; if (end && g < 70) continue; for (let y = 18; y < top; y++) set(x, y, z, y === top - 1 && g <= 70 ? B.Grass : rock(x, y, z)); }
    for (let x = f + 1; x <= f + 9; x++) if (ground(x, z) > 27) { for (let y = 23; y <= 92; y++) set(x, y, z, B.Air); set(x, 22, z, B.Gravel); }
    // the foot of it: scree and fallen blocks
    if (hash2(z, 3, 7502) > 0.55) { const x = f + 1 + Math.floor(hash2(z, 5, 7502) * 2), g = ground(x, z); if (g < 27 && (z < 6586 || z > 6630)) set(x, g, z, B.Spoil); }
  }

  // ---- The galleries: a slot in the face, a floor picked level, a low wall left standing at the lip
  const gallery = (z0: number, z1: number, y: number, h: number, dep: number, gaps: number[]) => {
    for (let z = z0; z <= z1; z++) {
      const f = frontAt(z), hh = z === z0 || z === z1 ? h - 1 : h; // (rounded at its ends)
      for (let x = f - dep + 1; x <= f; x++) { set(x, y - 1, z, B.PickedStone); for (let k = 0; k < hh; k++) set(x, y + k, z, B.Air); }
      if (!gaps.includes(z)) set(f, y, z, hash2(z, y, 7503) > 0.86 ? B.CarvedStone : B.Limestone);
      // piers left in to carry the roof, where whoever was cutting got nervous
      if ((z - z0) % 8 === 7 && !gaps.includes(z) && z !== z1) for (let k = 1; k < hh; k++) set(f, y + k, z, B.Limestone);
    }
  };
  gallery(6602, 6620, L1, 4, 3, [6602, 6620]);
  gallery(6586, 6619, L2, 5, 4, [6593, 6594, 6610, 6611, 6612, 6613, 6616]);
  gallery(6606, 6631, L3, 4, 3, [6608, 6624]);
  gallery(6584, 6600, L4, 4, 3, [6600]);

  // ---- The rooms: a front of plaster or carving, and behind it the pick marks
  for (const r of ROOMS) {
    const f = front(r);
    for (let z = r.z0 - 1; z <= r.z1 + 1; z++) {
      for (let x = f + 1; x <= frontAt(z) - 1; x++) { set(x, r.y - 1, z, B.PickedStone); for (let k = 0; k < 4; k++) set(x, r.y + k, z, B.Air); }
      for (let k = 0; k <= 4; k++) set(f, r.y + k, z, k === 4 ? B.CarvedStone : r.wash);
    }
    for (let z = r.z0 - 1; z <= r.z1 + 1; z++) for (let x = f - r.d - 1; x < f; x++) for (let y = r.y - 1; y <= r.y + r.h; y++) {
      const shell = z < r.z0 || z > r.z1 || x < f - r.d || y < r.y || y === r.y + r.h, vault = y === r.y + r.h - 1 && (z === r.z0 || z === r.z1) && r.z1 - r.z0 > 2;
      set(x, y, z, shell || vault ? (y < r.y && r.id !== 'cheese' ? B.Flagstone : B.PickedStone) : B.Air);
    }
    set(f, r.y, r.door, B.Air); set(f, r.y + 1, r.door, B.Air); set(f, r.y - 1, r.door, B.Flagstone);
    for (const z of r.win) set(f, r.y + 1, z, B.Window);
    door(f, r.y, r.door, 1, 0, r.paint, r.id === 'hall' ? 'carved' : r.id === 'cheese' ? 'studded' : 'painted');
  }
  // the hall's front: four half-columns and a gable with the Lamp in it, cut before there was a hall behind it
  {
    const r = ROOMS.find((q) => q.id === 'hall')!, f = front(r);
    for (const z of [6596, 6599, 6603, 6606]) for (let k = 0; k < 4; k++) set(f, L2 + k, z, B.Fluted);
    for (let z = 6597; z <= 6605; z++) { const up = 5 - Math.abs(z - 6601); for (let k = 0; k < Math.max(0, up - 1); k++) set(frontAt(z), L2 + 5 + k, z, z === 6601 && k === 1 ? B.Glowstone : B.CarvedStone); }
    for (const x of [f - 4, f - 9]) for (const z of [6598, 6604]) for (let k = 0; k < 5; k++) set(x, L2 + k, z, B.PickedStone); // (left standing inside)
    for (const z of [6599, 6601, 6603]) for (const x of [f - 3, f - 6]) furn('bench', x + 0.5, L2, z + 0.5, W);
    furn('desk', f - 11.2, L2, 6601.5, E); furn('chair', f - 12.3, L2, 6601.5, E); lamp(f - 11.5, L2, 6597.5, 8); lamp(f - 1.5, L2, 6605.5, 6); prop({ t: 'glow', x: f - 6, y: L2 + 3, z: 6601.5, r: 8, color: '#ffcf8a', lit: true });
  }

  // ---- The stairs: hung on the outside of the face on stubs of rock, a lip along the drop
  const flight = (z0: number, dir: 1 | -1, y0: number, n: number) => {
    for (let k = 1; k <= n; k++) {
      const z = z0 + dir * k, y = y0 + k, f = frontAt(z);
      for (const x of [f + 1, f + 2]) { set(x, y - 1, z, B.PickedStone); set(x, y - 2, z, k % 3 === 0 || x === f + 1 ? B.Limestone : B.Air); if (k % 3 === 0 && x === f + 1) set(x, y - 3, z, B.Limestone); for (let q = 0; q < 4; q++) set(x, y + q, z, B.Air); }
      set(f + 3, y - 1, z, B.Limestone); set(f + 3, y, z, B.Limestone); set(f + 3, y - 2, z, B.Limestone);
      if (k === n) for (const x of [f - 1, f]) for (let q = 0; q < 4; q++) set(x, y + q, z, B.Air);
    }
    // the foot of it, out past the gallery's lip
    const f = frontAt(z0); for (const x of [f, f + 1, f + 2]) { set(x, y0 - 1, z0, B.PickedStone); set(x, y0 - 2, z0, B.Limestone); for (let q = 0; q < 4; q++) set(x, y0 + q, z0, B.Air); }
    set(f + 3, y0 - 1, z0, B.Limestone); set(f + 3, y0, z0, B.Limestone);
  };
  { // up from the canyon floor to the first gallery, built solid
    for (let k = 0; k <= 9; k++) { const z = 6620 + k, y = L1 - k, f = frontAt(z); for (let x = f + 1; x <= f + 3; x++) { const g = ground(x, z); if (y <= (g < 27 ? g : 23) && k > 0) continue; for (let q = Math.min(g, 23) - 1; q < y; q++) set(x, q, z, q === y - 1 ? B.PickedStone : B.Limestone); for (let q = 0; q < 4; q++) set(x, y + q, z, B.Air); if (x === f + 3) set(x, y, z, B.Limestone); } }
    const f = frontAt(6619); for (let x = f + 1; x <= f + 3; x++) for (let y = 21; y <= L1; y++) set(x, y, 6619, B.Limestone);
  }
  flight(6602, -1, L1, 8); flight(6616, 1, L2, 8); flight(6608, -1, L3, 8);

  // ---- The dove holes: a wall of them over the cheese caves, whitewashed round so the birds can find it
  for (let z = 6587; z <= 6599; z++) for (let y = 61; y <= 74; y++) { const f = frontAt(z), edge = z === 6587 || z === 6599 || y === 61 || y === 74; set(f, y, z, edge ? B.Lime : (y - 61) % 5 === 4 ? B.Timber : B.DoveHoles); set(f + 1, y, z, B.Air); if (!edge && (y - 61) % 5 === 4 && z % 3 === 0) set(f + 1, y, z, B.Timber); }
  // old windows, high up, with nobody behind them now
  for (const [z, y] of [[6604, 63], [6607, 70], [6612, 60], [6615, 66], [6621, 58], [6624, 69], [6619, 75], [6627, 61], [6611, 35]]) { const f = frontAt(z); set(f, y, z, B.Air); set(f - 1, y, z, B.DarkPlanks); set(f, y - 1, z, B.PickedStone); }

  // ---- The Chimney: a stair going round inside the rock from the top gallery to the shelf over the Front
  {
    const CX = 2216, CZ = 6604, ring: [number, number][] = [];
    for (let i = 0; i < 6; i++) ring.push([-3 + i, -3]); for (let i = 0; i < 6; i++) ring.push([3, -3 + i]); for (let i = 0; i < 6; i++) ring.push([3 - i, 3]); for (let i = 0; i < 6; i++) ring.push([-3, 3 - i]);
    box(CX - 4, CX + 4, L4 - 1, SHELF - 2, CZ - 4, CZ + 4, B.Limestone);
    const inner = (dx: number, dz: number): [number, number] => [Math.max(-2, Math.min(2, dx)), Math.max(-2, Math.min(2, dz))];
    for (let k = 0; k <= SHELF - L4; k++) { // clockwise from the north side, two wide
      const [dx, dz] = ring[(k + 2) % 24], y = L4 + k;
      for (const [ax, az] of [[dx, dz], inner(dx, dz)]) { set(CX + ax, y - 1, CZ + az, B.PickedStone); for (let q = 0; q < 5; q++) if (y + q < SHELF + 5) set(CX + ax, y + q, CZ + az, B.Air); }
      if (k % 6 === 3) prop({ t: 'glow', x: CX + dx + 0.5, y: y + 2.2, z: CZ + dz + 0.5, r: 5, color: '#ffcf8a', lit: true });
    }
    for (const z of [6600, 6601]) for (let x = CX - 2; x <= CX + 1; x++) { set(x, L4 - 1, z, B.PickedStone); if (z === 6600) for (let q = 0; q < 4; q++) set(x, L4 + q, z, B.Air); }
    // (a low wall round the hole on top, open where you come out)
    for (let d = -4; d <= 4; d++) for (const [dx, dz] of [[d, -4], [d, 4], [-4, d], [4, d]]) { set(CX + dx, SHELF - 1, CZ + dz, B.Grass); set(CX + dx, SHELF, CZ + dz, dx === -4 && dz > -4 && dz < 1 ? B.Air : dz === -4 && dx > 0 ? B.Limestone : B.Spoil); }
  }
  // up from the shelf to the top of the Loaf
  for (let k = 0; k <= 11; k++) for (let z = 6601; z <= 6603; z++) { const x = 2211 - k, y = Math.min(TOP, SHELF + k); for (let q = SHELF - 4; q < y; q++) set(x, q, z, q === y - 1 ? B.PickedStone : rock(x, q, z)); for (let q = 0; q < 6; q++) set(x, y + q, z, B.Air); }
  for (let z = 6599; z <= 6621; z++) for (let x = BACK; x <= 2200; x++) { for (let y = 78; y < TOP; y++) set(x, y, z, y === TOP - 1 ? B.Grass : rock(x, y, z)); for (let y = TOP; y < TOP + 4; y++) set(x, y, z, B.Air); }
  for (let a = 0; a < 80; a++) { const t = (a / 80) * Math.PI * 2, x = Math.floor(FOLD.x + Math.cos(t) * FOLD.r), z = Math.floor(FOLD.z + Math.sin(t) * FOLD.r); if (Math.abs(t - 5.35) < 0.24 || Math.abs(t - 2.45) < 0.2) continue; set(x, TOP, z, hash2(x, z, 7504) > 0.5 ? B.Spoil : B.Limestone); }
  { // the shepherds' hut: field stones and turf
    for (let z = 6600; z <= 6604; z++) for (let x = 2194; x <= 2199; x++) { const wall = z === 6600 || z === 6604 || x === 2194 || x === 2199; for (let k = 0; k < 3; k++) set(x, TOP + k, z, wall ? (hash2(x + k, z, 7505) > 0.5 ? B.Spoil : B.Limestone) : B.Air); set(x, TOP - 1, z, wall ? B.Spoil : B.Loam); set(x, TOP + 3, z, B.Floorboards); set(x, TOP + 4, z, wall ? B.Air : B.Grass); }
    set(2196, TOP, 6604, B.Air); set(2196, TOP + 1, 6604, B.Air); set(2198, TOP + 1, 6604, B.Window); door(2196, TOP, 6604, 0, 1, '#5a4630', 'rough');
    furn('bed', 2195.6, TOP, 6602.2, N); furn('hearth', 2198.0, TOP, 6601.6, S); furn('stool', 2197.4, TOP, 6603.3); lamp(2195.5, TOP, 6603.5, 5);
  }

  // ---- The Loaf's far side: a stair down the edge of nothing, and one room with a view of no-one
  for (let z = 6584; z <= 6620; z++) for (let x = BACK; x <= BACK + 5; x++) { const top = z < 6599 ? SHELF : TOP; for (let y = 20; y < top - 1; y++) set(x, y, z, rock(x, y, z)); }
  for (let k = 1; k <= TOP - LEDGE; k++) { const z = 6616 - k, y = TOP - k; for (const x of [BACK, BACK + 1]) { set(x, y - 1, z, B.PickedStone); for (let q = 0; q < 4; q++) set(x, y + q, z, B.Air); } if (k % 4 === 0) set(BACK, y, z, B.Limestone); if (k < 5) for (const x of [BACK, BACK + 1]) for (let y2 = y + 4; y2 < TOP + 3; y2++) set(x, y2, z, B.Air); }
  for (let z = 6587; z <= 6598; z++) for (let x = BACK; x <= BACK + 3; x++) { set(x, LEDGE - 1, z, B.PickedStone); for (let q = 0; q < (z === 6587 ? 3 : 4); q++) set(x, LEDGE + q, z, B.Air); if (x === BACK) set(x, LEDGE, z, z % 5 === 0 ? B.Limestone : B.Spoil); }
  {
    for (let z = 6588; z <= 6595; z++) for (let x = BACK + 4; x <= BACK + 11; x++) for (let y = LEDGE - 1; y <= LEDGE + 4; y++) { const shell = z === 6588 || z === 6595 || x === BACK + 4 || x === BACK + 11 || y < LEDGE || y === LEDGE + 4; set(x, y, z, shell ? (x === BACK + 4 && y >= LEDGE ? B.Lime : B.PickedStone) : B.Air); }
    set(BACK + 4, LEDGE, 6591, B.Air); set(BACK + 4, LEDGE + 1, 6591, B.Air); set(BACK + 4, LEDGE + 1, 6593, B.Window); door(BACK + 4, LEDGE, 6591, -1, 0, '#6a8a9a');
    furn('bed', BACK + 9.6, LEDGE, 6590.1, N); furn('table', BACK + 8, LEDGE, 6594.0, S); furn('chair', BACK + 6.4, LEDGE, 6594.1, E); furn('hearth', BACK + 10.3, LEDGE, 6592.5, W); furn('f_bookcase', BACK + 7, LEDGE, 6589.3, S); furn('rug', BACK + 7.5, LEDGE, 6592);
    lamp(BACK + 5.5, LEDGE, 6589.6, 5); prop({ t: 'bench', x: BACK + 3.3, y: LEDGE, z: 6589.6, ry: W }); prop({ t: 'bedPlants', x: BACK + 2, y: LEDGE, z: 6596.6, len: 3, tint: 0 }); prop({ t: 'barrel', x: BACK + 3.4, y: LEDGE, z: 6594.5 });
  }

  // ---- The Brow: rock filled out to its line, and then the great hollow taken out of it
  for (let z = 6590; z <= 6634; z++) {
    const f = browAt(z), a = alcove(z);
    for (let x = f; x <= f + 26; x++) {
      const d = x - f, g = ground(x, z), top = Math.max(g, 68 - Math.max(0, Math.floor((d - 10) * 0.55)) + (hash2(x >> 2, z >> 2, 7506) > 0.6 ? 1 : 0));
      if ((z < 6592 || z > 6632) && g < 40) continue;
      for (let y = 18; y < top; y++) set(x, y, z, y === top - 1 ? B.Grass : rock(x, y, z));
    }
    for (let x = f - 8; x < f; x++) if (ground(x, z) > 27) { for (let y = 23; y < 76; y++) set(x, y, z, B.Air); set(x, 22, z, B.Gravel); }
    if (a < 3) continue;
    for (let x = f; x <= f + a; x++) {
      const d = (x - f) / a, side = Math.sqrt(Math.max(0, 1 - ((z - 6612) / 19.5) ** 2)), h = Math.max(4, Math.round(5 + 14 * Math.pow(1 - d, 0.7) * side + (hash2(x >> 1, z >> 1, 7507) - 0.5) * 1.6));
      set(x, BROW - 1, z, hash2(x, z, 7508) > 0.72 ? B.Gravel : B.Flagstone); for (let q = 0; q < h; q++) set(x, BROW + q, z, B.Air);
      if (Math.hypot(x - HEARTH.x, z - HEARTH.z) < 5 + hash2(x, z, 7509) * 3) set(x, BROW + h, z, B.SootStone); // four hundred years of supper, on the ceiling
    }
    set(f, BROW, z, z >= 6610 && z <= 6613 ? B.Air : z % 6 === 0 ? B.CarvedStone : B.Limestone);
  }
  const cube = (x0: number, x1: number, z0: number, z1: number, y: number, h: number, wash: number) => { // a house under the rock: walls, a flat roof with its beams through, a lip
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const wall = x === x0 || x === x1 || z === z0 || z === z1; set(x, y - 1, z, B.Flagstone); for (let k = 0; k < h; k++) set(x, y + k, z, wall ? (k === 0 || hash2(x * 3 + k, z, 7510) > 0.94 ? B.Limestone : wash) : B.Air); set(x, y + h, z, B.Floorboards); if (wall && (x + z) % 5) set(x, y + h + 1, z, wash); }
    for (let z = z0 + 1; z < z1; z += 2) set(x0 - 1, y + h, z, B.OakLog);
  };
  // the Long House, and the room on its roof
  cube(LONG_HOUSE.x0, LONG_HOUSE.x1, LONG_HOUSE.z0, LONG_HOUSE.z1, BROW, 4, B.Lime); cube(2282, 2287, 6605, 6609, BROW + 5, 3, B.RosePlaster);
  for (const z of [6606, 6608, 6612, 6614]) set(2279, BROW + 1, z, B.Window); set(2282, BROW + 6, 6606, B.Window); set(2282, BROW + 5, 6608, B.Air); set(2282, BROW + 6, 6608, B.Air); door(2282, BROW + 5, 6608, -1, 0, '#2f5a7a');
  set(2279, BROW, LONG_HOUSE.door, B.Air); set(2279, BROW + 1, LONG_HOUSE.door, B.Air); door(2279, BROW, LONG_HOUSE.door, -1, 0, '#2f5a7a');
  furn('hearth', 2283.5, BROW, 6605.6, S); furn('counter', 2284.6, BROW, 6613.4, W); furn('shelves', 2286.6, BROW, 6613.5, W); furn('shelves', 2286.6, BROW, 6611.9, W);
  for (const z of [6607.5, 6610.4]) { furn('table', 2284.5, BROW, z, S); furn('bench', 2284.5, BROW, z - 0.95, S); furn('bench', 2284.5, BROW, z + 0.95, N); }
  furn('f_bunk', 2281.0, BROW, 6606.1, N); furn('f_bunk', 2281.0, BROW, 6613.8, S); lamp(2286.4, BROW, 6605.6, 7); lamp(2280.6, BROW, 6608.4, 6); prop({ t: 'glow', x: 2283.5, y: BROW + 2, z: 6606.6, r: 7, color: '#ff9a4a', lit: true });
  furn('bed', 2286.1, BROW + 5, 6607.2, N); furn('f_wardrobe', 2283.9, BROW + 5, 6606.5, S); lamp(2285.4, BROW + 5, 6608.4, 5);
  // the weaver's, and the Tower, which was as high as it could go
  cube(2268, 2274, 6622, 6628, BROW, 4, B.OchrePlaster); set(2271, BROW, 6622, B.Air); set(2271, BROW + 1, 6622, B.Air); door(2271, BROW, 6622, 0, -1, '#7a2a24'); for (const z of [6624, 6626]) set(2268, BROW + 1, z, B.Window); set(2273, BROW + 1, 6622, B.Window);
  prop({ t: 'loom', x: 2271.5, y: BROW, z: 6626, ry: S, color: '#a8503a' }); furn('f_spinning', 2269.6, BROW, 6624, E); furn('chest', 2273.4, BROW, 6624.5, W); lamp(2273.4, BROW, 6627.4, 6);
  cube(2279, 2283, 6619, 6623, BROW, 11, B.Limestone); for (const y of [4, 8]) for (let z = 6620; z <= 6622; z++) for (let x = 2280; x <= 2282; x++) if (!(x === 2280 && z === 6620)) set(x, BROW + y - 1, z, B.Planks);
  set(2279, BROW, 6621, B.Air); set(2279, BROW + 1, 6621, B.Air); door(2279, BROW, 6621, -1, 0, '#4a6a3a'); for (const y of [5, 9]) { set(2279, BROW + y, 6621, B.Window); set(2281, BROW + y, 6619, B.Window); } lamp(2282.4, BROW, 6620.6, 5); furn('barrel', 2282.5, BROW, 6622.4); furn('crate', 2280.6, BROW, 6622.5);
  // the corn stores: round, no door you can see, a lid of thatch
  for (const [cx, cz, r, h] of [[2277.5, 6599.5, 2.6, 6], [2269.5, 6618.5, 2.1, 5]] as const) for (let z = Math.floor(cz - r - 1); z <= cz + r + 1; z++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) { const d = Math.hypot(x + 0.5 - cx, z + 0.5 - cz); if (d > r + 0.4) continue; for (let k = 0; k < h; k++) set(x, BROW + k, z, k === 0 ? B.Limestone : k === h - 1 ? B.OchrePlaster : B.Lime); set(x, BROW + h, z, B.Thatch); if (d < r - 0.7) set(x, BROW + h + 1, z, B.Thatch); }
  // the spring: out of a crack at the back, into a basin older than the houses
  for (let z = 6596; z <= 6601; z++) for (let x = 2283; x <= 2286; x++) { const rim = z === 6596 || z === 6601 || x === 2283; set(x, BROW - 1, z, B.Limestone); for (let k = 0; k < 4; k++) set(x, BROW + k, z, k === 0 ? (rim ? B.PickedStone : B.Water) : B.Air); if (!rim) set(x, BROW - 1, z, B.MossyStone); }
  for (let z = 6597; z <= 6600; z++) for (let k = 0; k < 4; k++) set(2287, BROW + k, z, k > 1 && z === 6598 ? B.MossyCobble : B.MossyStone); prop({ t: 'falls', x: 2286.9, y: BROW + 3, z: 6598.5, h: 2.6, len: 0.8, ry: W }); prop({ t: 'motes', x: 2284.5, y: BROW + 1, z: 6598.5, r: 3, h: 3, color: '#cfeaff' });
  // the fig, which has cracked the paving, and the fire
  { const { x, z } = FIG; for (let k = 0; k < 5; k++) set(x + (k > 3 ? 1 : 0), BROW + k, z, B.OakLog); for (let dy = 0; dy <= 3; dy++) for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) { const d = Math.hypot(dx, dz, (dy - 1) * 1.5); if (d < 3.1 + (hash2(x + dx, z + dz + dy, 7511) - 0.5) && !(dx === 0 && dz === 0 && dy === 0)) set(x + dx, BROW + 4 + dy, z + dz, B.OakLeaves); } for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) set(x + dx, BROW - 1, z + dz, B.Loam); prop({ t: 'fruit', x: x + 0.5, y: BROW + 5, z: z + 0.5, r: 2.6, color: '#5a2a4a', h: 5 }); }
  prop({ t: 'firepit', x: HEARTH.x, y: BROW, z: HEARTH.z }); prop({ t: 'glow', x: HEARTH.x, y: BROW + 1.4, z: HEARTH.z, r: 9, color: '#ff9a4a', lit: true }); prop({ t: 'smoke', x: HEARTH.x, y: BROW + 1, z: HEARTH.z });
  for (const a of [0.4, 1.7, 3.5, 5.1]) prop({ t: 'bench', x: HEARTH.x + Math.cos(a) * 2.7, y: BROW, z: HEARTH.z + Math.sin(a) * 2.7, ry: Math.PI / 2 - a + Math.PI });
  prop({ t: 'washLine', x: 2276, y: BROW, z: 6620.5, ry: 0.3, len: 4 }); prop({ t: 'planter', x: 2278.3, y: BROW, z: 6612.4, ry: W }); prop({ t: 'planter', x: 2278.3, y: BROW, z: 6608.6, ry: W }); prop({ t: 'woodpile', x: 2277.6, y: BROW, z: 6604.6, ry: W, len: 2 }); lamp(2272.5, BROW, 6609.5, 7, true); lamp(2269.5, BROW, 6614.6, 7, true); lamp(2277.4, BROW, 6596.4, 6, true);

  // ---- The stair to the Brow: built up from the canyon floor in the town's own stone, on two arches
  for (let k = 0; k <= 17; k++) {
    const z = 6594 - k, y = BROW - k; for (let x = 2276; x <= 2279; x++) {
      const g = Math.min(ground(x, z), 23); if (y <= ground(x, z) && ground(x, z) < 27) continue;
      for (let q = g - 1; q < y; q++) { const arch = z >= 6585 && z <= 6589 && q < 30 - Math.abs(z - 6587) * 1.4 || z >= 6579 && z <= 6582 && q < 24; set(x, q, z, q === y - 1 ? B.PickedStone : arch && q >= g ? B.Air : B.Limestone); }
      for (let q = 0; q < 5; q++) set(x, y + q, z, B.Air); if (x === 2279 && z < 6592 || x === 2276) set(x, y, z, B.Limestone);
    }
  }
  for (const x of [2277, 2278]) for (let q = 0; q < 4; q++) for (const z of [6594, 6595, 6596]) set(x, BROW + q, z, B.Air);

  // ---- The Line
  {
    const x0 = frontAt(6612) + 1, x1 = browAt(6612) - 1, sag = (x: number) => BROW - Math.round(2.4 * Math.sin(((x - x0) / (x1 - x0)) * Math.PI));
    for (let x = x0; x <= x1; x++) { const y = sag(x); for (const z of [6611, 6612]) { set(x, y - 1, z, hash2(x, z, 7512) > 0.88 ? B.Planks : B.DarkPlanks); for (let q = 0; q < 3; q++) set(x, y + q, z, B.Air); } for (const z of [6610, 6613]) { set(x, y, z, B.Barrier); set(x, y + 1, z, B.Barrier); } }
    for (const [x, s] of [[x0 - 1, 0], [x1 + 1, 0]] as const) for (const z of [6610, 6613]) for (let q = 0; q < 3; q++) set(x, BROW + q + s, z, B.OakLog);
    for (const z of [6610.8, 6613.2]) for (const up of [1.1, 0.45]) prop({ t: 'rope', x: x0, y: BROW + up, z, ry: 0, len: x1 - x0 + 1, h: 0, r: 2.4 });
  }

  // ---- The canyon floor: gardens in rows, a round pen, the kiln, and what's been carried down
  const G = (x: number, z: number) => ground(Math.floor(x), Math.floor(z));
  for (let i = 0; i < 4; i++) { const z = 6592 + i * 4, x = 2246 + (i % 2); for (let dx = -5; dx <= 5; dx++) for (const dz of [0, 1]) set(x + dx, G(x + dx, z + dz) - 1, z + dz, B.Farmland); prop({ t: 'bedPlants', x: x + 0.5, y: G(x, z), z: z + 1, ry: 0, len: 9, tint: i % 3 === 2 ? 0 : 1 }); }
  for (let a = 0; a < 60; a++) { const t = (a / 60) * Math.PI * 2, x = Math.floor(2240 + Math.cos(t) * 5.2), z = Math.floor(6630 + Math.sin(t) * 5.2); if (t > 4.4 && t < 4.95) continue; set(x, G(x, z), z, hash2(x, z, 7513) > 0.5 ? B.Spoil : B.Limestone); }
  for (let z = 6638; z <= 6646; z++) for (let x = 2226; x <= 2234; x++) { const d = Math.hypot(x - 2230, z - 6642), g = G(x, z); if (d > 3.6) continue; for (let k = 0; k < 6; k++) { const r = 3.6 - k * 0.28; if (d <= r) set(x, g + k, z, d > r - 1.2 ? (k % 2 ? B.Limestone : B.Spoil) : B.Air); } }
  { const g = G(2234, 6642); for (let k = 0; k < 2; k++) for (const x of [2232, 2233, 2234]) set(x, g + k, 6642, B.Air); prop({ t: 'glow', x: 2231.5, y: g + 1, z: 6642.5, r: 6, color: '#ff8a3a', lit: true }); prop({ t: 'smoke', x: 2230.5, y: g + 5, z: 6642.5 }); prop({ t: 'cart', x: 2238.5, y: G(2238, 6640), z: 6640.5, ry: 0.6 }); }
  for (let i = 0; i < 26; i++) { const a = hash2(i, 1, 7514) * 6.28, r = hash2(i, 2, 7514) * 6, x = Math.floor(2258 + Math.cos(a) * r * 0.7), z = Math.floor(6626 + Math.sin(a) * r), g = G(x, z); if (g < 27) for (let k = 0; k < (r < 2.6 ? 2 : 1); k++) set(x, g + k, z, B.Spoil); }
  prop({ t: 'well', x: 2236.5, y: G(2236, 6600), z: 6600.5 }); prop({ t: 'sign', x: 2241.5, y: G(2241, 6574), z: 6574.5, ry: N, text: 'KLEFT' }); lamp(2272.5, G(2272, 6577), 6577.5, 7, true); lamp(2226.5, G(2226, 6631), 6631.5, 7, true);
  // what's in the rooms, each its own
  const at = (id: string, inn: number, z: number) => { const p = inRoom(id, inn, z); return [p.x, p.y, p.z] as const; };
  const put = (id: string, item: string, inn: number, z: number, ry = 0, tint?: number) => { const [x, y, zz] = at(id, inn, z); furn(item, x, y, zz, ry, tint); };
  put('potter', 'table', 3, 6603.2, S); put('potter', 'shelves', 7.6, 6605, E); put('potter', 'stool', 3, 6604.6); put('potter', 'bed', 6.4, 6606.6, E); put('potter', 'hearth', 7.4, 6603.4, E); { const [x, y, z] = at('potter', 1.2, 6603.4); lamp(x, y, z); }
  put('mason', 'bed', 6, 6616.4, E); put('mason', 'bed', 6, 6610.4, E); put('mason', 'hearth', 6.4, 6613.5, E); put('mason', 'table', 3, 6612, E); put('mason', 'f_settle', 3.2, 6616.8, N); put('mason', 'chest', 6.5, 6615, E); { const [x, y, z] = at('mason', 1, 6610); lamp(x, y, z); }
  for (const z of [6588.4, 6591.6]) for (const i of [2.5, 4.2]) put('school', 'bench', i, z, E); put('school', 'desk', 6.6, 6590, E); { const [x, y, z] = at('school', 7.3, 6588.2); lamp(x, y, z); }
  put('bridge', 'bed', 4.6, 6616.4, E); put('bridge', 'table', 3.4, 6614.1, S); put('bridge', 'stool', 2.2, 6614.4); { const [x, y, z] = at('bridge', 5.3, 6614.2); lamp(x, y, z, 5); }
  put('varo', 'hearth', 8.4, 6610, E); put('varo', 'bed', 6.6, 6608.4, E); put('varo', 'table', 3.6, 6608.4, S); put('varo', 'chair', 3.6, 6609.6, N); put('varo', 'dresser', 3.4, 6612.2, N); { const [x, y, z] = at('varo', 1, 6612); lamp(x, y, z); }
  put('hadri', 'hearth', 7.4, 6623, E); put('hadri', 'f_roundtable', 3.4, 6624.2); put('hadri', 'chair', 3.4, 6623.0, S); put('hadri', 'f_bunk', 5.8, 6625.2, E); put('hadri', 'f_cradle', 1.4, 6621.2, E); put('hadri', 'shelves', 3.6, 6619.8, S); { const [x, y, z] = at('hadri', 1, 6625); lamp(x, y, z); }
  put('gavro', 'bed', 4.6, 6630, E); put('gavro', 'f_armchair', 2.4, 6627.9, S); put('gavro', 'hearth', 5.4, 6628.4, E); { const [x, y, z] = at('gavro', 1, 6630.2); lamp(x, y, z, 5); }
  for (const z of [6586.3, 6591.9]) for (const i of [3, 6, 9]) { const [x, y, zz] = at('cheese', i, z); prop({ t: 'cheeseRack', x, y, z: zz, ry: z < 6589 ? S : N }); } for (const i of [1.2, 7.5, 13]) { const [x, y, z] = at('cheese', i, 6590.6); lamp(x, y, z, 5); } put('cheese', 'table', 12.2, 6588.6, E);
  put('keeper', 'bed', 5.6, 6598.2, E); put('keeper', 'desk', 3, 6595.2, S); put('keeper', 'chair', 3, 6596.2, N); { const [x, y, z] = at('keeper', 6, 6595.2); lamp(x, y, z, 5); }
  // the room between, as it was left: a bed made up, two cups, a coat
  box(2208, 2214, L3 - 1, L3 + 3, 6614, 6618, B.PickedStone); box(2209, 2213, L3, L3 + 2, 6615, 6617, B.Air); box(2209, 2213, L3 - 1, L3 - 1, 6615, 6617, B.Floorboards);
  for (const z of [6613, 6614, 6618, 6619]) for (const [x, k] of [[2211, 0], [2212, 0], [2211, 1], [2212, 1]]) set(x, L3 + k, z, B.Air); set(2212, L3 + 2, 6618, B.Air); set(2211, L3 + 2, 6614, B.Air); set(2210, L3, 6619, B.Spoil); set(2213, L3, 6613, B.Air);
  furn('bed', 2209.7, L3, 6616.2, N); furn('stool', 2213.4, L3, 6615.5); furn('f_coatrack', 2213.4, L3, 6617.5); furn('candles', 2213.4, L3, 6616.5);
  // the galleries' own things: lanterns in niches, pots of herbs, somebody's washing
  for (const [z, y] of [[6604, L1], [6618, L1], [6587, L2], [6595, L2], [6607, L2], [6617, L2], [6607, L3], [6615, L3], [6627, L3], [6585, L4], [6594, L4]]) { const f = frontAt(z); lamp(f - 1.4, y, z + 0.5, 5, true); }
  for (const [z, y] of [[6609, L1], [6594, L2], [6618, L3], [6599, L4]]) prop({ t: 'planter', x: frontAt(z) - 0.8, y, z: z + 0.5, ry: E }); prop({ t: 'washLine', x: frontAt(6617) - 0.6, y: L3, z: 6617.5, ry: E, len: 3 });
}
