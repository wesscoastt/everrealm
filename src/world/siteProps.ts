import { looseHere, marketRoof, towerCap } from './filmSets';
import { bellTent, bunting, campEdge, coveredWagon, logSeat, weaponRack, type CampEdge } from './campProps';
import { lightShaft, motes, waterfall } from './underProps';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as P from './props';
import { addDoorHood, addHouseRoof, roofSkin } from './houseRoofs';
import { MONUMENTS } from '../data/monuments';
import { addConeVolume } from './roofVolumes';
import { waymarkShrine } from './shrines';
import { flameAt } from './flames';
import { Door, makeDoor } from './Doors';
import { ImpostorBox, Site } from './sites';
import { isAfloat, setAfloat } from './afloat';
import { SEA } from './terrain';
import { festivalAt } from '../data/festivals';
import { glassBed, glassChandelier, glassTree, poppy } from './glassworks';
import { cresset, lightBeam, seaLens } from './seaLights';
import { longHorn } from './corrieProps';
import { laundryBasket, washing } from './washProps';
import { harbourChain, keelRoof, yellowJack, shipDeckY, shipModel, SHIPS } from './ships';
import { POSTS } from '../data/travel';
import { realmNow, worldHour } from './clock';
import { WORKS } from '../data/worksTime';

// Turns a site's prop descriptors into meshes when the player comes near, and builds the
// cheap far-away stand-ins (impostors) that keep landmarks visible across the continent.

export interface BuiltSite {
  group: THREE.Group;
  glows: THREE.Vector3[];
  /** Every lamp, lantern and fire: where the night's point lights are placed (see GameWorld). */
  lamps: THREE.Vector3[];
  smoke: THREE.Vector3[];
  fires: THREE.Object3D[];
  doors: Door[];
  /** Windmill sails, turned on their axles by GameWorld. */
  sails: THREE.Object3D[];
  /** Gulls on their perches (GameWorld animates them: game/Gulls.ts). */
  gulls: PerchedGull[];
  /** The FOR SALE and LOT boards, drawn on their own so the game can take one down once the house is held. */
  saleSigns: { obj: THREE.Object3D; x: number; z: number; text: string }[];
}

/** A gull's rig, where it perches and which way it faces, and what it's doing. */
export interface PerchedGull {
  rig: ReturnType<typeof P.gullRig>;
  perch: THREE.Vector3;
  ry: number;
  seed: number;
}

/** A fire's three flame tongues as one shape (scaled on the fire's own origin to flicker). */
const FLAME_GEO = (() => {
  const g = P.campFlame();
  g.userData.shared = true;
  return g;
})();

const bannerMats = new Map<string, THREE.Material>();
const clothMats = new Map<string, THREE.Material>();

/**
 * Every light glow in a settlement drawn as one batch of points (a sprite each would be a draw call
 * each), sized in world units like the sprites were, following the shared glow material's opacity.
 */
const glowPointMats = new WeakMap<THREE.SpriteMaterial, THREE.ShaderMaterial>();
const _buf = new THREE.Vector2();
/** A lamp's own colour, where it isn't the lantern orange (a crystal's light, a cave's). */
export const LAMP_TINT = new WeakMap<THREE.Vector3, THREE.Color>();

function glowPoints(glowMat: THREE.SpriteMaterial, pos: number[], size: number[], col: number[]): THREE.Points {
  let mat = glowPointMats.get(glowMat);
  if (!mat) {
    mat = new THREE.ShaderMaterial({
      uniforms: { uMap: { value: glowMat.map }, uOpacity: { value: 0 }, uScale: { value: 400 } },
      // A halo is a thing seen from off: it stops growing and fades out as you come right up to the lamp
      vertexShader: `attribute float aSize; attribute vec3 aColor; varying vec3 vColor; varying float vNear; uniform float uScale;
        void main() { vColor = aColor; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = min(aSize * uScale / max(0.5, -mv.z), 70.0); vNear = smoothstep(1.5, 5.0, -mv.z); }`,
      fragmentShader: `uniform sampler2D uMap; uniform float uOpacity; varying vec3 vColor; varying float vNear;
        void main() { vec4 t = texture2D(uMap, gl_PointCoord); gl_FragColor = vec4(t.rgb * vColor, t.a * uOpacity * vNear); }`,
      blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
    });
    glowPointMats.set(glowMat, mat);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aSize', new THREE.Float32BufferAttribute(size, 1));
  geo.setAttribute('aColor', new THREE.Float32BufferAttribute(col, 3));
  geo.computeBoundingSphere();
  const pts = new THREE.Points(geo, mat);
  const m = mat;
  pts.onBeforeRender = (renderer, _scene, camera) => {
    m.uniforms.uOpacity.value = glowMat.opacity;
    m.uniforms.uScale.value = renderer.getDrawingBufferSize(_buf).y * 0.5 * (camera as THREE.PerspectiveCamera).projectionMatrix.elements[5];
  };
  pts.renderOrder = 2;
  return pts;
}

/**
 * A town's lights as seen from far off, for its stand-in while it isn't loaded (game/GameWorld.ts): every
 * outdoor lantern, wall lantern, fire and lit glow, as one set of points that never shrinks below a few
 * pixels, so a town at night shows across the valley as a scatter of warm lights. No real lights at all:
 * one draw, and it's dark by day (the glow material's opacity follows the night).
 */
export function farLights(site: Site, glowMat: THREE.SpriteMaterial): THREE.Points | null {
  const pos: number[] = [], size: number[] = [], col: number[] = [], c = new THREE.Color();
  const add = (x: number, y: number, z: number, sz: number, color?: string) => { pos.push(x, y, z); size.push(sz); c.set(color ?? '#ffc070'); col.push(c.r, c.g, c.b); };
  for (const d of site.props) {
    if (d.t === 'lantern') add(d.x + Math.cos(d.ry ?? 0) * 0.52, d.y + 1.98, d.z - Math.sin(d.ry ?? 0) * 0.52, 3.2);
    else if (d.t === 'wallLantern') add(d.x, d.y + 0.05, d.z, 2.8);
    else if (d.t === 'firepit') add(d.x, d.y + 0.8, d.z, 4, '#ff9a40');
    else if (d.t === 'glow' && d.lit) add(d.x, d.y, d.z, (d.r ?? 2.4) * 1.3, d.color);
  }
  if (!pos.length) return null;
  const pts = glowPoints(glowMat, pos, size, col);
  // Far off it keeps a few pixels and a little more strength, so a distant town twinkles rather than vanishes
  pts.material = farMat(pts.material as THREE.ShaderMaterial);
  return pts;
}
const farMats = new WeakMap<THREE.ShaderMaterial, THREE.ShaderMaterial>();
function farMat(near: THREE.ShaderMaterial): THREE.ShaderMaterial {
  let m = farMats.get(near);
  if (m) return m;
  m = near.clone();
  m.uniforms = near.uniforms; // (the same opacity and scale, set each frame by the near points' hook)
  m.vertexShader = near.vertexShader.replace('gl_PointSize = min(aSize * uScale / max(0.5, -mv.z), 150.0); vNear = smoothstep(1.5, 5.0, -mv.z);', 'gl_PointSize = clamp(aSize * uScale / max(0.5, -mv.z) * 1.6, 3.0, 60.0); vNear = 1.25;');
  farMats.set(near, m);
  return m;
}

/** A cheap hash of a place, for which lamp gets a pumpkin and which face it has. */
export const h3 = (x: number, z: number, k: number) => { const v = Math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const PUMPKIN_TONES = ['#e8801e', '#e8801e', '#d86a14', '#f0962a', '#e8c890', '#c8641a'];

/**
 * The Lantern Wake's jack-o'-lanterns, all over the land while it's on: at the foot of road lamps and
 * town lanterns, by signposts, notice boards and wells, under the porch lamp of a house or two in every
 * street. (The towns round each Charter Post are dressed for the Wake by game/Seasons.ts; here it's
 * everywhere else.) Each is merged into the site's batch, and its glow joins the site's night halos.
 */
function wakeLanterns(site: Site, put: (g: THREE.Object3D, x: number, y: number, z: number, ry: number) => void, glow: (x: number, y: number, z: number, scale: number, color: string) => void): void {
  if (festivalAt()?.id !== 'lantern') return;
  const nearPost = (x: number, z: number) => POSTS.some((q) => Math.abs(q.x - x) < 52 && Math.abs(q.z - z) < 52);
  const one = (x: number, y: number, z: number, ry: number, k: number, size = 1) => {
    const face = Math.floor(h3(x, z, k + 1) * 6), tone = PUMPKIN_TONES[Math.floor(h3(x, z, k + 2) * PUMPKIN_TONES.length)];
    put(P.jackOLantern(face, size * (0.85 + h3(x, z, k + 3) * 0.35), tone), x, y, z, ry + (h3(x, z, k + 4) - 0.5) * 0.7);
    glow(x, y + 0.25 * size, z, 0.9 * size, '#ff9a30');
  };
  for (const d of site.props) {
    const ry = d.ry ?? 0, nx = Math.sin(ry), nz = Math.cos(ry), r = h3(d.x, d.z, 9);
    switch (d.t) {
      case 'lantern': if (r < 0.6) one(d.x + nz * 0.55, d.y, d.z - nx * 0.55, ry, 1); break;
      case 'sign': case 'notice': if (r < 0.7) one(d.x + nz * 0.7 + nx * 0.3, d.y, d.z - nx * 0.7 + nz * 0.3, ry, 2, 0.9); break;
      case 'well': if (r < 0.8) { one(d.x + 1.3, d.y, d.z + 0.4, 1.4, 3, 0.8); one(d.x - 1.2, d.y, d.z - 0.6, -1.9, 4, 1.1); } break;
      case 'wallLantern': if (r < 0.35 && !nearPost(d.x, d.z)) one(d.x + nx * 0.2, d.y - 2.3, d.z + nz * 0.2, ry, 5, 0.9); break;
      case 'bench': if (r < 0.25) one(d.x + nz * 1.15, d.y, d.z - nx * 1.15, ry, 6, 0.8); break;
      default: break;
    }
  }
}

/** Sites whose carts carry ore: the works, the mines and pits, the quarries. */
const ORE_SITES = /harrowgate|northgate|tenwells|works|mine|pit|quarry|delve|clinker|seam/;

export function buildSiteProps(site: Site, M: P.PropMaterials, time: { value: number }, glowMat: THREE.SpriteMaterial): BuiltSite {
  const batch = new P.Batcher();
  const group = new THREE.Group();
  const glows: THREE.Vector3[] = [];
  const banners = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const lamps: THREE.Vector3[] = [];
  const smoke: THREE.Vector3[] = [];
  const fires: THREE.Object3D[] = [];
  const sails: THREE.Object3D[] = [];
  const gulls: PerchedGull[] = [];
  const doors: Door[] = [];
  const roofMat = roofSkin;
  const saleSigns: BuiltSite['saleSigns'] = [];
  const place = (g: THREE.Object3D, x: number, y: number, z: number, ry = 0) => batch.addGroup(g, P.mat4(x, y, z, ry));
  /** What's moored rides the water, in a batch of its own (world/afloat.ts). */
  let moored: P.Batcher | null = null;
  const moor = (d: Site['props'][number], g: THREE.Object3D, y: number, lively: number) => {
    if (!isAfloat(d)) { place(g, d.x, y, d.z, d.ry); return; }
    moored ??= new P.Batcher();
    moored.float = [d.x, d.z, d.ry ?? 0, lively];
    moored.addGroup(g, P.mat4(d.x, y, d.z, d.ry ?? 0));
  };
  const gPos: number[] = [], gSize: number[] = [], gCol: number[] = [];
  const _c = new THREE.Color();
  const glow = (x: number, y: number, z: number, scale = 2.4, color?: string) => {
    gPos.push(x, y, z); gSize.push(scale);
    _c.set(color ?? '#ffffff'); gCol.push(_c.r, _c.g, _c.b);
  };
  wakeLanterns(site, place, glow);

  for (const d of site.props) {
    switch (d.t) {
      case 'roof': {
        if (d.loose) { const o = marketRoof(M); o.position.set(d.x, d.y, d.z); group.add(o); looseHere(d.loose, o); break; }
        addHouseRoof(batch, M, { x: d.x, y: d.y, z: d.z, len: d.len!, span: d.span!, ry: d.ry ?? 0, mat: d.mat ?? 'red', dormers: d.dormers ?? 0, plain: d.plain, open: d.open, ...d.roof });
        break;
      }
      case 'doorHood': addDoorHood(batch, M, { x: d.x, y: d.y, z: d.z, ry: d.ry ?? 0, mat: d.mat ?? 'red' }); break;
      case 'door': place(P.door(M, 2, d.doorKind, d.color), d.x, d.y, d.z, d.ry); break;
      case 'lantern':
        place(P.lanternPost(M), d.x, d.y, d.z, d.ry);
        glows.push(new THREE.Vector3(d.x + Math.cos(d.ry ?? 0) * 0.52, d.y + 1.98, d.z - Math.sin(d.ry ?? 0) * 0.52));
        break;
      case 'wallLantern':
        place(P.wallLantern(M), d.x, d.y, d.z, d.ry);
        glows.push(new THREE.Vector3(d.x, d.y + 0.05, d.z));
        break;
      case 'banner': {
        const kind = d.kind ?? 'hollin';
        let mat = bannerMats.get(kind);
        if (!mat) { mat = P.createBannerMaterial(P.bannerTexture(kind), time); bannerMats.set(kind, mat); }
        // Banners of a kind share one mesh: the wave runs along each banner's own normal
        const geo = P.bannerMesh(mat, 1.0, 2.2).geometry.applyMatrix4(P.mat4(d.x, d.y, d.z, d.ry ?? 0));
        let list = banners.get(mat);
        if (!list) banners.set(mat, (list = []));
        list.push(geo);
        place(new THREE.Group().add(new THREE.Mesh(P.box(1.2, 0.1, 0.1), M.darkWood).translateY(0.05)), d.x, d.y, d.z, d.ry);
        break;
      }
      case 'stall': {
        const c = d.color ?? '#a8382c';
        let mat = clothMats.get(c);
        if (!mat) { mat = new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }); clothMats.set(c, mat); }
        place(P.stall(M, mat), d.x, d.y, d.z, d.ry);
        break;
      }
      // (afloat, she sits at her waterline whatever height she was given: some had their keels on top of the water)
      case 'boat': moor(d, P.boat(M, d.color ?? P.boatPaint(d.x, d.z)), isAfloat(d) ? SEA - 0.5 : d.y, 1); break;
      case 'ship': {
        const kind = d.ship ?? 'carrack';
        // (her deck on a whole block, where the planner made it solid to: sites.propCollision)
        moor(d, shipModel(M, kind, { sails: d.sails ?? 'furled', wale: d.color, hull: d.hull, sail: d.sail }), shipDeckY(kind, d.y, d.deck) - SHIPS[kind].deck, 0.24);
        break;
      }
      case 'keelRoof': place(keelRoof(M, d.len ?? 14, d.span ?? 10, d.rise ?? 5, { hull: d.hull, wale: d.color, name: d.text }), d.x, d.y, d.z, d.ry); break;
      case 'lens': place(seaLens(M, d.h ?? 3), d.x, d.y, d.z, d.ry); break;
      case 'cresset': place(cresset(M), d.x, d.y, d.z, d.ry); break;
      case 'lightBeam': { const b = lightBeam(d.len ?? 120, glowMat), up = new THREE.Group(); up.position.set(d.x, d.y, d.z); up.rotation.x = -Math.PI / 2; up.add(b); group.add(up); sails.push(b); break; } // (it turns with the sails, laid on its back)
      case 'washing': place(washing(d.len ?? 6, false, d.tint ?? 0), d.x, d.y, d.z, d.ry); break;
      case 'laundryBasket': place(laundryBasket(), d.x, d.y, d.z, d.ry); break;
      case 'longHorn': place(longHorn(), d.x, d.y, d.z, d.ry); break;
      case 'glassBed': place(glassBed(M, d.len ?? 4, d.tint ?? 0, h3(d.x, d.z, 91)), d.x, d.y, d.z, d.ry); break;
      case 'glassTree': place(glassTree(M, d.h ?? 4, d.tint ?? 0, h3(d.x, d.z, 92)), d.x, d.y, d.z, d.ry); break;
      case 'glassChandelier': place(glassChandelier(M, d.r ?? 3), d.x, d.y, d.z, d.ry); break;
      case 'poppy': place(poppy(M), d.x, d.y, d.z, d.ry); break;
      case 'yellowJack': place(yellowJack(M, d.h ?? 6), d.x, d.y, d.z, d.ry); break;
      case 'harbourChain': place(harbourChain(M, d.len ?? 20, d.r ?? 2), d.x, d.y, d.z, d.ry); break;
      case 'votive': { const v = shipModel(M, d.ship ?? 'cog', { sails: 'set', wale: d.color }), hung = new THREE.Group(); v.scale.setScalar((d.len ?? 1.4) / SHIPS[d.ship ?? 'cog'].len); hung.add(v); const cord = new THREE.Mesh(P.box(0.02, 1.6, 0.02), M.rope); cord.position.y = 1.5; hung.add(cord); place(hung, d.x, d.y, d.z, d.ry); break; }
      case 'waymark': place(waymarkShrine(M, d.theme ?? 'crownroad'), d.x, d.y, d.z, d.ry); break;
      case 'tent': place(P.tent(M, d.color ?? '#8a6a3a', !!d.open), d.x, d.y, d.z, d.ry); break;
      case 'headframe': place(P.mineHeadframe(M, d.text ?? 'HARROWGATE WORKS\nNo. 1 Drift'), d.x, d.y, d.z, d.ry); break;
      case 'reekhearth': place(P.reekHearth(M), d.x, d.y, d.z, d.ry); break;
      case 'cart': place(ORE_SITES.test(site.id) || site.act ? P.cart(M) : P.cart(M, false, h3(d.x, d.z, 51)), d.x, d.y, d.z, d.ry); break;
      case 'bench': place(P.bench(M, 1.6, d.tint === -1 ? Math.floor(h3(d.x, d.z, 41) * 5) : 0), d.x, d.y, d.z, d.ry); break;
      case 'windowBox': place(P.windowBox(M, h3(d.x, d.z, 47)), d.x, d.y, d.z, d.ry); break;
      case 'shopSign': place(P.shopSign(M, d.color ?? '#2f528f', d.tint ?? 0), d.x, d.y, d.z, d.ry); break;
      case 'awning': place(P.awning(M, d.color ?? '#a8382c', d.len ?? 2.4), d.x, d.y, d.z, d.ry); break;
      case 'planter': place(P.planter(M, d.tint ?? 0, h3(d.x, d.z, 43)), d.x, d.y, d.z, d.ry); break;
      case 'washLine': place(P.washLine(M, d.len ?? 4, h3(d.x, d.z, 53)), d.x, d.y, d.z, d.ry); break;
      case 'meatRail': place(P.meatRail(M, d.len ?? 3, h3(d.x, d.z, 57)), d.x, d.y, d.z, d.ry); break;
      case 'loom': place(P.loom(M, d.color ?? '#e8dcc4'), d.x, d.y, d.z, d.ry); break;
      case 'tenter': place(P.tenter(M, d.len ?? 8, d.color ?? '#e8dcc4', h3(d.x, d.z, 59)), d.x, d.y, d.z, d.ry); break;
      case 'scaffold': place(P.scaffold(M, d.len ?? 8, d.h ?? 4, h3(d.x, d.z, 61)), d.x, d.y, d.z, d.ry); break;
      case 'woodpile': place(P.woodpile(M, d.len ?? 2, h3(d.x, d.z, 55)), d.x, d.y, d.z, d.ry); break;
      case 'statue': place(P.statue(M), d.x, d.y, d.z, d.ry); break;
      case 'monument': place(P.monument(M, MONUMENTS.find((m) => m.id === d.monument)?.model ?? ''), d.x, d.y, d.z, d.ry); break;
      case 'pump': place(P.pump(M, d.tint), d.x, d.y, d.z, d.ry); break;
      case 'trough': place(P.trough(M), d.x, d.y, d.z, d.ry); break;
      case 'wellhead': place(P.wellhead(M), d.x, d.y, d.z, d.ry); break;
      case 'ringSeat': place(P.ringSeat(M), d.x, d.y, d.z, d.ry); break;
      case 'roll': place(P.rollBoard(M, d.text ?? '', d.len ?? 3.2), d.x, d.y, d.z, d.ry); break;
      case 'netRack': place(P.netRack(M, d.len ?? 3, h3(d.x, d.z, 57)), d.x, d.y, d.z, d.ry); break;
      case 'bollard': place(P.bollard(M), d.x, d.y, d.z, d.ry); break;
      case 'cannon': place(P.cannon(M), d.x, d.y, d.z, d.ry); break;
      case 'fishBox': place(P.fishBox(M), d.x, d.y, d.z, d.ry); break;
      case 'vineRow': place(P.vineRow(M, d.len ?? 12, d.tint === 1, d.tint === 2), d.x, d.y, d.z, d.ry); break;
      case 'winePress': place(P.winePress(M), d.x, d.y, d.z, d.ry); break;
      case 'barrelRack': place(P.barrelRack(M, d.len ?? 4), d.x, d.y, d.z, d.ry); break;
      case 'cheeseRack': place(P.cheeseRack(M), d.x, d.y, d.z, d.ry); break;
      case 'smokeRack': place(P.smokeRack(M, d.len ?? 3), d.x, d.y, d.z, d.ry); break;
      case 'tanVat': place(P.tanVat(M, d.color), d.x, d.y, d.z, d.ry); break;
      case 'hideFrame': place(P.hideFrame(M), d.x, d.y, d.z, d.ry); break;
      case 'potStill': place(P.potStill(M), d.x, d.y, d.z, d.ry); break;
      case 'crane': place(P.dockCrane(M), d.x, d.y, d.z, d.ry); break;
      case 'lobsterPots': place(P.lobsterPots(M, h3(d.x, d.z, 59)), d.x, d.y, d.z, d.ry); break;
      case 'beehive': place(P.beehive(M), d.x, d.y, d.z, d.ry); break;
      case 'doorstep': place(P.doorstep(M), d.x, d.y, d.z, d.ry); break;
      case 'postBox': place(P.postBox(M), d.x, d.y, d.z, d.ry); break;
      case 'shutter': place(P.shutter(M, d.color ?? '#3a5a7a'), d.x, d.y, d.z, d.ry); break;
      case 'barrel': place(P.barrel(M), d.x, d.y, d.z, d.ry); break;
      case 'butt': place(P.archeryButt(M, Math.floor(Math.abs(d.x * 3 + d.z))), d.x, d.y, d.z, d.ry); break;
      case 'crate': place(P.crate(M, 0.6), d.x, d.y, d.z, d.ry ?? (d.x * 7) % 1); break;
      case 'anvil': place(P.anvil(M), d.x, d.y, d.z, d.ry); break;
      case 'well': place(P.well(M, d.mat && roofSkin(d.mat)), d.x, d.y, d.z, d.ry); break;
      case 'fence': place(P.fenceRun(M, d.len ?? 6), d.x, d.y, d.z, d.ry); break;
      case 'balustrade': place(P.balustrade(M, d.len ?? 4), d.x, d.y, d.z, d.ry); break;
      case 'deckRail': place(P.deckRail(M, d.len ?? 4), d.x, d.y, d.z, d.ry); break;
      // An outlaw camp's (world/campProps.ts)
      case 'bellTent': place(bellTent(M, d.r ?? 2.6, d.color ?? '#a8382c', d.hull ?? '#d8ccb0'), d.x, d.y, d.z, d.ry); break;
      case 'coveredWagon': place(coveredWagon(M, d.color ?? '#d8ccb0', h3(d.x, d.z, 93)), d.x, d.y, d.z, d.ry); break;
      case 'logSeat': place(logSeat(M, d.len ?? 2.2, h3(d.x, d.z, 94)), d.x, d.y, d.z, d.ry); break;
      case 'weaponRack': place(weaponRack(M, h3(d.x, d.z, 95)), d.x, d.y, d.z, d.ry); break;
      case 'campEdge': place(campEdge(M, (d.text ?? 'stakes') as CampEdge, d.len ?? 4, h3(d.x, d.z, 96)), d.x, d.y, d.z, d.ry); break;
      case 'bunting': place(bunting(M, d.len ?? 8, d.color ?? '#a8382c'), d.x, d.y, d.z, d.ry); break;
      case 'shadeSail': place(P.shadeSail(M, d.len ?? 10, d.span ?? 4, d.color ?? '#a8382c', d.h ?? 0), d.x, d.y, d.z, d.ry); break;
      case 'parasol': place(P.parasol(M, d.color ?? '#a8382c'), d.x, d.y, d.z, d.ry); break;
      case 'neon': {
        place(P.neonSign(d.text ?? '', d.color ?? '#ff4fb0', d.len ?? 3, d.h ?? 1, d.tint === 1), d.x, d.y, d.z, d.ry);
        glow(d.x + Math.sin(d.ry ?? 0) * 0.4, d.y, d.z + Math.cos(d.ry ?? 0) * 0.4, Math.max(1.6, (d.len ?? 3) * 0.7), d.color ?? '#ff4fb0');
        break;
      }
      case 'palm': place(P.palm(d.h ?? 7, Math.floor(Math.abs(d.x * 3 + d.z * 7)) % 9), d.x, d.y, d.z, d.ry); break;
      case 'dragonHead': place(P.dragonHead(d.color), d.x, d.y, d.z, d.ry); break;
      case 'sunLounger': place(P.sunLounger(d.color), d.x, d.y, d.z, d.ry); break;
      case 'stringLights': place(P.stringLights(M, d.len ?? 6, d.h ?? 0.4), d.x, d.y, d.z, d.ry); break;
      case 'bars': place(P.ironBars(M, d.len ?? 3, d.rise ?? 4), d.x, d.y, d.z, d.ry); break;
      case 'hatch': place(P.cellarHatch(M), d.x, d.y, d.z, d.ry); break;
      case 'rails': place(P.rails(M, d.len ?? 6), d.x, d.y, d.z, d.ry); break;
      case 'sign': {
        const sg = P.standingSign(M, d.text ?? '');
        if (/^(FOR SALE|LOT d)/.test(d.text ?? '')) { sg.position.set(d.x, d.y, d.z); sg.rotation.y = d.ry ?? 0; group.add(sg); saleSigns.push({ obj: sg, x: d.x, z: d.z, text: d.text! }); }
        else place(sg, d.x, d.y, d.z, d.ry);
        break;
      }
      case 'notice': place(P.noticeBoard(M), d.x, d.y, d.z, d.ry); break;
      case 'mcsign': place(P.mcSign(M, d.text ?? '', d.h ?? 0), d.x, d.y, d.z, d.ry); break;
      // Verandah's torches and lanterns (world/mcland.ts): a torch on the ground or a wall (h 1), a lantern sat or hung (h 1)
      // fire in a hearth, or a campfire (h 1: its logs under it)
      case 'mcfire': {
        if (d.h === 1) for (let i = 0; i < 3; i++) place(P.campLogs(M, i), d.x, d.y, d.z);
        const flame = new THREE.Mesh(FLAME_GEO, M.fire);
        flame.position.set(d.x, d.y + (d.h === 1 ? 0.12 : 0), d.z); flame.scale.setScalar(0.75);
        group.add(flame); fires.push(flame);
        flameAt(d.x, d.y, d.z);
        glows.push(new THREE.Vector3(d.x, d.y + 0.6, d.z));
        break;
      }
      case 'mcfence': place(P.mcFence(M, d.h ?? 0), d.x, d.y, d.z, 0); break;
      case 'mcbench': place(P.workbench(M), d.x, d.y, d.z, d.ry); break;
      case 'mcfurnace': place(P.mcFurnace(M), d.x, d.y, d.z, d.ry); break;
      // a pumpkin, carved (h 1) or lit (h 2), and a beehive: the game's own
      case 'mcpumpkin': { if (!d.h) break; // (an uncarved one is a forage plant now: sites.ts MC_FIELD_PUMPKINS)
 const pk = d.h ? P.jackOLantern(Math.floor(Math.abs(d.x * 7 + d.z * 3)) % 6, 1.2) : P.pumpkin('#e8801e', 1.25); place(pk, d.x, d.y, d.z, d.ry); if (d.h === 2) { glow(d.x, d.y + 0.4, d.z, 0.7, '#ffa040'); lamps.push(new THREE.Vector3(d.x, d.y + 0.4, d.z)); } break; }
      case 'mcbeehive': place(P.beehive(M), d.x, d.y, d.z, d.ry); break;
      case 'mchatch': place(P.mcHatch(M), d.x, d.y, d.z, d.ry); break;
      case 'mcladder': place(P.mcLadder(M), d.x, d.y, d.z, d.ry); break;
      case 'mctorch': place(P.mcTorch(M, d.h === 1), d.x, d.y, d.z, d.ry); { const v = new THREE.Vector3(d.x + Math.sin(d.ry ?? 0) * (d.h === 1 ? 0.3 : 0), d.y + 0.8, d.z + Math.cos(d.ry ?? 0) * (d.h === 1 ? 0.3 : 0)); glow(v.x, v.y, v.z, 0.9, '#ffb040'); lamps.push(v); } break;
      case 'mclantern': place(P.mcLantern(M, (d.h ?? 0) >= 1, Math.max(0, (d.h ?? 0) - 1)), d.x, d.y, d.z, d.ry); { const v = new THREE.Vector3(d.x, d.y + ((d.h ?? 0) >= 1 ? 0.45 : 0.18), d.z); glow(v.x, v.y, v.z, 0.8, '#ffc060'); lamps.push(v); } break;
      case 'desk': place(P.workbench(M), d.x, d.y, d.z, d.ry); break;
      case 'furn': {
        if (d.item === 'doorOpen' && d.swing) { const dr = makeDoor(M, d.x, d.y, d.z, d.ry ?? 0, d.doorKind, d.color); dr.role = d.role; group.add(dr.pivot); doors.push(dr); break; }
        if (d.item === 'doorOpen' && d.doorKind) { place(P.openDoor(M, 3, d.doorKind, d.color), d.x, d.y, d.z, d.ry); break; }
        if (d.item === 'gull') {
          // A live gull, not part of the batch: it looks about, preens, and flies off if you come close
          const rig = P.gullRig();
          rig.root.position.set(d.x, d.y, d.z); rig.root.rotation.y = d.ry ?? 0;
          group.add(rig.root);
          gulls.push({ rig, perch: new THREE.Vector3(d.x, d.y, d.z), ry: d.ry ?? 0, seed: h3(d.x, d.z, 61) });
          break;
        }
        const g = P.furniture(M, d.item ?? '', d.tint ?? 0);
        if (g) place(g, d.x, d.y, d.z, d.ry);
        if (d.item === 'hearth' || d.item === 'forge') flameAt(d.x, d.y, d.z);
        // A room's hanging lamp: a small glow round the lantern box and a light under it
        if (d.item === 'lamp') { glow(d.x, d.y - 0.68, d.z, 1.1); lamps.push(new THREE.Vector3(d.x, d.y - 0.9, d.z)); }
        // A fire in the hearth lights the room
        if (d.item === 'hearth') { glow(d.x, d.y + 0.45, d.z, 1.4, '#ff9a40'); lamps.push(new THREE.Vector3(d.x, d.y + 0.6, d.z)); }
        break;
      }
      case 'firepit': {
        place(P.firepit(M), d.x, d.y, d.z);
        flameAt(d.x, d.y, d.z);
        const flame = new THREE.Mesh(FLAME_GEO, M.fire);
        flame.position.set(d.x, d.y, d.z);
        group.add(flame);
        fires.push(flame);
        glows.push(new THREE.Vector3(d.x, d.y + 0.8, d.z));
        smoke.push(new THREE.Vector3(d.x, d.y + 1.3, d.z));
        break;
      }
      case 'sails': {
        // On a pivot turned to face out, so they spin about their own axle
        const pivot = new THREE.Group();
        pivot.position.set(d.x, d.y, d.z);
        pivot.rotation.y = d.ry ?? 0;
        const sl = P.windmillSails(M);
        if (d.r) pivot.scale.setScalar(d.r / 6.3); // (a wind pump's, smaller than a mill's)
        sl.traverse((o) => { o.castShadow = true; });
        pivot.add(sl);
        group.add(pivot);
        sails.push(sl);
        break;
      }
      case 'cog': {
        // Upright, facing ry, turning about its axle with the sails (tint 1: the other way)
        const pivot = new THREE.Group();
        pivot.position.set(d.x, d.y, d.z);
        pivot.rotation.y = (d.ry ?? 0) + (d.tint === 1 ? Math.PI : 0);
        const c = P.cog(M, d.r ?? 1.5);
        pivot.add(c);
        group.add(pivot);
        sails.push(c);
        break;
      }
      case 'waterwheel': {
        // Its axle lies along z in its own frame, so it turns with the sails, but slower water than wind
        const pivot = new THREE.Group(), turn = new THREE.Group(), w = P.waterWheel(M, d.len ?? 5);
        pivot.position.set(d.x, d.y, d.z); pivot.rotation.y = d.ry ?? 0; w.rotation.y = -Math.PI / 2;
        w.traverse((o) => { o.castShadow = true; });
        turn.add(w); pivot.add(turn); group.add(pivot); sails.push(turn);
        break;
      }
      case 'pipe': place(P.pipe(M, d.len ?? 4, d.r ?? 0.18), d.x, d.y, d.z, d.ry); break;
      case 'grave': place(P.gravestone(M, d.tint ?? 0), d.x, d.y, d.z, d.ry); break;
      case 'bellows': place(P.bellows(M), d.x, d.y, d.z, d.ry); break;
      case 'flame': {
        // A fire on its own (a furnace's mouth): it flickers with the rest
        const f = new THREE.Mesh(FLAME_GEO, M.fire);
        f.position.set(d.x, d.y, d.z);
        f.scale.setScalar(d.r ?? 1);
        group.add(f);
        fires.push(f);
        break;
      }
      case 'cone': {
        if (d.loose) { const o = towerCap(d.r, d.h); o.position.set(d.x, d.y, d.z); group.add(o); looseHere(d.loose, o); addConeVolume(d.x, d.y, d.z, d.r ?? 4, d.h ?? 6); break; }
        batch.add(P.cyl(0.15, d.r ?? 4, d.h ?? 6, 8), roofMat(d.mat), P.mat4(d.x, d.y + (d.h ?? 6) / 2, d.z));
        addConeVolume(d.x, d.y, d.z, d.r ?? 4, d.h ?? 6);
        break;
      }
      case 'linePost': place(P.linePost(M, d.h ?? 1, d.len ?? 0), d.x, d.y, d.z, d.ry); break;
      case 'rope': place(P.strand(M.rope, d.len ?? 4, d.h ?? 0, d.r ?? 0.4, 0.035), d.x, d.y, d.z, d.ry); break;
      case 'root': place(P.strand(M.bark, d.len ?? 0.5, d.h ?? 3, d.r ?? 0.3, 0.13, 0.03, 6), d.x, d.y, d.z, d.ry); break;
      case 'glow': {
        glow(d.x, d.y, d.z, (d.r ?? 2.4) * 1.2, d.color);
        if (d.lit) { const v = new THREE.Vector3(d.x, d.y, d.z); lamps.push(v); if (d.color) LAMP_TINT.set(v, new THREE.Color(d.color)); }
        break;
      }
      case 'smoke': smoke.push(new THREE.Vector3(d.x, d.y, d.z)); break;
      // The set pieces under the ground (world/underProps.ts)
      case 'shaft': group.add(lightShaft(d.x, d.y, d.z, d.h ?? 10, d.r ?? 2, d.color ?? '#fff2d0', time)); break;
      case 'falls': group.add(waterfall(d.x, d.y, d.z, d.h ?? 8, d.len ?? 3, d.ry ?? 0, time)); break;
      case 'motes': group.add(motes(d.x, d.y, d.z, d.r ?? 3, d.h ?? 4, d.color ?? '#ffe0b0', time)); break;
      case 'clockHands': group.add(clockHands(d.x, d.y, d.z, d.ry ?? 0, d.r ?? 4, d.works)); break;
      case 'dyePlume': group.add(dyePlume(d.x, d.y, d.z, d.ry ?? 0, d.len ?? 20, d.r ?? 8)); break;
      case 'dyeVat': place(P.dyeVat(M, d.color ?? '#2e4f9a', h3(d.x, d.z, 61)), d.x, d.y, d.z, d.ry); break;
      case 'press': place(P.press(M), d.x, d.y, d.z, d.ry); break;
      case 'dyeBarge': moor(d, P.dyeBarge(M), d.y, 0.35); break;
      case 'fruit': place(P.fruit(M, d.r ?? 2.2, d.color ?? '#c8302a', d.h ?? 4, h3(d.x, d.z, 67)), d.x, d.y, d.z, d.ry); break;
      case 'citrusTub': place(P.citrusTub(M, d.tint ?? 0, h3(d.x, d.z, 69)), d.x, d.y, d.z, d.ry); break;
      case 'bedPlants': place(P.bedPlants(M, d.len ?? 4, d.tint ?? 0, h3(d.x, d.z, 71)), d.x, d.y, d.z, d.ry); break;
      case 'sheetLine': place(P.sheetLine(M, d.len ?? 4, h3(d.x, d.z, 65)), d.x, d.y, d.z, d.ry); break;
      case 'dryPoles': place(P.dryPoles(M, d.len ?? 5, h3(d.x, d.z, 63)), d.x, d.y, d.z, d.ry); break;
    }
  }
  for (const g of glows) { glow(g.x, g.y, g.z); lamps.push(g); }
  if (gPos.length) group.add(glowPoints(glowMat, gPos, gSize, gCol));
  for (const [mat, list] of banners) {
    const b = new THREE.Mesh(mergeGeometries(list, false), mat);
    b.castShadow = true;
    group.add(b);
  }
  group.add(batch.build(true));
  if (moored) group.add(setAfloat((moored as P.Batcher).build(true), time));
  return { group, glows, lamps, smoke, fires, doors, sails, gulls, saleSigns };
}

/** Plain coloured boxes and cones standing in for a landmark until its chunks load (one draw call). */
/**
 * A site's far-away stand-in. Long pieces (a town wall's sides) are meshes of their own, each knowing
 * its footprint (userData.box), so the game can hide each one as you come near it: walking up to a
 * wall far from the town's middle mustn't leave the grey box drawn over the real wall and its gate.
 * The rest is merged, and hides with the site.
 */
export function buildImpostor(boxes: ImpostorBox[]): THREE.Group {
  const g = new THREE.Group();
  const parts: THREE.BufferGeometry[] = [];
  const col = new THREE.Color();
  for (const b of boxes) {
    if (!b.cone && Math.max(b.w, b.d) > 40) {
      const geo = new THREE.BoxGeometry(b.w, b.h, b.d).translate(b.x, b.y, b.z).toNonIndexed();
      geo.deleteAttribute('uv');
      col.set(b.color);
      const c = new Float32Array(geo.attributes.position.count * 3);
      for (let i = 0; i < c.length; i += 3) { c[i] = col.r; c[i + 1] = col.g; c[i + 2] = col.b; }
      geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
      const m = new THREE.Mesh(geo, IMPOSTOR_MAT);
      m.userData.box = b;
      g.add(m);
      continue;
    }
    let geo: THREE.BufferGeometry = b.cone ? new THREE.ConeGeometry(b.w * 0.55, b.h, 4) : new THREE.BoxGeometry(b.w, b.h, b.d);
    if (b.cone) geo.rotateY(Math.PI / 4);
    geo.translate(b.x, b.y, b.z);
    geo = geo.index ? geo.toNonIndexed() : geo;
    geo.deleteAttribute('uv');
    col.set(b.color);
    const c = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < c.length; i += 3) { c[i] = col.r; c[i + 1] = col.g; c[i + 2] = col.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
    parts.push(geo);
  }
  const merged = parts.length ? mergeGeometries(parts, false) : null;
  if (merged) g.add(new THREE.Mesh(merged, IMPOSTOR_MAT));
  return g;
}

/** Pushed back in depth so real geometry always wins a tie; GameWorld clips it to beyond the loaded chunks. */
export const IMPOSTOR_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 8 });

/**
 * The hands of a clock face on a tower (the face itself is built in blocks): iron, gilded at the tips, turning with
 * the world's hour every frame. Faces +z when ry is 0; r is the face's radius.
 */
function clockHands(x: number, y: number, z: number, ry: number, size: number, works = false): THREE.Group {
  const g = new THREE.Group(), r = size < 2 ? 4.4 : size; // (a small clock's are the tower's, made small)
  g.scale.setScalar(size / r);
  g.position.set(x, y, z);
  g.rotation.y = ry;
  const iron = new THREE.MeshStandardMaterial({ color: '#1e1c1a', roughness: 0.55, metalness: 0.6 });
  const gilt = new THREE.MeshStandardMaterial({ color: '#d0a040', roughness: 0.35, metalness: 0.85 });
  const hand = (len: number, w: number, at: number) => {
    const pivot = new THREE.Group();
    pivot.position.z = at;
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.06), iron);
    shaft.position.y = len / 2 - len * 0.12; // a short tail past the hub, as real hands have
    const tip = new THREE.Mesh(new THREE.ConeGeometry(w * 1.3, len * 0.18, 4), gilt);
    tip.position.y = len * 0.85;
    pivot.add(shaft, tip);
    g.add(pivot);
    return pivot;
  };
  const hour = hand(r * 0.58, 0.34, 0.05), minute = hand(r * 0.86, 0.22, 0.12);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 12), gilt);
  hub.rotation.x = Math.PI / 2; hub.position.z = 0.16;
  g.add(hub);
  // Turned just before each frame is drawn: clockwise as you look at the face, twelve at the top
  const turn = () => {
    const h = worldHour() + (works ? WORKS.fast / 60 : 0); // (the Works' clocks are ten minutes fast: data/worksTime.ts)
    hour.rotation.z = -((h % 12) / 12) * Math.PI * 2;
    minute.rotation.z = -(h % 1) * Math.PI * 2;
    hour.updateMatrixWorld(true); minute.updateMatrixWorld(true);
  };
  hub.onBeforeRender = turn;
  turn();
  return g;
}

/** What the Dyers put in the Lisse each day of the week (Sunday first): woad, madder and weld, and on the rest day nothing. */
export const DYE_OF_DAY: (string | null)[] = [null, '#22336e', '#a8302a', '#d0b028', '#22336e', '#a8302a', '#d0b028'];
let plumeTex: THREE.CanvasTexture | null = null;
/**
 * The day's dye spreading in the river from a vat house's outfall: a fan on the water from the bank (local x 0, w0
 * wide) out and downstream to len, w wide, fading as it goes. Its colour follows the day of the week (DYE_OF_DAY);
 * on the rest day the river runs clean.
 */
function dyePlume(x: number, y: number, z: number, ry: number, len: number, w: number): THREE.Mesh {
  if (!plumeTex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 32;
    const ctx = c.getContext('2d')!, img = ctx.createImageData(128, 32);
    for (let j = 0; j < 32; j++) for (let i = 0; i < 128; i++) {
      const u = i / 127, v = Math.abs(j / 31 - 0.5) * 2;
      const n = 0.75 + 0.25 * Math.sin(i * 0.37 + j * 0.9) * Math.sin(i * 0.11 - j * 0.5);
      const a = Math.pow(1 - u, 0.7) * Math.pow(Math.max(0, 1 - v), 0.45) * n * 1.5;
      const k = (j * 128 + i) * 4;
      img.data[k] = img.data[k + 1] = img.data[k + 2] = 255;
      img.data[k + 3] = Math.round(255 * Math.min(1, a * 1.2));
    }
    ctx.putImageData(img, 0, 0);
    plumeTex = new THREE.CanvasTexture(c);
  }
  const N = 10, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, half = (1 + (w - 1) * Math.sqrt(t)) / 2;
    pos.push(t * len, 0, -half, t * len, 0, half);
    uv.push(t, 0, t, 1);
    if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const mat = new THREE.MeshBasicMaterial({ color: '#22336e', map: plumeTex, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  m.renderOrder = 2;
  let day = -1;
  m.onBeforeRender = () => {
    const d = new Date(realmNow()).getDay();
    if (d === day) return;
    day = d;
    const c = DYE_OF_DAY[d];
    mat.opacity = c ? 0.9 : 0;
    if (c) mat.color.set(c);
  };
  return m;
}
