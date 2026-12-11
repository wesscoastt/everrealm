import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { WorldThing } from '../places_regional';

// THE USHERS: the last of the factions you can join (data/factions.ts; owner 2026-11-14, "next work on factions and
// questlines for them"). They keep the doors of the Charter Hall, in the keep at Ansbury. Since the Charter was sealed
// they have also been the Speaker\'s eyes: who came late to a sitting, who left early, what a sealed letter said before
// it was sealed again. Oswin Hext, the Senior Usher, runs them from the south door. What he\'s really testing, chapter by
// chapter, is whose eyes you\'ll be. Rewritten 2026-12-10 (docs/SIDE_QUEST_AUDIT.md): one story about one bargain, with
// Clement Fry of the Toll Office (taverns.ts, at the Charter Arms) in the middle of it.
//
// Chapters (each a rank):
//   ushDoor   WHO CAME LATE (Doorkeeper): keep the south door through a sitting. Clement Fry slips out with a page under
//             his coat. Ask him what it was (the long stretch\'s takings: the Speaker\'s office sent for them on Monday),
//             then name him to Hext in the porch, or leave him out. Flag ushClem = 'told' | 'kept'. Named aloud, the
//             Speaker\'s secretary hears it, and Clement\'s drawer of copies goes in the Toll Office stove.
//   ushSeal   UNDER SEAL (Usher): carry the Speaker\'s office\'s letter to Hilda Harrowgate. Lift the seal over the kettle
//             in the porch: the long stretch let to Harrowgate\'s Trust for ten years, "some four hundred marks the year",
//             against the bridge debt\'s interest. Clement knows it took eleven hundred and forty. Reseal it and say
//             nothing, or take both to Amos Hollis to print. If Clement still has his drawer and you say nothing, he takes
//             it to Amos himself and loses a quarter\'s pay. Flag ushSeal = 'kept' | 'printed' | 'clement'; ushFry =
//             'will' | 'burnt' (what Clement said he\'d do).
//   ushHall   USHER OF THE HALL (Usher of the Hall): Hext shows you the book every Senior Usher has kept since Margery
//             Rendle, and tells you who Clement Fry copies for. Whose eyes are the Ushers? Flag ushEnd = 'speaker' (the
//             book stays under the bench) | 'charter' (it goes on the porch table, and you can read it there) | 'burnt'.

const DOOR = 'ushDoor', SEAL = 'ushSeal', HALL = 'ushHall';
/** The keep\'s south door (world/sites.ts: the keep at 820, 300), Hext beside it, the Ushers' lobby kettle inside the porch,
 *  the porch table beside it; Amos Hollis\'s post in the Charter Market (waits.ts, AMOS). */
const HEXT = { x: 822.6, z: 315.4 }, POST = { x: 820.5, z: 313.6 }, KETTLE = { x: 823.2, z: 312.6 }, TABLE = { x: 821.8, z: 312.3 };
const BROADSIDE = { x: 814.2, z: 340.6 };

const done = (g: GameApi, q: string) => at(g, q) === 'done';
const rank = (g: GameApi, r: number) => { const cur = g.flag('fac:ushers'); if (typeof cur !== 'number' || cur < r) g.setFlag('fac:ushers', r); };
const clem = (g: GameApi) => g.flag('ushClem') as 'told' | 'kept' | undefined;
const seal = (g: GameApi) => g.flag('ushSeal') as 'kept' | 'printed' | 'clement' | undefined;
const fry = (g: GameApi) => g.flag('ushFry') as 'will' | 'burnt' | undefined;
const ending = (g: GameApi) => g.flag('ushEnd') as 'speaker' | 'charter' | 'burnt' | undefined;
const once = (g: GameApi, k: string) => !g.flag(k);

// ================================================================ Oswin Hext, Senior Usher

const hext: DialogueTree = {
  start: (g) => {
    const d = at(g, DOOR), s = at(g, SEAL), h = at(g, HALL);
    if (!d) return 'j1';
    if (d === 'report') return 'r1';
    if (d !== 'done') return 'dWait';
    if (!s) return 's1';
    if (s === 'back') return 'sE';
    if (s !== 'done') return 'sWait';
    if (!h) return 'h1';
    return 'idle';
  },
  nodes: {
    idle: {
      text: (g) => {
        const r = g.flag('fac:ushers');
        if (r === 2) {
          const e = ending(g);
          if (e === 'charter') return 'The book is on the table in the porch. Clement Fry reads it most evenings, in case anybody has spelt his name wrong. Nobody else does, which is how you know it\'s working.';
          if (e === 'burnt') return 'There\'s a mark on the porch flags where the brazier stood. I look at it most mornings. I haven\'t decided yet whether I miss the book.';
          return 'Good morning, Usher. The Speaker asked after you. I said you were discreet. She liked that. The book is where it was.';
        }
        if (r === 1) return 'Doors. Letters. Silence. In that order.';
        return 'Stand straight. Look at nothing. See everything.';
      },
    },
    // I. Who Came Late
    j1: { speaker: 'narrator', text: 'A narrow grey man in a black coat with a short black rod under his arm, standing so still by the door of the keep that you take him for part of it.', next: 'j2' },
    j2: { text: 'Oswin Hext, Senior Usher. You\'ve been looking at the door for a while. People who look at doors are either lost or curious. You don\'t look lost.', next: 'j3' },
    j3: { text: 'The Charter sits this afternoon. I\'m an usher short: Tobias has his feet up with the gout. Keep the door for me through the sitting.', next: 'j4' },
    j4: {
      text: 'It isn\'t only opening it. The Speaker likes to know who came late, and who left early, and why. Can you remember faces?',
      options: [
        { text: 'I can.', next: 'j5' },
        { text: 'Why does the Speaker want to know who comes late?', next: 'jWhy' },
      ],
    },
    jWhy: { text: 'A man who comes late to a sitting came from somewhere he\'d rather not say. The Speaker likes to know where. So do I. Usually it\'s a tavern.', next: 'j5' },
    j5: { text: 'Stand at the door. Open it. Close it. Look at nothing. See everything. Then come and tell me, here, in the porch.', effect: (g) => g.setStage(DOOR, 'door') },
    dWait: { text: 'The door. It won\'t keep itself, whatever they say in the Charter Arms.' },
    r1: { speaker: 'narrator', text: 'Hext is in the porch with his small book open. Behind him the Speaker\'s secretary, a sharp woman in grey, is waiting for somebody to find her cloak.', next: 'r1b' },
    r1b: { text: 'Well? Who came late?', next: 'r2' },
    r2: {
      text: 'And who left before the vote?',
      options: [
        { text: 'Harrowgate\'s clerk came late. A Collegium Fellow left early. And Clement Fry slipped out with a page under his coat.', effect: (g) => g.setFlag('ushClem', 'told'), next: 'rT' },
        { text: (g) => (g.flag('ushClemAsked') ? 'Harrowgate\'s clerk came late. A Collegium Fellow left early. Nobody else. (Leave Clement out, as he asked.)' : 'Harrowgate\'s clerk came late. A Collegium Fellow left early. Nobody else worth the Speaker\'s time.'), effect: (g) => g.setFlag('ushClem', 'kept'), next: 'rK' },
      ],
    },
    rT: { speaker: 'narrator', text: 'Hext doesn\'t write it down. He looks past you, at the secretary, who has stopped looking for her cloak.', next: 'rT2' },
    rT2: { text: 'Clement Fry. Said aloud, in the porch. Then I shall have to mention it.', next: 'rE' },
    rK: { speaker: 'narrator', text: 'He writes two names in the small book, and looks at you a moment longer than he needs to.', next: 'rK2' },
    rK2: { text: 'Only two?', options: [{ text: 'Only two.', next: 'rK3' }] },
    rK3: { speaker: 'narrator', text: 'He nods, as if you\'d answered a different question, and closes the book.', next: 'rE' },
    rE: { text: 'A Doorkeeper. That\'s what you are now. It\'s a small thing. Most of the Charter is.', effect: (g) => { g.setStage(DOOR, 'done'); rank(g, 0); g.addMarks(30); } },
    // II. Under Seal
    s1: { text: 'A letter. The Speaker\'s office\'s seal, as you see. It goes to Hilda Harrowgate, who is standing over there pretending she isn\'t waiting for it.', next: 's2' },
    s2: { text: 'An Usher reads everything that passes through the hall. Not for the Speaker: for the hall. There\'s a kettle in the porch. The seal lifts in steam and goes back with a warm knife.', next: 's3' },
    s3: { text: 'Read it. Reseal it. Deliver it. What you do after that is the part I\'ll be watching.', effect: (g) => { g.give('ush_letter', 1); g.setStage(SEAL, 'steam'); } },
    sWait: {
      text: (g) => {
        const s = at(g, SEAL);
        if (s === 'steam') return 'The kettle\'s in the porch, on the hob. Mind your fingers.';
        if (s === 'figures') return 'You\'ve read it. Four hundred a year, it says. You have the look of somebody who doesn\'t believe a number. Mrs Harrowgate is still pretending.';
        if (s === 'choose') return 'You\'ve been to the Charter Arms. I can smell it. Deliver the letter, or don\'t.';
        return 'Mrs Harrowgate is waiting for her letter.';
      },
    },
    sE: {
      text: (g) => {
        const s = seal(g);
        if (s === 'printed') return 'Hollis\'s broadside is on every post in the Charter Market: the Speaker\'s four hundred and the Toll Office\'s eleven hundred and forty, side by side, in two sizes of type. The moot sits on Thursday. The Speaker read it at breakfast and didn\'t finish her egg.';
        if (s === 'clement') return 'Hollis\'s broadside is up in the Charter Market. "From a clerk of the Toll Office." Mr Pike docked Clement Fry a quarter\'s pay before the ink was dry. You carried the letter as you were told. Somebody else did the rest.';
        return `Mrs Harrowgate has her letter, with its seal as good as new. The Speaker will have her bargain. Nobody will know but you, and me, and the kettle.${fry(g) === 'burnt' ? ' And Clement Fry, who has nothing left in his drawer to tell anybody with.' : ''}`;
      },
      next: 'sE2',
    },
    sE2: {
      text: (g) => (seal(g) === 'printed' ? 'I ought to dismiss you. I\'m going to make you an Usher instead. I\'ll tell you why another day.'
        : seal(g) === 'clement' ? 'An Usher, then. You kept your hands clean. I\'ll tell you another day whether that was the point.'
        : 'An Usher, then. You know how to carry a thing without dropping it.'),
      effect: (g) => { g.setStage(SEAL, 'done'); rank(g, 1); g.addMarks(60); },
    },
    // III. Usher of the Hall
    h1: { speaker: 'narrator', text: 'He takes you inside, through the porch and into the hall itself, empty, the benches pale in the light from the high windows. He sits on the Speaker\'s bench, which you\'re fairly sure isn\'t allowed.', next: 'h2' },
    h2: { text: 'When the Charter was sealed, the first Speaker, Margery Rendle, made six Ushers. She told them they kept the Charter\'s door. Not hers. The Charter\'s.', next: 'h3' },
    h3: { speaker: 'narrator', text: 'He turns a small key under the bench and lifts out a book as thick as a loaf, bound in black. The first pages have gone the brown of weak tea.', next: 'h3b' },
    h3b: { text: 'Every Senior Usher since Margery Rendle has kept this. Who came late, who left early, what a sealed letter said before it was sealed again. No Speaker has ever read it. Not one.', next: 'h3c' },
    h3c: { text: 'Clement Fry copies for this book. Twelve years. The page under his coat that afternoon was the long stretch\'s takings, and it was for me.', next: 'h4' },
    h4: {
      text: (g) => (clem(g) === 'told'
        ? 'You gave me his name in the porch, with the Speaker\'s secretary listening. Said aloud, I had to pass it on, or she\'d have asked why I didn\'t. They burned his drawer. I let them. I\'d sooner you heard that from me.'
        : 'You left him out. I watched you do it. That\'s when I decided you\'d see this book.'),
      next: 'h4b',
    },
    h4b: {
      text: (g) => {
        const s = seal(g);
        if (s === 'printed') return 'Then you gave the bargain to a printer. The moot voted it through on Thursday anyway, eleven to nine. But eleven people had to stand up in this hall and say yes out loud, and their names are in the minutes. That\'s more than this book has done in thirty years, and the book didn\'t do it. You did.';
        if (s === 'clement') return 'Clement printed it himself, because you didn\'t, and paid a quarter for it. The moot voted it through anyway, eleven to nine, with their names in the minutes. He\'d have done it for nothing. He very nearly did.';
        return 'You kept the bargain quiet. Harrowgate has the long stretch for ten years. It\'s on page four hundred and twelve, in my hand, and nobody will ever read it. That\'s what this book is for, as it stands.';
      },
      next: 'h5',
    },
    h5: {
      text: 'I\'m nearly done. The rod will be yours, and so will this. So: whose eyes are the Ushers, after me?',
      options: [
        { text: 'The Speaker\'s. Keep the book shut under the bench. Somebody has to be able to trust the hall\'s doors.', effect: (g) => g.setFlag('ushEnd', 'speaker'), next: 'hS' },
        { text: 'The Charter\'s. Put the book on the table in the porch, and let anyone who walks in read it.', effect: (g) => g.setFlag('ushEnd', 'charter'), next: 'hC' },
        { text: 'Nobody\'s. Burn it. Thirty years of other people\'s secrets shouldn\'t belong to anyone.', effect: (g) => g.setFlag('ushEnd', 'burnt'), next: 'hB' },
      ],
    },
    hS: { text: 'Then she\'ll have the best eyes in the Counties, and she\'ll never know how close she came to not having them. It\'s an honest answer. Most of the honest ones are.', next: 'hE' },
    hC: { text: 'Margery Rendle would have liked you. The Speaker won\'t. It goes on the table this evening, and the newest page is the bargain you read over a kettle.', next: 'hE' },
    hB: { speaker: 'narrator', text: 'He sits with it on his knees for a long time. Then he carries it out to the brazier in the porch himself, and feeds it in a quire at a time, reading the first line of each before it goes.', next: 'hB2' },
    hB2: { text: 'I thought I\'d mind more. Clement will mind. Twelve years of his hand. You can tell him, or I will.', next: 'hE' },
    hE: { speaker: 'narrator', text: 'He holds out the short black rod. It\'s heavier than it looks, ebony, with a silver cap worn smooth by a great many thumbs.', next: 'hE2' },
    hE2: { text: 'Usher of the Hall. Stand straight. Look at nothing. See everything. And remember whose door it is.', effect: (g) => { g.setStage(HALL, 'done'); rank(g, 2); g.addMarks(120); g.give('ush_rod', 1); } },
  },
};

// ================================================================ Clement Fry, at the Charter Arms (taverns.ts)

const clemNodes: Record<string, DNode> = {
  // After the sitting, before you report to Hext
  uc1: { speaker: 'narrator', text: 'Clement Fry is in the corner with a small beer he isn\'t drinking. When he sees you he puts his hand flat on his coat, over the place where the page was.', next: 'uc2' },
  uc2: { text: 'You were on the door. You saw me go.', options: [{ text: 'What was on the page?', next: 'uc3' }, { text: 'I saw. I haven\'t said anything yet.', next: 'uc3' }] },
  uc3: { text: 'The long stretch\'s takings, last year, from the Toll Office ledger. The Speaker\'s office sent to Mr Pike for that figure on Monday. Nobody asks for the long stretch unless they mean to do something with it.', next: 'uc4' },
  uc4: { text: 'I copy things like that. I have done for years. If you name me to Hext, he writes it in his little book, and the Speaker\'s secretary reads over his shoulder. I\'d rather you didn\'t. But it\'s your door.', effect: (g) => g.setFlag('ushClemAsked', 1) },
  // Under Seal: what the long stretch really takes
  uf1: {
    text: (g) => (clem(g) === 'told'
      ? 'You. The Speaker\'s secretary came to the Toll Office on Tuesday with a man to carry things. They took my drawer. Fifteen years of copies, into the office stove, and Mr Pike watched and said nothing, which is his way.'
      : 'You kept the door. Hext\'s book has two names in it for that sitting, not three. I know: I asked him.'),
    next: 'uf2',
  },
  uf2: { text: 'What do you want?', options: [{ text: 'A letter from the Speaker\'s office says the long stretch yields some four hundred marks a year.', next: 'uf3' }] },
  uf3: { speaker: 'narrator', text: 'He laughs once, without any pleasure in it.', next: 'uf4' },
  uf4: { text: 'Four hundred is what it took the year the bridge was down. Last year it took eleven hundred and forty. I wrote it out twelve times. I don\'t need paper for that.', next: 'uf5' },
  uf5: { text: 'Let to Harrowgate for ten years against four hundred and twenty a year of interest. That\'s seven thousand marks of the Counties\' road, given away for a promise not to ask about the debt. And "the moot not to be troubled with it", I expect.', options: [{ text: 'Word for word.', next: 'uf6' }] },
  uf6: {
    text: (g) => (clem(g) === 'told'
      ? 'Print it if you like. Here, the figure, in my hand, for what my hand is worth now. I\'ve nothing left to print from, and I\'m not going to lose my stool for a page I can\'t prove.'
      : 'Here: the figure, in my hand. Take it to Amos Hollis with the letter. And if you don\'t, I will. Mr Pike will dock me a quarter for it. I\'ve lost worse.'),
    effect: (g) => { g.give('ush_takings', 1); g.setFlag('ushFry', clem(g) === 'told' ? 'burnt' : 'will'); g.setStage(SEAL, 'choose'); },
  },
  ufWait: { text: (g) => (seal(g) === 'printed' ? 'Amos has it, then. Good. I shan\'t sleep, but good.' : fry(g) === 'will' ? 'Amos prints at night. If he hasn\'t got it from you by then, he\'ll have it from me.' : 'I\'ve told you what I know. It\'s all I\'ve got left that they can\'t burn.') },
  // After the Hall
  ux1: {
    text: (g) => {
      const e = ending(g);
      const a = e === 'charter' ? 'I read the book on the porch table. Twelve years of my copies, in Hext\'s hand, where anybody can see them. My mother walked in from the country to read it. She says I write a better hand than he does.'
        : e === 'burnt' ? 'Hext says you burned the book. Twelve years of my copies, a quire at a time. I find I don\'t mind as much as I thought I would. I might sleep.'
        : 'Hext says the book is still under the bench. I\'ll keep copying. Somebody might open it one day.';
      return clem(g) === 'told' ? `${a} I haven\'t forgotten the porch. I wanted you to know I\'ve thought about it, and that\'s all.` : a;
    },
    effect: (g) => g.setFlag('ushClemAfter', 1),
  },
};

// ================================================================ Hilda Harrowgate (her tree is the main story\'s), and Amos Hollis (the Waits')

const hildaNodes: Record<string, DNode> = {
  us1: { speaker: 'narrator', text: 'She holds out a gloved hand for the letter without looking at you, and turns it over to check the seal, carefully, in the light.', next: 'us2' },
  us2: {
    text: 'Intact. How unusual. Thank you. Tell Hext the Speaker can count on Harrowgate & Daughters, and that I\'ll want the long stretch surveyed by Michaelmas.',
    effect: (g) => { g.take('ush_letter', 1); if (g.has('ush_takings')) g.take('ush_takings', 1); if (!g.flag('ushSeal')) g.setFlag('ushSeal', fry(g) === 'will' ? 'clement' : 'kept'); g.setStage(SEAL, 'back'); },
  },
  hd1: {
    text: (g) => (seal(g) === 'printed'
      ? 'You brought me that letter with the seal so neat I\'d have sworn nobody had breathed on it. Then I read it again on a post in the Charter Market, at a penny a copy, with a second number beside it. The moot gave me the long stretch. It gave me the names of nine people who\'ll vote against me for ten years as well. I\'ll remember your face.'
      : 'A clerk of the Toll Office put my letter on a post in the Charter Market. Not you: I\'d have known. You\'d have had the sense to get the number right and sign it. Mr Pike tells me he\'s been docked. I told Mr Pike that wasn\'t enough.'),
    effect: (g) => g.setFlag('ushHildaAfter', 1),
  },
};
const amosNodes: Record<string, DNode> = {
  ua1: { text: 'A sealed letter from the Speaker\'s office, opened and read, and a scrap in Clement Fry\'s hand. You do bring a man interesting things. Let me see.', next: 'ua2' },
  ua2: { speaker: 'narrator', text: 'He reads them twice, the second time with his lips moving, and then he starts setting type before he\'s put them down.', next: 'ua3' },
  ua3: {
    text: '"Some four hundred marks the year," says the Speaker. "Eleven hundred and forty," says the Toll Office. I\'ll set them side by side and let Ansbury do the sum. Evening edition.',
    effect: (g) => { g.setFlag('ushSeal', 'printed'); g.take('ush_takings', 1); g.setStage(SEAL, 'deliver'); },
  },
  ua4: { text: 'Deliver the original. Of course deliver it. If she doesn\'t have it in her hand when she reads my broadside, she might think it isn\'t true.' },
};

// ================================================================ Quests

const quests: Record<string, QuestDef> = {
  [DOOR]: {
    id: DOOR, name: 'Who Came Late', region: 'crownroad', depth: 'storyline',
    notes: (g, s) => {
      if (s === 'door') return 'Oswin Hext, Senior Usher, wants me to keep the Charter Hall\'s south door through a sitting, and remember who came late and who left early.';
      if (s === 'report') return g.flag('ushClemAsked')
        ? 'Clement Fry\'s page was the long stretch\'s takings: the Speaker\'s office sent for that figure on Monday. He asked me not to name him to Hext, because the Speaker\'s secretary reads Hext\'s book. Hext is waiting in the porch.'
        : 'Harrowgate\'s clerk came late. A Collegium Fellow left before the vote. And Clement Fry of the Toll Office slipped out with a page under his coat. Hext is waiting in the porch. Clement drinks at the Charter Arms, if I want to know what the page was.';
      if (s === 'done') return clem(g) === 'told' ? 'I named Clement Fry to Hext in the porch, with the Speaker\'s secretary listening. I\'m a Doorkeeper.' : 'I left Clement Fry out of what I told Hext. Hext asked if that was all, and I said it was. I\'m a Doorkeeper.';
      return '';
    },
    objectives: (g, s) => (s === 'door' ? [{ text: 'Keep the south door of the keep through the sitting', marker: 'ushPost' }]
      : s === 'report' ? [{ text: 'Tell Oswin Hext who came and went', marker: 'ush_hext' }, ...(g.flag('ushClemAsked') ? [] : [{ text: 'Optional: ask Clement Fry what the page was (the Charter Arms)', marker: 'clement' }])] : []),
    marks: (g, s): Marks => (!s ? { ush_hext: '!' } : s === 'report' ? { ush_hext: '?', ...(g.flag('ushClemAsked') ? {} : { clement: '?' }) } : {}),
    walk: { cast: ['ush_hext', 'clement'] },
  },
  [SEAL]: {
    id: SEAL, name: 'Under Seal', region: 'crownroad', depth: 'storyline',
    notes: (g, s) => {
      if (s === 'steam') return 'A letter under the Speaker\'s office\'s seal, for Hilda Harrowgate. Hext says an Usher reads everything: there\'s a kettle in the porch.';
      if (s === 'figures') return 'The Speaker lets the long stretch to Harrowgate\'s Trust for ten years, at "some four hundred marks the year", and Harrowgate forgives the bridge debt\'s interest. "The moot not to be troubled with it." Clement Fry keeps the Toll Office\'s ledger, and he went out of the last sitting with the long stretch\'s takings under his coat.';
      if (s === 'choose') return fry(g) === 'will'
        ? 'The long stretch took eleven hundred and forty marks last year, not four hundred. Clement Fry gave me the figure. If I don\'t take it to Amos Hollis the printer, Clement will, and lose a quarter\'s pay for it.'
        : 'The long stretch took eleven hundred and forty marks last year, not four hundred. Clement Fry gave me the figure; the Speaker\'s office burned his copies after I named him. Nobody will print it unless I take it to Amos Hollis.';
      if (s === 'deliver') return 'Amos Hollis is setting the letter and Clement\'s figure side by side for the evening edition. Now deliver the original to Hilda Harrowgate.';
      if (s === 'back') return 'Back to Hext.';
      if (s === 'done') {
        const e = seal(g);
        return e === 'printed' ? 'I gave the Speaker\'s bargain and the Toll Office\'s figure to Amos Hollis to print. Hext made me an Usher anyway.'
          : e === 'clement' ? 'I delivered the letter and said nothing. Clement Fry took the figure to Amos Hollis himself, and Mr Pike docked him a quarter\'s pay. I\'m an Usher.'
          : 'I read the Speaker\'s bargain, resealed it and said nothing. I\'m an Usher.';
      }
      return '';
    },
    objectives: (g, s) => (s === 'steam' ? [{ text: 'Lift the seal over the kettle in the keep\'s porch', marker: 'ushKettle' }]
      : s === 'figures' ? [{ text: 'Deliver the letter to Hilda Harrowgate, by the keep', marker: 'maren' }, { text: 'Or ask Clement Fry what the long stretch really takes (the Charter Arms)', marker: 'clement' }]
      : s === 'choose' ? [{ text: 'Deliver the letter to Hilda Harrowgate, by the keep', marker: 'maren' }, { text: 'Or take it and Clement\'s figure to Amos Hollis first (the Charter Market)', marker: 'amos' }]
      : s === 'deliver' ? [{ text: 'Deliver the letter to Hilda Harrowgate', marker: 'maren' }]
      : s === 'back' ? [{ text: 'Talk to Oswin Hext', marker: 'ush_hext' }] : []),
    marks: (g, s): Marks => (!s ? (done(g, DOOR) ? { ush_hext: '!' } : {}) : s === 'figures' ? { maren: '?', clement: '?' } : s === 'choose' ? { maren: '?', amos: '?' } : s === 'deliver' ? { maren: '?' } : s === 'back' ? { ush_hext: '?' } : {}),
    walk: { from: { quests: { [DOOR]: 'done' }, flags: { 'fac:ushers': 0, ushClem: 'kept' } }, cast: ['ush_hext', 'maren', 'amos', 'clement'] },
  },
  [HALL]: {
    id: HALL, name: 'Usher of the Hall', region: 'crownroad', depth: 'storyline',
    notes: (g, s) => {
      if (s !== 'done') return '';
      const e = ending(g);
      return e === 'charter' ? 'Every Senior Usher since Margery Rendle has kept a book of what the Ushers see. It\'s on the table in the porch now, where anyone can read it. I\'m Usher of the Hall.'
        : e === 'burnt' ? 'Every Senior Usher since Margery Rendle kept a book of what the Ushers see. Hext burned it in the porch brazier, at my word. I\'m Usher of the Hall.'
        : 'Every Senior Usher since Margery Rendle has kept a book of what the Ushers see. It stays shut under the Speaker\'s bench, and the Ushers stay the Speaker\'s eyes. I\'m Usher of the Hall.';
    },
    objectives: () => [{ text: 'Talk to Oswin Hext', marker: 'ush_hext' }],
    marks: (g, s): Marks => (!s && done(g, SEAL) ? { ush_hext: '!' } : {}),
    walk: { from: { quests: { [DOOR]: 'done', [SEAL]: 'done' }, flags: { 'fac:ushers': 1, ushClem: 'kept', ushSeal: 'printed', ushFry: 'will' } }, cast: ['ush_hext'] },
  },
};

// ================================================================ Things

const things: WorldThing[] = [
  {
    id: 'ushPost', x: POST.x, z: POST.z, label: 'Keep the door through the sitting', radius: 2.4, look: 'none',
    when: (g) => at(g, DOOR) === 'door',
    use: (g) => { g.setStage(DOOR, 'report'); g.toast('Three hours of opening and closing. Harrowgate\'s clerk comes in at the half hour, out of breath. A Collegium Fellow in plum leaves before the vote with his hat over his face. And Clement Fry of the Toll Office gets up from the side bench with a folded page under his coat. He sees you see it. He goes anyway.'); },
  },
  { id: 'ushKettle', x: KETTLE.x, z: KETTLE.z, label: 'Lift the seal over the kettle', radius: 2.2, look: 'none', when: (g) => at(g, SEAL) === 'steam', read: 'ushLetterOpen' },
  { id: 'ushBroadside', x: BROADSIDE.x, z: BROADSIDE.z, label: 'Read Amos Hollis\'s broadside', radius: 2.0, look: 'none', when: (g) => done(g, SEAL) && (seal(g) === 'printed' || seal(g) === 'clement'), read: 'ushBroadside' },
  { id: 'ushBook', x: TABLE.x, z: TABLE.z, label: 'Read the Ushers\' book', radius: 1.8, look: 'none', when: (g) => done(g, HALL) && ending(g) === 'charter', read: 'ushBook' },
];

const readables: RegionContent['readables'] = {
  ushLetterOpen: {
    title: 'A letter under seal, opened',
    body: 'The wax softens in the steam and lifts whole. Inside, in the Speaker\'s secretary\'s hand:\n\n"The long stretch of the Turnpike, which yields some four hundred marks the year, to be let to the Turnpike Trust of Harrowgate & Daughters for ten years. In consideration, the interest on the bridge debt to be forgiven by Harrowgate for the same ten years. The moot not to be troubled with it."\n\nYou warm a knife on the hob and the seal goes back as if it had never moved.',
    effect: (g) => { if (at(g, SEAL) === 'steam') g.setStage(SEAL, 'figures'); },
  },
  ushBroadside: {
    title: 'A broadside, by Amos Hollis',
    body: (g) => `THE LONG STRETCH, AND WHAT IT\'S WORTH\n\nThe Speaker\'s office says: "some four hundred marks the year."\nThe Toll Office\'s own ledger says: ELEVEN HUNDRED AND FORTY.\n\nLet to Harrowgate & Daughters for ten years, for the interest on a debt the Counties never voted for. "The moot not to be troubled with it."\n\nThe moot sits Thursday. Be troubled.\n\n${seal(g) === 'clement' ? 'From a clerk of the Toll Office, who can count.' : 'Printed by A. Hollis, the Charter Market, from a letter he was not meant to see.'}`,
  },
  ushBook: {
    title: 'The Ushers\' book',
    body: (g) => `The first page is in a round, old-fashioned hand: "Kept for the Charter, and not for whoever sits. M. Rendle, Speaker."\n\nAfter that, thirty years of small entries. Who came late. Who left early. A Speaker\'s nephew made a Warden. Lamp oil sold as surplus, initialled L.P.\n\nNear the end, in Hext\'s hand: "Sitting: H&D clerk late. Collegium Fellow out before the vote.${clem(g) === 'told' ? ' C. Fry out by the side bench with a page; named in the porch. His drawer burned Tuesday. My doing.' : ' C. Fry out by the side bench with a page, for this book. Not named to me by the door.'}"\n\nThen: "Under seal: the long stretch to H&D, ten years, at four hundred. Toll Office figure, eleven hundred and forty.${seal(g) === 'kept' ? ' Delivered. Not printed.' : ' Printed. Carried eleven to nine.'}"\n\nThe last line is short: "Rod passed."`,
  },
};

// ================================================================ People and things

const NPCS_U: NpcDef[] = [
  { id: 'ush_hext', name: 'Oswin Hext', title: 'Senior Usher, the Charter Hall', look: { skin: '#e8c8a8', hair: '#a8a49c', hairStyle: 1, eyes: '#3a3a42', tunic: '#141418', trim: '#c8c8d0', trousers: '#141418', boots: '#0e0e10', cape: '#141418', build: 0.84, height: 1.06, age: 0.7 },
    schedule: [{ from: 0, to: 24, at: [HEXT.x, HEXT.z], face: [HEXT.x, HEXT.z + 4], anim: 'idle' }], barks: ['Look at nothing.', 'See everything.'] },
];

const ITEMS_U: ItemDef[] = [
  { id: 'ush_letter', name: 'A letter under seal', kind: 'quest', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'letter', a: '#e8dcc0', b: '#8a1e1a' }, desc: 'Heavy paper, folded twice, the Speaker\'s office\'s red seal on the fold. "Mrs H. Harrowgate, by hand."' },
  { id: 'ush_takings', name: 'Clement Fry\'s figure', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'scroll', a: '#e8dcc0' }, desc: 'A scrap of Toll Office paper in a neat clerk\'s hand: "The long stretch, takings, last year: eleven hundred and forty marks." Underlined twice.' },
  { id: 'ush_rod', name: 'The Usher\'s rod', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'rod', a: '#141418', b: '#c8c8d0' }, desc: 'A short rod of ebony, heavier than it looks, with a silver cap worn smooth by a great many thumbs. The Senior Usher carries it at every sitting.', stats: 'Carried by the Usher of the Hall.' },
];

export const USHERS: RegionContent = {
  id: 'ushers',
  items: ITEMS_U,
  npcs: NPCS_U,
  dialogue: { ush_hext: hext },
  quests,
  things,
  readables,
  hooks: (D) => {
    hook(D, 'maren', (g) => {
      const s = at(g, SEAL);
      if (s === 'figures' || s === 'choose' || s === 'deliver') return 'us1';
      if (s === 'done' && (seal(g) === 'printed' || seal(g) === 'clement') && once(g, 'ushHildaAfter')) return 'hd1';
      return undefined;
    }, hildaNodes);
    hook(D, 'amos', (g) => (at(g, SEAL) === 'choose' ? 'ua1' : at(g, SEAL) === 'deliver' ? 'ua4' : undefined), amosNodes);
    hook(D, 'clement', (g) => {
      if (at(g, DOOR) === 'report' && once(g, 'ushClemAsked')) return 'uc1';
      const s = at(g, SEAL);
      if (s === 'figures') return 'uf1';
      if (s === 'choose' || s === 'deliver') return 'ufWait';
      if (done(g, HALL) && once(g, 'ushClemAfter')) return 'ux1';
      return undefined;
    }, clemNodes);
  },
};
