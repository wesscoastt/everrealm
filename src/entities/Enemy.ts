import * as THREE from 'three';
import { voiceOf, type Sfx } from '../systems/Audio';
import { scaleDef } from '../data/scaling';
import { EnemyDef, type BossPhase, type EnemyType } from '../data/gameplay';
import { B, isSolid, isLeaves } from '../world/blocks';
import { VoxelWorld } from '../world/VoxelWorld';
import { SEA } from '../world/terrain';
import { CreatureKind, CreatureModel, SWIM_KINDS } from './creatures';
import { FoeModel } from './foes';

export type EnemyState = 'idle' | 'wander' | 'flee' | 'chase' | 'windup' | 'attack' | 'recover' | 'return' | 'dead';

export interface EnemyContext {
  player: THREE.Vector3;
  playerAlive: boolean;
  playerInvulnerable: boolean;
  /** The player is in the water (sea creatures only go after swimmers). */
  playerSwimming: boolean;
  hitPlayer(damage: number, from: Enemy): void;
  sound(name: Sfx, at: THREE.Vector3): void;
  /** How well game hears you: 1 at a walk, less sneaking, more at a run or on a horse (Game.ts noise). */
  noise?: number;
  /** How far off foes notice you, and how fast a slow wears off them (1 as usual: data/linePassives.ts). */
  eyes?: number;
  slowFade?: number;
  /** The player's level: every creature meets you at it (data/scaling.ts). */
  level?: number;
  /**
   * In a group: a blow that lands on a circle (a slam, a boss's signature) also catches everyone
   * else standing in it. "player" above is whoever the creature is after; this is the rest.
   */
  splash?(at: THREE.Vector3, r: number, damage: number, from: Enemy): void;
  /** Where a thrown blast came down, for the mark it leaves (Game.blastMark). */
  landed?(at: THREE.Vector3, r: number, from: Enemy): void;
  /** Foes alive within r of a point (a mender looks among them for the most hurt). */
  allies?(at: THREE.Vector3, r: number): Enemy[];
}

/**
 * Stage F's rules (docs/COMBAT.md). mend: a mender looks for a friend under three quarters health every
 * seven seconds and gathers 1.4 s to heal it a quarter; guard: a shield takes three quarters of a blow
 * from within about sixty degrees of where it faces, and turns slowly, so you can get round it;
 * summon: called foes stay forty-five seconds, or until their caller falls; bolt: a cast's flight;
 * stagger: a boss's bar, filled by control (a share a stun plus a share for each second of it), draining
 * slowly; full, the boss reels three seconds, exposed for four, whatever it was gathering lost, and can't
 * be staggered again for twelve; phase: how soon a boss's mend or storm comes again, how long each
 * gathers, and the storm's blow (in its ordinary blows).
 */
export const FOE_RULES = {
  mend: { every: 7, secs: 1.4, below: 0.75, heal: 0.25, reach: 14 },
  guard: { cut: 0.75, arc: 1.05, turn: 1.8 },
  summon: { secs: 1.6, life: 45 },
  bolt: { flight: 0.4 },
  stagger: { per: 0.18, perSec: 0.12, drain: 0.04, secs: 3, exposed: 4, lock: 12 },
  phase: { again: 25, mendSecs: 3, stormSecs: 3, storm: 1.8 },
};
/** Every boss that has no phases of its own: below 60% it begins to gather storms. */
const DEFAULT_PHASES: BossPhase[] = [{ at: 0.6, storm: true }];
type Special = { kind: 'mend' | 'summon' | 'bossmend' | 'storm'; secs: number; label: string; target?: Enemy; type?: EnemyType; n?: number; share?: number };
const SPECIAL_FILL: Record<Special['kind'], string> = { mend: '#7ae08a', summon: '#b890ff', bossmend: '#7ae08a', storm: '#ff5a2a' };
const BOLT_GEO = new THREE.BoxGeometry(0.36, 0.36, 0.36);

const telegraphMat = new THREE.MeshBasicMaterial({ color: '#ff3a24', transparent: true, opacity: 0.22, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
/** The rim of a wind-up that a stun, a bash or a knockdown would break (docs/COMBAT.md): gold, not red. */
const interruptMat = new THREE.MeshBasicMaterial({ color: '#ffd23a', transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
const telegraphFill = new THREE.MeshBasicMaterial({ color: '#ff5a2a', transparent: true, opacity: 0.38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
const RING_GEO = new THREE.RingGeometry(0.93, 1, 48).rotateX(-Math.PI / 2);
/** What a thrower lobs (a lit lamp, a shard of glass): a small block. */
const SHOT_GEO = new THREE.BoxGeometry(0.28, 0.28, 0.28);
const DISC_GEO = new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2);
const FILL_FROM = new THREE.Color('#ff5a2a'), FILL_TO = new THREE.Color('#ff2a10'), FILL_NOW = new THREE.Color('#fff0c0');
/** A boss's signature attack: a wide circle round it, wound up slowly, every fourth attack. */
const SIGNATURE = { every: 4, windup: 1.5, damage: 1.4 };

let nextId = 1;

export class Enemy {
  readonly id = nextId++;
  /** The creature as written (data/gameplay.ts). */
  readonly base: EnemyDef;
  /** This one as met: the written creature scaled to the player's level (scaleTo). */
  def: EnemyDef;
  readonly model: CreatureModel | FoeModel;
  readonly pos = new THREE.Vector3();
  readonly home = new THREE.Vector3();
  yaw = Math.random() * Math.PI * 2;
  hp: number;
  state: EnemyState = 'idle';
  private timer = 0;
  private cooldown = 0;
  private wanderTarget = new THREE.Vector3();
  private attackDir = new THREE.Vector3();
  private attackOrigin = new THREE.Vector3();
  private hitDone = false;
  private vy = 0;
  respawnIn = 0;
  readonly telegraph = new THREE.Group();
  private teleOutline: THREE.Mesh;
  private teleFill: THREE.Mesh;
  lastHitAt = -99;
  /** Marks it's had out of your purse (EnemyDef.steals). */
  pocket = 0;
  /** Set when a quest put this creature in the world; its kills are counted and it does not respawn. */
  questTag?: string;
  /** Where it spawns ("type@x,z"): the key the spawn ledger and the realm server know it by. */
  spawnKey?: string;
  /** A training dummy: seconds since it was last struck. */
  private calm = 0;
  private planted = false;
  /** Set true for one frame when the enemy dies so the game can grant rewards. */
  justDied = false;
  /**
   * Seconds left stunned or rooted by a class skill: no moving, no attacking. Control goes through
   * here (docs/COMBAT.md): a new stun on a foe still shaking off the last is resisted (four seconds'
   * grace once it ends, so nothing is locked down for ever); and a stun landed on a wind-up is an
   * **interrupt**: the blow is lost, and the foe is exposed for three seconds (it takes a fifth more
   * from everything). A boss takes control into its **stagger bar** instead (FOE_RULES.stagger): each
   * stun only makes it flinch, half a second, until the bar is full and it reels.
   */
  get stun(): number { return this.stunLeft; }
  set stun(v: number) {
    if (v <= this.stunLeft + 0.05) { this.stunLeft = Math.max(0, v); return; } // (ticking down, or no more than it had)
    if (this.def.anchored) { this.stunLeft = v; return; }
    if (this.isBoss) { this.staggerBy(v); return; }
    if (this.ccGrace > 0) { this.resisted = true; return; }
    if (this.state === 'windup' && this.interruptible) { this.interrupted = true; this.exposedLeft = 3; }
    this.stunLeft = v;
    this.controlled = true;
  }
  /** Control on a boss: into the stagger bar; full, it reels, and whatever it was gathering is lost. */
  private staggerBy(v: number): void {
    const S = FOE_RULES.stagger;
    if (this.staggerLock > 0) { this.resisted = true; return; }
    if (this.state === 'windup' && this.interruptible) { this.interrupted = true; this.exposedLeft = 3; }
    this.staggerBar = Math.min(1, this.staggerBar + S.per + S.perSec * Math.min(v, 3));
    if (this.staggerBar >= 1) {
      if (this.state === 'windup' && !this.interrupted) this.interrupted = true;
      this.staggerBar = 0; this.staggerLock = S.lock; this.staggered = true;
      this.stunLeft = S.secs; this.exposedLeft = S.exposed;
    } else this.stunLeft = Math.max(this.stunLeft, 0.5);
    this.controlled = true;
  }
  /**
   * An interrupt (key 9's Pommel Strike, Pinning Shot or Quell; docs/COMBAT.md stage I): a move it can break is
   * lost, whatever control grace it has (an interrupt isn't control), and it is exposed for three seconds. True if
   * there was something to break. It reels a moment so the move is put down; a boss only flinches.
   */
  interruptNow(): boolean {
    if (!this.alive || this.state !== 'windup' || !this.interruptible) return false;
    this.interrupted = true; this.exposedLeft = 3;
    this.stunLeft = Math.max(this.stunLeft, this.isBoss ? 0.4 : 0.8);
    return true;
  }
  private stunLeft = 0;
  /** Seconds a foe that's just been controlled shrugs off more (four for most, eight for a boss). */
  private ccGrace = 0;
  private controlled = false;
  /** Seconds left exposed after an interrupt: it takes a fifth more from every blow. */
  exposedLeft = 0;
  /** Set for one frame: its wind-up was just broken; or a stun was just shrugged off. The game says so. */
  interrupted = false;
  resisted = false;
  /**
   * Can its wind-up be broken by a stun? Anything but a boss's signature, mend or storm (those only by
   * filling its stagger bar). Its telegraph's rim shows it in gold.
   */
  get interruptible(): boolean { return this.state === 'windup' && !this.signature && this.special?.kind !== 'bossmend' && this.special?.kind !== 'storm'; }
  /** Control's clocks, ticked each frame before anything else. */
  private tickControl(dt: number): void {
    if (this.exposedLeft > 0) this.exposedLeft -= dt;
    if (this.ccGrace > 0) this.ccGrace -= dt;
    if (this.staggerLock > 0) this.staggerLock -= dt;
    else if (this.staggerBar > 0) this.staggerBar = Math.max(0, this.staggerBar - FOE_RULES.stagger.drain * dt);
    if (this.controlled && this.stunLeft <= 0) { this.controlled = false; if (!this.isBoss) this.ccGrace = 4; }
    if (this.mendCd > 0) this.mendCd -= dt;
    for (const a of this.phaseAgain) a.t -= dt;
  }
  /** A boss's stagger bar, 0 to 1 (control fills it), and whether it's just reeled and can't be staggered yet. */
  staggerBar = 0;
  private staggerLock = 0;
  get staggerLocked(): boolean { return this.staggerLock > 0; }
  /** A wind-up that isn't a blow: a mender's heal, a summoner's call, a boss's mend or storm. */
  private special: Special | null = null;
  private mendCd = 0;
  /** Calls a summoner has made this fight (one as it comes in, one when it's hurt). */
  private calls = 0;
  private phaseDone = new Set<number>();
  private phaseDue: BossPhase[] = [];
  private phaseAgain: { p: BossPhase; t: number }[] = [];
  /** Set for one frame for the game to act on: a heal it gave, foes it called, what a boss says, a full stagger. */
  mended: { e: Enemy; n: number } | null = null;
  calling: { type: EnemyType; n: number } | null = null;
  says: string | null = null;
  staggered = false;
  /** Called up by a summoner: whose it is, and the seconds it has left. */
  master: Enemy | null = null;
  lifeLeft = 0;
  /** Dead and done with: its fall played out (the game clears away called foes then). */
  get gone(): boolean { return this.state === 'dead' && this.timer > 3; }
  /** A caster's bolt, gathered in the hand and then flying (a child of the telegraph, so local to the caster). */
  private boltMesh: THREE.Mesh | null = null;
  /** A boss's phases: its own, or every boss's default. */
  private get phases(): BossPhase[] | undefined { return this.base.phases ?? (this.isBoss && !this.swims ? DEFAULT_PHASES : undefined); }
  /** How far a boss's storm reaches. */
  get stormRadius(): number { return this.signatureRadius + 3; }

  /** What it's gathering, for the cast bars: a name, how far along, and whether a stun breaks it. */
  get casting(): { label: string; k: number; breakable: boolean } | null {
    if (this.state !== 'windup') return null;
    if (this.special) return { label: this.special.label, k: Math.min(1, this.timer / this.special.secs), breakable: this.interruptible };
    if (this.def.attack === 'cast') return { label: 'Casting', k: Math.min(1, this.timer / this.windupTime), breakable: this.interruptible };
    return null;
  }

  /** Its shield is up toward `from`: a guard facing the blow, and not swinging, stunned or exposed. */
  guarding(from: THREE.Vector3): boolean {
    if (this.def.role !== 'guard' || !this.alive || this.stunLeft > 0 || this.exposedLeft > 0 || this.state === 'windup' || this.state === 'attack') return false;
    let d = Math.abs(Math.atan2(from.x - this.pos.x, from.z - this.pos.z) - this.yaw) % (Math.PI * 2);
    if (d > Math.PI) d = Math.PI * 2 - d;
    return d < FOE_RULES.guard.arc;
  }
  /** Seconds left holding still for one of its own big moves (a boss winding up): it faces holdYaw and waits. */
  hold = 0;
  holdYaw = 0;
  /** Seconds left chilled by a named piece: it moves at two thirds of its pace. */
  slowLeft = 0;
  /** Seconds left tarnished by a named piece: its blows do 15% less. */
  weakLeft = 0;
  knock = new THREE.Vector3();
  /** A hit's squash, decaying (the game makes it bigger for crits). */
  punch = 0;
  /** Big fights: enraged below 35% health, and set for one frame when it happens. */
  enraged = false;
  justEnraged = false;
  /** The current wind-up is the boss's signature circle. */
  signature = false;
  private attacks = 0;
  private fillMat = telegraphFill.clone();
  private bigRing: THREE.Mesh;
  private bigFill: THREE.Mesh;
  /** Sea creatures: they swim in three dimensions, nose up or down along the way. */
  readonly swims: boolean;
  private pitch = 0;
  /** How tall a swimmer's body is (the water must cover it), and how long its quarry has been out of the water. */
  private swimH = 0.9;
  /** How far out of the water it's thrown itself (EnemyDef.strands). */
  private breach = 0;
  private dry = 0;
  private attackDir3 = new THREE.Vector3();
  /** A thrower's shot, flying from its hand to the circle (a child of the telegraph, so local to the circle). */
  private shotMesh: THREE.Mesh | null = null;
  private shotFrom = new THREE.Vector3();

  /** ground: optional height source for placing the home point (the Hollindale grid before its chunks stream in). */
  constructor(def: EnemyDef, x: number, z: number, private world: VoxelWorld, ground?: { topSolid(x: number, z: number): number; landTop?(x: number, z: number): number; groundBelow(x: number, y: number, z: number): number }) {
    this.base = def;
    this.def = { ...def };
    const kind = def.model ?? (def.type as CreatureKind);
    this.model = kind === 'bandit' ? new FoeModel(def.look ?? {}, def.held ?? 'sword', x * 31 + z * 17, def.offhand) : new CreatureModel(kind, def.palette, def.scale);
    this.hp = def.hp;
    this.swims = SWIM_KINDS.has(kind);
    const src = ground ?? world;
    // (under a tree the top is the canopy: stand on the ground itself)
    const y = (src.landTop ? src.landTop(x, z) : src.topSolid(x, z)) + 1;
    this.home.set(x + 0.5, y, z + 0.5);
    if (this.swims) {
      // Out in the water between the sea bed and the surface, lower in deep water
      this.swimH = (kind === 'medusa' ? 1.9 : kind === 'ray' ? 0.6 : 0.9) * (def.scale ?? 1);
      let top = y;
      while (top < y + 60 && world.get(Math.floor(x), top, Math.floor(z)) === B.Water) top++;
      this.home.y = Math.max(y + 0.4, Math.min(top - this.swimH - 1.2, y + (top - y) * 0.4));
      this.model.root.rotation.order = 'YXZ';
      this.telegraph.rotation.order = 'YXZ';
    }
    // Rustbacks live underground: find the cave floor instead of the hill top.
    if (def.type === 'rustback') this.home.y = src.groundBelow(x + 0.5, 25, z + 0.5);
    this.pos.copy(this.home);
    this.wanderTarget.copy(this.home);

    const isCircle = def.attack === 'slam' || def.attack === 'throw' || def.attack === 'cast';
    const outlineGeo = isCircle ? new THREE.CircleGeometry(def.attack === 'throw' ? def.blast ?? 1.8 : def.attack === 'cast' ? 1.2 : def.range, 28) : new THREE.PlaneGeometry(1.6, def.range);
    if (!isCircle) outlineGeo.translate(0, def.range / 2, 0);
    outlineGeo.rotateX(-Math.PI / 2);
    this.teleOutline = new THREE.Mesh(outlineGeo, telegraphMat);
    this.teleFill = new THREE.Mesh(outlineGeo, this.fillMat);
    this.bigRing = new THREE.Mesh(RING_GEO, new THREE.MeshBasicMaterial({ color: '#ffb0a0', transparent: true, opacity: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    this.bigFill = new THREE.Mesh(DISC_GEO, this.fillMat);
    this.bigRing.visible = this.bigFill.visible = false;
    this.telegraph.add(this.teleOutline, this.teleFill, this.bigRing, this.bigFill);
    if (def.attack === 'throw') {
      this.shotMesh = new THREE.Mesh(SHOT_GEO, new THREE.MeshBasicMaterial({ color: def.shot ?? '#ffb040' }));
      this.shotMesh.visible = false;
      this.telegraph.add(this.shotMesh);
    }
    if (def.attack === 'cast') {
      this.boltMesh = new THREE.Mesh(BOLT_GEO, new THREE.MeshBasicMaterial({ color: def.bolt ?? '#ffd080' }));
      this.boltMesh.visible = false;
      this.telegraph.add(this.boltMesh);
    }
    this.telegraph.visible = false;
    this.syncModel();
  }

  /** Kept from striking for a moment: a rival on the isle walking somewhere, not fighting (game/Survival.ts). */
  holdFire(secs: number): void { this.cooldown = Math.max(this.cooldown, secs); }
  /** Stood still and quiet where it is (a rival on its plinth before the start). */
  standBy(): void { if (this.state !== 'dead') { this.state = 'idle'; this.timer = 0; this.telegraph.visible = false; } }

  /** Gone for now without a death scene: dead, hidden, and back after `secs`. */
  vanish(secs: number): void {
    this.skinned = true; // (nothing to skin: somebody else had it)
    this.hp = 0;
    this.state = 'dead';
    this.timer = 99;
    this.respawnIn = secs;
    this.justDied = false;
    this.telegraph.visible = false;
    this.model.root.visible = false;
  }

  /** World bosses and story bosses (not ordinary elites like Old Notch): boss bar, enrage, signature attack. */
  get isBoss(): boolean { return !!this.base.elite && this.base.hp >= 1500; }

  /** Meet the player at their level, keeping its share of health (everything scales to you). */
  scaleTo(L: number): void {
    if (this.def.level === L || !(L >= 1)) return;
    const frac = this.def.hp > 0 ? this.hp / this.def.hp : 1;
    this.def = scaleDef(this.base, L);
    if (this.state !== 'dead') this.hp = Math.max(1, Math.round(this.def.hp * frac));
  }

  /** Reach of the signature circle. */
  get signatureRadius(): number { return this.def.signature ?? Math.max(5, this.def.range + 3); }
  /** Shut away for now (a raid boss's trial): nothing hurts it. */
  warded = false;
  /** On the wing (a dragon of the brood: game/Brood.ts moves it): 1 flying, 2 flaring to land. It isn't fighting. */
  aloft = 0;
  private wing = 0;

  private get windupTime(): number { return this.special ? this.special.secs : this.signature ? SIGNATURE.windup : this.def.windup * (this.enraged ? 0.8 : 1); }

  get alive(): boolean {
    return this.state !== 'dead';
  }

  get name(): string {
    return this.def.name;
  }

  takeDamage(amount: number, from: THREE.Vector3, now: number): boolean {
    if (!this.alive) return false;
    if (this.warded) { this.lastHitAt = now; this.model.flashHit(); return false; }
    // A training dummy takes it all and never falls (it's whole again once it's left alone: update)
    if (this.def.anchored) { this.hp = Math.max(1, this.hp - amount); this.lastHitAt = now; this.calm = 0; this.model.flashHit(); this.punch = Math.max(this.punch, 0.16); this.model.setAnim('hit'); return true; }
    this.hp -= amount;
    this.lastHitAt = now;
    this.model.flashHit();
    this.punch = Math.max(this.punch, this.def.elite ? 0.06 : 0.14);
    if (this.isBoss && !this.enraged && this.hp > 0 && this.hp < this.def.hp * 0.35) { this.enraged = true; this.justEnraged = true; }
    // A boss's phases: each once, as its health falls past it
    const ph = this.phases;
    if (ph && this.hp > 0) ph.forEach((p, i) => { if (!this.phaseDone.has(i) && this.hp < this.def.hp * p.at) { this.phaseDone.add(i); this.phaseDue.push(p); } });
    const away = new THREE.Vector3().subVectors(this.pos, from).setY(0).normalize();
    this.knock.addScaledVector(away, this.def.elite ? 2 : 5);
    if (this.state === 'idle' || this.state === 'wander' || this.state === 'return') this.state = 'chase';
    if (this.state !== 'windup' && this.state !== 'attack') this.model.setAnim('hit');
    if (this.hp <= 0) {
      this.hp = 0;
      this.state = 'dead';
      this.timer = 0;
      this.respawnIn = this.def.respawn;
      this.model.setAnim('dead');
      this.telegraph.visible = false;
      this.justDied = true;
    }
    return true;
  }

  private canStand(x: number, z: number, y: number): number | null {
    // Returns the new feet height if the creature may move there (step up to 1 block, never into water).
    const ix = Math.floor(x), iz = Math.floor(z);
    for (const dy of [0, 1, -1, -2]) {
      const fy = Math.floor(y) + dy;
      const below = this.world.get(ix, fy - 1, iz);
      // (never up onto leaves: a step onto a low bough, then the next, and a boar's up a tree)
      if (isSolid(below) && !isLeaves(below) && !isSolid(this.world.get(ix, fy, iz)) && !isSolid(this.world.get(ix, fy + 1, iz))) {
        if (this.world.get(ix, fy, iz) === B.Water) return null;
        return fy;
      }
    }
    return null;
  }

  /** Walk a beat at an amble (a heist's patrols, game/Dungeons.ts): call each frame with the next point. */
  patrolTo(x: number, z: number): void {
    if (this.state !== 'idle' && this.state !== 'wander') return;
    this.wanderTarget.set(x, 0, z);
    this.state = 'wander';
    this.timer = 0;
  }

  private stepToward(tx: number, tz: number, speed: number, dt: number): boolean {
    const dx = tx - this.pos.x, dz = tz - this.pos.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.05) return false;
    const step = Math.min(d, speed * dt);
    const nx = this.pos.x + (dx / d) * step, nz = this.pos.z + (dz / d) * step;
    const fy = this.canStand(nx, nz, this.pos.y + 0.1);
    this.yaw = Math.atan2(dx, dz);
    if (fy === null) return false;
    this.pos.x = nx;
    this.pos.z = nz;
    if (fy > this.pos.y + 0.1) this.pos.y = fy;
    return true;
  }

  /** Room to swim here: water from the belly to the back, so a swimmer never beaches or breaks the surface. */
  private swimOk(x: number, y: number, z: number): boolean {
    const ix = Math.floor(x), iz = Math.floor(z);
    return this.world.get(ix, Math.floor(y + 0.15), iz) === B.Water && this.world.get(ix, Math.floor(y + this.swimH), iz) === B.Water
      && this.world.get(ix, Math.floor(y + this.swimH * 0.5), iz) === B.Water;
  }

  /** Swim toward a point, sliding along the sea bed or the surface when the straight way is out of the water. */
  private swimToward(tx: number, ty: number, tz: number, speed: number, dt: number): boolean {
    const p = this.pos;
    const dx = tx - p.x, dy = ty - p.y, dz = tz - p.z;
    const d = Math.hypot(dx, dy, dz), flat = Math.hypot(dx, dz);
    if (d < 0.05) return false;
    const step = Math.min(d, speed * dt);
    const nx = p.x + (dx / d) * step, ny = p.y + (dy / d) * step, nz = p.z + (dz / d) * step;
    if (flat > 0.05) this.yaw = Math.atan2(dx, dz);
    const pitchTo = THREE.MathUtils.clamp(Math.atan2(dy, Math.max(0.3, flat)), -0.7, 0.7);
    this.pitch += (pitchTo - this.pitch) * Math.min(1, dt * 5);
    if (this.swimOk(nx, ny, nz)) { p.set(nx, ny, nz); return true; }
    if (this.swimOk(nx, p.y, nz)) { p.x = nx; p.z = nz; return true; }
    if (this.swimOk(p.x, ny, p.z)) { p.y = ny; return true; }
    return false;
  }

  /** The swimmers' fight: the same states as on land, but in three dimensions and only against swimmers. */
  private updateSwimmer(dt: number, ctx: EnemyContext): void {
    const def = this.def;
    // Bites land on the player's middle (their feet plus a little, less this body's own half height)
    const ashore = !!def.strands && !ctx.playerSwimming && Math.hypot(ctx.player.x - this.home.x, ctx.player.z - this.home.z) < def.strands;
    // (someone on the bank: it comes up under the edge, its back just awash, and reckons the distance flat)
    const aim = new THREE.Vector3(ctx.player.x, ashore ? Math.min(this.pos.y + 0.6, SEA - this.swimH - 0.3) : ctx.player.y + 0.9 - this.swimH * 0.5, ctx.player.z);
    const to = new THREE.Vector3().subVectors(aim, this.pos);
    const distP = to.length();
    const distHome = this.pos.distanceTo(this.home);
    const reachable = ctx.playerAlive && (ctx.playerSwimming || ashore);
    if (def.strands) {
      // It throws itself up as it strikes, and comes down again
      const up = this.state === 'windup' ? Math.min(1, this.timer / this.windupTime) * 1.6 : this.state === 'attack' ? 1.6 + Math.sin(Math.min(1, this.timer / 0.45) * Math.PI) * 3 : 0;
      this.breach += (up - this.breach) * Math.min(1, dt * 9);
      // (what its phases say and call; the rest of a boss's phases want solid ground)
      const due = this.phaseDue.shift();
      if (due) { if (due.say) this.says = due.say; if (due.summon) { this.calling = { type: due.summon, n: due.n ?? 2 }; ctx.sound('growl', this.pos); } }
    }
    this.dry = reachable ? 0 : this.dry + dt;
    let moveSpeed = 0;

    if (this.knock.lengthSq() > 0.001) {
      const nx = this.pos.x + this.knock.x * dt, nz = this.pos.z + this.knock.z * dt;
      if (this.swimOk(nx, this.pos.y, nz)) { this.pos.x = nx; this.pos.z = nz; }
      this.knock.multiplyScalar(Math.exp(-dt * 8));
    }
    this.tickControl(dt);
    // Holding still for its own big move: it faces where it means to strike and gathers itself
    if (this.hold > 0 && this.state !== 'dead') {
      this.hold -= dt;
      this.telegraph.visible = false;
      if (this.state === 'windup' || this.state === 'attack') { this.state = 'chase'; this.dropSpecial(); this.cooldown = Math.max(this.cooldown, 0.4); }
      this.yaw = this.holdYaw;
      this.model.setAnim(this.warded ? 'idle' : 'windup');
      this.model.update(dt, 0);
      this.syncModel();
      return;
    }
    if (this.stun > 0 && this.state !== 'dead') {
      this.stun -= dt;
      this.telegraph.visible = false;
      if (this.state === 'windup' || this.state === 'attack') { this.state = 'chase'; this.dropSpecial(); this.cooldown = Math.max(this.cooldown, 0.6); }
      this.model.setAnim('hit');
      this.model.update(dt, 0);
      this.syncModel();
      return;
    }
    switch (this.state) {
      case 'dead':
        this.respawnIn -= dt;
        // Belly up, drifting toward the light
        if (this.timer > 0.8 && this.swimOk(this.pos.x, this.pos.y + 0.6, this.pos.z)) this.pos.y += dt * 0.5;
        if (this.respawnIn <= 0) {
          this.hp = def.hp;
          this.pos.copy(this.home);
          this.state = 'idle';
          this.model.setAnim('idle');
          this.timer = 0;
          this.enraged = false;
          this.attacks = 0;
          this.resetFight();
        }
        this.model.update(dt, 0);
        this.syncModel();
        this.model.root.visible = this.respawnIn > 0 ? this.timer < 5 : true;
        return;
      case 'idle':
      case 'wander': {
        if (reachable && distP < def.aggro * (ctx.eyes ?? 1)) {
          this.state = 'chase';
          ctx.sound(voiceOf(def.model ?? def.type, 'aggro'), this.pos);
          break;
        }
        if (this.state === 'idle' && this.timer > 1.5 + Math.random() * 3) {
          const a = Math.random() * Math.PI * 2, r = 2 + Math.random() * 6;
          this.wanderTarget.set(this.home.x + Math.cos(a) * r, this.home.y + (Math.random() - 0.5) * 3, this.home.z + Math.sin(a) * r);
          this.state = 'wander';
          this.timer = 0;
        }
        if (this.state === 'wander') {
          const moved = this.swimToward(this.wanderTarget.x, this.wanderTarget.y, this.wanderTarget.z, def.speed * 0.35, dt);
          moveSpeed = moved ? def.speed * 0.35 : 0;
          if (!moved || this.timer > 7) { this.state = 'idle'; this.timer = 0; }
        } else this.pitch *= Math.exp(-dt * 2);
        break;
      }
      case 'chase': {
        // Out of the water a moment too long, or led too far: back home
        if (!ctx.playerAlive || this.dry > 1.5 || distHome > def.leash) { this.state = 'return'; break; }
        if (reachable && distP <= def.range * 0.85 && this.cooldown <= 0) {
          this.state = 'windup';
          this.timer = 0;
          this.attacks++;
          this.signature = false;
          this.teleOutline.visible = this.teleFill.visible = true;
          this.teleOutline.material = this.signature ? telegraphMat : interruptMat;
          this.bigRing.visible = this.bigFill.visible = false;
          this.attackOrigin.copy(this.pos);
          this.attackDir3.copy(to).normalize();
          this.attackDir.set(this.attackDir3.x, 0, this.attackDir3.z).normalize();
          this.yaw = Math.atan2(this.attackDir3.x, this.attackDir3.z);
          this.telegraph.visible = true;
          this.model.setAnim('windup');
          break;
        }
        const pace = def.speed * (this.enraged ? 1.15 : 1) * (this.slowLeft > 0 ? 0.67 : 1);
        if (distP > def.range * 0.6) {
          const moved = this.swimToward(aim.x, aim.y, aim.z, pace, dt);
          moveSpeed = moved ? pace : 0;
        } else this.yaw = Math.atan2(to.x, to.z);
        break;
      }
      case 'windup': {
        const k = Math.min(1, this.timer / this.windupTime);
        // A bite tracks its quarry early in the wind-up; a charge is set once it starts
        if (def.attack === 'lunge' && k < 0.6) {
          this.attackDir3.copy(to).normalize();
          this.attackDir.set(this.attackDir3.x, 0, this.attackDir3.z).normalize();
          this.yaw = Math.atan2(this.attackDir3.x, this.attackDir3.z);
        }
        this.teleFill.scale.setScalar(Math.max(0.01, k));
        if (def.attack !== 'slam') this.teleFill.scale.set(1, 1, Math.max(0.01, k));
        if (k > 0.82) { this.fillMat.color.copy(FILL_NOW); this.fillMat.opacity = 0.6; }
        else { this.fillMat.color.copy(FILL_FROM).lerp(FILL_TO, k); this.fillMat.opacity = 0.28 + k * 0.22; }
        if (this.timer >= this.windupTime) {
          this.state = 'attack';
          this.timer = 0;
          this.hitDone = false;
          this.attackOrigin.copy(this.pos);
          this.model.setAnim('attack');
          ctx.sound(def.attack === 'cast' ? 'cast' : voiceOf(def.model ?? def.type, 'attack'), this.pos);
        }
        break;
      }
      case 'attack': {
        const dur = def.attack === 'charge' ? def.range / 13 : def.attack === 'lunge' ? 0.26 : 0.45;
        if (def.attack !== 'slam') {
          const speed = def.attack === 'charge' ? 13 : (def.range * 0.95) / 0.26;
          const D = this.attackDir3;
          this.swimToward(this.pos.x + D.x, this.pos.y + D.y, this.pos.z + D.z, speed, dt);
          moveSpeed = speed;
          if (!this.hitDone && reachable && !ctx.playerInvulnerable) {
            // The tube swept so far, from where the rush began
            const rel = new THREE.Vector3().subVectors(aim, this.attackOrigin);
            const along = rel.dot(D);
            const side = rel.addScaledVector(D, -along).length();
            const reach = this.pos.distanceTo(this.attackOrigin) + 0.9;
            if (along > -0.3 && along < reach && side < 1.1) {
              this.hitDone = true;
              ctx.hitPlayer(def.damage, this);
            }
          }
        } else if (!this.hitDone && this.timer > 0.4) {
          // A sting all round: the threads reach every way at once
          this.hitDone = true;
          if (reachable && !ctx.playerInvulnerable && distP < def.range) ctx.hitPlayer(def.damage, this);
          ctx.sound('squelch', this.pos);
        }
        if (this.timer >= dur) {
          this.state = 'recover';
          this.timer = 0;
          this.cooldown = def.cooldown * (this.enraged ? 0.65 : 1);
          this.telegraph.visible = false;
          this.model.setAnim('idle');
        }
        break;
      }
      case 'recover':
        if (this.timer > 0.55) { this.state = 'chase'; this.timer = 0; }
        break;
      case 'return': {
        const moved = this.swimToward(this.home.x, this.home.y, this.home.z, def.speed * 0.8, dt);
        moveSpeed = moved ? def.speed * 0.8 : 0;
        this.hp = Math.min(def.hp, this.hp + def.hp * dt * 0.5);
        if (distHome < 1 || !moved) {
          if (!moved) this.pos.copy(this.home);
          this.state = 'idle';
          this.timer = 0;
          this.hp = def.hp;
          this.resetFight();
        }
        break;
      }
    }
    if (this.state === 'chase' || this.state === 'wander' || this.state === 'return') this.model.setAnim(moveSpeed > 0.1 ? (moveSpeed > def.speed * 0.6 ? 'run' : 'walk') : 'idle');
    else if (this.state === 'idle') this.model.setAnim('idle');
    if (this.model.anim === 'hit' && this.model.animTime > 0.25) this.model.setAnim('idle');
    this.model.update(dt, moveSpeed);
    this.syncModel();
  }

  /** Its fight's memory, wiped: back home, or back from the dead. */
  private resetFight(): void {
    this.calls = 0; this.mendCd = 0; this.staggerBar = 0; this.staggerLock = 0;
    this.phaseDone.clear(); this.phaseDue = []; this.phaseAgain = [];
    this.dropSpecial();
  }

  /** Whatever it was gathering, let go (it was stunned, or held still). */
  private dropSpecial(): void {
    this.special = null;
    if (this.boltMesh) this.boltMesh.visible = false;
  }

  /**
   * Begin a wind-up that isn't a blow, if one is due: a boss's phase, a mender's heal, a summoner's
   * call. It's gathered where it stands, in a ring at its feet: gold if a stun would break it.
   */
  private startSpecial(ctx: EnemyContext): boolean {
    let sp: Special | null = null;
    const P = FOE_RULES.phase;
    // A boss's mend and storm come round again
    for (const a of this.phaseAgain) if (a.t <= 0) { a.t = P.again; this.phaseDue.push({ ...a.p, say: undefined, summon: undefined }); }
    const due = this.phaseDue.shift();
    if (due) {
      if (due.say) this.says = due.say;
      if (due.summon) { this.calling = { type: due.summon, n: due.n ?? 2 }; ctx.sound('growl', this.pos); }
      if (due.mend || due.storm) {
        if (!this.phaseAgain.some((a) => a.p === due || (a.p.at === due.at && a.p.mend === due.mend && a.p.storm === due.storm))) this.phaseAgain.push({ p: due, t: P.again });
        sp = due.mend ? { kind: 'bossmend', secs: P.mendSecs, label: 'Gathering itself', share: due.mend } : { kind: 'storm', secs: P.stormSecs, label: 'Storm' };
      }
      if (!sp) return false;
    } else if (this.def.role === 'mend' && this.mendCd <= 0) {
      const R = FOE_RULES.mend;
      const near = [this, ...(ctx.allies?.(this.pos, R.reach) ?? []).filter((o) => o !== this && !o.def.anchored)];
      let worst: Enemy | null = null, low = R.below;
      for (const o of near) if (o.alive && o.hp / o.def.hp < low) { low = o.hp / o.def.hp; worst = o; }
      this.mendCd = 2;
      if (worst) { sp = { kind: 'mend', secs: R.secs, label: 'Mending', target: worst }; this.mendCd = R.every; }
    } else if (this.def.role === 'summon' && this.def.calls && (this.calls === 0 || (this.calls === 1 && this.hp < this.def.hp * 0.5))) {
      sp = { kind: 'summon', secs: FOE_RULES.summon.secs, label: 'Calling', type: this.def.calls, n: this.def.callN ?? 2 };
    }
    if (!sp) return false;
    this.special = sp;
    this.state = 'windup';
    this.timer = 0;
    this.signature = false;
    this.attackOrigin.copy(this.pos);
    this.teleOutline.visible = this.teleFill.visible = false;
    this.bigRing.visible = this.bigFill.visible = true;
    const r = sp.kind === 'storm' ? this.stormRadius : sp.kind === 'bossmend' ? 2.6 : 1.4;
    this.bigRing.scale.setScalar(r);
    (this.bigRing.material as THREE.MeshBasicMaterial).color.set(this.interruptible ? '#ffd23a' : '#ff6a4a');
    this.fillMat.color.set(SPECIAL_FILL[sp.kind]);
    this.telegraph.visible = true;
    this.model.setAnim('windup');
    if (sp.kind === 'storm') ctx.sound('growl', this.pos);
    return true;
  }

  /** A special wind-up come to its end: the heal given, the foes called, the storm let go. */
  private finishSpecial(ctx: EnemyContext, distP: number, dy: number): void {
    const sp = this.special!;
    if (sp.kind === 'mend' && sp.target?.alive) {
      const t = sp.target, n = Math.min(t.def.hp - t.hp, Math.round(t.def.hp * FOE_RULES.mend.heal));
      if (n > 0) { t.hp += n; this.mended = { e: t, n }; }
    } else if (sp.kind === 'bossmend') {
      const n = Math.min(this.def.hp - this.hp, Math.round(this.def.hp * (sp.share ?? 0.1)));
      if (n > 0) { this.hp += n; this.mended = { e: this, n }; }
    } else if (sp.kind === 'summon' && sp.type) {
      this.calling = { type: sp.type, n: sp.n ?? 2 };
      this.calls++;
    } else if (sp.kind === 'storm') {
      const r = this.stormRadius, dmg = this.def.damage * FOE_RULES.phase.storm;
      if (ctx.playerAlive && !ctx.playerInvulnerable && distP < r && Math.abs(dy) < 3) ctx.hitPlayer(dmg, this);
      ctx.splash?.(this.pos, r, dmg, this);
      ctx.sound('squelch', this.pos);
    }
    this.dropSpecial();
  }

  /** Game: how wary it is (0 grazing, 1 it's looked up at you), whether it's ever bolted, been turned at bay, or been skinned. */
  private wary = 0;
  bolted = false;
  atBay = false;
  skinned = false;
  /** It hasn't seen you: a blow now is a clean one. */
  get unaware(): boolean { return !!this.def.game && !this.atBay && this.state !== 'flee' && this.hp >= this.def.hp; }
  private bearing = 0;
  /** Somebody's too close, or it's been struck, or another's bolted: off it goes, away from them. */
  startle(from: THREE.Vector3): void {
    if (!this.def.game || !this.alive || this.atBay) return;
    if (this.state !== 'flee') { this.bearing = Math.atan2(this.pos.x - from.x, this.pos.z - from.z) + (Math.random() - 0.5) * 0.7; this.timer = 0; }
    this.state = 'flee'; this.bolted = true; this.wary = 0;
  }
  /** Game: it grazes and strolls; it looks up when it hears you, and runs if you keep coming. Hurt, it goes slower. Returns how fast it's going. */
  private updateGame(dt: number, ctx: EnemyContext, distP: number): number {
    const def = this.def, ear = def.game!.ear * (ctx.noise ?? 1), near = ctx.playerAlive && distP < ear;
    if (this.state === 'chase' || this.state === 'recover' || this.state === 'return' || this.state === 'windup' || this.state === 'attack') { this.state = 'idle'; this.telegraph.visible = false; this.startle(ctx.player); }
    if (this.state === 'flee') {
      const hurt = this.hp / def.hp, pace = def.speed * (this.slowLeft > 0 ? 0.55 : 1) * (hurt < 0.35 ? 0.66 : hurt < 0.7 ? 0.86 : 1);
      // Away from you, bending round whatever's in the way; a beat of ground at a time
      if (distP < ear * 1.6) { const a = Math.atan2(this.pos.x - ctx.player.x, this.pos.z - ctx.player.z), d = Math.atan2(Math.sin(a - this.bearing), Math.cos(a - this.bearing)); this.bearing += d * Math.min(1, dt * 0.9); }
      let went = false;
      for (const turn of [0, 0.5, -0.5, 1, -1, 1.7, -1.7, 2.6]) {
        const a = this.bearing + turn;
        if (this.canStand(this.pos.x + Math.sin(a) * 1.3, this.pos.z + Math.cos(a) * 1.3, this.pos.y + 0.1) === null) continue;
        if (this.stepToward(this.pos.x + Math.sin(a) * 4, this.pos.z + Math.cos(a) * 4, pace, dt)) { this.bearing = a; went = true; break; }
      }
      // Far enough off, it stops, and it lives there now; but not for ever: a long way from home it turns back
      if (this.timer > 3 && (distP > ear * 2.2 || this.timer > 14)) { this.state = 'idle'; this.timer = 0; if (Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) > def.leash) this.bearing += Math.PI; }
      return went ? pace : 0;
    }
    if (near) {
      this.wary += dt * (distP < ear * 0.5 ? 2.4 : 1);
      this.yaw = Math.atan2(ctx.player.x - this.pos.x, ctx.player.z - this.pos.z);
      if (this.wary > 0.9) this.startle(ctx.player);
      return 0;
    }
    this.wary = Math.max(0, this.wary - dt * 0.5);
    if (this.state === 'idle' && this.timer > 5 + (this.id % 5) * 1.3) {
      const a = Math.random() * Math.PI * 2, r = 3 + Math.random() * 8, c = Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) > 26 ? this.home : this.pos;
      this.wanderTarget.set(c.x + Math.cos(a) * r, 0, c.z + Math.sin(a) * r); this.state = 'wander'; this.timer = 0;
    }
    if (this.state !== 'wander') return 0;
    const moved = this.stepToward(this.wanderTarget.x, this.wanderTarget.z, def.speed * 0.2, dt);
    if (!moved || this.timer > 7) { this.state = 'idle'; this.timer = 0; }
    return moved ? def.speed * 0.2 : 0;
  }

  update(dt: number, ctx: EnemyContext): void {
    this.justDied = false;
    if (this.slowLeft > 0) this.slowLeft -= dt * (ctx.slowFade ?? 1);
    if (this.weakLeft > 0) this.weakLeft -= dt;
    if (ctx.level) this.scaleTo(ctx.level);
    this.timer += dt;
    this.cooldown -= dt;
    // Called up: it goes when its time is up, or when whoever called it falls
    if (this.master && this.state !== 'dead' && ((this.lifeLeft -= dt) <= 0 || !this.master.alive)) { this.vanish(99999); return; }
    if (this.aloft && this.alive) {
      this.telegraph.visible = false; if (this.state !== 'chase') { this.state = 'chase'; this.timer = 0; }
      this.wing += dt; this.model.setAnim('idle'); this.model.update(dt, 0);
      const M = this.model as CreatureModel, up = Math.sin(this.wing * (this.aloft === 2 ? 6 : 3.4));
      for (const w of M.segs ?? []) { const sd = w.userData.sd as number; w.rotation.set(0, sd * 0.2, sd * (0.42 + up * 0.55)); }
      for (const l of M.legs ?? []) l.rotation.x = this.aloft === 2 ? -0.5 : 1.1;
      this.syncModel(); return;
    }
    if (this.swims) { this.updateSwimmer(dt, ctx); return; }
    if (this.def.anchored) {
      // On its post: it rocks when struck, and a few seconds' peace makes it whole
      // (and the first time its ground is there, it stands on it: it was set down before the land was)
      if (!this.planted && this.world.isLoaded(this.pos.x, this.pos.z)) { const y = this.world.groundBelow(this.pos.x, 140, this.pos.z, true); if (y > 0) { this.pos.y = this.home.y = y; this.planted = true; } }
      this.calm += dt;
      if (this.hp < this.def.hp && this.calm > 6) this.hp = this.def.hp;
      this.model.update(dt, 0);
      this.syncModel();
      return;
    }
    const def = this.def;
    const toPlayer = new THREE.Vector3().subVectors(ctx.player, this.pos);
    const distP = Math.hypot(toPlayer.x, toPlayer.z);
    const distHome = Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z);
    let moveSpeed = 0;

    // Knockback and gravity
    if (this.knock.lengthSq() > 0.001) {
      const kx = this.knock.x * dt, kz = this.knock.z * dt;
      const fy = this.canStand(this.pos.x + kx, this.pos.z + kz, this.pos.y + 0.1);
      if (fy !== null) { this.pos.x += kx; this.pos.z += kz; }
      this.knock.multiplyScalar(Math.exp(-dt * 8));
    }
    const ground = this.world.groundBelow(this.pos.x, this.pos.y + 0.6, this.pos.z, !this.swims);
    if (this.pos.y > ground + 0.01) {
      this.vy -= 25 * dt;
      this.pos.y = Math.max(ground, this.pos.y + this.vy * dt);
    } else {
      this.vy = 0;
      this.pos.y = ground;
    }

    // Stunned: stands dazed, any wind-up lost
    this.tickControl(dt);
    // Holding still for its own big move: it faces where it means to strike and gathers itself
    if (this.hold > 0 && this.state !== 'dead') {
      this.hold -= dt;
      this.telegraph.visible = false;
      if (this.state === 'windup' || this.state === 'attack') { this.state = 'chase'; this.dropSpecial(); this.cooldown = Math.max(this.cooldown, 0.4); }
      this.yaw = this.holdYaw;
      this.model.setAnim(this.warded ? 'idle' : 'windup');
      this.model.update(dt, 0);
      this.syncModel();
      return;
    }
    if (this.stun > 0 && this.state !== 'dead') {
      this.stun -= dt;
      this.telegraph.visible = false;
      if (this.state === 'windup' || this.state === 'attack') { this.state = 'chase'; this.dropSpecial(); this.cooldown = Math.max(this.cooldown, 0.6); }
      this.model.setAnim('hit');
      this.model.update(dt, 0);
      this.syncModel();
      return;
    }
    if (def.game && this.state !== 'dead') {
      // (a trophy beast that's badly hurt turns and fights, and from then on it's like any other foe)
      if (def.game.bay && !this.atBay && this.hp < def.hp * 0.55) { this.atBay = true; this.state = 'chase'; this.timer = 0; ctx.sound('growl', this.pos); }
      if (!this.atBay) {
        const v = this.updateGame(dt, ctx, distP), still = this.state as EnemyState;
        this.model.setAnim(v > 0.1 ? (v > def.speed * 0.4 ? 'run' : 'walk') : this.wary > 0 || still !== 'idle' || this.timer < 1.2 ? 'idle' : 'graze');
        this.model.update(dt, v);
        this.syncModel();
        return;
      }
    }
    // (game lies where it fell until it's skinned, or two minutes have gone by)
    if (def.game && this.state === 'dead' && !this.skinned && def.respawn - this.respawnIn < 120) { this.respawnIn -= dt; this.timer = Math.min(this.timer, 2.4); this.model.update(dt, 0); this.syncModel(); this.model.root.visible = true; return; }
    switch (this.state) {
      case 'dead':
        this.respawnIn -= dt;
        if (this.timer > 2.5) this.model.root.position.y -= dt * 0.6;
        if (this.respawnIn <= 0) {
          this.hp = def.hp;
          this.pos.copy(this.home);
          this.state = 'idle';
          this.model.setAnim('idle');
          this.timer = 0;
          this.enraged = false;
          this.attacks = 0;
          this.bolted = this.atBay = this.skinned = false;
          this.resetFight();
        }
        this.model.update(dt, 0);
        if (this.timer <= 2.5) this.syncModel();
        this.model.root.visible = this.respawnIn > 0 ? this.timer < 5 : true;
        return;
      case 'idle':
      case 'wander': {
        if (ctx.playerAlive && distP < def.aggro * (ctx.eyes ?? 1) && Math.abs(toPlayer.y) < 4) {
          this.state = 'chase';
          ctx.sound(voiceOf(def.model ?? def.type, 'aggro'), this.pos);
          break;
        }
        if (this.state === 'idle' && this.timer > 2 + Math.random() * 4) {
          const a = Math.random() * Math.PI * 2, r = 2 + Math.random() * 5;
          this.wanderTarget.set(this.home.x + Math.cos(a) * r, 0, this.home.z + Math.sin(a) * r);
          this.state = 'wander';
          this.timer = 0;
        }
        if (this.state === 'wander') {
          const moved = this.stepToward(this.wanderTarget.x, this.wanderTarget.z, def.speed * 0.35, dt);
          moveSpeed = moved ? def.speed * 0.35 : 0;
          if (!moved || this.timer > 6) { this.state = 'idle'; this.timer = 0; }
        }
        break;
      }
      case 'chase': {
        if (!ctx.playerAlive || distHome > def.leash) { this.state = 'return'; break; }
        // A heal, a call, a boss's phase come before another blow
        if (this.startSpecial(ctx)) break;
        if (distP <= def.range * (def.attack === 'charge' ? 0.9 : 0.85) && this.cooldown <= 0) {
          this.state = 'windup';
          this.timer = 0;
          // A boss's every fourth attack is its signature: a wide circle round it, slow to come
          this.attacks++;
          this.signature = this.isBoss && this.attacks % SIGNATURE.every === 0;
          this.teleOutline.visible = this.teleFill.visible = !this.signature;
          this.teleOutline.material = this.signature ? telegraphMat : interruptMat;
          this.bigRing.visible = this.bigFill.visible = this.signature;
          (this.bigRing.material as THREE.MeshBasicMaterial).color.set('#ffb0a0');
          if (this.signature) { this.bigRing.scale.setScalar(this.signatureRadius); ctx.sound('growl', this.pos); }
          if (this.boltMesh && !this.signature) { this.boltMesh.visible = true; this.boltMesh.scale.setScalar(0.01); }
          this.attackOrigin.copy(def.attack === 'throw' && !this.signature ? ctx.player : this.pos);
          this.attackDir.set(toPlayer.x, 0, toPlayer.z).normalize();
          this.yaw = Math.atan2(this.attackDir.x, this.attackDir.z);
          this.telegraph.visible = true;
          this.model.setAnim('windup');
          break;
        }
        // A thrower or a caster stands off at about half its reach; the rest come in close
        const keep = def.attack === 'throw' || def.attack === 'cast' ? def.range * 0.5 : def.range * 0.6;
        const pace = def.speed * (this.enraged ? 1.15 : 1) * (this.slowLeft > 0 ? 0.67 : 1);
        const yaw0 = this.yaw;
        if (distP > keep) {
          const moved = this.stepToward(ctx.player.x, ctx.player.z, pace, dt);
          moveSpeed = moved ? pace : 0;
        } else this.yaw = Math.atan2(toPlayer.x, toPlayer.z);
        if (def.role === 'guard') {
          // A shield turns slowly: a quick foot gets round it
          const d = Math.atan2(Math.sin(this.yaw - yaw0), Math.cos(this.yaw - yaw0));
          this.yaw = yaw0 + Math.sign(d) * Math.min(Math.abs(d), FOE_RULES.guard.turn * dt);
        }
        break;
      }
      case 'windup': {
        const k = Math.min(1, this.timer / this.windupTime);
        // Gathering a heal, a call, a boss's mend or storm: it stands and fills its ring
        if (this.special) {
          const r = this.special.kind === 'storm' ? this.stormRadius : this.special.kind === 'bossmend' ? 2.6 : 1.4;
          this.bigFill.scale.setScalar(Math.max(0.01, k) * r);
          this.fillMat.opacity = k > 0.82 && this.special.kind === 'storm' ? 0.6 : 0.3 + k * 0.2;
          if (this.special.kind === 'storm' && k > 0.82) this.fillMat.color.copy(FILL_NOW);
          if (this.timer >= this.special.secs) {
            this.finishSpecial(ctx, distP, toPlayer.y);
            this.state = 'recover';
            this.timer = 0;
            this.telegraph.visible = false;
            this.cooldown = Math.max(this.cooldown, 0.8);
            this.model.setAnim('attack');
          }
          break;
        }
        // A caster's bolt grows in its hand
        if (this.boltMesh?.visible) { this.boltMesh.scale.setScalar(Math.max(0.01, k)); this.boltMesh.position.set(Math.sin(this.yaw) * 0.5, 1.4, Math.cos(this.yaw) * 0.5); this.yaw = Math.atan2(toPlayer.x, toPlayer.z); }
        if (def.attack !== 'slam') {
          // Lunges track the player a little during windup; charges lock direction.
          if (def.attack === 'lunge' && k < 0.6) {
            this.attackDir.set(toPlayer.x, 0, toPlayer.z).normalize();
            this.yaw = Math.atan2(this.attackDir.x, this.attackDir.z);
          }
        }
        this.teleFill.scale.setScalar(Math.max(0.01, k));
        if (def.attack !== 'slam' && def.attack !== 'throw' && def.attack !== 'cast') this.teleFill.scale.set(1, 1, Math.max(0.01, k));
        if (def.attack === 'throw') this.yaw = Math.atan2(this.attackOrigin.x - this.pos.x, this.attackOrigin.z - this.pos.z);
        this.bigFill.scale.setScalar(Math.max(0.01, k) * this.signatureRadius);
        // The fill reddens and thickens as it comes, and flashes pale in the last moment: that's the cue to roll
        if (k > 0.82) { this.fillMat.color.copy(FILL_NOW); this.fillMat.opacity = 0.6; }
        else { this.fillMat.color.copy(FILL_FROM).lerp(FILL_TO, k); this.fillMat.opacity = 0.28 + k * 0.22; }
        if (this.timer >= this.windupTime) {
          this.state = 'attack';
          this.timer = 0;
          this.hitDone = false;
          if (def.attack !== 'throw' || this.signature) this.attackOrigin.copy(this.pos);
          else if (this.shotMesh) { this.shotFrom.copy(this.pos).sub(this.attackOrigin).setY(this.pos.y - this.attackOrigin.y + 1.4); this.shotMesh.visible = true; }
          // The bolt leaves the hand: only it is left to see
          if (def.attack === 'cast' && !this.signature) this.teleOutline.visible = this.teleFill.visible = false;
          this.model.setAnim('attack');
          ctx.sound(def.attack === 'cast' ? 'cast' : voiceOf(def.model ?? def.type, 'attack'), this.pos);
        }
        break;
      }
      case 'attack': {
        const dur = this.signature ? 0.5 : def.attack === 'charge' ? def.range / 13 : def.attack === 'lunge' ? 0.26 : def.attack === 'throw' ? 0.6 : def.attack === 'cast' ? FOE_RULES.bolt.flight + 0.1 : 0.45;
        // The bolt in flight: from the hand to wherever you are now
        if (this.boltMesh?.visible && !this.signature) {
          const t = Math.min(1, this.timer / FOE_RULES.bolt.flight);
          const tx = ctx.player.x - this.attackOrigin.x, ty = ctx.player.y + 1 - this.attackOrigin.y, tz = ctx.player.z - this.attackOrigin.z;
          const fx = Math.sin(this.yaw) * 0.5, fz = Math.cos(this.yaw) * 0.5;
          this.boltMesh.scale.setScalar(1);
          this.boltMesh.position.set(fx + (tx - fx) * t, 1.4 + (ty - 1.4) * t, fz + (tz - fz) * t);
          if (t >= 1 && !this.hitDone) {
            this.hitDone = true;
            this.boltMesh.visible = false;
            if (ctx.playerAlive && !ctx.playerInvulnerable && distP < def.range * 1.6) ctx.hitPlayer(def.damage, this);
            ctx.sound('squelch', ctx.player);
          }
        }
        // The shot in flight: an arc from the hand down into the circle
        if (this.shotMesh?.visible) {
          const t = Math.min(1, this.timer / 0.5);
          this.shotMesh.position.copy(this.shotFrom).multiplyScalar(1 - t).setY(this.shotFrom.y * (1 - t) + Math.sin(t * Math.PI) * 2.2);
          if (t >= 1) this.shotMesh.visible = false;
        }
        if (this.signature) {
          if (!this.hitDone && this.timer > 0.2) {
            this.hitDone = true;
            if (ctx.playerAlive && !ctx.playerInvulnerable && distP < this.signatureRadius && Math.abs(toPlayer.y) < 2.5) ctx.hitPlayer(def.damage * SIGNATURE.damage, this);
            ctx.splash?.(this.pos, this.signatureRadius, def.damage * SIGNATURE.damage, this);
            ctx.sound('squelch', this.pos);
          }
        } else if (def.attack === 'charge' || def.attack === 'lunge') {
          const speed = def.attack === 'charge' ? 13 : (def.range * 0.95) / 0.26;
          this.stepToward(this.pos.x + this.attackDir.x, this.pos.z + this.attackDir.z, speed, dt);
          moveSpeed = speed;
          // Hit test against the strip swept so far
          if (!this.hitDone && ctx.playerAlive && !ctx.playerInvulnerable) {
            const rel = new THREE.Vector3().subVectors(ctx.player, this.attackOrigin);
            const along = rel.x * this.attackDir.x + rel.z * this.attackDir.z;
            const side = Math.abs(rel.x * this.attackDir.z - rel.z * this.attackDir.x);
            const reach = Math.hypot(this.pos.x - this.attackOrigin.x, this.pos.z - this.attackOrigin.z) + 0.9;
            if (along > -0.3 && along < reach && side < 1.0 && Math.abs(rel.y) < 2) {
              this.hitDone = true;
              ctx.hitPlayer(def.damage, this);
            }
          }
        } else if (def.attack === 'throw') {
          // It lands in the circle, wherever you are now
          if (!this.hitDone && this.timer > 0.5) {
            this.hitDone = true;
            const r = def.blast ?? 1.8, o = this.attackOrigin;
            if (ctx.playerAlive && !ctx.playerInvulnerable && Math.hypot(ctx.player.x - o.x, ctx.player.z - o.z) < r && Math.abs(ctx.player.y - o.y) < 2) ctx.hitPlayer(def.damage, this);
            ctx.splash?.(o, r, def.damage, this);
            ctx.landed?.(o, r, this);
            ctx.sound('squelch', o);
          }
        } else if (def.attack !== 'cast' && !this.hitDone && this.timer > 0.4) {
          this.hitDone = true;
          if (ctx.playerAlive && !ctx.playerInvulnerable && distP < def.range && Math.abs(toPlayer.y) < 2) ctx.hitPlayer(def.damage, this);
          ctx.splash?.(this.pos, def.range, def.damage, this);
          ctx.sound('squelch', this.pos);
        }
        if (this.timer >= dur) {
          this.state = 'recover';
          this.timer = 0;
          this.cooldown = def.cooldown * (this.enraged ? 0.65 : 1) * (this.signature ? 1.4 : 1);
          this.telegraph.visible = false;
          this.signature = false;
          this.model.setAnim('idle');
        }
        break;
      }
      case 'recover':
        if (this.timer > 0.55) { this.state = 'chase'; this.timer = 0; }
        break;
      case 'return': {
        const moved = this.stepToward(this.home.x, this.home.z, def.speed * 0.8, dt);
        moveSpeed = moved ? def.speed * 0.8 : 0;
        this.hp = Math.min(def.hp, this.hp + def.hp * dt * 0.5);
        if (distHome < 1 || !moved) {
          if (!moved) this.pos.copy(this.home);
          this.state = 'idle';
          this.timer = 0;
          this.hp = def.hp;
          this.resetFight();
        }
        break;
      }
    }

    if (this.state === 'chase' || this.state === 'wander' || this.state === 'return') this.model.setAnim(moveSpeed > 0.1 ? (moveSpeed > def.speed * 0.6 ? 'run' : 'walk') : 'idle');
    else if (this.state === 'idle') this.model.setAnim('idle');
    if (this.model.anim === 'hit' && this.model.animTime > 0.25) this.model.setAnim('idle');
    this.model.update(dt, moveSpeed);
    this.syncModel();
  }

  private syncModel(): void {
    this.model.root.position.copy(this.pos);
    if (this.breach > 0.01) this.model.root.position.y += this.breach;
    this.model.root.rotation.y = this.yaw;
    if (this.swims) this.model.root.rotation.x = this.state === 'dead' ? 0 : -this.pitch;
    // The hit punch: wide and low for a moment, then back
    if (this.punch > 0.001) {
      this.punch *= 0.82;
      this.model.root.scale.set(1 + this.punch, 1 - this.punch * 0.7, 1 + this.punch);
    } else if (this.model.root.scale.x !== 1) this.model.root.scale.setScalar(1);
    if (this.telegraph.visible) {
      this.telegraph.position.set(this.attackOrigin.x, this.attackOrigin.y + 0.06, this.attackOrigin.z);
      this.telegraph.rotation.y = this.def.attack === 'slam' || this.def.attack === 'throw' || this.def.attack === 'cast' || this.special ? 0 : Math.atan2(this.attackDir.x, this.attackDir.z) + Math.PI;
      if (this.state === 'windup' && (this.def.attack === 'slam' || this.def.attack === 'cast' || this.signature || this.special)) this.telegraph.position.copy(this.pos).setY(this.pos.y + 0.06);
      if (this.signature) this.telegraph.rotation.y = 0;
      // In the water the warning hangs at the creature's own depth, tilted along the line of its rush
      if (this.swims) {
        this.telegraph.position.copy(this.state === 'windup' ? this.pos : this.attackOrigin).setY(this.def.strands ? SEA + 1.08 : (this.state === 'windup' ? this.pos.y : this.attackOrigin.y) + this.swimH * 0.5);
        const D = this.attackDir3;
        this.telegraph.rotation.x = this.def.attack === 'slam' ? 0 : Math.atan2(D.y, Math.hypot(D.x, D.z));
      }
    }
  }
}
