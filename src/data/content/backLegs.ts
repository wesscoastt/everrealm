import type { Appearance } from '../../entities/humanoid';
import type { DialogueTree, GameApi } from '../../game/api';
import { MOLL as H } from '../morrowSteads';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';

// THE GLADES: "Back Legs" (Moll's Pool, world/morrowSteads.ts).
//
// The Moll comes up at three, has a look round and goes down again. She's forty foot of painted sailcloth with two Culpins in her.
// Alf Culpin's father saw the real one, once, and nobody believed him, so he made one. The back half's trodden on a bun. And there
// is a real one. She's been coming to see the suit for fifty-one years, and she's brought it a fish.
//
//   mpLegs (Bet Culpin, with the buns):
//   'suit'    Look at her, in the boathouse. She's got boots on.
//   'alf'     He's the front. One kick's left.
//   'show'    Three o'clock. (A scene.)
//   'berta'   Berta Mestre paints beasts for the cabinet in Callis. She's drawn all of it.
//   'choose'  Alf, with the fish. mpEnd = 'her' (put the suit away) | 'legs' (as long as they're looking at you) | 'book' (send the picture).

const Q = 'mpLegs';
type End = 'her' | 'legs' | 'book';
const how = (g: GameApi) => String(g.flag('mpHow') ?? '') as End | '';
const mpEnd = (g: GameApi): End | '' => (at(g, Q) === 'done' ? how(g) : '');
const finish = (g: GameApi, e: End): void => { g.setFlag('mpHow', e); g.setStage(Q, 'done'); g.addMarks(330); g.addXp('swimming', 5600); };

const bet: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'a1' : s === 'done' ? 'z1' : s === 'berta' || s === 'choose' ? 'ay' : 'aw'; },
  nodes: {
    a1: { text: 'Stand still. Turn round. Now bend your knees.', options: [{ text: 'Why?', next: 'a2' }, { text: 'Bend your knees.', next: 'a2' }] },
    a2: { text: 'You’ve got lovely back legs.', next: 'a3' },
    a3: { text: 'It’s only an expression. No, it isn’t. Can you hold your breath?', options: [{ text: 'What’s going on?', next: 'a4' }] },
    a4: { text: 'You’ll have come to see the Moll. She’s forty foot long. She comes up at three, and she has a look round. It’s a mark each, with a bun.', next: 'a5' },
    a5: { speaker: 'narrator', text: 'There’s a girl sitting by the path with her foot up on a bucket. It’s about the size of the bucket.', next: 'a6' },
    a6: { text: 'That’s our Posy. She’s the back half. She was, till she trod on a bun.', options: [{ text: 'The back half of what?', next: 'a7' }] },
    a7: { speaker: 'narrator', text: 'She looks at the stand, and the people on it. She looks at you. She says nothing, very clearly.', next: 'a8' },
    a8: { text: 'Our Alf’s round by the boathouse. He’s the front. Go and have a look at her, and mind you shut the door after.', effect: (g) => g.setStage(Q, 'suit') },
    aw: { text: 'It’s in the boathouse. Three o’clock, and I’ve sold eleven buns.' },
    ay: { text: 'I’ve given them all their money back. Nobody took it. There’s one of them still standing there with his mouth open, and I’ve put a bun in it.' },
    z1: { text: (g) => (mpEnd(g) === 'her' ? 'It’s a mark for a bun, and the pond’s free. We had nine here on Tuesday. She came up at ten past six, and there was only me.'
      : mpEnd(g) === 'legs' ? 'Posy’s back in. She says that somebody’s been walking in her legs. I said you’d a longer stride.'
      : 'There’s a gentleman here who wants to know what she weighs. I said, well, you ask her.') },
  },
};

const posy: DialogueTree = { start: (g) => (mpEnd(g) ? 'z1' : 'p0'), nodes: {
  p0: { text: 'It was a currant one.' },
  z1: { text: (g) => (mpEnd(g) === 'her' ? 'I’m nineteen, and I’ve been the back of a lizard since I was eleven. I can go out! I don’t know where people go.'
    : mpEnd(g) === 'legs' ? 'She came past again on Thursday. I kept ever so still. She gave me a fish. I’ve never been so proud in my life.'
    : 'I show them round. I do the voice. I say, “And this is where she’d be, if she was here.” They write it down!') },
} };

const alf: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'alf' ? 'b1' : s === 'show' ? 'bs' : s === 'choose' ? 'd1' : s === 'done' ? 'z1' : s === 'berta' ? 'by' : 'b0'; },
  nodes: {
    b0: { text: 'Boathouse is private. It’s only boats.' },
    bs: { text: 'Down the slip, and in at the back. Mind my belt, it’s all there is.' },
    by: { speaker: 'narrator', text: 'He’s standing there, dripping. He’s holding a fish. It isn’t a good time.' },
    b1: { text: 'She’s beautiful, isn’t she?', options: [{ text: 'She’s got boots on.', next: 'b2' }, { text: 'She is.', next: 'b2' }] },
    b2: { text: 'You can’t see those from the stand. My dad made her. I was your end, when I was ten.', next: 'b3' },
    b3: { text: 'He’d seen the real one. He had! Once, in a March, with a mist on. He told everybody, and they came in boats from all over. And she didn’t come up.', next: 'b4' },
    b4: { text: 'They laughed at him for a year. So he went in that shed, and he didn’t come out of it till June.', next: 'b5' },
    b5: { text: 'I’ve done it fifty-one years. I always have a look round when I’m down there. Just in case.', options: [{ text: 'What do I have to do?', next: 'b6' }] },
    b6: { text: 'One kick’s left, and two’s right. Three’s down. Four’s cramp. You breathe through the reed, and don’t laugh, because it comes up as bubbles.', effect: (g) => g.setStage(Q, 'show') },

    d1: { speaker: 'narrator', text: 'He’s still dripping. He’s taken his coat off, and he’s put it round the fish.', next: 'd2' },
    d2: { text: 'It’s a bream. It’s a good one.', next: 'd3' },
    d3: { text: 'I’ve been down there looking about for her all this time. She’ll have been behind me.', next: 'd4' },
    d4: { text: 'I thought he’d made it up. My dad. I told him I believed him. I did fifty-one years of it, and I thought he’d made it up.', options: [{ text: 'What do you want to do about her?', next: 'd5' }] },
    d5: { text: 'I don’t know. There’s that painter. And it’ll be three o’clock again tomorrow. What would you do?', options: [
      { text: 'Put the suit away. Let her come up when she wants to.', next: 'e1', moral: { id: 'mpLegs:her', a: 1, tr: { honesty: 2, compassion: 1 }, npc: { mp_alf: 10, mp_bet: -5, mp_posy: 10, mp_berta: 5 }, note: 'Had the Culpins put the Moll away, and leave the pool to the Moll.' } },
      { text: 'Keep doing the show. As long as they’re looking at you, nobody’s looking for her.', next: 'f1', moral: { id: 'mpLegs:legs', a: 1, tr: { loyalty: 2, deception: 2 }, npc: { mp_alf: 15, mp_bet: 15, mp_posy: 5, mp_berta: 5 }, note: 'Kept the false Moll going, so that nobody would look for the real one.' } },
      { text: 'Let Berta send her picture. Your dad ought to be right in a book.', next: 'h1', moral: { id: 'mpLegs:book', tr: { honesty: 3 }, npc: { mp_alf: 10, mp_bet: 10, mp_berta: 15 }, note: 'Had the Moll of Moll’s Pool put in a book, with Aldous Culpin’s name by her.' } },
      { text: 'I’ll think about it.' },
    ] },
    e1: { text: 'There’d be no three o’clock. They’d come all this way, and it’d be a pond.', options: [{ text: 'And some days it wouldn’t.', next: 'e2' }] },
    e2: { speaker: 'narrator', text: 'He laughs. It takes him by surprise.', next: 'e3' },
    e3: { text: 'I’ll fold her up nicely. I’ll not burn her. She’s had a follower. You can’t burn a thing that’s had a follower.', effect: (g) => finish(g, 'her') },
    f1: { text: 'You’re telling me to go on being a liar?', options: [{ text: 'You’d be the best friend she’s got.', next: 'f2' }] },
    f2: { speaker: 'narrator', text: 'He looks at the boathouse. He sits up a bit.', next: 'f3' },
    f3: { text: 'I’ll have to do something about those boots, then. If the painter saw them, anybody could.', next: 'f4' },
    f4: { text: 'And I’ll put the fish back. It isn’t right to keep it. I’d be taking it under false pretences.', effect: (g) => finish(g, 'legs') },
    h1: { text: 'With his name in it?', options: [{ text: 'With his name in it.', next: 'h2' }] },
    h2: { text: 'Aldous Culpin. They put “well-known locally” on his stone. It was my uncle’s idea of a joke.', next: 'h3' },
    h3: { text: 'She’s got to put “no nets”. She’s got to put it big. And I’m keeping this fish.', effect: (g) => finish(g, 'book') },

    z1: { text: (g) => (mpEnd(g) === 'her' ? 'I sit here of an evening. I don’t look for her. I’ve my back to the water, as often as not. I find that’s the way to do it.'
      : mpEnd(g) === 'legs' ? 'I’ve put fins on the boots. And I take her a bream on Sundays. You’ve got to keep your end up.'
      : 'It’s on page four. “First seen by A. Culpin.” I’ve had it cut on the stone, under the other. My uncle’d be livid.') },
  },
};

const berta: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'berta' ? 'c1' : s === 'choose' ? 'cw' : s === 'done' ? 'z1' : 'c0'; },
  nodes: {
    c0: { text: 'I paint beasts, for the cabinet in Callis. I’m very much looking forward to this one. I’ve brought extra brown.' },
    cw: { text: 'I’ll wait. I can always do some more of the fish.' },
    c1: { text: 'It’s had four legs every day this week, and they’ve all had laces. Today there were eight.', options: [{ text: 'I don’t know what you mean.', next: 'c2' }, { text: 'You knew?', next: 'c2' }] },
    c2: { text: 'I’ve been here for nine days. I’ve done a very good study of the boots.', next: 'c3' },
    c3: { text: 'And then there was the other one. I only saw its back. There were lilies growing on it, and they were out.', next: 'c4' },
    c4: { speaker: 'narrator', text: 'She turns her board round. It’s all there. There’s the suit, and there’s a long low shape beside it, with its head on one side. She’s drawn the fish.', next: 'c5' },
    c5: { text: 'If I send this there’ll be forty people here by the end of the month. Some of them would be very good people. One of them would bring a net.', next: 'c6' },
    c6: { text: 'It’s my job to send it. I’d like somebody to tell me something, before I do my job. Ask the old man. It’s his lizard.', effect: (g) => g.setStage(Q, 'choose') },
    z1: { text: (g) => (mpEnd(g) === 'her' ? 'I sent them the boots. I wrote, “This is all there is.” It is, most days. I’ve taken a room for the spring.'
      : mpEnd(g) === 'legs' ? 'I wrote “A hoax, but well made.” Nobody who knows anything will ever come here again. I’ve hung the other one over my bed.'
      : 'They’ve put NO NETS in red, at the top, and I had the Assembly stamp it. A man came with a net anyway. The Moll ate it.') },
  },
};

const show: DialogueTree = { start: () => 's1', nodes: {
  s1: { speaker: 'narrator', text: 'It’s dark, and it smells of fifty-one years of Culpins. You’ve got a pole on your shoulder, and Alf’s belt. Then the water comes up, and it all goes quiet.', next: 's2' },
  s2: { speaker: 'narrator', text: 'One kick.', options: [{ text: 'Left.', next: 's3' }, { text: 'Right.', next: 's3b' }] },
  s3: { speaker: 'narrator', text: 'You go left. It’s like being the end of somebody else’s sentence.', next: 's4' },
  s3b: { speaker: 'narrator', text: 'You go right. Alf goes left. “OOOH!” goes the stand. They’ve never seen her do that.', next: 's4' },
  s4: { speaker: 'narrator', text: 'You hear Bet’s bell, a long way up. You hear somebody drop a bun. You’re enjoying it, which you hadn’t expected.', next: 's5' },
  s5: { speaker: 'narrator', text: 'Three kicks. You go down. And something’s got hold of the tail.', options: [{ text: 'Kick, to tell him it’s caught.', next: 's6' }, { text: 'Pull back.', next: 's6b' }] },
  s6: { speaker: 'narrator', text: '“That’s not me,” says Alf, down the reed. “I’m in front of you.”', next: 's7' },
  s6b: { speaker: 'narrator', text: 'You pull. It pulls. “Will you stop that?” says Alf, down the reed. “I’m in front of you.”', next: 's7' },
  s7: { speaker: 'narrator', text: 'There’s a place by your face where the darning’s gone. You put your eye to it. There’s an eye there already.', next: 's8' },
  s8: { speaker: 'narrator', text: 'It’s the size of a dinner plate, and it’s gold. It isn’t the bottom of any bottle.', options: [{ text: 'Keep still.', next: 's9' }, { text: 'Kick him. A lot.', next: 's9b' }] },
  s9: { speaker: 'narrator', text: 'You keep still. Alf gives you two kicks, and then two more. Then he turns round to see what’s the matter.', next: 's10' },
  s9b: { speaker: 'narrator', text: '“Four?” says Alf. “Is that cramp?” And then he turns round.', next: 's10' },
  s10: { speaker: 'narrator', text: 'She’s a good deal more than forty foot. She’s got lilies on her. She goes along the suit with her nose, from your end to his, as you’d go along a shelf for a book.', next: 's11' },
  s11: { speaker: 'narrator', text: 'She’s brought a fish. She puts it down in front of the bottle eyes. She backs off a bit, and she waits.', next: 's12' },
  s12: { as: 'mp_alf', text: 'Oh. Oh, my love. It’s only me.', next: 's13' },
  s13: { speaker: 'narrator', text: 'She waits a while longer. Then she goes, and all the water in the pool goes with her, and comes back.', next: 's14' },
  s14: { speaker: 'narrator', text: 'When you come up the slip, there’s nobody on the stand who can speak. One of them’s painting very fast.', effect: (g) => { g.quake(0.25); g.setStage(Q, 'berta'); } },
} };

const guest: DialogueTree = {
  start: (g) => (mpEnd(g) ? 'z1' : ['berta', 'choose'].includes(at(g, Q) ?? '') ? 'n3' : 'n1'),
  nodes: {
    n1: { text: 'I’ve been four times. The first time, I cried. They’re very good buns.' },
    n3: { text: 'That one was better.', next: 'n4' },
    n4: { text: 'I said to the lady, I’d pay two marks for that one.' },
    z1: { text: (g) => (mpEnd(g) === 'her' ? 'I’ve been here since Tuesday. I’ve seen a duck. I’ve never been so excited about a duck.' : mpEnd(g) === 'legs' ? 'She did a turn today. I don’t think she’s as good as she was. Don’t tell the lady.' : 'I was here before it was in the book. I tell everybody. There’s a good deal more of everybody now.') },
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Back Legs', region: 'glades', depth: 'quest',
    notes: (g, s) => (({
      suit: 'People come to Moll’s Pool from all over to see the Moll. Bet Culpin says I’ve got lovely back legs. I’m to go and look at something in the boathouse.',
      alf: 'The Moll’s made of sailcloth, and she’s got boots on. Somebody’s darned her for years. Alf Culpin’s the front.',
      show: 'Alf’s father saw a real one, once, and they laughed at him. So he made one. It’s nearly three o’clock, and I’m the back legs.',
      berta: 'There’s a real one. She brought the suit a fish. Everybody on the stand saw it, and one of them’s a painter.',
      choose: 'Berta Mestre paints beasts for Callis, and she’s drawn the lot. If she sends it, people will come, and somebody will bring a net. She says to ask Alf.',
      done: how(g) === 'her' ? 'The suit’s put away. The Moll comes up when she likes, and nobody knows when that is.' : how(g) === 'legs' ? 'The Moll still comes up at three, with boots on. Nobody’s looking for the other one.' : 'The Moll’s in a book, and so is Aldous Culpin. It says NO NETS, in red.',
    } as Record<string, string>)[s ?? ''] ?? ''),
    objectives: (_g, s) => (s === 'suit' ? [{ text: 'Look in the boathouse', marker: 'mpSuit' }]
      : s === 'alf' ? [{ text: 'Talk to the front', marker: 'mp_alf' }]
      : s === 'show' ? [{ text: 'Get into the back legs, at the slip', marker: 'mpGo' }]
      : s === 'berta' ? [{ text: 'Talk to the one who’s painting', marker: 'mp_berta' }]
      : s === 'choose' ? [{ text: 'Talk to Alf Culpin, by the boathouse', marker: 'mp_alf' }] : []),
    marks: (_g, s): Marks => (!s ? { mp_bet: '!' } : s === 'alf' || s === 'choose' ? { mp_alf: '?' } : s === 'berta' ? { mp_berta: '?' } : {}),
    walk: { cast: ['mp_bet', 'mp_alf', 'mp_s_show', 'mp_berta'] },
  },
};

const ALF: Appearance = { skin: '#d8a482', hair: '#d8d4c8', hairStyle: 3, facial: 2, eyes: '#4a7a8a', tunic: '#5a6a4a', trim: '#a89a6a', shirt: '#d8d0b8', trousers: '#4a4a3e', boots: '#2a241c', build: 1.02, height: 0.96, age: 0.72 } as Appearance;
const things: WorldThing[] = [
  { land: 'morrow', id: 'mpSuit', x: H.look.x, z: H.look.z, label: 'Look at the Moll', radius: 2.6, look: 'none', when: (g) => at(g, Q) === 'suit', use: (g) => { g.toast('She’s forty foot of sailcloth, painted green. Her eyes are the bottoms of two bottles. She’s got four boots, and one of them’s odd. Somebody’s been darning her for years.'); g.setStage(Q, 'alf'); } },
  { land: 'morrow', id: 'mpGo', x: H.slip.x, z: H.slip.z, label: 'Get into the back legs', radius: 2.6, look: 'none', when: (g) => at(g, Q) === 'show', use: (g) => g.playScene('mp_s_show', { name: 'Alf', title: 'The front', look: ALF }) },
];

const BET: Appearance = { frame: 'f', skin: '#dca888', hair: '#b8a890', hairStyle: 2, eyes: '#5a6a4a', tunic: '#a8583a', trim: '#e0c890', shirt: '#ece4cc', trousers: '#5a4a3a', boots: '#2e241a', apron: true, build: 1.18, height: 0.95, age: 0.66 } as Appearance;
const POSY: Appearance = { frame: 'f', skin: '#e0b090', hair: '#b8864a', hairStyle: 9, eyes: '#4a7a6a', tunic: '#5a8a6a', trim: '#d8c890', shirt: '#ece4cc', trousers: '#5a5040', boots: '#3a2e22', freckles: true, build: 0.96, height: 0.98, age: 0.1 } as Appearance;
const BERTA: Appearance = { frame: 'f', skin: '#b07c58', hair: '#2a1e18', hairStyle: 14, eyes: '#4a3424', tunic: '#e0d8c4', trim: '#8a5a3a', shirt: '#ece4cc', trousers: '#5a3e4a', boots: '#3a2a20', apron: true, build: 0.94, height: 1.02, age: 0.36 } as Appearance;
const GUEST: Appearance = { skin: '#c08a66', hair: '#4a3626', hairStyle: 3, facial: 1, eyes: '#4a5a3a', tunic: '#6a7a8a', trim: '#c8b070', shirt: '#ece4d0', trousers: '#5a4e40', boots: '#2e2418', hat: 'straw', hatColor: '#d0b070', build: 1.2, height: 0.97, age: 0.5 } as Appearance;
type At = { x: number; z: number };
const who = (id: string, name: string, title: string, look: Appearance, p: At, face: At, barks: string[], anim = 'idle', when?: (g: GameApi) => boolean): NpcDef =>
  ({ land: 'morrow', id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: [face.x, face.z], anim }], barks, when }) as NpcDef;
const npcs: NpcDef[] = [
  who('mp_bet', 'Bet Culpin', 'Buns, and the Moll', BET, H.bet, { x: H.bet.x, z: H.bet.z - 8 }, ['A mark each, with a bun!', 'She comes up at three. She’s very regular.']),
  who('mp_posy', 'Posy Culpin', 'The back half', POSY, H.posy, { x: H.posy.x + 4, z: H.posy.z - 6 }, ['It was a currant one.', 'Ow.'], 'seated'),
  who('mp_alf', 'Alf Culpin', 'The front half', ALF, H.alf, { x: H.alf.x + 8, z: H.alf.z + 2 }, ['It’s only boats.', 'One kick’s left.']),
  who('mp_berta', 'Berta Mestre', 'Paints beasts', BERTA, H.berta, H.pool, ['I’ve brought extra brown.', 'Would you mind? You’re in my swamp.']),
  who('mp_guest', 'Gaspar Rull', 'Has been before', GUEST, H.guest, H.pool, ['Ssh!', 'Is it three yet?']),
];

export const BACK_LEGS: RegionContent = {
  id: 'backLegs', npcs, quests, things, dialogue: { mp_bet: bet, mp_posy: posy, mp_alf: alf, mp_berta: berta, mp_guest: guest, mp_s_show: show },
};
