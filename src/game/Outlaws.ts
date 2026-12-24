import * as THREE from 'three';
import type { Enemy } from '../entities/Enemy';
import { Humanoid, type Appearance } from '../entities/humanoid';
import { OUTLAW_BY_ID, OUTLAW_HOLD, type JobKind, type OutlawCamp } from '../data/outlawCamps';
import { ENEMIES, type EnemyDef, type EnemyType } from '../data/gameplay';
import type { VoxelWorld } from '../world/VoxelWorld';
import type { Site } from '../world/sites';
import type { EventPanel, MapMarker } from '../ui/Hud';
import { campFlame, fireMaterial } from '../world/props';
import { box } from './EventParts';

// The outlaw camps, run (data/outlawCamps.ts says what they are, world/outlawCamps.ts builds them). While a camp's theirs: the
// crew about it, somebody in the cage, their stock, their colours on the pole and a bell. While it's yours: the people you
// let out sat at the fire, two of the watch at the gate, the Charter's blue on the pole, the chest open.
// The crew and the chief are keyed like the open world's creatures (game/SharedMobs.ts), so everyone there fights the same
// ones; the jobs are told to your group as a delve's rooms are.

export interface OutlawHost {
  scene: THREE.Scene;
  voxels: VoxelWorld;
  /** Put a foe down, keyed and shared. */
  spawn(def: EnemyDef, x: number, y: number, z: number): Enemy;
  remove(e: Enemy): void;
  key(list: Enemy[]): void;
  alive(): boolean;
  flag(key: string): unknown;
  setFlag(key: string, value: unknown): void;
  banner(title: string, sub: string): void;
  system(text: string): void;
  say(who: string, text: string): void;
  sound(name: string, v?: number): void;
  reward(xp: number, marks: number, items: string[], why: string): void;
  standing(region: string, n: number): void;
  done(): void;
  share(site: string, i: number, s: number): void;
  fx?: { smoke(at: THREE.Vector3): void; fire(at: THREE.Vector3): void; dust(at: THREE.Vector3): void };
}
type Job = { kind: JobKind; x: number; y: number; z: number; ry: number };
interface Person { who: Humanoid; from: THREE.Vector3; to: THREE.Vector3; t: number; ry: number; name: string; sub: string }
interface JobLive { job: Job; done: boolean; t: number; root: THREE.Group; door?: THREE.Object3D; cloth?: THREE.Mesh; flame?: THREE.Object3D; clapper?: THREE.Object3D }
interface Live {
  site: Site; o: OutlawCamp; phase: 'theirs' | 'chief' | 'yours'; foes: Enemy[]; chief?: Enemy; jobs: JobLive[]; people: Person[];
  rung: boolean; alarm: number; until: number; back: number; wave: Enemy[]; called: boolean; t: number; caged: Person[];
}
/** What's been done at a camp, kept a while after you walk off so that you can come back to it. */
interface Kept { at: number; dead: Set<number>; jobs: Set<number>; rung: boolean }

const NEAR = 78, FAR = 120, KEEP = 12 * 60_000, BACK_IN = 40;
const ROUSED = new Set(['chase', 'windup', 'attack', 'recover']);
const NEEDED: JobKind[] = ['cage', 'stock', 'flag'];
const DO: Record<JobKind, (o: OutlawCamp) => string> = { cage: (o) => `Break the lock and let ${o.captives.length > 1 ? 'them' : o.captives[0].name} out`, stock: (o) => `Set fire to ${o.stock}`, flag: () => 'Pull down their colours', bell: () => 'Cut the bell rope' };
const WATCH: Partial<Appearance> = { tunic: '#2e4a7a', trim: '#d8c890', trousers: '#2e2e38', boots: '#2a2018', hat: 'coif', hatColor: '#9aa2aa', cape: '#2e4a7a' };
const BASE: Appearance = { skin: '#d8a888', hair: '#5a3a22', hairStyle: 1, eyes: '#4a3a2a', tunic: '#6a5a4a', trim: '#a89878', trousers: '#4a4034', boots: '#3a2a1e' } as Appearance;
const SKINS = ['#e8c0a0', '#d8a888', '#c88a62', '#a8704a', '#8a5a3a'], HAIRS = ['#2a1e16', '#5a3a22', '#8a5a2a', '#b08a4a', '#6a6a66'];
const V = (p: [number, number, number]) => new THREE.Vector3(p[0], p[1], p[2]);

/** One of the crew, cut from the region's own foe: its level and health and what it carries; the camp's clothes. */
export function handDef(o: OutlawCamp, throws: boolean): EnemyDef {
  const d = { ...ENEMIES[o.base], ...o.ease }, plain: EnemyDef = { ...d, role: undefined, calls: undefined, callN: undefined, offhand: undefined, phases: undefined, elite: false, scale: 1, blast: undefined, look: o.look, held: o.held as EnemyDef['held'], name: o.hand, attack: 'lunge', windup: 0.55, range: 2.6, cooldown: 1.6, speed: 5.1, aggro: 13, leash: 34, respawn: 1e9 };
  return throws ? { ...plain, name: o.thrower.name, held: 'none', attack: 'cast', bolt: o.thrower.bolt, windup: 1.3, range: 14, cooldown: 3.2, speed: 4.4, aggro: 16, hp: Math.round(d.hp * 0.75) } : plain;
}
function chiefDef(o: OutlawCamp): EnemyDef {
  const d = { ...ENEMIES[o.base], ...o.ease }, c = o.chief, a = c.attack;
  return { ...d, role: undefined, calls: undefined, offhand: undefined, name: c.name, look: c.look, held: c.held as EnemyDef['held'], scale: c.scale ?? 1.12, elite: true, attack: a, bolt: a === 'cast' ? o.thrower.bolt : undefined, shot: a === 'throw' ? o.thrower.bolt : undefined, blast: a === 'throw' ? 2.6 : undefined,
    windup: a === 'slam' || a === 'charge' ? 0.85 : a === 'lunge' ? 0.5 : 1.2, range: a === 'cast' || a === 'throw' ? 14 : a === 'charge' ? 8 : 3, cooldown: a === 'lunge' ? 1.4 : 2.4, speed: 5.4, aggro: 24, leash: 40,
    hp: Math.round(d.hp * 4.2), damage: Math.round(d.damage * 1.35), xp: d.xp * 5, marks: [d.marks[0] * 4, d.marks[1] * 4], respawn: 1e9, phases: c.phases ?? (o.ease ? undefined : [{ at: 0.5, summon: o.base, n: 2, say: `${c.name} whistles, and there\'s somebody else in the tents after all.` }]) };
}

export class Outlaws {
  private live = new Map<string, Live>();
  private kept = new Map<string, Kept>();
  private news = new Map<string, { at: number; jobs: Set<number> }>();
  private readonly sites: Site[];
  constructor(private host: OutlawHost, sites: Site[]) { this.sites = sites.filter((s) => s.act?.kind === 'outlaw'); }

  /** The beginners' camp pays beginners' money. */
  private pay(o: OutlawCamp, n: number): number { return Math.round(n * (o.ease ? 0.35 : 1)); }
  private held(o: OutlawCamp): number { return Math.max(0, Number(this.host.flag('ol:' + o.id) ?? 0) + OUTLAW_HOLD - Date.now()); }

  // ---------------------------------------------------------------- Coming and going
  /** Once a second: camps set up as you come by and put away as you leave. */
  check(P: THREE.Vector3): void {
    for (const s of this.sites) {
      const d = Math.hypot(P.x - s.x, P.z - s.z), L = this.live.get(s.id);
      if (!L && d < NEAR && this.host.voxels.isLoaded(s.x, s.z)) this.open(s);
      else if (L && d > FAR) this.close(L);
    }
  }

  private open(s: Site): void {
    const A = s.act!, X = A.outlaw!, o = OUTLAW_BY_ID[X.id], left = this.held(o);
    const L: Live = { site: s, o, phase: left > 0 ? 'yours' : 'theirs', foes: [], jobs: [], people: [], caged: [], rung: false, alarm: 0, until: Date.now() + left, back: 0, wave: [], called: false, t: 0 };
    this.live.set(s.id, L);
    let k = this.kept.get(s.id);
    if (k && Date.now() - k.at > KEEP) { this.kept.delete(s.id); k = undefined; }
    const n = this.news.get(s.id); this.news.delete(s.id);
    X.jobs.forEach((job, i) => { const J = this.build(L, job, i); L.jobs.push(J); if (L.phase === 'yours' || k?.jobs.has(i) || (n && Date.now() - n.at < KEEP && n.jobs.has(i))) this.settle(L, J); });
    if (L.phase === 'yours') { this.folk(L, true); return; }
    L.rung = !!k?.rung; this.crew(L, k?.dead);
  }

  private crew(L: Live, dead?: Set<number>): void {
    let hands = 0;
    (L.site.act!.spawns ?? []).forEach(([x, y, z, type], i) => {
      const def = type === 'hand' ? handDef(L.o, hands++ % 3 === 2) : { ...ENEMIES[type as EnemyType], respawn: 1e9 };
      if (dead?.has(i)) return;
      const e = this.host.spawn(def, x, y, z); (e as Enemy & { campAt?: number }).campAt = i; L.foes.push(e);
    });
    this.host.key(L.foes);
  }

  private close(L: Live): void {
    if (L.phase !== 'yours') this.kept.set(L.site.id, { at: Date.now(), rung: L.rung, jobs: new Set(L.jobs.flatMap((j, i) => (j.done ? [i] : []))), dead: new Set((L.site.act!.spawns ?? []).flatMap((_s, i) => (L.foes.some((e) => e.alive && (e as Enemy & { campAt?: number }).campAt === i) ? [] : [i]))) });
    for (const e of [...L.foes, ...L.wave, ...(L.chief ? [L.chief] : [])]) this.host.remove(e);
    for (const j of L.jobs) this.host.scene.remove(j.root);
    for (const p of [...L.people, ...L.caged]) this.host.scene.remove(p.who.root);
    this.live.delete(L.site.id);
  }

  // ---------------------------------------------------------------- What there is to see to
  private build(L: Live, job: Job, i: number): JobLive {
    const root = new THREE.Group(), o = L.o, wood = '#5a4028', dark = '#4a3420', iron = '#3a3a40';
    root.position.set(job.x, job.y, job.z); root.rotation.y = job.ry;
    const J: JobLive = { job, done: false, t: 0, root };
    if (job.kind === 'cage') {
      box(root, 2.7, 0.14, 2.7, dark, 0, 0.07, 0); box(root, 2.8, 0.16, 2.8, wood, 0, 2.5, 0); for (const [x, z] of [[-1.25, -1.25], [1.25, -1.25], [-1.25, 1.25], [1.25, 1.25]]) box(root, 0.2, 2.5, 0.2, wood, x, 1.25, z);
      const bars = (g: THREE.Object3D, n: number, w: number) => { for (let b = 0; b < n; b++) box(g, 0.07, 2.3, 0.07, iron, -w / 2 + (b + 0.5) * (w / n), 1.25, 0); box(g, w, 0.09, 0.09, iron, 0, 1.3, 0); };
      for (const [x, z, ry] of [[0, -1.25, 0], [-1.25, 0, Math.PI / 2], [1.25, 0, Math.PI / 2]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; bars(g, 6, 2.3); root.add(g); }
      const hinge = new THREE.Group(), door = new THREE.Group(); hinge.position.set(-1.2, 0, 1.25); door.position.set(1.2, 0, 0); bars(door, 6, 2.3); box(door, 0.26, 0.3, 0.16, '#a8843a', 0.95, 1.3, 0.08); hinge.add(door); root.add(hinge); J.door = hinge;
      box(root, 1.6, 0.1, 0.9, '#c8b070', 0, 0.18, -0.6); // (straw)
    } else if (job.kind === 'stock') {
      for (const [x, y, z, w, h, d, c, r] of [[-0.6, 0.45, -0.4, 1.1, 0.9, 1.0, '#7a5a34', 0.1], [0.65, 0.4, -0.3, 0.9, 0.8, 0.9, '#6a4a2a', -0.2], [0, 0.35, 0.7, 1.2, 0.7, 0.8, '#8a6a40', 0.3], [0, 1.15, -0.3, 0.9, 0.7, 0.8, '#7a5a34', 0.5]] as const) { box(root, w, h, d, c, x, y, z, r); box(root, w + 0.05, 0.08, d + 0.05, dark, x, y + h * 0.3, z, r); }
      box(root, 2.3, 0.07, 1.5, o.cloth, 0.05, 1.56, -0.2, 0.2, 0.06); box(root, 0.06, 0.7, 1.4, o.cloth, 1.15, 1.2, -0.2, 0.2); for (const x of [-0.9, 0.9]) box(root, 0.05, 1.2, 0.05, '#c8b890', x, 0.95, 0.55);
    } else if (job.kind === 'flag') {
      box(root, 0.7, 0.3, 0.7, '#7a756a', 0, 0.15, 0); box(root, 0.16, 6.4, 0.16, wood, 0, 3.3, 0); box(root, 1.5, 0.1, 0.1, dark, 0.6, 6.1, 0); box(root, 0.22, 0.22, 0.22, '#c8a050', 0, 6.6, 0); box(root, 0.03, 5.4, 0.03, '#c8b890', 0.16, 3.4, 0);
      J.cloth = this.cloth(o.cloth); root.add(J.cloth); if (L.phase === 'yours') J.done = true;
    } else {
      for (const x of [-0.7, 0.7]) box(root, 0.16, 2.5, 0.16, wood, x, 1.25, 0); box(root, 1.8, 0.18, 0.2, dark, 0, 2.5, 0); const bell = new THREE.Group(); bell.position.y = 2.4; const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.36, 0.5, 10), new THREE.MeshLambertMaterial({ color: '#b88a3a' })); m.position.y = -0.35; bell.add(m); box(bell, 0.04, 1.1, 0.04, '#d8c8a0', 0, -1.1, 0); root.add(bell); J.clapper = bell;
    }
    this.host.scene.add(root);
    if (job.kind === 'cage' && L.phase !== 'yours') o.captives.forEach((c, n) => { const at = new THREE.Vector3((n - (o.captives.length - 1) / 2) * 0.9, 0.15, -0.1).applyAxisAngle(new THREE.Vector3(0, 1, 0), job.ry).add(root.position); L.caged.push(this.person(c.name, 'Held here', { ...c.look }, at, at, job.ry, n + i)); });
    return J;
  }
  private cloth(color: string): THREE.Mesh { const m = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.9, 0.05), new THREE.MeshLambertMaterial({ color })); m.position.set(0.68, 5.05, 0); m.castShadow = true; return m; }
  private person(name: string, sub: string, look: Partial<Appearance>, from: THREE.Vector3, to: THREE.Vector3, ry: number, n: number): Person {
    let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0; h += n;
    const old = (look.age ?? 0) > 0.8, who = new Humanoid({ ...BASE, skin: SKINS[h % 5], hair: old ? '#c8c4bc' : HAIRS[(h >> 3) % 5], hairStyle: look.frame === 'f' ? 1 : 0, ...look });
    who.setState('idle'); who.root.position.copy(from); who.root.rotation.y = ry; this.host.scene.add(who.root);
    return { who, from: from.clone(), to: to.clone(), t: from.equals(to) ? 1 : 0, ry, name, sub };
  }

  /** A job already done when you got here: how it's left. */
  private settle(L: Live, J: JobLive): void {
    J.done = true; J.t = 99;
    if (J.door) J.door.rotation.y = -1.9;
    if (J.job.kind === 'cage') { for (const p of L.caged) this.host.scene.remove(p.who.root); L.caged = []; if (L.phase !== 'yours') this.folk(L, false); }
    if (J.job.kind === 'stock') this.ash(J);
    if (J.cloth) { if (L.phase === 'yours') (J.cloth.material as THREE.MeshLambertMaterial).color.set('#2e5a9a'); else J.cloth.visible = false; }
    if (J.clapper) J.clapper.visible = false;
  }
  private ash(J: JobLive): void { J.root.clear(); J.flame = undefined; for (const [x, z, w, r] of [[0, 0, 1.9, 0.2], [0.5, 0.4, 1.1, 0.9], [-0.6, -0.3, 1.0, 0.5]]) box(J.root, w, 0.12, w * 0.8, '#1e1a18', x, 0.06, z, r); for (const [x, z, r] of [[0.3, -0.2, 0.5], [-0.4, 0.3, -0.7]]) box(J.root, 1.3, 0.14, 0.16, '#2a2420', x, 0.2, z, r, 0.15); }

  /** The people you let out sit down by the fire; and once the camp's yours, the watch come up to the gate. */
  private folk(L: Live, watch: boolean): void {
    const X = L.site.act!.outlaw!, c = V([L.site.x + 0.5, X.gate[1], L.site.z + 0.5]);
    if (!L.people.some((p) => p.sub !== 'The watch')) L.o.captives.forEach((q, i) => { const to = V(X.folk[i % X.folk.length]); L.people.push(this.person(q.name, 'Out of the cage', q.look, to, to, Math.atan2(c.x - to.x, c.z - to.z), i)); });
    if (watch && !L.people.some((p) => p.sub === 'The watch')) for (const s of [-1, 1]) { const g = V(X.gate), out = Math.atan2(g.x - c.x, g.z - c.z), to = g.clone().add(new THREE.Vector3(Math.cos(out) * s * 1.8, 0, -Math.sin(out) * s * 1.8)); const p = this.person(s < 0 ? 'Charter watchman' : 'Charter watchwoman', 'The watch', { ...WATCH, frame: s < 0 ? 'm' : 'f' }, to, to, out, s); p.who.setHeld('sword'); L.people.push(p); }
  }

  // ---------------------------------------------------------------- Doing it
  private act(L: Live, i: number, mine: boolean): void {
    const J = L.jobs[i], o = L.o; if (!J || J.done || L.phase !== 'theirs') return;
    J.done = true; J.t = 0; const at = J.root.position.clone();
    if (mine) this.host.share(L.site.id, i, 1);
    if (J.job.kind === 'cage') {
      this.host.sound('open'); const X = L.site.act!.outlaw!, c = L.site;
      L.caged.forEach((p, n) => { const to = V(X.folk[n % X.folk.length]); p.from.copy(p.who.root.position); p.to.copy(to); p.t = 0; p.ry = Math.atan2(c.x + 0.5 - to.x, c.z + 0.5 - to.z); p.sub = 'Out of the cage'; L.people.push(p); });
      L.caged = []; o.captives.forEach((q, n) => setTimeout(() => { if (this.live.get(L.site.id) === L) this.host.say(q.name, q.thanks); }, 900 + n * 3800));
    } else if (J.job.kind === 'stock') { J.flame = new THREE.Mesh(campFlame(), fireMaterial()); J.flame.scale.setScalar(2.1); J.flame.position.y = 0.5; J.root.add(J.flame); this.host.fx?.fire(at.clone().setY(at.y + 1)); this.host.sound('flint'); }
    else if (J.job.kind === 'flag') { this.host.sound('cloth'); this.host.fx?.dust(at); }
    else { this.host.sound('cloth'); this.host.system('The bell rope\'s cut. Nobody\'s calling anybody.'); }
    if (mine && NEEDED.includes(J.job.kind)) this.host.reward(this.pay(o, 120), this.pay(o, 6), [], J.job.kind === 'cage' ? `${o.captives.map((c) => c.name).join(' and ')} freed` : J.job.kind === 'stock' ? `Burned: ${o.stock}` : `${o.name}: their colours are down`);
    for (const e of L.foes) if (e.alive && (e.state === 'idle' || e.state === 'wander') && e.pos.distanceTo(at) < 13) e.state = 'chase';
  }
  /** Something a groupmate did here (told the way a delve's rooms are). */
  remote(site: string, i: number, s: number): boolean {
    if (!this.sites.some((x) => x.id === site)) return false;
    if (s !== 1) return true;
    const L = this.live.get(site);
    if (L) this.act(L, i, false); else { const n = this.news.get(site) ?? { at: 0, jobs: new Set<number>() }; n.at = Date.now(); n.jobs.add(i); this.news.set(site, n); }
    return true;
  }

  candidates(P: THREE.Vector3): { label: string; pos: THREE.Vector3; use: () => void }[] {
    const out: { label: string; pos: THREE.Vector3; use: () => void }[] = [];
    for (const L of this.live.values()) {
      if (L.phase !== 'theirs') continue;
      L.jobs.forEach((J, i) => { const p = J.root.position; if (J.done || (J.job.kind === 'bell' && L.rung) || Math.hypot(P.x - p.x, P.z - p.z) > (J.job.kind === 'cage' || J.job.kind === 'stock' ? 3.1 : 2.3) || Math.abs(P.y - p.y) > 3) return; out.push({ label: DO[J.job.kind](L.o), pos: p.clone().setY(p.y + 1.1), use: () => this.act(L, i, true) }); });
    }
    return out;
  }
  /** Is this camp's chest open to you? */
  yours(site: string): boolean { return this.live.get(site)?.phase === 'yours'; }

  // ---------------------------------------------------------------- As it goes
  update(dt: number, P: THREE.Vector3): void {
    for (const L of this.live.values()) {
      L.t += dt; const d = Math.hypot(P.x - L.site.x, P.z - L.site.z);
      for (const J of L.jobs) this.move(J, dt, L);
      for (const p of L.people) { if (p.t < 1) { const len = Math.max(0.1, p.from.distanceTo(p.to)); p.t = Math.min(1, p.t + (dt * 2.6) / len); p.who.root.position.lerpVectors(p.from, p.to, p.t); p.who.root.position.y = this.host.voxels.groundBelow(p.who.root.position.x, p.to.y + 1.5, p.who.root.position.z); p.who.root.rotation.y = Math.atan2(p.to.x - p.from.x, p.to.z - p.from.z); p.who.setState(p.t < 1 ? 'walk' : 'idle'); if (p.t >= 1) p.who.root.rotation.y = p.ry; p.who.update(dt, 2.6); } else p.who.update(dt, 0); }
      for (const p of L.caged) p.who.update(dt, 0);
      if (L.phase === 'theirs') this.theirs(L, d, dt); else if (L.phase === 'chief') { if (L.chief && !L.chief.alive) this.win(L); } else this.ours(L, d, dt);
    }
  }
  private move(J: JobLive, dt: number, L: Live): void {
    if (J.clapper && L.alarm > 0) J.clapper.rotation.z = Math.sin(L.t * 14) * 0.5; else if (J.clapper && !J.done) J.clapper.rotation.z = Math.sin(L.t * 1.3) * 0.03;
    if (J.cloth?.visible) J.cloth.rotation.y = Math.sin(L.t * 1.7) * 0.18;
    if (!J.done || J.t > 90) return;
    J.t += dt;
    if (J.door) J.door.rotation.y = -1.9 * Math.min(1, J.t / 0.6);
    if (J.clapper) J.clapper.position.y = Math.max(0.5, 2.4 - J.t * J.t * 5);
    if (J.cloth && L.phase !== 'yours') { J.cloth.position.y = Math.max(0.35, 5.05 - J.t * 4); if (J.cloth.position.y <= 0.36) { J.cloth.rotation.x = Math.PI / 2; J.cloth.position.y = 0.4; } }
    if (J.flame) { const at = J.root.position; if (Math.random() < dt * 5) this.host.fx?.smoke(at.clone().setY(at.y + 2)); if (J.t > 16) this.ash(J); }
  }

  private theirs(L: Live, d: number, dt: number): void {
    const o = L.o, alive = L.foes.filter((e) => e.alive), bell = L.jobs.find((j) => j.job.kind === 'bell')!;
    if (!L.called && d < 26 && L.caged.length) { L.called = true; const c = o.captives[0]; this.host.say(c.name, c.calls); if (o.captives[1]) setTimeout(() => { if (L.caged.length && this.live.get(L.site.id) === L) this.host.say(o.captives[1].name, o.captives[1].calls); }, 4200); }
    // One of them gets to the bell, if it's still got its rope
    if (!L.rung && !bell.done && alive.length > 1 && alive.some((e) => ROUSED.has(e.state))) {
      if (!L.alarm) { L.alarm = 0.01; this.host.system('Somebody\'s run for the bell. Cut the rope, or there\'ll be more of them.'); }
      const was = Math.floor(L.alarm / 1.6); L.alarm += dt; if (Math.floor(L.alarm / 1.6) !== was) this.host.sound('bell', 0.5);
      if (L.alarm > 9) { L.rung = true; L.alarm = 0; this.host.system(`${o.crew} heard the bell. Two more are coming in off the road.`); this.come(L, 2, L.foes); }
    } else if (L.alarm && (bell.done || !alive.length)) L.alarm = 0;
    if (!alive.length && L.jobs.every((j) => j.done || !NEEDED.includes(j.job.kind))) {
      const at = L.site.act!.outlaw!.chief; L.phase = 'chief'; L.alarm = 0;
      const e = L.chief = this.host.spawn(chiefDef(o), at[0], at[1], at[2]); this.host.key([e]); e.state = 'chase';
      this.host.banner(o.chief.name, o.name); this.host.say(o.chief.name, o.chief.says); this.host.sound('bell'); this.host.fx?.dust(new THREE.Vector3(at[0], at[1], at[2]));
    }
  }
  /** More of them, in from the gate and straight at you. */
  private come(L: Live, n: number, into: Enemy[]): void {
    const g = L.site.act!.outlaw!.gate, X = L.site.act!.spawns!, made: Enemy[] = [];
    for (let i = 0; i < n; i++) { const h = X[i % X.length], e = this.host.spawn(handDef(L.o, i % 3 === 2), h[0] + (into === L.wave ? 0 : 1), h[1], h[2]); (e as Enemy & { campAt?: number }).campAt = 90 + i; e.spawnKey = `${e.def.type}@${into === L.wave ? 'back' : 'bell'}${i}:${Math.floor(g[0])},${Math.floor(g[2])}`; const y = this.host.voxels.groundBelow(g[0] + (i % 3) - 1, g[1] + 3, g[2] + Math.floor(i / 3)); e.pos.set(g[0] + (i % 3) - 1, y, g[2] + Math.floor(i / 3)); e.state = 'chase'; made.push(e); }
    into.push(...made);
  }

  private win(L: Live): void {
    const o = L.o, H = this.host, first = !H.flag('ol:' + o.id);
    L.phase = 'yours'; L.until = Date.now() + OUTLAW_HOLD; L.back = BACK_IN; this.kept.delete(L.site.id);
    H.setFlag('ol:' + o.id, Date.now()); H.setFlag('n:outlaws', Number(H.flag('n:outlaws') ?? 0) + 1);
    H.say(o.chief.name, o.chief.falls); H.banner(`${o.name} is yours`, o.won); H.sound('levelUp');
    H.reward(this.pay(o, first ? 1300 : 420), this.pay(o, first ? 75 : 22), [`bill_${o.id}`], `${o.chief.name} beaten`); H.standing(o.region, first ? 90 : 25); H.done();
    const f = L.jobs.find((j) => j.cloth); if (f?.cloth) { f.cloth.visible = true; f.cloth.rotation.x = 0; f.cloth.position.set(0.68, 5.05, 0); (f.cloth.material as THREE.MeshLambertMaterial).color.set('#2e5a9a'); f.t = 99; }
    this.folk(L, true);
  }

  private ours(L: Live, d: number, dt: number): void {
    const o = L.o;
    // Stop on a minute, and the ones who were out come home
    if (L.back > 0 && this.host.alive()) {
      L.back -= dt; if (d > 40) L.back = 0;
      else if (L.back <= 12 && L.back + dt > 12) this.host.say(o.captives[0].name, 'That wasn\'t all of them. The rest went out this morning, and that\'s them on the road now!');
      else if (L.back <= 0) { this.come(L, 5, L.wave); this.host.banner('They\'ve come home', `Hold ${o.name}`); this.host.sound('bell'); }
    }
    if (L.wave.length && L.wave.every((e) => !e.alive)) { for (const e of L.wave) this.host.remove(e); L.wave = []; this.host.reward(this.pay(o, 650), this.pay(o, 40), [], `${o.name} held`); this.host.banner(`${o.name} held`, 'They won\'t try that again today.'); this.host.sound('levelUp'); this.host.done(); }
    // And in half an hour it's theirs again
    if (Date.now() > L.until && !L.wave.length) {
      if (d < 34 && Date.now() < L.until + 10 * 60_000) return; // (not while you're sat at the fire)
      const s = L.site; this.close(L); if (d < NEAR) this.open(s);
    }
  }

  // ---------------------------------------------------------------- Telling you about it
  panel(P: THREE.Vector3): EventPanel | null {
    for (const L of this.live.values()) {
      if (Math.hypot(P.x - L.site.x, P.z - L.site.z) > 36) continue;
      const o = L.o;
      if (L.phase === 'chief') return { kind: 'event', title: o.name, goal: `Beat ${o.chief.name}.`, progress: L.chief ? 1 - L.chief.hp / L.chief.def.hp : 0, count: '' };
      if (L.phase === 'yours') { if (!L.wave.length) continue; const n = L.wave.filter((e) => !e.alive).length; return { kind: 'event', title: o.name, goal: 'Hold the camp. The rest of them have come home.', progress: n / L.wave.length, count: `${n} of ${L.wave.length}` }; }
      const todo = L.jobs.filter((j) => NEEDED.includes(j.job.kind)), left = todo.filter((j) => !j.done).map((j) => (j.job.kind === 'cage' ? 'open the cage' : j.job.kind === 'stock' ? `burn ${o.stock}` : 'pull down their colours')), foes = L.foes.length || 1, down = L.foes.filter((e) => !e.alive).length, up = foes - down;
      const parts = [...(up ? [`beat the crew (${up} left)`] : []), ...left]; const text = parts.join(', ');
      return { kind: 'event', title: o.name, goal: text ? text[0].toUpperCase() + text.slice(1) + '.' : '', progress: (down + todo.filter((j) => j.done).length * 2) / (foes + todo.length * 2), count: `${todo.filter((j) => j.done).length + (up ? 0 : 1)} of 4` };
    }
    return null;
  }
  plates(): { x: number; y: number; z: number; name: string; sub: string }[] { const out = []; for (const L of this.live.values()) for (const p of [...L.people, ...L.caged]) out.push({ x: p.who.root.position.x, y: p.who.root.position.y + 2.3, z: p.who.root.position.z, name: p.name, sub: p.sub }); return out; }
  /** On the map once you've found it: whose it is, and for how long. */
  markers(): MapMarker[] {
    const out: MapMarker[] = [];
    for (const s of this.sites) { if (!this.host.flag('found:' + s.id)) continue; const o = OUTLAW_BY_ID[s.act!.outlaw!.id], left = this.held(o); out.push({ x: s.x, z: s.z, kind: left > 0 ? 'poi' : 'elite', label: left > 0 ? `${o.name} (yours for ${Math.max(1, Math.round(left / 60_000))} min)` : `${o.name} (outlaw camp)` }); }
    return out;
  }
}
