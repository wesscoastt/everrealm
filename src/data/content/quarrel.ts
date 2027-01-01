import type { DialogueTree } from '../../game/api';
import type { RegionContent } from './types';

// Nether Quarrel: the field where the two ends of one village have fought over a cow for two hundred years (game/Quarrel.ts, server/quarrel.mjs).
// Wat Sibley keeps the gate, the slate, and something he found in the parish book. Agga and Perce Tull are married, from opposite ends, and
// sit on opposite sides of the gate on match days, which is every day.

const num = (v: unknown) => Number(v ?? 0);
const won = (g: { flag(k: string): unknown }) => num(g.flag('n:quarrelsWon'));
const played = (g: { flag(k: string): unknown }) => num(g.flag('n:quarrels'));

const wat: DialogueTree = {
  start: (g) => (won(g) >= 5 && !g.flag('quarrelBook') ? 'book' : played(g) ? 'again' : 'hello'),
  nodes: {
    hello: {
      text: 'Upper or Downer? Neither? Good. We’re short, and you look like you’d get up again.',
      options: [
        { text: 'Put my name down.', effect: (g) => g.quarrelGo?.('join') },
        { text: 'What’s it about?', next: 'cow' },
        { text: 'How do you play?', next: 'how' },
        { text: 'I’ll only watch.' },
      ],
    },
    again: {
      text: (g) => {
        const n = played(g), w = won(g);
        return w === 0 ? `${n === 1 ? 'One match' : n + ' matches'}, none won. Both ends say you were on the other side.`
          : w === n ? `${n === 1 ? 'Played one, won one' : `Played ${n}, won ${n}`}. They’re each saying you’re a cousin of theirs.`
            : `Played ${n}, won ${w}. It’s on the slate. It rains on the slate, mind.`;
      },
      options: [
        { text: 'Put my name down.', effect: (g) => g.quarrelGo?.('join') },
        { text: 'How do you play, again?', next: 'how' },
        { text: 'Tell me about the cow.', next: 'cow' },
        { text: 'Did you ever tell them? About the book?', next: 'told', cond: (g) => !!g.flag('quarrelBook') },
        { text: 'Not today.' },
      ],
    },
    cow: { text: 'A cow from the top end walked down to the bottom end, and had a calf there. That’s it. That’s what it’s about.', next: 'cow2' },
    cow2: { text: 'The Uppers said it was their cow, so it was their calf. The Downers said it was their grass that went into it. They asked the priest. He said to share it.', next: 'cow3' },
    cow3: {
      text: 'So they hit him. Then they hit each other, and it was nearly Lent, and everybody felt a lot better. We’ve done it ever since.',
      options: [{ text: 'What happened to the calf?', next: 'calf' }, { text: 'How do you play?', next: 'how' }, { text: 'Right.' }],
    },
    calf: {
      text: 'It died of old age. That’s her great-great-something in the pen by the Pound. She’s called Judgement. She’s not had a calf. We’re all very careful about that.',
      options: [{ text: 'Put my name down.', effect: (g) => g.quarrelGo?.('join') }, { text: 'How do you play?', next: 'how' }, { text: 'I’ll leave you to it.' }],
    },
    how: { text: 'Five a side, and three posts: the Pound, the Cart and the Mill. Stand by one and the flag goes up in your colour. While it’s up, that’s a point a second.', next: 'how2' },
    how2: { text: 'Put one of theirs on their back and it’s five points. They’ll be up again in a bit. So will you. First side to four hundred.', next: 'how3' },
    how3: {
      text: 'Don’t stand there admiring a flag you’ve already got. That’s how my father lost in the year of the eels.',
      options: [{ text: 'Put my name down.', effect: (g) => g.quarrelGo?.('join') }, { text: 'What’s it about?', next: 'cow' }, { text: 'I’ve got it.' }],
    },
    book: { text: 'Can you keep something to yourself? No, don’t answer. I’ve got to tell somebody, and you’re not from here.', next: 'book2' },
    book2: { text: 'I got up in the church loft after the roof leaked. I found the parish book for that year. The priest wrote it all down, with his bad hand, because of the other one.', next: 'book3' },
    book3: { text: '“One red cow, strayed, the property of Widow Sibley, who was not asked.”', next: 'book4' },
    book4: {
      text: 'Sibley. It was ours. Two hundred years, and it’s my cow. What do I do with that?',
      options: [
        { text: 'Tell them. Let it be over.', effect: (g) => g.setFlag('quarrelBook', 'tell'), next: 'tell' },
        { text: 'Burn the page.', effect: (g) => g.setFlag('quarrelBook', 'burn'), next: 'burn' },
        { text: 'Put the book back where you found it.', effect: (g) => g.setFlag('quarrelBook', 'back'), next: 'back' },
      ],
    },
    tell: { text: 'Over. And then what would they do in February? They’d have to talk to each other.', next: 'tell2' },
    tell2: { text: 'No, you’re right. I’ll tell them. After this one. There’s a good one on after this one.' },
    burn: { text: 'I had it at the candle last night. It’s a nice hand, though, for a man with a broken wrist. And she’d be gone again, then. She wasn’t asked the first time.', next: 'burn2' },
    burn2: { text: 'I’ll cut her name out small and keep it. They can have the rest.' },
    back: { text: 'And leave it for the next Sibley with a leaking roof. Yes. That’s how we’ve always done it. I expect my father’s read it.', next: 'back2' },
    back2: { text: 'He never would say why he laughed so much on match days.' },
    told: {
      text: (g) => (g.flag('quarrelBook') === 'tell' ? 'I told them. I stood on the Cart and read it out. They both said I’d made it up to get the cow. So now it’s three sides, and I’m losing.'
        : g.flag('quarrelBook') === 'burn' ? 'It’s in my hat. Widow Sibley. I look at it when they’re arguing. She’d have been good at this.'
          : 'It’s in the loft, under the bucket. I had the roof done as well. Not very well.'),
      options: [{ text: 'Put my name down.', effect: (g) => g.quarrelGo?.('join') }, { text: 'Good luck, Wat.' }],
    },
  },
};
const agga: DialogueTree = {
  start: () => 'a',
  nodes: {
    a: {
      text: (g) => (played(g) ? 'I saw you. You’ve a good arm, and no idea where you’re going.' : 'I’m from the top end. I’ve nothing to say about the bottom end, and I’ve been saying it for forty years.'),
      options: [{ text: 'Is that your husband over there?', next: 'b' }, { text: 'Enjoy the match.' }],
    },
    b: { text: 'Not till it’s finished, he isn’t.', options: [{ text: 'And afterwards?', next: 'c' }, { text: 'I see.' }] },
    c: { text: 'Afterwards he does the supper if they’ve lost. He’s a lovely cook. I do hope they lose.' },
  },
};
const perce: DialogueTree = {
  start: () => 'a',
  nodes: {
    a: {
      text: 'Downer, born and bred. My wife’s an Upper. We had to get married in the middle of the field.',
      options: [{ text: 'Does she mind you shouting?', next: 'b' }, { text: 'Which side were you on?', next: 'c' }, { text: 'Enjoy the match.' }],
    },
    b: { text: 'She can’t hear me from there. That’s why I sit here. It’s done wonders for us.' },
    c: { text: 'At the wedding? Hers. I’d like it if that didn’t get about.' },
  },
};

const LOOK = (skin: string, hair: string, tunic: string, o: Record<string, unknown> = {}) => ({ skin, hair, hairStyle: 1, eyes: '#4a3a2a', tunic, trim: '#efe6d0', trousers: '#4a4034', boots: '#2a1e14', ...o });
export const QUARREL_FOLK: RegionContent = {
  id: 'quarrel',
  npcs: [
    { id: 'q_wat', name: 'Wat Sibley', title: 'Keeps the gate at Nether Quarrel', look: LOOK('#d8a882', '#9a948c', '#7a6a48', { hat: 'quarrel', age: 0.55, beard: true }), schedule: [{ from: 0, to: 24, at: [-296.5, 1008.5], face: [-300, 1002], anim: 'idle' }],
      barks: ['Five a side! Four and a half will do!', 'Mind the cow. Everybody mind the cow.', 'Put your teeth in your pocket before, not after.', 'It’s on the slate, so it’s true.'] },
    { id: 'q_agga', name: 'Agga Tull', title: 'An Upper', look: LOOK('#e2b894', '#c8c0b4', '#c8402e', { frame: 'f', hairStyle: 3, age: 0.7 }), schedule: [{ from: 6, to: 21, at: [-310.5, 1009.5], face: [-310, 1030], anim: 'idle' }, { from: 21, to: 6, at: [-313.5, 1008.5], face: [-310, 1030], anim: 'idle' }],
      barks: ['Get up! Your grandfather would’ve got up!', 'That’s OUR cart!', 'I’m not shouting. This is how I talk.'] },
    { id: 'q_perce', name: 'Perce Tull', title: 'A Downer', look: LOOK('#c88a62', '#9a948c', '#3a72b8', { hat: 'cap', age: 0.7 }), schedule: [{ from: 6, to: 21, at: [-285.5, 1009.5], face: [-286, 1030], anim: 'idle' }, { from: 21, to: 6, at: [-282.5, 1008.5], face: [-286, 1030], anim: 'idle' }],
      barks: ['The mill! Somebody go to the mill!', 'He’s only winded. He was born winded.', 'We’d have had that in my day. We had it once.'] },
  ],
  dialogue: { q_wat: wat, q_agga: agga, q_perce: perce },
};
