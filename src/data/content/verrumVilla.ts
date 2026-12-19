import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { islandRect, VERRUM_VILLAS, VERRUM_Y } from '../../world/verrum';

// VERRUM: "The Villa Accounts" (docs/SERRA_CITIES.md, build step 7): an Ambry bank and a family that can't pay.
//
// vrVilla (Junia Calder, in the Calders' old town house, two rooms shut):
//   'books'  The Corvo Bank of Ambry takes the Calder villa at the end of the month for three thousand marks. The olive
//            groves have cropped every year of Junia's life, and the debt has grown every year anyway. Look at the
//            estate book in the villa, south-west of Verrum.
//   'bruno'  Half of every year's oil is written off as spoiled, in the steward's hand. Bruno Feld, the steward.
//   'spada'  Bruno: Ilario Spada, the Corvo Bank's man, had him sell that half to an Ambry press through the bank and
//            write it off, five years running, a little for Bruno and the rest to Spada. The less the Calders made,
//            the sooner the land came to the bank. Spada is at the villa's gate with his inventory.
//   (choice) Make Spada write the stolen oil off the debt, or Ambry hears how its agent buys land ('spada'); take the
//            book to Judge Oster ('judge'); or take Spada's offer of a clerk's post in Ambry and leave it ('take').
//   'back'   Junia, at the town house.
const Q = 'vrVilla';
const CALDER = VERRUM_VILLAS.find((v) => v.id === 'calder')!;
// The villa's compound faces south (world/sites.ts buildVerrumVilla): x1 = V.x + 19, z1 = V.z + 14, u west and v north
const VX1 = CALDER.x + 19, VZ1 = CALDER.z + 14;
const HOUSE = islandRect(1, 3); // the Calders' town house, facing east
const JUNIA: [number, number] = [HOUSE.x1 - 10 + 0.5, HOUSE.z0 + 14 + 0.5];   // in her atrium, by the rain pool
const BRUNO: [number, number] = [VX1 - 6 + 0.5, VZ1 - 10 + 0.5];             // in the villa's yard, by the press house
const SPADA: [number, number] = [VX1 - 25 + 0.5, VZ1 + 3 + 0.5];             // outside the gate, by the bank's notice
const BOOK = { x: VX1 - 27 + 0.5, z: VZ1 - 19 + 0.5 };                       // the desk in the villa's west room

const LOOK = {
  junia: { frame: 'f' as const, skin: '#e0b48e', hair: '#4a2e1e', hairStyle: 6, eyes: '#4a5a3a', tunic: '#7a8a6a', trim: '#4a5a3a', trousers: '#5a5a46', boots: '#3a2e22', lashes: true, build: 0.9, age: 0.3 },
  bruno: { skin: '#a87450', hair: '#2a2420', hairStyle: 4, facial: 1, eyes: '#2a2018', tunic: '#8a7a5a', trim: '#5a4a32', shirt: '#8a7a5a', trousers: '#5a4a32', boots: '#3a2a1a', build: 1.1, age: 0.5 },
  spada: { skin: '#d8ae88', hair: '#1a1614', hairStyle: 1, eyes: '#2a2018', tunic: '#1e2a3a', trim: '#c8a050', shirt: '#e8e4dc', trousers: '#1e2a3a', boots: '#1a1410', build: 0.95, age: 0.4 },
};
const stand = (p: [number, number], face: [number, number], y: number) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, y }];
const npcs: NpcDef[] = [
  { land: 'serra', id: 'vr_junia', name: 'Junia Calder', title: 'of the Calder family', look: LOOK.junia, schedule: stand(JUNIA, [JUNIA[0] + 4, JUNIA[1]], VERRUM_Y),
    barks: ['Two rooms shut. We can’t heat them.', 'My grandfather built the Ambry Gate’s towers. Did you know that? Nobody does.', 'Mind the floor. The mosaic’s loose.'] },
  { land: 'serra', id: 'vr_bruno', name: 'Bruno Feld', title: 'Steward of the Calder villa', look: LOOK.bruno, schedule: stand(BRUNO, [BRUNO[0], BRUNO[1] - 4], CALDER.y),
    barks: ['Half the trees are dead. Half. Don’t ask me why.', 'The press is broken. It’s been broken for a year.', 'Nothing to be taken without the Bank’s leave.'] },
  { land: 'serra', id: 'vr_spada', name: 'Ilario Spada', title: 'for the Corvo Bank of Ambry', look: LOOK.spada, schedule: stand(SPADA, [SPADA[0], SPADA[1] - 4], CALDER.y),
    barks: ['Forty-one olive trees, nine of them dead.', 'Everything in order. Everything counted.', 'One bath house, cold. Note that.'] },
];

const flag = (g: GameApi) => g.flag(Q) as string | undefined;

// ---- Junia Calder, at the town house
const juniaNodes: Record<string, DNode> = {
  jc1: { speaker: 'narrator', text: 'A young woman in a faded green gown is sitting on the rim of the rain pool with an account book open on her knees and a pencil behind her ear.', next: 'jc1_2' },
  jc1_2: { speaker: 'narrator', text: 'Two doors off the atrium are boarded shut.', next: 'jc2' },
  jc2: { text: 'Junia Calder. Of the Calders. It used to be a thing to say.', next: 'jc2_2' },
  jc2_2: { text: 'The Corvo Bank of Ambry is taking our villa at the end of the month, for three thousand marks my father borrowed when I was a girl.', next: 'jc3' },
  jc3: { text: 'The olives have cropped every year of my life. Good years, mostly.', next: 'jc3_2' },
  jc3_2: { text: 'And every year the steward’s accounts say we made less, and every year the debt’s bigger.', next: 'jc3_3' },
  jc3_3: { text: 'I’ve checked his sums. The sums are right. That’s what I can’t stand.', next: 'jc4' },
  jc4: { text: 'The estate book is at the villa, in the west room. South-west of the city, below the Ambry road. Bruno keeps it there.', next: 'jc4_2' },
  jc4_2: { text: 'I can’t go. The bank’s man is at the gate, and if I go out there I’ll say something. Here’s the key.', options: [
    { text: 'I’ll look at the estate book.', effect: (g) => g.setStage(Q, 'books') },
    { text: 'Not now.' },
  ] },
  jcWait: { text: (g: GameApi) => {
    const s = at(g, Q);
    if (s === 'books') return 'The villa’s south-west of the city, below the Ambry road. Go in by the gate. If the bank’s man stops you, tell him you’re counting the olive trees. He’ll like that.';
    return 'Bruno’s been with us since I was born. If he’s done something, I’d still rather hear it from him.';
  } },
  jb1: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'spada') return 'The Corvo Bank has written to say that, on a review of its agent’s accounts, the Calder debt stands at nine hundred marks. Nine hundred. We can pay nine hundred. I read the letter eleven times.';
    if (f === 'judge') return 'Judge Oster has the book. He came to dinner and read it at the table, page by page, and didn’t eat. He says the bank can’t take the land while the case is heard. He says the case will take two years. Two years! I could kiss him.';
    return 'The bank’s man came back from the villa and told me it was all in order and they’d take it on the first. He seemed pleased. He said you’d been very helpful. I suppose you had.';
  }, options: [
    { text: 'Take your pay.', effect: (g) => { g.addMarks(flag(g) === 'take' ? 10 : 80); g.setStage(Q, 'done'); } },
  ] },
  jcAfter: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'spada') return 'We’ve opened one of the shut rooms. It smells of mice. I love it.';
    if (f === 'judge') return 'Judge Oster says we’re winning. He says it with his mouth full now.';
    return 'We’re moving into the flats Caio Mettel lets on the south side. The plaster isn’t dry. Mind the floor.';
  } },
  jcHi: { text: 'Junia Calder. If you’ve come about the villa, it isn’t ours to sell. If you’ve come about the house, it isn’t worth it.' },
};
const junia: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (!s) return g.flag('vrVilla:met') ? 'jcHi' : 'jc1';
    if (s === 'back') return 'jb1';
    if (s === 'done') return 'jcAfter';
    return 'jcWait';
  },
  nodes: juniaNodes,
};
juniaNodes.jc1.effect = (g) => g.setFlag('vrVilla:met', 1);
juniaNodes.jcHi.options = [
  { text: 'You said the bank was taking your villa.', cond: (g: GameApi) => !at(g, Q), next: 'jc2' },
  { text: 'Good day.' },
];

// ---- Bruno Feld, the steward
const brunoNodes: Record<string, DNode> = {
  bf1: { speaker: 'narrator', text: 'A heavy, quiet man is mending a basket in the yard, by the broken press.', next: 'bf1_2' },
  bf1_2: { speaker: 'narrator', text: 'He sees the estate book in your hand and stops mending.', next: 'bf2' },
  bf2: { text: 'You’ve read it, then. Half the oil, every year, spoiled. In my hand. You want to know where it went.', next: 'bf3' },
  bf3: { text: 'To a press in Ambry, through the Corvo Bank, and the bank paid for it. Ilario Spada set it up, five years ago.', next: 'bf3_2' },
  bf3_2: { text: 'A little to me. The rest to him. The less the Calders made, the sooner they couldn’t pay, and the land came to the bank.', next: 'bf4' },
  bf4: { text: 'And then to Spada, cheap, I expect. That part he didn’t tell me. He’s at the gate now, counting the trees.', next: 'bf4_2' },
  bf4_2: { text: 'Nine dead. I killed them. Stopped watering. He said it would look better in the inventory.', options: [
    { text: 'I’m going to talk to Spada.', effect: (g) => g.setStage(Q, 'spada') },
  ] },
  bfWait: { text: 'I’ll be here. I’ve got nowhere else. That’s the joke of it.' },
  bfAfter: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'spada') return 'Junia kept me on. I don’t understand it. I water the trees myself now, at night, by hand. They’re coming back. Some of them.';
    if (f === 'judge') return 'I’m to speak at the hearing. Against Spada, and against myself. Judge Oster says it’ll go easier if I do. I’d do it anyway.';
    return 'The bank wants a steward. I’m the steward. I go with the trees.';
  } },
  bfHi: { text: 'Bruno Feld. I keep the Calder place. What’s left of it.' },
};
const bruno: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'bruno') return 'bf1';
    if (s === 'spada' || s === 'back') return 'bfWait';
    if (s === 'done') return 'bfAfter';
    return 'bfHi';
  },
  nodes: brunoNodes,
};

// ---- Ilario Spada, for the Corvo Bank
const spadaNodes: Record<string, DNode> = {
  is1: { speaker: 'narrator', text: 'A young man in Ambry blue is standing at the villa’s gate with a wax tablet, counting olive trees aloud.', next: 'is1_2' },
  is1_2: { speaker: 'narrator', text: 'He smiles at you the way people smile at waiters.', next: 'is2' },
  is2: { text: 'Ilario Spada, for the Corvo Bank. Forty-one trees, nine dead. One bath house, cold. One press, broken.', next: 'is2_2' },
  is2_2: { text: 'Nothing to be taken from the estate without the bank’s leave. Is that the estate book? That’s the bank’s, as of the first.', next: 'is3' },
  is3: { speaker: 'narrator', text: 'You tell him what Bruno told you. He listens to the end.', next: 'is3_2' },
  is3_2: { speaker: 'narrator', text: 'Then he puts the tablet away and stops smiling, which makes him look younger and more dangerous.', next: 'is4' },
  is4: { text: 'You can’t prove the half went to me. You can prove it went to the bank.', next: 'is4_2' },
  is4_2: { text: 'The bank will say a steward cheated a family, and the steward will hang, and the land comes to the bank all the same.', next: 'is5' },
  is5: { text: 'Or. I can use a clever person in Ambry.', next: 'is5_2' },
  is5_2: { text: 'A clerk’s post at the Corvo Bank, two hundred a year, and a room over the counting house.', next: 'is5_3' },
  is5_3: { text: 'You hand me that book, and you never come back to Verrum.', options: [
    { text: 'Write the stolen oil off the Calders’ debt. Or Ambry hears how the Corvo Bank’s agent buys land.', next: 'isSpada',
      moral: { id: 'vrVilla:spada', a: 2, tr: { courage: 2, compassion: 2 }, npc: { vr_spada: -40, vr_junia: 25, vr_bruno: 15 } } },
    { text: 'The book’s going to Judge Oster. He can decide who hangs.', next: 'isJudge',
      moral: { id: 'vrVilla:judge', a: 1, tr: { honesty: 3 }, npc: { vr_spada: -30, vr_junia: 15, vr_bruno: -5 } } },
    { text: 'A clerk’s post in Ambry. Here’s the book.', next: 'isTake',
      moral: { id: 'vrVilla:take', a: -2, tr: { greed: 3, deception: 1 }, npc: { vr_spada: 20, vr_junia: -40, vr_bruno: -20 } } },
  ] },
  isSpada: { text: 'The Corvo directors are four old men who think land is something you buy with money. If they hear how I buy it, I’m done.', next: 'isSpada_2' },
  isSpada_2: { text: 'Very well. A review of the agent’s accounts will find an error. A large one. In the Calders’ favour.', next: 'isSpada2' },
  isSpada2: { text: 'You’ve made an enemy in Ambry. Not a big one yet. I’m young.', options: [
    { text: 'Go back to Junia.', effect: (g) => { g.setFlag(Q, 'spada'); g.setStage(Q, 'back'); } },
  ] },
  isJudge: { text: 'Oster. The one who argues the Basilica’s cases again at dinner.', next: 'isJudge_2' },
  isJudge_2: { text: 'He’ll take two years about it, and I’ll be gone in one. Do as you like.', options: [
    { text: 'Go back to Junia.', effect: (g) => { g.setFlag(Q, 'judge'); g.setStage(Q, 'back'); } },
  ] },
  isTake: { speaker: 'narrator', text: 'He takes the book and writes you a letter of introduction to the Corvo counting house on the back of his inventory.', next: 'isTake_2' },
  isTake_2: { speaker: 'narrator', text: 'Then he goes back to counting trees.', options: [
    { text: 'Go back to Junia.', effect: (g) => { g.setFlag(Q, 'take'); g.setFlag('vrVilla:clerk', 1); g.setStage(Q, 'back'); } },
  ] },
  isWait: { text: 'Forty-one trees. Nine dead. Go away, you’re in my light.' },
  isAfter: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'spada') return 'I’ve been recalled to Ambry to explain an error. I’m good at explaining. Enjoy Verrum.';
    if (f === 'judge') return 'Two years. I’ll have a better posting by then. Good day.';
    return 'The Corvo counting house is in Piazza Nova, the north-east corner. Show them the letter. Don’t tell them where you got it.';
  } },
  isHi: { text: 'Ilario Spada, for the Corvo Bank of Ambry.', next: 'isHi_2' },
  isHi_2: { text: 'Everything on this estate is counted, and it is all the bank’s from the first of the month.' },
};
const spada: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'spada') return 'is1';
    if (s === 'back') return 'isWait';
    if (s === 'done') return 'isAfter';
    return 'isHi';
  },
  nodes: spadaNodes,
};

const readables: RegionContent['readables'] = {
  vrEstateBook: { title: 'The Calder estate book',
    body: 'Five years of the villa’s olives, in Bruno Feld’s large, careful hand. Every autumn the same: so many jars pressed, and on the next line, half of them, "spoiled in the store, and poured away." Five years. A press that pours away half its oil every year and is never mended. The other farms on the Hill Country have no such line.',
    effect: (g) => g.setStage(Q, 'bruno') },
};
const things: RegionContent['things'] = [
  { land: 'serra', id: 'vrEstateBook', x: BOOK.x, y: CALDER.y, z: BOOK.z, label: 'Read the estate book', radius: 2.2, read: 'vrEstateBook', look: 'none', when: (g) => at(g, Q) === 'books' },
];

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Villa Accounts', region: 'hill', depth: 'quest',
    notes: (g, s) => {
      if (s === 'books') return 'The Corvo Bank of Ambry takes the Calder villa at the end of the month for three thousand marks. Junia Calder says the olives crop every year and the debt grows every year anyway. The estate book is in the villa’s west room. The villa is south-west of Verrum, below the Ambry road.';
      if (s === 'bruno') return 'Every year for five years, the Calder estate book writes off half the oil as spoiled, in the steward’s hand. I should talk to Bruno Feld, the steward, in the villa’s yard.';
      if (s === 'spada') return 'Bruno Feld sold half the Calder oil every year to an Ambry press through the Corvo Bank, for Ilario Spada, the bank’s agent, so that the land would come to the bank sooner. Spada is at the villa’s gate.';
      if (s === 'back') {
        const f = flag(g);
        return f === 'spada' ? 'Ilario Spada will have the Corvo Bank find an error in the Calders’ favour, or Ambry hears how he buys land. I should tell Junia Calder.'
          : f === 'judge' ? 'I’m taking the Calder estate book to Judge Oster. I should tell Junia Calder first.'
            : 'I gave Ilario Spada the estate book for a clerk’s post at the Corvo Bank. I should go back to Junia Calder.';
      }
      const f = flag(g);
      return f === 'spada' ? 'The Corvo Bank found an error in its agent’s accounts. The Calders owe nine hundred marks, and keep the villa.'
        : f === 'judge' ? 'Judge Oster has the Calder estate book. The bank can’t take the villa while the case is heard.'
          : 'The Corvo Bank took the Calder villa. I have a letter to the Corvo counting house in Ambry.';
    },
    objectives: (_g, s) => (s === 'books' ? [{ text: 'Read the estate book at the Calder villa', marker: 'vrEstateBook' }]
      : s === 'bruno' ? [{ text: 'Talk to Bruno Feld in the villa’s yard', marker: 'vr_bruno' }]
        : s === 'spada' ? [{ text: 'Talk to Ilario Spada at the villa’s gate', marker: 'vr_spada' }]
          : s === 'back' ? [{ text: 'Go back to Junia Calder in Verrum', marker: 'vr_junia' }] : []),
    marks: (_g, s): Marks => (!s ? { vr_junia: '!' } : s === 'bruno' ? { vr_bruno: '?' } : s === 'spada' ? { vr_spada: '?' } : s === 'back' ? { vr_junia: '?' } : {}),
    walk: { cast: ['vr_junia', 'vr_bruno', 'vr_spada'] },
  },
};

export const VERRUM_VILLA_CONTENT: RegionContent = {
  id: 'verrumVilla', npcs, quests, readables, things,
  dialogue: { vr_junia: junia, vr_bruno: bruno, vr_spada: spada },
};
