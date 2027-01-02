// A maker's name on a thing (docs/LIVING_WORLD.md, milestone 4: artisans). Anything Superior or Masterwork from your own anvil has your name cut into it. The
// name rides on the end of the id, after the level (data/gear.ts MAKER_TAG), so the pack, the bank, the post and the Exchange keep it as they keep any id.
// Sell one to a trader and somebody in that land buys it. They'll tell you about it when you come by, and the more that are out there the better yours sell.

/** One that's been bought: who has it, what it was, and the day. Kept in the flag `mks`, newest last. */
export interface Sold { who: string; item: string; day: number; told: boolean }
export const KEEP = 60;
export const readSigned = (flag: unknown): Sold[] => (Array.isArray(flag) ? (flag as string[]).map((s) => { const [who, item, day, told] = String(s).split('|'); return { who, item, day: Number(day) || 0, told: told === '1' }; }).filter((s) => s.who && s.item) : []);
export const writeSigned = (l: Sold[]): string[] => l.slice(-KEEP).map((s) => `${s.who}|${s.item}|${s.day}|${s.told ? 1 : 0}`);

/** What a trader adds for your name: a fiftieth for each that's out there, to a fifth. Only for yours, and only once somebody's heard of you. */
export const nameWorth = (sold: number): number => 1 + Math.min(0.2, Math.max(0, sold) * 0.02);

/** What the person who bought it calls out. {item} is the thing in small letters, {name} is you. */
export const BOUGHT_WEAPON: readonly string[] = [
  'You’re {name}? It says {name} on my {item}. I thought that was what it was called.', 'I’ve got one of yours. A {item}. It’s by the bed. My wife would like it somewhere else.',
  'That {item} you made. I’ve not hit anybody with it. I’ve thought about it, though, and it helps.', '{name}! I bought your {item}. I chop kindling with it. Is that all right?',
  'I told them your {item} cost twice what it did. So if anybody asks, it did.', 'The {item} with your name on it? My brother borrowed it. I don’t expect I’ll see either of them again.',
];
export const BOUGHT_ARMOUR: readonly string[] = [
  'You’re {name}? I’m wearing your name. It’s on the inside. It tickles.', 'I bought one of yours, for best. The {item}. There hasn’t been a best yet.', '{name}! I wore your {item} to my sister’s wedding. Nobody said a word. They all looked, though.',
  'That {item} you made fits my husband better than it fits me. So he’s not been told about it.', 'I fell off a roof in your {item}. Not a mark on it. I was in bed a week.', 'Your {item} turns the rain. I know it’s not for that. I’m telling you it does.',
];
/** What the trader says on taking one, now and then. */
export const TAKEN: readonly string[] = ['That’ll be gone by tonight. People ask for your name now.', 'I’ll put it at the front. Name side out.', 'I had somebody in asking for one of yours. They wouldn’t take the other sort.'];
