import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { addOption, at, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { TOWNS } from '../../world/morrow';

// Two more of Tenwells' own stories, on the Glass Flats (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar
// in docs/NARRATIVE_STYLE.md). Flats names are short and dry.
//
// gfStorm, LIGHTNING ON SALT (Edie Thrale, the last storm-hunter, at the foot of the tower with the copper rod): forty
// years of her sums are chalked high on the black glass in the yard, LIGHTNING ON SALT underlined twice, and the caravan
// folk's scratched drakes low down say the glass is where the Glassmother lay. The Assembly stopped paying for the
// tower; the others went home to Callis. A storm is coming, and Edie means to carry a rod out onto the salt pan and
// stand by it. Go out with her ([Brave], 'stood': she scratches a drake of her own among the caravan folk's), plant
// the rod and watch from the tower ('tower'), or talk her into writing to Callis instead ('stay'). Either way out, the
// proof is a black glass root a finger thick: lightning makes glass. Not, the drivers point out, a door's worth.
//
// gfDrake, THE WILD ONE (Seb Lowe, a caravan boy): a wild drake hatchling followed the last caravan in from the edge of
// the Flats and sleeps under the Lowes' cart on stolen dates. The old drivers say the Glassmother comes for her own.
// Ennis Wade says she has never come within a day of Tenwells; also that the old drivers are alive. Keep it on a chain
// at the drake lines ('keep'), walk it back out to the first black spires with Seb at dusk ('walk'), or hand it to Cass
// Moran, who drives it out into the glare ('cass').

const STORM = 'gfStorm', DRAKE = 'gfDrake';
const T = TOWNS.tenwells, cx = T.x, cz = T.z;
const EDIE = { x: cx + 22.5, z: cz - 22.5 }, GLASS = { x: cx - 20, z: cz + 6.5 }, SEB = { x: cx - 8.5, z: cz + 22.5 }, CART = { x: cx - 10.5, z: cz + 21 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (q: string, marks: number) => (g: GameApi) => { g.addMarks(marks); g.setStage(q, 'done'); };

// ================================================================ Lightning on Salt

const edie: DialogueTree = {
  start: (g) => {
    const s = at(g, STORM);
    if (!s) return 'e1';
    if (s === 'glass') return 'eW';
    if (s === 'choose') return 'k1';
    return 'after';
  },
  nodes: {
    e1: narr('An old woman in a leather coat scorched at the cuffs, sitting at the foot of the storm tower with a copper rod across her knees, watching the south.', { next: 'e2' }),
    e2: n('Edie Thrale. Storm-hunter. The last one. The Assembly stopped paying for the tower, and the others went home to Callis.', { next: 'e3' }),
    e3: n('Forty years I’ve said the black glass out there is lightning, melted into salt. The drivers say it’s where the Glassmother lay down.', { next: 'e4' }),
    e4: n('Neither of us has ever seen it made. See the sky to the south, going green? Tonight I take this rod out onto the pan and stand by it.', { next: 'e5' }),
    e5: n('Go and read the black glass first. My sums, high up. Their drakes, low down. Then you’ll know what we’re arguing about.', {
      options: [{ text: 'I’ll read it.', effect: (g) => g.setStage(STORM, 'glass') }, { text: 'Not now.' }],
    }),
    eW: n('The black glass is by the unloading yard. Read it, and come back before the sky goes dark.'),
    k1: n('Well? Forty years of sums, and a thousand little drakes. Now, will you carry the other rod?', {
      options: [
        {
          text: 'I’ll carry it, and stand out there with you.',
          need: { trait: { courage: [57, 100] } },
          moral: { id: 'gfStorm:stood', a: 3, tr: { courage: 3 }, npc: { gf_edie: 25, cass_moran: -10 }, note: 'Stood out on the Glass Flats’ salt pan in a storm with Tenwells’ last storm-hunter, to see lightning strike salt.' },
          effect: (g) => g.setFlag(STORM, 'stood'), next: 'ks1',
        },
        {
          text: 'Plant the rod at dusk, and we’ll watch from the top of your tower.',
          moral: { id: 'gfStorm:tower', tr: { compassion: 1 }, npc: { gf_edie: 10 } },
          effect: (g) => g.setFlag(STORM, 'tower'), next: 'kt1',
        },
        {
          text: 'Don’t go, Edie. Write your sums up and send them to Callis.',
          moral: { id: 'gfStorm:stay', tr: { honesty: 1 }, npc: { gf_edie: -15, cass_moran: 10 } },
          effect: (g) => g.setFlag(STORM, 'stay'), next: 'kn1',
        },
      ],
    }),
    ks1: narr('A mile out, the salt is white even in the dark. Edie drives both rods in and lies flat. Your hair stands up on its own.', { next: 'ks2' }),
    ks2: narr('The strike is a white wall and a noise you feel in your teeth. Then rain, and Edie laughing face down in the salt.', { next: 'ks3' }),
    ks3: narr('At dawn she digs round the rod with her hands. She lifts out a root of black glass, a finger thick, branching like a frozen tree.', { next: 'ks4' }),
    ks4: narr('Back in the yard she chalks a tick beside her sums. Then she takes out a knife and scratches a small drake, low down, among the drivers’ marks.', { next: 'ks5' }),
    ks5: n('I crossed something too.', { effect: finish(STORM, 90) }),
    kt1: narr('You plant the rod at dusk and climb the tower. The strike, when it comes, lights the whole pan like noon for the space of a breath.', { next: 'kt2' }),
    kt2: narr('At dawn you dig out a root of black glass, a finger thick. Edie turns it over in her hands a long time.', { next: 'kt3' }),
    kt3: n('Proven. From a tower, like a clerk. Well. I’m seventy-one. I’d have liked to stand there, once.', { effect: finish(STORM, 70) }),
    kn1: n('To Callis. Who stopped paying for the tower. Yes. I’ll write it very neatly. They like it neat.', { next: 'kn2' }),
    kn2: narr('The storm goes over in the night. In the morning there’s nothing on the pan but salt. Edie sits at the foot of the tower and writes.', { effect: finish(STORM, 60) }),
    after: n((g) => {
      const f = g.flag(STORM);
      if (f === 'stood') return 'The drivers say a finger of glass proves lightning makes a finger of glass. Not a slab as tall as a door. They’re right. I’ll need a bigger storm.';
      if (f === 'tower') return 'I keep the root on my windowsill. The drivers come and look at it. They don’t say anything. That’s how they say well done.';
      return 'No answer from Callis. I didn’t think there would be. The sky’s going green again. I keep looking at it.';
    }),
  },
};

// ================================================================ The Wild One

const seb: DialogueTree = {
  start: (g) => {
    const s = at(g, DRAKE);
    if (!s) return 's1';
    if (s === 'cart' || s === 'ennis') return 'sW';
    if (s === 'choose') return 'k1';
    return 'after';
  },
  nodes: {
    s1: narr('A boy of about thirteen in a driver’s hood too big for him, standing guard over the cart behind him and pretending not to.', { next: 's2' }),
    s2: n('Seb Lowe. My da drives for Cass. Can you keep a secret? A real one, not a Tenwells one where everybody knows by supper.', { next: 's3' }),
    s3: n('Something followed our caravan in from the edge of the Flats. It’s under the cart. It eats dates. Don’t tell Dora.', {
      options: [{ text: 'Show me.', effect: (g) => g.setStage(DRAKE, 'cart') }, { text: 'Not now.' }],
    }),
    sW: n('Keep your voice down. It sleeps in the day.'),
    k1: n('So? Ennis says she’s never come. The old drivers say she always comes. Da says ask somebody who isn’t from here.', {
      options: [
        {
          text: 'Keep it. Chain it at the drake lines and raise it with the caravan drakes.',
          moral: { id: 'gfDrake:keep', tr: { courage: 1 }, npc: { gf_seb: 20, cass_moran: -10 } },
          effect: (g) => g.setFlag(DRAKE, 'keep'), next: 'kk1',
        },
        {
          text: 'Walk it back out to the first black spires at dusk, and let it go home.',
          moral: { id: 'gfDrake:walk', a: 3, tr: { compassion: 2 }, npc: { gf_seb: 10, ennis_wade: 10 }, note: 'Walked a wild drake hatchling back out across the Glass Flats with a caravan boy, and let it go.' },
          effect: (g) => g.setFlag(DRAKE, 'walk'), next: 'kw1',
        },
        {
          text: 'It’s Cass’s caravan. Cass decides.',
          moral: { id: 'gfDrake:cass', tr: { loyalty: 1, cruelty: 1 }, npc: { gf_seb: -25, cass_moran: 10 } },
          effect: (g) => g.setFlag(DRAKE, 'cass'), next: 'kc1',
        },
      ],
    }),
    kk1: narr('Cass swears for a full minute, without repeating herself. Then she has the smith make a chain, a light one, and Seb sleeps at the drake lines.', { next: 'kk2' }),
    kk2: n('The old drivers won’t walk past it. The young ones walk past it on purpose. It bit Hab Moran. Everybody says he deserved it.', { effect: finish(DRAKE, 60) }),
    kw1: narr('At dusk you walk out with Seb. The hatchling follows him like a dog. At the first black spires it stops, and sniffs the wind, and looks back once.', { next: 'kw2' }),
    kw2: narr('Then it goes, running low across the salt towards the Mother’s Bed. Seb watches until there’s nothing to watch.', { next: 'kw3' }),
    kw3: n('She didn’t come for it, then. It went to her. That’s better. Isn’t it?', { effect: finish(DRAKE, 70) }),
    kc1: narr('Cass looks under the cart for a long moment. Then she takes the hatchling by the scruff, walks out of the west gate, and comes back alone.', { next: 'kc2' }),
    kc2: n('She didn’t say what she did. She wouldn’t. Da says she did right. I’m not talking to Da.', { effect: finish(DRAKE, 60) }),
    after: n((g) => {
      const f = g.flag(DRAKE);
      if (f === 'keep') return 'He’s bigger than a dog now. He sleeps on my feet. Cass says one day he’ll eat me. Then she gives him her dates.';
      if (f === 'walk') return 'Sometimes at dusk there’s something out by the spires, watching the fort. Ennis says it’s a glassback. It isn’t.';
      return 'I go out of the west gate sometimes and look. There’s nothing. There’s never anything.';
    }),
  },
};

const ennisNodes: Record<string, DNode> = {
  en1: n('A wild one? Under Lowe’s cart? And the whole yard asleep on its ears.', { next: 'en2' }),
  en2: n('The old drivers say the Glassmother comes for her own. Wherever it is, however far, she comes.', { next: 'en3' }),
  en3: n('Forty years I’ve sold water in this yard, and she’s never come within a day of Tenwells. But the old drivers are still alive. Think about that.', { effect: (g) => g.setStage(DRAKE, 'choose') }),
};

// ================================================================ The quests

const quests: Record<string, QuestDef> = {
  [STORM]: {
    id: STORM, name: 'Lightning on Salt', region: 'glassflats', depth: 'quest',
    notes: (g, s) => {
      if (s === 'glass') return 'Edie Thrale, Tenwells’ last storm-hunter, means to stand on the salt pan in tonight’s storm to prove lightning makes the black glass. She wants me to read the slab in the yard first.';
      if (s === 'choose') return 'Her sums high on the black glass, the drivers’ drakes low down. Neither has rubbed out the other’s. Go back to Edie before the storm.';
      const f = g.flag(STORM);
      return f === 'stood' ? 'I stood on the salt pan with Edie in the storm. The lightning left a root of black glass a finger thick. She scratched a drake of her own on the slab.'
        : f === 'tower' ? 'We planted the rod and watched from the tower. The strike left a root of black glass a finger thick.'
        : 'Edie stayed in and wrote her sums to Callis. The storm passed.';
    },
    objectives: (_g, s) => (s === 'glass' ? [{ text: 'Read the black glass in the yard', marker: 'gfStormGlass' }]
      : s === 'choose' ? [{ text: 'Go back to Edie Thrale at the storm tower', marker: 'gf_edie' }] : []),
    marks: (_g, s): Marks => (!s ? { gf_edie: '!' } : s === 'choose' ? { gf_edie: '?' } : {}),
    walk: { cast: ['gf_edie'] },
  },
  [DRAKE]: {
    id: DRAKE, name: 'The Wild One', region: 'glassflats', depth: 'quest',
    notes: (g, s) => {
      if (s === 'cart') return 'Seb Lowe, a caravan boy at Tenwells, says something followed his caravan in from the edge of the Flats. It’s under his family’s cart.';
      if (s === 'ennis') return 'A wild drake hatchling, salt-crusted, asleep on stolen dates. The old drivers say the Glassmother comes for her own. Ennis Wade has sold water in the yard for forty years.';
      if (s === 'choose') return 'Ennis says she has never come within a day of Tenwells. Also that the old drivers are alive. Go back to Seb.';
      const f = g.flag(DRAKE);
      return f === 'keep' ? 'The hatchling lives on a chain at Tenwells’ drake lines, and Seb sleeps beside it.'
        : f === 'walk' ? 'Seb and I walked the hatchling to the first black spires, and it went home.'
        : 'Cass Moran took the hatchling out of the west gate and came back alone.';
    },
    objectives: (_g, s) => (s === 'cart' ? [{ text: 'Look under the Lowes’ cart', marker: 'gfDrakeCart' }]
      : s === 'ennis' ? [{ text: 'Ask Ennis Wade about wild drakes', marker: 'ennis_wade' }]
      : s === 'choose' ? [{ text: 'Go back to Seb Lowe', marker: 'gf_seb' }] : []),
    marks: (_g, s): Marks => (!s ? { gf_seb: '!' } : s === 'ennis' ? { ennis_wade: '?' } : s === 'choose' ? { gf_seb: '?' } : {}),
    walk: { cast: ['gf_seb', 'ennis_wade'] },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'gfStormGlass', x: GLASS.x, z: GLASS.z, label: 'Read the black glass', radius: 2.4, look: 'none',
    when: (g) => at(g, STORM) === 'glass',
    use: (g) => { g.setStage(STORM, 'choose'); g.toast('High up, forty years of Edie’s chalk sums, and LIGHTNING ON SALT, underlined twice. Low down, hundreds of scratched drakes, one for every crossing.'); } },
  { land: 'morrow', id: 'gfDrakeCart', x: CART.x, z: CART.z, label: 'Look under the cart', radius: 2.4, look: 'nest',
    when: (g) => at(g, DRAKE) === 'cart',
    use: (g) => { g.setStage(DRAKE, 'ennis'); g.toast('A drake hatchling the size of a cat, crusted white with salt, asleep on a heap of date stones. It opens one gold eye at you, and closes it.'); } },
];

const L = { skin: '#a8704a', eyes: '#3a2a1e', boots: '#3a2a1e' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'gf_edie', name: 'Edie Thrale', title: 'Storm-hunter, Tenwells', look: { ...L, frame: 'f', hair: '#d8d4cc', hairStyle: 4, tunic: '#6a4a2a', trim: '#c8783a', trousers: '#4a3a2a', lashes: true, build: 0.85, age: 0.85 },
    schedule: [{ from: 0, to: 24, at: [EDIE.x, EDIE.z], face: [EDIE.x + 3, EDIE.z - 3], anim: 'idle' }], barks: ['Green sky. Good.', 'Lightning on salt.'] },
  { land: 'morrow', id: 'gf_seb', name: 'Seb Lowe', title: 'Caravan boy', look: { ...L, hair: '#2a1e16', hairStyle: 1, tunic: '#d8c8a0', trim: '#a8382c', trousers: '#8a7a5a', hat: 'kerchief', hatColor: '#d8c8a0', build: 0.75, height: 0.85, age: 0.12 },
    schedule: [{ from: 0, to: 24, at: [SEB.x, SEB.z], face: [CART.x, CART.z], anim: 'idle' }], barks: ['Nothing under there.'] },
];

export const TENWELLS_TALES: RegionContent = {
  id: 'tenwellsTales',
  npcs: NPCS,
  dialogue: { gf_edie: edie, gf_seb: seb },
  quests,
  things,
  hooks: (D) => {
    if (D['ennis_wade']) Object.assign(D['ennis_wade'].nodes, ennisNodes);
    addOption(D, 'ennis_wade', 'a', { text: 'Does the Glassmother come for her own?', cond: (g) => at(g, DRAKE) === 'ennis', next: 'en1' });
  },
};
