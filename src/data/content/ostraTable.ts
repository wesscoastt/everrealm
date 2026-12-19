import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { STEPS } from '../../world/ostra';

// OSTRA: "Ambry's Table" (docs/SERRA_CITIES.md, build step 4): a banker in the Agora lends at a rate the Assembly
// calls theft. Ugo Pella's tree is in data/content/ostra.ts and opens here.
//
// osTable (Mela Sarro, Speaker of the Assembly, by the water clock):
//   'ilia'     The Assembly votes in three days on throwing the Pella table out of the Agora. Mela wants to know
//              what it has actually done first. A potter, Ilia Dimo, borrowed from it.
//   'ugo'      Ilia borrowed two hundred marks at "twelve in the hundred" to rebuild her kiln after the autumn storm,
//              and now owes five hundred and sixty. The Ambry hand on the paper says each month, reckoned on the
//              whole. Her brother had refused her, and in Ostra everyone hears when your family says no.
//   (choice)   Ugo: the rate is on the board, she signed. And half the Assembly borrows from him in secret,
//              the Speaker too. Take the paper to the Assembly and let the table go ('expel'), make Ugo rewrite every
//              loan at the Assembly's own rate of twelve a year ('rate'), or take his offer: Ilia's debt forgiven if
//              you tell Mela you know about her loan ('lean').
//   'vote'     Mela, at the water clock: how the vote goes.
const Q = 'osTable';
const A = STEPS[2].h, H = STEPS[0].h;
const MELA: [number, number] = [2930.5, 6044.5];   // by the water clock, south side
const ILIA: [number, number] = [3025.5, 5976.5];   // outside her kiln on the quay, the third from the north

const LOOK = {
  mela: { frame: 'f' as const, skin: '#c48e66', hair: '#9a948c', hairStyle: 5, eyes: '#3a3226', tunic: '#e4dcc8', trim: '#3a6a5a', trousers: '#5a5246', boots: '#3a2e22', lashes: true, build: 1.0, age: 0.6 },
  ilia: { frame: 'f' as const, skin: '#d09a70', hair: '#3a2418', hairStyle: 3, eyes: '#2e2a22', tunic: '#a8846a', trim: '#6a3a2a', trousers: '#5a4a3a', boots: '#3a2a1e', lashes: true, build: 1.05, age: 0.35 },
};
const stand = (p: [number, number], face: [number, number], y: number) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, y }];
const npcs: NpcDef[] = [
  { land: 'serra', id: 'os_mela', name: 'Mela Sarro', title: 'Speaker of the Assembly', look: LOOK.mela, schedule: stand(MELA, [MELA[0], MELA[1] - 4], A),
    barks: ['The clock runs, you talk. It stops, you vote.', 'Every citizen over twenty. Every one.', 'Shorter, please. The clock is listening.'] },
  { land: 'serra', id: 'os_ilia', name: 'Ilia Dimo', title: 'Potter', look: LOOK.ilia, schedule: stand(ILIA, [ILIA[0] - 4, ILIA[1]], H),
    barks: ['Mind the pots, they’re still warm.', 'Fourth firing this week.', 'Clay from the Shelves, fire from the Point.'] },
];

const items: ItemDef[] = [
  { id: 'os_loanpaper', name: 'Ilia’s loan paper', kind: 'quest', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'letter', a: '#efe6cc', b: '#6a4a2a' },
    desc: 'A Pella bank paper in the tight Ambry hand. Two hundred marks to Ilia Dimo, potter, “at twelve in the hundred, each month, reckoned on the whole.” Her mark at the bottom is a little kiln.' },
];

const flag = (g: GameApi) => g.flag(Q) as string | undefined;

// ---- Mela Sarro, by the water clock
const melaNodes: Record<string, DNode> = {
  mt1: { speaker: 'narrator', text: 'By the water clock a grey-haired woman is watching the float sink, with her lips pressed together, as if it were going too fast on purpose.', next: 'mt2' },
  mt2: { text: 'Mela Sarro. I’m the Speaker this year, which means I hold the clock and say “shorter, please” to people I’ve known for fifty years. In three days the Assembly votes on whether the Pella table goes.', next: 'mt3' },
  mt3: { text: 'Half the city wants it gone because it’s Ambry’s. The other half wants it gone because the first half does. Nobody has asked what it’s actually done. I’d like to know that before I start the clock.', next: 'mt4' },
  mt4: { text: 'There’s a potter on the quay, Ilia Dimo, who borrowed from it this winter. Everyone knows, because everyone always knows. Go and ask her. She won’t talk to me. I’m the Speaker.', options: [
    { text: 'I’ll talk to Ilia.', effect: (g) => g.setStage(Q, 'ilia') },
    { text: 'Not now.' },
  ] },
  mtWait: { text: (g: GameApi) => (at(g, Q) === 'ilia' ? 'Ilia’s kiln is the third one along the quay from the north, the one with the new brick. Go down the Lamp Stair to the harbour and turn left.'
    : 'Whatever Ugo Pella tells you, ask him to show you, not tell you. Ambry men are better at telling.') },
  // 'vote'
  mv1: { speaker: 'narrator', text: 'The Assembly fills the round council house and stands three deep outside the door. Mela sets the water clock running, and the arguing starts.', next: 'mv2' },
  mv2: { speaker: 'narrator', text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'expel') return 'You read out Ilia’s paper, each month, reckoned on the whole. The council house goes quiet. Then Ugo Pella stands up and reads out his ledger, name by name, and the twelfth name is Mela Sarro’s. She hears it with her hands flat on the clock.';
    if (f === 'rate') return 'Ugo Pella stands up before anyone else can and says the Pella table will lend at twelve in the hundred a year, the Assembly’s own rate, and has rewritten every paper it holds. There is a long silence. Then somebody laughs, and then everybody does.';
    return 'Mela Sarro speaks for the table. She says it plainly and briefly and looks at nobody. When the clock runs out the Assembly votes to keep the Pella table, and gives it an awning for the summer.';
  }, next: 'mv3' },
  mv3: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'expel') return 'The table goes, and the Assembly voids every Pella paper at that rate. Ilia owes nothing. I owe nothing. I’ve stood down as Speaker. My son’s debts, if you want to know. I didn’t want my brother to know. Now the whole city does. Here. That’s from the Assembly, for the paper.';
    if (f === 'rate') return 'The table stays, at an honest rate, and nobody’s name was read out in the council house. I don’t know how you did that and I don’t want to. Here. From the Assembly, for your trouble. Don’t tell me what the trouble was.';
    return 'The table stays. It has an awning now. I voted for it. You know why. Here. The Assembly pays anyone who brings it a matter, and you brought it one. I hope Ilia’s grateful. I hope one of us is.';
  }, options: [
    { text: 'Take it.', effect: (g) => { if (flag(g) !== 'lean') g.take('os_loanpaper', 1); g.addMarks(60); g.setStage(Q, 'done'); } },
  ] },
  mtAfter: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'expel') return 'I keep the clock for the new Speaker now. I fill it and empty it. It’s restful. Nobody tells you to be shorter.';
    if (f === 'rate') return 'Twelve a year, on the board, in Shelver letters. Half the quay has borrowed from him since. He looks very pleased about it. I suppose he would.';
    return 'Shorter, please. The clock is listening.';
  } },
  mtHi: { text: 'Mela Sarro. I hold the clock. When it empties, the talking stops and the voting starts.' },
};
const mela: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return g.flag('osTable:met') ? 'mtHi' : 'mt1';
    if (s === 'ilia' || s === 'ugo') return 'mtWait';
    if (s === 'vote') return 'mv1';
    if (s === 'done') return 'mtAfter';
    return 'mtHi';
  },
  nodes: melaNodes,
};
melaNodes.mt1.effect = (g) => g.setFlag('osTable:met', 1);
melaNodes.mtHi.options = [
  { text: 'You said the Pella table had done something.', cond: (g: GameApi) => !at(g, Q), next: 'mt3' },
  { text: 'Good day.' },
];

// ---- Ilia Dimo, at her kiln
const iliaNodes: Record<string, DNode> = {
  il1: { speaker: 'narrator', text: 'A young woman with clay to the elbows is stacking warm pots on a board outside the third kiln. Its brick is new, and the mortar is still pale.', next: 'il2' },
  il2: { text: 'Mela sent you. Mela never sends anyone anywhere without a reason, and she never says what it is. Ilia Dimo. Yes. I borrowed from the Pella table. Everyone knows. Ask what you came to ask.', next: 'il3' },
  il3: { text: 'The storm took the top off my kiln in the autumn. No kiln, no firing, no pots. I asked my brother for two hundred marks. He said no. In Ostra, if your family says no, the whole city hears about it by supper.', next: 'il4' },
  il4: { text: 'Ugo Pella didn’t tell anyone. He gave me the two hundred and said twelve in the hundred. I can do twelve in the hundred. I signed. Now he says I owe five hundred and sixty. Here’s the paper. You read it. I can read Shelver. That isn’t Shelver.', next: 'il5' },
  il5: { speaker: 'narrator', text: 'The Ambry hand is small and tight. Two hundred marks, “at twelve in the hundred, each month, reckoned on the whole.” Every month, on the debt and on what the debt has already grown.', options: [
    { text: 'Let me take this to Ugo Pella.', effect: (g) => { g.give('os_loanpaper', 1); g.setStage(Q, 'ugo'); } },
  ] },
  ilWait: { text: 'Ugo’s at the table by the stoa. Six feet by three. The Assembly measured it. You can’t miss it, though I’ve tried.' },
  ilAfter: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'expel') return 'The Assembly tore up my paper. My brother came down the next day and helped me stack. Neither of us said anything about it. That’s how you know it’s forgiven, here.';
    if (f === 'rate') return 'Two hundred and twenty-four marks, at twelve a year. I can do that. I’ve done forty already. Mind the pots.';
    return 'Ugo tore up my paper himself, at the table, so I could see. He said it was a gift. I don’t know what it cost. Somebody paid it. I hope it wasn’t you.';
  } },
  ilHi: { text: 'Ilia Dimo. Pots, jars, lamps, roof tiles if you can wait. Mind the board. They’re still warm.' },
};
const ilia: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'ilia') return 'il1';
    if (s === 'ugo' || s === 'vote') return 'ilWait';
    if (s === 'done') return 'ilAfter';
    return 'ilHi';
  },
  nodes: iliaNodes,
};

// ---- Ugo Pella's part (data/content/ostra.ts has his tree)
export const UGO_TABLE_NODES: Record<string, DNode> = {
  ut1: { text: 'Ilia Dimo’s paper. I wondered who Mela would send. Twelve in the hundred, each month, reckoned on the whole. It’s written there. It’s on the board, in Ambry letters. I read it aloud to her before she signed. Every word.', next: 'ut2' },
  ut2: { text: 'She heard twelve in the hundred and stopped listening, because she needed a kiln and her brother is a pig. I don’t make anyone borrow. I make it possible to borrow without the whole city watching. That costs.', next: 'ut3' },
  ut3: { speaker: 'narrator', text: 'He takes a slim ledger out of his coat and opens it on the little table, turned so that you can read it and nobody passing can. Names, sums, dates. Shelver names. A great many of them.', next: 'ut4' },
  ut4: { text: 'The Assembly votes in three days. Half the people voting are in this book. They’ll vote me out, very loudly, so nobody thinks they’re in it. Including the Speaker. Twelfth line. Her son, I believe, and his dice.', next: 'ut5' },
  ut5: { text: 'So here’s my offer. You tell Mela Sarro you’ve seen the twelfth line, nothing more, and she speaks for the table. I tear up Ilia’s paper today. All of it. She owes nothing. Everyone goes home happy, or at least quiet.', options: [
    { text: 'No. The Assembly gets Ilia’s paper, and you can read your book to them if you like.', next: 'utExpel',
      moral: { id: 'osTable:expel', a: 1, tr: { honesty: 3, courage: 1 }, npc: { os_ugo: -30, os_mela: -10, os_ilia: 10 } } },
    { text: 'Rewrite every paper you hold at twelve a year, the Assembly’s rate. Or the Assembly gets Ilia’s paper.', next: 'utRate',
      moral: { id: 'osTable:rate', a: 2, tr: { compassion: 2, courage: 1 }, npc: { os_ugo: -10, os_mela: 10, os_ilia: 10 } } },
    { text: 'Tear up Ilia’s paper. I’ll talk to Mela.', next: 'utLean',
      moral: { id: 'osTable:lean', a: -1, tr: { deception: 2, cruelty: 2, compassion: 1 }, npc: { os_ugo: 15, os_mela: -30, os_ilia: 15 } } },
  ] },
  utExpel: { text: 'Then I will. Every line. If the Pella table goes, it goes with a speech. Tell Mela to start her clock.', options: [
    { text: 'Go to Mela.', effect: (g) => { g.setFlag(Q, 'expel'); g.setStage(Q, 'vote'); } },
  ] },
  utRate: { text: 'Twelve a year. Twelve a year! That isn’t lending, that’s charity with paperwork. And if I say no, the Assembly hears about each month, reckoned on the whole, and I go back to Ambry with my table on my back.', next: 'utRate2' },
  utRate2: { speaker: 'narrator', text: 'He looks at the ledger for a long time. Then he takes out a pen and starts on the first line. It takes him until dark.', options: [
    { text: 'Go to Mela.', effect: (g) => { g.setFlag(Q, 'rate'); g.setStage(Q, 'vote'); } },
  ] },
  utLean: { speaker: 'narrator', text: 'Ugo tears Ilia’s paper in half, and in half again, and drops the pieces in the drain under the table. Then he writes something in the ledger, small, beside your name, which he already seems to know.', next: 'utLean2' },
  utLean2: { speaker: 'narrator', text: 'At the water clock you tell Mela Sarro that you’ve seen the twelfth line. She doesn’t ask which book. She doesn’t ask anything. She nods, once, and turns back to the float.', options: [
    { text: 'Wait for the vote.', effect: (g) => { g.take('os_loanpaper', 1); g.setFlag(Q, 'lean'); g.setStage(Q, 'vote'); } },
  ] },
  utWait: { text: (g: GameApi) => (flag(g) === 'expel' ? 'I’m polishing my speech. Go away.' : flag(g) === 'rate' ? 'Line forty-one. Go away. I’m losing money in front of you.' : 'Mela will do as she should. The vote is in three days. Go and look at the sea.') },
  utAfter: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'expel') return 'You’re standing where my table was. I’m packing. Ambry has a hundred tables and none of them argue with me about the weather. I’ll miss it.';
    if (f === 'rate') return 'Twelve a year, and half the quay at my table. It turns out that’s a lot of twelves. Don’t tell anyone in Ambry. They’ll want it everywhere.';
    return 'An awning! Do you see? Shade. I have shade. Thank you. I mean it. I’ve written it down.';
  } },
};
/** Where Ugo's tree opens for Ambry's Table (undefined: his own start). */
export const ugoTableStart = (g: GameApi): string | undefined => {
  const s = at(g, Q);
  if (s === 'ugo') return 'ut1';
  if (s === 'vote') return 'utWait';
  if (s === 'done') return 'utAfter';
  return undefined;
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Ambry’s Table', region: 'shelves', depth: 'quest',
    notes: (g, s) => {
      if (s === 'ilia') return 'In three days Ostra’s Assembly votes on throwing the Pella bank’s table out of the Agora. Mela Sarro, the Speaker, wants to know what it has actually done first. A potter on the quay, Ilia Dimo, borrowed from it. Her kiln is the third along the quay from the north.';
      if (s === 'ugo') return 'Ilia Dimo borrowed two hundred marks from the Pella table at “twelve in the hundred” and now owes five hundred and sixty: the paper says each month, reckoned on the whole. I should take her paper to Ugo Pella at the table by the stoa.';
      if (s === 'vote') {
        const f = flag(g);
        if (f === 'expel') return 'Ugo Pella won’t give way, and Ilia’s paper goes to the Assembly. He says he’ll read his ledger to them, and Mela Sarro, the Speaker, is in it. I should go to Mela at the water clock for the vote.';
        if (f === 'rate') return 'Ugo Pella is rewriting every loan he holds at twelve a year, the Assembly’s own rate, so that Ilia’s paper stays out of the Assembly. I should go to Mela at the water clock for the vote.';
        return 'Ugo Pella tore up Ilia’s paper, and I told Mela Sarro I’d seen her name in his ledger. I should go to the water clock for the vote.';
      }
      const f = flag(g);
      return f === 'expel' ? 'The Assembly threw the Pella table out of the Agora. Ugo Pella read his ledger to them as he went, and Mela Sarro stood down as Speaker.'
        : f === 'rate' ? 'The Pella table stays in Ostra’s Agora, lending at twelve a year. Nobody’s name was read out.'
          : 'Ostra’s Assembly voted to keep the Pella table, and gave it an awning. Ilia owes nothing. Mela Sarro spoke for it.';
    },
    objectives: (_g, s) => (s === 'ilia' ? [{ text: 'Find Ilia Dimo at her kiln on the quay', marker: 'os_ilia' }]
      : s === 'ugo' ? [{ text: 'Take Ilia’s paper to Ugo Pella at the Pella table', marker: 'os_ugo' }]
        : s === 'vote' ? [{ text: 'Go to Mela Sarro at the water clock for the vote', marker: 'os_mela' }] : []),
    marks: (_g, s): Marks => (!s ? { os_mela: '!' } : s === 'ilia' ? { os_ilia: '?' } : s === 'ugo' ? { os_ugo: '?' } : s === 'vote' ? { os_mela: '?' } : {}),
    walk: { cast: ['os_mela', 'os_ilia', 'os_ugo'] },
  },
};

export const OSTRA_TABLE_CONTENT: RegionContent = {
  id: 'ostraTable', npcs, items, quests,
  dialogue: { os_mela: mela, os_ilia: ilia },
};
