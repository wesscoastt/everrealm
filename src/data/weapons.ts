import type { ItemDef, Rarity } from './items';
import type { WeaponFamily, WeaponGuard, WeaponHead, WeaponModel, WeaponPommel } from '../entities/humanoid';
import type { RegionId } from '../world/terrain';

// The realm's weapons: every family made by everyone who makes them, each spending the same budget
// (GEAR_BUDGET, items.ts: 8 points) its own way, so a new one is a different way to fight, not a
// bigger number. A family sets the shape (a sabre is quick, a spear long, a great axe slow and
// heavy); where it was made leans it a point one way (Gullmouth's draw blood back, Kirkglass finds
// the gaps). Each looks like what it is in the hand (humanoid.ts weaponMesh).

type Trait = 'damage' | 'speed' | 'reach' | 'crit' | 'leech';
const PER: Record<Trait, number> = { damage: 1, speed: 0.05, reach: 0.25, crit: 0.03, leech: 0.02 };

/** Each family's spend of the 8 points, and what it's called and like. */
const FAMILIES: Record<WeaponFamily, { pts: Partial<Record<Trait, number>>; noun: string; held: 'sword' | 'bronzeSword'; lines: string[] }> = {
  sword: { pts: { damage: 6, crit: 2 }, noun: 'sword', held: 'sword', lines: ['A plain arming sword, good for most things and best at none of them.', 'Straight, double-edged, a hand and a half long in the blade.'] },
  sabre: { pts: { damage: 4, speed: 4 }, noun: 'sabre', held: 'sword', lines: ['Light and curved, made for cutting from horseback and recovering fast.', 'A curved blade with a knuckle guard. It comes back to you quicker than a straight one.'] },
  longsword: { pts: { damage: 5, reach: 3 }, noun: 'longsword', held: 'sword', lines: ['Long in the blade and long in the grip, for keeping someone at the end of it.', 'A longsword: two hands when it matters, one when it doesn\'t.'] },
  greatsword: { pts: { damage: 11, speed: -3 }, noun: 'greatsword', held: 'sword', lines: ['As tall as a boy and twice as heavy. Each swing is a decision.', 'A two-handed sword with lugs below the guard. It ends arguments slowly and for good.'] },
  dagger: { pts: { damage: 2, speed: 4, crit: 2 }, noun: 'dagger', held: 'sword', lines: ['Short and quick. It goes where a sword can\'t.', 'A narrow blade for close work, the kind people keep in a boot.'] },
  falchion: { pts: { damage: 6, crit: 3, speed: -1 }, noun: 'falchion', held: 'sword', lines: ['One edge, widening toward the point, so the weight falls where it bites.', 'A broad, single-edged blade. Cooks and soldiers agree about it.'] },
  cleaver: { pts: { damage: 10, speed: -2 }, noun: 'cleaver', held: 'bronzeSword', lines: ['A heavy chopping blade, more slab than sword.', 'Square-ended and thick in the back. It doesn\'t cut so much as arrive.'] },
  axe: { pts: { damage: 7, crit: 3, speed: -2 }, noun: 'axe', held: 'bronzeSword', lines: ['A one-handed war axe. All the weight is out at the bit, where it does the work.', 'A one-handed axe. Hook a shield with it, then don\'t stop.'] },
  greataxe: { pts: { damage: 12, speed: -4 }, noun: 'great axe', held: 'bronzeSword', lines: ['A two-headed axe on a long haft. Slow to start and impossible to stop.', 'Twin blades on a haft as long as you are tall.'] },
  mace: { pts: { damage: 8 }, noun: 'mace', held: 'bronzeSword', lines: ['A heavy head on a short haft. Armour dents, and whoever is inside it finds out why.', 'No edge to keep and nothing to sharpen. You only need to be the one swinging it.'] },
  hammer: { pts: { damage: 11, speed: -4, reach: 1 }, noun: 'war hammer', held: 'bronzeSword', lines: ['A hammer with a spike behind the face, on a long haft.', 'The face for plate, the spike for anything else.'] },
  spear: { pts: { damage: 3, reach: 5 }, noun: 'spear', held: 'sword', lines: ['A spear. Whatever it is, it\'s further from you.', 'Ash shaft, iron head. The oldest answer there is.'] },
  bow: { pts: { damage: 4, speed: 2, crit: 2 }, noun: 'bow', held: 'sword', lines: ['A short bow of ash, backed with horn. It throws an arrow further than you can see to aim it.', 'A bow, strung and waxed, the grip wrapped where years of hands have held it.'] },
  halberd: { pts: { damage: 8, reach: 3, speed: -3 }, noun: 'halberd', held: 'bronzeSword', lines: ['An axe blade, a spike and a hook on a pole as long as two men. The watch\'s answer to anyone on a horse.', 'A halberd: chop with the blade, thrust with the spike, and pull a rider down with the hook behind.'] },
  scythe: { pts: { damage: 9, reach: 2, crit: 1, speed: -4 }, noun: 'war scythe', held: 'bronzeSword', lines: ['A scythe blade forged straight-ish and set on its pole at a cruel angle. It reaps whatever stands in a row.', 'Peasants with nothing else made these the first time the old kingdom came for the harvest. It worked then, too.'] },
  flail: { pts: { damage: 9, crit: 1, speed: -2 }, noun: 'flail', held: 'bronzeSword', lines: ['A spiked ball on a short chain. It comes round a shield and over a guard, and you can\'t quite stop it once it\'s going.', 'A haft, three links and a weight. Slow to get swinging and slower to stop.'] },
  rapier: { pts: { damage: 2, speed: 3, crit: 2, reach: 1 }, noun: 'rapier', held: 'sword', lines: ['Long, narrow and made for the point. In good hands it gets there first and finds the gap.', 'A thrusting sword with a cage of bars round the hand. Fencing masters teach it; tavern owners hate it.'] },
  crossbow: { pts: { damage: 8, crit: 2, speed: -2 }, noun: 'crossbow', held: 'sword', lines: ['A steel prod on an ash tiller, spanned with a foot in the stirrup. Slower than a bow and it hits like a hammer.', 'A crossbow. Anyone can learn to aim one in an afternoon, which is exactly why lords hate them.'] },
  staff: { pts: { damage: 2, reach: 3, speed: 2, leech: 1 }, noun: 'staff', held: 'sword', lines: ['A walking staff shod at both ends. Quick in good hands, and long.', 'A long staff, bound at the grips. It keeps a fight at arm\'s length and then some.'] },
};

export interface Source {
  /** The id part and the name's first word. */
  id: string;
  name: string;
  region?: RegionId;
  dungeon?: string;
  /** Where it's sold, if anywhere: a shop's id (data/gameplay.ts SHOP_STOCK). */
  shop?: string;
  /** Smithed at an anvil from these bars, at this smithing level. */
  smith?: { bar: string; level: number; wood?: boolean; with?: Record<string, number> };
  rarity: Rarity;
  value: number;
  lean?: Trait;
  colours: { metal: string; hilt: string; grip: string; accent?: string; glow?: string };
  /** How this maker shapes things: its guards and pommels, and the head on each kind of weapon. */
  style: { guard: WeaponGuard; pommel: WeaponPommel; blade: WeaponHead; axe?: WeaponHead; mace?: WeaponHead; hammer?: WeaponHead; staff?: WeaponHead; spear?: WeaponHead };
  /** What this maker calls a family, where it isn't the plain word. */
  nouns?: Partial<Record<WeaponFamily, string>>;
  families: WeaponFamily[];
  lines: string[];
}

export const SOURCES: Source[] = [
  {
    id: 'hollin', name: 'Hollin', region: 'greenwake', rarity: 'common', value: 18, colours: { metal: '#9aa0a8', hilt: '#5a4a3a', grip: '#6e4a2c' }, style: { guard: 'bar', pommel: 'cube', blade: 'fuller', axe: 'hatchet', mace: 'knob', hammer: 'maul', staff: 'crook', spear: 'leaf' },
    nouns: { bow: 'hunting bow', cleaver: 'billhook', staff: 'crook', falchion: 'hedge blade', flail: 'threshing flail' },
    families: ['sword', 'dagger', 'axe', 'spear', 'staff', 'mace', 'falchion', 'cleaver', 'hammer', 'sabre', 'bow', 'flail'],
    lines: ['Hammered out by the Hollin Ford smithy between ploughshares.', 'Farm iron, honest and a little soft. It holds an edge if you hold the stone to it.', 'Made in the valley, for the valley: wolves, mostly, and the odd fox.'],
  },
  {
    id: 'charter', name: 'Charter', region: 'crownroad', rarity: 'uncommon', value: 40, lean: 'reach', colours: { metal: '#c8ccd4', hilt: '#e0bd64', grip: '#2a4a8a', accent: '#e0bd64' }, style: { guard: 'crescent', pommel: 'wheel', blade: 'fuller', axe: 'broad', mace: 'flanged', hammer: 'pick', spear: 'winged' },
    families: ['sword', 'longsword', 'sabre', 'greatsword', 'spear', 'mace', 'dagger', 'hammer', 'falchion', 'axe', 'cleaver', 'halberd', 'crossbow'],
    lines: ['Ansbury steel from the Charter armoury, blue-wrapped, the road sign stamped on the ricasso.', 'Issued to the Charter watch. The quartermaster counts them back in, and checks the edges.', 'Good steel, paid for out of the tolls. Every pass along the Turnpike sharpened one of these.'],
  },
  {
    id: 'collegium', name: 'Collegium', region: 'crownroad', rarity: 'uncommon', value: 44, lean: 'leech', colours: { metal: '#b8bcc8', hilt: '#5a2a4a', grip: '#2a3a6a', accent: '#e0bd64', glow: '#9ac8ff' }, style: { guard: 'swept', pommel: 'gem', blade: 'tapered', staff: 'orb', spear: 'leaf' },
    nouns: { staff: 'staff', sword: 'tutor\'s sword', dagger: 'letter knife', rapier: 'fencing rapier' },
    families: ['staff', 'dagger', 'sword', 'spear', 'longsword', 'sabre', 'rapier'],
    lines: ['From the Collegium\'s fencing hall in Ansbury, where the third years practise and the first years watch.', 'Collegium work: plum and gold at the grip, and a stone in the pommel that glows when you\'re tired.'],
  },
  {
    id: 'turnpike', name: 'Turnpike', region: 'crownroad', rarity: 'uncommon', value: 38, lean: 'speed', colours: { metal: '#d8dce2', hilt: '#3a3a3e', grip: '#5a3a24', accent: '#2a4a86' }, style: { guard: 'swept', pommel: 'cap', blade: 'fuller', axe: 'bearded', mace: 'flanged', spear: 'winged' },
    nouns: { spear: 'lance', mace: 'rider\'s mace' },
    families: ['sabre', 'spear', 'axe', 'mace', 'dagger', 'longsword', 'sword', 'falchion', 'flail', 'crossbow'],
    lines: ['Toll-rider issue, light enough to carry all day on the long stretch past the Waystation.', 'The toll riders gave these up when the road went quiet. Most of them kept the scabbards.'],
  },
  {
    id: 'hagworm', name: 'Hagworm', region: 'brambledeep', rarity: 'rare', value: 60, lean: 'crit', colours: { metal: '#8a9a7a', hilt: '#3a2a1a', grip: '#4a3a24', accent: '#5a7a3a' }, style: { guard: 'bar', pommel: 'ring', blade: 'tapered', axe: 'bearded', mace: 'knob', hammer: 'maul', staff: 'gnarled', spear: 'winged' },
    nouns: { bow: 'yew longbow', spear: 'boar spear', staff: 'thornwood staff', cleaver: 'fellers\' billhook', greataxe: 'felling axe' },
    families: ['spear', 'axe', 'greataxe', 'staff', 'dagger', 'falchion', 'sword', 'hammer', 'cleaver', 'mace', 'sabre', 'bow', 'scythe'],
    lines: ['Hagworm iron, quenched in the bog. It finds the gap in a hide the way a root finds a crack.', 'The fellers keep these for what lives under the ancients, and say a dull one is worse than none.', 'Bog-oak at the grip, black and hard as horn.'],
  },
  {
    id: 'gullmouth', name: 'Gullmouth', region: 'saltwind', rarity: 'rare', value: 60, lean: 'leech', colours: { metal: '#9ad0e0', hilt: '#c8a050', grip: '#5a3a24', accent: '#c8a050' }, style: { guard: 'disc', pommel: 'cap', blade: 'fuller', axe: 'hatchet', mace: 'studded', hammer: 'maul', spear: 'harpoon' },
    nouns: { bow: "tracker's bow", sabre: 'cutlass', spear: 'harpoon', cleaver: 'boarding cleaver', axe: 'boarding axe', dagger: 'rigging knife' },
    families: ['sabre', 'cleaver', 'dagger', 'spear', 'axe', 'falchion', 'mace', 'sword', 'longsword', 'hammer', 'bow', 'rapier', 'crossbow'],
    lines: ['Salt-pitted and brass-fitted, from a chandler on the Gullmouth quay. Sailors say a blade that has been in the sea gives back what it takes.', 'Gullmouth work, made for a slippery deck and a short fight.', 'Brass and sea-steel. It smells faintly of tar, whatever you clean it with.'],
  },
  {
    id: 'harrowgate', name: 'Harrowgate', region: 'redstone', rarity: 'rare', value: 62, lean: 'damage', colours: { metal: '#6a5a54', hilt: '#c86a2a', grip: '#2a201c', accent: '#c86a2a' }, style: { guard: 'bar', pommel: 'cube', blade: 'tapered', axe: 'broad', mace: 'star', hammer: 'maul', spear: 'glaive' },
    nouns: { hammer: 'drift hammer', cleaver: 'slag cleaver' },
    families: ['cleaver', 'hammer', 'greataxe', 'mace', 'greatsword', 'axe', 'falchion', 'sword', 'spear', 'dagger', 'halberd', 'flail'],
    lines: ['Black from the Harrowgate furnaces, copper-banded at the grip. The company docks your pay if you lose it.', 'Cut from drift rail and ground to an edge in the Works yard.', 'Foundry iron: heavy, unpretty, and very hard to break.'],
  },
  {
    id: 'kirkglass', name: 'Kirkglass', region: 'starfall', rarity: 'rare', value: 70, lean: 'crit', colours: { metal: '#a8f0ff', hilt: '#3a4a52', grip: '#2a3a42', glow: '#9fe8ff' }, style: { guard: 'crescent', pommel: 'gem', blade: 'wavy', axe: 'crescent', staff: 'orb', spear: 'glaive' },
    families: ['sword', 'longsword', 'dagger', 'spear', 'staff', 'greatsword', 'axe', 'sabre', 'rapier'],
    lines: ['Star crystal from the Highlands, set in plain iron. It hums when it hits.', 'Warm to the touch and faintly bright in the dark. The Scarth Watch log every piece of crystal that leaves the Highlands, and this one wasn\'t logged.'],
  },
  {
    id: 'cragsby', name: 'Cragsby', region: 'gannet', rarity: 'rare', value: 58, lean: 'reach', colours: { metal: '#c8ccd0', hilt: '#e8dcc0', grip: '#5a4a3a', accent: '#3a5a7a' }, style: { guard: 'disc', pommel: 'fishtail', blade: 'tapered', axe: 'hatchet', mace: 'knob', hammer: 'pick', staff: 'ringed', spear: 'harpoon' },
    nouns: { staff: 'climmer\'s pole', spear: 'gannet spear' },
    families: ['spear', 'axe', 'dagger', 'staff', 'falchion', 'sabre', 'sword', 'mace', 'longsword', 'hammer', 'halberd'],
    lines: ['From the cliff town of Cragsby: whalebone at the grip, iron worked thin to be light on a rope.', 'Cliff-watch issue. Nobody on the Gannet Cliffs carries anything they\'d mind dropping a hundred feet.'],
  },
  {
    id: 'fen', name: 'Fen', region: 'wrath', rarity: 'rare', value: 58, lean: 'leech', colours: { metal: '#8a7a4a', hilt: '#3a4a2e', grip: '#2a2014', accent: '#4a5a2a' }, style: { guard: 'none', pommel: 'ring', blade: 'leaf', axe: 'bearded', mace: 'knob', staff: 'forked', spear: 'gig' },
    nouns: { bow: 'fowling bow', spear: 'eel gig', staff: 'punt staff', cleaver: 'reed hook' },
    families: ['spear', 'staff', 'axe', 'dagger', 'mace', 'cleaver', 'falchion', 'sword', 'bow', 'scythe'],
    lines: ['Bog bronze from the Wrath Levels, eel-skin at the grip so it doesn\'t slip when it\'s wet, which is always.', 'Made in Holme Staithe by people who mostly fight eels.'],
  },
  {
    id: 'barrow', name: 'Barrow', region: 'tolmen', rarity: 'epic', value: 90, lean: 'damage', colours: { metal: '#8a6a3a', hilt: '#3a5a4a', grip: '#2e241c', accent: '#3a5a4a' }, style: { guard: 'none', pommel: 'cap', blade: 'leaf', axe: 'crescent', mace: 'knob', hammer: 'lucerne', spear: 'leaf' },
    nouns: { bow: 'horn bow', greatsword: 'barrow blade', sword: 'barrow sword' },
    families: ['sword', 'greatsword', 'axe', 'greataxe', 'spear', 'mace', 'hammer', 'dagger', 'falchion', 'bow', 'scythe', 'halberd'],
    lines: ['Old bronze from a barrow on Tolmen Moor, green at the edges, older than the Charter. It still takes an edge.', 'The moor folk say the man it was buried with hasn\'t asked for it back. Yet.'],
  },
  {
    id: 'pit', name: 'Pit', dungeon: 'gd-oldman', rarity: 'rare', value: 55, colours: { metal: '#7a7466', hilt: '#3a362e', grip: '#5a564c', accent: '#c8a050' }, style: { guard: 'bar', pommel: 'cube', blade: 'fuller', axe: 'pick', mace: 'knob', hammer: 'pick', spear: 'leaf' },
    nouns: { hammer: 'pit hammer', axe: 'pick-axe', dagger: 'candle knife' },
    families: ['hammer', 'axe', 'mace', 'dagger', 'cleaver', 'spear', 'falchion', 'flail'],
    lines: ['From the Old Man\'s Workings under Sallow Pit, where Coll Bray\'s night shift kept the tools they took.', 'A miner\'s tool made into something else. The handle still has the shift number burnt in.'],
  },
  {
    id: 'tregarthen', name: 'Tregarthen', dungeon: 'delve-crypt', rarity: 'rare', value: 85, colours: { metal: '#5a5a62', hilt: '#2a1e2a', grip: '#3a1e2a', accent: '#d8b04a' }, style: { guard: 'swept', pommel: 'gem', blade: 'tapered', axe: 'crescent', mace: 'flanged', hammer: 'pick', spear: 'winged', staff: 'orb' },
    nouns: { sword: 'mourning sword', dagger: 'misericorde', staff: 'chaplain’s rod' },
    families: ['sword', 'longsword', 'dagger', 'mace', 'staff', 'bow', 'rapier', 'crossbow'],
    lines: ['Laid in a Tregarthen tomb with its owner, and taken back up the forty steps to the hilltop.', 'The household’s raven is worked into the guard, small and gold.'],
  },
  {
    id: 'cistern', name: 'Cistern', dungeon: 'delve-cistern', rarity: 'rare', value: 80, colours: { metal: '#7a7a6a', hilt: '#3a3426', grip: '#5a4a32', accent: '#8a6a3a' }, style: { guard: 'bar', pommel: 'cap', blade: 'broad', axe: 'hatchet', mace: 'knob', hammer: 'maul', spear: 'gig' },
    nouns: { axe: 'hedging axe', hammer: 'fencing maul', spear: 'eel gig', cleaver: 'billhook' },
    families: ['axe', 'hammer', 'spear', 'cleaver', 'sword'],
    lines: ['A farm tool before it was a weapon, brought up out of the cistern under the barns.', 'Rust in the grain of it that no oil will shift.'],
  },
  {
    id: 'tidebell', name: 'Tidebell', dungeon: 'gd-temple', rarity: 'rare', value: 95, colours: { metal: '#7a8a82', hilt: '#26342e', grip: '#3a463e', accent: '#d8b04a' }, style: { guard: 'bar', pommel: 'ring', blade: 'fuller', axe: 'bearded', mace: 'flanged', hammer: 'maul', spear: 'glaive', staff: 'crook' },
    nouns: { mace: 'censer-mace', hammer: 'bell hammer', spear: 'temple guard’s glaive', staff: 'prior’s crook' },
    families: ['sword', 'mace', 'hammer', 'spear', 'staff', 'dagger', 'halberd'],
    lines: ['Brought up from the drowned temple under the hill east of the pit. The old kingdom made it, and the water kept it.', 'Wipe it as you like: it smells of the sea.'],
  },
  {
    id: 'blackgull', name: 'Black Gull', dungeon: 'pd-blackgull', rarity: 'rare', value: 90, colours: { metal: '#9aa0a8', hilt: '#1e1e24', grip: '#2a2e36', accent: '#c8a050' }, style: { guard: 'bar', pommel: 'cube', blade: 'fuller', axe: 'bearded', mace: 'knob', hammer: 'pick', spear: 'leaf' },
    nouns: { sabre: 'cutlass', dagger: 'rigging knife', axe: 'boarding axe', hammer: 'caulking hammer' },
    families: ['sabre', 'dagger', 'axe', 'hammer', 'spear', 'falchion', 'rapier', 'crossbow'],
    lines: ['Off a wreck under the cliffs west of Verandah. The Black Gulls kept the best of what came ashore for themselves.', 'Salt has got into the grip, and nothing will get it out.'],
  },
  {
    id: 'barrow', name: 'Barrowborn', dungeon: 'gd-kingsbarrow', rarity: 'epic', value: 160, lean: 'leech', colours: { metal: '#8a9098', hilt: '#d8b050', grip: '#1a1a20', accent: '#9fe8ff' }, style: { guard: 'disc', pommel: 'wheel', blade: 'fuller', axe: 'bearded', mace: 'flanged', hammer: 'maul', staff: 'orb', spear: 'leaf' },
    nouns: { longsword: 'guard\'s sword', staff: 'barrow-staff' },
    families: ['longsword', 'greatsword', 'axe', 'mace', 'staff', 'spear', 'dagger'],
    lines: ['From the king\'s guard under Kingsbarrow, laid down with them three hundred years ago and not meant to be picked up.', 'Old-kingdom steel, grey and fine. A sliver of the black is set in the grip, and it sits heavy in the hand.'],
  },
  {
    id: 'winding', name: 'Linkforged', dungeon: 'gd-winding', rarity: 'epic', value: 140, lean: 'damage', colours: { metal: '#6a6a72', hilt: '#2a3a5a', grip: '#2a2420', accent: '#9fe8ff' }, style: { guard: 'bar', pommel: 'wheel', blade: 'fuller', axe: 'bearded', mace: 'flanged', hammer: 'maul', staff: 'orb', spear: 'leaf' },
    nouns: { hammer: 'link hammer', staff: 'winder\'s rod' },
    families: ['hammer', 'sword', 'axe', 'mace', 'staff', 'spear', 'dagger', 'flail', 'halberd'],
    lines: ['Forged in the Winding House under Liftwick, from iron that held the skyfarm slabs down.', 'Black-iron work with a link of the chain worked into the grip. It sits in the hand like an anchor.'],
  },
  {
    id: 'underhill', name: 'Hillfire', dungeon: 'gd-underhill', rarity: 'legendary', value: 260, lean: 'damage', colours: { metal: '#3a343c', hilt: '#7a2a14', grip: '#1a1618', accent: '#ff8a3a', glow: '#ff8a3a' }, style: { guard: 'crescent', pommel: 'wheel', blade: 'fuller', axe: 'bearded', mace: 'flanged', hammer: 'maul', staff: 'orb', spear: 'winged' },
    nouns: { hammer: 'maul', staff: 'staff', dagger: 'tooth', spear: 'pike' },
    families: ['greatsword', 'hammer', 'spear', 'staff', 'dagger', 'sword', 'bow', 'greataxe', 'mace', 'sabre', 'rapier'],
    lines: ['The edge is a sliver of the Old Mother’s scale, set in black iron. It has never needed sharpening, and it has never quite gone cold.', 'Forged on Cellar Row over a crack in the floor, because no fire in the city was hot enough and that one was.'],
  },
  {
    id: 'abbey', name: 'Bellmetal', dungeon: 'gd-abbey', rarity: 'epic', value: 190, lean: 'leech', colours: { metal: '#a8843c', hilt: '#4fae8c', grip: '#3a4a4a', accent: '#e8e4d4' }, style: { guard: 'bar', pommel: 'ring', blade: 'fuller', axe: 'bearded', mace: 'knob', hammer: 'maul', staff: 'crook', spear: 'harpoon' },
    nouns: { mace: 'handbell', hammer: 'clapper', staff: 'abbot’s crook', dagger: 'candle-knife', spear: 'eel-spear' },
    families: ['hammer', 'mace', 'staff', 'spear', 'dagger', 'longsword', 'axe', 'sword', 'flail'],
    lines: ['Brought up from the Drowned Abbey under the Lazaret, and dried, and dried again.', 'Bell bronze takes a poor edge and never loses it. It rings when it lands, very faintly, for longer than it should.'],
  },
  {
    id: 'landing', name: 'Tarred', dungeon: 'gd-pitch', rarity: 'epic', value: 190, lean: 'damage', colours: { metal: '#3a3432', hilt: '#c89a3a', grip: '#1a1614', accent: '#ffb45a', glow: '#ffa040' }, style: { guard: 'disc', pommel: 'cap', blade: 'tapered', axe: 'hatchet', mace: 'studded', hammer: 'lucerne', staff: 'forked', spear: 'gig' },
    nouns: { hammer: 'gavel', staff: 'lamplighter’s pole', spear: 'boat pole', cleaver: 'tallow knife', flail: 'mooring chain' },
    families: ['hammer', 'axe', 'cleaver', 'staff', 'spear', 'greatsword', 'crossbow', 'flail', 'dagger'],
    lines: ['Ninety years at the bottom of the Pitch, and there isn’t a spot of rust on it.', 'It’s black all the way through now. It sticks to whatever it hits for a moment longer than it needs to.'],
  },
  {
    id: 'gallery', name: 'Dragonbone', dungeon: 'gd-bones', rarity: 'epic', value: 190, lean: 'crit', colours: { metal: '#e8e0cc', hilt: '#3a302e', grip: '#6a3a2a', accent: '#ff9a50' }, style: { guard: 'crescent', pommel: 'fishtail', blade: 'wavy', axe: 'crescent', mace: 'star', hammer: 'pick', staff: 'ringed', spear: 'glaive' },
    nouns: { dagger: 'tooth', sabre: 'claw', greataxe: 'jawbone', staff: 'wing-bone', bow: 'rib bow' },
    families: ['dagger', 'sabre', 'greataxe', 'bow', 'staff', 'spear', 'rapier', 'scythe', 'sword'],
    lines: ['Cut from the first dragon in Serra, along the grain, by somebody who’s sorry now.', 'Bone this old won’t take an edge. You have to find the one it already has.'],
  },
  {
    id: 'wide', name: 'Rootbound', dungeon: 'gd-root', rarity: 'epic', value: 190, lean: 'reach', colours: { metal: '#c8d8d0', hilt: '#6a7a4a', grip: '#5a4a30', accent: '#d8a83a' }, style: { guard: 'swept', pommel: 'gem', blade: 'leaf', axe: 'broad', mace: 'knob', hammer: 'maul', staff: 'gnarled', spear: 'leaf' },
    nouns: { mace: 'belaying pin', staff: 'root staff', halberd: 'boarding pike', hammer: 'capstan bar' },
    families: ['halberd', 'staff', 'sword', 'greatsword', 'mace', 'hammer', 'bow', 'spear', 'sabre'],
    lines: ['Hull-shell for the blade, and willow root grown round the grip. Nobody put it there.', 'It came out of the Wide Water. Hold it near a willow and it leans.'],
  },
  {
    id: 'corvo', name: 'Corvo', dungeon: 'gd-corvo', rarity: 'epic', value: 190, lean: 'damage', colours: { metal: '#b8bcc4', hilt: '#d8b050', grip: '#1a1a20', accent: '#d8b050' }, style: { guard: 'crescent', pommel: 'wheel', blade: 'fuller', axe: 'bearded', mace: 'flanged', hammer: 'maul', staff: 'orb', spear: 'winged' },
    nouns: { hammer: 'vault hammer', dagger: 'clerk’s knife', staff: 'tally-rod', sabre: 'guard’s sabre' },
    families: ['hammer', 'sabre', 'mace', 'dagger', 'staff', 'spear', 'longsword', 'rapier', 'crossbow'],
    lines: ['From the Corvo counting house under Piazza Nova, where the night guard keep the city’s money.', 'Bank steel, polished every morning by a boy paid to do nothing else. A brass crow is set in the pommel.'],
  },
  {
    id: 'escapement', name: 'Kilnwright', dungeon: 'gd-escapement', rarity: 'epic', value: 120, lean: 'speed', colours: { metal: '#d8b050', hilt: '#3e8a74', grip: '#3a2a1e', accent: '#3e8a74' }, style: { guard: 'bar', pommel: 'cube', blade: 'fuller', axe: 'crescent', mace: 'star', hammer: 'maul', staff: 'orb', spear: 'glaive' },
    nouns: { hammer: 'fitter\'s maul', staff: 'gauge-staff' },
    families: ['hammer', 'mace', 'greataxe', 'staff', 'spear', 'longsword', 'dagger', 'crossbow'],
    lines: ['Brass from the Escapement under the Kiln, made by the Kilnfolk for the Works and not, at first, for this.', 'Kilnfolk work: every rivet set flush, the maker\'s mark a small cog stamped by the grip.'],
  },
  {
    id: 'kettle', name: 'Kettle', dungeon: 'gd-kettle', rarity: 'epic', value: 95, lean: 'crit', colours: { metal: '#c8f4ff', hilt: '#d8d0c0', grip: '#4a3a2a', glow: '#c8f4ff' }, style: { guard: 'crescent', pommel: 'gem', blade: 'leaf', axe: 'crescent', mace: 'star', staff: 'orb', spear: 'glaive' },
    nouns: { staff: 'shepherd\'s light' },
    families: ['spear', 'sword', 'greataxe', 'staff', 'dagger', 'longsword', 'mace', 'scythe'],
    lines: ['Crystal from under the Kettle, where the Glim grew. It gives a little light of its own.', 'Kelderby shepherds\' work, made from what came out of the crack in the Kettle\'s wall.'],
  },
  {
    id: 'bronze', name: 'Bronze', smith: { bar: 'bronze_bar', level: 4 }, rarity: 'uncommon', value: 30, colours: { metal: '#d6a052', hilt: '#8a5a2a', grip: '#5a3a24' }, style: { guard: 'none', pommel: 'cap', blade: 'leaf', axe: 'crescent', mace: 'knob', hammer: 'maul', spear: 'leaf' },
    families: ['dagger', 'axe', 'mace', 'spear', 'sabre', 'falchion', 'hammer', 'flail'],
    lines: ['Bronze, from your own anvil. Heavier than iron and it holds an edge if you look after it.', 'Cast and hammered bronze. Every smith in the counties starts with one.'],
  },
  {
    id: 'iron', name: 'Iron', smith: { bar: 'iron_bar', level: 17 }, rarity: 'rare', value: 60, colours: { metal: '#c8d0da', hilt: '#3a3d42', grip: '#3a2414' }, style: { guard: 'bar', pommel: 'wheel', blade: 'fuller', axe: 'bearded', mace: 'flanged', hammer: 'pick', spear: 'winged' },
    families: ['sabre', 'axe', 'hammer', 'greatsword', 'spear', 'dagger', 'mace', 'greataxe', 'falchion', 'cleaver', 'halberd', 'crossbow'],
    lines: ['Iron from your own anvil: harder than bronze, and less forgiving of a bad quench.', 'Forged iron, balanced near the guard. You\'ll know if you got it wrong.'],
  },
  // Past iron (data/woodsAndOres.ts): a metal every fifteen levels or so, each leaning its own way
  {
    id: 'steel', name: 'Steel', smith: { bar: 'steel_bar', level: 29 }, rarity: 'rare', value: 100, lean: 'crit', colours: { metal: '#dce4ec', hilt: '#4a4e58', grip: '#5a3a24' }, style: { guard: 'bar', pommel: 'fishtail', blade: 'tapered', axe: 'bearded', mace: 'flanged', hammer: 'pick', spear: 'leaf' },
    families: ['longsword', 'rapier', 'sabre', 'axe', 'greatsword', 'halberd', 'dagger', 'mace', 'crossbow'],
    lines: ['Steel. It bends, and then it un-bends, which iron never learned.', 'You folded it yourself, eleven times, and lost count twice.'],
  },
  {
    id: 'cobalt', name: 'Cobalt', smith: { bar: 'cobalt_bar', level: 42 }, rarity: 'rare', value: 140, lean: 'speed', colours: { metal: '#5a86e8', hilt: '#c8ccd4', grip: '#2a2a34', accent: '#a8c8ff' }, style: { guard: 'swept', pommel: 'wheel', blade: 'fuller', axe: 'crescent', mace: 'studded', hammer: 'lucerne', spear: 'winged' },
    families: ['sabre', 'longsword', 'falchion', 'axe', 'spear', 'dagger', 'hammer', 'flail', 'greatsword'],
    lines: ['Blue from edge to edge, and it never needs oiling. On Kell they say that’s the ore being sorry.', 'It’s lighter than it ought to be. You’ve swung it before you’ve decided to.'],
  },
  {
    id: 'wolfram', name: 'Wolfram', smith: { bar: 'wolfram_bar', level: 57 }, rarity: 'epic', value: 185, lean: 'damage', colours: { metal: '#5a565c', hilt: '#a87a4a', grip: '#2a1e18', accent: '#c89a5a' }, style: { guard: 'bar', pommel: 'cube', blade: 'fuller', axe: 'broad', mace: 'knob', hammer: 'maul', spear: 'glaive' },
    families: ['hammer', 'mace', 'greataxe', 'cleaver', 'greatsword', 'axe', 'flail', 'scythe', 'crossbow'],
    lines: ['It’s very heavy. That’s the whole idea.', 'Black, dull, and in no hurry. Things it touches tend to stop.'],
  },
  {
    id: 'skyiron', name: 'Sky-iron', smith: { bar: 'sky_bar', level: 72 }, rarity: 'epic', value: 240, lean: 'reach', colours: { metal: '#ece4d4', hilt: '#6a5a4a', grip: '#4a3426', accent: '#fff4d8' }, style: { guard: 'crescent', pommel: 'gem', blade: 'leaf', axe: 'crescent', mace: 'star', hammer: 'pick', spear: 'winged' },
    families: ['longsword', 'spear', 'halberd', 'greatsword', 'rapier', 'mace', 'greataxe', 'dagger', 'scythe'],
    lines: ['There are crossed lines all down the blade, like frost. No smith put them there.', 'It was a long way up, once. You can feel it wanting to come down.'],
  },
  {
    id: 'blueiron', name: 'Blue-iron', smith: { bar: 'blue_iron_bar', level: 88 }, rarity: 'epic', value: 310, lean: 'leech', colours: { metal: '#4a72c0', hilt: '#d8b050', grip: '#2a1a2a', accent: '#9a7ae8', glow: '#6a8aff' }, style: { guard: 'crescent', pommel: 'gem', blade: 'wavy', axe: 'broad', mace: 'flanged', hammer: 'lucerne', spear: 'glaive' },
    families: ['greatsword', 'longsword', 'sabre', 'greataxe', 'halberd', 'spear', 'hammer', 'dagger', 'crossbow'],
    lines: ['The ore came out half smelted, by somebody with a much bigger furnace than yours.', 'Warm in the hand. In the dark there’s a line of violet along the edge, as thin as a hair.'],
  },
  // The bowyer's: one maker to each of the far countries' woods, cut at a joiner's bench
  ...([
    ['ash', 'Ash', 28, 'uncommon', 90, 'speed', '#e0d2ac', '#8a8574', 'none', ['Tolmen ash, with the bark left on at the grip.', 'Ash gives, and then it gives it back.']],
    ['cypress', 'Cypress', 41, 'rare', 125, 'reach', '#d0a070', '#7a5a44', 'none', ['It’s stood in water for ninety years. A bit of rain won’t hurt it.', 'Red as a fox when it’s oiled, and it smells of the Glades.']],
    ['maple', 'Maple', 53, 'rare', 165, 'crit', '#e8c08a', '#6e6258', 'none', ['The ripple runs the whole length of it. You keep turning it to watch.', 'Amberwold maple. A fiddle maker cried when he saw what you’d done with it.']],
    ['larch', 'Larch', 63, 'rare', 200, 'damage', '#d89a5a', '#6a4636', 'none', ['Heavy, and still a bit sticky in warm weather.', 'It creaks when you lean on it, and then it doesn’t let you down.']],
    ['yew', 'Yew', 76, 'epic', 250, 'crit', '#e08a4a', '#7a3e2e', 'none', ['Heartwood in front, sapwood behind. One pushes and one pulls, and they’ve been practising for four hundred years.', 'Don’t chew it.']],
    ['sallow', 'Great-sallow', 89, 'epic', 300, 'leech', '#d8d0a8', '#6e7660', 'none', ['There’s a bud on it. You’ve cut it off twice.', 'Stand it in a corner overnight and in the morning it’s nearer the window.']],
  ] as const).map(([id, name, level, rarity, value, lean, metal, hilt, guard, lines]): Source => ({
    id: `${id}wood`, name, smith: { bar: `${id}_logs`, level, wood: true, with: { spider_silk: 2 } }, rarity, value, lean, colours: { metal, hilt, grip: '#3a2a1e', accent: metal }, style: { guard, pommel: 'cap', blade: 'leaf', staff: level < 50 ? 'crook' : level < 70 ? 'gnarled' : 'forked', spear: 'leaf' },
    families: ['bow', 'staff', 'spear', 'crossbow'], lines: [...lines],
  })),
  // What creatures leave behind (data/hides.ts): a rustback's shell makes a shield, and a ray's barbs a nasty sort of point
  {
    id: 'shellback', name: 'Shellback', smith: { bar: 'rustback_shell', level: 11 }, rarity: 'uncommon', value: 34, colours: { metal: '#c8743a', hilt: '#5a3420', grip: '#3a2418' }, style: { guard: 'none', pommel: 'cap', blade: 'leaf' },
    families: [], lines: ['The rustback never got through a door in it either.', 'Rain drums on it. You’ll know when it’s stopped.'],
  },
  {
    id: 'rayspine', name: 'Rayspine', smith: { bar: 'ray_barb', level: 25, with: { conger_skin: 1 } }, rarity: 'rare', value: 85, lean: 'leech', colours: { metal: '#efe6cc', hilt: '#4a4a3c', grip: '#2a2a24', accent: '#8aa8a0' }, style: { guard: 'none', pommel: 'cap', blade: 'leaf', spear: 'winged' },
    families: ['spear', 'dagger', 'rapier'], lines: ['The barbs all point backwards. It goes in easily enough.', 'Bound in conger skin, so at least one end of it’s safe to hold.'],
  },
  // The burr: a find, not a tree, so there's never much of it
  {
    id: 'burr', name: 'Burr', smith: { bar: 'burr_wood', level: 45, wood: true, with: { spider_silk: 3, tree_amber: 1 } }, rarity: 'epic', value: 260, lean: 'leech', colours: { metal: '#d8a868', hilt: '#5a3c26', grip: '#2a1a10', accent: '#ffb84a', glow: '#ffb84a' }, style: { guard: 'none', pommel: 'gem', blade: 'leaf', staff: 'orb' },
    families: ['staff', 'bow'], lines: ['Every ring in it goes round something that once hurt. There’s amber at the top, and it glows when you’re cross.', 'You’ll never find two alike. You were lucky to find one.'],
  },
];

/** A family's spend, leaned a point toward where it was made, kept inside what the family can bear. */
function spend(f: WeaponFamily, lean?: Trait): Record<Trait, number> {
  const p: Record<Trait, number> = { damage: 0, speed: 0, reach: 0, crit: 0, leech: 0, ...FAMILIES[f].pts };
  if (!lean) return p;
  if (lean === 'damage') { if (p.speed > -4) { p.speed -= 1; p.damage += 1; } else if (p.crit > 0) { p.crit -= 1; p.damage += 1; } }
  else if (p.damage >= 3) { p.damage -= 1; p[lean] += 1; }
  return p;
}

const r2 = (v: number) => Math.round(v * 100) / 100;
/** Which of a maker's heads a family takes. */
function headOf(f: WeaponFamily, st: Source['style']): WeaponHead | undefined {
  switch (f) {
    case 'axe': case 'greataxe': return st.axe;
    case 'mace': return st.mace;
    case 'hammer': return st.hammer;
    case 'staff': return st.staff;
    case 'spear': return st.spear;
    case 'sabre': case 'falchion': case 'cleaver': return undefined;
    default: return st.blade;
  }
}
function describe(w: NonNullable<ItemDef['weapon']>): string {
  const parts = [`Damage +${w.damage}`];
  if (Math.abs(w.speed - 1) > 0.001) parts.push(`attacks ${Math.round(Math.abs(w.speed - 1) * 100)}% ${w.speed > 1 ? 'faster' : 'slower'}`);
  if (w.reach) parts.push(`reach +${w.reach}`);
  if (w.crit) parts.push(`critical hits +${Math.round(w.crit * 100)}%`);
  if (w.leech) parts.push(`heals ${Math.round(w.leech * 100)}% of damage dealt`);
  const lead = w.speed >= 1.15 ? 'Quick' : w.speed <= 0.85 ? 'Heavy' : (w.reach ?? 0) >= 0.75 ? 'Long' : (w.crit ?? 0) >= 0.09 ? 'Keen' : (w.leech ?? 0) >= 0.04 ? 'Draws strength' : 'Balanced';
  return `${lead}. ${parts.join(', ')}.`;
}

export const WEAPON_ITEMS: ItemDef[] = [];
/** Which weapons a region's creatures drop, a dungeon's bosses drop, and the anvil makes. */
export const REGION_WEAPONS: Partial<Record<RegionId, string[]>> = {};
export const DUNGEON_WEAPONS: Record<string, string[]> = {};
export const WEAPON_SMITHING: { id: string; bar: string; bars: number; level: number; wood?: boolean; with?: Record<string, number> }[] = [];

SOURCES.forEach((s) => s.families.forEach((f, k) => {
  const F = FAMILIES[f], p = spend(f, s.lean);
  const weapon: NonNullable<ItemDef['weapon']> = { damage: p.damage, speed: r2(1 + p.speed * PER.speed), held: F.held, model: { family: f, ...s.colours, guard: s.style.guard, pommel: s.style.pommel, head: headOf(f, s.style) } };
  if (p.reach) weapon.reach = r2(p.reach * PER.reach);
  if (p.crit) weapon.crit = r2(p.crit * PER.crit);
  if (p.leech) weapon.leech = r2(p.leech * PER.leech);
  const noun = s.nouns?.[f] ?? F.noun;
  const id = `w_${s.id}_${f}`;
  WEAPON_ITEMS.push({
    id, name: `${s.name} ${noun}`, kind: 'weapon', rarity: s.rarity, stack: false, value: Math.round(s.value * (f === 'greatsword' || f === 'greataxe' || f === 'hammer' || f === 'halberd' || f === 'scythe' || f === 'crossbow' ? 1.3 : f === 'dagger' ? 0.7 : 1)),
    icon: { shape: f === 'bow' || f === 'crossbow' ? 'bow' : 'sword', a: f === 'bow' || f === 'crossbow' ? s.colours.grip : s.colours.metal, b: s.colours.hilt }, desc: `${F.lines[k % F.lines.length]} ${s.lines[k % s.lines.length]}`,
    weapon, stats: describe(weapon),
  });
  if (s.region) (REGION_WEAPONS[s.region] ??= []).push(id);
  if (s.dungeon) (DUNGEON_WEAPONS[s.dungeon] ??= []).push(id);
  if (s.smith) WEAPON_SMITHING.push({ id, bar: s.smith.bar, bars: f === 'dagger' ? 1 : f === 'greatsword' || f === 'greataxe' || f === 'hammer' || f === 'halberd' || f === 'scythe' || f === 'crossbow' ? 4 : 2, wood: s.smith.wood, with: s.smith.with, level: s.smith.level + (k % 4) });
}));

/** Models for the weapons the game had before these (so they show as what they are). */
export const OLD_WEAPON_MODELS: Record<string, WeaponModel> = {
  worn_sword: { family: 'sword', metal: '#b4bcc6', hilt: '#3a3d42', grip: '#4a2e1c' },
  bronze_sword: { family: 'sword', metal: '#d6a052', hilt: '#8a5a2a', grip: '#5a3a24' },
  iron_sword: { family: 'longsword', metal: '#c8d0da', hilt: '#3a3d42', grip: '#3a2414' },
  toll_sabre: { family: 'sabre', metal: '#d8dce2', hilt: '#2a4a86', grip: '#3a2a1a' },
  thorn_blade: { family: 'falchion', metal: '#9ab07a', hilt: '#24301a', grip: '#3a2a1a' },
  brine_cutlass: { family: 'sabre', metal: '#9ad0e0', hilt: '#c8a050', grip: '#5a3a24' },
  harrow_cleaver: { family: 'cleaver', metal: '#a86a4a', hilt: '#3a1410', grip: '#2a1a12' },
  starglass_edge: { family: 'sword', metal: '#a8f0ff', hilt: '#2a8ab0', grip: '#2a3a42', glow: '#9fe8ff' },
  ennor_cutlass: { family: 'sabre', metal: '#c8c8d0', hilt: '#1e1e24', grip: '#2a2e36' },
  bray_hanger: { family: 'sabre', metal: '#b8bcc0', hilt: '#c8a050', grip: '#5a3a2a' },
  fell_knife: { family: 'dagger', metal: '#dfe4ea', hilt: '#4a3a2a', grip: '#d8c8a8' },
  u_dancey_billhook: { family: 'falchion', metal: '#a8b0a0', hilt: '#4a3a24', grip: '#5a4a2a' },
  u_clinker_tusk: { family: 'cleaver', metal: '#e8dcc0', hilt: '#3a2414', grip: '#2a1a12', accent: '#c86a2a' },
  u_rime_knife: { family: 'dagger', metal: '#cfefff', hilt: '#5a6a7a', grip: '#e8e0d0', glow: '#cfefff' },
  u_tallow_knife: { family: 'dagger', metal: '#c8c0a8', hilt: '#6a3a1a', grip: '#3a2a1a' },
  u_marys_tooth: { family: 'sword', metal: '#f0ece0', hilt: '#2e3640', grip: '#2e3640' },
  u_climmer_crook: { family: 'staff', metal: '#b8a07a', hilt: '#4a3a2a', grip: '#6a5a3a' },
  u_houndcatcher_hanger: { family: 'sabre', metal: '#c0c4c8', hilt: '#3a3a3a', grip: '#4a3a2a' },
  // Dave Kitto's gaff, and the Reckoner's boathook (game/Reckoning.ts): carried, never sold
  kitto_gaff: { family: 'spear', metal: '#8a8c8e', hilt: '#5a4030', grip: '#7a5a3a' },
  reckoner_hook: { family: 'spear', metal: '#2a2e34', hilt: '#16181c', grip: '#1e2024', glow: '#9fe8ff' },
  u_kettle_light: { family: 'sword', metal: '#c8f4ff', hilt: '#6a5a40', grip: '#4a3a2a', glow: '#c8f4ff' },
  // The bandit chiefs' own (data/gear.ts)
  u_rudd_halberd: { family: 'halberd', metal: '#c8ccd4', hilt: '#2a4a8a', grip: '#5a3a24', accent: '#e0bd64' },
  u_garside_flail: { family: 'flail', metal: '#5a5a54', hilt: '#2e3a1e', grip: '#6e4a2c', accent: '#7a6a3a' },
  u_crane_rapier: { family: 'rapier', metal: '#d8dce2', hilt: '#c8a050', grip: '#1e2a3a', accent: '#c8a050', pommel: 'gem' },
  u_mardle_scythe: { family: 'scythe', metal: '#9a9a88', hilt: '#3a4a2a', grip: '#5a4a2a', accent: '#9a8a4a' },
  u_pascoe_crossbow: { family: 'crossbow', metal: '#8a8c8e', hilt: '#c86a2a', grip: '#3a2a1e', accent: '#c8a050' },
};
