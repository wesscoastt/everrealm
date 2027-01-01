import type { Appearance } from '../../entities/humanoid';
import type { DialogueTree, GameApi } from '../../game/api';
import { PITCH as H } from '../morrowSteads';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';

// THE SUNDER: "The Strongest Woman in Morrow" (Bru's Pitch, world/morrowSteads.ts).
//
// Concha Bru's weights have always been hollow, with a pinch of the white in them to take the edge off. But it's been a strong summer
// for the white up on the Sunder. They lift now. Since July she's been getting up on that stage twice a night and holding them down,
// and making the face, and she thinks she's a fraud.
//
//   bpStrong (Quico Bru, her brother, in front of the stage):
//   'weights' Pick one up for me, and tell me it's a weight. Three of them, and all three are pulling the wrong way.
//   'concha'  In the tent. They were always hollow. She can't look at that child.
//   'lali'    The child. Two buckets. Her uncle carts slate.
//   'cart'    It's gone over the edge with eleven hundredweight on it, and Lali on the back. (A scene.)
//   'after'   You've been holding down four hundredweight of nothing twice a night since July.
//             bpEnd = 'real' (cast them, and write what they weigh) | 'down' (show them what she really does) | 'same' (it's a show).

const Q = 'bpStrong';
type End = 'real' | 'down' | 'same';
const how = (g: GameApi) => String(g.flag('bpHow') ?? '') as End | '';
const bpEnd = (g: GameApi): End | '' => (at(g, Q) === 'done' ? how(g) : '');
const finish = (g: GameApi, e: End): void => { g.setFlag('bpHow', e); g.setStage(Q, 'done'); g.addMarks(430); g.addXp('melee', 7600); };

const quico: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'a1' : s === 'weights' ? 'aw' : s === 'done' ? 'z1' : s === 'after' ? 'ay' : 'ax'; },
  nodes: {
    a1: { text: 'Two marks to see the strongest woman in Morrow! Four hundredweight, over her head, and she sings!', options: [{ text: 'When does it start?', next: 'a2' }, { text: 'Four hundredweight?', next: 'a1b' }] },
    a1b: { text: 'It’s painted on the side. Would I paint a lie on a thing?', next: 'a2' },
    a2: { text: 'Well, that’s it. She won’t come out. Nine years, and she’s never missed a house. She’s in there with the flap tied.', next: 'a3' },
    a3: { text: 'She says there’s something wrong with the weights. I ask you! What can go wrong with a weight?', next: 'a4' },
    a4: { text: 'You’ve got arms. Go and pick one up, and come and tell her that it’s a weight.', effect: (g) => g.setStage(Q, 'weights') },
    aw: { text: 'They’re up on the stage. There’s the little one, the middle one, and the one on the poster.' },
    ax: { text: 'Is she coming out? There’s a family here from Tenwells. They’ve brought a grandmother.' },
    ay: { text: 'That was my sister. That was my SISTER! I’ve been shouting about her for nine years. I never thought to look.' },
    z1: { text: (g) => (bpEnd(g) === 'real' ? 'The strongest woman in Morrow! THREE hundredweight! Weighed! It cost me four marks to have it weighed. That’s what you pay for the truth.'
      : bpEnd(g) === 'down' ? 'The Woman Who Holds Down the Moon! We’ve had to turn people away. I’d never done it before. I had to ask somebody how it’s done.'
      : 'Four hundredweight, over her head! I keep wanting to tell them about the cart. She won’t have it. She says that it’d spoil it.') },
  },
};

const concha: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'concha' ? 'b1' : s === 'after' ? 'h1' : s === 'done' ? 'z1' : s ? 'bw' : 'b0'; },
  nodes: {
    b0: { text: 'I’m not in.' },
    bw: { text: 'I’m not in. Tell my brother I’ve gone to be a nun.' },
    b1: { text: 'Have you come to laugh?', options: [{ text: 'They’re hollow.', next: 'b2' }, { text: 'They’re going up.', next: 'b2b' }] },
    b2b: { text: 'You noticed. Nobody else has. They didn’t use to.', next: 'b2' },
    b2: { text: 'They were always hollow. It’s a show, my love. It’s four hundred on the side, and forty in the hand, and a pinch of the white in the middle for manners.', next: 'b3' },
    b3: { text: 'Then we came up here for the summer. The white likes it up here. Every week there was less of them.', next: 'b4' },
    b4: { text: 'In June I picked up the big one and there was nothing there. By July I had to hold it down.', options: [{ text: 'You hold them down? In front of people?', next: 'b5' }] },
    b5: { text: 'Twice nightly! I get hold of it, and I make the face. They think that I can’t get it up. I’m trying not to go with it!', next: 'b6' },
    b6: { speaker: 'narrator', text: 'She holds her hands out. The rings have worn right into them, all the way across.', next: 'b7' },
    b7: { text: 'I was a fraud when they weighed forty. What does that make me now? I can’t even pick up nothing.', next: 'b8' },
    b8: { text: 'And there’s that child. She’s at the front every night with her two buckets. I can’t look at her.', effect: (g) => g.setStage(Q, 'lali') },

    h1: { text: 'What did it have on it?', options: [{ text: 'Eleven hundredweight.', next: 'h2' }] },
    h2: { text: 'Don’t be silly.', options: [{ text: 'You’ve been holding those down twice a night since July. They pull harder than they ever weighed.', next: 'h3' }] },
    h3: { speaker: 'narrator', text: 'She looks at her arms. It’s how you’d look at a lodger who’d turned out to be a duke.', next: 'h4' },
    h4: { text: 'I thought I was getting weaker. I thought, it’s my age.', next: 'h5' },
    h5: { text: 'They’re all coming back in. He’ll have taken their money already. What am I going to say to them? It says four hundred on the side.', options: [
      { text: 'Say you lifted a cart. Then get some real ones cast, and paint what they weigh on them.', next: 'i1', moral: { id: 'bpStrong:real', a: 1, tr: { honesty: 3 }, npc: { bp_concha: 10, bp_quico: -5, bp_lali: 15 }, note: 'Told the strongest woman in Morrow to get some weights that weighed something.' } },
      { text: 'Cut the ropes. Show them what you’ve really been doing.', next: 'j1', moral: { id: 'bpStrong:down', a: 1, tr: { honesty: 2, courage: 2 }, npc: { bp_concha: 15, bp_quico: 15, bp_lali: 10 }, note: 'Had Concha Bru show the Sunder what she’d really been holding.' } },
      { text: 'It’s a show. Go out there and make the face.', next: 'k1', moral: { id: 'bpStrong:same', tr: { deception: 2, loyalty: 1 }, npc: { bp_concha: 10, bp_quico: 5 }, note: 'Told Concha Bru that the show was a show, and kept quiet about the weights.' } },
      { text: 'Give me a minute.' },
    ] },
    i1: { text: 'They’d be smaller. Three hundred, if I ate. Three hundred’s not much to look at.', options: [{ text: 'It’s three hundred more than anybody else would be lifting.', next: 'i2' }] },
    i2: { text: 'And I’d have to tell the child.', next: 'i3' },
    i3: { speaker: 'narrator', text: 'There are two buckets under the edge of the tent, and there’s a pair of boots between them.', next: 'i4' },
    i4: { text: 'Well. That’s the child told.', effect: (g) => finish(g, 'real') },
    j1: { text: 'They’d see that there’s nothing in them!', options: [{ text: 'They’d see a woman hold down four hundredweight that wants to go to the moon.', next: 'j2' }] },
    j2: { speaker: 'narrator', text: 'She thinks about that. Something starts at one end of her mouth. It’s been nine years getting there.', next: 'j3' },
    j3: { text: 'Quico! Paint it out. No, all of it! And get me a longer rope.', effect: (g) => finish(g, 'down') },
    k1: { text: 'You don’t think I ought to say?', options: [{ text: 'You lifted a cart. They can think what they like about the rest.', next: 'k2' }] },
    k2: { text: 'I’d know.', next: 'k3' },
    k3: { text: 'But then I always have. It’s only that it’s funny, now.', effect: (g) => finish(g, 'same') },

    z1: { text: (g) => (bpEnd(g) === 'real' ? 'The first night, I got it up to here and I couldn’t get it any further. It was heavy! I could have kissed it. I did, the second night.'
      : bpEnd(g) === 'down' ? 'I let go of the big one on Saturday, on purpose. It took the rope out to the end, and they all stood up. I pulled it in again hand over hand. I sang.'
      : 'I make the face, and I hang on. And I think of that cart, and I’ve got to bite my cheek. Twice nightly.') },
  },
};

const lali: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'lali' ? 'c1' : s === 'done' || s === 'after' ? 'z1' : 'c0'; },
  nodes: {
    c0: { text: 'I can do two buckets. They’ve got stones in. You can look.' },
    c1: { text: 'I can do four buckets. Watch. It’s two buckets, and then it’s two buckets.', options: [{ text: 'What are you in training for?', next: 'c2' }] },
    c2: { text: 'I’m going to be her. You’ve got to eat eggs. I asked her how many and she went all red.', next: 'c3' },
    c3: { text: 'My uncle’s cart’s got eleven hundred on it. He said that nobody could lift that. I said she could. I bet him my buckets.', next: 'c4' },
    c4: { speaker: 'narrator', text: 'Her uncle’s Marçal Tous, who carts slate. He’s backing it round along the edge, with his chin over his shoulder. It’s the wrong shoulder.', next: 'c5' },
    c5: { text: 'I’ve got to go! I ride on the back, and I shout if there’s anything.', effect: (g) => g.setStage(Q, 'cart') },
    z1: { text: (g) => (bpEnd(g) === 'real' ? 'She let me have a go of the real one. I moved it! It went THAT much. She says that’s how she started.'
      : bpEnd(g) === 'down' ? 'I’m in the show! I’m the one who holds the other end of the rope. She says if it goes, I’ve got to let go. I won’t, though.'
      : bpEnd(g) === 'same' ? 'I know they’re hollow. I had a look, in May. I only came to see how she’d do it.' : 'I TOLD him. I told him and told him.') },
  },
};

const marcal: DialogueTree = { start: (g) => (['after', 'done'].includes(at(g, Q) ?? '') ? 'z1' : 'm0'), nodes: {
  m0: { text: 'It’s eleven hundredweight of slate, and it’s for Liftwick. If there’s another road I’d like to hear about it.' },
  z1: { text: 'I said nobody could lift it. I’ve had to buy the child two new buckets. She wanted bigger ones.', next: 'z2' },
  z2: { text: 'I look over both shoulders, now. I look over them in bed.' },
} };

const marcalHold: DialogueTree = { start: () => 'm1', nodes: { m1: { text: 'Don’t talk to me! Get to the cart!' } } };
const gran: DialogueTree = {
  start: (g) => (['after', 'done'].includes(at(g, Q) ?? '') ? 'z1' : 'n1'),
  nodes: {
    n1: { text: 'I’ve been weighed. He said, “Grandmothers by weight,” and he’d got a scale. I was four marks.', next: 'n2' },
    n2: { text: 'I’m a hundred and one next week. I said to them, I want to see something before I go that I’ve not seen.' },
    z1: { text: (g) => (bpEnd(g) === 'down' ? 'I’ve had another week, so I’ve come again. She let it go right up! I was four marks and a half.' : bpEnd(g) === 'real' ? 'It’s a smaller weight, now. I like it better. You can see her being frightened of it.' : 'I saw that cart. Well, that’s me done. They can take me home.') },
  },
};

const over: DialogueTree = { start: () => 'e1', nodes: {
  e1: { speaker: 'narrator', text: 'First it was one wheel, and now it’s two. The cart’s on its belly across the edge, with the slate at the wrong end, and it’s going down by the inch.', next: 'e2' },
  e2: { speaker: 'narrator', text: 'Marçal’s got the mule by the head. He’s saying a name, over and over, and it isn’t the mule’s.', next: 'e3' },
  e3: { as: 'bp_lali', text: 'I shouted! I did shout!', next: 'e4' },
  e4: { speaker: 'narrator', text: 'She’s on the back of it, out over the drop, with both her arms round the tailboard. She hasn’t let go of the bucket.', options: [
    { text: 'Get on the traces, with Marçal.', next: 'f1' }, { text: 'Go out along the cart to her.', next: 'f2' }, { text: 'Shout for Concha.', next: 'f3' },
  ] },
  f1: { speaker: 'narrator', text: 'There’s you, and Marçal, and the mule. You stop it. That’s all you do. Not one of you can get it back an inch.', next: 'g1' },
  f2: { speaker: 'narrator', text: 'You get as far as the axle, and it dips. Everybody stops breathing, and the cart as well. You come back a good deal slower than you went.', next: 'g1' },
  f3: { speaker: 'narrator', text: 'You needn’t have. The flap’s open, and there’s a table gone over.', next: 'g1' },
  g1: { speaker: 'narrator', text: 'Somebody goes past you in stage boots and a dressing gown. There’s about a foot of ground under the tail of the cart. She gets down and puts her back in it.', next: 'g2' },
  g2: { as: 'bp_quico', text: 'Concha! That one’s real! It’s a REAL one!', next: 'g3' },
  g3: { as: 'bp_concha', text: 'I know it’s real. Mind out.', next: 'g4' },
  g4: { speaker: 'narrator', text: 'She makes the face. You’ve heard about the face. For a while, nothing happens. Then you can see grass under the wheel.', options: [{ text: 'PULL!', next: 'g5' }] },
  g5: { speaker: 'narrator', text: 'It comes up, and it comes in, as sweetly as a drawer. It stands on its own wheels, with the child on the back of it. Nobody says anything at all.', next: 'g6' },
  g6: { as: 'bp_lali', text: 'I told him she could.', effect: (g) => { g.quake(0.3); g.setStage(Q, 'after'); } },
} };

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Strongest Woman in Morrow', region: 'sunder', depth: 'quest',
    notes: (g, s) => (({
      weights: 'Concha Bru lifts four hundredweight over her head, twice nightly. Today she won’t come out. She says there’s something wrong with the weights. Her brother’s asked me to pick one up.',
      concha: 'The weights are hollow, and there’s white in them. They’re tied to the stage with new rope, and the rope’s tight. They’re trying to leave. Concha’s in the tent.',
      lali: 'They were always hollow. But since July the white’s been pulling, and she’s been holding them down and pretending to lift them. She’s ashamed. There’s a child with two buckets that she can’t look at.',
      cart: 'Lali’s uncle backed his cart along the edge, and he was looking over the wrong shoulder. She was on the back of it.',
      after: 'Concha Bru lifted a cart with eleven hundredweight of slate on it. Somebody ought to explain that to Concha Bru.',
      done: how(g) === 'real' ? 'She’s got real weights now, and it says what they weigh on the side.' : how(g) === 'down' ? 'They come from all over the Sunder to see the Woman Who Holds Down the Moon.' : 'It still says four hundred on the side. She makes the face, and she tries not to laugh.',
    } as Record<string, string>)[s ?? ''] ?? ''),
    objectives: (g, s) => (s === 'weights' ? [1, 2, 3].map((n) => ({ text: ['Pick up the little weight', 'Pick up the middle weight', 'Pick up the one on the poster'][n - 1], marker: 'bpWeight' + n, done: !!g.flag('bpWeight' + n) }))
      : s === 'concha' ? [{ text: 'Talk to Concha Bru, in the tent', marker: 'bp_concha' }]
      : s === 'lali' ? [{ text: 'Talk to the child with the buckets', marker: 'bp_lali' }]
      : s === 'cart' ? [{ text: 'Get to the cart!', marker: 'bpCart' }]
      : s === 'after' ? [{ text: 'Tell Concha Bru what she’s done', marker: 'bp_concha' }] : []),
    marks: (_g, s): Marks => (!s ? { bp_quico: '!' } : s === 'concha' || s === 'after' ? { bp_concha: '?' } : s === 'lali' ? { bp_lali: '?' } : {}),
    walk: { cast: ['bp_quico', 'bp_concha', 'bp_lali', 'bp_s_cart'] },
  },
};

const weight = (n: number, text: string): WorldThing => ({
  land: 'morrow', id: 'bpWeight' + n, x: H.weights[n - 1].x, y: H.y + 1, z: H.weights[n - 1].z + 1, label: ['Pick up the little weight', 'Pick up the middle weight', 'Pick up the one on the poster'][n - 1], radius: 1.7, look: 'none',
  when: (g) => at(g, Q) === 'weights' && !g.flag('bpWeight' + n),
  use: (g) => { g.toast(text); g.setFlag('bpWeight' + n, 1); if ([1, 2, 3].every((k) => g.flag('bpWeight' + k))) g.setStage(Q, 'concha'); },
});
const CONCHA: Appearance = { frame: 'f', skin: '#c88e68', hair: '#2a1c16', hairStyle: 2, eyes: '#4a3222', tunic: '#a83a3a', trim: '#e0b850', shirt: '#e8dcc4', trousers: '#4a2a3a', boots: '#2a1a14', build: 1.32, height: 1.08, age: 0.42 } as Appearance;
const things: WorldThing[] = [
  weight(1, '100 LB. You get hold of the ring, and you brace your back. It comes up by itself. It goes on coming up until the rope stops it.'),
  weight(2, '200 LB. It’s tied to the boards with a new rope, and the rope’s as tight as a fiddle. It’s pulling the wrong way.'),
  weight(3, '400 LB. There’s a plug in the bottom. It’s hollow, and there’s a lump of the white in it as big as a loaf. It’s nailed down at all four corners.'),
  { land: 'morrow', id: 'bpCart', x: H.edge.x, z: H.edge.z, label: 'Get to the cart', radius: 3, look: 'none', when: (g) => at(g, Q) === 'cart', use: (g) => g.playScene('bp_s_cart', { name: 'The cart', title: 'Eleven hundredweight', look: CONCHA }) },
];

const QUICO: Appearance = { skin: '#c88e68', hair: '#2a1c16', hairStyle: 0, facial: 2, eyes: '#4a3222', tunic: '#3a5a7a', trim: '#e0b850', shirt: '#ece4d0', trousers: '#5a3a3a', boots: '#1e1410', hat: 'wide', hatColor: '#8a2e2e', build: 0.84, height: 0.98, age: 0.44 } as Appearance;
const LALI: Appearance = { frame: 'f', skin: '#b87a54', hair: '#33221a', hairStyle: 4, eyes: '#4a3222', tunic: '#a8723a', trim: '#d8a850', shirt: '#e0d4b8', trousers: '#5a4a3a', boots: '#2a1e16', build: 0.9, height: 0.66, age: 0 } as Appearance;
const MARCAL: Appearance = { skin: '#b07850', hair: '#3a2a20', hairStyle: 3, facial: 1, eyes: '#4a3a2a', tunic: '#5a5a5e', trim: '#8a8a86', shirt: '#c8c0ac', trousers: '#44423e', boots: '#1e1a16', hat: 'cap', hatColor: '#4a4a4a', build: 1.1, height: 1, age: 0.46 } as Appearance;
const GRAN: Appearance = { frame: 'f', skin: '#b88462', hair: '#dcd8d0', hairStyle: 2, eyes: '#4a3a2a', tunic: '#4a3a5a', trim: '#c8a86a', shirt: '#e0d8c4', trousers: '#3a3440', boots: '#2a1e18', hat: 'kerchief', hatColor: '#6a4a7a', cape: '#8a5a4a', build: 1.06, height: 0.84, age: 0.95 } as Appearance;
type At = { x: number; z: number };
const who = (id: string, name: string, title: string, look: Appearance, p: At, face: At, barks: string[], when?: (g: GameApi) => boolean): NpcDef =>
  ({ land: 'morrow', id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: [face.x, face.z], anim: 'idle' }], barks, when }) as NpcDef;
const notCart = (g: GameApi) => at(g, Q) !== 'cart';
const npcs: NpcDef[] = [
  who('bp_quico', 'Quico Bru', 'Does the shouting', QUICO, H.quico, { x: H.quico.x - 1, z: H.quico.z + 8 }, ['And she sings!', 'Two marks! Children one! Grandmothers by weight!']),
  who('bp_concha', 'Concha Bru', 'The strongest woman in Morrow', CONCHA, H.concha, { x: H.concha.x - 3, z: H.concha.z + 5 }, ['I’m not in.', 'Twice nightly.'], notCart),
  who('bp_lali', 'Lali Tous', 'In training', LALI, H.lali, { x: H.lali.x + 1, z: H.lali.z - 8 }, ['Two buckets!', 'It’s eggs. You’ve got to eat eggs.'], notCart),
  who('bp_marcal', 'Marçal Tous', 'Carts slate', MARCAL, H.marcal, H.cart, ['Eleven hundredweight.', 'Is that the edge?'], notCart),
  who('bp_marcal_c', 'Marçal Tous', 'Holding on', MARCAL, H.hold, H.over, ['Lali! Lali!'], (g) => at(g, Q) === 'cart'),
  who('bp_gran', 'Nana Coll', 'From Tenwells', GRAN, H.gran, H.stage, ['I was four marks.', 'Is she on yet?']),
];

export const STRONGEST: RegionContent = {
  id: 'strongest', npcs, quests, things, dialogue: { bp_quico: quico, bp_concha: concha, bp_lali: lali, bp_marcal: marcal, bp_marcal_c: marcalHold, bp_gran: gran, bp_s_cart: over },
};
