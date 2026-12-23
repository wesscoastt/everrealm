import { B } from './blocks';
import { BROTHER, RINGS, roadY } from './brotherLand';
import { hash2 } from './noise';

// THE BROTHER'S ISLE (docs/CONTINENT3.md; the ground's in brotherLand.ts). There was one Brother to begin with, and he had one hive. There
// are nineteen now, and they're all called Brother. They get eleven words a day each. The bees get as many as they like.
//
//   the rings      lavender, clover, borage, thyme and wild meadow, with the hives stood along the walls
//   the Skep       the chapel: it's a hive, sixty feet high, with six windows of amber glass
//   the cells      twelve of them, corbelled stone, a bed in each and a door you've to bend for
//   the cellar     cut in under the chapel from the first ring. There's more mead in it than there are monks

const X = BROTHER.x, Z = BROTHER.z, T = BROTHER.y, Q = BROTHER.quay, R1 = RINGS[1].y;
export const bi = (u: number, v: number, y = T) => ({ x: X + u, z: Z + v, y });
/** The cells, round the top, by the way each faces in. */
export const CELLS = Array.from({ length: 11 }, (_, i) => { const a = (i + 1) * Math.PI / 6; return { u: Math.round(Math.sin(a) * 22.5), v: Math.round(Math.cos(a) * 22.5) }; });
export const CELLAR = { u0: 13, u1: 29, v0: -5, v1: 5, y: R1 };
/** The kitchen, on the first ring by the road: a bigger cell than the rest. */
export const KITCHEN = { u: -36, v: 3, y: R1 };
/** Two hundred and three of them. (Somebody will count.) */
export const HIVES = (() => { const out: { u: number; v: number; y: number; a: number }[] = []; for (const [k, n] of [[1, 40], [2, 50], [3, 55], [4, 0]] as const) { const r = RINGS[k - 1].r + 2.2, m = n || 203 - out.length; for (let i = 0; i < m; i++) { const deg = 14 + i * 332 / (m - 1); const a = deg * Math.PI / 180, u = Math.sin(a) * r, v = Math.cos(a) * r; if (k === 1 && (Math.abs(v) < 9 && Math.abs(u) > 20)) continue; out.push({ u, v, y: RINGS[k].y, a }); } } return out; })();

type PropIn = { t: string; x: number; y: number; z: number; ry?: number; r?: number; h?: number; len?: number; span?: number; rise?: number; mat?: string; color?: string; lit?: boolean; item?: string; tint?: number; swing?: boolean; doorKind?: string; text?: string };

export function buildBrotherIsle(ground: (x: number, z: number) => number, set: (x: number, y: number, z: number, b: number) => void, prop: (p: PropIn) => void): void {
  const E = Math.PI / 2, W = -Math.PI / 2, S = 0, N = Math.PI;
  const at = (u: number, y: number, v: number, b: number) => set(X + u, y, Z + v, b), gy = (u: number, v: number) => ground(X + u, Z + v);
  const box = (u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, b: number) => { for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) for (let y = y0; y <= y1; y++) at(u, y, v, b); };
  const put = (p: Omit<PropIn, 'x' | 'z'> & { u: number; v: number }) => { const { u, v, ...q } = p; prop({ ...q, x: X + u, z: Z + v } as PropIn); };
  const furn = (item: string, u: number, y: number, v: number, ry = 0) => put({ t: 'furn', item, u, y, v, ry });
  const lamp = (u: number, y: number, v: number, r = 7) => { put({ t: 'lantern', u, y, v }); put({ t: 'glow', u, y: y + 0.6, v, r, color: '#ffc878', lit: true }); };

  // ---- The rings: a dry stone wall to each, a path along the foot of it, and one flower
  const crop = [B.Grass, B.Lavender, B.Clover, B.Borage, B.FlowerGrass];
  for (let v = -80; v <= 80; v++) for (let u = -80; u <= 80; u++) {
    const d = Math.hypot(u, v), k = RINGS.findIndex((r) => d < r.r); if (k < 0) continue; const y = RINGS[k].y, inner = k ? RINGS[k - 1].r : 0, road = Math.abs(u) <= 3 && v > 20;
    if (road) continue; const e = d - inner, edge = RINGS[k].r - d < 1.05, row = Math.floor(e) % 3 === 2;
    at(u, y - 1, v, edge ? B.Cobble : k === 0 ? (hash2(u >> 1, v >> 1, 8301) > 0.7 ? B.FlowerGrass : B.Grass) : e < 5 ? (e < 4 && e > 1 ? B.Gravel : B.Grass) : row && k < 4 ? B.Loam : crop[k]);
    if (edge) { const under = k + 1 < RINGS.length ? RINGS[k + 1].y : 20; for (let q = under - 1; q < y - 1; q++) at(u, q, v, hash2(u + q, v * 3 + q, 8302) > 0.6 ? B.MossyCobble : B.Cobble); }
  }
  // the road down, and its walls
  for (let v = 21; v <= 100; v++) { const y = roadY(v); for (let u = -3; u <= 3; u++) { const side = Math.abs(u) === 3; for (let q = y - 3; q < y; q++) at(u, q, v, side ? B.Cobble : q === y - 1 ? (hash2(u, v, 8303) > 0.75 ? B.Cobble : B.Flagstone) : B.Dirt); for (let q = y; q < T + 2; q++) at(u, q, v, side && v > 27 && v < 88 && q === y && ![33, 34, 35, 45, 46, 47, 57, 58, 59, 69, 70, 71].includes(v) ? B.Cobble : B.Air); } }
  // a way off the road on to each ring, both sides
  RINGS.slice(1).forEach((r, k) => { const v = RINGS[k].r + 4; for (const s of [-1, 1]) for (let j = -1; j <= 1; j++) for (let i = 3; i <= 9; i++) { const y0 = roadY(v + j), t = (i - 3) / 6, y = Math.round(y0 + (r.y - y0) * t), u = s * i; for (let q = Math.min(y, r.y) - 2; q < y; q++) at(u, q, v + j, q === y - 1 ? B.Flagstone : B.Cobble); for (let q = y; q < Math.max(y0, r.y) + 4; q++) at(u, q, v + j, B.Air); } });
  for (const h of HIVES) put({ t: 'beehive', u: h.u, y: h.y, v: h.v, ry: h.a });

  // ---- The Skep: coils of straw-coloured stone, going in as they go up
  {
    const H = 21, rad = (k: number) => 10.4 * Math.sqrt(Math.max(0, 1 - Math.pow(k / H, 2.3)));
    for (let v = -12; v <= 12; v++) for (let u = -12; u <= 12; u++) {
      const d = Math.hypot(u, v); if (d < 12.4) at(u, T - 1, v, d < 9 ? ((Math.round(d) % 3 === 0) ? B.Honeycomb : B.Flagstone) : B.Ashlar);
      for (let k = 0; k <= H; k++) { const r = rad(k), a = Math.atan2(u, v), six = Math.abs(((a / (Math.PI / 3)) % 1 + 1.5) % 1 - 0.5) * (Math.PI / 3) * d; if (d > r) continue; const shell = d > r - 1.5 || k > H - 2, win = shell && k >= 4 && k <= 10 && Math.abs(k - 7) + six * 1.7 < 4.4 && !(v > 5 && Math.abs(u) < 3 && k < 5); at(u, T + k, v, shell ? (win ? B.AmberPane : k % 3 === 2 ? B.Sandstone : B.Thatch) : B.Air); }
    }
    for (let k = 0; k < 4; k++) for (let u = -1; u <= 1; u++) if (!(k === 3 && u)) for (let v = 7; v <= 11; v++) at(u, T + k, v, B.Air); for (let k = 0; k < 4; k++) for (const u of [-2, 2]) at(u, T + k, 11, B.Honeycomb); box(-2, 2, T + 4, T + 4, 11, 11, B.Honeycomb);
    box(-1, 1, T, T, -6, -5, B.Ashlar); put({ t: 'beehive', u: 0.5, y: T + 1, v: -5, ry: S }); for (const s of [-1, 1]) for (const v of [-1.5, 1, 3.5]) put({ t: 'bench', u: 0.5 + s * 3.4, y: T, v, ry: N }); for (const [u, v] of [[-6, -3.6], [7, -3.6], [-6.6, 3.6], [7.6, 3.6]]) lamp(u, T, v, 9); put({ t: 'glow', u: 0.5, y: T + 9, v: 0.5, r: 16, color: '#ffb850', lit: true });
  }
  // ---- The cells. You've to bend
  const cell = (cu: number, cv: number, y: number, r: number, H: number, to: [number, number], floor: number) => {
    const m = Math.ceil(r) + 1, [nx, nz] = to; for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) { const d = Math.hypot(a, b); if (d < r + 0.6) { at(cu + a, y - 1, cv + b, d < r - 1 ? floor : B.Cobble); for (let q = gy(cu + a, cv + b); q < y - 1; q++) at(cu + a, q, cv + b, B.Cobble); } for (let k = 0; k <= H; k++) { const rr = r * Math.sqrt(Math.max(0, 1 - Math.pow(k / (H + 0.6), 2))); if (d > rr) continue; at(cu + a, y + k, cv + b, d > rr - 1.15 || k === H ? (hash2(cu + a + k, cv + b, 8304) > 0.72 ? B.MossyCobble : hash2(cu + a, cv + b + k, 8305) > 0.5 ? B.Stone : B.Cobble) : B.Air); } }
    for (let i = Math.floor(r) - 2; i <= r + 1; i++) for (let k = 0; k < 2; k++) at(cu + nx * i, y + k, cv + nz * i, B.Air); at(cu + nx * Math.round(r), y - 1, cv + nz * Math.round(r), B.Flagstone);
  };
  CELLS.forEach((c, i) => { const ax = Math.abs(c.u) > Math.abs(c.v), to: [number, number] = ax ? [-Math.sign(c.u), 0] : [0, -Math.sign(c.v)]; cell(c.u, c.v, T, 4.4, 6, to, i % 2 ? B.Flagstone : B.Floorboards); const f = Math.atan2(to[0], to[1]), px = to[1], pz = to[0]; furn('bed', c.u + 0.5 - to[0] * 1.2 + px * 1.3, T, c.v + 0.5 - to[1] * 1.2 + pz * 1.3, f); furn('stool', c.u + 0.5 - px * 1.8, T, c.v + 0.5 - pz * 1.8); put({ t: 'glow', u: c.u + 0.5, y: T + 1.6, v: c.v + 0.5, r: 5, color: '#ffc878', lit: true }); });
  { const K = KITCHEN; cell(K.u, K.v, K.y, 6, 8, [0, 1], B.BrickPave); put({ t: 'smoke', u: K.u + 0.5, y: K.y + 8.6, v: K.v + 0.5 }); furn('hearth', K.u + 0.5, K.y, K.v - 3.4, S); furn('table', K.u - 1.6, K.y, K.v + 0.5, E); furn('stool', K.u - 3, K.y, K.v + 0.5); furn('shelves', K.u + 3.4, K.y, K.v - 1, W); furn('barrel', K.u + 3.2, K.y, K.v + 1.6); put({ t: 'glow', u: K.u + 0.5, y: K.y + 2, v: K.v, r: 8, color: '#ffb070', lit: true }); }
  // ---- The cellar
  {
    const C = CELLAR; box(C.u0 - 1, C.u1, C.y - 1, C.y - 1, C.v0 - 1, C.v1 + 1, B.Flagstone); for (let v = C.v0 - 1; v <= C.v1 + 1; v++) for (let u = C.u0 - 1; u <= C.u1 + 1; u++) { const wall = u < C.u0 || v < C.v0 || v > C.v1 || u > C.u1 - 1, door = u > C.u1 - 1 && Math.abs(v) <= 1; for (let k = 0; k < 4; k++) if (Math.hypot(u, v) < 30.5) at(u, C.y + k, v, door && k < 3 ? B.Air : wall ? (k % 2 ? B.Ashlar : B.StoneBrick) : u % 5 === 0 && k === 3 ? B.OakLog : B.Air); }
    for (let u = C.u1; u <= C.u1 + 3; u++) for (let v = -1; v <= 1; v++) { at(u, C.y - 1, v, B.Flagstone); for (let k = 0; k < 3; k++) at(u, C.y + k, v, B.Air); }
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { furn('barrel', 14.6 + i * 1.9, C.y, s * 4 + 0.5); if (i % 3 !== 1) furn('barrel', 14.6 + i * 1.9, C.y, s * 2.7 + 0.5); } furn('desk', 14.6, C.y, 0.5, E); for (const u of [16, 22, 27]) put({ t: 'glow', u, y: C.y + 2.4, v: 0.5, r: 7, color: '#ffc070', lit: true }); furn('lamp', 14.4, C.y, -1.4); put({ t: 'sign', u: 33, y: C.y, v: 2.6, ry: E, text: 'MEAD' });
  }

  // ---- The gate, the quay, and the Rule cut in a stone where you can't miss it
  for (const s of [-1, 1]) { box(s * 4 - (s < 0 ? 1 : 0), s * 4 + (s > 0 ? 1 : 0), Q, Q + 5, 88, 89, B.Ashlar); at(s * 4, Q + 6, 88, B.Honeycomb); } box(-3, 3, Q + 5, Q + 5, 88, 89, B.Ashlar);
  for (let v = 89; v <= 103; v++) for (let u = -20; u <= 20; u++) { const edge = v === 103 || Math.abs(u) === 20; at(u, Q - 1, v, edge ? B.Ashlar : hash2(u, v, 8306) > 0.8 ? B.Cobble : B.Flagstone); if (edge && v === 103) for (let y = 6; y < Q - 1; y++) at(u, y, v, B.StoneBrick); for (let y = Q; y < gy(u, v); y++) at(u, y, v, B.Air); }
  put({ t: 'grave', u: 6.5, y: Q, v: 91.4, ry: S }); put({ t: 'sign', u: -6.6, y: Q, v: 91, ry: S, text: 'ELEVEN WORDS A DAY\nVisitors may talk' }); furn('barrel', 13, Q, 99, 0); furn('barrel', 14.2, Q, 99.4); furn('barrel', 13.4, Q, 100.3); furn('crate', -12, Q, 99, 0.2); put({ t: 'crane', u: -15.5, y: Q, v: 100, ry: S }); put({ t: 'bench', u: 9.6, y: Q, v: 93, ry: S }); put({ t: 'boat', u: -24, y: 15.9, v: 106, ry: 0.4 });
  put({ t: 'well', u: 12.5, y: T, v: 13.5 }); put({ t: 'grave', u: -13.6, y: T, v: 13, ry: 0.2 }); put({ t: 'bench', u: -10.6, y: T, v: 15.4, ry: N });
  for (const [u, v] of [[-4.6, 25], [5.6, 25], [-5.6, 91.6], [5.6, 95], [-16, 95], [16.6, 95]]) lamp(u, gy(Math.floor(u), Math.floor(v)), v);
}
