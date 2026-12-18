import type { DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import type { RegionContent } from './types';
import { companyBonus } from '../gatherings';
import { homecoming, live, liveY, roundNumber } from '../../world/gammer';

// THE HOMECOMING (docs/GAMMER.md): "Conch Key for home." Every round, from the moment Gammer comes in off Conch Key, her
// last call, the Back gathers in the Long Room for ten minutes (world/gammer.ts homecoming). Agnes keeps the pot by the
// fire, Hep has the bench nearest it, Mercy has the children singing the Round, and Fen leaves the lookout empty (the
// Backfolk's own places move for it: gammer.ts aboard, `home`). Cass Bligh and Ned Rook play; they come out for nothing
// else. Anyone aboard is welcome: a bowl from the pot once a Homecoming, and the company counts as it does at the towns'
// fires (game/Gatherings.ts), more for every other traveller in the room. The realm in Morrow is told when it starts.

const on = () => homecoming().on;
const BACK = { skin: '#c89070', eyes: '#3a3a2a', boots: '#2a2018' };

/** One who plays at the Homecoming: in the Long Room while it's on, nowhere otherwise. */
const player = (id: string, name: string, spot: string, item: string, part: 'lead' | 'drum', look: NpcDef['look'], barks: string[]): NpcDef => {
  const at = live(spot), face = live('hcMiddle');
  return {
    land: 'morrow', id, name, title: 'Plays at the Homecoming', look, barks, aboard: true, when: () => on(),
    schedule: [{ from: 0, to: 24, at, face, anim: 'perform', held: item, play: { tunes: ['theround', 'haulholmsey', 'mooring'], part }, get y() { return liveY(spot); } } as NpcDef['schedule'][number]],
  };
};

const npcs: NpcDef[] = [
  player('gm_cass', 'Cass Bligh', 'hcFiddle', 'inst_fiddle', 'lead', { ...BACK, skin: '#c08a68', hair: '#8a5a3a', hairStyle: 3, tunic: '#5a3a4a', trim: '#e0c890', trousers: '#2a2a2e', lashes: true, freckles: true, age: 0.3 }, ['One more.', 'This one\'s Gran\'s favourite.']),
  player('gm_ned', 'Ned Rook', 'hcDrum', 'inst_drum', 'drum', { ...BACK, skin: '#a87a58', hair: '#3a2e24', hairStyle: 0, facial: 3, tunic: '#3a4a3a', trim: '#8a7a5a', trousers: '#2a2a26', build: 1.15, age: 0.5 }, ['Keep up.', 'Dunstan\'s on the landing. Somebody has to be.']),
];

const items: ItemDef[] = [
  { id: 'gm_home_stew', name: 'A bowl from the Homecoming pot', kind: 'food', rarity: 'uncommon', stack: true, value: 3, icon: { shape: 'cooked', a: '#8a6a3a' }, heal: 60, buff: { slot: 'food', hp: 0.06, mins: 30 }, desc: 'Fish, kelp and whatever the Back brought home this round, in one pot on the Long Room fire. Agnes says the recipe is "the round". It changes every time and it\'s always good.', stats: 'Restores 60 health. A little more health for half an hour.' },
];

/** A bowl from the pot, and the company: once a Homecoming. */
function takeBowl(g: GameApi): void {
  const round = roundNumber();
  if (g.flag('gmHomeBowl') === round) { g.toast('Agnes looks at your bowl, then at you. "One each. The pot\'s for the whole Back."'); return; }
  g.setFlag('gmHomeBowl', round);
  g.give('gm_home_stew');
  const [x, z] = live('hcMiddle'), others = g.playersNear(x, z, 12), pct = companyBonus(others);
  // (the same good company the towns' fires give, game/Gatherings.ts: its own cycle, so it never clashes with one of theirs)
  const cur = g.flag('company') as { left: number; pct: number; cycle: number } | undefined;
  const best = cur && cur.left > 0 ? Math.max(cur.pct, pct) : pct;
  g.setFlag('company', { left: 3600, pct: best, cycle: -1 - round });
  g.toast(others
    ? `Agnes fills your bowl and points you at a bench with ${others} other${others > 1 ? 's' : ''} from off the Back on it. Good company: ${Math.round(best * 100)}% more experience for the next hour.`
    : `Agnes fills your bowl and points you at a bench. Good company: ${Math.round(best * 100)}% more experience for the next hour, and more if others come aboard.`);
}

const things: WorldThing[] = [
  (() => {
    const p = live('hcPot', 1, 0);
    return { land: 'morrow', id: 'gmHomePot', label: 'Take a bowl from the pot', radius: 2.4, when: () => on(), use: takeBowl,
      get x() { return p[0]; }, get z() { return p[1]; }, get y() { return liveY('hcPot'); } } as WorldThing;
  })(),
];

// ---------------------------------------------------------------- the two who play
const cassTree: DialogueTree = {
  start: () => 'c1',
  nodes: {
    c1: { text: 'You came out for the Homecoming? Good. Find a bench, the pot\'s by the fire. Mind Gran, she\'s the one in the good seat.', options: [{ text: 'What\'s the tune?', next: 'c2' }, { text: 'What is the Homecoming?', next: 'c3' }, { text: 'Bye.' }] },
    c2: { text: 'The Round. Every child on the Back can sing it. Mercy makes them do all of it now, even the last line. Especially the last line.', next: 'c1' },
    c3: { text: 'She\'s been all the way round. Callis, the Held, the Keys. When she comes in off Conch Key the round\'s done and everyone\'s home, so we eat. That\'s all it is. It\'s enough.', next: 'c1' },
  },
};
const nedTree: DialogueTree = {
  start: () => 'n1',
  nodes: {
    n1: { text: 'Ned. Dunstan\'s brother. He rows, I drum. Mam said one of us had to make a noise and it wasn\'t going to be him.', options: [{ text: 'Isn\'t Dunstan coming?', next: 'n2' }, { text: 'Bye.' }] },
    n2: { text: 'He stays on the landing in case anyone needs rowing. Forty years he\'s missed the Homecoming. Take him a bowl after, if you like. He won\'t say thank you. He\'ll eat it, though.' },
  },
};

export const GAMMER_HOME_CONTENT: RegionContent = {
  id: 'gammerHome', items, npcs, things,
  dialogue: { gm_cass: cassTree, gm_ned: nedTree },
};
