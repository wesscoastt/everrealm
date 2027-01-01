// Where things stand in the side stories of Saltpenny Key (data/content/saltpennyPost.ts): the people, the things you
// look at, and what shows for it after (data/storyProps.ts). No imports, so anything may use it.

/** The north pier: a hostage's desk, facing out to sea, and room behind it for another. The middle pier: a bench to miss the boat from. */
export const PIER = {
  desk: { x: 4737.8, y: 18, z: 3659.6 }, tub: { x: 4737.1, y: 18, z: 3659.6 }, narcis: { x: 4737.8, y: 18, z: 3659.6 }, sea: { x: 4730, z: 3659.6 },
  dolors: { x: 4745.5, y: 18, z: 3660.6 }, seat2: { x: 4740.5, y: 18, z: 3659.6 }, land: { x: 4750, z: 3659.6 },
  bench: { x: 4727, y: 18, z: 3698.55 }, benchHim: { x: 4726.5, y: 18, z: 3698.6 }, benchHer: { x: 4727.5, y: 18, z: 3698.6 }, boat: { x: 4727, z: 3706 },
};
/** Lost Property, on the Long Walk: its counter, who's each side of it, its step, the oar with no ring, and the end of the pier. */
export const LOST = {
  stall: { x: 4862, y: 18, z: 3706.4 }, jemima: { x: 4862.5, y: 18, z: 3706.9 }, walk: { x: 4862, z: 3700 }, denny: { x: 4860.9, y: 18, z: 3704.8 }, inside: { x: 4860.8, y: 18, z: 3706.9 },
  step: { x: 4865.3, y: 18, z: 3704.6 }, oar: { x: 4964, y: 18, z: 3705.2 }, pier: { x: 4686.8, y: 18, z: 3659.6 }, out: { x: 4676, z: 3659.6 },
};

/** Northgate's outwork, outside the gate (data/content/nightShift.ts): the wall runs east from the old end of it. */
export const OUTWORK = {
  wall: { x: 6945, y: 40, z: -1391 }, old: { x: 6934.6, y: 40, z: -1391 }, more: { x: 6956.4, y: 40, z: -1391 }, gap: { x: 6945, y: 40, z: -1392.3 }, hobart: { x: 6933.3, y: 40, z: -1393.7 }, cart: { x: 6931.3, y: 40, z: -1394.4 },
  heap: { x: 6949.6, y: 40, z: -1393.6 }, own: { x: 6941.5, y: 41, z: -1396.4 }, grave: { x: 6939.4, y: 40, z: -1389.6 }, sit: { x: 6942.2, y: 40, z: -1393.2 }, next: { x: 6954.5, y: 40, z: -1392.4 }, road: { x: 6933.5, z: -1400 },
};
/** The creek under Reedwater's west walk, where they keep the school punt (data/content/nightShift.ts). */
export const CREEK = {
  school: { x: 7632.1, y: 15.95, z: 2529.5, ry: 0.35 }, punter: { x: 7631.59, y: 16.07, z: 2528.1 }, front: { x: 7632.52, y: 16.07, z: 2530.65 }, ahead: { x: 7635, z: 2537.5 },
  puntE: { x: 7625.8, y: 15.95, z: 2521.7, ry: 0.94 }, puntB: { x: 7619.8, y: 15.95, z: 2517.1, ry: 0.9 }, enoch: { x: 7637.4, y: 18, z: 2529.6 }, post: { x: 7638.6, y: 18, z: 2529.6 }, barnaby: { x: 7624.5, y: 18, z: 2529.2 },
  string: { x: 7641.5, y: 18, z: 2526 }, corner: { x: 7633.5, y: 18, z: 2526.5 }, chair: { x: 7635.6, y: 18, z: 2530.6 }, bow: { x: 7635.4, y: 18, z: 2529.2 }, steps: { x: 7634.5, y: 16, z: 2530.6 },
};
