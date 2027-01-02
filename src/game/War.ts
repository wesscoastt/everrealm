import { ALL_LOGS } from '../data/woodsAndOres';
import * as THREE from 'three';
import { Npc } from '../entities/Npc';
import { Enemy } from '../entities/Enemy';
import type { EventDef } from '../data/activities';
import { ENEMIES, type EnemyDef } from '../data/gameplay';
import type { Hazard } from '../data/hazards';
import type { NpcDef } from '../data/npcs';
import { armWar } from '../data/warEvents';
import { SENTRY, sentryId } from '../data/warFoes';
import { CAMPAIGN, CAMPS, HOLD, HOLDS, MEDAL_MERIT, SIDE, SIDES, TIERS, campaignEnd, campaignOf, hourly, inWar, ownerAt, sealAt, standings, takings, truce, warKey, warScore, warTaking, type Hold, type Side, type Taking, type WarScore } from '../data/war';
import { B } from '../world/blocks';
import { ENGINE_U, ENGINE_V, GATE, SEAL_AT, YARD_U, at as spot } from '../world/debatable';
import type { VoxelWorld } from '../world/VoxelWorld';
import type { MapMarker } from '../ui/Hud';

// THE WAR IN THE DEBATABLE LAND, as you're in it (docs/DEBATABLE.md; the rules are data/war.ts, the fights data/warEvents.ts, the ground
// world/debatable.ts). Who holds what is worked out the same by everyone from the hour and from what players have taken; this shows it:
// colours on the poles, people on the walls, gates shut to whoever they're shut to. It has the ram and the stone-thrower, a Seal carried
// home on foot, what you've earned, and the other players who are out to stop you.

/** An event of the war's that's running here (the part of game/Activities.ts LiveEvent this needs). */
export interface Siege { def: EventDef; work: number; begun: boolean; gated?: boolean }
export interface Rival { id: number; name: string; x: number; y: number; z: number; riding: boolean }
export interface WarHost {
  scene: THREE.Scene; voxels: VoxelWorld;
  at(): THREE.Vector3; alive(): boolean; now(): number; online(): boolean;
  riding(): boolean; dismount(): void; hp(): number;
  flag(k: string): unknown; setFlag(k: string, v: unknown): void;
  count(item: string): number; take(item: string, n: number): boolean; give(item: string, n: number): void;
  system(t: string): void; banner(t: string, s: string): void; read(title: string, body: string): void;
  sound(n: 'hitHeavy' | 'quest' | 'coin' | 'fail' | 'bell' | 'levelUp' | 'open'): void; shake(n: number): void;
  dust(at: THREE.Vector3): void;
  addMarks(n: number): void; addXp(n: number): void; persist(): void;
  addNpc(n: Npc): void; removeNpc(n: Npc): void; addEnemy(e: Enemy): void; removeEnemy(e: Enemy): void;
  hazards(add: Hazard[], remove: string[]): void;
  /** The war's fights near here, and a stroke of work done on one (told to the realm if it's shared). */
  live(): Siege[]; work(s: Siege): void;
  /** A one-off told to the realm for everybody: this state set. */
  tell(id: string, key: string): void;
  rivals(): Rival[]; send(m: { t: string } & Record<string, unknown>): void;
  hurt(share: number, from: Enemy): void;
}

const LOGS = ALL_LOGS;
const RAM_LOGS = 4, ENGINE_IRON = 3;
const SEE = 210, NEAR_GATE = 130;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const mat = (c: string) => new THREE.MeshLambertMaterial({ color: c });
function box(g: THREE.Object3D, w: number, h: number, d: number, c: string, x: number, y: number, z: number): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); g.add(m); return m;
}
/** What everybody's wearing this fortnight. */
interface Post { hold: Hold; root: THREE.Group; cloths: THREE.Mesh[]; side: Side | null; men: Npc[]; manned: Side | null }

export class War {
  /** How the campaign before this one came out, for the realm's chronicle. */
  lastEnding(): { n: number; o: string; s: number[] } | null { const n = this.n - 1; if (n < 1) return null; const sc = warScore(campaignEnd(n) - 1, takings(this.keys, n)), o = standings(sc); return { n, o: o.join(''), s: o.map((k) => Math.round(sc[k])) }; }
  private log: Taking[] = [];
  private keys = new Set<string>();
  private posts = new Map<string, Post>();
  private owners = new Map<string, Side>();
  private n = 0;
  private slow = 0;
  private swing = 0;
  private throwAt = 0;
  private rams = new Map<string, THREE.Group>();
  private engines = new Map<string, THREE.Group>();
  private shots: { m: THREE.Mesh; from: THREE.Vector3; to: THREE.Vector3; t: number; s: Siege }[] = [];
  private arrows = new Set<string>();
  /** Whose Seal you've got under your arm. */
  carrying: Side | null = null;
  private sealMesh: THREE.Group | null = null;
  private seals = new Map<string, THREE.Group>();
  private proxies = new Map<number, Enemy>();
  private sides = new Map<number, Side>();
  private told: Side | null | undefined;
  private hpTold = 0;
  private wasOnline = false;
  private memo: { k: string; s: WarScore } | null = null;
  /** Whether the realm keeps the war itself (server/war.mjs): then its word is the whole of it. */
  private kept = false;
  private struckBy: { id: number; at: number } | null = null;
  private wasAlive = true;

  constructor(private h: WarHost) {
    this.n = campaignOf(h.now());
    const kept = h.flag('warLog'); if (Array.isArray(kept)) for (const k of kept) if (typeof k === 'string' && warTaking(k)) this.keys.add(k);
    this.sort();
  }

  // ---------------------------------------------------------------- Who holds what
  side(): Side | null { const f = this.h.flag('warSide') as { n: number; s: Side } | undefined; return f && f.n === campaignOf(this.h.now()) ? f.s : null; }
  owner(id: string): Side { return this.owners.get(id) ?? ownerAt(HOLD[id], this.h.now(), this.log); }
  merit(): number { const f = this.h.flag('warMerit') as { n: number; m: number } | undefined; return f && f.n === campaignOf(this.h.now()) ? f.m : 0; }
  campaign(): number { return campaignOf(this.h.now()); }
  held(s: Side): Hold[] { return HOLDS.filter((h) => this.owner(h.id) === s); }
  sealOf(s: Side): Side { return sealAt(s, this.h.now(), this.log); }
  /** The score so far (worked out afresh when an hour turns or a place changes hands). */
  score(): WarScore {
    const now = this.h.now(), k = `${Math.floor(now / 3_600_000)}:${this.log.length}:${this.n}`;
    if (this.memo?.k !== k) this.memo = { k, s: warScore(now, this.log) };
    return this.memo.s;
  }
  private sort(): void {
    this.log = takings(this.keys, this.n);
    for (const h of HOLDS) this.owners.set(h.id, ownerAt(h, this.h.now(), this.log));
  }
  /** Takings heard of: from the realm (all it knows), or one of your own. The last campaign's are kept to settle up by. */
  learn(list: string[], all = false): void {
    const good = list.filter((k) => warTaking(k));
    if (all && this.kept) this.keys = new Set(good); else for (const k of good) this.keys.add(k);
    const old = this.n - 1; for (const k of this.keys) if (campaignOf(warTaking(k)!.at) < old) this.keys.delete(k);
    this.sort();
    this.h.setFlag('warLog', [...this.keys].slice(-900));
  }
  /** Take a side for the fortnight. */
  join(s: Side): void {
    this.h.setFlag('warSide', { n: this.campaign(), s }); this.h.setFlag('warMerit', { n: this.campaign(), m: 0 }); this.h.setFlag('warPaid', { n: this.campaign(), t: 0 });
    this.told = undefined; this.h.banner(`You’ve joined ${SIDE[s].name}`, 'Until this campaign’s done'); this.h.sound('quest'); this.h.persist();
  }
  earn(n: number): void {
    if (!this.side()) return;
    const m = this.merit() + n; this.h.setFlag('warMerit', { n: this.campaign(), m });
    const t = TIERS.find((q) => q.merit > m - n && q.merit <= m);
    this.h.system(`Merit in the war: ${m}.${t ? ' There’s pay waiting for you with your side’s quartermaster.' : ''}`);
  }
  /** What the quartermaster owes you: the next tier you've reached and not been paid. */
  owed(): number { const p = this.h.flag('warPaid') as { n: number; t: number } | undefined, t = p && p.n === this.campaign() ? p.t : 0; return t < TIERS.length && TIERS[t].merit <= this.merit() ? t : -1; }
  pay(): string {
    const t = this.owed(), s = this.side(); if (t < 0 || !s) return 'You’re paid up.';
    const T = TIERS[t]; this.h.setFlag('warPaid', { n: this.campaign(), t: t + 1 }); this.h.addMarks(T.marks); this.h.sound('coin');
    if (t === 0 && !this.h.flag('warCloak')) { this.h.setFlag('warCloak', 1); this.h.give('cape_moor', 1); }
    if (t === 2 && !this.h.flag('warBan:' + s)) { this.h.setFlag('warBan:' + s, 1); this.h.give('furn_war_' + s, 1); }
    if (t === 3) this.h.setFlag('warSong', 1);
    this.h.persist(); return T.say;
  }
  /** Your share of what your side's farms, mills and pits have sent in: once a day. */
  shareReady(): boolean { const s = this.side(); return !!s && this.merit() > 0 && this.h.flag('warShare') !== Math.floor(this.h.now() / 86_400_000) && this.held(s).some((h) => h.kind !== 'keep'); }
  share(): string {
    const s = this.side(); if (!s || !this.shareReady()) return 'Nothing in yet.';
    this.h.setFlag('warShare', Math.floor(this.h.now() / 86_400_000));
    const got: string[] = [], n = (k: string) => this.held(s).filter((h) => h.kind === k).length * 3;
    for (const [k, item, name] of [['farm', 'bread', 'loaves'], ['mill', 'elder_logs', 'elder logs'], ['pit', 'iron_ore', 'iron ore']] as const) { const q = n(k); if (q) { this.h.give(item, q); got.push(`${q} ${name}`); } }
    this.h.persist(); return got.join(', ');
  }

  // ---------------------------------------------------------------- What the event code asks (game/Activities.ts)
  /** Whether one of the war's fights can start for you here and now. */
  eligible(def: EventDef): boolean {
    const w = def.war!, me = this.side(); if (!me || me !== w.side || this.carrying) return false;
    if (this.h.live().some((l) => l.def.war!.hold === w.hold)) return false;
    return (this.owner(w.hold) === me) === (w.kind === 'hold');
  }
  reach(def: EventDef): number { return def.war!.kind === 'hold' ? 22 : HOLD[def.war!.hold].kind === 'keep' ? 56 : 30; }
  arm(def: EventDef): void {
    const w = def.war!, own = this.owner(w.hold);
    // (who comes to take a place back: whichever of the others is doing worse and wants it more)
    const foe = w.kind === 'take' ? (own === w.side ? SIDES.find((s) => s !== w.side)! : own) : SIDES.filter((s) => s !== w.side).sort((a, b) => this.held(a).length - this.held(b).length)[0];
    armWar(def, foe, this.h.now());
  }
  medal(def: EventDef, m: 'Gold' | 'Silver' | 'Bronze'): void { this.earn(MEDAL_MERIT[m] * (HOLD[def.war!.hold].kind === 'keep' && def.war!.kind === 'take' ? 2 : 1)); }
  private warned = new Map<string, number>();
  /** Another side's fight, heard of: you're told once, if it's one of yours they're at. */
  heard(def: EventDef): void {
    const w = def.war!, me = this.side(), P = this.h.at(); if (!me || w.kind !== 'take' || this.owner(w.hold) !== me || !inWar(P.x, P.z)) return;
    if (this.h.now() - (this.warned.get(def.id) ?? 0) < 600_000) return; this.warned.set(def.id, this.h.now());
    this.h.banner(`${HOLD[w.hold].name} is being attacked`, `${cap(SIDE[w.side].name)} is at it now`); this.h.sound('bell');
  }

  // ---------------------------------------------------------------- Every frame
  update(dt: number): void {
    const P = this.h.at(), here = inWar(P.x, P.z), now = this.h.now();
    this.swing -= dt; this.throwAt -= dt;
    if ((this.slow -= dt) <= 0) { this.slow = 0.5; this.tick(P, here, now); }
    if (!here && !this.posts.size) return;
    const t = now / 1000;
    for (const p of this.posts.values()) for (const [i, c] of p.cloths.entries()) c.rotation.y = Math.sin(t * 1.7 + i + p.hold.x) * 0.14;
    for (const s of [...this.shots]) {
      s.t += dt / 1.7; const k = Math.min(1, s.t);
      s.m.position.lerpVectors(s.from, s.to, k); s.m.position.y += Math.sin(k * Math.PI) * 17; s.m.rotation.x += dt * 5;
      if (k >= 1) { this.h.scene.remove(s.m); this.shots.splice(this.shots.indexOf(s), 1); this.blow(s.s, 'The stone hits the gate.'); }
    }
    for (const e of this.engines.values()) { const arm = e.getObjectByName('arm'); if (arm) arm.rotation.x += ((this.throwAt > 5.4 ? -1.1 : 0.55) - arm.rotation.x) * Math.min(1, dt * (this.throwAt > 5.4 ? 14 : 1.4)); }
    for (const r of this.rams.values()) { const b = r.getObjectByName('beam'); if (b) b.position.z += ((this.swing > 1.05 ? 1.7 : 0) - b.position.z) * Math.min(1, dt * (this.swing > 1.05 ? 16 : 3)); }
    if (this.sealMesh) this.sealMesh.position.set(P.x, P.y + 2.5 + Math.sin(t * 2) * 0.06, P.z);
    if (this.carrying) {
      if (!this.h.alive()) this.drop('You’ve dropped the Seal. It’ll be back on its plinth by now: there’s a boy who does it.');
      else if (!here) this.drop('The Seal doesn’t leave the Debatable Land. Somebody takes it off you, quite politely, and carries it back.');
      else if (this.h.riding()) { this.h.dismount(); this.h.system('You can’t ride with that. It’s forty pounds of silver.'); }
    }
    this.rivals(dt, P, here);
  }

  private tick(P: THREE.Vector3, here: boolean, now: number): void {
    const on = this.h.online(); if (on !== this.wasOnline) { this.wasOnline = on; this.told = undefined; if (!on) this.sides.clear(); }
    // A campaign's end, and what's owed for it
    if (campaignOf(now) !== this.n) { this.n = campaignOf(now); this.memo = null; this.sort(); }
    this.settleUp();
    const me = this.side();
    if (on && me !== this.told) { this.told = me; this.h.send({ t: 'warSide', s: me ?? '' }); }
    // Places changing hands, with the hour or by somebody's doing
    for (const h of HOLDS) {
      const o = ownerAt(h, now, this.log), was = this.owners.get(h.id); if (o === was) continue;
      this.owners.set(h.id, o); if (here && was) this.h.system(o === me ? `${h.name} is yours now.` : `${h.name} is ${SIDE[o].name}’s now.`);
    }
    const live = this.h.live();
    for (const h of HOLDS) {
      const d = Math.hypot(P.x - h.x, P.z - h.z), p = this.posts.get(h.id);
      if (d < SEE && this.h.voxels.isLoaded(h.x, h.z)) this.show(p ?? this.raise(h), live, d); else if (p && d > SEE + 20) this.strike(p);
      if (h.kind === 'keep' && d < NEAR_GATE) this.gate(h, live, me, P);
    }
    this.siegeWorks(live); this.showSeals(P);
  }

  /** The last campaign's result, once, if you had a hand in it. */
  private settleUp(): void {
    const f = this.h.flag('warSide') as { n: number; s: Side } | undefined, m = this.h.flag('warMerit') as { n: number; m: number } | undefined;
    if (!f || f.n >= this.n || this.h.flag('warDone') === f.n) return;
    this.h.setFlag('warDone', f.n); if (!m || m.n !== f.n || m.m < TIERS[0].merit) return;
    // (only the campaign just gone can still be counted up; longer ago than that, it's paid as a loss)
    const recent = f.n === this.n - 1, sc = recent ? warScore(campaignEnd(f.n) - 1, takings(this.keys, f.n)) : null, st = sc ? standings(sc) : null, won = st?.[0] === f.s;
    const marks = won ? 1500 : st?.[1] === f.s ? 800 : 500; this.h.addMarks(marks); if (won) this.h.setFlag('warWon', Number(this.h.flag('warWon') ?? 0) + 1);
    this.h.read('The end of the campaign', [
      sc && st ? `The fortnight’s up, and the clerks at Threap have added it.\n\n${st.map((s, i) => `${i + 1}. ${cap(SIDE[s].name)}, ${sc[s]}`).join('\n')}` : 'The campaign you signed on for finished while you were away.',
      won ? 'You won. There’s been a parade, and somebody’s lent you a horse for it.' : 'You didn’t win. Everybody agrees it was very close, and that the other lot cheated.',
      `${SIDE[f.s].marshal} has sent you ${marks} marks and your thanks. A new campaign’s started, and you can sign with anybody you like.`,
    ].join('\n\n')); this.h.persist();
  }

  // ---------------------------------------------------------------- Colours, sentries, gates
  private raise(h: Hold): Post {
    const root = new THREE.Group(), cloths: THREE.Mesh[] = [];
    const pole = (x: number, y: number, z: number, H: number, w: number, d: number) => {
      const g = new THREE.Group(); g.position.set(x, y, z); box(g, 0.16, H, 0.16, '#5a4228', 0, H / 2, 0); box(g, 0.28, 0.14, 0.28, '#c8a050', 0, H, 0);
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.05, d, w).translate(0, 0, w / 2 + 0.06), mat('#ffffff')); c.position.y = H - d / 2 - 0.15; g.add(c); cloths.push(c); root.add(g);
    };
    pole(h.x + 0.5, h.y, h.z + 0.5, 7.5, 2.2, 1.4);
    if (h.kind === 'keep') { const G = GATE[h.id]; for (const v of [-(G.half + 2.6), G.half + 2.6]) { const q = spot(h, G.u + 5, v); pole(q.x + 0.5, h.y, q.z + 0.5, 6.4, 1.3, 2.6); } }
    this.h.scene.add(root);
    const p: Post = { hold: h, root, cloths, side: null, men: [], manned: null }; this.posts.set(h.id, p); return p;
  }
  private show(p: Post, live: Siege[], d: number): void {
    const o = this.owner(p.hold.id); if (p.side !== o) { p.side = o; for (const c of p.cloths) (c.material as THREE.MeshLambertMaterial).color.set(SIDE[o].color); }
    const fight = live.some((l) => l.def.war!.hold === p.hold.id); p.root.children[0].visible = !fight;
    // Three on watch, of whoever has it; when it's fought for, they're in the fight
    const want = d < 110 && !fight ? o : null; if (p.manned === want) return;
    for (const m of p.men) this.h.removeNpc(m); p.men = []; p.manned = want; if (!want) return;
    for (let i = 0; i < 3; i++) { const a = 0.9 + i * 2.1, q = spot(p.hold, Math.cos(a) * 6.5, Math.sin(a) * 6.5), out = spot(p.hold, Math.cos(a) * 12, Math.sin(a) * 12);
      const def: NpcDef = { id: sentryId(p.hold.id, i), ...SENTRY[want][i], schedule: [{ from: 0, to: 24, at: [q.x + 0.5, q.z + 0.5], face: [out.x, out.z], anim: 'idle', y: p.hold.y } as NpcDef['schedule'][number]] };
      const n = new Npc(def, this.h.voxels); p.men.push(n); this.h.addNpc(n); }
  }
  private strike(p: Post): void { this.h.scene.remove(p.root); for (const m of p.men) this.h.removeNpc(m); this.posts.delete(p.hold.id); }

  /** A keep's gate, up or down: shut to you if it's somebody else's and you've taken a side, till you've had it down. */
  private gate(h: Hold, live: Siege[], me: Side | null, P: THREE.Vector3): void {
    const G = GATE[h.id], V = this.h.voxels, m = spot(h, G.u, 0); if (!V.isLoaded(m.x, m.z)) return;
    const [gx, gz] = h.gate!, u = (P.x - h.x - 0.5) * gx + (P.z - h.z - 0.5) * gz, v = -(P.x - h.x - 0.5) * gz + (P.z - h.z - 0.5) * gx;
    const s = live.find((l) => l.def.war!.hold === h.id && l.def.war!.kind === 'take'), inside = u < G.u + 0.5 && Math.hypot(u, v) < 36 && Math.abs(P.y - h.y) < 24, inWay = Math.abs(u - G.u) < 1.6 && Math.abs(v) < G.half + 1.6;
    const shut = !!me && this.owner(h.id) !== me && !(s?.begun && !s.gated) && !inside && !this.carrying, isShut = V.get(m.x, h.y, m.z) !== B.Air;
    if (shut === isShut || (shut && inWay)) return;
    for (let a = -G.half; a <= G.half; a++) for (let y = 0; y < G.high; y++) { const q = spot(h, G.u, a); if (shut) { if (V.get(q.x, h.y + y, q.z) === B.Air) V.set(q.x, h.y + y, q.z, y === 1 || y === G.high - 1 ? B.OakLog : B.DarkPlanks); } else if ([B.OakLog, B.DarkPlanks].includes(V.get(q.x, h.y + y, q.z))) V.set(q.x, h.y + y, q.z, B.Air); }
  }

  // ---------------------------------------------------------------- The ram and the stone-thrower
  private pos(h: Hold, u: number, v: number, up = 0): THREE.Vector3 { const q = spot(h, u, v); return new THREE.Vector3(q.x + 0.5, h.y + up, q.z + 0.5); }
  private feeds(h: Hold, kind: 'mill' | 'pit'): boolean { const me = this.side(); return HOLDS.some((o) => o.kind === kind && this.owner(o.id) === me && Math.hypot(o.x - h.x, o.z - h.z) < 420); }
  private siegeWorks(live: Siege[]): void {
    const on = new Set(live.filter((l) => l.begun && l.gated).map((l) => l.def.war!.hold));
    for (const l of live) {
      const id = l.def.war!.hold, h = HOLD[id]; if (!on.has(id)) continue;
      if (l.work > 0 && !this.rams.has(id)) this.buildRam(h); // (somebody else has it up already)
      if (!this.arrows.has(id)) {
        this.arrows.add(id); const G = GATE[id];
        this.h.hazards([[2.5, -2], [4.5, 2.2], [7, -0.6]].map(([u, v], i): Hazard => { const q = this.pos(h, G.u + u, v); return { id: `war-${id}${i}`, kind: 'rockfall', x: q.x, z: q.z, r: 2.4, y: h.y, every: 7.5, windup: 1.7, first: 3 + i * 2.5 }; }), []);
      }
    }
    for (const id of [...this.arrows]) if (!on.has(id)) { this.arrows.delete(id); this.h.hazards([], [0, 1, 2].map((i) => `war-${id}${i}`)); }
    for (const m of [this.rams, this.engines]) for (const [id, g] of [...m]) if (!on.has(id) && !live.some((l) => l.def.war!.hold === id)) { this.h.scene.remove(g); m.delete(id); }
  }
  private buildRam(h: Hold): void {
    const g = new THREE.Group(), G = GATE[h.id]; g.position.copy(this.pos(h, G.u + 4.2, 0)); g.rotation.y = Math.atan2(-h.gate![0], -h.gate![1]);
    for (const x of [-1.1, 1.1]) for (const z of [-1.6, 1.6]) { box(g, 0.2, 2.6, 0.2, '#6a4a2a', x, 1.3, z); const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 14).rotateZ(Math.PI / 2), mat('#4a3420')); w.position.set(x * 1.18, 0.42, z); g.add(w); }
    for (const x of [-1, 1]) { const r = box(g, 1.7, 0.12, 4.2, '#7a5a34', x * 0.66, 2.95, 0); r.rotation.z = -x * 0.62; }
    const beam = new THREE.Group(); beam.name = 'beam'; box(beam, 0.5, 0.5, 4.4, '#8a6238', 0, 1.35, 0.3); box(beam, 0.64, 0.64, 0.6, '#4a4a4e', 0, 1.35, 2.6); g.add(beam);
    this.h.scene.add(g); this.rams.set(h.id, g);
  }
  private buildEngine(h: Hold): void {
    const g = new THREE.Group(), G = GATE[h.id]; g.position.copy(this.pos(h, G.u + ENGINE_U, ENGINE_V)); g.position.y = this.h.voxels.groundBelow(g.position.x, h.y + 20, g.position.z, true);
    const to = this.pos(h, G.u, 0); g.rotation.y = Math.atan2(to.x - g.position.x, to.z - g.position.z);
    for (const x of [-0.9, 0.9]) { box(g, 0.24, 0.3, 4.2, '#6a4a2a', x, 0.3, 0); box(g, 0.2, 2.2, 0.24, '#6a4a2a', x, 1.4, 0.3); } box(g, 2.2, 0.24, 0.24, '#5a3c22', 0, 2.5, 0.3); box(g, 2.0, 0.24, 0.24, '#5a3c22', 0, 0.3, -1.8);
    const arm = new THREE.Group(); arm.name = 'arm'; arm.position.set(0, 1.1, 0.2); arm.rotation.x = 0.55; box(arm, 0.22, 0.22, 3.4, '#8a6238', 0, 0, -1.5); box(arm, 0.8, 0.24, 0.7, '#4a3420', 0, 0.1, -3.2); g.add(arm);
    this.h.scene.add(g); this.engines.set(h.id, g);
  }
  private spend(what: 'logs' | 'iron'): boolean {
    if (what === 'iron') return this.h.count('iron_ore') >= ENGINE_IRON && this.h.take('iron_ore', ENGINE_IRON);
    if (LOGS.reduce((n, l) => n + this.h.count(l), 0) < RAM_LOGS) return false;
    let left = RAM_LOGS; for (const l of LOGS) { const n = Math.min(left, this.h.count(l)); if (n && this.h.take(l, n)) left -= n; } return left <= 0;
  }
  private blow(s: Siege, say?: string): void {
    if (!s.gated) return; const h = HOLD[s.def.war!.hold], G = GATE[h.id], n = s.def.siege!;
    this.h.sound('hitHeavy'); this.h.shake(0.3); for (let i = 0; i < 4; i++) this.h.dust(this.pos(h, G.u + 0.8, (i - 1.5) * 1.1, 1 + i * 0.6));
    this.h.work(s); if (s.work >= n) { this.h.shake(0.6); for (let i = 0; i < 9; i++) this.h.dust(this.pos(h, G.u, (i % 5) - 2, i * 0.5)); this.h.banner('The gate’s down', `${h.name} · in you go`); } else if (say) this.h.system(say);
  }
  /** What there is to do where you're standing. */
  candidates(P: THREE.Vector3): { label: string; pos: THREE.Vector3; use: () => void }[] {
    const out: { label: string; pos: THREE.Vector3; use: () => void }[] = []; if (!inWar(P.x, P.z)) return out;
    const near = (q: THREE.Vector3, r: number) => Math.hypot(P.x - q.x, P.z - q.z) < r && Math.abs(P.y - q.y) < 4, add = (q: THREE.Vector3, label: string, use: () => void, up = 1.6) => out.push({ label, pos: q.clone().setY(q.y + up), use });
    for (const s of this.h.live()) {
      if (!s.begun || !s.gated) continue; const h = HOLD[s.def.war!.hold], G = GATE[h.id], yard = this.pos(h, G.u + YARD_U, 5), pitch = this.pos(h, G.u + ENGINE_U, ENGINE_V);
      if (!this.rams.has(h.id)) { const free = this.feeds(h, 'mill'); if (near(yard, 4)) add(yard, free ? 'Build a ram (your mill’s sent the timber)' : `Build a ram (${RAM_LOGS} logs, any kind)`, () => { if (!free && !this.spend('logs')) { this.h.system(`A ram takes ${RAM_LOGS} logs. If your side held a mill near here there’d be timber waiting.`); return; } this.buildRam(h); this.h.sound('open'); this.h.system('It’s ugly and it rolls. Get it to the gate, and watch the top of the wall: they’ll be dropping things.'); }); }
      else { const r = this.pos(h, G.u + 4.2, 0); if (near(r, 3.4)) add(r, this.swing > 0 ? 'Haul it back' : 'Swing the ram', () => { if (this.swing > 0) return; this.swing = 1.4; this.blow(s); }); }
      if (!this.engines.has(h.id)) { const free = this.feeds(h, 'pit'); if (near(pitch, 5)) add(pitch, free ? 'Build a stone-thrower (your pit’s sent the iron)' : `Build a stone-thrower (${ENGINE_IRON} iron ore)`, () => { if (!free && !this.spend('iron')) { this.h.system(`It wants ${ENGINE_IRON} iron ore for the pins. If your side held a pit near here you’d have it for nothing.`); return; } this.buildEngine(h); this.h.sound('open'); this.h.system('Slower than a ram, and nobody can drop anything on you.'); }); }
      else { const e = this.engines.get(h.id)!.position; if (near(e, 3.6)) add(e, this.throwAt > 0 ? 'Winding it back' : 'Loose the stone-thrower', () => {
        if (this.throwAt > 0) return; this.throwAt = 6; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5), mat('#7a7a76')); this.h.scene.add(m); this.h.sound('open');
        this.shots.push({ m, from: e.clone().setY(e.y + 3), to: this.pos(h, G.u, 0, 2), t: 0, s }); }); }
    }
    // Seals: theirs, if you've just taken the keep it's in; and home with it
    const me = this.side(); if (!me) return out;
    if (!this.carrying) for (const s of SIDES) { if (s === me || this.sealOf(s) !== s) continue; const k = HOLD[SIDE[s].home], q = this.sealSpot(s); if (this.owner(k.id) === me && near(q, 3.2)) add(q, `Take ${SIDE[s].name}’s Seal`, () => { this.carrying = s; this.showSeal(); this.h.sound('quest'); this.h.banner(`You’ve got ${SIDE[s].name}’s Seal`, `Walk it home to ${HOLD[SIDE[me].home].name}. No horses`); }); }
    else { const q = this.sealSpot(me); if (near(q, 3.6)) add(q, `Set down ${SIDE[this.carrying].name}’s Seal`, () => {
      const s = this.carrying!; if (this.owner(SIDE[me].home) !== me) { this.h.system('There’s nowhere to put it. You’d want your own keep back first.'); return; }
      const key = warKey('zz' + s, me, this.h.now()); this.carrying = null; this.showSeal(); this.learn([key]); if (this.h.online()) this.h.tell(`ev-z${s}${me}`, key);
      this.earn(10); this.h.addMarks(400); this.h.sound('levelUp'); this.h.banner(`${cap(SIDE[s].name)}’s Seal is on your shelf`, 'Six points an hour, till they come and get it'); }); }
    return out;
  }

  // ---------------------------------------------------------------- Seals
  private sealSpot(s: Side): THREE.Vector3 { const q = SEAL_AT[s]; return this.pos(HOLD[SIDE[s].home], q.u, q.v, q.y); }
  private sealModel(s: Side): THREE.Group {
    const g = new THREE.Group(), d = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 24).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#d8d8e0', emissive: '#4a4a52' })); d.position.y = 0.5; g.add(d);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 24).rotateX(Math.PI / 2), mat(SIDE[s].color)); c.position.y = 0.5; g.add(c);
    // (a rolled rim, and on both faces the three points and the gap in the middle that all three sides say is theirs)
    const pale = new THREE.MeshLambertMaterial({ color: '#e8e8ee', emissive: '#4a4a52' }), rim = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.045, 8, 28), pale); rim.position.y = 0.5; g.add(rim);
    for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + (i * Math.PI * 2) / 3, w = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.2, 3).rotateX(Math.PI / 2), pale); w.position.set(Math.cos(a) * 0.15, 0.5 + Math.sin(a) * 0.15, 0); w.rotation.z = a - Math.PI / 2; g.add(w); }
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; box(g, 0.035, 0.035, 0.15, '#9a9aa4', Math.cos(a) * 0.34, 0.5 + Math.sin(a) * 0.34, 0); }
    box(g, 0.3, 0.1, 0.3, '#5a4228', 0, 0.05, 0); return g;
  }
  private showSeal(): void { if (this.sealMesh) { this.h.scene.remove(this.sealMesh); this.sealMesh = null; } if (this.carrying) { this.sealMesh = this.sealModel(this.carrying); this.h.scene.add(this.sealMesh); } this.seals.forEach((g) => this.h.scene.remove(g)); this.seals.clear(); }
  private drop(why: string): void { this.carrying = null; this.showSeal(); this.h.system(why); this.h.sound('fail'); }
  private showSeals(P: THREE.Vector3): void {
    for (const s of SIDES) {
      const at = this.sealOf(s), base = this.sealSpot(at), key = s + at, want = this.carrying !== s && Math.hypot(P.x - base.x, P.z - base.z) < 90;
      for (const [k, g] of [...this.seals]) if (k[0] === s && (k !== key || !want)) { this.h.scene.remove(g); this.seals.delete(k); }
      if (want && !this.seals.has(key)) { const g = this.sealModel(s), i = SIDES.filter((q) => this.sealOf(q) === at).indexOf(s), h = HOLD[SIDE[at].home]; g.position.copy(base); g.position.x += (i ? (i === 1 ? 0.95 : -0.95) : 0) * Math.abs(h.gate![1]); g.position.z += (i ? (i === 1 ? 0.95 : -0.95) : 0) * Math.abs(h.gate![0]); this.h.scene.add(g); this.seals.set(key, g); }
    }
  }

  // ---------------------------------------------------------------- Other players
  /** The realm's word: everybody's side, a blow landed on you, somebody you put down. */
  message(m: Record<string, unknown>): void {
    if (m.t === 'warSides' && m.sides && typeof m.sides === 'object') { if (m.all) { this.sides.clear(); this.kept = true; if (Array.isArray(m.keys)) this.learn(m.keys.map(String), true); } for (const [id, s] of Object.entries(m.sides)) if (SIDES.includes(s as Side)) this.sides.set(Number(id), s as Side); else this.sides.delete(Number(id)); }
    else if (m.t === 'warHurt') { const e = this.proxies.get(Number(m.from)), p = Number(m.power); if (!e || !this.fair() || !(p > 0)) return; this.struckBy = { id: Number(m.from), at: this.h.now() }; this.h.hurt(Math.min(0.35, p), e); }
    else if (m.t === 'warHp') { const e = this.proxies.get(Number(m.id)); if (e) e.hp = Math.max(1, e.def.hp * Number(m.frac)); }
    else if (m.t === 'warFell') { if (m.paid) { this.earn(1); this.h.addMarks(25); } this.h.system(`You’ve put ${String(m.name)} down.`); }
  }
  /** Whether you're fair game where you stand: you've a side, you're in it, and this isn't truce ground. */
  fair(): boolean { const P = this.h.at(); return !!this.side() && this.h.alive() && inWar(P.x, P.z) && !truce(P.x, P.z); }
  sideOf(id: number): Side | undefined { return this.sides.get(id); }
  private rivals(dt: number, P: THREE.Vector3, here: boolean): void {
    const me = this.side(), fair = here && this.fair(), seen = new Set<number>();
    if (fair) for (const r of this.h.rivals()) {
      const s = this.sides.get(r.id); if (!s || s === me || truce(r.x, r.z) || Math.hypot(r.x - P.x, r.z - P.z) > 45) continue;
      seen.add(r.id); let e = this.proxies.get(r.id);
      if (!e) {
        // They stand in the fight as a foe does, so that everything you know how to do to one works: but the blows go to them
        const def = { ...ENEMIES[`w${s}serj` as keyof typeof ENEMIES], name: r.name, anchored: true, rival: r.id, elite: false, role: undefined, loot: [], xp: 0, marks: [0, 0], respawn: 99999 } as EnemyDef;
        e = new Enemy(def, Math.floor(r.x), Math.floor(r.z), this.h.voxels); e.model.root.visible = false; e.questTag = 'rival'; this.proxies.set(r.id, e); this.h.addEnemy(e);
      }
      e.pos.set(r.x, r.y, r.z); e.home.copy(e.pos); e.model.root.visible = false;
    }
    for (const [id, e] of [...this.proxies]) if (!seen.has(id)) { this.h.removeEnemy(e); this.proxies.delete(id); }
    if (this.proxies.size && (this.hpTold -= dt) <= 0) { this.hpTold = 0.5; this.h.send({ t: 'warHp', frac: Math.round(this.h.hp() * 100) / 100 }); }
    const alive = this.h.alive(); if (this.wasAlive && !alive && this.struckBy && this.h.now() - this.struckBy.at < 8000) this.h.send({ t: 'warDown', by: this.struckBy.id }); this.wasAlive = alive;
  }
  /** Your blow on another player: sent to them as a share of a life, and none of it taken here. */
  beforeHit(e: Enemy, dmg: number): number {
    const id = e.def.rival; if (id === undefined || this.proxies.get(id) !== e) return dmg; // (nor somebody opposite you in the Arena: game/Bouts.ts)
    this.h.send({ t: 'warHit', to: id, power: Math.min(0.35, Math.round((dmg / e.def.hp) * 550) / 1000) }); return 0;
  }

  // ---------------------------------------------------------------- What you're told
  /** Your camp's waymark, if you fell in the war. */
  wakeAt(x: number, z: number): string | null { const s = this.side(); return s && inWar(x, z) ? 'wm-camp' + s : null; }
  tracker(): { title: string; lines: string[] } | null {
    const P = this.h.at(); if (!inWar(P.x, P.z)) return null;
    const me = this.side(), sc = this.score(), days = Math.max(0, (campaignEnd(this.n) - this.h.now()) / 86_400_000), t = truce(P.x, P.z);
    return { title: 'The Debatable Land', lines: [
      standings(sc).map((s) => `${SIDE[s].short}${s === me ? ' (you)' : ''} ${sc[s]}`).join(' · '),
      me ? `You hold ${this.held(me).length} of ${HOLDS.length}. Merit ${this.merit()}` : 'You haven’t taken a side. See a marshal in any of the camps',
      ...(this.carrying ? [`Walk ${SIDE[this.carrying].name}’s Seal home to ${HOLD[SIDE[me!].home].name}`] : []), ...(t ? [`Truce ground: ${t}`] : []),
      days >= 1 ? `${Math.floor(days)} day${Math.floor(days) === 1 ? '' : 's'} left` : `${Math.max(1, Math.ceil(days * 24))} hours left`] };
  }
  board(): { title: string; body: string } {
    const now = this.h.now(), sc = this.score(), hr = hourly(now, this.log), left = campaignEnd(this.n) - now, d = Math.floor(left / 86_400_000), hrs = Math.floor((left % 86_400_000) / 3_600_000);
    const day = Math.min(14, Math.floor((CAMPAIGN - left) / 86_400_000) + 1);
    return { title: `The War Board: Campaign ${this.n}`, body: [
      `Day ${day} of 14. ${d ? `${d} day${d === 1 ? '' : 's'} and ` : ''}${hrs} hour${hrs === 1 ? '' : 's'} left.`,
      standings(sc).map((s, i) => `${i + 1}. ${cap(SIDE[s].name)}: ${sc[s]}, and ${hr[s]} more every hour`).join('\n'),
      ...SIDES.map((s) => { const hs = this.held(s); return `${cap(SIDE[s].name)} holds ${hs.length ? hs.map((h) => h.name).join(', ') : 'nothing at all'}.`; }),
      SIDES.map((s) => (this.sealOf(s) === s ? `${cap(SIDE[s].name)}’s Seal is at home in ${HOLD[SIDE[s].home].name}.` : `${cap(SIDE[s].name)}’s Seal is in ${HOLD[SIDE[this.sealOf(s)].home].name}, where it shouldn’t be.`)).join(' '),
      'A keep is worth five points an hour, a mill or a pit two, a farm one, your own Seal two, and somebody else’s six.',
    ].join('\n\n') };
  }
  markers(): MapMarker[] {
    const P = this.h.at(); if (P.z < 4096 || P.x > 400) return [];
    const me = this.side();
    return HOLDS.map((h): MapMarker => { const o = this.owner(h.id); return { x: h.x, z: h.z, kind: me ? (o === me ? 'ally' : 'enemy') : 'poi', label: `${h.name}, ${h.kind} · ${SIDE[o].name}’s` }; });
  }
  /** Where a side's camp puts you down. */
  campAt(s: Side): { x: number; y: number; z: number } { const c = CAMPS[s]; return { x: c.x + 0.5, y: c.y, z: c.z + 4.5 }; }
}
