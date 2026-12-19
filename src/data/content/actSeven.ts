import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { at, hook, killed, type Marks } from './kit';
import type { RegionContent } from './types';
import { CALLIS_PACKET, CALLIS_QUAY_X } from '../../world/morrow';
import { LONG_QUIET, STAIR, STAIR_FOLD, STAIR_LANDING } from '../../world/serra';
import { DELIA_LOOK } from './actSixB';

// LANDFALL, the main story's seventh act (docs/STORY_PLAN.md, "Act VII. Landfall, as built"), its opening. The
// story comes to Serra (docs/CONTINENT3.md), and the dragon is awake from the first hour.
//
//   LIII  Stair (storyStair): Delia sends for you in Callis: Anna Ruys will sail the Fair Return south, the first master
//         who will since the cloud sat down over Ambry. Sennet, Ilse Blewitt's star-counter, an old elf who came down
//         in the Scarth sixty years ago, wants the other berth. At Stair the quay is full of people trying to get on.
//         You take Anna's word to Gerrit Daal, the reeve, at the foot of the stair, and the Old Mother comes over the
//         chalk at rooftop height. The fish market and the chapel tower go down in the wind of her; her brood come
//         behind her and burn the strand. Wend, a Sallow ranger, has the time for one more trip: Piet Hoek, a Corvo
//         clerk under the packet office's fallen beam with the bank's ledgers, or Moll Tarrow, who won't leave her
//         net loft. Flag stairCarried = 'piet' | 'moll'. (Wend gets Moll's grandson Kit out either way, and the
//         ledgers come out either way: Piet pushes the sack out under the beam.)
//   LIV   The Light Going South (storyLight): the fold on the down above Stair. Gerrit counts who got out, Piet or Moll
//         says what they've lost, Sennet stands away from the fire facing east. After dark a second light crosses the
//         sky and comes down slow on the east down. Wend: "That isn't her." The brood go up to it.
//
// Staged: the Old Mother's pass (game/DragonPass.ts, begun low over you) and the light coming down (game/SkyLight.ts).
// Stair is whole for everyone else: the fires, the fallen roofs and the brood are this chapter's, seen only by you.
// Cast: Anna Ruys (content/packet.ts), Sennet, Gerrit Daal, Wend, Piet Hoek, Moll and Kit Tarrow; Griet and Jos Vander
// on the quay.

const STAIR_Q = 'storyStair', LIGHT = 'storyLight';
const ACT = 'Landfall';

const SX = STAIR.x, LOW = STAIR_LANDING.y, HIGH = LOW + 8;
/** The strand's square at the foot of the stair (world/sites.ts buildStair: SHORE 4850, FACE 4875). */
const FOOT = { x: SX + 1.5, z: 4871.5 };
/** The top of the stair, on the down, where the high street begins. */
const TOP = { x: SX + 0.5, z: 4894.5 };
/** The packet office (blue plaster, its door on the square's east side) and Moll's loft on the strand, west. */
const OFFICE = { x: SX + 3.6, z: 4868.5 };
const LOFT = { x: SX - 25.5, z: 4854.5 };
const F = STAIR_FOLD;

const st = (g: GameApi) => at(g, STAIR_Q);
const lt = (g: GameApi) => at(g, LIGHT);
const carried = (g: GameApi) => g.flag('stairCarried') as 'piet' | 'moll' | undefined;
const elf = (g: GameApi) => g.race?.() === 'elf';
/** Night on the realm clock: the light comes after dark. */
const dark = (g: GameApi) => { const h = g.compHour(); return h >= 20.5 || h < 4.5; };
/** Whoever you carried out, at the fold. */
const survivor = (g: GameApi) => (carried(g) === 'piet' ? 'a7_survivor' : 'a7_survivor_m');

/** Whoever walks with you, a line each when it matters (the scene skips it with nobody beside you). */
function comp(g: GameApi, lines: Partial<Record<'wenna' | 'ottilie' | 'tam' | 'wat', string>>): string {
  const c = g.compActive() as keyof typeof lines | null;
  return (c && lines[c]) || '';
}

// ---------------------------------------------------------------- Looks

export const SENNET: Appearance = { race: 'elf', marks: '#9ee0ee', skin: '#e8dcd0', hair: '#f2f2f4', hairStyle: 16, eyes: '#9ee0ee', tunic: '#3a4250', trim: '#9aa8b8', shirt: '#d8d4cc', trousers: '#2a2e36', boots: '#2a2420', cape: '#4a5262', build: 0.92, age: 0.8 } as Appearance;
export const WEND: Appearance = { race: 'elf', skin: '#d6bcc4', hair: '#2a3446', hairStyle: 17, eyes: '#c8e4a0', tunic: '#3e4a2e', trim: '#8a7a4a', trousers: '#2e3424', boots: '#3a2e22', cape: '#4a5a34', frame: 'f', lashes: true, build: 0.96, age: 0.35, held: 'bow' } as Appearance;
export const GERRIT: Appearance = { skin: '#d8a882', hair: '#8a7a68', hairStyle: 1, facial: 2, eyes: '#4a5a6a', tunic: '#5a4a3a', trim: '#c8b070', trousers: '#2a2a30', boots: '#2a2018', hat: 'cap', hatColor: '#3a3028', build: 1.06, age: 0.6 } as Appearance;
export const PIET: Appearance = { skin: '#e8c4a0', hair: '#3a2a1e', hairStyle: 2, eyes: '#5a4a3a', tunic: '#1e2232', trim: '#8a1e1e', shirt: '#e8e2d4', trousers: '#1e1e26', boots: '#1a1612', build: 0.9, age: 0.3 } as Appearance;
export const MOLL: Appearance = { skin: '#d8a882', hair: '#d8d4cc', hairStyle: 6, eyes: '#4a3a2a', tunic: '#5a3a3a', trim: '#8a7a5a', trousers: '#3a3028', boots: '#2a2018', frame: 'f', build: 0.9, age: 0.85 } as Appearance;
export const KIT: Appearance = { skin: '#d8a882', hair: '#6a4a2a', hairStyle: 1, eyes: '#4a5a6a', tunic: '#3a5a7a', trim: '#d8cdb0', trousers: '#3a3028', boots: '#2a2018', build: 0.62, age: 0.1 } as Appearance;
const GRIET: Appearance = { skin: '#e0b898', hair: '#a86a3a', hairStyle: 5, eyes: '#4a5a6a', tunic: '#6a3a2a', trim: '#d8cdb0', trousers: '#3a3028', boots: '#2a2018', frame: 'f', build: 0.98, age: 0.4 } as Appearance;
const JOS: Appearance = { skin: '#c89070', hair: '#2a1e16', hairStyle: 3, facial: 1, eyes: '#3a3020', tunic: '#3a4a5a', trim: '#8a8070', trousers: '#2a2a30', boots: '#1e1a16', build: 1.12, age: 0.45 } as Appearance;

// ================================================================ LIII. STAIR

/** Delia on the Callis quay, seeing you off: what she'd have written, said to your face instead. */
const deliaQuay: DialogueTree = {
  start: () => 'd1',
  nodes: {
    d1: { text: 'Anna Ruys will sail. The first master who will since that cloud sat down. I\'ve paid your berth.', next: 'd2' },
    d2: { text: 'I can\'t come. With Hilda and Joan both south, somebody has to sit in the house and sign things. It\'s what I\'m good at.', next: 'd3' },
    d3: { text: 'Joan found a salt boat at the Keys whose master owed her money. She wrote one line from it.', next: 'd4' },
    d4: {
      text: '"Hilda is in Ambry and won\'t see me." Nothing since.',
      options: [
        { text: 'I\'ll find them.', next: 'd5' },
        { text: 'Who\'s the old man by the packet?', next: 'd6' },
      ],
    },
    d5: { text: 'If Hilda\'s in trouble she won\'t say so. If Joan\'s in trouble she\'ll be arguing with it. Listen for the argument.', effect: (g) => g.setFlag('a7tD', 1) },
    d6: { text: 'He wants the other berth. Anna doesn\'t like the look of him. I do.', next: 'd4' },
  },
};

// Anna Ruys on the Callis quay, with the chapter in hand
const ruysCallis: Record<string, DNode> = {
  a7r1: { text: 'Harrowgate\'s. Delia paid your berth this morning, and paid it again when I told her what the sea\'s been like.', next: 'a7r2' },
  a7r2: {
    text: 'There\'s an old man been on my quay since first light who wants the other berth. I sail on the tide whether he\'s aboard or not.',
    options: [
      { text: 'Why sail now, when nobody else will?', next: 'a7r3' },
      { text: 'Who is he?', next: 'a7r5' },
      { text: 'Cast off.', next: 'a7r6' },
      { text: 'Not yet.' },
    ],
  },
  a7r3: { text: 'I\'ve a hold full of Callis grain bought on credit, and the Corvo want paying in Ambry by the month\'s end.', next: 'a7r4' },
  a7r4: { text: 'The sea doesn\'t frighten me. A bank letter does. That\'s the whole of my courage.', next: 'a7r2' },
  a7r5: { text: 'Calls himself Sennet. Says he counts stars for a living, up north. He paid in old Charter silver and didn\'t haggle. I don\'t trust a man who doesn\'t haggle.', next: 'a7r2' },
  a7r6: {
    text: (g) => (g.level('melee') < 90 ? 'Not you. Not yet. Serra eats people who are still learning, and I don\'t sail back for bodies. Come back when you\'ve stopped growing.' : 'Stow your kit and keep out of the cook\'s way. Three days, if the cloud lets us.'),
    effect: (g) => { if (g.level('melee') < 90) return; g.setStage(STAIR_Q, 'quay'); g.crossLand('serra'); },
  },
};

// Sennet on the Callis quay
const sennetCallis: DialogueTree = {
  start: () => 's1',
  nodes: {
    s1: { text: (g) => (elf(g) ? 'Sennet. You\'ll have had the stares as well, then. I count stars for Ilse Blewitt at Scarth Watch. Thirty-one years.' : 'Sennet. I count stars for Ilse Blewitt at Scarth Watch. Thirty-one years. Falling ones, mostly.'), next: 's2' },
    s2: { text: 'Since spring there\'s been a light south of here that moves against the stars. Slowly. A little bigger in the glass every night.', next: 's3' },
    s3: {
      text: 'Ilse says it\'s a comet. Comets don\'t stop. This one stopped, over Serra, three weeks ago.',
      options: [
        { text: 'And you want to see it for yourself.', next: 's4' },
        { text: 'Where are you from, Sennet?', next: 's5' },
        { text: 'Safe crossing, then.' },
      ],
    },
    s4: { text: 'I want to be there when it comes down. I\'m too old to wait for a letter about it.' },
    s5: { text: (g) => (elf(g) ? 'Same as you, I expect. A star fall, and a farmer who found me in the heather and didn\'t know what to do with me. Above Kelderby, in my case.' : 'Ilse\'s book says a star fall on the Scarth, sixty years ago. A shepherd found me in the heather above Kelderby. I don\'t remember coming down.'), next: 's6' },
    s6: { text: 'There are a few dozen of us in the Counties and Morrow. Star folk, people say.', next: 's7' },
    s7: { text: 'None of us knows where we came from. That\'s rather the point of the trip.' },
  },
};

// Anna Ruys at Stair: the quay
const ruysStair: Record<string, DNode> = {
  a7q1: { text: 'Forty. I\'ve room for forty, and that\'s with them standing. Tell Gerrit Daal. Tell him I sail at noon.' },
  a7q2: { text: 'I stood out to sea with sixty aboard and came back for more, because I\'m a fool. Gerrit\'s up on the down with the rest. Go up to them.' },
};

// Gerrit Daal at the foot of the stair, before she comes
const gerritTree: DialogueTree = {
  start: (g) => (st(g) === 'reeve' ? 'g1' : st(g) === 'fire' ? 'g6' : 'g8'),
  nodes: {
    g1: { text: 'Forty? She said forty?', next: 'g2' },
    g2: { text: 'I\'ve four hundred and six on this strand. I counted them twice. Half of them came in off the coast farms when the bells started.', next: 'g3' },
    g3: { text: 'They\'ve been ringing for her every night for a month. She goes over, the crows come after, and somebody\'s roof burns.', next: 'g4' },
    g4: { text: 'Forty means I choose. I\'m a herring reeve. I count crans. I don\'t choose which children go on a boat.', next: 'g5' },
    g5: { text: 'Give me an hour with the list. If she\'ll wait an hour, I can be fair about it.', effect: (g) => g.setStage(STAIR_Q, 'mother') },
    g6: { text: 'Get them off the strand! The crows go for whatever moves!' },
    g8: { text: 'Up. Everyone up. Don\'t stop on the stair.' },
  },
};

// She comes over (played where you stand, in Gerrit's voice for his lines)
const fall: DialogueTree = {
  start: () => 'f1',
  nodes: {
    f1: { speaker: 'narrator', text: 'She comes over the chalk at the height of the chapel\'s weathercock, and the light goes brown.', next: 'f1b' },
    f1b: { speaker: 'narrator', text: 'The wind of her wings comes down the stair like a wave up a slipway.', next: 'f2' },
    f2: { speaker: 'narrator', text: 'The fish market\'s roof lifts off its posts in one piece and comes down across the strand.', next: 'f2b' },
    f2b: { speaker: 'narrator', text: 'At the top of the town, the chapel tower leans out over the edge, slowly, and goes.', next: 'f3' },
    f3: { speaker: 'narrator', text: 'She doesn\'t look down. She goes out over the harbour, and the Fair Return heels over at her moorings as the shadow crosses her.', next: 'f4' },
    f4: { speaker: 'narrator', text: 'Behind her, lower and faster, come the others. Smaller, each the size of a cart horse, with fire at the mouth.', next: 'f5' },
    f5: { text: 'Crows. Her crows! Off the strand, all of you, up the stair.', effect: (g) => g.setStage(STAIR_Q, 'fire') },
  },
};

// Wend at the foot of the stair, once the brood are off the strand
const wendStair: DialogueTree = {
  start: (g) => (st(g) === 'carry' ? 'w1' : 'w5'),
  nodes: {
    w1: { text: 'You can fight. Good. Listen.', next: 'w2' },
    w2: { text: 'Two left on the strand. A clerk under a beam at the packet office. An old woman in a net loft along the front, who won\'t come out.', next: 'w3' },
    w3: { text: 'Her boy\'s in there with her. I\'ll get the boy. These roofs have one more trip in them. You get one of the others.', next: 'w4' },
    w4: { text: 'Don\'t stand there working it out. Whichever you reach first.', effect: (g) => g.setFlag('a7tW', 1) },
    w5: { text: 'Up the stair. I\'m behind you.' },
  },
};

// Piet Hoek under the beam
const pietTree: DialogueTree = {
  start: (g) => (st(g) === 'carry' ? 'p1' : 'p9'),
  nodes: {
    p1: { text: 'My arm\'s under it. It isn\'t broken. I don\'t think it\'s broken.', next: 'p2' },
    p2: { text: 'The sack. Take the sack, never mind me. It\'s the Corvo\'s books for the whole Shingle Coast. Every boat in Stair is in it.', next: 'p3' },
    p3: {
      text: 'Please. I\'m the only one who knows what\'s in it.',
      options: [
        { text: '(Put your back under the beam and lift)', next: 'p4' },
        { text: '(Leave him and run for the net loft)', next: 'p_go' },
      ],
    },
    p4: { speaker: 'narrator', text: 'The beam comes up off the sill a hand\'s width. He gets his arm out, and the sack after it.', next: 'p4b' },
    p4b: { speaker: 'narrator', text: 'You go across the square with him under one arm and the sack under the other.', next: 'p5' },
    p5: { speaker: 'narrator', text: 'Behind you, along the strand, the net loft\'s roof comes down into the street. Nobody comes out of it.', next: 'p6' },
    p6: { speaker: 'narrator', text: 'Wend comes out of the smoke at the foot of the stair with a boy over her shoulder, kicking.', effect: (g) => { g.setFlag('stairCarried', 'piet'); g.setStage(STAIR_Q, 'up'); } },
    p_go: { text: 'Go. Go on. Take the sack at least—' },
    p9: { text: 'Thank you. I keep saying it. I\'ll stop.' },
  },
};

// Moll Tarrow in the door of her loft
const mollTree: DialogueTree = {
  start: (g) => (st(g) === 'carry' ? 'm1' : 'm9'),
  nodes: {
    m1: { text: 'Forty years of nets in there. Forty years. I\'m not leaving them to a crow.', next: 'm2' },
    m2: { text: 'My Kit\'s gone for water. He\'ll be back with it. We\'ll put it out ourselves.', next: 'm3' },
    m3: {
      text: 'Don\'t you look at me like that. I\'ve buried a husband off this strand.',
      options: [
        { text: '(Pick her up and carry her)', next: 'm4' },
        { text: '(Leave her and run for the packet office)', next: 'm_go' },
      ],
    },
    m4: { speaker: 'narrator', text: 'She weighs nothing, and she hits you the whole way across the square.', next: 'm4b' },
    m4b: { speaker: 'narrator', text: 'At the foot of the stair Wend is waiting with Kit over her shoulder, and Moll stops hitting you.', next: 'm5' },
    m5: { speaker: 'narrator', text: 'When you look back, the packet office is burning. The clerk pushed his sack out under the beam as far as his arm would go. It\'s lying on the cobbles.', next: 'm6' },
    m6: { speaker: 'narrator', text: 'Wend goes back for it. Not for him. There isn\'t any going back for him now.', effect: (g) => { g.setFlag('stairCarried', 'moll'); g.setStage(STAIR_Q, 'up'); } },
    m_go: { text: 'Go on, then! I\'ve been left by better!' },
    m9: { text: 'You carried me down a stair. Up a stair. Whichever. Nobody\'s carried me since my wedding, and he dropped me.' },
  },
};

// ================================================================ LIV. THE LIGHT GOING SOUTH

const gerritFold: DialogueTree = {
  start: () => 'gf1',
  nodes: {
    gf1: { text: 'Two hundred and eleven came up the stair. Anna Ruys took sixty off the quay and stood out to sea. She says she\'ll be back.', next: 'gf2' },
    gf2: { text: 'That leaves a hundred and thirty-five I can\'t find. That isn\'t the same as dead. I don\'t write dead till I\'ve looked.', next: 'gf3' },
    gf3: {
      text: 'I\'ll look in the morning. If the crows let me.',
      options: [
        { text: 'Why does she come over Stair at all?', next: 'gf4' },
        { text: 'Where will they all go?', next: 'gf6' },
        { text: 'I\'ll help you look.', next: 'gf7' },
      ],
    },
    gf4: { text: 'She doesn\'t come for Stair. She goes out to sea and back, most nights, like she\'s looking for something. We\'re just under the way.', next: 'gf5' },
    gf5: { text: 'She slept under Ambry three hundred years, and everyone up there knew it and kept their mouths shut. Now she\'s up. Ask Ambry why.', next: 'gf3' },
    gf6: { text: 'Ambry, the ones with family. The rest stay on the down till we can go back down. Herring don\'t care whose town burned.', next: 'gf3' },
    gf7: { text: 'You\'ll be off south with the Sallow and the old man. I saw how she looked at you. Go on. I\'ve done this before.', effect: (g) => g.setFlag('a7tG', 1) },
  },
};

const survivorFold: DialogueTree = {
  start: (g) => (carried(g) === 'piet' ? 'pf1' : 'mf1'),
  nodes: {
    pf1: { text: 'They strapped my arm. It is broken, after all. I\'m glad. I\'d hate to have made a fuss about nothing.', next: 'pf2' },
    pf2: { text: 'I\'m a clerk. I know what I am. But I\'ve looked at the last quarter in that sack, and something\'s very wrong with it.', next: 'pf3' },
    pf3: { text: 'Every loan the Corvo had on this coast was called in the same week. Not by us at Stair. From Ambry.', next: 'pf3b' },
    pf3b: { text: 'I wrote the letters myself, and nobody told me why.', next: 'pf4' },
    pf4: { text: 'When we\'re somewhere with a table I\'ll show you. You should see it written down. It looks worse written down.', effect: (g) => g.setFlag('a7tP', 1) },
    mf1: { text: 'Look at him. Kit. Sleeping like he\'s at home. I\'ve never been so cross with anybody I love.', next: 'mf2' },
    mf2: { text: 'The Sallow girl has the clerk\'s sack. She won\'t open it. Says it isn\'t hers. Fancy that, in a bank\'s book.', next: 'mf3' },
    mf3: { text: 'He was a nice boy, that clerk. Piet. He used to bring the boats their notices himself instead of sending them. So he\'d be there when they read them.', next: 'mf4' },
    mf4: { text: 'Forty years of nets. I\'ll knot more. Go and talk to the old man. He hasn\'t sat down since we got here.', effect: (g) => g.setFlag('a7tP', 1) },
  },
};

const sennetFold: DialogueTree = {
  start: (g) => (lt(g) === 'dusk' ? 'sf1' : 'sf8'),
  nodes: {
    sf1: { text: 'It\'ll come tonight. I worked it out on the boat.', next: 'sf2' },
    sf2: { text: 'I\'m hardly ever wrong about where a light will be. I\'m often wrong about what it is.', next: 'sf3' },
    sf3: {
      text: (g) => (elf(g) ? 'You\'re wondering if you feel anything. Nobody feels anything. That\'s a story people tell about us.' : 'You\'re wondering why an old man came all this way to look at the sky. So am I.'),
      options: [
        { text: 'What do you think it is?', next: 'sf4' },
        { text: 'Did you see the dragon from the stair?', next: 'sf6' },
        { text: 'I\'ll wait with you.', next: 'sf7' },
      ],
    },
    sf4: { text: 'Thirty-one years I\'ve gone out to every fall first, before Ilse. Every time I tell myself it\'s for the count.', next: 'sf5' },
    sf5: { text: 'It isn\'t for the count. I go out first in case one of them is somebody looking for me. None of them ever is.', next: 'sf3' },
    sf6: { text: 'From the top. She went out past the harbour mouth and turned, wide, the way a ship goes about. Then home, south. She knew exactly where she was going.', next: 'sf3' },
    sf7: { text: 'Then stand on my left. I don\'t hear so well on the right any more.', effect: (g) => g.setFlag('a7tS', 1) },
    sf8: { text: 'Not now. Please.' },
  },
};

const wendFold: DialogueTree = {
  start: (g) => (lt(g) === 'sleep' || lt(g) === 'done' ? 'wf5' : 'wf1'),
  nodes: {
    wf1: { text: 'Wend. Of the Sallows, out of the wood west of here. You\'ll have heard of us, or you won\'t. Either does.', next: 'wf2' },
    wf2: {
      text: 'I was on the down when the bells started. I came down when I saw the packet in.',
      options: [
        { text: 'Why were you watching the packet?', next: 'wf3' },
        { text: 'Thank you for Kit.', next: 'wf4' },
      ],
    },
    wf3: { text: 'I watch a lot of things. Ask me something else.', next: 'wf2' },
    wf4: { text: 'He bit me. Twice. He\'ll do well.' },
    wf5: { text: 'First light. Sleep if you can.' },
  },
};

// ================================================================ Quests

const QUESTS: Record<string, QuestDef> = {
  [STAIR_Q]: {
    id: STAIR_Q, name: 'Stair', story: { chapter: 53, title: 'Stair', act: ACT }, next: [LIGHT, 'fold'],
    notes: (g, s) => {
      if (s === 'letter') return 'Delia Harrowgate has sent for me: Anna Ruys will sail the Fair Return south to Stair, the first packet in months, and Delia has paid my berth. Hilda is in Ambry, and Joan has gone after her.';
      if (s === 'quay') return 'The Fair Return is in at Stair, on Serra\'s Shingle Coast. The quay is full of people trying to get on, not off.';
      if (s === 'reeve') return 'Anna Ruys will take forty off the quay. Gerrit Daal, the reeve, is at the foot of the stair.';
      if (s === 'mother') return 'Gerrit Daal has four hundred and six people on the strand, and room on the packet for forty.';
      if (s === 'fire') return 'The Old Mother came over Stair at rooftop height. Her brood came after her, and the strand is burning.';
      if (s === 'carry') return 'Two people are still on the strand, and the roofs have one more trip in them: a Corvo clerk under a beam at the packet office, and an old woman in her net loft.';
      if (s === 'up') return 'Wend, a Sallow ranger, is taking the ones who got out up the stair to the top of the town.';
      return carried(g) === 'piet' ? 'Stair burned. I got Piet Hoek, a Corvo clerk, and the bank\'s books out from under a beam. Moll Tarrow died in her net loft. Wend got her grandson Kit out.'
        : 'Stair burned. I carried Moll Tarrow out of her net loft, and Wend got her grandson Kit. The Corvo clerk, Piet Hoek, died under a beam; his sack of the bank\'s books came out.';
    },
    objectives: (g, s) => {
      if (s === 'letter') return [{ text: 'Meet Delia Harrowgate on the Callis quay', marker: 'a7_delia', done: !!g.flag('a7tD') }, { text: 'Sail with Anna Ruys', marker: 'ruys_callis' }];
      if (s === 'quay') return [{ text: 'Get off the Fair Return at Stair', marker: 'ruys_stair' }];
      if (s === 'reeve') return [{ text: 'Take Anna\'s word to Gerrit Daal at the foot of the stair', marker: 'a7_gerrit' }];
      if (s === 'mother') return [{ text: 'Stay with Gerrit at the foot of the stair', marker: 'a7_gerrit' }];
      if (s === 'fire') return [{ text: `Drive the brood off the strand (${Math.min(4, killed(g, 'a7Brood'))}/4)` }];
      if (s === 'carry') return [{ text: 'Talk to Wend at the foot of the stair', marker: 'a7_wend', done: !!g.flag('a7tW') }, { text: 'Get one of them out: the clerk at the packet office, or the old woman in her net loft' }];
      if (s === 'up') return [{ text: 'Go up the stair to the top of the town', marker: 'a7_wend_top' }];
      return [];
    },
    marks: (g, s): Marks => {
      if (s === 'letter') return g.flag('a7tD') ? { ruys_callis: '!' } : { a7_delia: '!' };
      if (s === 'reeve' || s === 'mother') return { a7_gerrit: '!' };
      if (s === 'carry') return { a7_wend: '!', a7_piet: '?', a7_moll: '?' };
      if (s === 'up') return { a7_wend_top: '?' };
      return {};
    },
    advance: (g, s) => {
      // (off the packet at Stair however you came: a berth of your own on the Fair Return counts)
      if ((s === 'letter' || s === 'quay') && g.compNear(STAIR_LANDING.x, STAIR_LANDING.z, 40)) return s === 'letter' ? 'quay' : null;
      if (s === 'fire' && killed(g, 'a7Brood') >= 4) return 'carry';
      return null;
    },
    walk: {
      cast: ['a7_delia', 'ruys_callis', 'a7_sennet_callis', 'a7_gerrit', 'a7_wend', 'a7_piet', 'a7_moll'],
      auto: { quay: 'reeve', mother: 'fire', fire: 'carry', up: 'done' },
      from: { quests: { storyCamp6: 'done', [STAIR_Q]: 'letter' } },
    },
  },
  [LIGHT]: {
    id: LIGHT, name: 'The Light Going South', story: { chapter: 54, title: 'The Light Going South', act: ACT }, next: ['storyLanding', 'walk'],
    notes: (_g, s) => {
      if (s === 'fold') return 'The ones who got out of Stair are camped at the fold on the down, by the Ambry road.';
      if (s === 'dusk') return 'The fold on the down above Stair, at dusk. Gerrit Daal is counting. Sennet is standing away from the fire, facing east.';
      if (s === 'night') return 'Sennet says something will come down out of the sky tonight. He worked it out on the boat.';
      if (s === 'sleep') return 'A second light crossed the sky after dark and came down on the east down. It wasn\'t the dragon. Her brood went up to it.';
      return 'A light came down out of the night sky onto the east down above Stair. In the morning there was white steam standing up off the down, and the brood circling it. Wend means to go and look, and Sennet won\'t be left behind.';
    },
    objectives: (g, s) => {
      if (s === 'fold') return [{ text: 'Go up to the fold on the down, by the Ambry road', marker: 'a7Fold' }];
      if (s === 'dusk') return [
        { text: 'Talk to Gerrit Daal', marker: 'a7_gerrit_fold', done: !!g.flag('a7tG') },
        { text: carried(g) === 'piet' ? 'Talk to Piet Hoek' : 'Talk to Moll Tarrow', marker: survivor(g), done: !!g.flag('a7tP') },
        { text: 'Talk to Sennet', marker: 'a7_sennet_fold', done: !!g.flag('a7tS') },
      ];
      if (s === 'night') return [{ text: dark(g) ? 'Wait with Sennet' : 'Wait at the fold for nightfall', marker: 'a7_sennet_fold' }];
      if (s === 'sleep') return [{ text: 'Sleep at the fold', marker: 'a7Sleep' }];
      return [];
    },
    marks: (g, s): Marks => (s === 'dusk' ? {
      ...(g.flag('a7tG') ? {} : { a7_gerrit_fold: '?' as const }),
      ...(g.flag('a7tP') ? {} : { [survivor(g)]: '?' as const }),
      ...(g.flag('a7tS') ? {} : { a7_sennet_fold: '?' as const }),
    } : {}),
    advance: (g, s) => {
      if (s === 'fold' && g.compNear(F.x, F.z, 12)) return 'dusk';
      if (s === 'dusk' && g.flag('a7tG') && g.flag('a7tP') && g.flag('a7tS')) return 'night';
      return null;
    },
    walk: {
      cast: ['a7_gerrit_fold', 'a7_survivor', 'a7_sennet_fold', 'a7_wend_fold'],
      auto: { fold: 'dusk', night: 'sleep' },
      from: { quests: { storyCamp6: 'done', [STAIR_Q]: 'done', [LIGHT]: 'fold' }, flags: { stairCarried: 'moll' } },
    },
  },
};

// ================================================================ The people, where the chapter wants them

const onQuay = (g: GameApi) => st(g) === 'quay';
const onStrand = (g: GameApi) => ['reeve', 'mother', 'fire', 'carry'].includes(st(g) ?? '');
const atTop = (g: GameApi) => st(g) === 'up';
const atFold = (g: GameApi) => ['dusk', 'night', 'sleep'].includes(lt(g) ?? '');
/** On fire, or fallen: from the moment she goes over until the act moves on from Stair. */
const burning = (g: GameApi) => ['fire', 'carry', 'up'].includes(st(g) ?? '');
const burnt = (g: GameApi) => burning(g) || !!lt(g);

const npc = (id: string, name: string, title: string, look: Appearance, x: number, z: number, face: [number, number], when: (g: GameApi) => boolean, anim: 'idle' | 'talk' | 'crouch' = 'idle', land: 'serra' | 'morrow' = 'serra') =>
  ({ land, id, name, title, look, schedule: [{ from: 0, to: 24, at: [x, z] as [number, number], face, anim }], barks: [] as string[], when });

export const ACT_SEVEN: RegionContent = {
  id: 'actSeven',
  npcs: [
    // Callis
    npc('a7_delia', 'Delia Harrowgate', 'Harrowgate & Daughters', DELIA_LOOK as Appearance, CALLIS_QUAY_X - 6.5, CALLIS_PACKET.z - 4.0, [CALLIS_QUAY_X, CALLIS_PACKET.z - 4.5], (g) => st(g) === 'letter', 'idle', 'morrow'),
    npc('a7_sennet_callis', 'Sennet', 'Star-counter, Scarth Watch', SENNET, CALLIS_QUAY_X - 4.0, CALLIS_PACKET.z - 0.5, [CALLIS_QUAY_X + 2, CALLIS_PACKET.z - 4.5], (g) => st(g) === 'letter', 'idle', 'morrow'),
    // Stair: the quay
    npc('a7_sennet', 'Sennet', 'Star-counter, Scarth Watch', SENNET, SX - 2.5, 4829.5, [SX, 4860], (g) => onQuay(g) || onStrand(g)),
    npc('a7_griet', 'Griet Vander', 'Of Stair', GRIET, SX + 1.5, 4831.5, [SX + 3, 4827.5], onQuay),
    npc('a7_jos', 'Jos Vander', 'Herring fisher', JOS, SX - 1.5, 4834.5, [SX + 3, 4827.5], onQuay),
    // the strand
    npc('a7_gerrit', 'Gerrit Daal', 'Reeve of Stair', GERRIT, FOOT.x, FOOT.z, [SX, 4860], (g) => st(g) === 'reeve' || st(g) === 'mother'),
    npc('a7_wend', 'Wend', 'A Sallow ranger', WEND, SX - 1.5, 4873.0, [SX, 4860], (g) => st(g) === 'carry'),
    npc('a7_piet', 'Piet Hoek', 'Clerk to the Corvo bank, Stair', PIET, OFFICE.x - 1.2, OFFICE.z, [OFFICE.x, OFFICE.z], (g) => st(g) === 'carry', 'crouch'),
    npc('a7_moll', 'Moll Tarrow', 'Netmaker', MOLL, LOFT.x, LOFT.z, [LOFT.x, LOFT.z - 4], (g) => st(g) === 'carry'),
    // the top of the town
    npc('a7_wend_top', 'Wend', 'A Sallow ranger', WEND, TOP.x + 3, TOP.z + 3, [TOP.x, TOP.z - 30], atTop),
    npc('a7_sennet_top', 'Sennet', 'Star-counter, Scarth Watch', SENNET, TOP.x - 3, TOP.z + 2, [TOP.x, TOP.z - 30], atTop),
    npc('a7_piet_top', 'Piet Hoek', 'Clerk to the Corvo bank, Stair', PIET, TOP.x, TOP.z + 5, [TOP.x, TOP.z - 30], (g) => atTop(g) && carried(g) === 'piet', 'crouch'),
    npc('a7_moll_top', 'Moll Tarrow', 'Netmaker', MOLL, TOP.x, TOP.z + 5, [TOP.x, TOP.z - 30], (g) => atTop(g) && carried(g) === 'moll', 'crouch'),
    npc('a7_kit_top', 'Kit Tarrow', 'Moll\'s grandson', KIT, TOP.x + 1.4, TOP.z + 5.6, [TOP.x, TOP.z - 30], atTop),
    // the fold on the down
    npc('a7_gerrit_fold', 'Gerrit Daal', 'Reeve of Stair', GERRIT, F.x + 2.5, F.z - 2, [F.x, F.z], atFold),
    npc('a7_survivor', 'Piet Hoek', 'Clerk to the Corvo bank, Stair', PIET, F.x - 2.6, F.z + 1.8, [F.x, F.z], (g) => atFold(g) && carried(g) === 'piet', 'crouch'),
    npc('a7_survivor_m', 'Moll Tarrow', 'Netmaker', MOLL, F.x - 2.6, F.z + 1.8, [F.x, F.z], (g) => atFold(g) && carried(g) === 'moll', 'crouch'),
    npc('a7_kit_fold', 'Kit Tarrow', 'Moll\'s grandson', KIT, F.x - 3.2, F.z + 3.6, [F.x, F.z], atFold, 'crouch'),
    npc('a7_sennet_fold', 'Sennet', 'Star-counter, Scarth Watch', SENNET, F.x + 9, F.z - 4, [LONG_QUIET.x, LONG_QUIET.z], atFold),
    npc('a7_wend_fold', 'Wend', 'A Sallow ranger', WEND, F.x + 1.5, F.z + 3.2, [F.x, F.z], atFold),
    npc('a7_griet_fold', 'Griet Vander', 'Of Stair', GRIET, F.x - 6.5, F.z - 2.5, [F.x - 3, F.z - 1], atFold, 'crouch'),
    npc('a7_jos_fold', 'Jos Vander', 'Herring fisher', JOS, F.x - 5.0, F.z - 4.5, [F.x - 3, F.z - 1], atFold),
  ],
  dialogue: {
    a7_delia: deliaQuay,
    a7_sennet_callis: sennetCallis,
    a7_sennet: { start: () => 'x', nodes: { x: { text: (g) => (st(g) === 'quay' ? 'Listen to the bells up on the top. Those aren\'t for a fire.' : 'Go. I\'m slower than I look, and I look slow.') } } },
    a7_griet: { start: () => 'x', nodes: { x: { text: 'Take the children. Just the children. I\'ll pay her in herring till I die.' } } },
    a7_jos: { start: () => 'x', nodes: { x: { text: 'The reeve\'s at the foot of the stair, counting heads. Counting. Like it\'s market day.' } } },
    a7_gerrit: gerritTree,
    a7_fall: fall,
    a7_wend: wendStair,
    a7_piet: pietTree,
    a7_moll: mollTree,
    a7_wend_top: { start: () => 'x', nodes: { x: { text: 'The ones who got out are going up to the fold on the down, by the Ambry road. Go with them. I\'ll find you there.' } } },
    a7_sennet_top: { start: () => 'x', nodes: { x: { text: 'She knew where she was going. That\'s what I keep thinking. She never once looked down.' } } },
    a7_piet_top: { start: () => 'x', nodes: { x: { text: 'That\'s the Corvo\'s year in that sack. Every boat in Stair is in it. Every boat in Stair is on fire.' } } },
    a7_moll_top: { start: () => 'x', nodes: { x: { text: 'Kit, stop crying. You\'ll set me off, and then where will we be.' } } },
    a7_kit_top: { start: () => 'x', nodes: { x: { text: (g) => (carried(g) === 'moll' ? 'Wend got me. She\'s got a bow taller than you.' : 'Where\'s Nan? Wend said Nan was coming after. Where is she?') } } },
    a7_gerrit_fold: gerritFold,
    a7_survivor: survivorFold,
    a7_survivor_m: survivorFold,
    a7_kit_fold: { start: () => 'x', nodes: { x: { text: (g) => (carried(g) === 'moll' ? 'Nan says I\'m not to go near the Sallow. She says that about everyone.' : 'I\'m not crying. It\'s the smoke. Wend says it\'s the smoke.') } } },
    a7_sennet_fold: sennetFold,
    a7_wend_fold: wendFold,
    a7_griet_fold: { start: () => 'x', nodes: { x: { text: 'Anna Ruys got my three off. I watched her go out past the mole. I didn\'t get on. Someone had to watch.' } } },
    a7_jos_fold: { start: () => 'x', nodes: { x: { text: 'The boats are all right. Half of them. Out at the herring when she came, the lucky devils. They\'ll come in to nothing.' } } },
  },
  quests: QUESTS,
  scenes: [
    {
      // The quay: everyone trying to get on
      id: 'a7Quay', land: 'serra', at: [STAIR_LANDING.x, STAIR_LANDING.z + 4], r: 16, when: onQuay,
      beats: [
        { who: 'a7_griet', face: 'ruys_stair', anim: 'talk', say: 'Take the children. Just the children. I\'ll pay you in herring till I die.' },
        { who: 'ruys_stair', face: 'a7_griet', anim: 'talk', say: 'I\'ve room for forty. Forty. Get your reeve and get me a list.' },
        { who: 'a7_jos', face: 'ruys_stair', anim: 'talk', say: 'The reeve\'s at the foot of the stair, counting heads. Counting! Like it\'s market day.' },
        { who: 'a7_sennet', face: [SX, 4900], anim: 'idle', say: 'Listen. The bells on the top of the town. Those aren\'t for a fire.' },
        { who: 'ruys_stair', face: 'you', anim: 'talk', say: 'You. Harrowgate\'s. Tell Gerrit Daal I\'ll take forty and sail at noon, and not an hour after.', effect: (g) => g.setStage(STAIR_Q, 'reeve') },
      ],
    },
    {
      // She comes over (Gerrit's list in his hand)
      id: 'a7Mother', land: 'serra', at: [FOOT.x, FOOT.z], r: 14, when: (g) => st(g) === 'mother',
      beats: [
        { who: 'a7_sennet', to: [FOOT.x - 3, FOOT.z - 3], face: [SX, 4700], anim: 'idle', say: 'Gerrit. Gerrit. Look at the gulls.', effect: (g) => g.dragonOver?.() },
        { who: 'a7_gerrit', face: [SX, 4700], anim: 'idle', say: 'They\'ve all gone down on the water. Every one.', wait: 4 },
        { who: 'a7_sennet', face: [SX, 4950], anim: 'point', say: 'Not that way. Behind us. Over the chalk.', wait: 5 },
        { who: 'a7_gerrit', face: [SX, 4950], anim: 'talk', say: 'Off the street! Under something! Get under something!', wait: 6 },
        { who: 'comp', say: (g) => comp(g, { wenna: 'Down! Get down, there\'s no fighting that!', ottilie: 'She\'s so low. She\'s so low, she can\'t be that low.', tam: 'Oh, no. No, no, no. Not today.', wat: 'Mother of all. Get your head down.' }), wait: 5 },
        { who: 'a7_gerrit', anim: 'idle', wait: 2, effect: (g) => g.playScene('a7_fall', { name: 'Gerrit Daal', title: 'Reeve of Stair', look: GERRIT }) },
      ],
    },
    {
      // The top of the town: what's left, and where she went
      id: 'a7Top', land: 'serra', at: [TOP.x, TOP.z + 2], r: 9, when: atTop,
      beats: [
        { who: 'a7_wend_top', face: [TOP.x, TOP.z - 40], anim: 'point', say: 'There. Out past the harbour mouth. She\'s turning.' },
        { who: 'a7_sennet_top', face: [TOP.x, TOP.z - 40], anim: 'idle', say: 'Wide, the way a ship goes about. And south again. Home.' },
        { who: 'a7_wend_top', face: 'you', anim: 'talk', say: 'To the Hill at Ambry. She slept under it three hundred years. Now she lies on top of it, most nights.' },
        { who: 'a7_piet_top', face: 'you', anim: 'talk', say: 'That\'s the Corvo\'s year in that sack. Every boat in Stair is in it. Every boat in Stair is on fire.' },
        { who: 'a7_moll_top', face: 'a7_kit_top', anim: 'talk', say: 'Kit, stop crying. You\'ll set me off, and then where will we be.' },
        { who: 'comp', say: (g) => comp(g, { wenna: 'I counted the brood. Eleven. I\'ve never wanted to be wrong about a number more.', ottilie: 'The tower came down outwards. Not in. The wind did that. Only the wind.', tam: 'Whoever owes for this town, I hope they\'ve got it in writing.', wat: 'I\'ve seen a town burn before. You don\'t get used to it. You get quicker.' }) },
        { who: 'a7_wend_top', face: 'you', anim: 'talk', say: 'The ones who got out are going up to the fold on the down, by the Ambry road. Go with them. I\'ll find you there.', effect: (g) => g.setStage(STAIR_Q, 'done') },
      ],
    },
    {
      // The light going south
      id: 'a7Light', land: 'serra', at: [F.x + 4, F.z - 2], r: 16, when: (g) => lt(g) === 'night' && dark(g),
      beats: [
        { who: 'a7_sennet_fold', face: [LONG_QUIET.x - 300, LONG_QUIET.z - 200], anim: 'point', say: 'There.', wait: 3, effect: (g) => g.skyLight?.(LONG_QUIET.x, LONG_QUIET.y, LONG_QUIET.z) },
        { who: 'a7_kit_fold', face: [LONG_QUIET.x, LONG_QUIET.z], anim: 'idle', say: 'Is that her? Is she coming back?', wait: 4 },
        { who: 'a7_wend_fold', face: [LONG_QUIET.x, LONG_QUIET.z], anim: 'idle', say: 'No. That isn\'t her. She doesn\'t shine.', wait: 6 },
        { who: 'a7_gerrit_fold', face: [LONG_QUIET.x, LONG_QUIET.z], anim: 'idle', say: 'It\'s slowing. Nothing falling slows like that.', wait: 7 },
        { who: 'comp', say: (g) => comp(g, { wenna: 'It\'s being steered. Look at it. Somebody\'s bringing that in.', ottilie: 'It turned. It turned! Falling things don\'t turn!', tam: 'I\'d give long odds on that not being a comet.', wat: 'That\'s coming down soft. Like a man setting down a sleeping child.' }), wait: 5 },
        { who: 'a7_gerrit_fold', face: [LONG_QUIET.x, LONG_QUIET.z], anim: 'point', say: 'Down. On the east down, past the dew pond.', wait: 5 },
        { who: 'a7_wend_fold', face: [LONG_QUIET.x, LONG_QUIET.z], anim: 'idle', say: 'The crows are going up to it. All of them.', wait: 4 },
        // (Sennet doesn't say a word)
        { who: 'a7_sennet_fold', face: [LONG_QUIET.x, LONG_QUIET.z], anim: 'idle', wait: 6 },
        { who: 'a7_wend_fold', face: 'you', anim: 'talk', say: 'First light. You and me, and him if he can walk. He\'ll walk.', effect: (g) => g.setStage(LIGHT, 'sleep') },
      ],
    },
  ],
  readables: {
    a7Sleep: {
      title: 'The fold on the down',
      body: (g) => `Nobody sleeps much. The fire on the down is the only light for miles, and people keep getting up to look at it, as if it might go out.${carried(g) === 'moll' ? ' Moll Tarrow knots a net out of a coil of somebody else\'s rope, all night, without looking at her hands.' : ' Piet Hoek sleeps sitting up with his good arm through the strap of the sack.'}\n\nSennet sits up facing east and doesn't move. Wend sits by him for an hour and neither of them says anything.\n\nIn the morning there is a column of white steam standing up off the east down, very straight, and the brood are circling it the way gulls circle a boat.`,
      effect: (g) => { if (lt(g) === 'sleep') g.setStage(LIGHT, 'done'); },
    },
  },
  things: [
    { land: 'serra', id: 'a7Fold', x: F.x, z: F.z, label: 'The fold on the down', radius: 3, look: 'none', when: (g) => lt(g) === 'fold' },
    { land: 'serra', id: 'a7Sleep', x: F.x, z: F.z, label: 'Sleep at the fold', radius: 2.6, read: 'a7Sleep', when: (g) => lt(g) === 'sleep' },
  ],
  spawns: [
    // The brood on the strand, spread out along the front so they come at you a few at a time
    { land: 'serra', tag: 'a7Brood', type: 'brood', at: [[SX - 32, 4852.5], [SX - 10, 4853.5], [SX + 16, 4852.5], [SX + 36, 4852.5]], when: (g) => st(g) === 'fire' },
  ],
  pieces: [
    // The strand on fire: the fish market and its fallen roof, the Cran's front, the smokehouses, Moll's loft
    { id: 'a7FireMarket', kind: 'blaze', x: SX + 17.5, z: 4860.5, len: 5, when: burning },
    { id: 'a7MarketRoof', kind: 'rubble', x: SX + 13.5, z: 4852.5, len: 3.5, tint: '#5a5a62', when: burnt },
    { id: 'a7FireCran', kind: 'blaze', x: SX - 16.5, z: 4853.5, len: 2.5, when: burning },
    { id: 'a7FireSmoke1', kind: 'blaze', x: SX - 47.5, z: 4853.5, len: 3, when: burning },
    { id: 'a7FireLoft', kind: 'blaze', x: LOFT.x - 2.5, z: 4853.0, len: 2.5, when: burning },
    { id: 'a7LoftDown', kind: 'rubble', x: LOFT.x - 1, z: 4852.5, len: 2.5, tint: '#6a4a3a', when: (g) => burnt(g) && st(g) !== 'carry' },
    { id: 'a7Beam', kind: 'beam', x: OFFICE.x, z: OFFICE.z, ry: Math.PI / 2, when: (g) => burnt(g) },
    { id: 'a7FireOffice', kind: 'blaze', x: OFFICE.x + 1.6, z: OFFICE.z - 2.4, len: 2.2, when: (g) => burning(g) && st(g) !== 'carry' },
    // The chapel tower, down across the cross street at the top of the town
    { id: 'a7Tower', kind: 'rubble', x: SX + 14.5, z: 4911.5, len: 5, when: burnt },
    { id: 'a7TowerFire', kind: 'blaze', x: SX + 16.5, z: 4912.5, len: 2, when: burning },
    // The fold on the down: the fire, the carts they pulled up the road, bedding for two hundred
    { id: 'a7FoldFire', kind: 'campfire', x: F.x, z: F.z, when: (g) => !!lt(g) && lt(g) !== 'done' },
    { id: 'a7FoldCart', kind: 'wagon', x: F.x - 9, z: F.z + 5, ry: 0.4, tint: '#5a4a3a', when: (g) => !!lt(g) && lt(g) !== 'done' },
    { id: 'a7FoldTent', kind: 'tent', x: F.x - 6, z: F.z - 8, ry: 0.2, tint: '#a89a80', when: (g) => !!lt(g) && lt(g) !== 'done' },
    { id: 'a7FoldTent2', kind: 'tent', x: F.x + 8, z: F.z + 7, ry: -0.5, tint: '#8a7a68', when: (g) => !!lt(g) && lt(g) !== 'done' },
    { id: 'a7FoldRoll1', kind: 'bedroll', x: F.x - 3.5, z: F.z + 3.5, ry: 2.2, tint: '#3a5a7a', when: (g) => !!lt(g) && lt(g) !== 'done' },
    { id: 'a7FoldRoll2', kind: 'bedroll', x: F.x + 3.8, z: F.z + 2.4, ry: -1.4, tint: '#7a3a2e', when: (g) => !!lt(g) && lt(g) !== 'done' },
    { id: 'a7FoldRoll3', kind: 'bedroll', x: F.x - 1.2, z: F.z - 4.2, ry: 0.4, tint: '#6a5a3a', when: (g) => !!lt(g) && lt(g) !== 'done' },
    { id: 'a7FoldBarrels', kind: 'barrels', x: F.x - 8.5, z: F.z + 1.5, ry: 0.6, when: (g) => !!lt(g) && lt(g) !== 'done' },
  ],
  hooks: (D) => {
    hook(D, 'ruys_callis', (g) => (st(g) === 'letter' ? 'a7r1' : undefined), ruysCallis);
    hook(D, 'ruys_stair', (g) => (st(g) === 'quay' || st(g) === 'reeve' ? 'a7q1' : lt(g) === 'fold' || lt(g) === 'dusk' ? 'a7q2' : undefined), ruysStair);
  },
};
