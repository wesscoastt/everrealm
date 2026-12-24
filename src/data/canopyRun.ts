import { onFloor } from '../world/perch';

// THE HIGH ROAD (docs/CONTINENT3.md "Sallow trials"): round Perch on foot, by the grown walks, floor to floor, against the clock. No horses, no
// wings, and if you touch the ground you've stopped being on it. (data/content/sallowTrials.ts is who asks; game/CanopyRun.ts is the running.)

export interface Post { x: number; z: number; y: number }
const p = (id: string, deg: number, d: number): Post => onFloor(id, deg, d);
/** Where it starts and ends: on the Stair Tree's floor, by Darnel. */
export const START = p('stair', 262, 9);
/** The posts, in order: down to the Loan, back up round the Baskets, along to the Horn and the lamps, out to the Seed House, and home by the table. */
export const POSTS: Post[] = [
  p('loan', 45, 8), p('loan', 300, 8), p('baskets', 118, 8), p('baskets', 10, 8), p('horn', 180, 6.5), p('horn', 78, 6.5), p('lamps', 272, 8), p('lamps', 62, 8),
  p('seed', 300, 8), p('seed', 230, 8), p('lamps', 80, 8), p('lamps', 200, 8), p('table', 20, 10), p('table', 120, 10), START,
];
/** How far it is, post to post, and what it takes. (You run at 5.4 a second, and 8 while your wind lasts.) */
export const LONG = POSTS.reduce((n, q, i) => { const a = i ? POSTS[i - 1] : START; return n + Math.hypot(q.x - a.x, q.z - a.z, q.y - a.y); }, 0);
export const TIMES = { gold: Math.round(LONG / 5.8), silver: Math.round(LONG / 5), bronze: Math.round(LONG / 3.9) };
export const PAY = { gold: 220, silver: 160, bronze: 110, slow: 60 } as const;
/** Under this, you're on the ground. */
export const OFF = 36;
