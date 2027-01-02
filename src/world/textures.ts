import * as THREE from 'three';
import { T } from './blocks';
import { createSeededRandom } from '../utils/random';

// Procedurally painted block tiles. Alpha channel conventions:
//   0         -> cut out (leaf holes)
//   ~0.75     -> emissive pixel (window glass, ore glints, glowcaps)
//   1         -> ordinary opaque pixel

export const TILE = 32;
const EMIT_A = 190;
/** Window glass: its own alpha, so the shader can show it as plain glass by day and lit at night. */
const GLASS_A = 160;
/** The Long Quiet's lit shell: light the shader moves through the wall, by day and night (world/materials.ts). */
export const FLOW_A = 235;

type RGB = [number, number, number];
type Px = { data: Uint8ClampedArray; rnd: () => number };

const hex = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mul = (a: RGB, f: number): RGB => [a[0] * f, a[1] * f, a[2] * f];

function hash2(x: number, y: number, s: number): number {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth tileable value noise on the 32 grid at a given cell size. */
function vnoise(x: number, y: number, cell: number, seed: number): number {
  const n = TILE / cell;
  const gx = x / cell;
  const gy = y / cell;
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  const fx = gx - x0;
  const fy = gy - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const h = (a: number, b: number) => hash2(((a % n) + n) % n, ((b % n) + n) % n, seed);
  const a = h(x0, y0) + (h(x0 + 1, y0) - h(x0, y0)) * sx;
  const b = h(x0, y0 + 1) + (h(x0 + 1, y0 + 1) - h(x0, y0 + 1)) * sx;
  return a + (b - a) * sy;
}

function fbm(x: number, y: number, seed: number): number {
  return vnoise(x, y, 16, seed) * 0.5 + vnoise(x, y, 8, seed + 1) * 0.3 + vnoise(x, y, 4, seed + 2) * 0.2;
}

function set(p: Px, x: number, y: number, c: RGB, a = 255): void {
  if (x < 0 || y < 0 || x >= TILE || y >= TILE) return;
  const i = (y * TILE + x) * 4;
  p.data[i] = c[0];
  p.data[i + 1] = c[1];
  p.data[i + 2] = c[2];
  p.data[i + 3] = a;
}
function get(p: Px, x: number, y: number): RGB {
  const i = (((y + TILE) % TILE) * TILE + ((x + TILE) % TILE)) * 4;
  return [p.data[i], p.data[i + 1], p.data[i + 2]];
}

/** Base fill with a three-shade painterly ramp driven by fbm. */
/** Coral from close to: round knobs, dark between, pale at the tips (Tor Ama). */
function coral(p: Px, deep: string, mid: string, tip: string, seed: number): void {
  const knobs = Array.from({ length: 22 }, (_, i) => [hash2(i, 1, seed) * TILE, hash2(i, 2, seed) * TILE, 3 + hash2(i, 3, seed) * 2.6]);
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { let q = 1; for (const [a, b, r] of knobs) { const dx = Math.min(Math.abs(x - a), TILE - Math.abs(x - a)), dy = Math.min(Math.abs(y - b), TILE - Math.abs(y - b)); q = Math.min(q, Math.hypot(dx, dy) / r); } set(p, x, y, q < 0.35 ? mix(hex(tip), hex(mid), q / 0.35 * 0.6) : mix(hex(mid), hex(deep), Math.min(1, (q - 0.35) / 0.65))); }
}

/** A bed of one flower from above: leaves, and the heads over them, in drills or thick all over (the Brother's Isle). */
function flowerBed(p: Px, leaf: string[], head: string[], seed: number, drills: boolean): void {
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) set(p, x, y, mix(hex(leaf[0]), hex(leaf[1]), hash2(x, y, seed)));
  for (let i = 0; i < 150; i++) {
    const x = Math.floor(hash2(i, 1, seed + 40) * TILE); let y = Math.floor(hash2(i, 2, seed + 40) * TILE); if (drills) y = (Math.floor(y / 8) * 8 + 2 + Math.floor(hash2(i, 3, seed + 40) * 4)) % TILE;
    const c = hex(head[Math.floor(hash2(i, 4, seed + 40) * head.length)]); set(p, x, y, c); set(p, (x + 1) % TILE, y, mix(c, hex(leaf[0]), 0.25)); if (i % 3 === 0) set(p, x, (y + 1) % TILE, mix(c, hex("#ffffff"), 0.2));
  }
}

/** Grass cut close: short blades in pairs, all leaning the way the roller went. */
function mown(p: Px, c: [string, string, string] | string[], seed: number): void {
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const n = hash2(x >> 1, y >> 2, seed) * 0.6 + hash2(x, y, seed + 1) * 0.4; set(p, x, y, n < 0.5 ? mix(hex(c[2]), hex(c[0]), n * 2) : mix(hex(c[0]), hex(c[1]), n * 2 - 1)); }
}

function base(p: Px, dark: string, mid: string, light: string, seed: number, grain = 0.1): void {
  const d = hex(dark), m = hex(mid), l = hex(light);
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
    const n = fbm(x, y, seed) + (p.rnd() - 0.5) * grain;
    const c = n < 0.5 ? mix(d, m, Math.max(0, n * 2)) : mix(m, l, Math.min(1, (n - 0.5) * 2));
    set(p, x, y, c);
  }
}

/** A neon tube across the middle of a dark tile: the tube bright and lit, a halo either side lit dimmer. */
function neonTube(p: Px, tube: string, core: string): void {
  base(p, '#1a1424', '#221a2e', '#2a2238', 711, 0.04);
  const t = hex(tube), c = hex(core);
  for (let x = 0; x < TILE; x++) {
    for (const [y, col, a] of [[13, mul(t, 0.55), EMIT_A], [14, t, EMIT_A], [15, c, EMIT_A], [16, c, EMIT_A], [17, t, EMIT_A], [18, mul(t, 0.55), EMIT_A]] as [number, RGB, number][]) set(p, x, y, col, a);
  }
  // the clips that hold it, every so often
  for (const x of [4, 20]) for (const y of [12, 19]) set(p, x, y, hex('#8a8a92'));
}

function speckle(p: Px, color: string, count: number, size = 1, alpha = 255): void {
  const c = hex(color);
  for (let i = 0; i < count; i++) {
    const x = Math.floor(p.rnd() * TILE);
    const y = Math.floor(p.rnd() * TILE);
    for (let dy = 0; dy < size; dy++) for (let dx = 0; dx < size; dx++) set(p, x + dx, y + dy, c, alpha);
  }
}

function blob(p: Px, cx: number, cy: number, r: number, c: RGB, hi?: RGB, alpha = 255): void {
  for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
    const d = Math.hypot(x, y);
    if (d <= r + (p.rnd() - 0.5) * 0.6) {
      const shade = hi && x + y < -r * 0.4 ? hi : c;
      set(p, (cx + x + TILE) % TILE, (cy + y + TILE) % TILE, mul(shade, 0.92 + p.rnd() * 0.12), alpha);
    }
  }
}

function crack(p: Px, color: string, len: number): void {
  const c = hex(color);
  let x = Math.floor(p.rnd() * TILE);
  let y = Math.floor(p.rnd() * TILE);
  for (let i = 0; i < len; i++) {
    set(p, x, y, mul(mix(get(p, x, y), c, 0.7), 1));
    x += Math.round(p.rnd() * 2 - 1);
    y += p.rnd() < 0.6 ? 1 : 0;
  }
}

function stoneBase(p: Px, seed: number, dark = '#5d6066', mid = '#7f8389', light = '#9da1a6'): void {
  base(p, dark, mid, light, seed, 0.12);
  for (let i = 0; i < 4; i++) crack(p, '#4a4c52', 6 + Math.floor(p.rnd() * 8));
  // Soft lit facets
  for (let i = 0; i < 5; i++) {
    const cx = Math.floor(p.rnd() * TILE), cy = Math.floor(p.rnd() * TILE);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 6 - y; x++) set(p, cx + x, cy + y, mul(get(p, cx + x, cy + y), 1.08));
  }
}

function bricks(p: Px, rowH: number, brickW: number, mortar: string, b1: string, b2: string, seed: number): void {
  const m = hex(mortar);
  base(p, b1, b2, b2, seed, 0.15);
  for (let y = 0; y < TILE; y++) {
    const row = Math.floor(y / rowH);
    const off = row % 2 ? brickW / 2 : 0;
    for (let x = 0; x < TILE; x++) {
      const lx = (x + off) % brickW;
      const ly = y % rowH;
      if (ly === rowH - 1 || lx === brickW - 1) set(p, x, y, mul(m, 0.95 + p.rnd() * 0.1));
      else if (ly === 0 || lx === 0) set(p, x, y, mul(get(p, x, y), 1.12));
      else if (ly === rowH - 2) set(p, x, y, mul(get(p, x, y), 0.88));
    }
  }
}

function leaves(p: Px, dark: string, mid: string, light: string, seed: number, holes: number): void {
  base(p, dark, mid, light, seed, 0.25);
  const d = hex(dark), l = hex(light);
  // Leaf clusters: lit top-left, shadowed bottom-right
  for (let i = 0; i < 26; i++) {
    const cx = Math.floor(p.rnd() * TILE), cy = Math.floor(p.rnd() * TILE);
    blob(p, cx, cy, 1 + Math.floor(p.rnd() * 2), mix(d, l, 0.5), l);
    set(p, cx + 1, cy + 2, mul(d, 0.8));
  }
  for (let i = 0; i < holes; i++) {
    const x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE);
    set(p, x, y, [0, 0, 0], 0);
    if (p.rnd() < 0.5) set(p, x + 1, y, [0, 0, 0], 0);
  }
}

function bark(p: Px, dark: string, mid: string, light: string, seed: number): void {
  const d = hex(dark), m = hex(mid), l = hex(light);
  for (let x = 0; x < TILE; x++) {
    const stripe = vnoise(x, 0, 4, seed);
    for (let y = 0; y < TILE; y++) {
      const n = stripe * 0.7 + vnoise(x, y, 8, seed + 3) * 0.3 + (p.rnd() - 0.5) * 0.1;
      let c = n < 0.5 ? mix(d, m, n * 2) : mix(m, l, (n - 0.5) * 2);
      if (stripe < 0.28) c = mul(d, 0.8);
      set(p, x, y, c);
    }
  }
}

/** A great willow's bark: long plates, silver over green, with narrow furrows wandering up between them and joining. */
function willowbark(p: Px, seed: number): void {
  const dark = hex('#5a604f'), mid = hex('#777e6a'), pale = hex('#949b84'), T2 = Math.PI * 2;
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
    // (each furrow wanders its own way, and shallows out where it feels like it, so they don't run in step)
    const u = x + (vnoise(x, y, 8, seed + 3) - 0.5) * 5 + Math.sin((y / TILE) * T2) * 0.7, k = ((u % 8) + 8) % 8, plate = Math.floor(((u + TILE) % TILE) / 8), deep = vnoise(x, y, 11, seed + 21);
    const n = vnoise(x, y, 7, seed + plate) * 0.6 + vnoise(x, y, 3, seed + 9) * 0.4;
    let c = mix(mid, pale, n * 0.8);
    if (k < 0.9) c = mix(dark, c, 0.3 + deep * 0.6); else if (k < 1.8 || k > 7.2) c = mix(dark, c, 0.65 + deep * 0.3);
    if ((y + plate * 11) % 16 === 0 && k > 1.8 && k < 6) c = mix(c, dark, 0.4); // where a plate has cracked across
    set(p, x, y, c);
  }
}

function planks(p: Px, dark: string, mid: string, light: string, seed: number): void {
  base(p, dark, mid, light, seed, 0.08);
  const d = hex(dark);
  for (let y = 0; y < TILE; y++) {
    const board = Math.floor(y / 8);
    for (let x = 0; x < TILE; x++) {
      const grain = Math.sin((x + board * 13) * 0.45 + vnoise(x, y, 8, seed + board) * 6) * 0.06;
      set(p, x, y, mul(get(p, x, y), 1 + grain + (board % 2 ? -0.04 : 0.03)));
    }
    if (y % 8 === 7) for (let x = 0; x < TILE; x++) set(p, x, y, mul(d, 0.75));
    if (y % 8 === 0) for (let x = 0; x < TILE; x++) set(p, x, y, mul(get(p, x, y), 1.12));
  }
  for (let b = 0; b < 4; b++) {
    const seam = (b * 11 + 5) % TILE;
    for (let y = b * 8; y < b * 8 + 7; y++) set(p, seam, y, mul(d, 0.8));
    set(p, (seam + 2) % TILE, b * 8 + 3, hex('#3a2a1c'));
  }
}

function ore(p: Px, seed: number, c1: string, c2: string, hi: string, clusters: number, glint: boolean): void {
  stoneBase(p, seed);
  const a = hex(c1), b = hex(c2), h = hex(hi);
  for (let i = 0; i < clusters; i++) {
    const cx = 3 + Math.floor(p.rnd() * 26), cy = 3 + Math.floor(p.rnd() * 26);
    const r = 1 + Math.floor(p.rnd() * 2.2);
    blob(p, cx, cy, r + 1, mul(a, 0.55));
    blob(p, cx, cy, r, i % 3 === 2 ? b : a, h);
    set(p, cx - 1, cy - 1, h, glint ? EMIT_A : 255);
  }
}

const painters: Record<number, (p: Px) => void> = {
  [T.GrassTop]: (p) => {
    base(p, '#5c8038', '#719648', '#8aad5c', 11, 0.18);
    for (let i = 0; i < 90; i++) {
      const x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE);
      set(p, x, y, mul(get(p, x, y), 1.18));
      set(p, x, y + 1, mul(get(p, x, y + 1), 0.86));
    }
  },
  [T.GrassSide]: (p) => {
    painters[T.Dirt](p);
    const g = [hex('#5e863a'), hex('#73984a'), hex('#8cb05e')];
    for (let x = 0; x < TILE; x++) {
      const depth = 5 + Math.floor(vnoise(x, 0, 4, 7) * 5) + (p.rnd() < 0.2 ? 2 : 0);
      for (let y = 0; y < depth; y++) {
        const c = y === 0 ? g[2] : y < depth - 2 ? g[1] : g[0];
        set(p, x, y, mul(c, 0.92 + p.rnd() * 0.14));
      }
      set(p, x, depth, mul(get(p, x, depth), 0.7));
    }
  },
  [T.Dirt]: (p) => {
    base(p, '#6b4428', '#87573a', '#9d6a47', 21, 0.15);
    speckle(p, '#5a3820', 40, 1);
    speckle(p, '#a88466', 14, 1);
    speckle(p, '#7d7a72', 5, 2);
  },
  [T.Stone]: (p) => stoneBase(p, 31),
  [T.Cobble]: (p) => {
    base(p, '#4c4e52', '#55575c', '#5d6065', 41, 0.05);
    const pts: [number, number, number][] = [];
    for (let i = 0; i < 11; i++) pts.push([p.rnd() * TILE, p.rnd() * TILE, 0.8 + p.rnd() * 0.4]);
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      let best = 1e9, second = 1e9, bi = 0;
      for (let i = 0; i < pts.length; i++) {
        for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
          const d = Math.hypot(x - pts[i][0] - ox * TILE, y - pts[i][1] - oy * TILE);
          if (d < best) { second = best; best = d; bi = i; } else if (d < second) second = d;
        }
      }
      const edge = second - best;
      if (edge < 1.4) continue;
      const tone = pts[bi][2];
      const lit = 1 + Math.max(0, 0.2 - best * 0.03);
      set(p, x, y, mul(mix(hex('#7c7f85'), hex('#a3a6aa'), (Math.sin(bi * 3.1) + 1) / 2), tone * lit * (edge < 2.4 ? 0.85 : 1)));
    }
  },
  [T.Sand]: (p) => {
    base(p, '#d4bb7a', '#e2cb8d', '#efdba2', 51, 0.12);
    speckle(p, '#b89c5e', 30);
    speckle(p, '#fff0c8', 14);
  },
  [T.Gravel]: (p) => {
    base(p, '#6e6862', '#837d76', '#9a948c', 61, 0.1);
    for (let i = 0; i < 30; i++) blob(p, Math.floor(p.rnd() * TILE), Math.floor(p.rnd() * TILE), 1, mix(hex('#6d6a66'), hex('#a8a29a'), p.rnd()), hex('#b8b2aa'));
  },
  [T.Snow]: (p) => {
    base(p, '#dfe7f0', '#eef3f8', '#ffffff', 71, 0.05);
    speckle(p, '#c9d6e6', 20);
  },
  [T.OakLog]: (p) => bark(p, '#3f2a19', '#5f4128', '#7a5636', 81),
  [T.LogTop]: (p) => {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const d = Math.hypot(x - 15.5, y - 15.5);
      const ring = Math.sin(d * 1.3 + vnoise(x, y, 8, 3) * 2) * 0.5 + 0.5;
      let c = mix(hex('#a07a4c'), hex('#c49a64'), ring);
      if (d > 13.5) c = mul(hex('#5f4128'), 0.9 + p.rnd() * 0.2);
      set(p, x, y, c);
    }
  },
  [T.OakLeaves]: (p) => leaves(p, '#3a6430', '#50803c', '#73a350', 91, 6),
  [T.Planks]: (p) => planks(p, '#7d5532', '#9c6d40', '#b9884f', 101),
  [T.DarkPlanks]: (p) => planks(p, '#4a3120', '#62422a', '#775336', 111),
  [T.Bamboo]: (p) => planks(p, '#a8903a', '#c8ac4e', '#dcc46a', 131),
  [T.Plaster]: (p) => {
    base(p, '#d6c9a8', '#e6dbbd', '#f2e9d0', 121, 0.06);
    crack(p, '#b8aa88', 7);
    speckle(p, '#cbbd9a', 12);
  },
  [T.StoneBrick]: (p) => bricks(p, 8, 16, '#55565a', '#80838a', '#9a9da3', 131),
  [T.Path]: (p) => {
    base(p, '#8d6c47', '#a4835a', '#b8996c', 141, 0.15);
    for (let i = 0; i < 14; i++) blob(p, Math.floor(p.rnd() * TILE), Math.floor(p.rnd() * TILE), 1, hex('#8c8780'), hex('#b0aba3'));
    speckle(p, '#76573a', 30);
  },
  [T.CopperOre]: (p) => ore(p, 151, '#c8743a', '#4fae8c', '#ffb070', 7, false),
  [T.TinOre]: (p) => ore(p, 161, '#c6ccd2', '#9fa9b4', '#ffffff', 8, false),
  [T.SilverOre]: (p) => ore(p, 171, '#dfe8f2', '#b8c8de', '#ffffff', 6, true),
  [T.Depleted]: (p) => {
    stoneBase(p, 181, '#55575c', '#6f7278', '#8a8d93');
    for (let i = 0; i < 5; i++) {
      const sx = Math.floor(p.rnd() * 26), sy = Math.floor(p.rnd() * 26);
      for (let k = 0; k < 6; k++) { set(p, sx + k, sy + k, hex('#3e4045')); set(p, sx + k + 1, sy + k, hex('#a5a8ad')); }
    }
  },
  [T.BirchLog]: (p) => {
    base(p, '#d8d4c8', '#e8e4d8', '#f6f3ea', 191, 0.06);
    for (let i = 0; i < 14; i++) {
      const y = Math.floor(p.rnd() * TILE), x = Math.floor(p.rnd() * TILE), w = 2 + Math.floor(p.rnd() * 6);
      for (let k = 0; k < w; k++) set(p, x + k, y, hex('#2c2a28'));
    }
  },
  [T.BirchLeaves]: (p) => leaves(p, '#628438', '#7e9f4a', '#a6c46a', 201, 7),
  [T.PineLeaves]: (p) => leaves(p, '#264c3c', '#34614a', '#4a7a5c', 211, 5),
  [T.Clay]: (p) => {
    base(p, '#8f4a2e', '#a85a36', '#bf6e44', 221, 0.08);
    for (let y = 0; y < TILE; y += 8) for (let x = 0; x < TILE; x++) set(p, x, y + Math.floor(vnoise(x, y, 8, 5) * 2), hex('#c98a5a'));
  },
  [T.MossyStone]: (p) => {
    stoneBase(p, 231);
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) if (fbm(x, y, 232) > 0.55) set(p, x, y, mul(mix(hex('#4d7a2c'), hex('#6c9a3a'), p.rnd()), 1));
  },
  [T.Window]: (p) => {
    planks(p, '#4a3220', '#5e4029', '#6f4d32', 241);
    for (let y = 4; y < 28; y++) for (let x = 4; x < 28; x++) {
      const frame = x === 15 || x === 16 || y === 15 || y === 16;
      if (frame) set(p, x, y, hex('#3a2617'));
      else {
        const g = mix(hex('#ffcf7a'), hex('#ffe9b8'), (x + y) / 56 + p.rnd() * 0.1);
        set(p, x, y, g, GLASS_A);
      }
    }
  },
  [T.Thatch]: (p) => {
    base(p, '#9a7a3a', '#b8954a', '#d4b264', 251, 0.1);
    for (let i = 0; i < 70; i++) {
      const x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE);
      for (let k = 0; k < 5; k++) set(p, x + (k >> 2), y + k, mul(get(p, x, y + k), k === 0 ? 1.2 : 0.95));
    }
  },
  [T.Farmland]: (p) => {
    base(p, '#3e2716', '#4f331e', '#5f3e25', 261, 0.1);
    for (let y = 0; y < TILE; y++) if (y % 8 < 2) for (let x = 0; x < TILE; x++) set(p, x, y, mul(get(p, x, y), 0.7));
  },
  [T.HayTop]: (p) => {
    base(p, '#b8902e', '#d2a83e', '#e8c45a', 271, 0.15);
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) if (Math.sin(Math.hypot(x - 16, y - 16) * 1.2) > 0.7) set(p, x, y, mul(get(p, x, y), 0.85));
  },
  [T.HaySide]: (p) => {
    base(p, '#b8902e', '#d2a83e', '#e8c45a', 281, 0.15);
    for (let i = 0; i < 60; i++) { const x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE); for (let k = 0; k < 4; k++) set(p, x, y + k, mul(get(p, x, y + k), 1.15)); }
    for (const by of [7, 24]) for (let x = 0; x < TILE; x++) { set(p, x, by, hex('#8a2f22')); set(p, x, by + 1, hex('#6d241a')); }
  },
  [T.MossyCobble]: (p) => {
    painters[T.Cobble](p);
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) if (fbm(x, y, 292) > 0.58) set(p, x, y, mix(hex('#4a7a2a'), hex('#6a9a3a'), p.rnd()));
  },
  [T.SnowSide]: (p) => {
    painters[T.Dirt](p);
    for (let x = 0; x < TILE; x++) {
      const depth = 4 + Math.floor(vnoise(x, 0, 4, 9) * 4);
      for (let y = 0; y < depth; y++) set(p, x, y, mul(hex('#eef3f8'), 0.94 + p.rnd() * 0.06));
    }
  },
  [T.DeepStone]: (p) => stoneBase(p, 301, '#3a3c44', '#4b4e57', '#5d606a'),
  [T.PineLog]: (p) => bark(p, '#33201a', '#4c2f24', '#633f30', 311),
  [T.Timber]: (p) => {
    bark(p, '#3f2b1c', '#593e28', '#6f4f33', 321); // (oak that's weathered brown; it was painted so near black that a framed house read as bars)
    for (let y = 0; y < TILE; y++) { set(p, 0, y, hex('#2f2014')); set(p, 31, y, hex('#2f2014')); }
  },
  [T.Glowcap]: (p) => {
    base(p, '#2a2622', '#3a342e', '#4a423a', 331, 0.1);
    for (let i = 0; i < 6; i++) {
      const cx = 3 + Math.floor(p.rnd() * 26), cy = 6 + Math.floor(p.rnd() * 22);
      for (let k = 1; k < 4; k++) set(p, cx, cy + k, hex('#cfd8d0'));
      blob(p, cx, cy, 2, hex('#57c8e8'), hex('#b8f4ff'), EMIT_A);
    }
  },
  [T.RoofRed]: (p) => roofTile(p, '#7d2e22', '#a9432f', '#c45c40'),
  [T.RedSand]: (p) => { base(p, '#a8502a', '#c06434', '#d47a42', 351, 0.12); speckle(p, '#8a3c1c', 30); speckle(p, '#e8a070', 14); },
  [T.TerraOrange]: (p) => { base(p, '#a85a2a', '#bc6a34', '#c87a40', 361, 0.05); for (let x = 0; x < TILE; x++) set(p, x, 10 + Math.floor(vnoise(x, 0, 8, 3) * 3), hex('#d89a5a')); },
  [T.TerraCream]: (p) => { base(p, '#c8a882', '#d8b892', '#e4c8a2', 371, 0.05); speckle(p, '#b89872', 20); },
  [T.TerraBrown]: (p) => { base(p, '#5a3424', '#6a3e2a', '#7a4a32', 381, 0.05); for (let x = 0; x < TILE; x++) set(p, x, 20 + Math.floor(vnoise(x, 0, 8, 4) * 3), hex('#4a2a1c')); },
  [T.IronOre]: (p) => ore(p, 391, '#c88a6a', '#8a5a4a', '#f0c0a0', 7, false),
  // The far countries' ores: cobalt blue in grey rock; wolfram, black blades with a brown rust to them; sky iron, pale lumps
  // burnt dark at the skin; and iron ore a dragon breathed on, blue going to violet, with the light still catching it
  [T.CobaltOre]: (p) => ore(p, 2061, '#3a62c8', '#2a4490', '#a8c8ff', 8, false),
  [T.WolframOre]: (p) => {
    ore(p, 2071, '#2e2a2c', '#5a4232', '#8a7a70', 4, false);
    for (let k = 0; k < 9; k++) { const x = 3 + Math.floor(p.rnd() * 25), y = 3 + Math.floor(p.rnd() * 20), n = 5 + Math.floor(p.rnd() * 6), s = p.rnd() < 0.5 ? 1 : -1; for (let i = 0; i < n; i++) { set(p, x + Math.floor(i / 3) * s, y + i, hex('#221e20')); set(p, x + Math.floor(i / 3) * s + 1, y + i, hex(i % 4 ? '#4a4246' : '#9a8a84')); } }
  },
  [T.SkyIronOre]: (p) => { ore(p, 2081, '#c8c0b0', '#8a8278', '#fff8e8', 7, true); for (let i = 0; i < 14; i++) set(p, Math.floor(p.rnd() * TILE), Math.floor(p.rnd() * TILE), hex('#3a3430')); },
  [T.BlueIronOre]: (p) => ore(p, 2091, '#2e5290', '#6a4ab0', '#b0d0ff', 9, true),
  // The far countries' woods: the ash's pale furrowed bark, cypress in long red-grey strips, maple in plates, larch red and
  // flaking, yew the colour of old brick, and the great sallow's green-grey
  [T.AshLog]: (p) => bark(p, '#6a6758', '#8c8876', '#aaa692', 2003),
  [T.AshLeaves]: (p) => leaves(p, '#5a7a3a', '#7c9a4a', '#a8c06c', 2001, 8),
  [T.CypressLog]: (p) => bark(p, '#5a4234', '#7c5c48', '#9c7a60', 2013),
  [T.CypressLeaves]: (p) => leaves(p, '#24503c', '#35694e', '#558a68', 2011, 5),
  [T.MapleLog]: (p) => { bark(p, '#4e463e', '#6e6258', '#8c8074', 2023); for (let k = 0; k < 16; k++) { const x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE); for (let i = 0; i < 4; i++) set(p, (x + i) % TILE, y, mul(hex('#4e463e'), 0.8)); } },
  [T.MapleLeaves]: (p) => leaves(p, '#9a3c1a', '#c4601f', '#eca044', 2021, 6),
  [T.LarchLog]: (p) => { bark(p, '#4a2e24', '#744a38', '#9a684e', 2033); for (let k = 0; k < 16; k++) { const x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE); for (let i = 0; i < 4; i++) set(p, (x + i) % TILE, y, mul(hex('#4a2e24'), 0.8)); } },
  [T.LarchLeaves]: (p) => leaves(p, '#947224', '#bc9632', '#e4c85e', 2031, 8),
  [T.YewLog]: (p) => bark(p, '#4e2820', '#7c4032', '#a65e44', 2043),
  [T.YewLeaves]: (p) => leaves(p, '#1a3428', '#294a34', '#466a48', 2041, 3),
  [T.SallowLog]: (p) => bark(p, '#4c5444', '#6e7660', '#949c80', 2053),
  [T.SallowLeaves]: (p) => leaves(p, '#64824c', '#86a462', '#b8cc90', 2051, 9),
  [T.Crystal]: (p) => {
    base(p, '#1a3a5a', '#2a5a8a', '#3a7ab0', 401, 0.1);
    for (let i = 0; i < 9; i++) {
      const cx = 2 + Math.floor(p.rnd() * 28), cy = 2 + Math.floor(p.rnd() * 28);
      for (let k = 0; k < 7; k++) { set(p, cx + (k >> 1), cy - k, hex(k < 2 ? '#e8fbff' : '#7fe0f4'), EMIT_A); set(p, cx + 1 + (k >> 1), cy - k, hex('#4ab8d8'), EMIT_A); }
    }
  },
  [T.Ice]: (p) => { base(p, '#8ab8d8', '#a8d0ea', '#c8e6f6', 411, 0.05); for (let i = 0; i < 5; i++) crack(p, '#e8f6ff', 10); },
  [T.Loam]: (p) => { base(p, '#2e2418', '#3a2e1e', '#4a3a26', 421, 0.12); for (let i = 0; i < 26; i++) blob(p, Math.floor(p.rnd() * TILE), Math.floor(p.rnd() * TILE), 1, p.rnd() < 0.5 ? hex('#5a6a2a') : hex('#7a4a22')); },
  [T.MyceliumTop]: (p) => {
    // Grey-violet felt of mycelium over the soil, white threads through it, and the odd pinhead cap
    base(p, '#4e4656', '#5e5466', '#6e6478', 441, 0.14);
    for (let i = 0; i < 18; i++) crack(p, '#c8c0d0', 6);
    speckle(p, '#e8e0ec', 22);
    for (let i = 0; i < 5; i++) blob(p, Math.floor(p.rnd() * TILE), Math.floor(p.rnd() * TILE), 1, hex('#d8b890'), hex('#f0d8b0'));
  },
  [T.MyceliumSide]: (p) => {
    painters[T.Dirt](p);
    for (let x = 0; x < TILE; x++) {
      const depth = 3 + Math.floor(vnoise(x, 0, 4, 12) * 4);
      for (let y = 0; y < depth; y++) set(p, x, y, mul(hex('#5e5466'), 0.9 + p.rnd() * 0.2));
      if (p.rnd() < 0.3) for (let y = depth; y < depth + 4; y++) set(p, x, y, hex('#b8b0c4'));
    }
  },
  [T.MushStem]: (p) => {
    // Pale, stringy flesh with long fibres running up it
    base(p, '#cfc6b0', '#ddd5c2', '#ebe4d4', 451, 0.06);
    for (let x = 0; x < TILE; x += 2 + Math.floor(p.rnd() * 3)) for (let y = 0; y < TILE; y++) if (vnoise(x, y, 6, 452) > 0.45) set(p, x, y, mul(get(p, x, y), 0.9));
    speckle(p, '#b8ae98', 12);
  },
  [T.StemTop]: (p) => {
    base(p, '#d8d0bc', '#e4dccb', '#efe8da', 461, 0.05);
    for (let r = 4; r < 16; r += 4) for (let a = 0; a < 64; a++) { const t = (a / 64) * Math.PI * 2; set(p, Math.round(16 + Math.cos(t) * r), Math.round(16 + Math.sin(t) * r), hex('#c4baa4')); }
  },
  [T.CapBrown]: (p) => {
    // A cep's brown: suede with pale flecks and the faint cracks of a dry cap
    base(p, '#5e3a22', '#74492c', '#8a5a38', 471, 0.1);
    speckle(p, '#a8784e', 26);
    for (let i = 0; i < 6; i++) crack(p, '#4a2c18', 8);
  },
  [T.CapInk]: (p) => {
    // A shaggy ink cap: grey-white scales over dark, the rim running to black ink
    base(p, '#8a8890', '#a2a0a8', '#bcbac2', 481, 0.08);
    for (let i = 0; i < 40; i++) { const x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE); set(p, x, y, hex('#e8e6ec')); set(p, x, y + 1, hex('#6a6870')); }
    for (let x = 0; x < TILE; x++) { const run = 4 + Math.floor(vnoise(x, 3, 3, 482) * 12); for (let y = TILE - run; y < TILE; y++) set(p, x, y, mix(hex('#2a2830'), hex('#141218'), (y - (TILE - run)) / run)); }
  },
  [T.CapRed]: (p) => {
    // The red cap with white flecks that nobody on the Holm eats twice
    base(p, '#8a1c18', '#a82820', '#c03628', 491, 0.08);
    for (let i = 0; i < 9; i++) blob(p, 3 + Math.floor(p.rnd() * 26), 3 + Math.floor(p.rnd() * 26), 1 + Math.floor(p.rnd() * 2), hex('#efe8dc'), hex('#ffffff'));
  },
  [T.CapGlow]: (p) => {
    // A lantern cap: pale sea-green flesh with brighter flecks, and all of it glowing as dusk comes
    base(p, '#2e7c74', '#3a948a', '#4aaa9e', 511, 0.08);
    for (let i = 0; i < 10; i++) blob(p, 3 + Math.floor(p.rnd() * 26), 3 + Math.floor(p.rnd() * 26), 1 + Math.floor(p.rnd() * 2), hex('#c8fff4'), hex('#f0fffc'));
    for (let i = 3; i < p.data.length; i += 4) p.data[i] = EMIT_A;
  },
  [T.Gills]: (p) => {
    base(p, '#c4a88e', '#d2b69c', '#dec4aa', 501, 0.05);
    for (let x = 0; x < TILE; x += 2) for (let y = 0; y < TILE; y++) set(p, x, y, mul(get(p, x, y), 0.82));
  },
  [T.Brass]: (p) => {
    // Riveted brass plate: brushed up and down, a seam every sixteen, a rivet at each plate's corners
    base(p, '#8a6a2a', '#b08a3a', '#d4ac56', 531, 0.05);
    for (let x = 0; x < TILE; x++) { const f = 0.94 + vnoise(x, 0, 2, 532) * 0.12; for (let y = 0; y < TILE; y++) set(p, x, y, mul(get(p, x, y), f)); }
    for (let i = 0; i < TILE; i++) { set(p, i, 0, hex('#5a4418')); set(p, i, 16, hex('#5a4418')); set(p, 0, i, hex('#6a5020')); set(p, 16, i, hex('#6a5020')); set(p, i, 1, hex('#e8c878')); set(p, i, 17, hex('#e8c878')); }
    for (const [cx, cy] of [[3, 3], [13, 3], [3, 13], [13, 13], [19, 3], [29, 3], [19, 13], [29, 13], [3, 19], [13, 19], [3, 29], [13, 29], [19, 19], [29, 19], [19, 29], [29, 29]]) { set(p, cx, cy, hex('#f4dc98')); set(p, cx + 1, cy + 1, hex('#5a4418')); set(p, cx + 1, cy, hex('#c8a050')); set(p, cx, cy + 1, hex('#c8a050')); }
  },
  [T.Copper]: (p) => {
    // Copper plate gone green: verdigris over it, the copper showing through where it's handled
    base(p, '#356e60', '#448e78', '#62ac94', 541, 0.07);
    // Copper shows through in worn streaks, run downward like weathering, not in spots
    for (let x = 0; x < TILE; x++) { const n = vnoise(x, 0, 4, 542); if (n < 0.7) continue; for (let y = 0; y < TILE; y++) if (vnoise(x, y, 8, 543) > 0.45) set(p, x, y, mix(hex('#9a6a44'), hex('#c8926a'), vnoise(x, y, 4, 544) * (n - 0.7) * 3)); }
    for (let i = 0; i < TILE; i++) { set(p, i, 0, hex('#1e4a40')); set(p, 0, i, hex('#1e4a40')); set(p, i, 16, hex('#1e4a40')); }
    for (const [cx, cy] of [[3, 3], [28, 3], [3, 13], [28, 13], [3, 19], [28, 19], [3, 29], [28, 29]]) { set(p, cx, cy, hex('#8ad8c0')); set(p, cx + 1, cy + 1, hex('#1e4a40')); }
  },
  [T.Ash]: (p) => {
    // Volcanic ash and black sand: fine grey-black grain, a few pale grains and a few darker clinkers
    base(p, '#2e2e32', '#3a3a3e', '#4a4a50', 551, 0.16);
    speckle(p, '#6a6a72', 26);
    speckle(p, '#1a1a1e', 30, 2);
  },
  [T.Emberstone]: (p) => {
    // Rock with live cracks: near black, the cracks orange and glowing, brighter at their hearts
    base(p, '#1a1616', '#262020', '#322a28', 561, 0.1);
    for (let k = 0; k < 4; k++) {
      let x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE);
      for (let i = 0; i < 14; i++) {
        set(p, x, y, hex(i % 3 ? '#ff8a30' : '#ffc860'), EMIT_A);
        set(p, x + 1, y, hex('#c84a1a'), EMIT_A);
        x += Math.floor(p.rnd() * 3) - 1; y += p.rnd() < 0.7 ? 1 : -1;
      }
    }
  },
  [T.Whitestone]: (p) => {
    // Morrow's white stone, dressed: near white, a faint cool sheen, fine coursing, and a thread of crystal here and there
    base(p, '#d8d6d0', '#e6e4de', '#f2f0ea', 571, 0.04);
    for (let x = 0; x < TILE; x++) { set(p, x, 15, hex('#c4c2bc')); set(p, x, 31, hex('#c4c2bc')); }
    for (let y = 0; y < 15; y++) set(p, 10, y, hex('#cac8c2'));
    for (let y = 16; y < 31; y++) set(p, 24, y, hex('#cac8c2'));
    let x = 4 + Math.floor(p.rnd() * 20), y = 2;
    for (let i = 0; i < 9; i++) { set(p, x, y, hex('#c8eef8')); x += Math.floor(p.rnd() * 3) - 1; y += 1 + Math.floor(p.rnd() * 2); }
  },
  [T.Blackstone]: (p) => {
    // The black: dense, glassy, a faint violet in it where the light catches
    base(p, '#141218', '#1e1a24', '#2a2432', 581, 0.06);
    for (let i = 0; i < 18; i++) { const cx = Math.floor(p.rnd() * TILE), cy = Math.floor(p.rnd() * TILE); set(p, cx, cy, hex('#5a4a78')); set(p, cx + 1, cy, hex('#3a3050')); }
    for (let x = 0; x < TILE; x++) set(p, x, x, mix(get(p, x, x), hex('#6a5a8a'), 0.35));
  },
  [T.RedBrick]: (p) => {
    // Red brick in stretcher bond, eight courses to the block: each brick its own shade, a few
    // overburnt dark headers, lime mortar a little recessed
    bricks(p, 4, 8, '#b4a896', '#8a3a28', '#a4483a', 591);
    for (let row = 0; row < 8; row++) for (let col = 0; col < 5; col++) {
      const off = row % 2 ? 4 : 0, f = 0.84 + hash2(row, col, 592) * 0.3, burnt = hash2(row, col, 593) < 0.12;
      for (let y = row * 4; y < row * 4 + 3; y++) for (let x = col * 8 - off; x < col * 8 - off + 7; x++) {
        const xx = (x + TILE) % TILE;
        set(p, xx, y, burnt ? mul(mix(get(p, xx, y), hex('#3a1e1a'), 0.55), 1) : mul(get(p, xx, y), f));
      }
    }
  },
  [T.Sandstone]: (p) => {
    // Honey sandstone ashlar: big blocks, warm, bedding lines faint across each
    bricks(p, 16, 16, '#8a6e44', '#c49c62', '#d4b07a', 601);
    for (let y = 0; y < TILE; y += 3) for (let x = 0; x < TILE; x++) if (y % 16 < 14) set(p, x, y, mul(get(p, x, y), 0.96 + vnoise(x, y, 8, 602) * 0.06));
    speckle(p, '#a88452', 22);
    speckle(p, '#e2c494', 10);
  },
  [T.Flagstone]: (p) => {
    // Big paving flags of grey-buff stone, laid in broken courses, each its own tone, the joints dark
    base(p, '#76726a', '#8a857a', '#9c968a', 611, 0.08);
    const rows = [[0, 12, 0], [12, 22, 9], [22, 32, 4]] as const;
    for (const [y0, y1, off] of rows) for (let k = -1; k < 3; k++) {
      const x0 = k * 14 + off, x1 = x0 + 14, f = 0.86 + hash2(y0, k, 612) * 0.26;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const xx = (x + TILE * 2) % TILE;
        if (y === y1 - 1 || x === x1 - 1) set(p, xx, y, hex('#3e3a34'));
        else set(p, xx, y, mul(get(p, xx, y), f * (y === y0 || x === x0 ? 1.08 : 1)));
      }
    }
    speckle(p, '#5e5a52', 16);
  },
  [T.BrickPave]: (p) => {
    // Brick laid flat in a basket weave: pairs running across, then pairs running down
    base(p, '#7a3428', '#94402e', '#a85038', 621, 0.1);
    for (let by = 0; by < 4; by++) for (let bx = 0; bx < 4; bx++) {
      const across = (bx + by) % 2 === 0;
      for (let k = 0; k < 2; k++) {
        const f = 0.84 + hash2(bx * 2 + k, by, 622) * 0.3;
        for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
          const px = bx * 8 + x, py = by * 8 + y;
          const inBrick = across ? (y >= k * 4 && y < k * 4 + 4) : (x >= k * 4 && x < k * 4 + 4);
          if (!inBrick) continue;
          const edge = across ? (y === k * 4 + 3 || x === 7) : (x === k * 4 + 3 || y === 7);
          set(p, px, py, edge ? hex('#4a3a30') : mul(get(p, px, py), f));
        }
      }
    }
  },
  [T.CarvedStone]: (p) => {
    // A carved frieze in the sandstone: a moulding top and bottom, a row of rosettes between
    painters[T.Sandstone](p);
    const lit = hex('#e8cc98'), dark = hex('#7a5e38');
    for (let x = 0; x < TILE; x++) { set(p, x, 1, lit); set(p, x, 2, dark); set(p, x, 4, lit); set(p, x, 27, lit); set(p, x, 29, dark); set(p, x, 30, lit); }
    for (const cx of [8, 24]) {
      for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) {
        const r = Math.hypot(x, y);
        if (r > 7.2) continue;
        const a = Math.atan2(y, x), petal = Math.cos(a * 6) * 0.5 + 0.5;
        const shade = r < 2 ? (x + y < 0 ? 1.18 : 0.8) : petal > 0.5 && r > 2.6 ? (x + y < 0 ? 1.14 : 0.86) : r > 6.4 ? 0.78 : 1;
        set(p, cx + x, 16 + y, mul(get(p, cx + x, 16 + y), shade));
      }
    }
    for (const cx of [0, 16]) for (let y = 12; y < 21; y++) set(p, cx, y, dark);
  },
  [T.OchrePlaster]: (p) => {
    base(p, '#b8883e', '#c89a4c', '#d6aa5c', 631, 0.06);
    crack(p, '#9a7030', 6);
    speckle(p, '#e0bc74', 14);
  },
  [T.RosePlaster]: (p) => {
    base(p, '#c08878', '#d09a8a', '#dcac9c', 641, 0.06);
    crack(p, '#a87262', 6);
    speckle(p, '#e8c0b2', 14);
  },
  [T.Glass]: (p) => {
    // clear glass in a thin frame: the middle open (it's see-through), a few pale streaks where the light catches
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const edge = x < 1 || y < 1 || x > TILE - 2 || y > TILE - 2;
      if (edge) set(p, x, y, hex('#b8c8cc'));
      else if ((x + y === 18 || x + y === 19 || x + y === 25) && x > 3 && x < TILE - 4) set(p, x, y, hex('#e8f4f6'), 200);
      else set(p, x, y, [0, 0, 0], 0);
    }
  },
  [T.Bars]: (p) => {
    // iron bars, a medieval window's: four uprights and two crossbars, dark iron, rust at the joins, open between
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const up = x % 8 === 3 || x % 8 === 4, cross = y === 5 || y === 6 || y === 25 || y === 26;
      if (up || cross) set(p, x, y, (up && cross) ? hex('#6a4a3a') : mix(hex('#2e3034'), hex('#4a4e54'), ((x * 7 + y * 3) % 10) / 10));
      else set(p, x, y, [0, 0, 0], 0);
    }
  },
  [T.Bookshelf]: (p) => {
    // a bookcase: two shelves of spines in leather colours, the planks round them
    planks(p, '#5e3e22', '#7d5532', '#9c6d40', 811);
    const cols = ['#7a2a24', '#2a4a6a', '#3a5a2a', '#8a6a2a', '#5a2a4a', '#2a2a2a', '#9a7a4a'];
    for (const [y0, y1] of [[3, 14], [18, 29]]) {
      let x = 2;
      while (x < TILE - 2) {
        const w = 2 + Math.floor(p.rnd() * 2), c = hex(cols[Math.floor(p.rnd() * cols.length)]), top = y0 + Math.floor(p.rnd() * 3);
        for (let xx = x; xx < Math.min(TILE - 2, x + w); xx++) for (let y = top; y <= y1; y++) set(p, xx, y, y === top + 2 ? mul(c, 1.4) : c);
        x += w;
      }
    }
  },
  [T.Glowstone]: (p) => {
    // glowstone: warm, cracked light, brighter at the heart of each lump
    base(p, '#c88a2a', '#f0b84a', '#ffe08a', 821, 0.2);
    for (let i = 0; i < 20; i++) { const x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE); set(p, x, y, hex('#fff4c8')); set(p, (x + 1) % TILE, y, hex('#ffe8a0')); }
    crack(p, '#8a5a1a', 5);
  },
  [T.Wool]: (p) => {
    // a fleece: off-white, curled in little tight loops, a shadow in each
    base(p, '#e4ded2', '#ece6da', '#f4efe6', 707, 0.05);
    for (let i = 0; i < 26; i++) { const x = (i * 37) % TILE, y = (i * 53 + 7) % TILE; set(p, x, y, hex('#d0c8b8')); set(p, (x + 1) % TILE, y, hex('#d8d0c2')); set(p, x, (y + 1) % TILE, hex('#c8c0b0')); }
    speckle(p, '#fbf8f2', 18);
  },
  // Viking City's washes: brighter and cleaner than the Counties' limewash, kept fresh for the visitors
  [T.MintPlaster]: (p) => { base(p, '#8ed0b4', '#a2dcc2', '#b6e8d0', 661, 0.05); crack(p, '#7cbca0', 3); speckle(p, '#d0f4e4', 12); },
  [T.LilacPlaster]: (p) => { base(p, '#b4a0d0', '#c4b2dc', '#d2c4e6', 671, 0.05); crack(p, '#a08cbc', 3); speckle(p, '#e8dcf4', 12); },
  [T.PeachPlaster]: (p) => { base(p, '#eab08e', '#f2c0a0', '#f8d0b4', 681, 0.05); crack(p, '#d49a78', 3); speckle(p, '#fce4d4', 12); },
  [T.FlamingoPlaster]: (p) => { base(p, '#e47aa0', '#ec8eb0', '#f4a4c0', 691, 0.05); crack(p, '#cc6488', 3); speckle(p, '#fcc8da', 12); },
  // Neon: a glass tube along the block's middle on a dark backing, the tube and its halo lit after dark
  [T.NeonPink]: (p) => neonTube(p, '#ff4fb0', '#ffc4e6'),
  [T.NeonCyan]: (p) => neonTube(p, '#3ae0ff', '#c8f8ff'),
  [T.Terrazzo]: (p) => {
    // a pale cream floor set with chips of stone, rose, sage and grey
    base(p, '#e4dccc', '#ece4d6', '#f4ede2', 701, 0.04);
    const chips = ['#c88a8a', '#8aa890', '#9a9a9e', '#d8b06a', '#7a8aa8'];
    for (let i = 0; i < 46; i++) { const x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE), c = hex(chips[i % chips.length]); set(p, x, y, c); if (i % 3 === 0) set(p, (x + 1) % TILE, y, mul(c, 0.9)); }
  },
  [T.Marble]: (p) => {
    // Ostra's marble: warm white, near polished, a soft grey vein wandering through it and a fainter one beside it
    base(p, '#e6e2d8', '#eeebe3', '#f6f4ee', 721, 0.025);
    for (const [shade, a, seed] of [['#a8a49c', 0.55, 1], ['#c4c0b6', 0.4, 2]] as const) {
      let x = Math.floor(p.rnd() * TILE), y = 0;
      while (y < TILE) { set(p, x, y, mix(get(p, x, y), hex(shade), a)); if (p.rnd() < 0.5) set(p, (x + 1) % TILE, y, mix(get(p, (x + 1) % TILE, y), hex(shade), a * 0.5)); x = (x + Math.floor(p.rnd() * 3) - 1 + TILE + seed - 1) % TILE; y++; }
    }
  },
  [T.FlutedSide]: (p) => {
    // A column drum seen from the side: twelve shallow flutes running up it, each lit on one side and shaded on the
    // other, the arrises between them catching the light
    painters[T.Marble](p);
    for (let x = 0; x < TILE; x++) {
      const k = (x % 8) / 8, f = k < 0.12 ? 1.1 : 0.88 + Math.sin(k * Math.PI) * 0.12 - (k > 0.5 ? 0.05 : 0);
      for (let y = 0; y < TILE; y++) set(p, x, y, mul(get(p, x, y), f));
    }
  },
  [T.Ashlar]: (p) => {
    // Dressed limestone, the Shelves' own: big squared blocks two to a course, fine joints, the faces tooled and a
    // little warm, one block in each course a shade apart from its neighbour
    base(p, '#d4ccb6', '#ddd6c2', '#e6e0ce', 731, 0.04);
    const joint = hex('#b2a88e');
    for (let x = 0; x < TILE; x++) { set(p, x, 0, joint); set(p, x, 16, joint); }
    for (let y = 1; y < 16; y++) set(p, 20, y, joint);
    for (let y = 17; y < 32; y++) set(p, 6, y, joint);
    for (let y = 1; y < 16; y++) for (let x = 21; x < TILE; x++) set(p, x, y, mul(get(p, x, y), 0.95));
    for (let y = 17; y < 32; y++) for (let x = 7; x < 22; x++) set(p, x, y, mul(get(p, x, y), 1.03));
    for (let i = 0; i < 40; i++) { const x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE); if (y % 16) set(p, x, y, mul(get(p, x, y), 0.93)); }
  },
  [T.Lime]: (p) => {
    // Ostra's limewash: brushed on fresh every spring over rough stone, so it is near pure white with the brush
    // strokes in it, a little thicker in the hollows, and a faint blue where the lime was cut with the wash water
    base(p, '#eceae4', '#f2f1ec', '#f8f7f3', 741, 0.02);
    for (let i = 0; i < 26; i++) {
      const y = Math.floor(p.rnd() * TILE), x0 = Math.floor(p.rnd() * TILE), len = 4 + Math.floor(p.rnd() * 9), f = p.rnd() < 0.5 ? 0.975 : 1.015;
      for (let k = 0; k < len; k++) set(p, (x0 + k) % TILE, y, mul(get(p, (x0 + k) % TILE, y), f));
    }
    for (let i = 0; i < 10; i++) { const x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE); set(p, x, y, hex('#e2e6ec')); }
  },
  [T.LotFace]: (p) => {
    // The Lot Stone's face: marble cut with three rows of four slots, each a dark recess, most with a bronze name-tile
    // pushed into it, a little proud of the stone and catching the light along its top edge
    painters[T.Marble](p);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const x0 = 2 + c * 8, y0 = 4 + r * 10, tile = p.rnd() < 0.78;
      for (let y = y0; y < y0 + 4; y++) for (let x = x0; x < x0 + 5; x++) {
        if (!tile) { set(p, x, y, hex(y === y0 ? '#2e2a24' : '#4a453c')); continue; }
        set(p, x, y, hex(y === y0 ? '#e0b860' : y === y0 + 3 ? '#7a5a26' : x === x0 + 2 && y === y0 + 2 ? '#6a4c20' : '#b08a40'));
      }
      for (let x = x0; x < x0 + 5; x++) set(p, x, y0 + 4, mul(get(p, x, y0 + 4), 0.86)); // the slot's shadow
    }
  },
  [T.Spoil]: (p) => {
    // Quarry spoil: broken white limestone tipped loose, sharp chips lit on their top edges, grey dust in the gaps
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) set(p, x, y, hex(p.rnd() < 0.5 ? '#b4aea2' : '#a69f93'));
    for (let i = 0; i < 46; i++) {
      const cx = Math.floor(p.rnd() * TILE), cy = Math.floor(p.rnd() * TILE), w = 2 + Math.floor(p.rnd() * 4), h = 2 + Math.floor(p.rnd() * 3), f = 0.9 + p.rnd() * 0.12;
      for (let y = 0; y < h; y++) for (let x = 0; x < w - (y > h / 2 ? 1 : 0); x++) {
        set(p, (cx + x) % TILE, (cy + y) % TILE, mul(hex(y === 0 || x === 0 ? '#f6f2e8' : y === h - 1 ? '#c6beae' : '#e4ded0'), f));
      }
    }
  },
  [T.ThinBrick]: (p) => {
    // The Dominion's thin brick: long flat red bricks, ten courses to the block, in mortar beds near as thick as the
    // brick, each brick its own shade from orange to purple-brown
    base(p, '#b8ac94', '#c4b8a0', '#cfc4ac', 941, 0.06);
    for (let row = 0; row < 10; row++) {
      const y0 = Math.floor(row * 3.2), off = (row * 5) % 11;
      for (let col = -1; col < 3; col++) {
        const x0 = col * 13 + off, f = 0.82 + hash2(row, col, 942) * 0.32, dark = hash2(row, col, 943) < 0.18;
        const c = dark ? '#6e3a2c' : hash2(row, col, 944) < 0.5 ? '#a4523a' : '#b8643e';
        for (let y = y0; y < Math.min(TILE, y0 + 2); y++) for (let x = x0; x < x0 + 12; x++) {
          const xx = ((x % TILE) + TILE) % TILE;
          set(p, xx, y, mul(mix(hex(c), hex('#ffffff'), y === y0 ? 0.08 : 0), f * (0.95 + vnoise(xx, y, 3, 945) * 0.1)));
        }
      }
    }
  },
  [T.Travertine]: (p) => {
    // Travertine: pale cream stone, its bedding in faint bands with small dark pits along them, cut in big slabs
    base(p, '#cfc2a4', '#d8ccb0', '#e2d8c0', 951, 0.05);
    for (let y = 0; y < TILE; y++) {
      const band = Math.sin(y * 0.9 + vnoise(0, y, 6, 952) * 3) * 0.04;
      for (let x = 0; x < TILE; x++) set(p, x, y, mul(get(p, x, y), 1 + band));
    }
    for (let i = 0; i < 34; i++) {
      const y = Math.floor(p.rnd() * TILE), x = Math.floor(p.rnd() * TILE), w = 1 + Math.floor(p.rnd() * 3);
      for (let k = 0; k < w; k++) set(p, (x + k) % TILE, y, hex('#8a7c62'));
      set(p, x, (y + 1) % TILE, hex('#b4a688'));
    }
    for (let x = 0; x < TILE; x++) { set(p, x, 0, mul(get(p, x, 0), 0.8)); set(p, x, 16, mul(get(p, x, 16), 0.86)); }
    for (let y = 0; y < 16; y++) set(p, 0, y, mul(get(p, 0, y), 0.82));
    for (let y = 16; y < TILE; y++) set(p, 16, y, mul(get(p, 16, y), 0.82));
  },
  [T.Floorboards]: (p) => {
    // Floorboards: wide boards, paler and greyer than planks, with nail heads in pairs where each crosses a beam
    planks(p, '#6e5a44', '#8f7658', '#a88d6a', 117);
    for (let y = 0; y < TILE; y += 8) for (const x of [5, 21]) { const o = (y / 8) % 2 ? 6 : 0; set(p, (x + o) % TILE, y + 3, hex('#3c3228')); set(p, (x + o) % TILE, y + 5, hex('#3c3228')); }
  },
  [T.Mosaic]: (p) => {
    // Mosaic: little square tesserae, white in grey grout, a black line a little in from the edge and a black lozenge
    // in the middle, so a floor of them reads as a carpet of panels; a few tesserae off-white, a few worn
    base(p, '#8a8680', '#908c86', '#96928c', 971, 0.02);
    const S = 4; // a tessera and its grout
    for (let ty = 0; ty < TILE / S; ty++) for (let tx = 0; tx < TILE / S; tx++) {
      const cx = tx - 3.5, cy = ty - 3.5, edge = tx === 1 || ty === 1 || tx === 6 || ty === 6;
      const inner = tx >= 1 && tx <= 6 && ty >= 1 && ty <= 6;
      const lozenge = Math.abs(cx) + Math.abs(cy) <= 2;
      const black = (inner && edge) || lozenge && !(Math.abs(cx) + Math.abs(cy) <= 1);
      const r = p.rnd();
      const c = black ? (r < 0.15 ? '#2e2c2a' : '#1e1c1a') : r < 0.12 ? '#d8d0c0' : r < 0.2 ? '#f2ede2' : '#e8e2d6';
      for (let y = 0; y < S - 1; y++) for (let x = 0; x < S - 1; x++) set(p, tx * S + x, ty * S + y, mul(hex(c), 0.96 + p.rnd() * 0.08));
    }
  },
  // The Long Quiet (docs/CONTINENT3.md "The elves"): nothing the realm builds with. The shell is nacre, ivory going to
  // pearl, laid down in fine curved growth lines with a sheen of rose and of blue across them, as the inside of a
  // shell is; smooth, no joints, no tool marks.
  [T.ShipShell]: (p) => nacre(p, 1301),
  // A rib: the same stuff grown thick and standing proud, creamier, in ridges that run along it, darker in the grooves
  [T.ShipRib]: (p) => {
    base(p, '#d4cec0', '#ddd8cc', '#e6e2d8', 1311, 0.02);
    for (let x = 0; x < TILE; x++) {
      const k = (x + Math.round(Math.sin(x * 0.4) * 0.6)) % 6;
      for (let y = 0; y < TILE; y++) {
        const wob = Math.sin((y + x * 0.3) * 0.35) * 0.04;
        if (k === 0) set(p, x, y, mul(get(p, x, y), 0.88 + wob));
        else if (k === 3) set(p, x, y, mix(get(p, x, y), hex('#ece6da'), 0.45 + wob));
      }
    }
    speckle(p, '#ddd6c8', 10);
  },
  // The lit shell: nacre with two threads of light running through it, pale sea-green going white at the heart. They
  // run the block's width and meet the next block's, so a band of these is two unbroken lines round a hall; their
  // pixels carry FLOW_A, and the shader sends the light along them.
  [T.LitShell]: (p) => {
    nacre(p, 1321);
    vein(p, (x) => 9.5 + Math.sin((x * Math.PI) / 16) * 2.2);
    vein(p, (x) => 22.5 + Math.sin((x * Math.PI) / 8 + Math.PI) * 1.4);
  },
  // The Corvo's pipe (Act VII, Warm Ground): cast iron in lengths a block long, a flange at each joint bolted round
  // with rivets, the black gone brown where the water weeps at the joints and runs down
  // A great willow's bark: silver-grey over green, furrowed deep, with moss in the furrows on the shady side
  [T.WillowBark]: (p) => {
    willowbark(p, 1351);
    for (let k = 0; k < 26; k++) { const x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE); if (vnoise(x, y, 6, 1352) > 0.55) set(p, x, y, mix(get(p, x, y), hex('#5a7a3a'), 0.6)); }
    speckle(p, '#a8ae98', 14);
  },
  // The Sallows' writing in living wood: two lines of narrow strokes cut through to the pale sapwood, each stroke with a
  // hook at its foot, and the bark grown back over their edges in rolls, so the words sit a little sunk
  [T.CarvedBark]: (p) => {
    willowbark(p, 1353);
    for (const row of [6, 19]) {
      let x = 2 + Math.floor(p.rnd() * 2);
      while (x < TILE - 3) {
        const h = 6 + Math.floor(p.rnd() * 3), hook = p.rnd() < 0.5 ? 1 : -1;
        for (let y = row; y < row + h; y++) { set(p, x, y, hex(y === row ? '#d8cfa8' : '#c4b890')); set(p, x + 1, y, mul(hex('#3a3426'), 0.9)); }
        set(p, x + hook, row + h - 1, hex('#c4b890'));
        for (const y of [row - 1, row + h]) for (const dx of [-1, 0, 1, 2]) set(p, x + dx, y, mix(get(p, x + dx, y), hex('#9aa088'), 0.55));
        x += 3 + Math.floor(p.rnd() * 2) + (p.rnd() < 0.18 ? 3 : 0);
      }
    }
  },
  // Tar gone hard on top: brown-black, wrinkled like the skin on cold gravy, dust and seeds caught in the folds
  [T.Tar]: (p) => {
    base(p, '#1a1614', '#242020', '#302a28', 1361, 0.05);
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const f = y + Math.sin((x / TILE) * Math.PI * 2) * 3 + Math.sin((x / TILE) * Math.PI * 4 + y * 0.2) * 1.4, k = ((f % 8) + 8) % 8;
      if (k < 1) set(p, x, y, hex('#423a36')); else if (k < 2) set(p, x, y, hex('#100d0c'));
    }
    speckle(p, '#5a4e42', 9);
  },
  // Wet tar: black glass, with the sky lying on it in long slow curls and a bubble coming up
  [T.TarWet]: (p) => {
    base(p, '#08070a', '#0e0c10', '#141218', 1371, 0.03);
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const v = Math.sin((x / TILE) * Math.PI * 2 + Math.sin((y / TILE) * Math.PI * 2) * 2.2) + Math.sin((y / TILE) * Math.PI * 4 + (x / TILE) * Math.PI * 2);
      if (v > 1.25) set(p, x, y, mix(get(p, x, y), hex('#5a6470'), (v - 1.25) * 0.9));
    }
    for (const [cx, cy] of [[9, 21], [23, 8]]) { for (let a = 0; a < 12; a++) set(p, Math.round(cx + Math.cos(a / 12 * Math.PI * 2) * 2.4), Math.round(cy + Math.sin(a / 12 * Math.PI * 2) * 2.4), hex('#3a3a44')); set(p, cx - 1, cy - 1, hex('#8a94a0')); }
  },
  // The print of a dragon's side in rock: rows of shallow scoops, each lapping the one below, the glaze still on the high edges
  [T.ScalePrint]: (p) => {
    base(p, '#3a3230', '#463c38', '#544842', 1381, 0.05);
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const row = Math.floor(y / 8), cx = (((x + (row % 2) * 8) % 16) + 16) % 16 - 7.5, cy = (y % 8) + 1, d = Math.hypot(cx / 8, cy / 8.6);
      if (d > 0.92 && d < 1.06) set(p, x, y, hex('#8a7a68')); else if (d <= 0.92) set(p, x, y, mix(get(p, x, y), hex('#1c1716'), 0.55 * (1 - cy / 9)));
      else set(p, x, y, hex('#241e1c'));
    }
    speckle(p, '#a89478', 7);
  },
  // Green crystal in its rock: long shards leaning together, dark at the joints and bright down the middle of each
  [T.GreenSeam]: (p) => {
    base(p, '#1e5a3a', '#2e8a54', '#3fa868', 1383, 0.05);
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const u = (((x + Math.floor(y * 0.5)) % TILE) + TILE) % TILE, k = u % 8, edge = k === 0, mid = k === 3 || k === 4;
      if (edge) set(p, x, y, hex('#123a28')); else if (mid) set(p, x, y, mix(get(p, x, y), hex('#a8f8c0'), 0.55)); else if (k === 7) set(p, x, y, mix(get(p, x, y), hex('#123a28'), 0.4));
    }
    speckle(p, '#e8fff0', 9);
  },
  // Willow leaf: long and narrow, hanging in strands down the block and on into the next one, silver on the undersides
  [T.WillowLeaves]: (p) => {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) set(p, x, y, mix(hex('#3c5a2c'), hex('#4a6c34'), vnoise(x, y, 5, 1396)), vnoise(x, y, 4, 1397) > 0.36 ? 255 : 0);
    for (let s = 0; s < 11; s++) {
      const x0 = s * 3, ph = Math.floor(p.rnd() * 6);
      for (let y = 0; y < TILE; y++) {
        const w = Math.round(Math.sin(((y + s * 5) / TILE) * Math.PI * 2) * 0.9), k = (y + ph) % 6, side = Math.floor((y + ph) / 6) % 2 ? 1 : -1, c = hex(['#7fa04e', '#94b264', '#6a8c40'][s % 3]);
        const px = (x0 + w + TILE) % TILE;
        set(p, px, y, mul(c, 0.8));
        if (k < 4) set(p, (px + side * (k < 2 ? 1 : 2) + TILE) % TILE, y, k === 3 ? hex('#b4c894') : mul(c, 1.06 - k * 0.06));
      }
    }
  },
  // Living wicker: withies as thick as a finger woven over and under upright stakes, brown where they're old and green where
  // they've put on this year's growth, a leaf here and there, and dark in the gaps
  [T.Wicker]: (p) => {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const row = Math.floor(y / 4), stake = Math.floor(x / 8), over = (row + stake) % 2 === 0, sx = x % 8, wy = y % 4;
      const age = vnoise(row * 9, stake * 3 + row, 5, 1391), cane = mix(hex('#8a6e3e'), hex(age > 0.55 ? '#7d8a45' : '#a88a52'), 0.35 + age * 0.5);
      let c = wy === 3 ? hex('#33291a') : mul(cane, wy === 0 ? 1.18 : wy === 1 ? 1 : 0.78);
      if (!over && (sx === 3 || sx === 4)) c = mul(hex('#6e5a36'), sx === 3 ? 1.15 : 0.85); // the stake, where the withy goes behind it
      else if (over && wy < 3) c = mul(c, 1 + Math.sin(((sx + 0.5) / 8) * Math.PI) * 0.16 - 0.06); // the withy, bulging where it comes over
      set(p, x, y, c);
    }
    for (const [x, y] of [[5, 6], [20, 14], [27, 25], [11, 28]]) { set(p, x, y, hex('#9cc060')); set(p, x + 1, y, hex('#7aa048')); set(p, x + 1, y - 1, hex('#8cb054')); }
    speckle(p, '#c4a86a', 8);
  },
  // Squared logs laid flat, two to a block, honey gone grey on the weather side, checks along them and moss packed between
  [T.LogWall]: (p) => {
    const lo = hex('#5e3f25'), mid = hex('#8a6038'), hi = hex('#b58650'), moss = [hex('#4c5a2c'), hex('#6a7838'), hex('#3a4422')];
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const log = y >> 4, ly = y % 16, round = Math.sin(((ly + 0.5) / 15) * Math.PI);
      const n = vnoise(x, y * 2, 16, 1501 + log) * 0.5 + vnoise(x, y, 4, 1503) * 0.25 + round * 0.35 - (ly > 9 ? 0.12 : 0);
      let c = n < 0.5 ? mix(lo, mid, n * 2) : mix(mid, hi, Math.min(1, (n - 0.5) * 2));
      c = mix(c, hex('#9a948a'), vnoise(x, y, 8, 1505 + log) * 0.22);
      if (ly >= 14) c = mul(moss[Math.floor(p.rnd() * 3)], ly === 15 ? 0.7 : 1); else if (ly === 0) c = mul(c, 1.14); else if (ly === 13) c = mul(c, 0.62);
      set(p, x, y, mul(c, 0.96 + p.rnd() * 0.08));
    }
    for (let i = 0; i < 5; i++) { let x = Math.floor(p.rnd() * TILE); const y = Math.floor(p.rnd() * 2) * 16 + 4 + Math.floor(p.rnd() * 7); for (let k = 0; k < 6 + p.rnd() * 8; k++) { set(p, x % TILE, y, mul(lo, 0.7)); set(p, x % TILE, y + 1, mul(hi, 1.02)); x++; } }
    for (const [x, y] of [[7, 6], [24, 21]]) { blob(p, x, y, 1, mul(lo, 0.75)); set(p, x, y, mul(lo, 0.5)); }
  },
  // Weatherboards black with a hundred years of tar: brown where the sun has had it, a lit lap edge, a drip here and there
  [T.TarBoard]: (p) => {
    base(p, '#221e1d', '#302a28', '#403834', 1511, 0.1);
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const b = y >> 3, ly = y % 8, tone = 0.86 + hash2(b, 3, 1512) * 0.34, worn = vnoise(x, y * 2, 8, 1513 + b);
      let c = mul(get(p, x, y), tone + Math.sin((x + b * 9) * 0.5 + worn * 5) * 0.05);
      if (worn > 0.62) c = mix(c, hex('#6a5a4c'), (worn - 0.62) * 1.5);
      if (ly === 0) c = mix(c, hex('#7a6e64'), 0.42); else if (ly === 7) c = mul(c, 0.42); else if (ly === 6) c = mul(c, 0.8);
      set(p, x, y, c);
    }
    for (let i = 0; i < 4; i++) { const x = Math.floor(p.rnd() * TILE), y = i * 8 + 1; for (let k = 0; k < 6; k++) set(p, x, y + k, hex('#141110')); set(p, (x + 2) % TILE, y + 2, hex('#8a7a6a')); }
  },
  // Moor granite: big squared blocks in uneven courses, pale and speckled, mustard and mint lichen, a dark joint you could lose a finger in
  [T.GraniteWall]: (p) => {
    base(p, '#8a8984', '#a3a19b', '#bab7af', 1521, 0.16);
    speckle(p, '#5e5e60', 60); speckle(p, '#d8d4cc', 46); speckle(p, '#b49a8c', 14);
    const rows: [number, number, number[]][] = [[0, 11, [0, 14, 25]], [11, 20, [6, 21]], [20, 32, [0, 11, 23]]];
    for (const [y0, y1, cuts] of rows) for (let y = y0; y < y1; y++) for (let x = 0; x < TILE; x++) {
      const wob = Math.round(vnoise(x, y0 + 3, 8, 1523) * 1.4), near = Math.min(...cuts.map((c) => { const d = Math.abs(x - c - Math.round(vnoise(y, c, 5, 1524) * 1.2)); return Math.min(d, TILE - d); }));
      const bi = cuts.filter((c) => c <= x).length + y0;
      let c = mul(get(p, x, y), 0.88 + hash2(bi, y0, 1525) * 0.24);
      if (y - y0 < 1 + (wob > 0 ? 1 : 0) && y - y0 < 1 || near < 1) c = hex('#47443f'); else if (y - y0 === 1 || near === 1) c = mul(c, 1.13); else if (y1 - y === 1) c = mul(c, 0.78);
      set(p, x, y, c);
    }
    for (let i = 0; i < 7; i++) { const c = hex(['#c0a83e', '#a8b48a', '#d4d2c0'][i % 3]); blob(p, Math.floor(p.rnd() * TILE), Math.floor(p.rnd() * TILE), 1 + Math.floor(p.rnd() * 1.6), mix(c, hex('#a3a19b'), 0.35), c); }
  },
  // Field stone under coat on coat of limewash: the stones show only as lumps, blue in the hollows, and a grey patch where it's come off
  [T.LimeRubble]: (p) => {
    base(p, '#dedaca', '#ece8da', '#f8f5ea', 1531, 0.05);
    const pts: [number, number][] = [];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) pts.push([i * 8 + (j % 2) * 4 + p.rnd() * 3, j * 8 + p.rnd() * 3]);
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      let a = 1e9, b = 1e9, k = 0, ax = 0, ay = 0;
      pts.forEach(([px, py], i) => { for (const ox of [-TILE, 0, TILE]) for (const oy of [-TILE, 0, TILE]) { const dx = x - px - ox, dy = (y - py - oy) * 1.25, d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; k = i; ax = dx; ay = dy; } else if (d < b) b = d; } });
      const e = b - a; let c = get(p, x, y);
      if (e < 1.1) c = mix(c, hex('#b4b8b8'), 0.3); else if (ax + ay < -1.5) c = mul(c, 1.03); else if (ax + ay > 3) c = mul(c, 0.96);
      if (k === 6) c = mix(c, hex('#9c9a90'), e < 1.1 ? 0.6 : 0.34);
      set(p, x, y, c);
    }
  },
  // Limestone as it lies: cream gone grey where the rain runs, soft beds and hard ones, pits and a dark weep here and there
  [T.Limestone]: (p) => {
    base(p, '#b4ac98', '#cbc2aa', '#ddd5bd', 1401, 0.05);
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const bed = vnoise(3, y + vnoise(x, 5, 12, 1402) * 5, 5, 1403), weep = vnoise(x, y * 0.25, 5, 1404);
      let c = mul(get(p, x, y), 0.9 + bed * 0.18);
      if (weep > 0.72) c = mix(c, hex('#8e8a7c'), (weep - 0.72) * 1.6);
      set(p, x, y, c);
    }
    for (let i = 0; i < 16; i++) { const x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE); set(p, x, y, hex('#8c8472')); set(p, x, (y + 1) % TILE, hex('#e6dfca')); }
    for (let i = 0; i < 3; i++) { let x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE); for (let k = 0; k < 9; k++) { set(p, x, y, hex('#989080')); x = (x + 1) % TILE; if (p.rnd() < 0.35) y = (y + 1) % TILE; } }
  },
  // The hard yellow bed: rows of shells packed on edge, ledges that stand out from the soft rock and drip shadow under them
  [T.BandedLime]: (p) => {
    base(p, '#b89a64', '#ccae78', '#dcc290', 1411, 0.05);
    for (const y of [0, 9, 10, 21, 22, 31]) for (let x = 0; x < TILE; x++) { const j = vnoise(x, y, 6, 1412) > 0.6 ? 1 : 0; set(p, x, (y + j) % TILE, hex(y === 9 || y === 21 ? '#ecd8a8' : '#8a7148')); }
    for (const [row, off] of [[4, 0], [15, 3], [26, 1]]) for (let x = off; x < TILE; x += 5) { const y = row + Math.floor(p.rnd() * 3); for (let k = -1; k <= 1; k++) set(p, (x + k + TILE) % TILE, y - Math.abs(k) + 1, hex('#f0e6cc')); set(p, x, y + 2, hex('#96804f')); }
  },
  // Rock cut by hand: short slanting strokes in rows, the direction changing where somebody stopped for the day
  [T.PickedStone]: (p) => {
    base(p, '#c0b498', '#d0c4a8', '#ded2b6', 1421, 0.04);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) {
      const lean = row === 2 ? -1 : 1, x0 = Math.floor(i * 3.6 + p.rnd() * 2), y0 = row * 8 + 1 + Math.floor(p.rnd() * 2), len = 4 + Math.floor(p.rnd() * 3);
      for (let k = 0; k < len; k++) { const x = (x0 + Math.floor(k * 0.5) * lean + TILE) % TILE, y = (y0 + k) % TILE; set(p, x, y, hex('#a4987c')); set(p, (x + 1) % TILE, y, hex('#e8dec4')); }
    }
  },
  // Bottles laid in mortar with their ends out: thick rounds of glass, no two quite the same size, brighter where the light comes through
  ...Object.fromEntries(([[T.BottleGreen, ['#3f7a52', '#5a9a5e', '#2f6a5e', '#7ab07a', '#4a8a8a'], 1451], [T.BottleAmber, ['#a8622a', '#c8863a', '#8a4a26', '#d8a45a', '#6a8a4a'], 1452]] as const).map(([id, glass, seed]) => [id, (p: Px) => {
    base(p, '#3a342e', '#4a433a', '#5a5246', seed, 0.06);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 4; i++) {
      const cx = i * 8 + 4 + (row % 2 ? 4 : 0), cy = row * 8 + 4, r = 3.1 + p.rnd() * 0.7, c = hex(glass[Math.floor(p.rnd() * glass.length)]);
      for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.hypot(x + 0.3, y + 0.3); if (d > r) continue; const k = d > r - 1 ? mix(c, hex('#141410'), 0.45) : d < 1.2 ? mix(c, hex('#1a2018'), 0.25) : x + y < -2 ? mix(c, hex('#ffffff'), 0.42) : mix(c, hex('#ffffff'), 0.1); set(p, (cx + x + TILE) % TILE, (cy + y + TILE) % TILE, k, d > r - 1 ? 255 : EMIT_A); }
    }
  }])),
  // What the sea does with broken glass if you give it a hundred years: frosted pebbles, green, brown, white, and a blue one if you're lucky
  [T.SeaGlass]: (p) => {
    base(p, '#4a5a54', '#5c6c64', '#707f74', 1453, 0.08);
    const c = ['#8ac0a0', '#a8d0b8', '#6aa088', '#c89a5a', '#e4ece4', '#d0dcd4', '#a87a4a', '#5a8ac0'];
    for (let i = 0; i < 74; i++) { const cx = Math.floor(p.rnd() * TILE), cy = Math.floor(p.rnd() * TILE), rx = 1.2 + p.rnd() * 1.8, ry = 1 + p.rnd() * 1.2, k = hex(c[Math.floor(p.rnd() * (i % 9 === 0 ? 8 : 7))]); for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const d = Math.hypot(x / rx, y / ry); if (d <= 1) set(p, (cx + x + TILE) % TILE, (cy + y + TILE) % TILE, y > 0 && d > 0.6 ? mix(k, hex('#26302c'), 0.4) : x + y < -1 ? mix(k, hex('#ffffff'), 0.35) : k); } }
  },
  // Coral, alive: knobs of it packed together, each with a pale tip
  [T.CoralRed]: (p) => coral(p, '#8e2c3a', '#d25460', '#f6b0a8', 1490),
  [T.CoralGold]: (p) => coral(p, '#a8662a', '#e8a848', '#fae6b0', 1491),
  // Coral rock, sawn for building: cream, full of worm-holes, and the odd whole shell
  [T.CoralRock]: (p) => {
    base(p, '#cdbd9e', '#dccfb4', '#eae0ca', 1492, 0.05);
    for (let i = 0; i < 34; i++) { const x = Math.floor(hash2(i, 1, 1493) * TILE), y = Math.floor(hash2(i, 2, 1493) * TILE); set(p, x, y, hex('#a8926e')); if (i % 3 === 0) set(p, (x + 1) % TILE, y, hex('#b8a480')); }
    for (let i = 0; i < 4; i++) { const x = Math.floor(hash2(i, 5, 1493) * TILE), y = Math.floor(hash2(i, 6, 1493) * TILE); for (let k = 0; k < 5; k++) set(p, (x + k) % TILE, (y + (k === 0 || k === 4 ? 1 : 0)) % TILE, hex(k % 2 ? '#e6b8a4' : '#f4e6d4')); }
  },
  // The inside of a shell: grey-white, with pink and green sliding about in it
  [T.MotherOfPearl]: (p) => {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const a = Math.sin((x * 2 + y) / TILE * Math.PI * 2 + Math.sin(y / TILE * Math.PI * 4) * 1.4), b = Math.sin((x - y * 2) / TILE * Math.PI * 2); set(p, x, y, mix(mix(hex('#d8dce0'), a > 0 ? hex('#f2c8d8') : hex('#b8e4d8'), Math.abs(a) * 0.55), hex('#ffffff'), Math.max(0, b) * 0.45)); }
  },
  // Lavender in drills: grey-green stalks, and the purple standing up in rows
  [T.Lavender]: (p) => flowerBed(p, ['#5a6a4a', '#74845e'], ['#7a5ea8', '#9a7cc8', '#b89ade'], 1480, true),
  // Mown grass, up and down; and a green, cut with scissors
  [T.Fairway]: (p) => mown(p, ['#6fae48', '#78b84e', '#68a642'], 1490),
  [T.FairwayDark]: (p) => mown(p, ['#5d9a40', '#65a446', '#56913a'], 1491),
  [T.PuttingGreen]: (p) => mown(p, ['#84c860', '#8acd66', '#80c45c'], 1492),
  // Clover: white heads and a few pink, over three-leaved green
  [T.Clover]: (p) => flowerBed(p, ['#4a7a34', '#619246'], ['#f0ead6', '#e2d6bc', '#dca8b8'], 1481, false),
  // Borage: the bluest thing there is
  [T.Borage]: (p) => flowerBed(p, ['#4c6c3e', '#638452'], ['#3c62b8', '#5a86dc', '#86a8ec'], 1482, false),
  // Comb: six-sided cells in rows, half a cell across from each other, some capped with wax and some full
  [T.Honeycomb]: (p) => {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      let best = 99, second = 99, id = 0; for (let j = -1; j <= 4; j++) for (let i = -1; i <= 4; i++) { const cx = i * 8 + (((j % 2) + 2) % 2) * 4, cy = j * 8, d = Math.hypot(x - cx, (y - cy) * 1.02); if (d < best) { second = best; best = d; id = ((i + 4) % 4) + ((j + 4) % 4) * 4; } else if (d < second) second = d; }
      const wall = second - best < 1.5, cap = hash2(id, 5, 1483) > 0.66; set(p, x, y, wall ? hex('#f0c868') : cap ? mix(hex('#e2b45c'), hex('#cc9840'), hash2(x, y, 1484) * 0.6) : mix(hex('#e89a28'), hex('#8e4e10'), Math.min(1, Math.max(0, (y % 8) / 8)) * 0.6));
    }
  },
  // Amber glass in lead, small panes, and lit from inside at night
  [T.AmberPane]: (p) => {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const a = (x + y) % 16, b = (x - y + 32) % 16, lead = a < 1 || b < 1, n = hash2((x + y) >> 4, (x - y + 64) >> 4, 1485); set(p, x, y, lead ? hex('#4a3a24') : mix(hex(n > 0.6 ? '#f6c050' : n > 0.3 ? '#e89a2c' : '#d07a1c'), hex('#ffe8a0'), a > 3 && a < 6 && b > 3 && b < 9 ? 0.45 : 0), lead ? 255 : EMIT_A); }
  },
  // Heather in flower: dark springy stuff, with the purple in drifts over it
  [T.Heather]: (p) => {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const c = hash2(x >> 2, y >> 2, 1470), n = hash2(x, y, 1471); set(p, x, y, n > 0.5 + (c - 0.5) * 0.5 ? mix(hex('#8e5a86'), hex('#b98ab4'), hash2(x, y, 1472)) : mix(hex('#3f4a30'), hex('#5e6440'), hash2(y, x, 1473))); }
    for (let i = 0; i < 12; i++) set(p, Math.floor(hash2(i, 2, 1474) * TILE), Math.floor(hash2(i, 7, 1474) * TILE), hex('#dcb4d8'));
  },
  // Whalebone, weathered: long grain, pores, and yellow where the oil never came out
  [T.WhaleBone]: (p) => {
    base(p, '#cfc3a4', '#ddd3b8', '#ebe4d0', 1475, 0.04);
    for (let x = 0; x < TILE; x++) { const c = hash2(x, 1, 1476); if (c > 0.62) for (let y = 0; y < TILE; y++) if (hash2(x, y >> 3, 1477) > 0.35) set(p, x, y, mix(get(p, x, y), hex('#a8966c'), 0.35)); }
    for (let i = 0; i < 22; i++) set(p, Math.floor(hash2(i, 3, 1478) * TILE), Math.floor(hash2(i, 8, 1478) * TILE), hex('#8e7c58'));
  },
  // Salt in a heap: white, with a blue cast in the hollows and a grain that catches the light
  [T.Salt]: (p) => {
    base(p, '#dcdcdc', '#ebe9e4', '#f6f4ef', 1460, 0.05);
    for (let i = 0; i < 46; i++) { const x = Math.floor(hash2(i, 3, 1461) * TILE), y = Math.floor(hash2(i, 9, 1461) * TILE); set(p, x, y, hex(i % 3 ? '#ffffff' : '#c4cad2')); if (i % 5 === 0) set(p, (x + 1) % TILE, y, hex('#d2d4d8')); }
  },
  // A pan dried right out: plates of salt with a raised white edge to each where it pushed up against the next
  [T.SaltCrust]: (p) => {
    base(p, '#dad6d0', '#e6e2dc', '#f0ece6', 1462, 0.03);
    const c: [number, number][] = [[6, 5], [19, 3], [28, 11], [12, 15], [22, 20], [4, 24], [15, 28], [29, 28]];
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const d = c.map(([a, b]) => { const dx = Math.min(Math.abs(x - a), TILE - Math.abs(x - a)), dy = Math.min(Math.abs(y - b), TILE - Math.abs(y - b)); return Math.hypot(dx, dy); }).sort((a, b) => a - b), k = d[1] - d[0]; if (k < 0.9) set(p, x, y, hex('#ffffff')); else if (k < 2) set(p, x, y, hex('#cbc3bf')); else if (k > 6) set(p, x, y, mix(get(p, x, y), hex('#ecd8d6'), 0.4)); }
  },
  // Brine the week it goes pink: flat calm, a paler band where the sky's in it, and crystals starting
  [T.RoseBrine]: (p) => {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const w = Math.sin((x + y * 0.5) / TILE * Math.PI * 2) * 0.5 + 0.5, n = hash2(x >> 2, y >> 1, 1463); set(p, x, y, mix(mix(hex('#d87c8c'), hex('#eba6ae'), w * 0.7), hex('#f4c8c8'), n > 0.8 ? 0.35 : 0)); }
    for (let i = 0; i < 9; i++) { const x = Math.floor(hash2(i, 1, 1464) * TILE), y = Math.floor(hash2(i, 5, 1464) * TILE); set(p, x, y, hex('#fff4f0')); set(p, (x + 1) % TILE, y, hex('#f8dcd8')); }
  },
  // Sacks, laid like bricks, tied at the ear, and white where they've leaked
  [T.SaltSacks]: (p) => {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const row = y >> 3, xx = (x + (row % 2) * 8) % TILE, fx = (xx % 16) / 15, fy = (y % 8) / 7, r = Math.pow(Math.abs(fx * 2 - 1), 4) + Math.pow(Math.abs(fy * 2 - 1), 3), weave = (x + y) % 2 ? 0.05 : 0; set(p, x, y, r > 1.15 ? hex('#4a3c2a') : mix(mix(hex('#c8b088'), hex('#8e7650'), Math.min(1, r * 0.8) * 0.8), hex('#5a4a30'), weave)); }
    for (let row = 0; row < 4; row++) for (const c of [0, 16]) { const x = (c + 7 + (row % 2) * 8) % TILE, y = row * 8 + 3; for (let i = -2; i <= 2; i++) set(p, (x + i + TILE) % TILE, y, hex('#7a5a3a')); if ((row + c) % 3 === 0) for (let i = 0; i < 4; i++) set(p, (x + 4 + i) % TILE, y + 3, hex('#f0ece4')); }
  },
  // Slices off a glass rod with a flower all the way through it, set in white: rings of petals, no two next to each other alike
  [T.Millefiori]: (p) => {
    base(p, '#d8d4cc', '#e4e0d8', '#eeeae2', 1457, 0.03);
    const pal = [['#2f4a9a', '#f0f0f8', '#e84a4a'], ['#b8302e', '#f8e8c8', '#2f6aa8'], ['#1f7a6a', '#f0f4e0', '#e8a02a'], ['#6a3a8a', '#f0dcf4', '#e8c84a']].map((c) => c.map(hex));
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const cx = i * 8 + 3.5, cy = j * 8 + 3.5, c = pal[(i * 3 + j * 2 + (i * j) % 3) % 4], np = 5 + ((i + j) % 3); for (let y = -4; y < 4; y++) for (let x = -4; x < 4; x++) { const dx = x + 0.5, dy = y + 0.5, r = Math.hypot(dx, dy), w = Math.cos(Math.atan2(dy, dx) * np); if (r > 3.9) continue; set(p, Math.floor(cx + dx + 0.01), Math.floor(cy + dy + 0.01), r > 3.1 ? c[0] : r < 1 ? c[2] : w > (r - 1.4) * 0.6 - 0.35 ? c[1] : c[0]); } }
  },
  // Coloured panes in lead, every colour they had left over, lit from inside after dark
  [T.Stained]: (p) => {
    const pal = ['#d84a4a', '#3a7ad0', '#e8b03a', '#3aa07a', '#9a5ac0', '#e88a9a', '#8ad0d8', '#f0e8c8'].map(hex), lead = hex('#2a2830');
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const row = y >> 3, off = row % 2 ? 4 : 0, xx = (x + off) % TILE, col = xx >> 3, fx = xx & 7, fy = y & 7, c = pal[(col * 3 + row * 5 + ((col * row) % 3)) % 8]; if (fx === 0 || fy === 0) { set(p, x, y, lead); continue; } const k = 1 - ((fx - 1) + (fy - 1)) / 12; set(p, x, y, mix(c, hex('#ffffff'), Math.max(0, k - 0.55) * 0.9), EMIT_A); }
  },
  // Sailors with forty days to fill and a lump of red ochre: a ship under sail, somebody's days in fives, a bird, a hand
  // The Drowned Abbey's walls: blue as deep water over lime, a big gold fish and two small ones, a red band under them; flaking
  // A cave wall somebody drew on twenty thousand years ago: a red horse running, a black bear after it, and a hand blown round in ochre
  [T.OchreBeasts]: (p) => {
    base(p, '#c4b490', '#d0c19e', '#dccfae', 1500, 0.06);
    const red = hex('#a2452a'), soot = hex('#3a302a'), pale = hex('#c87a50'), blob = (cx: number, cy: number, rx: number, ry: number, c: [number, number, number]) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && hash2(x, y, 1501) > 0.1) set(p, (x + TILE) % TILE, y, c); };
    const leg = (x0: number, y0: number, x1: number, y1: number, c: [number, number, number]) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) set(p, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c); };
    blob(10, 9, 6, 2.6, red); blob(17, 6, 2.6, 1.5, red); leg(14, 8, 16, 6, red); leg(14, 7, 16, 5, red); leg(5, 11, 2, 15, red); leg(7, 11, 5, 16, red); leg(13, 11, 16, 15, red); leg(15, 10, 19, 13, red); leg(4, 8, 1, 6, red); for (let i = 0; i < 3; i++) set(p, 13 + i, 5 - (i & 1), soot);
    blob(12, 23, 6.4, 3.4, soot); blob(19, 22, 2.8, 2.2, soot); set(p, 19, 19, soot); set(p, 21, 22, pale); for (const x of [7, 10, 14, 17]) { leg(x, 25, x, 28, soot); set(p, x + 1, 28, soot); }
    for (let y = 9; y < 23; y++) for (let x = 22; x < 32; x++) if (Math.hypot(x - 27, (y - 16) * 0.8) < 5.4 && hash2(x, y, 1502) > 0.3) set(p, x, y, pale); const bare = hex('#d8caa8'); blob(27, 18, 2, 2.4, bare); for (const [x, y] of [[25, 13], [26, 11], [27, 11], [28, 12]] as const) leg(x, 16, x, y, bare); leg(29, 18, 31, 16, bare);
  },
  [T.Fresco]: (p) => {
    base(p, '#3f6a8c', '#4a7a9c', '#5788a8', 1490, 0.07);
    const fish = (cx: number, cy: number, L: number, c: string, d: string, dir: number) => { for (let x = -L; x <= L; x++) { const w = Math.sqrt(1 - (x / L) ** 2) * L * 0.46; for (let y = -Math.round(w); y <= Math.round(w); y++) set(p, cx + x, cy + y, hex(Math.abs(y) >= Math.round(w) ? d : (x + y * y) % 3 === 0 ? d : c)); } for (let i = 0; i < L * 0.6; i++) for (let y = -i; y <= i; y++) set(p, cx - dir * (L + Math.floor(i * 0.8)), cy + Math.round(y * 0.8), hex(y % 2 ? d : c)); set(p, cx + dir * Math.round(L * 0.6), cy - 1, hex('#1e2830')); };
    fish(17, 9, 9, '#d8a848', '#9a6a2a', 1); fish(8, 20, 4, '#e8dcc4', '#b05a3a', -1); fish(23, 20, 4, '#e8dcc4', '#b05a3a', -1);
    for (let x = 0; x < TILE; x++) { for (const y of [26, 27]) set(p, x, y, hex('#a84a34')); set(p, x, 25, hex('#e8dcc4')); set(p, x, 28, hex('#e8dcc4')); if (x % 4 < 2) set(p, x, 30, hex('#d8a848')); }
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) if (hash2(x >> 2, y >> 2, 1491) + hash2(x >> 1, y >> 1, 1492) * 0.5 > 1.28) set(p, x, y, hex(hash2(x, y, 1493) > 0.5 ? '#d8d0bc' : '#c8beaa'));
  },
  // A wall built of bones: long ones laid end-on in rows, a course of skulls between
  [T.BoneWall]: (p) => {
    base(p, '#4a4034', '#564a3c', '#625444', 1495, 0.06);
    const knob = (cx: number, cy: number, r: number, s: number) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d <= r + 0.2) set(p, (cx + x + TILE) % TILE, (cy + y + TILE) % TILE, hex(d > r - 0.7 ? '#8e7e5c' : x + y < 0 ? '#eee4c8' : '#d8caa4')); } if (s) { set(p, cx % TILE, cy % TILE, hex('#7a6a4a')); set(p, (cx + 1) % TILE, cy % TILE, hex('#a8966c')); } };
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) knob(Math.round(i * 5.34 + (r ? 2.6 : 0) + 2), 3 + r * 5, 2, 1);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) knob(Math.round(i * 5.34 + (r ? 0 : 2.6) + 2), 25 + r * 5, 2, 1);
    for (let i = 0; i < 3; i++) { const x = Math.round(i * 10.67 + 5), y = 15; knob(x, y, 4, 0); for (const e of [-2, 1]) for (let q = 0; q < 2; q++) for (let w = 0; w < 2; w++) set(p, x + e + w, y + q, hex('#2e261c')); set(p, x, y + 3, hex('#4a3e2c')); for (let q = -2; q <= 2; q++) set(p, x + q, y + 5, hex(q % 2 ? '#8e7e5c' : '#eee4c8')); }
  },
  // The Sallow King's: brown root in ropes, and between them, where a crown and its chains were, gold
  [T.KingRoot]: (p) => {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const w = Math.sin((x + Math.sin(y * 0.2) * 4 + Math.sin(y * 0.39 + 2) * 1.5) * 0.98), g = hash2(x >> 1, y >> 2, 1497) > 0.45 && w < -0.72; set(p, x, y, g ? hex(hash2(x, y, 1498) > 0.6 ? '#ffe08a' : '#d8a83a') : mix(hex('#3a2a1c'), hex('#8a6a42'), Math.max(0, Math.min(1, w * 0.5 + 0.5 + (hash2(x, y, 1499) - 0.5) * 0.24))), g ? EMIT_A : 255); }
  },
  [T.Scrawl]: (p) => {
    base(p, '#d2c8b4', '#dfd6c4', '#eae2d2', 1456, 0.05);
    const ink = hex('#a24a30'), old = hex('#c08a70'), line = (x0: number, y0: number, x1: number, y1: number, c = ink) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5); for (let i = 0; i <= n; i++) set(p, Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c); };
    line(3, 12, 15, 12); line(3, 12, 5, 15); line(5, 15, 13, 15); line(13, 15, 15, 12); line(8, 3, 8, 12); line(8, 3, 13, 9); line(13, 9, 8, 10); line(7, 5, 4, 10); line(4, 10, 7, 10);
    for (let g = 0; g < 2; g++) { for (let i = 0; i < 4; i++) line(19 + i * 2 + 0, 4 + g * 8, 19 + i * 2, 9 + g * 8, g ? old : ink); line(18, 9 + g * 8, 26, 4 + g * 8, g ? old : ink); }
    line(4, 22, 7, 25, old); line(7, 25, 11, 21, old); line(11, 21, 13, 22, old); line(7, 25, 7, 28, old);
    for (let y = -3; y <= 3; y++) for (let x = -2; x <= 2; x++) if (Math.hypot(x, y * 0.8) < 2.4) set(p, 23 + x, 26 + y, old); for (let i = 0; i < 4; i++) line(21 + i * 1.4, 23, 20 + i * 2, 19, old);
  },
  // Glass as thick as your arm is long, and not a mark on it: pale, greener toward the bottom, with one long soft gleam
  [T.ThickGlass]: (p) => {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const k = y / (TILE - 1), c = mix(hex('#d6ecec'), hex('#a4d0cc'), k), g = Math.abs(x + y * 0.6 - 18); set(p, x, y, g < 3 ? mix(c, hex('#ffffff'), 0.4 - g * 0.1) : c, g < 2 ? EMIT_A : 255); }
  },
  // The end of a basalt column: six sides, a crack all round, a shallow dish in the middle where rain sits
  [T.BasaltTop]: (p) => {
    base(p, '#3c3c42', '#4a4a50', '#5a5a5e', 1454, 0.09);
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const cell = (qx: number, qy: number) => Math.max(Math.abs(qy), Math.abs(qx) * 0.866 + Math.abs(qy) * 0.5); const a = cell(x - 15.5, y - 15.5), e = 14.2; if (a > e) set(p, x, y, hex(a > e + 1.4 ? '#2a2a30' : '#1c1c22')); else if (a > e - 1.6) set(p, x, y, hex('#6c6c70')); else if (a < 6) set(p, x, y, mix(get(p, x, y), hex('#2e2e36'), 0.3)); }
  },
  // Its side: long straight faces catching the light one after another, and a crack across every so often where it cooled in stages
  [T.BasaltSide]: (p) => {
    base(p, '#3a3a40', '#46464c', '#525258', 1455, 0.07);
    for (let x = 0; x < TILE; x++) { const f = x % 16, k = f === 0 ? '#1c1c22' : f < 5 ? '#5e5e64' : f < 11 ? '#4a4a50' : '#34343a'; for (let y = 0; y < TILE; y++) set(p, x, y, mix(get(p, x, y), hex(k), f === 0 ? 0.95 : 0.55)); }
    for (const y0 of [10, 26]) for (let x = 0; x < 16; x++) { set(p, x, y0 + (x > 8 ? 1 : 0), hex('#222228')); set(p, (x + 16) % TILE, (y0 + 7) % TILE, hex('#222228')); }
  },
  // The rock over a fire that's been lit every night for four hundred years: brown, and shiny where it's thickest
  [T.SootStone]: (p) => {
    base(p, '#5a4e40', '#6e6050', '#857660', 1441, 0.06);
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const s = vnoise(x, y, 9, 1442); set(p, x, y, mix(get(p, x, y), hex('#3a3028'), Math.max(0, s - 0.45) * 1.1)); }
    speckle(p, '#a08f74', 9);
  },
  // Four holes to a block, each with a step to land on, whitewash round them and what doves leave under them
  [T.DoveHoles]: (p) => {
    base(p, '#cfc6b0', '#ddd5c0', '#e8e1ce', 1431, 0.04);
    for (const [cx, cy] of [[8, 7], [24, 7], [8, 23], [24, 23]]) {
      for (let y = -5; y <= 4; y++) for (let x = -4; x <= 3; x++) { const r = y < 0 ? Math.hypot(x + 0.5, y * 0.9) : Math.abs(x + 0.5); if (r > 4) continue; set(p, cx + x, cy + y, hex(y < -2 ? '#1c1812' : r > 3 ? '#4a4234' : '#2a241a')); }
      for (let x = -5; x <= 4; x++) { set(p, cx + x, cy + 5, hex('#f2ecdc')); set(p, cx + x, cy + 6, hex('#9a9078')); }
      for (let k = 0; k < 5; k++) { const x = cx - 3 + Math.floor(p.rnd() * 6); for (let y = 0; y < 2 + Math.floor(p.rnd() * 3); y++) set(p, x, Math.min(TILE - 1, cy + 6 + y), hex('#f6f4ea')); }
    }
  },
  // The top of a limb that's a street: the bark long gone, long grain polished pale by feet, a knot or two, moss in the cracks
  [T.WornBough]: (p) => {
    base(p, '#8a7a58', '#a08e68', '#b4a27a', 1393, 0.035);
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const g = y + Math.sin((x / TILE) * Math.PI * 2) * 1.6 + Math.sin((x / TILE) * Math.PI * 4 + 1) * 0.7, k = ((Math.round(g) % 7) + 7) % 7;
      if (k === 0) set(p, x, y, mix(get(p, x, y), hex('#6e5e42'), 0.4)); else if (k === 3) set(p, x, y, mix(get(p, x, y), hex('#cdbd94'), 0.35));
      if (k === 0 && vnoise(x, y, 5, 1394) > 0.7) set(p, x, y, mix(get(p, x, y), hex('#6c8440'), 0.6));
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.hypot(dx / 1.9, dy); if (d <= 2.1) set(p, 22 + dx, 12 + dy, mix(get(p, 22 + dx, 12 + dy), hex(d < 0.9 ? '#6e5e42' : '#7e6c4a'), 0.6)); }
    speckle(p, '#d8caa4', 8);
  },
  // Sugar cane: four stalks to a block, green going yellow with a dark ring at every joint, long blades falling off them,
  // and the gaps between open so the row behind shows through
  [T.SugarCane]: (p) => {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) set(p, x, y, [0, 0, 0], 0);
    for (let k = 0; k < 4; k++) {
      const x0 = 3 + k * 8, ring = (k * 5) % 11, c = hex(['#8aa83c', '#9cae48', '#7c9c36', '#a4b050'][k]);
      for (let y = 0; y < TILE; y++) for (let dx = 0; dx < 3; dx++) set(p, x0 + dx, y, (y + ring) % 11 === 0 ? hex('#5a5a2a') : mul(c, dx === 0 ? 1.14 : dx === 1 ? 1 : 0.78));
    }
    for (let k = 0; k < 13; k++) {
      let x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE); const sd = p.rnd() < 0.5 ? 1 : -1, len = 8 + Math.floor(p.rnd() * 8), c = hex(['#5c8c34', '#6ca040', '#4c7a2c'][k % 3]);
      for (let i = 0; i < len; i++) { // up a little, over, and down
        const px = (x + TILE) % TILE, py = (y + TILE) % TILE;
        set(p, px, py, mul(c, 1.12 - i / len * 0.3)); set(p, px, (py + 1) % TILE, mul(c, 0.82));
        x += sd; y += i < 3 ? -1 : i < 6 ? 0 : 1;
      }
    }
  },
  [T.PipeIron]: (p) => {
    base(p, '#34363a', '#3e4044', '#484a4e', 1341, 0.05);
    for (let x = 0; x < TILE; x++) {
      for (const y of [0, 1, 2, 29, 30, 31]) set(p, x, y, mul(hex('#4c4e52'), y === 1 || y === 30 ? 1.12 : 0.92));
      if (x % 4 === 2) for (const y of [1, 30]) set(p, x, y, hex('#7a7c80'));
    }
    // weeping at the joint: rust run down from a few rivets
    for (let k = 0; k < 4; k++) {
      const x = 2 + Math.floor(p.rnd() * 7) * 4, len = 4 + Math.floor(p.rnd() * 12);
      for (let y = 3; y < 3 + len && y < 29; y++) set(p, x, y, mix(get(p, x, y), hex(y < 6 ? '#8a5430' : '#6a4028'), 0.7 - (y - 3) / (len * 2)));
    }
    speckle(p, '#2a2c30', 20);
  },
  // The dark shell: abalone, polished. Deep blue going to green and to violet in slow bands, with fine pale growth lines
  [T.Abalone]: (p) => abalone(p, 1341),
  // and with a wide seam of her light along it, unbroken from block to block: what makes her a made thing from a mile off
  [T.LitAbalone]: (p) => {
    abalone(p, 1351);
    for (let x = 0; x < TILE; x++) for (let y = 10; y <= 21; y++) { const d = Math.abs(y - 15.5); set(p, x, y, hex(d < 2 ? '#f4fffc' : d < 4 ? '#a8f4e4' : '#5cc8ba'), FLOW_A); }
  },
  // The Crossing Roll: a name to a stretch, in the Far Folk's letters, lines of light standing on a lit baseline
  [T.RollShell]: (p) => {
    nacre(p, 1331);
    vein(p, () => 22.5, 0.6);
    // the letters: upright strokes, hooks and bars, a word of them, a gap, the start of the next
    let x = 2;
    while (x < TILE - 3) {
      const w = 2 + Math.floor(p.rnd() * 3);
      for (let i = 0; i < w && x < TILE - 2; i++, x += 2) {
        const h = 5 + Math.floor(p.rnd() * 6), kind = p.rnd();
        for (let y = 22 - h; y <= 22; y++) set(p, x, y, hex(y < 22 - h + 2 ? '#e8fff8' : '#a8f0e0'), FLOW_A);
        if (kind < 0.35) set(p, x + 1, 22 - h, hex('#c8f8ee'), FLOW_A); // a hook
        else if (kind < 0.6) set(p, x - 1, 22 - Math.floor(h / 2), hex('#c8f8ee'), FLOW_A); // a bar
        else if (kind < 0.75) set(p, x, 22 - h - 2, hex('#e8fff8'), FLOW_A); // a point over it
      }
      x += 3;
    }
  },
  // Gammer's shell (docs/GAMMER.md): horn plate, olive-brown with amber flames running out from the plate's middle and
  // fine growth lines across it, the way a sea turtle's scutes are marked, but weathered pale where the Back walks
  [T.Scute]: (p) => {
    base(p, '#4e4a2c', '#5e5834', '#6e6640', 761, 0.08);
    for (let i = 0; i < 9; i++) {
      // amber flames: streaks fanning out from a point off the tile's corner
      const a = 0.5 + p.rnd() * 0.9, x0 = Math.floor(p.rnd() * TILE), len = 8 + Math.floor(p.rnd() * 16);
      const c = hex(p.rnd() < 0.5 ? '#9a7a3a' : '#b08a44');
      for (let k = 0; k < len; k++) { const x = Math.floor(x0 + Math.cos(a) * k) % TILE, y = Math.floor(Math.sin(a) * k) % TILE; set(p, (x + TILE) % TILE, y, mix(get(p, (x + TILE) % TILE, y), c, 0.55 - k / len * 0.35)); }
    }
    for (let y = 3; y < TILE; y += 5) for (let x = 0; x < TILE; x++) if (hash2(x, y, 762) < 0.7) set(p, x, y, mul(get(p, x, y), 0.9));
    speckle(p, '#8a8256', 16);
  },
  [T.ScuteSeam]: (p) => { base(p, '#2a2818', '#34301e', '#3e3a24', 771, 0.08); crack(p, '#1e1c12', 5); speckle(p, '#5a5434', 10); },
  [T.Barnacle]: (p) => {
    // a crust of barnacles: grey-white cones, each with its dark slot of a mouth, on weed-dark shell
    base(p, '#3a4234', '#465040', '#525c4a', 781, 0.1);
    for (let i = 0; i < 22; i++) {
      const x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE), r = 1 + Math.floor(p.rnd() * 2.5);
      blob(p, x, y, r + 0.5, hex('#b8b4a4'), hex('#dcd8cc'));
      set(p, x, y, hex('#2a2620'));
    }
  },
  [T.Hide]: (p) => {
    // her hide: grey-green, in big soft scales edged darker
    base(p, '#56604e', '#626c58', '#6e7864', 791, 0.06);
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const cx = (x + (Math.floor(y / 6) % 2) * 3) % 6, cy = y % 6;
      if (cx === 0 || cy === 0) set(p, x, y, mul(get(p, x, y), 0.8));
    }
    speckle(p, '#8a947a', 14);
  },
  [T.BluePlaster]: (p) => {
    base(p, '#8a9cac', '#9cacba', '#aebcc8', 651, 0.06);
    crack(p, '#74869a', 6);
    speckle(p, '#c4d0d8', 14);
  },
  [T.FlowerGrass]: (p) => {
    // Grass in flower: the grass, then flowers in small clumps, white and yellow most, a few blue and pink
    painters[T.GrassTop](p);
    const cols = ['#f4f0e0', '#f4f0e0', '#f0d040', '#f0d040', '#e8a030', '#8a8ae0', '#e88ab0', '#f4f0e0'];
    for (let i = 0; i < 9; i++) {
      const cx = Math.floor(p.rnd() * TILE), cy = Math.floor(p.rnd() * TILE), c = hex(cols[i % cols.length]);
      for (let k = 0; k < 4; k++) {
        const x = cx + Math.floor(p.rnd() * 5) - 2, y = cy + Math.floor(p.rnd() * 5) - 2;
        set(p, x, y, c); set(p, x + 1, y + 1, mul(c, 0.72));
      }
    }
  },
  [T.Granite]: (p) => {
    // Speckled granite, grey with a pink cast: black mica, white quartz, salmon feldspar
    base(p, '#7e7472', '#948a86', '#a69c98', 661, 0.08);
    speckle(p, '#2a2626', 46);
    speckle(p, '#e8e4e0', 30);
    speckle(p, '#c08070', 24, 2);
    for (let i = 0; i < 3; i++) crack(p, '#5a5250', 5 + Math.floor(p.rnd() * 6));
  },
  [T.Peat]: (p) => {
    // Black-brown peat, fibrous: fine roots and old heather stems through it
    base(p, '#1e1610', '#2a2016', '#36281c', 671, 0.12);
    for (let i = 0; i < 26; i++) {
      let x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE);
      const c = hex(p.rnd() < 0.6 ? '#4a3a26' : '#5e4a2e');
      for (let k = 0; k < 5; k++) { set(p, x, y, c); x += p.rnd() < 0.5 ? 1 : -1; y += p.rnd() < 0.3 ? 1 : 0; }
    }
  },
  [T.Basalt]: (p) => { base(p, '#2a2a30', '#36363e', '#44444c', 431, 0.1); for (let y = 0; y < TILE; y += 8) for (let x = 0; x < TILE; x++) set(p, x, y, hex('#1e1e24')); for (let x = 0; x < TILE; x += 8) for (let y = 0; y < TILE; y++) set(p, x + ((Math.floor(y / 8)) % 2) * 4, y, hex('#1e1e24')); },
};

/** Nacre: ivory to pearl in fine growth lines that run on from block to block, under a broad sheen of rose and blue. */
function nacre(p: Px, seed: number): void {
  base(p, '#e6e2d8', '#eeebe2', '#f4f2ec', seed, 0.012);
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
    // growth lines: gentle waves, period the block's width so they join the next block's
    const arc = y + Math.sin((x * Math.PI) / 16) * 1.3 + Math.sin((x * Math.PI) / 8) * 0.4;
    const line = Math.abs((((arc % 4) + 4) % 4) - 2) < 0.4;
    const sheen = fbm(x * 0.6, y * 0.6, seed + 7);
    let c = get(p, x, y);
    if (line) c = mul(c, 0.965);
    if (sheen > 0.56) c = mix(c, hex('#f0dce4'), Math.min(0.6, (sheen - 0.56) * 1.6));
    else if (sheen < 0.42) c = mix(c, hex('#d8e8f0'), Math.min(0.6, (0.42 - sheen) * 1.8));
    set(p, x, y, c);
  }
}

/** Dark polished shell: see T.Abalone. */
function abalone(p: Px, seed: number): void {
  base(p, '#1c3a4c', '#224656', '#2a5262', seed, 0.012);
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
    const arc = y + Math.sin((x * Math.PI) / 16) * 2 + Math.sin((x * Math.PI) / 8) * 0.6, sheen = fbm(x * 0.5, y * 0.8, seed + 5);
    let c = get(p, x, y);
    if (sheen > 0.54) c = mix(c, hex('#3a8a7c'), Math.min(0.7, (sheen - 0.54) * 3)); else if (sheen < 0.44) c = mix(c, hex('#4a4a8a'), Math.min(0.65, (0.44 - sheen) * 3));
    if (Math.abs((((arc % 8) + 8) % 8) - 4) < 0.45) c = mix(c, hex('#8cc0c0'), 0.3);
    set(p, x, y, c);
  }
}

/** A thread of light across a tile at height f(x): a white core a pixel wide, sea-green either side, at FLOW_A. */
function vein(p: Px, f: (x: number) => number, glow = 1): void {
  for (let x = 0; x < TILE; x++) {
    const yc = f(x);
    for (let dy = -2; dy <= 2; dy++) {
      const y = Math.round(yc) + dy, d = Math.abs(yc - y);
      if (y < 0 || y >= TILE || d > 1.8) continue;
      const c = d < 0.6 ? hex('#effffa') : d < 1.2 ? hex('#a8f0e0') : hex('#7cd4c8');
      set(p, x, y, mix(get(p, x, y), c, d < 1.2 ? 1 : 0.5 * glow), FLOW_A);
    }
  }
}

function roofTile(p: Px, dark: string, mid: string, light: string): void {
  base(p, dark, mid, light, 341, 0.08);
  for (let y = 0; y < TILE; y++) {
    const row = Math.floor(y / 8);
    const off = row % 2 ? 4 : 0;
    for (let x = 0; x < TILE; x++) {
      const lx = (x + off) % 8;
      const ly = y % 8;
      let f = 1 - ly * 0.035;
      if (lx === 0) f *= 0.7;
      if (ly === 7) f *= 0.6;
      if (ly === 0) f *= 1.15;
      set(p, x, y, mul(get(p, x, y), f));
    }
  }
}

export function buildBlockTextureArray(): THREE.DataArrayTexture {
  const layers = T.Count;
  const data = new Uint8Array(TILE * TILE * 4 * layers);
  for (let layer = 0; layer < layers; layer++) {
    const px: Px = { data: new Uint8ClampedArray(TILE * TILE * 4), rnd: createSeededRandom(layer * 977 + 13) };
    const paint = painters[layer];
    if (paint) paint(px);
    else base(px, '#ff00ff', '#ff00ff', '#ff00ff', 1);
    // Flip vertically so row 0 is at the top of the face (v=1).
    for (let y = 0; y < TILE; y++) {
      const src = (TILE - 1 - y) * TILE * 4;
      data.set(px.data.subarray(src, src + TILE * 4), layer * TILE * TILE * 4 + y * TILE * 4);
    }
  }
  const tex = new THREE.DataArrayTexture(data, TILE, TILE, layers);
  tex.format = THREE.RGBAFormat;
  tex.type = THREE.UnsignedByteType;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.colorSpace = THREE.SRGBColorSpace;
  // (sharp at a slant: the ground a little way off keeps its texture instead of going soft; owner 2026-11-05)
  tex.anisotropy = 16;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/** One block's face on its own, for a picture of the block (ui/iconModels.ts). */
export function tileTexture(layer: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = TILE;
  const ctx = canvas.getContext('2d')!, img = ctx.createImageData(TILE, TILE), px: Px = { data: img.data, rnd: createSeededRandom(layer * 977 + 13) }, paint = painters[layer];
  if (paint) paint(px); else base(px, '#a09888', '#a09888', '#a09888', 1);
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.NearestFilter; return tex;
}

/**
 * Thatch for roof meshes, whose V runs up the slope: straw strands lie down the slope in two
 * overlapping courses per tile, each shadowed under the butt ends of the course above.
 */
function thatchRoof(p: Px): void {
  const lo = hex('#7e6230'), mid = hex('#b08a42'), hi = hex('#d6b264');
  const strand: number[] = [];
  for (let x = 0; x < TILE; x++) strand.push(p.rnd());
  for (let y = 0; y < TILE; y++) {
    const c = y % 16; // 0 = top of a course (under the course above), 15 = its butt ends
    for (let x = 0; x < TILE; x++) {
      const s = strand[(x + (y >> 4) * 7) % TILE];
      let col = s < 0.5 ? mix(lo, mid, s * 2) : mix(mid, hi, (s - 0.5) * 2);
      if (c < 3) col = mul(col, 0.62 + c * 0.1); // shadow under the overhanging course
      else if (c > 12 && p.rnd() < 0.5) col = mul(col, 1.1); // sun-bleached butt ends
      col = mul(col, 0.94 + p.rnd() * 0.1);
      set(p, x, y, col);
    }
  }
  // A few darker weathered strands
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE);
    for (let k = 0; k < 6; k++) set(p, x, (y + k) % TILE, mul(get(p, x, (y + k) % TILE), 0.8));
  }
}

/** The coverings a house roof can have besides the first four (world/houseRoofs.ts). */
export type RoofSkin = 'russet' | 'stonetile' | 'shingle' | 'reed' | 'oldthatch' | 'turf' | 'snow';

/** Sawn oak shakes for a steep roof, silver over brown: rows of uneven widths and butts, no two the same length. */
function shingleRoof(p: Px): void {
  const lo = hex('#4e463e'), mid = hex('#7a7066'), hi = hex('#a49a8c'), warm = hex('#7a5a3c');
  for (let row = 0; row < 4; row++) {
    let x = -Math.floor(p.rnd() * 3);
    while (x < TILE) {
      const w = 3 + Math.floor(p.rnd() * 4), t = p.rnd(), butt = Math.floor(p.rnd() * 2.4);
      const c0 = mix(t < 0.5 ? mix(lo, mid, t * 2) : mix(mid, hi, t * 2 - 1), warm, p.rnd() * 0.4);
      for (let ly = 0; ly < 8; ly++) for (let k = 0; k < w; k++) {
        let c = mul(c0, 0.92 + p.rnd() * 0.14 - ly * 0.012);
        if (k === 0) c = mul(c, 0.55); if (ly >= 7 - butt && ly === 7) c = mul(lo, 0.55); else if (ly === 0) c = mul(c, 0.7); else if (ly === 6 - butt) c = mul(c, 1.16);
        if (x + k >= 0) set(p, x + k, row * 8 + ly, c);
      }
      x += w;
    }
  }
}

/** Stone slates: thick, split by hand, warm grey and buff, with moss sitting in the joints. */
function stoneSlateRoof(p: Px): void {
  const tones = ['#8f8370', '#a39782', '#7b7467', '#b0a186', '#6e6b64'].map(hex);
  for (let row = 0; row < 4; row++) {
    let x = -Math.floor(p.rnd() * 4);
    while (x < TILE) {
      const w = 5 + Math.floor(p.rnd() * 5), c0 = tones[Math.floor(p.rnd() * tones.length)];
      for (let ly = 0; ly < 8; ly++) for (let k = 0; k < w; k++) {
        if (x + k < 0) continue;
        let c = mul(c0, 0.92 + vnoise(x + k + 64, row * 8 + ly, 4, 1541) * 0.2);
        if (k === 0 || ly === 7) c = p.rnd() < 0.3 ? hex('#5c6b38') : mul(c0, 0.45); else if (ly === 0) c = mul(c, 0.78); else if (ly === 6) c = mul(c, 1.12);
        set(p, x + k, row * 8 + ly, c);
      }
      x += w;
    }
  }
  for (let i = 0; i < 4; i++) blob(p, Math.floor(p.rnd() * TILE), Math.floor(p.rnd() * TILE), 1, hex('#66783a'), hex('#8a9a4c'));
}

/** Turf: short grass gone long at the tips, darker in the hollows, a few flowers and a bare patch. */
function turfRoof(p: Px): void {
  base(p, '#4a7030', '#648a3c', '#86a850', 1551, 0.2);
  for (let i = 0; i < 90; i++) { const x = Math.floor(p.rnd() * TILE), y = Math.floor(p.rnd() * TILE), c = mix(hex('#3e5e28'), hex('#a8bc60'), p.rnd()); for (let k = 0; k < 3; k++) set(p, x, (y + k) % TILE, mul(c, 1 - k * 0.12)); }
  for (const c of ['#f0ead0', '#e8c84a', '#d8a0c0', '#f0ead0', '#e8c84a']) set(p, Math.floor(p.rnd() * TILE), Math.floor(p.rnd() * TILE), hex(c));
  for (let i = 0; i < 2; i++) blob(p, Math.floor(p.rnd() * TILE), Math.floor(p.rnd() * TILE), 2, hex('#6e5a38'), hex('#8a7248'));
}

/** Thatch in another straw: the same courses as thatchRoof, in the colours given (dark, middle, light). */
function reedRoof(p: Px, lo: string, mid: string, hi: string, moss = 0): void {
  thatchRoof(p);
  const a = hex(lo), b = hex(mid), c = hex(hi);
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const g = get(p, x, y), v = Math.min(1, (g[0] * 0.5 + g[1] * 0.5 - 60) / 140), k = v < 0.5 ? mix(a, b, Math.max(0, v * 2)) : mix(b, c, v * 2 - 1); set(p, x, y, vnoise(x, y, 8, 1561) > 1 - moss ? mix(k, hex('#66743a'), 0.55) : k); }
}

/** A standalone repeating canvas texture for authored meshes (roofs, cloth, wood trim). */
export function paintCanvasTexture(kind: 'roofRed' | 'roofBlue' | 'roofSlate' | 'roofCopper' | 'thatch' | 'planks' | 'darkPlanks' | 'stone' | 'plaster' | 'cobble' | 'bark' | 'iron' | RoofSkin | 'logs' | 'tar' | 'granite' | 'lime' | 'brick', size = 64): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = TILE;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(TILE, TILE);
  const px: Px = { data: img.data, rnd: createSeededRandom(kind.length * 31 + size) };
  switch (kind) {
    case 'roofRed': roofTile(px, '#6e2a1f', '#9c3e2c', '#bd5a3d'); break;
    case 'roofBlue': roofTile(px, '#1f3352', '#2f4c78', '#46679a'); break;
    case 'roofSlate': roofTile(px, '#2e3238', '#43484f', '#5a6068'); break;
    case 'roofCopper': roofTile(px, '#265446', '#357462', '#4e9a80'); break;
    case 'thatch': thatchRoof(px); break;
    case 'russet': roofTile(px, '#6a3a22', '#96562f', '#b87a48'); for (let i = 0; i < 9; i++) { const x = Math.floor(px.rnd() * 4) * 8, y = Math.floor(px.rnd() * 4) * 8, c = px.rnd() < 0.5 ? 0.74 : 1.2; for (let b = 0; b < 7; b++) for (let a = 1; a < 8; a++) set(px, x + a, y + b, mul(get(px, x + a, y + b), c)); } break;
    case 'stonetile': stoneSlateRoof(px); break;
    case 'shingle': shingleRoof(px); break;
    case 'reed': reedRoof(px, '#5a4c34', '#94805a', '#c4b083'); break;
    case 'oldthatch': reedRoof(px, '#5a4c36', '#8c7a58', '#b8a478', 0.3); break;
    case 'turf': turfRoof(px); break;
    case 'snow': painters[T.Snow](px); break;
    case 'logs': painters[T.LogWall](px); break;
    case 'tar': painters[T.TarBoard](px); break;
    case 'granite': painters[T.GraniteWall](px); break;
    case 'lime': painters[T.LimeRubble](px); break;
    case 'brick': painters[T.RedBrick](px); break;
    case 'planks': painters[T.Planks](px); break;
    case 'darkPlanks': painters[T.DarkPlanks](px); break;
    case 'stone': painters[T.StoneBrick](px); break;
    case 'plaster': painters[T.Plaster](px); break;
    case 'cobble': painters[T.Cobble](px); break;
    case 'bark': painters[T.OakLog](px); break;
    case 'iron': base(px, '#2e3034', '#3d4045', '#55585e', 777, 0.08); break;
  }
  for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255;
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestMipmapLinearFilter;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
