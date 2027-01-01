import * as THREE from 'three';
import { shade, type Paint } from './vox';
import { eyes, flat, joint, type Kit, type VoxCreatureHost, type VoxCreaturePal } from './voxcreatures';

// The commonest things in the wilds, sculpted (owed 11, 2027-01-01): jellies with what they've swallowed showing through,
// iron-backed beetles, true crabs, lizards, lantern moths, eels and the great sea jellies. What each one's shell or skin
// does is worked out from its own colours, so the kinds that share a body don't share a coat.

type V3 = [number, number, number];
const hash = (s: string) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
/** Slow blotches over a surface, about -2 to 2. */
const blotch = (x: number, y: number, z: number, f: number, o: number) => Math.sin(x * f + o) + Math.sin(z * f * 1.3 - x * f * 0.5 + y * f * 0.7 + o * 2);
const mix = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();

const mats = new Map<string, THREE.MeshLambertMaterial>();
/** See-through, lit a little from within. */
function gel(colour: string, opacity: number, lit: number): THREE.MeshLambertMaterial {
  const k = `g${colour}${opacity}${lit}`;
  if (!mats.has(k)) mats.set(k, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity, emissive: new THREE.Color(colour).multiplyScalar(lit) }));
  return mats.get(k)!;
}
/** Solid, and lit from within. */
function lit(colour: string, k: number): THREE.MeshLambertMaterial {
  const id = `l${colour}${k}`;
  if (!mats.has(id)) mats.set(id, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: new THREE.Color(colour).multiplyScalar(k) }));
  return mats.get(id)!;
}

/**
 * A jelly: a wobbling dome of see-through stuff, thick at the foot where it drips, a dark heart in it, and round the heart
 * whatever it's gone over lately. Twigs and acorns in the woods, bones and shells by the sea, cinders in the hot country.
 * a = the jelly, b = its heart.
 */
export function jelly(h: VoxCreatureHost, k: Kit, pal: VoxCreaturePal, scale: number): void {
  h.body.scale.setScalar(scale);
  h.plateHeight = 1.0 * scale;
  const A = pal.a ?? '#7ccf5a', B = pal.b ?? '#3f8a2a', o = hash(A + B), c = new THREE.Color(A), hot = c.r > 0.75 && c.b < 0.35, cold = c.b >= c.g * 0.95;
  // ---- what's inside goes first, so the jelly's drawn over it
  k.part(h.body, [0, 0, 0], (v) => {
    v.ellipsoid([0, 0.33, -0.04], [0.17, 0.14, 0.16], (x, y, z, n) => shade(B, 0.8 + n * 0.3 + (y > 0.4 ? 0.12 : 0)));
    v.ellipsoid([0.06, 0.42, -0.1], [0.08, 0.07, 0.08], flat(mix(B, A, 0.3)));
  }, pal.glow ? lit(B, 0.55) : undefined);
  k.part(h.body, [0, 0, 0], (v) => {
    if (hot) {
      for (const [x, y, z] of [[0.24, 0.2, 0.12], [-0.25, 0.44, 0.06], [-0.14, 0.14, 0.24], [0.16, 0.56, -0.14]] as V3[]) v.ellipsoid([x, y, z], [0.07, 0.06, 0.07], (_x, _y, _z, n) => (n < 0.35 ? '#ffb040' : '#2a1c18'));
    } else if (cold) {
      v.capsule([-0.3, 0.2, 0.1], [-0.12, 0.3, 0.24], 0.028, 0.028, flat('#ece6d4'));                                             // a bone
      for (const [x, y, z] of [[-0.32, 0.2, 0.08], [-0.3, 0.17, 0.12], [-0.11, 0.32, 0.25], [-0.1, 0.28, 0.27]] as V3[]) v.ellipsoid([x, y, z], [0.04, 0.04, 0.04], flat('#f4efe0'));
      v.ellipsoid([0.24, 0.5, 0.02], [0.07, 0.05, 0.07], (_x, y, _z, n) => (Math.floor(y * 40) % 2 ? '#e8a890' : shade('#f6e0cc', 0.95 + n * 0.08)));   // a shell
      v.ellipsoid([0.22, 0.14, 0.22], [0.05, 0.05, 0.05], flat('#8a929a'));
    } else {
      v.capsule([0.1, 0.16, 0.22], [0.32, 0.3, 0.04], 0.025, 0.02, flat('#6a4a2a'));                                                // a twig
      v.capsule([0.22, 0.23, 0.13], [0.26, 0.34, 0.16], 0.018, 0.015, flat('#6a4a2a'));
      v.ellipsoid([-0.25, 0.5, 0.02], [0.05, 0.06, 0.05], flat('#b07a3a')); v.ellipsoid([-0.25, 0.56, 0.02], [0.06, 0.03, 0.06], flat('#5a3c20'));         // an acorn
      v.tri([-0.3, 0.2, 0.18], [-0.16, 0.16, 0.26], [-0.2, 0.28, 0.2], 0.05, flat('#c86a2a'));                                       // a leaf
      v.ellipsoid([0.1, 0.62, -0.14], [0.05, 0.05, 0.05], flat('#d8b040'));                                                         // somebody's button
    }
  });
  // ---- the jelly
  const R = (y: number) => 0.475 * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, y) / 0.86, 3)), 0.45);
  const skin: Paint = (x, y, z, n) => {
    if (y > 0.58 && x < -0.06 && x > -0.3 && z > -0.05 && z < 0.24) return shade(mix(A, '#ffffff', 0.6), 1);                           // where the light catches it
    if (n > 0.965) return mix(A, '#ffffff', 0.45);                                                                                  // bubbles
    return shade(A, 0.78 + y * 0.34 + n * 0.06 + (blotch(x, y, z, 6, o % 7) > 1.2 ? -0.1 : 0));
  };
  k.part(h.body, [0, 0, 0], (v) => {
    v.fill([-0.5, 0, -0.5], [0.5, 0.86, 0.5], (x, y, z) => y > 0.02 && Math.pow(Math.abs(x), 2.6) + Math.pow(Math.abs(z), 2.6) <= Math.pow(R(y), 2.6), skin);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + (o % 5), r = 0.43 + ((o >> i) % 3) * 0.03;
      v.ellipsoid([Math.cos(a) * r, 0.07, Math.sin(a) * r], [0.12, 0.07 + ((o >> (i + 2)) % 3) * 0.02, 0.12], skin);                     // the foot of it, run out over the ground
    }
    if (o % 3 === 0) for (const [x, z] of [[0.12, 0.05], [-0.14, -0.16], [0.05, -0.24]]) v.ellipsoid([x, 0.85, z], [0.08, 0.06, 0.08], skin);   // lumps on the crown
  }, gel(A, pal.glow ? 0.56 : 0.6, pal.glow ? 0.3 : 0.12));
  // ---- the face: two good eyes and not much going on behind them
  const white = new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: new THREE.Color('#3a3a3a') }), dark = new THREE.MeshLambertMaterial({ color: '#10180f' });
  const bit = (w: number, hh: number, d: number, m: THREE.Material, x: number, y: number, z: number) => { const e = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m); e.position.set(x, y, z); e.userData.plain = true; h.body.add(e); };
  for (const sd of [1, -1]) { bit(0.15, 0.19, 0.05, white, sd * 0.17, 0.5, 0.475); bit(0.085, 0.12, 0.03, dark, sd * 0.155, 0.48, 0.505); bit(0.03, 0.035, 0.02, white, sd * 0.155 + 0.02, 0.52, 0.522); }
  bit(0.16, 0.035, 0.03, dark, 0, 0.32, 0.492); bit(0.035, 0.05, 0.03, dark, 0.09, 0.335, 0.49); bit(0.035, 0.05, 0.03, dark, -0.09, 0.335, 0.49);
}

/**
 * A rustback: a beetle the size of a calf with a shell like an old boiler, split down the back, riveted or ridged or spined,
 * rust coming through it in patches and green where the wet's sat. a = the shell, b = the rust, c = the green.
 */
export function rustback(h: VoxCreatureHost, k: Kit, pal: VoxCreaturePal, scale: number): void {
  h.body.scale.setScalar(scale);
  h.plateHeight = 1.15 * scale;
  const A = pal.a ?? '#7a4a2a', B = pal.b ?? '#b5622e', G = pal.c ?? '#4fae8c', o = hash(A + B), style = o % 3, off = o % 9, dark = mix(A, '#140e0a', 0.6);
  const shell: Paint = (x, y, z, n) => {
    const ax = Math.abs(x), t = blotch(x, y, z, 7, off);
    if (ax < 0.035) return shade(A, 0.45);                                                                                       // where the two halves meet
    if (y < 0.37) return shade(A, 0.62 + n * 0.1);                                                                               // the rolled rim
    if (style === 0 && (ax * 8.5) % 1 < 0.24) return shade(A, 0.68 + n * 0.08);                                                  // ridges, front to back
    if (style === 1 && Math.abs(((ax * 6.2) % 1) - 0.5) < 0.17 && Math.abs(((z * 6.2 + 40) % 1) - 0.5) < 0.17) return shade(B, 1.12);   // rivets
    if (t > 0.95) return shade(B, 0.86 + n * 0.26);
    if (t < -1.35) return shade(G, 0.8 + n * 0.25);
    return shade(A, 0.86 + n * 0.16 + (y > 0.78 ? 0.1 : 0));
  };
  const limb: Paint = (_x, _y, _z, n) => shade(dark, 0.9 + n * 0.35);
  k.part(h.body, [0, 0, 0], (v) => {
    v.ellipsoid([0, 0.35, -0.06], [0.4, 0.13, 0.54], limb);                                                                      // underneath
    v.fill([-0.56, 0.28, -0.78], [0.56, 0.94, 0.38], (x, y, z) => y > 0.3 && (x / 0.54) ** 2 + ((y - 0.38) / 0.54) ** 2 + ((z + 0.18) / 0.58) ** 2 <= 1, shell);
    if (style === 2) for (let i = 0; i < 4; i++) for (const sd of [1, -1]) { const z = 0.16 - i * 0.2, y = 0.88 - Math.abs(z + 0.18) ** 2 * 0.9; v.cone([sd * 0.18, y - 0.06, z], [sd * 0.24, y + 0.15, z - 0.08], 0.05, flat(B)); }
  });
  k.part(h.body, [0, 0, 0], (v) => {
    // the collar plate over its shoulders, with a horn at each corner
    v.fill([-0.5, 0.28, 0.24], [0.5, 0.8, 0.68], (x, y, z) => (x / 0.45) ** 2 + ((y - 0.38) / 0.36) ** 2 + ((z - 0.4) / 0.25) ** 2 <= 1 && y > 0.3, (x, y, z, n) => (z > 0.54 || y < 0.37 ? shade(B, 0.9 + n * 0.2) : shell(x + 0.2, y, z, n)));
    for (const sd of [1, -1]) v.cone([sd * 0.36, 0.42, 0.46], [sd * 0.54, 0.48, 0.66], 0.06, flat(B));
  });
  const head = joint(h.body, [0, 0.4, 0.66]);
  k.part(head, [0, 0, 0], (v) => {
    v.ellipsoid([0, 0, 0.02], [0.22, 0.15, 0.17], limb);
    v.ellipsoid([0, 0.1, 0.0], [0.15, 0.07, 0.13], flat(A));
    for (const sd of [1, -1]) {
      v.capsule([sd * 0.13, -0.05, 0.14], [sd * 0.2, -0.06, 0.28], 0.05, 0.045, limb); v.cone([sd * 0.2, -0.06, 0.28], [sd * 0.05, -0.06, 0.42], 0.045, limb);         // the jaws, hooked in
      v.cone([sd * 0.17, -0.05, 0.3], [sd * 0.08, -0.04, 0.3], 0.03, limb);
      v.capsule([sd * 0.1, 0.1, 0.12], [sd * 0.22, 0.3, 0.3], 0.02, 0.02, limb); v.capsule([sd * 0.22, 0.3, 0.3], [sd * 0.34, 0.27, 0.46], 0.02, 0.03, flat(B));     // the feelers
    }
  });
  eyes(head, 0.15, 0.04, 0.13, '#f0863a', 0.075, 0.6, true);
  h.head = head;
  for (const sd of [1, -1]) for (let i = 0; i < 3; i++) {
    const leg = joint(h.body, [sd * 0.38, 0.37, 0.32 - i * 0.36]), dz = (1 - i) * 0.16;
    k.part(leg, [0, 0, 0], (v) => {
      v.capsule([0, 0, 0], [sd * 0.27, 0.13, dz * 0.6], 0.065, 0.055, limb); v.capsule([sd * 0.27, 0.13, dz * 0.6], [sd * 0.4, -0.29, dz], 0.05, 0.035, limb);
      v.ellipsoid([sd * 0.27, 0.14, dz * 0.6], [0.07, 0.07, 0.07], flat(B)); v.cone([sd * 0.4, -0.3, dz], [sd * 0.5, -0.35, dz + 0.06], 0.04, limb);
    });
    h.legs.push(leg);
  }
}

/**
 * A crab: broad and low, its eyes on stalks, one claw it's proud of and one it isn't, and eight legs. What's growing on
 * it, barnacles or weed or nothing but spots, goes by its colours. a = the shell, b = the spots and the claws' tips.
 */
export function crab(h: VoxCreatureHost, k: Kit, pal: VoxCreaturePal, scale: number): void {
  h.body.scale.setScalar(scale);
  h.plateHeight = 1.05 * scale;
  const A = pal.a ?? '#a83a24', B = pal.b ?? '#e0703a', o = hash(A + B), style = o % 3, off = o % 11, under = mix(B, '#fff0d8', 0.5);
  const shell: Paint = (x, y, z, n) => (y < 0.37 ? shade(under, 0.9 + n * 0.1) : blotch(x, y, z, 11, off) > 1.05 ? shade(B, 0.92 + n * 0.16) : shade(A, 0.84 + n * 0.14 + (y > 0.54 ? 0.1 : 0)));
  const limb: Paint = (x, y, _z, n) => (((Math.abs(x) + Math.abs(y)) * 7) % 1 < 0.2 ? shade(B, 0.9 + n * 0.12) : shade(A, 0.82 + n * 0.16));
  k.part(h.body, [0, 0, 0], (v) => {
    v.fill([-0.68, 0.22, -0.46], [0.68, 0.68, 0.46], (x, y, z) => (Math.abs(x) / 0.64) ** 2.3 + (Math.abs(y - 0.42) / (y > 0.42 ? 0.23 : 0.15)) ** 2 + ((z + Math.abs(x) * 0.12) / 0.42) ** 2 <= 1, shell);
    for (let i = -3; i <= 3; i++) if (i) v.cone([i * 0.15, 0.43, 0.36 - Math.abs(i) * 0.055], [i * 0.17, 0.45, 0.48 - Math.abs(i) * 0.055], 0.045, flat(B));          // the toothed front edge
    for (const sd of [1, -1]) v.cone([sd * 0.58, 0.43, -0.02], [sd * 0.76, 0.48, 0.05], 0.06, flat(B));
    if (style === 1) for (const [x, z, r] of [[0.24, -0.12, 0.09], [0.1, -0.24, 0.07], [-0.3, 0.02, 0.08], [-0.2, -0.22, 0.06]]) { v.cone([x, 0.58, z], [x, 0.58 + r * 1.9, z], r, flat('#d8d2c2')); v.ellipsoid([x, 0.58 + r * 1.5, z], [0.03, 0.04, 0.03], flat('#4a443a')); }
    if (style === 2) for (const [x, z] of [[0.3, -0.06], [0.22, -0.2], [-0.16, -0.14], [-0.34, -0.1], [0.02, -0.24]]) v.capsule([x, 0.58, z], [x * 1.25, 0.76 + (Math.abs(x) % 0.1), z - 0.14], 0.035, 0.02, flat('#5a8a3a', 0.3));
    for (const sd of [1, -1]) v.capsule([sd * 0.07, 0.36, 0.38], [sd * 0.05, 0.27, 0.43], 0.04, 0.03, flat(under));                                                          // the mouth
  });
  const head = joint(h.body, [0, 0.5, 0.32]);
  k.part(head, [0, 0, 0], (v) => { for (const sd of [1, -1]) { v.capsule([sd * 0.13, 0, 0], [sd * 0.17, 0.2, 0.08], 0.035, 0.03, limb); v.ellipsoid([sd * 0.17, 0.25, 0.09], [0.065, 0.065, 0.065], flat('#14100e')); } });
  eyes(head, 0.18, 0.26, 0.145, '#14100e', 0.06, 0.2);
  h.head = head;
  // ---- the claws (segs[0] the big one): raised to strike, and brought down (creatures.ts)
  for (const sd of [1, -1]) {
    const big = sd === (o % 2 ? 1 : -1) ? 1.5 : 1.1, arm = joint(h.body, [sd * 0.44, 0.38, 0.24]), at: V3 = [sd * 0.12, 0.08, 0.3];
    k.part(arm, [0, 0, 0], (v) => {
      v.capsule([0, 0, 0], [sd * 0.25, 0.03, 0.08], 0.08, 0.08, limb); v.capsule([sd * 0.25, 0.03, 0.08], at, 0.08, 0.08, limb);
      v.ellipsoid([at[0], at[1], at[2] + 0.12 * big], [0.15 * big, 0.12 * big, 0.17 * big], (x, y, z, n) => (y < at[1] - 0.05 ? shade(under, 0.9 + n * 0.1) : shade(A, 0.9 + n * 0.16)));
      for (const f of [1, -1]) for (const [p, q, r0, r1] of [[[0.1, 0.22], [0.135, 0.36], 0.07, 0.055], [[0.135, 0.36], [0.03, 0.53], 0.055, 0.02]] as const) v.capsule([at[0] + f * p[0] * big, at[1], at[2] + p[1] * big], [at[0] + f * q[0] * big, at[1], at[2] + q[1] * big], r0 * big, r1 * big, (_x, _y, z, n) => (z > at[2] + 0.42 * big ? shade(under, 0.95 + n * 0.06) : shade(B, 0.9 + n * 0.14)));
    });
    h.segs.push(arm);
  }
  for (let i = 0; i < 4; i++) for (const sd of [1, -1]) {
    const leg = joint(h.body, [sd * 0.46, 0.36, 0.12 - i * 0.14]), dz = 0.14 - i * 0.16;
    k.part(leg, [0, 0, 0], (v) => { v.capsule([0, 0, 0], [sd * 0.34, 0.16, dz * 0.7], 0.06, 0.05, limb); v.capsule([sd * 0.34, 0.16, dz * 0.7], [sd * 0.5, -0.2, dz], 0.055, 0.045, limb); v.cone([sd * 0.5, -0.2, dz], [sd * 0.54, -0.35, dz * 1.1], 0.05, flat(under)); });
    h.legs.push(leg);
  }
}

/**
 * A lizard as long as a cart: a low trunk slung between bent legs, a crest down its back, a loose throat and a tail that
 * goes on. Banded, spotted or striped by its colours, and the spotted ones carry a frill. a = hide, b = belly, c = markings.
 */
export function lizard(h: VoxCreatureHost, k: Kit, pal: VoxCreaturePal, scale: number): void {
  h.body.scale.setScalar(scale);
  h.plateHeight = 1.05 * scale;
  const A = pal.a ?? '#6a8a4a', P = pal.b ?? '#d8cc90', C = pal.c ?? '#2e3a22', o = hash(A + P + C), style = o % 3, off = o % 13;
  const hide = (mid: number, r: number, z0 = 0): Paint => (x, y, z, n) => {
    if (y < mid - r * 0.5) return shade(P, 0.9 + n * 0.1);
    const zz = z + z0, mark = style === 0 ? (zz * 4.2 + 40) % 1 < 0.26 - Math.abs(x) * 0.3 : style === 1 ? blotch(x, y, zz, 14, off) > 1.15 : Math.abs(Math.abs(x) - r * 0.55) < r * 0.16;
    return mark ? shade(C, 0.92 + n * 0.16) : shade(A, (n < 0.14 ? 0.8 : 0.9) + n * 0.14);
  };
  k.part(h.body, [0, 0, 0], (v) => {
    v.ellipsoid([0, 0.41, 0.28], [0.27, 0.2, 0.36], hide(0.41, 0.2)); v.ellipsoid([0, 0.39, -0.28], [0.25, 0.18, 0.38], hide(0.39, 0.18));
    v.capsule([0, 0.43, 0.5], [0, 0.49, 0.78], 0.17, 0.13, hide(0.45, 0.16));                                                       // the neck
    for (let i = 0; i < 8; i++) v.cone([0, 0.56 - (i > 4 ? (i - 4) * 0.012 : 0), 0.5 - i * 0.15], [0, 0.73 - i * 0.014, 0.44 - i * 0.15], 0.045, flat(C));                 // the crest
  });
  const head = joint(h.body, [0, 0.49, 0.8]);
  k.part(head, [0, 0, 0], (v) => {
    v.ellipsoid([0, 0.04, 0.05], [0.17, 0.11, 0.17], hide(0.02, 0.14, 0.8)); v.capsule([0, 0.03, 0.14], [0, 0.0, 0.34], 0.115, 0.075, hide(0, 0.1, 0.8));
    v.ellipsoid([0, -0.11, 0.0], [0.07, 0.1, 0.14], flat(mix(P, C, 0.15)));                                                        // the loose throat
    for (const sd of [1, -1]) { v.capsule([sd * 0.11, 0.13, 0.02], [sd * 0.1, 0.13, 0.17], 0.035, 0.025, flat(C)); v.ellipsoid([sd * 0.035, 0.065, 0.385], [0.02, 0.02, 0.02], flat('#140e0a')); }
    if (style === 1) for (const sd of [1, -1]) for (let i = 0; i < 4; i++) { const a = -0.5 + i * 0.55, b = a + 0.55, r = 0.38; v.tri([sd * 0.1, 0.02, -0.02], [sd * (0.1 + Math.cos(a) * r), Math.sin(a) * r, -0.14], [sd * (0.1 + Math.cos(b) * r), Math.sin(b) * r, -0.14], 0.055, (_x, _y, z, n) => (z < -0.11 ? shade(C, 0.95 + n * 0.1) : shade(P, 0.86 + n * 0.14))); }
  });
  eyes(head, 0.14, 0.09, 0.12, '#f0c83a', 0.055, 0.9, !!pal.glow);
  const jaw = joint(head, [0, -0.05, 0.08]);
  k.part(jaw, [0, 0, 0], (v) => { v.capsule([0, -0.015, 0.02], [0, -0.01, 0.24], 0.09, 0.055, flat(P)); for (const sd of [1, -1]) for (let i = 0; i < 3; i++) v.box([sd * 0.05 - 0.01, 0.02, 0.1 + i * 0.07], [sd * 0.05 + 0.01, 0.055, 0.12 + i * 0.07], flat('#f4efe0')); });
  h.head = head; h.jaw = jaw;
  let parent: THREE.Object3D = h.body, at: V3 = [0, 0.39, -0.56];
  const R = [0.16, 0.125, 0.095, 0.068, 0.045, 0.02];
  for (let i = 0; i < 5; i++) {
    const seg = joint(parent, at);
    k.part(seg, [0, 0, 0], (v) => { v.capsule([0, 0, 0], [0, -0.035, -0.32], R[i], R[i + 1], hide(-0.01, R[i], -0.56 - i * 0.32)); if (i < 3) v.cone([0, R[i] * 0.8, -0.14], [0, R[i] + 0.09 - i * 0.02, -0.2], 0.035, flat(C)); });
    h.segs.push(seg); parent = seg; at = [0, -0.035, -0.32];
  }
  h.tail = h.segs[0];
  for (const zz of [0.34, -0.34]) for (const sd of [1, -1]) {
    const leg = joint(h.body, [sd * 0.2, 0.36, zz]), dz = zz > 0 ? 0.08 : -0.06;
    k.part(leg, [0, 0, 0], (v) => {
      v.capsule([0, 0, 0], [sd * 0.24, 0.02, dz], 0.095, 0.075, hide(-0.02, 0.1, zz)); v.capsule([sd * 0.24, 0.02, dz], [sd * 0.27, -0.27, dz + 0.04], 0.07, 0.05, hide(-0.4, 0.1, zz));
      for (const t of [-0.07, 0, 0.07]) v.capsule([sd * 0.27, -0.31, dz + 0.04], [sd * (0.29 + Math.abs(t) * 0.2) + t, -0.32, dz + 0.2], 0.03, 0.02, flat(C));                        // the spread toes
    });
    h.legs.push(leg);
  }
}

/**
 * A moth the size of a dog: a furred collar, a lit tail with dark rings, feelers like two combs, and four broad wings with
 * veins, a dark scalloped edge and an eye on each. a = wings, b = its light, c = fur and edges.
 */
export function moth(h: VoxCreatureHost, k: Kit, pal: VoxCreaturePal, scale: number): void {
  h.body.scale.setScalar(scale);
  h.plateHeight = 2.3 * scale;
  const W = pal.a ?? '#7a5a3a', L = pal.b ?? '#ffb040', F = pal.c ?? '#5a4030', o = hash(W + L + F), pale = mix(W, '#fff4e0', 0.35);
  const fur: Paint = (_x, _y, _z, n) => shade(F, n < 0.2 ? 0.78 : 0.94 + n * 0.2);
  k.part(h.body, [0, 0, 0], (v) => {
    v.ellipsoid([0, 0, 0.06], [0.19, 0.18, 0.25], fur);
    v.fill([-0.28, -0.26, 0.1], [0.28, 0.26, 0.32], (x, y, z) => { const r = Math.hypot(x, y); return r < 0.245 - Math.abs(z - 0.2) * 0.5 + Math.sin(Math.atan2(y, x) * 9) * 0.018 && Math.abs(z - 0.2) < 0.1; }, (_x, _y, _z, n) => shade(pale, 0.86 + n * 0.16));   // the collar
    for (const sd of [1, -1]) for (const z of [0.12, 0, -0.12]) { v.capsule([sd * 0.1, -0.12, z], [sd * 0.2, -0.26, z + 0.04], 0.022, 0.018, flat('#2a2018')); v.capsule([sd * 0.2, -0.26, z + 0.04], [sd * 0.16, -0.4, z - 0.02], 0.018, 0.015, flat('#2a2018')); }
  });
  k.part(h.body, [0, 0, 0], (v) => { v.capsule([0, -0.03, -0.16], [0, -0.13, -0.64], 0.17, 0.07, (_x, _y, z, n) => ((-z * 6.5) % 1 < 0.28 ? shade(F, 0.7 + n * 0.1) : shade(L, 0.9 + n * 0.12))); }, lit(L, pal.glow ? 0.7 : 0.45));
  const head = joint(h.body, [0, 0.03, 0.34]);
  k.part(head, [0, 0, 0], (v) => {
    v.ellipsoid([0, 0, 0], [0.13, 0.11, 0.11], fur);
    for (const sd of [1, -1]) {
      v.ellipsoid([sd * 0.11, 0.01, 0.05], [0.06, 0.07, 0.06], (_x, y, _z, n) => (y > 0.04 && n > 0.5 ? '#6a5a70' : '#140e14'));
      const a: V3 = [sd * 0.06, 0.1, 0.05], b: V3 = [sd * 0.26, 0.36, 0.32];
      v.capsule(a, b, 0.018, 0.014, flat(F));
      for (let i = 2; i < 9; i++) { const t = i / 9, r = Math.sin(t * Math.PI) * 0.13 + 0.03, p: V3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; for (const e of [1, -1]) v.capsule(p, [p[0] + e * r * 0.8, p[1] + 0.02, p[2] - e * r * sd * 0.6], 0.013, 0.01, flat(pale)); }
    }
    v.capsule([0, -0.06, 0.1], [0, -0.13, 0.17], 0.018, 0.015, flat('#2a2018'));                                                       // the tongue, curled
  });
  h.head = head;
  const T = k.size * 0.45;
  for (const hind of [0, 1]) for (const sd of [1, -1]) {
    const w = joint(h.body, [sd * 0.13, 0.1, hind ? -0.1 : 0.14]), len = hind ? 0.92 : 1.28;
    w.userData.sd = sd; w.userData.hind = hind;
    const lead = (u: number) => (hind ? 0.14 * Math.sin(u * Math.PI) + 0.03 : 0.1 + 0.4 * Math.sin(Math.min(1, u) * 2.1)) , trail = (u: number) => (hind ? -0.7 * Math.sin(Math.min(1, u * 0.85 + 0.15) * Math.PI) - 0.03 : -0.3 * Math.sin(Math.min(1, u * 0.8 + 0.12) * Math.PI) - 0.04) - Math.sin(u * 26) * 0.02;
    const ex = hind ? 0.5 : 0.78, ez = hind ? -0.3 : 0.17;
    k.part(w, [0, 0, 0], (v) => {
      v.fill([sd > 0 ? 0 : -len, -T, -0.8], [sd > 0 ? len : 0, T, 0.6], (x, y, z) => { const u = Math.abs(x) / len; return Math.abs(y) <= T && u <= 1 && z <= lead(u) * (1 - Math.max(0, u - 0.86) * 4) && z >= trail(u) * (1 - Math.max(0, u - 0.86) * 4); }, (x, _y, z, n) => {
        const u = Math.abs(x) / len, e = Math.hypot(Math.abs(x) - ex, z - ez), edge = Math.min(lead(u) - z, z - trail(u), (1 - u) * len);
        if (e < 0.05) return '#171018'; if (e < 0.1) return shade(L, 1.05); if (e < 0.135) return shade(F, 0.7);
        if (edge < 0.055) return shade(F, 0.85 + n * 0.15); if (edge < 0.1 && o % 2) return shade(pale, 0.95 + n * 0.06);
        if (Math.abs((Math.atan2(z, Math.abs(x) + 0.05) * 7 + 40) % 1 - 0.5) > 0.42) return shade(W, 0.74);                             // the veins, out from the hinge
        return shade(u < 0.3 ? mix(W, F, 0.35) : blotch(x, 0, z, 9, o % 9) > 1.1 ? pale : W, 0.9 + n * 0.12);
      });
    });
    h.segs.push(w);
  }
}

/** An eel as thick as a mooring rope: mottled back, pale belly, a fin that runs the whole length of it, and a bad mouth. a = back, b = belly, c = fin. */
export function eel(h: VoxCreatureHost, k: Kit, pal: VoxCreaturePal, scale: number): void {
  h.body.scale.setScalar(scale);
  h.plateHeight = 0.9 * scale;
  const A = pal.a ?? '#4a4a3c', P = pal.b ?? '#a8a486', C = pal.c ?? '#33332a', o = hash(A + P) % 9;
  const skin = (r: number, z0: number): Paint => (x, y, z, n) => (y < -r * 0.4 ? shade(P, 0.9 + n * 0.1) : blotch(x, y, z + z0, 13, o) > 0.9 ? shade(C, 0.95 + n * 0.2) : Math.abs(y + r * 0.1) < 0.025 && n > 0.45 ? mix(A, P, 0.5) : shade(A, 0.88 + n * 0.16));
  const head = joint(h.body, [0, 0.36, 0.46]);
  k.part(head, [0, 0, 0], (v) => {
    v.ellipsoid([0, 0.02, 0.06], [0.18, 0.15, 0.3], skin(0.15, 0)); v.capsule([0, 0.03, 0.24], [0, 0.02, 0.48], 0.125, 0.08, skin(0.12, 0));
    for (const sd of [1, -1]) { v.tri([sd * 0.15, 0, -0.04], [sd * 0.34, -0.1, -0.16], [sd * 0.17, -0.04, -0.2], 0.055, flat(C)); v.capsule([sd * 0.04, 0.09, 0.5], [sd * 0.05, 0.12, 0.56], 0.018, 0.015, flat(P)); for (let i = 0; i < 4; i++) v.box([sd * 0.075 - 0.012, -0.1, 0.22 + i * 0.07], [sd * 0.075 + 0.012, -0.045, 0.24 + i * 0.07], flat('#f0ead8')); }
  });
  eyes(head, 0.145, 0.09, 0.26, '#e8dc90', 0.065, 1.0, !!pal.glow);
  const jaw = joint(head, [0, -0.09, 0.06]);
  k.part(jaw, [0, 0, 0], (v) => { v.capsule([0, -0.02, 0.0], [0, -0.01, 0.38], 0.1, 0.06, flat(P)); for (const sd of [1, -1]) for (let i = 0; i < 3; i++) v.box([sd * 0.05 - 0.01, 0.02, 0.2 + i * 0.07], [sd * 0.05 + 0.01, 0.065, 0.22 + i * 0.07], flat('#f0ead8')); });
  h.head = head; h.jaw = jaw;
  let parent: THREE.Object3D = h.body, at: V3 = [0, 0.36, 0.3];
  for (let i = 0; i < 8; i++) {
    const seg = joint(parent, at), r = 0.165 - i * 0.014, r2 = 0.165 - (i + 1) * 0.014;
    k.part(seg, [0, 0, 0], (v) => {
      v.capsule([0, 0, 0], [0, 0, -0.34], r, r2, skin(r, i * 0.34));
      v.fill([-0.03, r * 0.7, -0.38], [0.03, r + 0.1, 0.02], (x, y, z) => Math.abs(x) < 0.03 && y < r + 0.075 + Math.sin(z * 22) * 0.018, flat(C, 0.2));
      if (i === 7) v.fill([-0.03, -0.13, -0.68], [0.03, 0.17, -0.3], (x, y, z) => Math.abs(x) < 0.03 && Math.abs(y - 0.01) < 0.13 * Math.sin(Math.min(1, (z + 0.68) / 0.3) * 1.5), flat(C, 0.2));
    });
    h.segs.push(seg); parent = seg; at = [0, 0, -0.34];
  }
}

/**
 * A lion's mane: a bell like a lit window with a frilled skirt, four lobes showing through it, ruffled arms hanging under
 * and a curtain of threads you don't want to meet. a = the bell, b = the arms, c = the threads.
 */
export function medusa(h: VoxCreatureHost, k: Kit, pal: VoxCreaturePal, scale: number): void {
  h.body.scale.setScalar(scale);
  h.plateHeight = 2.05 * scale;
  const A = pal.a ?? '#e0803a', B = pal.b ?? '#c04a24', C = pal.c ?? '#f0b070', core = mix(C, '#ffffff', 0.25);
  const top = joint(h.body, [0, 1.4, 0]);
  k.part(top, [0, 0, 0], (v) => {
    for (let q = 0; q < 4; q++) { const a = (q / 4) * Math.PI * 2 + Math.PI / 4; v.fill([-0.4, 0.04, -0.4], [0.4, 0.22, 0.4], (x, y, z) => { const r = Math.hypot(x - Math.cos(a) * 0.19, z - Math.sin(a) * 0.19); return r < 0.15 && r > 0.065 && y > 0.06 && y < 0.2; }, flat(core)); }
  }, lit(C, pal.glow ? 0.7 : 0.4));
  k.part(top, [0, 0, 0], (v) => {
    v.fill([-0.68, -0.22, -0.68], [0.68, 0.52, 0.68], (x, y, z) => {
      const r = Math.hypot(x, z), a = Math.atan2(z, x), edge = 0.62 + Math.cos(a * 8) * 0.035;
      if (y < 0) return r < edge && r > edge - 0.12 && y > -0.13 - Math.cos(a * 16) * 0.05;                                            // the skirt
      return (r / edge) ** 2 + (y / 0.5) ** 2 <= 1;
    }, (x, y, z, n) => { const a = Math.atan2(z, x), r = Math.hypot(x, z); return Math.abs(((a * 16) / (Math.PI * 2) + 40) % 1 - 0.5) > 0.4 && r > 0.2 ? shade(B, 0.95 + n * 0.1) : y > 0.34 && x < 0 && z > 0 ? mix(A, '#ffffff', 0.45) : shade(A, 0.84 + y * 0.35 + n * 0.08); });
  }, gel(A, 0.74, pal.glow ? 0.42 : 0.18));
  h.head = top;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4, arm = joint(h.body, [Math.cos(a) * 0.15, 1.26, Math.sin(a) * 0.15]);
    k.part(arm, [0, 0, 0], (v) => { v.fill([-0.2, -1.0, -0.2], [0.2, 0, 0.2], (x, y, z) => { const u = x * Math.cos(a) + z * Math.sin(a), w = -x * Math.sin(a) + z * Math.cos(a), t = -y; return Math.abs(u - Math.sin(t * 15) * 0.045) < 0.04 && Math.abs(w) < 0.15 * (1 - t * 0.75) + Math.sin(t * 24) * 0.02; }, (_x, y, _z, n) => shade(y < -0.5 ? mix(B, C, 0.4) : B, 0.9 + n * 0.18)); }, gel(B, 0.88, pal.glow ? 0.3 : 0.12));
    h.segs.push(arm);
  }
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2, t = joint(h.body, [Math.cos(a) * 0.52, 1.27, Math.sin(a) * 0.52]), len = 0.85 + (i % 3) * 0.24;
    k.part(t, [0, 0, 0], (v) => { v.fill([-0.08, -len, -0.08], [0.08, 0, 0.08], (x, y, z) => Math.hypot(x - Math.sin(y * 9 + i) * 0.035, z - Math.cos(y * 7 + i) * 0.03) < 0.047, (_x, y, _z, n) => (Math.floor(-y * 9) % 3 === 0 ? shade(core, 1) : shade(C, 0.88 + n * 0.14))); }, gel(C, 0.8, pal.glow ? 0.35 : 0.12));
    h.legs.push(t);
  }
}
