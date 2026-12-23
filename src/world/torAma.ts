import { B } from './blocks';
import { hash2 } from './noise';
import { HOLE, STUMP, TOR_AMA } from './torAmaLand';

// TOR AMA, the pearl divers' island (docs/CONTINENT3.md; the reef's in torAmaLand.ts). Nine years ago somebody painted a line down the
// middle of the quay. East of it is Morning, and everything's pink. West of it is Evening, and everything's blue. The pearl they fell
// out over is on a raft in the middle of the lagoon, where they can both see it.
//
//   the quay        the line goes right down it, and there's a man on each side of it
//   the Raft        a cage, a pearl as big as your fist, a guard from each side, and a pack of cards
//   the two chapels each with half of the story hung up in it: a rope
//   the Hole        the volcano's throat, thirty feet across. Nobody's been to the bottom but one
//   the Stump       where she lives

const X = TOR_AMA.x, Z = TOR_AMA.z, T = TOR_AMA.y, D = 17;
export const ta = (u: number, v: number, y = T) => ({ x: X + u, z: Z + v, y });
export const RAFT = { u: 0, v: 12, y: D };
/** The houses, by the angle round from the south (east side positive), and the two chapels. */
export const HOMES = [28, 46, 64, 100, 118, 136, 154].flatMap((deg) => [1, -1].map((s) => { const a = deg * Math.PI / 180; return { u: Math.round(Math.sin(a) * 75 * s), v: Math.round(Math.cos(a) * 75), s, deg }; }));
export const CHAPELS = [1, -1].map((s) => ({ u: 75 * s, v: 10, s }));
const line = (u: number) => Math.abs(u) < 0.5;

type PropIn = { t: string; x: number; y: number; z: number; ry?: number; r?: number; h?: number; len?: number; span?: number; rise?: number; mat?: string; color?: string; lit?: boolean; item?: string; tint?: number; swing?: boolean; doorKind?: string; text?: string };

export function buildTorAma(ground: (x: number, z: number) => number, set: (x: number, y: number, z: number, b: number) => void, prop: (p: PropIn) => void): void {
  const E = Math.PI / 2, W = -Math.PI / 2, S = 0, N = Math.PI;
  const at = (u: number, y: number, v: number, b: number) => set(X + u, y, Z + v, b), gy = (u: number, v: number) => ground(X + u, Z + v);
  const box = (u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, b: number) => { for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) for (let y = y0; y <= y1; y++) at(u, y, v, b); };
  const put = (p: Omit<PropIn, 'x' | 'z'> & { u: number; v: number }) => { const { u, v, ...q } = p; prop({ ...q, x: X + u, z: Z + v } as PropIn); };
  const door = (u: number, y: number, v: number, nx: number, nz: number, color: string, kind = 'painted') => put({ t: 'furn', item: 'doorOpen', swing: true, doorKind: kind, color, u: u + 0.5 - nz * 0.42 - nx * 0.5, y, v: v + 0.5 + nx * 0.42 - nz * 0.5, ry: Math.atan2(nx, nz) });
  const furn = (item: string, u: number, y: number, v: number, ry = 0) => put({ t: 'furn', item, u, y, v, ry });
  const lamp = (u: number, y: number, v: number, r = 8) => { put({ t: 'lantern', u, y, v }); put({ t: 'glow', u, y: y + 0.6, v, r, color: '#ffcf8a', lit: true }); };

  // ---- The reef: sand, coral rock, and the coral itself standing up in the lagoon
  for (let v = -100; v <= 60; v++) for (let u = -100; u <= 100; u++) { const d = Math.hypot(u, v), g = gy(u, v); if (d > 100) continue; if (g === T) at(u, T - 1, v, d > 62 && d < 68 ? (hash2(u, v, 8401) > 0.3 ? B.CoralRock : B.Sand) : hash2(u >> 2, v >> 2, 8402) > 0.62 && d > 79 ? B.Grass : B.Sand); }
  for (let v = -58; v <= 58; v += 3) for (let u = -58; u <= 58; u += 3) {
    const d = Math.hypot(u, v), a = u + Math.floor(hash2(u, v, 8403) * 3), b = v + Math.floor(hash2(u, v, 8404) * 3), g = gy(a, b); if (d > 58 || g > 14 || Math.hypot(a - HOLE.u, b - HOLE.v) < HOLE.r + 3 || (Math.abs(a) < 6 && b > 0)) continue; const pick = hash2(u, v, 8405); if (pick > 0.62) continue;
    const kind = [B.CoralRed, B.CoralGold, B.CoralRock][Math.floor(hash2(u >> 3, v >> 3, 8406) * 3)], h = Math.min(14 - g, 1 + Math.floor(pick * 6)); for (let k = 0; k < h; k++) { at(a, g + k, b, kind); if (k === h - 1 && h > 1) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (hash2(a + i, b + j, 8407) > 0.45) at(a + i, g + k, b + j, kind); }
  }
  // ---- The Hole: black sides, a ledge of shells half way, and the bottom
  for (let v = -HOLE.r - 2; v <= HOLE.r + 2; v++) for (let u = -HOLE.r - 2; u <= HOLE.r + 2; u++) { const a = u + HOLE.u, b = v + HOLE.v, d = Math.hypot(u, v) + (hash2(a >> 1, b >> 1, 8408) - 0.5) * 1.6; if (d > HOLE.r + 1) continue; const g = gy(a, b); for (let y = HOLE.bottom - 1; y < g; y++) { const R = y > 1 ? HOLE.r : y > -3 ? HOLE.r - 3 : HOLE.r - 1; at(a, y, b, d > R || y < HOLE.bottom ? (y === 1 && d > R ? B.MotherOfPearl : hash2(a + y, b - y, 8409) > 0.8 ? B.CoralRock : B.Basalt) : B.Water); } if (d < 4) at(a, HOLE.bottom - 1, b, B.MotherOfPearl); }
  // ---- The Stump, and the steps up it
  for (let v = -13; v <= 13; v++) for (let u = -13; u <= 13; u++) { const a = u + STUMP.u, b = v + STUMP.v, g = gy(a, b); if (Math.hypot(u, v) > 12 || g < 10) continue; for (let y = 8; y < g; y++) at(a, y, b, hash2(a >> 1, (b >> 1) + y, 8410) > 0.7 ? B.ColumnBasalt : B.Basalt); }

  // ---- The quay, and the line
  for (let v = 60; v <= 97; v++) for (let u = -18; u <= 18; u++) { const edge = v === 97 || Math.abs(u) === 18; at(u, T - 1, v, line(u) ? B.Lime : edge ? B.Ashlar : u > 0 ? (hash2(u, v, 8411) > 0.5 ? B.CoralRock : B.Sandstone) : hash2(u, v, 8411) > 0.5 ? B.Limestone : B.CoralRock); if (edge) for (let y = 6; y < T - 1; y++) at(u, y, v, B.StoneBrick); for (let y = T; y < gy(u, v); y++) at(u, y, v, B.Air); }
  for (const s of [1, -1]) { put({ t: 'sign', u: s * 4 + 0.5, y: T, v: 91, ry: S, text: s > 0 ? 'MORNING\nThe real Tor Ama' : 'EVENING\nThe real Tor Ama' }); for (const v of [72, 84]) lamp(s * 6 + 0.5, T, v + 0.5); put({ t: 'netRack', u: s * 12 + 0.5, y: T, v: 86, ry: 0, len: 4 }); furn('barrel', s * 15 + 0.5, T, 93); furn('crate', s * 13.6 + 0.5, T, 93.4, 0.3); put({ t: 'boat', u: s * 25, y: 15.9, v: 99, ry: s * 0.4 }); put({ t: 'bench', u: s * 9 + 0.5, y: T, v: 66, ry: N }); }
  // ---- The long planks out to the Raft, the Raft, and on to the Stump
  for (let v = 16; v <= 60; v++) for (let u = -1; u <= 1; u++) { at(u, D - 1, v, line(u) ? B.Lime : u > 0 ? B.Planks : B.DarkPlanks); if (v % 6 === 0 && u) box(u, u, gy(u, v), D - 2, v, v, B.OakLog); }
  for (let v = 5; v <= 19; v++) for (let u = -7; u <= 7; u++) at(u, D - 1, v, line(u) ? B.Lime : Math.abs(u) === 7 || v === 5 || v === 19 ? B.OakLog : u > 0 ? B.Planks : B.DarkPlanks);
  for (let i = 0; i <= 44; i++) { const t = i / 44, u = Math.round(-7 + (STUMP.u + 9 + 7) * t), v = Math.round(8 + (STUMP.v + 6 - 8) * t); for (let j = 0; j <= 1; j++) for (let k = 0; k <= 1; k++) { if (gy(u + k, v + j) < D) at(u + k, D - 1, v + j, B.DarkPlanks); } }
  { let y = D; for (let i = 0; i <= 33; i++) { const a = 0.95 + i * 0.115, r = 10.4 - i * 0.18; for (const q of [r - 1, r, r + 1]) { const u = Math.round(STUMP.u + Math.sin(a) * q), v = Math.round(STUMP.v + Math.cos(a) * q); for (let k = y - 4; k < y; k++) at(u, k, v, B.Basalt); for (let k = y; k < STUMP.y + 3; k++) at(u, k, v, B.Air); } if (i % 3 === 2 && y < STUMP.y) y++; } }
  { const c = STUMP; for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) if (Math.hypot(a, b) < 5.6) at(c.u + a, c.y - 1, c.v + b, B.Basalt); for (let b = -4; b <= 0; b++) for (let a = -4; a <= 1; a++) { const wall = a === -4 || a === 1 || b === -4 || b === 0; at(c.u + a, c.y - 1, c.v + b, wall ? B.Basalt : B.Planks); for (let k = 0; k < 4; k++) at(c.u + a, c.y + k, c.v + b, k === 3 ? B.Planks : wall ? (k === 1 && a === -4 && b === -2 ? B.Window : (a + b) % 2 ? B.DarkPlanks : B.Planks) : B.Air); } for (let k = 0; k < 2; k++) at(c.u - 1, c.y + k, c.v, B.Air); door(c.u - 1, c.y, c.v, 0, 1, '#e8e2d0', 'rough'); furn('bed', c.u - 2, c.y, c.v - 2, E); furn('barrel', c.u + 0.4, c.y, c.v - 2.4); put({ t: 'glow', u: c.u - 1, y: c.y + 2, v: c.v - 1.5, r: 6, color: '#ffcf8a', lit: true }); put({ t: 'bench', u: c.u + 2.6, y: c.y, v: c.v + 1.6, ry: S }); put({ t: 'washLine', u: c.u - 1, y: c.y, v: c.v + 4, ry: 0, len: 4 }); }
  // the Raft's things: a table, two stools, and an awning that's half one colour and half the other
  furn('f_roundtable', 0.5, D, 9.4); furn('stool', 2.2, D, 9.4); furn('stool', -1.2, D, 9.4); furn('barrel', 5.4, D, 7.4); furn('barrel', -4.4, D, 7.4); for (const u of [-6, 6]) lamp(u + 0.5, D, 17.4); box(-1, 1, D, D, 13, 14, B.CoralRock);

  // ---- The houses: little cubes with domes on, pink on one side and blue on the other
  const paint = (s: number, k: number) => (s > 0 ? [B.RosePlaster, B.PeachPlaster, B.OchrePlaster, B.FlamingoPlaster] : [B.BluePlaster, B.Lime, B.MintPlaster, B.LilacPlaster])[k % 4];
  HOMES.forEach((h, i) => {
    const ax = Math.abs(h.u) > Math.abs(h.v), nx = ax ? -Math.sign(h.u) : 0, nz = ax ? 0 : -Math.sign(h.v), c = paint(h.s, i >> 1), two = (i >> 1) % 3 === 1, H = two ? 8 : 4, W0 = 4;
    for (let b = -W0; b <= W0; b++) for (let a = -W0; a <= W0; a++) { const wall = Math.abs(a) === W0 || Math.abs(b) === W0, u = h.u + a, v = h.v + b, g = gy(u, v); for (let y = Math.min(g, T) - 3; y < T; y++) at(u, y, v, y === T - 1 && !wall ? (i % 2 ? B.Floorboards : B.TerraCream) : B.CoralRock); for (let k = 0; k <= H; k++) at(u, T + k, v, wall ? (k === 0 ? B.CoralRock : k === H ? B.Lime : c) : k === 3 && two ? (a > 1 && b > 0 ? B.Air : B.Floorboards) : k === H - 1 ? B.Floorboards : k === H ? B.Lime : B.Air); if (wall && (a + b) % 2 === 0) at(u, T + H + 1, v, B.Lime); }
    for (let k = 0; k < 2; k++) at(h.u + nx * W0, T + k, h.v + nz * W0, B.Air); door(h.u + nx * W0, T, h.v + nz * W0, nx, nz, h.s > 0 ? '#c8503a' : '#2f5a9a'); for (const s of [-2, 2]) for (const f of two ? [1, 5] : [1]) { at(h.u + nx * W0 + (nx ? 0 : s), T + f, h.v + nz * W0 + (nx ? s : 0), B.Window); at(h.u - nx * W0 + (nx ? 0 : s), T + f, h.v - nz * W0 + (nx ? s : 0), B.Window); }
    if (i % 4 < 2) for (let k = 0; k <= 3; k++) for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const d = Math.hypot(a, b, k * 1.05); if (d < 3.5) at(h.u + a, T + H + 1 + k, h.v + b, h.s > 0 ? B.TerraOrange : B.BluePlaster); }
    const f = Math.atan2(nx, nz), px = nz, pz = -nx; furn('bed', h.u + 0.5 - nx * 2 + px * 1.8, T, h.v + 0.5 - nz * 2 + pz * 1.8, f); furn('table', h.u + 0.5 - px * 1.6, T, h.v + 0.5 - pz * 1.6, f); furn('stool', h.u + 0.5 - px * 1.6 + nx * 1.2, T, h.v + 0.5 - pz * 1.6 + nz * 1.2); put({ t: 'glow', u: h.u + 0.5, y: T + 2, v: h.v + 0.5, r: 6, color: '#ffcf8a', lit: true });
    const ou = h.u + nx * 7, ov = h.v + nz * 7; if (i % 3 === 0) put({ t: 'washLine', u: ou + px * 5, y: T, v: ov + pz * 5, ry: f + E, len: 5 }); else if (i % 3 === 1) put({ t: 'planter', u: ou + px * 3 + 0.5, y: T, v: ov + pz * 3 + 0.5, ry: f }); else furn('barrel', ou + px * 2.6 + 0.5, T, ov + pz * 2.6 + 0.5);
  });
  // ---- Two chapels, exactly the same, and neither side will hear of it
  for (const c of CHAPELS) {
    const s = c.s; for (let b = -6; b <= 6; b++) for (let a = -5; a <= 5; a++) { const wall = Math.abs(a) === 5 || Math.abs(b) === 6, u = c.u + a, v = c.v + b; for (let y = Math.min(gy(u, v), T) - 3; y < T; y++) at(u, y, v, y === T - 1 && !wall ? ((a + b) % 2 ? B.Limestone : s > 0 ? B.TerraOrange : B.BluePlaster) : B.CoralRock); for (let k = 0; k <= 6; k++) at(u, T + k, v, wall ? (k > 1 && k < 5 && a === 5 * s && Math.abs(b) < 1 ? B.Stained : k === 6 ? (s > 0 ? B.RosePlaster : B.BluePlaster) : B.Lime) : k === 6 ? B.Lime : B.Air); const r = Math.hypot(a, b); for (let k = 0; k < 6; k++) { const d = Math.hypot(r, k * 0.95); if (d < 5) at(u, T + 7 + k, v, d > 3.8 ? (s > 0 ? B.TerraOrange : B.BluePlaster) : B.Air); } if (r < 3.6) at(u, T + 6, v, B.Air); }
    for (let k = 0; k < 3; k++) for (let b = -1; b <= 1; b++) if (k < 2 || !b) at(c.u - 5 * s, T + k, c.v + b, B.Air); box(c.u + 2 * s, c.u + 2 * s, T, T + 1, c.v - 1, c.v + 1, B.CoralRock); for (const b of [-3.2, 3.8]) for (const a of [-1.6, 0.6]) put({ t: 'bench', u: c.u + 0.5 + a, y: T, v: c.v + b, ry: s > 0 ? E : W }); put({ t: 'glow', u: c.u + 0.5, y: T + 3, v: c.v + 0.5, r: 9, color: '#ffd9a0', lit: true }); furn('coil', c.u + 0.5 + 1.5 * s, T + 0, c.v + 3.6);
    put({ t: 'monument', monument: 'bell', u: c.u - 2 * s, y: T, v: c.v + 10, ry: E } as Omit<PropIn, 'x' | 'z'> & { u: number; v: number });
  }
  // ---- The bridge over the pass, with a chair at each end of the line
  { let y = T; for (let u = -20; u <= 20; u++) { y = T + (Math.abs(u) < 5 ? 3 : Math.abs(u) < 8 ? 2 : Math.abs(u) < 11 ? 1 : 0); for (let v = -76; v <= -72; v++) { const side = v === -76 || v === -72; if (gy(u, v) >= T && Math.abs(u) >= 11) continue; at(u, y - 1, v, line(u) ? B.Lime : side ? B.Ashlar : u > 0 ? B.Sandstone : B.Limestone); at(u, y - 2, v, B.CoralRock); if (side) at(u, y, v, line(u) ? B.Lime : u > 0 ? B.RosePlaster : B.BluePlaster); if (Math.abs(u) === 8) for (let q = gy(u, v); q < y - 2; q++) at(u, q, v, B.CoralRock); } } furn('stool', 2.5, T + 3, -73.6); furn('stool', -1.5, T + 3, -73.6); }
  // ---- Palms, boats, lamps
  for (let i = 0; i < 26; i++) { const a = 0.4 + i * 0.232, r = 81 + hash2(i, 1, 8412) * 3, u = Math.sin(a) * r, v = Math.cos(a) * r; if (gy(Math.floor(u), Math.floor(v)) === T && !HOMES.some((h) => Math.abs(h.u - u) < 6 && Math.abs(h.v - v) < 6) && !CHAPELS.some((h) => Math.abs(h.u - u) < 7 && Math.abs(h.v - v) < 8)) put({ t: 'palm', u, y: T, v, h: 6 + hash2(i, 2, 8412) * 4 }); }
  for (const deg of [37, 82, 109, 145]) for (const s of [1, -1]) { const a = deg * Math.PI / 180; lamp(Math.sin(a) * 66 * s, T, Math.cos(a) * 66); } for (const [u, v, r] of [[40, 30, 0.6], [-38, 34, 2.2], [48, -14, 1.2], [-20, -46, 2.8], [22, -48, 0.2]]) put({ t: 'boat', u, y: 15.9, v, ry: r });
}
