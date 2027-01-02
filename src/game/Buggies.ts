import * as THREE from 'three';
import { Humanoid, type Appearance } from '../entities/humanoid';
import { buggyLook, mountModel, type CreatureModel, type MountLook } from '../entities/creatures';
import { characterDetail } from '../entities/lod';
import { passengerSeat, riderLift } from '../entities/seats';
import type { Particles } from '../systems/Particles';
import type { Sfx } from '../systems/Audio';
import { MB } from '../world/betterLand';
import { BUGGY_ROUND, BUGGY_STANDS, RING, type UV } from '../world/oldMoneyPlan';
import { lane, laneAt, type Lane } from './betterLanes';

// STEAM BUGGIES (docs/MUCH_BETTER.md; owner: "rentable steampunk style golf carts npc's ride around that area and you can rent one and drive
// around the golf course and island but it cant go in water or it despawns"). The members' go round the lake and the course all day, two to a
// buggy. You can have one too, from the sheds: get in and drive it like a horse that hisses. Leave it and it waits for you. Drive it into water
// and that's the end of it.

/** What one costs, and how long it'll stand where you left it. */
export const BUGGY_PRICE = 15;
const STANDS_FOR = 600;
export interface BuggyHost {
  scene: THREE.Scene; particles: Particles;
  player(): THREE.Vector3; camera(): THREE.Vector3; ground(x: number, y: number, z: number): number; wet(x: number, y: number, z: number): boolean;
  away(): boolean; busy(): boolean; small(): boolean; look(): Appearance; golfing(): boolean;
  /** Get in: the game drives it from there, as it would a mount. */
  ride(m: CreatureModel, look: MountLook, key: string): void; riding(): CreatureModel | null; off(): void;
  marks(): number; pay(n: number): void; flag(k: string): unknown; setFlag(k: string, v: unknown): void;
  say(pos: THREE.Vector3, h: number, text: string): void; system(t: string): void; sfx(n: Sfx, v?: number): void; playFrom(n: Sfx, x: number, y: number, z: number, v: number, big: number): void;
}
/** The way two people in a buggy pass the time. */
const CHAT: [string, string][] = [
  ['Is it on the left or the right here?', 'It’s on whichever we’re on.'], ['That one’s for sale.', 'They’re all for sale, Edmund. We live here.'], ['We could walk it.', 'Walk it? In THESE?'],
  ['You’ve just driven over a hole.', 'There’s four more.'], ['Who’s that?', 'Nobody. Wave.'], ['Did you bring the clubs?', 'I thought this was the club.'], ['It’s making a noise.', 'It’s steam. It’s all noise.'],
  ['We’ve been past here.', 'It’s a circle, dear.'], ['What’s this lever?', 'We don’t do that lever.'],
];
const SHOUT = ['FORE! No, hang on. Beep!', 'We’ve got right of way! We asked!', 'Is it a member?', 'I haven’t done stopping yet!', 'Mind out! It’s got no opinion of you!'];
const PICK = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
/** Round the lake by the ring road, this far outside its middle line. */
function ringPts(o: number, back: boolean): UV[] {
  const q = RING, out: UV[] = [], r = q.r + o; for (const [cu, cv, a0] of [[q.u1 - q.r, q.v0 + q.r, -Math.PI / 2], [q.u1 - q.r, q.v1 - q.r, 0], [q.u0 + q.r, q.v1 - q.r, Math.PI / 2], [q.u0 + q.r, q.v0 + q.r, Math.PI]]) for (let i = 0; i <= 8; i++) { const a = a0 + (i / 8) * Math.PI / 2; out.push([cu + Math.cos(a) * r, cv + Math.sin(a) * r]); } return back ? out.reverse() : out;
}
interface Buggy { look: MountLook; lane: Lane; s: number; v: number; x: number; y: number; z: number; yaw: number; tilt: number; who: [Appearance, Appearance]; model?: CreatureModel; men?: [Humanoid, Humanoid]; shown: boolean; puff: number; said: number; reply?: { t: number; text: string } }

export class Buggies {
  private cars: Buggy[] = []; private hushed = 3; private left: { m: CreatureModel; look: MountLook; key: string; t: number } | null = null; private mine: { look: MountLook; key: string } | null = null; private puff = 0; private last = new THREE.Vector3();
  constructor(private readonly h: BuggyHost) {}

  near(r: number): boolean { const p = this.h.player(); return !this.h.away() && Math.hypot(p.x - (MB.x - 150), p.z - (MB.z - 60)) < r; }
  candidates(p: THREE.Vector3): { label: string; sub?: string; pos: THREE.Vector3; use: () => void }[] {
    if (this.h.riding() || this.h.golfing() || !this.near(420)) return []; const out: { label: string; sub?: string; pos: THREE.Vector3; use: () => void }[] = [];
    if (this.left && this.left.m.root.position.distanceTo(p) < 3.2) { const q = this.left; out.push({ label: 'Get back in', sub: 'your buggy', pos: q.m.root.position.clone().setY(q.m.root.position.y + 1), use: () => { this.left = null; this.mine = { look: q.look, key: q.key }; this.h.ride(q.m, q.look, q.key); } }); return out; }
    for (const s of BUGGY_STANDS) { const x = MB.x + s.u, z = MB.z + s.v; if (Math.hypot(x - p.x, z - p.z) < 3.4 && Math.abs(p.y - s.y) < 3) out.push({ label: 'Rent a steam buggy', sub: `${BUGGY_PRICE} marks; it doesn’t swim`, pos: new THREE.Vector3(x, s.y + 1.1, z), use: () => this.rent(s) }); }
    return out;
  }
  private rent(s: { u: number; v: number; y: number; yaw: number }): void {
    if (this.h.marks() < BUGGY_PRICE) { this.h.system(`It’s ${BUGGY_PRICE} marks, and you haven’t got them. They’d like you to go and get them.`); this.h.sfx('fail', 0.5); return; }
    this.h.pay(BUGGY_PRICE); if (this.left) { this.left.m.root.removeFromParent(); this.left = null; }
    const n = Math.floor(Math.random() * 6), look = buggyLook(n), m = mountModel(look), x = MB.x + s.u, z = MB.z + s.v; m.root.position.set(x, this.h.ground(x, s.y + 3, z), z); m.root.rotation.y = s.yaw; this.h.scene.add(m.root); this.mine = { look, key: `mount_buggy.${n}0` }; this.h.ride(m, look, this.mine.key); this.h.sfx('bell', 0.35);
    const first = !this.h.flag('buggyTold'); this.h.setFlag('buggyTold', 1); this.h.system(first ? 'It hisses at you, and it’s yours. Drive it anywhere on the island. Not the lake. Not the sea. They were very clear about the sea. Get out the way you’d get off a horse.' : 'It hisses at you, and it’s yours till you lose it.');
  }
  /** You've got out of it. */
  /** Somebody wants the ground it's stood on. */
  tow(near: (x: number, z: number) => boolean): void { const q = this.left?.m.root; if (q && near(q.position.x, q.position.z)) { q.removeFromParent(); this.left = null; } }
  leave(m: CreatureModel): void { if (!this.mine) { m.root.removeFromParent(); return; } const q = m.root.position; if (this.h.wet(q.x, q.y + 0.25, q.z)) { this.mine = null; this.gone(m); return; } if (this.left) this.left.m.root.removeFromParent(); m.setAnim('idle'); this.left = { m, look: this.mine.look, key: this.mine.key, t: STANDS_FOR }; this.mine = null; }
  /** It's gone in the water. */
  private gone(m: CreatureModel): void {
    const p = m.root.position.clone(); m.root.removeFromParent(); for (let i = 0; i < 5; i++) this.h.particles.burst(new THREE.Vector3(p.x + (i % 3 - 1) * 0.7, p.y + 1 + i * 0.3, p.z + ((i * 7) % 3 - 1) * 0.7), '#f4f6f4', 20); this.h.particles.splash(p, 24); this.h.sfx('splash', 0.8); this.h.sfx('sizzle', 0.8);
    const n = Number(this.h.flag('buggySunk') ?? 0) + 1; this.h.setFlag('buggySunk', n); this.h.system(n === 1 ? 'There’s a hiss, and a long sigh, and then there’s just the lake. They did say.' : n === 2 ? 'That’s two. They’ve started a board.' : `That’s ${n}. The board’s got your name on it.`);
  }

  update(dt: number): void {
    const H = this.h, p = H.player(), cam = H.camera(), here = this.near(300); this.hushed -= dt;
    // yours: the steam, and the water
    const R = this.mine ? H.riding() : null;
    if (this.mine && !R) this.mine = null;
    if (R) {
      const q = R.root.position, v = this.last.distanceTo(q) / Math.max(dt, 1e-3); this.last.copy(q); this.steam(q, R.root.rotation.y, dt, v, (this.puff -= dt) <= 0); if (this.puff <= 0) this.puff = v > 9 ? 0.16 : v > 1 ? 0.3 : 0.9;
      if (H.wet(q.x, q.y + 0.25, q.z)) H.off(); else if (!this.near(440)) { H.off(); if (this.left) { this.left.m.root.removeFromParent(); this.left = null; } H.system('That’s as far as it goes. It turns round and goes home.'); }
    }
    if (this.left) { const q = this.left; q.t -= dt; if (q.t <= 0 || H.away() || q.m.root.position.distanceTo(p) > 320) { q.m.root.removeFromParent(); this.left = null; } }
    // the members'
    if (!here) { for (const c of this.cars) this.stow(c); this.cars = []; return; }
    if (!this.cars.length) { const a = lane(ringPts(1.6, false), []), b = lane(ringPts(-1.6, true), []), g = lane(BUGGY_ROUND, []), few = H.small(); let i = 0; const add = (ln: Lane, k: number) => this.cars.push({ look: buggyLook(i++), lane: ln, s: ln.len * k, v: 0, x: 0, y: MB.y, z: 0, yaw: 0, tilt: 0, who: [H.look(), H.look()], shown: false, puff: Math.random(), said: 4 + Math.random() * 9 }); add(a, 0.1); add(b, 0.5); add(g, 0.05); add(g, 0.55); if (!few) { add(a, 0.6); add(b, 0.95); add(g, 0.3); add(g, 0.8); } }
    for (const c of this.cars) this.drive(c, Math.min(dt, 0.1), p, cam, R);
  }
  private stow(c: Buggy): void { c.model?.root.removeFromParent(); for (const m of c.men ?? []) m.root.removeFromParent(); c.model = undefined; c.men = undefined; c.shown = false; }
  private steam(q: THREE.Vector3, yaw: number, dt: number, v: number, now: boolean): void {
    void dt; if (!now) return; const sn = Math.sin(yaw), cs = Math.cos(yaw), x = q.x - sn * 0.9 + cs * 0.04, z = q.z - cs * 0.9 - sn * 0.04; this.h.particles.smoke(new THREE.Vector3(x, q.y + 2.35, z)); if (v > 1) this.h.playFrom('snuff', x, q.y + 1, z, v > 9 ? 0.16 : 0.11, 0.5);
  }
  private drive(c: Buggy, dt: number, p: THREE.Vector3, cam: THREE.Vector3, R: CreatureModel | null): void {
    const H = this.h, ln = c.lane, sn = Math.sin(c.yaw), cs = Math.cos(c.yaw); let goal = 5.4, you = false;
    const see = (x: number, z: number, side: number) => { const dx = x - c.x, dz = z - c.z, f = dx * sn + dz * cs, w = dx * cs - dz * sn; return f > 0 && Math.abs(w) < side ? f : 99; };
    for (const o of this.cars) if (o !== c) { const same = Math.cos(o.yaw - c.yaw) > 0.3, f = see(o.x, o.z, same ? 1.6 : 1.1) - 3.4; if (f < 6 && (same || this.cars.indexOf(c) > this.cars.indexOf(o))) goal = Math.min(goal, Math.max(0, f)); }
    if (Math.abs(p.y - c.y) < 2.5) { const f = see(p.x, p.z, R ? 2 : 1.3) - (R ? 3.6 : 2.6); if (f < 5) { goal = Math.min(goal, Math.max(0, f)); you = f < 1.4; } }
    c.v += Math.max(-9 * dt, Math.min(2.2 * dt, goal - c.v)); if (goal === 0 && c.v < 0.05) c.v = 0; c.s = (c.s + c.v * dt) % ln.len;
    c.x = MB.x + laneAt(ln, c.s, 0); c.z = MB.z + laneAt(ln, c.s, 1); c.yaw = Math.atan2(laneAt(ln, c.s + 1.5, 0) - laneAt(ln, c.s - 1.5, 0), laneAt(ln, c.s + 1.5, 1) - laneAt(ln, c.s - 1.5, 1));
    const far = Math.hypot(c.x - p.x, c.z - p.z); if (far > (H.small() ? 80 : 130)) { if (c.shown) { c.model?.root.removeFromParent(); for (const m of c.men ?? []) m.root.removeFromParent(); c.shown = false; } return; }
    c.model ??= mountModel(c.look); c.men ??= [new Humanoid(c.who[0]), new Humanoid(c.who[1])]; if (!c.shown) { H.scene.add(c.model.root, c.men[0].root, c.men[1].root); c.shown = true; c.y = H.ground(c.x, MB.y + 7, c.z); }
    const f = H.ground(c.x + sn * 0.9, c.y + 2.5, c.z + cs * 0.9), b = H.ground(c.x - sn * 0.9, c.y + 2.5, c.z - cs * 0.9); c.y += ((f + b) / 2 - c.y) * Math.min(1, dt * 7); c.tilt += (Math.max(-0.35, Math.min(0.35, Math.atan2(b - f, 1.8))) - c.tilt) * Math.min(1, dt * 5);
    const r = c.model.root, d = r.position.distanceTo(cam), jig = c.v > 0.3 ? Math.sin(performance.now() * 0.03 + c.s) * 0.012 : 0; r.position.set(c.x, c.y + jig, c.z); r.rotation.set(c.tilt, c.yaw, 0, 'YXZ'); if (d < 90) c.model.update(dt, c.v);
    const seat = passengerSeat(c.look, 0, c.x, c.y, c.z, c.yaw)!; c.men.forEach((m, i) => { m.root.position.set(i ? seat.x : c.x, c.y + jig + riderLift(c.look), i ? seat.z : c.z); m.root.rotation.y = c.yaw; if (d < 60) { m.setState('seated'); m.update(dt, 0); } characterDetail(m.root, d); });
    if ((c.puff -= dt) <= 0) { c.puff = c.v > 1 ? 0.42 : 1.1; if (d < 70) this.steam(r.position, c.yaw, dt, c.v, true); }
    c.said -= dt; if (c.reply && (c.reply.t -= dt) <= 0) { H.say(c.men[1].root.position.clone(), 1.9, c.reply.text); c.reply = undefined; }
    if (this.hushed > 0 || c.said > 0 || far > 18 || H.busy()) return;
    if (you && c.v < 0.5) { H.say(c.men[0].root.position.clone(), 1.9, PICK(SHOUT)); c.said = 9; this.hushed = 3; } else if (Math.random() < 0.02) { const [q, a] = PICK(CHAT); H.say(c.men[0].root.position.clone(), 1.9, q); c.reply = { t: 2.6, text: a }; c.said = 24; this.hushed = 9; }
  }
  markers(): { x: number; z: number; label: string; kind: 'quest' }[] { const q = this.left; return q && q.m.root.position.distanceTo(this.h.player()) > 9 ? [{ x: q.m.root.position.x, z: q.m.root.position.z, label: 'Your buggy', kind: 'quest' }] : []; }
}
