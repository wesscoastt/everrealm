import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Hands (owner, Christmas 2026: "update hands, you only see them in first"). The first-person view has had real ones,
// with a palm, knuckles, four fingers and a thumb (game/fpArms.ts), while everybody else's arms ended in a block. These
// are the same hands on the figures themselves: closed round whatever's held, and open and a little curled when nothing
// is. Each is one mesh, and everyone with the same gloves or the same skin shares it, so a crowd costs what it did.
//
// Built in fpArms' frame: +Y back up the forearm, +Z along the handle held (or the way the open palm faces), and side 1
// a right hand, -1 its mirror.

export type HandKind = 'cloth' | 'leather' | 'plate';
const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
const cache = new Map<string, THREE.BufferGeometry>();
const BOX = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();

function build(open: boolean, side: 1 | -1, kind: HandKind, hand: string, tip: string, back: string, ring: string | null = null): THREE.BufferGeometry {
  const geos: THREE.BufferGeometry[] = [];
  const b = (w: number, h: number, d: number, c: string, k: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
    const g = BOX.clone(), col = new THREE.Color(c).multiplyScalar(k), n = g.getAttribute('position').count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = Math.min(1, col.r); a[i * 3 + 1] = Math.min(1, col.g); a[i * 3 + 2] = Math.min(1, col.b); }
    g.deleteAttribute('uv'); g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    geos.push(g.applyMatrix4(M.compose(new THREE.Vector3(x * side, y, z), Q.setFromEuler(E.set(rx, ry * side, rz * side)), new THREE.Vector3(w, h, d))));
  };
  // (a ring, "metal,stone": on the long finger, its stone outward)
  const [metal, stone] = ring?.split(',') ?? [];
  const plate = kind === 'plate', knuckle = plate ? 1.2 : 0.86;
  if (!open) {
    b(0.13, 0.08, 0.14, hand, 0.97, -0.012, 0.13, 0);             // the wrist, up into the cuff
    b(0.08, 0.12, 0.172, back, 1, -0.056, 0.085, 0);              // the back of the hand
    b(0.056, 0.1, 0.155, hand, 0.97, 0.022, 0.08, 0);             // the palm, against the grip
    b(0.034, 0.03, 0.168, plate ? back : hand, knuckle, -0.09, 0.026, 0);
    for (const [i, [z, w]] of ([[0.063, 0.036], [0.021, 0.037], [-0.021, 0.036], [-0.06, 0.031]] as const).entries()) {
      const k = i % 2 ? 0.95 : 1.01;
      b(0.054, 0.07, w, plate ? back : hand, k, -0.06, -0.018, z); // over the grip
      b(0.09, 0.044, w - 0.002, hand, k * 0.96, -0.006, -0.062, z); // under it
      b(0.042, 0.052, w - 0.003, tip, k, 0.046, -0.034, z);        // the tip, curled round on the inside
    }
    if (metal) { b(0.068, 0.022, 0.05, metal, 1.05, -0.06, 0, 0.021); if (stone) b(0.022, 0.03, 0.03, stone, 1.1, -0.1, 0, 0.021); }
    b(0.05, 0.075, 0.064, hand, 1, 0.038, 0.085, 0.042);          // the ball of the thumb
    b(0.044, 0.044, 0.088, tip, 1.03, 0.046, 0.04, 0.066, 0, 0, -0.15); // the thumb, over the grip
  } else {
    b(0.13, 0.07, 0.085, hand, 0.97, 0, 0.115, -0.004);           // the wrist
    b(0.158, 0.12, 0.074, hand, 1, 0, 0.032, 0);                  // the palm
    b(0.15, 0.1, 0.02, back, plate ? 1 : 0.97, 0, 0.034, -0.04);  // its back
    b(0.158, 0.026, 0.03, plate ? back : hand, knuckle, 0, -0.026, -0.03); // the knuckles
    [-0.058, -0.02, 0.02, 0.057].forEach((x, i) => {
      const len = [0.056, 0.064, 0.06, 0.046][i], splay = (i - 1.5) * 0.06, k = i % 2 ? 0.95 : 1.01, curl = 0.3 + i * 0.06;
      // two joints to a finger, each bent on a little further toward the palm
      const y1 = -0.024 - Math.cos(curl) * len / 2, z1 = Math.sin(curl) * len / 2;
      b(0.035, len + 0.008, 0.046, plate ? back : hand, k, x, y1, z1 - 0.004, -curl, 0, splay);
      const c2 = curl + 0.6, l2 = len * 0.86, y2 = -0.024 - Math.cos(curl) * len - Math.cos(c2) * l2 / 2, z2 = Math.sin(curl) * len + Math.sin(c2) * l2 / 2;
      b(0.032, l2 + 0.008, 0.041, tip, k * 0.99, x + splay * 0.05, y2, z2 - 0.004, -c2, 0, splay);
    });
    if (metal) { b(0.047, 0.02, 0.06, metal, 1.05, 0.02, -0.047, 0.004, -0.42); if (stone) b(0.028, 0.026, 0.02, stone, 1.1, 0.02, -0.043, -0.032, -0.42); }
    b(0.05, 0.078, 0.05, hand, 1, -0.09, 0.028, 0.016, -0.25, 0, 0.42);   // the thumb, out on its own side
    b(0.042, 0.058, 0.043, tip, 1.03, -0.112, -0.026, 0.036, -0.5, 0, 0.12);
  }
  const g = mergeGeometries(geos, false)!;
  g.computeBoundingSphere();
  return g;
}

/** A pair of poses for one wrist: the hand closed, and the hand open. Only one of them is ever shown. */
export function handMeshes(side: 1 | -1, kind: HandKind, skin: string, glove: string | null, brace: string | null, size: number, ring: string | null = null): { closed: THREE.Mesh; open: THREE.Mesh } {
  // (as in first person: a gauntlet's plates over a dark glove, a leather glove cut short at the fingers)
  const hand = kind === 'plate' ? glove ?? '#3a3c40' : glove ?? skin, tip = kind === 'leather' ? skin : hand, back = kind === 'plate' ? brace ?? hand : hand;
  if (kind === 'plate') ring = null; // (under the gauntlet)
  const one = (open: boolean) => {
    const key = [open ? 'o' : 'c', side, kind, hand, tip, back, ring ?? ''].join('|');
    let g = cache.get(key);
    if (!g) cache.set(key, (g = build(open, side, kind, hand, tip, back, ring)));
    const m = new THREE.Mesh(g, MAT);
    m.castShadow = m.receiveShadow = true;
    m.scale.setScalar(open ? size : 1e-4);
    return m;
  };
  const closed = one(false), open = one(true);
  // At your side an open hand's palm is toward your thigh and its thumb forward
  open.rotation.y = (side * Math.PI) / 2;
  return { closed, open };
}
