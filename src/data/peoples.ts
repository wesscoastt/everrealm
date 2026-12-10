// The realm's playable races (not horse races: data/races.ts) (docs/ROADMAP.md part one, step 3; docs/CONTINENT3.md "The elves").
// A race is a body and a look, never strength: the same callings, alliances, story and start (Hollin Ford)
// for everyone. Humans from the first day; elves, the Far Folk off the Long Quiet, for every account the
// day Serra opens; dwarves are saved for continent 4 (docs/briefs/dwarves-race-change.md).

export type Race = 'human' | 'elf';

export interface RaceDef {
  id: Race;
  name: string;
  plural: string;
  /** The creator's line about them. */
  blurb: string;
  /** Their own colours at the creator and the looking glass (humans use the creator's usual swatches). */
  skins?: string[];
  hairs?: string[];
  eyes?: string[];
  /** The ship's marks at the temples, in these colours. */
  marks?: string[];
  /** Their own hair styles (data/hairStyles.ts numbers), offered only to them. */
  styles?: number[];
  /** The build a new one starts at. */
  build: number;
}

export const RACES: Record<Race, RaceDef> = {
  human: {
    id: 'human', name: 'Human', plural: 'Humans', build: 1,
    blurb: 'The people of the Charter Counties, of Morrow and of Serra: every height and colour, from every town and farm in the realm.',
  },
  elf: {
    id: 'elf', name: 'Elf', plural: 'Elves', build: 0.94,
    blurb: 'The Far Folk, off the Long Quiet: tall, long-lived and long-eared, with eyes that catch the light and the ship’s marks at the temples. A few came down early and grew up among humans. You are one of them.',
    skins: ['#f2e6e4', '#e8dcd0', '#e6d2a4', '#d6bcc4', '#b8a6b8', '#8a7080'],
    hairs: ['#f2f2f4', '#c8ccd6', '#e8d8a0', '#2a3446', '#5e7e8c', '#b8a8d4', '#1c1a22'],
    eyes: ['#9ee0ee', '#c8e4a0', '#ecc464', '#aab8f4', '#dce8f2', '#e4a8d8'],
    marks: ['#9ee0ee', '#ecc464', '#c8a8f0', '#eef2f6', '#8ad8a8'],
    styles: [16, 17],
  },
};

/**
 * Elves open at the creator for every account the day Serra launches (docs/ROADMAP.md part one, step 6).
 * Until then only a test build opens them (?elves in the address), to try the body and its armour.
 */
export const ELVES_OPEN = false;

export function raceOpen(r: Race): boolean {
  if (r === 'human') return true;
  if (ELVES_OPEN) return true;
  return typeof location !== 'undefined' && /[?&]elves\b/.test(location.search);
}

export function raceOf(look: { race?: Race }): Race { return look.race ?? 'human'; }

/** What a look needs to change to suit a race: the race's own colours and marks, its build, its hair styles. */
interface RaceLook { race?: Race; skin: string; hair: string; eyes: string; marks?: string | null; build?: number; hairStyle: number }
/** Human colours to go back to, from an elf's (data/lookOptions.ts's first few). */
const HUMAN_BACK = { skin: '#e0b090', hair: '#5a3a22', eyes: '#3a5a7a' };

/**
 * Make a look suit a race (the creator's race choice, a race change token): its colours are kept where the race
 * has them, otherwise the race's first; the build moves to the race's; marks go on or come off; a hair style
 * the race doesn't wear goes back to long.
 */
export function suitRace<T extends RaceLook>(look: T, race: Race): T {
  const R = RACES[race], from = RACES[raceOf(look)];
  look.race = race === 'human' ? undefined : race;
  for (const k of ['skin', 'hair', 'eyes'] as const) {
    const own = race === 'elf' ? R[k === 'skin' ? 'skins' : k === 'hair' ? 'hairs' : 'eyes'] : null;
    if (own && !own.includes(look[k])) look[k] = own[0];
    if (!own && from.id === 'elf' && (from[k === 'skin' ? 'skins' : k === 'hair' ? 'hairs' : 'eyes'] ?? []).includes(look[k])) look[k] = HUMAN_BACK[k];
  }
  if (from.build !== R.build) look.build = Math.round(Math.min(1.16, Math.max(0.86, (look.build ?? 1) - from.build + R.build)) * 100) / 100;
  look.marks = race === 'elf' ? look.marks ?? R.marks![0] : null;
  if (look.hairStyle >= 14 && !(R.styles ?? []).includes(look.hairStyle)) look.hairStyle = 1;
  return look;
}
