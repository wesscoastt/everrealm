import { heightAt, regionAt, REGION_INFO, SEA } from './terrain';

// Which waters are which: the warm coral seas, the temperate ones round the Counties, the cold north, and fresh water.

export type Climate = 'warm' | 'cold' | 'temperate' | 'fresh';
const WARM = new Set(['keys', 'glades', 'bright', 'verandah', 'cane', 'burnt']), COLD = new Set(['sickle', 'gannet', 'tolmen', 'kell', 'inkholm']);
const known = new Map<number, Climate>();
/** The waters at a place: fresh in a river's country, unless the open sea is at hand. Asked once for each patch of sixteen blocks. */
export function climateAt(x: number, z: number): Climate {
  const cx = Math.round(x / 16), cz = Math.round(z / 16), key = cx * 65536 + cz, had = known.get(key);
  if (had) return had;
  const r = regionAt(cx * 16, cz * 16).a as string;
  let sea = (REGION_INFO as Record<string, { water: string } | undefined>)[r]?.water === 'sea';
  // (rivers and lakes are never this deep)
  for (let i = 0; i < 17 && !sea; i++) { const d = i === 0 ? 0 : i < 9 ? 28 : 60, a = i * 0.7854; sea = heightAt(Math.round(cx * 16 + Math.sin(a) * d), Math.round(cz * 16 + Math.cos(a) * d)) <= SEA - 8; }
  const w: Climate = !sea ? 'fresh' : WARM.has(r) ? 'warm' : COLD.has(r) ? 'cold' : 'temperate';
  if (known.size > 4000) known.clear();
  known.set(key, w); return w;
}
