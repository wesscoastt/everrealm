import { B } from './blocks';
import { CORRIE, HORN, LEDGE } from './corrieLand';
import { hash2 } from './noise';

// CORRIE, the whalers' island (docs/CONTINENT3.md; the mountain itself is corrieLand.ts). The village is at the bottom of the bowl,
// round the tarn: turf houses with grass on the roofs, so that from up on the wall you can't see there's anybody there. Everything
// that isn't turf is whale.
//
//   the harbour     the try-works, cold since the autumn, and eleven whaleboats drawn up with nothing to do
//   the Ribs        the road up to the village goes through one
//   the Hall        a turf roof on whale ribs, and the Tally: every whale for three hundred years
//   the Horn        fifteen feet of it, on a shelf over the sea. They blow it in the spring and the whales come
//   the Ledge       where the ram lives

const X = CORRIE.x, Z = CORRIE.z, T = CORRIE.y, Q = CORRIE.quay;
export const kr = (u: number, v: number, y = T) => ({ x: X + u, z: Z + v, y });
/** The turf houses, by their middles: `s` is which way the door looks along u. */
export const HUTS = [{ u: -39, v: -19, s: 1 }, { u: 39, v: -17, s: -1 }, { u: -39, v: -4, s: 1 }, { u: 39, v: -2, s: -1 }, { u: -39, v: 11, s: 1 }, { u: 39, v: 13, s: -1 }, { u: -21, v: 37, s: 1 }, { u: 24, v: 37, s: -1 }];
/** Inside hut `i`: `a` along it (south is up), `b` in from the back wall toward the door. */
export const inHut = (i: number, a: number, b: number) => { const h = HUTS[i]; return kr(h.u + 0.5 + h.s * b, h.v + 0.5 + a); };
export const HALL = { u: 0, v: -42, L: 13, W: 5 };
/** Where the beck runs, for each v. */
const beckU = (v: number) => (v < 84 ? 9 + Math.round(Math.sin(v / 9) * 1.4) : Math.min(22, 9 + Math.round(v - 84)));

type PropIn = { t: string; x: number; y: number; z: number; ry?: number; r?: number; h?: number; len?: number; span?: number; rise?: number; mat?: string; plain?: boolean; open?: boolean; color?: string; lit?: boolean; item?: string; tint?: number; swing?: boolean; doorKind?: string; text?: string };

export function buildCorrie(ground: (x: number, z: number) => number, set: (x: number, y: number, z: number, b: number) => void, prop: (p: PropIn) => void): void {
  const E = Math.PI / 2, W = -Math.PI / 2, S = 0, N = Math.PI;
  const at = (u: number, y: number, v: number, b: number) => set(X + u, y, Z + v, b), gy = (u: number, v: number) => ground(X + u, Z + v);
  const box = (u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, b: number) => { for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) for (let y = y0; y <= y1; y++) at(u, y, v, b); };
  const put = (p: Omit<PropIn, 'x' | 'z'> & { u: number; v: number }) => { const { u, v, ...q } = p; prop({ ...q, x: X + u, z: Z + v } as PropIn); };
  const door = (u: number, y: number, v: number, nx: number, nz: number, color: string, kind = 'rough') => put({ t: 'furn', item: 'doorOpen', swing: true, doorKind: kind, color, u: u + 0.5 - nz * 0.42 - nx * 0.5, y, v: v + 0.5 + nx * 0.42 - nz * 0.5, ry: Math.atan2(nx, nz) });
  const furn = (item: string, u: number, y: number, v: number, ry = 0) => put({ t: 'furn', item, u, y, v, ry });
  const lamp = (u: number, y: number, v: number, r = 8) => { put({ t: 'lantern', u, y, v }); put({ t: 'glow', u, y: y + 0.6, v, r, color: '#ffcf8a', lit: true }); };

  // ---- The tarn, and a stage to dip a bucket from
  for (let v = -32; v <= 8; v++) for (let u = -23; u <= 23; u++) { const d = Math.hypot(u / 20, (v + 12) / 17) + (hash2(u >> 2, v >> 2, 8201) - 0.5) * 0.1; if (d > 1.12) continue; if (d > 1) { at(u, T - 1, v, hash2(u, v, 8202) > 0.4 ? B.Gravel : B.MossyStone); continue; } const deep = d < 0.75 ? 4 : 2; at(u, T - 2 - deep, v, B.Gravel); for (let y = T - 1 - deep; y < T - 1; y++) at(u, y, v, B.Water); at(u, T - 1, v, B.Air); }
  for (let v = 0; v <= 7; v++) for (let u = -8; u <= -6; u++) at(u, T - 1, v, B.Planks); put({ t: 'boat', u: -3.2, y: T - 1.1, v: 1, ry: 0.2 }); for (const [u, v] of [[-12, -19], [11, -21]]) { box(u, u + 1, T - 4, T - 1, v, v, B.MossyStone); at(u, T, v, B.Stone); }
  // ---- The beck: out of the tarn, down through the gap, under the quay
  for (let v = 3; v <= 116; v++) { const c = beckU(v); for (let j = -1; j <= 1; j++) { const u = c + j, y = Math.min(gy(u, v), gy(c, v)); at(u, y - 3, v, B.Gravel); at(u, y - 2, v, B.Water); for (let k = y - 1; k < gy(u, v); k++) at(u, k, v, B.Air); } for (const j of [-2, 2]) if (hash2(v, j, 8203) > 0.45) at(c + j, gy(c + j, v) - 1, v, B.MossyCobble); }
  const bridge = (v: number, w: number) => { for (let q = v; q < v + w; q++) for (let u = beckU(q) - 3; u <= beckU(q) + 3; u++) at(u, gy(beckU(q) - 3, q) - 1, q, B.Planks); };
  bridge(12, 3); bridge(30, 3);
  // ---- The road up from the quay, round the tarn, and to the doors
  const pave = (u: number, v: number) => { const y = gy(u, v); at(u, y - 1, v, hash2(u, v, 8204) > 0.7 ? B.Cobble : hash2(u, v, 8205) > 0.5 ? B.Gravel : B.Path); };
  for (let v = 12; v <= 98; v++) for (let u = -4; u <= -1; u++) pave(u, v); for (let u = -33; u <= 33; u++) for (let v = 12; v <= 14; v++) if (Math.abs(u - beckU(v)) > 3) pave(u, v);
  for (const s of [-1, 1]) for (let v = -34; v <= 14; v++) for (let j = 0; j < 3; j++) pave(s * (28 + j), v); for (let u = -28; u <= 28; u++) for (let v = -35; v <= -33; v++) pave(u, v); for (const h of HUTS) for (let u = 0; u <= 4; u++) { const p = h.u + h.s * (6 + u); if (Math.abs(p) > 4) pave(p, h.v); }

  // ---- A house of turf: a cobble wall with four feet of earth against it, and the hill carried on over the top
  const turf = (cu: number, cv: number, L: number, H: number, along: 'u' | 'v', s: number, o: { ribs?: boolean; floor: number; color: string }) => {
    const p = (a: number, b: number): [number, number] => (along === 'v' ? [cu + b, cv + a] : [cu + a, cv + b]), put2 = (a: number, k: number, b: number, id: number) => { const [u, v] = p(a, b); at(u, T + k, v, id); }, R = H + 1;
    for (let a = -L; a <= L; a++) for (let b = -R; b <= R; b++) {
      const ab = Math.abs(b), rh = 3 + Math.floor((R - ab) * 0.8), end = Math.abs(a) === L, bank = ab === R, wall = !bank && (end || ab === H), rib = !!o.ribs && !end && a % 4 === 0; put2(a, -1, b, bank ? B.Dirt : wall ? B.Cobble : o.floor); if (gy(...p(a, b)) < T) put2(a, -2, b, B.Dirt);
      for (let k = 0; k <= rh; k++) put2(a, k, b, k === rh ? (hash2(a + cu, b + cv, 8206) > 0.86 ? B.Heather : B.Grass) : bank ? (hash2(a, k, 8207) > 0.8 ? B.MossyCobble : B.Dirt) : wall ? (k < 3 ? B.Cobble : k === rh - 1 && !end ? B.DarkPlanks : hash2(b, k, 8208) > 0.5 ? B.Cobble : B.MossyCobble) : k === rh - 1 ? (rib ? B.WhaleBone : B.DarkPlanks) : rib && ab === H - 1 ? B.WhaleBone : B.Air);
      for (let k = rh + 1; T + k < gy(...p(a, b)); k++) put2(a, k, b, B.Air);
    }
    for (const b of [H, R]) for (let k = 0; k < 2; k++) for (const a of o.ribs ? [-1, 0, 1] : [0]) { put2(a, k, s * b, B.Air); put2(a, -1, s * b, B.Flagstone); } for (const a of [-L, L]) for (let k = 1; k < 3; k++) put2(a, k, 0, B.Window);
    const [du, dv] = p(0, s * R), nx = along === 'v' ? s : 0, nz = along === 'u' ? s : 0; if (!o.ribs) door(du, T, dv, nx, nz, o.color); const [mu, mv] = p(L - 2, 0); at(mu, T + 3 + Math.floor(R * 0.8), mv, B.Cobble); put({ t: 'smoke', u: mu + 0.5, y: T + 4.4 + Math.floor(R * 0.8), v: mv + 0.5 });
  };
  HUTS.forEach((h, i) => {
    turf(h.u, h.v, 6, 4, 'v', h.s, { floor: i % 2 ? B.Floorboards : B.Flagstone, color: ['#3a5a6a', '#8a3a2a', '#e0c060', '#4a6a4a'][i % 4] }); const f = h.s > 0 ? E : W, x = (b: number) => h.u + 0.5 + h.s * b, v = h.v + 0.5;
    furn('hearth', h.u + 0.5, T, v + 4.6, N); put({ t: 'glow', u: h.u + 0.5, y: T + 1.4, v: v + 3.6, r: 6, color: '#ffb070', lit: true }); furn('bed', x(-1.8), T, v - 4, f); furn('table', x(-1.6), T, v + 0.6, f); furn('stool', x(-0.2), T, v + 1); furn(i % 3 === 0 ? 'f_spinning' : i % 3 === 1 ? 'f_cradle' : 'crate', x(1.8), T, v - 3.8, f); furn('barrel', x(-2.4), T, v + 3.4); furn('f_settle', x(2.2), T, v + 3, h.s > 0 ? W : E);
    if (i < 6) put({ t: i % 2 ? 'washLine' : 'woodpile', u: x(8), y: T, v: v + 6.6, ry: E, len: 5 }); if (i % 2 === 0) furn('barrel', x(6.6), T, v - 2.4);
  });
  // ---- The Hall
  {
    const H = HALL; turf(H.u, H.v, H.L, H.W, 'u', 1, { ribs: true, floor: B.Planks, color: '' }); const v = H.v + 0.5;
    for (const u of [-6, -3.6, 4.6, 7]) furn('table', u, T, v, E); for (const u of [-6, -3.6, 4.6, 7]) for (const d of [-1.5, 1.5]) furn('stool', u, T, v + d); furn('hearth', 11.2, T, v, W); furn('hearth', -10.6, T, v, E); for (const u of [-9.4, 0.5, 9.8]) put({ t: 'glow', u, y: T + 2.2, v, r: 8, color: '#ffb878', lit: true }); furn('barrel', -10.6, T, v + 3); furn('barrel', -9.6, T, v + 3.1); furn('dresser', 6, T, v - 3.6, S); furn('desk', -1.6, T, v - 3.4, S);
    for (const s of [-1, 1]) for (let k = 0; k < 7; k++) at(s * (3 - Math.max(0, k - 4)), T + k, H.v + 7, B.WhaleBone); put({ t: 'sign', u: 5.6, y: T, v: H.v + 8.2, ry: S, text: 'THE HALL' });
  }

  // ---- The Ribs, and a pair of jaws at the bottom of them
  for (let i = 0; i < 7; i++) { const v = 62 + i * 5, big = 1 - Math.abs(i - 3) * 0.09, y0 = Math.min(gy(-9, v), gy(4, v)), top = Math.round(8 * big); for (const s of [-1, 1]) for (let k = -2; k <= top; k++) { const q = k / top, off = Math.round(6.4 * big * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, q), 2.6)))); if (off < 1) continue; at(s < 0 ? -2 - off : -3 + off, y0 + k, v, B.WhaleBone); } box(-3, -2, y0 + top, y0 + top, v - 1, v + 1, B.WhaleBone); }
  for (let k = 0; k <= 10; k++) for (const s of [-1, 1]) { const off = Math.round(6 - Math.pow(k / 10, 2) * 5.4); at(s < 0 ? -2 - off : -3 + off, Q + k, 99, B.WhaleBone); if (k > 6) at(s < 0 ? -1 - off : -4 + off, Q + k, 99, B.WhaleBone); }

  // ---- The harbour
  for (let v = 98; v <= 116; v++) for (let u = -44; u <= 44; u++) { if (gy(u, v) !== Q) continue; if (Math.abs(u - beckU(v)) < 2) continue; const edge = v === 116; at(u, Q - 1, v, edge ? B.Ashlar : v > 103 || (u > -6 && u < 1) ? (hash2(u >> 1, v >> 1, 8209) > 0.75 ? B.Cobble : B.Flagstone) : hash2(u, v, 8210) > 0.7 ? B.Gravel : B.Grass); if (edge) for (let y = 6; y < Q - 1; y++) at(u, y, v, B.StoneBrick); }
  bridge(106, 4);
  { // the try-works: two brick furnaces with nothing in them
    for (const [u, v] of [[28, 99], [41, 99], [28, 110], [41, 110], [28, 104], [41, 104]]) box(u, u, Q, Q + 4, v, v, B.OakLog); put({ t: 'roof', u: 35, y: Q + 5, v: 105, len: 17, span: 15, rise: 4, ry: 0, mat: 'slate', open: true });
    for (const u of [31, 37]) { box(u, u + 2, Q, Q + 1, 101, 103, B.RedBrick); at(u + 1, Q, 103, B.SootStone); box(u + 1, u + 1, Q + 2, Q + 8, 101, 101, B.RedBrick); box(u, u + 2, Q + 1, Q + 1, 102, 103, B.SootStone); } for (let i = 0; i < 9; i++) furn('barrel', 30 + (i % 5) * 1.7, Q, 108 + (i > 4 ? 1.2 : 0)); put({ t: 'sign', u: 26.6, y: Q, v: 111.4, ry: S, text: 'TRY-WORKS\nCold since October' });
  }
  for (let i = 0; i < 6; i++) put({ t: 'boat', u: -40 + i * 4.6, y: Q + 0.1, v: 108 + (i % 2) * 0.6, ry: 0.04 * (i - 3) }); put({ t: 'crane', u: -12, y: Q, v: 113, ry: S }); furn('crate', 13, Q, 112, 0.3); furn('coil', 11.6, Q, 113.4); furn('barrel', 14.4, Q, 112.6); furn('gull', -15.4, Q, 114.6, 2); put({ t: 'lobsterPots', u: -18, y: Q, v: 101, ry: 0.4 }); put({ t: 'sign', u: 3.4, y: Q, v: 111.6, ry: S, text: 'CORRIE\nNo oil' });

  // ---- The Horn, on its shelf
  { const h = HORN; for (let b = -6; b <= 6; b++) for (let a = -6; a <= 6; a++) { const d = Math.hypot(a, b); if (d < 5.6) at(h.u + a, h.y - 1, h.v + b, hash2(a, b, 8211) > 0.6 ? B.Cobble : B.Flagstone); if (d >= 5 && d < 6.1 && a < -1 && b < 3) box(h.u + a, h.u + a, h.y, h.y + (hash2(a, b, 8212) > 0.5 ? 1 : 0), h.v + b, h.v + b, B.Cobble); } put({ t: 'longHorn', u: h.u + 0.5, y: h.y, v: h.v + 1.5, ry: S }); put({ t: 'bench', u: h.u - 2.6, y: h.y, v: h.v - 2.4, ry: E }); }
  // ---- The Ledge: a fold with a gap in the wall that nobody's ever mended
  { const h = LEDGE; for (let b = -6; b <= 6; b++) for (let a = -6; a <= 6; a++) { const d = Math.hypot(a, b); if (d < 6) at(h.u + a, h.y - 1, h.v + b, B.Grass); if (d >= 4.6 && d < 5.6 && !(a < 0 && Math.abs(b) < 3)) box(h.u + a, h.u + a, h.y, h.y + (hash2(a, b, 8213) > 0.7 ? 0 : 1), h.v + b, h.v + b, hash2(a, b, 8214) > 0.5 ? B.Cobble : B.MossyCobble); } furn('barrel', h.u + 2.4, h.y, h.v - 2.6); }
  // ---- The Count: the pen where they're counted
  for (let v = 20; v <= 29; v++) for (let u = 15; u <= 26; u++) { const edge = v === 20 || v === 29 || u === 15 || u === 26; at(u, T - 1, v, edge ? B.Cobble : hash2(u, v, 8215) > 0.6 ? B.Dirt : B.Grass); if (edge && !(u === 15 && v > 22 && v < 26)) at(u, T, v, B.Cobble); }
  for (const [u, v] of [[-5.6, 18], [0.6, 40], [-5.6, 58], [-10.6, 96], [18, 113], [-24, 104], [-26.4, -31], [26.4, -31], [-6, -32], [7, -32], [-25.6, 16], [25.6, 16]]) lamp(u, gy(Math.floor(u), Math.floor(v)), v);
}
