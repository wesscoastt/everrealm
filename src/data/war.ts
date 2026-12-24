import { hash2 } from '../world/noise';

// THE DEBATABLE LAND (docs/DEBATABLE.md): Serra's war zone, off its north-west corner. Three armies, six keeps, ten outposts, three
// Seals, and three towns of people who live there and haven't been asked.
//
// Who holds what is worked out, not stored: two things say it, and every game works it out the same.
//   the armies' own war   goes on whether or not anyone's there (armies(): from the clock alone, a turn every two hours)
//   what players take     is written in the world's states, as an event's ending is (game/Activities.ts): 'w', the hold, the side, and
//                         the minute it was taken. The realm keeps the list and tells everyone. A hold that's been taken is safe from
//                         the armies' tides for three hours, and after that it goes when the tide next turns against it.
// The score is the same sum done for every hour since the campaign began.

export type Side = 'c' | 'a' | 'l';
export const SIDES: Side[] = ['c', 'a', 'l'];
export interface SideDef { id: Side; name: string; short: string; people: string; color: string; dark: string; camp: string; home: string; marshal: string }
export const SIDE: Record<Side, SideDef> = {
  c: { id: 'c', name: 'the Charter', short: 'Charter', people: 'the Counties', color: '#4f8a4a', dark: '#2c4a30', camp: 'Quarrel Green', home: 'gad', marshal: 'Marshal Ada Thorley' },
  a: { id: 'a', name: 'the Assembly', short: 'Assembly', people: 'Morrow', color: '#b5432f', dark: '#5a241c', camp: 'The Long Lines', home: 'bla', marshal: 'Colonel Remy Vautrin' },
  l: { id: 'l', name: 'the Ambry League', short: 'League', people: 'Serra', color: '#3f6aa8', dark: '#22385c', camp: 'Lodestar Field', home: 'cai', marshal: 'Captain-General Orsa Belfiore' },
};

/** The middle of it all, and how far the land runs out. */
export const WAR = { x: -2330, z: 5560, r: 790 };
/** The camps, where a side's people land, and where nobody of another side may come. */
export const CAMPS: Record<Side, { x: number; z: number; y: number }> = { c: { x: -1776, z: 5240, y: 27 }, a: { x: -2884, z: 5240, y: 25 }, l: { x: -2330, z: 6200, y: 25 } };
export const CAMP_R = 62;
/** The towns: nobody's, and no fighting in them. */
export interface WarTown { id: string; name: string; x: number; z: number; y: number; r: number }
export const TOWNS: WarTown[] = [
  { id: 'threap', name: 'Threap', x: -1776, z: 5880, y: 29, r: 58 },
  { id: 'langrigg', name: 'Langrigg', x: -2330, z: 4920, y: 23, r: 58 },
  { id: 'kinmouth', name: 'Kinmouth', x: -2884, z: 5880, y: 21, r: 58 },
];

export type HoldKind = 'keep' | 'farm' | 'mill' | 'pit';
export interface Hold { id: string; name: string; kind: HoldKind; x: number; z: number; y: number; /** Whose it is when a campaign begins. */ start: Side; /** A side's home keep, with its Seal in it. */ home?: Side; /** Which way its gate looks (a unit step). */ gate?: [number, number]; about: string }
export const HOLDS: Hold[] = [
  { id: 'gad', name: 'Gaddon', kind: 'keep', x: -1958, z: 5345, y: 27, start: 'c', home: 'c', gate: [-1, 0], about: 'Four towers and a curtain wall, built by the Charter in a year when it had money.' },
  { id: 'bla', name: 'Blackgarth', kind: 'keep', x: -2702, z: 5345, y: 31, start: 'a', home: 'a', gate: [1, 0], about: 'Eight sides of black stone. The Assembly drew it with a compass and then made people carry it.' },
  { id: 'cai', name: 'Cairnsyke', kind: 'keep', x: -2330, z: 5990, y: 30, start: 'l', home: 'l', gate: [0, -1], about: 'A round tower inside a round wall on a round hill. The League’s builder liked a joke.' },
  { id: 'sou', name: 'Sourhope', kind: 'keep', x: -2144, z: 5667, y: 26, start: 'c', gate: [-1, 0], about: 'A Croser tower-house. The Crosers were going to come back for it when things were quieter.' },
  { id: 'lid', name: 'Liddow', kind: 'keep', x: -2330, z: 5345, y: 26, start: 'a', gate: [0, 1], about: 'An abbey till the third war. The cloister makes a good yard and the choir makes a bad stable.' },
  { id: 'tar', name: 'Tarras', kind: 'keep', x: -2516, z: 5667, y: 30, start: 'l', gate: [1, 0], about: 'Two stone barns with a wall between them. It’s been taken more often than anywhere on earth.' },
  { id: 'now', name: 'Nowt Field', kind: 'farm', x: -2330, z: 5560, y: 25, start: 'l', about: 'The middle of the Debatable Land. Everybody’s died for it and nobody’s ever got a crop off it.' },
  { id: 'hag', name: 'Hagg Farm', kind: 'farm', x: -2077, z: 5083, y: 23, start: 'c', about: 'Barley, geese, and a cellar with a very good door.' },
  { id: 'win', name: 'Winterhope', kind: 'farm', x: -2870, z: 5579, y: 26, start: 'a', about: 'Black cattle. They’ve been stolen so often they walk home by themselves.' },
  { id: 'whi', name: 'Whinny Rigg', kind: 'farm', x: -2044, z: 6018, y: 32, start: 'l', about: 'Sheep, and the walls to keep them in. Mostly the walls.' },
  { id: 'pen', name: 'Penton Mill', kind: 'mill', x: -1900, z: 5560, y: 28, start: 'c', about: 'A windmill. The miller grinds for whoever’s here and charges them all the same.' },
  { id: 'har', name: 'Harelaw Mill', kind: 'mill', x: -2545, z: 5188, y: 27, start: 'a', about: 'A sawmill with a horse to turn it. All three armies’ gates come from here.' },
  { id: 'scr', name: 'Scroggs Mill', kind: 'mill', x: -2545, z: 5932, y: 26, start: 'l', about: 'A fulling mill that thumps all night. The League’s blue coats are made of it.' },
  { id: 'ble', name: 'Black Cleuch', kind: 'pit', x: -1958, z: 5775, y: 24, start: 'c', about: 'Coal, near enough the top that you can smell it.' },
  { id: 'cat', name: 'Catcleuch', kind: 'pit', x: -2330, z: 5130, y: 26, start: 'a', about: 'Lead, and a little silver that nobody’s supposed to mention.' },
  { id: 'dea', name: 'Deadwater', kind: 'pit', x: -2702, z: 5775, y: 23, start: 'l', about: 'A quarry. Every keep out here came out of this hole.' },
];
export const HOLD: Record<string, Hold> = Object.fromEntries(HOLDS.map((h) => [h.id, h]));
/** How far a hold's own ground runs. */
export const holdR = (h: Hold): number => (h.kind === 'keep' ? 46 : 30);
/** What an hour's holding is worth to a side. */
export const WORTH: Record<HoldKind, number> = { keep: 5, farm: 1, mill: 2, pit: 2 };
export const SEAL_WORTH = 6;

// ---- The calendar
const MIN = 60_000, HOUR = 3_600_000;
/** The first campaign began on Monday 21 December 2026; each is a fortnight. */
export const WAR_EPOCH = Date.UTC(2026, 11, 21), CAMPAIGN = 14 * 24 * HOUR, TIDE = 2 * HOUR;
/** Which campaign a moment is in, from 1. */
export const campaignOf = (ms: number): number => Math.max(1, Math.floor((ms - WAR_EPOCH) / CAMPAIGN) + 1);
export const campaignStart = (n: number): number => WAR_EPOCH + (n - 1) * CAMPAIGN;
export const campaignEnd = (n: number): number => campaignStart(n) + CAMPAIGN;

// ---- The armies' own war
const near = (h: Hold, s: Side) => Math.hypot(h.x - CAMPS[s].x, h.z - CAMPS[s].z);
/** A slow swell between -1 and 1. */
function swell(t: number, a: number, b: number): number {
  const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f);
  return (hash2(i, a, b) * (1 - u) + hash2(i + 1, a, b) * u) * 2 - 1;
}
const TABLE = new Map<number, Side[][]>();
const TIDES = CAMPAIGN / TIDE;
/** Each tide of a campaign: who the armies have in each hold, if nobody helps them. */
function tides(n: number): Side[][] {
  let t = TABLE.get(n);
  if (t) return t;
  t = [];
  for (let k = 0; k < TIDES; k++) t.push(HOLDS.map((h, i) => {
    if (k < 3) return h.start; // (the first morning, everyone's where they started)
    let best: Side = h.start, bv = -Infinity;
    SIDES.forEach((s, j) => {
      const v = -near(h, s) / 260 + (h.start === s ? 0.35 : 0) + (h.home === s ? 0.55 : 0) + swell(k / 9 + j * 0.31, n * 7 + j, 8801) * 0.75 + swell(k / 4 + i * 0.37, n * 131 + i * 3 + j, 8802) * 0.6;
      if (v > bv) { bv = v; best = s; }
    });
    return best;
  }));
  if (TABLE.size > 3) TABLE.clear();
  TABLE.set(n, t);
  return t;
}
const tideOf = (ms: number, n: number) => Math.max(0, Math.min(TIDES - 1, Math.floor((ms - campaignStart(n)) / TIDE)));

// ---- What players have taken
/** One taking: what (a hold, or 'zz' and a side for its Seal), by whom, and when. */
export interface Taking { what: string; side: Side; at: number }
const AZ = 'abcdefghijklmnopqrstuvwxyz';
/** A taking as a world state's name: 'w', three letters of hold, one of side, five of minutes. */
export function warKey(what: string, side: Side, ms: number): string {
  let m = Math.max(0, Math.floor((ms - WAR_EPOCH) / MIN)), s = '';
  for (let i = 0; i < 5; i++) { s = AZ[m % 26] + s; m = Math.floor(m / 26); }
  return 'w' + what + side + s;
}
export function warTaking(key: string): Taking | null {
  if (!/^w[a-z]{3}[cal][a-z]{5}$/.test(key)) return null;
  const what = key.slice(1, 4);
  if (!HOLD[what] && !/^zz[cal]$/.test(what)) return null;
  let m = 0;
  for (const c of key.slice(5)) m = m * 26 + AZ.indexOf(c);
  return { what, side: key[4] as Side, at: WAR_EPOCH + m * MIN };
}
/** The takings that count in a campaign, oldest first. */
export function takings(keys: Iterable<string>, n: number): Taking[] {
  const out: Taking[] = [], a = campaignStart(n), b = campaignEnd(n);
  for (const k of keys) { const t = warTaking(k); if (t && t.at >= a && t.at < b) out.push(t); }
  return out.sort((p, q) => p.at - q.at);
}
/** How long the armies leave a hold alone after players have taken it. */
export const SAFE = 3 * HOUR;

/** Who holds a place at a moment. */
export function ownerAt(hold: Hold, ms: number, log: Taking[]): Side {
  const n = campaignOf(ms), T = tides(n), i = HOLDS.indexOf(hold), now = tideOf(ms, n);
  let last: Taking | null = null;
  for (const t of log) if (t.what === hold.id && t.at <= ms) last = t;
  if (!last) return T[now][i];
  // (six tides more and the armies come for it in earnest, tide turning or no: nobody sits on a Seal's keep all fortnight)
  const from = tideOf(last.at + SAFE, n);
  for (let k = from + 1; k <= now; k++) if (T[k][i] !== last.side && (T[k][i] !== T[k - 1][i] || k - from >= 6)) return T[now][i];
  return last.side;
}
/** Who has a side's Seal: whoever last carried it off, till its own side has its home keep back. */
export function sealAt(of: Side, ms: number, log: Taking[]): Side {
  let last: Taking | null = null;
  for (const t of log) if (t.what === 'zz' + of && t.at <= ms) last = t;
  if (!last) return of;
  const home = HOLD[SIDE[of].home];
  for (const t of log) if (t.what === home.id && t.side === of && t.at > last.at && t.at <= ms) return of;
  for (let m = last.at + HOUR; m <= ms; m += HOUR) if (ownerAt(home, m, log) === of) return of;
  return last.side;
}

export interface WarScore { c: number; a: number; l: number }
/** The score: every hour that's gone since the campaign began, what each side held at the turn of it. */
export function warScore(ms: number, log: Taking[]): WarScore {
  const n = campaignOf(ms), out: WarScore = { c: 0, a: 0, l: 0 };
  for (let t = campaignStart(n) + HOUR; t <= ms; t += HOUR) {
    for (const h of HOLDS) out[ownerAt(h, t, log)] += WORTH[h.kind];
    for (const s of SIDES) { const w = sealAt(s, t, log); out[w] += w === s ? 2 : SEAL_WORTH; }
  }
  return out;
}
/** Who's ahead, first to last. */
export const standings = (s: WarScore): Side[] => [...SIDES].sort((p, q) => s[q] - s[p]);
/** What a side gets for the next hour as things stand. */
export function hourly(ms: number, log: Taking[]): WarScore {
  const out: WarScore = { c: 0, a: 0, l: 0 };
  for (const h of HOLDS) out[ownerAt(h, ms, log)] += WORTH[h.kind];
  for (const s of SIDES) { const w = sealAt(s, ms, log); out[w] += w === s ? 2 : SEAL_WORTH; }
  return out;
}

/** Inside the Debatable Land at all (its shore and the neck). */
export const inWar = (x: number, z: number): boolean => x < -1560 && x > -3284 && Math.hypot(x - WAR.x, z - WAR.z) < WAR.r + 130;
/** Ground where nobody may lift a hand to anyone: the towns and the camps. */
export function truce(x: number, z: number): string | null {
  for (const t of TOWNS) if (Math.hypot(x - t.x, z - t.z) < t.r) return t.name;
  for (const s of SIDES) if (Math.hypot(x - CAMPS[s].x, z - CAMPS[s].z) < CAMP_R) return SIDE[s].camp;
  return null;
}

// ---- What you get for it. Nothing here makes anyone stronger
export interface WarTier { merit: number; marks: number; item?: string; title?: string; say: string }
export const TIERS: WarTier[] = [
  { merit: 6, marks: 120, say: 'You’ve been seen doing it. Here’s a side’s sash, and your pay.' },
  { merit: 20, marks: 300, say: 'The quartermaster’s learned how to spell your name.' },
  { merit: 45, marks: 600, say: 'A banner of your own to hang at home.' },
  { merit: 90, marks: 1000, say: 'They’ve put you in a song. It isn’t very accurate.' },
];
export const MEDAL_MERIT = { Gold: 3, Silver: 2, Bronze: 1 } as const;
