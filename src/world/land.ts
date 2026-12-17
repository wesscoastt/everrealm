import { inMorrowWaters } from './morrow';
import { inSerra } from './serra';

// The lands of the one world: the Charter Counties (the first continent, and its isles) to the west,
// Morrow (the second) east of them across the open sea (world/morrow.ts sets it down there), and Serra
// (the third) south of the Counties across the sea (world/serra.ts). They were separate maps once, each
// loaded on its own page; now they're one world, and you can sail or swim from one to another (it takes a
// while). What's in which land is a tag on the data (land), and where you are is a matter of where you
// stand (landAt).

export type LandId = 'counties' | 'morrow' | 'serra';
export const LANDS: LandId[] = ['counties', 'morrow', 'serra'];
export const LAND_NAMES: Record<LandId, string> = { counties: 'The Charter Counties', morrow: 'Morrow', serra: 'Serra' };

/** The land a point of the world is in (without z, a point in Serra's square reads as the Counties'). */
export const landAt = (x: number, z = 0): LandId => (inMorrowWaters(x, z) ? 'morrow' : inSerra(z) ? 'serra' : 'counties');

/** Whatever's tagged for a land (no land given: the Counties) is in it. */
export const landOf = (x: { land?: LandId }): LandId => x.land ?? 'counties';
