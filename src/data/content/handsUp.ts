import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { addOption, at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';

// bwHands, FORTY-ONE HANDS (Branchley, once you've settled Martha Hobb's tree). The village voted on moving the long seat, so that the races on the Downs could be run
// down the street. Martha counted forty-one hands for it, and there are twenty-two people in Branchley with a vote. Nobody cheated. Barnabas Quick, who keeps the book
// at the Downs, had gone round telling each of them that somebody they were fond of was set on it, and that there'd be one hand in it. So they each put up a second
// hand, for somebody else. None of them wanted the horses. And Hester, whose seat it is, put hers up too, because she thought they were all too kind to tell her.
//   (22 with a vote. Nineteen put up two; Martha had a pencil, Sim had a jug and Hester had a stick. 19 x 2 + 3 = 41.)
//     count (bwHandMags, Will, Tess, Ivo, Sim) -> quick -> hester -> choose (`bwHandsEnd` = 'again' | 'read' | 'round') -> done

const Q = 'bwHands';
const WHO = ['mags_briar', 'bw_will', 'bw_tess', 'ivo_larch', 'bw_sim'] as const;
const NAME: Record<string, string> = { mags_briar: 'Mags Briar', bw_will: 'Will Cotter', bw_tess: 'Tess Cotter', ivo_larch: 'Ivo Larch', bw_sim: 'Sim Pruitt' };
const asked = (g: GameApi, id: string) => !!g.flag('bwHand:' + id);
const ends = (g: GameApi) => String(g.flag('bwHandsEnd') ?? '');
const busy = (g: GameApi) => ['bwTeeth', 'bwCider'].some((q) => at(g, q) && at(g, q) !== 'done');
const open = (g: GameApi) => !at(g, Q) && at(g, 'bwMark') === 'done' && !busy(g);
/** Another one asked; and when that's all of them, it's plain who they'd all been talking to. */
const ask = (id: string) => (g: GameApi) => { g.setFlag('bwHand:' + id, 1); if (WHO.every((w) => asked(g, w))) g.setStage(Q, 'quick'); };
const finish = (e: 'again' | 'read' | 'round') => (g: GameApi) => { g.setFlag('bwHandsEnd', e); g.setStage(Q, 'done'); g.addMarks(140); g.addXp('melee', 2600); };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });

const martha: Record<string, DNode> = {
  hu1: narr('Martha Hobb has the bark ledger open on her knee, and she’s counting on her fingers. She gets to the end of her fingers, and looks at them.', { next: 'hu2' }),
  hu2: n('You can count, can’t you? How many’s twenty-six, take away three in cots, take away Nell Pruitt, who’s ten?', { options: [{ text: 'Twenty-two.', next: 'hu3' }, { text: 'What’s it for?', next: 'hu3' }] }),
  hu3: n('There’s twenty-two people in this village with a vote. Last night we had one. Hands up, by the lamps, and I counted. I got forty-one.', { next: 'hu4' }),
  hu4: n('And they were all for it. There wasn’t one against. I’ve never had that before. I had eleven against a new bucket.', { options: [{ text: 'What was the vote about?', next: 'hu5' }] }),
  hu5: n('The long seat. They want to run the races through Branchley, off the Downs. Down the street and out by the crossing. The seat’s in the way, so it’d go round the back, by the pump.', { next: 'hu6' }),
  hu6: n('Well, if that’s what they want, it’s what they want. But I can’t write forty-one. I keep a book. Ask about, will you? They’ll not tell me. I’ve got a pencil.', {
    options: [{ text: 'I’ll ask about.', effect: (g) => g.setStage(Q, 'count') }, { text: 'Not just now.' }],
  }),
  huW: n((g) => (at(g, Q) === 'count' ? 'Mags, and the Cotters, and Ivo, and Sim. Start with them. They were at the front, so it’s them I’d have counted twice.'
    : at(g, Q) === 'quick' ? 'Barnabas Quick? Him with the hat, at the Downs? He was here last night. He was at the back, by the cider. He clapped.'
    : 'Hester had her hand up, and all. I thought that was good of her. I thought, that’s a big thing to do.')),
  hu7: n('Well? Is it forty-one, or is it twenty-two?', { options: [{ text: 'It’s twenty-two people, and nineteen of them put up two.', next: 'hu8' }] }),
  hu8: narr('You tell her. It takes a while, because it’s the same thing nineteen times. Martha doesn’t write any of it down.', { next: 'hu9' }),
  hu9: n('So they’ve each put a hand up for somebody else. And nobody wants it. Not one of them wants it. I’d have put that down as unanimous.', { next: 'hu10' }),
  hu10: n('Hester, too. Oh, that’s not right. I had a pencil in my other hand, or I’d have put that up, as well. I’d have put it up for her.', { next: 'hu11' }),
  hu11: n('It’s in the book that they voted. I can’t just rub it out. What do I do?', {
    options: [
      { text: 'Vote again tonight. One hand each, and keep the other in your pocket.', moral: { id: 'bwHands:again', tr: { honesty: 1, loyalty: 1 }, npc: { bw_martha: 15, downs_book: -10, bw_tess: 5 }, note: 'Had Branchley vote again on its long seat, one hand each, after it had counted forty-one hands among twenty-two people.' }, effect: finish('again'), next: 'huA1' },
      { text: 'Pin it up. Who put up two, and who the other one was for.', moral: { id: 'bwHands:read', tr: { honesty: 2 }, npc: { bw_martha: 5, bw_hester: 15, mags_briar: -5, bw_will: -5, downs_book: -15 }, note: 'Put up a list in Branchley of who’d voted for what they thought somebody else wanted. It was everybody.' }, effect: finish('read'), next: 'huR1' },
      { text: 'Let them have the race. But it goes round the seat, and Mr Quick pays for it.', moral: { id: 'bwHands:round', tr: { compassion: 1, generosity: 1 }, npc: { bw_hester: 20, downs_book: 10, bw_tess: -10, bw_martha: 5 }, note: 'Brought the Downs races through Branchley once a year, round an old woman’s seat.' }, effect: finish('round'), next: 'huF1' },
    ],
  }),
  huA1: narr('They meet at lamp-lighting, along the long seat. ‘One hand,’ says Martha. ‘The other one goes in your pocket, where I can’t see it. Who’s for the horses?’', { next: 'huA2' }),
  huA2: narr('One hand goes up. It’s at the back, and it’s got a ring on it. ‘You don’t live here, Mr Quick,’ says Martha. It goes down again.', { next: 'huA3' }),
  huA3: narr('Nobody says anything for a bit. ‘I thought you wanted it,’ says Will. ‘I thought you did,’ says Tess. You can hear it go along the seat, like a cough.', { next: 'huA4' }),
  huA4: n('Nothing for, and twenty-two against. That’s a number. I can write that. Here, that’s from the box. I’ll put you down as a pencil.'),
  huR1: narr('Martha writes it out fair. There are nineteen names down one side, and nineteen down the other, and they’re the same names. She pins it to the finding post.', { next: 'huR2' }),
  huR2: narr('All Branchley reads it, one at a time, with their hands in their pockets. Mags Briar reads the line about her gran twice. Then she goes and sits down next to her.', { next: 'huR3' }),
  huR3: n('You daft old woman.', { as: 'mags_briar', next: 'huR4' }),
  huR4: n('I only had the one up. You’d two.', { as: 'bw_hester', next: 'huR5' }),
  huR5: n('Well, nobody’s moving anything. But I’ve never known it so quiet. They’re all being so careful with each other. I hope it wears off. That’s yours, out of the box.'),
  huF1: narr('Barnabas Quick comes up to walk the course. He walks it three times. Each time, he stops at the long seat, and Hester looks at him, and he walks round her.', { next: 'huF2' }),
  huF2: narr('On the day, six horses come down the street with their ears back. They go round the seat, three on each side. Hester has a flag, and she isn’t sure when to wave it, so she doesn’t stop.', { next: 'huF3' }),
  huF3: n('I don’t know who won. I don’t think anybody does. There was a hoof through a window, and Tess has gone to her mother’s till it’s over. But look at Hester.', { next: 'huF4' }),
  huF4: n('I’ve written it down as twenty-two, and nobody asked me twenty-two what. That’s yours, from Mr Quick. I had to hold his hat till he found it.'),
  huAfter: n((g) => (ends(g) === 'again' ? 'We’d a vote on Firstday, about the pump. They all had their hands in their pockets. I had to tell them it was all right to take one out.'
    : ends(g) === 'read' ? 'It’s still up, on the post. Nobody’ll be the one who takes it down. Somebody’s added a line at the bottom. It says AND IVO, FOR THE LAMPS.'
    : 'Once a year, he can have his race. He asked if it could be twice. I said we’d vote on it, and he said no, no, once was lovely.'), { options: [{ text: 'Goodbye, Martha.' }] }),
};

const mags: Record<string, DNode> = {
  hm1: n('Did I put two up? I might have. One was mine.', { options: [{ text: 'And the other one?', next: 'hm2' }] }),
  hm2: n('That was for Gran. It was getting dark, and I couldn’t see if she’d got hers up. Mr Quick said she was set on it. He said, she’s sat there for fifty years, she’d like to see something go by.', { options: [{ text: 'Do you want horses down the street, Mags?', next: 'hm3' }] }),
  hm3: n('Me? I’ve got bread in. You’d never get the hair out. But he said there’d be one hand in it. And I’d got one left.', { effect: ask('mags_briar') }),
};
const will: Record<string, DNode> = {
  hw1: narr('Will Cotter puts down his gouge, and looks at his hands, one and then the other.', { next: 'hw2' }),
  hw2: n('Two. Yes. One was for Tess. She doesn’t like putting her hand up in front of people. I thought, I’ll do it for her, and then she needn’t.', { options: [{ text: 'Did she say she wanted the races?', next: 'hw3' }] }),
  hw3: n('She told Mr Quick. He said she’d love to see the horses, and she’d never say so to me. He said it’d be one hand in it, either way.', { options: [{ text: 'And what do you want?', next: 'hw4' }] }),
  hw4: n('I’m stood at this bench all day with a sharp thing. I don’t want six horses coming past my elbow. But it’d be nice for Tess.', { effect: ask('bw_will') }),
};
const tess: Record<string, DNode> = {
  ht1: n('I had both up. You needn’t look like that. One was for Will.', { options: [{ text: 'Will had both of his up.', next: 'ht2' }] }),
  ht2: n('Did he? Well, he’s mad for it. Mr Quick said so. He said Will had asked him what all their names were. Will never asks for anything, so I thought he’d better have mine, and his.', { options: [{ text: 'Do you like horses?', next: 'ht3' }] }),
  ht3: n('No. One of them looked at me once. But it was going to be close. It was one hand in it, he said. I couldn’t have sat there and not.', { effect: ask('bw_tess') }),
};
const ivo: Record<string, DNode> = {
  hi1: n('One for me, and one for the lamps. They’ve no hands, have they? Somebody’s got to.', { options: [{ text: 'What do the lamps want with a race?', next: 'hi2' }] }),
  hi2: n('Forty lanterns. He said there’d be forty lanterns down the course, and the whole village wanted it, for me. I’ve never been voted for. I thought it’d be rude not to join in.', { options: [{ text: 'Where will you be when the horses come round the corner?', next: 'hi3' }] }),
  hi3: n('Up the ladder.', { next: 'hi4' }),
  hi4: narr('He thinks about the ladder, and where it stands. ‘Ah,’ says Ivo Larch.', { effect: ask('ivo_larch') }),
};
const sim: Record<string, DNode> = {
  hs1: n('Only the one! I’d a jug in the other. I thought about putting it down. I’ll be honest with you, I thought about it, and I didn’t.', { options: [{ text: 'Did you want the seat moved?', next: 'hs2' }] }),
  hs2: n('No! I sit on it. But they were all so keen. Mr Quick said it’d be one hand in it, and if it went wrong they’d all want to know whose. I’ve come last for forty years. I don’t want to do it at hands.', { effect: ask('bw_sim') }),
};

const quick: Record<string, DNode> = {
  hq1: n('Hello! Which one do you fancy? I’ll tell you what I’d do. I’d have a bit on Branchley, in the spring. They’ve voted. Forty-one to nothing. It’s never been known.', {
    options: [
      { text: 'You told each of them that somebody else wanted it.', next: 'hq4' },
      { text: 'You paid them to put two hands up.', next: 'hq2' },
      { text: 'You had people there who don’t live there.', next: 'hq3' },
    ],
  }),
  hq2: n('Paid them? What with? I’m a bookmaker. People give it to me. Have another guess. I’ll give you two to one.', { options: [{ text: 'You told each of them that somebody else wanted it.', next: 'hq4' }, { text: 'You had people there who don’t live there.', next: 'hq3' }] }),
  hq3: n('I was there, and I don’t live there. I had my hands full. I was holding two people’s coats, so that they could put both theirs up. I was only being helpful.', { options: [{ text: 'You told each of them that somebody else wanted it.', next: 'hq4' }, { text: 'You paid them to put two hands up.', next: 'hq2' }] }),
  hq4: narr('He takes his hat off and looks in it, as if the answer might be in there.', { next: 'hq5' }),
  hq5: n('I said she’d like to see something go by. Well, who wouldn’t? I said he’d asked me what the horses were called. He did. It was years ago. It was one horse.', { options: [{ text: 'And you told them all there’d be one hand in it.', next: 'hq6' }] }),
  hq6: n('I say that to everybody. I say it about everything! It’s how you sell a bet. I thought they’d just make sure and turn up. I didn’t think they’d use both of them.', { next: 'hq7' }),
  hq7: n('Out here, they go round, and then they come back, and you’ve seen it. Through a village, people would come from Callis to see it. I’d have had a stand. My wife wants a roof.', { options: [{ text: 'What did Hester say, when you asked her?', next: 'hq8' }] }),
  hq8: n('I didn’t ask her. I said she wanted it. I’d said it to eleven people by then, and it seemed a pity to go and find out.', { effect: (g) => g.setStage(Q, 'hester') }),
  hqW: n('You’ll be wanting a word with Hester. Tell her I was asking after her. No, don’t. Don’t tell her I asked anything.'),
  hqAfter: n((g) => (ends(g) === 'again' ? 'Nothing, to twenty-two. I’d had a bet with my wife that it’d be close. She’s got a new roof out of it, so I suppose we all got what we wanted.'
    : ends(g) === 'read' ? 'I’m told there’s a list. I’m told I’m at the top of it, on my own, with a line under me. I’d go and look, only I’d have to go and look.'
    : 'Once a year, round an old woman on a bench! They come from Callis to see it. They don’t come for the horses. They all put money on which side of her.'), { options: [{ text: 'Goodbye, Mr Quick.' }] }),
};

const hester: Record<string, DNode> = {
  hh1: n('I had mine up. Only the one. I’d got my stick in the other.', { options: [{ text: 'You voted to move your own seat?', next: 'hh2' }] }),
  hh2: n('I’m told it’s in the way. He’s a nice man, that one with the hat. He said they all wanted it, and they were too kind to say so to me. He thought I ought to know.', { next: 'hh3' }),
  hh3: n((g) => (g.flag('bwTeeth') === 'seat' ? 'So I put my hand up first, so they’d see it, and they’d not have to feel bad. Abel put his up, because I had. He’d have to carry the one end.'
    : g.flag('bwTeeth') === 'back' ? 'So I put my hand up first, so they’d see it, and they’d not have to feel bad. You can’t see the crossing from the pump. But I’d have heard, if he came. He’d a loud walk.'
    : 'So I put my hand up first, so they’d see it, and they’d not have to feel bad. It’s all right by the pump. You can’t see anybody. But you can hear the pump.'), {
    options: [
      { text: 'Hester, not one of them wants it. They thought you did.', moral: { id: 'bwHands:told', tr: { honesty: 1, compassion: 1 }, npc: { bw_hester: 10 } }, effect: (g) => { g.setFlag('bwHandsTold', 1); g.setStage(Q, 'choose'); }, next: 'hh4' },
      { text: '(Say nothing yet, and go and see Martha)', effect: (g) => g.setStage(Q, 'choose') },
    ],
  }),
  hh4: narr('She looks along the seat. It’s a long way to the other end, and there’s nobody on it.', { next: 'hh5' }),
  hh5: n('All of them? Well, what did they want to go and do that for? Silly things. They’d only got to ask.', { next: 'hh6' }),
  hh6: n('I suppose I’d only got to ask.'),
  hhAfter: n((g) => (ends(g) === 'again' ? (g.flag('bwHandsTold') ? 'Twenty-two against. I had mine up before she’d finished asking. I did it with the stick.' : 'We voted again, and nobody wanted it. I looked along the seat, and every one of them was looking at me. I don’t know what they thought I’d do.')
    : ends(g) === 'read' ? 'Nineteen of them. They’d each got somebody. I made Mags read me all of it. I had her do the Cotters twice.'
    : 'Three went by on that side, and three went by on this. I could feel the wind off them. There was a brown one, and it looked at me as if I ought to have got out of the way!'), { options: [{ text: 'Goodbye, Hester.' }] }),
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Forty-One Hands', region: 'amberwold', depth: 'quest',
    notes: (g, s) => {
      if (s === 'count') return 'Branchley voted to move the long seat, so that the races could be run down the street. Martha Hobb counted forty-one hands for it. There are twenty-two people in Branchley with a vote. Ask the ones who were at the front.';
      if (s === 'quick') return 'They each put up a second hand, for somebody else. None of them wants the horses. And they’d all been talking to the same man: Barnabas Quick, who keeps the book at the Amberwold Downs. He told them all that there’d be one hand in it.';
      if (s === 'hester') return 'Barnabas Quick told all Branchley that Hester Briar wanted the races. He never asked her. It’s her seat that’s going round the back, by the pump, and she had her hand up too.';
      if (s === 'choose') return 'Hester voted to move her own seat, because she’d been told that everybody else wanted to. Nobody did. Go back to Martha, who’s got to write something down.';
      return ends(g) === 'again' ? 'Branchley voted again, with one hand each. It was twenty-two against, and the long seat’s where it was.'
        : ends(g) === 'read' ? 'There’s a list on Branchley’s finding post of everybody who put up two hands, and who the other one was for. Nobody’s moving the seat.'
        : 'Once a year, the races come through Branchley, and they go round Hester. She’s got a flag.';
    },
    objectives: (g, s) => (s === 'count' ? WHO.map((w) => ({ text: `Ask ${NAME[w]} how many hands that was`, marker: w, done: asked(g, w) }))
      : s === 'quick' ? [{ text: 'Talk to Barnabas Quick at the Amberwold Downs', marker: 'downs_book' }]
      : s === 'hester' ? [{ text: 'Ask Hester Briar about her hand', marker: 'bw_hester' }]
      : s === 'choose' ? [{ text: 'Tell Martha Hobb what she counted', marker: 'bw_martha' }] : []),
    marks: (g, s): Marks => (!s ? (open(g) ? { bw_martha: '!' } : {}) : s === 'count' ? Object.fromEntries(WHO.filter((w) => !asked(g, w)).map((w) => [w, '?'])) as Marks
      : s === 'quick' ? { downs_book: '?' } : s === 'hester' ? { bw_hester: '?' } : s === 'choose' ? { bw_martha: '?' } : {}),
    walk: { cast: ['bw_martha', ...WHO, 'downs_book', 'bw_hester'], from: { quests: { bwMark: 'done' }, flags: { bwMark: 'stay' } } },
  },
};

export const HANDS_UP: RegionContent = {
  id: 'handsUp', quests,
  hooks: (D: Record<string, DialogueTree>) => {
    hook(D, 'bw_martha', (g) => { const s = at(g, Q); return open(g) ? 'hu1' : s === 'choose' ? 'hu7' : s && s !== 'done' ? 'huW' : undefined; }, martha);
    const count = (id: string, first: string, nodes: Record<string, DNode>) => hook(D, id, (g) => (at(g, Q) === 'count' && !asked(g, id) ? first : undefined), nodes);
    count('mags_briar', 'hm1', mags); count('bw_will', 'hw1', will); count('bw_tess', 'ht1', tess); count('ivo_larch', 'hi1', ivo); count('bw_sim', 'hs1', sim);
    hook(D, 'downs_book', (g) => (at(g, Q) === 'quick' ? 'hq1' : undefined), quick);
    hook(D, 'bw_hester', (g) => (at(g, Q) === 'hester' ? 'hh1' : undefined), hester);
    addOption(D, 'downs_book', 'main', { text: 'About Hester Briar.', cond: (g) => at(g, Q) === 'hester' || at(g, Q) === 'choose', next: 'hqW' });
    addOption(D, 'downs_book', 'main', { text: 'How’s Branchley?', cond: (g) => at(g, Q) === 'done', next: 'hqAfter' });
    addOption(D, 'bw_hester', 'h0', { text: 'Nobody’s moved the seat, then.', cond: (g) => at(g, Q) === 'done', next: 'hhAfter' });
    D.bw_martha.nodes.after.options ??= [{ text: 'Goodbye, Martha.' }];
    addOption(D, 'bw_martha', 'after', { text: 'How’s the counting?', cond: (g) => at(g, Q) === 'done', next: 'huAfter' });
  },
};
