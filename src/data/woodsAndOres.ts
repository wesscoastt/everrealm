import type { ItemDef } from './items';
import type { RegionId } from '../world/terrain';
import type { TreeKind } from '../world/generate';

// The woods and ores past elder oak and iron (owner 2026-12-31: "Build it"), so that a feller and a miner have somewhere
// to go all the way to 100. Every country from Tolmen outward grows a wood of its own and carries an ore of its own; each
// comes in at about the level of the people who live there; and each makes something you'd want: bows and staves from the
// woods, arms, armour and better tools from the metals. The nodes' numbers are in data/gameplay.ts (ORE_INFO, TREE_INFO),
// where they stand is world/chunkgen.ts, and what turns up now and then while you work is data/finds.ts.

export type NewWood = 'ash' | 'cypress' | 'maple' | 'larch' | 'yew' | 'sallow';
export type NewOre = 'cobalt' | 'wolfram' | 'skyiron' | 'blueiron';

/** The leaf that shows it's one of these, and the chips that fly (for the particles). */
export const WOOD_COLOURS: Record<NewWood, { leaf: string; chip: [string, string] }> = {
  ash: { leaf: '#8fae5a', chip: ['#8a8574', '#e0d2ac'] },
  cypress: { leaf: '#3f7a5a', chip: ['#7a5a44', '#d0a070'] },
  maple: { leaf: '#d8662a', chip: ['#6e6258', '#e8c08a'] },
  larch: { leaf: '#d8b23a', chip: ['#6a4636', '#d89a5a'] },
  yew: { leaf: '#2c5038', chip: ['#7a3e2e', '#d8864a'] },
  sallow: { leaf: '#a8c07a', chip: ['#6e7660', '#d8d0a8'] },
};
export const ORE_COLOURS: Record<string, string[]> = {
  copper: ['#c8743a', '#7f8389', '#4fae8c'], tin: ['#c6ccd2', '#7f8389'], silver: ['#e4ecf6', '#7f8389'], iron: ['#c88a6a', '#7f8389', '#8a5a4a'], crystal: ['#7fe0f4', '#2a8ab0', '#e0fbff'],
  cobalt: ['#3a62c8', '#7f8389', '#8ab0f0'], wolfram: ['#3a3638', '#8a6a4a', '#7f8389'], skyiron: ['#c8c0b0', '#4a4440', '#f0e8d8'], blueiron: ['#2a4a7a', '#7f8389', '#8a6ac8'],
};

/**
 * Which of a country's trees are its own wood: the kinds of tree there that can be, and how many in a hundred are.
 * (The trees stand where they always stood; it's only what they are that's changed: world/chunkgen.ts treeAt.)
 */
export const REGION_WOOD: Partial<Record<RegionId, { wood: NewWood; share: number }>> = {
  tolmen: { wood: 'ash', share: 0.75 },
  keys: { wood: 'cypress', share: 0.65 }, glades: { wood: 'cypress', share: 0.7 }, bright: { wood: 'cypress', share: 0.45 },
  amberwold: { wood: 'maple', share: 0.5 },
  vikings: { wood: 'larch', share: 0.6 }, sunder: { wood: 'larch', share: 0.65 }, debatable: { wood: 'larch', share: 0.5 },
  greywaste: { wood: 'yew', share: 0.45 }, held: { wood: 'yew', share: 0.55 }, shelves: { wood: 'yew', share: 0.4 },
  sallow: { wood: 'sallow', share: 0.5 }, hill: { wood: 'sallow', share: 0.4 }, cane: { wood: 'sallow', share: 0.45 }, pitch: { wood: 'sallow', share: 0.5 }, shingle: { wood: 'sallow', share: 0.4 },
};
/** What a tree is in this country: r is the tree's own roll, 0 to 1. Ancients and mushrooms stay as they are. */
export function woodOf(kind: TreeKind, region: RegionId, r: number): TreeKind {
  const w = REGION_WOOD[region];
  return w && r < w.share && (kind === 'oak' || kind === 'birch' || kind === 'pine' || kind === 'giant') ? w.wood : kind;
}

/** Every kind of log there is, for a job that takes any wood. */
export const ALL_LOGS = ['oak_logs', 'birch_logs', 'pine_logs', 'elder_logs', 'ash_logs', 'cypress_logs', 'maple_logs', 'larch_logs', 'yew_logs', 'sallow_logs'];

const M = (id: string, name: string, value: number, rarity: ItemDef['rarity'], icon: ItemDef['icon'], desc: string): ItemDef => ({ id, name, kind: 'material', rarity, stack: true, value, icon, desc });
const pick = (id: string, name: string, power: number, level: number, value: number, a: string, b: string, desc: string): ItemDef => ({
  id, name, kind: 'tool', rarity: power > 6 ? 'epic' : 'rare', stack: false, value, icon: { shape: 'pick', a, b }, desc, tool: { skill: 'mining', power, level, held: 'pickaxe' }, stats: `Mining tool. Power ${power}. Requires Mining ${level}.`,
});
const hatchet = (id: string, name: string, power: number, level: number, value: number, a: string, b: string, desc: string): ItemDef => ({
  id, name, kind: 'tool', rarity: power > 6 ? 'epic' : 'rare', stack: false, value, icon: { shape: 'hatchet', a, b }, desc, tool: { skill: 'woodcutting', power, level, held: 'hatchet' }, stats: `Woodcutting tool. Power ${power}. Requires Woodcutting ${level}.`,
});

export const WOOD_ORE_ITEMS: ItemDef[] = [
  // The woods
  M('ash_logs', 'Ash logs', 18, 'common', { shape: 'log', a: '#8a8574', b: '#e0d2ac' }, 'Pale, straight and springy. Tolmen people make everything with a handle out of it.'),
  M('cypress_logs', 'Cypress logs', 24, 'common', { shape: 'log', a: '#7a5a44', b: '#d0a070' }, 'It grows with its feet in the water, so it never rots. Boats, piles and coffins, in that order.'),
  M('maple_logs', 'Amber maple logs', 31, 'uncommon', { shape: 'log', a: '#6e6258', b: '#e8c08a' }, 'Close-grained, with a ripple in it like sand when the tide’s gone out. Fiddle makers send as far as the Wold for it.'),
  M('larch_logs', 'Red larch logs', 38, 'uncommon', { shape: 'log', a: '#6a4636', b: '#d89a5a' }, 'Full of resin, and heavier than pine has any right to be. It spits in the fire.'),
  M('yew_logs', 'Yew logs', 47, 'rare', { shape: 'log', a: '#7a3e2e', b: '#d8864a' }, 'Orange at the heart and cream at the edge. Every part of the tree is poison, and there’s no better bow.'),
  M('sallow_logs', 'Great sallow logs', 58, 'rare', { shape: 'log', a: '#6e7660', b: '#d8d0a8' }, 'Light as a basket. Push one into wet ground and it’ll have leaves on by the end of the week.'),
  // The ores
  M('cobalt_ore', 'Cobalt ore', 26, 'uncommon', { shape: 'ore', a: '#3a62c8', b: '#8ab0f0' }, 'Kell miners used to throw it away. It ruined their silver and made them cough.'),
  M('wolfram_ore', 'Wolfram', 36, 'uncommon', { shape: 'ore', a: '#3a3638', b: '#8a6a4a' }, 'Black, and twice the weight it looks. Your arm notices before you do.'),
  M('sky_iron', 'Sky iron', 48, 'rare', { shape: 'ore', a: '#c8c0b0', b: '#4a4440' }, 'It fell on the Glass Flats, a long time ago, all in one night. It’s iron already. There’s nothing to cook out of it.'),
  M('blue_iron_ore', 'Blue iron ore', 60, 'rare', { shape: 'ore', a: '#2a4a7a', b: '#8a6ac8' }, 'Iron ore that’s been breathed on by a dragon. It came out of the rock half smelted, and as blue as a plum.'),
  // The bars, and the charcoal they need
  M('charcoal', 'Charcoal', 5, 'common', { shape: 'ore', a: '#2a2826', b: '#4a4642' }, 'Logs, cooked slowly with the lid on. Black hands for a week.'),
  M('steel_bar', 'Steel bar', 52, 'uncommon', { shape: 'bar', a: '#b8c4d0' }, 'Iron that’s been kept in with the charcoal till it learned something.'),
  M('cobalt_bar', 'Cobalt bar', 74, 'uncommon', { shape: 'bar', a: '#4a72d0' }, 'It takes a polish like a pond, and it holds on to it.'),
  M('wolfram_bar', 'Wolfram bar', 96, 'rare', { shape: 'bar', a: '#4a464a' }, 'A small bar. Put it down gently, away from your feet.'),
  M('sky_bar', 'Sky-iron bar', 124, 'rare', { shape: 'bar', a: '#d8d0c0' }, 'Cut it and wipe it with vinegar, and you’ll see crossed lines all through it, like frost on a window.'),
  M('blue_iron_bar', 'Blue iron bar', 160, 'epic', { shape: 'bar', a: '#3a5a98' }, 'It never quite goes cold. Smiths in the Hill Country warm their tea on it.'),
  // The tools
  pick('steel_pickaxe', 'Steel pickaxe', 5, 28, 160, '#b8c4d0', '#e0d2ac', 'An ash handle, so it gives a little when the rock doesn’t.'),
  pick('cobalt_pickaxe', 'Cobalt pickaxe', 6, 40, 260, '#4a72d0', '#7a5a44', 'Blue at both points. You can tell a Kell miner by the marks he leaves.'),
  pick('wolfram_pickaxe', 'Wolfram pickaxe', 7, 55, 380, '#4a464a', '#e8c08a', 'Lift it and let it fall. That’s all there is to learn.'),
  pick('sky_pickaxe', 'Sky-iron pickaxe', 8, 70, 540, '#d8d0c0', '#7a3e2e', 'It rings a different note in good rock and bad. After a month you stop looking and just listen.'),
  pick('blue_pickaxe', 'Blue-iron pickaxe', 9, 86, 760, '#3a5a98', '#6e7660', 'The point’s always warm. In the Shelves they use it to thaw the lock on the shed.'),
  hatchet('steel_hatchet', 'Steel hatchet', 4, 28, 130, '#b8c4d0', '#e0d2ac', 'It’ll shave the hair off your arm, and then it’ll take down an ash.'),
  hatchet('cobalt_hatchet', 'Cobalt hatchet', 5, 40, 220, '#4a72d0', '#7a5a44', 'Sap doesn’t stick to it. Nobody at the Keys has worked out why, and nobody’s complaining.'),
  hatchet('wolfram_hatchet', 'Wolfram hatchet', 6, 55, 330, '#4a464a', '#e8c08a', 'The head weighs as much as a goose. Two swings do the work of five.'),
  hatchet('sky_hatchet', 'Sky-iron hatchet', 7, 70, 480, '#d8d0c0', '#7a3e2e', 'It came down from the sky once already. You’re only letting it do it again.'),
  hatchet('blue_hatchet', 'Blue-iron hatchet', 8, 86, 690, '#3a5a98', '#6e7660', 'The cut’s sealed as it goes through, a little brown at the edges. It smells of toast.'),
];

export interface MadeRecipe { id: string; station: 'furnace' | 'anvil' | 'hearth' | 'bench'; skill: 'smithing' | 'woodcutting' | 'cooking' | 'hunting'; level: number; failAtReq?: number; failItem?: string; xp: number; inputs: Record<string, number>; output: string; count: number; time: number }
const R = (id: string, station: MadeRecipe['station'], skill: MadeRecipe['skill'], level: number, xp: number, inputs: Record<string, number>, count = 1, time = 2.6, output = id): MadeRecipe => ({ id, station, skill, level, xp, inputs, output, count, time });

/** The bars, the charcoal and the tools. (Arms and armour are written with their makers: data/weapons.ts, data/armour.ts.) */
export const WOOD_ORE_RECIPES: MadeRecipe[] = [
  R('charcoal_oak', 'furnace', 'smithing', 1, 8, { oak_logs: 1 }, 2, 1.4, 'charcoal'),
  R('charcoal_birch', 'furnace', 'smithing', 1, 8, { birch_logs: 1 }, 2, 1.4, 'charcoal'),
  R('charcoal_pine', 'furnace', 'smithing', 1, 8, { pine_logs: 1 }, 2, 1.4, 'charcoal'),
  R('charcoal_larch', 'furnace', 'smithing', 40, 20, { larch_logs: 1 }, 4, 1.4, 'charcoal'),
  R('steel_bar', 'furnace', 'smithing', 26, 95, { iron_bar: 1, charcoal: 2 }, 1, 2.4),
  R('cobalt_bar', 'furnace', 'smithing', 40, 165, { cobalt_ore: 2, charcoal: 1 }, 1, 2.6),
  R('wolfram_bar', 'furnace', 'smithing', 55, 240, { wolfram_ore: 2, charcoal: 2 }, 1, 2.8),
  R('sky_bar', 'furnace', 'smithing', 70, 320, { sky_iron: 2, charcoal: 2 }, 1, 3),
  R('blue_iron_bar', 'furnace', 'smithing', 86, 420, { blue_iron_ore: 2, charcoal: 3 }, 1, 3.2),
  R('steel_hatchet', 'anvil', 'smithing', 28, 190, { steel_bar: 1, ash_logs: 1 }, 1, 3),
  R('steel_pickaxe', 'anvil', 'smithing', 29, 230, { steel_bar: 2, ash_logs: 1 }, 1, 3.2),
  R('cobalt_hatchet', 'anvil', 'smithing', 41, 320, { cobalt_bar: 1, cypress_logs: 1 }, 1, 3),
  R('cobalt_pickaxe', 'anvil', 'smithing', 42, 390, { cobalt_bar: 2, cypress_logs: 1 }, 1, 3.2),
  R('wolfram_hatchet', 'anvil', 'smithing', 56, 470, { wolfram_bar: 1, maple_logs: 1 }, 1, 3.2),
  R('wolfram_pickaxe', 'anvil', 'smithing', 57, 560, { wolfram_bar: 2, maple_logs: 1 }, 1, 3.4),
  R('sky_hatchet', 'anvil', 'smithing', 71, 630, { sky_bar: 1, yew_logs: 1 }, 1, 3.4),
  R('sky_pickaxe', 'anvil', 'smithing', 72, 750, { sky_bar: 2, yew_logs: 1 }, 1, 3.6),
  R('blue_hatchet', 'anvil', 'smithing', 87, 820, { blue_iron_bar: 1, sallow_logs: 1 }, 1, 3.6),
  R('blue_pickaxe', 'anvil', 'smithing', 88, 980, { blue_iron_bar: 2, sallow_logs: 1 }, 1, 3.8),
  // Planks for building with: a better log splits into more
  ...(['ash', 'cypress', 'maple', 'larch', 'yew', 'sallow'] as NewWood[]).map((w, i) => R(`b_planks_${w}`, 'bench', 'woodcutting', 1, 6 + i * 2, { [`${w}_logs`]: 1 }, 6 + i, 1, w === 'yew' || w === 'larch' ? 'blk_darkplanks' : 'blk_planks')),
];

/**
 * How hard a thing is to work, against the power of the tool: each step of hardness takes back a step of power, so a new
 * seam wants the pick that goes with it. A tool with power to spare brings away more than one, one time in ten a step.
 */
export const HARDNESS: Record<string, number> = { ash: 2, cypress: 3, maple: 4, larch: 4, yew: 5, sallow: 6, cobalt: 4, wolfram: 5, skyiron: 6, blueiron: 7 };
