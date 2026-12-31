import * as THREE from 'three';
import { createSeededRandom } from '../utils/random';
import { CLOUD_SHEET, cloudShapes } from './clouds';
import { LIGHT } from './light';
import { STORM_R, SWELL, SWELL_GLSL, type SeaStorm, type Spout } from './swell';
import { SEA } from './terrain';

// What a storm at sea looks like (world/swell.ts says where they are): from a long way off, a black shelf of cloud
// turning slowly over grey curtains of rain, with lightning in it; and the waterspouts, each a rope of cloud let down
// to the sea and a whirl of white water at its foot.

const HIGH = 175, LID = STORM_R * 1.35;
// The noise it's all made of comes off a square of random bytes, blended by the texture unit: worked out four hashes to
// the sample, a storm overhead was a good part of the frame on its own
let grain: THREE.DataTexture | null = null;
const GRAIN = { get value(): THREE.DataTexture {
  if (!grain) {
    const rnd = createSeededRandom(4177), a = new Uint8Array(256 * 256); for (let i = 0; i < a.length; i++) a[i] = Math.floor(rnd() * 256);
    grain = new THREE.DataTexture(a, 256, 256, THREE.RedFormat); grain.magFilter = grain.minFilter = THREE.LinearFilter; grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.needsUpdate = true;
  }
  return grain;
} };
const NOISE = /* glsl */`uniform sampler2D uGrain;
float n1(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return texture2D(uGrain, (i + f + 0.5) / 256.0).r; }
float fb(vec2 p) { return n1(p) * 0.5 + n1(p * 2.1 + 5.2) * 0.3 + n1(p * 4.3 + 1.7) * 0.2; }`;
const SKY = /* glsl */`uniform vec3 uZenith, uHorizon, uKeyColor; uniform float uTime, uNight, uK, uBolt, uFar;`;
const TAIL = `#include <tonemapping_fragment>
#include <colorspace_fragment>`;

/** A bolt: a crooked strip from the cloud to the sea, made again for every flash. */
function boltGeometry(): THREE.BufferGeometry {
  const p: number[] = [], w = 0.9; let x = 0, z = 0;
  const seg = (ax: number, ay: number, az: number, bx: number, by: number, bz: number, t: number) => { for (const [ox, oz] of [[t, 0], [0, t]]) p.push(ax - ox, ay, az - oz, ax + ox, ay, az + oz, bx + ox, by, bz + oz, ax - ox, ay, az - oz, bx + ox, by, bz + oz, bx - ox, by, bz - oz); };
  for (let y = HIGH - 20; y > 0; y -= 9) {
    const nx = x + (Math.random() - 0.5) * 13, nz = z + (Math.random() - 0.5) * 13;
    seg(x, y, z, nx, Math.max(0, y - 9), nz, w);
    if (Math.random() < 0.25) { let bx = nx, by = y - 9, bz = nz; const a = Math.random() * 6.28; for (let k = 0; k < 4; k++) { const cx = bx + Math.cos(a) * 7 + (Math.random() - 0.5) * 6, cz = bz + Math.sin(a) * 7 + (Math.random() - 0.5) * 6; seg(bx, by, bz, cx, by - 6, cz, w * 0.4); bx = cx; bz = cz; by -= 6; } }
    x = nx; z = nz;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g;
}

class StormMesh {
  readonly root = new THREE.Group();
  private readonly u = { uZenith: LIGHT.uZenith, uHorizon: LIGHT.uHorizon, uKeyColor: LIGHT.uKeyColor, uKeyDir: LIGHT.uKeyDir, uModel: { value: cloudShapes() }, uGrain: GRAIN, uTime: { value: 0 }, uNight: { value: 0 }, uK: { value: 0 }, uBolt: { value: 0 }, uFar: { value: 1 }, uIn: { value: 0 } };
  private readonly bolt = new THREE.Mesh(boltGeometry(), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5.4, 6.5), side: THREE.DoubleSide, fog: false }));
  /** Each puff of the heap: x, height, z, width, and how far up it is (0 the shelf, 1 the top). */
  private readonly heap: [number, number, number, number, number][] = [];
  private readonly order: number[] = [];
  private readonly iAt: THREE.InstancedBufferAttribute;
  private readonly iHow: THREE.InstancedBufferAttribute;
  private readonly heapGeo: THREE.InstancedBufferGeometry;
  private next = 4;
  private lit = 0;
  constructor() {
    // Its underside: a low dark lid turning over you, gone to nothing at the rim
    const lid = new THREE.Mesh(new THREE.CircleGeometry(LID, 72).rotateX(Math.PI / 2).translate(0, HIGH - 8, 0), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u,
      vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = min(gl_Position.z, gl_Position.w * 0.99999); }`,
      fragmentShader: `${SKY} varying vec3 vP; ${NOISE}
        void main(){
          float r = length(vP.xz) / ${LID.toFixed(1)}, a = atan(vP.z, vP.x), turn = uTime * 0.03 * (1.7 - r);
          mat2 m = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)); vec2 q = m * vP.xz * 0.011;
          float arms = sin(a * 3.0 + turn * 3.0 - r * 11.0) * 0.5 + 0.5, n = fb(q) * 0.7 + fb(q * 2.9 + 9.0) * 0.4;
          float d = smoothstep(0.3, 0.8, n + arms * 0.18);
          float al = uK * (1.0 - smoothstep(0.5, 0.96, r + (n - 0.5) * 0.4)) * 0.97;
          if (al < 0.01) discard;
          vec3 g = mix(uHorizon, uZenith, 0.35); g = mix(vec3(dot(g, vec3(0.3, 0.55, 0.15))), g, 0.45) * mix(0.2, 0.44, d);
          g = mix(g, g * 0.4, uNight) + vec3(0.55, 0.65, 1.0) * uBolt * smoothstep(0.35, 0.8, fb(q * 1.7 + 3.0)) * 0.8;
          gl_FragColor = vec4(g, al);
          ${TAIL}
        }`,
    }));
    lid.renderOrder = 1.2; lid.frustumCulled = false;
    // The heap over it: a ragged low shelf all round, a tower going up out of the middle, and its top spread by the wind.
    // The same painted shapes as the fair-weather clouds (world/clouds.ts), sunlit on top and nearly black underneath
    const rnd = createSeededRandom(911);
    for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283 + rnd() * 0.2, r = STORM_R * (0.86 + rnd() * 0.42); this.heap.push([Math.cos(a) * r, HIGH - 34 + rnd() * 34, Math.sin(a) * r, 230 + rnd() * 170, 0]); }
    for (let i = 0; i < 18; i++) { const a = rnd() * 6.283, r = STORM_R * (0.35 + rnd() * 0.55); this.heap.push([Math.cos(a) * r, HIGH + 60 + rnd() * 80, Math.sin(a) * r, 300 + rnd() * 180, 0.35]); }
    for (let i = 0; i < 14; i++) { const t = i / 14, a = rnd() * 6.283, r = STORM_R * 0.42 * (1 - t * 0.5) * rnd(); this.heap.push([Math.cos(a) * r, HIGH + 130 + t * 330, Math.sin(a) * r, 330 + rnd() * 140, 0.45 + t * 0.45]); }
    for (let i = 0; i < 9; i++) { const a = rnd() * 6.283, r = STORM_R * (0.25 + rnd() * 0.75); this.heap.push([Math.cos(a) * r + 120, HIGH + 455 + rnd() * 40, Math.sin(a) * r, 420 + rnd() * 160, 1]); }
    const N = this.heap.length, g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.heapGeo = g;
    this.iAt = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute;
    this.iHow = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute;
    g.setAttribute('iAt', this.iAt); g.setAttribute('iHow', this.iHow); g.instanceCount = N;
    this.heap.forEach((_, i) => this.order.push(i));
    const heap = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u,
      vertexShader: `attribute vec4 iAt; attribute vec3 iHow; varying vec2 vUv; varying vec3 vSun; varying float vUp, vHigh, vNear; uniform vec3 uKeyDir;
        void main(){
          vec3 c = (modelMatrix * vec4(iAt.xyz, 1.0)).xyz, back = normalize(cameraPosition - c), right = normalize(cross(vec3(0.0, 1.0, 0.0), back)), up = cross(back, right);
          float side = sign(iHow.y);
          vec3 p = c + right * position.x * iAt.w * side + up * (position.y - 0.4) * iAt.w * ${CLOUD_SHEET.tall.toFixed(4)};
          vSun = vec3(dot(uKeyDir, right) * side, dot(uKeyDir, up), dot(uKeyDir, back));
          vUv = (vec2(mod(iHow.x, ${CLOUD_SHEET.cols}.0), floor(iHow.x / ${CLOUD_SHEET.cols}.0)) + vec2(position.x + 0.5, position.y) * 0.996 + 0.002) / vec2(${CLOUD_SHEET.cols}.0, ${CLOUD_SHEET.rows}.0);
          vUp = position.y; vHigh = iHow.z; vNear = smoothstep(90.0, 260.0, distance(cameraPosition, c));
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); gl_Position.z = min(gl_Position.z, gl_Position.w * 0.99999);
        }`,
      fragmentShader: `uniform sampler2D uModel; ${SKY} varying vec2 vUv; varying vec3 vSun; varying float vUp, vHigh, vNear; uniform float uIn;
        void main(){
          vec4 m = texture2D(uModel, vUv); float al = m.a * uK * uFar * vNear * (1.0 - smoothstep(0.55, 0.95, uIn) * step(0.3, vHigh));
          if (al < 0.004) discard;
          vec2 f = m.rg * 2.0 - 1.0; vec3 n = normalize(vec3(f, sqrt(max(0.05, 1.0 - dot(f, f)))) + vec3(0.0, 0.25, 0.0));
          float lit = smoothstep(-0.4, 0.95, dot(n, vSun) + (vUp - 0.45) * 0.7), high = clamp(vHigh * 0.8 + (vUp - 0.4) * 0.35, 0.0, 1.0);
          vec3 sky = mix(uHorizon, uZenith, 0.35); sky = mix(vec3(dot(sky, vec3(0.3, 0.55, 0.15))), sky, 0.55);
          vec3 dark = sky * mix(0.26, 0.72, high), sun = mix(uKeyColor, vec3(1.0), 0.4);
          vec3 c = mix(dark, mix(sky * 0.62, sun * 1.02, high * high), lit * mix(0.45, 1.0, high));
          c = mix(c, c * 0.4, uNight) + vec3(0.6, 0.7, 1.0) * uBolt * (1.0 - vHigh) * (0.2 + m.b);
          c = mix(uHorizon * mix(1.0, 0.7, uNight), c, mix(0.35, 1.0, uFar));
          gl_FragColor = vec4(c, al);
          ${TAIL}
        }`,
    }));
    heap.renderOrder = 1.3; heap.frustumCulled = false;
    // The rain under it, seen from outside
    const rain = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u,
      vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `${SKY} uniform float uIn; varying vec3 vP; ${NOISE}
        void main(){
          float a = atan(vP.z, vP.x), y = vP.y / ${HIGH.toFixed(1)};
          float shaft = fb(vec2(a * 7.0 + y * 1.4 + uTime * 0.02, y * 0.7 + uTime * 0.05)), fine = n1(vec2(a * 90.0 + y * 9.0, y * 3.0 + uTime * 1.3));
          float al = smoothstep(0.3, 0.75, shaft) * (0.55 + 0.45 * fine) * uK * uFar * (1.0 - uIn) * 0.62;
          al *= smoothstep(-0.04, 0.05, y) * (1.0 - smoothstep(0.8, 1.0, y));
          if (al < 0.01) discard;
          vec3 g = mix(uHorizon, uZenith, 0.3); g = mix(vec3(dot(g, vec3(0.3, 0.55, 0.15))), g, 0.5) * mix(0.5, 0.16, uNight);
          gl_FragColor = vec4(g + vec3(0.3, 0.36, 0.5) * uBolt * 0.35, al);
          ${TAIL}
        }`,
    });
    for (const k of [0.62, 0.92]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(STORM_R * k * 1.08, STORM_R * k, HIGH, 64, 1, true).translate(0, HIGH / 2, 0), rain); m.renderOrder = 3; m.frustumCulled = false; this.root.add(m); }
    this.bolt.visible = false; this.bolt.frustumCulled = false; this.bolt.renderOrder = 3;
    this.root.add(lid, heap, this.bolt);
  }
  /** True on the frame lightning strikes. */
  update(dt: number, s: SeaStorm, eye: THREE.Vector3, night: number): THREE.Vector3 | null {
    this.root.position.set(s.x, SEA, s.z);
    const d = Math.hypot(eye.x - s.x, eye.z - s.z), u = this.u;
    u.uTime.value += dt; u.uNight.value = night; u.uK.value = s.k;
    u.uFar.value = 1 - Math.max(0, Math.min(1, (d - 1500) / 1100));
    u.uIn.value = 1 - Math.max(0, Math.min(1, (d - STORM_R * 0.7) / (STORM_R * 0.4)));
    // The heap turns slowly, the shelf faster than the top; the farthest of it drawn first
    const A = this.iAt.array as Float32Array, B = this.iHow.array as Float32Array, ex = eye.x - s.x, ez = eye.z - s.z, D = this.heap.map(([x, y, z, , up]) => { const a = u.uTime.value * 0.012 * (1.2 - up), c = Math.cos(a), n = Math.sin(a), X = x * c - z * n, Z = x * n + z * c; return { X, Z, d: Math.hypot(X - ex, y - eye.y, Z - ez) }; });
    // (from under it the lid's between you and all but the shelf: those aren't drawn)
    const under = u.uIn.value > 0.98, shown = under ? this.heap.reduce((n, h) => n + (h[4] < 0.3 ? 1 : 0), 0) : this.heap.length;
    this.order.sort((a, b) => (under ? Number(this.heap[a][4] >= 0.3) - Number(this.heap[b][4] >= 0.3) : 0) || D[b].d - D[a].d);
    this.heapGeo.instanceCount = shown;
    this.order.forEach((k, i) => { const h = this.heap[k]; A[i * 4] = D[k].X; A[i * 4 + 1] = h[1]; A[i * 4 + 2] = D[k].Z; A[i * 4 + 3] = h[3]; B[i * 3] = k % CLOUD_SHEET.kinds; B[i * 3 + 1] = k % 2 ? 1 : -1; B[i * 3 + 2] = h[4]; });
    this.iAt.needsUpdate = this.iHow.needsUpdate = true;
    u.uBolt.value *= Math.exp(-dt * 6);
    this.lit -= dt;
    this.bolt.visible = this.lit > 0 && (this.lit > 0.1 || Math.random() < 0.6);
    this.next -= dt;
    if (this.next > 0 || s.k < 0.5) return null;
    this.next = 3 + Math.random() * 9;
    this.lit = 0.24; u.uBolt.value = 1;
    this.bolt.geometry.dispose(); this.bolt.geometry = boltGeometry();
    const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * STORM_R * 0.8;
    this.bolt.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    return this.bolt.position.clone().add(this.root.position);
  }
}

class SpoutMesh {
  readonly root = new THREE.Group();
  readonly u = { uGrain: GRAIN, uTime: { value: 0 }, uK: { value: 0 }, uSeed: { value: 0 }, uNight: { value: 0 }, uZenith: LIGHT.uZenith, uHorizon: LIGHT.uHorizon, uKeyColor: LIGHT.uKeyColor, uKeyDir: LIGHT.uKeyDir, uAt: { value: new THREE.Vector3() }, ...SWELL };
  constructor(geo: { tube: THREE.BufferGeometry; whirl: THREE.BufferGeometry; spray: THREE.BufferGeometry }) {
    const shape = `uniform float uTime, uK, uSeed; uniform vec3 uAt;
      // Where the middle of it is at a height (0 the sea, 1 the cloud), and how wide: it hangs from the cloud and trails behind
      vec2 lean(float t) { return vec2(sin(t * 3.4 + uTime * 0.42 + uSeed), cos(t * 2.7 + uTime * 0.35 + uSeed * 1.7)) * (3.0 + 17.0 * t) * smoothstep(0.0, 0.35, t) + vec2(sin(t * 11.0 - uTime * 2.1), cos(t * 9.0 - uTime * 1.8)) * 0.8 * t; }
      float wide(float t) { return 3.6 + 4.0 * t + 9.0 * t * t + 46.0 * pow(t, 6.0) + 4.0 * exp(-t * 24.0); }`;
    for (const [grow, thick] of [[1, 1], [1.7, 0.3]] as const) {
      const m = new THREE.Mesh(geo.tube, new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.FrontSide, uniforms: this.u,
        vertexShader: `${shape} varying float vT, vA, vEdge, vP; varying vec3 vN;
          void main(){
            vP = position.y;
            float t = mix(1.0, position.y, uK); // (it comes down out of the cloud)
            vT = t; vA = atan(position.z, position.x);
            float r = wide(t) * ${grow.toFixed(2)} * (0.9 + 0.1 * sin(vA * 3.0 + t * 20.0 - uTime * 9.0)) * mix(0.35, 1.0, uK) * mix(0.06 + 0.94 * smoothstep(0.0, 0.5, vP), 1.0, smoothstep(0.88, 1.0, uK)); // (a point feeling its way down, till it finds the sea)
            vec3 w = uAt + vec3(position.x * r, t * ${(HIGH - 8).toFixed(1)}, position.z * r); w.xz += lean(t);
            vN = normalize(vec3(position.x, 0.0, position.z)); vEdge = abs(dot(vN, normalize(cameraPosition - w)));
            gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
          }`,
        fragmentShader: `uniform float uTime, uK, uNight, uSeed; uniform vec3 uZenith, uHorizon, uKeyColor, uKeyDir; varying float vT, vA, vEdge, vP; varying vec3 vN; ${NOISE}
          void main(){
            // ropes of water winding up it, faster near the sea
            float spin = vA * 2.0 / 6.2832, y = vT * ${(HIGH / 10).toFixed(1)};
            float a = n1(vec2(fract(spin + y * 0.32 - uTime * 0.85) * 8.0, y * 0.9 - uTime * 1.6)), b = n1(vec2(fract(spin * 2.0 + y * 0.6 - uTime * 1.3) * 14.0, y * 2.2 - uTime * 2.6));
            float rope = a * 0.62 + b * 0.38;
            vec3 g = mix(uHorizon, uZenith, 0.25); g = mix(vec3(dot(g, vec3(0.3, 0.55, 0.15))), g, 0.45);
            float sun = max(dot(vN, uKeyDir), 0.0);
            vec3 c = g * mix(0.8, 0.26, smoothstep(0.0, 0.7, vT)) * (0.45 + 0.85 * rope) + uKeyColor * sun * 0.12 * (1.0 - vT);
            c *= mix(1.0, 0.32, uNight);
            // solid at its edges, where you look through the most of it, and paler up the middle
            float body = mix(1.0, 0.86, smoothstep(0.35, 1.0, vEdge)) * smoothstep(0.0, 0.2, vEdge);
            float al = body * (0.72 + 0.5 * rope) * ${thick.toFixed(2)} * smoothstep(0.0, 0.3, uK) * (1.0 - smoothstep(0.9, 1.0, vT))${thick < 1 ? ' * smoothstep(0.05, 0.85, vEdge)' : ''};
            al *= mix(smoothstep(0.0, 0.3, vP), 1.0, smoothstep(0.88, 1.0, uK));
            gl_FragColor = vec4(c, clamp(al, 0.0, 1.0));
            ${TAIL}
          }`,
      }));
      m.frustumCulled = false; m.renderOrder = 3.1;
      this.root.add(m);
    }
    // The whirl on the water under it, lying on the waves
    const whirl = new THREE.Mesh(geo.whirl, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u,
      vertexShader: `${SWELL_GLSL} uniform vec3 uAt; varying vec2 vQ; void main(){ vQ = position.xz; vec3 w = vec3(uAt.x + position.x * 24.0, 0.0, uAt.z + position.z * 24.0); w.y = ${(SEA - 0.14 + 0.35).toFixed(2)} + swell(w.xz).x + 1.2 * exp(-dot(position.xz, position.xz) * 14.0); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
      fragmentShader: `uniform float uTime, uK, uNight; uniform vec3 uHorizon; varying vec2 vQ; ${NOISE}
        void main(){
          float r = length(vQ), a = atan(vQ.y, vQ.x) / 6.2832;
          float sp = a * 6.2832 * 3.0 + log(r + 0.04) * 7.5 + uTime * 2.4, arm = sin(sp) * 0.22 + 0.5 + (n1(vQ * 7.0 + vec2(uTime * 0.6, -uTime * 0.4)) - 0.5) * 0.7, fine = n1(vQ * 34.0 + uTime);
          float al = smoothstep(0.42, 0.8, arm + (1.0 - r) * 0.42) * (0.55 + 0.45 * fine) * (1.0 - smoothstep(0.55, 1.0, r)) * uK;
          if (al < 0.01) discard;
          gl_FragColor = vec4(mix(vec3(0.86, 0.92, 0.94), uHorizon, 0.3) * mix(0.85, 0.16, uNight), al * 0.9);
          ${TAIL}
        }`,
    }));
    whirl.frustumCulled = false; whirl.renderOrder = 3;
    // ...and the spray it throws up
    const spray = new THREE.Points(geo.spray, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: this.u,
      vertexShader: `uniform float uTime, uK; uniform vec3 uAt; varying float vA;
        void main(){
          float life = fract(position.y + uTime * (0.35 + position.z * 0.35)), ang = position.x * 6.2832 + uTime * (2.6 - position.z) + life * 2.5;
          float r = 3.0 + position.z * 5.0 + life * 9.0, y = sin(life * 2.6) * (3.0 + position.z * 11.0);
          vec4 mv = viewMatrix * vec4(uAt + vec3(cos(ang) * r, y, sin(ang) * r), 1.0);
          vA = (1.0 - life) * smoothstep(0.0, 0.12, life) * uK;
          gl_PointSize = min(90.0, (260.0 + 520.0 * life) / max(1.0, -mv.z) * (0.8 + position.z)); gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `uniform float uNight; uniform vec3 uHorizon; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float al = (1.0 - smoothstep(0.2, 1.0, d)) * vA * 0.5; if (al < 0.01) discard; gl_FragColor = vec4(mix(vec3(0.9, 0.95, 0.97), uHorizon, 0.35) * mix(0.9, 0.18, uNight), al);
        ${TAIL}
        }`,
    }));
    spray.frustumCulled = false; spray.renderOrder = 3.2;
    this.root.add(whirl, spray);
  }
}

export class SeaStormView {
  private storms: StormMesh[] = [];
  private spouts: SpoutMesh[] = [];
  private geo: { tube: THREE.BufferGeometry; whirl: THREE.BufferGeometry; spray: THREE.BufferGeometry } | null = null;
  constructor(private readonly scene: THREE.Scene) {}

  private shapes(): NonNullable<SeaStormView['geo']> {
    if (this.geo) return this.geo;
    const tube = new THREE.CylinderGeometry(1, 1, 1, 28, 54, true).translate(0, 0.5, 0), whirl = new THREE.RingGeometry(0.02, 1, 48, 12).rotateX(-Math.PI / 2);
    const p = new Float32Array(170 * 3); for (let i = 0; i < p.length; i++) p[i] = Math.random();
    const spray = new THREE.BufferGeometry(); spray.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return (this.geo = { tube, whirl, spray });
  }

  /** The storms and spouts within sight, as they are now. strike: told where lightning's come down. lift: how high the sea stands at a point. */
  update(dt: number, eye: THREE.Vector3, night: number, storms: SeaStorm[], spouts: Spout[], lift: (x: number, z: number) => number, strike: (at: THREE.Vector3) => void): void {
    const seen = storms.filter((s) => s.k > 0.02 && Math.hypot(s.x - eye.x, s.z - eye.z) < 2600).slice(0, 2);
    while (this.storms.length < seen.length) { const m = new StormMesh(); this.scene.add(m.root); this.storms.push(m); }
    this.storms.forEach((m, i) => { const s = seen[i]; m.root.visible = !!s; if (s) { const at = m.update(dt, s, eye, night); if (at) strike(at); } });
    while (this.spouts.length < Math.min(6, spouts.length)) { const m = new SpoutMesh(this.shapes()); this.scene.add(m.root); this.spouts.push(m); }
    this.spouts.forEach((m, i) => {
      const s = spouts[i]; m.root.visible = !!s;
      if (!s) return;
      const u = m.u; u.uTime.value += dt; u.uK.value = s.k; u.uSeed.value = s.seed % 50; u.uNight.value = night;
      u.uAt.value.set(s.x, SEA - 0.2 + lift(s.x, s.z), s.z);
    });
  }
}
