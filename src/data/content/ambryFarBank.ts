import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { AX, AZ } from '../../world/ambry';

// THE FAR BANK, its people (OWED 4x: people, shops and quests for each district). The South Market with its cross
// and weigh-house, the Last Mile, the tanyard, the timber yard, the Rope Walk and Abel Fyfe's bookbinding shop are in
// world/sites.ts (buildAmbryFarBank). The printers' cellar under Abel's shop belongs to the Corvo Job (OWED 4x, the
// roadmap's January): Abel says nothing about it here, until Nanne Corsini sends you for the builders' book (cjPlans).
//
// Marjolein Dekker keeps the Last Mile, the drovers' inn. Isbrand Stoep keeps the weigh-house ledger. Grietje Haring
// spins on the Rope Walk, walking backwards. Wiebe Lammert is a crimp who drinks at the Last Mile. Machteld Pluis sells
// pasties at the market cross. Abel Fyfe binds ledgers for the counting houses.
//
// fbDog (Marjolein Dekker), "The Dog at the Last Mile": six weeks ago Hendrik Vink, a drover, left his dog Smout in
// the inn yard and didn't come back.
//   'weigh'  Isbrand: Hendrik sold forty head for 310 marks in coin, and went west with two men who stood him a drink.
//   'rope'   Grietje: the men were Wiebe Lammert and his cousin. Wiebe is a crimp. Hendrik is at sea for a year.
//   'crimp'  Wiebe has 120 marks left: give it all up for Hendrik's mother ('family'), go to the Watch ('watch'), or
//            split it with him ('split').
//   'back'   Marjolein, and Smout: take him until Hendrik comes home, or leave him at the inn.

// Rewritten 2026-12-12 (side quest bar): Wiebe's cousin is Floris, Marjolein's own ostler and her sister's boy, the one
// Smout bites. Wiebe offers to name him at the cross if you take him in. Marjolein asked a stranger, not the Watch,
// because she wanted to be wrong; her last lines read how it went.
const Q = 'fbDog';
const P = (dx: number, dz: number): [number, number] => [AX + dx, AZ + dz];

const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });

const items: ItemDef[] = [
  food('fb_pasty', 'Drovers’ pasty', 8, 28, 'bread', '#c8904a', 'Beef, turnip and onion in a crust thick enough to carry in a coat pocket for three days. Machteld Pluis crimps the edge with her thumb, so you can hold it by the crust and throw the crust to the dog.', '#8a5a2a'),
  food('fb_cider', 'Hot cider', 3, 10, 'gel', '#c87a2a', 'Cider heated with a stick of cinnamon and a bruised apple floating in it. Drovers drink it at the South Gate before the last mile in.'),
  food('fb_cake', 'Spice cake', 4, 16, 'bread', '#8a5a2a', 'A dark, sticky square of cake with ginger and treacle in it. It keeps for a month in a saddlebag, which is the point of it.', '#e8c868'),
  { id: 'pet_smout', name: 'Smout', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'bag', a: '#8a8a8e', b: '#e8e4dc' }, pet: 'smout',
    desc: 'Hendrik Vink’s dog, grey with one white ear, who waited six weeks at the gate of the Last Mile. He’s yours until Hendrik comes home from the sea. He bites ostlers.',
    stats: 'Use it to add this pet to your wardrobe for good: call it under Pet with Change look. Looks only.' },
];

// ---- Where they stand
const MARJOLEIN = P(56.5, 429.5);  // in the Last Mile's taproom
const WIEBE = P(64.5, 432.5);      // the back corner of the taproom, by the yard door
const ISBRAND = P(43.5, 408.5);    // at his desk in the weigh-house
const GRIETJE = P(-74.5, 436.5);   // at the head of the Rope Walk
const MACHTELD = P(18.5, 428.5);   // by the market cross
const ABEL = P(-106.5, 426.5);     // in his shop's front room (the cellar is under it)

const LOOK = {
  marjolein: { frame: 'f' as const, skin: '#e0b090', hair: '#c8a060', hairStyle: 5, eyes: '#4a5a6a', tunic: '#8a3a2a', trim: '#e8dcc4', trousers: '#3a3028', boots: '#2a1e14', apron: true, lashes: true, build: 1.35, age: 0.55 },
  wiebe: { skin: '#c8906a', hair: '#2a1e14', hairStyle: 3, facial: 1, eyes: '#3a3a2e', tunic: '#3a4a5a', trim: '#c8a050', trousers: '#2a2a2e', boots: '#1e1a16', earring: '#d8b04a', build: 0.9, age: 0.35 },
  isbrand: { skin: '#efe6e2', hair: '#5a4a3a', hairStyle: 0, eyes: '#4a4a3a', tunic: '#2a2a2e', trim: '#8a8a8e', shirt: '#e8e0d0', trousers: '#2a2a2e', boots: '#1e1a16', hat: 'coif' as const, hatColor: '#2a2a2e', build: 0.7, age: 0.6 },
  grietje: { frame: 'f' as const, skin: '#d8a07a', hair: '#e2c070', hairStyle: 4, eyes: '#4a5a3a', tunic: '#9a948a', trim: '#6a4a2e', trousers: '#4a3a2a', boots: '#2a1e14', apron: true, hat: 'kerchief' as const, hatColor: '#c8b890', lashes: true, build: 1.0, age: 0.35 },
  machteld: { frame: 'f' as const, skin: '#a87050', hair: '#1e1612', hairStyle: 4, eyes: '#2a1e14', tunic: '#5a6a3a', trim: '#e8dcc4', trousers: '#3a2e26', boots: '#2a1e14', apron: true, hat: 'kerchief' as const, hatColor: '#c87a2a', lashes: true, build: 1.25, age: 0.5 },
  abel: { skin: '#e0b494', hair: '#c8c0b8', hairStyle: 1, facial: 1, eyes: '#4a5a6a', tunic: '#4a3a2e', trim: '#2a1e14', shirt: '#e8e0d0', trousers: '#2a2622', boots: '#1e1a16', apron: true, build: 0.8, age: 0.7 },
};
const stand = (p: [number, number], face: [number, number], y?: number) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, ...(y !== undefined ? { y } : {}) }];

const npcs: NpcDef[] = [
  { land: 'serra', id: 'fb_marjolein', name: 'Marjolein Dekker', title: 'The Last Mile', look: LOOK.marjolein, schedule: stand(MARJOLEIN, [MARJOLEIN[0] - 4, MARJOLEIN[1]], 27),
    barks: ['Beds for drovers, stalls for their beasts.', 'Boots off the table.', 'The last ale inside the walls, or the first.'] },
  { land: 'serra', id: 'fb_wiebe', name: 'Wiebe Lammert', title: 'Regular at the Last Mile', look: LOOK.wiebe, schedule: stand(WIEBE, [WIEBE[0] - 4, WIEBE[1]], 27),
    barks: ['First drink’s on me, friend.', 'Ever seen the sea? You’d like the sea.', 'Pull up a stool.'] },
  { land: 'serra', id: 'fb_isbrand', name: 'Isbrand Stoep', title: 'Keeper of the weigh-house', look: LOOK.isbrand, schedule: stand(ISBRAND, [ISBRAND[0], ISBRAND[1] + 4]),
    barks: ['Stand back from the pans.', 'The beam is the city’s.', 'Weighed, written, witnessed.'] },
  { land: 'serra', id: 'fb_grietje', name: 'Grietje Haring', title: 'Rope spinner', look: LOOK.grietje, schedule: stand(GRIETJE, [GRIETJE[0] + 4, GRIETJE[1]]),
    barks: ['Out of the way! I can’t see you!', 'Mind the yarn!', 'Backwards all day. You get used to it.'] },
  { land: 'serra', id: 'fb_machteld', name: 'Machteld Pluis', title: 'Pasties', look: LOOK.machteld, schedule: stand(MACHTELD, [MACHTELD[0], MACHTELD[1] + 4]),
    barks: ['Drovers’ pasties! Hot!', 'Hot cider for the last mile!', 'Spice cake keeps a month!'] },
  { land: 'serra', id: 'fb_abel', name: 'Abel Fyfe', title: 'Bookbinder', look: LOOK.abel, schedule: stand(ABEL, [ABEL[0], ABEL[1] + 4], 26),
    barks: ['Ledgers bound and rebound.', 'Mind the glue pot.', 'No work taken on the rest day.', 'Somebody’s taken the old drying loft at the tanyard and paid a year in advance. For a loft that smells like that.'] },
];

// ---- The Dog at the Last Mile
const marjoleinNodes: Record<string, DNode> = {
  // The Corvo Job (data/content/corvoJob.ts, cjPlans): the Watch kept at the Last Mile for a night
  mjWatch1: { text: 'The Watch? They walk the night round of the Far Bank, the Rope Walk and all, and they finish it here, at the end, in front of my fire. Then they go round again. Why?', options: [
    { text: 'Could you keep them here all night, one night? Don’t ask why.', cond: (g: GameApi) => at(g, Q) === 'done', next: 'mjWatchOwed' },
    { text: 'I’ll pay for their supper and ale, all night, if they don’t go round again. (60 marks)', cond: (g: GameApi) => g.marks >= 60, next: 'mjWatchPaid' },
    { text: 'Never mind.' },
  ] },
  mjWatchOwed: { text: 'You found out what happened to Hendrik when the Watch didn’t bother. I’ll not ask why. Pick the night. I’ll stand them supper and the good ale, and the sergeant can have the chair by the fire. They’ll not leave it till the bells.', options: [
    { text: 'Tonight.', effect: (g) => { g.setFlag('cj:plansHow', 'owed'); g.setStage('cjPlans', 'print'); } },
  ] },
  mjWatchPaid: { text: 'Sixty marks buys a lot of supper. They’ll not go round again, not on a full stomach in front of my fire. I don’t want to know what’s happening on the Rope Walk, and I won’t.', options: [
    { text: 'Tonight.', effect: (g) => { g.addMarks(-60); g.setFlag('cj:plansHow', 'paid'); g.setStage('cjPlans', 'print'); } },
  ] },
  md1: { speaker: 'narrator', text: 'The Last Mile’s taproom smells of wet wool, ale and dog. The landlady, a broad woman with her sleeves rolled, stands at the yard door with a plate of scraps, looking out at something and not going out to it.', next: 'md2' },
  md2: { text: 'See him? By the gate. Grey, with the one white ear. That’s Smout. He belongs to Hendrik Vink, a drover off the south road. Hendrik has stopped here every autumn for twelve years.', next: 'md3' },
  md3: { text: 'Six weeks ago Hendrik brought forty head up the road, left Smout in my yard, and said he’d be back by dark when he’d sold them. He never came back. Smout’s been at that gate ever since. He eats what I put down, he bites my ostler, and he won’t come in.', next: 'md4' },
  md4: { text: 'Marjolein Dekker. I keep the Last Mile. Hendrik isn’t a man to leave his dog. Something’s happened to him. Will you find out what? Start at the weigh-house. Every beast off the south road goes over the beam.', options: [
    { text: 'I’ll find out.', effect: (g) => g.setStage(Q, 'weigh') },
    { text: 'Not today.' },
  ] },
  mdWait: { text: (g: GameApi) => {
    const s = at(g, Q);
    if (s === 'weigh') return 'The weigh-house, across the square on the north side. Isbrand Stoep keeps the beam, and the ledger.';
    if (s === 'rope') return 'The Rope Walk? West of Bridge Street, under the south wall. Mind the spinners. They walk backwards.';
    return 'Wiebe Lammert? He drinks in here. The back corner, by the yard door. I’ll keep my hand near the poker.';
  } },
  mdBack1: { text: 'Crimped. Got drunk, signed on and shipped out of Ambry Mouth, and the man who did it drinking in my taproom the whole six weeks. Smout knew. That’s why he wouldn’t come in.', next: 'mdBack1b' },
  mdBack1b: { text: (g: GameApi) => (g.flag(Q) === 'watch'
    ? 'They named Floris beside him at the cross. My sister’s boy. I knew. Not knew. I asked you and not the Watch because I wanted to be wrong.'
    : 'Floris packed his bag the night you sat with Wiebe. My sister’s boy. I knew. I asked you and not the Watch because I wanted to be wrong.'), next: 'mdBack2' },
  mdBack2: { text: (g: GameApi) => {
    const f = g.flag(Q);
    if (f === 'family') return 'A hundred and twenty marks, for his mother at the top of the south road. I’ll send it home with the next drover. Drovers don’t steal from drovers’ mothers. Here. That’s from the house.';
    if (f === 'watch') return 'The Watch took him off in irons, and the whole taproom stood up to watch him go. The money’s gone. But he won’t do it again in Ambry. Here. That’s from the house.';
    return 'Well. He’s gone, and Hendrik will come home from the sea to an empty purse. I hope it was worth it to somebody.';
  }, next: 'mdBack3' },
  mdBack3: { text: 'And Smout. He came in last night for the first time. Lay down by the fire as if he’d always lived here. Then he got up and went and sat by you. He’s never done that with anyone. Will you take him, until Hendrik comes home?', options: [
    { text: 'I’ll take him, until Hendrik comes home.', effect: (g) => { if (g.flag(Q) !== 'split') g.addMarks(50); g.give('pet_smout', 1); g.setFlag('fbDogTaken', 1); g.setStage(Q, 'done'); } },
    { text: 'He’s waited this long. Keep him here for Hendrik.', effect: (g) => { if (g.flag(Q) !== 'split') g.addMarks(50); g.setStage(Q, 'done'); } },
  ] },
  mdAfter: { text: (g: GameApi) => (g.flag('fbDogTaken')
    ? 'How’s Smout? Bring him in some time. I’ve a new ostler. He doesn’t get bitten. I miss Floris anyway. Isn’t that a thing.'
    : 'Smout’s at the gate every morning, watching the south road, and by the fire every night. Hendrik will have a welcome.') },
};
const marjolein: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (at(g, 'cjPlans') === 'supper' && (!s || s === 'done')) return 'mjWatch1';
    return !s ? 'md1' : s === 'done' ? 'mdAfter' : s === 'back' ? 'mdBack1' : 'mdWait';
  },
  nodes: marjoleinNodes,
};

const isbrandNodes: Record<string, DNode> = {
  is1: { speaker: 'narrator', text: 'The weigh-house is cool and dim, the city’s great beam hanging from a post in the middle with its pans on chains. A thin, exact man sits at a desk behind a ledger as thick as a doorstep.', next: 'is2' },
  is2: { text: 'Isbrand Stoep. The beam is the city’s, and the ledger is mine. Vink, Hendrik. Six weeks ago. Here. Forty head of red cattle, weighed, sold to the Shambles butchers, three hundred and ten marks paid out across this desk.', next: 'is3' },
  is3: { text: 'In coin, which I told him not to take. The whole square watched him put it in his coat. He went west along the row toward the Rope Walk with two men who’d stood him a drink. I don’t know them. I know their kind.', options: [
    { text: 'I’ll try the Rope Walk.', effect: (g) => g.setStage(Q, 'rope') },
  ] },
  isWait: { text: 'West, under the south wall: the Rope Walk. The spinners see everything that goes past. Backwards, but everything.' },
  isHi: { text: (g: GameApi) => (g.flag(Q) === 'watch'
    ? 'They named Wiebe Lammert at the cross at noon. I don’t hold with the cross. I made an exception.'
    : 'Isbrand Stoep. Every load off the south road goes over the beam. Stand back from the pans.') },
};
const isbrand: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'weigh' ? 'is1' : s === 'rope' ? 'isWait' : 'isHi'; },
  nodes: isbrandNodes,
};

const grietjeNodes: Record<string, DNode> = {
  gh1: { speaker: 'narrator', text: 'A woman is walking slowly backwards down the Rope Walk, a bundle of hemp round her waist, paying it out to the spinning wheel at the far end. She doesn’t turn round. She talks to you over her shoulder, still walking.', next: 'gh2' },
  gh2: { text: 'Grietje Haring. Keep up, I can’t stop. A drover, six weeks ago? Grey coat, red face, singing. Aye. He came past at dusk with Wiebe Lammert and Wiebe’s cousin holding him up between them. Floris, the cousin is. The ostler at the Last Mile.', next: 'gh3' },
  gh3: { text: 'Wiebe’s a crimp. He gets men drunk and walks them down the river path to Ambry Mouth. The ship’s master pays him a mark a head, and the men wake up a day out to sea with their mark on the ship’s articles. Nobody comes back from that for a year.', next: 'gh4' },
  gh4: { text: 'Wiebe drinks at the Last Mile, most days. He’ll have your drover’s money in his boots, what’s left of it.', options: [
    { text: 'I’ll find him.', effect: (g) => g.setStage(Q, 'crimp') },
  ] },
  ghWait: { text: 'The Last Mile, on the market square. Wiebe sits by the yard door. Mind your drink.' },
  ghHi: { text: 'Grietje Haring. Out of the way. I can’t see you, and I can’t stop.' },
};
const grietje: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'rope' ? 'gh1' : s === 'crimp' ? 'ghWait' : 'ghHi'; },
  nodes: grietjeNodes,
};

const wiebeNodes: Record<string, DNode> = {
  wl1: { speaker: 'narrator', text: 'In the back corner of the taproom a lean man with a sailor’s knot in his hair is eating a pie with his fingers. Outside the yard door, Smout lies flat with his eyes on this man and on nobody else.', next: 'wl2' },
  wl2: { text: 'Wiebe Lammert. Pull up a stool. You’re not from round here. Fancy a drink? The first one’s on me.', next: 'wl3' },
  wl3: { speaker: 'narrator', text: 'You tell him what you know: the drover, the forty head, the river path at dusk. He wipes his fingers, one at a time.', next: 'wl4' },
  wl4: { text: 'He signed. Of his own free will, as the law says. The Salt Margaret, out of Ambry Mouth, for a year. It’s honest work, and he’ll come back brown and rich. His money? You can’t take coin to sea. Somebody has to hold it for him.', next: 'wl5' },
  wl5: { text: 'And before you get noble: the other man was Floris. Marjolein’s ostler. Her sister’s boy. Take me in, and I name him at the cross beside me.', next: 'wl5b' },
  wl5b: { text: 'There’s a hundred and twenty left. I could see my way to sharing it with a sensible person. Sixty each, and you never sat at this table.', options: [
    { text: 'All of it. It goes to his family.', next: 'wlFamily',
      moral: { id: 'fbDog:family', a: 4, tr: { compassion: 2, honesty: 1 }, npc: { fb_marjolein: 15, fb_wiebe: -10 } } },
    { text: 'You’re coming to the Watch.', next: 'wlWatch',
      moral: { id: 'fbDog:watch', a: 3, tr: { courage: 2, honesty: 1 }, npc: { fb_marjolein: 10, fb_isbrand: 10, fb_wiebe: -25 } } },
    { text: 'Sixty each.', next: 'wlSplit',
      moral: { id: 'fbDog:split', a: -6, tr: { greed: 3, deception: 2 }, npc: { fb_marjolein: -20, fb_wiebe: 15 }, note: 'Took half a crimped drover’s money from the crimp who shipped him, and kept quiet about it.' } },
  ] },
  wlFamily: { speaker: 'narrator', text: 'He looks at the door, then at the dog, then at you. He takes a purse out of his boot and sets it on the table. “His mother lives at the top of the south road. Don’t come in here again.”', options: [
    { text: 'Take the purse to Marjolein.', effect: (g) => { g.setFlag(Q, 'family'); g.setStage(Q, 'back'); } },
  ] },
  wlWatch: { speaker: 'narrator', text: 'You take him by the collar and walk him out across the square to the Watch house at the South Gate, with half the market following. The money is gone: spent, or hidden where nobody will find it. But at noon they name him at the cross.', options: [
    { text: 'Go back to Marjolein.', effect: (g) => { g.setFlag(Q, 'watch'); g.setStage(Q, 'back'); } },
  ] },
  wlSplit: { text: 'A sensible person. I knew it the moment you walked in. There. Sixty. Count it if you like. Another pie, landlady!', options: [
    { text: 'Go back to Marjolein.', effect: (g) => { g.addMarks(60); g.setFlag(Q, 'split'); g.setStage(Q, 'back'); } },
  ] },
  wlAfter: { text: (g: GameApi) => {
    const f = g.flag(Q);
    if (f === 'watch') return 'They named me at the cross. Nobody on the Far Bank will stand me a drink now, so I can’t work. I’m going down to the Mouth. Go away.';
    if (f === 'split') return 'My sensible friend. Same table, any time.';
    return 'I told you not to come in here again.';
  } },
  wlHi: { text: 'Wiebe Lammert. Pull up a stool, friend. Ever seen the sea? You’d like the sea.' },
};
const wiebe: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'crimp' ? 'wl1' : s === 'done' || s === 'back' ? 'wlAfter' : 'wlHi'; },
  nodes: wiebeNodes,
};

// ---- The rest of the people
const machteld: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Machteld Pluis. Drovers’ pasties, hot cider, spice cake for the road. Everyone who comes in at the South Gate is hungry.',
      options: [
        { text: 'What do you sell?', effect: (g) => g.openShop('fb_machteld') },
        { text: 'What happens at the cross at noon?', next: 'cross' },
        { text: 'Good day.' },
      ],
    },
    cross: { text: 'The Corvo’s man stands on the steps and reads out who owes and won’t pay. Once you’re named, nobody in Ambry will sell to you on credit or take you on. I’ve seen grown men cry on those steps. I sell them a pasty afterwards. On credit.' },
  },
};
const abel: DialogueTree = {
  start: (g) => { const p = at(g, 'cjPlans'); return p === 'abel' ? 'ab1' : p === 'supper' ? 'abWait' : p === 'print' ? 'abPrint1' : 'hi'; },
  nodes: {
    // The Corvo Job (data/content/corvoJob.ts, cjPlans): the builders' book, for a night at the press
    ab1: { speaker: 'narrator', text: 'You say Nanne Corsini’s name. Abel Fyfe puts down his bone folder, goes to the shop door, looks up and down the Rope Walk, and shuts it.', next: 'ab2' },
    ab2: { text: 'Yes. I copied it. I was twenty-three and I’d never seen anything so beautiful: every wall of the counting house drawn to the inch, and the drains. I was going to sell it. Then I was too frightened to. It’s been under my floor for forty years.', next: 'ab3' },
    ab3: { text: 'You know what’s under my shop. This week’s Gazette is the list: everyone the Corvo named at the cross this year, and what the Corvo charged them before they did. It takes all night on the press, and the Watch walk the Rope Walk every hour. They can hear a press through a floor.', next: 'ab4' },
    ab4: { text: 'One night with no Watch on the Rope Walk, and an extra pair of hands on the press. That’s my price. The book’s yours in the morning.', options: [
      { text: 'I’ll keep the Watch away.', effect: (g) => g.setStage('cjPlans', 'supper') },
      { text: 'Later.' },
    ] },
    abWait: { text: 'The Watch finish their round at the Last Mile and warm their hands there before they go round again. If they didn’t go round again, now.' },
    abPrint1: { speaker: 'narrator', text: 'Abel takes you down the stair into the cellar. All night you ink the type, he lays the sheet, and the two of you pull the bar together. The sheets go up on the lines to dry, column after column of names, and no feet pass on the Rope Walk overhead.', next: 'abPrint2' },
    abPrint2: { speaker: 'narrator', text: 'At first light Abel lifts a board in the floor and takes out a book wrapped in oilcloth. He holds it a while before he gives it to you.', next: 'abPrint3' },
    abPrint3: { text: 'Tell Nanne the vault lock on the last page isn’t finished. They took the book back before I got to it. Forty years I’ve wondered what the rest of it looked like.', options: [
      { text: 'Take the book.', effect: (g) => { g.give('cj_book', 1); g.setStage('cjPlans', 'back'); } },
    ] },
    hi: {
      text: 'Abel Fyfe. Ledgers bound and rebound for the counting houses: the Corvo’s, the Bassa’s, the Council’s. I’ve had the inside of every ledger in Ambry on this bench, and I’ve never read a word of one.',
      options: [
        { text: 'What’s under the shop?', next: 'under' },
        { text: 'Good day.' },
      ],
    },
    under: { text: 'A cellar. Damp. I keep paper in it. You’d be surprised how much paper a bookbinder needs. Was there a ledger you wanted bound?' },
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Dog at the Last Mile', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'weigh') return 'Six weeks ago a drover, Hendrik Vink, left his dog Smout in the yard of the Last Mile, the drovers’ inn on Ambry’s Far Bank, and never came back. Marjolein Dekker, who keeps the inn, wants to know what happened. I should start at the weigh-house on the South Market.';
      if (s === 'rope') return 'Isbrand Stoep at the weigh-house paid Hendrik 310 marks in coin for his cattle. Hendrik went west toward the Rope Walk with two men who had stood him a drink. I should ask the spinners there.';
      if (s === 'crimp') return 'Grietje Haring on the Rope Walk saw Hendrik held up between Wiebe Lammert and his cousin. Wiebe is a crimp who gets men drunk and ships them out of Ambry Mouth. He drinks at the Last Mile. I should find him.';
      const f = g.flag(Q);
      if (s === 'back') return f === 'family' ? 'Wiebe Lammert crimped Hendrik onto the Salt Margaret for a year. I made Wiebe give up the 120 marks he had left, for Hendrik’s mother. I should take it to Marjolein Dekker.'
        : f === 'watch' ? 'Wiebe Lammert crimped Hendrik onto the Salt Margaret for a year. I took Wiebe to the Watch, and he was named at the cross. I should tell Marjolein Dekker.'
          : 'Wiebe Lammert crimped Hendrik onto the Salt Margaret for a year. I took half of what was left of Hendrik’s money, and said nothing. I should go back to Marjolein Dekker.';
      return g.flag('fbDogTaken') ? 'Hendrik Vink is at sea for a year on the Salt Margaret. I’m looking after Smout until he comes home.'
        : 'Hendrik Vink is at sea for a year on the Salt Margaret. Smout waits for him at the Last Mile.';
    },
    objectives: (_g, s) => (s === 'weigh' ? [{ text: 'Ask Isbrand Stoep at the weigh-house', marker: 'fb_isbrand' }]
      : s === 'rope' ? [{ text: 'Ask the spinners on the Rope Walk', marker: 'fb_grietje' }]
        : s === 'crimp' ? [{ text: 'Find Wiebe Lammert at the Last Mile', marker: 'fb_wiebe' }]
          : s === 'back' ? [{ text: 'Go back to Marjolein Dekker', marker: 'fb_marjolein' }] : []),
    marks: (_g, s): Marks => (!s ? { fb_marjolein: '!' } : s === 'weigh' ? { fb_isbrand: '?' } : s === 'rope' ? { fb_grietje: '?' } : s === 'crimp' ? { fb_wiebe: '?' } : s === 'back' ? { fb_marjolein: '?' } : {}),
    walk: { cast: ['fb_marjolein', 'fb_isbrand', 'fb_grietje', 'fb_wiebe'] },
  },
};

const shops: Record<string, ShopDef> = {
  fb_machteld: { id: 'fb_machteld', name: 'Machteld Pluis’s', owner: 'fb_machteld', stock: [
    { item: 'fb_cider', price: 3 }, { item: 'fb_cake', price: 5 }, { item: 'fb_pasty', price: 9 },
  ], buyRate: () => 0.4, footer: () => 'Everyone who comes in at the South Gate is hungry.' } as ShopDef,
};

export const AMBRY_FAR_BANK_CONTENT: RegionContent = {
  id: 'ambryFarBank', items, npcs, quests, shops,
  dialogue: { fb_marjolein: marjolein, fb_wiebe: wiebe, fb_isbrand: isbrand, fb_grietje: grietje, fb_machteld: machteld, fb_abel: abel },
};
