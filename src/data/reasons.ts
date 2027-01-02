import { weatherAt } from '../world/weather';
import type { RegionId } from '../world/terrain';

// Why a thing happens (docs/LIVING_WORLD.md, milestone 2: events that start because of something). The rain puts the ford up. Nobody's left to eat the
// boars, and that was you. The weather runs on the realm's own clock, so what it's been doing for the last half hour can be asked, and every player gets
// the same answer; what you've done yourself is counted in your own save.

export interface Reason {
  /** It's raining, or has in the last quarter of an hour; hard, for a storm; or it hasn't for a good while, and it's day. */
  sky?: 'rain' | 'storm' | 'snow' | 'mist' | 'dry' | 'clear';
  /** Between these hours (round midnight if the first is later). */
  hours?: [number, number];
  /** You've put down so many of these since it last happened. */
  culled?: { types: string[]; n: number };
  /** One of your own counts (n:<count>) has gone up by so much since it last happened. */
  since?: { count: string; n: number };
}
export interface ReasonCtx { region: RegionId; hour: number; /** Realm seconds. */ now: number; flag(k: string): unknown }

const SLOT = 420;
const num = (v: unknown) => Number(v ?? 0) || 0;
/** What your own doings come to, for a reason that counts them (kept as evb:<event> when it's over). */
export function tally(r: Reason, flag: (k: string) => unknown): number {
  return r.culled ? r.culled.types.reduce((a, t) => a + num(flag('killed:' + t)), 0) : r.since ? num(flag('n:' + r.since.count)) : 0;
}
export function holds(r: Reason, id: string, c: ReasonCtx): boolean {
  if (r.hours) { const [a, b] = r.hours; if (a < b ? c.hour < a || c.hour >= b : c.hour < a && c.hour >= b) return false; }
  if (r.culled || r.since) { if (tally(r, c.flag) - num(c.flag('evb:' + id)) < (r.culled?.n ?? r.since!.n)) return false; }
  if (r.sky) {
    const w = (k: number) => weatherAt(c.region, c.hour, c.now - k * SLOT), past = [0, 1, 2].map(w);
    if (r.sky === 'rain' && !past.some((q) => q.precip > 0 && !q.snow)) return false;
    if (r.sky === 'storm' && !past.some((q) => q.precip > 0.5 && !q.snow)) return false;
    if (r.sky === 'snow' && !past.some((q) => q.precip > 0 && q.snow)) return false;
    if (r.sky === 'mist' && past[0].mist < 0.45) return false;
    if (r.sky === 'clear' && (past[0].precip > 0 || past[0].cloud > 0.25)) return false;
    if (r.sky === 'dry' && (c.hour < 9 || c.hour > 19 || [0, 1, 2, 3, 4].some((k) => w(k).precip > 0))) return false;
  }
  return true;
}
