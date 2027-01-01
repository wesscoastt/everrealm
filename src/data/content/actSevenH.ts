import type { DialogueTree, GameApi } from '../../game/api';
import type { Appearance } from '../../entities/humanoid';
import type { QuestDef } from '../quests';
import { at, compSays, killed, type Marks } from './kit';
import type { RegionContent } from './types';
import { STRIKE_CELIE, STRIKE_VLAM, strikeCelieStart, strikeVlamStart } from './actEightB';
import { BOIL, BOIL_DOOR, COPPERS, FAR_FIELD, rowAt } from '../../world/longRow';

// LANDFALL, the main story's seventh act, on the Cane Coast (docs/STORY_PLAN.md, "Act VII. Landfall, as built"):
//
//   LXIII  The Brood (storyBrood): the Old Mother flew south over the cane, and her young came down in it, because the
//          ground's warm. At the Long Row (world/longRow.ts), a cutters' settlement on the coast road, they're burning the
//          fields to lie in the ash. You drive the three off the roofs. Then Celie Roy, who speaks for the cutters, shows
//          you why the rest won't go: the smallest three are in the boiling house, asleep round the coppers, and her
//          nephew Jem has been feeding them molasses for two days. The crop agent wants them killed before the crop's lost.
//          `broodEnd` = 'led' (light the far field, the best of the crop, and they follow the warm south) or 'killed'
//          (you kill the small ones; the big ones come to the sound; the crop's saved and the cutters won't forget it).
//          The cane is Hilda's now, with the rest of the Hill's debt. The cutters have stopped cutting anyway: that's Act
//          VIII's to pick up.
//
// Cast: Celie Roy, head cutter; Jem Roy, her nephew, nine; Old Baptiste, who tends the coppers; Aldert Vlam, crop agent.
//
// Next: LXIV, Seventh Camp (storyCamp7, content/actSevenI.ts).

const BR = 'storyBrood';
const ACT = 'Landfall';

const st = (g: GameApi) => at(g, BR);
const end = (g: GameApi) => g.flag('broodEnd') as 'led' | 'killed' | undefined;
const ROOFS = 3;
/** The floor of the boiling house and the street: said for anyone under a roof, or they're put on top of it. */
const FLOOR = 22;

type Pt = { x: number; z: number };
const HOUSE = rowAt(BOIL.a, 0);
const NEST = COPPERS.slice(1, 4).map((p) => ({ x: p.x, z: p.z - 2.4 }));

export const CELIE = { skin: '#6a4430', hair: '#1a1412', hairStyle: 6, eyes: '#2a1e16', tunic: '#c8b088', trim: '#8a3a2a', trousers: '#4a4236', boots: '#3a2e22', top: 6, frame: 'f', lashes: true, build: 1.12, age: 0.5 } as Appearance;
const JEM = { skin: '#7a5038', hair: '#1a1412', hairStyle: 1, eyes: '#2a1e16', tunic: '#b8a07a', trim: '#6a5a40', trousers: '#5a4c3a', boots: '#4a3a2a', build: 0.72, height: 0.72, age: 0 } as Appearance;
const BAPT = { skin: '#5a3a2a', hair: '#d8d4cc', hairStyle: 1, facial: 1, eyes: '#2a1e16', tunic: '#a89878', trim: '#5a4a34', trousers: '#4a4236', boots: '#3a2e22', build: 0.95, age: 0.9 } as Appearance;
const VLAM = { skin: '#e8c4a8', hair: '#b08a50', hairStyle: 2, facial: 1, eyes: '#5a6a7a', tunic: '#e0d8c4', trim: '#4a4a52', trousers: '#c8b898', boots: '#4a3426', hat: 'wide', hatColor: '#d8c89a', build: 1.05, age: 0.4 } as Appearance;

const npc = (id: string, name: string, title: string, look: Appearance, p: Pt, face: Pt, when: (g: GameApi) => boolean, anim: 'idle' | 'talk' = 'idle', y?: number) =>
  ({ land: 'serra' as const, id, name, title, look, schedule: [{ from: 0, to: 24, at: [p.x, p.z] as [number, number], face: [face.x, face.z] as [number, number], anim, ...(y === undefined ? {} : { y }) }], barks: [] as string[], when });

// ================================================================ Celie Roy

const celie: DialogueTree = {
  start: (g) => strikeCelieStart(g) ?? (at(g, 'storyCanePitch') === 'row' ? 'k1' : at(g, 'storyCanePitch') ? 'k4' : st(g) === 'row' ? 'c1' : st(g) === 'roofs' ? 'c5' : st(g) === 'house' ? 'd1' : st(g) === 'choose' ? 'e1' : st(g) === 'field' || st(g) === 'cull' ? 'f1' : end(g) === 'led' ? 'z1' : 'z2'),
  nodes: {
    ...STRIKE_CELIE,
    // (Act VIII, Cane and Pitch: actEight.ts)
    k1: { text: 'You felt it as well, then. The knocking. It put a crack down my cookhouse wall. Baptiste says it\'s under the coppers and going south.', next: 'k2' },
    k2: { text: 'There\'s a woman down at Pitch Landing buying my cutters drinks. She wants to know which end of the pipe is which. She says she sells buttons.', next: 'k3' },
    k3: { text: 'Nobody on that coast has a whole shirt. Go and see who she is. Keep on down the road till it turns into planks.', effect: (g) => { if (at(g, 'storyCanePitch') === 'row') g.setStage('storyCanePitch', 'bell'); } },
    k4: { text: 'It\'s still going south. We\'ve moved the old ones out of the end huts.' },
    c1: { text: 'If you\'re from the agent, he can come himself. If you\'re selling something, look up.', next: 'c2' },
    c2: {
      text: 'Three on the roofs. There\'s been as many as nine. They came in behind the big one, two nights back. She went over. They didn\'t.',
      options: [
        { text: 'Has anyone been hurt?', next: 'c3' },
        { text: 'I let her go. I drew the pins on her chains.', next: 'c4' },
      ],
    },
    c3: { text: 'Burned, some. Nobody dead. They don\'t want us. They light the cane and lie down in the ash, and they snore. I didn\'t know a dragon could snore.', next: 'c5' },
    c4: { text: 'Did you? Well, that\'s one of us with a clear conscience. I\'ve got forty people sleeping in a ditch.', next: 'c5' },
    c5: { text: 'Get those three off my roofs, so I can get the old ones back indoors. Then I\'ll show you the rest of it.', effect: (g) => { if (st(g) === 'row') g.setStage(BR, 'roofs'); } },
    d1: { text: 'That\'ll do. They\'ll be back by dark, mind. They always come back, and it took me a day to see why.', next: 'd2' },
    d2: { text: 'Go down to the boiling house. Go in quiet. My nephew\'s in there and he won\'t come out, and I haven\'t made him.' },
    e1: {
      text: 'So you\'ve seen them. And you\'ve met Mr Vlam.',
      options: [
        { text: 'What do you want to do?', next: 'e2' },
        { text: 'They followed the warm here. They\'d follow it out again.', next: 'e4' },
        { text: 'The agent\'s right. They have to be killed.', next: 'e6' },
      ],
    },
    e2: { text: 'I want the big ones off my roofs, and they won\'t go while the little ones are in there. I\'ve been that fool myself, outside a schoolroom.', next: 'e3' },
    e3: { text: 'Kill the little ones and the big ones have no reason to stay. Or give them somewhere better to be.', next: 'e1' },
    e4: { text: 'The far field. It\'s the best cane on the place. If that went up they\'d feel it from here, and it lies south. They\'d go down it like a road.', next: 'e5' },
    e5: {
      text: 'It\'s a year\'s money. Not ours. It\'s never been ours. They\'d take it out of us, though.',
      options: [
        { text: 'I\'ll light it. I\'ll tell them it was me.', effect: (g) => { g.setFlag('broodEnd', 'led'); g.setStage(BR, 'field'); }, next: 'e7' },
        { text: 'Let me think.', next: 'e1' },
      ],
    },
    e6: {
      text: 'They might have to be. I\'m not going to stand here and say they\'re kittens. You\'d have to do it in front of Jem, or get him out first.',
      options: [
        { text: 'Get him out. I\'ll do it.', effect: (g) => { g.setFlag('broodEnd', 'killed'); g.setStage(BR, 'cull'); }, next: 'e8' },
        { text: 'Let me think.', next: 'e1' },
      ],
    },
    e7: { text: 'You\'ll tell them it was you. Hm. Take the lane out by the boiling house. I\'ll see the men are wetted down along this side.' },
    e8: { text: 'Jem! Out here. Now. No, now.' },
    f1: { text: (g) => (end(g) === 'led' ? 'Go on, before I count what it\'s worth.' : 'He\'s behind the cookhouse. I\'ve told him not to listen. Get it done.') },
    z1: { text: 'They went down it in a line. The big ones either side and the little ones in the middle. I\'ve seen worse families.' },
    z2: { text: 'The roofs are clear. You did what you said. Jem isn\'t speaking to me, and he\'s right, and I\'d let you do it again. That\'s how it is.' },
  },
};

// ================================================================ Jem, Baptiste, Vlam

const jem: DialogueTree = {
  start: (g) => (st(g) === 'done' || st(g) === 'lit' ? (end(g) === 'led' ? 'z1' : 'z2') : 'j1'),
  nodes: {
    j1: { text: 'Ssh. They\'ve only just gone off.', next: 'j2' },
    j2: { text: 'That one\'s Treacle. That\'s Burnt. The one with his head in the bucket is Aldert, because he looks like Mr Vlam.', next: 'j3' },
    j3: {
      text: 'They were cold. They came right up to the coppers and lay down. They were shaking.',
      options: [
        { text: 'What have you been giving them?', next: 'j4' },
        { text: 'You need to go outside, Jem.', next: 'j5' },
      ],
    },
    j4: { text: 'Molasses. The black end of it that nobody wants. Baptiste said I could.', next: 'j3' },
    j5: { text: 'Aunt Celie said that. She said it from the door, though. She didn\'t come in and make me.', effect: (g) => { if (st(g) === 'house') g.setStage(BR, 'choose'); } },
    z1: { text: 'Treacle looked back. She did. Baptiste saw it as well.' },
    z2: { text: 'I don\'t want to talk to you.' },
  },
};
const baptiste: DialogueTree = {
  start: () => 'b1',
  nodes: {
    b1: { text: (g) => (st(g) === 'done' ? 'I let the fires go out. First time in thirty-one years. You can hear the birds.' : 'I\'ve kept this line of fires going thirty-one years. Never had anybody lie down in front of it and sigh before.'), next: 'b2' },
    b2: { text: 'The floor\'s warm with the fires out, now. It never used to be. And look at the cane. I cut that field in October.' },
  },
};
const vlam: DialogueTree = {
  start: (g) => strikeVlamStart(g) ?? (st(g) === 'done' ? (end(g) === 'led' ? 'z1' : 'z2') : 'v1'),
  nodes: {
    ...STRIKE_VLAM,
    v1: { text: 'Aldert Vlam, crop agent. I\'ve written to the owners for instructions, and the owners turn out to be somebody else since Tuesday.', next: 'v2' },
    v2: {
      text: 'There are three animals in there worth less than nothing, sitting on eleven hundred marks of boiling plant. I\'d like them dead by supper.',
      options: [
        { text: 'Who are the owners now?', next: 'v3' },
        { text: 'Have you been in to look at them?', next: 'v4' },
        { text: 'I\'ll talk to Celie.', next: 'v5' },
      ],
    },
    v3: { text: 'Harrowgate. It came with the Hill. One line, on the second page, under "sundry". Four plantations.', next: 'v2' },
    v4: { text: 'I put my head in. One of them has been given my name. I don\'t know what I\'ve done to that boy.', next: 'v2' },
    v5: { text: 'Do. She doesn\'t like me either, but she does it to my face.' },
    z1: { text: 'I\'ve put it down as lightning. I\'ve never put anything down as lightning before. I had to have a sit.' },
    z2: { text: 'Thank you. That\'s the crop safe. Now all I need is somebody to cut it, and not one of them has picked up a blade since.' },
  },
};

// ================================================================ The quest

const inside = (g: GameApi) => st(g) === 'house' || st(g) === 'choose';
const small = (g: GameApi) => ['row', 'roofs', 'house', 'choose', 'field'].includes(st(g) as string);

const QUESTS: Record<string, QuestDef> = {
  [BR]: {
    id: BR, name: 'The Brood', story: { chapter: 63, title: 'The Brood', act: ACT }, next: ['storyCamp7', 'ring'],
    notes: (g, s) => {
      if (s === 'row') return 'The Old Mother flew south from Ambry, and her brood after her. The Cane Coast road runs that way from the south gate. The first people on it are at the Long Row, a cutters\' settlement.';
      if (s === 'roofs') return 'The young dragons came down in the cane, because the ground is warm. Three of them are on the Long Row\'s roofs.';
      if (s === 'house') return 'The brood won\'t leave the Long Row. Celie Roy says the reason is in the boiling house, at the bottom of the street.';
      if (s === 'choose') return 'Three small ones are asleep round the coppers in the boiling house, and the big ones won\'t go without them. Aldert Vlam wants them killed before the crop is lost. Celie Roy is waiting to hear what I think.';
      if (s === 'field') return 'The brood go where it\'s warm. If the far field burns, they\'ll follow it south. It\'s the best of the year\'s cane.';
      if (s === 'lit') return 'The far field is burning. The brood have felt it.';
      if (s === 'cull') return 'I told Celie I would kill the three in the boiling house. She has taken Jem away.';
      return end(g) === 'led' ? 'I burned the far field, and the brood went south down the line of it, the small ones in the middle. The cane belongs to Hilda now, and so do the people who cut it. They have stopped cutting.' : 'I killed the three small ones in the boiling house. The big ones went. The crop is safe, and nobody will cut it. The cane belongs to Hilda now.';
    },
    objectives: (g, s) => {
      if (s === 'row') return [{ text: 'Go south down the Cane Coast road to the Long Row', marker: 'a14_celie' }];
      if (s === 'roofs') return [{ text: `Drive the brood off the roofs (${Math.min(ROOFS, killed(g, 'a14Brood'))}/${ROOFS})` }];
      if (s === 'house') return [{ text: 'Go into the boiling house, and talk to the boy', marker: 'a14_jem' }];
      if (s === 'choose') return [{ text: 'Talk to Celie Roy', marker: 'a14_celie' }];
      if (s === 'field') return [{ text: 'Light the far field', marker: 'a14Field' }];
      if (s === 'lit') return [{ text: 'Watch from the lane by the far field', marker: 'a14Field' }];
      if (s === 'cull') return [{ text: `Kill the small ones in the boiling house (${Math.min(3, killed(g, 'a14Small'))}/3)`, marker: 'a14House' }];
      return [];
    },
    marks: (_g, s): Marks => (s === 'row' || s === 'choose' ? { a14_celie: '?' } : s === 'house' ? { a14_jem: '?' } : {}),
    advance: (g, s) => (s === 'roofs' && killed(g, 'a14Brood') >= ROOFS ? 'house' : s === 'cull' && killed(g, 'a14Small') >= 3 ? 'done' : null),
    walk: {
      cast: ['a14_celie', 'a14_jem', 'a14_baptiste', 'a14_vlam'],
      auto: { roofs: 'house', cull: 'done', lit: 'done' },
      from: { quests: { storyCamp6: 'done', storyStair: 'done', storyLight: 'done', storyLanding: 'done', storyCrossingRoll: 'done', storyLetterCredit: 'done', storyWarmGround: 'done', storyWardens: 'done', storySallowWood: 'done', storyWoodRemembers: 'done', storyHildaAmbry: 'done', [BR]: 'row' }, flags: { stairCarried: 'piet', sallowWord: 'spoken', hildaAmbry: 'stood' } },
    },
  },
};

const here = (g: GameApi) => !!st(g);

export const ACT_SEVEN_H: RegionContent = {
  id: 'actSevenH',
  npcs: [
    npc('a14_celie', 'Celie Roy', 'Speaks for the cutters', CELIE, rowAt(6, 2.4), rowAt(0, 0), here),
    npc('a14_vlam', 'Aldert Vlam', 'Crop agent', VLAM, rowAt(52, 5), BOIL_DOOR, here),
    npc('a14_jem', 'Jem Roy', 'Celie\'s nephew', JEM, rowAt(BOIL.a - 1, 1.5), NEST[1], (g) => inside(g) || st(g) === 'roofs' || st(g) === 'row' || st(g) === 'field', 'idle', FLOOR),
    npc('a14_jem_out', 'Jem Roy', 'Celie\'s nephew', JEM, rowAt(8, -7), rowAt(8, 0), (g) => st(g) === 'cull' || st(g) === 'lit' || st(g) === 'done', 'idle', FLOOR),
    npc('a14_baptiste', 'Old Baptiste', 'Tends the coppers', BAPT, rowAt(BOIL.a - 3, -5), NEST[0], here, 'idle', FLOOR),
  ],
  dialogue: { a14_celie: celie, a14_jem: jem, a14_jem_out: jem, a14_baptiste: baptiste, a14_vlam: vlam },
  quests: QUESTS,
  spawns: [
    { land: 'serra', tag: 'a14Brood', type: 'brood', at: [[rowAt(18, 0).x, rowAt(18, 0).z], [rowAt(30, 1).x, rowAt(30, 1).z], [rowAt(42, -1).x, rowAt(42, -1).z]], when: (g) => st(g) === 'roofs' },
    { land: 'serra', tag: 'a14Small', type: 'broodling', at: NEST.map((p) => [p.x, p.z] as [number, number]), when: (g) => st(g) === 'cull' },
  ],
  scenes: [
    {
      // The street, with three of them on the roofs
      id: 'a14Row', land: 'serra', at: [rowAt(2, 0).x, rowAt(2, 0).z], r: 22, when: (g) => st(g) === 'row',
      beats: [
        { who: 'comp', say: (g) => compSays(g, { wenna: 'There are people in that ditch. Lying down. No, they\'re all right. They\'re asleep.', ottilie: 'That cane was cut this autumn. Look at the stubble under it. It shouldn\'t be over my knee.', tam: 'I know this smell. I spent a winter on this coast. We don\'t talk about it.', ned: 'It smells like toffee! The whole place smells like toffee! Oh. Oh no.', fdave: 'That\'s burnt sugar. Never did like it. Gets in your beard.', daejon: 'My mother\'s people were sent here. I\'ve never been. I thought it\'d look different.', disa: 'So this is where it comes from. I put three of it in my coffee.', wend: 'The ground\'s wrong here as well. Take your boot off. You\'ll feel it.' }) },
      ],
    },
    {
      // In the boiling house: them, round the coppers
      id: 'a14House', land: 'serra', at: [HOUSE.x, HOUSE.z], r: 7, when: (g) => st(g) === 'house',
      beats: [
        { who: 'a14_baptiste', face: 'you', anim: 'talk', say: 'Mind the tail.' },
        { who: 'comp', say: (g) => compSays(g, { wenna: 'They\'re babies. Oh, for pity\'s sake. They\'re only babies.', ottilie: 'They\'re about the size of a calf. The big ones must be, what, two years old? Three?', tam: 'Don\'t name them. He\'s named them, hasn\'t he.', ned: 'Can I stroke one? I\'m going to stroke one.', fdave: 'Same as pups round a stove, that is.', daejon: 'That changes it. I wish it didn\'t.', disa: 'I came in here ready to be horrible.', wend: 'She left them where it was warm. She\'ll have thought they\'d be safe.' }) },
      ],
    },
    {
      // The far field going up, and them going down it
      id: 'a14Led', land: 'serra', at: [FAR_FIELD.x, FAR_FIELD.z], r: 40, when: (g) => st(g) === 'lit',
      beats: [
        { who: 'a14_vlam', face: [FAR_FIELD.x, FAR_FIELD.z], anim: 'talk', say: 'That\'s the far field! That\'s the far field!', wait: 3 },
        { who: 'a14_celie', face: [FAR_FIELD.x, FAR_FIELD.z], anim: 'idle', say: 'Here they come. Get out of the lane. Let them by.', wait: 4, effect: (g) => g.dragonOver?.() },
        { who: 'comp', say: (g) => compSays(g, { wenna: 'Look at them go. The big ones are walking, so the little ones can keep up.', ottilie: 'They\'re in a line. They know how to be in a line.', tam: 'That\'s a year of somebody\'s money. Prettiest thing I ever saw burn.', ned: 'Bye, Treacle!', fdave: 'There they go. Off home, wherever that is.', daejon: 'Two hundred years, and nobody ever lit it. I don\'t know why I\'m smiling.', disa: 'I\'ve paid to see worse shows than that.', wend: 'That was well done. I\'ll tell them so, at the ring.' }) },
        { who: 'a14_celie', face: 'you', anim: 'talk', say: 'Well. That\'s that. I\'ll have to go and be sorry about it in front of Mr Vlam.', effect: (g) => g.setStage(BR, 'done') },
      ],
    },
  ],
  readables: {
    a14Tally: {
      title: 'The Long Row: the tally board',
      body: (g) => `A board by the cookhouse, ruled in chalk. A name on each line, and strokes after it for the loads cut.

ROY C.   ROY J. (HALF)   BAPTISTE   OKAFOR   PINTO   THE TWO MARIAS   LAMBRECHT

Forty-one names, down to the bottom of the board. The strokes go along in fives as far as the ninth of the month. After that there aren't any.

Somebody has written across the empty part:

GROUND'S HOT. CANE'S BACK UP BY MORNING. WHAT ARE WE CUTTING IT FOR
${st(g) === 'done' ? '\nAnd under it, today, in a different hand:\n\nASK HER' : ''}`,
    },
  },
  things: [
    { land: 'serra', id: 'a14Tally', x: rowAt(8, -4.5).x, z: rowAt(8, -4.5).z, label: 'Read the tally board', radius: 1.8, read: 'a14Tally', when: here },
    { land: 'serra', id: 'a14House', x: BOIL_DOOR.x, z: BOIL_DOOR.z, label: '', radius: 0, when: (g) => st(g) === 'cull' },
    {
      land: 'serra', id: 'a14Field', x: FAR_FIELD.x, z: FAR_FIELD.z, label: 'Light the cane', radius: 2.4, when: (g) => st(g) === 'field',
      use: (g) => { g.setStage(BR, 'lit'); g.toast('The dry trash at the foot of the cane catches first. Then the whole field goes up at once, with a noise like a sheet tearing.'); },
    },
  ],
  pieces: [
    { id: 'a14Board', kind: 'sign', x: rowAt(8, -5.2).x, z: rowAt(8, -5.2).z, ry: Math.PI / 2, small: true, words: ['TALLY'], when: here },
    ...NEST.map((p, i) => ({ id: 'a14Nest' + i, kind: 'pup' as const, x: p.x, z: p.z, ry: [0.6, 2.2, -1.1][i], when: small })),
    ...[0, 1, 2, 3, 4].map((i) => ({ id: 'a14Fire' + i, kind: 'blaze' as const, x: FAR_FIELD.x - 6 + i * 4, z: FAR_FIELD.z + 6 + (i % 2) * 3, len: 4, when: (g: GameApi) => st(g) === 'lit' })),
  ],
};
