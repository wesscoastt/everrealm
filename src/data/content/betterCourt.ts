import type { DialogueTree, GameApi } from '../../game/api';
import { TALLY } from '../../world/court';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import { face, look, who, X } from './muchBetter';
import type { RegionContent } from './types';

// The Basket Ball court at Much Better (docs/MUCH_BETTER.md; the game's game/Hoops.ts, who plays is data/hoopTeams.ts).
//
//   mbHole "A Hole in It": a young man from Head Office would like to know why nobody's thought of cutting a hole in the bottom of the basket.
//     Everybody's thought of it. ask -> tam -> back -> done
//     hpAsk1..3 (who you've asked)   hpHole = 'no' (it's still got a bottom) | 'tam' (he cut it himself) | 'cut' (you did, behind his back)

const Q = 'mbHole';
const fl = (g: GameApi, k: string) => String(g.flag(k) ?? ''), hole = (g: GameApi) => fl(g, 'hpHole');
const asked = (n: number) => (g: GameApi) => { g.setFlag('hpAsk' + n, 1); const k = [1, 2, 3].filter((i) => g.flag('hpAsk' + i)).length; if (k >= 3) { g.setStage(Q, 'tam'); g.toast('That’s three people, and none of them would look at the basket. Ask the man with the ladder.'); } else g.toast(`${k} of 3.`); };
const wants = (n: number) => (g: GameApi) => at(g, Q) === 'ask' && !g.flag('hpAsk' + n);
const play = (id?: string) => (g: GameApi) => g.hoops?.(id);

const L = {
  bloor: look({ frame: 'f', skin: '#c98a62', hair: '#8a8680', hairStyle: 4, tunic: '#2f5a4a', trim: '#f0c040', trousers: '#3a3a40', build: 1.05, age: 0.55 }),
  ossie: look({ skin: '#8a5a3c', hair: '#2a201c', hairStyle: 1, tunic: '#a8281e', trim: '#ffe08a', trousers: '#26303a', hat: 'cap', hatColor: '#ffe08a', build: 1.1, age: 0.35, beard: true }),
  tam: look({ skin: '#d8a684', hair: '#e4e0d8', hairStyle: 1, tunic: '#7a6a4a', trim: '#c8b080', trousers: '#4a4438', boots: '#3a2a20', build: 0.88, age: 0.85, beard: true }),
  sister: look({ frame: 'f', skin: '#e0b494', hair: '#e8e4dc', hairStyle: 2, tunic: '#2a2c34', trim: '#f4f0e4', trousers: '#2a2c34', hat: 'coif', hatColor: '#f4f0e4', build: 0.9, age: 0.9 }),
  colin: look({ skin: '#d09a74', hair: '#7a5230', hairStyle: 3, tunic: '#5a7a9a', trim: '#e8dcc0', trousers: '#4a4a52', build: 0.86, height: 1.14, age: 0.25 }),
  bee: look({ frame: 'f', skin: '#a06a46', hair: '#1e1614', hairStyle: 5, tunic: '#e0702a', trim: '#f4efe2', trousers: '#3a4a5a', build: 0.8, height: 0.78, age: 0 }),
  jukes: look({ skin: '#70452c', hair: '#16110f', hairStyle: 1, tunic: '#1a1a22', trim: '#e0b040', trousers: '#1a1a22', boots: '#c8322a', build: 1.05, height: 1.06, age: 0.2 }),
  jukes2: look({ skin: '#70452c', hair: '#16110f', hairStyle: 3, tunic: '#e0b040', trim: '#1a1a22', trousers: '#e0b040', boots: '#c8322a', build: 1.1, height: 1.07, age: 0.25 }),
  edwin: look({ skin: '#e4bc9c', hair: '#a8643a', hairStyle: 1, freckles: true, tunic: '#4a4e5a', trim: '#f4efe2', trousers: '#33363c', build: 0.86, age: 0.08 }),
} as const;

// ================================================================ The people

const bloor: DialogueTree = {
  start: (g) => (g.flag('hpWins') ? 'b1' : 'a1'),
  nodes: {
    a1: { text: 'It’s called Basket Ball. There’s a basket, and there’s a ball. We had a meeting about it.', options: [{ text: 'I’d like a game.', effect: play() }, { text: 'How did it start?', next: 'a2' }, { text: 'What are the rules?', next: 'r1' }, { text: 'Why doesn’t anybody cut a hole in the bottom?', next: 'h1', cond: wants(1) }, { text: 'I’m only watching.' }] },
    a2: { text: 'Somebody hung their washing basket up to dry, and somebody else threw their dinner at it, and it went in. We’ve not had a quiet afternoon since.', options: [{ text: 'I’d like a game.', effect: play() }, { text: 'What are the rules?', next: 'r1' }] },
    r1: { text: 'Two if you’re close, three from outside the line. Hold on to it, and let go when it feels right. If you’re running at it and you’re near enough, jump, and put it in yourself.', options: [{ text: 'Can I push people?', next: 'r2' }, { text: 'I’d like a game.', effect: play() }] },
    r2: { text: 'We’ve looked. There isn’t a rule about it. There’s one about goats.', options: [{ text: 'Somebody said there was a fire.', next: 'r3' }, { text: 'I’d like a game.', effect: play() }] },
    r3: { text: 'If you get three in on the trot, you catch fire. I don’t know why. It’s the excitement. There’s a bucket.', options: [{ text: 'I’d like a game.', effect: play() }, { text: 'I’ll think about it.' }] },
    b1: { text: (g) => (g.flag('hp:castle') ? 'You beat the King. He’s told everybody. He’s told them he was magnificent.' : 'You’re back! They’ve been practising. It hasn’t helped.'), options: [{ text: 'I’d like a game.', effect: play() }, { text: 'Tell me the rules again.', next: 'r1' }, { text: 'Why doesn’t anybody cut a hole in the bottom?', next: 'h1', cond: wants(1) }, { text: 'I’m only watching.' }] },
    h1: { text: 'In the bottom of what?', next: 'h2' },
    h2: { speaker: 'narrator', text: 'She’s looking at the barrel. She keeps looking at it. It’s a perfectly ordinary barrel.', next: 'h3' },
    h3: { text: 'It’s going to rain, I think. Is that rain? I’d better see about the benches.', effect: asked(1) },
  },
};
const ossie: DialogueTree = {
  start: () => 'a1',
  nodes: {
    a1: { text: 'GOOD AFTERNOON! Sorry. I’ve had the horn in all day. Good afternoon.', options: [{ text: 'You do the shouting?', next: 'a2' }, { text: 'And the score?', next: 'a3' }, { text: 'Why doesn’t anybody cut a hole in the basket?', next: 'h1', cond: wants(2) }, { text: 'Carry on.' }] },
    a2: { text: 'I used to cry the time. Two o’clock, and nobody cared. Now I shout “IN THE BASKET”, and there’s a woman comes from Corrie for it.' },
    a3: { text: 'I hang the numbers up as well. I’ve only got one seven. If it’s seven each, we stop for a bit, and I go and borrow one.' },
    h1: { text: 'AND IT’S a lovely day for it! Look at that! That’s a cloud! What a cloud!', options: [{ text: 'You didn’t answer.', next: 'h2' }] },
    h2: { text: 'No. I’ve got to go up and dust the numbers.', effect: asked(2) },
  },
};
const sister: DialogueTree = {
  start: () => 'a1',
  nodes: {
    a1: { text: 'I don’t run, dear. I did my running when I was young. I stand by the barrel, and they bring it to me.', options: [{ text: 'One against one?', effect: play('ct_sister') }, { text: 'How do you never miss?', next: 'a2' }, { text: 'Why’s there no hole in the basket, Sister?', next: 'h1', cond: wants(3) }, { text: 'Good luck, Sister.' }] },
    a2: { text: 'Fifty years of putting things on high shelves. I was the only one who asked if it was going to be the same shelf every day.' },
    h1: { text: 'Oh, now. That’s a good question. You know it’s a good question, because nobody here’s ever asked it.', next: 'h2' },
    h2: { text: 'Eleven years they’ve been sending an old man up a ladder. You’d think one of them would have said something. Wouldn’t you?', options: [{ text: 'You’ve all thought of it.', next: 'h3' }, { text: 'So why not?', next: 'h3' }] },
    h3: { text: 'Go and ask him who made it. And don’t be quick about it. He’s not.', effect: asked(3) },
  },
};
const colin: DialogueTree = {
  start: () => 'a1',
  nodes: {
    a1: { text: 'Before you ask, yes, I play. Everybody asks me. They take one look at me and they ask me.', options: [{ text: 'You must be very good.', next: 'a2' }, { text: 'One against one?', effect: play('ct_colin') }, { text: 'I wasn’t going to ask.', next: 'a3' }] },
    a2: { text: 'I’m not, though. That’s what’s sad about it. I can touch the basket stood on the floor, and I still can’t get it in.' },
    a3: { text: 'Really? What would you have asked me?', options: [{ text: 'Whether you like it up there.', next: 'a4' }, { text: 'Whether you play.', next: 'a5' }] },
    a4: { text: 'It’s windier than you’d think. Nobody’s ever asked me that. I grow beans, you know. They’re short ones. They’re lovely.' },
    a5: { text: 'Yes. Well. There we are, then.' },
  },
};
const bee: DialogueTree = {
  start: () => 'a1',
  nodes: {
    a1: { text: 'Is that your purse?', options: [{ text: 'Yes. Why?', next: 'a2' }, { text: 'One against one?', effect: play('ct_bee') }, { text: 'How old are you?', next: 'a3' }] },
    a2: { text: 'No reason. Here it is.' },
    a3: { text: 'Eleven. I’m not allowed in the real teams till I’m twelve, so I just take the ball off them, and then they have to play with me.' },
  },
};
const jukes: DialogueTree = {
  start: (g) => (g.flag('hp:jukes') ? 'b1' : 'a1'),
  nodes: {
    a1: { text: 'You’re looking at the boots. Everybody looks at the boots. Nine thousand marks.', options: [{ text: 'For both?', next: 'a2' }, { text: 'What do they do?', next: 'a3' }, { text: 'Play me.', next: 'a4' }, { text: 'They’re very red.' }] },
    a2: { text: 'You can have one for four and a half. I don’t advise it. You go round in circles.' },
    a3: { text: 'They’re called Jukes’ Ups. You put them on and you go up. There’s a queue for them every time. People sleep in it. One man got to the front, and he’d only wanted to know what it was for.', options: [{ text: 'Do they work?', next: 'a5' }] },
    a5: { text: 'I’ve never liked to take them off and find out.' },
    a4: { text: 'You? Who have you beaten? Get through that lot, and then we’ll see. I’ll send for my brother.' },
    b1: { text: 'It was the laces. I’ve changed the laces.', options: [{ text: 'One against one?', effect: play('ct_jukes') }, { text: 'They’re nice laces.', next: 'b2' }] },
    b2: { text: 'Six hundred marks. Each.' },
  },
};
const tam: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'tam' ? 't1' : hole(g) === 'tam' ? 'd1' : hole(g) === 'cut' ? 'c1' : hole(g) === 'no' ? 'n1' : 'a1'; },
  nodes: {
    a1: { text: 'Tam Purdy. I’m the ladder. Well, that’s the ladder. I go up it.', options: [{ text: 'And then what?', next: 'a2' }, { text: 'Don’t you get tired?', next: 'a3' }, { text: 'Mind how you go.' }] },
    a2: { text: 'It goes in, and I get it out. Forty or fifty times of an afternoon. They’ve a girl for the other end. She’s quick. She doesn’t look at it, though.' },
    a3: { text: 'I used to come down in between. Then I thought, no, it’ll only go in again.' },

    t1: { text: 'You’ll be the one that’s been asking. It’s gone all quiet over there. They only go quiet about one thing.', options: [{ text: 'Who made the basket?', next: 't2' }, { text: 'Why’s there no hole in the bottom?', next: 't1b' }] },
    t1b: { text: 'You’re the first that’s asked me it. I thought it’d be that lad. Sit down a minute.', next: 't2' },
    t2: { text: 'Edie did. My wife. It was for the washing. She’d hung it up there to dry, and then she took bad, and it was a while before anybody thought about washing.', options: [{ text: '[Wait]', next: 't3' }] },
    t3: { text: 'I came by one day to fetch it in, and there were four children throwing a turnip at it. And they were laughing. I hadn’t heard that in our road for a bit. So I left it up, and I got them a ladder.', options: [{ text: 'They all know, don’t they?', next: 't4' }] },
    t4: { text: 'Of course they know. There’s not one of them hasn’t stood under there with a knife in their pocket and then gone home. They think I’ve never thought of it.', next: 't5' },
    t5: { text: 'Eleven years I’ve been looking in the bottom of that basket. I know every stick in it. She’s gone over, one under, and then just there she’s gone wrong, and come back. You can see where she’s laughed.', options: [
      { text: 'Then leave it as it is.', next: 'n0' }, { text: 'Would you cut it yourself, and keep the bit she made?', next: 'k0' }, { text: '[Say good night. Come back when it’s dark, with a knife]', next: 'x0' },
    ] },
    n0: { text: 'I mean to. They’ll manage. It gives them time to get their breath, and it gives me somewhere to be at two o’clock.', options: [{ text: 'What’ll I tell Edwin?', next: 'n0b' }] },
    n0b: { text: 'Tell him it’s a basket.', effect: (g) => { g.setFlag('hpHole', 'no'); g.setStage(Q, 'back'); g.deed?.({ id: 'hpHole', note: 'Left Edie Purdy’s basket the way she made it.', tr: { compassion: 2 } }); } },
    k0: { text: 'Me?', next: 'k1' },
    k1: { speaker: 'narrator', text: 'He looks up at it for a good while. Out on the court somebody’s missed, and somebody else has told them about it.', next: 'k2' },
    k2: { text: 'I’d have it where I could see it. I’d not have to go up in the wet. I’d have it on the wall, over the table. Give me your arm.', next: 'k3' },
    k3: { speaker: 'narrator', text: 'It takes him most of an hour. He won’t be helped, and he doesn’t cut a stick that he doesn’t have to. When he comes down, it’s inside his coat. Nobody on the court’s moved.', next: 'k4' },
    k4: { text: 'Well, go on, then! It’s got a hole in it! What are you all stood there for?', effect: (g) => { g.setFlag('hpHole', 'tam'); g.setStage(Q, 'back'); g.deed?.({ id: 'hpHole', note: 'Helped Tam Purdy take down the part of the basket his wife wove.', tr: { compassion: 3 } }); } },
    x0: { speaker: 'narrator', text: 'It’s easy. It’s eleven years old, and it’s dry. It’s out in six cuts, and you put it in the barrel, since you can’t think where else it would go. You take the other one out as well, so it’s fair.', options: [{ text: '[Go and tell Edwin]', effect: (g) => { g.setFlag('hpHole', 'cut'); g.setStage(Q, 'back'); g.deed?.({ id: 'hpHole', note: 'Cut the bottom out of Edie Purdy’s basket in the dark.', tr: { cruelty: 2, deception: 2 } }); } }, { text: '[Put the knife away]', next: 't5' }] },

    n1: { text: 'Still got its bottom in. I had a look this morning. I have a look every morning.' },
    d1: { text: 'I’ve got a whistle now. They gave me it. I don’t know what it’s for, so I blow it when I’m happy.', options: [{ text: 'How’s it look on the wall?', next: 'd2' }] },
    d2: { text: 'Like she’s only gone wrong a minute ago.' },
    c1: { text: 'Somebody’s had the bottom out. It’ll have been the damp. It goes in the damp.', options: [{ text: 'You’re still going up.', next: 'c2' }, { text: '[Tell him it was you]', next: 'c3', cond: (g) => !g.flag('hpTold2') }] },
    c2: { text: 'Well, you never know. It might get stuck.' },
    c3: { text: 'I know it was. You were the only one that asked.', next: 'c4' },
    c4: { text: 'It was in the barrel. I got it out. It’s a bit wet. It’ll dry. I’ll hang it up.', effect: (g) => { g.setFlag('hpTold2', 1); g.deed?.({ id: 'hpTold2', note: 'Told Tam Purdy who’d cut the basket.', tr: { honesty: 3 } }); } },
  },
};
const edwin: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'back' ? (hole(g) === 'no' ? 'w1' : hole(g) === 'tam' ? 'w3' : 'w5') : s === 'done' ? (hole(g) === 'no' ? 'z1' : hole(g) === 'tam' ? 'z2' : 'z3') : s ? 'm1' : 'a1'; },
  nodes: {
    a1: { text: 'Edwin Sharples, Head Office. I’ve timed it. In every hour of Basket Ball, there’s nineteen minutes of ladder.', options: [{ text: 'Of what?', next: 'a2' }, { text: 'I’m sure it’s fine.' }] },
    a2: { text: 'The ball goes in the basket. It’s a basket, so it stays there. Then an old man gets it out. I’ve drawn another sort of basket. It’s the same, only it hasn’t got a bottom.', options: [{ text: 'That’s actually quite clever.', next: 'a3' }, { text: 'Has nobody here thought of that?', next: 'a3' }] },
    a3: { text: 'That’s what I don’t understand! They’re not stupid. I’ve asked them, and they all start talking about the weather. Would you ask them? You’ve got a kinder face. I’ve only got a clipboard.', options: [{ text: 'Who shall I ask?', next: 'a4' }, { text: 'Not today.' }] },
    a4: { text: 'Mrs Bloor runs it. Ossie’s the one with the horn. And Sister Amphlett’s a nun, so she’s got to tell you.', effect: (g) => g.setStage(Q, 'ask') },
    m1: { text: (g) => (at(g, Q) === 'tam' ? 'None of them? Not even the nun? Then it’s the man with the ladder. I’d rather you did it. He called me “son”, and I lost my place.' : 'Mrs Bloor, Ossie with the horn, and Sister Amphlett. See if they’ll look at it. I’ve never got one of them to look at it.') },
    w1: { text: 'So? Why’s there no hole?', options: [{ text: 'Because it’s his wife’s basket.', next: 'w2' }, { text: 'It’s a basket.', next: 'w2b' }] },
    w2: { text: 'Oh.', next: 'w2c' },
    w2b: { text: 'Yes, but why’s. Oh. Whose basket?', options: [{ text: 'His wife’s. She’s dead.', next: 'w2' }] },
    w2c: { text: 'I’ve put nineteen minutes of ladder. I’ll put something else. What would you call it, if it was the best bit, and it only looked like waiting?', options: [{ text: 'I’d leave that line empty.', effect: fin }, { text: 'I’d call it the ladder.', effect: fin }] },
    w3: { text: 'There’s a hole! He’s done it! I saw him do it! Why did it take an hour?', options: [{ text: 'It was his wife’s. He wanted to keep it.', next: 'w4' }] },
    w4: { text: 'I had it down as no minutes of ladder. I’ve just seen what I’ve written. I’ll go and ask if he wants a hand with the nail.', options: [{ text: 'He’d like that.', effect: fin }] },
    w5: { text: 'There’s a hole! Who did that? It’s just how I drew it! There’s no ladder at all now. Look, he’s, oh. He’s going up it.', options: [{ text: 'He does that.', next: 'w6' }, { text: '[Say nothing]', next: 'w6' }] },
    w6: { text: 'But there’s nothing in there. What’s he looking for?', options: [{ text: 'It was his wife’s basket.', next: 'w7' }, { text: 'I couldn’t say.', effect: fin }] },
    w7: { text: 'I only wanted it to be quicker.', options: [{ text: 'It is.', effect: fin }] },
    z1: { text: 'I’ve stopped timing it. I come on my break now. I hold the ladder.' },
    z2: { text: 'He’s got a whistle! It doesn’t mean anything! I’ve been trying to write down what it means, and he just blows it again!' },
    z3: { text: 'It’s four minutes shorter. They all go home four minutes earlier. Nobody’s said thank you. I don’t think they’re going to.' },
  },
};
function fin(g: GameApi): void { g.setStage(Q, 'done'); g.addMarks(70); g.addXp('melee', 420); }

const npcs: NpcDef[] = [
  who('ct_bloor', 'Winifred Bloor', 'The court', L.bloor, X(85, -3.3), face(85, 4), ['There’s a basket, and there’s a ball!', 'No goats!', 'Who’s next on?']),
  who('ct_ossie', 'Ossie Clay', 'The horn, and the numbers', L.ossie, X(TALLY.u + 3.6, TALLY.v + 0.3, TALLY.y), face(TALLY.u + 2, -12), ['AND IT’S a nice day!', 'Has anybody got a seven?'], undefined),
  who('ct_tam', 'Tam Purdy', 'The ladder', L.tam, X(101.1, -9.6), face(97, -11), ['It’s in there again.', 'Hold that steady, would you?']),
  who('ct_sister', 'Sister Amphlett', 'Seventy-one', L.sister, X(81.2, -3.4), face(81, 3), ['Same shelf every day, dear.', 'I don’t run.']),
  who('ct_colin', 'Long Colin', 'Yes, he plays', L.colin, X(91.4, -3.5), face(91, 3), ['Yes. I do play.', 'Mind the sign. I didn’t.']),
  who('ct_bee', 'Bee Oddy', 'Eleven', L.bee, X(94.6, -3.3), face(94, 3), ['Is that your hat? It was.', 'Too slow!']),
  who('ct_jukes', 'Merriman Jukes', 'Jukes’ Ups', L.jukes, X(75, -2.4), face(75, 4), ['Nine thousand. You can look for nothing.', 'Don’t breathe on them.']),
  who('ct_jukes2', 'The other Jukes', 'He’s been sent for', L.jukes2, X(76.4, -3), face(75, 4), ['He’s the good one. I’m the other one.'], (g) => !!g.flag('hp:money')),
  who('ct_edwin', 'Edwin Sharples', 'Head Office', L.edwin, X(90.2, -0.4), face(88, 6), ['Nineteen minutes of ladder!', 'I’ve drawn a diagram.']),
];
const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'A Hole in It', region: 'serra', depth: 'quest',
    notes: (g, s) => ({
      ask: 'At the Basket Ball court, the ball goes in the basket and stays there, and an old man goes up a ladder for it. Edwin Sharples can’t see why nobody’s thought of cutting a hole in the bottom. He’d like me to ask.',
      tam: 'Winifred Bloor looked at a barrel, Ossie looked at a cloud, and Sister Amphlett told me to ask him who made it. I’d better talk to Tam Purdy. He’s the one with the ladder.',
      back: hole(g) === 'no' ? 'It’s Edie’s basket. She was Tam’s wife, and you can see where she laughed. It’s stopping as it is. Somebody has to tell Edwin.' : hole(g) === 'tam' ? 'Tam cut the bottom out himself, and it’s going on the wall over his table. Edwin will want to know why it took an hour.' : 'I cut the bottom out in the dark, and put it in the barrel. It was his wife’s. Edwin will be pleased.',
      done: hole(g) === 'no' ? 'The ball still goes in, and Tam still goes up for it. Edwin holds the ladder now.' : hole(g) === 'tam' ? 'The ball drops straight through. Tam’s got a whistle, and he blows it when he’s happy.' : 'The ball drops straight through. Tam still goes up, in case it gets stuck.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (g, s) => (s === 'ask' ? [...(g.flag('hpAsk1') ? [] : [{ text: 'Ask Winifred Bloor about the hole', marker: 'ct_bloor' }]), ...(g.flag('hpAsk2') ? [] : [{ text: 'Ask Ossie Clay, up by the numbers', marker: 'ct_ossie' }]), ...(g.flag('hpAsk3') ? [] : [{ text: 'Ask Sister Amphlett', marker: 'ct_sister' }])] : s === 'tam' ? [{ text: 'Ask Tam Purdy who made the basket', marker: 'ct_tam' }] : s === 'back' ? [{ text: 'Tell Edwin Sharples', marker: 'ct_edwin' }] : []),
    marks: (g, s): Marks => (!s ? { ct_edwin: '!' } : s === 'ask' ? { ...(g.flag('hpAsk1') ? {} : { ct_bloor: '?' }), ...(g.flag('hpAsk2') ? {} : { ct_ossie: '?' }), ...(g.flag('hpAsk3') ? {} : { ct_sister: '?' }) } as Marks : s === 'tam' ? { ct_tam: '?' } : s === 'back' ? { ct_edwin: '?' } : {}),
    walk: { cast: ['ct_edwin', 'ct_bloor', 'ct_ossie', 'ct_sister', 'ct_tam'] },
  },
};
export const BETTER_COURT_CONTENT: RegionContent = {
  id: 'betterCourt', npcs, quests, dialogue: { ct_bloor: bloor, ct_ossie: ossie, ct_sister: sister, ct_colin: colin, ct_bee: bee, ct_jukes: jukes, ct_jukes2: { start: () => 'a1', nodes: { a1: { text: 'He’s the good one. People say we’re the same. I’ve got a yellow tunic.' } } }, ct_tam: tam, ct_edwin: edwin },
};
