import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { MIRADOR_GATE, VILLAS } from '../mirador';

// A Mirador story, on the scarp above Callis (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in
// docs/NARRATIVE_STYLE.md). Nina Vidal has painted the view every day for thirty years and says she hasn't got it yet
// (data/content/mirador.ts). Her talk at the easel is there; what she says in this story is here (NINA_SUPPER_NODES).
//
// mrSupper, THE SUPPERS (Esteve Vidal, her nephew, at Teresa Mas's office): Teresa has a buyer for the Vidal house, and
// Esteve has his aunt's name on the paper. She was found on the coast road last week at night, in her nightdress,
// walking to "the suppers". Look at her canvases: thirty years of the same view, and in the newest ones the Long Deck is
// lit for one of the Ferrers' summer suppers, which ended when the bailiffs came. More people at the table on every
// canvas. On the last one Nina is at the table herself, young, in blue. She says she's got it at last. She knew what she
// signed: she signed it to stop him asking. She goes down to Callis with Esteve ('down'), she stays and Teresa looks in
// ('stay'), or ([Kind]) one supper on her own deck, the lamps on her rail, and Esteve and his wife move up the hill to
// her instead ('supper'). After Someone on the Bench (Nina gives that one); in 'down' Nina is gone from the hill.

const Q = 'mrSupper';
const vidal = VILLAS.find((v) => v.kind === 'vidal')!;
const OFFICE = { x: MIRADOR_GATE.x + 8.5, z: MIRADOR_GATE.z - 4.8 };
const ESTEVE = { x: OFFICE.x + 2.5, z: OFFICE.z + 3.5 }, STACK = { x: vidal.x0 - 1.5, z: vidal.z0 + 3 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
export const ninaGone = (g: GameApi) => at(g, 'mrSupper') === 'done' && g.flag('mrSupper') === 'down';
const open = (g: GameApi) => at(g, 'miradorLight') === 'done';
const finish = (flag: string, marks: number) => (g: GameApi) => { g.setFlag(Q, flag); g.addMarks(marks); g.setStage(Q, 'done'); };

const esteve: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return open(g) ? 'e1' : 'e0';
    if (s === 'done') return 'after';
    return 'eW';
  },
  nodes: {
    e0: n('Esteve Vidal. Here to see Teresa about my aunt’s house. Good day.'),
    e1: narr('A tired man in a chandler’s clerk’s coat, with a folded paper he keeps taking out and putting away.', { next: 'e2' }),
    e2: n('Esteve Vidal. Nina’s my father’s sister. Teresa has a buyer for her house, and I have my aunt’s name on the paper. She signed it last month.', { next: 'e3' }),
    e3: n('Last week the night watch found her on the coast road, in her nightdress, walking down. She said she was going to the suppers.', { next: 'e4' }),
    e4: n('She won’t hear it from me. Go and look at what she’s painting. The canvases are stacked by her west wall. Then tell me she’s fine.', {
      options: [{ text: 'I’ll look.', effect: (g) => g.setStage(Q, 'canvases') }, { text: 'Not now.' }],
    }),
    eW: n((g) => (at(g, Q) === 'canvases' ? 'By her west wall. Start at the back. They’re dated.' : 'Well? You’ve seen them. Go and talk to her.')),
    after: n((g) => {
      const f = g.flag(Q);
      if (f === 'down') return 'She paints from our back window. A wall and Lídia’s lamp. She says it’s the best thing she’s done. I don’t know if she means it.';
      if (f === 'stay') return 'Teresa looks in morning and night. I come up Sundays. I lie awake the other six.';
      return 'We’re up the hill till winter. It’s an hour each way to the chandlery. Lídia says I’ve never looked better. She wakes, and I’m there.';
    }),
  },
};

/** Nina Vidal's part, spliced into her own talk at the easel (data/content/mirador.ts). */
export const ninaSupperStart = (g: GameApi): string | undefined => (at(g, Q) === 'nina' ? 'ns1' : undefined);
export const NINA_SUPPER_NODES: Record<string, DNode> = {
  ns1: narr('Nina doesn’t look round. She is painting a lamp on the Long Deck’s pergola, very small, with the tip of the brush.', { next: 'ns2' }),
  ns2: n('You’ve been at my canvases. Good. Then you’ve seen. I’ve got it. Thirty years, and it was the suppers that were missing.', { next: 'ns3' }),
  ns3: n('I could never paint the hill because I was always up here painting it, and they were all over there. Laughing. The Ferrers asked me every summer.', { next: 'ns4' }),
  ns4: narr('She puts the brush down and looks at you properly, and for a moment she is completely clear.', { next: 'ns5' }),
  ns5: n('Esteve thinks I don’t know what I signed. I knew. I signed it so he’d stop asking. I am not going down that hill to look at a wall.', { next: 'ns6' }),
  ns6: n('And I know there are no suppers. I know it in the day. It’s at night I forget.', {
    options: [
      {
        text: 'Then go down with Esteve. Before the night you don’t come back up the road.',
        moral: { id: 'mrSupper:down', tr: { honesty: 1, loyalty: 1 }, npc: { mr_esteve: 15, nina_vidal: -10 } },
        next: 'nd1',
      },
      {
        text: 'It’s your house. Stay. Teresa’s at the gate every day; she can look in morning and night.',
        moral: { id: 'mrSupper:stay', tr: { courage: 1, compassion: 1 }, npc: { mr_esteve: -15, nina_vidal: 20 } },
        next: 'nt1',
      },
      {
        text: 'Have your supper. Here, on your deck, with your family at the table. And let them stay.',
        need: { trait: { compassion: [57, 100] } },
        moral: { id: 'mrSupper:supper', a: 3, tr: { compassion: 2, honesty: 1 }, npc: { mr_esteve: 20, nina_vidal: 25 }, note: 'Gave Nina Vidal, losing her nights, one summer supper on her own deck on the Mirador, and her nephew moved up the hill to her.' },
        next: 'np1',
      },
    ],
  }),
  nd1: n('A wall. Well. I painted the sea for thirty years. I can paint a wall for five.', { next: 'nd2' }),
  nd2: narr('Esteve comes up with a cart on the Saturday. Nina sits on it with her easel across her knees and doesn’t look back at the view.', { effect: finish('down', 50) }),
  nt1: narr('Nina tears the paper in half and gives you both halves for Esteve. Teresa Mas walks the lane at dusk and knocks twice at the Vidal door.', { effect: finish('stay', 50) }),
  np1: narr('On Friday the lamps go up on Nina’s rail. Esteve and Lídia come up the hill. Teresa brings chairs from the empty houses. Bernat Roig brings wine.', { next: 'np2' }),
  np2: narr('Nina sits at the head of her own table in a blue dress. Nobody looks at the view. When the lamps burn down, Esteve doesn’t go home.', { next: 'np3' }),
  np3: n('He’s taken the back room. Lídia’s taken my kitchen. I’ve said nothing. I’m saying nothing now. Go away, I’m working.', { effect: finish('supper', 70) }),
  nsAfter: n((g) => {
    const f = g.flag(Q);
        if (f === 'stay') return 'Teresa knocks twice. I answer twice. We’re both very polite about it.';
    return 'They’re all in it. Esteve, Lídia, Teresa, Bernat. Even you, at the end there, by the lamp. Don’t look. You came out wrong.';
  }),
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Suppers', region: 'bright', depth: 'quest',
    notes: (g, s) => {
      if (s === 'canvases') return 'Esteve Vidal wants his aunt Nina, who paints the view on the Mirador, to sell her house and come down to Callis. Look at her canvases by the Vidal house’s west wall.';
      if (s === 'nina') return 'In Nina’s newest canvases the Long Deck is lit for the Ferrers’ summer suppers, years gone. She is at the table in the last one. Talk to her at her easel.';
      const f = g.flag(Q);
      return f === 'down' ? 'Nina Vidal went down to Callis with her nephew. She paints from his back window.'
        : f === 'stay' ? 'Nina Vidal stays on the Mirador. Teresa Mas looks in on her morning and night.'
        : 'Nina Vidal had her supper on her own deck, and her nephew Esteve and his wife moved up the hill to her.';
    },
    objectives: (_g, s) => (s === 'canvases' ? [{ text: 'Look at Nina’s canvases', marker: 'mrSupperStack' }]
      : s === 'nina' ? [{ text: 'Talk to Nina Vidal', marker: 'nina_vidal' }] : []),
    marks: (g, s): Marks => (!s ? (open(g) ? { mr_esteve: '!' } : {}) : s === 'nina' ? { nina_vidal: '?' } : {}),
    walk: { cast: ['mr_esteve', 'nina_vidal'], from: { quests: { miradorLight: 'done' } } },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'mrSupperStack', x: STACK.x, z: STACK.z, label: 'Look at the canvases', radius: 2.4, look: 'none',
    when: (g) => at(g, Q) === 'canvases',
    use: (g) => { g.setStage(Q, 'nina'); g.toast('Thirty years of the same view. In the newest, the Long Deck is lit for supper. In the last, Nina sits at the table, young, in blue.'); } },
];

const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'mr_esteve', name: 'Esteve Vidal', title: 'Nina Vidal’s nephew', look: { skin: '#d8a878', hair: '#3a2a1e', hairStyle: 1, facial: 2, eyes: '#4a6a7a', tunic: '#2a3a4a', trim: '#c8b890', trousers: '#2a2a30', boots: '#1a1410', build: 1.0, age: 0.45 },
    schedule: [{ from: 8, to: 19, at: [ESTEVE.x, ESTEVE.z], face: [OFFICE.x, OFFICE.z], anim: 'idle' }], barks: ['She signed it. She knew. I think.', 'Thirty years of the same view.'] },
];

export const MIRADOR_SUPPER: RegionContent = {
  id: 'miradorSupper',
  npcs: NPCS,
  dialogue: { mr_esteve: esteve },
  quests,
  things,
  hooks: () => {},
};
