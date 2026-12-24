import { B } from './blocks';
import { hash2 } from './noise';
import type { PropDesc, PropType, Site } from './sites';

// WHAT'S BETWEEN THE TOWNS IN SERRA (owner 2026-12-03: "events, minigames, side quests and finds between places; exploring must
// pay"). Twenty-three kinds of small place, three or four to a region, each something people there would have built, left or lost.
// They're scattered by the planner (world/sites.ts, after Morrow's), a chest turns up by many of them (placeChests), the rare
// creatures lair beside them and the treasure maps are drawn round them (data/wilds.ts).
//
// A builder's frame: (0, 0) is the middle, x runs along the thing's front and z out of its front (turned a quarter at a time by
// where it stands), G is the first block above its levelled ground, and at(x, z) the first block above the land further out.

interface Setter { set(x: number, y: number, z: number, id: number): void }
export const SERRA_WAYSIDE: Record<string, string[]> = {
  shingle: ['hullhut', 'beacon', 'wreck', 'flintpit'],
  sallow: ['withyhut', 'fallenoak', 'knot'],
  hill: ['limekiln', 'arches', 'villa', 'vineshed'],
  shelves: ['goatfold', 'granary', 'rockarch'],
  cane: ['stilthouse', 'canemill', 'strangler'],
  pitch: ['derrick', 'boardwalk', 'tarhut'],
  burnt: ['columns', 'ribs', 'glasscamp'],
};

type K = {
  put(x: number, y: number, z: number, b: number): void;
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, b: number): void;
  P(t: PropType, x: number, y: number, z: number, extra?: Partial<PropDesc>): void;
  furn(item: string, x: number, z: number, ry?: number, y?: number): void;
  sign(x: number, z: number, text: string): void;
  at(x: number, z: number): number;
  /** A number from 0 to 1 that's this place's own. */
  h(n: number, m?: number): number;
  G: number;
};

const BUILD: Record<string, (k: K) => void> = {
  // ---- The Shingle Coast
  /** A boat turned over and lived in. */
  hullhut({ put, box, P, furn, h, G }) {
    const L = 5 + Math.round(h(1) * 2);
    for (let z = -L; z <= L; z++) {
      const w = Math.abs(z) > L - 2 ? 2 : 3, top = Math.abs(z) > L - 2 ? 3 : 4;
      for (let y = 0; y <= top; y++) { const r = Math.round(w * Math.sqrt(Math.max(0, 1 - (y / (top + 0.4)) ** 2))); for (const x of [-r, r]) put(x, G + y, z, (y + z) % 3 ? B.DarkPlanks : B.Planks); if (y >= top - 1) for (let x = -r; x <= r; x++) put(x, G + y, z, B.DarkPlanks); }
      put(0, G + top + 1, z, B.Timber);                                                              // the keel, for a ridge
      box(-w + 1, w - 1, -1, -1, z, z, B.Planks);
    }
    for (const x of [-2, 2]) for (let y = 0; y < 3; y++) put(x, G + y, -L, B.DarkPlanks);
    box(-1, 1, 0, 3, -L, -L, B.DarkPlanks); box(-1, 1, 0, 2, L - 1, L, B.Air); put(0, G + 3, L, B.Timber);
    furn('rug', 0, -1, h(2)); furn('stool', -1, -L + 2); furn('crocks', 1, -L + 1); P('lantern', 3, G, L + 2); P('barrel', -4, G, L - 1); P('netRack', 6, G, 0, { ry: Math.PI / 2 });
    P('smoke', 0, G + 6, -L + 2);
  },
  /** A beacon that was lit the last time a fleet came, and hasn't been since. */
  beacon({ put, box, P, furn, h, G }) {
    const H = 9 + Math.round(h(1) * 3);
    for (let y = -1; y < H; y++) { const r = y < 3 ? 3 : 2; for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { if (Math.abs(x) === r && Math.abs(z) === r) continue; put(x, G + y, z, h(x * 7 + y, z) < 0.25 ? B.MossyCobble : B.Cobble); } }
    // (a stair of stones up the outside, a block at a time, round and round)
    let a = 0; for (let y = 0; y < H; y++) { const r = y < 3 ? 4 : 3; const p = [[0, r], [1, r], [2, r], [r, 2], [r, 1], [r, 0], [r, -1], [r, -2], [2, -r], [1, -r], [0, -r], [-1, -r], [-2, -r], [-r, -2], [-r, -1], [-r, 0], [-r, 1], [-r, 2], [-2, r], [-1, r]]; const q = p[a % p.length]; put(q[0], G + y, q[1], B.Stone); if (y < 3) for (let d = 0; d < y; d++) put(q[0], G + d, q[1], B.Cobble); a++; }
    box(-1, 1, H, H, -1, 1, B.Ash); for (const [x, z] of [[-2, -1], [-2, 1], [2, -1], [2, 1], [-1, -2], [1, -2], [-1, 2], [1, 2]] as const) put(x, G + H, z, B.Cobble);
    P('woodpile', 0, G, 7, { ry: 0, len: 3 }); furn('crocks', 5, 5);
  },
  /** Somebody's ship, a long way up the beach. */
  wreck({ put, P, furn, at, h, G }) {
    const L = 9;
    for (let z = -L; z <= L; z++) {
      const t = Math.abs(z) / L, w = Math.round(4 * Math.sqrt(1 - t * t * 0.9)), g = Math.min(at(0, z), G);
      put(0, g - 1, z, B.Timber); if (z % 2 === 0) for (const s of [-1, 1]) { const hh = 2 + Math.round(h(z, s) * 4) - (s > 0 ? 1 : 0); for (let y = 0; y < hh; y++) put(s * (w + (y > 2 ? 1 : 0)), g + y, z, B.Timber); }
      if (h(z, 5) > 0.35) for (const s of [-1, 1]) if (w > 0) for (let y = 0; y < 1 + Math.round(h(z, 6 + s)); y++) put(s * w, g + y, z, B.DarkPlanks);
      if (h(z, 9) > 0.5) for (let x = 1 - w; x < w; x++) if (h(x, z) > 0.4) put(x, g - 1, z, B.Planks);
    }
    for (let y = 0; y < 6; y++) put(0, G + y, -2, B.Timber); for (let x = -2; x <= 2; x++) put(x, G + 5, -2, B.Timber);
    P('barrel', 6, at(6, 3), 3); P('crate', -6, at(-6, -4), -4); furn('bones', 2, 5, 0.6); P('sign', 7, at(7, -6), -6, { text: 'SALVAGE MINE. T. HOOK' });
  },
  /** Where flint's been dug and knapped, and the knapper's seat worn smooth. */
  flintpit({ put, P, furn, at, h, G }) {
    for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) { const d = Math.hypot(x, z) + h(x, z) * 0.8; if (d < 6) { const q = d < 2.6 ? 2 : d < 4.4 ? 1 : 0; for (let y = 0; y < q; y++) put(x, G - 1 - y, z, B.Air); put(x, G - 1 - q, z, h(x + 3, z) < 0.5 ? B.Gravel : B.Whitestone); } }
    for (let i = 0; i < 9; i++) { const a = 2.6 + i * 0.22, x = Math.round(Math.cos(a) * 8), z = Math.round(Math.sin(a) * 8), g = at(x, z); for (let y = 0; y < 3; y++) put(x, g + y, z, y === 2 && i % 2 ? B.Air : B.Hay); }
    for (let x = 6; x <= 9; x++) for (let z = 3; z <= 6; z++) { const q = 3 - Math.max(Math.abs(x - 7.5), Math.abs(z - 4.5)); for (let y = 0; y < q; y++) put(x, at(x, z) + y, z, h(x, z + y) < 0.5 ? B.Gravel : B.Cobble); }
    furn('stool', -4, -5, 0.4, at(-4, -5));
  },

  // ---- The Sallow Wood
  /** A Sallow's summer house: withies pushed in the ground in a ring and left to grow together. */
  withyhut({ put, P, furn, h, G }) {
    const R = 4;
    for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) for (let y = 0; y <= R + 1; y++) {
      const d = Math.hypot(x, z, y * 0.86); if (d > R + 0.4 || d < R - 0.75) { if (d < R - 0.75) put(x, G + y, z, B.Air); continue; }
      if (z > 1 && Math.abs(x) < 2 && y < 3) continue;
      put(x, G + y, z, (x + z + 20) % 2 === 0 ? B.WillowBark : B.BirchLeaves);
    }
    for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (Math.hypot(x, z) < 3.4) put(x, G - 1, z, h(x, z) < 0.3 ? B.MossyCobble : B.Loam);
    furn('rug', 0, -1, h(3)); furn('mushrooms', -2, -1); furn('crocks', 2, -1); P('glow', 0, G + 2, 0, { r: 4, color: '#c8ff9a', lit: true }); furn('stool', 5, 4);
  },
  /** An oak that came down before anybody was counting, and is hollow the whole way through. */
  fallenoak({ put, P, furn, at, h, G }) {
    const L = 11;
    for (let z = -L; z <= L; z++) {
      const r = 3.4 - (z + L) * 0.05, cy = G + 1.6;
      for (let x = -4; x <= 4; x++) for (let y = -2; y <= 5; y++) { const d = Math.hypot(x, G + y - cy); if (d > r) continue; if (d < r - 1.1) { if (y >= 0) put(x, G + y, z, B.Air); else put(x, G + y, z, B.Loam); continue; } put(x, G + y, z, y > 3 && h(x, z) > 0.4 ? B.MossyCobble : B.OakLog); }
      if (z % 5 === 0 && z > -L) for (let q = 0; q < 4; q++) { put(2 + q, G + 3 + q, z, B.OakLog); put(3 + q, G + 3 + q, z, B.OakLog); }
    }
    // The root-plate, stood on its edge, and the hole it came out of
    for (let x = -5; x <= 5; x++) for (let y = -1; y <= 7; y++) { const d = Math.hypot(x, y - 2.5); if (d < 5.2 && d > 2.4 && h(x, y + 40) > d * 0.13) put(x, G + y, -L - 1, h(x, y) < 0.5 ? B.Dirt : B.OakLog); }
    // (a place broken through on top lets the light in)
    for (let z = -1; z <= 1; z++) for (let x = -1; x <= 1; x++) for (let y = 3; y < 7; y++) put(x, G + y, z, B.Air);
    for (const z of [-7, -3, 4, 8]) furn('mushrooms', z % 2 ? 1 : -1, z, z); P('glow', 0, G + 1, -5, { r: 4, color: '#a8e0a0', lit: true }); void at;
  },
  /** Eight saplings, bent over and tied in a knot by somebody when they were small. They're not small now. */
  knot({ put, P, furn, h, G }) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2; for (let y = -1; y < 11; y++) { const r = y < 4 ? 7 : 7 * Math.cos(((y - 4) / 7) * 1.35); const tw = a + Math.max(0, y - 6) * 0.16; put(Math.round(Math.cos(tw) * r), G + y, Math.round(Math.sin(tw) * r), y % 4 === 3 ? B.CarvedBark : B.WillowBark); }
    }
    for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) for (let y = 10; y < 13; y++) if (Math.hypot(x, z, (y - 11) * 1.6) < 4.2 && h(x * 3 + y, z) > 0.18) put(x, G + y, z, B.BirchLeaves);
    for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) put(x, G - 1, z, B.MossyStone); put(0, G, 0, B.MossyStone); furn('offering', 0, 2); P('motes', 0, G + 2, 0, { r: 6, h: 6, color: '#e8ffb0' }); furn('mushrooms', -5, 2, 1); furn('mushrooms', 4, -4, 2);
  },

  // ---- The Hill Country
  /** A lime kiln, cold: a stone pot as tall as a house with a mouth at the bottom to draw it by. */
  limekiln({ put, box, P, furn, h, G }) {
    for (let y = -1; y < 9; y++) { const r = 5.2 - y * 0.18; for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) { const d = Math.hypot(x, z); if (d > r) continue; if (d < 2.4) { if (y >= 0) put(x, G + y, z, B.Air); else put(x, G + y, z, B.Ash); continue; } put(x, G + y, z, d < 3.4 ? B.RedBrick : h(x * 5 + y, z) < 0.3 ? B.BandedLime : B.Limestone); } }
    box(-1, 1, 0, 2, 2, 6, B.Air); put(-1, G + 2, 5, B.RedBrick); put(1, G + 2, 5, B.RedBrick); box(-1, 1, -1, -1, 2, 7, B.Ash);
    // The ramp the carts went up to tip the stone in
    for (let i = 0; i < 9; i++) for (const x of [-1, 0, 1]) for (let y = -1; y <= i - 1; y++) put(x, G + y, -14 + i, y === i - 1 ? B.Path : B.Limestone);
    P('woodpile', 6, G, 5, { ry: Math.PI / 2, len: 3 }); P('cart', -7, G, 5, { ry: 0.6 }); furn('crocks', 3, 7);
  },
  /** The old water: three arches of an aqueduct that went from somewhere to somewhere. */
  arches({ put, P, furn, h, G, at }) {
    for (let i = -2; i <= 1; i++) { const x0 = i * 7 + 3, top = i === 1 ? 4 + Math.round(h(1) * 3) : 11; for (let x = x0 - 1; x <= x0 + 1; x++) for (let z = -1; z <= 1; z++) for (let y = -2; y < top; y++) put(x, G + y, z, y % 4 === 3 ? B.RedBrick : B.Limestone); }
    for (let i = -2; i < 1; i++) { if (i === 0) continue; const c = i * 7 + 6.5; for (let x = i * 7 + 5; x <= i * 7 + 8; x++) for (let z = -1; z <= 1; z++) for (let y = 7; y < 11; y++) if (Math.hypot((x - c), (y - 7) * 0.9) > 2.1) put(x, G + y, z, y > 9 ? B.Limestone : B.RedBrick); }
    for (let x = -12; x <= 4; x++) if (x < -3 || h(x, 3) > 0.4) for (const z of [-1, 1]) if (x < 1) put(x, G + 11, z, B.Limestone);
    for (let i = 0; i < 16; i++) { const x = Math.round(4 + h(i, 4) * 10), z = Math.round((h(i, 5) - 0.5) * 9); put(x, at(x, z), z, h(i, 6) < 0.5 ? B.Limestone : B.RedBrick); }
    P('planter', -4, G, 3); furn('bench', -1, 4, 0);
  },
  /** Somebody important's summer villa, some while ago. The floor's the best of it. */
  villa({ put, P, furn, h, G }) {
    for (let x = -7; x <= 7; x++) for (let z = -6; z <= 6; z++) {
      const edge = Math.abs(x) === 7 || Math.abs(z) === 6, d = Math.max(Math.abs(x) - 1, Math.abs(z));
      put(x, G - 1, z, edge ? B.Limestone : d < 4 ? (d === 3 ? B.RedBrick : h(x, z) < 0.12 ? B.Dirt : B.Mosaic) : h(x, z) < 0.3 ? B.Dirt : B.Flagstone);
      if (edge && !(z === 6 && Math.abs(x) < 2)) { const hh = Math.round(h(Math.floor(x / 3), Math.floor(z / 3) + 9) * 4); for (let y = 0; y < hh; y++) put(x, G + y, z, y === hh - 1 && hh > 2 ? B.RosePlaster : B.OchrePlaster); }
    }
    for (const [x, z] of [[-4, -3], [4, -3], [-4, 3], [4, 3], [0, -3]] as const) { const hh = 1 + Math.round(h(x, z + 3) * 5); for (let y = 0; y < hh; y++) put(x, G + y, z, B.Whitestone); if (hh === 6) put(x, G + 6, z, B.CarvedStone); }
    P('planter', -9, G, 0); P('statue', 0, G, 0); furn('crocks', 5, -4);
  },
  /** A vine-watcher's box on legs, and a few rows still in fruit for whoever's by. */
  vineshed({ put, box, P, furn, G, at }) {
    for (const x of [-2, 2]) for (const z of [-2, 2]) for (let y = -1; y < 7; y++) put(x, G + y, z, B.Timber);
    box(-2, 2, 3, 3, -2, 2, B.Planks); for (let x = -2; x <= 2; x++) for (const z of [-2, 2]) if (z < 0 || Math.abs(x) === 2) put(x, G + 4, z, B.Planks); for (const x of [-2, 2]) for (let z = -1; z <= 1; z++) put(x, G + 4, z, B.Planks);
    for (let y = 0; y < 3; y++) box(-3 + y, 3 - y, 7 + y, 7 + y, -3 + y, 3 - y, B.Thatch);
    for (let i = 0; i < 4; i++) box(0, 0, 0, i - 1, 6 - i, 6 - i, B.Planks);                             // steps up to it
    for (const x of [-9, -6, 6, 9]) for (let z = -6; z <= 6; z++) { const g = at(x, z); if (z % 3 === 0) { put(x, g, z, B.Timber); put(x, g + 1, z, B.Timber); } else { put(x, g + 1, z, B.OakLeaves); if (z % 2) put(x, g, z, B.OakLeaves); } }
    furn('stool', 0, 0, 0, G + 4); P('barrel', 3, G, 4);
  },

  // ---- The Shelves
  /** A round fold in dry stone, with the goat-boy's hut built into the wall of it. */
  goatfold({ put, P, furn, at, h, G }) {
    for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI * 2, x = Math.round(Math.cos(a) * 9), z = Math.round(Math.sin(a) * 9); if (z > 7 && Math.abs(x) < 3) continue; const g = at(x, z); for (let y = -1; y < 2; y++) if (y < 1 || h(x, z) > 0.25) put(x, g + y, z, B.Limestone); }
    for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) for (let y = 0; y < 7; y++) { const r = y < 3 ? 3.6 : 3.6 - (y - 2) * 0.8, d = Math.hypot(x, z); if (d > r || r <= 0) continue; if (d < r - 1.1 && y < 5) { put(x, G + y, z - 6, B.Air); continue; } if (z > 1 && Math.abs(x) < 1 && y < 2) { put(x, G + y, z - 6, B.Air); continue; } put(x, G + y, z - 6, h(x + y, z) < 0.3 ? B.BandedLime : B.Limestone); }
    furn('rug', 0, -6, 0.5); P('trough', 4, G, 1, { ry: 0.4 }); P('firepit', -3, G, 1); furn('hurdle', 0, 9, 0, at(0, 9));
  },
  /** A granary on staddles: stone mushrooms, so the mice can't get up. The mice have a ladder now. */
  granary({ put, box, P, furn, G }) {
    for (const x of [-3, 0, 3]) for (const z of [-4, 0, 4]) { put(x, G, z, B.Limestone); put(x, G + 1, z, B.BandedLime); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (Math.abs(x + dx) < 5) put(x + dx, G + 1, z + dz, B.BandedLime); }
    box(-4, 4, 2, 2, -5, 5, B.Planks); for (let y = 3; y < 7; y++) { box(-4, 4, y, y, -5, -5, B.DarkPlanks); box(-4, 4, y, y, 5, 5, B.DarkPlanks); box(-4, -4, y, y, -5, 5, B.DarkPlanks); box(4, 4, y, y, -5, 5, B.DarkPlanks); box(-3, 3, y, y, -4, 4, B.Air); }
    for (let i = 0; i < 5; i++) box(-5 + i, 5 - i, 7 + i, 7 + i, -6, 6, B.Thatch);
    box(0, 0, 3, 4, 5, 5, B.Air); for (let i = 0; i < 3; i++) box(-1, 1, 0, 2 - i, 6 + i, 6 + i, B.Planks);
    box(-3, -1, 3, 4, -4, -1, B.Hay); furn('crocks', 2, -3, 0, G + 3); P('lantern', 3, G, 8);
  },
  /** A bridge the river left when it went. */
  rockarch({ put, P, furn, at, h, G }) {
    for (let x = -10; x <= 10; x++) for (let z = -3; z <= 3; z++) {
      const crown = 9 - Math.pow(Math.abs(x) / 10, 2.4) * 5 + h(x, z) * 0.9 - Math.abs(z) * 0.5, under = Math.abs(x) < 6 ? 6.4 * Math.sqrt(1 - (x / 6) ** 2) : -3, g = Math.min(at(x, z), G);
      if (Math.abs(z) > 2 + h(x, 7)) continue;
      for (let y = g - 1; y < G + crown; y++) if (y - G >= under) put(x, y, z, ['Limestone', 'BandedLime', 'Sandstone'][Math.floor((y + h(x, 3) * 1.4) / 2) % 3] === 'Limestone' ? B.Limestone : Math.floor(y / 2) % 3 === 1 ? B.BandedLime : B.Sandstone);
    }
    furn('bones', 2, 4, 1); P('firepit', -1, G, 5); furn('offering', -3, 1);
  },

  // ---- The Cane Coast
  /** A cutter's house on legs, for when the river comes to call. */
  stilthouse({ put, box, P, furn, G }) {
    for (const x of [-4, 0, 4]) for (const z of [-3, 3]) for (let y = -1; y < 3; y++) put(x, G + y, z, B.Timber);
    box(-4, 4, 3, 3, -3, 5, B.Planks); for (let y = 4; y < 7; y++) { box(-4, 4, y, y, -3, -3, B.Bamboo); box(-4, 4, y, y, 3, 3, B.Bamboo); box(-4, -4, y, y, -3, 3, B.Bamboo); box(4, 4, y, y, -3, 3, B.Bamboo); }
    for (const [x, z] of [[-4, -3], [4, -3], [-4, 3], [4, 3]] as const) for (let y = 4; y < 7; y++) put(x, G + y, z, B.Timber);
    box(-1, 0, 4, 5, 3, 3, B.Air); for (const x of [-3, 3]) put(x, G + 5, 3, B.Air); for (const x of [-4, 4]) put(x, G + 5, 0, B.Air);
    P('roof', 0.5, G + 7, 0.5, { len: 11, span: 9, rise: 3.2, ry: 0, mat: 'thatch' } as Partial<PropDesc>);
    for (let i = 0; i < 4; i++) box(-1, 1, 0, 3 - i, 6 + i, 6 + i, B.Planks);
    furn('bed', -2, -1, 0, G + 4); furn('table', 2, -1, 0, G + 4); furn('crocks', 3, 1, 0, G + 4); P('boat', 7, G + 0.4, 1, { ry: 0 }); P('lantern', 4, G, 7);
  },
  /** A cane mill you walk a bullock round. The bullock's retired. */
  canemill({ put, box, P, furn, h, G }) {
    for (let i = 0; i < 44; i++) { const a = (i / 44) * Math.PI * 2; for (const r of [6, 7]) put(Math.round(Math.cos(a) * r), G - 1, Math.round(Math.sin(a) * r), B.Dirt); }
    box(-2, 2, -1, 0, -1, 1, B.Stone); for (const x of [-1, 0, 1]) for (let y = 1; y < 4; y++) put(x, G + y, 0, B.OakLog); for (const x of [-2, 2]) for (let y = 1; y < 5; y++) put(x, G + y, 0, B.Timber); box(-2, 2, 4, 4, 0, 0, B.Timber); put(0, G + 5, 0, B.Timber);
    for (let i = 0; i < 8; i++) put(i, G + 6 - Math.floor(i / 2), 0, B.Timber);
    for (let x = -11; x <= -9; x++) for (let z = -4; z <= 3; z++) for (let y = 0; y < 2 + Math.round(h(x, z)); y++) put(x, G + y, z, B.SugarCane);
    P('barrel', 3, G, 3); furn('crocks', -3, 2); P('firepit', 9, G, -5); furn('stool', 9, -2);
  },
  /** A strangler fig. There was a tree in the middle of it once, and now there's a room. */
  strangler({ put, P, furn, h, G }) {
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; for (let y = -1; y < 15; y++) { const r = 3.3 + Math.max(0, 3 - y) * 0.9 + Math.max(0, y - 11) * 0.9, tw = a + y * 0.09; if (i === 3 && y < 4) continue; put(Math.round(Math.cos(tw) * r), G + y, Math.round(Math.sin(tw) * r), y < 2 && h(i, y) < 0.4 ? B.MossyCobble : B.OakLog); if (y > 3 && y % 3 === i % 3) put(Math.round(Math.cos(tw + 0.26) * r), G + y, Math.round(Math.sin(tw + 0.26) * r), B.OakLog); } }
    for (let x = -9; x <= 9; x++) for (let z = -9; z <= 9; z++) for (let y = 12; y < 18; y++) { const d = Math.hypot(x, z, (y - 13) * 1.9); if (d < 9 && d > 3 && h(x + y * 3, z) > 0.22) put(x, G + y, z, B.OakLeaves); }
    for (let i = 0; i < 16; i++) { const x = Math.round((h(i, 1) - 0.5) * 15), z = Math.round((h(i, 2) - 0.5) * 15); if (Math.hypot(x, z) < 5) continue; for (let y = 12; y > 12 - 3 - h(i, 3) * 6; y--) put(x, G + y, z, B.OakLeaves); }
    for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) put(x, G - 1, z, B.Loam);
    furn('offering', 0, -1); furn('candles', 1, 0); P('glow', 0, G + 2, 0, { r: 4, color: '#ffc880', lit: true });
  },

  // ---- The Pitch
  /** One of the Corvo's borings: a tower, a pipe, and nobody on shift. */
  derrick({ put, box, P, furn, sign, h, G }) {
    for (let y = -1; y < 13; y++) { const r = Math.round(4 - y * 0.24); for (const [x, z] of [[-r, -r], [r, -r], [-r, r], [r, r]]) put(x, G + y, z, B.Timber); if (y % 4 === 3) for (let q = -r; q <= r; q++) for (const [x, z] of [[q, -r], [q, r], [-r, q], [r, q]]) put(x, G + y, z, B.Timber); }
    box(-1, 1, 13, 13, -1, 1, B.DarkPlanks); for (let y = -1; y < 13; y++) put(0, G + y, 0, B.PipeIron);
    for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (Math.hypot(x, z) < 3.4 + h(x, z)) put(x, G - 1, z, h(x, z) < 0.4 ? B.TarWet : B.Tar);
    for (let x = 1; x < 9; x++) put(x, G, -5, B.PipeIron); P('barrel', 5, G, 4); P('barrel', 6, G, 3); P('crate', -6, G, 2); P('lantern', 5, G, 7); furn('stool', -5, 5); sign(-3, 7, `BORING No. ${3 + Math.floor(h(8) * 40)}`);
  },
  /** A road of boards somebody laid across the tar, as far as they'd got. */
  boardwalk({ put, P, furn, h, G }) {
    for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) if (Math.hypot(x, z) + h(x, z) * 1.6 < 8.6) put(x, G - 1, z, h(x, z + 4) < 0.25 ? B.TarWet : B.Tar);
    for (let z = 10; z > -4; z--) for (const x of [-1, 0, 1]) if (z > 0 || h(x, z) > 0.3) put(x, G - 1, z, B.Planks);
    // What went in: a cart to its axles, a mast, and the top of somebody's chimney
    P('cart', 4, G, -2, { ry: 0.9 }); for (let y = 0; y < 5; y++) put(-5, G + y, -3, B.Timber); for (let x = -7; x <= -3; x++) put(x, G + 3, -3, B.Timber);
    for (const [x, z] of [[3, 4], [4, 4], [3, 5], [4, 5]] as const) { put(x, G, z, B.RedBrick); if (x === 3) put(x, G + 1, z, B.RedBrick); }
    P('lantern', 2, G, 10); furn('bones', -3, 3, 1.2);
  },
  /** A tar-boiler's hut, black from the ground up. The door's shut, and there's smoke. */
  tarhut({ put, box, P, furn, G }) {
    box(-3, 3, -1, -1, -3, 3, B.DarkPlanks); for (let y = 0; y < 4; y++) { box(-3, 3, y, y, -3, -3, B.DarkPlanks); box(-3, 3, y, y, 3, 3, B.DarkPlanks); box(-3, -3, y, y, -3, 3, B.DarkPlanks); box(3, 3, y, y, -3, 3, B.DarkPlanks); }
    for (let i = 0; i < 4; i++) box(-4 + i, 4 - i, 4 + i, 4 + i, -4, 4, B.Tar); box(0, 0, 0, 1, 3, 3, B.Air); put(-2, G + 1, 3, B.Air); put(3, G + 1, 0, B.Air); for (let y = 0; y < 9; y++) put(-2, G + y, -3, B.RedBrick); P('smoke', -2, G + 9.2, -3);
    furn('rug', 0, 0, 0.2); furn('crocks', 2, -2); furn('stool', -1, -1);
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; put(8 + Math.round(Math.cos(a) * 2.4), G, Math.round(Math.sin(a) * 2.4), B.Cobble); } box(7, 9, -1, -1, -1, 1, B.TarWet); P('glow', 8, G + 0.6, 0, { r: 4, color: '#ff9a40', lit: true }); P('barrel', 5, G, 4); P('barrel', 6, G, 5); P('barrel', 5, G, 6);
  },

  // ---- The Burnt Reach
  /** Black rock that cooled in pillars, six-sided and very neat, round a hole that's still thinking about it. */
  columns({ put, P, at, h, G }) {
    for (let x = -10; x <= 10; x++) for (let z = -10; z <= 10; z++) { const cx = Math.floor((x + (Math.floor(z / 2) & 1)) / 2), cz = Math.floor(z / 2), d = Math.hypot(x, z); if (d < 3.4) { put(x, G - 1, z, h(x, z) < 0.5 ? B.Emberstone : B.Basalt); continue; } if (d > 10.4 || (Math.abs(x) < 3 && z > 0)) continue; const t = Math.round((1 - Math.abs(d - 6.5) / 4.4) * 8 * (0.45 + h(cx + 50, cz) * 0.7)); for (let y = -1; y < t; y++) put(x, Math.min(at(x, z), G) + y, z, y === t - 1 ? B.Basalt : B.Blackstone); }
    P('glow', 0, G + 0.6, 0, { r: 6, color: '#ff7a30', lit: true }); P('smoke', 0, G, 0);
  },
  /** What's left of something with wings. It lay down facing north. */
  ribs({ put, P, furn, at, G, h }) {
    for (let z = -10; z <= 10; z++) { const g = at(0, z); put(0, g - 1, z, B.BoneWall); if (z % 2 === 0) put(0, g, z, B.BoneWall); }
    for (let i = 0; i < 6; i++) { const z = -6 + i * 2.4 | 0, R = 6 - Math.abs(i - 2) * 0.7, top = 7 - Math.abs(i - 2) * 0.8; for (const s of [-1, 1]) { if (i === 4 && s > 0) continue; for (let q = 0; q <= 16; q++) { const a = (q / 16) * Math.PI * 0.82; put(s * Math.round(Math.sin(a) * R), G + Math.round((1 - Math.cos(a)) * top * 0.62), z, B.BoneWall); } } }
    // The skull, with its chin on the ground
    for (let x = -2; x <= 2; x++) for (let y = 0; y < 4; y++) for (let z = -15; z <= -11; z++) { if (y > 2 && z < -13) continue; if (Math.abs(x) === 1 && y === 2 && z === -12) continue; if (y === 1 && z < -12 && Math.abs(x) < 2) continue; put(x, at(0, -12) + y, z, B.BoneWall); }
    furn('bones', 4, 6, 0.4); furn('bones', -5, 8, 2); if (h(1) > 0.5) P('tent', 7, at(7, 5), 5, { ry: 1.2, color: '#a87a4a' } as Partial<PropDesc>);
  },
  /** Glass thieves' camp: a furnace knocked up out of basalt, and a great many bottles. */
  glasscamp({ put, box, P, furn, h, G }) {
    for (let y = 0; y < 5; y++) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) { const d = Math.hypot(x, z); if (d > 2.6 - y * 0.25) continue; put(x, G + y, z - 4, d < 1.2 && y < 3 ? B.Emberstone : B.Basalt); }
    put(0, G, -2, B.Air); put(0, G + 1, -2, B.Air); P('smoke', 0, G + 5.2, -4); P('glow', 0, G + 1, -1, { r: 6, color: '#ff8a30', lit: true });
    for (let i = 0; i < 3; i++) { const x = -6 + i, b = [B.BottleGreen, B.BottleAmber, B.SeaGlass][i]; box(x, x, 0, 1 + (i % 2), 0, 2, b); }
    P('tent', 6, G, 1, { ry: -1.2, color: '#5a3a2e' } as Partial<PropDesc>); P('tent', 4, G, 6, { ry: -2.2, color: '#8a6a4a' } as Partial<PropDesc>); P('crate', -5, G, 5); P('crate', -4, G, 6); furn('stool', 2, 0); furn('bench', -1, 3, h(2));
  },
};

export function buildWayside(O: Setter, s: Site, kind: string, G: number, heightAt: (x: number, z: number) => number): void {
  const X = Math.round(s.x), Z = Math.round(s.z), q = Math.floor(hash2(X, Z, 961) * 4);
  // (a quarter-turn: x and z of its frame to the world's)
  const R = (x: number, z: number): [number, number] => (q === 0 ? [x, z] : q === 1 ? [-z, x] : q === 2 ? [-x, -z] : [z, -x]);
  const put: K['put'] = (x, y, z, b) => { const [a, c] = R(Math.round(x), Math.round(z)); O.set(X + a, y, Z + c, b); };
  const P: K['P'] = (t, x, y, z, extra = {}) => { const [a, c] = R(x, z), ry = (extra.ry ?? 0) - q * Math.PI / 2; s.props.push({ t, x: X + a + 0.5, y, z: Z + c + 0.5, ...extra, ry } as PropDesc); };
  s.r = 60; s.rects.push([X - 11, Z - 11, X + 11, Z + 11]);
  for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) for (let y = 0; y < 12; y++) put(x, G + y, z, B.Air);
  BUILD[kind]({
    put, P, G,
    box: (x0, x1, y0, y1, z0, z1, b) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) put(x, G + y, z, b); },
    furn: (item, x, z, ry = 0, y = G) => P('furn', x, y, z, { item, ry } as Partial<PropDesc>),
    sign: (x, z, text) => P('sign', x, G, z, { text }),
    at: (x, z) => { const [a, c] = R(Math.round(x), Math.round(z)); return Math.hypot(x, z) <= 8 ? G : Math.round(heightAt(X + a, Z + c)); },
    h: (n, m = 0) => hash2(X + n * 13, Z + m * 17, 963),
  });
}
