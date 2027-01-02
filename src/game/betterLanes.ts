// Roads for things on wheels in Much Better and Old Money (game/MuchBetter.ts, game/Buggies.ts): a loop of points, with the corners rounded off.

export type P2 = [u: number, v: number];
/** Half a block between one point and the next, all the way round. `stops`: how far along each place to stop is, and whose it is. */
export interface Lane<A extends string = string> { at: Float32Array; len: number; stops: { s: number; arm: A }[] }
const STEP = 0.5;
export function lane<A extends string>(pts: readonly P2[], stops: [P2, A][]): Lane<A> {
  const out: number[] = []; let left = 0;
  for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length], d = Math.hypot(bx - ax, by - ay); let t = left; while (t < d) { out.push(ax + (bx - ax) * t / d, ay + (by - ay) * t / d); t += STEP; } left = t - d; }
  // (corners rounded off: a few passes of averaging along the way)
  const n = out.length / 2; let a = Float32Array.from(out); for (let k = 0; k < 9; k++) { const b = new Float32Array(a.length); for (let i = 0; i < n; i++) for (let q = 0; q < 2; q++) b[i * 2 + q] = (a[((i + n - 2) % n) * 2 + q] + a[i * 2 + q] * 2 + a[((i + 2) % n) * 2 + q]) / 4; a = b; }
  const near = ([u, v]: P2) => { let best = 0, bd = 1e9; for (let i = 0; i < n; i++) { const d = Math.hypot(a[i * 2] - u, a[i * 2 + 1] - v); if (d < bd) { bd = d; best = i; } } return best * STEP; };
  return { at: a, len: n * STEP, stops: stops.map(([p, arm]) => ({ s: near(p), arm })).sort((x, y) => x.s - y.s) };
}
/** Where you are this far round it (k: 0 for east, 1 for south). */
export function laneAt(ln: Lane, s: number, k: 0 | 1): number { const n = ln.at.length / 2, f = (((s % ln.len) + ln.len) % ln.len) / STEP, i = Math.floor(f) % n, t = f - Math.floor(f); return ln.at[i * 2 + k] * (1 - t) + ln.at[((i + 1) % n) * 2 + k] * t; }
