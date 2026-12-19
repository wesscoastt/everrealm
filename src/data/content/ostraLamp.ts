import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { LAMP_HOUSE, STEPS } from '../../world/ostra';

// OSTRA: "The Night the Lamp Went Out" (docs/SERRA_CITIES.md, build step 4): an old story, a new thief. The Lamp's
// house, where the households' oil jars stand, and the Keepers' porch in front of it are in world/sites.ts
// (ostraLampHouse), on the top step north of the temple.
//
// osLamp (Dena Asteri, keeper of the Lamp this year; her tree is in data/content/ostra.ts and opens here):
//   'jars'     Twice this month the flame has guttered, both times on oil from the jars in the Lamp's house. Kassen
//              Pholo, who has sat the night watch for thirty-one years, lets you in: the jars are a third water. Oil
//              sits on water. Somebody has been taking it off the top. He sends you to the archive.
//   'archive'  Sabe: the Lamp's book, the page for the year it went out, two hundred and six years ago. The keeper was
//              Thenos Asteri. It went out on the Pholo house's oil, their jar was found full of water, and the Pholos
//              were struck from the Lot for a hundred years. In the margin, in the steward's hand: forty jars of the
//              Lamp's oil sold to an Ambry ship that same winter. Sabe copies it out for you.
//   'kassen'   Kassen meant the Lamp to gutter at the spring rites, on Dena's night, and then read the margin aloud.
//              Tell Dena everything ('truth'), tell her only that Kassen watered the oil ('law'), or let Kassen read
//              it at the rites himself, with the oil left alone ('rites').
//   'tell'     Dena (truth, law) or Kassen (rites): how it ends.
const Q = 'osLamp';
const TOP = STEPS[STEPS.length - 1].h;
const KASSEN: [number, number] = [LAMP_HOUSE.x0 + 5.5, LAMP_HOUSE.z0 + LAMP_HOUSE.d + 1.5]; // on the Keepers' porch

const LOOK = {
  kassen: { skin: '#b8845a', hair: '#d8d4cc', hairStyle: 2, facial: 2, eyes: '#3a3a30', tunic: '#8a8070', trim: '#4a4038', trousers: '#5a5248', boots: '#3a2e22', build: 1.1, age: 0.8 },
};
const stand = (p: [number, number], face: [number, number], y: number) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, y }];
const npcs: NpcDef[] = [
  { land: 'serra', id: 'os_kassen', name: 'Kassen Pholo', title: 'Night watch of the Lamp', look: LOOK.kassen, schedule: stand(KASSEN, [KASSEN[0], KASSEN[1] + 6], TOP),
    barks: ['Three in the morning is the Lamp’s hour.', 'Wipe your feet. It’s the temple.', 'Thirty-one years on this porch.'] },
];

const items: ItemDef[] = [
  { id: 'os_margin', name: 'A copy of a margin', kind: 'quest', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'letter', a: '#e8dcc0', b: '#6a5a40' },
    desc: 'A page in Sabe Orrin’s small hand. At the top: “Lamp’s book, the year of the long rain, the keeper Thenos Asteri.” Below that, copied word for word, a line from the oil accounts: “Forty jars to the Good Return of Ambry, at nine marks the jar. Paid.”' },
];

const flag = (g: GameApi) => g.flag(Q) as string | undefined;

// ---- Dena Asteri's part (data/content/ostra.ts has her tree; this opens it for the Lamp)
export const DENA_LAMP_NODES: Record<string, DNode> = {
  lm1: { speaker: 'narrator', text: 'Dena Asteri is on her knees by the bronze bowl with a trimming knife in her hand. The flame is low and blue. She doesn’t look up until it stands up yellow again.', next: 'lm2', effect: (g) => g.setFlag('osLamp:met', 1) },
  lm2: { text: 'Dena Asteri. I keep the Lamp this year. Last night it went down to a bead. I sat with it until dawn, and I don’t mind telling you I prayed. That’s twice this month. Both times on oil from the jars in the Lamp’s house.', next: 'lm3' },
  lm3: { text: 'The jars are full. They’re always full. Every house brings its jar on its day, sealed with its own mark, and every one of them has been full.', next: 'lm4' },
  lm4: { text: 'If the Lamp goes out in my year, it goes out on the Asteri name for as long as Ostra has a Lamp. Will you look at the jars? The Lamp’s house is behind the temple, on the north side. Kassen Pholo sits the night watch there. He’ll let you in.', options: [
    { text: 'I’ll look at the jars.', effect: (g) => g.setStage(Q, 'jars') },
    { text: 'Not now.' },
  ] },
  lmWait: { text: (g: GameApi) => (at(g, Q) === 'jars'
    ? 'The Lamp’s house, north of the temple. Kassen will be on the porch. He’s always on the porch.'
    : 'Whatever it is, I want to know it before the spring rites. I have to stand up in front of the Assembly and swear the Lamp burned all my year.') },
  // 'truth': she reads it
  lmT1: { speaker: 'narrator', text: 'Dena reads Sabe’s copy twice. Then she folds it in half and holds it against her chest, the way people hold a letter with a death in it.', next: 'lmT2' },
  lmT2: { text: 'Thenos Asteri. He’s on the wall of our house. There’s a lamp carved under his name. My grandmother used to lift me up to touch it.', next: 'lmT3' },
  lmT3: { text: 'Forty jars, in a famine winter, at nine marks the jar. And then the Pholo jar turns up full of water on the night it goes out. Two hundred years the Pholos couldn’t draw. Kassen has sat on that porch every night for thirty-one years, keeping a flame my family put out.', next: 'lmT4' },
  lmT4: { text: 'I’ll read it at the rites. Myself, every word, before the Assembly. Then I’ll ask Kassen to pour the first jar of next year. If he spits on the step instead, he’s earned that too.', options: [
    { text: 'Give her the copy.', effect: (g) => { g.take('os_margin', 1); g.setStage(Q, 'done'); g.addMarks(60); g.toast('Dena Asteri gives you sixty marks from the Lamp’s purse.'); } },
  ] },
  // 'law': only Kassen
  lmL1: { text: 'Kassen? Kassen Pholo? He was at my mother’s funeral. He trimmed the Lamp the night my son was born so I could be at home.', next: 'lmL2' },
  lmL2: { text: 'Watering the oil. On purpose. Did he say why? No. Don’t tell me. If I know why, I’ll have to weigh it, and I can’t weigh it. Not in my year.', next: 'lmL3' },
  lmL3: { text: 'I’ll take it to the Assembly. They’ll strike him from the Lot. They struck his family once, the year it went out. The old ones will say it runs in the blood. I wish they wouldn’t. Here. You’ve kept the Lamp lit. That’s what I asked you for.', options: [
    { text: 'Take it.', effect: (g) => { g.setStage(Q, 'done'); g.addMarks(60); } },
  ] },
  lmAfter: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'truth') return 'I read it. The water clock ran out while I was still reading, and the Assembly let me finish. Then Kassen poured the first jar. He didn’t say anything. He didn’t have to.';
    if (f === 'law') return 'Kassen’s tile is out of the Stone. Somebody else sits the night watch now. He falls asleep. I go up at three myself, most nights.';
    return 'The Asteri don’t keep the Lamp any more. I still come up and sit with it. Nobody has told me not to. I think they’re being kind.';
  } },
};
/** Dena's own greeting asks again, once you've heard it and said not now. */
export const denaLampAsk = (g: GameApi) => !at(g, Q) && !!g.flag('osLamp:met');
/** Where Dena's tree opens for the Lamp (undefined: her own start). */
export const denaLampStart = (g: GameApi): string | undefined => {
  const s = at(g, Q);
  if (!s) return g.flag('osLamp:met') ? undefined : 'lm1';
  if (s === 'jars' || s === 'archive' || s === 'kassen') return 'lmWait';
  if (s === 'tell') return flag(g) === 'truth' ? 'lmT1' : flag(g) === 'law' ? 'lmL1' : 'lmWait';
  if (s === 'done') return 'lmAfter';
  return undefined;
};

// ---- Sabe Orrin's part
export const SABE_LAMP_NODES: Record<string, DNode> = {
  slm1: { text: 'The Lamp’s book? Kassen Pholo sent you. Kassen asks for that book every spring. He reads one page and gives it back. Thirty years.', next: 'slm2' },
  slm2: { speaker: 'narrator', text: 'Sabe lifts a long book out of a box lined with felt and opens it at a page that falls open by itself. A year to a line, keeper after keeper, and then a line with a black border round it.', next: 'slm3' },
  slm3: { text: '“The year of the long rain. The keeper, Thenos Asteri. On the night of the Pholo house’s oil, the Lamp went out. The Pholo jar was found to be full of water. The Assembly struck the Pholo house from the Lot for one hundred years.” That’s the page.', next: 'slm4' },
  slm4: { text: 'And this is what Kassen reads. The margin. The oil accounts for that winter, in the Asteri steward’s hand. A famine winter. Ships from Ambry paying anything for oil.', next: 'slm5' },
  slm5: { text: '“Forty jars to the Good Return of Ambry, at nine marks the jar. Paid.” Two weeks before the Lamp went out. Forty jars is most of a winter’s keeping.', next: 'slm6' },
  slm6: { text: 'Two hundred and six years that line has been in the margin. Nobody reads margins. I read margins. Nobody asked me. I’ll copy it out for you. The book doesn’t leave this room.', options: [
    { text: 'Take the copy back to Kassen.', effect: (g) => { g.give('os_margin', 1); g.setStage(Q, 'kassen'); } },
  ] },
  slmWait: { text: 'Kassen will be on his porch. He’s always on his porch.' },
  slmAfter: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'truth') return 'Dena Asteri came up here and read the page herself. Then she asked me to write a line under it. I did. It’s the first line in that book in two hundred years that I was glad to write.';
    if (f === 'law') return 'Another Pholo struck from the Lot, for water in the Lamp’s oil. I wrote it in the book. Then I wrote the date in the margin, small, beside the other one. Someone will read margins one day.';
    return 'Kassen read the margin out at the rites, and the Asteri gave up the keeping that same night. I’ve had more people in here this month asking for that book than in the fifty years before.';
  } },
};
/** Where Sabe's tree opens for the Lamp (undefined: his own start). */
export const sabeLampStart = (g: GameApi): string | undefined => {
  const s = at(g, Q);
  return s === 'archive' ? 'slm1' : s === 'kassen' ? 'slmWait' : undefined;
};
/** Sabe's after-line for the Lamp, once it's done and his other quests are quiet. */
export const sabeLampDone = (g: GameApi) => at(g, Q) === 'done';


// ---- Kassen Pholo, on the Keepers' porch
const kassenNodes: Record<string, DNode> = {
  ks1: { speaker: 'narrator', text: 'A broad old man in a quarryman’s grey sits on the bench of the Keepers’ porch with a blanket over his knees. He gets up when you say Dena’s name, unlocks the door of the Lamp’s house and stands aside.', next: 'ks2' },
  ks2: { speaker: 'narrator', text: 'Inside, the households’ jars stand in rows on the floor, each sealed with its house’s mark in wax. You break one seal and tip the jar over a bowl. Oil runs out gold, then thin, then clear. The bottom third of the jar is water.', next: 'ks3' },
  ks3: { speaker: 'narrator', text: 'You try another, and another. Every jar brought in this month is the same. Kassen watches you from the doorway with his hands in his sleeves.', next: 'ks4' },
  ks4: { text: 'Oil sits on water. Every child in Ostra knows that. Take the oil off the top, put water in under it, and the jar’s full. Kassen Pholo. I sit the night watch.', options: [
    { text: 'You’re here every night.', next: 'ks5' },
    { text: 'Somebody with a key did this.', next: 'ks5' },
  ] },
  ks5: { text: 'I am. Thirty-one years. Nobody else wants it. Three in the morning is the Lamp’s hour. That’s when it needs trimming, and that’s when it goes out, if it goes out.', options: [
    { text: 'Did you do it?', next: 'ks6' },
  ] },
  ks6: { text: 'Go up to the archive and ask Sabe Orrin for the Lamp’s book. Ask for the page nobody likes to read. Then come back and ask me again, and I’ll tell you.', options: [
    { text: 'I’ll go to the archive.', effect: (g) => g.setStage(Q, 'archive') },
  ] },
  ksWait: { text: 'The page nobody likes to read. Sabe knows which.' },
  // 'kassen': the copy, and why
  kq1: { speaker: 'narrator', text: 'Kassen reads Sabe’s copy without taking it from you. He knows it by heart. His lips move along with it.', next: 'kq2' },
  kq2: { text: 'Yes. I did it. Every night this month, a cup off the top of every jar, and water in under it. I poured the oil on the rocks below the north wall. I wasn’t going to sell it. I’m not a Thenos Asteri.', next: 'kq3' },
  kq3: { text: 'A hundred years my family couldn’t draw. Then it was over, and nobody said sorry, because why would they? The Pholos watered the Lamp. Everyone knows that. My grandmother died without her tile in the Stone. She was the cleverest woman on the Shelves.', next: 'kq4' },
  kq4: { text: 'The spring rites are in nine days. Dena stands on the temple steps and swears the Lamp burned all her year. I meant it to gutter while she said it, in front of the whole Assembly. And then I’d stand up and read the margin. Let them see what a keeper’s word is worth.', next: 'kq5' },
  kq5: { text: 'I wasn’t going to let it go out. I’ve kept it lit thirty-one years. I’d have trimmed it back with my own hands. But I’d have let them think, for a minute, that it was going. So. What will you do?', options: [
    { text: 'Let me take this to Dena. All of it. She should read it before anyone else does.', next: 'kqTruth',
      moral: { id: 'osLamp:truth', a: 2, tr: { honesty: 3, compassion: 2 }, npc: { os_kassen: 5, os_dena: 10, os_sabe: 10 } } },
    { text: 'You put the Lamp at risk. I’m telling Dena it was you, and that’s all I’m telling her.', next: 'kqLaw',
      moral: { id: 'osLamp:law', a: 0, tr: { loyalty: 2, cruelty: 1 }, npc: { os_kassen: -40, os_dena: 5, os_sabe: -10 } } },
    { text: 'Stop watering the oil. Then stand up at the rites and read it yourself. You don’t need the flame to do it for you.', next: 'kqRites',
      moral: { id: 'osLamp:rites', a: 1, tr: { courage: 2, honesty: 2 }, npc: { os_kassen: 20, os_dena: -20 } } },
  ] },
  kqTruth: { text: 'To Dena. Before anyone. All right. You know what it’ll cost her. If she’s an Asteri the way Thenos was, I’ll know by the rites. Go on. I’ll fill the jars with clean oil tonight. My own.', options: [
    { text: 'Go to Dena.', effect: (g) => { g.setFlag(Q, 'truth'); g.setStage(Q, 'tell'); } },
  ] },
  kqLaw: { speaker: 'narrator', text: 'Kassen nods, slowly, as if you had told him the weather. He folds his blanket, lays it on the bench and holds out the key of the Lamp’s house. You keep Sabe’s copy. Nobody asks you for it.', options: [
    { text: 'Go to Dena.', effect: (g) => { g.setFlag(Q, 'law'); g.setStage(Q, 'tell'); } },
  ] },
  kqRites: { text: 'Read it myself. With my own mouth, in front of the Asteri. My grandmother would have. I’ll pour clean oil tonight. Come to the rites. Stand at the back, where I can see you.', options: [
    { text: 'I’ll be there.', effect: (g) => { g.setFlag(Q, 'rites'); g.setStage(Q, 'tell'); } },
  ] },
  // 'tell', 'rites': the spring rites
  kr1: { speaker: 'narrator', text: 'The spring rites. The Assembly stands on the temple steps and down the Lamp Stair as far as the Agora. Dena Asteri swears the Lamp burned all her year, and it did. The flame stands tall and yellow in its bowl.', next: 'kr2' },
  kr2: { speaker: 'narrator', text: 'Then Kassen Pholo stands up on the bottom step, unfolds a page and reads it in a quarryman’s voice that carries to the harbour. When he gets to the forty jars, someone on the stair laughs, and then nobody does.', next: 'kr3' },
  kr3: { speaker: 'narrator', text: 'Dena listens to the end. Then she lays the keeper’s trimming knife on the step of the Lamp and walks out through the Assembly. People step aside for her. Nobody says anything.', next: 'kr4' },
  kr4: { text: 'It’s done. The Pholos are in the Lamp’s book again, in a better line. The Asteri gave up the keeping. I didn’t want that. I thought I did. Here. Sixty marks. My grandmother put them by to buy her tile back, if the Assembly ever let her. It never did.', options: [
    { text: 'Take it.', effect: (g) => { g.take('os_margin', 1); g.setStage(Q, 'done'); g.addMarks(60); } },
  ] },
  ksTell: { text: (g: GameApi) => (flag(g) === 'law'
    ? 'Go on. She’s in the cella. She’s always in the cella.'
    : 'Dena’s in the cella with the Lamp. Clean oil in every jar tonight. You have my word, for what a Pholo’s word is worth.') },
  ksHi: { text: 'Kassen Pholo. I sit the night watch. Three in the morning is the Lamp’s hour. Wipe your feet.' },
  ksAfter: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'truth') return 'Dena brought the first jar up herself this year and asked me to pour it. I poured it. Then I went home and sat in my kitchen for an hour. Thirty-one years. Sit down, if you like. It’s a good porch.';
    if (f === 'rites') return 'I still sit the watch. Nobody else wants it. Dena comes up at three some nights and sits on the other end of the bench. We don’t talk. It’s all right.';
    return 'You again.';
  } },
};
const kassen: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'jars') return 'ks1';
    if (s === 'archive') return 'ksWait';
    if (s === 'kassen') return 'kq1';
    if (s === 'tell') return flag(g) === 'rites' ? 'kr1' : 'ksTell';
    if (s === 'done') return 'ksAfter';
    return 'ksHi';
  },
  nodes: kassenNodes,
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'The Night the Lamp Went Out', region: 'shelves', depth: 'quest',
    notes: (g, s) => {
      if (s === 'jars') return 'Twice this month the Lamp in Ostra’s temple has guttered, both times on oil from the jars in the Lamp’s house. Dena Asteri, keeper this year, wants me to look at the jars. Kassen Pholo sits the night watch on the porch of the Lamp’s house, north of the temple.';
      if (s === 'archive') return 'The jars in the Lamp’s house are a third water: someone has been taking the oil off the top. Kassen Pholo, the night watch, won’t say whether it was him until I’ve asked Sabe Orrin at the archive for the Lamp’s book, and the page nobody likes to read.';
      if (s === 'kassen') return 'The year the Lamp went out, it went out on the Pholo house’s oil, and the Pholos were struck from the Lot for a hundred years. But the keeper that year, Thenos Asteri, had sold forty jars of the Lamp’s oil to an Ambry ship two weeks before. Sabe copied the margin for me. I should take it back to Kassen.';
      if (s === 'tell') {
        const f = flag(g);
        if (f === 'truth') return 'Kassen watered the oil, to make the Lamp gutter at the spring rites and then shame the Asteri with the margin. I’m taking the whole story to Dena Asteri in the cella.';
        if (f === 'law') return 'Kassen watered the oil. I’m telling Dena Asteri it was him, and leaving the margin out of it.';
        return 'Kassen has stopped watering the oil. He’ll read the margin aloud at the spring rites himself. I said I’d be there.';
      }
      const f = flag(g);
      return f === 'truth' ? 'Dena Asteri read the margin to the Assembly herself, and asked Kassen Pholo to pour the first jar of the year.'
        : f === 'law' ? 'Kassen Pholo was struck from the Lot for watering the Lamp’s oil. The margin stayed in the archive.'
          : 'Kassen Pholo read the margin aloud at the spring rites, and the Asteri gave up the keeping of the Lamp.';
    },
    objectives: (g, s) => (s === 'jars' ? [{ text: 'Find Kassen Pholo at the Lamp’s house, north of the temple', marker: 'os_kassen' }]
      : s === 'archive' ? [{ text: 'Ask Sabe Orrin at the archive for the Lamp’s book', marker: 'os_sabe' }]
        : s === 'kassen' ? [{ text: 'Take Sabe’s copy back to Kassen', marker: 'os_kassen' }]
          : s === 'tell' ? (flag(g) === 'rites' ? [{ text: 'Go to the spring rites with Kassen', marker: 'os_kassen' }] : [{ text: 'Tell Dena Asteri in the cella', marker: 'os_dena' }]) : []),
    marks: (g, s): Marks => (!s ? { os_dena: '!' } : s === 'jars' ? { os_kassen: '?' } : s === 'archive' ? { os_sabe: '?' } : s === 'kassen' ? { os_kassen: '?' }
      : s === 'tell' ? (flag(g) === 'rites' ? { os_kassen: '?' } : { os_dena: '?' }) : {}),
    walk: { cast: ['os_dena', 'os_kassen', 'os_sabe'] },
  },
};

export const OSTRA_LAMP_CONTENT: RegionContent = {
  id: 'ostraLamp', npcs, items, quests,
  dialogue: { os_kassen: kassen },
};
