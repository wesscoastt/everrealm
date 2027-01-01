import type { DialogueTree, GameApi } from '../../game/api';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { WorldThing } from '../places_regional';

// THE LAMP HOUSE (OWED 97x stage 9, docs/VERANDAH.md): the owner's lantern house on its own small island off the south-east
// shore, below Kestle. A hundred and seventy-five lanterns. One is lit for everyone who went to sea and hasn't come back,
// for a mark a month; and the day somebody does come back, their own people come and put it out.
//
// lampHouse, ONE HUNDRED AND TWELVE (Lamorna Santo, in Kestle). She's turned her foot, and it's the first of the month.
// Would you carry her mark down, and look at her husband's lamp? It's the best-kept lamp in the house. The lampman, Tom,
// lights it first every night, and the one beside it: a hundred and thirteen, her brother Breok. Tom is Denzil Santo. The mate
// gave him thirty marks to hold the boat while he opened the Hope of Kestle's seacocks (she was insured for twice her
// worth: silentWaters4.ts). Eleven men weren't woken. He got Breok the berth.
//   Put his lamp out; tell her it's burning steady; or, if you've seen the "Came home" box, walk back with him.
// lampHouse flag lhEnd = 'out' | 'lit' | 'walk'. And whichever it is, there's nothing wrong with her foot. You can see the
// Lamp House from the beacon, and for a year they've lit the same lamp first. She sent you to find out if he'd ask.

const Q = 'lampHouse';
export const LAMPS = { x: -2333.5, y: 17, z: 2676.35 };
const LAMORNA = { x: -2314.5, y: 17, z: 2423.5 };
const PETRONEL = { x: -2337.5, y: 17, z: 2684.5 };
const TOM = { x: -2332.4, y: 17, z: 2678.1 };
const BOX = { x: -2343.5, z: 2689 };
const end = (g: GameApi) => g.flag('lhEnd');

const lamorna: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'n1' : s === 'tell' ? (end(g) === 'walk' ? 'w0' : 'e1') : s === 'done' ? 'after' : 'wait'; },
  nodes: {
    n1: { speaker: 'narrator', text: 'A small woman on the path with one boot off, holding her foot as if it belonged to somebody else.', next: 'n2' },
    n2: {
      text: 'You\'re walking somewhere. You\'ve the boots for it. Would you be going near the Lamp House?',
      options: [{ text: 'What\'s the Lamp House?', next: 'n3' }, { text: 'I could be.', next: 'n4' }, { text: 'No. Sorry.' }],
    },
    n3: { text: 'Down the shore, on its own bit of island. There\'s a lamp for everyone who went to sea and hasn\'t come back. A mark a month.', next: 'n4' },
    n4: { text: 'It\'s the first of the month, and I\'ve turned my foot. I\'ve never missed one. Would you take it down for me?', next: 'n5' },
    n5: {
      text: 'One hundred and twelve. Denzil Santo. And look at it yourself, would you? Ask her and she\'ll say it\'s burning steady. She says that to everybody.',
      options: [{ text: 'I\'ll take it down, and I\'ll look.', effect: (g) => g.setStage(Q, 'mark') }, { text: 'Not today.' }],
    },
    wait: { text: 'One hundred and twelve. It\'s on the north side. Don\'t hurry on my account, I\'ll only be sitting here.' },
    e1: { speaker: 'narrator', text: 'Lamorna Santo is standing up. She has both boots on.', next: 'e2' },
    e2: { text: 'My foot\'s very well, thank you. It was very well yesterday.', next: 'e3' },
    e3: { text: 'You can see the Lamp House from the beacon. A hundred and seventy-five, and for a year now they\'ve lit the same one first.', next: 'e4' },
    e4: { text: 'And always filled too full. You can see it flare. I\'ve a burn on my good table from a man who fills a lamp like that.', next: 'e5' },
    e5: {
      text: 'So I thought, if I sent a stranger, he might ask after me. Did he ask?',
      options: [
        { text: 'He asked which foot.', cond: (g) => end(g) === 'out', next: 'e6o' },
        { text: 'He asked which foot.', cond: (g) => end(g) !== 'out', next: 'e6l' },
      ],
    },
    e6o: { speaker: 'narrator', text: 'She turns round, and looks at the hill for some time.', next: 'o1' },
    e6l: { speaker: 'narrator', text: 'She turns round, and looks at the hill for some time.', next: 'l1' },
    o1: {
      text: 'It went out last night. I was up there with Matthew\'s girl. I laughed till I frightened her. Did he do it, or did you?',
      options: [
        { text: 'I did.', next: 'o2', moral: { id: 'lampHouse:own', tr: { honesty: 1 } } },
        { text: 'He did.', next: 'o3' },
      ],
    },
    o2: { text: 'Then he\'s not come home. You\'ve only stopped him hiding. Well. It\'s more than I\'d managed.', next: 'o4' },
    o3: { text: 'No, he didn\'t. But that was kind.', next: 'o4' },
    o4: { text: 'I know about the boat, before you wonder how to say it. The mate\'s wife got new curtains. Two of us worked it out at the pump.', next: 'o5' },
    o5: { text: 'I\'ll go down on Thursday. It wants a long walk first. I want to be angry in a clean dress.', effect: finish },
    l1: { text: 'And what did he say I was to be told?', options: [{ text: 'That it\'s burning steady.', next: 'l2' }] },
    l2: { text: 'Steady. Yes. It would be. No, don\'t say any more. You\'ve a face like a shut door, and I\'m grateful for it.', next: 'l3' },
    l3: { text: 'He\'ll come, or he won\'t. I\'m not fetching him. But I\'ll be up that hill at dusk with my good lamp, and he can have that to look at.', effect: finish },
    w0: { speaker: 'narrator', text: 'Lamorna Santo is standing up. She has both boots on. She isn\'t looking at you.', next: 'w01' },
    w01: { as: 'lh_denzil', text: 'How\'s the foot?', next: 'w02' },
    w02: { text: 'Very well. It was very well yesterday. You can see that house from the beacon, Denzil. Nobody else alive fills a lamp till it spits.', next: 'w1' },
    w1: { speaker: 'narrator', text: 'He has his hat in both hands. He looks at it, as if it might know what comes next.', next: 'w2' },
    w2: { text: 'You got Breok that berth.', next: 'w3' },
    w3: { as: 'lh_denzil', text: 'Yes.', next: 'w4' },
    w4: { text: 'And you took thirty marks. Have you got it on you?', next: 'w5' },
    w5: { speaker: 'narrator', text: 'He has. He\'s had it in his shoe for fourteen months. He\'s never spent one. He\'s walked with a limp since the spring.', next: 'w6' },
    w6: { text: 'Then you can take it up to my mother\'s, and put it on her table, and tell her what it is.', next: 'w7' },
    w7: { text: 'And then you can come back here, and wipe your feet.', effect: finish },
    after: {
      text: (g) => (end(g) === 'out' ? 'I went on the Thursday. I talked to Breok for an hour. I didn\'t talk to the other one. I\'m going again this Thursday.'
        : end(g) === 'walk' ? 'He goes down there every evening still. Breok\'s is first, now. I\'ve told him he can stop when he\'s forty.'
        : 'He lit it last, on Tuesday. I nearly died. I think he\'d only overslept.'),
    },
  },
};
function finish(g: GameApi): void { g.setStage(Q, 'done'); g.addMarks(120); g.give('lh_sheep', 1); }

const petronel: DialogueTree = {
  start: (g) => (at(g, Q) === 'mark' ? 'm1' : g.flag('lhMet') ? 'hello' : 'h1'),
  nodes: {
    h1: { text: 'If you\'ve come to put one out, you\'re very welcome. If you\'ve come to light one, sit down first.', effect: (g) => g.setFlag('lhMet', 1), next: 'hello' },
    hello: {
      text: (g) => (end(g) === 'walk' ? 'A hundred and seventy-four, and a tag for the box. I did wonder about Tom. He never once asked me what the numbers were.' : end(g) === 'out' ? 'A hundred and seventy-four. I did wonder about Tom. He never once asked me what the numbers were.' : 'Petronel Uglow. Mind the sills, there\'s one on every one of them.'),
      options: [
        { text: 'How many are there?', next: 'many' },
        { text: 'What are the mats for?', next: 'mats' },
        { text: 'Good evening.' },
      ],
    },
    many: { text: (g) => (end(g) === 'out' || end(g) === 'walk' ? 'A hundred and seventy-four' : 'A hundred and seventy-five') + '. It was one more, at Michaelmas. A boy from the port. He\'d been in gaol in Callis. His mother put it out herself. She hit him with the snuffer first.', next: 'hello' },
    mats: { text: 'The first of the month. They come and sit. Nobody says much. Somebody always brings a cake, and somebody always says they shouldn\'t have.', next: 'hello' },
    m1: { text: 'That\'s Lamorna Santo\'s mark. She\'s never missed one. She\'s never sent one, either.', effect: (g) => g.setFlag('lhMet', 1), next: 'm2' },
    m2: { speaker: 'narrator', text: 'She writes it down, in a book where the same hand has written the same mark fourteen times.', next: 'm3' },
    m3: { text: 'A hundred and twelve. North side, on the rail. It\'s burning steady. Well, go and look, then. She\'ll ask you if you did.', effect: (g) => g.setStage(Q, 'look') },
  },
};

const tom: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'tom' ? 't1' : s === 'tell' || s === 'done' ? 'after' : 'hello'; },
  nodes: {
    hello: { text: 'Mind your sleeve. That one\'s only just been filled.' },
    after: {
      text: (g) => (end(g) === 'out' ? (at(g, Q) === 'done' ? 'She came. She sat down by Breok\'s, and told him about the roof. I\'ve fixed a roof before. I didn\'t say so.' : 'I can\'t stop looking at it. It\'s only a lamp.')
        : 'There\'s a light up on Kestle hill, these nights. It wasn\'t there before. It\'s been filled too full.'),
    },
    t1: { text: 'Mind your sleeve. I\'ve a hundred and seventy-five to do before it\'s dark. I start with these two. They\'re out of the wind.', options: [
      { text: 'Lamorna Santo sent me. She\'s hurt her foot.', next: 't2' },
    ] },
    t2: { text: 'Which one? The left? It\'s the left that goes. She wants it up on the stool, and no stairs.', next: 't3' },
    t3: { speaker: 'narrator', text: 'He stops. He puts the snuffer down on the rail, very carefully, as if it had been the one talking.', options: [{ text: 'Hello, Denzil.', next: 't4' }] },
    t4: { text: 'Don\'t. Petronel thinks I\'m Tom.', next: 't5' },
    t5: { text: 'The Hope was insured for twice what she was worth. The mate gave me thirty marks to hold the boat. He opened the seacocks at two in the morning.', next: 't6' },
    t6: { text: 'I thought they\'d all be woken. I thought that was the whole point of a boat.', next: 't7' },
    t7: {
      text: 'There were eleven of them. They\'re along this rail, a hundred and two up to a hundred and thirteen. I\'m in among them, and I\'m the one that\'s lying.',
      options: [{ text: 'Where\'s the mate?', next: 't8' }, { text: 'Who\'s a hundred and thirteen?', next: 't9' }],
    },
    t8: { text: 'A hundred and four. He went back for his coat.', next: 't9' },
    t9: { text: 'A hundred and thirteen\'s Breok. Her brother. He was nineteen. I got him the berth.', next: 't10' },
    t10: {
      text: 'So I can\'t go home. But I can keep him lit, and I can be next to him. What are you going to tell her?',
      options: [
        { text: 'That you\'re not lost. I\'m putting your lamp out.', next: 'cO', moral: { id: 'lampHouse:out', tr: { honesty: 2 }, npc: { lh_tom: -5 } } },
        { text: 'That it\'s burning steady.', next: 'cL', moral: { id: 'lampHouse:lit', tr: { compassion: 1 }, npc: { lh_tom: 10 } } },
        { text: '[The box marked "Came home"] Nineteen people have had their lamp put out. Walk back with me.', cond: (g) => !!g.flag('lhBox'), next: 'cW', moral: { id: 'lampHouse:walk', tr: { compassion: 1, courage: 1 }, npc: { lh_tom: 10, lh_lamorna: 10 } } },
      ],
    },
    cO: { speaker: 'narrator', text: 'You lift the glass and pinch the wick. For a moment there\'s only his face in it, with no light on it. "She\'ll see," he says. "She can see it from the hill."', effect: (g) => { g.setFlag('lhEnd', 'out'); g.setStage(Q, 'tell'); } },
    cL: { text: 'It is, though. That\'s true. It\'s the only thing about it that is.', effect: (g) => { g.setFlag('lhEnd', 'lit'); g.setStage(Q, 'tell'); } },
    cW: { text: 'And say what?', options: [{ text: 'Hello. And then the rest of it.', next: 'cW2' }] },
    cW2: { speaker: 'narrator', text: 'He won\'t leave till he\'s filled a hundred and thirteen. He fills it to the brim. Then he puts out a hundred and twelve himself, and it takes him two tries.', effect: (g) => { g.setFlag('lhEnd', 'walk'); g.setStage(Q, 'tell'); } },
  },
};

const denzilHome: DialogueTree = {
  start: () => 'd',
  nodes: { d: { text: (g) => (at(g, Q) === 'done' ? 'Her mother took the thirty marks and bought a stone with it. It\'s got his name on. She made me carry it up.' : 'I can\'t feel my hands. Is that usual?') } },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'One Hundred and Twelve', region: 'verandah', depth: 'quest',
    notes: (g, s) => ({
      mark: 'Lamorna Santo in Kestle has turned her foot. I have her mark for the Lamp House, which keeps a lamp for everyone who went to sea and hasn\'t come back. It\'s on an island down the shore, south of Kestle.',
      look: 'Petronel Uglow has written the mark down. Lamorna wanted somebody to look at the lamp: a hundred and twelve, on the north side, on the rail.',
      tom: 'A hundred and twelve is the best-kept lamp in the house. So is the one beside it. The lampman does them first. I should give him Lamorna\'s news.',
      tell: end(g) === 'out' ? 'Denzil Santo is alive. He held the boat while his ship was sunk for the insurance, and he\'s been lighting his own lamp ever since. I put it out. Now there\'s Lamorna.'
        : end(g) === 'walk' ? 'Denzil Santo is alive. He held the boat while his ship was sunk for the insurance, and he\'s been lighting his own lamp ever since. He\'s walked back to Kestle, and got as far as the path.'
        : 'Denzil Santo is alive. He held the boat while his ship was sunk for the insurance, and he\'s been lighting his own lamp ever since. I said I\'d tell Lamorna it\'s burning steady.',
      done: (end(g) === 'out' ? 'I put out Denzil Santo\'s lamp. ' : end(g) === 'walk' ? 'I walked Denzil Santo home. ' : 'I told Lamorna Santo that her husband\'s lamp was burning steady. ') + 'There was never anything wrong with her foot. She\'d seen it from the hill.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (g, s) => (s === 'mark' ? [{ text: 'Take Lamorna\'s mark to Petronel Uglow at the Lamp House', marker: 'lh_petronel' }]
      : s === 'look' ? [{ text: 'Look at lamp one hundred and twelve, on the north rail', marker: 'lhLamp' }]
      : s === 'tom' ? [{ text: 'Talk to the lampman', marker: 'lh_tom' }, ...(g.flag('lhBox') ? [] : [{ text: 'Look at the boxes in the house, if you like', marker: 'lhBox' }])]
      : s === 'tell' ? [{ text: 'Go back to Lamorna in Kestle', marker: 'lh_lamorna' }] : []),
    marks: (g, s): Marks => (!s ? { lh_lamorna: '!' } : s === 'mark' ? { lh_petronel: '?' } : s === 'tom' ? { lh_tom: '?' } : s === 'tell' ? { lh_lamorna: '?' } : {}),
    walk: { cast: ['lh_lamorna', 'lh_petronel', 'lh_tom'] },
  },
};

const things: WorldThing[] = [
  { id: 'lhLamp', x: LAMPS.x, z: LAMPS.z, y: LAMPS.y, label: 'Look at lamp 112', radius: 2.2, look: 'none', when: (g) => at(g, Q) === 'look',
    use: (g) => { g.setStage(Q, 'tom'); g.toast('The glass has been polished till you can\'t see it. Under it there\'s a sheep carved from a clothes peg, and another under 113. There are fresh shavings on the boards.'); } },
  { id: 'lhBox', x: BOX.x, z: BOX.z, y: 17, label: 'Look in the box marked "Came home"', radius: 2, look: 'none', when: (g) => { const s = at(g, Q); return !g.flag('lhBox') && (s === 'look' || s === 'tom'); },
    use: (g) => { g.setFlag('lhBox', 1); g.toast('Brass number tags, nineteen of them, each tied to a burnt wick. Somebody has written on the lid, "Late is all right."'); } },
];

const at24 = (p: { x: number; y: number; z: number }, fx: number, fz: number, anim: 'idle' | 'sit' = 'idle'): NpcDef['schedule'] => [{ from: 0, to: 24, at: [p.x, p.z], face: [fx, fz], y: p.y, anim }];
const SANTO = { skin: '#c88a64', hair: '#2a2018', hairStyle: 2, facial: 1, eyes: '#4a6a5a', tunic: '#4a5a6a', trim: '#8a8a7a', trousers: '#3a3a3e', boots: '#2a221a', age: 0.35 };
const npcs: NpcDef[] = [
  { id: 'lh_lamorna', name: 'Lamorna Santo', title: 'Spinner, Kestle', look: { frame: 'f', skin: '#dca888', hair: '#4a2a1a', hairStyle: 4, eyes: '#3a4a3a', tunic: '#7a3a3a', trim: '#e0d4bc', trousers: '#4a4038', boots: '#2a2018', lashes: true, age: 0.35, build: 0.85 },
    schedule: at24(LAMORNA, LAMORNA.x - 4, LAMORNA.z - 2), barks: ['First of the month.', 'It\'s a grand view, from the beacon.'] },
  { id: 'lh_petronel', name: 'Petronel Uglow', title: 'Keeper of the Lamp House', look: { frame: 'f', skin: '#e0c0a8', hair: '#a8a49c', hairStyle: 2, eyes: '#4a5a7a', tunic: '#3a3a5a', trim: '#c8a850', trousers: '#2a2a32', boots: '#1e1a18', lashes: true, age: 0.8, build: 1.1 },
    schedule: at24(PETRONEL, PETRONEL.x + 5, PETRONEL.z + 1), barks: ['Burning steady.', 'Mind the sills.'] },
  { id: 'lh_tom', name: 'Tom', title: 'Lampman', look: SANTO, schedule: at24(TOM, LAMPS.x, LAMPS.z - 2), when: (g) => end(g) !== 'walk', barks: ['Mind your sleeve.', 'A hundred and seventy-five.'] },
  { id: 'lh_denzil', name: 'Denzil Santo', title: 'Lampman, Kestle', look: SANTO, schedule: [{ from: 0, to: 24, at: [LAMORNA.x + 3.2, LAMORNA.z + 1.6], face: [LAMORNA.x, LAMORNA.z], y: 17, anim: 'idle' }], when: (g) => end(g) === 'walk', barks: ['I\'ve wiped my feet.'] },
];

const items: ItemDef[] = [
  { id: 'lh_sheep', name: 'A clothes-peg sheep', kind: 'collectible', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'log', a: '#d8b884', b: '#8a6a42' }, desc: 'A sheep, carved from a clothes peg by somebody with a great many evenings. It has a worried look. Lamorna Santo has the rest of the flock.' },
];

export const LAMP_HOUSE_CONTENT: RegionContent = { id: 'lampHouse', items, npcs, quests, things, dialogue: { lh_lamorna: lamorna, lh_petronel: petronel, lh_tom: tom, lh_denzil: denzilHome } };
