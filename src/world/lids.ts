import { B } from './blocks';
import { hash2 } from './noise';
import type { PropDesc, PropType, Site } from './sites';

// THE LIDS (data/lids.ts): twenty-one dolmens, older than the oldest carving in the Sallow Wood. Each is the same idea (slabs
// on edge, a capstone on top, a floor nobody should have drilled) in whatever stone was to hand, and each has had two or
// three thousand years of different neighbours. The capstone is a separate piece here (lidCap): when the ground opens the
// game lifts it off (game/Lids.ts), and puts it back after.
//
// A builder's frame: (0, 0) is the middle of the floor, x runs east and z south, G is the first block above the ground.

interface Setter { set(x: number, y: number, z: number, id: number): void }

interface Shape {
  /** The slabs, the capstone, the moss or crust on both, the floor. */
  slab: number; cap: number; grown: number; floor: number;
  /** The capstone's half-width and half-length, and how high the slabs hold it. */
  w: number; l: number; up: number;
  /** Uprights: [x, z] of each, two blocks thick outward. */
  legs: [number, number][];
}
const four = (w: number, l: number): [number, number][] => [[-w, -l], [w, -l], [-w, l], [w, l]];
const three = (w: number, l: number): [number, number][] => [[-w, -l], [w, -l], [0, l]];

const SHAPE: Record<string, Shape> = {
  maids: { slab: B.Stone, cap: B.Stone, grown: B.MossyStone, floor: B.Gravel, w: 3, l: 3, up: 4, legs: three(3, 3) },
  table: { slab: B.DeepStone, cap: B.Stone, grown: B.MossyStone, floor: B.Gravel, w: 3, l: 5, up: 3, legs: four(3, 4) },
  hearth: { slab: B.Stone, cap: B.DeepStone, grown: B.Basalt, floor: B.Ash, w: 3, l: 3, up: 4, legs: four(3, 3) },
  listeners: { slab: B.MossyStone, cap: B.Stone, grown: B.MossyCobble, floor: B.Loam, w: 3, l: 3, up: 5, legs: three(3, 3) },
  teeth: { slab: B.MossyStone, cap: B.MossyStone, grown: B.MossyCobble, floor: B.MossyCobble, w: 4, l: 3, up: 4, legs: four(4, 3) },
  lowdoor: { slab: B.Stone, cap: B.MossyStone, grown: B.Grass, floor: B.Loam, w: 3, l: 4, up: 3, legs: four(3, 4) },
  wetstone: { slab: B.MossyStone, cap: B.MossyStone, grown: B.MossyCobble, floor: B.Gravel, w: 3, l: 3, up: 4, legs: four(3, 3) },
  taxstone: { slab: B.Limestone, cap: B.Limestone, grown: B.BandedLime, floor: B.Path, w: 3, l: 3, up: 4, legs: four(3, 3) },
  aldermen: { slab: B.Limestone, cap: B.BandedLime, grown: B.Limestone, floor: B.Flagstone, w: 3, l: 3, up: 6, legs: three(3, 3) },
  oven: { slab: B.Sandstone, cap: B.Limestone, grown: B.BandedLime, floor: B.BrickPave, w: 3, l: 3, up: 3, legs: four(3, 3) },
  altar: { slab: B.Limestone, cap: B.BandedLime, grown: B.Limestone, floor: B.Limestone, w: 3, l: 4, up: 4, legs: four(3, 4) },
  shepherd: { slab: B.BandedLime, cap: B.Limestone, grown: B.Sandstone, floor: B.Gravel, w: 3, l: 5, up: 3, legs: four(3, 5) },
  highlid: { slab: B.Limestone, cap: B.Limestone, grown: B.BandedLime, floor: B.Limestone, w: 4, l: 4, up: 5, legs: four(4, 4) },
  longtable: { slab: B.Stone, cap: B.Stone, grown: B.MossyStone, floor: B.TerraBrown, w: 3, l: 6, up: 4, legs: [...four(3, 5), [-3, 0], [3, 0]] },
  cupboard: { slab: B.MossyStone, cap: B.Stone, grown: B.MossyStone, floor: B.TerraOrange, w: 3, l: 3, up: 4, legs: [...four(3, 3), [-3, 0], [3, 0], [0, -3]] },
  quiet: { slab: B.Stone, cap: B.MossyStone, grown: B.MossyCobble, floor: B.Loam, w: 3, l: 3, up: 4, legs: three(3, 3) },
  lintel: { slab: B.Basalt, cap: B.Basalt, grown: B.Tar, floor: B.Tar, w: 5, l: 2, up: 6, legs: [[-5, 0], [5, 0]] },
  sunk: { slab: B.Basalt, cap: B.DeepStone, grown: B.Tar, floor: B.DeepStone, w: 3, l: 3, up: 3, legs: four(3, 3) },
  griddle: { slab: B.Basalt, cap: B.Blackstone, grown: B.Basalt, floor: B.Emberstone, w: 5, l: 5, up: 3, legs: four(5, 5) },
  lastlid: { slab: B.Blackstone, cap: B.Basalt, grown: B.Ash, floor: B.Ash, w: 4, l: 4, up: 6, legs: three(4, 4) },
  saltoven: { slab: B.Whitestone, cap: B.Whitestone, grown: B.Sandstone, floor: B.Ash, w: 3, l: 3, up: 4, legs: four(3, 3) },
};

/** The capstone's blocks, from the floor's middle and the first block above the ground: x, y, z, block. A little out of true, the way they are. */
export function lidCap(id: string): [number, number, number, number][] {
  const S = SHAPE[id], out: [number, number, number, number][] = [], seed = id.length * 131 + id.charCodeAt(0);
  for (let x = -S.w - 1; x <= S.w + 1; x++) for (let z = -S.l - 1; z <= S.l + 1; z++) {
    const ex = Math.abs(x) - S.w, ez = Math.abs(z) - S.l;
    if (ex === 1 && ez === 1) continue;
    if ((ex === 1 || ez === 1) && hash2(x, z, seed) < 0.34) continue;                              // a chipped edge
    const b = (h: number) => (hash2(x * 3, z * 3, seed + h) < 0.32 ? S.grown : S.cap);
    out.push([x, S.up, z, b(1)]);
    if (ex < 1 && ez < 1 && !(ex === 0 && ez === 0) && hash2(x, z, seed + 7) > 0.1) out.push([x, S.up + 1, z, b(2)]);
    if (ex < -1 && ez < -1 && hash2(x, z, seed + 9) > 0.72) out.push([x, S.up + 2, z, S.grown]);
  }
  return out;
}

/** The ground laid level round each. */
export const LID_R0 = 11, LID_R1 = 20;

type Kit = { put(x: number, y: number, z: number, b: number): void; P(t: PropType, x: number, y: number, z: number, extra?: Partial<PropDesc>): void; furn(item: string, x: number, z: number, ry?: number, y?: number): void; G: number; at(x: number, z: number): number };

/** What's grown up round each of them. */
const ROUND: Record<string, (k: Kit) => void> = {
  // Nine more stones stand round it in a ring, leaning in, in bonnets of moss
  maids({ put, G, at, P }) {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, x = Math.round(Math.cos(a) * 9), z = Math.round(Math.sin(a) * 9), g = at(x, z), h = 3 + (i * 5) % 3;
      for (let y = -1; y < h; y++) put(x - (y === h - 1 ? Math.sign(x) : 0), g + y, z, y === h - 1 ? B.MossyCobble : B.Stone);
    }
    P('furn', 6, G, 0, { item: 'bones', ry: 1 } as Partial<PropDesc>);
  },
  // Laid with a boat along it, keel up, that nobody's come back for
  table({ put, G, P, at }) {
    P('boat', 8, at(8, 2) + 0.5, 2, { ry: 0.3 }); P('crate', 7, at(7, -4), -4); P('barrel', 8, at(8, -5), -5);
    for (let z = -5; z <= 5; z += 5) for (const x of [-7, 7]) if (z || x < 0) { put(x, at(x, z), z, B.Stone); put(x, at(x, z) + 1, z, B.MossyStone); }
    for (let i = 0; i < 40; i++) { const x = Math.round((hash2(i, 1, 881) - 0.5) * 22), z = Math.round((hash2(i, 2, 881) - 0.5) * 22); if (Math.hypot(x, z) > 7) put(x, at(x, z) - 1, z, B.Gravel); }
    void G;
  },
  // A driftwood fire's been lit in the lee of it every winter for longer than anyone's counted. It doesn't warm the stone.
  hearth({ put, at, P }) {
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, x = Math.round(Math.cos(a) * 7), z = Math.round(Math.sin(a) * 7); if (i % 4 !== 1) put(x, at(x, z), z, i % 3 ? B.Cobble : B.Basalt); }
    for (const [x, z] of [[8, 5], [9, 5], [10, 6], [-8, 6], [-9, 6]] as const) put(x, at(x, z), z, B.BirchLog);
    for (let i = 0; i < 26; i++) { const a = hash2(i, 3, 882) * 6.283, r = 4 + hash2(i, 4, 882) * 4, x = Math.round(Math.cos(a) * r), z = Math.round(Math.sin(a) * r); put(x, at(x, z) - 1, z, B.Ash); }
    P('smoke', 0, at(0, 0) + 1, 0);
  },
  // Six tall stones facing in, each with an ear on it
  listeners({ put, at, P }) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2, x = Math.round(Math.cos(a) * 9), z = Math.round(Math.sin(a) * 9), g = at(x, z), h = 6 + (i % 3);
      for (let y = -1; y < h; y++) put(x, g + y, z, hash2(i, y, 883) > 0.5 ? B.MossyStone : B.Stone);
      const tx = Math.round(-Math.sin(a)), tz = Math.round(Math.cos(a));
      put(x + tx, g + h - 2, z + tz, B.MossyStone); put(x + tx, g + h - 3, z + tz, B.MossyStone);
      P('furn', x - Math.round(Math.cos(a) * 2), g, z - Math.round(Math.sin(a) * 2), { item: 'mushrooms', ry: a } as Partial<PropDesc>);
    }
  },
  // A gum of moss, two rows of teeth, and one gone
  teeth({ put, at }) {
    for (const s of [-1, 1]) for (let i = -5; i <= 5; i++) {
      if (s === 1 && i === 2) continue;
      const x = i * 2, z = s * (8 - Math.round(Math.abs(i) * 0.7)), g = at(x, z), h = 1 + ((i * i + 3 * s + 9) % 3);
      for (let y = -1; y < h; y++) put(x, g + y, z, y === h - 1 ? B.Stone : B.MossyStone);
      put(x + 1, g - 1, z, B.MossyCobble); put(x, g - 1, z + s, B.MossyCobble);
    }
  },
  // Sunk in its own mound: you go down a green passage, stooping, and it's bigger inside
  lowdoor({ put, at, G, P }) {
    for (let x = -11; x <= 11; x++) for (let z = -12; z <= 9; z++) {
      const d = Math.hypot(x / 11, (z + 1) / 11), h = Math.round((1 - d * d) * 6);
      if (h < 1 || (Math.abs(x) <= 4 && z >= -5) || (Math.abs(x) <= 2 && z > 0)) continue;
      const g = Math.min(at(x, z), G);
      for (let y = 0; y < h; y++) put(x, g + y, z, y === h - 1 ? B.Grass : B.Dirt);
    }
    for (const x of [-3, 3]) for (let z = 6; z <= 8; z++) for (let y = 0; y < 3; y++) put(x, G + y, z, B.MossyStone);
    P('furn', 6, at(6, 11), 11, { item: 'mushrooms', ry: 0.4 } as Partial<PropDesc>);
  },
  // Stood in a spring that never freezes; stepping stones out to it
  wetstone({ put, at, G, P }) {
    for (let x = -10; x <= 10; x++) for (let z = -10; z <= 10; z++) {
      const d = Math.hypot(x, z) + (hash2(x, z, 884) - 0.5) * 1.4;
      if (d < 5.2 || d > 8.6) continue;
      if ((Math.abs(z) < 1 || Math.abs(x) < 1) && (x + z) % 2 === 0) { put(x, G - 1, z, B.Stone); continue; }
      for (let y = 0; y < 3; y++) put(x, G + y, z, B.Air);
      put(x, G - 1, z, B.Water); put(x, G - 2, z, B.Gravel);
    }
    for (const a of [0.7, 2.4, 4.0, 5.4]) { const x = Math.round(Math.cos(a) * 10), z = Math.round(Math.sin(a) * 10), g = at(x, z); for (let y = 0; y < 5; y++) put(x, g + y, z, B.WillowBark); for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) if (Math.abs(dx) + Math.abs(dz) < 4) { put(x + dx, g + 5, z + dz, B.BirchLeaves); if ((dx + dz) % 2) put(x + dx, g + 4, z + dz, B.BirchLeaves); } }
    P('motes', 0, G + 1, 0, { r: 7, h: 4, color: '#c8ffe0' });
  },
  // Where the Hill paid its tithe, in sacks, till there was a bank to do it in
  taxstone({ put, at, P }) {
    for (let x = -12; x <= 12; x++) for (let z = -1; z <= 1; z++) if (Math.abs(x) > 4 && hash2(x, z, 885) > 0.2) put(x, at(x, z) - 1, z, B.Path);
    for (const [x, z] of [[7, 4], [8, 4], [7, 5]] as const) P('furn', x, at(x, z), z, { item: 'crocks', ry: x } as Partial<PropDesc>);
    P('cart', 8, at(8, -4), -4, { ry: 0.5 }); P('sign', -6, at(-6, 3), 3, { ry: 0, text: 'NOTHING OWING' });
    for (const [x, z] of [[-9, -7], [9, 8]] as const) for (let y = -1; y < 3; y++) put(x, at(x, z) + y, z, y === 2 ? B.BandedLime : B.Limestone);
  },
  // Three great stones in hats, a fourth place where nobody's stood, and a ring of paving for the public
  aldermen({ put, at, P }) {
    for (const [i, a] of [0.5, 2.6, 4.7].entries()) {
      const x = Math.round(Math.cos(a) * 9), z = Math.round(Math.sin(a) * 9), g = at(x, z), h = 6 + i;
      for (let y = -1; y < h; y++) for (const dx of [0, 1]) put(x + dx, g + y, z, B.Limestone);
      for (let dx = -1; dx <= 2; dx++) for (let dz = -1; dz <= 1; dz++) put(x + dx, g + h, z + dz, B.BandedLime);
      put(x, g + h + 1, z, B.BandedLime); put(x + 1, g + h + 1, z, B.BandedLime);
    }
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, x = Math.round(Math.cos(a) * 7), z = Math.round(Math.sin(a) * 7); if (hash2(x, z, 886) > 0.25) put(x, at(x, z) - 1, z, B.Flagstone); }
    P('furn', -7, at(-7, -3), -3, { item: 'bench', ry: 1.2 } as Partial<PropDesc>);
  },
  // Somebody did bake in it once: a dome of clay on the back, and a wood stack
  oven({ put, at, G, P }) {
    for (let x = -6; x <= 6; x++) for (let z = -11; z <= -5; z++) { const d = Math.hypot(x / 6, (z + 5) / 6), h = Math.round((1 - d * d) * 5); for (let y = 0; y < h; y++) put(x, G + y, z, hash2(x + y, z, 887) > 0.3 ? B.Clay : B.TerraOrange); }
    P('woodpile', 7, at(7, 2), 2, { ry: Math.PI / 2, len: 3 }); P('furn', -7, at(-7, 3), 3, { item: 'table', ry: 0 } as Partial<PropDesc>); P('furn', -7, at(-7, 5), 5, { item: 'crocks', ry: 0 } as Partial<PropDesc>);
    P('sign', 6, at(6, 6), 6, { ry: 0, text: 'BREAD THURSDAYS' });
  },
  // Up on three broad steps, and at noon there's always one goat on top
  altar({ put, at, G, P }) {
    for (let r = 9; r >= 6; r--) for (let x = -r; x <= r; x++) for (let z = -r - 1; z <= r + 1; z++) { if (Math.max(Math.abs(x), Math.abs(z) - 1) !== r) continue; const g = Math.min(at(x, z), G); for (let y = g - 1; y < G; y++) put(x, y, z, B.BandedLime); if (r % 2 && (Math.abs(x) + Math.abs(z)) % 5 === 0) put(x, G, z, B.Limestone); }
    P('furn', 6, G, 3, { item: 'bones', ry: 0.6 } as Partial<PropDesc>); P('furn', -6, G, -2, { item: 'bones', ry: 2.2 } as Partial<PropDesc>);
  },
  // A long low bed of a stone, with a hurdle pen and somebody's blanket
  shepherd({ put, at, P }) {
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 1.6 + 0.6, x = Math.round(Math.cos(a) * 10), z = Math.round(Math.sin(a) * 10), g = at(x, z); put(x, g, z, B.Cobble); if (hash2(x, z, 888) > 0.35) put(x, g + 1, z, B.Cobble); }
    P('furn', 6, at(6, -5), -5, { item: 'rug', ry: 0.4 } as Partial<PropDesc>); P('firepit', 7, at(7, -3), -3);
  },
  // On the edge of nothing: a stair cut up to it, and four thin stones at the corners, humming when the wind's west
  highlid({ put, at, G }) {
    for (const [x, z] of [[-8, -8], [8, -8], [-8, 8], [8, 8]] as const) { const g = at(x, z); for (let y = -1; y < 9; y++) put(x, g + y, z, y % 4 === 3 ? B.BandedLime : B.Limestone); }
    for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) if (Math.max(Math.abs(x), Math.abs(z)) >= 6 && hash2(x, z, 889) > 0.3) put(x, G - 1, z, B.Limestone);
  },
  // Two capstones' worth of table, and twelve stools; the cutters eat their dinner at it
  longtable({ put, at, P }) {
    for (let i = 0; i < 6; i++) for (const x of [-7, 7]) { const z = -6 + i * 2.4 | 0; put(x, at(x, z), z, i % 2 ? B.MossyStone : B.Stone); }
    P('crate', 6, at(6, 7), 7); P('barrel', -6, at(-6, 8), 8);
  },
  // Three sides shut and one open, and shelves inside. Nobody's Nan has ever claimed it
  cupboard({ put, G, at, P }) {
    for (let y = 0; y < 4; y++) for (let i = -3; i <= 3; i++) { put(-4, G + y, i, hash2(i, y, 890) > 0.3 ? B.MossyStone : B.Stone); put(4, G + y, i, hash2(i, y, 891) > 0.3 ? B.MossyStone : B.Stone); put(i, G + y, -4, B.Stone); }
    for (const [x, z] of [[-6, 5], [6, 5]] as const) for (let y = -1; y < 2; y++) put(x, at(x, z) + y, z, B.MossyStone);
    P('crate', 5, at(5, 7), 7);
  },
  // Low stones, a wide ring, in cane that's been left standing round them out of manners
  quiet({ put, at }) {
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, x = Math.round(Math.cos(a) * 8), z = Math.round(Math.sin(a) * 8); put(x, at(x, z), z, B.MossyStone); }
    for (let x = -13; x <= 13; x++) for (let z = -13; z <= 13; z++) { const d = Math.hypot(x, z); if (d < 9.5 || d > 13 || (Math.abs(x) < 2 && z > 0) || hash2(x, z, 892) < 0.62) continue; const g = at(x, z), h = 2 + Math.floor(hash2(x, z, 893) * 2); for (let y = 0; y < h; y++) put(x, g + y, z, B.SugarCane); }
  },
  // A gate with no wall, on the edge of the tar
  lintel({ put, G, at, P }) {
    for (const s of [-1, 1]) for (let y = 0; y < 6; y++) { put(s * 6, G + y, 0, B.Basalt); put(s * 5, G + y, 1, B.Basalt); put(s * 5, G + y, -1, B.Basalt); }
    for (let x = -10; x <= 10; x++) for (let z = -10; z <= 10; z++) if (Math.hypot(x, z) < 9.5 && hash2(x, z, 894) > 0.55 && at(x, z) <= G) put(x, at(x, z) - 1, z, B.Tar);
    P('glow', 0, G + 1, 0, { r: 5, color: '#ff9a40', lit: true });
  },
  // Down to its shoulders in the Pitch, and a gangway of boards out to it
  sunk({ put, at, G, P }) {
    for (let x = -9; x <= 9; x++) for (let z = -9; z <= 9; z++) { const d = Math.hypot(x, z) + (hash2(x, z, 895) - 0.5) * 1.6; if (d > 4.6 && d < 8.8 && at(x, z) <= G + 1) { for (let y = G; y < G + 2; y++) put(x, y, z, B.Air); put(x, G - 1, z, B.Tar); } }
    for (let z = 4; z <= 11; z++) for (const x of [-1, 0, 1]) if (hash2(x, z, 896) > 0.08) put(x, G - 1, z, B.Timber);
    P('lantern', 3, at(3, 10), 10);
  },
  // Five paces across and dead flat, and hot enough on a good day to fry an egg, which has been done
  griddle({ put, at, G, P }) {
    for (let i = 0; i < 5; i++) { let x = Math.round(Math.cos(i * 1.26) * 6), z = Math.round(Math.sin(i * 1.26) * 6); for (let q = 0; q < 6; q++) { put(x, at(x, z) - 1, z, B.Emberstone); hash2(q, i, 897) > 0.5 ? (x += Math.sign(x) || 1) : (z += Math.sign(z) || 1); } }
    for (const [x, z] of [[-9, 0], [9, 2], [0, -9]] as const) { const g = at(x, z); for (let y = -1; y < 3; y++) put(x, g + y, z, B.Basalt); P('smoke', x, g + 3, z); }
    P('glow', 0, G + 0.6, 0, { r: 7, color: '#ff7a30', lit: true });
  },
  // The furthest south there is. Seven black spikes, and after them only sea
  lastlid({ put, at, P, G }) {
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.2, x = Math.round(Math.cos(a) * 10), z = Math.round(Math.sin(a) * 10), g = at(x, z), h = 4 + (i * 3) % 5; for (let y = -1; y < h; y++) { put(x - Math.round(Math.cos(a) * y * 0.2), g + y, z - Math.round(Math.sin(a) * y * 0.2), B.Blackstone); if (y < 2) put(x, g + y, z + 1, B.Basalt); } }
    P('glow', 0, G + 1, 0, { r: 6, color: '#ff8a40', lit: true });
  },
  // White as a tooth: a hundred years of salt boiled off on it, in shelves
  saltoven({ put, at, G, P }) {
    for (let r = 5; r <= 9; r++) for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2, x = Math.round(Math.cos(a) * r), z = Math.round(Math.sin(a) * r); if (hash2(x, z, 898) > 0.2 + r * 0.07) put(x, at(x, z) - 1, z, B.Whitestone); }
    for (const [x, z] of [[7, -4], [7, -5], [8, -4], [-7, 5], [-8, 5]] as const) { put(x, at(x, z), z, B.Whitestone); if (x === 7) put(x, at(x, z) + 1, z, B.Whitestone); }
    P('smoke', 0, G + 1, 0);
  },
};

/** One of them, on its ground. */
export function buildLid(O: Setter, s: Site, G: number, heightAt: (x: number, z: number) => number): void {
  const id = s.id.slice(4), S = SHAPE[id], X = Math.round(s.x), Z = Math.round(s.z), seed = id.length * 131 + id.charCodeAt(0);
  const put = (x: number, y: number, z: number, b: number) => O.set(X + x, y, Z + z, b);
  const at = (x: number, z: number) => (Math.hypot(x, z) <= LID_R0 ? G : Math.round(heightAt(X + x, Z + z)));
  const P: Kit['P'] = (t, x, y, z, extra = {}) => { s.props.push({ t, x: X + x + 0.5, y, z: Z + z + 0.5, ...extra } as PropDesc); };
  const furn: Kit['furn'] = (item, x, z, ry = 0, y = G) => P('furn', x, y, z, { item, ry } as Partial<PropDesc>);
  s.rects.push([X - 13, Z - 13, X + 13, Z + 13]);
  for (let x = -S.w - 5; x <= S.w + 5; x++) for (let z = -S.l - 5; z <= S.l + 5; z++) if (Math.hypot(x, z) < 11) for (let y = 0; y < 12; y++) put(x, G + y, z, B.Air);
  ROUND[id]({ put, P, furn, G, at });
  // The floor, and the slabs: each leans a little, and is broader at the foot
  for (let x = -S.w; x <= S.w; x++) for (let z = -S.l; z <= S.l; z++) put(x, G - 1, z, hash2(x, z, seed + 3) < 0.2 ? S.slab : S.floor);
  for (const [lx, lz] of S.legs) {
    const ox = Math.sign(lx), oz = lx === 0 ? Math.sign(lz) : 0;
    for (let y = -1; y < S.up; y++) {
      const b = () => (hash2(lx * 5 + y, lz * 5, seed + 5) < 0.3 ? S.grown : S.slab);
      put(lx, G + y, lz, b());
      const wide = lx === 0 ? [[-1, 0], [1, 0]] : [[0, lz ? -Math.sign(lz) : 1]];
      for (const [wx, wz] of wide) put(lx + wx, G + y, lz + wz, b());
      if (y < 1) put(lx + ox, G + y, lz + oz, b());
    }
  }
  for (const [x, y, z, b] of lidCap(id)) put(x, G + y, z, b);
  // The green's not far down: it shows between the floor stones, after dark
  P('glow', 0, G + 0.3, 0, { r: 3, color: '#a8ff80' });
}
