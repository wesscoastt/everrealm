import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import { at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { WorldThing } from '../places_regional';
import { PRINT } from '../countyPeople';

// Ned Applegarth's own story (OWED 97v). Where everything stands is PRINT in data/countyPeople.ts; what shows is data/storyProps.ts.
//
// anPenny, PENNY PLAIN (Ansbury's market, once Ned's with you and likes you). Amos Hollis is selling a little book about you, and it's mostly lies. It's
//   Ned's first ledger: he left it under his mother's bed, and she sold it for the rent, and never told him there was any rent. Amos made the four blows one,
//   and since there was a page missing he put in what would sell: on page nineteen the boy runs out from behind the wall. So all Ansbury thinks Ned's dead,
//   and his mother, who can't read, doesn't know why everybody keeps giving her pie. She's the one who's got page nineteen.
//       ned -> well -> mam -> choose (`anPennyEnd` = 'plain' | 'ghost' | 'back') -> done
//   Also kept: anFour (Ned said what he wanted, for once), anRead ('true' | 'kind': what you told her the page says).

const Q = 'anPenny', NED = 'comp_ned';
const end = (g: GameApi) => String(g.flag('anPennyEnd') ?? '');
const joined = (g: GameApi) => !!g.flag('comp:ned:joined');
/** Amos has business of the Waits' first, if there's any going (content/waits.ts). */
const busy = (g: GameApi) => at(g, 'waitsSitting') === 'amos' || (g.flag('waitsWhistle') === 'amos' && !g.flag('waitsWhistleBack'));
const open = (g: GameApi) => !at(g, Q) && joined(g) && Number(g.flag('comp:ned:rapport') ?? 0) >= 20 && !busy(g);
const finish = (g: GameApi, e: 'plain' | 'ghost' | 'back') => {
  g.setFlag('anPennyEnd', e); g.setStage(Q, 'done'); g.addMarks(150); g.addXp('melee', 3200); g.give('an_pencil', 1);
  g.compRapport('ned', (e === 'plain' ? 10 : e === 'back' ? 7 : 3) + (g.flag('anFour') ? 2 : 0));
};

// ================================================================ Amos Hollis

/** All six parts of Mabel Gout read (data/lorebooks2.ts), and he hasn't been told. */
const mabel = (g: GameApi) => !!g.flag('mgAll') && !g.flag('mgTold');
const told = (how: string) => (g: GameApi) => { g.setFlag('mgTold', how); g.give('mg_bound', 1); g.addMarks(60); };
const mabelNodes: Record<string, DNode> = {
  mg1: { speaker: 'narrator', text: 'Amos is setting type. He sees what’s under your arm. There are six of them, and one’s got Serra sand in it.', next: 'mg2' },
  mg2: { text: 'You’ve been to Stair.', options: [{ text: 'I wanted to know how it ended.', next: 'mg3' }, { text: 'You could have put it somewhere nearer.', next: 'mg4' }] },
  mg3: { text: 'So did I. It took me nine goes.', next: 'mg5' },
  mg4: { text: 'I could. Then people would have read it.', next: 'mg5' },
  mg5: { text: 'I’d set the boots part before I knew what it was. I had to sit down. I got ink all over the stool.', options: [
    { text: 'Did she ever come back?', next: 'mg6' }, { text: 'It’s a good ending.', next: 'mg8' }, { text: 'What happened to the gannet?', next: 'mg9' }] },
  mg6: { text: 'No. She wrote, once. It was all about the weather. It rained a lot, she said.', next: 'mg7' },
  mg7: { text: 'That’s why it doesn’t, in mine.', next: 'mg10', effect: told('asked') },
  mg8: { text: 'It’s short. I kept putting things in, and then I kept taking them out. In the end it was just the two of them and the boots.', next: 'mg10', effect: told('good') },
  mg9: { text: 'Everybody asks about the gannet! Forty people have been in. Not one of them’s asked about Sir Barnaby.', next: 'mg9b' },
  mg9b: { text: 'It’s kept him. He’s very happy. It brings him fish.', next: 'mg10', effect: told('gannet') },
  mg10: { speaker: 'narrator', text: 'He goes in the back, and he comes out with a book. It’s all six parts, sewn together, in a proper cover. He’s only made the one.', next: 'mg11' },
  mg11: { text: 'I was going to send it to Callis. Then I thought, no. It’d only get put in somebody’s hat.' },
};

const amosNodes: Record<string, DNode> = {
  pp1: { speaker: 'narrator', text: 'There’s a stack of little books on the stall. The one on the cover’s got a sword in each hand, and no neck.', next: 'pp2' },
  pp2: { text: 'Penny plain, twopence coloured. It’s the life of the hero of Hollin Ford, by one who was there.', options: [{ text: 'That’s me.', next: 'pp3' }, { text: 'What’s it about?', next: 'pp5' }] },
  pp3: { speaker: 'narrator', text: 'He holds one up next to your face. He takes his time over it.', next: 'pp4' },
  pp4: { text: 'No. You’ve got a neck.', next: 'pp5' },
  pp5: { text: 'They’re nine foot tall in it, with a voice like a bell. I’ve sold six hundred. Mind you, it’s the boy that does it.', options: [{ text: 'What boy?', next: 'pp6' }] },
  pp6: { text: 'There’s a lad goes round after them with a pencil. I’ll not say any more. It’s page nineteen. I’ve had a woman faint.', next: 'pp7' },
  pp7: { text: 'We sat her down on the bench, and she bought another one.', options: [{ text: 'Who wrote it?', next: 'pp8' }] },
  pp8: { text: 'A lady brought it in. She’d sooner I didn’t say who. Do you want plain or coloured?', options: [
    { text: 'Plain.', next: 'pp9', effect: take('plain') },
    { text: 'Coloured.', next: 'pp10', effect: take('coloured') },
    { text: 'I’ll wait for the play.' },
  ] },
  pp9: { text: 'Good. You can see what’s going on in the plain.', next: 'pp11' },
  pp10: { text: 'It’s mostly red.', next: 'pp11' },
  pp11: { speaker: 'narrator', text: 'You look at page nineteen. “One blow!” it says. “And the boy ran out from behind the wall, to see it better.”', next: 'pp12' },
  pp12: { speaker: 'narrator', text: 'It gets him in the same sentence. You’d better show this to Ned.' },

  pc1: { speaker: 'narrator', text: 'Ned’s got here before you. He’s stood at the end of the stall, next to a pile of himself.', next: 'pc2' },
  pc2: { text: 'I know. He’s told me. I’ve sold six hundred of him dead, and he walks up and asks me if I’ve got one signed.', next: 'pc3' },
  pc3: { text: 'I print true ones. It’s on the sign.', options: [{ text: 'You killed him off.', next: 'pc4' }] },
  pc4: { text: 'There was a page gone. It went from eighteen to twenty. I’d to put something in.', options: [{ text: 'Give him page nineteen.', next: 'pc5' }] },
  pc5: { speaker: 'narrator', text: 'He reads it standing up, with one inky hand flat on the stall. He gets to the end, and he looks at the sign for a bit.', next: 'pc6' },
  pc6: { text: 'Well. It’s his life. What do I print?', options: [
    { text: 'What do you want, Ned?', cond: (g) => !g.flag('anFour'), next: 'pn1' },
    { text: 'What he wrote. All of it, behind the wall and everything.', next: 'pa1', moral: { id: 'anPenny:plain', a: 2, tr: { honesty: 3, courage: 1 }, npc: { an_mam: 10 }, note: 'Had Ned’s book printed the way he wrote it, with him behind a wall.' }, effect: (g) => finish(g, 'plain') },
    { text: 'Leave him dead. It’s paying her rent.', next: 'pg1', moral: { id: 'anPenny:ghost', tr: { deception: 2, compassion: 1 }, npc: { an_mam: 5 }, note: 'Left Ned dead on page nineteen, because it paid his mother’s rent.' }, effect: (g) => finish(g, 'ghost') },
    { text: 'Bring him back. Let him write the next one himself.', next: 'pb1', moral: { id: 'anPenny:back', a: 1, tr: { generosity: 2, deception: 1 }, npc: { an_mam: 5 }, note: 'Had Ned brought back from the dead, for twopence coloured.' }, effect: (g) => finish(g, 'back') },
    { text: 'Give me a minute.' },
  ] },
  pn1: { speaker: 'narrator', text: '“Whatever you think,” says Ned.', options: [{ text: 'No. What do you want?', next: 'pn2' }] },
  pn2: { speaker: 'narrator', text: 'Nobody’s asked him that in a while. A woman comes up and buys one, and she’s crying already, and he tells her he’s sorry.', next: 'pn3' },
  pn3: { speaker: 'narrator', text: '“I’d like it to be four,” he says. “It was four.”', next: 'pc6', effect: (g) => g.setFlag('anFour', 1) },

  pa1: { text: 'It won’t sell.', next: 'pa2' },
  pa2: { speaker: 'narrator', text: '“No,” says Ned. He doesn’t sound very sorry about it.', next: 'pa3' },
  pa3: { text: 'He’s spelled “decisive” wrong.', next: 'pa4' },
  pa4: { speaker: 'narrator', text: '“Leave it,” says Ned. You’ve not heard him say that to anybody before. He hasn’t either.', next: 'pa5' },
  pa5: { text: 'And I suppose his mother’ll want her Fridays. Can she stitch?' },

  pg1: { text: 'Good. Then he’s dead. Will somebody tell him to stand further off?', next: 'pg2' },
  pg2: { speaker: 'narrator', text: 'Ned turns his cap round back to front. He seems to think that’s a disguise.', next: 'pg3' },
  pg3: { speaker: 'narrator', text: '“Will she still get the Fridays?” he says.', next: 'pg4' },
  pg4: { text: 'She’ll get her Fridays.', next: 'pg5' },
  pg5: { speaker: 'narrator', text: 'He has a last look at the picture. “It’s a good death,” he says. “I’d have liked to see it.”' },

  pb1: { text: 'Back? He’s in two pieces.', next: 'pb2' },
  pb2: { speaker: 'narrator', text: '“I was stunned,” says Ned. He’s got his pencil out.', next: 'pb3' },
  pb3: { text: 'In two pieces?', next: 'pb4' },
  pb4: { speaker: 'narrator', text: '“Very stunned.”', next: 'pb5' },
  pb5: { text: 'And where’s the hero, while you’re doing all this?', next: 'pb6' },
  pb6: { speaker: 'narrator', text: 'Ned looks at you. You can see him being sorry before he’s said it. “Down a well,” he says.' },

  pz: { text: (g) => (end(g) === 'plain' ? 'Eleven. I’ve sold eleven. And there’s a lad comes back every morning to tell me where he’s got to. Nobody did that with the other one.'
    : end(g) === 'ghost' ? 'Nine hundred. There was a man asked me if it was true, and I said, it’s on the sign. I’ve turned the sign round since.'
    : 'I can’t colour them fast enough. You’re still down the well. You’re down it till page thirty.'), effect: (g) => g.setFlag('anPennyAmos', 1) },
};
function take(kind: string) { return (g: GameApi): void => { g.setFlag('anCopy', kind); g.give('an_book', 1); g.setStage(Q, 'ned'); }; }

// ================================================================ Ned

const nedNodes: Record<string, DNode> = {
  pn_a1: { text: 'Is that a book? Is that you on it? Is that a book about YOU?', next: 'pn_a2' },
  pn_a2: { speaker: 'narrator', text: 'He reads it where he’s standing, and his lips move. Then he stops. He goes back a page, and he reads that one again.', next: 'pn_a3' },
  pn_a3: { text: '“They took the crust off first.” That’s the pie. That’s my pie! I wrote that.', next: 'pn_a4' },
  pn_a4: { text: 'They’ve spelled “decisive” right. I never got “decisive” right.', options: [{ text: 'Have a look at page nineteen, Ned.', next: 'pn_a5' }] },
  pn_a5: { speaker: 'narrator', text: 'He has a look at page nineteen. It’s quite a long look.', next: 'pn_a6' },
  pn_a6: { text: 'I’m dead.', options: [{ text: 'Only in that.', next: 'pn_a7' }, { text: 'How do you feel?', next: 'pn_a7' }] },
  pn_a7: { text: 'It’s ever so sad. There’s flowers by the well, for the boy on page nineteen. I put a penny in the tin. I didn’t know it was me.', options: [{ text: 'How did Amos get your book?', next: 'pn_a8' }] },
  pn_a8: { text: 'It’s my first one. I filled it up, so I left it at my mam’s. It’s under the bed. It can’t be that one. It’s under the bed.', options: [{ text: 'Could she have sold it?', next: 'pn_a9' }] },
  pn_a9: { text: 'She wouldn’t. She’d have said.', next: 'pn_a10' },
  pn_a10: { text: 'She’s come in on the cart to see Ansbury. She’s on the third bench from the well. I told her about that bench.', next: 'pn_a11' },
  pn_a11: { text: 'Would you ask her? I don’t want her to think it’s me asking.', effect: (g) => g.setStage(Q, 'well') },
  pn_w: { text: 'Have you asked her? Was she all right? Did you say it was me asking?', effect: (g) => g.setFlag('anNedW', 1) },
  pn_c: { text: 'She’s kept page nineteen? That’s the one with the wall in it. Nobody was meant to see that one. I’ll go and stand by the stall. I’ll just stand there.', effect: (g) => g.setFlag('anNedC', 1) },
  pn_z: { text: (g) => (end(g) === 'plain' ? 'Eleven! There’s eleven people know I was behind a wall. I thought I’d mind.'
    : end(g) === 'ghost' ? 'There was a lady at the well said I’d got a look of him. I said people say that. I said he sounded a lot braver than me. And she said he would have been, yes.'
    : 'I’ve got you out of the well. It took me a week. I put that you weren’t frightened, and then I rubbed it out. You don’t mind, do you? It’s better with it in.'), effect: (g) => g.setFlag('anPennyNed', 1) },
};

// ================================================================ His mother

const mam: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'mam' ? 'm1' : s === 'choose' ? 'mw' : s === 'done' ? 'z1' : 'hi'; },
  nodes: {
    hi: { text: 'I’m only sitting. It’s my lad’s bench. He wrote and told me about it.' },
    m1: { text: 'Sit down, if you’re stopping. Have some pie. There’s no end of pie.', next: 'm2' },
    m2: { text: 'They’re ever so kind here. I’ve only to say whose mother I am, and they take hold of my arm. There was a man took his hat off.', options: [{ text: 'You sold Ned’s book.', next: 'm3' }] },
    m3: { speaker: 'narrator', text: 'She looks to see who’s behind you. There isn’t anybody. He’s over by the pies, being very interested in a pie.', next: 'm4' },
    m4: { text: 'He’d a good stool at that counting-house, and he gave it up. I said, you go. You’ll not get asked twice. And then it was quarter day.', next: 'm5' },
    m5: { text: 'I never told him there was any rent. He’d have come back. He’d have come back that night, and been good about it for forty years.', next: 'm6' },
    m6: { text: 'Mr Hollis gave me nine marks, and there’s a bit more every Friday. Is it any good? I ask them how it comes out, and they look at their feet.', options: [
      { text: 'Ned dies in it.', next: 'm7' },
      { text: 'It’s very popular.', next: 'm10' },
    ] },
    m7: { text: 'Does he? What of?', options: [{ text: 'He runs out from behind a wall.', next: 'm8' }] },
    m8: { text: 'He never would! He’s got more sense.', next: 'm9' },
    m9: { speaker: 'narrator', text: 'Then she looks at the pie. She’s had about half of it. “Oh dear,” she says. “I’ve been eating these.”', next: 'm11' },
    m10: { text: 'I thought it must be. There’s one or two of them can’t finish it.', next: 'm11' },
    m11: { text: 'I kept a page back, you know. Mr Hollis had a lad reading it out to me, and he got to this one, and he stopped.', next: 'm11b' },
    m11b: { text: 'He said I’d not want that put in a book.', next: 'm12' },
    m12: { speaker: 'narrator', text: 'It’s folded up very small. It’s page nineteen, in pencil, and some of the pencil’s run.', next: 'm13' },
    m13: { text: 'I can’t read it. I know which one’s Ned, and it’s not got Ned on it anywhere. Is it bad?', options: [
      { text: 'Read it to her.', next: 'r1', effect: (g) => g.setFlag('anRead', 'true') },
      { text: '“It says he was very brave.”', next: 'k1', effect: (g) => g.setFlag('anRead', 'kind') },
    ] },
    r1: { speaker: 'narrator', text: '“It was four blows. I counted them. I was behind the wall. I was so frightened I’d bitten my pencil in half.”', next: 'r2' },
    r2: { speaker: 'narrator', text: '“I thought, if I run now, nobody will know. But then there wouldn’t be anybody to say it was four.”', next: 'r3' },
    r3: { text: 'So he stopped there.', options: [{ text: 'He stopped there.', next: 'r4' }] },
    r4: { text: 'He was like that with the coal hole. He’d not go in it without singing. But he’d go in it.', next: 'r5' },
    r5: { speaker: 'narrator', text: 'She holds out her hand for the page. She has a good look at it, now that she knows what’s on it. Then she gives it back.', next: 'm14' },
    k1: { text: 'Does it? It’s a lot of writing, for that.', next: 'k2' },
    k2: { speaker: 'narrator', text: 'She looks at the page, and then she looks at you. She’s brought up a boy. She’s been told things before.', next: 'm14' },
    m14: { text: 'You’d better take it to Mr Hollis. And you see what’s best. Only I’ve had the Friday money, and I’ve spent it.', effect: (g) => { g.give('an_page', 1); g.setStage(Q, 'choose'); } },
    mw: { text: 'Is he still pretending to look at that pie? He had his dinner at twelve. I gave it him.' },

    z1: { text: (g) => (end(g) === 'plain' ? 'I do Mr Hollis’s stitching now. He says I’m quick. Well, I can’t stop and read them, can I?'
      : end(g) === 'ghost' ? 'I’ve to put my black on of a Friday, when I go for the money. It’s only polite. And then I go round the back, and I give him his dinner.'
      : 'They all want to know if I’m the mother of him with the arms. I say yes. He’s never had arms. I’ve always had to take his sleeves up.'), next: 'z2' },
    z2: { text: (g) => (g.flag('anRead') === 'true' ? 'I’ve got that page off by heart. I can find “wall” on it now. I say it to myself when I’ve to go and see about the rent.'
      : 'I got Dory Pask to read me that page. It doesn’t say “brave” on it anywhere. You might have told me. I’d have liked it just as well.'), options: [
      { text: 'He’s all right, you know.', next: 'z3' },
      { text: 'Goodbye, Mrs Applegarth.' },
    ] },
    z3: { text: 'I know he is. He writes and tells me he’s never frightened at all. I know how he is from how hard he’s pressed.' },
  },
};

// ================================================================ Who it leaves behind

/** The eleventh to be sold, and who bought it. */
const wilf: DialogueTree = {
  start: () => 'w1',
  nodes: {
    w1: { text: 'I’m on page nineteen. Don’t tell me. He’s behind the wall.', options: [{ text: 'Is it good?', next: 'w2' }, { text: 'I won’t say a word.' }] },
    w2: { text: 'He’s scared stiff! He just counts. I do our stairs like that now. There’s fourteen.' },
  },
};
/** Who does the flowers. */
const edie: DialogueTree = {
  start: () => 'e1',
  nodes: {
    e1: { text: 'Did you know him? You’ve got a look of somebody who knew him.', options: [{ text: 'A bit.', next: 'e2' }, { text: 'It’s only a story.', next: 'e3' }] },
    e2: { text: 'He only wanted to see it better. Mine was like that. He was always hanging out of things.', next: 'e4' },
    e3: { text: 'I know it is. I’m not daft.', next: 'e4' },
    e4: { text: 'They never found mine, so I’d nowhere to put any flowers. I do them here now. I don’t suppose the lad minds.' },
  },
};
/** Two who play at it. Somebody has to be you. */
const ivy: DialogueTree = { start: () => 'i1', nodes: {
  i1: { text: 'I’m Ned. That’s the hero, down there.', options: [{ text: 'What’s the hero doing?', next: 'i2' }] },
  i2: { text: 'Being down the well. They’ve to stop there till I say.' },
} };
const hero: DialogueTree = { start: () => 'h1', nodes: {
  h1: { text: 'I’m always the hero. It’s not fair. I’ve been down here since dinner.', options: [{ text: 'It gets better on page thirty.', next: 'h2' }] },
  h2: { text: 'We’ve only got up to twenty-two.' },
} };

// ================================================================ Quest

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Penny Plain', region: 'crownroad', depth: 'quest',
    notes: (g, s) => ({
      ned: 'Amos Hollis is selling a book about me in Ansbury’s market. I’m nine foot tall in it, and I’ve no neck. There’s a boy with a pencil who follows me about, and he gets killed on page nineteen. I’d better show it to Ned.',
      well: 'It’s Ned’s own book. He left it under his mother’s bed. He doesn’t want her to think it’s him asking, so I’m asking. He says there’s flowers by the well for the boy on page nineteen.',
      mam: 'Half of Ansbury thinks Ned’s dead, and there’s a tin for his poor mother. She’s on the third bench from the well. I don’t think she knows.',
      choose: `She sold it for the rent, and she never told Ned there was any. She kept page nineteen back. ${g.flag('anRead') === 'kind' ? 'I told her it says he was brave. It doesn’t say that. It says he was behind a wall, and it was four.' : 'It says he was behind a wall, frightened to death, and he stopped there so that somebody could say it was four.'} Amos will print whatever I tell him.`,
      done: end(g) === 'plain' ? 'Amos printed it the way Ned wrote it. He’s sold eleven. Ned’s alive in it, and he’s behind a wall.' : end(g) === 'ghost' ? 'Ned’s still dead on page nineteen, and his mother gets her money on a Friday. He wears his cap back to front in the market.' : 'Ned’s come back from the dead, for twopence coloured. I’m down a well until page thirty.',
    } as Record<string, string>)[s ?? ''] ?? '',
    objectives: (_g, s) => (s === 'ned' ? [{ text: 'Show Ned the book', marker: NED }] : s === 'well' ? [{ text: 'Look at the flowers by the well', marker: 'anFlowers' }] : s === 'mam' ? [{ text: 'Talk to Ned’s mother, on the third bench from the well', marker: 'an_mam' }]
      : s === 'choose' ? [{ text: 'Tell Amos Hollis what to print', marker: 'amos' }] : []),
    marks: (g, s): Marks => (!s ? (open(g) ? { amos: '!' } : {}) : s === 'ned' ? { [NED]: '?' } : s === 'mam' ? { an_mam: '?' } : s === 'choose' ? { amos: '?' } : {}),
    walk: { cast: ['amos', NED, 'an_mam'], from: { flags: { 'comp:ned:joined': 1, 'comp:ned:met': 1, 'comp:ned:rapport': 20 } } },
  },
};

const things: WorldThing[] = [
  { land: 'counties', id: 'anFlowers', x: PRINT.flowers.x + 0.5, y: PRINT.flowers.y, z: PRINT.flowers.z + 0.7, label: 'Look at the flowers', radius: 2.4, look: 'none', when: (g) => at(g, Q) === 'well',
    use: (g) => { g.setStage(Q, 'mam'); g.toast('There’s a jar of daisies, and a wooden horse, and half a pie. The card says “For the Boy on Page Nineteen”. There’s a tin as well, for his poor mother, and it’s nearly full.'); } },
];

// ================================================================ People

const MAM: Appearance = { frame: 'f', skin: '#eec2a0', hair: '#b88a68', hairStyle: 2, eyes: '#4a7a8a', tunic: '#6a7a5a', trim: '#d8c8a0', shirt: '#f0e8d8', trousers: '#5a4a42', boots: '#3a2c22', hat: 'kerchief', hatColor: '#5a7aa8', freckles: true, lashes: true, apron: true, build: 1.02, height: 0.94, age: 0.6 };
const WILF: Appearance = { skin: '#e8bc98', hair: '#3a2a1e', hairStyle: 1, eyes: '#4a3a2a', tunic: '#7a5a3a', trim: '#c8b080', shirt: '#e8e0cc', trousers: '#4a4a42', boots: '#2e241c', build: 0.72, height: 0.72, age: 0.02 };
const EDIE: Appearance = { frame: 'f', skin: '#dcae8c', hair: '#8a8078', hairStyle: 2, eyes: '#5a6a6a', tunic: '#4a4a62', trim: '#a89a80', shirt: '#e0d8c8', trousers: '#3a3a42', boots: '#2a241e', cape: '#5a4a5a', lashes: true, build: 0.94, age: 0.62 };
const IVY: Appearance = { frame: 'f', skin: '#f0c8a4', hair: '#d8a85a', hairStyle: 3, eyes: '#4a7a6a', tunic: '#5a7aa8', trim: '#e0bd64', shirt: '#f0e8d8', trousers: '#6a5440', boots: '#3a2c20', hat: 'cap', hatColor: '#5a7aa8', lashes: true, freckles: true, build: 0.7, height: 0.7, age: 0.02 };
const KIT: Appearance = { skin: '#b88058', hair: '#1e1612', hairStyle: 1, eyes: '#3a2a1a', tunic: '#a84a32', trim: '#e0bd64', shirt: '#e8dcc0', trousers: '#4a4038', boots: '#2a201a', cape: '#7a2a24', build: 0.7, height: 0.68, age: 0.02 };
type Anim = NpcDef['schedule'][number]['anim'];
const who = (id: string, name: string, title: string, look: Appearance, p: { x: number; z: number }, face: { x: number; z: number }, from: number, to: number, when: (g: GameApi) => boolean, barks: string[], anim: Anim = 'idle', held?: NpcDef['schedule'][number]['held']): NpcDef =>
  ({ id, name, title, look, schedule: [{ from, to, at: [p.x, p.z], face: [face.x, face.z], anim, held }], when, barks }) as NpcDef;
const npcs: NpcDef[] = [
  who('an_mam', 'Peg Applegarth', 'Ned’s mother', MAM, PRINT.mam, { x: PRINT.mam.x, z: PRINT.mam.z + 3 }, 0, 24, (g) => !!at(g, Q), ['Have some pie.', 'It’s my lad’s bench, this.'], 'seated'),
  who('an_wilf', 'Wilf Sellars', 'Bought the eleventh', WILF, PRINT.reader, PRINT.stall, 0, 24, (g) => end(g) === 'plain', ['Twelve. Thirteen.', 'Don’t tell me.'], 'read'),
  who('an_edie', 'Edie Marl', 'Does the flowers', EDIE, { x: PRINT.flowers.x + 1.3, z: PRINT.flowers.z + 0.5 }, PRINT.flowers, 0, 24, (g) => end(g) === 'ghost', ['He only wanted to see.', 'I’ll bring some fresh on Sunday.']),
  who('an_ivy', 'Ivy Dack', 'Is Ned', IVY, PRINT.ivy, PRINT.hero, 0, 24, (g) => end(g) === 'back', ['I was only stunned!', 'Stop down there.']),
  who('an_hero', 'Col Dack', 'Is the hero', KIT, PRINT.hero, PRINT.ivy, 0, 24, (g) => end(g) === 'back', ['Can I come up yet?', 'It’s always me.'], 'seated'),
];

const items: ItemDef[] = [
  { id: 'mg_bound', name: 'Mabel Gout, Complete', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'book', a: '#2b2624', b: '#c69a44' }, desc: 'All six parts, sewn together. There’s only the one. On the first page it says “For my mother”, and under that, in pencil, “Left a bit.”' },
  { id: 'an_book', name: 'The Hero of Hollin Ford, a penny plain', kind: 'collectible', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'book', a: '#d8c8a0', b: '#8a2a22' }, desc: 'You’re nine foot tall, and you’ve no neck. They got the pie right.' },
  { id: 'an_page', name: 'Page nineteen', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'letter', a: '#eee4c8', b: '#6a6a72' }, desc: '“It was four blows. I counted them.” It’s in pencil, and it’s been folded very small.' },
  { id: 'an_pencil', name: 'Half a pencil', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'key', a: '#d8a84a', b: '#3a3a40' }, desc: 'It’s been bitten through. Ned’s got the other half, and he’s still using it.' },
];

export const PENNY_PLAIN: RegionContent = {
  id: 'pennyPlain', items, npcs, quests, things,
  dialogue: { an_mam: mam, an_wilf: wilf, an_edie: edie, an_ivy: ivy, an_hero: hero },
  hooks: (D) => {
    hook(D, 'amos', (g) => (open(g) ? 'pp1' : busy(g) ? undefined : at(g, Q) === 'choose' ? 'pc1' : end(g) && !g.flag('anPennyAmos') ? 'pz' : undefined), amosNodes);
    hook(D, 'amos', (g) => (mabel(g) && !busy(g) && at(g, Q) !== 'choose' ? 'mg1' : undefined), mabelNodes);
    hook(D, NED, (g) => { const s = at(g, Q); return !joined(g) ? undefined : s === 'ned' ? 'pn_a1' : (s === 'well' || s === 'mam') && !g.flag('anNedW') ? 'pn_w' : s === 'choose' && !g.flag('anNedC') ? 'pn_c' : end(g) && !g.flag('anPennyNed') ? 'pn_z' : undefined; }, nedNodes);
  },
};
