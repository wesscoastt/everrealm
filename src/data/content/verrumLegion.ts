import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { islandRect, VERRUM_Y } from '../../world/verrum';

// VERRUM: "The Last Legion" (docs/SERRA_CITIES.md, build step 7): the legion's eagle is gone, and the legion would
// rather die than say so.
//
// vrLegion (Legate Aulo Strenn, on the drill yard of the principia inside the Legion Gate):
//   'nerio'   The Senate reviews the city legion at the Muster in nine days, and for the first time in eleven years it
//             has refused to excuse the eagle. The Legate wants an outsider who owes nobody in Verrum. He sends you
//             to Nerio Dask, who keeps the shrine of the standards, to hear the truth from the man who carried it.
//   'ferrant' Nerio: eleven years ago the Senate stopped the legion's pay while it argued with Ambry over the loans.
//             The Legate then, Varro Lusk, pledged the eagle to the house of Ferrant for the men's wages, and died
//             that winter. The men have paid the Ferrants' keeping fee out of their own pay every year since.
//   (choice)  Tessa Ferrant holds it in her strongroom against two thousand marks. Pay five hundred down on the
//             legion's note ('pay'); tell her the Senate learns who holds the city's eagle unless it goes home today
//             ('threat'); or take it out of the strongroom yourself, at night, by the back door Nerio knows
//             ('steal').
//   'night'   (steal) The strongroom, off the Ferrants' garden court.
//   'back'    The Legate, with the eagle.
const Q = 'vrLegion';
// The principia is island (4,0) and faces south (world/sites.ts verrumPrincipia): v counts north from its south edge
const PR = islandRect(4, 0), PR_C = PR.x1 - 11;
const LEGATE: [number, number] = [PR_C + 0.5, PR.z1 - 2 + 0.5];        // on the drill yard, watching the posts
const NERIO: [number, number] = [PR_C + 2.5, PR.z1 - 20 + 0.5];        // in the shrine of the standards, by the empty pole
const LEDGER = { x: PR.x1 - 3 + 0.5, z: PR.z1 - 11 + 0.5 };            // in front of the pay office's desk
// The Ferrant house is island (2,4) and faces east: v counts west from its east edge, u south from its north edge
const FE = islandRect(2, 4);
const TESSA: [number, number] = [FE.x1 - 10 + 0.5, FE.z0 + 13 + 0.5];  // in her atrium, by the rain pool
const STRONG = { x: FE.x1 - 13 + 0.5, z: FE.z0 + 9 + 0.5 };             // the strongbox in the tablinum

const LOOK = {
  legate: { skin: '#b07c58', hair: '#3a3430', hairStyle: 6, facial: 2, eyes: '#2e2620', tunic: '#8a2a24', trim: '#c8a050', shirt: '#8a2a24', trousers: '#4a3a2a', boots: '#3a2a1a', cape: '#6a1a18', build: 1.15, age: 0.6 },
  nerio: { skin: '#c49068', hair: '#7a6a5a', hairStyle: 1, facial: 5, eyes: '#3a3024', tunic: '#7a2420', trim: '#6a5a3a', shirt: '#7a2420', trousers: '#4a3a2a', boots: '#3a2a1a', build: 1.05, age: 0.75 },
  tessa: { frame: 'f' as const, skin: '#d8a67e', hair: '#1e1a18', hairStyle: 7, eyes: '#2a2018', tunic: '#2a3a5a', trim: '#c8a050', trousers: '#2a2a3a', boots: '#2a1e14', lashes: true, earring: '#c8a050', build: 0.95, age: 0.45 },
};
const stand = (p: [number, number], face: [number, number], y: number) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, y }];
const npcs: NpcDef[] = [
  { land: 'serra', id: 'vr_strenn', name: 'Aulo Strenn', title: 'Legate of the City Legion', look: LOOK.legate, schedule: stand(LEGATE, [LEGATE[0], LEGATE[1] - 4], VERRUM_Y),
    barks: ['Again. Shields up. Again.', 'Three hundred years without a war, and they still drill at dawn.', 'Off the sand, please.'] },
  { land: 'serra', id: 'vr_nerio', name: 'Nerio Dask', title: 'Keeper of the Standards', look: LOOK.nerio, schedule: stand(NERIO, [NERIO[0] - 1, NERIO[1] + 3], VERRUM_Y + 1),
    barks: ['Quiet in the shrine, if you please.', 'Mind the lamp.', 'Every standard here has a name, and I know them all.'] },
  { land: 'serra', id: 'vr_tessa', name: 'Tessa Ferrant', title: 'of the House of Ferrant', look: LOOK.tessa, schedule: stand(TESSA, [TESSA[0] + 4, TESSA[1]], VERRUM_Y),
    barks: ['Ambry lends. We arrange.', 'Mind the dog. He’s in the floor, but he still bites people who look poor.', 'Cash or a name. Either will do.'] },
];

const items: ItemDef[] = [
  { id: 'vr_eagle', name: 'The eagle of the city legion', kind: 'quest', rarity: 'rare', stack: false, value: 0, icon: { shape: 'bar', a: '#c8a050', b: '#6a4a1a' },
    desc: 'A bronze eagle with its wings raised, as long as your forearm, on a socket for a pole. Four hundred years of hands have worn the gilt off its back. There is a wax seal of the house of Ferrant on a cord round its neck.' },
];

const flag = (g: GameApi) => g.flag(Q) as string | undefined;

// ---- Aulo Strenn, Legate, on the drill yard
const legateNodes: Record<string, DNode> = {
  lg1: { speaker: 'narrator', text: 'A heavy man in a red cloak is watching recruits hit wooden posts with wooden swords.', next: 'lg1_2' },
  lg1_2: { speaker: 'narrator', text: 'He counts the strokes under his breath. When you stop beside him, he stops counting.', next: 'lg2' },
  lg2: { text: 'Aulo Strenn. I command the city legion. Three hundred years since it fought a war, and it still drills at dawn.', next: 'lg2_2' },
  lg2_2: { text: 'That isn’t foolishness. It’s the only thing we’ve got left that we haven’t sold.', next: 'lg3' },
  lg3: { text: 'You’re not from Verrum. Good. I need someone who owes nobody here a favour, and nobody owes one to.', next: 'lg3_2' },
  lg3_2: { text: 'In nine days the Senate reviews the legion at the Muster.', next: 'lg4' },
  lg4: { text: 'At the Muster the eagle goes out at the head of the line. It hasn’t gone out in eleven years.', next: 'lg4_2' },
  lg4_2: { text: 'Every year the Senate has accepted that it’s being cleaned. This year it won’t.', next: 'lg5' },
  lg5: { text: 'Go to the shrine of the standards, at the back of the court. Ask Nerio Dask why the eagle’s pole is empty.', next: 'lg5_2' },
  lg5_2: { text: 'Tell him I said he can answer you. He won’t believe it unless you say it like that.', options: [
    { text: 'I’ll talk to Nerio Dask.', effect: (g) => g.setStage(Q, 'nerio') },
    { text: 'Not now.' },
  ] },
  lgWait: { text: (g: GameApi) => {
    const s = at(g, Q);
    if (s === 'nerio') return 'The shrine. Back of the court, up the step. Nerio will be standing next to the empty pole. He always is.';
    if (s === 'night') return 'Nerio says you’re going in by the back door. I didn’t hear that. Bring it back before the Muster and I won’t ever have heard it.';
    return 'Tessa Ferrant. The bankers’ house, on the Cross Street, west of the Forum. You can tell it by the dog on the floor.';
  } },
  // 'back'
  lb1: { speaker: 'narrator', text: 'Strenn takes the eagle in both hands and turns it over, and looks at the worn place on its back for a long time.', next: 'lb1_2' },
  lb1_2: { speaker: 'narrator', text: 'Then he breaks the Ferrant seal off its neck and puts the cord in his pocket.', next: 'lb2' },
  lb2: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'pay') return 'Five hundred of your own, and the legion’s name for the rest. We’ll pay it. The men have been paying the keeping fee for eleven years. They can pay the principal. They’ll be glad to. That’s the strange part.';
    if (f === 'threat') return 'She gave it up for nothing, and she’ll never lend to the legion again. Good. We should never have borrowed. Varro should have marched us to the Senate house and sat us down on its steps instead.';
    return 'Out through the back door, and nobody saw. Tessa Ferrant can’t say a word without telling the city she held its eagle. She’ll hate us very quietly for the rest of her life. I can live with that.';
  }, next: 'lb3' },
  lb3: { text: 'At the Muster it goes out at the head of the line, and Nerio carries it, and the Senate will see a legion with its eagle.', next: 'lb3_2' },
  lb3_2: { text: 'They won’t know what it cost. You will. Here. From the legion, which is to say from the men.', options: [
    { text: 'Take it.', effect: (g) => { g.take('vr_eagle', 1); g.addMarks(flag(g) === 'pay' ? 120 : 80); g.setStage(Q, 'done'); } },
  ] },
  lgAfter: { text: (g: GameApi) => (flag(g) === 'pay'
    ? 'The men vote on every payment to the Ferrants now, at the posts, by show of swords. It takes all morning. I’ve stopped trying to hurry them.'
    : 'Nerio polishes it every morning. He says it was being cleaned for eleven years and he’s making up for it.') },
  lgHi: { text: 'Aulo Strenn, Legate. If you’re here to enlist, the recruiting table opens at dawn. If you’re here to watch, watch from the wall.' },
};
const legate: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return g.flag('vrLegion:met') ? 'lgHi' : 'lg1';
    if (s === 'back') return 'lb1';
    if (s === 'done') return 'lgAfter';
    return 'lgWait';
  },
  nodes: legateNodes,
};
legateNodes.lg1.effect = (g) => g.setFlag('vrLegion:met', 1);
legateNodes.lgHi.options = [
  { text: 'You said you needed someone who owes nobody here.', cond: (g: GameApi) => !at(g, Q), next: 'lg3' },
  { text: 'Good day.' },
];

// ---- Nerio Dask, in the shrine of the standards
const nerioNodes: Record<string, DNode> = {
  nd1: { speaker: 'narrator', text: 'An old soldier in a red tunic stands beside the empty middle pole of the shrine, with a cloth over the place where something used to sit.', next: 'nd1_2' },
  nd1_2: { speaker: 'narrator', text: 'He watches you come up the step.', next: 'nd2' },
  nd2: { text: 'The eagle’s being cleaned.', options: [
    { text: 'The Legate says you can answer me.', next: 'nd3' },
  ] },
  nd3: { speaker: 'narrator', text: 'He looks past you, down the court, to the drill yard, where Strenn is standing with his back to the shrine.', next: 'nd3_2' },
  nd3_2: { speaker: 'narrator', text: 'Then he takes the cloth off the pole and folds it, very carefully, and holds it.', next: 'nd4' },
  nd4: { text: 'Nerio Dask. I carried it for twenty years. Eleven years ago the Senate stopped our pay.', next: 'nd4_2' },
  nd4_2: { text: 'They were arguing with Ambry over the loans, and the legion was the first thing they stopped paying for.', next: 'nd5' },
  nd5: { text: 'Four months, no pay. Men with families. Varro Lusk was Legate.', next: 'nd5_2' },
  nd5_2: { text: 'He took the eagle across the city one night and pledged it to the house of Ferrant for two thousand marks, and paid every man what he was owed.', next: 'nd6' },
  nd6: { text: 'He died that winter. We’ve paid the Ferrants their keeping fee every year since, out of our own pay, forty marks, a few coppers a man.', next: 'nd6_2' },
  nd6_2: { text: 'Nobody outside this court knows. We’d rather die. I mean that.', next: 'nd7' },
  nd7: { text: 'Tessa Ferrant has it, in her strongroom.', next: 'nd7_2' },
  nd7_2: { text: 'If she won’t be talked to, there’s a back door into that house’s kitchen, and I know where its key hangs. I’m not proud of knowing.', options: [
    { text: 'I’ll go and see Tessa Ferrant.', effect: (g) => g.setStage(Q, 'ferrant') },
  ] },
  ndWait: { text: (g: GameApi) => (at(g, Q) === 'night'
    ? 'The back door’s on the Ferrants’ back lane, into the kitchen. The key is on a nail under the eaves, on the left. The strongroom’s in the master’s room, off the atrium. It’s a box, not a room. Varro always said so.'
    : 'The house with the dog on the floor. Tessa Ferrant. She was a girl when Varro went there. She’ll remember.') },
  ndAfter: { text: 'It’s on its pole. I polish it every morning. It was being cleaned for eleven years. I’m making up for it.' },
  ndHi: { text: 'Quiet in the shrine, if you please. These are the standards of the city legion. Every one has a name.' },
};
const nerio: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'nerio') return 'nd1';
    if (s === 'ferrant' || s === 'night' || s === 'back') return 'ndWait';
    if (s === 'done') return 'ndAfter';
    return 'ndHi';
  },
  nodes: nerioNodes,
};

// ---- Tessa Ferrant, in her atrium
const tessaNodes: Record<string, DNode> = {
  tf1: { speaker: 'narrator', text: 'A woman in dark blue is reading letters beside the rain pool and sorting them into two piles.', next: 'tf1_2' },
  tf1_2: { speaker: 'narrator', text: 'Inside the street door, set in the floor in black tesserae, a mosaic dog bares its teeth at everyone who comes in.', next: 'tf2' },
  tf2: { text: 'Tessa Ferrant. If you’ve come to borrow, my father deals with strangers.', next: 'tf2_2' },
  tf2_2: { text: 'If you’ve come from the legion, sit down. I’ve been expecting someone from the legion for eleven years.', next: 'tf3' },
  tf3: { text: 'Yes, it’s here. In the box in my father’s room. Two thousand marks, at nothing in the hundred.', next: 'tf3_2' },
  tf3_2: { text: 'Varro Lusk was a friend of the house. We took the forty a year for keeping it, not for profit.', next: 'tf4' },
  tf4: { text: 'Here’s my difficulty. The Corvo Bank in Ambry lends through us, and they’ve found it in our books.', next: 'tf4_2' },
  tf4_2: { text: 'They want the pledge written off and the eagle sold to a collector in Ambry. Before your Muster.', next: 'tf5' },
  tf5: { speaker: 'narrator', text: 'She squares the two piles of letters, and waits to hear what you’ll offer. She doesn’t look like she expects much.', options: [
    { text: '[500 marks] Five hundred down now, and the legion’s note for the rest.', cond: (g: GameApi) => g.marks >= 500, next: 'tfPay',
      moral: { id: 'vrLegion:pay', a: 2, tr: { generosity: 3, compassion: 1 }, npc: { vr_tessa: 15, vr_strenn: 20, vr_nerio: 20 } } },
    { text: 'The eagle goes home today, or the Senate hears who has held the city’s eagle for eleven years.', next: 'tfThreat',
      moral: { id: 'vrLegion:threat', a: 1, tr: { courage: 2, cruelty: 1 }, npc: { vr_tessa: -30, vr_strenn: 10 } } },
    { text: 'I’ll think about it. (Take it from the box yourself, by the back door.)', next: 'tfSteal',
      moral: { id: 'vrLegion:steal', a: -1, tr: { deception: 2, loyalty: 2 }, npc: { vr_tessa: -10, vr_nerio: 10 } } },
  ] },
  tfPay: { speaker: 'narrator', text: 'She counts it twice, writes a receipt in a small, square hand, and sends a boy for the key.', next: 'tfPay_2' },
  tfPay_2: { speaker: 'narrator', text: 'The box in the master’s room has a bronze lock and a lining of green felt.', next: 'tfPay_3' },
  tfPay_3: { speaker: 'narrator', text: 'The eagle lies on the felt with its wings up.', options: [
    { text: 'Take the eagle back to the Legate.', effect: (g) => { g.addMarks(-500); g.give('vr_eagle', 1); g.setFlag(Q, 'pay'); g.setStage(Q, 'back'); } },
  ] },
  tfThreat: { text: 'You’d do that to us. To my father, who kept it safe when nobody else in this city would lend the legion a copper.', next: 'tfThreat_2' },
  tfThreat_2: { text: 'Very well. Take it. Tell the Legate the house of Ferrant has no further business with the legion.', next: 'tfThreat2' },
  tfThreat2: { speaker: 'narrator', text: 'She unlocks the box herself, lifts the eagle out with both hands, and puts it in yours without looking at it.', next: 'tfThreat2_2' },
  tfThreat2_2: { speaker: 'narrator', text: 'On the way out, the mosaic dog at the street door grins up at you.', options: [
    { text: 'Take the eagle back to the Legate.', effect: (g) => { g.give('vr_eagle', 1); g.setFlag(Q, 'threat'); g.setStage(Q, 'back'); } },
  ] },
  tfSteal: { text: 'Think quickly. The Corvo man comes for it in four days. Good day.', options: [
    { text: 'Leave.', effect: (g) => { g.setFlag(Q, 'steal'); g.setStage(Q, 'night'); } },
  ] },
  tfWait: { text: 'You again. If you’ve thought of something, it had better be money.' },
  tfAfter: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'pay') return 'The legion pays on the first of every month, in coppers, counted out on my table by a different soldier every time. It takes an hour. I’m oddly fond of it.';
    if (f === 'threat') return 'The house of Ferrant has no business with the legion. You may tell them I said so again.';
    return 'Someone came in through my garden while I slept and took a thing that wasn’t in our books anyway. I had the lock changed. I told the Corvo man it was sold. He believed me. Bankers believe the word sold.';
  } },
  tfHi: { text: 'Tessa Ferrant. Ambry lends, and we arrange it. If you want to borrow, say how much and against what.' },
};
const tessa: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'ferrant') return 'tf1';
    if (s === 'night') return 'tfWait';
    if (s === 'done' || s === 'back') return 'tfAfter';
    return 'tfHi';
  },
  nodes: tessaNodes,
};

const readables: RegionContent['readables'] = {
  vrStrong: { title: 'The box in the master’s room',
    body: 'In through the back door, the key from under the eaves. The house is asleep. The mosaic dog by the street door can’t see you from here. The box in the master’s room has a bronze lock that Nerio’s description fits exactly. Inside, on green felt, the eagle, with a Ferrant seal on a cord round its neck. You lift it out and close the lid and go out the way you came.',
    effect: (g) => { g.give('vr_eagle', 1); g.setStage(Q, 'back'); } },
  vrPayBook: { title: 'The legion’s pay book',
    body: 'Every year for eleven years, on the same day in spring, in four different hands: "To the house of Ferrant, for the keeping. Forty marks. Raised from the men." Under the first entry, in a fifth hand, someone has written: "Until we can bring it home. V. L."' },
};
const things: RegionContent['things'] = [
  { land: 'serra', id: 'vrStrong', x: STRONG.x, y: VERRUM_Y, z: STRONG.z, label: 'Open the box', radius: 2.2, read: 'vrStrong', look: 'none', when: (g) => at(g, Q) === 'night' && !g.has('vr_eagle') },
  { land: 'serra', id: 'vrPayBook', x: LEDGER.x, y: VERRUM_Y, z: LEDGER.z, label: 'Read the pay book', radius: 2.2, read: 'vrPayBook', look: 'none', when: (g) => !!at(g, Q) },
];

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Last Legion', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'nerio') return 'In nine days Verrum’s Senate reviews the city legion at the Muster, where its eagle goes out at the head of the line. It hasn’t gone out in eleven years. Aulo Strenn, the Legate, wants me to ask Nerio Dask in the shrine of the standards why its pole is empty, and to say the Legate said he could answer.';
      if (s === 'ferrant') return 'Eleven years ago, when the Senate stopped the legion’s pay, the Legate Varro Lusk pledged the eagle to the house of Ferrant for two thousand marks to pay the men. The men have paid the keeping fee ever since. Tessa Ferrant has it, in the bankers’ house with the dog on its floor, west of the Forum.';
      if (s === 'night') return 'Tessa Ferrant’s Ambry partners want the eagle sold before the Muster. I’ll take it from the box in her master’s room myself, in through the back door to the kitchen. Nerio Dask says the key hangs under the eaves.';
      if (s === 'back') {
        const f = flag(g);
        return f === 'pay' ? 'I paid Tessa Ferrant five hundred marks down on the legion’s note, and she gave me the eagle. I should take it to Aulo Strenn on the drill yard.'
          : f === 'threat' ? 'I told Tessa Ferrant the Senate would hear who held the city’s eagle, and she gave it up. I should take it to Aulo Strenn on the drill yard.'
            : 'I have the eagle, out of the Ferrants’ box by the back door. I should take it to Aulo Strenn on the drill yard.';
      }
      const f = flag(g);
      return f === 'pay' ? 'The eagle went out at the head of the line at the Muster. The legion pays the Ferrants back a month at a time, and votes on every payment.'
        : f === 'threat' ? 'The eagle went out at the head of the line at the Muster. The house of Ferrant will have nothing more to do with the legion.'
          : 'The eagle went out at the head of the line at the Muster. Tessa Ferrant told her Ambry partners it was sold.';
    },
    objectives: (_g, s) => (s === 'nerio' ? [{ text: 'Ask Nerio Dask in the shrine of the standards about the eagle', marker: 'vr_nerio' }]
      : s === 'ferrant' ? [{ text: 'Find Tessa Ferrant in the bankers’ house', marker: 'vr_tessa' }]
        : s === 'night' ? [{ text: 'Take the eagle from the box in the Ferrants’ master’s room', marker: 'vrStrong' }]
          : s === 'back' ? [{ text: 'Take the eagle to Aulo Strenn on the drill yard', marker: 'vr_strenn' }] : []),
    marks: (_g, s): Marks => (!s ? { vr_strenn: '!' } : s === 'nerio' ? { vr_nerio: '?' } : s === 'ferrant' ? { vr_tessa: '?' } : s === 'back' ? { vr_strenn: '?' } : {}),
    walk: { cast: ['vr_strenn', 'vr_nerio', 'vr_tessa'] },
  },
};

export const VERRUM_LEGION_CONTENT: RegionContent = {
  id: 'verrumLegion', npcs, items, quests, readables, things,
  dialogue: { vr_strenn: legate, vr_nerio: nerio, vr_tessa: tessa },
};
