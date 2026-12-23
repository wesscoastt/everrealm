import { AX, AZ } from './ambry';
import { B } from './blocks';
import { hash2 } from './noise';

// CELLAR ROW (Act VIII, The Empty Hill: data/content/actEightE.ts). The oldest streets in Ambry, on the Hill's south slope
// between Bridge Street and the Second Wall, where the first town was: narrow houses with cellars under them two and three
// deep, cut into warm rock by people who never asked why it was warm. The night the dragon got up, the middle of the
// quarter went down after her. What's left stands round the edge of the Drop, a ragged hole forty feet across with the
// backs of other people's cellars showing in its sides, and at the bottom of it, in the rock, the print of her scales.
//
// The lane runs round the Drop. Everything is placed on the slope's own ground, house by house.

/** The middle of the Drop. */
export const DROP = { x: AX + 88, z: AZ + 172, r: 11, deep: 21 };
/** Whether a cell is in the open air of the Drop itself (its floor stands at 26 and its lip at 47). */
export const inDrop = (x: number, y: number, z: number) => { const dx = x - DROP.x, dz = z - DROP.z, down = (47 - y) / DROP.deep; return y >= 26 && y < 47 && Math.hypot(dx, dz) < lipAt(Math.atan2(dz, dx)) - (down < 0.5 ? 1.4 : 0) + Math.max(0, down - 0.55) * 11; };
/** How far round each step of the stair up out of it goes (radians). */
const STEP = 0.225;
/** How far the hole's lip is from its middle, going round (radians): nowhere a circle. */
export const lipAt = (a: number) => DROP.r + Math.sin(a * 2 + 0.7) * 2.2 + Math.sin(a * 5 + 2.1) * 1.1 + Math.sin(a * 9) * 0.5;
/** A place `r` from the middle of the Drop, going round from east by way of south. */
export const dropAt = (a: number, r: number) => ({ x: DROP.x + 0.5 + Math.cos(a) * r, z: DROP.z + 0.5 + Math.sin(a) * r });

type Row = { id: string; a: number; r: number; w: number; d: number; high: number; wall: number; trim: number; roof: string; gone?: boolean };
/** The houses round it: the angle each stands at, how far out, its half-width along the lane and half-depth, its storeys'
 *  height, and what it's built of. `gone`: the half of it nearest the Drop went with the street, so you go in at the back. */
export const HOUSES: Row[] = [
  { id: 'baker', a: 0.15, r: 25, w: 3, d: 4, high: 8, wall: B.Plaster, trim: B.OakLog, roof: 'red' },
  { id: 'joiner', a: 0.72, r: 27, w: 3, d: 3, high: 7, wall: B.OchrePlaster, trim: B.Timber, roof: 'red' },
  { id: 'widow', a: 1.35, r: 17, w: 3, d: 4, high: 8, wall: B.Plaster, trim: B.DarkPlanks, roof: 'red', gone: true },
  { id: 'cooper', a: 2.02, r: 26, w: 4, d: 3, high: 6, wall: B.StoneBrick, trim: B.OakLog, roof: 'red' },
  { id: 'twins', a: 2.7, r: 27, w: 3, d: 4, high: 9, wall: B.OchrePlaster, trim: B.DarkPlanks, roof: 'red' },
  { id: 'chapel', a: 3.4, r: 17.5, w: 3, d: 4, high: 7, wall: B.StoneBrick, trim: B.CarvedStone, roof: 'slate', gone: true },
  { id: 'lodging', a: 4.1, r: 27, w: 4, d: 3, high: 9, wall: B.Plaster, trim: B.Timber, roof: 'red' },
  { id: 'pewterer', a: 4.75, r: 26, w: 3, d: 3, high: 7, wall: B.StoneBrick, trim: B.OakLog, roof: 'red' },
  { id: 'school', a: 5.5, r: 18, w: 4, d: 4, high: 7, wall: B.Plaster, trim: B.OakLog, roof: 'red', gone: true },
];
const byId = (id: string) => HOUSES.find((h) => h.id === id)!;
/** A house's own square, turned to the nearest quarter so its door looks at the Drop: the way in (toward the middle) as a step. */
const facing = (h: Row): [number, number] => { const c = Math.cos(h.a), s = Math.sin(h.a); return Math.abs(c) > Math.abs(s) ? [-Math.sign(c), 0] : [0, -Math.sign(s)]; };
const middle = (h: Row) => ({ x: Math.round(DROP.x + Math.cos(h.a) * h.r), z: Math.round(DROP.z + Math.sin(h.a) * h.r) });
/** Inside a house (its middle), and outside its door on the lane. */
export const houseAt = (id: string, out = 0, along = 0) => { const h = byId(id), m = middle(h), [fx, fz] = facing(h); return { x: m.x + 0.5 + fx * out + fz * along, z: m.z + 0.5 + fz * out + fx * along }; };
export const doorstep = (id: string) => { const h = byId(id); return houseAt(id, h.gone ? -h.d - 1.6 : h.d + 1.6); };

export function buildCellarRow(
  ground: (x: number, z: number) => number,
  set: (x: number, y: number, z: number, b: number) => void,
  prop: (p: { t: string; x: number; y: number; z: number; ry?: number; r?: number; h?: number; len?: number; span?: number; rise?: number; mat?: string; color?: string; lit?: boolean; text?: string }) => void,
): { lip: number } {
  const { x: X, z: Z } = DROP;
  let lip = 999;
  for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, r = lipAt(a) + 1; lip = Math.min(lip, ground(Math.round(X + Math.cos(a) * r), Math.round(Z + Math.sin(a) * r))); }
  const F = lip - DROP.deep;

  // ---- The lane: worn cobble with a flagstone here and there, from the lip out to the doors
  for (let dz = -34; dz <= 34; dz++) for (let dx = -34; dx <= 34; dx++) {
    const r = Math.hypot(dx, dz), a = Math.atan2(dz, dx), L = lipAt(a);
    if (r <= L || r > 22.5) continue;
    const g = ground(X + dx, Z + dz), h = hash2(X + dx, Z + dz, 7401);
    // (cracked right through near the edge, where the next of it will go)
    set(X + dx, g - 1, Z + dz, r < L + 2.5 && h < 0.3 ? B.Dirt : h < 0.55 ? B.Cobble : h < 0.8 ? B.Flagstone : B.MossyCobble);
    for (let y = g; y < g + 4; y++) set(X + dx, y, Z + dz, B.Air);
  }

  // ---- Founders' Lane, in from Bridge Street: narrow, and older than the street it comes off
  for (let x = X - 82; x <= X - 20; x++) {
    const mid = Z + Math.round(Math.sin((x - X) * 0.09) * 2.4 + (X - 20 - x) * 0.06);
    for (let dz = -2; dz <= 2; dz++) {
      const g = ground(x, mid + dz), h = hash2(x, mid + dz, 7410);
      if (Math.abs(dz) === 2 && h < 0.35) continue;
      set(x, g - 1, mid + dz, h < 0.6 ? B.Cobble : h < 0.82 ? B.Flagstone : B.MossyCobble);
      for (let y = g; y < g + 4; y++) set(x, y, mid + dz, B.Air);
    }
    if ((x - X) % 18 === 0) prop({ t: 'lantern', x: x + 0.5, y: ground(x, mid - 3), z: mid - 2.5 });
  }

  // ---- The Drop. Down through paving, earth, three layers of other people's cellars, and then the rock she lay in
  for (let dz = -20; dz <= 20; dz++) for (let dx = -20; dx <= 20; dx++) {
    const r = Math.hypot(dx, dz), a = Math.atan2(dz, dx), L = lipAt(a), x = X + dx, z = Z + dz, top = ground(x, z);
    for (let y = F - 2; y < top + 4; y++) {
      const down = (lip - y) / DROP.deep; // 0 at the lip, 1 at the floor
      // It narrows a little through the cellars and then opens out into the hollow underneath
      const R = L - (down > 0.1 && down < 0.5 ? 1.4 : 0) + Math.max(0, down - 0.55) * 11;
      if (r < R) {
        if (y >= F) { set(x, y, z, B.Air); continue; }
        set(x, y, z, hash2(x, z, 7402) < 0.28 ? B.Spoil : B.ScalePrint);
      } else if (r < R + 1.6 && y < top - 1) {
        const c = Math.floor((lip - y) / 3), arch = Math.abs(((a * 7 + c * 1.7) % 1 + 1) % 1 - 0.5) < 0.17;
        // the cut backs of cellars: brick, a floor line every third course, a dark doorway now and then
        set(x, y, z, down < 0.08 ? B.Dirt : down < 0.5 ? ((lip - y) % 3 === 0 ? B.Timber : arch ? B.Blackstone : c % 2 ? B.StoneBrick : B.RedBrick) : hash2(x, y * 31 + z, 7403) < 0.12 ? B.Emberstone : B.ScalePrint);
      }
    }
  }
  // what fell in with it, heaped at the bottom: rafters, a door, half a stair
  for (let k = 0; k < 46; k++) {
    const a = k * 2.4, r = Math.sqrt(k / 46) * 7.5, x = Math.round(X + Math.cos(a) * r), z = Math.round(Z + Math.sin(a) * r), h = 1 + Math.floor(hash2(x, z, 7404) * 3 * (1 - r / 9));
    for (let y = 0; y < h; y++) set(x, F + y, z, [B.Spoil, B.Cobble, B.Timber, B.StoneBrick][Math.floor(hash2(x, y * 17 + z, 7405) * 4)]);
  }
  // the watch's stair, pinned to the sides: planks on posts, winding up from the bottom to the lane (so nobody who goes down stays there)
  for (let dz = -20; dz <= 20; dz++) for (let dx = -20; dx <= 20; dx++) {
    const rr = Math.hypot(dx, dz), a = Math.atan2(dz, dx), L = lipAt(a), x = X + dx, z = Z + dz;
    const k = Math.floor((((a - 4.6) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / STEP), y = F + k, down = (lip - y) / DROP.deep;
    const top = ground(Math.round(X + Math.cos(a) * (L + 1)), Math.round(Z + Math.sin(a) * (L + 1)));
    if (y + 1 > top) continue;
    const R = L - (down > 0.1 && down < 0.5 ? 1.4 : 0) + Math.max(0, Math.min(0.2, down - 0.55)) * 11;
    if (rr >= R + (y + 1 >= top - 1 ? 2.2 : 0) || rr < R - 2.6) continue;
    set(x, y, z, B.Planks);
    for (let yy = y + 1; yy < y + 4; yy++) set(x, yy, z, B.Air);
    if (k % 3 === 0 && rr < R - 1.7) for (let yy = y - 1; yy >= F; yy--) set(x, yy, z, B.Timber);
  }
  prop({ t: 'smoke', x: X + 3.5, y: F + 4, z: Z + 0.5 }); prop({ t: 'smoke', x: X - 4.5, y: F + 3, z: Z - 2.5 });
  prop({ t: 'glow', x: X + 0.5, y: F + 2, z: Z + 0.5, r: 6, color: '#6ad890', lit: true });
  prop({ t: 'motes', x: X + 0.5, y: F + 6, z: Z + 0.5, r: 7, h: 14, color: '#a8f0b8' });

  // ---- The houses
  for (const H of HOUSES) {
    const m = middle(H), [fx, fz] = facing(H), sx = Math.abs(fz), sz = Math.abs(fx); // along the front
    const cell = (u: number, v: number) => ({ x: m.x + sx * u + fx * v, z: m.z + sz * u + fz * v });
    let f = 0; { const c = cell(0, H.gone ? -H.d - 1 : H.d + 1); f = ground(c.x, c.z); } // (level with whichever way you go in)
    const broke = (u: number, v: number, y: number) => !!H.gone && v > 0.4 + hash2(u, y, 7406 + H.w) * 1.6 - (y > H.high - 2 ? 1.2 : 0);
    for (let u = -H.w; u <= H.w; u++) for (let v = -H.d; v <= H.d; v++) {
      const { x, z } = cell(u, v), g = ground(x, z), edge = Math.abs(u) === H.w || Math.abs(v) === H.d, corner = Math.abs(u) === H.w && Math.abs(v) === H.d;
      const inHole = Math.hypot(x - X, z - Z) < lipAt(Math.atan2(z - Z, x - X)) + 0.6;
      if (inHole) continue;
      for (let y = Math.min(g, f) - 2; y < f - 1; y++) set(x, y, z, B.StoneBrick);
      set(x, f - 1, z, H.gone && v > 1 && hash2(x, z, 7407) < 0.4 ? B.Spoil : B.Planks);
      for (let y = 0; y < H.high; y++) {
        const floor = y === 3 && H.high > 6, lane = v === H.d, door = v === (H.gone ? -H.d : H.d) && u === 0 && y < 2;
        const pane = edge && !corner && !door && (y === 1 || y === 5) && Math.abs(lane || v === -H.d ? u : v) % 2 === 1 && (lane || v === -H.d || Math.abs(u) === H.w);
        const b = broke(u, v, y) ? B.Air : corner ? H.trim : edge ? (door ? B.Air : y === 3 ? H.trim : pane ? B.Window : H.wall) : floor && !(Math.abs(u) === H.w - 1 && v < 0) ? B.Planks : B.Air;
        set(x, f + y, z, b);
      }
      for (let y = f + H.high; y < Math.max(g + 1, f + H.high + 6); y++) set(x, y, z, B.Air);
    }
    // a steep red roof with its ridge running back from the lane; on the broken ones, the rafters that stayed up
    if (!H.gone) prop({ t: 'roof', x: m.x + 0.5, y: f + H.high, z: m.z + 0.5, len: 2 * H.d + 3, span: 2 * H.w + 3, rise: H.w + 1, ry: sz ? 0 : Math.PI / 2, mat: H.roof });
    else for (let v = -H.d; v <= 1; v += 2) for (let u = -H.w; u <= H.w; u++) {
      const { x, z } = cell(u, v), rise = H.w - Math.abs(u);
      if (hash2(u, v, 7408) < 0.85 - (v + H.d) * 0.06) set(x, f + H.high + rise, z, B.Timber);
      if (v === -H.d) for (let y = 0; y < rise; y++) set(x, f + H.high + y, z, H.wall);
    }
    // a chimney, cold now
    { const { x, z } = cell(H.w - 1, -H.d + 1); for (let y = H.high; y < H.high + H.w + 3; y++) set(x, f + y, z, B.RedBrick); }
    if (!H.gone) { const p = cell(1, H.d + 1); prop({ t: 'lantern', x: p.x + 0.5, y: ground(p.x, p.z), z: p.z + 0.5 }); }
  }

  // ---- Somebody's put trestles along the worst of the edge, and a board
  for (let i = 0; i < 9; i++) { const a = 0.3 + i * 0.7, p = dropAt(a, lipAt(a) + 1.8), x = Math.floor(p.x), z = Math.floor(p.z); if (hash2(x, z, 7409) < 0.7) set(x, ground(x, z), z, B.Bars); }
  { const p = dropAt(4.45, 20.5); prop({ t: 'sign', x: p.x, y: ground(Math.floor(p.x), Math.floor(p.z)), z: p.z, ry: 0, text: 'CELLAR ROW\nEleven houses went on the night of the 3rd\nKeep to the wall side' }); }
  return { lip };
}
