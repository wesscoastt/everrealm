// Where things stand in Mizuholm's barn story and the Lamp House's (data/content/mizuholm.ts, lampHouse.ts). No imports
// here: the plants (world/Vegetation.ts) and the props both read it.

/** The barn: its middle, its floor, and half its length (along x) and width. */
export const BARN = { x: -2804.5, y: 17, z: 2729.4, hx: 4.3, hz: 2.2 };
/** The rail the lampman does first. */
export const RAIL = { x: -2333, y: 18, z: 2675.5 };
/** The miller's veranda, where the beams went. */
export const PORCH = { x: -2821, y: 18, z: 2728.22 };

/** Ground nothing grows on: burnt once, and trodden since. */
export const trodden = (x: number, z: number): boolean => x > BARN.x - 5.4 && x < BARN.x + 6.6 && z > BARN.z - 3 && z < BARN.z + 3;
