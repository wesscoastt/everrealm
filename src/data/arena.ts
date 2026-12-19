import type { OffhandModel } from '../entities/humanoid';
import { utcWeek } from './calendar';
import type { EnemyDef, EnemyType } from './gameplay';

// The Arena of Verrum's weekly card (docs/SERRA_CITIES.md, step 6; game/Arena.ts; the arena itself is
// world/verrum.ts ARENA). Five bouts a week on the sand outside the Arena Gate: a hunt in the morning,
// pairs of fighters, a big beast, a line of the legion's men, and the week's champion. You fight them
// in order, alone or with your group; the card changes every Monday. Corvin Daro, the Master of the
// Card (content/verrumArena.ts), signs you on and pays out in palms.
//
// Serra is for level 50 and up, and everything still meets you at your own level (data/scaling.ts):
// these are written at 56, against the curve's ordinary creature there (about 1200 health, 45 a blow).

export type ArenaFoeType =
  | 'ar_hound' | 'ar_tusker' | 'ar_bear' | 'ar_lizard'
  | 'ar_shield' | 'ar_axe' | 'ar_slinger' | 'ar_recruit'
  | 'ar_decimus' | 'ar_varro' | 'ar_prisca' | 'ar_hostus';

const LV = 56;
/** What every foe on the sand has in common: no loot (Daro pays), no respawn, and it doesn't give up the chase. */
const sand = () => ({ level: LV, aggro: 60, leash: 200, loot: [] as EnemyDef['loot'], respawn: 0 });
const shield = (face: string, rim: string, family: OffhandModel['family'], boss?: string, emblem?: string): OffhandModel => ({ family, face, rim, boss, emblem });
// The legion's colours: oxblood and brass
const LEGION = { tunic: '#7a2a24', trim: '#c8a050', trousers: '#3a2a24', boots: '#2a2018' };

export const ARENA_FOES: Record<ArenaFoeType, EnemyDef> = {
  // ---- Beasts, kept in the cells under the seats
  // Hounds bred for it in the kennels behind the Beast Gate: brindled, broad in the chest, trained to go for the legs
  ar_hound: { ...sand(), type: 'ar_hound' as EnemyType, model: 'wolf', palette: { a: '#6a4e34', b: '#3a2a1e', c: '#c8a878' }, scale: 1.2, name: 'Arena hound',
    hp: 950, damage: 42, speed: 6.2, attack: 'lunge', windup: 0.5, range: 2.6, cooldown: 1.5, xp: 600, marks: [12, 22] },
  // Boars from the oak hills north of Ambry, kept hungry
  ar_tusker: { ...sand(), type: 'ar_tusker' as EnemyType, model: 'boar', palette: { a: '#4a3a30', b: '#2a201a', c: '#e8dcc0' }, scale: 1.5, name: 'Hill tusker',
    hp: 1400, damage: 52, speed: 4.6, attack: 'charge', windup: 0.75, range: 7, cooldown: 2.6, xp: 820, marks: [14, 25] },
  // A brown bear off the Shelves, bought from the trappers at the Water Gate
  ar_bear: { ...sand(), type: 'ar_bear' as EnemyType, model: 'bear', palette: { a: '#5a3e2a', b: '#3a281c', c: '#2a2a2e' }, scale: 1.6, name: 'Shelves bear', elite: true,
    hp: 3400, damage: 62, speed: 5, attack: 'slam', windup: 0.85, range: 3.6, cooldown: 2.4, xp: 1500, marks: [22, 38] },
  // The long sand lizards from the dry country south of the city, which the crowd likes because they're fast
  ar_lizard: { ...sand(), type: 'ar_lizard' as EnemyType, model: 'lizard', palette: { a: '#b89a68', b: '#7a6440', c: '#e8d8a8' }, scale: 1.7, name: 'Sand lizard',
    hp: 1150, damage: 46, speed: 6.6, attack: 'lunge', windup: 0.45, range: 2.8, cooldown: 1.4, xp: 720, marks: [13, 23] },
  // ---- Fighters: the arena's own, and the legion's
  // A big shield and a short sword: turn the blow, then step in
  ar_shield: { ...sand(), type: 'ar_shield' as EnemyType, model: 'bandit', name: 'Shield-fighter', role: 'guard',
    look: { ...LEGION, hat: 'none', helm: { style: 'barbute', color: '#8a8478', trim: '#c8a050', plume: '#a8302a' }, shoulders: { style: 'layered', color: '#8a8478', trim: '#c8a050' }, build: 1.15 },
    held: 'sword', offhand: shield('#a8302a', '#c8a050', 'tower', '#c8a050'),
    hp: 1700, damage: 44, speed: 4.4, attack: 'lunge', windup: 0.7, range: 2.6, cooldown: 2.0, xp: 900, marks: [15, 26] },
  // No shield, a heavy axe, and the crowd's favour for as long as he lasts
  ar_axe: { ...sand(), type: 'ar_axe' as EnemyType, model: 'bandit', name: 'Axe-fighter',
    look: { tunic: '#3a3430', trim: '#8a6a3a', trousers: '#2a2420', boots: '#1e1a16', hat: 'band', hatColor: '#a8302a', bracers: { style: 'leather', color: '#5a3e2a' }, build: 1.25, facial: 3 },
    held: 'hatchet', hp: 1250, damage: 56, speed: 5.0, attack: 'lunge', windup: 0.55, range: 2.8, cooldown: 1.7, xp: 820, marks: [14, 25] },
  // From the slingers' century of the city legion: lead shot, and a good eye for where you're going to be
  ar_slinger: { ...sand(), type: 'ar_slinger' as EnemyType, model: 'bandit', name: 'Legion slinger',
    look: { ...LEGION, tunic: '#a89878', hat: 'cap', hatColor: '#7a2a24', build: 0.95 },
    held: 'none', blast: 2.6, shot: '#8a8a8a', hp: 900, damage: 50, speed: 4.6, attack: 'throw', windup: 1.1, range: 14, cooldown: 2.8, xp: 760, marks: [13, 23] },
  // The legion's young men, sent on to make up the numbers
  ar_recruit: { ...sand(), type: 'ar_recruit' as EnemyType, model: 'bandit', name: 'Legion recruit',
    look: { ...LEGION, helm: { style: 'kettle', color: '#8a8478', trim: '#c8a050' }, build: 0.95, age: 0.2 },
    held: 'sword', hp: 700, damage: 34, speed: 4.8, attack: 'lunge', windup: 0.6, range: 2.4, cooldown: 1.8, xp: 380, marks: [8, 15] },
  // ---- The champions: one a week, at the end of the card
  // The city legion's champion: thirty bouts on the sand and never been carried off it
  ar_decimus: { ...sand(), type: 'ar_decimus' as EnemyType, model: 'bandit', name: 'Decimus Hart', elite: true, scale: 1.2, role: 'guard',
    look: { ...LEGION, skin: '#c8946a', hair: '#2a2420', hairStyle: 1, facial: 2, cape: '#7a2a24', helm: { style: 'barbute', color: '#c8a050', trim: '#7a2a24', plume: '#e8e0d0' }, shoulders: { style: 'layered', color: '#c8a050', trim: '#7a2a24' }, chestArmour: { style: 'cuirass', color: '#c8a050', trim: '#7a2a24' }, build: 1.2 },
    held: 'sword', offhand: shield('#7a2a24', '#c8a050', 'tower', '#e8d8a0'),
    hp: 12000, damage: 64, speed: 5.0, attack: 'lunge', windup: 0.55, range: 3, cooldown: 1.6, xp: 4600, marks: [120, 180],
    phases: [{ at: 0.6, summon: 'ar_recruit' as EnemyType, n: 2, say: 'Decimus Hart raises his sword, and two of his file come running out of the Beast Gate.' },
      { at: 0.3, mend: 0.1, say: 'Decimus Hart steps back behind his shield and gets his breath.' }] },
  // Who keeps the beasts: he brings two hounds out with him, and lets the bear out when it goes badly
  ar_varro: { ...sand(), type: 'ar_varro' as EnemyType, model: 'bandit', name: 'Varro Pell', elite: true, scale: 1.1, role: 'summon', calls: 'ar_hound' as EnemyType, callN: 2, bolt: '#c8a878',
    look: { skin: '#b88a60', hair: '#5a5048', hairStyle: 3, facial: 6, tunic: '#4a3e30', trim: '#8a6a3a', trousers: '#3a3026', boots: '#2a2018', gloves: '#5a3e2a', shoulders: { style: 'fur', color: '#6a4e34' }, build: 1.3, age: 0.6 },
    held: 'hammer', hp: 10000, damage: 60, speed: 4.6, attack: 'slam', windup: 0.8, range: 3.4, cooldown: 2.2, xp: 4400, marks: [115, 175],
    phases: [{ at: 0.45, summon: 'ar_bear' as EnemyType, n: 1, say: 'Varro Pell whistles. A cell door goes up, and the bear comes out.' }] },
  // A centurion of the slingers: she fights from the far end of the sand and makes you come to her
  ar_prisca: { ...sand(), type: 'ar_prisca' as EnemyType, model: 'bandit', name: 'Prisca Lund', elite: true, scale: 1.1,
    look: { ...LEGION, frame: 'f', skin: '#d8b090', hair: '#8a4a2a', hairStyle: 4, lashes: true, tunic: '#a89878', cape: '#7a2a24', helm: { style: 'kettle', color: '#c8a050', trim: '#7a2a24', plume: '#7a2a24' }, build: 1.0 },
    held: 'none', blast: 3.2, shot: '#c8a050', hp: 9000, damage: 66, speed: 5.2, attack: 'throw', windup: 1.0, range: 16, cooldown: 2.4, xp: 4300, marks: [115, 175],
    phases: [{ at: 0.65, summon: 'ar_slinger' as EnemyType, n: 2, say: 'Prisca Lund calls up two of her century from the cells.' },
      { at: 0.35, storm: true, say: 'Prisca Lund fills her sling with everything left in the bag.' }] },
  // Old Hostus Garr: forty years on the sand, the crowd's favourite, and slower than he was
  ar_hostus: { ...sand(), type: 'ar_hostus' as EnemyType, model: 'bandit', name: 'Hostus Garr', elite: true, scale: 1.25,
    look: { skin: '#c8946a', hair: '#d8d4cc', hairStyle: 1, facial: 8, tunic: '#3a3430', trim: '#c8a050', trousers: '#2a2420', boots: '#1e1a16', shoulders: { style: 'spiked', color: '#6a665e', trim: '#c8a050' }, bracers: { style: 'plate', color: '#6a665e' }, build: 1.35, age: 0.9 },
    held: 'hammer', hp: 13500, damage: 74, speed: 3.8, attack: 'slam', windup: 1.0, range: 3.8, cooldown: 2.6, xp: 4800, marks: [125, 185],
    phases: [{ at: 0.5, mend: 0.15, say: 'The whole arena chants Hostus Garr\'s name, and the old man straightens his back.' },
      { at: 0.25, summon: 'ar_axe' as EnemyType, n: 2, say: 'Two of Hostus Garr\'s old pupils come over the podium wall to help him.' }] },
};

/** The week's champion and what Daro says of them. */
export const CHAMPIONS: { type: ArenaFoeType; title: string; line: string }[] = [
  { type: 'ar_decimus', title: 'the legion\'s champion', line: 'Decimus Hart, champion of the city legion. Thirty bouts on that sand, and he walked off it every time.' },
  { type: 'ar_varro', title: 'the keeper of beasts', line: 'Varro Pell, who keeps the beasts. He brings two of his hounds out with him. If it goes badly for him, he lets the bear out.' },
  { type: 'ar_prisca', title: 'centurion of the slingers', line: 'Prisca Lund, centurion of the slingers. She stays at the far end and makes you cross the sand to her. Not many get there.' },
  { type: 'ar_hostus', title: 'the old champion', line: 'Hostus Garr. Forty years on the sand. He\'s slow now, and he still hits like a falling wall. The crowd love him.' },
];

export interface Bout {
  /** Its place on the card, 1 to 5. */
  n: number;
  name: string;
  /** What the tracker asks of you. */
  ask: string;
  /** The waves: each comes when the last is down. A party adds to every wave but a champion's. */
  waves: ArenaFoeType[][];
  /** The last bout's champion. */
  champion?: ArenaFoeType;
}
export const BOUTS = 5;

const rng = (seed: number) => { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

/** The week's card: the same for everyone in the realm that week. */
export function arenaCard(week = utcWeek()): Bout[] {
  const r = rng(week * 2654435761 + 7);
  const pick = <T,>(a: T[]): T => a[Math.floor(r() * a.length)];
  const hunt = pick<ArenaFoeType[][]>([[['ar_hound', 'ar_hound', 'ar_hound']], [['ar_tusker', 'ar_tusker']], [['ar_lizard', 'ar_lizard', 'ar_lizard']], [['ar_hound', 'ar_hound'], ['ar_tusker']]]);
  const pairs = pick<ArenaFoeType[][]>([[['ar_axe', 'ar_shield']], [['ar_axe', 'ar_axe']], [['ar_shield', 'ar_shield'], ['ar_axe']]]);
  const beast = pick<ArenaFoeType[][]>([[['ar_bear'], ['ar_hound', 'ar_hound']], [['ar_bear', 'ar_lizard']], [['ar_lizard', 'ar_lizard'], ['ar_bear']]]);
  const line = pick<ArenaFoeType[][]>([[['ar_shield', 'ar_shield', 'ar_slinger']], [['ar_shield', 'ar_slinger', 'ar_slinger']], [['ar_recruit', 'ar_recruit', 'ar_recruit'], ['ar_shield', 'ar_slinger']]]);
  const champ = CHAMPIONS[((week % CHAMPIONS.length) + CHAMPIONS.length) % CHAMPIONS.length];
  return [
    { n: 1, name: 'The Morning Hunt', ask: 'Bring down the beasts', waves: hunt },
    { n: 2, name: 'The Pairs', ask: 'Beat the fighters', waves: pairs },
    { n: 3, name: 'The Big Beast', ask: 'Bring down the bear', waves: beast },
    { n: 4, name: 'The Line', ask: 'Break the legion\'s line', waves: line },
    { n: 5, name: `The Champion: ${ARENA_FOES[champ.type].name}`, ask: `Beat ${ARENA_FOES[champ.type].name}, ${champ.title}`, waves: [], champion: champ.type },
  ];
}
export const weeksChampion = (week = utcWeek()) => CHAMPIONS[((week % CHAMPIONS.length) + CHAMPIONS.length) % CHAMPIONS.length];

/** A foe as fought on the card: a party's champion has more health to get through (more of them, not harder blows). */
export function arenaDef(type: ArenaFoeType, party: number): EnemyDef {
  const d = ARENA_FOES[type];
  return d.elite && d.phases ? { ...d, hp: Math.round(d.hp * (1 + 0.7 * (party - 1))) } : { ...d };
}

/** Palms a bout pays the first time you win it in a week (seven a week for the whole card). */
export const palmsFor = (n: number) => (n === BOUTS ? 3 : 1);
/** Daro's prices, in palms: the Champion's set (data/trophies.ts). */
export const ARENA_PRICE = { helm: 12, shoulders: 9 };

/** Your week on the card: which bouts you've won (bit n-1), and whether the full card's been paid. */
export interface ArenaWeek { n: number; won: number; full: boolean }
export const ARENA_FLAG = 'arena:week';
/** The last bout you won, and the last you lost (by number): quests that turn on a bout read these. */
export const ARENA_BEAT = 'arena:beat', ARENA_LOST = 'arena:lost';
export function readWeek(v: unknown, week = utcWeek()): ArenaWeek {
  const w = v as ArenaWeek | undefined;
  return w && typeof w === 'object' && w.n === week ? w : { n: week, won: 0, full: false };
}
/** The next bout you haven't won this week (BOUTS + 1 once you've won the lot). */
export function nextBout(w: ArenaWeek): number { for (let n = 1; n <= BOUTS; n++) if (!(w.won & (1 << (n - 1)))) return n; return BOUTS + 1; }
