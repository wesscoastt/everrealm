import { chunkKey } from './VoxelWorld';

// What making a chunk needs from the world's plan (world/sites.ts), and nothing else of it. The plan takes the best part
// of a minute to lay out and hundreds of megabytes to hold; every background worker used to lay it out again for
// itself. Now the page does it once and hands each worker this (world/worldWorker.ts), with each chunk's own blocks
// sent along when the chunk's asked for.

export type Rect = [number, number, number, number];
export interface Planned {
  /** Footprints by chunk, so trees and creatures keep out of buildings. */
  rects: Map<number, Rect[]>;
  /** Where nothing hostile may come: x, z and how far round. */
  safe: [number, number, number][];
  /** A chunk's built blocks, packed (packWrite). */
  writes(key: number): Uint32Array | undefined;
}

/** One built block in a number: where in its chunk (18 bits), and what. */
export const packWrite = (li: number, id: number): number => (li | (id << 18)) >>> 0;
export const writeAt = (w: number): number => w & 0x3ffff;
export const writeId = (w: number): number => w >>> 18;

let given: Planned | null = null, make: (() => Planned) | null = null;
/** In a worker: the plan as the page sent it. */
export function usePlan(p: Planned): void { given = p; }
/** On the page: where to get it (world/sites.ts). */
export function planFrom(f: () => Planned): void { make = f; given = null; }
export function planned(): Planned { if (!given) { if (!make) throw new Error('no plan yet'); given = make(); } return given; }

/** Sites whose footprint rectangles touch a chunk. */
export const chunkRects = (cx: number, cz: number): Rect[] => planned().rects.get(chunkKey(cx, cz)) ?? [];
export const safeZones = (): [number, number, number][] => planned().safe;
export function inRects(rects: Rect[], x: number, z: number, pad = 0): boolean {
  for (const r of rects) if (x >= r[0] - pad && x <= r[2] + pad && z >= r[1] - pad && z <= r[3] + pad) return true;
  return false;
}
