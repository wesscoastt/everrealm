import type { EnemyDef, EnemyType } from './gameplay';

// The creatures of Serra's four group dungeons (data/serraDungeons.ts): the Drowned Abbey, the Pitch's Bottom, the Bone
// Gallery and the Sallow King's Root.

export type SerraFoeType = 'ab_salvor' | 'ab_diver' | 'ab_crab' | 'ab_eel' | 'ab_lamp' | 'ab_vroom' | 'ab_vigil' | 'ab_agnes'
  | 'pb_neighbour' | 'pb_lamper' | 'pb_hound' | 'pb_tusker' | 'pb_outfall' | 'pb_reeve'
  | 'bg_beetle' | 'bg_lizard' | 'bg_cutter' | 'bg_packer' | 'bg_queen' | 'bg_thole' | 'bg_pale'
  | 'rk_beetle' | 'rk_taproot' | 'rk_hand' | 'rk_moth' | 'rk_boatswain' | 'rk_purser' | 'rk_king';

const deep = () => ({ respawn: 99999, loot: [] as EnemyDef['loot'], leash: 70 });
const boss = () => ({ ...deep(), leash: 46, elite: true, phases: [] as NonNullable<EnemyDef['phases']> });
const T = (t: SerraFoeType) => t as EnemyType;
// Vroom's crew: oiled canvas, brass at the collar, and a red cap so you can be found
const CREW = { skin: '#c89878', tunic: '#4a5a54', trim: '#c89a3a', trousers: '#33312c', boots: '#1c1a18', gloves: '#5a4028', hat: 'cap' as const, hatColor: '#a83a2a' };

// Front Street's: ninety years in the tar, and their Sunday clothes still on; the eyes are lamplight on wet black
const STREET = { skin: '#1e1a18', eyes: '#ffb45a', hair: '#141210', tunic: '#26211e', trim: '#3e342a', trousers: '#1c1816', boots: '#12100e' };
// Casper Thole's men: leather aprons white with bone dust
const THOLE = { skin: '#c08a68', tunic: '#5a4a3a', trim: '#e0d4b8', trousers: '#4a4034', boots: '#2a2018', gloves: '#d8ccb0', apron: true };

export const SERRA_FOES: Record<SerraFoeType, EnemyDef> = {
  ab_salvor: { ...deep(), type: T('ab_salvor'), model: 'bandit', look: { ...CREW, build: 1.15, facial: 4 }, held: 'pickaxe', name: 'Vroom’s salvor', level: 100, hp: 3350, damage: 112, speed: 5.0, aggro: 13,
    attack: 'lunge', windup: 0.55, range: 2.8, cooldown: 1.6, xp: 1420, marks: [23, 42] },
  ab_diver: { ...deep(), type: T('ab_diver'), model: 'bandit', look: { ...CREW, tunic: '#6a5a3a', shoulderPads: '#c89a3a', hat: 'hood', hatColor: '#b08a3a', build: 1.25 }, held: 'none', name: 'Helmet diver', level: 100, hp: 2900, damage: 106, speed: 4.2, aggro: 14,
    attack: 'throw', blast: 2.0, shot: '#e0c070', windup: 1.0, range: 12, cooldown: 2.6, xp: 1360, marks: [22, 40] },
  ab_crab: { ...deep(), type: T('ab_crab'), model: 'rustback', palette: { a: '#6a4a44', b: '#c8bca8' }, scale: 1.25, name: 'Cloister crab', level: 100, hp: 3500, damage: 108, speed: 4.0, aggro: 12,
    attack: 'charge', windup: 0.8, range: 7, cooldown: 2.4, xp: 1400, marks: [22, 40] },
  ab_eel: { ...deep(), type: T('ab_eel'), model: 'adder', palette: { a: '#3a4a3a', b: '#c8b45a', c: '#e8f0c0' }, scale: 1.7, name: 'Quire eel', level: 100, hp: 2500, damage: 110, speed: 5.8, aggro: 13,
    attack: 'lunge', windup: 0.45, range: 2.8, cooldown: 1.4, xp: 1300, marks: [20, 38] },
  ab_lamp: { ...deep(), type: T('ab_lamp'), model: 'jelly', palette: { a: '#bfeaf4', b: '#5ac8e8', glow: true }, scale: 1.1, name: 'Vigil lamp', level: 100, hp: 2300, damage: 98, speed: 3.4, aggro: 14,
    attack: 'cast', bolt: '#9fe8ff', windup: 1.1, range: 12, cooldown: 2.8, xp: 1250, marks: [18, 34] },
  // Aletta Vroom, who has raised forty-one wrecks and three bells, and has sold this one already
  ab_vroom: { ...boss(), type: T('ab_vroom'), model: 'bandit', look: { ...CREW, frame: 'f', hair: '#a89a88', hairStyle: 5, lashes: true, tunic: '#26343a', cape: '#3a4a4a', shoulderPads: '#c89a3a', hat: 'wide', hatColor: '#1e2628', build: 1.2, height: 1.06, age: 0.6 }, held: 'hammer', scale: 1.4,
    name: 'Aletta Vroom', level: 100, hp: 41000, damage: 146, speed: 4.8, aggro: 15, attack: 'lunge', windup: 0.7, range: 3.4, cooldown: 1.9, xp: 13000, marks: [142, 214] },
  ab_vigil: { ...boss(), type: T('ab_vigil'), model: 'jelly', palette: { a: '#d8f6ff', b: '#4ab8f0', glow: true }, scale: 4.2, girth: 1.5, name: 'The Vigil Light', level: 100, hp: 47000, damage: 142, speed: 3.2, aggro: 16,
    attack: 'cast', bolt: '#9fe8ff', windup: 1.0, range: 9, cooldown: 2.4, xp: 15000, marks: [148, 226] },
  // The bell, and what lives in her
  ab_agnes: { ...boss(), type: T('ab_agnes'), model: 'bellcrab', palette: { a: '#9a4a36', b: '#a8843c', c: '#4fae8c' }, scale: 2.6, girth: 2.0, name: 'Agnes', level: 101, hp: 60000, damage: 154, speed: 3.6, aggro: 18, leash: 60,
    attack: 'slam', windup: 1.0, range: 5.4, cooldown: 2.3, xp: 18600, marks: [160, 246] },

  // ---- The Pitch's Bottom
  pb_neighbour: { ...deep(), type: T('pb_neighbour'), model: 'bandit', look: { ...STREET, hat: 'wide', hatColor: '#161412', facial: 4, build: 1.05 }, held: 'none', name: 'Front Street neighbour', level: 100, hp: 3300, damage: 110, speed: 4.2, aggro: 12,
    attack: 'lunge', windup: 0.65, range: 2.7, cooldown: 1.7, xp: 1400, marks: [22, 41] },
  pb_lamper: { ...deep(), type: T('pb_lamper'), model: 'bandit', look: { ...STREET, frame: 'f', hairStyle: 4, hat: 'kerchief', hatColor: '#2a2420', apron: true }, held: 'none', name: 'Front Street lamplighter', level: 100, hp: 2600, damage: 104, speed: 4.4, aggro: 14,
    attack: 'throw', blast: 2.2, shot: '#ffa040', windup: 1.0, range: 12, cooldown: 2.6, xp: 1350, marks: [22, 40] },
  pb_hound: { ...deep(), type: T('pb_hound'), model: 'wolf', palette: { a: '#1a1614', b: '#100e0c', c: '#2e2620' }, scale: 1.05, name: 'Somebody’s dog', level: 100, hp: 2300, damage: 102, speed: 6.4, aggro: 15,
    attack: 'lunge', windup: 0.45, range: 2.6, cooldown: 1.4, xp: 1200, marks: [18, 34] },
  // The first thing the Pitch ever took, and it never got over it
  pb_tusker: { ...boss(), type: T('pb_tusker'), model: 'boar', palette: { a: '#1c1814', b: '#0e0c0a', c: '#d8c8a0' }, scale: 3.1, girth: 1.4, name: 'Old Tusker', level: 100, hp: 42000, damage: 148, speed: 5.0, aggro: 16,
    attack: 'charge', windup: 0.9, range: 9, cooldown: 2.4, xp: 13000, marks: [142, 214] },
  pb_outfall: { ...boss(), type: T('pb_outfall'), model: 'golem', palette: { a: '#2a2624', b: '#14100e', c: '#ff8a3a' }, scale: 2.7, girth: 1.2, name: 'The Outfall', level: 100, hp: 49000, damage: 152, speed: 3.4, aggro: 16,
    attack: 'slam', windup: 1.0, range: 4.8, cooldown: 2.3, xp: 15200, marks: [148, 226] },
  // Hendrik Stroop, Reeve of the first Landing, in the ninetieth year of the same meeting
  pb_reeve: { ...boss(), type: T('pb_reeve'), model: 'bandit', look: { ...STREET, tunic: '#1a1614', trim: '#c89a3a', cape: '#1e1816', hat: 'wide', hatColor: '#0e0c0a', facial: 7, build: 1.4, height: 1.12, age: 0.8 }, held: 'hammer', scale: 1.9, name: 'Reeve Stroop', level: 101, hp: 60000, damage: 148, speed: 4.2, aggro: 18, leash: 60,
    attack: 'slam', windup: 0.95, range: 4.6, cooldown: 2.2, xp: 18600, marks: [160, 246] },

  // ---- The Bone Gallery
  bg_beetle: { ...deep(), type: T('bg_beetle'), model: 'rustback', palette: { a: '#1e1a1c', b: '#c84a1e' }, scale: 1.1, name: 'Fire beetle', level: 100, hp: 3100, damage: 106, speed: 4.2, aggro: 12,
    attack: 'charge', windup: 0.8, range: 7, cooldown: 2.4, xp: 1380, marks: [22, 40] },
  bg_lizard: { ...deep(), type: T('bg_lizard'), model: 'lizard', palette: { a: '#3a302e', b: '#e07a3a', c: '#ffb050' }, scale: 1.5, name: 'Lava lizard', level: 100, hp: 2800, damage: 110, speed: 5.8, aggro: 13,
    attack: 'lunge', windup: 0.45, range: 2.8, cooldown: 1.4, xp: 1340, marks: [21, 39] },
  bg_cutter: { ...deep(), type: T('bg_cutter'), model: 'bandit', look: { ...THOLE, hat: 'cap', hatColor: '#e0d4b8', facial: 3, build: 1.15 }, held: 'hatchet', name: 'Thole’s cutter', level: 100, hp: 3400, damage: 112, speed: 5.0, aggro: 13,
    attack: 'lunge', windup: 0.55, range: 2.8, cooldown: 1.6, xp: 1420, marks: [23, 42] },
  bg_packer: { ...deep(), type: T('bg_packer'), model: 'bandit', look: { ...THOLE, frame: 'f', hair: '#6a4a2a', hairStyle: 5, hat: 'kerchief', hatColor: '#a8583a', lashes: true }, held: 'none', name: 'Thole’s packer', level: 100, hp: 2700, damage: 104, speed: 4.6, aggro: 14,
    attack: 'throw', blast: 2.0, shot: '#f0e4c8', windup: 1.0, range: 12, cooldown: 2.6, xp: 1350, marks: [22, 40] },
  bg_queen: { ...boss(), type: T('bg_queen'), model: 'rustback', palette: { a: '#2a1a1a', b: '#ff6a24' }, scale: 3.4, girth: 1.7, name: 'The Forge Queen', level: 100, hp: 43000, damage: 146, speed: 3.8, aggro: 15,
    attack: 'slam', windup: 0.95, range: 4.8, cooldown: 2.2, xp: 13200, marks: [142, 214] },
  bg_thole: { ...boss(), type: T('bg_thole'), model: 'bandit', look: { ...THOLE, tunic: '#3a2a4a', trim: '#f0e4c8', apron: false, cape: '#4a3a5a', hat: 'wide', hatColor: '#2a2030', facial: 5, hair: '#3a2a1e', build: 1.25, height: 1.04, age: 0.5 }, held: 'hatchet', scale: 1.4, name: 'Casper Thole', level: 100, hp: 46000, damage: 148, speed: 5.0, aggro: 15,
    attack: 'lunge', windup: 0.6, range: 3.4, cooldown: 1.8, xp: 15000, marks: [148, 226] },
  // White, and blind, and by herself down here since she was the size of a dog
  bg_pale: { ...boss(), type: T('bg_pale'), model: 'dragon', palette: { a: '#e4dcd0', b: '#f4e8dc', c: '#ffc890' }, scale: 3.4, girth: 1.6, name: 'The Pale Daughter', level: 101, hp: 61000, damage: 154, speed: 3.8, aggro: 18, leash: 60,
    attack: 'slam', windup: 1.0, range: 5.4, cooldown: 2.3, xp: 18800, marks: [160, 246] },

  // ---- The Sallow King's Root
  rk_beetle: { ...deep(), type: T('rk_beetle'), model: 'rustback', palette: { a: '#3a2e22', b: '#8a6a3a' }, scale: 0.9, name: 'Deathwatch beetle', level: 100, hp: 2600, damage: 100, speed: 4.6, aggro: 12,
    attack: 'charge', windup: 0.75, range: 6, cooldown: 2.2, xp: 1280, marks: [20, 38] },
  rk_taproot: { ...deep(), type: T('rk_taproot'), model: 'adder', palette: { a: '#6a5a3e', b: '#a8a06a', c: '#ffe08a' }, scale: 1.6, name: 'Taproot', level: 100, hp: 2500, damage: 108, speed: 5.4, aggro: 13,
    attack: 'lunge', windup: 0.45, range: 2.8, cooldown: 1.4, xp: 1300, marks: [20, 38] },
  rk_hand: { ...deep(), type: T('rk_hand'), model: 'golem', palette: { a: '#7a7058', b: '#5a6e44', c: '#ffe08a' }, scale: 0.92, name: 'Rooted hand', level: 100, hp: 3500, damage: 108, speed: 3.8, aggro: 12,
    attack: 'slam', windup: 0.85, range: 3.2, cooldown: 2.0, xp: 1500, marks: [23, 42] },
  rk_moth: { ...deep(), type: T('rk_moth'), model: 'moth', palette: { a: '#d8d0b8', b: '#f4ecd0', c: '#8a8064' }, scale: 1.2, name: 'Blanket moth', level: 100, hp: 2300, damage: 98, speed: 5.0, aggro: 14,
    attack: 'throw', blast: 1.9, shot: '#f4ecd0', windup: 0.9, range: 12, cooldown: 2.5, xp: 1260, marks: [18, 34] },
  rk_boatswain: { ...boss(), type: T('rk_boatswain'), model: 'golem', palette: { a: '#6a6250', b: '#7a8a5a', c: '#ffd060' }, scale: 2.2, girth: 1.1, name: 'The Boatswain', level: 100, hp: 44000, damage: 148, speed: 3.8, aggro: 15,
    attack: 'slam', windup: 0.95, range: 4.4, cooldown: 2.2, xp: 13200, marks: [142, 214] },
  rk_purser: { ...boss(), type: T('rk_purser'), model: 'moth', palette: { a: '#e8dcc0', b: '#fff4d8', c: '#a89468' }, scale: 4.0, girth: 1.5, name: 'The Purser', level: 100, hp: 45000, damage: 142, speed: 4.6, aggro: 16,
    attack: 'throw', blast: 2.6, shot: '#fff4d8', windup: 1.0, range: 11, cooldown: 2.4, xp: 15000, marks: [148, 226] },
  rk_king: { ...boss(), type: T('rk_king'), model: 'golem', palette: { a: '#6e5a3a', b: '#d8a83a', c: '#ffe08a' }, scale: 3.3, girth: 1.4, name: 'The Sallow King', level: 101, hp: 59000, damage: 148, speed: 3.2, aggro: 18, leash: 60,
    attack: 'slam', windup: 1.05, range: 5.6, cooldown: 2.4, xp: 19000, marks: [160, 246] },
};
