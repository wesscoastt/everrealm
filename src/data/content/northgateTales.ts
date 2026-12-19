import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { NG_ARCHIVE, NORTHGATE_TOWN } from '../../world/morrow';

// Two more of Northgate's own stories, behind the wall at the edge of the Held (owner 2026-10-24, "close to 1000
// quests"; to the side-quest bar in docs/NARRATIVE_STYLE.md). The watch families are Thwaites and Pennocks (the watch
// board, data/monuments.ts ngwatch); Edda Rusk keeps the Gatekeepers' rolls in the Archive at the foot of the ramp.
//
// ngTower, THE FIFTH TOWER (Isaac Pennock, on the cross street): he wants to marry Lisbet Thwaite, and her gran Thurza
// says no Thwaite marries a Pennock while the fifth tower stands. Sixty years ago Jesse Pennock left the fifth tower in
// the night, the Held came over, and three Thwaites died. Edda finds the night in the Gatekeeper's roll: Sergeant Nathan
// Thwaite called Jesse down to open the postern for his own sister's cart, in off the Held after dark. By the first
// charge, he was right. Thurza was nine, and in the cart. She has always known. She reads the leaf out at the bell
// ([Honest], 'read'), gives her leave quietly and lets the town go on blaming Pennocks ('quiet'), or asks you to cut the
// leaf out of the roll so nobody reads it again ('leaf').
//
// ngCat, SERGEANT (Morven Ossett, the barracks cook): the garrison's granary cat has been gone three days, the rats are
// in the winter flour, and the gate's shut till spring. Floury prints go down the Gate Road to the Archive, where
// Sergeant has had four kittens behind Edda's shelves, on the roll of the first Gatekeeper. Carry them to the barracks
// (Sergeant carries them back, one a night: 'barracks'), leave them with Edda ('archive'), or, once they're weaned, a
// kitten for every tower on the wall ('towers').

const TOWER = 'ngTower', CAT = 'ngCat';
const cx = NORTHGATE_TOWN.x, cz = NORTHGATE_TOWN.z, Y = 28;
const ISAAC = { x: cx - 30.5, z: cz + 1.5 }, THURZA = { x: cx + 30.5, z: cz + 39.5 }, MORVEN = { x: cx - 1.5, z: cz - 58.5 };
const PRINTS = { x: cx + 1.5, z: cz - 50.5 }, KITTENS = { x: NG_ARCHIVE.x + 3.5, z: NG_ARCHIVE.z + 0.5 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (q: string, marks: number) => (g: GameApi) => { g.addMarks(marks); g.setStage(q, 'done'); };

// ================================================================ The Fifth Tower

const isaac: DialogueTree = {
  start: (g) => {
    const s = at(g, TOWER);
    if (!s) return 'i1';
    if (s === 'done') return 'after';
    return 'iW';
  },
  nodes: {
    i1: narr('A long young man in the watch’s grey, a Pennock peg hanging round his neck on a string, rehearsing something under his breath.', { next: 'i2' }),
    i2: n('Isaac Pennock. I mean to marry Lisbet Thwaite. Her gran says no Thwaite marries a Pennock while the fifth tower stands.', { next: 'i3' }),
    i3: n('Sixty years ago my great-grandad Jesse left the fifth tower in the night. The Held came over the wall there. Three Thwaites died.', { next: 'i4' }),
    i4: n('That’s what the town says, anyway. Edda Rusk says the Gatekeeper wrote that night down. I can’t read the old hand. Will you ask her?', {
      options: [{ text: 'I’ll ask Edda.', effect: (g) => g.setStage(TOWER, 'roll') }, { text: 'Not now.' }],
    }),
    iW: n((g) => (at(g, TOWER) === 'roll' ? 'Edda’s in the Archive, the round tower by the ramp. She’ll find it. She finds everything.' : 'Thurza Thwaite’s on the south lane. Mind her. She was a sergeant’s daughter, and it shows.')),
    after: n((g) => {
      const f = g.flag(TOWER);
      if (f === 'read') return 'Old Pennocks shake Thwaite hands at the bell now. Some of them. It’s a start.';
      if (f === 'quiet') return 'We’re wed. Gran Thurza gave us her old pot as a present. She still won’t sit by my father.';
      return 'We’re wed. Edda Rusk won’t say why she’s stopped speaking to you. I haven’t asked.';
    }),
  },
};

const eddaTower: Record<string, DNode> = {
  et1: n('The fifth tower, sixty winters back. Gatekeeper Maren Rusk’s roll. Here. Read it with me.', { next: 'et2' }),
  et2: narr('The leaf is in a cramped, careful hand. Sergeant Nathan Thwaite called Jesse Pennock down off the fifth tower, to help open the postern.', { next: 'et3' }),
  et3: narr('Nathan’s sister’s cart had come in off the Held after dark. While the tower stood empty, the Held came over. Three Thwaites died, and Jesse’s brother.', { next: 'et4' }),
  et4: n('Shut against the dead, never against the living. By the charge, Nathan was right to open it. But it wasn’t a Pennock who left that tower empty.', { next: 'et5' }),
  et5: n('Thurza Thwaite is Nathan’s daughter. She’ll be on the south lane. Take her the leaf’s words, not the leaf.', { effect: (g) => g.setStage(TOWER, 'thurza') }),
};

const thurza: DialogueTree = {
  start: (g) => {
    const s = at(g, TOWER);
    if (s === 'thurza') return 't1';
    if (s === 'done') return 'after';
    return 't0';
  },
  nodes: {
    t0: n('Thurza Thwaite. If you’re a Pennock, keep walking.'),
    t1: narr('A tiny old woman on a stool by her door, a blanket round her knees and her back as straight as a pike.', { next: 't2' }),
    t2: narr('You tell her what the roll says. She doesn’t look surprised. She looks tired.', { next: 't3' }),
    t3: n('I was nine. I was in that cart. My father opened the postern for us. For me. I’ve known since I was nine.', { next: 't4' }),
    t4: n('It was easier to hate Pennocks than to hate the cart. Sixty years. And now my Lisbet wants one.', { next: 't5' }),
    t5: n('So. You know, and Edda knows. What’s an old woman to do with that?', {
      options: [
        {
          text: 'Read it out at the bell, to both families, before the wedding.',
          need: { trait: { honesty: [57, 100] } },
          moral: { id: 'ngTower:read', a: 3, tr: { honesty: 2, courage: 1 }, npc: { ng_thurza: 10, ng_isaac: 25 }, note: 'Had a Northgate grandmother read out, at the wall bell, how her own family emptied the fifth tower sixty years ago.' },
          effect: (g) => g.setFlag(TOWER, 'read'), next: 'kr1',
        },
        {
          text: 'Give Lisbet your leave. Nobody needs to hear the rest.',
          moral: { id: 'ngTower:quiet', tr: { compassion: 2 }, npc: { ng_thurza: 20, ng_isaac: 10 } },
          effect: (g) => g.setFlag(TOWER, 'quiet'), next: 'kq1',
        },
        {
          text: 'If you give your leave, I’ll cut the leaf out of the roll.',
          moral: { id: 'ngTower:leaf', tr: { deception: 2, loyalty: 1 }, npc: { ng_thurza: 25, edda_rusk: -30 } },
          effect: (g) => g.setFlag(TOWER, 'leaf'), next: 'kl1',
        },
      ],
    }),
    kr1: narr('On the wedding morning Thurza stands at the wall bell and reads the leaf aloud, in a voice like a sergeant’s.', { next: 'kr2' }),
    kr2: narr('Nobody says a word for a long moment. Then she puts Lisbet’s hand in a Pennock’s, and both families start talking at once.', { effect: finish(TOWER, 80) }),
    kq1: narr('Thurza gives her leave at her kitchen table, without a reason. Lisbet and Isaac are wed at the bell in the spring.', { next: 'kq2' }),
    kq2: narr('The town still says Pennock when it talks about the fifth tower. Thurza lets it.', { effect: finish(TOWER, 60) }),
    kl1: narr('You cut the leaf from the roll while Edda is at her supper. Thurza burns it in her grate and watches it all the way down.', { next: 'kl2' }),
    kl2: narr('She gives her leave the next morning. Edda Rusk counts the leaves of every roll that night, and says nothing to you again.', { effect: finish(TOWER, 60) }),
    after: n((g) => {
      const f = g.flag(TOWER);
      if (f === 'read') return 'Sixty years I kept it. It took four minutes to read. I timed it.';
      if (f === 'quiet') return 'He’s a good lad, for a Pennock. Don’t tell him I said so.';
      return 'Gone up my chimney. Some nights I wish it was back.';
    }),
  },
};

// ================================================================ Sergeant

const morven: DialogueTree = {
  start: (g) => {
    const s = at(g, CAT);
    if (!s) return 'm1';
    if (s === 'choose') return 'k1';
    if (s === 'done') return 'after';
    return 'mW';
  },
  nodes: {
    m1: narr('A red-faced woman in a floury apron, standing in the barracks door with a broom held like a halberd.', { next: 'm2' }),
    m2: n('Morven Ossett. I cook for the garrison. Have you seen a cat? Grey, one ear, answers to Sergeant. Answers to nothing, really.', { next: 'm3' }),
    m3: n('Three days gone. The rats are in the winter flour. The gate’s shut till spring, and that flour is the winter.', { next: 'm4' }),
    m4: n('The watch says cats come back. The watch also says the third tower’s haunted. Will you look?', {
      options: [{ text: 'I’ll find your cat.', effect: (g) => g.setStage(CAT, 'prints') }, { text: 'Not now.' }],
    }),
    mW: n((g) => (at(g, CAT) === 'prints' ? 'She goes out the kitchen way, if she goes. Look down the Gate Road.' : 'The Archive? Edda Rusk’s Archive? She’ll have that cat skinned for a book cover.')),
    k1: narr('You tell Morven about the four kittens behind Edda’s shelves. She sits down on the step, broom across her knees.', { next: 'k2' }),
    k2: n('Kittens. On the first Gatekeeper’s roll. Edda will die. Then she’ll kill me. Then she’ll kill the cat.', { next: 'k3' }),
    k3: n('Well. Four new mousers, with the rats in my flour. What do we do with them?', {
      options: [
        {
          text: 'Carry them back here in a basket. The kitchen’s warm.',
          moral: { id: 'ngCat:barracks', tr: { loyalty: 1 }, npc: { ng_morven: 10 } },
          effect: (g) => g.setFlag(CAT, 'barracks'), next: 'kb1',
        },
        {
          text: 'Leave them where they are. Edda has mice of her own.',
          moral: { id: 'ngCat:archive', tr: { compassion: 1 }, npc: { ng_morven: 5, edda_rusk: 5 } },
          effect: (g) => g.setFlag(CAT, 'archive'), next: 'ka1',
        },
        {
          text: 'When they’re weaned, give one to every tower on the wall.',
          moral: { id: 'ngCat:towers', tr: { generosity: 2 }, npc: { ng_morven: 15 } },
          effect: (g) => g.setFlag(CAT, 'towers'), next: 'kt1',
        },
      ],
    }),
    kb1: narr('You carry the basket up the Gate Road with Sergeant walking beside it, growling the whole way.', { next: 'kb2' }),
    kb2: n('She’s taken one back to the Archive every night since. One a night. She’s down to the last. I admire her, honestly.', { effect: finish(CAT, 45) }),
    ka1: narr('Morven takes Edda a plate of the garrison’s best mutton, by way of apology. Edda takes the plate and shuts the door.', { next: 'ka2' }),
    ka2: n((g) => (g.flag('urselDead') ? 'She’s named them. After Gatekeepers. The runt is Ursel. Ursel would have laughed.' : 'She’s named them. After Gatekeepers. The runt is Ursel. Don’t tell Ursel.'), { effect: finish(CAT, 45) }),
    kt1: narr('Six weeks on, the watch carries the kittens up the wall one by one, tucked inside their coats.', { next: 'kt2' }),
    kt2: n('There’s a peg for every cat on the watch board now. The third tower’s kitten won’t stay up there after dark. Nobody blames her.', { effect: finish(CAT, 50) }),
    after: n((g) => {
      const f = g.flag(CAT);
      if (f === 'barracks') return 'All four back in the Archive. Sergeant won. Sergeant always wins.';
      if (f === 'archive') return 'The rats are out of my flour. Sergeant comes back for her supper, and goes back to Edda’s after.';
      return 'Not a rat on the wall all winter. The watch feed those cats better than they feed themselves.';
    }),
  },
};

const eddaCat: Record<string, DNode> = {
  ec1: n('A cat? In my Archive? I’d know. Nothing moves in here I don’t know about.', { next: 'ec2' }),
  ec2: narr('Behind her, from the bottom shelf, something squeaks. Edda doesn’t turn round.'),
};

// ================================================================ The quests

const quests: Record<string, QuestDef> = {
  [TOWER]: {
    id: TOWER, name: 'The Fifth Tower', region: 'held', depth: 'quest',
    notes: (g, s) => {
      if (s === 'roll') return 'Isaac Pennock wants to marry Lisbet Thwaite. Her gran blames the Pennocks for the night the Held came over the fifth tower. Edda Rusk has the Gatekeeper’s roll.';
      if (s === 'thurza') return 'The roll says Sergeant Nathan Thwaite called Jesse Pennock off the tower to open the postern for his own sister’s cart. Thurza Thwaite is Nathan’s daughter.';
      const f = g.flag(TOWER);
      return f === 'read' ? 'Thurza read the leaf aloud at the wall bell, and gave Lisbet to a Pennock.'
        : f === 'quiet' ? 'Thurza gave her leave quietly. The town still blames the Pennocks.'
        : 'I cut the leaf from the Gatekeeper’s roll for Thurza. Edda knows.';
    },
    objectives: (_g, s) => (s === 'roll' ? [{ text: 'Ask Edda Rusk at the Archive about the fifth tower', marker: 'edda_rusk' }]
      : s === 'thurza' ? [{ text: 'Find Thurza Thwaite on the south lane', marker: 'ng_thurza' }] : []),
    marks: (_g, s): Marks => (!s ? { ng_isaac: '!' } : s === 'roll' ? { edda_rusk: '?' } : s === 'thurza' ? { ng_thurza: '?' } : {}),
    walk: { cast: ['ng_isaac', 'edda_rusk', 'ng_thurza'] },
  },
  [CAT]: {
    id: CAT, name: 'Sergeant', region: 'held', depth: 'quest',
    notes: (g, s) => {
      if (s === 'prints') return 'Morven Ossett, the garrison cook, has lost the granary cat, and the rats are in the winter flour. She goes out the kitchen way, down the Gate Road.';
      if (s === 'archive') return 'Floury paw prints go down the Gate Road towards the Archive.';
      if (s === 'choose') return 'Sergeant has four kittens behind Edda Rusk’s shelves, on the first Gatekeeper’s roll. Go back to Morven.';
      const f = g.flag(CAT);
      return f === 'barracks' ? 'We moved the kittens to the barracks. Sergeant moved them back.'
        : f === 'archive' ? 'The kittens stayed in the Archive. Edda named them after Gatekeepers.'
        : 'A kitten for every tower on Northgate’s wall.';
    },
    objectives: (_g, s) => (s === 'prints' ? [{ text: 'Look down the Gate Road for the cat', marker: 'ngCatPrints' }]
      : s === 'archive' ? [{ text: 'Search the Archive', marker: 'ngCatKittens' }]
      : s === 'choose' ? [{ text: 'Go back to Morven Ossett at the barracks', marker: 'ng_morven' }] : []),
    marks: (_g, s): Marks => (!s ? { ng_morven: '!' } : s === 'choose' ? { ng_morven: '?' } : {}),
    walk: { cast: ['ng_morven', 'edda_rusk'] },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'ngCatPrints', x: PRINTS.x, z: PRINTS.z, label: 'Look at the prints', radius: 2.4, look: 'tracks',
    when: (g) => at(g, CAT) === 'prints',
    use: (g) => { g.setStage(CAT, 'archive'); g.toast('Small floury paw prints, going down the Gate Road towards the Archive. Fresh ones on top of old.'); } },
  { land: 'morrow', id: 'ngCatKittens', x: KITTENS.x, z: KITTENS.z, label: 'Look behind the shelves', radius: 2.2, look: 'nest',
    when: (g) => at(g, CAT) === 'archive',
    use: (g) => { g.setStage(CAT, 'choose'); g.toast('A grey one-eared cat glares out from the bottom shelf, curled round four kittens on a roll wound on a stick of black.'); } },
];

const N = { skin: '#d8b090', eyes: '#3a3a3a', boots: '#2a2420' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'ng_isaac', name: 'Isaac Pennock', title: 'The watch, Northgate', look: { ...N, hair: '#6a4a2a', hairStyle: 1, tunic: '#5a5a5a', trim: '#2a2a2a', trousers: '#3a3a3a', cape: '#4a4a4a', build: 0.9, height: 1.1, age: 0.25 },
    schedule: [{ from: 0, to: 24, at: [ISAAC.x, ISAAC.z], y: Y, face: [ISAAC.x + 3, ISAAC.z], anim: 'idle' }], barks: ['No Thwaite marries a Pennock.', 'Sixty years.'] },
  { land: 'morrow', id: 'ng_thurza', name: 'Thurza Thwaite', title: 'Northgate', look: { ...N, frame: 'f', hair: '#e0dcd4', hairStyle: 4, tunic: '#3a3a4a', trim: '#6a6a7a', trousers: '#2a2a3a', lashes: true, build: 0.75, height: 0.85, age: 0.95 },
    schedule: [{ from: 0, to: 24, at: [THURZA.x, THURZA.z], y: Y, face: [THURZA.x, THURZA.z + 3], anim: 'seated' }], barks: ['Keep walking.', 'Pennocks.'] },
  { land: 'morrow', id: 'ng_morven', name: 'Morven Ossett', title: 'Cook to the garrison', look: { ...N, skin: '#e0a080', frame: 'f', hair: '#8a3a1e', hairStyle: 4, tunic: '#e0d8c8', trim: '#8a6a4a', trousers: '#4a3a2a', lashes: true, build: 1.2, age: 0.5 },
    schedule: [{ from: 0, to: 24, at: [MORVEN.x, MORVEN.z], y: Y, face: [MORVEN.x - 3, MORVEN.z], anim: 'idle' }], barks: ['Sergeant! Puss puss.', 'Mind my flour.'] },
];

export const NORTHGATE_TALES: RegionContent = {
  id: 'northgateTales',
  npcs: NPCS,
  dialogue: { ng_isaac: isaac, ng_thurza: thurza, ng_morven: morven },
  quests,
  things,
  hooks: (D) => {
    hook(D, 'edda_rusk', (g) => (at(g, TOWER) === 'roll' ? 'et1' : at(g, CAT) === 'archive' ? 'ec1' : undefined), { ...eddaTower, ...eddaCat });
  },
};
