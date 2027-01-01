/// <reference lib="webworker" />
import { generateChunk, generateFarTrees, generateLod } from './chunkgen';
import { meshPadded } from './meshCore';
import { chunkDamp } from './weathering';
import { usePlan, type Planned } from './planned';
import { setFlattenZones } from './terrain';
import { MINY, SPAN } from './VoxelWorld';
import { mcChunk, mcLoad } from './mcland';

// Generation and meshing off the main thread. Messages:
//   { type: 'plan', flatten, rects, safe } (first: the plan, laid out once, on the page)
//   { type: 'gen', id, cx, cz, ov }        -> ChunkResult (ov: what's built there)
//   { type: 'mesh', id, key, pad, tint, ox, oz } -> MeshArrays
//   { type: 'woods', id, x0, z0 }         -> the trees of a square of the world, summed up for drawing far off
//   { type: 'lod', id, step, x0 }          -> heights + colours (one square of the world, from x0)

declare const self: DedicatedWorkerGlobalScope;

let ov: Uint32Array | undefined;

self.onmessage = (e: MessageEvent) => {
  const m = e.data;
  if (m.type === 'plan') {
    setFlattenZones(m.flatten);
    usePlan({ rects: m.rects as Planned['rects'], safe: m.safe, writes: () => ov });
  } else if (m.type === 'gen') {
    const t0 = performance.now();
    const gen = () => {
      ov = m.ov;
      const r = generateChunk(m.cx, m.cz);
      self.postMessage({ type: 'gen', id: m.id, result: r, ms: performance.now() - t0 }, [r.data.buffer, r.tint.buffer, r.veg.buffer, r.steps.buffer, r.map.buffer, ...(r.shapes ? [r.shapes.buffer] : [])]);
    };
    // (the owner's Minecraft island: its chunk's file first, world/mcland.ts)
    if (mcChunk(m.cx, m.cz)) void mcLoad(m.cx, m.cz, import.meta.env.BASE_URL).then(gen);
    else gen();
  } else if (m.type === 'mesh') {
    const t0 = performance.now();
    const a = meshPadded(m.pad, SPAN, m.ox, m.oz, m.tint, MINY, m.shp ?? null, chunkDamp(m.ox, m.oz), m.roofs ?? null);
    self.postMessage({ type: 'mesh', id: m.id, key: m.key, arrays: a, ms: performance.now() - t0 }, [
      a.pos.buffer, a.nor.buffer, a.uv.buffer, a.col.buffer, a.meta.buffer, a.idx.buffer,
      a.wPos.buffer, a.wNor.buffer, a.wUv.buffer, a.wExtra.buffer, a.wIdx.buffer, a.lPos.buffer, a.lCol.buffer, a.lOut.buffer,
    ]);
  } else if (m.type === 'woods') {
    const r = generateFarTrees(m.x0, m.z0);
    self.postMessage({ type: 'woods', id: m.id, result: r }, [r.buffer]);
  } else if (m.type === 'lod') {
    const r = generateLod(m.step, m.x0, m.z0);
    self.postMessage({ type: 'lod', id: m.id, result: r }, [r.heights.buffer, r.colors.buffer]);
  }
};
