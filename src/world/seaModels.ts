import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LIGHT } from './light';
import { SWELL, SWELL_GLSL } from './swell';
import { NET_GLSL } from './deep';

// The shapes of what lives under the water (December 2026): fish as rounded bodies with their own markings and fins,
// the big swimmers, and what grows on the bed. Every one is a single small geometry with its colours in it, drawn for
// all of its kind at once. How a part moves is baked in too (aMove): a fish bends from the shoulder back, a ray beats
// its wings, weed leans with the swell; the material does the moving.

type Geo = THREE.BufferGeometry;
export type Paint = (x: number, up: number, z: number) => string; // up: -1 belly .. 1 back
const _c = new THREE.Color();
const rng = (seed: number) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

/** One shape, coloured, with how much each point of it moves. */
function finish(g0: Geo, paint: (x: number, y: number, z: number) => string, move: (x: number, y: number, z: number) => [number, number] = () => [0, 0], shade = 0): Geo {
  const g = g0.index ? g0.toNonIndexed() : g0;
  for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
  g.computeVertexNormals();
  const p = g.getAttribute('position'), n = p.count, col = new Float32Array(n * 3), mv = new Float32Array(n * 2), nor = g.getAttribute('normal');
  for (let i = 0; i < n; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    _c.set(paint(x, y, z)); if (shade) _c.multiplyScalar(1 - shade * (0.5 - nor.getY(i) * 0.5));
    col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b;
    const m = move(x, y, z); mv[i * 2] = m[0]; mv[i * 2 + 1] = m[1];
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aMove', new THREE.BufferAttribute(mv, 2));
  return g;
}
const join = (list: Geo[]): Geo => { const g = mergeGeometries(list, false)!; for (const p of list) p.dispose(); return g; };

/** A ring of the body: how far along, how high its middle, half its width and half its height. */
type Ring = [z: number, y: number, w: number, h: number];
type Move = (x: number, y: number, z: number) => [number, number];

/** A body drawn through its rings, nose to tail or tail to nose, and closed at both ends. */
function loft(rings: Ring[], paint: Paint, move: Move, sides = 8): Geo {
  const pos: number[] = [], up: number[] = [];
  const at = (r: Ring, k: number): [number, number, number, number] => { const a = (k / sides) * Math.PI * 2 + Math.PI / sides, s = Math.sin(a), c = Math.cos(a); return [s * r[2], r[1] + c * r[3], r[0], c]; };
  const tri = (a: number[], b: number[], c: number[]) => { for (const v of [a, b, c]) { pos.push(v[0], v[1], v[2]); up.push(v[3]); } };
  // (wound so that the outside is the side you see: it was the other way about, and every fish in the sea was drawn from
  // the inside, its near flank gone and its far one showing through: owner 2026-12-26)
  const nose = rings[0][0] > rings[rings.length - 1][0], face = (a: number[], b: number[], c: number[]) => (nose ? tri(a, b, c) : tri(a, c, b));
  for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < sides; k++) {
    const a = at(rings[i], k), b = at(rings[i], k + 1), c = at(rings[i + 1], k), d = at(rings[i + 1], k + 1);
    face(a, b, c); face(b, d, c);
  }
  for (const [r, lead] of [[rings[0], true], [rings[rings.length - 1], false]] as const) { const mid = [0, r[1], r[0], 0]; for (let k = 0; k < sides; k++) { const a = at(r, k), b = at(r, k + 1); if (lead) face(mid, b, a); else face(mid, a, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  let i = 0;
  return finish(g, (x, _y, z) => paint(x, up[i++], z), move);
}
/** A fin: a flat shape seen from both sides. pts in order round it. */
function fin(pts: [number, number, number][], colour: string | Paint, move: Move): Geo {
  const pos: number[] = [];
  for (let i = 1; i < pts.length - 1; i++) { pos.push(...pts[0], ...pts[i], ...pts[i + 1]); pos.push(...pts[0], ...pts[i + 1], ...pts[i]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return finish(g, typeof colour === 'string' ? () => colour : colour, move);
}
function ball(r: number, x: number, y: number, z: number, colour: string, move: Move): Geo { const g = new THREE.OctahedronGeometry(r, 1); g.translate(x, y, z); return finish(g, () => colour, move); }

// ------------------------------------------------------------------ Fish

export interface FishLook { long: number; tall: number; wide: number; paint: Paint; fin: string; tail?: 'fork' | 'fan'; dorsal?: number; nose?: number }
/** A fish of this build, nose toward +z, its middle at nought. */
export function fishGeo(f: FishLook): Geo {
  const L = f.long, H = f.tall / 2, W = f.wide / 2, move: Move = (_x, _y, z) => { const k = Math.max(0, 0.32 - z / L); return [k * k * L * 0.34, 0]; };
  const n = f.nose ?? 0.3;
  const body = loft([[L * 0.5, 0, W * 0.08, H * 0.08], [L * 0.42, 0, W * 0.55, H * n * 1.35], [L * 0.27, 0, W * 0.95, H * 0.8], [L * 0.08, 0, W, H], [L * -0.12, 0, W * 0.8, H * 0.82], [L * -0.27, 0, W * 0.42, H * 0.42], [L * -0.35, 0, W * 0.2, H * 0.24]],
    (x, up, z) => f.paint(x, up, z / L), move);
  const d = f.dorsal ?? 0.55, T = Math.max(H * 0.95, L * 0.17), fork = f.tail !== 'fan';
  return join([
    body,
    fin([[0, H * 0.72, L * 0.2], [0, H * (0.95 + d), L * 0.04], [0, H * (0.75 + d * 0.8), -L * 0.14], [0, H * 0.4, -L * 0.25]], f.fin, move),
    fin([[0, -H * 0.8, -L * 0.02], [0, -H * (0.8 + d * 0.8), -L * 0.14], [0, -H * 0.36, -L * 0.26]], f.fin, move),
    fork ? fin([[0, 0, -L * 0.33], [0, T, -L * 0.52], [0, T * 0.22, -L * 0.42], [0, -T * 0.22, -L * 0.42], [0, -T, -L * 0.52]], f.fin, move)
      : fin([[0, H * 0.2, -L * 0.33], [0, T * 0.75, -L * 0.48], [0, 0, -L * 0.52], [0, -T * 0.75, -L * 0.48], [0, -H * 0.2, -L * 0.33]], f.fin, move),
    fin([[W * 0.9, -H * 0.1, L * 0.2], [W * 2.1, -H * 0.4, L * 0.05], [W * 0.9, -H * 0.4, L * 0.08]], f.fin, move), fin([[-W * 0.9, -H * 0.1, L * 0.2], [-W * 2.1, -H * 0.4, L * 0.05], [-W * 0.9, -H * 0.4, L * 0.08]], f.fin, move),
    ball(Math.max(0.012, H * 0.17), W * 0.62, H * 0.18, L * 0.37, '#14161a', move), ball(Math.max(0.012, H * 0.17), -W * 0.62, H * 0.18, L * 0.37, '#14161a', move),
  ]);
}
const bars = (z: number, w: number) => Math.abs((z * w) % 1) < 0.5;
export interface Fish { look: FishLook; school: [number, number]; pace: number; /** how near the bed it keeps: 0 anywhere, 1 close over it */ low: number }
export const FISH: Record<string, Fish> = {
  // the warm seas
  sergeant: { look: { long: 0.34, tall: 0.24, wide: 0.09, fin: '#5a6a5a', paint: (_x, u, z) => bars(z + 0.52, 6) ? '#1c2230' : u > 0.35 ? '#f2d23a' : '#dfe8e4' }, school: [14, 26], pace: 1.1, low: 0.5 },
  tang: { look: { long: 0.36, tall: 0.27, wide: 0.08, fin: '#f4cf2c', tail: 'fork', paint: (_x, u, z) => z < -0.22 ? '#f4cf2c' : u > 0.55 || (z < 0.1 && Math.abs(u) < 0.2) ? '#10163a' : '#2458d8' }, school: [10, 20], pace: 1.2, low: 0.7 },
  angel: { look: { long: 0.34, tall: 0.38, wide: 0.07, fin: '#f0c02a', dorsal: 1.0, tail: 'fan', paint: (_x, _u, z) => z > 0.27 ? '#f0c02a' : bars(z + 0.6, 4) ? '#22306a' : '#f4e6b0' }, school: [3, 7], pace: 0.6, low: 0.9 },
  parrot: { look: { long: 0.62, tall: 0.26, wide: 0.15, fin: '#f07aa8', tail: 'fan', nose: 0.55, paint: (_x, u, z) => z > 0.34 ? '#f0a03a' : u < -0.5 ? '#f4a8b8' : bars(z * 1.0 + u * 0.12, 11) ? '#1fa89a' : '#2cc4b4' }, school: [3, 6], pace: 0.8, low: 1 },
  anthias: { look: { long: 0.2, tall: 0.09, wide: 0.05, fin: '#ffb04a', paint: (_x, u) => u > 0.2 ? '#ff6a3a' : '#ff9a6a' }, school: [30, 48], pace: 0.9, low: 1 },
  // the temperate seas
  mackerel: { look: { long: 0.5, tall: 0.13, wide: 0.1, fin: '#4a6a72', paint: (_x, u, z) => u > 0.25 ? (bars(z + u * 0.1, 13) ? '#12303a' : '#2f8a8c') : u > -0.2 ? '#a9c4c8' : '#eef4f4' }, school: [22, 40], pace: 2.2, low: 0 },
  bass: { look: { long: 0.7, tall: 0.2, wide: 0.13, fin: '#6a7a82', paint: (_x, u) => u > 0.45 ? '#46586a' : u > -0.2 ? '#a4b4bc' : '#e8eeee' }, school: [4, 9], pace: 1.4, low: 0.4 },
  wrasse: { look: { long: 0.42, tall: 0.16, wide: 0.09, fin: '#d8802a', tail: 'fan', paint: (_x, u, z) => bars(u * 0.5 + z * 0.3, 5) ? '#2a7ab0' : '#d8882e' }, school: [2, 5], pace: 0.7, low: 1 },
  pollack: { look: { long: 0.64, tall: 0.19, wide: 0.12, fin: '#4a5a3a', paint: (_x, u) => u > 0.3 ? '#4f6238' : u > -0.3 ? '#a89a4e' : '#e4e2c4' }, school: [6, 14], pace: 1.2, low: 0.6 },
  // the cold seas
  herring: { look: { long: 0.32, tall: 0.1, wide: 0.06, fin: '#7a8a96', paint: (_x, u) => u > 0.4 ? '#2c4a6a' : u > -0.1 ? '#b8cad4' : '#f2f8fa' }, school: [34, 60], pace: 2.0, low: 0 },
  cod: { look: { long: 0.86, tall: 0.24, wide: 0.17, fin: '#5a5a3e', tail: 'fan', paint: (x, u, z) => u > 0 ? (Math.sin(z * 60 + x * 90 + u * 8) > 0.35 ? '#5a5030' : '#8a7c4a') : '#e2dcc4' }, school: [3, 7], pace: 0.9, low: 1 },
  redfish: { look: { long: 0.4, tall: 0.18, wide: 0.1, fin: '#c83a2a', dorsal: 0.8, tail: 'fan', paint: (_x, u, z) => bars(z, 5) ? '#c8402c' : u < -0.3 ? '#f4c4b0' : '#e2684a' }, school: [4, 9], pace: 0.6, low: 1 },
  // the rivers and lakes
  minnow: { look: { long: 0.16, tall: 0.05, wide: 0.035, fin: '#8a9a6a', paint: (_x, u) => u > 0.3 ? '#5a6a3a' : u > 0 ? '#2e3622' : '#dfe4cc' }, school: [18, 34], pace: 1.3, low: 0.4 },
  perch: { look: { long: 0.36, tall: 0.16, wide: 0.09, fin: '#d8502a', dorsal: 0.9, paint: (_x, u, z) => u < -0.4 ? '#eee6c0' : bars(z + 0.55, 6) ? '#2e4222' : '#8a9a3c' }, school: [5, 11], pace: 0.8, low: 0.6 },
  trout: { look: { long: 0.54, tall: 0.15, wide: 0.1, fin: '#a87a3a', tail: 'fan', paint: (x, u, z) => u < -0.35 ? '#f0e0b0' : Math.sin(z * 74 + x * 40) * Math.cos(u * 9 + z * 31) > 0.55 ? '#a83020' : u > 0.3 ? '#6a5a2a' : '#b89848' }, school: [2, 4], pace: 1.2, low: 0.8 },
  pike: { look: { long: 1.05, tall: 0.18, wide: 0.13, fin: '#7a6a2e', nose: 0.5, dorsal: 0.5, paint: (_x, u, z) => u < -0.45 ? '#e6e2b8' : Math.sin(z * 50) + Math.cos(u * 7 + z * 20) > 0.9 ? '#c8c878' : '#4e6230' }, school: [1, 1], pace: 0.5, low: 0.9 },
};

// ------------------------------------------------------------------ The big swimmers

const swim = (L: number, k = 0.3): Move => (_x, _y, z) => { const t = Math.max(0, 0.25 - z / L); return [t * t * L * k, 0]; };
const porpoise = (L: number, k = 0.24): Move => (_x, _y, z) => { const t = Math.max(0, 0.2 - z / L); return [0, t * t * L * k]; };

export const BIG: Record<string, () => Geo> = {
  shark: () => { const m = swim(2.6), top = '#5d6f7c', fc = '#53646f'; return join([
    loft([[1.32, 0.02, 0.04, 0.03], [1.12, 0.02, 0.16, 0.12], [0.75, 0, 0.26, 0.23], [0.3, 0, 0.3, 0.3], [-0.25, 0, 0.23, 0.24], [-0.75, 0.02, 0.12, 0.13], [-1.12, 0.04, 0.05, 0.07]], (_x, u) => u > -0.15 ? top : '#dfe6e6', m, 9),
    fin([[0, 0.26, 0.28], [0, 0.72, -0.12], [0, 0.6, -0.16], [0, 0.24, -0.18]], fc, m), fin([[0, 0.1, -0.7], [0, 0.24, -0.86], [0, 0.09, -0.88]], fc, m),
    fin([[0, 0.05, -1.02], [0, 0.62, -1.5], [0, 0.5, -1.46], [0, 0.05, -1.22], [0, -0.28, -1.36], [0, -0.02, -1.05]], fc, m),
    fin([[0.24, -0.12, 0.42], [0.95, -0.3, -0.05], [0.86, -0.29, -0.1], [0.24, -0.14, 0.08]], fc, m), fin([[-0.24, -0.12, 0.42], [-0.95, -0.3, -0.05], [-0.86, -0.29, -0.1], [-0.24, -0.14, 0.08]], fc, m),
    ...[-1, 1].flatMap((s) => [ball(0.028, s * 0.17, 0.06, 1.04, '#0c0e10', m), ...[0, 1, 2].map((k) => fin([[s * 0.285, 0.1, 0.58 - k * 0.07], [s * 0.295, -0.1, 0.56 - k * 0.07], [s * 0.285, -0.1, 0.545 - k * 0.07]], '#2e3a42', m))]),
  ]); },
  // A bottlenose: a dark cape over the back that dips under the fin, grey flanks, a pale belly, a short beak with its
  // mouth turned up at the corner, a fin hooked back, and flukes that lie flat
  dolphin: () => { const m = porpoise(2.4, 0.2), cape = '#43566a', side = '#8195a6', pale = '#e9eeee', fc = '#3c4d60'; return join([
    loft([[1.34, -0.075, 0.03, 0.022], [1.26, -0.075, 0.055, 0.04], [1.1, -0.06, 0.075, 0.06], [1.02, -0.035, 0.105, 0.1], [0.95, 0.0, 0.16, 0.165], [0.8, 0.015, 0.215, 0.225], [0.55, 0.01, 0.265, 0.275], [0.2, 0, 0.29, 0.305], [-0.15, 0, 0.265, 0.285], [-0.5, 0.01, 0.195, 0.225], [-0.82, 0.025, 0.115, 0.155], [-1.06, 0.035, 0.055, 0.095], [-1.2, 0.04, 0.035, 0.05]],
      (_x, u, z) => u > 0.42 - Math.max(0, 0.34 - Math.abs(z - 0.1)) * 1.1 ? cape : u > (z > 0.98 ? -0.3 : -0.52 - Math.max(0, -z) * 0.35) ? side : pale, m, 14),
    ...[-1, 1].flatMap((s) => [
      fin([[s * 0.004, 0.24, 0.24], [s * 0.004, 0.42, 0.07], [s * 0.004, 0.56, -0.1], [s * 0.004, 0.6, -0.2], [s * 0.004, 0.5, -0.19], [s * 0.004, 0.38, -0.15], [s * 0.004, 0.22, -0.18]], fc, m),
      fin([[s * 0.02, 0.05, -1.06], [s * 0.2, 0.05, -1.17], [s * 0.4, 0.05, -1.36], [s * 0.43, 0.05, -1.43], [s * 0.26, 0.05, -1.37], [s * 0.1, 0.05, -1.31], [0, 0.05, -1.25]], fc, m),
      fin([[s * 0.22, -0.13, 0.56], [s * 0.36, -0.27, 0.4], [s * 0.5, -0.42, 0.15], [s * 0.42, -0.38, 0.17], [s * 0.23, -0.2, 0.32]], fc, m),
      ball(0.024, s * 0.172, 0.0, 0.88, '#0c0e10', m),
      fin([[s * 0.062, -0.082, 1.24], [s * 0.112, -0.07, 1.02], [s * 0.176, -0.035, 0.93], [s * 0.116, -0.085, 1.02]], '#2c3a48', m), // the mouth
    ]),
  ]); },
  whale: () => { const m = porpoise(12, 0.12), top = '#34424e'; return join([
    loft([[7.6, -0.1, 0.25, 0.18], [7.0, -0.1, 0.9, 0.65], [5.4, -0.1, 1.35, 1.15], [2.8, 0, 1.6, 1.5], [-0.5, 0, 1.4, 1.35], [-3.4, 0.05, 0.8, 0.85], [-5.8, 0.1, 0.3, 0.42]], (x, u, z) => u < -0.35 && z > -1 ? (Math.abs(Math.sin(x * 13)) > 0.55 ? '#c4ccd0' : '#98a4ac') : top, m, 12),
    fin([[0, 0.15, -5.2], [2.3, 0.15, -7.5], [2.0, 0.15, -7.7], [0, 0.15, -6.9], [-2.0, 0.15, -7.7], [-2.3, 0.15, -7.5]], '#2c3842', m),
    fin([[1.2, -0.7, 3.6], [3.9, -1.7, 1.4], [3.7, -1.75, 1.0], [1.2, -0.8, 2.5]], (x) => x > 2.2 ? '#c4ccd0' : top, m), fin([[-1.2, -0.7, 3.6], [-3.9, -1.7, 1.4], [-3.7, -1.75, 1.0], [-1.2, -0.8, 2.5]], (x) => x < -2.2 ? '#c4ccd0' : top, m),
    fin([[0, 1.1, -2.6], [0, 1.55, -3.4], [0, 0.85, -3.8]], '#2c3842', m), ball(0.1, 1.2, -0.15, 5.5, '#0c0e10', m), ball(0.1, -1.2, -0.15, 5.5, '#0c0e10', m),
  ]); },
  seal: () => { const m = porpoise(1.8, 0.4), fur: Paint = (x, u, z) => Math.sin(z * 31 + x * 23) * Math.cos(z * 17 + u * 6) > 0.5 ? '#6a6458' : u < -0.3 ? '#cfc6b2' : '#9a917f'; return join([
    loft([[0.95, 0.04, 0.05, 0.05], [0.86, 0.05, 0.13, 0.12], [0.7, 0.06, 0.17, 0.17], [0.52, 0.03, 0.18, 0.18], [0.2, 0, 0.29, 0.28], [-0.2, 0, 0.27, 0.25], [-0.6, 0, 0.14, 0.13], [-0.8, 0, 0.07, 0.06]], fur, m, 9),
    fin([[0.02, 0, -0.75], [0.26, 0.02, -1.1], [0.1, 0, -1.08]], '#6a6458', m), fin([[-0.02, 0, -0.75], [-0.26, 0.02, -1.1], [-0.1, 0, -1.08]], '#6a6458', m),
    fin([[0.24, -0.12, 0.3], [0.5, -0.28, 0.08], [0.24, -0.16, 0.12]], '#6a6458', m), fin([[-0.24, -0.12, 0.3], [-0.5, -0.28, 0.08], [-0.24, -0.16, 0.12]], '#6a6458', m),
    ball(0.034, 0.11, 0.12, 0.8, '#0c0a08', m), ball(0.034, -0.11, 0.12, 0.8, '#0c0a08', m), ball(0.03, 0, 0.06, 0.96, '#1c1816', m),
  ]); },
  turtle: () => { const none: Move = () => [0, 0], flap: Move = (x) => [0, Math.max(0, Math.abs(x) - 0.3) * 0.75], skin = '#7f8f52'; return join([
    loft([[0.5, 0.02, 0.12, 0.05], [0.4, 0.05, 0.34, 0.14], [0.1, 0.07, 0.42, 0.2], [-0.25, 0.05, 0.34, 0.15], [-0.52, 0, 0.08, 0.04]], (x, u, z) => u < -0.1 ? '#e6d9a0' : bars(z * 1.6, 3) !== bars(x * 1.5 + 10, 3) ? '#6a4a22' : '#a07a34', none, 10),
    loft([[0.82, 0.05, 0.05, 0.05], [0.74, 0.07, 0.1, 0.09], [0.6, 0.06, 0.1, 0.09], [0.44, 0.04, 0.08, 0.07]], (_x, u) => u > 0 ? skin : '#dfe0a8', none, 7),
    ...[1, -1].flatMap((s) => [fin([[s * 0.24, 0, 0.42], [s * 0.6, 0, 0.36], [s * 0.56, 0, 0.1], [s * 0.26, 0, 0.14]], skin, flap), fin([[s * 0.6, 0, 0.36], [s * 0.9, 0, 0.12], [s * 0.86, 0, 0], [s * 0.56, 0, 0.1]], skin, flap)]),
    fin([[0.2, 0, -0.32], [0.46, 0, -0.62], [0.12, 0, -0.44]], skin, none), fin([[-0.2, 0, -0.32], [-0.46, 0, -0.62], [-0.12, 0, -0.44]], skin, none),
    ball(0.022, 0.085, 0.1, 0.73, '#0c0e08', none), ball(0.022, -0.085, 0.1, 0.73, '#0c0e08', none),
  ]); },
  ray: () => { const flap: Move = (x) => [0, x * x * 0.36], top: Paint = (x, _u, z) => Math.sin(x * 19 + 2) * Math.sin(z * 21) > 0.62 ? '#e2e8ea' : '#2c3c58'; return join([
    loft([[0.62, 0, 0.1, 0.04], [0.4, 0.02, 0.24, 0.1], [0, 0.02, 0.24, 0.11], [-0.4, 0, 0.1, 0.05]], (x, u, z) => u < -0.1 ? '#e8ecec' : top(x, u, z), flap, 8),
    ...[1, -1].flatMap((s) => [fin([[s * 0.1, 0.02, 0.55], [s * 0.62, 0.02, 0.2], [s * 0.55, 0.02, -0.12], [s * 0.1, 0.02, -0.38]], top, flap), fin([[s * 0.62, 0.02, 0.2], [s * 1.15, 0.02, -0.22], [s * 0.55, 0.02, -0.12]], top, flap)]),
    fin([[0.02, 0, -0.38], [0, 0, -1.7], [-0.02, 0, -0.38]], '#1c2838', flap), fin([[0, 0.02, -0.38], [0, 0, -1.7], [0, -0.02, -0.38]], '#1c2838', flap),
    ball(0.028, 0.15, 0.06, 0.5, '#0c0e10', flap), ball(0.028, -0.15, 0.06, 0.5, '#0c0e10', flap),
  ]); },
  crab: () => { const legs: Move = (x, y) => [0, Math.max(0, Math.abs(x) - 0.13) * (y < 0.05 ? 0.16 : 0.05)], red = '#c8512c', dark = '#93361c', out: Geo[] = [loft([[0.13, 0.09, 0.08, 0.02], [0.08, 0.1, 0.16, 0.05], [-0.04, 0.1, 0.17, 0.06], [-0.12, 0.09, 0.09, 0.03]], (_x, u) => u > 0 ? red : '#e8c8a0', legs, 8)];
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) { const z = 0.05 - k * 0.07; out.push(fin([[s * 0.13, 0.1, z + 0.015], [s * 0.26, 0.16, z - k * 0.025], [s * 0.34, 0, z - k * 0.05], [s * 0.23, 0.12, z - 0.02 - k * 0.02]], dark, legs)); }
      out.push(loft([[0.27, 0.1, 0.012, 0.012], [0.2, 0.1, 0.05, 0.04], [0.1, 0.09, 0.02, 0.02]].map(([z, y, w, h]) => [z, y, w, h] as Ring), () => red, legs, 6).translate(s * 0.17, 0, 0));
      out.push(ball(0.018, s * 0.04, 0.17, 0.12, '#140c08', legs));
    }
    return join(out); },
};

/** A jellyfish: a scalloped bell, its frills and the long threads. y down from the top of the bell. */
export function jellyGeo(): Geo {
  const bell = new THREE.SphereGeometry(0.34, 14, 6, 0, Math.PI * 2, 0, Math.PI * 0.56), p = bell.getAttribute('position');
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0.02) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, y - 0.03 + Math.cos(a * 7) * 0.025); } }
  const parts: Geo[] = [finish(bell, (x, y, z) => Math.abs(Math.sin(Math.atan2(z, x) * 4)) < 0.25 && y < 0.3 ? '#ffffff' : y > 0.22 ? '#e4e4ee' : y > 0.1 ? '#a4a4b4' : '#74748c', (_x, y) => [0, y < 0.1 ? 0.03 : 0])];
  const ribbon = (x: number, z: number, len: number, w: number, c: string) => { for (let k = 0; k < 5; k++) { const y0 = 0.02 - (k / 5) * len, y1 = 0.02 - ((k + 1) / 5) * len, w0 = w * (1 - k / 5.5), w1 = w * (1 - (k + 1) / 5.5); parts.push(fin([[x - w0, y0, z], [x + w0, y0, z], [x + w1, y1, z], [x - w1, y1, z]], c, (_a, y) => [-y * 0.13, 0])); } };
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; ribbon(Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0.8 + (i % 3) * 0.35, 0.012, '#d8d8e0'); }
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; ribbon(Math.cos(a) * 0.08, Math.sin(a) * 0.08, 0.6, 0.06, '#f4f4f8'); }
  return join(parts);
}

// ------------------------------------------------------------------ What grows and lies on the bed

const still: Move = () => [0, 0];
const lean = (k: number): Move => (_x, y) => [Math.max(0, y) ** 1.5 * k, 0];
/** A limb from a to b, thinning. */
function limb(a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number, colour: (y: number) => string, move: Move, sides = 5): Geo {
  const g = new THREE.CylinderGeometry(r1, r0, a.distanceTo(b), sides, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return finish(g, (_x, y) => colour(y), move, 0.35);
}
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
function lump(r: number, sx: number, sy: number, sz: number, x: number, y: number, z: number, colour: Paint, seed: number, rough = 0.18, detail = 1): Geo {
  const g = new THREE.IcosahedronGeometry(r, detail), p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + Math.sin(a * 7 / r + seed) * Math.cos(c * 6 / r + b * 5 / r + seed * 2) * rough; p.setXYZ(i, a * k * sx + x, Math.max(b * k * sy + y, -0.12), c * k * sz + z); }
  return finish(g, (a, b, c) => colour(a, (b - y) / (r * sy), c), still, 0.35);
}
function ribbons(n: number, seed: number, tall: number, w: number, cols: string[], spread: number, sway: number): Geo[] {
  const r = rng(seed), out: Geo[] = [];
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, d = r() * spread, x = Math.cos(a) * d, z = Math.sin(a) * d, h = tall * (0.55 + r() * 0.45), dx = Math.cos(a) * h * 0.3, dz = Math.sin(a) * h * 0.3, t = r() * 6.28, wx = Math.cos(t) * w, wz = Math.sin(t) * w, c = cols[i % cols.length];
    for (let k = 0; k < 4; k++) {
      const u = k / 4, v = (k + 1) / 4, e = (q: number) => Math.sin(Math.min(1, q * 1.25 + 0.22) * Math.PI) * 0.7 + 0.3 * (1 - q), at = (q: number, s: number): [number, number, number] => [x + dx * q * q + wx * e(q) * s, h * q, z + dz * q * q + wz * e(q) * s];
      out.push(fin([at(u, -1), at(u, 1), at(v, 1), at(v, -1)], c, lean(sway)));
    }
  }
  return out;
}

/** The kinds, each round its own foot. White-bodied ones take the colour they're given when they're placed. */
export const BED: Record<string, () => Geo> = {
  branch: () => { const r = rng(71), out: Geo[] = [], grow = (from: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, n: number) => {
    const to = from.clone().addScaledVector(dir, len); out.push(limb(from, to, rad, rad * 0.72, (y) => y > 0.62 ? '#ffffff' : '#d2d2d2', still));
    if (n <= 0) { out.push(ball(rad * 0.95, to.x, to.y, to.z, '#ffffff', still)); return; }
    for (let k = 0; k < (n > 1 ? 3 : 2); k++) grow(to, dir.clone().add(V((r() - 0.5) * 1.5, 0.25 + r() * 0.3, (r() - 0.5) * 1.5)).normalize(), len * 0.78, rad * 0.72, n - 1);
  }; for (let i = 0; i < 4; i++) { const a = i * 1.57 + r(); grow(V(Math.cos(a) * 0.1, -0.05, Math.sin(a) * 0.1), V(Math.cos(a) * 0.7, 1, Math.sin(a) * 0.7).normalize(), 0.3, 0.06, 2); } return join(out); },
  brain: () => join([lump(0.5, 1, 0.78, 1, 0, 0.12, 0, (x, u, z) => Math.sin(x * 34 + Math.sin(z * 17) * 2.4) > 0.1 ? '#f6f6f6' : u > 0.4 ? '#b4b4b4' : '#9a9a9a', 3, 0.05, 3)]),
  table: () => { const out = [limb(V(0, -0.05, 0), V(0.03, 0.34, 0), 0.13, 0.08, () => '#b8b8b8', still, 7)]; for (const [y, r0, x, z] of [[0.36, 0.62, 0, 0], [0.52, 0.4, 0.22, 0.14], [0.24, 0.34, -0.32, 0.2]]) { const g = new THREE.CylinderGeometry(r0, r0 * 0.55, 0.07, 11, 1); g.translate(x, y, z); out.push(finish(g, (a, b, c) => Math.hypot(a - x, c - z) > r0 * 0.8 ? '#ffffff' : b > y ? '#d8d8d8' : '#8e8e8e', still, 0.3)); } return join(out); },
  fan: () => { const r = rng(19), out: Geo[] = [], m = lean(0.07), grow = (x: number, y: number, a: number, len: number, rad: number, n: number, z = 0) => { const X = x + Math.sin(a) * len, Y = y + Math.cos(a) * len, Z = z + (r() - 0.5) * 0.05; out.push(limb(V(x, y, z), V(X, Y, Z), rad, rad * 0.7, () => n < 2 ? '#ffffff' : '#c8c8c8', m, 4)); if (n > 0) for (const s of n > 3 ? [-0.55, 0, 0.55] : [-0.42, 0.42]) grow(X, Y, a + s * (0.75 + r() * 0.5), len * 0.8, rad * 0.72, n - 1, Z); }; grow(0, -0.05, 0, 0.26, 0.04, 4); return join(out); },
  tubes: () => { const r = rng(37), out: Geo[] = []; for (let i = 0; i < 6; i++) { const a = i * 1.05, d = i ? 0.17 : 0, h = 0.35 + r() * 0.55, x = Math.cos(a) * d, z = Math.sin(a) * d; out.push(limb(V(x, -0.05, z), V(x * 1.7, h, z * 1.7), 0.07, 0.1, (y) => y > h - 0.05 ? '#ffffff' : '#cccccc', still, 8)); const lid = new THREE.CircleGeometry(0.075, 8); lid.rotateX(-Math.PI / 2); lid.translate(x * 1.7, h + 0.004, z * 1.7); out.push(finish(lid, () => '#2c2c34', still)); } return join(out); },
  anemone: () => { const r = rng(53), out: Geo[] = [limb(V(0, -0.05, 0), V(0, 0.13, 0), 0.15, 0.17, () => '#a8a8a8', still, 9)]; for (let i = 0; i < 30; i++) { const a = i * 2.4, d = Math.sqrt(i / 30) * 0.16, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.2 + r() * 0.12, o = 0.6 + d * 4; const mid = V(x * 1.5, 0.13 + h * 0.55, z * 1.5), end = V(x * (1.5 + o), 0.13 + h, z * (1.5 + o)); out.push(limb(V(x, 0.12, z), mid, 0.02, 0.017, () => '#d6d6d6', lean(0.7), 4), limb(mid, end, 0.017, 0.012, () => '#ffffff', lean(0.7), 4)); } return join(out); },
  clam: () => { const half = (s: number) => { const g = new THREE.SphereGeometry(0.34, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2), p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), rim = 1 - y / 0.34; p.setXYZ(i, x * 1.25, z * 0.72 + 0.2 + rim * Math.sin(x * 16) * 0.05, s * (y * 0.62 + 0.03 + Math.max(0, z) * 0.32)); } return finish(g, (x) => Math.sin(x * 32) > 0 ? '#e9dfca' : '#c4b597', still, 0.3); };
    const lip = (s: number) => { const pts: [number, number, number][] = []; for (let i = 0; i <= 10; i++) { const x = (i / 10 - 0.5) * 0.76, top = Math.sqrt(Math.max(0, 1 - (x / 0.42) ** 2)) * 0.25; pts.push([x, 0.2 + top + Math.sin(x * 16) * 0.05, s * (0.04 + top * 0.26)]); } return fin([[0, 0.14, 0], ...pts], (x, _u, z) => Math.sin(x * 60 + z * 40) > 0.4 ? '#7af0e0' : '#2a6ae0', lean(0.05)); };
    return join([half(1), half(-1), lip(1), lip(-1)]); },
  star: () => { const out: Geo[] = [lump(0.075, 1, 0.55, 1, 0, 0.035, 0, () => '#ffffff', 1, 0.05)]; for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; const g = new THREE.ConeGeometry(0.062, 0.24, 5, 1); g.rotateX(Math.PI / 2); g.scale(1, 0.5, 1); g.translate(0, 0.03, 0.15); g.rotateY(a); out.push(finish(g, (x, y, z) => y > 0.045 && Math.hypot(x, z) > 0.09 ? '#ffffff' : '#d0d0d0', still, 0.25)); } return join(out); },
  urchin: () => { const out: Geo[] = [lump(0.09, 1, 0.8, 1, 0, 0.07, 0, () => '#3a2440', 1, 0.03)], r = rng(5); for (let i = 0; i < 34; i++) { const a = i * 2.4, u = 1 - (i / 34) * 1.25, s = Math.sqrt(Math.max(0, 1 - u * u)), d = V(Math.cos(a) * s, u, Math.sin(a) * s); out.push(limb(d.clone().multiplyScalar(0.07).add(V(0, 0.07, 0)), d.clone().multiplyScalar(0.19 + r() * 0.05).add(V(0, 0.07, 0)), 0.008, 0.002, () => i % 3 ? '#4c2f58' : '#7c5288', still, 3)); } return join(out); },
  shell: () => { const out: Geo[] = []; for (let i = 0; i < 6; i++) { const k = 1 - i / 6.4; out.push(lump(0.085 * k, 1, 1, 1, Math.sin(i * 0.9) * 0.012, 0.05, -0.1 + i * 0.045, (_x, _u, z) => Math.sin(z * 90) > 0 ? '#f4dcc0' : '#d89a78', i, 0.03)); } out.push(fin([[0.02, 0.1, -0.12], [0.15, 0.05, -0.1], [0.12, 0.01, 0.02], [0.02, 0.01, 0.03]], '#f6b6a4', still)); return join(out); },
  scallop: () => { const pts: [number, number, number][] = [[0, 0.015, -0.09]]; for (let i = 0; i <= 10; i++) { const a = -1.15 + (i / 10) * 2.3, r = 0.2 + (i % 2) * 0.014; pts.push([Math.sin(a) * r, 0.05 - Math.abs(a) * 0.02, Math.cos(a) * r - 0.09]); } return join([fin(pts, (_x, _u, z) => z > 0.05 ? '#e88a6a' : '#f4d8c0', still)]); },
  boulder: () => { const c: Paint = (x, u, z) => u > 0.45 && Math.sin(x * 9 + z * 7) > -0.2 ? '#5c6a3e' : Math.sin(x * 23) * Math.sin(z * 19 + u * 6) > 0.55 ? '#8a8a7c' : '#66665e', out = [lump(0.5, 1.15, 0.8, 1, 0, 0.18, 0, c, 2, 0.14, 2), lump(0.32, 1, 0.8, 1.1, 0.52, 0.08, 0.25, c, 5, 0.14, 2)], r = rng(83);
    for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = 0.3 + r() * 0.22; const g = new THREE.CylinderGeometry(0.014, 0.034, 0.035, 5); g.translate(Math.cos(a) * d, 0.42 - d * 0.35, Math.sin(a) * d * 0.9); out.push(finish(g, () => '#dcd8c8', still, 0.2)); }
    return join([...out, ...ribbons(9, 12, 0.5, 0.045, ['#5c5a24', '#6e6a2c', '#4a4a1e'], 0.3, 0.3).map((g) => g.translate(0, 0.48, 0))]); },
  dulse: () => join(ribbons(13, 44, 0.55, 0.05, ['#ffffff', '#d0d0d0', '#e6e6e6'], 0.17, 0.34)),
  softcoral: () => { const out: Geo[] = [], r = rng(29); for (let i = 0; i < 5; i++) { const a = i * 1.3, h = 0.28 + r() * 0.24, x = Math.cos(a) * 0.12, z = Math.sin(a) * 0.12; out.push(limb(V(x, -0.05, z), V(x * 2, h, z * 2), 0.07, 0.055, () => '#e2e2e2', lean(0.1), 7), ball(0.075, x * 2, h, z * 2, '#ffffff', lean(0.1))); } return join(out); },
  plumose: () => { const out: Geo[] = [limb(V(0, -0.05, 0), V(0, 0.42, 0), 0.12, 0.09, () => '#dcdcdc', lean(0.12), 9)], r = rng(31); for (let i = 0; i < 40; i++) { const a = i * 2.4, d = Math.sqrt(i / 40), x = Math.cos(a) * 0.09 * d, z = Math.sin(a) * 0.09 * d; out.push(limb(V(x, 0.42, z), V(x * 2.9, 0.5 + r() * 0.08 - d * 0.07, z * 2.9), 0.014, 0.008, () => '#ffffff', lean(0.24), 3)); } return join(out); },
  pondweed: () => join([...ribbons(8, 61, 1.15, 0.03, ['#4c7a30', '#5f9038', '#3e6a2a'], 0.14, 0.2), ...ribbons(10, 62, 0.55, 0.05, ['#6ea040', '#7eb04c'], 0.2, 0.2)]),
  pebbles: () => join([lump(0.17, 1.3, 0.6, 1, 0, 0.05, 0, () => '#8c8a80', 1, 0.05, 2), lump(0.12, 1, 0.6, 1.3, 0.24, 0.03, 0.1, () => '#a49a86', 2, 0.05, 2), lump(0.1, 1.2, 0.6, 1, -0.17, 0.02, 0.2, () => '#6c7076', 3, 0.05, 2), lump(0.08, 1, 0.6, 1.2, 0.06, 0.02, 0.26, () => '#b8ae9a', 4, 0.05, 2)]),
  sunklog: () => join([limb(V(-0.95, 0.12, 0), V(0.95, 0.2, 0.15), 0.17, 0.13, () => '#4c3c2a', still, 8), limb(V(0.3, 0.2, 0.05), V(0.55, 0.62, -0.2), 0.05, 0.025, () => '#58462f', still, 5), ...ribbons(7, 23, 0.4, 0.04, ['#5a7a34', '#4a6a2c'], 0.5, 0.3).map((g) => g.translate(0, 0.22, 0))]),
  amphora: () => { const g = new THREE.LatheGeometry([[0.02, 0], [0.12, 0.08], [0.19, 0.3], [0.17, 0.46], [0.07, 0.58], [0.06, 0.7], [0.09, 0.73]].map(([x, y]) => new THREE.Vector2(x, y)), 10); g.rotateZ(1.25); g.translate(0.3, 0.1, 0); return join([finish(g, (x, y, z) => Math.sin(x * 15 + z * 11) > 0.6 && y > 0.1 ? '#6e7a4a' : bars(x, 7) ? '#b4683e' : '#c47a4a', still, 0.3), ...ribbons(4, 8, 0.22, 0.02, ['#5c6a2e'], 0.12, 0.3).map((r) => r.translate(-0.1, 0.24, 0))]); },
  anchor: () => { const c = (y: number) => y > 0.5 ? '#6a4630' : '#54443a'; return join([limb(V(-0.45, 0.02, 0), V(0.45, 0.95, 0.1), 0.045, 0.04, c, still, 6), limb(V(0.3, 0.86, -0.32), V(0.36, 0.82, 0.46), 0.035, 0.035, c, still, 5), limb(V(-0.45, 0.03, 0), V(-0.52, 0.5, -0.05), 0.05, 0.025, c, still, 5), limb(V(-0.45, 0.03, 0), V(0.02, 0.0, 0.06), 0.05, 0.025, c, still, 5), ...ribbons(6, 14, 0.35, 0.03, ['#4e5c28', '#627030'], 0.2, 0.3)]); },
};

// ------------------------------------------------------------------ What they're drawn with

/** swim: aMove.x bends side to side and aMove.y beats up and down; sway: aMove.x leans with the swell. */
export function seaMaterial(kind: 'swim' | 'sway' | 'kelp', time: { value: number }, opts: { freq?: number; glass?: number } = {}): THREE.MeshLambertMaterial {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: opts.glass !== undefined, opacity: opts.glass ?? 1, depthWrite: opts.glass === undefined, side: opts.glass !== undefined ? THREE.DoubleSide : THREE.FrontSide });
  const freq = { value: opts.freq ?? 9 };
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uTime: time, uFreq: freq, uClear: LIGHT.uClear, uFine: LIGHT.uFine }, kind === 'kelp' ? SWELL : null);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aMove;\nattribute float aSeed;\nuniform float uTime, uFreq;\nvarying vec3 vSea;' + (kind === 'kelp' ? '\n' + SWELL_GLSL : ''))
      .replace('#include <begin_vertex>', kind === 'swim'
        ? `vec3 transformed = position;
transformed.x += sin(uTime * uFreq * (0.85 + fract(aSeed * 3.7) * 0.3) + aSeed + position.z * 3.0) * aMove.x;
transformed.y += sin(uTime * uFreq * (0.85 + fract(aSeed * 3.7) * 0.3) + aSeed - abs(position.x) * 1.3 + position.z * 0.6) * aMove.y;`
        : kind === 'kelp' ? `vec3 transformed = position;
// (a stalk is stacked from lengths of itself; aSeed is how far up this one starts, so the whole plant bends as one)
{ vec3 ip = instanceMatrix[3].xyz; float hgt = aSeed + position.y * instanceMatrix[1].y, w = uTime * 0.75 + ip.x * 0.22 + ip.z * 0.17 - hgt * 0.42;
  vec3 push = vec3(sin(w) + 0.35, 0.0, cos(w * 0.83 + 0.7) * 0.7) * 0.05 * pow(hgt, 1.15) + vec3(sin(uTime * 1.9 + hgt * 2.0 + ip.x), 0.0, cos(uTime * 1.6 + hgt * 2.3)) * aMove.x;
  transformed += push * mat3(instanceMatrix);
  // (it floats, so out at sea the plant draws down in a trough and up under a crest, and never stands clear of the water)
  float root = ip.y - aSeed, deep = max(15.4 - root, 0.5);
  transformed.y += hgt * (clamp((deep + swell(ip.xz).x) / deep, 0.08, 1.35) - 1.0) / max(instanceMatrix[1].y, 0.01); }`
        : `vec3 transformed = position;
{ vec3 ip = instanceMatrix[3].xyz; float w = uTime * 0.9 + ip.x * 0.35 + ip.z * 0.28 - position.y * 1.1;
  vec3 push = vec3(sin(w) + sin(uTime * 2.3 + aSeed) * 0.22, 0.0, cos(w * 0.8 + 1.0) * 0.6) * aMove.x;
  transformed += push * mat3(instanceMatrix) / max(dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), 0.0001); }`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nvSea = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uTime, uClear, uFine; varying vec3 vSea;\n${NET_GLSL}`)
      // (what's right before the eye thins away, so a blade of kelp never fills the view)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
{ float near = distance(vSea, cameraPosition); if (near < ${kind === 'kelp' ? '1.9' : '0.95'} && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) > smoothstep(${kind === 'kelp' ? '0.7, 1.9' : '0.4, 0.95'}, near)) discard; }`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
normal = normalize(mix(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), ${kind === 'kelp' ? '0.8' : kind === 'sway' ? '0.3' : '0.12'}));`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ float down = uUnderSea.x - vSea.y; if (uFine + uUnderSea.w > 0.5 && down > 0.05 && uClear > 0.02) reflectedLight.directDiffuse *= 1.0 + (net(vSea.xz * 0.62 + vSea.y * 0.3, uTime) * 2.1 - 0.28) * exp(-down * 0.16) * smoothstep(0.05, 0.8, down) * uClear; }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * ${kind === 'kelp' ? '0.16' : '0.10'} * (0.25 + 0.75 * uClear);`);
  };
  mat.customProgramCacheKey = () => `everrealm-sea-${kind}`;
  return mat;
}

let kelpGeo: Geo | null = null, kelpFar: Geo | null = null, kelpMat: THREE.Material | null = null;
/** Two blocks' length of a kelp stalk: the stem, its blades, and the float that holds each one up. Plain: the same from a way off, a sixth of the work. */
function kelpPiece(plain = false): Geo {
  const out: Geo[] = [], stem = new THREE.CylinderGeometry(0.022, 0.022, 2, plain ? 3 : 4, plain ? 1 : 2, true); stem.translate(0, 1, 0);
  out.push(finish(stem, () => '#7a7432', still));
  for (let i = 0; i < 7; i++) {
    if (plain && i % 2) continue;
    const a = i * 2.4 + 0.3, y = 0.1 + i * 0.28, L = 1.05 + (i % 3) * 0.2, c = Math.cos(a), s = Math.sin(a), cols = ['#a8a23c', '#8c8a34', '#bfae48'];
    const float = new THREE.TetrahedronGeometry(plain ? 0 : 0.055, 0); float.scale(0.8, 1.3, 0.8); float.translate(c * 0.06, y + 0.04, s * 0.06); if (!plain) out.push(finish(float, () => '#d0be5c', still));
    // (a long strap, broadest near the foot, its edge ruffled, streaming up and out)
    const at = (q: number, side: number): [number, number, number] => { const w = (Math.sin(Math.min(1, q * 0.92 + 0.08) * Math.PI) ** 0.7 * (plain ? 0.115 : 0.075) + 0.008) * side, d = 0.06 + q * L * 0.5, ruf = Math.sin(q * 14 + side) * 0.02; return [c * d - s * w, y + 0.06 + q * L * 0.72 - q * q * q * L * 0.3 + ruf, s * d + c * w]; };
    const S = plain ? 2 : 4; for (let k = 0; k < S; k++) out.push(fin([at(k / S, -1), at(k / S, 1), at((k + 1) / S, 1), at((k + 1) / S, -1)], cols[i % 3], (x, _y, z) => [Math.max(0, Math.hypot(x, z) - 0.08) * 0.12, 0]));
  }
  return join(out);
}
/** A chunk's kelp: [near, far], the same plants in full and plain (kelpAt shows one of them). data: x y z height turn, for each plant. */
export function kelpMesh(data: number[], time: { value: number }): THREE.InstancedMesh[] {
  const at: number[] = [];
  for (let i = 0; i < data.length; i += 5) {
    if (Math.abs(Math.sin(data[i] * 12.9 + data[i + 2] * 78.2) * 43758.5) % 1 > 0.55) continue; // (a stalk with its blades fills the room two of the old cards did)
    const tall = data[i + 3], n = Math.max(1, Math.round(tall / 2)), each = tall / n;
    for (let k = 0; k < n; k++) at.push(data[i], data[i + 1] + k * each, data[i + 2], each / 2, data[i + 4] + k * 1.1, k * each);
  }
  const n = at.length / 6; if (!n) return [];
  kelpGeo ??= kelpPiece(); kelpFar ??= kelpPiece(true); kelpMat ??= seaMaterial('kelp', time);
  const mesh = new THREE.InstancedMesh(kelpGeo.clone(), kelpMat, n), up = new Float32Array(n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const o = i * 6, k = 0.85 + ((i * 7919) % 13) / 40;
    mesh.setMatrixAt(i, m.compose(p.set(at[o], at[o + 1], at[o + 2]), q.setFromAxisAngle(Y, at[o + 4]), s.set(1, at[o + 3], 1)));
    mesh.setColorAt(i, c.setRGB(k, k, k * 0.95)); up[i] = at[o + 5];
  }
  mesh.geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(up, 1));
  mesh.computeBoundingSphere(); mesh.receiveShadow = true;
  const far = new THREE.InstancedMesh(kelpFar.clone(), kelpMat, n);
  far.instanceMatrix = mesh.instanceMatrix; far.instanceColor = mesh.instanceColor; far.boundingSphere = mesh.boundingSphere; far.geometry.setAttribute('aSeed', mesh.geometry.getAttribute('aSeed'));
  far.visible = false;
  return [mesh, far];
}
/** Which of a chunk's two to draw, this many chunks off: the water hides it before the third. */
export function kelpAt(kelp: THREE.Object3D[], away: number): void {
  if (kelp.length === 2) { kelp[0].visible = away < 1.1; kelp[1].visible = away >= 1.1 && away < 2.4; }
}

/** Room for this many of one kind, drawn together. */
export function seaMesh(geo: Geo, mat: THREE.Material, max: number): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geo, mat, max), seed = new Float32Array(max);
  for (let i = 0; i < max; i++) seed[i] = Math.random() * 6.28;
  geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 1));
  mesh.frustumCulled = false; mesh.count = 0; mesh.receiveShadow = true;
  return mesh;
}
