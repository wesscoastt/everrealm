import type { NpcDef } from '../npcs';
import { at } from './kit';
import type { RegionContent } from './types';

// IX. THE TOLL RIDERS, staged (docs/STORY_ACT_ONE_REBUILD.md; owner 2026-12-03: the main story should play like
// GW2's and ESO's): when you come into the Waystation yard, three of Captain Prowse's Riders are watering their
// horses and talking about escort pay as if it were nothing, until one of them sees Wenna. Prowse's talk is still in
// content/actOne.ts.

const Q = 'storyRiders';
const YARD = { x: 708.5, z: 576.5 }; // (content/actOne.ts YARD)
const PROWSE: [number, number] = [YARD.x - 3, YARD.z + 2];
const RIDER = { tunic: '#2a3a6a', trim: '#e0c070', shirt: '#f0e8d8', trousers: '#2a2a30', boots: '#1e1a16', cape: '#1e2a4a' } as const;

const rider = (id: string, name: string, xz: [number, number], look: Partial<NpcDef['look']>): NpcDef => ({
  id, name, title: 'Toll Rider',
  look: { skin: '#d8a882', hair: '#5a4030', hairStyle: 0, eyes: '#4a5a4a', ...RIDER, build: 1.0, age: 0.4, ...look } as NpcDef['look'],
  schedule: [{ from: 0, to: 24, at: xz, face: [YARD.x + 2, YARD.z + 1], anim: 'idle' }],
  barks: ['Four short.', 'Water them and mount up.'],
  when: (g) => !!at(g, Q) && at(g, Q) !== 'done',
});

export const RIDERS_SCENES: RegionContent = {
  id: 'ridersScenes',
  npcs: [
    rider('n9_riderA', 'Sam Pascoe', [YARD.x + 3, YARD.z + 3], { hair: '#8a6a4a', hairStyle: 1 }),
    rider('n9_riderB', 'Kitty Oates', [YARD.x + 4.5, YARD.z + 1.5], { frame: 'f', hair: '#2a1a12', hairStyle: 4, lashes: true, age: 0.3 }),
    rider('n9_riderC', 'Jem Tonkin', [YARD.x + 1.5, YARD.z + 4.5], { skin: '#b07a52', hair: '#1e1612', hairStyle: 0, facial: 2, build: 1.15, age: 0.55 }),
  ],
  scenes: [
    {
      id: 'n9Yard', at: [YARD.x, YARD.z], r: 20, when: (g) => at(g, Q) === 'post',
      beats: [
        { who: 'n9_riderA', anim: 'talk', say: 'Two more weeks of escort and I\'m buying a saddle that doesn\'t pinch.' },
        { who: 'n9_riderB', face: 'n9_riderA', anim: 'talk', say: 'Don\'t say escort like that where the captain can hear you.' },
        { who: 'n9_riderA', anim: 'talk', say: 'Like what? He signs for it, doesn\'t he? Four marks a day. It\'s in the book.' },
        { who: 'n9_riderC', anim: 'idle', say: 'It\'s in the book because he writes it in the book. Water your horse, Sam.' },
        { who: 'n9_riderB', face: 'you', anim: 'idle', say: 'Is that Wenna Hale? It is. Captain! Captain, it\'s Hale!' },
        { who: 'prowse', to: PROWSE, face: 'you', anim: 'talk', say: 'I can see it\'s Hale, Kitty. I\'ve eyes. Hale! Over here, both of you.' },
      ],
    },
  ],
};
