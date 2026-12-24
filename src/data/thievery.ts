import type { LandId } from '../world/land';
import type { ItemDef } from './items';

// Looting and stealing, the Elder Scrolls way (owner 2026-11-17: "add looting and stealing like elder scrolls/elder
// scrolls online"). Out in the country, a barrel, a crate or a chest at a camp or a ruin is anyone's: search it. Inside
// a town's bounds (data/justice.ts), everything belongs to somebody: taking it is theft, and if anyone sees you, the
// town puts the goods' worth on your head. Sneak (Left Ctrl) to be seen less; come up behind a townsperson sneaking and
// you can pick their pocket. What you steal is marked stolen: only a fence will buy it (the Ropewalk Cellar in
// Gullmouth, the Brethren in Saltpenny), and the watch takes it off you when they take you in. Containers fill again
// after a day. The working is game/Thievery.ts.

/** The props that hold something, and what they're called. */
export const CONTAINERS: Record<string, { name: string; tier: 0 | 1 | 2 }> = {
  barrel: { name: 'barrel', tier: 0 }, crate: { name: 'crate', tier: 0 }, crocks: { name: 'crocks', tier: 0 }, sack: { name: 'sacks', tier: 0 },
  chest: { name: 'chest', tier: 2 }, dresser: { name: 'dresser', tier: 1 }, desk: { name: 'desk', tier: 1 }, shelves: { name: 'shelves', tier: 1 }, strongbox: { name: 'strongbox', tier: 2 },
};

/** Stolen goods: town things with an owner, worth more to a fence than to anyone honest. */
const S = (id: string, name: string, value: number, a: string, desc: string, shape: ItemDef['icon']['shape'] = 'coin'): ItemDef =>
  ({ id, name, kind: 'material', rarity: value >= 60 ? 'rare' : value >= 25 ? 'uncommon' : 'common', stack: true, value, icon: { shape, a }, desc, stats: 'Stolen. Only a fence will buy it: Abe Rowse at the Ropewalk Cellar in Gullmouth, or Gil Fenner at Low Tide in Saltpenny. The watch takes it off you if they take you in.', stolen: true });
export const STOLEN_GOODS: ItemDef[] = [
  S('st_spoons', 'Silver teaspoons', 18, '#d8dce4', 'Six, in a twist of baize, a crest worn off the handles by polishing.'),
  S('st_tankard', 'Pewter tankard', 10, '#9a9aa0', 'Dented where somebody drank from it angrily.', 'gel'),
  S('st_candlestick', 'Brass candlestick', 14, '#c8a050', 'A pair once. Just the one now.', 'torch'),
  S('st_lace', 'Lace collar', 22, '#f0ece0', 'Pillow lace from the Wend, folded in paper with lavender.', 'bag'),
  S('st_purse', 'A stranger\'s purse', 0, '#6a4424', 'A small leather purse. Emptied straight into yours.', 'bag'),
  S('st_watch', 'Pocket watch', 65, '#d8b048', 'Gold-cased and still going. The inside of the lid says "To R., for thirty years".'),
  S('st_brandy', 'Bottle of Callis brandy', 26, '#8a4a1e', 'Not the sort the Excise ever saw.', 'gel'),
  S('st_silk', 'Silk scarf', 30, '#a8382c', 'Counting House silk, in the Company\'s red.', 'bag'),
  S('st_tea', 'Tin of tea', 12, '#2a5a3a', 'Morrow leaf, a quarter pound. Smells of smoke and money.', 'gel'),
  S('st_seal', 'Seal ring', 80, '#c8a050', 'A gold ring with a merchant\'s mark cut in the bezel, for pressing into wax.'),
  S('st_ledger', 'Account book', 20, '#3a2a1a', 'Somebody\'s debts, in somebody\'s hand. Somebody will want it back.', 'letter'),
  S('st_cutlery', 'Plate and cutlery', 8, '#c8ccd2', 'A good dinner service, a piece at a time.', 'gel'),
  S('st_mirror', 'Hand mirror', 20, '#c8ccd2', 'Backed in tortoiseshell. Whoever owned it looked in it often and kept it clean.', 'gel'),
  S('st_scent', 'Bottle of scent', 34, '#d890b0', 'Cut glass, a quarter full, and it smells of somebody\'s grandmother.', 'gel'),
  S('st_pen', 'Silver-capped pen', 28, '#d8dce4', 'A good steel nib in a silver holder, with the owner\'s initials on the cap.', 'letter'),
  S('st_brooch', 'Garnet brooch', 70, '#a82a3a', 'Five dark garnets round a pearl. Somebody\'s best, kept for weddings and funerals.'),
  S('st_ham', 'A ham', 12, '#c8784a', 'A whole cured ham in muslin, off a hook. Heavy, and very obviously not yours.', 'bread'),
  S('st_cheese', 'Whole cheese', 9, '#e8c870', 'A truckle of hard cheese with the farm\'s mark pressed in the rind.', 'bread'),
  S('st_pearls', 'String of pearls', 120, '#f0ece4', 'River pearls, not quite matched, on a silk thread. Worth more than the house they came out of.'),
  S('st_deeds', 'Title deeds', 40, '#e8dcc0', 'The deeds to a field, signed and sealed. Somebody will tear the house apart looking for these.', 'letter'),
];
export const STOLEN_IDS = new Set(STOLEN_GOODS.map((d) => d.id));

/**
 * Treasures, the way ESO's are: small things found in containers out in the country, worth nothing to anyone but a
 * trader, who'll buy them as they buy anything. Not stolen: the people who owned them are long gone. Each land has
 * its own (the Counties' are cheaper, being nearer the start of things).
 */
const T = (id: string, name: string, value: number, a: string, desc: string, shape: ItemDef['icon']['shape'] = 'coin'): ItemDef =>
  ({ id, name, kind: 'material', rarity: value >= 100 ? 'rare' : value >= 30 ? 'uncommon' : 'common', stack: true, value, icon: { shape, a }, desc, stats: 'A treasure: any trader will buy it.' });
export const TREASURES: ItemDef[] = [
  T('tr_pipe', 'Clay pipe', 6, '#e8e0d0', 'A long-stemmed clay pipe with a bowl shaped like a man\'s face. The face looks worried.', 'torch'),
  T('tr_dice', 'Bone dice', 8, '#e8e0c8', 'Three of them, and one is heavier on the six side than it ought to be.'),
  T('tr_locket', 'Tin locket', 14, '#a8a8b0', 'Inside, a curl of fair hair tied with thread. No name.'),
  T('tr_comb', 'Horn comb', 7, '#8a6a4a', 'Cut from a cow\'s horn and polished. Two teeth missing at one end.', 'gel'),
  T('tr_penny', 'Old penny', 10, '#b87333', 'Struck before the Charter, with a king on it nobody can put a name to.'),
  T('tr_buckle', 'Brass buckle', 9, '#c8a050', 'Off a good belt. The belt is gone, and so is whoever wore it.'),
  T('tr_thimble', 'Silver thimble', 18, '#d8dce4', 'Pitted all over from years of needles, and worn through at the top.'),
  T('tr_spectacles', 'Wire spectacles', 16, '#9a9aa0', 'One lens cracked. Somebody squinted through the other for years.', 'gel'),
  T('tr_toyhorse', 'Carved horse', 12, '#a87a48', 'A child\'s toy, worn smooth along the back where a thumb held it.', 'log'),
  T('tr_snuffbox', 'Snuffbox', 24, '#5a3a2a', 'Papier-mâché, with a hunting scene on the lid. The snuff inside has gone to dust.'),
  T('tr_beads', 'String of glass beads', 30, '#3a8ac8', 'Blue and white, from the bead-makers of Callis. Three are missing from the middle.'),
  T('tr_cameo', 'Shell cameo', 60, '#f0d8c8', 'A woman\'s head cut in pink shell. She looks as if she\'s about to say something sharp.'),
  T('tr_compass', 'Pocket compass', 70, '#c8a050', 'The needle swings north and stays there, which is more than most of them do.'),
  T('tr_tusk_comb', 'Tusk comb', 90, '#f0ece0', 'Carved from the tusk of something from the far north, with a longship along the spine.', 'gel'),
  T('tr_bangle', 'Silver bangle', 110, '#d8dce4', 'Plain and heavy, and dented where it hit something hard on someone\'s wrist.'),
  T('tr_dragon_brooch', 'Dragon brooch', 130, '#d8a830', 'A gilt dragon biting its own tail: the clasp the raiders wore. A copy, probably. Probably.'),
  T('tr_spyglass', 'Brass spyglass', 150, '#c8a050', 'It pulls out to three lengths. Somebody scratched a tally of ships along the barrel.', 'torch'),
];
const TREASURE_BY_LAND = { counties: ['tr_pipe', 'tr_dice', 'tr_locket', 'tr_comb', 'tr_penny', 'tr_buckle', 'tr_thimble', 'tr_spectacles', 'tr_toyhorse', 'tr_snuffbox'],
  morrow: ['tr_beads', 'tr_cameo', 'tr_compass', 'tr_tusk_comb', 'tr_bangle', 'tr_dragon_brooch', 'tr_spyglass', 'tr_snuffbox', 'tr_spectacles'] };

/** What a town container might hold, by its tier (every pick stolen goods). */
export const TOWN_TABLE: [string, number][][] = [
  [['st_cutlery', 4], ['st_tankard', 3], ['st_tea', 2], ['st_brandy', 1], ['st_ham', 2], ['st_cheese', 2]],
  [['st_spoons', 3], ['st_lace', 2], ['st_ledger', 2], ['st_candlestick', 2], ['st_silk', 1], ['st_mirror', 2], ['st_scent', 2], ['st_pen', 1]],
  [['st_spoons', 2], ['st_silk', 2], ['st_watch', 1], ['st_seal', 1], ['st_lace', 2], ['st_brooch', 1], ['st_deeds', 1], ['st_pearls', 0.5]],
];

/**
 * What a container holds, by what it is, the way ESO's do (owner 2026-12-03: "looting barrels crates etc needs more
 * loot pool like eso"): barrels have drink and things kept in brine, crocks the larder, crates stores and tools,
 * sacks grain and fodder, dressers clothes and keepsakes, desks paper and ink, shelves the medicine cupboard, and
 * chests the good things. Morrow's add its own goods on top. [item, weight, most at once].
 */
type Pull = [string, number, number?];
const POOLS: Record<string, Pull[]> = {
  barrel: [['small_beer', 3, 3], ['brown_ale', 3, 2], ['hollin_cider', 3, 2], ['salt_cod', 2, 2], ['apples', 2, 3], ['potato', 2, 4], ['pine_tar', 2, 2], ['whale_oil', 1], ['gull_eggs', 1, 2], ['raw_mackerel', 1, 2], ['bait_worm', 2, 5], ['levels_porter', 1, 2], ['torch', 1]],
  crocks: [['honeycomb', 2], ['butter', 2], ['milk', 2, 2], ['egg', 2, 3], ['garlic', 2, 2], ['herbs', 1, 2], ['wild_garlic', 2, 3], ['jam_strawberries', 0.5], ['jam_plums', 0.5], ['pickled_beetroot', 1], ['fold_cheese', 1], ['cheese', 0.5]],
  crate: [['copper_ore', 2, 3], ['tin_ore', 2, 3], ['iron_ore', 2, 2], ['oak_logs', 2, 3], ['birch_logs', 1, 2], ['iron_fittings', 1, 2], ['wedge_timber', 1, 3], ['sailcloth', 1], ['ship_cable', 1], ['torch', 2, 2], ['bait_grub', 1, 4], ['seed_potato', 1, 3], ['seed_onion', 1, 3], ['seed_carrot', 1, 3], ['lockpick', 0.6, 2], ['worn_pickaxe', 0.3], ['farm_hatchet', 0.3]],
  sack: [['wheat', 2, 4], ['barley', 2, 3], ['oats', 1, 3], ['potato', 2, 4], ['onion', 2, 3], ['carrot', 1, 3], ['wool', 1, 2], ['fleece', 0.5], ['horse_oats', 1.5, 3], ['horse_hay', 1.5, 4], ['compost', 1, 3], ['seed_wheat', 1, 3], ['seed_barley', 0.5, 2]],
  dresser: [['wool', 2, 2], ['spider_silk', 1, 2], ['homespun', 0.3], ['inst_whistle', 0.4], ['petcos_scarf', 0.15], ['petcos_bowtie', 0.15], ['tr_locket', 1], ['tr_comb', 1], ['tr_thimble', 1]],
  desk: [['ink_storeink', 1], ['blank_1', 2, 3], ['blank_2', 0.4], ['lockpick', 1, 2], ['loupe', 0.6], ['rubbing_flame', 0.3], ['rubbing_frost', 0.3], ['rubbing_storm', 0.3], ['rubbing_warding', 0.3], ['tr_spectacles', 1], ['tr_penny', 1]],
  shelves: [['potion_mend', 2, 2], ['tonic_vigour', 0.6], ['draught_wind', 0.6], ['herbs', 1, 2], ['chanterelles', 1, 2], ['wild_garlic', 1, 2], ['honeycomb', 1], ['moth_candle', 0.3], ['bread', 1, 2], ['bramble_pie', 0.5], ['jam_apples', 0.4]],
  chest: [['iron_bar', 2, 2], ['bronze_bar', 2, 2], ['silver_bar', 1], ['silver_ore', 1, 2], ['potion_mend', 1, 2], ['lockpick', 1, 3], ['glyph_flame_1', 0.3], ['glyph_frost_1', 0.3], ['glyph_vigour_1', 0.3], ['glyph_warding_1', 0.3], ['star_crystal', 0.15]],
};
POOLS.strongbox = POOLS.chest;
const MORROW_POOLS: Record<string, Pull[]> = {
  barrel: [['callis_red', 2], ['ver_ale', 2, 2], ['ver_red', 1], ['brethren_rum', 1], ['raw_tuna', 0.3], ['raw_mahimahi', 0.3], ['whale_oil', 1, 2], ['raw_shrimp', 1, 4]],
  crocks: [['caravan_dates', 1.5], ['sky_honey', 0.6], ['peppers', 1, 2], ['saffron', 0.3], ['olive_bread', 1]],
  crate: [['lizard_hide', 1], ['moth_dust', 1], ['white_chip', 0.6], ['black_glass', 0.4], ['elder_logs', 1, 2], ['pine_logs', 2, 3], ['silver_ore', 1], ['iron_ore', 2, 3]],
  sack: [['rice', 2, 3], ['corn', 2, 3], ['beans', 1, 3], ['peppers', 1, 2], ['seed_rice', 0.4], ['seed_melon', 0.3], ['corm_saffron', 0.1]],
  dresser: [['tr_beads', 1], ['tr_cameo', 0.6], ['tr_bangle', 0.3]],
  desk: [['tr_compass', 0.5], ['blank_2', 0.6]],
  shelves: [['ver_coffee', 1, 2], ['glowcress', 0.5], ['sky_honey', 0.4]],
  chest: [['silver_bar', 2, 2], ['glyph_flame_2', 0.2], ['glyph_storm_2', 0.2], ['glyph_leech_2', 0.2], ['star_crystal', 0.4], ['grave_iron', 0.4], ['tr_dragon_brooch', 0.3], ['tr_spyglass', 0.2]],
};
MORROW_POOLS.strongbox = MORROW_POOLS.chest;
/** Now and then, something worth the search: a recipe, a cloak design, a pet's trinket, a treasure map for the land. */
const RARE: Pull[] = [['recipe_harvest_supper', 1], ['recipe_bilberry_cordial', 1], ['recipe_fishermans_pie', 1], ['recipe_pike_broth', 0.6], ['recipe_char_glaze', 0.4],
  ['cape_border', 0.5], ['cape_quartered', 0.5], ['cape_chevron', 0.5], ['cape_chequy', 0.5], ['petcos_straw', 0.4], ['petcos_beret', 0.4], ['petcos_flowers', 0.4], ['decor_lantern', 0.6], ['decor_bench', 0.4], ['blank_2', 1]];
const MAPS = { counties: ['greenwake', 'crownroad', 'brambledeep', 'saltwind', 'redstone', 'starfall', 'gannet', 'wrath', 'tolmen'], serra: ['shingle', 'sallow', 'hill', 'shelves', 'cane', 'pitch', 'burnt'],
  morrow: ['keys', 'glades', 'amberwold', 'bright', 'sunder', 'glassflats', 'greywaste', 'held'] };
/** Marks in a container: a few, a handful, more, by tier; Morrow's pay four times as much. */
export const MARKS_BY_TIER: [number, number][] = [[0, 4], [3, 12], [12, 40]];
export const MARKS_LAND_MULT: Record<LandId, number> = { counties: 1, morrow: 4, serra: 6 };

function pull(list: Pull[], rnd: () => number): [string, number] {
  let sum = 0;
  for (const p of list) sum += p[1];
  let r = rnd() * sum;
  for (const p of list) { r -= p[1]; if (r <= 0) return [p[0], 1 + Math.floor(rnd() * (p[2] ?? 1))]; }
  const p = list[list.length - 1];
  return [p[0], 1];
}

/**
 * What's in a container out in the country, as [item, how many]: one or two things by what it is (two or three in
 * a chest), a treasure now and then, and once in a while something rarer.
 */
export function containerLoot(kind: string, tier: number, land: LandId, rnd: () => number = Math.random): [string, number][] {
  // (Serra's containers draw on Morrow's richer goods until it has its own)
  const pool = [...(POOLS[kind] ?? POOLS.crate), ...(land !== 'counties' ? MORROW_POOLS[kind] ?? [] : [])];
  const out = new Map<string, number>();
  const add = ([id, n]: [string, number]) => out.set(id, (out.get(id) ?? 0) + n);
  const rolls = tier === 2 ? 2 + (rnd() < 0.5 ? 1 : 0) : tier === 1 ? 1 + (rnd() < 0.5 ? 1 : 0) : rnd() < 0.7 ? 1 : 2;
  for (let i = 0; i < rolls; i++) add(pull(pool, rnd));
  if (rnd() < [0.06, 0.25, 0.45][tier]) { const t = TREASURE_BY_LAND[land === 'serra' ? 'morrow' : land]; add([t[Math.floor(rnd() * t.length)], 1]); }
  const rare = rnd();
  if (rare < [0.02, 0.06, 0.15][tier]) add([RARE[Math.floor(rnd() * RARE.length)][0], 1]);
  else if (rare < [0.025, 0.08, 0.22][tier]) { const m = MAPS[land]; add([`tmap_${m[Math.floor(rnd() * m.length)]}_${1 + Math.floor(rnd() * 2)}`, 1]); }
  return [...out];
}
/** Every item the containers can give (for the tests). */
export const CONTAINER_ITEMS = (): string[] => [...new Set([...Object.values(POOLS), ...Object.values(MORROW_POOLS), RARE].flat().map((p) => p[0]).concat(...Object.values(TREASURE_BY_LAND), ...TOWN_TABLE.flat().map((p) => p[0]), ...Object.values(MAPS).flatMap((m) => m.flatMap((r) => [`tmap_${r}_1`, `tmap_${r}_2`]))))];

/** Picking a pocket: marks in the purse, and now and then something else. */
export const POCKET = { marks: [4, 22] as [number, number], extra: 0.25, extras: ['st_spoons', 'st_lace', 'st_watch', 'st_seal', 'st_tea'] };

/** How far a witness sees a theft, standing and sneaking, by day and by night. */
export const SEEN = { stand: 12, sneak: 6, nightMul: 0.6 };
/** Chance a pocket comes away clean: sneaking from behind, and how much each level of Melee adds (to the cap). */
export const POCKET_ODDS = { base: 0.55, perLevel: 0.004, cap: 0.85 };
/** The least a theft puts on your head, whatever it was worth. */
export const THEFT_MIN = 15;
