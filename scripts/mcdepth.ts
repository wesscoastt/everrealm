// The owner's island as it really is, for the scripts that plan ships: heightAt only knows it coarsely (its whole
// shelf of sea reads as a foot under water). The highest thing that isn't water in a column near the surface, so an
// awning or a bridge over the water counts as in the way.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { B } from '../src/world/blocks';

const CH = 32, dir = path.resolve('public/mcland'), got = new Map<string, Int16Array | null>();
function tops(cx: number, cz: number): Int16Array | null {
  const k = cx + '_' + cz, had = got.get(k);
  if (had !== undefined) return had;
  const fn = path.join(dir, k + '.bin');
  if (!fs.existsSync(fn)) { got.set(k, null); return null; }
  const f = zlib.inflateRawSync(fs.readFileSync(fn)), out = new Int16Array(CH * CH).fill(-999);
  let p = 0;
  for (let c = 0; c < CH * CH; c++) {
    const n = f[p++];
    if (n) out[c] = -20; // (nothing but water all the way down: the deep harbour)
    for (let i = 0; i < n; i++) { const y = f[p++], len = f[p++], id = f[p++]; if (id !== B.Water && id !== B.Air) out[c] = Math.max(out[c], y + len - 1); }
  }
  got.set(k, out);
  return out;
}
/** The highest block that isn't water in this column of the island, or null off it. */
export function mcTop(x: number, z: number): number | null {
  const cx = Math.floor(x / CH), cz = Math.floor(z / CH), t = tops(cx, cz);
  if (!t) return null;
  const v = t[(Math.floor(x) - cx * CH) + (Math.floor(z) - cz * CH) * CH];
  return v === -999 ? null : v;
}
