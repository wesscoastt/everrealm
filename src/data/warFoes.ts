import type { EnemyDef, EnemyType } from './gameplay';
import type { Appearance } from '../entities/humanoid';
import { HOLDS, SIDE, type Side } from './war';

// The three armies of the Debatable Land (data/war.ts), and what else is out on the moor. A side's soldiers look like where they come
// from: the Counties' in green broadcloth and pot helmets, Morrow's in red sashes and good boots, Serra's in League blue with
// half their own armour. Each has a foot soldier, a bow, a serjeant with a shield, and the captain of a keep.

export type WarFoeType = `w${Side}foot` | `w${Side}bow` | `w${Side}serj` | `w${Side}capt` | 'reiver' | 'fellhound' | 'peatadder';
const T = (t: WarFoeType) => t as EnemyType;
const base = (t: WarFoeType, level: number, hp: number, damage: number, xp: number) => ({ type: T(t), level, hp, damage, xp, marks: [18, 32] as [number, number], leash: 34, respawn: 150 });

const LOOKS: Record<Side, { cloth: string; trim: string; legs: string; pads: string; skin: [string, string, string, string]; foot: string; bow: string; serj: string; capt: string; bolt: string }> = {
  c: { cloth: '#4a6a40', trim: '#c8b070', legs: '#4a4236', pads: '#7a7a74', skin: ['#d8a888', '#c89070', '#e0b494', '#b87a58'], foot: 'Charter foot', bow: 'Charter bowman', serj: 'Charter serjeant', capt: 'Charter captain', bolt: '#d8e8a0' },
  a: { cloth: '#7a3228', trim: '#e0c890', legs: '#2e2a30', pads: '#3a3438', skin: ['#a87250', '#8a5a3c', '#c08a66', '#6e4630'], foot: 'Assembly pikeman', bow: 'Assembly crossbow', serj: 'Assembly corporal', capt: 'Assembly major', bolt: '#ffc890' },
  l: { cloth: '#33527e', trim: '#d8d0b8', legs: '#3a4250', pads: '#b8902a', skin: ['#c89a78', '#e0b890', '#9a6a48', '#d0a080'], foot: 'League foot', bow: 'League bow', serj: 'League banneret', capt: 'League condottiere', bolt: '#a8d0ff' },
};
const army = (s: Side): Record<string, EnemyDef> => {
  const L = LOOKS[s], D = SIDE[s];
  const ration = { item: s === 'l' ? 'olive_bread' : 'bread', chance: 0.4 };
  return {
    [`w${s}foot`]: { ...base(`w${s}foot`, 94, 3000, 90, 1320), model: 'bandit', look: { skin: L.skin[0], tunic: L.cloth, trim: L.trim, trousers: L.legs, boots: '#241e1a', hat: 'coif', hatColor: L.pads, facial: 2, build: 1.08 }, held: 'sword', name: L.foot, speed: 5.0, aggro: 14,
      attack: 'lunge', windup: 0.55, range: 2.9, cooldown: 1.6, loot: [ration, { item: 'iron_ore', chance: 0.3 }] },
    [`w${s}bow`]: { ...base(`w${s}bow`, 94, 2400, 86, 1300), model: 'bandit', look: { frame: 'f', skin: L.skin[1], hair: '#3a2a1e', hairStyle: 4, tunic: L.cloth, trim: L.trim, trousers: L.legs, boots: '#241e1a', hat: 'hood', hatColor: D.dark, cape: D.dark }, held: 'none', name: L.bow, speed: 4.6, aggro: 17,
      attack: 'throw', blast: 1.8, shot: L.bolt, windup: 0.95, range: 14, cooldown: 2.6, loot: [ration, { item: 'elder_logs', chance: 0.25 }] },
    [`w${s}serj`]: { ...base(`w${s}serj`, 96, 4200, 98, 1700), model: 'bandit', look: { skin: L.skin[2], tunic: L.cloth, trim: L.trim, trousers: L.legs, boots: '#1e1a16', shoulderPads: L.pads, hat: 'cap', hatColor: L.pads, facial: 4, build: 1.2 }, held: 'hammer', offhand: { family: 'heater', face: D.color, rim: L.pads, boss: L.trim }, role: 'guard', name: L.serj, speed: 4.5, aggro: 14,
      attack: 'slam', windup: 0.9, range: 3.2, cooldown: 2.2, loot: [{ item: 'iron_ore', chance: 0.7 }, ration] },
    [`w${s}capt`]: { ...base(`w${s}capt`, 98, 9800, 112, 5200), model: 'bandit', look: { skin: L.skin[3], tunic: D.dark, trim: L.trim, trousers: L.legs, boots: '#16130f', shoulderPads: L.trim, cape: D.color, hat: 'circlet', hatColor: L.trim, facial: 6, build: 1.25 }, held: 'sword', offhand: { family: 'heater', face: D.dark, rim: L.trim, boss: D.color }, scale: 1.12, elite: true, name: L.capt, speed: 5.0, aggro: 18,
      attack: 'slam', windup: 0.85, range: 3.8, cooldown: 2.0, loot: [{ item: 'silver_ore', chance: 1, min: 1, max: 3 }] },
  };
};

export const WAR_FOES = {
  ...army('c'), ...army('a'), ...army('l'),
  reiver: { ...base('reiver', 93, 2800, 90, 1300), model: 'bandit', look: { skin: '#c89070', tunic: '#6a5a44', trim: '#8a8474', trousers: '#3e382e', boots: '#241e18', hat: 'cap', hatColor: '#5a5a58', cape: '#4a4438', facial: 5, build: 1.05 }, held: 'sword', name: 'Moss-trooper', speed: 5.6, aggro: 13,
    attack: 'lunge', windup: 0.5, range: 2.8, cooldown: 1.5, loot: [{ item: 'boar_hide', chance: 0.4 }, { item: 'bread', chance: 0.4 }] },
  fellhound: { ...base('fellhound', 92, 2600, 86, 1220), model: 'wolf', palette: { a: '#4a4844', b: '#2a2826', c: '#a8a090' }, scale: 1.05, name: 'Camp dog', speed: 6.4, aggro: 13,
    attack: 'lunge', windup: 0.48, range: 2.8, cooldown: 1.4, loot: [{ item: 'wolf_pelt', chance: 0.7 }] },
  peatadder: { ...base('peatadder', 92, 2200, 88, 1180), model: 'adder', palette: { a: '#3a2e24', b: '#a88a4a', c: '#e8c060' }, scale: 1.3, name: 'Peat adder', speed: 5.2, aggro: 9,
    attack: 'lunge', windup: 0.45, range: 2.9, cooldown: 1.4, loot: [{ item: 'adder_skin', chance: 0.7 }] },
} as unknown as Record<WarFoeType, EnemyDef>;

export const WAR_FOE_NOTES: Partial<Record<WarFoeType, string>> = {
  wcfoot: 'Signed on for a season, most of them, to see the sea. They’ve now seen it from the wrong side twice.',
  wcbow: 'Shoots for a village back home every midsummer. It’s the same shot. She tries not to think about that.',
  wcserj: 'Has buried three captains and thinks the fourth might do.',
  wccapt: 'Keeps a map of the Debatable Land with every hedge on it. The hedges have all been burned.',
  wafoot: 'The Assembly votes on the war every spring. The pikemen aren’t in the room.',
  wabow: 'Carries forty bolts and a letter to nobody in particular, in case.',
  waserj: 'Can sleep standing up, and will tell you it’s a skill.',
  wacapt: 'Took his commission to get away from his family’s business, which was undertaking.',
  wlfoot: 'The League pays by the month, in advance. Watch how hard they fight on the last day of it.',
  wlbow: 'Learned on the Shelves, shooting at goats that could see her coming a mile off.',
  wlserj: 'Carries the banner. Everybody shoots at the banner. It’s a proud post, and there’s always a vacancy.',
  wlcapt: 'Has fought for all three sides, and has kept the hats.',
  reiver: 'One of the Names, out for an evening. He’ll rob any army going, and he’s got manners about it.',
  fellhound: 'Every camp leaves its dogs behind when it breaks. They’ve worked out that the armies come back.',
  peatadder: 'Lies on the peat stacks for the warmth. Look before you lift.',
};
/** What's out on the moor between the holds (gameplay.ts REGION_SPAWNS). */
export const WAR_SPAWNS = { debatable: { enemies: ['reiver', 'fellhound', 'peatadder', 'fellhound', 'reiver', 'peatadder'], animals: ['sheep', 'rabbit'], sea: ['porbeagle', 'conger'] } } as unknown as { debatable: { enemies: EnemyType[]; animals: ('sheep' | 'rabbit')[]; sea: EnemyType[] } };

/** Who's on watch at a hold when nobody's fighting over it: three of its owner's, and what they're called (game/War.ts puts them there). */
export const sentryId = (hold: string, i: number): string => `war-sn-${hold}-${i}`;
export const SENTRY_IDS = HOLDS.flatMap((h) => [0, 1, 2].map((i) => sentryId(h.id, i)));
export const SENTRY = Object.fromEntries((['c', 'a', 'l'] as Side[]).map((s) => [s, (['foot', 'bow', 'serj'] as const).map((k, i) => ({ land: 'serra' as const, name: ({ c: ['Charter sentry', 'Charter bowman', 'Charter serjeant'], a: ['Assembly sentry', 'Assembly crossbow', 'Assembly corporal'], l: ['League sentry', 'League bow', 'League banneret'] })[s][i], title: `On watch for ${SIDE[s].name}`, look: (WAR_FOES[`w${s}${k}`] as EnemyDef).look as Appearance }))])) as unknown as Record<Side, { land: 'serra'; name: string; title: string; look: Appearance }[]>;
