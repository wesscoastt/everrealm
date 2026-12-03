import type { GameApi } from '../../game/api';
import type { NpcDef } from '../npcs';
import { at, killed } from './kit';
import type { RegionContent } from './types';

// VII. THE LIFT, staged (docs/STORY_ACT_ONE_REBUILD.md; owner 2026-12-03: the main story should play like GW2's and
// ESO's):
//   - before the floor goes, Hilda's foreman is driving the crew at the cut, and the crew are uneasy (the lift itself
//     waits for this to play: game/Game.ts updateLift);
//   - the crack breathes out a second wave of jellies before Old Glass comes up, with Joan calling it from the edge.
// VIII. FORTY FEET, staged:
//   - the crew come back to look at the raised floor and argue about it;
//   - the crack breathes out two more jellies while you're down in the cut with Ottilie's staff.

const Q = 'storyLift';
// The cut at the east end of the Kirk floor (game/Game.ts LIFT; data/places_regional.ts TEMPLE), literal: importing
// places_regional from here makes a cycle
const CUT = { x: 1201, z: 1800 }, K = { x: 1190, z: 1800 };
export const liftJellies = (g: GameApi) => Math.min(3, killed(g, 'lift')) + Math.min(3, killed(g, 'lift2'));
const atCut = (g: GameApi) => at(g, Q) === 'cut' && !g.flag('templeLifted');
const FORTY = 'storyFortyFeet';
/** After the lift, while Ottilie measures it: the crew are back at their tents off the east end. */
const afterLift = (g: GameApi) => at(g, FORTY) === 'ottilie' || at(g, FORTY) === 'read';
// Their tents (world/sites.ts buildTemple: cx + 22 and cx + 24)
const TENTS = { x: K.x + 20, z: K.z };

const crew = (id: string, name: string, title: string, xz: [number, number], anim: 'idle' | 'dig', look: NpcDef['look'], when = atCut, face: [number, number] = [CUT.x, CUT.z]): NpcDef => ({
  id, name, title, look,
  schedule: [{ from: 0, to: 24, at: xz, face, anim }],
  barks: when !== atCut ? ['Not a word in Ansbury.'] : anim === 'dig' ? ['It\'s warm.'] : ['Company ground.'],
  when,
});
const LOOK = {
  abel: { skin: '#c8906a', hair: '#3a2a1e', hairStyle: 0, facial: 4, eyes: '#3a2a1e', tunic: '#4a4a52', trim: '#e0b860', trousers: '#2a2a30', boots: '#1a1614', hat: 'cap', hatColor: '#4a4a52', build: 1.2, age: 0.5 },
  tom: { skin: '#d8a882', hair: '#8a6a4a', hairStyle: 1, eyes: '#4a5a4a', tunic: '#6a5a48', trim: '#8a7a5a', trousers: '#3a3430', boots: '#2a1e14', build: 1.05, age: 0.3 },
  rob: { skin: '#d8a882', hair: '#8a6a4a', hairStyle: 0, eyes: '#4a5a4a', tunic: '#5a4a3a', trim: '#8a7a5a', trousers: '#3a3430', boots: '#2a1e14', build: 1.1, age: 0.4 },
} satisfies Record<string, NpcDef['look']>;

export const LIFT_SCENES: RegionContent = {
  id: 'liftScenes',
  npcs: [
    crew('n7_foreman', 'Abel Crane', 'Foreman, Harrowgate & Daughters', [CUT.x - 3, CUT.z - 4], 'idle', LOOK.abel),
    crew('n7_digA', 'Tom Ennor', 'Digger', [CUT.x + 1, CUT.z + 1.5], 'dig', LOOK.tom),
    crew('n7_digB', 'Rob Ennor', 'Digger', [CUT.x + 2, CUT.z - 2], 'dig', LOOK.rob),
    // (VIII: the same three, back at their tents after the lift)
    crew('n8_foreman', 'Abel Crane', 'Foreman, Harrowgate & Daughters', [TENTS.x, TENTS.z - 2.5], 'idle', LOOK.abel, afterLift, [CUT.x, CUT.z]),
    crew('n8_digA', 'Tom Ennor', 'Digger', [TENTS.x + 1, TENTS.z + 3], 'idle', LOOK.tom, afterLift, [TENTS.x, TENTS.z]),
    crew('n8_digB', 'Rob Ennor', 'Digger', [TENTS.x + 2.5, TENTS.z + 1.5], 'idle', LOOK.rob, afterLift, [TENTS.x, TENTS.z]),
  ],
  spawns: [
    // The second breath out of the crack
    // (VIII) and again while you're down in the cut with the staff
    { tag: 'forty', type: 'shardjelly', at: [[CUT.x - 1, CUT.z + 1], [CUT.x + 1, CUT.z - 1]], when: (g) => at(g, FORTY) === 'read' && !g.flag('fortyCut') },
    { tag: 'lift2', type: 'shardjelly', at: [[K.x + 9, K.z + 4], [K.x + 13, K.z - 3], [K.x + 10, K.z - 6]], when: (g) => at(g, Q) === 'fight' && killed(g, 'lift') >= 3 },
  ],
  scenes: [
    {
      id: 'n7Cut', at: [CUT.x, CUT.z], r: 28, when: atCut,
      beats: [
        { who: 'n7_foreman', anim: 'talk', say: 'Two more feet and we\'re into the good stuff. Backs in, lads!' },
        { who: 'n7_digA', anim: 'dig', say: 'It\'s warm, Abel. The rock\'s warm.' },
        { who: 'n7_foreman', anim: 'talk', say: 'It\'s warm because you\'re working it. Dig.' },
        { who: 'n7_digB', anim: 'dig', say: 'Mrs Harrowgate said to wait for the sitting. Joan did.' },
        { who: 'n7_foreman', face: 'n7_digB', anim: 'talk', say: 'Miss Hilda said not to. Miss Hilda pays. Dig!' },
        { who: 'n7_digA', face: 'n7_foreman', anim: 'idle', say: 'Did you hear that? Under us. Like a door going.' },
        { who: 'n7_foreman', face: 'you', anim: 'talk', say: 'You! Nobody past the rope. This is company ground.' },
      ],
    },
    {
      id: 'n7Fight', at: [CUT.x, CUT.z], r: 30, when: (g) => at(g, Q) === 'fight',
      beats: [
        { who: 'joan', anim: 'talk', say: 'Back from the edge! Everyone back from the edge!' },
        { who: 'comp', say: 'They\'re coming up out of the crack!', wait: 1, until: (g) => killed(g, 'lift') >= 3 || at(g, Q) !== 'fight' },
        { who: 'joan', anim: 'talk', say: 'There\'s more. It\'s breathing them out!', wait: 1, until: (g) => killed(g, 'lift2') >= 3 || at(g, Q) !== 'fight' },
        { who: 'joan', anim: 'talk', say: 'That one isn\'t a jelly. Mind it!', wait: 1, until: (g) => killed(g, 'oldglass') >= 1 || at(g, Q) !== 'fight' },
        { who: 'joan', anim: 'idle', say: 'Is that all of it? Is that the lot?' },
      ],
    },
    {
      id: 'n8Crew', at: [CUT.x, CUT.z], r: 26, when: (g) => at(g, FORTY) === 'ottilie',
      beats: [
        { who: 'n8_digA', to: [CUT.x - 2, CUT.z + 4.5], face: [CUT.x, CUT.z], anim: 'idle', say: 'Two foot. It came up two foot under my boots, and me holding the shovel.' },
        { who: 'n8_foreman', to: [CUT.x - 3.5, CUT.z - 4], face: [CUT.x, CUT.z], anim: 'talk', say: 'Nobody\'s hurt. The pegs are still in. We fill it, give it a week, and start again on the north side.' },
        { who: 'n8_digB', to: [CUT.x - 5, CUT.z + 1], face: 'n8_foreman', anim: 'talk', say: 'Start again? Abel, it lifted the floor of a church.' },
        { who: 'n8_foreman', face: 'n8_digB', anim: 'talk', say: 'It lifted six feet of rubble we\'d already loosened. That\'s all it did.' },
        { who: 'n8_digA', face: 'n8_foreman', anim: 'talk', say: 'Then you go and stand on it.' },
        { who: 'n8_foreman', face: [CUT.x, CUT.z], anim: 'idle', wait: 3.2 },
        { who: 'n8_foreman', face: 'n8_digA', anim: 'talk', say: 'I\'m not paid to stand on it. Neither are you. Back to the tents, and not a word of this in Ansbury until Miss Hilda\'s heard it from me.' },
        { who: 'n8_digB', face: 'n8_foreman', anim: 'idle', say: 'She\'ll hear it. They heard it in Ansbury.' },
      ],
    },
    {
      id: 'n8Breath', at: [CUT.x, CUT.z], r: 9, when: (g) => at(g, FORTY) === 'read' && !g.flag('fortyCut') && killed(g, 'forty') < 2,
      beats: [
        { who: 'comp', say: 'Did the crack just breathe? It did. Mind your feet!', wait: 1, until: (g) => killed(g, 'forty') >= 2 || at(g, FORTY) !== 'read' },
        { who: 'comp', say: 'Ilse will want to know it does that after. Stand the staff while it\'s quiet.' },
      ],
    },
  ],
};
