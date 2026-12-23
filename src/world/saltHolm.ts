import { B } from './blocks';
import { hash2 } from './noise';

// SALT HOLM (docs/CONTINENT3.md), a low white island half a morning south of the Bell Rocks. The sea's let in through a gate in the
// dyke, and moved from pan to pan with wooden rakes and little windmills, and every pan's saltier than the last: green, then rose
// pink, then white. The grandmothers own it. There are seven places on the Bench, and one of them's taken by a man who's been dead
// for four hundred years.
//
//   the Dyke        all the way round, with a path on top
//   the pans        forty-two of them. Number nine's got a frog in it
//   the Bench       a long bench under a thatch, in the middle of the village, where everything's decided
//   the Boiling     the last of the brine goes into iron pans over fires, and comes out as the good salt
//   the Store       sacks to the rafters

export const SALT_HOLM = { x: 3620, z: 9520, y: 18 };
const X = SALT_HOLM.x, Z = SALT_HOLM.z, T = SALT_HOLM.y;
export const sh = (u: number, v: number) => ({ x: X + u, z: Z + v, y: T });
export const BENCH = { u: 0, v: -6 };
export const BOILING = { u0: -12, u1: 12, v0: -74, v1: -60 };
export const STORE = { u0: -19, u1: -7, v0: 46, v1: 60 };
/** The black houses, either side of the green: `e` true, on the east side (the door's on the green). */
export const COTES = [{ v: -50, e: false }, { v: -50, e: true }, { v: -32, e: false }, { v: -32, e: true }, { v: 10, e: false }, { v: 10, e: true }, { v: 28, e: false }, { v: 28, e: true }, { v: 46, e: true }];
export const inCote = (i: number, inn: number, side = 0) => { const c = COTES[i]; return c.e ? sh(8.5 + inn, c.v + 6.5 + side) : sh(-7.5 - inn, c.v + 6.5 + side); };
/** The pans, counted along the rows. Nine is the one that's gone sweet. */
export const PANS = (() => { const out: { n: number; u: number; v: number }[] = []; for (const u of [-74, -57, -40, 25, 42, 59]) for (let v = -56; v <= 48; v += 13) if (Math.max(...[0, 15].flatMap((a) => [0, 11].map((b) => Math.hypot(u + a, v + b)))) < 81) out.push({ n: out.length + 1, u, v }); return out; })();
export const PAN_NINE = PANS[8];

type PropIn = { t: string; x: number; y: number; z: number; ry?: number; r?: number; h?: number; len?: number; span?: number; rise?: number; mat?: string; plain?: boolean; open?: boolean; color?: string; lit?: boolean; item?: string; tint?: number; swing?: boolean; doorKind?: string; text?: string };

export function buildSaltHolm(ground: (x: number, z: number) => number, set: (x: number, y: number, z: number, b: number) => void, prop: (p: PropIn) => void): void {
  const E = Math.PI / 2, W = -Math.PI / 2, S = 0, N = Math.PI;
  const at = (u: number, y: number, v: number, b: number) => set(X + u, y, Z + v, b);
  const box = (u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, b: number) => { for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) for (let y = y0; y <= y1; y++) at(u, y, v, b); };
  const put = (p: Omit<PropIn, 'x' | 'z'> & { u: number; v: number }) => { const { u, v, ...q } = p; prop({ ...q, x: X + u, z: Z + v } as PropIn); };
  const door = (u: number, y: number, v: number, nx: number, nz: number, color: string, kind = 'painted') => put({ t: 'furn', item: 'doorOpen', swing: true, doorKind: kind, color, u: u + 0.5 - nz * 0.42 - nx * 0.5, y, v: v + 0.5 + nx * 0.42 - nz * 0.5, ry: Math.atan2(nx, nz) });
  const furn = (item: string, u: number, y: number, v: number, ry = 0) => put({ t: 'furn', item, u, y, v, ry });
  const lamp = (u: number, y: number, v: number, r = 8) => { put({ t: 'lantern', u, y, v }); put({ t: 'glow', u, y: y + 0.6, v, r, color: '#ffcf8a', lit: true }); };
  const heap = (cu: number, cv: number, r: number, y = T) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const h = Math.round((r + 0.4 - Math.hypot(a, b)) * 1.05 + (hash2(cu + a, cv + b, 8101) - 0.5) * 0.6); if (h > 0) box(cu + a, cu + a, y, y + h - 1, cv + b, cv + b, B.Salt); } };

  const byPan = (u: number, v: number) => PANS.some((p) => u >= p.u - 1 && u <= p.u + 16 && v >= p.v - 1 && v <= p.v + 12);

  // ---- The ground, the Dyke and the landing
  for (let v = -112; v <= 112; v++) for (let u = -112; u <= 112; u++) {
    const g = ground(X + u, Z + v), d = Math.hypot(u, v), cut = v > 70 && Math.abs(u) <= 3, up = d > 82 && d < 92 && !cut ? (d > 84 && d < 90 ? 3 : d < 83 || d > 91 ? 1 : 2) : 0;
    if (d > 92) { if (g > 16 && !(v > 80 && Math.abs(u) < 26)) at(u, g - 1, v, d < 94 || hash2(u >> 3, v >> 3, 8102) > 0.93 ? B.Gravel : B.Sand); continue; }
    const road = Math.abs(u) <= 2, green = Math.abs(u) < 7 && v > -58 && v < 64, path = d > 86.4 && d < 88.6;
    const top = up === 3 ? (path ? B.Gravel : B.Grass) : up ? (d > 88 ? B.Cobble : B.Grass) : road ? (hash2(u, v, 8103) > 0.7 ? B.Gravel : B.Planks) : green ? B.Grass : byPan(u, v) ? B.SaltCrust : B.Grass;
    for (let y = Math.min(g, T) - 2; y < T + up; y++) at(u, y, v, y === T + up - 1 ? top : B.Dirt); for (let y = T + up; y < g; y++) at(u, y, v, B.Air);
  }
  for (let v = 86; v <= 100; v++) for (let u = -20; u <= 20; u++) { const edge = v === 100 || Math.abs(u) === 20; if (v < 93 && Math.abs(u) > 3) continue; for (let y = 4; y < T; y++) at(u, y, v, y === T - 1 ? (edge ? B.Ashlar : v % 3 ? B.Planks : B.DarkPlanks) : edge || y < 15 ? B.StoneBrick : B.Dirt); for (let y = T; y < ground(X + u, Z + v); y++) at(u, y, v, B.Air); }
  for (const u of [-4, 4]) box(u, u, T, T + 4, 84, 90, B.DarkPlanks); box(-4, 4, T + 5, T + 5, 84, 90, B.DarkPlanks); put({ t: 'sign', u: 6.4, y: T, v: 94.4, ry: S, text: 'SALT HOLM\nMind the pans' });

  // ---- The pans: banks of trodden clay with boards down the sides. The colour goes the way the sea does
  for (const p of PANS) {
    const nine = p === PAN_NINE, stage = nine ? 0 : (p.n * 7 + (p.u > 0 ? 1 : 0)) % 5; for (let b = 0; b <= 11; b++) for (let a = 0; a <= 15; a++) {
      const edge = a === 0 || a === 15 || b === 0 || b === 11, rim = a === 1 || a === 14 || b === 1 || b === 10, n = hash2((p.u + a) >> 1, (p.v + b) >> 1, 8106);
      at(p.u + a, T - 1, p.v + b, edge ? B.DarkPlanks : B.Air); if (edge) continue; at(p.u + a, T - 3, p.v + b, B.Clay);
      at(p.u + a, T - 2, p.v + b, nine ? B.Water : stage < 1 ? B.Water : stage === 1 || stage === 2 ? (rim || n > 0.88 ? B.SaltCrust : B.RoseBrine) : stage === 3 ? (n > 0.55 ? B.RoseBrine : B.SaltCrust) : B.SaltCrust);
    }
    if (!nine && stage > 2) { const k = 1 + (p.n % 2); for (let i = 0; i <= k; i++) heap(p.u + 4 + i * 4, p.v + 5, 2, T - 1); } if (p.n % 4 === 1) put({ t: 'sign', u: p.u + 7.5, y: T, v: p.v - 0.6, ry: S, text: `No. ${p.n}` });
  }
  // ---- Four mills, to push the sea uphill
  for (const [mu, mv, f] of [[-20, -72, S], [29, -66, S], [-54, 66, N], [50, 66, N]] as const) {
    for (let k = -2; k < 11; k++) { const r = 3.3 - k * 0.12; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const d = Math.max(Math.abs(a), Math.abs(b), (Math.abs(a) + Math.abs(b)) * 0.72); if (d > r) continue; const wall = d > r - 1.05, z = f === S ? 1 : -1; at(mu + a, T + k, mv + b, k < 0 ? B.StoneBrick : wall ? (a === 0 && b * z > 0 && k < 2 ? B.Air : k < 2 ? B.Cobble : k % 5 === 4 && (a === 0 || b === 0) ? B.Window : B.DarkPlanks) : k === 10 ? B.Floorboards : B.Air); } }
    const z = f === S ? 1 : -1; put({ t: 'cone', u: mu + 0.5, y: T + 11, v: mv + 0.5, r: 3.4, h: 3.6, mat: 'thatch' }); put({ t: 'sails', u: mu + 0.5, y: T + 10.4, v: mv + 0.5 + z * 3.4, ry: f }); furn('barrel', mu + 1.6, T, mv + 0.6); put({ t: 'glow', u: mu + 0.5, y: T + 2.4, v: mv + 0.5, r: 5, color: '#ffcf8a', lit: true });
  }

  // ---- The black houses: tarred boards, and a thatch that comes down nearly to your shoulder
  COTES.forEach((c, i) => {
    const u0 = c.e ? 8 : -18, u1 = u0 + 10, v0 = c.v, v1 = v0 + 13, du = c.e ? u0 : u1, back = c.e ? u1 : u0, dir = c.e ? -1 : 1, vm = v0 + 6;
    for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) { const wall = u === u0 || u === u1 || v === v0 || v === v1, gable = v === v0 || v === v1, um = (u0 + u1) / 2; at(u, T - 1, v, wall ? B.Cobble : i % 2 ? B.Floorboards : B.BrickPave); for (let k = 0; k < 10; k++) { const inn = gable && k >= 4 && Math.abs(u - um) < 5.6 - (k - 3) * 0.86; at(u, T + k, v, wall && k < 4 ? (k === 0 ? B.Cobble : B.DarkPlanks) : inn ? (k === 6 && u === um ? B.Window : B.DarkPlanks) : !wall && k === 4 ? B.Floorboards : B.Air); } }
    for (let k = 0; k < 2; k++) at(du, T + k, vm, B.Air); at(du, T - 1, vm, B.Ashlar); door(du, T, vm, dir, 0, ['#e8e4da', '#3a6a7a', '#c86a7a', '#e0b04a'][i % 4], 'dutch'); for (const dv of [-3, 3]) at(du, T + 1, vm + dv, B.Window); at(back, T + 1, vm + 3, B.Window);
    put({ t: 'roof', u: u0 + 5.5, y: T + 4, v: v0 + 7, len: 15.6, span: 13.4, rise: 6.4, ry: E, mat: 'thatch' }); for (let k = 0; k < 12; k++) at(back, T + k, vm - 1, B.RedBrick); put({ t: 'smoke', u: back + 0.5, y: T + 12.2, v: vm - 0.5 });
    const f = dir > 0 ? E : W, x = (n: number) => back + 0.5 + dir * n; furn('hearth', x(1), T, vm - 0.5, f); put({ t: 'glow', u: x(2), y: T + 1.4, v: vm - 0.5, r: 6, color: '#ffb070', lit: true }); furn('bed', x(1.5), T, v0 + 2, f); furn('f_cupboard', x(5), T, v0 + 1.4, S); furn('table', x(5), T, v1 - 2.6, S); furn('stool', x(5), T, v1 - 1.2); furn(i % 2 ? 'f_spinning' : 'f_cradle', x(6.4), T, vm + 2.4, f); furn('barrel', x(1.3), T, v1 - 1.2);
    if (i % 2) put({ t: 'bench', u: du + 0.5 + dir * 1.3, y: T, v: vm + 3.4, ry: f }); else put({ t: 'planter', u: du + 0.5 + dir * 1.2, y: T, v: vm + 3.4, ry: f });
  });

  // ---- The Bench: seven places under a thatch, looking down the green
  {
    const { u, v } = BENCH; for (let b = -4; b <= 3; b++) for (let a = -9; a <= 9; a++) at(u + a, T - 1, v + b, Math.abs(a) === 9 || b === -4 || b === 3 ? B.Cobble : B.Planks); for (const a of [-9, -3, 3, 9]) { box(u + a, u + a, T, T + 4, v - 4, v - 4, B.OakLog); if (Math.abs(a) === 9) box(u + a, u + a, T, T + 3, v + 3, v + 3, B.OakLog); } for (let a = -9; a <= 9; a++) if (Math.abs(a) % 6 !== 3) box(u + a, u + a, T, T + 3, v - 4, v - 4, B.DarkPlanks);
    put({ t: 'roof', u: u + 0.5, y: T + 4.4, v: v, len: 21, span: 11, rise: 3.6, ry: 0, mat: 'thatch', open: true }); for (const a of [-6.5, -2.2, 2.2, 6.5]) put({ t: 'bench', u: u + 0.5 + a, y: T, v: v - 2, ry: S }); furn('f_roundtable', u + 6.8, T, v + 1); for (const a of [-7.5, 8.5]) lamp(u + a, T, v + 4.6);
  }
  // ---- The Boiling: iron pans over fires, under a roof with no walls, and steam
  {
    const H = BOILING; for (let v = H.v0; v <= H.v1; v++) for (let u = H.u0; u <= H.u1; u++) { at(u, T - 1, v, B.BrickPave); if ((u === H.u0 || u === H.u1 || u === 0) && (v === H.v0 || v === H.v1 || v === -67)) box(u, u, T, T + 5, v, v, B.OakLog); } put({ t: 'roof', u: 0.5, y: T + 6, v: -66.5, len: 28, span: 18, rise: 6, ry: 0, mat: 'thatch', open: true });
    for (const u of [-9, -3, 4, 10]) for (const v of [-71, -64]) { box(u - 1, u + 1, T, T, v - 1, v + 1, B.RedBrick); box(u - 1, u + 1, T + 1, T + 1, v - 1, v + 1, B.SaltCrust); at(u, T, v + 1, B.SootStone); put({ t: 'flame', u: u + 0.5, y: T + 0.35, v: v + 2.1, r: 0.8 }); put({ t: 'glow', u: u + 0.5, y: T + 1, v: v + 2.6, r: 6, color: '#ff9a50', lit: true }); put({ t: 'smoke', u: u + 0.5, y: T + 2.4, v: v + 0.5 }); } heap(17, -66, 3); heap(20, -61, 2); furn('barrel', 0.5, T, -62.6); put({ t: 'woodpile', u: -17, y: T, v: -56, ry: 0 });
  }
  // ---- The Store
  {
    const H = STORE; for (let v = H.v0; v <= H.v1; v++) for (let u = H.u0; u <= H.u1; u++) { const wall = u === H.u0 || u === H.u1 || v === H.v0 || v === H.v1, um = (H.u0 + H.u1) / 2, gable = v === H.v0 || v === H.v1; at(u, T - 1, v, wall ? B.Cobble : B.Planks); for (let k = 0; k < 11; k++) at(u, T + k, v, wall && k < 5 ? (k === 0 ? B.Cobble : B.DarkPlanks) : gable && Math.abs(u - um) < 6.6 - (k - 4) * 0.9 ? B.DarkPlanks : B.Air); }
    for (let v = 52; v <= 54; v++) for (let k = 0; k < 3; k++) at(H.u1, T + k, v, B.Air); put({ t: 'roof', u: -12.5, y: T + 5, v: 53.5, len: 17, span: 15.6, rise: 7, ry: E, mat: 'thatch' }); for (let v = 47; v <= 59; v++) for (let u = -18; u <= -12; u++) { const h = Math.floor(3.6 - (u + 18) * 0.45 - hash2(u >> 1, v >> 1, 8107) * 1.4); if (h > 0 && !(v > 51 && v < 55 && u > -15)) box(u, u, T, T + h - 1, v, v, B.SaltSacks); } furn('desk', -8.8, T, 48, S); put({ t: 'glow', u: -11, y: T + 3, v: 53, r: 8, color: '#ffcf8a', lit: true }); lamp(-5.4, T, 56);
  }
  heap(24, 90 - 14, 3); heap(-24, 74, 3); heap(-29, 71, 2); for (const [u, v] of [[-3.6, -40], [4.6, -20], [-3.6, 24], [4.6, 42], [-3.6, 70], [4.6, 80], [-12, 95], [14, 95]]) lamp(u, T, v); put({ t: 'well', u: 0.5, y: T, v: 20.5 }); put({ t: 'washLine', u: 0.5, y: T, v: -44, ry: 0.1, len: 7 }); put({ t: 'crane', u: -15.5, y: T, v: 97, ry: S }); furn('crate', 16, T, 96, 0.3); furn('barrel', 17.4, T, 96.6); put({ t: 'cart', u: -5, y: T, v: 62, ry: 1.2 }); put({ t: 'boat', u: 16, y: 15.9, v: 102.6, ry: 0.1 });
}
