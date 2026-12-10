import { RACES, type Race } from './peoples';

/** The hair styles by number (Appearance.hairStyle): the creator's, the looking glass's and the pack's Outfits.
 *  14 and 15 are worn by certain people only; 16 and 17 are the elves' own (data/races.ts). */
export const HAIR_STYLES = ['Short', 'Long', 'Topknot', 'Shaved', 'Braids', 'Bob', 'Ponytail', 'Bun', 'Curls', 'Mohawk', 'Undercut', 'Twin tails', 'Wild mane', 'Bright roots', 'Long waves', 'Shoulder curls', 'Ship braid', 'Crest'];

/** How many styles everyone can wear (0 up to this). */
export const COMMON_STYLES = 14;

/** The styles a character of this race can pick: everyone's, then their race's own. */
export function hairChoices(race?: Race): [string, number][] {
  const own = RACES[race ?? 'human']?.styles ?? [];
  return HAIR_STYLES.map((t, i): [string, number] => [t, i]).filter(([, i]) => i < COMMON_STYLES || own.includes(i));
}
