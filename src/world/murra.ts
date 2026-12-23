import { B } from './blocks';
import { hash2 } from './noise';

// MURRA, the glassmakers' island (docs/CONTINENT3.md). Six hundred people, forty furnaces, and four canals' worth of houses painted
// whatever colour was left over. Nobody's allowed to leave. Every rowing boat has a chain on it. At night each house puts a lamp in
// the window, and the Provost's man walks round and counts them.
//
//   the Good Room     the prettiest house on the island, on its own in the middle of the Basin, with a garden. The best glassblower
//                     on Murra lives there. The lock's on the outside
//   the Guildhall     a front made of coloured glass, a floor made of flowers cut from glass rod, and the great chandelier
//   the Row           one long shed and twelve furnaces that have never all been out at once
//   the Glass Garden  nothing grows in the smoke, so they've made it. Every flower that ever grew on Murra, in glass
//   the Woodyard      the furnaces eat a wood a year. It comes in on barges
//   the Chain         across the harbour mouth. It comes down for the packet, and it goes up again after

export const MURRA = { x: 3640, z: 8260, y: 18 };
const X = MURRA.x, Z = MURRA.z, T = MURRA.y;
export const mu = (u: number, v: number) => ({ x: X + u, z: Z + v, y: T });
export const ROOM = { u0: -6, u1: 6, v0: -17, v1: -7 }, ROOM_Y = T + 1;
export const GUILD = { u0: -16, u1: 16, v0: -52, v1: -30 };
export const ROW = { u0: 25, u1: 73, v0: -36, v1: -22 };
export const GARDEN = { u0: -64, u1: -26, v0: 10, v1: 46 };
export const POPPY = { u: -45, v: 28 };
/** The canal houses, down both sides of the Long Water, and along the cross canal. `f` is the way the front door looks. */
type House = { u: number; v: number; w: number; d: number; n: number; f: 'n' | 's' | 'e' | 'w'; paint: number; name?: string };
const PAINT = [B.RosePlaster, B.BluePlaster, B.OchrePlaster, B.MintPlaster, B.PeachPlaster, B.LilacPlaster, B.FlamingoPlaster];
export const HOUSES: House[] = [
  // west side of the Long Water, north to south (they look east), then the east side
  ...[[12, 8, 3], [20, 7, 2], [27, 9, 3], [40, 7, 2], [47, 8, 3], [55, 9, 2]].map(([v, w, n], i) => ({ u: -16, v, w, d: 9, n, f: 'e' as const, paint: PAINT[(i * 3) % 7], name: ['punty', 'casal', '', 'beads', '', ''][i] })),
  ...[[12, 9, 2], [21, 7, 3], [28, 8, 2], [40, 8, 3], [48, 7, 2], [55, 9, 3]].map(([v, w, n], i) => ({ u: 7, v, w, d: 9, n, f: 'w' as const, paint: PAINT[(i * 3 + 4) % 7], name: '' })),
  // the north quay of the cross canal, west of the Basin (they look south)
  ...[[-72, 8, 2], [-64, 9, 3], [-55, 7, 2], [-48, 9, 3], [-39, 8, 2], [-31, 8, 3]].map(([u, w, n], i) => ({ u, v: -27, w, d: 9, n, f: 's' as const, paint: PAINT[(i * 2 + 1) % 7], name: '' })),
  // the lane behind them (they look south)
  ...[[-58, 8, 2], [-48, 8, 2], [-38, 9, 3], [-27, 8, 2]].map(([u, w, n], i) => ({ u, v: -46, w, d: 8, n, f: 's' as const, paint: PAINT[(i * 2 + 4) % 7], name: '' })),
  // the south quay of the cross canal, east of the Basin (they look north)
  ...[[24, 8, 3], [32, 9, 2], [41, 7, 3], [48, 9, 2], [57, 8, 3], [65, 8, 2]].map(([u, w, n], i) => ({ u, v: 0, w, d: 9, n, f: 'n' as const, paint: PAINT[(i * 2 + 2) % 7], name: '' })),
  // the north side of the Harbour Square (they look south, at the water), and two more past the Woodyard
  ...[[-62, 8, 2], [-54, 9, 3], [-45, 7, 2], [-38, 8, 3], [-30, 7, 2]].map(([u, w, n], i) => ({ u, v: 52, w, d: 8, n, f: 's' as const, paint: PAINT[(i * 3 + 2) % 7], name: '' })),
  ...[[36, 8, 2], [44, 9, 3], [53, 7, 2]].map(([u, w, n], i) => ({ u, v: 60, w, d: 8, n, f: 's' as const, paint: PAINT[(i * 3 + 6) % 7], name: '' })),
  // the back lane, under the bell tower (they look south)
  ...[[-46, 8, 2], [-37, 9, 2], [-27, 8, 3]].map(([u, w, n], i) => ({ u, v: -64, w, d: 8, n, f: 's' as const, paint: PAINT[(i * 3 + 1) % 7], name: '' })),
];
/** The bell tower. It started leaning in the second year, and they built the rest of it to match. */
export const TOWER = { u: 30, v: -58 };
/** Just inside (inn > 0) or outside (inn < 0) a house's door, `side` along the front. */
export const atHouse = (h: House, inn: number, side = 0) => {
  const m = Math.floor(h.w / 2) + 0.5;
  const [u, v] = h.f === 'e' ? [h.u + h.d - inn - 0.5, h.v + m + side] : h.f === 'w' ? [h.u + 0.5 + inn, h.v + m + side] : h.f === 's' ? [h.u + m + side, h.v + h.d - inn - 0.5] : [h.u + m + side, h.v + 0.5 + inn];
  return mu(u, v);
};
export const houseOf = (name: string) => HOUSES.find((h) => h.name === name)!;

type PropIn = { t: string; x: number; y: number; z: number; ry?: number; r?: number; h?: number; len?: number; span?: number; rise?: number; mat?: string; plain?: boolean; open?: boolean; color?: string; lit?: boolean; item?: string; tint?: number; swing?: boolean; doorKind?: string; text?: string; altar?: boolean };

export function buildMurra(ground: (x: number, z: number) => number, set: (x: number, y: number, z: number, b: number) => void, prop: (p: PropIn) => void): void {
  const E = Math.PI / 2, W = -Math.PI / 2, S = 0, N = Math.PI;
  const at = (u: number, y: number, v: number, b: number) => set(X + u, y, Z + v, b);
  const box = (u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, b: number) => { for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) for (let y = y0; y <= y1; y++) at(u, y, v, b); };
  const put = (p: Omit<PropIn, 'x' | 'z'> & { u: number; v: number }) => { const { u, v, ...q } = p; prop({ ...q, x: X + u, z: Z + v } as PropIn); };
  const door = (u: number, y: number, v: number, nx: number, nz: number, color: string, kind = 'painted') => put({ t: 'furn', item: 'doorOpen', swing: true, doorKind: kind, color, u: u + 0.5 - nz * 0.42 - nx * 0.5, y, v: v + 0.5 + nx * 0.42 - nz * 0.5, ry: Math.atan2(nx, nz) });
  const furn = (item: string, u: number, y: number, v: number, ry = 0, tint?: number) => put({ t: 'furn', item, u, y, v, ry, ...(tint === undefined ? {} : { tint }) });
  const lamp = (u: number, y: number, v: number, r = 7) => { put({ t: 'lantern', u, y, v }); put({ t: 'glow', u, y: y + 0.6, v, r, color: '#ffcf8a', lit: true }); };
  const roof = (u0: number, u1: number, v0: number, v1: number, y: number, alongV: boolean, rise: number, over = 1.2, mat = 'red') => put({ t: 'roof', u: (u0 + u1 + 1) / 2, y, v: (v0 + v1 + 1) / 2, len: (alongV ? v1 - v0 : u1 - u0) + 1 + over, span: (alongV ? u1 - u0 : v1 - v0) + 1 + over, rise, ry: alongV ? E : 0, mat, plain: true });

  // ---- Water: the Long Water south to the harbour, the cross canal from shore to shore, and the Basin where they meet
  const wet = (u: number, v: number) => (Math.abs(u) <= 3 && v >= 0 && v <= 92) || (v >= -14 && v <= -9 && Math.abs(u) <= 104) || (Math.abs(u) <= 18 && v >= -27 && v <= 3 && Math.abs(u) + Math.abs(v + 12) < 28) || (v > 84 && Math.abs(u) <= 46 && v <= 140);
  const islet = (u: number, v: number) => Math.abs(u) <= 9 && Math.abs(v + 12) <= 8 && Math.abs(u) + Math.abs(v + 12) < 15;
  const nearWet = (u: number, v: number, r: number) => wet(u - r, v) || wet(u + r, v) || wet(u, v - r) || wet(u, v + r) || wet(u - r, v - r) || wet(u + r, v + r) || wet(u - r, v + r) || wet(u + r, v - r);
  for (let v = -92; v <= 140; v++) for (let u = -106; u <= 106; u++) {
    const g = ground(X + u, Z + v), far = Math.hypot(u, v) > 90;
    if (wet(u, v) && !islet(u, v)) { if (g < 10 && far) continue; for (let y = Math.min(g, 10) - 1; y < Math.max(g, T) + 26; y++) at(u, y, v, y < 10 ? B.Gravel : y < 16 ? B.Water : B.Air); continue; }
    if (far && !(nearWet(u, v, 1) && g > 15)) { if (g > 16 && g < 48 && Math.hypot(u, v) < 126) at(u, g - 1, v, g < 18 ? B.Sand : B.Grass); continue; }
    const isle = islet(u, v), edge = nearWet(u, v, 1), quay = nearWet(u, v, 3) || nearWet(u, v, 2), y0 = isle ? ROOM_Y : T;
    if (far) { for (let y = 8; y < T; y++) at(u, y, v, B.StoneBrick); continue; }
    const town = Math.hypot(u, v) < 84, sq = Math.abs(u) < 22 && v > -30 && v < -20, row = u > 20 && v < -8 && v > -22, wood = u > 20 && v > 11 && v < 66, lane = (v > -37 && v < -30 && u < -20) || (Math.abs(Math.abs(u) - 18) < 2 && v > 10 && v < 68) || (v > 36 && v < 40) || (v > 60 && v < 85 && Math.abs(u) < 66) || (v > 67 && v < 85) || (v > -56 && v < -51 && u < -18) || Math.hypot(u - TOWER.u, v - TOWER.v) < 10 || (Math.abs(v + 53) < 2 && u > 14 && u < 30) || (Math.abs(u + 21) < 2 && v < -28 && v > -60);
    const top = edge ? B.Ashlar : isle ? B.Grass : quay || sq || row || lane ? (hash2(u, v, 7901) > 0.86 ? B.Cobble : B.Flagstone) : wood ? (hash2(u >> 1, v >> 1, 7902) > 0.5 ? B.Gravel : B.Dirt) : town && hash2(u >> 1, v >> 1, 7903) > 0.94 ? B.Gravel : B.Grass;
    for (let y = Math.min(g, 8); y < y0; y++) at(u, y, v, y === y0 - 1 ? top : edge || quay ? B.StoneBrick : B.Dirt); for (let y = y0; y < Math.max(g, T) + 26; y++) at(u, y, v, B.Air);
  }

  // ---- Bridges, humped so a barge goes under, with sides of green glass as thick as your arm
  const bridge = (u: number, v: number, alongU: boolean, half: number) => {
    for (let i = -half - 3; i <= half + 3; i++) for (let j = -2; j <= 2; j++) {
      const a = Math.abs(i), h = a <= half - 2 ? 2 : a <= half ? 1 : 0; if (a > half + 1 && Math.abs(j) < 2) continue; const uu = alongU ? u + i : u + j, vv = alongU ? v + j : v + i;
      if (a > half + 1) continue; if (h) at(uu, T + h - 1, vv, Math.abs(j) === 2 ? B.Ashlar : B.BrickPave); if (h === 2 && a === half - 2) at(uu, T, vv, B.Ashlar); if (Math.abs(j) === 2) at(uu, T + h, vv, a === half + 1 ? B.Ashlar : B.ThickGlass); if (h) for (let y = T + h + (Math.abs(j) === 2 ? 1 : 0); y < T + h + 4; y++) at(uu, y, vv, B.Air);
    }
  };
  bridge(0, 38, true, 4); bridge(0, 68, true, 4); for (const u of [-52, -22, 22, 60]) bridge(u, -12, false, 4);

  // ---- The Good Room: an islet, a garden, a pink house, one bridge, and a lock on the wrong side
  {
    const R = ROOM, y = ROOM_Y;
    for (let v = -26; v <= -20; v++) for (let u = -2; u <= 2; u++) { const h = v < -25 || v > -21 ? 0 : 1; if (Math.abs(u) < 2) { at(u, T + h - 1, v, B.Planks); for (let k = 0; k < 4; k++) at(u, T + h + k, v, B.Air); } else at(u, T + h, v, B.ThickGlass); }
    for (const u of [-2, 2]) { box(u, u, y, y + 3, -20, -20, B.Ashlar); } box(-2, 2, y + 3, y + 3, -20, -20, B.Ashlar); put({ t: 'sign', u: 3.6, y: T, v: -28.6, ry: N, text: 'THE GOOD ROOM\nVisitors until dusk' });
    for (let f = 0; f < 3; f++) for (let v = R.v0; v <= R.v1; v++) for (let u = R.u0; u <= R.u1; u++) {
      const wall = u === R.u0 || u === R.u1 || v === R.v0 || v === R.v1, corner = (u === R.u0 || u === R.u1) && (v === R.v0 || v === R.v1), b0 = y + f * 5;
      at(u, b0 - 1, v, wall ? B.Ashlar : f === 0 && Math.abs(u) < 4 && Math.abs(v + 12) < 3 ? B.Millefiori : B.Floorboards); for (let k = 0; k < 4; k++) at(u, b0 + k, v, !wall ? B.Air : corner || (f === 0 && k === 0) ? B.Ashlar : (k === 1 || k === 2) && (v === R.v0 || v === R.v1 ? Math.abs(u) % 4 === 3 : (v - R.v0) % 5 === 2 || (v - R.v0) % 5 === 3) ? (f === 0 ? B.Window : B.Stained) : B.FlamingoPlaster);
    }
    box(R.u0 + 1, R.u1 - 1, y + 14, y + 14, R.v0 + 1, R.v1 - 1, B.Floorboards); for (let k = 0; k < 2; k++) at(0, y + k, R.v0, B.Air); at(0, y + 2, R.v0, B.Ashlar); door(0, y, R.v0, 0, -1, '#7a2a3a', 'carved'); roof(R.u0, R.u1, R.v0, R.v1, y + 15, false, 4.4);
    for (let k = 0; k < 21; k++) for (const u of [4, 5]) at(u, y + k, R.v1, k > 18 ? B.SootStone : B.RedBrick); put({ t: 'smoke', u: 5, y: y + 21.2, v: R.v1 + 0.5 });
    furn('forge', 4.4, y, R.v1 - 0.6, N); furn('bed', -4, y, R.v1 - 1.6, E); furn('table', 0.5, y, -11.4, S); furn('chair', 0.5, y, -10.2, N); furn('shelves', -4.6, y, -14, E); furn('f_bookcase', 5.4, y, -14.5, W); furn('bench', 2.4, y, -8.6, N); put({ t: 'glow', u: 3.6, y: y + 1.6, v: -9.4, r: 8, color: '#ff9a4a', lit: true }); furn('lamp', -4.4, y, -10.6);
    for (const u of [-6.4, 7.4]) put({ t: 'glassTree', u, y, v: -18.2, tint: u < 0 ? 1 : 2, h: 3.4 }); for (const v of [-15, -11, -8]) { put({ t: 'glassBed', u: -7.6, y, v, ry: E, len: 2.6, tint: (v & 3) as number }); put({ t: 'glassBed', u: 8.6, y, v, ry: E, len: 2.6, tint: ((v + 1) & 3) as number }); } put({ t: 'bench', u: 4, y, v: -4.6, ry: S });
  }

  // ---- The Guildhall
  {
    const G = GUILD, H = 11; for (let v = G.v0; v <= G.v1; v++) for (let u = G.u0; u <= G.u1; u++) {
      const front = v === G.v1, side = u === G.u0 || u === G.u1 || v === G.v0, pier = front ? (u + 16) % 4 === 0 : (u + 16) % 8 === 0 && (v - G.v0) % 5 === 0;
      at(u, T - 1, v, side || front ? B.StoneBrick : B.Millefiori);
      for (let k = 0; k < H; k++) { const arch = front && Math.abs(u) <= 1 && k < 4; at(u, T + k, v, !side && !front ? B.Air : arch ? B.Air : k === H - 1 || k === 0 || pier ? B.Limestone : front ? (k === 5 ? B.Limestone : B.Stained) : (u === G.u0 || u === G.u1) && (v - G.v0) % 5 > 1 && k > 3 && k < 8 ? B.Stained : k % 5 === 4 ? B.Limestone : B.RedBrick); }
    }
    for (const u of [-2, 2]) box(u, u, T, T + 5, G.v1, G.v1 + 1, B.Limestone); box(-2, 2, T + 4, T + 5, G.v1, G.v1 + 1, B.Limestone); for (let u = G.u0; u <= G.u1; u += 4) box(u, u, T + H, T + H + 1, G.v1, G.v1, B.Limestone);
    roof(G.u0, G.u1, G.v0, G.v1, T + H, false, 7, 2); for (let u = -12; u <= 12; u += 8) for (let v = G.v0 + 1; v < G.v1; v++) at(u, T + H - 1, v, B.OakLog);
    for (const u of [-10, 10]) for (const v of [-46, -40, -35]) box(u, u, T, T + H - 2, v, v, B.Limestone);
    put({ t: 'glassChandelier', u: 0.5, y: T + H - 0.8, v: -40.5, r: 3.4 }); put({ t: 'glow', u: 0.5, y: T + 6.5, v: -40.5, r: 16, color: '#ffe0b0', lit: true }); for (const u of [-13, 13]) for (const v of [-48, -36]) put({ t: 'glow', u, y: T + 4, v, r: 9, color: '#ffd0a0', lit: true });
    box(-7, 7, T, T, -50, -47, B.Limestone); furn('desk', 0.5, T + 1, -47.8, S); furn('f_armchair', 0.5, T + 1, -49.6, S); for (const u of [-4.5, 5.5]) furn('chair', u, T + 1, -49, S); for (const u of [-14.4, 15.4]) for (const v of [-47, -43, -34]) furn('f_bookcase', u, T, v, u < 0 ? E : W); furn('desk', -12.6, T, -38.5, E); for (const v of [-42.6, -38.4, -35]) for (const u of [-5.5, 6.5]) put({ t: 'bench', u, y: T, v, ry: N });
    for (const u of [-6.5, 7.5]) lamp(u, T, G.v1 + 2.6, 9);
  }

  // ---- The bell tower, a block further over for every nine it goes up
  {
    const { u: tu, v: tv } = TOWER, off = (k: number) => Math.min(3, Math.floor(k / 9)); for (let k = -1; k < 38; k++) { const o = off(Math.max(0, k)), bell = k > 29 && k < 35; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) {
      const wall = Math.abs(a) === 3 || Math.abs(b) === 3, corner = Math.abs(a) === 3 && Math.abs(b) === 3, slit = (a === 0 || b === 0) && k % 9 > 3 && k % 9 < 7 && k > 6; const doorway = b === 3 && a === 0 && k >= 0 && k < 2;
      at(tu + o + a, T + k, tv + b, k === -1 ? (wall ? B.StoneBrick : B.BrickPave) : k === 29 || k === 36 ? (k === 36 || Math.abs(a) < 3 || wall ? B.Limestone : B.Air) : doorway ? B.Air : !wall ? (k === 3 ? B.Floorboards : B.Air) : bell ? (corner || Math.abs(a) === 3 && Math.abs(b) === 2 || Math.abs(b) === 3 && Math.abs(a) === 2 || k === 34 ? B.Limestone : B.Air) : k === 37 ? ((a + b) % 2 === 0 ? B.Limestone : B.Air) : corner || k % 9 === 8 ? B.Limestone : slit ? B.Window : B.RedBrick);
    } if (bell && k === 34) { at(tu + o, T + 34, tv, B.OakLog); at(tu + o, T + 33, tv, B.Brass); at(tu + o, T + 32, tv, B.Brass); } }
    door(tu, T, tv + 3, 0, 1, '#4a3a52', 'carved'); put({ t: 'roof', u: tu + 3.5, y: T + 38, v: tv + 0.5, len: 6.6, span: 6.6, rise: 7, ry: 0, mat: 'copper', plain: true }); furn('barrel', tu - 1.4, T, tv - 1.2); furn('shelves', tu + 1.5, T, tv - 1.6, S); put({ t: 'glow', u: tu + 3.5, y: T + 32, v: tv + 0.5, r: 8, color: '#ffcf8a', lit: true });
  }

  // ---- The Row: twelve furnaces along the back wall, open to the quay in front
  {
    const R = ROW, H = 8; for (let v = R.v0; v <= R.v1; v++) for (let u = R.u0; u <= R.u1; u++) {
      const back = v === R.v0, front = v === R.v1, end = u === R.u0 || u === R.u1, m = (u - R.u0) % 6, wall = back || front || end;
      at(u, T - 1, v, wall ? B.StoneBrick : hash2(u, v, 7904) > 0.75 ? B.SootStone : B.BrickPave); for (let k = 0; k < H; k++) at(u, T + k, v, !wall ? B.Air : front && m !== 0 && (k < 5 || (k === 5 && m > 1 && m < 5)) ? B.Air : k === H - 1 ? B.Ashlar : k === 0 ? B.StoneBrick : B.RedBrick);
    }
    roof(R.u0, R.u1, R.v0, R.v1, T + H, false, 6, 1.6); for (let u = R.u0 + 6; u < R.u1; u += 6) for (let v = R.v0 + 1; v < R.v1; v++) at(u, T + H - 1, v, B.OakLog);
    for (let i = 0; i < 12; i++) {
      const u = R.u0 + 3 + Math.floor(i * 4), hot = i !== 7; if (u + 1 >= R.u1) break;
      box(u - 1, u + 1, T, T + 2, R.v0 + 1, R.v0 + 3, B.RedBrick); box(u - 1, u + 1, T + 3, T + 3, R.v0 + 1, R.v0 + 2, B.SootStone); at(u, T + 1, R.v0 + 3, hot ? B.Emberstone : B.SootStone); at(u, T, R.v0 + 3, B.SootStone);
      for (let k = 4; k < 19; k++) at(u, T + k, R.v0 + 1, k > 16 ? B.SootStone : B.RedBrick); if (hot) { put({ t: 'flame', u: u + 0.5, y: T + 1.15, v: R.v0 + 4.05 }); put({ t: 'glow', u: u + 0.5, y: T + 1.6, v: R.v0 + 5, r: 5.5, color: '#ff8a3a', lit: true }); if (i % 2 === 0) put({ t: 'smoke', u: u + 0.5, y: T + 19.2, v: R.v0 + 1.5 }); }
    }
    for (let i = 0; i < 7; i++) { put({ t: 'bench', u: R.u0 + 5 + i * 6.4, y: T, v: R.v0 + 7.4, ry: S }); furn(i % 2 ? 'barrel' : 'crate', R.u0 + 7.4 + i * 6.4, T, R.v0 + 8.6, 0.3); } for (let i = 0; i < 4; i++) furn('shelves', R.u0 + 8.5 + i * 11, T, R.v1 - 1.2, N); for (const u of [34, 52, 68]) lamp(u, T, -18.4, 8); for (const u of [31, 43, 55, 67]) put({ t: 'glow', u: u + 0.5, y: T + 5.4, v: -27, r: 10, color: '#ffc890', lit: true });
  }

  // ---- The houses: tall, thin, painted. A lamp goes in the top window at dusk
  HOUSES.forEach((h, i) => {
    const eastWest = h.f === 'e' || h.f === 'w', u1 = h.u + (eastWest ? h.d : h.w) - 1, v1 = h.v + (eastWest ? h.w : h.d) - 1, mid = Math.floor(h.w / 2), H = h.n * 4, [nx, nz] = h.f === 'e' ? [1, 0] : h.f === 'w' ? [-1, 0] : h.f === 's' ? [0, 1] : [0, -1];
    for (let v = h.v; v <= v1; v++) for (let u = h.u; u <= u1; u++) {
      const wu = u === h.u || u === u1, wv = v === h.v || v === v1, wall = wu || wv, front = h.f === 'e' ? u === u1 : h.f === 'w' ? u === h.u : h.f === 's' ? v === v1 : v === h.v, back = !front && (eastWest ? wu : wv), s = (eastWest ? v - h.v : u - h.u) - mid;
      at(u, T - 1, v, wall ? B.StoneBrick : i % 2 ? B.Floorboards : B.BrickPave);
      for (let k = 0; k <= H; k++) { const fl = k >> 2, r = k & 3, slot = (front || back) && Math.abs(s) === Math.min(2, mid - 1) && r === 1 && k < H; at(u, T + k, v, !wall ? (r === 3 || k === H ? B.Floorboards : B.Air) : k === H ? B.Ashlar : (wu && wv) || (k === 0) ? B.Ashlar : slot ? (fl === h.n - 1 && front ? B.Stained : B.Window) : r === 3 && front ? B.Lime : h.paint); }
    }
    const [du, dv] = h.f === 'e' ? [u1, h.v + mid] : h.f === 'w' ? [h.u, h.v + mid] : h.f === 's' ? [h.u + mid, v1] : [h.u + mid, h.v]; for (let k = 0; k < 2; k++) at(du, T + k, dv, B.Air); at(du, T - 1, dv, B.Ashlar); door(du, T, dv, nx, nz, ['#2f5a7a', '#7a2a24', '#3a6a4a', '#d8b04a', '#5a3a6a'][i % 5], i % 3 ? 'painted' : 'dutch'); if (h.n > 2) at(du, T + 5, dv, B.Window);
    roof(h.u, u1, h.v, v1, T + H + 1, eastWest, 2.6 + (i % 3) * 0.5, 0.9, 'red');
    const c = (inn: number, side: number) => { const p = atHouse(h, inn, side); return [p.x - X, p.z - Z] as const; }, face = Math.atan2(nx, nz), sd = Math.min(2, mid - 1) - 0.2;
    { const [u, v] = c(h.d - 2, 0.2); furn(h.name === 'beads' ? 'shelves' : 'hearth', u, T, v, face); put({ t: 'glow', u, y: T + 1.5, v, r: 5, color: '#ffc080', lit: true }); }
    if (h.name === 'punty') { for (const s of [-2, 2]) { const [u, v] = c(4, s); furn('table', u, T, v, face); furn('stool', u + nz * 1.1, T, v + nx * 1.1); } const [u, v] = c(6, -2); furn('barrel', u, T, v); } else if (h.name === 'beads') { const [u, v] = c(4.6, 0.4); furn('counter', u, T, v, face); const [a, b] = c(6.6, -2.4); furn('crate', a, T, b); } else { const [u, v] = c(h.d - 2.2, -sd); furn('bed', u, T, v, face); const [a, b] = c(3.4, sd); furn(i % 2 ? 'table' : 'desk', a, T, b, face); }
    if (i % 3 === 0) { const [u, v] = c(-0.9, sd); put({ t: 'planter', u, y: T, v, ry: face, tint: i % 3 }); } if (i % 5 === 1) { const [u, v] = c(-1, -sd); put({ t: 'bench', u, y: T, v, ry: face }); }
    { const b = h.f === 'e' ? [h.u, h.v + 1] : h.f === 'w' ? [u1, v1 - 1] : h.f === 's' ? [h.u + 1, h.v] : [u1 - 1, v1]; for (let k = 0; k < 4; k++) at(b[0], T + H + k, b[1], B.RedBrick); if (i % 2 === 0) put({ t: 'smoke', u: b[0] + 0.5, y: T + H + 4.2, v: b[1] + 0.5 }); }
  });
  { const p = houseOf('punty'), q = houseOf('beads'); const a = atHouse(p, -1.2, 2.6), b = atHouse(q, -1.2, 2.4); prop({ t: 'sign', x: a.x, y: T, z: a.z, ry: E, text: 'THE PUNTY\nEat here' }); prop({ t: 'sign', x: b.x, y: T, z: b.z, ry: E, text: 'BEADS\nBeppa' }); }

  // ---- The Glass Garden: walls with glass on, gravel paths, beds of flowers that don't die, and one that will
  {
    const G = GARDEN; for (let v = G.v0; v <= G.v1; v++) for (let u = G.u0; u <= G.u1; u++) {
      const edge = u === G.u0 || u === G.u1 || v === G.v0 || v === G.v1, gate = u === G.u1 && Math.abs(v - POPPY.v) <= 1, r = Math.hypot(u - POPPY.u, v - POPPY.v), path = Math.abs(u - POPPY.u) <= 1 || Math.abs(v - POPPY.v) <= 1 || Math.abs(r - 6) < 1.2;
      at(u, T - 1, v, edge ? B.StoneBrick : r < 2.2 ? B.Dirt : path ? B.Gravel : B.Grass); if (edge && !gate) { at(u, T, v, B.RedBrick); at(u, T + 1, v, (u + v) % 6 === 0 ? B.Ashlar : B.ThickGlass); }
    }
    const beds: [number, number, number, number][] = []; for (const u of [-60, -55.5, -36, -30.5]) for (const v of [15, 21, 36, 42]) beds.push([u, v, 4, (Math.round(u) + v) & 3]); for (const v of [13.5, 17.5, 38.5, 42.5]) for (const u of [-49.5, -40.5]) beds.push([u, v, 4.4, (Math.round(u) + Math.round(v)) & 3]);
    for (const [u, v, len, tint] of beds) put({ t: 'glassBed', u, y: T, v, ry: 0, len, tint }); for (const [u, v, tint] of [[-61, 26, 0], [-61, 31, 1], [-29, 24.5, 2], [-52, 24, 3], [-38.5, 32.5, 1], [-52.5, 33, 2]]) put({ t: 'glassTree', u, y: T, v, tint, h: 3.6 + (tint % 2) });
    for (const [u, v, r] of [[-45, 11.8, S], [-45, 44.4, N], [-50, 28.5, E]] as const) put({ t: 'bench', u, y: T, v, ry: r }); for (const [u, v] of [[-28, 25.4], [-47.5, 21.5], [-42, 35]]) lamp(u, T, v, 8); put({ t: 'poppy', u: POPPY.u + 0.5, y: T, v: POPPY.v + 0.5 });
  }

  // ---- The Woodyard, and the sand
  for (let i = 0; i < 9; i++) put({ t: 'woodpile', u: 28 + (i % 3) * 13, y: T, v: 18 + Math.floor(i / 3) * 9, ry: i % 2 ? 0.05 : -0.04 }); for (const [u, v, r] of [[62, 46, 4], [54, 53, 3], [40, 54, 5]]) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const h = Math.round((r - Math.hypot(a, b)) * 0.8); if (h > 0) box(u + a, u + a, T, T + h - 1, v + b, v + b, r === 5 ? B.Lime : B.Sand); }
  for (const [u, v] of [[24, 44], [24, 58], [68, 28]]) lamp(u, T, v, 8); put({ t: 'cart', u: 48, y: T, v: 44, ry: 0.6 });

  // ---- The harbour: the quay, the Chain, and the boats, every one of them padlocked
  for (const u of [-5, 5]) { box(u, u, T, T + 3, 84, 84, B.Ashlar); at(u, T + 4, 84, B.Limestone); } put({ t: 'harbourChain', u: -4, y: T + 2.4, v: 84.5, ry: 0, len: 9, r: 0.7 }); // (sag)
  for (const [u, v, ry] of [[-2, 16, E], [2.4, 25, E], [-2, 33, E], [2.4, 46, E], [-2, 58, E], [2.4, 63, E], [-40, -10.4, 0], [-66, -12.6, 0], [36, -10.4, 0], [50, -12.6, 0], [74, -10.4, 0], [-15, -8, 0.6]] as const) put({ t: 'boat', u, y: 15.9, v, ry });
  for (const [u, v] of [[-34, 82], [34, 82], [-12, 82], [12, 82], [-5.5, 20], [6.5, 34], [-5.5, 50], [6.5, 62], [-60, -16.5], [-36, -16.5], [44, -7]]) lamp(u, T, v, 8); furn('crate', 28, T, 80, 0.3); furn('crate', 29.6, T, 80.4, 0.1); furn('crate', 28.8, T + 1, 80.2, 0.5); furn('barrel', 31.4, T, 80); put({ t: 'crane', u: 24.5, y: T, v: 82, ry: S }); put({ t: 'sign', u: -8.6, y: T, v: 81.5, ry: S, text: 'MURRA\nNo person of the island may board' });
  // the Harbour Square: a well, glass trees down the middle, benches, washing
  put({ t: 'well', u: -36, y: T, v: 72 }); for (const [u, tint] of [[-58, 2], [-47, 1], [-14, 3]]) put({ t: 'glassTree', u, y: T, v: 72, tint, h: 4.4 }); for (const u of [-52.5, -41.5, -30]) put({ t: 'bench', u, y: T, v: 74.6, ry: S }); for (const [u, v, len] of [[-68, 4, 7], [-70, 60, 6], [66, 58, 7], [-52, -57.6, 6], [70, -44, 7]]) put({ t: 'washLine', u, y: T, v, ry: 0.06, len });
  for (const [u, v] of [[-68, 40], [-70, 22], [58, -52], [66, -56], [8, -66], [-8, -70], [70, 14]]) put({ t: 'glassTree', u, y: T, v, tint: Math.abs(u + v) & 3, h: 3.8 }); for (const [u, v] of [[-50, 76], [-20, 66], [24, 70], [-22, -40], [-22, -56], [22, -49], [-70, -4]]) lamp(u, T, v, 8);
  // Broken glass from two hundred years of accidents, in a heap behind the Row, waiting to go back in
  for (const [u, v, r] of [[48, -46, 4], [57, -43, 3]]) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const h = Math.round((r - Math.hypot(a, b)) * 0.8); if (h > 0) box(u + a, u + a, T, T + h - 1, v + b, v + b, hash2(u + a, v + b, 7905) > 0.5 ? B.SeaGlass : B.Stained); }
  for (const [u, v] of [[-24, 74], [40, 72]]) put({ t: 'glassTree', u, y: T, v, tint: u < 0 ? 0 : 3, h: 4.6 });
}
