import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, hook, killed, type Marks } from './kit';
import type { RegionContent } from './types';
import { CAREEN, CHAIR, GALLOWS, SMOKE } from '../teeth';

// THE TEETH, off Saltpenny Key (world/morrowLocal.ts TEETH_ISLES, data/teeth.ts, LORE.md "The Teeth"):
// Gallows Key, the Careen, Smoke Key and Ysolde's Chair, where the captains the Table won't sit with lie
// up. Hob Merrick holds Gallows Key and its old Assembly signal fort with the crews the Table cast out
// for taking a Brethren prize.
//
// teethUnpaid, THE UNPAID (Ned Vey): three Brethren ships lost near the Teeth this season. The Table says
//   Merrick. It isn't Merrick taking them: it's the Assembly's revenue cutter, and Merrick's beacon on Smoke
//   Key brings them onto her, lit to her signal. The Assembly is paying him in pardons, one a ship, so his
//   crews (Callis men, every one) can go home. 'gallows' (ask Merrick) -> 'smoke' (the beacon) -> 'merrick'
//   (show him the signal book) -> 'cutter' (her boat lands on Gallows beach; Lieutenant Sabat) -> 'choose'
//   -> 'ned' -> done. Choice teethEnd = 'table' (Merrick goes before the Table; his crews scatter) |
//   'pardon' (the pardons stand; Merrick takes his crews home to Callis, and the Teeth go quiet).
// teethTide, BEFORE THE TIDE (Kester Bligh): the Long Shilling is hauled up on the Careen and the spring
//   tide's in four days. He needs rope from the ropewalk at Gullmouth and timber for wedges.
// teethLights, FALSE LIGHTS (Gert Vosse): she keeps the beacon on Smoke Key and lights it for whoever pays.
//   The Morning Star's figurehead is on the Chair's rocks, her son's name cut in its back. 'figure' ->
//   'gert' -> done. Choice gertLight = 'smashed' (the beacon's glass broken; no more false lights) |
//   'kept' (her trade, and her secret).
// teethRose, THE COMPASS ROSE (Dinah Lowry): Ysolde Gale's rose is cut in the top of the Chair, its four
//   points stones you can press. Gale's log: "North for the sea, west for the dead, south for the wind,
//   east for home." Press them in that order and the middle opens.
// teethClerk, PRIZE CREW (Andreu Sabater): an Assembly customs clerk taken off a prize, in the cell on
//   Gallows Key. Nobody in Callis has paid her ransom. 'joan' -> done (pay Merrick, or the signal book
//   buys her out).
//
// Rewritten 2026-12-11 as one set (side quest bar, the audit's Teeth fold):
// - Gert Vosse is the hand Merrick pays to light Smoke Key. You can meet the cutter's boat, or ask Gert to keep the
//   light dark that night ('dark'); teethBoat = 'dark' when nobody dies on the beach.
// - Andreu Sabater, once out of the cell ('free'), tells you a lieutenant can't pardon anyone (teethPardons = 'false')
//   and owes you a favour (clerkFavour); Merrick hears it, and the 'pardon' ending reads it. On 'pardon' Merrick goes.
// - Before the Tide: the Morning Star's nameboard is in the Careen's driftwood, cut "W.V." on the back. Wilf was
//   Kester's apprentice. Into the Long Shilling's keel, or to Gert. tideBoard = 'keel' | 'gert'.
// - False Lights is read by Merrick and by Gert's own lines afterwards.
// - The Compass Rose is a riddle now ("first the sea, then the dead, then the wind, then home"), and the glass names
//   Uzzell as Gale's mate. Keep it, or give it to Dinah. teethGlass = 'kept' | 'dinah'.

const UNPAID = 'teethUnpaid', TIDE = 'teethTide', LIGHTS = 'teethLights', ROSE = 'teethRose', CLERK = 'teethClerk';
const G = GALLOWS;
/** Where the cutter's boat lands, on Gallows Key's south beach. */
const LANDING: [number, number][] = [[G.x - 3.5, G.z + 32.5], [G.x + 1.5, G.z + 33.5], [G.x + 5.5, G.z + 31.5], [G.x - 6.5, G.z + 30.5]];
/** The Morning Star's figurehead, on the rocks at the foot of the Chair. */
const FIGURE: [number, number] = [CHAIR.x + 9.5, CHAIR.z - 2.5];
/** The rose's four points on the Chair's top, in the order they're pressed: N, W, S, E. */
const ROSE_POINTS: { id: string; at: [number, number]; name: string }[] = [
  { id: 'n', at: [CHAIR.x + 0.5, CHAIR.z - 2.5], name: 'toward the open sea' },
  { id: 'w', at: [CHAIR.x - 2.5, CHAIR.z + 0.5], name: 'toward Gallows Key' },
  { id: 's', at: [CHAIR.x + 0.5, CHAIR.z + 3.5], name: 'toward the wind-bent thorns' },
  { id: 'e', at: [CHAIR.x + 3.5, CHAIR.z + 0.5], name: 'toward Saltpenny' },
];
const _s = (g: GameApi) => (g.flag('teethGlass') === 'dinah'
  ? 'Ysolde Gale\'s spyglass, scratched "Uzzell, see she gets my charts", is Dinah\'s. Uzzell was Gale\'s mate on her last ship.'
  : 'Ysolde Gale\'s spyglass is mine. Scratched by the lens: "Uzzell, see she gets my charts." Uzzell was Gale\'s mate on her last ship.');
const pressed = (g: GameApi) => Number(g.flag('teethRosePressed') ?? 0);
const end = (g: GameApi) => g.flag('teethEnd') as 'table' | 'pardon' | undefined;
/** Merrick has gone: before the Table, or home to Callis on his pardons. */
const merrickGone = (g: GameApi) => end(g) === 'table' || (end(g) === 'pardon' && at(g, UNPAID) === 'done');

const items: ItemDef[] = [
  { id: 'signal_book', name: 'The cutter\'s signal book', kind: 'quest', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'letter', a: '#e8e2d4', b: '#1a1a20' }, desc: 'Assembly revenue signals, in a cover with the two stones on it. One page is dog-eared: a beacon lit twice, then shuttered, then lit. "BRETHREN IN THE CHANNEL." Found in the keeper\'s hut on Smoke Key.' },
  { id: 'galestar_glass', name: 'Ysolde Gale\'s spyglass', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'whistle', a: '#d8b050', b: '#3a2a1a' }, desc: 'Brass gone green, the compass rose engraved round the eyepiece. Through it, Saltpenny looks a great deal closer than you\'d like.' },
  { id: 'wedge_timber', name: 'Shoring timber', kind: 'material', rarity: 'common', stack: true, value: 4, icon: { shape: 'log', a: '#7a5a34', b: '#4a3420' }, desc: 'Squared oak for wedges and shores.' },
];

const BRETHREN = { skin: '#c89070', eyes: '#3a2a1a', trousers: '#3a3028', boots: '#2a1e14' };
const npcs: NpcDef[] = [
  {
    land: 'morrow', id: 'hob_merrick', name: 'Hob Merrick', title: 'Captain, Gallows Key',
    look: { ...BRETHREN, hair: '#5a3a2a', hairStyle: 0, beard: true, tunic: '#5a1e1a', trim: '#c8a050', cape: '#2a1a14', hat: 'tricorn', hatColor: '#2a1a14', build: 1.2, age: 0.55 } as NpcDef['look'],
    schedule: [{ from: 0, to: 24, at: [G.x + 2.5, G.z - 4.5], face: [G.x + 2.5, G.z], anim: 'idle' }],
    barks: ['Walls. Fires. Rum. In that order.', 'The Table cast me out. Nobody told the sea.'],
    when: (g) => !merrickGone(g),
  },
  {
    land: 'morrow', id: 'kester_bligh', name: 'Kester Bligh', title: 'Shipwright, the Careen',
    look: { ...BRETHREN, hair: '#a8a090', hairStyle: 1, beard: true, tunic: '#4a4a3a', trim: '#8a7a5a', apron: true, build: 1.1, age: 0.75 } as NpcDef['look'],
    schedule: [{ from: 0, to: 24, y: CAREEN.y, at: [CAREEN.x - 2.5, CAREEN.z - 7.5], face: [CAREEN.x, CAREEN.z + 2], anim: 'hammer' }],
    barks: ['Four days to the spring tide.', 'Hand me that. No, the other that.'],
  },
  {
    land: 'morrow', id: 'gert_vosse', name: 'Gert Vosse', title: 'Keeps the beacon',
    look: { ...BRETHREN, skin: '#d8a888', hair: '#8a847c', hairStyle: 2, tunic: '#3a3a3a', trim: '#6a6a6a', cape: '#2a2a2a', lashes: true, build: 0.95, age: 0.8 } as NpcDef['look'],
    schedule: [{ from: 0, to: 24, at: [SMOKE.x - 3.5, SMOKE.z + 2.5], face: [SMOKE.x, SMOKE.z], anim: 'idle' }],
    barks: ['Wood\'s low.', 'Every light\'s a lie to somebody.'],
  },
  {
    land: 'morrow', id: 'joan_sabater', name: 'Andreu Sabater', title: 'Assembly customs clerk',
    look: { skin: '#e2b894', eyes: '#3a4a5a', hair: '#1a1410', hairStyle: 2, tunic: '#e8e2d4', trim: '#2a2a30', trousers: '#2a2a30', boots: '#1a1612', lashes: true, build: 0.9, age: 0.3 } as NpcDef['look'],
    schedule: [{ from: 0, to: 24, at: [G.x + 11.5, G.z - 11.5], face: [G.x + 11.5, G.z - 9], anim: 'idle' }],
    barks: ['Three months. Nobody in Callis has noticed.'],
    when: (g) => at(g, CLERK) !== 'done',
  },
];

const quests: Record<string, QuestDef> = {
  [UNPAID]: {
    id: UNPAID, name: 'The Unpaid', region: 'keys', depth: 'storyline',
    notes: (g, s) => {
      if (s === 'gallows') return 'Three Brethren ships lost near the Teeth this season. The Captains\' Table says Hob Merrick, who holds Gallows Key with the crews the Table cast out. Ned Vey wants me to ask him.';
      if (s === 'smoke') return 'Merrick swears it isn\'t him. He says to watch Smoke Key on a dark night: someone lights the beacon wrong.';
      if (s === 'merrick') return 'In the keeper\'s hut on Smoke Key: an Assembly revenue signal book, a page turned down. "BRETHREN IN THE CHANNEL." Merrick should see it.';
      if (s === 'dark') return 'Gert Vosse lights Smoke Key for Merrick, and Merrick lights it for the cutter. If Gert keeps it dark tonight, the cutter\'s boat won\'t come.';
      if (s === 'cutter') return 'The beacon brings Brethren ships onto the Assembly\'s revenue cutter, and Merrick lights it for her. She pays in pardons, one a ship, for his crews. Tonight her boat lands on Gallows beach. Merrick won\'t fight it. I might.';
      if (s === 'choose') return (g.flag('teethBoat') === 'dark' ? 'Smoke Key stayed dark, and the cutter went by without stopping.' : 'Lieutenant Sabat is dead on the beach and his boat\'s crew with him.') + ' Merrick has his pardons, and the Table wants its ships. One of them gets what they want.';
      if (s === 'ned') return end(g) === 'table' ? 'Merrick will go before the Captains\' Table. Ned Vey will want to know.' : 'Merrick keeps his pardons and takes his crews home to Callis. Ned Vey won\'t thank me.';
      if (end(g) === 'table') return 'Hob Merrick stood before the Table. His crews scattered across the Keys. No more Brethren ships go down off the Teeth.';
      return 'Hob Merrick took his crews home to Callis on Assembly pardons. The Teeth are quiet. Ned Vey doesn\'t drink with me.'
        + (g.flag('teethPardons') === 'false' ? (g.flag('teethClerkBook') ? ' Andreu Sabater wrote them into the customs book as pressed men, returned, so the paper holds.' : ' A lieutenant can\'t pardon anyone. I let them sail home on paper that won\'t hold.') : '');
    },
    objectives: (g, s) => {
      if (s === 'gallows') return [{ text: 'Talk to Hob Merrick on Gallows Key', marker: 'hob_merrick' }];
      if (s === 'smoke') return [{ text: 'Search the beacon on Smoke Key', marker: 'teethBeacon' }];
      if (s === 'dark') return [{ text: 'Ask Gert Vosse to keep Smoke Key dark tonight', marker: 'gert_vosse' }];
      if (s === 'merrick') return [{ text: 'Show Hob Merrick the signal book', marker: 'hob_merrick' }];
      if (s === 'cutter') return [{ text: `Stop the cutter's boat on Gallows beach (${Math.min(1, killed(g, 'type:revenuelt'))}/1)` }];
      if (s === 'choose') return [{ text: 'Decide what happens to Hob Merrick', marker: 'hob_merrick' }];
      if (s === 'ned') return [{ text: 'Tell Ned Vey at Saltpenny', marker: 'ned_vey' }];
      return [];
    },
    advance: (g, s) => (s === 'cutter' && killed(g, 'type:revenuelt') >= 1 ? 'choose' : null),
    marks: (_g, s): Marks => (s === 'gallows' || s === 'merrick' || s === 'choose' ? { hob_merrick: '?' } : s === 'dark' ? { gert_vosse: '?' } : s === 'ned' ? { ned_vey: '?' } : {}),
    walk: { kill: { cutter: [['revenuelt', 1]] }, cast: ['ned_vey', 'hob_merrick', 'gert_vosse'] },
  },
  [TIDE]: {
    id: TIDE, name: 'Before the Tide', region: 'keys', depth: 'quest',
    notes: (g, s) => {
      if (s === 'stuff') return `Kester Bligh has the Long Shilling hauled up on the Careen, and the spring tide comes in four days. He needs rope from Rook's Ropewalk at Gullmouth (${Math.min(3, g.count('furn_coil'))}/3) and shoring timber (${Math.min(6, g.count('wedge_timber'))}/6).`;
      if (s === 'back') return 'I have the rope and the timber, and a painted board from the driftwood: MORNING ST, and "W.V." cut in the back. Kester is on the Careen.';
      return 'The Long Shilling floated off the Careen on the spring tide, shored and tarred. ' + (g.flag('tideBoard') === 'gert' ? 'The Morning Star\'s nameboard, with Wilf Vosse\'s initials on the back, went to his mother on Smoke Key.' : 'There\'s a piece of the Morning Star in her keel, Wilf Vosse\'s initials inward, the old shipwright\'s way of bringing a crew home.');
    },
    objectives: (g, s) => {
      if (s === 'stuff') return [{ text: `Coils of rope from Gullmouth (${Math.min(3, g.count('furn_coil'))}/3)`, marker: 'jem_rope' }, { text: `Shoring timber (${Math.min(6, g.count('wedge_timber'))}/6)`, marker: 'teethDrift' }, { text: 'Something painted, in the driftwood on the Careen', done: !!g.flag('tideBoardFound'), marker: 'teethBoard' }];
      if (s === 'back') return [{ text: 'Bring them to Kester Bligh', marker: 'kester_bligh' }];
      return [];
    },
    advance: (g, s) => (s === 'stuff' && g.count('furn_coil') >= 3 && g.count('wedge_timber') >= 6 && g.flag('tideBoardFound') ? 'back' : null),
    marks: (_g, s): Marks => (s === undefined ? { kester_bligh: '!' } : s === 'back' ? { kester_bligh: '?' } : {}),
    walk: { obtain: { stuff: [['furn_coil', 3]] }, cast: ['kester_bligh'] },
  },
  [LIGHTS]: {
    id: LIGHTS, name: 'False Lights', region: 'keys', depth: 'quest',
    notes: (g, s) => {
      if (s === 'figure') return 'Gert Vosse keeps the beacon on Smoke Key and lights it for whoever pays her. Kester Bligh says the Morning Star\'s figurehead washed up on the rocks at the foot of the Chair. She went down off the Teeth ten years ago.';
      if (s === 'gert') return 'Cut in the back of the Morning Star\'s figurehead: "WILF VOSSE, SHIP\'S BOY." Gert Vosse lit the light that wrecked her.';
      return g.flag('gertLight') === 'smashed' ? 'The beacon\'s glass is broken on Smoke Key. Gert lights no more false lights from it, and the Teeth know it.' : 'Gert keeps her beacon and her trade, and I keep her secret.';
    },
    objectives: (_g, s) => {
      if (s === 'figure') return [{ text: 'Find the Morning Star\'s figurehead under Ysolde\'s Chair', marker: 'teethFigure' }];
      if (s === 'gert') return [{ text: 'Talk to Gert Vosse on Smoke Key', marker: 'gert_vosse' }];
      return [];
    },
    marks: (_g, s): Marks => (s === 'gert' ? { gert_vosse: '?' } : {}),
    walk: { cast: ['kester_bligh', 'gert_vosse'] },
  },
  [ROSE]: {
    id: ROSE, name: 'The Compass Rose', region: 'keys', depth: 'quest',
    notes: (g, s) => {
      if (s === 'rose') return 'Dinah Lowry says Ysolde Gale cut her compass rose in the top of the Chair, off the Teeth. Gale\'s log: "First the sea, then the dead, then the wind, then home." The rose\'s four stones each face something.';
      if (s === 'dinah') return 'The rose opened. Gale\'s spyglass was under it, wrapped in oilcloth, with a line scratched by the lens. Dinah should see it.';
      return _s(g);
    },
    objectives: (g, s) => {
      if (s === 'rose') return [{ text: `Press the rose's points in the order of Gale's riddle (${pressed(g)}/4)`, marker: 'teethRosen' }];
      if (s === 'dinah') return [{ text: 'Show Dinah Lowry', marker: 'dinah_lowry' }];
      return [];
    },
    marks: (_g, s): Marks => (s === 'dinah' ? { dinah_lowry: '?' } : {}),
    walk: { cast: ['dinah_lowry'], from: { quests: { dinahKeys: 'done', dinahGale: 'done' } } },
  },
  [CLERK]: {
    id: CLERK, name: 'Prize Crew', region: 'keys', depth: 'short',
    notes: (g, s) => {
      if (s === 'joan') return 'Andreu Sabater, an Assembly customs clerk, is in the cell on Gallows Key. Merrick took her off a prize three months ago, and nobody in Callis has paid her ransom. Merrick wants two hundred marks.';
      if (s === 'free') return 'Merrick has opened Andreu Sabater\'s cell. She wants a word before she goes.';
      return 'Andreu Sabater went home to Callis. She keeps a page in the customs book for what she owes me.' + (g.flag('teethPardons') === 'false' ? ' She told me a lieutenant can\'t pardon anyone: Merrick\'s papers are worthless in Callis.' : '');
    },
    objectives: (g, s) => (s === 'joan' ? [{ text: 'Get Andreu Sabater out of the cell', marker: merrickGone(g) ? 'joan_sabater' : 'hob_merrick' }] : s === 'free' ? [{ text: 'Talk to Andreu Sabater', marker: 'joan_sabater' }] : []),
    marks: (_g, s): Marks => (s === undefined ? { joan_sabater: '!' } : s === 'free' ? { joan_sabater: '?' } : {}),
    walk: { cast: ['joan_sabater', 'hob_merrick'] },
  },
};

// ================================================================ What they say

const nedNodes: Record<string, DNode> = {
  tu1: {
    text: 'Three ships this season, near the Teeth. Brethren ships. The Table says Hob Merrick. We threw him out for taking a Brethren prize. Go and ask him. Ask him nicely, first.',
    options: [
      { text: 'I\'ll go to Gallows Key.', effect: (g) => g.setStage(UNPAID, 'gallows') },
      { text: 'Not now, Ned.' },
    ],
  },
  tuWait: { text: 'Gallows Key. West of us. Watch the rocks.', options: [{ text: 'I\'m going.' }] },
  tuBack: {
    text: (g) => (end(g) === 'table'
      ? 'The cutter, and Merrick lighting her in. And he\'ll stand before the Table. Good. The Table remembers who brings it things.'
      : 'You let him go home. With Assembly paper in his coat, on Brethren blood. I\'ll not forget it, and I\'ll not pretend the ships weren\'t sunk by the cutter. Here. You earned the money. You didn\'t earn the drink.'),
    options: [{ text: 'It\'s done.', effect: (g) => { g.addMarks(end(g) === 'table' ? 420 : 260); g.setStage(UNPAID, 'done'); } }],
  },
};

const merrickNodes: Record<string, DNode> = {
  m1: {
    text: 'Ned Vey sent you. You can tell him I haven\'t taken a Brethren ship since the one I paid for. Want to know who\'s sinking them? Watch Smoke Key on a dark night. Somebody lights it wrong.',
    options: [{ text: 'I\'ll look at the beacon.', effect: (g) => g.setStage(UNPAID, 'smoke') }],
  },
  mWait: { text: 'Smoke Key. The beacon. Go on.', options: [{ text: 'Going.' }] },
  m2: {
    text: (g) => 'Ah. The book. Aye. It\'s the cutter.' + (g.flag('gertLight') === 'smashed' ? ' Somebody broke Gert\'s glass. She shows the signal with a ship\'s lantern now. It works the same.' : '') + ' She waits in the channel, and the beacon tells her what\'s coming.  One ship, one pardon. I\'ve forty men here born in Callis, and none of them can go home.',
    options: [{ text: 'So you light it for her.', next: 'm3' }],
  },
  m3: {
    text: 'I light it for her. Well. Gert lights it, and I pay Gert. Two marks a night, lit or dark. Her boat comes in tonight for the next name on the list. I\'ll not fight it.',
    options: [
      { text: 'I\'ll meet the boat.', effect: (g) => g.setStage(UNPAID, 'cutter') },
      { text: 'Then Smoke Key stays dark tonight. I\'ll talk to Gert.', effect: (g) => g.setStage(UNPAID, 'dark') },
    ],
  },
  mDark: { text: 'Gert, on Smoke Key. If she\'ll keep it dark for you, she\'s never done it for me.', options: [{ text: 'Going.' }] },
  mCutter: { text: 'The beach, tonight. I\'ll be inside the walls, not watching.', options: [{ text: 'Stay inside, then.' }] },
  m4: {
    text: (g) => (g.flag('teethBoat') === 'dark' ? 'Smoke Key stayed dark, and the cutter went by in the night without stopping. Sabat will want to know why.' : 'Sabat\'s dead, then. And his boat.') + ' I\'ve eleven pardons in my coat, and the Table wants my neck. What happens now is yours to say.',
    options: [
      { text: 'Andreu Sabater says a lieutenant can\'t pardon anyone.', cond: (g) => g.flag('teethPardons') === 'false' && !g.flag('teethPardonsTold'), next: 'mFalse' },
      { text: 'You\'ll stand before the Table.', next: 'mTable' },
      { text: 'Take your crews home to Callis.', next: 'mPardon' },
    ],
  },
  mTable: {
    text: 'Aye. Fair. I\'d have said the same. Tell Ned I\'ll come on my own feet. And tell my lads to scatter before he sends boats.',
    options: [{ text: 'I\'ll tell him.', effect: (g) => { g.setFlag('teethEnd', 'table'); g.setStage(UNPAID, 'ned'); } }],
  },
  mFalse: { text: 'Can\'t? Then my lads sail into Callis with a paper in their fists and hang on the quay for it.', next: 'mFalse2', effect: (g) => g.setFlag('teethPardonsTold', 1) },
  mFalse2: { text: (g) => (g.flag('clerkFavour') ? 'Unless your clerk writes them in her customs book. Pressed men, returned. She owes you, I hear. That would hold.' : 'Sabat knew. He knew, and he let me light that fire for him eleven times.'), next: 'm4' },
  mPardon: {
    text: (g) => (g.flag('teethPardonsTold') ? (g.flag('clerkFavour') ? 'Home, then, and your clerk\'s book to make the paper good. ' : 'Home, on paper that won\'t hold. We\'ll land quiet, up the coast, and take our chances. ') : '') + 'Forty men home. You don\'t know what you\'ve given them. The Table will hate you for it. Let it.',
    options: [{ text: 'Go home, Hob.', effect: (g) => { g.setFlag('teethEnd', 'pardon'); if (g.flag('teethPardonsTold') && g.flag('clerkFavour')) g.setFlag('teethClerkBook', 1); g.setStage(UNPAID, 'ned'); } }],
  },
  clerk: {
    text: 'The clerk? Two hundred marks and she\'s yours. Callis won\'t pay it. Callis forgets its own when it\'s cheaper.',
    options: [
      { text: 'Here\'s two hundred.', cond: (g) => g.marks >= 200, effect: (g) => { g.addMarks(-200); g.setStage(CLERK, 'free'); } },
      { text: 'Let her go, and I\'ll keep quiet about your beacon.', cond: (g) => g.has('signal_book') || !!at(g, UNPAID) && at(g, UNPAID) !== 'gallows' && at(g, UNPAID) !== 'smoke', effect: (g) => g.setStage(CLERK, 'free') },
      { text: 'Not now.' },
    ],
  },
};

const merrick: DialogueTree = {
  start: () => 'hello',
  nodes: {
    hello: {
      text: 'Hob Merrick. This is my key, these are my walls, that\'s my rum. You\'re welcome to the view.',
      options: [
        { text: 'About the clerk in your cell.', next: 'clerk', cond: (g) => at(g, CLERK) === 'joan' },
        { text: 'Just looking.' },
      ],
    },
    ...merrickNodes,
  },
};

const kester: DialogueTree = {
  start: (g) => (at(g, TIDE) === 'back' ? 'back' : at(g, TIDE) === 'stuff' ? 'wait' : at(g, TIDE) === 'done' ? 'after' : 'hello'),
  nodes: {
    hello: {
      text: 'Kester Bligh. That\'s the Long Shilling, Mattias Crowe\'s, up on the shingle. Spring tide\'s in four days and I\'m out of rope and out of wedges.',
      options: [
        { text: 'What do you need?', next: 'need' },
        { text: 'Anything else on these islands?', next: 'gossip' },
        { text: 'Good luck with her.' },
      ],
    },
    need: {
      text: 'Three coils of good laid rope, and there\'s none better than Rook\'s at Gullmouth. Six lengths of shoring timber. Bring them and I\'ll pay what Crowe pays me, which is plenty.',
      options: [{ text: 'I\'ll bring them.', effect: (g) => { g.setStage(TIDE, 'stuff'); g.give('wedge_timber', 2); } }, { text: 'Not now.' }],
    },
    gossip: {
      text: 'The Morning Star\'s figurehead came ashore under the Chair last month. Ten years in the sea. She went down off here, the night the beacon was lit wrong. Ask Gert Vosse about that, if you\'ve a strong stomach.',
      options: [{ text: 'I\'ll look at it.', cond: (g) => !at(g, LIGHTS), effect: (g) => g.setStage(LIGHTS, 'figure') }, { text: 'Thanks.' }],
    },
    wait: { text: 'Three coils, six timbers. Four days.', options: [{ text: 'Coming.' }] },
    back: {
      text: 'Rook\'s rope. You can smell the tar from here. Right. She\'ll float on the tide. What\'s that under your arm?',
      next: 'kB1',
    },
    kB1: { speaker: 'narrator', text: 'He takes the painted board and turns it over, and sees the W.V. cut in the back, and sits down on the shingle.', next: 'kB2' },
    kB2: { text: 'I built the Morning Star. Wilf was my apprentice a year before he went to sea. He cut that on the first board I let him fit.', next: 'kB3' },
    kB3: {
      text: 'There\'s an old way. A timber from a lost ship goes in a new keel, and the crew comes home with her. Or it goes to his mother. She\'s on Smoke Key.',
      options: [
        { text: 'Put it in the Long Shilling\'s keel.', moral: { id: 'tideBoard:keel', tr: { loyalty: 1 }, npc: { kester_bligh: 15 } }, effect: (g) => { g.setFlag('tideBoard', 'keel'); g.take('furn_coil', 3); g.take('wedge_timber', 6); g.addMarks(300); g.setStage(TIDE, 'done'); }, next: 'kK' },
        { text: 'It goes to Gert.', moral: { id: 'tideBoard:gert', tr: { compassion: 2 }, npc: { kester_bligh: 5, gert_vosse: 15 } }, effect: (g) => { g.setFlag('tideBoard', 'gert'); g.take('furn_coil', 3); g.take('wedge_timber', 6); g.addMarks(300); g.setStage(TIDE, 'done'); }, next: 'kG' },
      ],
    },
    kK: { text: 'Initials inward, against the keelson. Nobody will ever see them but the sea. Crowe can pay you himself, which he\'ll hate.' },
    kG: { text: 'I\'ll row it over myself. I owe her that, and a deal more. Crowe can pay you himself, which he\'ll hate.' },
    after: { text: (g) => (g.flag('tideBoard') === 'keel' ? 'She floated, with a bit of the Morning Star in her. Wilf\'s going home the long way.' : 'She floated. She always floats. Gert put the board on her wall. She said thank you. I nearly fell in.'), options: [{ text: 'Good day, Kester.', next: 'gossip' }] },
  },
};

const gert: DialogueTree = {
  start: (g) => (at(g, UNPAID) === 'dark' ? 'gD1' : at(g, LIGHTS) === 'gert' ? 'g1' : 'hello'),
  nodes: {
    hello: {
      text: (g) => (at(g, LIGHTS) === 'done' ? (g.flag('gertLight') === 'smashed' ? 'I sit up here in the dark now. It\'s quieter than I deserve.' : 'Wood\'s low. I light it. Don\'t look at me like that.') : 'Gert. I keep the light. Wood\'s low and so\'s my temper.')
        + (g.flag('tideBoard') === 'gert' ? ' His board\'s on my wall. W.V. He cut it neat.' : ''),
      options: [{ text: 'Good day.' }],
    },
    gD1: { text: (g) => (g.flag('gertLight') === 'smashed' ? 'Dark? There\'s no glass. I show his signal with a ship\'s lantern.' : 'Dark? Merrick pays me two marks a night, lit or dark. He\'s never once asked for dark.'), next: 'gD2' },
    gD2: { text: 'Tonight, then. The cutter can sit in the channel and look at nothing. I\'ve wanted to see that for ten years.', options: [{ text: 'Thank you, Gert.', effect: (g) => { g.setFlag('teethBoat', 'dark'); g.setStage(UNPAID, 'choose'); } }] },
    g1: {
      text: 'You\'ve been under the Chair. I can see it on you. Say it, then.',
      options: [{ text: 'Wilf Vosse was on the Morning Star.', next: 'g2' }],
    },
    g2: {
      text: 'Ship\'s boy. Twelve. I didn\'t know he\'d signed on. Somebody paid me to light it twice and shutter it, and I did, and she came onto the rocks, and in the morning there he was. I\'ve lit it every night since. I don\'t know how to stop.',
      options: [
        { text: 'Then I\'ll stop it for you.', next: 'gSmash' },
        { text: 'It\'s your light, Gert. Your secret\'s safe.', next: 'gKeep' },
      ],
    },
    gSmash: {
      text: 'Go on, then. The glass is up top. Break it. I\'ll not watch.',
      options: [{ text: 'I\'m sorry, Gert.', effect: (g) => { g.setFlag('gertLight', 'smashed'); g.addMarks(150); g.setStage(LIGHTS, 'done'); } }],
    },
    gKeep: {
      text: 'Safe. Nothing\'s safe. But thank you. Here, it\'s what they paid me for the Morning Star. I\'ve never spent it.',
      options: [{ text: 'Keep the light, then.', effect: (g) => { g.setFlag('gertLight', 'kept'); g.addMarks(220); g.setStage(LIGHTS, 'done'); } }],
    },
  },
};

const dinahNodes: Record<string, DNode> = {
  rose1: {
    text: 'There\'s one thing of Gale\'s I never found. Her rose, cut in the top of the Chair, off the Teeth. Her log says, "First the sea, then the dead, then the wind, then home." It\'s an order. I\'ve never been up there to see what it\'s an order of.',
    options: [{ text: 'I\'ll climb the Chair.', effect: (g) => g.setStage(ROSE, 'rose') }, { text: 'Not now.' }],
  },
  roseBack: { text: 'Her glass. Her actual glass. Let me draw it. Let me draw it three times.', next: 'roseB2' },
  roseB2: { speaker: 'narrator', text: 'She stops drawing. Scratched by the lens, small, in Gale\'s bold hand: "Uzzell, see she gets my charts."', next: 'roseB3' },
  roseB3: { text: 'Uzzell. He didn\'t just raise me. He was her mate, on her last ship.', next: 'roseB3b' },
  roseB3b: { text: 'He came ashore with a baby and a box of charts, and never said a word about either.', next: 'roseB4' },
  roseB4: {
    text: (g) => (g.flag('dinahCloak') === 'dinah' ? 'You gave me the cloak. I\'ll not take this too. It\'s yours, you climbed for it.' : 'It\'s yours. You climbed for it. I just knew where.'),
    options: [
      { text: 'Thank you, Dinah. I\'ll keep it.', moral: { id: 'teethGlass:kept', npc: { dinah_lowry: 5 } }, effect: (g) => { g.setFlag('teethGlass', 'kept'); g.addMarks(180); g.setStage(ROSE, 'done'); }, next: 'roseK' },
      { text: 'Their glass. Hers and Uzzell\'s. It should be yours.', moral: { id: 'teethGlass:dinah', tr: { generosity: 2, compassion: 1 }, npc: { dinah_lowry: 20 } }, effect: (g) => { g.take('galestar_glass', 1); g.setFlag('teethGlass', 'dinah'); g.addMarks(260); g.setStage(ROSE, 'done'); }, next: 'roseD' },
    ],
  },
  roseK: { text: 'Look at Saltpenny through it some night. It\'s what she did. I can tell from the scratches on the brass.' },
  roseD: { speaker: 'narrator', text: 'She puts it to her eye and looks out of the Mercy\'s stern window toward the Teeth for a long time, and does not say anything at all.' },
};

const joan: DialogueTree = {
  // With Merrick gone before the Table, his crews have scattered and nobody is left to bargain with: you break the lock yourself
  start: (g) => (at(g, CLERK) === 'free' ? 'f1' : merrickGone(g) ? 'gone' : 'hello'),
  nodes: {
    gone: {
      text: (g) => (end(g) === 'pardon' ? 'They went home on the morning tide, all of them, singing, and took the keys.' : 'They went in the night, all of them, and took the keys.') + ' Nobody thought to open this door on the way out. There’s an iron bar by the fire they used for the pots. The lock is older than I am.',
      options: [
        { text: 'Stand back from the door.', next: 'goneOpen' },
        { text: 'Hold on. I’ll be back.', cond: (g) => !at(g, CLERK), effect: (g) => g.setStage(CLERK, 'joan') },
      ],
    },
    goneOpen: {
      text: 'Three months, and it took four blows. I counted.',
      next: 'f2', effect: (g) => { if (!at(g, CLERK)) g.setStage(CLERK, 'joan'); g.setStage(CLERK, 'free'); },
    },
    f1: { text: 'The door\'s open. Merrick\'s man says someone paid, or someone knew something. Either way, I\'m out, and I\'m told it was you.', next: 'f2' },
    f2: {
      text: (g) => (at(g, UNPAID) && at(g, UNPAID) !== 'gallows' && at(g, UNPAID) !== 'smoke' && !end(g)
        ? 'One thing first. Merrick shows his crews a pardon with Lieutenant Sabat\'s seal. A lieutenant can\'t pardon a dog. In Callis, those papers will hang them.'
        : 'I\'m going home to tell the customs house what a clerk costs, and what it cost them not to pay it.'),
      next: 'f3',
      effect: (g) => { if (at(g, UNPAID) && at(g, UNPAID) !== 'gallows' && at(g, UNPAID) !== 'smoke' && !end(g)) g.setFlag('teethPardons', 'false'); },
    },
    f3: { text: 'The customs house owes you. I\'ll keep a page in the book for it, and I\'ll be the one who decides what it\'s worth.', options: [{ text: 'Go home, Andreu.', effect: (g) => { g.setFlag('clerkFavour', 1); g.setStage(CLERK, 'done'); } }] },
    hello: {
      text: 'Andreu Sabater, Assembly customs, Callis. Three months in here. Merrick says two hundred marks. The customs house says it has no line in its books for clerks taken by pirates.',
      options: [{ text: 'I\'ll talk to Merrick.', cond: (g) => !at(g, CLERK), effect: (g) => g.setStage(CLERK, 'joan') }, { text: 'Hold on.' }],
    },
  },
};

export const TEETH_CONTENT: RegionContent = {
  id: 'teeth',
  items,
  npcs,
  quests,
  dialogue: { hob_merrick: merrick, kester_bligh: kester, gert_vosse: gert, joan_sabater: joan },
  spawns: [
    { land: 'morrow', tag: 'cutterBoat', type: 'revenueman', at: LANDING.slice(0, 3), when: (g) => at(g, UNPAID) === 'cutter' },
    { land: 'morrow', tag: 'cutterLt', type: 'revenuelt', at: [LANDING[3]], when: (g) => at(g, UNPAID) === 'cutter' },
  ],
  things: [
    {
      id: 'teethBeacon', x: SMOKE.x - 4.5, z: SMOKE.z + 2.6, label: 'Search the keeper\'s hut', radius: 2.6,
      when: (g: GameApi) => at(g, UNPAID) === 'smoke',
      use: (g: GameApi) => { if (!g.give('signal_book')) return; g.setStage(UNPAID, 'merrick'); g.toast('Under the keeper\'s bed, in oilcloth: a book of Assembly revenue signals. One page is turned down. A beacon lit twice, shuttered, lit. "BRETHREN IN THE CHANNEL."'); },
    },
    {
      // The driftwood on the Careen, squared for shores with Kester's adze
      id: 'teethDrift', x: CAREEN.x + 6.5, z: CAREEN.z - 7.5, label: 'Square timber from the driftwood', radius: 2.6,
      when: (g: GameApi) => at(g, TIDE) === 'stuff' && g.count('wedge_timber') < 6,
      use: (g: GameApi) => { if (g.give('wedge_timber', 2)) g.toast('You take Kester\'s adze to a bleached spar and square off two lengths of shoring timber.'); },
    },
    {
      id: 'teethBoard', x: CAREEN.x + 8.5, z: CAREEN.z - 5.5, label: 'Look at a painted board in the driftwood', radius: 2.6,
      when: (g: GameApi) => at(g, TIDE) === 'stuff' && !g.flag('tideBoardFound'),
      use: (g: GameApi) => { g.setFlag('tideBoardFound', 1); g.toast('Among the bleached spars, a curved board with gilt letters half gone: MORNING ST. On the back, small and careful with a knife: W.V.'); },
    },
    {
      id: 'teethFigure', x: FIGURE[0], z: FIGURE[1], label: 'Look at the figurehead', radius: 2.6,
      when: (g: GameApi) => at(g, LIGHTS) === 'figure',
      use: (g: GameApi) => { g.setStage(LIGHTS, 'gert'); g.toast('A woman holding a star, her paint gone to the grain. Cut into her back, small, with a knife: WILF VOSSE, SHIP\'S BOY.'); },
    },
    ...ROSE_POINTS.map((r, i) => ({
      id: 'teethRose' + r.id, x: r.at[0], z: r.at[1], y: CHAIR.top, label: `Press the point ${r.name}`, radius: 1.6,
      when: (g: GameApi) => at(g, ROSE) === 'rose',
      use: (g: GameApi) => {
        if (pressed(g) !== i) { g.setFlag('teethRosePressed', 0); g.toast('The stone sinks, and then all four rise back level with a grinding sound. Wrong order.'); return; }
        g.setFlag('teethRosePressed', i + 1);
        if (i < 3) { g.toast(`The point ${r.name} sinks a hand's breadth and stays down.`); return; }
        g.give('galestar_glass');
        g.setStage(ROSE, 'dinah');
        g.toast('The last stone goes down, and the middle of the rose drops away under it. In the hollow, in oilcloth gone stiff: a brass spyglass, the rose engraved round its eyepiece.');
      },
    })),
  ],
  hooks: (D) => {
    hook(D, 'ned_vey', (g) => (at(g, UNPAID) === 'ned' ? 'tuBack' : at(g, UNPAID) && at(g, UNPAID) !== 'done' ? 'tuWait' : !at(g, UNPAID) && (!at(g, 'tdSalt') || at(g, 'tdSalt') === 'done') ? 'tu1' : undefined), nedNodes);
    hook(D, 'hob_merrick', (g) => {
      const s = at(g, UNPAID);
      return s === 'gallows' ? 'm1' : s === 'smoke' ? 'mWait' : s === 'merrick' ? 'm2' : s === 'cutter' ? 'mCutter' : s === 'dark' ? 'mDark' : s === 'choose' ? 'm4' : undefined;
    }, {});
    hook(D, 'dinah_lowry', (g) => (at(g, ROSE) === 'dinah' ? 'roseBack' : at(g, 'dinahGale') === 'done' && !at(g, ROSE) ? 'rose1' : undefined), dinahNodes);
  },
};
