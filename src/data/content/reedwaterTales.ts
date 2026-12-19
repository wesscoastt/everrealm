import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { addOption, at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { REED_DECK, TOWNS } from '../../world/morrow';

// Two more of Reedwater's own stories, in the Glades (owner 2026-10-24, "close to 1000 quests"; to the side-quest bar in
// docs/NARRATIVE_STYLE.md).
//
// rwGlim, A GLIM IN A JAR (Nan Sedge, once the Lantern Pool runs clear): somebody has been cutting her glowcress, a
// handful a night, low down, where a child would reach, and dropping leaves along the east walk. Ollie Reddy, Joan's boy,
// has a glim in a jar under his coat. Glims burned the east walk's roofs on glim night (The Reed Roofs), and his sister
// Mae hasn't slept in the dark since. He caught one to show her they're small. It feeds on the cress, and it's fading.
// Mae isn't afraid of the dark: she's afraid of the jar. Let it go on the marsh ('free'), keep it fed ('keep': Nan's
// pool pays, and Mae goes to her gran's), or, once Mae has told you, ask Nan for a little lamp of cress glass from
// Callis and let the glim go ('lamp').
//
// rwPunt, THE FOURTH YEAR (Orla Pike, once Flood Marks is settled): somebody has painted a fourth year on the flood punt,
// small and shaky, in eel tar, and in that year the water never came over the walks. Lorne Rush says only one man in
// Reedwater uses eel tar for paint: Lem Cottle, at the low end of the west walk. That year the water came over his end
// and nowhere else; nobody fetched the punt, and his wife Nora went down the ladder to the eel traps in the dark. The
// boards at his end stand a hand lower than the rest: the stilts have sunk. Orla scrapes it off ('scrape'), lets it
// stand ('leave'), or, if you've seen the boards, has the low end raised and paints NORA COTTLE beside the year ('raise').

const GLIM = 'rwGlim', PUNT = 'rwPunt';
const T = TOWNS.reedwater, Y = REED_DECK + 1;
const P = (dx: number, dz: number) => ({ x: T.x + 0.5 + dx, z: T.z + 0.5 + dz });
const OLLIE = P(39, 7), MAE = P(39, 9.5), LEM = P(-30, 0), PUNTAT = { x: T.x + 4, z: T.z + 3.4 }, LOW = P(-32, 0);

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (q: string, marks: number) => (g: GameApi) => { g.addMarks(marks); g.setStage(q, 'done'); };

// ================================================================ A Glim in a Jar

const nanNodes: Record<string, DNode> = {
  gj1: n('Somebody’s at my cress again. Not the Assembly this time. A handful a night, cut low, where a child would reach.', { next: 'gj2' }),
  gj2: n('And they drop leaves. Every board along the east walk, a leaf, glowing like a little lamp. You could follow them blind.', { next: 'gj3' }),
  gj3: n('I’m not angry. I want to know what a child wants with glowcress. It isn’t for eating. It tastes of pennies.', {
    options: [{ text: 'I’ll follow the leaves.', effect: (g) => g.setStage(GLIM, 'east') }, { text: 'Not now.' }],
  }),
  gjW: n('The east walk. Follow the leaves.'),
  gL1: n('A lamp? For the Reddy girl?', { next: 'gL2' }),
  gL2: narr('Nan goes into her house and comes back with a little lamp no bigger than an egg. The glass is faintly green.', { next: 'gL3' }),
  gL3: n('Callis glass, with my own cress ground into it. They sent me one when they started buying. It glows all night and never burns anything.', { next: 'gL4' }),
  gL4: n('Tell the boy to let his glim go. Tell the girl it’s from the Lantern Pool. She can come and see where.', { effect: (g) => g.setStage(GLIM, 'lamp') }),
  gjAfter: n((g) => {
    const f = g.flag(GLIM);
    if (f === 'lamp') return 'The Reddy girl came out to the pool with her lamp. She held it over the water to see if the cress would know it. It did.';
    if (f === 'free') return 'My cress is my own again. I saw a glim over the east walk last night, very bright. Probably not the same one. Probably.';
    return 'Still a handful a night. I’ve stopped minding. I’ve started cutting it for him and leaving it on the step.';
  }, { next: 'lnAfter' }),
};

const alf: DialogueTree = {
  start: (g) => {
    const s = at(g, GLIM);
    if (s === 'east') return 'a1';
    if (s === 'mae') return 'aW';
    if (s === 'choose') return 'k1';
    if (s === 'lamp') return 'kL1';
    if (s === 'done') return 'after';
    return 'a0';
  },
  nodes: {
    a0: n('I’m Ollie. Ma’s cutting reed. I’m minding Mae.'),
    a1: narr('A boy of about ten sitting on the east walk with his back to the rail, his coat buttoned over something that glows through the cloth.', { next: 'a2' }),
    a2: n('It’s nothing. It’s a lamp. It’s Ma’s.', { options: [{ text: 'That’s a glim, Ollie. In a jar.', next: 'a3' }] }),
    a3: narr('He unbuttons his coat. In a pickling jar, a glim the size of a plum turns over a bed of cress. Its light is thin.', { next: 'a4' }),
    a4: n('Glims burned our roof on glim night. Since then Mae won’t sleep in the dark. She screams.', { next: 'a5' }),
    a5: n('So I caught one. To show her they’re only small. You can hold them, if you’re quick and you wet your hands.', { next: 'a6' }),
    a6: n('It eats the cress. But every night it’s dimmer. I think it’s dying. Don’t tell Ma.', { effect: (g) => g.setStage(GLIM, 'mae') }),
    aW: n('Mae’s just there. She won’t talk to you. She doesn’t talk to anybody since the fire.'),
    k1: n('Well? It’s dimmer again. What do I do?', {
      options: [
        {
          text: 'Let it go on the marsh tonight. It belongs out there.',
          moral: { id: 'rwGlim:free', tr: { compassion: 1, honesty: 1 }, npc: { rw_ollie: 5, gl_nan: 5 } },
          effect: (g) => g.setFlag(GLIM, 'free'), next: 'kf1',
        },
        {
          text: 'Keep it. Feed it more cress. It might come back.',
          moral: { id: 'rwGlim:keep', tr: { greed: 1 }, npc: { rw_ollie: 10, gl_nan: -15 } },
          effect: (g) => g.setFlag(GLIM, 'keep'), next: 'kk1',
        },
        {
          text: 'Mae doesn’t want a glim. She wants a light that can’t burn. I know where there’s one.',
          cond: (g) => !!g.flag('rwGlimMae'),
          moral: { id: 'rwGlim:lamp', a: 3, tr: { compassion: 2 }, npc: { rw_ollie: 15, rw_mae: 25, gl_nan: 10 }, note: 'Found a frightened child in Reedwater a light that could not burn, and let a glim go home.' },
          next: 'kl1',
        },
      ],
    }),
    kf1: narr('At dusk Ollie takes the lid off at the end of the east walk. The glim sits in the jar a long moment. Then it lifts, and brightens, and goes.', { next: 'kf2' }),
    kf2: n('It was brighter going than it ever was with me. That’s not fair. Mae’s asleep on Ma, anyway. She says that’s better than any lamp.', { effect: finish(GLIM, 60) }),
    kk1: n('More cress. Right. Nan won’t miss a bit more.', { next: 'kk2' }),
    kk2: narr('The glim lives, faint as a coal, on a whole pool’s worth of cress. Mae goes to sleep at her gran’s, on the middle platform, where there aren’t any jars.', { effect: finish(GLIM, 60) }),
    kl1: n('Where?', { options: [{ text: 'Nan Sedge’s. Let me ask her.', effect: (g) => g.setStage(GLIM, 'nan') }] }),
    kL1: narr('Mae takes the little green lamp in both hands and looks at it a long time. Then she looks at Ollie’s jar.', { next: 'kL2' }),
    kL2: n('Let it go home, Ollie.', { as: 'rw_mae', next: 'kL3' }),
    kL3: narr('He does. That night the east walk has two lights on it: a glim going out over the marsh, and a small green one in the Reddys’ window.', {
      effect: (g) => { g.setFlag(GLIM, 'lamp'); g.addMarks(80); g.setStage(GLIM, 'done'); },
    }),
    after: n((g) => {
      const f = g.flag(GLIM);
      if (f === 'lamp') return 'Mae sleeps with the lamp by her pillow. She’s started talking again. Mostly to tell me I’m doing things wrong.';
      if (f === 'free') return 'Sometimes a glim comes and sits on our rail at night. I tell Mae it’s ours. She says don’t be stupid. She looks, though.';
      return 'It’s still alive. Just. Mae’s at Gran’s. I sit with it in the evenings so it isn’t on its own.';
    }),
  },
};

const mae: DialogueTree = {
  start: (g) => (at(g, GLIM) === 'mae' ? 'm1' : at(g, GLIM) === 'done' ? 'after' : 'm0'),
  nodes: {
    m0: narr('A small girl, holding the rail with both hands. She looks at you and says nothing.'),
    m1: narr('A small girl, holding the rail with both hands. She watches Ollie’s coat, where the light is, and doesn’t blink.', { next: 'm2' }),
    m2: n('I’m not scared of the dark.', { next: 'm3' }),
    m3: n('I’m scared of that. It’s one of the ones that burned us. He keeps it under his coat, and at night he puts it under our bed.', { next: 'm4' }),
    m4: n('I want a light that can’t burn anything. That’s all. Nobody asks.', { effect: (g) => { g.setFlag('rwGlimMae', 1); g.setStage(GLIM, 'choose'); } }),
    after: n((g) => (g.flag(GLIM) === 'lamp' ? 'It’s green. It doesn’t burn. I checked. I put my finger on it.' : 'I sleep at Gran’s. It’s fine.')),
  },
};

// ================================================================ The Fourth Year

const orlaNodes: Record<string, DNode> = {
  fp1: n('Somebody’s painted a fourth year on the flood punt. In the night. Small, shaky, and in eel tar, not paint.', { next: 'fp2' }),
  fp2: n('The punt is for the years the water comes over the walks. Three in sixty years. That year it didn’t. I’d know. I was reeve.', { next: 'fp3' }),
  fp3: n('I don’t want to scrape it off without knowing why it’s there. Somebody went to some trouble. Find out who.', {
    options: [{ text: 'I’ll look at the punt.', effect: (g) => g.setStage(PUNT, 'punt') }, { text: 'Not now.' }],
  }),
  fpW: n('The punt’s at the platform’s edge. Somebody in Reedwater knows. Somebody always does.'),
  fo1: n('Well? Who?', { options: [{ text: 'Lem Cottle. It’s the year his wife drowned.', next: 'fo2' }] }),
  fo2: narr('Orla sits down on the edge of the platform.', { next: 'fo3' }),
  fo3: n('Nora Cottle. Nine years. I said at the time she slipped on the ladder. Everybody did. The walks were dry.', { next: 'fo4' }),
  fo4: n('So. A year when it didn’t flood, on the punt that’s for floods. What do I do with it?', {
    options: [
      {
        text: 'Scrape it off. The punt’s for the whole village’s floods.',
        moral: { id: 'rwPunt:scrape', tr: { loyalty: 1 }, npc: { rw_lem: -25, orla_pike: 5 } },
        effect: (g) => g.setFlag(PUNT, 'scrape'), next: 'os1',
      },
      {
        text: 'Leave it. He knows what that year was.',
        moral: { id: 'rwPunt:leave', tr: { compassion: 1 }, npc: { rw_lem: 10 } },
        effect: (g) => g.setFlag(PUNT, 'leave'), next: 'ol1',
      },
      {
        text: 'The boards at his end are a hand lower than the rest. It did flood, there. Raise his end, and put her name by the year.',
        cond: (g) => !!g.flag('rwPuntLow'),
        moral: { id: 'rwPunt:raise', a: 4, tr: { honesty: 2, compassion: 2 }, npc: { rw_lem: 25, orla_pike: 10 }, note: 'Showed Reedwater’s reeve that the low end of the west walk flooded the year Nora Cottle drowned, and had it raised.' },
        effect: (g) => g.setFlag(PUNT, 'raise'), next: 'or1',
      },
    ],
  }),
  os1: narr('Orla scrapes the tar off with her knife, slowly, the way you’d take a splinter out of a child. Lem Cottle stops coming up to the platform.', { effect: finish(PUNT, 70) }),
  ol1: n('Then it stays. And when somebody asks me why there are four years, I’ll have to say. That’s fair. I should have to.', { effect: finish(PUNT, 70) }),
  or1: n('A hand lower. Sunk stilts. And I walked past his end every day for nine years and never looked down.', { next: 'or2' }),
  or2: narr('By the end of the week the whole village has been out with new stilts. The low end stands level with the rest. Orla paints NORA COTTLE beside the year, in proper paint.', { effect: finish(PUNT, 80) }),
  fpAfter: n((g) => {
    const f = g.flag(PUNT);
    if (f === 'raise') return 'Four years on the punt now, and a name. When the children ask, I tell them. Every time.';
    if (f === 'leave') return 'Four years. People ask. I tell them. Lem nods at me now, on the walks. That’s all. It’s enough.';
    return 'Three years on the punt. Clean. Lem doesn’t come up any more. I go down to him with the beer. He takes it.';
  }, { next: 'fmAfter' }),
};

const lorneNodes: Record<string, DNode> = {
  fl1: n('Eel tar? I smoke the eels, I don’t paint with them. There’s only one man in Reedwater daft enough for that.', { next: 'fl2' }),
  fl2: n('Lem Cottle. Low end of the west walk. Tars his traps, tars his door, tarred his own name on my bench once.', { effect: (g) => g.setStage(PUNT, 'lem') }),
};

const lem: DialogueTree = {
  start: (g) => {
    const s = at(g, PUNT);
    if (s === 'lem') return 'l1';
    if (s === 'done') return 'after';
    if (s === 'orla') return 'lW';
    return 'l0';
  },
  nodes: {
    l0: n('Lem Cottle. Eels. Mind the end boards, they’re soft.'),
    l1: narr('An old man at the very end of the west walk, tarring an eel trap. His hands are black to the wrist.', { next: 'l2' }),
    l2: n('The punt? Yes. That’s mine. Somebody had to.', { next: 'l3' }),
    l3: n('That spring the water came up under the walks, like most springs. It didn’t come over the middle. It came over this end.', { next: 'l4' }),
    l4: n('Nora went down the ladder to see to the traps, in the dark, like she always did. The ladder was under water. She didn’t know.', { next: 'l5' }),
    l5: n('Nobody fetched the punt. Nobody up there got their feet wet. So it wasn’t a flood year.', { next: 'l6' }),
    l6: n('It was a flood year here. Nine years I’ve wanted it on that punt. Tell Orla, if you like. I’m too old to hide.', { effect: (g) => g.setStage(PUNT, 'orla') }),
    lW: n('Told her yet? Go on. Mind the end boards on your way.'),
    after: n((g) => {
      const f = g.flag(PUNT);
      if (f === 'raise') return 'Level boards. First time in nine years I can put a bucket down and it doesn’t roll to the water. And her name, in proper paint.';
      if (f === 'leave') return 'It’s there. I go and look at it most mornings. That’s all I wanted. Somebody else to see it.';
      return 'Scraped. Clean as if it never was. Well. I know what year it was.';
    }),
  },
};

// ================================================================ The quests

const quests: Record<string, QuestDef> = {
  [GLIM]: {
    id: GLIM, name: 'A Glim in a Jar', region: 'glades', depth: 'quest',
    notes: (g, s) => {
      if (s === 'east') return 'Somebody cuts Nan Sedge’s glowcress a handful a night, low down, and drops leaves along Reedwater’s east walk. Follow them.';
      if (s === 'mae') return 'Ollie Reddy has a dying glim in a jar, fed on Nan’s cress. He caught it to show his sister Mae they’re small. Glims burned their roof. Talk to Mae.';
      if (s === 'choose') return 'Mae isn’t afraid of the dark. She’s afraid of the jar, and wants a light that can’t burn anything. Talk to Ollie.';
      if (s === 'nan') return 'Ask Nan Sedge for a light that can’t burn.';
      if (s === 'lamp') return 'Nan gave me a little lamp of Callis glass with her own cress ground into it. Take it to the Reddy children.';
      const f = g.flag(GLIM);
      return f === 'lamp' ? 'Mae has a green lamp by her pillow, and Ollie let the glim go home.'
        : f === 'free' ? 'Ollie let the glim go on the marsh. Mae sleeps on her mother.'
        : 'Ollie keeps the glim alive on Nan’s cress. Mae sleeps at her gran’s.';
    },
    objectives: (_g, s) => (s === 'east' ? [{ text: 'Follow the cress leaves along the east walk', marker: 'rw_ollie' }]
      : s === 'mae' ? [{ text: 'Talk to Mae Reddy', marker: 'rw_mae' }]
      : s === 'choose' ? [{ text: 'Talk to Ollie Reddy', marker: 'rw_ollie' }]
      : s === 'nan' ? [{ text: 'Ask Nan Sedge for a light', marker: 'gl_nan' }]
      : s === 'lamp' ? [{ text: 'Take Nan’s lamp to the Reddy children', marker: 'rw_ollie' }] : []),
    marks: (g, s): Marks => (!s ? (g.stage('glLantern') === 'done' ? { gl_nan: '!' } : {}) : s === 'east' || s === 'choose' || s === 'lamp' ? { rw_ollie: '?' } : s === 'mae' ? { rw_mae: '?' } : s === 'nan' ? { gl_nan: '?' } : {}),
    walk: { cast: ['gl_nan', 'rw_ollie', 'rw_mae'], from: { quests: { glLantern: 'done' } } },
  },
  [PUNT]: {
    id: PUNT, name: 'The Fourth Year', region: 'glades', depth: 'quest',
    notes: (g, s) => {
      if (s === 'punt') return 'Somebody has painted a fourth year on Reedwater’s flood punt, in a year the water never came over the walks. Orla Pike wants to know who. Look at the punt.';
      if (s === 'tar') return 'The year is painted in eel tar, small and shaky. Lorne Rush smokes the village’s eels.';
      if (s === 'lem') return 'Only Lem Cottle paints with eel tar. He lives at the low end of the west walk.';
      if (s === 'orla') return 'That year the water came over Lem’s end of the walk and nowhere else. His wife Nora went down the ladder in the dark. Tell Orla Pike. His end of the walk might be worth a look.';
      const f = g.flag(PUNT);
      return f === 'raise' ? 'The village raised the low end of the west walk. NORA COTTLE is painted beside the fourth year.'
        : f === 'leave' ? 'The fourth year stays on the punt. Orla tells whoever asks.'
        : 'Orla scraped the fourth year off the punt.';
    },
    objectives: (g, s) => (s === 'punt' ? [{ text: 'Look at the flood punt', marker: 'rwPuntYear' }]
      : s === 'tar' ? [{ text: 'Ask Lorne Rush about eel tar', marker: 'tam_rush' }]
      : s === 'lem' ? [{ text: 'Find Lem Cottle at the end of the west walk', marker: 'rw_lem' }]
      : s === 'orla' ? [{ text: 'Tell Orla Pike', marker: 'orla_pike' }, { text: 'Look at the boards at Lem’s end (optional)', done: !!g.flag('rwPuntLow'), marker: 'rwLowWalk' }] : []),
    marks: (g, s): Marks => (!s ? (g.stage('mwFlood') === 'done' ? { orla_pike: '!' } : {}) : s === 'tar' ? { tam_rush: '?' } : s === 'lem' ? { rw_lem: '?' } : s === 'orla' ? { orla_pike: '?' } : {}),
    walk: { cast: ['orla_pike', 'tam_rush', 'rw_lem'], from: { quests: { reedLizards: 'done', mwFlood: 'done' } } },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'rwPuntYear', x: PUNTAT.x, z: PUNTAT.z, y: Y, label: 'Look at the flood punt', radius: 2.4, look: 'none',
    when: (g) => at(g, PUNT) === 'punt',
    use: (g) => { g.setStage(PUNT, 'tar'); g.toast('Three years in white paint along the bottom. A fourth, small and shaky, in black eel tar. It still smells of smoke.'); } },
  { land: 'morrow', id: 'rwLowWalk', x: LOW.x, z: LOW.z, y: Y, label: 'Look at the boards', radius: 2.2, look: 'none',
    when: (g) => at(g, PUNT) === 'orla' && !g.flag('rwPuntLow'),
    use: (g) => { g.setFlag('rwPuntLow', 1); g.toast('The end boards sit a hand lower than the rest of the walk. The stilts under them have sunk into the mud. A spring tide would come over here first, and only here.'); } },
];

const L = { skin: '#d8a880', eyes: '#3a2a1e', boots: '#2a2018' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'rw_ollie', name: 'Ollie Reddy', title: 'Joan Reddy’s boy', look: { ...L, hair: '#8a5a2a', hairStyle: 1, tunic: '#5a6a4a', trim: '#3a4a2a', trousers: '#4a3a2a', build: 0.7, height: 0.8, age: 0.1 },
    schedule: [{ from: 0, to: 24, at: [OLLIE.x, OLLIE.z], y: Y, face: [OLLIE.x, OLLIE.z - 3], anim: 'idle' }], barks: ['It’s nothing. It’s a lamp.'] },
  { land: 'morrow', id: 'rw_mae', name: 'Mae Reddy', title: 'Joan Reddy’s girl', look: { ...L, frame: 'f', hair: '#a86a3a', hairStyle: 2, tunic: '#8a6a5a', trim: '#e8d8b0', trousers: '#4a3a2a', lashes: true, build: 0.6, height: 0.68, age: 0.05 },
    schedule: [{ from: 0, to: 24, at: [MAE.x, MAE.z], y: Y, face: [OLLIE.x, OLLIE.z], anim: 'idle' }], barks: [] },
  { land: 'morrow', id: 'rw_lem', name: 'Lem Cottle', title: 'Eels, the west walk', look: { ...L, hair: '#c8c4bc', hairStyle: 3, facial: 2, tunic: '#4a4a3a', trim: '#2a2a1a', trousers: '#3a3a2a', apron: true, build: 0.95, age: 0.85 },
    schedule: [{ from: 0, to: 24, at: [LEM.x, LEM.z], y: Y, face: [LEM.x - 3, LEM.z], anim: 'idle' }], barks: ['Mind the end boards.'] },
];

export const REEDWATER_TALES: RegionContent = {
  id: 'reedwaterTales',
  npcs: NPCS,
  dialogue: { rw_ollie: alf, rw_mae: mae, rw_lem: lem },
  quests,
  things,
  hooks: (D) => {
    hook(D, 'gl_nan', (g) => {
      if (at(g, 'glLantern') !== 'done') return undefined;
      const s = at(g, GLIM);
      return !s ? 'gj1' : s === 'nan' ? 'gL1' : s === 'done' ? 'gjAfter' : 'gjW';
    }, nanNodes);
    hook(D, 'orla_pike', (g) => {
      if (at(g, 'mwFlood') !== 'done') return undefined;
      const s = at(g, PUNT);
      return !s ? 'fp1' : s === 'orla' ? 'fo1' : s === 'done' ? 'fpAfter' : 'fpW';
    }, orlaNodes);
    if (D['tam_rush']) Object.assign(D['tam_rush'].nodes, lorneNodes);
    addOption(D, 'tam_rush', 'a', { text: 'Who in Reedwater paints with eel tar?', cond: (g) => at(g, PUNT) === 'tar', next: 'fl1' });
  },
};
