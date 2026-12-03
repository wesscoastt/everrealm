import type { DialogueTree, GameApi } from '../../game/api';
import type { NpcDef } from '../npcs';
import { at, killed } from './kit';
import type { RegionContent } from './types';

// XI. FIRST CAMP, staged (docs/STORY_ACT_ONE_REBUILD.md; owner 2026-12-03: the opening chapters were "very boring";
// the main story should play like GW2's and ESO's): Sela took the carrier's cart home after the sitting, and three
// of Harrowgate's men have stopped it on the Turnpike above the meadow where you're making camp. Talk them down with
// what the sitting heard, or move them. Flag campBlock = 'talked' | 'fight' (then 'fought' once they're down).

const Q = 'storyCamp1';
// On the Turnpike above the camp meadow (world/terrain.ts COUNTIES_ROADS: [690, 560] to [700, 700]; the fire is
// actOne.ts FIRE, 688.5, 646.5), literal
const ROAD = { x: 694.5, z: 628.5 };
const NORTH: [number, number] = [ROAD.x - 1.5, ROAD.z - 40];

export const blockOpen = (g: GameApi) => at(g, Q) === 'road' && !g.flag('campBlock');
/** Done with: talked down, or fought and beaten. */
export const blockDone = (g: GameApi) => g.flag('campBlock') === 'talked' || g.flag('campBlock') === 'fought';
const fighting = (g: GameApi) => at(g, Q) === 'road' && g.flag('campBlock') === 'fight';
const leaving = (g: GameApi) => at(g, Q) === 'road' && g.flag('campBlock') === 'talked' && !g.flag('scene:n11Off');

const man = (id: string, name: string, xz: [number, number], look: NpcDef['look']): NpcDef => ({
  id, name, title: 'Harrowgate & Daughters', look,
  schedule: [{ from: 0, to: 24, at: xz, face: [ROAD.x, ROAD.z - 12], anim: 'idle' }],
  barks: ['Road\'s shut tonight.'],
  when: (g) => blockOpen(g) || leaving(g),
});
const COAT = { tunic: '#2a3a5a', trim: '#c8b070', trousers: '#2a2a30', boots: '#1a1614', cape: '#22304a' };

const block: DialogueTree = {
  start: () => 'b1',
  nodes: {
    b1: { text: 'Nobody from the Kirk goes back up that hill tonight. Company\'s orders. You can keep walking.', next: 'b2' },
    b2: {
      text: 'Well? Keep walking.',
      options: [
        {
          text: 'The Charter let the crystal on Joan Harrowgate\'s terms. You\'re stopping Joan\'s keeper on Joan\'s road. Do you want to explain that to Joan?',
          cond: (g) => g.flag('charterEnd') === 'joan', next: 'tJoan',
        },
        {
          text: 'Hilda stood up in front of the Charter and said Harrowgate would bid on nothing for a year. This looks like bidding.',
          cond: (g) => g.flag('charterEnd') === 'paid', next: 'tPaid',
        },
        {
          text: 'Those are Riders\' coats. The Speaker has the page from Captain Prowse\'s book with your pay written in it.',
          cond: (g) => !!g.flag('shownDuty'), next: 'tDuty',
        },
        {
          text: 'The Charter refused the tender. It\'s done. Stopping an old woman on the road won\'t undo it, and everyone in Ansbury will know who did.',
          cond: (g) => g.flag('charterEnd') === 'refuse', next: 'tRefuse',
        },
        { text: 'Step away from the cart, or I\'ll move you.', next: 'fight' },
      ],
    },
    tJoan: { text: 'Joan. Joan wasn\'t the one who sent us.', next: 'tJoan2' },
    tJoan2: { speaker: 'narrator', text: 'He looks at the other two. Neither of them looks back at him.', next: 'off' },
    tPaid: { text: 'She said that? In front of everyone?', next: 'tPaid2' },
    tPaid2: { speaker: 'narrator', text: 'He works out, slowly, who will be blamed for tonight if Hilda said that in front of everyone.', next: 'off' },
    tDuty: { text: 'Prowse wrote it down? He wrote our names down?', next: 'tDuty2' },
    tDuty2: { speaker: 'narrator', text: 'One of the others is already taking his coat off.', next: 'off' },
    tRefuse: { text: 'Everyone in Ansbury.', next: 'tRefuse2' },
    tRefuse2: { speaker: 'narrator', text: 'He looks back up the road towards Ansbury as if all of it is standing there.', next: 'off' },
    off: { text: 'All right. All right. We were never here.', effect: (g) => g.setFlag('campBlock', 'talked') },
    fight: { text: 'Have it your way.', effect: (g) => g.setFlag('campBlock', 'fight') },
  },
};

export const CAMP_SCENES: RegionContent = {
  id: 'campScenes',
  npcs: [
    man('n11_lead', 'Sid Lanyon', [ROAD.x - 0.5, ROAD.z - 2], { skin: '#c8946a', hair: '#2a2018', hairStyle: 0, facial: 2, eyes: '#3a2a1e', ...COAT, build: 1.15, age: 0.45 }),
    man('n11_menA', 'Davy Treen', [ROAD.x + 2, ROAD.z - 1], { skin: '#d8aa84', hair: '#6a4a2a', hairStyle: 1, eyes: '#4a5a4a', ...COAT, build: 1.05, age: 0.3 }),
    man('n11_menB', 'Will Odgers', [ROAD.x + 0.5, ROAD.z + 2.5], { skin: '#b8845a', hair: '#1a1410', hairStyle: 0, facial: 1, eyes: '#2a1e14', ...COAT, build: 1.2, age: 0.5 }),
    {
      id: 'n11_sela', name: 'Sela Orme', title: 'Keeper of the Glass Kirk',
      look: { skin: '#e0c0a0', hair: '#c8c4bc', hairStyle: 2, eyes: '#5a6a7a', tunic: '#5a5a6a', trim: '#c8c0a8', trousers: '#4a4a52', boots: '#3a3028', cape: '#6a6a74', lashes: true, frame: 'f', build: 0.9, age: 0.8 },
      schedule: [{ from: 0, to: 24, at: [ROAD.x + 1.5, ROAD.z + 3.5], face: [ROAD.x, ROAD.z], anim: 'idle' }],
      barks: ['Keep the road.'],
      when: (g) => at(g, Q) === 'road',
    },
  ],
  dialogue: { n11_lead: block },
  pieces: [
    { id: 'n11Cart', kind: 'wagon', x: ROAD.x + 2.5, z: ROAD.z + 5, ry: 0.06, when: (g) => at(g, Q) === 'road' },
  ],
  spawns: [
    { tag: 'campRiders', type: 'hd_hireling', at: [[ROAD.x - 0.5, ROAD.z - 2], [ROAD.x + 2, ROAD.z - 1], [ROAD.x + 0.5, ROAD.z + 2.5]], when: fighting },
  ],
  scenes: [
    {
      id: 'n11Block', at: [ROAD.x, ROAD.z], r: 26, when: blockOpen,
      beats: [
        { who: 'n11_lead', face: 'n11_sela', anim: 'talk', say: 'Down off the cart, missus. You\'re not going up that hill tonight.' },
        { who: 'n11_sela', face: 'n11_lead', anim: 'talk', say: 'Whose orders? I knew your mothers, all three of you. They\'d be ashamed.' },
        { who: 'n11_menA', anim: 'idle', say: 'Sid. Somebody on the road.' },
        { who: 'n11_lead', face: 'you', anim: 'talk', say: 'Keep walking, friend. Company business.' },
      ],
    },
    {
      id: 'n11Off', at: [ROAD.x, ROAD.z], r: 30, when: leaving,
      beats: [
        { who: 'n11_menA', to: NORTH, anim: 'idle', wait: 0.3 },
        { who: 'n11_menB', to: [NORTH[0] + 2, NORTH[1] - 1], anim: 'idle', wait: 0.3 },
        { who: 'n11_lead', to: [NORTH[0] - 1.5, NORTH[1] - 2], anim: 'idle', wait: 0.3 },
      ],
    },
    {
      // (she stays by the fire, and is there when the camp begins)
      id: 'n11After', at: [ROAD.x, ROAD.z], r: 26, stay: true, when: (g) => at(g, Q) === 'road' && (!!g.flag('scene:n11Off') || g.flag('campBlock') === 'fought'),
      beats: [
        { who: 'n11_sela', face: 'you', anim: 'talk', say: 'Thank you. The carrier\'s gone on without me, and I find I don\'t mind.' },
        { who: 'n11_sela', anim: 'talk', say: 'Is that a fire down in the meadow? Yours? Then I\'ll walk the rest with you, and go up the hill in the morning.' },
        { who: 'n11_sela', to: [688.7, 644.2], face: [688.5, 646.5], anim: 'idle', wait: 0.4 },
      ],
    },
  ],
};

/** Beaten: the road's open again (actOne.ts storyCamp1 advance). */
export const blockFought = (g: GameApi) => g.flag('campBlock') === 'fight' && killed(g, 'campRiders') >= 3;
