import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { festivalAt } from '../data/festivals';

// Christmas, as the Frostfair keeps it: everything the towns are hung with while it's on, and what stands on the fair's
// own ground. Fir trees built bough by bough, wreaths for the doors, lights along the eaves, snowmen no two of which
// were made by the same children, parcels, sledges, striped poles, a willow deer. Every piece is painted by vertex
// colour into two shared materials (one lit by the sun, one that shines), so a whole town of it is two draws.

let known: boolean | null = null, knownAt = 0;
/** The Frostfair's on. (Asked for every lamp and door in the world as it's built, so it's remembered a minute.) */
export function frostOn(): boolean {
  const now = Date.now();
  if (known === null || now - knownAt > 60_000) { known = festivalAt()?.id === 'frostfair'; knownAt = now; }
  return known;
}

/** Seconds, for the lights' twinkle, and how dark it is (0 day to 1 night): stepped by GameWorld.update. */
export const FROST_TIME = { value: 0 }, FROST_NIGHT = { value: 0 };
export const FROST_LIT = new THREE.MeshLambertMaterial({ vertexColors: true });
export const FROST_GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
FROST_GLOW.onBeforeCompile = (s) => {
  s.uniforms.uTime = FROST_TIME; s.uniforms.uNight = FROST_NIGHT;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vPh;')
    // (a light to a third of a block: each keeps its own time)
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 q = floor((modelMatrix * vec4(position, 1.0)).xyz * 2.6); vPh = fract(sin(dot(q, vec3(12.9898, 78.233, 37.719))) * 43758.5453) * 6.283;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPh;\nuniform float uTime, uNight;')
    .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= (0.92 + uNight * 0.75) * (0.80 + 0.20 * sin(uTime * (1.1 + fract(vPh) * 1.7) + vPh * 3.0));');
};
FROST_GLOW.customProgramCacheKey = () => 'everrealm-frostglow';

export const PALETTES: string[][] = [
  ['#ffd890', '#ffe2a8', '#ffd890'],                                   // candle white
  ['#ff4a3a', '#ffd060', '#4ad05a', '#5aa0ff', '#ff7ad0'],             // every colour in the box
  ['#ff4a3a', '#ffe2a8', '#3ac05a'],                                   // holly
  ['#a8dcff', '#eef8ff', '#a8dcff'],                                   // ice
  ['#ffb040', '#ff5a3a', '#ffd890'],                                   // embers
];
const FIR = ['#24482f', '#2f5a3a', '#386844', '#2a5236'], SNOW = '#f4f8fc', SHADE = '#d4e2f0', HOLLY = '#2c5c34', RED = '#b0202a', GOLD = '#e0b040', WOOD = '#6a4a2e', DARK = '#3a281a';
const PAPER: [string, string][] = [['#b0202a', '#f4ead2'], ['#2f5a3a', '#e0b040'], ['#2f528f', '#f4f8fc'], ['#e8dcc0', '#b0202a'], ['#6a3a7a', '#e0b040'], ['#cfe8f4', '#2f528f'], ['#e0b040', '#b0202a']];

export const fh = (a: number, b: number, k = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const _c = new THREE.Color(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();

/** Parts gathered into one lit piece and one shining one. */
export class Kit {
  private lit: THREE.BufferGeometry[] = [];
  private glow: THREE.BufferGeometry[] = [];
  /** Where the parts go: moved about to set one model inside another. */
  readonly at = new THREE.Matrix4();

  geo(g: THREE.BufferGeometry, col: string, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, shine = false, sx = 1, sy = 1, sz = 1): this {
    const n = g.index ? g.toNonIndexed() : g.clone();
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz)).premultiply(this.at);
    n.applyMatrix4(_m);
    _c.set(col);
    const k = n.getAttribute('position').count, c = new Float32Array(k * 3);
    for (let i = 0; i < k; i++) { c[i * 3] = _c.r; c[i * 3 + 1] = _c.g; c[i * 3 + 2] = _c.b; }
    n.setAttribute('color', new THREE.BufferAttribute(c, 3));
    (shine ? this.glow : this.lit).push(n);
    return this;
  }
  box(w: number, h: number, d: number, col: string, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, shine = false): this { return this.geo(BOX, col, x, y, z, rx, ry, rz, shine, w, h, d); }
  ball(r: number, col: string, x: number, y: number, z: number, shine = false, sy = 1): this { return this.geo(BALL, col, x, y, z, 0, 0, 0, shine, r, r * sy, r); }
  cyl(r0: number, r1: number, h: number, col: string, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, shine = false, n = 10): this { return this.geo(new THREE.CylinderGeometry(r0, r1, h, n), col, x, y, z, rx, ry, rz, shine); }
  /** Set what f builds down at a place of its own. */
  put(x: number, y: number, z: number, ry: number, f: (k: Kit) => void, scale = 1): this {
    const was = this.at.clone();
    this.at.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(scale, scale, scale)));
    f(this);
    this.at.copy(was);
    return this;
  }
  build(): THREE.Group {
    const g = new THREE.Group();
    for (const [list, mat, shadow] of [[this.lit, FROST_LIT, true], [this.glow, FROST_GLOW, false]] as const) {
      if (!list.length) continue;
      const m = mergeGeometries(list, false);
      for (const x of list) x.dispose();
      if (!m) continue;
      const mesh = new THREE.Mesh(m, mat); mesh.castShadow = shadow; mesh.receiveShadow = shadow; g.add(mesh);
    }
    this.lit = []; this.glow = [];
    return g;
  }
}
const BOX = new THREE.BoxGeometry(1, 1, 1), BALL = new THREE.SphereGeometry(1, 10, 7), BULB = new THREE.SphereGeometry(1, 6, 4);
export const model = (f: (k: Kit) => void): THREE.Group => { const k = new Kit(); f(k); return k.build(); };

// ---------------------------------------------------------------- Lights
/** A string of lights from a to b, hanging in the middle; bulbs every half a block or so. */
export function lights(k: Kit, a: THREE.Vector3, b: THREE.Vector3, sag: number, pal: string[], seed = 0, gap = 0.62): void {
  const len = a.distanceTo(b), n = Math.max(2, Math.round(len / gap)), ry = Math.atan2(b.x - a.x, b.z - a.z);
  const at = (t: number) => new THREE.Vector3().lerpVectors(a, b, t).add(_p.set(0, -sag * 4 * t * (1 - t), 0));
  for (let i = 0; i < n; i++) {
    const p = at(i / n), q = at((i + 1) / n), d = p.distanceTo(q);
    k.box(0.025, 0.025, d + 0.02, '#26301e', (p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2, -Math.asin((q.y - p.y) / d), ry);
    if (i) k.geo(BULB, pal[(i + seed) % pal.length], p.x, p.y - 0.09, p.z, 0, 0, 0, true, 0.065, 0.09, 0.065);
  }
}
/** A swag of greenery with berries, and lights if there's a palette. */
export function garland(k: Kit, a: THREE.Vector3, b: THREE.Vector3, sag: number, seed: number, pal?: string[], fat = 1): void {
  const len = a.distanceTo(b), n = Math.max(3, Math.round(len / 0.17)), ry = Math.atan2(b.x - a.x, b.z - a.z);
  for (let i = 0; i <= n; i++) {
    const t = i / n, y = a.y + (b.y - a.y) * t - sag * 4 * t * (1 - t), x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, r = fh(i, seed, 1);
    k.box(0.15 * fat, 0.15 * fat, 0.26, FIR[Math.floor(r * 4)], x, y, z, r * 1.4 - 0.7, ry + (fh(i, seed, 2) - 0.5) * 1.2, r);
    if (i % 5 === 2) k.box(0.07, 0.07, 0.07, RED, x, y - 0.07 * fat, z + 0.04);
    if (pal && i % 3 === 1) k.geo(BULB, pal[(i + seed) % pal.length], x, y - 0.03, z, 0, 0, 0, true, 0.06, 0.07, 0.06);
  }
}
function bow(k: Kit, x: number, y: number, z: number, s: number, col = RED): void {
  for (const e of [-1, 1]) { k.box(0.2 * s, 0.15 * s, 0.06 * s, col, x + e * 0.13 * s, y + 0.02 * s, z, 0, 0, e * 0.35); k.box(0.07 * s, 0.26 * s, 0.03 * s, col, x + e * 0.07 * s, y - 0.17 * s, z, 0, 0, e * 0.3); }
  k.box(0.09 * s, 0.1 * s, 0.09 * s, col, x, y, z);
}
/** A wreath facing +z, a foot and a half across: holly, ivy with dried oranges, fir cones and a bell, straw, or mistletoe. */
export function wreath(k: Kit, seed: number, r = 0.27): void {
  const v = Math.floor(fh(seed, 3) * 5), n = 15, leaf = v === 3 ? ['#d8b45a', '#c89a40', '#e4c878', '#d0a850'] : v === 1 ? ['#3a6a3a', '#4a7a44', '#2f5a34', '#56864a'] : v === 4 ? ['#7a9a5a', '#8aaa6a', '#6a8a4e', '#7a9a5a'] : FIR;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, q = fh(seed, i, 4);
    k.box(0.17, 0.12, 0.09, leaf[i % 4], Math.cos(a) * r, Math.sin(a) * r, 0, 0, 0, a + 1.2 + q * 0.8);
    k.box(0.12, 0.08, 0.07, leaf[(i + 2) % 4], Math.cos(a) * r * (1.17 - q * 0.3), Math.sin(a) * r * (1.17 - q * 0.3), 0.04, 0, 0, a + 2.2 + q);
  }
  const dots = v === 1 ? 5 : v === 2 ? 4 : v === 4 ? 9 : 7, col = v === 1 ? '#e08a2a' : v === 2 ? '#6a4426' : v === 4 ? '#f4f6ee' : RED, s = v === 1 ? 0.1 : v === 2 ? 0.09 : 0.06;
  for (let i = 0; i < dots; i++) { const a = (i / dots) * Math.PI * 2 + 0.5 + fh(seed, i, 6) * 0.3; k.box(s, s, 0.06, col, Math.cos(a) * r, Math.sin(a) * r, 0.075, 0, 0, a); }
  if (v === 2) { k.cyl(0.035, 0.08, 0.12, GOLD, 0, r * 0.55, 0.05); k.ball(0.03, GOLD, 0, r * 0.55 - 0.08, 0.05); }
  bow(k, 0, v === 3 ? -r : r, 0.1, 0.85, ['#b0202a', '#e0b040', '#b0202a', '#b0202a', '#f4ead2'][v]);
}

// ---------------------------------------------------------------- Trees and presents
/** A fir, dressed: h blocks to the foot of its star. Built a bough at a time, snow lying out along each. */
export function firTree(k: Kit, h: number, seed: number, o: { pal?: string[]; bare?: boolean; star?: boolean; snow?: boolean } = {}): void {
  const pal = o.pal ?? PALETTES[1], R = h * 0.33 + 0.25, foot = Math.min(1.2, h * 0.13), tiers = Math.max(4, Math.round(h * 1.55)), snow = o.snow !== false;
  k.cyl(0.05 * h * 0.4 + 0.03, 0.07 * h * 0.4 + 0.05, foot + h * 0.4, DARK, 0, (foot + h * 0.4) / 2, 0, 0, 0, 0, false, 8);
  k.geo(new THREE.ConeGeometry(R * 0.62, h - foot, 9), '#1c3a26', 0, foot + (h - foot) / 2 - 0.05, 0);
  for (let t = 0; t < tiers; t++) {
    const f = t / tiers, y = foot + 0.12 + f * (h - foot) * 0.96, r = R * Math.pow(1 - f, 0.86) + 0.1, n = Math.max(5, Math.round(r * 5.2)), a0 = fh(seed, t) * 6.283;
    const thick = 0.12 + r * 0.07, wide = Math.min(0.62, (r * 6.283) / n * 0.74);
    for (let i = 0; i < n; i++) {
      const j = fh(seed + i, t, 1), a = a0 + ((i + (j - 0.5) * 0.35) / n) * 6.283, L = r * (0.86 + fh(seed + i, t, 2) * 0.26), tilt = 0.3 + (1 - f) * 0.12;
      const sx = Math.sin(a), sz = Math.cos(a), mid = L * 0.56, col = FIR[Math.floor(j * 4)];
      k.box(wide, thick, L * 0.92, col, sx * mid, y - Math.sin(tilt) * mid, sz * mid, tilt, a);
      k.box(wide * 0.62, thick * 0.8, L * 0.3, FIR[Math.floor(j * 4 + 1) % 4], sx * L * 0.98, y - Math.sin(tilt) * L, sz * L * 0.98, tilt + 0.12, a);
      if (snow && fh(seed + i, t, 3) < 0.72) k.box(wide * 0.86, 0.07, L * 0.46, j < 0.5 ? SNOW : '#e6eff8', sx * L * 0.72, y - Math.sin(tilt) * L * 0.72 + thick * 0.55, sz * L * 0.72, tilt, a);
      if (!o.bare) {
        const ex = sx * L * 1.05, ez = sz * L * 1.05, ey = y - Math.sin(tilt) * L * 1.05 - thick * 0.6, q = fh(seed + i, t, 5), s = Math.min(0.17, 0.08 + h * 0.009);
        if (q < 0.42) { k.box(0.02, 0.1, 0.02, GOLD, ex, ey - 0.02, ez); k.ball(s, [RED, GOLD, '#cfe8f4', '#2f528f', '#c84a7a', '#e8e0d0'][Math.floor(q * 100) % 6], ex, ey - 0.06 - s, ez); }
        else if (q < 0.5) bow(k, ex, ey, ez, 0.9);
      }
    }
  }
  if (!o.bare) {
    // The lights go round and round it, top to bottom
    const turns = Math.max(3, h * 0.72), n = Math.round(turns * R * 7.5);
    for (let i = 0; i < n; i++) {
      const f = i / n, y = foot + 0.05 + f * (h - foot) * 0.95, r = (R * Math.pow(1 - f, 0.86) + 0.1) * 0.99, a = Math.pow(f, 0.8) * turns * 6.283, s = 0.06 + h * 0.004;
      k.geo(BULB, pal[i % pal.length], Math.sin(a) * r, y - 0.32 * r + 0.08, Math.cos(a) * r, 0, 0, 0, true, s, s * 1.3, s);
    }
  }
  if (o.star !== false) {
    const s = 0.2 + h * 0.035;
    for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; k.geo(new THREE.ConeGeometry(s * 0.36, s * 1.15, 4), '#ffd870', Math.sin(a) * s * 0.55, h + s * 0.8 + Math.cos(a) * s * 0.55, 0, 0, 0, -a, true, 1, 1, 0.55); }
    k.ball(s * 0.42, '#fff0b8', 0, h + s * 0.8, 0, true);
  }
}
/** A wrapped parcel, its ribbon crossed over and tied. */
export function parcel(k: Kit, w: number, h: number, d: number, seed: number): void {
  const [p, r] = PAPER[Math.floor(fh(seed, 9) * PAPER.length)];
  if (fh(seed, 10) < 0.18) { k.cyl(w * 0.5, w * 0.5, h, p, 0, h / 2, 0, 0, 0, 0, false, 14); k.cyl(w * 0.54, w * 0.54, h * 0.26, r, 0, h * 0.9, 0, 0, 0, 0, false, 14); }
  else {
    k.box(w, h, d, p, 0, h / 2, 0); k.box(w * 0.16, h + 0.02, d + 0.02, r, 0, h / 2, 0); k.box(w + 0.02, h + 0.02, d * 0.16, r, 0, h / 2, 0);
    if (fh(seed, 11) < 0.4) for (let i = 0; i < 5; i++) k.box(w * 0.07, w * 0.07, 0.01, r, w * (fh(seed, i, 12) * 0.8 - 0.4), h * (0.15 + fh(seed, i, 13) * 0.7), d / 2 + 0.006);
  }
  for (const e of [-1, 1]) k.box(w * 0.3, w * 0.1, w * 0.12, r, e * w * 0.15, h + w * 0.08, 0, 0, 0.4, e * 0.5);
}
/** A heap of them, spread r about. */
export function parcels(k: Kit, n: number, r: number, seed: number, ring = 0): void {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + fh(seed, i) * 0.8, d = ring + fh(seed, i, 1) * r, w = 0.28 + fh(seed, i, 2) * 0.36, h = 0.18 + fh(seed, i, 3) * 0.4;
    k.put(Math.sin(a) * d, 0, Math.cos(a) * d, fh(seed, i, 4) * 3, (q) => { parcel(q, w, h, w * (0.7 + fh(seed, i, 5) * 0.7), seed + i * 3.7); if (fh(seed, i, 6) < 0.3) q.put(0, h, 0, 0.5, (u) => parcel(u, w * 0.6, h * 0.6, w * 0.6, seed + i * 5.1)); });
  }
}
/** A sledge, facing +z, with a load of parcels or not. */
export function sledge(k: Kit, seed: number, load = true): void {
  const c = ['#8a2a22', '#2f5a3a', '#2f528f', '#7a5232'][Math.floor(fh(seed, 21) * 4)];
  for (const x of [-0.3, 0.3]) {
    k.box(0.07, 0.07, 1.5, '#9aa0a8', x, 0.04, 0); k.box(0.07, 0.3, 0.07, '#9aa0a8', x, 0.15, 0.82, -0.5);
    for (const z of [-0.5, 0, 0.5]) k.box(0.06, 0.26, 0.06, WOOD, x, 0.18, z);
  }
  for (let i = 0; i < 4; i++) k.box(0.17, 0.05, 1.5, i % 2 ? c : WOOD, -0.285 + i * 0.19, 0.33, 0);
  k.box(0.76, 0.08, 0.08, WOOD, 0, 0.33, 0.78); k.box(0.02, 0.02, 0.7, '#c8b080', 0, 0.26, 1.1, 0.35);
  if (load) { k.put(0.02, 0.36, -0.42, 0.1, (q) => parcel(q, 0.5, 0.34, 0.5, seed)); k.put(-0.05, 0.36, 0.2, -0.15, (q) => parcel(q, 0.42, 0.42, 0.42, seed + 7)); k.put(0.02, 0.7, -0.4, 0.5, (q) => parcel(q, 0.3, 0.2, 0.3, seed + 13)); }
}

// ---------------------------------------------------------------- Snow
export const SNOWMEN = 9;
/** A snowman (kind 0 to 8), facing +z. stage: how much of him's built, 1 to 4 (4 is all of him). */
export function snowman(k: Kit, kind: number, stage = 4): void {
  const v = kind % SNOWMEN, big = v === 5 ? 1.25 : v === 6 ? 0.72 : 1, ball = (r: number, y: number, x = 0) => { k.ball(r * big, SNOW, x, y * big, 0, false, 0.9); k.ball(r * big * 0.98, SHADE, x, (y - 0.03) * big, 0, false, 0.86); };
  ball(0.52, 0.42);
  if (stage < 2) return;
  ball(0.38, 1.08);
  if (stage < 3) return;
  ball(0.27, 1.6);
  if (stage < 4) return;
  const Y = 1.6 * big, f = 0.25 * big, coal = '#1c1a1c', b = (w: number, h: number, d: number, c: string, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => k.box(w * big, h * big, d * big, c, x * big, y * big, z * big, rx, ry, rz);
  for (const x of [-0.09, 0.09]) b(0.055, 0.06, 0.04, coal, x, 1.66, 0.245);
  if (v === 3) b(0.07, 0.07, 0.07, '#b0202a', 0, 1.58, 0.27); else k.geo(new THREE.ConeGeometry(0.04 * big, 0.3 * big, 6), '#e87a2a', 0, Y - 0.02, f + 0.13 * big, Math.PI / 2);
  const grim = v === 1;
  for (let i = -2; i <= 2; i++) b(0.03, 0.03, 0.03, coal, i * 0.05, 1.49 + (grim ? -1 : 1) * i * i * 0.012, 0.235);
  if (v !== 8) for (const y of [0.98, 1.14]) b(0.06, 0.06, 0.04, coal, 0, y, 0.365);
  const arm = (s: number, up: number, len = 0.62) => { b(len, 0.045, 0.045, DARK, s * (0.32 + Math.cos(up) * len / 2), 1.16 + Math.sin(up) * len / 2, 0.02, 0, 0, s * up); b(0.16, 0.03, 0.03, DARK, s * (0.32 + Math.cos(up) * len * 0.9), 1.18 + Math.sin(up) * len, 0.02, 0, 0, s * (up + 0.8)); };
  const scarf = (c: string, d: string) => { k.cyl(0.29 * big, 0.31 * big, 0.12 * big, c, 0, 1.36 * big, 0, 0, 0, 0, false, 12); b(0.13, 0.42, 0.05, c, 0.13, 1.16, 0.35, -0.12, 0, 0.1); b(0.13, 0.05, 0.055, d, 0.115, 1.03, 0.37, -0.12, 0, 0.1); b(0.13, 0.05, 0.055, d, 0.125, 1.13, 0.365, -0.12, 0, 0.1); };
  switch (v) {
    case 0: arm(-1, 0.3); arm(1, 0.6); scarf('#b0202a', '#f4ead2'); k.cyl(0.3, 0.3, 0.03, coal, 0, 1.82, 0); k.cyl(0.19, 0.2, 0.32, coal, 0, 1.98, 0); k.cyl(0.205, 0.205, 0.07, RED, 0, 1.87, 0); break;   // the top hat
    case 1: arm(-1, 0.1); arm(1, 0.2, 0.5); k.cyl(0.25, 0.29, 0.2, '#8a9098', 0, 1.83, 0); k.cyl(0.36, 0.36, 0.03, '#8a9098', 0, 1.75, 0); b(0.05, 2.1, 0.05, WOOD, 0.82, 1.05, 0.05); k.geo(new THREE.ConeGeometry(0.07, 0.3, 4), '#aab0b8', 0.82, 2.24, 0.05); b(0.3, 0.36, 0.03, '#2f528f', 0, 1.05, 0.4); b(0.05, 0.36, 0.035, GOLD, 0, 1.05, 0.405); break; // the watch's
    case 2: arm(-1, 0.4); arm(1, 0.4); k.cyl(0.42, 0.46, 0.04, '#e0c060', 0, 1.8, 0); k.cyl(0.18, 0.24, 0.18, '#d8b450', 0, 1.9, 0); scarf('#2f5a3a', '#e0b040'); b(0.06, 1.5, 0.06, WOOD, -0.86, 0.75, 0.1); for (const x of [-0.12, 0, 0.12]) b(0.03, 0.3, 0.03, '#9aa0a8', -0.86 + x, 1.6, 0.1); break; // the farmer's
    case 3: arm(-1, 0.9, 0.5); arm(1, 0.9, 0.5); for (const s of [-1, 1]) { b(0.04, 0.42, 0.04, '#7a5a3a', s * 0.16, 1.98, 0, 0, 0, -s * 0.4); b(0.04, 0.22, 0.04, '#7a5a3a', s * 0.3, 2.06, 0, 0, 0, -s * 1.1); b(0.16, 0.08, 0.04, '#e0ccb0', s * 0.26, 1.7, 0, 0, 0, s * 0.3); } scarf('#b0202a', '#2f5a3a'); break; // the reindeer
    case 4: k.cyl(0.42, 0.6, 0.66, '#5a3a6a', 0, 0.62, 0, 0, 0, 0, false, 12); b(0.5, 0.5, 0.05, '#f4ead2', 0, 0.68, 0.46, -0.13); k.cyl(0.24, 0.3, 0.2, '#f4ead2', 0, 1.8, -0.02); k.cyl(0.33, 0.33, 0.04, '#f4ead2', 0, 1.72, -0.02); arm(1, 0.2, 0.55); b(0.05, 0.5, 0.05, WOOD, 0.8, 1.3, 0.05); k.ball(0.1, WOOD, 0.8, 1.56, 0.05); break; // the cook
    case 5: arm(-1, 1.1, 0.8); arm(1, 1.1, 0.8); k.cyl(0.36, 0.36, 0.08, '#e0b040', 0, 2.26, 0); for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; k.box(0.08, 0.18, 0.05, '#e0b040', Math.sin(a) * 0.34, 2.38, Math.cos(a) * 0.34, 0, a); } b(0.9, 0.1, 0.8, RED, 0, 1.33, 0); b(0.96, 0.05, 0.86, '#f4f0e8', 0, 1.27, 0); break; // King Snow
    case 6: arm(-1, 0.5, 0.4); arm(1, 0.5, 0.4); k.geo(new THREE.ConeGeometry(0.2, 0.32, 8), '#2f528f', 0, 1.36, 0); k.ball(0.06, '#f4f0e8', 0, 1.54, 0); k.put(0.75, 0, 0.1, -0.3, (q) => { q.ball(0.3, SNOW, 0, 0.24, 0); q.ball(0.2, SNOW, 0, 0.6, 0); for (const x of [-0.06, 0.06]) q.box(0.04, 0.04, 0.03, coal, x, 0.64, 0.19); q.geo(new THREE.ConeGeometry(0.03, 0.14, 5), '#e87a2a', 0, 0.58, 0.25, Math.PI / 2); }); break; // two small ones
    case 7: b(0.5, 0.42, 0.02, '#f0e8d0', -0.03, 1.16, 0.62, -0.5, 0, 0.03); b(0.03, 0.42, 0.03, '#8a2a22', -0.03, 1.16, 0.62, -0.5); arm(-1, -0.1, 0.5); arm(1, -0.1, 0.5); for (const x of [-0.09, 0.09]) k.geo(new THREE.TorusGeometry(0.065, 0.012, 4, 10), GOLD, x, 1.66, 0.275); k.cyl(0.25, 0.27, 0.1, '#4a4a52', 0, 1.82, 0); scarf('#4a4a52', '#cfe8f4'); break; // the reader
    default: arm(-1, 0.2); arm(1, 1.2); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; k.box(0.12, 0.08, 0.1, i % 3 ? HOLLY : RED, Math.sin(a) * 0.24, 1.8, Math.cos(a) * 0.24, 0, a); } b(0.34, 0.3, 0.05, '#f4ead2', 0, 1.0, 0.4, -0.08); for (const y of [0.92, 1.0, 1.08]) b(0.24, 0.02, 0.055, coal, 0, y, 0.402, -0.08); break; // holly crown, and a notice pinned to him
  }
}
/** Snow drifted against something, or shovelled off the step. */
export function snowHeap(k: Kit, r: number, seed: number): void {
  for (let i = 0; i < 5; i++) { const a = fh(seed, i) * 6.283, d = fh(seed, i, 1) * r * 0.7, s = r * (0.35 + fh(seed, i, 2) * 0.4); k.ball(s, i % 2 ? SNOW : '#e8f0f8', Math.sin(a) * d, s * 0.12, Math.cos(a) * d, false, 0.5); }
}
export function icicles(k: Kit, a: THREE.Vector3, b: THREE.Vector3, seed: number, long = 0.5): void {
  const n = Math.round(a.distanceTo(b) * 2.1);
  for (let i = 0; i < n; i++) {
    const t = (i + fh(seed, i, 7) * 0.7) / n, h = long * (0.22 + Math.pow(fh(seed, i, 8), 2.2) * 0.9);
    if (fh(seed, i, 9) < 0.28) continue;
    k.geo(new THREE.ConeGeometry(0.035 + h * 0.05, h, 4), i % 3 ? '#cfe6f6' : '#e8f4fc', a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - h / 2, a.z + (b.z - a.z) * t, Math.PI);
  }
}

// ---------------------------------------------------------------- Street furniture
/** A striped pole with a lantern, bells and a bow, for a street's edge: its arm reaches to +z. */
export function stripedPost(k: Kit, seed: number): void {
  const [a, b] = [['#b0202a', '#f4f0e8'], ['#2f5a3a', '#f4f0e8'], ['#b0202a', '#e8d080'], ['#2f528f', '#f4f8fc']][Math.floor(fh(seed, 31) * 4)];
  for (let i = 0; i < 18; i++) k.box(0.15, 0.16, 0.15, i % 2 ? a : b, 0, 0.12 + i * 0.155, 0, 0, i * 0.26);
  k.cyl(0.26, 0.32, 0.12, '#8a8478', 0, 0.06, 0); snowHeap(k, 0.42, seed);
  k.box(0.08, 0.08, 0.8, DARK, 0, 2.7, 0.36); k.ball(0.11, GOLD, 0, 2.95, 0);
  k.box(0.02, 0.16, 0.02, DARK, 0, 2.6, 0.68); k.box(0.28, 0.05, 0.28, DARK, 0, 2.51, 0.68); k.box(0.22, 0.3, 0.22, '#ffd080', 0, 2.33, 0.68, 0, 0, 0, true); k.box(0.28, 0.05, 0.28, DARK, 0, 2.16, 0.68); k.box(0.3, 0.05, 0.3, SNOW, 0, 2.55, 0.68);
  for (const e of [-1, 1]) { k.box(0.12, 0.12, 0.3, FIR[1], e * 0.03, 2.62, 0.2 + e * 0.1, 0.2, e * 0.3); k.cyl(0.03, 0.08, 0.12, GOLD, e * 0.1, 2.44, 0.16 + e * 0.04, 0, 0, e * 0.25); }
  bow(k, 0, 2.5, 0.12, 1.3);
}
/** A lamp post's Christmas: greenery round the head of it, a bow, snow on its cap (props.lanternPost's own shape). */
export function dressLamp(k: Kit, height: number, seed: number): void {
  for (let i = 0; i < 13; i++) { const a = i * 0.9, y = height * 0.42 + i * height * 0.042; k.box(0.12, 0.11, 0.2, FIR[i % 4], Math.sin(a) * 0.15, y, Math.cos(a) * 0.15, 0, a + 1.57, 0.5); if (i % 3 === 1) k.geo(BULB, PALETTES[Math.floor(fh(seed, 1) * 5)][i % 3], Math.sin(a + 0.4) * 0.2, y, Math.cos(a + 0.4) * 0.2, 0, 0, 0, true, 0.055, 0.07, 0.055); }
  k.put(0.13, height - 0.36, 0, Math.PI / 2, (q) => bow(q, 0, 0, 0.05, 1.5)); k.put(-0.13, height - 0.36, 0, -Math.PI / 2, (q) => bow(q, 0, 0, 0.05, 1.5));
  k.box(0.42, 0.07, 0.42, SNOW, 0.52, height - 0.37, 0); k.box(0.3, 0.1, 0.3, SNOW, 0, height + 0.04, 0); k.box(0.36, 0.05, 0.16, '#eaf2fa', 0.26, height - 0.06, 0);
}
/** A small fir in a pot, lit, for either side of a door. */
export function pottedFir(k: Kit, seed: number, h = 1.15): void {
  k.box(0.34, 0.32, 0.34, ['#a85a3a', '#7a5232', '#4a5a6a'][Math.floor(fh(seed, 41) * 3)], 0, 0.16, 0); k.box(0.4, 0.06, 0.4, SNOW, 0, 0.33, 0);
  const pal = PALETTES[Math.floor(fh(seed, 42) * 5)];
  for (let t = 0; t < 4; t++) { const r = 0.4 * (1 - t * 0.23), y = 0.46 + t * h * 0.2; k.geo(new THREE.ConeGeometry(r, h * 0.36, 7), FIR[t % 4], 0, y, 0, 0, t); k.geo(new THREE.ConeGeometry(r * 0.6, h * 0.1, 7), SNOW, 0, y + h * 0.13, 0, 0, t); for (let i = 0; i < 5 - t; i++) { const a = i * 1.257 + t; k.geo(BULB, pal[(i + t) % pal.length], Math.sin(a) * r * 0.86, y - h * 0.12, Math.cos(a) * r * 0.86, 0, 0, 0, true, 0.045, 0.06, 0.045); } }
  k.ball(0.07, '#ffd870', 0, 0.5 + h * 0.86, 0, true);
}
/** A deer woven out of willow and wound with lights, to stand on a green. */
export function willowDeer(k: Kit, seed: number, grazing = false): void {
  const w = '#8a6238', pal = PALETTES[seed % 2 ? 0 : 3];
  for (let i = 0; i < 7; i++) k.geo(new THREE.TorusGeometry(0.27 - Math.abs(i - 3) * 0.018, 0.022, 4, 10), w, 0, 1.12, -0.5 + i * 0.17);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; k.box(0.03, 0.03, 1.16, w, Math.sin(a) * 0.25, 1.12 + Math.cos(a) * 0.25, 0); }
  for (const x of [-0.15, 0.15]) for (const z of [-0.45, 0.45]) { k.box(0.06, 0.92, 0.06, w, x, 0.46, z); k.box(0.07, 0.07, 0.09, DARK, x, 0.04, z); }
  const hy = grazing ? 0.62 : 1.86, hz = grazing ? 1.12 : 0.88;
  for (const x of [-0.07, 0.07]) k.box(0.05, 0.05, Math.hypot(hy - 1.2, hz - 0.5) + 0.1, w, x, (hy + 1.2) / 2, (hz + 0.5) / 2, -Math.atan2(hy - 1.2, hz - 0.5));
  k.box(0.18, 0.18, 0.4, w, 0, hy, hz + 0.12, grazing ? 0.7 : 0.15); k.box(0.07, 0.07, 0.06, RED, 0, hy - (grazing ? 0.14 : 0.03), hz + 0.34);
  for (const s of [-1, 1]) { k.box(0.04, 0.5, 0.04, w, s * 0.16, hy + 0.3, hz - 0.02, grazing ? 0.5 : -0.2, 0, -s * 0.5); k.box(0.035, 0.28, 0.035, w, s * 0.3, hy + 0.42, hz + 0.06, 0.6, 0, -s * 0.9); k.box(0.035, 0.22, 0.035, w, s * 0.18, hy + 0.5, hz - 0.1, -0.7, 0, -s * 0.2); }
  for (let i = 0; i < 30; i++) { const t = i / 30, a = t * 31; k.geo(BULB, pal[i % pal.length], Math.sin(a) * 0.3, 1.12 + Math.cos(a) * 0.3, -0.55 + t * 1.12, 0, 0, 0, true, 0.045, 0.045, 0.045); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.geo(BULB, pal[i % pal.length], s * (0.1 + i * 0.075), hy + 0.12 + i * 0.13, hz - 0.02, 0, 0, 0, true, 0.04, 0.04, 0.04);
  k.geo(new THREE.TorusGeometry(0.16, 0.035, 5, 10), RED, 0, grazing ? 0.95 : 1.56, grazing ? 0.85 : 0.7, grazing ? 0.9 : -0.9);
}
/** A wooden soldier on a stand, taller than a man at scale 1: a toy grown up. */
export function woodenSoldier(k: Kit, seed: number): void {
  const [coat, trim] = [['#b0202a', '#e0b040'], ['#2f528f', '#f4f0e8'], ['#2f5a3a', '#e0b040']][seed % 3];
  k.cyl(0.5, 0.56, 0.18, DARK, 0, 0.09, 0, 0, 0, 0, false, 14); k.cyl(0.44, 0.5, 0.06, SNOW, 0, 0.2, 0, 0, 0, 0, false, 14);
  for (const x of [-0.16, 0.16]) { k.box(0.22, 0.24, 0.32, '#1c1a1c', x, 0.32, 0.03); k.box(0.21, 0.7, 0.24, '#f0ece2', x, 0.78, 0); }
  k.cyl(0.32, 0.36, 0.86, coat, 0, 1.52, 0, 0, 0, 0, false, 12); k.cyl(0.345, 0.365, 0.1, '#1c1a1c', 0, 1.2, 0, 0, 0, 0, false, 12); k.box(0.12, 0.1, 0.06, GOLD, 0, 1.2, 0.35);
  for (const y of [1.36, 1.54, 1.72]) { k.box(0.42, 0.04, 0.05, trim, 0, y, 0.32); k.box(0.07, 0.07, 0.07, GOLD, 0, y, 0.35); }
  for (const s of [-1, 1]) { k.box(0.3, 0.08, 0.34, trim, s * 0.42, 1.94, 0); for (let i = 0; i < 4; i++) k.box(0.05, 0.12, 0.05, trim, s * 0.55, 1.86, -0.13 + i * 0.09); k.cyl(0.1, 0.1, 0.72, coat, s * 0.45, 1.56, 0, 0, 0, s * 0.06); k.box(0.17, 0.17, 0.17, '#f0ece2', s * 0.48, 1.14, 0); }
  k.box(0.46, 0.5, 0.42, '#e8c8a4', 0, 2.24, 0); k.box(0.3, 0.17, 0.05, '#f8f4ea', 0, 2.09, 0.22); for (let i = 0; i < 5; i++) k.box(0.012, 0.17, 0.055, '#6a5a4a', -0.12 + i * 0.06, 2.09, 0.222); k.box(0.3, 0.012, 0.055, '#6a5a4a', 0, 2.09, 0.222);
  for (const x of [-0.12, 0.12]) { k.box(0.09, 0.08, 0.03, '#2a4a7a', x, 2.31, 0.215); k.box(0.12, 0.03, 0.04, '#1c1a1c', x, 2.4, 0.215); k.box(0.09, 0.06, 0.02, '#e08a7a', x * 1.35, 2.2, 0.213); k.box(0.17, 0.07, 0.05, '#f0ece2', x * 0.75, 2.21, 0.23, 0, 0, x > 0 ? 0.3 : -0.3); }
  k.box(0.07, 0.1, 0.09, '#d8a884', 0, 2.27, 0.24); k.cyl(0.3, 0.27, 0.56, '#1c1a1c', 0, 2.78, 0, 0, 0, 0, false, 12); k.box(0.44, 0.04, 0.2, '#1c1a1c', 0, 2.5, 0.3); k.cyl(0.285, 0.28, 0.07, trim, 0, 2.55, 0, 0, 0, 0, false, 12); k.box(0.14, 0.18, 0.04, GOLD, 0, 2.76, 0.29); k.box(0.09, 0.34, 0.09, RED, 0, 3.2, 0); k.cyl(0.26, 0.29, 0.06, SNOW, 0, 3.07, 0, 0, 0, 0, false, 12);
}

// ---------------------------------------------------------------- What the world's own houses put up
/** Along a house's eaves and up its gables: a string of lights, icicles, now and then a star on the front (houseRoofs.addHouseRoof). In the roof's own frame. */
export function dressRoof(k: Kit, o: { L: number; S: number; up: number; apex: number; thick: number; hipped: boolean; seed: number; small: boolean }): void {
  const { L, S, up, apex, thick, seed } = o, r = fh(seed, 51), pal = PALETTES[Math.floor(fh(seed, 52) * 5)], y = up - thick - 0.1, V = (x: number, yy: number, z: number) => new THREE.Vector3(x, yy, z);
  for (const s of [-1, 1]) {
    const a = V(-L + 0.1, y, s * (S + 0.06)), b = V(L - 0.1, y, s * (S + 0.06));
    if (!o.small && fh(seed, s, 53) < 0.8) icicles(k, a, b, seed + s, 0.55);
    if (o.small) { if (r < 0.7) lights(k, a, b, 0.05, pal, 0, 0.45); continue; }
    if (r < 0.74) { const n = Math.max(1, Math.round(L / 2.2)); for (let i = 0; i < n; i++) lights(k, a.clone().lerp(b, i / n), a.clone().lerp(b, (i + 1) / n), 0.16, pal, i, 0.55); }
    // Up the gable and down the other side
    if (!o.hipped && r < 0.5) { const x = s * (L + 0.1); lights(k, V(x, y, -S), V(x, apex - thick - 0.05, 0), 0.02, pal, 1, 0.6); lights(k, V(x, apex - thick - 0.05, 0), V(x, y, S), 0.02, pal, 2, 0.6); }
    if (!o.hipped && fh(seed, s, 54) < 0.35) k.put(s * (L + 0.12), apex * 0.52, 0, s * Math.PI / 2, (q) => { if (fh(seed, 55) < 0.5) wreath(q, seed + s, 0.42); else { for (let i = 0; i < 5; i++) { const a2 = (i / 5) * 6.283; q.geo(new THREE.ConeGeometry(0.13, 0.42, 4), '#ffd870', Math.sin(a2) * 0.2, Math.cos(a2) * 0.2, 0, 0, 0, -a2, true, 1, 1, 0.4); } } });
  }
}
/** Icicles along the eaves and nothing else: a house in snow country, when it isn't Christmas. */
export function iceRoof(k: Kit, o: { L: number; S: number; up: number; thick: number; seed: number; small: boolean }): void {
  const { L, S, up, thick, seed } = o, y = up - thick - 0.1;
  if (!o.small) for (const s of [-1, 1]) if (fh(seed, s, 53) < 0.85) icicles(k, new THREE.Vector3(-L + 0.1, y, s * (S + 0.06)), new THREE.Vector3(L - 0.1, y, s * (S + 0.06)), seed + s, 0.55);
}
/** Lights along the edge of the hood over a door (houseRoofs.addDoorHood). */
export function dressHood(k: Kit, w: number, y: number, z: number, seed: number): void {
  if (fh(seed, 51) < 0.7) lights(k, new THREE.Vector3(-w + 0.05, y, z), new THREE.Vector3(w - 0.05, y, z), 0.05, PALETTES[Math.floor(fh(seed, 52) * 5)], 0, 0.45);
}
/** A door's own: a wreath on the leaf, both faces (props.doorLeaf: a block wide across z with its middle at 0; Doors.makeDoor hangs leaf and wreath from the hinge together). */
export function dressLeaf(k: Kit, seed: number): void {
  k.put(0.1, 1.42, 0, Math.PI / 2, (q) => wreath(q, seed)); k.put(-0.1, 1.42, 0, -Math.PI / 2, (q) => wreath(q, seed));
}

// ---------------------------------------------------------------- For a house of your own
/** The stall's furniture (data/festivals.ts decor, by its furn.model). */
export function frostFurniture(item: string): THREE.Group | null {
  switch (item) {
    case 'x_tree': return model((k) => { firTree(k, 2.7, 5, { snow: false }); k.cyl(0.24, 0.2, 0.34, '#a85a3a', 0, 0.17, 0); parcels(k, 5, 0.25, 3, 0.62); });
    case 'x_snowman': return model((k) => { k.cyl(0.66, 0.7, 0.06, '#8a7a6a', 0, 0.03, 0); snowman(k, 0); });
    case 'x_sledge': return model((k) => sledge(k, 2));
    case 'x_soldier': return model((k) => { k.put(0, 0, 0, 0, (q) => woodenSoldier(q, 0), 0.62); });
    case 'x_deer': return model((k) => willowDeer(k, 1));
    case 'x_parcels': return model((k) => parcels(k, 9, 0.6, 8));
    case 'x_globe': return model((k) => { // a snow globe on a turned stand: a fir, a house and a small man in it
      k.cyl(0.3, 0.36, 0.56, DARK, 0, 0.28, 0, 0, 0, 0, false, 14); k.cyl(0.24, 0.28, 0.12, GOLD, 0, 0.62, 0, 0, 0, 0, false, 14); k.cyl(0.33, 0.3, 0.07, SNOW, 0, 0.72, 0, 0, 0, 0, false, 14);
      k.put(-0.1, 0.74, -0.05, 0, (q) => firTree(q, 0.5, 2, { star: false })); k.box(0.17, 0.14, 0.14, '#a8683e', 0.13, 0.81, 0.02); k.box(0.2, 0.06, 0.18, SNOW, 0.13, 0.91, 0.02); k.box(0.04, 0.05, 0.01, '#ffd080', 0.13, 0.81, 0.095, 0, 0, 0, true); k.put(0.02, 0.74, 0.18, 0, (q) => snowman(q, 0), 0.1);
      for (let i = 0; i < 26; i++) { const a = fh(i, 1) * 6.283, d = fh(i, 2) * 0.3, y = 0.86 + fh(i, 3) * 0.44; if (d * d + (y - 0.98) ** 2 < 0.11) k.box(0.014, 0.014, 0.014, '#ffffff', Math.sin(a) * d, y, Math.cos(a) * d, 0, a, 0, true); }
      for (let i = 0; i < 4; i++) k.geo(new THREE.TorusGeometry(0.37, 0.007, 4, 30), '#d8ecf8', 0, 0.98, 0, 0, (i / 4) * Math.PI);
    });
    case 'x_mantel': return model((k) => { // a chimneypiece with four stockings, greenery and candles along the shelf
      for (const x of [-0.72, 0.72]) k.box(0.3, 1.25, 0.4, '#8a5a48', x, 0.625, 0); k.box(1.74, 0.26, 0.4, '#8a5a48', 0, 1.26, 0); k.box(1.2, 1.2, 0.08, '#1e1614', 0, 0.6, -0.14); k.box(1.96, 0.1, 0.54, WOOD, 0, 1.44, 0.03);
      for (const [x, r] of [[-0.18, 0.2], [0.18, -0.2], [0, 0.1]]) k.box(0.7, 0.13, 0.13, DARK, x * 0.5, 0.1 + Math.abs(r) * 0.4, 0.02, 0, r * 2, 0); k.geo(new THREE.ConeGeometry(0.2, 0.5, 5), '#ff9a30', 0, 0.42, 0.02, 0, 0, 0, true); k.geo(new THREE.ConeGeometry(0.11, 0.34, 5), '#ffe080', 0.02, 0.36, 0.1, 0, 0, 0, true);
      garland(k, new THREE.Vector3(-0.95, 1.52, 0.26), new THREE.Vector3(0.95, 1.52, 0.26), 0.05, 4, PALETTES[0]);
      ['#b0202a', '#2f5a3a', '#f0e8d8', '#2f528f'].forEach((c, i) => { const x = -0.54 + i * 0.36; k.box(0.13, 0.34, 0.08, c, x, 1.16, 0.26); k.box(0.22, 0.11, 0.08, c, x + 0.05, 0.98, 0.26); k.box(0.15, 0.08, 0.1, i === 2 ? RED : '#f4f0e8', x, 1.33, 0.26); });
      for (const x of [-0.8, 0.8]) { k.cyl(0.03, 0.03, 0.24, '#f4ead2', x, 1.62, 0); k.ball(0.035, '#ffd080', x, 1.78, 0, true, 1.6); }
    });
    default: return null;
  }
}

// ---------------------------------------------------------------- The fairground's own (game/FrostGround.ts)
/** One of the Trundles' wind-ups, knee high, a key in its back and wheels for feet; facing +z. */
export function windup(k: Kit, kind: 'drummer' | 'goose' | 'bear', coat = RED): void {
  k.box(0.26, 0.05, 0.3, WOOD, 0, 0.1, 0);
  for (const x of [-0.15, 0.15]) for (const z of [-0.09, 0.09]) k.cyl(0.07, 0.07, 0.04, '#d8a040', x, 0.07, z, 0, 0, Math.PI / 2, false, 8);
  const key = (y: number, z: number) => { k.box(0.025, 0.025, 0.12, GOLD, 0, y, z - 0.05); for (const s of [-1, 1]) k.box(0.09, 0.07, 0.02, GOLD, s * 0.05, y, z - 0.12); };
  if (kind === 'drummer') {
    k.box(0.16, 0.14, 0.12, '#f0ece2', 0, 0.19, 0); k.box(0.2, 0.2, 0.14, coat, 0, 0.36, 0); k.box(0.21, 0.03, 0.15, '#f4f0e8', 0, 0.3, 0); k.box(0.15, 0.14, 0.14, '#e8c8a4', 0, 0.54, 0); k.box(0.17, 0.17, 0.16, '#1c1a1c', 0, 0.69, 0); k.box(0.05, 0.06, 0.02, GOLD, 0, 0.67, 0.085);
    for (const x of [-0.035, 0.035]) k.box(0.022, 0.026, 0.01, '#1c1a1c', x, 0.555, 0.072); k.cyl(0.09, 0.09, 0.1, '#2f528f', 0, 0.32, 0.14, 0.3); k.cyl(0.095, 0.095, 0.02, GOLD, 0, 0.37, 0.155, 0.3);
    for (const s of [-1, 1]) { k.box(0.05, 0.16, 0.06, coat, s * 0.13, 0.37, 0.04, -0.7); k.box(0.015, 0.015, 0.14, WOOD, s * 0.08, 0.4, 0.14, 0.4); }
    key(0.36, -0.07);
  } else if (kind === 'goose') {
    k.box(0.2, 0.18, 0.32, '#f4f2ea', 0, 0.24, -0.02); k.box(0.12, 0.09, 0.12, '#f4f2ea', 0, 0.29, -0.2, 0.4); k.box(0.07, 0.24, 0.07, '#f4f2ea', 0, 0.42, 0.12, 0.12); k.box(0.1, 0.09, 0.13, '#f4f2ea', 0, 0.56, 0.16); k.box(0.05, 0.035, 0.09, '#e08a2a', 0, 0.54, 0.26); k.box(0.09, 0.03, 0.09, coat, 0, 0.36, 0.115);
    for (const s of [-1, 1]) { k.box(0.02, 0.022, 0.022, '#1c1a1c', s * 0.052, 0.575, 0.18); k.box(0.03, 0.11, 0.22, '#d8d4c8', s * 0.11, 0.26, -0.03); }
    key(0.34, -0.12);
  } else {
    k.box(0.22, 0.22, 0.18, '#8a5a32', 0, 0.24, 0); k.box(0.14, 0.14, 0.02, '#c89a62', 0, 0.23, 0.095); k.box(0.2, 0.17, 0.17, '#8a5a32', 0, 0.44, 0.01); k.box(0.09, 0.07, 0.05, '#c89a62', 0, 0.41, 0.11); k.box(0.035, 0.025, 0.02, '#1c1a1c', 0, 0.435, 0.14); k.box(0.22, 0.04, 0.19, coat, 0, 0.35, 0);
    for (const s of [-1, 1]) { k.box(0.07, 0.07, 0.04, '#8a5a32', s * 0.08, 0.55, 0); k.box(0.024, 0.026, 0.01, '#1c1a1c', s * 0.045, 0.475, 0.098); k.box(0.06, 0.15, 0.07, '#8a5a32', s * 0.13, 0.27, 0.05, -0.5); }
    key(0.27, -0.09);
  }
}
/** A stall: posts, a striped awning with snow on it, a counter to the front (+z), lights along the edge. */
export function stall(k: Kit, w: number, stripes: [string, string], seed: number): void {
  for (const x of [-w / 2, w / 2]) { k.box(0.14, 2.6, 0.14, WOOD, x, 1.3, 1); k.box(0.14, 3.1, 0.14, WOOD, x, 1.55, -1); garland(k, new THREE.Vector3(x, 0.4, 1.1), new THREE.Vector3(x, 2.5, 1.1), 0, seed + x); }
  const n = Math.round(w / 0.42);
  for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * (w / n), c = stripes[i % 2]; k.box(w / n + 0.01, 0.06, 2.7, c, x, 2.86, 0.05, 0.19); k.box(w / n + 0.01, 0.3, 0.04, c, x, 2.46, 1.38); k.box(w / n * 0.7, 0.09, 0.04, c, x, 2.28, 1.38); }
  for (let i = 0; i < 5; i++) k.box(w * (0.16 + fh(seed, i) * 0.12), 0.1 + fh(seed, i, 1) * 0.08, 1.5 + fh(seed, i, 2) * 0.8, SNOW, -w / 2 + (i + 0.5) * w / 5, 2.95, -0.1, 0.19);
  k.box(w, 0.95, 0.66, WOOD, 0, 0.475, 0.7); k.box(w + 0.2, 0.08, 0.86, DARK, 0, 0.98, 0.7); for (let i = 1; i < n; i += 2) k.box(0.03, 0.9, 0.02, DARK, -w / 2 + i * (w / n), 0.475, 1.04);
  k.box(w, 1.3, 0.08, WOOD, 0, 0.65, -1); garland(k, new THREE.Vector3(-w / 2, 0.86, 1.1), new THREE.Vector3(w / 2, 0.86, 1.1), 0.12, seed, PALETTES[0]); lights(k, new THREE.Vector3(-w / 2, 2.36, 1.44), new THREE.Vector3(w / 2, 2.36, 1.44), 0.1, PALETTES[seed % 5], 0, 0.4);
}
/** A handbell on its handle, mouth down. */
export function handbell(k: Kit, r: number, col = GOLD): void {
  k.cyl(r * 0.5, r, r * 1.5, col, 0, r * 0.75, 0, 0, 0, 0, false, 12); k.cyl(r * 1.04, r * 1.04, r * 0.16, '#f0cc70', 0, r * 0.1, 0, 0, 0, 0, false, 12); k.ball(r * 0.5, col, 0, r * 1.5, 0, false, 0.5); k.box(r * 0.3, r * 1.3, r * 0.3, DARK, 0, r * 2.2, 0); k.box(r * 0.42, r * 0.2, r * 0.42, col, 0, r * 2.85, 0);
}
