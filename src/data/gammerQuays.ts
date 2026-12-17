import { FERRY_PLAN } from './ferries';
import { POSTS } from './travel';

// Where the Back's rowers wait on the quay at each of Gammer's four calls (data/content/gammer.ts has them; world/gammer.ts
// her round): beside the root of the Kittiwake's jetty where there is one, a step to its side and a step inland, and at
// Conch Key by the post, where there's no jetty and the Back's boat runs up the beach.
const besideJetty = (i: number): [number, number] => {
  const p = FERRY_PLAN.kittiwake!.piers[i], dx = p.to[0] - p.from[0], dz = p.to[1] - p.from[1], L = Math.hypot(dx, dz) || 1;
  return [Math.floor(p.from[0] - (dx / L) * 2 - (dz / L) * 2.5) + 0.5, Math.floor(p.from[1] - (dz / L) * 2 + (dx / L) * 2.5) + 0.5];
};
const conch = POSTS.find((p) => p.id === 'conch')!;

/** Each call's rower: where they stand, [x, z], by the call's id (data/gammerCourse.ts GAMMER_CALLS). */
export const GAMMER_QUAYS: Record<string, [number, number]> = {
  salt: besideJetty(0),
  callis: besideJetty(1),
  cold: besideJetty(2),
  conch: [conch.x + 3, conch.z + 2.5],
};
