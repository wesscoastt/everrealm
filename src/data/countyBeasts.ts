import type { EnemyDef, EnemyType } from './gameplay';
import type { RegionId } from '../world/terrain';

// More to meet where there wasn't much (owed 11, 2027-01-01: "a large variety of mobs, MMO-style"). Greenwake had wolves and
// adders and not a lot else, and Verandah borrowed everybody's. These are the small, odd, local things that fill a hedge.

export type CountyBeast = 'barkbeetle' | 'candlemoth' | 'ditchskink' | 'rosebeetle' | 'walllizard' | 'tideskink' | 'scarpgoat' | 'thornmoth' | 'torbat' | 'peatbat' | 'felltup';

const beast = (type: CountyBeast, level: number, hp: number, damage: number, xp: number, marks: [number, number], rest: Omit<EnemyDef, 'type' | 'level' | 'hp' | 'damage' | 'xp' | 'marks' | 'leash' | 'respawn'> & { respawn?: number; leash?: number }): EnemyDef =>
  ({ leash: 28, respawn: 110, ...rest, type: type as EnemyType, level, hp, damage, xp, marks });
const lunge = (windup: number, range: number, cooldown: number) => ({ attack: 'lunge' as const, windup, range, cooldown });
const charge = (windup: number, range: number, cooldown: number) => ({ attack: 'charge' as const, windup, range, cooldown });

export const COUNTY_BEASTS: Record<CountyBeast, EnemyDef> = {
  barkbeetle: beast('barkbeetle', 3, 62, 8, 34, [1, 3], { model: 'rustback', palette: { a: '#5e4a2c', b: '#9a8a48', c: '#7aa04a' }, scale: 0.62, name: 'Bark beetle', speed: 3.4, aggro: 6, ...charge(0.9, 5, 2.8), loot: [{ item: 'oak_logs', chance: 0.5 }, { item: 'rustback_shell', chance: 0.25 }] }),
  candlemoth: beast('candlemoth', 4, 54, 8, 38, [1, 3], { model: 'moth', palette: { a: '#d8c49a', b: '#ffdc78', c: '#8a7048' }, scale: 0.55, name: 'Candle moth', speed: 4.6, aggro: 9, ...lunge(0.6, 2.2, 1.9), loot: [{ item: 'moth_dust', chance: 0.12 }] }),
  ditchskink: beast('ditchskink', 8, 112, 12, 70, [2, 5], { model: 'lizard', palette: { a: '#7a7446', b: '#d8c88a', c: '#3a3422' }, scale: 0.72, name: 'Ditch lizard', speed: 5.4, aggro: 8, ...lunge(0.5, 2.3, 1.6), loot: [{ item: 'adder_skin', chance: 0.35 }, { item: 'copper_ore', chance: 0.15 }] }),
  rosebeetle: beast('rosebeetle', 6, 96, 11, 56, [2, 4], { model: 'rustback', palette: { a: '#1e6a48', b: '#c8a83a', c: '#5ad0a0' }, scale: 0.7, name: 'Rose beetle', speed: 3.6, aggro: 7, ...charge(0.85, 6, 2.6), loot: [{ item: 'rustback_shell', chance: 0.6 }] }),
  walllizard: beast('walllizard', 7, 100, 12, 62, [2, 5], { model: 'lizard', palette: { a: '#c8a468', b: '#f0e0b8', c: '#8a4a2a' }, scale: 0.75, name: 'Wall lizard', speed: 5.8, aggro: 9, ...lunge(0.45, 2.3, 1.5), loot: [{ item: 'adder_skin', chance: 0.4 }] }),
  tideskink: beast('tideskink', 15, 225, 20, 152, [4, 8], { model: 'lizard', palette: { a: '#4a6a78', b: '#d0dcd0', c: '#1e303a' }, scale: 0.95, name: 'Tide lizard', speed: 5.6, aggro: 10, ...lunge(0.5, 2.6, 1.6), loot: [{ item: 'adder_skin', chance: 0.5 }, { item: 'crab_shell', chance: 0.2 }] }),
  scarpgoat: beast('scarpgoat', 11, 165, 16, 98, [3, 6], { model: 'goat', palette: { a: '#a89c88', b: '#4a4034', c: '#d8ccb0' }, scale: 1.0, name: 'Scarp goat', speed: 5.4, aggro: 6, ...charge(0.8, 7, 2.5), loot: [{ item: 'wool', chance: 0.25 }] }),
  thornmoth: beast('thornmoth', 12, 165, 17, 118, [3, 7], { model: 'moth', palette: { a: '#5a4a6a', b: '#c88af0', c: '#2e2438', glow: true }, scale: 0.85, name: 'Thorn moth', speed: 5.0, aggro: 11, attack: 'throw', blast: 1.6, shot: '#c88af0', windup: 1.0, range: 10, cooldown: 2.7, loot: [{ item: 'moth_dust', chance: 0.25 }] }),
  torbat: beast('torbat', 30, 520, 37, 415, [11, 19], { model: 'bat', palette: { a: '#4e4a52', b: '#8a7a72', c: '#e8d0a0' }, scale: 1.25, name: 'Tor bat', speed: 6.0, aggro: 12, respawn: 130, ...lunge(0.45, 2.6, 1.4), loot: [{ item: 'bat_wing', chance: 0.7 }] }),
  peatbat: beast('peatbat', 93, 2150, 88, 1190, [17, 30], { model: 'bat', palette: { a: '#3a2c24', b: '#8a6a4a', c: '#ffb060' }, scale: 1.3, name: 'Peat bat', speed: 6.0, aggro: 12, leash: 32, respawn: 140, ...lunge(0.45, 2.7, 1.4), loot: [{ item: 'bat_wing', chance: 0.9 }] }),
  felltup: beast('felltup', 92, 3000, 90, 1230, [17, 30], { model: 'goat', palette: { a: '#d0ccc0', b: '#2a2624', c: '#8a8478' }, scale: 1.25, name: 'Fell tup', speed: 5.6, aggro: 7, leash: 32, respawn: 140, ...charge(0.75, 8, 2.4), loot: [{ item: 'wool', chance: 0.8 }] }),
};

/** Where each turns up, once for every time it's named: it goes into that country's table alongside what was there. */
export const COUNTY_BEAST_LAND: [RegionId, CountyBeast][] = [
  ['greenwake', 'barkbeetle'], ['greenwake', 'candlemoth'], ['greenwake', 'barkbeetle'],
  ['crownroad', 'ditchskink'], ['verandah', 'rosebeetle'], ['verandah', 'walllizard'], ['verandah', 'rosebeetle'],
  ['saltwind', 'tideskink'], ['gannet', 'scarpgoat'], ['brambledeep', 'thornmoth'], ['tolmen', 'torbat'],
  ['debatable', 'peatbat'], ['debatable', 'felltup'],
];

/** What a hunter would tell you, once you've killed fifty (data/bestiary.ts). */
export const COUNTY_BEAST_NOTES: Record<CountyBeast, string> = {
  barkbeetle: 'Eats a dead oak from the inside and leaves the bark standing. Lean on one in Hollindale and you may be indoors.',
  candlemoth: 'Comes to any light, a window or a pipe. Hollin Ford puts its lamps out by ten, and this is why.',
  ditchskink: 'Lives in the Turnpike drains. It went for a surveyor once, and the road there still has a bend in it.',
  rosebeetle: 'The court pays a mark for every one out of the gardens. Somebody was breeding them by the second summer.',
  walllizard: 'Every wall in Verandah has one. The old houses don’t sell without it.',
  tideskink: 'Suns itself on the wrack line and goes under when the sea comes up. It can hold its breath for a whole tide.',
  scarpgoat: 'Nobody owns them. Several farms on Gannet Head have tried to, and have the gates to show for it.',
  thornmoth: 'The dust off its wings burns. Brambledeep’s dyers pay well for it, and wear gloves.',
  torbat: 'Roosts under the capstones on Scarrow Tor. At dusk they all go at once, and it looks as if the hill’s let out a breath.',
  peatbat: 'Nests in the old cuttings. Both armies have shot at them in the dark and claimed a victory.',
  felltup: 'It was here before the war and it’ll be here after. It charges either side without fear or favour.',
};
