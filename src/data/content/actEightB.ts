import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { at, compSays, type Marks } from './kit';
import type { RegionContent } from './types';
import { rowAt } from '../../world/longRow';
import { NERINA } from './actEight';

// THE GREEN, the main story's eighth act, second part (docs/STORY_PLAN.md, "Act VIII. The Green, as built"):
//
//   LXVI  The Strike (storyStrike): the cane pays for the pipe, and the cutters have sat down in it. On warm ground it's up
//         again by morning, so there's never a last field, and nobody at the Long Row has had a day off in fourteen months.
//         They want one day in seven. Aldert Vlam has locked the store, because that's what the book says you do, and he has
//         a letter from the new owner he's frightened to open. You open it with him. Hilda has told him to unlock the store
//         the same day, and to give them the day, and to take it out of the rate. Nerina Bassa is there too, with money.
//         The cutters vote in the street, and they ask you first. `strikeEnd` = 'day' (take Hilda's day at Hilda's price),
//         'bassa' (hold out on Bassa money) or 'alone' (hold out on what's in the store). Whichever, there's less sugar
//         than the Hill Works needs, and somebody in Ambry will have to find another way to pay for heat. That's LXVII.
//
// Cast: Celie Roy, Aldert Vlam, Jem Roy, Old Baptiste; the two Marias; Lambrecht; Nerina Bassa.
//
// Next: LXVII, The Corvo Make an Offer (storyCorvoOffer).

const SK = 'storyStrike';
const ACT = 'The Green';

const st = (g: GameApi) => at(g, SK);
const end = (g: GameApi) => g.flag('strikeEnd') as 'day' | 'bassa' | 'alone' | undefined;
const told = (g: GameApi) => g.flag('bassaDeal') === 'told';
const here = (g: GameApi) => !!st(g);
const voting = (g: GameApi) => st(g) === 'meet' || st(g) === 'vote';

type Pt = { x: number; z: number };
const BOX = rowAt(26, 0);

const MARIA_A = { skin: '#8a5a40', hair: '#1a1412', hairStyle: 5, eyes: '#2a1e16', tunic: '#a84a3a', trim: '#e0c890', trousers: '#5a4a3a', boots: '#3a2e22', top: 6, frame: 'f', lashes: true, build: 1.02, age: 0.25 } as Appearance;
const MARIA_B = { skin: '#5a3a2a', hair: '#8a8078', hairStyle: 6, eyes: '#2a1e16', tunic: '#4a6a7a', trim: '#d8c8a0', trousers: '#4a4236', boots: '#3a2e22', top: 6, frame: 'f', build: 1.2, height: 0.94, age: 0.75 } as Appearance;
const LAMB = { skin: '#d8a888', hair: '#a86a3a', hairStyle: 3, facial: 2, eyes: '#4a5a4a', tunic: '#9a8a62', trim: '#5a4a34', trousers: '#5a4c3a', boots: '#3a2e22', build: 1.3, height: 1.08, age: 0.45 } as Appearance;

const npc = (id: string, name: string, title: string, look: Appearance, p: Pt, face: Pt, when: (g: GameApi) => boolean, anim: 'idle' | 'talk' = 'idle') =>
  ({ land: 'serra' as const, id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z] as [number, number], face: [face.x, face.z] as [number, number], anim }], barks: [] as string[], when });

// ================================================================ Celie Roy (she lives in actSevenH.ts, which asks here first)

export const strikeCelieStart = (g: GameApi): string | null => {
  const s = st(g);
  return !s ? null : s === 'row' ? 's1' : s === 'store' ? 's6' : s === 'back' ? 't1' : s === 'meet' ? 't4' : s === 'vote' ? 't5' : 'u1';
};
export const STRIKE_CELIE: DialogueTree['nodes'] = {
  s1: { text: 'We\'ve sat down. That\'s all it is. You\'d think we\'d set fire to the place, from the look on him.', next: 's2' },
  s2: {
    text: 'You cut a field, it\'s up again in the morning. So there\'s never a last one. There used to be a last one. There was a supper.',
    options: [
      { text: 'When did you last have a day off?', next: 's3' },
      { text: 'What do you want from them?', next: 's4' },
    ],
  },
  s3: { text: 'Fourteen months. I had the afternoon when my sister died.', next: 's2' },
  s4: { text: 'One day in seven. Nobody\'s asked for money. Lambrecht wanted to ask for money, and we told him one thing at a time.', next: 's5' },
  s5: { text: 'So Vlam\'s locked the store. There\'s forty-one of us and two days of bread. He\'s down there now with the key round his neck. Go and see if he\'ll talk to you. He goes red if I do it.', effect: (g) => { if (st(g) === 'row') g.setStage(SK, 'store'); } },
  s6: { text: 'He\'s by the boiling house. Be nice to him if you can stand to. He\'s only ever been told off or told what to do.' },
  t1: { text: 'He\'s unlocked it. He walked up the street and held the key out to me, and he couldn\'t get the string over his ears.', next: 't2' },
  t2: {
    text: 'What did she put in the letter?',
    options: [{ text: 'You can have your day. It comes out of the rate.', next: 't3' }],
  },
  t3: { text: 'So we\'d have a day to sit and be hungry in. She\'s good, isn\'t she? I\'d like to have met her when she was small.', next: 't4' },
  t4: { text: 'It\'s not for me to say yes or no to. Come and stand up the street a bit. They\'ll all want to look at you.', effect: (g) => { if (st(g) === 'back') g.setStage(SK, 'meet'); } },
  t5: {
    text: 'You\'ve read it, and you know her. Go on. What would you do, if you had to get up in the morning and do it?',
    options: [
      { text: 'Take the day. Next year, ask for the money.', effect: (g) => { g.setFlag('strikeEnd', 'day'); g.setStage(SK, 'count'); }, next: 'v1' },
      { text: 'Take the Bassa\'s money and stay sat down.', effect: (g) => { g.setFlag('strikeEnd', 'bassa'); g.setStage(SK, 'count'); }, next: 'v2' },
      { text: 'Stay sat down, and owe nobody.', effect: (g) => { g.setFlag('strikeEnd', 'alone'); g.setStage(SK, 'count'); }, next: 'v3' },
      { text: 'I want to talk to a few of you first.', next: 't6' },
    ],
  },
  t6: { text: 'You do that. We\'re not going anywhere. That\'s the whole idea.' },
  v1: { text: 'Hm. It\'s a day. All right, you lot, you heard. Hands up, and keep them up, I\'m not as quick as I was.' },
  v2: { text: 'I\'ve owed people before. You get used to the feel of it. Right. Hands up, and keep them up while I count.' },
  v3: { text: 'There\'s eleven sacks of meal in there, and a barrel of something with a skin on it. Right. Hands up, and keep them up.' },
  u1: { text: (g) => (end(g) === 'day' ? 'Sunday. We\'ve picked Sunday. Nobody knows what to do with it. Baptiste\'s going to lie in the road.' : end(g) === 'bassa' ? 'That\'s five weeks\' wages in a biscuit tin. I\'ve put it under the bed and I can\'t sleep for it.' : 'Nine sacks. We had a woman walk over from Four Chimneys to ask how it\'s done. I told her you sit down.') },
};

// ================================================================ Aldert Vlam (his lines join his own tree in actSevenH.ts)

export const strikeVlamStart = (g: GameApi): string | null => {
  const s = st(g);
  return !s ? null : s === 'row' ? 'w0' : s === 'store' ? (g.flag('a17Read') ? 'w6' : 'w1') : s === 'done' ? 'w9' : 'w8';
};
export const STRIKE_VLAM: DialogueTree['nodes'] = {
  w0: { text: 'I\'ve nothing to say. I\'ve been told to have nothing to say. I told myself, there\'s nobody else here to do it.' },
  w1: { text: 'In the event of a stoppage, the agent secures the store. Page nine. I\'ve secured it. It\'s very secure.', next: 'w2' },
  w2: {
    text: 'There isn\'t a page ten. I\'ve looked.',
    options: [
      { text: 'There are children up that street with no bread.', next: 'w3' },
      { text: 'What does the owner say?', next: 'w4' },
    ],
  },
  w3: { text: 'I know. I can hear them. I had my dinner at the back of the boiling house so they wouldn\'t see me eat it, and then I couldn\'t eat it.', next: 'w4' },
  w4: { text: 'There\'s a letter. It came down on the noon cart. It\'s got her seal on it. I\'ve dusted round it twice.', next: 'w5' },
  w5: { text: 'You open it. It\'s there on the barrel. If it\'s about me, read that part quietly.' },
  w6: {
    text: 'She says open it. She says it as if I was the one who\'d thought of shutting it. Well. I was.',
    options: [
      { text: 'Give Celie the key yourself.', effect: (g) => { if (st(g) === 'store') { g.setFlag('a17Key', 'him'); g.setStage(SK, 'back'); } }, next: 'w7' },
      { text: 'Give me the key. I\'ll take it up.', effect: (g) => { if (st(g) === 'store') { g.setFlag('a17Key', 'you'); g.setStage(SK, 'back'); } }, next: 'w7b' },
    ],
  },
  w7: { text: 'In front of everybody? Yes. I suppose that\'s how it was locked. Right. Is my collar straight?' },
  w7b: { text: 'Oh, thank you. No. No, wait. I think I\'d have to leave the coast, if I let you do that. I\'ll take it. You could walk behind me.' },
  w8: { text: 'One of the Marias gave me a heel of bread. Out of the store. I signed for it.' },
  w9: { text: (g) => (end(g) === 'day' ? 'It\'s Sundays. I\'ve ruled a line down the book. I\'ve written "nothing" in it, for every Sunday to the end of the year. It looks rather nice.' : 'I report every noon. "Stoppage continues." I\'ve stopped putting "regrettably".') },
};

// ================================================================ The street

const mariaA: DialogueTree = {
  start: (g) => (st(g) === 'done' ? 'z' : 'm1'),
  nodes: {
    m1: { text: 'I\'m Maria. So\'s she. We\'re no relation. Whatever she tells you, I think the other thing.', next: 'm2' },
    m2: { text: 'I say take the day. I\'ve a girl of three. I\'ve seen her asleep and I\'ve seen her waking up. I\'d like to know what she does in between.' },
    z: { text: (g) => (end(g) === 'day' ? 'She talks! She talks the whole time. Nobody told me.' : 'She\'s learned "sit down". She says it to the hens.') },
  },
};
const mariaB: DialogueTree = {
  start: (g) => (st(g) === 'done' ? 'z' : 'm1'),
  nodes: {
    m1: { text: 'Take it out of the rate! They took it out of the rate when they gave us hats. I\'ve still got the hat. It cost me four marks and it\'s a bad hat.', next: 'm2' },
    m2: { text: 'I say we don\'t move. I\'m sixty-three. I\'ve waited longer than this for a kettle.' },
    z: { text: (g) => (end(g) === 'day' ? 'I put my hand up for it in the end. The other Maria was looking at me with that child on her hip.' : 'Best week I\'ve had since the flood. I\'ve darned everything I own.') },
  },
};
const lambrecht: DialogueTree = {
  start: (g) => (st(g) === 'done' ? 'z' : 'l1'),
  nodes: {
    l1: { text: 'I said ask for money. Did she tell you I said that? She\'ll have made it sound greedy.', next: 'l2' },
    l2: { text: (g) => (told(g) ? 'That Bassa girl\'s got a bag with her. I heard what she stood up and said at the Bell. I\'d still sooner take it from her than starve politely.' : 'There\'s a lady with a bag says her family would see us through. I don\'t ask why. When somebody\'s holding out a bag I look at the bag.') },
    z: { text: (g) => (end(g) === 'bassa' ? 'What did I say? The bag.' : end(g) === 'day' ? 'Next year, she says. The money\'s next year. I\'ve written it on the wall so she can see it.' : 'I voted for the bag. I lost. I\'m sitting down as hard as anybody.') },
  },
};
const nerina: DialogueTree = {
  start: (g) => (st(g) === 'done' ? 'z' : told(g) ? 'n1' : 'o1'),
  nodes: {
    // She told the Sunk Bell the truth: this is her own money, and she has walked here with it
    n1: { text: 'It\'s mine. I want to say that first. It isn\'t the bank\'s. I sold my horse, and then I had to walk, which I hadn\'t thought about.', next: 'n2' },
    n2: {
      text: 'It\'s five weeks for forty-one people. I did the sum on the way. I had plenty of time.',
      options: [
        { text: 'What do you want for it?', next: 'n3' },
        { text: 'Does your aunt know?', next: 'n4' },
      ],
    },
    n3: { text: 'I\'d like one of them to look at me. That\'s stupid. It\'s a loan. No interest. I\'ve written that down and signed it, and I don\'t believe anyone in my family ever has.', next: 'n2' },
    n4: { text: 'I had a letter back. It says, "Come home, dear, and bring the drawing." I\'ve been using it to keep the sun off.', next: 'n2' },
    // You kept it quiet at the Landing: this is the bank's money, and it has a string on it
    o1: { text: 'My aunt was so pleased about the drawing. She\'s sent this. Five weeks\' wages for all forty-one. Isn\'t that good of her?', next: 'o2' },
    o2: {
      text: 'You\'re looking at me the way you looked at the buttons.',
      options: [
        { text: 'What does she get?', next: 'o3' },
        { text: 'They don\'t know who owns the next field over, do they?', next: 'o4' },
      ],
    },
    o3: { text: 'First refusal. On the cane. If Miss Harrowgate has to sell. It\'s on the back. I did think somebody ought to turn it over.', next: 'o2' },
    o4: { text: 'No. I was going to tell them. I\'ve been going to tell them since the crossroads.', next: 'o2' },
    z: { text: (g) => (end(g) === 'bassa' ? (told(g) ? 'The older Maria shook my hand. She said it was like a fish. I\'m told that\'s friendly.' : 'They thanked me. All of them, one at a time. I\'d have liked it better if somebody had thrown something.') : (told(g) ? 'They said no, and thank you, and did I want some soup. I had the soup.' : 'They turned it over. Celie read them the back. Nobody shouted. She just handed it to me and said, "You\'ll want that."')) },
  },
};

// ================================================================ The quest

const QUESTS: Record<string, QuestDef> = {
  [SK]: {
    id: SK, name: 'The Strike', story: { chapter: 66, title: 'The Strike', act: ACT }, next: ['storyCorvoOffer', 'fountain'],
    notes: (g, s) => {
      if (s === 'row') return 'The cane pays for the pipe. Word at Pitch Landing is that the cutters at the Long Row have stopped work and sat down in the street.';
      if (s === 'store') return g.flag('a17Read') ? 'Hilda has told Vlam to open the store. He still has the key round his neck.' : 'The cutters want one day off in seven. They\'ve had none in fourteen months, because the cane never stops growing. Aldert Vlam, the crop agent, has locked the food store, and he has a letter from Hilda that he hasn\'t dared to open.';
      if (s === 'back') return 'Vlam has given up the key. Hilda\'s letter says the cutters can have their day, and it comes out of their pay.';
      if (s === 'meet' || s === 'vote') return 'The cutters are going to vote on Hilda\'s answer, in the street. Nerina Bassa is here with enough money to keep them for five weeks. They want to know what I\'d do.';
      if (s === 'count') return 'Celie is counting hands.';
      return end(g) === 'day' ? 'The cutters took Hilda\'s day, and the cut in pay that came with it. They\'ve picked Sundays.' : end(g) === 'bassa' ? 'The cutters are staying sat down, on the Bassa\'s money. No sugar is going up the road to Ambry.' : 'The cutters are staying sat down, on eleven sacks of meal, and they owe nobody. No sugar is going up the road to Ambry.';
    },
    objectives: (g, s) => {
      if (s === 'row') return [{ text: 'Talk to Celie Roy at the Long Row', marker: 'a14_celie' }];
      if (s === 'store') return [
        { text: 'Talk to Aldert Vlam by the boiling house', done: !!g.flag('a17Read'), marker: 'a14_vlam' },
        { text: 'Open the letter on the barrel', done: !!g.flag('a17Read'), marker: 'a17Letter' },
        ...(g.flag('a17Read') ? [{ text: 'Settle the key with Vlam', marker: 'a14_vlam' }] : []),
      ];
      if (s === 'back' || s === 'meet') return [{ text: s === 'back' ? 'Tell Celie what was in the letter' : 'Stand with the cutters, halfway down the street', marker: s === 'back' ? 'a14_celie' : 'a17Box' }];
      if (s === 'vote') return [
        { text: 'Hear what the others think (if you like)', done: false, marker: 'a17_nerina' },
        { text: 'Tell Celie what you\'d do', marker: 'a14_celie' },
      ];
      if (s === 'count') return [{ text: 'Watch the count', marker: 'a17Box' }];
      return [];
    },
    marks: (g, s): Marks => (s === 'row' || s === 'back' || s === 'vote' ? { a14_celie: '?' } : s === 'store' ? { a14_vlam: '?' } : {}),
    advance: (g, s) => (s === 'meet' && g.compNear(BOX.x, BOX.z, 9) ? 'vote' : null),
    walk: {
      cast: ['a14_celie', 'a14_vlam', 'a17_mariaA', 'a17_mariaB', 'a17_lambrecht', 'a17_nerina'],
      auto: { meet: 'vote', count: 'done' },
      from: { quests: { storyCamp7: 'done', storyBrood: 'done', storyCanePitch: 'done', [SK]: 'row' }, flags: { stairCarried: 'piet', broodEnd: 'led', hildaAmbry: 'stood', bassaDeal: 'told' } },
    },
  },
};

const HANDS = (g: GameApi) => (end(g) === 'day' ? 'Twenty-four. That\'s twenty-four for the day.' : end(g) === 'bassa' ? 'Twenty-two. Lambrecht, that\'s one hand, you only get one.' : 'Thirty. Put it down, Jem, you\'re nine. Thirty.');

export const ACT_EIGHT_B: RegionContent = {
  id: 'actEightB',
  npcs: [
    npc('a17_mariaA', 'Maria', 'Cutter', MARIA_A, rowAt(24, -2.2), BOX, here),
    npc('a17_mariaB', 'The other Maria', 'Cutter', MARIA_B, rowAt(27.5, 2.4), BOX, here),
    npc('a17_lambrecht', 'Lambrecht', 'Cutter', LAMB, rowAt(29, -1.6), BOX, here),
    npc('a17_nerina', 'Nerina Bassa', 'Of the Bassa bank', NERINA, rowAt(20.5, 3), BOX, (g) => ['back', 'meet', 'vote', 'count', 'done'].includes(st(g) as string)),
  ],
  dialogue: { a17_mariaA: mariaA, a17_mariaB: mariaB, a17_lambrecht: lambrecht, a17_nerina: nerina },
  quests: QUESTS,
  scenes: [
    {
      // The street, sat down
      id: 'a17Sat', land: 'serra', at: [rowAt(18, 0).x, rowAt(18, 0).z], r: 16, when: (g) => st(g) === 'row',
      beats: [
        { who: 'a17_mariaB', face: 'you', anim: 'talk', say: 'Mind where you walk. That\'s a picket, that is. That\'s Lambrecht\'s legs.' },
        { who: 'comp', say: (g) => compSays(g, { wenna: 'I like them. Can I sit down as well? I\'m going to sit down as well.', ottilie: 'It\'s grown. Since we were last here. I put a stick in that row and I can\'t find the stick.', tam: 'I\'ve never once been in a room with this many people not working and felt bad about it.', ned: 'Is it a picnic?', fdave: 'I\'ve been on strike since I was nineteen. Nobody noticed.', daejon: 'My grandmother cut on this coast. She used to say the only holiday was a hurricane.', disa: 'One day in seven? I\'d want five.', wend: 'It\'s pushing up under them. Can\'t they feel it? No. I suppose they\'ve got used to it.' }) },
      ],
    },
    {
      // The count
      id: 'a17Count', land: 'serra', at: [BOX.x, BOX.z], r: 14, when: (g) => st(g) === 'count',
      beats: [
        { who: 'a14_celie', to: [rowAt(22.5, 0).x, rowAt(22.5, 0).z], face: [BOX.x, BOX.z], anim: 'talk', say: 'Up. Higher. I\'m counting hands, I\'m not counting elbows.', wait: 4 },
        { who: 'a17_mariaA', face: 'a17_mariaB', anim: 'idle', say: 'You\'ve got yours up. You said you wouldn\'t.', wait: 3 },
        { who: 'a17_mariaB', face: 'a17_mariaA', anim: 'idle', say: 'I\'m stretching.', wait: 2.6 },
        { who: 'a14_celie', face: 'you', anim: 'talk', say: HANDS, wait: 3.6 },
        { who: 'a14_celie', face: 'you', anim: 'talk', say: (g) => (end(g) === 'day' ? 'That\'s it, then. Six days, and one. Somebody go and tell Vlam he can breathe.' : 'That\'s it, then. We\'re stopping where we are. Somebody go and tell Vlam. Gently.'), wait: 4, effect: (g) => g.setStage(SK, 'done') },
      ],
    },
  ],
  readables: {
    a17Letter: {
      title: 'A letter to A. Vlam, crop agent',
      body: () => `The seal is plain black wax, with a thumbprint in it.

"Mr Vlam,

If they've stopped, you'll have shut the store. Open it. I'm not paying people to be hungry, they work badly, and I shall want them.

One day in seven is reasonable. I asked your predecessor for the hours and I think he was ashamed of them, because he sent me the tonnage. Give them the day.

It comes out of the rate. A seventh. I can't find it anywhere else. I've looked, and I'll show anyone the book who wants to come up and see it. The hospitals burn four hundred marks of heat a week and I haven't told them what it costs.

You are not going to be dismissed. I say so because you will have been wondering.

H. Harrowgate"

Under that, smaller, as if she'd picked the pen up again:

"Is it true it grows overnight?"`,
      effect: (g) => { if (st(g) === 'store') g.setFlag('a17Read', 1); },
    },
  },
  things: [
    { land: 'serra', id: 'a17Letter', x: rowAt(50.4, 3.2).x, z: rowAt(50.4, 3.2).z, label: 'Open Hilda\'s letter', radius: 2, read: 'a17Letter', when: (g) => st(g) === 'store' },
    { land: 'serra', id: 'a17Box', x: BOX.x, z: BOX.z, label: '', radius: 0, when: (g) => voting(g) || st(g) === 'count' },
  ],
  pieces: [
    { id: 'a17Barrel', kind: 'barrels', x: rowAt(50.4, 3.2).x, z: rowAt(50.4, 3.2).z, when: here },
  ],
};


