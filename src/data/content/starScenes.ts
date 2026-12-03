import type { NpcDef } from '../npcs';
import { at } from './kit';
import type { RegionContent } from './types';

// V. THE FALLEN STAR, staged (docs/STORY_ACT_ONE_REBUILD.md; owner 2026-12-03: the opening chapters were "very
// boring"; the main story should play like GW2's and ESO's):
//   - Ilse Blewitt is logging the isles when you reach Scarth Watch, and doesn't look up;
//   - after she's read the rubbing, she shows you what she means with a bowl of water, a chip of crystal and a stone;
//   - at the Glass Kirk, Sela Orme is leading two pilgrims in the words at the star when you arrive.
// The chapter's talk is still in story.ts.

const Q = 'storyStar';
// Scarth Watch and the Glass Kirk (data/places_regional.ts STARWATCH, TEMPLE), literal: importing it from here makes a cycle
const W = { x: 600, z: 1700 }, K = { x: 1190, z: 1800 };
const ILSE: [number, number] = [W.x - 1.5, W.z + 9];
const GLASS: [number, number] = [W.x + 3.5, W.z + 9.5];
const SELA: [number, number] = [K.x - 5.5, K.z + 6.5];

const pilgrim = (id: string, name: string, at2: [number, number], look: NpcDef['look']): NpcDef => ({
  id, name, title: 'Pilgrim', look,
  schedule: [{ from: 0, to: 24, at: at2, face: [K.x, K.z], anim: 'idle' }],
  barks: ['Keep the road.'],
  when: (g) => at(g, Q) === 'sela' && !g.flag('scene:n5Kirk'),
});

export const STAR_SCENES: RegionContent = {
  id: 'starScenes',
  npcs: [
    pilgrim('n5_pilgrimA', 'Hesketh Vowles', [K.x - 2.2, K.z + 2.6], { skin: '#d8b090', hair: '#8a8a84', hairStyle: 0, facial: 3, eyes: '#4a5a6a', tunic: '#6a5a48', trim: '#c8b890', trousers: '#4a3a2e', boots: '#2a1e16', cape: '#8a7a5a', build: 0.95, age: 0.85 }),
    pilgrim('n5_pilgrimB', 'Ann Vowles', [K.x - 0.4, K.z + 3.2], { frame: 'f', skin: '#e0c0a0', hair: '#c8c4bc', hairStyle: 2, eyes: '#5a6a7a', tunic: '#5a4a5a', trim: '#c8b890', trousers: '#3a3430', boots: '#2a1e16', cape: '#7a6a7a', lashes: true, build: 0.9, age: 0.8 }),
  ],
  scenes: [
    {
      id: 'n5Ilse', at: ILSE, r: 16, when: (g) => at(g, Q) === 'ilse',
      beats: [
        { who: 'ilse', anim: 'read', say: 'Thirty-one strides since Candlemas. Thirty-one.' },
        { who: 'ilse', anim: 'read', say: 'And the big isle\'s turned again. Half a point east. Nobody believes the half points.' },
        { who: 'ilse', face: 'you', anim: 'talk', say: 'Whoever you are, you\'re standing in my light. Come round this side.' },
      ],
    },
    {
      id: 'n5Bowl', at: ILSE, r: 14, when: (g) => at(g, Q) === 'glass',
      beats: [
        { who: 'ilse', anim: 'crouch', say: 'Before you look. Watch. A bowl of water, a chip of crystal, and a stone on top of the chip.' },
        { who: 'ilse', anim: 'crouch', say: 'It sits on the bottom, good as gold. As long as the stone stays on it.' },
        { who: 'ilse', anim: 'open', say: 'Now. Take the stone off.', wait: 2.6 },
        { who: 'ilse', anim: 'idle', say: 'Up it comes. Every time. It doesn\'t float, mind. It goes up, and it keeps going until something stops it.' },
        { who: 'ilse', face: GLASS, anim: 'talk', say: 'Now look east, and low, and tell me what\'s stopping them.' },
      ],
    },
    {
      id: 'n5Kirk', at: [K.x, K.z], r: 22, when: (g) => at(g, Q) === 'sela',
      beats: [
        { who: 'sela', to: [K.x - 1.4, K.z + 0.8], face: 'n5_pilgrimA', anim: 'talk', say: 'Light that fell and stayed, we keep you.' },
        { who: 'n5_pilgrimA', anim: 'crouch', say: 'We keep you.' },
        { who: 'sela', anim: 'talk', say: 'Keep us, who came up the road to you. Keep the road.' },
        { who: 'n5_pilgrimB', anim: 'crouch', say: 'Keep the road.' },
        { who: 'sela', anim: 'idle', say: 'There. Put a hand on it, both of you, and then go down and get warm.' },
        { who: 'n5_pilgrimA', anim: 'gather', wait: 1.6 },
        { who: 'n5_pilgrimB', anim: 'gather', wait: 2 },
        { who: 'n5_pilgrimA', to: [K.x - 18, K.z + 8], anim: 'idle', wait: 0.2 },
        { who: 'n5_pilgrimB', to: [K.x - 17, K.z + 10], anim: 'idle', wait: 0.2 },
        { who: 'sela', to: SELA, face: 'you', anim: 'talk', say: 'You waited for them to finish. Most people who come up here in boots like those don\'t.' },
      ],
    },
  ],
};
