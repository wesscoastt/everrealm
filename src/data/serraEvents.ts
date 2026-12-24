import type { EventDef, TaskDef, WORLD_STATES } from './activities';
import type { EnemyType } from './gameplay';
import type { RegionId } from '../world/terrain';

// WHAT HAPPENS ON SERRA'S ROADS: seven chains of events, one to a region (each opens with somebody shouting for help, and how it
// ends decides which of two things happens next), and fourteen parish tasks, two to a region. In activities.ts's own terms.

/** Where each stands (all on flat ground near a road or a town, clear of anything built). */
const AT = {
  sgwreck: [352, 4882], swhoney: [-809, 7013], hlvines: [1438, 7422], shrustle: [2578, 6048], cnfire: [1288, 8928], ptboring: [1734, 9216], brglass: [1110, 10716],
  sg1: [620, 5066], sg2: [1006, 5116], sw1: [-641, 6943], sw2: [-422, 7175], hl1: [888, 8048], hl2: [1486, 8076], sh1: [2606, 6440], sh2: [2708, 5842], cn1: [1288, 9110], cn2: [1390, 9436], pt1: [1566, 9244], pt2: [1474, 9586], br1: [1250, 10408], br2: [894, 10808],
} as const satisfies Record<string, readonly [number, number]>;
const p = (k: keyof typeof AT) => ({ x: AT[k][0], z: AT[k][1] });
const w = (...l: [EnemyType, number][]) => l.map(([type, count]) => ({ type, count }));
const got = (item: string, chance = 1) => ({ item, chance });

/** What a lost first link leaves behind until its follow-up is won. */
export const SERRA_STATES: typeof WORLD_STATES = {
  serrafold: { ...p('shrustle'), r: 6, look: 'hurdles', note: 'Mossen Pell\'s fold on the Shelves is empty and his goats are all over the terraces.' },
  serracane: { ...p('cnfire'), r: 11, look: 'burnt', note: 'Four rows of the free cutters\' cane burned. It smells of toffee.' },
  serraglass: { ...p('brglass'), r: 4, look: 'dug', note: 'The glass-diggers\' pits have been turned over and the good glass has gone.' },
};

const chain = (region: RegionId, xp: number, marks: [number, number]) => (d: Omit<EventDef, 'region' | 'xp' | 'marks' | 'time' | 'cooldown'> & Partial<EventDef>): EventDef => ({ region, xp, marks, time: 300, cooldown: d.after ? 900 : 480, ...d });
const sg = chain('shingle', 2100, [34, 58]), sw = chain('sallow', 2150, [34, 60]), hl = chain('hill', 2200, [36, 60]), sh = chain('shelves', 2200, [36, 62]), cn = chain('cane', 2250, [36, 62]), pt = chain('pitch', 2300, [38, 64]), br = chain('burnt', 2400, [40, 66]);

export const SERRA_EVENTS: EventDef[] = [
  // ---- The Shingle Coast: wreckers
  sg({ id: 'ev-sgwreck', name: 'The Wrong Light', ...p('sgwreck'), goal: 'Beat the hookers and bring down their false light before a ship steers by it', tower: { dx: 7, dz: -5, h: 10 }, waves: w(['hookerman', 3], ['hookerman', 4]), leader: 'hookerman', loot: [got('crab_shell'), got('cooked_mackerel', 0.6)],
    call: { who: 'Nessa Rudkin', text: 'That\'s not the Stair light! There\'s one light on this cliff, and I\'m the one who lights it! There\'s a ship out there turning in!', secs: 12 },
    won: { say: 'She\'s seen it go out. She\'s putting about. They\'ve sent up two baskets of cod on a rope to thank us, bless them, and now every crab on the coast knows about it.' },
    lost: { say: 'She\'s struck. They\'re all off her, every one, wet through and swearing. They\'re sending the cargo up the cliff on ropes. Get it in off the edge before the candlers have it.' } }),
  sg({ id: 'ev-sgcatch', name: 'Fish for Supper', ...p('sgwreck'), after: { id: 'ev-sgwreck', result: 'win' }, goal: 'Keep the crabs off the fish the ship left', ward: { label: 'The fish', hp: 60, look: 'catch' }, waves: w(['shinglecrab', 3], ['shinglecrab', 4]), leader: 'shinglecrab', loot: [got('crab_shell'), got('cooked_mackerel')],
    won: { say: 'Cod! And crab, now you mention it. The whole of Stair\'s eating well tonight.' },
    lost: { say: 'Well. The crabs are eating well tonight.' } }),
  sg({ id: 'ev-sgcargo', name: 'What Came Up the Cliff', ...p('sgwreck'), after: { id: 'ev-sgwreck', result: 'fail' }, goal: 'Carry the cargo in from the cliff before the candlers get to it', waves: w(['candler', 3]), gather: { count: 7, look: 'crate', act: 'Haul the crate in', noun: 'crates' }, loot: [got('crab_shell'), got('birch_logs', 0.6)],
    won: { say: 'That\'s the lot, and the mate\'s counted heads twice and got the same number. I\'ll be up in my lamp-room tonight with a stick.' } }),
  // ---- The Sallow Wood: honey
  sw({ id: 'ev-swhoney', name: 'Owl-Bears at the Bee Garth', ...p('swhoney'), goal: 'Keep the owl-bears off the hives', ward: { label: 'The hives', hp: 70, look: 'stack' }, waves: w(['owlbear', 2], ['owlbear', 3]), leader: 'owlbear', time: 330, loot: [got('elder_logs'), got('boar_hide', 0.5)],
    call: { who: 'Perrin Ash', text: 'Two of them, coming down the bank! Don\'t shout at them. They like it when you shout at them.', secs: 12 },
    won: { say: 'They don\'t come this far down for honey. Something\'s moved them on. There\'s singing up the bank, and it isn\'t one of ours.' },
    lost: { say: 'They\'ve had the tops off all nine hives. There\'s comb all over the wood. If we\'re quick we can save the brood, but the bog-candles like it too.' } }),
  sw({ id: 'ev-swwives', name: 'Singing on the Bank', ...p('swhoney'), after: { id: 'ev-swhoney', result: 'win' }, goal: 'Stop the greenwives calling the wood down on Perch', waves: w(['greenwife', 2], ['withyman', 2], ['greenwife', 3]), leader: 'withyman', loot: [got('elder_logs'), got('chanterelles')],
    won: { say: 'It\'s gone quiet. My gran used to sing me that. She had different words for it.' } }),
  sw({ id: 'ev-swcomb', name: 'All Over the Wood', ...p('swhoney'), after: { id: 'ev-swhoney', result: 'fail' }, goal: 'Gather up the broken comb before the bog-candles settle on it', waves: w(['bogcandle', 4]), gather: { count: 7, look: 'basket', act: 'Pick up the comb', noun: 'baskets of comb' }, loot: [got('chanterelles'), got('jelly_residue', 0.6)],
    won: { say: 'Six hives out of nine, and a queen in my hat. Mind the hat.' } }),
  // ---- The Hill Country: the vintage
  hl({ id: 'ev-hlvines', name: 'Boars in the Vintage', ...p('hlvines'), goal: 'Keep the boars off the picked grapes', ward: { label: 'The grapes', hp: 65, look: 'stack' }, waves: w(['vineboar', 3], ['vineboar', 4]), leader: 'vineboar', loot: [got('boar_hide'), got('callis_red', 0.5)],
    call: { who: 'Donata Pesce', text: 'Boars! In the baskets! That\'s a year\'s wine, and it\'s got a pig in it!', secs: 12 },
    won: { say: 'Hang on. Look at their backs, they\'re singed. They weren\'t coming for the grapes. They were running from something.' },
    lost: { say: 'They\'ve trodden half of it, which I suppose saves us a job. The rest\'s rolled off down the rows. Give me a hand.' } }),
  hl({ id: 'ev-hlbrood', name: 'What They Were Running From', ...p('hlvines'), after: { id: 'ev-hlvines', result: 'win' }, goal: 'See off the brood that came down after the boars', waves: w(['hillbrood', 2], ['hillbrood', 3]), leader: 'hillbrood', time: 330, loot: [got('boar_hide'), got('star_crystal', 0.4)],
    won: { say: 'My mother told me not to buy land in sight of that Hill. She\'s going to be unbearable.' } }),
  hl({ id: 'ev-hlgrapes', name: 'The Second Pressing', ...p('hlvines'), after: { id: 'ev-hlvines', result: 'fail' }, goal: 'Gather the spilled grapes before the foxes find them', waves: w(['cypressfox', 4]), gather: { count: 7, look: 'basket', act: 'Fill the basket', noun: 'baskets of grapes' }, loot: [got('callis_red', 0.6), got('oak_logs')],
    won: { say: 'It\'ll be a bit gritty. We\'ll put it in a nice bottle and call it rustic.' } }),
  // ---- The Shelves: goats
  sh({ id: 'ev-shrustle', name: 'Whistled Off', ...p('shrustle'), goal: 'Stop the goat-whistlers emptying Mossen Pell\'s fold', ward: { label: 'The fold', hp: 65, look: 'fold' }, waves: w(['goatwhistler', 3], ['goatwhistler', 3]), leader: 'goatwhistler', loot: [got('tin_ore'), got('bread', 0.6)],
    call: { who: 'Mossen Pell', text: 'You hear that whistling? That\'s my whistle! Somebody\'s sat out there in the rocks doing my whistle!', secs: 12 },
    won: { clear: 'serrafold', say: 'They\'ve a camp up behind here with a lookout on it. I\'ve been waving to that lookout every morning for a month. I thought they were shy.' },
    lost: { set: 'serrafold', say: 'Every one of them, over the wall and gone. They\'ll have stopped to eat something, they always do. Go gently, and don\'t whistle.' } }),
  sh({ id: 'ev-shlookout', name: 'The Shy Lookout', ...p('shrustle'), after: { id: 'ev-shrustle', result: 'win' }, goal: 'Break up the whistlers\' camp and pull down the lookout', tower: { dx: -7, dz: -5, h: 11 }, waves: w(['goatwhistler', 3], ['stairlynx', 2], ['goatwhistler', 3]), leader: 'goatwhistler', time: 330, loot: [got('tin_ore'), got('wolf_pelt', 0.6)],
    won: { say: 'Forty-one goats in a pen, and I\'ve only ever owned thirty. I\'m going to have to think about who to tell.' } }),
  sh({ id: 'ev-shgoats', name: 'They\'ll Have Stopped to Eat', ...p('shrustle'), after: { id: 'ev-shrustle', result: 'fail' }, goal: 'Bring the goats back before the lynx find them', waves: w(['stairlynx', 3]), gather: { count: 7, look: 'goat', act: 'Lead the goat back', noun: 'goats' }, loot: [got('wolf_pelt'), got('bread', 0.6)],
    won: { clear: 'serrafold', say: 'There. All home. I\'m changing the whistle. It\'s going to be a complicated one.' } }),
  // ---- The Cane Coast: fire
  cn({ id: 'ev-cnfire', name: 'Fire in the Cane', ...p('cnfire'), goal: 'Put the cane out before the free cutters lose the field', waves: [], fires: { count: 8, lose: 3 }, time: 240, loot: [got('raw_trout'), got('jelly_residue', 0.6)],
    call: { who: 'Celestine Roy', text: 'They\'ve fired the cane! Buckets, everybody, the ditch is full! Do the edges first or it\'ll go round us!', secs: 10 },
    won: { clear: 'serracane', say: 'Somebody asked me on Monday if I\'d sell. I said no on Monday. And there they are, look, on the bank, come to see how I feel about it on Wednesday.' },
    lost: { set: 'serracane', say: 'Four rows gone. All right. Cane\'s a grass, it comes back if you\'ve something to plant. Find me the cuttings that aren\'t cooked.' } }),
  cn({ id: 'ev-cnbuyers', name: 'A Second Offer', ...p('cnfire'), after: { id: 'ev-cnfire', result: 'win' }, goal: 'Give the overseers Celestine\'s answer', waves: w(['overseer', 3], ['overseer', 4]), leader: 'overseer', loot: [got('crab_shell'), got('bread', 0.6)],
    won: { say: 'Tell your man it\'s still no! Can he hear me? Tell him it\'s still no!' } }),
  cn({ id: 'ev-cnsets', name: 'Something to Plant', ...p('cnfire'), after: { id: 'ev-cnfire', result: 'fail' }, goal: 'Find the cane cuttings that came through the fire, and mind the snakes the fire turned out', waves: w(['canesnake', 3]), gather: { count: 7, look: 'cutting', act: 'Pick up the cane cuttings', noun: 'cuttings' }, loot: [got('jelly_residue'), got('raw_trout', 0.6)],
    won: { clear: 'serracane', say: 'That\'ll do it. Eighteen months, and you won\'t know it happened. I will, though. I\'ve got his name written down.' } }),
  // ---- The Pitch: a boring
  pt({ id: 'ev-ptboring', name: 'Something in the Pipe', ...p('ptboring'), goal: 'Clear the tar-wights off the boring and hold it while the crew cap the pipe', capture: { secs: 55, label: 'The boring' }, waves: w(['tarwight', 3], ['tarwight', 3]), leader: 'tarwight', time: 330, loot: [got('jelly_residue'), got('elder_logs', 0.6)],
    call: { who: 'Tobiah Blunt', text: 'We\'ve hit something! It\'s hit us back! It\'s coming up the pipe, there\'s hands in it!', secs: 12 },
    won: { say: 'She\'s capped. There\'s still a knocking, but it\'s a slower sort of knocking. Oh, now what? What\'s that in the outflow?' },
    lost: { say: 'Leave it! Leave the boring! The lads have run off across the flats without their lamps. You can\'t cross tar without a lamp. Find the lamps!' } }),
  pt({ id: 'ev-ptsnakes', name: 'What Lives in the Outflow', ...p('ptboring'), after: { id: 'ev-ptboring', result: 'win' }, goal: 'Clear the tar snakes out of the outflow', waves: w(['tarsnake', 3], ['tarsnake', 4]), leader: 'tarsnake', loot: [got('jelly_residue'), got('lizard_hide', 0.6)],
    won: { say: 'Thirty years I\'ve been doing this. My brother\'s a baker. He\'s never once had a snake.' } }),
  pt({ id: 'ev-ptlamps', name: 'Lamps on the Flats', ...p('ptboring'), after: { id: 'ev-ptboring', result: 'fail' }, goal: 'Find the crew\'s dropped tools and lamps before the pitch-hounds find the crew', waves: w(['tarhound', 4]), gather: { count: 7, look: 'tool', act: 'Pick it up', noun: 'tools' }, loot: [got('wolf_pelt'), got('elder_logs', 0.6)],
    won: { say: 'All nine of them, sat on one cart, singing so the hounds would think there were more. I\'m that proud. I\'m docking them for the lamps.' } }),
  // ---- The Burnt Reach: glass
  br({ id: 'ev-brglass', name: 'Glass-Cutters', ...p('brglass'), goal: 'Keep the glass-cutters off the diggers\' crates', ward: { label: 'The glass', hp: 70, look: 'stack' }, waves: w(['glasscutter', 3], ['glasscutter', 4]), leader: 'glasscutter', time: 330, loot: [got('black_glass'), got('star_crystal', 0.4)],
    call: { who: 'Grietje Slee', text: 'Knives! Knives coming over the ridge! Get between them and the crates! It\'s all right, they\'re only small knives!', secs: 12 },
    won: { clear: 'serraglass', say: 'Eleven panes, and not a chip. They\'re dug in just past the ridge, though, and they\'ll be back once they\'ve sharpened up. I\'d go now, if I were you.' },
    lost: { set: 'serraglass', say: 'They\'ve taken what they could carry and thrown the rest about. Glass that\'s been thrown about! Pick up anything that\'s still in its straw.' } }),
  br({ id: 'ev-brridge', name: 'Past the Ridge', ...p('brglass'), after: { id: 'ev-brglass', result: 'win' }, goal: 'Turn the glass-cutters out of their camp and bring down their lookout', tower: { dx: 6, dz: -6, h: 12 }, waves: w(['glasscutter', 3], ['firebeetle', 2], ['glasscutter', 4]), leader: 'glasscutter', time: 330, loot: [got('black_glass'), got('iron_ore', 0.6)],
    won: { say: 'That\'s the chapel window from Cullet they\'ve got in there. They\'ve been eating off it.' } }),
  br({ id: 'ev-brstraw', name: 'Still in Its Straw', ...p('brglass'), after: { id: 'ev-brglass', result: 'fail' }, goal: 'Bring in the crates that survived before the cinder beetles sit on them', waves: w(['firebeetle', 3]), gather: { count: 7, look: 'crate', act: 'Lift it gently', noun: 'crates' }, loot: [got('black_glass'), got('iron_ore', 0.6)],
    won: { clear: 'serraglass', say: 'Seven crates. Six and a half. That\'s better than the time we had the earthquake.' } }),
];

const task = (id: string, region: RegionId, at: keyof typeof AT, name: string, goal: string, verb: string, noun: string, prop: TaskDef['prop'], pest: EnemyType, max: number, loot: string[]): TaskDef => ({ id: 'tk-' + id, name, region, ...p(at), r: 22, goal, verb, noun, prop, pests: { type: pest, max }, xp: region === 'shingle' || region === 'sallow' ? 2300 : region === 'burnt' ? 2800 : 2500, marks: 64, loot });

export const SERRA_TASKS: TaskDef[] = [
  task('sgnets', 'shingle', 'sg1', 'The Drying Ground', 'Mend the nets for the Stair boats and turn the crabs out of them.', 'Mend', 'torn net', 'net', 'shinglecrab', 3, ['cooked_mackerel', 'crab_shell']),
  task('sgkelp', 'shingle', 'sg2', 'The Kelp Burners\' Down', 'Spread the wet kelp to dry for the burners and keep the strand-hounds from rolling in it.', 'Spread', 'kelp heap', 'kelp', 'strandhound', 3, ['cooked_mackerel', 'birch_logs']),
  task('swwithy', 'sallow', 'sw1', 'The Bough-Wrights\' Withies', 'Cut withies for Perch\'s bough-wrights, and see off the withymen. They take it personally.', 'Cut', 'withy bundle', 'withy', 'withyman', 2, ['elder_logs', 'chanterelles']),
  task('swskeps', 'sallow', 'sw2', 'Skeps on the Bank', 'Set the bee skeps back on their stands and shoo the bog-candles off them.', 'Right', 'fallen skep', 'skep', 'bogcandle', 3, ['chanterelles', 'elder_logs']),
  task('hlvines', 'hill', 'hl1', 'The South Rows', 'Tie up the vines the wind brought down and keep the boars out of the rows.', 'Tie up', 'fallen vine', 'vine', 'vineboar', 2, ['callis_red', 'boar_hide']),
  task('hlstooks', 'hill', 'hl2', 'The Miller\'s Stubble', 'Stook the cut wheat before the foxes turn it into a playground.', 'Stook', 'wheat sheaf', 'sheaf', 'cypressfox', 3, ['bread', 'oak_logs']),
  task('shwater', 'shelves', 'sh1', 'The Dry Terraces', 'Clear the silted cisterns so the terraces get their water, and see off the goats who like them silted.', 'Clear', 'silted cistern', 'cistern', 'shelfgoat', 3, ['tin_ore', 'bread']),
  task('shcairns', 'shelves', 'sh2', 'The Carters\' Marks', 'Build the road cairns back up. Some of the ones already standing will object.', 'Rebuild', 'fallen cairn', 'cairn', 'limecairn', 2, ['iron_ore', 'tin_ore']),
  task('cncane', 'cane', 'cn1', 'The Free Rows', 'Cut the free cutters\' cane before the rain, and mind what\'s asleep in it.', 'Cut', 'stand of cane', 'cane', 'canesnake', 3, ['raw_trout', 'jelly_residue']),
  task('cnrails', 'cane', 'cn2', 'The Bullock Pens', 'Mend the pens\' rails and keep the monkeys from untying everything you\'ve mended.', 'Mend', 'broken rail', 'rail', 'canopymonkey', 3, ['bread', 'crab_shell']),
  task('ptcasks', 'pitch', 'pt1', 'The Skimmers\' Casks', 'Fill the skimmers\' casks from the seeps and keep the tar snakes out of the full ones.', 'Fill', 'tar cask', 'tarcask', 'tarsnake', 2, ['jelly_residue', 'elder_logs']),
  task('ptclamps', 'pitch', 'pt2', 'The Boilers\' Clamps', 'Bank up the tar-boilers\' clamps before the lamp-flies find the glow.', 'Bank up', 'clamp', 'clamp', 'lampfly', 3, ['elder_logs', 'boar_hide']),
  task('brglass', 'burnt', 'br1', 'The Glass Harvest', 'Lift the black glass out of the ash for the Cullet blowers, and turn the beetles off it.', 'Lift', 'sheet of glass', 'glass', 'firebeetle', 2, ['black_glass', 'black_glass']),
  task('brochre', 'burnt', 'br2', 'The Red Diggings', 'Dig red earth for the Cullet furnaces and keep the lava lizards off the diggers.', 'Dig', 'red seam', 'ochre', 'lavalizard', 2, ['iron_ore', 'star_crystal']),
];
