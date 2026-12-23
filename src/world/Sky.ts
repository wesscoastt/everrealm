import * as THREE from 'three';
import { DEEP, DEEP_GLSL } from './deep';
import { realmHour, setHourShift, worldHour } from './clock';
import type { WeatherState } from './weather';
import { COVER_N, coverTexture, precipitation } from './precip';
import { SharedUniforms } from './materials';
import { createSeededRandom } from '../utils/random';
import { regionAt, SEA, type RegionId } from './terrain';
import { MIST } from './mist';
import { HAZE, HAZE_TINT, LIGHT } from './light';

/** The lands where the northern lights show on a clear night (owner 2026-11-05: "northern lights over the northern lands"). */
const AURORA_LANDS = new Set<RegionId>(['starfall', 'tolmen', 'sickle']);

interface Key {
  t: number;
  zenith: string;
  horizon: string;
  sun: string;
  sunI: number;
  hemiSky: string;
  hemiGround: string;
  hemiI: number;
  fog: string;
}

// Colour keys across the day. Hours 0-24.
// Night keeps a cool moonlit ambient strong enough to read walls and streets by; lamps do the rest.
const KEYS: Key[] = [
  { t: 0, zenith: '#070d22', horizon: '#18264a', sun: '#9fb4ec', sunI: 0.6, hemiSky: '#3e5694', hemiGround: '#1c1e2c', hemiI: 0.95, fog: '#16213e' },
  { t: 4.6, zenith: '#0b1530', horizon: '#26365e', sun: '#9fb4ec', sunI: 0.55, hemiSky: '#3e5694', hemiGround: '#1c1e2c', hemiI: 0.9, fog: '#1d2a4c' },
  { t: 6.0, zenith: '#3a5a9a', horizon: '#f2a273', sun: '#ffb27a', sunI: 1.1, hemiSky: '#8a9ccc', hemiGround: '#5a4434', hemiI: 0.8, fog: '#d8a88c' },
  { t: 8.0, zenith: '#4a8ad6', horizon: '#d6e6ee', sun: '#fff0d6', sunI: 2.5, hemiSky: '#bcd8f2', hemiGround: '#6a5a3a', hemiI: 1.05, fog: '#c4dcea' },
  { t: 12.0, zenith: '#3b80da', horizon: '#c4e2f4', sun: '#fffaf0', sunI: 2.9, hemiSky: '#c8e0f6', hemiGround: '#6d5c3c', hemiI: 1.1, fog: '#bcd9ee' },
  { t: 16.5, zenith: '#4479c4', horizon: '#f2d6aa', sun: '#ffd49a', sunI: 2.5, hemiSky: '#c4d6ec', hemiGround: '#6f5534', hemiI: 1.0, fog: '#e2d0b0' },
  { t: 18.6, zenith: '#2e3f80', horizon: '#f39060', sun: '#ff9a5e', sunI: 1.3, hemiSky: '#9a8ab8', hemiGround: '#5a3a2a', hemiI: 0.8, fog: '#d48a70' },
  { t: 20.2, zenith: '#0f1838', horizon: '#3a3a66', sun: '#9fb4ec', sunI: 0.55, hemiSky: '#45568e', hemiGround: '#1e2030', hemiI: 0.95, fog: '#2a2c50' },
  { t: 24, zenith: '#070d22', horizon: '#18264a', sun: '#9fb4ec', sunI: 0.6, hemiSky: '#3e5694', hemiGround: '#1c1e2c', hemiI: 0.95, fog: '#16213e' },
];

/** Side of the square of sky the clouds wrap around the player in. */
const CLOUD_SPAN = 1500;
interface CloudPart { dx: number; dy: number; dz: number; w: number; h: number; d: number; ph: number }
interface Cloud { x: number; z: number; y: number; drift: number; parts: CloudPart[] }
const cloudPos = new THREE.Vector3(), cloudScale = new THREE.Vector3(), cloudQ = new THREE.Quaternion(), cloudM = new THREE.Matrix4();

const c1 = new THREE.Color(), c2 = new THREE.Color();
function lerpColor(a: string, b: string, t: number, out: THREE.Color): THREE.Color {
  return out.copy(c1.set(a)).lerp(c2.set(b), t);
}

const GREY = new THREE.Color('#8e97a2');
const tmpC = new THREE.Color();
const UP = new THREE.Vector3(0, 1, 0), lx = new THREE.Vector3(), ly = new THREE.Vector3(), lc = new THREE.Vector3(), lead2 = new THREE.Vector3();

/** Each water's colour, and how thick it is to look through: clear over a reef, brown in a river. */
const WATERS = { warm: { tint: '#2aa9c0', thick: 0.62 }, temperate: { tint: '#2a8d94', thick: 0.95 }, cold: { tint: '#2c7898', thick: 0.85 }, fresh: { tint: '#5c9468', thick: 1.7 } } as const;

export class Sky {
  readonly group = new THREE.Group();
  readonly sun: THREE.DirectionalLight;
  readonly hemi: THREE.HemisphereLight;
  readonly fog: THREE.Fog;
  private dome: THREE.Mesh;
  private domeMat: THREE.ShaderMaterial;
  private clouds: THREE.InstancedMesh;
  /** Rock overhead (a cave, a dungeon): no clouds, which would otherwise show through it. */
  underground = false;
  private cloudMat: THREE.MeshBasicMaterial;
  private cloudSet: Cloud[] = [];
  private cloudTime = 0;
  /** How far the wind has carried the clouds so far (x, z). */
  private wind = new THREE.Vector2();
  private stars: THREE.Points;
  private farMats: THREE.MeshBasicMaterial[] = [];
  readonly sunDir = new THREE.Vector3();
  /** Hours added to the realm clock (only the debug hook sets it). */
  /** The hour of the day: the realm's, shared by everyone online (see world/clock.ts). */
  get hour(): number { return worldHour(); }
  set hour(h: number) { setHourShift(h - realmHour()); }
  /** 0 at midday, 1 at full night. */
  night = 0;
  /** (the clouds' own copy of the night, for their lighting) */
  private readonly cloudNight = { value: 0 };
  /** How strongly the northern lights show (0..1), eased. */
  aurora = 0;
  /** The camera is under water: a close blue-green fog closes in. */
  underwater = false;
  /** Which waters the eye is in, and how high their surface is over it (world/deep.ts). */
  waters: 'warm' | 'cold' | 'temperate' | 'fresh' = 'temperate';
  waterTop = 15.86;
  /** The water's own colour here, sliding from one sea's to the next. */
  readonly waterTint = new THREE.Color('#2b8a96');
  /** The weather now (eased toward the target), and where it's heading. */
  readonly weather: WeatherState = { cloud: 0.1, precip: 0, snow: false, mist: 0, name: 'Clear' };
  private weatherTo: WeatherState = { ...this.weather };
  /** A roof overhead: no rain drawn (it would fall through it). */
  sheltered = false;
  /** Lightning: a white flash that fades. */
  flash = 0;
  /** The height below which no rain or snow falls at (x, z): set by the game (ground, floors, roofs). */
  coverAt: ((x: number, z: number) => number) | null = null;
  private cover = coverTexture();
  private coverOrigin = new THREE.Vector2(1e9, 1e9);
  /** When the cover map was last filled (real milliseconds: the weather's own step is scaled). */
  private coverAtMs = 0;
  private rain = precipitation('rain', this.cover, this.coverOrigin);
  private snow = precipitation('snow', this.cover, this.coverOrigin);
  private precipTime = 0;

  constructor(scene: THREE.Scene, private shared: SharedUniforms) {
    this.fog = new THREE.Fog('#c4dcea', 120, 1100);
    scene.fog = this.fog;

    this.hemi = new THREE.HemisphereLight('#c8e0f6', '#6d5c3c', 1.1);
    scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight('#fff0d6', 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.normalBias = 0.04;
    this.reachShadows(true);
    // Small things cast only where you'd see it (a cup's shadow within twenty blocks, a person's within forty-odd), and
    // walls, trees and hills all the way out: a town is thousands of small things, each drawn again for its shadow
    {
      const f = this.sun.shadow.getFrustum(), all = f.intersectsSphere.bind(f);
      f.intersectsSphere = (s) => {
        const r = s.radius;
        if (r < 2.2) {
          const reach = r < 0.3 ? 18 : r < 0.8 ? 30 : 44, dx = s.center.x - this.shadowsAt.x, dz = s.center.z - this.shadowsAt.z;
          if (dx * dx + dz * dz > reach * reach) return false;
        }
        return all(s);
      };
    }
    LIGHT.uCover.value = this.cover;
    LIGHT.uCoverAt.value = this.coverOrigin;
    scene.add(this.sun);
    scene.add(this.sun.target);

    this.domeMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uZenith: { value: new THREE.Color() },
        uHorizon: { value: new THREE.Color() },
        uSunDir: shared.uSunDir,
        uSunColor: shared.uSunColor,
        uNight: { value: 0 },
        // The northern lights: how strongly they show, and the clock they ripple by
        uAurora: { value: 0 },
        uClock: { value: 0 },
        // Under the water the whole sky is the water's own murk (fog doesn't reach a sky dome)
        uUnder: { value: 0 },
        uCloudy: { value: 0 },
        uFog: { value: new THREE.Color() },
        uDeep: { value: DEEP },
      },
      vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }`,
      fragmentShader: `${DEEP_GLSL} uniform vec4 uDeep; uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uSunDir; uniform vec3 uSunColor; uniform float uNight; uniform float uUnder; uniform vec3 uFog; uniform float uAurora; uniform float uClock; varying vec3 vDir;
      uniform float uCloudy;
      float h3(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      float hsh(float n){ return fract(sin(n) * 43758.5453); }
      float vn(float x){ float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(hsh(i), hsh(i + 1.0), f); }
      // Curtains of light hung across the north: rays that rise from a wavering lower hem, green at the foot,
      // violet toward the top, the folds drifting slowly along
      vec3 aurora(vec3 d){
        if (d.y < 0.02) return vec3(0.0);
        float az = atan(d.x, -d.z);
        float north = smoothstep(-0.2, 0.5, -d.z / max(0.001, length(d.xz)));
        vec3 acc = vec3(0.0);
        for (int k = 0; k < 3; k++) {
          float fk = float(k);
          float fold = az * (2.4 + fk * 0.9) + uClock * (0.05 + fk * 0.02) + fk * 1.7;
          float hem = 0.12 + fk * 0.07 + 0.06 * sin(fold) + 0.03 * sin(fold * 2.7 + uClock * 0.11);
          float above = d.y - hem;
          float body = smoothstep(-0.015, 0.02, above) * exp(-max(above, 0.0) * (6.0 + fk * 2.0));
          float rays = 0.45 + 0.55 * vn(az * 60.0 + fk * 13.0 + sin(uClock * 0.2 + az * 4.0) * 3.0);
          float shimmer = 0.75 + 0.25 * sin(uClock * 0.7 + az * 9.0 + fk);
          vec3 c = mix(vec3(0.15, 1.0, 0.45), vec3(0.6, 0.25, 0.95), smoothstep(0.0, 0.22, above));
          acc += c * body * rays * shimmer * (0.7 - fk * 0.18);
        }
        return acc * north;
      }
      void main(){
        float h = clamp(vDir.y, -0.2, 1.0);
        vec3 col = mix(uHorizon, uZenith, pow(max(h, 0.0), 0.55));
        if (h < 0.0) col = mix(uHorizon, uHorizon * 0.7, -h * 4.0);
        float d = max(dot(normalize(vDir), uSunDir), 0.0);
        float disc = smoothstep(0.9993, 0.9997, d);
        float glow = pow(d, 18.0) * 0.55 + pow(d, 4.0) * 0.18;
        col += uSunColor * (glow * (1.0 - uNight * 0.7) + disc * (1.6 - uNight * 1.2));
        // The moon opposite the sun: a lit globe with its grey seas, a close halo and a wide one
        vec3 D = normalize(vDir);
        float m = max(dot(D, -uSunDir), 0.0);
        if (uNight > 0.01) {
          vec3 mx = normalize(cross(vec3(0.0, 1.0, 0.0), -uSunDir)), my = cross(-uSunDir, mx);
          vec2 mp = vec2(dot(D, mx), dot(D, my)) / 0.043;
          float mr = length(mp), face = 1.0 - smoothstep(0.94, 1.0, mr);
          float seas = smoothstep(0.42, 0.66, n3(vec3(mp * 1.6, 3.7)) * 0.65 + n3(vec3(mp * 4.3, 9.1)) * 0.35);
          vec3 moon = mix(vec3(0.98, 0.97, 0.92), vec3(0.62, 0.66, 0.74), seas) * (1.0 - 0.28 * mr * mr);
          float front = step(0.0, dot(D, -uSunDir));
          col = mix(col, moon * 1.35, face * uNight * front);
          col += vec3(0.42, 0.52, 0.8) * (pow(m, 900.0) * 0.5 + pow(m, 30.0) * 0.2) * uNight * (1.0 - face);
          // The Milky Way: a long band of far stars, brighter at its heart, with dark lanes wandering through it
          float vis = uNight * uNight * (1.0 - uCloudy) * smoothstep(0.0, 0.25, D.y);
          if (vis > 0.01) {
            vec3 ax = normalize(vec3(0.62, 0.34, -0.70));
            float off = dot(D, ax), band = exp(-off * off * 26.0);
            if (band > 0.02) {
              float cl = n3(D * 7.0) * 0.5 + n3(D * 17.0 + 4.0) * 0.3 + n3(D * 41.0) * 0.2;
              float lane = smoothstep(0.40, 0.62, n3(D * 9.0 + 21.0) * 0.6 + n3(D * 23.0 + 5.0) * 0.4) * exp(-off * off * 90.0);
              vec3 mw = mix(vec3(0.30, 0.36, 0.62), vec3(0.72, 0.60, 0.62), exp(-off * off * 120.0) * cl);
              col += mw * band * smoothstep(0.28, 0.8, cl) * (1.0 - lane * 0.8) * 0.30 * vis * (1.0 - pow(m, 6.0) * 0.7);
            }
          }
        }
        if (uAurora > 0.001) col += aurora(normalize(vDir)) * uAurora * uNight * 0.9;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        if (uUnder > 0.5) gl_FragColor.rgb = deepGlow(uFog, normalize(vDir), cameraPosition.y, uDeep.x, uSunDir);
      }`,
    });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(2200, 32, 16), this.domeMat);
    this.dome.frustumCulled = false;
    this.dome.renderOrder = -10;
    this.group.add(this.dome);

    // Chunky drifting clouds: clusters of flattened boxes in two layers. Each cluster has a fixed
    // place in the world and drifts with the wind; positions wrap around the player inside
    // CLOUD_SPAN, and the shader fades clusters out toward the wrap edge so none pop in.
    // Flat, painted shading (bright tops, pale sides, soft grey undersides) rather than lit:
    // seen from below, lit boxes go dark and muddy.
    this.cloudMat = new THREE.MeshBasicMaterial({ color: '#ffffff', vertexColors: true, transparent: true, opacity: 0.85, fog: false, depthWrite: false });
    this.cloudMat.onBeforeCompile = (sh) => {
      sh.uniforms.uSunDir = this.shared.uSunDir;
      sh.uniforms.uSunColor = this.shared.uSunColor;
      sh.uniforms.uCloudNight = this.cloudNight;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vCloudFade;\nvarying vec3 vCN;')
        .replace('#include <project_vertex>', `#include <project_vertex>
          vec4 cloudWorld = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
          vCN = normalize(mat3(modelMatrix * instanceMatrix) * normal);
          vCloudFade = 1.0 - smoothstep(${(CLOUD_SPAN * 0.3).toFixed(1)}, ${(CLOUD_SPAN * 0.47).toFixed(1)}, length(cloudWorld.xz - cameraPosition.xz));`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vCloudFade;\nvarying vec3 vCN;\nuniform vec3 uSunDir;\nuniform vec3 uSunColor;\nuniform float uCloudNight;')
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>
          // (the graphics overhaul) lit as a cumulus is: the undersides a cool grey, the tops white, the faces
          // toward the sun warm with its colour, strongest with the sun low, a silver edge where it shines past
          vec3 n = normalize(vCN);
          float toSun = dot(n, normalize(uSunDir));
          float day = 1.0 - uCloudNight;
          gl_FragColor.rgb *= mix(vec3(0.72, 0.76, 0.86), vec3(1.04), smoothstep(-0.9, 0.9, n.y));
          float low = 1.0 - clamp(uSunDir.y * 2.0, 0.0, 1.0);
          gl_FragColor.rgb += uSunColor * pow(max(toSun, 0.0), 1.5) * (0.12 + low * 0.35) * day;
          gl_FragColor.a *= vCloudFade;`);
    };
    const rnd = createSeededRandom(77);
    let count = 0;
    for (let c = 0; c < 70; c++) {
      const high = c >= 52;
      const cluster: Cloud = { x: rnd() * CLOUD_SPAN, z: rnd() * CLOUD_SPAN, y: high ? 150 + rnd() * 14 : 94 + rnd() * 26, drift: high ? 1.6 : 0.85 + rnd() * 0.3, parts: [] };
      const n = high ? 2 + Math.floor(rnd() * 3) : 6 + Math.floor(rnd() * 7);
      // (low ones heaped as cumulus are: a broad flat foot, puffs piled on it, the tallest near the middle)
      const footW = 30 + rnd() * 26, footD = 22 + rnd() * 16;
      for (let k = 0; k < n; k++) {
        if (high) { cluster.parts.push({ dx: (rnd() - 0.5) * 60, dy: (rnd() - 0.5) * 2, dz: (rnd() - 0.5) * 26, w: 30 + rnd() * 40, h: 1.5 + rnd() * 1.5, d: 10 + rnd() * 14, ph: rnd() * 6.28 }); continue; }
        if (k === 0) { cluster.parts.push({ dx: 0, dy: 0, dz: 0, w: footW, h: 3 + rnd() * 2, d: footD, ph: rnd() * 6.28 }); continue; }
        const ox = (rnd() - 0.5) * footW * 0.7, oz = (rnd() - 0.5) * footD * 0.6, mid = 1 - Math.min(1, Math.hypot(ox / footW, oz / footD) * 2);
        const hh = 4 + rnd() * 5 + mid * 8;
        cluster.parts.push({ dx: ox, dy: hh / 2 + 1, dz: oz, w: 9 + rnd() * 12 + mid * 6, h: hh, d: 8 + rnd() * 10 + mid * 5, ph: rnd() * 6.28 });
      }
      count += n;
      this.cloudSet.push(cluster);
    }
    const box = new THREE.BoxGeometry(1, 1, 1);
    const normals = box.getAttribute('normal');
    const shade: number[] = [];
    for (let v = 0; v < normals.count; v++) {
      const y = normals.getY(v), k = y > 0.5 ? 1 : y < -0.5 ? 0.8 : 0.9;
      shade.push(k, k, k * 1.02);
    }
    box.setAttribute('color', new THREE.Float32BufferAttribute(shade, 3));
    this.clouds = new THREE.InstancedMesh(box, this.cloudMat, count);
    this.clouds.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.clouds.frustumCulled = false;
    this.group.add(this.clouds);

    // Stars: a few bright and coloured, most faint, crowding along the Milky Way, each with its own slow twinkle
    const starPos: number[] = [], starCol: number[] = [], starSize: number[] = [];
    const way = new THREE.Vector3(0.62, 0.34, -0.70).normalize(), tints = ['#ffffff', '#dfe8ff', '#c4d6ff', '#fff2d8', '#ffdcb4'], sc = new THREE.Color();
    for (let i = 0; i < 2600; i++) {
      const v = new THREE.Vector3(rnd() - 0.5, rnd() * 0.9 + 0.02, rnd() - 0.5).normalize();
      if (i > 1300) { v.addScaledVector(way, -v.dot(way) * (0.75 + rnd() * 0.25)); v.y = Math.abs(v.y) + 0.02; v.normalize(); }
      starPos.push(v.x * 2100, v.y * 2100, v.z * 2100);
      const mag = Math.pow(rnd(), 5), bright = 0.28 + mag * 0.9;
      sc.set(tints[Math.floor(rnd() * tints.length)]).multiplyScalar(bright);
      starCol.push(sc.r, sc.g, sc.b); starSize.push(1.1 + mag * 2.3);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
    sg.setAttribute('color', new THREE.Float32BufferAttribute(starCol, 3));
    sg.setAttribute('aSize', new THREE.Float32BufferAttribute(starSize, 1));
    const starMat = new THREE.PointsMaterial({ color: '#ffffff', size: 1, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false, vertexColors: true, blending: THREE.AdditiveBlending });
    starMat.onBeforeCompile = (s) => {
      s.uniforms.uTime = shared.uTime;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSize;\nuniform float uTime;')
        .replace('gl_PointSize = size;', 'gl_PointSize = size * aSize;')
        .replace('#include <color_vertex>', '#include <color_vertex>\nvColor *= 0.72 + 0.28 * sin(uTime * (0.7 + fract(position.x * 0.013) * 2.2) + position.z);');
      s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a *= 1.0 - smoothstep(0.18, 0.5, length(gl_PointCoord - 0.5));');
    };
    this.stars = new THREE.Points(sg, starMat);
    this.stars.frustumCulled = false;
    this.group.add(this.stars);

    scene.add(this.group);
    scene.add(this.rain.obj, this.snow.obj);
  }

  /** Half the width of ground the sun's shadows cover, in blocks, and the size of their map. */
  private shadowHalf = 0;
  /**
   * How far the shadows reach: with the fine picture they cover a hundred and sixty blocks, most of it in front of you
   * (they used to stop forty-eight blocks out, wherever you looked); without it, the old smaller square.
   */
  private readonly shadowsAt = new THREE.Vector3();
  reachShadows(far: boolean): void {
    const half = far ? 80 : 48, size = far ? 3072 : 2048;
    if (half === this.shadowHalf) return;
    this.shadowHalf = half;
    const sh = this.sun.shadow, cam = sh.camera;
    sh.mapSize.set(size, size);
    sh.map?.dispose(); sh.map = null;
    cam.left = -half; cam.right = half; cam.top = half; cam.bottom = -half; cam.near = 1; cam.far = far ? 380 : 260;
    sh.bias = far ? -0.0004 : -0.0006;
    cam.updateProjectionMatrix();
  }
  /** Which way the camera looks over the ground (set each frame by the game): the shadows' square leans that way. */
  readonly look = new THREE.Vector2(0, 0);

  /** Where the weather should go; the sky gets there over half a minute or so. */
  setWeather(w: WeatherState): void {
    this.weatherTo = w;
  }

  /** Ease the weather toward its target and move the rain or snow with the camera. */
  private updateWeather(dt: number, cam: THREE.Vector3): void {
    const W = this.weather, T = this.weatherTo, k = Math.min(1, dt / 25);
    // Change kind only once the old fall has thinned out
    if (W.snow !== T.snow && W.precip < 0.05) W.snow = T.snow;
    W.cloud += (T.cloud - W.cloud) * k;
    W.precip += ((W.snow === T.snow ? T.precip : 0) - W.precip) * k;
    W.mist += (T.mist - W.mist) * k;
    W.name = T.name;
    this.precipTime += dt;
    // What's overhead, round the camera: again when it moves a block, and every second or so as the land loads
    // The ground soaks through in half a minute of rain and dries over two or three after it
    const wants = W.snow ? 0 : Math.min(1, W.precip * 1.6), wet = LIGHT.uWet;
    wet.value += (wants - wet.value) * Math.min(1, dt / (wants > wet.value ? 12 : 70));
    if (wet.value < 0.003 && wants === 0) wet.value = 0;
    LIGHT.uRain.value = W.snow ? 0 : W.precip;
    if ((W.precip > 0.02 || wet.value > 0.01) && this.coverAt) {
      const ox = Math.floor(cam.x) - COVER_N / 2, oz = Math.floor(cam.z) - COVER_N / 2;
      const now = performance.now();
      if (now - this.coverAtMs > 1000 || ox !== this.coverOrigin.x || oz !== this.coverOrigin.y) {
        this.coverAtMs = now;
        const a = this.cover.image.data as Float32Array;
        for (let j = 0; j < COVER_N; j++) for (let i = 0; i < COVER_N; i++) a[i + j * COVER_N] = this.coverAt(ox + i + 0.5, oz + j + 0.5);
        this.cover.needsUpdate = true;
        this.coverOrigin.set(ox, oz);
      }
    }
    for (const [p, on] of [[this.rain, !W.snow], [this.snow, W.snow]] as const) {
      const show = on && W.precip > 0.02 && !this.underwater;
      p.obj.visible = show;
      if (!show) continue;
      const u = p.mat.uniforms;
      u.uTime.value = this.precipTime;
      u.uCam.value.copy(cam);
      // (under a roof the cover map keeps the drops outside, where you see them through the door)
      u.uAmount.value = W.precip;
      u.uOpacity.value = (W.snow ? 0.85 : 0.55) * (1 - this.night * 0.55);
    }
    this.flash = Math.max(0, this.flash - dt * 4);
  }

  /** Drift every cluster with the wind and lay it out around the player. */
  private updateClouds(dt: number, center: THREE.Vector3): void {
    this.cloudTime += dt;
    // The wind veers slowly over a few minutes and gusts a little.
    const heading = 0.5 + Math.sin(this.cloudTime * 0.004) * 0.6;
    const speed = 4.2 + Math.sin(this.cloudTime * 0.031) * 1.1;
    this.wind.x += Math.cos(heading) * speed * dt;
    this.wind.y += Math.sin(heading) * speed * dt;
    const half = CLOUD_SPAN / 2;
    const wrap = (v: number) => ((v % CLOUD_SPAN) + CLOUD_SPAN) % CLOUD_SPAN - half;
    let i = 0;
    for (const c of this.cloudSet) {
      const rx = wrap(c.x + this.wind.x * c.drift - center.x);
      const rz = wrap(c.z + this.wind.y * c.drift - center.z);
      for (const p of c.parts) {
        // Each puff swells and thins slowly so the shapes change as they travel.
        const b = 1 + Math.sin(this.cloudTime * 0.05 + p.ph) * 0.08;
        cloudPos.set(rx + p.dx, c.y + p.dy, rz + p.dz);
        cloudScale.set(p.w * b, p.h * (2 - b), p.d * b);
        this.clouds.setMatrixAt(i++, cloudM.compose(cloudPos, cloudQ, cloudScale));
      }
    }
    this.clouds.instanceMatrix.needsUpdate = true;
  }

  registerFarMaterial(m: THREE.MeshBasicMaterial): void {
    this.farMats.push(m);
  }

  update(dt: number, center: THREE.Vector3, timeScale: number): void {
    void timeScale;
    const h = this.hour;
    let i = 0;
    while (i < KEYS.length - 2 && KEYS[i + 1].t <= h) i++;
    const a = KEYS[i], b = KEYS[i + 1];
    const t = (h - a.t) / (b.t - a.t);
    const zen = lerpColor(a.zenith, b.zenith, t, this.domeMat.uniforms.uZenith.value);
    lerpColor(a.horizon, b.horizon, t, this.domeMat.uniforms.uHorizon.value);
    lerpColor(a.fog, b.fog, t, this.fog.color);
    {
      const w = WATERS[this.waters], ease = Math.min(1, dt * 0.6);
      this.waterTint.lerp(tmpC.set(w.tint), ease); DEEP.y += (w.thick - DEEP.y) * ease;
      DEEP.x = this.waterTop; DEEP.w = this.underwater ? 1 : 0;
      DEEP.z = (1 - this.night * 0.82) * (1 - this.weather.cloud * 0.35);
    }
    if (this.underwater) { this.fog.color.copy(this.waterTint).multiplyScalar(DEEP.z); if (LIGHT.uFine.value < 0.5) this.fog.color.convertLinearToSRGB(); this.fog.near = 0.5; this.fog.far = 60; }
    else { this.fog.near = 120; this.fog.far = 1100; }
    lerpColor(a.sun, b.sun, t, this.sun.color);
    this.sun.intensity = a.sunI + (b.sunI - a.sunI) * t;
    lerpColor(a.hemiSky, b.hemiSky, t, this.hemi.color);
    lerpColor(a.hemiGround, b.hemiGround, t, this.hemi.groundColor);
    this.hemi.intensity = a.hemiI + (b.hemiI - a.hemiI) * t;

    // Weather: grey skies dim the sun and wash the colours toward slate; mist and rain pull the fog in
    this.updateWeather(dt, center);
    const W = this.weather, c = W.cloud;
    tmpC.copy(GREY).multiplyScalar(1 - this.night * 0.8);
    zen.lerp(tmpC, c * 0.55);
    this.domeMat.uniforms.uHorizon.value.lerp(tmpC, c * 0.5);
    if (!this.underwater) {
      this.fog.color.lerp(tmpC, c * 0.5);
      const thick = Math.max(W.mist, W.precip * 0.55);
      this.fog.near = 120 * (1 - thick * 0.9);
      this.fog.far = 1100 - c * 300 - thick * 850;
    }
    // Under a lid of cloud the sun all but goes (shadows fade) and the light turns flat and cool
    this.sun.intensity *= 1 - c * 0.85;
    this.sun.color.lerp(tmpC.copy(GREY), c * 0.4);
    this.hemi.intensity *= (1 - c * 0.3) * 1.35; // (enough of the sky in the shade to see what's standing in it)
    this.hemi.color.lerp(GREY, c * 0.45);
    this.hemi.groundColor.multiplyScalar(1 - c * 0.3);
    tmpC.copy(GREY).multiplyScalar(1 - this.night * 0.8);
    if (this.flash > 0) { this.hemi.intensity += this.flash * 2.5; zen.lerp(tmpC.set('#dfe6ff'), this.flash * 0.6); }

    // Sun path: rises in the east (+x), sets in the west, tilted toward the south.
    const ang = ((h - 6) / 12) * Math.PI;
    const elev = Math.sin(ang);
    this.sunDir.set(Math.cos(ang), elev, 0.35).normalize();
    const isNight = elev < -0.05;
    // The light that casts shadows steps along the sun's path (every 1.5 realm minutes) instead of
    // gliding, so shadows hold still between steps rather than crawling a texel at a time
    const qa = ((Math.round(h * 40) / 40 - 6) / 12) * Math.PI;
    const lightDir = new THREE.Vector3(Math.cos(qa), Math.sin(qa), 0.35).normalize();
    if (isNight) lightDir.multiplyScalar(-1);
    if (lightDir.y < 0.18) lightDir.y = 0.18;
    lightDir.normalize();
    this.shared.uSunDir.value.copy(this.sunDir);
    this.shared.uSunColor.value.copy(this.sun.color);
    this.shared.uSkyColor.value.copy(zen).lerp(this.fog.color, 0.5);

    this.night = THREE.MathUtils.clamp(1 - (elev + 0.15) / 0.35, 0, 1);
    this.domeMat.uniforms.uNight.value = this.night;
    this.cloudNight.value = this.night;
    // The mist lying low (world/mist.ts): heavy in the early morning, lifting by mid-morning, back a little at dusk and
    // in the night, thick in rain or a mist; none under the water or underground
    {
      const morning = Math.max(0, 1 - Math.abs(h - 6.6) / 2.6), dusk = Math.max(0, 1 - Math.abs(h - 20.5) / 2.5);
      const w = this.weather, want = this.underwater || this.underground ? 0 : Math.min(1, 0.12 + morning * 0.7 + dusk * 0.25 + this.night * 0.18 + w.mist * 0.8 + w.precip * 0.35);
      MIST.w += (want - MIST.w) * Math.min(1, dt * 0.5);
      MIST.x = SEA + 9 + morning * 5 + w.mist * 8;
      MIST.y = 11 + morning * 4 + w.mist * 8;
      MIST.z = 0.012 + w.precip * 0.01 + w.mist * 0.012;
    }
    // What every material reads (world/light.ts): the sun by day and the moon by night, the sky's two colours, and the
    // warmth the haze takes on toward a low sun
    {
      const under = this.underground || this.underwater;
      LIGHT.uKeyDir.value.copy(this.sunDir); if (isNight) LIGHT.uKeyDir.value.multiplyScalar(-1);
      LIGHT.uKeyColor.value.copy(this.sun.color);
      LIGHT.uZenith.value.copy(this.domeMat.uniforms.uZenith.value); LIGHT.uHorizon.value.copy(this.domeMat.uniforms.uHorizon.value);
      const up = THREE.MathUtils.clamp(Math.abs(elev) * 4, 0, 1); // (nothing as the one sets and the other rises)
      LIGHT.uClear.value = this.underground ? 0 : up * (1 - c * 0.92) * (isNight ? 0.4 : 1);
      const low = 1 - THREE.MathUtils.clamp((elev - 0.12) / 0.6, 0, 1);
      HAZE.x = this.sunDir.x; HAZE.y = Math.max(0.02, this.sunDir.y); HAZE.z = this.sunDir.z;
      HAZE.w = under || elev < -0.12 ? 0 : (0.35 + low * 0.65) * (1 - c * 0.85) * THREE.MathUtils.clamp((elev + 0.12) * 6, 0, 1);
      HAZE_TINT.x = 1.22 + low * 0.38; HAZE_TINT.y = 1.12 + low * 0.04; HAZE_TINT.z = 1.0 - low * 0.22;
    }
    // The northern lights, on clear nights over the northern lands, coming and going over a few seconds as you cross into them
    {
      const r = regionAt(center.x, center.z), north = AURORA_LANDS.has(r.t < 0.5 ? r.a : r.b) ? 1 : 0;
      const want = north * (1 - Math.min(1, this.weather.cloud * 1.4)) * (this.underground || this.underwater ? 0 : 1);
      this.aurora += (want - this.aurora) * Math.min(1, dt * 0.4);
      this.domeMat.uniforms.uAurora.value = this.aurora;
      this.domeMat.uniforms.uClock.value += dt;
    }
    this.domeMat.uniforms.uUnder.value = this.underwater ? 1 : 0;
    this.domeMat.uniforms.uCloudy.value = Math.min(1, this.weather.cloud * 1.3);
    // (mixed in after the output conversion, as the fog is: the fine picture converts at the end, the plain one here)
    this.domeMat.uniforms.uFog.value.copy(this.fog.color); if (LIGHT.uFine.value < 0.5 && !this.underwater) this.domeMat.uniforms.uFog.value.convertLinearToSRGB();
    this.clouds.visible = !this.underwater && !this.underground;
    this.stars.visible = !this.underwater;
    this.shared.uGlow.value = 0.22 + this.night * 1.25;
    (this.stars.material as THREE.PointsMaterial).opacity = this.night * this.night * (1 - Math.min(1, this.weather.cloud * 1.2));
    // White by day, warmed by a low sun, blue-grey and dim at night
    this.cloudMat.color.set('#ffffff').lerp(this.sun.color, 0.3 * (1 - this.night)).lerp(this.fog.color, 0.12).lerp(GREY, this.weather.cloud * 0.55).multiplyScalar(1 - this.night * 0.78);
    this.cloudMat.opacity = 0.85 + this.weather.cloud * 0.12;

    // Shadow frustum follows the player, snapped to whole shadow-map texels in the light's own frame
    // (its x and y as the shadow camera sees them), so walking never slides the shadows by part of
    // a texel: that slide is what makes shadow edges shimmer
    const half = this.shadowHalf, snap = (half * 2) / this.sun.shadow.mapSize.x, lead = half > 48 ? half * 0.55 : 0;
    this.shadowsAt.copy(center);
    lead2.set(center.x + this.look.x * lead, center.y, center.z + this.look.y * lead);
    lx.crossVectors(UP, lightDir).normalize();
    ly.crossVectors(lightDir, lx);
    const u = Math.round(lead2.dot(lx) / snap) * snap, v = Math.round(lead2.dot(ly) / snap) * snap, w = lead2.dot(lightDir);
    lc.copy(lx).multiplyScalar(u).addScaledVector(ly, v).addScaledVector(lightDir, w);
    this.sun.target.position.copy(lc);
    this.sun.position.copy(lc).addScaledVector(lightDir, half > 48 ? 180 : 120);
    this.sun.target.updateMatrixWorld();

    this.group.position.set(center.x, 0, center.z);
    this.updateClouds(dt, center);

    for (const m of this.farMats) {
      const base = (m.userData.base as THREE.Color) ?? m.color.clone();
      m.userData.base = base;
      m.color.copy(base).lerp(this.fog.color, (m.userData.haze as number) ?? 0.5).multiplyScalar(1 - this.night * 0.55);
    }
  }
}
