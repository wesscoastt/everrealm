import type { Appearance } from '../../entities/humanoid';
import type { DialogueTree, GameApi } from '../../game/api';
import { PEAT as H } from '../farSteads';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';

// THE WRATH: "Uncle" (Nineteen Foot, world/farSteads.ts).
//
// Nineteen feet down in the peat the cutters have found a man. He's been there a very long time, and he looks like the foreman. They
// keep him in the lean-to under a good coat. They call him Uncle, and when they can't sleep they go and tell him things.
//
//   ptUncle (Garrod Rudge, foreman):
//   'see'     Come and meet him.
//   'allard'  Dr. Allard from the Collegium will give two hundred marks. She wants to know where the cord is that ought to be round his neck.
//   'night'   Somebody's got to sit with him tonight, so that she doesn't. (A scene: three people come in, one after another.)
//             Toby's told his mother he's the foreman. Nan took the cord off, because it looked uncomfortable. Rudge knows the bank won't hold.
//   'morning' Allard, and what it was for. He'd had a very good supper. You don't give a bog somebody you can spare.
//   'choose'  Rudge. ptEnd = 'back' (you can't cut within forty yards of a grave) | 'gone' (to the Collegium, and the cord told) | 'stay'.

const Q = 'ptUncle';
type End = 'back' | 'gone' | 'stay';
const how = (g: GameApi) => String(g.flag('ptHow') ?? '') as End | '';
const ptEnd = (g: GameApi): End | '' => (at(g, Q) === 'done' ? how(g) : '');
const finish = (g: GameApi, e: End): void => { g.setFlag('ptHow', e); g.setStage(Q, 'done'); g.addMarks(210); g.addXp('mining', 3600); };

const rudge: DialogueTree = {
  start: (g) => { const s = at(g, Q); return !s ? 'a1' : s === 'see' ? 'aw' : s === 'choose' ? 'c1' : s === 'done' ? 'z1' : 'w1'; },
  nodes: {
    a1: { text: 'Are you from the Collegium?', options: [{ text: 'No.', next: 'a2' }, { text: 'What if I were?', next: 'a1b' }] },
    a1b: { text: 'Then I’ve not seen him, and he’s not here, and he’s my uncle.', options: [{ text: 'I’m not from the Collegium.', next: 'a2' }] },
    a2: { text: 'Good. Do you mind dead people?', options: [{ text: 'It depends on the person.', next: 'a3' }, { text: 'I’d rather not, today.' }] },
    a3: { text: 'This one’s no trouble. He came up three weeks since, from nineteen foot down. Nan went and got my good coat.', next: 'a4' },
    a4: { text: 'Go and say hello. He’s in the lean-to. You needn’t shake his hand, but some do.', effect: (g) => g.setStage(Q, 'see') },
    aw: { text: 'In the lean-to. He’s on his side. Don’t mind the cake, that’s his.' },
    w1: { text: (g) => (at(g, Q) === 'night' ? 'You’ll sit up with him? That’s good of you. Take a turve to sit on. And if anybody comes in, you needn’t cough.' : 'She’s up by the lean-to with her little brush. I’ve told her, he’s been brushed.') },

    c1: { text: 'She says she’ll give us two hundred marks. She says he’s a wonder of the world.', next: 'c2' },
    c2: { text: 'I told her he looks like my dad. She wrote it down.', options: [
      { text: 'He was killed, Garrod. They gave him to the bog because he was the one they’d miss.', next: 'c3' },
    ] },
    c3: { speaker: 'narrator', text: 'Rudge takes his hat off. He looks along the bank to the far corner, where the props are. He’s thinking about somebody, and it may not be Uncle.', next: 'c4' },
    c4: { text: 'He’d have known, then. That day. He’d have had his supper, and looked round at them all.', next: 'c5' },
    c5: { text: 'What would you do with him?', options: [
      { text: 'Put him back. Up on top of that bad corner, with a stone. It’s forty yards from a grave, isn’t it? No cutting?', next: 'b1', moral: { id: 'ptUncle:back', a: 2, tr: { compassion: 2, loyalty: 1 }, npc: { pt_rudge: 15, pt_nan: 10, pt_toby: 5, pt_allard: -10 }, note: 'Had the cutters at Nineteen Foot bury Uncle on top of the one bank that wasn’t safe.' } },
      { text: 'Let him go to the Collegium. And tell her about the cord. Spend her money on that bank.', next: 'g1', moral: { id: 'ptUncle:gone', a: 1, tr: { honesty: 3 }, npc: { pt_allard: 15, pt_nan: -5, pt_rudge: 5 }, note: 'Sent Uncle to the Collegium, and told the cutters’ secrets along with him.' } },
      { text: 'Leave him where he is. He’s no trouble.', next: 's1', moral: { id: 'ptUncle:stay', tr: { loyalty: 2, deception: 1 }, npc: { pt_rudge: 5, pt_nan: 15, pt_toby: 10, pt_allard: -5 }, note: 'Left Uncle where he was, and never said what you’d heard there.' } },
      { text: 'I’ll think about it.' },
    ] },
    b1: { text: 'It’s forty. It’s the law. You can’t put a slane in within forty yards, whoever it is.', next: 'b2' },
    b2: { speaker: 'narrator', text: 'You wait. He paces it out with his eyes: the corner, the props, the crack along the top. He gets to forty, and he stops.', next: 'b3' },
    b3: { text: 'You were in there last night.', options: [{ text: 'I was asleep.', next: 'b4' }, { text: 'I didn’t cough.', next: 'b4' }] },
    b4: { text: 'We’d have to start again on the south side. It’s better peat on the south side. I never liked to say so, when we’d got this far.', next: 'b5' },
    b5: { text: 'I’ll want my coat. No. He can keep the coat.', effect: (g) => finish(g, 'back') },
    g1: { text: 'What cord?', options: [{ text: 'Ask Nan. She’ll be glad if you do.', next: 'g2' }] },
    g2: { speaker: 'narrator', text: 'Nan’s by the fire. She’s been listening, with a spoon in her hand. She nods about four times.', next: 'g3' },
    g3: { text: 'And what’s the matter with that bank?', options: [{ text: 'You know what’s the matter with it.', next: 'g4' }] },
    g4: { text: 'You were in there last night.', next: 'g5' },
    g5: { text: 'Well. Two hundred would do it, in oak. I’ve priced it. I’ve priced it every night for a month.', effect: (g) => finish(g, 'gone') },
    s1: { text: 'No, he isn’t, is he? He’s good company.', next: 's2' },
    s2: { text: 'You were with him last night. Did he say anything?', options: [
      { text: 'Not a word.', next: 's3' }, { text: 'He said that bank’s not safe.', next: 's4' },
    ] },
    s3: { text: 'No. That’s what I like about him.', effect: (g) => finish(g, 'stay') },
    s4: { speaker: 'narrator', text: 'It’s some time before he answers.', next: 's5' },
    s5: { text: 'Did he? He’d know. He’s been in it longer than any of us.', effect: (g) => { g.setFlag('ptSaid', 1); finish(g, 'stay'); } },

    z1: { text: (g) => (ptEnd(g) === 'back' ? 'The crack’s opened up another foot. It’s got nobody under it but him, and he’s been through worse.' : ptEnd(g) === 'gone' ? 'That’s oak, that is. You could put a church on it. Ten of us went down there on Monday, and I didn’t count them once.'
      : 'It went on the Sunday. The whole corner. I’d given them the day off, and we don’t have Sundays off.'), next: 'z2' },
    z2: { text: (g) => (ptEnd(g) === 'back' ? 'I go up and have a word of an evening. I’ve not much to tell him. It’s quite a relief to the both of us.' : ptEnd(g) === 'gone' ? 'She’s written. They’ve got him in a glass case with a lamp on. Nan’s sent a blanket.'
      : g.flag('ptSaid') ? 'I said, Uncle’s told me to give you the day off. They all said that was good of him. You and me needn’t say any more about it.' : 'They asked me why, and I said that Uncle told me to. They all went and thanked him. So now I’ll never be able to say.') },
  },
};

/** The body in the lean-to, looked at; and the night spent with him. */
const meet: DialogueTree = { start: () => 'm1', nodes: {
  m1: { speaker: 'narrator', text: 'He’s lying on his side with his knees up. He’s brown all over, the brown of a good saddle, and he’s got a week’s beard. You could count it.', next: 'm2' },
  m2: { speaker: 'narrator', text: 'He isn’t asleep. You have to tell yourself that more than once. Somebody’s given him a pillow with a clean slip on, and a piece of cake.', options: [
    { text: 'Say good morning.', next: 'm3' }, { text: 'Look at his hands.', next: 'm4' }, { text: 'Look at his face.', next: 'm5' },
  ] },
  m3: { speaker: 'narrator', text: 'You say it. It would have been odd not to. It seems to go down well.', next: 'm6' },
  m4: { speaker: 'narrator', text: 'They’re big, and they’ve done a lot of work, but not lately. The nails are quite clean. Somebody had let him off it, for a while.', next: 'm6' },
  m5: { speaker: 'narrator', text: 'It’s Rudge’s nose. It goes the same way. They ought to be introduced.', next: 'm6' },
  m6: { speaker: 'narrator', text: 'There’s a line round his neck, as thin as a wire. It goes all the way round. There’s nothing in it.', next: 'm7' },
  m7: { speaker: 'narrator', text: 'Behind you, somebody says, “Would you mind not breathing on him?”', effect: (g) => g.setStage(Q, 'allard') },
} };
const vigil: DialogueTree = { start: () => 'v1', nodes: {
  v1: { speaker: 'narrator', text: 'You sit on a turve at the back, where the lamp doesn’t get to. He isn’t bad company. Outside, the doors go, one after another.', next: 'v2' },
  v2: { speaker: 'narrator', text: 'It’s late when the boy comes in. He’s got his boots in his hand. He doesn’t see you.', next: 't1' },
  t1: { as: 'pt_toby', text: 'It’s only me, Uncle. I can’t sleep.', options: [{ text: 'Cough.', next: 't1c' }, { text: 'Keep still.', next: 't2' }] },
  t1c: { speaker: 'narrator', text: 'You cough. “Bless you,” says Toby to Uncle, and he goes on.', next: 't2' },
  t2: { as: 'pt_toby', text: 'You know I wrote to my mum I was foreman? She’s only gone and told everybody. She’s coming. She’s coming on Friday! She’s bringing my gran.', next: 't3' },
  t3: { as: 'pt_toby', text: 'I don’t know what to do. You can have the rest of my cake.', next: 'n1' },
  n1: { speaker: 'narrator', text: 'He isn’t gone ten minutes when it’s Nan Lusk, in a shawl. She tucks the coat in, down his back. She’s plainly done it before.', next: 'n2' },
  n2: { as: 'pt_nan', text: 'They’ve got a lady here now, asking. She wants to know where the string’s gone. She says it’d be leather, with three knots.', next: 'n3' },
  n3: { as: 'pt_nan', text: 'I put it in the stove. It was the first thing I did. I told them it was a root. It was so tight, my love. It looked so uncomfortable.', next: 'n4' },
  n4: { as: 'pt_nan', text: 'I don’t know who you were to have that done to you. But I wasn’t going to leave it on.', next: 'r1' },
  r1: { speaker: 'narrator', text: 'And then it’s nearly light, and it’s Rudge. He doesn’t sit down. He stands with his hat in his hands, as a man would in front of his father.', next: 'r2' },
  r2: { as: 'pt_rudge', text: 'It’s moved again. That corner. I put a straw in the crack on Monday, and it’s dropped through.', next: 'r3' },
  r3: { as: 'pt_rudge', text: 'If I tell them, the Company will shut us. That’s ten out by Michaelmas. If I don’t, it’s whoever’s under it. And I have to say who goes where, every morning. I have to stand there and point.', next: 'r4' },
  r4: { as: 'pt_rudge', text: 'I put the lad down the far end again today. He thinks that I don’t like him.', next: 'r5' },
  r5: { speaker: 'narrator', text: 'He waits, as if he’d asked something. Uncle thinks it over. He’s still thinking when Rudge goes out.', effect: (g) => g.setStage(Q, 'morning') },
} };

const allard: DialogueTree = {
  start: (g) => { const s = at(g, Q); return s === 'allard' ? 'a1' : s === 'morning' ? 'b1' : s === 'done' ? 'z' : s === 'choose' ? 'bw' : 'aw'; },
  nodes: {
    aw: { text: 'I’m told that he’s somebody’s uncle. It’s perfectly possible.' },
    bw: { text: 'I’d take very good care of him. I’d like you to tell them that. I’d never call him “it”.' },
    a1: { text: 'Hesper Allard, from the Collegium. I’ve come four days on a cart to look at that man, and I’ve been given a cup of tea and told he’s resting.', next: 'a2' },
    a2: { text: 'He’s two thousand years old. I’ve offered them two hundred marks. They said they’d ask him.', options: [{ text: 'There’s a mark round his neck.', next: 'a3' }] },
    a3: { text: 'You noticed. So there was a cord, and it can’t have rotted if his eyelashes didn’t. They’ve all not seen it, in the same words.', next: 'a4' },
    a4: { text: 'I’m not trying to get anyone into trouble. I only want to know what happened to him. Nobody’s asked him in all that time.', next: 'a5' },
    a5: { text: 'They talk to him, you know. At night. I was going to sit in there and listen. Mr. Rudge says it’s got to be somebody Uncle doesn’t mind.', options: [{ text: 'I’ll sit with him.', effect: (g) => g.setStage(Q, 'night') }, { text: 'He didn’t seem to mind me.', effect: (g) => g.setStage(Q, 'night') }] },
    b1: { text: 'You look dreadful. Did anybody say anything about a cord?', options: [
      { text: 'Nobody said anything to me.', next: 'b2' }, { text: 'What would it have been for?', next: 'b3' },
    ] },
    b2: { text: 'No. Well, that’s carefully put.', options: [{ text: 'What would it have been for?', next: 'b3' }] },
    b3: { text: 'They’d have had a bad year. Two, or three. So they’d have given the bog somebody, and asked it to stop.', options: [{ text: 'A thief? Somebody they didn’t want?', next: 'b4' }] },
    b4: { text: 'I used to teach that. Then I looked at what he’d eaten. It was the third bad harvest running, and they’d given him honey and pork.', next: 'b5' },
    b5: { text: 'And look at his nails. Look at his hair, somebody had cut that. You don’t give it a person you can spare. It wouldn’t count.', next: 'b6' },
    b6: { speaker: 'narrator', text: 'She looks at the cup of tea on the box by his head. It’s fresh. It’s got the saucer on top, to keep it warm.', next: 'b7' },
    b7: { text: 'So I do see that it’s difficult. You’d better talk to Mr. Rudge. I think he’d like to be told what to do. People in his job generally would.', effect: (g) => g.setStage(Q, 'choose') },
    z: { text: (g) => (ptEnd(g) === 'back' ? 'I’ve put him down as “not available”. I said he had family. I’m staying till the weather turns. I’m only drawing the stones.'
      : ptEnd(g) === 'gone' ? 'I’m here for the other half of his hat. He’s very well. I find I say good morning to him. There’s a porter who’s started to bring him an apple.'
      : 'I’m still asking. I’ve been asked to dinner on Friday, to meet the foreman’s mother. She seems to be the mother of a boy of sixteen.') },
  },
};
const nan: DialogueTree = { start: (g) => (ptEnd(g) ? 'z' : 'n0'), nodes: {
  n0: { text: 'Have you eaten? Uncle’s had his.' },
  z: { text: (g) => (ptEnd(g) === 'back' ? 'I put the cup by him. I know that he doesn’t drink it. Something does.' : ptEnd(g) === 'gone' ? 'She wasn’t cross about the string. She asked me how many knots, and I told her, and she held my hand. I’d been sick about that string.' : 'It’s only right he should have somebody to see to him. He can’t have had it before.') },
} };
const toby: DialogueTree = { start: (g) => (ptEnd(g) ? 'z' : 't0'), nodes: {
  t0: { text: 'I’m always down the far end. I don’t know what I’ve done.' },
  z: { text: (g) => (ptEnd(g) === 'back' ? 'My mum came! And Mr. Rudge took his hat off to me. He said, “Where do you want us, sir?” In front of my gran!' : ptEnd(g) === 'gone' ? 'I told my mum I’d made it up. She said she knew. She said nobody’s foreman at sixteen. She’d brought a cake that said FOREMAN anyway.'
    : 'My mum’s coming Friday. Mr. Rudge says it’s all arranged. He says Uncle told him. How did Uncle know?') },
} };

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Uncle', region: 'wrath', depth: 'quest',
    notes: (g, s) => (({
      see: 'The peat cutters at Nineteen Foot dug up a man three weeks ago, and they’ve kept him. He’s in the lean-to, under the foreman’s good coat. I’ve been told to go and say hello.',
      allard: 'He’s very old, and he looks like somebody you’d know. There’s a line round his neck with nothing in it. There’s a woman from the Collegium here too.',
      night: 'Dr. Allard wants the cord that was round his neck. The cutters go and talk to him at night. I’m to sit up with him, in the lean-to.',
      morning: 'Toby’s told his mother he’s the foreman. Nan burnt the cord, because it looked uncomfortable. And Rudge knows that the bank in the far corner won’t hold. None of them was telling me. Dr. Allard will want to know how it went.',
      choose: 'He’d had honey and pork in a bad year, and somebody had cut his hair. They gave the bog the one they’d miss. Rudge has got to settle where he goes.',
      done: how(g) === 'back' ? 'Uncle’s buried on top of the bad corner, and it’s against the law to cut within forty yards of him.' : how(g) === 'gone' ? 'Uncle’s in a glass case at the Collegium, with a blanket. The bank’s been shored in oak.' : 'Uncle’s still in the lean-to. The bank went on a Sunday, and there was nobody under it.',
    } as Record<string, string>)[s ?? ''] ?? ''),
    objectives: (_g, s) => (s === 'see' ? [{ text: 'Say hello to Uncle, in the lean-to', marker: 'ptSee' }]
      : s === 'allard' ? [{ text: 'Talk to the woman from the Collegium', marker: 'pt_allard' }]
      : s === 'night' ? [{ text: 'Sit up with Uncle', marker: 'ptSit' }]
      : s === 'morning' ? [{ text: 'Talk to Dr. Allard', marker: 'pt_allard' }]
      : s === 'choose' ? [{ text: 'Talk to Garrod Rudge about Uncle', marker: 'pt_rudge' }] : []),
    marks: (_g, s): Marks => (!s ? { pt_rudge: '!' } : s === 'allard' || s === 'morning' ? { pt_allard: '?' } : s === 'choose' ? { pt_rudge: '?' } : {}),
    walk: { cast: ['pt_rudge', 'pt_allard', 'pt_s_meet', 'pt_s_night'] },
  },
};

const UNCLE: Appearance = { skin: '#5a3820', hair: '#33210f', hairStyle: 0, eyes: '#2a1a10', tunic: '#3a4a66', trim: '#c8a050', build: 1, height: 1, age: 0.5 } as Appearance;
const scene = (tree: string, title: string) => (g: GameApi): void => g.playScene(tree, { name: 'Uncle', title, look: UNCLE });
const things: WorldThing[] = [
  { id: 'ptSee', x: H.by.x, z: H.by.z, label: 'Say hello to Uncle', radius: 2.2, look: 'none', when: (g) => at(g, Q) === 'see', use: scene('pt_s_meet', 'Nineteen foot down') },
  { id: 'ptSit', x: H.by.x, z: H.by.z, label: 'Sit up with Uncle', radius: 2.2, look: 'none', when: (g) => at(g, Q) === 'night', use: scene('pt_s_night', 'Resting') },
];

const RUDGE: Appearance = { skin: '#c88e68', hair: '#4a3626', hairStyle: 0, facial: 1, eyes: '#5a4a34', tunic: '#5a4a3a', trim: '#8a7050', shirt: '#c8bca0', trousers: '#4a4034', boots: '#1e1812', hat: 'cap', hatColor: '#3e342a', build: 1.18, height: 1.02, age: 0.55 } as Appearance;
const NAN: Appearance = { frame: 'f', skin: '#d8a888', hair: '#8a7a68', hairStyle: 2, eyes: '#4a5a6a', tunic: '#7a4a44', trim: '#d8c8a8', shirt: '#e8dcc4', trousers: '#4a3c34', boots: '#2a2018', apron: true, build: 1.14, height: 0.94, age: 0.58 } as Appearance;
const TOBY: Appearance = { skin: '#dca880', hair: '#a8642e', hairStyle: 9, eyes: '#4a6a4a', tunic: '#6a6a4a', trim: '#9a8a5a', shirt: '#d8ccb0', trousers: '#4a4438', boots: '#1e1812', freckles: true, build: 0.88, height: 0.98, age: 0.05 } as Appearance;
const ALLARD: Appearance = { frame: 'f', skin: '#8a5c40', hair: '#1e1814', hairStyle: 2, eyes: '#3a2a1e', tunic: '#3a5a5a', trim: '#c8b070', shirt: '#ece4d0', trousers: '#3e3a40', boots: '#3a2c22', cape: '#4a4438', build: 0.94, height: 1.02, age: 0.4 } as Appearance;
const who = (id: string, name: string, title: string, look: Appearance, p: { x: number; z: number }, face: { x: number; z: number }, barks: string[]): NpcDef =>
  ({ id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z], face: [face.x, face.z], anim: 'idle' }], barks }) as NpcDef;
const npcs: NpcDef[] = [
  who('pt_rudge', 'Garrod Rudge', 'Foreman at Nineteen Foot', RUDGE, H.rudge, { x: H.rudge.x + 1, z: H.rudge.z + 8 }, ['You two, the near side. Toby, the far end.', 'Mind that corner.']),
  who('pt_nan', 'Nan Lusk', 'Cooks for the cutters', NAN, H.nan, H.fire, ['Have you eaten?', 'That’s Uncle’s cup.']),
  who('pt_toby', 'Toby Brake', 'Peat cutter', TOBY, H.toby, { x: H.toby.x, z: H.toby.z + 6 }, ['I’m always down the far end.', 'You get used to it. The black doesn’t come off.']),
  who('pt_allard', 'Hesper Allard', 'Doctor of the Collegium', ALLARD, H.allard, H.uncle, ['Four days on a cart.', 'I’d never call him “it”.']),
];

export const UNCLE_CONTENT: RegionContent = {
  id: 'uncle', npcs, quests, things, dialogue: { pt_rudge: rudge, pt_nan: nan, pt_toby: toby, pt_allard: allard, pt_s_meet: meet, pt_s_night: vigil },
};
