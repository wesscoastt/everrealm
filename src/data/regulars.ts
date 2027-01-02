import type { RegionId } from '../world/terrain';

// People getting to know you (docs/LIVING_WORLD.md, milestone 3: relationships, legacy). Nobody here is a quest: it's the baker you say good morning to.
// Talk to somebody on enough different days and they know your face, then your name, and then you're a friend: they put something by for you, and take a
// bit off. What they think of what you've done is another matter (data/morality.ts). Kept in the flag `kn`, one "id|days|last day|last present" a person.

export type Known = 0 | 1 | 2 | 3;
/** How many different days it takes. A day's twenty-four minutes. */
export const DAYS: readonly [number, number, number] = [2, 5, 10];
export const KNOWN_WORD: readonly string[] = ['', 'Knows your face', 'Knows your name', 'A friend'];
/** Off in a friend's own shop. */
export const FRIEND_OFF = 0.05;
/** Days between presents from one person. */
export const PRESENT_EVERY = 12;
export const knownAt = (days: number): Known => (days >= DAYS[2] ? 3 : days >= DAYS[1] ? 2 : days >= DAYS[0] ? 1 : 0);

export interface Regular { days: number; last: number; gave: number }
export function readRegulars(flag: unknown): Map<string, Regular> {
  const m = new Map<string, Regular>();
  if (Array.isArray(flag)) for (const s of flag as string[]) { const [id, d, l, g] = String(s).split('|'); if (id) m.set(id, { days: Number(d) || 0, last: Number(l) || 0, gave: Number(g) || 0 }); }
  return m;
}
export const writeRegulars = (m: Map<string, Regular>): string[] => [...m].map(([id, r]) => `${id}|${r.days}|${r.last}|${r.gave}`);

/** What they call out as you come by. {name} is you. */
export const HAIL: readonly (readonly string[])[] = [
  [],
  ['You again. Good.', 'Back, are you?', 'I know that walk.', 'You were here the other day. You had mud on you then as well.', 'Morning. Or whatever it is.'],
  ['{name}! You’re early. Or I’m late.', 'There’s {name}. I said that was {name}.', '{name}! Did you ever get that sorted out? Whatever it was?', 'Hello, {name}. No, don’t stop. Well, stop.', '{name}. You’re thinner. Are you thinner?'],
  ['{name}! I was saving that seat. It’s a step, but I was saving it.', 'Here’s {name}! Now I can stop talking to the wall.', '{name}. I had something to tell you. It’s gone. Stand there till it comes back.', 'I told my sister about you, {name}. She says you’re made up.', 'You look worn out, {name}. Who’s been at you?'],
];
/** When they've seen the title you go about in. {called} is your name and it together. */
export const TITLED: readonly string[] = [
  '{called}? I thought you’d be taller.', 'It’s {called}! In our street! And I’ve not swept it.', 'Is that {called}? Don’t stare. I’m not staring. You’re staring.',
  '{called}, is it? And do they pay you for that?', 'I told them {called} would come by here one day. They owe me a pie.',
];
export const called = (name: string, title: string): string => (/^(the|of) /i.test(title) ? `${name} ${title.charAt(0).toLowerCase() + title.slice(1)}` : `${name}, ${title}`);

/** What they put by for you: nothing dear, and something from round there. */
const BY: Partial<Record<RegionId, readonly string[]>> = {
  greenwake: ['hollin_cider', 'bramble_pie', 'egg', 'apples'], crownroad: ['ashcroft_ham', 'weighhouse_pie', 'bread_cheese'], brambledeep: ['blackberries', 'mushroom_stew'], saltwind: ['gull_eggs', 'smoked_eel', 'small_beer'],
  redstone: ['mutton_pie', 'bread_cheese'], wrath: ['levels_porter', 'eel_pie', 'smoked_eel'], gannet: ['gannet_egg', 'bread_cheese'], tolmen: ['moor_pasty', 'bilberries'], starfall: ['mutton_pie', 'mulled_wine'],
  verandah: ['ver_cake', 'sandor_bun', 'ver_coffee'], bright: ['callis_sardines', 'olive_bread'], glades: ['reed_beer'], amberwold: ['wold_bread'], keys: ['conch_chowder'],
};
const ANY = ['mutton_pie', 'bread_cheese', 'apples', 'egg'];
export const presentFrom = (r: RegionId, k: number): string => { const l = BY[r] ?? ANY; return l[Math.abs(k) % l.length]; };
export const PUT_BY: readonly string[] = [
  '{who} has put something by for you: {what}. It’s been under the counter since yesterday.', '{who} gives you {what}, and won’t hear about it.', '{who} says there was one over, and there wasn’t: {what}.', '{who} hands you {what}, and looks the other way while you take it.',
];
