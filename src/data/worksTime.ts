// The Works' time (data/content/tenToSix.ts). Harrowgate Works' hooter goes ten minutes early and has for eleven years, so every clock in the place has been
// set ten minutes on to hide it. The clocks' hands read this (world/siteProps.ts), and so does the hooter (game/Soundmarks.ts); the game sets it from how
// the story went. No imports, so anything may use it.
export const WORKS = { fast: 10 };

/** Where things stand in the yard: the hooter and the man who blows it, three clocks, and the gateway. */
export const YARD = {
  hooter: { x: 1000.5, y: 25, z: 1012.6 }, enos: { x: 998.9, y: 25, z: 1011.7 }, gate: { x: 1003.3, y: 25, z: 1019.6 }, road: { x: 1000, z: 1030 },
  clock: { x: 1003.5, y: 25, z: 1000.5 }, canteen: { x: 985.1, y: 29.05, z: 1007.94 }, ward: { x: 984.07, y: 28.5, z: 1021.1 },
};
/** Liftwick: the scale by the lift, and the front of the Solers' old hut up on the big slab. */
export const SCALE = {
  plate: { x: 7867.2, y: 45, z: 261.4 }, man: { x: 7867.2, y: 45.17, z: 261.5 }, clerk: { x: 7864.9, y: 45, z: 261.9 }, road: { x: 7867, z: 250 },
  stones: { x: 7853.3, y: 62, z: 431.5 }, merce: { x: 7861.3, y: 62, z: 429.5 }, cradle: { x: 7862.3, y: 62, z: 429.8 }, seat: { x: 7859.3, y: 62, z: 430.45 }, out: { x: 7859, z: 418 }, mark: { x: 7853.2, y: 62, z: 424.1 }, line: { x: 7854.5, z: 425.5 },
};
