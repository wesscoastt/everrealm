import type { Cine } from '../../game/Cinema';
import { CLOSING } from './closing';
import { BELL_RANG } from './bigWater';
import { LIGHT_SOUTH } from './lightSouth';
import { OVER_STAIR } from './overStair';

/** Every cinematic there is, in the story's order (game/Cinema.ts plays them; the journal's story page has the ones you've seen). */
export const CINES: Cine[] = [OVER_STAIR, LIGHT_SOUTH, BELL_RANG, CLOSING];
export const CINE: Map<string, Cine> = new Map(CINES.map((c) => [c.id, c]));
