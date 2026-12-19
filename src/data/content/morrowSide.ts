import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { QuestDef } from '../quests';
import type { QuestSpawn } from '../places_regional';
import { addOption, at, hook, killed, type Marks } from './kit';
import type { RegionContent } from './types';

// Morrow's side stories, in the towns of the wilds (see morrowTowns.ts for the people).
//
// mwNights, THE LONG NIGHTS (Ivo Larch, lamplighter, Branchley; after his Lampwick): the Wold folk
// paint every doorpost on the old road with lamp-moth dust before the long nights. You brought him the
// dust; he did the trees, but his hands shake on the brush now, and three posts are left: Mags's, the
// Briar end and the widow Fenn's. Paint them, and he gives you his brush: next year, if you're passing.
// 'paint' -> 'brush' -> done.
//
// mwSalt, THE FOURTH WELL (Ennis Wade, Tenwells): one of the fort's ten wells went salt overnight. The
// caravan folk blame the storm-hunters' copper rod; Ennis tastes rock salt, in lumps. Outside the east
// wall, empty sacks stamped with a white hand: the salt reavers, whose own wells a day north charge a
// mark a skin. 'well' -> 'cass' -> 'reavers' (Cass rides out; you go first and break the reavers at
// their wells) -> 'cassBack' -> done, or done at once ('quiet': a new well sunk, and nobody tells the
// reavers it worked). Choice mwSalt = 'ride' | 'quiet'.
//
// mwFlood, FLOOD MARKS (Orla Pike, reeve of Reedwater; after her Sawgrass job): this spring's flood came
// up past every mark on the meeting post, her grandmother's included, and the Assembly in Callis says
// Reedwater should move inland to its new terraces, for its own good. Out in the sawgrass stand three
// flood-stones older than the post. Read them: the oldest has the high water a hand above your head, and
// under it a stilt house drawn in five lines, still standing. 'stones' -> 'orla' -> done. Choice mwFlood
// = 'stilts' (Reedwater raises its stilts a block, its own way) | 'masons' (the Assembly sends masons,
// and a levy with them).

// Rewritten 2026-12-12 (side quest bar):
//   mwNights: Ivo never paints the widow Fenn's post. Her husband Aled fell from the east tree lighting lamps, with
//     Ivo on the ladder below. She tells you at her post. Take the brush, or give it back and tell him to paint hers
//     himself next year (mwNightsBrush = 'took' | 'back'). If you know about his eyes (woldLampsEyes), he says so.
//   mwSalt: the reavers' tally at their wells reads "six sacks rock salt, E. Wade, midsummer". Ennis salted his own
//     well to sell water by the skin. Cass asks: the yard hears it ('named'), or Ennis pays for the new well
//     ('paid'). mwSaltEnnis.
//     Regraded 2026-12-18: Ennis paid for the sacks and paid one of the reavers, Dace, to carry them in at night
//     (Drinks First, tenwellsMore.ts, reads mwSaltEnnis). At their wells Sarn, their headman, talks first: he hands
//     over the tally board and the reavers move on ahead of Cass (mwSaltReavers = 'left'), or you fight them for it
//     ('fought').
//   mwFlood: the back of the oldest stone shows Reedwater went inland once and came back. Orla's grandmother kept
//     it from Callis. Show the front ('stilts') or both sides ('masons').
const MX = 6400;
const NIGHTS = 'mwNights', SALT = 'mwSalt', FLOOD = 'mwFlood';
/** Reedwater's flood-stones out in the sawgrass round the stilts, the oldest farthest out. */
const STONES: [string, number, number, string][] = [
  ['mwStone1', MX + 1222.5, 2512.5, 'Cut deep and worn soft: a wavy line, and beside it a bundle of reeds. The line is at your knee.'],
  ['mwStone2', MX + 1292.5, 2582.5, 'A wavy line at your waist, and four strokes beside it. Four years, or four days. Nobody wrote which.'],
  ['mwStone3', MX + 1250.5, 2590.5, 'The oldest. The wavy line is a hand above your head, and under it a stilt house in five lines. On the back, newer cuts: a house on a hill, an arrow, and the stilt house again.'],
];
/** Branchley's old road (sites buildBranchley: the street along x at the town's middle), three doorposts along it. */
const POSTS: [string, number, number][] = [['mwPostA', MX + 715.5, 1633.5], ['mwPostB', MX + 742.5, 1633.5], ['mwPostC', MX + 758.5, 1626.5]];
/** Tenwells (sites: the fort round a yard of wells): the fourth well, and the gully outside the east wall. */
const WELL: [number, number] = [MX + 1052.5, -211.5], GULLY: [number, number] = [MX + 1092.5, -196.5];
/** The reavers' wells, a day north of the fort out in the glare. */
const REAVER_WELLS: [number, number][] = [[MX + 1040, -330], [MX + 1046, -336], [MX + 1034, -338]];

const items: ItemDef[] = [
  { id: 'reaver_sack', name: 'An empty salt sack', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'bag', a: '#e8e0d0', b: '#8a7a5a' }, desc: 'Coarse sacking, gritty with rock salt, stamped with a white hand: the salt reavers\' mark.' },
  { id: 'ivos_brush', name: 'Ivo\'s brush', kind: 'collectible', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'log', a: '#ffb040', b: '#6a4a2a' }, desc: 'A lamplighter\'s brush, the bristles stiff with forty years of lamp-moth dust. It glows a little in the dark, still.' },
];

// ---------------------------------------------------------------- The Long Nights
const ivoNodes: Record<string, DNode> = {
  ln1: {
    text: 'The posts are glowing all down the old road. Your dust. I\'ve a harder thing to ask you now.',
    options: [{ text: 'Go on.', next: 'ln2' }, { text: 'Another time.' }],
  },
  ln2: {
    text: (g) => (g.flag('woldLampsEyes') ? 'You know about my eyes. I did the trees by feel. I can\'t do the doorposts. Three are left: Mags\'s, the Briar end, and the widow Fenn\'s.' : 'My hands shake on the brush. I did the trees, but I can\'t do the doorposts. Three are left: Mags\'s, the Briar end, and the widow Fenn\'s.'),
    options: [{ text: 'I\'ll paint them.', effect: (g) => g.setStage(NIGHTS, 'paint') }, { text: 'Not tonight.' }],
  },
  lnWait: { text: 'The three posts on the old road. Mags\'s, the Briar end, and the widow Fenn\'s.', options: [{ text: 'Going.' }] },
  ln5: {
    text: 'Look at that. You can see the whole road from here. Forty years I\'ve done that.',
    options: [{ text: 'You\'ll do it next year.', next: 'ln6' }],
  },
  ln6: {
    text: 'No. Take the brush. Next year, if you\'re passing. Somebody has to, and you\'ve the hand for it.',
    options: [
      { text: 'I\'ll come back.', moral: { id: 'mwNights:took', tr: { loyalty: 1 }, npc: { ivo_larch: 10 } }, effect: (g) => { g.give('ivos_brush'); g.addMarks(150); g.setFlag('mwNightsBrush', 'took'); g.setStage(NIGHTS, 'done'); }, next: 'ln7' },
      { text: 'The widow Fenn told me about Aled. You paint her post next year. Yourself.', moral: { id: 'mwNights:back', tr: { courage: 1, compassion: 1 }, npc: { ivo_larch: 5 } }, effect: (g) => { g.addMarks(150); g.setFlag('mwNightsBrush', 'back'); g.setStage(NIGHTS, 'done'); }, next: 'ln8' },
    ],
  },
  ln7: { text: 'Good. It still glows a little. Don\'t let anybody tell you that\'s the dust. It\'s the forty years.' },
  ln8: { text: 'She told you. Twenty years she hasn\'t said his name to me. I was on the ladder. I had the lamp. He reached for it.', next: 'ln9' },
  ln9: { text: 'Mine, next year. Hers. All right. If my eyes hold. Somebody can stand by and tell me where the post is.' },
  lnAfter: { text: (g) => (g.flag('mwNightsBrush') === 'back' ? 'The widow Fenn brought me soup. She didn\'t say anything. She left the bowl on my step. I\'ve not washed it.' : 'The road\'s still glowing. Widow Fenn says she came home by it every night this week, and she never goes out.'), options: [{ text: 'Good.' }] },
};


// ---------------------------------------------------------------- The Fourth Well
const ennisNodes: Record<string, DNode> = {
  sw1: {
    text: 'The fourth well\'s gone salt. Overnight. Ten wells in this yard, and three hundred years of nobody spoiling one.',
    options: [{ text: 'How does a well go salt?', next: 'sw2' }],
  },
  sw2: {
    text: 'The caravan folk say the storm-hunters\' rod: lightning in the water. Cass says rot. Taste it yourself, then look outside the east wall.',
    options: [{ text: 'Why the east wall?', next: 'sw3' }],
  },
  sw3: {
    text: 'Because if somebody did this, they carried the salt, and the east gate\'s the one nobody watches.',
    options: [{ text: 'I\'ll look.', effect: (g) => g.setStage(SALT, 'well') }, { text: 'Not now.' }],
  },
  swWait: { text: 'Taste the fourth well. Then the gully outside the east wall.', options: [{ text: 'Going.' }] },
  swAfter: {
    text: (g) => (g.flag('mwSaltEnnis') === 'named' ? 'They read it out in the yard. Nobody buys my water now. I\'m selling rope. You can\'t drink rope.' : g.flag('mwSaltEnnis') === 'paid' ? 'The new well\'s sweet. I paid for it. Every mark. Don\'t look at me like that. I know.' : 'New well\'s sweet. Deeper than the old one. The reavers are still waiting for the caravans, and they\'re not coming.'),
    options: [{ text: 'Good.' }],
  },
};

const fought = (g: GameApi) => g.flag('mwSaltReavers') === 'fought';
const sarn: DialogueTree = {
  start: () => 'r1',
  nodes: {
    r1: { speaker: 'narrator', text: 'A lean man with a white hand painted on his hood, sitting on the kerb of the nearest well with a skin across his knees. Two others stand up behind him. He doesn\'t.', next: 'r2' },
    r2: { text: 'You\'ve come from Tenwells about your well. Sit, if you like. Water\'s a mark a skin.', next: 'r3' },
    r3: {
      text: 'Sarn. I run these wells. Go on, then. Say it.',
      options: [
        { text: 'You salted the fourth well.', next: 'r4' },
        { text: 'Cass Moran is a day behind me with the fort\'s guards.', next: 'r4' },
      ],
    },
    r4: { text: 'We sold salt. Six sacks, rock salt, at midsummer. Somebody inside your walls paid for them, and paid one of mine to carry them in at night.', next: 'r5' },
    r5: { text: 'It\'s on the board at the well-head. We keep honest books. Out here nobody else does.', next: 'r6' },
    r6: {
      text: 'So. Is it the board you want, or us?',
      options: [
        { text: 'The board. Then move on before Cass gets here.', moral: { id: 'mwSalt:left', tr: { compassion: 1 } }, next: 'rL', effect: (g) => { g.setFlag('mwSaltReavers', 'left'); g.setStage(SALT, 'cassBack'); } },
        { text: 'You spoiled the only water for a day in any direction. Stand up.', moral: { id: 'mwSalt:fought', tr: { courage: 1, cruelty: 1 } }, next: 'rF', effect: (g) => { g.setFlag('mwSaltReavers', 'fought'); g.setFlag('mwSaltReaversBase', killed(g, 'mwReavers')); } },
      ],
    },
    rL: { text: 'Cass Moran will fill these in. There are other wells. Take the board. And ask your fort who\'s been doing well out of the salt.' },
    rF: { text: 'Standing, then.' },
  },
};

const cassNodes: Record<string, DNode> = {
  cs1: {
    text: 'A white hand. The reavers. Their own wells are a day north, and they charge a mark a skin.',
    options: [{ text: 'One salt well here, and the caravans go round by theirs.', next: 'cs2' }],
  },
  cs2: {
    text: 'That\'s it exactly. I can ride out with the guards. Or we sink a new well and say nothing, and the reavers never know it worked.',
    options: [
      { text: 'Ride out. I\'ll go first.', next: 'csRide' },
      { text: 'Sink a new well. Say nothing.', next: 'csQuiet' },
    ],
  },
  csRide: {
    text: 'Then go. Their wells are a day north, out in the glare. Break whoever\'s guarding them. The guards and I will follow and fill them in.',
    options: [{ text: 'Going.', effect: (g) => { g.take('reaver_sack'); g.setFlag('mwSalt', 'ride'); g.setStage(SALT, 'reavers'); } }],
  },
  csQuiet: {
    text: 'Quiet, then. Ennis will dig deeper than the old one. Here, for your nose. You found it before the caravans did.',
    options: [{ text: 'Good luck with the digging.', effect: (g) => { g.take('reaver_sack'); g.addMarks(150); g.setFlag('mwSalt', 'quiet'); g.setStage(SALT, 'done'); } }],
  },
  csWait: { text: 'Their wells, a day north, out in the glare.', options: [{ text: 'What have you got?', effect: (g) => g.openShop('cass_moran'), cond: (g) => at(g, 'tenReavers') === 'done' }, { text: 'Going.' }] },
  csBack: { speaker: 'narrator', text: (g) => (fought(g) ? 'You give Cass the reavers\' tally board from the well-head. She reads the last line aloud: "Six sacks rock salt. E. Wade. Midsummer. Carried by Dace."' : 'You give Cass the tally board Sarn handed you. The reavers were gone when her guards came up. She reads the last line aloud: "Six sacks rock salt. E. Wade. Midsummer. Carried by Dace."'), next: 'csBack2' },
  csBack2: { text: 'Ennis. Ennis sells water by the skin. One salt well, and every train buys twice as many. And he paid a reaver to carry it in.', next: 'csBack2b' },
  csBack2b: { text: 'He sent you to the east gate himself. He must have thought nobody out here could read.', next: 'csBack3' },
  csBack3: { text: 'We filled their wells in. That part\'s done. What about him?', options: [
    { text: 'Read the tally out in the yard. Let the fort judge him.', moral: { id: 'mwSalt:named', tr: { honesty: 2, courage: 1 }, npc: { cass_moran: 10, ennis_wade: -30 } }, effect: (g) => { g.addMarks(260); g.setFlag('mwSaltEnnis', 'named'); g.setStage(SALT, 'done'); }, next: 'csNamed' },
    { text: 'He pays for the new well. Every mark. And he knows we know.', moral: { id: 'mwSalt:paid', tr: { compassion: 1, deception: 1 }, npc: { cass_moran: 5, ennis_wade: -5 } }, effect: (g) => { g.addMarks(260); g.setFlag('mwSaltEnnis', 'paid'); g.setStage(SALT, 'done'); }, next: 'csPaid' },
  ] },
  csNamed: { text: 'The yard can have him. Three hundred years of wells and he spoiled one for skins. Here: the company\'s thanks, and mine.' },
  // (the tally names the carrier too: Drinks First, tenwellsMore.ts)
  csPaid: { text: 'A new well on his coin, and he keeps his stall. Some would call that soft. I call it a deeper well. Here: the company\'s thanks.' },
};

// ---------------------------------------------------------------- Flood Marks
const orlaNodes: Record<string, DNode> = {
  fm1: {
    text: 'This spring\'s flood came up past every mark on the meeting post. My grandmother\'s too.',
    options: [{ text: 'Was anyone hurt?', next: 'fm2' }, { text: 'Bad luck.' }],
  },
  fm2: {
    text: 'Nobody. The stilts held. But the Assembly in Callis says we should move inland, to their new terraces. For our own good. They\'ll send carts.',
    options: [{ text: 'Do you want to go?', next: 'fm3' }],
  },
  fm3: {
    text: 'No. There are flood-stones out in the sawgrass, older than the post. If one stands higher than this spring, we\'ve been here before and stayed. Read them for me?',
    options: [{ text: 'I\'ll read them.', effect: (g) => g.setStage(FLOOD, 'stones') }, { text: 'Not now.' }],
  },
  fmWait: { text: 'Three stones, out in the sawgrass round the walks. The oldest is farthest out.', options: [{ text: 'Going.' }] },
  fm4: {
    text: 'A hand above your head, and a stilt house drawn under it, standing. Two hundred years, maybe more.',
    options: [{ text: 'They stayed. Then they went inland. Then they came back. It\'s on the back.', next: 'fm4b' }],
  },
  fm4b: { text: 'You turned it over. Nobody turns it over. My grandmother showed me the back when I was ten and told me never to tell a Callis man.', next: 'fm4c' },
  fm4c: { text: 'They went up onto the high ground once, after a flood like this. The wells were bitter, the children sickened, and they walked back down and built again.', next: 'fm4d' },
  fm4d: { text: 'If Callis sees that, they\'ll only read the first half. "You moved before. You can again."', next: 'fm5' },
  fm5: {
    text: 'So what do I tell Callis?',
    options: [
      { text: 'Show them the front. Raise the stilts a block, Reedwater\'s own way.', moral: { id: 'mwFlood:stilts', tr: { loyalty: 1, deception: 1 }, npc: { orla_pike: 10 } }, next: 'fmStilts' },
      { text: 'Show them both sides. The back is the argument: they tried, and it failed.', moral: { id: 'mwFlood:masons', tr: { honesty: 2, courage: 1 }, npc: { orla_pike: 5 } }, next: 'fmMasons' },
    ],
  },
  fmStilts: {
    text: 'Our own way. Tam will grumble about cutting larch all winter, and then he\'ll cut more than anyone. Here. For the walk.',
    options: [{ text: 'Good luck with the larch.', effect: (g) => { g.addMarks(140); g.give('reed_beer', 2); g.setFlag('mwFlood', 'stilts'); g.setStage(FLOOD, 'done'); } }],
  },
  fmMasons: {
    text: 'Both sides. My grandmother will turn over in the mud. If they read it right, they\'ll send masons, and a levy behind them. Here. For the walk.',
    options: [{ text: 'It\'s a fair trade.', effect: (g) => { g.addMarks(140); g.setFlag('mwFlood', 'masons'); g.setStage(FLOOD, 'done'); } }],
  },
  fmAfter: {
    text: (g) => (g.flag('mwFlood') === 'stilts' ? 'Half the houses are up a block already. Tam\'s cut more larch than anyone. The back of the stone stays in the mud, where it belongs.' : 'They read it right. The masons came with the levy-man a day behind. A Callis clerk copied the back of the stone into a book. It feels like being undressed.'),
    options: [{ text: 'Good.' }],
  },
};

const quests: Record<string, QuestDef> = {
  [FLOOD]: {
    id: FLOOD, name: 'Flood Marks', region: 'glades', depth: 'quest',
    notes: (g, s) => {
      if (s === 'stones') return 'This spring\'s flood rose past every mark on Reedwater\'s meeting post, and the Assembly wants the village moved inland. Orla Pike wants the old flood-stones in the sawgrass read: if one stands higher, they\'ve been here before and stayed.';
      if (s === 'orla') return 'The oldest flood-stone has the water a hand above my head and a stilt house under it. On the back: a house on a hill, an arrow, and the stilt house again. Orla should hear it.';
      return g.flag('mwFlood') === 'stilts' ? 'Reedwater once went inland and came back; Orla\'s grandmother kept it from Callis, and so did we. Reedwater raised its stilts a block its own way.' : 'Reedwater once went inland and came back. We showed Callis both sides of the stone, and the Assembly sent masons to put stone feet under the walks, and a levy with them.';
    },
    objectives: (g, s) => (s === 'stones' ? STONES.map(([id], i) => ({ text: ['Read the flood-stone south-west of the walks', 'Read the flood-stone south-east of the walks', 'Read the oldest flood-stone, farthest out'][i], marker: id, done: !!g.flag(id) }))
      : s === 'orla' ? [{ text: 'Go back to Orla Pike', marker: 'orla_pike' }] : []),
    marks: (_g, s): Marks => (s === 'orla' ? { orla_pike: '?' } : {}),
    walk: { cast: ['orla_pike'], from: { quests: { reedLizards: 'done' } } },
  },
  [NIGHTS]: {
    id: NIGHTS, name: 'The Long Nights', region: 'amberwold', depth: 'quest',
    notes: (g, s) => {
      if (s === 'paint') return 'The moth dust I brought Ivo Larch is ground and ready, but his hands shake on the brush. He asked me to paint the three doorposts left on the old road.';
      if (s === 'brush') return 'The old road glows. Ivo will want to see it.';
      return g.flag('mwNightsBrush') === 'back' ? 'The widow Fenn\'s husband Aled fell from the east tree lighting lamps, with Ivo on the ladder below. I gave Ivo his brush back, and told him to paint her post himself next year.' : 'Ivo gave me his brush. Next year, if I\'m passing.';
    },
    objectives: (g, s) => {
      if (s === 'brush') return [{ text: 'Go back to Ivo Larch', marker: 'ivo_larch' }];
      if (s === 'paint') return POSTS.map(([id], i) => ({ text: ['Paint Mags Briar\'s doorpost', 'Paint the post at the Briar end', 'Paint the widow Fenn\'s doorpost'][i], marker: id, done: !!g.flag(id) }));
      return [];
    },
    marks: (_g, s): Marks => (s === 'brush' ? { ivo_larch: '?' } : {}),
    walk: { cast: ['ivo_larch'], from: { quests: { woldLamps: 'done' } } },
  },
  [SALT]: {
    id: SALT, name: 'The Fourth Well', region: 'glassflats', depth: 'quest',
    notes: (g, s) => {
      if (s === 'well') return 'One of Tenwells\' ten wells went salt overnight. Ennis Wade wants me to taste it, then look in the gully outside the east wall.';
      if (s === 'cass') return 'Rock salt in the well, in lumps, and empty sacks outside the east wall stamped with a white hand: the salt reavers. Cass Moran runs the caravans.';
      if (s === 'reavers') return `The reavers salted the well to send the caravans round by their own, a day north, at a mark a skin. Cass will follow me out and fill their wells in. (${Math.min(3, killed(g, 'mwReavers'))}/3)`;
      if (s === 'cassBack') return 'The reavers at their wells are broken, and their tally board says who bought the salt. Cass should see it.';
      if (g.flag('mwSaltEnnis') === 'named') return 'Ennis Wade bought the salt from the reavers and salted his own well, to sell water by the skin. Cass read the tally out in the yard.';
      if (g.flag('mwSaltEnnis') === 'paid') return 'Ennis Wade bought the salt from the reavers and salted his own well, to sell water by the skin. He paid for the new well, and keeps his stall.';
      return g.flag('mwSalt') === 'ride' ? 'We broke the reavers at their wells and filled them in with their own salt. The caravans water at Tenwells again.' : 'Ennis sank a new well, deeper, and nobody told the reavers it worked.';
    },
    objectives: (g, s) => {
      if (s === 'well') return [
        { text: 'Taste the fourth well', marker: 'mwWell', done: !!g.flag('mwTasted') },
        { text: 'Look in the gully outside the east wall', marker: 'mwGully', done: g.count('reaver_sack') > 0 },
      ];
      if (s === 'cass') return [{ text: 'Show the sack to Cass Moran', marker: 'cass_moran' }];
      if (s === 'reavers') return fought(g) ? [{ text: `Break the reavers at their wells (${Math.min(3, killed(g, 'mwReavers') - Number(g.flag('mwSaltReaversBase') ?? 0))}/3)` }] : [{ text: 'Go to the reavers\' wells, a day north', marker: 'mw_sarn' }];
      return s === 'cassBack' ? [{ text: 'Go back to Cass Moran', marker: 'cass_moran' }] : [];
    },
    advance: (g, s) => (s === 'reavers' && fought(g) && killed(g, 'mwReavers') - Number(g.flag('mwSaltReaversBase') ?? 0) >= 3 ? 'cassBack' : null),
    marks: (_g, s): Marks => (s === 'cass' || s === 'cassBack' ? { cass_moran: '?' } : {}),
    walk: { cast: ['ennis_wade', 'cass_moran'] },
  },
};

const spawns: QuestSpawn[] = [
  { land: 'morrow', tag: 'mwReavers', type: 'saltreaver', at: REAVER_WELLS, when: (g) => at(g, SALT) === 'reavers' && fought(g) },
];

const post = ([id, x, z]: [string, number, number], text: string) => ({
  id, x, z, label: 'Paint the doorpost', radius: 2.4,
  when: (g: GameApi) => at(g, NIGHTS) === 'paint' && !g.flag(id),
  use: (g: GameApi) => {
    g.setFlag(id, 1);
    g.toast(text);
    if (POSTS.every(([k]) => g.flag(k))) g.setStage(NIGHTS, 'brush');
  },
});

const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'mw_sarn', name: 'Sarn', title: 'The salt reavers\' wells', look: { skin: '#a8704a', hair: '#2a1e16', hairStyle: 1, facial: 2, eyes: '#3a2a1e', tunic: '#d8c8a0', trim: '#5a4a3a', trousers: '#8a7a5a', boots: '#5a4a3a', hat: 'kerchief', hatColor: '#e8e0d0', cape: '#c8b890', build: 0.9, age: 0.5 },
    schedule: [{ from: 0, to: 24, at: [REAVER_WELLS[0][0] + 2.5, REAVER_WELLS[0][1] + 2.5], face: [REAVER_WELLS[0][0], REAVER_WELLS[0][1]], anim: 'seated' }],
    when: (g) => at(g, SALT) === 'reavers' && !fought(g),
    barks: ['A mark a skin.', 'Honest books.'] },
];

export const MORROW_SIDE_CONTENT: RegionContent = {
  id: 'morrowSide', items, quests, spawns, npcs: NPCS,
  dialogue: { mw_sarn: sarn },
  things: [
    ...STONES.map(([id, x, z, text]) => ({
      id, x, z, label: 'Read the flood-stone', radius: 2.6,
      when: (g: GameApi) => at(g, FLOOD) === 'stones' && !g.flag(id),
      use: (g: GameApi) => { g.setFlag(id, 1); g.toast(text); if (STONES.every(([k]) => g.flag(k))) g.setStage(FLOOD, 'orla'); },
    })),
    post(POSTS[0], 'Grey dust on grey wood. It doesn\'t look like much until you step back into the shade, and it\'s faintly gold.'),
    post(POSTS[1], 'The post at the Briar end, where the old road leaves the town. You give it two coats. It\'s the one people see first.'),
    post(POSTS[2], 'The widow Fenn\'s post. The door opens while you work. "He never paints mine himself. Not since Aled fell from the east tree, with Ivo on the ladder under him."'),
    {
      id: 'mwWell', x: WELL[0], z: WELL[1], label: 'Taste the fourth well', radius: 2.6,
      when: (g: GameApi) => at(g, SALT) === 'well' && !g.flag('mwTasted'),
      use: (g: GameApi) => { g.setFlag('mwTasted', 1); g.toast('Brine. And not from lightning: there\'s grit at the bottom of the dipper, rock salt, still in lumps.'); if (g.count('reaver_sack') > 0) g.setStage(SALT, 'cass'); },
    },
    {
      id: 'mwGully', x: GULLY[0], z: GULLY[1], label: 'Search the gully', radius: 3,
      when: (g: GameApi) => at(g, SALT) === 'well' && g.count('reaver_sack') === 0,
      use: (g: GameApi) => { if (!g.give('reaver_sack')) return; g.toast('Empty sacks in the gully, a dozen of them, gritty with salt. Each one stamped with a white hand.'); if (g.flag('mwTasted')) g.setStage(SALT, 'cass'); },
    },
  ],
  hooks: (D) => {
    // (after her own job, Sawgrass, is done)
    hook(D, 'orla_pike', (g) => (g.stage('reedLizards') !== 'done' ? undefined : !at(g, FLOOD) ? 'fm1' : at(g, FLOOD) === 'orla' ? 'fm4' : at(g, FLOOD) === 'done' ? 'fmAfter' : 'fmWait'), orlaNodes);
    // (after his own job, Lampwick, is done: the dust's in, and now it's the painting)
    hook(D, 'ivo_larch', (g) => (g.stage('woldLamps') !== 'done' ? undefined : !at(g, NIGHTS) ? 'ln1' : at(g, NIGHTS) === 'brush' ? 'ln5' : at(g, NIGHTS) === 'done' ? 'lnAfter' : 'lnWait'), ivoNodes);
    // (Ennis keeps his shop: the well is something he brings up, not his greeting)
    hook(D, 'ennis_wade', () => undefined, ennisNodes);
    addOption(D, 'ennis_wade', 'a', { text: 'You keep looking at the wells.', next: 'sw1', cond: (g) => !at(g, SALT) });
    addOption(D, 'ennis_wade', 'a', { text: 'About the fourth well.', next: 'swWait', cond: (g) => !!at(g, SALT) && at(g, SALT) !== 'done' });
    addOption(D, 'ennis_wade', 'a', { text: 'How are the wells?', next: 'swAfter', cond: (g) => at(g, SALT) === 'done' });
    hook(D, 'cass_moran', (g) => (at(g, SALT) === 'cass' && g.count('reaver_sack') > 0 ? 'cs1' : at(g, SALT) === 'reavers' ? 'csWait' : at(g, SALT) === 'cassBack' ? 'csBack' : undefined), cassNodes);
  },
};
