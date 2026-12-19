import type { DialogueTree, DNode, GameApi } from '../../game/api';
import { addOption, at, hook, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { WorldThing } from '../places_regional';
import { MORROW_OX, SLABS, TOWNS } from '../../world/morrow';

// Three more of Liftwick's own stories, on the Sunder's north rim (owner 2026-10-24, "close to 1000 quests"; to the
// side-quest bar in docs/NARRATIVE_STYLE.md). Each grows out of something only Liftwick has (data/monuments.ts).
//
// lwBees, THE BEES RIDE FREE (Eloi Valls, the Assembly's lift-keeper, posted from Callis this spring): every evening he
// chalks the Assembly's rate on the board under its notice, and every morning it's rubbed out and a lower one chalked.
// This morning Ada Moss's bees swarmed into the lift's wheelhouse, and the clerk comes Friday to count the takings.
// The swarm went there because the rate emptied the lift: warm, quiet, nobody in it. Ada has rubbed out every Assembly
// man's rate for forty years and chalked what the lift costs to run, and she wrote THE BEES RIDE FREE. Eloi reports
// her ('report': fined; he smokes the bees out himself and loses the village), pays the difference out of his wages
// ('pay'), or signs his name to her sums and sends them to Callis ('letter': rate halved, Eloi docked a month).
//
// lwBell, WHO RANG THE BELL (Josep Font, the bridge-keeper): three nights the bound stone's bell has rung after dark.
// Josep has cleared the bridges each time and half Liftwick has stood on the rim in its nightshirts, but the chain is
// as tight as ever and Pol's plumb says nothing moved. At the stone: grass flattened in a seat for two, a skyfarm-blue
// hair ribbon, an Assembly button. Eloi and Rosa Vidal meet there, the one place neither the tower nor her brother can
// see, and lean on the chain. To Pol, the Assembly killed their father: a stone bridge promised every year. Rosa tells
// Pol herself ('pol': he takes Eloi out on the bridges to learn splicing), they meet somewhere else and you call it
// the wind ('wind'), or you tell Josep and Liftwick knows by noon ('josep').
//
// lwLast, THE LAST SLAB (Mireia Puig, the goatherd, once The Slab Flock is done): the slab that hangs out of reach went
// up last spring with a corner of the rim's burying ground, and Guim Puig's cairn on it. Mireia walks to the rim every
// evening and looks up. Her son Marc is making a grapnel. Josep won't give rope for it, but his grandfather got the
// first line over the rift with a kite. Fly heather to the cairn on a kite ('kite'), get a line across and go over
// with Marc ([Brave], 'cross': Josep cuts it once you're back, and nobody goes again), or tell him to let it go ('let').

const BEES = 'lwBees', BELL = 'lwBell', LAST = 'lwLast';
const T = TOWNS.liftwick;
const NOTICE = { x: T.x + 2.6, z: T.z + 28.95 }, BOUND = { x: T.x - 37.5, z: T.z - 1.6 };
const ELOI = { x: NOTICE.x + 3, z: NOTICE.z - 2.5 }, MARC = { x: MORROW_OX + 1459.5, z: 287.5 };
const S5 = SLABS[4], CAIRN = { x: S5[0] + 0.5, z: S5[1] - 3.5, y: S5[4] + 1 };

const n = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ text, ...o });
const narr = (text: DNode['text'], o: Partial<DNode> = {}): DNode => ({ speaker: 'narrator', text, ...o });
const finish = (q: string, marks: number) => (g: GameApi) => { g.addMarks(marks); g.setStage(q, 'done'); };

// ================================================================ Eloi Valls: the lift-keeper

const eloi: DialogueTree = {
  start: (g) => {
    const b = at(g, BEES), r = at(g, BELL);
    if (r === 'eloi') return 'bl1';
    if (!b) return 'e1';
    if (b === 'eloi') return 'k1';
    if (b === 'done') return 'eAfter';
    return 'eW';
  },
  nodes: {
    e1: narr('A young man in an Assembly coat, buttoned to the neck, standing well back from the lift tower’s door with a stick of chalk.', { next: 'e2' }),
    e2: n('Eloi Valls. The Assembly’s lift-keeper. I came up from Callis in the spring. I keep the lift and the rate.', { next: 'e3' }),
    e3: n('Every evening I chalk the rate on the board. Every morning someone’s rubbed it out and chalked a lower one.', { next: 'e4' }),
    e4: n('And this morning there are bees in the wheelhouse. Thousands. The lift won’t run, and the clerk comes Friday to count the takings.', { next: 'e5' }),
    e5: n('I was stung as a boy. Badly. I can’t go in there. Will you?', {
      options: [{ text: 'I’ll look.', effect: (g) => g.setStage(BEES, 'swarm') }, { text: 'Not now.' }],
    }),
    eW: n('Mind the door. They’ve gone quiet, which I’m told is worse.'),
    k1: n('Well? Whose are they? And who’s been at my board?', {
      options: [{ text: 'They’re Ada Moss’s. And so is the chalk.', next: 'k2' }],
    }),
    k2: n('Ada? She sells me honey. She calls me “the boy”. She’s been rubbing out the Assembly’s rate?', { next: 'k3' }),
    k3: n('Forty years of keepers, and every one of them let her. They must have made up the takings from somewhere.', { next: 'k4' }),
    k4: n('I can write her up, I suppose. Or what? Tell me what to do. I’m from Callis. Nobody here tells me anything.', {
      options: [
        {
          text: 'Report her. The Assembly’s rate is the Assembly’s.',
          moral: { id: 'lwBees:report', tr: { loyalty: 2, cruelty: 1 }, rep: { assembly: 3 }, npc: { ada_moss: -25, lw_eloi: 5, josep_font: -10 } },
          effect: (g) => g.setFlag(BEES, 'report'), next: 'kr1',
        },
        {
          text: 'Leave her rate up, and make up the difference yourself.',
          moral: { id: 'lwBees:pay', tr: { generosity: 1, deception: 1 }, npc: { ada_moss: 15, lw_eloi: 10 } },
          effect: (g) => g.setFlag(BEES, 'pay'), next: 'kp1',
        },
        {
          text: 'Put your name to her sums and send them to Callis. Let the Assembly see what the lift costs.',
          moral: { id: 'lwBees:letter', a: 3, tr: { honesty: 2, courage: 1 }, rep: { assembly: -2 }, npc: { ada_moss: 20, lw_eloi: 15, josep_font: 10 }, note: 'Had the Assembly’s lift-keeper at Liftwick put his own name to what the lift really costs, and send it to Callis.' },
          effect: (g) => g.setFlag(BEES, 'letter'), next: 'kl1',
        },
      ],
    }),
    kr1: n('Right. Yes. Written up, and she’ll be fined, and she won’t fetch the swarm for a fined man.', { next: 'kr2' }),
    kr2: narr('That evening Eloi and Josep smoke the wheelhouse with wet straw. The swarm goes over the rim and doesn’t come back. Nor does anyone ride the lift.', { effect: finish(BEES, 60) }),
    kp1: n('Out of my wages. My mother will ask why I’m not sending any home. I’ll tell her I’m buying honey.', { next: 'kp2' }),
    kp2: narr('Ada fetches the queen out in a straw skep with her bare hands, talking to her the whole time. Next morning there’s a queue for the lift.', { effect: finish(BEES, 60) }),
    kl1: n('Signed. Eloi Valls, lift-keeper. Forty years of Ada’s sums, in my hand. My mother will be appalled.', { next: 'kl2' }),
    kl2: narr('Six weeks later the clerk halves the rate and docks Eloi a month for impertinence. He pins the letter to the board, under the bees.', { effect: finish(BEES, 60) }),
    eAfter: n((g) => {
      const f = g.flag(BEES);
      if (f === 'report') return 'The takings are right. The lift is empty. Josep looks through me. I did what the Assembly pays me for.';
      if (f === 'pay') return 'I’m poorer than I’ve ever been, and Ada has stopped calling me “the boy”. She calls me “Eloi”, which is worse.';
      return 'Half the rate, and the lift is full every morning. Callis still thinks I’m impertinent. Liftwick thinks I’m all right.';
    }),
    bl1: narr('He looks at the button in your hand. He looks at his coat, where one is missing. He goes slowly red, from the collar up.', { next: 'bl2' }),
    bl2: n('I lost that. Somewhere. On the west road. Walking.', { next: 'bl3' }),
    bl3: n('Ask Rosa. Please. It’s hers to say, not mine. I’m only the Assembly.', { effect: (g) => g.setStage(BELL, 'rosa') }),
  },
};

const adaNodes: Record<string, DNode> = {
  ab1: n('They are. Swarmed this morning. They go where the queen goes, and she likes it in there now.', { next: 'ab2' }),
  ab2: n('Warm, dark, and nobody in it. Nobody’s ridden that lift since the rate went up again. She noticed before the Assembly did.', { next: 'ab3' }),
  ab3: n('The chalk? Yes, that’s me. Forty years. Every keeper they send, I rub his rate out and chalk what the lift costs to run.', { next: 'ab4' }),
  ab4: n('Oil, rope, and a fair wage for the keeper. The rest goes to Callis for nothing. I wrote the bees too. The first keeper laughed.', { next: 'ab5' }),
  ab5: n('Tell the boy. He’s a nice boy. Callis will eat him.', { effect: (g) => g.setStage(BEES, 'eloi') }),
};

// ================================================================ Who Rang the Bell

const josepNodes: Record<string, DNode> = {
  jb1: n('Three nights the bound stone’s bell has rung after dark. Three nights I’ve cleared the bridges and got the whole village out on the rim.', { next: 'jb2' }),
  jb2: n('Old Neus in her nightdress, wanting to go over to her kitchen. Children crying. Pol out with his plumb line in the rain.', { next: 'jb3' }),
  jb3: n('And Pol says nothing’s moved. The chain’s as tight as the day it went tight. Somebody’s ringing it.', { next: 'jb4' }),
  jb4: n('One night it’ll be the stone, and nobody will get up. Find out who. Before then.', {
    options: [{ text: 'I’ll look at the stone.', effect: (g) => g.setStage(BELL, 'stone') }, { text: 'Not now.' }],
  }),
  jbW: n('The bound stone’s on the west road, where it leaves the village. Mind the bell.'),
  jbAfter: n((g) => {
    const f = g.flag(BELL);
    if (f === 'pol') return 'Pol has the Assembly’s boy out on the bridges every morning, splicing. He’s hopeless. Pol says so, every morning, at length.';
    if (f === 'wind') return 'The wind. A tight chain, and the wind. I’ve kept bridges thirty years. Still, it’s stopped. I sleep.';
    return 'Everybody knows. Pol hasn’t said a word to his sister in a month. I wish I’d gone to bed.';
  }, { next: 'rAfter' }),
  lj1: n('Marc wants rope? For that? I splice bridges. I don’t splice graves.', { next: 'lj2' }),
  lj2: n('Nobody gets a line over that slab. It’s too high, and it’s higher every spring.', { next: 'lj3' }),
  lj3: narr('He looks out at the last slab for a long time.', { next: 'lj4' }),
  lj4: n('My grandfather got the first line over the rift with a kite. Before there were bridges. Wait for a west wind, and nobody walks a kite string.', { effect: (g) => g.setStage(LAST, 'choose') }),
};

const rosaNodes: Record<string, DNode> = {
  rb1: narr('Rosa looks at the blue ribbon, then at you, and takes it out of your hand.', { next: 'rb2' }),
  rb2: n('It’s the one place in Liftwick the tower can’t see, and Pol can’t either. We sit with our backs against the stone.', { next: 'rb3' }),
  rb3: n('Then Eloi leans back, or I do, and the chain jumps, and the bell goes. And we run. Three times now.', { next: 'rb4' }),
  rb4: n('Pol would throw him off the rim. Eloi’s the Assembly. They promised a stone bridge every year, and Father fell off a rope one.', { next: 'rb5' }),
  rb5: n('Don’t look at me like that. I know. What do I do?', {
    options: [
      {
        text: 'Tell Pol yourself. Before the whole village does it for you.',
        moral: { id: 'lwBell:pol', a: 3, tr: { honesty: 2, courage: 1 }, npc: { rosa_vidal: 10, pol_vidal: 5, lw_eloi: 10 }, note: 'Sent a Liftwick skyfarmer to tell her brother she was walking out with the Assembly’s lift-keeper.' },
        effect: (g) => g.setFlag(BELL, 'pol'), next: 'rp1',
      },
      {
        text: 'Meet somewhere else. I’ll tell Josep it was the wind.',
        moral: { id: 'lwBell:wind', tr: { deception: 2, compassion: 1 }, npc: { rosa_vidal: 15, lw_eloi: 10, josep_font: -5 } },
        effect: (g) => g.setFlag(BELL, 'wind'), next: 'rw1',
      },
      {
        text: 'Josep asked me. I’m telling him.',
        moral: { id: 'lwBell:josep', tr: { honesty: 1, loyalty: 1 }, npc: { rosa_vidal: -20, lw_eloi: -10, josep_font: 10 } },
        effect: (g) => g.setFlag(BELL, 'josep'), next: 'rj1',
      },
    ],
  }),
  rp1: narr('Rosa goes straight to the slab bridge, where Pol is splicing. You can’t hear what she says. You can see Pol put the rope down.', { next: 'rp2' }),
  rp2: narr('He walks to the lift tower. Eloi comes out, very white. They stand there a while. Then Pol hands him the end of a rope.', { next: 'rp3' }),
  rp3: n('He said, “Can you splice?” Eloi said no. Pol said, “You will.” That’s the most he’s said to anyone from Callis in eleven years.', { effect: finish(BELL, 60) }),
  rw1: n('The wind. Josep won’t believe it. He’ll take it, though. He wants his sleep.', { next: 'rw2' }),
  rw2: n('We’ll find somewhere else. The goat shed. Mireia won’t mind. The goats might.', { effect: finish(BELL, 60) }),
  rj1: n('Then go on. Tell him. Tell the whole rim. I’d rather you’d told me to my face that you were going to, and you have.', { effect: finish(BELL, 60) }),
  rbAfter: n((g) => {
    const f = g.flag(BELL);
    if (f === 'pol') return 'Pol calls him “the Assembly” to his face, every morning. Eloi calls him “the Vidal”. They’re both enjoying it.';
    if (f === 'wind') return 'The goats don’t mind. They watch. You get used to it.';
    return 'Pol doesn’t speak to me. Eloi’s asked to go back to Callis. I hope the Assembly’s pleased with itself.';
  }),
};

// ================================================================ The Last Slab

const mireiaNodes: Record<string, DNode> = {
  ml1: n('Do you see the last slab? The one nobody can reach. It went up last spring, and it took a corner of the burying ground with it.', { next: 'ml2' }),
  ml2: n('My Guim is on it. Under his cairn, at the near edge. Some evenings, if the light’s right, you can see the stones.', { next: 'ml3' }),
  ml3: n('I go to the rim and look up. That’s all. My son Marc thinks that’s worse than nothing. He’s making a grapnel.', { next: 'ml4' }),
  ml4: n('He’ll kill himself. Talk to him. He won’t listen to me. He’s Guim’s son. He never listened to anybody.', {
    options: [{ text: 'I’ll talk to Marc.', effect: (g) => g.setStage(LAST, 'marc') }, { text: 'Not now.' }],
  }),
  mlW: n('Marc’s at the rim, by the bridge head, with that rope. He was a good boy until he was nine.'),
  mlAfter: n((g) => {
    const f = g.flag(LAST);
    if (f === 'kite') return 'There’s heather on his cairn. I can see it from the rim, a little purple, when the light’s right. I don’t need to go.';
    if (f === 'cross') return 'Marc stacked his stones higher. You can see the cairn from the village now. I could have killed you both. I don’t.';
    return 'Marc’s gone to Callis, to work on the quays. I look up in the evenings for both of them now.';
  }, { next: 'mfAfter' }),
};

const marc: DialogueTree = {
  start: (g) => {
    const s = at(g, LAST);
    if (s === 'marc') return 'c1';
    if (s === 'josep') return 'cW';
    if (s === 'choose') return 'k1';
    if (s === 'done') return 'after';
    return 'c0';
  },
  nodes: {
    c0: n('Marc Puig. Goats, mostly. Mind the rim.'),
    c1: narr('A young man sitting at the rim with his legs over the drop, binding three bent hooks onto a length of iron with wire.', { next: 'c2' }),
    c2: n('She sent you. She thinks I’ll throw a grapnel at the sky and go over on it. I will.', { next: 'c3' }),
    c3: n('Every spring she walked out to Father’s cairn and sat by it. Now she stands on the rim and looks up. She doesn’t say anything.', { next: 'c4' }),
    c4: n('That’s what I can’t stand. Not him being up there. Her not saying anything.', { next: 'c5' }),
    c5: n('I need rope. Josep has rope. Josep won’t give it me. He might give it you.', {
      options: [{ text: 'I’ll talk to Josep.', effect: (g) => g.setStage(LAST, 'josep') }],
    }),
    cW: n('Josep’s at the bridge head, splicing. He’s always splicing.'),
    k1: n('Well? Rope?', { options: [{ text: 'No rope. But Josep’s grandfather got the first line over the rift with a kite.', next: 'k2' }] }),
    k2: n('A kite. A kite would get a string over. Not a man. Not unless the string pulled a rope after it.', {
      options: [
        {
          text: 'Then send her something on it. Heather from the rim, to drop on his cairn.',
          moral: { id: 'lwLast:kite', a: 3, tr: { compassion: 2 }, npc: { lf_marta: 20, lw_marc: 15 }, note: 'Flew rim heather on a kite to a skyfarmer’s cairn, on the slab nobody in Liftwick can reach.' },
          effect: (g) => g.setFlag(LAST, 'kite'), next: 'kk1',
        },
        {
          text: 'Fly the string, pull a rope after it, and I’ll go over with you.',
          need: { trait: { courage: [57, 100] } },
          moral: { id: 'lwLast:cross', a: 2, tr: { courage: 3, compassion: 1 }, npc: { lw_marc: 25, lf_marta: -10, josep_font: -10 }, note: 'Went over the rift hand over hand with a goatherd’s son, to his father’s cairn on the last slab.' },
          effect: (g) => g.setFlag(LAST, 'cross'), next: 'kc1',
        },
        {
          text: 'Let it go, Marc. That slab belongs to the sky now.',
          moral: { id: 'lwLast:let', tr: { honesty: 1 }, npc: { lw_marc: -15, lf_marta: 5 } },
          effect: (g) => g.setFlag(LAST, 'let'), next: 'kl1',
        },
      ],
    }),
    kk1: narr('It takes three days for a west wind. Marc builds the kite out of Mireia’s old shawl and a sprig of rim heather tied to the tail.', { next: 'kk2' }),
    kk2: narr('It climbs, and swings out over the rift. When it’s over the cairn, Marc cuts the string. Mireia watches it fall. She’s holding his arm.', { next: 'kk3' }),
    kk3: n('She said, “There. He always liked heather.” That’s the first thing she’s said about him in a year.', { effect: finish(LAST, 70) }),
    kc1: narr('On a west wind the kite takes the string over, the string takes a cord, and the cord takes a rope. Marc ties it off on a rock.', { next: 'kc2' }),
    kc2: narr('Hand over hand, with the rift underneath you and the rope singing. At the far end Marc lies on the grass and laughs until he cries.', { next: 'kc3' }),
    kc3: narr('He stacks his father’s cairn higher, stone by stone. Coming back, the slab shifts, and the rope goes tight as a bowstring.', { next: 'kc4' }),
    kc4: narr('Josep is waiting at the rim. Once you’re both over, he cuts it, without a word. Nobody will cross that way again.', { effect: finish(LAST, 70) }),
    kl1: n('Belongs to the sky. That’s what the Assembly said about the slabs. Never thought I’d hear it from someone with sense.', { next: 'kl2' }),
    kl2: narr('He throws the grapnel off the rim. It falls a long time.', { effect: finish(LAST, 70) }),
    after: n((g) => {
      const f = g.flag(LAST);
      if (f === 'kite') return 'Next spring I’ll fly her another. Primroses, maybe. He hated primroses. She’ll laugh.';
      if (f === 'cross') return 'I went. I stacked his stones. I’d go again tomorrow, and Josep knows it, and he’s hidden every rope in Liftwick.';
      return 'Off to Callis next week. Quays. At least the ground stays where you put it there.';
    }),
  },
};

// ================================================================ The quests

const quests: Record<string, QuestDef> = {
  [BEES]: {
    id: BEES, name: 'The Bees Ride Free', region: 'sunder', depth: 'quest',
    notes: (g, s) => {
      if (s === 'swarm') return 'Eloi Valls, the Assembly’s lift-keeper at Liftwick, has bees in the lift’s wheelhouse, and someone rubs out his posted rate every night. Look at the lift tower.';
      if (s === 'ada') return 'A swarm on the lift’s great wheel, and a honey-sticky thumbprint in the chalk dust under the notice. Ada Moss keeps the hives.';
      if (s === 'eloi') return 'The bees are Ada Moss’s, and so is the chalk. For forty years she has rubbed out the Assembly’s rate and chalked what the lift costs to run. Tell Eloi.';
      const f = g.flag(BEES);
      return f === 'report' ? 'Eloi reported Ada. The swarm was smoked out over the rim, and nobody rides the lift.'
        : f === 'pay' ? 'Eloi left Ada’s rate up and pays the difference from his own wages. Ada fetched the swarm out.'
        : 'Eloi signed Ada’s sums and sent them to Callis. The Assembly halved the rate and docked him a month.';
    },
    objectives: (_g, s) => (s === 'swarm' ? [{ text: 'Look in the lift tower', marker: 'lwBeesWheel' }]
      : s === 'ada' ? [{ text: 'Ask Ada Moss about the swarm', marker: 'ada_moss' }]
      : s === 'eloi' ? [{ text: 'Go back to Eloi Valls', marker: 'lw_eloi' }] : []),
    marks: (_g, s): Marks => (!s ? { lw_eloi: '!' } : s === 'ada' ? { ada_moss: '?' } : s === 'eloi' ? { lw_eloi: '?' } : {}),
    walk: { cast: ['lw_eloi', 'ada_moss'] },
  },
  [BELL]: {
    id: BELL, name: 'Who Rang the Bell', region: 'sunder', depth: 'quest',
    notes: (g, s) => {
      if (s === 'stone') return 'Three nights the bell on Liftwick’s bound stone has rung after dark, but the chain is tight and nothing has moved. Josep Font wants to know who is ringing it. Look at the stone.';
      if (s === 'eloi') return 'Behind the stone: the grass flattened in a seat for two, a skyfarm-blue hair ribbon, and an Assembly button. There is one Assembly coat in Liftwick.';
      if (s === 'rosa') return 'Eloi Valls lost the button, and won’t say more. He says it’s Rosa Vidal’s to tell.';
      const f = g.flag(BELL);
      return f === 'pol' ? 'Rosa told Pol about Eloi herself. Pol handed Eloi a rope and said he’d learn to splice.'
        : f === 'wind' ? 'I told Josep it was the wind. Rosa and Eloi meet in the goat shed now.'
        : 'I told Josep. All of Liftwick knew by noon.';
    },
    objectives: (_g, s) => (s === 'stone' ? [{ text: 'Look at the bound stone on the west road', marker: 'lwBellStone' }]
      : s === 'eloi' ? [{ text: 'Ask Eloi Valls about the button', marker: 'lw_eloi' }]
      : s === 'rosa' ? [{ text: 'Talk to Rosa Vidal', marker: 'rosa_vidal' }] : []),
    marks: (_g, s): Marks => (!s ? { josep_font: '!' } : s === 'eloi' ? { lw_eloi: '?' } : s === 'rosa' ? { rosa_vidal: '?' } : {}),
    walk: { cast: ['josep_font', 'lw_eloi', 'rosa_vidal'], from: { quests: { lfRopes: 'done', lfDrop: 'done' } } },
  },
  [LAST]: {
    id: LAST, name: 'The Last Slab', region: 'sunder', depth: 'quest',
    notes: (g, s) => {
      if (s === 'marc') return 'The slab nobody can reach went up last spring with a corner of Liftwick’s burying ground, and Guim Puig’s cairn. His widow Mireia looks up at it every evening. Their son Marc is making a grapnel.';
      if (s === 'josep') return 'Marc needs rope to get a line over the last slab. Josep Font keeps the rope.';
      if (s === 'choose') return 'Josep won’t give rope for it, but his grandfather got the first line over the rift with a kite. Go back to Marc.';
      const f = g.flag(LAST);
      return f === 'kite' ? 'Marc flew a kite over the last slab and cut the string above the cairn. Heather fell on it. Mireia watched.'
        : f === 'cross' ? 'Marc and I went over on a rope to his father’s cairn. Josep cut the rope when we were back.'
        : 'Marc threw his grapnel into the rift. He’s going to work on the quays at Callis.';
    },
    objectives: (_g, s) => (s === 'marc' ? [{ text: 'Talk to Marc Puig at the rim', marker: 'lw_marc' }]
      : s === 'josep' ? [{ text: 'Ask Josep Font for rope', marker: 'josep_font' }]
      : s === 'choose' ? [{ text: 'Go back to Marc Puig', marker: 'lw_marc' }] : []),
    marks: (g, s): Marks => (!s ? (g.stage('lfFlock') === 'done' ? { lf_marta: '!' } : {}) : s === 'marc' || s === 'choose' ? { lw_marc: '?' } : s === 'josep' ? { josep_font: '?' } : {}),
    walk: { cast: ['lf_marta', 'lw_marc', 'josep_font'], from: { quests: { lfFlock: 'done', lfRopes: 'done' } } },
  },
};

const things: WorldThing[] = [
  { land: 'morrow', id: 'lwBeesWheel', x: NOTICE.x, z: NOTICE.z - 1.8, label: 'Look in the lift tower', radius: 2.4, look: 'none',
    when: (g) => at(g, BEES) === 'swarm',
    use: (g) => { g.setStage(BEES, 'ada'); g.toast('Bees, in a black humming beard over the lift’s great wheel. Under the notice, chalk dust, and a thumbprint sticky with honey.'); } },
  { land: 'morrow', id: 'lwBellStone', x: BOUND.x + 1.5, z: BOUND.z + 1.2, label: 'Look at the bound stone', radius: 2.4, look: 'none',
    when: (g) => at(g, BELL) === 'stone',
    use: (g) => { g.setStage(BELL, 'eloi'); g.toast('The chain is tight. Behind the stone the grass is flattened in a seat for two. In it: a skyfarm-blue hair ribbon, and an Assembly button.'); } },
  { land: 'morrow', id: 'lwCairn', x: CAIRN.x, z: CAIRN.z, y: CAIRN.y, label: 'A cairn', radius: 1.6, look: 'cairn',
    when: () => true,
    use: (g) => g.toast('Two cairns at the slab’s near edge, out of the rim’s old burying ground. The nearer is Guim Puig’s.') },
];

const L = { skin: '#d8a880', eyes: '#3a2a1e', boots: '#2a2018' };
const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'lw_eloi', name: 'Eloi Valls', title: 'The Assembly’s lift-keeper', look: { ...L, skin: '#c8946a', hair: '#2a1e14', hairStyle: 1, tunic: '#e8e4dc', trim: '#2a2a2e', trousers: '#2a2a2e', build: 0.85, age: 0.25 },
    schedule: [{ from: 0, to: 24, at: [ELOI.x, ELOI.z], face: [NOTICE.x, NOTICE.z], anim: 'idle' }], barks: ['Passage at the posted rate.', 'Mind the door.'] },
  { land: 'morrow', id: 'lw_marc', name: 'Marc Puig', title: 'Goatherd’s son', look: { ...L, hair: '#3a2a1e', hairStyle: 3, facial: 1, tunic: '#5a6a3a', trim: '#c8b070', trousers: '#3a3430', build: 1.05, age: 0.25 },
    schedule: [{ from: 0, to: 24, at: [MARC.x, MARC.z], face: [MARC.x - 3, MARC.z + 3], anim: 'idle' }], barks: ['Mind the rim.'] },
];

export const LIFTWICK_MORE: RegionContent = {
  id: 'liftwickMore',
  npcs: NPCS,
  dialogue: { lw_eloi: eloi, lw_marc: marc },
  quests,
  things,
  hooks: (D) => {
    // The Bees Ride Free: Ada
    if (D['ada_moss']) Object.assign(D['ada_moss'].nodes, adaNodes);
    addOption(D, 'ada_moss', 'a', { text: 'Your bees are in the lift tower.', cond: (g) => at(g, BEES) === 'ada', next: 'ab1' });
    // Who Rang the Bell, and the rope for the last slab: Josep
    hook(D, 'josep_font', (g) => {
      const r = at(g, BELL), l = at(g, LAST);
      if (l === 'josep') return 'lj1';
      if (at(g, 'lfRopes') !== 'done') return undefined;
      if (!r) return 'jb1';
      if (r === 'done') return 'jbAfter';
      return 'jbW';
    }, josepNodes);
    hook(D, 'rosa_vidal', (g) => (at(g, BELL) === 'rosa' ? 'rb1' : at(g, BELL) === 'done' && at(g, 'lfDrop') === 'done' ? 'rbAfter' : undefined), rosaNodes);
    // The Last Slab: Mireia, once her flock is settled
    hook(D, 'lf_marta', (g) => {
      if (at(g, 'lfFlock') !== 'done') return undefined;
      const s = at(g, LAST);
      return !s ? 'ml1' : s === 'done' ? 'mlAfter' : 'mlW';
    }, mireiaNodes);
  },
};
