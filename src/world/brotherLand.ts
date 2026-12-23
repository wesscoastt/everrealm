import { fbm2, smoothstep } from './noise';

// THE BROTHER'S ISLE's own ground (docs/CONTINENT3.md): cut into rings by three hundred years of monks, each ring lower than the last,
// so that from the packet it looks like a straw hive with a door in it. serra.ts asks for heights here.

export const BROTHER = { x: 3600, z: 7000, y: 36, quay: 18 };
/** The rings from the top: how far out each goes, and how high it stands. */
export const RINGS = [{ r: 30, y: 36 }, { r: 42, y: 31 }, { r: 54, y: 28 }, { r: 66, y: 25 }, { r: 78, y: 22 }];
/** The road down the south side: the height at each v. */
export const roadY = (v: number) => (v < 27 ? BROTHER.y : v > 90 ? BROTHER.quay : Math.round(BROTHER.y - (BROTHER.y - BROTHER.quay) * (v - 27) / 63));

export const nearBrother = (x: number, z: number) => Math.abs(x - BROTHER.x) < 170 && Math.abs(z - BROTHER.z) < 175;

export function brotherGround(x: number, z: number, h0: number): number {
  if (!nearBrother(x, z)) return h0;
  const u = x - BROTHER.x, v = z - BROTHER.z, d = Math.hypot(u, v), n = fbm2(x / 30, z / 30, 2, 9201) - 0.5;
  if (v > 103) h0 = Math.min(h0, 7 + Math.max(0, Math.abs(u) - 40) * 0.6);
  if (d > 132) return h0;
  if (Math.abs(u) <= 3 && v > 20 && v <= 103) return roadY(v);
  if (v > 88 && v <= 103 && Math.abs(u) < 22) return BROTHER.quay;
  for (const r of RINGS) if (d < r.r) return r.y;
  if (v > 103 && Math.abs(u) < 40) return h0;
  const shore = 98 + n * 14, h = d < shore ? 22 - 5 * smoothstep(80, shore, d) : 17 - (d - shore) * 0.42;
  return h > 9 ? h : Math.min(h0, 9);
}
