import type { Cine } from '../../game/Cinema';
import { CLOSING } from './closing';
import { BELL_RANG } from './bigWater';
import { LIFT_FLOOR } from './liftFloor';
import { LIGHT_SOUTH } from './lightSouth';
import { OLD_TOWER, TOWER_HOME } from './oldTower';
import { OVER_STAIR } from './overStair';
import { THIRTY_NINE } from './thirtyNine';

/** Every cinematic there is, in the story's order (game/Cinema.ts plays them; the journal's story page has the ones you've seen). */
export const CINES: Cine[] = [LIFT_FLOOR, OLD_TOWER, TOWER_HOME, OVER_STAIR, LIGHT_SOUTH, THIRTY_NINE, BELL_RANG, CLOSING];
export const CINE: Map<string, Cine> = new Map(CINES.map((c) => [c.id, c]));
