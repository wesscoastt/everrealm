import * as THREE from 'three';
import { FONT, INK, PICTURES } from '../data/newYear';

// FIREWORKS (game/NewYear.ts says when and where). Every spark is worked out on the graphics card from the moment it was lit: where from,
// which way, how it falls and how it goes out. So a burst costs one write when it's made and nothing after, and every city in the world
// can go up at once. One lit beyond what the camera can see is drawn at the edge of it, as small as it ought to be, so a show forty
// minutes' walk off is still a row of little flowers along the horizon.

const MOST = 36000;
/** How far off the camera can still draw. */
const EDGE = 2200;

export type Shell = 'peony' | 'mum' | 'willow' | 'palm' | 'ring' | 'planet' | 'cross' | 'crackle' | 'strobe' | 'spiral' | 'pistil' | 'fish' | 'falls';
export const SHELLS: Shell[] = ['peony', 'mum', 'willow', 'palm', 'ring', 'planet', 'cross', 'crackle', 'strobe', 'spiral', 'pistil', 'fish'];

const tmp = new THREE.Color();
type V3 = [number, number, number];

export class Fireworks {
  readonly points: THREE.Mesh;
  private readonly mat: THREE.ShaderMaterial;
  private readonly at: Record<'aFrom' | 'aVel' | 'aCol' | 'aLife' | 'aFall', THREE.InstancedBufferAttribute>;
  private next = 0;
  private clock = 0;
  private lit = 0;
  /** The last moment anything's still burning: nothing's drawn after it. */
  private until = 0;

  constructor(scene: THREE.Scene, private readonly camera: THREE.PerspectiveCamera) {
    // (each spark's a sliver of light, drawn from where it was a moment ago to where it is, so it burns with a tail)
    const g = new THREE.InstancedBufferGeometry(), a = (n: number) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(MOST * n), n); b.setUsage(THREE.DynamicDrawUsage); return b; };
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = MOST;
    this.at = { aFrom: a(3), aVel: a(3), aCol: a(3), aLife: a(4), aFall: a(2) };
    for (const [k, b] of Object.entries(this.at)) g.setAttribute(k, b);
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uT: { value: 0 }, uSize: { value: new THREE.Vector2(1440, 810) }, uPx: { value: 800 }, uDay: { value: 0 } },
      // aLife: when it's lit, how long it burns, how big it is, and how it twinkles (0 steady, 1 a strobe; -1 it's smoke); aFall: what holds it back, and how it drops
      vertexShader: `
        uniform float uT, uPx; uniform vec2 uSize; attribute vec3 aFrom, aVel, aCol; attribute vec4 aLife; attribute vec2 aFall; varying vec3 vCol; varying float vA; varying vec2 vQ; varying float vLong, vSmoke;
        vec3 where(float t) { float k = aFall.x, run = k > 0.0 ? (1.0 - exp(-k * t)) / k : t; vec3 p = aFrom + aVel * run; p.y -= k > 0.0 ? aFall.y * (t - run) / k : 0.5 * aFall.y * t * t; return p; }
        vec4 seen(vec3 p, out float d) { vec4 mv = viewMatrix * vec4(p, 1.0); d = length(mv.xyz); mv.xyz /= max(1.0, d / ${EDGE.toFixed(1)}); return projectionMatrix * mv; }
        void main() {
          float t = uT - aLife.x, life = aLife.y; vCol = vec3(0.0); vA = 0.0; vQ = vec2(0.0); vLong = 0.0; vSmoke = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          if (t < 0.0 || t > life || life <= 0.0) return;
          float f = t / life, d, d2; vSmoke = aLife.w < 0.0 ? 1.0 : 0.0;
          vec4 h = seen(where(t), d); if (h.w <= 0.05) return;
          float tail = vSmoke > 0.5 ? 0.0 : 0.16 * (1.0 - f * 0.35);
          vec4 e = seen(where(max(0.0, t - tail)), d2); if (e.w <= 0.05) e = h;
          vec2 hs = h.xy / h.w * uSize * 0.5, es = e.xy / e.w * uSize * 0.5, along = hs - es; float len = length(along); vec2 dir = len > 0.01 ? along / len : vec2(1.0, 0.0), up = vec2(-dir.y, dir.x);
          float want = aLife.z * uPx / max(d, 1.0) * (vSmoke > 0.5 ? 0.7 + f * 1.1 : 1.0), wide = clamp(want, 1.6, vSmoke > 0.5 ? 420.0 : 46.0), at = mix(-wide - len, wide, position.x);
          vec2 s = hs + dir * at + up * wide * position.y;
          gl_Position = vec4(s / (uSize * 0.5) * h.w, h.z, h.w);
          vQ = vec2(at / wide, position.y); vLong = len / wide;
          float seed = fract(sin(dot(aVel.xz + aFrom.xy, vec2(12.9898, 78.233))) * 43758.5453);
          float tw = aLife.w <= 0.0 ? 1.0 : mix(1.0, step(0.5, fract(t * (7.0 + seed * 5.0) + seed)), aLife.w);
          // (packed together at the start they'd be one white glare: they come up as they spread)
          tw *= mix(0.22, 1.0, smoothstep(0.0, 0.14, t));
          // (white hot when it's lit, its own colour, and then an ember)
          vCol = mix(aCol, vec3(1.0, 0.95, 0.85), smoothstep(0.07, 0.0, f) * 0.8 * (1.0 - vSmoke)) * mix(1.0, 0.5, smoothstep(0.55, 1.0, f));
          vA = vSmoke > 0.5 ? smoothstep(0.0, 0.12, f) * (1.0 - f) * (1.0 - f) : tw * (1.0 - smoothstep(0.62, 1.0, f)) * min(1.0, 0.5 + want * 0.4);
        }`,
      fragmentShader: `
        uniform float uDay; varying vec3 vCol; varying float vA; varying vec2 vQ; varying float vLong, vSmoke;
        void main() {
          if (vA <= 0.0) discard;
          // (distance from the line it's come along, and how far back down it)
          float back = clamp(-vQ.x, 0.0, vLong), r = length(vec2(vQ.x + back, vQ.y)); if (r > 1.0) discard;
          float dim = vLong > 0.01 ? 1.0 - 0.9 * back / vLong : 1.0; dim *= dim;
          vec3 c;
          if (vSmoke > 0.5) c = vCol * pow(1.0 - r, 1.5) * 0.5;
          else { float core = smoothstep(0.5, 0.05, r), halo = pow(1.0 - r, 2.2); c = (vCol * (halo * 1.5 + core * 2.4) + vec3(core * 0.12)) * dim; }
          gl_FragColor = vec4(c * vA * mix(1.0, 0.75, uDay), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.points = new THREE.Mesh(g, this.mat);
    this.points.frustumCulled = false; this.points.renderOrder = 8; this.points.visible = false;
    scene.add(this.points);
  }

  /** Something's alight. */
  get burning(): boolean { return this.clock < this.until; }

  update(dt: number, width: number, height: number, night: number): void {
    this.clock += dt;
    this.points.visible = this.burning;
    if (!this.burning) { if (this.clock > 600) { this.clock = 0; this.until = 0; (this.at.aLife.array as Float32Array).fill(0); this.at.aLife.needsUpdate = true; } return; }
    const u = this.mat.uniforms; u.uT.value = this.clock; u.uDay.value = 1 - night;
    (u.uSize.value as THREE.Vector2).set(width, height);
    u.uPx.value = height / (2 * Math.tan((this.camera.fov * Math.PI) / 360));
    if (this.lit) this.push();
  }
  /** What's been written since the last frame goes to the card, and no more than that. */
  private push(): void {
    const n = Math.min(this.lit, MOST), from = (this.next - n + MOST) % MOST; this.lit = 0;
    for (const b of Object.values(this.at)) {
      b.clearUpdateRanges();
      if (from + n <= MOST) b.addUpdateRange(from * b.itemSize, n * b.itemSize);
      else { b.addUpdateRange(from * b.itemSize, (MOST - from) * b.itemSize); b.addUpdateRange(0, (from + n - MOST) * b.itemSize); }
      b.needsUpdate = true;
    }
  }

  /** One spark. `wait`: seconds from now till it's lit. `k`: the air holding it back; `fall`: how hard it drops. */
  spark(o: V3, v: V3, colour: string, wait: number, life: number, size: number, k = 1.6, fall = 3, twinkle = 0, bright = 1): void {
    const i = this.next; this.next = (i + 1) % MOST; this.lit++;
    this.at.aFrom.setXYZ(i, o[0], o[1], o[2]); this.at.aVel.setXYZ(i, v[0], v[1], v[2]);
    tmp.set(colour); this.at.aCol.setXYZ(i, tmp.r * bright, tmp.g * bright, tmp.b * bright);
    this.at.aLife.setXYZW(i, this.clock + wait, life, size, twinkle); this.at.aFall.setXY(i, k, fall);
    this.until = Math.max(this.until, this.clock + wait + life);
  }
  /** Where a spark lit at `o` and thrown `v` has got to after `t`. */
  private static after(o: V3, v: V3, t: number, k: number, fall: number): V3 {
    const run = (1 - Math.exp(-k * t)) / k; return [o[0] + v[0] * run, o[1] + v[1] * run - (fall * (t - run)) / k, o[2] + v[2] * run];
  }

  /** Up it goes: a bright head with a tail of embers, from the ground to where it bursts. Returns how long it takes. */
  rise(from: V3, to: V3, colour = '#ffd890', secs = 1.5, wait = 0, fine = 1): number {
    const g = 9, v: V3 = [(to[0] - from[0]) / secs, (to[1] - from[1]) / secs + (g * secs) / 2, (to[2] - from[2]) / secs];
    this.spark(from, v, '#fff0c8', wait, secs, 0.85, 0, g);
    const n = Math.round(26 * fine);
    for (let i = 0; i < n; i++) {
      const t = (i / n) * secs, wob = Math.sin(i * 1.9) * 0.35;
      const p: V3 = [from[0] + v[0] * t + wob, from[1] + v[1] * t - 0.5 * g * t * t, from[2] + v[2] * t + Math.cos(i * 1.7) * 0.35];
      this.spark(p, [Math.random() - 0.5, -1.5, Math.random() - 0.5], colour, wait + t, 0.5 + Math.random() * 0.5, 0.42, 1, 2, 0, 0.75);
    }
    return secs;
  }

  /** A round of directions, evenly over a ball. */
  private static ball(n: number, jitter = 0.08): V3[] {
    const out: V3[] = [];
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963, j = 1 + (Math.random() - 0.5) * jitter * 2;
      out.push([Math.cos(a) * r * j, y * j, Math.sin(a) * r * j]);
    }
    return out;
  }

  /** A shell bursting at `o`, `size` blocks across from the middle to the edge. `fine`: how many sparks, for one a long way off (0.35) or close to (1). */
  burst(o: V3, kind: Shell, size: number, colours: string[], wait = 0, fine = 1): void {
    const c = (i: number) => colours[i % colours.length], K = 1.7, s = size * K, N = (n: number) => Math.max(10, Math.round(n * fine));
    const S = 0.55 + size * 0.016, mul = (d: V3, m: number): V3 => [d[0] * m, d[1] * m, d[2] * m];
    const tilt = Math.random() * Math.PI, tx = Math.cos(tilt), tz = Math.sin(tilt), lean = 0.35 + Math.random() * 0.5;
    /** A point round a hoop, tipped over. */
    const hoop = (a: number): V3 => { const x = Math.cos(a), y = Math.sin(a) * lean, z = Math.sin(a) * Math.sqrt(1 - lean * lean); return [x * tx - z * tz, y, x * tz + z * tx]; };
    // (the flash, and its smoke, lit by it, drifting off)
    this.spark(o, [0, 0, 0], '#fff4dc', wait, 0.24, S * 11, 1, 0, 0, 1.2);
    if (kind !== 'falls') for (let i = 0; i < Math.round(5 * fine); i++) this.spark(o, [(Math.random() - 0.5) * size * 1.3, (Math.random() - 0.5) * size, (Math.random() - 0.5) * size * 1.3], c(0), wait + 0.05, 3 + Math.random() * 1.5, size * 0.5, 1.2, -0.8, -1, 0.11);
    switch (kind) {
      case 'peony': Fireworks.ball(N(190)).forEach((d, i) => this.spark(o, mul(d, s), c(i < N(190) / 2 ? 0 : 1), wait, 1.7 + Math.random() * 0.5, S, K, 5)); break;
      case 'pistil': Fireworks.ball(N(150)).forEach((d) => this.spark(o, mul(d, s), c(0), wait, 1.9 + Math.random() * 0.4, S, K, 5)); Fireworks.ball(N(60)).forEach((d) => this.spark(o, mul(d, s * 0.42), c(1), wait, 1.7, S * 1.1, K, 5)); break;
      case 'mum': Fireworks.ball(N(80)).forEach((d) => { for (let j = 0; j < 3; j++) this.spark(o, mul(d, s), j ? c(1) : c(0), wait + j * 0.13, 2.1 - j * 0.1, S * (1 - j * 0.2), K, 4, 0, 1 - j * 0.22); }); break;
      case 'willow': Fireworks.ball(N(60)).forEach((d) => { const v: V3 = [d[0] * s * 0.8, d[1] * s * 0.7 + size * 0.25, d[2] * s * 0.8]; for (let j = 0; j < 6; j++) this.spark(o, v, j ? c(0) : c(1), wait + j * 0.17, 3.7 - j * 0.1, S * (0.95 - j * 0.09), 1.25, 11, j > 3 ? 0.6 : 0, 1 - j * 0.12); }); break;
      case 'palm': { const n = 9; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + tilt, v: V3 = [Math.cos(a) * s * 0.85, s * (0.55 + (i % 2) * 0.25), Math.sin(a) * s * 0.85]; for (let j = 0; j < Math.round(12 * Math.max(0.5, fine)); j++) this.spark([o[0] + (Math.random() - 0.5), o[1] + (Math.random() - 0.5), o[2] + (Math.random() - 0.5)], v, j < 3 ? c(0) : '#ffc050', wait + j * 0.08, 2.6 - j * 0.05, S * (1.5 - j * 0.08), 1.2, 12, 0, 1 - j * 0.05); } for (let j = 0; j < 14; j++) this.spark([o[0], o[1] - j * 1.6, o[2]], [0, 1.2, 0], '#ffb040', wait - 0.25 + (14 - j) * 0.01, 1.5, S * 0.8, 1, 1); break; }
      case 'ring': for (const m of [1, 0.55]) { const n = N(m === 1 ? 64 : 40); for (let i = 0; i < n; i++) this.spark(o, mul(hoop((i / n) * Math.PI * 2), s * m), c(m === 1 ? 0 : 1), wait, 1.9, S * 1.1, K, 3.5); } break;
      case 'planet': Fireworks.ball(N(110)).forEach((d) => this.spark(o, mul(d, s * 0.5), c(0), wait, 2, S, K, 3)); { const n = N(90); for (let i = 0; i < n; i++) this.spark(o, mul(hoop((i / n) * Math.PI * 2), s * (0.95 + (i % 3) * 0.07)), c(1), wait, 2.1, S, K, 3); } break;
      case 'cross': Fireworks.ball(N(26), 0).forEach((d, i) => { const v = mul(d, s * 0.75), t = 0.75, p = Fireworks.after(o, v, t, K, 3); for (let j = 0; j < 5; j++) this.spark(o, v, c(0), wait + j * 0.05, t, S * (1.1 - j * 0.15), K, 3); for (let q = 0; q < 4; q++) { const a = (q * Math.PI) / 2 + i, w: V3 = [Math.cos(a) * s * 0.3, Math.sin(a) * s * 0.3, Math.sin(a + 1) * s * 0.2]; for (let j = 0; j < 3; j++) this.spark(p, w, c(1), wait + t + j * 0.05, 1, S * (1 - j * 0.2), K, 4); } }); break;
      case 'crackle': Fireworks.ball(N(110), 0.4).forEach((d) => { const v = mul(d, s * (0.6 + Math.random() * 0.4)), t = 1 + Math.random() * 0.8, p = Fireworks.after(o, v, t, K, 6); this.spark(o, v, '#ffa840', wait, t, S * 0.8, K, 6, 0, 0.8); for (let q = 0; q < 4; q++) this.spark(p, [(Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9], '#fff2c8', wait + t + q * 0.05, 0.22 + Math.random() * 0.2, S * 1.25, 3, 2, 0, 1.3); }); break;
      case 'strobe': Fireworks.ball(N(130), 0.35).forEach((d, i) => this.spark(o, mul(d, s * (0.45 + Math.random() * 0.55)), i % 3 ? '#ffffff' : c(0), wait, 3.2 + Math.random() * 0.8, S * 1.15, K, 4.5, 1, 1.15)); break;
      case 'spiral': for (let arm = 0; arm < 4; arm++) for (let i = 0; i < N(34); i++) { const f = i / N(34), a = arm * (Math.PI / 2) + f * 3.4, h = hoop(a); this.spark(o, mul(h, s * (0.12 + f * 0.95)), c(arm), wait + f * 0.35, 2.1, S * 1.05, K, 3); } break;
      case 'fish': for (let i = 0; i < N(34); i++) { const a = Math.random() * 6.28, b = Math.random() * 3.14; let p = o, d: V3 = [Math.cos(a) * Math.sin(b), Math.cos(b), Math.sin(a) * Math.sin(b)]; for (let q = 0; q < 4; q++) { const v = mul(d, s * 0.5); for (let j = 0; j < 4; j++) this.spark(p, v, c(j ? 1 : 0), wait + q * 0.38 + j * 0.05, 0.42, S * (1 - j * 0.16), 0.9, 3); p = Fireworks.after(p, v, 0.38, 0.9, 3); d = [d[0] + (Math.random() - 0.5) * 1.6, d[1] + (Math.random() - 0.5) * 1.6, d[2] + (Math.random() - 0.5) * 1.6]; } } break;
      case 'falls': for (let i = 0; i < N(200); i++) this.spark([o[0] + (Math.random() - 0.5) * size * 2.4 * tx, o[1], o[2] + (Math.random() - 0.5) * size * 2.4 * tz], [(Math.random() - 0.5) * 2, -2, (Math.random() - 0.5) * 2], i % 4 ? '#ffd890' : '#ffffff', wait + Math.random() * 5, 2.4, S * 0.8, 0.5, 9, 0.5); break;
    }
  }

  /** The way a picture has to face for somebody looking from here: its right, as they see it. */
  private side(o: V3): [number, number] {
    const dx = o[0] - this.camera.position.x, dz = o[2] - this.camera.position.z, d = Math.hypot(dx, dz) || 1; return [-dz / d, dx / d];
  }
  /** A picture opening out of the middle and hanging there. `size` is half its width. */
  picture(o: V3, art: string[], size: number, ink: (c: string) => string | null, wait = 0, hold = 3.4, dense = 2): number {
    const w = Math.max(...art.map((r) => r.length)), h = art.length, cell = (size * 2) / w, [sx, sz] = this.side(o), K = 4; let n = 0;
    art.forEach((row, j) => [...row].forEach((ch, i) => {
      const colour = ink(ch); if (!colour) return;
      for (let q = 0; q < dense * dense; q++) {
        const u = (i - w / 2 + ((q % dense) + 0.5) / dense) * cell, v = (h / 2 - j - (Math.floor(q / dense) + 0.5) / dense) * cell;
        this.spark(o, [sx * u * K, v * K, sz * u * K], colour, wait + Math.random() * 0.05, hold + Math.random() * 0.5, Math.max(0.55, (cell / dense) * 1.35), K, 0.9, 0, 0.8); n++;
      }
    }));
    this.spark(o, [0, 0, 0], '#fff4dc', wait, 0.25, size * 0.5, 1, 0);
    return n;
  }
  /** One of the realm's own (data/newYear.ts PICTURES). The Old Mother breathes. */
  shape(o: V3, id: string, size: number, wait = 0, dense = 2): void {
    const p = PICTURES[id]; if (!p) return;
    this.picture(o, p.art, size, (c) => INK[c] ?? null, wait, 3.4, dense);
    if (id === 'dragon') { const [sx, sz] = this.side(o); for (let i = 0; i < 90; i++) { const a = (Math.random() - 0.5) * 0.5, v = size * (0.9 + Math.random() * 0.9); this.spark([o[0] + sx * size * 0.92, o[1] + size * 0.06, o[2] + sz * size * 0.92], [sx * v, Math.sin(a) * v + 1, sz * v], ['#ffe070', '#ff8a2a', '#ff4a1a'][i % 3], wait + 1 + Math.random() * 1.1, 0.9, 1.5, 1.3, 2, 0, 1.2); } }
    if (id === 'comet') { const [sx, sz] = this.side(o); for (let i = 0; i < 60; i++) this.spark([o[0] + sx * size * (0.4 + Math.random() * 0.6), o[1] + size * (0.3 + Math.random() * 0.5), o[2] + sz * size * (0.4 + Math.random() * 0.6)], [sx * 9, 7, sz * 9], ['#ffd852', '#b47aff'][i % 2], wait + 0.6 + Math.random() * 1.6, 1, 0.9, 1, 1, 0.5); }
  }
  /** Written across the sky. `size` is half its width. */
  words(o: V3, text: string, size: number, colours: string[], wait = 0, dense = 2): void {
    const rows = Array.from({ length: 7 }, () => ''); let k = 0;
    for (const ch of text) { const f = FONT[ch]?.split(' '); for (let j = 0; j < 7; j++) rows[j] += (f ? f[j].replace(/1/g, String.fromCharCode(97 + (k % colours.length))).replace(/0/g, '.') : '...') + '.'; if (f) k++; }
    this.picture(o, rows, size, (c) => (c === '.' ? null : colours[c.charCodeAt(0) - 97] ?? null), wait, 4.6, dense);
  }
  /**
   * The game's own mark (owner 2026-12-31: "have the ever realm logo be one too"): the teal gem, EVER in cream and REALM in moss, with the
   * gold of their edges under them (ui/styles.css .logo). It's taken from the lettering itself, so it's the logo and not a drawing of it.
   */
  private static mark: string[] | null = null;
  private static logoArt(): string[] {
    if (Fireworks.mark) return Fireworks.mark;
    const W = 150, H = 62, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true })!, face = getComputedStyle(document.documentElement).getPropertyValue('--px') || 'sans-serif';
    let fs = 40; const font = () => { x.font = `700 ${fs}px ${face}`; }; font();
    fs = Math.floor((fs * (W - 6)) / x.measureText('EVERREALM').width); font();
    const wE = x.measureText('EVER').width, x0 = (W - x.measureText('EVERREALM').width) / 2, base = H - 6;
    const lay = (draw: () => void) => { x.clearRect(0, 0, W, H); draw(); return x.getImageData(0, 0, W, H).data; };
    x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
    const ever = lay(() => x.fillText('EVER', x0, base)), realm = lay(() => x.fillText('REALM', x0 + wE, base));
    const on = (d: Uint8ClampedArray, i: number, j: number) => i >= 0 && j >= 0 && i < W && j < H && d[(j * W + i) * 4 + 3] > 120;
    let top = H; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (on(ever, i, j) || on(realm, i, j)) top = Math.min(top, j);
    const gy = top - 13, gem = (i: number, j: number) => { const d = Math.abs(i - W / 2) + Math.abs(j - gy); return d > 9 ? '.' : d > 7.4 ? 'k' : j < gy - 4 ? 'h' : j < gy + 1 ? 't' : 'd'; };
    const rows = Array.from({ length: H + 14 }, (_, jj) => { const j = jj - 14; let r = ''; for (let i = 0; i < W; i++) r += on(ever, i, j) ? 'e' : on(realm, i, j) ? 'm' : on(ever, i, j - 2) || on(realm, i, j - 2) ? 'g' : gem(i, j); return r; });
    while (rows.length && !/[^.]/.test(rows[0])) rows.shift(); while (rows.length && !/[^.]/.test(rows[rows.length - 1])) rows.pop();
    if (document.fonts?.status !== 'loading') Fireworks.mark = rows;
    return rows;
  }
  /** `fine` under 1 for one a long way off: every other spark of it. */
  logo(o: V3, size: number, wait = 0, fine = 1): void {
    const INKS: Record<string, string> = { e: '#d8c498', m: '#5ed01c', g: '#c87a14', t: '#1cc4ec', d: '#0a7ca8', h: '#d8f8ff', k: '#0c5a80' };
    const all = Fireworks.logoArt(), art = fine >= 1 ? all : all.filter((_, j) => j % 2 === 0).map((r) => [...r].filter((_, i) => i % 2 === 0).join(''));
    this.picture(o, art, size, (c) => INKS[c] ?? null, wait, 6.5, 1);
    // (and the gem throws a ring)
    const [sx, sz] = this.side(o), gy = o[1] + (all.length / 2 - 9) * ((size * 2) / 150), n = Math.round(60 * fine);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, v = size * 0.62; this.spark([o[0], gy, o[2]], [sx * Math.cos(a) * v, Math.sin(a) * v, sz * Math.cos(a) * v], i % 2 ? '#1cc4ec' : '#a8f0ff', wait + 0.9, 1.7, 0.55 + size * 0.012, 1.7, 2); }
  }
  dispose(): void { this.points.removeFromParent(); this.points.geometry.dispose(); this.mat.dispose(); }
}
