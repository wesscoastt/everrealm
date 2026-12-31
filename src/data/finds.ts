import type { ItemDef } from './items';
import type { MadeRecipe } from './woodsAndOres';
import type { JewelStats } from './jewellery';
import { hash2 } from '../world/noise';

// What turns up while you work (owner 2026-12-31). One swing in twenty that brings something away brings something else
// with it: a stone in the seam, amber in the bark, a magpie's nest coming down with the tree. The deeper the rock and the
// older the wood, the better the stone; and each stone makes a ring and something else at the anvil that can't be had any
// other way. Then there are the rich ones. One seam and one tree in sixteen is rich on any day, the same ones for everybody,
// with a glint on it you can see from the road; it gives three where the rest give one, and turns something up far oftener.

const DAY = 86_400_000;
/** Whether the node standing at (x, z) is rich today (now: the realm's clock, so everyone's day is the same day). */
export const isRich = (x: number, z: number, now: number): boolean => hash2(x * 7 + (Math.floor(now / DAY) % 997), z * 3 + 11, 9301) < 1 / 16;
export const RICH_EXTRA = 2;

export interface Find { item: string; n: number; say: string; banner: string; rare: boolean }
interface Row { item: string; from: number; to: number; w: number; n?: number; banner: string; say: string; rare?: boolean }

/** In the rock, by the level of the seam it's in. */
const IN_ROCK: Row[] = [
  { item: 'gem_garnet', from: 1, to: 29, w: 5, banner: 'A garnet', say: 'Something red rolls out with the ore. It’s a garnet, as big as a pea.', rare: true },
  { item: 'gem_cairngorm', from: 15, to: 54, w: 4, banner: 'A cairngorm', say: 'There’s a hollow behind the ore, lined with smoky glass. One piece comes away whole.', rare: true },
  { item: 'gem_beryl', from: 30, to: 69, w: 4, banner: 'A sea beryl', say: 'A six-sided stone drops at your feet, the green of deep water.', rare: true },
  { item: 'gem_opal', from: 54, to: 88, w: 4, banner: 'A fire opal', say: 'The rock splits, and there’s a fire going in it. No: it’s an opal.', rare: true },
  { item: 'gem_sapphire', from: 69, to: 100, w: 4, banner: 'A star sapphire', say: 'You turn it to the light. A star slides across it and stops where you stop.', rare: true },
  { item: 'gem_wyrmsglass', from: 85, to: 100, w: 3, banner: 'Wyrm’s glass', say: 'It’s warm, and red all the way down. Something very big breathed on this once.', rare: true },
  { item: 'tr_buckle', from: 1, to: 100, w: 2, banner: '', say: 'There’s a brass buckle in the spoil. Somebody was here before you.' },
  { item: 'tr_penny', from: 1, to: 100, w: 2, banner: '', say: 'An old penny, squashed flat. A miner’s joke, or a miner’s luck.' },
];
/** In the tree. */
const IN_WOOD: Row[] = [
  { item: 'burr_wood', from: 1, to: 100, w: 5, banner: 'A burr', say: 'There’s a burr on it the size of your head. Cut across, the grain goes round and round like a storm.', rare: true },
  { item: 'tree_amber', from: 7, to: 100, w: 4, banner: 'Amber', say: 'A lump of amber, down in a fork. There’s a gnat in it, looking surprised.', rare: true },
  { item: 'wild_honeycomb', from: 1, to: 100, w: 4, banner: '', say: 'The trunk’s hollow, and somebody’s been keeping honey in it. They’re out.' },
  { item: 'tr_thimble', from: 1, to: 100, w: 1.5, banner: '', say: 'A magpie’s nest comes down with the branch. There’s a silver thimble in it.' },
  { item: 'tr_beads', from: 10, to: 100, w: 1.5, banner: '', say: 'A magpie’s nest comes down with the branch. She’d been saving up beads.' },
  { item: 'tr_bangle', from: 52, to: 100, w: 1, banner: '', say: 'A magpie’s nest comes down with the branch. She had expensive taste.', rare: true },
];
/** How often anything turns up at all: a plain node, a rich one. */
const CHANCE = { plain: 0.05, rich: 0.3 };
/** What this swing turned up besides, if anything: at: the node's own level. */
export function rollFind(kind: 'mine' | 'chop', at: number, rich: boolean, luck = 0, rnd: () => number = Math.random): Find | null {
  if (rnd() >= (rich ? CHANCE.rich : CHANCE.plain) * (1 + luck)) return null;
  const rows = (kind === 'mine' ? IN_ROCK : IN_WOOD).filter((r) => at >= r.from && at <= r.to);
  let t = rnd() * rows.reduce((s, r) => s + r.w, 0);
  for (const r of rows) if ((t -= r.w) <= 0) return { item: r.item, n: r.n ?? 1, say: r.say, banner: r.banner, rare: !!r.rare };
  return null;
}

const gem = (id: string, name: string, value: number, rarity: ItemDef['rarity'], a: string, b: string, desc: string): ItemDef => ({ id, name, kind: 'material', rarity, stack: true, value, icon: { shape: 'gem', a, b }, desc });
export const GEMS = ['gem_garnet', 'gem_cairngorm', 'gem_beryl', 'gem_opal', 'gem_sapphire', 'gem_wyrmsglass'];

const pct = (v: number) => Math.round(v * 1000) / 10;
const J = (id: string, name: string, value: number, rarity: ItemDef['rarity'], icon: ItemDef['icon'], jewel: JewelStats, desc: string): ItemDef => ({
  id, name, kind: 'armor', rarity, stack: false, value, icon, jewel, desc,
  stats: `${{ ring: 'Ring', neck: 'Worn at the neck', ear: 'Earring' }[jewel.slot]}. ${[jewel.vigor ? `+${jewel.vigor} health` : '', jewel.crit ? `+${pct(jewel.crit)}% critical chance` : '', jewel.wind ? `+${pct(jewel.wind)}% energy back` : '', jewel.haste ? `${pct(jewel.haste)}% quicker skills` : ''].filter(Boolean).join(', ')}.`,
});

export const FIND_ITEMS: ItemDef[] = [
  gem('gem_garnet', 'Garnet', 28, 'uncommon', '#a02a34', '#e06a70', 'Red as jam. Hollindale girls get one at sixteen, and lose it by seventeen.'),
  gem('gem_cairngorm', 'Cairngorm', 55, 'uncommon', '#8a5a2a', '#e0b070', 'Brown glass that grew in the rock by itself. Hold it up and the whole moor goes to autumn.'),
  gem('gem_beryl', 'Sea beryl', 90, 'rare', '#2a8a7a', '#9ae8d0', 'Fishermen’s wives in the Keys put one on the windowsill, so the boat can see its way home.'),
  gem('gem_opal', 'Fire opal', 140, 'rare', '#e0602a', '#ffd080', 'There’s something moving in it. It’s only the light. It’s nearly always only the light.'),
  gem('gem_sapphire', 'Star sapphire', 200, 'epic', '#2a4ab0', '#c0d4ff', 'The star’s always on the side facing you. Two people can look at it and never see the same one.'),
  gem('gem_wyrmsglass', 'Wyrm’s glass', 300, 'epic', '#b01a1a', '#ffb060', 'Rock that melted under a dragon, and set clear. It never gets quite cold. Neither did she.'),
  gem('tree_amber', 'Amber', 60, 'uncommon', '#e09a2a', '#ffe0a0', 'Sap that’s had a very long think. It’s light, it’s warm, and it’ll pick up a hair if you rub it.'),
  { id: 'burr_wood', name: 'Burr', kind: 'material', rarity: 'rare', stack: true, value: 45, icon: { shape: 'log', a: '#5a3c26', b: '#d8a868' }, desc: 'The knot a tree grows when it’s been hurt and got over it. There’s nothing prettier to turn.' },
  { id: 'wild_honeycomb', name: 'Wild honeycomb', kind: 'food', rarity: 'common', stack: true, value: 9, icon: { shape: 'bread', a: '#e8a830', b: '#fff0b0' }, desc: 'Eat it wax and all. Wash your hands after, or everything you own will be sticky.', heal: 60, stats: 'Restores 60 health.' },
  // What the stones make. Nobody drops these, and nobody sells them.
  J('jg_garnet_ring', 'Garnet ring', 90, 'uncommon', { shape: 'ring', a: '#c08a42', b: '#c03a44' }, { slot: 'ring', level: 8, crit: 0.015, vigor: 6 }, 'A garnet in bronze. It isn’t worth much, unless somebody gave it to you.'),
  J('jg_garnet_drops', 'Garnet drops', 96, 'uncommon', { shape: 'earring', a: '#dfe6ee', b: '#c03a44' }, { slot: 'ear', level: 10, vigor: 8, haste: 0.01 }, 'Two red beads on silver wire. They swing when you laugh.'),
  J('jg_cairngorm_brooch', 'Cairngorm pendant', 180, 'rare', { shape: 'pendant', a: '#dfe6ee', b: '#b07a3a' }, { slot: 'neck', level: 26, vigor: 24, wind: 0.02 }, 'The Fell folk wear theirs over the heart, to stop the cold getting in there.'),
  J('jg_cairngorm_ring', 'Cairngorm ring', 170, 'rare', { shape: 'ring', a: '#dfe6ee', b: '#b07a3a' }, { slot: 'ring', level: 28, crit: 0.02, vigor: 10 }, 'A square brown stone. It looks like nothing at all till the sun’s behind it.'),
  J('jg_amber_studs', 'Amber studs', 190, 'rare', { shape: 'studs', a: '#dfe6ee', b: '#e09a2a' }, { slot: 'ear', level: 34, haste: 0.025, vigor: 10 }, 'One’s got a gnat in it. The other one’s got the gnat’s leg.'),
  J('jg_beryl_pendant', 'Sea-beryl pendant', 280, 'rare', { shape: 'pendant', a: '#4a72d0', b: '#3aa890' }, { slot: 'neck', level: 44, vigor: 32, haste: 0.015 }, 'Set in cobalt, so it’s sea all the way round.'),
  J('jg_beryl_ring', 'Sea-beryl ring', 270, 'rare', { shape: 'ring', a: '#4a72d0', b: '#3aa890' }, { slot: 'ring', level: 46, wind: 0.05, vigor: 16 }, 'Keys captains swear it goes cloudy before a storm. It goes cloudy when it’s mucky.'),
  J('jg_opal_ring', 'Fire-opal ring', 400, 'epic', { shape: 'ring', a: '#8a8286', b: '#f07a3a' }, { slot: 'ring', level: 60, crit: 0.03, wind: 0.02 }, 'People will grab your hand to look at it. That’s the only thing wrong with it.'),
  J('jg_opal_drop', 'Fire-opal drop', 390, 'epic', { shape: 'earring', a: '#8a8286', b: '#f07a3a' }, { slot: 'ear', level: 62, haste: 0.035, vigor: 12 }, 'One spark, just under the ear. From across a dark room it looks like somebody lit you.'),
  J('jg_sapphire_pendant', 'Star-sapphire pendant', 560, 'epic', { shape: 'pendant', a: '#d8d0c0', b: '#4a6ad8' }, { slot: 'neck', level: 74, vigor: 45, crit: 0.02 }, 'A star that fell, holding a star that didn’t.'),
  J('jg_sapphire_ring', 'Star-sapphire ring', 540, 'epic', { shape: 'ring', a: '#d8d0c0', b: '#4a6ad8' }, { slot: 'ring', level: 76, haste: 0.03, crit: 0.015 }, 'It points at whoever’s looking. It’d be useless for hiding in.'),
  J('jg_wyrm_ring', 'Wyrm’s-glass ring', 820, 'epic', { shape: 'ring', a: '#3a5a98', b: '#d03a2a' }, { slot: 'ring', level: 90, crit: 0.035, vigor: 24 }, 'Your finger’s warm all winter. Your other nine complain.'),
  J('jg_wyrm_torc', 'Wyrm’s-glass torc', 860, 'epic', { shape: 'pendant', a: '#3a5a98', b: '#d03a2a' }, { slot: 'neck', level: 92, vigor: 55, wind: 0.05 }, 'Blue iron, with the red glass at both ends, like something with its mouth open.'),
];

const R = (id: string, level: number, xp: number, inputs: Record<string, number>, time = 4): MadeRecipe => ({ id, station: 'anvil', skill: 'smithing', level, xp, inputs, output: id, count: 1, time });
export const FIND_RECIPES: MadeRecipe[] = [
  R('jg_garnet_ring', 9, 90, { gem_garnet: 1, bronze_bar: 1 }, 3), R('jg_garnet_drops', 12, 110, { gem_garnet: 2, silver_bar: 1 }, 3.4),
  R('jg_cairngorm_brooch', 28, 230, { gem_cairngorm: 2, silver_bar: 1 }), R('jg_cairngorm_ring', 30, 240, { gem_cairngorm: 1, silver_bar: 1 }), R('jg_amber_studs', 35, 260, { tree_amber: 2, silver_bar: 1 }),
  R('jg_beryl_pendant', 45, 380, { gem_beryl: 2, cobalt_bar: 1 }), R('jg_beryl_ring', 47, 390, { gem_beryl: 1, cobalt_bar: 1 }),
  R('jg_opal_ring', 60, 540, { gem_opal: 1, wolfram_bar: 1 }, 4.4), R('jg_opal_drop', 62, 550, { gem_opal: 1, wolfram_bar: 1 }, 4.4),
  R('jg_sapphire_pendant', 75, 730, { gem_sapphire: 2, sky_bar: 1 }, 4.8), R('jg_sapphire_ring', 77, 740, { gem_sapphire: 1, sky_bar: 1 }, 4.8),
  R('jg_wyrm_ring', 91, 980, { gem_wyrmsglass: 1, blue_iron_bar: 1 }, 5), R('jg_wyrm_torc', 93, 1050, { gem_wyrmsglass: 2, blue_iron_bar: 2 }, 5),
];
