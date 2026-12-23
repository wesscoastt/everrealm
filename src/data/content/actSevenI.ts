import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { COMPANIONS, type CompanionId } from '../companions';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { DOOR, doorAt } from '../../world/sallowDoor';
import { SENNET } from './actSeven';

// LANDFALL, the main story's seventh act, its last night (docs/STORY_PLAN.md, "Act VII. Landfall, as built"):
//
//   LXIV  Seventh Camp (storyCamp7): the Sallows lend you their ring for the night. Whoever has come this far with you is
//         at the fire, and so is Sennet, who has walked down from the ship and hasn't slept. Ammet has asked him home.
//         He asks what you'd do. `sennetGoes` = 'ship', 'ground' or 'his' (you leave it to him), for Act IX, where he's
//         the one who tells Ammet what living on the ground is like. In the night the ground knocks, a long way down.
//
// Next: Act VIII, The Green (actEight.ts).

const CAMP = 'storyCamp7';
const ACT = 'Landfall';

const st = (g: GameApi) => at(g, CAMP);
const inCamp = (g: GameApi) => st(g) === 'camp';
const alive = (g: GameApi, id: string) => !!g.flag(`comp:${id}:joined`) && !g.flag(`comp:${id}:gone`) && !g.flag(`comp:${id}:dead`);
const elf = (g: GameApi) => g.race?.() === 'elf';
const F = DOOR.y;
/** The fire, on the open side of the ring's stump. */
const FIRE = doorAt(5, -20.6);

/** Who sits up with you, where, and the flag that says you've sat with them. */
const SEATS: { id: CompanionId; flag: string; at: { x: number; z: number } }[] = [
  { id: 'wenna', flag: 'a15Wenna', at: doorAt(7.4, -21) },
  { id: 'ottilie', flag: 'a15Ottilie', at: doorAt(2.6, -21) },
  { id: 'tam', flag: 'a15Tam', at: doorAt(3.4, -18.6) },
  { id: 'wend', flag: 'a15Wend', at: doorAt(6.8, -18.6) },
];
const sat = (g: GameApi) => !!g.flag('a15Sennet') && SEATS.every((s) => !alive(g, s.id) || !!g.flag(s.flag));

// ================================================================ Sennet

const sennet: DialogueTree = {
  start: (g) => (g.flag('a15Sennet') ? 'z' : 's1'),
  nodes: {
    s1: { text: 'Sit. I\'ve been watching that one, over the big willow. It\'s only Vesper. I\'ve watched it for thirty-one years, and tonight I had to look twice.', next: 's2' },
    s2: { text: 'Ammet\'s asked me home. She said it like that. There\'s a bed in the fourth hall. They\'ve kept my mother\'s cup.', next: 's3' },
    s3: {
      text: (g) => (g.flag('sennetRoll') === 'off' ? 'They took my name off the wall. It leaves a mark, you know. You can see where I was.' : g.flag('sennetRoll') === 'wait' ? 'You told me to find out who I was to them first. I have. I\'m a boy of six.' : 'My name\'s still on the wall. Nobody\'s said a word. They walk round it.'),
      next: 's4',
    },
    s4: {
      text: 'They\'re kind. They keep bringing me soup that a child would like. And at Scarth Watch there\'s Ilse, who has never once been kind, and who\'ll have let my clock stop.',
      options: [
        { text: 'Go back to the ship. You\'ve waited sixty years for them.', effect: (g) => { g.setFlag('sennetGoes', 'ship'); g.setFlag('a15Sennet', 1); }, next: 'a1' },
        { text: 'Go home to Scarth. You\'re not six.', effect: (g) => { g.setFlag('sennetGoes', 'ground'); g.setFlag('a15Sennet', 1); }, next: 'b1' },
        { text: 'What do you want, Sennet?', next: 'c1' },
      ],
    },
    a1: { text: 'I have. I used to go out to every fall, in case it was somebody come for me. It\'d be a silly thing to hide from them now.', next: 'a2' },
    a2: { text: 'I\'ll write to Ilse. She won\'t answer. She\'ll correct the spelling and send it back.' },
    b1: { text: 'No. I\'m not. I\'ve got a bad knee and opinions about cheese. I don\'t think they\'ve got anywhere to put that.', next: 'b2' },
    b2: { text: 'I\'ll tell Ammet in the morning. I\'ll ask for the cup, though. I would like the cup.' },
    c1: {
      text: 'Nobody\'s asked me that. They\'ve asked me if I\'m warm enough.',
      options: [{ text: '(Wait)', effect: (g) => { g.setFlag('sennetGoes', 'his'); g.setFlag('a15Sennet', 1); }, next: 'c2' }],
    },
    c2: { text: 'I\'d like to be missed in both places, and have to be in neither. Is there a word for that?', next: 'c3' },
    c3: { text: (g) => (elf(g) ? 'You\'d know. You came down in one of those boats too, or somebody of yours did. Don\'t tell me till you\'re ready.' : 'Old, I suppose. Well. I\'ll sleep on it. I haven\'t slept on anything since Stair.') },
    z: { text: (g) => (g.flag('sennetGoes') === 'ship' ? 'It\'s the fourth hall. I\'ve been trying to remember if I liked it.' : g.flag('sennetGoes') === 'ground' ? 'Ilse will say I\'ve let the clock stop. She\'ll have stopped it herself, to have something to say.' : 'I\'ll know in the morning. That\'s usually when I know things.') },
  },
};

// ================================================================ The others

const once = (flag: string, id: CompanionId, n: number) => (g: GameApi) => { if (!g.flag(flag)) { g.setFlag(flag, 1); g.compRapport(id, n); } };
const deal = (g: GameApi) => g.flag('hildaAmbry');

const wenna: DialogueTree = {
  start: (g) => (g.flag('a15Wenna') ? 'z' : 'w1'),
  nodes: {
    w1: { text: 'There\'s a boy over there with bandaged feet who\'s been told to guard us. I said I\'d take the first watch with him. He asked if I\'d ever shot anyone.', next: 'w2' },
    w2: {
      text: (g) => (g.flag('broodEnd') === 'led' ? 'I keep thinking about that field. All that money going up, and Celie Roy standing there with her arms folded, trying not to be pleased.' : 'I keep thinking about Jem Roy. I\'d have done it too. I want you to know that. I\'d have done it, and I\'d have felt just like this.'),
      options: [
        { text: 'What did you tell the boy?', next: 'w3' },
        { text: 'So do I.', next: 'w4' },
      ],
    },
    w3: { text: 'I said yes, and that it isn\'t like the songs, and did he want half my cheese. We\'re getting on very well.', effect: once('a15Wenna', 'wenna', 3) },
    w4: { text: 'Good. I\'d worry if you didn\'t. Go on, go and sit with the old man. He\'s been looking at the same star for an hour.', effect: once('a15Wenna', 'wenna', 3) },
    z: { text: 'Fen says owls don\'t count. I\'ve been counting them anyway.' },
  },
};
const ottilie: DialogueTree = {
  start: (g) => (g.flag('a15Ottilie') ? 'z' : 'o1'),
  nodes: {
    o1: { text: 'I\'ve got a page of numbers from Joan. She\'s letting me check her sums. She has never let anyone check her sums.', next: 'o2' },
    o2: { text: 'The springs in Ambry went down four lines the day you pulled the pins. Four! And then they stopped going down. They\'ve started up again.', next: 'o3' },
    o3: {
      text: 'So it was never only the chains. It\'s the pipe. It\'s all still the pipe. I haven\'t told her I\'ve worked that out, because I think she\'s hoping I\'d find a mistake.',
      options: [
        { text: 'Did you find one?', next: 'o4' },
        { text: 'Tell her. She\'d want to know.', next: 'o5' },
      ],
    },
    o4: { text: 'She\'d carried a two. It makes it worse.', effect: once('a15Ottilie', 'ottilie', 3) },
    o5: { text: 'I know she would. I\'ll do it at breakfast. People take numbers better with toast.', effect: once('a15Ottilie', 'ottilie', 3) },
    z: { text: 'I\'ve put the bob down the hole by the third root. It\'s swinging. There isn\'t any wind down there. I\'m not going to think about it till it\'s light.' },
  },
};
const tam: DialogueTree = {
  start: (g) => (g.flag('a15Tam') ? 'z' : 't1'),
  nodes: {
    t1: { text: 'Never play cards with a Sallow. I\'d like that on my headstone. "What have you got?" she says. And I open my mouth, and she says, "No you haven\'t."', next: 't2' },
    t2: {
      text: (g) => (deal(g) === 'refused' ? 'You turned Hilda Harrowgate down to her face. I\'ve known men with armies who didn\'t manage that.' : 'I\'ve been thinking about your Hilda. I\'ve worked for bad people. They were never that tired.'),
      options: [
        { text: 'What does that tell you?', next: 't3' },
        { text: 'How much did you lose?', next: 't4' },
      ],
    },
    t3: { text: 'That she\'s in the wrong and she\'s doing the sums for everyone in the right. You watch her. Somebody that tired will do anything, so it\'ll have been worth it.', effect: once('a15Tam', 'tam', 3) },
    t4: { text: 'Eleven marks and my good knife. Then she gave me the knife back, because she said I\'d looked at it. I\'ve never been so insulted.', effect: once('a15Tam', 'tam', 3) },
    z: { text: 'I\'m teaching the deaf old one patience. He can\'t tell if I\'m lying, he can\'t hear me. It\'s lovely.' },
  },
};
const wend: DialogueTree = {
  start: (g) => (g.flag('a15Wend') ? 'z' : 'n1'),
  nodes: {
    n1: { text: 'Nobody\'s ever slept in the ring. I asked Rook if there was a rule. He said there would have been, if anyone had thought of it.', next: 'n2' },
    n2: {
      text: 'My mother came out to look at Ammet today. She stood behind a tree. She\'s seventy years old, and she stood behind a tree.',
      options: [
        { text: 'Did they speak?', next: 'n3' },
        { text: 'How are you with it?', next: 'n4' },
      ],
    },
    n3: { text: 'Ammet said, "I can see your elbow." So my mother came out. They\'ve been talking about shoes. I don\'t think either of them dared say anything else.', effect: once('a15Wend', 'wend', 3) },
    n4: { text: 'I look at the stars and they don\'t look like anywhere. I thought I\'d feel something. I\'ve got my feet in the leaves, and that\'s what I feel. I\'m a bit relieved.', effect: once('a15Wend', 'wend', 3) },
    z: { text: 'Lie down. I\'ll wake you if it\'s anything. If it\'s only an owl I\'ll let you have the owl.' },
  },
};
const TREES: Partial<Record<CompanionId, DialogueTree>> = { wenna, ottilie, tam, wend };

// ================================================================ The quest

const QUESTS: Record<string, QuestDef> = {
  [CAMP]: {
    id: CAMP, name: 'Seventh Camp', story: { chapter: 64, title: 'Seventh Camp', act: ACT }, next: ['storyCanePitch', 'row'],
    notes: (g, s) => (s === 'ring' ? 'Rook has lent us the Sallows\' ring for the night, by the Door Trees. Sennet has walked down from the ship.'
      : s === 'camp' ? 'A fire in the Sallows\' ring, and everyone who\'s come this far.'
        : `The Old Mother is awake in the south, and the pipe is still running under Ambry, and the ground knocks at night. ${g.flag('sennetGoes') === 'ship' ? 'Sennet is going back to the ship.' : g.flag('sennetGoes') === 'ground' ? 'Sennet is going home to Scarth Watch, with his mother\'s cup.' : 'Sennet hasn\'t said which way he\'s going.'}`),
    objectives: (g, s) => {
      if (s === 'ring') return [{ text: 'Go to the fire in the Sallows\' ring, by the Door Trees', marker: 'a15Fire' }];
      if (s !== 'camp') return [];
      return [
        { text: 'Sit with Sennet', done: !!g.flag('a15Sennet'), marker: 'a15_sennet' },
        ...SEATS.filter((c) => alive(g, c.id)).map((c) => ({ text: `Sit with ${COMPANIONS[c.id].name.split(' ')[0]}`, done: !!g.flag(c.flag), marker: 'a15_' + c.id })),
        ...(sat(g) ? [{ text: 'Sleep by the fire', marker: 'a15Fire' }] : []),
      ];
    },
    marks: (g, s): Marks => {
      const m: Marks = {};
      if (s === 'camp') { if (!g.flag('a15Sennet')) m.a15_sennet = '?'; for (const c of SEATS) if (alive(g, c.id) && !g.flag(c.flag)) m['a15_' + c.id] = '?'; }
      return m;
    },
    advance: (g, s) => {
      if (s !== 'ring' || !g.compNear(FIRE.x, FIRE.z, 11)) return null;
      if (g.compActive()) g.compDismiss();
      return 'camp';
    },
    walk: {
      cast: ['a15_sennet', ...SEATS.map((c) => 'a15_' + c.id)],
      auto: { ring: 'camp' },
      from: { quests: { storyCamp6: 'done', storyStair: 'done', storyLight: 'done', storyLanding: 'done', storyCrossingRoll: 'done', storyLetterCredit: 'done', storyWarmGround: 'done', storyWardens: 'done', storySallowWood: 'done', storyWoodRemembers: 'done', storyHildaAmbry: 'done', storyBrood: 'done', [CAMP]: 'ring' }, flags: { stairCarried: 'piet', sennetRoll: 'wait', broodEnd: 'led', hildaAmbry: 'stood', 'comp:ottilie:joined': 1, 'comp:wend:joined': 1 } },
    },
  },
};

const seat = (id: string, name: string, title: string, look: Appearance, p: { x: number; z: number }, when: (g: GameApi) => boolean) =>
  ({ land: 'serra' as const, id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z] as [number, number], face: [FIRE.x, FIRE.z] as [number, number], anim: 'idle' as const, y: F }], barks: [] as string[], when });
const lit = (g: GameApi) => st(g) === 'ring' || inCamp(g);

export const ACT_SEVEN_I: RegionContent = {
  id: 'actSevenI',
  npcs: [
    seat('a15_sennet', 'Sennet', 'Star-counter, Scarth Watch', SENNET, doorAt(5, -17.6), lit),
    ...SEATS.map((c) => seat('a15_' + c.id, COMPANIONS[c.id].name, COMPANIONS[c.id].title, COMPANIONS[c.id].look as Appearance, c.at, (g) => inCamp(g) && alive(g, c.id))),
  ],
  dialogue: { a15_sennet: sennet, ...Object.fromEntries(SEATS.map((c) => ['a15_' + c.id, TREES[c.id]!])) },
  quests: QUESTS,
  readables: {
    a15Sleep: {
      title: 'The ring, at night',
      body: () => `The fire goes down to red. The lantern caps come up as it goes, one after another round the edge of the ring, till you can see everybody's hands and nobody's face.

You don't know what wakes you. Then it comes again: a knock, a long way down, that you feel in your back teeth before you hear it. Nobody else has moved. Across the fire Sennet is sitting up with his blanket round him, and his palm flat on the ground.

"There it is," he says. "I thought it was only me."

It knocks till the birds start. In the morning there's steam coming up between the roots.`,
      effect: (g) => { if (inCamp(g) && sat(g)) g.setStage(CAMP, 'done'); },
    },
  },
  things: [
    { land: 'serra', id: 'a15Fire', x: FIRE.x, z: FIRE.z, y: F, label: 'Sleep by the fire', radius: 2.4, read: 'a15Sleep', when: (g) => inCamp(g) && sat(g) },
  ],
  pieces: [
    { id: 'a15FireP', kind: 'campfire', x: FIRE.x, z: FIRE.z, y: F, when: lit },
    { id: 'a15RollA', kind: 'bedroll', x: doorAt(9.4, -24).x, z: doorAt(9.4, -24).z, y: F, ry: 0.8, tint: '#4a5a34', when: lit },
    { id: 'a15RollB', kind: 'bedroll', x: doorAt(0.8, -23).x, z: doorAt(0.8, -23).z, y: F, ry: -0.9, tint: '#6a5a3a', when: lit },
  ],
};
