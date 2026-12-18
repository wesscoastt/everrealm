import { B, isSolid } from './blocks';
import { hash2 } from './noise';
import { SHAPE } from './shapes';
import { GX, GY, GZ, PX, PZ, SHELL, SPOTS, WATERLINE, gidx, setGammerGrid } from './gammer';

// Gammer's shell and Scutton, the village on it, built block by block in her own frame (world/gammer.ts: x along
// her from tail to head, z across her, y up from her keel; the sea's surface is row WATERLINE). Built once; the game
// meshes it (game/Gammer.ts) and the walker collides with it. The layout, and why it's light (timber, reed and canvas,
// and only the Trim House in stone), is in docs/GAMMER.md.
//
// Her body parts that move (head, flippers, tail) are their own little grids (buildPart below): they're only drawn,
// never stood on, so the Back keeps its feet when she turns her head.

/** A prop set on her deck (game/Gammer.ts makes each from world/props.ts): where, which way, and what. */
export interface DeckProp { t: string; x: number; y: number; z: number; ry?: number; n?: number; s?: string }

export interface GammerBuilt {
  data: Uint8Array;
  shp: Uint8Array;
  props: DeckProp[];
}

const ELL = (x: number, z: number) => (x / SHELL.a) ** 2 + (z / SHELL.b) ** 2;
/** The shell's top (the row of its last solid block) at a column, or -1 off the shell. */
export function shellTop(x: number, z: number): number {
  const r2 = ELL(x + 0.5, z + 0.5);
  if (r2 >= 1) return -1;
  return Math.round(SHELL.rim + (SHELL.crown - SHELL.rim) * (1 - r2));
}

// The scutes (her shell's plates): five down her spine, four either side, and the marginal ring round the rim.
const VERT: [number, number][] = [[40, 0], [19, 0], [-2, 0], [-23, 0], [-43, 0]];
const COST: [number, number][] = [[31, 23], [10, 25], [-12, 25], [-33, 22], [31, -23], [10, -25], [-12, -25], [-33, -22]];
const SCUTES = [...VERT, ...COST];

let built: GammerBuilt | null = null;

export function buildGammer(): GammerBuilt {
  if (built) return built;
  const data = new Uint8Array(GX * GY * GZ), shp = new Uint8Array(GX * GY * GZ);
  const props: DeckProp[] = [];
  const inG = (x: number, y: number, z: number) => x + PX >= 0 && z + PZ >= 0 && y >= 0 && x + PX < GX && z + PZ < GZ && y < GY;
  const set = (x: number, y: number, z: number, id: number, sh = 0) => { if (!inG(x, y, z)) return; const k = gidx(x + PX, y, z + PZ); data[k] = id; shp[k] = sh; };
  const get = (x: number, y: number, z: number) => (inG(x, y, z) ? data[gidx(x + PX, y, z + PZ)] : 0);
  const fill = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, id: number, sh = 0) => {
    for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) set(x, y, z, id, sh);
  };
  /** The deck's top under a column now (after building): the last solid block's row, scanning down. */
  const top = (x: number, z: number, from = GY - 1) => { for (let y = from; y >= 0; y--) if (isSolid(get(x, y, z))) return y; return -1; };
  /** The floor under a column on the deck: looked for from a little over her shell, so never on a roof's eaves. */
  const floorAt = (x: number, z: number) => { const t = shellTop(Math.floor(x), Math.floor(z)); return top(Math.floor(x), Math.floor(z), t < 0 ? GY - 1 : t + 3) + 1; };
  const prop = (t: string, x: number, z: number, ry = 0, extra: Partial<DeckProp> = {}) => props.push({ t, x: x + 0.5, y: floorAt(x, z), z: z + 0.5, ry, ...extra });
  const spot = (name: string, x: number, z: number) => { SPOTS[name] = [x + 0.5, floorAt(x, z), z + 0.5]; };

  // ---------------------------------------------------------------- the shell
  for (let z = -PZ; z < GZ - PZ; z++) for (let x = -PX; x < GX - PX; x++) {
    const t = shellTop(x, z);
    if (t < 0) continue;
    const r2 = ELL(x + 0.5, z + 0.5);
    // her underside: a shallow bowl, the keel at row 0 in the middle, curving up under the rim (below the waterline
    // her flank is tucked in under the rim's lip, as a turtle's is)
    const bottom = Math.round(7 * r2 * r2);
    if (r2 > 0.86 && bottom > 1) { for (let y = Math.max(bottom, 9); y <= t; y++) set(x, y, z, B.Scute); }
    else for (let y = bottom; y <= t; y++) set(x, y, z, B.Scute);
    // the plates: which scute this column is in, and a seam where two meet
    let d1 = Infinity, d2 = Infinity;
    for (const [sx, sz] of SCUTES) { const d = Math.hypot(x + 0.5 - sx, z + 0.5 - sz); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
    const marginal = r2 > 0.8;
    const ang = Math.atan2(z + 0.5, x + 0.5), ring = Math.abs(((ang / (Math.PI * 2)) * 24 + 24) % 1 - 0.5) > 0.46;
    const seam = (!marginal && d2 - d1 < 1.3) || (marginal && (ring || Math.abs(r2 - 0.8) < 0.025));
    set(x, t, z, seam ? B.ScuteSeam : B.Scute);
    // barnacles along the rim and down her flanks, thicker toward the water
    if (r2 > 0.9) for (let y = Math.max(0, t - 6); y <= t; y++) if (get(x, y, z) && hash2(x * 7 + y, z, 811) < (r2 - 0.9) * 6 + (y < WATERLINE + 2 ? 0.35 : 0)) set(x, y, z, B.Barnacle);
  }
  // her brow, over the neck: the shell runs on forward over it a little and is worn smooth where the Back sits to watch her
  for (let z = -9; z <= 9; z++) for (let x = 56; x <= 63; x++) {
    const lip = 12 - Math.floor((x - 56) / 3) - (Math.abs(z) > 6 ? 1 : 0);
    for (let y = 9; y <= lip; y++) set(x, y, z, y === lip ? B.Scute : B.Hide);
  }

  // ---------------------------------------------------------------- the walks
  /** Lay a walk of planks along the deck from a to b, w wide, following her curve; steps where it climbs. */
  const walk = (ax: number, az: number, bx: number, bz: number, w: number, id = B.Planks) => {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az));
    for (let i = 0; i <= n; i++) {
      const cx = ax + ((bx - ax) * i) / n, cz = az + ((bz - az) * i) / n;
      for (let o = -Math.floor(w / 2); o <= Math.floor((w - 1) / 2); o++) {
        const nx = Math.abs(bz - az) > Math.abs(bx - ax) ? o : 0, nz = nx ? 0 : o;
        const x = Math.round(cx + nx), z = Math.round(cz + nz), t = shellTop(x, z);
        if (t < 0) continue;
        if (get(x, t + 1, z) === 0) set(x, t, z, id);
      }
    }
  };
  walk(-54, 0, 55, 0, 3); // the spine walk, tail to brow
  walk(0, 0, 0, 43, 3); // the landing walk
  walk(-24, 0, -24, -30, 2); // to the school
  walk(22, 0, 22, 32, 2); // to the smokehouse and the net loft
  walk(-38, 0, -38, 28, 2); // to the goats and the garden

  // ---------------------------------------------------------------- buildings
  /**
   * A house on her slope: a level floor at the plot's middle height, its downhill side underpinned with timber,
   * walls of `wall` on a frame of `post`, a door on side `door` (0 +x, 1 -x, 2 +z, 3 -z), windows, and a gable roof
   * of `roof` along x (or z), stepped with stair shapes.
   */
  type House = { x0: number; x1: number; z0: number; z1: number; h: number; wall: number; post: number; roof: number; door: 0 | 1 | 2 | 3; along?: 'x' | 'z'; floor?: number; win?: number; under?: number };
  const house = (o: House): number => {
    const mx = Math.round((o.x0 + o.x1) / 2), mz = Math.round((o.z0 + o.z1) / 2);
    const fy = shellTop(mx, mz) + 1; // the floor row
    // the plot: level it, cut into the uphill side, underpin the downhill side
    for (let z = o.z0 - 1; z <= o.z1 + 1; z++) for (let x = o.x0 - 1; x <= o.x1 + 1; x++) {
      const t = shellTop(x, z);
      if (t < 0) continue;
      for (let y = fy; y <= t; y++) set(x, y, z, 0);
      const edge = x < o.x0 || x > o.x1 || z < o.z0 || z > o.z1;
      for (let y = t + 1; y < fy; y++) set(x, y, z, edge ? B.Scute : o.under ?? B.DarkPlanks);
      if (!edge) set(x, fy - 1, z, o.floor ?? B.Planks);
      else if (t < fy - 1) set(x, fy - 1, z, B.ScuteSeam);
    }
    const H = o.h;
    for (let y = fy; y < fy + H; y++) for (let z = o.z0; z <= o.z1; z++) for (let x = o.x0; x <= o.x1; x++) {
      const ex = x === o.x0 || x === o.x1, ez = z === o.z0 || z === o.z1;
      if (!ex && !ez) continue;
      const corner = ex && ez;
      set(x, y, z, corner || y === fy + H - 1 ? o.post : o.wall);
    }
    // windows: one block, at head height, every third block along the long walls
    const winY = fy + 1;
    for (let x = o.x0 + 2; x < o.x1 - 1; x += 3) { set(x, winY, o.z0, o.win ?? B.Glass); set(x, winY, o.z1, o.win ?? B.Glass); }
    for (let z = o.z0 + 2; z < o.z1 - 1; z += 3) { set(o.x0, winY, z, o.win ?? B.Glass); set(o.x1, winY, z, o.win ?? B.Glass); }
    // the door: two high, in the middle of its side
    const [dx, dz] = o.door === 0 ? [o.x1, mz] : o.door === 1 ? [o.x0, mz] : o.door === 2 ? [mx, o.z1] : [mx, o.z0];
    set(dx, fy, dz, 0); set(dx, fy + 1, dz, 0);
    const [sx, sz] = o.door === 0 ? [1, 0] : o.door === 1 ? [-1, 0] : o.door === 2 ? [0, 1] : [0, -1];
    // a step down to the deck outside the door, if the deck's low there
    const out = shellTop(dx + sx, dz + sz);
    for (let y = out + 1; y < fy; y++) set(dx + sx, y, dz + sz, B.Planks);
    for (let y = fy; y < fy + 3; y++) set(dx + sx, y, dz + sz, 0);
    // the roof: a gable along its long side, stair-shaped courses climbing to a ridge
    const alongX = (o.along ?? (o.x1 - o.x0 >= o.z1 - o.z0 ? 'x' : 'z')) === 'x';
    const span = alongX ? o.z1 - o.z0 + 2 : o.x1 - o.x0 + 2;
    const rise = Math.ceil(span / 2);
    for (let k = 0; k < rise; k++) {
      const y = fy + H + k;
      if (alongX) {
        const za = o.z0 - 1 + k, zb = o.z1 + 1 - k;
        for (let x = o.x0 - 1; x <= o.x1 + 1; x++) {
          if (za < zb) { set(x, y, za, o.roof, SHAPE.stair + 2); set(x, y, zb, o.roof, SHAPE.stair + 3); }
          else set(x, y, za, o.roof, SHAPE.slab);
          for (let z = za + 1; z < zb; z++) if (x === o.x0 || x === o.x1) set(x, y, z, o.wall); // the gable ends
        }
      } else {
        const xa = o.x0 - 1 + k, xb = o.x1 + 1 - k;
        for (let z = o.z0 - 1; z <= o.z1 + 1; z++) {
          if (xa < xb) { set(xa, y, z, o.roof, SHAPE.stair + 0); set(xb, y, z, o.roof, SHAPE.stair + 1); }
          else set(xa, y, z, o.roof, SHAPE.slab);
          for (let x = xa + 1; x < xb; x++) if (z === o.z0 || z === o.z1) set(x, y, z, o.wall);
        }
      }
    }
    // a water butt at a corner, fed off the roof (the Back drinks the rain: there's no well on a turtle)
    prop('barrel', o.door === 2 || o.door === 3 ? o.x1 + 1 : mx + 2, o.door === 0 || o.door === 1 ? o.z1 + 1 : (o.door === 2 ? o.z1 + 1 : o.z0 - 1), 0, { s: 'water' });
    return fy;
  };

  // The Trim House, on her crown: the one stone house on the Back, black and white, over the Hollow where the ballast lies
  const trimFloor = house({ x0: -6, x1: 4, z0: -4, z1: 4, h: 5, wall: B.Whitestone, post: B.Blackstone, roof: B.Blackstone, door: 2, floor: B.Flagstone, win: B.Bars });
  spot('trimDoor', -1, 6);
  spot('agnes', -1, 7);
  props.push({ t: 'bellFrame', x: 6.5, y: shellTop(6, 6) + 1, z: 6.5, ry: 0 });
  spot('galePoint', -1, 5);

  // The Hollow, inside her shell under the crown: the ballast bays, nine down each side, and the stair down to it
  // from the Trim House floor
  const HOLLOW = 17;
  fill(-26, -9, HOLLOW + 1, HOLLOW + 6, -6, 6, 0);
  fill(-26, -9, HOLLOW, HOLLOW, -6, 6, B.Planks);
  for (let x = -26; x <= -9; x++) for (const z of [-7, 7]) for (let y = HOLLOW + 1; y <= HOLLOW + 6; y++) set(x, y, z, B.ScuteSeam);
  // the bays: an alcove each, with its stone of black or the bare scraped boards where one was taken
  const TAKEN = new Set([1, 4, 5, 8, 10, 13, 16]);
  for (let i = 0; i < 18; i++) {
    const x = -25 + (i % 9) * 2, z = i < 9 ? -7 : 7;
    for (let y = HOLLOW + 1; y <= HOLLOW + 3; y++) set(x, y, z, 0);
    set(x, HOLLOW, z, B.Planks);
    set(x, HOLLOW + 1, z, TAKEN.has(i) ? 0 : B.Blackstone);
  }
  spot('bays', -17, 0);
  props.push({ t: 'hangingLamp', x: -12.5, y: HOLLOW + 6, z: 0.5 }, { t: 'hangingLamp', x: -22.5, y: HOLLOW + 6, z: 0.5 });
  props.push({ t: 'ledger', x: -9.5, y: HOLLOW + 1, z: -4.5, ry: Math.PI / 2 });
  // the stair: down from the Trim House floor along -x, two wide, twelve steps, then along the Hollow's floor
  for (let k = 1; k <= trimFloor - (HOLLOW + 1); k++) {
    const x = 3 - k, fy = trimFloor - k;
    for (const z of [-3, -2]) {
      set(x, fy - 1, z, B.DarkPlanks, SHAPE.stair + 1 - 1);
      for (let y = fy; y <= fy + 3; y++) set(x, y, z, 0);
    }
  }
  // (the last steps come out under the Hollow's end wall: open it)
  for (let x = -12; x <= -8; x++) for (const z of [-3, -2]) for (let y = HOLLOW + 1; y <= HOLLOW + 4; y++) set(x, y, z, 0);
  for (let x = -12; x <= -8; x++) for (const z of [-3, -2]) set(x, HOLLOW, z, B.Planks);

  // Agnes Scutt's cottage, beside the Trim House to the bow: blue wash, her shutters, her chair at the door
  house({ x0: 8, x1: 15, z0: -12, z1: -6, h: 4, wall: B.BluePlaster, post: B.Timber, roof: B.Thatch, door: 2 });
  props.push({ t: 'shutter', x: 11.5, y: shellTop(11, -5) + 2, z: -5.4, s: '#2a4a7a' });

  // The Long Room, toward the tail: the Back's meeting hall, dark timber and reed, long enough for every family
  const lrFloor = house({ x0: -46, x1: -30, z0: -5, z1: 4, h: 5, wall: B.DarkPlanks, post: B.OakLog, roof: B.Thatch, door: 0, along: 'x' });
  for (const [x, z] of [[-42, -2], [-38, -2], [-34, -2], [-42, 1], [-38, 1], [-34, 1]]) props.push({ t: 'bench', x: x + 0.5, y: lrFloor, z: z + 0.5, ry: Math.PI / 2, n: 3 });
  props.push({ t: 'fireplace', x: -45, y: lrFloor, z: 0, ry: Math.PI / 2 });
  spot('longRoom', -28, 0);
  // The Homecoming's places in the Long Room (data/content/gammerHome.ts): Agnes at the pot by the fire, Hep on the
  // bench nearest it, Mercy leading the singing mid-room, Fen by the door, and the two who play at the door end
  for (const [name, x, z] of [['hcPot', -43, -2], ['hcHep', -39, -1], ['hcMercy', -36, 3], ['hcFen', -32, 2], ['hcFiddle', -34, -4], ['hcDrum', -32, -4], ['hcMiddle', -38, 0]] as const) SPOTS[name] = [x + 0.5, lrFloor, z + 0.5];

  // The schoolroom on her port side: ochre wash, the Round chalked on a board by the door
  house({ x0: -30, x1: -19, z0: -34, z1: -27, h: 4, wall: B.OchrePlaster, post: B.Timber, roof: B.Thatch, door: 2 });
  spot('mercy', -23, -24);
  spot('roundBoard', -21, -25);
  props.push({ t: 'noticeBoard', x: -20.5, y: shellTop(-20, -25) + 1, z: -25.0, ry: 0 });

  // The smokehouse and the net loft on her starboard side, toward the head
  house({ x0: 16, x1: 22, z0: 26, z1: 32, h: 5, wall: B.Planks, post: B.Timber, roof: B.Thatch, door: 1 });
  props.push({ t: 'smokeRack', x: 13.5, y: shellTop(13, 30) + 1, z: 30.5, ry: Math.PI / 2, n: 3 });
  house({ x0: 26, x1: 34, z0: 18, z1: 25, h: 5, wall: B.RosePlaster, post: B.Timber, roof: B.Thatch, door: 1 });
  props.push({ t: 'netRack', x: 24.5, y: shellTop(24, 22) + 1, z: 22.5, ry: Math.PI / 2, n: 3 });
  props.push({ t: 'lobsterPots', x: 24.5, y: shellTop(24, 27) + 1, z: 27.5 });

  // Hep Bligh's, nearest the brow: small, green, leaning a little, a gull on its ridge every morning
  house({ x0: 42, x1: 48, z0: 8, z1: 13, h: 4, wall: B.MintPlaster, post: B.Timber, roof: B.Thatch, door: 3 });
  spot('hep', 58, 0);
  spot('eye', 60, 4);
  props.push({ t: 'bench', x: 55.5, y: shellTop(55, 0) + 1, z: 0.5, ry: -Math.PI / 2, n: 2 });

  // The lookout on her forward spine plate: a stair up to a railed platform, the horn they blow coming in
  {
    const bx = 34, bz = -8, fy = shellTop(bx, bz) + 1, P = fy + 7;
    fill(bx - 1, bx + 1, fy - 1, P - 1, bz - 1, bz + 1, B.Timber);
    fill(bx - 2, bx + 2, P, P, bz - 2, bz + 2, B.Planks);
    // the rail round the platform, open where the stair comes up
    for (let x = bx - 2; x <= bx + 2; x++) for (const z of [bz - 2, bz + 2]) set(x, P + 1, z, B.Planks, SHAPE.wall);
    for (let z = bz - 1; z <= bz + 1; z++) set(bx + 2, P + 1, z, B.Planks, SHAPE.wall);
    for (const z of [bz - 1, bz + 1]) set(bx - 2, P + 1, z, B.Planks, SHAPE.wall);
    // the stair: one flight up from the spine side, eight steps, each on its own timber
    for (let k = 1; k <= 8; k++) {
      const x = bx - 11 + k, row = fy - 1 + k, t = shellTop(x, bz);
      if (t >= row) continue;
      for (let y = t + 1; y < row; y++) set(x, y, bz, B.DarkPlanks);
      set(x, row, bz, B.Planks, SHAPE.stair + 0);
      for (let y = row + 1; y <= row + 3; y++) set(x, y, bz, 0);
    }
    SPOTS.fen = [bx + 0.5, P + 1, bz + 0.5];
    props.push({ t: 'spyglass', x: bx + 1.5, y: fy + 9, z: bz + 1.2, ry: 0 });
  }

  // The goats' pen and the garden in tubs on her port quarter: soil carried aboard a sack at a time, two hundred years
  {
    const gx = -40, gz = 20;
    for (let x = gx - 4; x <= gx + 4; x++) for (const z of [gz - 3, gz + 3]) { const t = shellTop(x, z); if (t > 0) set(x, t + 1, z, B.OakLog, SHAPE.wall); }
    for (let z = gz - 3; z <= gz + 3; z++) for (const x of [gx - 4, gx + 4]) { const t = shellTop(x, z); if (t > 0 && !(x === gx + 4 && z === gz)) set(x, t + 1, z, B.OakLog, SHAPE.wall); }
    for (let z = gz - 2; z <= gz + 2; z++) for (let x = gx - 3; x <= gx + 3; x++) { const t = shellTop(x, z); if (t > 0) set(x, t, z, B.Hay); }
    props.push({ t: 'hayRack', x: gx - 2.5, y: shellTop(gx - 3, gz) + 1, z: gz + 0.5, ry: Math.PI / 2 });
    props.push({ t: 'trough', x: gx + 1.5, y: shellTop(gx + 1, gz - 2) + 1, z: gz - 1.5 });
    SPOTS.goats = [gx + 0.5, shellTop(gx, gz) + 1, gz + 0.5];
    for (let i = 0; i < 6; i++) props.push({ t: 'planter', x: -30.5 + i * 2, y: shellTop(-30 + i * 2, 30) + 1, z: 30.5, n: i });
    // a patch of turf laid on the shell where the children play: sod brought from Cala Roja
    for (let z = 10; z <= 20; z++) for (let x = -24; x <= -10; x++) {
      if (((x + 17) / 8) ** 2 + ((z - 15) / 6) ** 2 > 1) continue;
      const t = shellTop(x, z);
      if (t > 0 && get(x, t + 1, z) === 0 && get(x, t, z) !== B.Planks) set(x, t, z, B.Grass);
    }
  }

  // The boat shed by the landing, the jolly boat on her cradle
  house({ x0: 8, x1: 14, z0: 32, z1: 37, h: 4, wall: B.Planks, post: B.Timber, roof: B.Thatch, door: 1 });

  // Ines Coll's tent at the tail: the Assembly's naturalist, aboard with her instruments
  spot('ines', -50, -6);
  props.push({ t: 'tent', x: -52.5, y: shellTop(-52, -10) + 1, z: -10.5, ry: Math.PI / 2 }, { t: 'table', x: -49.5, y: shellTop(-49, -8) + 1, z: -8.5, ry: 0 });

  // Drying lines of kelp and washing across the deck between the houses
  props.push({ t: 'washLine', x: -8.5, y: shellTop(-8, 18) + 1, z: 18.5, ry: Math.PI / 2, n: 5 });
  props.push({ t: 'washLine', x: 30.5, y: shellTop(30, -20) + 1, z: -20.5, ry: 0, n: 6 });
  props.push({ t: 'washLine', x: -14.5, y: shellTop(-14, -18) + 1, z: -18.5, ry: 0, n: 5 });

  // Lanterns along the spine walk and the landing walk, for the night watches
  for (const x of [-50, -26, -10, 14, 30, 50]) prop('lanternPost', x, 2);
  for (const z of [16, 30]) prop('lanternPost', 2, z);

  // ---------------------------------------------------------------- the landing
  // Out from her starboard rim amidships: a stage on piles, steps down to the water, the Back's boat tied up, and the
  // Assembly's notice nailed up where nobody can miss it
  {
    const rz = Math.ceil(SHELL.b * Math.sqrt(1 - (1 / SHELL.a) ** 2));
    for (let z = rz - 3; z <= rz + 6; z++) for (let x = -3; x <= 3; x++) {
      for (let y = shellTop(x, z) + 1; y <= 11; y++) if (shellTop(x, z) >= 0) set(x, y, z, 0);
      set(x, 11, z, B.Planks);
      if ((x === -3 || x === 3) && (z - rz) % 3 === 0) for (let y = 0; y < 11; y++) set(x, y, z, B.OakLog);
    }
    // the rail along the stage's sides
    for (let z = rz - 1; z <= rz + 6; z++) for (const x of [-4, 4]) set(x, 12, z, B.OakLog, SHAPE.wall);
    // steps down into the sea off the end
    for (let x = -2; x <= 2; x++) { set(x, 10, rz + 7, B.Planks); set(x, 9, rz + 8, B.Planks); set(x, 11, rz + 7, 0); }
    SPOTS.landing = [0.5, 12, rz + 2.5];
    SPOTS.dunstan = [2.5, 12, rz + 1.5];
    SPOTS.swim = [0.5, WATERLINE, rz + 11];
    props.push({ t: 'boat', x: -6.5, y: WATERLINE - 0.1, z: rz + 4.5, ry: 0 });
    props.push({ t: 'ropeCoil', x: 2.5, y: 12, z: rz + 5.5 }, { t: 'crate', x: -2.5, y: 12, z: rz + 0.5 }, { t: 'fishBox', x: -2.5, y: 12, z: rz + 3.5 });
  }

  // ---------------------------------------------------------------- the stern stage
  // Jory Bligh's, off her port quarter: he fished from it forty years, till the winter. Out over the sea a block lower
  // than her rim, so a line reaches the water, with a step down to it, a rail on three sides, his stool and his box.
  {
    const Z0 = -14, Z1 = -8, X0 = -63;
    for (let z = Z0; z <= Z1; z++) for (let x = X0; x <= -56; x++) {
      const deck = x === -56 ? 12 : 11;
      for (let y = deck + 1; y <= 17; y++) set(x, y, z, 0);
      set(x, deck, z, B.Planks);
      if (x === X0 && (z === Z0 || z === Z1 || z === -11)) for (let y = 0; y < deck; y++) set(x, y, z, B.OakLog);
    }
    for (let x = X0; x <= -59; x++) for (const z of [Z0 - 1, Z1 + 1]) { set(x, 11, z, B.Planks); set(x, 12, z, B.OakLog, SHAPE.wall); }
    for (let z = Z0 - 1; z <= Z1 + 1; z++) { set(X0 - 1, 11, z, B.Planks); set(X0 - 1, 12, z, B.OakLog, SHAPE.wall); }
    SPOTS.stern = [-60.5, 12, -10.5];
    SPOTS.jorySlate = [-58.5, 12, -13.5];
    props.push({ t: 'bench', x: -60.5, y: 12, z: -13.4, ry: Math.PI, n: 1 }, { t: 'fishBox', x: -57.5, y: 12, z: -8.5, ry: 0.3 }, { t: 'ropeCoil', x: -62.5, y: 12, z: -8.5 });
    props.push({ t: 'lanternPost', x: -63.5, y: 12, z: -13.5 });
  }

  // the Assembly's notice, on its post where the landing walk meets the stage
  spot('dues', 2, 39);
  prop('noticeBoard', 3, 39, -Math.PI / 2);

  // ---------------------------------------------------------------- the waterline marks, on her bow below the brow
  // Painted rings on the shell where her rim meets the water, one for each trimmer's mark, and the chalk of the last rounds
  for (let z = -6; z <= 6; z++) {
    const x = Math.floor(SHELL.a * Math.sqrt(1 - (z / SHELL.b) ** 2)) - 1;
    for (let y = WATERLINE; y <= WATERLINE + 3; y++) if (get(x, y, z)) set(x, y, z, (y - WATERLINE) % 2 ? B.Whitestone : B.ScuteSeam);
  }
  spot('marks', 52, 6);

  // Seats round the deck where people sit of an evening, and crates and barrels where work goes on
  prop('bench', 18, -14, 0, { n: 2 });
  prop('bench', -14, 26, Math.PI / 2, { n: 2 });
  prop('woodpile', 18, 36, 0, { n: 2 });
  prop('crate', 6, 38); prop('barrel', 5, 39);
  prop('crate', -20, -8); prop('barrel', -18, -8);

  built = { data, shp, props };
  setGammerGrid(data, isSolid);
  return built;
}

// ---------------------------------------------------------------- her body
/** A part of her that moves: its own little grid, its pivot (where it joins her, in its grid) and where that sits on her. */
export interface GammerPart { name: string; sx: number; sy: number; sz: number; data: Uint8Array; pivot: [number, number, number]; at: [number, number, number] }

export function buildParts(): GammerPart[] {
  const parts: GammerPart[] = [];
  const make = (name: string, sx: number, sy: number, sz: number, pivot: [number, number, number], at: [number, number, number], f: (x: number, y: number, z: number) => number) => {
    const data = new Uint8Array(sx * sy * sz);
    for (let y = 0; y < sy; y++) for (let z = 0; z < sz; z++) for (let x = 0; x < sx; x++) data[x + sx * (z + sz * y)] = f(x, y, z);
    parts.push({ name, sx, sy, sz, data, pivot, at });
  };
  // Her head and neck: the neck from under the brow, the head a long blunt wedge, the beak dark, an eye either side
  make('head', 34, 20, 22, [0, 8, 11], [58, 9, 0], (x, y, z) => {
    const cz = z - 11 + 0.5, cy = y - 8 + 0.5;
    const neck = x < 14 && (cy / 6.5) ** 2 + (cz / 7.5) ** 2 < 1;
    const hx = x - 22, head = (hx / 11) ** 2 + ((cy - 2 - hx * 0.08) / 7) ** 2 + (cz / 8.5) ** 2 < 1;
    if (!neck && !head) return 0;
    if (head && x > 29 && cy < 2) return B.ScuteSeam; // the beak
    if (head && Math.abs(Math.abs(cz) - 6.5) < 1.2 && Math.abs(cy - 4) < 1.2 && x > 21 && x < 25) return Math.abs(cy - 4) < 0.6 && Math.abs(Math.abs(cz) - 6.5) < 0.6 ? B.Blackstone : B.Whitestone;
    if (head && cy > 4.5 && x > 16) return B.Scute; // the plates on top of her head
    return B.Hide;
  });
  // Her flippers: long and flat, a scute-edged leading edge; front pair big, hind pair small
  const flipper = (name: string, len: number, chord: number, side: 1 | -1, at: [number, number, number]) => make(name, chord, 4, len, [Math.floor(chord / 2), 2, side > 0 ? 0 : len - 1], at, (x, y, z) => {
    const along = side > 0 ? z : len - 1 - z, k = along / len;
    const w = chord * (0.55 + 0.45 * Math.sin(Math.min(1, k * 1.4) * Math.PI * 0.9)) * (1 - k * 0.5);
    const off = k * chord * 0.35, cx = x - chord / 2 + off;
    if (Math.abs(cx) > w / 2 || Math.abs(y - 2) > 1.5 - k) return 0;
    return cx > w / 2 - 1.2 ? B.Scute : B.Hide;
  });
  flipper('frontR', 44, 14, 1, [30, 7, 30]);
  flipper('frontL', 44, 14, -1, [30, 7, -30]);
  flipper('hindR', 22, 10, 1, [-44, 6, 24]);
  flipper('hindL', 22, 10, -1, [-44, 6, -24]);
  make('tail', 14, 6, 8, [13, 3, 4], [-58, 6, 0], (x, y, z) => ((x - 13) / 14) ** 2 + ((y - 3) / 3) ** 2 + ((z - 4) / (1.5 + x * 0.2)) ** 2 < 1 ? B.Hide : 0);
  return parts;
}
