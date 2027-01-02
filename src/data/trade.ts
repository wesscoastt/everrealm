import type { RegionId } from '../world/terrain';
import { weatherAt } from '../world/weather';

// Short of it, and sick of it (docs/LIVING_WORLD.md, milestone 4: supply and demand). Every land's short of something, and says why, and pays over for it
// until it's had enough. Bring the same thing to the same land by the cartload and it pays less, till they've got through it. What a land's short of is the
// realm's, and the same for everybody; how much you've sold is yours, in the flag `mk` ("region|item|how many|day").

export interface Want { id: string; in: RegionId[]; items: readonly string[]; /** What they'd call it. */ what: string; why: string; /** Only when the sky's done this. */ sky?: 'rain' | 'snow' | 'dry' }

const LOGS = ['oak_logs', 'birch_logs', 'pine_logs', 'ash_logs'], FISH = ['raw_trout', 'raw_pike', 'raw_mackerel', 'raw_perch', 'raw_huss', 'raw_salmon'], HERB = ['herbs', 'glowcress', 'bilberries', 'samphire', 'wild_garlic'];
export const WANTS: readonly Want[] = [
  { id: 'hides', in: ['greenwake', 'tolmen', 'gannet'], items: ['boar_hide', 'wolf_pelt', 'bear_pelt'], what: 'hides', why: 'The saddler’s boy left the tannery door open, and the dogs had the lot' },
  { id: 'fleece', in: ['greenwake', 'amberwold', 'hill'], items: ['fleece', 'wool'], what: 'wool', why: 'The shearer sneezed. They’ve a hundred sheep with a stripe down one side, and no wool' },
  { id: 'eggs', in: ['greenwake', 'crownroad', 'verandah'], items: ['egg', 'milk', 'butter'], what: 'eggs, milk and butter', why: 'There’s a wedding, and the cake came out flat. Twice' },
  { id: 'boards', in: ['crownroad', 'hill', 'shingle'], items: LOGS, what: 'timber', why: 'The Guildhall’s having a new roof, and the old one’s already off' },
  { id: 'iron', in: ['crownroad', 'debatable', 'sunder'], items: ['iron_ore', 'iron_bar', 'steel_bar'], what: 'iron', why: 'Every gate in the place is being hung the other way round. Nobody’ll say whose idea it was' },
  { id: 'fish', in: ['crownroad', 'redstone', 'hill'], items: FISH, what: 'fish', why: 'The fish cart went in the river. The fish were delighted' },
  { id: 'pitch', in: ['saltwind', 'verandah', 'keys', 'shingle'], items: ['pine_tar', 'ship_cable', 'sailcloth'], what: 'tar, cable and sailcloth', why: 'Three ships came in the same morning, and not one with a dry hold' },
  { id: 'green', in: ['saltwind', 'keys', 'verandah'], items: ['cabbage', 'leek', 'onion', 'carrot', 'potato'], what: 'greens', why: 'There’s a ship fitting out for a long voyage, and the surgeon’s read a book about gums' },
  { id: 'coal', in: ['redstone', 'starfall', 'sickle'], items: ['charcoal', ...LOGS], what: 'charcoal and logs', why: 'The big furnace went out. If it’s out a week, it cracks' },
  { id: 'ore', in: ['redstone', 'kell', 'sunder'], items: ['copper_ore', 'tin_ore', 'iron_ore', 'silver_ore'], what: 'ore', why: 'There’s water in the lower level, and everybody’s on the pumps' },
  { id: 'warm', in: ['starfall', 'sickle', 'greywaste'], items: ['wolf_pelt', 'bear_pelt', 'frost_pelt', 'fleece', 'wool'], what: 'furs and wool', why: 'It’s the cold. It’s always the cold, but this is more of it', sky: 'snow' },
  { id: 'crops', in: ['starfall', 'gannet', 'greywaste', 'tolmen'], items: ['oats', 'barley', 'wheat', 'turnip', 'potato'], what: 'corn and roots', why: 'The last sledge of flour had a mouse in it, and the mouse had friends' },
  { id: 'dry', in: ['wrath', 'glades', 'tolmen'], items: ['charcoal', ...LOGS], what: 'anything that’ll burn', why: 'It’s rained into every woodpile for miles', sky: 'rain' },
  { id: 'reed', in: ['wrath', 'inkholm', 'glades'], items: ['spider_silk', 'homespun', 'sailcloth'], what: 'cloth and silk', why: 'Something’s been eating the nets. It isn’t fish' },
  { id: 'physic', in: ['wrath', 'brambledeep', 'bright', 'hill'], items: HERB, what: 'herbs', why: 'There’s a cough going round, and it’s gone round twice' },
  { id: 'glass', in: ['kell', 'bright', 'glassflats'], items: ['star_crystal', 'white_chip', 'silver_ore'], what: 'silver and crystal', why: 'A lady’s ordered a chandelier, and she’s paid in front' },
  { id: 'wet', in: ['bright', 'glassflats', 'burnt', 'shelves'], items: ['melon', 'grapes', 'peaches', 'apples', 'cabbage', 'lettuce'], what: 'fruit and greens', why: 'The wells are low, and everybody wants something with water in it', sky: 'dry' },
  { id: 'dye', in: ['bright', 'sallow', 'hill'], items: ['flower_rose_red', 'flower_tulip_red', 'flower_pansy_blue', 'flower_tulip_yellow', 'flower_rose_white', 'saffron'], what: 'flowers', why: 'There’s a procession on, and somebody’s promised petals' },
  { id: 'bait', in: ['keys', 'saltwind', 'gannet'], items: ['crab_shell', 'raw_shrimp', 'seaweed_feed'], what: 'crab and shrimp', why: 'The fleet’s out of bait. They’ve tried cheese' },
  { id: 'hard', in: ['amberwold', 'brambledeep', 'vikings'], items: ['ash_logs', 'maple_logs', 'yew_logs', 'elder_logs'], what: 'good timber', why: 'Somebody’s ordered forty chairs, all the same, by the end of the week' },
  { id: 'scale', in: ['sunder', 'debatable', 'vikings', 'greywaste'], items: ['rustback_shell', 'lizard_hide', 'troll_hide', 'drake_scale', 'conger_skin'], what: 'tough hides', why: 'They’re making shields, and nobody’ll say what for' },
  { id: 'sweet', in: ['brambledeep', 'sallow', 'shelves', 'amberwold'], items: ['raspberries', 'strawberries', 'plums', 'honeycomb', 'rhubarb', 'quinces'], what: 'fruit and honey', why: 'It’s the jam judging, and last year’s winner hasn’t been seen buying anything' },
];

/** What a land pays over for what it's short of, and how many it'll take from you before it's had enough. */
export const OVER = 1.35, ENOUGH = 30;
/** How long a want lasts: four real hours. */
export const SPELL = 4 * 3600;
/** Sold in one land before the price starts to go; how far it can go; and what they get through in a day. */
export const FREE = 25, FLOOR = 0.7, EATEN = 15;

const hash = (n: number) => { const s = Math.sin(n * 91.7 + 47.3) * 31873.131; return s - Math.floor(s); };
const key = (r: string) => [...r].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
/** What a land's short of now (`now` in realm seconds): one thing, and the weather's if there's weather. */
export function wantsIn(r: RegionId, now: number): Want[] {
  const mine = WANTS.filter((w) => w.in.includes(r)), steady = mine.filter((w) => !w.sky), slot = Math.floor(now / SPELL + key(r) / 9973), out: Want[] = [];
  if (steady.length && hash(slot * 7 + key(r)) < 0.8) out.push(steady[Math.floor(hash(slot * 13 + key(r) * 3) * steady.length)]);
  const sky = mine.find((w) => w.sky && [0, 1, 2].some((k) => { const q = weatherAt(r, 12, now - k * 420); return w.sky === 'dry' ? k === 0 && q.cloud < 0.25 && q.precip === 0 : q.precip > 0 && q.snow === (w.sky === 'snow'); })); if (sky) out.push(sky);
  return out;
}
/** Seconds until the steady want changes. */
export const changesIn = (r: RegionId, now: number): number => { const s = now / SPELL + key(r) / 9973; return (Math.ceil(s) - s) * SPELL; };

export interface Sold { n: number; day: number; /** Of it, how much went on what they were short of, and in which spell. */ w: number; slot: number }
export function readSold(flag: unknown, day: number): Map<string, Sold> {
  const m = new Map<string, Sold>(); if (!Array.isArray(flag)) return m;
  for (const s of flag as string[]) { const [r, i, n, d, w, k] = String(s).split('|'), left = (Number(n) || 0) - Math.max(0, day - (Number(d) || 0)) * EATEN, slot = Number(k) || 0; if (left > 0 || Number(w) > 0 && day - Number(d) < 12) m.set(`${r}|${i}`, { n: Math.max(0, left), day, w: Number(w) || 0, slot }); }
  return m;
}
export const writeSold = (m: Map<string, Sold>): string[] => [...m].map(([k, s]) => `${k}|${s.n}|${s.day}|${s.w}|${s.slot}`);
/** What a land pays for a thing, against what it usually would. */
export function going(r: RegionId, item: string, now: number, sold: Map<string, Sold>): { mult: number; want: Want | null } {
  const s = sold.get(`${r}|${item}`), want = wantsIn(r, now).find((w) => w.items.includes(item)) ?? null, slot = Math.floor(now / SPELL);
  if (want && !(s && s.slot === slot && s.w >= ENOUGH)) return { mult: OVER, want };
  return { mult: !s || s.n <= FREE ? 1 : Math.max(FLOOR, 1 - (s.n - FREE) * 0.006), want: null };
}
