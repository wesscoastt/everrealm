import * as THREE from 'three';
import { PAIRS, PLAYERS, type Pair, type Player } from '../data/hoopTeams';
import { Humanoid, type AnimState, type Appearance } from '../entities/humanoid';
import type { Sfx } from '../systems/Audio';
import type { Particles } from '../systems/Particles';
import { MB } from '../world/betterLand';
import { leather } from '../world/betterProps';
import { LADDERS, STEPS, TALLY } from '../world/court';
import { HX, HY, inAt, nearCourt, outAt, RIM_H, RIM_X } from '../world/courtPlan';
import { GATHER, HoopSim, METER, rimX, SWEET, YOU, type Act, type Ball, type BallState, type HoopEvent, type Man, type Phase } from './HoopSim';

// BASKET BALL at Much Better (docs/MUCH_BETTER.md): what you see of it, and how you play it. The game's own rules are game/HoopSim.ts.
//
// When nobody's asked for the court the town has it, two a side, for as long as you care to watch. Step up and they make room. With friends, whoever
// asked runs the game and tells the others where the ball is; everybody's own feet are their own.

export interface HoopHost {
  scene: THREE.Scene; particles: Particles; ui: HTMLElement;
  player(): THREE.Vector3; speed(): { x: number; z: number }; facing(): number; away(): boolean; busy(): boolean; riding(): boolean; small(): boolean; camera(): THREE.Vector3;
  /** Where that is on the screen, or null behind you. And shift anything that's been left on the court. */
  screen(x: number, y: number, z: number): { x: number; y: number } | null; clear(): void;
  /** Put them there; face them that way; up with you; stay up a bit; and a knock. */
  put(x: number, y: number, z: number): void; face(x: number, z: number): void; hop(v: number): void; hang(v: number): void; knock(x: number, z: number): void; nudge(x: number, z: number): void;
  view(yaw: number, pitch: number, far: number): void; unview(): void;
  look(): Appearance; lookOf(npc: string): Appearance | null;
  flag(k: string): unknown; setFlag(k: string, v: unknown): void; marks(n: number): void; xp(n: number): void; persist(): void; now(): number;
  system(t: string): void; sfx(n: Sfx, v?: number): void; playFrom(n: Sfx, x: number, y: number, z: number, v: number, big: number): void; say(pos: THREE.Vector3, h: number, text: string): void;
  /** Friends: are there any, tell them (or just the one), ask something, and where one of them is. */
  grouped(): boolean; tell(to: number | null, data: HoopMsg): void; ask(text: string, yes: () => void, no: () => void): void; remote(id: number): { x: number; y: number; z: number; yaw: number } | null; name(): string; taken(): boolean;
}
export type HoopMsg = { k: 'hp'; t: 'ask' | 'yes' | 'no' | 'off' | 'go' | 's' | 'act' | 'end'; [x: string]: unknown };
type Mode = 'off' | 'pick' | 'wait' | 'play' | 'done';
type Pad = { pressedOnce(c: string): boolean; held(c: string): boolean; moveX: number; moveY: number };

const ACTS: Act[] = ['run', 'shot', 'dunk', 'pass', 'reach', 'up', 'shove', 'fall'], BALLS: BallState[] = ['held', 'pass', 'shot', 'loose', 'in'], PHASES: Phase[] = ['set', 'play', 'in', 'over'];
const BLUE = '#2f6fb4', RED = '#c43a2c', FLOOR = MB.y, PI = Math.PI;
const any = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
const r2 = (v: number) => Math.round(v * 100) / 100;
/** What the man with the horn shouts. */
const CRY = {
  dunk: ['BOTH HANDS!', 'POSTED IT!', 'MIND THE WICKER!', 'THAT’S GOING BACK IN THE WASH!', 'DELIVERED!', 'OVER THE FENCE AND IN!'], big: ['FROM THE NEXT PARISH!', 'SOMEBODY FETCH HIM DOWN!', 'LIKE A GOOSE!', 'WHO LET GO OF THAT?', 'I’VE DROPPED MY SANDWICH!'],
  three: ['FROM THE ROAD!', 'FROM OUT BY THE BARREL!', 'ALL THE WAY FROM THURSDAY!', 'DOWN THE CHIMNEY!'], two: ['IN THE BASKET!', 'THAT’S IN.', 'YES! NEXT!', 'TIDY!', 'HAVE THAT!'],
  block: ['NOT TODAY!', 'SHOP’S SHUT!', 'NO, THANK YOU!', 'RETURN TO SENDER!'], steal: ['THAT’S MINE NOW!', 'POCKETS!', 'DID YOU WANT THAT?'], shove: ['EXCUSE ME!', 'THERE’S NO RULE!', 'DOWN GOES THE HAT!', 'SORRY! NOT SORRY!'], oop: ['UPSTAIRS!', 'SPECIAL DELIVERY!', 'STRAIGHT THROUGH THE LETTERBOX!'],
  warm: ['SOMEBODY’S WARM!', 'IS IT HOT OUT HERE?'], fire: ['FIRE! ACTUAL FIRE!', 'GET THE BUCKET!'], out: ['AND THEY’RE OUT.', 'IT’S GONE OUT.'], miss: ['OOH.', 'NEARLY.', 'IT’S A SMALL BASKET.'],
};
const TAM = ['Got it.', 'Coming down!', 'Mind your heads.', 'That’s a good one.', 'I’ve only just sat down.'];

interface Body { h: Humanoid; ring: THREE.Mesh; st: AnimState; spark: number; sp: number; lx: number; lz: number }

export class Hoops {
  private mode: Mode = 'off'; private sim: HoopSim | null = null; /** The town's own game, when it's theirs. */ private town = false;
  private me = -1; private role: 'solo' | 'host' | 'guest' = 'solo'; private hostId = 0; private ids: number[] = [];
  private bodies: Body[] = []; private ball: THREE.Mesh | null = null; private shade: THREE.Mesh | null = null; private bottoms: THREE.Mesh[] = []; private root = new THREE.Group(); private up = false;
  private sitters: { h: Humanoid; hop: number; y: number }[] = []; private tams: { h: Humanoid; t: number }[] = []; private digits: { c: HTMLCanvasElement; t: THREE.CanvasTexture; n: number }[] = []; private splash: { h: Humanoid; t: number; end: number; pail: THREE.Group } | null = null; private scorch = [0, 0];
  private el: HTMLElement | null = null; private shown = ''; private meter = -1; private holding = false; private hopped = false; private keyTurbo = false; private touchTurbo = false; private touchShoot = false; private cry = { t: 0 };
  private cam = new THREE.Vector3(); private t = 0; private bounceT = 0; private quiet = 0; private sendT = 0; private heard = 0; private evs: HoopEvent[] = []; private endT = 0; private told = '';
  private row = 0; private game = 0; private mate = 0; private pair = 0; private foe = 0; private pals = 0; private stickX = 0; private stickY = 0; private yes: { id: number; name: string }[] = []; private waitT = 0; private against: string | null = null; private foes: string[] = [];

  constructor(private readonly h: HoopHost) { this.root.name = 'hoops'; }

  get running(): boolean { return this.mode !== 'off'; }
  get playing(): boolean { return this.mode === 'play'; }
  /** Your feet stay where they are: going up for it, on the floor, or reading the card. */
  get rooted(): boolean { const m = this.mine; return this.mode === 'pick' || this.mode === 'wait' || this.mode === 'done' || (!!m && (m.act === 'dunk' || m.act === 'fall' || (m.act === 'shot' && this.meter * METER > GATHER * 0.6) || this.sim!.phase === 'over')); }
  /** How fast you go, and how you look. Null: as you were. */
  pace(): number { const m = this.mine; return !m ? 5.4 : m.crossT > 0 ? 7.6 : (m.act === 'shot' ? 2.4 : m.stun > 0 ? 2.6 : this.sim!.holder === this.me ? 5.2 : 5.4) * (m.fast && m.turbo > 0.01 ? 1.38 : 1); }
  get pose(): { st: AnimState; style: number; k: number } | null { const m = this.mine; if (!m || !this.playing) return null; const st = this.poseOf(this.me); return st ? { st, style: m.style, k: m.oT ? m.t / m.oT : 0 } : null; }
  get eye(): THREE.Vector3 | null { return this.playing || this.mode === 'done' ? this.cam : null; }
  /** People who are on the court, and so aren't stood where they usually are. */
  hides(id: string): boolean { return this.up && (id === 'ct_tam' ? (this.playing || this.mode === 'done') && this.h.flag('hpHole') !== 'tam' : (this.playing || this.mode === 'done') && (id.startsWith('ct_') && id !== 'ct_ossie' && id !== 'ct_edwin' || this.foes.includes(id))); }
  private get mine(): Man | null { return this.mode === 'play' && this.me >= 0 ? this.sim!.men[this.me] ?? null : null; }

  // ---------------------------------------------------------------- Who's playing
  candidates(p: THREE.Vector3): { label: string; sub?: string; pos: THREE.Vector3; use: () => void; far?: number }[] {
    if (this.running || this.h.away() || this.h.riding() || !nearCourt(p.x, p.z, 2.6) || p.y > FLOOR + 1.2) return []; return [{ label: 'Play Basket Ball', sub: 'two a side, or one against one', pos: p.clone().setY(p.y + 1.4), use: () => this.open(), far: 3.2 }];
  }
  /** Who you've to beat next, and who'll play with you. */
  private beat(id: string): boolean { return !!this.h.flag('hp:' + id); }
  private get pairs(): Pair[] { const n = PAIRS.findIndex((p) => !this.beat(p.id)); return PAIRS.slice(0, n < 0 ? PAIRS.length : n + 1); }
  private get mates(): Player[] { return PLAYERS.filter((p) => !p.after || this.beat(p.after)); }
  /** Pick a game. `foe`: straight to one against one with them. */
  open(foe?: string): void {
    if (this.running || this.h.away()) return; if (this.h.riding()) { this.h.system('There’s a rule about goats. They’ve decided it covers this.'); return; } this.mode = 'pick'; this.row = 0; this.pals = 0; this.pair = this.pairs.length - 1; this.mate = Math.min(this.mate, this.mates.length - 1); if (foe) { this.game = 1; this.foe = Math.max(0, this.mates.findIndex((m) => m.id === foe)); this.row = 3; } this.h.sfx('page', 0.5); this.face();
  }
  private rows(): string[] { return this.game ? (this.h.grouped() ? ['game', 'pals', ...(this.pals ? [] : ['foe']), 'go'] : ['game', 'foe', 'go']) : [...['game'], ...(this.h.grouped() ? ['pals'] : []), ...(this.pals === 1 ? [] : ['mate']), ...(this.pals === 2 ? [] : ['pair']), 'go']; }
  private turn(d: number): void {
    const R = this.rows(), r = R[Math.min(this.row, R.length - 1)], go = (v: number, n: number) => (v + d + n) % n; if (r === 'game') { this.game = go(this.game, 2); if (this.game && this.pals === 1) this.pals = 0; } else if (r === 'pals') this.pals = this.game ? (this.pals ? 0 : 2) : go(this.pals, 3); else if (r === 'mate') this.mate = go(this.mate, this.mates.length); else if (r === 'pair') this.pair = go(this.pair, this.pairs.length); else if (r === 'foe') this.foe = go(this.foe, this.mates.length); else return; this.h.sfx('click', 0.5); this.face();
  }
  private accept(): void {
    if (!this.pals) { this.begin([]); return; } this.mode = 'wait'; this.waitT = 14; this.yes = []; this.h.tell(null, { k: 'hp', t: 'ask', name: this.h.name(), g: this.game, side: this.pals }); this.face();
  }
  private begin(pals: { id: number; name: string }[]): void {
    const one = this.game === 1, S = new HoopSim(one ? 15 : 21, this.h.flag('hpHole') === 'tam' || this.h.flag('hpHole') === 'cut'), looks: (Appearance | null)[] = []; this.ids = []; this.role = pals.length ? 'host' : 'solo'; this.foes = [];
    const bot = (s: 0 | 1, p: Player) => { S.add(s, p.name, p.k); looks.push(this.h.lookOf(p.id)); this.ids.push(0); this.foes.push(p.id); }, pal = (s: 0 | 1, p: { id: number; name: string }) => { S.add(s, p.name, YOU, 'net'); looks.push(null); this.ids.push(p.id); };
    S.add(0, this.h.name(), YOU, 'me'); looks.push(null); this.ids.push(0); this.me = 0; const P = this.pairs[Math.min(this.pair, this.pairs.length - 1)], M = this.mates[this.mate] ?? this.mates[0]; this.against = null;
    if (one) { if (pals.length) pal(1, pals[0]); else { const f = this.mates[this.foe] ?? this.mates[0]; bot(1, f); this.against = 'one:' + f.id; } }
    else if (this.pals === 1) { for (const q of pals.slice(0, 2)) pal(0, q); for (const q of P.men) bot(1, q); if (pals.length > 1) bot(1, this.spare([...P.men.map((m) => m.id)])); this.against = P.id; }
    else if (this.pals === 2) { bot(0, M); for (const q of pals.slice(0, 3)) pal(1, q); if (pals.length < 2) bot(1, this.spare([M.id])); else if (pals.length > 2) bot(0, this.spare([M.id])); }
    else { bot(0, P.men.some((q) => q.id === M.id) ? this.spare(P.men.map((m) => m.id)) : M); for (const q of P.men) bot(1, q); this.against = P.id; }
    const go = { men: S.men.map((m, i) => ({ s: m.side, n: m.name, k: m.k, id: this.ids[i], l: looks[i] })), to: S.to, hole: S.hole }; for (const q of pals.slice(0, 3)) if (this.ids.includes(q.id)) this.h.tell(q.id, { k: 'hp', t: 'go', ...go, you: this.ids.indexOf(q.id) });
    this.kick(S, looks); S.start(0);
  }
  private spare(not: string[]): Player { return PLAYERS.find((p) => !p.after && !not.includes(p.id)) ?? PLAYERS[0]; }
  /** On you go. */
  private kick(S: HoopSim, looks: (Appearance | null)[]): void {
    this.clearBodies(); this.h.clear(); this.sim = S; this.town = false; this.mode = 'play'; this.endT = 0; this.meter = -1; this.heard = 0; this.sendT = 0; this.evs = []; this.scorch = [0, 0]; const m = S.men[this.me], at = outAt(m.x, m.y); this.h.put(at.x, FLOOR, at.z); this.h.face(at.x + m.fx * 4, at.z + m.fy * 4);
    S.men.forEach((q, i) => this.dress(i, q.who === 'bot' ? looks[i] ?? this.h.look() : null, q.side)); this.cam.set(at.x, FLOOR, at.z); this.h.view(0, 0.4, 11.2); this.h.sfx('whistle', 0.5); this.call(this.game ? 'ONE EACH. OFF YOU GO!' : 'TWO EACH. OFF YOU GO!', 'gold');
    if (!this.h.flag('hpTold')) { this.h.setFlag('hpTold', 1); this.h.system(document.body.classList.contains('pad') ? 'Hold A to throw and let go in the green. At a run, near the basket, it’s a dunk. X passes, or takes it off them. B side-steps, or shoves. Either trigger is turbo.' : this.h.small() ? 'Hold Throw and let go in the green. Near the basket, at a run, it’s a dunk. Turbo makes everything bigger.' : 'Hold Space to throw and let go in the green. At a run, near the basket, it’s a dunk. E passes, or takes it off them. Q side-steps, or shoves. Shift is turbo.'); } this.face();
  }
  /** That's enough of that. */
  quit(quiet = false): void {
    if (this.mode === 'off') return; const was = this.mode; if ((was === 'play' || was === 'wait') && this.role !== 'solo') this.h.tell(this.role === 'guest' ? this.hostId : null, { k: 'hp', t: 'off', name: this.h.name() }); if (was === 'wait') this.h.tell(null, { k: 'hp', t: 'off', name: this.h.name() });
    this.mode = 'off'; this.el?.remove(); this.el = null; this.shown = ''; document.body.classList.remove('hooping'); this.h.unview(); this.holding = this.touchShoot = this.touchTurbo = this.keyTurbo = false; this.meter = -1; this.foes = []; this.role = 'solo'; if (was === 'play' || was === 'done') { this.clearBodies(); this.sim = null; } if (!quiet && was === 'play') this.h.system('You’ve left the court. They’re already arguing about who gets your place.');
  }

  // ---------------------------------------------------------------- Your hands
  /** Keys first, before anything else has them. */
  keys(I: Pad): void {
    if (!this.running) return; const sx = I.moveX, sy = I.moveY, flick = (a: number, b: number, s: number) => (a * s > 0.6 && b * s <= 0.6), L = ['KeyA', 'ArrowLeft', 'KeyL'].some((k) => I.pressedOnce(k)) || flick(sx, this.stickX, -1), R = ['KeyD', 'ArrowRight', 'KeyH'].some((k) => I.pressedOnce(k)) || flick(sx, this.stickX, 1), U = ['KeyW', 'ArrowUp'].some((k) => I.pressedOnce(k)) || flick(sy, this.stickY, -1), D = ['KeyS', 'ArrowDown', 'KeyG'].some((k) => I.pressedOnce(k)) || flick(sy, this.stickY, 1); this.stickX = sx; this.stickY = sy;
    const space = I.pressedOnce('Space'), yes = space || I.pressedOnce('Enter'), out = I.pressedOnce('Escape') || I.pressedOnce('KeyX');
    if (this.mode === 'pick') { const n = this.rows().length; I.pressedOnce('KeyF'); if (out || I.pressedOnce('Digit4')) { this.quit(true); return; } if (U) { this.row = (this.row + n - 1) % n; this.h.sfx('click', 0.3); this.face(); } if (D) { this.row = (this.row + 1) % n; this.h.sfx('click', 0.3); this.face(); } if (L || R) this.turn(L ? -1 : 1); if (yes || I.pressedOnce('KeyE')) this.accept(); return; }
    if (this.mode === 'wait') { if (out || I.pressedOnce('Digit4')) this.quit(true); else if (yes && this.yes.length) this.begin(this.yes); return; }
    if (this.mode === 'done') { if (yes || I.pressedOnce('KeyE')) this.again(); else if (out || I.pressedOnce('Digit4')) this.quit(true); return; }
    const S = this.sim!, m = this.mine; if (!m) return; if (out) { this.quit(); return; } const held = I.held('Space') || this.touchShoot; this.keyTurbo = I.held('ShiftLeft') || I.held('ShiftRight') || I.held('KeyV'); for (const k of ['KeyC', 'KeyR', 'Digit1', 'Digit5', 'KeyT', 'Tab']) I.pressedOnce(k);
    if (space) this.want = this.t + 0.45; if (this.want > this.t && this.meter < 0 && (space || (held && S.holder === this.me)) && m.act === 'run') { if (S.can(this.me) || S.holder !== this.me) { if (this.doShoot()) this.want = 0; } } const pass = (!held && I.pressedOnce('KeyE')) || I.pressedOnce('KeyF') || I.pressedOnce('Digit2'), step = I.pressedOnce('KeyQ') || I.pressedOnce('Digit3') || I.pressedOnce('Digit4'); if (pass) this.doPass(); if (step) this.doStep();
    if (this.meter >= 0 && m.act === 'shot' && !held && this.meter > 0.1 && !this.holding) this.letGo(); if (!held) this.holding = false; void S;
  }
  private lean(): [number, number] { const v = this.h.speed(), s = Math.hypot(v.x, v.z); return s > 0.5 ? [v.x / s, v.z / s] : [0, 0]; }
  /** When you last asked for it: a press that came a moment too soon still counts. */
  private want = 0;
  private doShoot(): boolean {
    const S = this.sim!, m = this.mine!, mine = S.holder === this.me; if (mine) { const r = S.shoot(this.me); if (!r) return false; if (this.role === 'guest') this.act('shoot'); if (r === 'shot') { this.meter = 0; this.hopped = false; const g = outAt(rimX(m.side), 0); this.h.face(g.x, g.z); } return true; }
    if (S.up(this.me)) { this.h.hop(5.6); if (this.role === 'guest') this.act('up'); return true; } return false;
  }
  private doPass(): void { const S = this.sim!, m = this.mine!, [x, y] = this.lean(); if (S.holder === this.me) { if (this.role === 'guest') this.act('pass', x, y); else S.pass(this.me, x, y); this.meter = -1; } else if (S.att === m.side && S.phase !== 'over') { S.callFor(this.me); if (this.role === 'guest') this.act('call'); this.h.say(this.h.player(), 2.3, any(['Here!', 'To me!', 'Yes! Yes!'])); } else if (this.role === 'guest') { m.act = 'reach'; m.t = 0; this.act('reach'); } else S.reach(this.me); }
  private doStep(): void { const S = this.sim!, m = this.mine!, [x, y] = this.lean(); if (S.holder === this.me) { S.cross(this.me, x, y); if (this.role === 'guest') this.act('cross', x, y); } else if (this.role === 'guest') { m.act = 'shove'; m.t = 0; this.act('shove'); } else S.shove(this.me); }
  private letGo(): void { const S = this.sim!, v = Math.min(1, this.meter); this.meter = -1; if (this.role === 'guest') { const off = v - SWEET, w = S.sweet(this.me); this.act('let', v); this.judge(Math.abs(off) < w ? 'perfect' : off < 0 ? 'early' : 'late'); this.mine!.act = 'run'; } else this.judge(S.release(this.me, v)); }
  private judge(s: string | null): void { if (!s || s === 'ok' || !this.el) return; const q = this.el.querySelector<HTMLElement>('.hoop-said'); if (q) { q.textContent = s === 'perfect' ? 'Just right' : s === 'early' ? 'Too soon' : 'Too late'; q.className = 'hoop-said ' + s; void q.offsetWidth; q.classList.add('on'); } }
  private act(a: string, x = 0, y = 0): void { this.h.tell(this.hostId, { k: 'hp', t: 'act', a, x: r2(x), y: r2(y) }); }

  // ---------------------------------------------------------------- Friends
  net(from: number, name: string, d: HoopMsg): void {
    if (d.t === 'ask') { if (this.running || this.h.away() || this.h.busy()) return; const g = Number(d.g), s = Number(d.side); this.h.ask(`${name} wants you at the Basket Ball court, ${g ? 'one against one' : s === 1 ? 'on their side' : 'on the other side'}. Play?`, () => { this.hostId = from; this.h.tell(from, { k: 'hp', t: 'yes', name: this.h.name() }); this.h.system('You’re in. Get to the court; it’ll start in a moment.'); this.told = String(from); }, () => this.h.tell(from, { k: 'hp', t: 'no', name: this.h.name() })); }
    else if (d.t === 'yes' && this.mode === 'wait') { if (!this.yes.some((y) => y.id === from)) this.yes.push({ id: from, name }); this.waitT = Math.min(this.waitT, 5); this.face(); } else if (d.t === 'no' && this.mode === 'wait') this.h.system(`${name} can’t just now.`);
    else if (d.t === 'go' && !this.playing && this.told === String(from)) {
      const M = (d.men as { s: 0 | 1; n: string; k: Man['k']; id: number; l: Appearance | null }[]) ?? [], you = Number(d.you); if (!M[you] || M.length > 6) return; this.told = ''; if (this.h.riding()) return; const S = new HoopSim(Number(d.to) || 21, !!d.hole); M.forEach((m, i) => S.add(m.s ? 1 : 0, String(m.n).slice(0, 40), m.k, i === you ? 'me' : m.l ? 'bot' : 'net')); this.ids = M.map((m, i) => (i === you ? 0 : m.l ? 0 : m.id || from)); this.me = you; this.role = 'guest'; this.hostId = from; this.against = null; this.game = M.length === 2 ? 1 : 0; this.kick(S, M.map((m) => m.l)); S.start(0);
    } else if (d.t === 's' && this.playing && this.role === 'guest' && from === this.hostId) this.learn(d);
    else if (d.t === 'act' && this.playing && this.role === 'host') this.obey(from, d);
    else if (d.t === 'off') { if (this.role === 'guest' && from === this.hostId && this.playing) { this.h.system(`${name} has gone, and it was their ball.`); this.quit(true); } else if (this.role === 'host' && this.playing) { const i = this.ids.indexOf(from); if (i >= 0) this.standIn(i, name); } else if (this.mode === 'wait') this.yes = this.yes.filter((y) => y.id !== from); }
  }
  /** A friend's had to go, or their line's gone dead. */
  private gone = 0;
  private standIn(i: number, name: string): void { const q = this.sim!.men[i]; q.who = 'bot'; if (q.act === 'shot') q.act = 'run'; this.ids[i] = 0; this.dress(i, this.h.look(), q.side); this.h.system(`${name} has gone off. Somebody’s come out of the crowd.`); }
  private obey(from: number, d: HoopMsg): void { const S = this.sim!, i = this.ids.indexOf(from), x = Number(d.x) || 0, y = Number(d.y) || 0; if (i < 0) return; const m = S.men[i]; if (d.a === 'shoot') S.shoot(i); else if (d.a === 'let') { if (m.act === 'shot') S.release(i, Math.max(0, Math.min(1, x))); } else if (d.a === 'up') S.up(i); else if (d.a === 'pass') S.pass(i, x, y); else if (d.a === 'call') S.callFor(i); else if (d.a === 'reach') S.reach(i); else if (d.a === 'cross') S.cross(i, x, y); else if (d.a === 'shove') S.shove(i); else if (d.a === 'fast') m.fast = !!x; }
  /** Twelve times a second: where everything is. */
  private send(): void { const S = this.sim!, B = S.ball; this.h.tell(null, { k: 'hp', t: 's', p: PHASES.indexOf(S.phase), n: S.next, c: S.score, w: S.winner, b: [BALLS.indexOf(B.st), r2(B.x), r2(B.y), r2(B.h), r2(B.vx), r2(B.vy), r2(B.vh), B.by, B.to, B.end], m: S.men.map((m) => [r2(m.x), r2(m.y), r2(m.h), r2(m.fx), r2(m.fy), ACTS.indexOf(m.act), r2(m.t), r2(m.vx), r2(m.vy), r2(Math.max(0, m.stun)), m.fire, r2(m.ox), r2(m.oy), r2(m.oT), r2(m.oh), m.style, r2(m.turbo)]), e: this.evs.slice(0, 12) }); this.evs = []; }
  private learn(d: HoopMsg): void {
    const S = this.sim!, b = d.b as number[], M = d.m as number[][]; if (!Array.isArray(b) || !Array.isArray(M) || M.length !== S.men.length) return; this.heard = 0; S.phase = PHASES[Number(d.p)] ?? 'play'; S.next = Number(d.n) ? 1 : 0; S.score = [Number((d.c as number[])[0]), Number((d.c as number[])[1])]; S.winner = (Number(d.w) as -1 | 0 | 1); const B = S.ball as Ball; B.st = BALLS[b[0]] ?? 'loose'; [B.x, B.y, B.h, B.vx, B.vy, B.vh, B.by, B.to] = b.slice(1); B.end = b[9] ? 1 : 0;
    M.forEach((q, i) => { const m = S.men[i], me = i === this.me; if (!me) { m.gx = q[0]; m.gy = q[1]; m.h = q[2]; m.fx = q[3]; m.fy = q[4]; m.vx = q[7]; m.vy = q[8]; } const a = ACTS[q[5]] ?? 'run'; if (!me || a === 'fall' || a === 'dunk' || m.act === 'fall' || m.act === 'dunk') { if (me && a === 'fall' && m.act !== 'fall') this.h.knock(q[7], q[8]); if (!(me && a === 'dunk' && m.act === 'dunk')) { m.act = a; m.t = q[6]; } m.ox = q[11]; m.oy = q[12]; m.oT = q[13]; m.oh = q[14]; m.style = q[15]; } m.stun = q[9]; m.fire = q[10]; m.turbo = me ? m.turbo : q[16]; if (me && Math.abs(m.turbo - q[16]) > 0.3) m.turbo = q[16]; });
    for (const e of (d.e as HoopEvent[]) ?? []) this.tellOf(e); if (S.winner >= 0) this.finish();
  }

  // ---------------------------------------------------------------- Each frame
  update(dt: number): void {
    const p = this.h.player(), d = Math.hypot(p.x - MB.x - 85, p.z - MB.z + 12.5), away = this.h.away(); this.t += dt; if (this.running && (away || d > 46 || (this.h.busy() && this.mode !== 'done'))) this.quit();
    if (away || d > 85) { if (this.up) this.strike(); return; } if (!this.up) this.raise();
    if (this.mode === 'wait') { this.waitT -= dt; if (this.waitT <= 0) { if (this.yes.length) this.begin(this.yes); else { this.h.system('Nobody’s free. The court is, though.'); this.mode = 'pick'; this.face(); } } }
    // the town has it when nobody else does
    if (!this.sim && !this.running && !this.h.taken()) { const S = new HoopSim(21, this.h.flag('hpHole') === 'tam' || this.h.flag('hpHole') === 'cut'); for (const s of [0, 1, 0, 1] as const) S.add(s, '', { pace: 0.3 + Math.random() * 0.4, shot: 0.3 + Math.random() * 0.5, far: Math.random() * 0.6, hands: 0.3 + Math.random() * 0.4, jump: 0.3 + Math.random() * 0.5, tall: Math.random() }); this.sim = S; this.town = true; this.endT = 0; S.men.forEach((m, i) => this.dress(i, this.h.look(), m.side)); S.start(0); } else if (this.town && this.h.taken()) { this.clearBodies(); this.sim = null; this.town = false; }
    const S = this.sim; if (S) {
      const m = this.mine; if (m) { const q = inAt(p.x, p.z), v = this.h.speed(); m.fast = (this.keyTurbo || this.touchTurbo) && m.turbo > 0.02; if (m.act !== 'dunk') { m.x = q.x; m.y = q.y; m.vx = v.x; m.vy = v.z; m.h = Math.max(0, p.y - FLOOR); const f = this.h.facing(); m.fx = Math.sin(f); m.fy = Math.cos(f); } m.h = m.act === 'dunk' ? m.h : Math.max(0, p.y - FLOOR); }
      if (this.role === 'host' && this.playing) this.ids.forEach((id, i) => { if (!id) return; const r = this.h.remote(id), q = S.men[i]; if (!r) { if ((this.gone += dt) > 4) { this.gone = 0; this.standIn(i, q.name); } return; } this.gone = 0; const c = inAt(r.x, r.z); if (q.act !== 'dunk') { q.vx += ((c.x - q.x) / Math.max(dt, 0.008) - q.vx) * Math.min(1, dt * 8); q.vy += ((c.y - q.y) / Math.max(dt, 0.008) - q.vy) * Math.min(1, dt * 8); q.x = c.x; q.y = c.y; q.h = Math.max(0, r.y - FLOOR); q.fx = Math.sin(r.yaw); q.fy = Math.cos(r.yaw); } });
      if (this.role === 'guest' && this.playing) this.mirror(dt); else S.step(Math.min(dt, 0.1));
      if (m && this.playing) this.mineAfter(m, dt); for (const e of S.out) { if (this.role === 'host' && this.playing && e.e !== 'bounce') this.evs.push(e); this.tellOf(e); } S.out.length = 0;
      if (this.role === 'host' && this.playing && (this.sendT -= dt) <= 0) { this.sendT = 1 / 12; this.send(); } if (S.winner >= 0) { if (this.town) { if ((this.endT += dt) > 5) { this.clearBodies(); this.sim = null; } } else this.finish(); }
    }
    this.draw(dt); this.watchers(dt); if (this.playing) this.look(dt); this.face();
  }
  /** What the game's done to you since you last moved. */
  private mineAfter(m: Man, dt: number): void {
    if (m.act === 'dunk') { const q = outAt(m.x, m.y); this.h.put(q.x, FLOOR + m.h, q.z); } else { if (m.px || m.py) this.h.nudge(m.px, m.py); if (m.h > 0.02) this.h.hang(13 * dt); } m.px = m.py = 0;
    // (nobody runs off with it: there's the edge of the boards, and somebody's mum)
    if (m.act !== 'dunk') { const ox = Math.max(-HX - 0.2, Math.min(HX + 0.2, m.x)) - m.x, oy = Math.max(-HY - 0.2, Math.min(HY + 0.2, m.y)) - m.y; if (ox || oy) this.h.nudge(ox, oy); }
    if (this.meter >= 0) { if (m.act !== 'shot' || this.sim!.holder !== this.me) { this.meter = -1; if (this.role === 'guest' && m.act === 'shot') m.act = 'run'; return; } this.meter += dt / METER; if (!this.hopped && this.meter * METER > GATHER) { this.hopped = true; this.h.hop(4.6); } if (this.meter >= 1) { this.holding = true; this.letGo(); } }
  }
  /** Somebody else's game: carry on between one word from them and the next. */
  private mirror(dt: number): void {
    const S = this.sim!, B = S.ball; this.heard += dt; if (this.heard > 5) { this.h.system('You’ve lost the others. So has the ball.'); this.quit(true); return; }
    S.men.forEach((m, i) => { m.t += dt; if (m.stun > 0) m.stun -= dt; for (const k of ['cool', 'jumpCd', 'crossCd', 'crossT'] as const) if (m[k] > 0) m[k] -= dt; if (i === this.me) { m.turbo = Math.max(0, Math.min(1, m.turbo + (m.fast && Math.hypot(m.vx, m.vy) > 1.5 ? -0.3 : 0.2) * dt)); if (m.act === 'dunk') { const f = HoopSim.flight(m); m.x = f.x; m.y = f.y; m.h = f.h; if (m.t > m.oT + 0.1) m.act = 'run'; } else if ((m.act === 'reach' || m.act === 'shove') && m.t > 0.34) m.act = 'run'; else if (m.act === 'up' && m.t > 0.2 && m.h < 0.03) m.act = 'run'; return; } m.gx += m.vx * dt; m.gy += m.vy * dt; const k = Math.min(1, dt * 14); m.x += (m.gx - m.x) * k; m.y += (m.gy - m.y) * k; });
    if (B.st === 'pass' || B.st === 'shot' || B.st === 'loose') { B.x += B.vx * dt; B.y += B.vy * dt; B.h = Math.max(0.17, B.h + B.vh * dt); B.vh -= 9.8 * dt; } const m = this.mine; if (m && m.fast !== this.wasFast) { this.wasFast = m.fast; this.act('fast', m.fast ? 1 : 0); }
  }
  private wasFast = false;

  // ---------------------------------------------------------------- What's just happened
  private call(t: string, c = ''): void { if (!this.el || !this.playing) return; const q = this.el.querySelector<HTMLElement>('.hoop-call'); if (!q) return; q.textContent = t; q.className = 'hoop-call ' + c; void q.offsetWidth; q.classList.add('on'); this.cry.t = 1.6; }
  private tellOf(e: HoopEvent): void {
    const S = this.sim!, mine = this.playing, m = S.men[e.i], at = m ? outAt(m.x, m.y) : outAt(S.ball.x, S.ball.y), vol = mine ? 1 : 0.45, play = (n: Sfx, v: number, x = at.x, z = at.z, y = FLOOR + 1) => this.h.playFrom(n, x, y, z, v * vol, 0.9), rim = outAt(rimX(S.ball.end), 0), C = (k: keyof typeof CRY, c = '') => this.call(any(CRY[k]), c);
    switch (e.e) {
      case 'bounce': play('ballBounce', 0.5 * (e.n ?? 0.5)); break;
      case 'pass': play('whoosh' as Sfx, 0.3); break;
      case 'leap': play('whoosh' as Sfx, 0.5); this.h.particles.dust?.(new THREE.Vector3(at.x, FLOOR, at.z), 6); break;
      case 'rim': play('basketRim', 0.8, rim.x, rim.z, FLOOR + RIM_H); if (Math.random() < 0.3) C('miss'); break;
      case 'score': {
        play('basketIn', 1, rim.x, rim.z, FLOOR + RIM_H); this.hands(e.n === 3 || e.big ? 0.95 : 0.6); if (e.big) { this.h.particles.burst(new THREE.Vector3(rim.x, FLOOR + RIM_H, rim.z), '#d8b068', 30); } if (mine) { const d = m.oh > 2 ? 'big' : 'dunk'; C(e.big ? d : e.n === 3 ? 'three' : 'two', m.side ? 'red' : 'blue'); if (e.i === this.me) this.h.sfx('coin', 0.4); if (e.big && e.i === this.me) this.h.setFlag('hpDunk', Number(this.h.flag('hpDunk') ?? 0) + 1); }
        if (m.fire) this.scorch[S.ball.end] = 3.4; const T = this.tamAt(S.ball.end); if (T && !S.hole) { T.t = 0; if (Math.random() < 0.35) this.h.say(T.h.root.position, 2, any(TAM)); } break;
      }
      case 'block': play('basketRim', 0.5); play('chop' as Sfx, 0.5); this.hands(0.6); C('block', m.side ? 'red' : 'blue'); break;
      case 'steal': if (mine) C('steal', m.side ? 'red' : 'blue'); play('whoosh' as Sfx, 0.4); break;
      case 'shove': { play('chop' as Sfx, 0.7); const q = S.men[e.n ?? 0]; this.h.particles.dust?.(new THREE.Vector3(at.x, FLOOR, at.z), 8); if (mine) { C('shove', m.side ? 'red' : 'blue'); if (e.n === this.me) this.h.knock(q.vx, q.vy); } break; }
      case 'oop': if (mine) C('oop', m.side ? 'red' : 'blue'); break;
      case 'warm': if (mine) C('warm', 'gold'); break;
      case 'fire': play('sizzle', 1); this.hands(1); if (mine) C('fire', 'fire'); this.h.particles.burst(new THREE.Vector3(at.x, FLOOR + 1, at.z), '#ff8a2a', 40); if (e.i === this.me) this.h.setFlag('hpFire', 1); break;
      case 'out': if (mine) { C('out'); play('splash', 0.3); } break;
      case 'play': if (this.playing) this.h.sfx('whistle', 0.3); break;
      default:
    }
  }
  private hands(k: number): void { for (const s of this.sitters) if (Math.random() < k) s.hop = 0.9 + Math.random() * 1.4; const q = outAt(0, -11); if (this.quiet <= 0) { this.quiet = 0.7; this.h.playFrom('cheer', q.x, FLOOR + 2, q.z, (this.playing ? 0.8 : 0.35) * k, 1.4); } }

  // ---------------------------------------------------------------- Putting it all there, and drawing it
  private raise(): void {
    this.up = true; this.h.scene.add(this.root); this.ball ??= new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 14), leather().clone()); this.ball.castShadow = true; this.ball.visible = false; this.root.add(this.ball); this.shade ??= new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), new THREE.MeshBasicMaterial({ color: '#1a120a', transparent: true, opacity: 0.4, depthWrite: false })); this.shade.rotation.x = -PI / 2; this.root.add(this.shade);
    if (!this.bottoms.length) for (const s of [1, -1]) { const q = outAt(s * RIM_X, 0), b = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.235, 0.05, 18), new THREE.MeshLambertMaterial({ color: '#a87c40' })); b.position.set(q.x, FLOOR + RIM_H - 0.52, q.z); this.root.add(b); this.bottoms.push(b); }
    if (!this.digits.length) for (const s of [0, 1]) { const c = document.createElement('canvas'); c.width = 128; c.height = 150; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const b = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), new THREE.MeshLambertMaterial({ map: t })); b.position.set(MB.x + TALLY.u + (s ? 1.36 : -1.38), TALLY.y + 2.2, MB.z + TALLY.v + 0.16); this.root.add(b); this.digits.push({ c, t, n: -1 }); }
  }
  private strike(): void { if (this.running) this.quit(true); this.up = false; this.clearBodies(); this.sim = null; this.town = false; this.root.removeFromParent(); for (const s of this.sitters) s.h.root.removeFromParent(); this.sitters = []; for (const t of this.tams) t.h.root.removeFromParent(); this.tams = []; this.splash?.h.root.removeFromParent(); this.splash?.pail.removeFromParent(); this.splash = null; }
  private clearBodies(): void { for (const b of this.bodies) { b?.h?.root.removeFromParent(); b?.ring.removeFromParent(); } this.bodies = []; if (this.ball) this.ball.visible = false; }
  /** A body for somebody on the court, in their side's colour. People have their own. */
  private dress(i: number, look: Appearance | null, side: 0 | 1): void {
    this.bodies[i]?.h?.root.removeFromParent(); this.bodies[i]?.ring.removeFromParent(); const ring = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.5, 26), new THREE.MeshBasicMaterial({ color: side ? RED : BLUE, transparent: true, opacity: this.town ? 0 : 0.85, depthWrite: false })); ring.rotation.x = -PI / 2; this.root.add(ring);
    let h: Humanoid | null = null; if (look) { h = new Humanoid({ ...look, tunic: side ? RED : BLUE, trim: '#f4efe2', cape: null } as Appearance); h.setHeld('none'); this.h.scene.add(h.root); } this.bodies[i] = { h: h as Humanoid, ring, st: 'idle', spark: 0, sp: 0, lx: 0, lz: 0 };
  }
  private poseOf(i: number): AnimState | null {
    const S = this.sim!, m = S.men[i], v = Math.hypot(m.vx, m.vy); if (m.act === 'fall') return 'hoopFall'; if (m.act === 'dunk') return 'hoopDunk'; if (m.act === 'shot') return 'hoopShot'; if (m.act === 'pass' || m.act === 'shove') return 'hoopPass'; if (m.act === 'reach') return 'hoopReach'; if (m.act === 'up') return 'hoopUp'; if (S.holder === i) return 'dribble';
    if (S.winner >= 0) return m.side === S.winner ? 'cheer' : 'idle'; const q = S.men[m.mark]; if (q && S.holder === m.mark && Math.hypot(q.x - m.x, q.y - m.y) < 3.2 && v < 4.5) return 'hoopGuard'; return m.who === 'bot' ? (v > 3.4 ? 'run' : v > 0.4 ? 'walk' : 'idle') : null;
  }
  private palmA = new THREE.Vector3(); private palmB = new THREE.Vector3();
  private draw(dt: number): void {
    const S = this.sim, cam = this.h.camera(); this.quiet -= dt; for (const b of this.bottoms) b.visible = !(S ? S.hole : this.h.flag('hpHole') === 'tam' || this.h.flag('hpHole') === 'cut');
    if (S) S.men.forEach((m, i) => {
      const b = this.bodies[i]; if (!b) return; const q = outAt(m.x, m.y), y = FLOOR + m.h; b.ring.position.set(q.x, FLOOR + 0.03, q.z); (b.ring.material as THREE.MeshBasicMaterial).opacity = this.town ? 0 : i === this.me ? 1 : 0.6; b.ring.scale.setScalar(i === this.me ? 1.18 : 1);
      if (m.fire && (b.spark -= dt) <= 0) { b.spark = 0.05; this.h.particles.sparks(this.palmA.set(q.x + Math.random() * 0.6 - 0.3, y + 0.2 + Math.random() * 1.2, q.z + Math.random() * 0.6 - 0.3), 2, Math.random() < 0.5 ? '#ff7a20' : '#ffd24a'); }
      if (!b.h) return; const st = this.poseOf(i) ?? 'idle'; b.h.setState(st); if (st === 'hoopDunk') { b.h.hoopStyle = m.style; b.h.hoopK = m.t / Math.max(0.1, m.oT); } b.h.root.position.set(q.x, y, q.z); const yaw = Math.atan2(m.fx, m.fy); let d = yaw - b.h.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); b.h.root.rotation.y += d * Math.min(1, dt * 14); b.h.update(dt, m.act === 'dunk' ? 0 : Math.hypot(m.vx, m.vy), false); void cam;
    });
    this.place(dt); this.ladders(dt);
    const sc = S ? S.score : [0, 0]; this.digits.forEach((g, s) => { if (g.n === sc[s]) return; g.n = sc[s]; const c = g.c.getContext('2d')!; c.fillStyle = '#e8d8b0'; c.fillRect(0, 0, 128, 150); c.strokeStyle = '#6a4a24'; c.lineWidth = 6; c.strokeRect(5, 5, 118, 140); c.fillStyle = s ? '#a02c20' : '#1f4f86'; c.font = `bold ${g.n > 9 ? 84 : 112}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(g.n), 64, 80); g.t.needsUpdate = true; });
  }
  /** Whose palm a body's ball is under. Yours is asked for. */
  body: () => Humanoid | null = () => null; remoteBody: (id: number) => Humanoid | null = () => null;
  private figure(i: number): Humanoid | null { return i === this.me && this.playing ? this.body() : this.bodies[i]?.h ?? this.remoteBody(this.ids[i] ?? 0); }
  private place(dt: number): void {
    const S = this.sim, b = this.ball!; b.visible = !!S; this.shade!.visible = !!S; if (!S) return; const B = S.ball, i = S.holder; let roll = 0;
    if (i >= 0) {
      const f = this.figure(i), m = S.men[i]; if (f) {
        f.root.updateWorldMatrix(true, true); const R = f.palm(-1, this.palmA); if (m.act === 'run' || m.act === 'pass') { const k = f.state === 'dribble' ? f.dribK : 1, low = FLOOR + 0.19, hi = R.y - 0.24; b.position.set(R.x + m.fx * 0.08, low + (hi - low) * k, R.z + m.fy * 0.08); if (k < 0.16 && this.bounceT <= 0) { this.bounceT = 0.22; this.h.playFrom('ballBounce', b.position.x, FLOOR, b.position.z, this.playing ? (i === this.me ? 0.42 : 0.28) : 0.16, 0.8); } roll = dt * 5; }
        else if (m.act === 'dunk') b.position.set(R.x + m.fx * 0.1, R.y + 0.12, R.z + m.fy * 0.1); else { const L = f.palm(1, this.palmB); b.position.copy(R).add(L).multiplyScalar(0.5); b.position.y += 0.13; b.position.x += m.fx * 0.08; b.position.z += m.fy * 0.08; }
      } else { const q = outAt(B.x, B.y); b.position.set(q.x, FLOOR + B.h, q.z); }
    } else { const q = outAt(B.x, B.y); b.position.set(q.x, FLOOR + B.h, q.z); roll = dt * 9; if (B.st === 'in' && !S.hole) { const T = this.tamAt(B.end); if (T && T.t > 0.5) { b.position.copy(T.h.palm(1, this.palmA)); b.position.y += 0.1; } } }
    this.bounceT -= dt; b.rotation.x += roll; b.rotation.z += roll * 0.6; const hot = B.by >= 0 && !!S.men[B.by]?.fire, M = b.material as THREE.MeshLambertMaterial; M.emissive.set(hot ? '#c83a08' : '#000000'); if (hot) this.h.particles.sparks(b.position, 2, Math.random() < 0.6 ? '#ff7a20' : '#ffe08a'); this.shade!.position.set(b.position.x, FLOOR + 0.025, b.position.z); this.shade!.scale.setScalar(Math.max(0.35, 1.1 - (b.position.y - FLOOR) * 0.16));
  }
  /** (Tam himself for a game of yours; somebody minds it for him when it's only the town.) */
  private tamAt(end: number): { h: Humanoid; t: number } | undefined { return this.tams[end ? 1 : this.playing ? 0 : 2]; }
  /** The two at the tops of the ladders; and whoever's got the bucket. */
  private ladders(dt: number): void {
    if (!this.tams.length) for (const e of [0, 1, 2]) { const look = (e === 0 && this.h.lookOf('ct_tam')) || this.h.look(), h = new Humanoid(look); h.setHeld('none'); this.h.scene.add(h.root); this.tams.push({ h, t: 9 }); }
    const hole = this.h.flag('hpHole'), S = this.sim, open = hole === 'tam' || hole === 'cut', game = this.playing || this.mode === 'done'; this.tams.forEach((T, n) => { T.t += dt; const e = n === 1 ? 1 : 0, L = LADDERS[e]; T.h.root.visible = n === 0 ? game && hole !== 'tam' : !open && (n === 1 || !game); if (!T.h.root.visible) return; const k = 0.8, x = L.foot.x + (L.top.x - L.foot.x) * k, z = L.foot.z, take = !open && T.t < 1.05 && S?.phase !== 'over'; T.h.root.position.set(x, FLOOR + 2.5 * k - 0.3, z); T.h.root.rotation.y = Math.atan2(L.top.x - L.foot.x, take ? -2.2 : -0.5); T.h.setState(take ? (T.t > 0.72 ? 'hoopPass' : 'hoopReach') : 'climb'); if (!take) T.h.stateTime = 0.22; T.h.update(take ? dt : 0.0001, 0); });
    // a fire's a fire
    for (const e of [0, 1]) if (this.scorch[e] > 0) { this.scorch[e] -= dt; const q = outAt(rimX(e), 0); if (Math.random() < dt * 40) this.h.particles.sparks(this.palmA.set(q.x + Math.random() * 0.6 - 0.3, FLOOR + RIM_H - Math.random() * 0.5, q.z + Math.random() * 0.6 - 0.3), 3, Math.random() < 0.6 ? '#ff7a20' : '#ffd24a'); if (!this.splash && this.scorch[e] > 2) { const h = new Humanoid(this.h.look()); h.setHeld('none'); this.h.scene.add(h.root); const pail = bucket(); this.h.scene.add(pail); this.splash = { h, t: 0, end: e, pail }; } }
    const W = this.splash; if (W) { W.t += dt; const e = W.end, from = outAt(rimX(e) * 0.96, HY + 2.4), to = outAt(rimX(e) * 0.96, 1.7), k = W.t < 1 ? W.t : W.t < 1.7 ? 1 : Math.max(0, 1 - (W.t - 1.7) / 1.1), was = W.t - dt; W.h.root.position.set(from.x + (to.x - from.x) * k, FLOOR, from.z + (to.z - from.z) * k); W.h.root.rotation.y = W.t < 1.7 ? PI : 0; W.h.setState(W.t < 1 || W.t > 1.7 ? 'run' : 'hoopPass'); W.h.update(dt, W.t < 1 || W.t > 1.7 ? 5 : 0); W.h.root.updateWorldMatrix(true, true); W.pail.position.copy(W.h.palm(-1, this.palmA)).add(W.h.palm(1, this.palmB)).multiplyScalar(0.5); W.pail.rotation.set(W.t > 1.08 && W.t < 1.7 ? -1.5 : 0, 0, 0); if (was < 1.15 && W.t >= 1.15) { const q = outAt(rimX(e), 0); this.h.particles.burst(new THREE.Vector3(q.x, FLOOR + RIM_H, q.z), '#bfe4f4', 46); this.h.playFrom('splash', q.x, FLOOR + 2, q.z, 0.7, 1); this.scorch[e] = 0; if (this.h.particles.smoke) for (let i = 0; i < 5; i++) this.h.particles.smoke(new THREE.Vector3(q.x, FLOOR + RIM_H, q.z)); } if (W.t > 2.9) { W.h.root.removeFromParent(); W.pail.removeFromParent(); this.splash = null; } }
  }
  /** People on the steps. One's made every few frames, so that nobody notices. */
  private watchers(dt: number): void {
    const want = this.h.small() ? 7 : 20; if (this.sitters.length < want && Math.random() < 0.3) { const n = this.sitters.length, row = n % 3, q = STEPS[row], u = -9.5 + ((n * 5.3 + row * 1.9) % 19), h = new Humanoid(this.h.look()), at = outAt(u, 0); h.setHeld('none'); h.root.position.set(at.x, q.y, MB.z + q.v + 0.2); h.root.rotation.y = 0; this.h.scene.add(h.root); h.root.visible = true; this.sitters.push({ h, hop: 0, y: q.y }); }
    this.sitters.forEach((s, i) => { s.hop -= dt; const up = s.hop > 0; s.h.setState(up ? (i % 3 === 0 ? 'clap' : 'cheer') : 'seated'); s.h.root.position.y = s.y - (up ? 0 : 0.42) + (up ? Math.abs(Math.sin(this.t * 7 + i)) * 0.12 : 0); if (!up && (i + Math.floor(this.t * 20)) % 3) return; s.h.update(up ? dt : dt * 3, 0); });
  }
  /** Side on, and following it up and down. */
  private look(dt: number): void { const S = this.sim!, B = S.ball, p = this.h.player(), me = inAt(p.x, p.z), x = Math.max(-8.5, Math.min(8.5, B.x * 0.55 + me.x * 0.45)), y = Math.max(-1.5, Math.min(3, B.y * 0.25 + me.y * 0.4 + 0.8)), q = outAt(x, y), k = 1 - Math.exp(-dt * 4.5); this.cam.x += (q.x - this.cam.x) * k; this.cam.z += (q.z - this.cam.z) * k; this.cam.y = FLOOR - 0.5; }

  // ---------------------------------------------------------------- Who won
  private finish(): void {
    if (this.mode !== 'play') return; const S = this.sim!, me = S.men[this.me], won = S.winner === me.side; if ((this.endT += 1) < 2 && this.role === 'host') this.send(); this.mode = 'done'; this.meter = -1; this.h.sfx(won ? 'quest' : 'bell', 0.6); this.hands(1);
    const day = Math.floor(this.h.now() / 86400000); let note = won ? any(['They’d like to try again. They’d like to try again slower.', 'Somebody’s asked for your boots.', 'The crowd’s going home happy. Half of it.']) : any(['It’s a small basket. Everybody says so.', 'They were lucky. They were lucky all the way through.', 'You’ll want to hold it a bit longer next time. Or a bit less.']), paid = 0;
    if (won) { this.h.setFlag('hpWins', Number(this.h.flag('hpWins') ?? 0) + 1); const a = this.against; if (a && !this.beat(a)) { this.h.setFlag('hp:' + a, 1); paid = a.startsWith('one:') ? 60 : 90 + PAIRS.findIndex((p) => p.id === a) * 40; const P = PAIRS.find((p) => p.id === a); if (P) { note = P.sorry; const n = PAIRS[PAIRS.indexOf(P) + 1]; if (n) this.h.system(`${n.name} want a game.`); } this.h.xp(a.startsWith('one:') ? 260 : 420); } else if (this.h.flag('hpDay') !== day) { paid = 45; this.h.xp(160); } if (paid) { this.h.setFlag('hpDay', day); this.h.marks(paid); } this.h.persist(); }
    this.note = { won, note, paid }; this.face();
  }
  private note = { won: false, note: '', paid: 0 };
  private again(): void { const r = this.role; this.quit(true); if (r === 'guest') return; this.open(); }

  // ---------------------------------------------------------------- What it says on the screen
  private bar(l: string, v: number): string { return `<i>${l}<u><b style="width:${Math.round(v * 100)}%"></b></u></i>`; }
  private face(): void {
    if (this.mode === 'off') return; if (!this.el) { this.el = document.createElement('div'); this.el.className = 'hoop'; this.h.ui.appendChild(this.el); document.body.classList.add('hooping'); this.el.addEventListener('pointerdown', (e) => this.press(e)); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) this.el.addEventListener(k, (e) => this.unpress(e as PointerEvent)); this.el.addEventListener('contextmenu', (e) => e.preventDefault()); }
    const S = this.sim, touch = this.h.small();
    if (this.mode === 'pick') {
      const R = this.rows(); this.row = Math.min(this.row, R.length - 1); const M = this.mates[this.mate] ?? this.mates[0], P = this.pairs[Math.min(this.pair, this.pairs.length - 1)], F = this.mates[this.foe] ?? this.mates[0], val: Record<string, [string, string, string]> = { game: ['The game', this.game ? 'One against one' : 'Two a side', this.game ? 'first to fifteen' : 'first to twenty-one'], pals: ['Your friends', ['Not today', 'On your side', 'Against you'][this.pals], this.pals ? 'we’ll ask everybody in your group who’s near' : 'just you, and whoever’s here'], mate: ['With', M.name, M.says], pair: ['Against', P.name, P.says], foe: ['Against', F.name, F.says] }, key = ['pick', this.row, this.game, this.mate, this.pair, this.foe, this.pals].join(); if (key === this.shown) return; this.shown = key; this.el.className = 'hoop pick';
      const who = (q: Player) => `<div class="hoop-stats">${this.bar('Legs', q.k.pace)}${this.bar('Near', q.k.shot)}${this.bar('Far', q.k.far)}${this.bar('Hands', q.k.hands)}${this.bar('Up', q.k.jump)}</div>`;
      this.el.innerHTML = `<div class="hoop-card"><h3>Basket Ball</h3>${R.map((r, i) => r === 'go' ? `<button class="hoop-go${i === this.row ? ' on' : ''}" data-a="go">${this.pals ? 'Ask them' : 'Play'}</button>` : `<div class="hoop-row${i === this.row ? ' on' : ''}" data-r="${i}"><em>${val[r][0]}</em><button data-a="less" data-r="${i}" aria-label="Before">‹</button><span><b>${val[r][1]}</b><small>${val[r][2]}</small>${r === 'mate' ? who(M) : r === 'foe' ? who(F) : ''}</span><button data-a="more" data-r="${i}" aria-label="After">›</button></div>`).join('')}<p>${PAIRS.map((p) => `<s class="${this.beat(p.id) ? 'got' : ''}" title="${this.beat(p.id) ? p.name : ''}"></s>`).join('')}<small>${PAIRS.filter((p) => this.beat(p.id)).length} of ${PAIRS.length} pairs beaten</small><button data-a="out">Not now</button></p></div>`; return;
    }
    if (this.mode === 'wait') { const key = 'wait' + Math.ceil(this.waitT) + this.yes.length; if (key === this.shown) return; this.shown = key; this.el.className = 'hoop pick'; this.el.innerHTML = `<div class="hoop-card"><h3>Asking them</h3><div class="hoop-in">${this.yes.length ? this.yes.map((y) => `<b>${esc(y.name)}</b> is in`).join('<br>') : 'Nobody’s said yet.'}</div><p><small>${Math.max(0, Math.ceil(this.waitT))}</small>${this.yes.length ? '<button data-a="start">Start now</button>' : ''}<button data-a="out">Never mind</button></p></div>`; return; }
    if (this.mode === 'done') {
      if (this.shown === 'done') return; this.shown = 'done'; const T = S!.tally, N = this.note, m = S!.men[this.me]; this.el.className = 'hoop pick'; this.el.innerHTML = `<div class="hoop-card"><h3>${N.won ? 'You won' : 'They won'}, ${Math.max(...S!.score)} to ${Math.min(...S!.score)}</h3>${this.role === 'guest' ? '' : `<table><tr><th></th><th>Points</th><th>Threes</th><th>Dunks</th><th>Blocks</th><th>Taken</th><th>Shoved</th></tr>${S!.men.map((q, i) => `<tr class="${q.side === m.side ? 'us' : 'them'}"><td>${esc(i === this.me ? 'You' : q.name)}</td><td>${T[i].pts}</td><td>${T[i].threes}</td><td>${T[i].dunks}</td><td>${T[i].blocks}</td><td>${T[i].steals}</td><td>${T[i].shoves}</td></tr>`).join('')}</table>`}<div class="hoop-in">${N.note}${N.paid ? `<br><b>${N.paid} marks</b>` : ''}</div><p>${this.role === 'guest' ? '' : '<button class="hoop-go" data-a="again">Play again</button>'}<button data-a="out">That’ll do</button></p></div>`; return;
    }
    const m = this.mine!, us = m.side, key = ['play', S!.score.join(), us, touch].join(); if (!this.shown.startsWith('play')) { this.el.className = 'hoop play' + (touch ? ' touch' : ''); this.el.innerHTML = `<div class="hoop-top"><span class="us"><i>Us</i><b></b></span><em></em><span class="them"><b></b><i>Them</i></span></div><div class="hoop-tags">${S!.men.map((q, i) => `<span class="${q.side ? 'red' : 'blue'}${i === this.me ? ' me' : ''}">${i === this.me ? 'You' : esc(q.name.split(' ').filter((w) => !/^(Long|The|other|Sir|Dame|Mr|King|Queen|Sister|Merriman)$/.test(w))[0] ?? q.name)}</span>`).join('')}</div><div class="hoop-call" aria-live="polite"></div><div class="hoop-said"></div><div class="hoop-meter"><q></q><u></u></div><div class="hoop-turbo"><u></u></div><div class="hoop-keys"></div>${touch ? '<div class="hoop-pad"><button data-a="turbo">Turbo</button><button data-a="step">Step</button><button data-a="pass">Pass</button><button data-a="shoot">Throw</button></div>' : ''}<button class="hoop-x" data-a="out">Leave</button>`; }
    if (key !== this.shown) { this.shown = key; this.el.querySelector('.us b')!.textContent = String(S!.score[us]); this.el.querySelector('.them b')!.textContent = String(S!.score[1 - us]); this.el.querySelector('.hoop-top em')!.textContent = `first to ${S!.to}`; this.el.querySelector('.hoop-top')!.classList.toggle('flip', us === 1); }
    const tags = this.el.querySelector('.hoop-tags')!.children; S!.men.forEach((q, i) => { const t = tags[i] as HTMLElement, w = outAt(q.x, q.y), v = t && this.h.screen(w.x, FLOOR + q.h + 2.15, w.z); if (!t) return; t.style.opacity = v ? '1' : '0'; if (v) t.style.transform = `translate(${v.x.toFixed(1)}px, ${v.y.toFixed(1)}px) translate(-50%, -100%)`; if (i === this.me && v) { const b = this.el!.querySelector<HTMLElement>('.hoop-meter')!, l = this.h.screen(w.x, FLOOR + q.h + 0.2, w.z); b.style.transform = `translate(${(v.x + 46).toFixed(1)}px, ${(((l?.y ?? v.y) + v.y) / 2).toFixed(1)}px) translateY(-50%)`; } });
    const me = this.el.querySelector<HTMLElement>('.hoop-meter')!, on = this.meter >= 0; me.classList.toggle('on', on); if (on) { const w = S!.sweet(this.me); (me.querySelector('u') as HTMLElement).style.height = Math.min(100, this.meter * 100) + '%'; const q = me.querySelector('q') as HTMLElement; q.style.bottom = (SWEET - w) * 100 + '%'; q.style.height = w * 200 + '%'; } const tb = this.el.querySelector<HTMLElement>('.hoop-turbo')!; (tb.firstChild as HTMLElement).style.width = m.turbo * 100 + '%'; tb.classList.toggle('fire', !!m.fire);
    const mine = S!.holder === this.me, ours = S!.att === us, pad = document.body.classList.contains('pad'), K = pad ? ['A', 'X', 'B', 'LT'] : ['Space', 'E', 'Q', 'Shift'], hint = touch && !pad ? '' : mine ? `Hold ${K[0]}: throw · ${K[1]}: pass · ${K[2]}: side-step · ${K[3]}: turbo` : ours ? `${K[1]}: ask for it · ${K[3]}: turbo` : `${K[1]}: take it · ${K[0]}: jump · ${K[2]}: shove · ${K[3]}: turbo`, kx = this.el.querySelector<HTMLElement>('.hoop-keys')!; if (kx.textContent !== hint) kx.textContent = hint; if (touch) { const a = this.el.querySelector('[data-a="pass"]')!, b = this.el.querySelector('[data-a="step"]')!, c = this.el.querySelector('[data-a="shoot"]')!, ta = mine ? 'Pass' : ours ? 'Here!' : 'Take', tb2 = mine ? 'Step' : 'Shove', tc = mine ? 'Throw' : 'Jump'; if (a.textContent !== ta) a.textContent = ta; if (b.textContent !== tb2) b.textContent = tb2; if (c.textContent !== tc) c.textContent = tc; }
  }
  private press(e: PointerEvent): void {
    const q = (e.target as HTMLElement).closest<HTMLElement>('[data-a],[data-r]'); if (!q) return; const a = q.dataset.a; e.preventDefault(); e.stopPropagation(); if (q.dataset.r !== undefined) { this.row = Number(q.dataset.r); this.shown = ''; }
    if (a === 'less') this.turn(-1); else if (a === 'more') this.turn(1); else if (a === 'go') this.accept(); else if (a === 'start') this.begin(this.yes); else if (a === 'out') this.quit(this.mode !== 'play'); else if (a === 'again') this.again(); else if (!this.playing) this.face(); else if (a === 'turbo') { this.touchTurbo = true; q.classList.add('down'); } else if (a === 'shoot') { this.touchShoot = true; q.classList.add('down'); this.want = this.t + 0.45; if (this.doShoot()) this.want = 0; } else if (a === 'pass') this.doPass(); else if (a === 'step') this.doStep(); if (a === 'turbo' || a === 'shoot') { this.fingers.set(e.pointerId, a); try { q.setPointerCapture(e.pointerId); } catch { /* (an old browser) */ } }
  }
  private fingers = new Map<number, string>();
  private unpress(e: PointerEvent): void { const a = this.fingers.get(e.pointerId); if (!a) return; this.fingers.delete(e.pointerId); this.el?.querySelector(`[data-a="${a}"]`)?.classList.remove('down'); if (a === 'turbo') this.touchTurbo = false; else this.touchShoot = false; }
  markers(): { x: number; z: number; label: string; kind: 'quest' }[] { return []; }
}
function bucket(): THREE.Group { const g = new THREE.Group(), w = new THREE.MeshLambertMaterial({ color: '#8a5a30' }), i = new THREE.MeshLambertMaterial({ color: '#4a4c50' }), a = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.3, 12, 1, true), w); w.side = THREE.DoubleSide; g.add(a); for (const y of [-0.08, 0.1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(y > 0 ? 0.187 : 0.157, 0.013, 5, 14), i); h.rotation.x = PI / 2; h.position.y = y; g.add(h); } const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 12), new THREE.MeshLambertMaterial({ color: '#7fb8d0' })); b.position.y = 0.08; g.add(b); return g; }
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
