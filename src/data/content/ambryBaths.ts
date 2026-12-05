import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { AX, AZ } from '../../world/ambry';

// THE BATHS, their people (OWED 4x: people, shops and quests for each district). The Great Bath, the spring house,
// the loggia, the winter bath, the Rose House, Teodora's and the Sweating House are in world/sites.ts
// (buildAmbryBaths).
//
// Fiore Lunn keeps the Great Bath, free to all. Sander Mell keeps the spring house, where the water comes up under
// the Hill. Celestine Vael keeps the Rose House, private baths by the hour. Teodora keeps the wooden tubs, a copper
// a soak. Ewout Siebel keeps the Sweating House and says as little as he can. Pim runs towels on the loggia.
//
// baHeat (Fiore Lunn), "Too Hot to Bear": the crier has read the same notice every week since the spring. The water
// at the Great Bath is too hot to bear before noon, and this week a child was scalded on the steps.
//   'spring'  Sander Mell counts the heat on his fingers, by how long he can hold a hand under the lion's head. It
//             has been getting hotter since the spring, and something in the pipes knocks, slow, like a heart. But
//             that isn't why the pool scalds: the cooling cistern, where the water stood an hour before the pool, was
//             shut off in the spring. Its pipe goes under the street to the Rose House.
//   'rose'    Celestine Vael bought the cistern's water from the Council for her private pool. She offers a purse to
//             let it be ('paid'), or opens the cistern again when you say the crier will read her name at noon
//             ('shared').
//   'back'    tell Fiore.
// The heat itself is the main story's (docs/STORY_PLAN.md, Warm Ground). Nothing here explains it.

const Q = 'baHeat';
const P = (dx: number, dz: number): [number, number] => [AX + dx, AZ + dz];

const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });

const items: ItemDef[] = [
  food('ba_eggs', 'Spring-boiled eggs', 4, 14, 'cooked', '#f0ece4', 'Eggs boiled in a net bag in the overflow channel, which Teodora swears is cleaner than any kettle. They taste faintly of iron. Everybody says that’s good for you.', '#e8b030'),
  food('ba_figs', 'Warm figs', 6, 20, 'gel', '#6a2a4a', 'Figs from the Hill terraces, split and warmed on the stones in the Sweating House. Sticky, black and sweet.', '#c8784a'),
  food('ba_mint', 'Mint water', 3, 10, 'gel', '#b8e0c0', 'Cold water off the Hill with crushed mint in it, in a clay cup. After the Sweating House it’s the best thing you have ever drunk.'),
];

// ---- Where they stand
const FIORE = P(168.5, 30.5);      // at the pool's north edge, below the loggia
const SANDER = P(188.5, 37.5);     // by the spring house door
const CELESTINE = P(208.5, 46.5);  // at the Rose House door
const TEODORA = P(210.5, 72.5);    // at the door of her shed of tubs
const EWOUT = P(212.5, 36.5);      // at the Sweating House door
const PIM = P(160.5, 22.5);        // on the loggia, with the towels

const LOOK = {
  fiore: { frame: 'f' as const, skin: '#d8a07a', hair: '#3a2a1e', hairStyle: 5, eyes: '#3a2a1e', tunic: '#e8e2d4', trim: '#3a6a8a', trousers: '#3a3a34', boots: '#2a1e14', apron: true, hat: 'kerchief' as const, hatColor: '#3a6a8a', lashes: true, build: 1.2, age: 0.55 },
  sander: { skin: '#c8906a', hair: '#c8c0b8', hairStyle: 0, facial: 3, eyes: '#3a4a3a', tunic: '#5a5a4a', trim: '#b87333', trousers: '#3a3028', boots: '#2a1e14', apron: true, build: 1.0, age: 0.75 },
  celestine: { frame: 'f' as const, skin: '#efe6e2', hair: '#e2c070', hairStyle: 11, eyes: '#4a6a7a', tunic: '#b8586a', trim: '#e8dcc0', shirt: '#e8e0d0', trousers: '#2a2a2e', boots: '#1e1a16', lashes: true, lips: '#a83a4a', earring: '#d8b04a', build: 0.9, age: 0.45 },
  teodora: { frame: 'f' as const, skin: '#a87050', hair: '#1e1612', hairStyle: 4, eyes: '#2a1e14', tunic: '#7a5a3a', trim: '#e8dcc0', trousers: '#3a2e26', boots: '#2a1e14', apron: true, hat: 'kerchief' as const, hatColor: '#c8a050', lashes: true, build: 1.35, age: 0.6 },
  ewout: { skin: '#e0b494', hair: '#e8e4dc', hairStyle: 0, facial: 3, eyes: '#5a6a7a', tunic: '#e8e2d4', trim: '#a8a098', trousers: '#e8e2d4', boots: '#3a3028', build: 1.25, age: 0.8 },
  pim: { skin: '#c8906a', hair: '#1e1612', hairStyle: 2, eyes: '#3a2a1e', tunic: '#3a6a8a', trim: '#e8e2d4', trousers: '#4a3a2a', boots: '#2a1e14', build: 0.55, age: 0.05 },
};
const stand = (p: [number, number], face: [number, number], y?: number) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, ...(y !== undefined ? { y } : {}) }];

const npcs: NpcDef[] = [
  { land: 'serra', id: 'ba_fiore', name: 'Fiore Lunn', title: 'Keeper of the Great Bath', look: LOOK.fiore, schedule: stand(FIORE, [FIORE[0], FIORE[1] + 4]),
    barks: ['Mind the steps. They’re hot.', 'No washing of clothes in the pool!', 'Free to all, and all means you.'] },
  { land: 'serra', id: 'ba_sander', name: 'Sander Mell', title: 'Keeper of the spring house', look: LOOK.sander, schedule: stand(SANDER, [SANDER[0] + 4, SANDER[1] + 4]),
    barks: ['Nine. Ten. Eleven. Ow.', 'Hear that? In the pipe. There.', 'Hot as a kettle, and hotter.'] },
  { land: 'serra', id: 'ba_celestine', name: 'Celestine Vael', title: 'The Rose House', look: LOOK.celestine, schedule: stand(CELESTINE, [CELESTINE[0], CELESTINE[1] - 4]),
    barks: ['By the hour, or by the evening.', 'Towels warmed. Wine extra.', 'We are full until the second bell.'] },
  { land: 'serra', id: 'ba_teodora', name: 'Teodora', title: 'Teodora’s tubs', look: LOOK.teodora, schedule: stand(TEODORA, [TEODORA[0], TEODORA[1] - 4]),
    barks: ['A hot tub for a copper!', 'Bring your own soap, or buy mine.', 'Eggs! Boiled in the spring!'] },
  { land: 'serra', id: 'ba_ewout', name: 'Ewout Siebel', title: 'Keeper of the Sweating House', look: LOOK.ewout, schedule: stand(EWOUT, [EWOUT[0] - 4, EWOUT[1]]),
    barks: ['Sit.', 'Sweat.', 'Out by the bell.'] },
  { land: 'serra', id: 'ba_pim', name: 'Pim', title: 'Towel boy', look: LOOK.pim, schedule: stand(PIM, [PIM[0], PIM[1] + 4], 49),
    barks: ['Towel? A towel’s a penny!', 'Warm ones from the winter bath!', 'I can swim the whole pool. Underwater. Nearly.'] },
];

// ---- Too Hot to Bear
const fioreNodes: Record<string, DNode> = {
  fl1: { speaker: 'narrator', text: 'A broad woman in a wet apron is crouched on the pool steps with a child’s foot in her lap, packing it in cold mud from a bucket. The child is trying very hard not to cry. Steam lies on the water.', next: 'fl2' },
  fl2: { text: 'There. Keep the mud on it till supper, and don’t come back before noon. Go on. Fiore Lunn. I keep the Great Bath. Free to all, three hundred years.', next: 'fl3' },
  fl3: { text: 'The crier reads the notice every week. Too hot to bear before noon. As if that does anything. The people who come early are the ones who work all day, and the children who don’t read notices. That’s the third one scalded this month.', next: 'fl4' },
  fl4: { text: 'The spring house is supposed to look after this. Sander Mell keeps it. He tells me it’s the springs, and to wait, and I’ve waited since the spring. Will you go and look? Make him tell you properly.', options: [
    { text: 'I’ll go and see.', effect: (g) => g.setStage(Q, 'spring') },
    { text: 'Not today.' },
  ] },
  flWait: { text: (g: GameApi) => (at(g, Q) === 'spring'
    ? 'The spring house, on the east side of the pool, with the lion’s head. Sander will be counting. He’s always counting.'
    : 'The Rose House? What have they to do with my pool? Go on, then. Find out.') },
  flBack1: { text: (g: GameApi) => (g.flag(Q) === 'shared'
    ? 'The cistern? Shut off in the spring and sold to the Rose House? And you’ve made her open it again?'
    : 'Well? What did you find?'), next: 'flBack2' },
  flBack2: { text: (g: GameApi) => (g.flag(Q) === 'shared'
    ? 'I felt it change this morning. The water came in soft, the way it used to. I had my feet on the bottom step at the first bell, and I thought, somebody’s done something. Here. It’s from the bath’s box. The bath is free, but the box isn’t empty.'
    : 'Nothing to be done, then. It’s the springs. I’ll put a rope across the steps till noon, and stand there myself and send the children away. Thank you for looking.'),
    options: [{ text: 'Good day, Fiore.', effect: (g) => { if (g.flag(Q) === 'shared') g.addMarks(60); g.setStage(Q, 'done'); } }] },
  flAfter: { text: (g: GameApi) => (g.flag(Q) === 'shared'
    ? 'Cool enough at the first bell now. Mostly. Sander says it’s still getting hotter underneath, and the cistern only buys us time. Time’s something. Mind the steps.'
    : 'Rope across the steps till noon. I stand here every morning and send them away. They come back at noon and the water’s still too hot. Sander says it’s the springs.') },
};
const fiore: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'fl1' : s === 'done' ? 'flAfter' : s === 'back' ? 'flBack1' : 'flWait'; },
  nodes: fioreNodes,
};

const sanderNodes: Record<string, DNode> = {
  sm1: { speaker: 'narrator', text: 'Inside the door, water pours from a bronze lion’s mouth into a stone channel, steaming. An old man in a leather apron holds his hand under the stream and counts aloud. At eleven he snatches it back and chalks a mark on a board covered in marks.', next: 'sm2' },
  sm2: { text: 'Eleven. Sander Mell. I keep the spring. That board is forty years of mornings. Forty years, my hand under the lion, counted. Forty counts, it used to be. Last spring, thirty. Now eleven.', next: 'sm3' },
  sm3: { text: 'And listen. Wait. There.', next: 'sm4' },
  sm4: { speaker: 'narrator', text: 'Somewhere in the pipe under the floor, something knocks: one slow thump, and the water from the lion’s mouth jumps. A long while later, another.', next: 'sm5' },
  sm5: { text: 'That started in the spring too. Slow. Getting quicker. I don’t know what it is and I don’t like to say what it sounds like. That’s the springs, and nobody can do anything about the springs.', next: 'sm6' },
  sm6: { text: 'But that isn’t why Fiore’s pool scalds. The cistern used to take the water first. It stood an hour in the dark under the loggia and came out soft. In the spring the Council had the cistern valve shut and a new pipe laid off it, under the street. To the Rose House.', next: 'sm7' },
  sm7: { text: 'I said so to the Council’s man. He told me it had been sold, and I should mind my lion. Go and ask Mistress Vael at the Rose House. I can’t. She pays my wages too, now.', options: [{ text: 'I’ll ask her.', effect: (g) => g.setStage(Q, 'rose') }] },
  smHi: { text: 'Sander Mell. Nine. Ten. Eleven. Ow. Mind the lion, it’s hot.' },
  smWait: { text: 'Mistress Vael. The Rose House, down the slope past the winter bath. Rose-washed. You can’t miss it. That’s rather the point of it.' },
  smAfter: { text: (g: GameApi) => `Ten this morning. ${g.flag(Q) === 'shared' ? 'The cistern’s open again, and the pool comes in soft, but my hand doesn’t lie.' : 'The cistern’s still shut.'} And the knocking in the pipe comes quicker every week. I’ve stopped counting that. I don’t want to know.` },
};
const sander: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'spring' ? 'sm1' : s === 'rose' ? 'smWait' : s === 'done' || s === 'back' ? 'smAfter' : 'smHi'; },
  nodes: sanderNodes,
};

const celestineNodes: Record<string, DNode> = {
  cv1: { text: 'Celestine Vael. Are you here to bathe? We have an hour free before the second bell. The tiled pool, warmed towels, wine extra.', next: 'cv2' },
  cv2: { speaker: 'narrator', text: 'You tell her about the cistern, the new pipe under the street and the child on the steps. She hears you out with a polite face. Then she takes you into the garden, out of earshot of the door.', next: 'cv3' },
  cv3: { text: 'I bought that water. Honestly, from the Council, with a seal on it. My ladies don’t pay for a bath they could have for nothing across the road. They pay for water that’s been rested. The cistern rests it.', next: 'cv4' },
  cv4: { text: 'I’m sorry about the child. Truly. Here. That’s for your trouble, and there’s more for Fiore’s box if she stops sending people to my door. The springs are hot. Everyone knows the springs are hot.', options: [
    { text: 'Take the purse.', next: 'cvPaid' },
    { text: 'Open the cistern again, or the crier reads your name at noon.', next: 'cvShared' },
  ] },
  cvPaid: { text: 'Sensible. Tell Fiore it’s the springs. It is, mostly. Good day. And do come back to bathe.', options: [{ text: 'Go back to Fiore.', effect: (g) => { g.setFlag(Q, 'paid'); g.addMarks(150); g.setStage(Q, 'back'); } }] },
  cvShared: { text: 'Gil Doorn, reading out that the Rose House scalds children for its rested water. In the Piazza. At noon, when the bankers’ wives come out of the Corvo. You would, wouldn’t you.', next: 'cvShared2' },
  cvShared2: { speaker: 'narrator', text: 'She stands very still for a moment. Then she calls her boy, gives him a key, and sends him down the garden to a little iron door in the wall.', next: 'cvShared3' },
  cvShared3: { text: 'Half. The cistern fills the Great Bath first, and I have what comes after. My ladies will have to make do with water that’s only been resting half an hour. They’ll complain. They complain anyway. Good day.', options: [{ text: 'Go back to Fiore.', effect: (g) => { g.setFlag(Q, 'shared'); g.setStage(Q, 'back'); } }] },
  cvHi: { text: 'Celestine Vael. The Rose House. Private baths by the hour, towels warmed, wine extra. We are full until the second bell.' },
  cvAfter: { text: (g: GameApi) => (g.flag(Q) === 'shared'
    ? 'You again. The cistern fills the Great Bath first now. My ladies say the water has gone thin. I tell them it’s the springs.'
    : 'Do come in. An hour free before the second bell. The water has been resting. You know where.') },
};
const celestine: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'rose' ? 'cv1' : s === 'done' || s === 'back' ? 'cvAfter' : 'cvHi'; },
  nodes: celestineNodes,
};

// ---- The rest of the people
const teodora: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Teodora. A hot tub for a copper, all day, every day. The Rose House has a tiled pool. I have barrels cut in half and the same water. You come out just as clean.',
      options: [
        { text: 'What do you sell?', effect: (g) => g.openShop('ba_teodora') },
        { text: 'Who comes here?', next: 'who' },
        { text: 'Good day.' },
      ],
    },
    who: { text: 'Tanners off the Far Bank, dyers with blue to the elbow, carters, the girls from the Weavers on a Saturday. And the Rose House’s own servants, on their afternoon off. They tell me everything. A woman with a tub hears everything.' },
  },
};
const ewout: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Sit. Sweat.',
      options: [
        { text: 'Is that all you say?', next: 'all' },
        { text: 'Good day.' },
      ],
    },
    all: { text: 'Here, yes. People come to think of nothing. If I talk, they think of me.', next: 'all2' },
    all2: { text: 'Out by the bell.' },
  },
};
const pim: DialogueTree = {
  start: (g) => (at(g, 'cjCloth') === 'gown' ? 'pm1' : 'hi'),
  nodes: {
    // The Corvo Job (data/content/corvoJob.ts, cjCloth): a clerk's gown off the pegs
    pm1: { speaker: 'narrator', text: 'The counting house has shut, and the Corvo’s clerks have come down the Hill to the Great Bath. Their black gowns hang in a row on the pegs along the loggia, brass crows on every shoulder. Pim sits under them on a stack of towels.', next: 'pm2' },
    pm2: { text: 'Those? The Corvo’s. I mind them. They give me a penny each, and if one goes missing they’ll have the skin off me. Why?', options: [
      { text: 'I need one for an hour. It’ll be back before they’re out of the water. (10 marks)', cond: (g: GameApi) => g.marks >= 10, next: 'pmLend' },
      { text: 'Fetch me a warm towel from the winter bath, would you?', next: 'pmTake',
        moral: { id: 'cjCloth:took', a: -2, tr: { deception: 2 }, npc: { ba_pim: -5 } } },
    ] },
    pmLend: { text: 'Ten marks? For an hour? Take Master Sarti’s. He always stays in longest, he says it’s good for his chest. If you’re not back by the bell, I never saw you.', options: [
      { text: 'Take the gown to Ploeg.', effect: (g) => { g.addMarks(-10); g.setFlag('cj:clothHow', 'lent'); g.setStage('cjCloth', 'cut'); } },
    ] },
    pmTake: { speaker: 'narrator', text: 'Pim runs off to the winter bath. You take the gown from the end peg, the one with the best brass, and walk away with it under your arm. Somebody will walk home in a towel tonight. Later you hear it was Lapo Sarti, the chief clerk.', options: [
      { text: 'Take the gown to Ploeg.', effect: (g) => { g.setFlag('cj:clothHow', 'took'); g.setStage('cjCloth', 'cut'); } },
    ] },
    hi: {
      text: 'Towel? A penny, or a warm one from the winter bath for two. I’m Pim. I can swim the whole pool underwater. Nearly. Not in the morning. It’s too hot in the morning.',
      options: [
        { text: 'Why too hot?', next: 'hot' },
        { text: 'Good day.' },
      ],
    },
    hot: { text: 'Fiore says it’s the springs. Old Sander says it’s something else and won’t say what. I put my ear on the floor of the spring house once. It goes thump. Like when you put your ear on a dog.' },
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Too Hot to Bear', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'spring') return 'Fiore Lunn keeps the Great Bath in Ambry, free to all. The water has been too hot to bear before noon since the spring, and children have been scalded on the steps. I should ask Sander Mell at the spring house why.';
      if (s === 'rose') return 'Sander Mell says the springs have been getting hotter since the spring, and something in the pipes knocks like a slow heart. But the pool scalds because the cooling cistern was shut off in the spring and piped under the street to the Rose House. I should ask Celestine Vael there.';
      if (s === 'back') return g.flag(Q) === 'shared'
        ? 'Celestine Vael bought the cistern’s water from the Council. I made her open it to the Great Bath again, or have the crier read her name. I should tell Fiore Lunn.'
        : 'Celestine Vael bought the cistern’s water from the Council, and paid me to let it be. I should go back to Fiore Lunn.';
      return g.flag(Q) === 'shared'
        ? 'The cistern fills the Great Bath first again, and the pool is cool enough at the first bell. Sander Mell says the springs are still getting hotter underneath.'
        : 'I took Celestine Vael’s purse. The cistern still goes to the Rose House, and Fiore Lunn ropes off the steps until noon.';
    },
    objectives: (_g, s) => (s === 'spring' ? [{ text: 'Ask Sander Mell at the spring house', marker: 'ba_sander' }]
      : s === 'rose' ? [{ text: 'Ask Celestine Vael at the Rose House', marker: 'ba_celestine' }]
        : s === 'back' ? [{ text: 'Go back to Fiore Lunn at the Great Bath', marker: 'ba_fiore' }] : []),
    marks: (_g, s): Marks => (!s ? { ba_fiore: '!' } : s === 'spring' ? { ba_sander: '?' } : s === 'rose' ? { ba_celestine: '?' } : s === 'back' ? { ba_fiore: '?' } : {}),
    walk: { cast: ['ba_fiore', 'ba_sander', 'ba_celestine'] },
  },
};

const shops: Record<string, ShopDef> = {
  ba_teodora: { id: 'ba_teodora', name: 'Teodora’s', owner: 'ba_teodora', stock: [
    { item: 'ba_mint', price: 4 }, { item: 'ba_eggs', price: 5 }, { item: 'ba_figs', price: 8 },
  ], buyRate: () => 0.4, footer: () => 'A hot tub for a copper. Bring your own soap.' } as ShopDef,
};

export const AMBRY_BATHS_CONTENT: RegionContent = {
  id: 'ambryBaths', items, npcs, quests, shops,
  dialogue: { ba_fiore: fiore, ba_sander: sander, ba_celestine: celestine, ba_teodora: teodora, ba_ewout: ewout, ba_pim: pim },
};
