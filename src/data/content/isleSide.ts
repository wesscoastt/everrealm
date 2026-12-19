import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, hook, killed, type Marks } from './kit';
import type { RegionContent } from './types';

// The isles' side stories.
//
// isJowan, STANDING STILL (Kerra Rowse, the Staithe Inn, Gillsby): her son Jowan had the cough in the
// spring and walked into the caps, the way the greyed do. She leaves a plate at the wood's edge every
// night. He's standing in a clearing inland, grey to the elbows but not to the face. Reek smoke breaks
// the Grey down: Doctor Hale proved it. Bryony Kitto gives you a bundle from the reek-house; you burn it
// upwind of him, and he coughs grey dust and sits down. 'find' -> 'reek' -> 'burn' -> 'wenna' -> done.
// He doesn't remember the summer. Choice isJowan = 'told' (Kerra tells him) | 'ill' (he was ill abed).
// Rewritten 2026-12-12 (side quest bar): Jowan isn't just standing. At his feet lies Senna Paull, greyed to the hair,
// who walked into the caps the week before he did; he went in after her, and he's standing between her and the wood.
// When the reek breaks his Grey he carries her home. Hale has her, and she doesn't wake. Kerra's question is now
// what to tell him about Senna: the truth, or that she's mending (the flags keep their meaning: honest or kind).
//
// isCog, THE WHEEL'S COG (Ebrel Rundle, the Wheelhouse, Brasswick): old Hedra Penhallow of the Wheel lost
// her cog badge on the slope, and the brass mites strip anything bright. They hoard what they take in a
// cleft above the town. Thin them, find the hoard, bring the cog back. Only after the Escapement: Hedra
// was the first hand up when the Wheel voted you its badge. 'mites' -> 'hoard' -> 'ebrel' -> done.
// Rewritten 2026-12-12 (side quest bar): no mite count; straight to the hoard, where the cog lies on top, not
// stripped. Take it to Hedra herself ('hedra'): she didn't lose it. She threw it off the slope the night the Wheel
// voted four to three to send for a mainlander; she was one of the three. Press her to sit again (isCogSeat =
// 'hedra') or carry her word to Ebrel that her seat should go to Kenver Sowden ('kenver'). Ebrel's last line reads it.

const JOWAN = 'isJowan', COG = 'isCog';
/** Jowan's clearing, inland of Gillsby Staithe among the caps; and where he sits once he's home. */
const CLEARING: [number, number] = [2580.5, 1640.5], HOME: [number, number] = [2509.5, 1650.5];
/** The brass mites' hoard: a cleft on the Kiln's lower slope, above Brasswick. */
const HOARD: [number, number] = [2560.5, -640.5];
const BW = { x: 2392, z: -556 };
/** Hedra Penhallow, on the bench outside the Wheelhouse. */
const HEDRA: [number, number] = [BW.x + 12.5, BW.z - 8.5];

const items: ItemDef[] = [
  { id: 'hedra_cog', name: 'Hedra Penhallow\'s cog', kind: 'quest', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'bar', a: '#c8a050', b: '#7a5a20' }, desc: 'A brass cog the size of a thumbnail, on a pin. Seven teeth, one worn smooth by a thumb over eighty years.' },
];

const npcs: NpcDef[] = [
  {
    id: 'is_hedra', name: 'Hedra Penhallow', title: 'The Wheel',
    look: { skin: '#c89a78', eyes: '#4a3a2a', height: 0.84, build: 1.3, hair: '#ecebe6', hairStyle: 4, tunic: '#3a3e4a', trim: '#d8b050', trousers: '#2e2a24', boots: '#1e1a16', cape: '#2a2e3a', lashes: true, age: 1 },
    schedule: [{ from: 0, to: 24, at: HEDRA, face: [HEDRA[0], HEDRA[1] + 4], anim: 'seated' }],
    barks: ['Eighty years.', 'Let it out slow. We said it. Did we mean it?'],
    when: (g: GameApi) => at(g, 'kellEscapement') === 'done',
  },
  {
    // Before he's found: standing still among the caps, grey to the elbows
    land: 'counties', id: 'jowan_still', name: 'Jowan Rowse', title: 'Standing still',
    look: { skin: '#a8aaa4', hair: '#5a5a54', hairStyle: 3, eyes: '#4a4a48', tunic: '#6a6a64', trim: '#8a8a84', trousers: '#4a4a44', boots: '#3a3a34', build: 0.95, age: 0.2 },
    schedule: [{ from: 0, to: 24, at: CLEARING, face: [CLEARING[0] - 10, CLEARING[1]], anim: 'idle' }],
    barks: ['Warm. It\'s warm in here.', 'Mum? Is that you?'],
    when: (g: GameApi) => !at(g, JOWAN) || at(g, JOWAN) === 'find' || at(g, JOWAN) === 'reek' || at(g, JOWAN) === 'burn',
  },
  {
    // After: home at the inn, by the fire, wrapped in a blanket and eating
    land: 'counties', id: 'jowan', name: 'Jowan Rowse', title: 'Home',
    look: { skin: '#d8b090', hair: '#5a3a24', hairStyle: 3, eyes: '#4a3a24', tunic: '#5a6a4a', trim: '#c8b070', trousers: '#3a3430', boots: '#2a1e14', build: 0.95, age: 0.2 },
    schedule: [{ from: 0, to: 24, at: HOME, face: [HOME[0] - 2, HOME[1]], anim: 'idle' }],
    barks: ['Mum says I was ill. I don\'t remember being ill.'],
    when: (g: GameApi) => at(g, JOWAN) === 'wenna' || at(g, JOWAN) === 'done',
  },
];

// ---------------------------------------------------------------- Standing Still
const wennaNodes: Record<string, DNode> = {
  jw1: {
    text: 'My Jowan had the cough in the spring. Then the grey on his hands. Then he walked into the caps, the way they do.',
    options: [{ text: 'I\'m sorry.', next: 'jw2' }],
  },
  jw2: {
    text: 'I leave a plate at the wood\'s edge every night. In the morning it\'s cold and full. Would you look for him? I can\'t. I\'d stand there with him.',
    options: [{ text: 'I\'ll look.', effect: (g) => g.setStage(JOWAN, 'find') }, { text: 'What have you got?', effect: (g) => g.openShop('wenna_rowse') }, { text: 'Not now.' }],
  },
  jwWait: { text: (g) => (at(g, JOWAN) === 'find' ? 'Inland, east of the staithe. He liked the clearing where the lantern caps grow.' : 'Bryony has the reek. Doctor Hale says it breaks the Grey. Please.'), options: [{ text: 'What have you got?', effect: (g) => g.openShop('wenna_rowse') }, { text: 'Going.' }] },
  jwBack: {
    text: 'He came in carrying the Paull girl, and laid her on my bed, and asked for his supper. He doesn\'t remember the summer. He remembers going in after her.',
    options: [{ text: 'He went in after Senna?', next: 'jwBack1b' }],
  },
  jwBack1b: {
    text: 'She went into the caps a week before him. I never knew he followed her. Doctor Hale has her now. She doesn\'t wake.',
    options: [{ text: 'What does he know?', next: 'jwBack2' }],
  },
  jwBack2: {
    text: 'He keeps asking if Senna\'s all right. What do I tell him?',
    options: [
      { text: 'The truth. She may not wake, and he should be there if she does.', next: 'jwTold' },
      { text: 'That she\'s mending, and he\'s to get his strength back first.', next: 'jwIll' },
    ],
  },
  jwTold: {
    text: 'Then I\'ll tell him tonight, by the fire. He\'ll go and sit by her. Stand, I expect. He\'s good at it. Here. It\'s everything in the till.',
    options: [{ text: 'Keep the plate by the door.', effect: (g) => { g.addMarks(160); g.setFlag('isJowan', 'told'); g.setStage(JOWAN, 'done'); } }],
  },
  jwIll: {
    text: 'Mending. Half the staithe will tell him different by Sunday, but he can have this week to eat in. Here. It\'s everything in the till, and it\'s not enough.',
    options: [{ text: 'He\'s home. That\'s enough.', effect: (g) => { g.addMarks(160); g.setFlag('isJowan', 'ill'); g.setStage(JOWAN, 'done'); } }],
  },
};

const bryonyNodes: Record<string, DNode> = {
  jb1: {
    text: 'Kerra\'s boy. Standing, you say, not sitting. Grey to the elbows. Then there\'s time. Take this, and light it upwind of him, close.',
    options: [{ text: 'What will it do?', next: 'jb2' }],
  },
  jb2: {
    text: 'Make him cough. Make him sick. The doctor says the smoke breaks it down. I say it\'s what we did for three hundred years, before she said so.',
    options: [{ text: 'Thank you, Bryony.', effect: (g) => { g.give('reek_bundle'); g.setStage(JOWAN, 'burn'); } }],
  },
};

// ---------------------------------------------------------------- The Wheel's Cog
const ebrelNodes: Record<string, DNode> = {
  cg1: {
    text: 'The mountain\'s quiet, so the Wheel has a smaller trouble. Hedra Penhallow\'s sat on it eighty years, and she\'s lost her cog on the slope.',
    options: [{ text: 'Can\'t the Wheel give her another?', next: 'cg2' }],
  },
  cg2: {
    text: 'Seven cogs. Seven seats. There isn\'t another. The mites strip anything bright off the slope and hoard it in a cleft above the town.',
    options: [{ text: 'I\'ll get it back.', effect: (g) => g.setStage(COG, 'hoard') }, { text: 'Not my business.' }],
  },
  cgWait: {
    text: (g) => (at(g, COG) === 'hedra' ? 'You found it? Then take it to her yourself. She\'s on the bench outside. She\'s been on that bench since the vote.' : 'The hoard\'s in a cleft above the town, west along the slope. Everything bright on Kell ends up there. Mind the mites.'),
    options: [{ text: 'Going.' }],
  },
  cgBack: {
    text: (g) => (g.flag('isCogSeat') === 'kenver' ? 'The Sowden boy. On the Wheel. At his age.' : 'She\'ll sit tomorrow. She came in this afternoon and sat in her chair to see if it still fit.'),
    options: [{ text: 'She was one of the three.', next: 'cgBack2' }],
  },
  cgBack2: {
    text: (g) => (g.flag('isCogSeat') === 'kenver' ? 'I know. She voted no, and then she voted you the badge first. Seven cogs, seven seats. Kenver sits Lady Day.' : 'I know. She voted no, and then she voted you the badge first, before I\'d finished asking. That\'s Hedra.'),
    effect: (g) => { g.addMarks(220); g.setStage(COG, 'done'); },
  },
};

const hedraNodes: Record<string, DNode> = {
  hd1: { speaker: 'narrator', text: 'She doesn\'t take the cog when you hold it out. She looks at it on your palm, and at you.', next: 'hd2' },
  hd2: { text: 'I didn\'t lose it. I threw it. Off the slope, the night the Wheel voted to send for a mainlander. Four to three. I was one of the three.', next: 'hd3' },
  hd3: { text: 'Eighty years we let it out slow. Then we couldn\'t mend our own mountain, and we sent for you. I couldn\'t sit at a table that had done that.', next: 'hd4' },
  hd4: { text: 'And then you mended it, and I put my hand up for your badge before Ebrel finished. I\'m old. I\'m allowed to be two things.', next: 'hd5' },
  hd5: {
    text: 'Take it to Ebrel. Tell her to give my seat to the Sowden boy. He\'s learned the one thing the Wheel is for.',
    options: [
      { text: 'Put it on yourself, Hedra. The Wheel needs the one who voted no.', moral: { id: 'isCogSeat:hedra', tr: { loyalty: 2, courage: 1 }, npc: { is_hedra: 15 } }, effect: (g) => { g.take('hedra_cog'); g.setFlag('isCogSeat', 'hedra'); g.setStage(COG, 'ebrel'); }, next: 'hdH' },
      { text: 'I\'ll tell her. Kenver gets your seat.', moral: { id: 'isCogSeat:kenver', tr: { compassion: 1, honesty: 1 }, npc: { is_hedra: 5, kenver: 15 } }, effect: (g) => { g.setFlag('isCogSeat', 'kenver'); g.setStage(COG, 'ebrel'); }, next: 'hdK' },
    ],
  },
  hdH: { speaker: 'narrator', text: 'She takes it off your palm and pins it on, crooked, and doesn\'t straighten it. "Tell Ebrel I\'ll be in tomorrow. Tell her I\'ll vote no on something."' },
  hdK: { text: 'Good. Give him the cog with the worn tooth. Let him wear another tooth smooth. It\'ll take him eighty years. Kilnfolk have them.' },
  hdAfter: { text: (g) => (g.flag('isCogSeat') === 'kenver' ? 'The Sowden boy votes slow. Good. He reads everything first. Better.' : 'I voted no on the new bell-rope. Ebrel was furious. Best day I\'ve had in a year.') },
};

const quests: Record<string, QuestDef> = {
  [JOWAN]: {
    id: JOWAN, name: 'Standing Still', region: 'inkholm', depth: 'quest',
    notes: (g, s) => {
      if (s === 'find') return 'Kerra Rowse\'s son Jowan had the cough in the spring and walked into the caps, the way the greyed do. She asked me to look for him, inland east of Gillsby Staithe.';
      if (s === 'reek') return 'Jowan is standing in a clearing among the lantern caps, grey to the elbows but not yet to the face, over a girl lying in the caps, grey to the hair. Reek smoke breaks the Grey down. Bryony Kitto keeps the reek-house.';
      if (s === 'burn') return 'Bryony gave me a bundle of reek. I\'m to light it upwind of Jowan, close.';
      if (s === 'wenna') return 'Jowan coughed the Grey out of himself and carried Senna Paull home. He went into the caps after her. Kerra will want to see me.';
      return g.flag('isJowan') === 'told' ? 'Kerra told Jowan the truth: Senna Paull may not wake. He sits by her at Doctor Hale\'s.' : 'Jowan thinks Senna Paull is mending. He can have the week.';
    },
    objectives: (_g, s) => (s === 'find' ? [{ text: 'Look for Jowan inland of Gillsby Staithe', marker: 'jowan_still' }]
      : s === 'reek' ? [{ text: 'Ask Bryony Kitto for reek', marker: 'bryony' }]
      : s === 'burn' ? [{ text: 'Burn the reek beside Jowan', marker: 'isReek' }]
      : s === 'wenna' ? [{ text: 'Go back to Kerra Rowse at the Staithe Inn', marker: 'wenna_rowse' }] : []),
    marks: (_g, s): Marks => (s === 'reek' ? { bryony: '?' } : s === 'wenna' ? { wenna_rowse: '?' } : {}),
    walk: { cast: ['wenna_rowse', 'bryony'], from: { quests: { inkPriory: 'done' } } },
  },
  [COG]: {
    id: COG, name: 'The Wheel\'s Cog', region: 'kell', depth: 'quest',
    notes: (g, s) => {
      if (s === 'hoard') return 'Hedra Penhallow of the Wheel lost her cog badge on the slope above Brasswick, and the brass mites hoard anything bright in a cleft above the town.';
      if (s === 'hedra') return 'Hedra\'s cog was lying on top of the hoard, not stripped. Ebrel says take it to Hedra myself, on the bench outside the Wheelhouse.';
      if (s === 'ebrel') return g.flag('isCogSeat') === 'kenver' ? 'Hedra threw her cog away the night the Wheel voted to send for me. She wants her seat to go to Kenver Sowden. Ebrel should hear it.' : 'Hedra threw her cog away the night the Wheel voted to send for me. I talked her into wearing it again. Ebrel should hear it.';
      return g.flag('isCogSeat') === 'kenver' ? 'Hedra Penhallow gave her seat on the Wheel to Kenver Sowden. She voted no on sending for me, and then voted me the badge first.' : 'Hedra Penhallow sits on the Wheel again. She voted no on sending for me, and then voted me the badge first.';
    },
    objectives: (g, s) => (s === 'hoard' ? [{ text: 'Search the mites\' hoard above Brasswick', marker: 'isHoard' }]
      : s === 'hedra' ? [{ text: 'Take the cog to Hedra Penhallow outside the Wheelhouse', marker: 'is_hedra' }]
      : s === 'ebrel' ? [{ text: 'Tell Ebrel Rundle', marker: 'ebrel' }] : []),
    advance: (_g, s) => (s === 'mites' ? 'hoard' : null),
    marks: (_g, s): Marks => (s === 'ebrel' ? { ebrel: '?' } : s === 'hedra' ? { is_hedra: '?' } : {}),
    walk: { cast: ['ebrel', 'is_hedra'], from: { quests: { kellEscapement: 'done' } } },
  },
};

const dialogue: Record<string, DialogueTree> = {
  is_hedra: {
    start: (g) => (at(g, COG) === 'hedra' ? 'hd1' : at(g, COG) === 'done' || at(g, COG) === 'ebrel' ? 'hdAfter' : 'hd0'),
    nodes: { hd0: { text: 'Hedra Penhallow. I sit on the Wheel. Sat. I\'m sitting on a bench at the moment, as you see.' }, ...hedraNodes },
  },
  jowan_still: {
    start: () => 'still',
    nodes: {
      still: {
        text: 'He doesn\'t turn. The grey has him to the elbows and his breath comes slow and even, like a sleeper\'s. His lips move. "It\'s warm here. Tell Mum I\'m warm."',
        options: [{ text: 'Step back.' }],
      },
    },
  },
  jowan: {
    start: () => 'home',
    nodes: {
      home: {
        text: (g) => (g.flag('isJowan') === 'told' ? 'Senna moved her hand yesterday. Doctor Hale says it means nothing. I was there. It meant something.' : 'Mum says Senna\'s mending. Mum\'s a bad liar. I remember the spring, then going in after her, then the fire.'),
        options: [
          { text: 'How do you feel?', next: 'feel' },
          { text: 'Look after her.' },
        ],
      },
      feel: {
        text: 'Hungry. Always hungry. And I can\'t go near the caps, even the little ones on the woodpile. They smell like somewhere I\'ve been.',
        options: [{ text: 'Stay out of the wood for a while.' }],
      },
    },
  },
};

export const ISLE_SIDE_CONTENT: RegionContent = {
  id: 'isleSide', items, npcs, quests, dialogue,
  things: [
    {
      id: 'isJowanFound', x: CLEARING[0] - 1.5, z: CLEARING[1], label: 'Look at the grey man', radius: 3,
      when: (g: GameApi) => at(g, JOWAN) === 'find',
      use: (g: GameApi) => { g.setStage(JOWAN, 'reek'); g.toast('A young man in a fisherman\'s jersey, standing still, grey to the elbows. His face is still his own. At his feet a girl lies curled in the caps, grey to the hair. He is standing between her and the wood.'); },
    },
    {
      id: 'isReek', x: CLEARING[0] - 1.5, z: CLEARING[1], label: 'Light the reek upwind of him', radius: 3,
      when: (g: GameApi) => at(g, JOWAN) === 'burn' && g.count('reek_bundle') > 0,
      use: (g: GameApi) => { g.take('reek_bundle'); g.setStage(JOWAN, 'wenna'); g.toast('He coughs up grey dust like flour from a sack, sits down in the caps and says, "Mum?" Then he looks down. "Senna." The girl doesn\'t stir. He picks her up and carries her home.'); },
    },
    {
      id: 'isHoard', x: HOARD[0], z: HOARD[1], label: 'Search the mites\' hoard', radius: 3,
      when: (g: GameApi) => at(g, COG) === 'hoard',
      use: (g: GameApi) => { if (!g.give('hedra_cog')) return; g.setStage(COG, 'hedra'); g.toast('Buckles, spoons, a coffee pot, nine thimbles, a doorknob, every one stripped and gnawed. On top, not touched, a brass cog on a pin with one tooth worn smooth. Mites strip what they find. Nobody stripped this one. It came down from above, thrown.'); },
    },
  ],
  hooks: (D) => {
    // (steps aside while Short Weight wants Kerra's sealed weight, inkholmMore.ts: otherwise her own waiting line here won)
    hook(D, 'wenna_rowse', (g) => (at(g, 'inkPriory') !== 'done' || (at(g, 'inkScale') === 'weight' && at(g, JOWAN) !== 'wenna') ? undefined : !at(g, JOWAN) ? 'jw1' : at(g, JOWAN) === 'wenna' ? 'jwBack' : at(g, JOWAN) !== 'done' ? 'jwWait' : undefined), wennaNodes);
    hook(D, 'bryony', (g) => (at(g, JOWAN) === 'reek' ? 'jb1' : undefined), bryonyNodes);
    hook(D, 'ebrel', (g) => (at(g, 'kellEscapement') !== 'done' ? undefined : !at(g, COG) ? 'cg1' : at(g, COG) === 'ebrel' ? 'cgBack' : at(g, COG) !== 'done' ? 'cgWait' : undefined), ebrelNodes);
  },
};
