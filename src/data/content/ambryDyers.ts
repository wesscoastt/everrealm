import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { AX, AZ } from '../../world/ambry';

// THE DYERS, their people (OWED 4x: people, shops and quests for each district). Madder Lane, the four vat houses
// (woad, madder, weld and grain), the gutters, the drying poles and the dyers' houses are in world/sites.ts
// (buildAmbryDyers). The river runs blue Mondays and Thursdays, red Tuesdays and Fridays, yellow Wednesdays and
// Saturdays, and clean on Sundays.
//
// Brecht Aelst keeps the Woad House (blue), Wendela Garance the madder house (red) between the other two, Wout
// Verhulst the Weld House (yellow), Ilke Verlaan the grain house (scarlet). Femke Raes sells eel pie. Tibbe is Brecht's
// boy. Green is woad and then weld, so every bolt of green in Ambry crosses Wendela's wall twice.
//
// dyGreen (Wendela Garance), "The Green Thursday": last spring, on a blue day, the river ran green and every swan
// to the sea came out green. The Council fined the Woad House. Brecht and Wout haven't spoken since, and nobody in
// Ambry can make green.
//   'woad'   Brecht: it was her day, so it was her fine, and her name in the Council's book. It was Wout.
//   'weld'   Wout lost a day under a rush order for the Corvo. The fine for it is a year of his own days, and eleven
//            people work in his house. He'll pay Brecht back in private ('private'), or you make him go to the Council
//            and clear her name ('public'), and Brecht gives him her Thursdays.
//   'back'   tell Wendela.

const Q = 'dyGreen';
const P = (dx: number, dz: number): [number, number] => [AX + dx, AZ + dz];

const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });

const items: ItemDef[] = [
  food('dy_eelpie', 'Eel pie', 7, 24, 'bread', '#c8904a', 'Eel off the bank walk, stewed with parsley and baked in a pie. Femke Raes won’t tell you what colour the eels were when they came out of the river, and it’s best not to ask.', '#6a7a3a'),
  food('dy_eel', 'Smoked eel', 6, 20, 'cooked', '#6a4a2a', 'A length of eel smoked over oak in Femke’s back yard, gold-brown and oily. Eaten cold with bread.', '#c8a050'),
  food('dy_bun', 'Marigold bun', 3, 12, 'bread', '#e8b830', 'A soft bun with currants in it, coloured yellow with marigold petals, because saffron costs more than the baker. The only yellow on Madder Lane that doesn’t come off on your hands.', '#5a2a1e'),
  { id: 'dy_swan_dye', name: 'Swan green dye', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'gel', a: '#3a7a4a' },
    desc: 'The green of the river on the Thursday it ran green, and of every swan between Madder Lane and the sea. Woad first, then weld, and both houses’ hands on it.', dye: { color: '#3a7a4a', name: 'Swan green' },
    stats: 'Use it to add this colour to your wardrobe for good: every cloth, trim, cloak and hat swatch in Change look.' },
];

// ---- Where they stand
const BRECHT = P(-236.5, 314.5);   // inside the Woad House door
const WENDELA = P(-193.5, 318.5);  // inside the madder house door
const WOUT = P(-147.5, 321.5);     // inside the Weld House door
const ILKE = P(-99.5, 324.5);      // inside the grain house door
const FEMKE = P(-172.5, 313.5);    // in Madder Lane, with her basket
const TIBBE = P(-232.5, 309.5);    // in the lane outside the Woad House

const LOOK = {
  wendela: { frame: 'f' as const, skin: '#e0b494', hair: '#3a2a1e', hairStyle: 4, eyes: '#3a2a1e', tunic: '#7a2028', trim: '#2a1e1e', trousers: '#3a2a26', boots: '#2a1e14', apron: true, gloves: '#a8302a', hat: 'kerchief' as const, hatColor: '#a8302a', lashes: true, build: 1.0, age: 0.5 },
  brecht: { frame: 'f' as const, skin: '#d8a07a', hair: '#5a4a3a', hairStyle: 5, eyes: '#2a3a5a', tunic: '#2a3a6a', trim: '#1c2a5a', trousers: '#2a2a2e', boots: '#1e1a16', apron: true, gloves: '#2e4f9a', lashes: true, build: 1.15, age: 0.6 },
  wout: { skin: '#e0b494', hair: '#c8a060', hairStyle: 1, facial: 2, eyes: '#4a5a3a', tunic: '#c89a20', trim: '#7a5a1e', trousers: '#4a3a2a', boots: '#2a1e14', apron: true, gloves: '#d0b028', build: 1.4, age: 0.55 },
  ilke: { frame: 'f' as const, skin: '#efe6e2', hair: '#1e1612', hairStyle: 11, eyes: '#3a2a3a', tunic: '#4a2a4a', trim: '#a8302a', shirt: '#e8e0d0', trousers: '#2a2a2e', boots: '#1e1a16', lashes: true, lips: '#a8302a', build: 0.85, age: 0.55 },
  femke: { frame: 'f' as const, skin: '#c8906a', hair: '#8a4a22', hairStyle: 4, eyes: '#3a4a3a', tunic: '#5a6a4a', trim: '#e8dcc4', trousers: '#3a3028', boots: '#2a1e14', apron: true, hat: 'kerchief' as const, hatColor: '#e8b830', lashes: true, build: 1.1, age: 0.4 },
  tibbe: { skin: '#d8a07a', hair: '#5a4a3a', hairStyle: 2, eyes: '#2a3a5a', tunic: '#5a78b8', trim: '#2a3a6a', trousers: '#4a3a2a', boots: '#2a1e14', gloves: '#2e4f9a', build: 0.5, age: 0.05 },
};
const stand = (p: [number, number], face: [number, number], y?: number) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, ...(y !== undefined ? { y } : {}) }];

const npcs: NpcDef[] = [
  { land: 'serra', id: 'dy_wendela', name: 'Wendela Garance', title: 'Madder dyer', look: LOOK.wendela, schedule: stand(WENDELA, [WENDELA[0], WENDELA[1] - 4], 28),
    barks: ['Mind the puddles. They don’t come out.', 'Reds for the Corvo, reds for the Church.', 'I’m a dyer, not a ferry.'] },
  { land: 'serra', id: 'dy_brecht', name: 'Brecht Aelst', title: 'The Woad House', look: LOOK.brecht, schedule: stand(BRECHT, [BRECHT[0], BRECHT[1] - 4], 29),
    barks: ['Breathe through your mouth.', 'Watch it turn. There. Blue.', 'It smells. Everyone knows it smells.'] },
  { land: 'serra', id: 'dy_wout', name: 'Wout Verhulst', title: 'The Weld House', look: LOOK.wout, schedule: stand(WOUT, [WOUT[0], WOUT[1] - 4], 25),
    barks: ['Yellows. Greens, when we’re spoken to.', 'Stir it, don’t slap it.', 'What day is it? No, really.'] },
  { land: 'serra', id: 'dy_ilke', name: 'Ilke Verlaan', title: 'Dyer in grain', look: LOOK.ilke, schedule: stand(ILKE, [ILKE[0], ILKE[1] - 4], 25),
    barks: ['Scarlet takes forty days.', 'For those who can pay, and wait.', 'Don’t touch. That vat is worth your house.'] },
  { land: 'serra', id: 'dy_femke', name: 'Femke Raes', title: 'Eel pies', look: LOOK.femke, schedule: stand(FEMKE, [FEMKE[0], FEMKE[1] + 4]),
    barks: ['Eel pie! Hot eel pie!', 'Marigold buns, the yellow that stays put!', 'Smoked eel, fresh this morning!'] },
  { land: 'serra', id: 'dy_tibbe', name: 'Tibbe', title: 'Brecht’s boy', look: LOOK.tibbe, schedule: stand(TIBBE, [TIBBE[0], TIBBE[1] + 4]),
    barks: ['Don’t quack.', 'My hands are blue for good. Mum says.', 'Blue Mondays and Thursdays.'] },
];

// ---- The Green Thursday
const wendelaNodes: Record<string, DNode> = {
  wg1: { speaker: 'narrator', text: 'The madder house is all red: red vats, red steam, red puddles on the flags, and a tall woman stirring a vat with a pole as long as she is. She is red to the shoulder.', next: 'wg2' },
  wg2: { text: 'Wendela Garance. Garance and Daughters. Reds. Mind the puddles, they don’t come out.', next: 'wg3' },
  wg3: { text: 'Can I ask you something? On that side of my wall is the Woad House, blue. On this side, the Weld House, yellow. Green is both. You dip the cloth in woad, then in weld. Every bolt of green in Ambry crosses my wall twice.', next: 'wg4' },
  wg4: { text: 'Or it did. Brecht Aelst and Wout Verhulst haven’t spoken since the spring. Not a word. I carry their messages over my wall. “Tell him.” “Tell her.” I’m a dyer, not a ferry. And now the Council wants green for the Frostfair banners, and nobody in Ambry can make it.', next: 'wg5' },
  wg5: { text: 'It was the swans. Ask Brecht. She’ll tell you about the swans whether you ask or not.', options: [
    { text: 'I’ll ask her.', effect: (g) => g.setStage(Q, 'woad') },
    { text: 'Not today.' },
  ] },
  wgWait: { text: (g: GameApi) => (at(g, Q) === 'woad'
    ? 'The Woad House, west of me. You’ll smell it before you find it. Everybody does.'
    : 'The Weld House, east of me. Yellow everything. Wout’s the big one with his arms folded.') },
  wgBack1: { text: (g: GameApi) => (g.flag(Q) === 'public'
    ? 'The crier read it in the Piazza at noon. Wout Verhulst, fined for fouling the river on a blue day, his yellow days taken for a year. Then Brecht walked out of the Woad House and straight into his.'
    : 'They spoke. Last night, over my wall, at midnight, very quiet. He handed her something heavy. Neither of them has said a word to me about it, which is how I know it was bad.'), next: 'wgBack2' },
  wgBack2: { text: (g: GameApi) => (g.flag(Q) === 'public'
    ? 'She’s given him her Thursdays. Blue on a Monday, yellow on a Thursday, for the year, so his people keep working. The two of them stood in the lane and cried. I had to go and sit down. Here. From the three of us. They both insisted.'
    : 'There’ll be green for the Frostfair. The first bolt came over my wall this morning, and I nearly cried into my madder. Here. From the three of us, though only I know it.'),
    options: [{ text: 'Thank you, Wendela.', effect: (g) => { g.addMarks(g.flag(Q) === 'public' ? 120 : 80); g.give('dy_swan_dye', 1); g.setStage(Q, 'done'); } }] },
  wgAfter: { text: (g: GameApi) => (g.flag(Q) === 'public'
    ? 'Brecht and Wout eat at mine on Sundays now, when the river runs clean. I’ve started to miss the quiet.'
    : 'Green on the poles all down the lane. Brecht and Wout nod to each other now. They don’t talk. A nod is a lot.') },
  wgHi: { text: 'Wendela Garance. Reds. Mind the puddles.' },
  // The Corvo Job (data/content/corvoJob.ts, cjBoat): a blue day moved in the Dyers' river book
  wb1: { speaker: 'narrator', text: 'Wendela takes a long book down from the shelf over her vats, its pages ruled into days and coloured in with each house’s own dye: blue, red, yellow, blue, red, yellow, and a white Sunday.', next: 'wb2' },
  wb2: { text: (g: GameApi) => (at(g, Q) === 'done'
    ? 'You want a blue day where a red one is. Mine. You sorted out the swans when nobody else would. Name the night, and I’ll swap it with Brecht’s next Thursday, and I won’t ask why.'
    : 'You want a blue day where a red one is. Mine. Any dyer can ask to swap a day, and the Company charges forty marks for the change, for the book. I don’t ask why. The book doesn’t either.'), options: [
    { text: 'Name the night.', cond: (g: GameApi) => at(g, Q) === 'done', next: 'wb3' },
    { text: 'Pay the forty marks.', cond: (g: GameApi) => at(g, Q) !== 'done' && g.marks >= 40, effect: (g) => g.addMarks(-40), next: 'wb3' },
    { text: 'Not yet.' },
  ] },
  wb3: { speaker: 'narrator', text: 'Wendela wets a brush in Brecht’s blue and paints one more blue day into the book, over a red one, with the date you give her. “The river runs blue that night,” she says. “Whatever’s on it.”', options: [
    { text: 'Tell Nanne the boat is ready.', effect: (g) => g.setStage('cjBoat', 'back') },
  ] },
};
const wendela: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (at(g, 'cjBoat') === 'wendela' && (!s || s === 'done')) return 'wb1';
    return !s ? 'wg1' : s === 'done' ? 'wgAfter' : s === 'back' ? 'wgBack1' : 'wgWait';
  },
  nodes: wendelaNodes,
};

/** What Brecht asks for the Woad House barge (the Corvo Job, cjBoat), after "The Green Thursday". */
const bargePrice = (g: GameApi) => (g.flag(Q) === 'public' ? 0 : g.flag(Q) === 'private' ? 40 : 100);
const brechtNodes: Record<string, DNode> = {
  // The Corvo Job (data/content/corvoJob.ts, cjBoat): the Woad House barge
  bb1: { text: (g: GameApi) => {
    const f = g.flag(Q);
    if (f === 'public') return 'The barge? For a night you won’t tell me about? You got my name crossed out of the Council’s book. You can have the barge, and the pole, and Tibbe to bail.';
    if (f === 'private') return 'The barge. Wout paid me, and you got him to do it, and my name’s still in their book. I’ll not ask what it’s for. Forty marks, for the woad that won’t go down to the fields that night.';
    return 'Lend the Woad House barge to somebody I’ve never met, for a night I’m not to ask about? A hundred marks. If anything comes back in it but woad, I never saw you.';
  }, options: [
    { text: 'Thank you, Brecht.', cond: (g: GameApi) => bargePrice(g) === 0, next: 'bbB' },
    { text: 'Pay her.', cond: (g: GameApi) => bargePrice(g) > 0 && g.marks >= bargePrice(g), effect: (g) => g.addMarks(-bargePrice(g)), next: 'bbB' },
    { text: 'I’ll come back with the money.', cond: (g: GameApi) => bargePrice(g) > g.marks },
  ] },
  bbB: { text: 'Sign the night into the hire book, on the shelf by the door. Any name you like. The Company fines me if a night goes out unwritten.', effect: (g) => g.setStage('cjBoat', 'book') },
  bbBW: { text: 'The hire book. On the shelf by the door. Any name you like.' },
  bbT: { text: 'Signed? You’ve a face on you like you’ve read something.', options: [
    { text: 'Tibbe poled a crate for the Corvo last spring. His name’s in your book.', next: 'bbT1',
      moral: { id: 'cjBoat:told', tr: { honesty: 2, compassion: 1 }, npc: { dy_brecht: 10 } } },
    { text: 'Only the smell. I’m getting used to it.', next: 'bbK',
      moral: { id: 'cjBoat:kept', tr: { deception: 1 }, npc: { dy_brecht: -5 }, note: 'Kept the page from the Woad House hire book that names Brecht Aelst’s son, and let him pole the Corvo getaway.' } },
  ] },
  bbT1: { speaker: 'narrator', text: 'You give her the page. She reads it, then reads it again with her blue thumb under the name.', next: 'bbT2' },
  bbT2: { text: 'Five marks. He told me he found five marks in the gutter on Madder Lane. He bought me a comb with it.', next: 'bbT3' },
  bbT3: { text: 'If the Corvo lose something by water, they’ll open their own book and find whose barge, and whose boy. Tibbe goes to his aunt’s upriver tomorrow, for the month.', next: 'bbT4' },
  bbT4: { speaker: 'narrator', text: 'She folds the page twice and drops it in the nearest vat. It goes under without a sound.', next: 'bbT5' },
  bbT5: { text: 'You’ll pole it yourselves. It’s harder than it looks.', effect: (g) => { g.take('cj_hirepage', 1); g.setFlag('cjTibbe', 'told'); }, next: 'bb2' },
  bbK: { text: 'Nobody gets used to it. Tibbe will pole for you on the night. He knows the river better than I do these days. I don’t know where he learned it.', effect: (g) => g.setFlag('cjTibbe', 'kept'), next: 'bb2' },
  bb2: { text: 'There’s a catch, and it isn’t mine. The barge hides on a blue day and nowhere else. On a red day you’re four people in a boat on a pink river. The Dyers’ Company book says whose day is whose, and Wendela keeps the book.', options: [
    { text: 'I’ll talk to Wendela.', effect: (g) => g.setStage('cjBoat', 'wendela') },
  ] },
  ba1: { speaker: 'narrator', text: 'The Woad House smells exactly as bad as its sign says. A small, square woman with blue hands and a blue streak down one cheek lifts a length of cloth from a vat. It comes out yellow-green and turns blue in the air while you watch.', next: 'ba2' },
  ba2: { text: 'Brecht Aelst. Don’t breathe through your nose. You’ll get used to it in a year or two. Wendela sent you? It’s about the swans.', next: 'ba3' },
  ba3: { text: 'Last spring. A Thursday, blue’s day, the day the river is mine. I emptied my vats at noon, same as every Thursday for thirty years. At one o’clock the river ran green. All the way to the sea. And every swan between here and the sea came out of it green.', next: 'ba4' },
  ba4: { text: 'The Council fined me fifty marks. Blue and yellow make green, and it was my day, so it was my fault. Never mind that I don’t keep a pot of yellow in the house. And the Weld House swore it was shut all day.', next: 'ba5' },
  ba5: { text: 'My name’s in the Council’s book as the woman who turned the swans green. The children quack at my boy in the street. It was Wout, I know it was. If he’d only say so, I’d dye green with him tomorrow. He won’t tell me. He might tell you.', options: [
    { text: 'I’ll ask him.', effect: (g) => g.setStage(Q, 'weld') },
  ] },
  baWait: { text: 'The Weld House. Past Wendela’s. Ask him what he was doing that Thursday.' },
  baAfter: { text: (g: GameApi) => (g.flag(Q) === 'public'
    ? 'The crier read his name in the Piazza, and mine is crossed out of the book. Now he has no yellow days for a year and eleven people in that house, so I’ve given him my Thursdays. Don’t look at me like that. I said I’d dye green with him if he owned up. He owned up.'
    : 'He came to my side of the wall at midnight with fifty marks and said he was sorry. That was all. My name’s still in the Council’s book. But I have my money and my green, and yesterday I had neither.') },
  baHi: { text: 'Brecht Aelst. Blues, from sky to nearly black. Breathe through your mouth.' },
};
const brecht: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (at(g, 'cjBoat') === 'brecht' && s !== 'woad' && s !== 'weld' && s !== 'back') return 'bb1';
    if (at(g, 'cjBoat') === 'book') return 'bbBW';
    if (at(g, 'cjBoat') === 'tell') return 'bbT';
    return s === 'woad' ? 'ba1' : s === 'weld' ? 'baWait' : s === 'done' || s === 'back' ? 'baAfter' : 'baHi';
  },
  nodes: brechtNodes,
};

const woutNodes: Record<string, DNode> = {
  wv1: { speaker: 'narrator', text: 'The Weld House is as bright as a buttercup: yellow steam, yellow vats, and a big yellow-handed man in the middle of it all with his arms folded.', next: 'wv2' },
  wv2: { text: 'Wout Verhulst. You’ve come from Brecht, I can see it on you. The swans. The Weld House was shut that Thursday. I told the Council so.', next: 'wv3' },
  wv3: { speaker: 'narrator', text: 'You don’t say anything. Behind him, one of his dyers stops stirring to listen. He sends her out with a jerk of his head, and waits until the door shuts.', next: 'wv4' },
  wv4: { text: 'The Corvo wanted forty bolts of yellow for their liveries by the Friday, or they’d take the order to Callis. I’d been up three nights. I thought it was Wednesday. I emptied the vats at noon. At one the river ran green, and I knew.', next: 'wv5' },
  wv5: { text: 'The fine for fouling the river on another house’s day is your own days, taken for a year. No yellow for a year. Eleven people work in this house. So I let them fine Brecht fifty marks, and I haven’t been able to look at her since.', next: 'wv6' },
  wv6: { text: 'I’ll pay her the fifty. I’ll take it to her myself, tonight. But nobody else knows. Not the Council. That much I can do.', options: [
    { text: 'Pay her, and tell her. Only her.', next: 'wvPrivate' },
    { text: 'Her name is in the Council’s book. Go and clear it, or I will.', next: 'wvPublic' },
  ] },
  wvPrivate: { text: 'Tonight, over Wendela’s wall. She can hate me in private. Thank you.', options: [
    { text: 'Go back to Wendela.', effect: (g) => { g.setFlag(Q, 'private'); g.setStage(Q, 'back'); } },
  ] },
  wvPublic: { speaker: 'narrator', text: 'He looks at you for a long moment. Then he unties his apron, folds it and lays it over a vat. “Eleven people. I’ll tell them myself first, then the Council. Tell Wendela. She’ll want to be the one who tells the lane.”', options: [
    { text: 'Go back to Wendela.', effect: (g) => { g.setFlag(Q, 'public'); g.setStage(Q, 'back'); } },
  ] },
  wvAfter: { text: (g: GameApi) => (g.flag(Q) === 'public'
    ? 'No yellow days for a year, by order of the Council. Thursdays, by Brecht. I don’t know what to do about Brecht. I keep sending her marigold buns.'
    : 'Brecht has her fifty. We nod in the lane. There’s green on the poles. Don’t ask me any more.') },
  wvHi: { text: 'Wout Verhulst. Yellows, and greens when the Woad House is speaking to us. Which it isn’t.' },
};
const wout: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'weld' ? 'wv1' : s === 'done' || s === 'back' ? 'wvAfter' : 'wvHi'; },
  nodes: woutNodes,
};

// ---- The rest of the people
const ilke: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Ilke Verlaan, dyer in grain. Scarlet, purple and black. Scarlet comes from grain: little dried insects from over the sea, worth their weight in silver. A bolt of my scarlet takes forty days and costs what a house does.',
      options: [
        { text: 'Who buys it?', next: 'who' },
        { text: 'Good day.' },
      ],
    },
    who: { text: 'The Corvo partners. The bishop. And one baker, every year, for his wedding day. His wife has nineteen scarlet dresses and he hasn’t missed a year.' },
  },
};
const femke: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Femke Raes. Eel pie, smoked eel, marigold buns. The eels are off the bank walk. Don’t ask what colour they were.',
      options: [
        { text: 'What do you sell?', effect: (g) => g.openShop('dy_femke') },
        { text: 'Why marigold buns?', next: 'buns' },
        { text: 'Good day.' },
      ],
    },
    buns: { text: (g: GameApi) => (g.flag(Q) === 'public'
      ? 'They’re the only yellow on Madder Lane that doesn’t come off on your hands. And lately Wout buys a dozen a day and sends them over to the Woad House. Don’t tell him I told you.'
      : 'They’re the only yellow on Madder Lane that doesn’t come off on your hands. The dyers love them. Everybody wants something that stays the colour it started.') },
  },
};
const tibbe: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: { text: (g: GameApi) => {
      const f = g.flag(Q);
      if (f === 'public') return 'Nobody quacks at me any more. The crier said it was Wout. Wout gave me a marigold bun. I’m going to be a dyer. Blue. Obviously.';
      if (f === 'private') return 'Mum says to stop telling people about the swans. She says it’s sorted. Somebody still quacked at me yesterday.';
      return 'I’m Tibbe. Don’t quack. Everybody quacks. It wasn’t Mum. It wasn’t.';
    } },
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Green Thursday', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'woad') return 'Green is woad and then weld, but Ambry’s Woad House and Weld House haven’t spoken since the spring, so nobody in the city can make green. Wendela Garance, the madder dyer between them, says it was something about swans. I should ask Brecht Aelst at the Woad House.';
      if (s === 'weld') return 'Last spring, on a blue Thursday, the river ran green and every swan to the sea came out green. The Council fined Brecht Aelst fifty marks for it and put her name in its book. She is sure it was Wout Verhulst at the Weld House. I should ask him.';
      if (s === 'back') return g.flag(Q) === 'public'
        ? 'Wout Verhulst emptied his yellow on a blue day by mistake. He has gone to the Council to clear Brecht’s name, and will lose his own dyeing days for a year. I should tell Wendela Garance.'
        : 'Wout Verhulst emptied his yellow on a blue day by mistake. He will pay Brecht back her fifty marks in private, and the Council will never know. I should tell Wendela Garance.';
      return g.flag(Q) === 'public'
        ? 'Wout owned up to the Council, and Brecht’s name is cleared. He lost his yellow days for a year, so Brecht gave him her Thursdays. There is green on Madder Lane again.'
        : 'Wout paid Brecht back in private. Her name is still in the Council’s book, but the two houses nod to each other, and there is green on Madder Lane again.';
    },
    objectives: (_g, s) => (s === 'woad' ? [{ text: 'Ask Brecht Aelst at the Woad House', marker: 'dy_brecht' }]
      : s === 'weld' ? [{ text: 'Ask Wout Verhulst at the Weld House', marker: 'dy_wout' }]
        : s === 'back' ? [{ text: 'Go back to Wendela Garance at the madder house', marker: 'dy_wendela' }] : []),
    marks: (_g, s): Marks => (!s ? { dy_wendela: '!' } : s === 'woad' ? { dy_brecht: '?' } : s === 'weld' ? { dy_wout: '?' } : s === 'back' ? { dy_wendela: '?' } : {}),
    walk: { cast: ['dy_wendela', 'dy_brecht', 'dy_wout'] },
  },
};

const shops: Record<string, ShopDef> = {
  dy_femke: { id: 'dy_femke', name: 'Femke Raes’s', owner: 'dy_femke', stock: [
    { item: 'dy_bun', price: 3 }, { item: 'dy_eel', price: 7 }, { item: 'dy_eelpie', price: 8 },
  ], buyRate: () => 0.4, footer: () => 'Don’t ask what colour the eels were.' } as ShopDef,
};

export const AMBRY_DYERS_CONTENT: RegionContent = {
  id: 'ambryDyers', items, npcs, quests, shops,
  dialogue: { dy_wendela: wendela, dy_brecht: brecht, dy_wout: wout, dy_ilke: ilke, dy_femke: femke, dy_tibbe: tibbe },
};
