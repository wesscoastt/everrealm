import type { DialogueTree, GameApi } from '../../game/api';
import { at, killed, type Marks } from './kit';
import type { RegionContent } from './types';
import type { QuestDef } from '../quests';
import type { NpcDef } from '../npcs';
import type { ItemDef } from '../items';
import type { QuestSpawn, WorldThing } from '../places_regional';
import { outlawDay, outlawsOn } from '../outlaws';

// THE OUTLAW FORTNIGHT (data/outlaws.ts; owner 2026-11-22: "an event themed around GTA 6 and its characters /
// cartoons", our own; moved to Viking City 2026-12-03, "move the other parody quest of gta6 into the island").
// Ruby Garret and Hob Calloway, lovers, held up four of the Charter's coaches in the Counties, and left with the
// Charter's coachmaster on their heels and came where everybody comes: Viking City. Now they rob the counting-house's
// pay cart on the coast road round Harbour Isle, and the Strand Crier can't print them fast enough: Ruby in her
// scarlet coat and a hat with a feather the length of your arm, Hob in a tricorn, always a step behind her, the pair
// of them drawn as a fox and a hound sharing one horse. Their hideout is a stilt house in the Mangroves, south-west
// of Harbour Isle, at the end of the old boardwalk. Leah Dunstan came after them with the Charter's warrant and
// stayed to run the island's coaches.
//
//   owWanted, WANTED: the Strand Crier on a board by the ferry or on the promenade sends you to Leah Dunstan, who
//     pays three hundred marks a head on the Charter's warrant; and the Mangroves, where Ruby offers you a share of
//     the next job. Ride with them (owSide 'outlaw') or tell them you're the Charter's (owSide 'charter').
//   owJob, THE PAY CART (riding with them): the counting-house's pay cart has thrown a wheel on the coast road south of
//     the old town. Cut a horse out of its traces (or pull a rider down off the road), take the strongbox, which puts
//     the island's watch on you, and bring it to the Mangroves.
//   owHunt, THE CHARTER'S BUSINESS (hunting them): their gang holds the stilt house. Drive them off; Hob is left behind.
//   owLast, THE LAST RIDE: both ways, Hob alone at the end, and Ruby gone to the coachmaster to sell him for the three
//     hundred and a pardon. With them: go after Ruby with Hob ('hob'), go after Ruby and split the money with her
//     ('ruby'), or take the strongbox and both their horses and leave them to each other ('alone'). For the Charter:
//     take Hob in ('hob'), let him go and give the coachmaster Ruby ('ruby'), or bring them both in ('both'). Each way,
//     Hob's coat or Ruby's, and the horse that goes with it.

// Rewritten 2026-12-12 (side quest bar): Ruby tells you Leah Dunstan rode with them once: she knew which nights her
// own coaches ran. Under the coin in the strongbox, Ruby's pardon, already signed by Leah: give it back with the box or
// keep it (owPardon = 'ruby' | 'kept'). Hunting them, two of the gang stay to fight, and on the deck Ruby's dropped
// note to Leah says where she'll be. Hob reads what you know.
const WANTED = 'owWanted', JOB = 'owJob', HUNT = 'owHunt', LAST = 'owLast';
// (Viking City, world/sites.ts buildVikingCity and buildMangroves: Leah outside the counting-house on Oar Street, the
// stilt house's deck in the Mangroves, the pay cart on the coast road south of the old town)
const LEAH = { x: 9843.5, z: 1186.5 };
const CAMP = { x: 9676.5, y: 19, z: 1690.5 };
const HOB = { x: 9680.5, y: 19, z: 1692.5 };
const COACH = { x: 9850.5, z: 1455.5 };
const GANG: [number, number][] = [[9672, 1684], [9688, 1697]];
const BOARDS: [string, number, number][] = [['owBoardQuay', 9706.5, 1192.5], ['owBoardStrand', 10191.5, 1272.5]];

const side = (g: GameApi) => g.flag('owSide') as 'outlaw' | 'charter' | undefined;
const end = (g: GameApi) => g.flag(LAST) as string | undefined;
const gangDown = (g: GameApi) => killed(g, 'owGang') >= GANG.length;

/** The broadsheet on the board today: the cartoon and the words under it, as the story stands for you. */
function broadsheet(g: GameApi): string {
  const e = end(g), s = side(g), day = outlawDay();
  if (e === 'alone') return 'THE STRAND CRIER. A cartoon: a fox in a feathered hat and a hound in a tricorn, sitting in the road with their pockets turned out, and a third figure riding off over the hill with a strongbox under each arm. Under it: WHO? The Charter wants to know. So does everybody.';
  if (e === 'both') return 'THE STRAND CRIER. A cartoon: the fox and the hound in one pair of irons, still arguing, with the coachmaster leading them by the chain like a pair of dogs to market. Under it: GARRET AND CALLOWAY TAKEN. The coast road is safe for the counting-house\'s money, which is not the same as safe.';
  if (e === 'ruby') return 'THE STRAND CRIER. A cartoon: the fox in the scarlet coat, curtseying to the Charter with a pardon in her teeth, and behind her back the hound in irons. Under it: LOVE IS A TWO-HORSE RACE.';
  if (e === 'hob') return 'THE STRAND CRIER. A cartoon: the hound in his tricorn, alone on a tall horse, riding into the sunset with a broken heart pinned to his coat, and the fox in the coachmaster\'s pocket. Under it: CALLOWAY RIDES ALONE.';
  if (s === 'outlaw') return 'THE STRAND CRIER. A cartoon: the fox and the hound on one horse, and riding behind them, drawn with a sack over its head, a third outlaw the Crier calls THE STRANGER. Under it: GARRET AND CALLOWAY HAVE A NEW FRIEND. The Charter pays three hundred marks a head. And now a third.';
  if (s === 'charter') return 'THE STRAND CRIER. A cartoon: the fox and the hound up a tree, and at the bottom of it, drawn very large, the Charter\'s new hunter with a net. Under it: THE CHARTER\'S HOUND IS AFTER THE HOUND.';
  return `THE STRAND CRIER, the ${day}${day === 1 ? 'st' : day === 2 ? 'nd' : day === 3 ? 'rd' : 'th'} day of the Fortnight. A cartoon: a fox in a scarlet coat and a feathered hat, and a hound in a tricorn, sharing one horse and holding up a pay cart full of fat counting-house clerks in pastel linen, who are fainting into each other\'s laps. Under it: WANTED, RUBY GARRET AND HOB CALLOWAY, for the robbery of four Charter coaches and the counting-house\'s pay. The Charter\'s warrant still stands, in Viking City as anywhere. Three hundred marks a head. Apply to the coachmaster on Oar Street, Harbour Isle.`;
}

// ================================================================ Leah Dunstan, coachmaster

const leah: DialogueTree = {
  start: (g) => (at(g, WANTED) === 'coach' ? 'l1' : 'hello'),
  nodes: {
    hello: {
      text: (g) => (end(g) && g.flag('owLeahRode') ? 'You know about the Counties. Ruby tells everybody, in the end. Two summers I rode with them. I\'ve been paying it back since, one coach at a time.' : end(g) ? 'The island\'s coaches run on time again. Mostly. Nobody on this island knows what on time means.' : 'Leah Dunstan. I was the Charter\'s coachmaster, and now I run the coaches on Harbour Isle, because I followed Garret and Calloway here and the pay was better than going home. If you\'ve come about them, so has everybody else.'),
      options: [{ text: 'Good day.' }],
    },
    l1: { text: 'You\'ve read the Crier. Everybody\'s read the Crier. Garret and Calloway robbed four of my coaches in the Counties, and I chased them all the way here, and now they\'re robbing the counting-house\'s pay cart instead, and the Crier draws them as a fox and a hound and the whole Strand laughs. My guards don\'t laugh. One of them has a broken arm.', next: 'l2' },
    l2: {
      text: 'They hole up in the Mangroves, south-west over the water. There\'s an old boardwalk out from the south shore, and a stilt house at the end of it, and none of my men will go out there. The Charter\'s warrant pays three hundred marks a head. Find them.',
      options: [{ text: 'I\'ll find them.', effect: (g) => g.setStage(WANTED, 'camp') }],
    },
  },
};

// ================================================================ Ruby Garret and Hob Calloway

const ruby: DialogueTree = {
  start: (g) => {
    if (at(g, WANTED) === 'camp') return 'r1';
    // (heard her out, and not yet said whose you are)
    if (at(g, WANTED) === 'done' && !side(g)) return 'r3';
    if (at(g, JOB) === 'ruby') return 'j1';
    return 'hello';
  },
  nodes: {
    hello: {
      text: (g) => (side(g) === 'charter' ? 'The Charter\'s hound. Keep your hands where I can see them, sweetheart.' : 'Ride fast and stay pretty.'),
      options: [{ text: 'Good day, Ruby.' }],
    },
    r1: { speaker: 'narrator', text: 'A woman in a scarlet coat sitting on an upturned strongbox with her boots crossed, a feather in her hat as long as your arm, cleaning a pistol she doesn\'t seem to need. She looks you up and down as if she\'s pricing you.', next: 'r2' },
    r2: { text: 'Ruby Garret. You\'ve seen the cartoons. I\'m the fox. I\'m better looking than that. Hob\'s the hound, over by the horses, and he\'s exactly like that. Leah Dunstan sent you, didn\'t she. Three hundred marks a head.', next: 'r2c' },
    r2c: { text: 'Did she tell you she rode with us? Four coaches in the Counties, every one hers, and she knew which nights. Then the Charter counted.', next: 'r2d' },
    r2d: { text: 'So Leah turned hunter, and followed us here to make sure nobody ever asks us about the Counties. Funny old world.', options: [{ text: 'I\'ll hear you out.', effect: (g) => { g.setFlag('owLeahRode', 1); g.setStage(WANTED, 'done'); }, next: 'r2b' }] },
    r2b: { speaker: 'narrator', text: 'Ruby pats the lid of the strongbox beside her. "Then sit down, sweetheart," she says, "and I\'ll give you a better number than three hundred."' },
    r3: {
      text: 'Here\'s a better number. The counting-house\'s pay cart comes round the coast road the day after tomorrow, and it\'s heavier than Leah Dunstan will ever be. A share of it for anyone with the nerve. Well? Are you the Charter\'s, or are you ours?',
      options: [
        { text: 'I\'m yours. What\'s the job?', moral: { id: 'owWanted:outlaw', tr: { greed: 1, courage: 1 }, npc: { ow_ruby: 15, ow_hob: 10, ow_leah: -15 } }, effect: (g) => { g.setFlag('owSide', 'outlaw'); g.setStage(JOB, 'box'); }, next: 'r4' },
        { text: 'I\'m the Charter\'s. Come quietly.', moral: { id: 'owWanted:charter', tr: { loyalty: 1, courage: 1 }, npc: { ow_ruby: -15, ow_hob: -10, ow_leah: 10 } }, effect: (g) => { g.setFlag('owSide', 'charter'); g.setStage(HUNT, 'gang'); }, next: 'r5' },
      ],
    },
    r4: { text: 'The counting-house\'s pay cart threw a wheel on the coast road south of the old town this morning. Bless the island\'s carpenters. Cut a horse out of the traces, or take one off anybody riding by, and bring me the strongbox. The Watch will come. Lose them. Change your coat if you have to. We\'ll be here.' },
    r5: { speaker: 'narrator', text: 'Ruby laughs, and whistles, short and sharp. Men come up out of the roots on every side, in pastel linen with axes. "Quietly," she says, "is not one of the things I do." She\'s over the rail and into a skiff before you can move, and Hob after her, and the deck is full of people who want you dead.' },
    j1: {
      text: 'You brought it. You actually brought it. Hob owes me a shilling. Put it down there, sweetheart.',
      options: [
        { text: '(Put down the box, and the paper that was under the coin.) Your pardon, Ruby. Leah signed it last week.', cond: (g) => g.has('ow_pardon'), effect: (g) => { g.take('ow_pardon', 1); g.setFlag('owPardon', 'ruby'); }, next: 'jP' },
        { text: '(Put down the box. Keep the paper.)', cond: (g) => g.has('ow_pardon'), effect: (g) => g.setFlag('owPardon', 'kept'), next: 'jK' },
        { text: '(Put down the box.)', cond: (g) => !g.has('ow_pardon'), next: 'jK' },
      ],
    },
    jP: { text: 'You read it. Good. Then you know I always tell people what I\'m going to do. They just never believe me. Go and see Hob.', effect: (g) => { g.take('ow_strongbox', 1); g.setStage(JOB, 'done'); g.setStage(LAST, 'split'); } },
    jK: { text: 'Go and see Hob. He wants a word. He always wants a word.', effect: (g) => { g.take('ow_strongbox', 1); g.setStage(JOB, 'done'); g.setStage(LAST, 'split'); } },
  },
};

const hob: DialogueTree = {
  start: (g) => (at(g, HUNT) === 'hob' ? 'h1' : at(g, LAST) === 'split' ? 's1' : 'hello'),
  nodes: {
    hello: {
      text: (g) => (end(g) === 'hob' ? 'Never did learn to ride alone. I\'m learning.' : 'Ruby does the talking. I do the horses.'),
      options: [{ text: 'Good day, Hob.' }],
    },
    h1: { speaker: 'narrator', text: 'A big, sad-eyed man in a tricorn sitting against a tree with his hands open on his knees. The gang is gone. Ruby is gone. One horse is left at the foot of the boardwalk, and it\'s his.', effect: (g) => { g.setStage(HUNT, 'done'); g.setStage(LAST, 'split'); }, next: 's1' },
    s1: { text: (g) => (g.flag('owPardon') === 'kept' ? 'You\'ve got a paper in your coat you keep touching. I know what it is. She\'s gone to Leah Dunstan with the other copy.' : g.flag('owNote') ? 'You\'ve read her note. She drops them. She wants them found. She\'s gone to Leah Dunstan, to sell me for the three hundred and a pardon.' : 'She\'s gone to Leah Dunstan. Ruby. To sell me for the three hundred and a pardon for herself. She told me this morning, kissed me, and went. That\'s Ruby. She always tells you. You just never believe her.'), next: 's2' },
    s2: {
      text: (g) => (side(g) === 'charter' ? 'So. You\'re the Charter\'s. I\'m sitting here. What happens now?' : 'So. You\'re one of us now, and there\'s only two of us left. What do we do?'),
      options: [
        // with them
        { text: 'We go after her. Together.', cond: (g) => side(g) === 'outlaw', moral: { id: 'owLast:hob', tr: { loyalty: 2, courage: 1 }, npc: { ow_hob: 30, ow_ruby: -20 } }, effect: (g) => finish(g, 'hob'), next: 'eHobO' },
        { text: 'I go after her, and she and I split the three hundred.', cond: (g) => side(g) === 'outlaw', moral: { id: 'owLast:ruby', tr: { greed: 2, deception: 1 }, npc: { ow_hob: -30, ow_ruby: 20 } }, effect: (g) => finish(g, 'ruby'), next: 'eRubyO' },
        { text: 'I take the strongbox, and both your horses, and leave you two to each other.', cond: (g) => side(g) === 'outlaw', moral: { id: 'owLast:alone', tr: { greed: 2, deception: 2 }, npc: { ow_hob: -40, ow_ruby: -40 }, note: 'Rode off from Garret and Calloway with the Charter\'s pay strongbox and both their horses.' }, effect: (g) => finish(g, 'alone'), next: 'eAlone' },
        // for the Charter
        { text: 'You\'re coming in, Hob. That\'s what I was paid for.', cond: (g) => side(g) === 'charter', moral: { id: 'owLast:hob', tr: { honesty: 2, loyalty: 1 }, npc: { ow_hob: -20, ow_leah: 15 } }, effect: (g) => finish(g, 'hob'), next: 'eHobC' },
        { text: 'Go. I\'ll tell Leah it was Ruby all along.', cond: (g) => side(g) === 'charter', moral: { id: 'owLast:ruby', tr: { compassion: 2, deception: 1 }, npc: { ow_hob: 30, ow_ruby: -30, ow_leah: -5 } }, effect: (g) => finish(g, 'ruby'), next: 'eRubyC' },
        { text: 'You\'re both coming in. Her too.', cond: (g) => side(g) === 'charter', need: { trait: { courage: [57, 100] } }, moral: { id: 'owLast:both', a: 3, tr: { courage: 2, honesty: 1 }, rep: { vikings: 2 }, npc: { ow_hob: -10, ow_ruby: -30, ow_leah: 25 } }, effect: (g) => finish(g, 'both'), next: 'eBoth' },
      ],
    },
    eHobO: { speaker: 'narrator', text: 'You catch her on Oar Street, a hundred yards short of the coachmaster\'s door, and Hob rides up beside her and doesn\'t say a word. Ruby looks at him for a long time. Then she laughs, and turns her horse, and rides off east alone, and Hob watches her go. He gives you his coat. "I won\'t need it," he says. "Nobody draws a hound on his own."' },
    eRubyO: { speaker: 'narrator', text: 'Ruby is waiting for you at the end of the boardwalk as if she knew you\'d come. She did. Leah Dunstan pays three hundred marks for Hob Calloway and doesn\'t ask why the Charter\'s pardon has Ruby\'s name on it. Ruby counts out your half on the coachmaster\'s step, kisses your cheek, and gives you her scarlet coat. "It suits you," she says. "It suited him."' },
    eAlone: { speaker: 'narrator', text: 'You lash the strongbox behind the saddle of Hob\'s horse, take Ruby\'s by the bridle, and ride. Behind you Hob stands up on the deck and shouts something, and then, much further off on Oar Street, so does Ruby. The broadsheets will want to know who you are. Let them wonder.' },
    eHobC: { speaker: 'narrator', text: 'Hob holds out his wrists. You walk him back down the boardwalk and up Oar Street, his horse following on its own. Ruby is already in Leah Dunstan\'s office with a pardon half-written, and she doesn\'t look at him when he comes in. Leah pays you the three hundred, and Hob asks you to keep his coat. "Somebody should," he says.' },
    eRubyC: { speaker: 'narrator', text: 'Hob looks at you, then gets up, slowly, and gets on his horse and goes south. In the coachmaster\'s office Ruby is already halfway through her story, and you finish it for her, differently. Leah Dunstan locks the door. Ruby gives you her coat when they take her out. "You\'ve earned it," she says, and means something else.' },
    eBoth: { speaker: 'narrator', text: 'You walk Hob up Oar Street in his own irons and through Leah Dunstan\'s door, where Ruby is signing her pardon, and put her in the other half of the same pair. They argue the whole way to the cage cart. Leah pays you six hundred marks and shakes your hand twice. You keep both their coats. Nobody else wants them.' },
  },
};

/** The end of it: what you're paid, and whose coat and horse are yours. */
function finish(g: GameApi, how: 'hob' | 'ruby' | 'alone' | 'both'): void {
  g.setFlag(LAST, how);
  const charter = side(g) === 'charter';
  g.addMarks(how === 'both' ? 600 : how === 'alone' ? 450 : charter ? 300 : 300);
  const hob = how === 'hob' || how === 'both' || how === 'alone', ruby = how === 'ruby' || how === 'both' || how === 'alone';
  if (hob) { g.give('costume_highwayman', 1); g.give('halter_calloway', 1); }
  if (ruby) { g.give('costume_scarlet', 1); g.give('halter_garret', 1); }
  g.setStage(LAST, 'done');
}

// ================================================================ Quests

const quests: Record<string, QuestDef> = {
  [WANTED]: {
    id: WANTED, name: 'Wanted: Garret and Calloway', region: 'vikings', depth: 'quest',
    notes: (g, s) => {
      if (s === 'coach') return 'The Strand Crier has Ruby Garret and Hob Calloway, highway robbers, at three hundred marks a head on the Charter\'s warrant. Leah Dunstan, the coachmaster on Oar Street, is paying.';
      if (s === 'camp') return 'Leah Dunstan says Garret and Calloway hole up in a stilt house in the Mangroves, at the end of the old boardwalk from Harbour Isle\'s south shore.';
      return side(g) === 'charter' ? 'I told Ruby Garret I was the Charter\'s.' : 'I threw in with Ruby Garret and Hob Calloway.';
    },
    objectives: (_g, s) => (s === 'coach' ? [{ text: 'See Leah Dunstan, the coachmaster on Oar Street', marker: 'ow_leah' }]
      : s === 'camp' ? [{ text: 'Find Garret and Calloway in the Mangroves', marker: 'ow_ruby' }] : []),
    marks: (_g, s): Marks => (s === 'coach' ? { ow_leah: '?' } : s === 'camp' ? { ow_ruby: '?' } : {}),
    walk: { event: true, cast: ['ow_leah', 'ow_ruby'] },
  },
  [JOB]: {
    id: JOB, name: 'The Pay Cart', region: 'vikings', depth: 'quest',
    notes: (g, s) => {
      if (s === 'box') return 'The counting-house\'s pay cart threw a wheel on the coast road south of the old town. Cut a horse out of its traces (or pull a rider down off the road), take the strongbox, lose the Watch, and bring it to Ruby in the Mangroves. A change of coat, out of sight, loses them.';
      if (s === 'ruby') return 'I have the strongbox. Lose the Watch, and bring it to Ruby Garret in the Mangroves.';
      return 'Ruby has the Charter\'s pay.';
    },
    objectives: (g, s) => (s === 'box' ? [
      { text: 'Cut a horse out of the pay cart\'s traces', done: !!g.flag('owHorse'), marker: 'owTraces' },
      { text: 'Take the strongbox', done: g.count('ow_strongbox') > 0, marker: 'owBox' },
    ] : s === 'ruby' ? [{ text: 'Bring the strongbox to Ruby Garret in the Mangroves', marker: 'ow_ruby' }] : []),
    advance: (g, s) => (s === 'box' && g.count('ow_strongbox') > 0 ? 'ruby' : null),
    marks: (g, s): Marks => (!s && at(g, WANTED) === 'done' && !side(g) ? { ow_ruby: '!' } : s === 'ruby' ? { ow_ruby: '?' } : {}),
    next: [LAST, 'split'],
    walk: { event: true, cast: ['ow_ruby'], from: { quests: { owWanted: 'done' } } },
  },
  [HUNT]: {
    id: HUNT, name: 'The Charter\'s Business', region: 'vikings', depth: 'quest',
    notes: (g, s) => {
      if (s === 'gang') return `Ruby Garret set her gang on me in the Mangroves and ran. Most of them ran after her. Two stayed. (${Math.min(GANG.length, killed(g, 'owGang'))}/${GANG.length})`;
      if (s === 'note') return 'The gang is gone. Something white on the deck where Ruby was sitting.';
      if (s === 'hob') return 'Ruby dropped a note on the deck, to Leah Dunstan: noon on Oar Street, and bring the pardon. Somebody is still on the deck.';
      return 'Hob Calloway was left behind.';
    },
    objectives: (g, s) => (s === 'gang' ? [{ text: `Drive off the two who stayed (${Math.min(GANG.length, killed(g, 'owGang'))}/${GANG.length})`, done: gangDown(g) }]
      : s === 'note' ? [{ text: 'Pick up what Ruby dropped', marker: 'owNote' }]
      : s === 'hob' ? [{ text: 'See who\'s left on the stilt house\'s deck', marker: 'ow_hob' }] : []),
    advance: (g, s) => (s === 'gang' && gangDown(g) ? 'note' : null),
    marks: (_g, s): Marks => (s === 'hob' ? { ow_hob: '?' } : {}),
    next: [LAST, 'split'],
    walk: { event: true, cast: ['ow_hob', 'ow_ruby'], kill: { gang: [['strandheavy', 2]] }, from: { quests: { owWanted: 'done' } } },
  },
  [LAST]: {
    id: LAST, name: 'The Last Ride', region: 'vikings', depth: 'quest',
    notes: (g, s) => {
      if (s === 'split') return 'Hob Calloway is alone in the Mangroves. Ruby has gone to the coachmaster.';
      const e = end(g);
      return e === 'alone' ? 'I rode off with the strongbox and both their horses.' : e === 'both' ? 'I brought Garret and Calloway in together.' : e === 'ruby' ? 'It came down to Ruby.' : 'It came down to Hob.';
    },
    objectives: (_g, s) => (s === 'split' ? [{ text: 'Talk to Hob Calloway in the Mangroves', marker: 'ow_hob' }] : []),
    marks: (_g, s): Marks => (s === 'split' ? { ow_hob: '?' } : {}),
    walk: { event: true, cast: ['ow_hob'], from: { quests: { owWanted: 'done', owJob: 'done', owLast: 'split' }, flags: { owSide: 'outlaw' } } },
  },
};

const spawns: QuestSpawn[] = [
  { land: 'morrow', tag: 'owGang', type: 'strandheavy', at: GANG, y: CAMP.y, when: (g) => at(g, HUNT) === 'gang' },
];

const things: WorldThing[] = [
  // the broadsheets on the boards, the cartoon as the story stands for you; the first starts it
  ...BOARDS.map(([id, x, z]): WorldThing => ({
    land: 'morrow', id, x, z, label: 'Read the Strand Crier', radius: 2.6, look: 'letter',
    when: () => outlawsOn(),
    use: (g) => { g.toast(broadsheet(g)); if (!at(g, WANTED)) g.setStage(WANTED, 'coach'); },
  })),
  {
    land: 'morrow', id: 'owNote', x: CAMP.x, z: CAMP.z, y: CAMP.y, label: 'Pick up the paper on the deck', radius: 2.4, look: 'letter',
    when: (g) => at(g, HUNT) === 'note',
    use: (g) => { g.setFlag('owNote', 1); g.setStage(HUNT, 'hob'); g.toast('In Ruby\'s hand, not sealed: "Leah. Noon tomorrow, Oar Street. Bring the pardon. I\'ll bring Hob. You owe me the Counties. R." Behind you, on the deck, somebody coughs.'); },
  },
  {
    land: 'morrow', id: 'owTraces', x: COACH.x - 3, z: COACH.z, label: 'Cut a horse out of the traces', radius: 2.6, look: 'harness',
    when: (g) => at(g, JOB) === 'box' && !g.flag('owHorse'),
    use: (g) => { g.setFlag('owHorse', 1); g.toast('The pay cart stands canted on its broken wheel, painted mint with the counting-house\'s dragon on the side, the driver gone up the road for a wheelwright and the guard asleep on the box with his hat over his face. You cut the near horse out of the traces and she stands for you, blowing. Now the box.'); },
  },
  {
    land: 'morrow', id: 'owBox', x: COACH.x, z: COACH.z + 1, label: 'Take the strongbox', radius: 2.4, look: 'crate',
    when: (g) => at(g, JOB) === 'box' && g.count('ow_strongbox') === 0,
    use: (g) => {
      if (!g.flag('owHorse') && Number(g.flag('horsesStolen') ?? 0) === 0) { g.toast('It\'s a strongbox. It weighs what a strongbox weighs. You\'ll want a horse under you to get it anywhere: cut one out of the traces, or pull a rider down off the road.'); return; }
      g.give('ow_strongbox', 1); g.give('ow_pardon', 1); g.crimeHere(250);
      g.toast('You heave the strongbox off the cart\'s tail and the lid jumps: coin, and on top of it a folded paper with the Charter\'s seal. "Pardon, Ruby Garret. L. Dunstan, Coachmaster." Dated last week. The guard sits up and starts to shout. Ride. Lose the Watch, then take the box to the Mangroves.');
    },
  },
];

const look = (o: Partial<NpcDef['look']>): NpcDef['look'] => ({ skin: '#d8a888', hair: '#3a2a1e', hairStyle: 0, facial: 0, eyes: '#4a5a6a', tunic: '#3a3a3e', trim: '#2a2a2e', shirt: '#d8d0c0', trousers: '#2a2a2e', boots: '#1a1612', build: 1, age: 0.4, ...o });

const NPCS: NpcDef[] = [
  { land: 'morrow', id: 'ow_leah', name: 'Leah Dunstan', title: 'Coachmaster, Harbour Isle', look: look({ frame: 'f', lashes: true, hair: '#5a3a22', hairStyle: 6, tunic: '#2a3a6a', trim: '#e0c890', hat: 'cap', hatColor: '#2a3a6a', age: 0.5 }),
    schedule: [{ from: 6, to: 22, at: [LEAH.x, LEAH.z], face: [LEAH.x - 3, LEAH.z], anim: 'idle' }],
    when: () => outlawsOn(),
    barks: ['Four coaches. Four.', 'The Crier thinks it\'s funny.'] },
  { land: 'morrow', id: 'ow_ruby', name: 'Ruby Garret', title: 'Wanted, three hundred marks', look: look({ frame: 'f', lashes: true, skin: '#e0b090', hair: '#8a2a14', hairStyle: 1, tunic: '#9a1a1e', trim: '#e8c060', shirt: '#f0e8d8', trousers: '#1e1a1c', boots: '#1a1416', cape: '#6a0e14', hat: 'feathered', hatColor: '#1a1416', age: 0.3 }),
    schedule: [{ from: 0, to: 24, at: [CAMP.x, CAMP.z], face: [CAMP.x + 3, CAMP.z + 2], anim: 'seated', y: CAMP.y }],
    when: (g) => outlawsOn() && side(g) !== 'charter' && !end(g) && at(g, LAST) !== 'split',
    barks: ['Ride fast and stay pretty.', 'Three hundred? I\'m worth five.'] },
  { land: 'morrow', id: 'ow_hob', name: 'Hob Calloway', title: 'Wanted, three hundred marks', look: look({ skin: '#c89070', hair: '#2a1e14', facial: 4, tunic: '#1a1a1e', trim: '#c8a040', cape: '#141016', hat: 'tricorn', hatColor: '#141210', build: 1.2, age: 0.4 }),
    schedule: [{ from: 0, to: 24, at: [HOB.x, HOB.z], face: [HOB.x - 3, HOB.z], anim: 'idle', y: HOB.y }],
    when: (g) => outlawsOn() && !end(g) && at(g, HUNT) !== 'gang',
    barks: ['Ruby does the talking.', 'Easy, girl. Easy.'] },
];

const ITEMS: ItemDef[] = [
  { id: 'ow_pardon', name: 'A pardon for Ruby Garret', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'letter', a: '#f0e8d0', b: '#8a2a2a' }, desc: 'The Charter\'s seal, and Leah Dunstan\'s signature, dated the week before the pay cart lost its wheel. Pardon, Ruby Garret, for all things done on the Counties roads.' },
  { id: 'ow_strongbox', name: 'The Charter\'s pay strongbox', kind: 'quest', rarity: 'rare', stack: false, value: 0, icon: { shape: 'chest', a: '#3a3a3e', b: '#c8a040' }, desc: 'Iron-bound oak with the counting-house\'s dragon on the lid, and heavy with the wages of every clerk on Harbour Isle. Somebody is going to want this back.' },
  { id: 'costume_highwayman', name: 'Highwayman\'s coat', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'chest', a: '#1a1a1e', b: '#c8a040' }, desc: 'Hob Calloway\'s long black coat and tricorn, worn shiny at the elbows from leaning on gates waiting for coaches.', costume: 'highwayman', stats: 'Use it to add it to your wardrobe for good, and wear it from Outfits in your pack.' },
  { id: 'costume_scarlet', name: 'The scarlet coat', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'chest', a: '#9a1a1e', b: '#e8c060' }, desc: 'Ruby Garret\'s scarlet coat and the hat with the feather the broadsheets can\'t stop drawing.', costume: 'scarlet', stats: 'Use it to add it to your wardrobe for good, and wear it from Outfits in your pack.' },
  { id: 'halter_calloway', name: 'Calloway\'s black', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'shoe', a: '#141012', b: '#141016' }, mount: { coat: '#141012', mane: '#0a0808', cloth: '#141016' }, desc: 'Hob Calloway\'s tall black, with a white star on her forehead the Crier never gets right. Steady as a church.', stats: 'A horse of your own. Use it, or press G, to ride.' },
  { id: 'halter_garret', name: 'Garret\'s roan', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'shoe', a: '#a8584a', b: '#9a1a1e' }, mount: { coat: '#a8584a', mane: '#3a1a12', cloth: '#9a1a1e' }, desc: 'Ruby Garret\'s strawberry roan, quick off the mark and not sorry about it.', stats: 'A horse of your own. Use it, or press G, to ride.' },
];

export const OUTLAW_FORTNIGHT: RegionContent = {
  id: 'outlawFortnight',
  items: ITEMS,
  npcs: NPCS,
  dialogue: { ow_leah: leah, ow_ruby: ruby, ow_hob: hob },
  quests,
  spawns,
  things,
  // the pay cart, thrown a wheel on the coast road, while the job's on
  pieces: [{ id: 'owCart', kind: 'wagon', x: COACH.x, z: COACH.z, ry: Math.PI / 2, tint: '#8ed0b4', when: (g) => at(g, JOB) === 'box' }],
};
