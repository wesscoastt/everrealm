import * as THREE from 'three';
import type { SharedUniforms } from './materials';
import { LIGHT } from './light';
import { SCREEN } from '../core/ScreenCopy';

// The water (rebuilt December 2026). Every river, lake, harbour and the sea to the horizon is this one shader:
//   the surface: three sizes of ripple drawn from one smooth noise and its slope, calming with distance, and rings
//     where rain strikes it;
//   through it: what lies behind, bent by the ripples, taking on the water's colour the more of it there is to see
//     through, so a ford shows its stones and a harbour goes down to blue;
//   over it: what stands above, mirrored by marching along the reflected ray through the picture already on the screen
//     (core/ScreenCopy.ts), and the sky where nothing does;
//   on it: the sun or the moon broken up on the ripples, and foam where the water meets anything standing in it.
// With the fine picture off there's no screen to read, and the water keeps its own body colour and the sky's.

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

/** far: the open sea past the loaded land, one flat sheet to the horizon, drawn only outside the ring the chunks fill. */
export function createWaterMaterial(shared: SharedUniforms, far = false): THREE.ShaderMaterial {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: far,
    side: far ? THREE.FrontSide : THREE.DoubleSide,
    fog: true,
    defines: far ? { FAR: 1 } : {},
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uShallow: { value: new THREE.Color('#4fc0c0') },
        uDeep: { value: new THREE.Color('#1c5674') },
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
      #include <fog_pars_vertex>
      void main() {
        vec3 p = position;
        #ifdef FAR
          vUv = position.xz; vWater = vec3(8.0, 0.0, 0.0);
        #else
          vUv = aUv; vWater = aWater;
          if (aWater.z < 0.5) p.y += sin(uTime * 1.3 + position.x * 0.7 + position.z * 0.5) * 0.035 + cos(uTime * 0.9 + position.z * 0.8) * 0.025;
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

        // ---- The surface's slope: long swell, ripple, and fine chop that fades before it can shimmer
        vec2 p = vWorld.xz;
        float still = 1.0 / (1.0 + dist * 0.012), fine = 1.0 - smoothstep(18.0, 70.0, dist);
        vec3 w1 = nd(p * 0.16 + vec2(uTime * 0.11, uTime * 0.07));
        vec3 w2 = nd(p * 0.55 + w1.yz * 0.12 - vec2(uTime * 0.23, -uTime * 0.17));
        vec3 w3 = fine > 0.0 ? nd(p * 1.9 + vec2(-uTime * 0.52, uTime * 0.44)) : vec3(0.5, 0.0, 0.0);
        vec3 w4 = fine > 0.0 ? nd(p * 4.3 + vec2(uTime * 0.8, uTime * 0.63)) : vec3(0.5, 0.0, 0.0);
        float open = clamp((vWater.x - 1.0) / 5.0, 0.0, 1.0); // (deep water runs higher than a ford)
        vec2 slope = (w1.yz * 0.05 + w2.yz * 0.075) * (0.45 + open * 0.55) + (w3.yz * 0.05 + w4.yz * 0.028) * fine;
        if (uRain > 0.02 && fine > 0.0) slope += rings(p) * 0.35 * fine;
        slope *= mix(0.45, 1.0, still);
        vec3 N = normalize(vec3(-slope.x, 1.0, -slope.y));
        float under = V.y < 0.0 ? 1.0 : 0.0;
        if (under > 0.5) N = -N;

        // ---- Through it
        vec2 uv = gl_FragCoord.xy / uScreen;
        float depthK = clamp((vWater.x - 0.6) / 5.5, 0.0, 1.0);
        vec3 body = mix(shallow, deepC, smoothstep(0.0, 1.0, depthK));
        vec3 through = body;
        float thick = vWater.x, near = 1.0, alpha = mix(0.62, 0.9, depthK);
        if (uHasScene > 0.5) {
          float z0 = eyeDepth(uv);
          vec2 bend = slope * clamp((z0 - away) * 0.25, 0.0, 1.0) * vec2(uScreen.y / uScreen.x, 1.0) * 1.1 / (1.0 + away * 0.06);
          vec2 ruv = clamp(uv + bend, vec2(0.001), vec2(0.999));
          float z1 = eyeDepth(ruv);
          if (z1 < away) { ruv = uv; z1 = z0; } // (never pull what stands in front of the water into it)
          thick = min(max(0.0, z1 - away) * dist / away, 4000.0);
          near = min(max(0.0, z0 - away) * dist / away * abs(V.y), 4000.0); // (straight down to what's under this point)
          vec3 behind = texture2D(uScene, ruv).rgb;
          vec3 pass = exp(-thick * vec3(0.42, 0.13, 0.11) * (under > 0.5 ? 0.0 : 1.0));
          through = behind * pass + body * (1.0 - pass) * (under > 0.5 ? 0.0 : 1.0);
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
        float spark = pow(nh, 900.0) * 9.0 + pow(nh, 140.0) * 0.55;
        col += uKeyColor * spark * uClear * mix(1.0, 0.5, night);

        // ---- Foam: lapping lines that run in to whatever the water touches, and a crest or two out on the open sea
        float rough = w3.x * 0.6 + w2.x * 0.4;
        float edge = 1.0 - smoothstep(0.0, 0.3, near + (rough - 0.5) * 0.34);
        float corner = smoothstep(0.35, 0.95, vWater.y * (0.8 + 0.2 * sin(uTime * 1.6 + p.x * 0.9 + p.y * 1.1)) + (rough - 0.5) * 0.7);
        float shore = max(edge * uHasScene, corner);
        float lines = smoothstep(0.55, 0.8, sin((near * 5.0 + rough * 2.2) - uTime * 1.5) * 0.5 + 0.5) * (1.0 - smoothstep(0.3, 1.3, near)) * uHasScene;
        float crest = smoothstep(0.80, 0.94, w1.x * 0.55 + w2.x * 0.5) * smoothstep(0.45, 0.8, rough) * open * 0.5 * (1.0 - smoothstep(60.0, 200.0, dist));
        float foam = clamp(shore * smoothstep(0.25, 0.75, rough + shore * 0.45) + lines * 0.4 * smoothstep(0.4, 0.7, rough) + crest, 0.0, 1.0);
        col = mix(col, foamC, foam * 0.82);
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
    ...SCREEN,
  });
  return mat;
}
