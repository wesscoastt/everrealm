import * as THREE from 'three';
import { Enemy, type EnemyContext } from '../entities/Enemy';
import { ENEMIES, type EnemyDef } from '../data/gameplay';
import { scaleDef } from '../data/scaling';
import { killXp } from '../data/pacing';
import { withLevel } from '../data/gear';
import { ITEMS } from '../data/items';
import type { Stack } from './state';
import type { Equip } from '../data/items';
import { ARENA_BY_ID, CHEST_TIERS, dailyMarks, MATCH_XP, RENOWN, RIVALS, rankOf, seasonOf, STARTING_KIT, TIER_COLOR, type ArenaDef, type ChestTier, type RivalDef } from '../data/survival';
import { powerOf, rollChest } from './survivalLoot';
import { createSeededRandom } from '../utils/random';
import { kitOut, putBy, restoreStash } from './survivalStash';
import type { VoxelWorld } from '../world/VoxelWorld';

// The Survival Games (docs/SURVIVAL.md, data/survival.ts). Twelve go out to the Forgotten Kingdom: you and eleven
// rivals the Company has rowed out with you. Everyone starts on a plinth round the Crown Ring with a knife; the
// chests hold gear and supplies; the Shroud closes in from the sea in stages and bleeds whoever it touches; the
// last one standing is crowned.
//
// What’s whose. A match is its own state (Match, below), apart from the character: it’s built when you arrive and
// thrown away when you leave, and nothing in it is saved but the stash. The stash is your own pack, what you wear
// and your meal’s and drink’s good, put aside on the way out and given back on the way home (or on the next load,
// if the game is closed on the isle: restoreStash). Whatever you found on the isle stays there: the match’s pack is
// emptied before yours comes back, so no gear, supplies or marks leave the isle except the match’s own rewards.
// That keeps the isle out of the realm’s economy (docs/SURVIVAL.md, "Economy").
//
// Who’s who. Every combatant is a Combatant: you, or a rival (an Enemy with a humanoid body, driven by think()).
// The match’s logic speaks only of combatants, so when the realm runs matches between players (docs/SURVIVAL.md,
// "Multiplayer"), a player in another game becomes a combatant fed by the realm, and the rivals fill the places
// nobody took, the way henchmen fill a dungeon group.

export interface SurvivalHost {
  scene: THREE.Scene;
  voxels: VoxelWorld;
  player(): THREE.Vector3;
  dead(): boolean;
  hp(): number;
  maxHp(): number;
  level(): number;
  /** Seconds since the game started (what an Enemy’s hit takes as "now"). */
  now(): number;
  /** Why you can’t go now (down, in a dungeon or a fight, on a boat), or null. */
  busy(): string | null;
  /** The Shroud or the gas on you: damage (it may put you down). */
  hurt(dmg: number): void;
  addEnemy(e: Enemy): void;
  removeEnemy(e: Enemy): void;
  /** Out to the isle, or home: the world loads round the point. */
  travel(at: [number, number, number], yaw: number, banner: string, sub: string, loading: string): void;
  /** Moved within the isle, with no loading (the spectator’s eye, a fresh start for another match). */
  teleport(x: number, y: number, z: number, yaw?: number): void;
  /** Held on your plinth through the count, or free. */
  freeze(on: boolean): void;
  /** The save’s pack, what you wear, and its flags: the stash is taken from and put back into these. */
  save(): { inv: (Stack | null)[]; equip: Equip; flags: Record<string, unknown>; pos: [number, number, number]; yaw: number };
  give(id: string, n: number): boolean;
  /** Gear changed under you: dress, keep health in bounds, redraw the pack. */
  dressed(): void;
  wearBest(): void;
  /** Down for good in this match: no death screen, no getting up; the spectator’s eye follows someone else. */
  eliminated(): void;
  /** Up again, whole (going home, or another match). */
  revive(): void;
  showBody(on: boolean): void;
  banner(title: string, sub: string, small?: boolean): void;
  system(text: string): void;
  sfx(name: 'bell' | 'levelUp' | 'discover' | 'fail' | 'open' | 'pickup' | 'quest' | 'hurt' | 'death' | 'coin' | 'click'): void;
  addXp(n: number): void;
  addMarks(n: number): void;
  feats(): void;
  persist(): void;
  ui: SurvivalUiHooks;
}

/** What the match shows (ui/survivalUi.ts draws it). */
export interface SurvivalUiHooks {
  status(v: StatusView | null): void;
  feed(line: string): void;
  count(n: number | null): void;
  loot(v: LootView | null): void;
  watching(v: { name: string; who: string; left: number } | null): void;
  results(v: ResultsView | null): void;
  inShroud(on: boolean): void;
}
export interface StatusView { arena: string; left: number; total: number; kills: number; shroud: string; dir: string | null; phase: 'count' | 'fight' }
export interface LootView { id: number; title: string; tier: ChestTier | 'pack'; items: { id: string; name: string; rarity: string; stats: string; taken: boolean }[] }
export interface ResultsView { place: number; total: number; crowned: boolean; kills: number; chests: number; secs: number; by: string | null; xp: number; marks: number; renown: number; season: string; seasonRenown: number; rank: string; nextRank: string | null; lines: string[]; over: boolean }

/** A chest on the isle, or the pack a fallen rival leaves. */
interface Box {
  n: number;
  tier: ChestTier | 'pack';
  title: string;
  pos: THREE.Vector3;
  /** Rolled when first opened (null until then). */
  items: string[] | null;
  taken: boolean[];
  open: boolean;
  mesh: THREE.Group;
  lid: THREE.Object3D | null;
  lidT: number;
}

interface Combatant {
  id: string;
  name: string;
  who: string;
  you: boolean;
  rival: RivalDef | null;
  e: Enemy | null;
  alive: boolean;
  kills: number;
  place: number;
  by: string | null;
  /** A rival’s mind: what it’s after, where it’s going, and when it thinks next. */
  mode: 'loot' | 'fight' | 'run' | 'roam' | 'flee';
  target: Combatant | 'guard' | null;
  goal: THREE.Vector3;
  box: Box | null;
  think: number;
  supplies: number;
  ate: number;
  barked: boolean;
  carry: string[];
  best: Map<string, number>;
  power: number;
  lastHitBy: Combatant | null;
  /** Until when (match time) it keeps out of fights unless one comes to it: the wary go looting first. */
  calm: number;
  /** Its weapon's reach, kept while it walks with none. */
  reach: number;
  lastHp: number;
  lastPos: THREE.Vector3;
  stuckT: number;
  /** Chests it couldn't get to. */
  skip: Set<Box>;
  /** Foes it couldn't land a blow on (another floor, over a wall), and until when it leaves them be. */
  ignore: Map<Combatant, number>;
  fightT: number;
  foeHp: number;
  lastHpFight: number;
  detour: number;
  detourUntil: number;
}

interface Match {
  id: number;
  arena: ArenaDef;
  rnd: () => number;
  phase: 'travel' | 'count' | 'fight' | 'over';
  t: number;
  plinth: number;
  people: Combatant[];
  you: Combatant;
  boxes: Box[];
  guard: Enemy | null;
  guardDown: boolean;
  ring: { x: number; z: number; r: number; from: number; to: number; stage: number; st: number; shrinking: boolean; dps: number; tick: number };
  gas: { mesh: THREE.Mesh; x: number; z: number; y: number; t: number; r: number }[];
  stats: { kills: number; chests: number; shroudHurt: number; vault: boolean };
  started: number;
  watch: number;
  watchT: number;
  results: ResultsView | null;
}

/** Rivals' health against a player’s, and a level’s footpad as the body they’re made on (data/gameplay.ts). */
const RIVAL_HP = 2.6;
const STYLE: Record<RivalDef['style'], { def: Partial<EnemyDef>; hp: number; dmg: number }> = {
  blade: { def: { attack: 'lunge', windup: 0.5, range: 2.6, cooldown: 1.4, speed: 5.6 }, hp: 1, dmg: 1 },
  heavy: { def: { attack: 'charge', windup: 0.75, range: 7, cooldown: 2.3, speed: 5.2 }, hp: 1.25, dmg: 1.3 },
  shield: { def: { attack: 'lunge', role: 'guard', windup: 0.55, range: 2.6, cooldown: 1.6, speed: 5.0 }, hp: 1.15, dmg: 0.9 },
  thrower: { def: { attack: 'throw', blast: 1.6, shot: '#d8d8d0', windup: 0.9, range: 11, cooldown: 2.3, speed: 5.4 }, hp: 0.85, dmg: 0.95 },
  witch: { def: { attack: 'cast', bolt: '#9ad0ff', windup: 1.0, range: 12, cooldown: 2.5, speed: 5.0 }, hp: 0.8, dmg: 1.05 },
};
const SIGHT = 18, STICK = 26, TAG = 'sv';

const chestGeo = { body: new THREE.BoxGeometry(0.9, 0.5, 0.6), lid: new THREE.BoxGeometry(0.92, 0.18, 0.62), band: new THREE.BoxGeometry(0.94, 0.52, 0.08), pack: new THREE.SphereGeometry(0.32, 8, 6) };
const wood = new THREE.MeshStandardMaterial({ color: '#6a4a2c', roughness: 0.85 });
const iron = new THREE.MeshStandardMaterial({ color: '#4a4a4e', roughness: 0.5, metalness: 0.6 });
const sack = new THREE.MeshStandardMaterial({ color: '#7a6a4a', roughness: 0.95 });
const bandMats = new Map<string, THREE.MeshStandardMaterial>();
const bandMat = (tier: ChestTier) => { let m = bandMats.get(tier); if (!m) bandMats.set(tier, (m = new THREE.MeshStandardMaterial({ color: TIER_COLOR[tier], roughness: 0.4, metalness: tier === 'vault' || tier === 'epic' ? 0.7 : 0.3, emissive: tier === 'vault' ? '#4a3008' : '#000000' }))); return m; };

/** The Shroud’s wall: a cylinder of grey-violet mist, thinning upward, its texture drifting. */
function shroudTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const x = c.getContext('2d')!;
  const g = x.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, 'rgba(150,135,170,0)');
  g.addColorStop(0.45, 'rgba(150,135,170,0.35)');
  g.addColorStop(1, 'rgba(120,105,140,0.85)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(210,200,225,${0.03 + Math.random() * 0.06})`; x.beginPath(); x.arc(Math.random() * 128, 40 + Math.random() * 88, 4 + Math.random() * 10, 0, Math.PI * 2); x.fill(); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.set(24, 1);
  return t;
}

export class Survival {
  match: Match | null = null;
  private nextId = 1;
  private shroud: THREE.Mesh | null = null;
  private shroudTex: THREE.CanvasTexture | null = null;
  private readonly gasGeo = new THREE.CircleGeometry(1, 24);
  private byEnemy = new Map<Enemy, Combatant>();
  private looking: Box | null = null;
  /** What last hurt you that wasn’t a blow (for the line when it’s what put you down). */
  private harm = 'taken by the Shroud';

  constructor(private host: SurvivalHost) {}

  /** In a match (on the isle), from the moment you set out to the moment you’re home. */
  get active(): boolean { return !!this.match; }
  /** Your own part is over (down, or crowned) and you’re watching or reading the results. */
  get spectating(): boolean { return !!this.match && !this.match.you.alive; }

  // ------------------------------------------------------------------ Going and coming home

  /** Out to the isle: your pack put by, a knife in your hand. Returns why not, or null. */
  begin(arenaId = 'fk'): string | null {
    const arena = ARENA_BY_ID.get(arenaId);
    if (!arena) return 'There is no such contest.';
    const why = this.why();
    if (why) return why;
    this.stash();
    this.kit();
    this.start(arena, true);
    return null;
  }

  /** Why you can’t row out now, or null. */
  why(): string | null {
    if (this.match) return 'You are already on the isle.';
    if (this.host.level() < 5) return 'The Company rows out adventurers of fifth level and up.';
    return this.host.busy();
  }

  /** Home from the isle: the match ended or given up, the isle’s things handed back, your own given back. */
  leave(gaveUp = false): void {
    const m = this.match;
    if (!m) return;
    // (rowing away mid-match is going out of it: you finish where you stood)
    if (gaveUp && m.phase === 'fight' && m.you.alive) { this.out(m.you, null, 'You row away from the isle.', 'rowed home'); this.reckon(m); }
    this.teardown();
    this.match = null;
    this.host.ui.results(null); this.host.ui.status(null); this.host.ui.watching(null); this.host.ui.count(null); this.host.ui.loot(null); this.host.ui.inShroud(false);
    this.host.freeze(false);
    this.host.showBody(true);
    this.host.revive();
    const back = this.restore();
    this.host.travel(back.pos, back.yaw, 'Home from the isle', 'The Company rows you back. Your own things are where you left them.', 'Rowing home…');
  }

  /** Another match straight away, on the same isle: the pack emptied to a knife again, a new plinth. */
  again(): void {
    const m = this.match;
    if (!m || (m.phase !== 'over' && m.you.alive)) return;
    this.teardown();
    this.host.ui.results(null); this.host.ui.watching(null); this.host.ui.inShroud(false);
    this.host.showBody(true);
    this.host.revive();
    this.kit();
    this.start(m.arena, false);
  }

  /** Your pack, gear and meal’s good put by in the save, and the save’s own emptied for the isle. */
  private stash(): void {
    this.host.persist(); // (so the place you set out from is where you stand, not where the last save had you)
    putBy(this.host.save());
  }
  /** The match’s pack: a worn sword and a ration, nothing else. */
  private kit(): void {
    if (!kitOut(this.host.save(), withLevel(STARTING_KIT.weapon, this.host.level()))) return;
    for (const [id, n] of STARTING_KIT.items) this.host.give(id, n);
    this.host.dressed();
    this.host.persist();
  }
  /** The stash back: the isle’s things gone, yours returned. */
  private restore(): { pos: [number, number, number]; yaw: number } {
    const s = this.host.save();
    const back = restoreStash(s);
    this.host.dressed();
    this.host.persist();
    return back ?? { pos: [...s.pos] as [number, number, number], yaw: s.yaw };
  }

  // ------------------------------------------------------------------ Setting a match up

  private start(arena: ArenaDef, travel: boolean): void {
    const seed = (Date.now() ^ (this.nextId * 2654435761)) >>> 0;
    const rnd = createSeededRandom(seed);
    const plinth = Math.floor(rnd() * arena.plinths.length);
    const you: Combatant = this.person('you', 'You', '', true, null);
    const m: Match = {
      id: this.nextId++, arena, rnd, phase: 'travel', t: 0, plinth, people: [you], you, boxes: [], guard: null, guardDown: false,
      ring: { x: arena.x, z: arena.z, r: arena.ring.start, from: arena.ring.start, to: arena.ring.start, stage: -1, st: 0, shrinking: false, dps: 0, tick: 0 },
      gas: [], stats: { kills: 0, chests: 0, shroudHurt: 0, vault: false }, started: 0, watch: -1, watchT: 0, results: null,
    };
    this.match = m;
    this.host.save().flags['sv:active'] = arena.id;
    const [px, pz] = arena.plinths[plinth];
    const yaw = Math.atan2(-px, -pz);
    if (travel) this.host.travel([arena.x + px, arena.startY, arena.z + pz], yaw, arena.name, 'The Survival Games. The last one standing is crowned.', 'Rowing out to the isle…');
    else { this.host.teleport(arena.x + px, arena.startY + 0.05, arena.z + pz, yaw); }
  }

  private person(id: string, name: string, who: string, you: boolean, rival: RivalDef | null): Combatant {
    return { id, name, who, you, rival, e: null, alive: true, kills: 0, place: 0, by: null, mode: 'roam', target: null, goal: new THREE.Vector3(), box: null, think: 0, supplies: 1, ate: -99, barked: false, carry: [], best: new Map(), power: 1, lastHitBy: null, calm: 0, reach: 2, lastHp: 0, lastPos: new THREE.Vector3(), stuckT: 0, skip: new Set(), ignore: new Map(), fightT: 0, foeHp: 0, lastHpFight: 0, detour: 0, detourUntil: 0 };
  }

  /** The isle’s ground under a point (looking down from `from`, else from high up). */
  private ground(x: number, z: number, from = 90): number {
    return this.host.voxels.groundBelow(x, from, z, true);
  }

  /** Everything the match puts on the isle: the chests, the rivals on their plinths, the vault’s guard, the gas, the Shroud’s wall. */
  private setup(m: Match): void {
    const A = m.arena, L = this.host.level(), rnd = m.rnd;
    // the chests that are out this time, each spot by its own chance
    for (const sp of A.chests) {
      if (rnd() > sp.chance) continue;
      const y = this.ground(sp.x, sp.z, sp.from ?? 90);
      if (y <= 1) continue;
      this.addBox(m, sp.tier, CHEST_TIERS[sp.tier].name, new THREE.Vector3(sp.x, y, sp.z), rnd() * Math.PI * 2);
    }
    // the rivals, on the other plinths, in a shuffled order
    const order = RIVALS.map((r) => r).sort(() => rnd() - 0.5);
    let k = 0;
    for (let i = 0; i < A.plinths.length && k < order.length; i++) {
      if (i === m.plinth) continue;
      const r = order[k++], [px, pz] = A.plinths[i];
      const c = this.person(r.id, r.name, r.who, false, r);
      c.supplies = rnd() < 0.5 ? 1 : 0;
      // (most go looting at the bell and leave the Crown Ring to the bold; the heavy ones never hang back)
      c.calm = r.style !== 'heavy' && rnd() < 0.6 ? 25 + rnd() * 30 : 0;
      const e = new Enemy(this.rivalDef(r, L), Math.floor(A.x + px), Math.floor(A.z + pz), this.host.voxels);
      e.questTag = TAG;
      e.pos.set(A.x + px, A.startY, A.z + pz);
      e.home.copy(e.pos);
      e.yaw = Math.atan2(-px, -pz);
      c.e = e;
      c.reach = e.def.range; c.lastHp = e.hp; c.lastPos.copy(e.pos);
      e.def = { ...e.def, range: 1.1 }; // (it starts out walking: see mode())
      this.byEnemy.set(e, c);
      m.people.push(c);
      this.host.addEnemy(e);
    }
    // the Crowned Dead, over the vault’s strongbox
    for (const gd of A.guards) {
      const base = ENEMIES.dg_wight;
      const def: EnemyDef = { ...scaleDef(base, L), name: gd.name, aggro: 10, leash: 14, xp: 0, loot: [], marks: [0, 0], respawn: 99999 };
      def.hp = Math.round(def.hp * 0.55);
      const e = new Enemy(def, Math.floor(gd.x), Math.floor(gd.z), this.host.voxels);
      e.questTag = TAG;
      e.pos.set(gd.x, this.ground(gd.x, gd.z, gd.from), gd.z);
      e.home.copy(e.pos);
      m.guard = e;
      this.host.addEnemy(e);
    }
    // Brackwater’s gas: patches that glow, then burn, then move
    for (const hz of A.hazards) for (let i = 0; i < hz.patches; i++) {
      const mesh = new THREE.Mesh(this.gasGeo, new THREE.MeshBasicMaterial({ color: '#c8e070', transparent: true, opacity: 0.2, depthWrite: false }));
      mesh.rotation.x = -Math.PI / 2;
      this.host.scene.add(mesh);
      const g = { mesh, x: hz.x, z: hz.z, y: 0, t: -rnd() * 4, r: 2.4 + rnd() * 1.4 };
      this.moveGas(g, hz.x, hz.z, hz.r, rnd);
      m.gas.push(g);
    }
    // the Shroud’s wall, out at the shore
    if (!this.shroud) {
      this.shroudTex = shroudTexture();
      this.shroud = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 128, 1, true), new THREE.MeshBasicMaterial({ map: this.shroudTex, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false }));
      this.shroud.renderOrder = 5;
    }
    this.shroud.position.set(A.x, 40, A.z);
    this.shroud.scale.set(m.ring.r, 70, m.ring.r);
    this.host.scene.add(this.shroud);
    m.phase = 'count';
    m.t = 10;
    this.host.freeze(true);
    this.host.ui.feed(`Twelve on the isle. ${m.people.filter((c) => !c.you).map((c) => c.name).slice(0, 3).join(', ')} and the rest.`);
  }

  private moveGas(g: Match['gas'][number], x: number, z: number, r: number, rnd: () => number): void {
    for (let tries = 0; tries < 8; tries++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r;
      g.x = x + Math.cos(a) * d; g.z = z + Math.sin(a) * d;
      const y = this.ground(g.x, g.z, 40);
      if (y > 0) { g.y = Math.max(y, 16) + 0.08; break; }
    }
    g.mesh.position.set(g.x, g.y, g.z);
    g.mesh.scale.setScalar(g.r);
  }

  /** A rival’s body and numbers: a footpad’s at your level, made harder (data/survival.ts, STYLE). */
  private rivalDef(r: RivalDef, L: number): EnemyDef {
    const st = STYLE[r.style];
    const base = scaleDef(ENEMIES.footpad, L);
    return {
      ...base, ...st.def,
      name: r.name, look: r.look, held: r.held, offhand: r.offhand,
      hp: Math.round(base.hp * RIVAL_HP * st.hp), damage: Math.max(1, Math.round(base.damage * st.dmg)),
      aggro: 999, leash: 99999, xp: 0, loot: [], marks: [0, 0], respawn: 99999, elite: false,
    };
  }

  private addBox(m: Match, tier: ChestTier | 'pack', title: string, pos: THREE.Vector3, ry: number, items: string[] | null = null): Box {
    const g = new THREE.Group();
    let lid: THREE.Object3D | null = null;
    if (tier === 'pack') {
      const s = new THREE.Mesh(chestGeo.pack, sack);
      s.scale.set(1, 0.75, 0.85); s.position.y = 0.24;
      g.add(s);
    } else {
      const body = new THREE.Mesh(chestGeo.body, wood); body.position.y = 0.25;
      const band = new THREE.Mesh(chestGeo.band, bandMat(tier)); band.position.y = 0.26;
      const band2 = band.clone(); band.position.x = -0.28; band2.position.x = 0.28;
      const hinge = new THREE.Group(); hinge.position.set(0, 0.5, -0.31);
      const lidMesh = new THREE.Mesh(chestGeo.lid, tier === 'common' ? wood : bandMat(tier)); lidMesh.position.set(0, 0.09, 0.31);
      const lock = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.04), iron); lock.position.set(0, 0.42, 0.32);
      hinge.add(lidMesh);
      g.add(body, band, band2, hinge, lock);
      lid = hinge;
    }
    g.position.copy(pos);
    g.rotation.y = ry;
    this.host.scene.add(g);
    const b: Box = { n: m.boxes.length, tier, title, pos: pos.clone(), items, taken: items ? items.map(() => false) : [], open: false, mesh: g, lid, lidT: 0 };
    m.boxes.push(b);
    return b;
  }

  private teardown(): void {
    const m = this.match;
    if (!m) return;
    for (const c of m.people) if (c.e) { this.host.removeEnemy(c.e); this.byEnemy.delete(c.e); }
    if (m.guard) this.host.removeEnemy(m.guard);
    for (const b of m.boxes) this.host.scene.remove(b.mesh);
    for (const g of m.gas) { this.host.scene.remove(g.mesh); (g.mesh.material as THREE.Material).dispose(); }
    if (this.shroud) this.host.scene.remove(this.shroud);
    this.looking = null;
    m.boxes = []; m.gas = [];
  }

  // ------------------------------------------------------------------ The match, frame by frame

  update(dt: number): void {
    const m = this.match;
    if (!m) return;
    if (m.phase === 'travel') {
      // (out on the isle once the ground’s there under you and under the Crown Ring)
      const P = this.host.player();
      if (this.host.voxels.isLoaded(P.x, P.z) && this.host.voxels.isLoaded(m.arena.x, m.arena.z) && this.ground(P.x, P.z, P.y + 4) > 1) this.setup(m);
      return;
    }
    this.animateBoxes(dt);
    if (this.shroudTex) this.shroudTex.offset.x = (this.shroudTex.offset.x + dt * 0.004) % 1;
    if (m.phase === 'count') {
      m.t -= dt;
      for (const c of m.people) c.e?.standBy();
      this.host.ui.count(Math.max(1, Math.ceil(m.t)));
      if (m.t <= 0) {
        m.phase = 'fight'; m.started = this.host.now(); m.t = 0;
        this.host.freeze(false);
        this.host.ui.count(null);
        this.host.banner('Go!', 'The Shroud is rising off the sea.');
        this.host.sfx('bell');
        this.nextStage(m);
      }
      this.status(m);
      return;
    }
    if (m.phase === 'over') { this.watch(m, dt); return; }
    m.t += dt;
    this.ring(m, dt);
    this.gas(m, dt);
    for (const c of m.people) if (!c.you && c.alive) this.think(m, c, dt);
    // who’s fallen since last frame
    for (const c of m.people) if (!c.you && c.alive && c.e && !c.e.alive) this.out(c, c.lastHitBy, null);
    if (m.guard && !m.guard.alive && !m.guardDown) { m.guardDown = true; this.host.ui.feed('The Crowned Dead has fallen in the King’s Vault.'); }
    // the end: one left (or none)
    const left = m.people.filter((c) => c.alive);
    if (left.length <= 1 && m.phase === 'fight') { if (left[0]) left[0].place = 1; this.finish(m); return; }
    if (!m.you.alive) this.watch(m, dt);
    this.status(m);
  }

  private status(m: Match): void {
    const left = m.people.filter((c) => c.alive).length;
    const R = m.ring, P = this.host.player();
    const out = Math.hypot(P.x - R.x, P.z - R.z) - R.r;
    const shroud = m.phase === 'count' ? 'The Shroud rises when the bell goes' : R.stage >= m.arena.ring.stages.length ? 'The Shroud has closed' : R.shrinking ? `The Shroud is closing (${Math.ceil(R.st)}s)` : `The Shroud closes in ${Math.floor(R.st / 60)}:${String(Math.ceil(R.st) % 60).padStart(2, '0')}`;
    let dir: string | null = null;
    if (m.you.alive && out > -4) {
      const a = Math.atan2(R.z - P.z, R.x - P.x);
      const names = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
      dir = `${out > 0 ? 'In the Shroud' : 'At the Shroud’s edge'}: the clear ground is ${names[(Math.round(a / (Math.PI / 4)) + 8) % 8]}${out > 0 ? `, ${Math.ceil(out)} blocks` : ''}`;
    }
    this.host.ui.status({ arena: m.arena.name, left, total: m.people.length, kills: m.you.kills, shroud, dir, phase: m.phase === 'count' ? 'count' : 'fight' });
    this.host.ui.inShroud(m.you.alive && out > 0);
  }

  /** The Shroud: wait, close to the next ring, wait, and so on to the last; then all the way, so a match ends. */
  private nextStage(m: Match): void {
    const R = m.ring, S = m.arena.ring.stages;
    R.stage++;
    R.from = R.r;
    if (R.stage < S.length) {
      const s = S[R.stage];
      R.to = s.to; R.st = s.wait; R.shrinking = false; R.dps = R.stage === 0 ? 0.02 : S[R.stage - 1].dps;
      // the clear ground drifts as it shrinks, so the middle isn’t always the place to be
      if (R.stage > 0) {
        const drift = (R.from - R.to) * 0.6, a = m.rnd() * Math.PI * 2;
        const nx = R.x + Math.cos(a) * drift * m.rnd(), nz = R.z + Math.sin(a) * drift * m.rnd();
        if (Math.hypot(nx - m.arena.x, nz - m.arena.z) + R.to < m.arena.ring.start - 10) { R.x = nx; R.z = nz; }
      }
      if (R.stage > 0) this.host.ui.feed(`The Shroud will close to ${R.to < 20 ? 'a handful of yards' : `${R.to} yards`} next.`);
    } else { R.to = 0; R.st = 40; R.shrinking = false; R.dps = S[S.length - 1].dps * 1.5; this.host.ui.feed('The Shroud will close over everything. Finish it.'); }
  }
  private ring(m: Match, dt: number): void {
    const R = m.ring, S = m.arena.ring.stages;
    R.st -= dt;
    if (!R.shrinking && R.st <= 0) {
      R.shrinking = true;
      R.st = R.stage < S.length ? S[R.stage].shrink : 40;
      R.dps = R.stage < S.length ? S[R.stage].dps : S[S.length - 1].dps * 1.5;
      this.host.sfx('bell');
      this.host.banner('The Shroud closes in', 'Get inside the line.', true);
      (R as { total?: number }).total = R.st;
    }
    if (R.shrinking) {
      const total = (R as { total?: number }).total ?? 1;
      const k = 1 - Math.max(0, R.st) / total;
      R.r = R.from + (R.to - R.from) * k;
      if (R.st <= 0) { R.r = R.to; this.nextStage(m); }
    }
    if (this.shroud) { this.shroud.position.set(R.x, 40, R.z); this.shroud.scale.set(Math.max(0.5, R.r), 70, Math.max(0.5, R.r)); }
    // its bite, every half second: a share of each one’s health
    if ((R.tick -= dt) > 0) return;
    R.tick = 0.5;
    const P = this.host.player();
    if (m.you.alive && !this.host.dead() && Math.hypot(P.x - R.x, P.z - R.z) > R.r) {
      const d = Math.max(1, Math.round(this.host.maxHp() * R.dps * 0.5));
      m.stats.shroudHurt += d;
      this.harm = 'taken by the Shroud';
      this.host.hurt(d);
    }
    for (const c of m.people) {
      if (c.you || !c.alive || !c.e) continue;
      if (Math.hypot(c.e.pos.x - R.x, c.e.pos.z - R.z) > R.r) { c.e.takeDamage(Math.max(1, c.e.def.hp * R.dps * 0.5), c.e.pos.clone().add(new THREE.Vector3(R.x - c.e.pos.x, 0, R.z - c.e.pos.z).normalize()), this.host.now()); c.e.knock.set(0, 0, 0); if (!c.e.alive) this.out(c, null, null, 'taken by the Shroud'); }
    }
  }

  private gas(m: Match, dt: number): void {
    const P = this.host.player();
    for (const g of m.gas) {
      g.t += dt;
      const mat = g.mesh.material as THREE.MeshBasicMaterial, lit = g.t > 2 && g.t < 6;
      mat.opacity = g.t < 0 ? 0 : g.t < 2 ? 0.12 + g.t * 0.08 : lit ? 0.5 + Math.sin(g.t * 11) * 0.12 : 0.1;
      mat.color.set(lit ? '#e0a030' : '#c8e070');
      if (g.t > 7) { g.t = 0; const hz = m.arena.hazards[0]; this.moveGas(g, hz.x, hz.z, hz.r, m.rnd); }
      if (!lit) continue;
      const tick = Math.floor(g.t * 2) !== Math.floor((g.t - dt) * 2);
      if (!tick) continue;
      if (m.you.alive && Math.hypot(P.x - g.x, P.z - g.z) < g.r && Math.abs(P.y - g.y) < 2.5) { this.harm = 'taken by Brackwater’s gas'; this.host.hurt(Math.max(1, Math.round(this.host.maxHp() * 0.06))) }
      for (const c of m.people) if (!c.you && c.alive && c.e && Math.hypot(c.e.pos.x - g.x, c.e.pos.z - g.z) < g.r) { c.e.takeDamage(c.e.def.hp * 0.05, c.e.pos, this.host.now()); if (!c.e.alive) this.out(c, null, null, 'taken by Brackwater’s gas'); }
    }
  }

  // ------------------------------------------------------------------ The rivals' minds

  private think(m: Match, c: Combatant, dt: number): void {
    const e = c.e!;
    e.home.copy(e.pos); // (no leash on the isle: wherever it stands is home)
    if (c.mode !== 'fight') e.holdFire(0.3);
    // eat when it’s hurt and has something
    if (e.hp < e.def.hp * 0.4 && c.supplies > 0 && this.host.now() - c.ate > 6) { e.hp = Math.min(e.def.hp, e.hp + e.def.hp * 0.4); c.supplies--; c.ate = this.host.now(); }
    if ((c.think -= dt) > 0) return;
    c.think = 0.25 + m.rnd() * 0.2;
    const R = m.ring, pos = e.pos;
    // struck: whatever it meant to do, it fights now
    if (e.hp < c.lastHp - 0.5) c.calm = 0;
    c.lastHp = e.hp;
    // stuck (a wall, a stair it can’t climb): give up on that chest, or on that way
    if (c.mode === 'loot' || c.mode === 'roam' || c.mode === 'run') {
      c.stuckT += c.lastPos.distanceTo(pos) < 0.15 ? 0.35 : -c.stuckT;
      if (c.mode !== 'run' && c.stuckT > 4) { if (c.box) c.skip.add(c.box); c.box = null; c.mode = 'roam'; c.goal.copy(pos); c.stuckT = 0; }
    } else c.stuckT = 0;
    c.lastPos.copy(pos);
    // a fight going nowhere (neither can reach the other): leave that one be for a while
    if (c.mode === 'fight' && c.target && c.target !== 'guard') {
      const fh = this.hpOf(c.target);
      c.fightT = Math.abs(fh - c.foeHp) < 0.5 && e.hp >= c.lastHpFight - 0.5 ? c.fightT + 0.35 : 0;
      c.foeHp = fh; c.lastHpFight = e.hp;
      if (c.fightT > 7) { c.ignore.set(c.target, m.t + 20); c.target = null; c.fightT = 0; this.mode(c, 'roam'); c.goal.copy(pos); }
    } else c.fightT = 0;
    // in or near the Shroud: get in, whatever else is happening
    const edge = Math.hypot(pos.x - R.x, pos.z - R.z) - (R.shrinking ? Math.min(R.r, R.to + 6) : R.r);
    if (edge > -4) {
      this.mode(c, 'run'); c.target = null; c.box = null;
      // (straight for the clear ground; against a wall, a few seconds aslant to get round it)
      let a = Math.atan2(R.z - pos.z, R.x - pos.x);
      // (inside the keep or its bailey: out by the door first, not into the wall nearest the clear ground)
      const way = m.arena.ways.find((w) => pos.x >= w.x0 && pos.x <= w.x1 + 1 && pos.z >= w.z0 && pos.z <= w.z1 + 1 && !(R.x >= w.x0 && R.x <= w.x1 && R.z >= w.z0 && R.z <= w.z1));
      if (way) {
        // (to the inside of the door first, so it isn't walking into the wall beside it)
        const [ix, iz] = way.in, [ox, oz] = way.out;
        const first = Math.hypot(pos.x - ix, pos.z - iz) > 1.5 && Math.hypot(pos.x - ox, pos.z - oz) > Math.hypot(ix - ox, iz - oz);
        a = first ? Math.atan2(iz - pos.z, ix - pos.x) : Math.atan2(oz - pos.z, ox - pos.x);
      }
      if (c.stuckT > 1.4) { c.detour = (m.rnd() < 0.5 ? -1 : 1) * (1 + m.rnd() * 0.6); c.detourUntil = m.t + 3; c.stuckT = 0; }
      if (m.t < c.detourUntil) a += c.detour;
      c.goal.set(pos.x + Math.cos(a) * 14, pos.y, pos.z + Math.sin(a) * 14);
      return;
    }
    // a fight: keep the one it’s in, or take the nearest it can see; a wary one, early on, only what’s on top of it
    const calm = m.t < c.calm;
    const keep = c.target && (c.target === 'guard' ? m.guard?.alive && pos.distanceTo(m.guard.pos) < 12 : c.target.alive && this.posOf(c.target).distanceTo(pos) < STICK);
    if (!keep) {
      c.target = null;
      let best = calm ? 2.5 : SIGHT;
      for (const o of m.people) {
        if (o === c || !o.alive || (c.ignore.get(o) ?? 0) > m.t) continue;
        const p = this.posOf(o), d = p.distanceTo(pos);
        if (d < best && Math.abs(p.y - pos.y) < 4) { best = d; c.target = o; }
      }
      if (m.guard?.alive && pos.distanceTo(m.guard.pos) < 7) c.target = 'guard';
    }
    if (c.target) {
      // badly hurt, the foe still fresh, nothing to eat: break off and run (the heavy ones never do)
      const fh = c.target === 'guard' ? 1 : this.hpFrac(c.target);
      if (e.hp < e.def.hp * 0.22 && fh > 0.55 && c.rival?.style !== 'heavy' && c.supplies === 0 && m.rnd() < 0.5) {
        this.mode(c, 'flee');
        const p = c.target === 'guard' ? m.guard!.pos : this.posOf(c.target);
        const a = Math.atan2(pos.z - p.z, pos.x - p.x) + (m.rnd() - 0.5);
        c.goal.set(pos.x + Math.cos(a) * 20, pos.y, pos.z + Math.sin(a) * 20);
        c.target = null;
        c.calm = m.t + 8;
        return;
      }
      if (c.mode !== 'fight' && c.target !== 'guard' && c.target.you && !c.barked) { c.barked = true; this.host.system(`${c.name}: “${c.rival!.bark}”`); }
      this.mode(c, 'fight');
      return;
    }
    // a chest: the one it’s going for, or the best to go for now
    if (c.box && !c.skip.has(c.box) && (!c.box.open || c.box.taken.some((t) => !t))) {
      if (pos.distanceTo(c.box.pos) < 1.9) { this.rivalLoots(m, c, c.box); c.box = null; }
      else { this.mode(c, 'loot'); c.goal.copy(c.box.pos); return; }
    }
    let near: Box | null = null, nd = 90;
    for (const b of m.boxes) {
      if (c.skip.has(b) || (b.open && !b.taken.some((t) => !t))) continue;
      if (Math.hypot(b.pos.x - R.x, b.pos.z - R.z) > R.r - 4) continue;
      // (a wary one, early on, leaves the Crown Ring’s chests to the bold)
      if (calm && Math.hypot(b.pos.x - m.arena.x, b.pos.z - m.arena.z) < 22) continue;
      const d = b.pos.distanceTo(pos) + Math.abs(b.pos.y - pos.y) * 4;
      if (d < nd) { nd = d; near = b; }
    }
    if (near) { c.box = near; this.mode(c, 'loot'); c.goal.copy(near.pos); return; }
    // nothing about: wander somewhere inside the clear ground
    if (c.mode !== 'roam' || pos.distanceTo(c.goal) < 3) {
      const a = m.rnd() * Math.PI * 2, d = Math.sqrt(m.rnd()) * R.r * 0.6;
      c.goal.set(R.x + Math.cos(a) * d, pos.y, R.z + Math.sin(a) * d);
    }
    this.mode(c, 'roam');
  }

  /** What a rival is about; walking somewhere, it goes all the way there, not to its weapon’s reach of it. */
  private mode(c: Combatant, mode: Combatant['mode']): void {
    if (c.mode === mode) return;
    c.mode = mode;
    const e = c.e!;
    const range = mode === 'fight' ? c.reach : 1.1;
    if (e.def.range !== range) e.def = { ...e.def, range };
  }

  private posOf(c: Combatant): THREE.Vector3 { return c.you ? this.host.player() : c.e!.pos; }
  private hpOf(c: Combatant): number { return c.you ? this.host.hp() : c.e!.hp; }
  private hpFrac(c: Combatant): number { return c.you ? this.host.hp() / Math.max(1, this.host.maxHp()) : c.e!.hp / Math.max(1, c.e!.def.hp); }

  /** A rival at a chest: it takes everything, and is the stronger for the gear (its best per slot). */
  private rivalLoots(m: Match, c: Combatant, b: Box): void {
    if (!b.open) this.openBox(m, b);
    b.items!.forEach((id, i) => {
      if (b.taken[i]) return;
      b.taken[i] = true;
      c.carry.push(id);
      const def = ITEMS[id];
      if (def?.kind === 'food') { c.supplies++; return; }
      const p = powerOf(id);
      if (p && p.p > (c.best.get(p.slot) ?? 0)) c.best.set(p.slot, p.p);
    });
    const power = Math.min(2.2, 1 + [...c.best.values()].reduce((s, v) => s + v, 0));
    if (power > c.power && c.e) {
      const k = power / c.power;
      c.e.def = { ...c.e.def, damage: Math.round(c.e.def.damage * k), hp: Math.round(c.e.def.hp * k) };
      c.e.hp = Math.round(c.e.hp * k);
      c.power = power;
    }
    if (this.looking === b) this.showLoot(b);
  }

  /** The context a creature on the isle fights in this frame (Game’s chain of overrides), or null for anything else. */
  ctxFor(e: Enemy, base: EnemyContext): EnemyContext | null {
    const m = this.match;
    if (!m) return null;
    if (e === m.guard) return this.guardCtx(m, base);
    const c = this.byEnemy.get(e);
    if (!c) return null;
    const still: EnemyContext = { ...base, player: e.pos, playerAlive: false, hitPlayer: () => {}, splash: undefined };
    if (m.phase !== 'fight' || !c.alive) return still;
    if (c.mode === 'fight' && c.target) {
      if (c.target === 'guard') return { ...base, player: m.guard!.pos, playerAlive: m.guard!.alive, playerInvulnerable: false, playerSwimming: false, hitPlayer: (d) => this.hitGuard(m, d, e), splash: undefined };
      const t = c.target;
      if (t.you) return { ...base, splash: undefined };
      return { ...base, player: t.e!.pos, playerAlive: t.alive, playerInvulnerable: false, playerSwimming: false, hitPlayer: (d) => this.rivalHits(c, t, d), splash: undefined };
    }
    return { ...base, player: c.goal, playerAlive: true, playerInvulnerable: true, playerSwimming: false, hitPlayer: () => {}, splash: undefined, landed: undefined };
  }
  /** The Crowned Dead: whoever comes nearest it in the vault, you or a rival. */
  private guardCtx(m: Match, base: EnemyContext): EnemyContext {
    const g = m.guard!;
    let best: Combatant | null = null, bd = 12;
    for (const c of m.people) {
      if (!c.alive) continue;
      const p = this.posOf(c), d = p.distanceTo(g.home);
      if (d < bd && Math.abs(p.y - g.home.y) < 3) { bd = d; best = c; }
    }
    if (!best || m.phase !== 'fight') return { ...base, player: g.home, playerAlive: false, hitPlayer: () => {}, splash: undefined };
    if (best.you) return base;
    const t = best;
    return { ...base, player: t.e!.pos, playerAlive: true, playerInvulnerable: false, playerSwimming: false, hitPlayer: (d) => this.rivalHits(null, t, d, 'put down by the Crowned Dead'), splash: undefined };
  }
  /** A blow between rivals: what would take that share of your health takes the same share of theirs. */
  private rivalHits(from: Combatant | null, t: Combatant, d: number, what?: string): void {
    if (!t.e || !t.alive) return;
    const share = d / Math.max(1, this.host.maxHp());
    t.e.takeDamage(Math.max(1, share * t.e.def.hp), from?.e?.pos ?? t.e.pos, this.host.now());
    if (from) t.lastHitBy = from;
    if (!t.e.alive) this.out(t, from, null, what);
  }
  private hitGuard(m: Match, d: number, by: Enemy): void {
    const g = m.guard;
    if (!g?.alive) return;
    g.takeDamage(Math.max(1, (d / Math.max(1, this.host.maxHp())) * g.def.hp * 0.5), by.pos, this.host.now());
  }

  /** You struck one of them down (Game’s kill path): it counts for you. True if it was the isle’s. */
  onKilled(e: Enemy): boolean {
    const m = this.match;
    if (!m) return false;
    if (e === m.guard) {
      if (!m.guardDown) { m.guardDown = true; this.host.banner('The Crowned Dead falls', 'The king’s strongbox is unguarded.'); this.host.save().flags['n:svDead'] = Number(this.host.save().flags['n:svDead'] ?? 0) + 1; }
      return true;
    }
    const c = this.byEnemy.get(e);
    if (!c) return false;
    if (c.alive) this.out(c, m.you, null);
    return true;
  }

  /** You’ve gone down on the isle: out of the match, and watching. True if it was the isle that took you. */
  onPlayerDown(by: Enemy | null): boolean {
    const m = this.match;
    if (!m || m.phase === 'travel') return false;
    if (!m.you.alive) return true;
    const killer = by ? this.byEnemy.get(by) ?? null : null;
    this.out(m.you, killer, null, by === m.guard ? 'put down by the Crowned Dead' : killer ? undefined : this.harm);
    this.host.eliminated();
    this.host.showBody(false);
    m.watch = -1; m.watchT = 0;
    if (m.people.filter((c) => c.alive).length <= 1) { const w = m.people.find((c) => c.alive); if (w) w.place = 1; this.finish(m); }
    else this.reckon(m);
    return true;
  }

  /** Someone’s out: their place, who did it, the line in the feed; a rival leaves its pack where it fell. */
  private out(c: Combatant, by: Combatant | null, line: string | null, what?: string): void {
    const m = this.match!;
    if (!c.alive) return;
    c.alive = false;
    c.place = m.people.filter((o) => o.alive).length + 1;
    c.by = by ? `put down by ${by.name}` : what ?? 'taken by the isle';
    if (by) { by.kills++; if (by.you) { m.stats.kills++; this.host.sfx('coin'); } }
    const left = m.people.filter((o) => o.alive).length;
    const who = c.you ? 'You were' : `${c.name} was`;
    this.host.ui.feed(line ?? (by ? `${by.you ? 'You' : by.name} put down ${c.you ? 'you' : c.name}. ${left} left.` : `${who} ${c.by}. ${left} left.`));
    if (!c.you && c.rival && by?.you) this.host.system(`${c.name}: “${c.rival.last}”`);
    if (!c.you && c.e && c.carry.length) {
      const y = this.ground(c.e.pos.x, c.e.pos.z, c.e.pos.y + 2);
      const keep = c.carry.filter((id) => ITEMS[id]?.kind !== 'food' || m.rnd() < 0.5).slice(0, 6);
      if (keep.length) this.addBox(m, 'pack', `${c.name}'s pack`, new THREE.Vector3(c.e.pos.x, y, c.e.pos.z), m.rnd() * 6, keep);
    }
  }

  // ------------------------------------------------------------------ The chests

  private openBox(m: Match, b: Box): void {
    if (b.open) return;
    b.open = true;
    if (!b.items) { b.items = rollChest(b.tier as ChestTier, this.host.level(), m.rnd); b.taken = b.items.map(() => false); }
  }
  private animateBoxes(dt: number): void {
    for (const b of this.match?.boxes ?? []) {
      if (!b.lid || !b.open || b.lidT >= 1) continue;
      b.lidT = Math.min(1, b.lidT + dt * 2.5);
      const k = 1 - Math.pow(1 - b.lidT, 3);
      b.lid.rotation.x = -k * 1.9;
    }
  }

  /** Things to press E at: the chests and packs near you, and leaving. */
  candidates(p: THREE.Vector3): { label: string; pos: THREE.Vector3; d: number; act: () => void }[] {
    const m = this.match;
    if (!m || m.phase !== 'fight' || !m.you.alive) return [];
    const out: { label: string; pos: THREE.Vector3; d: number; act: () => void }[] = [];
    for (const b of m.boxes) {
      const d = b.pos.distanceTo(p);
      if (d > 2.6 || Math.abs(b.pos.y - p.y) > 1.6) continue;
      const empty = b.open && !b.taken.some((t) => !t);
      out.push({ label: empty ? `${b.title} (empty)` : b.open ? `Search ${b.tier === 'pack' ? b.title : 'the chest'}` : `Open the ${b.title.toLowerCase()}`, pos: b.pos.clone().setY(b.pos.y + 1.1), d, act: () => this.look(b) });
    }
    return out;
  }

  private look(b: Box): void {
    const m = this.match!;
    if (!b.open) {
      this.openBox(m, b);
      if (b.tier !== 'pack') {
        m.stats.chests++;
        const s = this.host.save();
        s.flags['n:svChests'] = Number(s.flags['n:svChests'] ?? 0) + 1;
        if (b.tier === 'vault') { m.stats.vault = true; s.flags['n:svVault'] = Number(s.flags['n:svVault'] ?? 0) + 1; }
      }
      this.host.sfx('open');
    }
    this.looking = b;
    this.showLoot(b);
  }
  private showLoot(b: Box): void {
    this.host.ui.loot({
      id: b.n, title: b.title, tier: b.tier,
      items: (b.items ?? []).map((id, i) => { const d = ITEMS[id]; return { id, name: d?.name ?? id, rarity: d?.rarity ?? 'common', stats: d?.stats ?? '', taken: b.taken[i] }; }),
    });
  }
  /** From the loot window: take one thing (i), or everything (i < 0); with wear, put on the best of it. */
  take(i: number, wear = false): void {
    const b = this.looking, m = this.match;
    if (!b || !m || !b.items) return;
    if (b.pos.distanceTo(this.host.player()) > 3.4) { this.closeLoot(); return; }
    const idx = i < 0 ? b.items.map((_, k) => k) : [i];
    for (const k of idx) {
      if (b.taken[k]) continue;
      if (!this.host.give(b.items[k], 1)) { this.host.system('Your pack is full.'); break; }
      b.taken[k] = true;
    }
    this.host.sfx('pickup');
    if (wear) this.host.wearBest();
    if (b.taken.every((t) => t)) this.closeLoot(); else this.showLoot(b);
  }
  closeLoot(): void { this.looking = null; this.host.ui.loot(null); }
  /** The loot window closes itself when you walk off. */
  tick(): void {
    if (this.looking && this.looking.pos.distanceTo(this.host.player()) > 3.4) this.closeLoot();
  }

  // ------------------------------------------------------------------ Watching, and the end

  private watch(m: Match, dt: number): void {
    if (m.you.alive && m.phase === 'over') return;
    const alive = m.people.filter((c) => c.alive && c.e);
    if (!alive.length) { this.host.ui.watching(null); return; }
    let w = m.people[m.watch];
    if (!w || !w.alive || !w.e) { m.watch = m.people.indexOf(alive[0]); w = m.people[m.watch]; }
    m.watchT += dt;
    // (your eye goes where they go: the world keeps loading round them)
    if (m.watchT > 1.2) this.host.teleport(w.e!.pos.x, w.e!.pos.y, w.e!.pos.z);
    // (once it's over your eye stays with the one crowned, and the result card says the rest)
    this.host.ui.watching(m.phase === 'over' ? null : { name: w.name, who: w.who, left: alive.length });
  }
  /** The spectator’s next one. */
  watchNext(): void {
    const m = this.match;
    if (!m || m.you.alive) return;
    const n = m.people.length;
    for (let k = 1; k <= n; k++) { const i = (m.watch + k) % n; if (m.people[i].alive && m.people[i].e) { m.watch = i; break; } }
  }

  /** The match is over: one left standing (or none). Your result, if it isn’t in yet (you were that one). */
  private finish(m: Match): void {
    if (m.phase === 'over') return;
    m.phase = 'over';
    for (const c of m.people) c.e?.standBy();
    this.host.ui.inShroud(false);
    this.host.ui.watching(null);
    const w = m.people.find((c) => c.alive);
    if (w) w.place = 1;
    if (m.results) {
      this.host.ui.feed(w ? `${w.name} is crowned.` : 'Nobody is left standing.');
      m.results = { ...m.results, over: true, lines: [w ? `${w.name} was crowned.` : 'Nobody was left standing.', ...m.results.lines.slice(1)] };
      this.host.ui.results(m.results);
      return;
    }
    this.reckon(m);
  }

  /** Your result, once a match: where you finished, and what it pays. */
  private reckon(m: Match): void {
    if (m.results) return;
    const you = m.you, crowned = you.place === 1 && you.alive;
    const winner = m.phase === 'over' ? m.people.find((c) => c.place === 1) : null;
    const L = this.host.level(), s = this.host.save(), F = s.flags;
    const bump = (k: string, n = 1) => { F['n:' + k] = Number(F['n:' + k] ?? 0) + n; };
    // the reckoning: experience, the day’s marks (the first match only), renown for the season
    const place = you.place, top3 = place <= 3, top6 = place <= 6;
    const xpK = MATCH_XP.played + you.kills * MATCH_XP.kill + (crowned ? MATCH_XP.crowned : top3 ? MATCH_XP.top3 : top6 ? MATCH_XP.top6 : 0);
    const xp = Math.round(killXp(L) * xpK);
    const today = new Date().toISOString().slice(0, 10);
    const marks = F['sv:day'] === today ? 0 : dailyMarks(L, crowned);
    F['sv:day'] = today;
    const renown = RENOWN.played + you.kills * RENOWN.kill + (crowned ? RENOWN.crowned : top3 ? RENOWN.top3 : top6 ? RENOWN.top6 : 0);
    const season = seasonOf();
    if (F['sv:season'] !== season.id) { F['sv:season'] = season.id; F['sv:renown'] = 0; F['sv:seasonBest'] = 99; }
    F['sv:renown'] = Number(F['sv:renown'] ?? 0) + renown;
    F['sv:seasonBest'] = Math.min(Number(F['sv:seasonBest'] ?? 99), place);
    bump('svPlayed'); bump('svKills', you.kills);
    if (crowned) { bump('svCrowned'); if (m.stats.shroudHurt === 0) bump('svUnbroken'); }
    if (top3) bump('svTop3');
    F['sv:best'] = Math.min(Number(F['sv:best'] ?? 99), place);
    if (xp) this.host.addXp(xp);
    if (marks) this.host.addMarks(marks);
    this.host.feats();
    this.host.persist();
    const R = Number(F['sv:renown']), rank = rankOf(R);
    const RANKS_AT = [300, 900, 2200, 5000];
    const next = RANKS_AT.find((n) => n > R);
    const lines: string[] = [];
    if (crowned) lines.push(m.stats.shroudHurt === 0 ? 'Crowned, and the Shroud never touched you.' : 'Crowned. The Company’s boatman takes his hat off to you.');
    else if (winner) lines.push(`${winner.name} was crowned.`);
    else lines.push(`${m.people.filter((c) => c.alive).length} still standing.`);
    if (m.stats.vault) lines.push('You opened the king’s strongbox.');
    if (marks) lines.push(`The day’s first match: ${marks} marks from the Company.`);
    else lines.push('The Company pays marks for the day’s first match only.');
    m.results = { place, total: m.people.length, crowned, kills: you.kills, chests: m.stats.chests, secs: Math.round(m.t), by: you.alive ? null : you.by, xp, marks, renown, season: season.name, seasonRenown: R, rank, nextRank: next ? `${next - R} more renown to ${rankOf(next)}` : null, lines, over: m.phase === 'over' };
    this.host.sfx(crowned ? 'levelUp' : 'quest');
    this.host.banner(crowned ? 'Crowned' : `${place}${place === 2 ? 'nd' : place === 3 ? 'rd' : 'th'} of ${m.people.length}`, crowned ? 'The last one standing on the Forgotten Kingdom.' : you.by ? you.by[0].toUpperCase() + you.by.slice(1) + '.' : 'The match is over.');
    this.host.ui.watching(null);
    this.host.ui.results(m.results);
    this.closeLoot();
  }

  // ------------------------------------------------------------------ For the rest of the game

  /** What the Group Finder’s Survival tab shows. */
  view(): { arenas: { id: string; name: string; sub: string; blurb: string }[]; inMatch: boolean; stats: { played: number; crowned: number; kills: number; top3: number; best: number | null; chests: number }; season: { name: string; renown: number; rank: string; best: number | null; ends: number } } {
    const F = this.host.save().flags, n = (k: string) => Number(F['n:' + k] ?? 0);
    const season = seasonOf(), same = F['sv:season'] === season.id;
    const best = Number(F['sv:best'] ?? 99), sb = Number(F['sv:seasonBest'] ?? 99);
    return {
      arenas: [...ARENA_BY_ID.values()].map((a) => ({ id: a.id, name: a.name, sub: a.sub, blurb: a.blurb })),
      inMatch: !!this.match,
      stats: { played: n('svPlayed'), crowned: n('svCrowned'), kills: n('svKills'), top3: n('svTop3'), best: best < 99 ? best : null, chests: n('svChests') },
      season: { name: season.name, renown: same ? Number(F['sv:renown'] ?? 0) : 0, rank: rankOf(same ? Number(F['sv:renown'] ?? 0) : 0), best: same && sb < 99 ? sb : null, ends: season.ends },
    };
  }
}
