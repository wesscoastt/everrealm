// Works out Gammer's round (data/gammerCourse.ts): the great turtle's course all the way round Morrow, the Keys'
// tail included, over water deep enough for her keel and wide enough for her flippers, and where she lies off each
// harbour she calls at. A map of clear water first (deep under the whole of her, with room to turn), then A* from
// call to call by way of the capes that keep her going round rather than back, pulled tight and smoothed.
// Run with `npm run -s gammer`; it writes the file.
import { writeFileSync } from 'node:fs';
import { heightAt, SEA } from '../src/world/terrain';
import { CALLIS_QUAY_X, COLD_HARBOUR, SALTPENNY, TOWNS } from '../src/world/morrow';
import { GAMMER_DRAFT, GAMMER_REACH } from '../src/world/gammer';

const S = 8;
const X0 = 3600, Z0 = -2900, X1 = 11300, Z1 = 4700;
const W = Math.ceil((X1 - X0) / S), H = Math.ceil((Z1 - Z0) / S);
console.log(`depth map ${W} x ${H}`);
const T0 = Date.now(), lap = (m: string) => console.log(`${((Date.now() - T0) / 1000).toFixed(1)}s ${m}`);
// Deep enough for her keel, with two blocks to spare under it
const deep = new Uint8Array(W * H);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) deep[j * W + i] = heightAt(X0 + i * S, Z0 + j * S) < SEA - GAMMER_DRAFT - 2 ? 1 : 0;
// Distance (in cells) to the nearest shoal: a two-pass chamfer
const dist = new Float32Array(W * H);
for (let k = 0; k < W * H; k++) dist[k] = deep[k] ? 1e9 : 0;
const pass = (order: number) => {
  const js = order > 0 ? [...Array(H).keys()] : [...Array(H).keys()].reverse();
  const is = order > 0 ? [...Array(W).keys()] : [...Array(W).keys()].reverse();
  for (const j of js) for (const i of is) {
    const k = j * W + i;
    if (!dist[k]) continue;
    for (const [di, dj, c] of [[-order, 0, 1], [0, -order, 1], [-order, -order, 1.414], [order, -order, 1.414]] as const) {
      const ni = i + di, nj = j + dj;
      if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
      dist[k] = Math.min(dist[k], dist[nj * W + ni] + c);
    }
  }
};
pass(1); pass(-1);
lap('depths and room');
/** Room for all of her, flippers out, and a margin: cells that far from any shoal. */
const ROOM = Math.ceil((GAMMER_REACH + 10) / S);
const ok = (i: number, j: number) => i >= 0 && j >= 0 && i < W && j < H && dist[j * W + i] >= ROOM;
const cellOf = (x: number, z: number): [number, number] => [Math.round((x - X0) / S), Math.round((z - Z0) / S)];
const at = (i: number, j: number): [number, number] => [X0 + i * S, Z0 + j * S];

/** The nearest clear water to a harbour (where she lies while calling). */
function berth(x: number, z: number): [number, number] {
  const [ci, cj] = cellOf(x, z);
  for (let r = 0; r < 120; r++) {
    let best: [number, number] | null = null, bd = Infinity;
    for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) {
      if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r || !ok(i, j)) continue;
      const d = Math.hypot(i - ci, j - cj);
      if (d < bd) { bd = d; best = [i, j]; }
    }
    if (best) return best;
  }
  throw new Error(`no berth near ${x}, ${z}`);
}

function astar(a: [number, number], b: [number, number]): [number, number][] {
  const N = W * H, g = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1);
  const heap: number[] = [], f = new Float32Array(N).fill(Infinity), closed = new Uint8Array(N);
  const push = (k: number) => { heap.push(k); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (f[heap[p]] <= f[heap[i]]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop()!; if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < heap.length && f[heap[l]] < f[heap[m]]) m = l; if (r < heap.length && f[heap[r]] < f[heap[m]]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  const s = a[1] * W + a[0], t = b[1] * W + b[0];
  g[s] = 0; f[s] = Math.hypot(a[0] - b[0], a[1] - b[1]); push(s);
  while (heap.length) {
    const k = pop();
    if (closed[k]) continue;
    closed[k] = 1;
    if (k === t) break;
    const i = k % W, j = (k - i) / W;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const ni = i + di, nj = j + dj;
      if (!ok(ni, nj)) continue;
      const n = nj * W + ni;
      // (a little cost for hugging the room's edge: she keeps to the middle of a channel when there's one)
      const c = g[k] + Math.hypot(di, dj) * (1 + 2 / Math.max(1, dist[n] - ROOM + 1));
      if (c < g[n]) { g[n] = c; from[n] = k; f[n] = c + Math.hypot(ni - b[0], nj - b[1]); push(n); }
    }
  }
  if (from[t] < 0) throw new Error(`no way from ${at(...a)} to ${at(...b)}`);
  const out: [number, number][] = [];
  for (let k = t; k >= 0; k = from[k]) out.unshift([k % W, Math.floor(k / W)]);
  return out;
}

/** Straight line in clear water between two cells? */
function sight(a: [number, number], b: [number, number]): boolean {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2);
  for (let s = 0; s <= n; s++) { const k = s / Math.max(1, n); if (!ok(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k))) return false; }
  return true;
}
/** Pulled tight: each corner kept only where the water won't let her cut it. */
function tighten(p: [number, number][]): [number, number][] {
  const out = [p[0]];
  let i = 0;
  while (i < p.length - 1) {
    // (forward from i while the line holds, a few cells' grace past a first miss; never a scan back from the end)
    let j = i + 1, miss = 0;
    for (let k = i + 2; k < p.length && miss < 6; k++) { if (sight(p[i], p[k])) { j = k; miss = 0; } else miss++; }
    out.push(p[j]); i = j;
  }
  return out;
}

// The calls, in her order round: up the east coast from Callis to Cold Harbour, west along the north coast and down
// the west (by the capes, so she goes round and not back), round the Keys' tail to Saltpenny, back east along the
// chain to Conch Key, and up the Glades' coast home to Callis
const CALLS = [
  { id: 'callis', name: 'Callis Roads', post: 'callis', near: [CALLIS_QUAY_X + 120, 1200] as [number, number] },
  { id: 'cold', name: 'Cold Harbour', post: 'coldharbour', near: [COLD_HARBOUR.x + 60, COLD_HARBOUR.z] as [number, number] },
  { id: 'salt', name: 'Saltpenny Key', post: 'saltpenny', near: [SALTPENNY.x, SALTPENNY.z + 120] as [number, number] },
  { id: 'conch', name: 'Conch Key', post: 'conch', near: [TOWNS.conch.x, TOWNS.conch.z + 60] as [number, number] },
];
/** Capes she goes round between calls: [after call i, points]. */
const CAPES: Record<number, [number, number][]> = {
  1: [[8900, -2400], [6400, -2500], [4700, -1700], [4500, 400], [4600, 2400], [3900, 3400]],
  2: [[4700, 4300]],
  3: [[6800, 3600], [8900, 2600]],
};
const berths = CALLS.map((c) => berth(...c.near));
const legs: [number, number][][] = [];
CALLS.forEach((_, i) => {
  const stops = [berths[i], ...(CAPES[i] ?? []).map(([x, z]) => berth(x, z)), berths[(i + 1) % CALLS.length]];
  let leg: [number, number][] = [];
  for (let k = 0; k < stops.length - 1; k++) { const p = astar(stops[k], stops[k + 1]); leg = leg.concat(k ? p.slice(1) : p); }
  legs.push(tighten(leg));
  lap(`leg ${i} (${leg.length} cells)`);
});

// Each leg as world points, corners rounded off (Chaikin) and laid out evenly every STEP blocks
const STEP = 12;
function smooth(p: [number, number][]): [number, number][] {
  // (long straights cut into short pieces first, so rounding a corner never cuts more than a few blocks off it)
  let q: [number, number][] = [];
  const raw = p.map(([i, j]) => at(i, j));
  for (let k = 0; k < raw.length - 1; k++) {
    const [ax, az] = raw[k], [bx, bz] = raw[k + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 40));
    for (let m = 0; m < n; m++) q.push([ax + ((bx - ax) * m) / n, az + ((bz - az) * m) / n]);
  }
  q.push(raw[raw.length - 1]);
  for (let r = 0; r < 4; r++) {
    const n: [number, number][] = [q[0]];
    for (let k = 0; k < q.length - 1; k++) {
      const [ax, az] = q[k], [bx, bz] = q[k + 1];
      n.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25], [ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]);
    }
    n.push(q[q.length - 1]);
    q = n;
  }
  // even spacing
  const out: [number, number][] = [q[0]];
  let carry = 0;
  for (let k = 0; k < q.length - 1; k++) {
    const [ax, az] = q[k], [bx, bz] = q[k + 1], d = Math.hypot(bx - ax, bz - az);
    let s = STEP - carry;
    while (s <= d) { out.push([ax + (bx - ax) * (s / d), az + (bz - az) * (s / d)]); s += STEP; }
    carry = d - (s - STEP);
  }
  out[out.length - 1] = q[q.length - 1];
  // Ease the turns: each point moved toward the average of its neighbours (a long window, several passes), kept
  // only where she'd still have her room there; the ends stay put (they're the calls)
  for (let pass = 0; pass < 12; pass++) {
    const prev = out.map((v) => [...v] as [number, number]);
    for (let k = 1; k < out.length - 1; k++) {
      const W2 = Math.min(10, k, out.length - 1 - k);
      let sx = 0, sz = 0;
      for (let d = -W2; d <= W2; d++) { sx += prev[k + d][0]; sz += prev[k + d][1]; }
      const nx = sx / (2 * W2 + 1), nz = sz / (2 * W2 + 1), [ci, cj] = cellOf(nx, nz);
      if (ok(ci, cj)) out[k] = [nx, nz];
    }
  }
  return out;
}
const course: [number, number][] = [], calls: { id: string; name: string; post: string; at: number }[] = [];
legs.forEach((leg, i) => {
  calls.push({ ...CALLS[i], at: course.length });
  const s = smooth(leg);
  course.push(...s.slice(0, -1).map(([x, z]) => [Math.round(x * 10) / 10, Math.round(z * 10) / 10] as [number, number]));
});
// Check the smoothed course: clear water under her the whole way
let bad = 0;
for (const [x, z] of course) { const [i, j] = cellOf(x, z); if (dist[j * W + i] < ROOM - 2) bad++; }
let len = 0;
for (let k = 0; k < course.length; k++) { const a = course[k], b = course[(k + 1) % course.length]; len += Math.hypot(b[0] - a[0], b[1] - a[1]); }
console.log(`${course.length} points, ${Math.round(len)} blocks round; ${bad} points short of room`);
calls.forEach((c, i) => console.log(`  ${c.name}: lies at ${course[c.at].join(', ')} (${Math.round(Math.hypot(course[c.at][0] - CALLS[i].near[0], course[c.at][1] - CALLS[i].near[1]))} off the harbour)`));

writeFileSync('src/data/gammerCourse.ts', `// Generated by scripts/gammercourse.ts (npm run -s gammer): Gammer's round of Morrow, a point every ${STEP} blocks,
// the course closing on itself, and where along it she lies at each harbour she calls at. world/gammer.ts sails it.
export const GAMMER_COURSE: [number, number][] = ${JSON.stringify(course)};
export const GAMMER_CALLS: { id: string; name: string; post: string; at: number }[] = ${JSON.stringify(calls.map(({ id, name, post, at }) => ({ id, name, post, at })))};
`);
console.log('wrote src/data/gammerCourse.ts');
