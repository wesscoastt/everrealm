import * as THREE from 'three';
import { regionAt, type RegionId } from './terrain';
import { WATER_LEVEL } from './grid';
import { LIGHT } from './light';

// Snow lying on the land while the Frostfair's on (game/Festivals.ts sets how much): on the ground, the leaves, the
// grass, every roof, and the far hills. It's laid by the shaders over whatever's there, so nothing in the world is
// changed and it's all gone the day after. Where it falls is a map of the whole world, a texel to sixty blocks, drawn
// once from the regions: the cold country and not the Barrens, Kell's kiln or the southern seas, with the snow line
// breaking up into patches between them. What's under a roof stays clear of it (a second map, of what stands overhead
// round the camera, that wraps round as you walk so only its new edge is ever drawn).

/** How deep it lies in each region that gets any. */
const DEPTH: Partial<Record<RegionId, number>> = {
  greenwake: 1, crownroad: 1, brambledeep: 0.95, verandah: 0.9, saltwind: 0.9, gannet: 1, wrath: 0.85, tolmen: 1, starfall: 1, sickle: 1, inkholm: 0.7,
  held: 1, greywaste: 1, amberwold: 0.95, sunder: 0.75, debatable: 1,
};

const BOX = { x: -4200, z: -6200, w: 20400, d: 14400 }, MW = 340, MH = 240;
/** Blocks a side of the overhead map, and how far from the camera it's trusted. */
const N = 128, REACH = 54;

export const SNOW_UNIFORMS = ['uSnow', 'uSnowMap', 'uSnowCover', 'uSnowAt'] as const;
/** For any fragment shader: how much snow lies at a point of the world, whether it's open to the sky, and its drifts and colour. */
export const SNOW_GLSL = /* glsl */`
uniform float uSnow;
uniform sampler2D uSnowMap, uSnowCover;
uniform vec2 uSnowAt;
float snH(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float snN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(snH(i), snH(i + vec2(1.0, 0.0)), f.x), mix(snH(i + vec2(0.0, 1.0)), snH(i + vec2(1.0, 1.0)), f.x), f.y); }
float snowLies(vec2 xz) { return uSnow * texture2D(uSnowMap, (xz - vec2(${BOX.x.toFixed(1)}, ${BOX.z.toFixed(1)})) / vec2(${BOX.w.toFixed(1)}, ${BOX.d.toFixed(1)})).r; }
float snowOpen(vec3 p) {
  vec2 d = abs(p.xz - uSnowAt);
  return (max(d.x, d.y) < ${REACH.toFixed(1)} ? step(texture2D(uSnowCover, (floor(p.xz) + 0.5) / ${N.toFixed(1)}).r - 0.6, p.y) : 1.0) * step(${(WATER_LEVEL - 0.14).toFixed(2)}, p.y);
}
// Drifts: the snow's edge goes along the paint's own pixels (a sixteenth of a block), never a soft smear. thin: how much
// is trodden or blown off (0 a lawn, 1 a swept street)
float snowDrift(vec2 xz, float lies, float thin) {
  vec2 q = floor(xz * 16.0) / 16.0;
  float n = snN(q * 0.21) * 0.45 + snN(q * 0.83 + 9.0) * 0.35 + snH(q * 16.0) * 0.2;
  return smoothstep(1.02 - lies * 0.98 + thin * 0.5, 1.12 - lies * 0.98 + thin * 0.5, n + 0.1);
}
// (brighter than white paint and a little blue: it came out a dull grey under a fair sky, and cream in the sun)
vec3 snowCol(vec2 xz) { return vec3(1.12, 1.16, 1.24) * mix(vec3(0.80, 0.87, 0.97), vec3(0.97, 0.985, 1.0), snN(xz * 0.37 + 4.0) * 0.55 + snH(floor(xz * 16.0)) * 0.12 + 0.33); }
`;

/** Give a roof's material snow: on every slope that faces up, with the tiles showing through at the edges of the drifts. */
export function snowRoof<M extends THREE.Material>(m: M): M {
  m.onBeforeCompile = (s) => {
    snowTextures();
    for (const k of SNOW_UNIFORMS) s.uniforms[k] = LIGHT[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSnP;\nvarying float vSnUp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSnP = (modelMatrix * vec4(position, 1.0)).xyz; vSnUp = (modelMatrix * vec4(normal, 0.0)).y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vSnP;\nvarying float vSnUp;\n${SNOW_GLSL}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
if (uSnow > 0.01 && vSnUp > 0.3) {
  float lies = snowLies(vSnP.xz);
  // (along the slope as well as across it, so a steep roof's drifts don't stretch)
  float k = lies > 0.02 ? snowDrift(vSnP.xz + vec2(0.0, vSnP.y * 0.7), lies, 0.16) : 0.0;
  diffuseColor.rgb = mix(diffuseColor.rgb, snowCol(vSnP.xz + vSnP.y), k * 0.96);
}`);
  };
  m.customProgramCacheKey = () => 'everrealm-snowroof';
  return m;
}

let map: THREE.DataTexture | null = null, row = 0;
let cover: THREE.DataTexture | null = null, at: [number, number] | null = null, roll = 0;
let target = 0;

/** The textures, there from the start (a shader that names them needs something bound). */
export function snowTextures(): void {
  if (map) return;
  map = new THREE.DataTexture(new Uint8Array(MW * MH), MW, MH, THREE.RedFormat);
  map.magFilter = map.minFilter = THREE.LinearFilter; map.unpackAlignment = 1; map.needsUpdate = true;
  cover = new THREE.DataTexture(new Float32Array(N * N).fill(-1e4), N, N, THREE.RedFormat, THREE.FloatType);
  cover.magFilter = cover.minFilter = THREE.NearestFilter; cover.wrapS = cover.wrapT = THREE.RepeatWrapping; cover.needsUpdate = true;
  LIGHT.uSnowMap.value = map; LIGHT.uSnowCover.value = cover;
}

/** Snow on, or off (0 to 1). now: at once, as you come into the world. */
export function setSnow(v: number, now = false): void { target = v; if (now) LIGHT.uSnow.value = v; }
/** It snows here while it's on (world/weather.ts turns the rain to snow), and it lies. */
export const snowsIn = (r: RegionId): boolean => target > 0 && (DEPTH[r] ?? 0) > 0.5;

/** Snow underfoot at a point: lying here, and nothing over it. */
export function snowUnder(x: number, y: number, z: number): boolean {
  if (LIGHT.uSnow.value < 0.3 || !cover || (DEPTH[regionAt(x, z).a] ?? 0) < 0.5 || y < WATER_LEVEL) return false;
  const w = (v: number) => ((Math.floor(v) % N) + N) % N;
  return y > (cover.image.data as Float32Array)[w(x) + w(z) * N] - 0.6;
}

/** Keep both maps up as you move. overhead: the height of the highest thing over a column that would keep the snow off. */
export function updateSnow(dt: number, x: number, z: number, overhead: ((x: number, z: number) => number) | null): void {
  const u = LIGHT.uSnow;
  if (u.value !== target) u.value = Math.abs(u.value - target) < 0.002 ? target : u.value + Math.max(-dt * 0.2, Math.min(dt * 0.2, target - u.value));
  if ((u.value <= 0 && target <= 0) || !map || !cover) return;
  // The country it lies on: the whole world's, a few rows a frame, once
  if (row < MH) {
    const a = map.image.data as Uint8Array;
    for (let n = 0; n < 8 && row < MH; n++, row++) for (let i = 0; i < MW; i++) a[i + row * MW] = Math.round(255 * (DEPTH[regionAt(BOX.x + ((i + 0.5) / MW) * BOX.w, BOX.z + ((row + 0.5) / MH) * BOX.d).a] ?? 0));
    map.needsUpdate = true;
  }
  if (!overhead) return;
  const a = cover.image.data as Float32Array, cx = Math.floor(x), cz = Math.floor(z), h = N / 2, wrap = (v: number) => ((v % N) + N) % N;
  let changed = false;
  const set = (ix: number, iz: number) => { const v = overhead(ix + 0.5, iz + 0.5), k = wrap(ix) + wrap(iz) * N; if (a[k] !== v) { a[k] = v; changed = true; } };
  if (!at || Math.max(Math.abs(cx - at[0]), Math.abs(cz - at[1])) > 24) {
    for (let j = -h; j < h; j++) for (let i = -h; i < h; i++) set(cx + i, cz + j);
  } else {
    // The columns and rows just come into reach
    for (let i = at[0] + 1; i <= cx; i++) for (let j = -h; j < h; j++) set(i + h - 1, cz + j);
    for (let i = at[0] - 1; i >= cx; i--) for (let j = -h; j < h; j++) set(i - h, cz + j);
    for (let j = at[1] + 1; j <= cz; j++) for (let i = -h; i < h; i++) set(cx + i, j + h - 1);
    for (let j = at[1] - 1; j >= cz; j--) for (let i = -h; i < h; i++) set(cx + i, j - h);
    // And round again, a few rows at a time, as the land loads and things are built
    for (let n = 0; n < 2; n++) { roll = (roll + 1) % N; for (let i = -h; i < h; i++) set(cx + i, cz - h + roll); }
  }
  at = [cx, cz];
  LIGHT.uSnowAt.value.set(cx + 0.5, cz + 0.5);
  if (changed) cover.needsUpdate = true;
}
