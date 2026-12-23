import { CRYPT } from './ambry';
import { B } from './blocks';
import { DROP, inDrop } from './cellarRow';
import { hash2 } from './noise';

// THE HOLLOW AND THE GREEN SEAM (Act VIII, The Green Seam and The Speaking Tube: data/content/actEightF.ts, actEightG.ts).
// From the bottom of the Drop (world/cellarRow.ts) you can walk along the place where the dragon lay, a long curved
// hollow with the print of her in its walls, propped every few yards by the Corvo's fitters. It goes down north-west under
// the cathedral to the green: a cavern under the foot of the crypt's shaft, where the pipe comes down out of the dark and
// goes into the ground, and everything that was ever wood has come into leaf. On its far side a drift goes on down to the
// last valve, behind an iron door. The speaking tube runs along the wall from the door to a mouthpiece by the pipe.

/** The cavern: its middle (under the shaft), its floor (a stand height) and how wide it is. */
export const SEAM = { x: CRYPT.x, z: CRYPT.z, y: 8, r: 17 };
/** The way along the hollow, from the Drop's floor to the cavern: places and stand heights. */
const WAY: [number, number, number][] = [[DROP.x - 6, 26, DROP.z - 6], [DROP.x - 22, 25, DROP.z - 16], [DROP.x - 42, 21, DROP.z - 26], [DROP.x - 58, 16, DROP.z - 48], [DROP.x - 74, 11, DROP.z - 68], [SEAM.x + 9, SEAM.y, SEAM.z + 9]];
/** Where along it (0 at the Drop, 1 at the seam). */
export function hollowAt(t: number): { x: number; y: number; z: number } {
  const k = Math.max(0, Math.min(0.9999, t)) * (WAY.length - 1), i = Math.floor(k), f = k - i, [a, b] = [WAY[i], WAY[i + 1]];
  return { x: a[0] + (b[0] - a[0]) * f + 0.5, y: Math.round(a[1] + (b[1] - a[1]) * f), z: a[2] + (b[2] - a[2]) * f + 0.5 };
}
/** The way's half-width there: it swells and narrows as it goes. */
const wideAt = (t: number) => 4.4 + Math.sin(t * 9) * 0.9;
const STEPS = 260;
/** The floor at a place in the hollow (a stand height): it slopes, and the lowest of what's dug there is what you stand on. */
export function hollowFloor(x: number, z: number): number {
  let y = Infinity;
  for (let i = 0; i <= STEPS; i++) { const t = i / STEPS, p = hollowAt(t); if (Math.hypot(Math.floor(x) - Math.floor(p.x), Math.floor(z) - Math.floor(p.z)) <= wideAt(t)) y = Math.min(y, p.y); }
  return y;
}
/** The drift to the last valve: from the cavern's north-west side, down and away, and the door across the end of it. */
export const DRIFT = { a: -2.35, from: 15, len: 13 };
export const driftAt = (d: number, side = 0) => ({ x: SEAM.x + 0.5 + Math.cos(DRIFT.a) * (DRIFT.from + d) - Math.sin(DRIFT.a) * side, z: SEAM.z + 0.5 + Math.sin(DRIFT.a) * (DRIFT.from + d) + Math.cos(DRIFT.a) * side, y: SEAM.y });
export const VALVE_DOOR = driftAt(DRIFT.len);
/** The mouthpiece of the speaking tube, on its post by the pipe. */
export const MOUTHPIECE = { x: SEAM.x - 3.5, z: SEAM.z - 2.5, y: SEAM.y };

export function buildGreenSeam(
  set: (x: number, y: number, z: number, b: number) => void,
  prop: (p: { t: string; x: number; y: number; z: number; ry?: number; r?: number; h?: number; color?: string; lit?: boolean }) => void,
): void {
  const air = new Set<string>(), K = (x: number, y: number, z: number) => x + ',' + y + ',' + z;
  const carve = (x: number, y: number, z: number) => { air.add(K(x, y, z)); };
  const wall = (x: number, y: number, z: number, deep: number) => {
    const h = hash2(x * 3 + y, z * 3 - y, 7501);
    // the seam itself shows as it goes down: a thread of it by the Drop, whole faces of it round the pipe
    const vein = Math.sin(x * 0.31 + y * 0.9) + Math.sin(z * 0.27 - y * 0.6) + deep * 1.5;
    return vein > 1.75 && h < 0.75 ? B.GreenSeam : h < 0.12 + deep * 0.3 ? B.MossyStone : B.ScalePrint;
  };
  const skin = new Map<string, [number, number, number, number]>();
  const hollow = (x: number, y: number, z: number, deep: number) => {
    carve(x, y, z);
    for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) skin.set(K(x + a, y + b, z + c), [x + a, y + b, z + c, deep]);
  };

  // ---- The hollow: wide and low, arched over, its floor worn to a path by the fitters' boots
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS, p = hollowAt(t), w = wideAt(t), deep = t * 0.8;
    for (let dx = -6; dx <= 6; dx++) for (let dz = -6; dz <= 6; dz++) {
      const r = Math.hypot(dx, dz) / w; if (r > 1) continue;
      const top = Math.round(2.6 + 3.4 * Math.sqrt(1 - r * r));
      for (let y = 0; y < top; y++) hollow(Math.floor(p.x) + dx, p.y + y, Math.floor(p.z) + dz, deep);
    }
  }
  // ---- The cavern under the shaft
  for (let dx = -SEAM.r; dx <= SEAM.r; dx++) for (let dz = -SEAM.r; dz <= SEAM.r; dz++) {
    const a = Math.atan2(dz, dx), edge = SEAM.r - 1.6 + Math.sin(a * 3 + 1) * 1.1 + Math.sin(a * 7) * 0.5, r = Math.hypot(dx, dz) / edge; if (r > 1) continue;
    const top = Math.round(2.4 + 9.6 * Math.sqrt(1 - r * r));
    for (let y = 0; y < top; y++) hollow(SEAM.x + dx, SEAM.y + y, SEAM.z + dz, 1);
  }
  // ---- The drift: three wide, three high
  for (let d = -2; d <= DRIFT.len; d += 0.4) for (let s = -1.2; s <= 1.2; s += 0.4) { const p = driftAt(d, s); for (let y = 0; y < 3; y++) hollow(Math.floor(p.x), SEAM.y + y, Math.floor(p.z), 1); }

  // (its walls stop where the Drop's own air begins, and at the foot of the crypt's shaft)
  const open = (x: number, y: number, z: number) => inDrop(x, y, z) || (y >= CRYPT.y - 30 && Math.hypot(x - SEAM.x, z - SEAM.z) <= 3.4);
  for (const [k, [x, y, z, deep]] of skin) if (!air.has(k) && !open(x, y, z)) set(x, y, z, wall(x, y, z, deep));
  for (const k of air) { const [x, y, z] = k.split(',').map(Number); set(x, y, z, B.Air); }

  // ---- The floor: moss, thicker as you go down; a carpet of it round the pipe
  for (const k of air) { const [x, y, z] = k.split(',').map(Number); if (air.has(K(x, y - 1, z))) continue; const near = Math.hypot(x - SEAM.x, z - SEAM.z) / 60, h = hash2(x, z, 7502); if (h > near) set(x, y - 1, z, h > near + 0.35 ? B.Grass : B.MossyStone); }

  // ---- The fitters' props, all down the hollow, and every one of them in leaf
  for (let i = 1; i < 9; i++) {
    const p = hollowAt(i / 9), q = hollowAt(i / 9 + 0.01), l = Math.hypot(q.x - p.x, q.z - p.z) || 1, nx = -(q.z - p.z) / l, nz = (q.x - p.x) / l;
    for (const s of [-3, 3]) {
      const x = Math.floor(p.x + nx * s), z = Math.floor(p.z + nz * s);
      for (let y = 0; y < 4; y++) set(x, p.y + y, z, B.OakLog);
      for (const [a, b, c] of [[1, 3, 0], [-1, 3, 0], [0, 3, 1], [0, 3, -1], [1, 2, 0], [0, 2, -1]]) if (air.has(K(x + a, p.y + b, z + c)) && hash2(x + a * 5 + b, z + c * 5, 7503) < 0.2 + i * 0.07) set(x + a, p.y + b, z + c, B.OakLeaves);
    }
    for (let s = -2; s <= 2; s++) set(Math.floor(p.x + nx * s), p.y + 4, Math.floor(p.z + nz * s), B.OakLog);
    if (i % 2) prop({ t: 'glow', x: p.x, y: p.y + 3, z: p.z, r: 4, color: i < 4 ? '#ffb060' : '#8af0a0', lit: true });
  }

  // ---- The pipe, down out of the shaft and into the ground, with the great valve's body round it and the wheel nobody can turn
  for (let y = SEAM.y - 3; y <= CRYPT.y - 30; y++) for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (Math.abs(dx) + Math.abs(dz) < 2) set(SEAM.x + dx, y, SEAM.z + dz, B.PipeIron);
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) if (Math.max(Math.abs(dx), Math.abs(dz)) === 2 && Math.abs(dx) + Math.abs(dz) < 4) { set(SEAM.x + dx, SEAM.y, SEAM.z + dz, B.PipeIron); set(SEAM.x + dx, SEAM.y + 1, SEAM.z + dz, hash2(dx, dz, 7504) < 0.45 ? B.OakLeaves : B.LitShell); }
  // roots down through the roof, feeling for it
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3, r = 7 + (i % 3) * 2.6, x = Math.round(SEAM.x + Math.cos(a) * r), z = Math.round(SEAM.z + Math.sin(a) * r), n = 2 + (i * 5) % 5; for (let y = 0; y < 13; y++) if (air.has(K(x, SEAM.y + y, z)) && !air.has(K(x, SEAM.y + y + 1, z))) for (let j = 0; j < n; j++) if (y - j > 3) set(x, SEAM.y + y - j, z, B.WillowBark); }

  // ---- The iron door across the end of the drift, and the speaking tube along its wall to the mouthpiece
  for (let s = -1.2; s <= 1.2; s += 0.4) for (let y = 0; y < 3; y++) { const p = driftAt(DRIFT.len, s); set(Math.floor(p.x), SEAM.y + y, Math.floor(p.z), B.PipeIron); }
  set(Math.floor(MOUTHPIECE.x), SEAM.y, Math.floor(MOUTHPIECE.z), B.Brass); set(Math.floor(MOUTHPIECE.x), SEAM.y + 1, Math.floor(MOUTHPIECE.z), B.Brass);

  prop({ t: 'glow', x: SEAM.x + 0.5, y: SEAM.y + 3, z: SEAM.z + 5.5, r: 9, color: '#6af08c', lit: true });
  prop({ t: 'glow', x: SEAM.x - 6.5, y: SEAM.y + 3, z: SEAM.z - 5.5, r: 8, color: '#6af08c', lit: true });
  prop({ t: 'glow', x: VALVE_DOOR.x + 1.4, y: SEAM.y + 1, z: VALVE_DOOR.z + 1.4, r: 4, color: '#ff8a50', lit: true });
  prop({ t: 'motes', x: SEAM.x + 0.5, y: SEAM.y + 4, z: SEAM.z + 0.5, r: 13, h: 9, color: '#b8ffc0' });
}
