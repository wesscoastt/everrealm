import type { Appearance } from '../../entities/humanoid';
import type { DialogueTree, GameApi } from '../../game/api';
import { WARM as H } from '../serraSteads';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';

// THE BURNT REACH: "Only Getting Ready" (the Warm Sand, world/serraSteads.ts).
//
// It's a cure: you're put in hot black sand up to the neck, and it does your back. Five people are in. There are six heads. The
// sixth is a very polite old gentleman who got in for a lie down, and he's waiting for his wife. He's got an elbow over by the
// towels. She's the mountain. He's why the sand's warm, and it's been getting colder.
//
//   sxHead (Jacoba Pell, with the towels):
//   'ask'     Four to ask (flags sxA to sxD): a captain, a honeymoon, a talker and a boy.
//   'him'     The sixth. He's only waiting.
//   'dig'     Jacoba wants him out. Three places to dig (sxE, sxK, sxT): an elbow, a knee, a toe.
//   'owner'   Jacoba's always known. The sand's going cold, and she's been lighting a stove under it.
//   'ears'    Six o'clock, and a long spoon.
//   'choose'  sxEnd = 'go' (go up to her) | 'late' (tell her you'll be late) | 'small' (ask her to send somebody down).

const Q = 'sxHead';
type End = 'go' | 'late' | 'small';
const how = (g: GameApi) => String(g.flag('sxHow') ?? '') as End | '';
const sxEnd = (g: GameApi): End | '' => (at(g, Q) === 'done' ? how(g) : '');
const finish = (g: GameApi, e: End): void => { g.setFlag('sxHow', e); g.setStage(Q, 'done'); g.addMarks(340); g.addXp('mining', 5600); };
const asked = ['sxA', 'sxB', 'sxC', 'sxD'], dug = ['sxE', 'sxK', 'sxT'];
const count = (g: GameApi, l: string[]) => l.filter((f) => g.flag(f)).length;
/** Only once Jacoba's sent you: or you could have asked them all before there was anybody to tell. */
const asking = (g: GameApi, f: string) => at(g, Q) === 'ask' && !g.flag(f);
const ask = (g: GameApi, f: string): void => { g.setFlag(f, true); if (at(g, Q) === 'ask' && count(g, asked) === asked.length) g.setStage(Q, 'him'); };
const dig = (g: GameApi, f: string, said: string): void => { g.setFlag(f, true); g.toast(said); if (at(g, Q) === 'dig' && count(g, dug) === dug.length) g.setStage(Q, 'owner'); };

const jacoba: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'a1' : s === 'dig' ? 'd0' : s === 'him' ? 'aw2' : s === 'owner' ? 'f1' : s === 'ears' ? 'fw' : s === 'choose' ? 'fy' : s === 'done' ? 'z1' : 'aw'; },
  nodes: {
    a1: { text: 'Is it your back? It’s generally backs.', options: [{ text: 'It’s fine, thanks.', next: 'a2' }, { text: 'What is this place?', next: 'a2' }] },
    a2: { text: 'It’s the Warm Sand. You’re put in up to the neck, and you’re left for an afternoon. It does backs, knees and temper.', next: 'a3' },
    a3: { text: 'How many people can you see down there?', options: [{ text: 'Six heads.', next: 'a4' }, { text: 'Five. No, six.', next: 'a4' }] },
    a4: { text: 'I’ve put in five.', next: 'a5' },
    a5: { speaker: 'narrator', text: 'You both look at the sixth. It’s on the end, on its own. It’s an old man’s, and it nods to you.', next: 'a6' },
    a6: { text: 'He’s not in the book. I don’t like to ask him. You can’t go up to a gentleman in that position and say, who are you?', options: [{ text: 'You want me to ask him.', next: 'a7' }] },
    a7: { text: 'I want you to ask the others first. One of them might know him. And it’d be less rude.', effect: (g) => g.setStage(Q, 'ask') },
    aw: { text: 'Kneel down to talk to them. They get cricks.' },
    aw2: { text: 'There’s nothing for it, then. You’ll have to ask him. Be nice about it.' },

    d0: { text: 'Start at the collar. Mind you don’t chip him.' },

    f1: { speaker: 'narrator', text: 'You tell her about the elbow. You tell her about the toe. She folds a towel, and then she folds it again.', next: 'f2' },
    f2: { text: 'You’ve got as far as the toe, then. I didn’t get that far till I was fifteen.', options: [{ text: 'You knew.', next: 'f3' }] },
    f3: { text: 'I was born in that hut. He taught me to count. I used to sit on the elbow.', next: 'f4' },
    f4: { text: 'It’s him that’s warm. It isn’t the sand. There’d be no backs done here without him, and I’ve never told a soul.', options: [{ text: 'Then why did you want him dug out?', next: 'f5' }] },
    f5: { text: 'Put your hand on the ground.', next: 'f6' },
    f6: { speaker: 'narrator', text: 'You do. It’s about as warm as a plate somebody’s finished with.', next: 'f7' },
    f7: { text: 'It was hot when I was a girl. You had to run. It’s gone down every year, and this year I’ve had to put a stove under the towels so they’d not notice.', next: 'f8' },
    f8: { text: 'He’s going out. He’d never say. I thought that if you dug, you’d find something wrong with him, and it could be put right.', options: [{ text: 'He’s waiting for his wife.', next: 'f9' }] },
    f9: { text: 'I know he is. She’s only getting ready. He’s said it every day of my life. He doesn’t say it like he used to.', next: 'f10' },
    f10: { text: 'I think he’s started to think that she isn’t coming.', options: [{ text: 'Who is she?', next: 'f11' }] },
    f11: { speaker: 'narrator', text: 'Behind the hut, the mountain clears its throat. It’s a small one, as they go. There’s a puff of smoke, and then another.', next: 'f12' },
    f12: { text: 'That’s only the Kettle. It does that at six. It’s done it every night since I was born.', options: [{ text: 'Jacoba.', next: 'f13' }] },
    f13: { speaker: 'narrator', text: 'She looks at the mountain. She looks at the old man. She looks at his ears, and how full of sand they are.', next: 'f14' },
    f14: { text: 'Oh, you’re not serious.', next: 'f15' },
    f15: { text: 'There’s a long spoon in the hut. It’s for honey.', effect: (g) => g.setStage(Q, 'ears') },
    fw: { text: 'Do the left one first. It’s the one he turns to you.' },
    fy: { text: 'I can’t hear what she’s saying. I can feel it in my teeth.' },

    z1: { text: (g) => (sxEnd(g) === 'go' ? 'He took the best part of a night to stand up. It was like a hill getting out of a chair. He said, “Thank you for the use of the beach.”' : sxEnd(g) === 'late' ? 'You have to run again! I’ve had to put boards down. And they talk every night at six, and none of us can hear ourselves think.' : 'She’s called Ember. She’s two days old, and she’s set fire to nine towels. I’ve never seen a man so pleased.'), next: 'z2' },
    z2: { text: (g) => (sxEnd(g) === 'go' ? 'It’ll stay warm for forty years, he says. After that I’ll do cold sand, for burns. There’s two lots of smoke of an evening. I have my tea by it.' : sxEnd(g) === 'late' ? 'I’ve put him in the book. Under “paid”, I’ve written “in advance”.' : 'He’s teaching her to count. She’s got as far as one.') },
  },
};

const captain: DialogueTree = { start: (g) => (sxEnd(g) ? 'z1' : asking(g, 'sxA') ? 'h1' : 'hw'), nodes: {
  h1: { text: 'Thirty-one years on the Callis run, and it was getting off that did it. I missed the quay.', options: [{ text: 'Who’s that on the end?', next: 'h2' }] },
  h2: { text: 'The owner’s father. He’s got the look. He’s never said one word about the weather, and you can’t teach that.', next: 'h3' },
  h3: { text: 'I did ask him how long he was in for. He said, “What year is it?” I told him. He said, “Well, she’s always been thorough.”', effect: (g) => ask(g, 'sxA') },
  hw: { text: 'You couldn’t scratch my nose, could you? To the left. Oh, that’s very good of you.' },
  z1: { text: (g) => (sxEnd(g) === 'go' ? 'I was asleep when he got up. I thought it was the tide. I said, “Mind the quay,” and he said that he would.' : sxEnd(g) === 'late' ? 'It’s done my back. It’s done it both sides.' : 'I’ve been spat at by a mountain. I’ve had it put in my log.') },
} };

const pair: DialogueTree = { start: (g) => (sxEnd(g) ? 'z1' : asking(g, 'sxB') ? 'p1' : 'pw'), nodes: {
  p1: { speaker: 'narrator', text: 'There are two heads here, side by side. One’s looking at the sea. The other’s looking at the hut.', next: 'p2' },
  p2: { text: 'It’s our honeymoon. I’ve got the sea.', next: 'p3' },
  p3: { as: 'sx_clotilde', text: 'He said, “You choose, dear.” And then he got in first.', next: 'p4' },
  p4: { text: 'I thought she’d turn round!', next: 'p5' },
  p5: { as: 'sx_clotilde', text: 'How?', options: [{ text: 'Do either of you know the man on the end?', next: 'p6' }] },
  p6: { as: 'sx_clotilde', text: 'I can’t see him. I can see a towel. Ask my husband, he’s got the view.', next: 'p7' },
  p7: { text: 'He’s waiting for his wife. I said that I was waiting for mine to speak to me. He said it gets easier after the first hundred.', effect: (g) => ask(g, 'sxB') },
  pw: { as: 'sx_clotilde', text: 'I’ve got very fond of that towel.' },
  z1: { text: (g) => (sxEnd(g) === 'go' ? 'I’ve told her I’d cross a beach for her. She said, “You could start by turning round.”' : sxEnd(g) === 'late' ? 'They’re still talking, those two, after all that time. I’ve said sorry. I said it to the back of her head.' : 'Clotilde can see the little one from where she is. She’s given me the sea for good.') },
} };

const talker: DialogueTree = { start: (g) => (sxEnd(g) ? 'z1' : asking(g, 'sxC') ? 't1' : 'tw'), nodes: {
  t1: { text: 'Don’t look at him! He’s from the tax.', options: [{ text: 'Who is?', next: 't2' }] },
  t2: { text: 'Him on the end. He’s been here since before I came, and he’s never once been dug up. He just sits there, taking it all in.', next: 't3' },
  t3: { text: 'I’ve talked to him since Monday. I told him about my sister, and the lodger, and what’s under the coal. And do you know what he said?', options: [{ text: 'What did he say?', next: 't4' }] },
  t4: { text: '“Pardon?”', effect: (g) => ask(g, 'sxC') },
  tw: { text: 'There’s nothing under the coal. I made that up. If anybody asks you.' },
  z1: { text: (g) => (sxEnd(g) === 'go' ? 'He could hear me, after you did his ears. He said I ought to be kinder to my sister. So I’ve written to her. I left out the lodger.' : 'He can hear now. He’s asked me to start again from Monday!') },
} };

const boy: DialogueTree = { start: (g) => (sxEnd(g) ? 'z1' : asking(g, 'sxD') ? 'b1' : 'bw'), nodes: {
  b1: { text: 'My brothers put me in. They’ve gone for ices. They said they’d be five minutes.', options: [{ text: 'When was that?', next: 'b2' }] },
  b2: { text: 'Yesterday.', next: 'b3' },
  b3: { text: 'I don’t mind. That man’s been doing me riddles. He’s ever so old. He says he’s in because his wife said she’d only be five minutes.', next: 'b4' },
  b4: { text: 'I said, what’s keeping her? He said she was doing her snow. I don’t know what that means.', effect: (g) => ask(g, 'sxD') },
  bw: { text: 'If you see my brothers, tell them I’m having a horrible time.' },
  z1: { text: (g) => (sxEnd(g) === 'small' ? 'Ember likes me best. She did a bang when I said my name. Dorus! See?' : sxEnd(g) === 'go' ? 'He let me ride on his thumb. My brothers were sick. They were actually sick.' : 'I’ve asked Mam if I can be put in again next week. I’ve got to be good till then. I’ve said I’ll try.') },
} };

const SIXTH_SAYS = 'He’s got a very large, calm face, now you’re down here. His hair’s full of sand. There’s a limpet on his chin.';
const sixth: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'him' ? 'm1' : s === 'ears' ? 'e1' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'm0'; },
  nodes: {
    m0: { text: 'Good afternoon. Don’t mind me. I’m only waiting for my wife.' },
    m1: { speaker: 'narrator', text: SIXTH_SAYS, next: 'm2' },
    m2: { text: 'Good afternoon. I’m not in your way, am I?', options: [{ text: 'They’d like to know who you are.', next: 'm3' }] },
    m3: { text: 'Pardon?', options: [{ text: 'WHO ARE YOU?', next: 'm4' }] },
    m4: { text: 'Ah. I’m waiting for my wife. We’re going out. She’s only getting ready.', options: [{ text: 'How long have you been waiting?', next: 'm5' }] },
    m5: { text: 'Not long. There wasn’t a beach, when I sat down. I thought I’d shut my eyes for a minute, and somebody came and put one on me.', next: 'm6' },
    m6: { text: 'She likes to look nice. She was doing her snow. And then there were trees that year, and she wanted some. You can’t rush it.', options: [{ text: 'Are you stuck?', next: 'm7' }, { text: 'Are you cold?', next: 'm7' }] },
    m7: { text: 'I’m very comfortable. It’s perhaps a little cooler than it was. I expect that’s the time of year.', next: 'm8' },
    m8: { text: 'You haven’t seen her, have you? Only, she’d generally have said something by now.', options: [{ text: 'I’ll keep an eye out.', next: 'm9' }] },
    m9: { speaker: 'narrator', text: 'You stand up. Jacoba’s behind you with a spade. “I heard,” she says. “I’ll not have him catch his death on my beach. Dig him out.”', effect: (g) => g.setStage(Q, 'dig') },

    e1: { text: 'Is it six? I generally know, by the light. She always liked six o’clock.', options: [{ text: 'Hold still.', next: 'e2' }] },
    e2: { speaker: 'narrator', text: 'You get the spoon in. There’s a good deal of sand. There’s a crab, and it isn’t pleased. There’s a coin with a king on it that nobody’s ever heard of.', next: 'e3' },
    e3: { text: 'That tickles! What a very long spoon. I say. Is that the sea? It’s terribly loud, isn’t it?', next: 'e4' },
    e4: { speaker: 'narrator', text: 'You do the other one. And it’s six o’clock. Behind the hut the Kettle clears its throat, and puffs, twice.', next: 'e5' },
    e5: { speaker: 'narrator', text: 'He stops talking. All the sand on the beach jumps, about an inch.', next: 'e6' },
    e6: { text: 'That’s her.', options: [{ text: 'What did she say?', next: 'e7' }] },
    e7: { text: 'She said, “Ready.”', next: 'e8' },
    e8: { text: 'She sounds a bit put out.', options: [{ text: 'She’s said it every night at six.', next: 'e9' }] },
    e9: { text: 'Every night? For how long?', options: [{ text: 'I don’t know. Since before the beach?', next: 'e10' }, { text: 'You had a crab in your ear.', next: 'e10' }] },
    e10: { speaker: 'narrator', text: 'He doesn’t say anything for some time. The sand round your knees is getting warm. Then it’s hot, and you have to stand up.', next: 'e11' },
    e11: { text: 'I thought she’d changed her mind.', effect: (g) => { g.quake(0.3); g.setStage(Q, 'choose'); }, next: 'c1' },

    c1: { text: 'She’s ready. And look at the state of me. I’ve got people on me. I’ve got a little girl who sits on my elbow, she’ll be about sixty. What does one do?', options: [
      { text: 'Go up to her. You’ve kept her waiting long enough.', next: 'g1', moral: { id: 'sxHead:go', a: 1, tr: { loyalty: 2, courage: 1 }, npc: { sx_sixth: 15, sx_jacoba: 5 }, note: 'Sent an old gentleman on the Burnt Reach up to his wife, who’d been ready for some time.' } },
      { text: 'Shout up that you’ll be a bit late. She can’t complain.', next: 'l1', moral: { id: 'sxHead:late', a: 1, tr: { compassion: 2, honesty: 1 }, npc: { sx_sixth: 10, sx_jacoba: 15 }, note: 'Had a mountain told that her husband would be a little late.' } },
      { text: 'Ask her to send somebody down. Haven’t you got family?', next: 's1', moral: { id: 'sxHead:small', a: 1, tr: { generosity: 2 }, npc: { sx_sixth: 15, sx_jacoba: 10 }, note: 'Suggested to an old gentleman on the Burnt Reach that it wasn’t too late for children.' } },
      { text: 'Give me a minute.' },
    ] },
    g1: { text: 'You’re quite right. I’ll have to let them all out first. One can’t stand up with a honeymoon on one’s knees.', next: 'g2' },
    g2: { text: 'Is my hair all right?', options: [{ text: 'There’s a limpet on your chin.', next: 'g3' }, { text: 'You look very well.', next: 'g3' }] },
    g3: { text: 'She gave me that. I’ll leave it on.', effect: (g) => finish(g, 'go') },
    l1: { speaker: 'narrator', text: 'He takes a breath. Jacoba’s hut moves a foot to the left. What he says isn’t a word, and they’ll have heard it in Ambry.', next: 'l2' },
    l2: { speaker: 'narrator', text: 'It’s quiet. Then the Kettle puffs, quite gently, once.', next: 'l3' },
    l3: { text: 'She said, “Take your time, then.” She didn’t mean it. Oh, it’s lovely to hear her not mean it.', effect: (g) => finish(g, 'late') },
    s1: { text: 'Do you know, we never got round to it? We were always just going out.', next: 's2' },
    s2: { speaker: 'narrator', text: 'He says something to the mountain. It goes through the soles of your feet. The mountain doesn’t answer for a while, and then it goes pink round the top.', next: 's3' },
    s3: { speaker: 'narrator', text: 'By his left shoulder, the sand’s begun to lift. It’s about as big as a molehill. It coughs.', next: 's4' },
    s4: { text: 'Oh, she’s got your nose.', next: 's5' },
    s5: { speaker: 'narrator', text: 'He’s saying it to the mountain.', effect: (g) => { g.quake(0.3); finish(g, 'small'); } },
    z1: { text: (g) => (sxEnd(g) === 'small' ? 'Ssh. She’s just gone off. Isn’t she clever? She did that hole in the towel all on her own.' : 'We’re going out in the spring. She’s started getting ready. I said, “I’ll be here.”') },
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Only Getting Ready', region: 'burnt', depth: 'quest',
    notes: (g, s) => (({
      ask: 'At the Warm Sand you’re buried up to the neck for your back. Jacoba Pell’s put in five people, and there are six heads. She wants me to ask the other five who he is.',
      him: 'One says he’s the owner’s father, and one says he’s from the tax. They all say he’s waiting for his wife. I’ll have to ask him.',
      dig: 'He’s waiting for his wife, who’s only getting ready. He’s been there since before the beach. Jacoba’s given me a spade.',
      owner: 'I found his elbow by the towels. I found his knee further on, and his toe’s nearly in the sea. I’d better talk to Jacoba.',
      ears: 'He’s what keeps the sand warm, and he’s going cold. The mountain behind the hut’s been saying something every night at six. He’s got sand in his ears.',
      choose: 'She’s been ready all along. She’s been telling him every night at six, and he couldn’t hear her. He wants to know what to do.',
      done: how(g) === 'go' ? 'The old gentleman’s gone up to his wife. There are two lots of smoke of an evening.' : how(g) === 'late' ? 'He’s going to be a bit late. They talk every night at six, and the sand’s so hot that you have to run.' : 'They’ve got a little girl. She’s called Ember, and she’s knee high. She’s burnt nine towels.',
    } as Record<string, string>)[s ?? ''] ?? ''),
    objectives: (g, s) => (s === 'ask' ? [{ text: `Ask the heads who’s on the end (${count(g, asked)} of 4)`, marker: !g.flag('sxA') ? 'sx_captain' : !g.flag('sxB') ? 'sx_prosper' : !g.flag('sxC') ? 'sx_talker' : 'sx_boy' }]
      : s === 'him' ? [{ text: 'Talk to the head on the end', marker: 'sx_sixth' }]
      : s === 'dig' ? [{ text: `Dig him out (${count(g, dug)} of 3)`, marker: !g.flag('sxE') ? 'sxDigE' : !g.flag('sxK') ? 'sxDigK' : 'sxDigT' }]
      : s === 'owner' ? [{ text: 'Talk to Jacoba Pell', marker: 'sx_jacoba' }]
      : s === 'ears' ? [{ text: 'Get the sand out of his ears', marker: 'sx_sixth' }]
      : s === 'choose' ? [{ text: 'Talk to the old gentleman', marker: 'sx_sixth' }] : []),
    marks: (_g, s): Marks => (!s ? { sx_jacoba: '!' } : s === 'owner' ? { sx_jacoba: '?' } : s === 'him' || s === 'ears' || s === 'choose' ? { sx_sixth: '?' } : {}),
    walk: { cast: ['sx_jacoba', 'sx_captain', 'sx_prosper', 'sx_talker', 'sx_boy', 'sx_sixth'] },
  },
};

const JACOBA: Appearance = { frame: 'f', skin: '#b87a58', hair: '#d0c8bc', hairStyle: 2, eyes: '#4a5a4a', tunic: '#e8e0cc', trim: '#c8704a', shirt: '#f0e8d4', trousers: '#6a5a4a', boots: '#3a2e22', apron: true, build: 1.1, height: 0.95, age: 0.72 } as Appearance;
const CAPTAIN: Appearance = { skin: '#c8886a', hair: '#e0dcd0', hairStyle: 1, facial: 3, eyes: '#4a7a9a', tunic: '#2c3a54', trim: '#c8a860', shirt: '#ece4d0', trousers: '#2e2e34', boots: '#1e1a16', build: 1.15, height: 1.02, age: 0.7 } as Appearance;
const PROSPER: Appearance = { skin: '#d8a482', hair: '#6a4a2e', hairStyle: 3, eyes: '#5a6a4a', tunic: '#6a8a9a', trim: '#e0d0a0', shirt: '#ece4cc', trousers: '#4a4438', boots: '#2e241a', build: 0.95, height: 1, age: 0.15 } as Appearance;
const CLOTILDE: Appearance = { frame: 'f', skin: '#dca888', hair: '#a8583a', hairStyle: 9, eyes: '#4a7a6a', tunic: '#a86a7a', trim: '#e8dcc0', shirt: '#ece4cc', trousers: '#5a4a50', boots: '#3a2a24', freckles: true, build: 0.95, height: 0.97, age: 0.15 } as Appearance;
const TALKER: Appearance = { frame: 'f', skin: '#d09a7a', hair: '#8a7a9a', hairStyle: 2, eyes: '#4a4a5a', tunic: '#7a5a8a', trim: '#e0c890', shirt: '#ece4cc', trousers: '#5a4a4a', boots: '#2e241a', build: 1.2, height: 0.92, age: 0.62 } as Appearance;
const BOY: Appearance = { skin: '#a8704e', hair: '#2a1e16', hairStyle: 5, eyes: '#4a3424', tunic: '#c8a03a', trim: '#7a4a2a', shirt: '#ece4cc', trousers: '#5a5040', boots: '#3a2e22', build: 0.9, height: 0.68, age: 0 } as Appearance;
const SIXTH: Appearance = { skin: '#8a8078', hair: '#c8c0b0', hairStyle: 3, facial: 3, eyes: '#e08a3a', tunic: '#4a4440', trim: '#3a3430', shirt: '#5a524c', trousers: '#3a3430', boots: '#2a2622', build: 1.25, height: 1.05, age: 0.9 } as Appearance;

type At = { x: number; z: number };
const head = (id: string, name: string, title: string, look: Appearance, p: At, barks: string[], way = 1, when?: (g: GameApi) => boolean): NpcDef =>
  ({ land: 'serra', id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: [p.x, p.z + way * 9], anim: 'idle' }], barks, when, sunk: 1.36 * (look.height ?? 1) }) as NpcDef;
const spade = (id: string, f: string, p: At, said: string): WorldThing => ({ land: 'serra', id, x: p.x, z: p.z, label: 'Dig', radius: 2.4, look: 'none', when: (g: GameApi) => at(g, Q) === 'dig' && !g.flag(f), use: (g: GameApi) => dig(g, f, said) }) as WorldThing;
const things: WorldThing[] = [
  spade('sxDigE', 'sxE', H.elbow, 'You dig by the towels, where the ground’s a bit high. You find an elbow. It’s the size of a sofa. It’s nowhere near him.'),
  spade('sxDigK', 'sxK', H.knee, 'You dig further along. It’s a knee. Somebody’s scratched a hopscotch on it, a long time ago.'),
  spade('sxDigT', 'sxT', H.toe, 'You dig nearly at the water. It’s a toe. It moves. “Sorry,” somebody calls, a long way behind you. “Was that you?”'),
];

const npcs: NpcDef[] = [
  { land: 'serra', id: 'sx_jacoba', name: 'Jacoba Pell', title: 'Warm sand, by the afternoon', look: JACOBA, schedule: [{ from: 0, to: 24, at: [H.jacoba.x, H.jacoba.z], face: [H.jacoba.x + 6, H.jacoba.z + 8], anim: 'idle' }], barks: ['It does backs, knees and temper.', 'You’ll be wanting a towel.'] } as NpcDef,
  // The heads: whole people, sunk in the ground to the neck (NpcDef.sunk)
  head('sx_captain', 'Gustave Rook', 'In for his back', CAPTAIN, H.heads[0], ['You couldn’t scratch my nose?']),
  head('sx_prosper', 'Prosper Fenn', 'On his honeymoon', PROSPER, H.heads[1], ['It’s a lovely view, dear.']),
  head('sx_clotilde', 'Clotilde Fenn', 'On her honeymoon', CLOTILDE, H.heads[2], ['I’ve got a towel.'], -1),
  head('sx_talker', 'Honorine Tapp', 'In since Monday', TALKER, H.heads[3], ['And I said to her, I said.', 'Don’t look at him!']),
  head('sx_boy', 'Dorus', 'In since yesterday', BOY, H.heads[4], ['Have you seen my brothers?']),
  head('sx_sixth', 'The sixth head', 'Waiting for his wife', SIXTH, H.sixth, ['Good afternoon.', 'Don’t mind me.'], 1, (g) => sxEnd(g) !== 'go'),
];

export const GETTING_READY: RegionContent = {
  id: 'gettingReady', npcs, quests, things, dialogue: { sx_jacoba: jacoba, sx_captain: captain, sx_prosper: pair, sx_clotilde: pair, sx_talker: talker, sx_boy: boy, sx_sixth: sixth },
};
