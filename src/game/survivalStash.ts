import type { Equip } from '../data/items';
import type { Stack } from './state';

// The isle's stash (game/Survival.ts, docs/SURVIVAL.md "Match state is apart from the character"). On the way out to
// the Forgotten Kingdom your pack, what you wear and your meal's and drink's good are put by in one flag, and the
// save's own are emptied for the match's kit; on the way home (or on the next load, if the game closed on the isle)
// the isle's things are thrown out and yours put back exactly. No three.js here: scripts/survivalbot.ts checks the
// round trip.

/** The part of a save the stash touches. */
export interface StashSave { inv: (Stack | null)[]; equip: Equip; flags: Record<string, unknown>; pos: [number, number, number]; yaw: number }
interface Stash { inv: (Stack | null)[]; equip: Equip; buffs: { food: unknown; drink: unknown }; pos: [number, number, number]; yaw: number }

const KEY = 'sv:stash';

/** Your own things put by, once: a second call while a stash is held changes nothing (so nothing can be put by twice). */
export function putBy(s: StashSave): void {
  if (s.flags[KEY]) return;
  const st: Stash = {
    inv: s.inv.map((x) => (x ? { ...x } : null)),
    equip: { ...s.equip },
    buffs: { food: s.flags['buff:food'] ?? null, drink: s.flags['buff:drink'] ?? null },
    pos: [...s.pos] as [number, number, number], yaw: s.yaw,
  };
  s.flags[KEY] = st;
}

/** The save emptied to the match's kit: one weapon worn, nothing else, no meal's or drink's good. Only with a stash held. */
export function kitOut(s: StashSave, weapon: string): boolean {
  if (!s.flags[KEY]) return false;
  for (let i = 0; i < s.inv.length; i++) s.inv[i] = null;
  const eq = s.equip as unknown as Record<string, unknown>;
  for (const k of Object.keys(eq)) delete eq[k];
  s.equip.weapon = weapon;
  delete s.flags['buff:food']; delete s.flags['buff:drink'];
  return true;
}

/** Whether a save holds the stash (it's on the isle, or closed there). */
export const hasStash = (s: StashSave): boolean => !!s.flags[KEY];

/**
 * The stash given back into a save: the isle's pack and gear thrown out, your own put back, your meal's and drink's
 * good as it was, and you where you set out from. Returns that place (null if there was no stash).
 */
export function restoreStash(s: StashSave): { pos: [number, number, number]; yaw: number } | null {
  const st = s.flags[KEY] as Stash | undefined;
  delete s.flags['sv:active'];
  if (!st) return null;
  for (let i = 0; i < s.inv.length; i++) s.inv[i] = st.inv[i] ? { ...st.inv[i]! } : null;
  const eq = s.equip as unknown as Record<string, unknown>;
  for (const k of Object.keys(eq)) delete eq[k];
  Object.assign(s.equip, st.equip);
  for (const k of ['food', 'drink'] as const) { if (st.buffs?.[k]) s.flags['buff:' + k] = st.buffs[k]; else delete s.flags['buff:' + k]; }
  delete s.flags[KEY];
  s.pos = [...st.pos] as [number, number, number];
  s.yaw = st.yaw;
  return { pos: s.pos, yaw: s.yaw };
}
