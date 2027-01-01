import * as THREE from 'three';
import { box, cyl, flat, gableWall, mat4, type Batcher, type PropMaterials } from './props';
import { roofApex, roofOverhang, roofRise } from './roofShape';
import { addGableVolume } from './roofVolumes';
import { paintCanvasTexture, type RoofSkin } from './textures';
import { snowRoof } from './snow';
import { dressHood, dressRoof, frostOn, iceRoof, model } from './frostProps';
import { coldCountry } from './weather';
import { regionAt } from './terrain';

// The roofs of houses, and what's under them at the ends. One gable in four colours did for the first towns; a land
// is told by its roofs, so there are more now: ends clipped back, hipped all round, a barn's double pitch; straw, reed,
// oak shakes, stone slates and turf; roped down against the wind, or under a foot of snow. world/vernacular.ts says
// which country builds which way.

export type RoofShape = 'gable' | 'halfhip' | 'hip' | 'gambrel';
export type RoofCover = 'snow' | 'roped' | 'moss';
/** What a gable end is filled with: plaster and timbers, plain plaster, or the wall's own stuff. */
export type GableSkin = 'timber' | 'plain' | 'boards' | 'tar' | 'logs' | 'granite' | 'lime' | 'brick';
export type RoofMat = 'red' | 'blue' | 'thatch' | 'slate' | 'copper' | RoofSkin;

export interface HouseRoof {
  /** Centre of the wall plate (top of the walls). */
  x: number; y: number; z: number;
  /** Length along the ridge and width across it, in blocks. */
  len: number; span: number;
  /** 0 when the ridge runs along world X, PI/2 along world Z. */
  ry: number;
  mat: RoofMat;
  /** Dormers on one slope: +1 or -1 picks the slope (local +Z or -Z), 0 for none. */
  dormers?: number;
  /** Plain gable ends, no timbers: a stone house (Morrow's). */
  plain?: boolean;
  /** Only the roof: no gable ends, no attic (an open shelter). */
  open?: boolean;
  shape?: RoofShape;
  cover?: RoofCover;
  skin?: GableSkin;
  /** How steep, against the usual (1): a chimney has to be told too (roofShape.roofRise). */
  pitch?: number;
  /** A tall gable of its own on one slope, over the front: +1 or -1, and how far along the ridge (-0.5 to 0.5 of its length). */
  cross?: number;
  crossAt?: number;
  /** What stands on the ridge's ends: carved beasts, or a turned finial. */
  finial?: 'beast' | 'spike';
}

/** What a builder can say about a roof beyond its size and covering. */
export type RoofLook = Pick<HouseRoof, 'shape' | 'cover' | 'skin' | 'pitch' | 'cross' | 'crossAt' | 'finial'>;

export const isThatch = (m: RoofMat | undefined): boolean => m === 'thatch' || m === 'reed' || m === 'oldthatch';

const skins = new Map<string, THREE.MeshLambertMaterial>();
type Tex = Parameters<typeof paintCanvasTexture>[0];
/** A roof's own material: its texture, with the weather painted on by vertex colour. */
function skin(kind: Tex, double = false): THREE.MeshLambertMaterial {
  const k = kind + (double ? '2' : '');
  let m = skins.get(k);
  if (!m) skins.set(k, (m = snowRoof(new THREE.MeshLambertMaterial({ map: paintCanvasTexture(kind), vertexColors: true, side: double ? THREE.DoubleSide : THREE.FrontSide }))));
  return m;
}
const TEX: Record<RoofMat, Tex> = {
  red: 'roofRed', blue: 'roofBlue', slate: 'roofSlate', copper: 'roofCopper', thatch: 'thatch',
  russet: 'russet', stonetile: 'stonetile', shingle: 'shingle', reed: 'reed', oldthatch: 'oldthatch', turf: 'turf', snow: 'snow',
};
export const roofSkin = (m: RoofMat | undefined): THREE.MeshLambertMaterial => skin(TEX[m ?? 'red']);

function rng(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

/** One slope from the eave's edge (z = -S) to the ridge (z = 0): [z, y] points, and what the ends do. */
interface Profile { pts: [number, number][]; S: number; L: number; apex: number; /** The height the ends start to slope back at, and how far back they get. */ hipY: number; run: number }

function profile(len: number, span: number, rise: number, ov: number, upturn: number, shape: RoofShape): Profile {
  const S = span / 2 + ov, L = len / 2 + ov, slope = rise / (span / 2), apex = slope * S;
  const hipY = shape === 'hip' ? upturn * 0.9 : shape === 'halfhip' ? apex * 0.52 : Infinity;
  const run = shape === 'hip' ? Math.min(L - 0.5, S * 0.92) : shape === 'halfhip' ? Math.min(L * 0.55, ((apex - apex * 0.52) / slope) * 0.8) : 0;
  const at = (t: number): number => {
    const e = Math.max(0, 1 - t * 2.2), up = upturn * e * e;
    if (shape !== 'gambrel') return apex * t + up;
    return (t < 0.42 ? (t / 0.42) * 0.7 : 0.7 + ((t - 0.42) / 0.58) * 0.3) * apex + up;
  };
  const ts = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => i / 7);
  if (shape === 'gambrel') ts.push(0.42);
  if (hipY < apex && shape === 'halfhip') { let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (at(m) < hipY) lo = m; else hi = m; } ts.push(lo); }
  ts.sort((a, b) => a - b);
  return { pts: ts.map((t) => [-S + t * S, at(t)]), S, L, apex, hipY, run };
}
/** How far the end of the roof has come in at height y. */
const inset = (p: Profile, y: number): number => (y <= p.hipY ? 0 : Math.min(1, (y - p.hipY) / Math.max(0.01, p.apex - p.hipY)) * p.run);

class Mesher {
  pos: number[] = []; uv: number[] = []; col: number[] = [];
  /** A quad wound a, b, c, d (seen from its front, anticlockwise), its own UVs and a brightness for each corner. */
  quad(a: number[], b: number[], c: number[], d: number[], ua: number[], ub: number[], uc: number[], ud: number[], k: number[] = [1, 1, 1, 1], tint: number[] = [1, 1, 1]): void {
    const P = [a, b, c, a, c, d], U = [ua, ub, uc, ua, uc, ud], K = [k[0], k[1], k[2], k[0], k[2], k[3]];
    for (let i = 0; i < 6; i++) { this.pos.push(P[i][0], P[i][1], P[i][2]); this.uv.push(U[i][0], U[i][1]); this.col.push(K[i] * tint[0], K[i] * tint[1], K[i] * tint[2]); }
  }
  geo(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeVertexNormals();
    return g;
  }
}

/** The covering itself: both slopes, top and underside, the gable edges, the eaves, and the ends where they slope back. */
function covering(p: Profile, thick: number, tint: number[] = [1, 1, 1], flatTone = false): THREE.BufferGeometry {
  const m = new Mesher(), n = p.pts.length - 1;
  for (const side of [-1, 1]) {
    let v0 = 0;
    for (let i = 0; i < n; i++) {
      const [z0, y0] = p.pts[i], [z1, y1] = p.pts[i + 1], v1 = v0 + Math.hypot(z1 - z0, y1 - y0);
      const x0 = p.L - inset(p, y0), x1 = p.L - inset(p, y1), a = z0 * side, b = z1 * side;
      // (the eaves dark with wet, the ridge bleached)
      const w = (t: number) => (flatTone ? 1 : 0.8 + 0.24 * t), k0 = w(i / n), k1 = w((i + 1) / n);
      const quad = (y0: number, y1: number, down: boolean) => {
        const A = [-x0, y0, a], B = [x0, y0, a], C = [x1, y1, b], D = [-x1, y1, b];
        const UA = [-x0, v0], UB = [x0, v0], UC = [x1, v1], UD = [-x1, v1], K = down ? [0.55, 0.55, 0.55, 0.55] : [k0, k0, k1, k1];
        if ((side < 0) === down) m.quad(A, D, C, B, UA, UD, UC, UB, [K[0], K[3], K[2], K[1]], tint); else m.quad(A, B, C, D, UA, UB, UC, UD, K, tint);
      };
      quad(y0, y1, false);
      quad(y0 - thick, y1 - thick, true);
      if (inset(p, y1) <= 0) for (const s of [-1, 1]) {
        const e = s * p.L, A = [e, y0 - thick, a], B = [e, y0, a], C = [e, y1, b], D = [e, y1 - thick, b], sg = v1 - v0;
        if (s * side < 0) m.quad(A, D, C, B, [0, 0], [sg, 0], [sg, thick], [0, thick], [0.8, 0.8, 0.9, 0.9], tint);
        else m.quad(A, B, C, D, [0, 0], [0, thick], [sg, thick], [sg, 0], [0.8, 0.9, 0.9, 0.8], tint);
      }
      v0 = v1;
    }
    const [ze, ye] = p.pts[0], z = ze * side, A = [-p.L, ye - thick, z], B = [p.L, ye - thick, z], C = [p.L, ye, z], D = [-p.L, ye, z];
    if (side < 0) m.quad(A, B, C, D, [0, 0], [p.L * 2, 0], [p.L * 2, thick], [0, thick], [0.75, 0.75, 0.8, 0.8], tint);
    else m.quad(A, D, C, B, [0, 0], [0, thick], [p.L * 2, thick], [p.L * 2, 0], [0.75, 0.8, 0.8, 0.75], tint);
  }
  // The ends, where they slope back: strips from where they start to the ridge's end
  if (p.run > 0) for (const s of [-1, 1]) {
    let v0 = 0;
    for (let i = 0; i < n; i++) {
      const [z0, y0] = p.pts[i], [z1, y1] = p.pts[i + 1];
      if (y1 <= p.hipY + 1e-4) continue;
      const x0 = s * (p.L - inset(p, y0)), x1 = s * (p.L - inset(p, y1)), v1 = v0 + Math.hypot(x1 - x0, y1 - y0);
      for (const down of [false, true]) {
        const o = down ? thick : 0, A = [x0, y0 - o, z0], B = [x0, y0 - o, -z0], C = [x1, y1 - o, -z1], D = [x1, y1 - o, z1], K = down ? [0.55, 0.55, 0.55, 0.55] : [0.82, 0.82, 0.92, 0.92];
        if ((s < 0) !== down) m.quad(A, B, C, D, [z0, v0], [-z0, v0], [-z1, v1], [z1, v1], K, tint); else m.quad(A, D, C, B, [z0, v0], [z1, v1], [-z1, v1], [-z0, v0], [K[0], K[3], K[2], K[1]], tint);
      }
      v0 = v1;
    }
    const first = p.pts.find(([, y]) => y >= p.hipY - 1e-3) ?? p.pts[0], x = s * p.L, y = first[1], z = first[0];
    const A = [x, y - thick, z], B = [x, y - thick, -z], C = [x, y, -z], D = [x, y, z];
    if (s < 0) m.quad(A, B, C, D, [0, 0], [-2 * z, 0], [-2 * z, thick], [0, thick], [0.75, 0.75, 0.8, 0.8], tint); else m.quad(A, D, C, B, [0, 0], [0, thick], [-2 * z, thick], [-2 * z, 0], [0.75, 0.8, 0.8, 0.75], tint);
  }
  return m.geo();
}

/** Something lying on the slopes (snow, moss, the ridge's own thatch): from t0(u) up to the ridge, lifted, its edges rounded down to the roof. */
function blanket(p: Profile, lift: number, low: (u: number, side: number) => number, o: { cols?: number; high?: number; lump?: (u: number, t: number) => number; ends?: number; tint?: number[]; edge?: number } = {}): THREE.BufferGeometry {
  const m = new Mesher(), cols = o.cols ?? Math.max(4, Math.ceil(p.L * 1.5)), rows = 5, top = o.high ?? 1, ends = o.ends ?? 0.12;
  const yAt = (t: number) => { const z = -p.S + t * p.S; for (let i = 1; i < p.pts.length; i++) if (z <= p.pts[i][0] + 1e-6) { const [za, ya] = p.pts[i - 1], [zb, yb] = p.pts[i]; return ya + ((yb - ya) * (z - za)) / Math.max(1e-6, zb - za); } return p.apex; };
  for (const side of [-1, 1]) {
    const P: number[][][] = [], K: number[][] = [];
    for (let c = 0; c <= cols; c++) {
      const u = (c / cols) * 2 - 1, t0 = Math.min(top - 0.05, low(u, side)), row: number[][] = [], kr: number[] = [];
      for (let r = 0; r <= rows; r++) {
        const f = r === 0 ? 0 : r === 1 ? 0.12 : 0.12 + ((r - 1) / (rows - 1)) * 0.88, t = t0 + (top - t0) * f, y = yAt(t), half = p.L - inset(p, y) - ends;
        const rim = c === 0 || c === cols, h = (r === 0 || (o.high !== undefined && r === rows) ? 0.015 : lift * (1 + (o.lump?.(u, t) ?? 0))) * (rim ? 0.25 : 1);
        // (rounded over the ridge, not a knife edge)
        const cap = r === rows && o.high === undefined ? -0.07 : 0;
        row.push([u * half, y + h * 1.25 + cap, (-p.S + t * p.S) * side]);
        kr.push(r === 0 ? o.edge ?? 0.8 : 0.93 + 0.07 * f);
      }
      P.push(row); K.push(kr);
    }
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
      const A = P[c][r], B = P[c + 1][r], C = P[c + 1][r + 1], D = P[c][r + 1], k = [K[c][r], K[c + 1][r], K[c + 1][r + 1], K[c][r + 1]];
      const ua = [A[0], A[2]], ub = [B[0], B[2]], uc = [C[0], C[2]], ud = [D[0], D[2]];
      if (side < 0) m.quad(A, B, C, D, ua, ub, uc, ud, k, o.tint); else m.quad(A, D, C, B, ua, ud, uc, ub, [k[0], k[3], k[2], k[1]], o.tint);
    }
  }
  return m.geo();
}

/** Moss coming up from the eaves in tongues: one thin skin on the slopes, as high at each place as grow says (0 to 1 of a third of the slope). */
function creeping(p: Profile, grow: (u: number, side: number) => number): THREE.BufferGeometry {
  const m = new Mesher(), cols = Math.ceil(p.L * 5);
  const yAt = (t: number) => { const z = -p.S + t * p.S; for (let i = 1; i < p.pts.length; i++) if (z <= p.pts[i][0] + 1e-6) { const [za, ya] = p.pts[i - 1], [zb, yb] = p.pts[i]; return ya + ((yb - ya) * (z - za)) / Math.max(1e-6, zb - za); } return p.apex; };
  for (const side of [-1, 1]) for (let c = 0; c < cols; c++) {
    const u = ((c + 0.5) / cols) * 2 - 1, g = Math.round(grow(u, side) * 8) / 8; if (g <= 0) continue;
    for (let k = 0; k < g * 8; k++) {
      const t0 = k * 0.05, t1 = t0 + 0.05, x0 = -p.L + (c / cols) * p.L * 2, x1 = x0 + (p.L * 2) / cols, y1 = yAt(t1); if (Math.max(Math.abs(x0), Math.abs(x1)) > p.L - inset(p, y1) - 0.05) continue;
      const v = (t: number, x: number) => [x, yAt(t) + 0.045, (-p.S + t * p.S) * side], s = 0.8 + (((c * 7 + k * 13) % 5) / 5) * 0.4, K = [s, s, s, s], U = (tt: number, xx: number) => [xx * 0.5, tt * p.S * 0.7];
      if (side < 0) m.quad(v(t0, x0), v(t0, x1), v(t1, x1), v(t1, x0), U(t0, x0), U(t0, x1), U(t1, x1), U(t1, x0), K); else m.quad(v(t0, x0), v(t1, x0), v(t1, x1), v(t0, x1), U(t0, x0), U(t1, x0), U(t1, x1), U(t0, x1), K);
    }
  }
  return m.geo();
}

/** The wall under the roof at each end, and the attic between: the roof's own line brought down by `drop`, cut off where the ends slope back. */
function atticShape(p: Profile, span: number, drop: number): THREE.Shape {
  const cut = Math.min(p.apex, p.hipY) - drop, half = span / 2, pts: [number, number][] = [[-half, 0]];
  const at = (z: number) => { for (let i = 1; i < p.pts.length; i++) if (z <= p.pts[i][0] + 1e-6) { const [za, ya] = p.pts[i - 1], [zb, yb] = p.pts[i]; return ya + ((yb - ya) * (z - za)) / Math.max(1e-6, zb - za); } return p.apex; };
  const left: [number, number][] = [[-half, Math.max(0.05, Math.min(cut, at(-half) - drop))]];
  for (const [z, y] of p.pts) if (z > -half + 0.02 && z < -0.02 && y - drop < cut) left.push([z, Math.max(0.05, y - drop)]);
  if (cut < p.apex - drop - 1e-3) { let lo = -half, hi = 0; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (at(m) - drop < cut) lo = m; else hi = m; } left.push([lo, Math.max(0.05, cut)]); } else left.push([0, p.apex - drop]);
  pts.push(...left, ...left.filter(([z]) => z < -1e-3).reverse().map(([z, y]) => [-z, y] as [number, number]), [half, 0]);
  const s = new THREE.Shape();
  pts.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
  s.closePath();
  return s;
}

/**
 * The hood over a house's front door: one slope of the house's own tiles off the wall, boards under it, two brackets.
 * (x, y, z) is on the wall's face, ry the way the door looks. It was a whole house roof made two and a half blocks long,
 * attic, gable walls and all, half of it inside the wall, and its faces fought for the same planes (owner 2026-12-26:
 * "z fighting ... under the roof of the porch things"). Every face here has a plane to itself.
 */
export function addDoorHood(batch: Batcher, M: PropMaterials, d: { x: number; y: number; z: number; ry: number; mat: RoofMat }): void {
  const base = mat4(d.x, d.y, d.z, d.ry), soft = isThatch(d.mat) || d.mat === 'turf', thick = soft ? 0.2 : 0.11, W = 1.2;
  const put = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, rx = 0) => batch.add(g, mat, new THREE.Matrix4().multiplyMatrices(base, mat4(x, y, z, 0, rx, 0)));
  // (out from the wall, and how high: steep at the wall, kicked out at the eave)
  const line: [number, number][] = [[-0.12, 0.72], [0.42, 0.36], [0.98, 0.12]];
  const slab = (w: number, top: number, th: number, z1: number): THREE.BufferGeometry => {
    const m = new Mesher(), P = line.map(([z, y], i) => [i === line.length - 1 ? z1 : z, y - top] as [number, number]); let v = 0;
    for (let i = 1; i < P.length; i++) {
      const [za, ya] = P[i - 1], [zb, yb] = P[i], l = Math.hypot(zb - za, yb - ya), k0 = 1.02 - v * 0.12, k1 = 1.02 - (v + l) * 0.12;
      m.quad([-w, yb, zb], [w, yb, zb], [w, ya, za], [-w, ya, za], [-w, -v - l], [w, -v - l], [w, -v], [-w, -v], [k1, k1, k0, k0]);
      m.quad([-w, ya - th, za], [w, ya - th, za], [w, yb - th, zb], [-w, yb - th, zb], [-w, v], [w, v], [w, v + l], [-w, v + l], [0.6, 0.6, 0.6, 0.6]);
      m.quad([w, yb - th, zb], [w, ya - th, za], [w, ya, za], [w, yb, zb], [0, 0], [l, 0], [l, th], [0, th], [0.85, 0.85, 0.85, 0.85]);
      m.quad([-w, ya - th, za], [-w, yb - th, zb], [-w, yb, zb], [-w, ya, za], [0, 0], [l, 0], [l, th], [0, th], [0.85, 0.85, 0.85, 0.85]);
      v += l;
    }
    const [ze, ye] = P[P.length - 1]; m.quad([-w, ye - th, ze], [w, ye - th, ze], [w, ye, ze], [-w, ye, ze], [0, 0], [w * 2, 0], [w * 2, th], [0, th], [0.8, 0.8, 0.8, 0.8]);
    return m.geo();
  };
  put(slab(W, 0, thick, 0.98), roofSkin(d.mat), 0, 0, 0);
  put(slab(W - 0.07, thick + 0.012, 0.055, 0.9), M.darkWood, 0, 0, 0);
  put(box(W * 2 - 0.02, 0.09, 0.1), M.darkWood, 0, 0.71, 0.025);
  for (const s of [-1, 1]) {
    // The bracket: a post on the wall, an arm under the boards, a brace between
    const x = s * (W - 0.24), arm = 0.12 - thick - 0.067 - 0.035;
    put(box(0.11, 0.86, 0.1), M.darkWood, x, arm - 0.33, 0.025);
    put(box(0.095, 0.09, 0.8), M.darkWood, x, arm - 0.03, 0.46);
    put(box(0.07, 0.07, 0.82), M.darkWood, x, arm - 0.33, 0.36, -0.86);
  }
  // The Frostfair's lights along its edge
  const seed = Math.abs(Math.round(d.x * 7.13 + d.z * 13.7)) + 1;
  if (frostOn()) batch.addGroup(model((q) => dressHood(q, W, 0.08 - thick, 1.0, seed)), base);
}

/**
 * Where a house roof stands (world/roofVolumes.ts): solid to the camera, and a roof over the room below. A hipped end
 * takes some off its length. Every roof in the plan is noted before the land is built, so the walls under it know.
 */
export function noteHouseRoof(r: Pick<HouseRoof, 'x' | 'y' | 'z' | 'len' | 'span' | 'ry' | 'mat' | 'shape' | 'pitch'>): void {
  const thatch = isThatch(r.mat), soft = thatch || r.mat === 'turf';
  addGableVolume(r.x, r.y, r.z, r.len - (r.shape === 'hip' ? r.span * 0.35 : 0), r.span, roofRise(r.span) * (r.pitch ?? 1), roofOverhang(thatch), r.ry, soft ? 0.55 : 0.62, soft ? 0 : 0.42);
}

/**
 * A finished house roof: the covering, a dark trim that shows along the eaves and up the gables, a ridge, the gable
 * ends in the wall's own stuff with an attic light, dormers, a tall front gable, and what the weather has laid on it.
 * Proportions come from roofShape.ts so voxel chimneys meet the same roofline.
 */
export function addHouseRoof(batch: Batcher, M: PropMaterials, r: HouseRoof): void {
  const { len, span } = r, thatch = isThatch(r.mat), turf = r.mat === 'turf', soft = thatch || turf;
  const shape = r.shape ?? 'gable', rise = roofRise(span) * (r.pitch ?? 1), ov = roofOverhang(thatch), apex = roofApex(span, rise, ov);
  const seed = Math.abs(Math.round(r.x * 7.13 + r.z * 13.7)) + 1, R = rng(seed);
  const base = mat4(r.x, r.y, r.z, r.ry);
  const put = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0) =>
    batch.add(geo, mat, new THREE.Matrix4().multiplyMatrices(base, mat4(x, y, z, ry, rx, rz)));
  const small = len < 5 || span < 4; // (a lychgate, a hood over a door)
  noteHouseRoof(r);

  // No two alike: each a little lighter or darker, warmer or greener, than the next
  const k = 0.9 + R() * 0.18, warm = (R() - 0.5) * 0.08, tint = small ? [1, 1, 1] : [k * (1 + warm), k, k * (1 - warm)];
  const cloth = roofSkin(r.mat), up = soft ? 0 : 0.42, P = profile(len, span, rise, ov, up, shape), thick = thatch ? 0.55 : turf ? 0.42 : 0.3;
  put(covering(P, thick, tint), cloth, 0, 0, 0);
  const ridgeL = (P.L - P.run) * 2;
  if (thatch) {
    // A rolled ridge, and under it the thatcher's own signature: a saddle of straw cut in points or scallops
    put(cyl(0.34, 0.34, ridgeL + 0.1, 8), cloth, 0, apex - 0.12, 0, 0, 0, Math.PI / 2);
    if (!small) {
      const n = Math.max(4, Math.round(ridgeL / 0.9)), deep = R() < 0.5;
      put(blanket(P, 0.09, (u) => { const s = ((u + 1) / 2) * n, f = s - Math.floor(s); return 0.72 + (deep ? Math.abs(f - 0.5) * 0.2 : Math.sin(f * Math.PI) * -0.07 + 0.05); }, { cols: n * 4, ends: 0.02, tint: tint.map((v) => v * 0.86), edge: 0.55 }), cloth, 0, 0, 0);
      for (const side of [-1, 1]) { const t = 0.86; put(cyl(0.035, 0.035, ridgeL - 0.3, 4), M.rope, 0, apex * t + 0.2, side * P.S * (1 - t), 0, 0, Math.PI / 2); }
    }
  } else if (turf) {
    // Birch bark under it, a log along each eave to hold it on, grass gone long at the ridge
    for (const side of [-1, 1]) put(cyl(0.17, 0.17, P.L * 2 + 0.3, 6), M.bark, 0, 0.08, side * (P.S + 0.02), 0, 0, Math.PI / 2);
    put(blanket(P, 0.2, () => 0.06, { lump: (u, t) => Math.sin(u * 9 + seed) * Math.cos(t * 7 + seed) * 0.7, tint }), cloth, 0, 0, 0);
    for (let i = 0; i < len * 3; i++) { const t = 0.1 + R() * 0.85, x = (R() * 2 - 1) * (P.L - 0.3 - inset(P, apex * t)), side = R() < 0.5 ? -1 : 1, h = 0.18 + R() * 0.3; put(box(0.05, h, 0.05), flat(R() < 0.5 ? '#86a850' : '#a8bc60'), x, apex * t + 0.2 + h / 2, side * P.S * (1 - t), R() * 3, (R() - 0.5) * 0.5); }
    for (let i = 0; i < len * 0.7; i++) { const t = 0.15 + R() * 0.8, x = (R() * 2 - 1) * (P.L - 0.4), side = R() < 0.5 ? -1 : 1; put(box(0.13, 0.1, 0.13), flat(['#f4eeda', '#ecc94e', '#d99ac0'][Math.floor(R() * 3)]), x, apex * t + 0.42, side * P.S * (1 - t)); }
  } else {
    // Dark trim: the same roof a touch longer, wider and lower, so only its edges show
    const grow = 0.08, T = profile(len + grow * 2, span, rise, ov + grow, up, shape);
    put(covering(T, 0.46, [1, 1, 1], true), M.darkWood, 0, -(grow * rise) / (span / 2) - 0.06, 0);
    if (small || r.mat === 'shingle') put(box(ridgeL + 0.25, 0.28, 0.36), M.darkWood, 0, apex + 0.04, 0);
    else {
      // Ridge tiles, lapped, and down the hips the same
      put(box(ridgeL + 0.2, 0.2, 0.42), cloth, 0, apex + 0.03, 0);
      for (let i = 0; i < Math.floor(ridgeL / 0.9); i++) put(box(0.16, 0.24, 0.48), cloth, -ridgeL / 2 + 0.45 + i * 0.9, apex + 0.06, 0);
    }
    if (P.run > 0) for (const s of [-1, 1]) for (const side of [-1, 1]) {
      const y0 = Math.max(P.hipY, up), t0 = Math.min(0.98, y0 / apex), a = new THREE.Vector3(s * P.L, y0, side * P.S * (1 - t0)), b = new THREE.Vector3(s * (P.L - P.run), apex, 0);
      const g = box(0.26, 0.2, a.distanceTo(b)), q = new THREE.Matrix4().lookAt(a, b, new THREE.Vector3(0, 1, 0));
      g.applyMatrix4(q); const mid = a.add(b).multiplyScalar(0.5); put(g, small ? M.darkWood : cloth, mid.x, mid.y + 0.06, mid.z);
    }
  }
  if (r.open) return;

  // Close the attic, so there's no slit between the walls and the eaves to look up into the rooms through
  const drop = Math.max(0.58, thick + 0.03), gskin: GableSkin = r.skin ?? (r.plain ? 'plain' : 'timber');
  // The Frostfair's lights along the eaves, and icicles (world/frostProps.ts)
  if (frostOn() && !r.open) batch.addGroup(model((q) => dressRoof(q, { L: P.L, S: P.S, up, apex: P.apex, thick, hipped: P.run > 0, seed, small })), base);
  else if (!small && coldCountry(regionAt(r.x, r.z).a)) batch.addGroup(model((q) => iceRoof(q, { L: P.L, S: P.S, up, thick, seed, small })), base);
  const solid = gskin === 'boards' ? M.wood : gskin === 'plain' || gskin === 'timber' ? M.plaster : skin(gskin === 'tar' ? 'tar' : gskin === 'logs' ? 'logs' : gskin === 'granite' ? 'granite' : gskin === 'brick' ? 'brick' : 'lime');
  const extrude = (s: THREE.Shape, depth: number) => { const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); g.translate(0, 0, -depth / 2); return g; };
  put(extrude(atticShape(P, span, drop), len - 0.04), M.darkWood, 0, -0.03, 0, Math.PI / 2);
  if (shape !== 'hip') {
    const end = extrude(atticShape(P, span, drop - 0.26), 0.9), gh = Math.min(apex, P.hipY) - 0.25, timber = gskin === 'timber';
    for (const s of [-1, 1]) {
      put(end, solid, s * (len / 2 - 0.45), 0, 0, Math.PI / 2);
      const fx = s * (len / 2 + 0.03), light = gh > (shape === 'halfhip' ? 1.5 : 2.2);
      if (timber) {
        put(box(0.12, 0.24, span + 0.03), M.darkWood, fx, 0.12, 0); // (a hair past the wall's corners: flush, the two flickered)
        if (shape === 'gable') put(box(0.12, gh * 0.82, 0.22), M.darkWood, fx, gh * 0.41, 0);
        else for (const z of [-0.95, 0.95]) put(box(0.12, gh * 0.8, 0.2), M.darkWood, fx, gh * 0.4, z);
        const bz = span * 0.3, by = Math.min(gh * 0.6, roofRise(span) * 0.42), bl = Math.hypot(bz * 0.8, by), ang = Math.atan2(bz * 0.8, by);
        for (const side of [-1, 1]) put(box(0.12, bl, 0.18), M.darkWood, fx, by / 2 + 0.12, side * (shape === 'gable' ? bz * 0.42 : bz * 0.95), 0, -side * ang);
      } else if (gskin === 'boards' || gskin === 'tar') { for (let z = -span / 2 + 0.7; z < span / 2 - 0.3; z += 0.8) { const h = Math.min(gh, (span / 2 - Math.abs(z)) * (rise / (span / 2))) + 0.1; if (h > 0.35) put(box(0.08, h, 0.09), M.darkWood, fx - s * 0.01, h / 2, z); } put(box(0.14, 0.2, span), M.darkWood, fx, 0.1, 0); }
      else if (gskin === 'logs') put(box(0.3, 0.3, span + 0.5), M.bark, fx - s * 0.06, 0.05, 0);
      if (light) {
        const z = timber && shape === 'gable' ? span * 0.17 : 0, y = shape === 'halfhip' ? gh * 0.5 : gh * 0.55;
        put(box(0.1, 0.7, shape === 'halfhip' ? 0.9 : 0.5), M.glow, fx + s * 0.01, y, z);
        put(box(0.14, 0.07, shape === 'halfhip' ? 1.1 : 0.7), M.darkWood, fx + s * 0.02, y - 0.38, z);
        if (shape === 'halfhip') put(box(0.14, 0.7, 0.06), M.darkWood, fx + s * 0.02, y, 0);
      }
    }
  }

  const back = (depth: number, w: number, rs: number, h: number, x: number, front: number, d: number, o = 0.3) => {
    // A little gabled roof running back from a front into the slope
    const q = profile(depth + 0.4, w, rs, o, soft ? 0 : 0.18, 'gable');
    put(covering(q, soft ? 0.3 : 0.2, tint), cloth, x, h, front - (d * (depth - 0.4)) / 2, Math.PI / 2);
    put(box(q.L * 2 + 0.05, 0.14, 0.24), soft ? cloth : M.darkWood, x, h + q.apex + 0.02, front - (d * (depth - 0.4)) / 2, Math.PI / 2);
    return q.apex;
  };
  // A tall gable over the front, on the wall line: two lights, its own barge boards
  const cx = r.cross ? (r.crossAt ?? 0) * len : 0, cw = Math.min(4.4, len * 0.44);
  if (r.cross && !small) {
    const d = Math.sign(r.cross), front = d * (span / 2 + 0.02), h = 1.5, rs = cw * 0.52, depth = span * 0.5;
    put(box(cw, h + 0.4, depth), solid, cx, h / 2 - 0.2, front - (d * depth) / 2 + d * 0.1);
    put(gableWall(cw, rs, 0.3), solid, cx, h, front - d * 0.05);
    back(depth, cw, rs, h, cx, front + d * 0.35, d, 0.35);
    for (const s of [-0.62, 0.62]) { put(box(0.8, 0.95, 0.1), M.glow, cx + s, 0.85, front + d * 0.12); put(box(0.08, 0.95, 0.14), M.darkWood, cx + s, 0.85, front + d * 0.13); put(box(0.8, 0.07, 0.14), M.darkWood, cx + s, 0.88, front + d * 0.13); }
    put(box(2.3, 0.14, 0.24), M.darkWood, cx, 0.32, front + d * 0.16);
    if (gskin === 'timber') {
      put(box(cw, 0.18, 0.14), M.darkWood, cx, h, front + d * 0.12); put(box(0.18, rs * 0.85, 0.14), M.darkWood, cx, h + rs * 0.42, front + d * 0.12);
      for (const s of [-1, 1]) { put(box(0.18, h, 0.14), M.darkWood, cx + s * (cw / 2 - 0.09), h / 2, front + d * 0.12); put(box(0.14, cw * 0.36, 0.12), M.darkWood, cx + s * cw * 0.2, h + rs * 0.3, front + d * 0.12, 0, 0, s * 0.8); }
    } else put(cyl(0.3, 0.3, 0.1, 8), M.glow, cx, h + rs * 0.4, front + d * 0.12, 0, Math.PI / 2);
  }

  // Dormers: a cheek with a lit window under its own small gable, or, on a boarded or stone house, under a lifted flap of roof
  const n = r.dormers && shape !== 'gambrel' ? (len >= 10 ? 2 : len >= 6 ? 1 : 0) : 0, d = Math.sign(r.dormers ?? 0), flap = !thatch && gskin !== 'timber' && gskin !== 'plain';
  for (let i = 0; i < n; i++) {
    let dx = n === 1 ? 0 : (i === 0 ? -1 : 1) * len * 0.24;
    if (r.cross) { if (n === 1) dx = -Math.sign(cx || 1) * len * 0.27; if (Math.abs(dx - cx) < cw / 2 + 1.1) continue; }
    const front = d * (span / 2 - (thatch ? 0.45 : 0.1)), depth = 2.3, h = thatch ? 1.7 : 1.8;
    if (P.run > 0 && Math.abs(dx) > P.L - P.run * 0.75 - 0.6) continue;
    put(box(1.9, h, depth), solid, dx, h / 2, front - (d * depth) / 2);
    put(box(0.9, 0.95, 0.1), M.glow, dx, h * 0.55, front + d * 0.03);
    put(box(0.07, 0.95, 0.12), M.darkWood, dx, h * 0.55, front + d * 0.05); put(box(0.9, 0.07, 0.12), M.darkWood, dx, h * 0.55, front + d * 0.05);
    put(box(1.1, 0.12, 0.16), M.darkWood, dx, h * 0.55 - 0.53, front + d * 0.06);
    if (flap) { const g = box(2.5, 0.2, depth + 0.9); put(g, cloth, dx, h + 0.24, front - d * (depth / 2 - 0.35), 0, d * 0.2); continue; }
    back(depth, 2.3, 1.0, h, dx, front, d); put(gableWall(2.1, 1.0, 0.2), solid, dx, h, front - d * 0.05);
  }

  if (r.finial) for (const s of [-1, 1]) {
    const x = s * (ridgeL / 2);
    if (r.finial === 'spike') { put(cyl(0.1, 0.16, 0.4, 6), M.iron, x - s * 0.2, apex + 0.3, 0); put(cyl(0.01, 0.07, 0.8, 5), M.iron, x - s * 0.2, apex + 0.85, 0); continue; }
    // A beast's head reared up off the ridge end: neck, jaw, ears, tongue
    const W = M.darkWood, seg = (l: number, w: number, px: number, py: number, a: number) => put(box(l, w, 0.26), W, x + s * px, apex + py, 0, 0, 0, s * a);
    seg(1.0, 0.36, 0.25, 0.3, 0.7); seg(0.9, 0.32, 0.72, 0.95, 1.15); seg(0.85, 0.34, 1.15, 1.42, 0.12); seg(0.6, 0.12, 1.2, 1.14, -0.12);
    seg(0.35, 0.12, 0.72, 1.62, 1.9); put(box(0.12, 0.12, 0.3), M.glow, x + s * 1.02, apex + 1.52, 0); put(box(0.45, 0.05, 0.1), M.clothRed, x + s * 1.5, apex + 1.24, 0, 0, 0, s * 0.25);
  }

  if (r.cover === 'snow') {
    // A foot of it, slid back unevenly from the eaves, and icicles under
    const a = R() * 6, b = R() * 6;
    put(blanket(P, 0.3, (u, side) => 0.05 + Math.max(0, Math.sin(u * 5 + a * side) * 0.09 + Math.sin(u * 13 + b) * 0.05), { lump: (u, t) => Math.sin(u * 6 + b) * Math.sin(t * 5 + a) * 0.3, edge: 0.9 }), skin('snow'), 0, 0, 0);
    if (!small) for (const side of [-1, 1]) for (let x = -P.L + 0.4; x < P.L - 0.3; x += 0.35 + R() * 0.9) { const h = 0.18 + R() * R() * 0.75; put(cyl(0.055, 0.004, h, 4), flat('#d6ecf8', { transparent: true, opacity: 0.86 }), x, P.pts[0][1] - thick - h / 2 + 0.03, side * (P.S - 0.05)); }
  } else if (r.cover === 'roped' && !small) {
    // Netted down against the gales: ropes over the ridge every pace, two along, and a stone tied to the end of each
    const seg = (z0: number, y0: number, z1: number, y1: number, x: number) => put(box(0.075, 0.075, Math.hypot(z1 - z0, y1 - y0) + 0.05), M.rope, x, (y0 + y1) / 2 + 0.06, (z0 + z1) / 2, 0, -Math.atan2(y1 - y0, z1 - z0));
    const cols = Math.max(3, Math.round(len / 1.5)), reach = P.L - Math.max(0.4, P.run * 0.55);
    for (let i = 0; i <= cols; i++) { const x = -reach + (2 * reach * i) / cols; for (const side of [-1, 1]) { const y1 = Math.min(apex, P.hipY + Math.max(0, P.run ? ((P.L - Math.abs(x)) / P.run) * (apex - P.hipY) : apex)), t1 = Math.min(1, P.run ? y1 / apex : 1); seg(side * P.S, 0.02, side * P.S * (1 - t1), apex * t1, x); const h = 0.25 + R() * 0.3; put(box(0.05, h, 0.05), M.rope, x, -0.35 - h / 2, side * (P.S + 0.03)); put(box(0.3, 0.26, 0.26), M.cobble, x, -0.45 - h, side * (P.S + 0.03), R() * 3); } }
    for (const t of [0.3, 0.62]) for (const side of [-1, 1]) put(box((P.L - inset(P, apex * t)) * 2 - 0.1, 0.075, 0.075), M.rope, 0, apex * t + 0.07, side * P.S * (1 - t));
  } else if (r.cover === 'moss' && !small) {
    const a = R() * 9, b = R() * 9, creep = (u: number, side: number) => Math.max(0, Math.sin(u * 4.3 + a * side) * 0.5 + Math.sin(u * 11 + b) * 0.32 + Math.sin(u * 23 + a) * 0.18);
    put(creeping(P, creep), roofSkin('turf'), 0, 0, 0);
  }
}
