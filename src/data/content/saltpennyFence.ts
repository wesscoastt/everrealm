import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { SALT_FLOOR, SALT_HULLS } from '../../world/morrow';

// A Saltpenny story, in the Keys (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in
// docs/NARRATIVE_STYLE.md), at Low Tide, the fence's hull (docs/LORE.md "Saltpenny Key"). Gil Fenner buys what you've
// got and doesn't ask where it was; in Hatchlings and Always Buys he's the man behind the trouble. This is his own.
//
// spFence, KEPT (Remei Bonastre, up from Callis): her son Guillem crewed the Brethren sloop Petrel, sunk by wreckers
// this summer. Whatever the wreckers took off her, they sold at Low Tide. Gil says he has nothing off the Petrel. Every
// night after he shuts, he goes down through a hatch in his floor with a lamp. Under it: a sea chest of bundles tied
// with twine, each tagged with a ship's name, the small things off drowned men, never sold. In PETREL, a tin cup
// scratched G.B. Gil keeps them for families who never come, and can't be seen to: in Saltpenny a soft fence is a dead
// one. Gil hands it over himself ('give'), you buy it off him at his price and keep his name hard ('buy'), or ([Kind])
// he lets you nail a notice on Low Tide for every family ('notice').

const FENCE = 'spFence';
const H = SALT_HULLS, F = SALT_FLOOR;
const zc = (h: { z: number }) => h.z + 0.5;
const REMEI = { x: H.lowtide.x + 4.5, z: zc(H.lowtide) + 2.4 }, HATCH = { x: H.lowtide.x + 15.5, z: zc(H.lowtide) };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (marks: number) => (g: GameApi) => { g.addMarks(marks); g.setStage(FENCE, 'done'); };

const remei: DialogueTree = {
  start: (g) => {
    const s = at(g, FENCE);
    if (!s) return 'r1';
    if (s === 'done') return 'after';
    return 'rW';
  },
  nodes: {
    r1: narr('A woman in Callis black, upright on a crate inside Low Tide’s door, where she can see the counter and everyone who comes to it.', { next: 'r2' }),
    r2: n('Remei Bonastre. My son Guillem crewed the Petrel. The wreckers sank her this summer. Whatever they took off her, they sold here.', { next: 'r3' }),
    r3: n('Gil Fenner says he has nothing off the Petrel. But every night after he shuts, he goes down through a hatch in his floor with a lamp.', { next: 'r4' }),
    r4: n('Ask him for me. He’ll lie to me. He might lie worse to you, and then you’ll know.', {
      options: [{ text: 'I’ll ask him.', effect: (g) => g.setStage(FENCE, 'gil') }, { text: 'Not now.' }],
    }),
    rW: n((g) => {
      const s = at(g, FENCE);
      if (s === 'gil') return 'He’s at his counter. He’s always at his counter.';
      if (s === 'hatch') return 'The hatch is at the back, under the sacking, behind the curtain. He can’t see it from his counter.';
      return 'What did you find? No. Don’t tell me. Let him.';
    }),
    after: n((g) => {
      const f = g.flag(FENCE);
      if (f === 'give') return 'He put it in my hands and said, “Don’t thank me. Don’t tell anyone. Get on the packet.” I thanked him anyway.';
      if (f === 'buy') return 'Forty marks, for a tin cup. You paid a fence’s price for it. I’ll pay you back when I’m home. Don’t argue.';
      return 'There’s a notice on Low Tide now. A woman from Gullmouth came on the packet yesterday. I sat with her while she looked.';
    }),
  },
};

const gilNodes: Record<string, DNode> = {
  kp1: n('The Petrel? Nothing off her. Wreckers sell me rope and timber. Rope doesn’t have a mother.', { next: 'kp2' }),
  kp2: narr('He says it to the counter, not to you, and goes on counting.', { effect: (g) => g.setStage(FENCE, 'hatch') }),
  kc1: narr('Gil sees the cup in your hand. He goes to the door, shuts it, and bolts it before he says a word.', { next: 'kc2' }),
  kc2: n('Every wreck that comes through here, I take the small things off the top before I weigh the rest. Cups. Letters. A ring, a whistle.', { next: 'kc3' }),
  kc3: n('Nobody ever comes. And if Saltpenny hears Gil Fenner keeps drowned boys’ cups for their mothers, Gil Fenner is finished. So.', {
    options: [
      {
        text: 'Then give it to her yourself. She won’t tell. Neither will I.',
        moral: { id: 'spFence:give', tr: { honesty: 1, compassion: 1 }, npc: { gil_fenner: 10, sp_remei: 20 } },
        effect: (g) => g.setFlag(FENCE, 'give'), next: 'kg1',
      },
      {
        text: '[40 marks] Sell it to me at your price. I’ll give it to her. Your name stays hard.',
        cond: (g) => g.marks >= 40,
        moral: { id: 'spFence:buy', tr: { generosity: 2 }, npc: { gil_fenner: 20, sp_remei: 15 } },
        effect: (g) => { g.addMarks(-40); g.setFlag(FENCE, 'buy'); }, next: 'kb1',
      },
      {
        text: 'Put up a notice. Every family that lost a boat should get to look.',
        need: { trait: { compassion: [57, 100] } },
        moral: { id: 'spFence:notice', a: 3, tr: { compassion: 2, courage: 1 }, npc: { gil_fenner: 15, sp_remei: 25 }, note: 'Talked Saltpenny’s fence into opening his secret chest of drowned sailors’ keepsakes to their families.' },
        effect: (g) => g.setFlag(FENCE, 'notice'), next: 'kn1',
      },
    ],
  }),
  kg1: narr('Gil takes the cup across to Remei without a word and puts it in her hands. Then he goes back to his counter and counts something twice.', { effect: finish(60) }),
  kb1: narr('Gil weighs your marks, writes nothing down, and goes back to his counter. Remei holds the cup in both hands the whole way to the packet.', { effect: finish(60) }),
  kn1: n('A notice. On Low Tide. They’ll laugh me off the key.', { next: 'kn2' }),
  kn2: narr('You nail it up yourself: THINGS OFF WRECKS KEPT FOR FAMILIES. ASK. Nobody laughs. The first week, three people ask.', { effect: finish(80) }),
  kpAfter: n('Eleven families, since the notice. Don’t look at me like that. I still don’t ask where it was.', { next: 'g0' }),
};

const quests: Record<string, QuestDef> = {
  [FENCE]: {
    id: FENCE, name: 'Kept', region: 'saltpenny', depth: 'quest',
    notes: (g, s) => {
      if (s === 'gil') return 'Remei Bonastre’s son crewed the Petrel, sunk by wreckers this summer. Whatever they took, they sold at Low Tide. Ask Gil Fenner.';
      if (s === 'hatch') return 'Gil says he has nothing off the Petrel. Remei says he goes down through a hatch in his floor every night. It’s behind the curtain at the back. Look under the floor.';
      if (s === 'chest') return 'Under Low Tide’s floor: a sea chest of bundles tagged by ship, the small things off drowned men, never sold. In PETREL, a tin cup scratched G.B. Wait for Gil.';
      const f = g.flag(FENCE);
      return f === 'give' ? 'Gil gave Remei her son’s cup himself, and asked her to tell no one.'
        : f === 'buy' ? 'You bought Guillem’s cup from Gil at a fence’s price and gave it to his mother.'
        : 'There’s a notice on Low Tide now: things off wrecks kept for families.';
    },
    objectives: (_g, s) => (s === 'gil' || s === 'chest' ? [{ text: 'Talk to Gil Fenner at Low Tide', marker: 'gil_fenner' }]
      : s === 'hatch' ? [{ text: 'Look under Low Tide’s floor', marker: 'spFenceHatch' }] : []),
    marks: (_g, s): Marks => (!s ? { sp_remei: '!' } : s === 'gil' || s === 'chest' ? { gil_fenner: '?' } : {}),
    walk: { cast: ['sp_remei', 'gil_fenner'] },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'spFenceHatch', x: HATCH.x, z: HATCH.z, y: F, label: 'Lift the hatch', radius: 2.4, look: 'none',
    when: (g) => at(g, FENCE) === 'hatch',
    use: (g) => { g.setStage(FENCE, 'chest'); g.toast('A sea chest. Inside, bundles tied with twine, each tagged with a ship’s name. In PETREL: a tin cup scratched G.B.'); } },
];

const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'sp_remei', name: 'Remei Bonastre', title: 'Up from Callis', look: { skin: '#c8946a', eyes: '#3a2a1e', frame: 'f', hair: '#4a4a4a', hairStyle: 4, tunic: '#1e1e22', trim: '#3a3a3a', trousers: '#1e1e22', boots: '#1a1410', lashes: true, build: 0.9, age: 0.55 },
    schedule: [{ from: 0, to: 24, at: [REMEI.x, REMEI.z], y: F, face: [REMEI.x + 6, REMEI.z - 3], anim: 'seated' }], barks: ['The Petrel.', 'He’ll lie to me.'] },
];

export const SALTPENNY_FENCE: RegionContent = {
  id: 'saltpennyFence',
  npcs: NPCS,
  dialogue: { sp_remei: remei },
  quests,
  things,
  hooks: (D) => {
    hook(D, 'gil_fenner', (g) => {
      const s = at(g, FENCE);
      if (s === 'gil') return 'kp1';
      if (s === 'chest') return 'kc1';
      return s === 'done' && g.flag(FENCE) === 'notice' ? 'kpAfter' : undefined;
    }, gilNodes);
  },
};
