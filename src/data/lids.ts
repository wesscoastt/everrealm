import type { EventDef } from './activities';
import type { EnemyDef, EnemyType } from './gameplay';
import type { RegionId } from '../world/terrain';

// THE LIDS, Serra's dolmens (docs/CONTINENT3.md "The stones"): an open-world group event on a clock everyone shares. Every
// stone stands over a seam of the green. The Corvo's crews drive iron taps down through the floors for the heat, and the
// taps crack. In each region one stone at a time is off its hinges, turn and turn about: the map shows which, and how long
// till the next. Go there: three waves up out of the ground, then whatever that seam has been feeding, then haul the tap
// out, and the capstone drops. It runs on the same machinery as the other events (game/Activities.ts, EventDef.stone), so a
// crowd shares it, everyone who helped is paid, and there's more of it the more of you there are.
// The stones themselves are world/lids.ts; the light, the lifted capstone and the tap are game/Lids.ts.

type Look = Pick<EnemyDef, 'name' | 'model' | 'palette' | 'scale' | 'attack' | 'range'> & Partial<EnemyDef>;
export interface Lid {
  /** Letters only: the event's id is 'ev-lid' + this (the realm's rule). */
  id: string;
  name: string;
  region: RegionId;
  x: number; z: number;
  /** The first block above its floor. */
  y: number;
  /** What comes up last: this stone's own. */
  bloom: Look;
  /** What comes with it, the region's own kind. */
  kin: EnemyType;
}

const k = (t: string) => t as EnemyType;
export const LIDS: Lid[] = [
  // ---- The Shingle Coast
  { id: 'maids', name: 'The Old Maids', region: 'shingle', x: 500, z: 4900, y: 30, kin: k('strandhound'), bloom: { name: 'The Drowned Ram', model: 'goat', palette: { a: '#6a8a8a', b: '#2a3a3a', c: '#c8ffe0' }, scale: 2.4, attack: 'charge', range: 10 } },
  { id: 'table', name: 'The Ferryman’s Table', region: 'shingle', x: 2740, z: 4900, y: 28, kin: k('shinglecrab'), bloom: { name: 'Sea-Mother’s Purse', model: 'jelly', palette: { a: '#9affc0', b: '#2a6a5a', glow: true }, scale: 3.2, attack: 'slam', range: 5.4 } },
  { id: 'hearth', name: 'The Cold Hearth', region: 'shingle', x: -300, z: 5420, y: 28, kin: k('seafret'), bloom: { name: 'Lord of the Tideline', model: 'rustback', palette: { a: '#3a5a4a', b: '#a8ff90' }, scale: 3.0, attack: 'charge', range: 11 } },
  // ---- The Sallow Wood
  { id: 'listeners', name: 'The Listeners', region: 'sallow', x: -460, z: 6540, y: 22, kin: k('mossstag'), bloom: { name: 'The Tall Hart', model: 'stag', palette: { a: '#4a5a2a', b: '#7aba3a', c: '#d8ffa0', glow: true }, scale: 2.3, attack: 'charge', range: 11 } },
  { id: 'teeth', name: 'Grandmother’s Teeth', region: 'sallow', x: -1180, z: 7940, y: 26, kin: k('withyman'), bloom: { name: 'The Walking Hedge', model: 'golem', palette: { a: '#4a3a24', b: '#5a9a2a', c: '#d8ffa0' }, scale: 2.6, attack: 'slam', range: 5.2 } },
  { id: 'lowdoor', name: 'The Low Door', region: 'sallow', x: -140, z: 7100, y: 23, kin: k('bogcandle'), bloom: { name: 'Hush', model: 'owlbear', palette: { a: '#5a7a3a', b: '#2a3a1a', c: '#e8ffc0' }, scale: 2.1, attack: 'slam', range: 5.0 } },
  { id: 'wetstone', name: 'The Wet Stone', region: 'sallow', x: -1300, z: 5820, y: 20, kin: k('greenwife'), bloom: { name: 'The Long Wet', model: 'adder', palette: { a: '#3a6a3a', b: '#a8e070', c: '#e8ffc0' }, scale: 3.6, attack: 'lunge', range: 6 } },
  // ---- The Hill Country
  { id: 'taxstone', name: 'The Tax Stone', region: 'hill', x: 1500, z: 8020, y: 28, kin: k('tapman'), bloom: { name: 'The Fat Year', model: 'boar', palette: { a: '#5a3a24', b: '#6a9a2a', c: '#e8ffb0' }, scale: 2.8, attack: 'charge', range: 11 } },
  { id: 'aldermen', name: 'The Three Aldermen', region: 'hill', x: 2580, z: 7020, y: 27, kin: k('tapman'), bloom: { name: 'The Fourth Alderman', model: 'golem', palette: { a: '#b8a888', b: '#6a9a3a', c: '#c8ff70' }, scale: 2.5, attack: 'slam', range: 5.2 } },
  { id: 'oven', name: 'The Baker’s Oven', region: 'hill', x: 380, z: 7420, y: 26, kin: k('hillbrood'), bloom: { name: 'The Yard Dragon', model: 'drake', palette: { a: '#3a5a2a', b: '#a8c860', c: '#d8ff70' }, scale: 2.3, attack: 'throw', range: 14, blast: 3.0, shot: '#b8ff60' } },
  // ---- The Shelves
  { id: 'altar', name: 'The Goat’s Altar', region: 'shelves', x: 3220, z: 6620, y: 34, kin: k('shelfgoat'), bloom: { name: 'Old Ledger', model: 'goat', palette: { a: '#c8c0a0', b: '#5a7a2a', c: '#c8ff80' }, scale: 2.6, attack: 'charge', range: 11 } },
  { id: 'shepherd', name: 'The Shepherd’s Bed', region: 'shelves', x: 2380, z: 6060, y: 30, kin: k('stairlynx'), bloom: { name: 'What the Shepherd Dreamt', model: 'spider', palette: { a: '#5a5a3a', b: '#a8d860', c: '#e8ffa0', glow: true }, scale: 2.5, attack: 'lunge', range: 5 } },
  { id: 'highlid', name: 'The High Lid', region: 'shelves', x: 1620, z: 6620, y: 50, kin: k('limecairn'), bloom: { name: 'Loft', model: 'bat', palette: { a: '#5a6a3a', b: '#c8e080', c: '#e8ff90' }, scale: 3.4, attack: 'throw', range: 13, blast: 2.8, shot: '#c8ff70' } },
  // ---- The Cane Coast
  { id: 'longtable', name: 'The Long Table', region: 'cane', x: 420, z: 9420, y: 19, kin: k('canopymonkey'), bloom: { name: 'Uncle', model: 'monkey', palette: { a: '#4a6a2a', b: '#c8ff80', c: '#a8b070' }, scale: 3.0, attack: 'slam', range: 5.4 } },
  { id: 'cupboard', name: 'Nan’s Cupboard', region: 'cane', x: 2540, z: 9100, y: 19, kin: k('mudcrab'), bloom: { name: 'The Lodger', model: 'rustback', palette: { a: '#5a4a24', b: '#a8e060' }, scale: 3.2, attack: 'charge', range: 11 } },
  { id: 'quiet', name: 'The Quiet Stones', region: 'cane', x: -740, z: 9100, y: 19, kin: k('canesnake'), bloom: { name: 'Sweet Tooth', model: 'adder', palette: { a: '#a8c840', b: '#4a6a1a', c: '#f0ffa0' }, scale: 3.8, attack: 'lunge', range: 6 } },
  // ---- The Pitch
  { id: 'lintel', name: 'The Black Lintel', region: 'pitch', x: 1460, z: 8900, y: 19, kin: k('tarwight'), bloom: { name: 'The Lintel’s Guest', model: 'golem', palette: { a: '#1a1816', b: '#4a7a2a', c: '#a8ff60' }, scale: 2.7, attack: 'slam', range: 5.4 } },
  { id: 'sunk', name: 'The Sunk Lid', region: 'pitch', x: 1820, z: 9540, y: 19, kin: k('tarhound'), bloom: { name: 'Mother Tallow', model: 'moth', palette: { a: '#2a3a1a', b: '#b8ff70', c: '#1a1a14', glow: true }, scale: 3.4, attack: 'throw', range: 13, blast: 2.8, shot: '#b8ff60' } },
  // ---- The Burnt Reach
  { id: 'griddle', name: 'The Griddle', region: 'burnt', x: 1580, z: 10020, y: 24, kin: k('firebeetle'), bloom: { name: 'The Beetle Queen', model: 'rustback', palette: { a: '#1e2a14', b: '#d8ff50' }, scale: 3.4, attack: 'charge', range: 12 } },
  { id: 'lastlid', name: 'The Last Lid', region: 'burnt', x: 660, z: 10940, y: 29, kin: k('clinkercairn'), bloom: { name: 'The Slow Fire', model: 'golem', palette: { a: '#241e20', b: '#5a9a2a', c: '#e8ff60' }, scale: 2.9, attack: 'slam', range: 5.6 } },
  { id: 'saltoven', name: 'The Salt Oven', region: 'burnt', x: -780, z: 10220, y: 37, kin: k('lavalizard'), bloom: { name: 'The Greedy One', model: 'lizard', palette: { a: '#3a4a24', b: '#c8ff50', c: '#f0ffb0' }, scale: 3.2, attack: 'lunge', range: 5.4 } },
];
export const LID_BY_ID: Record<string, Lid> = Object.fromEntries(LIDS.map((l) => [l.id, l]));
export const LID_REGIONS: RegionId[] = [...new Set(LIDS.map((l) => l.region))];

/** How long each stone in a region has its turn (seconds), and how long of it the light burns before the ground closes of itself. */
export const LID_TURN = 480;
export const LID_OPEN = 450;
/** The regions' clocks are set apart, so there's always one that's only just opened somewhere. */
const offset = (r: RegionId): number => LID_REGIONS.indexOf(r) * 97;

/** Which stone has its turn in a region now, which turn it is, and how long is left of it: `left` of its light, `next` until the next stone's. */
export function lidTurn(r: RegionId, now: number): { lid: Lid; turn: number; left: number; next: number; after: Lid } {
  const list = LIDS.filter((l) => l.region === r), t = now + offset(r), turn = Math.floor(t / LID_TURN), phase = t - turn * LID_TURN;
  return { lid: list[turn % list.length], after: list[(turn + 1) % list.length], turn, left: LID_OPEN - phase, next: LID_TURN - phase };
}

/** The stones as events. */
export const LID_EVENTS: EventDef[] = LIDS.map((l) => ({
  id: 'ev-lid' + l.id, name: l.name, region: l.region, x: l.x, z: l.z, stone: l.id,
  goal: 'Break the three waves and what comes up after them, then haul the tap out',
  waves: [{ type: 'lidthorn' as EnemyType, count: 4 }, { type: 'lidswarm' as EnemyType, count: 5 }, { type: l.kin, count: 3 }, { type: 'lidroot' as EnemyType, count: 2 }], leader: 'lidbloom' as EnemyType,
  capture: { secs: 14, label: 'The tap' }, time: 420, cooldown: 60, xp: 2100, marks: [30, 54] as [number, number],
  loot: [{ item: 'green_resin', chance: 1 }, { item: 'green_resin', chance: 0.6 }, { item: 'green_resin', chance: 0.3 }],
}));
/** The most a day's first closing pays on top. */
export const LID_DAILY = { xp: 2600, marks: 60, resin: 2 };

/** For shutting every stone in a region (data/feats.ts). */
export const LID_FEATS: { region: RegionId; name: string; where: string; title: string }[] = [
  { region: 'shingle', name: 'Above the Tideline', where: 'on the Shingle Coast', title: 'of the Tideline' },
  { region: 'sallow', name: 'Four Before Breakfast', where: 'in the Sallow Wood', title: 'the Early Riser' },
  { region: 'hill', name: 'Nothing Owing', where: 'in the Hill Country', title: 'Paid in Full' },
  { region: 'shelves', name: 'Room at the Top', where: 'on the Shelves', title: 'of the High Lid' },
  { region: 'cane', name: 'Everything Back in the Cupboard', where: 'on the Cane Coast', title: 'the Tidy' },
  { region: 'pitch', name: 'Both Ends of the Pitch', where: 'in the Pitch', title: 'Black to the Elbows' },
  { region: 'burnt', name: 'Too Hot to Sit On', where: 'on the Burnt Reach', title: 'the Unscorched' },
];
