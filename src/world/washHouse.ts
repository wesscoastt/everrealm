import { SHEET_LINE, WASH, WASH_JETTY } from '../data/washing';
import { B } from './blocks';
import { hash2 } from './noise';

// THE WASH-HOUSE on the Cane Coast's east shore (its people and its night work: data/content/nightWashing.ts). A long shed with no front to
// it, because of the steam: three coppers bricked in along the back wall under one chimney, a stone trough down the middle with a channel
// running out of it to the sea, and a drying green in front that's never empty. Dorcas Marsh lives in the brick end. A jetty, and a skiff on it.
//
// `a` runs east (toward the sea) from the shed's middle, `b` south.

export const washAt = (a: number, b: number) => ({ x: WASH.x + a + 0.5, z: WASH.z + b + 0.5 });
type PropIn = { t: string; x: number; y: number; z: number; ry?: number; r?: number; len?: number; tint?: number; color?: string; item?: string; text?: string; swing?: boolean; doorKind?: string };

export function buildWashHouse(ground: (x: number, z: number) => number, set: (x: number, y: number, z: number, b: number) => void, prop: (p: PropIn) => void): void {
  const F = WASH.y, X = WASH.x, Z = WASH.z, put = (a: number, y: number, b: number, id: number) => set(X + a, y, Z + b, id);
  const furn = (item: string, a: number, b: number, ry = 0, y = F) => prop({ t: 'furn', item, x: X + a + 0.5, y, z: Z + b + 0.5, ry });
  // The yard: trodden sand and wet flags, never quite dry
  for (let b = -9; b <= 8; b++) for (let a = -15; a <= 9; a++) {
    const shed = a >= -13 && a <= 5 && b >= -6 && b <= 2, n = hash2(X + a, Z + b, 911);
    if (!shed && Math.hypot(a + 4, b * 1.4) > 14) continue;
    put(a, F - 1, b, shed ? (n > 0.82 ? B.Cobble : B.Flagstone) : n > 0.6 ? B.Gravel : B.Sand); put(a, F - 2, b, B.Dirt);
    for (let y = F; y < F + 9; y++) put(a, y, b, B.Air);
  }
  // The back wall and the brick end; the shed's five posts on a kerb
  for (let a = -13; a <= 5; a++) for (let y = F; y < F + 4; y++) put(a, y, -6, y === F ? B.Cobble : hash2(X + a, y, 913) > 0.9 ? B.OchrePlaster : B.RedBrick);
  for (let y = F; y < F + 4; y++) for (let b = -6; b <= 2; b++) {
    put(-13, y, b, y === F ? B.Cobble : B.RedBrick); put(-7, y, b, y === F ? B.Cobble : B.RedBrick);
    if (b === 2) for (let a = -13; a <= -7; a++) put(a, y, b, y === F ? B.Cobble : B.RedBrick);
  }
  for (const a of [-3, 1, 5]) for (let y = F; y < F + 4; y++) put(a, y, 2, y === F ? B.Cobble : B.Timber);
  for (const b of [-2]) for (let y = F; y < F + 4; y++) put(5, y, b, y === F ? B.Cobble : B.Timber);
  for (let a = -6; a <= 5; a++) put(a, F + 4, 2, B.Timber);
  // The roof: thatch, one long pitch each way, with the ridge a little nearer the back; a gap along the top to let the steam out
  for (let a = -14; a <= 6; a++) for (let b = -7; b <= 3; b++) {
    const up = Math.min(b + 7, 3 - b), y = F + 4 + Math.floor(up * 0.72); if (up >= 5 && a > -6 && a < 5) continue;
    put(a, y, b, B.Thatch); if (up > 0 && (a === -14 || a === 6 || a === -7)) for (let q = F + 4; q < y; q++) put(a === -14 ? -13 : a === 6 ? 5 : a, q, b, a === -7 || a === -14 ? B.RedBrick : B.Planks);
  }
  for (let a = -6; a <= 5; a++) if ((a & 3) === 1) { put(a, F + 7, -2, B.Timber); put(a, F + 8, -2, B.Thatch); } else put(a, F + 8, -2, B.Thatch);
  // Three coppers under one flue: brick to the waist, the water in them, and a fire-door in the front of each
  for (const [i, a0] of [-5, -1, 3].entries()) {
    for (let a = -1; a <= 1; a++) for (let b = -5; b <= -3; b++) { put(a0 + a, F, b, B.RedBrick); put(a0 + a, F + 1, b, a === 0 && b === -4 ? B.Water : B.Copper); }
    put(a0, F, -3, i === 1 ? B.Emberstone : B.DeepStone); prop({ t: 'steam', x: X + a0 + 0.5, y: F + 2.1, z: Z - 3.5, r: 0.5 });
    if (i === 1) prop({ t: 'glow', x: X + a0 + 0.5, y: F + 0.6, z: Z - 1.7, r: 6, color: '#ff9a4a' });
  }
  for (let y = F; y < F + 12; y++) put(-7, y, -7, y > F + 10 ? B.Cobble : B.RedBrick), put(-8, y, -7, y > F + 10 ? B.Cobble : B.RedBrick);
  prop({ t: 'smoke', x: X - 7, y: F + 12.4, z: Z - 6.5 });
  // The trough, and its channel away to the sea
  for (let a = -5; a <= 3; a++) { put(a, F, 0, a === -5 || a === 3 ? B.Ashlar : B.Water); put(a, F, -1, B.Ashlar); put(a, F, 1, a === -1 ? B.Flagstone : B.Ashlar); }
  // Dorcas's end: a door, a window on the sea side, a bed, a table, one good chair and one for company
  for (let y = F; y < F + 2; y++) put(-10, y, 2, B.Air);
  prop({ t: 'furn', item: 'doorOpen', swing: true, doorKind: 'painted', color: '#4a7a8a', x: X - 10 + 0.5 - 0.42, y: F, z: Z + 2, ry: 0 });
  put(-13, F + 1, -2, B.Window); put(-12, F + 1, 2, B.Window); put(-8, F + 1, 2, B.Window);
  furn('bed', -11, -4, 0); furn('table', -9, -1, 0); furn('chair', -9, 0, Math.PI); furn('stool', -11, -1, Math.PI / 2); furn('shelves', -8, -5, 0); furn('lamp', -12, 1); furn('rug', -10, 0);
  prop({ t: 'glow', x: X - 10, y: F + 1.6, z: Z - 1, r: 5, color: '#ffcf8a' });
  for (const [a, b] of [[4, -1], [-6, 3], [6, 1], [-4, 4]]) prop({ t: 'laundryBasket', x: X + a + 0.5, y: F, z: Z + b + 0.5, ry: a * 0.7 });
  prop({ t: 'barrel', x: X + 6.5, y: F, z: Z - 4.5 }); prop({ t: 'barrel', x: X + 7.4, y: F, z: Z - 5.2 }); prop({ t: 'crate', x: X + 7.5, y: F, z: Z - 3.4, ry: 0.3 });
  prop({ t: 'sign', x: X - 5.5, y: F, z: Z + 5.5, ry: 0, text: 'WASHING\nTaken in\nAsk no questions\nabout the stains' });
  prop({ t: 'lantern', x: X + 8.5, y: F, z: Z + 3.5 });
  // The drying green: three lines of washing on posts, and one line kept clear
  for (const [i, b] of [-14, -18, 11].entries()) {
    for (const a of [-7, 0, 7]) { const p = washAt(a + i * 2, b), g = ground(Math.floor(p.x), Math.floor(p.z)); for (let y = g; y < g + 3; y++) set(Math.floor(p.x), y, Math.floor(p.z), B.Timber); }
    for (const a of [-3.5, 3.5]) { const p = washAt(a + i * 2, b); prop({ t: 'washing', x: p.x, y: ground(Math.floor(p.x), Math.floor(p.z)), z: p.z, len: 6.8, tint: i * 2 + (a > 0 ? 1 : 0) }); }
  }
  for (const s of [-4, 4]) { const x = SHEET_LINE.x + s, g = ground(x, SHEET_LINE.z); for (let y = g; y < g + 3; y++) set(x, y, SHEET_LINE.z, B.Timber); }
  // The jetty: planks on piles, a bench at the shore end for anybody who wants to look at the sea, a lamp nobody lights
  const J = WASH_JETTY, D = 17;
  for (let i = -3; i < J.len; i++) for (let w = -1; w <= 1; w++) {
    const x = J.x + i, z = J.z + w, g = ground(x, z); for (let y = Math.max(D, Math.min(g, D)); y < D + 7; y++) set(x, y, z, B.Air);
    set(x, D - 0, z, hash2(x, z, 917) > 0.86 ? B.DarkPlanks : B.Planks); if (i >= 0 && i % 4 === 1 && w !== 0) for (let y = Math.max(2, g - 1); y < D; y++) set(x, y, z, B.Timber);
  }
  for (const i of [3, 11, 19]) for (let y = D + 1; y < D + 3; y++) set(J.x + i, y, J.z - 1, B.Timber);
  prop({ t: 'laundryBasket', x: J.x + 17.5, y: D + 1, z: J.z + 1.4, ry: 1.4 });
  prop({ t: 'bench', x: J.x - 7.5, y: ground(J.x - 8, J.z + 5), z: J.z + 5.5, ry: Math.PI / 2 });
}
