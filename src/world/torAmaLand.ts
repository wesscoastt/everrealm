import { fbm2, smoothstep } from './noise';

// TOR AMA's own ground (docs/CONTINENT3.md): a volcano that sank, and the reef that grew round the rim of it. A ring of white sand, a
// lagoon you can see the bottom of, a pass on the north side where the tide goes in and out, and in the middle the hole. serra.ts asks here.

export const TOR_AMA = { x: 3620, z: 10110, y: 18 };
/** The way down the volcano's throat, in the middle of the lagoon. */
export const HOLE = { u: 0, v: -16, r: 13, bottom: -13 };
/** Pelagia's rock: a bit of the old rim that never went under. */
export const STUMP = { u: -30, v: -22, r: 8, y: 26 };

export const nearTorAma = (x: number, z: number) => Math.abs(x - TOR_AMA.x) < 160 && Math.abs(z - TOR_AMA.z) < 175;

export function torAmaGround(x: number, z: number, h0: number): number {
  if (!nearTorAma(x, z)) return h0;
  const u = x - TOR_AMA.x, v = z - TOR_AMA.z, d = Math.hypot(u, v), n = fbm2(x / 26, z / 26, 3, 9301) - 0.5, T = TOR_AMA.y;
  if (v > 97) h0 = Math.min(h0, 7 + Math.max(0, Math.abs(u) - 40) * 0.6);
  if (d > 128) return h0;
  if (v > 60 && v <= 97 && Math.abs(u) <= 18) return T;
  if (v > 97 && Math.abs(u) < 44) return h0;
  const s = Math.hypot(u - STUMP.u, v - STUMP.v); if (s < STUMP.r + 4 + n * 4) return s < 5.6 ? STUMP.y : Math.max(9, Math.round(STUMP.y - (s - 5.6) * 3.4 + n * 5));
  const inn = 61 + n * 7, out = 86 + n * 10; let h = d < inn ? 14.4 - 5.6 * smoothstep(inn, 34, d) + n * 1.6 : d < out ? T : 17 - (d - out) * 0.5;
  // The pass, on the north side
  if (v < 0 && d > 40) h = Math.min(h, 11 + Math.max(0, Math.abs(u + n * 6) - 6) * 1.6);
  return h > 9 || d < 90 ? h : Math.min(h0, 9);
}
