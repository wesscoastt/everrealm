// The realm's clock. Everyone online shares one time of day: the hour comes from the realm
// server's clock (handed over when you connect), not from how long you've been playing, so dawn
// breaks for the whole server at once. Offline, this browser's clock stands in.
//
// A day lasts 24 real minutes: one game hour to the real minute.

import { yearHour } from '../data/newYear';

export const DAY_MINUTES = 24;

/** Server time minus this browser's time, in ms (0 until the server has said). */
let skew = 0;

export function setRealmTime(serverMs: number): void {
  if (Number.isFinite(serverMs)) skew = serverMs - Date.now();
}

/** Milliseconds on the realm's clock. */
export function realmNow(): number { return Date.now() + skew; }

/** The hour of the day on the realm's clock, 0 up to 24. */
export function realmHour(now = realmNow()): number {
  const minutes = now / 60_000;
  return ((minutes % DAY_MINUTES) / DAY_MINUTES) * 24;
}

/** A shift on the hour (the dev hour command, a cutscene's chosen hour): the sky and the city clocks both follow it. */
let hourShift = 0;
export function setHourShift(h: number): void { hourShift = Number.isFinite(h) ? h : 0; }

/** The hour the world keeps, 0 up to 24: the realm's, plus any shift. Shops, beds and clocks go by it. */
export function worldHour(): number { return (((realmHour() + hourShift) % 24) + 24) % 24; }
/** A story's own hour (data/content: RegionContent.skies): the night of the Big Water is a night whenever you come to it. Only
 *  the sky's: shops and beds keep the realm's. It goes round to it quickly rather than jumping. */
let storyH: number | null = null;
export function easeStoryHour(want: number | null, dt: number): void {
  const real = (() => { const h = worldHour(); return yearHour(realmNow(), h) ?? h; })();
  if (want === null && storyH === null) return;
  const to = want ?? real, at = storyH ?? real, ahead = (((to - at) % 24) + 24) % 24, step = dt * 2.2;
  // (on round the clock, or back if that's only a little way)
  const d = ahead > 21 ? Math.max(ahead - 24, -step) : Math.min(ahead, step);
  if (want === null && Math.abs(d) < step * 0.99) { storyH = null; return; }
  storyH = (at + d + 24) % 24;
}
/** ...or at once (a cinematic's: game/Cinema.ts). */
export function setStoryHour(h: number | null): void { storyH = h; }
/** The hour the sky shows: the same, but that the year's let in after dark whatever time it is (data/newYear.ts), and nobody shuts up shop for it. */
export function skyHour(): number { if (storyH !== null) return storyH; const h = worldHour(); return yearHour(realmNow(), h) ?? h; }
