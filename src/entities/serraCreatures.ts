import { coat, eyes, flat, joint, shag, type Kit, type VoxCreatureHost, type VoxCreaturePal } from './voxcreatures';
import { shade, type Paint } from './vox';

// Serra's own creatures, sculpted cube by cube on the same joints as the rest (entities/voxcreatures.ts): the Sallow Wood's
// moss-stag and owl-bear, the canopy's monkeys, the Shelves' goats, and the white whale that comes into Corrie bay.

/**
 * A moss-stag: a red deer gone back to the wood. Moss hangs off its flanks and its throat, bark has grown over the shoulders,
 * and the antlers are willow with the leaves still on. a = coat, b = moss, c = the leaves (and the eyes, with glow).
 */
export function stag(h: VoxCreatureHost, k: Kit, pal: VoxCreaturePal, scale: number): void {
  h.body.scale.setScalar(scale);
  h.plateHeight = 2.5 * scale;
  const F = pal.a ?? '#6a5236', M = pal.b ?? '#5a7a34', L = pal.c ?? '#9ac04a', wood = '#5a4630', hoof = '#241c14';
  // Moss lies along the back and drips down the sides, thicker on one flank than the other
  const pelt: Paint = (x, y, z, n) => (y > 1.22 || (y > 1.02 && n < 0.42) || (x > 0.1 && y > 0.94 && n < 0.3) ? shag(M)(x, y, z, n) : coat(F, 9)(x, y, z, n));
  k.part(h.body, [0, 0, 0], (v) => {
    v.capsule([0, 1.14, 0.42], [0, 1.1, -0.52], 0.3, 0.25, pelt);
    v.ellipsoid([0, 1.24, 0.34], [0.32, 0.26, 0.32], (x, y, z, n) => (y > 1.32 ? shag(M)(x, y, z, n) : n < 0.3 ? shade(wood, 0.9 + n) : coat(F, 9)(x, y, z, n))); // the shoulders, barked over
    v.ellipsoid([0, 1.12, -0.6], [0.23, 0.24, 0.16], pelt);
    for (let i = 0; i < 9; i++) { const z = 0.5 - i * 0.13, sd = i % 2 ? 1 : -1, d = 0.16 + (i % 3) * 0.08; v.capsule([sd * 0.27, 1.02, z], [sd * 0.28, 1.02 - d, z], 0.035, 0.02, shag(M)); } // the hanging moss
    v.ellipsoid([0, 1.16, -0.76], [0.06, 0.12, 0.05], shag(M));                                   // the tail
    for (const [x, y, z] of [[0.12, 1.4, 0.1], [-0.1, 1.37, -0.2], [0.05, 1.33, -0.42]] as const) { v.box([x - 0.03, y - 0.06, z - 0.03], [x + 0.03, y + 0.07, z + 0.03], flat('#d8d0b8')); v.ellipsoid([x, y + 0.1, z], [0.09, 0.05, 0.09], flat('#b8683a')); } // toadstools
  });
  const head = joint(h.body, [0, 1.46, 0.62]);
  k.part(head, [0, 0, 0], (v) => {
    v.capsule([0, -0.24, -0.14], [0, 0.32, 0.12], 0.17, 0.12, (x, y, z, n) => (z < 0 || n < 0.35 ? shag(M)(x, y, z, n) : coat(F, 9)(x, y, z, n)));
    for (let i = 0; i < 5; i++) v.capsule([(i - 2) * 0.05, 0.02 - (i % 2) * 0.06, 0.12], [(i - 2) * 0.05, -0.26 - (i % 3) * 0.07, 0.1], 0.035, 0.018, shag(M)); // the beard
    v.capsule([0, 0.42, 0.06], [0, 0.35, 0.44], 0.14, 0.075, coat(F, 9));
    v.box([-0.05, 0.32, 0.47], [0.05, 0.39, 0.52], flat('#1a1410', 0.04));
    for (const sd of [1, -1]) {
      v.capsule([sd * 0.1, 0.5, 0.04], [sd * 0.28, 0.54, 0.0], 0.05, 0.03, coat(F, 9));
      // willow antlers: a main bough either side, forked and forked again, leaves on every end
      v.capsule([sd * 0.08, 0.5, 0.04], [sd * 0.34, 0.98, -0.08], 0.06, 0.045, flat(wood));
      v.capsule([sd * 0.34, 0.98, -0.08], [sd * 0.42, 1.44, 0.02], 0.045, 0.035, flat(wood));
      const tips: [number, number, number][] = [[0.18, 0.8, 0.3], [0.62, 1.1, 0.02], [0.36, 1.2, 0.3], [0.62, 1.4, -0.12], [0.42, 1.56, 0.04], [0.2, 1.38, -0.16]];
      const from: [number, number, number][] = [[0.18, 0.7, 0.0], [0.34, 0.96, -0.08], [0.37, 1.08, -0.06], [0.39, 1.24, -0.03], [0.42, 1.4, 0.02], [0.38, 1.18, -0.05]];
      tips.forEach((t, i) => {
        v.capsule([sd * from[i][0], from[i][1], from[i][2]], [sd * t[0], t[1], t[2]], 0.035, 0.028, flat(wood));
        v.ellipsoid([sd * t[0], t[1], t[2]], [0.085, 0.05, 0.085], (x, y, z, n) => shade(L, 0.8 + n * 0.35));
        v.capsule([sd * t[0], t[1], t[2]], [sd * (t[0] + 0.02), t[1] - 0.18 - (i % 3) * 0.06, t[2]], 0.025, 0.018, (x, y, z, n) => shade(L, 0.75 + n * 0.3)); // a trailing withy
      });
    }
  });
  eyes(head, 0.12, 0.45, 0.24, pal.glow ? L : '#1a1410', 0.05, 0.7, !!pal.glow);
  h.head = head;
  for (const [x, z] of [[0.19, 0.42], [-0.19, 0.42], [0.18, -0.48], [-0.18, -0.48]] as const) {
    const leg = joint(h.body, [x, 0.98, z]);
    k.part(leg, [0, 0, 0], (v) => {
      v.capsule([0, 0.04, 0], [0, -0.48, 0], 0.1, 0.062, (a, b, c, n) => (n < 0.3 && b > -0.25 ? shag(M)(a, b, c, n) : coat(F, 9)(a, b, c, n)));
      v.capsule([0, -0.48, 0], [0, -0.9, 0.01], 0.05, 0.046, coat(shade(F, 0.8), 9));
      v.ellipsoid([0, -0.86, 0], [0.075, 0.06, 0.08], shag(M));                                   // feathered with moss at the heel
      v.box([-0.055, -0.98, -0.055], [0.055, -0.9, 0.07], flat(hoof));
    });
    h.legs.push(leg);
  }
}

/** An owl-bear: a bear's body under a barred cloak of feathers, an owl's great flat face and hooked bill. a = feathers, b = the bars and legs, c = the face. */
export function owlbear(h: VoxCreatureHost, k: Kit, pal: VoxCreaturePal, scale: number): void {
  h.body.scale.setScalar(scale);
  h.plateHeight = 2.0 * scale;
  const F = pal.a ?? '#8a6a44', D = pal.b ?? '#4a3624', W = pal.c ?? '#e4d4b0', claw = '#2a241c', bill = '#c89a3a';
  const bars: Paint = (x, y, z, n) => { const r = Math.floor(y * 11 + Math.abs(x) * 3 + z * 1.4); return shade(r % 3 === 0 ? D : F, 0.86 + n * 0.22); };
  const breast: Paint = (x, y, z, n) => ((Math.floor(y * 14) + Math.floor((x + 5) * 12)) % 4 === 0 ? shade(D, 1.05) : shade(W, 0.86 + n * 0.14));
  k.part(h.body, [0, 0, 0], (v) => {
    v.ellipsoid([0, 0.98, -0.16], [0.46, 0.44, 0.7], bars);
    v.ellipsoid([0, 1.18, 0.3], [0.44, 0.42, 0.4], bars);
    v.ellipsoid([0, 0.94, 0.52], [0.34, 0.38, 0.22], breast);
    v.ellipsoid([0, 1.0, -0.66], [0.38, 0.38, 0.28], bars);
    // the cloak: long feathers hanging off the shoulders
    for (const sd of [1, -1]) for (let i = 0; i < 7; i++) v.capsule([sd * 0.43, 1.18 - (i % 2) * 0.06, 0.52 - i * 0.14], [sd * 0.5, 0.78 - (i % 3) * 0.07, 0.42 - i * 0.16], 0.07, 0.035, bars);
    for (let i = -2; i <= 2; i++) v.capsule([i * 0.09, 1.0, -0.84], [i * 0.13, 0.84, -1.14], 0.06, 0.035, bars);        // a fan of a tail
  });
  const head = joint(h.body, [0, 1.36, 0.66]);
  k.part(head, [0, 0, 0], (v) => {
    v.ellipsoid([0, 0.06, 0], [0.34, 0.32, 0.29], bars);
    for (const sd of [1, -1]) {
      // the two pale discs of the face, ringed dark, and a tuft over each
      v.ellipsoid([sd * 0.14, 0.08, 0.2], [0.17, 0.19, 0.1], (x, y, z, n) => (Math.hypot(x - sd * 0.14, y - 0.08) > 0.135 ? shade(D, 0.9 + n * 0.2) : shade(W, 0.9 + n * 0.12)));
      v.cone([sd * 0.18, 0.3, 0.02], [sd * 0.32, 0.56, -0.06], 0.085, bars);
    }
    v.capsule([0, 0.06, 0.27], [0, -0.1, 0.38], 0.07, 0.03, flat(bill, 0.08));
  });
  eyes(head, 0.14, 0.1, 0.3, '#f0a020', 0.1, 0.12, true);
  for (const sd of [1, -1]) k.part(head, [sd * 0.14, 0.1, 0.33], (v) => v.box([-0.025, -0.025, -0.01], [0.025, 0.025, 0.03], flat('#0e0a06', 0.02)));
  const jaw = joint(head, [0, -0.1, 0.24]);
  k.part(jaw, [0, 0, 0], (v) => v.capsule([0, 0, 0], [0, -0.03, 0.1], 0.045, 0.025, flat(shade(bill, 0.8))));
  h.head = head; h.jaw = jaw;
  for (const [x, z] of [[0.29, 0.46], [-0.29, 0.46], [0.27, -0.6], [-0.27, -0.6]] as const) {
    const leg = joint(h.body, [x, 0.7, z]);
    k.part(leg, [0, 0, 0], (v) => {
      v.capsule([0, 0.14, 0], [0, -0.42, 0.02], 0.18, 0.12, bars);
      v.capsule([0, -0.42, 0.02], [0, -0.6, 0.03], 0.09, 0.08, flat(bill, 0.12));                 // scaled shanks
      for (const cx of [-0.1, 0, 0.1]) { v.capsule([cx * 0.6, -0.64, 0.06], [cx * 1.3, -0.66, 0.24], 0.045, 0.035, flat(bill, 0.12)); v.cone([cx * 1.3, -0.66, 0.24], [cx * 1.4, -0.69, 0.36], 0.03, flat(claw)); }
    });
    h.legs.push(leg);
  }
}

/** A canopy monkey: long arms, a ruff, a bare clever face, and a tail longer than the rest of it. a = fur, b = the ruff and hands, c = the face. */
export function monkey(h: VoxCreatureHost, k: Kit, pal: VoxCreaturePal, scale: number): void {
  h.body.scale.setScalar(scale);
  h.plateHeight = 1.35 * scale;
  const F = pal.a ?? '#8a5a2e', R = pal.b ?? '#e0b060', S = pal.c ?? '#c88a6a';
  k.part(h.body, [0, 0, 0], (v) => {
    v.capsule([0, 0.72, 0.16], [0, 0.6, -0.2], 0.17, 0.15, shag(F));
    v.ellipsoid([0, 0.64, 0.16], [0.12, 0.15, 0.12], shag(R));
  });
  const head = joint(h.body, [0, 0.9, 0.24]);
  k.part(head, [0, 0, 0], (v) => {
    v.ellipsoid([0, 0.04, -0.03], [0.21, 0.2, 0.14], shag(R));                                    // the ruff, all round the face
    v.ellipsoid([0, 0.06, 0.02], [0.145, 0.15, 0.13], shag(F));
    v.ellipsoid([0, 0.03, 0.1], [0.1, 0.105, 0.06], flat(S, 0.08));
    v.ellipsoid([0, -0.03, 0.14], [0.06, 0.04, 0.045], flat(shade(S, 1.08), 0.06));
    for (const sd of [1, -1]) v.ellipsoid([sd * 0.17, 0.08, 0.0], [0.045, 0.06, 0.025], flat(S, 0.08));
    v.capsule([-0.07, 0.115, 0.14], [0.07, 0.115, 0.14], 0.018, 0.018, flat(shade(F, 0.6)));      // the brow
  });
  eyes(head, 0.045, 0.075, 0.155, '#201408', 0.032, 0.15);
  const jaw = joint(head, [0, -0.05, 0.1]);
  k.part(jaw, [0, 0, 0], (v) => v.ellipsoid([0, -0.01, 0.035], [0.05, 0.022, 0.035], flat(S, 0.08)));
  h.head = head; h.jaw = jaw;
  const tail = joint(h.body, [0, 0.64, -0.32]);
  k.part(tail, [0, 0, 0], (v) => {
    v.capsule([0, 0, 0], [0, 0.18, -0.34], 0.045, 0.04, shag(F));
    v.capsule([0, 0.18, -0.34], [0, 0.62, -0.42], 0.04, 0.036, shag(F));
    v.capsule([0, 0.62, -0.42], [0, 0.84, -0.26], 0.036, 0.034, shag(F));
    v.capsule([0, 0.84, -0.26], [0, 0.74, -0.12], 0.034, 0.045, shag(R));                          // curled over, tipped with gold
  });
  h.tail = tail;
  for (const [x, z, arm] of [[0.15, 0.2, 1], [-0.15, 0.2, 1], [0.13, -0.2, 0], [-0.13, -0.2, 0]] as const) {
    const leg = joint(h.body, [x, arm ? 0.68 : 0.56, z]);
    const L = arm ? 0.6 : 0.48;
    k.part(leg, [0, 0, 0], (v) => {
      v.capsule([0, 0.02, 0], [Math.sign(x) * 0.04, -L * 0.5, arm ? 0.03 : 0.07], 0.07, 0.05, shag(F));
      v.capsule([Math.sign(x) * 0.04, -L * 0.5, arm ? 0.03 : 0.07], [Math.sign(x) * 0.02, -L, 0.02], 0.048, 0.04, shag(F));
      v.ellipsoid([Math.sign(x) * 0.02, -L - 0.035, 0.06], [0.05, 0.035, 0.085], flat(shade(S, 0.8), 0.1));
    });
    h.legs.push(leg);
  }
}

/** A Shelves goat: a shaggy skirt, a beard, and horns that sweep back over the shoulders. a = coat, b = legs and dorsal stripe, c = horns. */
export function goat(h: VoxCreatureHost, k: Kit, pal: VoxCreaturePal, scale: number): void {
  h.body.scale.setScalar(scale);
  h.plateHeight = 1.7 * scale;
  const F = pal.a ?? '#d8d0bc', D = pal.b ?? '#4a4238', H = pal.c ?? '#8a7a5a';
  const pelt: Paint = (x, y, z, n) => (y > 1.12 && Math.abs(x) < 0.09 ? shag(D)(x, y, z, n) : shag(F)(x, y, z, n));
  k.part(h.body, [0, 0, 0], (v) => {
    v.capsule([0, 0.92, 0.34], [0, 0.9, -0.38], 0.27, 0.25, pelt);
    for (const sd of [1, -1]) for (let i = 0; i < 8; i++) v.capsule([sd * 0.22, 0.8, 0.44 - i * 0.12], [sd * 0.23, 0.5 - (i % 3) * 0.05, 0.44 - i * 0.12], 0.06, 0.03, shag(F)); // the skirt
    v.capsule([0, 1.06, -0.58], [0, 1.2, -0.68], 0.045, 0.03, shag(D));
  });
  const head = joint(h.body, [0, 1.12, 0.52]);
  k.part(head, [0, 0, 0], (v) => {
    v.capsule([0, -0.12, -0.1], [0, 0.2, 0.08], 0.14, 0.11, shag(F));
    v.capsule([0, 0.26, 0.06], [0, 0.14, 0.36], 0.12, 0.075, (x, y, z, n) => (Math.abs(x) < 0.04 ? shag(D) : coat(F, 9))(x, y, z, n));
    v.box([-0.045, 0.1, 0.4], [0.045, 0.16, 0.44], flat('#2a2018', 0.05));
    for (let i = -1; i <= 1; i++) v.capsule([i * 0.03, 0.06, 0.3], [i * 0.03, -0.18 - (i === 0 ? 0.06 : 0), 0.28], 0.035, 0.018, shag(F)); // the beard
    for (const sd of [1, -1]) {
      v.capsule([sd * 0.11, 0.26, 0.04], [sd * 0.27, 0.2, 0.02], 0.045, 0.03, shag(F));
      const arc: [number, number, number][] = [[0.07, 0.34, 0.06], [0.12, 0.58, -0.02], [0.2, 0.7, -0.2], [0.28, 0.66, -0.4], [0.34, 0.52, -0.52]];
      for (let i = 0; i < 4; i++) v.capsule([sd * arc[i][0], arc[i][1], arc[i][2]], [sd * arc[i + 1][0], arc[i + 1][1], arc[i + 1][2]], 0.075 - i * 0.014, 0.061 - i * 0.012, (x, y, z, n) => shade(H, (Math.floor((y - z) * 22) % 2 ? 0.8 : 1) + n * 0.08));
    }
  });
  eyes(head, 0.1, 0.24, 0.2, '#d8b040', 0.04, 0.8);
  h.head = head;
  for (const [x, z] of [[0.16, 0.34], [-0.16, 0.34], [0.16, -0.36], [-0.16, -0.36]] as const) {
    const leg = joint(h.body, [x, 0.72, z]);
    k.part(leg, [0, 0, 0], (v) => {
      v.capsule([0, 0.04, 0], [0, -0.34, 0], 0.085, 0.055, shag(F));
      v.capsule([0, -0.34, 0], [0, -0.64, 0.01], 0.045, 0.042, coat(D, 9));
      v.box([-0.05, -0.72, -0.05], [0.05, -0.64, 0.06], flat('#1a1610'));
    });
    h.legs.push(leg);
  }
}

/**
 * A great whale, blunt-headed, eleven old harpoons in her back: the head a third of the length, a long narrow jaw under it, flippers
 * for arms, and the flukes on a joint of their own. a = hide, b = belly and scars, c = weed on the barnacles.
 */
export function whale(h: VoxCreatureHost, k: Kit, pal: VoxCreaturePal, scale: number): void {
  h.body.scale.setScalar(scale);
  h.plateHeight = 1.5 * scale;
  const A = pal.a ?? '#e4e6e2', S = pal.b ?? '#b8bcb8', C = pal.c ?? '#6a7a5a', iron = '#5a3a28', ash = '#8a6a44';
  const hide: Paint = (x, y, z, n) => (n < 0.05 ? shade(C, 0.9 + n) : Math.floor(z * 15 + y * 9) % 11 === 0 && n < 0.6 ? shade(S, 0.84) : shade(A, 0.92 + n * 0.09 - (y < 0.28 ? 0.1 : 0)));
  k.part(h.body, [0, 0, 0], (v) => {
    v.capsule([0, 0.6, 0.42], [0, 0.58, -0.52], 0.45, 0.34, hide);
    v.ellipsoid([0, 0.92, -0.5], [0.09, 0.1, 0.16], hide);                                        // the hump, for want of a fin
    for (let i = 0; i < 3; i++) v.ellipsoid([0, 0.88 - i * 0.04, -0.68 - i * 0.12], [0.06, 0.05, 0.05], hide);
    // eleven irons, every one with a yard of ash still on it
    for (let i = 0; i < 11; i++) {
      const sd = i % 2 ? 1 : -1, z = 0.6 - i * 0.115, x = sd * (0.1 + (i % 4) * 0.075), y = 0.98 - Math.abs(x) * 0.55;
      v.capsule([x, y - 0.04, z], [x * 1.4, y + 0.12, z - 0.05], 0.032, 0.03, flat(iron));
      if (i % 3) v.capsule([x * 1.4, y + 0.12, z - 0.05], [x * 1.9, y + 0.26 + (i % 2) * 0.06, z - 0.13], 0.036, 0.034, flat(ash));
    }
  });
  const head = joint(h.body, [0, 0.6, 0.72]);
  k.part(head, [0, 0, 0], (v) => {
    v.capsule([0, 0.06, 0], [0, 0.1, 0.78], 0.42, 0.33, (x, y, z, n) => (y < -0.18 ? shade(S, 0.95 + n * 0.06) : hide(x, y + 0.6, z + 0.72, n)));
    v.box([-0.27, -0.16, 0.5], [0.27, 0.34, 1.12], (x, y, z, n) => hide(x, y + 0.6, z + 0.72, n)); // the great blunt brow
    for (const [x, y, z] of [[0.2, 0.36, 0.7], [-0.24, 0.3, 0.9], [0.28, 0.1, 1.0], [-0.12, 0.4, 0.4]] as const) v.ellipsoid([x, y, z], [0.055, 0.04, 0.055], flat(C, 0.3));
  });
  eyes(head, 0.4, -0.06, 0.12, '#1a2024', 0.05, 1.4);
  const jaw = joint(head, [0, -0.24, 0.12]);
  k.part(jaw, [0, 0, 0], (v) => {
    v.capsule([0, 0, 0], [0, 0, 0.8], 0.12, 0.075, flat(S, 0.1));
    for (let i = 0; i < 8; i++) for (const sd of [1, -1]) v.cone([sd * 0.06, 0.03, 0.16 + i * 0.085], [sd * 0.065, 0.12, 0.16 + i * 0.085], 0.022, flat('#f0e8d0'));
  });
  h.head = head; h.jaw = jaw;
  for (const sd of [1, -1]) {
    const fin = joint(h.body, [sd * 0.4, 0.42, 0.42]);
    k.part(fin, [0, 0, 0], (v) => { v.ellipsoid([sd * 0.2, -0.04, -0.1], [0.24, 0.05, 0.15], hide); v.ellipsoid([sd * 0.36, -0.07, -0.18], [0.13, 0.04, 0.11], hide); });
    h.legs.push(fin);
  }
  const tail = joint(h.body, [0, 0.58, -0.72]);
  k.part(tail, [0, 0, 0], (v) => {
    v.capsule([0, 0, 0.06], [0, 0.03, -0.84], 0.31, 0.1, hide);
    for (const sd of [1, -1]) { v.tri([0, 0.04, -0.74], [0, 0.04, -0.98], [sd * 0.72, 0.04, -1.16], 0.08, hide); v.tri([sd * 0.3, 0.04, -0.86], [0, 0.04, -0.98], [sd * 0.5, 0.04, -1.16], 0.07, hide); }
  });
  h.tail = tail;
}
