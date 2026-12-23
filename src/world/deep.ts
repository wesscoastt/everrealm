import * as THREE from 'three';
import { LIGHT } from './light';
import { SCREEN, takeScreen } from '../core/ScreenCopy';

// Under the water (owner 2026-12-23: "improve under water visuals and life"). What the water does to light:
//   it takes the red out first, then the green, the further you look and the deeper you go, so a reef by your hand has
//   all its colours and the far side of the bay is blue;
//   it glows with what comes down from above, bright overhead and toward the sun, dark below;
//   the sun comes through the ripples in beams, and they land on the bed as the same net of light (world/materials.ts);
//   and there's always something adrift in it: specks by day, sparks of living light by night.
// The colour is part of every material's fog (world/mist.ts), so nothing has to be told it's under water.

/** x: the height of the water's surface over you, y: how thick the water is (1 open sea, 2 a brown river), z: how much light there is, w: 1 while the eye is under. Shared by reference. */
export const DEEP = { x: 15.86, y: 1, z: 1, w: 0 };

/** For the fog of every material, and the dome behind them: the water's own light, looking along dir from this height. */
export const DEEP_GLSL = /* glsl */ `
vec3 deepGlow( vec3 tint, vec3 dir, float eyeY, float top, vec3 sun ) {
  float depth = max( top - eyeY, 0.0 );
  float up = dir.y * 0.5 + 0.5;
  float toSun = pow( max( dot( dir, sun ), 0.0 ), 5.0 );
  vec3 c = tint * mix( 0.34, 1.5, up * up ) * exp( - depth * vec3( 0.10, 0.045, 0.03 ) );
  return c * ( 1.0 + toSun * 0.9 );
}
// What's left of a thing's colour seen through this much water, and under this much
vec3 deepPass( float dist, float below, float thick ) {
  return exp( - dist * vec3( 0.082, 0.042, 0.037 ) * thick - max( below, 0.0 ) * vec3( 0.048, 0.024, 0.018 ) );
}`;

/** The ripples' light, the same net the bed is lit by. */
export const NET_GLSL = /* glsl */ `
float gh(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float gn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gh(i), gh(i + vec2(1.0, 0.0)), f.x), mix(gh(i + vec2(0.0, 1.0)), gh(i + vec2(1.0, 1.0)), f.x), f.y); }
float net(vec2 p, float t) {
  float a = gn(p + vec2(t * 0.55, t * 0.31)), b = gn(p * 1.27 - vec2(t * 0.42, -t * 0.5) + 7.7);
  float l = 1.0 - abs(a - b) * 5.0; return l > 0.0 ? l * l * l : 0.0;
}`;

const BOX = 18; // the specks' box round the eye

export class Deep {
  readonly group = new THREE.Group();
  private readonly beams: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private readonly motes: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private readonly bubbles: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private readonly live: { x: number; y: number; z: number; r: number; seed: number; top: number }[] = [];
  private readonly MAX = 220;
  private t = 0;
  private readonly tint = new THREE.Color();

  constructor() {
    const top = { value: DEEP };
    // ---- The beams: walked along each line of sight, asking at every step what the ripples straight up the sun's way let through
    const tri = new THREE.BufferGeometry();
    tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.beams = new THREE.Mesh(tri, new THREE.ShaderMaterial({
      transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      uniforms: {
        uTime: { value: 0 }, uDeep: top, uTint: { value: this.tint }, uInvProj: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Matrix4() },
        uKeyDir: LIGHT.uKeyDir, uKeyColor: LIGHT.uKeyColor, uClear: LIGHT.uClear, ...SCREEN,
      },
      vertexShader: 'varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform float uTime, uClear, uHasScene; uniform vec4 uDeep; uniform vec3 uTint, uKeyDir, uKeyColor;
        uniform mat4 uInvProj, uCam; uniform highp sampler2D uSceneDepth; uniform vec2 uNearFar;
        varying vec2 vUv;
        ${NET_GLSL}
        void main() {
          if (uHasScene < 0.5 || uClear < 0.02) discard;
          vec4 h = uInvProj * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
          vec3 v = h.xyz / h.w; float k = length(v) / max(-v.z, 0.0001);
          vec3 dir = normalize((uCam * vec4(v, 0.0)).xyz), eye = uCam[3].xyz;
          float z = texture2D(uSceneDepth, vUv).r * 2.0 - 1.0;
          float seen = 2.0 * uNearFar.x * uNearFar.y / (uNearFar.y + uNearFar.x - z * (uNearFar.y - uNearFar.x)) * k;
          float reach = min(seen, 26.0);
          if (dir.y > 0.02) reach = min(reach, max(uDeep.x - eye.y, 0.0) / dir.y); // (no further than the surface)
          vec3 sun = normalize(vec3(uKeyDir.x, max(uKeyDir.y, 0.35), uKeyDir.z)); // (light bends down as it comes in)
          vec2 lean = sun.xz / sun.y;
          float hash = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
          const int N = 20; float acc = 0.0, last = 0.0;
          for (int i = 0; i < N; i++) {
            // (closer together near the eye, and the finest shafts fade with distance: no hatching)
            float a = (float(i) + 1.0) / float(N), end = reach * a * sqrt(a), step1 = end - last, t = last + hash * step1; last = end; vec3 p = eye + dir * t; float down = uDeep.x - p.y;
            if (down < 0.0) continue;
            vec2 q = p.xz + lean * down;
            float b = gn(q * 0.55 + vec2(uTime * 0.13, uTime * 0.09)) * 0.65 + mix(gn(q * 1.5 - vec2(uTime * 0.21, -uTime * 0.16)), 0.5, smoothstep(3.0, 14.0, t)) * 0.35;
            b = smoothstep(0.52, 0.84, b);
            acc += b * step1 * exp(-down * 0.15 - t * 0.075 * uDeep.y);
          }
          float face = 0.45 + 1.3 * pow(max(dot(dir, sun), 0.0), 3.0);
          vec3 c = uKeyColor * (uTint * 2.4 + 0.05) * acc * 0.52 * face * uClear * uDeep.z;
          gl_FragColor = vec4(clamp(c, 0.0, 8.0), 1.0); // (never less than nothing: the bloom would spread it over the whole picture)
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    this.beams.frustumCulled = false; this.beams.renderOrder = 60;
    this.beams.onBeforeRender = (_r, _s, cam) => {
      takeScreen();
      const u = this.beams.material.uniforms;
      (u.uInvProj.value as THREE.Matrix4).copy((cam as THREE.PerspectiveCamera).projectionMatrixInverse);
      (u.uCam.value as THREE.Matrix4).copy(cam.matrixWorld);
      this.beams.material.uniformsNeedUpdate = true;
    };
    this.group.add(this.beams);

    // ---- What's adrift: one box of specks that wraps round the eye, so there's never an edge to it
    const N = 620, pos = new Float32Array(N * 3), kind = new Float32Array(N);
    for (let i = 0; i < N; i++) { pos[i * 3] = Math.random() * BOX; pos[i * 3 + 1] = Math.random() * BOX; pos[i * 3 + 2] = Math.random() * BOX; kind[i] = Math.random(); }
    const mg = new THREE.BufferGeometry();
    mg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); mg.setAttribute('aKind', new THREE.BufferAttribute(kind, 1));
    this.motes = new THREE.Points(mg, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, fog: false,
      uniforms: { uTime: { value: 0 }, uDeep: top, uTint: { value: this.tint }, uNight: { value: 0 }, uPx: { value: 500 } },
      vertexShader: /* glsl */ `
        attribute float aKind; uniform float uTime, uPx, uNight; uniform vec4 uDeep; varying float vA; varying float vSpark;
        void main() {
          float s = aKind * 6.283;
          vec3 drift = vec3(sin(uTime * 0.13 + s * 3.0) * 0.6 + uTime * 0.10, -uTime * (0.03 + aKind * 0.05) + sin(uTime * 0.3 + s) * 0.15, cos(uTime * 0.11 + s * 5.0) * 0.6 + uTime * 0.05);
          vec3 p = mod(position + drift - cameraPosition, ${BOX.toFixed(1)}) - ${(BOX / 2).toFixed(1)};
          float d = length(p);
          vSpark = step(0.72, aKind) * uNight;
          vA = (1.0 - smoothstep(4.0, ${(BOX / 2).toFixed(1)}, d)) * smoothstep(0.35, 1.2, d) * step(p.y + cameraPosition.y, uDeep.x - 0.1);
          vA *= mix(0.42, 0.5 + 0.5 * sin(uTime * (1.0 + aKind * 2.0) + s * 7.0), vSpark);
          vec4 mv = viewMatrix * vec4(p + cameraPosition, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(uPx * mix(0.018, 0.045, aKind * aKind) * (1.0 + vSpark * 0.8) / max(-mv.z, 0.1), 1.0, 9.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uTint; uniform vec4 uDeep; varying float vA; varying float vSpark;
        void main() {
          vec2 c = gl_PointCoord - 0.5; float r = 1.0 - smoothstep(0.12, 0.5, length(c));
          vec3 col = mix((uTint * 2.2 + 0.16) * uDeep.z, vec3(0.25, 1.5, 1.35), vSpark);
          gl_FragColor = vec4(col, vA * r);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    this.motes.frustumCulled = false; this.motes.renderOrder = 61;
    this.group.add(this.motes);

    // ---- Bubbles: bright-rimmed, wobbling up, gone at the surface
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.MAX * 3), 3));
    bg.setAttribute('aR', new THREE.BufferAttribute(new Float32Array(this.MAX), 1));
    bg.setDrawRange(0, 0);
    this.bubbles = new THREE.Points(bg, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, fog: false,
      uniforms: { uPx: { value: 500 }, uTint: { value: this.tint }, uDeep: top },
      vertexShader: 'attribute float aR; uniform float uPx; varying float vFar; void main() { vec4 mv = viewMatrix * vec4(position, 1.0); vFar = exp(mv.z * 0.06); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(uPx * aR * 2.0 / max(-mv.z, 0.1), 1.5, 60.0); }',
      fragmentShader: /* glsl */ `
        uniform vec3 uTint; uniform vec4 uDeep; varying float vFar;
        void main() {
          vec2 c = (gl_PointCoord - 0.5) * 2.0; float r = length(c); if (r > 1.0) discard;
          float rim = smoothstep(0.55, 0.95, r) * (1.0 - smoothstep(0.95, 1.0, r));
          float glint = 1.0 - smoothstep(0.08, 0.26, length(c - vec2(-0.35, -0.4)));
          vec3 col = (uTint * 2.0 + 0.4) * uDeep.z;
          gl_FragColor = vec4(col * (0.5 + rim * 0.8 + glint * 1.6), (0.12 + rim * 0.6 + glint * 0.8) * vFar);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    this.bubbles.frustumCulled = false; this.bubbles.renderOrder = 59;
    this.group.add(this.bubbles);
  }

  /** Bubbles let go here: they rise to the surface over them. */
  let(x: number, y: number, z: number, n: number, spread = 0.2, size = 1, top = DEEP.x): void {
    for (let i = 0; i < n && this.live.length < this.MAX; i++) {
      this.live.push({ x: x + (Math.random() - 0.5) * spread, y: y + (Math.random() - 0.5) * spread, z: z + (Math.random() - 0.5) * spread, r: (0.012 + Math.random() ** 2 * 0.045) * size, seed: Math.random() * 6.28, top });
    }
  }

  /** under: the eye is beneath the surface. tint: the water's colour here. fine: the picture can read what's on the screen. */
  update(dt: number, camera: THREE.PerspectiveCamera, tint: THREE.Color, night: number, fine: boolean, pixelsHigh: number): void {
    this.t += dt;
    this.tint.copy(tint);
    const under = DEEP.w > 0.5, px = pixelsHigh / (2 * Math.tan((camera.fov * Math.PI) / 360));
    this.beams.visible = under && fine;
    this.beams.material.uniforms.uTime.value = this.t;
    this.motes.visible = under;
    const m = this.motes.material.uniforms; m.uTime.value = this.t; m.uNight.value = night; m.uPx.value = px;
    this.bubbles.material.uniforms.uPx.value = px;
    const at = this.bubbles.geometry.getAttribute('position') as THREE.BufferAttribute, rs = this.bubbles.geometry.getAttribute('aR') as THREE.BufferAttribute;
    let n = 0;
    for (let i = this.live.length - 1; i >= 0; i--) {
      const b = this.live[i];
      b.y += dt * (0.7 + b.r * 22); // (the big ones overtake the small)
      b.r *= 1 + dt * 0.05;
      if (b.y > b.top) { this.live[i] = this.live[this.live.length - 1]; this.live.pop(); }
    }
    for (const b of this.live) {
      const w = this.t * (5 - b.r * 30) + b.seed;
      at.setXYZ(n, b.x + Math.sin(w) * (0.02 + b.r * 0.6), b.y, b.z + Math.cos(w * 0.9) * (0.02 + b.r * 0.6)); rs.setX(n, b.r); n++;
    }
    this.bubbles.geometry.setDrawRange(0, n);
    this.bubbles.visible = n > 0;
    if (n) { at.needsUpdate = true; rs.needsUpdate = true; }
  }
}
