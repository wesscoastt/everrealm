import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import type { ShopDef } from '../shops';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { AX, AZ } from '../../world/ambry';

// THE UNIVERSITY, its people (OWED 4x: people, shops and quests for each district). The college, its cloister, the
// library tower, the anatomy theatre, the lodgings and the Ox are in world/sites.ts (buildAmbryUniversity).
//
// Tobia Lenz keeps the gate. Wilma Spar keeps the library tower, its forty thousand books and its one ladder.
// Doctor Lucan Varde lectures in the anatomy theatre and is the most admired teacher in the University. Matthijs
// Brand is a poor scholar with a disputation in three days. Hanne Vlaar keeps the Ox, and Joost Kalf has been a
// student at its tables for nine years.
//
// unLadder (Matthijs Brand), "Booked Until Spring": the one book Matthijs needs is on the library's top shelf, and
// the ladder is booked every day until spring by Doctor Varde, who has never climbed it.
//   'ladder'  ask Wilma Spar. The booking stands. Varde booked it in the autumn, all winter, and never comes.
//   'doctor'  ask Varde. He won't give it up. Pressed, he offers his own lecture notes for the boy, and a purse for
//             you: take them ('notes', the next stage) or refuse ('night').
//   'notes'   take Varde's notes to Matthijs. He passes, on Varde's lectures. Done, flag 'notes'.
//   'night'   Wilma lets you up the ladder after the last bell, when a booking lapses. The book on the top shelf is
//             Agathe Roon's Of the Hand, forty years old, and Varde's lectures are in it word for word.
//   'book'    take it to Matthijs. He reads it all night, and sees it too. He can name her in the disputation hall
//             ('named': Roon's book is read again, Varde is finished) or use her and leave her name out ('unnamed').

const Q = 'unLadder';
const PURSE = 'unLadder:purse';
const P = (dx: number, dz: number): [number, number] => [AX + dx, AZ + dz];

const food = (id: string, name: string, value: number, heal: number, shape: 'bread' | 'cooked' | 'gel', a: string, desc: string, b?: string): ItemDef =>
  ({ id, name, kind: 'food', rarity: 'common', stack: true, value, icon: { shape, a, b }, heal, desc, stats: `Restores ${heal} health.` });

const items: ItemDef[] = [
  food('un_trencher', 'Ox trencher', 4, 16, 'bread', '#8a6a3a', 'A thick slab of three-day bread with gravy soaked into it. At the Ox you eat the plate. Scholars who can’t pay for the stew still get the plate.'),
  food('un_ox_stew', 'Ox stew', 12, 40, 'cooked', '#6a3a1e', 'Beef, barley and turnip, stewed since the morning lecture. The Ox has served it every day for two hundred years and claims it’s the same pot.', '#c8a050'),
  food('un_cheese', 'Scholar’s cheese', 7, 24, 'gel', '#e8c860', 'A hard yellow cheese that keeps a term in a cold room and is eaten, by scholars, in thin slices over a whole term.'),
  { id: 'un_roon', name: 'Of the Hand, by Agathe Roon', kind: 'quest', rarity: 'rare', stack: false, value: 0, icon: { shape: 'book', a: '#5a2a24', b: '#c8a050' },
    desc: 'A heavy book bound in faded red, forty years old. Drawings of the hand, the wrist, every tendon and bone, in a fine sure line, and pages of close writing beside them. Doctor Varde’s lectures are in it, word for word.' } as ItemDef,
  { id: 'un_notes', name: 'Doctor Varde’s lecture notes', kind: 'quest', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'scroll', a: '#e8dcc0', b: '#3a2a1e' },
    desc: 'A bundle of notes on the anatomy of the hand in a neat, careful hand. Very good notes. Matthijs Brand will pass on them.' } as ItemDef,
];

// ---- Where they stand
const TOBIA = P(-153.5, 15.5);     // outside the gate, at the head of the steps from Sallow Street
const MATTHIJS = P(-162.5, 34.5);  // on a bench in the cloister garth
const WILMA = P(-128.5, 22.5);   // in the library tower, at the foot of the ladder
const VARDE = P(-153.5, 98.5);      // in the anatomy theatre, by the table
const HANNE = P(-196.2, -9.5);     // behind the counter in the Ox
const JOOST = P(-209.5, -10.5);    // in the Ox's yard, at a table

const LOOK = {
  tobia: { skin: '#c8a07a', hair: '#8a8278', hairStyle: 0, facial: 2, eyes: '#3a3020', tunic: '#3a3a5a', trim: '#c8a050', shirt: '#e8e0d0', trousers: '#2a2a34', boots: '#1e1a16', hat: 'coif' as const, hatColor: '#3a3a5a', build: 1.2, age: 0.7 },
  matthijs: { skin: '#efd2b8', hair: '#e2c070', hairStyle: 2, eyes: '#4a6a7a', tunic: '#2a2a2e', trim: '#5a5a5e', shirt: '#d8d0c0', trousers: '#2a2a2e', boots: '#2a1e14', freckles: true, build: 0.85, age: 0.15 },
  wilma: { frame: 'f' as const, skin: '#e0b494', hair: '#a8a098', hairStyle: 5, eyes: '#4a5a6a', tunic: '#3a2a4a', trim: '#c8a050', shirt: '#e8e0d0', trousers: '#2a2a2e', boots: '#1e1a16', hat: 'kerchief' as const, hatColor: '#2a2a2e', lashes: true, build: 0.85, age: 0.75 },
  varde: { skin: '#d8a888', hair: '#3a2a1e', hairStyle: 1, facial: 1, eyes: '#3a4a3a', tunic: '#1e1e22', trim: '#8a1a2a', shirt: '#e8e0d0', trousers: '#1e1e22', boots: '#141210', hat: 'beret' as const, hatColor: '#1e1e22', build: 1.0, age: 0.5 },
  hanne: { frame: 'f' as const, skin: '#d8a07a', hair: '#8a3a1e', hairStyle: 4, eyes: '#3a2a1e', tunic: '#6a3a1e', trim: '#e8dcc0', shirt: '#e8e0d0', trousers: '#3a2e26', boots: '#2a1e14', apron: true, lashes: true, build: 1.3, age: 0.5 },
  joost: { skin: '#c8906a', hair: '#3a2a1e', hairStyle: 3, facial: 3, eyes: '#3a2a1e', tunic: '#5a2a2a', trim: '#2a2a2e', shirt: '#d8d0c0', trousers: '#3a3028', boots: '#2a1e14', build: 1.1, age: 0.35 },
};
const stand = (p: [number, number], face: [number, number], y?: number) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, ...(y !== undefined ? { y } : {}) }];

const npcs: NpcDef[] = [
  { land: 'serra', id: 'un_tobia', name: 'Tobia Lenz', title: 'Porter of the University gate', look: LOOK.tobia, schedule: stand(TOBIA, [TOBIA[0], TOBIA[1] - 4]),
    barks: ['Gowns on in the cloister, gentlemen.', 'Visitors keep to the cloister.', 'No dogs, no carts, no creditors.'] },
  { land: 'serra', id: 'un_matthijs', name: 'Matthijs Brand', title: 'A poor scholar', look: LOOK.matthijs, schedule: stand(MATTHIJS, [MATTHIJS[0] + 4, MATTHIJS[1] + 4]),
    barks: ['Three days. Three days.', 'The tendons of the fingers number. No. Wait.', 'If I could just reach the shelf.'] },
  { land: 'serra', id: 'un_wilma', name: 'Wilma Spar', title: 'Keeper of the library tower', look: LOOK.wilma, schedule: stand(WILMA, [WILMA[0] - 4, WILMA[1]], 46),
    barks: ['Whisper or leave.', 'Forty thousand books. One ladder.', 'The ladder is booked.'] },
  { land: 'serra', id: 'un_varde', name: 'Doctor Lucan Varde', title: 'Reader in anatomy', look: LOOK.varde, schedule: stand(VARDE, [AX - 156, AZ + 98]),
    barks: ['The hand is the whole of man in little.', 'Lectures in the cold months only.', 'Strong stomachs to the front.'] },
  { land: 'serra', id: 'un_hanne', name: 'Hanne Vlaar', title: 'Landlady of the Ox', look: LOOK.hanne, schedule: stand(HANNE, [HANNE[0] - 4, HANNE[1]], 42),
    barks: ['Stew’s on. It’s always on.', 'Pay first, argue after.', 'No dissections at the tables!'] },
  { land: 'serra', id: 'un_joost', name: 'Joost Kalf', title: 'A scholar of nine years', look: LOOK.joost, schedule: stand(JOOST, [JOOST[0] + 4, JOOST[1]]),
    barks: ['Nine years, and I’ll finish next year.', 'Sit down. Have you read anything?', 'Another, Hanne. On my slate.'] },
];

// ---- Booked Until Spring
const matthijsNodes: Record<string, DNode> = {
  mb1: { speaker: 'narrator', text: 'A thin young scholar in a gown gone green at the seams sits on a cloister bench, with a slate on his knees covered in drawings of hands. He has been rubbing them out with his sleeve.', next: 'mb2' },
  mb2: { text: 'Sorry. Matthijs Brand. I dispute in three days, on the anatomy of the hand, before the whole faculty, and if I fail I go home to my father’s tannery and scrape hides for the rest of my life.', next: 'mb3' },
  mb3: { text: 'There’s one book I need. Agathe Roon’s Of the Hand. The library has it, on the top shelf of the tower. And the ladder is booked. Every day till spring. By Doctor Varde.', next: 'mb4' },
  mb4: { text: 'I can’t ask him. He’s the Reader in anatomy. He’s on my panel. Could you ask the librarian if there’s any way round it? Any way at all?', options: [
    { text: 'I’ll ask her.', effect: (g) => g.setStage(Q, 'ladder') },
    { text: 'Not today.' },
  ] },
  mbWait: { text: (g: GameApi) => {
    const s = at(g, Q);
    if (s === 'ladder') return 'The library tower is at the corner of the cloister. Mistress Spar is at the foot of the ladder. She’s always at the foot of the ladder.';
    if (s === 'doctor') return 'You’re going to ask Doctor Varde? He’s in the anatomy theatre, behind the college. Don’t tell him it’s for me. Or do. I don’t know.';
    return 'Any luck? Two days now. I keep drawing hands. They’re getting worse.';
  } },
  mbNotes1: { text: 'Doctor Varde’s own notes? For me? These are his lectures. All of them. With these I can’t fail.', next: 'mbNotes2' },
  mbNotes2: { text: 'I don’t know what you said to him, but thank you. I’ll read them till they’re in my head. Here, it isn’t much. It’s my week’s money for candles. I won’t need candles. I’ll be up all night anyway.', options: [{ text: 'Good luck.', effect: (g) => { g.take('un_notes', 1); g.setFlag(Q, 'notes'); g.addMarks(30); g.setStage(Q, 'done'); } }] },
  mbBook1: { speaker: 'narrator', text: 'He takes the red book in both hands as if it might break, and opens it on the bench. He doesn’t look up for a long time. When he does, he looks frightened.', next: 'mbBook2' },
  mbBook2: { text: 'It’s all here. All of it. The lecture on the tendons, the one on the bones of the wrist, the drawing he shows us every year of the hand opened like a flower. Word for word. She wrote it forty years ago.', next: 'mbBook3' },
  mbBook3: { text: 'If I stand up in the disputation hall and say her name, I’m saying he’s a thief, in front of the whole faculty. He’s on my panel. Or I just use it. It’s good. It’s better than good. Nobody would know where I got it.', options: [
    { text: 'Say her name. It’s her work.', next: 'mbNamed' },
    { text: 'Use it. Leave her name out.', next: 'mbUnnamed' },
  ] },
  mbNamed: { text: 'Her name. Yes. She’s dead, and nobody’s said it in forty years. Somebody should. If I go back to the tannery, at least I’ll go back having said it. Here. It’s not much.', options: [{ text: 'Good luck.', effect: (g) => { g.take('un_roon', 1); g.setFlag(Q, 'named'); g.addMarks(60); g.setStage(Q, 'done'); } }] },
  mbUnnamed: { text: 'Then I’ll pass. I’ll pass well. And when I lecture, one day, I suppose I’ll lecture from her too, and nobody will know. That’s how he started, isn’t it. Here. Thank you. I think.', options: [{ text: 'Good luck.', effect: (g) => { g.take('un_roon', 1); g.setFlag(Q, 'unnamed'); g.addMarks(60); g.setStage(Q, 'done'); } }] },
  mbAfter: { text: (g: GameApi) => {
    const f = g.flag(Q);
    if (f === 'notes') return 'I passed. Doctor Varde said it was the best disputation on the hand he’d heard in years. He would. They were his words. I keep thinking about that.';
    if (f === 'named') return 'I said her name, and the hall went silent, and then old Master Gessel stood up and said he’d been taught by her. I passed. Doctor Varde has gone to the country, for his health. They’re printing her book again.';
    return 'I passed. With honours. Doctor Varde shook my hand and told me I had a gift. I have her book on my shelf. I don’t open it much.';
  } },
};
const matthijs: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return 'mb1';
    if (s === 'done') return 'mbAfter';
    if (s === 'notes' && g.has('un_notes')) return 'mbNotes1';
    if (s === 'book' && g.has('un_roon')) return 'mbBook1';
    return 'mbWait';
  },
  nodes: matthijsNodes,
};

const wilmaNodes: Record<string, DNode> = {
  os1: { text: 'Whisper or leave. The ladder? Look at the book.', next: 'os2' },
  os2: { speaker: 'narrator', text: 'She turns a ledger round on its stand. Each page is a month and each line a day. From the first frost to the spring thaw, every day has the same name in it, in the same neat hand: L. Varde.', next: 'os3' },
  os3: { text: 'Booked in the autumn, all winter. A booking is a booking. The statutes are older than me, and I am very old. But I will tell you a thing that isn’t in the statutes. In all those weeks, Doctor Varde has not once come to climb it.', next: 'os4' },
  os4: { text: 'Ask him what he wants with the top shelf. I’d like to know myself.', options: [{ text: 'I’ll ask him.', effect: (g) => g.setStage(Q, 'doctor') }] },
  osNight1: { text: 'He wouldn’t give it up. No, I didn’t think he would. Listen. A booking lapses when the holder doesn’t come by the last bell. It lapses every night. Nobody has ever thought to use the hour after.', next: 'osNight2' },
  osNight2: { speaker: 'narrator', text: 'She waits until the bell, then lights a candle and holds the ladder. Up at the top shelf, behind a row of sermons nobody has opened, there’s a heavy book in faded red. You bring it down.', next: 'osNight3' },
  osNight3: { text: 'Agathe Roon. Of the Hand. I knew her, you know. She used to sit in that window. She was the best of them, and they never let her lecture, because she was a woman. Take it to the boy. Bring it back after.', options: [{ text: 'I will.', effect: (g) => { g.give('un_roon', 1); g.setStage(Q, 'book'); } }] },
  osHi: { text: 'Wilma Spar. Forty thousand books, one ladder, and me. Whisper or leave.' },
  osWait: { text: 'You’ve asked Doctor Varde? No? The ladder isn’t going anywhere. That is rather the trouble.' },
  osAfter: { text: (g: GameApi) => {
    const f = g.flag(Q);
    if (f === 'named') return 'The boy said her name in the hall. I heard it from the gallery. Forty years. Her book is back on the shelf, and the ladder is booked by eleven scholars at once. I’ve never been so busy.';
    if (f === 'unnamed') return 'The book came back. The boy passed. Nobody has asked for the ladder since. I think about that more than I should.';
    if (f === 'notes') return 'Doctor Varde has booked the ladder again for next winter. I wrote his name in the book. I wrote it very neatly.';
    return 'Whisper or leave.';
  } },
};
const wilma: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'ladder' ? 'os1' : s === 'night' ? 'osNight1' : s === 'done' ? 'osAfter' : s === 'doctor' ? 'osWait' : 'osHi'; },
  nodes: wilmaNodes,
};

const vardeNodes: Record<string, DNode> = {
  lp1: { text: 'The ladder? I have it booked for my research. The top shelf has the old surgical texts, and I am working through them. Slowly. It’s winter work.', next: 'lp2' },
  lp2: { speaker: 'narrator', text: 'You tell him the librarian says he hasn’t climbed it once. He smiles, and keeps on smiling a moment too long.', next: 'lp3' },
  lp3: { text: 'The Brand boy sent you. The tanner’s son. Listen. Whatever he thinks is on that shelf, he doesn’t need it. He needs to pass, and he will, if he has the right notes. Give him these. They’re mine. They’re everything I teach.', next: 'lp4' },
  lp4: { text: 'And this is for your trouble. Let the shelf be. There’s nothing up there that a boy with three days to go should be reading.', options: [
    { text: 'Take the notes and the purse.', effect: (g) => { g.give('un_notes', 1); g.setFlag(PURSE, 1); g.addMarks(120); g.setStage(Q, 'notes'); } },
    { text: 'No. I want to know what’s on that shelf.', next: 'lp5' },
  ] },
  lp5: { text: 'Then you’ll find a great many sermons and some very bad surgery. Good day.', options: [{ text: 'Go back to the librarian.', effect: (g) => g.setStage(Q, 'night') }] },
  lpHi: { text: 'Doctor Lucan Varde, Reader in anatomy. Lessons in the cold months only. If you have come to watch, sit at the back. If you faint, faint quietly.' },
  lpWait: { text: 'You again. The boy has his notes, I hope. Good day.' },
  lpAfter: { text: (g: GameApi) => {
    const f = g.flag(Q);
    if (f === 'notes') return 'The Brand boy passed. A fine disputation. Clear, well ordered. I recognised a good deal of it. Good day.';
    if (f === 'unnamed') return 'The Brand boy passed with honours. A remarkable mind. He reminded me of myself, at his age. Good day.';
    return '';
  } },
};
const varde: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'doctor' ? 'lp1' : s === 'done' ? (g.flag(Q) === 'named' ? 'lpGone' : 'lpAfter') : s === 'notes' || s === 'night' || s === 'book' ? 'lpWait' : 'lpHi'; },
  nodes: { ...vardeNodes, lpGone: { speaker: 'narrator', text: 'Doctor Varde’s lecture table has a cloth over it, and a notice pinned to the cloth: lectures in anatomy suspended until further notice. Somebody has written underneath, in pencil, the name Agathe Roon.' } },
};

// ---- The rest of the people
const tobia: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Tobia Lenz, porter. Visitors keep to the cloister. No dogs, no carts, no creditors. If you’re a creditor, the scholar you want has gone home to his mother.',
      options: [
        { text: 'Who founded the University?', next: 'found' },
        { text: 'Good day.' },
      ],
    },
    found: { text: 'The bishops, three hundred years ago, to train priests. Then the banks paid for a chair in law, to train lawyers, and the guilds for one in medicine. Now nobody agrees what it’s for, and they argue about it at the Ox every night. That’s what it’s for.' },
  },
};
const hanne: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Hanne Vlaar. This is the Ox. Stew, bread, cheese and ale, paid for before you argue. The scholars run slates. You don’t.',
      options: [
        { text: 'What have you got?', effect: (g) => g.openShop('un_hanne') },
        { text: 'No dissections at the tables?', next: 'diss' },
        { text: 'Good day.' },
      ],
    },
    diss: { text: 'Twenty years ago a medical scholar brought a hand in a bag to settle a bet, and opened it on that table, by the window, during supper. My mother put the sign up the next morning. I’ve never taken it down. They know why.' },
  },
};
const joost: DialogueTree = {
  start: () => 'hi',
  nodes: {
    hi: {
      text: 'Sit down. Joost Kalf. Nine years a scholar of law, and I’ll finish next year. I’ve said that for six years. Have you read anything good?',
      options: [
        { text: 'Why nine years?', next: 'nine' },
        { text: 'Good day.' },
      ],
    },
    nine: { text: 'Because my uncle pays for every year I’m here, and he’ll stop when I finish. So I don’t finish. I read a great deal. I know more law than half the faculty. I just don’t say so in front of anyone who could pass me.' },
  },
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Booked Until Spring', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'ladder') return 'Matthijs Brand, a poor scholar at the University of Ambry, disputes in three days on the anatomy of the hand. The book he needs is on the library tower’s top shelf, and the ladder is booked every day until spring by Doctor Varde. I should ask the librarian, Wilma Spar.';
      if (s === 'doctor') return 'The ladder is booked by Doctor Varde every day from the first frost to the thaw, and in all those weeks he hasn’t climbed it once. I should ask him what he wants with the top shelf. He lectures in the anatomy theatre behind the college.';
      if (s === 'notes') return 'Doctor Varde gave me his own lecture notes for Matthijs Brand, and a purse to leave the top shelf alone. I should take the notes to Matthijs in the cloister.';
      if (s === 'night') return 'Doctor Varde won’t give up the ladder, and wouldn’t say what’s on the shelf. I should go back to Wilma Spar in the library tower.';
      if (s === 'book') return 'The book on the top shelf is Agathe Roon’s Of the Hand, forty years old. Wilma Spar knew her. I should take it to Matthijs Brand in the cloister.';
      const f = g.flag(Q);
      if (f === 'notes') return 'Matthijs Brand passed his disputation on Doctor Varde’s notes. Whatever is on the top shelf is still there.';
      if (f === 'named') return 'Doctor Varde’s lectures were Agathe Roon’s book, word for word. Matthijs Brand named her in the disputation hall. He passed, Varde has left, and her book is being printed again.';
      return 'Doctor Varde’s lectures were Agathe Roon’s book, word for word. Matthijs Brand used it and left her name out. He passed with honours.';
    },
    objectives: (_g, s) => (s === 'ladder' ? [{ text: 'Ask Wilma Spar in the library tower', marker: 'un_wilma' }]
      : s === 'doctor' ? [{ text: 'Ask Doctor Varde in the anatomy theatre', marker: 'un_varde' }]
        : s === 'notes' ? [{ text: 'Take Doctor Varde’s notes to Matthijs Brand in the cloister', marker: 'un_matthijs' }]
          : s === 'night' ? [{ text: 'Go back to Wilma Spar in the library tower', marker: 'un_wilma' }]
            : s === 'book' ? [{ text: 'Take the book to Matthijs Brand in the cloister', marker: 'un_matthijs' }] : []),
    marks: (_g, s): Marks => (!s ? { un_matthijs: '!' } : s === 'ladder' ? { un_wilma: '?' } : s === 'doctor' ? { un_varde: '?' } : s === 'notes' || s === 'book' ? { un_matthijs: '?' } : s === 'night' ? { un_wilma: '?' } : {}),
    walk: { cast: ['un_matthijs', 'un_wilma', 'un_varde'] },
  },
};

const shops: Record<string, ShopDef> = {
  un_hanne: { id: 'un_hanne', name: 'The Ox', owner: 'un_hanne', stock: [
    { item: 'un_trencher', price: 5 }, { item: 'un_cheese', price: 9 }, { item: 'un_ox_stew', price: 15 },
  ], buyRate: () => 0.4, footer: () => 'Pay first, argue after.' } as ShopDef,
};

export const AMBRY_UNIVERSITY_CONTENT: RegionContent = {
  id: 'ambryUniversity', items, npcs, quests, shops,
  dialogue: { un_tobia: tobia, un_matthijs: matthijs, un_wilma: wilma, un_varde: varde, un_hanne: hanne, un_joost: joost },
};
