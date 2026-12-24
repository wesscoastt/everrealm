import type { EnemyDef, EnemyType, REGION_SPAWNS } from './gameplay';
import type { ItemDef } from './items';

// Serra's own wildlife and the people who live off the road there (docs/CONTINENT3.md "New creatures"): seven regions, each with
// its own, on the bodies of entities/voxcreatures.ts and entities/serraCreatures.ts. Then what comes up out of the stones
// (data/lids.ts), the rare ones with names, and the four great beasts.

export type SerraWildType =
  | 'strandhound' | 'shinglecrab' | 'seafret' | 'hookerman' | 'candler'
  | 'mossstag' | 'owlbear' | 'bogcandle' | 'withyman' | 'greenwife'
  | 'vineboar' | 'cypressfox' | 'hillbrood' | 'bonepicker' | 'pipewarden'
  | 'shelfgoat' | 'shelfbat' | 'limecairn' | 'stairlynx' | 'goatwhistler'
  | 'canesnake' | 'mudcrab' | 'canopymonkey' | 'caneboar' | 'overseer'
  | 'tarwight' | 'tarhound' | 'tarsnake' | 'lampfly' | 'pitchdrawer'
  | 'firebeetle' | 'lavalizard' | 'reachbrood' | 'clinkercairn' | 'glasscutter'
  | 'lidroot' | 'lidthorn' | 'lidswarm' | 'lidbloom' | 'tapman'
  | 'r_dogger' | 'r_oldbarred' | 'r_alderman' | 'r_nanny' | 'r_pickpocket' | 'r_sunday' | 'r_kiln'
  | 'jacktarry' | 'verderer' | 'oldbellows' | 'elevenboats';

const T = (t: SerraWildType) => t as EnemyType;
const wild = (t: SerraWildType, level: number, hp: number, damage: number, xp: number) => ({ type: T(t), level, hp, damage, xp, marks: [17, 31] as [number, number], leash: 32, respawn: 140 });
const lamp = (glow: string): EnemyDef['offhand'] => ({ family: 'lantern', face: '#3a3020', rim: '#2a2218', glow });

export const SERRA_WILDS: Record<SerraWildType, EnemyDef> = {
  // ---- The Shingle Coast
  strandhound: { ...wild('strandhound', 92, 2900, 88, 1240), model: 'wolf', palette: { a: '#8a8a80', b: '#5a5a54', c: '#d8d4c4' }, scale: 1.0, name: 'Strand hound', speed: 6.2, aggro: 13,
    attack: 'lunge', windup: 0.5, range: 2.8, cooldown: 1.5, loot: [{ item: 'wolf_pelt', chance: 0.7 }] },
  shinglecrab: { ...wild('shinglecrab', 92, 3500, 90, 1300), model: 'rustback', palette: { a: '#7a8486', b: '#d8c8a8' }, scale: 1.3, name: 'Shingle crab', speed: 3.6, aggro: 9,
    attack: 'charge', windup: 0.8, range: 7.5, cooldown: 2.4, loot: [{ item: 'crab_shell', chance: 0.8 }] },
  seafret: { ...wild('seafret', 91, 2300, 82, 1160), model: 'jelly', palette: { a: '#e0e8ea', b: '#9ab0b8', glow: true }, scale: 1.3, name: 'Sea-fret', speed: 2.8, aggro: 12,
    attack: 'cast', bolt: '#d8f0f8', windup: 1.1, range: 12, cooldown: 2.8, loot: [{ item: 'jelly_residue', chance: 0.6 }] },
  hookerman: { ...wild('hookerman', 93, 3000, 92, 1320), model: 'bandit', look: { skin: '#b88a6a', tunic: '#4a5a5e', trim: '#8a7a5a', trousers: '#33353a', boots: '#22201c', hat: 'bobble', hatColor: '#7a3a2a', facial: 5, build: 1.1 }, held: 'hatchet', name: 'Shingle hooker', speed: 5.0, aggro: 13,
    attack: 'lunge', windup: 0.6, range: 3.4, cooldown: 1.7, loot: [{ item: 'raw_mackerel', chance: 0.4 }, { item: 'bread', chance: 0.3 }] },
  candler: { ...wild('candler', 94, 2500, 90, 1400), model: 'bandit', look: { frame: 'f', skin: '#c89a78', hair: '#6a4a2a', hairStyle: 4, tunic: '#5a4a5a', trim: '#d8a040', trousers: '#3a3438', boots: '#22201c', cape: '#3a3a44', hat: 'hood', hatColor: '#3a3a44' }, held: 'none', offhand: lamp('#ffc060'), name: 'False-light woman', speed: 4.4, aggro: 14,
    attack: 'cast', bolt: '#ffc060', windup: 1.2, range: 13, cooldown: 2.8, loot: [{ item: 'lamp_oil', chance: 0.4 }] },

  // ---- The Sallow Wood
  mossstag: { ...wild('mossstag', 94, 3300, 94, 1380), model: 'stag', palette: { a: '#6a5236', b: '#5a7a34', c: '#9ac04a' }, scale: 1.0, name: 'Moss-stag', speed: 6.4, aggro: 8,
    attack: 'charge', windup: 0.8, range: 8, cooldown: 2.4, loot: [{ item: 'elder_logs', chance: 0.4 }, { item: 'boar_hide', chance: 0.5 }] },
  owlbear: { ...wild('owlbear', 96, 4400, 104, 1700), model: 'owlbear', palette: { a: '#8a6a44', b: '#4a3624', c: '#e4d4b0' }, scale: 1.2, name: 'Owl-bear', speed: 5.0, aggro: 11,
    attack: 'slam', windup: 0.85, range: 3.4, cooldown: 2.3, loot: [{ item: 'bear_pelt', chance: 0.8 }] },
  bogcandle: { ...wild('bogcandle', 93, 2100, 84, 1180), model: 'jelly', palette: { a: '#d8f0a0', b: '#6a9a3a', glow: true }, scale: 0.9, name: 'Bog candle', speed: 3.0, aggro: 12,
    attack: 'throw', blast: 2.0, shot: '#d8f080', windup: 1.0, range: 11, cooldown: 2.6, loot: [{ item: 'jelly_residue', chance: 0.6 }] },
  withyman: { ...wild('withyman', 95, 3900, 98, 1520), model: 'golem', palette: { a: '#6a5a3a', b: '#4a5a2a', c: '#b8d060' }, scale: 1.0, name: 'Withy man', speed: 3.8, aggro: 10,
    attack: 'slam', windup: 0.95, range: 3.4, cooldown: 2.3, loot: [{ item: 'elder_logs', chance: 0.8 }] },
  greenwife: { ...wild('greenwife', 95, 3000, 88, 1500), model: 'bandit', look: { frame: 'f', skin: '#a8a878', eyes: '#c8f060', hair: '#4a5a2a', hairStyle: 5, tunic: '#4a5a34', trim: '#9ab06a', trousers: '#3a3a2a', boots: '#2e281c', cape: '#3a4a2a', age: 0.8 }, held: 'none', offhand: lamp('#b8f060'), role: 'mend', name: 'Green-wife', speed: 4.2, aggro: 13,
    attack: 'cast', bolt: '#b8f060', windup: 1.4, range: 13, cooldown: 3.0, loot: [{ item: 'chanterelles', chance: 0.5 }] },

  // ---- The Hill Country
  vineboar: { ...wild('vineboar', 95, 3500, 96, 1380), model: 'boar', palette: { a: '#5a3a30', b: '#2e2420', c: '#d8c8a0' }, scale: 1.2, name: 'Vine boar', speed: 4.8, aggro: 10,
    attack: 'charge', windup: 0.7, range: 7, cooldown: 2.3, loot: [{ item: 'boar_hide', chance: 0.8 }] },
  cypressfox: { ...wild('cypressfox', 94, 2500, 90, 1240), model: 'wolf', palette: { a: '#b8783a', b: '#4a2e1e', c: '#f0e0c0' }, scale: 0.8, name: 'Cypress fox', speed: 6.8, aggro: 12,
    attack: 'lunge', windup: 0.45, range: 2.6, cooldown: 1.4, loot: [{ item: 'wolf_pelt', chance: 0.6 }] },
  hillbrood: { ...wild('hillbrood', 97, 3700, 102, 1620), model: 'drake', palette: { a: '#5a2a24', b: '#c89a6a', c: '#ff9040' }, scale: 1.1, name: 'Hill brood', speed: 5.0, aggro: 13,
    attack: 'throw', blast: 2.2, shot: '#ff9040', windup: 1.0, range: 12, cooldown: 2.6, loot: [{ item: 'drake_scale', chance: 0.6 }] },
  bonepicker: { ...wild('bonepicker', 96, 3100, 98, 1440), model: 'bandit', look: { skin: '#c09070', tunic: '#7a6a4a', trim: '#a83a2a', trousers: '#4a4034', boots: '#2a2018', hat: 'wide', hatColor: '#5a4a34', facial: 4, build: 1.0 }, held: 'sword', name: 'Ruin picker', speed: 5.4, aggro: 13,
    attack: 'lunge', windup: 0.5, range: 2.7, cooldown: 1.5, loot: [{ item: 'silver_ore', chance: 0.4 }, { item: 'olive_bread', chance: 0.3 }] },
  pipewarden: { ...wild('pipewarden', 97, 3400, 100, 1540), model: 'bandit', look: { skin: '#d0a080', tunic: '#2a2a3a', trim: '#b8902a', trousers: '#22222a', boots: '#16161a', shoulderPads: '#b8902a', hat: 'cap', hatColor: '#1e1e2a', build: 1.2 }, held: 'hammer', offhand: { family: 'heater', face: '#2a2a3a', rim: '#b8902a', boss: '#d8b050' }, role: 'guard', name: 'Pipe warden', speed: 4.6, aggro: 13,
    attack: 'slam', windup: 0.9, range: 3.2, cooldown: 2.2, loot: [{ item: 'iron_ore', chance: 0.5 }] },

  // ---- The Shelves
  shelfgoat: { ...wild('shelfgoat', 95, 3200, 94, 1300), model: 'goat', palette: { a: '#d8d0bc', b: '#4a4238', c: '#8a7a5a' }, scale: 1.15, name: 'Shelf goat', speed: 5.6, aggro: 7,
    attack: 'charge', windup: 0.75, range: 8, cooldown: 2.3, loot: [{ item: 'boar_hide', chance: 0.6 }] },
  shelfbat: { ...wild('shelfbat', 95, 2300, 90, 1220), model: 'bat', palette: { a: '#7a6a54', b: '#c8b48a', c: '#ffd070' }, scale: 1.4, name: 'Shelf bat', speed: 5.8, aggro: 13,
    attack: 'lunge', windup: 0.45, range: 2.8, cooldown: 1.5, loot: [{ item: 'spider_silk', chance: 0.2 }, { item: 'white_chip', chance: 0.3 }] },
  limecairn: { ...wild('limecairn', 97, 4500, 104, 1680), model: 'golem', palette: { a: '#d0c4a4', b: '#a88a5a', c: '#ffd878' }, scale: 1.1, name: 'Lime cairn', speed: 3.4, aggro: 10,
    attack: 'slam', windup: 1.0, range: 3.6, cooldown: 2.4, loot: [{ item: 'white_chip', chance: 1, min: 1, max: 2 }] },
  stairlynx: { ...wild('stairlynx', 96, 2900, 98, 1380), model: 'wolf', palette: { a: '#c8b088', b: '#8a6a4a', c: '#f0e8d8' }, scale: 1.0, name: 'Canyon lynx', speed: 6.6, aggro: 13,
    attack: 'lunge', windup: 0.45, range: 3.0, cooldown: 1.5, loot: [{ item: 'wolf_pelt', chance: 0.7 }] },
  goatwhistler: { ...wild('goatwhistler', 97, 3000, 92, 1560), model: 'bandit', look: { skin: '#b07a50', tunic: '#c8b48a', trim: '#8a3a24', trousers: '#6a5a44', boots: '#3a2e20', hat: 'straw', cape: '#a8946a', facial: 6 }, held: 'none', role: 'summon', calls: T('shelfgoat'), callN: 2, name: 'Goat-whistler', speed: 4.6, aggro: 14,
    attack: 'cast', bolt: '#ffe0a0', windup: 1.2, range: 12, cooldown: 3.0, loot: [{ item: 'olive_bread', chance: 0.4 }] },

  // ---- The Cane Coast
  canesnake: { ...wild('canesnake', 97, 2700, 102, 1360), model: 'adder', palette: { a: '#7a9a3a', b: '#d8d060', c: '#ffe08a' }, scale: 1.5, name: 'Cane snake', speed: 5.6, aggro: 10,
    attack: 'lunge', windup: 0.45, range: 3.0, cooldown: 1.4, loot: [{ item: 'adder_skin', chance: 0.8 }] },
  mudcrab: { ...wild('mudcrab', 98, 4600, 104, 1640), model: 'rustback', palette: { a: '#5a4630', b: '#a8743c' }, scale: 1.9, name: 'Mud crab', speed: 3.4, aggro: 9,
    attack: 'charge', windup: 0.9, range: 9, cooldown: 2.5, loot: [{ item: 'crab_shell', chance: 1, min: 1, max: 2 }] },
  canopymonkey: { ...wild('canopymonkey', 97, 2200, 74, 1240), model: 'monkey', palette: { a: '#8a5a2e', b: '#e0b060', c: '#c88a6a' }, scale: 1.0, name: 'Canopy monkey', speed: 6.8, aggro: 12, steals: true,
    attack: 'lunge', windup: 0.4, range: 2.6, cooldown: 1.5, loot: [{ item: 'cutting_vine', chance: 0.4 }] },
  caneboar: { ...wild('caneboar', 97, 3700, 100, 1420), model: 'boar', palette: { a: '#4a3a2a', b: '#241c14', c: '#e8d8b0' }, scale: 1.1, name: 'Cane pig', speed: 5.0, aggro: 9,
    attack: 'charge', windup: 0.7, range: 7, cooldown: 2.3, loot: [{ item: 'boar_hide', chance: 0.8 }] },
  overseer: { ...wild('overseer', 98, 3500, 104, 1580), model: 'bandit', look: { skin: '#d8a888', tunic: '#e0d8c0', trim: '#8a2a2a', trousers: '#5a4a3a', boots: '#2a1e16', hat: 'wide', hatColor: '#d8c8a0', facial: 3, build: 1.2 }, held: 'sword', offhand: { family: 'heater', face: '#8a2a2a', rim: '#5a4a3a', boss: '#d8b050' }, role: 'guard', name: 'Turned-off overseer', speed: 4.8, aggro: 14,
    attack: 'lunge', windup: 0.6, range: 2.9, cooldown: 1.7, loot: [{ item: 'olive_bread', chance: 0.3 }, { item: 'lamp_oil', chance: 0.3 }] },

  // ---- The Pitch
  tarwight: { ...wild('tarwight', 98, 3500, 104, 1500), model: 'bandit', look: { skin: '#1e1a18', eyes: '#ffb45a', hair: '#141210', tunic: '#26211e', trim: '#3e342a', trousers: '#1c1816', boots: '#12100e', build: 1.1 }, held: 'none', name: 'Tar-wight', speed: 3.8, aggro: 12,
    attack: 'lunge', windup: 0.7, range: 2.8, cooldown: 1.8, loot: [{ item: 'lamp_oil', chance: 0.5 }] },
  tarhound: { ...wild('tarhound', 97, 2700, 100, 1340), model: 'wolf', palette: { a: '#1a1614', b: '#100e0c', c: '#3e342a' }, scale: 1.05, name: 'Pitch dog', speed: 6.2, aggro: 13,
    attack: 'lunge', windup: 0.5, range: 2.7, cooldown: 1.5, loot: [{ item: 'wolf_pelt', chance: 0.4 }] },
  tarsnake: { ...wild('tarsnake', 98, 2800, 104, 1380), model: 'adder', palette: { a: '#1c1a1e', b: '#5a4a6a', c: '#ffb45a' }, scale: 1.6, name: 'Tar adder', speed: 5.0, aggro: 10,
    attack: 'lunge', windup: 0.5, range: 3.0, cooldown: 1.5, loot: [{ item: 'adder_skin', chance: 0.8 }] },
  lampfly: { ...wild('lampfly', 97, 2200, 92, 1260), model: 'moth', palette: { a: '#3a2e24', b: '#ffb040', c: '#1e1814', glow: true }, scale: 1.2, name: 'Pitch lampfly', speed: 5.0, aggro: 13,
    attack: 'throw', blast: 2.0, shot: '#ffb040', windup: 1.0, range: 12, cooldown: 2.6, loot: [{ item: 'moth_dust', chance: 0.7 }] },
  pitchdrawer: { ...wild('pitchdrawer', 99, 2900, 100, 1560), model: 'bandit', look: { skin: '#8a6a50', tunic: '#3a3430', trim: '#ffa040', trousers: '#2a2622', boots: '#1a1614', gloves: '#1a1614', hat: 'kerchief', hatColor: '#6a2a1a', apron: true }, held: 'none', name: 'Fire-drawer', speed: 4.4, aggro: 14,
    attack: 'cast', bolt: '#ff9030', windup: 1.2, range: 13, cooldown: 2.8, loot: [{ item: 'lamp_oil', chance: 0.6 }] },

  // ---- The Burnt Reach
  firebeetle: { ...wild('firebeetle', 99, 3900, 106, 1580), model: 'rustback', palette: { a: '#1e1a1c', b: '#e0561e' }, scale: 1.3, name: 'Cinder beetle', speed: 4.2, aggro: 10,
    attack: 'charge', windup: 0.8, range: 7.5, cooldown: 2.4, loot: [{ item: 'black_glass', chance: 0.4 }] },
  lavalizard: { ...wild('lavalizard', 99, 3300, 104, 1480), model: 'lizard', palette: { a: '#2a2224', b: '#ff7a30', c: '#ffc060' }, scale: 1.5, name: 'Vent lizard', speed: 5.2, aggro: 11,
    attack: 'lunge', windup: 0.5, range: 3.0, cooldown: 1.6, loot: [{ item: 'lizard_hide', chance: 0.8 }] },
  reachbrood: { ...wild('reachbrood', 100, 4300, 110, 1820), model: 'drake', palette: { a: '#241e20', b: '#a83a1e', c: '#ffb040' }, scale: 1.35, name: 'Reach brood', speed: 5.2, aggro: 13,
    attack: 'throw', blast: 2.4, shot: '#ff7a20', windup: 1.0, range: 13, cooldown: 2.6, loot: [{ item: 'drake_scale', chance: 0.7 }] },
  clinkercairn: { ...wild('clinkercairn', 100, 4900, 112, 1800), model: 'golem', palette: { a: '#2a2628', b: '#5a2a1a', c: '#ff7a20' }, scale: 1.2, name: 'Ash cairn', speed: 3.4, aggro: 10,
    attack: 'slam', windup: 1.0, range: 3.8, cooldown: 2.4, loot: [{ item: 'black_glass', chance: 0.8 }] },
  glasscutter: { ...wild('glasscutter', 100, 3300, 108, 1660), model: 'bandit', look: { skin: '#a8704a', tunic: '#5a3a2e', trim: '#8ae0b0', trousers: '#3a2e28', boots: '#1e1614', gloves: '#8a7a5a', hat: 'kerchief', hatColor: '#d8c8a8', build: 1.1 }, held: 'pickaxe', name: 'Glass thief', speed: 5.2, aggro: 14,
    attack: 'lunge', windup: 0.55, range: 2.9, cooldown: 1.6, loot: [{ item: 'black_glass', chance: 0.6 }] },

  // ---- Out of the stones (data/lids.ts)
  lidroot: { ...wild('lidroot', 97, 3000, 94, 1250), model: 'golem', palette: { a: '#5a4a30', b: '#3a5a24', c: '#a8ff70' }, scale: 0.85, name: 'Rootman', speed: 4.0, aggro: 20, leash: 60, respawn: 9999,
    attack: 'slam', windup: 0.9, range: 3.0, cooldown: 2.2, loot: [{ item: 'green_resin', chance: 0.12 }] },
  lidthorn: { ...wild('lidthorn', 97, 2500, 92, 1150), model: 'wolf', palette: { a: '#3a4a24', b: '#1e2a14', c: '#a8e070' }, scale: 1.1, name: 'Thornback', speed: 6.0, aggro: 20, leash: 60, respawn: 9999,
    attack: 'lunge', windup: 0.5, range: 2.8, cooldown: 1.5, loot: [{ item: 'green_resin', chance: 0.1 }] },
  lidswarm: { ...wild('lidswarm', 96, 1500, 80, 900), model: 'moth', palette: { a: '#6a9a3a', b: '#c8ff90', c: '#3a4a24', glow: true }, scale: 0.8, name: 'Seam-moth', speed: 5.4, aggro: 20, leash: 60, respawn: 9999,
    attack: 'lunge', windup: 0.45, range: 2.6, cooldown: 1.5, loot: [{ item: 'green_resin', chance: 0.06 }] },
  // (each stone's own: its body, name, size and colours are the stone's, data/lids.ts)
  lidbloom: { ...wild('lidbloom', 98, 5200, 104, 2100), model: 'stag', palette: { a: '#4a5a2a', b: '#6a9a3a', c: '#c8ff90', glow: true }, scale: 1.8, name: 'Bloom', speed: 5.0, aggro: 26, leash: 60, respawn: 9999,
    attack: 'slam', windup: 0.95, range: 4.4, cooldown: 2.2, loot: [{ item: 'green_resin', chance: 1, min: 1, max: 2 }] },
  tapman: { ...wild('tapman', 97, 2900, 96, 1300), model: 'bandit', look: { skin: '#c8987a', tunic: '#2a2a3a', trim: '#b8902a', trousers: '#33302c', boots: '#1c1a18', hat: 'cap', hatColor: '#1e1e2a', apron: true }, held: 'hammer', name: 'Corvo tapman', speed: 4.8, aggro: 14,
    attack: 'slam', windup: 0.8, range: 3.0, cooldown: 2.0, loot: [{ item: 'iron_ore', chance: 0.5 }] },

  // ---- The rare ones
  r_dogger: { ...wild('r_dogger', 95, 9800, 118, 5200), model: 'rustback', palette: { a: '#4a5a6a', b: '#e8dcc0' }, scale: 2.4, name: 'The Dogger', speed: 4.0, aggro: 14, leash: 40, elite: true,
    attack: 'charge', windup: 0.8, range: 10, cooldown: 2.3, loot: [{ item: 'dogger_claw', chance: 1 }, { item: 'tmap_shingle_1', chance: 0.5 }, { item: 'crab_shell', chance: 1, min: 2, max: 4 }] },
  r_oldbarred: { ...wild('r_oldbarred', 97, 11200, 124, 5600), model: 'owlbear', palette: { a: '#c8c0b0', b: '#5a544a', c: '#f4ecd8' }, scale: 1.9, name: 'Old Barred', speed: 5.2, aggro: 15, leash: 40, elite: true,
    attack: 'slam', windup: 0.85, range: 4.4, cooldown: 2.2, loot: [{ item: 'barred_feather', chance: 1 }, { item: 'tmap_sallow_1', chance: 0.5 }, { item: 'bear_pelt', chance: 1, min: 2, max: 3 }] },
  r_alderman: { ...wild('r_alderman', 98, 10400, 122, 5600), model: 'boar', palette: { a: '#8a2a2a', b: '#4a1a1a', c: '#f0e0b0' }, scale: 2.2, name: 'The Alderman', speed: 5.0, aggro: 14, leash: 40, elite: true,
    attack: 'charge', windup: 0.75, range: 10, cooldown: 2.2, loot: [{ item: 'alderman_chain', chance: 1 }, { item: 'tmap_hill_1', chance: 0.5 }, { item: 'boar_hide', chance: 1, min: 2, max: 3 }] },
  r_nanny: { ...wild('r_nanny', 98, 10800, 124, 5700), model: 'goat', palette: { a: '#2e2a28', b: '#c8b48a', c: '#d8c8a0' }, scale: 2.2, name: 'Black Nan', speed: 5.8, aggro: 14, leash: 40, elite: true,
    attack: 'charge', windup: 0.7, range: 11, cooldown: 2.1, loot: [{ item: 'blacknan_horn', chance: 1 }, { item: 'tmap_shelves_1', chance: 0.5 }, { item: 'boar_hide', chance: 1, min: 2, max: 3 }] },
  r_pickpocket: { ...wild('r_pickpocket', 98, 9200, 108, 5600), model: 'monkey', palette: { a: '#5a4a44', b: '#f0f0e8', c: '#d8a088' }, scale: 1.9, name: 'His Lordship', speed: 7.0, aggro: 16, leash: 44, elite: true, steals: true,
    attack: 'lunge', windup: 0.4, range: 3.4, cooldown: 1.4, loot: [{ item: 'lordship_watch', chance: 1 }, { item: 'tmap_cane_1', chance: 0.5 }, { item: 'cutting_vine', chance: 1, min: 1, max: 3 }] },
  r_sunday: { ...wild('r_sunday', 99, 11000, 126, 5900), model: 'adder', palette: { a: '#0e0c10', b: '#c89a3a', c: '#ffd070' }, scale: 3.0, name: 'Sunday', speed: 5.4, aggro: 14, leash: 40, elite: true,
    attack: 'lunge', windup: 0.55, range: 5.0, cooldown: 1.7, loot: [{ item: 'sunday_skin', chance: 1 }, { item: 'tmap_pitch_1', chance: 0.5 }, { item: 'adder_skin', chance: 1, min: 2, max: 3 }] },
  r_kiln: { ...wild('r_kiln', 100, 12000, 130, 6200), model: 'lizard', palette: { a: '#1a1618', b: '#ffb040', c: '#fff0a0' }, scale: 2.8, name: 'The Kiln', speed: 5.0, aggro: 15, leash: 42, elite: true,
    attack: 'throw', blast: 3.0, shot: '#ff8a20', windup: 1.0, range: 14, cooldown: 2.3, loot: [{ item: 'kiln_stone', chance: 1 }, { item: 'tmap_burnt_1', chance: 0.5 }, { item: 'black_glass', chance: 1, min: 2, max: 4 }] },

  // ---- The great beasts (world bosses: data/activities.ts)
  // What walks up out of the Pitch: a man's shape, near enough, with everything the tar ever took still in it
  jacktarry: { ...wild('jacktarry', 99, 30000, 128, 10400), model: 'golem', palette: { a: '#1e1a18', b: '#0e0c0a', c: '#ffa040' }, scale: 4.6, girth: 1.2, name: 'Jack Tarry', speed: 3.8, aggro: 28, leash: 65, elite: true, respawn: 99999,
    attack: 'slam', windup: 1.1, range: 8, cooldown: 2.4, phases: [{ at: 0.75, summon: T('tarwight'), n: 3, say: 'Jack Tarry puts a hand in his own chest and pulls three of them out.' }, { at: 0.5, storm: true, say: 'Jack Tarry shakes himself, and the tar comes down burning.' }, { at: 0.25, summon: T('tarhound'), n: 4, say: 'Every dog the Pitch ever took comes when he whistles.' }],
    loot: [{ item: 'lamp_oil', chance: 1, min: 3, max: 5 }, { item: 'green_resin', chance: 1, min: 2, max: 3 }] },
  // The wood's guardian: older than Perch, as tall as a house, and particular about trees
  verderer: { ...wild('verderer', 97, 28000, 122, 9800), model: 'stag', palette: { a: '#4a4030', b: '#6a8a3a', c: '#ffe08a', glow: true }, scale: 3.4, name: 'The Verderer', speed: 6.2, aggro: 28, leash: 65, elite: true, respawn: 99999,
    attack: 'charge', windup: 0.9, range: 14, cooldown: 2.4, phases: [{ at: 0.75, summon: T('withyman'), n: 2, say: 'The Verderer puts his head down and drags a line in the moss, and two of the willows step over it.' }, { at: 0.5, mend: 0.08, say: 'The Verderer stands still in the green, and the cuts on him close over with bark.' }, { at: 0.25, storm: true, say: 'The Verderer bells, and every branch in the clearing that was thinking about falling falls.' }],
    loot: [{ item: 'elder_logs', chance: 1, min: 3, max: 5 }, { item: 'green_resin', chance: 1, min: 2, max: 4 }] },
  // The lava wyrm: lives in the vents, and comes up for air once in a while
  oldbellows: { ...wild('oldbellows', 100, 32000, 134, 10800), model: 'adder', palette: { a: '#2a1e1c', b: '#ff6a20', c: '#ffd060' }, scale: 6.5, girth: 1.4, name: 'Old Bellows', speed: 5.0, aggro: 30, leash: 65, elite: true, respawn: 99999,
    attack: 'throw', blast: 4.0, shot: '#ff7a20', windup: 1.2, range: 22, cooldown: 2.3, phases: [{ at: 0.75, summon: T('firebeetle'), n: 3, say: 'Old Bellows coughs, and three of what she had for breakfast get up and shake themselves.' }, { at: 0.5, storm: true, say: 'Old Bellows breathes in. The whole Reach leans toward her. Then she breathes out.' }, { at: 0.25, storm: true, summon: T('lavalizard'), n: 3, say: 'The vents all go at once.' }],
    loot: [{ item: 'black_glass', chance: 1, min: 4, max: 6 }, { item: 'drake_scale', chance: 1, min: 1, max: 3 }] },
  // The white whale off Corrie, named for what she's sunk
  elevenboats: { ...wild('elevenboats', 98, 29000, 126, 10200), model: 'whale', palette: { a: '#e4e6e2', b: '#b8bcb8', c: '#6a7a5a' }, scale: 4.0, girth: 1.3, name: 'Eleven Boats', speed: 6.0, aggro: 40, leash: 70, elite: true, respawn: 99999, strands: 34,
    attack: 'slam', windup: 1.2, range: 8.5, cooldown: 2.2, phases: [{ at: 0.75, summon: 'blueshark' as EnemyType, n: 3, say: 'There’s blood in the water, and Eleven Boats isn’t the only one who’s noticed.' }, { at: 0.5, summon: 'blueshark' as EnemyType, n: 3, say: 'Eleven Boats goes right under. For a moment there’s nothing in the pool at all.' }, { at: 0.25, say: 'Eleven Boats rolls, and all down her side you can see the old irons, forty or fifty of them, grown over white.' }],
    loot: [{ item: 'whale_iron', chance: 0.5 }, { item: 'raw_mackerel', chance: 1, min: 4, max: 6 }] },
};

/** What turns up where in Serra (data/gameplay.ts REGION_SPAWNS). */
export const SERRA_SPAWNS = {
  shingle: { enemies: ['strandhound', 'shinglecrab', 'seafret', 'strandhound', 'hookerman', 'candler'], animals: ['sheep', 'rabbit'], sea: ['porbeagle', 'huss', 'conger'] },
  sallow: { enemies: ['mossstag', 'owlbear', 'bogcandle', 'withyman', 'mossstag', 'greenwife'], animals: ['deer', 'rabbit'], sea: ['conger'] },
  hill: { enemies: ['vineboar', 'cypressfox', 'hillbrood', 'bonepicker', 'cypressfox', 'pipewarden'], animals: ['sheep', 'chicken', 'rabbit'], sea: ['conger'] },
  shelves: { enemies: ['shelfgoat', 'shelfbat', 'limecairn', 'stairlynx', 'shelfgoat', 'goatwhistler'], animals: ['sheep'], sea: ['porbeagle'] },
  cane: { enemies: ['canesnake', 'mudcrab', 'canopymonkey', 'caneboar', 'canopymonkey', 'overseer'], animals: ['chicken'], sea: ['blueshark', 'thornray'] },
  pitch: { enemies: ['tarwight', 'tarhound', 'tarsnake', 'lampfly', 'tarwight', 'pitchdrawer'], animals: ['rabbit'], sea: ['conger'] },
  burnt: { enemies: ['firebeetle', 'lavalizard', 'reachbrood', 'clinkercairn', 'lavalizard', 'glasscutter'], animals: ['rabbit'], sea: ['blueshark'] },
} as unknown as Pick<typeof REGION_SPAWNS, 'shingle' | 'sallow' | 'hill' | 'shelves' | 'cane' | 'pitch' | 'burnt'>;

/** What a hunter would tell you, once you've killed fifty (data/bestiary.ts). */
export const SERRA_BEAST_NOTES: Partial<Record<SerraWildType, string>> = {
  strandhound: 'Stair’s guard dogs, some of them, and what became of them after. They work the tideline in a row, like gleaners.',
  shinglecrab: 'Digs itself in at the top of the beach and leaves the lid showing. Coast children dare each other to stand on one.',
  seafret: 'The white mist that comes in off the sea after a warm day. Most of it’s mist.',
  hookerman: 'They hook what floats in, and they aren’t fussy whether it’s finished floating. The Coast doesn’t talk about whose cousins they are.',
  candler: 'Sets a lamp where a harbour isn’t. There’s one hanged at Hookness every few years, and it’s always somebody’s aunt.',
  mossstag: 'A red deer that slept too long in one place. The Sallows leave salt out for them, and don’t say why.',
  owlbear: 'Hunts at dusk, without a sound, at six hundredweight. The Sallows say it apologises first. It doesn’t.',
  bogcandle: 'Burr in Perch makes lamps out of something very like them, and says it’s nothing like them.',
  withyman: 'A willow that got up. If you cut a stick off one and plant it, you’ll get a willow. Probably.',
  greenwife: 'People who went into the wood to live and forgot to come out. They’re kind to everything but visitors.',
  vineboar: 'Gets into the vineyards at the vintage and stays for the fermenting. Charges in a line that isn’t quite straight.',
  cypressfox: 'Follows funerals. There’s generally a ham.',
  hillbrood: 'The Old Mother’s youngest, down off the Hill and hungry. Every farm between Ambry and Verrum’s got a bucket line now.',
  bonepicker: 'They pick over the fallen quarter for spoons and hinges. Some of them used to live there, and are looking for their own.',
  pipewarden: 'Paid by the Corvo to stand by a pipe. Nobody’s told them there’s nothing in it.',
  shelfgoat: 'Can stand on a ledge the width of a hand. Can’t stand being looked at while it does.',
  shelfbat: 'Every canyon’s got its own, and the Shelvers can tell you which canyon by the squeak.',
  limecairn: 'Somebody set up a waymark, and it went for a walk. If you’re lost on the Shelves, that’s often why.',
  stairlynx: 'Drinks at the canyon bottoms at noon, when nothing else will go down there for the heat.',
  goatwhistler: 'Kleft won’t have them in the town. Their goats have been through too many other people’s gardens.',
  canesnake: 'Lies along the cane, and looks like cane. The cutters bang the rows before they start, and leave one row at the end uncut for them.',
  mudcrab: 'As big as a cart, and they’ve been put to carts. It went well up to the first tide.',
  canopymonkey: 'Takes your purse and sits in a tree and counts it. If you kill the right one you can come out ahead.',
  caneboar: 'Eats cane from the ground up and leaves the tops standing, so the field looks fine till the wind blows.',
  overseer: 'Turned off when the hands sat down. They went up the road with their hats on, and that’s about as far as they’d planned.',
  tarwight: 'The Pitch keeps what it’s given. Now and then it gives one back, and it wants to go home, and home’s under the tar.',
  tarhound: 'Went in after a stick, most likely. Good dog.',
  tarsnake: 'Swims in tar, which nothing else does for long. The Landing’s children catch them for a bet.',
  lampfly: 'Lights itself off the vents and can’t put itself out. Don’t swat it over anything you’re fond of.',
  pitchdrawer: 'Draws fire off the Pitch in a ladle and sells it on. The ones who are any good at it have got eyebrows.',
  firebeetle: 'Lays its eggs in warm ash. The Cullet glassmen find them in the kilns, and put them out again gently, with tongs.',
  lavalizard: 'Licks the salt off the vents. Its tongue’s the only part that isn’t hot.',
  reachbrood: 'Older than the ones on the Hill, and born down here. They’ve never seen the Old Mother, and they still all sleep facing north.',
  clinkercairn: 'Goes out if you leave it alone. That’s most of what anybody knows, since nobody’s been left alone by one.',
  glasscutter: 'Black glass sells by weight in Verrum, no questions. The Cullet folk would like to ask one or two.',
};

/** What Serra's creatures and stones leave that nothing else does (data/items.ts). */
export const SERRA_WILD_ITEMS: ItemDef[] = [
  { id: 'green_resin', name: 'Green resin', kind: 'material', rarity: 'rare', stack: true, value: 48, icon: { shape: 'gel', a: '#a8e070', b: '#3a5a24' }, desc: 'What’s left on a Corvo tap when you’ve hauled it out of the ground. A smear of it on a fence post and the post comes into leaf. The Sallows stitch with it.' },
  { id: 'whale_iron', name: 'Harpoon out of Eleven Boats', kind: 'trophy', rarity: 'epic', stack: false, value: 240, icon: { shape: 'fang', a: '#6a5a4a' }, desc: 'Rust to the thickness of a thumb, with a boat’s name filed into the socket: Patient Agnes, of Skerrow. There’s a family there who’d like to see it.' },
];
