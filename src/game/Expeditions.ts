import * as THREE from 'three';
import type { DialogueTree, DNode, DOption, GameApi } from './api';
import type { EventPanel } from './Activities';
import type { MapMarker } from '../ui/Hud';
import { CREW, CREW_BY, EXPEDITIONS, EXPEDITION_BY, HEART, HEART_MOST, LOAD, NIGHT, PAIRS, SUPPLIES, TIRED, WAY, nextStop, openTo, runOf, wages, went, type Choice, type CrewId, type Expedition, type Happening, type Run, type SupplyId } from '../data/expeditions';
import { ENEMIES } from '../data/gameplay';
import type { Henchman } from '../data/dungeons';
import { Ally } from '../entities/Ally';
import { Enemy } from '../entities/Enemy';
import { exCamp, exProp, pack } from '../world/expeditionProps';
import type { PropMaterials } from '../world/props';
import type { VoxelWorld } from '../world/VoxelWorld';

// An expedition as it happens (data/expeditions.ts has the places, the people and what goes wrong; data/content/oakeAndTripp.ts has who sends you). Three people wait for
// you at the start, and follow you. Something happens on each leg, something jumps out on the second and third, and there's a night's camp at the end of the first two.
// Then there's whatever it is. Heart is what keeps them going: at nought they go home, and so do you.
//
// Where you've got to is the flag 'exRun', so you can stop half way and come back. With a group, whoever paid for it leads: the others see the same three people, the same
// fight and the same camps, hear what was decided, and are paid for coming (`tell` and `remote`: 'ex:<which>:<crew>:<leader>:<what>').

const NEAR = 140, GATHER = 9, GONE = 130;
export interface ExpeditionsHost {
  api: GameApi; scene: THREE.Object3D; voxels: VoxelWorld; props: PropMaterials;
  player(): THREE.Vector3; yaw(): number; speed(): number; dead(): boolean; level(): number; marks(): number;
  /** Nobody's in the middle of a conversation, and you're out in the world. */ free(): boolean;
  talk(id: string, name: string, title: string, tree: DialogueTree, at: THREE.Vector3, look?: string): void;
  plan(): void; curtain(text: string, mid: () => void): void; say(at: THREE.Vector3, text: string): void; system(t: string): void; banner(t: string, s: string): void; sfx(n: 'open' | 'discover' | 'levelUp' | 'coin' | 'quest' | 'heal'): void;
  track(): void; add(e: Enemy): void; remove(e: Enemy): void; hit(e: Enemy, n: number): void; mend(): void;
  reward(xp: number, marks: number, items: string[], why: string): void; bump(k: string): void; give(id: string, n: number): void;
  /** A word to the group, if you're in one; who's in it; and where somebody is. */ tell(site: string, i: number): void; me(): number; /** Whatever wild thing is after you, within so far of here, thinks better of it. */ hush(at: THREE.Vector3, r: number): void; where(id: number): THREE.Vector3 | null;
}
const narr = (text: string, o: Partial<DNode> = {}): DNode => ({ text, speaker: 'narrator', ...o });
const who = (c: CrewId) => 'ex_' + c;
const some = (a: string[]): string => a[Math.floor(Math.random() * a.length)];
const OFF: [number, number][] = [[-1.5, -2.1], [1.4, -2.5], [-0.2, -3.7]], SEATS: [number, number, number][] = [[-0.6, 2.1, Math.PI], [0.6, 2.1, Math.PI], [2.3, -0.2, -Math.PI / 2]];
const FIGHT = ['Mind the bags!', 'Was that there before?', 'I’ll stand behind you, if it’s all the same.', 'It’s looking at me. Why’s it looking at me?', 'Go on! You’re doing ever so well!'];
const ON = ['Right, then.', 'After you.', 'I’ve got the map. No, I haven’t. You have.', 'Are we off?'];

interface Party { allies: Ally[]; crew: CrewId[]; exp: Expedition; lead: number | null; until: number; foes: Enemy[]; still: THREE.Vector3 | null; seats: THREE.Group | null; yell: number; /** They’ve done, and they’re off home: that way. */ off?: THREE.Vector3 }

export class Expeditions {
  private party: Party | null = null;
  private camps: { g: THREE.Group; at: THREE.Vector3 }[] = [];
  private find: { id: string; g: THREE.Group; at: THREE.Vector3 } | null = null;
  private after: (() => void) | null = null;
  private busy = 0; private saidStop = false; private died = false; private beat = 0; private t = 0;
  /** What the sky's told to be while you're sat round the fire. */
  dusk: number | null = null;
  /** Nothing wild notices you: at the fire, and at the find. */
  quiet = false;
  constructor(readonly h: ExpeditionsHost) {}

  get run(): Run | null { return runOf(this.h.api); }
  private save(r: Run): void { this.h.api.setFlag('exRun', { ...r }); }

  // ---------------------------------------------------------------- The table you plan it at
  view() {
    const g = this.h.api, level = this.h.level();
    return { level, marks: this.h.marks(), load: LOAD, going: this.run, places: EXPEDITIONS.map((e) => ({ e, state: openTo(g, e, level), been: went(g, e.id) })), crew: CREW.map((c) => ({ c, trips: Number(g.flag('exFire:' + c.id) ?? 0) })) };
  }
  start(id: string, crew: CrewId[], sup: Record<SupplyId, number>): boolean {
    const e = EXPEDITION_BY[id], g = this.h.api, cost = wages(crew, sup); if (!e || this.run || crew.length !== 3 || openTo(g, e, this.h.level()) !== 'ok' || this.h.marks() < cost || Object.values(sup).reduce((a, b) => a + b, 0) > LOAD) return false;
    g.addMarks(-cost); const tap = crew.includes('tapper') ? 1 : 0;
    this.save({ id, crew, sup: { ...sup }, heart: HEART + tap, leg: 0, at: 'meet', met: false, sprung: false, quiet: false, seen: [], log: [`Set off for ${e.where} with ${list(crew.map((c) => CREW_BY[c].short))}.`], marks: 0, again: !!went(g, id) });
    this.h.sfx('coin'); this.h.banner(e.name, `They’ve gone on ahead, to ${e.where}`); this.h.bump('exSet'); return true;
  }

  // ---------------------------------------------------------------- As you walk
  update(dt: number): void {
    const g = this.h.api, P = this.h.player(); this.busy = Math.max(0, this.busy - dt);
    if (this.h.free()) {
      if (g.flag('exOpen')) { g.setFlag('exOpen', 0); this.h.plan(); }
      const pick = g.flag('exPick'), r = this.run; if (pick) { g.setFlag('exPick', 0); if (r) this.finish(r, String(pick)); }
      const f = this.after; if (f && !this.busy) { this.after = null; f(); }
    }
    if ((this.t -= dt) <= 0) { this.t = 0.5; this.stock(P); }
    const p = this.party; if (!p) { this.quiet = false; return; }
    const r = this.run, mine = p.lead === null;
    if (r && mine && r.at === 'walk' && r.heart <= 0 && !this.busy && !this.after && !p.foes.length && this.h.free()) this.flat(r);
    // (nothing wild comes over while you're at the fire, or looking at what you came for)
    const q = !p.foes.length && (p.seats?.position ?? (this.find && this.find.at.distanceTo(P) < 16 ? this.find.at : null)); if (q && !this.quiet) this.h.hush(q, 26); this.quiet = !!q;
    if (mine && r) {
      if (this.h.dead() && !this.died) { this.died = true; r.heart = Math.max(1, r.heart - 1); r.log.push('You were carried off on a gate. It didn’t cheer anybody up.'); this.save(r); } else if (!this.h.dead()) this.died = false;
      if (r.at === 'walk' && !this.h.dead()) this.leg(r, p, P);
      if ((this.beat -= dt) <= 0) { this.beat = 25; this.word(r, r.at === 'meet' ? 'wait' : 'on'); }
    }
    this.move(p, dt, mine ? P : this.h.where(p.lead!) ?? P, P);
  }

  /** Puts out what should be there, and clears away what's behind you. */
  private stock(P: THREE.Vector3): void {
    const r = this.run, V = this.h.voxels;
    for (const c of this.camps.filter((q) => q.at.distanceTo(P) > GONE)) { this.h.scene.remove(c.g); this.camps.splice(this.camps.indexOf(c), 1); }
    // (the thing itself: there while you're on your way to it, and after you've been)
    const e = EXPEDITIONS.find((q) => Math.hypot(q.route[3][0] - P.x, q.route[3][1] - P.z) < 100 && (went(this.h.api, q.id) || this.run?.id === q.id)), on = e && (e.id !== 'oake' || r?.id === 'oake' || !!this.h.api.flag('exOakeStay') || went(this.h.api, 'oake') === 'key');
    const n = e ? (e.id === 'bell' && went(this.h.api, 'bell') === 'hang' ? 1 : e.id === 'table' && went(this.h.api, 'table') === 'wash' ? 1 : 0) : 0, key = on ? e!.id + n : '';
    if (this.find && this.find.id !== key) { this.h.scene.remove(this.find.g); this.find = null; }
    if (on && !this.find && V.isLoaded(e!.route[3][0], e!.route[3][1])) { const at = this.ground(e!.route[3][0] + 0.5, e!.route[3][1] + 0.5), m = exProp(this.h.props, e!.prop, n); if (m) { m.position.copy(at); this.h.scene.add(m); this.find = { id: key, g: m, at }; } }
    if (this.h.api.flag('exOakeStay') && Math.hypot(P.x - EXPEDITION_BY.oake.route[3][0], P.z - EXPEDITION_BY.oake.route[3][1]) > 90) this.h.api.setFlag('exOakeStay', 0);
    const p = this.party;
    if (p) { if ((p.until && performance.now() > p.until) || (p.lead === null && r && !this.near(r, P)) || (!r && p.lead === null && p.allies.every((a) => a.pos.distanceTo(P) > 60)) || (p.lead !== null && r)) this.leave(); return; }
    if (!r || !this.near(r, P)) return;
    const s = EXPEDITION_BY[r.id].route[r.at === 'meet' ? 0 : r.at === 'there' ? 3 : r.leg], far = Math.hypot(P.x - s[0], P.z - s[1]), at = r.at === 'meet' || far < 30 ? this.ground(s[0] + 0.5, s[1] + 0.5) : P.clone();
    if (V.isLoaded(at.x, at.z)) { this.gather(EXPEDITION_BY[r.id], r.crew, null, at); if (r.at === 'meet') this.party!.still = at; }
  }
  /** Near enough to where you'd be walking for them to be there. */
  private near(r: Run, P: THREE.Vector3): boolean {
    const R = EXPEDITION_BY[r.id].route, a = R[r.at === 'meet' ? 0 : r.at === 'there' ? 3 : r.leg], b = nextStop(r), dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz, t = L ? Math.max(0, Math.min(1, ((P.x - a[0]) * dx + (P.z - a[1]) * dz) / L)) : 0;
    return Math.hypot(P.x - a[0] - dx * t, P.z - a[1] - dz * t) < (r.at === 'walk' ? NEAR : 80);
  }
  private ground(x: number, z: number): THREE.Vector3 { return new THREE.Vector3(x, this.h.voxels.groundBelow(x, 160, z), z); }
  private gather(exp: Expedition, crew: CrewId[], lead: number | null, at: THREE.Vector3): void {
    const allies = crew.map((id, i) => {
      const c = CREW_BY[id], a = new Ally({ id: who(id), name: c.short, title: c.trade, role: 'damage', look: c.look, held: id === 'stannard' ? 'sword' : 'none', barks: { pull: [], low: [], kill: [], down: '', up: '' } } as unknown as Henchman, Math.max(1, this.h.level()), this.h.voxels);
      const t = (i / 3) * Math.PI * 2 + 0.5, q = this.ground(at.x + Math.cos(t) * 2.2, at.z + Math.sin(t) * 2.2); a.place(q.x, Math.abs(q.y - at.y) < 4 ? q.y : at.y, q.z); a.face(at.x, at.z); a.model.body.add(pack(this.h.props, i)); this.h.scene.add(a.model.root); return a;
    });
    this.party = { allies, crew, exp, lead, until: lead === null ? 0 : performance.now() + 90_000, foes: [], still: null, seats: null, yell: 0 };
  }
  private leave(): void { const p = this.party; if (!p) return; for (const a of p.allies) this.h.scene.remove(a.model.root); for (const e of p.foes) this.h.remove(e); this.party = null; }
  private sayOne(c: CrewId | null, text: string): void { const p = this.party; if (!p) return; const a = p.allies[c ? Math.max(0, p.crew.indexOf(c)) : Math.floor(Math.random() * 3)]; this.h.say(a.pos, text); }

  /** They follow in a bunch, and sit when there's somewhere to. The Corporal hits things. */
  private move(p: Party, dt: number, L: THREE.Vector3, P: THREE.Vector3): void {
    // (it's you they came for: they don't lose heart and trot off home while you're about, and they don't wait for ever if you go)
    for (const e of p.foes) { const d = Math.hypot(e.pos.x - P.x, e.pos.z - P.z); if (d > 70) { this.h.remove(e); e.hp = 0; } else if (d < 34) { e.home.x = P.x; e.home.z = P.z; if (e.state === 'idle' || e.state === 'wander' || e.state === 'return') e.state = 'chase'; } }
    p.foes = p.foes.filter((e) => { if (e.alive && e.hp > 0) return true; setTimeout(() => this.h.remove(e), 20000); return false; }); const yaw = this.h.yaw(), foe = p.foes.length ? p.foes.reduce((a, b) => (a.pos.distanceTo(L) < b.pos.distanceTo(L) ? a : b)) : null;
    if (foe && (p.yell -= dt) <= 0 && foe.pos.distanceTo(P) < 25) { p.yell = 7 + Math.random() * 5; const c = p.crew.find((q) => q !== 'stannard')!; this.sayOne(c, some(FIGHT)); }
    p.allies.forEach((a, i) => {
      if (p.seats) { const [x, z, ry] = SEATS[i], g = p.seats.position; a.pos.set(g.x + x, g.y, g.z + z); a.yaw = ry; a.model.setState('seated' as never); a.model.update(dt, 0); a.model.root.position.copy(a.pos); a.model.root.rotation.y = ry; return; }
      let moving = 0; const fights = p.crew[i] === 'stannard' && foe && foe.pos.distanceTo(a.pos) < 18;
      if (fights) { a.cd -= dt; if (foe!.pos.distanceTo(a.pos) > 2.1) { a.stepToward(foe!.pos.x, foe!.pos.z, 5.4, dt); moving = 5.4; } else { a.face(foe!.pos.x, foe!.pos.z); if (a.cd <= 0) { a.cd = a.every; a.act = 'attack'; a.actTime = 0; this.h.hit(foe!, a.hit); } } }
      else if (p.off) { const x = p.off.x + (i - 1) * 2, z = p.off.z + (i - 1) * 2; if (Math.hypot(x - a.pos.x, z - a.pos.z) > 3) { a.stepToward(x, z, 3.4 - i * 0.3, dt); moving = 3.4 - i * 0.3; } }
      else if (p.still && Math.hypot(a.pos.x - p.still.x, a.pos.z - p.still.z) < 3.6) { if (a.pos.distanceTo(P) < 9) a.face(P.x, P.z); }
      else {
        // (stopped somewhere, it's there that they come to)
        const T = p.still ?? L;
        const [ox, oz] = OFF[i], x = T.x + Math.cos(yaw) * ox + Math.sin(yaw) * oz, z = T.z - Math.sin(yaw) * ox + Math.cos(yaw) * oz, d = Math.hypot(x - a.pos.x, z - a.pos.z), far = Math.hypot(T.x - a.pos.x, T.z - a.pos.z);
        if (far > 38 || Math.abs(T.y - a.pos.y) > 14 || a.stuck > 3) { a.stuck = 0; const q = this.ground(x, z); a.place(q.x, Math.abs(q.y - T.y) < 5 ? q.y : T.y, q.z); }
        else if (a.inReach ? d > 2.4 && far > 2.6 : d > 0.7) { a.inReach = false; moving = Math.min(11, Math.max(2.4, d * 1.5)); if (!a.stepToward(x, z, moving, dt)) a.stuck += dt; else a.stuck = Math.max(0, a.stuck - dt); } else { if (!a.inReach) a.inReach = true; a.face(L.x, L.z); }
      }
      a.update(dt, moving);
    });
  }

  private leg(r: Run, p: Party, P: THREE.Vector3): void {
    const E = EXPEDITION_BY[r.id], [bx, bz] = nextStop(r), [ax, az] = E.route[r.leg], far = 1 - Math.hypot(bx - P.x, bz - P.z) / Math.hypot(bx - ax, bz - az);
    if (!r.met && far > 0.4) {
      if (!p.still) { p.still = P.clone(); if (!this.saidStop) { this.saidStop = true; const H = this.nextThing(r); const f = H.first && r.crew.includes(H.first) ? H.first : null; this.sayOne(f, f ? CREW_BY[f].hold : some(['Hold up.', 'Hang on a minute.', 'You’ll want to look at this.'])); } }
      else if (p.still.distanceTo(P) > 26) { p.still = null; }
      return;
    }
    if (!r.sprung && !r.quiet && r.leg > 0 && far > 0.7) { r.sprung = true; this.save(r); this.spring(r, p, P); }
    if (far > 0.5 && r.leg === 2 && Math.hypot(bx - P.x, bz - P.z) < GATHER + 3) { r.at = 'there'; r.heart = Math.max(1, r.heart - TIRED); this.save(r); this.h.sfx('discover'); this.h.banner(E.name, E.find); this.h.track(); }
  }
  private nextThing(r: Run): Happening { const left = WAY.filter((w) => !r.seen.includes(w.id)), k = [...(r.id + r.crew.join())].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, r.seen.length * 7 + Number(this.h.api.flag('n:exSet') ?? 0)); const first = left.filter((w) => r.crew.some((c) => w.picks.some((q) => q.who === c))); const pool = first.length ? first : left; return pool[k % pool.length]; }

  private spring(r: Run, p: Party, P: THREE.Vector3): void {
    const [type, n] = EXPEDITION_BY[r.id].foes[r.leg === 2 ? 1 : 0], m = Math.max(1, n - (r.crew.includes('brimble') ? 1 : 0)), x = Math.round(P.x), z = Math.round(P.z);
    this.foes(p, type, m, x, z); this.h.sfx('quest'); this.sayOne(r.crew.includes('stannard') ? 'stannard' : null, r.crew.includes('stannard') ? 'Get behind me! Three, four. And some I don’t know!' : 'There’s something coming!'); this.word(r, `a${r.leg}:${x}:${z}`);
  }
  private foes(p: Party, type: Expedition['foes'][0][0], n: number, x: number, z: number): void {
    for (let i = 0; i < n; i++) {
      let fx = x, fz = z; for (let k = 0; k < 8; k++) { const a = (i / n) * Math.PI * 2 + k * 0.6 + 0.3; fx = x + Math.cos(a) * 12; fz = z + Math.sin(a) * 12; if (Math.abs(this.h.voxels.groundBelow(fx, 160, fz) - this.h.voxels.groundBelow(x, 160, z)) < 5) break; }
      const e = new Enemy(ENEMIES[type], Math.floor(fx), Math.floor(fz), this.h.voxels); e.questTag = 'expedition'; e.respawnIn = Infinity; e.state = 'chase'; e.spawnKey = `ex${type}@${Math.floor(fx)},${Math.floor(fz)}`; this.h.add(e); p.foes.push(e);
    }
  }

  // ---------------------------------------------------------------- What you can do about it
  candidates(P: THREE.Vector3): { label: string; pos: THREE.Vector3; d: number; act: () => void }[] {
    const p = this.party, r = this.run, out: { label: string; pos: THREE.Vector3; d: number; act: () => void }[] = []; if (!this.h.free() || this.busy) return out;
    const f = this.find; if (f && !f.id.startsWith('oake') && f.at.distanceTo(P) < 4.5 && !p?.foes.length && (r?.at === 'there' || !r)) out.push({ label: r ? 'Have a look at it' : 'Have another look at it', pos: f.at.clone().setY(f.at.y + 1.7), d: 0.6, act: () => this.h.talk('exf_' + f.id.replace(/\d$/, ''), EXPEDITION_BY[f.id.replace(/\d$/, '')].find, '', null as never, f.at) });
    if (!p || p.lead !== null || !r || p.foes.length) return out;
    const near = p.allies.map((a) => ({ a, d: a.pos.distanceTo(P) })).sort((a, b) => a.d - b.d)[0], at = near.a.pos.clone().setY(near.a.pos.y + 2.2);
    if (r.at === 'meet') { if (near.d < 4.5) out.push({ label: 'Set off', pos: at, d: near.d * 0.3, act: () => this.go(r, p) }); return out; }
    if (r.at === 'walk' && p.still && !r.met) { if (near.d < 7 || p.still.distanceTo(P) < 5) out.push({ label: 'See what it is', pos: near.d < 7 ? at : P.clone().setY(P.y + 2), d: 0.5, act: () => this.happen(r, p) }); return out; }
    const [x, z] = nextStop(r); if (r.at === 'walk' && r.met && r.leg < 2 && Math.hypot(P.x - x, P.z - z) < GATHER) { out.push({ label: 'Make camp here', pos: P.clone().setY(P.y + 1.9), d: 0.5, act: () => this.camp(r, p) }); return out; }
    if (near.d < 1.9 && this.h.speed() < 0.5 && !p.seats) out.push({ label: 'See how everybody is', pos: at, d: near.d + 0.8, act: () => this.how(r, p, near.a.pos) });
    return out;
  }
  private go(r: Run, p: Party): void { r.at = 'walk'; r.leg = 0; r.met = r.sprung = r.quiet = false; this.saidStop = false; p.still = null; this.save(r); this.sayOne(null, some(ON)); this.h.sfx('open'); this.h.track(); this.word(r, 'on'); }
  private ok(r: Run, c: Choice): boolean { return (!c.who || r.crew.includes(c.who)) && (!c.use || r.sup[c.use] > 0) && (!c.food || c.food > 0 || r.sup.food + c.food >= 0 || c.food < 0) && (!c.marks || c.marks > 0 || this.h.marks() + c.marks >= 0); }
  /** What a choice costs, and what it does. */
  private apply(r: Run, h: Happening, k: number): void {
    const c = h.picks[k]; if (c.use) r.sup[c.use]--; if (c.h) r.heart = Math.max(0, Math.min(HEART_MOST, r.heart + c.h)); if (c.food) r.sup.food = Math.max(0, r.sup.food + c.food); if (c.marks) this.h.api.addMarks(c.marks); if (c.quiet) r.quiet = true; r.seen.push(h.id); r.log.push(c.then); this.save(r);
    const note = [c.use ? `One ${SUPPLIES[c.use].name.toLowerCase().replace(/^a |s$/g, '')} used` : '', c.food ? `${Math.abs(c.food)} day${Math.abs(c.food) > 1 ? 's' : ''}’ food ${c.food > 0 ? 'more' : 'gone'}` : '', c.h ? `Heart ${r.heart} of ${HEART_MOST}` : ''].filter(Boolean).join('. '); if (note) this.h.system(note + '.'); this.word(r, `${h.id}-${k}`);
  }
  private tag(r: Run, c: Choice): string { const s = c.use ? ` (${SUPPLIES[c.use].name.toLowerCase()}: you have ${r.sup[c.use]})` : ''; return c.say + s; }
  private nodes(r: Run, h: Happening, next: string | undefined, done: () => void): Record<string, DNode> {
    const out: Record<string, DNode> = { a: narr(h.text, { options: h.picks.map((c, k): DOption & { k: number } => ({ k, text: this.tag(r, c), next: 'p' + k, cond: () => this.ok(r, c) })) }) };
    h.picks.forEach((c, k) => { let did = false; out['p' + k] = narr(c.then, { effect: () => { if (did) return; did = true; this.apply(r, h, k); done(); }, ...(next ? { next } : {}) }); }); return out;
  }
  private happen(r: Run, p: Party): void {
    const H = this.nextThing(r), f = H.first && r.crew.includes(H.first) ? H.first : r.crew[0]; let c: Choice | null = null;
    this.h.talk('exway', CREW_BY[f].name, CREW_BY[f].trade, { start: () => 'a', nodes: this.nodes(r, H, undefined, () => { c = H.picks.find((q) => q.then === r.log[r.log.length - 1]) ?? null; r.met = true; this.save(r); }) }, p.allies[r.crew.indexOf(f)].pos, who(f)); this.busy = 0.2;
    this.after = () => { if (!r.met) return; p.still = null; this.saidStop = false; if (this.flat(r)) return; if (c?.foes) { r.sprung = true; this.save(r); this.spring(r, p, this.h.player()); } else this.sayOne(null, some(ON)); };
  }
  /** They've had enough. */
  private flat(r: Run): boolean { if (r.heart > 0) return false; this.h.talk('exway', CREW_BY[r.crew[0]].name, CREW_BY[r.crew[0]].trade, { start: () => 'a', nodes: { a: { text: 'We’ve had a talk. We’re going home. It isn’t you. It’s a bit you.', next: 'b' }, b: narr('Nobody’s cross. They all shake hands with you, one after another, and they go off together. You can hear them talking about hot baths.') } }, this.h.player().clone(), who(r.crew[0])); this.busy = 0.2; this.after = () => this.home(r, false); return true; }
  private home(r: Run, called: boolean): void { this.h.api.setFlag('exRun', 0); this.h.reward(Math.round(EXPEDITION_BY[r.id].xp * 0.15 * (r.leg + 1)), 0, [], called ? 'You all went home' : 'They went home'); this.h.bump('exHome'); this.word(r, 'end'); if (this.party) { const p = this.party, P = this.h.player(), a = this.h.yaw(); p.still = null; p.off = new THREE.Vector3(P.x + Math.sin(a) * 70, P.y, P.z + Math.cos(a) * 70); p.until = performance.now() + 16_000; } this.h.track(); }

  private how(r: Run, p: Party, at: THREE.Vector3): void {
    const c = r.crew[p.allies.findIndex((a) => a.pos === at)] ?? r.crew[0], mood = r.heart >= 5 ? 'Everybody’s having a lovely time. They keep saying so, and some of them sound surprised.' : r.heart >= 3 ? 'They’re all right. There’s been some talk about feet.' : r.heart === 2 ? 'Nobody’s said anything for a while. Somebody sighed, and then somebody else did.' : 'They’re walking a bit slower than you. They’ve started to say ‘if’.';
    const have = (Object.keys(SUPPLIES) as SupplyId[]).filter((s) => r.sup[s] > 0).map((s) => `${SUPPLIES[s].name.toLowerCase().replace(/^a /, '')}, ${r.sup[s]}`).join('. ');
    this.h.talk('exway', CREW_BY[c].name, CREW_BY[c].trade, { start: () => 'a', nodes: { a: narr(`${mood} Heart: ${r.heart} of ${HEART_MOST}. ${have ? `In the bags: ${have}.` : 'There’s nothing in the bags.'}`, { options: [{ text: 'On we go, then.' }, { text: 'That’s enough. We’re going home.', next: 'q' }] }), q: { text: 'Home home? You’ll not get your money back. Mrs Tripp’s very clear about it.', options: [{ text: 'No, you’re right. On we go.' }, { text: 'Home home.', effect: () => { this.after = () => this.home(r, true); } }] } } }, at, who(c)); this.busy = 0.2;
  }

  // ---------------------------------------------------------------- The night
  private camp(r: Run, p: Party): void {
    const g = this.h.api, [x, z] = nextStop(r), at = this.ground(x + 0.5, z + 0.5), second = r.leg === 1, need = second && r.crew.includes('anstey') ? 0 : 1, fed = r.sup.food >= need;
    const left = NIGHT.filter((q) => !r.seen.includes(q.id)), N = left[(Number(g.flag('n:exSet') ?? 0) * 3 + r.leg * 2 + r.crew[0].length) % left.length];
    const told = [...r.crew].sort((a, b) => Number(g.flag('exFire:' + a) ?? 0) - Number(g.flag('exFire:' + b) ?? 0)), T = told[second ? 1 : 0], k = Math.min(2, Number(g.flag('exFire:' + T) ?? 0)), pair = second ? PAIRS.find((q) => r.crew.includes(q.a) && r.crew.includes(q.b)) : undefined;
    const nodes: Record<string, DNode> = {
      e: narr(need === 0 ? 'Anstey looks in the bag. She looks in the hedge. An hour later, there’s dinner, and it’s the best you’ve had since you set off. You’ve still got all the food that you came with.' : fed ? some(['You put the tent up. It’s the right way round on the third go. Then you all sit down, and nobody says a word till the pot’s empty.', 'The fire takes. Somebody gets the lid off. You eat out of whatever there is, and it’s too hot, and nobody waits.', 'It’s beans. Everybody says how good they are. It’s been a long way, and they’re right.']) : 'You put the pot on. You’ve nothing to put in it. You all sit round it anyway, and watch the water boil.', { next: 'f', effect: () => { if (fed) r.sup.food -= need; r.heart = Math.max(0, r.heart - (fed ? TIRED : TIRED + 2)); this.save(r); this.h.system(`It’s been a long day’s walk. Heart ${r.heart} of ${HEART_MOST}.${need && fed ? ` Food for ${r.sup.food} more.` : ''}`); } }),
      f: { text: CREW_BY[T].fire[k], as: who(T), next: pair ? 's0' : 'a', effect: () => { if (!r.seen.includes('fire' + r.leg)) { r.seen.push('fire' + r.leg); g.setFlag('exFire:' + T, Number(g.flag('exFire:' + T) ?? 0) + 1); r.log.push(`${CREW_BY[T].short}, by the fire: ‘${CREW_BY[T].fire[k]}’`); } } },
      ...this.nodes(r, N, 'm', () => {}),
      m: narr(r.crew.includes('cleeve') ? 'It’s morning. Dr Cleeve’s been round everybody before you’re awake. You’ve a bandage on, and you don’t remember it, and nothing hurts.' : 'It’s morning. There’s a mist, and a bird, and somebody’s already got the kettle on.', { effect: () => this.dawn(r, p) }),
    };
    pair?.say.forEach(([c, text], i) => { nodes['s' + i] = { text, as: who(c), next: i < pair.say.length - 1 ? 's' + (i + 1) : 'a', ...(i === 0 ? { effect: () => { if (!r.seen.includes('pair')) { r.seen.push('pair'); r.heart = Math.max(1, Math.min(HEART_MOST, r.heart + pair.heart)); this.save(r); } } } : {}) }; });
    this.busy = 99; this.h.curtain(some(['You stop for the night.', 'It gets dark.', 'This’ll do.']), () => {
      const m = exCamp(this.h.props, r.leg + r.id.length); m.position.copy(at); this.h.scene.add(m); this.camps.push({ g: m, at }); p.seats = m; this.dusk = 20.4; this.word(r, 'c' + r.leg);
      const P = this.h.player(); if (Math.hypot(P.x - at.x, P.z - at.z) < 3.4) { const q = this.ground(at.x - 2.3, at.z + 1.2); P.copy(q); }
      setTimeout(() => { this.busy = 0.2; this.h.talk('exway', CREW_BY[T].name, CREW_BY[T].trade, { start: () => 'e', nodes }, at, who(T)); this.after = () => { if (r.seen.includes('night' + r.leg)) { const L = r.leg; this.busy = 99; this.h.curtain('And then it’s morning.', () => { this.dusk = null; p.seats = null; p.allies.forEach((a, i) => { const s = this.ground(at.x + SEATS[i][0] * 1.5, at.z + SEATS[i][1] * 1.5); a.place(s.x, s.y, s.z); }); r.leg = L + 1; r.met = r.sprung = r.quiet = false; this.saidStop = false; this.save(r); this.h.track(); setTimeout(() => { this.busy = 0; if (!this.flat(r)) this.sayOne(null, some(ON)); }, 900); }); } else { this.dusk = null; p.seats = null; this.h.scene.remove(m); this.camps = this.camps.filter((c) => c.g !== m); } }; }, 1100);
    });
  }
  private dawn(r: Run, p: Party): void {
    if (r.seen.includes('night' + r.leg)) return; r.seen.push('night' + r.leg); if (r.crew.includes('cleeve')) this.h.mend();
    if (r.crew.includes('gudge')) { const L = EXPEDITION_BY[r.id].level, it = L < 20 ? 'bronze_bar' : L < 50 ? 'silver_bar' : L < 75 ? 'cobalt_bar' : 'wolfram_bar'; this.h.give(it, 2); r.log.push('Gudge had been up early. There was a hole, and there was something out of it.'); }
    this.save(r); void p;
  }

  // ---------------------------------------------------------------- The end of it
  private finish(r: Run, pick: string): void {
    const E = EXPEDITION_BY[r.id], g = this.h.api, again = r.again || pick === 'again', f = (0.7 + r.heart * 0.1) * (again ? 0.5 : 1); if (!again) g.setFlag('exp:' + r.id, pick);
    r.log.push(`${E.find}. ${again ? 'It was still there.' : 'You’d got there.'}`); g.setFlag('exLog', { id: r.id, heart: r.heart, crew: r.crew, log: r.log }); g.setFlag('exRun', 0);
    this.h.reward(Math.round(E.xp * f), Math.round(E.marks * f * (r.crew.includes('lovibond') ? 1.25 : 1)), [], E.name); if (!again && E.item) this.h.give(E.item, 1);
    this.h.bump('exDone'); if (r.heart >= HEART_MOST) this.h.bump('exHappy'); if (!again) { if (r.id === 'oake') { g.setFlag('exOakeStay', 1); g.setStage('exOake', 'home'); } else g.setFlag('exTell', r.id); }
    this.h.sfx('levelUp'); this.h.banner(E.name, r.heart >= 5 ? 'And nobody wants to go home' : 'You got there'); this.word(r, 'done'); if (this.party) { this.party.still = this.party.allies[0].pos.clone(); this.sayOne(null, some(['Well! That was that.', 'We’ll see ourselves home. You go on.', 'Same again next week?'])); } this.h.track();
  }

  // ---------------------------------------------------------------- With a group
  private word(r: Run, what: string): void { this.h.tell(`ex:${r.id}:${r.crew.join('-')}:${this.h.me()}:${what}`, r.leg); }
  /** What the one who's leading says has happened. True if it was ours to hear. */
  remote(site: string, i: number): boolean {
    if (!site.startsWith('ex:')) return false; const [, id, cs, by, what, x, z] = site.split(':'), E = EXPEDITION_BY[id], crew = cs.split('-').filter((c) => CREW_BY[c]) as CrewId[], lead = Number(by); if (!E || crew.length !== 3 || this.run || lead === this.h.me()) return true;
    if (this.party?.lead === null) this.leave(); // (ours have finished, and they're only standing about)
    let p = this.party; const at = this.h.where(lead) ?? this.h.player();
    if (!p && what !== 'end' && what !== 'done') { this.gather(E, crew, lead, at); p = this.party; this.h.system(`${list(crew.map((c) => CREW_BY[c].short))} are on an expedition with you: ${E.name}.`); } if (!p || p.lead !== lead) return true;
    p.until = performance.now() + 90_000; const [h, k] = what.split('-'), H = [...WAY, ...NIGHT].find((q) => q.id === h);
    if (H && k !== undefined && H.picks[+k]) { this.h.system(H.picks[+k].then); }
    else if (/^a\d$/.test(what)) this.foes(p, E.foes[i === 2 ? 1 : 0][0], Math.max(1, E.foes[i === 2 ? 1 : 0][1] - (crew.includes('brimble') ? 1 : 0)), Number(x), Number(z));
    else if (/^c\d$/.test(what)) { const q = E.route[i + 1], c = this.ground(q[0] + 0.5, q[1] + 0.5), m = exCamp(this.h.props, i + id.length); m.position.copy(c); this.h.scene.add(m); this.camps.push({ g: m, at: c }); p.seats = m; this.h.mend(); }
    else if (what === 'on') p.seats = null;
    else if (what === 'done') { this.h.reward(Math.round(E.xp * 0.7), Math.round(E.marks * 0.6), this.h.api.flag('exg:' + id) || !E.item ? [] : [], E.name); if (!this.h.api.flag('exg:' + id) && E.item) { this.h.api.setFlag('exg:' + id, 1); this.h.give(E.item, 1); } this.h.bump('exDone'); this.h.banner(E.name, E.find); this.h.sfx('levelUp'); p.until = performance.now() + 15_000; }
    else if (what === 'end') p.until = performance.now() + 4000;
    return true;
  }

  panel(): EventPanel | null {
    const r = this.run, p = this.party; if (!p || p.lead !== null || !r || r.at === 'meet') return null; const E = EXPEDITION_BY[r.id], [bx, bz] = nextStop(r), [ax, az] = E.route[Math.min(2, r.leg)], P = this.h.player(), d = Math.hypot(bx - P.x, bz - P.z), t = Math.max(0, Math.min(1, 1 - d / Math.hypot(bx - ax, bz - az)));
    return { kind: 'escort', title: E.name, goal: p.foes.length ? 'See them off.' : r.at === 'there' ? 'You’re there. Have a look.' : !r.met && p.still ? 'They’ve stopped. See what it is.' : r.leg < 2 ? (r.met && d < GATHER ? 'This is the place. Make camp.' : `Walk to the ${r.leg ? 'second' : 'first'} camp.`) : 'It’s the last leg.', progress: (Math.min(2, r.leg) + (r.at === 'there' ? 1 : t)) / 3, count: `Heart ${r.heart} of ${HEART_MOST}. Food ${r.sup.food}` };
  }
  markers(): MapMarker[] {
    const r = this.run, out: MapMarker[] = []; if (!r) return out; const E = EXPEDITION_BY[r.id], [x, z] = nextStop(r); out.push({ x, z, kind: 'task', label: r.at === 'meet' ? `${E.name}: they’re waiting for you` : r.leg < 2 && r.at === 'walk' ? 'Somewhere to camp' : E.name });
    if (this.party) for (const a of this.party.allies) out.push({ x: a.pos.x, z: a.pos.z, kind: 'ally', label: a.name }); return out;
  }
}
/** One, two and three. */
export const list = (a: string[]): string => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
