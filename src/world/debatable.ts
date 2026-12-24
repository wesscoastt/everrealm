import { CAMPS, HOLD, SIDE, TOWNS, type Hold, type Side } from '../data/war';
import { B } from './blocks';
import { fbm2, hash2 } from './noise';
import type { PropDesc } from './sites';

// WHAT STANDS IN THE DEBATABLE LAND (docs/DEBATABLE.md, data/war.ts): six keeps, ten outposts, three camps and three towns, each drawn
// for itself. The keeps are what the wars left: a Charter castle, an Assembly star, a League joke, a family's tower-house, an abbey,
// and two barns with a wall between them.
//
// A hold's frame: u runs out through its gate and v along its wall, from the flag in the middle of its yard (0, 0); G is the first block
// above the yard. The yard is kept clear eight blocks round the flag: that's where it's fought for (game/War.ts). The gate itself is the
// war's to put up and knock down (GATE), and so are the flags.

type Prop = Omit<Partial<PropDesc>, 't' | 'x' | 'y' | 'z'>;
type Put = (x: number, y: number, z: number, b: number) => void;
type Ground = (x: number, z: number) => number;

/** Where a keep's gate stands: how far out from its flag, how wide each side of the middle, how high. */
export const GATE: Record<string, { u: number; half: number; high: number }> = {
  gad: { u: 24, half: 2, high: 5 }, bla: { u: 25, half: 2, high: 5 }, cai: { u: 27, half: 2, high: 5 }, sou: { u: 20, half: 1, high: 4 }, lid: { u: 22, half: 2, high: 6 }, tar: { u: 18, half: 2, high: 4 },
};
/** From a hold's frame to the world. */
export function at(h: Hold, u: number, v: number): { x: number; z: number } {
  const [gx, gz] = h.gate ?? [0, 1];
  return { x: h.x + u * gx - v * gz, z: h.z + u * gz + v * gx };
}
/** Where a home keep's Seal stands on its plinth: against the back wall of its strongroom. */
export const SEAL_AT: Record<Side, { u: number; v: number; y: number }> = { c: { u: -17, v: 0, y: 1 }, a: { u: -18, v: 0, y: 1 }, l: { u: -14, v: 0, y: 1 } };
/** Where the siege yard is, out in front of a gate, and where the engine that throws stands. */
export const YARD_U = 9, ENGINE_U = 21, ENGINE_V = 13;

interface K {
  G: number;
  put(u: number, y: number, v: number, b: number): void;
  box(u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, b: number): void;
  P(t: PropDesc['t'], u: number, y: number, v: number, o?: Prop & { face?: [number, number] }): void;
  furn(item: string, u: number, v: number, face?: [number, number], y?: number, tint?: number): void;
  door(u: number, v: number, nu: number, nv: number, color: string, kind?: PropDesc['doorKind'], y?: number): void;
  roof(u0: number, u1: number, v0: number, v1: number, y: number, alongU: boolean, rise: number, mat: PropDesc['mat'], open?: boolean, over?: number): void;
  lamp(u: number, v: number, y?: number): void;
  /** A building: walls, floor, a door in one side, windows, a roof with its ridge the long way, and a hearth and chimney if it's lived in. */
  house(u0: number, u1: number, v0: number, v1: number, o: { wall: number; base?: number; floor?: number; h?: number; door: 'u+' | 'u-' | 'v+' | 'v-'; doorAt?: number; color?: string; mat: PropDesc['mat']; rise?: number; hearth?: boolean; windows?: boolean; wide?: boolean }): void;
  h(a: number, b?: number): number;
  ground(u: number, v: number): number;
}

function kit(cx: number, cz: number, G: number, gate: [number, number], seed: number, ground: Ground, set: Put, prop: (p: PropDesc) => void): K {
  const [gx, gz] = gate, X = (u: number, v: number) => cx + u * gx - v * gz, Z = (u: number, v: number) => cz + u * gz + v * gx;
  // (a prop stands in the middle of its block whichever way the frame's turned)
  const px = (u: number, v: number) => cx + 0.5 + (u - 0) * gx - v * gz, pz = (u: number, v: number) => cz + 0.5 + u * gz + v * gx;
  const ry = (f?: [number, number]) => (f ? Math.atan2(f[0] * gx - f[1] * gz, f[0] * gz + f[1] * gx) : 0);
  const k: K = {
    G,
    put: (u, y, v, b) => set(X(u, v), y, Z(u, v), b),
    box: (u0, u1, y0, y1, v0, v1, b) => { for (let u = u0; u <= u1; u++) for (let v = v0; v <= v1; v++) for (let y = y0; y <= y1; y++) set(X(u, v), y, Z(u, v), b); },
    P: (t, u, y, v, o = {}) => { const { face, ...rest } = o; prop({ t, x: px(u, v), y, z: pz(u, v), ry: face ? ry(face) : 0, ...rest } as PropDesc); },
    furn: (item, u, v, face, y = G, tint) => prop({ t: 'furn', item, x: px(u, v), y, z: pz(u, v), ry: ry(face ?? [1, 0]), ...(tint === undefined ? {} : { tint }) } as PropDesc),
    door: (u, v, nu, nv, color, kind = 'rough', y = G) => {
      const nx = nu * gx - nv * gz, nz = nu * gz + nv * gx, x = X(u, v), z = Z(u, v);
      prop({ t: 'furn', item: 'doorOpen', swing: true, doorKind: kind, color, x: x + 0.5 - nz * 0.42 - nx * 0.5, y, z: z + 0.5 + nx * 0.42 - nz * 0.5, ry: Math.atan2(nx, nz) } as PropDesc);
    },
    roof: (u0, u1, v0, v1, y, alongU, rise, mat, open, over = 1.4) => {
      const along = alongU ? gx !== 0 : gx === 0; // (whether the ridge runs along the world's x)
      const L = (alongU ? u1 - u0 : v1 - v0) + 1 + over, S = (alongU ? v1 - v0 : u1 - u0) + 1 + over;
      prop({ t: 'roof', x: px((u0 + u1) / 2, (v0 + v1) / 2), y, z: pz((u0 + u1) / 2, (v0 + v1) / 2), len: L, span: S, rise, ry: along ? 0 : Math.PI / 2, mat, plain: true, ...(open ? { open: true } : {}) } as PropDesc);
    },
    lamp: (u, v, y = G) => { k.P('lantern', u, y, v); k.P('glow', u, y + 1.6, v, { r: 6, color: '#ffcf8a', lit: true }); },
    house: (u0, u1, v0, v1, o) => {
      const H = o.h ?? 4, fl = o.floor ?? B.Flagstone, base = o.base ?? B.StoneBrick, um = o.door[0] === 'v' ? (o.doorAt ?? (u0 + u1) >> 1) : 0, vm = o.door[0] === 'u' ? (o.doorAt ?? (v0 + v1) >> 1) : 0;
      for (let u = u0; u <= u1; u++) for (let v = v0; v <= v1; v++) {
        const wall = u === u0 || u === u1 || v === v0 || v === v1;
        k.put(u, G - 1, v, wall ? base : fl);
        for (let y = 0; y < H + (wall ? 0 : 3); y++) k.put(u, G + y, v, !wall ? B.Air : y === 0 ? base : o.wall);
      }
      const du = o.door === 'u+' ? u1 : o.door === 'u-' ? u0 : um, dv = o.door === 'v+' ? v1 : o.door === 'v-' ? v0 : vm, nu = o.door === 'u+' ? 1 : o.door === 'u-' ? -1 : 0, nv = o.door === 'v+' ? 1 : o.door === 'v-' ? -1 : 0;
      for (const s of o.wide ? [-1, 0, 1] : [0]) for (let y = 0; y < (o.wide ? 3 : 2); y++) k.put(du + (nv ? s : 0), G + y, dv + (nu ? s : 0), B.Air);
      if (!o.wide) k.door(du, dv, nu, nv, o.color ?? '#5a4632', 'cottage');
      for (let y = 0; y < 2; y++) for (const s of o.wide ? [-1, 0, 1] : [0]) k.put(du + nu + (nv ? s : 0), G + y, dv + nv + (nu ? s : 0), B.Air); // (nothing against the door)
      if (o.windows !== false) {
        for (let u = u0 + 2; u <= u1 - 2; u += 3) for (const v of [v0, v1]) if (!(v === dv && Math.abs(u - du) < 2)) k.put(u, G + 1, v, B.Window);
        for (let v = v0 + 2; v <= v1 - 2; v += 3) for (const u of [u0, u1]) if (!(u === du && Math.abs(v - dv) < 2)) k.put(u, G + 1, v, B.Window);
      }
      const long = u1 - u0 >= v1 - v0; k.roof(u0, u1, v0, v1, G + H, long, o.rise ?? 3.2, o.mat);
      if (o.hearth) {
        // on an end wall, away from the door
        const end = long ? (du === u1 || (nv && du > (u0 + u1) / 2) ? u0 : u1) : (dv === v1 || (nu && dv > (v0 + v1) / 2) ? v0 : v1), mid = long ? (v0 + v1) >> 1 : (u0 + u1) >> 1, inn = long ? (end === u0 ? 1 : -1) : (end === v0 ? 1 : -1);
        for (let y = 0; y < H + 5; y++) k.put(long ? end : mid, G + y, long ? mid : end, y > H + 3 ? B.SootStone : base);
        if (long) { k.furn('hearth', end + inn, mid, [inn, 0]); k.P('glow', end + inn * 2, G + 1, mid, { r: 5, color: '#ffa860', lit: true }); k.P('smoke', end, G + H + 5, mid); }
        else { k.furn('hearth', mid, end + inn, [0, inn]); k.P('glow', mid, G + 1, end + inn * 2, { r: 5, color: '#ffa860', lit: true }); k.P('smoke', mid, G + H + 5, end); }
      }
    },
    h: (a, b = 0) => hash2(a + seed * 31, b - seed * 17, 8841),
    ground: (u, v) => ground(X(u, v), Z(u, v)),
  };
  return k;
}

/** Level a round of ground to the yard's height, easing out into the moor, and floor it. */
function level(k: K, r: number, floor: (u: number, v: number, d: number) => number, edge = 6): void {
  const G = k.G;
  for (let u = -r - edge; u <= r + edge; u++) for (let v = -r - edge; v <= r + edge; v++) {
    const d = Math.hypot(u, v); if (d > r + edge) continue;
    const g = k.ground(u, v), t = d <= r ? 0 : (d - r) / edge, top = Math.round(G + (g - G) * t), f = d <= r ? floor(u, v, d) : B.Air;
    if (d > r && Math.abs(g - top) < 1) continue;
    for (let y = Math.min(g, top) - 2; y < top; y++) k.put(u, y, v, y === top - 1 ? (f || (fbm2(u / 9 + G, v / 9, 2, 8842) + (k.h(u, v) - 0.5) * 0.1 > 0.55 ? B.Heather : B.Grass)) : B.Dirt);
    for (let y = top; y < Math.max(g, top) + 3; y++) k.put(u, y, v, B.Air);
  }
}
/** Mud and trodden gravel: what a yard's floor comes to after four hundred years of soldiers. */
const mud = (k: K, u: number, v: number) => { const n = k.h(u >> 1, v >> 1), m = k.h(u, v + 90); return n < 0.2 ? B.Cobble : n < 0.42 ? B.Gravel : m < 0.93 ? B.Path : B.Loam; };
/** Rubble walling with better stone at the foot and the odd replaced block. */
const rubble = (k: K, a: number, y: number, b: number, main: number, other: number) => (k.h(a * 3 + y, b * 5 - y) < 0.24 ? other : main);
/** What stands outside every gate: a siege yard with timbers in it, trampled ground, and the stone-thrower's pitch. */
function siegeYard(k: K, gateU: number): void {
  const U = gateU + YARD_U;
  for (let u = gateU + 1; u <= U + 5; u++) for (let v = -5; v <= 5; v++) { const g = k.ground(u, v); if (Math.abs(v) < 4 || k.h(u, v) > 0.4) for (let y = k.G - 2; y < k.G; y++) k.put(u, y, v, y === k.G - 1 ? (k.h(u, v + 7) < 0.6 ? B.Path : B.Gravel) : B.Dirt); for (let y = k.G; y < Math.max(g, k.G) + 5; y++) if (Math.abs(v) < 5 || g <= k.G) k.put(u, y, v, B.Air); }
  k.P('woodpile', U, k.G, 6.5, { len: 4, face: [0, 1] }); k.P('cart', U + 3, k.G, -6, { face: [0.6, 0.8] }); k.P('firepit', U - 3, k.G, -6.5);
}

// ---------------------------------------------------------------- The keeps
const KEEPS: Record<string, (k: K) => void> = {
  /** Gaddon: four round towers, a curtain, a gatehouse, and a hall across the back with the Seal in its undercroft. */
  gad(k) {
    const { G, put, box, P, furn } = k, R = 24;
    level(k, 34, (u, v) => (Math.abs(u) < R && Math.abs(v) < R ? mud(k, u, v) : 0));
    for (let i = -R; i <= R; i++) for (const s of [-1, 1]) for (let y = -2; y < 8; y++) for (const t of [0, 1]) {
      const b = y === 7 ? (i % 3 ? B.Air : B.Ashlar) : y === 6 && t === 1 ? B.Ashlar : rubble(k, i, y, s, B.StoneBrick, B.Cobble);
      if (y === 7 && t === 1) continue;
      put(s * (R - t), G + y, i, b); put(i, G + y, s * (R - t), b);
    }
    for (const su of [-1, 1]) for (const sv of [-1, 1]) for (let u = -4; u <= 4; u++) for (let v = -4; v <= 4; v++) {
      const d = Math.hypot(u, v); if (d > 4.4) continue;
      for (let y = -3; y < 12; y++) { const wall = d > 3.2; if (!wall && y >= 0 && y !== 6 && y < 11) { put(su * R + u, G + y, sv * R + v, B.Air); continue; } put(su * R + u, G + y, sv * R + v, y === 11 ? (wall && (u + v) % 2 ? B.Ashlar : B.Air) : wall ? (y === 4 && (u === 0 || v === 0) ? B.Bars : rubble(k, u + su * 40, y, v + sv * 40, B.StoneBrick, B.Ashlar)) : B.Planks); }
    }
    for (const sv of [-1, 1]) { box(-R + 3, -R + 4, G, G + 2, sv * (R - 5), sv * (R - 5), B.Air); box(R - 4, R - 4, G, G + 1, sv * (R - 3), sv * (R - 3), B.Air); }
    // The gatehouse
    box(R - 2, R + 3, G - 1, G + 10, -5, 5, B.Ashlar); box(R - 2, R + 3, G, G + 4, -2, 2, B.Air); box(R - 2, R + 3, G - 1, G - 1, -2, 2, B.Cobble); box(R - 1, R + 2, G + 6, G + 9, -4, 4, B.Air); for (let v = -5; v <= 5; v++) for (const u of [R - 2, R + 3]) put(u, G + 11, v, v % 2 ? B.Ashlar : B.Air);
    for (const v of [-3, 0, 3]) put(R + 3, G + 7, v, B.Bars); k.roof(R - 2, R + 3, -5, 5, G + 11, false, 3.4, 'slate');
    // The hall, with the strongroom under the clock end
    k.house(-R + 2, -R + 9, -12, 12, { wall: B.StoneBrick, base: B.Ashlar, h: 6, door: 'u+', doorAt: 6, mat: 'slate', rise: 4.6, color: '#3a5a3a' });
    box(-R + 3, -R + 8, G, G + 5, -4, -4, B.StoneBrick); box(-R + 3, -R + 8, G, G + 5, 4, 4, B.StoneBrick); for (let y = 0; y < 3; y++) for (const v of [-1, 0, 1]) put(-R + 9, G + y, v, B.Air); put(-17, G, 0, B.Ashlar);
    furn('f_roundtable', -R + 5, 8); furn('bench', -R + 7, 9, [-1, 0]); furn('f_weaponrack', -R + 3, 11, [0, -1]); for (const v of [-6, -8, -10]) furn('f_bunk', -R + 3, v, [1, 0]); box(-R + 9, -R + 9, G, G + 1, -7, -7, B.Air); k.door(-R + 9, -7, 1, 0, '#3a5a3a');
    // Timber hoardings along the south wall, where it's been hit
    for (let i = -14; i <= 14; i++) { put(i, G + 6, -R - 1, B.Planks); if (i % 4 === 0) { put(i, G + 5, -R - 1, B.OakLog); put(i, G + 7, -R - 1, B.OakLog); } }
    k.house(10, 18, -20, -14, { wall: B.Planks, h: 3, door: 'v+', mat: 'thatch', rise: 2.6, windows: false, wide: true }); P('trough', 9, G, -11); furn('hayrack', 16, -18, [-1, 0]);
    P('well', 12, G, 14); furn('anvil', -4, 17); P('barrel', -6, G, 18); P('barrel', -7.2, G, 18.4); P('crate', 5, G, 19, { ry: 0.4 }); for (const v of [-4.5, 4.5]) k.lamp(R - 4, v);
  },
  /** Blackgarth: eight sides of basalt, a ditch, a bridge, and nothing in the yard that isn't square to something else. */
  bla(k) {
    const { G, put, box, P, furn } = k, oct = (u: number, v: number) => Math.max(Math.abs(u), Math.abs(v), (Math.abs(u) + Math.abs(v)) * 0.7071);
    level(k, 37, (u, v) => { const d = oct(u, v); return d < 24 ? ((u + 60) % 6 === 0 || (v + 60) % 6 === 0 ? B.Ashlar : B.Flagstone) : 0; });
    for (let u = -36; u <= 36; u++) for (let v = -36; v <= 36; v++) {
      const d = oct(u, v);
      if (d >= 23 && d < 26) for (let y = -4; y < 9; y++) { const out = d >= 25, inn = d < 24; if (y === 8 && (!out || (Math.round(Math.atan2(v, u) * 13) & 1))) continue; if (y === 7 && !out) continue; put(u, G + y, v, y === 3 || y === 7 ? B.Ashlar : inn && y === 6 ? B.Blackstone : rubble(k, u, y, v, B.Basalt, B.Blackstone)); }
      else if (d >= 27.5 && d < 32 && !(u > 0 && Math.abs(v) <= 3)) { const dep = d > 28.5 && d < 31 ? 4 : 2; for (let y = -dep; y < 2; y++) put(u, G + y, v, B.Air); put(u, G - dep - 1, v, B.Gravel); }
    }
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4, u = Math.round(Math.cos(a) * 26.5), v = Math.round(Math.sin(a) * 26.5); box(u - 2, u + 2, G - 5, G + 11, v - 2, v + 2, B.Blackstone); box(u - 1, u + 1, G + 11, G + 11, v - 1, v + 1, B.Air); for (const [a1, b1] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) put(u + a1, G + 12, v + b1, B.Basalt); P('cone', u, G + 12, v, { r: 3.2, h: 3.6, mat: 'slate' }); }
    // The gate, cut straight through, with a lantern each side
    box(22, 27, G, G + 4, -2, 2, B.Air); box(22, 33, G - 1, G - 1, -3, 3, B.Flagstone); box(23, 26, G + 5, G + 9, -4, 4, B.Basalt); box(23, 26, G + 5, G + 5, -2, 2, B.Ashlar); for (const v of [-3, 3]) box(23, 26, G, G + 6, v, v, B.Ashlar); for (const v of [-4.4, 4.4]) k.lamp(28.5, v);
    // The citadel: one square block against the back wall, the Seal in it, stairs up to its roof
    box(-22, -12, G, G + 8, -8, 8, B.Basalt); box(-21, -13, G, G + 5, -7, 7, B.Air); box(-21, -13, G - 1, G - 1, -7, 7, B.Blackstone); box(-21, -13, G + 6, G + 6, -7, 7, B.DarkPlanks); box(-21, -13, G + 7, G + 8, -7, 7, B.Air); for (let v = -8; v <= 8; v += 2) { put(-12, G + 9, v, B.Ashlar); put(-22, G + 9, v, B.Ashlar); }
    for (let y = 0; y < 4; y++) for (const v of [-1, 0, 1]) put(-12, G + y, v, B.Air); for (const v of [-5, 5]) for (let y = 2; y < 5; y++) put(-12, G + y, v, B.Bars); put(-18, G, 0, B.Ashlar); for (const v of [-7, 7]) { furn('lamp', -13.4, v); P('glow', -14, G + 1.6, v, { r: 6, color: '#ffb070', lit: true }); } furn('f_roundtable', -16, 5); furn('f_weaponrack', -20.4, -5, [1, 0]); furn('f_armourstand', -20.4, 5, [1, 0]);
    for (let i = 0; i < 9; i++) for (let y = 0; y <= i; y++) put(-20 + i, G + y, 9, B.Ashlar); for (let i = 9; i < 11; i++) box(-20 + i, -20 + i, G, G + 8, 9, 9, B.Ashlar);
    // Barracks down each side, the same length to the inch
    for (const s of [-1, 1]) { k.house(-3, 9, s > 0 ? 14 : -19, s > 0 ? 19 : -14, { wall: B.Basalt, base: B.Blackstone, h: 4, door: s > 0 ? 'v-' : 'v+', mat: 'slate', color: '#7a2a20', hearth: true }); for (const u of [-1, 2, 5]) furn('f_bunk', u, s * 17.6, [0, -s]); }
    P('statue', -6, G, 14); for (let i = 0; i < 4; i++) P('cannon', 13 + (i >> 1) * 2.6, G, (i % 2 ? 1 : -1) * 9.4, { face: [1, 0] }); P('pump', 12, G, -13);
  },
  /** Cairnsyke: a round hill, a round wall on it, a round tower inside that, and a round table inside the tower. */
  cai(k) {
    const { G, put, box, P, furn } = k, R = 26;
    level(k, 36, (_u, _v, d) => (d < R ? mud(k, _u, _v) : d < 33 ? B.Grass : 0), 9);
    for (let u = -30; u <= 30; u++) for (let v = -30; v <= 30; v++) {
      const d = Math.hypot(u, v); if (d < R - 2 || d >= R + 1) continue; const a = Math.round(Math.atan2(v, u) * 24);
      for (let y = -4; y < 8; y++) { const out = d >= R; if (y === 7 && (!out || a & 1)) continue; if (y === 6 && !out) { put(u, G + y, v, B.Limestone); continue; } put(u, G + y, v, y === 2 || y === 5 ? B.BandedLime : rubble(k, u, y, v, B.Limestone, B.PickedStone)); }
    }
    box(R - 3, R + 2, G, G + 4, -2, 2, B.Air); box(R - 3, R + 2, G - 1, G - 1, -3, 3, B.Limestone); for (const v of [-4, 4]) for (let u = -2; u <= 2; u++) for (let w = -2; w <= 2; w++) if (Math.hypot(u, w) < 2.6) box(R + u, R + u, G - 2, G + 10, v + w, v + w, B.Limestone); box(R - 1, R + 1, G + 5, G + 8, -2, 2, B.BandedLime); for (const v of [-4, 4]) P('cone', R, G + 11, v, { r: 3.1, h: 4, mat: 'copper' });
    // The drum: set back, so there's a yard; the Seal's on the ground floor, facing the door
    const C = -14; for (let u = -8; u <= 8; u++) for (let v = -8; v <= 8; v++) { const d = Math.hypot(u, v); if (d > 8.4) continue; const wall = d > 6.6; for (let y = -2; y < 19; y++) { if (y === 18) { if (wall && (u * 3 + v) % 2) put(C + u, G + y, v, B.PickedStone); else put(C + u, G + y, v, B.Air); continue; } if (wall) put(C + u, G + y, v, y % 6 === 5 ? B.BandedLime : y % 6 === 2 && (u === 0 || v === 0) && y > 5 ? B.Window : rubble(k, u, y, v + 50, B.Limestone, B.PickedStone)); else put(C + u, G + y, v, y === -1 ? B.Mosaic : y === 6 || y === 12 || y === 17 ? B.Planks : y < 0 ? B.Dirt : B.Air); } }
    for (let y = 0; y < 4; y++) for (const v of [-1, 0, 1]) for (const u of [6, 7, 8]) put(C + u, G + y, v, B.Air); put(-14, G, 0, B.Ashlar);
    for (const v of [-4.6, 4.6]) { furn('lamp', C + 3, v); P('glow', C + 3, G + 1.6, v, { r: 6, color: '#ffd090', lit: true }); } furn('f_armourstand', C - 2, -5, [0, 1]); furn('f_bookcase', C - 2, 5, [0, -1]);
    for (let i = 0; i < 3; i++) { const a = 1.0 + i * 0.52, u = Math.round(Math.cos(a) * 18), v = Math.round(Math.sin(a) * 18); P('tent', u, G, v, { face: [-Math.cos(a), -Math.sin(a)], color: '#3f6aa8' }); P('tent', u, G, -v, { face: [-Math.cos(a), Math.sin(a)], color: '#c8c0a8' }); }
    P('well', 13, G, 11); P('stall', 4, G, -17, { face: [0, 1], color: '#3f6aa8' }); furn('crocks', 7, -18); P('barrelRack', -2, G, 20, { len: 4, face: [0, -1] }); for (const v of [-4.6, 4.6]) k.lamp(R - 5, v);
    // (steps up on to the wall)
    for (let i = 0; i < 7; i++) for (let y = 0; y <= i; y++) put(-3 + i, G + y, 23, B.Limestone);
  },
  /** Sourhope: a tower-house in a barmkin that isn't any shape. The Crosers built out to where the rock stopped. */
  sou(k) {
    const { G, put, box, P, furn } = k;
    const WALL: [number, number][] = [[20, -7], [20, 8], [12, 19], [-4, 21], [-19, 14], [-22, -4], [-13, -19], [6, -20], [20, -7]];
    level(k, 31, (u, v) => (Math.hypot(u, v) < 25 ? mud(k, u, v) : 0));
    for (let i = 0; i < WALL.length - 1; i++) { const [a, b] = WALL[i], [c, d] = WALL[i + 1], n = Math.ceil(Math.hypot(c - a, d - b) * 2); for (let q = 0; q <= n; q++) { const u = Math.round(a + (c - a) * q / n), v = Math.round(b + (d - b) * q / n), H = 5 + Math.round(k.h(i, 3) * 2) - (k.h(u >> 1, v >> 1) > 0.8 ? 1 : 0); for (let y = -3; y < H; y++) for (const [du, dv] of [[0, 0], [-Math.sign(u), 0], [0, -Math.sign(v)]]) put(u + du, G + y, v + dv, rubble(k, u, y, v, B.MossyCobble, B.Cobble)); if ((u + v) % 3 === 0) put(u, G + H, v, B.MossyStone); } }
    box(17, 22, G, G + 3, -1, 1, B.Air); box(17, 22, G - 1, G - 1, -2, 2, B.Cobble); for (const v of [-2, 2]) box(18, 21, G - 2, G + 5, v, v, B.StoneBrick); box(18, 21, G + 4, G + 5, -2, 2, B.StoneBrick); put(21, G + 6, 0, B.CarvedStone);
    // The tower: an L, five floors, crow-stepped, with a cap-house and a stair in the angle
    box(-17, -9, G - 2, G + 16, -6, 3, B.LimeRubble); box(-15, -11, G, G + 15, -4, 1, B.Air); box(-9, -4, G - 2, G + 16, -12, -6, B.LimeRubble); box(-8, -5, G, G + 15, -11, -7, B.Air);
    for (const y of [-1, 5, 10]) { box(-15, -11, G + y, G + y, -4, 1, y < 0 ? B.Flagstone : B.Planks); box(-8, -5, G + y, G + y, -11, -7, y < 0 ? B.Flagstone : B.Planks); } for (const y of [7, 12]) { put(-9, G + y, -1, B.Window); put(-13, G + y, 3, B.Window); put(-4, G + y, -9, B.Window); put(-17, G + y, -2, B.Window); }
    box(-10, -9, G, G + 1, 0, 0, B.Air); k.door(-9, 0, 1, 0, '#4a2e20', 'studded'); box(-9, -9, G, G + 2, -9, -7, B.Air); box(-11, -9, G, G + 1, -7, -7, B.Air); k.roof(-17, -9, -6, 3, G + 17, false, 4.2, 'slate'); k.roof(-9, -4, -12, -6, G + 17, true, 3.4, 'slate'); furn('table', -13, -2); furn('stool', -12, 0); P('barrel', -6, G, -10); P('barrel', -7, G, -10.4); P('glow', -13, G + 2, -2, { r: 6, color: '#ffb870', lit: true }); furn('lamp', -14.4, 0.6);
    k.house(-8, 2, 12, 17, { wall: B.MossyCobble, base: B.Cobble, h: 3, door: 'v-', mat: 'thatch', rise: 3, windows: false, wide: true }); furn('hayrack', -6, 15); k.house(6, 12, -16, -11, { wall: B.LimeRubble, base: B.Cobble, h: 3, door: 'v+', mat: 'thatch', rise: 2.8, hearth: true, color: '#4a2e20' }); furn('bed', 8, -14, [0, 1]);
    P('well', 8, G, 13); P('cart', 13, G, 9, { ry: 0.8 }); P('grave', -18, G, 9, { ry: 0.4 }); P('grave', -16.6, G, 10.6, { ry: 0.5 }); P('sign', 16, G, -4.5, { face: [-1, 0], text: 'CROSER\nBack shortly' }); k.lamp(15, 4);
  },
  /** Liddow: an abbey. The nave's lost its roof and makes the way in; the cloister's the yard; the choir's a stable. */
  lid(k) {
    const { G, put, box, P, furn } = k;
    level(k, 33, (u, v) => (Math.max(Math.abs(u), Math.abs(v)) < 13 ? (Math.max(Math.abs(u), Math.abs(v)) > 9 ? B.Flagstone : B.Grass) : Math.max(Math.abs(u), Math.abs(v)) < 23 ? B.Flagstone : 0));
    // The outer walls: whatever the monks had, and a soldiers' wall across the gaps
    for (let i = -22; i <= 22; i++) for (const s of [-1, 1]) { const pier = i % 5 === 0; for (let y = -3; y < (pier ? 11 : 7); y++) { const gone = !pier && y > 4 && k.h(i, s) > 0.55; if (!gone) { put(s * 22, G + y, i, y > 6 ? B.CarvedStone : pier ? B.Ashlar : rubble(k, i, y, s, B.Sandstone, B.MossyStone)); put(i, G + y, s * 22, y > 6 ? B.CarvedStone : pier ? B.Ashlar : rubble(k, i, y, s + 9, B.Sandstone, B.MossyStone)); } } if (pier && Math.abs(i) < 22) for (let y = -2; y < 5 - 0; y++) { put(s * 23, G + y, i, B.Ashlar); put(i, G + y, s * 23, B.Ashlar); } }
    // The west front over the gate, with its rose
    for (let v = -7; v <= 7; v++) for (let y = 0; y < 20; y++) { if (y > 20 - Math.abs(v) * 1.15) continue; const rose = Math.hypot(v, y - 11); const open = Math.abs(v) <= 2 && y < 6 - (Math.abs(v) === 2 ? 1 : 0); put(22, G + y, v, open ? B.Air : rose < 3 ? (rose < 1 || (v + y) % 2 ? B.Stained : B.CarvedStone) : rose < 4 ? B.CarvedStone : k.h(v, y) > 0.94 ? B.Air : B.Sandstone); } box(21, 24, G - 1, G - 1, -3, 3, B.Flagstone); box(23, 23, G, G + 4, -2, 2, B.Air);
    // The cloister arcade round the yard
    for (let i = -12; i <= 12; i++) for (const s of [-1, 1]) for (const [u, v] of [[s * 12, i], [i, s * 12]] as const) { const post = (i + 12) % 4 === 0, gap = Math.abs(i) <= 2; if (post && !gap) box(u, u, G, G + 3, v, v, B.Fluted); if (!gap) put(u, G + 4, v, B.CarvedStone); }
    // The refectory down one side, the choir down the other, the chapter house at the back
    k.house(-10, 10, 14, 20, { wall: B.Sandstone, base: B.Ashlar, h: 5, door: 'v-', mat: 'slate', rise: 4, hearth: true, color: '#4a4030' }); for (const u of [-6, -2, 4]) { furn('table', u, 17); furn('bench', u, 18.6, [0, -1]); }
    k.house(-10, 10, -20, -14, { wall: B.Sandstone, base: B.Ashlar, h: 7, door: 'v+', mat: 'slate', rise: 5, wide: true }); for (const u of [-7, -3, 4]) furn('hayrack', u, -18.6, [0, 1]); furn('candles', 8.4, -17, [-1, 0]);
    k.house(-20, -14, -6, 6, { wall: B.Sandstone, base: B.Ashlar, h: 6, door: 'u+', mat: 'slate', rise: 4.4, color: '#4a4030' }); for (const v of [-4, -2, 2, 4]) furn('f_bunk', -18.4, v, [1, 0]); furn('desk', -16, 4, [0, -1]);
    for (const [u, v, r] of [[17, 13, 0.2], [18, 16, -0.3], [16, 17, 0.5], [17, -14, 0.1], [18, -17, -0.4]] as const) P('grave', u, G, v, { ry: r }); P('wellhead', 5, G, -10.4); for (const v of [-4.4, 4.4]) k.lamp(19, v); P('crate', -11, G, 10.6); P('barrel', 11, G, 10.6);
  },
  /** Tarras: two bastle barns, a wall joining them front and back, and a great many repairs. */
  tar(k) {
    const { G, put, box, P, furn } = k;
    level(k, 30, (u, v) => (Math.abs(u) < 19 && Math.abs(v) < 24 ? mud(k, u, v) : 0));
    const PATCH = [B.Cobble, B.StoneBrick, B.Granite, B.LogWall, B.RedBrick, B.Limestone, B.Basalt];
    for (const s of [-1, 1]) for (let v = -24; v <= 24; v++) for (let y = -3; y < 6; y++) { const p = PATCH[Math.floor(k.h((v + 40) >> 2, (y >> 1) + s * 9) * PATCH.length * 1.0)], b = k.h((v + 40) >> 2, s) < 0.5 ? B.Cobble : p; if (y === 5 && v % 3) continue; put(s * 18, G + y, v, b); put(s * 17, G + Math.min(y, 3), v, y > 3 ? B.Planks : b); }
    box(16, 20, G, G + 3, -2, 2, B.Air); box(16, 20, G - 1, G - 1, -3, 3, B.Cobble); for (const v of [-3, 3]) box(16, 19, G - 2, G + 6, v, v, B.OakLog); box(16, 19, G + 4, G + 4, -3, 3, B.OakLog); box(16, 19, G + 6, G + 6, -3, 3, B.Planks);
    // The barns: walls you could drive a cart through and not reach daylight. People up top, cattle underneath
    for (const s of [-1, 1]) {
      const a = s > 0 ? 14 : -23, b = s > 0 ? 23 : -14, front = s > 0 ? a : b;
      box(-16, 15, G - 2, G + 8, a, b, s > 0 ? B.GraniteWall : B.LimeRubble); box(-14, 13, G, G + 7, a + 2, b - 2, B.Air); box(-14, 13, G - 1, G - 1, a + 2, b - 2, B.Cobble); box(-14, 13, G + 4, G + 4, a + 2, b - 2, B.Planks);
      for (const u of [-9, 6]) { box(u, u + 1, G, G + 2, Math.min(front, front + s), Math.max(front, front + s), B.Air); } for (let u = -12; u <= 12; u += 6) { put(u, G + 6, front, B.Window); put(u, G + 6, front + s, B.Window); }
      // a stone stair up the outside to the upper door, as they were always built, and a stair inside to match
      for (let i = 0; i < 5; i++) for (let y = 0; y <= i; y++) put(-3 + i, G + y, front - s, B.Cobble); box(2, 3, G, G + 4, front - s, front - s, B.Cobble); box(2, 2, G + 5, G + 6, Math.min(front, front + s), Math.max(front, front + s), B.Air);
      k.roof(-16, 15, a, b, G + 9, true, 5.2, 'slate'); for (const u of [-12, -4, 10]) furn('hayrack', u, front + s * 6.4, [0, -s]); for (const u of [-11, -7, 8]) furn('f_bunk', u, front + s * 6.4, [0, -s], G + 5); furn('lamp', -13.4, front + s * 3); P('glow', -12, G + 2, front + s * 3, { r: 7, color: '#ffb870', lit: true });
    }
    P('trough', -10, G, 9, { face: [0, 1] }); P('woodpile', -13, G, -7, { len: 4, face: [1, 0] }); P('cart', 11, G, -9, { ry: 0.4 }); furn('anvil', -13, 5); for (const v of [-5, 5]) k.lamp(14, v); P('sign', 20.6, G, -5, { face: [1, 0], text: 'TARRAS\nWipe your feet' });
  },
};

// ---------------------------------------------------------------- The outposts
/** A drystone dyke along a line, with its gaps. */
function dyke(k: K, u0: number, v0: number, u1: number, v1: number, h = 1, gap?: number): void {
  const n = Math.max(Math.abs(u1 - u0), Math.abs(v1 - v0)); for (let i = 0; i <= n; i++) { if (gap !== undefined && Math.abs(i - gap) < 2) continue; const u = Math.round(u0 + (u1 - u0) * i / n), v = Math.round(v0 + (v1 - v0) * i / n), g = Math.hypot(u, v) < 25 ? k.G : k.ground(u, v); for (let y = -1; y < h; y++) k.put(u, g + y, v, k.h(u, v + y) < 0.4 ? B.MossyCobble : B.Cobble); }
}
const POSTS: Record<string, (k: K) => void> = {
  /** Nowt Field: forty rows of barley, trodden flat, and what the last four wars dropped in it. */
  now(k) {
    const { G, put, P, furn } = k; level(k, 26, (u, v, d) => (d < 8 ? B.Path : Math.abs(v) < 2 ? B.Path : u % 3 === 0 && k.h(u, v) > 0.35 ? B.Hay : B.Farmland));
    for (const [u, v, r] of [[13, 8, 0.4], [-15, 11, 2], [-10, -15, 4], [17, -12, 1.2], [4, 19, 3]] as const) furn('bones', u, v, [Math.cos(r), Math.sin(r)]); for (const [u, v] of [[-14, -4], [11, 14], [9, -17]] as const) { put(u, G, v, B.Timber); put(u, G + 1, v, B.Timber); put(u + 1, G + 1, v, B.Timber); }
    furn('scarecrow', -9, 9, [0.6, -0.8]); furn('scarecrow', 15, -4, [-1, 0]); P('sign', 9, G, 4, { face: [0, 1], text: 'NOWT FIELD\nIf you can read this\nget off it' }); P('cart', -17, G, -9, { ry: 1.1 }); dyke(k, -24, -14, -24, 14, 2, 14); dyke(k, 24, -12, 24, 13, 1, 12); k.lamp(8, -5);
  },
  /** Hagg Farm: a long house, a round barn, and geese. */
  hag(k) {
    const { G, P, furn } = k; level(k, 26, (u, v, d) => (d < 9 || (Math.abs(u) < 2 && v < 0) ? mud(k, u, v) : 0));
    k.house(-9, 8, 11, 17, { wall: B.LimeRubble, base: B.Cobble, h: 4, door: 'v-', mat: 'thatch', rise: 3.6, hearth: true, color: '#3a5a3a' }); furn('table', -3, 14); furn('stool', -4.4, 14); furn('bed', -7, 14.8, [1, 0]); furn('shelves', 2, 16, [0, -1]);
    for (let u = -6; u <= 6; u++) for (let v = -6; v <= 6; v++) { const d = Math.hypot(u, v); if (d > 6.3) continue; const wall = d > 5.2, dr = u > 3 && Math.abs(v) < 2; for (let y = -1; y < 5; y++) k.put(-17 + u, G + y, v - 5, y < 0 ? B.Cobble : wall && !(dr && y < 3) ? (y < 1 ? B.Cobble : B.LogWall) : B.Air); } P('cone', -17, G + 5, -5, { r: 7.2, h: 4.6, mat: 'thatch' }); furn('hayrack', -19, -5);
    dyke(k, 12, -18, 22, -18, 1); dyke(k, 22, -18, 22, -4, 1); dyke(k, 12, -4, 22, -4, 1, 5); dyke(k, 12, -18, 12, -4, 1); for (let u = 13; u < 22; u++) for (let v = -17; v < -4; v++) k.put(u, G - 1, v, (u % 2) ? B.Farmland : B.Hay); P('trough', 11, G, 6, { ry: 0.3 }); P('beehive', 18, G, 8); P('beehive', 20, G, 10); P('washLine', 14, G, 14, { len: 5, ry: 0.4 }); k.lamp(-10, 9);
  },
  /** Winterhope: byres, cattle folds, and a watch-tower somebody lives in. */
  win(k) {
    const { G, put, box, P, furn } = k; level(k, 26, (u, v, d) => (d < 10 ? mud(k, u, v) : 0));
    box(-18, -11, G - 2, G + 9, 9, 16, B.Basalt); box(-16, -13, G, G + 8, 11, 14, B.Air); box(-16, -13, G - 1, G - 1, 11, 14, B.Flagstone); box(-16, -13, G + 4, G + 4, 11, 14, B.Planks); box(-14, -14, G, G + 1, 9, 10, B.Air); k.door(-14, 9, 0, -1, '#6a2a20', 'studded'); put(-14, G + 6, 9, B.Window); put(-11, G + 6, 13, B.Window); k.roof(-18, -11, 9, 16, G + 10, true, 4, 'slate'); furn('table', -15, 13); P('glow', -14, G + 2, 12, { r: 5, color: '#ffb870', lit: true });
    k.house(8, 14, -9, 10, { wall: B.Basalt, base: B.Cobble, h: 3, door: 'u-', mat: 'thatch', rise: 3, wide: true, windows: false }); for (const v of [-6, 0, 6]) furn('hayrack', 12.4, v, [-1, 0]);
    for (const [a, b] of [[-20, -18], [-6, -18]] as const) { dyke(k, a, b, a + 12, b, 2); dyke(k, a, b, a, b + 9, 2); dyke(k, a, b + 9, a + 12, b + 9, 2, 6); dyke(k, a + 12, b, a + 12, b + 9, 2); furn('hayrack', a + 5, b + 2); } P('hideFrame', -4, G, 14, { ry: 0.3 }); P('woodpile', 2, G, 17, { len: 3 }); P('sign', -8, G, 7, { face: [0, -1], text: 'WINTERHOPE\nCount them again' }); k.lamp(6, 6);
  },
  /** Whinny Rigg: a shepherd's row on a ridge, and more wall than you'd think anyone would build. */
  whi(k) {
    const { G, P, furn } = k; level(k, 26, (u, v, d) => (d < 9 ? mud(k, u, v) : 0));
    for (const [i, u] of [-16, -8, 0].entries()) { k.house(u, u + 7, -17, -12, { wall: i % 2 ? B.Limestone : B.LimeRubble, base: B.Cobble, h: 3, door: 'v+', mat: 'thatch', rise: 2.8, hearth: true, color: ['#3f5a7a', '#7a5a2a', '#5a3a3a'][i] }); furn('bed', u + 1.6, -15.4, [1, 0]); furn('stool', u + 4, -14); }
    // the maze of folds: three rings of dyke, each with its way in somewhere else
    for (const [r, a0] of [[5, 0.4], [8, 2.6], [11, 4.9]] as const) for (let i = 0; i < r * 8; i++) { const a = (i / (r * 8)) * Math.PI * 2; if (Math.abs(((a - a0 + 9.42) % 6.283) - 3.1416) < 1.9 / r) continue; const u = 14 + Math.round(Math.cos(a) * r), v = 14 + Math.round(Math.sin(a) * r); if (Math.hypot(u, v) < 9.5 || Math.hypot(u, v) > 26) continue; k.put(u, G - 1, v, B.Cobble); k.put(u, G, v, B.MossyCobble); if (k.h(u, v) > 0.4) k.put(u, G + 1, v, B.Cobble); }
    furn('hurdle', -12, 6, [1, 0]); furn('hurdle', -12, 8.4, [1, 0]); furn('hayrack', -15, 9); P('washLine', -18, G, 0, { len: 5, ry: 1.2 }); P('bench', -3, G, -10.4, { len: 2, face: [0, 1] }); P('sign', 9, G, -7, { face: [0, 1], text: 'WHINNY RIGG\nWool. Walls' }); k.lamp(-10, -9.6);
  },
  /** Penton Mill: a stone tower mill on its mound, sails turning whoever's flour it is. */
  pen(k) {
    const { G, put, box, P, furn } = k; level(k, 26, (u, v, d) => (d < 9 || (Math.abs(v) < 2 && u > 0) ? mud(k, u, v) : 0)); const C = -15;
    for (let u = -5; u <= 5; u++) for (let v = -5; v <= 5; v++) for (let y = -2; y < 13; y++) { const r = 5.3 - Math.max(0, y) * 0.12, d = Math.hypot(u, v); if (d > r) continue; put(C + u, G + y, v, y < 0 ? B.Cobble : d > r - 1.3 ? (y === 6 && (u === 0 || v === 0) ? B.Window : rubble(k, u, y, v, B.Whitestone, B.Limestone)) : y === 5 || y === 9 ? B.Planks : B.Air); }
    box(C + 3, C + 5, G, G + 1, 0, 0, B.Air); k.door(C + 5, 0, 1, 0, '#3f5a7a', 'cottage'); P('cone', C, G + 13, 0, { r: 4.8, h: 4, mat: 'thatch' }); P('sails', C + 4.9, G + 11.4, 0, { face: [1, 0], r: 6.4 }); furn('barrel', C - 2, 1.6); P('glow', C, G + 2, 0, { r: 5, color: '#ffcf8a', lit: true });
    k.house(-6, 4, 13, 19, { wall: B.LimeRubble, base: B.Cobble, h: 4, door: 'v-', mat: 'thatch', rise: 3.2, hearth: true, color: '#7a5a2a' }); furn('bed', -4, 17, [0, -1]); furn('table', 0, 16); furn('counter', 2, 17.6, [0, -1]);
    for (const [u, v] of [[10, 10], [11, 10], [10.6, 11]] as const) P('crate', u, G, v, { ry: u }); for (const [u, v] of [[-8, -9], [-7, -10], [-9, -10], [-8, -11]] as const) put(u, G, v, B.SaltSacks); P('cart', 12, G, -10, { ry: 0.7 }); P('sign', 9, G, -5, { face: [1, 0], text: 'PENTON MILL\nCharter, Assembly, League:\nsame price' }); k.lamp(8, 6);
  },
  /** Harelaw Mill: a sawpit, a horse-wheel, stacked timber, and three half-made gates. */
  har(k) {
    const { G, put, box, P, furn } = k; level(k, 26, (u, v, d) => (d < 24 ? (k.h(u, v) < 0.25 ? B.Hay : mud(k, u, v)) : 0));
    for (let u = -20; u <= -8; u++) for (const v of [-18, -11]) if ((u + 20) % 4 === 0) box(u, u, G, G + 4, v, v, B.OakLog); k.roof(-20, -8, -18, -11, G + 5, true, 3, 'thatch', true); box(-17, -11, G - 3, G - 1, -15, -14, B.Air); box(-17, -11, G - 4, G - 4, -15, -14, B.Hay); for (let u = -18; u <= -9; u++) put(u, G, -15, u % 5 ? B.Air : B.OakLog); box(-18, -10, G + 1, G + 1, -15, -15, B.OakLog); for (let i = 0; i < 3; i++) box(-10 - i, -10 - i, G - 1 - i, G - 1 - i, -14, -14, B.Planks);
    for (const [a, b, n] of [[12, -18, 4], [16, -18, 3], [12, 12, 4], [17, 13, 2]] as const) for (let y = 0; y < n; y++) box(a, a + 2, G + y, G + y, b + (y >> 1), b + 6 - (y >> 1), y % 2 ? B.PineLog : B.OakLog);
    k.house(-16, -6, 11, 17, { wall: B.LogWall, base: B.Cobble, h: 4, door: 'v-', mat: 'thatch', rise: 3.2, hearth: true, color: '#6a2a20' }); furn('bed', -14, 15.4, [0, -1]); furn('desk', -9, 15.6, [0, -1]); for (const [i, u] of [2, 5.4, 8.8].entries()) { box(Math.round(u) - 1, Math.round(u) + 1, G, G + 2 + (i ? 0 : 1), 19, 19, i === 1 ? B.DarkPlanks : B.Planks); }
    P('sign', -8, G, -8, { face: [0, 1], text: 'HARELAW\nGates. Coffins.\nBring your own nails' }); P('trough', 20, G, 0); k.lamp(8, 8); k.lamp(-8, -9);
  },
  /** Scroggs Mill: a fulling mill on a burn, its wheel going, blue cloth on the tenters. */
  scr(k) {
    const { G, put, box, P, furn } = k; level(k, 26, (u, v, d) => (d < 9 ? mud(k, u, v) : 0));
    for (let v = -26; v <= 26; v++) { const c = 18 + Math.round(Math.sin(v / 7) * 2); for (let u = c - 2; u <= c + 2; u++) { if (Math.hypot(u, v) > 27) continue; put(u, G - 3, v, B.Gravel); put(u, G - 2, v, Math.abs(u - c) === 2 ? B.Cobble : B.Water); put(u, G - 1, v, Math.abs(u - c) === 2 ? B.Grass : B.Air); } }
    k.house(6, 14, 10, 19, { wall: B.Limestone, base: B.StoneBrick, h: 5, door: 'u-', mat: 'slate', rise: 3.8, color: '#3f5a7a' }); P('waterwheel', 15.4, G + 0.6, 14, { face: [0, 1], len: 2 }); P('dyeVat', 9, G, 13, { color: '#2f4a7a' }); P('dyeVat', 12, G, 13, { color: '#2f4a7a' }); furn('table', 10, 17); P('glow', 10, G + 2, 15, { r: 6, color: '#ffcf8a', lit: true });
    for (const [i, v] of [-18, -14, -10].entries()) P('tenter', -10, G, v, { len: 12, color: i === 1 ? '#d8d0b8' : '#3f6aa8' }); k.house(-18, -11, 8, 14, { wall: B.LimeRubble, base: B.Cobble, h: 3, door: 'u+', mat: 'thatch', rise: 3, hearth: true, color: '#3f5a7a' }); furn('bed', -16.4, 9.6, [1, 0]); furn('f_spinning', -14, 12.4);
    P('sign', -8, G, 6, { face: [1, 0], text: 'SCROGGS\nIt thumps. We know' }); P('dryPoles', 0, G, 18, { len: 8 }); k.lamp(5, 8); box(16, 21, G - 1, G - 1, -1, 1, B.Planks);
  },
  /** Black Cleuch: a drift into the hill, a tip, and a row of tubs. */
  ble(k) {
    const { G, put, box, P, furn } = k; level(k, 26, (u, v, d) => (d < 22 ? (k.h(u >> 1, v >> 1) < 0.45 ? B.Ash : k.h(u, v) < 0.5 ? B.Gravel : B.Path) : 0));
    for (let u = -24; u <= -10; u++) for (let v = -9; v <= 9; v++) { const h = Math.round(8 - Math.hypot(u + 18, v * 0.9) * 0.75); for (let y = 0; y < h; y++) put(u, G + y, v, y === h - 1 ? B.Heather : k.h(u, v + y * 7) < 0.2 ? B.Blackstone : B.Stone); } box(-21, -10, G, G + 2, -1, 1, B.Air); for (const u of [-11, -14, -17, -20]) { for (const v of [-1, 1]) box(u, u, G, G + 1, v, v, B.OakLog); box(u, u, G + 2, G + 2, -1, 1, B.OakLog); } for (const v of [-1, 0, 1]) for (let y = 0; y < 2; y++) put(-21, G + y, v, B.Blackstone);
    P('rails', -14, G, 0, { len: 14, face: [0, 1] }); P('cart', -13, G, 0, { face: [1, 0] }); P('glow', -18, G + 1, 0, { r: 5, color: '#ff9a50', lit: true });
    for (let u = 11; u <= 21; u++) for (let v = -19; v <= -9; v++) { const h = Math.round(5 - Math.hypot(u - 16, v + 14) * 0.9); for (let y = 0; y < h; y++) put(u, G + y, v, k.h(u, v * 3 + y) < 0.7 ? B.Blackstone : B.Ash); }
    k.house(4, 13, 13, 19, { wall: B.RedBrick, base: B.StoneBrick, h: 4, door: 'v-', mat: 'slate', rise: 3, hearth: true, color: '#3a3a3a' }); furn('bench', 7, 17, [0, -1]); furn('f_washstand', 10, 17.6, [0, -1]); furn('table', 9, 15); P('crate', -6, G, 12); P('barrel', -8, G, 12.6); P('sign', 9, G, -6, { face: [-1, 0], text: 'BLACK CLEUCH\nNo naked lights\nThis means you, Dodd' }); k.lamp(8, 9); k.lamp(-8, -5);
  },
  /** Catcleuch: a lead mine's headframe, a smelt mill with a flue up the hill, and a locked shed nobody mentions. */
  cat(k) {
    const { G, put, box, P, furn } = k; level(k, 26, (u, v, d) => (d < 20 ? mud(k, u, v) : 0));
    P('headframe', -15, G, -13, { text: 'CATCLEUCH\nLead' }); box(-16, -14, G - 5, G - 1, -14, -12, B.Air); box(-16, -14, G - 1, G - 1, -14, -12, B.Bars);
    k.house(8, 16, -17, -10, { wall: B.StoneBrick, base: B.Cobble, h: 5, door: 'u-', mat: 'slate', rise: 3.4, windows: false, wide: true }); furn('forge', 13.6, -13.4, [-1, 0]); P('glow', 12, G + 1.4, -13, { r: 7, color: '#ff8a3a', lit: true }); for (let i = 0; i < 9; i++) { const g = Math.max(G, k.ground(17 + i, -13)); box(17 + i, 17 + i, g, g + 1, -14, -13, B.SootStone); } for (let y = 0; y < 12; y++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) put(25 + a, G + y - 1, -14 + b, y > 9 ? B.SootStone : B.RedBrick); P('smoke', 25.5, G + 12, -13.5);
    k.house(-19, -14, 9, 14, { wall: B.LogWall, base: B.Cobble, h: 3, door: 'u+', mat: 'slate', rise: 2.4, windows: false, color: '#2a2a2a' }); furn('strongbox', -17, 11, [1, 0]); P('sign', -12, G, 14, { face: [1, 0], text: 'NOT SILVER' });
    k.house(5, 13, 12, 18, { wall: B.LimeRubble, base: B.Cobble, h: 3, door: 'v-', mat: 'thatch', rise: 3, hearth: true, color: '#5a3a2a' }); furn('bed', 7, 16.4, [0, -1]); furn('table', 10, 15); for (const [a, b] of [[-6, 16], [-3, 17], [-8, 17]] as const) for (let y = 0; y < 2; y++) box(a, a + 1, G + y, G + y, b, b + (y ? 0 : 1), B.Gravel); k.lamp(8, 6); P('cart', -8, G, -10, { ry: 0.5 });
  },
  /** Deadwater: a quarry in steps with green water in the bottom of it, a crane, and a wall somebody was halfway through. */
  dea(k) {
    const { G, put, box, P, furn } = k; level(k, 26, (u, v, d) => (d < 10 ? mud(k, u, v) : k.h(u >> 1, v >> 1) < 0.4 ? B.Gravel : 0));
    for (let u = -26; u <= -7; u++) for (let v = -26; v <= -4; v++) { if (Math.hypot(u, v) < 9.5 || Math.hypot(u, v) > 28) continue; const e = Math.min(u + 26, -7 - u, v + 26, -4 - v, 28 - Math.hypot(u, v), Math.hypot(u, v) - 9.5) + (k.h(u >> 2, v >> 2) - 0.5) * 2, dep = e < 1.4 ? 0 : e < 3.4 ? 2 : e < 6 ? 4 : 7; for (let y = -dep; y < 0; y++) put(u, G + y, v, dep === 7 && y < -4 ? B.Water : B.Air); if (dep) put(u, G - dep - 1, v, dep === 7 ? B.Stone : B.Granite); }
    for (let i = 0; i < 5; i++) { box(-11 - i, -11 - i, G - 1 - i, G - 1 - i, -9, -7, B.GraniteWall); box(-11 - i, -11 - i, G - i, G + 1, -9, -7, B.Air); } P('crane', -6, G, -18, { face: [-1, 0] });
    for (const [a, b, n] of [[4, -19, 3], [9, -18, 2], [13, -20, 2]] as const) for (let y = 0; y < n; y++) box(a + y, a + 3, G + y, G + y, b, b + 2, y % 2 ? B.Granite : B.PickedStone); for (let v = -8; v <= 14; v++) { const h = 1 + Math.round((v + 8) / 6); for (let y = -1; y < h; y++) put(19, G + y, v, B.GraniteWall); }
    k.house(-10, 0, 12, 18, { wall: B.GraniteWall, base: B.Granite, h: 4, door: 'v-', mat: 'slate', rise: 3, hearth: true, color: '#3f4a5a' }); furn('table', -5, 15); furn('stool', -6.4, 15); furn('bed', -2, 16.4, [0, -1]); P('sign', 10, G, 8, { face: [-1, 0], text: 'DEADWATER\nWe made your castle.\nMind it' }); P('cart', 8, G, 13, { ry: 2.2 }); k.lamp(5, 9); k.lamp(-4, -9.6);
  },
};

// ---------------------------------------------------------------- The camps
const CAMP: Record<Side, (k: K) => void> = {
  /** Quarrel Green: the Charter's. Rows, hedges, a cricket roller, and a queue. */
  c(k) {
    const { G, put, P, furn } = k; level(k, 46, (u, v, d) => (Math.abs(v) < 2 || Math.abs(u) < 2 || d < 7 ? B.Path : 0)); palisade(k, 43, B.OakLog);
    for (const v of [-28, -21, -14, 14, 21, 28]) for (const u of [-24, -16, 14, 22]) if (Math.hypot(u, v) < 38) P('tent', u, G, v, { face: [0, v > 0 ? -1 : 1], color: (u + v) % 2 ? '#c8c0a0' : '#5a7a4a', open: k.h(u, v) > 0.5 });
    k.house(-22, -10, -6, 6, { wall: B.Planks, base: B.Cobble, h: 4, door: 'u+', mat: 'thatch', rise: 3.6, hearth: true, color: '#3a5a3a' }); furn('f_roundtable', -16, 2); furn('desk', -18, -4, [0, 1]); furn('chest', -13, -4.4, [0, 1]); for (let u = 8; u <= 28; u += 1) for (const v of [-8, 8]) if (u % 6) { put(u, G, v, B.OakLeaves); }
    P('stall', 11, G, 5, { face: [0, -1], color: '#4f8a4a' }); P('stall', 11, G, -5, { face: [0, 1], color: '#c8b070' }); campCommon(k, 'c');
  },
  /** The Long Lines: the Assembly's. Everything's measured, there's a stage for speeches, and the cook's a tyrant. */
  a(k) {
    const { G, box, P, furn } = k; level(k, 46, (u, v, d) => (Math.abs(v) < 3 || (Math.abs(v) > 12 && Math.abs(v) < 15) || d < 7 ? B.Gravel : 0)); palisade(k, 43, B.PineLog);
    for (const s of [-1, 1]) for (let u = -30; u <= 30; u += 6) if (Math.abs(u) > 3) { P('tent', u, G, s * 18, { face: [0, -s], color: '#a83a2c', open: u % 12 === 0 }); if (Math.abs(u) < 25) P('tent', u, G, s * 25, { face: [0, s], color: '#8a7a64' }); }
    box(-20, -12, G, G, -6, 6, B.Planks); box(-11, -11, G, G, -2, 2, B.Planks); for (const v of [-6, 6]) box(-20, -20, G + 1, G + 5, v, v, B.Timber); box(-20, -20, G + 5, G + 5, -6, 6, B.Timber); furn('desk', -17, 0, [1, 0], G + 1); for (const v of [-5, -2.5, 2.5, 5]) P('bench', -8, G, v, { len: 2, face: [-1, 0] });
    k.house(12, 24, 5, 11, { wall: B.LogWall, base: B.Cobble, h: 4, door: 'v-', mat: 'slate', rise: 3, hearth: true, color: '#7a2a20' }); furn('table', 16, 8); furn('counter', 20, 9.4, [0, -1]); P('stall', 14, G, -7, { face: [0, 1], color: '#b5432f' }); P('stall', 20, G, -7, { face: [0, 1], color: '#e0c890' }); campCommon(k, 'a');
  },
  /** Lodestar Field: the League's. Six cities' pavilions pitched as far from each other as the fence allows. */
  l(k) {
    const { G, P, furn } = k; level(k, 46, (u, v, d) => (d < 9 ? B.Mosaic : Math.abs(d - 22) < 1.6 || Math.abs(v) < 2 ? B.Sandstone : 0)); palisade(k, 43, B.BirchLog);
    const COL = ['#3f6aa8', '#b8902a', '#7a3a6a', '#2f7a74', '#a8562a', '#c8c0b0']; for (let i = 0; i < 6; i++) { const a = (i + 0.5) * Math.PI / 3, u = Math.cos(a) * 30, v = Math.sin(a) * 30; for (let q = 0; q < 3; q++) { const b = a + (q - 1) * 0.24, r = q === 1 ? 33 : 29; P('tent', Math.cos(b) * r, G, Math.sin(b) * r, { face: [-Math.cos(b), -Math.sin(b)], color: q === 1 ? COL[i] : '#d8d0bc', open: q === 1 }); } P('firepit', u * 0.78, G, v * 0.78); P('planter', u * 0.68, G, v * 0.68, { face: [-Math.cos(a), -Math.sin(a)] }); }
    P('stall', 13, G, 6, { face: [0, -1], color: '#3f6aa8' }); P('stall', 13, G, -6, { face: [0, 1], color: '#d8d0b8' }); k.house(-20, -11, -4, 4, { wall: B.OchrePlaster, base: B.Limestone, h: 4, door: 'u+', mat: 'red', rise: 3, color: '#2f4a7a' }); furn('f_roundtable', -16, 0); furn('f_bookcase', -18.4, 2, [1, 0]); furn('lamp', -13, 2.6); campCommon(k, 'l');
  },
};
function palisade(k: K, r: number, log: number): void {
  const n = Math.round(r * 6.4); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, u = Math.round(Math.cos(a) * r), v = Math.round(Math.sin(a) * r); if (Math.abs(v) < 4) continue; const h = 4 + ((u + v) & 1); for (let y = -2; y < h; y++) k.put(u, k.G + y, v, log); }
  for (const s of [-1, 1]) for (const v of [-4, 4]) { k.box(s * r - 1, s * r + 1, k.G - 2, k.G + 7, v - 1 + Math.sign(v), v + Math.sign(v), log); k.lamp(s * (r - 3), v * 0.9); }
}
/** The muster table, the war board, the flag and the ring the travellers come down in: the same place in every camp. */
function campCommon(k: K, s: Side): void {
  const { G, P, furn } = k; P('sign', -4, G, -7, { face: [0, 1], text: 'THE WAR BOARD' }); furn('table', -7, 5, [0, -1]); furn('letters', -7, 5, [0, -1], G + 0.9); P('bench', 5, G, 9, { len: 3, face: [0, -1] }); P('bench', 5, G, -9, { len: 3, face: [0, 1] }); P('firepit', 0, G, 11); P('trough', 26, G, 6, { face: [0, -1] });
  P('sign', 38, G, 5.5, { face: [1, 0], text: SIDE[s].camp.toUpperCase() + '\n' + SIDE[s].name.replace(/^t/, 'T') }); for (const v of [-6, 6]) P('barrel', 28, G, v + 6);
}

// ---------------------------------------------------------------- The towns
const TOWN: Record<string, (k: K) => void> = {
  /** Threap: seven tower-houses round a green, each a bit taller than whichever was built before it. */
  threap(k) {
    const { G, put, box, P, furn } = k; level(k, 46, (u, v, d) => (d < 11 ? B.Grass : d < 15 || Math.abs(u) < 2 ? B.Cobble : 0));
    const T: [number, number, number, number, number][] = [[-26, -8, 7, 8, B.MossyCobble], [-24, 8, 8, 10, B.LimeRubble], [-6, 20, 7, 11, B.StoneBrick], [12, 17, 8, 13, B.GraniteWall], [22, -3, 7, 14, B.LimeRubble], [10, -25, 8, 16, B.StoneBrick], [-10, -26, 7, 18, B.MossyCobble]];
    T.forEach(([a, b, w, h, wall], i) => {
      box(a, a + w, G - 2, G + h, b, b + w, wall); box(a + 1, a + w - 1, G, G + h - 1, b + 1, b + w - 1, B.Air); box(a + 1, a + w - 1, G - 1, G - 1, b + 1, b + w - 1, B.Flagstone); for (let y = 4; y < h - 1; y += 4) box(a + 1, a + w - 1, G + y, G + y, b + 1, b + w - 1, B.Planks);
      const m = a + (w >> 1), n = b + (w >> 1), toU = Math.abs(m) > Math.abs(n), s = toU ? -Math.sign(m) : -Math.sign(n), du = toU ? (s > 0 ? a + w : a) : m, dv = toU ? n : s > 0 ? b + w : b; for (let y = 0; y < 2; y++) { put(du, G + y, dv, B.Air); put(du + (toU ? s : 0), G + y, dv + (toU ? 0 : s), B.Air); } k.door(du, dv, toU ? s : 0, toU ? 0 : s, ['#5a3a2a', '#3a5a4a', '#7a2a20', '#3f5a7a', '#6a5a2a', '#4a3a5a', '#2a2a2a'][i], 'studded');
      for (let y = 5; y < h - 1; y += 4) { put(m, G + y, b, B.Window); put(m, G + y, b + w, B.Window); put(a, G + y, n, B.Window); put(a + w, G + y, n, B.Window); } k.roof(a, a + w, b, b + w, G + h + 1, i % 2 === 0, 3.8, i % 3 === 1 ? 'thatch' : 'slate');
      if (toU && s < 0) { furn('table', m, n - 1.6); furn('stool', m + 0.4, n + 1.4); } else { furn('table', m - 1, n); furn('stool', m - 2.2, n + 0.4); } furn('hearth', toU ? (s > 0 ? a + 1 : a + w - 1) : m, toU ? n : s > 0 ? b + 1 : b + w - 1, toU ? [s, 0] : [0, s]); P('glow', m, G + 2, n, { r: 5, color: '#ffb870', lit: true }); P('smoke', m, G + h + 5, n);
    });
    // The market cross: three arms, each pointing the other way since somebody hit it
    P('sign', 5, G, 0, { face: [1, 0], text: 'THE SCORE' }); box(-1, 1, G - 1, G, -1, 1, B.Ashlar); box(0, 0, G + 1, G + 5, 0, 0, B.CarvedStone); put(1, G + 4, 0, B.CarvedStone); put(0, G + 4, -1, B.CarvedStone); P('stall', 7, G, 5, { face: [-0.7, -0.7], color: '#a87a4a' }); P('stall', -7, G, 6, { face: [0.7, -0.7], color: '#6a5a7a' }); P('stall', 6, G, -7, { face: [-0.7, 0.7], color: '#5a7a4a' }); P('well', -7, G, -7); P('bench', 0, G, 9, { len: 3, face: [0, -1] });
    k.house(26, 38, 12, 20, { wall: B.LimeRubble, base: B.Cobble, h: 4, door: 'u-', mat: 'thatch', rise: 3.6, hearth: true, color: '#7a2a20' }); furn('counter', 34, 14, [-1, 0]); furn('table', 30, 17); furn('bench', 30, 18.6, [0, -1]); P('barrelRack', 36, G, 17, { len: 3, face: [-1, 0] }); P('sign', 24.4, G, 20, { face: [-1, 0], text: 'THE FOURTH SIDE\nPies. Beds. No politics' }); for (const [u, v] of [[12, 3], [-12, 2], [3, -13], [-3, 14]] as const) k.lamp(u, v);
  },
  /** Langrigg: one street of long low houses with their backs to the sea, and boats pulled up where the gardens ought to be. */
  langrigg(k) {
    const { G, P, furn } = k; level(k, 46, (u, v) => (Math.abs(v) < 3 ? (k.h(u, v) < 0.3 ? B.Gravel : B.Path) : 0));
    const row = (s: number) => { let u = -40; let i = 0; while (u < 34) { const w = 7 + Math.round(k.h(i, s) * 5), d = 6 + Math.round(k.h(i, s + 7)), v0 = s > 0 ? 6 : -6 - d, v1 = v0 + d; if (Math.hypot(u + w / 2, v0 + d / 2) < 40) { k.house(u, u + w, v0, v1, { wall: [B.Whitestone, B.LimeRubble, B.RosePlaster, B.MossyCobble, B.BluePlaster][(i + (s > 0 ? 0 : 2)) % 5], base: B.Cobble, h: 3 + (k.h(i, 5) > 0.7 ? 1 : 0), door: s > 0 ? 'v-' : 'v+', mat: 'thatch', rise: 3 + k.h(i, 9), hearth: true, color: ['#3f5a7a', '#7a2a20', '#3a5a3a', '#7a5a2a', '#4a3a5a'][(i * 2 + (s > 0 ? 1 : 0)) % 5] }); furn(i % 2 ? 'bed' : 'table', u + 2.4, (v0 + v1) / 2 + s * 0.8, [1, 0]); furn('crocks', u + w - 3, v1 - 1.2); if (i % 2 === 0) P('bench', u + w - 1.6, G, s * 4.6, { len: 2, face: [0, -s] }); if (i % 3 === 1) P('boat', u + 4, G, s * (9 + d + 3), { ry: 0.4 + i }); if (i % 3 === 2) P('netRack', u + 4, G, s * (9 + d + 2), { len: 4 }); } u += w + 2 + Math.round(k.h(i, s + 3) * 2); i++; } };
    row(1); row(-1); P('pump', 0, G, 0); for (const u of [-30, -14, 12, 28]) k.lamp(u, u % 4 ? 3.4 : -3.4); P('fishBox', 9, G, 3.6); P('lobsterPots', -21, G, -3.8); P('stall', -8, G, 3.4, { face: [0, -1], color: '#3f6a8a' }); P('sign', 41, G, 4, { face: [1, 0], text: 'LANGRIGG\nWe\'ve nothing left. Look elsewhere' });
  },
  /** Kinmouth: the first castle anybody built here. It was knocked down in a week, and people have been living in it for four hundred years. */
  kinmouth(k) {
    const { G, put, box, P, furn } = k; level(k, 46, (u, v, d) => (d < 34 ? (d < 12 ? B.Cobble : Math.abs(v) < 2 ? B.Cobble : k.h(u, v) < 0.2 ? B.Gravel : B.Grass) : 0));
    // The old curtain, in pieces, with houses let into it like swallows' nests
    for (let i = 0; i < 250; i++) { const a = (i / 250) * Math.PI * 2, u = Math.round(Math.cos(a) * 33), v = Math.round(Math.sin(a) * 33); if (Math.abs(v) < 4) continue; const H = Math.round(4 + 7 * Math.max(0, Math.sin(a * 3.3 + 1)) * (0.6 + k.h(i >> 2, 4) * 0.6)); for (let y = -2; y < H; y++) for (const f of [1, 0.96]) put(Math.round(u * f), G + y, Math.round(v * f), rubble(k, u, y, v, B.StoneBrick, B.MossyStone)); }
    for (let i = 0; i < 9; i++) { const a = 0.35 + i * 0.63 + (i > 4 ? 0.28 : 0), u = Math.round(Math.cos(a) * 25), v = Math.round(Math.sin(a) * 25), toU = Math.abs(u) > Math.abs(v), w = 4 + (i % 3 === 0 ? 1 : 0); k.house(u - w + (toU ? 0 : -1), u + w - (toU ? 1 : 0), v - 3 - (toU ? 1 : 0), v + 3 + (toU ? 1 : 0), { wall: [B.OchrePlaster, B.StoneBrick, B.Whitestone, B.LimeRubble][i % 4], base: B.StoneBrick, h: 4, door: toU ? (u > 0 ? 'u-' : 'u+') : v > 0 ? 'v-' : 'v+', mat: i % 3 === 1 ? 'thatch' : 'slate', rise: 3, hearth: true, color: ['#3f5a7a', '#7a2a20', '#3a5a3a'][i % 3] }); furn(['table', 'bed', 'f_spinning'][i % 3], u + (toU ? 0 : 2), v + (toU ? 2 : 0), [0, -1]); }
    // The stump of the great tower, with a garden on top and an alehouse at the bottom
    for (let u = -7; u <= 7; u++) for (let v = -7; v <= 7; v++) { const d = Math.hypot(u, v); if (d > 7.4) continue; const wall = d > 5.6, H = 7 + Math.round(k.h(u >> 1, v >> 1) * 3); for (let y = -1; y < (wall ? H : 6); y++) put(u - 0, G + y, v, y < 0 ? B.Flagstone : wall ? (y === 2 && (u === 0 || v === 0) ? B.Window : rubble(k, u, y, v, B.StoneBrick, B.MossyStone)) : y === 5 ? B.Grass : B.Air); } box(5, 8, G, G + 2, -1, 1, B.Air); furn('counter', -3, 0, [1, 0]); furn('hearth', 0, -5, [0, 1]); furn('table', 1, 3); furn('stool', 2.4, 3.2); P('glow', 0, G + 2.4, 0, { r: 7, color: '#ffb870', lit: true }); P('sign', 9.4, G, -3, { face: [1, 0], text: 'THE STUMP\nEst. the week after' });
    P('beehive', 2, G + 6, 2); for (const [u, v] of [[-3, 2], [3, -2], [-1, -4]] as const) P('planter', u, G + 6, v); for (const [u, v] of [[11, 5], [-11, -4], [2, 13], [-4, -13], [28, 5]] as const) k.lamp(u, v); P('well', -11, G, 6); P('stall', 13, G, -7, { face: [-1, 0], color: '#7a5a8a' });
  },
};

export type WarSite = { id: string; name: string; x: number; z: number; y: number; r: number };
/** Everything here that wants a site of its own. */
export const WAR_SITES: WarSite[] = [
  ...Object.values(HOLD).map((h) => ({ id: 'war-' + h.id, name: h.name, x: h.x, z: h.z, y: h.y, r: h.kind === 'keep' ? 40 : 28 })),
  ...TOWNS.map((t) => ({ id: 'war-' + t.id, name: t.name, x: t.x, z: t.z, y: t.y, r: 48 })),
  ...(['c', 'a', 'l'] as Side[]).map((s) => ({ id: 'war-camp' + s, name: SIDE[s].camp, x: CAMPS[s].x, z: CAMPS[s].z, y: CAMPS[s].y, r: 48 })),
];
/** Which way a camp's or a town's street runs: a camp's gate looks at the middle of the moor. */
export const FACING: Record<string, [number, number]> = { campc: [-1, 0], campa: [1, 0], campl: [0, -1], threap: [-1, 0], langrigg: [1, 0], kinmouth: [1, 0] };

export function buildWarSite(id: string, ground: Ground, set: Put, prop: (p: PropDesc) => void): void {
  const s = WAR_SITES.find((q) => q.id === id)!, k0 = id.slice(4), hold = HOLD[k0], dir = hold?.gate ?? FACING[k0] ?? [0, 1];
  const k = kit(s.x, s.z, s.y, dir, Math.abs(s.x * 7 + s.z * 3) % 997, ground, set, prop);
  if (hold?.kind === 'keep') { KEEPS[k0](k); siegeYard(k, GATE[k0].u); }
  else if (hold) POSTS[k0](k);
  else if (k0.startsWith('camp')) CAMP[k0[4] as Side](k);
  else TOWN[k0](k);
}
