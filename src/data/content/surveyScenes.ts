import type { GameApi } from '../../game/api';
import { at } from './kit';
import type { RegionContent, SceneDef } from './types';

// VI. THE SURVEYOR'S GIRL, staged (docs/STORY_ACT_ONE_REBUILD.md; owner 2026-12-03: the opening chapters were "very
// boring"; the main story should play like GW2's and ESO's): Ottilie walks the line with you. At each chalk cross
// she goes to her level, waits while you stand the staff, and calls the reading aloud. When the third comes in she
// gets up and looks at Harrowgate's test cut before she says anything. The chapter's talk is in actOne.ts.

const Q = 'storyOttilie';
// The Glass Kirk (data/places_regional.ts TEMPLE), literal: importing it from here makes a cycle. The crosses are
// actOne.ts LINE; the test cut is world/sites.ts buildTemple's, cx + 9 to cx + 13.
const K = { x: 1190, z: 1800 };
const CUT: [number, number] = [K.x + 11, K.z];
const CROSS: [number, number][] = [[K.x + 2.5, K.z - 3.5], [K.x + 8.5, K.z + 2.5], [K.x + 15.5, K.z - 1.5]];
// Where she sets up the level for each: a few strides back along the line, looking at the cross
const LEVEL: [number, number][] = [[K.x - 3.5, K.z - 4.5], [K.x + 2.5, K.z + 4.5], [K.x + 7.5, K.z - 3]];
const FLAG = ['ottL1', 'ottL2', 'ottL3'];
const readings = (g: GameApi) => FLAG.filter((k) => g.flag(k)).length;
const O = 'comp_ottilie';

/** The reading at cross i: she goes to her level first, and holds until you've stood the staff. */
const reading = (i: number, setUp: string, calls: { say: string; anim?: 'crouch' | 'read' | 'talk' | 'idle'; face?: [number, number] | string; wait?: number }[]): SceneDef => ({
  id: `n6L${i + 1}`, at: CROSS[i], r: 12,
  when: (g) => at(g, Q) === 'line' && readings(g) === i,
  beats: [
    { who: O, to: LEVEL[i], face: CROSS[i], anim: 'crouch', say: setUp },
    { who: O, anim: 'crouch', wait: 0.4, until: (g) => !!g.flag(FLAG[i]) || at(g, Q) !== 'line' },
    ...calls.map((c) => ({ who: O, anim: c.anim ?? 'crouch', face: c.face, say: c.say, wait: c.wait })),
  ],
});

export const SURVEY_SCENES: RegionContent = {
  id: 'surveyScenes',
  scenes: [
    reading(0, 'First cross, by the star. Staff on it, brass foot down, and hold it upright. Properly upright.', [
      { say: 'Hold it. Hold it. Don\'t breathe on it.' },
      { say: 'A quarter. A quarter of an inch, here by the star.', anim: 'read' },
      { say: 'That\'s nothing. That could be my line sagging. Next cross, halfway along.', anim: 'talk', face: 'you' },
    ]),
    reading(1, 'Halfway. Same again. Dead on the cross.', [
      { say: 'Half an inch.' },
      { say: 'I\'ll read it again.', wait: 2.8 },
      { say: 'Half an inch. That\'s twice the first one. Floors don\'t do that.', anim: 'read' },
      { say: 'Last one. The cross by their stakes.', anim: 'talk', face: 'you' },
    ]),
    reading(2, 'Last one. By Harrowgate\'s stakes. Take your time.', [
      { say: 'An inch.' },
      { say: 'An inch and a quarter.', wait: 3 },
      // She gets up, and looks at the cut, and says nothing for a while
      { say: '', anim: 'idle', face: CUT, wait: 4 },
      { say: 'That\'s where they bored. In the spring. Four holes, right through the cap.', anim: 'idle', face: CUT },
      { say: 'I need to sit down and write this out properly before I believe it. Come and find me by my things.', anim: 'talk', face: 'you' },
    ]),
  ],
};
