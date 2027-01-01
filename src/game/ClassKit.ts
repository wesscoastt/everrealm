import { softLight } from './FirstPerson';
import * as THREE from 'three';
import { CreatureModel } from '../entities/creatures';
import { CALLINGS, CallingDef, CallingId, chosenUtilities, elitesOf, SECOND_SKILLS, SkillDef, SPARK, TUNE, WEAPON_SKILLS, type WeaponKit } from '../data/classes';
import { tuned, type Tune } from '../data/talents';
import { lineSkill, type Fx, type LineSkill } from '../data/skillLines';
import { LIT_SECS, MOMENT, type Cue, type Proc } from '../data/rhythm';

/** The calling's numbers with the player's talents applied (data/talents.ts); one kit, one player. */
let T: Tune = TUNE;
import type { Enemy } from '../entities/Enemy';
import { CALLING_ELEMENT, ELEMENTS } from '../data/elements';
import type { Particles } from '../systems/Particles';
import { Ally } from '../entities/Ally';
import type { Henchman } from '../data/dungeons';
import type { VoxelWorld } from '../world/VoxelWorld';

// The calling in play: its three skills, its mechanic, and the effects they leave in the world
// (shields, bleeds, burning rings, bolts and arrows in flight, a star on its way down). The game
// asks it to change what the player deals and takes, and draws its gauge.

/**
 * Someone on your side, for the Mender's heals and wards: you, a henchman, a groupmate near you. A
 * groupmate's heal or ward goes to them by the realm (game/Game.ts friends).
 */
export interface Friend { name: string; pos: THREE.Vector3; hp: number; max: number; me?: boolean; heal(n: number): void; ward(n: number, secs: number): void }

export interface KitHost {
  scene: THREE.Scene;
  particles: Particles;
  player(): THREE.Vector3;
  yaw(): number;
  enemies(): Enemy[];
  /** The target in reach (the current one, or the nearest), turning to face it. */
  faceTarget(range: number): Enemy | null;
  setTarget(e: Enemy): void;
  /** Base damage of an ordinary swing at this level and with this weapon (before the roll and crits). */
  power(): number;
  /** Deal damage (rolls ±10% and crits, shows it, gives experience, handles a kill). Returns what was dealt. */
  hit(e: Enemy, dmg: number, opts?: { crit?: boolean; quiet?: boolean; label?: string }): number;
  heal(n: number): void;
  maxHp(): number;
  /** Where a spell or an arrow leaves from: the staff's head, the bow, the hand. False: from the body. */
  muzzle?(out: THREE.Vector3): boolean;
  anim(state: 'attack' | 'cleave' | 'heal' | 'shoot' | 'cast' | 'stomp' | 'dash' | 'throw' | 'whistle' | 'crouch'): void;
  /** A bow in hand (the Pathfinder's arrows are loosed from it). */
  bow?(): boolean;
  sfx(name: 'swing' | 'hitHeavy' | 'heal' | 'bell' | 'splash' | 'growl'): void;
  /** The school of what's being loosed now (data/skillSchools.ts), and the sound of it landing somewhere. */
  school?(): string;
  struck?(school: string, at: THREE.Vector3, big: boolean): void;
  /** Move the player to a point over a short time (a leap or a step). */
  moveTo(x: number, z: number, secs: number, y?: number): void;
  /** A clear, level-enough way to the target for a leap or a step (says why not, if not). */
  canReach(e: Enemy): boolean;
  inCombat(): void;
  /** The Tolley set's shorter sustain cooldown. */
  sustainScale(): number;
  /** A skill of the realm's lines coming round sooner (data/linePassives.ts). */
  recharge?(id: string): number;
  /** How much faster the skills recharge (light armour). */
  skillHaste(): number;
  /** The ground point a ground-aimed skill lands on: under the cursor (or on the target, on a touch screen), at most range away. */
  aim(range: number): THREE.Vector3;
  /** Spring this far along dir (stopping short of walls and drops); false if there's no room. */
  dash(dir: THREE.Vector3, dist: number): boolean;
  /** A straight, open way from you to a ground point (no wall between, not up a cliff). */
  clear(at: THREE.Vector3): boolean;
  /** You and everyone on your side near you (you first). */
  friends(): Friend[];
  /** Take off your newest harms (data/effects.ts); how many came off. */
  cleanse?(n: number): number;
  /** Your health now, your level, and the world (a Gravecaller's raised dead walk in it). */
  hp(): number;
  level(): number;
  voxels(): VoxelWorld;
  /** A skill went off: it counts towards its rank (data/skillpoints.ts). */
  used?(id: string): void;
  /** Your target, if you have one (it isn't faced or changed by asking). */
  target?(): Enemy | null;
  /** Stamina and magicka back. */
  restore?(stamina: number, magicka: number): void;
  /** Whether a skill's been learned: one that hasn't never lights up. */
  knows?(id: string): boolean;
  /** The calling's moment, or a talent's (data/rhythm.ts): the words over your head, and its sound. lit: a key's just lit up. */
  moment?(name: string, color: string, lit: boolean): void;
}

/** A body of yours foes can turn on: a raised one, the hound. */
export interface Body { pos: THREE.Vector3; down: boolean; hurt(dmg: number): boolean }

interface Flying { label?: string; mesh: THREE.Object3D; to: Enemy; speed: number; dmg: number; burst?: number; stun?: number; chill?: boolean; lance?: boolean; crit?: boolean; bounce?: number; wither?: boolean; moment?: boolean }
interface Pending { at: THREE.Vector3; t: number; ring: THREE.Mesh; r: number; dmg: number; stun?: number }
interface Dot { e: Enemy; perSec: number; left: number; tick: number }
/** Ground that hurts for a while (a ring of fire, a rain of arrows, cinders), or a snare waiting for a foot. */
interface Zone { at: THREE.Vector3; r: number; left: number; tick: number; dmg: number; ring: THREE.Mesh; snare?: { stun: number }; chill?: boolean; fire?: boolean; mark?: boolean; slow?: number }
interface Cut { e: Enemy; t: number; dmg: number }

/** The body a Gravecaller raises: grave-dirt and old bone, an old blade still in its hand. */
export const THRALL: Henchman = {
  id: 'thrall', name: 'The Fallen', title: '', role: 'damage', held: 'sword',
  // Bare bone in the rags of what they were buried in
  look: { skin: '#e2dbc4', hair: '#e2dbc4', hairStyle: 3, eyes: '#a8f070', tunic: '#3a3a30', trim: '#5a5a48', trousers: '#d8d0b8', boots: '#c8c0a8', build: 0.8, age: 0.95, bones: true },
  barks: { pull: [], low: [], kill: [], down: '', up: '' },
};

/** An icicle, point down. */
const ICE_GEO = new THREE.ConeGeometry(0.07, 0.52, 5).rotateX(Math.PI);
const ICE_FLY = new THREE.ConeGeometry(0.08, 0.6, 5).rotateX(Math.PI / 2);
const TO = new THREE.Vector3();
const RING_GEO = new THREE.RingGeometry(0.85, 1, 40).rotateX(-Math.PI / 2);
const HEART_GEO = new THREE.BoxGeometry(0.15, 0.15, 0.15), SHELL_GEO = new THREE.OctahedronGeometry(0.21, 0);
/** A bolt of magic: a white-hot heart, a shell of its colour turning round it, and a soft glow (its colour kept for the sparks it sheds and strikes). */
function boltMesh(color: string): THREE.Group {
  const g = new THREE.Group();
  const heart = new THREE.Mesh(HEART_GEO, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.75) }));
  heart.rotation.set(0.6, 0.6, 0);
  const shell = new THREE.Mesh(SHELL_GEO, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  shell.scale.z = 1.7;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softLight(), color, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.scale.setScalar(1.15);
  g.add(heart, shell, glow);
  g.userData.color = color;
  return g;
}
const ARROW_GEO = new THREE.BoxGeometry(0.06, 0.06, 0.7);

export class ClassKit {
  calling: CallingDef = CALLINGS[0];
  /** The bar: the heal, three utilities, the elite (keys 4 to 8). */
  bar: SkillDef[] = [CALLINGS[0].skills[0], ...chosenUtilities(CALLINGS[0], null), CALLINGS[0].skills[2]];
  readonly cds = [0, 0, 0, 0, 0];
  /** The weapon skill (key 3): the line of the weapon in hand, and its cooldown. */
  weapon: WeaponKit = 'balanced';
  wcd = 0;
  private clock = 0;
  // Mechanics
  private resolve = 0; private resolveAt = 0;
  private fury = 0;
  private kindling = 0;
  private marks = new Map<Enemy, number>();
  /** The Wizard's Chill on each foe, and when it fades. */
  private chill = new Map<Enemy, { n: number; until: number }>();
  private evadeUntil = 0;
  /** The Mender's Grace, and Sanctuary (where it stands, until when, its burn) and the Restorations ticking on each friend. */
  private grace = 0;
  private sanct: { at: THREE.Vector3; until: number; tick: number; burn: number } | null = null;
  private hots: { f: Friend; per: number; left: number; tick: number }[] = [];
  /** The Gravecaller's Lifeblood (a share of your health), the Wither on each foe, and the raised dead. */
  private blood = 0;
  private wither = new Map<Enemy, { n: number; until: number; tick: number }>();
  private thralls: { body: Ally; left: number; swing: number }[] = [];
  /** Foes a raised one has struck lately, and which: they turn on it for a while (drawnTo). */
  private drawn = new Map<Enemy, { body: Body; until: number }>();
  /** The Pathfinder's hound: its body, health and timers, while it's out. */
  private hound: (Body & { model: CreatureModel; yaw: number; hp: number; max: number; left: number; bite: number }) | null = null;
  // Effects
  private shield = 0; private shieldUntil = 0;
  /** Whose the shield is: a Bulwark and an Ice Barrier each do something of their own when it breaks or runs out (talents). */
  private shieldKind: 'bulwark' | 'ice' | 'bone' | 'other' = 'other';
  /** Survivor: healing still to come from a Field Dressing, a share of health a second, until then. */
  private hot = 0; private hotUntil = 0; private hotTick = 0;
  private oathUntil = 0; private oathTick = 0;
  private redUntil = 0;
  private wardUntil = 0; private wardTick = 0;
  private stepStrike = 0;
  private holdUntil = 0;
  private rushUntil = 0;
  private riposteUntil = 0;
  private boltMult = 1;
  private zones: Zone[] = [];
  private cuts: Cut[] = [];
  private dots: Dot[] = [];
  private flying: Flying[] = [];
  private pending: Pending[] = [];
  private shieldMesh: THREE.Mesh;

  constructor(private host: KitHost) {
    this.shieldMesh = new THREE.Mesh(new THREE.SphereGeometry(1.05, 16, 12), new THREE.MeshBasicMaterial({ color: '#9fd8ff', transparent: true, opacity: 0.18, depthWrite: false }));
    this.shieldMesh.visible = false;
    host.scene.add(this.shieldMesh);
  }

  set(id: CallingId): void {
    const c = CALLINGS.find((x) => x.id === id) ?? CALLINGS[0];
    if (c === this.calling) return;
    this.calling = c;
    this.bar = [c.skills[0], ...chosenUtilities(c, null), c.skills[2]];
    this.cds.fill(0);
    // Nothing carries over from the old calling
    this.fury = this.kindling = this.resolve = this.shield = 0;
    this.openings = this.hiddenUntil = this.venom = 0; this.fromHiding = 1;
    this.storm = false;
    this.dismissHound();
    this.shieldUntil = this.oathUntil = this.redUntil = this.wardUntil = this.stepStrike = 0;
    this.holdUntil = this.rushUntil = this.riposteUntil = this.hotUntil = 0;
    this.lineDealtUntil = this.lineTakenUntil = this.lineHotUntil = 0;
    this.shieldKind = 'other';
    this.boltMult = 1;
    this.dots = [];
    this.marks.clear();
    this.chill.clear();
    this.evadeUntil = 0;
    this.grace = 0; this.sanct = null; this.hots = [];
    this.blood = 0; this.wither.clear(); this.dismissThralls();
    this.lit.clear(); this.procAt.clear(); this.frenzyUntil = this.wick = 0; this.stringAt = -99;
    this.meltIce();
  }

  // ---------------------------------------------------------------- Rhythm (data/rhythm.ts)
  /** Skills made ready: off their cooldown, free and with no cast, until then. */
  private lit = new Map<string, number>();
  private procAt = new Map<Proc, number>();
  /** The Reaver's Frenzy, until then; the Mender's wick; when a dodge last readied Volley. */
  private frenzyUntil = 0; private wick = 0; private stringAt = -99;
  /** The Wizard's icicles, turning in the air over its shoulders, and when the last was made. */
  private ice: THREE.Mesh[] = []; private iceAt = 0;

  isLit(id: string): boolean { return (this.lit.get(id) ?? 0) > this.clock; }
  /** Nothing to gather: it's lit, or it's a Siphon on something ripe. */
  quick(id: string): boolean { return this.isLit(id) || (id === 'siphon' && this.ripe(this.host.target?.() ?? null)); }
  /** Whether a foe's withered through (a Gravecaller's to harvest). */
  private ripe(e: Enemy | null): boolean { const w = e && e.alive ? this.wither.get(e) : null; return this.calling.id === 'gravecaller' && this.host.knows?.('siphon') !== false && !!w && w.until > this.clock && w.n >= 3; }
  /** Make a skill ready, if it's on the bar. Whether it was. */
  private light(id: string, name = '', secs = LIT_SECS): boolean {
    if (!this.bar.some((s) => s.id === id)) return false;
    const was = this.isLit(id);
    if (this.host.knows?.(id) === false) return false;
    this.lit.set(id, this.clock + secs);
    if (this.casting === id) this.relit = true;
    if (!was && name) this.host.moment?.(name, this.calling.mechanic.color, true);
    return true;
  }
  /** The calling's own payoff has come: said, and whatever the talents hang on it. */
  private moment(e: Enemy | null = null, say = true): void {
    const m = MOMENT[this.calling.id];
    if (m.light) this.light(m.light, say ? m.name : '');
    else if (say) this.host.moment?.(m.name, this.calling.mechanic.color, false);
    this.cue('moment', e);
  }
  /** Something a talent may be waiting for. */
  private cue(on: Cue, e: Enemy | null = null): void {
    const H = this.host;
    for (const p of T.procs) {
      if (p.on !== on || (p.icd && this.clock - (this.procAt.get(p) ?? -99) < p.icd)) continue;
      // (a skill to light that isn't on the bar: it waits, its time not spent)
      if (p.light && !this.light(p.light, p.name)) continue;
      this.procAt.set(p, this.clock);
      if (!p.light && p.name) H.moment?.(p.name, this.calling.mechanic.color, false);
      if (p.heal) H.heal(H.maxHp() * p.heal);
      if (p.shield) { const kind = this.shield > 0 && this.shieldUntil > this.clock ? this.shieldKind : 'other'; this.addShield(H.maxHp() * p.shield[0], p.shield[1]); this.shieldKind = kind; }
      if (p.stamina || p.magicka) H.restore?.(p.stamina ?? 0, p.magicka ?? 0);
      if (p.gauge) this.fillGauge(p.gauge);
      if (p.dealt && !(this.lineDealtUntil > this.clock && this.lineDealt > p.dealt[0])) { this.lineDealt = p.dealt[0]; this.lineDealtUntil = this.clock + p.dealt[1]; }
      if (p.cool) { const i = this.bar.findIndex((s) => s.id === p.cool![0]); if (i >= 0) this.cds[i] = Math.max(0, this.cds[i] - p.cool[1]); }
      if (p.ring && e) {
        const at = e.pos.clone();
        this.ring(at, p.ring[0], this.calling.mechanic.color, 0.4);
        H.particles.burst(at.clone().setY(at.y + 0.9), this.calling.mechanic.color, 18);
        for (const o of H.enemies()) if (o !== e && o.alive && o.pos.distanceTo(at) < p.ring[0]) H.hit(o, H.power() * p.ring[1], { quiet: true });
      }
    }
  }
  /** Points on the calling's own gauge. */
  private fillGauge(n: number): void {
    if (this.calling.id === 'reaver') this.fury = Math.min(100, this.fury + n);
    else if (this.calling.id === 'prowler') this.openings = Math.min(T.openings.max, this.openings + n);
    else if (this.calling.id === 'warden') { this.resolve = Math.min(T.resolve.max, this.resolve + n); this.resolveAt = this.clock; this.answerReady(); }
  }
  /** Resolve full: Shield Bash is the Answer. */
  private answerReady(): void { if (this.resolve >= T.resolve.max && !this.isLit('bash')) this.light('bash', MOMENT.warden.name); }

  /** What the game tells it: a blow blocked clean, a dodge in a fight, a foe brought down, the third blow of a chain, a critical hit. */
  perfectBlock(): void { if (this.calling.id === 'warden') this.fillGauge(T.answer.clean); this.cue('perfect'); }
  dodged(): void {
    if (this.calling.id === 'pathfinder' && this.clock - this.stringAt > T.string.every) { this.stringAt = this.clock; this.moment(); }
    this.cue('dodge');
  }
  killed(e: Enemy): void {
    if (this.calling.id === 'reaver' && !e.def.anchored) this.light('leap', 'Next!', T.frenzy.leap);
    this.cue('kill', e);
  }
  thirdBlow(): void { this.cue('third'); }

  /** Another icicle, up to what will hang there. */
  private addIce(): void {
    this.iceAt = this.clock;
    if (this.ice.length >= T.icicles.max) return;
    const m = new THREE.Mesh(ICE_GEO, new THREE.MeshBasicMaterial({ color: '#bfeaff', transparent: true, opacity: 0.9 }));
    m.scale.setScalar(0.01);
    this.ice.push(m); this.host.scene.add(m);
  }
  private meltIce(): void { for (const m of this.ice) this.host.scene.remove(m); this.ice = []; }
  /** They hang in a fan behind the head, turning slowly, points down. */
  private updateIce(dt: number): void {
    if (!this.ice.length) return;
    if (this.clock - this.iceAt > 20) { this.meltIce(); return; }
    const P = this.host.player(), yaw = this.host.yaw(), n = this.ice.length;
    this.ice.forEach((m, k) => {
      const a = (k - (n - 1) / 2) * 0.46, bob = Math.sin(this.clock * 2 + k * 1.3) * 0.05;
      const side = Math.sin(a) * 1.05, up = 1.55 + Math.cos(a) * 0.85 + bob, back = -0.42;
      TO.set(P.x + Math.cos(yaw) * side + Math.sin(yaw) * back, P.y + up, P.z - Math.sin(yaw) * side + Math.cos(yaw) * back);
      if (m.scale.x < 0.05) m.position.copy(TO); else m.position.lerp(TO, Math.min(1, dt * 14));
      m.scale.setScalar(Math.min(1, m.scale.x + dt * 4));
      m.rotation.set(0, yaw + this.clock * 0.8, 0); m.rotateZ(-a * 0.9);
    });
  }
  /** Something's frozen: every icicle goes at it, one after another. */
  private iceFall(e: Enemy): void {
    const pw = this.host.power(), n = this.ice.length;
    this.ice.forEach((m, k) => { m.scale.setScalar(1); m.geometry = ICE_FLY; m.lookAt(e.pos.x, e.pos.y + 1, e.pos.z); m.userData.ice = true; this.flying.push({ mesh: m, to: e, speed: 30, dmg: pw * T.icicles.dmg, burst: -0.05 - k * 0.07, label: 'Icicle' }); });
    this.ice = [];
    this.moment(e, n > 0);
  }

  /** Put these utilities on the bar (the calling's own, and one of a master's for an apprentice). */
  setUtilities(ids: unknown, ap: CallingDef | null = null, lines: SkillDef[] = []): void {
    const u = chosenUtilities(this.calling, ids, ap, lines);
    this.bar = [this.calling.skills[0], ...u, this.elite];
    if (this.storm) this.bar[1] = SPARK;
  }
  /** The Wizard under the storm (Change Element): Frost Bolt is Spark. */
  storm = false;
  /** The elite chosen for key 8 (CallingDef.elites), or the calling's own. */
  private eliteId = '';
  get elite(): SkillDef { return elitesOf(this.calling).find((s) => s.id === this.eliteId) ?? this.calling.skills[2]; }
  setElite(id: unknown): void {
    this.eliteId = typeof id === 'string' ? id : '';
    if (this.bar.length === 5) { this.bar[4] = this.elite; this.cds[4] = 0; }
  }

  /** The weapon skill for the weapon in hand. */
  get weaponSkill(): SkillDef { return WEAPON_SKILLS[this.weapon]; }
  /** Key 2's skill for the weapon in hand, or null where it's Cleave (swords and great blades). */
  get secondSkill(): SkillDef | null { return SECOND_SKILLS[this.weapon] ?? null; }
  /** Key 2's cooldown left. */
  w2cd = 0;

  // ---------------------------------------------------------------- What the game asks
  /** Change damage the player is about to deal to e. */
  /**
   * Send something on its way from where it's held: the staff's head, the string of a bow, the hand (KitHost.muzzle). It
   * waits a moment first, for the staff to come forward or the string to be let go, and leaves from there then.
   */
  private launch(m: THREE.Object3D): void {
    m.userData.school = this.host.school?.();
    m.userData.hold = 0.1; m.userData.size = m.scale.x; m.visible = false;
    this.muzzle(m.position);
    this.host.scene.add(m);
  }
  private muzzle(out: THREE.Vector3): THREE.Vector3 {
    const P = this.host.player();
    if (!this.host.muzzle?.(out)) out.set(P.x, P.y + 1.4, P.z);
    return out;
  }

  /** One arrow from a bow (a Strike with a bow in hand): it flies to the target and hits there. */
  loose(e: Enemy, dmg: number, crit: boolean): void {
    const P = this.host.player();
    const m = new THREE.Mesh(ARROW_GEO, new THREE.MeshBasicMaterial({ color: '#e8dcc0' }));
    this.launch(m);
    this.flying.push({ mesh: m, to: e, speed: 38, dmg, crit, burst: -0.12, label: 'arrow' });
  }

  /** The colour of the calling's own magic: its bolts, a caster's light attack. */
  get spellColor(): string { const el = CALLING_ELEMENT[this.calling.id]; return el ? ELEMENTS[el].color : '#ffd080'; }

  /** A caster's light attack (key 1 with a staff in hand): a small bolt of the calling's colour, flown to the target. */
  spellShot(e: Enemy, dmg: number, crit: boolean, label?: string): void {
    const P = this.host.player();
    const m = boltMesh(this.spellColor);
    m.scale.setScalar(crit ? 0.85 : 0.6);
    this.launch(m);
    this.flying.push({ mesh: m, to: e, speed: 30, dmg, crit, label });
  }

  outgoing(e: Enemy, dmg: number, quiet = false): number {
    let k = 1;
    if (this.calling.id === 'prowler' && !quiet) {
      let gain = 1;
      if (this.hiddenUntil > this.clock) { k *= this.fromHiding; this.hiddenUntil = 0; this.fromHiding = 1; gain = T.openings.back; }
      else if (e.stun > 0 || this.behind(e)) gain = T.openings.back;
      this.openings = Math.min(T.openings.max, this.openings + gain);
      if (this.venom > 0) { this.venom--; this.addDot(e, this.host.power() * T.poisonblade.dot, T.poisonblade.secs); }
    }
    if (this.redUntil > this.clock) k *= T.redhour.dealt;
    if (this.lineDealtUntil > this.clock) k *= this.lineDealt;
    if ((this.marks.get(e) ?? 0) > this.clock) k *= 1 + T.volley.markBonus;
    if (this.calling.id === 'warden') k *= 1 + this.resolve * T.resolve.dmg;
    return dmg * k;
  }

  /** A blow of the player's landed (any source): mechanics that feed on hits. */
  landed(quiet = false, crit = false, e: Enemy | null = null): void {
    if (crit && !quiet) this.cue('crit', e);
    if (this.calling.id === 'reaver') this.fury = Math.min(100, this.fury + T.fury.perHit * (this.redUntil > this.clock ? T.fury.red : 1));
    // Blood Up: blows give a little back
    if (!quiet && this.bloodUpUntil > this.clock) this.host.heal(this.host.maxHp() * T.bloodup.leech);
  }
  /** The Prowler's Openings, out of sight until then, how hard the first blow from hiding lands, and poisoned blows left. */
  private openings = 0; private hiddenUntil = 0; private fromHiding = 1; private venom = 0;
  /** Out of sight (a Prowler's Slip Away, Vanish or Ambush): blows don't find you. */
  hidden(): boolean { return this.hiddenUntil > this.clock; }
  /** Is the player behind this foe (more than a right angle off where it faces)? */
  private behind(e: Enemy): boolean {
    const P = this.host.player();
    let d = Math.abs(Math.atan2(P.x - e.pos.x, P.z - e.pos.z) - e.yaw) % (Math.PI * 2);
    if (d > Math.PI) d = Math.PI * 2 - d;
    return d > Math.PI / 2;
  }
  /** Blood Up's lifesteal, until then. */
  private bloodUpUntil = 0;

  /** Damage about to be taken: a Riposte turns it aside; Resolve, the Oath, Hold Fast, the Red Hour; then the shield soaks what it can. */
  incoming(dmg: number, from?: Enemy): number {
    // The Vigil: you don't fall below a fifth of your health while it lasts
    if (this.vigilUntil > this.clock) dmg = Math.min(dmg, Math.max(0, this.host.hp() - this.host.maxHp() * T.vigil.floor));
    // A Wizard's Blink: nothing touches you for a moment
    if (this.evadeUntil > this.clock) return 0;
    if (this.riposteUntil > this.clock) {
      this.riposteUntil = 0;
      const P = this.host.player();
      this.host.sfx('hitHeavy');
      this.host.particles.sparks(P.clone().setY(P.y + 1.2), 16, '#ffe8a0');
      if (from && from.alive) { this.host.setTarget(from); this.host.hit(from, this.host.power() * T.riposte.dmg, { crit: true }); }
      return 0;
    }
    let d = dmg;
    if (this.holdUntil > this.clock) d *= T.holdfast.taken;
    if (this.calling.id === 'warden') {
      d *= 1 - this.resolve * T.resolve.per;
      this.resolve = Math.min(T.resolve.max, this.resolve + 1);
      this.resolveAt = this.clock;
      this.answerReady();
      if (this.oathUntil > this.clock) d *= T.oath.taken;
    }
    if (this.redUntil > this.clock) d *= T.redhour.taken;
    if (this.lineTakenUntil > this.clock) d *= this.lineTaken;
    if (this.inSanctuary(this.host.player())) d *= T.sanctuary.taken;
    if (this.shield > 0 && this.shieldUntil > this.clock) {
      // Frostbite: the ice bites back
      if (this.shieldKind === 'ice' && from && Math.random() < T.icebarrier.bite) this.addChill(from);
      // Bone Ward: whatever strikes it withers
      if (this.shieldKind === 'bone' && from) this.addWither(from, 1);
      const soak = Math.min(this.shield, d);
      this.shield -= soak;
      d -= soak;
      this.host.particles.sparks(this.host.player().clone().setY(this.host.player().y + 1.2), 6, '#bfe4ff');
      if (this.shield <= 0) this.shieldBroken();
    }
    return d;
  }

  /** A shield broken by a blow: Unbroken's burst, or Shatter Shell's nova. */
  private shieldBroken(): void {
    const H = this.host, P = H.player();
    if (this.shieldKind === 'bulwark' && T.bulwark.burst > 0) {
      this.ring(P, 4, '#cfe6ff', 0.5);
      H.particles.burst(P.clone().setY(P.y + 1), '#cfe6ff', 30); H.sfx('hitHeavy');
      for (const e of H.enemies()) if (e.alive && e.pos.distanceTo(P) < 4) { H.hit(e, H.power() * T.bulwark.burst); e.stun = Math.max(e.stun, T.bulwark.burstStun); }
    }
    if (this.shieldKind === 'ice' && T.icebarrier.nova > 0) this.nova(P, H.power());
    this.shieldKind = 'other';
  }

  /** Frost Nova: cold bursting out of you. Whether anything was caught. */
  private nova(P: THREE.Vector3, pw: number): boolean {
    const H = this.host;
    H.anim('cleave'); H.sfx('hitHeavy');
    this.ring(P, T.frostnova.r, '#bfe4ff', 0.6);
    H.particles.burst(P.clone().setY(P.y + 0.6), '#dff6ff', 40);
    let any = false;
    for (const e of H.enemies()) if (e.alive && e.pos.distanceTo(P) < T.frostnova.r) { H.hit(e, pw * T.frostnova.dmg); e.stun = Math.max(e.stun, T.frostnova.freeze); any = true; }
    return any;
  }

  /** A skill's cooldown, with its talents. */
  private cdOf(s: SkillDef, i: number): number { return (i === 0 ? s.cd * this.host.sustainScale() : s.cd) * (T.cd[s.id] ?? 1) * (this.host.recharge?.(s.id) ?? 1); }

  /** Hold Fast: nothing knocks you back. */
  steady(): boolean { return this.holdUntil > this.clock || this.unbrokenUntil > this.clock; }
  /** The other elites' clocks: Unbroken's mending, Deadeye's sure hand, the Vigil's watch. */
  private unbrokenUntil = 0; private deadeyeUntil = 0; private vigilUntil = 0; private eliteTick = 0;
  /** Deadeye: every blow a critical hit, until then. */
  deadeye(): boolean { return this.deadeyeUntil > this.clock; }

  /** Blood Rush: how much faster you swing. */
  attackSpeed(): number { return (this.rushUntil > this.clock ? T.rush.speed : 1) * (this.frenzyUntil > this.clock ? T.frenzy.speed : 1); }
  /** A wound from outside the calling (a named piece's): it ticks with the calling's own. */
  addDot(e: Enemy, perSec: number, secs: number): void { this.dots.push({ e, perSec, left: secs, tick: 1 }); }
  /** A ward from outside the calling (a named piece's): it takes blows until it's spent or runs out. */
  addShield(amount: number, secs: number): void { this.shield = Math.max(this.shield, amount); this.shieldUntil = Math.max(this.shieldUntil, this.clock + secs); this.shieldKind = 'other'; }

  /** A Strike is about to land: Shadowstep's heavy blow. */
  strikeBonus(): { mult: number; crit: boolean } {
    if (this.stepStrike > this.clock) { this.stepStrike = 0; return { mult: T.shadowstep.mult, crit: true }; }
    return { mult: 1, crit: false };
  }

  /** The gauge under the action bar. */
  gauge(): { label: string; value: number; max: number; color: string; pips?: boolean; hot?: boolean } {
    const m = this.calling.mechanic;
    switch (this.calling.id) {
      case 'warden': return { label: this.isLit('bash') ? 'The Answer' : m.name, value: this.resolve, max: T.resolve.max, color: m.color, pips: true, hot: this.isLit('bash') };
      case 'reaver': if (this.frenzyUntil > this.clock) return { label: 'Frenzy', value: this.frenzyUntil - this.clock, max: T.frenzy.secs, color: m.color, hot: true };
        return { label: this.fury >= 100 ? 'Fury: full' : m.name, value: this.fury, max: 100, color: m.color };
      case 'ashcaller': return { label: this.isLit('bolt') ? 'Hot Hands' : m.name, value: this.isLit('bolt') ? T.bolt.every : this.kindling, max: T.bolt.every, color: m.color, pips: true, hot: this.isLit('bolt') };
      case 'gravecaller': if (this.ripe(this.host.target?.() ?? null)) return { label: 'Ripe: Siphon it', value: this.blood, max: T.lifeblood.max, color: '#b8d060', hot: true };
        return { label: `${m.name} ${Math.round(this.blood * 100)}%`, value: this.blood, max: T.lifeblood.max, color: m.color };
      case 'prowler': return { label: this.hidden() ? 'Hidden' : m.name, value: this.openings, max: T.openings.max, color: m.color, pips: true, hot: this.openings >= T.openings.max };
      case 'mender': return { label: this.isLit('mend') ? 'Bright Wick' : `${m.name} · wick ${this.wick}/${T.wick.every}`, value: this.grace, max: T.grace.max, color: m.color, pips: true, hot: this.grace >= T.grace.max || this.isLit('mend') };
      case 'wizard': {
        let n = 0;
        for (const [e, c] of this.chill) if (e.alive && c.until > this.clock) n = Math.max(n, c.n);
        return { label: this.storm ? 'Storm' : `Chill ${n}/${T.chill.max}`, value: this.ice.length, max: T.icicles.max, color: m.color, pips: true, hot: n === T.chill.max - 1 && this.ice.length > 1 };
      }
      default: {
        let left = 0;
        for (const [e, until] of this.marks) if (e.alive && until > this.clock) left = Math.max(left, until - this.clock);
        return { label: this.isLit('volley') ? 'On the String' : left > 0 ? `${m.name}: ${Math.ceil(left)}s` : m.name, value: left, max: T.volley.mark, color: m.color, hot: this.isLit('volley') };
      }
    }
  }

  /** Apply the talents learned for this calling. */
  setTalents(learned: string[], extra?: (t: Tune) => void): void { T = tuned(learned); extra?.(T); }

  slots(): { left: number; total: number; lit?: boolean }[] {
    return this.bar.map((s, i) => { const lit = this.isLit(s.id); return { left: lit ? 0 : this.cds[i], total: this.cdOf(s, i), lit: lit || (s.id === 'siphon' && this.cds[i] <= 0 && this.quick(s.id)) || (s.id === 'twist' && this.cds[i] <= 0 && this.openings >= 5) }; });
  }

  weaponSlot(): { left: number; total: number } { return { left: this.wcd, total: this.weaponSkill.cd }; }
  secondSlot(): { left: number; total: number } { return { left: this.w2cd, total: this.secondSkill?.cd ?? 6 }; }

  /** Key 2's skill, where the weapon has one. */
  useSecond(): boolean {
    const s = this.secondSkill;
    if (!s || this.w2cd > 0) return false;
    if (!this.cast(s.id, this.host.player(), this.host.power())) return false;
    this.host.used?.(s.id);
    this.w2cd = s.cd;
    this.host.inCombat();
    return true;
  }

  /** The weapon skill (key 3). */
  useWeapon(): boolean {
    if (this.wcd > 0) return false;
    const s = this.weaponSkill;
    if (!this.cast(s.id, this.host.player(), this.host.power())) return false;
    this.host.used?.(s.id);
    this.wcd = s.cd;
    this.host.inCombat();
    return true;
  }

  /** A spell with a cast time (data/combat.ts CAST_TIME): its cooldown runs from the start of the cast, so take the cast off. */
  shortenCd(i: number, secs: number): void { if (this.cds[i] !== undefined) this.cds[i] = Math.max(0, this.cds[i] - secs); }

  // ---------------------------------------------------------------- The skills
  /** Use bar slot i (0 the heal, 1 to 3 the utilities, 4 the elite). Returns false if it couldn't be used (cooling, no target). */
  use(i: number): boolean {
    const P = this.host.player();
    const s = this.bar[i];
    if (!s) return false;
    // (a skill that's lit goes whatever its cooldown says, and leaves the cooldown as it was)
    const lit = this.isLit(s.id);
    if (this.cds[i] > 0 && !lit) return false;
    const fury = this.calling.id === 'reaver' && this.fury >= 100 && s.id !== 'redhour' && s.id !== 'bloodup' ? T.fury.mult : 1;
    const pw = this.host.power() * fury;
    this.casting = s.id;
    const ok = this.cast(s.id, P, pw);
    this.casting = '';
    if (!ok) return false;
    this.host.used?.(s.id);
    if (fury > 1) { this.fury = 0; this.host.particles.burst(P.clone().setY(P.y + 1), '#ff5a3a', 20); this.frenzyUntil = this.clock + T.frenzy.secs; this.moment(); }
    if (lit) { if (!this.relit) this.lit.delete(s.id); } else this.cds[i] = this.cdOf(s, i);
    this.relit = false;
    this.cue(`use:${s.id}`);
    // Your calling's heal takes off the newest harm on you (data/effects.ts)
    if (i === 0) this.host.cleanse?.(1);
    if (i > 0) this.host.inCombat();
    return true;
  }

  /** The skill in hand lit itself again as it went off (it isn't put out after). */
  private relit = false; private casting = '';
  private cast(id: string, P: THREE.Vector3, pw: number): boolean {
    const H = this.host;
    switch (id) {
      // Warden
      case 'bulwark':
        this.shield = H.maxHp() * T.bulwark.shield; this.shieldUntil = this.clock + T.bulwark.secs; this.shieldKind = 'bulwark';
        H.anim('heal'); H.sfx('bell');
        return true;
      case 'bash': {
        const e = H.faceTarget(T.bash.range);
        if (!e) return false;
        // The Answer: every blow you've stood, given back in one sweep, to everything round you
        if (this.isLit('bash') && this.resolve >= T.answer.cost) {
          this.resolve -= T.answer.cost;
          H.anim('cleave'); H.sfx('hitHeavy');
          this.ring(P, T.answer.r + 1, '#cfe6ff', 0.5);
          H.particles.burst(P.clone().setY(P.y + 1), '#cfe6ff', 34);
          for (const o of H.enemies()) if (o.alive && (o === e || o.pos.distanceTo(P) < T.answer.r + 1)) { H.hit(o, pw * T.bash.dmg * T.answer.mult); o.stun = Math.max(o.stun, T.bash.stun); }
          this.cue('moment', e);
          return true;
        }
        H.anim('attack'); H.sfx('hitHeavy');
        H.hit(e, pw * T.bash.dmg);
        e.stun = Math.max(e.stun, T.bash.stun);
        // Toll Due: everything close to the target takes it too
        if (T.bash.cleave > 0) for (const o of H.enemies()) if (o !== e && o.alive && o.pos.distanceTo(e.pos) < T.bash.cleave) { H.hit(o, pw * T.bash.dmg); o.stun = Math.max(o.stun, T.bash.stun); }
        H.particles.sparks(e.pos.clone().setY(e.pos.y + 1), 14, '#cfe6ff');
        return true;
      }
      case 'oath':
        this.oathUntil = this.clock + T.oath.secs; this.oathTick = 0;
        this.ring(P, T.oath.r, '#7fb0e0', T.oath.secs);
        H.anim('cleave'); H.sfx('bell');
        return true;
      // Reaver
      case 'bleed': {
        const e = H.faceTarget(T.bleed.range);
        if (!e) return false;
        H.anim('attack'); H.sfx('swing');
        H.hit(e, pw * T.bleed.dmg);
        this.dots = this.dots.filter((d) => d.e !== e);
        this.dots.push({ e, perSec: pw * T.bleed.dot, left: T.bleed.secs, tick: 1 });
        H.heal(H.maxHp() * T.bleed.cutHeal);
        return true;
      }
      case 'leap': {
        const at = H.aim(T.leap.range);
        if (at.distanceTo(P) < 1.5 || Math.abs(at.y - P.y) > 4 || !H.clear(at)) return false;
        H.moveTo(at.x, at.z, 0.32, at.y);
        H.anim('cleave'); H.sfx('swing');
        this.pending.push({ at: at.clone(), t: 0.32, ring: this.ring(at, T.leap.r, '#e0583a', 0.32), r: T.leap.r, dmg: pw * T.leap.dmg, stun: T.leap.stun || undefined });
        return true;
      }
      case 'redhour':
        H.anim('stomp'); // (the skill's own move)
        this.redUntil = this.clock + T.redhour.secs;
        H.particles.burst(P.clone().setY(P.y + 1), '#c02a1a', 30); H.sfx('growl');
        return true;
      // Gravecaller
      case 'siphon': {
        const e = H.faceTarget(T.siphon.range);
        if (!e) return false;
        H.anim('heal'); H.sfx('growl');
        const w = this.wither.get(e), ripe = this.ripe(e);
        H.hit(e, pw * T.siphon.dmg * (ripe ? T.harvest.mult : 1));
        // The Harvest: the curse is drawn out of it, and gets into the nearest two
        if (ripe && w) {
          w.n -= T.harvest.eats; if (w.n <= 0) this.wither.delete(e);
          const next = H.enemies().filter((o) => o !== e && o.alive && o.pos.distanceTo(e.pos) < T.harvest.r).sort((a, b) => a.pos.distanceTo(e.pos) - b.pos.distanceTo(e.pos)).slice(0, T.harvest.spread);
          for (const o of next) { this.addWither(o, 2); H.particles.sparks(o.pos.clone().setY(o.pos.y + 1), 10, '#8aa040'); }
          H.particles.burst(e.pos.clone().setY(e.pos.y + 1.2), '#b8d060', 26);
          this.moment(e);
        }
        H.particles.burst(e.pos.clone().setY(e.pos.y + 1.2), '#a8303a', 20);
        H.particles.sparks(P.clone().setY(P.y + 1.2), 12, '#c84048');
        // Whatever heals past full goes into Lifeblood
        const want = H.maxHp() * T.siphon.heal, room = Math.max(0, H.maxHp() - H.hp());
        H.heal(want);
        if (want > room) this.addBlood((want - room) / H.maxHp() * T.lifeblood.siphon);
        return true;
      }
      case 'wither': {
        const e = H.faceTarget(T.wither.range);
        if (!e) return false;
        H.anim('attack');
        const m = boltMesh('#9ac060');
        this.launch(m);
        this.flying.push({ mesh: m, to: e, speed: 24, dmg: pw * T.wither.dmg, wither: true });
        return true;
      }
      case 'raise':
        this.dismissThralls();
        for (let k = 0; k < T.raise.n; k++) {
          const a = (k / T.raise.n) * Math.PI * 2 + H.yaw();
          const body = new Ally(THRALL, H.level(), H.voxels());
          body.place(P.x + Math.sin(a) * 1.6, P.y, P.z + Math.cos(a) * 1.6);
          body.yaw = H.yaw();
          H.scene.add(body.model.root);
          this.thralls.push({ body, left: T.raise.secs, swing: 0.6 + k * 0.4 });
          H.particles.dust(body.pos.clone().setY(body.pos.y + 0.3), 16);
        }
        this.ring(P, 2.5, '#9ac060', 0.8);
        H.anim('heal'); H.sfx('growl');
        return true;
      case 'boneward':
        this.shield = Math.max(this.shield, H.maxHp() * T.boneward.shield);
        this.shieldUntil = this.clock + T.boneward.secs;
        this.shieldKind = 'bone';
        H.particles.burst(P.clone().setY(P.y + 1), '#ece6d4', 24);
        H.anim('heal'); H.sfx('bell');
        return true;
      case 'gravegrip': {
        const e = H.faceTarget(T.gravegrip.range);
        if (!e) return false;
        H.anim('cleave'); H.sfx('hitHeavy');
        const at = e.pos.clone();
        this.ring(at, T.gravegrip.r, '#7a8a5a', 0.7);
        H.particles.dust(at.clone().setY(at.y + 0.3), 20);
        // Held fast: a stun, so a blow being wound up is lost
        for (const o of H.enemies()) if (o.alive && o.pos.distanceTo(at) < T.gravegrip.r) { H.hit(o, pw * T.gravegrip.dmg); o.stun = Math.max(o.stun, T.gravegrip.stun); }
        return true;
      }
      case 'graverot': {
        const e = H.faceTarget(T.graverot.range);
        if (!e) return false;
        H.anim('cleave'); H.sfx('growl');
        const at = e.pos.clone();
        this.ring(at, T.graverot.r, '#7a8a3a', 0.8);
        H.particles.burst(at.clone().setY(at.y + 0.8), '#8aa040', 30);
        let n = 0;
        for (const o of H.enemies()) if (o.alive && o.pos.distanceTo(at) < T.graverot.r) { H.hit(o, pw * T.graverot.dmg); this.addWither(o, T.graverot.stacks); n++; }
        if (n && T.graverot.heal > 0) H.heal(H.maxHp() * T.graverot.heal * n);
        return true;
      }
      // Mender
      case 'mend': {
        const full = this.grace >= T.grace.max;
        const fr = H.friends();
        // Full Grace: everyone near, twice over; otherwise you and the most hurt of the rest
        const who = full ? fr.filter((f) => f.pos.distanceTo(P) < T.grace.r) : [fr[0], this.mostHurt(T.mend.r, true)].filter((f): f is Friend => !!f);
        for (const f of who) this.mendFriend(f, T.mend.heal * (full ? T.grace.mult : 1) * (f.me ? T.mend.self : 1));
        this.grace = full ? 0 : Math.min(T.grace.max, this.grace + 2);
        if (full) {
          this.ring(P, T.grace.r, '#f8e8a8', 0.8); H.particles.burst(P.clone().setY(P.y + 1.2), '#fff0c0', 40);
          // (and the light's no kindness to what's fighting you)
          for (const e of H.enemies()) if (e.alive && e.pos.distanceTo(P) < T.wick.r) H.hit(e, pw * T.wick.burn);
        }
        H.anim('heal'); H.sfx('heal');
        return true;
      }
      case 'lanternlight': {
        const e = H.faceTarget(T.lanternlight.range);
        if (!e) return false;
        H.anim('attack');
        const m = boltMesh('#fff0b8');
        this.launch(m);
        this.flying.push({ mesh: m, to: e, speed: 28, dmg: pw * T.lanternlight.dmg, bounce: T.lanternlight.bounce, moment: ++this.wick >= T.wick.every });
        if (this.wick >= T.wick.every) this.wick = 0;
        // Its glow: the most hurt of you and yours, a little, and Grace
        const f = this.mostHurt(T.lanternlight.r, false);
        if (f && f.hp < f.max) this.mendFriend(f, T.lanternlight.heal);
        return true;
      }
      case 'sanctuary':
        this.sanct = { at: P.clone(), until: this.clock + T.sanctuary.secs, tick: 0, burn: pw * T.sanctuary.burn };
        this.ring(P, T.sanctuary.r, '#f8e090', T.sanctuary.secs);
        H.anim('heal'); H.sfx('bell');
        H.particles.burst(P.clone().setY(P.y + 0.4), '#fff0c0', 50);
        return true;
      case 'lampward':
        for (const f of H.friends()) if (f.pos.distanceTo(P) < T.lampward.r) {
          if (f.me) { this.shield = Math.max(this.shield, f.max * T.lampward.shield); this.shieldUntil = this.clock + T.lampward.secs; this.shieldKind = 'other'; }
          else f.ward(f.max * T.lampward.shield, T.lampward.secs);
          H.particles.sparks(f.pos.clone().setY(f.pos.y + 1.2), 10, '#f8e8a8');
        }
        H.anim('heal'); H.sfx('bell');
        return true;
      case 'rebuke': {
        H.anim('cleave'); H.sfx('hitHeavy');
        this.ring(P, T.rebuke.r, '#fff4c8', 0.5);
        H.particles.burst(P.clone().setY(P.y + 1), '#fff4c8', 36);
        let n = 0;
        for (const e of H.enemies()) if (e.alive && e.pos.distanceTo(P) < T.rebuke.r) { H.hit(e, pw * T.rebuke.dmg); e.stun = Math.max(e.stun, T.rebuke.stun); n++; }
        // Hard Mercy: every foe struck mends you and yours
        if (n && T.rebuke.heal > 0) for (const f of H.friends()) if (f.pos.distanceTo(P) < 10) this.mendFriend(f, T.rebuke.heal * n, false);
        return n > 0 || true;
      }
      case 'restore':
        for (const f of H.friends()) if (f.pos.distanceTo(P) < T.restore.r) this.hots.push({ f, per: f.max * T.restore.heal / T.restore.secs, left: T.restore.secs, tick: 1 });
        this.grace = Math.min(T.grace.max, this.grace + 1);
        H.anim('heal'); H.sfx('heal');
        return true;
      // Kindler
      case 'ward':
        this.wardUntil = this.clock + T.ward.secs; this.wardTick = 0;
        H.anim('heal'); H.sfx('heal');
        return true;
      case 'bolt': {
        const e = H.faceTarget(T.bolt.range);
        if (!e) return false;
        H.anim('attack');
        this.kindling++;
        const burst = this.kindling >= T.bolt.every;
        if (burst) this.kindling = 0;
        const k = this.boltMult;
        this.boltMult = 1;
        const m = boltMesh(burst ? '#ffd060' : k > 1 ? '#fff0a0' : '#ff8a3a');
        if (burst || k > 1) m.scale.setScalar(1.6);
        this.launch(m);
        this.flying.push({ mesh: m, to: e, speed: 26, dmg: pw * T.bolt.dmg * k, burst: burst ? pw * T.bolt.burst : undefined, moment: burst });
        return true;
      }
      case 'starfall': {
        const at = H.aim(T.starfall.range);
        H.anim('heal'); H.sfx('bell');
        this.pending.push({ at, t: T.starfall.delay, ring: this.ring(at, T.starfall.r, '#ffd27a', T.starfall.delay), r: T.starfall.r, dmg: pw * T.starfall.dmg });
        // Two Stars: another behind it
        if (T.starfall.twice > 0) this.pending.push({ at: at.clone(), t: T.starfall.delay + 0.7, ring: this.ring(at, T.starfall.r, '#ffe8b0', T.starfall.delay + 0.7), r: T.starfall.r, dmg: pw * T.starfall.dmg * T.starfall.twice });
        return true;
      }
      // Wizard
      case 'icebarrier':
        this.shield = H.maxHp() * T.icebarrier.shield; this.shieldUntil = this.clock + T.icebarrier.secs; this.shieldKind = 'ice';
        H.anim('heal'); H.sfx('bell');
        H.particles.burst(P.clone().setY(P.y + 1), '#cfefff', 18);
        return true;
      case 'frostbolt':
      case 'icelance': {
        H.anim('cast'); // (the skill's own move)
        const lance = id === 'icelance';
        const e = H.faceTarget(lance ? T.icelance.range : T.frostbolt.range);
        if (!e) return false;
        H.anim('attack');
        const m = new THREE.Mesh(lance ? new THREE.ConeGeometry(0.12, 1.1, 6).rotateX(Math.PI / 2) : new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshBasicMaterial({ color: lance ? '#bfefff' : '#8ad8f0' }));
        this.launch(m);
        this.flying.push({ mesh: m, to: e, speed: lance ? 34 : 24, dmg: pw * (lance ? T.icelance.dmg : T.frostbolt.dmg), chill: !lance, lance });
        if (!lance) this.addIce();
        return true;
      }
      case 'blizzard': {
        const at = H.aim(T.blizzard.range);
        H.anim('heal'); H.sfx('bell');
        this.zone(at, T.blizzard.r, T.blizzard.secs, pw * T.blizzard.dmg, '#bfe4ff', undefined, true);
        return true;
      }
      case 'blink': {
        H.anim('dash'); // (the skill's own move)
        const at = H.aim(T.blink.range);
        if (at.distanceTo(P) < 1.5 || Math.abs(at.y - P.y) > 4 || !H.clear(at)) return false;
        H.particles.burst(P.clone().setY(P.y + 1), '#b8a8ff', 20);
        H.moveTo(at.x, at.z, 0.06, at.y);
        this.evadeUntil = this.clock + T.blink.evade;
        H.particles.burst(at.clone().setY(at.y + 1), '#b8a8ff', 20);
        return true;
      }
      case 'frostnova':
        H.anim('stomp'); // (the skill's own move)
        return this.nova(P, pw) || !!H.faceTarget(T.frostnova.r);
      // Pathfinder
      case 'dressing':
        H.heal(H.maxHp() * T.dressing.heal); H.anim('heal'); H.sfx('heal'); H.particles.heal(P);
        if (T.dressing.hot > 0) { this.hot = T.dressing.hot / 5; this.hotUntil = this.clock + 5; this.hotTick = 1; }
        return true;
      case 'volley': {
        const e = H.faceTarget(T.volley.range);
        if (H.bow?.()) H.anim('shoot');
        if (!e) return false;
        H.anim('attack'); H.sfx('swing');
        for (let k = 0; k < T.volley.arrows; k++) {
          const m = new THREE.Mesh(ARROW_GEO, new THREE.MeshBasicMaterial({ color: '#e8dcc0' }));
          this.launch(m);
          this.flying.push({ mesh: m, to: e, speed: 34, dmg: pw * T.volley.dmg, burst: -k * 0.12 });
        }
        for (const o of H.enemies()) if (o.alive && (o === e || o.pos.distanceTo(e.pos) < T.volley.markR)) this.marks.set(o, this.clock + T.volley.mark);
        return true;
      }
      case 'shadowstep': {
        H.anim('dash'); // (the skill's own move)
        const e = H.faceTarget(T.shadowstep.range);
        if (!e || !H.canReach(e)) return false;
        H.particles.burst(P.clone().setY(P.y + 1), '#2a2a3a', 18);
        const back = new THREE.Vector3(Math.sin(e.model.root.rotation.y), 0, Math.cos(e.model.root.rotation.y));
        H.moveTo(e.pos.x - back.x * 1.6, e.pos.z - back.z * 1.6, 0.08, e.pos.y);
        e.stun = Math.max(e.stun, T.shadowstep.stun);
        this.stepStrike = this.clock + T.shadowstep.window;
        if (T.quickstep.evade > 0) this.evadeUntil = this.clock + T.quickstep.evade;
        return true;
      }
      // Warden utilities
      case 'holdfast':
        this.holdUntil = this.clock + T.holdfast.secs;
        this.ring(P, 1.4, '#9fc4e8', T.holdfast.secs);
        H.anim('heal'); H.sfx('bell');
        return true;
      case 'shieldthrow': {
        const e = H.faceTarget(T.shieldthrow.range);
        if (!e) return false;
        H.anim('attack'); H.sfx('swing');
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 10).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#8aa0c0' }));
        this.launch(m);
        this.flying.push({ mesh: m, to: e, speed: 24, dmg: pw * T.shieldthrow.dmg, stun: T.shieldthrow.stun, bounce: T.shieldthrow.bounce });
        return true;
      }
      case 'rally':
        H.heal(H.maxHp() * T.rally.heal);
        this.resolve = T.resolve.max; this.resolveAt = this.clock;
        H.anim('heal'); H.sfx('heal'); H.particles.heal(P);
        return true;
      // Reaver utilities
      case 'rend': {
        H.anim('cleave'); H.sfx('swing');
        const face = new THREE.Vector3(Math.sin(H.yaw()), 0, Math.cos(H.yaw()));
        let any = false;
        for (const e of H.enemies()) {
          if (!e.alive) continue;
          const to = new THREE.Vector3().subVectors(e.pos, P).setY(0);
          const d = to.length();
          if (d > T.rend.r || (d > 1 && to.normalize().dot(face) < 0.2)) continue;
          H.hit(e, pw * T.rend.dmg);
          this.dots = this.dots.filter((x) => x.e !== e);
          this.dots.push({ e, perSec: pw * T.rend.dot, left: T.rend.secs, tick: 1 });
          any = true;
        }
        H.particles.sparks(P.clone().add(face.multiplyScalar(1.5)).setY(P.y + 1), 14, '#ff8a6a');
        return any || !!H.faceTarget(T.rend.r);
      }
      case 'rush':
        H.anim('dash'); // (the skill's own move)
        this.rushUntil = this.clock + T.rush.secs;
        H.particles.burst(P.clone().setY(P.y + 1), '#e0583a', 18); H.sfx('growl');
        return true;
      case 'hamstring': {
        const e = H.faceTarget(T.hamstring.range);
        if (!e) return false;
        H.anim('attack'); H.sfx('hitHeavy');
        H.hit(e, pw * T.hamstring.dmg);
        e.stun = Math.max(e.stun, T.hamstring.stun);
        return true;
      }
      // Kindler utilities
      case 'firewall': {
        const at = H.aim(T.firewall.range);
        H.anim('heal'); H.sfx('bell');
        this.zone(at, T.firewall.r, T.firewall.secs, pw * T.firewall.burn, '#ff7a30');
        this.zones[this.zones.length - 1].fire = true;
        return true;
      }
      case 'cinderstep': {
        H.anim('dash'); // (the skill's own move)
        const back = new THREE.Vector3(-Math.sin(H.yaw()), 0, -Math.cos(H.yaw()));
        const from = P.clone();
        if (!H.dash(back, T.cinderstep.dist)) return false;
        this.zone(from, T.cinderstep.r, T.cinderstep.secs, pw * T.cinderstep.burn, '#ff9a40');
        this.zones[this.zones.length - 1].fire = true;
        H.particles.fire(from.clone().setY(from.y + 0.3));
        return true;
      }
      case 'kindle':
        H.anim('cast'); // (the skill's own move)
        this.kindling = Math.min(T.bolt.every - 1, this.kindling + T.kindle.stacks);
        this.boltMult = T.kindle.mult;
        H.particles.fire(P.clone().setY(P.y + 1)); H.sfx('heal');
        return true;
      // Pathfinder utilities
      case 'snare': {
        const at = H.aim(T.snare.range);
        H.anim('attack'); H.sfx('swing');
        this.zone(at, T.snare.r, T.snare.secs, pw * T.snare.dmg, '#c8b080', { stun: T.snare.stun });
        return true;
      }
      case 'rain': {
        const at = H.aim(T.rain.range);
        H.anim('attack'); H.sfx('swing');
        this.zone(at, T.rain.r, T.rain.secs, pw * T.rain.dmg, '#e8dcc0');
        this.zones[this.zones.length - 1].mark = T.rain.mark > 0;
        return true;
      }
      case 'quickstep': {
        H.anim('dash'); // (the skill's own move)
        const back = new THREE.Vector3(-Math.sin(H.yaw()), 0, -Math.cos(H.yaw()));
        if (!H.dash(back, T.quickstep.dist)) return false;
        this.stepStrike = this.clock + T.quickstep.window;
        if (T.quickstep.evade > 0) this.evadeUntil = this.clock + T.quickstep.evade;
        H.particles.dust(P, 8);
        return true;
      }
      // Weapon skills
      case 'riposte':
        this.riposteUntil = this.clock + T.riposte.secs;
        H.anim('attack'); H.sfx('swing');
        H.particles.sparks(P.clone().setY(P.y + 1.3), 8, '#ffe8a0');
        return true;
      case 'flurry': {
        const e = H.faceTarget(T.flurry.range);
        if (!e) return false;
        for (let k = 0; k < T.flurry.hits; k++) this.cuts.push({ e, t: k * T.flurry.every, dmg: pw * T.flurry.dmg });
        H.anim('attack'); H.sfx('swing');
        return true;
      }
      case 'sunder': {
        const at = H.aim(T.sunder.range);
        H.anim('cleave'); H.sfx('swing');
        this.pending.push({ at, t: T.sunder.delay, ring: this.ring(at, T.sunder.r, '#ffd27a', T.sunder.delay), r: T.sunder.r, dmg: pw * T.sunder.dmg, stun: T.sunder.stun });
        return true;
      }
      // Warden: cow everything near, and gather Resolve
      case 'challenge': {
        const near = H.enemies().filter((o) => o.alive && o.pos.distanceTo(P) < T.challenge.r);
        if (!near.length) return false;
        for (const o of near) o.weakLeft = Math.max(o.weakLeft, T.challenge.secs);
        this.resolve = Math.min(T.resolve.max, this.resolve + T.challenge.resolve); this.resolveAt = this.clock;
        this.ring(P, T.challenge.r, '#7fb0e0', 0.6);
        H.anim('cleave'); H.sfx('bell');
        return true;
      }
      // Warden: a ward on everyone of yours near (yourself a little less)
      case 'cover':
        for (const f of H.friends()) if (f.pos.distanceTo(P) < T.cover.r) { f.ward(f.max * (f.me ? T.cover.self : T.cover.shield), T.cover.secs); H.particles.sparks(f.pos.clone().setY(f.pos.y + 1.2), 8, '#cfe6ff'); }
        this.ring(P, T.cover.r, '#cfe6ff', 0.6);
        H.anim('heal'); H.sfx('bell');
        return true;
      // Reaver: a cut to end it
      case 'finisher': {
        const e = H.faceTarget(T.finisher.range);
        if (!e) return false;
        const low = e.hp < e.def.hp * T.finisher.below;
        H.anim('attack'); H.sfx(low ? 'hitHeavy' : 'swing');
        H.hit(e, pw * T.finisher.dmg * (low ? T.finisher.mult : 1));
        if (!e.alive) H.heal(H.maxHp() * T.finisher.kill);
        if (low) H.particles.sparks(e.pos.clone().setY(e.pos.y + 1), 18, '#ff5a3a');
        return true;
      }
      // Reaver: your own blood for Fury (its price is paid in health: data/combat.ts)
      case 'bloodup':
        this.fury = Math.min(100, this.fury + T.bloodup.fury);
        this.bloodUpUntil = this.clock + T.bloodup.secs;
        H.particles.sparks(P.clone().setY(P.y + 1.2), 14, '#a01a1a');
        H.anim('heal'); H.sfx('growl');
        return true;
      // Kindler: a long, slow burn on one foe
      case 'smoulder': {
        const e = H.faceTarget(T.smoulder.range);
        if (!e) return false;
        H.anim('attack'); H.sfx('swing');
        this.addDot(e, pw * T.smoulder.dot, T.smoulder.secs);
        H.particles.fire(e.pos.clone().setY(e.pos.y + 0.8));
        return true;
      }
      // Kindler: fire out of you, everything near burned and stunned
      case 'flashfire': {
        const near = H.enemies().filter((o) => o.alive && o.pos.distanceTo(P) < T.flashfire.r);
        if (!near.length) return false;
        for (const o of near) { H.hit(o, pw * T.flashfire.dmg); o.stun = Math.max(o.stun, T.flashfire.stun); }
        this.ring(P, T.flashfire.r, '#ffd080', 0.5);
        H.particles.burst(P.clone().setY(P.y + 1), '#ffd080', 30);
        H.anim('cleave'); H.sfx('hitHeavy');
        return true;
      }
      // Pathfinder: one arrow, taken slowly
      case 'heartshot': {
        const e = H.faceTarget(T.heartshot.range);
        if (H.bow?.()) H.anim('shoot');
        if (!e) return false;
        H.sfx('swing');
        const marked = (this.marks.get(e) ?? 0) > this.clock;
        const m = new THREE.Mesh(ARROW_GEO, new THREE.MeshBasicMaterial({ color: '#f0e8d0' }));
        this.launch(m);
        this.flying.push({ mesh: m, to: e, speed: 40, dmg: pw * T.heartshot.dmg * (marked ? T.heartshot.marked : 1) });
        return true;
      }
      // Pathfinder: smoke where you aim, and everything in it weak and slowed
      case 'smoke': {
        const at = H.aim(T.smoke.range);
        for (const o of H.enemies()) if (o.alive && o.pos.distanceTo(at) < T.smoke.r) { H.hit(o, pw * T.smoke.dmg); o.weakLeft = Math.max(o.weakLeft, T.smoke.secs); o.slowLeft = Math.max(o.slowLeft, T.smoke.secs); this.marks.set(o, this.clock + T.smoke.secs); }
        this.ring(at, T.smoke.r, '#b8b8b8', T.smoke.secs);
        H.particles.dust(at.clone().setY(at.y + 0.6), 24);
        if (H.bow?.()) H.anim('shoot'); else H.anim('attack');
        H.sfx('swing');
        return true;
      }
      // Wizard: every Chill near broken, a blow for each
      case 'shatter': {
        let any = false;
        for (const [e, c] of this.chill) {
          if (!e.alive || e.pos.distanceTo(P) > T.shatter.r) continue;
          H.hit(e, pw * T.shatter.dmg * c.n);
          H.particles.sparks(e.pos.clone().setY(e.pos.y + 1), 10 + c.n * 4, '#e8f8ff');
          this.chill.delete(e);
          any = true;
        }
        if (!any) return false;
        H.anim('cleave'); H.sfx('hitHeavy');
        return true;
      }
      // Wizard: a Chill now, and a cold burn after
      case 'frostbite': {
        const e = H.faceTarget(T.frostbite.range);
        if (!e) return false;
        H.anim('attack'); H.sfx('swing');
        this.addChill(e);
        this.addDot(e, pw * T.frostbite.dot, T.frostbite.secs);
        H.particles.sparks(e.pos.clone().setY(e.pos.y + 1), 10, '#c8f4ff');
        return true;
      }
      // Mender: a quarter of their health, at once, to the most hurt (alone, a third of that to yourself)
      case 'mercy': {
        const f = this.mostHurt(T.mercy.r, false);
        if (!f) return false;
        this.mendFriend(f, T.mercy.heal * (f.me ? T.mend.self : 1));
        H.anim('heal'); H.sfx('heal');
        return true;
      }
      // Mender: a hard bolt of light that dazes
      case 'judgement': {
        const e = H.faceTarget(T.judgement.range);
        if (!e) return false;
        H.anim('attack'); H.sfx('bell');
        const m = boltMesh('#fff0b8');
        this.launch(m);
        this.flying.push({ mesh: m, to: e, speed: 30, dmg: pw * T.judgement.dmg, stun: T.judgement.stun });
        return true;
      }
      // Gravecaller: a spear of bone through a line
      case 'bonespear': {
        const e = H.faceTarget(T.bonespear.reach);
        const yaw = e ? Math.atan2(e.pos.x - P.x, e.pos.z - P.z) : H.yaw();
        const dx = Math.sin(yaw), dz = Math.cos(yaw);
        const hit = H.enemies().filter((o) => {
          if (!o.alive || Math.abs(o.pos.y - P.y) > 3) return false;
          const rx = o.pos.x - P.x, rz = o.pos.z - P.z, along = rx * dx + rz * dz;
          return along > 0 && along < T.bonespear.reach && Math.abs(rx * dz - rz * dx) < T.bonespear.width;
        });
        if (!hit.length) return false;
        H.anim('attack'); H.sfx('swing');
        for (const o of hit) { H.hit(o, pw * T.bonespear.dmg); H.particles.sparks(o.pos.clone().setY(o.pos.y + 1), 8, '#f0e8d0'); }
        return true;
      }
      // Gravecaller: everything near cowers, held, and withers
      case 'dread': {
        const near = H.enemies().filter((o) => o.alive && o.pos.distanceTo(P) < T.dread.r);
        if (!near.length) return false;
        for (const o of near) { H.hit(o, pw * T.dread.dmg); o.stun = Math.max(o.stun, T.dread.stun); this.addWither(o, T.dread.stacks); }
        this.ring(P, T.dread.r, '#8aa040', 0.8);
        H.anim('cleave'); H.sfx('growl');
        return true;
      }
      // Pathfinder: whistle up the hound
      case 'hound': {
        H.anim('whistle'); // (the skill's own move)
        this.dismissHound();
        const model = new CreatureModel('dog', { a: '#7a5a3a', b: '#4a3422' });
        const pos = P.clone().add(new THREE.Vector3(-Math.sin(H.yaw()) * 1.5, 0, -Math.cos(H.yaw()) * 1.5));
        const max = H.maxHp() * T.hound.hp;
        const h = {
          model, pos, yaw: H.yaw(), hp: max, max, left: T.hound.secs, bite: 0.5, down: false,
          hurt: (dmg: number) => { h.hp -= dmg; h.model.flashHit(); if (h.hp <= 0) h.down = true; return h.down; },
        };
        this.hound = h;
        H.scene.add(model.root);
        H.particles.dust(pos.clone().setY(pos.y + 0.3), 12);
        H.sfx('growl');
        return true;
      }
      // Wizard: frost to storm and back; key 5 changes with it
      case 'attune':
        this.storm = !this.storm;
        this.bar[1] = this.storm ? SPARK : this.calling.skills[1];
        H.particles.sparks(P.clone().setY(P.y + 1.4), 16, this.storm ? '#d8d0ff' : '#c8f4ff');
        H.anim('heal'); H.sfx('bell');
        return true;
      // Spark: lightning at the target, leaping to the next foe near it
      case 'spark': {
        const e = H.faceTarget(T.frostbolt.range);
        if (!e) return false;
        H.anim('attack'); H.sfx('hitHeavy');
        H.hit(e, pw * T.spark.dmg);
        H.particles.sparks(e.pos.clone().setY(e.pos.y + 1.2), 10, '#e0d8ff');
        const next = H.enemies().filter((o) => o !== e && o.alive && o.pos.distanceTo(e.pos) < T.spark.r).sort((a, b) => a.pos.distanceTo(e.pos) - b.pos.distanceTo(e.pos))[0];
        if (next) { H.hit(next, pw * T.spark.dmg * T.spark.leap); H.particles.sparks(next.pos.clone().setY(next.pos.y + 1.2), 8, '#e0d8ff'); }
        return true;
      }
      // ---- The Prowler
      case 'slipaway':
        H.heal(H.maxHp() * T.slipaway.heal);
        this.hiddenUntil = this.clock + T.slipaway.hide; this.fromHiding = T.slipaway.mult;
        H.particles.dust(P.clone().setY(P.y + 0.6), 18);
        H.anim('heal'); H.sfx('swing');
        return true;
      case 'twist': {
        const e = H.faceTarget(T.twist.range);
        if (!e) return false;
        const n = this.openings;
        this.openings = 0;
        H.anim('attack'); H.sfx(n >= 3 ? 'hitHeavy' : 'swing');
        H.hit(e, pw * (T.twist.dmg + T.twist.per * n));
        if (n >= 3) H.particles.sparks(e.pos.clone().setY(e.pos.y + 1), 6 + n * 3, '#c8b8ff');
        // All five: in, out, and nobody's sure where you went
        if (n >= 5) {
          this.hiddenUntil = Math.max(this.hiddenUntil, this.clock + T.slip.hide); this.fromHiding = Math.max(this.fromHiding, T.slip.mult);
          H.restore?.(T.slip.stamina, 0); H.particles.dust(P.clone().setY(P.y + 0.6), 10);
          this.moment(e);
        }
        return true;
      }
      case 'thousand': {
        const near = H.enemies().filter((o) => o.alive && o.pos.distanceTo(P) < T.thousand.r).sort((a, b) => a.pos.distanceTo(P) - b.pos.distanceTo(P));
        if (!near.length) return false;
        for (let k = 0; k < T.thousand.hits; k++) this.cuts.push({ e: near[k % Math.min(near.length, 3)], t: k * T.thousand.every, dmg: pw * T.thousand.dmg });
        H.anim('attack'); H.sfx('swing');
        return true;
      }
      case 'vanish':
        H.anim('crouch'); // (the skill's own move)
        this.hiddenUntil = this.clock + T.vanish.hide; this.fromHiding = T.slipaway.mult;
        H.particles.dust(P.clone().setY(P.y + 0.6), 24);
        H.sfx('swing');
        return true;
      case 'pocketsand': {
        const near = H.enemies().filter((o) => o.alive && o.pos.distanceTo(P) < T.pocketsand.r);
        if (!near.length) return false;
        for (const o of near) { o.weakLeft = Math.max(o.weakLeft, T.pocketsand.secs); o.stun = Math.max(o.stun, T.pocketsand.stun); }
        H.particles.dust(P.clone().setY(P.y + 1.2), 20);
        H.anim('attack'); H.sfx('swing');
        return true;
      }
      case 'caltrops': {
        H.anim('throw'); // (the skill's own move)
        const at = H.aim(T.caltrops.range);
        this.zone(at, T.caltrops.r, T.caltrops.secs, pw * T.caltrops.dmg, '#9a9a9a');
        this.zones[this.zones.length - 1].slow = T.caltrops.slow;
        H.anim('attack'); H.sfx('swing');
        return true;
      }
      case 'poisonblade':
        this.venom = Math.floor(T.poisonblade.blows);
        H.particles.sparks(P.clone().setY(P.y + 1.1), 10, '#8ad050');
        H.anim('heal'); H.sfx('swing');
        return true;
      case 'tumble': {
        const fwd = new THREE.Vector3(Math.sin(H.yaw()), 0, Math.cos(H.yaw()));
        if (!H.dash(fwd, T.tumble.dist)) return false;
        this.evadeUntil = this.clock + T.tumble.evade;
        H.particles.dust(P, 10);
        return true;
      }
      case 'ambush': {
        const e = H.faceTarget(T.ambush.range);
        if (!e) return false;
        // Behind it: a block and a half back from where it faces
        const bx = e.pos.x - Math.sin(e.yaw) * 1.5, bz = e.pos.z - Math.cos(e.yaw) * 1.5;
        H.particles.dust(P.clone().setY(P.y + 0.6), 16);
        H.moveTo(bx, bz, 0.08, e.pos.y);
        this.hiddenUntil = this.clock + 0.5; this.fromHiding = T.ambush.mult;
        H.hit(e, pw * 1.2);
        H.anim('attack'); H.sfx('hitHeavy');
        return true;
      }
      // ---- The other elites
      case 'unbroken':
        this.unbrokenUntil = this.clock + T.unbroken.secs; this.eliteTick = 0;
        H.particles.burst(P.clone().setY(P.y + 1.2), '#cfe6ff', 30);
        H.anim('heal'); H.sfx('bell');
        return true;
      case 'massacre': {
        const near = H.enemies().filter((o) => o.alive && o.pos.distanceTo(P) < T.massacre.r);
        if (!near.length) return false;
        H.anim('cleave'); H.sfx('swing');
        for (const o of near) H.hit(o, pw * T.massacre.dmg);
        for (let k = 1; k < T.massacre.hits; k++) this.pending.push({ at: P.clone(), t: k * T.massacre.every, ring: this.ring(P, T.massacre.r, '#ff7a5a', k * T.massacre.every), r: T.massacre.r, dmg: pw * T.massacre.dmg });
        return true;
      }
      case 'pillar': {
        const at = H.aim(T.pillar.range);
        H.anim('heal'); H.sfx('bell');
        this.zone(at, T.pillar.r, T.pillar.secs, pw * T.pillar.burn, '#ff9a30');
        this.zones[this.zones.length - 1].fire = true;
        H.particles.burst(at.clone().setY(at.y + 2), '#ffb040', 40);
        return true;
      }
      case 'deadeye':
        this.deadeyeUntil = this.clock + T.deadeye.secs;
        H.particles.sparks(P.clone().setY(P.y + 1.6), 12, '#ffe8c0');
        H.anim('heal'); H.sfx('bell');
        return true;
      case 'deepfreeze': {
        const near = H.enemies().filter((o) => o.alive && o.pos.distanceTo(P) < T.deepfreeze.r);
        if (!near.length) return false;
        for (const o of near) { H.hit(o, pw * T.deepfreeze.dmg); o.stun = Math.max(o.stun, T.deepfreeze.freeze); H.particles.sparks(o.pos.clone().setY(o.pos.y + 1), 12, '#e8f8ff'); }
        this.ring(P, T.deepfreeze.r, '#c8f4ff', 1);
        H.anim('cleave'); H.sfx('hitHeavy');
        return true;
      }
      case 'vigil':
        this.vigilUntil = this.clock + T.vigil.secs; this.eliteTick = 0;
        this.ring(P, T.vigil.r, '#fff0b8', T.vigil.secs);
        H.anim('heal'); H.sfx('heal');
        return true;
      case 'plague': {
        const near = H.enemies().filter((o) => o.alive && o.pos.distanceTo(P) < T.plague.r);
        if (!near.length) return false;
        for (const o of near) { H.hit(o, pw * T.plague.dmg); this.addWither(o, T.plague.stacks); }
        this.ring(P, T.plague.r, '#8aa040', 1);
        H.anim('cleave'); H.sfx('growl');
        return true;
      }
      // ---- Key 2 by the weapon in hand
      // A dagger or sabre: much harder on a foe that isn't facing you (or can't)
      case 'backstab': {
        const e = H.faceTarget(T.backstab.range);
        if (!e) return false;
        let d = Math.abs(Math.atan2(P.x - e.pos.x, P.z - e.pos.z) - e.yaw) % (Math.PI * 2);
        if (d > Math.PI) d = Math.PI * 2 - d;
        const open = d > Math.PI / 2 || e.stun > 0;
        H.anim('attack'); H.sfx(open ? 'hitHeavy' : 'swing');
        H.hit(e, pw * T.backstab.dmg * (open ? T.backstab.behind : 1));
        if (open) H.particles.sparks(e.pos.clone().setY(e.pos.y + 1), 12, '#a01a1a');
        return true;
      }
      // An axe: hooked and dragged to you
      case 'hook': {
        const e = H.faceTarget(T.hook.range);
        if (!e) return false;
        H.anim('attack'); H.sfx('swing');
        H.hit(e, pw * T.hook.dmg);
        const to = P.clone().sub(e.pos).setY(0);
        if (to.length() > 1.6) e.knock.addScaledVector(to.normalize(), T.hook.pull);
        e.stun = Math.max(e.stun, T.hook.stun);
        return true;
      }
      // A great axe: all the way up and down on one foe
      case 'overhead': {
        const e = H.faceTarget(T.overhead.range);
        if (!e) return false;
        H.anim('cleave'); H.sfx('hitHeavy');
        H.hit(e, pw * T.overhead.dmg);
        H.particles.sparks(e.pos.clone().setY(e.pos.y + 1.2), 14, '#ffe8a0');
        return true;
      }
      // A hammer: the ground at your feet, and everything near struck and slowed
      case 'groundpound': {
        const near = H.enemies().filter((o) => o.alive && o.pos.distanceTo(P) < T.groundpound.r);
        if (!near.length) return false;
        H.anim('cleave'); H.sfx('hitHeavy');
        for (const o of near) { H.hit(o, pw * T.groundpound.dmg); o.slowLeft = Math.max(o.slowLeft, T.groundpound.slow); }
        this.ring(P, T.groundpound.r, '#c8a878', 0.5);
        H.particles.dust(P.clone().setY(P.y + 0.2), 20);
        return true;
      }
      // A spear: swept round at the end of its reach, pushing back
      case 'spearsweep': {
        const near = H.enemies().filter((o) => o.alive && o.pos.distanceTo(P) < T.spearsweep.r);
        if (!near.length) return false;
        H.anim('cleave'); H.sfx('swing');
        for (const o of near) {
          H.hit(o, pw * T.spearsweep.dmg);
          const away = o.pos.clone().sub(P).setY(0);
          if (away.lengthSq() > 0.01) o.knock.addScaledVector(away.normalize(), T.spearsweep.knock);
        }
        return true;
      }
      // A bow: an arrow at whatever's too close, knocking it back
      case 'pointblank': {
        const e = H.faceTarget(T.pointblank.range);
        if (H.bow?.()) H.anim('shoot');
        if (!e) return false;
        H.sfx('hitHeavy');
        H.hit(e, pw * T.pointblank.dmg);
        const away = e.pos.clone().sub(P).setY(0);
        if (away.lengthSq() > 0.01) e.knock.addScaledVector(away.normalize(), T.pointblank.knock);
        return true;
      }
      // A staff: three quick blows with both ends
      // A caster's staff: a heavy bolt of the calling's own, after its cast (data/combat.ts CAST_TIME)
      case 'heavybolt': {
        const e = H.faceTarget(T.heavybolt.range);
        if (!e) return false;
        H.anim('cast');
        const m = boltMesh(this.spellColor);
        m.scale.setScalar(1.7);
        this.launch(m);
        this.flying.push({ mesh: m, to: e, speed: 26, dmg: pw * T.heavybolt.dmg });
        H.sfx('hitHeavy');
        return true;
      }
      case 'staffflurry': {
        const e = H.faceTarget(T.staffflurry.range);
        if (!e) return false;
        for (let k = 0; k < T.staffflurry.hits; k++) this.cuts.push({ e, t: k * T.staffflurry.every, dmg: pw * T.staffflurry.dmg });
        H.anim('attack'); H.sfx('swing');
        return true;
      }
      // An axe: a chop that opens a wound (Cleaving Hack reaches the next foe as well)
      case 'hack': {
        const e = H.faceTarget(T.hack.range);
        if (!e) return false;
        H.anim('attack'); H.sfx('hitHeavy');
        const struck = [e, ...(T.hack.spread > 0 ? H.enemies().filter((o) => o !== e && o.alive && o.pos.distanceTo(e.pos) < 3).slice(0, T.hack.spread) : [])];
        for (const o of struck) { H.hit(o, pw * T.hack.dmg); this.addDot(o, pw * T.hack.dot, T.hack.secs); H.particles.sparks(o.pos.clone().setY(o.pos.y + 1), 10, '#a01a1a'); }
        return true;
      }
      // A great axe swung all the way round, and round again
      case 'whirl': {
        const near = H.enemies().filter((o) => o.alive && o.pos.distanceTo(P) < T.whirl.r);
        if (!near.length) return false;
        H.anim('cleave'); H.sfx('swing');
        for (const o of near) H.hit(o, pw * T.whirl.dmg);
        if (T.whirl.heal > 0) H.heal(H.maxHp() * T.whirl.heal * near.length);
        for (let k = 1; k < T.whirl.hits; k++) this.pending.push({ at: P.clone(), t: k * T.whirl.every, ring: this.ring(P, T.whirl.r, '#e8c890', k * T.whirl.every), r: T.whirl.r, dmg: pw * T.whirl.dmg });
        H.particles.burst(P.clone().setY(P.y + 1), '#e8c890', 18);
        return true;
      }
      // A mace or hammer to the head: stunned, and whatever it was winding up is lost
      case 'bellringer': {
        const e = H.faceTarget(T.bellringer.range);
        if (!e) return false;
        H.anim('attack'); H.sfx('bell');
        H.hit(e, pw * T.bellringer.dmg);
        e.stun = Math.max(e.stun, T.bellringer.stun);
        H.particles.sparks(e.pos.clone().setY(e.pos.y + 1.8), 14, '#ffe8a0');
        return true;
      }
      // A spear thrust down a line: everything on it, out to its reach
      case 'longthrust': {
        const e = H.faceTarget(T.longthrust.reach);
        const yaw = e ? Math.atan2(e.pos.x - P.x, e.pos.z - P.z) : H.yaw();
        const dx = Math.sin(yaw), dz = Math.cos(yaw);
        const hit = H.enemies().filter((o) => {
          if (!o.alive || Math.abs(o.pos.y - P.y) > 2) return false;
          const rx = o.pos.x - P.x, rz = o.pos.z - P.z, along = rx * dx + rz * dz;
          return along > -0.3 && along < T.longthrust.reach && Math.abs(rx * dz - rz * dx) < T.longthrust.width;
        });
        if (!hit.length) return false;
        H.anim('attack'); H.sfx('swing');
        for (const o of hit) { H.hit(o, pw * T.longthrust.dmg); H.particles.sparks(o.pos.clone().setY(o.pos.y + 1), 8, '#e8e0d0'); }
        return true;
      }
      // An arrow at the legs: it slows (Barbed Shot: and bleeds)
      case 'hobble': {
        const e = H.faceTarget(T.hobble.range);
        if (H.bow?.()) H.anim('shoot');
        if (!e) return false;
        H.sfx('swing');
        const m = new THREE.Mesh(ARROW_GEO, new THREE.MeshBasicMaterial({ color: '#e8dcc0' }));
        this.launch(m);
        this.flying.push({ mesh: m, to: e, speed: 34, dmg: pw * T.hobble.dmg });
        e.slowLeft = Math.max(e.slowLeft, T.hobble.slow);
        if (T.hobble.bleed > 0) this.addDot(e, pw * T.hobble.bleed, 4);
        return true;
      }
      // A staff swept round low: struck, knocked back, off their feet a moment
      case 'sweep': {
        const near = H.enemies().filter((o) => o.alive && o.pos.distanceTo(P) < T.sweep.r);
        if (!near.length) return false;
        H.anim('cleave'); H.sfx('swing');
        for (const o of near) {
          H.hit(o, pw * T.sweep.dmg);
          const away = o.pos.clone().sub(P).setY(0);
          if (away.lengthSq() < 0.01) away.set(Math.sin(H.yaw()), 0, Math.cos(H.yaw()));
          o.knock.addScaledVector(away.normalize(), T.sweep.knock);
          o.stun = Math.max(o.stun, T.sweep.stun);
        }
        this.ring(P, T.sweep.r, '#d8c8a0', 0.4);
        return true;
      }
    }
    // A skill of the realm's lines (data/skillLines.ts): its effects, in order
    const ls = lineSkill(id);
    return ls ? this.lineCast(ls, P, pw) : false;
  }

  // ---------------------------------------------------------------- The realm's lines
  /** A line skill's few seconds of strength: what you deal and take, until then. */
  private lineDealt = 1; private lineDealtUntil = 0;
  private lineTaken = 1; private lineTakenUntil = 0;
  /** A line skill's heal over time: a share of health a second, until then. */
  private lineHot = 0; private lineHotUntil = 0; private lineHotTick = 0;
  /** How much stronger a line skill is with its rank and morph (Tune.lines, set by Game.retune). */
  private lineScale(ls: LineSkill): number { return T.lines?.[ls.id] ?? 1; }

  /**
   * Play a line skill's effects. The first effect that needs a target or a place decides whether it
   * goes off at all (no foe in reach, no room to leap): nothing is spent if it can't.
   */
  private lineCast(ls: LineSkill, P: THREE.Vector3, pw: number): boolean {
    const H = this.host, k = this.lineScale(ls), col = ls.color;
    const fxs = T.lineFx?.[ls.id] ?? ls.fx;
    const first = fxs.find((f) => f.k === 'strike' || f.k === 'leap' || f.k === 'ground' || f.k === 'zone' || f.k === 'blink' || f.k === 'dash');
    let target: Enemy | null = null;
    let spot: THREE.Vector3 | null = null;
    if (first && (first.k === 'strike' || first.k === 'leap')) {
      target = H.faceTarget(first.range);
      if (!target) return false;
      if (first.k === 'leap' && !H.canReach(target)) return false;
    }
    if (first && (first.k === 'ground' || first.k === 'zone' || first.k === 'blink')) {
      spot = H.aim(first.range);
      if (first.k === 'blink' && (spot.distanceTo(P) < 1.5 || Math.abs(spot.y - P.y) > 4 || !H.clear(spot))) return false;
    }
    if (first?.k === 'dash' && !H.dash(new THREE.Vector3(Math.sin(H.yaw()), 0, Math.cos(H.yaw())), first.dist)) return false;
    for (const f of fxs) this.lineFx(f, P, pw * k, k, target, spot, col, f === first);
    return true;
  }

  private lineFx(f: Fx, P: THREE.Vector3, pw: number, k: number, target: Enemy | null, spot: THREE.Vector3 | null, col: string, done: boolean): void {
    const H = this.host;
    switch (f.k) {
      case 'strike': {
        const e = target ?? H.faceTarget(f.range);
        if (!e) return;
        H.anim('attack'); H.sfx(f.hits ? 'swing' : 'hitHeavy');
        H.hit(e, pw * f.dmg);
        for (let i = 1; i < (f.hits ?? 1); i++) this.cuts.push({ e, t: i * 0.16, dmg: pw * f.dmg });
        if (f.stun) e.stun = Math.max(e.stun, f.stun);
        if (f.slow) e.slowLeft = Math.max(e.slowLeft, f.slow);
        if (f.expose) e.exposedLeft = Math.max(e.exposedLeft, f.expose);
        if (f.dot) this.addDot(e, (pw * f.dot[0]) / f.dot[1], f.dot[1]);
        H.particles.sparks(e.pos.clone().setY(e.pos.y + 1), 12, col);
        return;
      }
      case 'burst': {
        H.anim('cleave'); H.sfx('hitHeavy');
        this.ring(P, f.r, col, 0.5);
        H.particles.burst(P.clone().setY(P.y + 0.8), col, 30);
        for (const e of H.enemies()) if (e.alive && e.pos.distanceTo(P) < f.r) {
          H.hit(e, pw * f.dmg);
          if (f.stun) e.stun = Math.max(e.stun, f.stun);
          if (f.slow) e.slowLeft = Math.max(e.slowLeft, f.slow);
        }
        return;
      }
      case 'ground': {
        // (where the blink went, or the foe the skill struck, or where you point)
        const at = spot ?? (target ? target.pos.clone() : H.aim(f.range));
        H.anim('shoot'); H.sfx('swing');
        this.pending.push({ at: at.clone(), t: f.delay, ring: this.ring(at, f.r, col, f.delay + 0.2), r: f.r, dmg: pw * f.dmg, stun: f.stun });
        return;
      }
      case 'zone': {
        const at = spot ?? H.aim(f.range);
        H.anim('cleave'); H.sfx('bell');
        this.zone(at, f.r, f.secs, pw * f.dmg, col, f.snare ? { stun: f.snare } : undefined);
        if (f.slow) { const z = this.zones[this.zones.length - 1]; if (z) z.slow = f.slow; }
        H.particles.burst(at.clone().setY(at.y + 0.4), col, 18);
        return;
      }
      case 'leap': {
        const e = target;
        if (!e) return;
        const to = e.pos.clone().sub(P).setY(0), d = to.length();
        const at = d > 1.6 ? P.clone().addScaledVector(to.normalize(), d - 1.4) : P.clone();
        H.moveTo(at.x, at.z, 0.3, e.pos.y);
        H.anim('cleave'); H.sfx('swing');
        this.pending.push({ at: e.pos.clone(), t: 0.3, ring: this.ring(e.pos, 1.6, col, 0.3), r: 1.6, dmg: pw * f.dmg, stun: f.stun });
        if (f.expose) e.exposedLeft = Math.max(e.exposedLeft, f.expose);
        return;
      }
      case 'dash': {
        if (!done) H.dash(new THREE.Vector3(Math.sin(H.yaw()), 0, Math.cos(H.yaw())), f.dist);
        H.particles.burst(P.clone().setY(P.y + 0.5), col, 16);
        return;
      }
      case 'blink': {
        const at = spot ?? H.aim(f.range);
        H.particles.burst(P.clone().setY(P.y + 1), col, 20);
        H.moveTo(at.x, at.z, 0.12, at.y);
        H.particles.burst(at.clone().setY(at.y + 1), col, 20);
        return;
      }
      case 'heal': {
        H.anim('heal'); H.sfx('heal');
        if (f.now) H.heal(H.maxHp() * f.now * k);
        if (f.over) { this.lineHot = (f.over[0] * k) / f.over[1]; this.lineHotUntil = this.clock + f.over[1]; this.lineHotTick = 1; }
        if (f.cleanse) H.cleanse?.(f.cleanse);
        H.particles.sparks(P.clone().setY(P.y + 1.2), 12, col);
        return;
      }
      case 'ward': {
        H.anim('heal'); H.sfx('bell');
        if (f.all) for (const fr of H.friends()) { if (fr.me) this.addShield(H.maxHp() * f.amt * k, f.secs); else fr.ward(fr.max * f.amt * k, f.secs); }
        else this.addShield(H.maxHp() * f.amt * k, f.secs);
        return;
      }
      case 'buff': {
        if (f.dealt) { this.lineDealt = 1 + (f.dealt - 1) * k; this.lineDealtUntil = this.clock + f.secs; }
        if (f.taken) { this.lineTaken = f.taken; this.lineTakenUntil = this.clock + f.secs; }
        if (f.evade) this.evadeUntil = Math.max(this.evadeUntil, this.clock + f.secs);
        if (f.hide) this.hiddenUntil = Math.max(this.hiddenUntil, this.clock + f.secs);
        if (f.dealt || f.taken) { H.particles.burst(P.clone().setY(P.y + 1), col, 20); H.sfx('bell'); }
        return;
      }
    }
  }


  /** Ground that hurts for a while, or a snare. */
  private zone(at: THREE.Vector3, r: number, secs: number, dmg: number, color: string, snare?: { stun: number }, chill?: boolean): void {
    const ring = this.ring(at, r, color, secs);
    this.zones.push({ at: at.clone(), r, left: secs, tick: snare ? 0 : 0.2, dmg, ring, snare, chill });
  }

  /** Chill a foe; at full Chill it freezes solid for a moment and cracks for extra damage. */
  private addChill(e: Enemy): void {
    if (!e.alive) return;
    const c = this.chill.get(e);
    const n = (c && c.until > this.clock ? c.n : 0) + 1;
    if (n < T.chill.max) { this.chill.set(e, { n, until: this.clock + T.chill.fade }); return; }
    this.chill.delete(e);
    e.stun = Math.max(e.stun, T.chill.freeze);
    this.host.particles.burst(e.pos.clone().setY(e.pos.y + 1), '#dff6ff', 30);
    this.host.sfx('hitHeavy');
    this.host.hit(e, this.host.power() * T.chill.shatter);
    this.iceFall(e);
  }

  /** Lifeblood, up to what it holds. */
  private addBlood(share: number): void { this.blood = Math.min(T.lifeblood.max, this.blood + share); }
  /** Lifeblood, as a share of your health (a blood skill takes it first). */
  get lifeblood(): number { return this.blood; }
  /** Pay a blood price (a share of your health): Lifeblood first; what's left over comes out of your health. */
  payBlood(share: number): number { const from = Math.min(this.blood, share); this.blood -= from; return share - from; }
  /** Wither on a foe, deeper (up to its most) and fresh again. */
  private addWither(e: Enemy, n: number): void {
    const w = this.wither.get(e);
    if (w) { w.n = Math.min(T.wither.max, w.n + n); w.until = this.clock + T.wither.secs; }
    else this.wither.set(e, { n: Math.min(T.wither.max, n), until: this.clock + T.wither.secs, tick: 1 });
  }
  /** The raised one a foe has turned on, if it's still standing and near (foes aim at it instead of you: Game's enemy loop). */
  drawnTo(e: Enemy): Body | null {
    const d = this.drawn.get(e);
    if (!d) return null;
    if (d.until <= this.clock || d.body.down || !(this.thralls.some((t) => t.body === d.body) || this.hound === d.body) || d.body.pos.distanceTo(e.pos) > 16) { this.drawn.delete(e); return null; }
    return d.body;
  }
  /** A foe's blow on one of the raised: enough of them and it falls apart. */
  hurtRaised(b: Body, dmg: number): void {
    const fell = b.hurt(dmg);
    this.host.particles.dust(b.pos.clone().setY(b.pos.y + 1), fell ? 18 : 5);
  }
  /** How many of the raised are standing (a check for tests and the bar). */
  get raisedCount(): number { return this.thralls.length; }

  /** The hound goes home. */
  private dismissHound(): void {
    if (!this.hound) return;
    this.host.particles.dust(this.hound.pos.clone().setY(this.hound.pos.y + 0.3), 10);
    this.host.scene.remove(this.hound.model.root);
    this.hound = null;
  }

  /**
   * What you have summoned, for everyone else to see (owner 2026-12-03: "cant see other peoples summoned things like
   * skeletons with their skills"): each raised one and the hound, as [kind, x, y, z, yaw, act]; act 2 is a blow landing.
   */
  summonsPub(): [string, number, number, number, number, number][] {
    const rows: [string, number, number, number, number, number][] = [];
    for (const th of this.thralls) if (!th.body.down) rows.push(['thrall', th.body.pos.x, th.body.pos.y, th.body.pos.z, th.body.yaw, th.body.act === 'attack' ? 2 : 0]);
    if (this.hound && !this.hound.down) rows.push(['hound', this.hound.pos.x, this.hound.pos.y, this.hound.pos.z, this.hound.yaw, this.hound.bite > 0.9 ? 2 : 0]);
    return rows;
  }
  /** The raised lie down again. */
  private dismissThralls(): void {
    for (const t of this.thralls) { this.host.particles.dust(t.body.pos.clone().setY(t.body.pos.y + 0.5), 14); this.host.scene.remove(t.body.model.root); }
    this.thralls = [];
  }

  /** The most hurt of you and yours within r (by share of health; others before you unless you're worse off). */
  private mostHurt(r: number, othersOnly: boolean): Friend | null {
    const P = this.host.player();
    let best: Friend | null = null, bk = 1.01;
    for (const f of this.host.friends()) {
      if ((othersOnly && f.me) || f.pos.distanceTo(P) > r) continue;
      const k = f.hp / Math.max(1, f.max);
      if (k < bk) { bk = k; best = f; }
    }
    return best;
  }
  /** A heal of a share of a friend's own health, with a glow on them. */
  private mendFriend(f: Friend, share: number, glow = true): void {
    f.heal(f.max * share);
    if (glow) this.host.particles.sparks(f.pos.clone().setY(f.pos.y + 1.4), 8, '#fff0b8');
  }
  /** Are you standing on your Sanctuary? */
  private inSanctuary(at: THREE.Vector3): boolean {
    const s = this.sanct;
    return !!s && s.until > this.clock && Math.hypot(at.x - s.at.x, at.z - s.at.z) < T.sanctuary.r && Math.abs(at.y - s.at.y) < 3;
  }

  /** A ground ring that fades out over secs. */
  private ring(at: THREE.Vector3, r: number, color: string, secs: number): THREE.Mesh {
    const m = new THREE.Mesh(RING_GEO, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }));
    m.position.set(at.x, at.y + 0.08, at.z);
    m.scale.setScalar(r);
    m.userData.life = secs; m.userData.age = 0;
    this.host.scene.add(m);
    this.rings.push(m);
    return m;
  }
  private rings: THREE.Mesh[] = [];

  // ---------------------------------------------------------------- Each frame
  update(dt: number): void {
    this.clock += dt;
    const H = this.host, P = H.player();
    const haste = H.skillHaste();
    for (let i = 0; i < this.cds.length; i++) this.cds[i] = Math.max(0, this.cds[i] - dt * haste);
    this.wcd = Math.max(0, this.wcd - dt * haste); this.w2cd = Math.max(0, this.w2cd - dt * haste);
    // Flurry's cuts, one after another
    for (const c of this.cuts) {
      c.t -= dt;
      if (c.t <= 0 && c.e.alive && c.e.pos.distanceTo(P) < T.flurry.range + 1.5) { H.hit(c.e, c.dmg); H.sfx('swing'); }
    }
    this.cuts = this.cuts.filter((c) => c.t > 0);
    // Burning ground, arrows falling, snares waiting
    for (const z of this.zones) {
      z.left -= dt;
      if (z.snare) {
        const caught = H.enemies().find((e) => e.alive && Math.hypot(e.pos.x - z.at.x, e.pos.z - z.at.z) < z.r);
        if (caught) { caught.stun = Math.max(caught.stun, z.snare.stun); H.hit(caught, z.dmg); H.particles.sparks(z.at.clone().setY(z.at.y + 0.5), 12, '#c8b080'); z.left = 0; }
        continue;
      }
      if ((z.tick -= dt) > 0) continue;
      z.tick = 1;
      for (const e of H.enemies()) if (e.alive && Math.hypot(e.pos.x - z.at.x, e.pos.z - z.at.z) < z.r && Math.abs(e.pos.y - z.at.y) < 3) {
        H.hit(e, z.dmg, { quiet: true });
        if (z.chill) for (let k = 0; k < T.blizzard.chills; k++) this.addChill(e);
        if (z.mark) this.marks.set(e, this.clock + T.volley.mark);
        if (z.slow) e.slowLeft = Math.max(e.slowLeft, z.slow);
      }
      // Hearth: your own fire mends you while you stand in it
      if (z.fire && T.firewall.heal > 0 && Math.hypot(P.x - z.at.x, P.z - z.at.z) < z.r) H.heal(H.maxHp() * T.firewall.heal);
      if (z.chill) for (let k = 0; k < 3; k++) H.particles.dust(z.at.clone().add(new THREE.Vector3((Math.random() - 0.5) * z.r * 1.6, 4, (Math.random() - 0.5) * z.r * 1.6)), 6);
      else H.particles.sparks(z.at.clone().setY(z.at.y + 0.4), 6, '#ffb060');
    }
    for (const z of this.zones) if (z.left <= 0) { z.ring.userData.age = z.ring.userData.life; }
    this.zones = this.zones.filter((z) => z.left > 0);
    this.updateIce(dt);
    for (const [e, until] of this.marks) if (until <= this.clock || !e.alive) this.marks.delete(e);
    for (const [e, c] of this.chill) if (c.until <= this.clock || !e.alive) this.chill.delete(e);
    if (this.calling.id === 'warden' && this.resolve > 0 && this.clock - this.resolveAt > T.resolve.fade) this.resolve = 0;
    // A Bulwark running out: Mending Ward gives back some of what was left
    if (this.shield > 0 && this.shieldUntil <= this.clock) {
      if (this.shieldKind === 'bulwark' && T.bulwark.mend > 0) H.heal(this.shield * T.bulwark.mend);
      this.shield = 0; this.shieldKind = 'other';
    }
    // Survivor: the rest of a Field Dressing
    if (this.hotUntil > this.clock && (this.hotTick -= dt) <= 0) { this.hotTick = 1; H.heal(H.maxHp() * this.hot); }
    if (this.lineHotUntil > this.clock && (this.lineHotTick -= dt) <= 0) { this.lineHotTick = 1; H.heal(H.maxHp() * this.lineHot); }
    // Shield bubble
    const shielded = this.shield > 0 && this.shieldUntil > this.clock;
    this.shieldMesh.visible = shielded || this.oathUntil > this.clock;
    if (this.shieldMesh.visible) { this.shieldMesh.position.copy(P).setY(P.y + 1); (this.shieldMesh.material as THREE.MeshBasicMaterial).color.set(this.oathUntil > this.clock ? '#e8d08a' : '#9fd8ff'); }
    // The Oath burns everything close
    if (this.oathUntil > this.clock && (this.oathTick -= dt) <= 0) {
      this.oathTick = 1;
      for (const e of H.enemies()) if (e.alive && e.pos.distanceTo(P) < T.oath.r) H.hit(e, H.power() * T.oath.burn, { quiet: true });
      if (T.oath.heal > 0) H.heal(H.maxHp() * T.oath.heal);
    }
    // Wither eats at each foe it's on and stores life; a foe dying under it gives up the rest
    for (const [e, w] of this.wither) {
      if (!e.alive) { if (w.until > this.clock) this.addBlood(T.lifeblood.kill); this.wither.delete(e); continue; }
      if (w.until <= this.clock) { this.wither.delete(e); continue; }
      if ((w.tick -= dt) <= 0) {
        w.tick = 1;
        H.hit(e, H.power() * T.wither.dot * w.n, { quiet: true });
        this.addBlood(T.lifeblood.tick * w.n);
        H.particles.sparks(e.pos.clone().setY(e.pos.y + 1), 4 + w.n * 2, '#8aa040');
      }
    }
    // The raised: each goes for the nearest foe near you (or keeps close), and lies down when its time is up
    for (const th of this.thralls) {
      th.left -= dt; th.swing -= dt;
      const b = th.body;
      let foe: Enemy | null = null, best = 18;
      for (const e of H.enemies()) { const k = e.pos.distanceTo(P); if (e.alive && !e.def.anchored && k < best) { foe = e; best = k; } }
      let moving = 0;
      if (foe) {
        if (Math.hypot(foe.pos.x - b.pos.x, foe.pos.z - b.pos.z) > 1.6) { if (b.stepToward(foe.pos.x, foe.pos.z, 5.5, dt)) moving = 5.5; }
        else {
          b.face(foe.pos.x, foe.pos.z);
          if (th.swing <= 0) {
            th.swing = T.raise.every; b.act = 'attack'; b.actTime = 0; H.hit(foe, H.power() * T.raise.dmg);
            // The struck turn on what struck them, for a while (a boss only now and then)
            if (!foe.isBoss || Math.random() < 0.35) this.drawn.set(foe, { body: b, until: this.clock + 5 });
          }
        }
      } else if (b.pos.distanceTo(P) > 3 && b.stepToward(P.x, P.z, 6, dt)) moving = 6;
      // Left behind (a cliff, a river): up out of the ground beside you again
      if (b.pos.distanceTo(P) > 30) { b.place(P.x + 1, P.y, P.z + 1); H.particles.dust(b.pos.clone().setY(b.pos.y + 0.3), 10); }
      b.update(dt, moving);
    }
    // The hound: to whatever you're fighting, a bite every so often, and home when its time is up
    if (this.hound) {
      const h = this.hound;
      h.left -= dt; h.bite -= dt;
      let foe: Enemy | null = null, best = 18;
      for (const e of H.enemies()) { const k = e.pos.distanceTo(P); if (e.alive && !e.def.anchored && k < best) { foe = e; best = k; } }
      let speed = 0, tx = P.x - Math.sin(H.yaw()) * 1.5, tz = P.z - Math.cos(H.yaw()) * 1.5;
      if (foe) { tx = foe.pos.x; tz = foe.pos.z; }
      const dx = tx - h.pos.x, dz = tz - h.pos.z, d = Math.hypot(dx, dz);
      if (d > (foe ? 1.5 : 0.8)) {
        speed = Math.min(9, d * 3);
        const st = Math.min(d, speed * dt);
        h.pos.x += (dx / d) * st; h.pos.z += (dz / d) * st;
        h.yaw = Math.atan2(dx, dz);
      } else if (foe && h.bite <= 0) {
        h.bite = T.hound.every;
        h.yaw = Math.atan2(dx, dz);
        H.hit(foe, H.power() * T.hound.dmg, { quiet: true });
        if (Math.random() < T.hound.bleed) this.addDot(foe, H.power() * 0.15, 4);
        h.model.setAnim('attack');
        if (!foe.isBoss || Math.random() < 0.35) this.drawn.set(foe, { body: h, until: this.clock + 5 });
      }
      if (h.pos.distanceTo(P) > 30) h.pos.set(P.x + 1, P.y, P.z + 1);
      const gy = H.voxels().groundBelow(h.pos.x, h.pos.y + 2, h.pos.z);
      h.pos.y += (gy - h.pos.y) * Math.min(1, dt * 12);
      h.model.root.position.copy(h.pos);
      h.model.root.rotation.y = h.yaw;
      if (h.model.anim !== 'attack' || h.model.animTime > 0.4) h.model.setAnim(speed > 5 ? 'run' : speed > 0.2 ? 'walk' : 'idle');
      h.model.update(dt, speed);
      if (h.left <= 0 || h.down) this.dismissHound();
    }
    for (const th of this.thralls) if (th.body.down) th.left = 0;
    if (this.thralls.some((t) => t.left <= 0)) {
      for (const t of this.thralls) if (t.left <= 0) { H.particles.dust(t.body.pos.clone().setY(t.body.pos.y + 0.5), 14); H.scene.remove(t.body.model.root); }
      this.thralls = this.thralls.filter((t) => t.left > 0);
    }
    // Sanctuary: everyone of yours on it mends, foes on it burn
    if (this.sanct) {
      const s = this.sanct;
      if (s.until <= this.clock) this.sanct = null;
      else if ((s.tick -= dt) <= 0) {
        s.tick = 1;
        for (const f of H.friends()) if (Math.hypot(f.pos.x - s.at.x, f.pos.z - s.at.z) < T.sanctuary.r && Math.abs(f.pos.y - s.at.y) < 3) this.mendFriend(f, T.sanctuary.heal);
        for (const e of H.enemies()) if (e.alive && Math.hypot(e.pos.x - s.at.x, e.pos.z - s.at.z) < T.sanctuary.r && Math.abs(e.pos.y - s.at.y) < 3) H.hit(e, s.burn, { quiet: true });
        H.particles.sparks(s.at.clone().setY(s.at.y + 0.3), 10, '#fff0b8');
      }
    }
    // Restoration, a second at a time on each friend it was laid on
    for (const h of this.hots) { h.left -= dt; if ((h.tick -= dt) <= 0) { h.tick = 1; h.f.heal(h.per); if (h.f.me) H.cleanse?.(1); } }
    this.hots = this.hots.filter((h) => h.left > 0);
    // Unbroken mends you, and the Vigil mends you and yours, a little each second
    if ((this.unbrokenUntil > this.clock || this.vigilUntil > this.clock) && (this.eliteTick -= dt) <= 0) {
      this.eliteTick = 1;
      if (this.unbrokenUntil > this.clock) H.heal(H.maxHp() * T.unbroken.heal / T.unbroken.secs);
      if (this.vigilUntil > this.clock) for (const f of H.friends()) if (f.pos.distanceTo(P) < T.vigil.r) this.mendFriend(f, T.vigil.heal);
    }
    // Cinder Ward: healing and a burning circle
    if (this.wardUntil > this.clock && (this.wardTick -= dt) <= 0) {
      this.wardTick = 1;
      H.heal(H.maxHp() * T.ward.heal / T.ward.secs);
      H.particles.fire(P.clone().setY(P.y + 0.4));
      for (const e of H.enemies()) if (e.alive && e.pos.distanceTo(P) < T.ward.r) H.hit(e, H.power() * T.ward.burn, { quiet: true });
    }
    // Bleeds
    for (const d of this.dots) {
      d.left -= dt; d.tick -= dt;
      if (d.tick <= 0 && d.e.alive) { d.tick = 1; H.hit(d.e, d.perSec, { quiet: true }); if (this.calling.id === 'reaver') H.heal(H.maxHp() * T.bleed.heal); H.particles.sparks(d.e.pos.clone().setY(d.e.pos.y + 0.6), 4, '#a01a1a'); }
    }
    // Exsanguinate: a bleed outlives what it was in, and finds the next
    if (T.bleed.spread > 0) for (const d of this.dots) {
      if (d.e.alive || d.left <= 0) continue;
      let near: Enemy | null = null, best = T.bleed.spread;
      for (const o of H.enemies()) { const k = o.pos.distanceTo(d.e.pos); if (o.alive && k < best && !this.dots.some((x) => x.e === o)) { near = o; best = k; } }
      if (near) { H.particles.sparks(near.pos.clone().setY(near.pos.y + 0.8), 10, '#a01a1a'); this.dots.push({ e: near, perSec: d.perSec, left: d.left, tick: 1 }); }
    }
    this.dots = this.dots.filter((d) => d.left > 0 && d.e.alive);
    // Bolts and arrows (an arrow's burst field holds its launch delay)
    for (const f of this.flying) {
      if (f.burst !== undefined && f.burst < 0) { f.burst += dt; if (f.burst >= 0) { f.burst = undefined; f.mesh.visible = true; } continue; }
      if (f.mesh.userData.hold > 0) {
        if ((f.mesh.userData.hold -= dt) > 0) continue;
        this.muzzle(f.mesh.position);
        f.mesh.userData.age = 0;
        if (f.mesh.userData.color) H.particles.sparks(f.mesh.position, 5, f.mesh.userData.color);
      }
      f.mesh.visible = true;
      // (small as it leaves the staff, its full size a few blocks out; a bolt of light sheds sparks as it goes)
      if (f.mesh.userData.age !== undefined && f.mesh.userData.size) {
        const age = (f.mesh.userData.age += dt), was = Math.floor((age - dt) * 22);
        f.mesh.scale.setScalar(f.mesh.userData.size * Math.min(1, 0.3 + age * 4.5));
        if (f.mesh.userData.color) { f.mesh.children[1].rotation.z = age * 9; if (Math.floor(age * 22) !== was && age > 0.05) H.particles.sparks(f.mesh.position, 1, f.mesh.userData.color); }
      }
      const to = f.to.pos.clone().setY(f.to.pos.y + 1);
      const d = to.clone().sub(f.mesh.position);
      const step = f.speed * dt;
      if (d.length() <= step || !f.to.alive) {
        if (f.to.alive) {
          // An Ice Lance on a frozen foe (stunned, by frost or anything else) hits far harder
          const frozen = f.lance && f.to.stun > 0;
          H.hit(f.to, f.dmg * (frozen ? T.icelance.frozen : 1), frozen || f.crit || f.label ? { crit: frozen || f.crit, label: f.label } : undefined);
          if (f.mesh.userData.color) H.particles.burst(to, f.mesh.userData.color, f.crit || (f.mesh.userData.size ?? 1) > 1.5 ? 22 : 11);
          if (f.mesh.userData.school) H.struck?.(f.mesh.userData.school, to, f.crit || (f.mesh.userData.size ?? 1) > 1.5);
          if (f.lance) H.particles.burst(to, '#dff6ff', frozen ? 24 : 10);
          if (f.chill) this.addChill(f.to);
          if (f.wither) this.addWither(f.to, 1);
          if (f.stun) f.to.stun = Math.max(f.to.stun, f.stun);
          // Toll Due: the shield springs on to the next foe
          if (f.bounce) {
            let next: Enemy | null = null, best = 8;
            for (const o of H.enemies()) { const k = o.pos.distanceTo(f.to.pos); if (o !== f.to && o.alive && k < best) { next = o; best = k; } }
            if (next) {
              const m = (f.mesh as THREE.Mesh).clone();
              m.position.copy(to); H.scene.add(m);
              this.flying.push({ mesh: m, to: next, speed: f.speed, dmg: f.dmg, stun: f.stun, bounce: f.bounce - 1 });
            }
          }
          if (f.burst) {
            H.particles.burst(to, '#ffb040', 26);
            for (const e of H.enemies()) if (e !== f.to && e.alive && e.pos.distanceTo(f.to.pos) < T.bolt.r) H.hit(e, f.burst);
          }
        }
        // (what the third of them sets off, whether or not there was anything left standing for it to hit)
        if (f.moment) this.moment(f.to);
        if (f.mesh.userData.ice) H.particles.sparks(f.mesh.position, 7, '#dff6ff');
        H.scene.remove(f.mesh);
        f.mesh.userData.done = true;
        continue;
      }
      f.mesh.position.addScaledVector(d.normalize(), step);
      f.mesh.lookAt(to);
    }
    this.flying = this.flying.filter((f) => !f.mesh.userData.done);
    // Things on their way down (a leap landing, a star)
    for (const p of this.pending) {
      p.t -= dt;
      if (p.t > 0) continue;
      H.particles.burst(p.at.clone().setY(p.at.y + 0.5), p.r > 4 ? '#ffe2a0' : '#ff7a50', p.r > 4 ? 60 : 24);
      H.sfx('hitHeavy');
      for (const e of H.enemies()) if (e.alive && e.pos.distanceTo(p.at) < p.r) { H.hit(e, p.dmg); if (p.stun) e.stun = Math.max(e.stun, p.stun); }
    }
    this.pending = this.pending.filter((p) => p.t > 0);
    // Rings fade
    for (const r of this.rings) {
      r.userData.age += dt;
      const k = r.userData.age / r.userData.life;
      (r.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - k) + 0.15;
      if (k >= 1) { H.scene.remove(r); r.userData.done = true; }
    }
    this.rings = this.rings.filter((r) => !r.userData.done);
  }
}
