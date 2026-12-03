import type { GameApi } from '../../game/api';
import { at } from './kit';
import type { RegionContent } from './types';
// Gallows Knap (data/places_regional.ts CROWN), literal: importing places_regional from here makes a cycle
const CROWN = { x: 1250, z: 1250, hallFloor: 7, cutFloor: 3 };

// IV. UNDER THE CROWN, deepened (docs/STORY_ACT_ONE_REBUILD.md; owner 2026-12-03: the opening chapters went "fast"):
// Joan's survey notes end "Lost Ennis and Pol." Before the tally wall, find what's left of them in the deep cut, so
// the place has its weight before the builders' record does. The rest of the chapter is in story.ts and
// storyQuests.ts.

const Q = 'storyCrown';
const LOST: [string, number, number, string, string][] = [
  ['crownEnnis', CROWN.x + 29.5, CROWN.z + 40.5, 'Look at the lamp in the cut', 'A miner\'s lamp on its side in the dust, the glass cracked, the wick burnt down to nothing. Beside it a tally stick, notched in fives for every shift, with ENNIS cut into the end in square capitals. The last notch is only half cut, as if the knife was put down to do something else.'],
  ['crownPol', CROWN.x + 33.5, CROWN.z + 44.5, 'Look at the boots by the wall', 'A pair of boots, set side by side against the wall of the cut, laces tucked in, the way a man leaves them at a door. Tucked in one is a page torn from a pocket book: "Joan. Floor came up under Ennis a yard. Gone in the gap. Going back for him. If not, my pay to my mother at Kelderby. Pol."'],
];
export const lostFound = (g: GameApi) => LOST.filter(([id]) => g.flag(id)).length;

export const CROWN_SCENES: RegionContent = {
  id: 'crownScenes',
  things: LOST.map(([id, x, z, label, text]) => ({
    id, x, z, y: CROWN.cutFloor, label, radius: 2.2,
    when: (g: GameApi) => (at(g, Q) === 'queen' || at(g, Q) === 'tally') && !g.flag(id),
    use: (g: GameApi) => { g.setFlag(id, 1); g.toast(text); },
  })),
};
export const LOST_SPOTS = LOST.map(([id, x, z, label]) => ({ id, x, z, label }));
