import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// THE OLD MOTHER ASLEEP on Cellar Row (Acts VIII and IX): coiled in the Drop where she lay for three hundred years, her tail
// over the lip behind her and along the lane, one elbow up on the cobbles by Ottilie's glass, a wing drawn over herself
// like a blanket, and her chin on Founders' Lane. Built along a spine laid for that hole and that street (world/cellarRow.ts,
// the piece at dropAt(2.9, 3), y 47): +z is toward the lane's end, y 2 is the paving under her chin.
//
// Under her plates she's ember. The seams between them brighten as she breathes in and go down as she breathes out, a
// little less far than you'd like.

type V3 = [number, number, number];
/** Her spine, tail to neck: a point, and how thick she is there. */
const SPINE: [number, number, number, number][] = [
  [-13.2, 4.5, 1.5, 0.22], [-13.1, 4.7, -3, 0.55], [-11, 4.5, -8, 1.0], [-7.4, 3.4, -12, 1.7], [-1.5, 1.7, -11.6, 2.9],
  [4.4, 1.5, -9, 4.0], [6.4, 2.1, -3.5, 4.6], [4.2, 2.9, 2, 4.1], [1.2, 4.2, 6.2, 2.65], [-0.5, 4.3, 9.6, 1.85], [0.2, 3.3, 12.8, 1.5],
];
const HEAD: V3 = [0.3, 2.02, 13];
export const PLATE = ['#3a3032', '#483a39', '#584641', '#685246'], EDGE = '#866350', RIDGE = '#241d20', BELLY = '#7a5a44', HORN = '#b8a68a', CLAW = '#cbbd9c', SKIN = '#6e2e22', BONE = '#3a2c2c';
export const HIDE = { EDGE, RIDGE, BELLY, HORN, CLAW, SKIN, BONE };

const h1 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** The spine as a smooth line: where it is, which way it runs, and how thick she is, `u` from 0 (tail) to 1 (head). */
function sampler(): { at: (u: number) => { p: THREE.Vector3; t: THREE.Vector3; r: number }; length: number } {
  const c = new THREE.CatmullRomCurve3(SPINE.map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, 'centripetal'), n = SPINE.length - 1;
  return {
    length: c.getLength(),
    at: (u) => { const k = Math.min(n - 1e-4, Math.max(0, u * n)), i = Math.floor(k), f = k - i, s = f * f * (3 - 2 * f); return { p: c.getPoint(u), t: c.getTangent(u), r: SPINE[i][3] + (SPINE[i + 1][3] - SPINE[i][3]) * s }; },
  };
}

export interface SleepingMother { root: THREE.Group; /** Where the breath comes out, to hang steam on. */ nose: THREE.Group; breathe: (clock: number) => void }

/** Boxes laid on a line, coloured: what she's made of, asleep here and flying (game/flyingMother.ts). */
export function scaleKit() {
  const col = new THREE.Color();
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
  const add = (list: THREE.BufferGeometry[], w: number, h: number, d: number, m: THREE.Matrix4, color: string, taper = 1) => {
    const g = new THREE.BoxGeometry(w, h, d);
    if (taper !== 1) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0) p.setXY(i, p.getX(i) * taper, p.getY(i) * taper); g.computeVertexNormals(); }
    g.applyMatrix4(m); g.deleteAttribute('uv');
    col.set(color); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); list.push(g);
  };
  /** A frame at p, its z along t, its y as near up as it can be. */
  const frame = (p: THREE.Vector3, t: THREE.Vector3, up = new THREE.Vector3(0, 1, 0)) => { Z.copy(t).normalize(); X.crossVectors(up, Z).normalize(); Y.crossVectors(Z, X).normalize(); return new THREE.Matrix4().makeBasis(X.clone(), Y.clone(), Z.clone()).setPosition(p); };
  const off = (m: THREE.Matrix4, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => m.clone().multiply(M.makeRotationFromQuaternion(Q.setFromEuler(new THREE.Euler(rx, ry, rz))).setPosition(x, y, z));
  return { add, frame, off };
}
type Kit = ReturnType<typeof scaleKit>;
/** Her head, laid at `head`. Awake, her eyes are open, and her jaw's in a list of its own, to be dropped. */
export function skull(K: Kit, skin: THREE.BufferGeometry[], coal: THREE.BufferGeometry[], head: THREE.Matrix4, jaw?: THREE.BufferGeometry[]): void {
  const { add, frame, off } = K;
  const put = (x: number, y: number, z: number, w: number, h: number, d: number, c: string, rx = 0, ry = 0, rz = 0, taper = 1, to = skin) => add(to, w, h, d, off(head, x, y, z, rx, ry, rz), c, taper);
  put(0, 1.15, -0.5, 2.9, 1.7, 1.3, PLATE[0], -0.12, 0, 0, 0.95); // the back of the skull, over the last of the neck
  put(0, 0.2, 3.2, 1.9, 0.4, 4.6, BELLY, 0, 0, 0, 0.72, jaw); // the jaw, flat on the cobbles
  put(0, 1.2, 1.1, 2.7, 1.9, 2.8, PLATE[1], 0, 0, 0, 0.86); put(0, 0.98, 3.7, 2.1, 1.25, 3.2, PLATE[1], 0.05, 0, 0, 0.74); put(0, 0.8, 5.5, 1.5, 0.95, 0.8, PLATE[2], 0, 0, 0, 0.8);
  for (let k = 0; k < 6; k++) put(0, 2.12 - k * 0.15, 0.4 + k * 0.86, 1.15 - k * 0.1, 0.16, 0.95, k % 2 ? PLATE[3] : PLATE[2], 0.16); // plates down the nose
  for (const s of [-1, 1]) {
    for (let k = 0; k < 4; k++) put(s * (1.18 - k * 0.1), 1.62 - k * 0.12, 0.5 + k * 1.0, 0.16, 0.62, 0.95, PLATE[(k + 2) % 4], 0, s * 0.1, s * 0.35);
    put(s * 1.16, 1.78, 2.05, 0.62, 0.3, 1.5, EDGE, 0.12, s * 0.2, -s * 0.25); // the brow
    if (jaw) { put(s * 1.3, 1.34, 2.2, 0.2, 0.52, 0.9, '#120c0c'); add(coal, 0.2, 0.4, 0.66, off(head, s * 1.34, 1.34, 2.2), '#ffffff'); put(s * 1.44, 1.34, 2.2, 0.06, 0.42, 0.1, '#0c0808'); } // open: a coal, with a slit in it
    else { put(s * 1.33, 1.36, 2.15, 0.16, 0.42, 0.86, PLATE[0]); put(s * 1.4, 1.27, 2.15, 0.08, 0.1, 0.8, RIDGE, 0.08); } // the lid, shut
    for (let k = 0; k < 6; k++) put(s * (0.98 - k * 0.055), 0.42, 2.3 + k * 0.56, 0.12, 0.3, 0.16, CLAW); // teeth, along the lip
    // horns: swept back from over the eyes, and a short one under
    let p = new THREE.Vector3(s * 0.95, 2.0, 0.3); for (let k = 0; k < 5; k++) { const e = new THREE.Vector3(p.x + s * (0.34 - k * 0.05), p.y + 0.42 - k * 0.02 + (k > 2 ? 0.2 : 0), p.z - 0.82 + k * 0.05), d = e.clone().sub(p), w = 0.62 - k * 0.11; add(skin, w, w, d.length() * 1.15, head.clone().multiply(frame(p.clone().add(e).multiplyScalar(0.5), d)), k > 2 ? CLAW : HORN, 0.82); p = e; }
    for (const [y, z, l] of [[1.0, -0.2, 1.3], [0.55, 0.3, 1.0]] as const) put(s * 1.55, y, z - 0.3, 0.26, 0.26, l, HORN, 0, -s * 2.6, 0, 0.3);
    put(s * 0.44, 1.16, 5.62, 0.42, 0.34, 0.62, PLATE[3], 0.2, s * 0.35); // the nostril: a raised rim, and a slit with the fire a long way down it
    add(coal, 0.07, 0.13, 0.3, off(head, s * 0.6, 1.02, 5.82, 0, s * 0.35, s * 0.5), '#ffffff');
    for (let k = 0; k < 5; k++) put(s * (1.02 - k * 0.07), 0.72 - k * 0.02, 2.5 + k * 0.7, 0.2, 0.34, 0.74, PLATE[(k + 1) % 3], 0, s * 0.1, -s * 0.15, 0.9); // the lip, in scales
    for (let k = 0; k < 3; k++) put(s * (0.95 - k * 0.2), 0.34, -0.5 - k * 0.1, 0.9, 0.5, 1.1, PLATE[k], 0, s * 0.2, s * 0.3); // the hinge of the jaw
    if (jaw) for (let k = 0; k < 5; k++) put(s * (0.84 - k * 0.06), 0.5, 2.4 + k * 0.6, 0.12, 0.34, 0.16, CLAW, 0, 0, 0, 1, jaw); // and the lower teeth
  }
}

export function sleepingMother(): SleepingMother {
  const skin: THREE.BufferGeometry[] = [], coal: THREE.BufferGeometry[] = [], kit = scaleKit(), { add, frame, off } = kit;
  const S = sampler();

  // ---- The body: an ember core, and plates laid over it in rows, each lapping the one behind and tilted a little proud
  const steps = Math.round(S.length / 0.95);
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, { p, t, r } = S.at(u), f = frame(p, t), len = S.length / steps;
    if (i < steps - 1) { add(coal, r * 1.86, r * 1.16, len * 1.25, f, '#ffffff'); add(coal, r * 1.2, r * 1.8, len * 1.25, f, '#ffffff'); }
    else { add(skin, r * 1.9, r * 1.3, len * 1.4, f, PLATE[1]); add(skin, r * 1.3, r * 1.9, len * 1.4, f, PLATE[1]); } // (hide, not fire, where the neck goes in behind her skull)
    const n = Math.max(3, Math.round(r * 2.3) * 2 + 1), spread = 2.3; // plates from flank to flank, over the back
    const back = S.at(Math.max(0, u - 0.5 / steps)), fwd = S.at(Math.min(1, u + 0.5 / steps)), fb = frame(back.p, back.t), ff = frame(fwd.p, fwd.t), e0 = new THREE.Vector3(), e1 = new THREE.Vector3();
    for (let k = 0; k < n; k++) {
      const a = ((k / (n - 1)) * 2 - 1) * spread + (i % 2 ? spread / (n - 1) : 0) * 0.5, wide = ((spread * 2) / (n - 1)) * r * 0.97, tone = h1(i * 13 + k * 7);
      const long = Math.max(0.35, e0.set(Math.sin(a) * back.r, Math.cos(a) * back.r, 0).applyMatrix4(fb).distanceTo(e1.set(Math.sin(a) * fwd.r, Math.cos(a) * fwd.r, 0).applyMatrix4(ff)));
      const flank = Math.abs(a) > 1.75, c = flank ? BELLY : tone > 0.93 ? EDGE : PLATE[Math.floor(tone * 4)];
      add(skin, wide, 0.12 + r * 0.05, long * 1.14, off(f, Math.sin(a) * r, Math.cos(a) * r, 0.03, 0.09, 0, -a), c);
      if (!flank && r > 1.2) add(skin, wide * 0.92, 0.07, long * 0.14, off(f, Math.sin(a) * (r + 0.1 + r * 0.03), Math.cos(a) * (r + 0.1 + r * 0.03), -long * 0.48, 0.09, 0, -a), EDGE); // the worn back edge of it
    }
    // the ridge down her back: tall over the shoulders, small on the neck, gone at the tail's end
    if (i % 2 === 0 && r > 0.5 && u < 0.97) { const tall = 0.35 + r * 0.36; add(skin, 0.16 + r * 0.05, tall, 0.8 + r * 0.1, off(f, 0, r + tall * 0.42, 0, -0.45), RIDGE, 0.55); }
  }
  add(skin, 0.5, 0.35, 1.6, off(frame(S.at(0).p, S.at(0).t), 0, 0, -0.6), RIDGE, 0.4); // the tail's blade

  // ---- Limbs: a run of boxes from joint to joint
  const limb = (pts: V3[], r0: number, r1: number, color: string, scales = false) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = new THREE.Vector3(...pts[i]), b = new THREE.Vector3(...pts[i + 1]), d = b.clone().sub(a), L = d.length(), q0 = r0 + ((r1 - r0) * i) / (pts.length - 1), q1 = r0 + ((r1 - r0) * (i + 1)) / (pts.length - 1), m = frame(a.clone().add(b).multiplyScalar(0.5), d);
      add(skin, q0 * 2, q0 * 2, L * 1.08, m, color, q1 / q0);
      if (scales) for (let k = 0; k < Math.floor(L / 0.8); k++) { const z = -L / 2 + (k + 0.5) * 0.8, q = q0 + ((q1 - q0) * (k + 0.5) * 0.8) / L; for (const s of [-1, 0, 1]) add(skin, q * 1.15, 0.14, 0.92, off(m, s * q * 0.72, q * (s ? 0.86 : 1.03), z, 0.14, 0, -s * 0.7), PLATE[Math.floor(h1(k * 5 + s + i * 11) * 4)]); }
    }
  };
  const paw = (x: number, y: number, z: number, ry: number, k: number) => {
    const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
    add(skin, 1.7 * k, 0.8 * k, 1.7 * k, off(m, 0, 0.4 * k, 0), PLATE[1]);
    for (const s of [-1, 0, 1]) { add(skin, 0.5 * k, 0.55 * k, 1.3 * k, off(m, s * 0.58 * k, 0.32 * k, 1.2 * k, 0.1, s * 0.16), PLATE[2]); add(skin, 0.26 * k, 0.3 * k, 0.8 * k, off(m, s * 0.72 * k, 0.2 * k, 2.05 * k, 0.28, s * 0.16), CLAW, 0.25); }
  };
  limb([[6.6, 4.2, 3.2], [8.4, 2.6, 6.6]], 1.7, 1.15, PLATE[1], true); limb([[8.4, 2.4, 6.6], [4.7, 2.3, 7.6]], 1.05, 0.75, PLATE[1], true); paw(4.2, 1.95, 7.7, -1.35, 1);
  add(skin, 0.5, 0.6, 1.2, off(frame(new THREE.Vector3(8.9, 3, 7.1), new THREE.Vector3(0.6, 0.5, 0.7)), 0, 0, 0.3), HORN, 0.2); // the spur on her elbow
  limb([[-0.6, 3.6, 5.2], [-3.4, 2.9, 7.6]], 1.1, 0.75, PLATE[0], true); paw(-3.5, 2.05, 8.2, -0.5, 0.85); // the other hand, hooked on the lip
  limb([[5.6, 3.8, -9.6], [10, 4.4, -6.4]], 2.0, 1.2, PLATE[1], true); // a hind knee, up against the wall of the hole

  // ---- The wing: from the shoulder over her back, the fingers fanned and the skin let down between them, lying on her
  const samples = Array.from({ length: 70 }, (_, i) => S.at(i / 69));
  /** Out from inside her: a point no nearer the spine than her thickness there and a hand over. */
  const clear = (v: THREE.Vector3, gap: number) => { for (let n = 0; n < 2; n++) for (const s of samples) { const d = v.distanceTo(s.p), want = s.r * 1.08 + gap; if (d < want) v.sub(s.p).multiplyScalar(want / Math.max(d, 0.01)).add(s.p); } return v; };
  const K = new THREE.Vector3(6, 8.2, 0.2), tips = ([[10.8, 2.4, 2.6], [12, 1.6, -3], [11, 2.0, -9.4], [5.6, 3.2, -14], [0.2, 4.0, -13.6]] as V3[]).map((t) => new THREE.Vector3(...t));
  const finger = (t: THREE.Vector3, gap: number) => Array.from({ length: 9 }, (_, i) => clear(K.clone().lerp(t, i / 8), gap));
  const web: number[] = [], tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => web.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  for (let i = 0; i < tips.length; i++) {
    const F = finger(tips[i], 0.42);
    for (let k = 0; k < 8; k++) { const d = F[k + 1].clone().sub(F[k]); add(skin, 0.36 - k * 0.025, 0.34 - k * 0.025, d.length() * 1.12, frame(F[k].clone().add(F[k + 1]).multiplyScalar(0.5), d), BONE); }
    const c = F[8].clone().sub(F[7]); add(skin, 0.24, 0.24, 0.9, frame(F[8].clone().add(c.multiplyScalar(0.4)), c), CLAW, 0.15);
    if (i === tips.length - 1) break;
    const across = 5, grid = Array.from({ length: across + 1 }, (_, j) => Array.from({ length: 9 }, (_, k) => { const w = j / across, sag = Math.sin(w * Math.PI) * (k / 8) * 0.2, t = tips[i].clone().lerp(tips[i + 1], w), e = K.clone().lerp(t, (k / 8) * (1 - Math.sin(w * Math.PI) * 0.14)); return clear(e, 0.3 - sag); }));
    for (let j = 0; j < across; j++) for (let k = 0; k < 8; k++) { tri(grid[j][k], grid[j][k + 1], grid[j + 1][k]); tri(grid[j + 1][k], grid[j][k + 1], grid[j + 1][k + 1]); }
  }
  add(skin, 0.7, 0.7, 0.9, new THREE.Matrix4().setPosition(K), BONE); add(skin, 0.34, 1.1, 0.34, new THREE.Matrix4().makeRotationX(0.5).setPosition(K.x, K.y + 0.6, K.z + 0.2), HORN);
  limb([[4.4, 6.4, 3], [6, 8.1, 0.4]], 0.6, 0.4, BONE);
  // (the other one, folded flat along her far side)
  for (const pts of [[[1.6, 6.4, 3], [1.4, 7, -1.5], [1.2, 5.6, -7]], [[1.2, 6.2, 2.4], [0.4, 5.6, -2], [-0.4, 4.6, -7.6]]] as V3[][]) { const q = pts.map((v) => clear(new THREE.Vector3(...v), 0.3)); limb(q.map((v) => [v.x, v.y, v.z] as V3), 0.3, 0.14, BONE); }

  // ---- The head, on the lane
  const head = new THREE.Matrix4().makeRotationY(-0.06).setPosition(...HEAD);
  skull(kit, skin, coal, head);

  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const hide = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.12, flatShading: true });
  const ember = new THREE.MeshStandardMaterial({ color: '#4a160a', emissive: '#ff5a18', emissiveIntensity: 0.7, roughness: 1 });
  const wing = new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.85, side: THREE.DoubleSide, flatShading: true });
  const mesh = (list: THREE.BufferGeometry[], m: THREE.Material) => { const o = new THREE.Mesh(mergeGeometries(list, false)!, m); for (const g of list) g.dispose(); o.castShadow = o.receiveShadow = true; body.add(o); return o; };
  mesh(skin, hide); mesh(coal, ember).castShadow = false;
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(web, 3)); wg.computeVertexNormals(); const wm = new THREE.Mesh(wg, wing); wm.castShadow = wm.receiveShadow = true; body.add(wm);
  const nose = new THREE.Group(); nose.position.set(HEAD[0] - 0.35, HEAD[1] + 0.9, HEAD[2] + 6.2); root.add(nose);
  // A long breath: four seconds in, five out
  return { root, nose, breathe: (clock) => { const b = 0.5 - 0.5 * Math.cos((clock / 9) * Math.PI * 2); ember.emissiveIntensity = 0.25 + b * 0.6; body.scale.y = 1 + (b - 0.5) * 0.014; } };
}
