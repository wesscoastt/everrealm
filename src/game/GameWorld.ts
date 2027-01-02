import { ForagePlants } from '../world/foragePlants';
import { MC_FIELD_PUMPKINS } from '../world/sites';
import { animateGull } from './Gulls';
import * as THREE from 'three';
import { createSeededRandom } from '../utils/random';
import { B, BLOCKS, isSolid } from '../world/blocks';
import { ChunkResult, MAP_COLORS } from '../world/chunkgen';
import { FarWoods, farTown, planBlocks } from '../world/farLand';
import { EX, fellTree, FishSpot, generateTerrain, growTree, Layout, OreNode, placeTrees, TreeNode } from '../world/generate';
import { Grid, SX as GSX, SY as GSY, SZ as GSZ } from '../world/grid';
import { createSharedUniforms, createVoxelMaterial, createVoxelShadow, SharedUniforms } from '../world/materials';
import { createWaterMaterial, seaSheet } from '../world/water';
import { calmSpots, moveSea, seaBuilt, swellAt, swellSize } from '../world/swell';
import { GAMMER_REACH } from '../world/gammer';
import { takeScreen } from '../core/ScreenCopy';
import { realmNow } from '../world/clock';
import { Boardable, Ferry, ScheduledShip } from '../world/Ferry';
import { Timetable } from '../world/timetable';
import { GammerIsle } from '../world/GammerIsle';
import { FERRIES, FERRY_PLAN } from '../data/ferries';
import { createPropMaterials, FIRE_TIME, PropMaterials } from '../world/props';
import type { Door } from '../world/Doors';
import { BuiltSite, buildImpostor, buildSiteProps, farLights, IMPOSTOR_MAT, LAMP_TINT } from '../world/siteProps';
import { LODGINGS } from '../data/lodgings';
import { BANKS } from '../data/places_regional';
import { plan, planInSteps, Site } from '../world/sites';
import { Sky } from '../world/Sky';
import { noteHouseRoof } from '../world/houseRoofs';
import { addConeVolume, roofWithin } from '../world/roofVolumes';
import { LIGHT } from '../world/light';
import { FROST_NIGHT, FROST_TIME } from '../world/frostProps';
import { WATER_LEVEL } from '../world/grid';
import { SNOW_GLSL, SNOW_UNIFORMS, updateSnow } from '../world/snow';
import { buildStructures, StructureResult } from '../world/structures';
import { GW, heightAt, landDist, SEA, tintAt } from '../world/terrain';
import { buildBlockTextureArray } from '../world/textures';
import { Vegetation } from '../world/Vegetation';
import { BASEMENT, CHUNK, CHUNK_VOL, chunkKey, localIdx, MAP_SCALE, SQUARES, squareAt, type SquareId, SY, VoxelWorld, WMAX, WMIN, WSIZE } from '../world/VoxelWorld';
import { ChunkManager } from './ChunkManager';
import { inZone, type LightZone, ZONE_GRADE } from '../world/zones';

/** Blocks between the far terrain's samples: it's only seen past the near chunks, in the haze. */
const LOD_STEP = 8;

/** How many lamps light the world at once, how far each reaches, and how bright they are. */
// (reach and fall-off eased out: owner 2026-11-12, "lights need to light up farther away, it looks dark in the distance even though there's light")
// (owner 2026-11-17: "torchlights have bright light orbs, look unnatural": a flame lights the wall it hangs on warmly and falls off, not a white blaze)
const LAMP_LIGHTS = 18, LAMP_REACH = 26, LAMP_POWER = 5.5, LAMP_DECAY = 1.6;
/** Lamps further off than the real lights reach still light the ground under them: a pool of lamplight, this far out at most. */
const POOL_MAX = 420, POOL_SEE = 260;
const LAMP_ORANGE = new THREE.Color('#ffb05a');
/** The light in a cave: a dim cool fill from above, warmer from the floor; the fog goes nearly black. */
const CAVE_SKY = new THREE.Color('#8a94a4'), CAVE_GROUND = new THREE.Color('#4a4038'), CAVE_FOG = new THREE.Color('#0b0c0f');

/** Something growing to pick: bare (picked) until `bareUntil` (game time). */
export interface ForageSpot { x: number; y: number; z: number; kind: string; bareUntil: number }
export interface NodeBucket { ores: OreNode[]; trees: TreeNode[]; fish: FishSpot[]; forage: ForageSpot[]; persistent: boolean }

/**
 * The world: the authored Hollindale grid, the streamed continent around it, the nodes players
 * gather from, settlements that build their props on approach, and the far terrain.
 */
export class GameWorld {
  readonly grid = new Grid();
  readonly voxels = new VoxelWorld();
  readonly shared: SharedUniforms = createSharedUniforms();
  layout!: Layout;
  structures!: StructureResult;
  sky!: Sky;
  props!: PropMaterials;
  chunks!: ChunkManager;
  sites!: Site[];
  /** Explored-world map, painted chunk by chunk as the player sees it. */
  mapImage!: HTMLCanvasElement;
  /** The explored map of Morrow's half of the world (WMAX..WMAX + WSIZE along x), once any of it's been seen. */
  mapImageEast: HTMLCanvasElement | null = null;
  private mapCtxEast: CanvasRenderingContext2D | null = null;
  /** The explored map of Serra's square (south of the Counties'), once any of it's been seen. */
  mapImageSouth: HTMLCanvasElement | null = null;
  private mapCtxSouth: CanvasRenderingContext2D | null = null;
  private mapCtx!: CanvasRenderingContext2D;
  private gwMap!: HTMLCanvasElement;
  readonly explored = new Set<number>();
  readonly buckets = new Map<number, NodeBucket>();
  private nodeId = 10000;
  private voxelMat!: THREE.MeshLambertMaterial;
  /** The blocks' own material for blocks that aren't in the ground (Gammer's; and a film's, world/looseBlocks.ts): never clipped. */
  looseMat!: THREE.MeshLambertMaterial;
  private waterMat!: THREE.ShaderMaterial;
  private farWater: THREE.ShaderMaterial | null = null;
  private seaSheet: THREE.Mesh | null = null;
  private vegetation!: Vegetation;
  glowMat!: THREE.SpriteMaterial;
  private lanternGlows: THREE.Sprite[] = [];
  /** A few real point lights, moved each frame to the lamps nearest the player (see placeLamps). */
  private lampLights: THREE.PointLight[] = [];
  /** The pools of lamplight on the ground under the lamps (one draw for all of them), and each lamp's ground, found once. */
  private pools: THREE.InstancedMesh | null = null;
  private poolGround = new Map<string, number | null>();
  private poolT = 0;
  /** Lights put up by things outside the sites (festival stalls), lit by the same pool. */
  readonly extraLamps: THREE.Vector3[] = [];
  private activeSites = new Map<string, BuiltSite>();
  private impostors = new Map<string, THREE.Group>();
  private siteReach = new Map<string, number>();
  /** The woods past the chunks (world/farLand.ts), and each far town's roofs, drawn until its own come in. */
  farWoods!: FarWoods;
  private farRoofs = new Map<string, THREE.Mesh>();
  private farReach = new Map<string, number>();
  ferry!: Ferry;
  /** The scheduled ferries (data/ferries.ts), a ship each (two on the long runs, half a round apart). */
  readonly ferries: ScheduledShip[] = [];
  /** Gammer, the great turtle, with Scutton on her back (world/gammer.ts, docs/GAMMER.md). */
  gammer!: GammerIsle;
  /** Every ship you can walk aboard while she sails, and Gammer. */
  get boardable(): (Boardable | GammerIsle)[] { return this.gammer ? [this.ferry, ...this.ferries, this.gammer] : [this.ferry, ...this.ferries]; }
  private lodUniforms = { uCenter: { value: new THREE.Vector2() }, uRadius: { value: 0 } };
  /** Fired when a streamed chunk arrives with creatures to place. */
  onChunk: ((cx: number, cz: number, r: ChunkResult | null) => void) | null = null;
  onChunkGone: ((cx: number, cz: number) => void) | null = null;
  stats = { genMs: 0, farMs: 0 };

  constructor(readonly scene: THREE.Scene) {}

  /**
   * The world, built a step at a time: each yield is a moment for the page to breathe (the title repaints,
   * the browser answers clicks), so loading never freezes it long enough for "Page unresponsive". The caller
   * (game/Game.ts buildWorld) waits a frame at each step; the label says what's being built.
   */
  *build(): Generator<string> {
    const scene = this.scene;
    const t0 = performance.now();
    yield 'Raising the hills';
    this.layout = generateTerrain(this.grid);
    this.props = createPropMaterials();
    yield 'Building Hollin Ford';
    this.structures = buildStructures(this.grid, this.layout, this.props, this.shared.uTime);
    yield 'Planting Haverwood';
    const rnd = createSeededRandom(1337);
    const moot = growTree(this.grid, 'moot', 144, this.grid.topSolid(144, 175) + 1, 175, rnd);
    moot.id = 0;
    this.layout.trees.push(moot);
    placeTrees(this.grid, this.layout, rnd);
    yield 'Charting the continent';
    this.sites = (yield* planInSteps()).sites;
    // (every roof, before the land's surfaces are laid: a hall open to the rafters is a room all the same)
    for (const s of this.sites) for (const d of s.props) {
      if (d.t === 'roof' && !d.open) noteHouseRoof({ x: d.x, y: d.y, z: d.z, len: d.len!, span: d.span!, ry: d.ry ?? 0, mat: d.mat ?? 'red', ...d.roof });
      else if (d.t === 'cone') addConeVolume(d.x, d.y, d.z, d.r ?? 4, d.h ?? 6);
    }
    // The deep sea (world/swell.ts) keeps clear of whatever's built out on the water
    seaBuilt(this.sites.map((s): [number, number, number] => [s.x, s.z, Math.min(90, s.r)]));
    this.voxels.seaLift = swellAt;
    this.ferry = new Ferry(this.props);
    this.scene.add(this.ferry.root);
    for (const r of FERRIES) {
      const times = new Timetable(r, FERRY_PLAN[r.id]!);
      for (let k = 0; k < (r.ships ?? 1); k++) {
        const ship = new ScheduledShip(this.props, times, k);
        this.ferries.push(ship);
        this.scene.add(ship.root);
      }
    }
    this.stats.genMs = performance.now() - t0;
    yield 'Mixing the colours';

    // Hollindale's nodes live for the whole session, bucketed by chunk
    {
      for (const o of this.layout.ores) this.bucket(o.x, o.z, true).ores.push(o);
      for (const t of this.layout.trees) this.bucket(t.x, t.z, true).trees.push(t);
      for (const f of this.layout.fish) this.bucket(f.x, f.z, true).fish.push(f);
    }

    const atlas = buildBlockTextureArray();
    this.voxelMat = createVoxelMaterial(atlas, this.shared);
    this.waterMat = createWaterMaterial(this.shared);
    // Gammer: her own material, the world's but never clipped to the loaded chunks' ring, so she's seen far out at sea
    this.gammer = new GammerIsle(this.props, (this.looseMat = createVoxelMaterial(atlas, { ...this.shared, uClip: { value: new THREE.Vector3(0, 0, 1e9) } })));
    this.scene.add(this.gammer.root);

    yield 'Drawing the map';
    this.gwMap = this.renderGreenwakeMap();
    this.mapImage = document.createElement('canvas');
    // The explored map covers the whole world at MAP_SCALE blocks a pixel: world (x, z) is pixel
    // ((x - WMIN) / MAP_SCALE, (z - WMIN) / MAP_SCALE)
    this.mapImage.width = WSIZE / MAP_SCALE;
    this.mapImage.height = WSIZE / MAP_SCALE;
    // Unexplored stays clear: the world map shows the Charter's chart there (see world/atlas.ts)
    this.mapCtx = this.mapImage.getContext('2d')!;

    this.chunks = new ChunkManager(this.voxels, this.voxelMat, this.waterMat, this.shared.uTime, {
      isGreenwake: (cx, cz) => cx >= 0 && cz >= 0 && cx * CHUNK < GW && cz * CHUNK < GW,
      fill: (cx, cz) => this.fillFromGrid(cx, cz),
    }, {
      onLoaded: (cx, cz, r) => this.chunkLoaded(cx, cz, r),
      onUnloaded: (cx, cz) => this.chunkUnloaded(cx, cz),
      onMapTile: (cx, cz, px) => this.paintTile(cx, cz, px),
    }, createVoxelShadow(atlas));
    scene.add(this.chunks.group);
    scene.add(this.plants.group);

    scene.add(this.structures.group);
    yield 'Growing grass';
    this.vegetation = new Vegetation(this.grid, this.layout, this.shared.uTime);
    scene.add(this.vegetation.group);

    yield 'Lighting the lamps';
    this.sky = new Sky(scene, this.shared);
    // A fixed pool, so the lit shaders compile once; unused lights sit at zero intensity.
    this.sceneRef = scene;
    for (let i = 0; i < LAMP_LIGHTS; i++) {
      const l = new THREE.PointLight('#ffb05a', 0, LAMP_REACH, LAMP_DECAY);
      scene.add(l);
      this.lampLights.push(l);
    }
    // (and one more, always there so nothing recompiles: the key light on a dungeon room's set piece, world/zones.ts)
    scene.add(this.zoneKey);
    this.glowMat = this.makeGlowMaterial();
    for (const p of [...this.structures.lights, ...this.layout.caveLights.map(([x, y, z]) => new THREE.Vector3(x, y, z))]) {
      const s = new THREE.Sprite(this.glowMat);
      s.position.copy(p);
      s.scale.setScalar(3);
      this.structures.group.add(s);
      this.lanternGlows.push(s);
    }
    IMPOSTOR_MAT.onBeforeCompile = this.farWear;
    IMPOSTOR_MAT.customProgramCacheKey = () => 'everrealm-far-town';
    for (const s of this.sites) {
      // How far the site reaches from its middle: its props are built once any of it is in the chunks
      if (s.impostor.length) this.siteReach.set(s.id, Math.max(0, ...s.impostor.map((b) => Math.hypot(b.x - s.x, b.z - s.z) + Math.max(b.w, b.d) / 2)));
      if (s.impostor.length || s.props.some((d) => d.t === 'roof')) this.farWaiting.push(s);
    }
    this.wantLod(0);
    this.farWoods = new FarWoods((x, z) => this.chunks.requestWoods(x, z), this.farWear, (x, z) => SQUARES.some(([a, b]) => x + 256 > a && z + 256 > b && x < a + WSIZE && z < b + WSIZE));
    this.farWoods.vale(this.layout.trees, (x, z) => tintAt(x, z, true));
    scene.add(this.farWoods.group);
  }

  /** Places not yet built as they look from far off: done one at a time as you play, the nearest first, so loading doesn't wait for the whole world's. */
  private farWaiting: Site[] = [];
  private farBlocks: ((x: number, y: number, z: number) => number) | null = null;
  private farWait = 0;
  private nextFarTown(dt: number, center: THREE.Vector3): void {
    if (!this.farWaiting.length || (this.farWait -= dt) > 0) return;
    this.farWait = 0.05;
    let at = -1, near = 1900;
    this.farWaiting.forEach((s, i) => { const d = Math.hypot(s.x - center.x, s.z - center.z); if (d < near) { near = d; at = i; } });
    // (nothing left in sight: ask again in a while, and let go of the blocks)
    if (at < 0) { this.farWait = 2; this.farBlocks = null; return; }
    const s = this.farWaiting.splice(at, 1)[0], t0 = performance.now();
    this.farBlocks ??= planBlocks(plan().overrides.map);
    const town = farTown(s, this.farBlocks, (x, z) => (x >= 0 && z >= 0 && x < GW && z < GW ? this.grid.topSolid(x, z) + 1 : heightAt(x, z)));
    const g = buildImpostor(town.boxes);
    this.farReach.set(s.id, town.reach);
    if (town.walls) g.add(new THREE.Mesh(town.walls, IMPOSTOR_MAT));
    if (town.roofs) { const r = new THREE.Mesh(town.roofs, IMPOSTOR_MAT); this.farRoofs.set(s.id, r); g.add(r); }
    // Its lights, seen from far off while the town itself isn't loaded
    const far = farLights(s, this.glowMat);
    if (far) g.add(far);
    this.impostors.set(s.id, g);
    this.scene.add(g);
    this.stats.farMs = Math.max(this.stats.farMs, performance.now() - t0);
  }

  // ---------------------------------------------------------------- Nodes
  /** Worked nodes out in the streamed world, by place, kept while their chunk is unloaded: walking away and back doesn't bring them back early. */
  private spent = new Map<string, number>();
  /** The forage plants, drawn as plants (world/foragePlants.ts), put in place twice a second and when a chunk comes or goes. */
  readonly plants = new ForagePlants();
  private plantsIn = 0;
  private plantsDirty = true;
  *forageSpots(): Generator<ForageSpot> { for (const [key, b] of this.buckets) if (this.voxels.chunks.has(key)) yield* b.forage; }

  private bucket(x: number, z: number, persistent = false): NodeBucket {
    const key = chunkKey(Math.floor(x) >> 5, Math.floor(z) >> 5);
    let b = this.buckets.get(key);
    if (!b) this.buckets.set(key, (b = { ores: [], trees: [], fish: [], forage: [], persistent }));
    return b;
  }

  /** Nodes in the 3x3 chunks around a point. */
  nodesNear(x: number, z: number): NodeBucket[] {
    const out: NodeBucket[] = [];
    const cx = Math.floor(x) >> 5, cz = Math.floor(z) >> 5;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const b = this.buckets.get(chunkKey(cx + dx, cz + dz));
      if (b && this.voxels.chunks.has(chunkKey(cx + dx, cz + dz))) out.push(b);
    }
    return out;
  }

  /** Every node in loaded chunks (for respawn ticks). */
  *loadedBuckets(): Generator<NodeBucket> {
    for (const [key, b] of this.buckets) if (this.voxels.chunks.has(key)) yield b;
  }

  private fillFromGrid(cx: number, cz: number): { data: Uint8Array; tint: Float32Array } {
    const data = new Uint8Array(CHUNK_VOL);
    data.fill(B.Stone, 0, BASEMENT);
    const tint = new Float32Array(CHUNK * CHUNK * 6);
    const ox = cx * CHUNK, oz = cz * CHUNK;
    for (let y = 0; y < GSY; y++) for (let lz = 0; lz < CHUNK; lz++) {
      const src = ox + GSX * (oz + lz + GSZ * y);
      data.set(this.grid.data.subarray(src, src + CHUNK), localIdx(0, y, lz));
    }
    for (let lz = 0; lz < CHUNK; lz++) for (let lx = 0; lx < CHUNK; lx++) {
      const i = ((oz + lz) * GSX + ox + lx) * 3;
      const r = this.layout.tint[i], g = this.layout.tint[i + 1], b = this.layout.tint[i + 2];
      tint.set([r, g, b, r * 0.96, g, b * 1.02], (lz * CHUNK + lx) * 6);
    }
    // Re-apply anything worked out before the chunk was unloaded
    const bucket = this.buckets.get(chunkKey(cx, cz));
    if (bucket) {
      const inside = (x: number, z: number) => x >= ox && x < ox + CHUNK && z >= oz && z < oz + CHUNK;
      for (const o of bucket.ores) if (o.depletedUntil && inside(o.x, o.z)) data[localIdx(o.x - ox, o.y, o.z - oz)] = B.Depleted;
      for (const t of bucket.trees) if (t.depletedUntil) {
        for (let i = 1; i < t.trunk.length; i++) { const [x, y, z] = t.trunk[i]; if (inside(x, z)) data[localIdx(x - ox, y, z - oz)] = B.Air; }
        for (const [x, y, z] of t.leaves) if (inside(x, z)) data[localIdx(x - ox, y, z - oz)] = B.Air;
      }
    }
    return { data, tint };
  }

  private chunkLoaded(cx: number, cz: number, r: ChunkResult | null): void {
    this.explored.add(chunkKey(cx, cz));
    if (r) {
      const b = this.bucket(cx * CHUNK, cz * CHUNK);
      b.ores = r.ores.map((o) => ({ id: this.nodeId++, kind: o.kind, x: o.x, y: o.y, z: o.z, depletedUntil: 0 } as OreNode));
      b.trees = r.trees.map((t) => {
        const trunk: [number, number, number][] = [];
        for (let i = 0; i < t.trunk.length; i += 3) trunk.push([t.trunk[i], t.trunk[i + 1], t.trunk[i + 2]]);
        const leaves: [number, number, number, number][] = [];
        for (let i = 0; i < t.leaves.length; i += 4) leaves.push([t.leaves[i], t.leaves[i + 1], t.leaves[i + 2], t.leaves[i + 3]]);
        return { id: this.nodeId++, kind: t.kind, x: t.x, y: t.y, z: t.z, trunk, leaves, logs: t.logs, depletedUntil: 0, choppable: true } as TreeNode;
      });
      // Put back what was worked here before the chunk last went
      for (const o of b.ores) {
        const until = this.spent.get(`o${o.x},${o.y},${o.z}`);
        if (until === undefined) continue;
        this.spent.delete(`o${o.x},${o.y},${o.z}`);
        o.depletedUntil = until;
        this.voxels.set(o.x, o.y, o.z, B.Depleted);
      }
      for (const t of b.trees) {
        const until = this.spent.get(`t${t.x},${t.y},${t.z}`);
        if (until === undefined) continue;
        this.spent.delete(`t${t.x},${t.y},${t.z}`);
        t.depletedUntil = until;
        fellTree(this.voxels, t);
      }
      b.fish = r.fish.map((f) => ({ id: this.nodeId++, x: f.x, y: f.y, z: f.z, water: f.water } as FishSpot));
      b.forage = (r.forage ?? []).map((f) => ({ x: f.x, y: f.y, z: f.z, kind: f.kind, bareUntil: 0 }));
      for (const [x, y, z] of MC_FIELD_PUMPKINS.get(cx + ',' + cz) ?? []) b.forage.push({ x, y, z, kind: 'pumpkin', bareUntil: 0 });
    }
    this.plantsDirty = true;
    this.onChunk?.(cx, cz, r);
  }

  private chunkUnloaded(cx: number, cz: number): void {
    const key = chunkKey(cx, cz);
    const b = this.buckets.get(key);
    if (b && !b.persistent) {
      for (const o of b.ores) if (o.depletedUntil) this.spent.set(`o${o.x},${o.y},${o.z}`, o.depletedUntil);
      for (const t of b.trees) if (t.depletedUntil) this.spent.set(`t${t.x},${t.y},${t.z}`, t.depletedUntil);
      this.buckets.delete(key);
    }
    this.onChunkGone?.(cx, cz);
  }

  // ---------------------------------------------------------------- Map
  private paintTile(cx: number, cz: number, px: Uint8ClampedArray | null): void {
    this.explored.add(chunkKey(cx, cz));
    const sq = squareAt(cx * CHUNK, cz * CHUNK);
    if (sq === 1 && !this.mapImageEast) {
      this.mapImageEast = document.createElement('canvas');
      this.mapImageEast.width = this.mapImageEast.height = WSIZE / MAP_SCALE;
      this.mapCtxEast = this.mapImageEast.getContext('2d')!;
    }
    if (sq === 2 && !this.mapImageSouth) {
      this.mapImageSouth = document.createElement('canvas');
      this.mapImageSouth.width = this.mapImageSouth.height = WSIZE / MAP_SCALE;
      this.mapCtxSouth = this.mapImageSouth.getContext('2d')!;
    }
    const ctx = sq === 1 ? this.mapCtxEast! : sq === 2 ? this.mapCtxSouth! : this.mapCtx;
    const S = MAP_SCALE, n = CHUNK / S, ox = (cx * CHUNK - SQUARES[sq][0]) / S, oz = (cz * CHUNK - SQUARES[sq][1]) / S;
    if (px) {
      // Each pixel of the map is the average of the S x S blocks under it
      const out = new Uint8ClampedArray(n * n * 4);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) {
        let sum = 0;
        for (let dj = 0; dj < S; dj++) for (let di = 0; di < S; di++) sum += px[((j * S + dj) * CHUNK + i * S + di) * 4 + c];
        out[(j * n + i) * 4 + c] = sum / (S * S);
      }
      ctx.putImageData(new ImageData(out, n, n), ox, oz);
    } else ctx.drawImage(this.gwMap, cx * CHUNK, cz * CHUNK, CHUNK, CHUNK, ox, oz, n, n);
  }

  private renderGreenwakeMap(): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = GSX;
    c.height = GSZ;
    const ctx = c.getContext('2d')!;
    const img = ctx.createImageData(GSX, GSZ);
    for (let z = 0; z < GSZ; z++) for (let x = 0; x < GSX; x++) {
      let y = GSY - 1, id = 0;
      for (; y >= 0; y--) { id = this.grid.get(x, y, z); if (id !== B.Air && id !== B.Barrier) break; }
      let col: [number, number, number];
      if (id === B.Water) {
        let d = 0;
        while (d < 6 && this.grid.get(x, y - d, z) === B.Water) d++;
        col = [70 - d * 6, 150 - d * 10, 200 - d * 6];
      } else col = MAP_COLORS[id] ?? [120, 120, 120];
      if (this.layout.exclusion[x + z * GSX] === EX.Building && id !== B.Cobble && id !== B.StoneBrick) col = [170, 82, 60];
      const hN = this.grid.topSolid(x, Math.max(0, z - 1)), hW = this.grid.topSolid(Math.max(0, x - 1), z), h = this.grid.topSolid(x, z);
      // (no brighter than the ground's own colour by much: the snow on the high rim came out as a flat white patch)
      const shade = Math.min(id === B.Snow ? 0.94 : 1.14, 1 + (h - (hN + hW) / 2) * 0.06 + (h - 20) * 0.006);
      const i = (z * GSX + x) * 4;
      img.data[i] = col[0] * shade; img.data[i + 1] = col[1] * shade; img.data[i + 2] = col[2] * shade; img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  exploredKeys(): number[] { return [...this.explored]; }

  // ---------------------------------------------------------------- Far terrain
  /** The far terrain's squares built or on their way (0 the Counties', 1 Morrow's, 2 Serra's). */
  private lodHalves = new Set<number>();
  private wantLod(half: SquareId): void {
    if (this.lodHalves.has(half)) return;
    this.lodHalves.add(half);
    const [x0, z0] = SQUARES[half];
    this.chunks.requestLod(LOD_STEP, x0, z0).then((r) => this.buildLod(r, x0, z0));
  }
  private buildLod(r: { heights: Float32Array; colors: Uint8Array; n: number }, X0 = WMIN, Z0 = WMIN): void {
    const { heights, colors, n } = r;
    const step = LOD_STEP;
    // The authored vale's heights come from its grid
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = X0 + i * step, z = Z0 + j * step;
      if (x >= 0 && z >= 0 && x < GW && z < GW) {
        const top = this.grid.topSolid(Math.min(GSX - 1, x), Math.min(GSZ - 1, z));
        heights[i + j * n] = top + 1;
        const id = this.grid.get(Math.min(GSX - 1, x), top, Math.min(GSZ - 1, z));
        const c = MAP_COLORS[id] ?? [100, 140, 70];
        colors.set([c[0] * 0.72, c[1] * 0.72, c[2] * 0.72], (i + j * n) * 3);
      }
    }
    // A lone sample above the sea with water all round is a sea stack caught by the coarse grid; drawn
    // a square wide it hangs in the haze like a slab, so the far terrain leaves it out (the real
    // stack appears with its chunk).
    for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) {
      const k = i + j * n;
      if (heights[k] > SEA && heights[k - 1] <= SEA && heights[k + 1] <= SEA && heights[k - n] <= SEA && heights[k + n] <= SEA) heights[k] = SEA - 1;
      // Out at sea every stack is a stray: the far terrain is open water there
      else if (heights[k] > SEA && landDist(X0 + i * step, Z0 + j * step) < 0) heights[k] = SEA - 1;
    }
    // How high the ground's drawn at a sample: just under the chunks' own, and the sea bed as it lies, so the shore is
    // where the ground goes under the water and not the edge of a square
    const H = (i: number, j: number) => {
      const h = heights[Math.min(n - 1, Math.max(0, i)) + Math.min(n - 1, Math.max(0, j)) * n];
      return h <= SEA ? Math.max(SEA - 5, h - 0.8) : Math.max(SEA + 0.35, h - 0.5);
    };
    // Land in tiles of TILE x TILE samples, so whatever is off screen isn't drawn; all the water, sea and lakes alike, is
    // one flat sheet over it. The ground runs smoothly from sample to sample: a block's step is a pixel or two out here,
    // where squares of it standing in terraces read as a staircase (owner 2026-12-26).
    const TILE = 64;
    const group = new THREE.Group();
    // Pushed back in depth: where it meets the chunks (see SharedUniforms.uClip) they win
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 8 });
    for (let tj = 0; tj < n - 1; tj += TILE) for (let ti = 0; ti < n - 1; ti += TILE) {
      const w = Math.min(TILE, n - 1 - ti), d = Math.min(TILE, n - 1 - tj), row = w + 1, idx: number[] = [];
      for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) {
        const o = ti + i + (tj + j) * n;
        // (nothing but deep water: the sheet hides it)
        if (Math.max(heights[o], heights[o + 1], heights[o + n], heights[o + n + 1]) <= SEA - 4) continue;
        const a = i + j * row, b = a + 1, c = a + row, e = c + 1;
        // Split along the flatter way across, so a ridge isn't cut into teeth
        if (Math.abs(heights[o] - heights[o + n + 1]) < Math.abs(heights[o + 1] - heights[o + n])) idx.push(a, c, e, a, e, b); else idx.push(a, c, b, b, c, e);
      }
      if (!idx.length) continue;
      const count = row * (d + 1), pos = new Float32Array(count * 3), nor = new Int8Array(count * 4), col = new Uint8Array(count * 4);
      for (let j = 0; j <= d; j++) for (let i = 0; i <= w; i++) {
        const k = i + j * row, gi = ti + i, gj = tj + j, o = (gi + gj * n) * 3;
        pos[k * 3] = X0 + gi * step; pos[k * 3 + 1] = H(gi, gj); pos[k * 3 + 2] = Z0 + gj * step;
        const nx = H(gi - 1, gj) - H(gi + 1, gj), nz = H(gi, gj - 1) - H(gi, gj + 1), ny = step * 2, l = Math.hypot(nx, ny, nz);
        nor[k * 4] = Math.round((nx / l) * 127); nor[k * 4 + 1] = Math.round((ny / l) * 127); nor[k * 4 + 2] = Math.round((nz / l) * 127);
        col[k * 4] = colors[o]; col[k * 4 + 1] = colors[o + 1]; col[k * 4 + 2] = colors[o + 2]; col[k * 4 + 3] = 255;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      // Colours and normals as bytes: the far terrain is a lot of vertices, and phones have little memory
      g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
      g.setAttribute('color', new THREE.BufferAttribute(col, 4, true));
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(idx), 1));
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, mat);
      m.matrixAutoUpdate = false;
      group.add(m);
    }
    {
      // The sea beyond the loaded land: the same water as underfoot (world/water.ts), to the horizon. Laid in squares so
      // the ones behind you aren't drawn, and drawn after the solid things so the far hills stand mirrored in it.
      const y = SEA - 0.3, k = 6, q = WSIZE / k;
      this.farWater ??= createWaterMaterial(this.shared, true);
      for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) {
        const a = X0 + i * q, b = a + q, za = Z0 + j * q, zb = za + q;
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute([a, y, zb, b, y, zb, b, y, za, a, y, zb, b, y, za, a, y, za], 3));
        g.computeBoundingSphere();
        const m = new THREE.Mesh(g, this.farWater);
        m.renderOrder = 1.9; m.onBeforeRender = takeScreen;
        group.add(m);
      }
      if (!this.seaSheet) {
        // ...and the nearer part of it, with its waves
        const m = this.seaSheet = seaSheet(this.shared);
        m.position.y = y; m.renderOrder = 1.9; m.onBeforeRender = takeScreen;
        group.add(m);
      }
    }
    mat.onBeforeCompile = this.farWear;
    mat.customProgramCacheKey = () => 'everrealm-far';
    this.scene.add(group);
  }

  /** What everything past the chunks is drawn with: the ring where the chunks begin cut out of it, the ground's own mottle, and the Frostfair's snow. */
  private farWear = (s: THREE.WebGLProgramParametersWithUniforms): void => {
      s.uniforms.uCenter = this.lodUniforms.uCenter;
      s.uniforms.uRadius = this.lodUniforms.uRadius;
      for (const k of SNOW_UNIFORMS) s.uniforms[k] = LIGHT[k];
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vLodXZ;\nvarying float vLodUp, vLodY;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec3 lp = (modelMatrix * vec4(position, 1.0)).xyz; vLodXZ = lp.xz; vLodY = lp.y; } vLodUp = normal.y;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec2 vLodXZ;\nvarying float vLodUp, vLodY;\nuniform vec2 uCenter;\nuniform float uRadius;\n${SNOW_GLSL}`)
        // Patches and tussocks, so a hill isn't one flat colour; the blocks' own steps along a slope; bare ground where it's
        // steep; and the same snow as lies underfoot (world/snow.ts), none of it on the bed of the sea
        .replace('#include <color_fragment>', `#include <color_fragment>
{
  float off = distance(vLodXZ, uCenter), fine = 1.0 - smoothstep(260.0, 620.0, off), up = clamp(vLodUp, 0.0, 1.0);
  float patchy = (snN(vLodXZ * 0.021) - 0.5) * 0.16 + (snN(vLodXZ * 0.11) - 0.5) * 0.14;
  diffuseColor.rgb *= 1.0 + patchy + (snH(floor(vLodXZ)) - 0.5) * 0.16 * fine;
  float slope = 1.0 - smoothstep(0.72, 0.96, up);
  diffuseColor.rgb *= 1.0 - 0.30 * slope * smoothstep(0.55, 0.95, fract(vLodY + 0.5)) * fine - 0.10 * slope;
  if (uSnow > 0.01 && vLodY > ${(WATER_LEVEL - 0.1).toFixed(2)}) {
    float lies = snowLies(vLodXZ);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.90, 0.93, 0.98), smoothstep(0.1, 0.6, lies + (snN(vLodXZ * 0.05) - 0.5) * 0.5) * 0.92 * smoothstep(0.45, 0.8, up));
  }
}`)
        .replace('void main() {', 'void main() {\n  if (distance(vLodXZ, uCenter) < uRadius) discard;');
  };

  private makeGlowMaterial(): THREE.SpriteMaterial {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d')!;
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    // (owner 2026-11-17: "torchlights have bright light orbs, look unnatural": a warm haze round the flame, not a white ball)
    g.addColorStop(0, 'rgba(255,190,110,0.7)');
    g.addColorStop(0.2, 'rgba(255,160,80,0.3)');
    g.addColorStop(0.55, 'rgba(255,140,60,0.07)');
    g.addColorStop(1, 'rgba(255,130,40,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 });
  }

  /**
   * Names of buildings for the minimap close up: what the signs say (taverns, stables, halls), the
   * lodging houses and banks, and Hollin Ford's own buildings. Signs that only name the town, stand
   * at the Charter Post (which has its own glyph), or aren't a building's name are left out.
   */
  buildingLabels(): { x: number; z: number; text: string }[] {
    const out: { x: number; z: number; text: string }[] = [];
    const skip = /^(Charter Post|FOR SALE|LOT \d|Rooms to let|The Grey\. Stop\.|Shaft ladder)/;
    for (const s of this.sites) for (const d of s.props) {
      if (d.t !== 'sign' || !d.text) continue;
      const text = d.text.replace(/\s*\n\s*/g, ' ');
      if (skip.test(text) || text === s.name) continue;
      out.push({ x: d.x, z: d.z, text });
    }
    for (const L of LODGINGS) out.push({ x: L.x, z: L.z, text: L.name });
    for (const b of BANKS) out.push({ x: b.x, z: b.z, text: 'Charter Bank' });
    const P = this.structures.poi;
    for (const [k, text] of [['reeveDoor', "The Reeve's House"], ['pellDoor', "Pell Garrow's"], ['stall', "Tamsin's Stall"], ['smithy', 'The Smithy'], ['innDoor', 'The Low Water'], ['mill', 'Gorse Mill'], ['fordMill', 'Ford Mill'], ['lantern', 'The Lantern'], ['mootOak', 'The Moot Oak'], ['farm', 'Ashcroft Farm']] as const) {
      const v = P[k];
      if (v) out.push({ x: v.x, z: v.z, text });
    }
    return out;
  }

  /** Smoke emitters near the player (Hollindale chimneys plus active settlements). */
  smokeSources(): THREE.Vector3[] {
    const out = [...this.structures.smoke];
    for (const s of this.activeSites.values()) out.push(...s.smoke);
    return out;
  }

  /** Every swinging door in the vale and the settlements now built round the player. */
  /** Doors that belong to something other than the vale and the settlements (a player's house). */
  extraDoors: () => Door[] = () => [];

  *doors(): Iterable<Door> {
    yield* this.structures.doors;
    yield* this.extraDoors();
    for (const s of this.activeSites.values()) yield* s.doors;
  }
  /** The FOR SALE and LOT boards standing in the loaded sites. */
  *saleSigns(): Generator<BuiltSite['saleSigns'][number]> {
    for (const s of this.activeSites.values()) yield* s.saleSigns;
  }

  /** Builds the props for a site that isn't in the plan (a player's house). */
  buildProps(site: Site): BuiltSite { return buildSiteProps(site, this.props, this.shared.uTime, this.glowMat); }

  update(dt: number, center: THREE.Vector3, elapsed: number, timeScale: number): void {
    this.shared.uTime.value = elapsed;
    FIRE_TIME.value = elapsed; FROST_TIME.value = elapsed; FROST_NIGHT.value = this.sky.night;
    this.sky.update(dt, center, timeScale);
    updateSnow(dt, center.x, center.z, this.sky.coverAt);
    // Underground (a dungeon, a delve, a mine) there's no sky: the same dim cave light at any hour,
    // no sun, the fog gone to dark, and the lamps burning full
    // (well below the land's surface, with rock overhead: not a quarry or a pit open to the sky)
    let below = 0;
    // (rock, two blocks of it or more: a castle built into a hillside had its halls lit as caves)
    if (heightAt(center.x, center.z) - center.y > 5) for (let y = 2, run = 0; y < 26; y++) { run = this.voxels.solidAt(center.x, center.y + y, center.z) ? run + 1 : 0; if (run >= 3) { below = 1; break; } }
    this.under += (below - this.under) * Math.min(1, dt * 2);
    this.sky.underground = below === 1;
    this.easeZone(dt, center, below === 1);
    if (this.under > 0.01) {
      const u = this.under, h = this.sky.hemi, Z = this.zoneNow;
      h.color.lerp(Z.sky, u); h.groundColor.lerp(Z.ground, u);
      h.intensity += (Z.hemi - h.intensity) * u;
      this.sky.sun.intensity *= 1 - u;
      this.sky.fog.color.lerp(Z.fog, u);
      this.sky.fog.near += (Z.near - this.sky.fog.near) * u; this.sky.fog.far += (Z.far - this.sky.fog.far) * u;
    }
    this.lightRooms(dt, center);
    ZONE_GRADE.on = this.under;
    ZONE_GRADE.warm.copy(this.zoneNow.warm); ZONE_GRADE.cool.copy(this.zoneNow.cool);
    this.chunks.update(center.x, center.z);
    this.plantsIn -= dt;
    if (this.plantsIn <= 0 || this.plantsDirty) { this.plantsIn = 0.5; this.plantsDirty = false; this.plants.sync(this.forageSpots(), elapsed); }
    if (center.x > WMAX - 2600) this.wantLod(1);
    if (center.z > WMAX - 2600) this.wantLod(2);
    // The deep sea: its waves, and the still water round whatever people walk about on
    {
      const g = this.gammer.root.position, near = (o: THREE.Object3D) => Math.hypot(o.position.x - center.x, o.position.z - center.z);
      calmSpots([{ x: g.x, z: g.z, r: GAMMER_REACH + 20 }, ...[this.ferry, ...this.ferries].map((f) => f.root).filter((o) => near(o) < 900).sort((a, b) => near(a) - near(b)).slice(0, 3).map((o) => ({ x: o.position.x, z: o.position.z, r: 22 }))]);
    }
    moveSea(dt, center.x, center.z);
    // (waves standing up in front of each other have to hide each other; a flat sea needn't)
    this.waterMat.depthWrite = swellSize(center.x, center.z) > 0.25;
    this.lodUniforms.uCenter.value.set(center.x, center.z);
    this.lodUniforms.uRadius.value = this.chunks.coveredRadius;
    this.nextFarTown(dt, center);
    this.farWoods.update(dt, center.x, center.z, this.chunks.coveredRadius);
    // The chunks stop a block past where the far terrain starts; the far terrain is pushed back in
    // depth, so in that block the chunks always win
    this.shared.uClip.value.set(center.x, center.z, this.chunks.coveredRadius > 0 ? this.chunks.coveredRadius + 1 : 1e9);

    const glow = this.sky.night;
    this.glowMat.opacity = 0.1 + glow * 0.45;
    this.props.glow.emissiveIntensity = 0.5 + glow * 2.2;
    this.structures.sails.rotation.x += dt * 0.5;
    this.structures.wheel.rotation.x += dt * 0.7;
    // The Mewstones ferry keeps her timetable whether anyone is near; she's only drawn when someone is
    this.ferry.update(realmNow() / 1000);
    this.ferry.root.visible = this.ferry.root.position.distanceTo(center) < 900;
    for (const f of this.ferries) { f.update(realmNow() / 1000); f.root.visible = f.root.position.distanceTo(center) < 900; }
    // Gammer swims her round whether anyone is near; she's drawn from a long way off (she's an island)
    this.gammer.update(dt);
    this.gammer.root.visible = this.gammer.root.position.distanceTo(center) < 1400;
    const flick = 0.85 + Math.sin(elapsed * 13) * 0.08 + Math.sin(elapsed * 23.7) * 0.06;
    for (const f of this.structures.fires) f.scale.set(1, flick, 1);

    // The authored vale's props and grass only show while its chunks are around
    const gwDist = Math.hypot(Math.max(0, center.x - GW), Math.max(0, center.z - GW));
    this.structures.group.visible = gwDist < this.chunks.viewRadius * CHUNK - 40;
    this.vegetation.update(center.x, center.z, this.chunks.viewRadius * CHUNK - 30);

    // Settlements build their props when the player approaches; landmarks swap their stand-ins
    for (const s of this.sites) {
      const d = Math.hypot(s.x - center.x, s.z - center.z);
      const active = this.activeSites.get(s.id);
      // Near enough, or any of it inside the loaded chunks (else its voxel houses stand there roofless)
      const near = d < Math.min(s.r, this.chunks.viewRadius * CHUNK - 10) || d - (this.siteReach.get(s.id) ?? 0) < this.chunks.coveredRadius;
      if (near && !active && s.props.length) {
        const built = buildSiteProps(s, this.props, this.shared.uTime, this.glowMat);
        this.scene.add(built.group);
        this.activeSites.set(s.id, built);
      } else if (!near && active && d > s.r + 40) {
        this.scene.remove(active.group);
        active.group.traverse((o) => {
          const m = o as THREE.Mesh;
          if (!m.isMesh && !(o as THREE.Points).isPoints) return;
          if (!m.geometry.userData.shared) m.geometry.dispose();
          const mat = m.material as THREE.MeshLambertMaterial;
          if (mat.userData?.owned) { mat.map?.dispose(); mat.dispose(); } // a batch's sign atlas
        });
        this.activeSites.delete(s.id);
      }
      // A stand-in draws only beyond the loaded chunks (its material is clipped to the far terrain's
      // circle), so it never overlaps the real town; out past it, all of it shows
      const imp = this.impostors.get(s.id);
      if (imp) {
        const span = Math.max(this.siteReach.get(s.id) ?? 0, this.farReach.get(s.id) ?? 0);
        imp.visible = d + span > this.chunks.coveredRadius && d - span < 1700;
        const roofs = this.farRoofs.get(s.id);
        if (roofs) roofs.visible = !this.activeSites.has(s.id);
      }
    }
    for (const s of this.activeSites.values()) {
      for (const f of s.fires) f.scale.set(1, flick, 1);
      for (const sl of s.sails) sl.rotation.z += dt * 0.5;
      for (const gl of s.gulls) animateGull(gl, elapsed, dt, center);
    }
    this.placeLamps(center, Math.max(glow, this.under), flick);
    this.placePools(center, Math.max(glow, this.under), dt);
  }

  /**
   * Pools of lamplight on the ground under every lamp in sight, the far ones included (the real lights go only to the
   * nearest eighteen): a soft disc of warm light, so a street of lamps half a mile off reads as lit, not as dots in the dark.
   */
  private placePools(center: THREE.Vector3, night: number, dt: number): void {
    if (!this.pools) {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 64;
      const c = cv.getContext('2d')!, gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,180,100,0.5)'); gr.addColorStop(0.4, 'rgba(255,160,80,0.2)'); gr.addColorStop(1, 'rgba(255,150,70,0)');
      c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
      const tex = new THREE.CanvasTexture(cv);
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      this.pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat, POOL_MAX);
      this.pools.frustumCulled = false;
      this.pools.count = 0;
      this.pools.renderOrder = 2;
      this.sceneRef?.add(this.pools);
    }
    // ...and a halo round every flame out to the same distance, one draw for them all (owner 2026-11-14: "make it so lights
    // are lit up way farther around you, more in tune with a modern MMO, without eating performance")
    if (!this.halos) {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 64;
      const c = cv.getContext('2d')!, gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      // (owner 2026-11-17: "torchlights have bright light orbs, look unnatural": no hot white core, a soft warm haze that fades out)
      gr.addColorStop(0, 'rgba(255,190,110,0.55)'); gr.addColorStop(0.35, 'rgba(255,165,80,0.22)'); gr.addColorStop(0.7, 'rgba(255,140,60,0.06)'); gr.addColorStop(1, 'rgba(255,130,50,0)');
      c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(POOL_MAX * 3), 3));
      geo.setDrawRange(0, 0);
      this.halos = new THREE.Points(geo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(cv), size: 1.6, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
      this.halos.frustumCulled = false;
      this.halos.renderOrder = 3;
      this.sceneRef?.add(this.halos);
    }
    const mat = this.pools.material as THREE.MeshBasicMaterial;
    // (in mist or thick snow every lamp wears a soft ball of its own light, near ones too, and by day as well)
    const W = this.sky.weather, murk = this.under > 0.5 ? 0 : Math.max(this.sky.whiteout, Math.min(1, Math.max(0, W.mist - 0.3) * 2)) * (0.35 + 0.65 * night);
    mat.opacity = 0.4 * night;
    const hm = this.halos.material as THREE.PointsMaterial;
    hm.opacity = 0.5 * Math.max(night, murk); hm.size = 1.6 + murk * 3.4;
    this.pools.visible = night > 0.05; this.halos.visible = night > 0.05 || murk > 0.05;
    if (!this.halos.visible || (this.poolT -= dt) > 0) return;
    this.poolT = 0.6;
    const m = new THREE.Matrix4(), all: THREE.Vector3[] = [];
    for (const s of this.activeSites.values()) for (const p of s.lamps) all.push(p);
    if (this.structures.group.visible) for (const p of this.structures.lights) all.push(p);
    for (const p of this.extraLamps) all.push(p);
    // (the nearest first, when there are more lamps in sight than pools)
    const near = all.map((p) => ({ p, d: Math.hypot(p.x - center.x, p.z - center.z) })).filter((q) => q.d <= POOL_SEE).sort((a, b) => a.d - b.d);
    let n = 0, h = 0;
    const hp = this.halos.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (const { p, d } of near) {
      // (a haze only round lamps further off, where the eye wants to see them lit; up close the flame and its pool are enough)
      if (h < POOL_MAX && d > (murk > 0.2 ? 3 : 14)) hp.setXYZ(h++, p.x, p.y, p.z);
      if (n >= POOL_MAX) break;
      const key = `${Math.round(p.x * 2)},${Math.round(p.y * 2)},${Math.round(p.z * 2)}`;
      let gy = this.poolGround.get(key);
      if (gy === undefined) {
        if (!this.voxels.isLoaded(Math.floor(p.x), Math.floor(p.z))) continue;
        const g = this.voxels.groundBelow(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z));
        // (a lamp high on a wall or a mast lights nothing it's that far above)
        gy = g > 0 && p.y - g < 6 ? g : null;
        this.poolGround.set(key, gy);
        if (this.poolGround.size > 6000) this.poolGround.clear();
      }
      if (gy === null) continue;
      const r = 7 - (p.y - gy) * 0.4;
      m.makeScale(r, 1, r).setPosition(p.x, gy + 0.03, p.z);
      this.pools.setMatrixAt(n++, m);
    }
    this.pools.count = n;
    this.pools.instanceMatrix.needsUpdate = true;
    hp.needsUpdate = true;
    this.halos.geometry.setDrawRange(0, h);
  }
  private halos: THREE.Points | null = null;
  private sceneRef: THREE.Scene | null = null;
  /** How far underground the player is, eased (0 in the open, 1 well below the surface). */
  private under = 0;

  /** The room's light as it stands now, eased toward the zone you're in (world/zones.ts); the cave's own light where no room says otherwise. */
  private zoneNow = { fog: CAVE_FOG.clone(), near: 24, far: 140, sky: CAVE_SKY.clone(), ground: CAVE_GROUND.clone(), hemi: 1.7, warm: new THREE.Color(1, 1, 1), cool: new THREE.Color(1, 1, 1), flick: 1 };
  private zoneAim: LightZone | null = null;
  private readonly zoneKey = new THREE.PointLight('#ffffff', 0, 30, 1.4);
  private zoneKeyPower = 0;
  private readonly _zc = new THREE.Color();
  /** The zone you're standing in, if any (the last one laid that holds you): for the tests and the debug panel. */
  get zone(): LightZone | null { return this.zoneAim; }

  /**
   * Ease the light toward the room you're in. Between rooms (a passage no zone covers) the last room's light
   * holds, so walking from hall to hall it changes once, not twice; back up in the open it goes back to the
   * cave's own. The key light fades out before it moves to the next room's set piece, and in again there.
   */
  private easeZone(dt: number, c: THREE.Vector3, below: boolean): void {
    if (!below) this.zoneAim = null;
    else {
      let hit: LightZone | null = null;
      for (const s of this.sites) {
        if (!s.zones || !this.activeSites.has(s.id)) continue;
        for (let i = s.zones.length - 1; i >= 0; i--) if (inZone(s.zones[i], c.x, c.y, c.z)) { hit = s.zones[i]; break; }
        if (hit) break;
      }
      if (hit) this.zoneAim = hit;
    }
    const A = this.zoneAim, Z = this.zoneNow, k = Math.min(1, dt * 1.4), c2 = this._zc;
    Z.fog.lerp(A ? c2.set(A.fog) : CAVE_FOG, k);
    Z.sky.lerp(A ? c2.set(A.sky) : CAVE_SKY, k);
    Z.ground.lerp(A ? c2.set(A.ground) : CAVE_GROUND, k);
    Z.near += ((A?.near ?? 24) - Z.near) * k; Z.far += ((A?.far ?? 140) - Z.far) * k;
    Z.hemi += ((A?.hemi ?? 1.7) - Z.hemi) * k;
    Z.flick += ((A?.flick ?? 1) - Z.flick) * k;
    const w = A?.warm ?? [1, 1, 1], cl = A?.cool ?? [1, 1, 1];
    Z.warm.lerp(c2.setRGB(w[0], w[1], w[2]), k); Z.cool.lerp(c2.setRGB(cl[0], cl[1], cl[2]), k);
    // The key: fade out, move, fade in
    const key = A?.key, L = this.zoneKey;
    const there = key && Math.abs(L.position.x - key.x) + Math.abs(L.position.y - key.y) + Math.abs(L.position.z - key.z) < 0.5;
    if (key && (there || this.zoneKeyPower < 0.05)) {
      if (!there) { L.position.set(key.x, key.y, key.z); L.color.set(key.color); L.distance = key.reach; }
      this.zoneKeyPower += (key.power * this.under - this.zoneKeyPower) * k;
    } else this.zoneKeyPower += (0 - this.zoneKeyPower) * Math.min(1, dt * 3);
    // (a set piece's light breathes a little, like daylight through moving cloud far above, or a fire)
    const t = performance.now() / 1000;
    L.intensity = this.zoneKeyPower * (0.96 + 0.03 * Math.sin(t * 1.3) + 0.01 * Math.sin(t * 5.1));
  }

  /**
   * Hang the light pool on the lamps nearest the player: every interior lamp, lantern and fire in
   * the vale and in the settlements around. Lights fade out as they drop off the end of the
   * nearest-N list, so walking down a street hands them on without popping.
   */
  private placeLamps(center: THREE.Vector3, night: number, flick: number): void {
    const N = this.lampLights.length;
    const best: THREE.Vector3[] = [], dist: number[] = [];
    const consider = (p: THREE.Vector3) => {
      const d = (p.x - center.x) ** 2 + (p.y - center.y) ** 2 * 2 + (p.z - center.z) ** 2;
      if (dist.length > N && d >= dist[N]) return;
      let i = dist.length;
      while (i > 0 && dist[i - 1] > d) i--;
      dist.splice(i, 0, d); best.splice(i, 0, p);
      if (dist.length > N + 1) { dist.pop(); best.pop(); }
    };
    if (this.structures.group.visible) for (const p of this.structures.lights) consider(p);
    for (const s of this.activeSites.values()) for (const p of s.lamps) consider(p);
    for (const p of this.extraLamps) consider(p);
    // Lit a little by day (dark rooms), fully from dusk
    const level = LAMP_POWER * (0.3 + 0.7 * Math.max(night, this.roofed * 0.8)) * (0.92 + (flick - 0.85) * 0.5);
    const edge = dist.length > N ? Math.sqrt(dist[N]) : Infinity;
    // (the graphics overhaul) each flame its own flicker, out of step with the next by where it stands, so a street
    // of lamps doesn't pulse as one
    const t = performance.now() / 1000;
    for (let i = 0; i < N; i++) {
      const l = this.lampLights[i];
      if (i >= best.length) { l.intensity = 0; continue; }
      l.position.copy(best[i]);
      l.color.copy(LAMP_TINT.get(best[i]) ?? LAMP_ORANGE);
      const ph = (best[i].x * 12.9898 + best[i].z * 78.233) % 6.283;
      // (under the ground the room says how hard the torches flicker: a draughty hall's gutter, a still vault's hardly do)
      const fl = 1 + (this.zoneNow.flick - 1) * this.under;
      const own = 1 - 0.06 * fl + fl * (0.04 * Math.sin(t * 7.3 + ph) + 0.025 * Math.sin(t * 19.1 + ph * 2.3) + 0.015 * Math.sin(t * 41 + ph * 3.7));
      l.intensity = level * own * Math.min(1, (edge - Math.sqrt(dist[i])) / 6);
    }
  }

  /** How far indoors the player is, eased (0 in the open, 1 well inside a room): under blocks or a roof, all round. */
  roofed = 0;
  private roofAim = 0;
  private roofT = 0;
  /**
   * A room is lit by its lamps and what comes in at the windows, not by the whole sky: the sky's light goes down as you
   * come in and the lamps come up. The walls know which of them are indoors (world/meshCore.ts) and keep their own share,
   * so the street through the door is as bright as it was, and a doorway seen from the street is dim.
   */
  private lightRooms(dt: number, c: THREE.Vector3): void {
    if ((this.roofT -= dt) <= 0) {
      this.roofT = 0.2;
      let n = 0;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const x = c.x + i * 1.7, z = c.z + j * 1.7;
        if (roofWithin(x, z) > c.y + 1.5) { n++; continue; }
        for (let y = 2; y < 22; y++) { const id = this.voxels.get(Math.floor(x), Math.floor(c.y + y), Math.floor(z)); if (isSolid(id) && !BLOCKS[id]?.seeThrough) { n++; break; } }
      }
      this.roofAim = n < 5 ? 0 : Math.min(1, (n - 4) / 4);
    }
    this.roofed += (this.roofAim - this.roofed) * Math.min(1, dt * 2.2);
    const night = this.sky.night, dim = 0.74 - night * 0.30, all = 1 + (dim - 1) * this.roofed, u = this.under;
    this.sky.hemi.intensity *= all + (1 - all) * u;
    this.shared.uRooms.value.set(1 / all + (1 - 1 / all) * u, dim / all + (1 - dim / all) * u);
  }

  /** Chunk coordinates the player is in. */
  static chunkOf(x: number, z: number): [number, number] { return [Math.floor(x / CHUNK), Math.floor(z / CHUNK)]; }
}
