import { B } from './blocks';
import { hash2 } from './noise';
import { roofSpec, roofTop } from './shipHull';

// AMBRY MOUTH, the port of Ambry, where the Lisse lets go of the land (docs/CONTINENT3.md). There's no good timber within
// thirty miles, and ships wear out. So when one's done, they haul her up, take out her masts, turn her over and move in. A
// house here goes by the name on its roof. The names are painted the right way up again, once she's settled.
//
//   the Pool          the river, let out to three times its width and dredged; a chain goes across its mouth at dusk
//   the Weigh         the customs house, on two arches over the river. The only way across is through the scales
//   Keel Street       the houses along the north quay: the Constance, the Good Intent, the Two Sisters, the Halibut
//   the Last Dry      an inn that nobody turned over. She's a whole ship, on the south quay, with a door in her side
//   the slips         Harm Sluyter's yard: one ship nearly made, and one only bones
//   the Returned      the chapel up on the bank, under the biggest hull in the town. If you come home, you hang up a ship

/** The quays, the upper town, the river's surface. Stand heights. */
export const QUAY = 19, UPPER = 28;
export const MOUTH = { x: 3090, z: 7440 };
export const inMouthTown = (x: number, z: number) => x > 3026 && x < 3190 && z > 7386 && z < 7520;
const POOL = { x0: 3062, x1: 3140, n: 7441, s: 7479 };

export interface KeelHouse { id: string; name: string; x0: number; x1: number; zc: number; /** Half its depth, walls included. */ hw: number; y: number; /** Which way its door looks: +1 south, -1 north. */ dir: 1 | -1; door: number; win: number[]; wash: number; hull: string; wale: string; paint: string; rise: number; h: number; stack?: number; open?: boolean }
export const HOUSES: KeelHouse[] = [
  { id: 'constance', name: 'Constance', x0: 3076, x1: 3088, zc: 7425, hw: 4, y: QUAY, dir: 1, door: 3082, win: [3078, 3080, 3084, 3086], wash: B.Lime, hull: '#8a9aa8', wale: '#e8dcc0', paint: '#7a2a24', rise: 5.4, h: 4, stack: 3087 },
  { id: 'intent', name: 'Good Intent', x0: 3092, x1: 3100, zc: 7425, hw: 4, y: QUAY, dir: 1, door: 3094, win: [3096, 3098], wash: B.OchrePlaster, hull: '#7ab08a', wale: '#d8b04a', paint: '#2f4a6a', rise: 4.8, h: 4, stack: 3099 },
  { id: 'sisters', name: 'The Two Sisters', x0: 3104, x1: 3121, zc: 7425, hw: 4, y: QUAY, dir: 1, door: 3112, win: [], wash: B.Timber, hull: '#d8705a', wale: '#f0e4c8', paint: '#3a2a1e', rise: 6, h: 4, open: true },
  { id: 'halibut', name: 'Halibut', x0: 3125, x1: 3131, zc: 7426, hw: 3, y: QUAY, dir: 1, door: 3127, win: [3129], wash: B.BluePlaster, hull: '#c8b898', wale: '#5a9aba', paint: '#e8dcc0', rise: 4, h: 4, stack: 3130 },
  { id: 'magpie', name: 'Magpie', x0: 3064, x1: 3073, zc: 7399, hw: 4, y: UPPER, dir: 1, door: 3067, win: [3069, 3071], wash: B.RosePlaster, hull: '#6a6a78', wale: '#e8e4da', paint: '#2f5a4a', rise: 4.8, h: 4, stack: 3072 },
  { id: 'plenty', name: 'Plenty', x0: 3079, x1: 3091, zc: 7398, hw: 5, y: UPPER, dir: 1, door: 3085, win: [3081, 3083, 3087, 3089], wash: B.Lime, hull: '#d8a468', wale: '#9a3a2a', paint: '#7a5a2a', rise: 5.6, h: 4, stack: 3080 },
  { id: 'returned', name: 'Saint Ilse', x0: 3097, x1: 3115, zc: 7398, hw: 6, y: UPPER, dir: 1, door: 3106, win: [3099, 3101, 3103, 3109, 3111, 3113], wash: B.Ashlar, hull: '#7a9ad0', wale: '#d8b04a', paint: '#2f3a5a', rise: 7.6, h: 5 },
  { id: 'yard', name: 'Half Done', x0: 3127, x1: 3135, zc: 7496, hw: 4, y: QUAY, dir: -1, door: 3131, win: [3129, 3133], wash: B.TerraBrown, hull: '#f0d0a0', wale: '#4a3a2a', paint: '#4a6a3a', rise: 4.8, h: 4, stack: 3134 },
];
export const house = (id: string) => HOUSES.find((h) => h.id === id)!;
/** Inside a keel house: `inn` steps in from its door wall, at x. */
export const within = (id: string, inn: number, x: number) => { const h = house(id); return { x, y: h.y, z: h.zc + 0.5 + h.dir * (h.hw - inn) }; };
/** Out in front of its door, `along` to the side. */
export const before = (id: string, along = 0, out = 1.6) => { const h = house(id); return { x: h.door + 0.5 + along, y: h.y, z: h.zc + 0.5 + h.dir * (h.hw + out) }; };
/** The customs house, over the river: the hall of the great scales, and the gallery along its west side. */
export const WEIGH = { x0: 3046, x1: 3060, z0: 7444, z1: 7476, y: UPPER, gallery: UPPER + 5 };
/** The Last Dry: a ship standing up on the south quay; her taproom, her cabins, and her deck, which is level with the bank. */
export const LASTDRY = { x0: 3072, x1: 3100, zc: 7496, y: QUAY, cabins: QUAY + 5, deck: UPPER + 1, door: 3084 };
export const SLIPS = [{ x: 3109, id: 'made' }, { x: 3120, id: 'bones' }];
/** The chain's two towers, and the mole out to where the packets lie. */
export const TOWERS = [{ x: 3144, z: 7437 }, { x: 3144, z: 7483 }];
export const MOLE = { x0: 3148, x1: 3184, z0: 7434, z1: 7440 };
/** The mole's north arm, where the Turnstone lies. */
export const ARM = { x0: 3181, x1: 3186, z0: 7390, z1: 7435 };

type PropIn = { t: string; x: number; y: number; z: number; ry?: number; r?: number; h?: number; len?: number; span?: number; rise?: number; color?: string; hull?: string; sail?: string; sails?: string; ship?: string; deck?: number; lit?: boolean; item?: string; tint?: number; swing?: boolean; doorKind?: string; text?: string; mat?: string; plain?: boolean; open?: boolean; altar?: boolean };

export function buildAmbryMouth(ground: (x: number, z: number) => number, set: (x: number, y: number, z: number, b: number) => void, prop: (p: PropIn) => void): void {
  const E = Math.PI / 2, W = -Math.PI / 2, S = 0, N = Math.PI;
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, b: number) => { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) set(x, y, z, b); };
  const door = (x: number, y: number, z: number, nx: number, nz: number, color: string, kind = 'painted') => prop({ t: 'furn', item: 'doorOpen', swing: true, doorKind: kind, color, x: x + 0.5 - nz * 0.42 - nx * 0.5, y, z: z + 0.5 + nx * 0.42 - nz * 0.5, ry: Math.atan2(nx, nz) });
  const furn = (item: string, x: number, y: number, z: number, ry = 0, tint?: number) => prop({ t: 'furn', item, x, y, z, ry, ...(tint === undefined ? {} : { tint }) });
  const lamp = (x: number, y: number, z: number, r = 6, post = false) => { if (post) prop({ t: 'lantern', x, y, z }); else furn('lamp', x, y, z); prop({ t: 'glow', x, y: y + 0.6, z, r, color: '#ffcf8a', lit: true }); };
  const G = (x: number, z: number) => ground(Math.floor(x), Math.floor(z));

  // ---- The ground: a level bank above, the quays cut in under it, brick to hold the one off the other
  const level = (x: number, z: number, y: number, top: number, under: number) => { const g = G(x, z); for (let q = Math.min(g, y) - 2; q < y - 1; q++) if (q >= g - 1) set(x, q, z, under); set(x, y - 1, z, top); for (let q = y; q < Math.max(g, y) + 14; q++) set(x, q, z, B.Air); };
  const paving = (x: number, z: number) => (hash2(x, z, 7601) > 0.93 ? B.Ashlar : hash2(x, z, 7602) > 0.86 ? B.Cobble : B.Flagstone);
  for (let z = 7394; z <= 7441; z++) for (let x = 3040; x <= 3145; x++) {
    if (z > 7419 && x > 3061 && x < 3142) { level(x, z, QUAY, z === POOL.n ? B.Ashlar : paving(x, z), B.RedBrick); continue; }
    if (z > 7419 || x > 3122) continue;
    const street = z >= 7405 && z <= 7409 && x < 3118 || x >= 3050 && x <= 3056 && z >= 7405; level(x, z, UPPER, street ? paving(x, z) : B.Grass, B.Dirt);
  }
  for (let z = 7442; z <= 7443; z++) for (let x = 3046; x <= 3060; x++) level(x, z, UPPER, paving(x, z), B.RedBrick);
  for (let z = 7477; z <= 7514; z++) for (let x = 3040; x <= 3142; x++) {
    if (z >= POOL.s && z <= 7502 && x > 3061) { level(x, z, QUAY, z === POOL.s ? B.Ashlar : paving(x, z), B.RedBrick); continue; }
    if (x > 3122 || z < POOL.s && x > 3061) continue;
    level(x, z, UPPER, x >= 3050 && x <= 3056 || z >= 7504 && z <= 7507 && x > 3050 ? paving(x, z) : B.Grass, B.Dirt);
  }
  // what holds the bank up: brick, with a stone course, and blind arches where the cellars were
  const face = (x: number, z: number, along: number) => { for (let y = QUAY - 1; y < UPPER; y++) { const a = ((along % 8) + 8) % 8, arch = a > 1 && a < 7 && y < QUAY + (a === 2 || a === 6 ? 4 : 5) && y >= QUAY; set(x, y, z, y === UPPER - 1 ? B.Ashlar : arch ? B.DarkPlanks : y === QUAY + 6 ? B.Sandstone : B.RedBrick); } };
  for (let x = 3062; x <= 3122; x++) { face(x, 7419, x); set(x, UPPER, 7418, x % 5 === 0 ? B.Ashlar : B.RedBrick); face(x, 7503, x + 3); if (x < 3080 || x > 3091) set(x, UPPER, 7504, x % 5 === 0 ? B.Ashlar : B.RedBrick); }
  for (let z = 7420; z <= 7441; z++) { face(3061, z, z); if (z < 7430 || z > 7434) set(3061, UPPER, z, B.RedBrick); }
  for (let z = 7479; z <= 7502; z++) { face(3061, z, z); if (z < 7484 || z > 7488) set(3061, UPPER, z, B.RedBrick); }
  for (let z = 7394; z <= 7418; z++) if (G(3123, z) < UPPER) { for (let y = G(3123, z) - 1; y <= UPPER; y++) set(3123, y, z, y === UPPER ? B.RedBrick : y === UPPER - 1 ? B.Ashlar : B.RedBrick); }
  for (let z = 7503; z <= 7514; z++) for (let y = Math.min(G(3123, z), UPPER) - 1; y <= UPPER; y++) set(3123, y, z, B.RedBrick);
  // the quays' own faces, down into the water, with a timber fender every few yards; and their seaward ends
  for (const z of [POOL.n, POOL.s]) for (let x = 3062; x <= 3142; x++) { for (let y = 8; y < QUAY; y++) set(x, y, z, y === QUAY - 1 ? B.Ashlar : B.RedBrick); const o = z === POOL.n ? z + 1 : z - 1; if (x % 6 === 0) for (let y = 11; y < QUAY - 1; y++) set(x, y, o, B.OakLog); if (x % 12 === 3) prop({ t: 'bollard', x: x + 0.5, y: QUAY, z: z + 0.5 }); }
  for (const [z0, z1] of [[7420, 7441], [7479, 7502]]) for (let z = z0; z <= z1; z++) for (let y = Math.min(G(3142, z), QUAY) - 2; y < QUAY; y++) set(3142, y, z, y === QUAY - 1 ? B.Ashlar : B.RedBrick);
  for (let z = 7442; z <= 7478; z++) for (let x = 3061; x <= 3074; x++) { const wall = x === 3061 && (z < 7447 || z > 7473); if (wall) { for (let y = 7; y < UPPER; y++) set(x, y, z, y === UPPER - 1 ? B.Ashlar : y === QUAY + 6 ? B.Sandstone : B.RedBrick); set(x, UPPER, z, B.RedBrick); for (let y = UPPER + 1; y < UPPER + 8; y++) set(x, y, z, B.Air); continue; } if (G(x, z) > 11) { set(x, 9, z, B.Sand); for (let y = 10; y < Math.max(G(x, z), UPPER) + 6; y++) set(x, y, z, y < 16 ? B.Water : B.Air); } }
  // stairs down to each quay, wide enough for two people and a barrel; and water steps
  for (let k = 0; k <= 9; k++) for (const [z0, z1] of [[7430, 7434], [7484, 7488]]) for (let z = z0; z <= z1; z++) { const x = 3061 + k, y = UPPER - k; for (let q = QUAY - 1; q < y; q++) set(x, q, z, q === y - 1 ? B.Flagstone : B.RedBrick); for (let q = 0; q < 5; q++) set(x, y + q, z, B.Air); if (z === z0 || z === z1) set(x, y, z, B.Ashlar); }
  for (let k = 0; k < 4; k++) for (let x = 3098; x <= 3100; x++) { set(x, QUAY - 1 - k, 7440 + k, k === 0 ? B.Ashlar : B.MossyStone); if (k) { for (let q = 8; q < QUAY - 1 - k; q++) set(x, q, 7440 + k, B.RedBrick); for (let q = QUAY - k; q < QUAY; q++) set(x, q, 7440 + k, q >= 16 ? B.Air : B.Water); } }

  // ---- The keel houses
  const keelHouse = (h: KeelHouse) => {
    const zf = h.zc + h.dir * h.hw, z0 = h.zc - h.hw, z1 = h.zc + h.hw, xm = (h.x0 + h.x1 + 1) / 2, zm = h.zc + 0.5, len = h.x1 - h.x0 + 1 + 3.4, beam = h.hw * 2 + 3, sp = roofSpec(len, beam, h.rise), eave = h.y + h.h;
    // how many whole blocks of roof there's room for under her skin, over the cell (x, z)
    const under = (x: number, z: number) => { let m = Infinity; for (const a of [x, x + 1]) for (const b of [z, z + 1]) m = Math.min(m, roofTop(sp, a - xm, b - zm)); return Math.max(-1, Math.floor(m - 1.2)); };
    for (let z = z0; z <= z1; z++) for (let x = h.x0; x <= h.x1; x++) {
      const end = x === h.x0 || x === h.x1, side = z === z0 || z === z1, wall = end || side;
      set(x, h.y - 1, z, wall ? B.RedBrick : h.id === 'returned' ? ((x + z) % 2 ? B.Marble : B.Ashlar) : h.id === 'sisters' ? B.Flagstone : B.Floorboards);
      for (let k = 0; k < h.h; k++) { const post = (end && side) || (side && (x - h.x0) % 6 === 0); set(x, h.y + k, z, !wall ? B.Air : h.open && z === zf && !post ? B.Air : post ? B.OakLog : k === 0 ? B.RedBrick : h.wash); }
    }
    for (let z = z0 - 2; z <= z1 + 2; z++) for (let x = h.x0 - 3; x <= h.x1 + 3; x++) {
      const t = under(x, z); if (t < 0) continue;
      const nb = Math.min(under(x, z - 1), under(x, z + 1), under(x - 1, z), under(x + 1, z)), gable = (x === h.x0 || x === h.x1) && z >= z0 && z <= z1;
      for (let k = 0; k <= t; k++) { const rib = (x - h.x0) % 3 === 0; if (k === t || k > nb) set(x, eave + k, z, t === 0 && k === 0 && (z < z0 || z > z1) ? B.Barrier : rib ? B.OakLog : B.Floorboards); else set(x, eave + k, z, gable ? (k % 3 === 2 ? B.Timber : h.wash) : B.Air); }
    }
    prop({ t: 'keelRoof', x: xm, y: eave - 0.05, z: zm, ry: 0, len, span: beam, rise: h.rise, hull: h.hull, color: h.wale, text: h.name });
    if (h.stack) { const zs = h.zc - h.dir * (h.hw - 1); for (let y = h.y + 2; y < eave + h.rise + 2; y++) set(h.stack, y, zs, B.RedBrick); prop({ t: 'smoke', x: h.stack + 0.5, y: eave + h.rise + 2.2, z: zs + 0.5 }); }
    if (!h.open) { set(h.door, h.y, zf, B.Air); set(h.door, h.y + 1, zf, B.Air); set(h.door, h.y - 1, zf, B.Flagstone); door(h.door, h.y, zf, 0, h.dir, h.paint, h.id === 'returned' ? 'carved' : h.id === 'constance' ? 'glazed' : 'dutch'); }
    for (const x of h.win) { set(x, h.y + 1, zf, B.Window); if (h.id === 'returned') { set(x, h.y + 2, zf, B.Window); set(x, h.y + 1, z0, B.Window); set(x, h.y + 2, z0, B.Window); } }
    prop({ t: 'glow', x: xm, y: h.y + 3, z: zm, r: Math.min(8, (h.x1 - h.x0) * 0.7), color: '#ffcf8a', lit: true });
  };
  for (const h of HOUSES) keelHouse(h);
  const put = (id: string, item: string, inn: number, x: number, ry = 0, tint?: number) => { const p = within(id, inn, x); furn(item, p.x, p.y, p.z, ry, tint); };
  // the Constance: a chandler's, with the family behind it
  put('constance', 'counter', 3.6, 3079.4, S); put('constance', 'shelves', 7.4, 3078.2, S); put('constance', 'shelves', 7.4, 3079.8, S); put('constance', 'coil', 1.6, 3077.8); put('constance', 'coil', 1.4, 3079.2); put('constance', 'barrel', 1.6, 3086.2); put('constance', 'hearth', 7.2, 3085.0, S); put('constance', 'table', 4.4, 3085.2, S); put('constance', 'bench', 5.5, 3085.2, S); put('constance', 'f_bunk', 6.6, 3082.2, S); put('constance', 'f_cradle', 6.8, 3087.2, S); { const p = within('constance', 7.2, 3077.6); lamp(p.x, p.y, p.z); }
  // the Good Intent: a sailmaker's floor
  put('intent', 'table', 3, 3097.4, S); put('intent', 'f_spinning', 5, 3093.8, E); put('intent', 'chest', 7.2, 3093.6, S); put('intent', 'bed', 6.6, 3096.4, S); put('intent', 'hearth', 7.2, 3098.2, S); { const p = within('intent', 1.4, 3099.4); lamp(p.x, p.y, p.z, 5); }
  // the Two Sisters: the fish hall, open to the quay
  for (const x of [3106.5, 3109.5, 3115.5, 3118.5]) { const p = within('sisters', 5, x); prop({ t: 'fishBox', x: p.x, y: p.y, z: p.z, ry: S }); prop({ t: 'fishBox', x: p.x + 0.9, y: p.y, z: p.z + 0.2, ry: 0.2 }); furn('counter', x + 0.3, p.y, p.z + 1.6, S); } { const p = within('sisters', 7.2, 3112.5); prop({ t: 'smokeRack', x: p.x, y: p.y, z: p.z, ry: S, len: 4 }); lamp(3105.5, p.y, p.z, 6); lamp(3120.4, p.y, p.z, 6); }
  // the Halibut: the pilots', with a window on the bar
  put('halibut', 'f_settle', 5.2, 3128, S); put('halibut', 'spyglass', 1.6, 3130.4, S); put('halibut', 'f_roundtable', 3.2, 3128.4); { const p = within('halibut', 4.6, 3126.6); lamp(p.x, p.y, p.z, 5); }
  // up the bank: somebody's grandmother, and the ropemaker's six children
  put('magpie', 'bed', 6.6, 3066.4, S); put('magpie', 'f_armchair', 5, 3070.4, N); put('magpie', 'hearth', 7.2, 3070.6, S); put('magpie', 'table', 3, 3071.6, S); put('magpie', 'dresser', 7.4, 3068.4, S); { const p = within('magpie', 1.4, 3065.6); lamp(p.x, p.y, p.z, 5); }
  for (const x of [3084.4, 3086.6, 3088.8]) put('plenty', 'f_bunk', 8.4, x, S); put('plenty', 'hearth', 9.2, 3082, S); put('plenty', 'table', 4.4, 3083, S); put('plenty', 'bench', 5.4, 3083, S); put('plenty', 'bench', 3.4, 3083, N); put('plenty', 'coil', 2, 3089); put('plenty', 'chest', 2, 3090.2, S); { const p = within('plenty', 1.6, 3080.6); lamp(p.x, p.y, p.z, 6); }
  // the Returned: benches, candles, and a fleet of little ships on strings
  for (const x of [3101.2, 3104.0, 3108.8, 3111.6]) for (const inn of [3.4, 5, 6.6]) put('returned', 'bench', inn, x, N);
  { const p = within('returned', 10.4, 3106.5); prop({ t: 'furn', item: 'candles', x: p.x, y: p.y, z: p.z, altar: true }); furn('table', p.x, p.y, p.z - 0.6, S); for (let x = 3101; x <= 3111; x++) if (x < 3105 || x > 3107) set(x, UPPER, 7393, B.Ashlar); for (const dx of [-5, -3.7, -2.6, 2.4, 3.6, 4.8]) furn('candles', p.x + dx, p.y + 1, 7393.5); furn('desk', 3099.2, p.y, p.z + 0.6, S); furn('f_candelabra', p.x - 1.7, p.y, p.z + 0.8); furn('f_candelabra', p.x + 1.7, p.y, p.z + 0.8); prop({ t: 'glow', x: p.x, y: p.y + 1.4, z: p.z, r: 8, color: '#ffc070', lit: true }); }
  (['cog', 'carrack', 'smack', 'cog', 'galleon', 'smack', 'carrack', 'cog', 'clipper'] as const).forEach((k, i) => prop({ t: 'votive', ship: k, x: 3099.5 + i * 1.8, y: UPPER + 5.2 + (i % 3) * 0.5, z: 7397 + ((i * 5) % 4), ry: i * 0.7, len: 1.3 + (i % 3) * 0.3, color: ['#7a2a1e', '#2f528f', '#4a6a3a', '#c8a050'][i % 4] }));
  // the sailings board (data/content/ambryBanks.ts)
  prop({ t: 'sign', x: 3103.4, y: QUAY, z: 7432.6, ry: 0, text: 'SAILING THIS WEEK\nThree ships. One to a customer.\nNo wagers. It’s an investment.' }); prop({ t: 'crate', x: 3099.6, y: QUAY, z: 7432.4 });
  // the yard house
  put('yard', 'desk', 5, 3129.6, S); put('yard', 'bed', 6.4, 3133.6, N); put('yard', 'hearth', 7.2, 3131, N); put('yard', 'shelves', 7.4, 3128.8, N); { const p = within('yard', 1.5, 3134.4); lamp(p.x, p.y, p.z, 5); }

  // ---- The Weigh: brick, on two arches over the river, a stepped gable at each end, and the great scales
  {
    const { x0, x1, z0, z1, y, gallery } = WEIGH, xm = (x0 + x1) / 2;
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      const pier = z <= z0 + 2 || z >= z1 - 2 || Math.abs(z - 7460) <= 2, c = z < 7460 ? 7452.5 : 7467.5, crown = 19 + Math.sqrt(Math.max(0, 30 - (z - c) ** 2)) * 1.0;
      for (let q = 7; q < y; q++) { const rim = x === x0 || x === x1; if (pier) set(x, q, z, q > 17 && rim && (q - 18) % 5 === 0 ? B.Sandstone : B.RedBrick); else if (q > crown) set(x, q, z, rim && q < crown + 1.2 ? B.Ashlar : B.RedBrick); else if (q >= 16) set(x, q, z, B.Air); }
      const wall = x === x0 || x === x1 || z === z0 || z === z1; set(x, y - 1, z, wall ? B.Ashlar : (x + z) % 2 ? B.Flagstone : B.Ashlar);
      for (let k = 0; k < 10; k++) set(x, y + k, z, !wall ? B.Air : k === 4 ? B.Sandstone : k === 9 ? B.CarvedStone : (x === x0 || x === x1) && (z === z0 || z === z1) ? B.Ashlar : B.RedBrick);
      set(x, y + 10, z, B.Planks);
    }
    for (let z = z0 + 3; z < z1 - 1; z += 5) for (const x of [x0, x1]) for (const zz of [z, z + 1]) { for (const k of [1, 2, 6, 7]) set(x, y + k, zz, B.Window); set(x, y + 3, zz, B.Ashlar); set(x, y + 8, zz, B.Ashlar); }
    for (const [z, d] of [[z0, -1], [z1, 1]]) {
      for (const x of [xm - 1, xm, xm + 1]) { for (let k = 0; k < 4; k++) set(x, y + k, z, B.Air); set(x, y - 1, z, B.Flagstone); set(x, y + 4, z, B.CarvedStone); } for (const x of [xm - 2, xm + 2]) for (let k = 0; k < 5; k++) set(x, y + k, z, B.Ashlar);
      for (const x of [xm - 4, xm + 4]) for (const k of [1, 2, 6, 7]) set(x, y + k, z, B.Window); for (const x of [xm - 1, xm + 1]) for (const k of [6, 7]) set(x, y + k, z, B.Window);
      for (let k = 0; k < 9; k++) { const half = 7 - Math.floor(k * 0.9); for (let x = xm - half; x <= xm + half; x++) set(x, y + 10 + k, z, x === xm - half || x === xm + half ? B.Ashlar : k === 3 && x === xm ? B.Glowstone : B.RedBrick); }
      prop({ t: 'banner', x: xm - 5.5 + (d > 0 ? 12 : 0), y: y + 5, z: z + 0.5 + d * 0.6, ry: d > 0 ? S : N });
    }
    prop({ t: 'roof', x: xm + 0.5, y: y + 10, z: (z0 + z1 + 1) / 2, len: z1 - z0 - 1, span: 13, rise: 7, ry: E, mat: 'slate', plain: true });
    // the gallery and its stair
    for (let z = z0 + 1; z < z1; z++) for (let x = x0 + 1; x <= x0 + 4; x++) { set(x, gallery - 1, z, B.Floorboards); if (x === x0 + 4) { if (z % 4 === 0) for (let q = y; q < gallery - 1; q++) set(x, q, z, B.Fluted); set(x, gallery, z, B.Planks); } }
    for (let k = 0; k < 5; k++) { const z = z1 - 7 + k; for (const x of [x0 + 5, x0 + 6]) { for (let q = y; q <= y + 4 - k; q++) set(x, q, z, q === y + 4 - k ? B.Planks : B.Timber); } } for (const z of [z1 - 8, z1 - 7]) { set(x0 + 4, gallery, z, B.Air); for (const x of [x0 + 5, x0 + 6]) { set(x, gallery - 1, z, B.Planks); } } for (const x of [x0 + 5, x0 + 6]) set(x, gallery, z1 - 9, B.Timber); set(x0 + 7, gallery, z1 - 8, B.Timber);
    // the scales: a post as thick as a mast, because it was one, and a pan you could stand a horse in
    for (let q = y; q < y + 8; q++) set(xm + 2, q, 7460, B.Planks); for (let z = 7454; z <= 7466; z++) set(xm + 2, y + 7, z, z === 7460 ? B.Brass : B.Planks);
    for (const z of [7454, 7466]) { const up = z === 7454 ? 0 : 1; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) set(xm + 2 + dx, y + up, z + dz, B.Brass); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) prop({ t: 'rope', x: xm + 2.5, y: y + 7, z: z + 0.5, ry: Math.atan2(-dz, dx), len: 1.8, h: 6 - up, r: 0 }); }
    prop({ t: 'crate', x: xm + 2.2, y: y + 2, z: 7466.4 }); prop({ t: 'crate', x: xm + 3.1, y: y + 2, z: 7466.8, ry: 0.4 });
    furn('counter', x1 - 2.4, y, 7451, W); furn('shelves', x1 - 0.7, y, 7449.6, W); furn('shelves', x1 - 0.7, y, 7452.4, W); furn('barrel', x1 - 1.4, y, 7472.5); furn('barrel', x1 - 1.4, y, 7473.5); furn('crate', x1 - 2.6, y, 7473.2, 0.3); furn('bench', x0 + 1.8, y, 7452, E); furn('strongbox', x0 + 1.8, y, 7448, E);
    furn('desk', x0 + 2.4, gallery, 7451, E); furn('chair', x0 + 1.6, gallery, 7452.4, E); for (const z of [7456, 7458, 7460, 7462, 7464]) furn('f_bookcase', x0 + 1.4, gallery, z, E); furn('table', x0 + 2.6, gallery, 7447, S);
    for (const [x, yy, z] of [[x0 + 2.5, y, 7474.4], [x1 - 1.5, y, 7446.4], [x1 - 1.5, y, 7461], [x0 + 1.6, gallery, 7449], [x0 + 1.6, gallery, 7466]]) lamp(x, yy, z, 8); prop({ t: 'glow', x: xm + 0.5, y: y + 5, z: 7452.5, r: 9, color: '#ffcf8a', lit: true }); prop({ t: 'glow', x: xm + 0.5, y: y + 5, z: 7468.5, r: 9, color: '#ffcf8a', lit: true });
  }

  // ---- The Last Dry: a ship the right way up
  {
    const L = LASTDRY, xm = (L.x0 + L.x1 + 1) / 2, len = L.x1 - L.x0 + 1, half = (x: number, y: number) => { const u = (x + 0.5 - xm) / len + 0.5, plan = u < 0.35 ? 0.72 + 0.28 * Math.sin((u / 0.35) * Math.PI / 2) : Math.pow(Math.cos(((u - 0.35) / 0.65) * Math.PI / 2), 0.62); return 5.6 * plan * Math.min(1, 0.72 + (y - L.y) * 0.07); };
    const solid = (x: number, y: number, z: number) => x >= L.x0 && x <= L.x1 && Math.abs(z - L.zc) <= half(x, y);
    for (let y = L.y - 1; y <= L.deck; y++) for (let x = L.x0; x <= L.x1; x++) for (let z = L.zc - 6; z <= L.zc + 6; z++) {
      if (!solid(x, y, z)) continue;
      const shell = !solid(x - 1, y, z) || !solid(x + 1, y, z) || !solid(x, y, z - 1) || !solid(x, y, z + 1), up = y - L.y;
      if (y === L.y - 1) { set(x, y, z, B.Floorboards); continue; }
      if (y === L.deck) { set(x, y, z, shell ? B.Planks : B.Air); continue; }
      if (shell) { set(x, y, z, up === 7 ? B.OchrePlaster : up === 4 || up === 0 ? B.DarkPlanks : up === 8 ? B.Lime : B.Planks); continue; }
      set(x, y, z, y === L.deck - 1 || y === L.cabins - 1 ? B.Floorboards : B.Air);
    }
    // shored up where she stands, and her door, and her lights
    for (let x = L.x0 + 4; x < L.x1 - 6; x += 5) for (const sd of [-1, 1]) { if (sd < 0 && Math.abs(x - L.door) < 3) continue; const z = L.zc + sd * (Math.floor(half(x, L.y + 1)) + 1); for (let k = 0; k < 3; k++) set(x, L.y + k, z, B.Timber); }
    for (let z = L.zc - 6; z <= L.zc - 4; z++) for (const x of [L.door, L.door + 1]) for (let k = 0; k < 3; k++) if (solid(x, L.y + k, z)) set(x, L.y + k, z, k < 2 ? B.Air : B.Glass);
    door(L.door, L.y, L.zc - 5, 0, -1, '#7a2a24', 'dutch'); door(L.door + 1, L.y, L.zc - 5, 0, -1, '#7a2a24', 'dutch');
    for (const x of [3076, 3079, 3089, 3092]) for (const y of [L.y + 1, L.cabins + 1]) for (const sd of [-1, 1]) { const z = L.zc + sd * Math.floor(half(x, y)); set(x, y, z, B.Window); }
    // the stair up through her, and the hatch
    for (let k = 0; k < 5; k++) { const x = 3090 + k; for (let q = 0; q <= k; q++) set(x, L.y + q, L.zc + 2, q === k ? B.Planks : B.Timber); for (let q = k + 1; q < k + 5; q++) set(x, L.y + q, L.zc + 2, B.Air); }
    for (let k = 0; k < 5; k++) { const x = 3078 - k; for (let q = 0; q <= k; q++) set(x, L.cabins + q, L.zc + 2, q === k ? B.Planks : B.Timber); for (let q = k + 1; q < k + 5; q++) set(x, L.cabins + q, L.zc + 2, B.Air); }
    // on deck: the gangplank to the bank, the stump of her main mast with the lookout still on it, tables, and the great cabin
    for (let z = L.zc + 4; z <= 7504; z++) for (const x of [3085, 3086]) { set(x, UPPER, z, B.Planks); for (let q = 1; q < 4; q++) set(x, UPPER + q, z, B.Air); } for (const x of [3085, 3086]) { set(x, UPPER, 7505, B.Planks); }
    for (let y = L.deck; y < L.deck + 13; y++) set(3088, y, L.zc, B.OakLog); for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (dx || dz) { set(3088 + dx, L.deck + 8, L.zc + dz, B.Planks); set(3088 + dx, L.deck + 9, L.zc + dz, dx && dz ? B.Timber : B.Air); }
    prop({ t: 'banner', x: 3088.5, y: L.deck + 10.4, z: L.zc + 1.1, ry: S }); for (const [dx, dz] of [[-7, -4], [-7, 4], [6, -3.4], [6, 3.4]]) prop({ t: 'rope', x: 3088.5 + dx, y: L.deck + 1, z: L.zc + 0.5 + dz, ry: Math.atan2(dz, -dx), len: Math.hypot(dx, dz), h: -8, r: 0.3 });
    for (let x = L.x0; x <= L.x0 + 7; x++) for (let z = L.zc - 5; z <= L.zc + 5; z++) { if (!solid(x, L.deck - 1, z)) continue; const shell = !solid(x - 1, L.deck - 1, z) || !solid(x, L.deck - 1, z - 1) || !solid(x, L.deck - 1, z + 1) || x === L.x0 + 7; for (let k = 0; k < 4; k++) set(x, L.deck + k, z, k === 3 ? B.Floorboards : shell ? (k === 1 && (z + x) % 3 === 0 ? B.Window : B.Planks) : B.Air); if (shell && x !== L.x0 + 7) set(x, L.deck + 4, z, B.Timber); }
    set(L.x0 + 7, L.deck, L.zc, B.Air); set(L.x0 + 7, L.deck + 1, L.zc, B.Air); door(L.x0 + 7, L.deck, L.zc, 1, 0, '#2f4a6a'); furn('bed', 3074.4, L.deck, L.zc - 0.4, E); furn('desk', 3077, L.deck, L.zc - 2.4, S); lamp(3077.6, L.deck, L.zc + 3, 6);
    for (const [x, z] of [[3092.5, 7494.6], [3092.5, 7498.4], [3083.5, 7493.6]]) { furn('f_roundtable', x, L.deck, z); furn('stool', x + 1, L.deck, z); furn('stool', x - 1, L.deck, z + 0.2); } prop({ t: 'stringLights', x: 3080.5, y: L.deck + 4.6, z: 7494.5, ry: 0, len: 14, h: 1 });
    // the taproom, and two cabins over it
    furn('counter', 3077.4, L.y, 7494.6, E); furn('shelves', 3074.8, L.y, 7494.4, E); furn('shelves', 3074.8, L.y, 7496.4, E); prop({ t: 'barrelRack', x: 3075.6, y: L.y, z: 7499, ry: E, len: 3 }); furn('hearth', 3084.5, L.y, 7500.2, N);
    for (const x of [3081.5, 3088]) { furn('table', x, L.y, 7495.6, S); furn('bench', x, L.y, 7494.6, S); furn('bench', x, L.y, 7496.6, N); } furn('f_settle', 3087.8, L.y, 7499.8, N); furn('barrel', 3096, L.y, 7495.5); furn('coil', 3096.6, L.y, 7497);
    lamp(3079.4, L.y, 7499.4, 7); lamp(3093.4, L.y, 7494, 6); prop({ t: 'glow', x: 3084.5, y: L.y + 2, z: 7498.8, r: 8, color: '#ff9a4a', lit: true });
    furn('f_bunk', 3083, L.cabins, 7493.4, S); furn('f_bunk', 3085, L.cabins, 7493.4, S); furn('f_bunk', 3087, L.cabins, 7493.4, S); furn('chest', 3083, L.cabins, 7499.4, N); furn('f_bunk', 3088, L.cabins, 7499, N); lamp(3090.5, L.cabins, 7494.4, 6); lamp(3080.4, L.cabins, 7494.4, 6);
    prop({ t: 'sign', x: 3081.5, y: L.y, z: 7488.6, ry: N, text: 'THE LAST DRY\nBeds. Soup. No credit to captains.' });
  }

  // ---- The slips
  for (const s of SLIPS) {
    for (let z = 7476; z <= 7501; z++) for (let x = s.x - 4; x <= s.x + 4; x++) { const y = z > 7497 ? QUAY : Math.max(13, QUAY - Math.ceil((7498 - z) / 4)); for (let q = 7; q < QUAY; q++) set(x, q, z, q < y ? (q === y - 1 ? (Math.abs(x - s.x) === 2 ? B.OakLog : B.Planks) : B.RedBrick) : q >= 16 ? B.Air : B.Water); }
    for (const x of [s.x - 5, s.x + 5]) for (let z = 7480; z <= 7500; z += 5) for (let q = QUAY; q < QUAY + 9; q++) set(x, q, z, B.Planks);
    for (const x of [s.x - 5, s.x + 5]) for (let z = 7480; z <= 7500; z++) set(x, QUAY + 9, z, B.Planks);
    prop({ t: 'roof', x: s.x + 0.5, y: QUAY + 10, z: 7490.5, len: 22, span: 12, rise: 4, ry: E, mat: 'thatch', open: true });
  }
  prop({ t: 'ship', ship: 'cog', x: SLIPS[0].x + 0.5, y: 19.0, z: 7490, ry: W, sails: 'bare', hull: '#8a6238', color: '#6a4a2a', deck: 21 });
  { const x = SLIPS[1].x; for (let z = 7482; z <= 7498; z++) { const y0 = Math.max(13, QUAY - Math.ceil((7498 - z) / 4)), u = (z - 7482) / 16, w = Math.round(3.4 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.14)) ** 0.6); set(x, y0, z, B.OakLog); if (z % 2 === 0) { for (let d = 1; d <= w; d++) for (const sd of [-1, 1]) set(x + sd * d, y0 + (d === w ? 1 : 0), z, B.Timber); for (let k = 2; k < 6; k++) for (const sd of [-1, 1]) set(x + sd * w, y0 + k, z, B.Timber); } else if (w > 1) for (const sd of [-1, 1]) set(x + sd * w, y0 + 1, z, B.Planks); } for (let k = 0; k < 7; k++) set(x, QUAY + k, 7499, B.OakLog); }
  for (let i = 0; i < 3; i++) prop({ t: 'woodpile', x: 3126.6 + i * 3, y: QUAY, z: 7488, ry: 0, len: 2 }); prop({ t: 'crane', x: 3114.5, y: QUAY, z: 7481.5, ry: N }); furn('desk', 3135, QUAY, 7489.5, W); furn('coil', 3126.4, QUAY, 7484.5); prop({ t: 'firepit', x: 3131.5, y: QUAY, z: 7484.5 }); prop({ t: 'smoke', x: 3131.5, y: QUAY + 1, z: 7484.5 }); prop({ t: 'glow', x: 3131.5, y: QUAY + 1.2, z: 7484.5, r: 6, color: '#ff9a4a', lit: true });

  // ---- The chain, its towers, the mole
  for (const [i, t] of TOWERS.entries()) {
    for (let z = t.z - 5; z <= t.z + 5; z++) for (let x = t.x - 5; x <= t.x + 5; x++) {
      const d = Math.hypot(x - t.x, z - t.z); if (d > 4.6) continue; const wall = d > 3.3;
      for (let y = Math.min(G(x, z), 16) - 2; y < QUAY; y++) set(x, y, z, y === QUAY - 1 && !wall ? B.Flagstone : B.Ashlar);
      for (let y = QUAY; y < QUAY + 13; y++) set(x, y, z, !wall ? (y === QUAY + 11 ? B.Planks : B.Air) : (y - QUAY) % 6 === 5 ? B.RedBrick : B.Ashlar);
      if (wall) { set(x, QUAY + 13, z, (x * 3 + z) % 2 ? B.Ashlar : B.Air); } else for (let y = QUAY + 12; y < QUAY + 16; y++) set(x, y, z, B.Air);
    }
    const inn = i ? -1 : 1; for (let k = 0; k < 3; k++) for (let dz = 3; dz <= 5; dz++) set(t.x, QUAY + k, t.z + inn * dz, k === 2 ? B.CarvedStone : B.Air); // (where the chain goes out)
    for (let dx = -5; dx <= -3; dx++) for (let k = 0; k < 2; k++) set(t.x + dx, QUAY + k, t.z, B.Air); door(t.x - 4, QUAY, t.z, -1, 0, '#3a2a1e', 'studded'); furn('barrel', t.x + 1.5, QUAY, t.z - inn * 1.8); lamp(t.x - 1.4, QUAY, t.z - inn * 2, 6); for (const [dx, dz] of [[4, 0], [0, -inn * 4]]) set(t.x + dx, QUAY + 7, t.z + dz, B.Bars);
  }
  { const t = TOWERS[0]; for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) for (let k = 0; k < 4; k++) set(t.x + dx, QUAY + 12 + k, t.z + dz, B.Ashlar); for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) set(t.x + dx, QUAY + 16, t.z + dz, B.Copper); for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) set(t.x + dx, QUAY + 17, t.z + dz, B.Copper); set(t.x, QUAY + 12, t.z, B.Brass); set(t.x, QUAY + 13, t.z, B.Glowstone); set(t.x, QUAY + 14, t.z, B.Glowstone); prop({ t: 'glow', x: t.x + 0.5, y: QUAY + 14, z: t.z + 0.5, r: 16, color: '#ffd890', lit: true }); }
  prop({ t: 'harbourChain', x: 3144.5, y: QUAY + 0.6, z: 7441.4, ry: W, len: 38, r: 3 });
  for (let z = MOLE.z0; z <= MOLE.z1; z++) for (let x = MOLE.x0 - 1; x <= MOLE.x1; x++) { const edge = z === MOLE.z0 || z === MOLE.z1 || x === MOLE.x1; for (let y = 2; y < QUAY; y++) if (y >= G(x, z) - 1) set(x, y, z, y === QUAY - 1 ? (edge ? B.Ashlar : paving(x, z)) : edge && y > 14 ? B.MossyStone : B.Ashlar); for (let y = QUAY; y < QUAY + 3; y++) set(x, y, z, B.Air); }
  for (let z = ARM.z0; z <= ARM.z1; z++) for (let x = ARM.x0; x <= ARM.x1; x++) { const edge = z < MOLE.z0 && (z === ARM.z0 || x === ARM.x0 || x === ARM.x1); for (let y = 2; y < QUAY; y++) if (y >= G(x, z) - 1) set(x, y, z, y === QUAY - 1 ? (edge ? B.Ashlar : paving(x, z)) : edge && y > 14 ? B.MossyStone : B.Ashlar); } // (the north arm)
  for (const z of [7426, 7410, 7393]) lamp(3182.4, QUAY, z, 7, true); prop({ t: 'lobsterPots', x: 3183, y: QUAY, z: 7404 }); furn('crate', 3182.6, QUAY, 7415, 0.2); furn('barrel', 3182.5, QUAY, 7416.4); prop({ t: 'bench', x: 3182.4, y: QUAY, z: 7400, ry: E }); prop({ t: 'sign', x: 3185.4, y: QUAY, z: 7431.6, ry: S, text: 'NORTH ARM\nThe Turnstone' });
  for (let x = 3140; x <= 3149; x++) for (let z = 7431; z <= 7433; z++) { for (let y = Math.min(G(x, z), 16) - 2; y < QUAY; y++) set(x, y, z, y === QUAY - 1 ? paving(x, z) : B.Ashlar); for (let y = QUAY; y < QUAY + 4; y++) set(x, y, z, Math.hypot(x - TOWERS[0].x, z - TOWERS[0].z) <= 4.6 ? B.Ashlar : B.Air); } // (round the back of the tower)
  for (let x = 3140; x <= 3149; x++) for (let y = Math.min(G(x, 7430), 16) - 2; y <= QUAY; y++) set(x, y, 7430, y === QUAY ? B.Ashlar : B.RedBrick);
  for (const x of [3154.5, 3168.5]) { lamp(x, QUAY, 7439.4, 7, true); prop({ t: 'bollard', x: x + 4, y: QUAY, z: 7434.5 }); } for (const x of [3160, 3174.5]) furn('crate', x, QUAY, 7439, 0.3); furn('barrel', 3161.2, QUAY, 7439); furn('coil', 3176, QUAY, 7438.8); prop({ t: 'bench', x: 3180.5, y: QUAY, z: 7439.2, ry: N });

  // ---- Afloat
  prop({ t: 'ship', ship: 'carrack', x: 3164, y: 15.86, z: 7430.2, ry: 0, sails: 'furled', color: '#2f5a7a', hull: '#4a3a2a', text: '' });
  prop({ t: 'ship', ship: 'cog', x: 3112, y: 15.86, z: 7445.6, ry: N, sails: 'furled', color: '#4a6a3a' }); prop({ t: 'ship', ship: 'carrack', x: 3084, y: 15.86, z: 7474.4, ry: 0, sails: 'furled', color: '#7a2a1e', hull: '#2e2620' });
  prop({ t: 'ship', ship: 'smack', x: 3126, y: 15.86, z: 7444, ry: 0.05, sails: 'furled', color: '#c86a3a' }); prop({ t: 'ship', ship: 'smack', x: 3132, y: 15.86, z: 7474, ry: N + 0.1, sails: 'furled', color: '#2f528f' });
  for (const [x, z, ry] of [[3072, 7444, 0.1], [3079, 7444.4, 3.0], [3092, 7443.6, 0.05], [3068, 7476, 0.2], [3040, 7461, 1.6], [3096.4, 7446.4, 1.2]]) prop({ t: 'boat', x, y: 15.7, z, ry });

  // ---- The quays' own things, and the bank's
  prop({ t: 'crane', x: 3090.5, y: QUAY, z: 7438.5, ry: W }); for (const [x, z, c] of [[3103.5, 7434.5, '#3a6a8a'], [3108.5, 7435.2, '#c8a050'], [3118, 7434.6, '#a8382c']] as const) prop({ t: 'stall', x, y: QUAY, z, ry: N, color: c });
  for (const [x, z, l] of [[3123.5, 7437, 4], [3131, 7436.4, 4], [3070.5, 7439, 3]]) prop({ t: 'netRack', x, y: QUAY, z, ry: 0, len: l }); for (const [x, z] of [[3134, 7430.6], [3135.2, 7431], [3134.6, 7432.1], [3138, 7486]]) prop({ t: 'lobsterPots', x, y: QUAY, z });
  for (const x of [3075, 3086.5, 3101.5, 3121.5, 3136]) lamp(x, QUAY, 7432.5, 8, true); for (const x of [3070.5, 3095, 3125.4, 3138]) lamp(x, QUAY, 7481.5, 8, true);
  for (const [x, z, it] of [[3087.5, 7436, 'crate'], [3088.3, 7436.6, 'crate'], [3093.6, 7437.4, 'barrel'], [3094.4, 7437.0, 'barrel'], [3076, 7437.6, 'crate'], [3102.6, 7484, 'barrel'], [3066, 7482, 'crate']] as const) furn(it, x, QUAY, z, x % 1);
  for (const x of [3046.5, 3060.5]) lamp(x, UPPER, 7441.6, 7, true); for (const x of [3062, 3077, 3094.5, 3117.5]) lamp(x, UPPER, 7411, 8, true); lamp(3048.5, UPPER, 7479.5, 7, true); lamp(3059, UPPER, 7502, 7, true);
  prop({ t: 'washLine', x: 3066, y: UPPER, z: 7414.5, ry: 0, len: 5 }); prop({ t: 'washLine', x: 3080, y: UPPER, z: 7415, ry: 0, len: 6 }); prop({ t: 'netRack', x: 3090, y: UPPER, z: 7414, ry: 0, len: 5 }); for (const x of [3098, 3104, 3110]) prop({ t: 'bench', x, y: UPPER, z: 7416.6, ry: S }); prop({ t: 'well', x: 3059.5, y: UPPER, z: 7411.5 });
  for (const [x, z] of [[3066, 7393], [3084, 7392.4]]) { for (let dx = -3; dx <= 3; dx++) for (const dz of [0, 1]) { const y = G(x + dx, z + dz); set(x + dx, Math.max(y, 1) - 1, z + dz, B.Farmland); } prop({ t: 'bedPlants', x: x + 0.5, y: G(x, z), z: z + 1, len: 6, tint: 1 }); }
  prop({ t: 'sign', x: 3047.5, y: UPPER, z: 7404, ry: W, text: 'AMBRY MOUTH' }); prop({ t: 'sign', x: 3050.8, y: UPPER, z: 7441.6, ry: N, text: 'THE WEIGH\nEverything crosses the scales' });
  // the road's last yards, from where it used to stop
  for (let i = 0; i <= 60; i++) { const t = i / 60, x = 3018 + 34 * t, z = 7399 + 8 * t; for (let o = -2; o <= 2; o++) { const xx = Math.floor(x), zz = Math.floor(z + o), y = G(xx, zz); if (xx < 3040) set(xx, y - 1, zz, paving(xx, zz)); } }
}
