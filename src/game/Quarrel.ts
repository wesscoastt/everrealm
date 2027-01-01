import * as THREE from 'three';
import { Enemy } from '../entities/Enemy';
import { Humanoid, type Appearance, type AnimState } from '../entities/humanoid';
import { ENEMIES, type EnemyDef } from '../data/gameplay';
import { marksScale, scaleDef } from '../data/scaling';
import { heightAt } from '../world/terrain';
import type { VoxelWorld } from '../world/VoxelWorld';
import type { Rival } from './War';
import { DOWN, FIELD, GOAL, POSTS, quarrelInit, RING, SIDE, SIDES, type Quarrel as Match, type QuarrelPlayer } from '../../server/quarrel.mjs';

// THE QUARREL, as you're in it: five a side over three posts in a field, for a cow nobody living has met. The match itself is
// server/quarrel.mjs: on a realm the realm runs it, and off one your own game does, with the same village in it. This fetches you, draws the
// villagers and the flags, puts the other side in front of you as something you can hit, and shows the score. Nobody dies of it. You go in with
// what you're wearing, and everyone's blow is measured against their own level, so a beginner's counts.

const MOST = 0.35, EDGE = 7;
interface Body { id: number; name: string; fig: Humanoid; pos: THREE.Vector3; to: THREE.Vector3; yaw: number; anim: AnimState; speed: number; flash: number }
interface Board { count: number; left: number; score: [number, number]; posts: [number, number][]; f: [number, number, number, number, number, number][] }
interface In { side: number; sides: number[][]; names: Record<string, string>; back: THREE.Vector3; backYaw: number; at: { x: number; z: number }; here: number; down: number; out: number; said: number; board: Board | null; over: number }

export interface QuarrelHost {
  scene: THREE.Scene; voxels: VoxelWorld; ui: HTMLElement;
  at(): THREE.Vector3; yaw(): number; alive(): boolean; online(): boolean; me(): number; why(): string | null; level(): number;
  hp(): number; heal(): void; down(on: boolean): void; lock(on: boolean): void; loading(): boolean;
  travel(at: [number, number, number], yaw: number, banner: string, sub: string, loading: string): void;
  put(x: number, y: number, z: number, yaw: number): void;
  rivals(): Rival[]; send(m: { t: string } & Record<string, unknown>): void;
  hurt(share: number, from: Enemy): void; addEnemy(e: Enemy): void; removeEnemy(e: Enemy): void;
  ask(text: string, yes: () => void, no: () => void, secs: number): void;
  system(t: string): void; banner(t: string, s: string): void; sound(n: 'quest' | 'fail' | 'bell' | 'levelUp' | 'click' | 'cheer'): void;
  flag(k: string): unknown; setFlag(k: string, v: unknown): void; addMarks(n: number): void; addXp(n: number): void; give(id: string, n: number): void; persist(): void;
}

/** What the finder's page and Wat Sibley's book want to know. */
export interface QuarrelView { state: 'no' | 'wait' | 'in'; secs: number; waiting: number; played: number; won: number; kos: number; posts: number; online: boolean; paid: boolean; why: string | null }

export class Quarrel {
  private m: In | null = null;
  private local: { match: Match; me: QuarrelPlayer } | null = null;
  private waiting: { n: number; until: number } | null = null;
  private bodies = new Map<number, Body>();
  private foes = new Map<number, Enemy>();
  private rings = new Map<number, THREE.Mesh>();
  private flags: { cloth: THREE.Mesh; mat: THREE.MeshStandardMaterial; disc: THREE.MeshBasicMaterial; base: THREE.Group }[] = [];
  private el: HTMLElement | null = null;
  private clock = 0; private told = 0; private drawn = '';
  constructor(private h: QuarrelHost) {}

  /** In a match: fetched, fighting, or on your back. */
  get fighting(): boolean { return !!this.m; }
  get downed(): boolean { return !!this.m && this.m.down > 0; }
  private id(): number { return this.local ? 1 : this.h.me(); }
  private n(k: string): number { return Number(this.h.flag(k) ?? 0); }
  private bump(k: string, by = 1): void { this.h.setFlag(k, this.n(k) + by); }
  private today(): number { return Math.floor(Date.now() / 864e5); }

  view(): QuarrelView {
    return { state: this.m ? 'in' : this.waiting ? 'wait' : 'no', secs: this.waiting ? Math.max(0, Math.ceil(this.waiting.until - this.clock)) : 0, waiting: this.waiting?.n ?? 0, played: this.n('n:quarrels'), won: this.n('n:quarrelsWon'),
      kos: this.n('n:quarrelKos'), posts: this.n('n:quarrelPosts'), online: this.h.online(), paid: this.n('quarrelDay') === this.today(), why: this.m ? null : this.h.why() };
  }

  // ---------------------------------------------------------------- Going, and coming home
  join(): void {
    if (this.m || this.waiting) return;
    const why = this.h.why(); if (why) { this.h.system(why); this.h.sound('fail'); return; }
    this.h.sound('bell');
    if (this.h.online()) { this.waiting = { n: 1, until: this.clock + 20 }; this.h.send({ t: 'qJoin' }); return; }
    // No realm: the same match, run here, against the village
    const P = this.h.at(), me: QuarrelPlayer = { id: 1, name: 'You', x: P.x, z: P.z, ws: null };
    const match = quarrelInit({ players: new Map([[1, me]]), send: (_w, msg) => this.message(msg), wait: 2, byHand: true });
    this.local = { match, me };
    match.handle(me, { t: 'qJoin' });
  }
  private tell(m: { t: string } & Record<string, unknown>): void { if (this.local) this.local.match.handle(this.local.me, m); else this.h.send(m); }
  leave(): void {
    if (this.waiting && !this.m) { this.waiting = null; this.tell({ t: 'qLeave' }); this.local = null; this.h.system('You take your name off the gate.'); return; }
    const m = this.m; if (!m) return;
    this.tell({ t: 'qLeave' }); this.home(m, 'You walk off', 'Somebody from the village has your place. They’ll mention it.');
  }
  private home(m: In, banner: string, sub: string): void {
    this.clear(); this.h.down(false); this.h.lock(false); this.h.heal();
    this.h.travel([m.back.x, m.back.y, m.back.z], m.backYaw, banner, sub, 'Back the way you came…');
    this.h.persist();
  }
  private clear(): void {
    this.m = null; this.waiting = null; this.local = null;
    for (const b of this.bodies.values()) b.fig.root.removeFromParent(); this.bodies.clear();
    for (const e of this.foes.values()) this.h.removeEnemy(e); this.foes.clear();
    for (const r of this.rings.values()) { r.removeFromParent(); (r.material as THREE.Material).dispose(); } this.rings.clear();
    for (const f of this.flags) f.base.removeFromParent(); this.flags = [];
    this.el?.remove(); this.el = null; this.drawn = '';
  }

  // ---------------------------------------------------------------- What the match says
  message(msg: Record<string, unknown>): void {
    const m = this.m;
    switch (msg.t) {
      case 'qWait': this.waiting = Number(msg.n) > 0 ? { n: Number(msg.n), until: this.clock + Number(msg.secs) } : null; break;
      case 'qAsk': if (!m && !this.waiting && !this.h.why()) { this.h.sound('bell'); this.h.ask(`${String(msg.name ?? 'Somebody')} has put their name down for the Quarrel, five a side at Nether Quarrel. Go with them?`, () => this.join(), () => {}, 18); } break;
      case 'qStart': {
        const P = this.h.at();
        this.waiting = null;
        this.m = { side: Number(msg.side), sides: msg.sides as number[][], names: (msg.names ?? {}) as Record<string, string>, back: P.clone(), backYaw: this.h.yaw(), at: { x: Number(msg.x), z: Number(msg.z) }, here: 0, down: 0, out: 0, said: 99, board: null, over: 0 };
        const s = this.m.side, y = heightAt(Math.floor(this.m.at.x), Math.floor(this.m.at.z));
        this.h.heal();
        this.h.travel([this.m.at.x, y, this.m.at.z], s ? Math.PI : 0, `You’re with the ${SIDES[s].name}`, `Hold the Pound, the Cart and the Mill. First side to ${GOAL}.`, 'To Nether Quarrel, on the back of a hay cart…');
        break;
      }
      case 'qIn': { const p = msg.player as { id: number; name: string; look: Appearance; x: number; z: number; yaw: number }; this.stand(p); break; }
      case 'qOut': this.gone(Number(msg.id)); break;
      case 'qSides': if (m) { m.sides = msg.sides as number[][]; m.names = (msg.names ?? {}) as Record<string, string>; } break;
      case 'qRows':
        for (const [id, x, z, yaw, anim] of msg.p as [number, number, number, number, AnimState][]) {
          const b = this.bodies.get(id); if (!b) continue;
          b.to.set(x, heightAt(Math.floor(x), Math.floor(z)), z); b.yaw = yaw; b.anim = anim;
        }
        break;
      case 'qBoard': if (m) m.board = { count: Number(msg.count), left: Number(msg.left), score: msg.score as [number, number], posts: msg.posts as [number, number][], f: msg.f as Board['f'] }; break;
      case 'qHurt': { const e = this.foes.get(Number(msg.from)), p = Number(msg.power); if (m && e && p > 0 && !m.down && !this.h.loading() && m.here > 1.5) this.h.hurt(Math.min(MOST, p), e); break; }
      case 'qUp': if (m) { m.down = 0; this.h.down(false); this.h.heal(); this.h.lock(false); const y = heightAt(Math.floor(m.at.x), Math.floor(m.at.z)); this.h.put(m.at.x, y, m.at.z, m.side ? Math.PI : 0); this.h.sound('click'); } break;
      case 'qKo': {
        if (!m) break;
        const who = Number(msg.who), by = Number(msg.by), name = (id: number) => (id === this.id() ? 'You' : m.names[id] ?? 'Somebody');
        if (by === this.id()) { this.h.sound('quest'); this.h.system(`You put ${name(who)} on their back. Five to the ${SIDES[m.side].name}.`); }
        else if (who === this.id()) this.h.system(by ? `${name(by)} puts you on your back.` : 'You’re on your back.');
        break;
      }
      case 'qPost': {
        if (!m) break;
        const s = Number(msg.side), p = POSTS[Number(msg.i)], P = this.h.at(), mine = s === m.side;
        this.h.system(`The ${SIDES[s].name} have ${p.name}.`); this.h.sound(mine ? 'bell' : 'fail');
        if (mine && !m.down && Math.hypot(P.x - FIELD.x - p.x, P.z - FIELD.z - p.z) < RING) this.bump('n:quarrelPosts');
        break;
      }
      case 'qEnd': if (m) this.end(m, Number(msg.won), msg.score as [number, number], Number(msg.kos), Number(msg.downs), Number(msg.held), String(msg.why)); break;
    }
  }




  private end(m: In, won: number, score: [number, number], kos: number, downs: number, held: number, why: string): void {
    const win = won === m.side, L = this.h.level(), first = win && this.n('quarrelDay') !== this.today();
    this.bump('n:quarrels'); this.bump('n:quarrelKos', kos); if (win) this.bump('n:quarrelsWon');
    const marks = Math.round((win ? 26 : 16) * marksScale(L, 10)) + (first ? Math.round(45 * marksScale(L, 10)) : 0), xp = Math.round(scaleDef(ENEMIES.footpad, L).xp * ((win ? 12 : 8) + Math.min(4, held / 30) + (first ? 10 : 0)));
    if (first) this.h.setFlag('quarrelDay', this.today());
    this.h.addMarks(marks); this.h.addXp(xp);
    if (win && this.n('n:quarrelsWon') === 3 && !this.h.flag('quarrelHat')) { this.h.setFlag('quarrelHat', 1); this.h.give('hat_quarrel', 1); this.h.system('Wat Sibley gives you a cap. It’s red on one side and blue on the other, so you’re never in the wrong.'); }
    this.h.sound(win ? 'levelUp' : 'quest');
    const [a, b] = [score[m.side], score[1 - m.side]];
    this.h.system(`${a} to ${b}${why === 'time' ? ', on the bell' : ''}. You put ${kos === 1 ? 'one' : kos || 'nobody'} down, went down ${['not at all', 'once', 'twice'][downs] ?? `${downs} times`}, and held a post for ${Math.round(held)} seconds.${first ? ' Your first win today: the village pays double and a bit.' : ''}`);
    this.home(m, win ? `The ${SIDES[won].name} have it` : `The ${SIDES[won].name} have it. You’re not one`, `${a} to ${b}. ${win ? 'They’ll be told about it for a year.' : 'The cow’s no wiser.'}`);
  }

  // ---------------------------------------------------------------- Who's out there
  private stand(p: { id: number; name: string; look: Appearance; x: number; z: number; yaw: number }): void {
    this.gone(p.id);
    const fig = new Humanoid(p.look), pos = new THREE.Vector3(p.x, heightAt(Math.floor(p.x), Math.floor(p.z)), p.z);
    fig.setHeld('sword'); fig.root.position.copy(pos); fig.root.rotation.y = p.yaw; this.h.scene.add(fig.root);
    this.bodies.set(p.id, { id: p.id, name: p.name, fig, pos, to: pos.clone(), yaw: p.yaw, anim: 'idle', speed: 0, flash: 0 });
  }
  private gone(id: number): void { const b = this.bodies.get(id); if (b) { b.fig.root.removeFromParent(); this.bodies.delete(id); } const e = this.foes.get(id); if (e) { this.h.removeEnemy(e); this.foes.delete(id); } }
  /** The names over the villagers' heads (the other side's are on the foes'). */
  plates(): { id: number; name: string; x: number; y: number; z: number; sub: string }[] {
    const m = this.m; if (!m) return [];
    return [...this.bodies.values()].filter((b) => m.sides[m.side].includes(b.id) && b.anim !== 'dead').map((b) => ({ id: b.id, name: b.name, x: b.pos.x, y: b.pos.y + 2.35, z: b.pos.z, sub: SIDES[m.side].name }));
  }
  /** Is this one's name drawn by us, or theirs a foe's: so the game doesn't write it twice. */
  isFoe(id: number): boolean { return this.foes.has(id); }

  update(dt: number): void {
    this.clock += dt;
    if (this.local) { const P = this.h.at(); this.local.me.x = P.x; this.local.me.z = P.z; if (!this.h.loading()) for (let left = Math.min(dt, 0.5); left > 0; left -= 0.1) this.local?.match.step(Math.min(left, 0.1)); }
    const m = this.m; if (!m) return;
    if (!this.local && !this.h.online()) { this.h.system('The realm’s gone quiet. The Quarrel’s off.'); this.home(m, 'The match is off', 'You’re put back where you were.'); return; }
    if (this.h.loading()) return;
    m.here += dt;
    if (!this.flags.length) this.raise();
    const b = m.board, P = this.h.at(), me = this.id();
    // The count, held at your own end
    if (b && b.count > 0) {
      this.h.lock(true);
      if (b.count !== m.said && b.count <= 3) { m.said = b.count; this.h.system(`${b.count}…`); this.h.sound('click'); }
    } else if (b && m.said !== -1) { m.said = -1; if (!m.down) this.h.lock(false); this.h.sound('bell'); this.h.banner('For the cow', 'Stand by a flag to take it. More of you, faster.'); }
    // Over the wall is out of the match, if you stay there
    if (Math.abs(P.x - FIELD.x) > FIELD.hw + EDGE || Math.abs(P.z - FIELD.z) > FIELD.hd + EDGE) {
      if (!m.out) this.h.banner('Back over the wall', 'Ten seconds, or they’ll give your place away.');
      if ((m.out += dt) > 10) { this.leave(); return; }
    } else m.out = 0;
    if (m.down > 0) m.down = Math.max(0.01, m.down - dt);
    const state = new Map((b?.f ?? []).map((r) => [r[0], r] as const));
    // The villagers
    for (const o of this.bodies.values()) {
      const d = o.pos.distanceTo(o.to), was = o.pos.clone();
      if (d > 8) o.pos.copy(o.to); else o.pos.lerp(o.to, Math.min(1, dt * 8));
      o.speed += ((dt > 0 ? was.distanceTo(o.pos) / dt : 0) - o.speed) * Math.min(1, dt * 10);
      const root = o.fig.root; root.position.copy(o.pos);
      let dy = o.yaw - root.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); root.rotation.y += dy * Math.min(1, dt * 10);
      o.fig.setState(o.anim === 'run' && o.speed < 0.6 ? 'idle' : o.anim); o.fig.update(dt, o.anim === 'run' ? o.speed : 0);
    }
    // The other side, as something you can hit: everything you know how to do works on them (as in the war and the duels)
    const L = this.h.level(), others: { id: number; name: string; x: number; y: number; z: number }[] = [...[...this.bodies.values()].map((o) => ({ id: o.id, name: o.name, x: o.pos.x, y: o.pos.y, z: o.pos.z })), ...this.h.rivals()];
    const seen = new Set<number>();
    for (const r of others) {
      const side = m.sides[0].includes(r.id) ? 0 : m.sides[1].includes(r.id) ? 1 : -1; if (side < 0) continue;
      this.ring(r.id, side, r.x, r.y, r.z, !!state.get(r.id)?.[3]);
      if (side === m.side || state.get(r.id)?.[3]) continue;
      seen.add(r.id); let e = this.foes.get(r.id);
      if (!e) {
        const def = { ...scaleDef(ENEMIES.footpad, L), name: r.name, anchored: true, rival: r.id, elite: false, role: undefined, loot: [], xp: 0, marks: [0, 0], respawn: 99999 } as EnemyDef;
        e = new Enemy(def, Math.floor(r.x), Math.floor(r.z), this.h.voxels); e.questTag = 'rival'; this.foes.set(r.id, e); this.h.addEnemy(e);
      }
      e.pos.set(r.x, r.y, r.z); e.home.copy(e.pos); e.model.root.visible = false;
      e.hp = Math.max(1, e.def.hp * (state.get(r.id)?.[2] ?? 1));
    }
    for (const [id, e] of [...this.foes]) if (!seen.has(id)) { this.h.removeEnemy(e); this.foes.delete(id); }
    this.ring(me, m.side, P.x, P.y, P.z, m.down > 0);
    for (const [id, r] of [...this.rings]) if (id !== me && !others.some((o) => o.id === id)) { r.removeFromParent(); this.rings.delete(id); }
    this.fly(dt, b);
    if (!m.down && (this.told -= dt) <= 0) { this.told = 0.4; this.tell({ t: 'qHp', frac: Math.round(Math.max(0, Math.min(1, this.h.hp())) * 100) / 100 }); }
    this.show(m);
  }

  // ---------------------------------------------------------------- The blows
  beforeHit(e: Enemy, dmg: number): number {
    const id = e.def.rival; if (id === undefined || this.foes.get(id) !== e) return dmg;
    const m = this.m; if (m && !m.down && !(m.board && m.board.count > 0)) this.tell({ t: 'qHit', to: id, power: Math.min(MOST, Math.round((dmg / e.def.hp) * 600) / 1000) });
    return 0;
  }
  /** True if it's the Quarrel's: you're on your back for a few seconds, and it's cost you nothing. */
  onPlayerDown(): boolean {
    const m = this.m; if (!m) return false;
    if (m.down > 0) return true;
    m.down = DOWN + 4; this.h.lock(true); this.h.down(true); this.h.sound('fail'); this.tell({ t: 'qDown' });
    return true;
  }

  // ---------------------------------------------------------------- The flags, and who's whose
  private ring(id: number, side: number, x: number, y: number, z: number, down: boolean): void {
    let r = this.rings.get(id);
    if (!r) { r = new THREE.Mesh(new THREE.RingGeometry(0.52, 0.68, 28), new THREE.MeshBasicMaterial({ color: SIDES[side].colour, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.renderOrder = 3; this.rings.set(id, r); this.h.scene.add(r); }
    (r.material as THREE.MeshBasicMaterial).color.set(SIDES[side].colour); r.visible = !down; r.position.set(x, y + 0.06, z);
  }
  private raise(): void {
    for (const p of POSTS) {
      const base = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#6a4a2c', roughness: 0.9 }), gold = new THREE.MeshStandardMaterial({ color: '#d8a840', roughness: 0.4, metalness: 0.5 });
      const ox = p.id === 'cart' ? 2.1 : 0, x = FIELD.x + p.x + ox, z = FIELD.z + p.z;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 6.4, 8), wood); pole.position.y = 3.2; pole.castShadow = true;
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), gold); knob.position.y = 6.45;
      const geo = new THREE.PlaneGeometry(2, 1.15, 10, 1); geo.translate(1, 0, 0);
      const mat = new THREE.MeshStandardMaterial({ color: '#d8cdb0', roughness: 0.85, side: THREE.DoubleSide }), cloth = new THREE.Mesh(geo, mat); cloth.position.set(0.08, 5.6, 0); cloth.castShadow = true;
      const disc = new THREE.MeshBasicMaterial({ color: '#d8cdb0', transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }), ring = new THREE.Mesh(new THREE.RingGeometry(RING - 0.18, RING, 72), disc); ring.rotation.x = -Math.PI / 2; ring.position.set(-ox, 0.08, 0); ring.renderOrder = 2;
      base.add(pole, knob, cloth, ring); base.position.set(x, heightAt(Math.floor(x), Math.floor(z)), z); this.h.scene.add(base);
      this.flags.push({ cloth, mat, disc, base });
    }
  }
  private fly(dt: number, b: Board | null): void {
    this.flags.forEach((f, i) => {
      const [owner, hold] = b?.posts[i] ?? [-1, 0], lean = hold >= 0 ? 0 : 1, c = owner >= 0 ? SIDES[owner].colour : Math.abs(hold) > 0.05 ? SIDES[lean].colour : '#d8cdb0';
      f.mat.color.lerp(new THREE.Color(owner >= 0 ? c : '#d8cdb0'), Math.min(1, dt * 5)); f.disc.color.set(c);
      // (up the pole as it's taken, and down it as it's lost)
      f.cloth.position.y += (1.6 + 4 * Math.abs(hold) - f.cloth.position.y) * Math.min(1, dt * 3);
      const at = f.cloth.geometry.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < at.count; k++) { const x = at.getX(k); at.setZ(k, Math.sin(this.clock * 5 - x * 3.2 + i) * 0.16 * (x / 2)); }
      at.needsUpdate = true;
    });
  }

  // ---------------------------------------------------------------- The score, across the top
  private show(m: In): void {
    const b = m.board; if (!b) return;
    if (!this.el) { this.el = document.createElement('div'); this.el.id = 'quarrel'; this.el.className = 'hud-only'; this.h.ui.append(this.el); }
    const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    const end = (s: number) => `<div class="q-side${s === m.side ? ' mine' : ''}" style="--qc:${SIDES[s].colour}"><span>${SIDES[s].name}${s === m.side ? ' (you)' : ''}</span><b>${b.score[s]}</b><i><u style="width:${Math.min(100, (b.score[s] / GOAL) * 100)}%"></u></i></div>`;
    const posts = POSTS.map((p, i) => { const [o, h] = b.posts[i]; return `<div class="q-post${o >= 0 ? ' held' : ''}" style="--qc:${o >= 0 ? SIDES[o].colour : Math.abs(h) > 0.04 ? SIDES[h > 0 ? 0 : 1].colour : '#8a7c62'};--qh:${Math.round(Math.abs(h) * 100)}%"><em></em><small>${p.name.replace('the ', '')}</small></div>`; }).join('');
    const row = b.f.find((r) => r[0] === this.id()), foot = m.down > 0 && row?.[3] ? `<p>Up again in ${row[3]}</p>` : b.count > 0 ? `<p>Starts in ${b.count}</p>` : '';
    const html = `${end(0)}<div class="q-mid"><div class="q-posts">${posts}</div><time>${mmss(b.left)}</time></div>${end(1)}${foot}`;
    if (html !== this.drawn) { this.drawn = html; this.el.innerHTML = html; }
  }
  tracker(): { title: string; lines: string[] } | null {
    const m = this.m, b = m?.board; if (!m || !b) return null;
    const mine = b.posts.filter((p) => p[0] === m.side).length;
    return { title: 'The Quarrel: with the ' + SIDES[m.side].name, lines: [`Hold the posts: ${mine} of ${POSTS.length} are yours, a point a second each`, `Put the ${SIDES[1 - m.side].name} on their backs, five points a time`] };
  }
}
export const QUARREL_SIZE = SIDE;
