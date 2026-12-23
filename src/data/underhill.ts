import { utcWeek } from './calendar';
import type { EnemyDef, EnemyType } from './gameplay';

// UNDER THE HILL (gd-underhill): the first raid, for ten (docs/CONTINENT3.md, chapter 7; the halls are world/underhill.ts,
// the fights are in data/dungeons.ts, the rooms in data/rooms.ts, the run is game/Dungeons.ts). Two to hold, two to heal,
// six to hit; henchmen take any place nobody else does, so one player can see all of it.
//
// What a raid has that a dungeon hasn't:
// - trials inside its fights: a boss shuts itself away, and the group must hold several places at once to get at it again
//   (a henchman takes every place but yours);
// - a thing to take after each of the first three fights, one of three, for the rest of the run (BOONS);
// - its rewards by the week: each boss gives a piece of the raid's own gear and its scales the first time it goes down in a
//   week, once on normal and once on veteran. Go down as often as you like; it pays marks after that.

export type UnderhillFoeType = 'uh_stoker' | 'uh_fitter' | 'uh_brood' | 'uh_hatchling' | 'uh_rootling' | 'uh_glassling' | 'uh_renzi' | 'uh_halfwing' | 'uh_graft' | 'uh_mother';

const deep = () => ({ respawn: 99999, loot: [] as EnemyDef['loot'], leash: 70 });
// The Corvo's deep shift: canvas and brass, soaked to the knee, scarves over the mouth for the steam
const SHIFT = { skin: '#c8946a', tunic: '#3a3a40', trim: '#b8902a', trousers: '#2a2624', boots: '#1a1614', gloves: '#4a3626', apron: true, hat: 'kerchief' as const, hatColor: '#7a6a50' };

export const UNDERHILL_FOES: Record<UnderhillFoeType, EnemyDef> = {
  uh_stoker: { ...deep(), type: 'uh_stoker' as EnemyType, model: 'bandit', look: { ...SHIFT, build: 1.2, facial: 3 }, held: 'hammer', name: 'Deep-shift stoker', level: 100, hp: 5200, damage: 104, speed: 4.8, aggro: 13,
    attack: 'lunge', windup: 0.6, range: 2.8, cooldown: 1.7, xp: 1500, marks: [24, 44] },
  uh_fitter: { ...deep(), type: 'uh_fitter' as EnemyType, model: 'bandit', look: { ...SHIFT, frame: 'f', hair: '#4a3020', hairStyle: 4, lashes: true, tunic: '#4a4a50', build: 0.98 }, held: 'none', name: 'Deep-shift fitter', level: 100, hp: 4000, damage: 98, speed: 4.6, aggro: 14,
    attack: 'throw', blast: 2.2, shot: '#e8f4ff', windup: 1.0, range: 12, cooldown: 2.6, xp: 1450, marks: [23, 42] },
  uh_brood: { ...deep(), type: 'uh_brood' as EnemyType, model: 'drake', palette: { a: '#2a2628', b: '#7a3a20', c: '#ff8a3a' }, scale: 1.25, name: 'Hill drake', level: 100, hp: 5600, damage: 106, speed: 5.4, aggro: 14,
    attack: 'lunge', windup: 0.55, range: 3.0, cooldown: 1.6, xp: 1550, marks: [24, 44] },
  uh_hatchling: { ...deep(), type: 'uh_hatchling' as EnemyType, model: 'drake', palette: { a: '#4a4446', b: '#a86a40', c: '#ffb060' }, scale: 0.6, name: 'Hatchling', level: 100, hp: 1900, damage: 66, speed: 6.4, aggro: 14,
    attack: 'lunge', windup: 0.45, range: 2.3, cooldown: 1.3, xp: 700, marks: [10, 18] },
  uh_rootling: { ...deep(), type: 'uh_rootling' as EnemyType, model: 'golem', palette: { a: '#5a4a34', b: '#4a7a3a', c: '#7af08c' }, scale: 1.0, name: 'Root-stock', level: 100, hp: 6200, damage: 112, speed: 3.6, aggro: 12,
    attack: 'slam', windup: 0.9, range: 3.4, cooldown: 2.2, xp: 1600, marks: [25, 45] },
  uh_glassling: { ...deep(), type: 'uh_glassling' as EnemyType, model: 'jelly', palette: { a: '#e8f4ec', b: '#7af0b8', glow: true }, scale: 1.1, name: 'Lit shard', level: 100, hp: 2600, damage: 92, speed: 3.4, aggro: 13,
    attack: 'cast', bolt: '#a8ffd8', windup: 1.1, range: 12, cooldown: 2.8, xp: 1200, marks: [18, 34] },

  // The engineer of the deep engine, who was told to stop by the city and told to go on by the bank, and went on
  uh_renzi: { ...deep(), type: 'uh_renzi' as EnemyType, model: 'bandit', look: { skin: '#d0a07a', hair: '#8a8078', hairStyle: 1, facial: 5, tunic: '#26262c', trim: '#b8902a', shirt: '#c8c0b0', trousers: '#22201e', boots: '#161412', gloves: '#5a4028', apron: true, build: 1.3, height: 1.06, age: 0.65 }, held: 'hammer', scale: 1.5,
    name: 'Benno Renzi', level: 100, hp: 125000, damage: 158, speed: 4.6, aggro: 15, leash: 46, attack: 'lunge', windup: 0.7, range: 3.6, cooldown: 1.9, xp: 26000, marks: [210, 320], elite: true, phases: [] },
  // The oldest of the brood. A wing that healed short: she never flew, so she stayed
  uh_halfwing: { ...deep(), type: 'uh_halfwing' as EnemyType, model: 'drake', palette: { a: '#6a6664', b: '#a89a88', c: '#ff9a4a' }, scale: 3.4, girth: 1.4, name: 'Halfwing', level: 100, hp: 145000, damage: 164, speed: 4.4, aggro: 16, leash: 46,
    attack: 'slam', windup: 0.95, range: 5, cooldown: 2.2, signature: 9, xp: 29000, marks: [230, 340], elite: true, phases: [] },
  // Where the bank drove a plate of the ship's warm glass into the green: roots, rock and glass, grown into one thing
  uh_graft: { ...deep(), type: 'uh_graft' as EnemyType, model: 'golem', palette: { a: '#4a3c2a', b: '#3e6a34', c: '#c8ffe0' }, scale: 3.3, girth: 1.3, name: 'The Graft', level: 100, hp: 160000, damage: 168, speed: 3.4, aggro: 16, leash: 46,
    attack: 'slam', windup: 1.0, range: 5.2, cooldown: 2.3, signature: 9, xp: 31000, marks: [240, 360], elite: true, phases: [] },
  // The Old Mother of Serra: the dragon of the sky passes, the crypt and the Hill, in her own bed
  uh_mother: { ...deep(), type: 'uh_mother' as EnemyType, model: 'dragon', palette: { a: '#3b3030', b: '#8a3a22', c: '#ff8a3a' }, scale: 8.5, girth: 3.6, name: 'The Old Mother', level: 100, hp: 330000, damage: 170, speed: 2.4, aggro: 24, leash: 60,
    attack: 'throw', blast: 3.6, shot: '#ff9a3a', windup: 1.4, range: 16, cooldown: 2.6, signature: 10, xp: 70000, marks: [520, 780], elite: true, phases: [] },
};

/** One of three things to take after a fight, for the rest of the run: yours alone, and any henchmen's with you. Take the same one twice and it counts twice. */
export type BoonId = 'stone' | 'bark' | 'sap';
export interface Boon { id: BoonId; name: string; label: string; taken: string; color: string; /** Shares: blows landed, blows taken, health mended a second in a fight. */ hit?: number; guard?: number; mend?: number }
export const BOONS: Record<BoonId, Boon> = {
  stone: { id: 'stone', name: 'A warm stone', label: 'Take a warm stone (your blows land 12% harder)', color: '#ff9a4a', hit: 0.12,
    taken: 'You put the stone in your glove. It’s as warm as a loaf. Your blows land 12% harder until you leave the Hill.' },
  bark: { id: 'bark', name: 'A strip of bark', label: 'Take a strip of bark (blows hurt you 12% less)', color: '#c8a070', guard: 0.12,
    taken: 'You tie the bark round your arm, the way the Sallows do. Blows hurt you 12% less until you leave the Hill.' },
  sap: { id: 'sap', name: 'A mouthful of sap', label: 'Take a mouthful of sap (you mend 1% of your health a second in a fight)', color: '#7af08c', mend: 0.01,
    taken: 'It tastes of green walnuts and iron. You mend 1% of your health a second in a fight until you leave the Hill.' },
};

// ---------------------------------------------------------------- The week
/** What the raid's bosses shed: spent with Ines Sarto on Cellar Row (content/underhill.ts). */
export const SCALE = 'mother_scale';
/** Scales a boss gives the first time it goes down in a week: the first three, and the last; twice that on veteran. */
export const SCALES = { boss: 2, last: 6, vet: 2 };
/** Sarto's prices, in scales. */
export const SCALE_PRICE = { armour: 10, weapon: 12, mount: 60 };
/** Your week in a raid: which bosses have paid you (bit i), on normal and on veteran. */
export interface RaidWeek { n: number; normal: number; vet: number }
export const raidFlag = (id: string) => 'raidWeek:' + id;
export function readRaidWeek(v: unknown, week = utcWeek()): RaidWeek {
  const w = v as RaidWeek | undefined;
  return w && typeof w === 'object' && w.n === week ? { n: week, normal: Number(w.normal) || 0, vet: Number(w.vet) || 0 } : { n: week, normal: 0, vet: 0 };
}
