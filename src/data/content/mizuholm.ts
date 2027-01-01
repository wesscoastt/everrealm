import type { DialogueTree, GameApi } from '../../game/api';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { WorldThing } from '../places_regional';
import { BARN, PORCH } from '../mizuholm';

// MIZUHOLM (OWED 97x stage 9, docs/VERANDAH.md): the farm hamlet in the south-east woods, whose barn burned eleven years ago
// with two men in it. Will Angove was hanged for it, and hadn't done it (hangmansHouse.ts, The Rope on the Step).
//
// mzBeam, THE BEAM OVER THE DOOR (Zenobia Pask, carpenter; her husband Massen was one of the two). She's raising the barn
// again, and somebody keeps taking the beam she cuts for over the door, and nothing else. It has the two names on it, and "by
// the hand of W. Angove". Four beams. They're the boards of Talan Trewhella's veranda, face down. He was the miller, and the mill
// was in the barn. He owed a drover forty marks. When they asked if he knew of anybody with a grudge, he said no, to save his
// face, and they hanged Will Angove. He can't stand under it.
//   He says it himself, under the beam; or you tell Zenobia; or you get her to cut a beam with only the two names on.
// mzEnd = 'said' | 'told' | 'quiet'. The barn goes up in all three. What's over the door is what you did (data/storyProps.ts).

const Q = 'mzBeam';
const ZENOBIA = { x: BARN.x + 6.1, y: 17, z: BARN.z + 0.9 };
const TALAN = { x: -2818.8, y: 18, z: 2728.2 };
const PERAN = { x: -2813.5, y: 17, z: 2722.6 };
const end = (g: GameApi) => g.flag('mzEnd');
const king = (g: GameApi) => g.flag('vhRope') === 'truth';
function finish(g: GameApi): void { g.setStage(Q, 'done'); g.addMarks(130); g.give('mz_peg', 1); }

const zenobia: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'z1' : s === 'tell' ? (end(g) === 'said' ? 's1' : end(g) === 'told' ? 't1' : 'q1') : s === 'done' ? 'after' : 'wait'; },
  nodes: {
    z1: { speaker: 'narrator', text: 'A woman with a pencil behind each ear holds out the end of a string to you without looking round.', next: 'z2' },
    z2: { text: 'Hold that. Tighter. Good. Now, what\'s missing?', options: [{ text: 'The walls?', next: 'z3' }, { text: 'I give up.', next: 'z3' }] },
    z3: { text: 'The beam over the door. That\'s the fourth since harvest. Somebody comes in the night and takes it. They don\'t touch the tools. They don\'t touch the brass.', next: 'z4' },
    z4: { text: 'One oak beam it takes two of us to lift. Who steals that, and leaves a good saw?', options: [{ text: 'Is there anything special about it?', next: 'z5' }] },
    z5: { text: 'It\'s got writing on. There was a barn here before. It burned down eleven years ago with two men in it. One was Cubert Hain. The other was my husband.', next: 'z6' },
    z6: {
      text: 'So it has their names on, and the name of the man who did it. They say it\'s his boy who takes it, over in Gorran. I\'d like to be sure before I go and shout at him.',
      options: [
        { text: 'The king has cleared Will Angove\'s name.', cond: king, next: 'zK' },
        { text: 'I\'ll look around.', effect: (g) => g.setStage(Q, 'look') },
        { text: 'I\'ve somewhere to be. Here\'s your string.' },
      ],
    },
    zK: { text: 'They read us the letter. It says a drover did it. It doesn\'t say why a drover would. I\'ve been cutting one name for eleven years. I want a reason before I cut another.', options: [{ text: 'I\'ll look around.', effect: (g) => g.setStage(Q, 'look') }, { text: 'Good luck with it.' }] },
    wait: { text: 'Start at the door. Mind the nails. I know where all of them are except one.' },

    s1: { speaker: 'narrator', text: 'Everybody in Mizuholm is standing outside the barn, and nobody is holding anything. Talan Trewhella has just finished speaking. He isn\'t wearing his hat.', next: 's2' },
    s2: { text: 'Forty marks.', next: 's3' },
    s3: { as: 'mz_talan', text: 'Forty marks.', next: 's4' },
    s4: { text: 'We had forty marks. It was in the tea tin. Massen would have lent it to you. He\'d have been unbearable about it, but he\'d have lent it.', next: 's5' },
    s5: { speaker: 'narrator', text: 'It\'s old Peran Hain who moves. He walks up to the miller and looks at him for a good while. Then he puts one end of a beam in his hands.', next: 's6' },
    s6: { as: 'mz_peran', text: 'Well, lift.', next: 's7' },
    s7: { text: 'I\'ll cut it again. Three names. It killed three. And somebody go over to Gorran and fetch that boy, and tell him to bring his own hammer.', effect: finish },

    t1: { text: 'You\'ve a face on. Who was it?', options: [{ text: 'Talan Trewhella. He owed the drover who burned it, and he never said.', next: 't2' }] },
    t2: { text: 'How much?', options: [{ text: 'Forty marks.', next: 't3' }] },
    t3: { text: 'We had forty marks. It was in the tea tin.', next: 't4' },
    t4: { speaker: 'narrator', text: 'She puts down her pencil, and then the other pencil. She picks up a mallet and walks over to the miller\'s house. After a while she comes back, still carrying it.', next: 't5' },
    t5: { text: 'I went to hit him. He\'d got all four up and stacked them by the door for me. He\'d swept where they were. I stood there and I couldn\'t think what came next.', next: 't6' },
    t6: { text: 'He\'s going on the morning boat. I didn\'t tell him to. I didn\'t tell him not to. There\'ll be three names on the next one. It killed three.', effect: finish },

    q1: { text: 'Well?', options: [{ text: 'Cut it with just the two names. I think you\'d keep it.', next: 'q2' }] },
    q2: { text: 'You know who it is.', options: [{ text: 'Yes.', next: 'q3' }] },
    q3: { text: 'And you\'re not going to tell me.', options: [{ text: 'No.', next: 'q4' }] },
    q4: { text: 'Is it somebody I\'d mind?', options: [{ text: 'Yes.', next: 'q5' }] },
    q5: { text: 'I noticed something, on the third one. I was cutting Angove\'s name deeper than Massen\'s. I didn\'t like that. I did it again on the fourth.', next: 'q6' },
    q6: { text: 'Two names, then. It\'s their door.', effect: finish },

    after: {
      text: (g) => (end(g) === 'said' ? 'Daniel Angove came. He checked every peg I\'d put in. Two were crooked. I\'d have thrown anybody else off the roof.'
        : end(g) === 'told' ? 'It\'s stayed up. I still wake at night and listen for it going. There\'s nobody left to take it.'
        : 'It\'s stayed up. Talan Trewhella carried it here on his own back and wouldn\'t be helped. I\'m not stupid. I\'m waiting to see how long he lasts.'),
    },
  },
};

const talan: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'talan' ? 'a1' : s === 'tell' || s === 'done' ? 'after' : 'hello'; },
  nodes: {
    hello: { text: (g) => (at(g, Q) === 'look' ? 'Lost something? You\'ve the look of it. Mind the boards, they\'re new.' : 'I was the miller. The mill was in the barn. Now I\'ve a hand stone, and a bad shoulder. Mind the boards, they\'re new.') },
    after: {
      text: (g) => (end(g) === 'said' ? 'Peran came and sat with me yesterday. He didn\'t say anything. He ate all my bread.'
        : end(g) === 'told' ? 'She came over with a mallet. She looked at the boards, and she looked at me, and she went home. I\'d rather she\'d used it.'
        : 'It\'s a good plain beam. I walk under it. I\'ve got as far as walking under it.'),
    },
    a1: { speaker: 'narrator', text: 'Talan Trewhella is looking at your knees. There\'s sawdust on them.', next: 'a2' },
    a2: { text: 'You\'ve been at my floor.', options: [{ text: 'It\'s a good floor.', next: 'a3' }, { text: 'It\'s Zenobia\'s floor.', next: 'a3' }] },
    a3: { text: 'I put the first one face up. I thought I ought to have to look at it. I lasted till dinner.', options: [{ text: 'Why do you take them?', next: 'a4' }] },
    a4: { text: 'Because Will Angove never did it. I owed a drover forty marks. He said he\'d have it in money or he\'d have it in hay. I thought he meant he\'d take some hay.', next: 'a5' },
    a5: { text: 'Massen and Cubert were asleep in the loft. It was raining. I\'d told them they could.', next: 'a6' },
    a6: { text: 'Then they asked me, did I know of anybody who\'d a grudge. I said no. I didn\'t want it known I couldn\'t pay. I thought they\'d find him anyway.', next: 'a7' },
    a7: { text: 'They found Will. He\'d had words with Massen about a net. They asked the whole village if anybody knew different, and I stood there with my hat on.', next: 'a8' },
    a8: {
      text: 'She\'ll have another one cut by Friday. I\'ve no more floor.',
      options: [
        { text: 'Then say it to them. You, not me. Under the beam.', next: 'cS', moral: { id: 'mzBeam:said', tr: { honesty: 1, courage: 2 }, rep: { verandah: 1 }, npc: { mz_talan: 10, mz_zenobia: 5 } } },
        { text: 'I\'m going to tell Zenobia.', next: 'cT', moral: { id: 'mzBeam:told', tr: { honesty: 2 }, npc: { mz_talan: -10, mz_zenobia: 10 } } },
        { text: 'What if the beam only had two names on it?', next: 'cQ', moral: { id: 'mzBeam:quiet', tr: { compassion: 1, honesty: -1 }, npc: { mz_talan: 10 } } },
      ],
    },
    cS: { text: 'They\'ll none of them speak to me.', options: [{ text: 'Some of them won\'t.', next: 'cS2' }] },
    cS2: { speaker: 'narrator', text: 'He thinks about "some" for a long time. He goes indoors for his hat. Then he comes out again without it.', effect: (g) => { g.setFlag('mzEnd', 'said'); g.setStage(Q, 'tell'); } },
    cT: { text: 'Yes. I\'d have liked it to be me. I\'ve been saying that for eleven years.', effect: (g) => { g.setFlag('mzEnd', 'told'); g.setStage(Q, 'tell'); } },
    cQ: { text: 'She\'d never do that. Would she? I\'d carry it over there myself. I\'d carry it on my back.', effect: (g) => { g.setFlag('mzEnd', 'quiet'); g.setStage(Q, 'tell'); } },
  },
};

const peran: DialogueTree = {
  start: () => 'hello',
  nodes: {
    hello: {
      text: (g) => (at(g, Q) !== 'done' ? 'I sit here because you can see everybody working.' : end(g) === 'said' ? 'I gave him the heavy end.' : end(g) === 'told' ? 'He went without a goodbye. I\'d have liked to not answer it.' : 'Two names. I never cared for that other one being up there with my boy.'),
      options: [
        { text: 'Your boy?', next: 'boy' },
        { text: 'Did you see anybody take the beam?', cond: (g) => at(g, Q) === 'look', next: 'saw' },
        { text: 'I\'ll let you get on.' },
      ],
    },
    boy: { text: 'Cubert. Nineteen. He had a laugh you could find him by. I used to tell him to keep it down.', next: 'hello' },
    saw: { text: 'I sleep like a stone. But it goes off on a wheel, and it stops every ten yards for a rest. So it\'s nobody young.', next: 'hello' },
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Beam Over the Door', region: 'verandah', depth: 'quest',
    notes: (g, s) => ({
      look: 'Zenobia Pask is raising Mizuholm\'s barn again, eleven years after it burned with her husband in it. Somebody has taken the beam from over the door four times, and nothing else.',
      talan: 'The beams are in Talan Trewhella\'s veranda. He laid them face down and walks on them. They say: Cubert Hain, Massen Pask, by the hand of W. Angove.',
      tell: end(g) === 'said' ? 'Talan owed the drover who burned the barn, and let Will Angove hang sooner than say so. He\'s gone to tell them himself, without his hat.'
        : end(g) === 'told' ? 'Talan owed the drover who burned the barn, and let Will Angove hang sooner than say so. Zenobia ought to know.'
        : 'Talan owed the drover who burned the barn, and let Will Angove hang sooner than say so. He\'d leave a beam alone if it had only the two names on it.',
      done: end(g) === 'said' ? 'Talan Trewhella told Mizuholm about the forty marks. There are three names over the barn door, and his hands helped put them there.'
        : end(g) === 'told' ? 'I told Zenobia about the forty marks. There are three names over the barn door. Talan Trewhella took the morning boat.'
        : 'There are two names over Mizuholm\'s barn door. I know why there isn\'t a third. So does Talan Trewhella.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (g, s) => (s === 'look' ? [
      { text: 'Look at the door posts', done: !!g.flag('mzPegs'), marker: 'mzPegsThing' },
      { text: 'Look at the tracks', done: !!g.flag('mzRuts'), marker: 'mzRutsThing' },
      ...(g.flag('mzPegs') && g.flag('mzRuts') ? [{ text: 'Look at the end of the tracks', marker: 'mzFloorThing' }] : []),
    ] : s === 'talan' ? [{ text: 'Talk to Talan Trewhella', marker: 'mz_talan' }]
      : s === 'tell' ? [{ text: end(g) === 'said' ? 'Go to the barn' : 'Talk to Zenobia', marker: 'mz_zenobia' }] : []),
    marks: (_g, s): Marks => (!s ? { mz_zenobia: '!' } : s === 'talan' ? { mz_talan: '?' } : s === 'tell' ? { mz_zenobia: '?' } : {}),
    walk: { cast: ['mz_zenobia', 'mz_talan', 'mz_peran'] },
  },
};

const things: WorldThing[] = [
  { id: 'mzPegsThing', x: BARN.x + BARN.hx, z: BARN.z - 1.4, y: BARN.y, label: 'Look at the door posts', radius: 2.2, look: 'none', when: (g) => at(g, Q) === 'look' && !g.flag('mzPegs'),
    use: (g) => { g.setFlag('mzPegs', 1); g.toast('The four pegs have been drawn clean and laid in a row on the stone, in the order they came out. Whoever took the beam has put up a barn before.'); } },
  { id: 'mzRutsThing', x: BARN.x - 7.6, z: 2726.4, y: BARN.y, label: 'Look at the tracks', radius: 2.6, look: 'none', when: (g) => at(g, Q) === 'look' && !g.flag('mzRuts'),
    use: (g) => { g.setFlag('mzRuts', 1); g.toast('One wheel, sunk deep, and a man\'s boots behind it. There\'s flour trodden into the mud. They stop at the house with the veranda.'); } },
  { id: 'mzFloorThing', x: PORCH.x, z: PORCH.z, y: PORCH.y, label: 'Lift a board', radius: 2.2, look: 'none', when: (g) => at(g, Q) === 'look' && !!g.flag('mzPegs') && !!g.flag('mzRuts'),
    use: (g) => { g.setStage(Q, 'talan'); g.toast('Four of the boards are new oak, as thick as your hand. You turn one over. CUBERT HAIN, MASSEN PASK, BY THE HAND OF W. ANGOVE.'); } },
];

const all = (p: { x: number; y: number; z: number }, fx: number, fz: number): NpcDef['schedule'] => [{ from: 0, to: 24, at: [p.x, p.z], face: [fx, fz], y: p.y, anim: 'idle' }];
const npcs: NpcDef[] = [
  { id: 'mz_zenobia', name: 'Zenobia Pask', title: 'Carpenter, Mizuholm', look: { frame: 'f', skin: '#b87a54', hair: '#5a5048', hairStyle: 2, eyes: '#5a4a2a', tunic: '#5a6a4a', trim: '#c8a870', apron: true, trousers: '#4a3a2e', boots: '#2a2018', lashes: true, age: 0.5, build: 1.05 },
    schedule: all(ZENOBIA, BARN.x, BARN.z), barks: ['Hold that. Tighter.', 'Measure it twice, and then again when I\'m not cross.'] },
  { id: 'mz_talan', name: 'Talan Trewhella', title: 'Was the miller, Mizuholm', look: { skin: '#dcae90', hair: '#c8c0b0', hairStyle: 0, facial: 2, eyes: '#5a6a7a', tunic: '#b8ac94', trim: '#8a7a60', trousers: '#5a5040', boots: '#3a2e22', age: 0.7, build: 1.15 },
    schedule: all(TALAN, TALAN.x + 4, TALAN.z - 3), when: (g) => !(end(g) === 'told' && at(g, Q) === 'done'), barks: ['Mind the boards.', 'Hand-ground. You can taste the shoulder.'] },
  { id: 'mz_peran', name: 'Peran Hain', title: 'Retired, Mizuholm', look: { skin: '#d09a78', hair: '#e8e4dc', hairStyle: 0, facial: 3, eyes: '#4a5a4a', tunic: '#4a3a5a', trim: '#8a7a9a', trousers: '#3a3632', boots: '#241e1a', age: 0.9, build: 0.85 },
    schedule: all(PERAN, PERAN.x + 6, PERAN.z + 5), barks: ['You\'ve missed a bit.', 'I\'m supervising.'] },
];

const items: ItemDef[] = [
  { id: 'mz_peg', name: 'A peg from Mizuholm barn', kind: 'collectible', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'log', a: '#e4cb98', b: '#a88a5a' }, desc: 'Oak, a hand long, and very slightly crooked. Zenobia Pask says every barn should have one peg missing, so somebody has to come back.' },
];

export const MIZUHOLM_CONTENT: RegionContent = { id: 'mizuholm', items, npcs, quests, things, dialogue: { mz_zenobia: zenobia, mz_talan: talan, mz_peran: peran } };
