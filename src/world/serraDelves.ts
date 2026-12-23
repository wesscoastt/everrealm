import { B } from './blocks';
import { caveKit, type CaveTheme } from './caves';
import { hash2 } from './noise';
import type { PropDesc, PropType, Site } from './sites';

// SERRA'S DELVES (docs/CONTINENT3.md "Dungeons, delves and bosses"): twelve holes in the ground, one or two to a region, each
// dug by different people for a different reason and none of them laid out like another. All are for one player or a few.
// Each has a way in you can see from the road, a room that has to be got through (data/serraDelves.ts SERRA_DELVE_ROOMS),
// a champion past it (SERRA_CHAMPIONS), and a chest behind the champion.
//
// Every builder works in its own frame: (0, 0) is the site's middle on the surface, x runs east and z south, and the floor
// everything below stands on is `depth` under the ground.

interface Setter { set(x: number, y: number, z: number, id: number): void }
type Mob = [number, number, string];

/** Where they are, and how much of the ground round the way in is laid level. */
export const SERRA_DELVES: { id: string; name: string; x: number; z: number; r0: number; r1: number; h: number }[] = [
  { id: 'delve-ninefathom', name: 'Nine Fathom Pit', x: 180, z: 5310, r0: 13, r1: 24, h: 28 },
  { id: 'delve-herring', name: 'The Herring Cellars', x: 2570, z: 5200, r0: 14, r1: 26, h: 28 },
  { id: 'delve-wethollow', name: 'The Wet Hollow', x: -920, z: 6470, r0: 12, r1: 24, h: 25 },
  { id: 'delve-sawyers', name: 'Sawyers’ Drift', x: -660, z: 7850, r0: 17, r1: 28, h: 25 },
  { id: 'delve-longcellar', name: 'The Long Cellar', x: 1770, z: 7710, r0: 15, r1: 26, h: 23 },
  { id: 'delve-tombs', name: 'The Street of Tombs', x: 1480, z: 8170, r0: 16, r1: 27, h: 25 },
  { id: 'delve-steps', name: 'The Well of Steps', x: 2480, z: 5995, r0: 18, r1: 28, h: 30 },
  { id: 'delve-painted', name: 'The Painted Cave', x: 2870, z: 6806, r0: 13, r1: 24, h: 29 },
  { id: 'delve-boiling', name: 'The Boiling House', x: 30, z: 9110, r0: 17, r1: 28, h: 19 },
  { id: 'delve-teahole', name: 'The Tea Hole', x: 2560, z: 8810, r0: 21, r1: 32, h: 19 },
  { id: 'delve-boring', name: 'Number Two Boring', x: 2230, z: 9510, r0: 17, r1: 28, h: 19 },
  { id: 'delve-glass', name: 'The Glass Throat', x: 300, z: 10500, r0: 13, r1: 24, h: 25 },
];

/** The tools every one of them is dug with. */
function dig(O: Setter, s: Site, G: number, depth: number) {
  const X = Math.round(s.x), Z = Math.round(s.z), F = G - depth;
  const k = caveKit(O, s.props, X, Z, F);
  const put = (x: number, y: number, z: number, b: number) => O.set(X + x, y, Z + z, b);
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, b: number) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) put(x, y, z, b); };
  const P = (t: PropType, x: number, y: number, z: number, extra: Partial<PropDesc> = {}) => { s.props.push({ t, x: X + x + 0.5, y, z: Z + z + 0.5, ...extra } as PropDesc); };
  const furn = (item: string, x: number, z: number, ry = 0, y = F) => P('furn', x, y, z, { item, ry } as Partial<PropDesc>);
  /** Air cut by hand, that the caves' painter leaves alone. */
  const air = (x: number, y: number, z: number) => { put(x, y, z, B.Air); k.keep(X + x, y, Z + z); };
  /** A stair, three wide, down from the ground at (x, z) the way (dx, dz) goes, a step a block. */
  const stairs: (() => void)[] = [];
  const stair = (x: number, z: number, dx: number, dz: number, n: number, wall: number, tread: number) => {
    const lay = () => { for (let i = 0; i < n; i++) {
      const top = G - 1 - i;
      for (let q = -2; q <= 2; q++) {
        const cx = x + dx * i + (dx ? 0 : q), cz = z + dz * i + (dz ? 0 : q), side = Math.abs(q) === 2;
        for (let y = top - 2; y < top + 5; y++) {
          if (y < top) put(cx, y, cz, side ? wall : tread);
          else if (!side) air(cx, y, cz);
          else if (y < G) put(cx, y, cz, wall);
        }
        if (top + 5 < G) put(cx, top + 5, cz, wall);
      }
    } };
    lay(); stairs.push(lay);
    for (let i = 0; i < n; i++) {
      const top = G - 1 - i;
      if (i % 5 === 3) P('glow', x + dx * i, top + 2, z + dz * i, { r: 5, color: '#ffc880', lit: true });
    }
  };
  // (the caves are cut last, and would take the bottom of the stair with them: it's laid again after)
  const cut = k.finish;
  k.finish = (opt) => { cut(opt); for (const lay of stairs) lay(); };
  /** The things that make it a delve: who lives there, the champion, the chest and the way back up. */
  const done = (mobs: Mob[], boss: Mob, chest: [number, number, number], door: [number, number], pots: [number, number][]) => {
    const f = (x: number, z: number) => k.floorAt(x, z) ?? F;
    s.act = {
      kind: 'delve', spawns: mobs.map(([x, z, t]) => [X + x + 0.5, f(x, z), Z + z + 0.5, t] as [number, number, number, string]),
      boss: [X + boss[0] + 0.5, f(boss[0], boss[1]), Z + boss[1] + 0.5, boss[2]], chest: [X + chest[0] + 0.5, f(chest[0], chest[1]), Z + chest[1] + 0.5], door: [X + door[0] + 0.5, G, Z + door[1] + 0.5],
    };
    furn('chest', chest[0], chest[1], chest[2]);
    pots.forEach(([x, z], i) => { if (k.isOpen(X + x, f(x, z), Z + z)) k.smash(x, z, i % 4 === 3 ? 'barrel' : 'pot', x + z); });
    (s.breakables ??= []).push(...k.breakables);
    s.zones ??= k.zones;
  };
  const sign = (x: number, z: number, ry: number, text = s.name) => P('sign', x, G, z, { ry, text });
  return { k, F, X, Z, put, box, P, furn, air, stair, done, sign, open: (x: number, z: number, y = F) => k.isOpen(X + x, y, Z + z) };
}

const BUILD: Record<string, (O: Setter, s: Site, G: number) => void> = {
  /**
   * NINE FATHOM PIT (the Shingle Coast): a flint mine, older than anybody's word for iron. One round shaft down through the chalk with a
   * ledge cut round the wall of it, and the galleries running off the bottom under the seams.
   */
  'delve-ninefathom': (O, s, G) => {
    const D = 16, { k, F, X, Z, put, P, furn, air, done, sign, open } = dig(O, s, G, D);
    const CHALK: CaveTheme = { wall: B.Limestone, wall2: B.Lime, band: B.Blackstone, floor: B.Lime, floor2: B.Gravel, spike: B.Limestone, rubble: B.Spoil, light: '#ffe2a8' };
    // The shaft, and the ledge that goes once round it
    for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) {
      const r = Math.hypot(x, z); if (r > 8.2) continue;
      if (r > 6.7) { for (let y = F - 1; y < G; y++) put(x, y, z, (y - F) % 5 === 3 && hash2(x, z, 9501) > 0.35 ? B.Blackstone : hash2(x * 3 + y, z, 9502) > 0.8 ? B.Lime : B.Limestone); continue; }
      let a = Math.atan2(z, x); if (a < -0.05) a += Math.PI * 2;
      const t = a / (Math.PI * 2 * 0.92), ledge = r > 3.6 && t <= 1 ? G - Math.round(Math.max(0, t) * D) : F;
      for (let y = F - 1; y < G + 4; y++) y < ledge ? put(x, y, z, y === ledge - 1 ? (hash2(x, z, 9503) > 0.6 ? B.Gravel : B.Lime) : B.Limestone) : air(x, y, z);
    }
    k.tunnel([[-1, 0], [-12, 0], [-17, -3]], 4, 5, CHALK); k.chamber(-24, -4, 7, 7, 7, CHALK, { name: 'The lamp niches', pillars: [[-26, -1, 0.9]] });
    k.tunnel([[-24, 2], [-23, 12]], 4, 5, CHALK); k.chamber(-17, 19, 10, 8, 10, CHALK, { name: 'The deep seam', pillars: [[-22, 22, 1.1], [-12, 16, 1.1]] });
    k.tunnel([[0, 1], [0, 11], [4, 17]], 4, 5, CHALK); k.chamber(8, 21, 7, 6, 7, CHALK, { name: 'The knappers’ floor' });
    for (const [x, z] of [[-9, 1], [-23, -9], [-19, 1], [-23, 8], [-10, 23], [-24, 15], [1, 8], [12, 24]] as const) k.lamp(x, z);
    k.finish({ spikes: 0.02, rubble: 0.14 });
    // The knappers' floor: heaps of flint, flaked and left
    for (const [x, z] of [[6, 23], [11, 20], [9, 18]] as const) for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (open(x + dx, z + dz) && hash2(x + dx, z + dz, 9504) > 0.35) put(x + dx, F, z + dz, hash2(dx + x, dz, 9505) > 0.5 ? B.Blackstone : B.Spoil);
    P('shaft', 0, G + 2, 0, { h: D + 2, r: 4, color: '#eef6ff' }); P('motes', 0, F + 2, 0, { r: 4, h: 12, color: '#f4f0e0' }); P('glow', -17, F + 3, 19, { r: 9, color: '#ffdca0', lit: true });
    furn('candles', -21, -9); furn('candles', -29, -2);
    // Up top: a windlass nobody's turned for a while, and spoil in rings
    P('headframe', 0, G, -11, {}); sign(10, 3, Math.PI / 2, 'NINE FATHOM\nMind the edge'); P('lantern', 9, G, 1.5); P('rope', -2, G + 1, 9, { ry: 0, len: 5, h: 0.2, r: 0.2 }); P('crate', 11, G, -3, { ry: 0.4 });
    for (let i = 0; i < 70; i++) { const a = i * 2.4, r = 10 + (i % 4), x = Math.round(Math.cos(a) * r), z = Math.round(Math.sin(a) * r); if (x > 5 && Math.abs(z) < 5) continue; put(x, G - 1, z, B.Lime); if (hash2(x, z, 9506) > 0.72 && z > -8) put(x, G, z, B.Spoil); }
    void X; void Z;
    done([[-10, 0, 'quarrybat'], [-23, -6, 'fendamp'], [-27, -4, 'quarrybat'], [6, 20, 'wastehound'], [10, 22, 'wastehound'], [2, 13, 'quarrybat']], [-16, 19, 'fendamp'], [-10, 20, -Math.PI / 2], [10, 0], [[-20, -8], [-28, -7], [5, 24], [12, 19], [-22, 16], [-14, 25]]);
  },

  /**
   * THE HERRING CELLARS (the Shingle Coast): a smokehouse that burned, and three brick vaults under it that didn't. In at one end of the
   * first, out at the other end of the last, the way the barrels went.
   */
  'delve-herring': (O, s, G) => {
    const { k, F, put, box, P, furn, stair, done, sign, open } = dig(O, s, G, 13);
    const V: CaveTheme = { wall: B.RedBrick, wall2: B.RedBrick, band: B.SootStone, floor: B.BrickPave, floor2: B.SaltCrust, spike: B.RedBrick, rubble: B.SaltSacks, light: '#ffb878' };
    stair(-9, 0, 1, 0, 13, B.RedBrick, B.BrickPave);
    k.tunnel([[3, 0], [8, 0]], 4, 5, V, { mine: true, frame: B.RedBrick });
    k.tunnel([[9, -13], [9, 13]], 8, 7, V, { mine: true, frame: B.RedBrick }); k.mood(9, 0, 5, 14, { flick: 1.4 }, V.light, F, 7, 'The first vault');
    k.tunnel([[9, 11], [21, 11]], 4, 5, V, { mine: true, frame: B.RedBrick });
    k.tunnel([[21, 13], [21, -13]], 8, 7, V, { mine: true, frame: B.RedBrick }); k.mood(21, 0, 5, 14, { flick: 1.2 }, '#c8e0e8', F, 7, 'The brine vault');
    k.tunnel([[21, -11], [33, -11]], 4, 5, V, { mine: true, frame: B.RedBrick });
    k.tunnel([[33, -14], [33, 13]], 10, 8, V, { mine: true, frame: B.DarkPlanks }); k.mood(33, 0, 6, 15, { flick: 1.6 }, '#ff9a58', F, 8, 'The far vault');
    for (const [x, z] of [[7, -8], [11, 5], [15, 11], [19, 8], [23, -5], [27, -11], [31, -6], [35, 6]] as const) k.lamp(x, z);
    k.finish({ rubble: 0.05 });
    for (const z of [-7, 1, 7]) { P('barrelRack', 6, F, z, { ry: Math.PI / 2, len: 3 }); P('smokeRack', 35.4, F, z - 1, { ry: Math.PI / 2, len: 3 }); }
    // The brine vault: three sunk tanks of it, one gone pink
    for (const [z, b] of [[-6, B.Water], [0, B.RoseBrine], [6, B.Water]] as const) for (let x = 22; x <= 24; x++) for (let q = z - 1; q <= z + 1; q++) if (open(x, q)) { put(x, F - 1, q, b); put(x, F - 2, q, B.RedBrick); }
    P('desk', 18.4, F, -3, { ry: Math.PI / 2 }); furn('candles', 18.4, -4.6); P('fishBox', 30, F, -8, { ry: 0.3 }); P('fishBox', 30.4, F, 9, { ry: 1.2 }); P('glow', 33, F + 2, 8, { r: 7, color: '#ff8a48', lit: true }); P('smoke', 33, F, 11);
    // The smokehouse: three walls and a chimney, black inside
    for (let x = -12; x <= 6; x++) for (const z of [-5, 5]) { const h = 2 + Math.round(hash2(x, z, 9511) * 3 + (x < -6 ? 1 : 0)); for (let y = 0; y < h; y++) put(x, G + y, z, hash2(x, y + z, 9512) > 0.55 ? B.SootStone : B.RedBrick); }
    for (let z = -4; z <= 4; z++) { const h = Math.abs(z) < 2 ? 0 : 3; for (let y = 0; y < h; y++) put(-12, G + y, z, B.SootStone); for (let y = 0; y < 3 + (z & 1); y++) put(6, G + y, z, B.RedBrick); }
    box(4, 5, G, G + 8, -4, -3, B.RedBrick); box(-11, 5, G - 1, G - 1, 3, 4, B.SootStone); box(-11, 5, G - 1, G - 1, -4, -3, B.SootStone);
    P('smokeRack', 0, G, 4, { ry: 0, len: 4 }); P('barrel', -14, G, -3); P('barrel', -14, G, -4.1); sign(-14, 3, -Math.PI / 2, 'HERRING CELLARS\nBOUGHT & SMOKED'); P('lantern', -13.5, G, 2);
    done([[9, -7, 'keywrecker'], [9, 6, 'wastehound'], [10, 8, 'wastehound'], [20, 4, 'keywrecker'], [32, -8, 'keywrecker']], [33, 3, 'keywrecker'], [33, 11, Math.PI], [-14, 0], [[7, -11], [11, -11], [19, 12], [30, 5], [36, -12], [30, -3]]);
  },

  /**
   * THE WET HOLLOW (the Sallow Wood): a willow two hundred feet high came down here before the Sallows did, and what its roots
   * let go of filled up with water and bees. One ring of caves round the taproot; the bear has the middle.
   */
  'delve-wethollow': (O, s, G) => {
    const { k, F, put, P, stair, done, sign, open } = dig(O, s, G, 13);
    const R: CaveTheme = { wall: B.WillowBark, wall2: B.Loam, band: B.OakLog, floor: B.Loam, floor2: B.Mycelium, spike: B.WillowBark, rubble: B.Loam, light: '#ffc860' };
    stair(0, 6, 0, -1, 13, B.WillowBark, B.WornBough);
    k.tunnel([[0, -6], [0, -13]], 4, 5, R); k.chamber(0, -15, 7, 5, 7, R, { name: 'Under the root' });
    k.tunnel([[-6, -15], [-14, -17], [-18, -22]], 4, 5, R); k.chamber(-20, -27, 6, 7, 7, R, { name: 'The drowned side' });
    k.tunnel([[6, -15], [14, -16], [19, -21]], 4, 5, R); k.chamber(20, -26, 7, 6, 8, R, { name: 'The comb' });
    k.tunnel([[0, -19], [0, -28]], 5, 5, R); k.chamber(0, -34, 9, 7, 10, R, { name: 'The bear’s bed', pillars: [[-6, -37, 1.2], [6, -37, 1.2]] });
    k.pool(-21, -28, 3.6); k.pool(4, -13, 1.6);
    for (const [x, z] of [[-3, -10], [5, -18], [-16, -18], [-24, -24], [24, -23], [-7, -31], [7, -31]] as const) k.lamp(x, z);
    k.finish({ spikes: 0.07, rubble: 0.1 });
    // The comb: wild honey down every wall of it
    for (let x = 12; x <= 28; x++) for (let z = -34; z <= -18; z++) for (let y = 1; y < 7; y++) if (open(x, z, F + y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !open(x + a, z + b, F + y)) && hash2(x * 5 + y, z, 9521) > 0.5 && y > 1) put(x, F + y, z, B.Honeycomb);
    P('glow', 20, F + 3, -26, { r: 8, color: '#ffb840', lit: true }); P('motes', 20, F + 1, -26, { r: 5, h: 5, color: '#ffd878' }); P('falls', -20, F + 6, -33.4, { h: 6.6, len: 3, ry: 0 }); P('glow', -20, F + 1, -30, { r: 5, color: '#a8f0c0', lit: true });
    for (const [x, z, l] of [[-4, -31, 3.4], [5, -34, 4.2], [0, -37, 3], [2, -17, 2.2], [-2, -14, 2.6]] as const) P('root', x, F + (z < -24 ? 8 : 6), z, { ry: x, len: 0.6, h: l, r: 0.24 }); P('shaft', 0, F + 14, -34, { h: 14, r: 2, color: '#fff0c0' }); P('glow', 0, F + 4, -34, { r: 10, color: '#ffd890', lit: true });
    for (let y = F + 9; y < G + 1; y++) for (let x = -1; x <= 1; x++) put(x, y, -34, B.Air);
    // The stump, and the split in it you go down by
    for (let x = -9; x <= 9; x++) for (let z = -5; z <= 10; z++) { const r = Math.hypot(x, z - 2) + (hash2(x >> 1, z >> 1, 9522) - 0.5) * 1.2; if (r > 8.4 || r < 5.8 || (Math.abs(x) < 3 && z > 4)) continue; const h = 3 + Math.round(hash2(Math.round(Math.atan2(z - 2, x) * 3), 1, 9523) * 5); for (let y = -1; y < h; y++) put(x, G + y, z, B.WillowBark); }
    for (const [x, z, dx, dz] of [[9, -2, 1, -0.3], [-9, 0, -1, 0.2], [7, 9, 0.7, 0.8], [-7, 9, -0.7, 0.8]] as const) for (let i = 0; i < 6; i++) { const u = Math.round(x + dx * i), v = Math.round(z + dz * i); for (let y = -1; y < 3 - i / 2; y++) put(u, G + y, v, B.WillowBark); }
    sign(4, 12, 0); P('lantern', -3, G, 11); P('beehive', -6, G, 13, { ry: 0.4 });
    done([[-3, -15, 'leafback'], [19, -25, 'lampmoth'], [22, -28, 'lampmoth'], [17, -28, 'lampmoth'], [-17, -24, 'leafback'], [-23, -23, 'amberlynx']], [0, -34, 'amberbear'], [0, -39, 0], [0, 11], [[-5, -17], [24, -29], [-16, -30], [-8, -34], [8, -33], [4, -38]]);
  },

  /**
   * SAWYERS' DRIFT (the Sallow Wood): the Ambry Timber Company meant to drive a tunnel under the wood and fell it from below, where the
   * Sallows couldn't see. They got sixty feet. It's been growing shut since.
   */
  'delve-sawyers': (O, s, G) => {
    const { k, F, put, P, furn, stair, done, sign, open } = dig(O, s, G, 14);
    const M: CaveTheme = { wall: B.Loam, wall2: B.Dirt, band: B.WillowBark, floor: B.Gravel, floor2: B.Planks, spike: B.WillowBark, rubble: B.Timber, light: '#ffc078' };
    const H: CaveTheme = { ...M, wall: B.WillowBark, wall2: B.Loam, floor: B.Loam, floor2: B.Mycelium, light: '#b8f0a0' };
    stair(15, 0, -1, 0, 14, B.Planks, B.Planks);
    k.tunnel([[2, 0], [-20, 0]], 6, 6, M, { mine: true }); k.mood(-9, 0, 12, 4, {}, M.light, F, 6, 'The drift');
    k.tunnel([[-4, 2], [-4, 9]], 4, 5, M, { mine: true }); k.chamber(-4, 14, 8, 6, 7, M, { name: 'The Company’s store' });
    k.chamber(-28, 0, 10, 10, 11, H, { name: 'Where they stopped', pillars: [[-33, -5, 1.2], [-33, 5, 1.2]] });
    for (const [x, z] of [[0, -2], [-9, 2], [-16, -2], [-8, 17], [1, 12], [-24, -7], [-24, 7]] as const) k.lamp(x, z);
    k.finish({ spikes: 0.06, rubble: 0.08 });
    P('rails', -9, F, 0, { ry: Math.PI / 2, len: 20 } as Partial<PropDesc>); P('cart', -7, F, 15, { ry: 0.6 }); P('woodpile', -9, F, 11, { ry: 0.3, len: 3 }); P('woodpile', 1, F, 17, { ry: 1.2, len: 3 }); P('desk', -1, F, 18, { ry: Math.PI }); furn('candles', 0, 18.4); furn('bed', -10, 16, Math.PI / 2);
    // Where they stopped: the saw still in the root, and the root grown over the saw
    for (let i = 0; i < 9; i++) for (let y = 0; y < 5; y++) for (let q = -1; q <= 1; q++) if (open(-34 + i, -7 + Math.round(i * 0.3) + q, F + y) && y >= 2 - (i > 6 ? 2 : 0) && y < 5 - (i & 1)) put(-34 + i, F + y, -7 + Math.round(i * 0.3) + q, B.WillowBark);
    P('sign', -23, F, 5, { ry: -Math.PI / 2, text: 'AMBRY TIMBER CO.\nFACE OF WORK' }); for (const [x, z] of [[-30, -2], [-26, 4], [-31, 5], [-13, 1], [-17, -1]] as const) P('root', x, F + (x < -20 ? 9 : 5), z, { ry: x, len: 0.6, h: x < -20 ? 4 : 1.6, r: 0.24 }); P('glow', -28, F + 4, 0, { r: 10, color: '#a8f090', lit: true });
    // The yard: a sawpit, a saw bench, and forty trunks that never went to market
    for (let x = -10; x <= -3; x++) for (let z = 6; z <= 8; z++) for (let y = -2; y < 0; y++) put(x, G + y, z, B.Air); for (let x = -11; x <= -2; x++) { put(x, G, 5, B.Timber); put(x, G, 9, B.Timber); }
    // the adit's shed over the stair, half its roof gone, and the trunks laid in rows with the bark still on
    for (const x of [10, 13, 16]) for (const z of [-3, 3]) for (let y = 0; y < 5; y++) put(x, G + y, z, B.OakLog); for (let x = 9; x <= 17; x++) for (const z of [-3, 3]) put(x, G + 5, z, B.Timber);
    for (let x = 9; x <= 17; x++) for (let z = -4; z <= 4; z++) if (!(x > 13 && z > 0) && hash2(x, z, 9561) > 0.12) put(x, G + 6 + (Math.abs(z) < 2 ? 1 : 0), z, hash2(x, z, 9562) > 0.5 ? B.DarkPlanks : B.Planks);
    for (let x = 9; x <= 12; x++) for (let y = 0; y < 5; y++) for (const z of [-3, 3]) if (x % 3 !== 1 && hash2(x, y, 9563) > 0.25) put(x, G + y, z, B.Planks);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 3 - row; i++) for (let x = -13 + row; x <= -4; x++) put(x, G + row, -8 - i * 1 - row * 0, B.WillowBark); for (let row = 0; row < 2; row++) for (let i = 0; i < 4 - row * 2; i++) for (let x = 0; x <= 8; x++) put(x, G + row, -12 + i + row, x === 0 || x === 8 ? B.OakLog : B.WillowBark);
    for (const [x, z] of [[-15, 12], [-14, -2], [3, 13], [14, 12]] as const) for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (dx * dz === 0) put(x + dx, G, z + dz, dx || dz ? B.WillowBark : B.OakLog);
    for (let i = 0; i < 60; i++) { const x = Math.round((hash2(i, 1, 9564) - 0.5) * 30), z = Math.round((hash2(i, 2, 9564) - 0.5) * 28); if (Math.abs(z) > 3 && !(x >= -11 && x <= -2 && z >= 5 && z <= 9)) put(x, G - 1, z, hash2(i, 3, 9564) > 0.5 ? B.Path : B.Loam); }
    for (const [x, z] of [[8, 10], [10, 10]] as const) P('woodpile', x, G, z, { ry: 0.2, len: 3 }); P('headframe', 6, G, 8, {}); P('crate', 12, G, 5, { ry: 0.3 }); P('cart', -13, G, -3, { ry: 1.1 });
    sign(18, -4, Math.PI / 2, 'AMBRY TIMBER CO.\nCLOSED BY ORDER'); P('lantern', 17, G, 3);
    done([[-3, 13, 'amberlynx'], [-7, 13, 'leafback'], [-1, 15, 'leafback'], [-22, -4, 'lampmoth'], [-23, 5, 'lampmoth']], [-29, 0, 'leafback'], [-35, 1, Math.PI / 2], [17, 0], [[-10, 13], [2, 14], [-6, 19], [-26, -8], [-26, 8], [-35, -2]]);
  },

  /** THE LONG CELLAR (the Hill Country): one vault sixty yards long under a hillside of vines, a cask to every arch, and a wall halfway. */
  'delve-longcellar': (O, s, G) => {
    const { k, F, put, box, P, furn, stair, done, sign } = dig(O, s, G, 13);
    const V: CaveTheme = { wall: B.ThinBrick, wall2: B.Sandstone, band: B.ThinBrick, floor: B.Flagstone, floor2: B.Gravel, spike: B.ThinBrick, rubble: B.ThinBrick, light: '#ffcf88' };
    stair(0, -12, 0, 1, 13, B.Sandstone, B.Flagstone);
    k.tunnel([[0, 0], [0, 4]], 4, 5, V, { mine: true, frame: B.Sandstone });
    k.tunnel([[-30, 7], [30, 7]], 10, 9, V, { mine: true, frame: B.ThinBrick });
    k.mood(-15, 7, 16, 6, {}, V.light, F, 9, 'The young wine'); k.mood(20, 7, 12, 6, { flick: 1.3 }, '#ff9a70', F, 9, 'The old wine');
    k.tunnel([[-20, 11], [-20, 17]], 4, 5, V); k.chamber(-20, 21, 7, 5, 6, V, { round: true, name: 'The tasting room' });
    for (const [x, z] of [[-26, 3], [-18, 11], [-10, 3], [-3, 11], [5, 3], [14, 11], [22, 3], [28, 10], [-24, 23]] as const) k.lamp(x, z);
    k.finish({ rubble: 0.02 });
    for (let x = -27; x <= 27; x += 6) { if (Math.abs(x) > 2) P('barrelRack', x, F, 3.4, { ry: 0, len: 3 }); if (x !== -21) P('barrelRack', x, F, 10.8, { ry: Math.PI, len: 3 }); }
    furn('table', -20, 21); for (const [x, z] of [[-21.6, 21], [-18.4, 21], [-20, 22.6]] as const) furn('stool', x, z); furn('candles', -20, 20.4); furn('rug', 21, 7); P('desk', 26, F, 9, { ry: -Math.PI / 2 }); furn('lamp', 20, 7, 0, F + 7.5); P('glow', 20, F + 4, 7, { r: 9, color: '#ffb070', lit: true });
    // The press-house, and its vines
    for (let x = -5; x <= 5; x++) for (let z = -15; z <= -8; z++) { const edge = Math.abs(x) === 5 || z === -15; if (Math.abs(x) > 2 || z < -12) put(x, G - 1, z, B.Flagstone); if (edge && !(z === -15 && Math.abs(x) < 2)) for (let y = 0; y < 4; y++) put(x, G + y, z, y === 3 ? B.CarvedStone : B.OchrePlaster); }
    for (let x = -4; x <= 4; x++) for (const z of [-14, -13]) put(x, G - 1, z, B.Flagstone); for (let x = -6; x <= 6; x++) for (let z = -16; z <= -8; z++) put(x, G + 4 + (3 - Math.min(3, Math.abs(x) >> 1)), z, B.RedBrick), Math.abs(x) >> 1 < 3 && (z === -16 || z === -8) && box(x, x, G + 4, G + 6 - (Math.abs(x) >> 1), z, z, B.OchrePlaster);
    P('winePress', 9, G, -10, { ry: 0.3 }); P('cart', -9, G, -11, { ry: 1.4 }); for (const z of [-3, 1, 5, 9]) for (const x of [-8, 8]) P('vineRow', x, G, z, { ry: 0, len: 9, tint: 1 }); P('lantern', 3, G, -17.5); sign(-4, -18, Math.PI, 'THE LONG CELLAR\nTasting by arrangement');
    done([[-14, 7, 'blackrunner'], [-8, 6, 'terracejackal'], [-25, 7, 'quarrybeetle'], [-22, 8, 'quarrybeetle'], [-18, 20, 'blackrunner'], [15, 6, 'blackrunner']], [21, 7, 'blackrunner'], [28, 7, -Math.PI / 2], [0, -18], [[-28, 10], [-12, 4], [-24, 19], [-16, 24], [12, 10], [17, 4], [25, 4]]);
  },

  /**
   * THE STREET OF TOMBS (the Hill Country): Verrum buried its dead along the road out, the way it did everything: in order, with receipts.
   * Two chapels, a passage lined with shelves of people, and the Paymaster's round room at the end.
   */
  'delve-tombs': (O, s, G) => {
    const { k, F, X, Z, put, box, P, furn, stair, done, sign, open } = dig(O, s, G, 14);
    const C: CaveTheme = { wall: B.ThinBrick, wall2: B.Travertine, band: B.ThinBrick, floor: B.Travertine, floor2: B.Gravel, spike: B.ThinBrick, rubble: B.Travertine, light: '#ffd8a0' };
    const M: CaveTheme = { ...C, wall: B.Marble, wall2: B.Travertine, floor: B.Mosaic, floor2: B.Travertine, light: '#c8dcff' };
    stair(0, 7, 0, -1, 14, B.Travertine, B.Travertine);
    k.tunnel([[-22, -10], [22, -10]], 5, 6, C, { mine: true, frame: B.Travertine }); k.mood(0, -10, 14, 4, {}, C.light, F, 6, 'The passage');
    for (const sd of [-1, 1]) k.chamber(sd * 24, -10, 7, 7, 8, C, { round: true, name: sd < 0 ? 'The west chapel' : 'The east chapel' });
    k.tunnel([[0, -9], [0, -19]], 5, 6, C, { mine: true, frame: B.Marble }); k.chamber(0, -27, 10, 9, 12, M, { round: true, name: 'The Paymaster’s room' });
    for (const [x, z] of [[-6, -8], [8, -12], [-24, -5], [24, -5], [-18, -11], [18, -9], [-6, -21], [6, -21]] as const) k.lamp(x, z);
    k.finish({ rubble: 0.05 });
    // Shelves of people down both sides of the passage, three high, most of them sealed
    for (let x = -18; x <= 18; x += 2) for (const [z, d] of [[-13, -1], [-7, 1]] as const) { if (Math.abs(x) < 4 || open(x, z)) continue; for (const y of [0, 2, 4]) { const shut = hash2(x, y + z, 9531) > 0.4; put(x, F + y, z, shut ? B.LotStone : B.Air); if (!shut) { put(x, F + y, z + d, B.Blackstone); put(x, F + y - 1, z, B.Travertine); if (y === 2) P('glow', x, F + 2.4, z, { r: 2, color: '#ffc070', lit: true }); } } }
    for (const [x, z] of [[-26, -13], [-26, -7], [26, -13], [26, -7]] as const) if (open(x, z)) { put(x, F, z, B.Marble); if (open(x, z, F + 1)) put(x, F + 1, z, B.CarvedStone); }
    // The Paymaster: a table of marble with the coin still in piles, and eight columns
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4, x = Math.round(Math.cos(a) * 7.6), z = -27 + Math.round(Math.sin(a) * 6.8); for (let y = F; y < F + 7; y++) if (open(x, z, y)) put(x, y, z, B.Fluted); }
    P('desk', 0, F, -31, {}); furn('strongbox', -3, -33); furn('strongbox', 3, -33); furn('candles', 1.4, -31); P('shaft', 0, F + 16, -27, { h: 16, r: 2.4, color: '#e8f0ff' }); for (let y = F + 10; y <= G; y++) for (let x = -1; x <= 1; x++) for (let z = -28; z <= -26; z++) put(x, y, z, B.Air); for (let x = -2; x <= 2; x++) for (let z = -29; z <= -25; z++) if (Math.abs(x) === 2 || Math.abs(z + 27) === 2) box(x, x, G - 1, G, z, z, B.Travertine);
    // The street: tombs either side of a strip of paving, like houses, with names over the doors
    for (let z = -14; z <= 15; z++) for (let x = -4; x <= 4; x++) if (!(Math.abs(x) < 3 && z <= 8 && z > 1)) put(x, G - 1, z, hash2(x, z, 9532) > 0.8 ? B.Gravel : B.Travertine);
    for (const [x, z, h, b] of [[-9, 10, 5, B.Travertine], [-9, 2, 4, B.ThinBrick], [-9, -6, 6, B.Marble], [9, 11, 4, B.ThinBrick], [9, 4, 6, B.Travertine], [9, -5, 3, B.Travertine]] as const) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let y = 0; y < h; y++) {
      const inDoor = dz === 0 && dx === (x < 0 ? 2 : -2) && y < 2, hollow = Math.abs(dx) < 2 && Math.abs(dz) < 2 && y < h - 1; if (h < 4 && hash2(x + dx, z + dz, 9533) < y * 0.3) continue; put(x + dx, G + y, z + dz, inDoor || hollow ? B.Air : y === h - 1 ? B.CarvedStone : b);
    }
    for (const [x, z] of [[-9, 10], [9, 4]] as const) { P('glow', x, G + 1, z, { r: 3, color: '#ffc880', lit: true }); P('furn', x, G, z, { item: 'candles', ry: 0 } as Partial<PropDesc>); }
    sign(5.6, 14, 0, 'STRANGER\nWIPE YOUR FEET'); P('lantern', -5.4, G, 13); void X; void Z;
    done([[-12, -10, 'risen'], [11, -10, 'risen'], [-23, -12, 'risen'], [23, -12, 'fendamp'], [25, -8, 'risen'], [-26, -10, 'fendamp']], [0, -28, 'risen'], [0, -34, 0], [0, 10], [[-20, -14], [20, -6], [-28, -10], [28, -10], [-6, -30], [6, -30]]);
  },

  /**
   * THE WELL OF STEPS (the Shelves): before the shepherds, before Ostra, somebody took a hill apart to reach water in a dry year.
   * Square, and all stairs, down to a pool; and behind the pool the cistern it came from.
   */
  'delve-steps': (O, s, G) => {
    const { k, F, put, P, air, done, sign, open } = dig(O, s, G, 16), W = 9;
    const C: CaveTheme = { wall: B.PickedStone, wall2: B.Limestone, band: B.BandedLime, floor: B.Limestone, floor2: B.PickedStone, spike: B.Limestone, rubble: B.Spoil, light: '#bfe4ff' };
    for (let x = -14; x <= 14; x++) for (let z = -14; z <= 14; z++) {
      const r = Math.max(Math.abs(x), Math.abs(z)), d = Math.min(W, Math.max(0, 14 - r)), top = G - d;
      for (let y = F - 1; y < top; y++) if (y > top - 4) put(x, y, z, y === top - 1 ? (d % 3 === 0 ? B.Limestone : B.PickedStone) : y % 4 === 0 ? B.BandedLime : B.Limestone);
      for (let y = top; y < G + 4; y++) air(x, y, z);
      if (r < 3) { put(x, top - 1, z, B.Water); put(x, top - 2, z, B.Water); put(x, top - 3, z, B.Limestone); }
    }
    // Four little gatehouses on the landings, each facing the water
    for (const [x, z] of [[-9, -9], [9, -9], [-9, 9], [9, 9]] as const) { const y0 = G - 5; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) for (let y = 0; y < 4; y++) put(x + a, y0 + y, z + b, B.Fluted); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { put(x + a, y0 + 4, z + b, Math.abs(a) === 2 || Math.abs(b) === 2 ? B.CarvedStone : B.Limestone); if (Math.abs(a) < 2 && Math.abs(b) < 2) put(x + a, y0 - 1, z + b, B.Limestone); } P('glow', x, y0 + 2, z, { r: 4, color: '#ffe0a0', lit: true }); }
    k.tunnel([[0, -4, G - W], [0, -7, G - W], [0, -15, F]], 5, 6, C, { mine: true, frame: B.Limestone });
    const COL: [number, number, number][] = []; for (const x of [-8, -3, 3, 8]) for (const z of [-28, -22]) COL.push([x, z, 0.8]);
    k.chamber(0, -25, 14, 10, 9, C, { round: true, pillars: COL, name: 'The cistern' });
    k.tunnel([[12, -25], [21, -25]], 5, 6, C, { mine: true, frame: B.Limestone }); k.chamber(29, -24, 9, 10, 11, C, { name: 'The spring', pillars: [[33, -18, 1.1]] });
    k.pool(0, -25, 2.4); k.pool(31, -29, 3);
    for (const [x, z] of [[2, -12], [-11, -21], [-11, -29], [6, -32], [10, -19], [17, -24], [24, -18], [35, -23]] as const) k.lamp(x, z);
    k.finish({ spikes: 0.03, rubble: 0.05 });
    P('falls', 31, F + 8, -33.4, { h: 8.6, len: 3, ry: 0 }); P('glow', 31, F + 1, -30, { r: 7, color: '#a8dcff', lit: true }); P('motes', 0, F + 1, -25, { r: 9, h: 6, color: '#cfe8ff' });
    for (const x of [-12, 12]) if (open(x, -25)) put(x, F, x < 0 ? -25 : -28, B.CarvedStone);
    sign(3, 17, 0); P('lantern', -3, G, 16);
    done([[-6, -25, 'slabcrawler'], [5, -20, 'quarrybat'], [5, -30, 'quarrybat'], [-10, -24, 'slabcrawler'], [24, -27, 'quarrybat']], [29, -23, 'slabcrawler'], [35, -20, -Math.PI / 2], [0, 16], [[-11, -26], [-5, -32], [6, -18], [25, -20], [26, -31], [35, -27]]);
  },

  /**
   * THE PAINTED CAVE (the Shelves): people wintered here when there was ice on the Hill, and drew what they were hoping to eat. The bears
   * were here first, and are here now.
   */
  'delve-painted': (O, s, G) => {
    const { k, F, put, P, furn, stair, done, sign, open } = dig(O, s, G, 13);
    const C: CaveTheme = { wall: B.Limestone, wall2: B.BandedLime, band: B.Sandstone, floor: B.Gravel, floor2: B.Sandstone, spike: B.Limestone, rubble: B.Limestone, light: '#ffb468' };
    stair(-7, 0, 1, 0, 13, B.Limestone, B.Gravel);
    k.tunnel([[5, 0], [11, 0]], 4, 5, C); k.chamber(14, 1, 6, 5, 7, C, { name: 'The hearth' });
    k.tunnel([[16, -3], [19, -8]], 4, 5, C); k.chamber(21, -16, 8, 10, 11, C, { name: 'The long wall', pillars: [[24, -21, 1]] });
    k.tunnel([[14, -17], [3, -19]], 5, 5, C); k.chamber(-7, -19, 10, 8, 10, C, { name: 'The bears’ side', pillars: [[-11, -15, 1.2], [-3, -24, 1.2]] });
    for (const [x, z] of [[11, 4], [17, -5], [26, -12], [18, -23], [8, -17], [-4, -14], [-13, -22]] as const) k.lamp(x, z);
    k.finish({ spikes: 0.08, rubble: 0.12 });
    // The long wall: ochre, soot and somebody's hands, as high as a person can reach from another person's shoulders
    for (let x = 11; x <= 32; x++) for (let z = -29; z <= -4; z++) for (let y = 1; y <= 4; y++) if (!open(x, z, F + y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => open(x + a, z + b, F + y)) && (x > 23 || z < -20) && hash2(x >> 1, (z >> 1) + y, 9541) > 0.3) put(x, F + y, z, B.OchreBeasts);
    P('firepit', 14, F, 1); for (const [x, z] of [[11.6, 1], [15.6, 3.2]] as const) furn('stool', x, z); P('glow', 22, F + 3, -16, { r: 9, color: '#ffa860', lit: true }); P('motes', 21, F + 1, -16, { r: 6, h: 7, color: '#ffd8a8' });
    P('shaft', -7, F + 15, -19, { h: 15, r: 2.2, color: '#f0f6ff' }); for (let y = F + 9; y <= G; y++) for (let x = -8; x <= -6; x++) for (let z = -20; z <= -18; z++) if ((x === -7 || z === -19)) put(x, y, z, B.Air); for (const [x, z] of [[-13, -17], [-10, -24], [-2, -21]] as const) if (open(x, z)) put(x, F, z, B.WhaleBone);
    // The mouth: a hump of limestone on the grass, and a juniper bent over it
    for (let x = -10; x <= 6; x++) for (let z = -7; z <= 7; z++) { const d = Math.hypot((x + 1) / 8, z / 6.5), h = Math.round((1 - d * d) * 6 + hash2(x, z, 9542) * 1.2); if (h < 1) continue; for (let y = 0; y < h; y++) { const inside = Math.abs(z) < 2 && y < 4 && x < 0; if (!inside) put(x, G + y, z, hash2(x, y + z, 9543) > 0.75 ? B.BandedLime : B.Limestone); else put(x, G + y, z, B.Air); } }
    sign(-11, 4, -Math.PI / 2); P('lantern', -11, G, -4); P('firepit', -14, G, 5);
    done([[14, 3, 'quarrybat'], [20, -12, 'riftwolf'], [22, -18, 'riftwolf'], [18, -20, 'quarrybat'], [6, -18, 'riftwolf']], [-7, -19, 'cavebear'], [-15, -20, Math.PI / 2], [-11, 0], [[11, -2], [27, -20], [16, -13], [-3, -14], [-12, -25], [2, -20]]);
  },

  /**
   * THE BOILING HOUSE (the Cane Coast): the Estate's first mill, before the Long Row. Five coppers in a line over one fire, the juice ladled from
   * the big one down to the small. The fire's been out for thirty years; the coppers are hot.
   */
  'delve-boiling': (O, s, G) => {
    const { k, F, put, P, furn, stair, done, sign, open } = dig(O, s, G, 13);
    const H: CaveTheme = { wall: B.RedBrick, wall2: B.SootStone, band: B.Copper, floor: B.BrickPave, floor2: B.Ash, spike: B.RedBrick, rubble: B.RedBrick, light: '#ff9048' };
    const T: CaveTheme = { ...H, wall: B.SootStone, wall2: B.RedBrick, floor: B.Tar, floor2: B.BrickPave, light: '#e0a858' };
    stair(-13, 0, 1, 0, 13, B.RedBrick, B.BrickPave);
    k.tunnel([[-1, 0], [29, 0]], 11, 8, H, { mine: true, frame: B.RedBrick }); k.mood(14, 0, 17, 6, { flick: 1.8 }, H.light, F, 8, 'The coppers');
    k.tunnel([[22, 4], [22, 13]], 5, 5, H, { mine: true, frame: B.SootStone }); k.chamber(19, 20, 11, 7, 9, T, { round: true, name: 'The molasses pit' });
    k.tunnel([[4, 4], [4, 11]], 4, 5, H); k.chamber(2, 15, 6, 5, 6, H, { name: 'The ladlers’ hole' });
    for (const [x, z] of [[2, 4], [12, 4], [18, 4], [28, 3], [-2, 15], [21, 9], [11, 18], [27, 17]] as const) k.lamp(x, z);
    k.finish({ rubble: 0.05 });
    // Five coppers, big to small, on a brick bench along the north wall with the fire holes under
    [[4, 2.6], [10, 2.3], [15, 2], [19, 1.6], [23, 1.4]].forEach(([cx, r], i) => {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) for (let z = -5; z <= -2; z++) if (open(x, z)) { const d = Math.hypot(x - cx, (z + 3.6) * 1.1); put(x, F, z, z === -2 && Math.abs(x - cx) < 1 ? B.Emberstone : B.RedBrick); if (d < r + 0.8 && d > r - 0.4) put(x, F + 1, z, B.Copper); else if (d <= r - 0.4) put(x, F, z, i % 2 ? B.Tar : B.TarWet); }
      P('smoke', cx, F + 1.4, -3.6); P('glow', cx, F + 0.6, -1.4, { r: 3.4, color: '#ff7a30', lit: true });
    });
    furn('bed', -1, 17); furn('bed', 1, 18.4, 0.2); furn('stool', 5, 14); furn('candles', 4, 17.6); P('barrel', 27, F, 3); P('barrel', 28, F, 2); P('glow', 19, F + 2, 20, { r: 10, color: '#ffb050', lit: true });
    // Up top: the mill's round stump, and the boiling house with the cane growing in at the windows
    for (let x = -7; x <= 7; x++) for (let z = -16; z <= -5; z++) { const r = Math.hypot(x, z + 10.5); if (r > 5.2 || r < 3.9 || (z > -7 && Math.abs(x) < 1)) continue; for (let y = 0; y < 6 + Math.round(hash2(x, z, 9551) * 3); y++) put(x, G + y, z, hash2(x + y, z, 9552) > 0.7 ? B.MossyCobble : B.RedBrick); }
    for (let x = -15; x <= 8; x++) for (const z of [-4, 4]) { const h = x < -8 ? 4 : 2 + Math.round(hash2(x, z, 9553) * 2); for (let y = 0; y < h; y++) if (!(z === 4 && x % 5 === 0 && y === 1)) put(x, G + y, z, B.RedBrick); } for (let z = -3; z <= 3; z++) for (let y = 0; y < 3; y++) put(8, G + y, z, B.RedBrick);
    for (let i = 0; i < 46; i++) { const x = Math.round((hash2(i, 1, 9554) - 0.5) * 32), z = 6 + Math.round(hash2(i, 2, 9554) * 9); for (let y = 0; y < 3; y++) put(x, G + y, z, B.SugarCane); }
    P('cart', -17, G, 3, { ry: 0.5 }); sign(-17, -3, -Math.PI / 2, 'ESTATE PROPERTY\nNO CUTTERS PAST HERE'); P('lantern', -16, G, 2);
    done([[2, 1, 'mangrovecrab'], [9, 2, 'mangrovesnake'], [16, 1, 'mangrovecrab'], [1, 14, 'marshmoth'], [4, 16, 'marshmoth'], [14, 21, 'mangrovesnake']], [20, 20, 'mangrovecrab'], [10, 20, Math.PI / 2], [-17, 0], [[0, 3], [27, -3], [25, 3], [-2, 13], [14, 24], [26, 22]]);
  },

  /**
   * THE TEA HOLE (the Cane Coast): the limestone fell in, a long time ago, and the Tea runs in at the top. Everything that lives in the river
   * comes here in the dry months. One side of it has slumped, and you can walk down that.
   */
  'delve-teahole': (O, s, G) => {
    const { k, F, put, P, air, done, sign, open } = dig(O, s, G, 13);
    const C: CaveTheme = { wall: B.MossyStone, wall2: B.MossyStone, band: B.Limestone, floor: B.Loam, floor2: B.Gravel, spike: B.MossyStone, rubble: B.MossyCobble, light: '#a8f0c0' };
    // The hole, wider at the bottom than the top, and the slope down into it from the south
    for (let x = -13; x <= 13; x++) for (let z = -13; z <= 22; z++) {
      const w = hash2(x >> 1, z >> 1, 9561) * 1.4, r = Math.hypot(x, z);
      const slope = Math.abs(x) <= 3 + (w > 1 ? 1 : 0) && z > 0 ? F + Math.max(0, z - 7) : null;
      for (let y = F - 1; y < G + 3; y++) {
        const R = 9.4 + w * 0.6 - Math.max(0, y - F) * 0.12, inHole = r < R, onSlope = slope !== null && y >= slope && z <= 20;
        if (y < F) { if (inHole || onSlope) put(x, y, z, hash2(x >> 1, z >> 1, 9562) > 0.5 ? B.Loam : B.Gravel); continue; }
        if (inHole && (slope === null || y >= slope)) air(x, y, z); else if (onSlope) air(x, y, z);
        else if (r < R + 1.6 || (z > 0 && z < 21 && Math.abs(x) <= 5)) { if (y < G) put(x, y, z, slope !== null && y === slope - 1 ? B.Gravel : y === G - 1 ? B.Grass : y === G - 2 ? B.Dirt : hash2((x + z) >> 2, y >> 1, 9563) > 0.35 + (y - F) * 0.05 ? B.MossyStone : y % 6 === 0 && hash2((x + z) >> 2, y, 9564) > 0.4 ? B.BandedLime : B.Limestone); }
      }
      if (r < 4.6 + w * 0.5 && z < 4) { put(x, F - 1, z, B.Water); put(x, F - 2, z, B.Water); put(x, F - 3, z, B.Gravel); }
    }
    k.tunnel([[-7, 1], [-14, 2]], 5, 5, C); k.chamber(-20, 0, 7, 7, 8, C, { name: 'The dry shelf', pillars: [[-23, 3, 1]] });
    k.tunnel([[-19, -6], [-15, -15], [-8, -19]], 5, 5, C); k.chamber(1, -20, 11, 6, 10, C, { name: 'Behind the water', pillars: [[-4, -23, 1.1]] });
    k.tunnel([[7, 2], [14, 5]], 4, 5, C); k.chamber(19, 6, 6, 5, 6, C, { name: 'The roost' });
    k.pool(4, -18, 3);
    for (const [x, z] of [[-12, 3], [-18, 5], [-24, -4], [-15, -12], [-5, -16], [8, -22], [21, 9]] as const) k.lamp(x, z);
    k.finish({ spikes: 0.07, rubble: 0.12 });
    P('falls', 0, G - 0.4, -9.4, { h: 13.2, len: 5, ry: 0 }); P('smoke', 0, F, -7); P('glow', 0, F + 2, -5, { r: 8, color: '#c0f4d8', lit: true }); P('shaft', 2, G + 2, 2, { h: 15, r: 4.6, color: '#f0ffe8' }); P('motes', 0, F + 2, 0, { r: 8, h: 10, color: '#e0ffd0' }); P('glow', 1, F + 3, -20, { r: 9, color: '#90e8c0', lit: true });
    for (let i = 0; i < 9; i++) { const a = i * 0.7; if (Math.abs(Math.cos(a) * 10) < 5 && Math.sin(a) > 0) continue; P('root', Math.cos(a) * 9, G - 1, Math.sin(a) * 9, { ry: a, len: 0.8, h: 4 + (i % 3) * 1.6, r: 0.2 }); }
    for (let x = -2; x <= 2; x++) for (let z = -21; z <= -10; z++) { put(x, G - 1, z, B.Water); put(x, G - 2, z, B.Gravel); }
    sign(6, 21, 0, 'THE TEA HOLE\nNO SWIMMING'); P('lantern', -5, G, 21); P('boat', 13, G, 14, { ry: 0.7 }); void open;
    done([[-5, 3, 'gladelizard'], [5, 3, 'marshmoth'], [-20, 1, 'mangrovesnake'], [18, 5, 'marshmoth'], [20, 8, 'marshmoth'], [-14, -14, 'mangrovesnake']], [1, -21, 'gladelizard'], [10, -20, -Math.PI / 2], [0, 21], [[-24, 1], [-17, -4], [22, 4], [16, 9], [-6, -22], [7, -23]]);
  },

  /**
   * NUMBER TWO BORING (the Pitch): the Pitch Company sank three shafts for tar. Number One flooded, Number Three was never dug. In Number Two
   * the evening shift rang its bells down and nobody rang them up again.
   */
  'delve-boring': (O, s, G) => {
    const { k, F, put, box, P, furn, stair, done, sign, open } = dig(O, s, G, 13);
    const M: CaveTheme = { wall: B.Peat, wall2: B.Blackstone, band: B.Tar, floor: B.Gravel, floor2: B.Planks, spike: B.Peat, rubble: B.Timber, light: '#ffb868' };
    const T: CaveTheme = { wall: B.Tar, wall2: B.Blackstone, band: B.Peat, floor: B.Tar, floor2: B.Gravel, spike: B.Tar, rubble: B.Blackstone, light: '#c8d890' };
    stair(0, -15, 0, 1, 13, B.Timber, B.Planks);
    k.tunnel([[0, -3], [0, 3]], 4, 5, M, { mine: true });
    k.tunnel([[-14, 3], [14, 3]], 5, 6, M, { mine: true }); k.tunnel([[-14, 3], [-14, 18]], 5, 6, M, { mine: true }); k.tunnel([[14, 3], [14, 18]], 5, 6, M, { mine: true }); k.tunnel([[-14, 18], [14, 18]], 5, 6, M, { mine: true });
    k.mood(0, 11, 17, 11, {}, M.light, F, 6, 'The square');
    k.tunnel([[0, 18], [0, 25]], 5, 6, M, { mine: true }); k.chamber(0, 31, 11, 7, 11, T, { name: 'The bore', pillars: [[-6, 33, 1.2], [6, 33, 1.2]] });
    for (const [x, z] of [[-7, 2], [7, 2], [-15, 9], [15, 9], [-8, 19], [8, 19], [-6, 27], [6, 27]] as const) k.lamp(x, z);
    k.finish({ spikes: 0.05, rubble: 0.06 });
    P('rails', 0, F, 3, { ry: Math.PI / 2, len: 22 } as Partial<PropDesc>); P('rails', 0, F, 18, { ry: Math.PI / 2, len: 22 } as Partial<PropDesc>); P('cart', -8, F, 17, { ry: Math.PI / 2 }); P('cart', 14, F, 12, { ry: 0 });
    // The bore: the drill still standing in the hole, and the tar come up round it as far as it cares to
    for (let x = -4; x <= 4; x++) for (let z = 28; z <= 36; z++) if (open(x, z) && Math.hypot(x, z - 33) < 2.6) put(x, F - 1, z, B.TarWet);
    for (let y = F; y < F + 9; y++) if (open(0, 35, y)) put(0, y, 35, B.PipeIron); for (const x of [-1, 1]) if (open(x, 35, F + 4)) put(x, F + 4, 35, B.Timber);
    P('glow', 0, F + 3, 31, { r: 10, color: '#c0d880', lit: true }); P('smoke', 0, F, 33); P('desk', -13, F, 5.4, { ry: Math.PI }); furn('candles', -12.6, 6.4);
    // Up top: the headframe, the boiler, and a shed with eleven coats in it
    P('headframe', 0, G, -4, {}); box(6, 9, G, G + 2, -10, -8, B.PipeIron); box(7, 8, G + 3, G + 7, -9, -9, B.PipeIron); P('smoke', 7.5, G + 8, -9); for (let i = 0; i < 7; i++) P('barrel', 6 + (i % 4) * 1.1, G, -4 + (i >> 2) * 1.1);
    for (let x = -12; x <= -5; x++) for (let z = -13; z <= -8; z++) { put(x, G - 1, z, B.Planks); const e = x === -12 || x === -5 || z === -13 || z === -8; if (e && !(x === -5 && z === -10)) for (let y = 0; y < 3; y++) put(x, G + y, z, y === 1 && z === -8 && x % 3 === 0 ? B.Window : B.Planks); put(x, G + 3, z, B.DarkPlanks); } put(-5, G + 2, -10, B.Planks);
    P('furn', -10, G, -11, { item: 'bench', ry: 0 } as Partial<PropDesc>); P('glow', -8, G + 2, -10, { r: 3, color: '#ffc070', lit: true }); P('lantern', 3, G, -17); sign(-4, -18, Math.PI, 'PITCH COMPANY\nNo. 2');
    done([[-7, 3, 'risen'], [8, 3, 'risen'], [-14, 11, 'fendamp'], [14, 10, 'gladespider'], [6, 18, 'risen'], [-9, 18, 'gladespider']], [0, 30, 'risen'], [-8, 31, Math.PI / 2], [0, -18], [[-16, 4], [16, 2], [-12, 19], [12, 17], [8, 29], [7, 35]]);
  },

  /**
   * THE GLASS THROAT (the Burnt Reach): a lava tube that emptied so fast its walls froze to glass. Sound goes up and down it for minutes. Drakes like
   * it, because it's warm, and because nothing can come in without being heard.
   */
  'delve-glass': (O, s, G) => {
    const { k, F, put, P, stair, done, sign, open } = dig(O, s, G, 14);
    const C: CaveTheme = { wall: B.Basalt, wall2: B.BottleGreen, band: B.Emberstone, floor: B.Basalt, floor2: B.SeaGlass, spike: B.BottleGreen, rubble: B.BottleGreen, light: '#ff9a50' };
    const N: CaveTheme = { ...C, wall: B.ColumnBasalt, wall2: B.Basalt, band: B.BottleAmber, floor: B.Ash, floor2: B.Emberstone, light: '#ff7a38' };
    stair(0, 8, 0, -1, 14, B.Basalt, B.Basalt);
    k.tunnel([[0, -5], [2, -10], [8, -14]], 6, 6, C); k.chamber(15, -18, 9, 8, 10, C, { name: 'The singing room' });
    k.tunnel([[14, -25], [8, -31], [2, -31]], 6, 6, C); k.chamber(-9, -29, 11, 9, 13, N, { name: 'The nest', pillars: [[-14, -24, 1.3], [-14, -34, 1.3]] });
    k.tunnel([[-1, -8], [-8, -11]], 4, 5, C); k.chamber(-13, -12, 6, 5, 7, C, { name: 'The blister' });
    for (const [x, z] of [[2, -7], [10, -13], [21, -15], [18, -24], [6, -30], [-4, -23], [-17, -29], [-16, -10]] as const) k.lamp(x, z);
    k.finish({ spikes: 0.09, rubble: 0.08 });
    for (let i = 0; i < 4; i++) { let x = -16 + i * 4, z = -36; for (let q = 0; q < 16; q++) { if (open(x, z)) put(x, F - 1, z, B.Emberstone); hash2(q, i, 9571) > 0.45 ? z++ : (x += hash2(q, i, 9572) > 0.5 ? 1 : -1); } }
    P('glow', 15, F + 3, -18, { r: 9, color: '#a0e8c8', lit: true }); P('motes', 15, F + 1, -18, { r: 7, h: 7, color: '#c8ffe8' }); P('glow', -9, F + 2, -29, { r: 11, color: '#ff7a30', lit: true }); P('motes', -9, F + 2, -29, { r: 9, h: 9, color: '#ffa050' });
    // The nest: a ring of stones and bottle glass, and eggs that went to stone
    for (let i = 0; i < 14; i++) { const a = i * 0.45, x = -12 + Math.round(Math.cos(a) * 3.2), z = -31 + Math.round(Math.sin(a) * 3.2); if (a > 5.2 && a < 6.4) continue; if (open(x, z)) put(x, F, z, i % 3 ? B.Basalt : B.BottleAmber); }
    // Out on the lava: the tube's lip, broken open, green in the light
    for (let x = -9; x <= 9; x++) for (let z = -8; z <= 10; z++) { const d = Math.hypot(x / 8, (z - 1) / 8.5), h = Math.round((1 - d * d) * 6.5 + hash2(x, z, 9573) * 1.6); if (h < 1) continue; for (let y = 0; y < h; y++) { const inside = Math.abs(x) < 2 && y < 4 && z > 1; put(x, G + y, z, inside ? B.Air : Math.abs(x) < 4 && z > 5 && hash2(x, y + z, 9574) > 0.5 ? B.BottleGreen : hash2(x, y * 3 + z, 9575) > 0.95 ? B.Emberstone : B.Basalt); } }
    sign(5, 13, 0, 'QUIET PLEASE'); P('lantern', -4, G, 12); P('glow', 0, G + 2, 6, { r: 4, color: '#a0f0c8', lit: true });
    done([[1, -9, 'glassback'], [13, -17, 'glassback'], [18, -20, 'glassback'], [-13, -12, 'saltreaver'], [-15, -13, 'saltreaver'], [7, -30, 'basilisk']], [-8, -28, 'flatsdrake'], [-18, -29, Math.PI / 2], [0, 12], [[20, -22], [10, -20], [-17, -14], [-10, -8], [-4, -35], [-15, -21]]);
  },
};

export function buildSerraDelve(O: Setter, s: Site, G: number): void { BUILD[s.id]?.(O, s, G); }
