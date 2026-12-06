import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { AX, AZ } from '../../world/ambry';
import { CJ_BASSA, CJ_CHART, CJ_END } from './corvoJob';

// PIAZZA NOVA, its people (OWED 4x: people, shops and quests for each district). The square and its buildings are in
// world/sites.ts (buildAmbryPiazza).
//
// Master Joos Ruys keeps the Corvo clock on the counting house tower. Fenna Vos rings the Bassa bell in the family
// tower across the square. Lapo Sarti is chief clerk at the counting house counter. Piet Hoek, a carter, waits on the
// petitioners' bench outside the Corvo palace, and old Battista keeps its door. Gil Doorn reads the Council's notices
// from the loggia. Orsola Zane keeps the Murra glass shop, and Marit Bos sells spice from one of the shops under the
// Bassa palace. Nico fishes coins out of the Lisse fountain when the watch isn't looking.
//
// pnClock (Master Ruys): every hour the Bassa bell rings two minutes after the Corvo clock strikes, and half the city
// keeps Bassa time to spite the bank.
//   'ask'     ask Fenna Vos why her bell is late. It isn't: she sets her glass by the noon mark in Saint Ilse every day.
//             The Corvo clock is fast. Ask anybody who has paid a note at the Corvo counter.
//   'debtor'  Piet Hoek came to pay his note at ten by the Bassa bell and was told he was late: a day's interest.
//   'clerk'   Lapo Sarti set the clock fast, on the partners' word, without telling Ruys. Notes fall due at the stroke
//             of the Corvo clock. He offers a purse to keep it quiet. Take it or don't.
//   'back'    back to Ruys: tell him the truth, or tell him the Bassa bell is wrong.

const Q = 'pnClock';
const PURSE = 'pnClock:purse';
const P = (dx: number, dz: number): [number, number] => [AX + dx, AZ + dz];

const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });
const glass = (id: string, name: string, value: number, model: string, a: string, b: string, desc: string): ItemDef =>
  ({ id, name, kind: 'collectible', rarity: 'uncommon', stack: true, value, icon: { shape: 'lantern', a, b }, desc, furn: { model }, stats: 'Furniture: set it down in a house of your own' } as ItemDef);

const items: ItemDef[] = [
  food('pn_saffron', 'Saffron bun', 6, 22, 'bread', '#e8b030', 'A soft yellow bun with currants in it. The saffron costs more than the flour, the butter and the baker together.'),
  food('pn_hillcake', 'Hill cake', 14, 40, 'bread', '#6a3a1e', 'Honey, pepper, almonds and candied peel pressed flat and baked hard. It keeps for a year and tastes of all of it.', '#e8dcc0'),
  food('pn_peel', 'Candied peel', 5, 14, 'gel', '#e8902a', 'Orange and lemon peel boiled in sugar till it shines. Marit Bos keeps it in a jar with a lid, because of the wasps.'),
  glass('pn_lamp', 'Murra glass lamp', 120, 'lamp', '#a8d8e8', '#ffc060', 'Blown on Murra Key: a hanging lamp in green glass so thin you can see the flame move through it.'),
  glass('pn_goblet', 'Murra goblet', 70, 'cup', '#c8e8f0', '#d8b040', 'A tall goblet with a twisted stem and a thread of gold in the bowl. You could drink from it. Nobody does.'),
  glass('pn_candles', 'Murra candlesticks', 60, 'candles', '#e8e0d0', '#ffd080', 'Three candlesticks in clear glass. Lit, the flames look as if they stand on nothing.'),
  glass('pn_spyglass', 'Murra spyglass', 160, 'spyglass', '#8a6a3a', '#c8e8f0', 'Brass tubes and two Murra lenses. Orsola Zane says you can read the cathedral clock from the Far Bank with it. The cathedral has no clock.'),
];

// ---- Where they stand
const RUYS = P(77.5, -202.5);       // outside the counting house door, under his clock
const FENNA = P(-8.5, -192.5);      // at the foot of the Bassa tower, on the square
const PIET = P(88.5, -181.5);       // by the petitioners' bench along the Corvo palace front
const P_FLOOR = 45;            // the piazza floor; shop and hall floors match it (the roofs above would win otherwise)
const LAPO = P(77.5, -219.5);       // behind the counter in the banking hall
const GIL = P(42.5, -139.5);        // on the loggia, at the front, facing the square
const ORSOLA = P(-11.5, -133);      // behind the counter in the Murra glass shop
const MARIT = P(-13.5, -178.5);     // behind her counter under the Bassa palace
const BATTISTA = P(88.5, -170.5);   // beside the Corvo palace's great door
const NICO = P(42.5, -171.5);       // at the Lisse fountain's rim

const LOOK = {
  ruys: { skin: '#e0b494', hair: '#d8d0c8', hairStyle: 1, facial: 1, eyes: '#4a5a6a', tunic: '#3a3a42', trim: '#c8a050', shirt: '#e8e0d0', trousers: '#2a2a30', boots: '#1e1a16', hat: 'coif' as const, hatColor: '#2a2a30', build: 0.85, age: 0.75 },
  fenna: { frame: 'f' as const, skin: '#e8c0a0', hair: '#d8b070', hairStyle: 2, eyes: '#4a6a7a', tunic: '#8a3a2a', trim: '#d8b070', trousers: '#3a2e26', boots: '#2a1e14', lashes: true, build: 1.0, age: 0.3 },
  piet: { skin: '#b07850', hair: '#3a2a1e', hairStyle: 0, facial: 3, eyes: '#3a2a1e', tunic: '#6a5a3a', trim: '#3a2e22', trousers: '#3a3028', boots: '#2a1e14', hat: 'straw' as const, hatColor: '#c8a868', build: 1.3, age: 0.5 },
  lapo: { skin: '#d8a888', hair: '#1e1612', hairStyle: 1, eyes: '#2a2a2a', tunic: '#1e1e2a', trim: '#8a1a2a', shirt: '#e8e0d0', trousers: '#1e1e2a', boots: '#141210', hat: 'beret' as const, hatColor: '#1e1e2a', build: 0.95, age: 0.45 },
  gil: { skin: '#c8906a', hair: '#6a4a2a', hairStyle: 0, facial: 2, eyes: '#3a3020', tunic: '#2a4a7a', trim: '#e8c040', trousers: '#2a2a3a', boots: '#1e1a16', hat: 'tricorn' as const, hatColor: '#2a2a3a', build: 1.2, age: 0.55 },
  orsola: { frame: 'f' as const, skin: '#d8a888', hair: '#2a1a12', hairStyle: 4, eyes: '#2a4a3a', tunic: '#1e4a4a', trim: '#c8e0e0', shirt: '#e8e0d0', trousers: '#2a2a2e', boots: '#1e1a16', lashes: true, build: 0.95, age: 0.5 },
  marit: { frame: 'f' as const, skin: '#a87050', hair: '#1e1612', hairStyle: 5, eyes: '#2a1e14', tunic: '#c08a2a', trim: '#7a3a2a', trousers: '#3a2e26', boots: '#2a1e14', apron: true, hat: 'kerchief' as const, hatColor: '#7a3a2a', lashes: true, build: 1.1, age: 0.45 },
  battista: { skin: '#c8a07a', hair: '#c8c0b8', hairStyle: 0, facial: 0, eyes: '#3a3020', tunic: '#1e1e22', trim: '#8a1a2a', shirt: '#e8e0d0', trousers: '#1e1e22', boots: '#141210', build: 1.05, age: 0.85 },
  nico: { skin: '#c8906a', hair: '#3a2a1e', hairStyle: 2, eyes: '#3a2a1e', tunic: '#7a6a4a', trim: '#4a3a2a', trousers: '#4a3a2a', boots: '#2a1e14', build: 0.6, age: 0.05 },
};
const stand = (p: [number, number], face: [number, number], y?: number) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, ...(y !== undefined ? { y } : {}) }];

const npcs: NpcDef[] = [
  { land: 'serra', id: 'pn_ruys', name: 'Master Joos Ruys', title: 'Keeper of the Corvo clock', look: LOOK.ruys, schedule: stand(RUYS, [RUYS[0], RUYS[1] + 4]),
    barks: ['Listen. There. And there’s the Bassa bell, late again.', 'Forty years I’ve kept that clock.', 'The whole city sets its day by me.'] },
  { land: 'serra', id: 'pn_fenna', name: 'Fenna Vos', title: 'Bell-ringer to the Bassa', look: LOOK.fenna, schedule: stand(FENNA, [FENNA[0] + 4, FENNA[1]]),
    barks: ['Six hundred steps a day. I count them.', 'My bell’s right. Ask the sun.', 'Mind your ears on the hour.'] },
  { land: 'serra', id: 'pn_piet', name: 'Piet Hoek', title: 'Carter', look: LOOK.piet, schedule: stand(PIET, [PIET[0] - 4, PIET[1]]),
    barks: ['They’ll see me when they see me.', 'Three days on this bench.', 'Late, they said. Late.'] },
  { land: 'serra', id: 'pn_lapo', name: 'Lapo Sarti', title: 'Chief clerk of the Corvo bank', look: LOOK.lapo, schedule: stand(LAPO, [LAPO[0], LAPO[1] + 4], P_FLOOR),
    barks: ['Next at the grille.', 'Notes fall due at the stroke.', 'The bank does not haggle.'] },
  { land: 'serra', id: 'pn_gil', name: 'Gil Doorn', title: 'The city crier', look: LOOK.gil, schedule: stand(GIL, [GIL[0], GIL[1] - 4], 46),
    barks: ['Hear the Council!', 'Notices read on the hour!', 'No barrows on the square in market hours!'] },
  { land: 'serra', id: 'pn_orsola', name: 'Orsola Zane', title: 'The Murra glass shop', look: LOOK.orsola, schedule: stand(ORSOLA, [ORSOLA[0], ORSOLA[1] - 4], P_FLOOR),
    barks: ['Look all you like.', 'Hands behind your back, please.', 'Every piece from Murra Key.'] },
  { land: 'serra', id: 'pn_marit', name: 'Marit Bos', title: 'Spice seller', look: LOOK.marit, schedule: stand(MARIT, [MARIT[0] + 4, MARIT[1]], P_FLOOR),
    barks: ['Saffron buns, warm!', 'Pepper by the grain, saffron by the thread.', 'Hill cake keeps a year.'] },
  { land: 'serra', id: 'pn_battista', name: 'Battista', title: 'Porter of the Corvo palace', look: LOOK.battista, schedule: stand(BATTISTA, [BATTISTA[0] - 4, BATTISTA[1]]),
    barks: ['The family is not receiving.', 'Petitions to the counting house.', 'Wipe your feet or stay outside.'] },
  { land: 'serra', id: 'pn_nico', name: 'Nico', title: 'A boy at the fountain', look: LOOK.nico, schedule: stand(NICO, [NICO[0] + 4, NICO[1]]),
    barks: ['I wasn’t doing anything.', 'That one’s a silver. I saw it.', 'Is the watch coming?'] },
];

// ---- Two Minutes Fast
const ruysNodes: Record<string, DNode> = {
  ru1: { speaker: 'narrator', text: 'A thin old man stands under the counting house tower with his head tipped back and a watch in his palm. The clock strikes the hour overhead. He counts under his breath. Across the square, a bell starts.', next: 'ru2' },
  ru2: { text: 'There. Two minutes. Every hour, two minutes after my clock, that Bassa bell. Every hour of every day since the spring.', next: 'ru3' },
  ru3: { text: 'Joos Ruys. I keep the Corvo clock. The whole city sets its day by it, or it did. Now the fish market opens by my clock and the cloth market by theirs, and men fight in the street about what time it is.', next: 'ru4' },
  ru4: {
    text: 'The Bassa ringer is a girl called Fenna Vos. I can’t go and ask her. I’m the Corvo’s man. She’d laugh at me. Would you ask her why her bell is late?',
    options: [
      { text: 'I’ll ask her.', effect: (g) => g.setStage(Q, 'ask') },
      { text: 'Not today.' },
    ],
  },
  ruWait: { text: (g: GameApi) => (at(g, Q) === 'ask' ? 'The foot of the Bassa tower, across the square. She’s up and down it all day. Ask her what she sets that bell by.' : 'You’ve been to the bank? Whatever they tell you, my clock is the best in the Hill Country. I made half of it.') },
  ruBack1: {
    text: 'Well? What does the Bassa girl say?',
    options: [
      { text: 'Your clock is two minutes fast. Lapo Sarti set it so, on the partners’ word, so that notes fall due early.', next: 'ruTrue' },
      { text: 'Her bell is wrong. She sets it by guesswork.', next: 'ruLie' },
    ],
  },
  ruTrue: { speaker: 'narrator', text: 'He looks up at the clock for a long time. Then he takes a key on a cord from round his neck and goes in at the tower door. A while later the hands jump back. The next hour, the clock and the Bassa bell strike together.', next: 'ruTrue2' },
  ruTrue2: {
    text: 'Forty years, and I didn’t see it. They had the clerks put it on while I slept. If the partners turn me off for putting it right, they turn me off. It’ll be right till they do. Here. For your trouble.',
    options: [{ text: 'It was right to do.', effect: (g) => { g.setFlag(Q, 'true'); g.addMarks(100); g.setStage(Q, 'done'); } }],
  },
  ruLie: {
    text: 'I knew it. Guesswork. A girl with a sandglass against forty years of brass. Thank you. I’ll tell the partners, and they’ll have a word with the Bassa. Here, for your trouble.',
    options: [{ text: 'Glad to help.', effect: (g) => { g.setFlag(Q, 'lie'); g.addMarks(60); g.setStage(Q, 'done'); } }],
  },
  // The Corvo Job's first setup (data/content/corvoJob.ts, cjKey): the shape of the tower key, in wax
  ruKey1: { speaker: 'narrator', text: 'You ask Joos Ruys about the clock tower. His hand goes to the cord round his neck before he knows it has.', next: 'ruKey2' },
  ruKey2: { text: 'The tower stair? It goes down into the counting house. The clerks’ way, for the winding. Nobody uses it but me, and nobody has the key but me. Why would anybody want to know that?', options: [
    { text: 'You put the clock right because it was right. This is the same kind of thing.', cond: (g: GameApi) => g.flag(Q) === 'true', next: 'ruKeyLend' },
    { text: 'No reason. Good day.', effect: (g) => g.setStage('cjKey', 'nico') },
  ] },
  ruKeyLend: { text: 'I don’t want to know what kind of thing. I’ll tell you what I do know. At the hour I go in to wind. I hang the key on the nail inside the door, and I take a long time on the stair, because I’m old and stairs are slow. That’s all.', next: 'ruKeyLend2' },
  ruKeyLend2: { speaker: 'narrator', text: 'At the hour he goes in. The key is on the nail inside the door, just as he said. You press it into the wax, both sides, and hang it back. A long time later, his slow steps come down the stair.', options: [
    { text: 'Take the wax to Nanne.', effect: (g) => { g.setFlag('cj:keyHow', 'lent'); g.setStage('cjKey', 'back'); } },
  ] },
  ruKeyWait: { text: 'Good day to you. Mind the hour.' },
  ruAfter: { text: (g: GameApi) => (g.flag(Q) === 'true'
    ? 'It strikes with the Bassa bell now. The partners haven’t sent for me. Sarti hasn’t spoken to me since. I don’t miss it.'
    : 'There goes the Bassa bell. Two minutes late, every hour, and nobody will tell her.') },
};
const ruys: DialogueTree = {
  start: (g) => {
    const k = at(g, 'cjKey');
    if (k === 'ruys') return 'ruKey1';
    if (k === 'nico') return 'ruKeyWait';
    const s = at(g, Q); return !s ? 'ru1' : s === 'done' ? 'ruAfter' : s === 'back' ? 'ruBack1' : 'ruWait';
  },
  nodes: ruysNodes,
};

const CJ_CHART_Q = 'cjChart';
const fenna: DialogueTree = {
  start: (g) => {
    if (g.stage(CJ_CHART_Q) === 'bassa' && g.has(CJ_CHART)) return 'fvChart1';
    if (g.flag(CJ_END) === 'bassa') return 'fvChartAfter';
    const s = at(g, Q); return s === 'ask' ? 'fv1' : s === 'done' ? (g.flag(Q) === 'true' ? 'fvTrue' : 'fvLie') : 'fvHi';
  },
  nodes: {
    // The Corvo chart, sold to the Bassa (corvoJob.ts, cjChart 'bassa')
    fvChart1: { speaker: 'narrator', text: 'Fenna Vos looks at the roll under your arm, and then up at the Corvo palace across the square, and then she takes you by the elbow into the foot of the Bassa tower and shuts the door on the noise.', next: 'fvChart2' },
    fvChart2: { text: 'I ring their bell, and I carry their letters, and sometimes I carry other things. Show me. No, don’t unroll it all. I can see enough.', next: 'fvChart3' },
    fvChart3: { speaker: 'narrator', text: 'She looks at the red marks, and the lines going down, and the green. Then she goes up the tower stair without a word, and comes down a long while later with a purse that she has to carry in both hands.', next: 'fvChart4' },
    fvChart4: { text: 'Six hundred. They didn’t argue, which tells you what it’s worth to them. And they’d like it if you forgot where you sold it.', options: [
      { text: 'Sell it.', next: 'fvChart5', effect: (g) => { g.take(CJ_CHART, 1); g.addMarks(CJ_BASSA); g.setFlag(CJ_END, 'bassa'); g.setStage(CJ_CHART_Q, 'done'); },
        moral: { id: 'cjChart:bassa', a: -4, tr: { greed: 4 }, npc: { cj_nanne: -25, pn_fenna: 10 }, note: 'Sold the Corvo chart to the Bassa.', major: true } },
      { text: 'Not yet.' },
    ] },
    fvChart5: { text: 'Pleasure. Mind your ears on the hour.' },
    fvChartAfter: { text: 'The Bassa partners have been very cheerful this week. They had me ring the bell a minute early on Tuesday, just to watch the Corvo’s steward come out and shout.' },
    fvHi: { text: 'Fenna Vos. I ring the Bassa bell, and I sweep the tower, and I chase the pigeons out of it. Six hundred steps a day. Mind your ears on the hour.' },
    fv1: { text: 'Old Ruys sent you? Course he did. My bell isn’t late. His clock is fast.', next: 'fv2' },
    fv2: { text: 'Every day at noon I go up to Saint Ilse. There’s a brass line in the floor and a hole in the dome, and when the sun crosses the line, it’s noon. Not a clock’s noon. The sun’s. I set my glass by it and I ring by my glass.', next: 'fv3' },
    fv3: { text: 'His clock was right till the spring. Then it wasn’t. Ask somebody who pays notes at the Corvo counter what time it was when they got there. There’s a carter on their bench who’ll tell you.', options: [{ text: 'I’ll ask him.', effect: (g) => g.setStage(Q, 'debtor') }] },
    fvTrue: { text: 'Hear that? Clock and bell, same stroke. First time since the spring. I went over and shook the old man’s hand. He didn’t know what to do with himself.' },
    fvLie: { text: 'Somebody told the Corvo my bell’s wrong. Their steward came over and shouted at me. The sun’s still right, whatever they shout.' },
  },
};

const piet: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'debtor' ? 'ph1' : s === 'done' && g.flag(Q) === 'true' ? 'phTrue' : 'phHi'; },
  nodes: {
    phHi: { text: 'Piet Hoek. Carter. I’m waiting to see one of the family about my note. Three days I’ve sat on this bench. The man at the door says they’re not receiving. They’re never receiving.' },
    ph1: { text: 'What time was it? I’ll tell you what time it was. My note fell due at ten. I was in the hall with the money in my hand when the Bassa bell rang ten.', next: 'ph2' },
    ph2: { text: 'The clerk said I was late. The Corvo clock had already struck. A day’s interest on top, because I was late by two minutes. Two minutes by their clock.', next: 'ph3' },
    ph3: { text: 'I’m not the only one. There’s a dozen like me every day. The clerks call it the toll. The chief clerk, Sarti, he’ll tell you it’s all in the contract. He’s at the counter. Go and ask him how a clock gets fast.', options: [{ text: 'I will.', effect: (g) => g.setStage(Q, 'clerk') }] },
    phTrue: { text: 'Ten o’clock by both bells today. Paid on the stroke, and the clerk looked at me like I’d robbed him. I’m still waiting to see the family. But I paid on time.' },
  },
};

const lapo: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'clerk' ? 'ls1' : s === 'done' ? (g.flag(Q) === 'lie' ? 'lsLie' : g.flag(PURSE) ? 'lsBetrayed' : 'lsTrue') : s === 'back' ? 'lsWait' : 'lsHi'; },
  nodes: {
    lsHi: { text: 'Lapo Sarti, chief clerk. Deposits, notes, letters of credit, at the grille. The bank does not haggle and the bank does not wait. Next.' },
    ls1: { speaker: 'narrator', text: 'The chief clerk listens without looking up from his ledger. When you mention the clock he puts his pen down, and looks along the counter to see who else is listening.', next: 'ls2' },
    ls2: { text: 'The partners wanted the hours of business kept properly. I had the clock set to what they wanted. That is all. The contracts say notes fall due at the stroke of the Corvo clock. Which they do.', next: 'ls3' },
    ls3: { text: 'Ruys doesn’t need to know. He’s an old man, he loves that clock, and if he makes a fuss the partners will turn him off. You’d be doing him a kindness. Take this for your trouble, and let him blame the Bassa.', options: [
      { text: 'Take the purse.', effect: (g) => { g.setFlag(PURSE, 1); g.addMarks(80); g.setStage(Q, 'back'); } },
      { text: 'Keep your money.', next: 'ls4' },
    ] },
    ls4: { text: 'As you like. Tell him what you want. He won’t thank you for it.', options: [{ text: 'We’ll see.', effect: (g) => g.setStage(Q, 'back') }] },
    lsWait: { text: 'Is there something else? There’s a line behind you.' },
    lsTrue: { text: 'The clock is right again. The partners are not pleased. Neither am I. Next.' },
    lsBetrayed: { text: 'You took my money and told him anyway. I keep a ledger of everything, friend. I’ve written your name in it.' },
    lsLie: { text: 'A pleasure doing business. The Corvo remember their friends.' },
  },
};

// ---- The rest of the people
const gil: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Gil Doorn, crier to the Council. Every notice the Council makes, I read out from here, on the hour, till my voice goes. Do you want to hear today’s?',
      options: [
        { text: 'Read them.', next: 'read' },
        { text: 'Good day.' },
      ],
    },
    read: { text: (g: GameApi) => `Hear the Council! Bathers are warned that the water at the spring house is too hot to bear before noon. No barrows on the square in market hours. Students are reminded that the cathedral steps are not a tavern.${at(g, 'agPumpkin') && at(g, 'agPumpkin') !== 'done' ? ' And lost, from the Sallow Gardens, a pumpkin of great size. Apply to the Widow Pargeter.' : ''}`, next: 'read2' },
    read2: { text: 'That’s the lot. The spring house notice has gone up every week since the spring. They keep saying the water will cool. It doesn’t.' },
  },
};
const orsola: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Orsola Zane. This is the Murra guild’s shop, the only one off the island. Everything here was blown on Murra Key. Look all you like, but keep your hands behind your back.',
      options: [
        { text: 'Show me the glass.', effect: (g) => g.openShop('pn_orsola') },
        { text: 'Why only one shop?', next: 'why' },
        { text: 'Good day.' },
      ],
    },
    why: { text: 'Because the guild keeps its secrets on the island. A glassblower who leaves Murra without leave is fined, and then fetched back. I sell it. I don’t make it. I’m allowed to live on the mainland because I can’t.', next: 'hi' },
  },
};
const marit: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Marit Bos. Pepper, saffron, cinnamon, cloves, all of it come up the river from Ambry Mouth and none of it cheap. If you don’t want to buy a thread of saffron, buy a bun with it in.',
      options: [
        { text: 'Let me see.', effect: (g) => g.openShop('pn_marit') },
        { text: 'Do the Bassa own your shop?', next: 'bassa' },
        { text: 'Good day.' },
      ],
    },
    bassa: { text: 'They own the whole front. The cobbler, me, the cutler, the bookbinder. Rent goes up the back stairs every quarter day. They’re fair landlords, I’ll say that. Fairer than the Corvo. Ask anybody on that bench.', next: 'hi' },
  },
};
const battista: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'The family is not receiving. The family is at the Hill house till the vintage. Petitions go to the counting house, at the corner, where it says so on the sign.',
      options: [
        { text: 'Have you kept this door long?', next: 'long' },
        { text: 'Good day.' },
      ],
    },
    long: { text: 'Fifty-one years. I opened it for the old man in the fountain, when he was young. They’ve doubled the watch on the counting house since the spring. They don’t say why. I don’t ask.' },
  },
};
const nico: DialogueTree = {
  start: (g) => (at(g, 'cjKey') === 'nico' ? 'nk1' : 'hi'),
  nodes: {
    // The Corvo Job (data/content/corvoJob.ts, cjKey): a reason for Joos Ruys to run
    nk1: { text: 'You want old Ruys looking the other way? Everybody knows the key’s round his neck. He takes his coat off to come in after me, though. Every time. He shouts, but he comes.', next: 'nk2' },
    nk2: { text: 'The silver one by the column. Get it out for me, you’re tall enough, and I’ll fall in. Properly. With screaming.', options: [
      { text: 'Fish out the silver coin for him.', next: 'nk3' },
    ] },
    nk3: { speaker: 'narrator', text: 'You lean over the rim and fish out the coin. Nico pockets it, climbs onto the rim, and goes in backwards with a shriek they hear on the Far Bank. Ruys is across the square before he stops screaming, coat thrown on the fountain steps. The key is in its pocket. You press it into the wax, both sides, and put it back.', options: [
      { text: 'Take the wax to Nanne.', effect: (g) => { g.setFlag('cj:keyHow', 'took'); g.setStage('cjKey', 'back'); } },
    ] },
    hi: {
      text: 'I wasn’t taking them. I was counting them. The sign says the coins belong to the city, and I’m the city, aren’t I? Some of me is. Don’t tell the watch.',
      options: [
        { text: 'I won’t.', next: 'ok' },
        { text: 'Good day.' },
      ],
    },
    ok: { text: 'There’s a silver one by the column. It’s been there a week. Nobody can reach it. One day I’ll be tall enough.' },
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Two Minutes Fast', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'ask') return 'Master Joos Ruys keeps the Corvo clock on Piazza Nova. Every hour the Bassa bell across the square rings two minutes after his clock strikes. He wants me to ask the Bassa ringer, Fenna Vos, why her bell is late.';
      if (s === 'debtor') return 'Fenna Vos sets her bell by the sun at noon in Saint Ilse. She says the Corvo clock has been fast since the spring, and that the carter on the Corvo palace bench can tell me why it matters.';
      if (s === 'clerk') return 'Piet Hoek paid his note at ten by the Bassa bell and was charged a day’s interest for being late by the Corvo clock. He says it happens to a dozen people a day. I should ask the chief clerk, Lapo Sarti, at the counting house counter.';
      if (s === 'back') return g.flag(PURSE)
        ? 'Lapo Sarti had the Corvo clock set fast on the partners’ word, so that notes fall due early. He paid me to let Master Ruys blame the Bassa. I should go back to Ruys.'
        : 'Lapo Sarti had the Corvo clock set fast on the partners’ word, so that notes fall due early. He wants Master Ruys to go on blaming the Bassa. I should go back to Ruys.';
      return g.flag(Q) === 'true' ? 'Master Ruys put the Corvo clock right. It strikes with the Bassa bell now.' : 'I told Master Ruys the Bassa bell is wrong. The Corvo clock still runs two minutes fast.';
    },
    objectives: (_g, s) => (s === 'ask' ? [{ text: 'Ask Fenna Vos at the foot of the Bassa tower', marker: 'pn_fenna' }]
      : s === 'debtor' ? [{ text: 'Talk to the carter on the Corvo palace bench', marker: 'pn_piet' }]
        : s === 'clerk' ? [{ text: 'Ask Lapo Sarti at the counting house counter', marker: 'pn_lapo' }]
          : s === 'back' ? [{ text: 'Go back to Master Ruys under the clock', marker: 'pn_ruys' }] : []),
    marks: (_g, s): Marks => (!s ? { pn_ruys: '!' } : s === 'ask' ? { pn_fenna: '?' } : s === 'debtor' ? { pn_piet: '?' } : s === 'clerk' ? { pn_lapo: '?' } : s === 'back' ? { pn_ruys: '?' } : {}),
    walk: { cast: ['pn_ruys', 'pn_fenna', 'pn_piet', 'pn_lapo'] },
  },
};

const shops: Record<string, ShopDef> = {
  pn_marit: { id: 'pn_marit', name: 'Marit Bos, spices', owner: 'pn_marit', stock: [
    { item: 'pn_peel', price: 7 }, { item: 'pn_saffron', price: 9 }, { item: 'pn_hillcake', price: 20 },
  ], buyRate: () => 0.4, footer: () => 'Pepper by the grain, saffron by the thread.' } as ShopDef,
  pn_orsola: { id: 'pn_orsola', name: 'The Murra glass shop', owner: 'pn_orsola', stock: [
    { item: 'pn_candles', price: 60 }, { item: 'pn_goblet', price: 70 }, { item: 'pn_lamp', price: 120 }, { item: 'pn_spyglass', price: 160 },
  ], buyRate: () => 0.4, footer: () => 'Look all you like. Break it and it’s yours.' } as ShopDef,
};

export const AMBRY_PIAZZA_CONTENT: RegionContent = {
  id: 'ambryPiazza', items, npcs, quests, shops,
  dialogue: { pn_ruys: ruys, pn_fenna: fenna, pn_piet: piet, pn_lapo: lapo, pn_gil: gil, pn_orsola: orsola, pn_marit: marit, pn_battista: battista, pn_nico: nico },
};
