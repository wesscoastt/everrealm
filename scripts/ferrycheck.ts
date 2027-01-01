// Sails every ferry through her whole round on paper (world/timetable.ts) and says what's wrong: land or a building under
// her, another route's jetty or berth in her way, and two ships of one route in the same water. Run with `npm run -s ferrycheck`.
import { FERRIES, FERRY_PLAN } from '../src/data/ferries';
import { SHIPS } from '../src/world/shipHull';
import { plan } from '../src/world/sites';
import { heightAt as roughHeight, SEA } from '../src/world/terrain';
import { Timetable, type ShipPlace } from '../src/world/timetable';
import { mcTop } from './mcdepth';

const heightAt = (x: number, z: number) => { const t = mcTop(x, z); return t === null ? roughHeight(x, z) : t + 1; };
type Box = { id: string; r: number[] };
const grid = new Map<string, Box[]>();
for (const s of plan().sites) for (const r of s.rects) {
  if (r[2] - r[0] >= 70 || r[3] - r[1] >= 70) continue;
  for (let gx = Math.floor(r[0] / 64); gx <= Math.floor(r[2] / 64); gx++) for (let gz = Math.floor(r[1] / 64); gz <= Math.floor(r[3] / 64); gz++) { const k = gx + ',' + gz; (grid.get(k) ?? grid.set(k, []).get(k)!).push({ id: s.id, r: r as number[] }); }
}
const builtAt = (x: number, z: number) => (grid.get(Math.floor(x / 64) + ',' + Math.floor(z / 64)) ?? []).find((b) => x >= b.r[0] && x < b.r[2] && z >= b.r[1] && z < b.r[3]);
/** The hull's outline and middle, and how near two of them are (their points against each other's boxes). */
const points = (p: ShipPlace, len: number, beam: number): [number, number][] => {
  const c = Math.cos(p.yaw), s = -Math.sin(p.yaw), out: [number, number][] = [];
  for (let a = -len / 2; a <= len / 2 + 0.01; a += len / 8) for (const b of [-beam / 2, 0, beam / 2]) { const w = Math.abs(a) > len * 0.4 ? b * 0.5 : b; out.push([p.x + c * a - s * w, p.z + s * a + c * w]); }
  return out;
};
let bad = 0;
for (const r of FERRIES) {
  const T = new Timetable(r, FERRY_PLAN[r.id]!), S = SHIPS[r.kind], wrong = new Map<string, string>(), docks = FERRY_PLAN[r.id]!.piers.map((p) => p.dock);
  const note = (k: string, at: string) => { if (!wrong.has(k)) wrong.set(k, at); };
  for (let t = 0; t < T.round; t += 0.1) {
    const p = T.place(t); if (p.docked) continue;
    for (const [x, z] of points(p, S.len, S.beam)) {
      if (docks.some((d) => Math.hypot(x - d[0], z - d[1]) < 12)) continue;
      const b = builtAt(x, z), at = `${Math.round(x)},${Math.round(z)}`;
      if (b) note('into ' + b.id, at); else if (heightAt(Math.floor(x), Math.floor(z)) > SEA - 1) note('aground by ' + Math.round(x / 50) * 50 + ',' + Math.round(z / 50) * 50, at);
    }
  }
  let close = Infinity, where = '';
  for (let k = 1; k < T.offsets.length; k++) for (let t = 0; t < T.round; t += 0.1) {
    const a = T.place(t), b = T.place(t + T.offsets[k]); if (Math.hypot(a.x - b.x, a.z - b.z) > 40) continue;
    const A = points(a, S.len, S.beam), B = points(b, S.len, S.beam);
    for (const u of A) for (const v of B) { const d = Math.hypot(u[0] - v[0], u[1] - v[1]); if (d < close) { close = d; where = `${Math.round(a.x)},${Math.round(a.z)}${a.docked || b.docked ? ' (one alongside)' : ''}`; } }
  }
  if (close < 4) note(`two of them ${close.toFixed(1)} blocks apart`, where);
  bad += wrong.size;
  console.log(`${r.id}: round ${Math.round(T.round)} s, ${T.offsets.length} ship${T.offsets.length > 1 ? `s (${T.offsets.map((o) => Math.round(o)).join(', ')} s), meeting at ${T.meets.length} places, nearest ${close.toFixed(1)} blocks at ${where}` : ''}${wrong.size ? '' : ', clear'}`);
  for (const [k, at] of wrong) console.log(`   ${k} (${at})`);
}
console.log(bad ? `${bad} things wrong` : 'every ferry clear');
process.exitCode = bad ? 1 : 0;
