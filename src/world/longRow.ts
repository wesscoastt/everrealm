import { B } from './blocks';
import { hash2 } from './noise';

// THE LONG ROW (Act VII, The Brood: data/content/actSevenH.ts). A cane cutters' settlement on the road south from Ambry,
// a morning's ride down the Cane Coast road: two rows of one-room huts on short posts facing each other across a street
// of trodden earth, a cookhouse under a thatch at the top of it, and at the bottom the boiling house, brick, with its
// chimney, where the cane is crushed and the juice boiled down in a line of five coppers. Cane stands all round it,
// half as tall again as it was cut to last year and coming up between the huts.
//
// The street runs south from the road. `a` is how far down the street (south), `c` across it (east positive).

/** The top of the street, by the road, and the ground the whole place is levelled to (a stand height). */
export const ROW = { x: 1176, z: 8806, y: 0 };
export const rowAt = (a: number, c: number) => ({ x: ROW.x + 0.5 + c, z: ROW.z + 0.5 + a });
export const ROW_FLAT = { x: ROW.x, z: ROW.z + 38, r0: 46, r1: 62 };
/** The huts: their middles down each side of the street. */
export const HUTS: { a: number; c: number }[] = [12, 22, 32, 42].flatMap((a) => [{ a, c: -11 }, { a, c: 11 }]);
/** The cookhouse, and the boiling house's middle, its half-width and half-depth, and its door in the north wall. */
export const COOK = { a: 3, c: -9 };
export const BOIL = { a: 66, c: 0, w: 9, d: 7 };
export const BOIL_DOOR = rowAt(BOIL.a - BOIL.d - 2, 0);
/** The five coppers, along the back wall of the boiling house, biggest first. */
export const COPPERS = [-6, -3, 0, 3, 6].map((c) => rowAt(BOIL.a + 3, c));
/** The far field, east of the boiling house: where they'd have to light it. */
export const FAR_FIELD = rowAt(58, 30);

/** Every block of the Long Row, on ground at stand height `F`; props through `prop`. */
export function buildLongRow(
  F: number,
  set: (x: number, y: number, z: number, b: number) => void,
  prop: (p: { t: 'glow' | 'motes' | 'smoke' | 'firepit' | 'barrel' | 'bench' | 'crate' | 'cart' | 'door'; x: number; y: number; z: number; ry?: number; r?: number; h?: number; len?: number; color?: string; lit?: boolean }) => void,
): void {
  const { x: X, z: Z } = ROW;
  const inHut = (a: number, c: number, m: number) => HUTS.some((h) => Math.abs(a - h.a) <= 3 + m && Math.abs(c - h.c) <= 3 + m);
  const inBoil = (a: number, c: number, m: number) => Math.abs(a - BOIL.a) <= BOIL.d + m && Math.abs(c - BOIL.c) <= BOIL.w + m;
  const inCook = (a: number, c: number, m: number) => Math.abs(a - COOK.a) <= 3 + m && Math.abs(c - COOK.c) <= 4 + m;
  const street = (a: number, c: number) => a > -4 && a < BOIL.a - BOIL.d && Math.abs(c + Math.sin(a * 0.13) * 0.8) < 3.6;

  // ---- The ground and the cane: rows a block apart with a furrow between, cut back round the houses and the street
  for (let a = -6; a <= 82; a++) for (let c = -40; c <= 40; c++) {
    if (Math.hypot(a - 38, c) > 45) continue;
    const x = X + c, z = Z + a, h = hash2(x, z, 6201);
    for (let y = F; y < F + 10; y++) set(x, y, z, B.Air);
    set(x, F - 2, z, B.Dirt);
    const yard = street(a, c) || inHut(a, c, 2) || inBoil(a, c, 4) || inCook(a, c, 2) || a < 0;
    // (the lane out to the far field, east from the boiling house's yard)
    const lane = c > 8 && Math.abs(a - 56) < 2;
    if (yard || lane) { set(x, F - 1, z, h < 0.7 ? B.Path : h < 0.88 ? B.Loam : B.Grass); continue; }
    set(x, F - 1, z, B.Farmland);
    if (((c % 2) + 2) % 2 === 0 || h > 0.93) continue; // the furrow
    const tall = 3 + Math.floor(hash2(x, z, 6202) * 3);
    for (let y = F; y < F + tall; y++) set(x, y, z, B.SugarCane);
  }

  // ---- The huts: planks on short posts, a thatch, a step up to a door facing the street, a shutter each side
  for (const H of HUTS) {
    const s = Math.sign(H.c), door = H.c - s * 3;
    for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) {
      const x = X + H.c + c, z = Z + H.a + a, edge = Math.abs(a) === 3 || Math.abs(c) === 3, corner = Math.abs(a) === 3 && Math.abs(c) === 3;
      set(x, F - 1, z, B.Loam);
      set(x, F, z, B.Planks); // the floor, a step off the wet ground
      for (let y = 1; y <= 3; y++) set(x, F + y, z, corner ? B.Timber : edge ? (y === 2 && Math.abs(a) === 3 && c === 0 ? B.Air : B.DarkPlanks) : B.Air);
    }
    for (let y = 1; y <= 2; y++) set(X + door, F + y, Z + H.a, B.Air);
    set(X + door - s, F - 1, Z + H.a, B.Cobble); // the stone you step up from
    for (let k = 0; k <= 4; k++) for (let c = -4; c <= 4; c++) for (const sg of [-1, 1]) set(X + H.c + c, F + 4 + (4 - k > 3 ? 3 : 4 - k), Z + H.a + sg * k, B.Thatch);
    prop({ t: 'barrel', x: X + door - s * 0.6 + 0.5, y: F, z: Z + H.a + 2.6 });
  }

  // ---- The cookhouse: posts and a thatch over a long pit, benches in to it
  for (const [da, dc] of [[-3, -4], [-3, 4], [3, -4], [3, 4], [-3, 0], [3, 0]]) for (let y = 0; y < 3; y++) set(X + COOK.c + dc, F + y, Z + COOK.a + da, B.Timber);
  for (let k = 0; k <= 4; k++) for (let c = -5; c <= 5; c++) for (const sg of [-1, 1]) set(X + COOK.c + c, F + 3 + Math.min(2, 4 - k), Z + COOK.a + sg * k, B.Thatch);
  prop({ t: 'firepit', x: X + COOK.c + 0.5, y: F, z: Z + COOK.a + 0.5, lit: true });
  prop({ t: 'bench', x: X + COOK.c + 0.5, y: F, z: Z + COOK.a + 2.4, ry: 0 });
  prop({ t: 'bench', x: X + COOK.c + 0.5, y: F, z: Z + COOK.a - 1.4, ry: 0 });

  // ---- The boiling house: brick, open vents high in the walls, a wide door, the chimney at the south-west corner
  const top = 7;
  for (let a = -BOIL.d; a <= BOIL.d; a++) for (let c = -BOIL.w; c <= BOIL.w; c++) {
    const x = X + BOIL.c + c, z = Z + BOIL.a + a, edge = Math.abs(a) === BOIL.d || Math.abs(c) === BOIL.w;
    set(x, F - 1, z, edge ? B.RedBrick : B.BrickPave);
    for (let y = 0; y < top; y++) {
      const vent = y === 5 && (((a + c) % 3) + 3) % 3 === 0, door = a === -BOIL.d && Math.abs(c) <= 1 && y < 4;
      set(x, F + y, z, edge ? (vent || door ? B.Air : y === 0 ? B.Cobble : B.RedBrick) : B.Air);
    }
  }
  for (let k = 0; k <= BOIL.d + 1; k++) for (let c = -BOIL.w - 1; c <= BOIL.w + 1; c++) for (const sg of [-1, 1]) {
    const y = F + top + Math.floor((BOIL.d + 1 - k) * 0.6);
    set(X + c, y, Z + BOIL.a + sg * k, B.Thatch);
    if (Math.abs(c) === BOIL.w) for (let yy = F + top; yy < y; yy++) set(X + c, yy, Z + BOIL.a + sg * k, B.RedBrick);
  }
  for (let y = -1; y < 19; y++) for (let da = 0; da < 3; da++) for (let dc = 0; dc < 3; dc++) {
    const hollow = da === 1 && dc === 1 && y > 1;
    set(X - BOIL.w - 3 + dc, F + y, Z + BOIL.a + 3 + da, hollow ? B.Air : y === 17 ? B.Sandstone : B.RedBrick);
  }
  // the furnace wall along the back, with the coppers let into it, a fire under each but the last
  for (let c = -8; c <= 8; c++) for (const da of [3, 4]) set(X + c, F, Z + BOIL.a + da, B.RedBrick);
  COPPERS.forEach((_p, i) => {
    const c = -6 + i * 3;
    set(X + c, F + 1, Z + BOIL.a + 3, B.Copper); set(X + c, F + 1, Z + BOIL.a + 4, B.Copper);
    if (i < 4) { set(X + c, F, Z + BOIL.a + 3, B.Emberstone); prop({ t: 'glow', x: X + c + 0.5, y: F, z: Z + BOIL.a + 2.3, r: 5, color: '#ff9a40', lit: true }); }
  });
  prop({ t: 'smoke', x: X - BOIL.w - 1.5, y: F + 19, z: Z + BOIL.a + 4.5 });
  prop({ t: 'cart', x: X + 7.5, y: F, z: Z + BOIL.a - 10.5, ry: 0.6 });
  for (const [c, a] of [[-7, -5], [-6, -5], [-7, -4], [7, -5]]) prop({ t: 'barrel', x: X + c + 0.5, y: F, z: Z + BOIL.a + a + 0.5 });
}
