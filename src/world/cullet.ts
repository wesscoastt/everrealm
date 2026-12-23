import { B } from './blocks';
import { fbm2, hash2 } from './noise';

// CULLET, the glassblowers' town on the Burnt Reach (docs/CONTINENT3.md; LORE "The Burnt Reach"). Three hundred people on black
// sand at the bottom of the south, and Osk speaks for them. Cullet's what glassblowers call broken glass. You can melt it and start
// again, and most of the people here did: the first of them ran away from Murra, where leaving is against guild law.
//
//   the cones          the Old Lady and the Twins: you work inside the chimney. The fires come up out of the rock, and nobody's ever
//                      had to light one, or managed to put one out
//   the bottle houses  everything that came out wrong, laid in mortar with its end facing out. At night they light up
//   the Lehr           the long shed, where new glass goes to cool slowly. There's something very big in it
//   the Steps          basalt, cooled in six-sided columns, going down into the sea like a stair for somebody else
//   the Strand         two hundred years of breakages, and what the sea's done with them
//   the Warm Sand      a black bay, west of the Steps. If the Old Mother came south, this is where she sleeps

export const CULLET = { x: 1030, z: 10902, y: 28 };
const T = CULLET.y;
/** The cones: a middle, how wide at the foot, how high. */
export const CONES = [{ id: 'lady', name: 'The Old Lady', x: 1010, z: 10899, r: 8, h: 25 }, { id: 'twin1', name: 'The Elder Twin', x: 1043, z: 10889, r: 6, h: 18 }, { id: 'twin2', name: 'The Younger Twin', x: 1059, z: 10896, r: 6, h: 17 }];
export const cone = (id: string) => CONES.find((c) => c.id === id)!;
export interface BottleHouse { id: string; x: number; z: number; hx: number; hz: number; door: 'n' | 's' | 'e' | 'w'; amber: boolean; paint: string }
export const BOTTLES: BottleHouse[] = [
  { id: 'osk', x: 1026, z: 10880, hx: 4, hz: 4, door: 's', amber: false, paint: '#c86a3a' }, { id: 'seconds', x: 1056, z: 10914, hx: 5, hz: 4, door: 'w', amber: true, paint: '#2f5a7a' },
  { id: 'pim', x: 1072, z: 10906, hx: 4, hz: 4, door: 'w', amber: false, paint: '#7a2a24' }, { id: 'inn', x: 1000, z: 10918, hx: 6, hz: 5, door: 'e', amber: true, paint: '#4a6a3a' },
  { id: 'annik', x: 1040, z: 10872, hx: 3, hz: 3, door: 's', amber: true, paint: '#5a3a4a' }, { id: 'west', x: 990, z: 10904, hx: 4, hz: 3, door: 'e', amber: false, paint: '#d8b04a' },
];
const DIR = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] } as const;
export const bottle = (id: string) => BOTTLES.find((b) => b.id === id)!;
/** Inside a bottle house, `inn` steps from its door wall and `side` across; or outside with inn below nought. */
export const inBottle = (id: string, inn: number, side = 0) => { const b = bottle(id), [dx, dz] = DIR[b.door], h = dx ? b.hx : b.hz; return { x: b.x + 0.5 + dx * (h - inn) - dz * side, y: T, z: b.z + 0.5 + dz * (h - inn) + dx * side }; };
/** The Lehr, and the great lens lying in its sand. */
export const LEHR = { x0: 1018, x1: 1038, z0: 10908, z1: 10916, y: T, eye: { x: 1031.5, z: 10912.5 } };
/** The Steps' own stair, its head and foot; the Strand at the foot; the Warm Sand, and where she'd lie. */
export const STEPS = { x: 1030, z0: 10932, z1: 10972 };
export const STRAND = { x: 1062, z: 10966, y: 17 };
export const WARM = { x: 992, z: 10966, y: 17 };
export const HEAP = { x: 1078, z: 10888 };
/** How high the Steps stand at a place: columns three across, each its own height, falling to the sea. */
const column = (x: number, z: number): number => {
  let best = Infinity, cx = 0, cz = 0;
  for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { const gx = Math.floor(x / 3) + i, gz = Math.floor(z / 3) + k, px = gx * 3 + 1.5 + (gz % 2 ? 1.5 : 0), pz = gz * 3 + 1.5, d = Math.hypot(x + 0.5 - px, z + 0.5 - pz); if (d < best) { best = d; cx = gx; cz = gz; } }
  const fall = T - Math.max(0, cz * 3 - 10932) * 0.3; return Math.min(T, Math.round(fall + (hash2(cx, cz, 7701) - 0.5) * 3.2));
};

type PropIn = { t: string; x: number; y: number; z: number; ry?: number; r?: number; h?: number; len?: number; color?: string; lit?: boolean; item?: string; tint?: number; swing?: boolean; doorKind?: string; text?: string };

export function buildCullet(ground: (x: number, z: number) => number, set: (x: number, y: number, z: number, b: number) => void, prop: (p: PropIn) => void): void {
  const E = Math.PI / 2, W = -Math.PI / 2, S = 0, N = Math.PI;
  const door = (x: number, y: number, z: number, nx: number, nz: number, color: string, kind = 'painted') => prop({ t: 'furn', item: 'doorOpen', swing: true, doorKind: kind, color, x: x + 0.5 - nz * 0.42 - nx * 0.5, y, z: z + 0.5 + nx * 0.42 - nz * 0.5, ry: Math.atan2(nx, nz) });
  const furn = (item: string, x: number, y: number, z: number, ry = 0, tint?: number) => prop({ t: 'furn', item, x, y, z, ry, ...(tint === undefined ? {} : { tint }) });
  const lamp = (x: number, y: number, z: number, r = 6, post = false) => { if (post) prop({ t: 'lantern', x, y, z }); else furn('lamp', x, y, z); prop({ t: 'glow', x, y: y + 0.6, z, r, color: '#ffcf8a', lit: true }); };
  const fire = (x: number, y: number, z: number, r: number) => prop({ t: 'glow', x, y, z, r, color: '#ff8a3a', lit: true });

  // ---- The shelf the town's on: black sand and cinders, paths of crushed clinker; and the cliff down to the bays
  const shelf = (x: number, z: number) => Math.max(Math.abs(x - 1031) / 56, z < 10902 ? (10902 - z) / 40 : 0) + (hash2(x >> 3, z >> 3, 7702) - 0.5) * 0.05;
  for (let z = 10864; z <= 10931; z++) for (let x = 974; x <= 1090; x++) {
    if (shelf(x, z) > 1) continue; const g = ground(x, z), h = hash2(x, z, 7703), path = Math.abs(x - 1030.5) < 2.4 || Math.abs(z - 10903.5 - Math.sin(x * 0.09) * 2) < 1.8;
    for (let y = Math.min(g, T) - 2; y < T; y++) set(x, y, z, y === T - 1 ? (path ? (h > 0.8 ? B.SeaGlass : B.Gravel) : fbm2(x / 13, z / 13, 2, 7720) + (h - 0.5) * 0.06 > 0.66 ? B.RedSand : h > 0.95 ? B.Basalt : B.Ash) : B.Basalt);
    for (let y = T; y < Math.max(g, T) + 12; y++) set(x, y, z, B.Air);
  }
  // the Steps, and the bays either side of them
  for (let z = 10932; z <= 10996; z++) for (let x = 972; x <= 1092; x++) {
    const mid = Math.abs(x - 1031) - 22 - (hash2(x >> 2, z >> 2, 7704) - 0.5) * 4, g = ground(x, z);
    const stair = Math.abs(x - STEPS.x) <= 1 && z <= STEPS.z1, east = x > 1031;
    let h: number, top: number, sub: number = B.Basalt;
    if (mid < 0) { h = stair ? Math.max(17, T - Math.floor((z - 10932) * 0.28)) : column(x, z); top = B.ColumnBasalt; sub = B.ColumnBasalt; if (h < 12) continue; }
    else {
      const out = Math.hypot((x - (east ? STRAND.x + 6 : WARM.x)) / (east ? 26 : 25), (z - 10962) / 25); // (a cliff behind, sand in front, and then the sea)
      if (z < 10941 + (hash2(x >> 2, 1, 7705) - 0.5) * 5) { h = T - Math.max(0, Math.floor((z - 10932) * 0.4)); top = B.ColumnBasalt; sub = B.ColumnBasalt; }
      else if (out < 1) { h = 17 - (z > 10976 ? Math.floor((z - 10976) * 0.35) : 0); top = east ? B.SeaGlass : B.Ash; if (east && hash2(x, z, 7706) > 0.86) top = B.Ash; }
      else { if (out < 1.5 && z < 10990 && g > 17) for (let y = 12; y < g - 1; y++) set(x, y, z, B.ColumnBasalt); continue; }
    }
    for (let y = Math.min(g, h, 13) - 2; y < h; y++) if (y > 3) set(x, y, z, y === h - 1 ? (stair ? B.Blackstone : top) : sub);
    for (let y = h; y < Math.max(g, T) + 10; y++) set(x, y, z, y < 16 ? B.Water : B.Air);
  }
  // from the stair's foot, a level way along to each bay
  for (let x = 1003; x <= 1060; x++) for (let z = 10967; z <= 10970; z++) { for (let y = 10; y < 17; y++) set(x, y, z, y === 16 ? (hash2(x, z, 7707) > 0.6 ? B.ColumnBasalt : B.Blackstone) : B.Basalt); for (let y = 17; y < 34; y++) set(x, y, z, B.Air); }

  // ---- The cones: a chimney you can work inside
  for (const c of CONES) {
    const rad = (k: number) => c.r * (1 - 0.6 * Math.pow(k / c.h, 0.85)) + (k < 1 ? 0.5 : 0);
    for (let k = -1; k <= c.h; k++) for (let z = Math.floor(c.z - c.r - 1); z <= c.z + c.r + 1; z++) for (let x = Math.floor(c.x - c.r - 1); x <= c.x + c.r + 1; x++) {
      const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), R = rad(Math.max(0, k)); if (d > R + 0.3) continue;
      if (k < 0) { set(x, T - 1, z, d < 3 ? B.Emberstone : hash2(x, z, 7708) > 0.9 ? B.SeaGlass : B.Basalt); continue; }
      const wall = d > R - 1.25, arch = k < 4 && (Math.abs(dx) <= (k === 3 ? 0 : 1) || Math.abs(dz) <= (k === 3 ? 0 : 1)) && wall;
      set(x, T + k, z, arch || !wall ? B.Air : k === 0 ? B.Basalt : k % 6 === 5 ? B.Basalt : k > c.h * (0.62 + hash2(x >> 1, z >> 1, 7721) * 0.2) ? B.SootStone : k % 6 === 4 && k < 12 && hash2(x, z + k, 7709) > 0.86 ? B.BottleGreen : B.ThinBrick);
    }
    // the furnace in the middle, with a mouth on each side, over a crack that goes down further than anybody's looked
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) { const d = Math.hypot(dx, dz); for (let k = 0; k < 4; k++) if (d < 2.6 - (k > 2 ? 1 : 0)) set(c.x + dx, T + k, c.z + dz, k === 1 && ((Math.abs(dx) === 2 && dz === 0) || (Math.abs(dz) === 2 && dx === 0)) ? B.Emberstone : k === 3 ? B.SootStone : B.ThinBrick); }
    for (const [dx, dz] of [[2.9, 0], [-2.9, 0], [0, 2.9], [0, -2.9]]) prop({ t: 'glow', x: c.x + 0.5 + dx, y: T + 1.5, z: c.z + 0.5 + dz, r: dx > 0 ? 7 : 2.6, color: '#ff8a3a', lit: dx > 0 });
    prop({ t: 'smoke', x: c.x + 0.5, y: T + c.h + 0.4, z: c.z + 0.5 }); fire(c.x + 0.5, T + c.h - 2, c.z + 0.5, 8); prop({ t: 'motes', x: c.x + 0.5, y: T + 5, z: c.z + 0.5, r: 3, h: 9, color: '#ffb060' });
    const q = c.r - 2.6, D = 0.7071; furn('bench', c.x + 0.5 + q * D, T, c.z + 0.5 + q * D, Math.PI * 1.25); furn('bench', c.x + 0.5 - q * D, T, c.z + 0.5 + q * D, Math.PI * 0.75); furn('barrel', c.x + 0.5 + q * D, T, c.z + 0.5 - q * D); if (c.id === 'lady') { furn('f_weaponrack', c.x + 0.5 - q * D, T, c.z + 0.5 - q * D, Math.PI * 0.25); furn('crate', c.x + 5.4, T, c.z - 2.4); furn('crocks', c.x - 4.6, T, c.z + 3.2, 0, 1); }
  }

  // ---- The bottle houses: round at the corners, a dome of clinker, a smoke-hole
  for (const b of BOTTLES) {
    const [dx, dz] = DIR[b.door], glass = b.amber ? B.BottleAmber : B.BottleGreen, se = (x: number, z: number, g = 0) => Math.pow(Math.abs(x - b.x) / (b.hx + g), 3.4) + Math.pow(Math.abs(z - b.z) / (b.hz + g), 3.4);
    const din = (x: number, z: number) => se(x, z, 0.35) <= 1, shell = (x: number, z: number) => din(x, z) && (!din(x + 1, z) || !din(x - 1, z) || !din(x, z + 1) || !din(x, z - 1)), wide = Math.min(b.hx, b.hz), dome = wide * 0.62;
    for (let z = b.z - b.hz - 1; z <= b.z + b.hz + 1; z++) for (let x = b.x - b.hx - 1; x <= b.x + b.hx + 1; x++) {
      if (!din(x, z)) continue; const w = shell(x, z);
      set(x, T - 1, z, w ? B.Blackstone : (x + z) % 2 ? B.Flagstone : B.Blackstone);
      for (let k = 0; k < 4; k++) set(x, T + k, z, !w ? B.Air : k === 0 ? B.Basalt : k === 3 ? B.SootStone : glass);
      const e = Math.sqrt(Math.max(0, 1 - Math.pow(se(x, z, 0.5), 0.72))), up = Math.round(e * dome), rim = w;
      for (let k = 0; k <= up; k++) set(x, T + 4 + k, z, k >= up - (rim ? 9 : 0) || k === up ? (hash2(x, z, 7710) > 0.8 ? B.Basalt : B.SootStone) : B.Air);
    }
    const fx = b.x + dx * b.hx, fz = b.z + dz * b.hz; for (let k = 0; k < 2; k++) set(fx, T + k, fz, B.Air); set(fx, T + 2, fz, B.Blackstone); set(fx, T - 1, fz, B.Flagstone); door(fx, T, fz, dx, dz, b.paint, b.id === 'inn' ? 'dutch' : b.id === 'seconds' ? 'glazed' : 'painted');
    for (const sd of [-2, 2]) if (Math.abs(sd) < (dx ? b.hz : b.hx)) set(fx - dz * sd, T + 1, fz + dx * sd, B.Window);
    prop({ t: 'smoke', x: b.x + 0.5, y: T + 5 + dome, z: b.z + 0.5 }); prop({ t: 'glow', x: b.x + 0.5, y: T + 2.6, z: b.z + 0.5, r: wide + 1.6, color: '#ffcf8a', lit: true });
  }
  const put = (id: string, item: string, inn: number, side: number, ry = 0, tint?: number) => { const p = inBottle(id, inn, side); furn(item, p.x, p.y, p.z, ry, tint); };
  put('osk', 'hearth', 7.2, 0, S); put('osk', 'table', 4, 1.2, S); put('osk', 'stool', 3.2, 1.6); put('osk', 'bed', 5.6, -2.4, S); put('osk', 'chest', 2, -2.4, S);
  put('seconds', 'counter', 5.4, 0, W); put('seconds', 'shelves', 8.9, -0.9, W); put('seconds', 'shelves', 8.9, 0.9, W); put('seconds', 'crocks', 2.4, 2.4, 0, 1); put('seconds', 'crocks', 2.4, -2.6, 0, 2); put('seconds', 'bed', 6.6, -2.4, S);
  put('pim', 'bed', 6, -2.2, S); put('pim', 'f_bunk', 5.8, 2.2, N); put('pim', 'hearth', 7.2, 0, W); put('pim', 'table', 3.4, 1.8, S);
  put('inn', 'hearth', 11.2, 0, E); put('inn', 'counter', 8.4, 3, E); put('inn', 'f_bunk', 9, -3.2, S); put('inn', 'f_bunk', 7, -3.2, S); put('inn', 'table', 5, 1.4, E); put('inn', 'bench', 6, 1.4, E); put('inn', 'bench', 4, 1.4, W); put('inn', 'f_roundtable', 3.2, -2.4); put('inn', 'barrel', 10, 3.4);
  put('annik', 'bed', 4.6, -1, E); put('annik', 'desk', 3, 1.4, W); put('west', 'bed', 6, -1.4, E); put('west', 'hearth', 7.2, 0.6, E); put('west', 'f_cradle', 4, 1.6, E);

  // ---- The Lehr: a long low vault, warm all through, and the Eye lying in its sand
  {
    const L = LEHR, zc = (L.z0 + L.z1) / 2, hw = (L.z1 - L.z0) / 2;
    for (let x = L.x0; x <= L.x1; x++) for (let z = L.z0; z <= L.z1; z++) {
      const vault = (q: number) => 2 + Math.round(Math.sqrt(Math.max(0, 1 - ((q - zc) / (hw + 0.6)) ** 2)) * 5), up = vault(z), low = Math.min(vault(z - 1), vault(z + 1)), end = x === L.x0 || x === L.x1, side = z === L.z0 || z === L.z1;
      set(x, T - 1, z, side || end ? B.Blackstone : B.ThinBrick);
      for (let k = 0; k <= up; k++) set(x, T + k, z, k === up || side || (k > low && !end) ? ((x - L.x0) % 5 === 0 ? B.Basalt : k > 3 ? B.SootStone : B.ThinBrick) : end ? (k > 2 && Math.abs(z - zc) < 2 ? B.BottleAmber : B.ThinBrick) : B.Air);
      if (side && (x - L.x0) % 5 === 2) set(x, T + 1, z, B.BottleGreen);
    }
    for (const z of [zc - 1, zc, zc + 1]) for (let k = 0; k < 3; k++) set(L.x0, T + k, z, B.Air); for (const z of [zc]) for (let k = 0; k < 2; k++) set(L.x1, T + k, z, B.Air); door(L.x1, T, zc, 1, 0, '#7a5a2a', 'rough');
    for (let z = L.z0 + 1; z < L.z1; z++) for (let x = 1027; x <= 1035; x++) { const d = Math.hypot(x + 0.5 - L.eye.x, z + 0.5 - L.eye.z); if (d < 3.9) { set(x, T - 1, z, B.Emberstone); set(x, T, z, d < 3 ? B.ThickGlass : B.Basalt); if (d < 1.9) set(x, T + 1, z, B.ThickGlass); } }
    prop({ t: 'glow', x: L.eye.x, y: T + 1.6, z: L.eye.z, r: 7, color: '#bfe8ff', lit: true }); fire(L.eye.x, T + 0.4, L.eye.z, 5); prop({ t: 'motes', x: L.eye.x, y: T + 1.6, z: L.eye.z, r: 2.4, h: 3, color: '#dff4ff' });
    furn('stool', 1025.6, T, 10910.2); furn('table', 1022.4, T, 10909.6, S); furn('shelves', 1021, T, 10915.4, N); furn('shelves', 1024, T, 10915.4, N); lamp(1020, T, 10909.8, 6);
  }

  // ---- The heap that gives the town its name; the sand they dig; the washing lines, because everything's covered in soot
  for (let z = HEAP.z - 6; z <= HEAP.z + 6; z++) for (let x = HEAP.x - 6; x <= HEAP.x + 6; x++) { const d = Math.hypot(x - HEAP.x, z - HEAP.z), k = Math.round((5.6 - d) * 0.9 + hash2(x, z, 7711) * 1.2); for (let q = 0; q < k; q++) set(x, T + q, z, hash2(x * 3 + q, z, 7712) > 0.82 ? (hash2(x, z + q, 7713) > 0.5 ? B.BottleGreen : B.BottleAmber) : B.SeaGlass); }
  prop({ t: 'cart', x: HEAP.x - 7.4, y: T, z: HEAP.z + 3.5, ry: 0.5 }); prop({ t: 'washLine', x: 1066, y: T, z: 10914.5, ry: 0.3, len: 5 }); prop({ t: 'washLine', x: 984, y: T, z: 10910.5, ry: 0.2, len: 4 }); prop({ t: 'well', x: 1020.5, y: T, z: 10890.5 });
  for (const [x, z] of [[1027.5, 10868.5], [1034.5, 10886], [1027, 10905.6], [1047.5, 10902.4], [1068, 10899.5], [998.5, 10908.6], [1027.5, 10929.5], [1034, 10929.5]]) lamp(x, T, z, 8, true);
  prop({ t: 'sign', x: 1034.5, y: T, z: 10867.5, ry: N, text: 'CULLET\nMind your eyebrows' }); prop({ t: 'bench', x: 1036.5, y: T, z: 10928.5, ry: S }); prop({ t: 'bench', x: 1024.5, y: T, z: 10928.5, ry: S }); prop({ t: 'woodpile', x: 1049.5, y: T, z: 10880.5, ry: 0, len: 3 });
  for (const [x, z] of [[1016.5, 10922.5], [1042.5, 10921.5]]) { furn('crocks', x, T, z, 0, 1); furn('crate', x + 1.2, T, z + 0.3, 0.3); }
  // down on the Strand: a boat, a fire, somebody's sorting frames; and the lamp by the Warm Sand
  prop({ t: 'boat', x: 1070, y: 16.9, z: 10973, ry: 0.5 }); prop({ t: 'firepit', x: 1064.5, y: 17, z: 10962.5 }); fire(1064.5, 18.2, 10962.5, 7); prop({ t: 'smoke', x: 1064.5, y: 18, z: 10962.5 }); furn('table', 1059.5, 17, 10961.4, S); furn('crate', 1061.4, 17, 10961, 0.4); prop({ t: 'bench', x: 1066.8, y: 17, z: 10961.2, ry: -0.8 }); lamp(1040, 17, 10967.6, 7, true);
  // (a hollow in the black sand, always warm: she'd fit in it, if she came)
  for (let z = WARM.z - 13; z <= WARM.z + 9; z++) for (let x = WARM.x - 13; x <= WARM.x + 11; x++) { const d = Math.hypot((x - WARM.x + 1) / 11.5, (z - WARM.z + 3) / 10.5); if (d < 1 && z > 10945) { const deep = Math.round((1 - d) * 5.4); for (let k = 1; k <= Math.min(2, deep); k++) set(x, WARM.y - k, z, B.Air); set(x, WARM.y - Math.min(2, deep) - 1, z, d < 0.55 && hash2(x, z, 7714) > 0.7 ? B.Emberstone : B.Ash); } }
}
