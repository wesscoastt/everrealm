// Every rope, line of bunting, string of lamps and washing line in the world: is there something at both ends of it?
//   npm run ropes        (--all lists the ones that pass, too)
// An end is held if there's a solid block within reach of it, or a prop that could hold it. A rope straight down may
// end in the air (a bell rope, a hoist), so only its top is asked about.
import os from 'node:os';
import { BLOCKS, B } from '../src/world/blocks';
import { plan, type PropDesc } from '../src/world/sites';
import { CHUNK, idxY, keyChunk } from '../src/world/VoxelWorld';
import { heightAt } from '../src/world/terrain';
import { along, hangs, heldBy, lineEnds, LINES, spanOf } from '../src/world/ropes';
os.setPriority(os.constants.priority.PRIORITY_LOW);
const P = plan(), cells = new Map<number, Uint16Array | number[]>(P.overrides.map as never);
// (only the chunks a rope end is in are unpacked)
const open = new Map<string, Map<number, number>>(), keys = new Map<string, number>();
for (const k of cells.keys()) keys.set(keyChunk(k).join(), k);
const block = (x: number, y: number, z: number): number | undefined => {
  x = Math.floor(x); y = Math.floor(y); z = Math.floor(z);
  const cx = Math.floor(x / CHUNK), cz = Math.floor(z / CHUNK), id = cx + ',' + cz; let m = open.get(id);
  if (!m) { m = new Map(); const k = keys.get(id), a = k === undefined ? [] : cells.get(k)!; for (let i = 0; i < a.length; i += 2) m.set(a[i], a[i + 1]); open.set(id, m); }
  const lx = x - cx * CHUNK, lz = z - cz * CHUNK;
  let col = cols.get(id + lx + '/' + lz); if (!col) { col = new Map(); for (const [i, b] of m) if (i % CHUNK === lx && Math.floor(i / CHUNK) % CHUNK === lz) col.set(idxY(i), b); cols.set(id + lx + '/' + lz, col); }
  return col.get(y);
};
const cols = new Map<string, Map<number, number>>();
const solid = (x: number, y: number, z: number) => { const b = block(x, y, z); return b !== undefined ? b !== B.Air && b !== B.Water && b !== B.Barrier && !!BLOCKS[b] : y < heightAt(Math.floor(x), Math.floor(z)); };
let n = 0; const bad: string[] = [];
for (const s of P.sites) for (const p of s.props as PropDesc[]) {
  if (!LINES.has(p.t)) continue; n++;
  const L = spanOf(p), out = lineEnds(p).filter((e) => !heldBy(solid, s.props, e)).map((e) => e.map((v) => v.toFixed(1)).join(' '));
  // (a rope that goes into the ground or a wall on its way, or a washing post in a wall)
  let sunk = 0; if (p.t === 'rope' && !hangs(p) && L > 1.5) for (let k = 1; k < 8; k++) { const t = k / 8; if (L * Math.min(t, 1 - t) > 1.05 && solid(...along(p, L * t, -(p.h ?? 0) * t - (p.r ?? 0.4) * 4 * t * (1 - t)))) sunk++; }
  const wall = p.t === 'washLine' && [-L / 2, L / 2].some((d) => solid(...along(p, d, 1.2)));
  // (one block on a steep line is the parapet or the rail it goes over)
  if (sunk <= ((p.h ?? 0) === 0 ? 2 : 1)) sunk = 0;
  if (out.length || sunk || wall) bad.push(`${(s as { id?: string }).id}: ${p.t} at ${p.x.toFixed(1)} ${p.y.toFixed(1)} ${p.z.toFixed(1)} ry ${(p.ry ?? 0).toFixed(2)} len ${L.toFixed(1)} h ${p.h ?? '-'}${out.length ? ' LOOSE at ' + out.join(' and ') : ''}${sunk ? ' THROUGH ' + sunk + ' BLOCKS' : ''}${wall ? ' POST IN A WALL' : ''}`);
}
console.log(`${n} lines looked at, ${bad.length} wrong`);
for (const b of bad) console.log('  ' + b);
if (process.argv[2] === '--at') { const [x0, x1, z, y0, y1] = process.argv.slice(3).map(Number); for (let y = y1; y >= y0; y--) console.log(y, Array.from({ length: x1 - x0 + 1 }, (_, i) => { const b = block(x0 + i, y, z); return b === undefined ? (y < heightAt(x0 + i, z) ? '#' : '.') : b === B.Air ? '_' : String.fromCharCode(64 + (b % 60)); }).join('')); }
process.exit(bad.length ? 1 : 0);
