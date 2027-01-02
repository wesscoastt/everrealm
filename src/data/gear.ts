import type { ItemDef, Rarity } from './items';

// Gear that drops, the way a modern MMO's does, kept horizontal at the top (GEAR_BUDGET, items.ts).
// A piece that drops is rolled from one of the game's own pieces:
//   Quality: Worn, Fine, Superior or Masterwork. Each step is a point or two more of the same budget,
//     and it stops at Masterwork: a little better than Fine, never a new tier to chase.
//   Leaning: Keen, Quick, Reaching, Thirsty or Heavy on a weapon; Stout, Hale, Tireless or Nimble on
//     armour. It moves points from one trait into another: the same sword, a different way to fight.
// Named pieces are something else. Each has its own story and an effect nothing else has, and the
// realm holds only a few of each. The realm server numbers them as they're found
// (server/uniques.mjs); when they're all out, that piece stops dropping.
//
// A rolled piece's id is its base's id and its roll ("bronze_sword__keen2"), and a named piece's is
// its own id and its number ("u_dancey_billhook__n2"): ids that the pack, the bank, trades and the
// Exchange already carry. ITEMS (items.ts) works out the rest when it's asked for one.

export const QUALITY: { word: string; rarity: Rarity; weapon: number; armour: number; value: number }[] = [
  { word: 'Worn', rarity: 'common', weapon: -2, armour: -1, value: 0.6 },
  { word: 'Fine', rarity: 'uncommon', weapon: 0, armour: 0, value: 1 },
  { word: 'Superior', rarity: 'rare', weapon: 1, armour: 1, value: 1.6 },
  { word: 'Masterwork', rarity: 'epic', weapon: 2, armour: 2, value: 2.6 },
];

type WTrait = 'damage' | 'speed' | 'reach' | 'crit' | 'leech';
type ATrait = 'defense' | 'vigor' | 'wind' | 'roll';
/** What one point of the budget buys (GEAR_BUDGET). */
const W_PER: Record<WTrait, number> = { damage: 1, speed: 0.05, reach: 0.25, crit: 0.03, leech: 0.02 };
const A_PER: Record<ATrait, number> = { defense: 1, vigor: 10, wind: 0.1, roll: 0.04 };

/** What a ring, a chain or an earring does (data/jewellery.ts), and what a point of it is worth: Hud and Game compare by the same. */
type JTrait = 'vigor' | 'crit' | 'wind' | 'haste';
const J_PER: Record<JTrait, number> = { vigor: 10, crit: 0.01, wind: 0.02, haste: 0.01 };
const J_TRAITS = ['vigor', 'crit', 'wind', 'haste'] as const;
/** What each quality adds to a piece of jewellery, in those points. */
export const JEWEL_QUALITY = [-0.5, 0, 1, 1.5];
export const jewelPoints = (j: NonNullable<ItemDef['jewel']>) => J_TRAITS.reduce((a, t) => a + (j[t] ?? 0) / J_PER[t], 0);

export const AFFIXES: Record<string, { word: string; weapon?: WTrait; armour?: ATrait; jewel?: JTrait }> = {
  keen: { word: 'Keen', weapon: 'crit' },
  quick: { word: 'Quick', weapon: 'speed' },
  long: { word: 'Reaching', weapon: 'reach' },
  thirsty: { word: 'Thirsty', weapon: 'leech' },
  heavy: { word: 'Heavy', weapon: 'damage' },
  stout: { word: 'Stout', armour: 'defense' },
  hale: { word: 'Hale', armour: 'vigor' },
  tireless: { word: 'Tireless', armour: 'wind' },
  nimble: { word: 'Nimble', armour: 'roll' },
  hearty: { word: 'Hearty', jewel: 'vigor' },
  sharp: { word: 'Sharp', jewel: 'crit' },
  airy: { word: 'Airy', jewel: 'wind' },
  brisk: { word: 'Brisk', jewel: 'haste' },
};

// ------------------------------------------------------------------ Enchantments
// Worked into a weapon or a piece of armour with a glyph (data/content/glyphs.ts), or found already in
// one. Three strengths. An enchanted piece reads a rarity higher, carries the enchantment's name ("of
// Flame"), and is worth more. Its id carries it after the roll: "iron_sword__keen2_flame2".
export const ENCHANTS: Record<string, { word: string; kind: 'weapon' | 'armour'; text: (tier: number) => string }> = {
  flame: { word: 'Flame', kind: 'weapon', text: (k) => `Its blows are of fire, and burn for ${[6, 9, 12][k - 1]}% of the blow each second for three seconds.` },
  frost: { word: 'Frost', kind: 'weapon', text: (k) => `Its blows are of water (frost). One blow in ${[5, 4, 3][k - 1]} chills the foe to two thirds of its pace for three seconds.` },
  leech: { word: 'Leeching', kind: 'weapon', text: (k) => `Blows heal you ${[2, 3, 4][k - 1]}% of the damage they do.` },
  storm: { word: 'Storm', kind: 'weapon', text: (k) => `Its blows are of thunder. One blow in eight brings lightning down on the foe, for ${[30, 45, 60][k - 1]}% of it again.` },
  stone: { word: 'Stone', kind: 'weapon', text: (k) => `Its blows are of earth. One blow in ${[7, 6, 5][k - 1]} lands like a dropped millstone and staggers the foe.` },
  gale: { word: 'Gale', kind: 'weapon', text: (k) => `Its blows are of air. One blow in ${[6, 5, 4][k - 1]} throws the foe back on a gust.` },
  warding: { word: 'Health', kind: 'armour', text: (k) => `Maximum health +${[15, 25, 35][k - 1]}.` },
  vigour: { word: 'Energy', kind: 'armour', text: (k) => `Energy comes back ${[5, 8, 11][k - 1]}% faster.` },
  thorns: { word: 'Thorns', kind: 'armour', text: (k) => `Whatever strikes you takes ${[6, 9, 12][k - 1]}% of the blow back.` },
  // Wards against an element (data/elements.ts): blows of it land lighter, each piece adding, to two fifths
  ashward: { word: 'Fireward', kind: 'armour', text: (k) => `Blows of fire land ${[6, 9, 12][k - 1]}% lighter.` },
  tideward: { word: 'Waterward', kind: 'armour', text: (k) => `Blows of water land ${[6, 9, 12][k - 1]}% lighter.` },
  groundward: { word: 'Thunderward', kind: 'armour', text: (k) => `Blows of thunder land ${[6, 9, 12][k - 1]}% lighter.` },
  rootward: { word: 'Earthward', kind: 'armour', text: (k) => `Blows of earth land ${[6, 9, 12][k - 1]}% lighter.` },
  leeward: { word: 'Airward', kind: 'armour', text: (k) => `Blows of air land ${[6, 9, 12][k - 1]}% lighter.` },
  swift: { word: 'Swiftness', kind: 'armour', text: (k) => `You move ${[2, 3, 4][k - 1]}% faster (no more than 8% from all your armour).` },
};
export const TIER_WORDS = ['Minor', '', 'Greater'];
const RARITY_UP: Record<string, ItemDef['rarity']> = { common: 'uncommon', uncommon: 'rare', rare: 'epic', epic: 'legendary', legendary: 'legendary' };
/** Does an enchantment go on this piece? Weapon enchantments on weapons, armour ones on armour. */
export const enchantFits = (d: ItemDef, ench: string) => !!ENCHANTS[ench] && (ENCHANTS[ench].kind === 'weapon' ? !!d.weapon : !!d.armor);
/** The id of a piece with this enchantment worked in, keeping its quality and leaning. */
export function enchantedId(whole: string, ench: string, tier: number): string {
  const id = unsigned(whole), by = whole.slice(id.length);
  // (its level kept: taken off to read the rest, put back after)
  const lv = LEVEL_TAG.exec(id), bare = lv ? id.slice(0, -lv[0].length) : id;
  const m = /^([a-z0-9_]+?)(?:__([a-z]*)([0-3]))?(?:_[a-z]+[1-3])?$/.exec(bare);
  if (!m) return whole;
  const out = `${m[1]}__${m[2] ?? ''}${m[3] ?? '1'}_${ench}${tier}`;
  const all = lv ? `${out}${lv[0]}` : out;
  return all.length + by.length > 64 ? all : all + by; // (no room for both: the enchantment's what was paid for)
}

/** Can this piece drop rolled? Weapons and armour, not the starter sword, not a named piece. */
export function rollable(d: ItemDef | undefined): boolean {
  return !!d && !d.stack && !!(d.weapon || d.armor || d.jewel) && !d.named && d.id !== 'worn_sword' && !d.id.includes('__');
}

function weaponPts(w: NonNullable<ItemDef['weapon']>): Record<WTrait, number> {
  return { damage: w.damage, speed: Math.round((w.speed - 1) / W_PER.speed), reach: Math.round((w.reach ?? 0) / W_PER.reach), crit: Math.round((w.crit ?? 0) / W_PER.crit), leech: Math.round((w.leech ?? 0) / W_PER.leech) };
}
function armourPts(a: NonNullable<ItemDef['armor']>): Record<ATrait, number> {
  return { defense: a.defense, vigor: Math.round((a.vigor ?? 0) / A_PER.vigor), wind: Math.round((a.wind ?? 0) / A_PER.wind), roll: Math.round((a.roll ?? 0) / A_PER.roll) };
}

/** Does a leaning fit this piece? It needs the points to move: two of damage (or of pace, for Heavy), one of defence. */
export function affixFits(d: ItemDef, affix: string): boolean {
  const A = AFFIXES[affix];
  if (!A) return false;
  if (d.weapon) {
    if (!A.weapon) return false;
    // (a weapon already quick takes no more speed: it tops out at 1.4)
    const p = weaponPts(d.weapon);
    return A.weapon === 'damage' ? p.speed >= -2 : d.weapon.damage >= 2 && (A.weapon !== 'speed' || p.speed <= 4);
  }
  if (d.jewel) return !!A.jewel;
  if (d.armor) return !!A.armour && (A.armour === 'defense' || d.armor.defense >= 1);
  return false;
}

/** Whose name is it? "Coll Bray's hanger" takes its leaning after; "bronze sword" before. */
function rolledName(base: ItemDef, q: number, affix: string): string {
  const owned = /^(?:[A-Z][a-z]+ [A-Z][a-z]+|Tolley|Bram)'s /.test(base.name);
  const proper = /^(Brine|Harrowgate|Kirkglass|Thornback|Kelderby|Gullmouth|Ansbury|Scarth|Hagworm|Raddle|Turnpike)\b/.test(base.name);
  const lead = owned || proper ? base.name : base.name[0].toLowerCase() + base.name.slice(1);
  const word = affix ? AFFIXES[affix].word : '';
  const grade = q === 0 ? 'Worn' : q === 3 ? 'Masterwork' : '';
  const front = [grade, owned ? '' : grade ? word.toLowerCase() : word].filter(Boolean).join(' ');
  const name = front ? `${front} ${lead}` : base.name;
  return owned && word ? `${name}, ${word.toLowerCase()}` : name;
}

const pct = (v: number) => Math.round(v * 100);
/** What a piece of jewellery says it does. */
export function jewelLine(j: NonNullable<ItemDef['jewel']>): string {
  const p = (v: number) => Math.round(v * 1000) / 10;
  const bits = [j.vigor ? `+${j.vigor} health` : '', j.crit ? `+${p(j.crit)}% critical chance` : '', j.wind ? `+${p(j.wind)}% energy back` : '', j.haste ? `${p(j.haste)}% quicker skills` : ''].filter(Boolean);
  return `${{ ring: 'Ring', neck: 'Worn at the neck', ear: 'Earring' }[j.slot]}. ${bits.join(', ')}.`;
}
function weaponStats(w: NonNullable<ItemDef['weapon']>, lead: string): string {
  const parts = [`Damage +${w.damage}`];
  if (Math.abs(w.speed - 1) > 0.001) parts.push(`attacks ${pct(Math.abs(w.speed - 1))}% ${w.speed > 1 ? 'faster' : 'slower'}`);
  if (w.reach) parts.push(`reach +${w.reach}`);
  if (w.crit) parts.push(`critical hits +${pct(w.crit)}%`);
  if (w.leech) parts.push(`heals ${pct(w.leech)}% of damage dealt`);
  return `${lead}. ${parts.join(', ')}.`;
}
function armourStats(a: NonNullable<ItemDef['armor']>): string {
  const parts = [`Defence ${a.defense}`];
  if (a.vigor) parts.push(`maximum health ${a.vigor > 0 ? '+' : ''}${a.vigor}`);
  if (a.wind) parts.push(`energy comes back ${pct(Math.abs(a.wind))}% ${a.wind > 0 ? 'faster' : 'slower'}`);
  if (a.roll) parts.push(`rolls stay untouchable ${Math.round(a.roll * 100) / 100} s longer`);
  const w = a.weight ? `${a.weight[0].toUpperCase()}${a.weight.slice(1)} armour. ` : '';
  return `${w}${parts.join(', ')}.`;
}

/** A piece rolled from `base` at quality q (0 worn .. 3 masterwork) with a leaning (or none). */
function rolled(base: ItemDef, q: number, affix: string, ench = '', tier = 0): ItemDef {
  const Q = QUALITY[q], A = affix ? AFFIXES[affix] : undefined;
  const d: ItemDef = { ...base, id: affix || q !== 1 ? `${base.id}__${affix}${q}` : base.id, base: base.id, quality: q, affix: affix || undefined, rarity: Q.rarity, value: Math.max(1, Math.round(base.value * Q.value)), name: rolledName(base, q, affix) };
  if (base.weapon) {
    const p = weaponPts(base.weapon);
    const into: WTrait = A?.weapon ?? 'damage';
    // The leaning moves two points: out of damage into its trait (Heavy takes them out of pace)
    if (A?.weapon === 'damage') { p.speed -= 2; p.damage += 2; } else if (A?.weapon) { p.damage -= 2; p[into] += 2; }
    // Quality adds to the leaning's trait, or wears the edge off
    if (Q.weapon > 0) p[into] += Q.weapon;
    else if (Q.weapon < 0) { const off = Math.min(p.damage, -Q.weapon); p.damage -= off; p.speed -= -Q.weapon - off; }
    d.weapon = { ...base.weapon, damage: p.damage, speed: Math.round((1 + p.speed * W_PER.speed) * 100) / 100 };
    for (const t of ['reach', 'crit', 'leech'] as const) { const v = Math.round(p[t] * W_PER[t] * 100) / 100; if (v) d.weapon[t] = v; else delete d.weapon[t]; }
    d.stats = weaponStats(d.weapon, A?.word ?? (q === 0 ? 'Blunted' : 'Balanced'));
  } else if (base.armor) {
    const p = armourPts(base.armor);
    const into: ATrait = A?.armour ?? 'defense';
    if (A?.armour && A.armour !== 'defense') { p.defense -= 1; p[into] += 1; }
    if (Q.armour > 0) p[into] += Q.armour;
    // Wear comes off the strongest trait it has (defence first), never below nothing
    else if (Q.armour < 0) { const t = (['defense', 'vigor', 'wind', 'roll'] as const).reduce((a, b) => (p[b] > p[a] ? b : a)); if (p[t] > 0) p[t] -= 1; }
    d.armor = { ...base.armor, defense: p.defense };
    for (const t of ['vigor', 'wind', 'roll'] as const) { const v = Math.round(p[t] * A_PER[t] * 100) / 100; if (v) d.armor[t] = v; else delete d.armor[t]; }
    d.stats = armourStats(d.armor);
  }
  else if (base.jewel) {
    // Half as much is in play as on armour, so quality is a point at most either way: Superior adds one and Masterwork
    // a point and a half, to the leaning's trait or the piece's best; a leaning moves half a point into its trait.
    const j = { ...base.jewel }, pts = Object.fromEntries(J_TRAITS.map((t) => [t, (j[t] ?? 0) / J_PER[t]])) as Record<JTrait, number>;
    const best = J_TRAITS.reduce((a, b) => (pts[b] > pts[a] ? b : a)), into = A?.jewel ?? best;
    if (A?.jewel && into !== best) { pts[best] -= 0.5; pts[into] += 0.5; }
    pts[q === 0 ? best : into] += JEWEL_QUALITY[q];
    // (what a cheap ring hasn't got to lose from its own trait comes off the other)
    if (pts[best] < 0) { pts[into] += pts[best]; pts[best] = 0; }
    for (const t of J_TRAITS) { const v = Math.round(Math.max(0, pts[t]) * J_PER[t] * 1000) / 1000; if (v) j[t] = t === 'vigor' ? Math.round(v) : v; else delete j[t]; }
    d.jewel = j; d.stats = jewelLine(j);
    // (it has no level to say how good it is, so it never reads below the piece it came from)
    const order: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
    if (q > 0 && order.indexOf(base.rarity) > order.indexOf(d.rarity)) d.rarity = base.rarity;
  }
  // An enchantment: a rarity higher, its name after the piece's, and what it does under the stats
  if (ench && ENCHANTS[ench]) {
    const E = ENCHANTS[ench];
    d.id = `${base.id}__${affix}${q}_${ench}${tier}`;
    d.enchant = { id: ench, tier };
    d.rarity = RARITY_UP[d.rarity];
    d.value = Math.round(d.value * (1.3 + tier * 0.3));
    d.name = `${d.name} of ${E.word}`;
    d.stats = `${d.stats ?? ''} Enchanted${TIER_WORDS[tier - 1] ? ' (' + TIER_WORDS[tier - 1].toLowerCase() + ')' : ''}: ${E.text(tier)}`.trim();
  }
  return d;
}

// ------------------------------------------------------------------ Levels
//
// Gear has levels (owner 2026-11-14: "gear should have levels"; "even eso gear has levels though"; "make sure gears and
// drops work like mmo's"), as ESO's and WoW's does. A piece is made at a level, 1 to 100: you must be that level
// (Melee) to wear it, and its numbers grow with it, so the weapon you found at 20 is outgrown by 40 and the next one
// matters. What drops, what's made and what's bought comes at your level. The level rides on the id as "_lv23",
// after everything else ("bronze_sword__keen2_flame2_lv40"), which the pack, the bank, trades and the Exchange keep
// as they keep any id. A piece without one (anything from before levels) is level 1, as it always was: nobody's gear
// got weaker. Below about level 17 a piece's level changes nothing but what it says: early on the gear was already
// worth plenty, against the player's own strength.

export const LEVEL_TAG = /_lv(\d{1,3})$/;
/** Whoever made it, last of all on the id: "iron_sword__keen3_lv40_mkaldous0thorn" (data/makers.ts). A space is 0, an apostrophe 1, a hyphen 2, and 3 a capital inside a word. */
export const MAKER_TAG = /_mk([a-z][a-z0-3]{1,31})$/;
/** An id with no maker's name on it. */
export const unsigned = (id: string): string => (id.includes('_mk') ? id.replace(MAKER_TAG, '') : id);
export const makerCode = (name: string): string => name.trim().replace(/[^A-Za-z '’-]/g, '').replace(/(^|[ '’-])([A-Za-z])/g, (_m, a: string, b: string) => a + b.toLowerCase()).replace(/[A-Z]/g, (c) => '3' + c.toLowerCase()).replace(/ /g, '0').replace(/['’]/g, '1').replace(/-/g, '2');
/** The name on a thing, or null. */
export function makerOf(id: string): string | null {
  const m = id.includes('_mk') ? MAKER_TAG.exec(id) : null;
  return m ? m[1].replace(/3([a-z])/g, (_m, c: string) => c.toUpperCase()).replace(/(^|[012])([a-z])/g, (_m, a: string, c: string) => a + c.toUpperCase()).replace(/0/g, ' ').replace(/1/g, '’').replace(/2/g, '-') : null;
}
/** Signed: only if there's room on the id for it (the realm's books take 64 letters), and never over somebody else's name. */
export function signed(id: string, name: string): string {
  const c = makerCode(name), out = `${id}_mk${c}`;
  return makerOf(id) || out.length > 64 || !MAKER_TAG.test(out) ? id : out;
}
export const MAX_ILVL = 100;
/** A weapon's damage points, worth more at a higher level: the share of a swing the weapon gives keeps up. */
export const weaponAt = (L: number) => Math.max(1, (7 + 1.45 * L) / 32);
/** Armour's defence at a level, gentler (defence already takes a share of every blow). */
export const defenceAt = (L: number) => Math.max(1, 1 + (L - 17) / 80);
/** Health on a piece, with the player's own health curve. */
export const vigourAt = (L: number) => Math.max(1, (100 + (L - 1) * 6) / 196);

/** An id with its level set (any level it had taken off first). */
export function withLevel(id: string, L: number): string {
  const lv = Math.max(1, Math.min(MAX_ILVL, Math.round(L)));
  const by = unsigned(id);
  return `${by.replace(LEVEL_TAG, '')}_lv${lv}${id.slice(by.length)}`;
}
/** An id's level: 1 if it doesn't carry one. */
export const levelOf = (id: string) => Number(LEVEL_TAG.exec(unsigned(id))?.[1] ?? 1);

/** A piece made at a level. */
export function levelled(d: ItemDef, L: number, id: string): ItemDef | null {
  if (d.stack || !(d.weapon || d.armor)) return null;
  const lv = Math.max(1, Math.min(MAX_ILVL, L));
  const out: ItemDef = { ...d, id, ilvl: lv, value: Math.round(d.value * (1 + (lv - 1) * 0.03)) };
  if (d.weapon) out.weapon = { ...d.weapon, damage: Math.round(d.weapon.damage * weaponAt(lv)) };
  if (d.armor) {
    out.armor = { ...d.armor, defense: Math.round(d.armor.defense * defenceAt(lv) * 10) / 10 };
    if (d.armor.vigor) out.armor.vigor = Math.round(d.armor.vigor * vigourAt(lv));
  }
  // (what it says: the level first, and the damage and defence it has now)
  let stats = d.stats ?? '';
  if (d.weapon && out.weapon) stats = stats.replace(/Damage \+\d+/, `Damage +${out.weapon.damage}`);
  if (d.armor && out.armor) stats = stats.replace(/Defence [\d.]+/, `Defence ${out.armor.defense}`).replace(/maximum health \+\d+/, `maximum health +${out.armor.vigor ?? 0}`);
  out.stats = `Level ${lv}. ${stats}`.trim();
  if (d.unid) out.unid = withLevel(d.unid, lv);
  return out;
}

/** The piece an id was rolled or numbered from ("bronze_sword__keen2" is a bronze_sword). */
export function baseOf(id: string): string {
  const plain = unsigned(id).replace(LEVEL_TAG, '');
  const i = plain.indexOf('__');
  return i < 0 ? plain : plain.slice(0, i);
}

/** Unidentified pieces are "unid__" and the rolled id they hide. */
export const UNID = 'unid__';

/**
 * Whether a dropped piece comes unidentified: anything superior or better, or enchanted. Its colour shows
 * (you know it's worth looking at) and nothing else does until a loupe has been over it.
 */
export function unidentified(rolledId: string, lookup: (id: string) => ItemDef | undefined): string {
  const d = lookup(rolledId);
  return d && !d.named && ((d.quality ?? 1) >= 2 || !!d.enchant) ? UNID + rolledId : rolledId;
}

/** Work out a rolled or numbered piece from its id; null if the id isn't one. */
export function gearVariant(id: string, lookup: (id: string) => ItemDef | undefined): ItemDef | null {
  if (id.startsWith(UNID)) {
    // The hidden piece's kind, slot, colour and look, and none of its make, leaning or enchantment
    const inner = gearVariant(id.slice(UNID.length), lookup), base = inner && lookup(baseOf(id.slice(UNID.length)));
    if (!inner || !base) return null;
    return {
      ...base, id, unid: inner.id, rarity: inner.rarity, set: undefined, enchant: undefined, quality: undefined,
      name: `${base.name} (unidentified)`,
      stats: 'Unidentified. Its make, leaning and any enchantment are hidden until you look it over with a jeweller\'s loupe (use it from your pack).',
      value: Math.round(inner.value * 0.55),
    };
  }
  const n = /^(u_[a-z0-9_]+)__n(\d{1,3})$/.exec(id);
  if (n) { const d = lookup(n[1]); return d?.named ? { ...d, id, serial: Number(n[2]) } : null; }
  const m = /^([a-z0-9_]+?)__([a-z]*)([0-3])(?:_([a-z]+)([1-3]))?$/.exec(id);
  if (!m) return null;
  const base = lookup(m[1]);
  if (!base || !rollable(base) || (m[2] && !affixFits(base, m[2])) || (!m[2] && m[3] === '1' && !m[4]) || (m[4] && !enchantFits(base, m[4]))) return null;
  return rolled(base, Number(m[3]), m[2], m[4] ?? '', Number(m[5] ?? 0));
}

/** How likely each quality is, by what dropped it. */
const ODDS = { mob: [35, 45, 16, 4], elite: [10, 45, 33, 12], boss: [0, 30, 45, 25] };
export type DropSource = keyof typeof ODDS;
/** How often a dropped piece comes enchanted, by what dropped it. */
const ENCHANT_ODDS: Record<DropSource, number> = { mob: 0.04, elite: 0.15, boss: 0.35 };

/** Roll a piece that has dropped: its quality by the source, its leaning at random (or none). */
export function rollGear(base: ItemDef, source: DropSource, rnd: () => number = Math.random): string {
  if (!rollable(base)) return base.id;
  let r = rnd() * 100, q = 0;
  const w = ODDS[source];
  while (q < 3 && r >= w[q]) { r -= w[q]; q++; }
  const fits = Object.keys(AFFIXES).filter((a) => affixFits(base, a));
  const affix = !fits.length || rnd() < 0.2 ? '' : fits[Math.floor(rnd() * fits.length)];
  // Now and then it's found enchanted: more often off elites, and from bosses stronger
  if (rnd() < ENCHANT_ODDS[source]) {
    const can = Object.keys(ENCHANTS).filter((k) => enchantFits(base, k));
    const ench = can[Math.floor(rnd() * can.length)], tier = source === 'boss' ? 2 + (rnd() < 0.4 ? 1 : 0) : source === 'elite' ? 1 + (rnd() < 0.35 ? 1 : 0) : 1;
    if (ench) return `${base.id}__${affix}${q}_${ench}${tier}`;
  }
  return affix || q !== 1 ? `${base.id}__${affix}${q}` : base.id;
}

// ------------------------------------------------------------------ Named pieces

/** What a named piece does that nothing else does (Game.ts reads these off what you wear). */
export type NamedFx = 'bleed' | 'momentum' | 'chill' | 'tide' | 'howl' | 'second_wind' | 'fortune' | 'crit_heal' | 'drover'
  | 'prospector' | 'regrowth' | 'last_stand' | 'stone_skin' | 'mudwalker' | 'thorns' | 'glassward' | 'weaken' | 'chain';

export interface NamedInfo {
  fx: NamedFx;
  /** The effect, as the tooltip says it. */
  text: string;
  /** How many the realm holds. */
  cap: number;
  /** What drops it (creature types) and how often, a kill. */
  from: string[];
  chance: number;
  /** Where that is, for the tooltip. */
  where: string;
}

const N = (d: Omit<ItemDef, 'kind' | 'rarity' | 'stack'> & { kind: 'weapon' | 'armor'; named: NamedInfo }): ItemDef => ({ ...d, rarity: 'legendary', stack: false });

export const NAMED_ITEMS: ItemDef[] = [
  N({
    id: 'u_dancey_billhook', name: 'Hob Dancey\'s billhook', kind: 'weapon', value: 400, icon: { shape: 'sword', a: '#a8b0a0', b: '#4a3a24' },
    desc: 'Hob Dancey cut the Bramble Ring back from the path every autumn for forty years. The autumn he didn\'t come home, the Ring closed over the path, and this was in the middle of it.',
    weapon: { damage: 6, speed: 1, held: 'sword', reach: 0.5, crit: 0.06 },
    named: { fx: 'bleed', text: 'Opens a wound: each blow hurts a third as much again over four seconds.', cap: 5, from: ['bramblemaw'], chance: 0.04, where: 'The Bramblemaw, Hagworm Wood' },
  }),
  N({
    id: 'u_clinker_tusk', name: 'The Clinker tusk', kind: 'weapon', value: 400, icon: { shape: 'sword', a: '#e8dcc0', b: '#3a2414' },
    desc: 'One of Old Clinker\'s tusks, set in an iron haft by a furnace-man at the Works who wanted the whole Raddle to know he\'d done it. It is still warm at the root.',
    weapon: { damage: 13, speed: 0.85, held: 'bronzeSword' },
    named: { fx: 'momentum', text: 'Each blow in a row on the same foe hits 5% harder, up to a quarter more.', cap: 5, from: ['cinderhorn'], chance: 0.04, where: 'Old Clinker, Clinker Bottom' },
  }),
  N({
    id: 'u_rime_knife', name: 'The Rime Bowl knife', kind: 'weapon', value: 400, icon: { shape: 'sword', a: '#cfefff', b: '#5a6a7a' },
    desc: 'A long splinter of Rimeglass, bound in sheepskin at one end. The Kelderby shepherds say it won\'t melt. They have tried, mostly by leaving it on the stove.',
    weapon: { damage: 4, speed: 1.1, held: 'sword', reach: 0.5, crit: 0.06 },
    named: { fx: 'chill', text: 'Each blow chills: the foe moves at two thirds of its pace for three seconds.', cap: 5, from: ['rimeglass'], chance: 0.04, where: 'Rimeglass, the Rime Bowl' },
  }),
  N({
    id: 'u_pilot_oilskin', name: 'The pilot\'s oilskin', kind: 'armor', value: 380, icon: { shape: 'chest', a: '#d8a830', b: '#3a2a1a' },
    desc: 'Gullmouth\'s harbour pilot wore it the night Blind Jenny took the Kittiwake. He swam home. The coat turned up a week later, stuck to Jenny\'s back.',
    armor: { slot: 'chest', defense: 2, roll: 0.08, weight: 'medium', look: { top: 6, tunic: '#d8a830', trim: '#3a2a1a' } },
    named: { fx: 'tide', text: 'Rolling gives back 10 energy and 4% of your health.', cap: 5, from: ['tidewright'], chance: 0.04, where: 'Blind Jenny, Jenny\'s Strand' },
  }),
  N({
    id: 'u_tallow_knife', name: 'Tallow Jack\'s knife', kind: 'weapon', value: 300, icon: { shape: 'sword', a: '#c8c0a8', b: '#6a3a1a' },
    desc: 'Tallow Jack fed the Pit Dog scraps for a year and called it his dog. In the end the dog decided otherwise, and kept the knife.',
    weapon: { damage: 4, speed: 1.2, held: 'sword', leech: 0.04 },
    named: { fx: 'howl', text: 'A kill puts you in a fury: you attack a quarter faster for six seconds.', cap: 3, from: ['r_pitdog'], chance: 0.06, where: 'The Pit Dog, the Raddle Barrens' },
  }),
  N({
    id: 'u_marys_tooth', name: 'Big Mary\'s tooth', kind: 'weapon', value: 500, icon: { shape: 'sword', a: '#f0ece0', b: '#2e3640' },
    desc: 'Big Mary has been taking nets off the Fleet Coast since your grandmother was a girl. This came out of a boat\'s keel in Gullmouth harbour. The boat came home without its bottom.',
    weapon: { damage: 6, speed: 1, held: 'sword', leech: 0.08 },
    named: { fx: 'second_wind', text: 'A kill gives back 6% of your health.', cap: 2, from: ['r_bigmary'], chance: 0.08, where: 'Big Mary, off the Fleet Coast' },
  }),
  N({
    id: 'u_climmer_crook', name: 'The climmer\'s crook', kind: 'weapon', value: 300, icon: { shape: 'sword', a: '#b8a07a', b: '#4a3a2a' },
    desc: 'Cragsby\'s climmers go down the Gannet Cliffs on a rope for the eggs, with a crook like this to pull the ledges in. The Egg Thief has beaten them to it six springs running.',
    weapon: { damage: 5, speed: 1.05, held: 'sword', reach: 1 },
    named: { fx: 'fortune', text: 'Creatures you kill drop a third more marks.', cap: 3, from: ['r_eggthief'], chance: 0.06, where: 'The Egg Thief, the Gannet Cliffs' },
  }),
  N({
    id: 'u_houndcatcher_hanger', name: 'The hound-catcher\'s hanger', kind: 'weapon', value: 300, icon: { shape: 'sword', a: '#c0c4c8', b: '#3a3a3a' },
    desc: 'Scarrow paid a bounty on the Tor Hound for twenty years. The hound-catcher who came closest left this in the heather when he ran, and never came back for it.',
    weapon: { damage: 7, speed: 1, held: 'sword', crit: 0.09 },
    named: { fx: 'crit_heal', text: 'Critical hits give back 2% of your health.', cap: 3, from: ['r_torhound'], chance: 0.06, where: 'The Tor Hound, Tolmen Moor' },
  }),
  N({
    id: 'u_brindle_boots', name: 'Brindle-hide boots', kind: 'armor', value: 260, icon: { shape: 'boots', a: '#6a5040', b: '#b8a080' },
    desc: 'Old Brindle had the run of the Hollindale farms for nine years. The tanner in Hollin Ford says it was the toughest hide he ever cut, and he cut it twice to be sure.',
    armor: { slot: 'feet', defense: 2, wind: 0.2, weight: 'medium', look: { boots: '#6a5040', shoes: 1 } },
    named: { fx: 'drover', text: 'Out of a fight you run 12% faster.', cap: 3, from: ['r_brindle'], chance: 0.06, where: 'Old Brindle, Hollindale' },
  }),
  N({
    id: 'u_reaper_mitts', name: 'The reapers\' mitts', kind: 'armor', value: 260, icon: { shape: 'gloves', a: '#c8a860', b: '#6a5030' },
    desc: 'The Barley Boar ate a field a night through the whole of last harvest. These are what the reapers wore to stand in front of it. Two of them still can\'t feel their thumbs.',
    armor: { slot: 'hands', defense: 1, vigor: 20, weight: 'light', look: { gloves: '#c8a860' } },
    named: { fx: 'prospector', text: 'Mining and woodcutting give you an extra one, a fifth of the time.', cap: 3, from: ['r_barley'], chance: 0.06, where: 'The Barley Boar, the Crown Road' },
  }),
  N({
    id: 'u_mosscap_cowl', name: 'Mosscap\'s cowl', kind: 'armor', value: 260, icon: { shape: 'helm', a: '#5a8a3a' },
    desc: 'Felted from the moss on Mosscap\'s back, which grows back faster than anyone can pull it. Wear it in the rain and you can hear it drinking.',
    armor: { slot: 'head', defense: 2, vigor: 40, weight: 'light', look: { hat: 'hood', hatColor: '#5a8a3a' } },
    named: { fx: 'regrowth', text: 'Out of a fight your health comes back sooner, and half again as fast.', cap: 3, from: ['r_mosscap'], chance: 0.06, where: 'Mosscap, Hagworm Wood' },
  }),
  N({
    id: 'u_barnacle_coat', name: 'The barnacle coat', kind: 'armor', value: 300, icon: { shape: 'chest', a: '#6a6a5a', b: '#d8d0b8' },
    desc: 'Old Barnacle\'s shell, cut into plates and sewn onto sailcloth by someone with a lot of patience and very good needles. It still smells of low tide.',
    armor: { slot: 'chest', defense: 5, weight: 'heavy', look: { top: 4, tunic: '#6a6a5a', trim: '#d8d0b8', shoulderPads: '#d8d0b8' } },
    named: { fx: 'last_stand', text: 'Below a third of your health, you take a quarter less from every blow.', cap: 3, from: ['r_barnacle'], chance: 0.06, where: 'Old Barnacle, the Fleet Coast' },
  }),
  N({
    id: 'u_whiteface_ruff', name: 'Whiteface\'s ruff', kind: 'armor', value: 300, icon: { shape: 'helm', a: '#f4f4f4' },
    desc: 'Whiteface is the wolf the Kelderby children are warned about. The hood is cut from his cheek ruff, and in a cold wind it still smells of snow.',
    armor: { slot: 'head', defense: 2, wind: 0.2, roll: 0.08, weight: 'medium', look: { hat: 'hood', hatColor: '#f4f4f4' } },
    named: { fx: 'stone_skin', text: 'The first blow after eight quiet seconds does half its damage.', cap: 3, from: ['r_whiteface'], chance: 0.06, where: 'Whiteface, the Scarth Highlands' },
  }),
  N({
    id: 'u_mudgut_waders', name: 'Mudgut waders', kind: 'armor', value: 260, icon: { shape: 'legs', a: '#2a2018', b: '#6a5a40' },
    desc: 'Thigh-high, boar-hide, and tarred inside. The eel-men of Holme Staithe would trade a boat for a pair and think they\'d done well.',
    armor: { slot: 'legs', defense: 2, vigor: 20, weight: 'medium', look: { trousers: '#2a2018', legs: 0 } },
    named: { fx: 'mudwalker', text: 'Bogs and loose ground don\'t slow you.', cap: 3, from: ['r_mudgut'], chance: 0.06, where: 'Old Mudgut, the Wrath Levels' },
  }),
  N({
    id: 'u_queen_gauntlets', name: 'The Rust Queen\'s gauntlets', kind: 'armor', value: 380, icon: { shape: 'gloves', a: '#c8642a', b: '#5a2a10' },
    desc: 'Two plates off the Rust Queen\'s forelegs, still stained orange. Harrowgate\'s smiths offered a year\'s wages for them and were told no, which they are not used to.',
    armor: { slot: 'hands', defense: 5, weight: 'heavy', look: { gloves: '#c8642a' } },
    named: { fx: 'thorns', text: 'Whatever hits you takes a third of the blow back.', cap: 4, from: ['rustqueen'], chance: 0.06, where: 'The Rust Queen, the Raddle Barrens' },
  }),
  N({
    id: 'u_sexton_helm', name: 'The sexton\'s glass helm', kind: 'armor', value: 380, icon: { shape: 'helm', a: '#a8f0ff' },
    desc: 'The Glass Kirk\'s sexton set a pane of Old Glass in an iron cap to keep the light off his eyes. The cap is the only part of him they found.',
    armor: { slot: 'head', defense: 6, weight: 'heavy', look: { hat: 'coif', hatColor: '#a8f0ff' } },
    named: { fx: 'glassward', text: 'When you fall below half your health, a ward takes the next fifth of it in blows. Once a minute.', cap: 4, from: ['oldglass'], chance: 0.06, where: 'Old Glass, the Scarth Highlands' },
  }),
  N({
    id: 'u_verdigris_greaves', name: 'Verdigris greaves', kind: 'armor', value: 420, icon: { shape: 'legs', a: '#3a6a52', b: '#7ac8a0' },
    desc: 'Plates of Verdigris\'s shell, green right through. Coll Bray\'s crew took the creature for a copper seam and spent a week trying to dig it out.',
    armor: { slot: 'legs', defense: 5, weight: 'heavy', look: { trousers: '#3a6a52', legs: 0 } },
    named: { fx: 'weaken', text: 'Your blows tarnish: a foe you\'ve hit does 15% less damage for four seconds.', cap: 5, from: ['dg_verdigris'], chance: 0.05, where: 'Verdigris, the Old Man\'s Workings' },
  }),
  N({
    id: 'u_kettle_light', name: 'The Kettle light', kind: 'weapon', value: 450, icon: { shape: 'sword', a: '#c8f4ff', b: '#6a5a40' },
    desc: 'A blade of the Glim\'s crystal, set in a shepherd\'s crook handle. It gives enough light to read by, which the Kelderby shepherds will tell you is all they ever wanted from it.',
    weapon: { damage: 3, speed: 1.1, held: 'sword', reach: 0.5, crit: 0.09 },
    named: { fx: 'chain', text: 'A critical hit leaps to the nearest other foe, for half as much.', cap: 5, from: ['dg_glim'], chance: 0.05, where: 'The Glim, Under the Kettle' },
  }),
  // The brood (data/serraBrood.ts)
  N({
    id: 'u_whistler_gloves', name: 'Whistler-hide gloves', kind: 'armor', value: 560, icon: { shape: 'gloves', a: '#8a9a9c', b: '#e0eae8' },
    desc: 'You can lift a pan straight off the fire in them. The hide sweats a bit if there’s a storm coming.',
    armor: { slot: 'hands', defense: 4, weight: 'medium', look: { gloves: '#8a9a9c' } },
    named: { fx: 'regrowth', text: 'Out of a fight your health comes back sooner, and half again as fast.', cap: 4, from: ['br_kettle'], chance: 0.06, where: 'The Whistler, the Shingle Coast' },
  }),
  N({
    id: 'u_bracken_boots', name: 'Old Bracken’s dewclaws', kind: 'armor', value: 560, icon: { shape: 'boots', a: '#4a5a2a', b: '#b8d060' },
    desc: 'Boots, once somebody’d had a think about them. Leave them by the door and there’s moss on the mat by morning.',
    armor: { slot: 'feet', defense: 4, weight: 'medium', look: { boots: '#4a5a2a' } },
    named: { fx: 'tide', text: 'Rolling gives back 10 energy and 4% of your health.', cap: 4, from: ['br_bracken'], chance: 0.06, where: 'Old Bracken, the Sallow Wood' },
  }),
  N({
    id: 'u_taxman_tenth', name: 'The Taxman’s tenth', kind: 'weapon', value: 560, icon: { shape: 'sword', a: '#c89a4a', b: '#6a1e1a' },
    desc: 'One claw out of ten. That’s only fair.',
    weapon: { damage: 6, speed: 1.1, held: 'sword', reach: 0.25, crit: 0.03 },
    named: { fx: 'fortune', text: 'Creatures you kill drop a third more marks.', cap: 5, from: ['br_taxman'], chance: 0.06, where: 'The Taxman, the Hill Country' },
  }),
  N({
    id: 'u_lamplighter_hood', name: 'The Lamplighter’s hood', kind: 'armor', value: 560, icon: { shape: 'helm', a: '#e8d8a8', b: '#fff0a0' },
    desc: 'Made from the skin under her chin, which is the bit that glows. You won’t need a lamp. You also won’t be sneaking up on anybody.',
    armor: { slot: 'head', defense: 4, wind: 0.2, weight: 'light', look: { hat: 'hood', hatColor: '#e8d8a8' } },
    named: { fx: 'glassward', text: 'When you fall below half your health, a ward takes the next fifth of it in blows. Once a minute.', cap: 4, from: ['br_lamplighter'], chance: 0.06, where: 'The Lamplighter, the Shelves' },
  }),
  N({
    id: 'u_sweet_tooth', name: 'Sweet Tooth’s tooth', kind: 'weapon', value: 560, icon: { shape: 'sword', a: '#f0e4c8', b: '#8a4a1e' },
    desc: 'It’s got a hole in it. You’d have been in a bad mood too.',
    weapon: { damage: 10, speed: 0.9, held: 'sword', reach: 0.5 },
    named: { fx: 'bleed', text: 'Opens a wound: each blow hurts a third as much again over four seconds.', cap: 5, from: ['br_sweettooth'], chance: 0.06, where: 'Sweet Tooth, the Cane Coast' },
  }),
  N({
    id: 'u_sorrow_greaves', name: 'Little Sorrow’s greaves', kind: 'armor', value: 560, icon: { shape: 'legs', a: '#2a2428', b: '#a83a1e' },
    desc: 'Two scales, one to a leg. The Cullet smith who cut them says he’s only made the holes, and it took him a month to make those.',
    armor: { slot: 'legs', defense: 5, weight: 'heavy', look: { trousers: '#2a2428' } },
    named: { fx: 'stone_skin', text: 'The first blow after eight quiet seconds does half its damage.', cap: 5, from: ['br_sorrow'], chance: 0.06, where: 'Little Sorrow, the Burnt Reach' },
  }),
  // Serra's great beasts and rare ones (data/serraWilds.ts)
  N({
    id: 'u_tarry_hook', name: 'Jack Tarry’s hook', kind: 'weapon', value: 520, icon: { shape: 'sword', a: '#3a342e', b: '#1a1614' },
    desc: 'A drag-hook off the Lift at Pitch Landing. The rope came up one morning with nothing on the end of it, and the hook came up eleven years later in the middle of Jack Tarry.',
    weapon: { damage: 9, speed: 0.95, held: 'bronzeSword', reach: 0.5 },
    named: { fx: 'momentum', text: 'Each blow in a row on the same foe hits 5% harder, up to a quarter more.', cap: 5, from: ['jacktarry'], chance: 0.04, where: 'Jack Tarry, the Pitch' },
  }),
  N({
    id: 'u_verderer_tine', name: 'The Verderer’s tine', kind: 'weapon', value: 520, icon: { shape: 'sword', a: '#c8b080', b: '#6a8a3a' },
    desc: 'He sheds them every winter, and the Sallows go out and pick them up. This one he didn’t shed. It’s got a bud on it.',
    weapon: { damage: 5, speed: 1.05, held: 'sword', reach: 0.5, leech: 0.04 },
    named: { fx: 'second_wind', text: 'A kill gives back 6% of your health.', cap: 5, from: ['verderer'], chance: 0.04, where: 'The Verderer, the Sallow Wood' },
  }),
  N({
    id: 'u_bellows_mail', name: 'Old Bellows’ belly-plates', kind: 'armor', value: 520, icon: { shape: 'chest', a: '#3a2622', b: '#ff7a30' },
    desc: 'The plates she drags over the vents. Cullet’s glassmen wanted them for a furnace door. They’re warm all winter, and in summer you’ll wish you’d sold them.',
    armor: { slot: 'chest', defense: 5, weight: 'heavy', look: { top: 4, tunic: '#3a2622', trim: '#c85a24', shoulderPads: '#5a2a1a' } },
    named: { fx: 'thorns', text: 'Whatever hits you takes a third of the blow back.', cap: 5, from: ['oldbellows'], chance: 0.04, where: 'Old Bellows, the Burnt Reach' },
  }),
  N({
    id: 'u_twelfth_iron', name: 'The twelfth boat’s iron', kind: 'weapon', value: 520, icon: { shape: 'sword', a: '#a8b0b4', b: '#6a4a2a' },
    desc: 'There was a twelfth boat. She got away, and the man who threw this has dined out on it in Corrie for thirty years. He never did say that he’d missed.',
    weapon: { damage: 6, speed: 0.95, held: 'sword', reach: 1, crit: 0.03 },
    named: { fx: 'chill', text: 'Each blow chills: the foe moves at two thirds of its pace for three seconds.', cap: 5, from: ['elevenboats'], chance: 0.05, where: 'Eleven Boats, the Wrecking Pool' },
  }),
  N({
    id: 'u_dogger_bell', name: 'The Dogger’s bell-guard', kind: 'armor', value: 360, icon: { shape: 'gloves', a: '#4a5a6a', b: '#c8a050' },
    desc: 'Beaten out of the ship’s bell it had stuck in its claw. If you punch somebody hard enough in it, it still tells the time.',
    armor: { slot: 'hands', defense: 5, weight: 'heavy', look: { gloves: '#4a5a6a' } },
    named: { fx: 'glassward', text: 'When you fall below half your health, a ward takes the next fifth of it in blows. Once a minute.', cap: 3, from: ['r_dogger'], chance: 0.06, where: 'The Dogger, the Shingle Coast' },
  }),
  N({
    id: 'u_barred_hood', name: 'Old Barred’s hood', kind: 'armor', value: 360, icon: { shape: 'helm', a: '#c8c0b0' },
    desc: 'Owl-bear down, feather side out. Put it up, and you can’t hear your own feet.',
    armor: { slot: 'head', defense: 2, vigor: 20, roll: 0.08, weight: 'medium', look: { hat: 'hood', hatColor: '#c8c0b0' } },
    named: { fx: 'stone_skin', text: 'The first blow after eight quiet seconds does half its damage.', cap: 3, from: ['r_oldbarred'], chance: 0.06, where: 'Old Barred, the Sallow Wood' },
  }),
  N({
    id: 'u_alderman_boots', name: 'The Alderman’s boots', kind: 'armor', value: 360, icon: { shape: 'boots', a: '#6a2a2a', b: '#d8b050' },
    desc: 'Boar-hide, cut from the Alderman himself, and very well cut. He had more to spare than most aldermen.',
    armor: { slot: 'feet', defense: 2, vigor: 20, weight: 'medium', look: { boots: '#6a2a2a', shoes: 1 } },
    named: { fx: 'fortune', text: 'Creatures you kill drop a third more marks.', cap: 3, from: ['r_alderman'], chance: 0.06, where: 'The Alderman, the Hill Country' },
  }),
  N({
    id: 'u_nan_breeches', name: 'Black Nan’s breeches', kind: 'armor', value: 360, icon: { shape: 'legs', a: '#2e2a28', b: '#c8b48a' },
    desc: 'Kleft goat-hair, black, and there isn’t a thorn on the Shelves that’ll go through it. The seat’s been reinforced, by someone who’d met her.',
    armor: { slot: 'legs', defense: 2, wind: 0.2, weight: 'medium', look: { trousers: '#2e2a28', legs: 0 } },
    named: { fx: 'drover', text: 'Out of a fight you run 12% faster.', cap: 3, from: ['r_nanny'], chance: 0.06, where: 'Black Nan, the Shelves' },
  }),
  N({
    id: 'u_lordship_pin', name: 'His Lordship’s hatpin', kind: 'weapon', value: 360, icon: { shape: 'sword', a: '#e8d8a0', b: '#c8302a' },
    desc: 'A yard long, and it was holding on a very large hat. The hat’s owner has written to say that you may keep it.',
    weapon: { damage: 2, speed: 1.2, held: 'sword', crit: 0.12 },
    named: { fx: 'crit_heal', text: 'Critical hits give back 2% of your health.', cap: 3, from: ['r_pickpocket'], chance: 0.06, where: 'His Lordship, the Cane Coast' },
  }),
  N({
    id: 'u_sunday_mitts', name: 'Sunday gloves', kind: 'armor', value: 360, icon: { shape: 'gloves', a: '#141216', b: '#c89a3a' },
    desc: 'Tar adder, black, a gold line to each finger. Nobody on the Landing’s ever worn them on a Monday, and nobody’ll tell you why.',
    armor: { slot: 'hands', defense: 1, vigor: 20, weight: 'light', look: { gloves: '#1a181c' } },
    named: { fx: 'weaken', text: 'Your blows tarnish: a foe you’ve hit does 15% less damage for four seconds.', cap: 3, from: ['r_sunday'], chance: 0.06, where: 'Sunday, the Pitch' },
  }),
  N({
    id: 'u_kiln_cowl', name: 'The Kiln-man’s cowl', kind: 'armor', value: 360, icon: { shape: 'helm', a: '#c86a2a' },
    desc: 'Vent-lizard hide, the sort the Cullet glassmen wear at the furnace mouth. This one’s off the lizard that ate the furnace.',
    armor: { slot: 'head', defense: 3, vigor: 30, weight: 'light', look: { hat: 'hood', hatColor: '#8a3a1e' } },
    named: { fx: 'last_stand', text: 'Below a third of your health, you take a quarter less from every blow.', cap: 3, from: ['r_kiln'], chance: 0.06, where: 'The Kiln, the Burnt Reach' },
  }),
  // The bandit chiefs' own weapons (data/forts.ts): each carries one, and now and then it comes away with them
  N({
    id: 'u_rudd_halberd', name: 'Saul Rudd\'s halberd', kind: 'weapon', value: 420, icon: { shape: 'sword', a: '#c8ccd4', b: '#2a4a8a' },
    desc: 'Charter watch issue, with the road sign filed off the socket. Saul Rudd walked off his post at the Ansbury gate with it eleven years ago, and has been taking tolls on the Crown Road with it ever since.',
    weapon: { damage: 9, speed: 0.85, held: 'bronzeSword', reach: 1 },
    named: { fx: 'weaken', text: 'Your blows tarnish: a foe you\'ve hit does 15% less damage for four seconds.', cap: 5, from: ['chief_gibbet'], chance: 0.08, where: 'Captain Saul Rudd, Gibbet Knoll' },
  }),
  N({
    id: 'u_garside_flail', name: 'Jem Garside\'s flail', kind: 'weapon', value: 420, icon: { shape: 'sword', a: '#6a6a62', b: '#2e3a1e' },
    desc: 'A threshing flail with the swingle swapped for an iron ball from a ditch below the old castle. Jem Garside says it\'s a cannonball. It isn\'t, but nobody at Breakneck argues the point with him.',
    weapon: { damage: 10, speed: 0.9, held: 'bronzeSword', crit: 0.06 },
    named: { fx: 'howl', text: 'A kill puts you in a fury: you attack a quarter faster for six seconds.', cap: 3, from: ['chief_breakneck'], chance: 0.08, where: 'Jem Garside, Breakneck Stockade' },
  }),
  N({
    id: 'u_crane_rapier', name: 'Bettany Crane\'s rapier', kind: 'weapon', value: 440, icon: { shape: 'sword', a: '#d8dce2', b: '#c8a050' },
    desc: 'A captain\'s rapier, gilt on the guard, taken off a merchantman that Bettany Crane\'s false lights brought onto the Blackwater rocks. She kept the sword and sold the captain back to his family.',
    weapon: { damage: 3, speed: 1.15, held: 'sword', reach: 0.25, crit: 0.09 },
    named: { fx: 'chain', text: 'A critical hit leaps to the nearest other foe, for half as much.', cap: 5, from: ['chief_blackwater'], chance: 0.08, where: 'Bettany Crane, Blackwater Pale' },
  }),
  N({
    id: 'u_mardle_scythe', name: 'Agnes Mardle\'s scythe', kind: 'weapon', value: 430, icon: { shape: 'sword', a: '#8a8a7a', b: '#3a4a2a' },
    desc: 'Agnes Mardle\'s grandmother cut reed on the Wrath with this blade. Agnes had the smith at Stilt Fort set it straight on a longer pole, and now it cuts whatever comes up the boardwalks.',
    weapon: { damage: 10, speed: 0.8, held: 'bronzeSword', reach: 0.5, crit: 0.06 },
    named: { fx: 'second_wind', text: 'A kill gives back 6% of your health.', cap: 3, from: ['chief_stilts'], chance: 0.08, where: 'Agnes Mardle, Stilt Fort' },
  }),
  N({
    id: 'u_pascoe_crossbow', name: 'Kit Pascoe\'s crossbow', kind: 'weapon', value: 480, icon: { shape: 'bow', a: '#3a2a1e', b: '#c86a2a' },
    desc: 'A mine captain\'s crossbow, built to keep claim jumpers off the tin. Kit Pascoe jumped the claim anyway, kept the crossbow, and put the captain\'s name on a cairn up the valley.',
    weapon: { damage: 9, speed: 0.9, held: 'sword', crit: 0.09 },
    named: { fx: 'momentum', text: 'Each blow in a row on the same foe hits 5% harder, up to a quarter more.', cap: 3, from: ['chief_carrack'], chance: 0.08, where: 'Kit Pascoe, Carrack Pale' },
  }),
];

/** Named pieces by the creature that drops them. */
export const NAMED_BY_SOURCE = new Map<string, ItemDef[]>();
for (const d of NAMED_ITEMS) for (const t of d.named!.from) NAMED_BY_SOURCE.set(t, [...(NAMED_BY_SOURCE.get(t) ?? []), d]);
