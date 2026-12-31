import type { ItemDef } from './items';
import type { MadeRecipe } from './woodsAndOres';

// A use for every hide, shell and part the realm's creatures leave (owner 2026-12-31). Eight coats, each from one kind of
// creature and the leather of its day (data/hunting.ts), worked at a joiner's bench with Hunting; and goods from the rest:
// shells into shields and soup, barbs into spears, cogs and jelly into things for the house, chips and grave iron back
// into something a smith or an enchanter can use.

/** The leather-worker's lines: their set, what each piece takes ([part, how many] for chest, legs, hands, feet, head), the leather with it, and the Hunting they want. */
export interface HideLine { id: string; level: number; part: string; n: [number, number, number, number, number]; also?: string; leather: string; perfect?: boolean }
export const HIDE_LINES: HideLine[] = [
  { id: 'deerskin', level: 4, part: 'rabbit_pelt', n: [3, 2, 1, 1, 2], leather: 'leather' },
  { id: 'eelskin', level: 14, part: 'conger_skin', n: [4, 3, 2, 2, 2], also: 'adder_skin', leather: 'leather' },
  { id: 'bearskin', level: 26, part: 'bear_pelt', n: [3, 2, 1, 1, 1], leather: 'hart_leather' },
  { id: 'whitefell', level: 34, part: 'frost_pelt', n: [4, 3, 2, 2, 2], leather: 'hart_leather' },
  { id: 'cinderpelt', level: 43, part: 'cinder_pelt', n: [4, 3, 2, 2, 2], also: 'bat_wing', leather: 'hart_leather' },
  { id: 'basilisk', level: 53, part: 'lizard_hide', n: [5, 4, 2, 2, 2], leather: 'elk_leather' },
  { id: 'mothsilk', level: 63, part: 'moth_dust', n: [5, 4, 2, 2, 3], also: 'spider_silk', leather: 'elk_leather' },
  { id: 'trollhide', level: 77, part: 'troll_hide', n: [4, 3, 2, 2, 2], leather: 'pale_leather' },
  { id: 'drakescale', level: 90, part: 'drake_scale', n: [5, 4, 2, 2, 3], leather: 'pale_leather', perfect: true },
];
const SLOTS = ['chest', 'legs', 'hands', 'feet', 'helm'] as const, LEATHER = [2, 2, 1, 1, 1];
const worth = (level: number) => 1 + Math.max(0, level - 20) * 0.045;

export const HIDE_RECIPES: MadeRecipe[] = [
  { id: 'tan_leather', station: 'bench', skill: 'hunting', level: 1, xp: 26, inputs: { deerskin: 2, oak_logs: 1 }, output: 'leather', count: 1, time: 1.8 },
  { id: 'tan_boar', station: 'bench', skill: 'hunting', level: 8, xp: 30, inputs: { boar_hide: 2, oak_logs: 1 }, output: 'leather', count: 1, time: 1.8 },
  { id: 'tan_hart', station: 'bench', skill: 'hunting', level: 26, xp: 62, inputs: { hart_hide: 2, ash_logs: 1 }, output: 'hart_leather', count: 1, time: 2 },
  { id: 'tan_elk', station: 'bench', skill: 'hunting', level: 50, xp: 105, inputs: { elk_hide: 2, maple_logs: 1 }, output: 'elk_leather', count: 1, time: 2.2 },
  { id: 'tan_pale', station: 'bench', skill: 'hunting', level: 68, xp: 150, inputs: { pale_hide: 2, yew_logs: 1 }, output: 'pale_leather', count: 1, time: 2.4 },
  ...HIDE_LINES.flatMap((l) => SLOTS.map((s, i): MadeRecipe => ({
    id: `${l.id}_${s}`, station: 'bench', skill: 'hunting', level: l.level + [2, 1, 0, 0, 1][i], xp: Math.round((60 + l.n[i] * 26) * worth(l.level)),
    inputs: { [l.part]: l.n[i], [l.leather]: LEATHER[i], ...(l.also ? { [l.also]: Math.max(1, Math.floor(l.n[i] / 2)) } : {}), ...(l.perfect && i === 0 ? { perfect_hide: 1 } : {}) },
    output: `${l.id}_${s}`, count: 1, time: 3 + l.n[i] * 0.2,
  }))),
  { id: 'pack_hunter', station: 'bench', skill: 'hunting', level: 40, xp: 420, inputs: { perfect_hide: 2, hart_leather: 4, antler: 4 }, output: 'pack_hunter', count: 1, time: 6 },
  { id: 'mount_roe', station: 'bench', skill: 'hunting', level: 5, xp: 45, inputs: { antler: 2, deerskin: 1, oak_logs: 1 }, output: 'mount_roe', count: 1, time: 3 },
  { id: 'mount_stagh', station: 'bench', skill: 'hunting', level: 20, xp: 90, inputs: { antler: 4, deerskin: 2, oak_logs: 2 }, output: 'mount_stagh', count: 1, time: 3.4 },
  { id: 'mount_elkh', station: 'bench', skill: 'hunting', level: 54, xp: 190, inputs: { antler: 6, elk_hide: 1, maple_logs: 2 }, output: 'mount_elkh', count: 1, time: 3.8 },
  // The pot
  { id: 'roast_rabbit', station: 'hearth', skill: 'cooking', level: 2, xp: 26, inputs: { raw_rabbit: 1 }, output: 'roast_rabbit', count: 1, time: 1.8, failAtReq: 0.4, failItem: 'burnt_fish' },
  { id: 'rabbit_stew', station: 'hearth', skill: 'cooking', level: 9, xp: 60, inputs: { raw_rabbit: 2, wild_garlic: 1 }, output: 'rabbit_stew', count: 1, time: 2.4 },
  { id: 'venison_steak', station: 'hearth', skill: 'cooking', level: 14, xp: 72, inputs: { raw_venison: 1 }, output: 'venison_steak', count: 1, time: 2.2, failAtReq: 0.4, failItem: 'burnt_fish' },
  { id: 'venison_pie', station: 'hearth', skill: 'cooking', level: 27, xp: 150, inputs: { raw_venison: 2, blackberries: 1, wild_garlic: 1 }, output: 'venison_pie', count: 1, time: 3 },
  { id: 'hunters_pot', station: 'hearth', skill: 'cooking', level: 46, xp: 240, inputs: { raw_venison: 2, raw_rabbit: 1, chanterelles: 2 }, output: 'hunters_pot', count: 1, time: 3.4 },
  { id: 'crab_bisque', station: 'hearth', skill: 'cooking', level: 17, xp: 88, inputs: { crab_shell: 2, samphire: 1 }, output: 'crab_bisque', count: 1, time: 2.4 },
  { id: 'greycap_broth', station: 'hearth', skill: 'cooking', level: 32, xp: 150, inputs: { grey_cap: 2, wild_garlic: 1 }, output: 'greycap_broth', count: 1, time: 2.6 },
  { id: 'lamp_cordial', station: 'hearth', skill: 'cooking', level: 58, xp: 240, inputs: { moth_dust: 2, bilberries: 2 }, output: 'lamp_cordial', count: 1, time: 2.6 },
  // The rest of the bag
  { id: 'melt_grave', station: 'furnace', skill: 'smithing', level: 30, xp: 60, inputs: { grave_iron: 2, charcoal: 1 }, output: 'steel_bar', count: 1, time: 2.4 },
  { id: 'melt_cog', station: 'furnace', skill: 'smithing', level: 12, xp: 30, inputs: { brass_cog: 2 }, output: 'bronze_bar', count: 2, time: 1.8 },
  { id: 'burn_stem', station: 'furnace', skill: 'smithing', level: 10, xp: 14, inputs: { stemwood: 2 }, output: 'charcoal', count: 2, time: 1.6 },
  { id: 'dress_chip', station: 'anvil', skill: 'smithing', level: 24, xp: 55, inputs: { white_chip: 4 }, output: 'blank_2', count: 1, time: 2.4 },
  { id: 'jelly_lamp', station: 'bench', skill: 'hunting', level: 12, xp: 70, inputs: { jelly_residue: 6, oak_logs: 1 }, output: 'furn_jellylamp', count: 1, time: 3 },
  { id: 'cog_clock', station: 'bench', skill: 'woodcutting', level: 36, xp: 230, inputs: { brass_cog: 6, ash_logs: 3 }, output: 'furn_cogclock', count: 1, time: 4 },
  { id: 'bear_rug', station: 'bench', skill: 'hunting', level: 30, xp: 180, inputs: { bear_pelt: 3, hart_leather: 1 }, output: 'furn_bearrug', count: 1, time: 4 },
];

export const HIDE_ITEMS: ItemDef[] = [
  { id: 'crab_bisque', name: 'Crab bisque', kind: 'food', rarity: 'common', stack: true, value: 38, icon: { shape: 'cooked', a: '#d8784a', b: '#e8dcc0' }, heal: 70, buff: { slot: 'food', hp: 0.08, mins: 40 }, desc: 'You boil the shells, throw them away, and everybody asks where the crab went.', stats: 'Restores 70 health. 8% more health for 40 minutes.' },
  { id: 'greycap_broth', name: 'Grey-cap broth', kind: 'food', rarity: 'uncommon', stack: true, value: 55, icon: { shape: 'gel', a: '#8a8a94', b: '#e8dcc0' }, buff: { slot: 'drink', regen: 0.5, mins: 15 }, desc: 'It’s perfectly safe once it’s boiled. Boil it again to be sure.', stats: 'Stamina comes back 50% faster for 15 minutes.' },
  { id: 'lamp_cordial', name: 'Lamplight cordial', kind: 'food', rarity: 'rare', stack: true, value: 90, icon: { shape: 'gel', a: '#f0c868', b: '#e8dcc0' }, buff: { slot: 'drink', power: 0.1, mins: 15 }, desc: 'Moth dust and bilberries. Your tongue glows for an hour. Try not to talk in the dark.', stats: '10% harder blows for 15 minutes.' },
  { id: 'furn_jellylamp', name: 'Jelly lamp', kind: 'collectible', rarity: 'uncommon', stack: true, value: 60, icon: { shape: 'jar', a: '#8ae0b0', b: '#e8dcc0' }, furn: { model: 'jellylamp' }, desc: 'Something in the jar is still slightly offended. It gives a good light.', stats: 'Furniture: set it down in a house of your own.' },
  { id: 'furn_cogclock', name: 'Cog clock', kind: 'collectible', rarity: 'rare', stack: true, value: 160, icon: { shape: 'wheel', a: '#d8b050', b: '#6a4a2c' }, furn: { model: 'cogclock' }, desc: 'It keeps perfect time for somewhere. You haven’t worked out where.', stats: 'Furniture: set it down in a house of your own.' },
  { id: 'furn_bearrug', name: 'Bearskin rug', kind: 'collectible', rarity: 'rare', stack: true, value: 140, icon: { shape: 'pelt', a: '#5a3e2a', b: '#3a2a1c' }, furn: { model: 'bearrug' }, desc: 'Lie on it in front of the fire and the whole winter goes by.', stats: 'Furniture: set it down in a house of your own.' },
];

/** What wearing two pieces of each does (items.ts GEAR_SETS; the hooks are in game/Game.ts). */
export const HIDE_SETS: Record<string, { name: string; where: string; bonus: string }> = {
  deerskin: { name: 'Deerskin', where: 'Made at a joiner’s bench', bonus: 'Game notices you from a quarter less far off.' },
  eelskin: { name: 'Eelskin', where: 'Made at a joiner’s bench', bonus: 'You swim a quarter faster.' },
  bearskin: { name: 'Bearskin', where: 'Made at a joiner’s bench', bonus: 'Below half your health, every blow takes a tenth less off you.' },
  whitefell: { name: 'Whitefell', where: 'Made at a joiner’s bench', bonus: 'Your blows slow a foe for a second and a half.' },
  cinderpelt: { name: 'Cinder-pelt', where: 'Made at a joiner’s bench', bonus: 'You hit a tenth harder when a foe’s below a third of its health.' },
  basilisk: { name: 'Basilisk', where: 'Made at a joiner’s bench', bonus: 'Dodging a blow gives you back 12 energy.' },
  mothsilk: { name: 'Mothsilk', where: 'Made at a joiner’s bench', bonus: 'Every healing you get is worth a sixth more.' },
  trollhide: { name: 'Trollhide', where: 'Made at a joiner’s bench', bonus: 'You heal one part in a hundred every three seconds, in a fight or out of it.' },
  drakescale: { name: 'Drakescale', where: 'Made at a joiner’s bench', bonus: 'You hit a twelfth harder while you’re above four fifths of your health.' },
};
