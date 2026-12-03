import type { GameApi } from '../../game/api';
import { at, killed } from './kit';
import type { RegionContent } from './types';
// Ketley Arches and the Hollow Oak (data/places_regional.ts), literal: importing places_regional from here makes a cycle
const MOSSGATE = { x: 176, z: 860 }, OAK = { x: 304, z: 600 };

// III. WRONG WAY ROUND, deepened (docs/STORY_ACT_ONE_REBUILD.md; owner 2026-12-03: the opening chapters were "very
// boring" and went "fast"):
//   - Wynn Carrow is counting tally marks on the arches when you arrive, and talking to himself about it;
//   - the near arch is one of three to read now: the west arch's carving shows the ropes drawn tight, and the east
//     arch's tally runs to forty-one and stops (the Weatherholms' forty-one, Act II);
//   - the thornwolves at the Hollow Oak have their dam with them, and she has to be seen off too.
// Wynn's talk is still in story.ts.

const Q = 'storyMossgate';
/** The near arch (places_regional.ts mossArch) and the two at the ends of the row (world/sites.ts buildMossgate). */
export const ARCHES = ['archRead', 'archReadW', 'archReadE'];
export const archesRead = (g: GameApi) => ARCHES.filter((k) => g.flag(k)).length;
export const damDown = (g: GameApi) => killed(g, 'oakDam') >= 1;

export const WRONG_WAY: RegionContent = {
  id: 'wrongWay',
  readables: {
    mossArchW: {
      title: 'The west arch, Ketley',
      body: 'The westmost arch of the row. The same groove across the north face of the lintel, polished by something that pulled on it for years.\n\nLow on the east pillar, a carving: the field again, and the ropes from its corners drawn straight and tight, all of them leaning the same way, like the stays of a mast in a gale.\n\nUnder it, cut later and badly, a hand.',
      effect: (g) => g.setFlag('archReadW', 1),
    },
    mossArchE: {
      title: 'The east arch, Ketley',
      body: 'The eastmost arch. Its pillars are covered in tally marks cut in fives, like the others, but these are in rows, and every row is the same length.\n\nYou count one row. Forty-one. And the next. Forty-one. Eight rows of forty-one, cut by the same hand, and then a ninth row that stops at nineteen.\n\nUnder the ninth row there is nothing at all.',
      effect: (g) => g.setFlag('archReadE', 1),
    },
  },
  things: [
    { id: 'mossArchW', x: MOSSGATE.x - 11.5, z: MOSSGATE.z + 1.5, label: 'Look at the west arch', radius: 2.6, read: 'mossArchW', when: (g) => at(g, Q) === 'arch' && !g.flag('archReadW') },
    { id: 'mossArchE', x: MOSSGATE.x + 16.5, z: MOSSGATE.z + 1.5, label: 'Look at the east arch', radius: 2.6, read: 'mossArchE', when: (g) => at(g, Q) === 'arch' && !g.flag('archReadE') },
  ],
  spawns: [
    // The pack's dam, at the den mouth under the Oak's roots
    { tag: 'oakDam', type: 'thorndam', at: [[OAK.x + 2, OAK.z + 12]], when: (g) => at(g, Q) === 'oak' },
  ],
  scenes: [
    {
      // Wynn, alone with his arches, counting
      id: 'n3Wynn', at: [MOSSGATE.x, MOSSGATE.z], r: 22, when: (g) => at(g, Q) === 'wynn',
      beats: [
        { who: 'wynn', to: [MOSSGATE.x + 16.5, MOSSGATE.z + 2.2], face: [MOSSGATE.x + 16, MOSSGATE.z], anim: 'read', say: 'Thirty-nine, forty, forty-one.' },
        { who: 'wynn', anim: 'read', say: 'Forty-one. Again. Eight times forty-one, and nineteen.', wait: 3.6 },
        { who: 'wynn', anim: 'idle', say: 'Who counts the same forty-one people eight times over?' },
        { who: 'wynn', to: [MOSSGATE.x - 2.5, MOSSGATE.z + 4.5], face: 'you', anim: 'talk', say: 'You. If you\'re from the Charter, you\'re eleven years late. If Ilse sent you, come here.' },
      ],
    },
  ],
};
