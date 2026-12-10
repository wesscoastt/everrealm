// What a chest on the isle holds (data/survival.ts CHEST_TIERS): rolled when it's first opened, from the game's own
// gear (data/gear.ts: a base piece at a quality, a leaning, and from the King's Vault an enchantment that makes it
// legendary), made at the opener's level so it's worth the same to everyone. No three.js here: the match's node
// test (scripts/survivalbot.ts) rolls thousands of chests with it.

import { ITEMS, type ItemDef } from '../data/items';
import { AFFIXES, affixFits, ENCHANTS, rollable, withLevel } from '../data/gear';
import { CHEST_TIERS, type ChestTier } from '../data/survival';

let pools: { weapon: ItemDef[]; armour: ItemDef[] } | null = null;
/** The plain pieces a chest's gear is made from: anything that can be rolled and belongs to no set or story. */
export function gearPools(): { weapon: ItemDef[]; armour: ItemDef[] } {
  if (pools) return pools;
  const all = Object.values(ITEMS).filter((d) => rollable(d) && !d.set && !d.named && !d.stolen && d.value > 0);
  pools = { weapon: all.filter((d) => !!d.weapon), armour: all.filter((d) => !!d.armor) };
  return pools;
}

const pick = <T>(a: T[], rnd: () => number): T => a[Math.floor(rnd() * a.length) % a.length];
function weighted<K extends string>(w: Record<K, number>, rnd: () => number): K {
  const keys = Object.keys(w) as K[];
  let r = rnd() * keys.reduce((s, k) => s + w[k], 0);
  for (const k of keys) { r -= w[k]; if (r < 0) return k; }
  return keys[keys.length - 1];
}

/** One piece of gear at a quality (0 Worn to 3 Masterwork, 4 legendary), made at level L. */
export function gearPiece(kind: 'weapon' | 'armour', q: number, L: number, rnd: () => number): string {
  const qq = Math.min(3, q);
  // (a Fine piece with no leaning is the base piece itself, at its own rarity: so a Fine one always has a leaning)
  let base = pick(gearPools()[kind], rnd), fits = Object.keys(AFFIXES).filter((a) => affixFits(base, a));
  for (let i = 0; qq === 1 && !fits.length && i < 12; i++) { base = pick(gearPools()[kind], rnd); fits = Object.keys(AFFIXES).filter((a) => affixFits(base, a)); }
  const affix = fits.length && (qq === 1 || rnd() < 0.7) ? pick(fits, rnd) : '';
  let id = affix || qq !== 1 ? `${base.id}__${affix}${qq}` : base.id;
  if (q >= 4) {
    // legendary: a masterwork with a third-strength enchantment of its kind
    const can = Object.keys(ENCHANTS).filter((k) => ENCHANTS[k].kind === (kind === 'weapon' ? 'weapon' : 'armour'));
    const e = pick(can, rnd);
    const withE = `${base.id}__${affix}3_${e}3`;
    if (ITEMS[withE]) id = withE;
  }
  const lv = withLevel(id, L);
  return ITEMS[lv] ? lv : withLevel(base.id, L);
}

/** A chest's things: gear and supplies, by its tier's odds, at level L. */
export function rollChest(tier: ChestTier, L: number, rnd: () => number): string[] {
  const t = CHEST_TIERS[tier];
  const n = t.items[0] + Math.floor(rnd() * (t.items[1] - t.items[0] + 1));
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const kind = weighted(t.kinds, rnd);
    if (kind === 'supplies') { out.push(pick(t.supplies, rnd)); continue; }
    const q = weighted({ 0: t.quality[0], 1: t.quality[1], 2: t.quality[2], 3: t.quality[3], 4: t.quality[4] } as Record<string, number>, rnd);
    out.push(gearPiece(kind, Number(q), L, rnd));
  }
  return out;
}

/** How much a thing makes a rival stronger, picked up (gear by its rarity; supplies nothing: they eat them). */
export function powerOf(id: string): { slot: string; p: number } | null {
  const d = ITEMS[id];
  if (!d || !(d.weapon || d.armor)) return null;
  const r = ['common', 'uncommon', 'rare', 'epic', 'legendary'].indexOf(d.rarity);
  return { slot: d.weapon ? 'weapon' : d.armor!.slot, p: d.weapon ? 0.07 * (r + 1) : 0.03 * (r + 1) };
}
