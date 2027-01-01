import type { BoardState } from './Boarding';
import * as THREE from 'three';
import { HULLS, inFreewater, LANES, pointOfSail, RAIDERS, REVENUE_PRICE, windAt, type Hull, type HullId, type Livery, type RaiderKind } from '../data/naval';
import { B, isSolid } from '../world/blocks';
import { realmNow } from '../world/clock';
import type { PropMaterials } from '../world/props';
import { shipModel, SHIPS } from '../world/ships';
import { baseDesign, buildShip, decodeDesign, type Battery, type BuiltShip, type Gun } from '../data/shipParts';
import { SEA } from '../world/terrain';
import { stormAt, swellAt, swellSize } from '../world/swell';
import type { VoxelWorld } from '../world/VoxelWorld';

// Ships under sail, and fighting them (the ships and the sea lanes: data/naval.ts). You take the helm of
// a ship of your own or a hired one: W and S set and take in sail (furled, fighting sail, all plain sail),
// A and D put the helm over, Q fires the port broadside and E the starboard. The wind is everyone's: run
// before it or reach across it and she flies; point her up into it and she stops. Her guns are on her
// sides, so you fight her by turning her: bring the enemy abeam and fire.
//
// Brethren raiders work the sea lanes and come for any ship that isn't theirs; revenue cutters come for
// captains with a price on them. Out in the Freewater, other players' ships (online: server/naval.mjs)
// can be fired on and fire back. A ship sunk under you goes to the bottom with you swimming; the yard
// will raise her again for a tenth of her worth.

export interface SailingHost {
  scene: THREE.Scene;
  props: PropMaterials;
  voxels: VoxelWorld;
  sfx(name: string, vol?: number): void;
  system(text: string): void;
  banner(title: string, sub: string): void;
  floatAt(pos: THREE.Vector3, h: number, text: string, kind: 'player' | 'enemy' | 'crit'): void;
  /** A raider went down to your guns. */
  sank(kind: RaiderKind, name: string, at: THREE.Vector3): void;
  /** Your ship went down under you, here. */
  lost(at: THREE.Vector3): void;
  /** The largest price on your head in any town's book (the revenue cutters' business). */
  wanted(): number;
  /** A raider a story wants at sea (the Black Hen, for the Margery's Bell), for the lane it works; or null. */
  raiderName?(lane: number): string | null;
  /** Your mastery's share in your own guns and your own hull (data/mastery.ts). */
  gunMul?(): number;
  hullMul?(): number;
  /** Online: your ship's state for the others, a hit you've landed on someone's ship, your ship gone down to someone. */
  sendState?(s: ShipState | null): void;
  sendHit?(name: string, dmg: number): void;
  sendSunk?(by: string | null): void;
  /** A boarding of yours under way, for the others; and word of somebody else's. */
  boarding?(): BoardState | null;
  boardingBy?(name: string, s: Ship, b: BoardState | null): void;
  /** Does a ball strike a waterspout here (game/SeaStorms.ts)? */
  spoutShot?(at: THREE.Vector3, mine: boolean): boolean;
}

/** A ship as the realm passes it between players. */
export interface ShipState { hull: HullId; livery: Livery; x: number; z: number; yaw: number; sails: number; hp: number; sinking: boolean; /** Her design (data/shipParts.ts), if she was built to one. */ d?: string; /** She's lashed to a raider, and how (game/Boarding.ts). */ b?: BoardState }

const SAIL_SET = [0, 0.55, 1];
const V = () => new THREE.Vector3();
const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
const angleTo = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/** Is the sea open (water at the surface, nothing over it) at a point? Unloaded ground counts as sea. */
function openSea(V: VoxelWorld, x: number, z: number): boolean {
  const ix = Math.floor(x), iz = Math.floor(z);
  if (!V.isLoaded(ix, iz)) return true;
  return V.get(ix, SEA - 1, iz) === B.Water && !isSolid(V.get(ix, SEA, iz));
}

/**
 * What a fight leaves on a ship (owner 2026-11-27: "destruction maybe for combat or quests events etc", "naval combat";
 * the voxel-destruction kit's way, made over for our ships): a ball that strikes her hull leaves a charred hole where it
 * went in; as she's beaten down fires break out on her deck, one, then two, then three, each throwing smoke downwind;
 * her carpenter's repairs put them out again. When she goes down she goes up first: a burst of fire, her deck alight,
 * and wreckage left floating where she was.
 */
const SCAR_MATS = ['#1e1612', '#2a1e16', '#14100c'].map((c) => new THREE.MeshLambertMaterial({ color: c }));
const SCAR_RIM = new THREE.MeshLambertMaterial({ color: '#a8885a' }); // (the raw wood round a hole, splintered pale, so it shows on any hull)
const FLAME_MATS = ['#ff6a1a', '#ffa030', '#ffe080'].map((c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
const SCAR_GEO = new THREE.BoxGeometry(0.5, 0.42, 0.08), RIM_GEO = new THREE.BoxGeometry(0.66, 0.56, 0.05), FLAME_GEO = new THREE.BoxGeometry(0.5, 1, 0.5);
type Fire = { at: THREE.Vector3; flame: THREE.Group; smoke: number };

export class Ship {
  readonly root = new THREE.Group();
  /** Her scars and fires: tilted with her hull as she rolls (place). */
  readonly fxRoot = new THREE.Group();
  readonly fires: Fire[] = [];
  private scars = 0;
  private readonly set: THREE.Group;
  private readonly furled: THREE.Group;
  readonly pos = V();
  yaw = 0;
  speed = 0;
  /** 0 furled, 1 fighting sail, 2 all plain sail. */
  sails = 0;
  hp: number;
  /** Seconds to each broadside: [port, starboard]. */
  readonly reload: [number, number] = [0, 0];
  /** How she lies on the sea: rolled over to one side, and her bow up. */
  roll = 0;
  private pitch = 0;
  /** Going down: seconds since she started, or -1 afloat. */
  sinking = -1;
  /** A raider's mind; a remote captain's name. */
  npc: { kind: RaiderKind; name: string; flee: boolean; think: number; goal: THREE.Vector3; lane: number } | null = null;
  remote: string | null = null;
  /** Each gun deck's loading, a side: [port, starboard], a number a deck (data/shipParts.ts batteries). */
  readonly deckReload: [number[], number[]] = [[], []];
  /** The bow and stern chasers' loading. */
  chaserReload = 0;
  /** Her rigging, whole at 1: shot that cuts it (chain shot above all) slows her till it's mended. */
  rig = 1;
  /** Lashed alongside another (game/Boarding.ts): how high she lies, and how nearly she's there. */
  lash: { y: number; k: number } | null = null;
  /** A prize, sailing for the yard under your hands: seconds till she's out of sight. */
  prize = 0;
  /** You had her beaten and let her go: nobody's paid for sinking her after that. */
  spared = false;
  /** What the hands aboard do for her (data/shipCrew.ts). */
  mates: { reload: number; mend: number; repair: number; turn: number; upwind: number; speed: number } = { reload: 1, mend: 1, repair: 0, turn: 1, upwind: 0, speed: 1 };
  /** Seconds since she last fired or was struck: once it's quiet her carpenter and bosun get to work. */
  quiet = 0;
  ramCd = 0;
  /** Her gun decks as built; a ship with no design fires her hull's broadside as one. */
  batteries(): Battery[] { const b = this.hull as BuiltShip; return Array.isArray(b.batteries) ? b.batteries : this.hull.guns ? [{ gun: oldGun(this.hull), n: this.hull.guns }] : []; }
  /** Each broadside's loading, for the helm's display: how much is done, and the seconds left. Null: she carries none. */
  loading(): [{ u: number; s: number }, { u: number; s: number }] | null {
    const b = this.batteries();
    if (!b.length) return null;
    const all = Math.max(...b.map((x) => x.gun.reload)) * this.reloadMul(), one = (i: 0 | 1) => ({ u: 1 - Math.min(1, this.reload[i] / all), s: this.reload[i] });
    return [one(0), one(1)];
  }
  reloadMul(): number { return ((this.hull as BuiltShip).reloadMul ?? 1) * this.mates.reload; }
  /** Where a remote ship is heading, for smoothing. */
  readonly goal = V();
  goalYaw = 0;

  constructor(M: PropMaterials, readonly hull: Hull, readonly livery: Livery) {
    const o = { hull: livery.hull, wale: livery.wale, sail: livery.sail, name: livery.name.toUpperCase().slice(0, 18) };
    this.set = shipModel(M, hull.kind, { ...o, sails: 'set' });
    this.furled = shipModel(M, hull.kind, { ...o, sails: 'furled' });
    this.root.add(this.set, this.furled);
    // what she was built with shows on her (data/shipParts.ts)
    const kit = shipKit(hull, SHIPS[hull.kind].deck + 0.17);
    if (kit) { this.set.add(kit); this.furled.add(kit.clone()); }
    this.hp = hull.hp;
    this.root.add(this.fxRoot);
    this.show();
  }

  /** A ball went into her here (world space): a charred hole in her side, where it struck. */
  scar(p: THREE.Vector3): void {
    if (this.scars >= 22) return;
    this.root.updateMatrixWorld(true);
    const at = this.fxRoot.worldToLocal(p.clone());
    // on her side, at the waterline or above it, flush with her planking (the model runs along x, her beam across z)
    const sd = at.z >= 0 ? 1 : -1, half = this.hull.beam * 0.5;
    at.z = sd * (half * 0.98 + 0.04); at.y = Math.max(0.3, Math.min(this.deck - 0.2, at.y)); at.x = Math.max(-this.hull.len * 0.45, Math.min(this.hull.len * 0.45, at.x));
    const hole = new THREE.Mesh(SCAR_GEO, SCAR_MATS[this.scars % 3]), rim = new THREE.Mesh(RIM_GEO, SCAR_RIM);
    for (const m of [rim, hole]) { m.position.copy(at); m.rotation.set(0, 0, (Math.random() - 0.5) * 0.8); this.fxRoot.add(m); }
    hole.position.z += sd * 0.03;
    this.scars++;
  }

  /** A fire on her deck, somewhere along it. */
  burn(): void {
    const flame = new THREE.Group();
    for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(FLAME_GEO, FLAME_MATS[i]); m.position.set((Math.random() - 0.5) * 0.5, 0, (Math.random() - 0.5) * 0.5); m.scale.setScalar(1 - i * 0.25); flame.add(m); }
    const at = new THREE.Vector3((Math.random() - 0.5) * this.hull.len * 0.7, this.deck + 0.1, (Math.random() - 0.5) * this.hull.beam * 0.5);
    flame.position.copy(at);
    this.fxRoot.add(flame);
    this.fires.push({ at, flame, smoke: Math.random() * 0.3 });
  }
  /** Her carpenter's work: the newest fire out. */
  douse(): void { const f = this.fires.pop(); if (f) this.fxRoot.remove(f.flame); }
  /** How many fires a ship this beaten carries: one under three quarters, two under half, three under a quarter. */
  firesFor(): number { const k = this.hp / this.hull.hp; return k < 0.25 ? 3 : k < 0.5 ? 2 : k < 0.75 ? 1 : 0; }

  get deck(): number { return SHIPS[this.hull.kind].deck + 0.17; }
  get fwd(): THREE.Vector3 { return tmp.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)); }
  /** Starboard: to the right of her heading. */
  side(sd: 1 | -1, out = V()): THREE.Vector3 { return out.set(-Math.cos(this.yaw) * sd, 0, Math.sin(this.yaw) * sd); }
  private show(): void { this.set.visible = this.sails > 0; this.furled.visible = this.sails === 0; }

  setSails(n: number): void { const k = Math.max(0, Math.min(2, n)); if (k !== this.sails) { this.sails = k; this.show(); } }

  /** Under way for dt: the wind on her sails, the helm (turn, -1..1), the land in her way. */
  sail(dt: number, turn: number, V2: VoxelWorld, wind: { dir: number; strength: number }): void {
    const h = this.hull;
    // (her rig decides how close to the wind she points and how she runs before it; torn rigging, how much of it draws)
    const b = h as BuiltShip, off = Math.atan2(Math.sin(wind.dir - this.yaw), Math.cos(wind.dir - this.yaw));
    const running = Math.abs(off) < 0.9 ? (b.downwind ?? 1) : 1;
    const want = h.speed * SAIL_SET[this.sails] * this.mates.speed * pointOfSail(off - Math.sign(off || 1) * ((b.upwind ?? 0) + this.mates.upwind)) * running * (0.55 + 0.45 * wind.strength) * (0.35 + 0.65 * this.rig);
    this.speed += (want - this.speed) * Math.min(1, dt * (want > this.speed ? 0.3 : 0.6));
    this.yaw += turn * h.turn * this.mates.turn * dt * (0.3 + 0.7 * Math.min(1, this.speed / h.speed));
    // (slower up the face of a big wave, and away down its back)
    const f = this.fwd, step = this.speed * dt * (1 - Math.max(-0.5, Math.min(0.5, this.pitch * 1.6)));
    const nx = this.pos.x + f.x * step, nz = this.pos.z + f.z * step;
    const bow = h.len * 0.5 + 0.5, beam = h.beam * 0.5;
    const sx = f.z * beam, sz = -f.x * beam;
    if (openSea(V2, nx + f.x * bow, nz + f.z * bow) && openSea(V2, nx + sx, nz + sz) && openSea(V2, nx - sx, nz - sz) && openSea(V2, nx - f.x * bow * 0.8, nz - f.z * bow * 0.8)) {
      this.pos.x = nx; this.pos.z = nz;
    } else this.speed *= -0.25;
  }

  /** Model where she is: the swell under her, heeling to the wind when she's pressed; going down by the head when she's sinking. */
  place(wind: { dir: number; strength: number }): void {
    const t = performance.now() / 1000 + this.pos.x * 0.01;
    const heel = this.sails ? Math.sin(wind.dir - this.yaw) * 0.06 * SAIL_SET[this.sails] * wind.strength : 0;
    let y = SEA - 0.14 + Math.sin(t * 0.9) * 0.16, pitch = Math.sin(t * 0.7) * 0.03, roll = Math.sin(t * 0.55 + 1) * 0.025 + heel;
    // Out on the big waves she lies as they lie under her: her bow, her stern and her two sides each on the water there
    if (swellSize(this.pos.x, this.pos.z) > 0.02) {
      const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw), a = this.hull.len * 0.38, b = this.hull.beam * 0.5, { x, z } = this.pos;
      const mid = swellAt(x, z), bow = swellAt(x + fx * a, z + fz * a), aft = swellAt(x - fx * a, z - fz * a), stb = swellAt(x - fz * b, z + fx * b), port = swellAt(x + fz * b, z - fx * b);
      const lie = Math.max((mid * 2 + bow + aft) / 4, mid - this.deck * 0.45);
      y += lie; pitch += Math.atan2(bow - aft, a * 2) * 0.9; roll += Math.max(-0.4, Math.min(0.4, Math.atan2(port - stb, b * 2) * 0.7));
    }
    // (made fast to another ship: the two lie still together, near enough, at a height a body can stand on)
    if (this.lash) { const k = this.lash.k; y += (this.lash.y - y) * k; pitch *= 1 - k * 0.94; roll *= 1 - k * 0.94; }
    this.roll = roll; this.pitch = pitch;
    if (this.sinking >= 0) { const k = Math.min(1, this.sinking / 6); y -= k * k * (this.deck + 6); pitch -= k * 0.35; roll += k * 0.3; }
    this.root.position.set(this.pos.x, y, this.pos.z);
    this.root.rotation.set(0, this.yaw - Math.PI / 2, 0, 'YXZ');
    this.set.rotation.set(roll, 0, pitch);
    this.furled.rotation.copy(this.set.rotation);
    this.fxRoot.rotation.copy(this.set.rotation);
  }

  /** Where someone stands at her helm, on her quarterdeck aft. */
  helm(out = V()): THREE.Vector3 {
    // (her deck tips with her, and whoever's standing on it goes with it)
    const h = this.set.userData.helm as { x: number; y: number; z: number };
    return out.set(h.x, h.y, h.z).applyEuler(this.set.rotation).applyEuler(this.root.rotation).add(this.root.position);
  }
  /** Has she a wheel, or a tiller? */
  get wheeled(): boolean { return !!(this.set.userData.helm as { wheel: boolean }).wheel; }
  /** The wheel (or tiller) of whichever of her two models is showing. */
  get wheel(): THREE.Object3D | null { return (this.set.visible ? this.set : this.furled).getObjectByName(this.wheeled ? 'wheel' : 'tiller') ?? null; }
  /** The rudder: -1 hard to starboard, 1 to port, and the wheel turned to match. */
  rudder = 0;
  turnWheel(dt: number, turn: number): void {
    this.rudder += (turn - this.rudder) * Math.min(1, dt * 3.2);
    for (const m of [this.set, this.furled]) {
      const w = m.getObjectByName('wheel'), t = m.getObjectByName('tiller');
      if (w) w.rotation.x = -this.rudder * 2.4;
      if (t) t.rotation.y = -this.rudder * 0.16;
    }
  }

  /** Is a point inside her hull (or near enough above it to strike her rigging and deck)? */
  struck(p: THREE.Vector3): boolean {
    if (this.sinking >= 0) return false;
    const dx = p.x - this.pos.x, dz = p.z - this.pos.z;
    const along = dx * Math.sin(this.yaw) + dz * Math.cos(this.yaw), across = -dx * Math.cos(this.yaw) + dz * Math.sin(this.yaw);
    return Math.abs(along) < this.hull.len * 0.5 && Math.abs(across) < this.hull.beam * 0.5 + 0.25 && p.y > this.root.position.y - 1.1 && p.y < this.root.position.y + this.deck + 3.2;
  }
}

/** A ball in flight, whose it is, and what it does when it lands. */
type Ball = { mesh: THREE.Mesh; pos: THREE.Vector3; vel: THREE.Vector3; from: Ship; dmg: number; life: number; vsRig: number };
const kitMats = new Map<string, THREE.MeshLambertMaterial>();
const kitMat = (c: string, glow = false) => { const k = c + (glow ? '+' : ''); let m = kitMats.get(k); if (!m) { m = new THREE.MeshLambertMaterial({ color: c, ...(glow ? { emissive: new THREE.Color(c), emissiveIntensity: 0.8 } : {}) }); kitMats.set(k, m); } return m; };
const kitBox = new THREE.BoxGeometry(1, 1, 1), kitCyl = new THREE.CylinderGeometry(1, 1, 1, 8), kitCone = new THREE.ConeGeometry(1, 1, 8);
/**
 * What a ship built to a design shows of it (owner 2026-11-19, ship building): her ram, figurehead and chasers, her
 * sterncastle or her great cabin's lit windows, iron bands or copper along her hull, and her guns run out of their ports
 * by deck, long or squat as they are. Along +x from her middle (the model's way), her deck at deck.
 */
function shipKit(h: Hull, deck: number): THREE.Group | null {
  const b = h as BuiltShip;
  if (!b.design) return null;
  const g = new THREE.Group(), L = h.len, B = h.beam, P = b.design.parts;
  const put = (geo: THREE.BufferGeometry, color: string, x: number, y: number, z: number, sx: number, sy: number, sz: number, rx = 0, ry = 0, rz = 0, glow = false) => { const m = new THREE.Mesh(geo, kitMat(color, glow)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m; };
  const barrel = (x: number, y: number, z: number, len: number, r: number, dir: 'x' | '-x' | 'z' | '-z', color = '#2a2a2e') => {
    const along = dir === 'x' || dir === '-x';
    const sgn = dir === 'x' || dir === 'z' ? 1 : -1;
    put(kitCyl, color, x + (along ? sgn * len / 2 : 0), y, z + (along ? 0 : sgn * len / 2), r, len, r, along ? 0 : Math.PI / 2, 0, along ? Math.PI / 2 : 0);
  };
  // the bow
  if (P.bow === 'ram') put(kitCone, '#b08d57', L / 2 + 0.55, 0.35, 0, 0.32, 1.3, 0.32, 0, 0, -Math.PI / 2);
  if (P.bow === 'figurehead') { put(kitBox, '#d8b04a', L / 2 + 0.15, deck - 0.45, 0, 0.35, 0.9, 0.3, 0, 0, -0.5); put(kitBox, '#e8d8b0', L / 2 + 0.35, deck - 0.05, 0, 0.25, 0.28, 0.25); }
  if (P.bow === 'bowchaser') barrel(L / 2 - 1.2, deck + 0.45, 0, 1.6, 0.12, 'x');
  // the stern
  if (P.stern === 'castle') { put(kitBox, '#4a3420', -L / 2 + L * 0.14, deck + 0.6, 0, L * 0.26, 1.2, B * 0.82); put(kitBox, '#2e2014', -L / 2 + L * 0.14, deck + 1.25, 0, L * 0.28, 0.12, B * 0.88); }
  if (P.stern === 'cabin') for (const z of [-B * 0.25, 0, B * 0.25]) put(kitBox, '#ffd890', -L / 2 - 0.02, deck - 0.25, z, 0.05, 0.35, B * 0.16, 0, 0, 0, true);
  if (P.stern === 'sternchaser') barrel(-L / 2 + 1.2, deck + 0.85, 0, 1.4, 0.11, '-x');
  // the planking
  if (P.plank === 'ironband') for (const sd of [1, -1]) for (const y of [deck - 0.65, deck - 0.2]) put(kitBox, '#3a3c40', 0, y, sd * (B / 2 + 0.02), L * 0.66, 0.1, 0.05);
  // (copper at the waterline, along her straight middle: the hull narrows toward the keel, where a band would stand off it)
  if (P.plank === 'copper') for (const sd of [1, -1]) put(kitBox, '#c07040', 0, Math.max(0.32, deck - 1.0), sd * (B / 2 - 0.03), L * 0.5, 0.16, 0.05);
  // the guns, deck by deck, run out of her ports on both sides
  b.batteries.forEach((bt, bi) => {
    const n = bt.n, y = deck + 0.25 + bi * 0.45;
    const len = bt.gun.id === 'long' ? 1.1 : bt.gun.id === 'carronade' ? 0.55 : 0.75, r = bt.gun.id === 'carronade' ? 0.17 : bt.gun.id === 'light' ? 0.09 : 0.12;
    for (let k = 0; k < n; k++) {
      const x = (n === 1 ? 0 : (k / (n - 1) - 0.5) * L * 0.62) + (bi % 2 ? 0.7 : 0);
      for (const sd of [1, -1] as const) barrel(x, y, sd * (B / 2 - 0.2), len, r, sd > 0 ? 'z' : '-z', bt.gun.id === 'chain' ? '#3a3026' : '#2a2a2e');
    }
  });
  return g;
}

/** The guns of a ship with no design: her hull's broadside as one deck. */
const oldGun = (h: Hull): Gun => ({ id: 'old', name: 'guns', dmg: h.shot, speed: 46, life: 4, reload: h.reload, mass: 0, vsRig: 1 });
/** Smoke, a splash, a splinter: a mesh that grows, falls and fades. */
type Fx = { mesh: THREE.Mesh; vel: THREE.Vector3; grow: number; life: number; max: number; fall: number };

export class Sailing {
  /** The ship you're sailing, and whether you have the helm. */
  mine: Ship | null = null;
  atHelm = false;
  readonly ships: Ship[] = [];
  private balls: Ball[] = [];
  private fx: Fx[] = [];
  /** What's left on the water where a ship went down: planks, casks, a spar, drifting and going under in time. */
  private wreck: { mesh: THREE.Mesh; vel: THREE.Vector3; spin: number; life: number }[] = [];
  private readonly wreckGeos = [new THREE.BoxGeometry(1.6, 0.14, 0.32), new THREE.BoxGeometry(0.9, 0.12, 0.3), new THREE.CylinderGeometry(0.32, 0.32, 0.8, 8), new THREE.CylinderGeometry(0.12, 0.12, 4, 6).rotateZ(Math.PI / 2)]; // (the spar laid flat)
  private spawnT = 0;
  private sendT = 0;
  private readonly ballGeo = new THREE.SphereGeometry(0.18, 6, 5);
  private readonly ballMat = new THREE.MeshLambertMaterial({ color: '#1a1a1c' });
  private readonly puffGeo = new THREE.IcosahedronGeometry(0.6, 0);
  private readonly splashGeo = new THREE.CylinderGeometry(0.25, 0.6, 1, 7, 1, true);
  private readonly chipGeo = new THREE.BoxGeometry(0.12, 0.08, 0.35);

  constructor(private host: SailingHost) {}

  /** The wind, and where a storm's blowing (at a ship, or yours), a gale of it. */
  wind(s: Ship | null = this.mine): { dir: number; strength: number } { const w = windAt(realmNow()); if (s) w.strength += stormAt(s.pos.x, s.pos.z) * 0.9; return w; }

  // ------------------------------------------------------------------------------- your ship

  /** Launch a ship of yours (or a hired one) at a berth, and take her helm. */
  launch(hullId: HullId, livery: Livery, x: number, z: number, yaw: number, hp?: number, design?: string): Ship {
    this.stow();
    // (a ship built to a design of yours sails and fights as it adds up: data/shipParts.ts)
    const d = design ? decodeDesign(design) : null;
    const s = new Ship(this.host.props, d && d.keel === hullId ? buildShip(d) : design === undefined ? HULLS[hullId] : buildShip(baseDesign(hullId)), livery);
    s.pos.set(x, SEA, z);
    s.yaw = yaw;
    if (hp !== undefined) s.hp = Math.max(1, Math.min(s.hull.hp, hp));
    s.place(this.wind());
    this.host.scene.add(s.root);
    this.mine = s;
    this.atHelm = true;
    return s;
  }

  /** Your ship back to the yard (out of the water). */
  stow(): void {
    if (!this.mine) return;
    this.host.scene.remove(this.mine.root);
    this.mine = null;
    this.atHelm = false;
    this.host.sendState?.(null);
  }

  /** At the helm, each frame: sails (+1 set more, -1 take in), helm (-1..1), and a broadside wanted (-1 port, 1 starboard, 0 none). */
  steer(dt: number, sails: number, turn: number, fire: -1 | 0 | 1, chase = false): void {
    const s = this.mine;
    if (!s || s.sinking >= 0 || s.lash) return;
    if (sails) { const was = s.sails; s.setSails(s.sails + sails); if (s.sails !== was) this.host.sfx(s.sails > was ? 'open' : 'close', 0.6); }
    s.turnWheel(dt, turn);
    s.sail(dt, turn, this.host.voxels, this.wind(s));
    if (fire) this.broadside(s, fire);
    if (chase) this.chase(s);
  }

  /** Fire a broadside, if her guns on that side are loaded. */
  /** How many times your guns have gone (a load below may mind: game/Freight.ts). */
  volleys = 0;
  broadside(s: Ship, sd: -1 | 1): boolean {
    const i = sd < 0 ? 0 : 1;
    if (s.sinking >= 0) return false;
    const bats = s.batteries(), f = s.fwd.clone(), side = s.side(sd);
    let fired = false, k = 0;
    // every deck that's loaded fires, each its own guns, and each loads again in its own time
    bats.forEach((bt, bi) => {
      if ((s.deckReload[i][bi] ?? 0) > 0) return;
      s.deckReload[i][bi] = bt.gun.reload * s.reloadMul();
      fired = true; if (s === this.mine && bi === 0) this.volleys++;
      const n = bt.n, y = s.root.position.y + s.deck + 0.55 + bi * 0.45;
      for (let g = 0; g < n; g++) {
        const along = (n === 1 ? 0 : (g / (n - 1) - 0.5) * s.hull.len * 0.62) + (bi % 2 ? 0.7 : 0);
        const at = V().set(s.pos.x + f.x * along + side.x * (s.hull.beam * 0.5 + 0.35), y, s.pos.z + f.z * along + side.z * (s.hull.beam * 0.5 + 0.35));
        // A ripple of fire down her side, not all at once
        setTimeout(() => this.shoot(s, at, side, f, bt.gun), (k++) * 90 + Math.random() * 40);
      }
    });
    s.reload[i] = Math.max(0, ...bats.map((_, bi) => s.deckReload[i][bi] ?? 0));
    if (fired) s.quiet = 0;
    return fired;
  }

  /** Fire the chasers (R): the bow gun dead ahead, the stern gun dead astern, whichever she carries. */
  chase(s: Ship): boolean {
    const h = s.hull as BuiltShip;
    if (s.sinking >= 0 || s.chaserReload > 0 || (!h.bowChaser && !h.sternChaser)) return false;
    s.chaserReload = Math.max(h.bowChaser?.reload ?? 0, h.sternChaser?.reload ?? 0) * s.reloadMul();
    const f = s.fwd.clone(), y = s.root.position.y + s.deck + 0.8, L = s.hull.len * 0.5;
    if (h.bowChaser) this.shoot(s, V().set(s.pos.x + f.x * (L + 0.6), y, s.pos.z + f.z * (L + 0.6)), f.clone(), f, h.bowChaser);
    if (h.sternChaser) this.shoot(s, V().set(s.pos.x - f.x * (L + 0.3), y + 0.4, s.pos.z - f.z * (L + 0.3)), f.clone().multiplyScalar(-1), f, h.sternChaser);
    s.quiet = 0;
    return true;
  }

  /** A ship's clocks for dt: her decks' and chasers' loading, and her repairs once the guns have been quiet a while. */
  private tick(s: Ship, dt: number): void {
    for (let i = 0; i < 2; i++) {
      const d = s.deckReload[i];
      for (let b = 0; b < d.length; b++) d[b] = Math.max(0, d[b] - dt);
      s.reload[i] = d.length ? Math.max(0, ...d) : Math.max(0, s.reload[i] - dt);
    }
    s.chaserReload = Math.max(0, s.chaserReload - dt);
    s.ramCd = Math.max(0, s.ramCd - dt);
    s.quiet += dt;
    if (s.sinking < 0 && s.quiet > 8 && !s.remote) {
      const rep = ((s.hull as BuiltShip).repair ?? 0) + s.mates.repair;
      if (rep && s.hp < s.hull.hp) s.hp = Math.min(s.hull.hp, s.hp + rep * dt);
      while (s.fires.length > s.firesFor()) s.douse();
      s.rig = Math.min(1, s.rig + dt * 0.012 * (1 + rep / 4) * s.mates.mend);
    }
  }

  private shoot(s: Ship, at: THREE.Vector3, side: THREE.Vector3, f: THREE.Vector3, gun: Gun = oldGun(s.hull)): void {
    if (s.sinking >= 0) return;
    const spread = (Math.random() - 0.5) * 0.08, up = 0.075 + Math.random() * 0.03;
    const dir = V().copy(side).applyAxisAngle(tmp2.set(0, 1, 0), spread).normalize();
    const vel = dir.multiplyScalar(gun.speed * Math.cos(up)).setY(gun.speed * Math.sin(up)).addScaledVector(f, s.speed);
    const mesh = new THREE.Mesh(this.ballGeo, this.ballMat);
    mesh.position.copy(at);
    this.host.scene.add(mesh);
    this.balls.push({ mesh, pos: at.clone(), vel, from: s, dmg: gun.dmg * (0.85 + Math.random() * 0.3) * (s === this.mine ? this.host.gunMul?.() ?? 1 : 1), life: gun.life, vsRig: gun.vsRig });
    this.puff(at, side, '#d8d4cc', 1.6, 1.8);
    this.puff(at, side, '#ffb040', 0.5, 0.12);
    const d = this.mine ? at.distanceTo(this.mine.pos) : 99;
    this.host.sfx('hitHeavy', Math.max(0.15, 1 - d / 120));
  }

  private puff(at: THREE.Vector3, dir: THREE.Vector3, color: string, size: number, life: number): void {
    const mesh = new THREE.Mesh(this.puffGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false }));
    mesh.position.copy(at); mesh.scale.setScalar(size * 0.5);
    this.host.scene.add(mesh);
    this.fx.push({ mesh, vel: dir.clone().multiplyScalar(3).setY(0.6), grow: size, life, max: life, fall: 0 });
  }
  private splash(at: THREE.Vector3): void {
    const mesh = new THREE.Mesh(this.splashGeo, new THREE.MeshBasicMaterial({ color: '#eef4f6', transparent: true, opacity: 0.8, depthWrite: false }));
    mesh.position.set(at.x, SEA + 0.4 + swellAt(at.x, at.z), at.z); mesh.scale.set(1, 0.4, 1);
    this.host.scene.add(mesh);
    this.fx.push({ mesh, vel: V().set(0, 4.5, 0), grow: 1.8, life: 0.9, max: 0.9, fall: 9 });
  }
  private splinters(at: THREE.Vector3): void {
    for (let i = 0; i < 6; i++) {
      const mesh = new THREE.Mesh(this.chipGeo, this.host.props.wood);
      mesh.position.copy(at);
      mesh.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      this.host.scene.add(mesh);
      this.fx.push({ mesh, vel: V().set((Math.random() - 0.5) * 7, 3 + Math.random() * 4, (Math.random() - 0.5) * 7), grow: 0, life: 1.1, max: 1.1, fall: 14 });
    }
    this.puff(at, tmp2.set(0, 1, 0), '#8a8278', 1.2, 1.2);
  }

  // ------------------------------------------------------------------------------- hits and sinking

  /** Damage to a ship: yours (and the realm's word on it), a raider's, or a remote captain's (sent on). */
  private hit(target: Ship, dmg: number, by: Ship): void {
    const n = Math.round(target === this.mine ? dmg / (this.host.hullMul?.() ?? 1) : dmg);
    if (target.remote) { if (by === this.mine) this.host.sendHit?.(target.remote, n); this.host.floatAt(target.pos.clone().setY(target.root.position.y + target.deck + 2), 1, `-${n}`, 'enemy'); return; }
    target.hp -= n;
    while (target.fires.length < target.firesFor()) { target.burn(); this.puff(target.pos.clone().setY(target.root.position.y + target.deck + 1), tmp2.set(0, 1, 0), '#ff8a2a', 1.6, 0.4); }
    this.host.floatAt(target.pos.clone().setY(target.root.position.y + target.deck + 2), 1, `-${n}`, target === this.mine ? 'player' : 'enemy');
    if (target.hp <= 0) this.sink(target, by);
  }

  /** The sea's own blows on your ship (a waterspout: game/SeaStorms.ts). */
  battered(dmg: number): void {
    const s = this.mine;
    if (!s || s.sinking >= 0) return;
    s.hp -= dmg;
    this.splinters(s.pos.clone().setY(s.root.position.y + s.deck + 1));
    this.host.floatAt(s.pos.clone().setY(s.root.position.y + s.deck + 2), 1, `-${Math.round(dmg)}`, 'player');
    if (s.hp <= 0) this.sink(s, null);
  }

  /** A remote captain's ball struck your ship (the realm says so). */
  hurtByRemote(dmg: number, from: string): void {
    const s = this.mine;
    if (!s || s.sinking >= 0) return;
    s.hp -= dmg;
    this.splinters(s.pos.clone().setY(s.root.position.y + s.deck));
    s.scar(s.pos.clone().setY(s.root.position.y + s.deck * 0.5).addScaledVector(s.side(Math.random() < 0.5 ? 1 : -1), s.hull.beam * 0.5));
    while (s.fires.length < s.firesFor()) s.burn();
    this.host.floatAt(s.pos.clone().setY(s.root.position.y + s.deck + 2), 1, `-${dmg}`, 'player');
    if (s.hp <= 0) { this.host.sendSunk?.(from); this.sink(s, null); }
  }

  /** Her own magazine, lit by whoever's just left her. */
  scuttle(s: Ship): void { s.npc = null; this.sink(s, null); }
  private sink(s: Ship, by: Ship | null): void {
    if (s.sinking >= 0) return;
    s.lash = null;
    s.sinking = 0;
    s.speed = 0;
    s.setSails(0);
    this.host.sfx('hitHeavy', 0.9);
    // the magazine or the galley fire: a burst of flame along her, her whole deck alight, and her timbers thrown wide
    const f = s.fwd.clone();
    for (let i = -2; i <= 2; i++) {
      const at = s.pos.clone().addScaledVector(f, i * s.hull.len * 0.18).setY(s.root.position.y + s.deck + 0.6);
      this.puff(at, tmp2.set(0, 1, 0), '#ffb040', 2.6, 0.5); this.puff(at, tmp2.set(0, 1, 0), '#ff6a1a', 2, 0.8); this.puff(at, tmp2.set(0, 0.6, 0), '#2a2622', 3, 4);
      this.splinters(at);
    }
    while (s.fires.length < 5) s.burn();
    for (let i = 0; i < 9 + Math.floor(s.hull.len / 3); i++) {
      const mesh = new THREE.Mesh(this.wreckGeos[i % this.wreckGeos.length], this.host.props.wood);
      mesh.position.set(s.pos.x + (Math.random() - 0.5) * s.hull.len * 0.8, SEA, s.pos.z + (Math.random() - 0.5) * s.hull.len * 0.8);
      if (i % 4 === 2) mesh.rotation.x = Math.PI / 2; // (a cask on its side)
      mesh.rotation.y = Math.random() * 6;
      this.host.scene.add(mesh);
      this.wreck.push({ mesh, vel: V().set((Math.random() - 0.5) * 3, 0, (Math.random() - 0.5) * 3), spin: (Math.random() - 0.5) * 0.6, life: 30 + Math.random() * 20 });
    }
    if (s.npc && !s.spared && by === this.mine) this.host.sank(s.npc.kind, s.npc.name, s.pos.clone());
    if (s === this.mine) { this.host.banner('She\'s going down', `${s.livery.name} is sinking`); if (!by?.remote) this.host.sendSunk?.(null); }
  }

  // ------------------------------------------------------------------------------- the raiders

  private spawn(P: THREE.Vector3): void {
    const wanted = this.host.wanted();
    LANES.forEach((L, li) => {
      if (P.x < L.x0 - 200 || P.x > L.x1 + 200 || P.z < L.z0 - 200 || P.z > L.z1 + 200) return;
      if (L.revenue && wanted < REVENUE_PRICE) return;
      const have = this.ships.filter((s) => s.npc?.lane === li && s.sinking < 0).length;
      if (have >= L.n) return;
      const kind = RAIDERS.find((r) => r.id === L.raider)!;
      for (let tries = 0; tries < 6; tries++) {
        const a = Math.random() * Math.PI * 2, d = 180 + Math.random() * 80;
        const x = P.x + Math.sin(a) * d, z = P.z + Math.cos(a) * d;
        if (x < L.x0 || x > L.x1 || z < L.z0 || z > L.z1 || !openSea(this.host.voxels, x, z)) continue;
        const wanted = this.host.raiderName?.(li);
        const name = wanted && !this.ships.some((x) => x.npc?.name === wanted && x.sinking < 0) ? wanted : kind.names[Math.floor(Math.random() * kind.names.length)];
        this.raider(kind, name, x, z, Math.atan2(P.x - x, P.z - z) + (Math.random() - 0.5), li).setSails(2);
        break;
      }
    });
  }

  /** Put a raider in the water. */
  raider(kind: RaiderKind, name: string, x: number, z: number, yaw: number, lane = 0): Ship {
    const s = new Ship(this.host.props, kind.design ? buildShip(decodeDesign(kind.design) ?? baseDesign(kind.hull)) : HULLS[kind.hull], { ...kind.livery, name });
    s.pos.set(x, SEA, z);
    s.yaw = yaw;
    s.npc = { kind, name, flee: false, think: 0, goal: V().set(x, SEA, z), lane };
    this.host.scene.add(s.root);
    this.ships.push(s);
    return s;
  }
  /** One particular raider, come looking for you: in off the open water somewhere near, if there's room for her. */
  seekYou(id: string): boolean {
    const kind = RAIDERS.find((r) => r.id === id), me = this.mine;
    if (!kind || !me || this.ships.some((s) => s.npc?.kind.id === id)) return false;
    for (let i = 0; i < 24; i++) {
      const a = Math.random() * Math.PI * 2, x = me.pos.x + Math.sin(a) * 130, z = me.pos.z + Math.cos(a) * 130, V2 = this.host.voxels;
      if ([[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12]].some(([dx, dz]) => !V2.isLoaded(Math.floor(x + dx), Math.floor(z + dz)) || V2.get(Math.floor(x + dx), SEA - 1, Math.floor(z + dz)) !== B.Water)) continue;
      this.raider(kind, kind.names[Math.floor(Math.random() * kind.names.length)], x, z, a + Math.PI).setSails(3);
      return true;
    }
    return false;
  }
  drop(s: Ship): void { this.host.scene.remove(s.root); const i = this.ships.indexOf(s); if (i >= 0) this.ships.splice(i, 1); }

  /** A raider's turn: hunt you down and lay alongside to fire, or run when she's beaten. */
  private think(s: Ship, dt: number): void {
    const n = s.npc!, me = this.mine;
    // (two ships lashed together are nobody's business: a ball would as likely hit their own)
    const prey = me && me.sinking < 0 && !me.lash ? me : null;
    let turn = 0;
    if (prey) {
      const dx = prey.pos.x - s.pos.x, dz = prey.pos.z - s.pos.z, d = Math.hypot(dx, dz), bearing = Math.atan2(dx, dz);
      if (s.hp < s.hull.hp * 0.25 && !n.flee) { n.flee = true; this.host.system(`The ${n.name} is breaking off.`); }
      let want: number;
      if (n.flee) { want = bearing + Math.PI; s.setSails(2); }
      else if (d > 50) { want = bearing + 0.35; s.setSails(2); }
      else {
        // Close: put her beam to you, on whichever side you're already on
        const sd: 1 | -1 = angleTo(s.yaw, bearing) < 0 ? 1 : -1;
        want = bearing + (sd > 0 ? Math.PI / 2 : -Math.PI / 2);
        if (d < 18) want += sd * 0.5;
        s.setSails(1);
        const aim = Math.abs(angleTo(Math.atan2(s.side(sd).x, s.side(sd).z), bearing));
        if (aim < 0.3 && d < 48) this.broadside(s, sd);
      }
      // end-on, she tries her chasers
      if (!n.flee && d < 70 && Math.abs(angleTo(s.yaw, bearing)) < 0.25) this.chase(s);
      turn = Math.max(-1, Math.min(1, angleTo(s.yaw, want) * 2));
    } else {
      // Nobody to hunt: work the lane, a new mark every while
      n.think -= dt;
      const L = LANES[n.lane];
      if (n.think <= 0 || s.pos.distanceTo(n.goal) < 30) { n.think = 40; n.goal.set(L.x0 + Math.random() * (L.x1 - L.x0), SEA, L.z0 + Math.random() * (L.z1 - L.z0)); }
      s.setSails(1);
      turn = Math.max(-1, Math.min(1, angleTo(s.yaw, Math.atan2(n.goal.x - s.pos.x, n.goal.z - s.pos.z)) * 2));
    }
    // Land ahead: bear away from it
    const f = s.fwd, look = s.hull.len + 12;
    if (!openSea(this.host.voxels, s.pos.x + f.x * look, s.pos.z + f.z * look)) {
      const l = s.side(-1), clearL = openSea(this.host.voxels, s.pos.x + (f.x + l.x) * look, s.pos.z + (f.z + l.z) * look);
      turn = clearL ? 1 : -1;
    }
    if (stormAt(s.pos.x, s.pos.z) > 0.4) s.setSails(Math.min(1, s.sails)); // (they know better than to carry everything in this)
    s.sail(dt, turn, this.host.voxels, this.wind(s));
  }

  // ------------------------------------------------------------------------------- remote ships

  /** Another captain's ship as the realm last had it (null: gone). */
  remoteShip(name: string, st: ShipState | null): void {
    let s = this.ships.find((x) => x.remote === name);
    if (!st) { if (s) { this.host.scene.remove(s.root); this.ships.splice(this.ships.indexOf(s), 1); } return; }
    if (!s || s.hull.id !== st.hull || ((s.hull as BuiltShip).code ?? '') !== (st.d ?? '')) {
      if (s) { this.host.scene.remove(s.root); this.ships.splice(this.ships.indexOf(s), 1); }
      const d = st.d ? decodeDesign(st.d) : null;
      s = new Ship(this.host.props, d && d.keel === st.hull ? buildShip(d) : HULLS[st.hull] ?? HULLS.cutter, st.livery);
      s.remote = name;
      s.pos.set(st.x, SEA, st.z);
      s.yaw = st.yaw;
      this.host.scene.add(s.root);
      this.ships.push(s);
    }
    s.goal.set(st.x, SEA, st.z);
    s.goalYaw = st.yaw;
    s.setSails(st.sails);
    s.hp = st.hp;
    this.host.boardingBy?.(name, s, st.b ?? null);
    if (st.sinking && s.sinking < 0) s.sinking = 0;
  }

  // ------------------------------------------------------------------------------- each frame

  update(dt: number, player: THREE.Vector3): void {
    const wind = this.wind(), me = this.mine;
    // The raiders come when you're at sea in a lane, and go when you've left them far behind
    this.spawnT -= dt;
    if (me && me.sinking < 0 && !me.lash && this.spawnT <= 0) { this.spawnT = 8; this.spawn(me.pos); }
    for (const s of [...this.ships]) {
      this.tick(s, dt);
      if (s.sinking >= 0) {
        s.sinking += dt;
        if (s.sinking > 7) { this.host.scene.remove(s.root); this.ships.splice(this.ships.indexOf(s), 1); continue; }
      } else if (s.npc) {
        if (s.pos.distanceTo(player) > 480) { this.host.scene.remove(s.root); this.ships.splice(this.ships.indexOf(s), 1); continue; }
        if (!s.lash) this.think(s, dt);
      } else if (s.prize) {
        // A prize: away with the wind on her good side till she's out of sight
        if ((s.prize -= dt) <= 0) { this.host.scene.remove(s.root); this.ships.splice(this.ships.indexOf(s), 1); continue; }
        const w = this.wind(s); s.sail(dt, Math.max(-1, Math.min(1, angleTo(s.yaw, w.dir + 0.9) * 2)), this.host.voxels, w);
      } else if (s.remote && !s.lash) {
        // Toward where the realm last said she was
        s.pos.lerp(s.goal, Math.min(1, dt * 3));
        s.yaw += angleTo(s.yaw, s.goalYaw) * Math.min(1, dt * 3);
      }
      s.place(wind);
    }
    if (me) {
      this.tick(me, dt);
      // A ram: her bow into another ship's side at speed does the work of a broadside, and costs her a little
      const rh = me.hull as BuiltShip;
      if (me.sinking < 0 && rh.ram && me.speed > 2.5 && me.ramCd <= 0) {
        const f = me.fwd, L = me.hull.len * 0.5 + 0.4, bow = V().set(me.pos.x + f.x * L, me.root.position.y + 0.6, me.pos.z + f.z * L);
        for (const s of this.ships) {
          if (s.sinking >= 0 || !s.struck(bow)) continue;
          if (s.remote && !inFreewater(s.pos.x, s.pos.z)) continue;
          const dmg = rh.ram * me.speed;
          this.splinters(bow); this.host.sfx('hitHeavy', 1);
          this.hit(s, dmg, me);
          me.hp -= dmg * 0.12; me.speed *= 0.25; me.ramCd = 2.5; me.quiet = 0; s.quiet = 0;
          break;
        }
      }
      if (me.sinking >= 0) {
        me.sinking += dt;
        if (me.sinking > 6) { const at = me.pos.clone(); this.stow(); this.host.lost(at); }
      }
      // (she may have just gone to the bottom and been stowed: nothing more of her, then)
      if (this.mine === me) me.place(wind);
      // Your ship's state to the realm, four times a second
      this.sendT -= dt;
      if (this.mine === me && this.sendT <= 0 && this.host.sendState) {
        this.sendT = 0.25;
        this.host.sendState({ hull: me.hull.id, d: (me.hull as BuiltShip).code, livery: me.livery, x: Math.round(me.pos.x * 10) / 10, z: Math.round(me.pos.z * 10) / 10, yaw: Math.round(me.yaw * 100) / 100, sails: me.sails, hp: Math.round(me.hp), b: this.host.boarding?.() ?? undefined, sinking: me.sinking >= 0 });
      }
    }
    // Shot in the air: falling, striking a hull, into the sea, or into the land
    const targets = [...this.ships, ...(this.mine ? [this.mine] : [])];
    for (const b of [...this.balls]) {
      b.life -= dt;
      // (in steps of half a block or so, so a fast ball in a slow frame can't pass clean through a hull)
      const steps = Math.max(1, Math.ceil((b.vel.length() * dt) / 0.6)), h = dt / steps;
      let done = b.life <= 0;
      for (let k = 0; k < steps && !done; k++) {
        b.vel.y -= 9.8 * h;
        b.pos.addScaledVector(b.vel, h);
        for (const s of targets) {
          if (s === b.from || !s.struck(b.pos)) continue;
          // (only in the Freewater do captains' balls touch each other's ships)
          const pvp = (s.remote || s === this.mine) && (b.from.remote || b.from === this.mine);
          if (pvp && !inFreewater(s.pos.x, s.pos.z)) continue;
          this.splinters(b.pos);
          if (b.pos.y < s.root.position.y + s.deck + 0.4) s.scar(b.pos); // (a ball into her side; one high goes through the rigging)
          this.host.sfx('hit', Math.max(0.2, 1 - b.pos.distanceTo(player) / 80));
          // shot that strikes high cuts her rigging (chain shot does little else); her hull takes the rest
          const high = b.pos.y > s.root.position.y + s.deck + 1.2, chain = b.vsRig > 2;
          if (!s.remote) s.rig = Math.max(0.1, s.rig - (b.dmg * b.vsRig * (high || chain ? 1 : 0.3)) / (600 * ((s.hull as BuiltShip).rigHp ?? 1) * Math.sqrt(s.hull.hp / 1500)));
          s.quiet = 0;
          this.hit(s, b.dmg * (chain ? 0.35 : high ? 0.7 : 1), b.from);
          done = true;
          break;
        }
        if (!done && this.host.spoutShot?.(b.pos, b.from === this.mine)) { this.splash(b.pos); done = true; }
        if (!done && b.pos.y < SEA + swellAt(b.pos.x, b.pos.z)) { this.splash(b.pos); done = true; }
        if (!done) { const id = this.host.voxels.get(Math.floor(b.pos.x), Math.floor(b.pos.y), Math.floor(b.pos.z)); if (isSolid(id)) { this.puff(b.pos, tmp2.set(0, 1, 0), '#9a9080', 1, 0.8); done = true; } }
      }
      b.mesh.position.copy(b.pos);
      if (done) { this.host.scene.remove(b.mesh); this.balls.splice(this.balls.indexOf(b), 1); }
    }
    // Smoke drifting off downwind, splashes falling back, splinters tumbling
    const wx = Math.sin(wind.dir) * wind.strength * 2, wz = Math.cos(wind.dir) * wind.strength * 2;
    // Fires on the ships: flickering, throwing smoke downwind (and drowned as she goes under)
    const t = performance.now() / 1000;
    for (const s of targets) for (const fi of s.fires) {
      fi.flame.children.forEach((m, i) => { m.scale.y = (1 - i * 0.25) * (0.8 + 0.5 * Math.abs(Math.sin(t * (7 + i * 3) + fi.at.x))); m.position.y = m.scale.y * 0.5; });
      const w = fi.flame.getWorldPosition(V());
      fi.flame.visible = w.y > SEA + swellAt(w.x, w.z);
      if ((fi.smoke -= dt) <= 0 && fi.flame.visible && this.fx.length < 260) {
        fi.smoke = 0.22 + Math.random() * 0.15;
        this.puff(w.setY(w.y + 1), V().set(0, 1, 0), Math.random() < 0.25 ? '#ff8a2a' : '#2e2a26', 1.4 + Math.random(), 2.6);
      }
    }
    // Wreckage: riding the swell, drifting with the wind, going under in time
    for (const w of [...this.wreck]) {
      w.life -= dt;
      w.mesh.position.x += (w.vel.x + wx * 0.15) * dt; w.mesh.position.z += (w.vel.z + wz * 0.15) * dt;
      w.vel.multiplyScalar(Math.exp(-dt * 0.3));
      w.mesh.position.y = SEA - 0.05 + swellAt(w.mesh.position.x, w.mesh.position.z) + Math.sin(t * 1.1 + w.mesh.position.x) * 0.1 - (w.life < 4 ? (4 - w.life) * 0.25 : 0);
      w.mesh.rotation.z = Math.sin(t * 0.8 + w.mesh.position.z) * 0.08;
      if (w.life <= 0) { this.host.scene.remove(w.mesh); this.wreck.splice(this.wreck.indexOf(w), 1); }
    }
    for (const e of [...this.fx]) {
      e.life -= dt;
      const k = 1 - e.life / e.max;
      e.vel.y -= e.fall * dt;
      e.mesh.position.addScaledVector(e.vel, dt);
      if (!e.fall) { e.mesh.position.x += wx * dt; e.mesh.position.z += wz * dt; }
      if (e.grow) { const g = e.mesh.geometry === this.splashGeo ? [1 + k, 0.4 + k * e.grow * 2, 1 + k] : [0.5 + k * e.grow, 0.5 + k * e.grow, 0.5 + k * e.grow]; e.mesh.scale.set(g[0], g[1], g[2]); }
      else { e.mesh.rotation.x += dt * 8; e.mesh.rotation.z += dt * 5; }
      const m = e.mesh.material as THREE.MeshBasicMaterial;
      if (m.transparent) m.opacity = 0.85 * (1 - k);
      if (e.life <= 0) { this.host.scene.remove(e.mesh); if (m.transparent) m.dispose(); this.fx.splice(this.fx.indexOf(e), 1); }
    }
  }

  /** The nearest enemy ship and how far, for the gunnery panel. */
  nearestFoe(): { ship: Ship; d: number } | null {
    const me = this.mine;
    if (!me) return null;
    let best: { ship: Ship; d: number } | null = null;
    for (const s of this.ships) { if (s.sinking >= 0) continue; const d = s.pos.distanceTo(me.pos); if (!best || d < best.d) best = { ship: s, d }; }
    return best;
  }
}
