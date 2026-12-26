import * as THREE from 'three';
import type { SharedUniforms } from './materials';
import { LIGHT } from './light';
import { SCREEN } from '../core/ScreenCopy';
import { SWELL, SWELL_GLSL } from './swell';

// The water (rebuilt December 2026). Every river, lake, harbour and the sea to the horizon is this one shader:
//   the surface: trains of real waves running before the wind, each with its own length and pace, sharp at the crest
//     and long in the trough, wandering a little as they come; finer chop on top of them, calming with distance, and
//     rings where rain strikes it (waves instead of noise since Christmas 2026: "more realistic water");
//   through it: what lies behind, bent by the ripples, taking on the water's colour the more of it there is to see
//     through, so a ford shows its stones and a harbour goes down to blue;
//   over it: what stands above, mirrored by marching along the reflected ray through the picture already on the screen
//     (core/ScreenCopy.ts), and the sky where nothing does;
//   under it all, well off the land, the deep sea's own swell and its storms (world/swell.ts), which ships and swimmers
//     ride: the same sum here as there;
//   on it: the sun or the moon broken up on the ripples, and foam where the water meets anything standing in it.
// With the fine picture off there's no screen to read, and the water keeps its own body colour and the sky's.

/**
 * The waves: direction x, z, the length crest to crest in blocks, how steep, and how much of it shallow water keeps.
 * The shader gets them written out one by one.
 */
const WAVES: [number, number, number, number, number][] = [
  [0.86, 0.51, 23, 0.050, 0.05], [0.62, 0.78, 13.5, 0.060, 0.15], [0.98, 0.17, 8.2, 0.066, 0.35],
  [0.40, 0.92, 5.1, 0.066, 0.6], [0.93, -0.36, 3.1, 0.064, 0.85], [0.10, 0.99, 1.9, 0.056, 1],
];
const f = (n: number) => n.toFixed(5);
/** One train of waves added to the slope (and the height): pace by its length, as water's is. */
const train = ([dx, dz, len, steep, shoal]: number[], fine: boolean) => {
  const k = (2 * Math.PI) / len, pace = Math.sqrt(9.8 * k) * 0.62;
  return `{ float ph = dot(q, vec2(${f(dx)}, ${f(dz)})) * ${f(k)} - uTime * ${f(pace)}, s = sin(ph) * 0.5 + 0.5, a = ${f(steep)} * mix(${f(shoal)}, 1.0, open)${fine ? ' * fine' : ''};
          slope += vec2(${f(dx)}, ${f(dz)}) * cos(ph) * pow(s, 1.4) * a * 2.2; high += pow(s, 2.4) * a * ${f(1 / k)}; }`;
};

const NOISE = /* glsl */ `
  float h1(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
  // Smooth noise and its slope: value in x, the slope across the ground in y and z
  vec3 nd(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0), du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
    float a = h1(i), b = h1(i + vec2(1.0, 0.0)), c = h1(i + vec2(0.0, 1.0)), d = h1(i + vec2(1.0, 1.0));
    float k1 = b - a, k2 = c - a, k4 = a - b - c + d;
    return vec3(a + k1 * u.x + k2 * u.y + k4 * u.x * u.y, du * (vec2(k1, k2) + k4 * u.yx));
  }`;

/** How far out the big waves are drawn as waves: past it they're too small to see, and the sea's a flat sheet. */
const SHEET = 760;
/** The sea between the loaded land and SHEET: a wheel of points round the player, close together near and wider out. */
export function seaSheet(shared: SharedUniforms): THREE.Mesh {
  const SPOKES = 288, rings: number[] = [0, 40];
  for (let d = 48; d < SHEET + 20; d += d < 260 ? 4.5 : 4.5 + (d - 260) * 0.035) rings.push(d);
  const pos = new Float32Array(rings.length * SPOKES * 3), idx = new Uint32Array((rings.length - 1) * SPOKES * 6); let n = 0, q = 0;
  rings.forEach((d, i) => { for (let j = 0; j < SPOKES; j++) { const a = ((j + (i % 2) * 0.5) / SPOKES) * Math.PI * 2; pos[n++] = Math.cos(a) * d; pos[n++] = 0; pos[n++] = Math.sin(a) * d; } });
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < SPOKES; j++) { const k = (j + 1) % SPOKES, a = i * SPOKES + j, b = i * SPOKES + k, c = a + SPOKES, d = b + SPOKES; idx[q++] = a; idx[q++] = b; idx[q++] = c; idx[q++] = b; idx[q++] = d; idx[q++] = c; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  const m = new THREE.Mesh(g, createWaterMaterial(shared, true, true));
  m.frustumCulled = false;
  return m;
}

/** far: the open sea past the loaded land, one flat sheet to the horizon, drawn only outside the ring the chunks fill. sheet: the part of it near enough to show its waves. */
export function createWaterMaterial(shared: SharedUniforms, far = false, sheet = false): THREE.ShaderMaterial {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: far,
    side: far ? THREE.FrontSide : THREE.DoubleSide,
    fog: true,
    defines: sheet ? { FAR: 1, SHEET: 1 } : far ? { FAR: 1 } : {},
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uShallow: { value: new THREE.Color('#54c6cc') },
        uDeep: { value: new THREE.Color('#1d5f80') },
        uFoam: { value: new THREE.Color('#f4fbff') },
      },
    ]),
    vertexShader: /* glsl */ `
      #ifndef FAR
        attribute vec2 aUv;
        attribute vec3 aWater;
      #endif
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWater;
      varying vec3 vWorld;
      varying float vViewZ;
      varying vec4 vSea;
      uniform vec3 uClip;
      #include <fog_pars_vertex>
      ${SWELL_GLSL}
      void main() {
        vec3 p = position;
        vSea = vec4(0.0);
        #ifdef SHEET
          p.xz += uClip.xy;
          vUv = p.xz; vWater = vec3(8.0, 0.0, 0.0);
          vSea = swell(p.xz) * (1.0 - smoothstep(${(SHEET * 0.5).toFixed(1)}, ${(SHEET - 20).toFixed(1)}, length(position.xz)));
          p.y += vSea.x;
        #elif defined(FAR)
          vUv = position.xz; vWater = vec3(8.0, 0.0, 0.0);
        #else
          vUv = aUv; vWater = aWater;
          if (aWater.z < 0.5) {
            // the swell lifts it, more the deeper it is; the shallows only stir
            float deepK = clamp((aWater.x - 1.0) / 6.0, 0.0, 1.0);
            p.y += (sin(dot(position.xz, vec2(0.86, 0.51)) * 0.2732 - uTime * 1.014) * 0.055 + sin(dot(position.xz, vec2(0.62, 0.78)) * 0.4654 - uTime * 1.324) * 0.035) * deepK + sin(uTime * 1.1 + position.x * 0.7 + position.z * 0.5) * 0.018;
            if (aWater.x > 1.5) { vSea = swell(position.xz); p.y += vSea.x; }
          }
        #endif
        vec4 world = modelMatrix * vec4(p, 1.0);
        vWorld = world.xyz;
        vec4 mvPosition = viewMatrix * world;
        vViewZ = -mvPosition.z;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uShallow, uDeep, uFoam;
      uniform vec3 uKeyDir, uKeyColor, uZenith, uHorizon;
      uniform float uClear, uRain, uGlow;
      uniform vec3 uClip;
      uniform sampler2D uScene;
      uniform highp sampler2D uSceneDepth;
      uniform vec2 uScreen, uNearFar;
      uniform float uHasScene;
      uniform mat4 uProj;
      varying vec2 vUv;
      varying vec3 vWater;
      varying vec3 vWorld;
      varying float vViewZ;
      varying vec4 vSea;
      #include <fog_pars_fragment>
      ${NOISE}
      float eyeDepth(vec2 uv) {
        float z = texture2D(uSceneDepth, uv).r * 2.0 - 1.0;
        return 2.0 * uNearFar.x * uNearFar.y / (uNearFar.y + uNearFar.x - z * (uNearFar.y - uNearFar.x));
      }
      vec3 skyAt(vec3 d) {
        vec3 c = mix(uHorizon, uZenith, pow(clamp(d.y, 0.0, 1.0), 0.55));
        float s = max(dot(d, uKeyDir), 0.0);
        return c + uKeyColor * (pow(s, 18.0) * 0.4 + pow(s, 4.0) * 0.12) * uClear;
      }
      // Rings from drops, one to a cell, each cell on its own clock
      vec2 rings(vec2 p) {
        vec2 g = vec2(0.0);
        for (int k = 0; k < 2; k++) {
          vec2 q = p * (k == 0 ? 1.1 : 1.7) + float(k) * 7.3, i = floor(q), f = fract(q) - 0.5;
          float r = h1(i + 3.1), t = fract(uTime * (0.7 + r * 0.5) + r * 9.0);
          vec2 c = f - (vec2(h1(i + 11.0), h1(i + 23.0)) - 0.5) * 0.5;
          float d = length(c), w = d - t * 0.42;
          g += c / max(d, 0.001) * sin(w * 48.0) * exp(-w * w * 420.0) * (1.0 - t) * step(h1(i + 41.0), uRain);
        }
        return g;
      }
      void main() {
        float ring = distance(vWorld.xz, uClip.xy);
        #ifdef FAR
          if (ring < uClip.z - 1.0) discard;
          #ifdef SHEET
            if (ring > ${SHEET.toFixed(1)}) discard;
          #else
            if (ring < ${SHEET.toFixed(1)}) discard;
          #endif
        #else
          if (ring > uClip.z) discard;
        #endif
        float night = clamp((uGlow - 0.22) / 1.25, 0.0, 1.0);
        float lit = mix(1.0, 0.09, night) * mix(0.62, 1.0, max(uClear, night));
        vec3 shallow = uShallow * lit * mix(vec3(1.0), vec3(0.75, 0.95, 1.25), night);
        vec3 deepC = uDeep * lit * mix(vec3(1.0), vec3(0.7, 0.9, 1.3), night);
        vec3 foamC = uFoam * mix(lit, 1.0, 0.12);
        vec3 toEye = cameraPosition - vWorld;
        // (never nothing: with the eye right at the surface these come out at zero or under it at a triangle's edge)
        float dist = max(length(toEye), 0.01), away = max(vViewZ, 0.05);
        vec3 V = toEye / dist;

        if (vWater.z > 0.5) {
          // A falling sheet: ropes of white water, thickening as they come down
          float a = nd(vec2(vUv.x * 5.0 + vWorld.x * 0.7 + vWorld.z * 0.7, vWorld.y * 0.5 + uTime * 3.0)).x;
          float b = nd(vec2(vUv.x * 14.0 + vWorld.z, vWorld.y * 1.3 + uTime * 5.2)).x;
          float w = smoothstep(0.42, 0.85, a * 0.62 + b * 0.5);
          gl_FragColor = vec4(mix(shallow * 1.05, foamC, w), 0.72 + w * 0.24);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
          return;
        }

        // ---- The surface: the waves, bent about so no crest runs dead straight, and the chop on them
        vec2 p = vWorld.xz;
        float still = 1.0 / (1.0 + dist * 0.010), fine = 1.0 - smoothstep(22.0, 90.0, dist);
        float open = clamp((vWater.x - 1.0) / 5.0, 0.0, 1.0); // (deep water runs higher than a ford)
        vec3 w1 = nd(p * 0.045 + vec2(uTime * 0.018, -uTime * 0.013));
        vec3 w2 = nd(p * 0.17 - vec2(uTime * 0.06, uTime * 0.045));
        vec2 q = p + (w1.yz * 2.6 + w2.yz * 0.9);
        vec2 slope = vec2(0.0); float high = 0.0;
        ${WAVES.slice(0, 3).map((w) => train(w, false)).join('\n        ')}
        if (fine > 0.0) {
          ${WAVES.slice(3).map((w) => train(w, true)).join('\n          ')}
        }
        // the wind comes in cat's-paws: a rougher patch here, a slick there
        float paw = smoothstep(0.25, 0.75, w1.x * 0.6 + w2.x * 0.4);
        vec3 w3 = fine > 0.0 ? nd(p * 1.7 + slope * 2.0 + vec2(-uTime * 0.62, uTime * 0.44)) : vec3(0.5, 0.0, 0.0);
        vec3 w4 = fine > 0.0 ? nd(p * 4.1 - vec2(uTime * 0.9, uTime * 0.7)) : vec3(0.5, 0.0, 0.0);
        slope = slope * (0.55 + 0.45 * paw) + (w3.yz * 0.040 + w4.yz * 0.022) * fine * (0.35 + 0.65 * paw);
        if (uRain > 0.02 && fine > 0.0) slope += rings(p) * 0.35 * fine;
        slope *= mix(0.4, 1.0, still);
        // the big seas under it all: their own slope, and how near this is to one's crest
        vec2 rip = slope;
        slope += vSea.yz;
        float seaK = smoothstep(1.7, 4.2, vSea.w), crest = vSea.w > 0.05 ? vSea.x / vSea.w : 0.0;
        high += max(crest, 0.0) * 0.22 * seaK;
        vec3 N = normalize(vec3(-slope.x, 1.0, -slope.y));
        // (seen from underneath? On the big seas that's by which side of the wave the eye is: a wave can stand higher than you)
        float under = vSea.w > 0.05 ? (dot(V, normalize(vec3(-vSea.y, 1.0, -vSea.z))) < -0.03 ? 1.0 : 0.0) : V.y < 0.0 ? 1.0 : 0.0;
        if (under > 0.5) N = -N;

        // ---- Through it
        vec2 uv = gl_FragCoord.xy / uScreen;
        float depthK = clamp((vWater.x - 0.6) / 5.5, 0.0, 1.0);
        vec3 body = mix(shallow, deepC, smoothstep(0.0, 1.0, depthK));
        vec3 bodyAt = body;
        vec3 through = body;
        float thick = vWater.x, near = 1.0, alpha = mix(0.62, 0.9, depthK);
        if (uHasScene > 0.5) {
          float z0 = eyeDepth(uv);
          vec2 bend = rip * clamp((z0 - away) * 0.25, 0.0, 1.0) * vec2(uScreen.y / uScreen.x, 1.0) * 1.1 / (1.0 + away * 0.06);
          vec2 ruv = clamp(uv + bend, vec2(0.001), vec2(0.999));
          float z1 = eyeDepth(ruv);
          if (z1 < away) { ruv = uv; z1 = z0; } // (never pull what stands in front of the water into it)
          thick = min(max(0.0, z1 - away) * dist / away, 4000.0);
          near = min(max(0.0, z0 - away) * dist / away * max(abs(V.y), vSea.w > 0.05 ? 0.2 : 0.0), 4000.0); // (straight down to what's under this point)
          vec3 behind = texture2D(uScene, ruv).rgb;
          // The colour by the depth that's really under it, not the block's, so it deepens smoothly from the sand out;
          // red goes first, then green, and the light the water itself gives back comes in as they go
          float dk = 1.0 - exp(-near * 0.17);
          bodyAt = mix(shallow, deepC, dk * dk * (3.0 - 2.0 * dk));
          vec3 pass = exp(-min(thick, near * 2.4 + 1.5) * vec3(0.36, 0.105, 0.085) * (under > 0.5 ? 0.0 : 1.0));
          through = behind * pass + bodyAt * (1.0 - pass) * (under > 0.5 ? 0.0 : 1.0);
          // a wave with the sun behind it is lit through: green glass along the crest
          float crestK = smoothstep(0.02, 0.22, high) * (1.0 - clamp(V.y, 0.0, 1.0));
          through += shallow * crestK * (0.10 + 0.5 * pow(max(dot(-V, uKeyDir), 0.0), 3.0)) * uClear * (1.0 - night) * (1.0 - under);
          alpha = 1.0;
        }
        if (under > 0.5) {
          // From below: a bright window overhead, and past its edge the water's own underside
          float win = smoothstep(0.55, 0.78, dot(-N, -V));
          vec3 lid = mix(shallow, deepC, 0.55) * (0.62 + w2.x * 0.2); // (one even colour: the depth under each corner shows as steps from below)
          vec3 c = mix(lid, through * vec3(0.75, 0.95, 1.0) + uKeyColor * pow(max(w3.x * w2.x, 0.0), 3.0) * 0.5 * uClear, win);
          gl_FragColor = vec4(c, uHasScene > 0.5 ? 1.0 : 0.8);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
          return;
        }

        // ---- Over it
        float fres = 0.02 + 0.98 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);
        vec3 R = reflect(-V, N); R.y = abs(R.y) + 0.004; R = normalize(R);
        vec3 mirror = skyAt(R);
        if (uHasScene > 0.5 && fres > 0.03) {
          vec3 ro = (viewMatrix * vec4(vWorld, 1.0)).xyz, rd = (viewMatrix * vec4(R, 0.0)).xyz;
          float hash = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
          float t = 0.25 + dist * 0.004, stepL = t * (0.7 + hash * 0.6), last = 0.0, hit = 0.0;
          vec2 huv = vec2(0.0);
          for (int i = 0; i < 26; i++) {
            last = t; t += stepL; stepL *= 1.24;
            vec3 q = ro + rd * t;
            if (q.z > -uNearFar.x) break;
            vec4 c = uProj * vec4(q, 1.0); vec2 s = c.xy / c.w * 0.5 + 0.5;
            if (s.x < 0.0 || s.x > 1.0 || s.y < 0.0 || s.y > 1.0) break;
            float gap = -q.z - eyeDepth(s);
            if (gap > 0.0) {
              if (gap < stepL * 1.5 + 0.6) {
                float lo = last, hi = t;
                for (int k = 0; k < 5; k++) {
                  float m = (lo + hi) * 0.5; vec3 mq = ro + rd * m; vec4 mc = uProj * vec4(mq, 1.0); s = mc.xy / mc.w * 0.5 + 0.5;
                  if (-mq.z - eyeDepth(s) > 0.0) hi = m; else lo = m;
                }
                hit = 1.0; huv = s;
              }
              break;
            }
          }
          if (hit < 0.5) {
            // Nothing in the way: the sky itself where it's on the screen (its clouds), else the sky's own colours
            vec4 c = uProj * vec4(rd, 0.0); vec2 s = c.xy / c.w * 0.5 + 0.5;
            if (rd.z < 0.0 && s.x > 0.0 && s.x < 1.0 && s.y > 0.0 && s.y < 1.0 && texture2D(uSceneDepth, s).r > 0.99999) { hit = 1.0; huv = s; }
          }
          vec2 e = smoothstep(vec2(0.0), vec2(0.09, 0.12), huv) * smoothstep(vec2(0.0), vec2(0.09, 0.12), 1.0 - huv);
          mirror = mix(mirror, min(texture2D(uScene, huv).rgb, vec3(6.0)), hit * e.x * e.y);
        }
        vec3 col = mix(through, mirror, clamp(fres * 0.92, 0.0, 1.0));

        // ---- On it: the sun or the moon, long and broken toward the horizon
        vec3 H = normalize(uKeyDir + V);
        float nh = max(dot(normalize(vec3(-slope.x * 1.5, 1.0, -slope.y * 1.5)), H), 0.0);
        float glint = smoothstep(0.35, 0.8, w4.x) * fine + (1.0 - fine);
        float spark = pow(nh, 1100.0) * 14.0 * (0.25 + 0.75 * glint) + pow(nh, 180.0) * 0.6 + pow(nh, 36.0) * 0.05;
        col += uKeyColor * spark * uClear * mix(1.0, 0.5, night);

        // ---- Foam: a wash that runs up the shore and draws back, leaving lace behind it; a collar round whatever
        // stands in the water; and a white crest here and there out on the open sea
        vec3 v1 = nd(p * 1.25 + w3.yz * 0.10 + vec2(uTime * 0.05, -uTime * 0.04)), v2 = nd(p * 2.7 - w3.yz * 0.08 - vec2(uTime * 0.07, uTime * 0.03));
        float lace = 1.0 - smoothstep(0.0, 0.16, min(abs(v1.x - 0.5), abs(v2.x - 0.5) + 0.02)); // (the thin bright net between bubbles)
        float grain = smoothstep(0.3, 0.7, v2.x * 0.6 + w4.x * 0.4);
        float swash = sin(uTime * 0.75 + w1.x * 9.0 + (p.x + p.y) * 0.06) * 0.5 + 0.5;
        // (how far out from the bank this is, in blocks: the mesher marks the corners that touch land)
        float out1 = clamp(1.0 - vWater.y * 1.5, 0.0, 1.0) + (v1.x - 0.5) * 0.35;
        float reach = 0.10 + swash * 0.42;
        float edge = 1.0 - smoothstep(reach * 0.5, reach, out1);
        float trail = (1.0 - smoothstep(reach, reach + 0.55, out1)) * lace * 0.7;
        float collar = (1.0 - smoothstep(0.02, 0.14, thick + (v2.x - 0.5) * 0.1)) * uHasScene;
        float shore = max(max(edge * (0.5 + 0.5 * grain), trail) * step(0.02, vWater.y), collar * (0.55 + 0.45 * grain));
        float cap = smoothstep(0.30, 0.46, high * (0.7 + paw * 0.6)) * open * (0.35 + 0.65 * max(lace, grain)) * (1.0 - smoothstep(80.0, 260.0, dist)) * smoothstep(0.4, 0.62, w2.x);
        // a storm's crests break, and the wind draws the foam out in long streaks down their backs
        if (seaK > 0.0) {
          vec2 w = vec2(dot(p, vec2(0.86, 0.51)), dot(p, vec2(-0.51, 0.86)));
          // (long thin streaks, bent about and broken up, so no two run side by side for long)
          vec2 wander = nd(p * 0.011 + 3.0).xy - 0.5; float gap = nd(p * 0.023 + 9.0).x;
          float streak = nd(vec2(w.x * 0.05 - uTime * 0.12 + wander.x * 2.0, w.y * 0.23 + wander.y * 9.0)).x * 0.62 + nd(vec2(w.x * 0.11 - uTime * 0.2, w.y * 0.71 + wander.x * 14.0)).x * 0.38;
          // (churned white: three sizes of noise over each other, thick along the crest and torn to rags behind it)
          vec2 blow = p - vec2(0.86, 0.51) * uTime * 1.6;
          float churn = nd(blow * 0.42).x * 0.45 + nd(blow * 1.13 + 7.0).x * 0.33 + nd(blow * 2.9 + 3.0).x * 0.22;
          float thickF = smoothstep(0.45, 1.05, crest + (w2.x - 0.5) * 0.7), breaking = smoothstep(0.62 - thickF * 0.42, 0.82 - thickF * 0.36, churn) * smoothstep(0.02, 0.4, thickF);
          cap *= 1.0 - seaK * 0.8;
          cap = max(cap, seaK * (breaking * 1.15 + smoothstep(0.6, 0.8, streak) * smoothstep(0.38, 0.66, gap) * (0.16 + 0.34 * grain)));
        }
        float foam = clamp(shore + cap * 0.75, 0.0, 1.0);
        col = mix(col, foamC * (0.82 + 0.18 * grain), foam * 0.86);
        gl_FragColor = vec4(col, clamp(alpha + foam * 0.2 + fres * 0.2, 0.0, 1.0));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `,
  });
  Object.assign(mat.uniforms, {
    uTime: shared.uTime, uGlow: shared.uGlow, uClip: shared.uClip,
    uKeyDir: LIGHT.uKeyDir, uKeyColor: LIGHT.uKeyColor, uZenith: LIGHT.uZenith, uHorizon: LIGHT.uHorizon, uClear: LIGHT.uClear, uRain: LIGHT.uRain,
    ...SCREEN, ...SWELL,
  });
  return mat;
}
