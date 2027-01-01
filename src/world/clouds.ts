import * as THREE from 'three';
import { createSeededRandom } from '../utils/random';
import { LIGHT } from './light';

// The clouds (painted again, Christmas 2026): heaped fair-weather clouds with soft crowns and flat feet, drifting on the
// wind. They used to be clusters of stretched boxes. Six shapes are modelled once as the game starts, each from a
// pile of puffs, and what's kept of them is which way every part of the cloud faces and how thick it is there, not a
// colour; so one cloud is lit white from a high sun, gold down one side at evening, edged with silver when the sun's
// behind it, and blue under the moon, by the same light as the land. A grey day brings more of them, lower and heavier.

const KINDS = 6, W = 192, H = 112, COLS = 3, ROWS = 2;
/** Side of the square of sky they wrap round you in, how many there are, and how far off they fade. */
const SPAN = 5200, COUNT = 120;

function hash(x: number, y: number, s: number): number { const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); }
function noise(x: number, y: number, s: number): number {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(i, j, s), b = hash(i + 1, j, s), c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** red and green: which way it faces, across and up; blue: how thick; alpha: how solid. */
function model(): THREE.DataTexture {
  const TW = W * COLS, TH = H * ROWS, out = new Uint8Array(TW * TH * 4), rnd = createSeededRandom(4171);
  for (let k = 0; k < KINDS; k++) {
    // A pile of puffs over a flat foot: big ones in the middle, smaller toward the ends, a crown or two standing up
    const puffs: [number, number, number][] = [], n = 13 + Math.floor(rnd() * 6), lean = (rnd() - 0.5) * 0.5, crown = 0.25 + rnd() * 0.5;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, across = 0.14 + t * 0.72 + (rnd() - 0.5) * 0.04, heap = Math.exp(-(((t - 0.5 - lean * 0.4) / 0.24) ** 2)) + 0.5 * Math.exp(-(((t - crown) / 0.12) ** 2));
      const r = 0.045 + heap * 0.075 + rnd() * 0.02;
      puffs.push([across, 0.14 + r * 0.7, r]);
      if (heap > 0.45) puffs.push([across + (rnd() - 0.5) * 0.08, 0.17 + heap * 0.15 + rnd() * 0.05, r * (0.7 + rnd() * 0.3)]);
    }
    const ox = (k % COLS) * W, oy = Math.floor(k / COLS) * H;
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const u = px / W, v = (py / H) * (H / W);
      // (the edges curl: the place each point's looked up from is pushed about by three sizes of noise)
      const w1 = noise(u * 9, v * 9, k + 1) - 0.5, w2 = noise(u * 22, v * 22, k + 11) - 0.5, w3 = noise(u * 48, v * 48, k + 21) - 0.5;
      const w4 = noise(u * 9 + 50, v * 9, k + 31) - 0.5, w5 = noise(u * 22 + 50, v * 22, k + 41) - 0.5;
      const x = u + w1 * 0.045 + w2 * 0.022 + w3 * 0.011, y = v + w4 * 0.045 + w5 * 0.022 + w3 * 0.009;
      let sum = 0, nx = 0, ny = 0, thick = 0;
      for (const [cx, cy, r] of puffs) {
        const dx = (x - cx) / r, dy = (y - cy) / r, q = 1 - dx * dx - dy * dy;
        if (q <= 0) continue;
        const z = Math.sqrt(q), wgt = Math.exp(z * r * 34);
        nx += dx * wgt; ny += dy * wgt; sum += wgt; thick += z * r;
      }
      if (!sum) continue;
      const foot = Math.min(1, Math.max(0, (v - 0.115 + w2 * 0.03) / 0.05)); // the flat foot, soft
      const solid = Math.min(1, thick / 0.075) ** 0.8 * foot;
      const i = ((oy + py) * TW + ox + px) * 4;
      out[i] = Math.round((nx / sum * 0.5 + 0.5) * 255); out[i + 1] = Math.round((ny / sum * 0.5 + 0.5) * 255);
      out[i + 2] = Math.round(Math.min(1, thick / 0.34) * 255); out[i + 3] = Math.round(Math.min(1, solid * 1.15) * 255);
    }
  }
  const t = new THREE.DataTexture(out, TW, TH, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

let made: THREE.DataTexture | null = null;
/** The six shapes, modelled once for whoever draws clouds (a storm at sea heaps its own: world/seaStormView.ts). */
export const cloudShapes = (): THREE.DataTexture => (made ??= model());
export const CLOUD_SHEET = { kinds: KINDS, cols: COLS, rows: ROWS, tall: H / W };

export class Clouds {
  readonly mesh: THREE.Mesh;
  private readonly at: { x: number; z: number; y: number; w: number; kind: number; flip: number; rank: number; drift: number }[] = [];
  private readonly place: THREE.InstancedBufferAttribute;
  private readonly look: THREE.InstancedBufferAttribute;
  private readonly mat: THREE.ShaderMaterial;
  private readonly order: number[] = [];
  private readonly far: Float32Array = new Float32Array(COUNT);
  private time = 0;
  /** How far the wind has carried them (x, z). */
  readonly wind = new THREE.Vector2();

  constructor(sunDir: { value: THREE.Vector3 }, sunColor: { value: THREE.Color }) {
    const rnd = createSeededRandom(77);
    for (let i = 0; i < COUNT; i++) {
      const big = rnd();
      this.at.push({ x: rnd() * SPAN, z: rnd() * SPAN, y: 190 + rnd() * 120, w: 190 + big * big * 330, kind: Math.floor(rnd() * KINDS), flip: rnd() < 0.5 ? -1 : 1, rank: (i + 0.5) / COUNT, drift: 0.85 + rnd() * 0.3 });
      this.order.push(i);
    }
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.place = new THREE.InstancedBufferAttribute(new Float32Array(COUNT * 4), 4); this.look = new THREE.InstancedBufferAttribute(new Float32Array(COUNT * 2), 2);
    this.place.setUsage(THREE.DynamicDrawUsage); this.look.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('iPlace', this.place); g.setAttribute('iLook', this.look);
    g.instanceCount = COUNT;
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
      uniforms: { uModel: { value: cloudShapes() }, uSunDir: sunDir, uSunColor: sunColor, uZenith: LIGHT.uZenith, uHorizon: LIGHT.uHorizon, uNight: { value: 0 }, uGrey: { value: 0 }, uShroud: { value: 0 }, uAt: { value: new THREE.Vector3() } },
      vertexShader: `attribute vec4 iPlace; attribute vec2 iLook; varying vec2 vUv; varying vec3 vSun; varying vec3 vRay; varying float vFade; varying float vUpCard; uniform vec3 uSunDir; uniform vec3 uAt;
        void main(){
          vec3 c = vec3(iPlace.x, iPlace.y, iPlace.z), back = normalize(uAt - c);
          vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), back)), up = cross(back, right);
          float w = iPlace.w;
          vec3 p = c + right * position.x * w * sign(iLook.y) + up * (position.y - 0.4) * w * ${(H / W).toFixed(4)};
          vSun = vec3(dot(uSunDir, right) * sign(iLook.y), dot(uSunDir, up), dot(uSunDir, back));
          vRay = normalize(p - uAt);
          float kind = floor(iLook.x + 0.5);
          vUv = (vec2(mod(kind, ${COLS}.0), floor(kind / ${COLS}.0)) + vec2(position.x + 0.5, position.y) * 0.996 + 0.002) / vec2(${COLS}.0, ${ROWS}.0);
          vUpCard = position.y;
          vFade = abs(iLook.y) - 1.0;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
          gl_Position.z = gl_Position.w * 0.99999; // (behind every hill, however far off either is)
        }`,
      fragmentShader: `uniform sampler2D uModel; uniform vec3 uSunColor, uZenith, uHorizon, uSunDir; uniform float uNight, uGrey, uShroud; varying vec2 vUv; varying vec3 vSun; varying vec3 vRay; varying float vFade; varying float vUpCard;
        void main(){
          vec4 m = texture2D(uModel, vUv);
          float a = m.a * vFade;
          if (a < 0.004) discard;
          vec2 f = m.rg * 2.0 - 1.0;
          vec3 n = vec3(f, sqrt(max(0.05, 1.0 - dot(f, f))));
          // (the sun goes on lighting them from under the horizon a while after it's set, and then the moon does)
          vec3 nn = normalize(n + vec3(0.0, 0.25, 0.0)); float up = (vUpCard - 0.45) * 0.7;
          float lit = mix(smoothstep(-0.45, 0.95, dot(nn, vSun) + up), smoothstep(-0.45, 0.95, dot(nn, -vSun) + up), smoothstep(0.82, 1.0, uNight));
          lit *= 1.0 - uGrey * 0.55;
          // the shaded parts take the sky's own colour, the lit ones the sun's
          vec3 sky = mix(uHorizon, uZenith, 0.35), sun = mix(uSunColor, vec3(1.0), 0.45);
          vec3 shade = mix(sky * 0.92, vec3(dot(sky, vec3(0.3, 0.55, 0.15))), 0.35 + uGrey * 0.4) * (1.0 - uGrey * 0.28);
          vec3 c = mix(shade, sun * 1.12, lit);
          // with the sun behind: bright through the thin edges, dark in the thick of it
          float through = pow(max(dot(vRay, uSunDir), 0.0), 5.0) * (1.0 - uGrey) * (1.0 - uNight);
          c = mix(c, c * 0.82, through * m.b);
          c += uSunColor * through * pow(1.0 - m.b, 3.0) * 0.9;
          c *= mix(1.0, 0.45, smoothstep(0.45, 1.0, uNight));
          // and the far ones stand in the haze
          a *= mix(0.62, 0.96, smoothstep(0.02, 0.22, vRay.y));
          c = mix(c, uHorizon * mix(1.0, 0.8, uNight), 0.5 * (1.0 - smoothstep(0.02, 0.28, vRay.y)));
          gl_FragColor = vec4(c, a * (1.0 - uShroud));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(g, this.mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -5; // (over the sky and the stars, behind everything else that can be seen through)
  }

  /** Drift them on, and lay them out round the eye, the farthest first. */
  /** How far a blizzard has hidden them. */
  shroud = 0;
  update(dt: number, eye: THREE.Vector3, night: number, cloud: number, gloom = 0): void {
    this.time += dt;
    // The wind veers slowly over a few minutes and gusts a little
    const heading = 0.5 + Math.sin(this.time * 0.004) * 0.6, speed = 5.2 + Math.sin(this.time * 0.031) * 1.3;
    this.wind.x += Math.cos(heading) * speed * dt; this.wind.y += Math.sin(heading) * speed * dt;
    const half = SPAN / 2, wrap = (v: number) => ((v % SPAN) + SPAN) % SPAN - half;
    const share = 0.42 + cloud * 0.75; // how much of the sky's stock of clouds is out today
    const P = this.place.array as Float32Array, L = this.look.array as Float32Array, D = this.far;
    this.at.forEach((c, i) => { D[i] = Math.hypot(wrap(c.x + this.wind.x * c.drift - eye.x), wrap(c.z + this.wind.y * c.drift - eye.z)); });
    this.order.sort((a, b) => D[b] - D[a]);
    this.order.forEach((k, i) => {
      const c = this.at[k], x = wrap(c.x + this.wind.x * c.drift - eye.x), z = wrap(c.z + this.wind.y * c.drift - eye.z), out = Math.max(0, Math.min(1, (share - c.rank) / 0.12));
      const edge = 1 - Math.max(0, Math.min(1, (D[k] - half * 0.72) / (half * 0.26)));
      P[i * 4] = eye.x + x; P[i * 4 + 1] = eye.y * 0.35 + c.y - cloud * 30; P[i * 4 + 2] = eye.z + z; P[i * 4 + 3] = c.w * (0.8 + out * 0.2) * (1 + cloud * 0.3);
      // (which shape, and how solid it is with one added, so its sign can say which way round it's drawn)
      L[i * 2] = c.kind; L[i * 2 + 1] = (1 + out * edge) * c.flip;
    });
    this.place.needsUpdate = this.look.needsUpdate = true;
    const u = this.mat.uniforms;
    u.uShroud.value = this.shroud; u.uNight.value = night; u.uGrey.value = Math.min(1, cloud * 1.15) + gloom * 0.75; // (under a storm at sea they're near black)
    (u.uAt.value as THREE.Vector3).copy(eye);
  }
}
