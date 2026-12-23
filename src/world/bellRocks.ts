import { B } from './blocks';
import { hash2 } from './noise';

// THE BELL ROCKS (docs/CONTINENT3.md), an hour south of Murra: four rocks in a row, with a light on the first. The Rinks have kept it
// for twelve generations, and each of them put four blocks' height on the tower, out of whatever there was that year. So it goes up in
// bands: rough stone, basalt, a wreck's timbers, a wreck's ballast, a row of bottles. You can walk up the inside of the family.
//
//   the Light        forty-eight steps, a gallery, and a lens with a crack in it
//   the house        a kitchen with one long table, and the Board: every ship that's gone on the rocks, in white paint
//   the Clapper      the last rock, over three plank bridges. The Old Light's there, or half of it
//   the bell         it's on a frame at the west end, and the sea rings it

export const BELL_ROCKS = { x: 3640, z: 8900, y: 24 };
const X = BELL_ROCKS.x, Z = BELL_ROCKS.z, T = BELL_ROCKS.y;
export const br = (u: number, v: number) => ({ x: X + u, z: Z + v, y: T });
export const LIGHT = { u: 0, v: -8, steps: 48 };
export const LAMP_ROOM = T + LIGHT.steps;
export const CLAPPER = { u: 92, v: -38, y: 21 };
/** The stepping rocks between, west to east: where, how high and how wide. */
export const SKERRIES = [{ u: 40, v: -15, y: 20, r: 5 }, { u: 66, v: -27, y: 19, r: 5 }];
export const HOUSE = { u0: -28, u1: -11, v0: 2, v1: 11 };
export const STORE = { u0: 13, u1: 20, v0: 4, v1: 11 };
const QUAY = 17;
/** Twelve generations, from the bottom. */
const BANDS = [B.StoneBrick, B.Basalt, B.Limestone, B.RedBrick, B.DarkPlanks, B.Cobble, B.Lime, B.ThinBrick, B.BottleGreen, B.OchrePlaster, B.Ashlar, B.BluePlaster];

type PropIn = { t: string; x: number; y: number; z: number; ry?: number; r?: number; h?: number; len?: number; span?: number; rise?: number; mat?: string; plain?: boolean; color?: string; lit?: boolean; item?: string; tint?: number; swing?: boolean; doorKind?: string; text?: string; monument?: string };

export function buildBellRocks(ground: (x: number, z: number) => number, set: (x: number, y: number, z: number, b: number) => void, prop: (p: PropIn) => void): void {
  const E = Math.PI / 2, W = -Math.PI / 2, S = 0, N = Math.PI;
  const at = (u: number, y: number, v: number, b: number) => set(X + u, y, Z + v, b);
  const box = (u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, b: number) => { for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) for (let y = y0; y <= y1; y++) at(u, y, v, b); };
  const put = (p: Omit<PropIn, 'x' | 'z'> & { u: number; v: number }) => { const { u, v, ...q } = p; prop({ ...q, x: X + u, z: Z + v } as PropIn); };
  const door = (u: number, y: number, v: number, nx: number, nz: number, color: string, kind = 'painted') => put({ t: 'furn', item: 'doorOpen', swing: true, doorKind: kind, color, u: u + 0.5 - nz * 0.42 - nx * 0.5, y, v: v + 0.5 + nx * 0.42 - nz * 0.5, ry: Math.atan2(nx, nz) });
  const furn = (item: string, u: number, y: number, v: number, ry = 0) => put({ t: 'furn', item, u, y, v, ry });
  const lamp = (u: number, y: number, v: number, r = 7) => { put({ t: 'lantern', u, y, v }); put({ t: 'glow', u, y: y + 0.6, v, r, color: '#ffcf8a', lit: true }); };

  // ---- The rocks: black, wet to the tide line, broken at the edges
  const rocks = [{ u: 0, v: 0, y: T, r: 30 }, ...SKERRIES, { ...CLAPPER, r: 12 }];
  for (let v = -58; v <= 48; v++) for (let u = -48; u <= 114; u++) {
    const g = ground(X + u, Z + v); if (g < 9) continue; const near = rocks.map((k) => ({ k, d: Math.hypot(u - k.u, v - k.v) - k.r + (hash2(u >> 2, v >> 2, 8001) - 0.5) * 5 })).sort((a, b) => a.d - b.d)[0], { k, d } = near;
    const top = d < 0 ? k.y : Math.max(g, Math.round(k.y - d * (1.1 + hash2(u >> 1, v >> 1, 8002) * 1.3))); if (top < 8) continue;
    for (let y = Math.min(g, top) - 3; y < Math.max(g, top) + 14; y++) at(u, y, v, y >= top ? (y < 16 ? B.Water : B.Air) : y < 18 && hash2(u + y, v * 3 + y, 8003) > 0.6 ? B.Barnacle : y === top - 1 && d < -3 && k.r > 20 && hash2(u >> 1, v >> 1, 8004) > 0.32 ? B.Grass : hash2(u >> 1, (v >> 1) + (y >> 2), 8005) > 0.72 ? B.ColumnBasalt : B.Basalt);
  }
  // The walk from the landing, and round the tower
  const walkY = (v: number) => (v < 24 ? T : Math.max(QUAY, T - Math.floor((v - 22) / 2)));
  for (let v = 0; v <= 37; v++) for (let u = -2; u <= 2; u++) { const y = walkY(v), mid = Math.abs(u) < 2; for (let q = y - 4; q < y; q++) at(u, q, v, mid ? (q === y - 1 ? B.Flagstone : B.StoneBrick) : B.StoneBrick); if (!mid && v > 22) at(u, y, v, B.Ashlar); for (let q = y + (mid || v <= 22 ? 0 : 1); q < T + 14; q++) at(u, q, v, B.Air); }
  for (let v = 37; v <= 43; v++) for (let u = -10; u <= 10; u++) { const edge = v === 43 || Math.abs(u) === 10; for (let y = 4; y < QUAY; y++) at(u, y, v, y === QUAY - 1 ? (edge ? B.Ashlar : B.Flagstone) : B.StoneBrick); for (let y = QUAY; y < T + 14; y++) at(u, y, v, B.Air); }
  for (let u = -11; u <= 13; u++) for (let v = 5; v <= 7; v++) at(u, T - 1, v, hash2(u, v, 8006) > 0.8 ? B.Cobble : B.Flagstone);

  // ---- The tower. A step every eighth of the way round, six times round to the top
  {
    const { u: cu, v: cv, steps } = LIGHT, step = (a: number, b: number) => Math.floor((((Math.atan2(a, b) / (Math.PI * 2)) % 1) + 1.0001) % 1 * 8); // (0 is south, and it turns east)
    for (let b = -9; b <= 9; b++) for (let a = -9; a <= 9; a++) {
      const d = Math.hypot(a, b); if (d < 7.6) for (let y = T - 3; y < T; y++) at(cu + a, y, cv + b, d < 3.5 ? B.Flagstone : B.StoneBrick);
      for (let k = 0; k < steps; k++) {
        const R = 6.9 - k * 0.04, band = BANDS[k >> 2]; if (d > R) { if (k < 14 && d < 8.4) at(cu + a, T + k, cv + b, B.Air); continue; }
        const s = step(a, b), wall = d >= 3.5, win = wall && k > 4 && k % 6 > 3 && (a === 0 || b === 0) && s === ((k / 6 | 0) * 2) % 8; // (a slit every six blocks, a quarter further round each time)
        at(cu + a, T + k, cv + b, wall ? (win ? (d > R - 1.1 ? B.Window : B.Air) : (k & 3) === 3 && d > R - 1 ? B.Ashlar : band) : d < 0.6 ? B.OakLog : (k + 1) % 8 === s ? B.Floorboards : B.Air);
      }
    }
    for (let v = cv + 3; v <= cv + 8; v++) { for (let k = 0; k < 3; k++) at(cu, T + k, v, k < 2 || v < cv + 6 ? B.Air : B.Ashlar); at(cu, T - 1, v, B.Flagstone); } door(cu, T, cv + 6, 0, 1, '#2f5a7a', 'carved');
    put({ t: 'sign', u: 3.4, y: T, v: 0.6, ry: S, text: 'THE LIGHT\nOne hand for yourself' });
    // The gallery, the lantern and the lens
    const L = LAMP_ROOM; for (let b = -9; b <= 9; b++) for (let a = -9; a <= 9; a++) {
      const d = Math.hypot(a, b), s = step(a, b); if (d > 8.4) continue; if (d > 5) { at(cu + a, L - 2, cv + b, d < 6.6 ? B.Ashlar : B.Air); }
      const hole = d >= 0.6 && d < 3.5 && s >= 3; if (!hole) at(cu + a, L - 1, cv + b, d > 7.4 ? B.Limestone : B.Flagstone); if (d > 7.4) at(cu + a, L, cv + b, (a + b) % 2 === 0 ? B.Limestone : B.ThickGlass);
      const ring = d >= 4.6 && d < 5.6, post = ring && (a === 0 || b === 0 || Math.abs(a) === Math.abs(b)); for (let k = 0; k < 6; k++) if (d <= 7.4) at(cu + a, L + k, cv + b, ring ? (k === 0 || k === 5 ? B.Limestone : post ? B.Brass : B.Glass) : d < 0.6 && k === 0 ? B.Brass : B.Air);
    }
    for (let v = cv + 4; v <= cv + 5; v++) for (let k = 0; k < 2; k++) at(cu, L + k, v, B.Air); put({ t: 'cone', u: cu + 0.5, y: L + 6, v: cv + 0.5, r: 6.6, h: 4.6, mat: 'copper' });
    put({ t: 'lens', u: cu + 0.5, y: L + 1, v: cv + 0.5, h: 3 }); put({ t: 'lightBeam', u: cu + 0.5, y: L + 2.6, v: cv + 0.5, len: 150 }); put({ t: 'glow', u: cu + 0.5, y: L + 2.6, v: cv + 0.5, r: 16, color: '#ffe8b0', lit: true }); furn('stool', cu + 3.2, L, cv - 1.8); furn('barrel', cu + 6.6, L, cv - 0.6);
  }

  // ---- The house: low, white, roped down
  {
    const H = HOUSE, wallU = -18; for (let v = H.v0; v <= H.v1; v++) for (let u = H.u0; u <= H.u1; u++) {
      const wall = u === H.u0 || u === H.u1 || v === H.v0 || v === H.v1, part = u === wallU && v !== 8 && v !== 9; at(u, T - 1, v, wall ? B.StoneBrick : u < wallU ? B.Floorboards : B.Flagstone);
      for (let k = 0; k < 5; k++) at(u, T + k, v, k === 4 ? (wall ? B.Ashlar : B.Floorboards) : wall ? (k === 0 ? B.Basalt : B.Lime) : part || (u === wallU && k > 2) ? B.Lime : B.Air);
    }
    for (let k = 0; k < 2; k++) at(H.u1, T + k, 6, B.Air); at(H.u1, T - 1, 6, B.Ashlar); door(H.u1, T, 6, 1, 0, '#2f5a7a', 'dutch'); for (const [u, v] of [[-14, H.v0], [-24, H.v0], [-14, H.v1], [-21, H.v1], [-25, H.v1], [H.u1, 9], [H.u0, 6]]) at(u, T + 1, v, B.Window);
    put({ t: 'roof', u: (H.u0 + H.u1 + 1) / 2, y: T + 5, v: (H.v0 + H.v1 + 1) / 2, len: 19.4, span: 11.6, rise: 3.6, ry: 0, mat: 'slate', plain: true }); for (let k = 0; k < 10; k++) at(-17, T + k, H.v0, B.Basalt); put({ t: 'smoke', u: -16.5, y: T + 10.2, v: H.v0 + 0.5 });
    furn('hearth', -16.5, T, H.v0 + 1.6, S); put({ t: 'glow', u: -16.5, y: T + 1.4, v: H.v0 + 2.4, r: 7, color: '#ffb070', lit: true }); furn('table', -13.6, T, 7.6, S); furn('table', -15.6, T, 7.6, S); for (const u of [-13.6, -15.6]) { furn('stool', u, T, 9); } furn('f_armchair', -14.2, T, 4.4, E); furn('dresser', -12.7, T, H.v0 + 1.5, S); furn('shelves', -13.4, T, H.v1 - 0.6, N);
    furn('f_bunk', -26.4, T, H.v0 + 2, E); furn('f_bunk', -26.4, T, H.v1 - 1.4, E); furn('desk', -21, T, H.v0 + 1.6, S); furn('chest', -23.4, T, H.v1 - 0.8, N); furn('lamp', -19.2, T, H.v0 + 1.6); put({ t: 'glow', u: -22, y: T + 2, v: 6.5, r: 7, color: '#ffcf8a', lit: true });
  }
  // ---- The oil store: brick, domed, and nothing near it that burns
  {
    const H = STORE, mu = (H.u0 + H.u1 + 1) / 2, mv = (H.v0 + H.v1 + 1) / 2; for (let v = H.v0; v <= H.v1; v++) for (let u = H.u0; u <= H.u1; u++) for (let k = -1; k < 7; k++) { const wall = u === H.u0 || u === H.u1 || v === H.v0 || v === H.v1, d = Math.hypot(u + 0.5 - mu, v + 0.5 - mv, Math.max(0, k - 2) * 1.05); at(u, T + k, v, k === -1 ? B.Flagstone : k < 3 ? (wall ? (k === 0 ? B.Basalt : B.RedBrick) : B.Air) : d < 4.9 && d > 3.6 ? B.RedBrick : B.Air); }
    for (let k = 0; k < 2; k++) at(H.u0, T + k, 7, B.Air); door(H.u0, T, 7, -1, 0, '#7a2a24', 'rough'); for (const [u, v] of [[18.6, 5.4], [18.6, 6.7], [18.6, 9.8], [17.2, 9.9], [15.4, 9.9]]) furn('barrel', u, T, v); furn('shelves', 16.6, T, H.v0 + 1.6, S); put({ t: 'glow', u: 16.5, y: T + 2, v: 7.5, r: 5, color: '#ffcf8a', lit: true });
  }
  // ---- The garden, in soil that came in buckets; washing; the boat; the sea's own bell
  for (let v = 14; v <= 21; v++) for (let u = -24; u <= -9; u++) { const edge = v === 14 || v === 21 || u === -24 || u === -9; at(u, T - 1, v, edge ? B.Basalt : B.Dirt); for (let k = 0; k < 2; k++) at(u, T + k, v, edge && !(u === -9 && (v === 17 || v === 18)) ? B.Cobble : B.Air); } for (let i = 0; i < 3; i++) put({ t: 'bedPlants', u: -17.2, y: T, v: 15.8 + i * 2, ry: 0, len: 11, tint: i });
  put({ t: 'washLine', u: 14, y: T, v: 16, ry: 0.1, len: 6 }); put({ t: 'monument', monument: 'bell', u: -24, y: T, v: -10, ry: E }); put({ t: 'boat', u: 13, y: 15.9, v: 41.5, ry: 0.3 }); put({ t: 'crane', u: -7.5, y: QUAY, v: 40.5, ry: S }); furn('crate', 6.4, QUAY, 38.8, 0.2); furn('barrel', 7.8, QUAY, 38.6); furn('gull', 9.4, QUAY, 42.4, 2); furn('gull', -12.5, T + 2, 14.5, 1); put({ t: 'lobsterPots', u: -4.4, y: QUAY, v: 38.6, ry: 0 }); put({ t: 'bench', u: 4.6, y: T, v: 15, ry: S });
  for (const [u, y, v] of [[4, T, 7.6], [-9.6, T, 4], [-3.4, T, 22.4], [7, QUAY, 42], [24, T, -7]] as const) lamp(u, y, v);

  // ---- Over the planks to the Clapper
  const hops = [{ u: 27, v: -9, y: T }, ...SKERRIES, { u: CLAPPER.u - 9, v: CLAPPER.v + 2, y: CLAPPER.y }];
  for (let i = 0; i < 3; i++) { const p = hops[i], q = hops[i + 1], n = Math.ceil(Math.hypot(q.u - p.u, q.v - p.v) * 2); for (let k = 0; k <= n; k++) { const t = k / n, y = Math.round(p.y + (q.y - p.y) * t), u = p.u + (q.u - p.u) * t, v = p.v + (q.v - p.v) * t; for (let j = -1; j <= 1; j++) { const uu = Math.round(u), vv = Math.round(v) + j; at(uu, y - 1, vv, B.Planks); for (let c = 0; c < 4; c++) at(uu, y + c, vv, B.Air); if (k % 10 === 5 && j !== 0) at(uu, y, vv + j, B.OakLog); } } }
  // ---- The Old Light: half a tower, a fire basket, and somebody's been here
  {
    const { u: cu, v: cv, y } = CLAPPER; for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const d = Math.hypot(a, b); if (d < 5.4) at(cu + a, y - 1, cv + b, d < 3.4 ? B.Flagstone : B.MossyStone); if (d < 4.7 && d >= 3.4) { const top = Math.round(9 - (a + 5) * 0.55 - hash2(a, b, 8007) * 3); for (let k = 0; k < top; k++) if (!(a === -4 && Math.abs(b) <= 0 && k < 3)) at(cu + a, y + k, cv + b, k % 4 === 3 ? B.Limestone : hash2(a, b + k, 8008) > 0.6 ? B.MossyStone : B.StoneBrick); } }
    box(cu, cu + 1, y, y + 1, cv - 1, cv, B.StoneBrick); put({ t: 'cresset', u: cu + 1, y: y + 2, v: cv }); furn('barrel', cu - 1.4, y, cv + 2.3); put({ t: 'bench', u: cu - 0.6, y, v: cv - 2.6, ry: S });
  }
}
