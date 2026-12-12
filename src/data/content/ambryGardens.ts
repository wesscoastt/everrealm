import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { AX, AZ } from '../../world/ambry';

// AMBRY'S GARDENS, their people (OWED 4x: people, shops and quests for each district). The gardens themselves are in
// world/sites.ts (buildAmbryGardens, buildAmbrySallowGardens).
//
// The Sallow Gardens: Ruth Gedge keeps the stall at the foot of Pease Lane; Widow Pargeter grows pumpkins for the
// Harvest show on plot thirty-five; Tobit Hesketh grows leeks on plot twelve and watches everybody; Agnes Wray grows
// more beans than she can eat on plot twenty-seven. The Bassa orchard: Nell Ruddock keeps the cider house. The
// Canons' press: Canon Ugo Ferrante, the cathedral Chapter's cellarer, who sells by the cask and not to students. The
// Corvo garden: Benedetto Sforni, the head gardener. The physic garden: Doctor Agata Lenti, its keeper.
//
// agPumpkin (Widow Pargeter): the biggest pumpkin on her plot, the one for the show, is gone.
//   'ask'    ask round the plots. Tobit Hesketh saw two students wheel a barrow down Pease Lane at dusk.
//   'ox'     the Ox, the students' tavern on Sallow Street: the pumpkin is on a table in the yard with a face cut in
//            it and a candle inside. Matteo Grice cut it. Make him put it right himself, or tell him the proctor hears.
//   'back'   back to Widow Pargeter.

// Rewritten 2026-12-12 (side quest bar): Tobit Hesketh has come second at the show behind her for nine years. He
// pointed the students at her plot. Matteo says so; at the end you tell the widow ('agPumpkinTobit' = 'told') or
// keep it ('kept').
const Q = 'agPumpkin';
const P = (dx: number, dz: number): [number, number] => [AX + dx, AZ + dz];

const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });
const drink = (id: string, name: string, value: number, a: string, desc: string, buff: { power?: number; hp?: number; regen?: number }): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'uncommon', stack: true, value, icon: { shape: 'gel', a, b: '#e8dcc0' }, heal: 20, buff: { slot: 'drink', ...buff, mins: 15 }, desc, stats: 'Restores 20 health, and warms you for a while.' });

const items: ItemDef[] = [
  food('amg_peas', 'A cone of peas', 3, 12, 'cooked', '#6aa04a', 'Fresh peas in a twist of paper, picked this morning. You will eat them walking, out of the pod, like everybody else.'),
  food('amg_carrots', 'Bunch of carrots', 3, 14, 'cooked', '#e8802a', 'Short fat carrots with the earth still on them and their tops tied with string.'),
  food('amg_currants', 'Punnet of currants', 5, 18, 'cooked', '#a8102a', 'Red and black currants in a little chip basket. Sharp enough to make your eyes water.'),
  food('amg_beans', 'Agnes Wray’s beans', 2, 16, 'cooked', '#4f7a32', 'A great many runner beans. Agnes Wray grows more than she can eat, and now so do you.'),
  food('amg_apple', 'Bassa apple', 2, 10, 'cooked', '#c8302a', 'A red apple from the Bassa orchard, off a tree older than anybody who picks it.'),
  food('amg_quince', 'Quince cheese', 9, 34, 'bread', '#d8a030', 'A slab of quince boiled down with sugar until it sets hard and red-gold. Cut it thin and eat it with cheese.'),
  drink('amg_cider', 'Bassa cider', 8, '#d8a030', 'Still, cloudy and sharp, pressed in the cider house in the orchard corner and drawn from the cask into whatever you brought.', { power: 0.04, hp: 0.04 }),
  drink('amg_perry', 'Bassa perry', 10, '#c8c860', 'Pear cider, pale and soft. Nell Ruddock says it creeps up on you. It does.', { regen: 0.3, hp: 0.04 }),
  drink('amg_red', 'Small cask of Hill red', 60, '#6a1a2a', 'Wine of the Hill from the Canons’ Vines, in a cask you can carry under one arm. The Chapter does not sell it by the cup.', { power: 0.06, hp: 0.06 }),
  drink('amg_white', 'Small cask of Chapter white', 55, '#d8c878', 'The white from the upper terraces, dry and a little green. The canons drink this one themselves.', { regen: 0.4, hp: 0.05 }),
];

// ---- Where they stand
const RUTH = P(-382, -27);          // behind the stall at the foot of Pease Lane
const PARG = P(-340.5, -79.5);      // plot thirty-five, among the pumpkins
const TOBIT = P(-386.5, -106.5);    // plot twelve, by his leeks
const AGNES = P(-366.5, -61.5);     // plot twenty-seven, among the bean canes
const NELL = P(-338.5, 31.5);       // inside the cider house
const UGO = P(-307.5, -29.5);       // inside the Canons' press
const BENE = P(-383.5, 186.5);      // on the cross walk, north of the Corvo fountain
const LENTI = P(-280.5, 177.5);     // at her lecturing table in the physic garden
const MATTEO = P(-210.5, -8.5);     // in the Ox's yard

const LOOK = {
  ruth: { frame: 'f' as const, skin: '#d8a888', hair: '#6a4a2a', hairStyle: 3, eyes: '#4a3a2a', tunic: '#4a6a3a', trim: '#c8b070', trousers: '#3a3430', boots: '#2a2018', apron: true, lashes: true, build: 1.05, age: 0.45 },
  parg: { frame: 'f' as const, skin: '#e0b494', hair: '#c8c0b8', hairStyle: 3, eyes: '#5a4a3a', tunic: '#2a2a30', trim: '#6a6a6a', trousers: '#2a2420', boots: '#1e1a16', hat: 'wide' as const, hatColor: '#3a3028', lashes: true, build: 0.9, age: 0.8 },
  tobit: { skin: '#c8906a', hair: '#8a8078', hairStyle: 0, facial: 3, eyes: '#3a3020', tunic: '#6a5a3a', trim: '#4a3a2a', trousers: '#3a3028', boots: '#2a1e14', hat: 'cap' as const, hatColor: '#4a4030', build: 1.0, age: 0.7 },
  agnes: { frame: 'f' as const, skin: '#c8906a', hair: '#2a1a12', hairStyle: 5, eyes: '#3a2a1e', tunic: '#a8643a', trim: '#e8dcc0', trousers: '#3a3430', boots: '#2a2018', apron: true, lashes: true, build: 1.15, age: 0.35 },
  nell: { frame: 'f' as const, skin: '#e8b898', hair: '#a8502a', hairStyle: 2, eyes: '#4a5a3a', tunic: '#7a3a2a', trim: '#e8c070', trousers: '#3a2e26', boots: '#2a1e14', apron: true, lashes: true, build: 1.1, age: 0.5 },
  ugo: { skin: '#c8a07a', hair: '#3a2a20', hairStyle: 0, eyes: '#3a2a1e', tunic: '#2a2a2e', trim: '#8a1a2a', shirt: '#e8e0d0', trousers: '#2a2a2e', boots: '#1e1a16', hat: 'beret' as const, hatColor: '#2a2a2e', build: 1.25, age: 0.6 },
  bene: { skin: '#b07850', hair: '#d8d0c8', hairStyle: 1, facial: 2, eyes: '#3a3020', tunic: '#3a5a3a', trim: '#c8a050', trousers: '#3a3028', boots: '#2a1e14', hat: 'wide' as const, hatColor: '#c8b078', build: 0.95, age: 0.75 },
  lenti: { frame: 'f' as const, skin: '#d8a888', hair: '#1e1612', hairStyle: 4, eyes: '#2a2a2a', tunic: '#2a2a3a', trim: '#8a7a5a', shirt: '#e8e0d0', trousers: '#2a2420', boots: '#1e1a16', lashes: true, build: 0.9, age: 0.55 },
  matteo: { skin: '#e0b494', hair: '#3a2a1e', hairStyle: 2, eyes: '#4a5a6a', tunic: '#5a2a3a', trim: '#c8a050', shirt: '#e8e0d0', trousers: '#2a2a30', boots: '#1e1a16', build: 0.9, age: 0.2 },
};
const stand = (p: [number, number], face: [number, number], y?: number) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, ...(y !== undefined ? { y } : {}) }];

const npcs: NpcDef[] = [
  { land: 'serra', id: 'ag_ruth', name: 'Ruth Gedge', title: 'The Sallow Gardens stall', look: LOOK.ruth, schedule: stand(RUTH, [RUTH[0], RUTH[1] + 4]),
    barks: ['Peas! Peas in the cone!', 'What the carts didn’t take, I sell.', 'Currants, sharp as you like.'] },
  { land: 'serra', id: 'ag_parg', name: 'Widow Pargeter', title: 'Plot thirty-five', look: LOOK.parg, schedule: stand(PARG, [PARG[0] + 4, PARG[1]]),
    barks: ['Don’t lean on the fence.', 'Every one of them has a name.', 'Harvest show. You’ll see.'] },
  { land: 'serra', id: 'ag_tobit', name: 'Tobit Hesketh', title: 'Plot twelve', look: LOOK.tobit, schedule: stand(TOBIT, [TOBIT[0] - 4, TOBIT[1]]),
    barks: ['Leeks.', 'I see who comes up this lane.', 'Mind my onions.'] },
  { land: 'serra', id: 'ag_agnes', name: 'Agnes Wray', title: 'Plot twenty-seven', look: LOOK.agnes, schedule: stand(AGNES, [AGNES[0] + 4, AGNES[1]]),
    barks: ['Want some beans?', 'They just keep coming.', 'Take a handful. Take two.'] },
  { land: 'serra', id: 'ag_nell', name: 'Nell Ruddock', title: 'The Bassa cider house', look: LOOK.nell, schedule: stand(NELL, [NELL[0], NELL[1] + 4]),
    barks: ['Cider’s drawn from the cask. Bring a jug.', 'The perry creeps up on you.', 'Windfalls are free if you ask.'] },
  { land: 'serra', id: 'ag_ugo', name: 'Canon Ugo Ferrante', title: 'Cellarer of the Chapter', look: LOOK.ugo, schedule: stand(UGO, [UGO[0], UGO[1] + 4]),
    barks: ['By the cask, friend. Only by the cask.', 'You are not a student, I hope.', 'The white is for the canons. Mostly.'] },
  { land: 'serra', id: 'ag_bene', name: 'Benedetto Sforni', title: 'Head gardener to the Corvo', look: LOOK.bene, schedule: stand(BENE, [BENE[0], BENE[1] + 6]),
    barks: ['Keep to the gravel, please.', 'The box wants clipping again.', 'Forty years on these hedges.'] },
  { land: 'serra', id: 'ag_lenti', name: 'Doctor Agata Lenti', title: 'Keeper of the Physic Garden', look: LOOK.lenti, schedule: stand(LENTI, [LENTI[0] + 2, LENTI[1] - 2]),
    barks: ['Do not pick anything.', 'Every bed is labelled. Read the labels.', 'That one is foxglove. Leave it alone.'] },
  { land: 'serra', id: 'ag_matteo', name: 'Matteo Grice', title: 'Student of the University', look: LOOK.matteo, schedule: stand(MATTEO, [MATTEO[0] - 3, MATTEO[1]]),
    barks: ['Another round?', 'Rhetoric. Third year. Nobody knows why.', 'The Ox is the only honest house on Sallow Street.'] },
];

// ---- The pumpkin
const pargNodes: Record<string, DNode> = {
  pg1: { speaker: 'narrator', text: 'A small old woman in black with a hat like a cartwheel is standing among her pumpkins, counting them with one finger. She gets to the end of the row and starts again.', next: 'pg2' },
  pg2: { text: 'Thirty. There were thirty-one. There were thirty-one last night, and the big one was the thirty-first, and now there are thirty.', next: 'pg3' },
  pg3: { text: 'Pargeter. Widow Pargeter. I have grown the biggest pumpkin at the Harvest show for nine years, and that was the tenth. You could have sat in it. Somebody has had it off the plot in the night.', next: 'pg4' },
  pg4: {
    text: 'I can’t go chasing round the city at my age, and the gardeners won’t tell me anything because they think I’m a mad old woman. Which I may be. Will you ask about? Somebody up this lane saw something. Somebody always does.',
    options: [
      { text: 'I’ll ask round the plots.', effect: (g) => g.setStage(Q, 'ask') },
      { text: 'Not today.' },
    ],
  },
  pgWait: { text: (g: GameApi) => (at(g, Q) === 'ox' ? 'Students? At the Ox? It would be. Go and look, then. And if it has a face cut in it, I don’t want to know.' : 'Ask Tobit Hesketh. Plot twelve, up by the well. He sees everybody who comes up this lane, because he has nothing to do but look.') },
  pgBack1: { speaker: 'narrator', text: (g: GameApi) => (g.flag(Q) === 'amends'
    ? 'Matteo Grice is standing on plot thirty-five with his hat in his hands and a spade in the other, digging over the fallow end of the plot while Widow Pargeter watches him from her stool.'
    : 'Widow Pargeter is on her stool among the pumpkins. She has counted them again. She looks up when you come through the gate.'), next: 'pgBack2' },
  pgBack2: { text: (g: GameApi) => (g.flag(Q) === 'amends'
    ? 'He brought it back. With a face in it. He paid me what it would have fetched at the show, which he can’t afford, and he is digging my plot over for the winter, which he can’t do. Look at him. Holding the spade like a pen.'
    : 'The proctor’s been. The boy is gated till the spring and fined for it, and the fine goes to the University, not to me, and my pumpkin is still on a table at the Ox with a candle in it.'), next: 'pgBack3' },
  pgBack3: {
    text: 'Two students. What would two students want with my pumpkin? How did they even know which one was the big one?',
    options: [
      { text: 'Tobit Hesketh showed them. He’s been second behind you nine years.', next: 'pgTold', effect: (g) => g.setFlag('agPumpkinTobit', 'told'), moral: { id: 'agPumpkin:told', tr: { honesty: 2 }, npc: { ag_parg: 10, ag_tobit: -15 } } },
      { text: 'It was the biggest on the lane. Anybody could see it.', next: 'pgKept', moral: { id: 'agPumpkin:kept', tr: { compassion: 1, deception: 1 }, npc: { ag_tobit: 5 } } },
    ],
  },
  pgTold: { text: 'Tobit. Plot twelve. I took him soup when his wife died. Nine years I’ve beaten him, and he never said a word. He just smiled and shook my hand.', next: 'pgEnd' },
  pgKept: { text: 'I suppose they could. Well. It’s a big pumpkin. Was.', next: 'pgEnd' },
  pgEnd: {
    text: (g: GameApi) => (g.flag(Q) === 'amends'
      ? 'Next year I’ll grow a bigger one, and the boy can help me carry it to the show. Here. For your trouble. Don’t tell the gardeners I paid you.'
      : 'Well. It’s done, and it was done properly, I suppose. Here. For your trouble. Next year I’m sleeping on the plot.'),
    options: [{ text: 'Good luck at the show.', effect: (g) => { g.setFlag('agPumpkinTobit', g.flag('agPumpkinTobit') || 'kept'); g.addMarks(g.flag(Q) === 'amends' ? 140 : 110); g.give('amg_quince', 2); g.setStage(Q, 'done'); } }],
  },
  pgAfter: { text: (g: GameApi) => (g.flag('agPumpkinTobit') === 'told'
    ? 'Tobit and I don’t speak. I’ve put a fence up. He’s put a taller one. The gardeners are taking bets.'
    : g.flag(Q) === 'amends' ? 'The boy comes up on Sundays now. He has learned to hold a spade. He still can’t grow anything.' : 'Thirty. I count them every morning and every night. Thirty.') },
};
const parg: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'pg1' : s === 'done' ? 'pgAfter' : s === 'back' ? 'pgBack1' : 'pgWait'; },
  nodes: pargNodes,
};

const tobit: DialogueTree = {
  start: (g) => (at(g, Q) === 'ask' ? 'tb1' : 'tbHi'),
  nodes: {
    tbHi: { text: (g: GameApi) => (g.flag('agPumpkinTobit') === 'told'
      ? 'You told her. Nine years she’s beaten me. I only wanted one show where she wasn’t there. Get off my leeks.'
      : g.flag('agPumpkinTobit') === 'kept'
        ? 'You didn’t tell her. I know you know. I’ve been sick about it all week. I’m growing her a marrow. Don’t ask.'
        : 'Hesketh. Plot twelve. Leeks, onions, and nothing of yours. If you want something, buy it at Ruth’s stall like everybody else.') },
    tb1: { text: 'The widow’s pumpkin? I know where it went. I was here at dusk, putting the frames down for the night, and two of them came up the lane with a barrow. Students. You can tell a student by the way he walks, as if the ground owes him money.', next: 'tb2' },
    tb2: { text: 'They went down to her plot and came back with the barrow low on its springs and something under a gown. Singing. Down Pease Lane and off along Sallow Street toward the Ox. Where else would they go?', next: 'tb3' },
    tb3: {
      text: 'I didn’t tell her. She’d have gone down there with a hoe. Go and see for yourself.',
      options: [{ text: 'The Ox, then.', effect: (g) => g.setStage(Q, 'ox') }],
    },
  },
};

const matteo: DialogueTree = {
  start: (g) => (at(g, Q) === 'ox' ? 'mt1' : at(g, Q) === 'back' || at(g, Q) === 'done' ? 'mtAfter' : 'mtHi'),
  nodes: {
    mtHi: { text: 'Matteo Grice, third-year rhetoric, at your service and at the service of anybody buying. The Ox is the only honest house on Sallow Street. The beer is terrible and they admit it.' },
    mt1: { speaker: 'narrator', text: 'On the yard table, among the empty jugs, sits a pumpkin the size of a sheep. A face has been cut in it, a fair one, with a long nose and a worried look, and a candle burns inside. The young man beside it is admiring it.', next: 'mt2' },
    mt2: { text: 'Isn’t he something? That’s the Rector. Look at the nose. Took me two hours with a penknife. We’re taking him up the college steps tonight and setting him outside the Rector’s door.', next: 'mt3' },
    mt3: { text: 'Where did we get him? A plot up Pease Lane. The old man by the well showed us which. Said the biggest one wouldn’t be missed.', next: 'mt3b' },
    mt3b: { text: 'Bought us a jug for the trouble, too. Funny old stick. Said he’d been second at some show for nine years running.', next: 'mt4' },
    mt4: {
      text: 'Oh. Oh, she counts them. Of course she counts them.',
      options: [
        { text: 'You’ll carry it back to her yourself, pay her what it would have won, and dig her plot over for the winter.', next: 'mtAmends' },
        { text: 'The proctor can deal with you.', next: 'mtProctor' },
      ],
    },
    mtAmends: { text: 'Dig? I’ve never dug anything. All right. All right. That’s fair, and I know it’s fair, which is the worst part. I’ll take him back in the morning. With the face. I can’t take the face out.', next: 'mtAmends2' },
    mtAmends2: { text: 'Tell her I’m sorry. No, I’ll tell her. That’s the point, isn’t it.', options: [{ text: 'It is.', effect: (g) => { g.setFlag(Q, 'amends'); g.setStage(Q, 'back'); } }] },
    mtProctor: { text: 'The proctor. Wonderful. I’ll be gated till spring and fined a term’s money. Go on, then. I did take it. I’m not going to argue with you about it.', next: 'mtProctor2' },
    mtProctor2: { speaker: 'narrator', text: 'You find the proctor at the college gate and tell him. He writes it down without looking up and says he will see to it. He does not ask what happens to the pumpkin.', options: [{ text: 'Back to Widow Pargeter.', effect: (g) => { g.setFlag(Q, 'proctor'); g.setStage(Q, 'back'); } }] },
    mtAfter: { text: (g: GameApi) => (g.flag(Q) === 'amends' ? 'I’ve blisters. Real ones. She makes me dig in straight lines. I think she likes me.' : 'Gated. Till spring. The Rector is still on the table, if you want to see him. Nobody will let me move him.') },
  },
};

// ---- The shops and the rest of the people
const ruth: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Ruth Gedge. The carts go down to market before the first bell with the best of everything, and what’s left comes to me. Peas, carrots, currants. Cheap, because it’s left.',
      options: [
        { text: 'Show me what you have.', effect: (g) => g.openShop('ag_ruth') },
        { text: 'Who works these plots?', next: 'who' },
        { text: 'Good day.' },
      ],
    },
    who: { text: 'Forty tenants, forty ways of doing it. The Bassa own the ground and let it by the plot, by the year. Some families have had the same plot since before the New Wall. Widow Pargeter does pumpkins. Tobit Hesketh does leeks and minds everybody’s business. Agnes Wray does beans. Mostly beans.', next: 'hi' },
  },
};
const agnes: DialogueTree = {
  start: (g) => (g.flag('ag:beans') ? 'after' : 'hi'),
  nodes: {
    hi: {
      text: 'You look like somebody who wants some beans. Everybody does, they just don’t know it. I planted one row too many in the spring and now I can’t stop them. Here. No, take them. Please.',
      options: [{ text: 'Thank you, I suppose.', effect: (g) => { g.give('amg_beans', 3); g.setFlag('ag:beans', 1); } }],
    },
    after: { text: 'How were the beans? Don’t answer. There are more. There are always more.' },
  },
};
const nell: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Nell Ruddock. I keep the cider house for the Bassa, and the orchard round it, and the hives, and the doves, and anybody who falls out of a tree. The cider’s still and the perry isn’t. Apples are a copper. Windfalls are free if you ask first.',
      options: [
        { text: 'I’ll buy.', effect: (g) => g.openShop('ag_nell') },
        { text: 'How old are these trees?', next: 'trees' },
        { text: 'Good day.' },
      ],
    },
    trees: { text: 'Older than the New Wall, some of them. The Bassa planted the first rows when this was still outside the city, so they’d have fruit if there was a siege. There never was one. They have very good cider instead.', next: 'hi' },
  },
};
const ugo: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Canon Ugo Ferrante, cellarer to the Chapter of Saint Ilse. This is the Chapter’s press, and those are the Chapter’s vines, and this is the Chapter’s wine. Before I sell you any, I must ask. Are you a student of the University?',
      options: [
        { text: 'No.', next: 'buy' },
        { text: 'Would it matter?', next: 'why' },
        { text: 'Good day.' },
      ],
    },
    why: { text: 'It would. In my first year as cellarer I sold a cask to a student. He and six friends drank it on the cathedral steps during Vespers and sang. The Dean has not forgotten. Neither have I.', next: 'hi' },
    buy: {
      text: 'Good. By the cask, then. Small ones. The Hill red from the lower terraces, the white from the top. I don’t sell by the cup, because a cup is how it starts.',
      options: [{ text: 'Show me the casks.', effect: (g) => g.openShop('ag_ugo') }, { text: 'Another time.' }],
    },
  },
};
const bene: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Benedetto Sforni. Head gardener. I have clipped these hedges for forty years, and my father before me, and his before him. The Corvo laid this out so the city would know what they were. It works. Everybody who walks through here comes out thinking of the Corvo.',
      options: [
        { text: 'What is the casino for?', next: 'casino' },
        { text: 'And the orangery?', next: 'orange' },
        { text: 'Good day.' },
      ],
    },
    casino: { text: 'Cards. Supper. Business that should not be done at the bank. The old Corvo, the one in the fountain, sat up there in the evenings with a glass and looked down the canal at what he owned. The family still use it. You will not be invited.', next: 'hi' },
    orange: { text: 'Lemons and oranges, in tubs, wheeled in for the winter and out for the summer. A tree in a tub is a tree that cannot leave. I think of that sometimes, when I am wheeling them.', next: 'hi' },
  },
};
const lenti: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Doctor Lenti. I keep this garden for the University, and I teach the students who come here what every plant in it will do to them. Most of the medicine in Ambry starts in these beds, and so does most of the poison. The difference is how much.',
      options: [
        { text: 'Why the railing?', next: 'rail' },
        { text: 'What do you grow in the glasshouse?', next: 'glass' },
        { text: 'Good day.' },
      ],
    },
    rail: { text: 'Because a student once ate a handful of something on a bet. He lived. I did not want to go through that again, so the poisons have a railing now, and a label, and me.', next: 'hi' },
    glass: { text: 'Things that would die in an Ambry winter. Bark from the Cane Coast for the fevers, a palm because the Rector wanted one, lemons for the scurvy. The stove is lit from autumn to spring. If it goes out for a night, I lose a year.', next: 'hi' },
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Thirty-First Pumpkin', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'ask') return 'Widow Pargeter grows the biggest pumpkin at Ambry’s Harvest show. This year’s has gone off her plot in the Sallow Gardens in the night. She wants me to ask round the plots whether anybody saw anything.';
      if (s === 'ox') return 'Tobit Hesketh saw two students wheel a barrow down Pease Lane at dusk, toward the Ox on Sallow Street.';
      if (s === 'back') return g.flag(Q) === 'amends'
        ? 'The pumpkin was on a table in the Ox’s yard with the Rector’s face cut in it. Matteo Grice took it, and he is going to carry it back to Widow Pargeter, pay her for it, and dig her plot over.'
        : 'The pumpkin was on a table in the Ox’s yard with the Rector’s face cut in it. I told the University’s proctor that Matteo Grice took it. I should tell Widow Pargeter.';
      const tob = g.flag('agPumpkinTobit') === 'told' ? ' I told her Tobit Hesketh pointed them at it. She has put up a fence.' : ' I didn’t tell her Tobit Hesketh pointed them at it.';
      return (g.flag(Q) === 'amends' ? 'Matteo Grice made it up to Widow Pargeter for her pumpkin. He digs her plot on Sundays now.' : 'Matteo Grice is gated till spring for taking Widow Pargeter’s pumpkin. The pumpkin is still at the Ox.') + tob;
    },
    objectives: (_g, s) => (s === 'ask' ? [{ text: 'Ask Tobit Hesketh on plot twelve what he saw', marker: 'ag_tobit' }]
      : s === 'ox' ? [{ text: 'Look for the pumpkin at the Ox on Sallow Street', marker: 'ag_matteo' }]
        : s === 'back' ? [{ text: 'Go back to Widow Pargeter on plot thirty-five', marker: 'ag_parg' }] : []),
    marks: (_g, s): Marks => (!s ? { ag_parg: '!' } : s === 'ask' ? { ag_tobit: '?' } : s === 'ox' ? { ag_matteo: '?' } : s === 'back' ? { ag_parg: '?' } : {}),
    walk: { cast: ['ag_parg', 'ag_tobit', 'ag_matteo'] },
  },
};

const shops: Record<string, ShopDef> = {
  ag_ruth: { id: 'ag_ruth', name: 'The Sallow Gardens stall', owner: 'ag_ruth', stock: [
    { item: 'amg_peas', price: 4 }, { item: 'amg_carrots', price: 4 }, { item: 'amg_currants', price: 7 },
  ], buyRate: () => 0.4, footer: () => 'What the carts didn’t take this morning.' } as ShopDef,
  ag_nell: { id: 'ag_nell', name: 'The Bassa cider house', owner: 'ag_nell', stock: [
    { item: 'amg_apple', price: 3 }, { item: 'amg_quince', price: 12 }, { item: 'amg_cider', price: 11 }, { item: 'amg_perry', price: 14 },
  ], buyRate: () => 0.4, footer: () => 'Drawn from the cask. Windfalls free if you ask first.' } as ShopDef,
  ag_ugo: { id: 'ag_ugo', name: 'The Canons’ press', owner: 'ag_ugo', stock: [
    { item: 'amg_white', price: 80 }, { item: 'amg_red', price: 90 },
  ], buyRate: () => 0.4, footer: () => 'By the cask. Not by the cup, and not to students.' } as ShopDef,
};

export const AMBRY_GARDENS_CONTENT: RegionContent = {
  id: 'ambryGardens', items, npcs, quests, shops,
  dialogue: { ag_parg: parg, ag_tobit: tobit, ag_matteo: matteo, ag_ruth: ruth, ag_agnes: agnes, ag_nell: nell, ag_ugo: ugo, ag_bene: bene, ag_lenti: lenti },
};
