import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { SALT_FLOOR, SALT_HULLS, hullDoorX } from '../../world/morrow';

// A Saltpenny story (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in docs/NARRATIVE_STYLE.md), in
// the Mercy's hold, the market (world/sites.ts: stalls down both sides of an aisle), where no story had stood.
//
// spBowl, THE COVERED BOWL (Captain Sorrell of the Greyhound): his ship's boy, Tad, ran in Saltpenny three days ago, and
// the Greyhound sails on the tide after next. Sorrell has the boy's articles, signed with a cross, and in Saltpenny
// articles are law. Biddy Shore keeps the stew stall in the Mercy, and every day sets a covered bowl at the end of her
// counter. In the morning it's empty. Under a loose plank in the bow end of the hold: Tad, eleven, who signed because
// he couldn't read, and ran because Sorrell means to leave him on the salt pans of the Keys for a debt. At Biddy's
// counter: hand him back for the captain's purse ('back'), get him onto the Callis packet and tell Sorrell nothing
// ('packet'), or ([Bold]) take his articles to the Captains' Table, where by the Brethren's own law no boy under
// fourteen signs ('table').

const Q = 'spBowl';
const H = SALT_HULLS, F = SALT_FLOOR;
const M = H.mercy, zc = M.z + 0.5, DOOR = hullDoorX(M);
const SORRELL = { x: DOOR - 4.5, z: zc + 11.5 }, BIDDY = { x: M.x + 32.5, z: zc + 5.6 };
const BOWL = { x: M.x + 32.5, z: zc + 2.2 }, PLANK = { x: M.x + 44.5, z: zc + 0.5 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (flag: string, marks: number) => (g: GameApi) => { g.setFlag(Q, flag); g.addMarks(marks); g.setStage(Q, 'done'); };

const sorrell: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return 's1';
    if (s === 'done') return 'after';
    return 'sW';
  },
  nodes: {
    s1: narr('A tall captain in a good blue coat gone shiny at the elbows, watching the Mercy’s door the way a cat watches a drain.', { next: 's2' }),
    s2: n('Sorrell, of the Greyhound. My ship’s boy ran three days ago. Tad. Eleven, small for it, ginger. He’s in this town and he hasn’t left it.', { next: 's3' }),
    s3: n('I have his articles, signed and witnessed. In Saltpenny that’s law. Find him before the tide after next and there’s a purse in it.', {
      options: [{ text: 'I’ll look for him.', effect: (g) => g.setStage(Q, 'look') }, { text: 'Find your own boy.' }],
    }),
    sW: n((g) => (at(g, Q) === 'look' ? 'Somebody’s feeding him. Boys don’t last three days on nothing. Try the Mercy.' : 'Well? The tide won’t wait, and neither will I.')),
    after: n((g) => {
      const f = g.flag(Q);
      if (f === 'back') return 'He’s aboard. He’ll learn. They all do.';
      if (f === 'packet') return 'Gone like smoke. Somebody in this town knows. If I find out who, I’ll remember it.';
      return 'The Table. Over a cabin boy. I’ve been made a fool of by better, but not often.';
    }),
  },
};

const biddy: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'look') return 'b1';
    if (s === 'choose') return 'c1';
    if (s === 'done') return 'after';
    return 'b0';
  },
  nodes: {
    b0: n('Fish stew, or fish stew. A penny. Bowl back when you’re done.'),
    b1: narr('A thin woman in a sacking apron, stirring a pot as big as a tub. At the end of her counter sits a bowl with a plate over it.', { next: 'b2' }),
    b2: n('A ginger boy? Saltpenny’s full of boys. Stew’s a penny. You want some or not?', { effect: (g) => g.setStage(Q, 'bowl') }),
    c1: narr('Biddy sees the boy behind you and puts down her ladle. Tad stands with his arms folded, as if he might be about to fight the both of you.', { next: 'c2' }),
    c2: n('Sorrell means to leave him on the salt pans in the Keys, for what his father owed. He signed a cross. He can’t read. He’s eleven.', { next: 'c3' }),
    c3: n('So. Now you know what I know. What are you going to do?', {
      options: [
        {
          text: 'Articles are law here. He goes back to the Greyhound.',
          moral: { id: 'spBowl:back', tr: { greed: 1, loyalty: 1 }, npc: { sp_biddy: -25, sp_sorrell: 20 } },
          next: 'k1',
        },
        {
          text: 'The Callis packet sails tonight. I’ll get him aboard. Sorrell hears nothing from me.',
          moral: { id: 'spBowl:packet', tr: { compassion: 1, deception: 1 }, npc: { sp_biddy: 20, sp_sorrell: -10 } },
          next: 'p1',
        },
        {
          text: 'Give me his articles. I’m taking them to the Captains’ Table.',
          need: { trait: { courage: [57, 100] } },
          moral: { id: 'spBowl:table', a: 3, tr: { courage: 2, honesty: 1 }, npc: { sp_biddy: 25, sp_sorrell: -20 }, note: 'Stood at the Captains’ Table in Saltpenny for a ship’s boy of eleven, and had his articles torn up under the Brethren’s own law.' },
          next: 't1',
        },
      ],
    }),
    k1: narr('Biddy says nothing. She ladles a bowl and gives it to Tad, and he eats it walking to the Greyhound, between you and the captain.', { next: 'k2' }),
    k2: narr('Sorrell counts the purse into your hand on the beach without looking at you. He doesn’t need to.', { effect: finish('back', 80) }),
    p1: narr('At dusk you walk Tad down the beach in a borrowed coat, with Biddy’s shawl over his hair. The packet’s mate takes him without a question.', { next: 'p2' }),
    p2: n('That’s all I’ve got. Don’t argue. I can make more stew.', { effect: finish('packet', 30) }),
    t1: narr('The Captains’ Table hears you out. Then an old captain reads the Brethren’s articles aloud: no boy under fourteen puts his mark to any ship.', { next: 't2' }),
    t2: narr('Sorrell’s paper goes into the stove. Tad stays in Saltpenny, sleeping under Biddy’s counter, and in a week he’s stirring the pot.', { effect: finish('table', 60) }),
    after: n((g) => {
      const f = g.flag(Q);
      if (f === 'back') return 'Stew’s a penny. For you it’s two.';
      if (f === 'packet') return 'A letter came on the packet. Somebody wrote it for him. He’s crewing on a sardine boat out of Cala Roja, and they feed him twice a day.';
      return 'He burns the stew. I don’t care. Somebody in this town is going to learn him his letters, and it might as well be me.';
    }),
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Covered Bowl', region: 'saltpenny', depth: 'quest',
    notes: (g, s) => {
      if (s === 'look') return 'Captain Sorrell of the Greyhound wants his runaway ship’s boy, Tad: eleven, ginger. Somebody’s feeding him. Try the market in the Mercy.';
      if (s === 'bowl') return 'Biddy Shore, at the stew stall in the Mercy, says she hasn’t seen him. There’s a covered bowl at the end of her counter.';
      if (s === 'plank') return 'The bowl is empty, licked clean, and there’s a trail of drips toward the bow end of the hold.';
      if (s === 'choose') return 'Tad was under a loose plank in the Mercy. Sorrell means to leave him on the salt pans for his father’s debt. Take him to Biddy.';
      const f = g.flag(Q);
      return f === 'back' ? 'You handed Tad back to Captain Sorrell for his purse.'
        : f === 'packet' ? 'Tad left on the Callis packet in Biddy Shore’s shawl. Sorrell never found out how.'
        : 'The Captains’ Table burned Tad’s articles: no boy under fourteen signs. He stirs Biddy’s pot now.';
    },
    objectives: (_g, s) => (s === 'look' || s === 'choose' ? [{ text: s === 'choose' ? 'Take Tad to Biddy Shore' : 'Ask at the Mercy, the market', marker: 'sp_biddy' }]
      : s === 'bowl' ? [{ text: 'Look under the plate on the covered bowl', marker: 'spBowlBowl' }]
      : s === 'plank' ? [{ text: 'Follow the drips to the bow end of the hold', marker: 'spBowlPlank' }] : []),
    marks: (_g, s): Marks => (!s ? { sp_sorrell: '!' } : s === 'look' || s === 'choose' ? { sp_biddy: '?' } : {}),
    walk: { cast: ['sp_sorrell', 'sp_biddy'] },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'spBowlBowl', x: BOWL.x, z: BOWL.z, y: F, label: 'Look under the plate', radius: 2.2, look: 'none',
    when: (g) => at(g, Q) === 'bowl',
    use: (g) => { g.setStage(Q, 'plank'); g.toast('Yesterday’s bowl, licked clean, a spoon in it. A trail of dried drips runs off the counter toward the bow.'); } },
  { land: 'morrow', id: 'spBowlPlank', x: PLANK.x, z: PLANK.z, y: F, label: 'Lift the loose plank', radius: 2.2, look: 'none',
    when: (g) => at(g, Q) === 'plank',
    use: (g) => { g.setStage(Q, 'choose'); g.toast('Under the plank, in the bilge, a ginger boy with a knife he’s too frightened to hold properly. "I’m not going back. He’s selling me to the salt."'); } },
];

const L = { skin: '#e0b090', eyes: '#3a3020', boots: '#2a2018' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'sp_sorrell', name: 'Captain Sorrell', title: 'Master of the Greyhound', look: { ...L, hair: '#3a2e24', hairStyle: 1, facial: 2, tunic: '#2a3a6a', trim: '#c8a050', trousers: '#2a2a2a', build: 1.1, age: 0.5 },
    schedule: [{ from: 6, to: 22, at: [SORRELL.x, SORRELL.z], y: F, face: [DOOR + 0.5, SORRELL.z - 3], anim: 'idle' }], barks: ['Ginger. Small for eleven.', 'The tide won’t wait.'] },
  { land: 'morrow', id: 'sp_biddy', name: 'Biddy Shore', title: 'The stew stall, the Mercy', look: { ...L, frame: 'f', hair: '#6a5a4a', hairStyle: 2, tunic: '#8a7a5a', trim: '#5a4a3a', trousers: '#3a3a2a', lashes: true, build: 0.85, age: 0.55 },
    schedule: [{ from: 6, to: 22, at: [BIDDY.x, BIDDY.z], y: F, face: [BIDDY.x, zc], anim: 'idle' }], barks: ['Fish stew, or fish stew.', 'Bowl back when you’re done.'] },
];

export const SALTPENNY_BOWL: RegionContent = {
  id: 'saltpennyBowl',
  npcs: NPCS,
  dialogue: { sp_sorrell: sorrell, sp_biddy: biddy },
  quests,
  things,
  hooks: () => {},
};
