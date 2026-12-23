import type { Vector3 } from 'three';

/**
 * Every hearth, firepit and forge that's been built, for the sound of it: the crackle comes from the fire itself
 * (Game.listen finds the nearest). A place let go as you walk off leaves its fires listed; they're far out of earshot.
 */
const FLAMES = new Map<string, [number, number, number]>();

export function flameAt(x: number, y: number, z: number): void { FLAMES.set(`${Math.round(x)},${Math.round(y)},${Math.round(z)}`, [x, y, z]); }

/** The nearest fire within r blocks of p, how far off it is, and which way it lies (a bearing); null with none. */
export function nearestFlame(p: Vector3, r: number): { d: number; at: number } | null {
  let best = r, at = 0, found = false;
  for (const [x, y, z] of FLAMES.values()) {
    const dx = x - p.x, dz = z - p.z;
    if (Math.abs(dx) > best || Math.abs(dz) > best || Math.abs(y - p.y) > 5) continue;
    const d = Math.hypot(dx, (y - p.y) * 1.5, dz);
    if (d < best) { best = d; at = Math.atan2(dx, dz); found = true; }
  }
  return found ? { d: best, at } : null;
}
