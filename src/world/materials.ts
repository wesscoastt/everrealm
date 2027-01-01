import * as THREE from 'three';
import { T } from './blocks';
import { LIGHT } from './light';
import { SNOW_GLSL, SNOW_UNIFORMS, snowTextures } from './snow';
import { COVER_N } from './precip';
import { WATER_LEVEL } from './grid';

/** Where the water's surface lies on every sea, lake and river at the sea's level. */
const WATER_TOP = WATER_LEVEL - 0.14;

/** Where feet and wheels go: the snow's thin on these. */
const TRODDEN = [T.Path, T.Cobble, T.StoneBrick, T.MossyCobble, T.Gravel, T.Flagstone, T.BrickPave, T.Planks, T.DarkPlanks, T.Farmland];

export interface SharedUniforms {
  uTime: { value: number };
  uGlow: { value: number };
  uSunDir: { value: THREE.Vector3 };
  uSkyColor: { value: THREE.Color };
  uSunColor: { value: THREE.Color };
  /** 0 outdoors .. 1 with the camera inside a building: window glass turns see-through. */
  uIndoor: { value: number };
  /** The sky's share of the light on what's out of doors, and on what's in a room (GameWorld.lightRooms). */
  uRooms: { value: THREE.Vector2 };
  /**
   * Where the loaded chunks hand over to the far terrain: x and z of the centre, and the radius.
   * Chunks and their water draw only inside it and the far terrain only outside, so the two never
   * overlap (where they did, the same hillside drawn twice flickered in the distance).
   */
  uClip: { value: THREE.Vector3 };
}

export function createSharedUniforms(): SharedUniforms {
  return {
    uTime: { value: 0 },
    uGlow: { value: 0.3 },
    uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.3).normalize() },
    uSkyColor: { value: new THREE.Color('#8fc4ec') },
    uSunColor: { value: new THREE.Color('#fff1d6') },
    uIndoor: { value: 0 },
    uRooms: { value: new THREE.Vector2(1, 1) },
    uClip: { value: new THREE.Vector3(0, 0, 1e9) },
  };
}

/** What the land's shadow is cast by: every block but the glass, so the sun and the moon come in at a window and lie on the floor. */
export function createVoxelShadow(atlas: THREE.DataArrayTexture): THREE.MeshDepthMaterial {
  const mat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uAtlas = { value: atlas };
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aMeta;\nattribute vec2 aUv;\nvarying vec3 vTex;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTex = vec3(aUv, floor(aMeta.x + 0.5));');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nprecision highp sampler2DArray;\nuniform sampler2DArray uAtlas;\nvarying vec3 vTex;')
      .replace('#include <map_fragment>', '#include <map_fragment>\nif (abs(texture(uAtlas, vec3(vTex.xy, floor(vTex.z + 0.5))).a - 160.0 / 255.0) < 0.03) discard;');
  };
  mat.customProgramCacheKey = () => 'everrealm-voxel-shadow-1';
  return mat;
}

/** Lambert material that samples the block texture array and adds leaf sway and emissive masks. */
export function createVoxelMaterial(atlas: THREE.DataArrayTexture, shared: SharedUniforms): THREE.MeshLambertMaterial {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  snowTextures();
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uAtlas = { value: atlas };
    shader.uniforms.uTime = shared.uTime;
    shader.uniforms.uGlow = shared.uGlow;
    shader.uniforms.uIndoor = shared.uIndoor;
    shader.uniforms.uRooms = shared.uRooms;
    shader.uniforms.uClip = shared.uClip;
    for (const k of ['uKeyDir', 'uKeyColor', 'uZenith', 'uHorizon', 'uClear', 'uWet', 'uCover', 'uCoverAt', 'uFine', ...SNOW_UNIFORMS] as const) shader.uniforms[k] = LIGHT[k];
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec2 aMeta;
attribute vec2 aUv;
uniform float uTime;
varying vec2 vClipXZ;
varying float vLayer;
varying float vSway;
varying vec2 vTileUv;
varying float vWorldY;
varying float vFaceUp;
varying float vFaceX;`)
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(position);
if (aMeta.y > 0.5) {
  float ph = position.x * 0.31 + position.z * 0.23 + position.y * 0.17;
  transformed.x += sin(uTime * 1.6 + ph) * 0.045;
  transformed.z += cos(uTime * 1.25 + ph * 1.3) * 0.04;
  transformed.y += sin(uTime * 2.1 + ph * 0.7) * 0.02;
}
vLayer = aMeta.x;
vSway = aMeta.y;
vTileUv = aUv;
vClipXZ = (modelMatrix * vec4(position, 1.0)).xz;
vWorldY = (modelMatrix * vec4(position, 1.0)).y;
// (the blocks' normals are ones in a signed byte, so they come through as a 127th of a step)
vFaceUp = normalize(normal).y;
vFaceX = abs(normalize(normal).x);`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
precision highp sampler2DArray;
uniform sampler2DArray uAtlas;
uniform float uGlow;
uniform float uTime;
uniform float uIndoor;
uniform vec2 uRooms;
uniform vec3 uClip;
varying vec2 vClipXZ;
varying float vLayer;
varying float vSway;
varying vec2 vTileUv;
varying float vWorldY;
varying float vFaceUp;
varying float vFaceX;
uniform vec3 uKeyDir, uKeyColor, uZenith, uHorizon;
uniform float uClear, uWet, uFine;
uniform sampler2D uCover;
uniform vec2 uCoverAt;
float gh(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float gn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gh(i), gh(i + vec2(1.0, 0.0)), f.x), mix(gh(i + vec2(0.0, 1.0)), gh(i + vec2(1.0, 1.0)), f.x), f.y); }
// Light through moving water: the bright net where two sets of ripples draw it together
float net(vec2 p, float t) {
  float a = gn(p + vec2(t * 0.55, t * 0.31)), b = gn(p * 1.27 - vec2(t * 0.42, -t * 0.5) + 7.7);
  float l = 1.0 - abs(a - b) * 5.0; return l > 0.0 ? l * l * l : 0.0;
}
// How much rain has soaked in here: open ground only (world/precip.ts keeps what's overhead near the camera)
float soaked() {
  vec2 q = (floor(vClipXZ) - uCoverAt + 0.5) / ${COVER_N.toFixed(1)};
  float open = q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0 ? step(texture2D(uCover, q).r - 0.6, vWorldY) : 1.0;
  return uWet * open * step(${WATER_TOP.toFixed(2)}, vWorldY);
}
${SNOW_GLSL}
float texLum(vec2 uv) { return dot(texture(uAtlas, vec3(uv, floor(vLayer + 0.5))).rgb, vec3(0.3, 0.55, 0.15)); }
const float FLOW_LAYER = ${T.LitShell}.0;
const float FLOW2_LAYER = ${T.LitAbalone}.0;
const float ROLL_LAYER = ${T.RollShell}.0;`)
      .replace('void main() {', `void main() {
  if (distance(vClipXZ, uClip.xy) > uClip.z) discard;`)
      .replace('#include <map_fragment>', `vec4 texel = texture(uAtlas, vec3(vTileUv, floor(vLayer + 0.5)));
if (texel.a < 0.3) discard;
// Leaves (the swaying blocks) have soft alpha edges, which must not read as glow
float glassMask = abs(texel.a - 160.0 / 255.0) < 0.03 ? 1.0 : 0.0;
// From indoors you look out through the glass (a dither fades it as the camera comes inside)
if (glassMask > 0.5 && uIndoor > 0.01 && fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) < uIndoor) discard;
float emitMask = texel.a < 0.9 && vSway < 0.5 && glassMask < 0.5 ? 1.0 : 0.0;
// Window glass: cool, sky-catching panes by day; the lamplight inside shows as night falls
float nightK = clamp((uGlow - 0.22) / 1.25, 0.0, 1.0);
float lum = dot(texel.rgb, vec3(0.3, 0.5, 0.2));
vec3 dayGlass = vec3(0.42, 0.55, 0.64) * (0.75 + lum * 0.35);
diffuseColor.rgb *= mix(texel.rgb, mix(dayGlass, texel.rgb * 0.35, nightK), glassMask);
// The land's own broad change of colour, warmer here and greener there, so no field is one flat green
if (vFaceUp > 0.5 && vSway < 0.5 && glassMask < 0.5) { float bn = gn(vClipXZ * 0.045) * 0.65 + gn(vClipXZ * 0.19 + 9.0) * 0.35 - 0.5; diffuseColor.rgb *= 1.0 + bn * vec3(0.26, 0.17, 0.10); }
// Weather on old stone (world/weathering.ts puts it in vSway, under a half): moss at a wall's foot and along its top,
// thickest in the joints, and the rain's dark streaks down from the coping
float mossK = 0.0;
if (vSway < 0.5 && abs(vSway) > 0.003) {
  float w = vSway / 0.48;
  // (along the wall, and somewhere else again for each line of wall, or a stepped one wears the same patch at every step)
  float along = vFaceX > 0.5 ? vClipXZ.y + floor(vClipXZ.x + 0.5) * 7.0 : vClipXZ.x + floor(vClipXZ.y + 0.5) * 7.0;
  vec2 wp = vFaceUp > 0.5 ? vClipXZ : vec2(along, vWorldY);
  vec2 wq = (floor(wp * 32.0) + 0.5) / 32.0;
  if (w > 0.0) {
    float n = gn(wq * 0.8 + 11.0) * 0.5 + gn(wq * 2.9) * 0.32 + gn(wq * 9.0 + 5.0) * 0.18, joint = 1.0 - smoothstep(0.03, 0.16, lum);
    float cut = 0.80 - w * 0.54 - joint * 0.1;
    mossK = smoothstep(cut, cut + 0.05, n + (gh(floor(wp * 32.0)) - 0.5) * 0.12 * (1.0 - smoothstep(20.0, 60.0, vViewPosition.z)));
    float g = gh(floor(wp * 32.0) + 3.0) * 0.55 + gn(wq * 5.0) * 0.45;
    vec3 moss = mix(vec3(0.050, 0.080, 0.014), vec3(0.185, 0.240, 0.045), g) * (0.72 + 0.5 * smoothstep(0.0, 0.3, lum));
    diffuseColor.rgb *= 1.0 - w * 0.2; // (damp in the stone round it)
    diffuseColor.rgb = mix(diffuseColor.rgb, moss, mossK * 0.9);
  } else {
    float s = gn(vec2(wq.x * 5.0, 0.5)) * 0.6 + gn(vec2(wq.x * 17.0, 3.5)) * 0.4, fall = -w * (0.75 + 0.5 * gn(vec2(wq.x * 3.0, wq.y * 0.7)));
    diffuseColor.rgb *= 1.0 - smoothstep(0.42, 0.72, s) * fall * vec3(0.44, 0.40, 0.46);
  }
}
// Rain darkens what it soaks into, the ground most
float wetK = uWet > 0.004 ? soaked() * (vFaceUp > 0.5 ? 1.0 : 0.45) * (1.0 - glassMask) * (1.0 - emitMask) : 0.0;
diffuseColor.rgb *= 1.0 - wetK * 0.34;
// Snow (world/snow.ts): over the tops of things out of doors, thin where it's trodden; caught in the leaves; and hanging
// over the lip of a bank
float snowK = 0.0;
if (uSnow > 0.01 && glassMask < 0.5 && emitMask < 0.5) {
  float lies = snowLies(vClipXZ);
  if (lies > 0.02) {
    float L = floor(vLayer + 0.5);
    if (vFaceUp > 0.5) {
      float thin = L == ${T.Ice}.0 ? 3.0 : ${TRODDEN.map((l) => `L == ${l}.0`).join(' || ')} ? 0.98 : vSway > 0.5 ? 0.12 : 0.0;
      snowK = snowDrift(vClipXZ, lies, thin) * (vSway > 0.5 ? 0.94 : 1.0);
    } else if (vSway > 0.5) snowK = step(1.18 - lies * 0.45, snH(floor(vec2(vClipXZ.x + vClipXZ.y, vWorldY) * 16.0)) + fract(vWorldY) * 0.55) * mix(0.22, 0.9, smoothstep(34.0, 80.0, vViewPosition.z)); // (near by, the sprays over it carry the snow: world/leafCards.ts)
    else if (vFaceUp > -0.5 && L == ${T.GrassSide}.0) { float s = floor((vClipXZ.x + vClipXZ.y) * 16.0); snowK = step(1.0 - lies * (0.16 + 0.17 * snH(vec2(s, 3.0)) + 0.08 * snN(vec2(s * 0.2, 1.0))), fract(vWorldY)); }
    if (snowK > 0.01) {
      snowK *= snowOpen(vec3(vClipXZ.x, vWorldY, vClipXZ.y));
      float shade = 0.62 + 0.38 * smoothstep(0.15, 0.8, max(vColor.r, max(vColor.g, vColor.b)));
      // (the land's own tint is multiplied in after this, and it turned snow on a field yellow: taken out here, its shade left in)
      vec3 tint = vColor.rgb / max(max(vColor.r, max(vColor.g, vColor.b)), 0.01);
      diffuseColor.rgb = mix(diffuseColor.rgb, snowCol(vClipXZ) * shade / max(tint, vec3(0.3)), snowK);
    }
  }
}`)
      // Relief: the painting's own lights and darks raised into the block, so mortar sits back and boards have an edge,
      // and a low sun rakes across them. Near the eye only, where it can be seen.
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{
  float rl = uFine * (1.0 - snowK * 0.85) * (1.0 - smoothstep(16.0, 38.0, vViewPosition.z)) * (1.0 - glassMask) * (vSway > 0.5 ? 0.0 : 1.0);
  if (rl > 0.0) {
    const float px = 1.0 / 32.0;
    vec2 c = clamp(vTileUv, px * 1.01, 1.0 - px * 1.01);
    vec2 g = vec2(texLum(c + vec2(px, 0.0)) - texLum(c - vec2(px, 0.0)), texLum(c + vec2(0.0, px)) - texLum(c - vec2(0.0, px)));
    vec3 dp1 = dFdx(-vViewPosition), dp2 = dFdy(-vViewPosition);
    vec2 du1 = dFdx(vTileUv), du2 = dFdy(vTileUv);
    vec3 q1 = cross(dp2, normal), q0 = cross(normal, dp1);
    vec3 tu = q1 * du1.x + q0 * du2.x, tv = q1 * du1.y + q0 * du2.y;
    float m = max(dot(tu, tu), dot(tv, tv));
    if (m > 0.0) normal = normalize(normal - (tu * g.x + tv * g.y) / sqrt(m) * faceDirection * rl * 1.5);
  }
}`)
      // The sea bed: the sun's light drawn into a moving net by the ripples above it, fading with the depth. (It plays on
      // the direct light only, so nothing in shadow or under a roof catches it.)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
// (how far indoors this is rides on the layer's number, under a half: world/meshCore.ts)
reflectedLight.indirectDiffuse *= mix(uRooms.x, uRooms.y, clamp((vLayer - floor(vLayer + 0.5)) / 0.4, 0.0, 1.0));
{
  float down = ${WATER_TOP.toFixed(2)} - vWorldY;
  if (uFine + uUnderSea.w > 0.5 && down > 0.05 && uClear > 0.02) {
    float k = exp(-down * 0.16) * smoothstep(0.05, 0.8, down) * uClear * (1.0 - smoothstep(40.0, 90.0, vViewPosition.z));
    if (k > 0.01) reflectedLight.directDiffuse *= 1.0 + (net(vClipXZ * 0.62 + vWorldY * 0.3, uTime) * 2.1 - 0.28) * k;
  }
}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance += texel.rgb * emitMask * uGlow;
totalEmissiveRadiance += texel.rgb * vec3(1.55, 0.86, 0.34) * glassMask * nightK * 1.05; // (lamplight: amber, not white)
vec3 eyeW = normalize((vec4(-vViewPosition, 0.0) * viewMatrix).xyz); // (from the eye to here, in the world)
// Leaves with the sun behind them: lit through, green-gold
if (vSway > 0.5) totalEmissiveRadiance += diffuseColor.rgb * uKeyColor * vec3(1.05, 1.0, 0.5) * pow(max(dot(eyeW, uKeyDir), 0.0), 5.0) * uClear * 0.55;
// Wet ground gives back the sky, most at a low glance, and pools hold a clear piece of it
if (wetK > 0.01 && vFaceUp > 0.5 && vSway < 0.5) {
  float pool = smoothstep(0.56, 0.68, gn(vClipXZ * 0.23) * 0.7 + gn(vClipXZ * 0.9 + 3.0) * 0.3) * smoothstep(0.35, 0.9, wetK);
  float gl = pow(1.0 - clamp(-eyeW.y, 0.0, 1.0), 4.0);
  vec3 up = reflect(eyeW, vec3(0.0, 1.0, 0.0));
  vec3 skyc = mix(uHorizon, uZenith, pow(clamp(up.y, 0.0, 1.0), 0.55));
  diffuseColor.rgb *= 1.0 - pool * 0.4;
  totalEmissiveRadiance += skyc * (gl * 0.35 + pool * (0.10 + gl * 0.65)) * wetK;
}
// Lying snow catches the sun a crystal at a time, as you move
if (snowK > 0.5 && vFaceUp > 0.5 && uFine > 0.5 && uClear > 0.05 && vViewPosition.z < 26.0) {
  float g = snH(floor(vClipXZ * 32.0) + floor(eyeW.xz * 22.0) * 7.0);
  totalEmissiveRadiance += uKeyColor * step(0.9965, g) * uClear * 0.8 * (1.0 - vViewPosition.z / 26.0);
}
// The Long Quiet's lit shell: light moving through the wall like water down glass, two slow swells crossing, faint by
// day and bright at night (its vein pixels carry their own alpha: world/textures.ts FLOW_A)
if ((abs(floor(vLayer + 0.5) - FLOW_LAYER) < 0.5 || abs(floor(vLayer + 0.5) - FLOW2_LAYER) < 0.5 || abs(floor(vLayer + 0.5) - ROLL_LAYER) < 0.5) && texel.a < 0.975) {
  float sw1 = 0.5 + 0.5 * sin(vWorldY * 0.55 + (vClipXZ.x + vClipXZ.y) * 0.09 - uTime * 1.3);
  float sw2 = 0.5 + 0.5 * sin(vWorldY * 0.21 - (vClipXZ.x * 0.13 - vClipXZ.y * 0.07) - uTime * 0.55);
  float flow = 0.22 + pow(sw1, 3.0) * 0.9 + pow(sw2, 4.0) * 0.6;
  totalEmissiveRadiance += texel.rgb * flow * (0.3 + 0.7 * uGlow);
}`);
  };
  mat.customProgramCacheKey = () => 'everrealm-voxel-7';
  return mat;
}
