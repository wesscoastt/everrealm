import * as THREE from 'three';
import { realmNow } from './clock';
import { heightAt, SEA } from './terrain';
import { inWorld, WMAX_X, WMAX_Z, WMIN } from './VoxelWorld';

// The deep sea's swell, and its storms (owner, Christmas 2026: "add big storms at sea with water tornados", "big waves
// too deep at sea"). One sum, worked twice: here for whatever floats on it, and in the water's shader (world/water.ts)
// for how it looks. Both run off the realm's clock, so everybody out there is on the same wave, sees the same storm and
// has the same waterspout coming at them, and no server has to say so.
//
// The big waves are for open water only. They come up from about seventy blocks off the land and are at their full
// height by two hundred and sixty, so no harbour, beach or bathing place knows anything about them.

// ------------------------------------------------------------------------------------------- Where the sea's open

const STEP = 64, W = Math.floor((WMAX_X - WMIN) / STEP), H = Math.floor((WMAX_Z - WMIN) / STEP);
const FROM = 70, FULL = 260;
const open = new Uint8Array(W * H);
export const OPEN_MAP = new THREE.DataTexture(open, W, H, THREE.RedFormat);
OPEN_MAP.magFilter = OPEN_MAP.minFilter = THREE.LinearFilter; OPEN_MAP.unpackAlignment = 1; OPEN_MAP.needsUpdate = true;

const far = new Float32Array(W * H);
let row = 0;
/** Things built out on the water that the land's own heights know nothing of: x, z, how far they reach. */
let built: [number, number, number][] = [];
export function seaBuilt(list: [number, number, number][]): void { built = list; }

/** Survey the world for open sea, a few milliseconds of it at a time. True once it's done. */
export function surveySea(ms = 3): boolean {
  if (row > H) return true;
  const t = performance.now();
  while (row < H) {
    const z = WMIN + (row + 0.5) * STEP;
    for (let i = 0; i < W; i++) { const x = WMIN + (i + 0.5) * STEP; far[i + row * W] = inWorld(x, z) && heightAt(x, z) <= SEA - 3 ? 1e6 : 0; }
    row++;
    if (performance.now() - t > ms) return false;
  }
  for (const [x, z, r] of built) {
    const n = Math.ceil(r / STEP), ci = Math.floor((x - WMIN) / STEP), cj = Math.floor((z - WMIN) / STEP);
    for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) if (i >= 0 && j >= 0 && i < W && j < H) far[i + j * W] = 0;
  }
  // How far to the nearest land from everywhere, in two passes
  const d = STEP * Math.SQRT2;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    let v = far[i + j * W];
    if (i) v = Math.min(v, far[i - 1 + j * W] + STEP);
    if (j) { v = Math.min(v, far[i + (j - 1) * W] + STEP); if (i) v = Math.min(v, far[i - 1 + (j - 1) * W] + d); if (i < W - 1) v = Math.min(v, far[i + 1 + (j - 1) * W] + d); }
    far[i + j * W] = v;
  }
  for (let j = H - 1; j >= 0; j--) for (let i = W - 1; i >= 0; i--) {
    let v = far[i + j * W];
    if (i < W - 1) v = Math.min(v, far[i + 1 + j * W] + STEP);
    if (j < H - 1) { v = Math.min(v, far[i + (j + 1) * W] + STEP); if (i < W - 1) v = Math.min(v, far[i + 1 + (j + 1) * W] + d); if (i) v = Math.min(v, far[i - 1 + (j + 1) * W] + d); }
    far[i + j * W] = v;
  }
  for (let k = 0; k < far.length; k++) { const s = Math.max(0, Math.min(1, (far[k] - FROM) / (FULL - FROM))); open[k] = Math.round(s * s * (3 - 2 * s) * 255); }
  OPEN_MAP.needsUpdate = true;
  row = H + 1;
  return true;
}

/** How open the sea is here: 0 by the land, 1 well out. The same soft sum the shader's picture of it gives. */
export function openAt(x: number, z: number): number {
  if (row <= H) return 0;
  const u = Math.max(0, Math.min(W - 1.001, (x - WMIN) / STEP - 0.5)), v = Math.max(0, Math.min(H - 1.001, (z - WMIN) / STEP - 0.5));
  const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = i + j * W;
  return ((open[k] * (1 - a) + open[k + 1] * a) * (1 - b) + (open[k + W] * (1 - a) + open[k + W + 1] * a) * b) / 255;
}

// ------------------------------------------------------------------------------------------- The storms

/** The seas a storm can cross, end to end, all of it open water. */
const TRACKS: [number, number, number, number][] = [
  [4300, -1700, 4300, 2500], [-2000, -2900, 3300, -2900], [-2900, -2300, -2800, 800], [-2800, 4100, 3000, 4100],
  [10300, -2300, 10500, -200], [-2900, 7300, -2850, 10700], [5600, -2950, 10900, -2950],
];
const NAMES = ['Old Shuck', 'Long Meg', 'The Coal Cart', 'Aunt Dorcas', 'The Tin Drum', 'Parson’s Temper', 'The Washday', 'Black Anna', 'The Bad Penny', 'Tom Bawcock', 'The Slammed Door', 'Two Kettles', 'The Bull', 'Mother-in-Law', 'The Late Mail', 'Nine Ropes'];
/** Seconds from one storm's start to the next on a track, how long each lasts, and how long it takes to blow up and blow out. */
const EVERY = 1560, LASTS = 1080, RISE = 110;
/** How far a storm reaches, in blocks: full strength inside half of it. */
export const STORM_R = 330;

export interface SeaStorm { id: string; name: string; x: number; z: number; /** 0 to 1. */ k: number; /** Seconds since it began, and till it's over. */ age: number; left: number; seed: number }
export interface Spout { id: string; x: number; z: number; /** 0 not there .. 1 a full column from the sea to the cloud. */ k: number; seed: number }

const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** A storm raised by hand, for a test or a scene. */
let raised: { x: number; z: number; at: number } | null = null;
export function raiseStorm(x: number, z: number): void { raised = { x, z, at: realmNow() / 1000 - RISE }; }

let stormsAt = -1, stormList: SeaStorm[] = [];
/** The storms blowing now. */
export function seaStorms(now = realmNow() / 1000): SeaStorm[] {
  if (Math.abs(now - stormsAt) < 0.05) return stormList;
  stormsAt = now; stormList = [];
  const strength = (age: number) => { const s = Math.max(0, Math.min(1, Math.min(age, LASTS - age) / RISE)); return s * s * (3 - 2 * s); };
  TRACKS.forEach(([x0, z0, x1, z1], i) => {
    const t = now + (i * EVERY) / TRACKS.length, n = Math.floor(t / EVERY), age = t - n * EVERY;
    if (age >= LASTS) return;
    const seed = n * 13 + i * 101, len = Math.hypot(x1 - x0, z1 - z0), run = Math.min(len, 1.5 * LASTS), back = hash(seed + 5) < 0.5;
    let d = hash(seed) * (len - run) + (run * age) / LASTS;
    if (back) d = len - d;
    const u = d / len;
    stormList.push({ id: `${i}:${n}`, name: NAMES[Math.floor(hash(seed + 2) * NAMES.length)], x: x0 + (x1 - x0) * u, z: z0 + (z1 - z0) * u, k: strength(age), age, left: LASTS - age, seed });
  });
  if (raised) { const age = now - raised.at; if (age < LASTS) stormList.push({ id: 'raised:' + Math.floor(raised.at), name: 'Long Meg', x: raised.x, z: raised.z, k: strength(age), age, left: LASTS - age, seed: 77 }); }
  return stormList;
}

/** How hard it's blowing here: 0 out of any storm, 1 in the thick of one. */
export function stormAt(x: number, z: number): number {
  let k = 0;
  for (const s of seaStorms()) { const u = Math.max(0, Math.min(1, (STORM_R - Math.hypot(x - s.x, z - s.z)) / (STORM_R * 0.5))); k = Math.max(k, s.k * u * u * (3 - 2 * u)); }
  return k;
}

/** Each storm's waterspouts: three, each coming down out of the cloud, walking about the storm for a while and going up again. */
const WALK = 150;
export function spoutsOf(s: SeaStorm): Spout[] {
  const out: Spout[] = [];
  for (let i = 0; i < 3; i++) {
    const t = s.age + i * (WALK / 3) + hash(s.seed + i) * 20, n = Math.floor(t / WALK), u = (t - n * WALK) / WALK, q = s.seed * 3 + i * 17 + n * 7;
    // (one walk: from a point round the storm, across it on a wandering line)
    const a = hash(q) * 6.283, b = a + 2.2 + hash(q + 1) * 1.9, r = STORM_R * 0.62;
    const x = s.x + (Math.cos(a) * (1 - u) + Math.cos(b) * u) * r + Math.sin(t * 0.11 + q) * 24 + Math.sin(t * 0.047 + q * 2) * 30;
    const z = s.z + (Math.sin(a) * (1 - u) + Math.sin(b) * u) * r + Math.cos(t * 0.09 + q) * 24 + Math.cos(t * 0.053 + q * 3) * 30;
    const life = Math.max(0, Math.min(1, Math.min(u, 0.94 - u) * WALK / 14)), k = life * life * (3 - 2 * life) * Math.max(0, Math.min(1, (s.k - 0.5) * 3)) * Math.max(0, Math.min(1, (openAt(x, z) - 0.5) * 4));
    if (k > 0.01) out.push({ id: `${s.id}:${i}:${n}`, x, z, k, seed: q });
  }
  return out;
}

// ------------------------------------------------------------------------------------------- The waves

/** Direction x, z, crest to crest in blocks, and its share of the height. */
const SEAS: [number, number, number, number][] = [[0.86, 0.51, 102, 0.42], [0.55, 0.835, 61, 0.28], [0.99, 0.14, 38, 0.19], [0.28, 0.96, 24, 0.11]];
const K = SEAS.map(([, , len]) => (2 * Math.PI) / len);
/** Radians a second: long waves run faster, as they do. */
const PACE = K.map((k) => Math.sqrt(9.8 * k) * 0.8);
/** The height of the deep sea on an ordinary day, and what a storm puts on it. */
const FAIR = 1.6, STORM = 4.6;

/** Quiet water: a ferry's or an island's own lee (x, z, how far). The deck people walk on doesn't move with the sea. */
const calm = [0, 1, 2, 3].map(() => new THREE.Vector4(1e7, 1e7, 1, 0));
/** Two ships lashed together make a lee of their own (game/Boarding.ts): it comes before the others. */
export const lashedAt: { spot: { x: number; z: number; r: number } | null } = { spot: null };
export function calmSpots(list: { x: number; z: number; r: number }[]): void { if (lashedAt.spot) list = [lashedAt.spot, ...list]; calm.forEach((c, i) => { const s = list[i]; c.set(s?.x ?? 1e7, s?.z ?? 1e7, s?.r ?? 1, 0); }); }

export const SWELL = {
  uOpenMap: { value: OPEN_MAP as THREE.Texture },
  /** Each wave's place in its run, now. */
  uPhase: { value: new THREE.Vector4() },
  /** The nearest storms: x, z, strength. */
  uStorm: { value: [0, 1].map(() => new THREE.Vector3(1e7, 1e7, 0)) },
  uCalm: { value: calm },
  /** All of it, up from nothing as the survey's done. */
  uSwell: { value: 0 },
};

/** Each frame: the sea moves on, and the nearest storms to here are the ones it's told about. */
export function moveSea(dt: number, x: number, z: number): void {
  const t = realmNow() / 1000, p = PACE.map((w) => (w * t) % (Math.PI * 2));
  SWELL.uPhase.value.set(p[0], p[1], p[2], p[3]);
  const near = seaStorms(t).map((s) => ({ s, d: Math.hypot(s.x - x, s.z - z) })).sort((a, b) => a.d - b.d);
  SWELL.uStorm.value.forEach((v, i) => { const n = near[i]; if (n) v.set(n.s.x, n.s.z, n.s.k); else v.set(1e7, 1e7, 0); });
  if (surveySea()) SWELL.uSwell.value = Math.min(1, SWELL.uSwell.value + dt * 0.25);
}

/** How high the waves run here, about (0 in by the land). */
export function swellSize(x: number, z: number): number {
  const on = SWELL.uSwell.value;
  if (on <= 0) return 0;
  let a = openAt(x, z);
  if (a <= 0) return 0;
  for (const c of calm) { const u = Math.max(0, Math.min(1, (Math.hypot(x - c.x, z - c.y) - c.z) / 70)); a *= 0.12 + 0.88 * u * u * (3 - 2 * u); }
  return a * on * (FAIR + STORM * stormAt(x, z));
}

/** How far the sea stands above or below its level here, now. */
export function swellAt(x: number, z: number): number {
  const a = swellSize(x, z);
  if (a <= 0.001) return 0;
  const P = SWELL.uPhase.value; let h = 0;
  for (let i = 0; i < 4; i++) { const [dx, dz, , part] = SEAS[i], s = Math.sin((x * dx + z * dz) * K[i] - P.getComponent(i)) * 0.5 + 0.5; h += part * (2 * Math.pow(s, 1.5) - 0.85); }
  return h * a;
}

const f = (n: number) => n.toFixed(6);
/** The same sum for a vertex: vec4(height, slope x, slope z, how high the waves run here). */
export const SWELL_GLSL = /* glsl */`
uniform sampler2D uOpenMap; uniform vec4 uPhase, uCalm[4]; uniform vec3 uStorm[2]; uniform float uSwell;
vec4 swell(vec2 p) {
  if (uSwell <= 0.0) return vec4(0.0);
  float a = texture2D(uOpenMap, (p - ${f(WMIN)}) / vec2(${f(W * STEP)}, ${f(H * STEP)})).r;
  if (a <= 0.0) return vec4(0.0);
  for (int i = 0; i < 4; i++) a *= mix(0.12, 1.0, smoothstep(0.0, 70.0, distance(p, uCalm[i].xy) - uCalm[i].z));
  float st = 0.0;
  for (int i = 0; i < 2; i++) st = max(st, uStorm[i].z * smoothstep(0.0, ${f(STORM_R * 0.5)}, ${f(STORM_R)} - distance(p, uStorm[i].xy)));
  a *= uSwell * (${f(FAIR)} + ${f(STORM)} * st);
  float h = 0.0; vec2 g = vec2(0.0);
${SEAS.map(([dx, dz, , part], i) => `  { float ph = dot(p, vec2(${f(dx)}, ${f(dz)})) * ${f(K[i])} - uPhase.${'xyzw'[i]}, s = sin(ph) * 0.5 + 0.5, r = sqrt(s); h += ${f(part)} * (2.0 * s * r - 0.85); g += vec2(${f(dx)}, ${f(dz)}) * (${f(part * K[i] * 1.5)} * r * cos(ph)); }`).join('\n')}
  return vec4(h * a, g * a, a);
}`;
