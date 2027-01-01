import { B, isSolid, isLeaves, isLog } from './blocks';

// The streamed continent. Chunks are 32 x SY x 32 columns held sparsely: only chunks near the
// player exist in memory. Unloaded space reads as air above sea level and stone below, which
// is only ever seen by entities far outside the loaded radius.

/**
 * The world is two squares side by side. The Counties' spans WMIN..WMAX blocks on both axes: the
 * heartland (the old 0..2048 square and the land grown past its edges), the outer lands across the
 * sound, and the sea all round. Morrow's lies east of it, WMAX..WMAX_X along x (world/morrow.ts), the
 * open sea between the two coasts. Coordinates can be negative.
 */
// (-3584 since 2026-11-05: 1280 blocks more of open sea to the west and north, for Verandah, the owner's
// Minecraft town, west of the Counties as they wanted it. The Counties' own edge stays at -2304: terrain.ts EDGE0)
export const WMIN = -3584;
export const WMAX = 4096;
export const WSIZE = WMAX - WMIN;
/** The east edge of Morrow's square, the far end of the world along x. */
export const WMAX_X = WMAX + WSIZE;
/** The south edge of Serra's square (world/serra.ts), south of the Counties' under the same x: the far end of the world along z. */
export const WMAX_Z = WMAX + WSIZE;
/** The world's squares by their north-west corners: 0 the Counties', 1 Morrow's to the east, 2 Serra's to the south. */
export const SQUARES: [number, number][] = [[WMIN, WMIN], [WMAX, WMIN], [WMIN, WMAX]];
export type SquareId = 0 | 1 | 2;
/** Which square a point of the world is in. */
export const squareAt = (x: number, z: number): SquareId => (z >= WMAX ? 2 : x >= WMAX ? 1 : 0);
/** Blocks to a pixel of the explored map (one picture of the whole world, kept in memory). */
export const MAP_SCALE = 2;
/** Upper bounds (exclusive) on x and z. */
export const WX = WMAX;
export const WZ = WMAX;
// (112: room over the sea for the owner's Minecraft port town, whose king's house stands 88 blocks over it: world/mcland.ts)
export const SY = 112;
/**
 * The world's floor (owner 2026-11-12: the Verandah quarry "as deep as it is in the Minecraft world", whose floor is 19
 * blocks under what was the world's foot). Heights run MINY..SY-1; a chunk stores SPAN rows, row 0 being MINY. Below
 * 0 the world is rock except where something is dug into it (world/mcland.ts, the quarry).
 */
export const MINY = -24;
export const SPAN = SY - MINY;
/** The height the Counties and Morrow were built to (the world's ceiling before Verandah): what the builders measure from, so nothing that stood stands any taller. */
export const BUILD_SY = 96;
export const CHUNK = 32;
export const CMIN = WMIN / CHUNK;
export const CMAX = WMAX / CHUNK;
export const CSPAN = CMAX - CMIN;
export const WATER_LEVEL = 16;
export const CHUNK_VOL = CHUNK * CHUNK * SPAN;
/** The rows of a chunk under height 0, all rock to begin with. */
export const BASEMENT = CHUNK * CHUNK * -MINY;

/** Morrow's square's chunks come after the Counties' (whose keys are as they always were: saves keep them), and Serra's after Morrow's. */
const MORROW_KEYS = CSPAN * CSPAN, SERRA_KEYS = 2 * CSPAN * CSPAN;
export const CMAX_X = WMAX_X / CHUNK;
export const CMAX_Z = WMAX_Z / CHUNK;
export const chunkKey = (cx: number, cz: number) => (cz >= CMAX ? SERRA_KEYS + (cx - CMIN) + (cz - CMAX) * CSPAN : cx < CMAX ? (cx - CMIN) + (cz - CMIN) * CSPAN : MORROW_KEYS + (cx - CMAX) + (cz - CMIN) * CSPAN);
export const keyChunk = (key: number): [number, number] => (key >= SERRA_KEYS ? [((key - SERRA_KEYS) % CSPAN) + CMIN, Math.floor((key - SERRA_KEYS) / CSPAN) + CMAX]
  : key < MORROW_KEYS ? [(key % CSPAN) + CMIN, Math.floor(key / CSPAN) + CMIN] : [((key - MORROW_KEYS) % CSPAN) + CMAX, Math.floor((key - MORROW_KEYS) / CSPAN) + CMIN]);
/** In the world: the Counties' and Morrow's squares side by side, and Serra's under the Counties'. */
export const inWorld = (x: number, z: number) => x >= WMIN && z >= WMIN && (z < WMAX ? x < WMAX_X : x < WMAX && z < WMAX_Z);
export const chunkInWorld = (cx: number, cz: number) => cx >= CMIN && cz >= CMIN && (cz < CMAX ? cx < CMAX_X : cx < CMAX && cz < CMAX_Z);
/** Chunk keys saved before the world grew past 0 (a 64-chunk square from the origin). */
export const legacyChunkKey = (key: number) => chunkKey(key % 64, Math.floor(key / 64));
/** Chunk keys saved before the outer lands (the world was -384..2432: chunks -12..76, 88 a row). */
export const v2ChunkKey = (key: number) => chunkKey((key % 88) - 12, Math.floor(key / 88) - 12);
/** Chunk keys saved while the world began at -2304 (chunks -72..128, 200 a row; Morrow's keys after 40000). */
export const v3ChunkKey = (key: number) => (key < 40000 ? chunkKey((key % 200) - 72, Math.floor(key / 200) - 72) : chunkKey(((key - 40000) % 200) + 128, Math.floor((key - 40000) / 200) - 72));
export const localIdx = (lx: number, y: number, lz: number) => lx + CHUNK * (lz + CHUNK * (y - MINY));
/** The height a chunk's index stands at. */
export const idxY = (li: number) => Math.floor(li / (CHUNK * CHUNK)) + MINY;

export interface RayHit {
  x: number;
  y: number;
  z: number;
  id: number;
  nx: number;
  ny: number;
  nz: number;
  distance: number;
}

export class VoxelWorld {
  readonly chunks = new Map<number, Uint8Array>();
  /** Shaped cells (world/shapes.ts) by chunk: data index -> shape. A cell that changes loses its shape. */
  readonly shapes = new Map<number, Map<number, number>>();
  readonly dirty = new Set<number>();
  private listeners: ((cx: number, cz: number) => void)[] = [];

  inBounds(x: number, y: number, z: number): boolean {
    return y >= MINY && y < SY && inWorld(x, z);
  }

  chunkAt(x: number, z: number): Uint8Array | undefined {
    return this.chunks.get(chunkKey(Math.floor(x) >> 5, Math.floor(z) >> 5));
  }

  isLoaded(x: number, z: number): boolean {
    if (!inWorld(x, z)) return false;
    return this.chunks.has(chunkKey(Math.floor(x) >> 5, Math.floor(z) >> 5));
  }

  /**
   * Cells laid over the world that only footing, blows and lookups feel, and nothing draws: two ships' decks while
   * they're lashed together out at sea (game/Boarding.ts). Null nearly always.
   */
  over: Map<number, number> | null = null;
  readonly overKey = (x: number, y: number, z: number) => ((x + 8192) * 32768 + (z + 8192)) * 256 + (y - MINY);

  get(x: number, y: number, z: number): number {
    if (this.over) { const o = this.over.get(this.overKey(x, y, z)); if (o !== undefined) return o; }
    if (!inWorld(x, z)) return B.Stone; // walls of the world
    if (y < MINY) return B.Stone;
    if (y >= SY) return B.Air;
    const c = this.chunks.get(chunkKey(x >> 5, z >> 5));
    if (!c) return y < WATER_LEVEL - 4 ? B.Stone : B.Air;
    return c[(x & 31) + CHUNK * ((z & 31) + CHUNK * (y - MINY))];
  }

  /** Raw write with no remesh bookkeeping (used while assembling chunks). */
  put(x: number, y: number, z: number, id: number): void {
    if (!this.inBounds(x, y, z)) return;
    const c = this.chunks.get(chunkKey(x >> 5, z >> 5));
    if (c) c[(x & 31) + CHUNK * ((z & 31) + CHUNK * (y - MINY))] = id;
  }

  /** Runtime edit: marks the owning chunk and any touching neighbours for remeshing. */
  set(x: number, y: number, z: number, id: number): void {
    if (!this.inBounds(x, y, z)) return;
    const c = this.chunks.get(chunkKey(x >> 5, z >> 5));
    if (!c) return;
    const i = (x & 31) + CHUNK * ((z & 31) + CHUNK * (y - MINY));
    if (c[i] === id) return;
    c[i] = id;
    const cx = x >> 5, cz = z >> 5;
    this.shapes.get(chunkKey(cx, cz))?.delete(i);
    this.markDirty(cx, cz);
    const lx = x & 31, lz = z & 31;
    if (lx === 0) this.markDirty(cx - 1, cz);
    if (lx === 31) this.markDirty(cx + 1, cz);
    if (lz === 0) this.markDirty(cx, cz - 1);
    if (lz === 31) this.markDirty(cx, cz + 1);
    if (lx === 0 && lz === 0) this.markDirty(cx - 1, cz - 1);
    if (lx === 31 && lz === 31) this.markDirty(cx + 1, cz + 1);
    if (lx === 0 && lz === 31) this.markDirty(cx - 1, cz + 1);
    if (lx === 31 && lz === 0) this.markDirty(cx + 1, cz - 1);
  }

  markDirty(cx: number, cz: number): void {
    if (!chunkInWorld(cx, cz)) return;
    if (this.chunks.has(chunkKey(cx, cz))) this.dirty.add(chunkKey(cx, cz));
  }

  onRemesh(fn: (cx: number, cz: number) => void): void {
    this.listeners.push(fn);
  }

  flush(max = 4): void {
    let n = 0;
    for (const key of this.dirty) {
      this.dirty.delete(key);
      const [cx, cz] = keyChunk(key);
      for (const fn of this.listeners) fn(cx, cz);
      if (++n >= max) break;
    }
  }

  solidAt(x: number, y: number, z: number): boolean {
    return isSolid(this.get(Math.floor(x), Math.floor(y), Math.floor(z)));
  }

  /** Highest solid block y (top face at y+1), or -1. */
  topSolid(x: number, z: number, from = SY - 1): number {
    const ix = Math.floor(x), iz = Math.floor(z);
    if (!inWorld(ix, iz)) return 0;
    const c = this.chunks.get(chunkKey(ix >> 5, iz >> 5));
    if (!c) return -1;
    const base = (ix & 31) + CHUNK * (iz & 31);
    for (let y = Math.min(from, SY - 1); y >= MINY; y--) {
      const id = c[base + CHUNK * CHUNK * (y - MINY)];
      if (id !== B.Air && id !== B.Water && isSolid(id)) return y;
    }
    return -1;
  }

  /** Ground height under a point, searching down from a given height (handles caves and bridges). */
  /** The land's top at (x, z): the highest solid block that isn't a tree (leaves and trunks are looked through). For where creatures stand. */
  landTop(x: number, z: number): number {
    let y = this.topSolid(x, z);
    const ix = Math.floor(x), iz = Math.floor(z);
    const tree = (id: number) => isLeaves(id) || isLog(id);
    if (y < 0 || !tree(this.get(ix, y, iz))) return y;
    while (y > 1 && (tree(this.get(ix, y, iz)) || !isSolid(this.get(ix, y, iz)))) y--;
    return y;
  }

  groundBelow(x: number, y: number, z: number, throughLeaves = false): number {
    const ix = Math.floor(x), iz = Math.floor(z);
    for (let yy = Math.min(SY - 1, Math.floor(y)); yy >= MINY; yy--) {
      const id = this.get(ix, yy, iz);
      // (a creature falls through a canopy to the ground: it was never meant to be up there)
      if (isSolid(id) && !(throughLeaves && isLeaves(id))) return yy + 1;
    }
    return 0;
  }

  /** How far the deep sea stands off its level here (world/swell.ts); the game hands it in. */
  seaLift: ((x: number, z: number) => number) | null = null;

  isWater(x: number, y: number, z: number): boolean {
    if (this.seaLift && y > 8 && y < 25) {
      const h = this.seaLift(x, z);
      if (h && this.get(Math.floor(x), 15, Math.floor(z)) === B.Water) {
        if (y >= 16 + h) return false;                                                  // (over a trough)
        if (y >= 16) return this.get(Math.floor(x), Math.floor(y), Math.floor(z)) === B.Air; // (in a wave's back)
      }
    }
    return this.get(Math.floor(x), Math.floor(y), Math.floor(z)) === B.Water;
  }

  raycast(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, maxDist: number, hitWater = false): RayHit | null {
    let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
    const stepX = dx > 0 ? 1 : -1, stepY = dy > 0 ? 1 : -1, stepZ = dz > 0 ? 1 : -1;
    const tDeltaX = Math.abs(1 / (dx || 1e-9));
    const tDeltaY = Math.abs(1 / (dy || 1e-9));
    const tDeltaZ = Math.abs(1 / (dz || 1e-9));
    let tMaxX = (dx > 0 ? x + 1 - ox : ox - x) * tDeltaX;
    let tMaxY = (dy > 0 ? y + 1 - oy : oy - y) * tDeltaY;
    let tMaxZ = (dz > 0 ? z + 1 - oz : oz - z) * tDeltaZ;
    let nx = 0, ny = 0, nz = 0, t = 0;
    while (t <= maxDist) {
      const id = this.get(x, y, z);
      if (id !== B.Air && id !== B.Barrier && (id !== B.Water || hitWater)) return { x, y, z, id, nx, ny, nz, distance: t };
      if (tMaxX < tMaxY && tMaxX < tMaxZ) { x += stepX; t = tMaxX; tMaxX += tDeltaX; nx = -stepX; ny = 0; nz = 0; }
      else if (tMaxY < tMaxZ) { y += stepY; t = tMaxY; tMaxY += tDeltaY; nx = 0; ny = -stepY; nz = 0; }
      else { z += stepZ; t = tMaxZ; tMaxZ += tDeltaZ; nx = 0; ny = 0; nz = -stepZ; }
    }
    return null;
  }
}
