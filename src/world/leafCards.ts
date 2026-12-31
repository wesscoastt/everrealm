import * as THREE from 'three';
import { LIGHT } from './light';
import { SNOW_GLSL, SNOW_UNIFORMS } from './snow';

// Leaves that stand out from the trees (the look, Christmas 2026: "a visual overhaul where able, a cozy beautiful
// game"). A tree's crown is still leaf blocks, and that's what you climb, cut and stand under; over every one of them
// that the air reaches, two crossed sprays of leaves now stand a little proud of the block, each lit as part of one
// round crown. So a tree, a hedge or a bush has a soft ragged edge and a light side and a shade side, not a cube's.
//
// The mesher finds the blocks (world/meshCore.ts, the l* arrays); this draws a chunk of them in one go. They shrink
// away with distance, where the blocks alone read the same, so a far wood costs nothing more than it did.

/** Where the sprays are gone, in blocks (they start shrinking at seven tenths of it): further with the fine picture on. */
const REACH = { value: 88 };
export const leafReach = (fine: boolean): number => (REACH.value = fine ? 88 : 48);
const CELL = 64, KINDS = 10;

/** Sprays for the ten kinds, in the order the mesher numbers them: oak, birch, pine, willow, ash, cypress, maple, larch, yew, great sallow. */
const PAINT: { shades: string[]; n: number; leaf: [number, number]; hang?: boolean; needles?: boolean }[] = [
  { shades: ['#36602c', '#487a36', '#5c9142', '#78aa52', '#92bf66'], n: 118, leaf: [4.6, 2.7] },
  { shades: ['#5a7f34', '#6f9640', '#88ad50', '#a4c566', '#bcd680'], n: 128, leaf: [3.6, 2.4] },
  { shades: ['#23483a', '#2f5a44', '#3e6e50', '#528462', '#6a9a74'], n: 120, leaf: [6.2, 0.9], needles: true },
  { shades: ['#4c6a38', '#5f8044', '#789a54', '#92b266', '#aec684'], n: 96, leaf: [6.4, 1.5], hang: true },
  { shades: ['#4e6e34', '#648640', '#7e9e4e', '#9cb864', '#bcd284'], n: 120, leaf: [5.6, 1.5] },
  { shades: ['#1f4a3a', '#2c5e48', '#3c7658', '#54906c', '#76aa86'], n: 124, leaf: [5.4, 0.8], hang: true },
  { shades: ['#8a3018', '#b04a1c', '#d06a24', '#e48c34', '#f2b250'], n: 112, leaf: [4.4, 3.3] },
  { shades: ['#8a6a20', '#a8862a', '#c8a438', '#dcbc50', '#ecd478'], n: 118, leaf: [5.2, 0.8], needles: true },
  { shades: ['#16302a', '#1f4032', '#2c543c', '#3e6a48', '#567f56'], n: 130, leaf: [4.6, 1.1], needles: true },
  { shades: ['#5e7c4a', '#769458', '#92ae6c', '#b0c688', '#ccdcaa'], n: 104, leaf: [6.8, 1.6], hang: true },
];

function paint(): THREE.Texture {
  const c = document.createElement('canvas'); c.width = CELL * KINDS; c.height = CELL;
  const x = c.getContext('2d')!;
  let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  PAINT.forEach((P, k) => {
    x.save(); x.beginPath(); x.rect(k * CELL, 0, CELL, CELL); x.clip();
    for (let i = 0; i < P.n; i++) {
      // from the shade at the back to the lit tips in front; thick in the middle, ragged at the rim
      const t = i / P.n, a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * (CELL / 2 - 5) * (0.72 + 0.28 * rnd());
      const cx = k * CELL + CELL / 2 + Math.cos(a) * r, cy = CELL / 2 + Math.sin(a) * r;
      const up = 1 - cy / CELL, shade = P.shades[Math.max(0, Math.min(4, Math.floor(t * 3.2 + up * 1.6 + rnd() * 0.9 - 0.3)))];
      const [len, wid] = P.leaf;
      x.save(); x.translate(cx, cy); x.rotate(P.hang ? Math.PI / 2 + (rnd() - 0.5) * 0.7 : P.needles ? a + (rnd() - 0.5) * 0.9 : rnd() * 6.28);
      x.fillStyle = shade;
      x.beginPath(); x.moveTo(-len, 0); x.quadraticCurveTo(0, -wid * 1.7, len, 0); x.quadraticCurveTo(0, wid * 1.7, -len, 0); x.fill();
      if (!P.needles && t > 0.45) { x.strokeStyle = 'rgba(235,245,190,0.28)'; x.lineWidth = 0.7; x.beginPath(); x.moveTo(-len * 0.7, 0); x.lineTo(len * 0.7, 0); x.stroke(); }
      x.restore();
    }
    x.restore();
  });
  // Every leaf's edge hard, and its colour run on under the clear parts, so no pale rim shows when it's drawn small
  const im = x.getImageData(0, 0, c.width, c.height), d = im.data, W = c.width, H = c.height;
  const out = new Uint8Array(d.length);
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const i = (py * W + px) * 4, o = ((H - 1 - py) * W + px) * 4, k = Math.floor(px / CELL), solid = d[i + 3] > 110;
    const mid = new THREE.Color(PAINT[k].shades[1]);
    if (solid) { const q = 255 / d[i + 3]; for (let j = 0; j < 3; j++) out[o + j] = Math.min(255, d[i + j] * (d[i + 3] < 250 ? Math.min(q, 1.02) : 1)); out[o + 3] = 255; }
    else { mid.convertLinearToSRGB(); out[o] = mid.r * 255; out[o + 1] = mid.g * 255; out[o + 2] = mid.b * 255; out[o + 3] = 0; }
  }
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

/** Two sprays crossed, as one corner list: x and y across the spray, z which of the two. */
function cardGeometry(): { corner: THREE.BufferAttribute; index: THREE.BufferAttribute } {
  const p: number[] = [], idx: number[] = [];
  for (let q = 0; q < 2; q++) { const b = q * 4; p.push(-1, -1, q, 1, -1, q, 1, 1, q, -1, 1, q); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  return { corner: new THREE.BufferAttribute(new Float32Array(p), 3), index: new THREE.BufferAttribute(new Uint16Array(idx), 1) };
}

let mat: THREE.MeshLambertMaterial | null = null, geo: ReturnType<typeof cardGeometry> | null = null;

function material(time: { value: number }): THREE.MeshLambertMaterial {
  if (mat) return mat;
  mat = new THREE.MeshLambertMaterial({ map: paint(), alphaTest: 0.42, side: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => {
    s.uniforms.uTime = time; s.uniforms.uReach = REACH;
    s.uniforms.uKeyDir = LIGHT.uKeyDir; s.uniforms.uKeyColor = LIGHT.uKeyColor; s.uniforms.uClear = LIGHT.uClear;
    for (const k of SNOW_UNIFORMS) s.uniforms[k] = LIGHT[k];
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
uniform float uTime, uReach;
attribute vec3 iAt;
attribute vec4 iCol;
attribute vec4 iOut;
varying vec3 vTint;
varying vec3 vSnP;
varying float vUp;`)
      .replace('#include <uv_vertex>', `vMapUv = vec2((position.x * (iOut.w > 0.0 ? 0.5 : -0.5) + 0.5 + floor(iCol.a * 255.0 + 0.5)) / ${KINDS.toFixed(1)}, position.y * 0.5 + 0.5);`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(iOut.xyz + vec3(0.0, 0.12, 0.0));')
      .replace('#include <begin_vertex>', `float far = distance(cameraPosition.xz, iAt.xz);
float size = 1.12 * (1.0 - smoothstep(uReach * 0.7, uReach, far)) * smoothstep(0.4, 1.6, distance(cameraPosition, iAt));
// The first spray lies over the block's outer face, the second stands across it
vec3 away = normalize(iOut.xyz + vec3(0.001, 0.0, 0.0));
float turn = atan(away.z, away.x) + 1.5708 + iOut.w * 0.55 + position.z * 1.5708;
vec3 side = vec3(cos(turn), 0.0, sin(turn)), rise = normalize(vec3(-side.z * (position.z - 0.5) * 0.7, 1.0, side.x * (position.z - 0.5) * 0.7));
vec3 transformed = iAt + away * (0.58 - position.z * 0.34) + (side * position.x + rise * position.y) * size;
// The whole crown leans with the wind, and each spray has its own flutter
float ph = iAt.x * 0.31 + iAt.z * 0.23 + iAt.y * 0.17, gust = sin(iAt.x * 0.05 + iAt.z * 0.035 - uTime * 0.9) * 0.5 + 0.5;
transformed.x += sin(uTime * 1.6 + ph) * 0.045 + position.y * (sin(uTime * 2.7 + ph * 5.0) * 0.035 + gust * 0.06);
transformed.z += cos(uTime * 1.25 + ph * 1.3) * 0.04 + position.x * sin(uTime * 2.2 + ph * 7.0) * 0.03;
transformed.y += sin(uTime * 2.1 + ph * 0.7) * 0.02;
vTint = iCol.rgb * 2.0;
vSnP = iAt;
vUp = objectNormal.y * 0.6 + position.y * 0.4;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;')
      .replace('#include <common>', `#include <common>
varying vec3 vTint;
varying vec3 vSnP;
varying float vUp;
uniform vec3 uKeyDir, uKeyColor;
uniform float uClear;
${SNOW_GLSL}`)
      .replace('#include <color_fragment>', `diffuseColor.rgb *= vTint;
if (uSnow > 0.01) {
  float lies = snowLies(vSnP.xz) * snowOpen(vSnP + vec3(0.0, 0.7, 0.0));
  if (lies > 0.02) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.02, 1.07, 1.16) * (0.66 + 0.5 * smoothstep(0.02, 0.3, sampledDiffuseColor.g)), lies * smoothstep(0.15, 0.75, vUp + (snH(floor(vMapUv * 256.0)) - 0.5) * 0.7) * 0.85);
}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
vec3 eyeW = normalize((vec4(-vViewPosition, 0.0) * viewMatrix).xyz);
totalEmissiveRadiance += diffuseColor.rgb * uKeyColor * vec3(1.05, 1.0, 0.6) * pow(max(dot(eyeW, uKeyDir), 0.0), 4.0) * uClear * 0.7;`);
  };
  mat.customProgramCacheKey = () => 'everrealm-leafcards';
  return mat;
}

export interface LeafArrays { lPos: Float32Array; lCol: Uint8Array; lOut: Int8Array }

/** A chunk's sprays, or null where nothing's in leaf. */
export function buildLeafCards(a: LeafArrays, time: { value: number }): THREE.Mesh | null {
  const n = a.lPos.length / 3;
  if (!n) return null;
  geo ??= cardGeometry();
  const g = new THREE.InstancedBufferGeometry();
  g.instanceCount = n;
  g.setAttribute('position', geo.corner); g.setIndex(geo.index);
  g.setAttribute('normal', geo.corner); // (never read, iOut is; without one three takes the shape for a flat-shaded one)
  g.setAttribute('iAt', new THREE.InstancedBufferAttribute(a.lPos, 3));
  g.setAttribute('iCol', new THREE.InstancedBufferAttribute(a.lCol, 4, true));
  g.setAttribute('iOut', new THREE.InstancedBufferAttribute(a.lOut, 4, true));
  const box = new THREE.Box3();
  for (let i = 0; i < n; i++) { const x = a.lPos[i * 3], y = a.lPos[i * 3 + 1], z = a.lPos[i * 3 + 2]; if (x < box.min.x) box.min.x = x; if (y < box.min.y) box.min.y = y; if (z < box.min.z) box.min.z = z; if (x > box.max.x) box.max.x = x; if (y > box.max.y) box.max.y = y; if (z > box.max.z) box.max.z = z; }
  box.expandByScalar(1);
  g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
  const m = new THREE.Mesh(g, material(time));
  m.receiveShadow = true;
  return m;
}
