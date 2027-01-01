import type { Appearance } from '../../entities/humanoid';
import type { DialogueTree, GameApi } from '../../game/api';
import { SKELL as H } from '../morrowSteads';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';

// THE HELD COUNTRY: "Fourteen Present" (Skell School, world/morrowSteads.ts).
//
// Northgate pays for a school with fourteen children in it. Skell School had fourteen. It's got Una Beck, who's ten, and who answers
// the register in fourteen voices when the Inspector comes, and does fourteen lots of homework. Hild Arkle stays for her. She stays
// for Hild Arkle. Neither's said so.
//
//   fqFourteen (Hild, at the school door):
//   'slates'  Put out three of them. They're all in the one hand, leaning three ways.
//   'sit'     Be Col Garth. (A scene: the register.)
//   'stobbs'  The Inspector. He's counted one, for three years. He'd have her at the Archive tomorrow. He's written twice.
//   'rigg'    Tam Skaife, who took the letters in. He can't read. There are a dozen of them up there who can't. (fqTam)
//   'una'     She's got the letters in her third coat.
//   'hild'    They offered her the Archive too, two winters ago.
//   'choose'  fqEnd = 'go' (both of them, and the cat) | 'grown' (the dozen who can't read have the chairs) | 'keep' (say nothing).

const Q = 'fqFourteen';
type End = 'go' | 'grown' | 'keep';
const how = (g: GameApi) => String(g.flag('fqHow') ?? '') as End | '';
const fqEnd = (g: GameApi): End | '' => (at(g, Q) === 'done' ? how(g) : '');
const finish = (g: GameApi, e: End): void => { g.setFlag('fqHow', e); g.setStage(Q, 'done'); g.addMarks(560); g.addXp('enchanting', 9800); };

const hild: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'a1' : s === 'slates' ? 'aw' : s === 'sit' ? 'as' : s === 'hild' ? 'e1' : s === 'choose' ? 'e6' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    a1: { text: 'Can you be nine?', options: [{ text: 'I was, once.', next: 'a2' }, { text: 'For how long?', next: 'a2b' }] },
    a2: { text: 'Good. You’ll remember how it goes. You sit up straight, and you’d rather be outside.', next: 'a3' },
    a2b: { text: 'An hour. You sit up straight, and you’d rather be outside.', next: 'a3' },
    a3: { text: 'Northgate pays for a school if it’s got fourteen children in it. It doesn’t pay for one that’s got one.', options: [{ text: 'How many have you got?', next: 'a4' }] },
    a4: { speaker: 'narrator', text: 'There’s a girl by the window in a big coat. She waves. She goes round the corner, and she comes back in a different coat.', next: 'a5' },
    a5: { text: 'On a good day, fourteen. The Inspector’s coming at noon, and he likes to see them sitting down.', options: [{ text: 'What do you want me to do?', next: 'a6' }, { text: 'That’s a lie, Miss.', next: 'a5b' }] },
    a5b: { text: 'It is. There’s also nobody else learning to read between here and the wall. You can tell me off after.', next: 'a6' },
    a6: { text: 'Put the slates out. Col Garth goes at the front, because he can’t see. And keep Ann Skell away from Robin. They’re not speaking.', effect: (g) => g.setStage(Q, 'slates') },
    aw: { text: 'Three slates, on three desks. I’ve done the rest. Mind the turnips, they’re Lower School.' },
    as: { text: 'He’s here. That’s his cart. Get your knees under that desk, and if I say Col Garth, you’re here.' },
    w1: { text: 'That went very well, I thought. You were good. You’ve a feeling for it.' },

    e1: { text: 'Is he pleased? He’s been a long time at that cart.', options: [{ text: 'He counted one. He’s always counted one.', next: 'e2' }, { text: 'What’ll you do when Una’s grown?', next: 'e3' }] },
    e2: { speaker: 'narrator', text: 'She sits down on the step. “And I’ve been doing Ann Skell’s cough,” she says, after a while.', next: 'e3' },
    e3: { text: 'They offered me the Archive, you know. Two winters ago, under-keeper. There’s a window that looks south.', options: [{ text: 'Why didn’t you go?', next: 'e4' }] },
    e4: { text: 'Her people are out with the sheep till it’s dark. If I lock that door she’s got a hut, and a dog.', next: 'e5' },
    e5: { text: 'I’ve never told her. I’d not like her to think that I was stopping for her.', effect: (g) => g.setStage(Q, 'choose'), next: 'e6' },
    e6: { speaker: 'narrator', text: 'At the window, somebody in a very big coat ducks. You’ve got two letters in your pocket.', options: [
      { text: 'She’s had a place at the Archive since spring. She hid the letters, so that you wouldn’t be left with nobody.', next: 'g1', moral: { id: 'fqFourteen:go', a: 2, tr: { honesty: 3, compassion: 1 }, npc: { fq_hild: 10, fq_una: 10, fq_stobbs: 10 }, note: 'Told the schoolmistress at Skell and her one pupil what each was staying for.' } },
      { text: 'She’s got a place at the Archive. And there are a dozen grown people up here who can’t read their own harness.', cond: (g) => !!g.flag('fqTam'), next: 'r1', moral: { id: 'fqFourteen:grown', a: 2, tr: { compassion: 2, honesty: 2 }, npc: { fq_hild: 15, fq_una: 10, fq_tam: 20, fq_stobbs: 10 }, note: 'Filled Skell School’s thirteen empty chairs with the people who’d never had one.' } },
      { text: 'Nothing. You’re doing a good job, Miss Arkle.', next: 's1', moral: { id: 'fqFourteen:keep', tr: { loyalty: 2, deception: 2 }, npc: { fq_hild: 5, fq_una: 15, fq_stobbs: -10 }, note: 'Kept Una Beck’s letters in your pocket, and her secret.' } },
      { text: 'I’ll come back to you.' },
    ] },
    g1: { speaker: 'narrator', text: 'You hold the letters out. She reads both of them standing up. Then she reads them again, sitting down.', next: 'g2' },
    g2: { text: 'She’s put his commas in.', next: 'g3' },
    g3: { text: 'UNA!', next: 'g4' },
    g4: { speaker: 'narrator', text: 'You hear most of it from the yard. It’s two people saying “But I was stopping for you,” and neither of them’s waiting for her turn.', next: 'g5' },
    g5: { text: 'We’ll want the cart. Tell Tam that we’ll want the cart. It’s two of us, and a cat.', effect: (g) => finish(g, 'go') },
    r1: { text: 'Tam Skaife can’t read?', next: 'r2' },
    r2: { text: 'He said it was his eyes. I lent him my glasses! He had them a month. He said that they were a great help.', next: 'r3' },
    r3: { speaker: 'narrator', text: 'She puts her head in at the door. She looks at the chairs for some time, and you can see her lips move. She’s counting.', next: 'r4' },
    r4: { text: 'How many did you say?', options: [{ text: 'A dozen. And Tam’s had a letter from his boy in his pocket since harvest.', next: 'r5' }] },
    r5: { text: 'Then he can start on Monday. They can all start on Monday. And she’s going to that Archive if I’ve got to put a stamp on her.', effect: (g) => finish(g, 'grown') },
    s1: { text: 'Do you think so? It’s been a long winter.', next: 's2' },
    s2: { speaker: 'narrator', text: 'There’s a thumb up at the window, in a mitten. The letters don’t weigh anything. You notice them all the same.', next: 's3' },
    s3: { text: 'Same time next year, then. We’ll do you as Ann Skell. You’ve got the shoulders for it.', effect: (g) => finish(g, 'keep') },

    z1: { text: (g) => (fqEnd(g) === 'grown' ? 'Fourteen present, and not a turnip among them. I had to send Bet Garth out for talking, and she’s sixty.' : 'Una’s doing long division as Robin. He’s coming on.'), next: 'z2' },
    z2: { text: (g) => (fqEnd(g) === 'grown' ? 'She’s home on Fridays. She marks them. She’s a good deal harder than I am.' : 'Sometimes I look up, and I think there are fourteen of them. Then it’s only the one, and she’s moved.') },
  },
};
/** Hild at the Archive, if they both went. */
const hildNorth: DialogueTree = { start: () => 'n1', nodes: {
  n1: { text: 'I’m in the south window. I’ve got a cushion. I’ve been sent two notes about talking.', next: 'n2' },
  n2: { text: 'She doesn’t need me to walk her in, in the morning. I walk behind, and we both say I’m going that way.' },
} };

const lesson: DialogueTree = { start: () => 'k1', nodes: {
  k1: { speaker: 'narrator', text: 'You get your knees under it in the end. It’s Col Garth’s desk. In the next one there’s a coat, and a turnip in the hood.', next: 'k2' },
  k2: { speaker: 'narrator', text: 'Mr. Stobbs, of the Gatekeepers’ Purse, comes in with the cold behind him. He sits at the back, and he gets a pencil out.', next: 'k3' },
  k3: { as: 'fq_hild', text: 'Good morning, children. Ann Skell?', next: 'k4' },
  k4: { speaker: 'narrator', text: '“Here, Miss,” says Ann Skell. She’s behind the stove, and she’s got a dreadful cough.', next: 'k5' },
  k5: { as: 'fq_hild', text: 'Robin Skaife?', next: 'k6' },
  k6: { speaker: 'narrator', text: '“Here, Biss!” He’s by the door. He’s got a cold, and Ann Skell’s boots.', next: 'k7' },
  k7: { as: 'fq_hild', text: 'Col Garth?', options: [
    { text: '“Here, Miss.”', next: 'k8' }, { text: '“Here, Miss!” (As high as it’ll go.)', next: 'k8b' }, { text: 'Say nothing.', next: 'k8c' },
  ] },
  k8: { speaker: 'narrator', text: 'It comes out like a bull in a barn. The pencil stops. Then it goes on.', next: 'k9' },
  k8b: { speaker: 'narrator', text: 'It comes out like a gate. The pencil stops. Then it goes on.', next: 'k9' },
  k8c: { speaker: 'narrator', text: 'It’s very quiet. “Here, Miss,” says Col Garth, from the wrong side of the room, and somebody kicks your chair.', next: 'k9' },
  k9: { as: 'fq_stobbs', text: 'You, Garth. What are seven eights?', options: [{ text: 'Fifty-six.', next: 'k10' }, { text: 'Fifty-four.', next: 'k10b' }] },
  k10: { as: 'fq_stobbs', text: 'Good. It was fifty-four last year.', next: 'k11' },
  k10b: { as: 'fq_stobbs', text: 'It was fifty-four last year, too. You want to keep at that.', next: 'k11' },
  k11: { speaker: 'narrator', text: 'There are fourteen names, and there’s somebody here for all of them. By the end she’s breathing like a horse, and there’s a hat rolling round the floor.', next: 'k12' },
  k12: { as: 'fq_stobbs', text: 'Fourteen present. Thank you, Miss Arkle. It’s always a pleasure.', next: 'k13' },
  k13: { speaker: 'narrator', text: 'He shuts his book. He looks at you, with your knees round your ears. “Garth,” he says, “you can see me to my cart.”', effect: (g) => g.setStage(Q, 'stobbs') },
} };

const stobbs: DialogueTree = { start: (g) => (at(g, Q) === 'stobbs' ? 'b1' : 'bw'), nodes: {
  bw: { text: 'I’ll wait. I’ve got another school after this one. It’s got a roof, and no floor.' },
  b1: { text: 'You’re big for nine.', options: [{ text: 'It’s the turnips.', next: 'b2' }, { text: 'How many did you count?', next: 'b2' }] },
  b2: { text: 'One. I’ve counted one for three years. I’ve good eyes, that’s why I was given the job.', options: [{ text: 'You wrote down fourteen.', next: 'b3' }] },
  b3: { text: 'It’s ninety marks a year. They spend more than that on paint for the gate.', next: 'b4' },
  b4: { text: 'I don’t mind about the fourteen. I mind about the one. She does all of their homework, did you know? In fourteen hands. I take it home and mark it.', next: 'b5' },
  b5: { text: 'Col Garth’s bad at sums. She gets them wrong for him. She’s never got them wrong the same way twice.', next: 'b6' },
  b6: { text: 'The Archive would have her tomorrow. There’s a bed, and a proper fire. I’ve written twice, and nobody’s answered.', options: [{ text: 'Who did you write to?', next: 'b7' }] },
  b7: { text: 'To Miss Arkle. Tam Skaife took them in for me.', next: 'b8' },
  b8: { speaker: 'narrator', text: 'Tam Skaife finds something the matter with the harness.', effect: (g) => g.setStage(Q, 'rigg') },
} };

const tam: DialogueTree = {
  start: (g) => (at(g, Q) === 'rigg' ? 'c1' : fqEnd(g) ? 'z1' : 'cw'),
  nodes: {
    cw: { text: 'I only drive the cart.' },
    c1: { text: 'I took them in. The both of them. I gave them to the little lass at the door.', options: [{ text: 'Did you see what they were?', next: 'c2' }] },
    c2: { text: 'How would I see what they were?', next: 'c3' },
    c3: { speaker: 'narrator', text: 'There’s a brass plate on the harness with SKAIFE on it. It’s been screwed on with great care, upside down.', options: [
      { text: 'Your name’s upside down, Mr. Skaife.', next: 'c4' }, { text: 'Say nothing about it.', next: 'c5' },
    ] },
    c4: { text: 'Is it? I’d wondered why folk smiled.', next: 'c4b', effect: (g) => g.setFlag('fqTam', 1) },
    c4b: { text: 'There’s a dozen of us up here the same. You don’t like to say. And who’s there to say it to? You’d only be saying it to each other.', next: 'c5' },
    c5: { text: 'My Robin used to read to me. He’s in Callis, on the boats. He wrote at harvest. I’ve got it here, it’s a good long one.', options: [
      { text: 'Shall I read it to you?', next: 'c6' }, { text: 'Una would read it to you.', next: 'c6' },
    ] },
    c6: { text: 'It’s kept this long. You see to the lass.', effect: (g) => { g.setFlag('fqTam', 1); g.setStage(Q, 'una'); } },
    z1: { text: (g) => (fqEnd(g) === 'grown' ? 'T, A, M. That’s me! It’s been me all my life, and I’d never seen it.' : fqEnd(g) === 'go' ? 'She left me the letters off the wall. I’ve done as far as G. I’ve not got anybody to ask about G.' : 'There’s been another one for the lass. I gave it to her. I don’t ask.'), next: 'z2' },
    z2: { text: (g) => (fqEnd(g) === 'grown' ? 'I read Robin’s letter. It took me nine days. It says he’s well, and is it cold? I’d have waited longer than that, for that.' : fqEnd(g) === 'go' ? 'I got the two of them down there with the cat on my knee. I read them a sign on the way. It said GATE. They clapped.' : 'I’ve still got Robin’s. I get it out of an evening. It’s got a nice look to it.') },
  },
};

const una: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'una' ? 'd1' : s === 'hild' || s === 'choose' ? 'dw' : fqEnd(g) ? 'z1' : 'd0'; },
  nodes: {
    d0: { text: 'I can’t talk. I’m being Ann Skell.' },
    dw: { text: 'You won’t tell her, will you? Col Garth would be ever so upset.' },
    d1: { text: 'Was I all right? I did Robin’s cold. Robin’s always got a cold.', options: [{ text: 'You were very good. All of you.', next: 'd2' }, { text: 'Where are the letters, Una?', next: 'd3' }] },
    d2: { text: 'It’s easier than just being me. There’s always somebody to sit with.', options: [{ text: 'Where are the letters?', next: 'd3' }] },
    d3: { speaker: 'narrator', text: 'She takes her coat off. There’s another one under that. They’re in the third, and they’ve been opened and folded up a good many times.', next: 'd4' },
    d4: { text: 'If I go, there’s none. You can’t have a school with none! She’d have to lock the door, and then what would she do?', options: [{ text: 'Do you want to go?', next: 'd5' }] },
    d5: { text: 'They’ve got three hundred years of books. He says you can touch them.', next: 'd6' },
    d6: { text: 'She’d never manage, though. She can’t do the stove. You have them. If I’ve got them I read them.', effect: (g) => g.setStage(Q, 'hild') },
    z1: { text: 'I was Col Garth this morning and I got seven eights right. Miss gave him a star. I don’t know which of us has got it.' },
  },
};
const unaNorth: DialogueTree = { start: () => 'n1', nodes: {
  n1: { text: (g) => (fqEnd(g) === 'go' ? 'There’s a girl in my room called Ann! She hasn’t got a cough. I said, “Haven’t you?” I don’t think I should have.' : 'I’ve got to go home on Friday and mark them. Mr. Skaife does his S’s like a duck. I’ve told him to keep doing it.'), next: 'n2' },
  n2: { text: 'They read a register here, too. I only say it the once. It feels like leaving people out.' },
} };

const bet: DialogueTree = { start: () => 'n1', nodes: {
  n1: { text: 'I’ve been sent out. I only asked what a comma’s for! And then I told Tam, and then I told Tam’s sister.', next: 'n2' },
  n2: { text: 'It’s so you can have a breath. Did you know that? I’ve been running out of breath for sixty years.' },
} };

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Fourteen Present', region: 'held', depth: 'quest',
    notes: (g, s) => (({
      slates: 'Skell School’s only paid for if it’s got fourteen children in it. It’s got one. The Inspector’s coming at noon, and I’m to put three slates out.',
      sit: 'All the slates are in one hand, leaning different ways. I’m going to be Col Garth, who’s nine, and who can’t see.',
      stobbs: 'Fourteen present. The Inspector’s asked me to see him to his cart.',
      rigg: 'Mr. Stobbs has only ever counted one. He’d have Una at the Archive in Northgate tomorrow. He’s written to Miss Arkle twice, and the carter took the letters in.',
      una: 'Tam Skaife gave the letters to Una. He couldn’t have known what they said. There are a dozen people up here who can’t read, and they don’t like to say.',
      hild: 'Una wants to go to the Archive more than anything. She hid the letters, because Miss Arkle would be left with nobody. I’ve got them now. I ought to see how Miss Arkle feels.',
      choose: 'Miss Arkle was offered the Archive too. She stayed for Una. Una’s staying for her. Somebody’s got to say something, or not.',
      done: how(g) === 'go' ? 'Skell School’s shut. They went down to Northgate on the cart, the two of them and the cat.' : how(g) === 'grown' ? 'Una’s at the Archive. There are fourteen people at Skell School, and most of them are over fifty.' : 'Fourteen present, at Skell School. I’ve never said how many.',
    } as Record<string, string>)[s ?? ''] ?? ''),
    objectives: (g, s) => (s === 'slates' ? [1, 2, 3].map((n) => ({ text: ['Put out Col Garth’s slate', 'Put out Ann Skell’s slate', 'Put out Robin Skaife’s slate'][n - 1], marker: 'fqSlate' + n, done: !!g.flag('fqSlate' + n) }))
      : s === 'sit' ? [{ text: 'Sit down and be Col Garth', marker: 'fqSit' }]
      : s === 'stobbs' ? [{ text: 'See the Inspector to his cart', marker: 'fq_stobbs' }]
      : s === 'rigg' ? [{ text: 'Ask Tam Skaife about the letters', marker: 'fq_tam' }]
      : s === 'una' ? [{ text: 'Ask Una about the letters', marker: 'fq_una' }]
      : s === 'hild' || s === 'choose' ? [{ text: 'Talk to Hild Arkle', marker: 'fq_hild' }] : []),
    marks: (_g, s): Marks => (!s ? { fq_hild: '!' } : s === 'stobbs' ? { fq_stobbs: '?' } : s === 'rigg' ? { fq_tam: '?' } : s === 'una' ? { fq_una: '?' } : s === 'hild' || s === 'choose' ? { fq_hild: '?' } : {}),
    walk: { cast: ['fq_hild', 'fq_s_class', 'fq_stobbs', 'fq_tam', 'fq_una'] },
  },
};

const slate = (n: number, text: string): WorldThing => ({
  land: 'morrow', id: 'fqSlate' + n, x: H.slates[n - 1].x, z: H.slates[n - 1].z, label: ['Put out Col Garth’s slate', 'Put out Ann Skell’s slate', 'Put out Robin Skaife’s slate'][n - 1], radius: 1.6, look: 'none',
  when: (g) => at(g, Q) === 'slates' && !g.flag('fqSlate' + n),
  use: (g) => { g.toast(text); g.setFlag('fqSlate' + n, 1); if ([1, 2, 3].every((k) => g.flag('fqSlate' + k))) g.setStage(Q, 'sit'); },
});
const INSPECTOR: Appearance = { skin: '#e0b498', hair: '#8a8478', hairStyle: 0, facial: 2, eyes: '#4a5a6a', tunic: '#3a3e4e', trim: '#b89a5a', shirt: '#e8e0cc', trousers: '#2e3038', boots: '#1e1812', hat: 'cap', hatColor: '#2e3240', cape: '#4a4438', build: 1.02, height: 1.04, age: 0.62 } as Appearance;
const things: WorldThing[] = [
  slate(1, 'COL GARTH. Seven eights are 54. That’s crossed out, and it says 56, and then “sorry Miss”. On the back: gone south, two winters.'),
  slate(2, 'ANN SKELL. It’s a cat with five legs. It’s the same hand as Col Garth’s, leaning the other way.'),
  slate(3, 'ROBIN SKAIFE. It’s the same hand again, standing up straight. At the bottom it says: what is there past Northgate?'),
  { land: 'morrow', id: 'fqSit', x: H.sit.x, z: H.sit.z, label: 'Be Col Garth', radius: 1.9, look: 'none', when: (g) => at(g, Q) === 'sit', use: (g) => g.playScene('fq_s_class', { name: 'The Inspector', title: 'Skell School', look: INSPECTOR }) },
];

const HILD: Appearance = { frame: 'f', skin: '#dcae92', hair: '#9a948a', hairStyle: 2, eyes: '#4a6a7a', tunic: '#4a5a6e', trim: '#c8b890', shirt: '#ece4d0', trousers: '#3e3c44', boots: '#2a2018', cape: '#6a5a4a', build: 0.96, height: 1.03, age: 0.64 } as Appearance;
const UNA: Appearance = { frame: 'f', skin: '#e4b898', hair: '#a86a34', hairStyle: 4, eyes: '#4a7a5a', tunic: '#7a5a3a', trim: '#b8905a', shirt: '#d8ccb0', trousers: '#4a4438', boots: '#2a2018', freckles: true, build: 1.16, height: 0.72, age: 0 } as Appearance;
const TAM: Appearance = { skin: '#c8906c', hair: '#b8b0a0', hairStyle: 0, facial: 3, eyes: '#5a6a7a', tunic: '#5a4a38', trim: '#8a7a58', shirt: '#c8bca0', trousers: '#4a4236', boots: '#1e1812', hat: 'cap', hatColor: '#4a3e30', cape: '#3e4a44', build: 1.16, height: 0.98, age: 0.74 } as Appearance;
const BET: Appearance = { frame: 'f', skin: '#d8a080', hair: '#a8a298', hairStyle: 4, eyes: '#5a6a7a', tunic: '#6a4a52', trim: '#a89a70', shirt: '#d8ccb0', trousers: '#44403a', boots: '#241c16', hat: 'kerchief', hatColor: '#7a3a3a', cape: '#4e4638', build: 1.14, height: 0.94, age: 0.66 } as Appearance;
type At = { x: number; z: number };
const who = (id: string, name: string, title: string, look: Appearance, p: At, face: At, barks: string[], when?: (g: GameApi) => boolean, y?: number): NpcDef =>
  ({ land: 'morrow', id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], y, face: [face.x, face.z], anim: 'idle' }], barks, when }) as NpcDef;
const npcs: NpcDef[] = [
  who('fq_hild', 'Hild Arkle', 'Schoolmistress at Skell', HILD, H.hild, { x: H.hild.x - 1, z: H.hild.z + 6 }, ['Fourteen, on a good day.', 'Wipe your feet. All of you.'], (g) => fqEnd(g) !== 'go'),
  who('fq_una', 'Una Beck', 'Lower School, and Upper School', UNA, H.una, H.hild, ['Here, Miss!', 'I’m being Ann Skell.'], (g) => !fqEnd(g) || fqEnd(g) === 'keep'),
  who('fq_tam', 'Tam Skaife', 'Carter', TAM, H.rigg, H.cart, ['I only drive the cart.', 'It’s my eyes.']),
  who('fq_stobbs', 'Edwin Stobbs', 'Inspector of Schools', INSPECTOR, H.stobbs, { x: H.x, z: H.z - 6 }, ['Fourteen present.', 'I’ve good eyes.'], (g) => ['stobbs', 'rigg', 'una', 'hild', 'choose'].includes(at(g, Q) ?? '')),
  who('fq_hild_n', 'Hild Arkle', 'Under-keeper at the Archive', HILD, H.north.hild, H.north.una, ['I’m only going that way.', 'I’ve got a cushion.'], (g) => fqEnd(g) === 'go', H.north.y),
  who('fq_bet', 'Bet Garth', 'Sent out for talking', BET, H.outside, { x: H.outside.x + 2, z: H.outside.z + 6 }, ['I only asked.', 'Sixty, and stood outside!'], (g) => fqEnd(g) === 'grown'),
  who('fq_una_n', 'Una Beck', 'The Archive’s new girl', UNA, H.north.una, H.north.hild, ['You can touch them!', 'Here. Only the once.'], (g) => fqEnd(g) === 'go' || fqEnd(g) === 'grown', H.north.y),
];

export const FOURTEEN_PRESENT: RegionContent = {
  id: 'fourteenPresent', npcs, quests, things, dialogue: { fq_hild: hild, fq_hild_n: hildNorth, fq_una: una, fq_una_n: unaNorth, fq_bet: bet, fq_tam: tam, fq_stobbs: stobbs, fq_s_class: lesson },
};
