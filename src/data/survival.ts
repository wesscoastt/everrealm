// Survival Activities (docs/SURVIVAL.md): the Survival Games, fought on the Forgotten Kingdom (world/arenaIsle.ts).
// Everything a match is made of that a designer might want to change lives here: the arenas and their chest spots,
// the chest tiers and what they hold, the rivals, the Shroud’s pace, and what a match pays. The match itself is
// game/Survival.ts; nothing here touches the world or the player.
//
// The fiction. The Forgotten Kingdom is the last ground of a kingdom that fell before the Charter, an isle so far
// out that the charts leave it blank. Its old wards still work: when anyone sets foot on the Crown Ring, a grey mist
// called the Shroud rises off the sea and closes on the court, and whatever it touches it bleeds. The Company of
// the Last Crown, a society of old soldiers and the people who bet on them, rows adventurers out to it and lets
// the Shroud decide. The last one standing is "crowned", and the Company pays in renown, not gold: the isle’s
// treasures stay on the isle.

import { FK, FK_KEEP_FLOOR2, FK_KEEP_Y, FK_PLACES, FK_RING_Y, FK_VAULT_DY } from '../world/arenaIsle';
import type { Appearance, HeldItem, OffhandModel } from '../entities/humanoid';

/** The modes (Survival Games is built; Extraction and Mounted Survival are the next phases: docs/SURVIVAL.md). */
export type SurvivalMode = 'games';

/** A chest’s tier: what it holds and how good (CHEST_TIERS). "vault" is the King’s Vault’s own, the one way to legendary. */
export type ChestTier = 'common' | 'uncommon' | 'rare' | 'epic' | 'vault';

/** A place a chest may stand: world x and z, a height to look down from for its floor (the keep’s upper floor,
 *  the vault), its tier, the part of the isle it’s in, and how likely it is to be there in a given match. */
export interface ChestSpot { x: number; z: number; from?: number; tier: ChestTier; zone: string; chance: number }

/** A dangerous ground: burning gas over Brackwater’s pools (where, how wide, how often it moves). */
export interface HazardDef { kind: 'gas'; x: number; z: number; r: number; patches: number }

/** A guardian: a hard creature set over the best chests. */
export interface GuardDef { x: number; z: number; from: number; name: string }

export interface ArenaDef {
  id: string;
  name: string;
  /** One line under the name, and a paragraph for the Survival tab. */
  sub: string;
  blurb: string;
  x: number; z: number;
  /** The Shroud: its first radius (all of the isle), its last, and the stages it closes in. */
  ring: { start: number; end: number; stages: { wait: number; shrink: number; to: number; dps: number }[] };
  /** Where the twelve start: plinths round the Crown Ring (offsets), and the ground’s height there. */
  plinths: [number, number][];
  startY: number;
  chests: ChestSpot[];
  hazards: HazardDef[];
  guards: GuardDef[];
  /** Walled places and their ways out (innermost first): a fighter in one running from the Shroud makes for the inside of its door, then out through it, before the clear ground. */
  ways: { x0: number; z0: number; x1: number; z1: number; in: [number, number]; out: [number, number] }[];
  /** The parts of the isle, for the map line and the match’s chatter. */
  zones: Record<string, string>;
}

const X = FK.x, Z = FK.z;
const K = FK_PLACES.keep, V = FK_PLACES.village, W = FK_PLACES.wall, C = FK_PLACES.chase, G = FK_PLACES.bog;
const F2 = FK_KEEP_Y + FK_KEEP_FLOOR2, VY = FK_KEEP_Y + FK_VAULT_DY;
const at = (dx: number, dz: number, tier: ChestTier, zone: string, chance = 1, from?: number): ChestSpot => ({ x: X + dx + 0.5, z: Z + dz + 0.5, tier, zone, chance, from });

export const FORGOTTEN_KINGDOM: ArenaDef = {
  id: 'fk',
  name: 'The Forgotten Kingdom',
  sub: 'Twelve go out to the isle · last one standing is crowned',
  blurb: 'A ruined kingdom on an isle the charts leave blank. You start on a plinth round the Crown Ring with a worn sword and the clothes you stand in; the best chests are in the ring with you, and so is everyone else. Kingsfall Keep holds the hill to the north and the King’s Vault under it, if you can get past what guards it. Marrowby’s houses are quieter and poorer. The Shroud closes in from the sea, and nobody outlasts it.',
  x: X, z: Z,
  ring: {
    start: 112, end: 8,
    stages: [
      { wait: 75, shrink: 45, to: 78, dps: 0.03 },
      { wait: 60, shrink: 40, to: 52, dps: 0.045 },
      { wait: 50, shrink: 35, to: 30, dps: 0.06 },
      { wait: 40, shrink: 30, to: 16, dps: 0.08 },
      { wait: 30, shrink: 30, to: 8, dps: 0.11 },
    ],
  },
  plinths: Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2 + Math.PI / 12; return [Math.round(Math.cos(a) * 11.5) + 0.5, Math.round(Math.sin(a) * 11.5) + 0.5] as [number, number]; }),
  startY: FK_RING_Y + 1,
  chests: [
    // the Crown Ring: the best of the open ground, and everyone runs for it
    ...Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * Math.PI * 2; return at(Math.round(Math.cos(a) * 5.5), Math.round(Math.sin(a) * 5.5), k % 4 === 0 ? 'rare' : k % 2 ? 'uncommon' : 'common', 'ring'); }),
    // Kingsfall Keep: the hall, the solar above it, the bailey
    at(K.x - 8, K.z + 2, 'uncommon', 'keep'), at(K.x + 8, K.z - 4, 'rare', 'keep', 0.8), at(K.x - 3, K.z - 8, 'uncommon', 'keep', 0.7),
    at(K.x + 9, K.z - 8, 'epic', 'keep', 0.6, F2 + 2), at(K.x - 7, K.z - 7, 'rare', 'keep', 0.9, F2 + 2), at(K.x + 2, K.z + 6, 'rare', 'keep', 0.6, F2 + 2),
    at(K.x + 15, K.z + 14, 'common', 'keep'), at(K.x - 16, K.z + 10, 'uncommon', 'keep', 0.6),
    // the King’s Vault: the dead king’s treasury, under his guard
    at(K.x, K.z - 5, 'vault', 'vault', 1, VY + 2), at(K.x - 5, K.z - 5, 'epic', 'vault', 0.8, VY + 2), at(K.x + 5, K.z - 5, 'epic', 'vault', 0.8, VY + 2),
    // Marrowby: a chest in most houses, the chapel’s better
    at(V.x - 11, V.z - 13, 'common', 'village'), at(V.x - 1, V.z - 15, 'uncommon', 'village', 0.8), at(V.x + 8, V.z - 14, 'common', 'village', 0.8),
    at(V.x + 17, V.z - 5, 'uncommon', 'village', 0.8), at(V.x + 17, V.z + 7, 'common', 'village'), at(V.x - 12, V.z + 10, 'uncommon', 'village', 0.7),
    at(V.x + 7, V.z + 14, 'common', 'village', 0.8), at(V.x - 2, V.z + 19, 'rare', 'village', 0.9),
    // the Long Wall: the gatehouse’s lookouts and the broken towers
    at(-4, W.z - 1, 'uncommon', 'wall', 0.8, FK_RING_Y + 12), at(4, W.z - 1, 'uncommon', 'wall', 0.8, FK_RING_Y + 12),
    at(W.x0 - 5, W.z - 3, 'uncommon', 'wall', 0.7), at(W.x1 + 5, W.z - 5, 'rare', 'wall', 0.6),
    // the King’s Chase: the hunters' lodge, and what the hunters left in the wood
    at(C.x - 4, C.z + 5, 'uncommon', 'chase'), at(C.x + 2, C.z + 11, 'common', 'chase'), at(C.x - 18, C.z - 12, 'common', 'chase', 0.7), at(C.x - 10, C.z + 24, 'uncommon', 'chase', 0.6),
    // Brackwater: the cairn on its island, through the gas
    at(G.x + 1, G.z - 1, 'epic', 'bog', 0.9), at(G.x + 9, G.z + 8, 'rare', 'bog', 0.6),
    // along the roads and the shore
    at(0, -30, 'common', 'roads', 0.6), at(28, 1, 'common', 'roads', 0.6), at(-1, 34, 'common', 'roads', 0.6), at(-30, -2, 'common', 'roads', 0.6),
    at(30, -38, 'uncommon', 'roads', 0.5), at(36, 44, 'common', 'roads', 0.5), at(-40, 40, 'common', 'roads', 0.5), at(62, -40, 'uncommon', 'roads', 0.4),
  ],
  hazards: [{ kind: 'gas', x: X + G.x, z: Z + G.z, r: G.r - 4, patches: 7 }],
  guards: [{ x: X + K.x + 0.5, z: Z + K.z - 1.5, from: VY + 2, name: 'The Crowned Dead' }],
  // (the keep's hall and its door on the south side, then the bailey and its gate on the road: world/sites.ts buildForgottenKingdom)
  ways: [
    { x0: X + K.x - K.w / 2, z0: Z + K.z - K.d / 2, x1: X + K.x + K.w / 2 - 1, z1: Z + K.z + K.d / 2 - 1, in: [X + K.x + 0.5, Z + K.z + K.d / 2 - 2.5], out: [X + K.x + 0.5, Z + K.z + K.d / 2 + 1.5] },
    { x0: X + K.x - K.w / 2 - 7, z0: Z + K.z - K.d / 2 - 9, x1: X + K.x + K.w / 2 + 6, z1: Z + K.z + K.d / 2 + 11, in: [X + K.x + 0.5, Z + K.z + K.d / 2 + 8.5], out: [X + K.x + 0.5, Z + K.z + K.d / 2 + 13.5] },
  ],
  zones: { ring: 'the Crown Ring', keep: 'Kingsfall Keep', vault: 'the King’s Vault', village: 'Marrowby', wall: 'the Long Wall', chase: 'the King’s Chase', bog: 'Brackwater', roads: 'the roads' },
};

export const ARENAS: ArenaDef[] = [FORGOTTEN_KINGDOM];
export const ARENA_BY_ID = new Map(ARENAS.map((a) => [a.id, a]));

// ------------------------------------------------------------------ Chests and what’s in them

/**
 * A chest tier: how many things it holds, and the odds for each thing’s make. A piece of gear’s quality is one of
 * Worn, Fine, Superior or Masterwork (data/gear.ts QUALITY: common to epic) or, from the vault alone, Masterwork with
 * a third-strength enchantment, which reads legendary. kinds: how likely each thing is to be a weapon, a piece of
 * armour or supplies.
 */
export interface ChestTierDef { name: string; items: [number, number]; quality: [number, number, number, number, number]; kinds: { weapon: number; armour: number; supplies: number }; supplies: string[] }
export const CHEST_TIERS: Record<ChestTier, ChestTierDef> = {
  common: { name: 'Plain chest', items: [2, 3], quality: [70, 30, 0, 0, 0], kinds: { weapon: 3, armour: 4, supplies: 5 }, supplies: ['sv_ration', 'sv_ration', 'sv_mend'] },
  uncommon: { name: 'Banded chest', items: [2, 4], quality: [25, 55, 20, 0, 0], kinds: { weapon: 3, armour: 4, supplies: 4 }, supplies: ['sv_ration', 'sv_mend', 'sv_mend', 'sv_cordial'] },
  rare: { name: 'Iron-bound chest', items: [3, 4], quality: [0, 35, 50, 15, 0], kinds: { weapon: 3, armour: 4, supplies: 3 }, supplies: ['sv_mend', 'sv_cordial', 'sv_tonic', 'sv_ward'] },
  epic: { name: 'Gilded chest', items: [3, 5], quality: [0, 0, 40, 52, 8], kinds: { weapon: 3, armour: 4, supplies: 2 }, supplies: ['sv_cordial', 'sv_tonic', 'sv_ward'] },
  vault: { name: 'The king’s strongbox', items: [4, 5], quality: [0, 0, 10, 55, 35], kinds: { weapon: 4, armour: 4, supplies: 1 }, supplies: ['sv_cordial', 'sv_tonic'] },
};
export const TIER_COLOR: Record<ChestTier, string> = { common: '#8a6a44', uncommon: '#5a7a4a', rare: '#3a5a8a', epic: '#6a3a8a', vault: '#b8862a' };

/** What every adventurer starts with: a worn sword and a ration. */
export const STARTING_KIT = { weapon: 'worn_sword', items: [['sv_ration', 1]] as [string, number][] };

// ------------------------------------------------------------------ The rivals

export interface RivalDef {
  id: string;
  name: string;
  /** Who they are, in a line: the match’s roster shows it. */
  who: string;
  /** How they fight: a blade (lunge), a heavy weapon (charge), a shield (guard), thrown axes (throw), a hedge-witch’s bolts (cast). */
  style: 'blade' | 'heavy' | 'shield' | 'thrower' | 'witch';
  look: Partial<Appearance>;
  held: HeldItem;
  offhand?: OffhandModel;
  /** What they say: when they first go for someone, and when they go down. */
  bark: string;
  last: string;
}
const SHIELD: OffhandModel = { family: 'round', face: '#6a4a2a', rim: '#8a8a8a' };
const TOME: OffhandModel = { family: 'tome', face: '#3a2a4a', rim: '#c8a050' };
export const RIVALS: RivalDef[] = [
  { id: 'coyne', name: 'Mabyn Coyne', who: 'A Gullmouth net-mender’s daughter. She has been crowned twice and spent it both times.', style: 'blade', held: 'sword', look: { frame: 'f', skin: '#d8a880', hair: '#7a3a1e', hairStyle: 4, tunic: '#2a4a5a', trim: '#c8b890', trousers: '#2a2a30', hat: 'kerchief', hatColor: '#3a6a7a', lashes: true, build: 0.95 }, bark: 'Nothing personal. Well. A bit.', last: 'Tell my mother I won.' },
  { id: 'thorley', name: 'Benedict Thorley', who: 'Twenty years in the Charter’s foot. He says this is the last time, and has said it before.', style: 'heavy', held: 'bronzeSword', look: { skin: '#c8946a', hair: '#8a8478', hairStyle: 2, facial: 3, tunic: '#5a2a22', trim: '#a89060', trousers: '#3a3028', shoulderPads: '#6a6258', age: 0.7, build: 1.25, height: 1.04 }, bark: 'Form up, then. Just you? Fine.', last: 'Last time. I did say.' },
  { id: 'wenlock', name: 'Roderick Wenlock', who: 'A tollkeeper’s son who fights behind a shield he cut from his father’s gate.', style: 'shield', held: 'sword', offhand: SHIELD, look: { skin: '#e0b894', hair: '#3a2a1e', hairStyle: 1, tunic: '#3a4a2a', trim: '#8a7a5a', trousers: '#2e2a26', hat: 'cap', hatColor: '#2a3a22', build: 1.1 }, bark: 'You’ll not get past this.', last: 'Should have brought the other gate.' },
  { id: 'farr', name: 'Isolde Farr', who: 'Throws hand axes. Never at the same thing twice, because she doesn’t need to.', style: 'thrower', held: 'hatchet', look: { frame: 'f', skin: '#a8704a', hair: '#1a1410', hairStyle: 3, tunic: '#4a3a2a', trim: '#c8a050', trousers: '#2a2620', hat: 'wide', hatColor: '#2a1e18', lashes: true, build: 0.9 }, bark: 'Hold still.', last: 'Huh. Missed.' },
  { id: 'ormsby', name: 'Aveline Ormsby', who: 'A hedge-witch from the Wrath Levels. The Company pretends not to know what she does.', style: 'witch', held: 'none', offhand: TOME, look: { frame: 'f', skin: '#e8d0b0', hair: '#5a6a5a', hairStyle: 4, tunic: '#2a3a2a', trim: '#8aa070', trousers: '#22281e', cape: '#1e2a1e', hat: 'hood', hatColor: '#2a3a2a', lashes: true, age: 0.55 }, bark: 'There you are.', last: 'Oh, that’s not fair.' },
  { id: 'aldred', name: 'Hamo Aldred', who: 'Young, quick, and owes money to everyone on the boat out.', style: 'blade', held: 'sword', look: { skin: '#f0c8a0', hair: '#c89a50', hairStyle: 0, tunic: '#6a4a2a', trim: '#e0c890', trousers: '#3a3028', age: 0.05, build: 0.85 }, bark: 'If I win this, everyone gets paid. So.', last: 'Don’t tell them where I am.' },
  { id: 'strode', name: 'Gwenna Strode', who: 'A Kelderby drover. She fights the way she turns cattle: straight at you, all of her.', style: 'heavy', held: 'hammer', look: { frame: 'f', skin: '#c8946a', hair: '#4a2a1a', hairStyle: 2, tunic: '#4a4a3a', trim: '#8a7a5a', trousers: '#3a3a30', boots: '#2a2218', build: 1.2, height: 1.02 }, bark: 'Hup! Hup! Move!', last: 'Ah, my knee.' },
  { id: 'quenell', name: 'Fulk Quenell', who: 'Twelve contests. Never crowned, never killed. He calls that a living.', style: 'shield', held: 'sword', offhand: SHIELD, look: { skin: '#d8b090', hair: '#6a5a4a', hairStyle: 3, facial: 4, tunic: '#2a2a3a', trim: '#a8a090', trousers: '#22222a', hat: 'wide', hatColor: '#1a1a22', age: 0.6, build: 1.05 }, bark: 'Let’s both be careful, shall we?', last: 'Thirteen. Unlucky.' },
  { id: 'daubeny', name: 'Reynold Daubeny', who: 'A scholar of the old kingdom. He came to see the keep, and the Company only rows out fighters.', style: 'thrower', held: 'none', look: { skin: '#e8c8a8', hair: '#2a2a2a', hairStyle: 1, tunic: '#3a2a4a', trim: '#c8b890', trousers: '#2a2430', hat: 'cap', hatColor: '#3a2a4a', age: 0.35, build: 0.85 }, bark: 'I really only wanted to look at the masonry.', last: 'The keep is older than the wall. Tell someone.' },
  { id: 'pomfret', name: 'Cressida Pomfret', who: 'She bets on herself every time, at long odds, through a friend.', style: 'witch', held: 'none', offhand: TOME, look: { frame: 'f', skin: '#c08860', hair: '#2a1a14', hairStyle: 4, tunic: '#5a2a4a', trim: '#e0c890', trousers: '#2a2028', cape: '#3a1a2a', lashes: true, build: 0.95 }, bark: 'You’re worth twelve to one. Nothing personal.', last: 'There goes the money.' },
  { id: 'laskey', name: 'Godric Laskey', who: 'A gravedigger from Carne. Nothing on the isle frightens him, which is its own kind of trouble.', style: 'blade', held: 'bronzeSword', look: { skin: '#b8a890', hair: '#1a1a1a', hairStyle: 2, facial: 2, tunic: '#2a2a2a', trim: '#5a5a5a', trousers: '#1e1e1e', boots: '#141414', age: 0.45, build: 1.1, height: 1.06 }, bark: 'I’ve buried better.', last: 'Dig it deep.' },
];

// ------------------------------------------------------------------ What a match pays

/** Renown for a match (it ranks you in the season, and nothing else): for playing, for each rival you put down, and for where you finished. */
export const RENOWN = { played: 20, kill: 12, top6: 25, top3: 50, crowned: 120 };
/** A season’s ranks by renown (the Survival tab shows yours). */
export const RANKS: [number, string][] = [[0, 'Hopeful'], [300, 'Contender'], [900, 'Veteran'], [2200, 'Champion'], [5000, 'Crowned']];
export const rankOf = (renown: number): string => { let r = RANKS[0][1]; for (const [n, name] of RANKS) if (renown >= n) r = name; return r; };
/** The season: the quarter of the year (renown starts again each one; lifetime numbers don’t). */
export function seasonOf(now = Date.now()): { id: string; name: string; ends: number } {
  const d = new Date(now), y = d.getUTCFullYear(), q = Math.floor(d.getUTCMonth() / 3);
  const NAMES = ['Winter', 'Spring', 'Summer', 'Autumn'];
  return { id: `${y}q${q + 1}`, name: `${NAMES[q]} ${y}`, ends: Date.UTC(y, (q + 1) * 3, 1) };
}
/** Experience: kills' worth at your level, for being there, for each rival down, and for how far you got. */
export const MATCH_XP = { played: 5, kill: 3, top6: 3, top3: 6, crowned: 10 };
/** Marks: only the day’s first match pays any (twice for a crown), so the isle is never a mint. */
export const dailyMarks = (L: number, crowned: boolean) => Math.round((12 + L * 1.2) * (crowned ? 2 : 1));
