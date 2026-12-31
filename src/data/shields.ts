import type { ItemDef } from './items';
import type { OffhandFamily, OffhandModel } from '../entities/humanoid';
import { DUNGEON_WEAPONS, REGION_WEAPONS, SOURCES, WEAPON_SMITHING, type Source } from './weapons';

// The realm's shields (owner 2026-12-18: "add a bunch of types of shields into the game"). Carried on the
// left arm beside any one-handed weapon (never with a two-hander, a bow or a staff), in the off-hand slot.
// Like the weapons, each kind spends the same small budget its own way, so a new shield is a different way
// to stand, not a bigger number: a buckler is quick and made for bashing, a tower shield stops nearly
// everything and rolls like a cart. Made by the same smiths and armouries as the weapons, in their colours.

type Trait = 'guard' | 'defense' | 'vigor' | 'bash' | 'roll';
/** What a point buys: a blocked blow takes 3% more off, a point of armour, ten health, a fifth harder bash, a roll 0.04 s longer. */
export const SHIELD_PER = { guard: 0.03, defense: 1, vigor: 10, bash: 0.2, roll: 0.04 };
export const SHIELD_BUDGET = 6;

/** Each kind's spend of the six points, its name and what it's like. */
const KINDS: Record<'buckler' | 'round' | 'heater' | 'kite' | 'tower', { pts: Partial<Record<Trait, number>>; noun: string; lines: string[] }> = {
  buckler: { pts: { bash: 3, guard: 1, roll: 2 }, noun: 'buckler', lines: ['A fist-sized shield on a single grip. It doesn\'t stop much, but it gets in a foe\'s face quickly and leaves you light on your feet.', 'Small and round with a big boss. Held out at arm\'s length, it\'s a second weapon as much as a shield.'] },
  round: { pts: { guard: 2, bash: 2, defense: 2 }, noun: 'round shield', lines: ['Planks glued edge to edge, faced with hide and rimmed in iron. The shield most people mean when they say one.', 'A round shield, as wide as your shoulders. Good for a shove, good for a blow, good for a table at a pinch.'] },
  heater: { pts: { guard: 3, defense: 2, vigor: 1 }, noun: 'heater shield', lines: ['Flat-topped and pointed below, shaped like a smoothing iron. It covers you from shoulder to hip.', 'The rider\'s shield, cut down for the foot: a hand shorter than a kite and easier to carry all day.'] },
  kite: { pts: { guard: 3, vigor: 3 }, noun: 'kite shield', lines: ['Long and tapering, covering you from chin to shin. Heavy on the arm by evening.', 'A long kite shield. Ground it, and you can stand behind it while the worst goes past.'] },
  tower: { pts: { guard: 5, defense: 3, roll: -2 }, noun: 'tower shield', lines: ['A wall with a handle. Little gets past it, and you don\'t roll anywhere quickly with it on your arm.', 'Tall as a door and nearly as heavy. Set it down and nothing in front of you is your problem.'] },
};
type Kind = keyof typeof KINDS;

/** Who makes which shields (by the maker's name in data/weapons.ts), and its emblem if it has one. */
const MAKERS: Record<string, { kinds: Kind[]; face?: string; emblem?: string; nouns?: Partial<Record<Kind, string>> }> = {
  Hollin: { kinds: ['buckler', 'round', 'heater'], face: '#2e4a72', emblem: '#d8c890' },
  Charter: { kinds: ['heater', 'kite', 'tower'], face: '#2a4a8a', emblem: '#e0bd64' },
  Turnpike: { kinds: ['buckler', 'kite'], face: '#2a4a86' },
  Hagworm: { kinds: ['round', 'kite'], face: '#3a4a2a', emblem: '#5a7a3a' },
  Gullmouth: { kinds: ['round', 'buckler'], face: '#2a5a6a', emblem: '#c8a050', nouns: { buckler: 'boarding buckler' } },
  Harrowgate: { kinds: ['tower', 'heater'], face: '#3a2a24', emblem: '#c86a2a', nouns: { tower: 'pavise' } },
  Kirkglass: { kinds: ['kite', 'buckler'], face: '#2a3a42', emblem: '#9fe8ff' },
  Cragsby: { kinds: ['round', 'tower'], face: '#e8dcc0', emblem: '#3a5a7a' },
  Fen: { kinds: ['round'], face: '#3a4a2e', emblem: '#8a7a4a', nouns: { round: 'reed shield' } },
  Barrow: { kinds: ['heater', 'tower'], face: '#3a5a4a', emblem: '#8a6a3a' },
  Pit: { kinds: ['round'], face: '#3a362e', emblem: '#c8a050' },
  Tregarthen: { kinds: ['heater'], face: '#2a1e2a', emblem: '#d8b04a' },
  Tidebell: { kinds: ['kite'], face: '#26342e', emblem: '#d8b04a' },
  'Black Gull': { kinds: ['buckler'], face: '#1e1e24', emblem: '#c8a050' },
  Barrowborn: { kinds: ['tower'], face: '#1a1a20', emblem: '#d8b050' },
  Linkforged: { kinds: ['heater'], face: '#2a3a5a', emblem: '#9fe8ff' },
  Corvo: { kinds: ['buckler'], face: '#1a1a20', emblem: '#d8b050' },
  Kilnwright: { kinds: ['tower'], face: '#3e8a74', emblem: '#d8b050' },
  Kettle: { kinds: ['kite'], face: '#d8d0c0', emblem: '#c8f4ff' },
  Bronze: { kinds: ['buckler', 'round'] },
  Iron: { kinds: ['heater', 'kite', 'tower'] },
  Steel: { kinds: ['heater', 'round', 'buckler'], face: '#5a2e24' },
  Cobalt: { kinds: ['kite', 'buckler'], face: '#2a3a6a' },
  Wolfram: { kinds: ['tower', 'round'], face: '#3a3236' },
  'Sky-iron': { kinds: ['kite', 'heater'], face: '#6a5a4a', emblem: '#fff4d8' },
  'Blue-iron': { kinds: ['tower', 'heater', 'buckler'], face: '#2a1e34', emblem: '#d8b050' },
  Shellback: { kinds: ['round', 'buckler'], face: '#a8542e', nouns: { round: 'shell', buckler: 'shell buckler' } },
};

/** The shield's own numbers, read by the game (Game.ts guardCut, armour, bash). */
export interface ShieldStats { guard: number; defense: number; vigor: number; bash: number; roll: number }
export function shieldStats(d: ItemDef | undefined): ShieldStats | null {
  const t = d?.trinket;
  if (!t || t.slot !== 'offhand' || !t.model || !SHIELD_FAMILIES.has(t.model.family)) return null;
  return { guard: t.guard ?? 0, defense: t.defense ?? 0, vigor: t.vigor ?? 0, bash: t.bash ?? 0, roll: t.roll ?? 0 };
}
export const SHIELD_FAMILIES = new Set<OffhandFamily>(['buckler', 'round', 'heater', 'kite', 'tower']);

const r2 = (v: number) => Math.round(v * 100) / 100;
function describe(s: ShieldStats): string {
  const parts = [`Blocks take ${Math.round((0.65 + s.guard) * 100)}% off`];
  if (s.defense) parts.push(`defence +${s.defense}`);
  if (s.vigor) parts.push(`health +${s.vigor}`);
  if (s.bash) parts.push(`bash ${Math.round(s.bash * 100)}% harder and cheaper`);
  if (s.roll) parts.push(`rolls ${s.roll > 0 ? 'longer' : 'shorter'} by ${Math.abs(Math.round(s.roll * 100) / 100)} s`);
  const lead = s.guard >= 0.15 ? 'Wall' : s.bash >= 0.6 ? 'Quick' : s.vigor >= 30 ? 'Steady' : s.guard >= 0.09 ? 'Sure' : 'Sturdy';
  return `${lead}. Shield (off hand). ${parts.join(', ')}.`;
}
const slug = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, '');

export const SHIELD_ITEMS: ItemDef[] = [];
for (const s of SOURCES as Source[]) {
  const m = MAKERS[s.name];
  if (!m) continue;
  m.kinds.forEach((k, i) => {
    const K = KINDS[k], p = { guard: 0, defense: 0, vigor: 0, bash: 0, roll: 0, ...K.pts };
    const stats: ShieldStats = { guard: r2(p.guard * SHIELD_PER.guard), defense: p.defense * SHIELD_PER.defense, vigor: p.vigor * SHIELD_PER.vigor, bash: r2(p.bash * SHIELD_PER.bash), roll: r2(p.roll * SHIELD_PER.roll) };
    const model: OffhandModel = { family: k, face: m.face ?? s.colours.grip, rim: s.colours.metal, boss: s.colours.accent ?? s.colours.metal, emblem: m.emblem, glow: s.colours.glow };
    const id = `s_${slug(s.name)}_${k}`;
    SHIELD_ITEMS.push({
      id, name: `${s.name} ${m.nouns?.[k] ?? K.noun}`, kind: 'armor', rarity: s.rarity, stack: false,
      value: Math.round(s.value * (k === 'tower' ? 1.3 : k === 'buckler' ? 0.8 : 1)),
      icon: { shape: 'chest', a: model.face, b: model.rim },
      desc: `${K.lines[i % K.lines.length]} ${s.lines[i % s.lines.length]}`,
      trinket: { slot: 'offhand', model, defense: stats.defense || undefined, vigor: stats.vigor || undefined, roll: stats.roll || undefined, guard: stats.guard, bash: stats.bash || undefined },
      stats: describe(stats),
    });
    // (they drop, are found and are smithed where the maker's weapons are)
    if (s.region) (REGION_WEAPONS[s.region] ??= []).push(id);
    if (s.dungeon) (DUNGEON_WEAPONS[s.dungeon] ??= []).push(id);
    if (s.smith) WEAPON_SMITHING.push({ id, bar: s.smith.bar, bars: k === 'tower' ? 4 : k === 'buckler' ? 1 : 2, level: s.smith.level + 1 + (i % 3) });
  });
}
