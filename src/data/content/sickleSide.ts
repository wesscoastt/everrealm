import type { DialogueTree, DNode, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { addOption, at, hook, killed, type Marks } from './kit';
import type { RegionContent } from './types';
import { GLIMMER, HOOKNESS, SNOWBARROWS, STEAM_WELLS } from '../sickle';

// The Sickle's side stories (the island, its town and its main story: data/content/sickle.ts). Each one
// starts small and turns into something:
//
// sickleAlf, IRON FOR ALF (Bram Ellery): his brother Alf went through the ice off the west horn two winters
//   ago with his harpoon in his hand. Bram has seen a wight on the horn carrying iron. 'find' (the wight on
//   the west horn shore) -> 'iron' (take the harpoon from the ice) -> 'bram' -> done. Choice alfIron =
//   'bram' (Bram throws his brother's iron again) | 'cairn' (it stays on a cairn on the horn, with Alf).
// sickleIce, PAST THE RED FLAGS (Elsie Fenwick): her cousin Pip has gone out past the flags to the deep hole
//   where the big char are, and there's a bear on the ice. 'pip' (pull him out) -> 'bear' (the ice bear) ->
//   'elsie' -> done. Choice pipTold = 'annis' (Pip's barred from the ice; Elsie forgives you slowly) |
//   'quiet' (Elsie owes you, and shows you the char hole).
// sickleOil, SHORT MEASURE (Robin Grice): Robin's casks from the try-works come up two gallons short. One
//   cask in the yard sounds wrong; Tobias Gunn, the foreman, is drawing off oil for the Kittiwake, Mara
//   Coyle's boat out of Saltpenny. 'casks' -> 'tobias' -> 'robin' -> done. Choice oilTold = 'annis'
//   (Tobias is put on the next boat south) | 'square' (he pays Robin back and stays, and owes you).
// sickleMeg, GREY MEG (Annis Kettlewell): the town's dogs go missing in the night; the tracks go up to the
//   Glimmer, the ice cave in the north-east fells. 'meg' (Grey Meg, at the bottom) -> 'annis' -> done.
// sickleNames, THE NAMES ON THE STONES (Ida Coulter): the five Snowbarrows have marks on their kerbs nobody
//   reads any more. 'stones' (read all five) -> 'ida' -> done: they're the Westhorn ringers' graves, all but
//   the last one's. The ringer who isn't there is Ebba Lind.
// sickleWells, WARM WATER (Ida Coulter): the Grice boy has the lung fever; the old remedy is water from the
//   Steam Wells, carried down hot. 'wells' -> 'ida' -> done.
//
// Rewritten 2026-12-12 (side quest bar):
// - Alf: the wight wears Bram's smock. It was Bram's turn on the ice; Alf took it for him. Bram has a line after.
// - Ice: Pip wasn't past the flags. Elsie moved them out past her char hole, onto day-old ice. pipTold 'annis' now
//   means Elsie answers to Annis; 'quiet' means she moves them back tonight. Annis has a word on it after.
// - Oil: Tobias pays his debt once (oilPaid) if you squared it; Annis has a word if you told her.
// - Meg: the missing dogs are alive in the Glimmer with her. At the mouth, her collar: Meg, Annis's father's lead
//   bitch, who went up the fell after him the night he didn't come down ('collar' stage).
// - Names: by Brand Lind's barrow, a sixth kerb with a bell half-cut: Ida's mother, Ebba's sister, died before she
//   finished it. Finish it or leave it (namesStone = 'cut' | 'left').
// - Wells: Ida tells you the water won't turn the fever; it's for Robin's hands. Tell him or don't
//   (wellsTold = 'truth' | 'water'); Robin has a line after.

const H = HOOKNESS;
const ALF = 'sickleAlf', ICE = 'sickleIce', OIL = 'sickleOil', MEG = 'sickleMeg', NAMES = 'sickleNames', WELLS = 'sickleWells';
/** Where Alf's wight walks, on the west horn's inner shore. */
const ALF_AT: [number, number] = [2715.5, -1495.5];
/** Pip, out on the bay ice past the flags; the bear comes down the shore behind him. */
const PIP_AT: [number, number] = [3256.5, -1578.5];
const BEAR_AT: [number, number] = [3266.5, -1566.5];
/** The cask that sounds wrong, in the try-works yard. */
const CASK_AT: [number, number] = [H.x + 7.2, H.z + 12.1];
/** The five barrows' doorways (world/sites.ts buildSnowbarrows), and the ringer each is. */
const BARROWS: { at: [number, number]; ringer: string; mark: string }[] = [
  { at: [SNOWBARROWS.x - 12 + 0.5, SNOWBARROWS.z - 6 + 7.5], ringer: 'Aud', mark: 'a bell over three waves' },
  { at: [SNOWBARROWS.x + 8 + 0.5, SNOWBARROWS.z - 10 + 6.5], ringer: 'Hallvard', mark: 'a bell with a rope that runs off the stone' },
  { at: [SNOWBARROWS.x - 2 + 0.5, SNOWBARROWS.z + 10 + 8.5], ringer: 'Tora', mark: 'two bells, one of them cracked' },
  { at: [SNOWBARROWS.x + 16 + 0.5, SNOWBARROWS.z + 8 + 5.5], ringer: 'Ivo', mark: 'a bell and a boat under it' },
  { at: [SNOWBARROWS.x - 18 + 0.5, SNOWBARROWS.z + 12 + 5.5], ringer: 'Brand Lind', mark: 'a bell, and a child\'s hand pressed beside it' },
];
const read = (g: GameApi) => BARROWS.filter((_, i) => g.flag('sickleStone:' + i)).length;

const items: ItemDef[] = [
  { id: 'meg_collar', name: 'Meg\'s collar', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'ring', a: '#6a4a2a', b: '#c8a050' }, desc: 'Old sled-dog leather, worn thin at the buckle. A brass tag: "Kettlewell. Meg."' },
  { id: 'alfs_harpoon', name: 'Alf Ellery\'s harpoon', kind: 'quest', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'sword', a: '#8a9098', b: '#5a3a20' }, desc: 'Iron gone black with two winters in the ice. An A cut into the shaft, and under it, smaller, a B.' },
  { id: 'hot_water', name: 'Flask of well water', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'bag', a: '#c8e0e8', b: '#5a6a72' }, desc: 'From the Steam Wells, stoppered hot. It smells of iron and eggs, which Ida says is the good part.' },
  { id: 'char_hole_map', name: 'Elsie\'s char hole', kind: 'collectible', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'letter', a: '#e0e8f0', b: '#4a6a8a' }, desc: 'A scrap of sailcloth with the bay drawn on it in tar, a cross out past the red flags, and "DON\'T TELL PIP" underneath.' },
];

const npcs: NpcDef[] = [
  {
    id: 'pip_fenwick', name: 'Pip Fenwick', title: 'Elsie\'s cousin',
    look: { skin: '#f0cfb0', hair: '#c8a060', hairStyle: 0, eyes: '#4a6a7a', tunic: '#5a3a2a', trim: '#d8c090', trousers: '#3a3430', boots: '#2a1e14', hat: 'cap', hatColor: '#8a2a2a', build: 0.7, height: 0.8, age: 0.05 } as NpcDef['look'],
    schedule: [{ from: 0, to: 24, at: PIP_AT, face: [PIP_AT[0] - 3, PIP_AT[1]], anim: 'idle' }],
    barks: ['I wasn\'t past the flags. Much.'],
    when: (g) => at(g, ICE) === 'pip',
  },
  {
    id: 'tobias_gunn', name: 'Tobias Gunn', title: 'Foreman, the try-works',
    look: { skin: '#d8a888', hair: '#4a3a2a', hairStyle: 0, eyes: '#3a2a1a', beard: true, tunic: '#4a3a2a', trim: '#8a7a5a', trousers: '#3a3028', boots: '#2a1e14', apron: true, build: 1.2, age: 0.5 } as NpcDef['look'],
    schedule: [{ from: 0, to: 24, at: [H.x + 13.5, H.z + 10.5], face: [H.x + 13.5, H.z + 12.5], anim: 'idle' }],
    barks: ['Keep the fires up.', 'Mind the pots. They don\'t mind you.'],
    when: (g) => g.flag('oilTold') !== 'annis',
  },
];

const quests: Record<string, QuestDef> = {
  [ALF]: {
    id: ALF, name: 'Iron for Alf', region: 'sickle', depth: 'quest',
    notes: (g, s) => {
      if (s === 'find') return 'Bram Ellery\'s brother Alf went through the ice off the west horn two winters ago with his harpoon in his hand. Bram has seen a wight on the horn\'s shore carrying iron.';
      if (s === 'iron') return 'The wight on the horn is down. It wore a hookman\'s smock with a B stitched at the collar. Its iron is lying in the snow where it fell.';
      if (s === 'bram') return 'I have Alf\'s harpoon, his initial cut in the shaft. Bram is on the quay at Hookness.';
      return g.flag('alfIron') === 'cairn' ? 'Alf\'s iron is on a cairn on the west horn, with him. Bram goes up there sometimes.' : 'Bram throws his brother\'s iron now. He says it still flies straight.';
    },
    objectives: (g, s) => {
      if (s === 'find') return [{ text: `Find the wight with the harpoon on the west horn (${Math.min(1, killed(g, 'type:alfwight'))}/1)`, marker: 'alfIron' }];
      if (s === 'iron') return [{ text: 'Take the harpoon', marker: 'alfIron' }];
      if (s === 'bram') return [{ text: 'Bring Bram Ellery his brother\'s iron', marker: 'bram_ellery' }];
      return [];
    },
    advance: (g, s) => (s === 'find' && killed(g, 'type:alfwight') >= 1 ? 'iron' : null),
    marks: (_g, s): Marks => (s === 'bram' ? { bram_ellery: '?' } : {}),
    walk: { kill: { find: [['alfwight', 1]] }, cast: ['bram_ellery'] },
  },
  [ICE]: {
    id: ICE, name: 'Past the Red Flags', region: 'sickle', depth: 'quest',
    notes: (g, s) => {
      if (s === 'pip') return 'Elsie Fenwick\'s cousin Pip has gone out past the red flags on the bay, to the deep hole where the big char are. The ice there is a day old.';
      if (s === 'bear') return 'Pip went through, and I pulled him out. He wasn\'t past the flags: the flag by him was new-cut, moved out from an old hole fifty yards inshore. There\'s an ice bear coming down the shore.';
      if (s === 'elsie') return 'The bear\'s dead and Pip\'s back at the camp, alive. Somebody moved the red flags out onto the new ice. Elsie will want to know Pip\'s safe. I want to know who moved them.';
      return g.flag('pipTold') === 'annis' ? 'Elsie moved the flags out past her char hole. Annis has barred her from the bay for the winter.' : 'Elsie moved the flags out past her char hole, and moved them back that night. Nobody told Annis. Elsie gave me the hole.';
    },
    objectives: (g, s) => {
      if (s === 'pip') return [{ text: 'Find Pip on the bay ice', marker: 'pip_fenwick' }];
      if (s === 'bear') return [{ text: `Kill the ice bear (${Math.min(1, killed(g, 'type:shorebear'))}/1)` }];
      if (s === 'elsie') return [{ text: 'Tell Elsie Fenwick', marker: 'elsie_fenwick' }];
      return [];
    },
    advance: (g, s) => (s === 'bear' && killed(g, 'type:shorebear') >= 1 ? 'elsie' : null),
    marks: (_g, s): Marks => (s === 'elsie' ? { elsie_fenwick: '?' } : {}),
    walk: { kill: { bear: [['shorebear', 1]] }, cast: ['elsie_fenwick', 'pip_fenwick'] },
  },
  [OIL]: {
    id: OIL, name: 'Short Measure', region: 'sickle', depth: 'quest',
    notes: (g, s) => {
      if (s === 'casks') return 'Robin Grice\'s casks of oil from the try-works come up two gallons short, every one. The casks are filled in the try-works yard.';
      if (s === 'tobias') return 'One cask in the yard sounds wrong when you knock it: a false head, two gallons of space under it. Tobias Gunn, the foreman, fills them.';
      if (s === 'robin') return g.flag('oilTold') === 'annis' ? 'I\'ve told Annis about Tobias. Robin will want to know his casks are full again.' : 'Tobias will pay Robin back, gallon for gallon. Robin will want to know.';
      return g.flag('oilTold') === 'annis' ? 'Tobias Gunn went south on the next boat. The casks are full.' : 'Tobias paid Robin back and stays at the try-works. He owes me, and he knows it.';
    },
    objectives: (_g, s) => {
      if (s === 'casks') return [{ text: 'Look over the casks in the try-works yard', marker: 'sickleCask' }];
      if (s === 'tobias') return [{ text: 'Talk to Tobias Gunn', marker: 'tobias_gunn' }];
      if (s === 'robin') return [{ text: 'Tell Robin Grice', marker: 'robin_grice' }];
      return [];
    },
    marks: (_g, s): Marks => (s === 'tobias' ? { tobias_gunn: '?' } : s === 'robin' ? { robin_grice: '?' } : {}),
    walk: { cast: ['robin_grice', 'tobias_gunn', 'annis'] },
  },
  [MEG]: {
    id: MEG, name: 'Grey Meg', region: 'sickle', depth: 'quest',
    notes: (_g, s) => {
      if (s === 'meg') return 'Hookness\'s dogs go missing in the night, one a week. The tracks go up into the fells to the Glimmer, the ice cave to the north-east. Annis says it\'s a she-wolf the size of a pony, and the old men call her Grey Meg.';
      if (s === 'collar') return 'Grey Meg is dead. The town\'s dogs were down there with her, alive, and they\'ve bolted for home. Something by the cave mouth.';
      if (s === 'annis') return 'Grey Meg wore a dog\'s collar under the frost in her ruff, tagged "Kettlewell. Meg." Annis will want to hear it.';
      return 'Grey Meg was Annis\'s father\'s lead bitch, who went up the fell after him the night he didn\'t come down. The dogs sleep out again.';
    },
    objectives: (g, s) => {
      if (s === 'meg') return [{ text: `Kill Grey Meg in the Glimmer (${Math.min(1, killed(g, 'type:greymeg'))}/1)`, marker: 'glimmerMouth' }];
      if (s === 'collar') return [{ text: 'Look at what lies by the Glimmer\'s mouth', marker: 'megCollar' }];
      if (s === 'annis') return [{ text: 'Tell Annis Kettlewell', marker: 'annis' }];
      return [];
    },
    advance: (g, s) => (s === 'meg' && killed(g, 'type:greymeg') >= 1 ? 'collar' : null),
    marks: (_g, s): Marks => (s === 'annis' ? { annis: '?' } : {}),
    walk: { kill: { meg: [['greymeg', 1]] }, cast: ['annis'], from: { quests: { sickleBell: 'done' }, flags: { sickleBell: 'rung' } } },
  },
  [NAMES]: {
    id: NAMES, name: 'The Names on the Stones', region: 'sickle', depth: 'quest',
    notes: (g, s) => {
      if (s === 'stones') return `The Snowbarrows on the crest of the north fells have marks cut in their kerbstones that nobody in Hookness reads any more. Ida Coulter wants them read. (${read(g)} of 5)`;
      if (s === 'ida') return 'Every barrow\'s mark has a bell in it. Ida will know what that means.';
      return g.flag('namesStone') === 'cut' ? 'The Snowbarrows are the Westhorn ringers\' graves. Ebba Lind never came down to be buried, but her bell is cut beside her father\'s now, finished, where Ida\'s mother left it.' : 'The Snowbarrows are the Westhorn ringers\' graves. Beside Brand Lind\'s, a bell half-cut for Ebba, left as Ida\'s mother left it.';
    },
    objectives: (g, s) => {
      if (s === 'stones') return [{ text: `Read the marks on the Snowbarrows (${read(g)}/5)`, marker: 'sickleStone' + Math.max(0, BARROWS.findIndex((_, i) => !g.flag('sickleStone:' + i))) }];
      if (s === 'ida') return [{ text: 'Tell Ida Coulter what the stones say', marker: 'ida' }];
      return [];
    },
    advance: (g, s) => (s === 'stones' && read(g) >= 5 ? 'ida' : null),
    marks: (_g, s): Marks => (s === 'ida' ? { ida: '?' } : {}),
    walk: { cast: ['ida'] },
  },
  [WELLS]: {
    id: WELLS, name: 'Warm Water', region: 'sickle', depth: 'short',
    notes: (g, s) => {
      if (s === 'wells') return 'Robin Grice\'s boy has the lung fever. Ida Coulter wants water from the Steam Wells, in the fold of the north-west fells, carried down while it\'s still warm.';
      if (s === 'ida') return 'I have a flask of well water, still hot. Ida is at the chapel.';
      return g.flag('wellsTold') === 'truth' ? 'The Grice boy\'s fever turned on the third night. Robin knows the water was for him, not the boy.' : 'The Grice boy is sitting up and complaining about the taste. Robin thinks the water did it.';
    },
    objectives: (_g, s) => {
      if (s === 'wells') return [{ text: 'Fill a flask at the Steam Wells', marker: 'sickleWell' }];
      if (s === 'ida') return [{ text: 'Bring the water to Ida Coulter', marker: 'ida' }];
      return [];
    },
    marks: (_g, s): Marks => (s === 'ida' ? { ida: '?' } : {}),
    walk: { cast: ['ida'] },
  },
};

// ================================================================ What they say

const bramNodes: Record<string, DNode> = {
  alf1: {
    // The bell (sickle.ts) settles the drowned, but not Alf: Bram says why, so the wight on the horn doesn't contradict it
    text: (g) => (at(g, 'sickleBell') === 'done'
      ? 'Alf, my brother. Through the ice off the west horn, two winters back, harpoon in his hand. The bell’s quiet now and the rest of the drowned stayed down. Not him. There’s a wight walks that shore with iron in its fist. Alf never could leave a thing where it lay. I can’t go up there. You could.'
      : 'Alf, my brother. Through the ice off the west horn, two winters back, harpoon in his hand. There\'s a wight walks that shore now with iron in its fist. I can\'t go up there. You could.'),
    options: [
      { text: 'I\'ll go.', effect: (g) => g.setStage(ALF, 'find') },
      { text: 'Not now, Bram.' },
    ],
  },
  alfWait: { text: 'The west horn. Inside shore. It walks at the water.', options: [{ text: 'I\'m going.' }] },
  alfBack: {
    text: 'That\'s his. The A, and my B under it. I cut that when we were boys. And it had my smock on, didn\'t it.',
    next: 'alfBack2',
  },
  alfBack2: {
    text: 'It was my turn on the ice that day. I\'d a head on me from the Knife. Alf said, give it here, and took my smock and my turn.',
    next: 'alfBack3',
  },
  alfBack3: {
    text: 'So it\'s been walking my shift. Two winters. What do I do with his iron now?',
    options: [
      { text: 'Throw it. He\'d want it thrown.', next: 'alfThrow' },
      { text: 'Put it on a cairn on the horn. With him.', next: 'alfCairn' },
    ],
  },
  alfThrow: {
    text: 'Aye. Aye, he would. It\'ll fly straight, his did. Here, for your trouble. Don\'t argue.',
    options: [{ text: 'Good hunting, Bram.', effect: (g) => { g.take('alfs_harpoon'); g.setFlag('alfIron', 'bram'); g.addMarks(160); g.setStage(ALF, 'done'); } }],
  },
  alfCairn: {
    text: 'On the horn. Where I can see it from the boat. I\'d not thought of that. I\'ll build it myself. Take this. I mean it.',
    options: [{ text: 'Good hunting, Bram.', effect: (g) => { g.take('alfs_harpoon'); g.setFlag('alfIron', 'cairn'); g.addMarks(160); g.setStage(ALF, 'done'); } }],
  },
};

const elsieNodes: Record<string, DNode> = {
  iceAfter: { text: (g) => (g.flag('pipTold') === 'annis' ? 'Annis has me off the bay till the thaw. I\'m mending nets. I deserve worse. Pip brings me char from the shallows and won\'t look at me.' : 'The flags are back where my grandfather set them. I go out to the hole alone, before light. You\'re welcome to it.') },
  ice1: {
    text: 'Have you seen Pip? My cousin. He went out after the big char again. Past the flags. There\'s bear tracks on the shore this morning.',
    options: [
      { text: 'I\'ll find him.', effect: (g) => g.setStage(ICE, 'pip') },
      { text: 'Not now.' },
    ],
  },
  iceWait: { text: 'Out past the flags. Please hurry.', options: [{ text: 'Going.' }] },
  iceBack: {
    text: 'He\'s back. He\'s soaked through and blue and he\'s back. Thank you. Thank you.',
    options: [{ text: 'He wasn\'t past the flags, Elsie. Somebody moved them out. The pole by him was new-cut.', next: 'iceBack2' }],
  },
  iceBack2: {
    text: 'I moved them. Last week. Out past my hole, so I could fish it inside the flags and Annis wouldn\'t say a word.',
    next: 'iceBack3',
  },
  iceBack3: {
    text: 'I tested every yard I walked. I didn\'t test the yards he walked. Are you going to tell Annis?',
    options: [
      { text: 'She has to know. The whole town trusts those flags.', next: 'iceTell' },
      { text: 'Move them back tonight, and nobody needs to know.', next: 'iceQuiet' },
    ],
  },
  iceTell: {
    text: 'She\'ll have me off the bay till the thaw. That\'s fair. That\'s less than fair. I\'ll tell her myself, with you there.',
    options: [{ text: 'That\'s fair.', effect: (g) => { g.setFlag('pipTold', 'annis'); g.addMarks(120); g.setStage(ICE, 'done'); } }],
  },
  iceQuiet: {
    text: 'Tonight. Every one, back in its old hole. Here: my char hole. I can\'t look at it. Don\'t let Pip see this.',
    options: [{ text: 'Your secret\'s kept.', effect: (g) => { g.setFlag('pipTold', 'quiet'); g.give('char_hole_map'); g.give('raw_char', 6); g.setStage(ICE, 'done'); } }],
  },
};

const robinNodes: Record<string, DNode> = {
  oil1: {
    text: 'Every cask from the try-works comes up two gallons short. Every one. I\'ve said to Annis. Annis says oil shrinks in the cold. Oil doesn\'t shrink two gallons.',
    options: [
      { text: 'I\'ll look into it.', effect: (g) => g.setStage(OIL, 'casks') },
      { text: 'Not my business.' },
    ],
  },
  oilWait: { text: 'Two gallons. Every cask.', options: [{ text: 'I\'m looking.' }] },
  oilBack: {
    text: (g) => (g.flag('oilTold') === 'annis' ? 'Tobias. Tobias Gunn. I\'ve drunk with him every Friday for nine years. Well. My casks will be full now.' : 'He\'s paying me back gallon for gallon, and I don\'t have to look at Annis\'s face when she finds out. That\'s a good morning\'s work.'),
    options: [{ text: 'Glad to help.', effect: (g) => { g.addMarks(140); g.setStage(OIL, 'done'); } }],
  },
};

const tobiasNodes: Record<string, DNode> = {
  oilPay: {
    text: 'You. Mara Coyle came for her oil last week. I told her there wasn\'t any. She told me where the Kittiwake lands it. Here: that\'s for you, and so\'s the knowing.',
    options: [{ text: 'We\'re square, Tobias.', effect: (g) => { g.setFlag('oilPaid', 1); g.give('whale_oil', 3); g.addMarks(80); } }],
  },
  oilT1: {
    text: 'You\'ve been knocking on my casks. Go on, then. Say it.',
    options: [{ text: 'Where does the oil go, Tobias?', next: 'oilT2' }],
  },
  oilT2: {
    text: 'The Kittiwake. Mara Coyle\'s boat out of Saltpenny. She pays three times what Annis pays me in a month. My mother\'s in the chapel tally. I\'m saving for the passage south.',
    options: [
      { text: 'Annis has to know.', next: 'oilTell' },
      { text: 'Pay Robin back. All of it.', next: 'oilSquare' },
    ],
  },
  oilTell: {
    text: 'Then I\'m on the next boat south whether I\'ve saved or not. I suppose that\'s one way.',
    options: [{ text: 'It is.', effect: (g) => { g.setFlag('oilTold', 'annis'); g.setStage(OIL, 'robin'); } }],
  },
  oilSquare: {
    text: 'Gallon for gallon. I can do that. And Mara Coyle can find another fool. I owe you, then.',
    options: [{ text: 'You do.', effect: (g) => { g.setFlag('oilTold', 'square'); g.setStage(OIL, 'robin'); } }],
  },
};

const annisNodes: Record<string, DNode> = {
  meg1: {
    text: 'Another dog gone last night. The Fenwicks\'. Tracks up into the north-east fells, to the Glimmer. The old men say Grey Meg, a she-wolf big as a pony. I say I want her dead.',
    options: [
      { text: 'I\'ll go up to the Glimmer.', effect: (g) => g.setStage(MEG, 'meg') },
      { text: 'Not now.' },
    ],
  },
  megBack: {
    text: 'The Fenwicks\' dog came home at dawn. And the Coulters\'. Fat as butter. Did you find her?',
    options: [{ text: 'She had this on, under the frost. "Kettlewell. Meg."', next: 'megBack2' }],
  },
  megBack2: {
    text: 'Meg. Father\'s lead bitch. She went up the fell after him the night he didn\'t come down. Nine winters. I thought she was under the snow with him.',
    next: 'megBack3',
  },
  megBack3: {
    text: 'She was gathering a team. Every dog in Hookness, one a week. Going back for him.',
    options: [{ text: 'I\'m sorry, Annis.', effect: (g) => { g.take('meg_collar'); g.addMarks(260); g.give('whale_oil', 4); g.setStage(MEG, 'done'); } }],
  },
  newsAfter: {
    text: (g) => {
      const bits: string[] = [];
      if (at(g, ICE) === 'done') bits.push(g.flag('pipTold') === 'annis' ? 'Elsie Fenwick moved my flags. She told me herself. She\'s on the nets till the thaw.' : 'Pip Fenwick had a ducking, I hear. Nobody will say where.');
      if (at(g, OIL) === 'done') bits.push(g.flag('oilTold') === 'annis' ? 'Tobias went south. I miss his hands at the pots. I don\'t miss his false heads.' : 'Robin\'s casks come up full. Tobias works like a man with a debt. I haven\'t asked.');
      if (at(g, MEG) === 'done') bits.push('Meg\'s collar is on Father\'s nail by the door.');
      return bits.join(' ') || 'Quiet.';
    },
  },
};

const idaNodes: Record<string, DNode> = {
  names1: {
    text: 'There are five barrows up on the north crest, under the snow. Marks on the kerbs. My mother could read them. I never learned, and now there\'s nobody. Would you go and look?',
    options: [
      { text: 'I\'ll read them.', effect: (g) => g.setStage(NAMES, 'stones') },
      { text: 'Not now.' },
    ],
  },
  namesBack: {
    text: 'Bells. Every one. Aud, Hallvard, Tora, Ivo, Brand Lind. They\'re the ringers. Brand Lind was Ebba\'s father. There\'s no barrow for her. She never came down off the tower.',
    options: [{ text: 'There\'s a sixth kerb by his. A bell, half-cut. The chisel stops mid-stroke.', next: 'namesBack2' }],
  },
  namesBack2: {
    text: 'My mother. She was Ebba\'s little sister. That\'s her hand by Brand\'s bell. She went up every summer with a chisel and never told me what for.',
    next: 'namesBack3',
  },
  namesBack3: {
    text: 'She died the spring before she finished. I can\'t cut stone. You could. Or it stays the way she left it.',
    options: [
      { text: 'I\'ll finish it.', effect: (g) => { g.setFlag('namesStone', 'cut'); g.addMarks(140); g.setStage(NAMES, 'done'); }, next: 'namesCut' },
      { text: 'Leave it as she left it. It\'s hers too.', effect: (g) => { g.setFlag('namesStone', 'left'); g.addMarks(140); g.setStage(NAMES, 'done'); }, next: 'namesLeft' },
    ],
  },
  namesCut: { speaker: 'narrator', text: 'You go back up with Ida\'s mother\'s chisel. It takes an afternoon to finish the stroke and the bell, and your fingers stop working twice. When you come down, Ida doesn\'t ask. She makes tea.' },
  namesLeft: { text: 'Half a bell. That\'s about right for Ebba. She never got to finish either.' },
  wells1: {
    text: 'Robin\'s boy has the lung fever. The old remedy is water from the Steam Wells, carried down hot. I\'m too old for the fells. You aren\'t.',
    options: [
      { text: 'I\'ll fetch it.', effect: (g) => g.setStage(WELLS, 'wells') },
      { text: 'Not now.' },
    ],
  },
  wellsBack: {
    text: 'Still warm. Good. I\'ll tell you something now you\'ve walked it. The water won\'t turn his fever. It turns by the third night, or it doesn\'t.',
    next: 'wellsBack2',
  },
  wellsBack2: {
    text: 'The water\'s for Robin. Something to hold. Something to make the boy drink. A father with nothing to do is a terrible thing in a sickroom.',
    next: 'wellsBack3',
  },
  wellsBack3: {
    text: 'You can tell him that, or you can let it be the water. I\'ve done both, in my time.',
    options: [
      { text: 'Tell him. He should know the boy did it himself.', effect: (g) => { g.take('hot_water'); g.setFlag('wellsTold', 'truth'); g.addMarks(90); g.setStage(WELLS, 'done'); } },
      { text: 'Let it be the water.', effect: (g) => { g.take('hot_water'); g.setFlag('wellsTold', 'water'); g.addMarks(90); g.setStage(WELLS, 'done'); } },
    ],
  },
  wellsAfter: { text: (g) => (g.flag('wellsTold') === 'truth' ? 'Ida says the water was for me, not him. Daft old woman. It was, though. I sat and made him sip it all night.' : 'That water. Iron and eggs. Turned the fever on the third night. I\'ll fetch it myself next winter.') },
  alfAfter: { text: (g) => (g.flag('alfIron') === 'cairn' ? 'I built the cairn. I see it from the boat, every morning. I lift my oar to it. Daft.' : 'I threw his iron at a bull last week. Flew straight. I said his name when it went.') },
};

const pip: DialogueTree = {
  start: () => 'hello',
  nodes: { hello: { text: 'I wasn\'t past the flags! I was right by them, look! The ice went anyway!', options: [{ text: 'Stay still. The ice is thin.' }] } },
};

export const SICKLE_SIDE_CONTENT: RegionContent = {
  id: 'sickleSide',
  items,
  npcs,
  quests,
  dialogue: { pip_fenwick: pip, tobias_gunn: { start: () => 'hello', nodes: { hello: { text: 'Tobias Gunn. I run the pots. Don\'t touch the pots.', options: [{ text: 'I won\'t.' }] } } } },
  spawns: [
    { tag: 'alfWight', type: 'alfwight', at: [ALF_AT], when: (g) => at(g, ALF) === 'find' },
    { tag: 'pipBear', type: 'shorebear', at: [BEAR_AT], when: (g) => at(g, ICE) === 'bear' },
  ],
  things: [
    // Marker only: the Glimmer's mouth, for Grey Meg's hunt (nothing to press E on)
    { id: 'glimmerMouth', x: GLIMMER.x + 0.5, z: GLIMMER.z + 0.5, label: '', radius: 0, when: () => false },
    {
      id: 'megCollar', x: GLIMMER.x + 0.5, z: GLIMMER.z + 0.5, label: 'Look at the collar in the snow', radius: 3, look: 'harness',
      when: (g: GameApi) => at(g, MEG) === 'collar',
      use: (g: GameApi) => { if (!g.give('meg_collar')) return; g.setStage(MEG, 'annis'); g.toast('The dogs went past you up the tunnel and out, a dozen of them, fat and whole, and off down the fell for home. In the snow at the mouth lies the collar that came off Meg\'s neck: old leather, a brass tag, "Kettlewell. Meg."'); },
    },
    {
      id: 'alfIron', x: ALF_AT[0], z: ALF_AT[1], label: 'Take the harpoon from the snow', radius: 3,
      when: (g: GameApi) => at(g, ALF) === 'iron',
      use: (g: GameApi) => { if (!g.give('alfs_harpoon')) return; g.setStage(ALF, 'bram'); g.toast('The iron is black and the shaft is split, but the head is sound. There\'s an A cut in the wood, and a smaller B under it.'); },
    },
    {
      id: 'pipPull', x: PIP_AT[0], z: PIP_AT[1], label: 'Pull Pip out', radius: 3,
      when: (g: GameApi) => at(g, ICE) === 'pip',
      use: (g: GameApi) => { g.setStage(ICE, 'bear'); g.toast('The ice goes under him as you reach him. You haul him out by the collar. The red flag beside him is new-cut, and fifty yards inshore there\'s an old hole where it stood. Up the shore, something big comes down onto the ice.'); },
    },
    {
      id: 'sickleCask', x: CASK_AT[0], z: CASK_AT[1], label: 'Knock on the casks', radius: 2.6,
      when: (g: GameApi) => at(g, OIL) === 'casks',
      use: (g: GameApi) => { g.setStage(OIL, 'tobias'); g.toast('Full, full, full, and then one that rings hollow two hands from the top. A false head, pinned in. Under it, room for two gallons, and the smell of oil.'); },
    },
    ...BARROWS.map((b, i) => ({
      id: 'sickleStone' + i, x: b.at[0], z: b.at[1], label: 'Read the kerbstone', radius: 2.6,
      when: (g: GameApi) => at(g, NAMES) === 'stones' && !g.flag('sickleStone:' + i),
      use: (g: GameApi) => { g.setFlag('sickleStone:' + i, true); g.toast(`Under the snow, cut in the stone by the doorway: ${b.mark}. Beside it, worn nearly flat, a name: ${b.ringer}.` + (i === 4 ? ' And beside this kerb, a newer one: a bell half-cut, the chisel marks stopping mid-stroke.' : '')); },
    })),
    {
      id: 'sickleWell', x: STEAM_WELLS.x - 3.5, z: STEAM_WELLS.z + 1.5, label: 'Fill a flask at the well', radius: 3,
      when: (g: GameApi) => at(g, WELLS) === 'wells',
      use: (g: GameApi) => { if (!g.give('hot_water')) return; g.setStage(WELLS, 'ida'); g.toast('You fill the flask where the water comes up hottest and stopper it fast. It smells of iron and eggs.'); },
    },
  ],
  hooks: (D) => {
    hook(D, 'bram_ellery', (g) => (at(g, ALF) === 'bram' ? 'alfBack' : at(g, ALF) === 'find' || at(g, ALF) === 'iron' ? 'alfWait' : undefined), { ...bramNodes, alfAfter: idaNodes.alfAfter });
    addOption(D, 'bram_ellery', 'hello', { text: 'How\'s Alf\'s iron?', next: 'alfAfter', cond: (g) => at(g, ALF) === 'done' });
    addOption(D, 'bram_ellery', 'hello', { text: 'Tell me about Alf.', next: 'alf1', cond: (g) => !at(g, ALF) });
    addOption(D, 'elsie_fenwick', 'hello', { text: 'How are the flags, Elsie?', next: 'iceAfter', cond: (g) => at(g, ICE) === 'done' });
    addOption(D, 'robin_grice', 'hello', { text: 'How\'s your lad?', next: 'wellsAfter', cond: (g) => at(g, WELLS) === 'done' });
    addOption(D, 'annis', 'after', { text: 'Any news in town?', next: 'newsAfter', cond: (g) => at(g, ICE) === 'done' || at(g, OIL) === 'done' || at(g, MEG) === 'done' });
    hook(D, 'elsie_fenwick', (g) => (at(g, ICE) === 'elsie' ? 'iceBack' : at(g, ICE) === 'pip' || at(g, ICE) === 'bear' ? 'iceWait' : !at(g, ICE) ? 'ice1' : undefined), elsieNodes);
    hook(D, 'robin_grice', (g) => (at(g, OIL) === 'robin' ? 'oilBack' : at(g, OIL) === 'casks' || at(g, OIL) === 'tobias' ? 'oilWait' : undefined), { ...robinNodes, wellsAfter: idaNodes.wellsAfter });
    addOption(D, 'robin_grice', 'hello', { text: 'You look worried.', next: 'oil1', cond: (g) => !at(g, OIL) });
    hook(D, 'tobias_gunn', (g) => (at(g, OIL) === 'tobias' ? 'oilT1' : at(g, OIL) === 'done' && g.flag('oilTold') === 'square' && !g.flag('oilPaid') ? 'oilPay' : undefined), tobiasNodes);
    hook(D, 'annis', (g) => (at(g, MEG) === 'annis' ? 'megBack' : at(g, 'sickleBell') === 'done' && !at(g, MEG) ? 'meg1' : undefined), annisNodes);
    hook(D, 'ida', (g) => (at(g, NAMES) === 'ida' ? 'namesBack' : at(g, WELLS) === 'ida' ? 'wellsBack' : undefined), idaNodes);
    addOption(D, 'ida', 'hello', { text: 'Is there anything I can do?', next: 'names1', cond: (g) => !at(g, NAMES) });
    addOption(D, 'ida', 'hello', { text: 'You look tired, Ida.', next: 'wells1', cond: (g) => !at(g, WELLS) });
  },
};
