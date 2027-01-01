import { B, BLOCKS, isLeaves } from './blocks';
import { SHAPE, shapeBoxes } from './shapes';
import { SOIL, STONE } from './weathering';

// Pure chunk mesher (runs in workers). Input is a padded copy of the chunk: 34 x SY x 34 columns,
// i.e. the chunk plus a one-block border from its neighbours, so faces and ambient occlusion are
// correct across chunk seams. Written against flat typed arrays: this is the hot loop.

export const PAD = 34;
const PP = PAD * PAD;
export const padIdx = (x: number, y: number, z: number) => (x + 1) + PAD * ((z + 1) + PAD * y);

export interface MeshArrays {
  pos: Float32Array;
  nor: Int8Array;
  uv: Float32Array;
  col: Float32Array;
  meta: Float32Array;
  idx: Uint32Array;
  wPos: Float32Array;
  wNor: Int8Array;
  wUv: Float32Array;
  wExtra: Float32Array;
  wIdx: Uint32Array;
  /** Leaf blocks the air reaches, for the sprays that stand out of them (world/leafCards.ts): where, their colour and kind, which way is out and a turn. */
  lPos: Float32Array;
  lCol: Uint8Array;
  lOut: Int8Array;
}

// Faces: normal, tangent U, bitangent V (U x V = N), kind (0 top, 1 side, 2 bottom)
const FN = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const FU = [[0, 0, -1], [0, 0, 1], [1, 0, 0], [1, 0, 0], [1, 0, 0], [-1, 0, 0]];
const FV = [[0, 1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1], [0, 1, 0], [0, 1, 0]];
const FK = [1, 1, 0, 2, 1, 1];
const CU = [-1, 1, 1, -1], CV = [-1, -1, 1, 1];
const AO = [0.42, 0.62, 0.81, 1.0]; // (a shade deeper in the corners: the graphics overhaul)

// Per-block lookup tables built once
const N_BLOCKS = BLOCKS.length;
const OCC = new Uint8Array(256);
const EXPOSES = new Uint8Array(256); // neighbour lets a face show
const SEE = new Uint8Array(256);
const LEAF = new Uint8Array(256);
/** Rock, earth and ice over water: a cave roof or a frozen lake, under which no surface is drawn. */
const NATURAL_ROOF = new Uint8Array(256);
for (let id = 0; id < N_BLOCKS; id++) {
  const b = BLOCKS[id];
  if (!b) continue;
  OCC[id] = id !== B.Air && id !== B.Water && id !== B.Barrier ? 1 : 0;
  NATURAL_ROOF[id] = id === B.Stone || id === B.DeepStone || id === B.Dirt || id === B.Sand || id === B.Gravel || id === B.Clay || id === B.Basalt || id === B.Ice || id === B.Snow ? 1 : 0;
  SEE[id] = b.seeThrough ? 1 : 0;
  EXPOSES[id] = id === B.Air || id === B.Water || id === B.Barrier ? 1 : 0;
  LEAF[id] = isLeaves(id) ? 1 : 0;
}
/** The kinds of leaf, as world/leafCards.ts paints them. */
const LEAF_KIND: Record<number, number> = { [B.OakLeaves]: 0, [B.BirchLeaves]: 1, [B.PineLeaves]: 2, [B.WillowLeaves]: 3, [B.AshLeaves]: 4, [B.CypressLeaves]: 5, [B.MapleLeaves]: 6, [B.LarchLeaves]: 7, [B.YewLeaves]: 8, [B.SallowLeaves]: 9 };
const ROTATE = new Uint8Array(256);
for (const id of [B.Grass, B.Sand, B.Snow, B.Dirt, B.Path, B.Stone, B.Gravel, B.RedSand, B.Loam]) ROTATE[id] = 1;

class F32 {
  a: Float32Array; n = 0;
  constructor(cap: number) { this.a = new Float32Array(cap); }
  ensure(k: number) { if (this.n + k > this.a.length) { const b = new Float32Array(Math.max(this.a.length * 2, this.n + k)); b.set(this.a); this.a = b; } }
  done() { return this.a.slice(0, this.n); }
}
class I8 {
  a: Int8Array; n = 0;
  constructor(cap: number) { this.a = new Int8Array(cap); }
  ensure(k: number) { if (this.n + k > this.a.length) { const b = new Int8Array(Math.max(this.a.length * 2, this.n + k)); b.set(this.a); this.a = b; } }
  done() { return this.a.slice(0, this.n); }
}
class U32 {
  a: Uint32Array; n = 0;
  constructor(cap: number) { this.a = new Uint32Array(cap); }
  ensure(k: number) { if (this.n + k > this.a.length) { const b = new Uint32Array(Math.max(this.a.length * 2, this.n + k)); b.set(this.a); this.a = b; } }
  done() { return this.a.slice(0, this.n); }
}

function hash3(x: number, y: number, z: number): number {
  let h = (x * 73856093) ^ (y * 19349663) ^ (z * 83492791);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** y0: the height row 0 stands at (the world's floor), for the blocks' looks; the mesh itself is laid from row 0 and set down by the caller. */
export function meshPadded(pad: Uint8Array, sy: number, ox: number, oz: number, tint: Float32Array, y0 = 0, shp: Uint8Array | null = null, damp: readonly number[] | null = null, roofs: Int16Array | null = null): MeshArrays {
  // What's over each column: its highest block that isn't leaves, or a roof on top of that (which is a mesh, not blocks:
  // world/roofVolumes.ts). A cell under it is indoors, and its walls are lit so.
  const over = new Int16Array(PAD * PAD);
  for (let c = 0; c < PAD * PAD; c++) {
    let y = sy - 1;
    while (y > 0) { const id = pad[c + PAD * PAD * y]; if (OCC[id] && !LEAF[id]) break; y--; }
    over[c] = roofs && roofs[c] > y ? roofs[c] : y;
  }
  const clampC = (v: number) => (v < -1 ? -1 : v > 32 ? 32 : v);
  const inside = (x: number, y: number, z: number) => (over[(clampC(x) + 1) + PAD * (clampC(z) + 1)] > y ? 1 : 0);
  const underRoof = (x: number, y: number, z: number) => roofs !== null && roofs[(clampC(x) + 1) + PAD * (clampC(z) + 1)] > y;
  // Out-of-range y reads as stone below and air above
  const get = (x: number, y: number, z: number) => (y < 0 ? B.Stone : y >= sy ? B.Air : pad[(x + 1) + PAD * ((z + 1) + PAD * y)]);
  /** A cell's shape (world/shapes.ts), 0 for a whole cube. */
  const SH = (x: number, y: number, z: number) => (shp && y >= 0 && y < sy ? shp[(x + 1) + PAD * ((z + 1) + PAD * y)] : 0);
  const cap = 12000;
  const pos = new F32(cap * 12), uv = new F32(cap * 8), col = new F32(cap * 12), meta = new F32(cap * 8);
  const nor = new I8(cap * 12), idx = new U32(cap * 6);
  const wPos = new F32(2000), wUv = new F32(1400), wExtra = new F32(2000), wNor = new I8(2000), wIdx = new U32(1000);
  const lPos = new F32(600), lCol: number[] = [], lOut: number[] = [];
  let quads = 0, wQuads = 0;
  const ao = [0, 0, 0, 0];

  // ---- Weather on a wall (world/weathering.ts): set up for a face, then read at each of its corners. Above nought is moss
  // (the height over the soil or water at its foot), below it the rain's streaks (how far under the wall's top).
  let wK = 0, wFoot = 99, wReach = 1, wTop = 99, wFlat = 0;
  const open = (x: number, y: number, z: number) => !OCC[get(x, y, z)] || LEAF[get(x, y, z)] === 1;
  /** Soil or water under the open air at this cell, within so many blocks: how far down, or 99. */
  const soilUnder = (x: number, y: number, z: number, far: number) => {
    for (let d = 0; d <= far; d++) { const g = get(x, y - 1 - d, z); if (g === B.Water) return d; if (OCC[g] && !LEAF[g]) return SOIL[g] ? d : 99; }
    return 99;
  };
  const weather = (id: number, x: number, y: number, z: number, f: number) => {
    const n = FN[f], nx = x + n[0], nz = z + n[2];
    wFoot = wTop = 99; wFlat = 0;
    wK = STONE[id] * (damp![0] * (32 - x) * (32 - z) + damp![1] * x * (32 - z) + damp![2] * (32 - x) * z + damp![3] * x * z) / 1024;
    if (wK < 0.03 || n[1] < 0 || underRoof(nx, y, nz)) { wK = 0; return; }
    if (n[1] > 0) {
      // The top of a wall or a step: open to the sky, with a drop to soil on one side of it
      for (let k = 1; k < 7; k++) if (!open(x, y + k, z)) { wK = 0; return; }
      for (let s = 0; s < 4 && !wFlat; s++) { const ex = x + (s === 0 ? 1 : s === 1 ? -1 : 0), ez = z + (s === 2 ? 1 : s === 3 ? -1 : 0); if (open(ex, y, ez) && soilUnder(ex, y, ez, 14) < 99) wFlat = 0.62; }
      if (!wFlat) wK = 0;
      return;
    }
    if (get(nx, y, nz) === B.Water) { wFlat = 0.95; return; }
    const d = soilUnder(nx, y, nz, 2);
    if (d < 99) { wFoot = d; wReach = get(nx, y - 1 - d, nz) === B.Water ? 1.7 : 2.3; }
    let up = 1;
    while (up <= 4 && STONE[get(x, y + up, z)]) up++;
    if (up <= 4 && !OCC[get(x, y + up, z)] && open(nx, y + up, nz) && soilUnder(nx, y, nz, 14) < 99) wTop = up;
    if (wFoot === 99 && wTop === 99) wK = 0;
  };
  /**
   * A mossy block was a painted tile, a green square with hard edges. It's the stone it's set in now (or bare cobble or
   * rock, on its own), and the moss spreads out from it over the blocks round about, on walls, streets and hillsides:
   * which stone, and, for any face, how thick the moss is at a corner. (In walls they were laid in slanting lines, so some
   * are let go bare.)
   */
  const mossy = (k: number) => k === B.MossyCobble || k === B.MossyStone;
  const setIn = (x: number, y: number, z: number, f: number) => {
    const u = FU[f], v = FV[f], a = get(x + u[0], y, z + u[2]), b = get(x - u[0], y, z - u[2]), c = get(x + v[0], y + v[1], z + v[2]), d = get(x - v[0], y - v[1], z - v[2]);
    const ok = (k: number) => k !== B.MossyCobble && k !== B.MossyStone && STONE[k] > 0.4 && (Number(a === k) + Number(b === k) + Number(c === k) + Number(d === k)) >= 2;
    return ok(a) ? a : ok(b) ? b : ok(c) ? c : get(x, y, z) === B.MossyCobble ? B.Cobble : B.Stone;
  };
  const isMossy = (x: number, y: number, z: number, f: number) => mossy(get(x, y, z)) && hash3((ox + x) >> 1, (y + y0) >> 1, (oz + z) >> 1) > (f === 2 ? 0.15 : 0.35);
  const moss9 = new Uint8Array(9);
  let mossNear = false;
  const mossRound = (x: number, y: number, z: number, f: number) => {
    const u = FU[f], v = FV[f]; mossNear = false;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const cx = x + i * u[0] + j * v[0], cy = y + j * v[1], cz = z + i * u[2] + j * v[2], k = (j + 1) * 3 + i + 1;
      // (one past the chunk's border is there to ask; further than that isn't, and up and down settle it)
      moss9[k] = cx >= -1 && cx <= 32 && cz >= -1 && cz <= 32 && isMossy(cx, cy, cz, f) ? 1 : 0;
      if (moss9[k]) mossNear = true;
    }
  };
  const mossAt = (su: number, sv: number) => {
    const i = su > 0 ? 1 : 0, j = (sv > 0 ? 1 : 0) * 3;
    return moss9[j + i] | moss9[j + i + 1] | moss9[j + i + 3] | moss9[j + i + 4] ? 0.34 : 0;
  };
  /** At a height in the cell (0 to 1). */
  const wAt = (py: number) => {
    if (!wK) return 0;
    if (wFlat) return wFlat * wK * 0.48;
    const foot = 1 - (wFoot + py) / wReach, top = 1 - (wTop - py) / 4;
    return foot > 0 && foot >= top * 0.5 ? foot * wK * 0.48 : top > 0 ? -top * wK * 0.48 : 0;
  };

  let maxY = 0;
  outer: for (let y = sy - 1; y >= 0; y--) for (let i = 0; i < PP; i++) if (pad[i + PP * y] !== B.Air) { maxY = y; break outer; }

  for (let y = 0; y <= maxY; y++) {
    for (let z = 0; z < 32; z++) {
      for (let x = 0; x < 32; x++) {
        const id = pad[(x + 1) + PAD * ((z + 1) + PAD * y)];
        if (id === B.Air || id === B.Barrier) continue;
        const wx = ox + x, wz = oz + z;
        if (id === B.Water) {
          const above = get(x, y + 1, z);
          let depth = 1;
          while (depth < 8 && get(x, y - depth, z) === B.Water) depth++;
          // The surface shows under anything built over the water (a jetty, a quay, a barrier round a prop),
          // not only open sky; a natural roof (a cave's rock) hides it, so it isn't drawn there
          if (above !== B.Water && !NATURAL_ROOF[above]) {
            const top = y + 1 - 0.14;
            wPos.ensure(12); wNor.ensure(12); wUv.ensure(8); wExtra.ensure(12); wIdx.ensure(6);
            const corners = [0, 1, 1, 1, 1, 0, 0, 0];
            for (let c = 0; c < 4; c++) {
              const cx = corners[c * 2], cz = corners[c * 2 + 1];
              const sx = cx ? 1 : -1, sz = cz ? 1 : -1;
              const s = (dx: number, dz: number) => { const n = get(x + dx, y, z + dz); return n !== B.Water && n !== B.Air ? 1 : 0; };
              const foam = (s(sx, 0) + s(0, sz) + s(sx, sz)) / 3;
              wPos.a[wPos.n++] = wx + cx; wPos.a[wPos.n++] = top; wPos.a[wPos.n++] = wz + cz;
              wNor.a[wNor.n++] = 0; wNor.a[wNor.n++] = 1; wNor.a[wNor.n++] = 0;
              wUv.a[wUv.n++] = wx + cx; wUv.a[wUv.n++] = wz + cz;
              wExtra.a[wExtra.n++] = depth; wExtra.a[wExtra.n++] = foam; wExtra.a[wExtra.n++] = 0;
            }
            const i = wQuads * 4;
            wIdx.a[wIdx.n++] = i; wIdx.a[wIdx.n++] = i + 1; wIdx.a[wIdx.n++] = i + 2; wIdx.a[wIdx.n++] = i; wIdx.a[wIdx.n++] = i + 2; wIdx.a[wIdx.n++] = i + 3;
            wQuads++;
          }
          for (let s = 0; s < 4; s++) {
            const dx = s === 0 ? 1 : s === 1 ? -1 : 0, dz = s === 2 ? 1 : s === 3 ? -1 : 0;
            if (get(x + dx, y, z + dz) !== B.Air) continue;
            const topY = above === B.Water ? y + 1 : y + 1 - 0.14;
            const fx = dx === 1 ? wx + 1 : wx, fz = dz === 1 ? wz + 1 : wz;
            const p = dx !== 0
              ? [fx, y, wz + (dx > 0 ? 1 : 0), fx, y, wz + (dx > 0 ? 0 : 1), fx, topY, wz + (dx > 0 ? 0 : 1), fx, topY, wz + (dx > 0 ? 1 : 0)]
              : [wx + (dz > 0 ? 0 : 1), y, fz, wx + (dz > 0 ? 1 : 0), y, fz, wx + (dz > 0 ? 1 : 0), topY, fz, wx + (dz > 0 ? 0 : 1), topY, fz];
            wPos.ensure(12); wNor.ensure(12); wUv.ensure(8); wExtra.ensure(12); wIdx.ensure(6);
            for (let c = 0; c < 4; c++) {
              wPos.a[wPos.n++] = p[c * 3]; wPos.a[wPos.n++] = p[c * 3 + 1]; wPos.a[wPos.n++] = p[c * 3 + 2];
              wNor.a[wNor.n++] = dx; wNor.a[wNor.n++] = 0; wNor.a[wNor.n++] = dz;
              wUv.a[wUv.n++] = c === 1 || c === 2 ? 1 : 0; wUv.a[wUv.n++] = p[c * 3 + 1];
              wExtra.a[wExtra.n++] = depth; wExtra.a[wExtra.n++] = 0.4; wExtra.a[wExtra.n++] = 1;
            }
            const i = wQuads * 4;
            wIdx.a[wIdx.n++] = i; wIdx.a[wIdx.n++] = i + 1; wIdx.a[wIdx.n++] = i + 2; wIdx.a[wIdx.n++] = i; wIdx.a[wIdx.n++] = i + 2; wIdx.a[wIdx.n++] = i + 3;
            wQuads++;
          }
          continue;
        }
        const def = BLOCKS[id];
        const leaves = LEAF[id] === 1;
        const ti = (z * 32 + x) * 6 + (leaves ? 3 : 0);
        const tinted = id === B.Grass || leaves;
        // (a block's own tint, prismarine's teal, over its texture; grass and leaves the climate's)
        const own = def.tint;
        const tr = tinted ? tint[ti] : own ? own[0] : 1, tg = tinted ? tint[ti + 1] : own ? own[1] : 1, tb = tinted ? tint[ti + 2] : own ? own[2] : 1;
        const jitter = 1 + (hash3(wx, y + y0, wz) - 0.5) * 2 * (def.jitter ?? 0);
        // A shaped cell (a stair, a slab, a wall, a hatch): its boxes, each face shown unless it lies flat against a
        // whole opaque block; its texture by where each corner is in the cell, so a slab's side is half a block of it
        const sc = SH(x, y, z);
        if (sc) {
          const boxes = shapeBoxes(sc, (d) => {
            const dx = d === 0 ? 1 : d === 1 ? -1 : 0, dz = d === 2 ? 1 : d === 3 ? -1 : 0, nid = get(x + dx, y, z + dz);
            return SH(x + dx, y, z + dz) === SHAPE.wall || (OCC[nid] === 1 && !SEE[nid] && !LEAF[nid]);
          });
          for (const bx of boxes) {
            for (let f = 0; f < 6; f++) {
              const n = FN[f], u = FU[f], v = FV[f], kind = FK[f];
              const ax = n[0] ? 0 : n[1] ? 1 : 2;
              if (n[ax] > 0 ? bx[ax + 3] === 1 : bx[ax] === 0) {
                const nid = get(x + n[0], y + n[1], z + n[2]);
                if (OCC[nid] && !SEE[nid] && !EXPOSES[nid] && !SH(x + n[0], y + n[1], z + n[2])) continue;
              }
              const layer = kind === 0 ? def.top : kind === 2 ? def.bottom : def.side;
              if (damp) weather(id, x, y, z, f);
              const lit = n[1] < 0 ? 0.7 : n[1] > 0 ? 1 : 0.88;
              const cr = tr * jitter * lit, cg = tg * jitter * lit, cb = tb * jitter * lit;
              const ua = u[0] ? 0 : u[1] ? 1 : 2, va = v[0] ? 0 : v[1] ? 1 : 2;
              pos.ensure(12); nor.ensure(12); uv.ensure(8); col.ensure(12); meta.ensure(8); idx.ensure(6);
              for (let c = 0; c < 4; c++) {
                const su = CU[c], sv = CV[c];
                const px = (bx[0] + bx[3]) / 2 + (n[0] + su * u[0] + sv * v[0]) * (bx[3] - bx[0]) / 2;
                const py = (bx[1] + bx[4]) / 2 + (n[1] + su * u[1] + sv * v[1]) * (bx[4] - bx[1]) / 2;
                const pz = (bx[2] + bx[5]) / 2 + (n[2] + su * u[2] + sv * v[2]) * (bx[5] - bx[2]) / 2;
                pos.a[pos.n++] = wx + px; pos.a[pos.n++] = y + py; pos.a[pos.n++] = wz + pz;
                nor.a[nor.n++] = n[0]; nor.a[nor.n++] = n[1]; nor.a[nor.n++] = n[2];
                const pa = [px, py, pz];
                uv.a[uv.n++] = u[ua] > 0 ? pa[ua] : 1 - pa[ua]; uv.a[uv.n++] = v[va] > 0 ? pa[va] : 1 - pa[va];
                col.a[col.n++] = cr; col.a[col.n++] = cg; col.a[col.n++] = cb;
                meta.a[meta.n++] = layer + inside(x + n[0], y + n[1], z + n[2]) * 0.4; meta.a[meta.n++] = damp ? wAt(py) : 0;
              }
              const i = quads * 4;
              idx.a[idx.n++] = i; idx.a[idx.n++] = i + 1; idx.a[idx.n++] = i + 2; idx.a[idx.n++] = i; idx.a[idx.n++] = i + 2; idx.a[idx.n++] = i + 3;
              quads++;
            }
          }
          continue;
        }
        // A leaf block with air on any side: which way is out of the crown from here, by where the air is all round it
        let ex = 0, ey = 0, ez = 0;
        if (leaves) {
          let open = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
            if (OCC[get(x + dx, y + dy, z + dz)]) continue;
            ex += dx; ey += dy; ez += dz;
            if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) === 1) open++;
          }
          const el = Math.hypot(ex, ey, ez) || 1; ex /= el; ey /= el; ez /= el;
          if (open) {
            const h = hash3(wx, y + y0, wz), k = jitter * (0.80 + 0.16 * ey + open * 0.02);
            lPos.ensure(3); lPos.a[lPos.n++] = wx + 0.5; lPos.a[lPos.n++] = y + y0 + 0.5; lPos.a[lPos.n++] = wz + 0.5;
            const q = (v: number) => Math.max(0, Math.min(255, Math.round(v * k * 127.5)));
            lCol.push(q(tr), q(tg), q(tb), LEAF_KIND[id] ?? 0);
            lOut.push(Math.round(ex * 127), Math.round(ey * 127), Math.round(ez * 127), Math.round((h * 2 - 1) * 127));
          }
        }
        for (let f = 0; f < 6; f++) {
          const n = FN[f];
          const nid = get(x + n[0], y + n[1], z + n[2]);
          // (a shaped neighbour, a step or a slab, never hides a face against it)
          if (!(EXPOSES[nid] || (SEE[nid] && nid !== id) || SH(x + n[0], y + n[1], z + n[2]))) continue;
          if (leaves && LEAF[nid]) continue;
          const u = FU[f], v = FV[f], kind = FK[f];
          const stone = damp !== null && kind !== 2 && (STONE[id] > 0 || id === B.Stone);
          const host = stone && mossy(id) ? setIn(x, y, z, f) : 0;
          const layer = kind === 2 ? def.bottom : kind === 0 ? (host ? BLOCKS[host].top : def.top) : host ? BLOCKS[host].side : def.side;
          if (stone) mossRound(x, y, z, f);
          const amt = id === B.Grass ? (kind === 0 ? 1 : 0.55) : 1;
          const r = (1 + (tr - 1) * amt) * jitter, g = (1 + (tg - 1) * amt) * jitter, bl = (1 + (tb - 1) * amt) * jitter;
          const rot = kind === 0 && ROTATE[id] ? Math.floor(hash3(wx, y + y0, wz) * 4) : 0;
          const nx = x + n[0], ny = y + n[1], nz = z + n[2];
          const worn = damp !== null && STONE[id] > 0;
          if (worn) weather(id, x, y, z, f); else wK = 0;
          pos.ensure(12); nor.ensure(12); uv.ensure(8); col.ensure(12); meta.ensure(8); idx.ensure(6);
          for (let c = 0; c < 4; c++) {
            const su = CU[c], sv = CV[c];
            const s1 = OCC[get(nx + su * u[0], ny + su * u[1], nz + su * u[2])];
            const s2 = OCC[get(nx + sv * v[0], ny + sv * v[1], nz + sv * v[2])];
            const cc = OCC[get(nx + su * u[0] + sv * v[0], ny + su * u[1] + sv * v[1], nz + su * u[2] + sv * v[2])];
            const a = s1 && s2 ? 0 : 3 - (s1 + s2 + cc);
            ao[c] = a;
            pos.a[pos.n++] = wx + 0.5 + n[0] * 0.5 + (su * u[0] + sv * v[0]) * 0.5;
            pos.a[pos.n++] = y + 0.5 + n[1] * 0.5 + (su * u[1] + sv * v[1]) * 0.5;
            pos.a[pos.n++] = wz + 0.5 + n[2] * 0.5 + (su * u[2] + sv * v[2]) * 0.5;
            // (a leaf's face leans out of the crown with the rest of it, so the block under the sprays is lit as they are)
            if (leaves) { const lx = n[0] * 0.5 + ex, ly = n[1] * 0.5 + ey, lz = n[2] * 0.5 + ez, ll = (Math.hypot(lx, ly, lz) || 1) / 127; nor.a[nor.n++] = Math.round(lx / ll); nor.a[nor.n++] = Math.round(ly / ll); nor.a[nor.n++] = Math.round(lz / ll); }
            else { nor.a[nor.n++] = n[0]; nor.a[nor.n++] = n[1]; nor.a[nor.n++] = n[2]; }
            let tu = (su + 1) / 2, tv = (sv + 1) / 2;
            for (let k = 0; k < rot; k++) { const t = tu; tu = tv; tv = 1 - t; }
            uv.a[uv.n++] = tu; uv.a[uv.n++] = tv;
            const l = AO[a];
            col.a[col.n++] = r * l; col.a[col.n++] = g * l; col.a[col.n++] = bl * l;
            // (how far indoors: the four cells that meet at this corner, so it comes on gently at a door)
            const ins = (inside(nx, ny, nz) + inside(nx + su * u[0], ny + su * u[1], nz + su * u[2]) + inside(nx + sv * v[0], ny + sv * v[1], nz + sv * v[2]) + inside(nx + su * u[0] + sv * v[0], ny + su * u[1] + sv * v[1], nz + su * u[2] + sv * v[2])) * 0.25;
            meta.a[meta.n++] = layer + ins * 0.4; meta.a[meta.n++] = leaves ? 1 : worn || stone ? Math.max(wAt(0.5 + n[1] * 0.5 + (su * u[1] + sv * v[1]) * 0.5), stone && mossNear ? mossAt(su, sv) || -9 : -9) : 0;
          }
          const i = quads * 4;
          if (ao[0] + ao[2] < ao[1] + ao[3]) { idx.a[idx.n++] = i + 1; idx.a[idx.n++] = i + 2; idx.a[idx.n++] = i + 3; idx.a[idx.n++] = i + 1; idx.a[idx.n++] = i + 3; idx.a[idx.n++] = i; }
          else { idx.a[idx.n++] = i; idx.a[idx.n++] = i + 1; idx.a[idx.n++] = i + 2; idx.a[idx.n++] = i; idx.a[idx.n++] = i + 2; idx.a[idx.n++] = i + 3; }
          quads++;
        }
      }
    }
  }
  return {
    pos: pos.done(), nor: nor.done(), uv: uv.done(), col: col.done(), meta: meta.done(), idx: idx.done(),
    wPos: wPos.done(), wNor: wNor.done(), wUv: wUv.done(), wExtra: wExtra.done(), wIdx: wIdx.done(),
    lPos: lPos.done(), lCol: new Uint8Array(lCol), lOut: new Int8Array(lOut),
  };
}
