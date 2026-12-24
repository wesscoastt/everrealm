import { utcWeek } from './calendar';

// SAINT ILSE'S DOME (docs/CONTINENT3.md "The cathedral builders"). It's been going up for a hundred and forty years and it goes on going up: a
// course a week, on the realm's own calendar, the same for everybody, until the last ring meets the lantern in the spring of 2027. (World/sites.ts
// buildAmbryTop lays as many courses as there are; the weekly work and the writing under the tiles are data/content/domeTiles.ts.)

/** The courses there are in it, and how many were up at the end of 2026. The first new one goes on in the week of Monday 28 December 2026. */
export const COURSES = 19, WERE_UP = 6;
const FIRST = utcWeek(Date.UTC(2026, 11, 28));
/** How many courses are up in a week. */
export const coursesUp = (week = utcWeek()): number => Math.max(WERE_UP, Math.min(COURSES, WERE_UP + 1 + week - FIRST));
export const domeClosed = (): boolean => coursesUp() >= COURSES;
/** How many were up when you came into the world: what's built, and where the boards are, until you come in again. */
export const UP = coursesUp();
/** The shell's outer half-width at a course: the drum's (23) at the foot, the lantern ring's (5) at the top. */
export const shellR = (h: number) => 5 + 18 * Math.sqrt(Math.max(0, 1 - (h / COURSES) ** 2));
/** The tilers' boards, a stage hung on the east side level with the course they're on: its inner edge and its floor (a stand height), from the
 *  drum's middle and the cathedral's floor. The basket goes up to it, and it goes up with the dome. */
export const STAGE = { r0: Math.ceil(shellR(Math.min(UP, COURSES)) + 0.5), deep: 4, half: 5, up: 30 + UP };
