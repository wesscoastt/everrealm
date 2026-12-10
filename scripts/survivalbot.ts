// The Survival Games' node check (docs/SURVIVAL.md): the isle's data hangs together, and its chests hold what their
// tiers promise. Rolls thousands of chests at several levels and checks every id resolves to a real item at the
// opener's level, the rarity spread per tier is in its bounds, legendaries come only from the vault and epic
// chests, and supplies are the isle's own (worth nothing off it). Also checks the arena: every chest spot, plinth,
// guard and the gas stand on the isle, inside the Shroud's first ring, and the rivals' names are unique.
//   npm run -s survivalbot

import { ITEMS } from '../src/data/items';
import { ARENAS, CHEST_TIERS, RIVALS, type ChestTier } from '../src/data/survival';
import { gearPools, rollChest } from '../src/game/survivalLoot';
import { fkDist } from '../src/world/arenaIsle';
import { createSeededRandom } from '../src/utils/random';
import { hasStash, kitOut, putBy, restoreStash } from '../src/game/survivalStash';
import type { Equip } from '../src/data/items';

let errors = 0;
const fail = (s: string) => { errors++; if (errors < 40) console.log('  ✗ ' + s); };
const RAR = ['common', 'uncommon', 'rare', 'epic', 'legendary'] as const;

// ---------------------------------------------------------------- the pools
const pools = gearPools();
console.log(`Gear pools: ${pools.weapon.length} weapons, ${pools.armour.length} armour pieces.`);
if (pools.weapon.length < 10) fail('too few weapons to roll from');
if (pools.armour.length < 20) fail('too few armour pieces to roll from');

// ---------------------------------------------------------------- the chests
const N = 3000;
for (const L of [5, 20, 40]) {
  const rnd = createSeededRandom(1000 + L);
  for (const tier of Object.keys(CHEST_TIERS) as ChestTier[]) {
    const T = CHEST_TIERS[tier];
    const count = [0, 0, 0, 0, 0], items: number[] = [];
    let gear = 0, sup = 0;
    for (let i = 0; i < N; i++) {
      const got = rollChest(tier, L, rnd);
      items.push(got.length);
      if (got.length < T.items[0] || got.length > T.items[1]) fail(`${tier} L${L}: ${got.length} items, outside ${T.items}`);
      for (const id of got) {
        const d = ITEMS[id];
        if (!d) { fail(`${tier} L${L}: ${id} is no item`); continue; }
        if (d.kind === 'food') {
          sup++;
          if (!id.startsWith('sv_')) fail(`${tier}: supply ${id} isn't the isle's own`);
          if (d.value !== 0) fail(`${tier}: supply ${id} is worth ${d.value} off the isle`);
          continue;
        }
        gear++;
        if (!d.weapon && !d.armor) fail(`${tier}: ${id} is neither gear nor a supply`);
        if ((d.ilvl ?? 1) > L) fail(`${tier} L${L}: ${id} is level ${d.ilvl}, above the opener's ${L}`);
        count[RAR.indexOf(d.rarity as (typeof RAR)[number])]++;
      }
    }
    const pct = count.map((c) => (gear ? Math.round((c / gear) * 1000) / 10 : 0));
    if (L === 20) console.log(`  ${tier.padEnd(9)} ${(items.reduce((s, v) => s + v, 0) / N).toFixed(2)} items, ${Math.round((sup / (gear + sup)) * 100)}% supplies; gear: ${RAR.map((r, i) => `${r} ${pct[i]}%`).join(', ')}`);
    // legendaries only where the tier gives them; nothing better than its odds allow
    T.quality.forEach((w, q) => { if (w === 0 && q < 4 && count[q] > 0) fail(`${tier} L${L}: ${count[q]} ${RAR[q]} with no weight for it`); });
    if (T.quality[4] === 0 && count[4] > 0) fail(`${tier} L${L}: ${count[4]} legendaries from a tier that gives none`);
    if (T.quality[4] > 0 && count[4] === 0) fail(`${tier} L${L}: no legendaries in ${N} chests`);
  }
}

// ---------------------------------------------------------------- the arena
for (const A of ARENAS) {
  const first = A.ring.start;
  for (const sp of A.chests) {
    const d = fkDist(sp.x, sp.z);
    if (d < 2) fail(`${A.id}: chest at ${sp.x},${sp.z} is off the isle (${d.toFixed(1)})`);
    if (Math.hypot(sp.x - A.x, sp.z - A.z) > first) fail(`${A.id}: chest at ${sp.x},${sp.z} is outside the first ring`);
    if (!CHEST_TIERS[sp.tier]) fail(`${A.id}: chest tier ${sp.tier}`);
  }
  if (A.plinths.length < RIVALS.length + 1) fail(`${A.id}: ${A.plinths.length} plinths for ${RIVALS.length + 1} people`);
  for (const [px, pz] of A.plinths) if (fkDist(A.x + px, A.z + pz) < 10) fail(`${A.id}: plinth ${px},${pz} is near the shore`);
  for (const g of A.guards) if (fkDist(g.x, g.z) < 2) fail(`${A.id}: guard off the isle`);
  for (const h of A.hazards) if (fkDist(h.x, h.z) < 2) fail(`${A.id}: hazard off the isle`);
  let r = first;
  for (const s of A.ring.stages) { if (s.to >= r) fail(`${A.id}: a stage that doesn't shrink (${r} to ${s.to})`); r = s.to; }
  const tiers = A.chests.reduce((m, c) => m.set(c.tier, (m.get(c.tier) ?? 0) + 1), new Map<string, number>());
  console.log(`Arena ${A.name}: ${A.chests.length} chest spots (${[...tiers].map(([k, v]) => `${v} ${k}`).join(', ')}), ${A.plinths.length} plinths, ${A.ring.stages.length} Shroud stages.`);
}
const names = new Set(RIVALS.map((r) => r.name));
if (names.size !== RIVALS.length) fail('two rivals share a name');
for (const r of RIVALS) if (!r.bark || !r.last) fail(`${r.name} has nothing to say`);

// ---------------------------------------------------------------- the stash: out and home, and a reload on the isle
{
  const mk = () => ({
    inv: [{ id: 'iron_sword', n: 1 }, null, { id: 'bread', n: 7 }, null] as ({ id: string; n: number } | null)[],
    equip: { weapon: 'w_charter_sword', head: null, chest: 'charter_chest' } as unknown as Equip,
    flags: { 'buff:food': { id: 'pie', left: 300 }, keep: 1 } as Record<string, unknown>,
    pos: [151, 19, 188] as [number, number, number], yaw: 1.5,
  });
  // (keys in order: the flags' order is nobody's business)
  const canon = (v: unknown): string => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a.localeCompare(b))) : x));
  const s = mk(), want = canon(mk());
  putBy(s);
  if (!hasStash(s)) fail('stash: nothing put by');
  kitOut(s, 'worn_sword_lv11');
  if (s.inv.some(Boolean) || s.equip.weapon !== 'worn_sword_lv11' || (s.equip as unknown as Record<string, unknown>).chest || s.flags['buff:food']) fail('stash: the kit kept something of yours');
  // the isle's finds, and the isle's place
  s.inv[0] = { id: 'sv_mend', n: 2 }; s.inv[3] = { id: 'iron_sword__keen3', n: 1 }; s.equip.weapon = 'iron_sword__keen3'; s.pos = [-3000, 22, -3000];
  putBy(s); // (a second put-by mid-match must not overwrite your own things with the isle's)
  const back = restoreStash(JSON.parse(JSON.stringify(s)));
  const t = JSON.parse(JSON.stringify(s)); restoreStash(t);
  const got = canon(t);
  if (got !== want) fail(`stash: home isn't as you left it\n    want ${want}\n    got  ${got}`);
  if (!back || back.pos[0] !== 151) fail('stash: not home where you set out from');
  if (restoreStash(t) !== null) fail('stash: restored twice');
  console.log('Stash: out to the isle, home again, and home after a reload mid-match, all leave the save as it was.');
}

console.log(errors ? `${errors} problem(s).` : 'No problems.');
process.exit(errors ? 1 : 0);
