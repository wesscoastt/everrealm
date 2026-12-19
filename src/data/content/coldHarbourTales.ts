import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { COLD_HARBOUR } from '../../world/morrow';

// One more of Cold Harbour's own stories, on the Greywaste (owner 2026-10-24, "close to 1000 quests"; to the side-quest
// bar in docs/NARRATIVE_STYLE.md). After Lie Still (greywaste.ts tdHeld): the twelve diggers went up Hollow Fell and
// Wat Aske came down; the other eleven lie under the black the player laid back. Their boots are on the plank by the
// shed (data/monuments.ts chboots). The youngest was Daniel Prout, a lad from Callis everyone called Callis
// (wastesSide.ts gwNames).
//
// gwProut, CALLED CALLIS (Hanna Prout, off the Kittiwake at the jetty): Daniel's sister has come up from Callis to bring
// him home to the family plot by the salt pans. Her mother sent her, and doesn't know what "didn't come down" means.
// Wat Aske says Daniel lies under the black at the barrow they opened last, and you don't lift the black, not for his
// mam, not for anybody: give her his boots. His pair is the smallest on the plank, toes stuffed with wool. Then: take
// his boots home and bury those ('boots'); take her up the fell to see where he lies, and leave him ('fell'); or
// ([Brave]) lift the black at noon, carry him down, and lay it back within the hour ('lift'; Wat never forgives it).

const PROUT = 'gwProut';
const C = COLD_HARBOUR;
const HANNA = { x: C.x + 4.5, z: C.z + 1.5 }, BOOTS = { x: C.x - 12.5, z: C.z - 1.5 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (q: string, marks: number) => (g: GameApi) => { g.addMarks(marks); g.setStage(q, 'done'); };
const afterHeld = (g: GameApi) => at(g, 'tdHeld') === 'done';

const hanna: DialogueTree = {
  start: (g) => {
    const s = at(g, PROUT);
    if (!s) return 'h1';
    if (s === 'choose') return 'k1';
    if (s === 'done') return 'after';
    return 'hW';
  },
  nodes: {
    h1: narr('A young woman in a good Callis coat, too thin for the north, standing at the root of the jetty with an empty handcart.', { next: 'h2' }),
    h2: n('Hanna Prout. I’ve come up from Callis for my brother, Daniel. He dug here. Mam wants him home, in the plot by the salt pans.', { next: 'h3' }),
    h3: n('The company wrote that he didn’t come down. Mam doesn’t know what that means. I think I do. I brought the cart anyway.', { next: 'h4' }),
    h4: n('Nobody here will look at me. Will you ask them where he is?', {
      options: [{ text: 'I’ll ask Wat Aske. He was the last one down.', effect: (g) => g.setStage(PROUT, 'wat') }, { text: 'Not now.' }],
    }),
    hW: n((g) => (at(g, PROUT) === 'wat' ? 'Wat Aske. The one who pulls the cart up the fell every morning. Is that him?' : 'His boots? Where?')),
    k1: narr('Hanna holds the boots in both hands. They’re small. The wool in the toes is the grey her mother spins.', { next: 'k2' }),
    k2: n('Mam’s wool. She sent him off with four pair of socks and he stuffed his boots with them. Of course he did.', { next: 'k3' }),
    k3: n('Wat says he’s under the black, and the black stays. And I’ve a cart, and Mam waiting. Tell me what to do.', {
      options: [
        {
          text: 'Take his boots home. Bury those in the plot by the salt pans.',
          moral: { id: 'gwProut:boots', tr: { compassion: 2 }, npc: { gw_hanna: 15, wat_aske: 10 } },
          effect: (g) => g.setFlag(PROUT, 'boots'), next: 'kb1',
        },
        {
          text: 'I’ll take you up the fell to where he lies. Then leave him there.',
          moral: { id: 'gwProut:fell', a: 3, tr: { honesty: 2, compassion: 1 }, npc: { gw_hanna: 20, wat_aske: 10 }, note: 'Walked a Callis girl up Hollow Fell to the barrow where her brother lies under the black.' },
          effect: (g) => g.setFlag(PROUT, 'fell'), next: 'kf1',
        },
        {
          text: 'We lift the black at noon, carry him down, and lay it back within the hour.',
          need: { trait: { courage: [57, 100] } },
          moral: { id: 'gwProut:lift', tr: { courage: 3, loyalty: 1 }, npc: { gw_hanna: 30, wat_aske: -35 } },
          effect: (g) => g.setFlag(PROUT, 'lift'), next: 'kl1',
        },
      ],
    }),
    kb1: narr('Hanna puts the boots in the handcart, alone in the bottom of it, and wheels it down the jetty to wait for the Kittiwake.', { next: 'kb2' }),
    kb2: n('Mam will want to know if he was happy here. I’ll say yes. Nobody here can tell me different.', { effect: finish(PROUT, 60) }),
    kf1: narr('You walk her up the cart track to the last barrow, where the black lies smooth and the dead round it are still.', { next: 'kf2' }),
    kf2: narr('Hanna takes a lump of Callis salt from her pocket and sets it on the black. Then she sits a while, and talks to him about the pans.', { next: 'kf3' }),
    kf3: n('He’s got a view, at least. Daniel always said Callis had no view but the sea.', { effect: finish(PROUT, 70) }),
    kl1: narr('At noon, with the sun straight overhead, you lift the black off one corner of the barrow. Daniel is small, and light, and still.', { next: 'kl2' }),
    kl2: narr('You lay the black back before the hour is out. Nothing round the barrow moves. Wat Aske watches the whole thing from the track and says nothing.', { next: 'kl3' }),
    kl3: narr('Hanna takes him home on the Kittiwake in a box packed with salt. The next morning Wat hauls his cart up the fell without a word to you.', { effect: finish(PROUT, 70) }),
    after: n((g) => {
      const f = g.flag(PROUT);
      if (f === 'boots') return 'The Kittiwake’s due. I’ll be on her. Thank you for asking them for me. Nobody else would.';
      if (f === 'fell') return 'I’ll come back next spring with more salt. Somebody should.';
      return 'He’s going home. Mam will have him by the pans. Whatever Wat thinks of you, I don’t.';
    }),
  },
};

const watNodes: Record<string, DNode> = {
  pw1: n('Prout. Callis. Youngest of us. He’s under the black at the last barrow, where you laid it back.', { next: 'pw2' }),
  pw2: n('And you don’t lift the black. Not for his mam. Not for anybody. You saw what comes up when it’s lifted.', { next: 'pw3' }),
  pw3: n('His boots are on the plank by the shed. The small pair. Give her those. It’s what there is.', { effect: (g) => g.setStage(PROUT, 'boots') }),
};

const quests: Record<string, QuestDef> = {
  [PROUT]: {
    id: PROUT, name: 'Called Callis', region: 'greywaste', depth: 'quest',
    notes: (g, s) => {
      if (s === 'wat') return 'Hanna Prout has come up from Callis with a handcart to take her brother Daniel home. He was the youngest of Pryce’s diggers. Wat Aske was the last one down.';
      if (s === 'boots') return 'Wat says Daniel lies under the black at the last barrow, and the black stays. He says to give Hanna his boots, from the plank by the shed.';
      if (s === 'choose') return 'Daniel’s boots, the smallest on the plank, the toes stuffed with his mother’s wool. Take them to Hanna at the jetty.';
      const f = g.flag(PROUT);
      return f === 'boots' ? 'Hanna took Daniel’s boots home to Callis to bury by the salt pans.'
        : f === 'fell' ? 'I took Hanna up Hollow Fell to Daniel’s barrow. She left Callis salt on the black.'
        : 'We lifted the black at noon and carried Daniel down. Hanna took him home. Wat won’t speak to me.';
    },
    objectives: (_g, s) => (s === 'wat' ? [{ text: 'Ask Wat Aske where Daniel Prout is', marker: 'wat_aske' }]
      : s === 'boots' ? [{ text: 'Take Daniel’s boots from the plank by the shed', marker: 'gwProutBoots' }]
      : s === 'choose' ? [{ text: 'Take the boots to Hanna Prout at the jetty', marker: 'gw_hanna' }] : []),
    marks: (_g, s): Marks => (!s ? { gw_hanna: '!' } : s === 'wat' ? { wat_aske: '?' } : s === 'choose' ? { gw_hanna: '?' } : {}),
    walk: { cast: ['gw_hanna', 'wat_aske'], from: { quests: { tdHeld: 'done' } } },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'gwProutBoots', x: BOOTS.x, z: BOOTS.z, label: 'Take the smallest pair', radius: 2, look: 'none',
    when: (g) => at(g, PROUT) === 'boots',
    use: (g) => { g.setStage(PROUT, 'choose'); g.toast('The smallest pair on the plank, the toes worn thin and stuffed with grey wool. Chalked behind them: CALLIS.'); } },
];

const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'gw_hanna', name: 'Hanna Prout', title: 'Up from Callis', look: { skin: '#c8885a', eyes: '#3a2a1e', boots: '#3a2a1e', frame: 'f', hair: '#2a1a12', hairStyle: 2, tunic: '#8a3a2a', trim: '#d8b878', trousers: '#4a3a2a', lashes: true, build: 0.8, age: 0.22 },
    when: afterHeld,
    schedule: [{ from: 0, to: 24, at: [HANNA.x, HANNA.z], face: [HANNA.x + 3, HANNA.z], anim: 'idle' }], barks: ['Daniel Prout. Have you seen him?', 'Mam sent me.'] },
];

export const COLD_HARBOUR_TALES: RegionContent = {
  id: 'coldHarbourTales',
  npcs: NPCS,
  dialogue: { gw_hanna: hanna },
  quests,
  things,
  hooks: (D) => {
    hook(D, 'wat_aske', (g) => (at(g, PROUT) === 'wat' ? 'pw1' : undefined), watNodes);
  },
};
