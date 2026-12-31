import { B } from './blocks';
import { hash2 } from './noise';

// PERCH, the Sallows' town (docs/CONTINENT3.md, the Sallow Wood). It stands where the west road used to run out into the
// trees: seven great willows on the two high banks of the wood's own river, with a floor grown round each of them eighteen
// blocks up, and limbs trained from tree to tree until they met and joined, so you can walk from one side of the river to
// the other and never see a cut board. Nobody built it. It took four hundred years, and the next tree's already planted.
//
// The houses are baskets. Living withies were let down from the limbs and woven while they were green, and they've gone on
// growing, so an old house has a thicker wall than a new one, and leaves on it in spring. They hang at the edges of the
// floors and they move a little in a wind. Every one was woven by whoever was going to live in it.
//
//   The Stair Tree    the way up, wound once round the trunk        The Seed House   where the next town is grown
//   The Long Table    one table, and everybody eats at it           The Horn         the high floor, and what's listened to there
//   The Lampwrights   caps that glow, grown on shelves              The Baskets      where most people live
//   The Loan          strangers sleep here, and trade; the lowest floor, so they've the least far to fall

export interface PerchTree { id: string; name: string; x: number; z: number; /** The floor: a stand height. */ f: number; /** How far the floor runs out. */ R: number; r: number; top: number }
export const TREES: PerchTree[] = [
  { id: 'stair', name: 'The Stair Tree', x: -742, z: 6876, f: 44, R: 12, r: 4.4, top: 76 },
  { id: 'table', name: 'The Long Table', x: -728, z: 6842, f: 45, R: 13, r: 4.8, top: 80 },
  { id: 'lamps', name: 'The Lampwrights', x: -688, z: 6852, f: 46, R: 11, r: 4.2, top: 77 },
  { id: 'seed', name: 'The Seed House', x: -676, z: 6884, f: 43, R: 11, r: 3.8, top: 71 },
  { id: 'horn', name: 'The Horn', x: -692, z: 6812, f: 52, R: 9, r: 4.4, top: 84 },
  { id: 'baskets', name: 'The Baskets', x: -748, z: 6812, f: 46, R: 11, r: 4.4, top: 78 },
  { id: 'loan', name: 'The Loan', x: -766, z: 6852, f: 42, R: 11, r: 4, top: 73 },
];
export const tree = (id: string) => TREES.find((t) => t.id === id)!;
const rad = (deg: number) => (deg * Math.PI) / 180;
/** A place on a tree's floor: `deg` round it (0 east, 90 south), `d` out from its middle. */
export const onFloor = (id: string, deg: number, d: number) => { const t = tree(id), a = rad(deg); return { x: t.x + 0.5 + Math.cos(a) * d, z: t.z + 0.5 + Math.sin(a) * d, y: t.f }; };

/** The grown walks: from tree to tree, and how far each bows out to the side on the way. */
const WALKS: [string, string, number][] = [
  ['stair', 'table', 2], ['stair', 'loan', -2], ['loan', 'baskets', 3], ['baskets', 'table', -2], ['table', 'lamps', 3], ['lamps', 'seed', 2], ['lamps', 'horn', -3], ['horn', 'baskets', 4],
];

type Pod = { id: string; t: string; deg: number; r: number; h: number; /** The lid: thatch, bark, or left to leaf. */ lid: number; win: number[]; kind: 'home' | 'pair' | 'kitchen' | 'lamps' | 'seeds' | 'horn' | 'guest' | 'loan' | 'mender' | 'nets' | 'child' | 'old' };
/** The basket houses. No two are the same size, or have their windows in the same place. */
export const PODS: Pod[] = [
  { id: 'watch', t: 'stair', deg: 22, r: 4, h: 7, lid: B.Thatch, win: [-70, 60], kind: 'home' },
  { id: 'mender', t: 'stair', deg: 168, r: 4.4, h: 7, lid: B.WillowBark, win: [-50, 0, 75], kind: 'mender' },
  { id: 'kitchen', t: 'table', deg: -52, r: 5.2, h: 8, lid: B.Thatch, win: [-80, -30, 40, 90], kind: 'kitchen' },
  { id: 'nets', t: 'table', deg: 184, r: 3.8, h: 6, lid: B.WillowLeaves, win: [20], kind: 'nets' },
  { id: 'lampshop', t: 'lamps', deg: 2, r: 5, h: 8, lid: B.WillowBark, win: [-90, -45, 0, 45, 90], kind: 'lamps' },
  { id: 'lampkin', t: 'lamps', deg: -46, r: 3.7, h: 7, lid: B.WillowLeaves, win: [35], kind: 'pair' },
  { id: 'midwife', t: 'seed', deg: 24, r: 4, h: 6, lid: B.WillowLeaves, win: [-60, 50], kind: 'child' },
  { id: 'seedhouse', t: 'seed', deg: 102, r: 5, h: 9, lid: B.Thatch, win: [-75, 0, 75], kind: 'seeds' },
  { id: 'boy', t: 'seed', deg: 172, r: 3.5, h: 6, lid: B.WillowBark, win: [-20], kind: 'home' },
  { id: 'listener', t: 'horn', deg: -62, r: 4, h: 8, lid: B.WillowBark, win: [-90, 90], kind: 'horn' },
  { id: 'b1', t: 'baskets', deg: -46, r: 4.2, h: 7, lid: B.Thatch, win: [-60, 30], kind: 'pair' },
  { id: 'b2', t: 'baskets', deg: -98, r: 3.6, h: 6, lid: B.WillowLeaves, win: [0], kind: 'home' },
  { id: 'b3', t: 'baskets', deg: -152, r: 4.6, h: 8, lid: B.WillowLeaves, win: [-70, -10, 60], kind: 'old' },
  { id: 'b4', t: 'baskets', deg: 164, r: 3.6, h: 7, lid: B.Thatch, win: [40], kind: 'child' },
  { id: 'g1', t: 'loan', deg: 112, r: 3.8, h: 6, lid: B.Thatch, win: [-40, 40], kind: 'guest' },
  { id: 'g2', t: 'loan', deg: 160, r: 3.6, h: 7, lid: B.WillowBark, win: [30], kind: 'guest' },
  { id: 'loanhouse', t: 'loan', deg: -146, r: 5, h: 8, lid: B.Thatch, win: [-80, -25, 25, 80], kind: 'loan' },
];
const middle = (p: Pod) => { const t = tree(p.t), a = rad(p.deg), d = t.R + p.r - 0.8; return { x: t.x + 0.5 + Math.cos(a) * d, z: t.z + 0.5 + Math.sin(a) * d, f: t.f, a }; };
/** Inside a basket house: `out` further from its tree, `side` across. */
export const inPod = (id: string, out = 0, side = 0) => { const p = PODS.find((q) => q.id === id)!, m = middle(p); return { x: m.x + Math.cos(m.a) * out - Math.sin(m.a) * side, z: m.z + Math.sin(m.a) * out + Math.cos(m.a) * side, y: m.f }; };
/** Just outside a basket house's door, on the floor. */
export const atDoor = (id: string) => { const p = PODS.find((q) => q.id === id)!; return onFloor(p.t, p.deg, tree(p.t).R - 2.6); };

/** The foot of the stair, and the landing on the river under the Long Table. Stand heights. */
export const FOOT = { x: -741.5, z: 6884.5, y: 26 };
export const LANDING_STAGE = { x: -714.5, z: 6863.5, y: 17 };
export const PERCH = { x: -722, z: 6850 };
/** Where the horn's mouth opens, on the high floor. */
export const HORN = { ...onFloor('horn', 160, 5.8) };
/** The three saplings with a tag to read (Whose Tree): Teal's, Hob's, Moss's; where you stand to read each. */
export const SAPLINGS = [128, 138, 148].map((d) => onFloor('seed', d, 6));
/** The Hill Works' trial shaft on the far bank (What the Horn Heard): its middle, its edge where the good stake is, and the leaves beside it. */
export const TEST_PIT = { x: -611.5, z: 6888.5, y: 24, edge: { x: -615.8, z: 6888.5, y: 24 }, lip: { x: -616.4, z: 6885.6, y: 24 } };
const SPAN = { x0: -800, x1: -640, z0: 6780, z1: 6942 };
export const inPerch = (x: number, z: number) => x > SPAN.x0 && x < SPAN.x1 && z > SPAN.z0 && z < SPAN.z1;

export function buildPerch(
  ground: (x: number, z: number) => number,
  set: (x: number, y: number, z: number, b: number) => void,
  prop: (p: { t: string; x: number; y: number; z: number; ry?: number; r?: number; h?: number; len?: number; color?: string; lit?: boolean; item?: string; tint?: number }) => void,
): void {
  const at = (x: number, y: number, z: number, b: number) => set(Math.floor(x), Math.round(y), Math.floor(z), b);
  const tube = (x: number, y: number, z: number, r: number, b: number = B.WillowBark) => {
    const R = Math.ceil(r);
    for (let dy = -R; dy <= R; dy++) for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) if (dx * dx + dy * dy + dz * dz <= r * r + 0.25) set(Math.floor(x + dx), Math.floor(y + dy), Math.floor(z + dz), b);
  };
  const disc = (cx: number, cz: number, R: number, f: (x: number, z: number, d: number, a: number) => void) => {
    for (let z = Math.floor(cz - R - 1); z <= cz + R + 1; z++) for (let x = Math.floor(cx - R - 1); x <= cx + R + 1; x++) { const dx = x + 0.5 - cx, dz = z + 0.5 - cz, d = Math.hypot(dx, dz); if (d <= R) f(x, z, d, Math.atan2(dz, dx)); }
  };

  // ---- The trees: trunk, roots, the limbs that carry the crown, and the crown
  const crown = (cx: number, cy: number, cz: number, rh: number, rv: number, seed: number, low: number) => {
    const R = Math.ceil(rh), V = Math.ceil(rv);
    for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) {
      let under = Infinity;
      for (let dy = -V; dy <= V; dy++) {
        const d = (dx * dx + dz * dz) / (rh * rh) + (dy * dy) / (rv * rv), edge = 1 + (hash2(dx * 3 + dy, dz * 7 + seed, 7401) - 0.5) * 0.3;
        if (d >= edge || d < 0.5) continue; // (hollow in the middle, where nobody will ever see)
        set(Math.floor(cx) + dx, Math.floor(cy) + dy, Math.floor(cz) + dz, B.WillowLeaves); under = Math.min(under, cy + dy);
      }
      // the long strands, hanging, longest at the skirts
      const h = hash2(dx + seed * 31, dz, 7402), e = Math.hypot(dx, dz) / rh;
      if (under < Infinity && h > 0.62 && e > 0.55) { const len = 3 + Math.floor(h * 13 * e); for (let k = 1; k <= len; k++) if (under - k > low) set(Math.floor(cx) + dx, Math.floor(under - k), Math.floor(cz) + dz, B.WillowLeaves); }
    }
  };
  TREES.forEach((t, n) => {
    const g = Math.min(ground(t.x, t.z), ground(t.x - 5, t.z), ground(t.x + 5, t.z), ground(t.x, t.z - 5), ground(t.x, t.z + 5));
    // the crown first, so everything that's lived in is cut out of it afterwards
    const low = t.f + 9;
    crown(t.x, t.top, t.z, 15, 6.5, n * 7 + 1, low);
    for (let k = 0; k < 3; k++) { const a = n * 1.3 + (k * Math.PI * 2) / 3, d = 9 + ((n + k) % 3) * 1.5; crown(t.x + Math.cos(a) * d, t.top - 3 - k * 1.5, t.z + Math.sin(a) * d, 9 + ((n * k) % 3), 4.5, n * 7 + k + 2, low); }
    for (let y = g - 4; y <= t.top; y++) {
      const up = (y - g) / (t.top - g), flare = t.id === 'stair' ? 0 : Math.max(0, g + 6 - y) * 0.42, r = t.r * (1 - 0.45 * up * up) + flare;
      disc(t.x + 0.5, t.z + 0.5, r + 0.3, (x, z, d) => { if (d <= r + (hash2(x * 5 + y, z * 3, 7403) - 0.5) * 0.5) set(x, y, z, B.WillowBark); });
    }
    for (let k = 0; k < 8; k++) { // roots
      if (t.id === 'stair') break;
      const a = (k / 8) * Math.PI * 2 + hash2(k, n, 7404) * 0.7, len = 5 + Math.floor(hash2(k, n, 7405) * 6);
      for (let s = 1; s <= len; s++) { const x = t.x + 0.5 + Math.cos(a + s * 0.03) * (t.r + s), z = t.z + 0.5 + Math.sin(a + s * 0.03) * (t.r + s), gy = ground(Math.floor(x), Math.floor(z)); if (gy < 17) break; for (let y = gy - 2; y < gy + Math.max(0, 2 - s * 0.35); y++) at(x, y, z, B.WillowBark); }
    }
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + n, from = t.f + 14 + (k % 3) * 2; for (let s = 0; s <= 11; s++) tube(t.x + 0.5 + Math.cos(a) * (3 + s), from + s * 0.75, t.z + 0.5 + Math.sin(a) * (3 + s), 1.2 - s * 0.05); }
  });

  // ---- The floors: grown out of the trunk on a spread of limbs, a woven rail round the edge
  for (const t of TREES) {
    disc(t.x + 0.5, t.z + 0.5, t.R + 0.4, (x, z, d, a) => {
      if (d < t.r - 0.6) return;
      for (let y = t.f; y < t.f + 7; y++) if (d > t.r + 0.4) set(x, y, z, B.Air);
      const seam = Math.abs(((a / (Math.PI * 2)) * 14 + d * 0.12) % 1) < 0.1 && d > t.r + 2;
      set(x, t.f - 1, z, seam ? B.WillowBark : B.WornBough);
      if (d > t.R - 0.6) { set(x, t.f, z, B.Wicker); set(x, t.f - 2, z, B.WillowBark); }
      // what carries it: limbs under the floor, thick at the trunk
      const rib = Math.abs(((a / (Math.PI * 2)) * 9 + 9) % 1 - 0.5) < 0.13 + 1 / (d + 3);
      if (rib) for (let k = 2; k < 2 + Math.max(1, (t.R - d) * 0.75); k++) set(x, t.f - k, z, B.WillowBark);
    });
  }

  // ---- The walks: a limb from each tree, trained along until it met the other, worn flat on top and woven up the sides
  for (const [p, q, bow] of WALKS) {
    const s = tree(p), e = tree(q), dx = e.x - s.x, dz = e.z - s.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, t0 = (s.R - 1.5) / L, t1 = 1 - (e.R - 1.5) / L;
    const line = (k: number) => { const u = (k - t0) / (t1 - t0), b = Math.sin(Math.PI * Math.min(1, Math.max(0, u))) * bow, yy = s.f + (e.f - s.f) * Math.min(1, Math.max(0, u)); return { x: s.x + 0.5 + dx * k - uz * b, z: s.z + 0.5 + dz * k + ux * b, y: Math.round(yy) }; };
    const steps = Math.ceil(L * (t1 - t0) * 3), top = new Map<string, number>(), side = new Map<string, number>();
    for (let i = 0; i <= steps; i++) {
      const c = line(t0 + (t1 - t0) * (i / steps));
      tube(c.x, c.y - 3, c.z, 1.3);
      for (let w = -2.6; w <= 2.6; w += 0.4) { const x = Math.floor(c.x - uz * w), z = Math.floor(c.z + ux * w), k = x + ',' + z; if (Math.abs(w) <= 1.7) { if (!top.has(k)) top.set(k, c.y); } else if (!side.has(k)) side.set(k, c.y); }
    }
    const onDeck = (x: number, z: number) => [s, e].some((t) => Math.hypot(x + 0.5 - t.x - 0.5, z + 0.5 - t.z - 0.5) < t.R - 0.6);
    for (const [k, y] of side) if (!top.has(k)) { const [x, z] = k.split(',').map(Number); if (onDeck(x, z)) continue; set(x, y - 1, z, B.WillowBark); set(x, y, z, B.Wicker); set(x, y + 1, z, hash2(x, z, 7406) > 0.9 ? B.WillowLeaves : B.Air); for (let h = 2; h < 5; h++) set(x, y + h, z, B.Air); }
    for (const [k, y] of top) { const [x, z] = k.split(',').map(Number); set(x, y - 1, z, B.WornBough); set(x, y - 2, z, B.WillowBark); for (let h = 0; h < 5; h++) set(x, y + h, z, B.Air); }
  }

  // ---- Lamps: a cap on a stub of limb, set in the woven side every so often along the walks and round the floors
  const lamp = (x: number, z: number, y: number, lit: boolean) => { at(x, y, z, B.WillowBark); at(x, y + 1, z, B.CapGlow); prop({ t: 'glow', x: Math.floor(x) + 0.5, y: y + 1.5, z: Math.floor(z) + 0.5, r: 5, color: '#b8f0c0', lit }); };
  WALKS.forEach(([p, q, bow], n) => {
    const s = tree(p), e = tree(q), dx = e.x - s.x, dz = e.z - s.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, a = s.R / L, b = 1 - e.R / L, many = Math.max(1, Math.round((L * (b - a)) / 9));
    for (let k = 0; k < many; k++) { const u = (k + 0.5) / many, t = a + (b - a) * u, o = Math.sin(Math.PI * u) * bow, side = (k + n) % 2 ? 2.2 : -2.2; lamp(s.x + 0.5 + dx * t - uz * (o + side), s.z + 0.5 + dz * t + ux * (o + side), Math.round(s.f + (e.f - s.f) * ((t * L - s.R + 1.5) / (L - s.R - e.R + 3))), true); }
  });
  for (const t of TREES) for (let k = 0; k < 3; k++) {
    let a = 40 + k * 120 + t.x; // (moved along till it's clear of a door or a walk)
    const busy = [...PODS.filter((p) => p.t === t.id).map((p) => p.deg), ...WALKS.flatMap(([p, q]) => (p === t.id || q === t.id ? [(Math.atan2(tree(p === t.id ? q : p).z - t.z, tree(p === t.id ? q : p).x - t.x) * 180) / Math.PI] : []))];
    for (let i = 0; i < 20 && busy.some((b) => Math.abs((((a - b) % 360) + 540) % 360 - 180) < 24); i++) a += 8;
    const q = onFloor(t.id, a, t.R - 0.2); lamp(q.x, q.z, t.f, k === 0);
  }

  // ---- The way up: one turn round the Stair Tree, from the foot to a gap in its floor
  {
    const t = tree('stair'), g = FOOT.y, rise = t.f - g, from = rad(90), turn = Math.PI * 2 * 0.94, inner = t.r + 0.5, outer = t.r + 4;
    disc(t.x + 0.5, t.z + 0.5, outer + 1, (x, z, d, a) => {
      if (d < inner) return;
      let th = a - from; while (th < 0) th += Math.PI * 2; while (th >= Math.PI * 2) th -= Math.PI * 2;
      if (th > turn) { if (d <= outer) for (let y = ground(x, z); y < g + 5; y++) set(x, y, z, B.Air); return; }
      const y = g + Math.min(rise, Math.ceil((th / turn) * rise)), rail = d > outer;
      for (let h = 0; h < 5; h++) if (!(rail && y + h >= t.f - 1)) set(x, y + h, z, B.Air);
      if (rail) { if (y < t.f - 1) { set(x, y - 1, z, B.WillowBark); set(x, y, z, B.Wicker); } else set(x, t.f, z, B.Air); if (y + 4 >= t.f - 1 && y < t.f - 1) set(x, t.f, z, B.Wicker); return; }
      set(x, y - 1, z, B.WornBough); set(x, y - 2, z, B.WillowBark);
      if (y + 4 >= t.f - 1 && y < t.f) for (let h = y; h < t.f + 4; h++) set(x, h, z, B.Air);
    });
    // (a caught edge: the well's near end, so nobody walks off the floor onto the stair's head)
    for (const [a, id] of [[82, 'glow'], [100, 'glow']] as const) { const p = { x: t.x + 0.5 + Math.cos(rad(a)) * 9.4, z: t.z + 0.5 + Math.sin(rad(a)) * 9.4 }; const y = ground(Math.floor(p.x), Math.floor(p.z)); at(p.x, y, p.z, B.WillowBark); at(p.x, y + 1, p.z, B.CapGlow); prop({ t: id, x: p.x, y: y + 1, z: p.z, r: 4, color: '#a8e8b0', lit: true }); }
  }

  // ---- The path in, from the end of the west road to the foot of the stair, and on to the river
  const path = (pts: [number, number][], w: number) => {
    for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az); for (let s = 0; s <= L; s += 0.4) for (let o = -w; o <= w; o += 0.5) { const x = Math.floor(ax + ((bx - ax) * s) / L - ((bz - az) / L) * o), z = Math.floor(az + ((bz - az) * s) / L + ((bx - ax) / L) * o), y = ground(x, z); if (y > 17) set(x, y - 1, z, hash2(x, z, 7407) < 0.92 ? B.Path : B.MossyCobble); } }
  };
  path([[-745, 6938], [-738, 6920], [-746, 6902], [-741.5, 6886]], 1.6);
  path([[-740, 6890], [-728, 6888], [-719, 6879]], 1.1);
  for (const [x, z] of [[-749, 6928], [-734, 6912], [-750, 6898]]) { const y = ground(x, z); set(x, y, z, B.WillowBark); set(x, y + 1, z, B.CapGlow); prop({ t: 'glow', x: x + 0.5, y: y + 1, z: z + 0.5, r: 4, color: '#a8e8b0', lit: true }); }

  // ---- The landing: roots trained down the bank for a stair, and a floor on the water
  for (let k = 0; k <= 9; k++) for (let x = -720; x <= -718; x++) { const z = 6877 - k, y = 26 - k; for (let h = 0; h < 14; h++) set(x, y + h, z, B.Air); set(x, y - 1, z, B.WornBough); for (let h = 2; h < 5; h++) set(x, y - h, z, B.WillowBark); }
  for (let z = 6858; z <= 6867; z++) for (let x = -720; x <= -710; x++) {
    const round = Math.hypot((x + 715) / 5.6, (z - 6862.5) / 5.2); if (round > 1.02) continue;
    for (let h = 0; h < 14; h++) set(x, 17 + h, z, B.Air);
    set(x, 16, z, B.WornBough); if ((x + z) % 4 === 0) for (let y = 8; y < 16; y++) set(x, y, z, B.WillowBark);
  }
  prop({ t: 'boat', x: -707.6, y: 16, z: 6861, ry: Math.PI / 2 }); prop({ t: 'boat', x: -707.4, y: 16, z: 6867.5, ry: Math.PI / 2 + 0.2 });
  prop({ t: 'glow', x: -718.5, y: 18, z: 6860.5, r: 4, color: '#a8e8b0', lit: true }); set(-719, 17, 6860, B.WillowBark); set(-719, 18, 6860, B.CapGlow);

  // ---- The basket houses
  for (const p of PODS) {
    const t = tree(p.t), m = middle(p), f = t.f, ca = Math.cos(m.a), sa = Math.sin(m.a), seed = Math.floor(p.r * 100 + p.deg);
    const bot = f - 3, top = f + p.h, mid = f + p.h * 0.32;
    for (let y = bot; y <= top; y++) {
      const v = y < mid ? (mid - y) / (mid - bot + 0.6) : (y - mid) / (top - mid + 0.4), rr = p.r * Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.3)));
      disc(m.x, m.z, rr + 0.35, (x, z, d) => {
        const inside = d < rr - 0.75 && y < top - 0.5 && y >= f;
        if (inside) { set(x, y, z, B.Air); return; }
        if (y === f - 1) { set(x, y, z, B.WornBough); return; }
        if (y < f - 1 && d < rr - 0.9) return;
        set(x, y, z, y > f + p.h * 0.62 ? (p.lid === B.WillowLeaves && hash2(x, z + y, 7408) < 0.35 ? B.Wicker : p.lid) : B.Wicker);
      });
    }
    // the door, facing its tree: two high and a hand over, and the sill joined to the floor
    for (let o = -p.r - 2.4; o <= -p.r + 1.6; o += 0.4) for (let w = -0.8; w <= 0.8; w += 0.4) { const x = Math.floor(m.x + ca * o - sa * w), z = Math.floor(m.z + sa * o + ca * w); set(x, f - 1, z, B.WornBough); for (let h = 0; h < 3; h++) set(x, f + h, z, B.Air); }
    // the windows: a gap in the weave, at the height of somebody sitting
    for (const w of p.win) { const a = m.a + rad(w); for (let o = p.r - 1.6; o <= p.r + 0.6; o += 0.4) at(m.x + Math.cos(a) * o, f + 1, m.z + Math.sin(a) * o, B.Air); }
    // what it hangs by: a limb out from the trunk, and three plaited withies down to the lid
    const over = top + 5; for (let s = 0; s <= 1; s += 0.03) tube(t.x + 0.5 + (m.x - t.x - 0.5) * s, over + 1 + Math.sin(s * Math.PI) * 1.4, t.z + 0.5 + (m.z - t.z - 0.5) * s, 1.25 - s * 0.45);
    for (let y = top; y <= over + 1; y++) at(m.x, y, m.z, B.Wicker);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + seed; if (hash2(k, seed, 7409) > 0.45) for (let y = 0; y < 2 + hash2(k, seed, 7410) * 4; y++) at(m.x + Math.cos(a) * (p.r - 0.2), f - 3 - y, m.z + Math.sin(a) * (p.r - 0.2), B.WillowLeaves); }

    // ---- inside
    const furn = (item: string, out: number, side: number, turn = 0, tint?: number) => { const q = { x: m.x + ca * out - sa * side, z: m.z + sa * out + ca * side }; prop({ t: 'furn', item, x: q.x, y: f, z: q.z, ry: -m.a - Math.PI / 2 + rad(turn), tint }); };
    prop({ t: 'glow', x: m.x, y: f + Math.min(3, p.h - 3), z: m.z, r: 3.4, color: p.kind === 'lamps' ? '#9af0c8' : '#ffdf9a' });
    const s = p.r * 0.5;
    switch (p.kind) {
      case 'home': furn('bed', s * 0.7, 0.4, 90); furn('rug', 0, 0); furn('stool', -s * 0.5, s); break;
      case 'pair': furn('bed', s * 0.8, 0, 90); furn('chest', 0, -s * 1.05); furn('stool', 0, s); break;
      case 'old': furn('bed', s, 0.6, 90); furn('f_armchair', 0.2, -s * 1.1, 60); furn('f_plant', -0.4, s * 1.2); furn('rug', -0.4, 0); break;
      case 'child': furn('bed', s * 0.8, 0.5, 90); furn('f_cradle', 0, -s); furn('rug', -0.4, 0); break;
      case 'guest': furn('bed', s * 0.8, 0, 90, 1); furn('chest', -0.2, s); break;
      case 'kitchen': furn('hearth', p.r - 1.9, 0, 180); furn('shelves', 0.4, -s * 1.3, 90); furn('barrel', 0.4, s * 1.35); furn('barrel', 1.5, s * 1.15); prop({ t: 'smoke', x: m.x, y: top + 1, z: m.z }); break;
      case 'lamps': furn('desk', p.r - 2.2, 0, 180); furn('shelves', 0, -s * 1.35, 90); furn('shelves', 0, s * 1.35, -90); break;
      case 'seeds': for (const w of [-1, 1]) { furn('shelves', 0.6, w * s * 1.35, w * -90); furn('crate', -1.2, w * s * 1.2); } furn('table', 1.4, 0); break;
      case 'horn': furn('bed', s, 0.4, 90); furn('desk', -0.2, -s, 90); break;
      case 'loan': furn('counter', 1.2, 0, 180); furn('shelves', p.r - 1.7, 0, 180); furn('stool', -0.8, s); furn('stool', -0.8, -s); break;
      case 'mender': furn('f_spinning', 0.6, s, 20); furn('table', 1.2, -0.6); furn('chest', -0.4, -s * 1.2); break;
      case 'nets': furn('bed', s * 0.7, 0.4, 90); furn('crate', 0, -s); break;
    }
  }

  // ---- The Long Table: one limb, coming out of the trunk by the stair side and going all but once round it, with benches
  {
    const t = tree('table');
    for (let a = 130; a <= 440; a += 1.5) { const d = 8.2 + Math.sin(rad(a * 3)) * 0.25; for (const w of [-0.55, 0.35]) { const q = onFloor('table', a, d + w); at(q.x, t.f, q.z, B.WornBough); } }
    for (let a = 137; a <= 434; a += 15) for (const d of [6.3, 10.2]) { const gap = [14, 236, 112, 308, 184].some((w) => Math.abs((((a - w) % 360) + 540) % 360 - 180) < 12); if (gap && d > 9) continue; const q = onFloor('table', a, d); prop({ t: 'bench', x: q.x, y: t.f, z: q.z, ry: -rad(a) + Math.PI / 2 }); }
    // (where the walks and the houses come onto the floor, the table's grown up and over: a way through)
    for (const w of [14, 236, 112, 308, 184]) for (let o = 7; o <= 9.6; o += 0.4) for (let k = -7; k <= 7; k += 1.5) { const q = onFloor('table', w + k, o); at(q.x, t.f, q.z, B.Air); }
    for (const a of [40, 160, 275]) { const q = onFloor('table', a, 8.1); prop({ t: 'glow', x: q.x, y: t.f + 1.4, z: q.z, r: 4, color: '#ffdf9a', lit: a === 160 }); }
  }
  // ---- The Lampwrights: shelves of dead log with the caps growing on them, dim to bright by age
  {
    const t = tree('lamps');
    for (const [a, n] of [[-20, 3], [30, 3], [105, 4], [140, 4], [225, 3]] as const) for (let k = 0; k < n; k++) for (const d of [7, 7.9]) { const q = onFloor('lamps', a + k * 6, d); at(q.x, t.f, q.z, B.OakLog); if (hash2(a + k, d * 10, 7411) > 0.35) at(q.x, t.f + 1, q.z, B.CapGlow); }
    for (const a of [32, 120, 230]) { const q = onFloor('lamps', a, 7.4); prop({ t: 'glow', x: q.x, y: t.f + 1.5, z: q.z, r: 5, color: '#9af0c8', lit: true }); }
    const c = onFloor('lamps', 80, 6); prop({ t: 'motes', x: c.x, y: t.f + 1, z: c.z, r: 6, h: 5, color: '#b0ffd8' });
  }
  // ---- The Seed House: beds of leaf mould, and a sapling for everyone alive who was born here
  {
    const t = tree('seed');
    for (const [a0, a1] of [[-75, -5], [45, 82], [122, 152], [192, 232]]) for (let a = a0; a <= a1; a += 5) for (const d of [7, 8]) { const q = onFloor('seed', a, d); at(q.x, t.f - 1, q.z, B.Loam); const h = hash2(a, d, 7412); if (h > 0.55) { at(q.x, t.f, q.z, h > 0.8 ? B.WillowBark : B.WillowLeaves); if (h > 0.8) at(q.x, t.f + 1, q.z, B.WillowLeaves); if (h > 0.93) at(q.x, t.f + 2, q.z, B.WillowLeaves); } }
    const q = onFloor('seed', 160, 6); prop({ t: 'glow', x: q.x, y: t.f + 2, z: q.z, r: 5, color: '#ffdf9a', lit: true });
  }
  // (the three with tags you can read: Teal's tall one with Hob's name on it, Hob's poor one with Teal's, and Moss's)
  [1, 4, 2].forEach((h, i) => { const q = onFloor('seed', 128 + i * 10, 7.6), k = i === 0 ? 1 : i === 1 ? 4 : 2; at(q.x, tree('seed').f - 1, q.z, B.Loam); for (let y = 0; y < 5; y++) at(q.x, tree('seed').f + y, q.z, y < k - 1 ? B.WillowBark : y === k - 1 ? B.WillowLeaves : B.Air); void h; });

  // ---- The Horn: a hollow limb that comes up through the floor from the roots, and opens like a lily
  {
    const t = tree('horn');
    // (a slim throat, and then five petals: the lip runs out and up between the notches)
    [1.2, 1.2, 1.35, 2.0, 2.8, 3.4].forEach((r, i) => { const y = t.f - 1 + i; disc(HORN.x, HORN.z, r + 0.5, (x, z, d) => { const petal = Math.cos(Math.atan2(z + 0.5 - HORN.z, x + 0.5 - HORN.x) * 5); if (i === 0 || (d > r - 0.6 && (i < 4 || petal > (i === 4 ? -0.35 : 0.6)))) set(x, y, z, i === 3 ? B.CarvedBark : B.WillowBark); else if (d <= r - 0.6) set(x, y, z, B.Air); }); });
    for (let s = 0; s <= 1; s += 0.02) tube(HORN.x + (t.x - HORN.x) * s, t.f - 3 - s * 14, HORN.z + (t.z - HORN.z) * s, 1.3);
    prop({ t: 'glow', x: HORN.x, y: t.f + 2, z: HORN.z, r: 4, color: '#a8e8b0', lit: true });
    for (const a of [100, 130, 200, 230, 270]) { const q = onFloor('horn', a, 7.2); prop({ t: 'bench', x: q.x, y: t.f, z: q.z, ry: -rad(a) + Math.PI / 2 }); }
  }
  // ---- The Baskets: washing, a bench, and a swing somebody's father put up
  {
    const t = tree('baskets'), q = onFloor('baskets', -74, 7.4); prop({ t: 'washLine', x: q.x, y: t.f, z: q.z, ry: 0.3, len: 4 });
    for (const a of [30, 205]) { const s = onFloor('baskets', a, 6.4); prop({ t: 'bench', x: s.x, y: t.f, z: s.z, ry: -rad(a) + Math.PI / 2 }); }
    const l = onFloor('baskets', 85, 6.2); prop({ t: 'glow', x: l.x, y: t.f + 2, z: l.z, r: 5, color: '#ffdf9a', lit: true });
  }
  // ---- The Loan: three stalls that open one day in ten, and a board that says which
  {
    const t = tree('loan');
    for (const [a, c] of [[5, '#6a8a4a'], [78, '#a8763a'], [250, '#4a6a7a']] as const) { const q = onFloor('loan', a, 7.6); prop({ t: 'stall', x: q.x, y: t.f, z: q.z, ry: -rad(a) - Math.PI / 2, color: c }); }
    const n = onFloor('loan', 18, 9); prop({ t: 'notice', x: n.x, y: t.f, z: n.z, ry: -rad(18) - Math.PI / 2 });
    for (const [a, d, k] of [[92, 8.6, 'crate'], [262, 8.8, 'barrel'], [200, 6.2, 'crate']] as const) { const q = onFloor('loan', a, d); prop({ t: k, x: q.x, y: t.f, z: q.z, ry: a }); }
    const l = onFloor('loan', 30, 6); prop({ t: 'glow', x: l.x, y: t.f + 2.4, z: l.z, r: 5, color: '#ffdf9a', lit: true });
  }
  // ---- The trial shaft, on the far bank: square, propped on three sides and fallen in on the fourth, a red stake at each corner
  {
    const X = Math.floor(TEST_PIT.x), Z = Math.floor(TEST_PIT.z), g = TEST_PIT.y;
    // (trodden bare round the works in a ragged ring, grass coming back at its edge)
    for (let dz = -8; dz <= 8; dz++) for (let dx = -9; dx <= 8; dx++) { const out = Math.hypot((dx + 0.5) / 8, dz / 7) + Math.sin(Math.atan2(dz, dx) * 3 + 1) * 0.08 + (hash2(X + dx, Z + dz, 7413) - 0.5) * 0.14; if (out > 1.04) continue; set(X + dx, g - 1, Z + dz, out > 0.84 ? B.Grass : Math.sin(dx * 0.8 + 1) + Math.cos(dz * 0.7) > 0.5 ? B.Loam : B.Dirt); for (let y = g; y < g + 6; y++) set(X + dx, y, Z + dz, B.Air); for (let y = ground(X + dx, Z + dz) - 1; y < g - 1; y++) set(X + dx, y, Z + dz, B.Dirt); }
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) for (let y = g - 12; y < g; y++) { const wall = Math.abs(dx) === 2 || Math.abs(dz) === 2, fell = dx > 0 && y < g - 12 + (dx + 2) * 2 + dz; set(X + dx, y, Z + dz, wall ? (dx === 2 ? B.Dirt : y % 3 === 0 ? B.Timber : B.Dirt) : fell ? B.Dirt : B.Air); }
    // (a kerb of planks round it, so nobody walks into it by accident: a hand's height, gapped where the side went)
    for (let d = -3; d <= 3; d++) for (const [dx, dz] of [[d, -3], [d, 3], [-3, d]]) set(X + dx, g, Z + dz, B.DarkPlanks);
    for (const [dx, dz] of [[-3, -3], [-3, 3], [3, -3], [3, 3]]) for (let y = g; y < g + (dx > 0 ? 1 : 3); y++) set(X + dx, y, Z + dz, B.Timber);
    for (let dz = -3; dz <= 3; dz++) for (let dx = 3; dx <= 6; dx++) if (Math.hypot(dx - 5, dz) < 2.6) set(X + dx, g, Z + dz, B.Dirt);
    prop({ t: 'crate', x: X - 5.5, y: g, z: Z + 4.5, ry: 0.4 }); prop({ t: 'barrel', x: X - 4.2, y: g, z: Z + 5.2 }); prop({ t: 'tent', x: X + 0.5, y: g, z: Z - 5.4, ry: 0.2 });
    prop({ t: 'rope', x: X - 3.4, y: g + 1.7, z: Z + 3.4, len: 2, h: -0.8, r: 0.1 });
  }
  // light in the air under the crowns, and over the river
  for (const [x, y, z] of [[-722, 50, 6850], [-690, 52, 6836], [-752, 50, 6838], [-706, 20, 6850]]) prop({ t: 'motes', x, y, z, r: 14, h: 10, color: '#e8ffc0' });
}
