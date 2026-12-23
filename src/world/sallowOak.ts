import { B } from './blocks';
import { hash2 } from './noise';

// THE CARVED OAK (Act VII, What the Wood Remembers: data/content/actSevenF.ts). The oldest tree in the Sallow Wood, north
// of the west road, hollow, and big enough inside to seat forty. The keepers of the oak have cut the Sallows' record round
// the inside of it for a thousand years. It starts at the back, over a pale root as smooth as a shell, with a shape
// nobody can read; the writing goes round the wall from there. The pale root isn't a root. The tree grew up over a piece
// of the first ship's hull, and it's the same shell as the Long Quiet's (world/longQuiet.ts).
//
// Outside there's a clearing, and two pools that have run hot since the Old Mother was chained.
//
// `F` is the ground you stand on. The split you go in by faces south, toward the road.

/** The oak's middle, and the ground its clearing is levelled to (a stand height). */
export const OAK = { x: -506, z: 7056, y: 27 };
export const OAK_FLAT = { x: OAK.x, z: OAK.z + 6, r0: 30, r1: 42 };
const F = OAK.y, OUT = 10.5, IN = 7, H = 34;
/** The flat back of the hollow, where the shape is cut over the hull. */
const BACK = -5;

/** Where you stand to read each part: the shape at the back, then round the wall the way the keepers cut it. */
export const SHAPE_AT = { x: OAK.x + 0.5, z: OAK.z + BACK + 2 };
export const CARVED: { x: number; z: number }[] = [[4.6, -1.4], [4.4, 3], [-4.6, 0.4]].map(([x, z]) => ({ x: OAK.x + 0.5 + x, z: OAK.z + 0.5 + z }));
/** The two hot pools in the clearing. */
export const POOLS = [{ x: OAK.x - 17, z: OAK.z + 15, r: 4.2 }, { x: OAK.x + 18, z: OAK.z + 9, r: 3.4 }];
/** Where the path comes into the clearing from the road. */
export const OAK_WAY = { x: OAK.x + 0.5, z: OAK.z + 27 };

// The first thing on the oak: the ship from above, bow to the right, her halls swept back
const SHAPE = [
  '..#..#..#..',
  '...#..#..#.',
  '###########',
  '...#..#..#.',
  '..#..#..#..',
];

/** Every block of the oak and its clearing; props through `prop`. */
export function buildSallowOak(
  set: (x: number, y: number, z: number, b: number) => void,
  prop: (p: { t: 'glow' | 'motes'; x: number; y: number; z: number; r?: number; h?: number; color?: string; lit?: boolean }) => void,
): void {
  const { x: X, z: Z } = OAK;
  const pool = (x: number, z: number) => POOLS.find((p) => Math.hypot(x + 0.5 - p.x, z + 0.5 - p.z) < p.r + (hash2(x, z, 6101) - 0.5) * 0.8);

  // ---- The clearing: moss and leaf mould, a worn way in from the road, the air cleared to a rider's height and more
  for (let dz = -20; dz <= 34; dz++) for (let dx = -26; dx <= 26; dx++) {
    const x = X + dx, z = Z + dz, d = Math.hypot(dx, dz - 6), way = dz > 6 && Math.abs(dx + Math.sin(dz * 0.22) * 1.6) < 1.9;
    if (d > 25 && !way) continue;
    for (let y = F; y < F + 9; y++) set(x, y, z, B.Air);
    const h = hash2(x, z, 6102);
    set(x, F - 1, z, way ? (h < 0.55 ? B.Path : B.Loam) : h < 0.14 ? B.FlowerGrass : h < 0.32 ? B.Loam : h < 0.36 ? B.MossyCobble : B.Grass);
    set(x, F - 2, z, B.Dirt);
  }
  // The pools: scalded bare round the edge, two deep
  for (const p of POOLS) {
    const R = Math.ceil(p.r) + 2;
    for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) {
      const x = Math.floor(p.x) + dx, z = Math.floor(p.z) + dz, d = Math.hypot(x + 0.5 - p.x, z + 0.5 - p.z);
      if (pool(x, z)) { set(x, F - 1, z, B.Water); set(x, F - 2, z, B.Water); set(x, F - 3, z, B.MossyStone); }
      else if (d < p.r + 1.6) set(x, F - 1, z, hash2(x, z, 6103) < 0.5 ? B.MossyStone : B.Loam);
    }
    prop({ t: 'motes', x: p.x, y: F, z: p.z, r: p.r, h: 5, color: '#e8f4ec' });
  }

  // ---- The trunk: a broad foot, a hollow with a flat back, a split in the south side to go in by
  const inside = (dx: number, dz: number, y: number) => {
    const roof = F + 13 - Math.hypot(dx, dz) * 0.7; // domed: highest in the middle
    return y >= F && y < roof && Math.hypot(dx, dz) < IN - Math.max(0, y - F - 6) * 0.25 && dz > BACK;
  };
  const split = (dx: number, dz: number, y: number) => dz > 0 && y >= F && y < F + 9 && Math.abs(dx) < 2.7 * (1 - (y - F) / 11);
  for (let y = F - 3; y < F + H; y++) {
    const k = (y - F) / H, r = OUT + (y < F + 4 ? (F + 4 - y) * 0.7 : 0) - Math.max(0, k - 0.3) * 5, R = Math.ceil(r + 1);
    for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) {
      // (its bark in deep folds, so it isn't a drum)
      const ang = Math.atan2(dz, dx), d = Math.hypot(dx, dz) + Math.sin(ang * 9 + y * 0.05) * 0.55 + (hash2(dx * 5 + y, dz * 3, 6104) - 0.5) * 0.4;
      if (d > r) continue;
      if (y >= F && (inside(dx, dz, y) || split(dx, dz, y))) { set(X + dx, y, Z + dz, B.Air); continue; }
      let b: number = B.OakLog;
      if (y === F - 1 && Math.hypot(dx, dz) < IN + 0.6) b = hash2(dx, dz, 6105) < 0.35 ? B.Planks : B.Loam;
      // the writing: a band round the inside at the height of a hand, starting from the back
      const wall = y >= F + 1 && y <= F + 4 && Math.hypot(dx, dz) < IN + 1.6 && dz > BACK - 1.5 && !split(dx, dz, y);
      if (wall) b = B.CarvedBark;
      if (dz <= BACK && dz > BACK - 2 && Math.abs(dx) <= 6 && y >= F - 1) {
        // the back: the shape cut in the wood, the pale hull it stands on along the floor, two of her ribs in the corners
        const row = SHAPE[F + 7 - y], cell = row?.[dx + 5];
        if (y <= F + 1) b = B.ShipShell;
        else if (Math.abs(dx) === 6 && y < F + 9) b = B.ShipRib;
        else if (y <= F + 8) b = cell === '#' ? B.ShipShell : B.CarvedBark;
      }
      set(X + dx, y, Z + dz, b);
    }
  }
  // Roots, out from the foot between the folds, clear of the way in
  for (let r = 0; r < 11; r++) {
    const ang = Math.PI / 2 + 0.42 + (r / 10) * (Math.PI * 2 - 0.84), ox = Math.cos(ang), oz = Math.sin(ang), len = 5 + Math.floor(hash2(r, 3, 6106) * 6);
    for (let s = 0; s <= len; s++) for (const w of s < 4 ? [0, 1] : [0]) {
      const x = Math.floor(X + ox * (OUT + 1.5 + s) - oz * w), z = Math.floor(Z + oz * (OUT + 1.5 + s) + ox * w), top = Math.max(0, 3 - Math.floor(s * 0.55));
      if (pool(x, z)) break;
      for (let y = F - 2; y < F + top; y++) set(x, y, z, B.OakLog);
    }
  }
  // The hull again, where the roots have parted on the west side: a smooth pale curve of it out of the moss
  for (let dz = -3; dz <= 3; dz++) for (let dx = 0; dx <= 4; dx++) {
    const d = Math.hypot(dx / 4.5, dz / 3.6); if (d > 1) continue;
    for (let y = F - 1; y < F + Math.round((1 - d) * 3); y++) set(X - 13 - dx, y, Z - 6 + dz, Math.abs(dz) === 2 ? B.ShipRib : B.ShipShell);
  }

  // ---- Limbs and crown: a dozen boughs, and the leaf in five broad heads rather than one ball
  const tube = (x: number, y: number, z: number, r: number) => {
    const R = Math.ceil(r);
    for (let dy = -R; dy <= R; dy++) for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) if (dx * dx + dy * dy + dz * dz <= r * r + 0.3) set(Math.floor(x + dx), Math.floor(y + dy), Math.floor(z + dz), B.OakLog);
  };
  const head = (cx: number, cy: number, cz: number, rh: number, rv: number, seed: number) => {
    const R = Math.ceil(rh + 1);
    for (let dy = -Math.ceil(rv); dy <= Math.ceil(rv); dy++) for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) {
      const d = (dx * dx + dz * dz) / (rh * rh) + (dy * dy) / (rv * rv);
      if (d < 1 + (hash2(dx * 3 + dy, dz * 7 + seed, 6107) - 0.5) * 0.35 && d > 0.35) set(Math.floor(cx) + dx, Math.floor(cy) + dy, Math.floor(cz) + dz, B.OakLeaves);
    }
  };
  for (let l = 0; l < 6; l++) {
    const ang = (l / 6) * Math.PI * 2 + 0.3, ex = X + Math.cos(ang) * 17, ez = Z + Math.sin(ang) * 17, ey = F + 30 + (l % 3) * 2;
    head(ex, ey, ez, 10, 5, l);
    for (let t = 0; t <= 1; t += 0.04) tube(X + Math.cos(ang) * (5 + 12 * t), F + 19 + (l % 3) * 2 + 11 * t, Z + Math.sin(ang) * (5 + 12 * t), 1.7 - t * 0.9);
  }
  head(X, F + 38, Z, 13, 7, 9);

  // ---- Lantern caps: growing on the inside of the hollow, and either side of the split
  for (const [dx, dy, dz] of [[6, 6, -3], [-6, 6, -3], [6, 6, 3], [-6, 6, 3]] as const) {
    set(X + dx, F + dy, Z + dz, B.CapGlow);
    prop({ t: 'glow', x: X + 0.5 + dx * 0.8, y: F + dy, z: Z + 0.5 + dz * 0.8, r: 7, color: '#a8ff9a', lit: true });
  }
  for (const dx of [-6, 6]) {
    for (let y = F; y < F + 2; y++) set(X + dx, y, Z + 17, B.MushStem);
    for (const [ox, oz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(X + dx + ox, F + 2, Z + 17 + oz, B.CapGlow);
    prop({ t: 'glow', x: X + dx + 0.5, y: F + 2, z: Z + 17.5, r: 6, color: '#a8ff9a', lit: true });
  }
  prop({ t: 'motes', x: X, y: F + 2, z: Z + 14, r: 12, h: 8, color: '#c8ff9a' });
}
