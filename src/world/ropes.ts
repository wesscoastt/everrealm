import type { PropDesc, Site } from './sites';

// What holds a rope up. Ropes, washing lines, bunting and strings of lamps are laid out by eye, all over the world, and
// a good many ended in the air (owner 2026-12-26). When the world's planned, both ends of every one are looked at
// (tieRopes), and an end with nothing by it is given something: a beam it reaches up to, a peg, or a post of its own.
// scripts/ropecheck.ts goes over the finished world with the same questions.

export type V3 = [number, number, number];
type At = (x: number, y: number, z: number) => boolean; // is there something solid here?
export const LINES = new Set(['rope', 'bunting', 'stringLights', 'sheetLine', 'washLine']);
/** Things that couldn't hold a rope, however near they stand. */
const SOFT = new Set([...LINES, 'smoke', 'glow', 'motes', 'shaft', 'falls', 'bedPlants', 'reeds', 'fishBox', 'barrel', 'crate', 'boat', 'pebbles', 'fruit', 'fence', 'planter', 'bench']);

export const spanOf = (p: PropDesc): number => p.len ?? (p.t === 'bunting' ? 8 : p.t === 'stringLights' ? 6 : 4);
/** Hanging straight down (a bell rope, a hoist): only its top wants holding. */
export const hangs = (p: PropDesc): boolean => p.t === 'rope' && spanOf(p) < 1.1 && (p.h ?? 0) > 0.4;
export const along = (p: PropDesc, d: number, up: number): V3 => [p.x + Math.cos(p.ry ?? 0) * d, p.y + up, p.z - Math.sin(p.ry ?? 0) * d];
export function lineEnds(p: PropDesc): V3[] {
  const L = spanOf(p);
  if (p.t === 'rope') return hangs(p) ? [along(p, 0, 0)] : [along(p, 0, 0), along(p, L, -(p.h ?? 0))];
  const up = p.t === 'washLine' ? -0.8 : 0; // (its posts go down that far into the ground)
  return [along(p, -L / 2, up), along(p, L / 2, up)];
}
const hangsTo = (p: PropDesc, x: number, y: number, z: number) => (p.len ?? 4) <= 0.02 && Math.hypot(p.x - x, p.z - z) < 0.1 && Math.abs(p.y - (p.h ?? 0) - y) < 0.1;
export function heldBy(solid: At, props: PropDesc[], [x, y, z]: V3): string {
  const r = 0.32;
  if ([[0, 0, 0], [r, 0, 0], [-r, 0, 0], [0, r, 0], [0, -r, 0], [0, 0, r], [0, 0, -r]].some(([a, b, c]) => solid(x + a, y + b, z + c))) return 'block';
  for (const p of props) if (p.t === 'rope' ? hangsTo(p, x, y, z) : !SOFT.has(p.t) && Math.hypot(p.x - x, p.z - z) < (p.t === 'ship' ? 14 : p.t === 'linePost' ? 0.3 : 0.9) && y > p.y - 1.5 && y < p.y + 14) return p.t;
  return '';
}

/** A rope from one point to another, sagging this much. */
export function ropeFrom(a: V3, b: V3, sag: number): PropDesc {
  const dx = b[0] - a[0], dz = b[2] - a[2];
  return { t: 'rope', x: a[0], y: a[1], z: a[2], ry: Math.atan2(-dz, dx), len: Math.max(0.02, Math.hypot(dx, dz)), h: a[1] - b[1], r: sag } as PropDesc;
}

/** Give every loose end in the world something to be tied to. */
export function tieRopes(sites: Site[], solid: At): void {
  for (const s of sites) {
    const lines = s.props.filter((p) => LINES.has(p.t));
    if (!lines.length) continue;
    const cellBelow = (x: number, y: number, z: number, most: number): number | null => { for (let k = 0; k <= most; k++) if (solid(x, y - k, z)) return Math.floor(y - k) + 1; return null; };
    const cellAbove = (x: number, y: number, z: number, most: number): number | null => { for (let k = 0; k <= most; k++) if (solid(x, y + k, z)) return Math.floor(y + k); return null; };
    // (over a drop, a gallows on the nearest ground beside it, reaching out)
    const gallows = (st: Site, x: number, y: number, z: number): void => {
      for (const arm of [1, 1.5, 2, 2.5, 3, 4]) for (let q = 0; q < 8; q++) {
        const ry = (q * Math.PI) / 4, floor = cellBelow(x - Math.cos(ry) * arm, y, z + Math.sin(ry) * arm, 5);
        if (floor !== null && y - floor > 0.5) { st.props.push({ t: 'linePost', x, y: floor, z, ry, h: y - floor + 0.05, len: arm } as PropDesc); return; }
      }
    };
    // A rope laid through a wall or a bank (more than the rail it goes over) comes down
    const through = (p: PropDesc): boolean => {
      const L = spanOf(p); let n = 0;
      if (p.t !== 'rope' || hangs(p) || L <= 1.5) return false;
      for (let k = 1; k < 8; k++) { const t = k / 8; if (L * Math.min(t, 1 - t) > 1.05 && solid(...along(p, L * t, -(p.h ?? 0) * t - (p.r ?? 0.5) * 4 * t * (1 - t)))) n++; }
      return n > ((p.h ?? 0) === 0 ? 2 : 1);
    };
    for (const p of lines) if (through(p)) s.props.splice(s.props.indexOf(p), 1);
    for (const p of lines) if (s.props.includes(p)) for (const [i, e] of lineEnds(p).entries()) {
      if (heldBy(solid, s.props, e)) continue;
      const [x, y, z] = e;
      if (hangs(p)) { const up = cellAbove(x, y, z, 5); if (up !== null) { p.h = (p.h ?? 0) + up - p.y; p.y = up; } else gallows(s, x, y, z); continue; }
      const floor = cellBelow(x, y, z, 8), roof = cellAbove(x, y, z, 4);
      if (roof !== null && (floor === null || y - floor > 2.6)) s.props.push({ t: 'rope', x, y: roof, z, ry: 0, len: 0.02, h: roof - y, r: 0 } as PropDesc);
      // (a guy comes down to its peg)
      else if (p.t === 'rope' && i === 1 && (p.h ?? 0) > 3 && floor !== null) { p.h = p.y - floor - 0.2; s.props.push({ t: 'linePost', x, y: floor, z, h: 0.32 } as PropDesc); }
      // (a washing line over a drop is brought in to where both its posts stand)
      else if (p.t === 'washLine' && floor === null) { for (const d of [0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 3, -3]) { const q = { ...p, x: p.x + Math.cos(p.ry ?? 0) * d, z: p.z - Math.sin(p.ry ?? 0) * d }; if (lineEnds(q).every(([a, b, c]) => cellBelow(a, b, c, 1) !== null && !solid(a, b + 2, c))) { p.x = q.x; p.z = q.z; break; } } }
      else if (floor !== null) s.props.push({ t: 'linePost', x, y: floor, z, h: y - floor + 0.1 } as PropDesc);
    }
  }
}
