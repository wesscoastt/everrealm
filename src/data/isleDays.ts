import type { GameApi } from '../game/api';
import { utcDay, utcWeek } from './calendar';

// THE ISLES' OWN DAYS (docs/CONTINENT3.md "Island festivals"): each of Serra's seven isles keeps a day of the week, and on it there's flags out and
// something you can do there you can't do on any other. A ribbon from each, and it pays once a week. (What happens is data/content/isleDays.ts.)

export type IsleId = 'lazaret' | 'murra' | 'bells' | 'salt' | 'corrie' | 'brother' | 'torama';
export interface IsleDay { id: IsleId; isle: string; /** 0 is Sunday. */ dow: number; day: string; name: string; ribbon: string; colour: string; host: string }
export const ISLE_DAYS: IsleDay[] = [
  { id: 'lazaret', isle: 'the Lazaret', dow: 1, day: 'Monday', name: 'Airing Day', ribbon: 'white', colour: '#f2eee2', host: 'lz_tjerk' },
  { id: 'murra', isle: 'Murra', dow: 2, day: 'Tuesday', name: 'the Quiet', ribbon: 'green', colour: '#4aa88a', host: 'mu_beppa' },
  { id: 'bells', isle: 'the Bell Rocks', dow: 3, day: 'Wednesday', name: 'the Long Wind', ribbon: 'red', colour: '#b8342a', host: 'br_tjitske' },
  { id: 'salt', isle: 'Salt Holm', dow: 4, day: 'Thursday', name: 'Bench Day', ribbon: 'blue', colour: '#3a5a9a', host: 'sh_trijn' },
  { id: 'corrie', isle: 'Corrie', dow: 5, day: 'Friday', name: 'the Friday Count', ribbon: 'brown', colour: '#8a5a34', host: 'kr_peigi' },
  { id: 'brother', isle: 'the Brother’s Isle', dow: 6, day: 'Saturday', name: 'the Spares', ribbon: 'yellow', colour: '#e0b040', host: 'bi_wendel' },
  { id: 'torama', isle: 'Tor Ama', dow: 0, day: 'Sunday', name: 'the Swap', ribbon: 'pink', colour: '#e08a9a', host: 'ta_areti' },
];
export const ISLE = Object.fromEntries(ISLE_DAYS.map((d) => [d.id, d])) as Record<IsleId, IsleDay>;
/** Today's isle, on the realm's own calendar, the same for everybody. */
export const isleToday = (day = utcDay()): IsleDay => ISLE_DAYS.find((d) => d.dow === (((day + 4) % 7) + 7) % 7)!;
/** Whether it's this isle's day. (`isleDay` stands in for the calendar in the checks: scripts/questwalk.ts has no Tuesdays.) */
export const isOn = (g: GameApi, id: IsleId): boolean => (g.flag('isleDay') ?? isleToday().id) === id;
export const doneThisWeek = (g: GameApi, id: IsleId): boolean => g.flag('isW:' + id) === utcWeek();
export const ribbons = (g: Pick<GameApi, 'flag'>): number => ISLE_DAYS.filter((d) => !!g.flag('isR:' + d.id)).length;

/** How many sheep are in the pen on Corrie this week, and which corner of it each has got. */
export const SHEEP = Array.from({ length: 20 }, (_, i) => i);
export const flock = (week = utcWeek()): number => 11 + ((week * 5) % 7 + 7) % 7;
export const inPen = (i: number, week = utcWeek()): boolean => (((i * 7 + week * 3) % 20) + 20) % 20 < flock(week);
