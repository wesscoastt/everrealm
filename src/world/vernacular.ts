import { B, isPlaster } from './blocks';
import { hash2 } from './noise';
import { landAt } from './land';
import { regionAt } from './terrain';
import type { GableSkin, RoofLook, RoofMat } from './houseRoofs';
import type { FrontId, HouseOpts } from './sites';

// How each country of the Charter Counties builds. The first towns were all one house, timber and plaster under one of
// four roofs, from the snow to the salt marsh. People build of what's lying about and against what the weather does:
// squared logs and steep shakes where it snows, limewashed stone roped down on the Gannet Cliffs, tarred boards and
// reed on the Levels, granite and turf on the Moor, jettied streets in Ansbury, brick at the Works. sites.house asks
// here before it builds; anything a builder says outright (a white front, a bank, a chapel's stone) it keeps.
// (Pure: the world workers import it.)

export type Country = 'snow' | 'gannet' | 'wrath' | 'tolmen' | 'works' | 'port' | 'capital' | 'turnpike' | 'wood';

/** Ansbury, the old town and the new, inside its outer wall (roughly: the ribbons outside it are the Turnpike's). */
const CAPITAL = { x: 820, z: 300, r: 190 };

export function countryAt(x: number, z: number, base: number): Country | null {
  if (landAt(x, z) !== 'counties') return null;
  const r = regionAt(x, z).a;
  if (r === 'starfall') return base >= 54 ? 'snow' : 'turnpike';
  if (r === 'gannet' || r === 'wrath' || r === 'tolmen') return r;
  if (r === 'redstone') return 'works';
  if (r === 'saltwind') return 'port';
  if (r === 'brambledeep') return 'wood';
  if (r === 'crownroad') return Math.hypot(x - CAPITAL.x, z - CAPITAL.z) < CAPITAL.r ? 'capital' : 'turnpike';
  return r === 'greenwake' ? 'turnpike' : null;
}

/** What a gable end is made of, going by the wall under it. */
export function gableFor(wall: number | undefined): GableSkin | undefined {
  if (wall === undefined || isPlaster(wall)) return undefined;
  return wall === B.Planks || wall === B.DarkPlanks ? 'boards' : wall === B.RedBrick ? 'brick' : wall === B.LimeRubble ? 'lime' : wall === B.LogWall ? 'logs' : wall === B.TarBoard ? 'tar' : wall === B.GraniteWall ? 'granite' : undefined;
}

/** A smithy's roof and its low walls. No straw over a forge, whatever the houses round it wear. */
export function forgeFor(x: number, z: number, base: number): { mat: RoofMat; roof: RoofLook; wall: number } {
  const land = countryAt(x, z, base), h = hash2(x, z, 1620);
  switch (land) {
    case 'snow': return { mat: 'shingle', roof: { cover: 'snow', skin: 'logs', pitch: 1.2 }, wall: B.GraniteWall };
    case 'gannet': return { mat: 'stonetile', roof: { cover: 'moss', skin: 'lime', shape: 'halfhip' }, wall: B.LimeRubble };
    case 'wrath': return { mat: 'russet', roof: { skin: 'tar', shape: 'halfhip' }, wall: B.RedBrick };
    case 'tolmen': return { mat: 'turf', roof: { skin: 'granite', pitch: 0.86 }, wall: B.GraniteWall };
    case 'works': return { mat: 'slate', roof: { skin: 'brick', shape: 'gambrel' }, wall: B.RedBrick };
    case 'port': return { mat: 'slate', roof: { skin: 'boards', shape: 'gambrel' }, wall: B.StoneBrick };
    case 'wood': return { mat: 'shingle', roof: { cover: 'moss', skin: 'logs' }, wall: B.Cobble };
    case 'turnpike': return { mat: h < 0.5 ? 'russet' : 'stonetile', roof: { cover: 'moss', shape: h < 0.3 ? 'halfhip' : 'gable' }, wall: B.Cobble };
    case 'capital': return { mat: 'russet', roof: { finial: 'spike' }, wall: B.StoneBrick };
    default: return { mat: 'slate', roof: {}, wall: B.StoneBrick };
  }
}

export interface Built { roof: RoofMat; opts: HouseOpts }

export function vernacular(x0: number, z0: number, w: number, d: number, floors: number, base: number, roof: RoofMat | undefined, door: 'n' | 's' | 'e' | 'w', o: HouseOpts): Built {
  const was: RoofMat = roof ?? 'red', land = countryAt(x0, z0, base);
  if (!land || o.front === 'white' || o.look) return { roof: was, opts: o };
  const h = (k: number) => hash2(x0, z0, 1600 + k), len = Math.max(w, d);
  const given = o.role === 'chapel' || o.role === 'bank', inn = o.role === 'inn', shed = o.role === 'store' || o.role === 'workshop';
  const look: RoofLook = {}, opts: HouseOpts = { ...o, look };
  let r: RoofMat = was;
  const put = (wall: number, front: FrontId) => { if (given || o.front) return; opts.wall = wall; opts.front = front; };
  // The front gable: over the door of an inn, a hall or a long house, off to one side
  const eaves = w >= d ? door === 's' || door === 'n' : door === 'e' || door === 'w', slope = door === 's' || door === 'e' ? 1 : -1;
  const cross = (p: number) => { if (eaves && len >= 8 && (inn || h(1) < p) && !given) { look.cross = slope; look.crossAt = inn && len >= 10 ? (h(2) < 0.5 ? -0.2 : 0.2) : 0; } };

  switch (land) {
    case 'snow':
      r = 'shingle'; look.pitch = 1.24; look.cover = 'snow';
      if (o.wall !== B.StoneBrick || h(3) < 0.72) put(B.LogWall, 'log'); else put(B.GraniteWall, 'granite');
      cross(0.3); if (given || inn || len >= 9 || h(4) < 0.25) look.finial = 'beast';
      opts.stack = B.GraniteWall;
      break;
    case 'gannet':
      if (h(3) < 0.24 && !given) { r = 'stonetile'; look.cover = 'moss'; look.shape = 'halfhip'; } else { r = 'oldthatch'; look.cover = 'roped'; look.shape = h(4) < 0.6 ? 'hip' : 'halfhip'; look.pitch = 0.92; }
      if (h(5) < 0.8) put(B.LimeRubble, 'limed'); else put(B.GraniteWall, 'granite');
      if (inn) { r = 'oldthatch'; look.cover = 'roped'; look.shape = 'halfhip'; cross(0); }
      opts.stack = B.LimeRubble;
      break;
    case 'wrath':
      r = 'reed'; look.pitch = 1.14; look.shape = h(4) < 0.35 ? 'hip' : h(4) < 0.85 ? 'halfhip' : 'gable';
      if (h(5) < 0.72 || shed) put(B.TarBoard, 'tarred'); else put(h(6) < 0.5 ? B.OchrePlaster : B.Plaster, 'framed');
      cross(0.2); opts.stack = B.RedBrick;
      break;
    case 'tolmen':
      r = h(3) < 0.44 ? 'turf' : h(3) < 0.76 ? 'stonetile' : 'oldthatch';
      if (given) r = 'stonetile'; else if (inn) r = 'oldthatch';
      look.shape = r === 'turf' ? 'gable' : h(4) < 0.5 ? 'halfhip' : 'gable'; if (r === 'turf') look.pitch = 0.84; if (r === 'stonetile') look.cover = 'moss';
      put(B.GraniteWall, 'granite'); cross(0.12); opts.stack = B.GraniteWall;
      break;
    case 'works':
      if (was === 'thatch') r = 'russet';
      if ((shed || o.wall === B.Planks) && !given) { if (h(4) < 0.45) look.shape = 'gambrel'; if (h(5) < 0.4 && !o.front) { opts.wall = B.TarBoard; opts.front = 'tarred'; } }
      if (h(6) < 0.7) opts.stack = B.RedBrick;
      cross(0.18);
      break;
    case 'port':
      if (was === 'thatch') r = 'shingle'; else if (was === 'slate') r = h(3) < 0.34 ? 'shingle' : 'slate'; else if (was === 'red') r = h(3) < 0.5 ? 'russet' : 'red';
      if (o.wall === B.Planks || shed) { if (h(4) < 0.5) look.shape = 'gambrel'; if (h(5) < 0.3 && !o.front && !given) { opts.wall = B.TarBoard; opts.front = 'tarred'; } }
      else if (h(4) < 0.22) look.shape = 'hip'; else if (h(4) < 0.45) look.shape = 'halfhip';
      cross(0.22); if (h(6) < 0.5) opts.stack = B.RedBrick;
      if (floors > 1 && h(7) < 0.22 && isPlaster(o.wall ?? B.Plaster) && !given) opts.jetty = true;
      break;
    case 'capital':
      // (no straw inside the walls: the Charter's fire law. The blue slates are for whoever can pay for them)
      if (was === 'thatch') r = h(3) < 0.5 ? 'russet' : 'stonetile'; else if (was === 'blue') r = h(3) < 0.42 ? 'blue' : h(3) < 0.75 ? 'russet' : 'slate'; else if (was === 'red') r = h(3) < 0.4 ? 'red' : 'russet'; else r = h(3) < 0.4 ? 'stonetile' : 'slate';
      if (isPlaster(o.wall ?? B.Plaster) && floors > 1 && !given && h(7) < 0.68) opts.jetty = true;
      else if (!isPlaster(o.wall ?? B.Plaster) && h(4) < 0.3 && !given) look.shape = 'hip';
      else if (h(4) < 0.3) look.shape = 'halfhip';
      if (look.shape !== 'hip') cross(0.42);
      if (look.cross || given || h(8) < 0.2) look.finial = 'spike';
      if (h(6) < 0.66) opts.stack = B.RedBrick;
      break;
    case 'wood':
      r = given ? 'stonetile' : h(3) < 0.66 ? 'shingle' : 'oldthatch'; look.cover = r === 'oldthatch' ? undefined : 'moss'; look.shape = h(4) < 0.55 ? 'halfhip' : 'gable'; look.pitch = 1.08;
      if (h(5) < 0.6) put(B.LogWall, 'log');
      cross(0.25);
      break;
    default:
      if (was === 'thatch') r = h(3) < 0.72 ? 'thatch' : 'oldthatch'; else if (was === 'red') r = h(3) < 0.62 ? 'russet' : 'red'; else if (was === 'slate' || was === 'blue') r = h(3) < 0.55 ? 'stonetile' : was;
      if (shed && h(4) < 0.5) look.shape = 'gambrel'; else look.shape = h(4) < 0.5 ? 'halfhip' : h(4) < 0.62 ? 'hip' : 'gable';
      if (r === 'russet' || r === 'stonetile' || r === 'slate') { if (h(9) < 0.6) look.cover = 'moss'; }
      if (look.shape !== 'hip') cross(0.26);
      if (floors > 1 && h(7) < 0.4 && isPlaster(o.wall ?? B.Plaster) && !given) opts.jetty = true;
      if (h(6) < 0.35) opts.stack = B.RedBrick;
  }
  if (given && look.shape === 'gambrel') look.shape = 'gable';
  const s = gableFor(opts.wall); if (s) look.skin = s;
  return { roof: r, opts };
}
