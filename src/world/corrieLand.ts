import { fbm2, smoothstep } from './noise';

// CORRIE's own ground (docs/CONTINENT3.md): a bowl the ice cut out of a mountain, with the front fallen out of it. The village is in
// the bottom, round a tarn; the back wall's behind it with snow on; and the beck goes out through the gap and down to the harbour.
// serra.ts asks for heights here, before any site flattening, so the far view has the mountain in it too.

export const CORRIE = { x: 3620, z: 6350, y: 34, quay: 18 };
/** Where the ground's been made up into a path or a shelf: from, to (u, v, height), and the half width. */
export const HORN = { u: -52, v: 60, y: 44 };
export const LEDGE = { u: 64, v: -30, y: 50 };
const PATHS = [
  { a: [-5, 50, 34], b: [HORN.u + 5, HORN.v, HORN.y], w: 1.6 },
  { a: [30, -40, 34], b: [LEDGE.u - 3, LEDGE.v, LEDGE.y], w: 1.6 },
];
const SHELVES = [{ ...HORN, r: 7 }, { ...LEDGE, r: 6 }];

export const nearCorrie = (x: number, z: number) => Math.abs(x - CORRIE.x) < 190 && Math.abs(z - CORRIE.z) < 200;

export function corrieGround(x: number, z: number, h0: number): number {
  if (!nearCorrie(x, z)) return h0;
  const u = x - CORRIE.x, v = z - CORRIE.z, d = Math.hypot(u, v + 4), n = fbm2(x / 34, z / 34, 3, 9101) - 0.5, n2 = fbm2(x / 11, z / 11, 2, 9102) - 0.5, F = CORRIE.y;
  // The harbour: a deep pool off the quay, and open water beyond
  if (v > 117) h0 = Math.min(h0, 7 + Math.max(0, Math.abs(u) - 44) * 0.6);
  if (d > 150) return h0;
  const south = d > 1 ? (v + 4) / d : 0, back = smoothstep(0.86, 0.1, south), rim = F + 5 + 37 * Math.pow(back, 0.8) + n * 26 * back, crest = 82 + n * 10, foot = 128 + n * 22;
  let h = d < 52 ? F : d < crest ? F + (rim - F) * Math.pow(smoothstep(50, crest + 3, d), 1.15) + n2 * 5 * smoothstep(54, 66, d) : rim - (rim - 9) * Math.pow(Math.min(1, (d - crest) / (foot - crest)), 0.85) + n2 * 6;
  // The gap: thirty blocks wide where the front fell out, and down to the quay
  const gapH = v < 54 ? F : v < 98 ? F - (F - CORRIE.quay) * (v - 54) / 44 : CORRIE.quay, half = v < 90 ? 13 : 13 + (v - 90) * 2, g = smoothstep(half + 13, half, Math.abs(u) + n2 * 4);
  if (v > 30) h += ((v > 117 ? h0 : gapH) - h) * g;
  for (const p of PATHS) {
    const [ax, az, ah] = p.a, [bx, bz, bh] = p.b, dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - az) * dz) / (dx * dx + dz * dz))), e = Math.hypot(u - ax - dx * t, v - az - dz * t);
    h += (ah + (bh - ah) * t - h) * smoothstep(p.w + 6, p.w, e);
  }
  for (const s of SHELVES) h += (s.y - h) * smoothstep(s.r + 6, s.r, Math.hypot(u - s.u, v - s.v));
  return d > foot ? Math.max(Math.min(h, h0 + (d > foot + 14 ? 0 : 4)), 3) : h;
}
