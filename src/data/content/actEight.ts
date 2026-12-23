import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { at, compSays, type Marks } from './kit';
import type { RegionContent } from './types';
import { DECK, HOUSES, LIFT, pitchAt } from '../../world/pitchLanding';

// THE GREEN, the main story's eighth act (docs/STORY_PLAN.md, "Act VIII. The Green, as built"):
//
//   LXV  Cane and Pitch (storyCanePitch): the pipe is still running and nobody in Ambry will shut it. Celie Roy has heard of
//        a woman at Pitch Landing who's buying cutters drinks and asking which end of the pipe is which. She says she sells
//        buttons. She's Nerina Bassa, of the bank across the square from the Corvo, and she wants the pipe broken. While
//        she's being careful, Obi Okafor brings something up in the Lift: a length of iron, forty years in the tar, with the
//        Corvo's raven on it and two words, SOUTH OUTFALL. Joan's rule: a pipe doesn't make heat, it moves it. This is
//        where it's been moving it to. That's why the cane grows. And the Bassa own half the cane.
//        `bassaDeal` = 'took' (you take her drawing of the valves and keep what you know to yourself) or 'told' (you make
//        her say it to the room; she gives you the drawing anyway, because she's ashamed, and the Landing won't serve her).
//
// Cast: Celie Roy (hers are in actSevenH.ts, where she lives); Nerina Bassa; Long Marta, who keeps the Sunk Bell; Obi Okafor, diver; Tomas Pinto, on the windlass.
//
// Next: LXVI, The Strike (storyStrike, content/actEightB.ts).

const CP = 'storyCanePitch';
const ACT = 'The Green';

const st = (g: GameApi) => at(g, CP);
const deal = (g: GameApi) => g.flag('bassaDeal') as 'took' | 'told' | undefined;

type Pt = { x: number; z: number; y?: number };
const BELL = HOUSES[0], BF = DECK + BELL.up;
const inBell = (a: number, c: number): Pt => ({ ...pitchAt(BELL.a + a, BELL.c + c), y: BF });
const onDeck = (a: number, c: number): Pt => ({ ...pitchAt(a, c), y: DECK });
const PIPE = onDeck(LIFT.a - 7.5, 0);
const WINDLASS = onDeck(LIFT.a - 3, 0);

export const NERINA = { skin: '#d8a882', hair: '#1e1614', hairStyle: 2, eyes: '#4a3a24', tunic: '#7a5a3a', trim: '#c8b070', trousers: '#4a3a2e', boots: '#2a1e16', cape: '#5a4a3a', frame: 'f', lashes: true, build: 0.92, age: 0.35 } as Appearance;
const MARTA = { skin: '#8a5c3e', hair: '#2a1e16', hairStyle: 6, eyes: '#2a1e16', tunic: '#3a5a5a', trim: '#c89a4a', trousers: '#3a3228', boots: '#2a2018', frame: 'f', height: 1.14, build: 0.95, age: 0.55 } as Appearance;
const OBI = { skin: '#4a2e20', hair: '#141010', hairStyle: 1, eyes: '#1e1410', tunic: '#2a2622', trim: '#6a5a40', trousers: '#2a2622', boots: '#1a1612', build: 1.05, age: 0.3 } as Appearance;
const TOMAS = { skin: '#b07a52', hair: '#8a8078', hairStyle: 3, facial: 2, eyes: '#3a2a1e', tunic: '#8a7a5a', trim: '#4a3a2a', trousers: '#4a4236', boots: '#2a2018', build: 1.25, age: 0.7 } as Appearance;

const npc = (id: string, name: string, title: string, look: Appearance, p: Pt, face: Pt, when: (g: GameApi) => boolean, anim: 'idle' | 'talk' = 'idle') =>
  ({ land: 'serra' as const, id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z] as [number, number], face: [face.x, face.z] as [number, number], anim, ...(p.y === undefined ? {} : { y: p.y }) }], barks: [] as string[], when });

// ================================================================ Nerina Bassa

const nerina: DialogueTree = {
  start: (g) => (st(g) === 'bell' ? 'n1' : st(g) === 'lift' || st(g) === 'pipe' ? 'n8' : st(g) === 'nerina' ? 'p1' : deal(g) === 'told' ? 'z2' : 'z1'),
  nodes: {
    n1: { text: 'Buttons! Bone, horn, and, um, the shiny ones. How many would you like?', next: 'n2' },
    n2: {
      text: 'You could have four. Four is a normal number of buttons.',
      options: [
        { text: 'How much are they?', next: 'n3' },
        { text: 'Who are you really?', next: 'n4' },
      ],
    },
    n3: { text: 'How much are they. Yes. A mark. Each. No. What do you usually pay?', next: 'n4' },
    n4: { text: 'It\'s no good, is it? I practised on the boat. Sit down, please, before the tall one comes over and corrects my horn again.', next: 'n5' },
    n5: { text: 'Nerina Bassa. My aunt\'s the bank. The other one, across the square from the Corvo. Forty years we\'ve been trying to see inside their pipe, and now it belongs to a woman nobody\'s ever met.', next: 'n6' },
    n6: {
      text: 'We want it shut. I can\'t say that in Ambry. In Ambry my own hairdresser works for them.',
      options: [
        { text: 'I want it shut too. Why do you?', next: 'n7' },
        { text: 'What have you got that I need?', next: 'n9' },
      ],
    },
    n7: { text: 'Because it\'s wrong. And because it\'s theirs. I\'d like to tell you which of those my aunt said first.', next: 'n6' },
    n9: { text: 'A drawing. Every valve from the crypt down. A Corvo clerk sold it to us for his passage out. But I\'m to be sure of you before I hand it over, and I don\'t know how you do that.', next: 'n10' },
    n10: { text: 'What\'s that shouting? Is that usual?', effect: (g) => { if (st(g) === 'bell') g.setStage(CP, 'lift'); } },
    n8: { text: 'You go. I\'ll stay and mind the buttons.' },
    p1: {
      text: 'You\'ve got tar on you. What was it?',
      options: [
        { text: 'A pipe. The Corvo\'s. It says "South Outfall".', next: 'p2' },
      ],
    },
    p2: { speaker: 'narrator', text: 'Nerina puts a button down on the table, very carefully, as if it might go off.', next: 'p3' },
    p3: {
      text: 'Outfall. That\'s where a thing comes out.',
      options: [
        { text: 'It\'s where the heat goes. It\'s why your cane grows.', next: 'p4' },
        { text: 'You own half the cane on this coast. Did you know?', next: 'p4' },
      ],
    },
    p4: { text: 'We had four good years, and then six. My aunt had a dinner for it. I made the toast.', next: 'p5' },
    p5: { text: 'She\'ll have known. She must have. She told me, "Ask about the north end, dear. Don\'t trouble with the south." I thought that was about the weather.', next: 'p6' },
    p6: {
      text: 'Take the drawing. You were going to have it anyway. What will you do about the other thing?',
      options: [
        { text: 'Nothing, for now. I need the pipe shut, and I need your bank to do it.', effect: (g) => { g.setFlag('bassaDeal', 'took'); g.setStage(CP, 'done'); }, next: 'q1' },
        { text: 'There are thirty cutters in this room. Tell them.', next: 'q2' },
      ],
    },
    q1: { text: 'That\'s what my aunt would have said. Here. I\'m so sorry, I\'ve been keeping it under the shiny ones.' },
    q2: { text: 'Now? Out loud?', next: 'q3' },
    q3: { speaker: 'narrator', text: 'She gets up on the bench. She\'s shaking. She says her name, and then the bank\'s, and then the rest of it, in about four sentences. Nobody throws anything. That seems to be worse.', next: 'q4' },
    q4: { as: 'a16_marta', text: 'You can finish your drink, Miss Bassa. Then you can sleep on your boat.', next: 'q5', effect: (g) => { g.setFlag('bassaDeal', 'told'); g.setStage(CP, 'done'); } },
    q5: { text: 'Here\'s the drawing. No, I want you to have it. It\'s the only thing I brought that isn\'t a lie or a button.' },
    z1: { text: 'I\'ve sold one. A real one, to a man with a coat. I gave him the wrong change, and he brought it back.' },
    z2: { text: 'They still won\'t serve me. The boy brings me water, though, and he doesn\'t have to. I\'ve written to my aunt. I used the word "ashamed". I\'ve underlined it.' },
  },
};

// ================================================================ The Landing

const marta: DialogueTree = {
  start: (g) => (st(g) === 'done' ? (deal(g) === 'told' ? 'z2' : 'z1') : 'm1'),
  nodes: {
    m1: {
      text: 'Mind the third board. And the ninth. The button lady\'s in the corner, if that\'s who you\'re after. Everyone is.',
      options: [
        { text: 'What do you make of her?', next: 'm2' },
        { text: 'Why is it called the Sunk Bell?', next: 'm3' },
      ],
    },
    m2: { text: 'She told me that horn button was ivory. I said it was cow. She said thank you, and wrote it down.', next: 'm1' },
    m3: { text: 'That\'s it, behind you. Ship\'s bell, off a boat that went in a hundred and ten years ago. The Pitch gave it back the week I opened. It still had the rope on.', next: 'm1' },
    z1: { text: 'She\'s drinking like somebody who\'s got away with it. I\'ve seen that before. It never agrees with them.' },
    z2: { text: 'My brother cut cane for the Bassa for eleven years. Heat took him, in the good season. They were all so pleased with that season.' },
  },
};
const obi: DialogueTree = {
  start: (g) => (st(g) === 'lift' ? 'o1' : st(g) === 'pipe' ? 'o3' : st(g) === 'nerina' || st(g) === 'done' ? 'o6' : 'o0'),
  nodes: {
    o0: { text: 'Not today. It\'s moving. When it moves I stay up here and I tell people I\'ve a cold.' },
    o1: { text: 'I put the hook on it and it\'s bigger than it should be. Tomas can\'t shift it by himself. He says he can. Look at him.', next: 'o2' },
    o2: { text: 'Take the other handle. If the rope sings, let go.' },
    o3: { text: 'That\'s not a boat. Eight years I\'ve been going down there, and it\'s always a boat.', next: 'o4' },
    o4: { text: 'It was hot. Down there. It\'s warm always, but this you couldn\'t put your hand on. Wipe the end of it. There\'s writing.' },
    o6: { text: 'I\'ve been swimming about on top of that for eight years. My mother said the tar was bad for me. She doesn\'t know the half of it. I might not tell her.' },
  },
};
const tomas: DialogueTree = {
  start: (g) => (st(g) === 'lift' ? 't1' : 't2'),
  nodes: {
    t1: { text: 'I can do it on my own. I\'m only having a rest. Go on, then, since you\'re stood there.' },
    t2: { text: (g) => (st(g) === 'done' || st(g) === 'nerina' ? 'Forty years ago I carted iron down here. Good money. Nobody said what for. I\'ve been trying to think if I asked.' : 'Things go in, things come out. It\'s the only honest bank on this coast.') },
  },
};

// ================================================================ The quest

const here = (g: GameApi) => !!st(g);

const QUESTS: Record<string, QuestDef> = {
  [CP]: {
    id: CP, name: 'Cane and Pitch', story: { chapter: 65, title: 'Cane and Pitch', act: ACT }, next: ['storyStrike', 'row'],
    notes: (g, s) => {
      if (s === 'row') return 'The pipe is still running under Ambry, and the ground knocks at night. The cutters at the Long Row feel it too.';
      if (s === 'bell') return 'Celie Roy says a woman at Pitch Landing is buying cutters drinks and asking about the pipe. She says she sells buttons. The Landing is at the end of the Cane Coast road, on stilts over the tar. She\'ll be in the Sunk Bell, the tavern.';
      if (s === 'lift') return 'The woman is Nerina Bassa. Her family own the bank across the square from the Corvo, and they want the pipe shut. She has a drawing of every valve. Somebody is shouting at the Lift, at the end of the Plank.';
      if (s === 'pipe') return 'The divers have brought up a length of iron pipe. There are words cast in the end of it, under the tar.';
      if (s === 'nerina') return 'It\'s the Corvo\'s pipe, forty years old, and it says SOUTH OUTFALL. A pipe doesn\'t make heat. It moves it. This is where the heat has been going, and it\'s why the cane grows. The Bassa own half the cane.';
      return deal(g) === 'told' ? 'Nerina Bassa told the whole of the Sunk Bell what her family\'s good years were made of. I have her drawing of the valves.' : 'I have Nerina Bassa\'s drawing of the valves. I haven\'t told anybody at the Landing what the Bassa\'s good years were made of.';
    },
    objectives: (g, s) => {
      if (s === 'row') return [{ text: 'Talk to Celie Roy at the Long Row', marker: 'a14_celie' }];
      if (s === 'bell') return [{ text: 'Find the button seller in the Sunk Bell, at Pitch Landing', marker: 'a16_nerina' }];
      if (s === 'lift') return [{ text: 'Take the other handle of the windlass, at the end of the Plank', marker: 'a16Windlass' }];
      if (s === 'pipe') return [{ text: 'Wipe the tar off the end of the pipe', marker: 'a16Pipe' }];
      if (s === 'nerina') return [{ text: 'Tell Nerina Bassa what came up', marker: 'a16_nerina' }];
      return [];
    },
    marks: (_g, s): Marks => (s === 'row' ? { a14_celie: '?' } : s === 'bell' || s === 'nerina' ? { a16_nerina: '?' } : {}),
    walk: {
      cast: ['a14_celie', 'a16_nerina', 'a16_marta', 'a16_obi', 'a16_tomas'],
      from: { quests: { storyCamp6: 'done', storyStair: 'done', storyLight: 'done', storyLanding: 'done', storyCrossingRoll: 'done', storyLetterCredit: 'done', storyWarmGround: 'done', storyWardens: 'done', storySallowWood: 'done', storyWoodRemembers: 'done', storyHildaAmbry: 'done', storyBrood: 'done', storyCamp7: 'done', [CP]: 'row' }, flags: { stairCarried: 'piet', broodEnd: 'led', hildaAmbry: 'stood', sennetGoes: 'his' } },
    },
  },
};

export const ACT_EIGHT: RegionContent = {
  id: 'actEight',
  npcs: [
    npc('a16_nerina', 'Nerina Bassa', 'Sells buttons', NERINA, inBell(3, 2), inBell(0, 1), here),
    npc('a16_marta', 'Long Marta', 'Keeps the Sunk Bell', MARTA, inBell(0, -3), inBell(0, 2), here),
    npc('a16_obi', 'Obi Okafor', 'Diver', OBI, onDeck(LIFT.a - 5.6, -1.4), onDeck(LIFT.a, 0), here),
    npc('a16_tomas', 'Tomas Pinto', 'On the windlass', TOMAS, onDeck(LIFT.a - 4.4, 1.3), onDeck(LIFT.a, 0), here),
  ],
  dialogue: { a16_nerina: nerina, a16_marta: marta, a16_obi: obi, a16_tomas: tomas },
  quests: QUESTS,
  scenes: [
    {
      // First sight of it, from where the road turns into planks
      id: 'a16Plank', land: 'serra', at: [pitchAt(-6, 0).x, pitchAt(-6, 0).z], r: 14, when: (g) => st(g) === 'bell',
      beats: [
        { who: 'comp', say: (g) => compSays(g, { wenna: 'Is the whole town on legs? Why would you put it there? There\'s a perfectly good field.', ottilie: 'Nothing here is level. Nothing. I\'m not going to say anything. I\'m just going to look at my feet.', tam: 'Now this is more like it. I owe a man money here. Don\'t say my name.', ned: 'It\'s a town on a PUDDLE.', fdave: 'I\'ve fished a lot of water. I\'m not putting a line in that.', daejon: 'My mother had a song about this place. I thought she\'d made it up.', disa: 'If I drop an earring, does it come back?', wend: 'It\'s warm. It\'s warmer here than it was in the wood. That isn\'t right. It ought to be less.' }) },
      ],
    },
  ],
  readables: {
    a16Pipe: {
      title: 'A length of iron pipe',
      body: () => `It takes most of a sack to get the tar off. The iron underneath has gone as blue as a pigeon.

There's a raven cast in the flange with its beak open. That's the Corvo's. Below it, a foundry number, and two words, in letters as long as your hand:

SOUTH OUTFALL

The inside of the pipe is clean. It's been scoured smooth, the way a kettle is. You can still feel the heat coming off it from here.`,
      effect: (g) => { if (st(g) === 'pipe') g.setStage(CP, 'nerina'); },
    },
  },
  pieces: [
    { id: 'a16WindlassP', kind: 'windlass', x: WINDLASS.x, z: WINDLASS.z, y: DECK, when: () => true },
    { id: 'a16PipeRaw', kind: 'castpipe', small: true, x: PIPE.x, z: PIPE.z, y: DECK, ry: Math.PI / 2, when: (g) => st(g) === 'pipe' },
    { id: 'a16PipeWiped', kind: 'castpipe', x: PIPE.x, z: PIPE.z, y: DECK, ry: Math.PI / 2, when: (g) => st(g) === 'nerina' || st(g) === 'done' },
  ],
  things: [
    { land: 'serra', id: 'a16Windlass', x: WINDLASS.x - 0.6, z: WINDLASS.z - 0.8, y: DECK, label: 'Take the other handle', radius: 1.8, when: (g) => st(g) === 'lift', use: (g) => { g.setStage(CP, 'pipe'); g.toast('It comes up a hand at a time, with a noise like a boot out of mud. It isn\'t a boat.'); } },
    { land: 'serra', id: 'a16Pipe', x: PIPE.x, z: PIPE.z, y: DECK, label: 'Wipe the tar off', radius: 2, read: 'a16Pipe', when: (g) => ['pipe', 'nerina', 'done'].includes(st(g) as string) },
  ],
};
