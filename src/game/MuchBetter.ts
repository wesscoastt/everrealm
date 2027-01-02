import * as THREE from 'three';
import { PIPE } from '../data/betterSigns';
import { wagonOf } from '../data/roadCompanies';
import { CreatureModel, mountModel, type MountLook } from '../entities/creatures';
import { Humanoid, type Appearance } from '../entities/humanoid';
import { characterDetail } from '../entities/lod';
import { riderLift } from '../entities/seats';
import type { Sfx } from '../systems/Audio';
import { bigLetter, SIGNAL_LAMPS, wheelRotor } from '../world/betterProps';
import { MB, MB_HILL } from '../world/betterLand';
import { CORDS, GRABBIT, HORNS, mb, QUEUE, ROUND, SHAFT, SIGNALS, SOUTH_TURN, VIEWS, WEST_TURN, WHEELS, ZEBRA, EAST_TURN } from '../world/muchBetter';
import { Batcher, flat, mat4, type PropMaterials } from '../world/props';
import { lane, laneAt, type Lane, type P2 } from './betterLanes';

// Everything in Much Better that moves (docs/MUCH_BETTER.md; the town's world/muchBetter.ts): the carts and the lights they stop for, the
// name on the Hill, the wheels at Toil, what comes out of the horns, whoever's following you about, and the pie round.
//
// The lights run off the realm's clock, so that two people stood at the same corner are kept waiting by the same one. Red End is stuck on
// red till somebody does something about Amber (the quest "Red"; flag mbLights = 'go' | 'minute' | 'street').

type Arm = 's' | 'n' | 'e' | 'w' | 'z';
type Lamp = 'r' | 'a' | 'g';
export interface BetterHost {
  scene: THREE.Scene; M(): PropMaterials; ui: HTMLElement;
  now(): number; player(): THREE.Vector3; camera(): THREE.Vector3; ground(x: number, z: number): number;
  away(): boolean; busy(): boolean; small(): boolean;
  look(): Appearance;
  say(pos: THREE.Vector3, h: number, text: string): void; system(text: string): void; banner(title: string, sub: string, small?: boolean): void;
  playFrom(name: Sfx, x: number, y: number, z: number, v: number, big: number): void; sfx(name: Sfx, v?: number): void;
  flag(k: string): unknown; setFlag(k: string, v: unknown): void; marks(n: number): void; xp(n: number): void; persist(): void;
}

// ---------------------------------------------------------------- The roads the carts go round
/** Round a circle from one bearing to another (bearings run from south, by way of east), the way the traffic goes. */
const arc = (c: { u: number; v: number }, r: number, from: number, to: number): P2[] => { const n = Math.max(3, Math.round(Math.abs(to - from) * r / 1.2)); return Array.from({ length: n + 1 }, (_, i) => { const a = from + (to - from) * i / n; return [c.u + Math.sin(a) * r, c.v + Math.cos(a) * r]; }); };
const L = 2.25, RR = 7.8, PI = Math.PI;
const NORTH: P2[] = [[L, 72], [L, -26]], SOUTH: P2[] = [[-L, -26], [-L, 72]], TOP = arc(ROUND, RR, 0.34, 2 * PI - 0.34), BOTTOM = arc(SOUTH_TURN, RR, -PI + 0.34, PI - 0.34);
const ZN: [P2, Arm] = [[L, ZEBRA.v + 4.6], 'z'], ZS: [P2, Arm] = [[-L, ZEBRA.v - 4.6], 'z'];
const WESTC = arc(WEST_TURN, 7, -1.5 * PI - 0.0 + 0.34, 0.5 * PI - 0.34), EASTC = arc(EAST_TURN, 7, -0.5 * PI + 0.34, 1.5 * PI - 0.34);
/** Up Better Street, round Moxon, and down again. */
const A = lane<Arm>([...NORTH, ...TOP, ...SOUTH, ...BOTTOM], [[[L, 29.6], 's'], [[-L, 10.4], 'n'], ZN, ZS]);
/** In from the west, right at the lights, round the bottom, and left at the lights. */
const C = lane<Arm>([[-78, 20 + L], [-7, 20 + L], [-L - 0.4, 26], [-L, 72], ...BOTTOM, [L, 72], [L, 24], [-3, 20 - L], [-78, 20 - L], ...WESTC], [[[-9.6, 20 + L], 'w'], [[L, 29.6], 's'], ZN, ZS]);
/** As the first, by way of Grabbit & Go's tube and its hatch. */
const D = lane<Arm>([...NORTH, ...TOP, [-L, -26], [-L, 60], [-5, 66], [-27, 66], [-30, 69], [-30, 83], [-27, 86], [-10, 86], ...arc(SOUTH_TURN, RR, -0.5 * PI - 0.1, PI - 0.34)], [[[L, 29.6], 's'], [[-L, 10.4], 'n'], ZN, ZS]);
/** Straight along Onward Street, which nobody could do till Red End moved. */
const E = lane<Arm>([[-78, 20 + L], [78, 20 + L], ...EASTC, [78, 20 - L], [-78, 20 - L], ...WESTC], [[[-9.6, 20 + L], 'w'], [[9.6, 20 - L], 'e']]);

interface Cart { look: MountLook; who: Appearance; lane: Lane<Arm> | null; s: number; v: number; x: number; z: number; yaw: number; steed?: CreatureModel; man?: Humanoid; wait: number; said: number; shown: boolean; pies: number }

const WAITING = ['Oh, come ON.', 'It was green! I SAW it!', 'I’ve got a pie getting cold here.', 'I could’ve walked it. I could’ve CRAWLED it.', 'Is it broken? It’s broken.', 'I left home before I was up for this.', 'That was our green. That was ours.'];
const INWAY = ['I’m DRIVING here!', 'Some of us have got somewhere to be!', 'It’s a ROAD!', 'Pavement! That’s what it’s FOR!', 'Oh, take your time. No, do.', 'My horse has got a family!', 'Use the stripes! There’s stripes!'];
const MOVING = ['Move over, Sunday driver!', 'Indicate!', 'You see that? No hands. No HANDS.', 'Thank you! Oh, no, I’ll just STOP, shall I?', 'That was my turning.', 'He learned that on a donkey.'];
const QUEUERS = ['It’ll change. It’s got to change.', 'I had a beard when I left. No, I didn’t. I’ve got one now.', 'I was only going for milk.', 'Don’t get out. The minute you get out, it’ll change.', 'I’ve voted twice since I got here.', 'My eldest’s started walking. I saw it from the cart.'];
const FANS = ['That’s them! Are you going left? We’re all going left!', 'What are you thinking? Is it about us?', 'I had that hat first. No, I didn’t. I love that hat.', 'Say something! Say it again!', 'They looked at me!', 'I do everything they do. I don’t know why they do it.', 'They’ve stopped. Everyone stop.', 'Can you sign my turnip?'];
const PICK = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
const LIT = { r: '#ff4434', a: '#ffb428', g: '#48f07c' }, OUT = { r: '#3a1210', a: '#3a2a0c', g: '#0e3018' };
const AT = new THREE.Vector3();

/** A round of pies for Grabbit & Go: three doors in Meadow View, and ninety seconds. */
interface Round { doors: number[]; i: number; left: number; total: number; late: number }

export class MuchBetter {
  private carts: Cart[] = [];
  private root = new THREE.Group();
  private built = false;
  private lamps: { arm: Arm; m: THREE.MeshBasicMaterial[] }[] = [];
  private letters: THREE.Group | null = null; private word = '';
  private rotors: THREE.Group[] = []; private runners: Humanoid[] = []; private shaft: THREE.Mesh | null = null;
  private zebraAt = -99; private was: Record<string, Lamp> = {};
  private pipe = { t: 8, k: -1, i: 0, lines: [] as string[] }; private order: number[] = [];
  private fans: { model: Humanoid; x: number; z: number; child: boolean }[] = []; private trail: THREE.Vector3[] = [];
  /** Tarquin Bright's, stood behind him, while he's got them. */
  private gaggle: Humanoid[] = [];
  private hushed = 4; round: Round | null = null; private clock: HTMLElement | null = null; private mode = '';

  constructor(private readonly host: BetterHost) { this.root.name = 'muchBetter'; }

  /** Are you there? */
  near(r = 190): boolean { const p = this.host.player(); return !this.host.away() && Math.hypot(p.x - MB.x, p.z - MB.z) < r; }

  /** What a light's showing. The middle one isn't there until Amber comes back. */
  light(arm: Arm): Lamp {
    const t = this.host.now() / 1000, way = this.host.flag('mbLights');
    if (arm === 'z') { const q = t - this.zebraAt; return q < 3 ? (way ? 'a' : 'g') : q < 15 ? 'r' : 'g'; }
    if (arm === 'e' && (!way || way === 'street')) return 'r';
    const slow = way === 'minute', a = way ? (slow ? 9 : 3) : 0, G = 15, W = 9, all = 1.5, cyc = G + a + all + W + a + all, k = ((t % cyc) + cyc) % cyc, ns = arm === 'n' || arm === 's';
    if (ns) return k < G ? 'g' : k < G + a ? 'a' : 'r';
    const j = k - (G + a + all); return j < 0 ? 'r' : j < W ? 'g' : j < W + a ? 'a' : 'r';
  }

  private setMode(): void {
    // who's on which road: it changes when the lights do
    const way = String(this.host.flag('mbLights') ?? ''), mode = way + (this.host.small() ? 's' : ''); if (mode === this.mode && this.carts.length) return;
    for (const c of this.carts) this.stow(c); this.carts = []; this.mode = mode;
    let seed = 40417; const r = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff), few = this.host.small();
    const add = (ln: Lane<Arm> | null, s: number, x = 0, z = 0) => this.carts.push({ look: wagonOf(r, 'serra', r() < 0.5 ? 'cart' : 'covered'), who: this.host.look(), lane: ln, s, v: 0, x, z, yaw: -PI / 2, wait: 0, said: 0, shown: false, pies: 0 });
    for (let i = 0; i < (few ? 2 : 4); i++) add(A, A.len * (i + 0.15) / (few ? 2 : 4)); for (let i = 0; i < (few ? 1 : 3); i++) add(C, C.len * (i + 0.55) / (few ? 1 : 3)); add(D, D.len * 0.62);
    if (way === 'go' || way === 'minute') { for (let i = 0; i < (few ? 1 : 3); i++) add(E, E.len * (i + 0.3) / (few ? 1 : 3)); } else for (const u of QUEUE) { const p = mb(u + 3, 20 - L); add(null, 0, p.x, p.z); }
  }
  private stow(c: Cart): void { for (const o of [c.steed?.root, c.man?.root]) { o?.parent?.remove(o); o?.traverse((q) => (q as THREE.Mesh).geometry?.dispose()); } c.steed = c.man = undefined; c.shown = false; }

  private build(): void {
    this.built = true; this.host.scene.add(this.root); const M = this.host.M();
    const disc = new THREE.CircleGeometry(0.265, 20);
    for (const q of SIGNALS) { const g = new THREE.Group(), p = mb(q.u, q.v), m: THREE.MeshBasicMaterial[] = []; g.position.set(p.x, MB.y, p.z); g.rotation.y = q.ry; for (const [y] of SIGNAL_LAMPS) { const k = new THREE.MeshBasicMaterial({ color: '#222' }), d = new THREE.Mesh(disc, k); d.position.set(0, y, 0.352); g.add(d); m.push(k); } this.root.add(g); this.lamps.push({ arm: q.arm, m }); }
    for (const [i, w] of WHEELS.entries()) {
      const b = new Batcher(); b.addGroup(wheelRotor(M), mat4(0, 0, 0, 0)); const inner = b.build(true), g = new THREE.Group(), p = mb(w.u, w.v); g.add(inner); g.position.set(p.x, MB.y + 2.35, p.z); g.rotation.y = PI / 2; this.root.add(g); this.rotors.push(inner);
      const h = new Humanoid(this.host.look()); h.root.position.set(p.x, MB.y + 0.42, p.z); h.root.rotation.y = i ? PI : 0; this.root.add(h.root); this.runners.push(h);
    }
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1, 8), flat('#5a4632')), a = mb(SHAFT.u1, SHAFT.v), b = mb(WHEELS[0].u, SHAFT.v), len = b.x - a.x + 1.4; s.scale.y = len; s.rotation.z = PI / 2; s.rotation.order = 'ZYX'; s.position.set((a.x + b.x) / 2, SHAFT.y, a.z); s.castShadow = true; this.root.add(s); this.shaft = s;
  }
  private drop(): void {
    this.built = false; this.host.scene.remove(this.root); for (const c of this.carts) this.stow(c); for (const f of this.fans) { this.host.scene.remove(f.model.root); } this.fans = []; this.trail = []; for (const m of this.gaggle) this.host.scene.remove(m.root); this.gaggle = [];
    this.root.traverse((o) => (o as THREE.Mesh).geometry?.dispose()); this.root.clear(); this.lamps = []; this.rotors = []; this.runners = []; this.shaft = null; this.endRound();
  }

  /** The name on the Hill. It can be seen from a long way out at sea; what it says is up to you (flag mbEnd). */
  private sign(d: number): void {
    const end = this.host.flag('mbEnd'), word = end === 'shut' ? 'WORSE' : end === 'slow' ? 'BETTER' : 'MUCH BETTER';
    if (this.letters && (d > 760 || word !== this.word)) { this.host.scene.remove(this.letters); this.letters.traverse((o) => (o as THREE.Mesh).geometry?.dispose()); this.letters = null; }
    if (this.letters || d > 700) return;
    const b = new Batcher(), v = MB_HILL.v + 14, gap = 12, s = 1.9; this.word = word;
    [...word].forEach((ch, i) => { if (ch === ' ') return; const p = mb((word.length > 6 ? i - 5 : i) * gap + 3, v), y = Math.min(...[-3, 0, 3].map((k) => this.host.ground(p.x + k, p.z))); b.addGroup(bigLetter(ch, s), mat4(p.x, y - 0.3, p.z, 0)); });
    this.letters = b.build(true); this.host.scene.add(this.letters);
  }

  candidates(p: THREE.Vector3): { label: string; pos: THREE.Vector3; use: () => void }[] {
    if (!this.near(150)) return []; const out: { label: string; pos: THREE.Vector3; use: () => void }[] = [];
    for (const q of CORDS) { const a = mb(q.u, q.v); if (Math.hypot(a.x - p.x, a.z - p.z) < 2.6) out.push({ label: 'Pull the cord, then wait', pos: new THREE.Vector3(a.x, MB.y + 1.2, a.z), use: () => this.pull() }); }
    if (this.round) VIEWS.forEach((h, i) => { const d = this.door(i); if (Math.hypot(d.x - p.x, d.z - p.z) < 2.8) out.push({ label: 'Knock with the pie', pos: new THREE.Vector3(d.x, MB.y + 1.2, d.z), use: () => this.knock(i) }); void h; });
    return out;
  }
  private pull(): void {
    const t = this.host.now() / 1000; this.host.sfx('click', 0.7); const n = Number(this.host.flag('mbCord') ?? 0) + 1; this.host.setFlag('mbCord', n);
    if (t - this.zebraAt < 18) { this.host.system('Pulling it again doesn’t do anything. You pull it again.'); return; } this.zebraAt = t;
    this.host.system(n === 1 ? 'Somewhere up in the box, a bell rings, and somebody puts their sandwich down.' : 'The bell rings in the box.');
  }

  // ---------------------------------------------------------------- Hot, or It's Free
  private door(i: number): { x: number; z: number } { const h = VIEWS[i]; return mb(h.u + 3.5, h.s ? h.v + 9.2 : h.v - 1.2); }
  /** Three pies, three doors, ninety seconds. Called from the hatch (data/content/muchBetter.ts). */
  startRound(): void {
    const pool = VIEWS.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, 3); this.round = { doors: pool, i: 0, left: 95, total: 95, late: 0 };
    this.host.banner('Hot, or It’s Free', `The first one’s for No. ${VIEWS[pool[0]].n}, Meadow View`, true); this.host.sfx('bell', 0.4); this.face();
  }
  get running(): boolean { return !!this.round; }
  private knock(i: number): void {
    const R = this.round; if (!R) return; const d = this.door(i), at = AT.set(d.x, MB.y, d.z).clone(); this.host.sfx('click', 0.8);
    if (R.doors[R.i] !== i) { R.left -= 4; this.host.say(at, 2.3, PICK(['I’m not hungry. I’m next door, I think.', 'Pie? I’m 7. Am I? Look at the sign.', 'That’s for the other house. The one like this.', 'You came yesterday. Was that here?'])); return; }
    this.host.sfx('coin', 0.7); this.host.say(at, 2.3, PICK(['It’s hot! I’ve got to PAY for this?', 'You’re early. I’m not hungry yet. I had a plan.', 'Five stars! How many is there? Five!', 'I ordered a salad. No, I didn’t.'])); R.i++;
    if (R.i < 3) { this.host.system(`Next: No. ${VIEWS[R.doors[R.i]].n}.`); return; }
    const left = Math.round(R.left), best = Number(this.host.flag('mbPieBest') ?? 0), first = !this.host.flag('mbPies'); this.host.setFlag('mbPies', Number(this.host.flag('mbPies') ?? 0) + 1); if (left > best) this.host.setFlag('mbPieBest', left);
    const day = Math.floor(this.host.now() / 86400000), paid = this.host.flag('mbPieDay') === day; if (!paid) { this.host.setFlag('mbPieDay', day); this.host.marks(45 + Math.min(40, left)); this.host.xp(first ? 320 : 160); } else this.host.marks(12);
    this.host.banner('All three, and all hot', `${left} seconds to spare${left > best && best ? '. Your best yet' : ''}${paid ? '. Full pay’s once a day' : ''}`, true); this.host.sfx('quest', 0.6); this.endRound(); this.host.persist();
  }
  private endRound(): void { this.round = null; this.clock?.remove(); this.clock = null; }
  private face(): void {
    const R = this.round; if (!R) return; if (!this.clock) { this.clock = document.createElement('div'); this.clock.className = 'mb-clock'; this.host.ui.appendChild(this.clock); }
    const t = Math.max(0, Math.ceil(R.left)); this.clock.innerHTML = `<b>${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}</b><span>No. ${VIEWS[R.doors[R.i]].n}, Meadow View</span><i>Pie ${R.i + 1} of 3</i>`; this.clock.classList.toggle('low', t < 20);
  }
  markers(): { x: number; z: number; label: string; kind: 'quest' }[] { const R = this.round; if (!R) return []; const p = mb(-64, 59); return [{ x: p.x, z: p.z, label: `No. ${VIEWS[R.doors[R.i]].n}, Meadow View. Somewhere`, kind: 'quest' }]; }
  hatch(): { x: number; z: number } { return mb(GRABBIT.u1 + 2, 77); }

  // ----------------------------------------------------------------
  update(dt: number): void {
    const H = this.host, p = H.player(), d = Math.hypot(p.x - MB.x, p.z - MB.z), here = !H.away();
    if (here) this.sign(d); else if (this.letters) { H.scene.remove(this.letters); this.letters = null; }
    if (!here || d > 250) { if (this.built) this.drop(); return; }
    if (d > 215 && !this.built) return;
    if (!this.built) this.build();
    this.setMode();
    const cam = H.camera(), dd = Math.min(dt, 0.1); this.hushed -= dt;
    // the lights, and the click of the shutters
    for (const q of this.lamps) { const c = this.light(q.arm); (['r', 'a', 'g'] as const).forEach((k, i) => q.m[i].color.set(k === c ? LIT[k] : OUT[k])); }
    for (const q of SIGNALS) { const c = this.light(q.arm); if (this.was[q.arm] && this.was[q.arm] !== c) { const a = mb(q.u, q.v); H.playFrom('doorShut', a.x, MB.y + 3, a.z, 0.25, 0.6); this.was[q.arm] = c; } else this.was[q.arm] ??= c; }
    for (const c of this.carts) this.drive(c, dd, p, cam);
    // Toil: you can walk a very long way in there
    const on = H.flag('mbMill'); this.rotors.forEach((g, i) => { g.rotation.z -= dd * (i ? 0.75 : 1); }); this.runners.forEach((h, i) => { const q = h.root.position; if (q.distanceTo(cam) > 60) return; h.setState('run'); h.update(dd, i ? 3 : 4); }); if (this.shaft) { this.shaft.visible = !!on; if (on) this.shaft.rotation.y += dd; }
    this.pipeTalk(dt, p); this.follow(dd, p, cam);
    if (this.round) { const R = this.round, w = R.left; if (!H.busy()) R.left -= dt; if (Math.ceil(R.left) !== Math.ceil(w)) this.face(); if (R.left <= 0 || d > 175) { H.banner('It’s free', R.i ? `${R.i} of them paid. The rest had it for nothing` : 'They’ve all had it for nothing', true); H.sfx('fail', 0.5); if (R.i) H.marks(R.i * 8); this.endRound(); } }
  }

  /** What's stopping a cart: how far off it is, and whether it's you. */
  private ahead(c: Cart, p: THREE.Vector3): [number, boolean] {
    const sn = Math.sin(c.yaw), cs = Math.cos(c.yaw); let best = 99, you = false; const see = (x: number, z: number, side: number) => { const dx = x - c.x, dz = z - c.z, f = dx * sn + dz * cs, s = dx * cs - dz * sn; return f > 0 && Math.abs(s) < side ? f : 99; };
    for (const o of this.carts) { if (o === c || Math.abs(o.x - c.x) > 16 || Math.abs(o.z - c.z) > 16) continue; for (const k of [-1.6, 0, 1.8]) { const f = see(o.x + Math.sin(o.yaw) * k, o.z + Math.cos(o.yaw) * k, 1.7) - 3.6; if (f < best && f > -3) {
      // (two carts each in the other's way: the one that was made first goes)
      const back = (c.x - o.x) * Math.sin(o.yaw) + (c.z - o.z) * Math.cos(o.yaw) > 1 && Math.cos(o.yaw - c.yaw) < 0.8; if (back && this.carts.indexOf(c) < this.carts.indexOf(o)) continue; best = f; } } }
    if (Math.abs(p.y - MB.y) < 2.5) { const f = see(p.x, p.z, 1.9) - 3.6; if (f < best && f > -3.4) { best = f; you = true; } } return [best, you];
  }
  private drive(c: Cart, dt: number, p: THREE.Vector3, cam: THREE.Vector3): void {
    const H = this.host, far = Math.hypot(c.x - p.x, c.z - p.z); c.said -= dt; let why = '';
    if (c.lane) {
      const ln = c.lane; let goal = 5.2; const [gap, you] = this.ahead(c, p); if (gap < 7) { goal = Math.min(goal, Math.max(0, gap - 0.8) * 1.1); if (gap < 1.6) why = you ? 'you' : 'cart'; }
      for (const q of ln.stops) { const left = ((q.s - c.s - 3.2) % ln.len + ln.len) % ln.len; if (left > 14 && left < ln.len - 0.6) continue; const on = left >= ln.len - 0.6 ? 0 : left, l = this.light(q.arm); const folk = q.arm === 'z' && Math.abs(p.z - (MB.z + ZEBRA.v + 0.5)) < 2.4 && Math.abs(p.x - MB.x) < 5.6 && Math.abs(p.y - MB.y) < 2; if (l !== 'g' && !(l === 'a' && on < 2 && c.v > 3) || folk) { goal = Math.min(goal, on < 0.35 ? 0 : 0.6 + on * 0.9); if (on < 1) why = folk ? 'you' : 'light'; } }
      // the hatch: stop, and a hand comes out
      if (ln === D) { const a = mb(-30, 75.5), at = Math.hypot(c.x - a.x, c.z - a.z); if (at < 1.2 && c.pies <= 0) c.pies = 5.5; if (c.pies > 1) { c.pies -= dt; goal = 0; if (c.pies <= 1) c.pies = 1; } else if (at > 6) c.pies = 0; }
      c.v += Math.max(-9 * dt, Math.min(2.4 * dt, goal - c.v)); if (goal === 0 && c.v < 0.05) c.v = 0; c.s = (c.s + c.v * dt) % ln.len;
      const at = (s: number, k: 0 | 1) => laneAt(ln, s, k);
      c.x = MB.x + at(c.s, 0); c.z = MB.z + at(c.s, 1); c.yaw = Math.atan2(at(c.s + 1.9, 0) - at(c.s - 1.9, 0), at(c.s + 1.9, 1) - at(c.s - 1.9, 1));
    }
    c.wait = c.v < 0.2 ? c.wait + dt : 0;
    if (far > 120) { if (c.shown) { c.steed?.root.removeFromParent(); c.man?.root.removeFromParent(); c.shown = false; } return; }
    c.steed ??= mountModel(c.look); c.man ??= new Humanoid(c.who); if (!c.shown) { H.scene.add(c.steed.root, c.man.root); c.shown = true; }
    const y = MB.y, r = c.steed.root, M = c.man; r.position.set(c.x, y, c.z); r.rotation.y = c.yaw; M.root.position.set(c.x, y + riderLift(c.look), c.z); M.root.rotation.y = c.yaw;
    if (r.position.distanceTo(cam) < 80) { c.steed.setAnim(c.v > 0.2 ? 'walk' : 'idle'); c.steed.update(dt, c.v); M.setState('seated'); M.update(dt, 0); } characterDetail(r, r.position.distanceTo(cam)); characterDetail(M.root, r.position.distanceTo(cam));
    if (this.hushed > 0 || c.said > 0 || far > 20 || H.busy()) return;
    const line = !c.lane ? (Math.random() < 0.012 ? PICK(QUEUERS) : '') : why === 'you' && c.wait > 0.5 ? PICK(INWAY) : why === 'light' && c.wait > 3 && Math.random() < 0.02 ? PICK(WAITING) : why === 'cart' && c.wait > 2 && Math.random() < 0.015 ? PICK(MOVING) : c.v > 3 && Math.random() < 0.0012 ? PICK(MOVING) : '';
    if (line) { H.say(M.root.position.clone(), 1.9, line); c.said = 14; this.hushed = why === 'you' ? 2.4 : 5; if (why === 'you' && Math.random() < 0.5) H.playFrom('snort', c.x, y + 1, c.z, 0.5, 0.6); }
  }

  /** The horns: one line after another, from whichever's closest, and then a bit of peace. */
  private pipeTalk(dt: number, p: THREE.Vector3): void {
    const q = this.pipe; if ((q.t -= dt) > 0) return; const horn = HORNS.map(([u, v]) => mb(u, v)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
    if (this.host.busy() || this.host.flag('mbEnd') === 'shut' || Math.hypot(horn.x - p.x, horn.z - p.z) > 26) { q.t = 2; return; }
    if (q.i >= q.lines.length) { if (!this.order.length) this.order = PIPE.map((_, i) => i).sort(() => Math.random() - 0.5); q.k = this.order.pop()!; q.lines = PIPE[q.k][1]; q.i = 0; this.host.playFrom('bell', horn.x, MB.y + 3.4, horn.z, 0.16, 0.8); }
    const line = q.lines[q.i++]; this.host.say(new THREE.Vector3(horn.x, MB.y, horn.z), 4.1, line); q.t = q.i < q.lines.length ? 2.2 + line.length * 0.05 : 19 + Math.random() * 12;
  }

  /** People who've started following you, in the order they started (flag mbFans: how many). They step where you stepped. */
  private follow(dt: number, p: THREE.Vector3, cam: THREE.Vector3): void {
    const end = this.host.flag('mbFansEnd'), his = !Number(this.host.flag('mbFans') ?? 0) && (!end || end === 'back'), at0 = mb(15.6, -28.4);
    if (his && !this.gaggle.length) for (let i = 0; i < (this.host.small() ? 4 : 8); i++) { const m = new Humanoid(this.host.look()); m.root.position.set(at0.x + (i % 4) * 1.15 - 1.4, MB.y, at0.z - Math.floor(i / 4) * 1.25 - (i % 2) * 0.3); m.root.rotation.y = -0.45; this.host.scene.add(m.root); this.gaggle.push(m); }
    if (!his && this.gaggle.length) { for (const m of this.gaggle) this.host.scene.remove(m.root); this.gaggle = []; }
    for (const m of this.gaggle) { const d = m.root.position.distanceTo(cam); if (d < 50) { m.setState('idle'); m.update(dt, 0); } characterDetail(m.root, d); }
    const want = Math.abs(p.y - MB.y) < 14 && this.near(150) ? Math.min(this.host.small() ? 4 : 7, Number(this.host.flag('mbFans') ?? 0)) : 0;
    while (this.fans.length > want) this.host.scene.remove(this.fans.pop()!.model.root);
    const T = this.trail; if (!T.length || T[0].distanceTo(p) > 0.5) { if (T.length && T[0].distanceTo(p) > 12) { T.length = 0; } T.unshift(p.clone()); if (T.length > 60) T.pop(); }
    while (this.fans.length < want && T.length > (this.fans.length + 1) * 4 + 1) { const at = T[(this.fans.length + 1) * 4], child = this.fans.length % 4 === 2, m = new Humanoid(this.host.look()); if (child) m.root.scale.setScalar(0.66); this.host.scene.add(m.root); m.root.position.copy(at); this.fans.push({ model: m, x: at.x, z: at.z, child }); }
    this.fans.forEach((f, i) => { const to = T[Math.min(T.length - 1, (i + 1) * 4)], R = f.model.root, dx = to.x - R.position.x, dz = to.z - R.position.z, d = Math.hypot(dx, dz), v = d < 0.15 ? 0 : Math.min(9, 1.4 + d * 2.4);
      if (d > 14) { R.position.copy(to); } else if (v) { const k = Math.min(1, v * dt / d); R.position.x += dx * k; R.position.z += dz * k; R.rotation.y = Math.atan2(dx, dz); } else R.rotation.y = Math.atan2(p.x - R.position.x, p.z - R.position.z); R.position.y += (to.y - R.position.y) * Math.min(1, dt * 9);
      f.model.setState(v > 4.4 ? 'run' : v ? 'walk' : 'idle'); f.model.update(dt, v); characterDetail(R, R.position.distanceTo(cam)); if (this.hushed <= 0 && !this.host.busy() && Math.random() < dt * 0.06) { this.host.say(R.position.clone(), f.child ? 1.6 : 2.3, PICK(FANS)); this.hushed = 6; } });
  }
}
