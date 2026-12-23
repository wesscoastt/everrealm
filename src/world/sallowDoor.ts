import { B } from './blocks';
import { hash2 } from './noise';

// THE DOOR TREES (Act VII, The Sallow Wood: data/content/actSevenE.ts). Where the west road out of Ambry goes into the
// Sallow Wood, two great willows stand either side of it and have grown their limbs together over it, braided, into an
// arch: the Door. Nobody comes into the wood past it who isn't spoken for. Beside the road, south of the Door, is the
// ring where the Sallows sit to hear who speaks for a stranger: seats grown from roots round a stump, lantern caps
// glowing at its edge, moss underfoot. Up in the north tree, a platform the rangers keep, a lean-to on it and a rope
// down. The words on the south tree, cut at eye height facing the road, say what the Door is for.
//
// Everything is placed along the road and across it: `a` runs west along the road into the wood, `c` across it, the
// north-east side positive.

/** Where the road passes under the Door, and the ground the clearing is levelled to (a stand height). */
export const DOOR = { x: -300, z: 7200, y: 29 };
const U = { x: -0.8944, z: -0.4472 }, V = { x: 0.4472, z: -0.8944 };
/** A point `a` along the road (west, into the wood) and `c` across it (north-east), from the Door. */
export const doorAt = (a: number, c: number) => ({ x: DOOR.x + U.x * a + V.x * c, z: DOOR.z + U.z * a + V.z * c });
const local = (x: number, z: number) => { const dx = x - DOOR.x, dz = z - DOOR.z; return { a: dx * U.x + dz * U.z, c: dx * V.x + dz * V.z }; };

/** The two trees, either side of the road. */
export const TRUNK_N = doorAt(0, 9), TRUNK_S = doorAt(0, -9);
const TR = 3.3, H = 26, LEAN = 3.5;
/** The ring where the Sallows sit, south of the Door. */
export const MOOT = doorAt(5, -24);
const MR = 7;
/** The rangers' platform round the north tree, and its floor. */
export const LODGE = { ...TRUNK_N, y: DOOR.y + 10 };
/** Where Wend waits when she isn't with you, inside the Door on the south side of the road, and the way she faces. */
export const WEND_HOME: [number, number] = [doorAt(7, -5).x, doorAt(7, -5).z], WEND_FACE: [number, number] = [doorAt(-20, -2).x, doorAt(-20, -2).z];
/** Where you stand to read the words cut in the south tree, at eye height on its face toward the road and the east. */
export const WORDS = doorAt(-4.6, -4.2);
/** The levelled ground: the Door, the ring and the way between. */
export const DOOR_FLAT = { ...doorAt(2, -9), r0: 26, r1: 38 };

/** Every block of the Door Trees and the ring; props through `prop`. */
export function buildSallowDoor(
  set: (x: number, y: number, z: number, b: number) => void,
  prop: (p: { t: 'glow' | 'motes' | 'rope'; x: number; y: number; z: number; r?: number; h?: number; len?: number; color?: string; lit?: boolean; ry?: number }) => void,
): void {
  const F = DOOR.y, X0 = Math.floor(DOOR.x - 46), X1 = Math.ceil(DOOR.x + 46), Z0 = Math.floor(DOOR.z - 46), Z1 = Math.ceil(DOOR.z + 46);
  const leaves = new Map<number, number>(); // column -> lowest leaf, for the hanging strands
  const key = (x: number, z: number) => (x - X0) * 4096 + (z - Z0);
  const leaf = (x: number, y: number, z: number) => { set(x, y, z, B.WillowLeaves); const k = key(x, z), lo = leaves.get(k); if (lo === undefined || y < lo) leaves.set(k, y); };

  // ---- The ground: moss and leaf mould through the clearing, a worn way from the road into the ring, the air cleared
  for (let z = Z0; z <= Z1; z++) for (let x = X0; x <= X1; x++) {
    const { a, c } = local(x + 0.5, z + 0.5), m = Math.hypot(x + 0.5 - MOOT.x, z + 0.5 - MOOT.z);
    const inClear = m < MR + 6 || (Math.abs(c) < 14 && Math.abs(a) < 14) || (c < -4 && c > -18 && Math.abs(a - 2.5 + (c + 4) * 0.18) < 2.6);
    if (!inClear) continue;
    for (let y = F; y < F + 8; y++) set(x, y, z, B.Air);
    if (Math.abs(c) < 3.2) continue; // the road keeps its own surface
    const h = hash2(x, z, 6011);
    const way = c < -4 && c > -18 && Math.abs(a - 2.5 + (c + 4) * 0.18) < 1.4;
    set(x, F - 1, z, way ? (h < 0.5 ? B.Path : B.Loam) : m < MR - 1.5 ? (h < 0.3 ? B.MossyCobble : B.Grass) : h < 0.12 ? B.FlowerGrass : h < 0.3 ? B.Loam : B.Grass);
    set(x, F - 2, z, B.Dirt);
  }

  // ---- The trees: trunks flaring into roots at the foot, leaning in toward each other over the road
  const trunk = (T: { x: number; z: number }, side: 1 | -1) => {
    for (let y = F - 3; y < F + H; y++) {
      const k = (y - F) / H, lean = LEAN * Math.max(0, k) ** 2, flare = y < F + 3 ? (F + 3 - y) * 0.75 : 0, r = TR + flare - Math.max(0, k - 0.8) * 2;
      const cx = T.x - V.x * side * lean, cz = T.z - V.z * side * lean, R = Math.ceil(r + 1);
      for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) {
        const d = Math.hypot(dx + 0.5 - (cx - Math.floor(cx)), dz + 0.5 - (cz - Math.floor(cz)));
        if (d > r + (hash2(dx * 7 + y, dz * 5, 6012) - 0.5) * 0.5) continue;
        const x = Math.floor(cx) + dx, z = Math.floor(cz) + dz, { a, c } = local(x + 0.5, z + 0.5);
        // the words: on the south tree's face toward the road, coming from the east
        const words = side === -1 && y >= F + 1 && y <= F + 4 && c > -7.2 && a < -0.4 && a > -4.6;
        set(x, y, z, words ? B.CarvedBark : B.WillowBark);
      }
    }
    // Roots: out from the foot, never across the road
    for (let r = 0; r < 7; r++) {
      const ang = (r / 7) * Math.PI * 2 + hash2(r, side, 6013) * 0.6, ox = Math.cos(ang), oz = Math.sin(ang), len = 4 + Math.floor(hash2(r, side, 6014) * 4);
      for (let s = 1; s <= len; s++) {
        const x = Math.floor(T.x + ox * (TR + s)), z = Math.floor(T.z + oz * (TR + s));
        if (Math.abs(local(x + 0.5, z + 0.5).c) < 4.2) break;
        const top = Math.max(-1, 2 - Math.floor(s * 0.6));
        for (let y = F - 2; y <= F + top - 1; y++) set(x, y, z, B.WillowBark);
      }
    }
  };
  trunk(TRUNK_N, 1); trunk(TRUNK_S, -1);

  // ---- The Door: a limb from each tree, braided round the other over the road, and smaller ones up into the crowns
  const tube = (x: number, y: number, z: number, r: number) => {
    const R = Math.ceil(r);
    for (let dy = -R; dy <= R; dy++) for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) if (dx * dx + dy * dy + dz * dz <= r * r + 0.3) set(Math.floor(x + dx), Math.floor(y + dy), Math.floor(z + dz), B.WillowBark);
  };
  // (two strands half a turn apart round the same line, from trunk to trunk, so they wind about each other)
  const span = 7.5;
  for (let t = 0; t <= 1; t += 0.008) for (const strand of [0, 1]) {
    const ph = t * Math.PI * 5 + strand * Math.PI, y = F + 15 + 6 * Math.sin(Math.PI * t);
    const p = doorAt(Math.cos(ph) * 1.7, span * (1 - 2 * t));
    tube(p.x, y + Math.sin(ph) * 1.5, p.z, 1.15 - Math.sin(Math.PI * t) * 0.2);
  }
  // limbs reaching up and out into the crowns
  for (const [T, side] of [[TRUNK_N, 1], [TRUNK_S, -1]] as const) for (let l = 0; l < 5; l++) {
    const ang = (l / 5) * Math.PI * 2 + 0.4, from = F + 13 + l * 2, len = 6 + (l % 3) * 2;
    for (let s = 0; s <= len; s++) {
      const x = T.x - V.x * side * LEAN * 0.6 + Math.cos(ang) * (2 + s), z = T.z - V.z * side * LEAN * 0.6 + Math.sin(ang) * (2 + s);
      tube(x, from + s * 0.7, z, 0.7);
    }
  }

  // ---- The crowns: broad and low, one over each tree and one over the Door, leaf hanging in long strands under them
  const crown = (cx: number, cy: number, cz: number, rh: number, rv: number, seed: number) => {
    const R = Math.ceil(rh);
    for (let dy = -Math.ceil(rv); dy <= Math.ceil(rv); dy++) for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) {
      const d = (dx * dx + dz * dz) / (rh * rh) + (dy * dy) / (rv * rv);
      if (d < 1 + (hash2(dx * 3 + dy, dz * 7 + seed, 6015) - 0.5) * 0.3) leaf(Math.floor(cx) + dx, Math.floor(cy) + dy, Math.floor(cz) + dz);
    }
  };
  const cN = doorAt(0, 9 - LEAN), cS = doorAt(0, -9 + LEAN), cM = doorAt(0, 0);
  crown(cN.x, F + 27, cN.z, 11, 5, 1); crown(cS.x, F + 27, cS.z, 11, 5, 2); crown(cM.x, F + 30, cM.z, 8, 4, 3);
  for (const [k, low] of leaves) {
    const x = Math.floor(k / 4096) + X0, z = (k % 4096) + Z0, h = hash2(x, z, 6016);
    if (h < 0.35) continue;
    const { c } = local(x + 0.5, z + 0.5), m = Math.hypot(x + 0.5 - MOOT.x, z + 0.5 - MOOT.z);
    // long over the open ground, short over the road (a rider's head clears it) and over the way into the ring
    const len = Math.abs(c) < 4.5 ? Math.min(4, Math.floor(h * 8)) : 3 + Math.floor(h * 14), floor = Math.abs(c) < 4.5 ? F + 6 : m < MR + 2 ? F + 5 : F + 2;
    for (let y = low - 1; y >= Math.max(floor, low - len); y--) set(x, y, z, B.WillowLeaves);
  }

  // ---- The rangers' platform round the north tree: planks on bearers, a rim, a lean-to against the trunk, a rope down
  const LY = LODGE.y;
  for (let dz = -8; dz <= 8; dz++) for (let dx = -8; dx <= 8; dx++) {
    const d = Math.hypot(dx, dz), x = Math.floor(LODGE.x) + dx, z = Math.floor(LODGE.z) + dz;
    if (d < TR + 0.6 || d > 7.2) continue;
    set(x, LY - 1, z, d > 6.4 ? B.DarkPlanks : B.Planks);
    for (let y = LY; y < LY + 4; y++) set(x, y, z, B.Air);
    if (d > 6.4 && (Math.round(Math.atan2(dz, dx) * 6) % 3 !== 0)) set(x, LY, z, B.DarkPlanks); // the rim, open here and there
    if (d < 4.2) set(x, LY - 2, z, B.WillowBark); // bearers into the trunk
  }
  // the lean-to: thatch on two posts against the trunk's far side from the road
  for (let s = -2; s <= 2; s++) for (let k = 0; k < 3; k++) {
    const p = { x: LODGE.x + V.x * (TR + 1 + k) + U.x * s, z: LODGE.z + V.z * (TR + 1 + k) + U.z * s };
    set(Math.floor(p.x), LY + 3 - k, Math.floor(p.z), B.Thatch);
    if (k === 2 && Math.abs(s) === 2) for (let y = LY; y < LY + 1; y++) set(Math.floor(p.x), y, Math.floor(p.z), B.Timber);
  }
  const rope = doorAt(-4, 9 - 5.2);
  prop({ t: 'rope', x: rope.x, y: LY + 1, z: rope.z, ry: 0, len: 1, h: LY - F + 1, r: 0.12 });
  prop({ t: 'glow', x: LODGE.x + V.x * (TR + 2), y: LY + 2, z: LODGE.z + V.z * (TR + 2), r: 6, color: '#ffc870', lit: true });

  // ---- The ring: seats grown from roots round a stump, gaps toward the road and the wood, lantern caps at its edge
  for (let dz = -MR - 2; dz <= MR + 2; dz++) for (let dx = -MR - 2; dx <= MR + 2; dx++) {
    const x = Math.floor(MOOT.x) + dx, z = Math.floor(MOOT.z) + dz, d = Math.hypot(x + 0.5 - MOOT.x, z + 0.5 - MOOT.z);
    const ang = Math.atan2(z + 0.5 - MOOT.z, x + 0.5 - MOOT.x), gap = Math.abs(Math.sin(ang * 2 + 2.214)) < 0.3; // (one of the four faces the road)
    if (d > MR - 0.5 && d < MR + 0.6 && !gap) set(x, F, z, B.WillowBark);
    if (d < 1.7) set(x, F, z, B.WillowBark);
    if (d < 1.1) set(x, F + 1, z, B.CarvedBark);
  }
  for (let k = 0; k < 7; k++) {
    const ang = (k / 7) * Math.PI * 2 + 0.2, r = MR + 2.6, x = Math.floor(MOOT.x + Math.cos(ang) * r), z = Math.floor(MOOT.z + Math.sin(ang) * r), h = 2 + (k % 3);
    for (let y = F; y < F + h; y++) set(x, y, z, B.MushStem);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (h > 2 || Math.abs(dx) + Math.abs(dz) < 2) set(x + dx, F + h, z + dz, B.CapGlow);
    prop({ t: 'glow', x: x + 0.5, y: F + h, z: z + 0.5, r: 5, color: '#a8ff9a', lit: true });
  }
  prop({ t: 'motes', x: MOOT.x, y: F + 1, z: MOOT.z, r: MR + 3, h: 5, color: '#c8ff9a' });
  prop({ t: 'motes', x: DOOR.x, y: F + 3, z: DOOR.z, r: 9, h: 8, color: '#c8ff9a' });
}
