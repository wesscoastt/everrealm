import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HIDE, PLATE, scaleKit, skull } from './sleepingMother';

// THE OLD MOTHER ON THE WING: the same plates and the same fire as she has asleep (game/sleepingMother.ts), with her neck out, her
// legs drawn up, her tail following after, and sixty blocks of wing. She's as long as a street. +z's the way she's going.
//
// Her wings aren't hinged: each is a sheet with a bend running out along it, arm first and the tips a moment after, which is how a
// thing that size gets about. The fingers and the skin between them are laid on that bend again each frame.

const { EDGE, RIDGE, BELLY, HORN, CLAW, SKIN, BONE } = HIDE;
const h1 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const smooth = (k: number) => k * k * (3 - 2 * k);

/** Along her, tail to skull: how far, and how thick. */
const THICK: [number, number][] = [[-27, 0.14], [-23, 0.45], [-18, 0.85], [-13, 1.4], [-8.5, 2.2], [-4, 3.0], [0, 3.35], [3.5, 3.1], [6.5, 2.2], [9, 1.6], [12, 1.35], [15, 1.3]];
const thick = (z: number) => { for (let i = 1; i < THICK.length; i++) if (z <= THICK[i][0]) { const [a, ra] = THICK[i - 1], [b, rb] = THICK[i]; return ra + (rb - ra) * smooth((z - a) / (b - a)); } return 1.3; };
/** Where she bends: her tail in seven, her neck in four; all the middle of her's one piece. */
const TAIL = [-7, -10, -13, -16, -19, -22, -24.5, -27], NECK = [6, 8.3, 10.6, 12.8, 15];

// ---- The wing, laid out flat (x out from her side, z forward)
type P2 = [number, number];
const ARM: P2[] = [[2.0, 3.4], [5, 2.5], [8.6, 1.4], [12, 3.0], [15.4, 5.4]], WRIST: P2 = [15.4, 5.4], ELBOW: P2 = [8.6, 1.4];
const TIPS: P2[] = [[32.5, 2.6], [30, -5.5], [24.5, -11.4], [17, -13.2]], INNER: P2[] = [[9.4, -11.6], [2.2, -8.6]];
const SPAN = 30.5, STEPS = 14;
const bow = (a: P2, b: P2, k: number, out: number): P2 => { const x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = Math.sin(k * Math.PI) * out; return [x + ((b[1] - a[1]) / L) * -q, z + ((b[0] - a[0]) / L) * q]; };

export interface FlyingMother {
  root: THREE.Group;
  /** Her head, for a camera to look at. */
  head: THREE.Object3D;
  /** `phase`: where she is in a wingbeat (radians). `beat`: how hard (0 is a glide). `look`: her head to one side; `jaw`: open, 0 to 1. */
  pose(phase: number, beat: number, look?: number, jaw?: number): void;
  /** Come down, and asleep: laid over the top of something round (the dome at Ambry), with her wings let down the sides of it, her
   *  tail down the back and her chin down the front. `clock` in seconds: she breathes. */
  lie(clock: number): void;
  dispose(): void;
}

export function flyingMother(): FlyingMother {
  const K = scaleKit(), { add } = K, root = new THREE.Group(), made: THREE.BufferGeometry[] = [];
  const hide = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.12, flatShading: true });
  const ember = new THREE.MeshStandardMaterial({ color: '#4a160a', emissive: '#ff5a18', emissiveIntensity: 0.9, roughness: 1 });
  const wing = new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.85, side: THREE.DoubleSide, flatShading: true, emissive: '#3a0e06', emissiveIntensity: 0.35 });
  const mesh = (to: THREE.Object3D, list: THREE.BufferGeometry[], m: THREE.Material) => { if (!list.length) return; const g = mergeGeometries(list, false)!; for (const q of list) q.dispose(); made.push(g); const o = new THREE.Mesh(g, m); o.castShadow = m !== ember; o.frustumCulled = false; to.add(o); };
  const at = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);

  /** The length of her from z0 to z1, hung at `o`: fire inside, and plates over it from flank to flank. */
  const length = (z0: number, z1: number, o: number, skin: THREE.BufferGeometry[], coal: THREE.BufferGeometry[]) => {
    const n = Math.max(2, Math.round((z1 - z0) / 0.95)), len = (z1 - z0) / n;
    for (let i = 0; i < n; i++) {
      const z = z0 + (i + 0.5) * len, r = thick(z), row = Math.round((z + 40) / 0.95), m = at(0, 0, z - o);
      add(coal, r * 1.84, r * 1.16, len * 1.3, m, '#ffffff'); add(coal, r * 1.2, r * 1.78, len * 1.3, m, '#ffffff');
      const c = Math.max(3, Math.round(r * 2.3) * 2 + 1), spread = 2.3, tilt = (thick(z + 0.4) - thick(z - 0.4)) / 0.8;
      for (let k = 0; k < c; k++) {
        const a = ((k / (c - 1)) * 2 - 1) * spread + (row % 2 ? spread / (c - 1) : 0) * 0.5, wide = ((spread * 2) / (c - 1)) * r * 0.97, tone = h1(row * 13 + k * 7), flank = Math.abs(a) > 1.75;
        const q = at(0, 0, z - o, 0, 0, -a).multiply(at(0, r + 0.03, 0, 0.09 - tilt));
        add(skin, wide, 0.12 + r * 0.05, len * 1.2, q, flank ? BELLY : tone > 0.93 ? EDGE : PLATE[Math.floor(tone * 4)]);
        if (!flank && r > 1.2) add(skin, wide * 0.92, 0.07, len * 0.14, at(0, 0, z - o, 0, 0, -a).multiply(at(0, r + 0.1 + r * 0.03, -len * 0.48, 0.09 - tilt)), EDGE);
      }
      // (her belly's in broad straps, like a snake's: it's the side of her anybody sees)
      add(skin, r * 1.25, 0.16 + r * 0.04, len * 1.06, at(0, -r * 0.97, z - o, -0.06), BELLY);
      if (row % 2 === 0 && r > 0.3) { const tall = 0.35 + r * 0.42; add(skin, 0.16 + r * 0.05, tall, 0.8 + r * 0.1, at(0, r + tall * 0.4, z - o, -0.5), RIDGE, 0.5); }
    }
  };

  // ---- Her middle, with her legs drawn up under it
  const skin: THREE.BufferGeometry[] = [], coal: THREE.BufferGeometry[] = [], limb = (a: [number, number, number], b: [number, number, number], r0: number, r1: number, c: string) => {
    const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), L = d.length(); add(skin, r0 * 2, r0 * 2, L * 1.1, K.frame(A.addScaledVector(d, 0.5), d), c, r1 / r0);
  };
  length(TAIL[0], NECK[0], 0, skin, coal);
  for (const s of [-1, 1]) {
    // hind: the thigh forward along her, the shin back, the foot trailing, claws shut
    limb([s * 2.3, -0.8, -4.6], [s * 3.1, -2.3, -0.9], 1.35, 0.85, PLATE[1]); limb([s * 3.1, -2.4, -1.1], [s * 2.7, -3.0, -5.4], 0.75, 0.42, PLATE[2]); limb([s * 2.7, -3.0, -5.2], [s * 2.6, -3.2, -7.4], 0.5, 0.36, PLATE[1]);
    for (const k of [-1, 0, 1]) limb([s * 2.6 + k * 0.34, -3.2, -7.2], [s * 2.6 + k * 0.5, -3.75, -8.5], 0.17, 0.04, CLAW);
    // fore: folded against her chest
    limb([s * 2.2, -1.2, 4.3], [s * 2.9, -2.5, 1.9], 0.85, 0.6, PLATE[1]); limb([s * 2.9, -2.5, 2.0], [s * 2.1, -2.9, 4.6], 0.55, 0.38, PLATE[2]);
    for (const k of [-1, 0, 1]) limb([s * 2.1 + k * 0.3, -2.95, 4.5], [s * 2.1 + k * 0.42, -3.5, 5.7], 0.16, 0.04, CLAW);
    limb([s * 2.9, -2.3, 1.8], [s * 3.5, -1.9, 0.6], 0.26, 0.04, HORN);
  }
  mesh(root, skin, hide); mesh(root, coal, ember);

  // ---- Her tail and her neck, each joint hung off the one before
  const chain = (ends: number[], back: boolean) => {
    const out: THREE.Group[] = []; let on: THREE.Object3D = root, was = 0;
    for (let i = 0; i < ends.length - 1; i++) {
      const g = new THREE.Group(), a = ends[i], b = ends[i + 1], sk: THREE.BufferGeometry[] = [], co: THREE.BufferGeometry[] = [];
      g.position.z = a - was; was = a; on.add(g); on = g; out.push(g);
      length(back ? b : a - 0.3, back ? a + 0.3 : b, a, sk, co);
      if (back && i === ends.length - 2) { add(sk, 1.5, 0.14, 2.6, at(0, 0, b - a - 0.9), RIDGE, 0.55); add(sk, 0.14, 1.1, 2.2, at(0, 0.2, b - a - 0.8), RIDGE, 0.5); } // the blade at the end of it
      mesh(g, sk, hide); mesh(g, co, ember);
    }
    return out;
  };
  const tail = chain(TAIL, true), neck = chain(NECK, false);
  const head = new THREE.Group(), jaw = new THREE.Group(); head.position.z = 15 - NECK[3] - 0.5; neck[3].add(head); jaw.position.set(0, 0.3, 0.6); head.add(jaw);
  { const sk: THREE.BufferGeometry[] = [], co: THREE.BufferGeometry[] = [], jw: THREE.BufferGeometry[] = []; skull(K, sk, co, at(0, -1, 0), jw); for (const g of jw) g.translate(0, -0.3, -0.6); add(co, 1.1, 0.5, 3.2, at(0, -0.62, 2.6), '#ffffff'); mesh(head, sk, hide); mesh(head, co, ember); mesh(jaw, jw, hide); }

  // ---- Her wings
  const lines: { pts: P2[]; w0: number; w1: number; c: string }[] = [{ pts: ARM, w0: 1.5, w1: 0.72, c: PLATE[1] }];
  for (const t of TIPS) lines.push({ pts: Array.from({ length: 8 }, (_, i) => bow(WRIST, t, i / 7, 0.9)), w0: 0.6, w1: 0.14, c: BONE });
  lines.push({ pts: Array.from({ length: 6 }, (_, i) => bow(ELBOW, INNER[0], i / 5, -0.5)), w0: 0.5, w1: 0.14, c: BONE });
  lines.push({ pts: [WRIST, [16.3, 7.1]], w0: 0.44, w1: 0.1, c: HORN }, { pts: [TIPS[0], [33.6, 1.7]], w0: 0.24, w1: 0.06, c: CLAW }, { pts: [TIPS[1], [31, -6.6]], w0: 0.24, w1: 0.06, c: CLAW });
  const bones = lines.reduce((n, l) => n + l.pts.length - 1, 0), rods = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.7, flatShading: true }), bones * 2); rods.frustumCulled = false; rods.castShadow = true;
  // The skin between one line and the next: a sheet of so many across and so many out, its free edge cut back between the fingers
  const sheets: P2[][][] = [], ACROSS = 6, OUT = 8, sheet = (a: (k: number) => P2, b: (k: number) => P2, cut: number) => sheets.push(Array.from({ length: ACROSS + 1 }, (_, j) => Array.from({ length: OUT + 1 }, (_, k) => { const w = j / ACROSS, q = (k / OUT) * (1 - Math.sin(w * Math.PI) * cut), p = a(q), r = b(q); return [p[0] + (r[0] - p[0]) * w, p[1] + (r[1] - p[1]) * w] as P2; })));
  for (let i = 0; i < 3; i++) sheet((k) => bow(WRIST, TIPS[i], k, 0.9), (k) => bow(WRIST, TIPS[i + 1], k, 0.9), 0.15);
  sheet((k) => bow(WRIST, TIPS[3], k, 0.9), (k) => bow([12, 3], INNER[0], k, -0.3), 0.14);
  sheet((k) => bow([12, 3], INNER[0], k, -0.3), (k) => bow(ELBOW, INNER[0], k, -0.5), 0);
  sheet((k) => bow(ELBOW, INNER[0], k, -0.5), (k) => [2.0, 3.2 + (INNER[1][1] - 3.2) * k], 0.12);
  const cells = sheets.length * ACROSS * OUT, pos = new Float32Array(cells * 2 * 6 * 3), web = new THREE.BufferGeometry(); web.setAttribute('position', new THREE.BufferAttribute(pos, 3)); web.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pos.length), 3));
  const skinMesh = new THREE.Mesh(web, wing); skinMesh.frustumCulled = false; skinMesh.castShadow = true; root.add(skinMesh, rods);
  { const c = new THREE.Color(); let n = 0; for (let s = 0; s < 2; s++) for (const l of lines) for (let i = 1; i < l.pts.length; i++) rods.setColorAt(n++, c.set(l.c)); }

  // The bend: how far out and how high each part of the span's got to
  const X = new Float32Array(STEPS + 1), Y = new Float32Array(STEPS + 1), A = new THREE.Vector3(), B = new THREE.Vector3(), Q = new THREE.Quaternion(), ZED = new THREE.Vector3(0, 0, 1), D = new THREE.Vector3(), SC = new THREE.Vector3(), MX = new THREE.Matrix4();
  let twist = 0, sag = 0, ph = 0;
  const lay = (p: P2, s: number, out: THREE.Vector3, drop = 0) => {
    const u = THREE.MathUtils.clamp((p[0] - 2) / SPAN, 0, 1.06) * STEPS, i = Math.min(STEPS - 1, Math.floor(u)), f = u - i, lead = ARM[0][1] - p[1];
    return out.set(s * (2 + X[i] + (X[i + 1] - X[i]) * f), 1.5 + Y[i] + (Y[i + 1] - Y[i]) * f + lead * twist * (u / STEPS) - drop * sag + Math.sin(ph * 3 + p[0] * 0.7 + p[1]) * 0.05 * drop, p[1]);
  };
  let lain = false;
  const pose = (phase: number, beat: number, look = 0, open = 0, draped = false) => {
    ph = phase;
    const down = Math.cos(phase); // (+1 as they come down hardest)
    let x = 0, y = 0; X[0] = Y[0] = 0;
    for (let i = 1; i <= STEPS; i++) {
      const u = i / STEPS, a0 = 0.16 + beat * (0.12 + 0.62 * Math.sin(phase + Math.PI / 2 - u * 1.25) * (0.75 + u * 0.35)) - u * 0.1 * (1 - beat), q = Math.min(1, Math.max(0, (u - 0.42) / 0.36)), a = draped ? -0.3 - 1.12 * q * q * (3 - 2 * q) : a0, draw = 1 - beat * 0.16 * Math.max(0, -down) * u;
      x += Math.cos(a) * (SPAN / STEPS) * draw; y += Math.sin(a) * (SPAN / STEPS) * draw; X[i] = x; Y[i] = y;
    }
    twist = beat * 0.16 * down; sag = 0.5 + beat * 0.7 * Math.max(0, -down) - beat * 1.5 * Math.max(0, down);
    let n = 0;
    for (const s of [-1, 1]) for (const l of lines) for (let i = 1; i < l.pts.length; i++) {
      lay(l.pts[i - 1], s, A); lay(l.pts[i], s, B); D.copy(B).sub(A); const L = D.length() || 0.01, k = (i - 0.5) / (l.pts.length - 1), w = l.w0 + (l.w1 - l.w0) * k;
      MX.compose(A.add(B).multiplyScalar(0.5), Q.setFromUnitVectors(ZED, D.divideScalar(L)), SC.set(w, w, L * 1.12)); rods.setMatrixAt(n++, MX);
    }
    rods.instanceMatrix.needsUpdate = true;
    let o = 0; const g: THREE.Vector3[][] = Array.from({ length: ACROSS + 1 }, () => Array.from({ length: OUT + 1 }, () => new THREE.Vector3()));
    const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => { pos[o++] = a.x; pos[o++] = a.y; pos[o++] = a.z; pos[o++] = b.x; pos[o++] = b.y; pos[o++] = b.z; pos[o++] = c.x; pos[o++] = c.y; pos[o++] = c.z; };
    for (const s of [-1, 1]) for (const sh of sheets) {
      for (let j = 0; j <= ACROSS; j++) for (let k = 0; k <= OUT; k++) lay(sh[j][k], s, g[j][k], Math.sin((j / ACROSS) * Math.PI) * (k / OUT));
      for (let j = 0; j < ACROSS; j++) for (let k = 0; k < OUT; k++) { tri(g[j][k], g[j][k + 1], g[j + 1][k]); tri(g[j + 1][k], g[j][k + 1], g[j + 1][k + 1]); }
    }
    web.attributes.position.needsUpdate = true; web.computeVertexNormals();
    // She rides up on the downstroke; her tail comes after, and her head stays where it's looking
    const lift = -Math.sin(phase) * beat;
    for (let i = 0; i < tail.length; i++) { const d = phase - 0.5 - i * 0.5; tail[i].rotation.set(Math.sin(d) * beat * 0.07 + 0.012, Math.sin(phase * 0.31 - i * 0.55) * 0.09, 0); }
    neck.forEach((q, i) => q.rotation.set((i < 2 ? -0.13 : 0.11) + lift * 0.03, look * 0.24, 0));
    head.rotation.set(0.06 - lift * 0.05, look * 0.3, look * -0.1); jaw.rotation.x = open * 0.5;
    ember.emissiveIntensity = 0.8 + Math.max(0, down) * 0.35 * beat + open * 0.8;
  };
  const lie = (clock: number) => {
    const b = 0.5 - 0.5 * Math.cos((clock / 9) * Math.PI * 2);
    if (!lain) { pose(0, 0, 0, 0, true); lain = true; }
    tail.forEach((q, i) => q.rotation.set(-0.1 - i * 0.02, 0.1 + i * 0.03, 0)); neck.forEach((q, i) => q.rotation.set(i < 2 ? 0.1 : 0.2, -0.16, 0)); head.rotation.set(0.1, -0.2, 0); jaw.rotation.x = 0;
    root.scale.set(1, 1 + b * 0.02, 1); ember.emissiveIntensity = 0.3 + b * 0.6;
  };
  pose(0, 1);
  return { root, head, pose, lie, dispose: () => { for (const g of made) g.dispose(); web.dispose(); rods.geometry.dispose(); (rods.material as THREE.Material).dispose(); rods.dispose(); hide.dispose(); ember.dispose(); wing.dispose(); } };
}
