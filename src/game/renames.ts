import type { SaveData } from './state';

/**
 * Names changed on the realm (a name change token from the store), carried into a save kept in this browser: its
 * own name when the new one is the account's (renamed from another browser), and the names it keeps of others, the
 * friends list, the ignore list and a Pledge. True if anything changed.
 */
export function carryRenames(save: SaveData, renames: Record<string, string>, ownNames: string[]): boolean {
  const map = new Map(Object.entries(renames).map(([a, b]) => [a.toLowerCase(), b]));
  if (!map.size) return false;
  let changed = false;
  const now = map.get(save.name.toLowerCase());
  if (now && ownNames.some((n) => n.toLowerCase() === now.toLowerCase())) { save.name = now; changed = true; }
  const flags = save.flags as Record<string, unknown>;
  const friends = flags.friends;
  if (Array.isArray(friends)) {
    const next = friends.map((n) => (typeof n === 'string' ? map.get(n.toLowerCase()) ?? n : n));
    if (next.some((n, i) => n !== friends[i])) { flags.friends = next.filter((n, i) => next.findIndex((m) => String(m).toLowerCase() === String(n).toLowerCase()) === i); changed = true; }
  }
  const ign = save.settings?.ignored;
  if (Array.isArray(ign)) {
    const next = ign.map((n) => (map.get(n.toLowerCase())?.toLowerCase() ?? n));
    if (next.some((n, i) => n !== ign[i])) { save.settings.ignored = [...new Set(next)]; changed = true; }
  }
  const spouse = flags.spouse;
  if (typeof spouse === 'string' && map.has(spouse.toLowerCase())) { flags.spouse = map.get(spouse.toLowerCase()); changed = true; }
  return changed;
}
