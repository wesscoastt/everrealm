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
/** The hour the sky shows: the same, but that the year's let in after dark whatever time it is (data/newYear.ts), and nobody shuts up shop for it. */
export function skyHour(): number { const h = worldHour(); return yearHour(realmNow(), h) ?? h; }
