import { HX, HY, LINE, RIM_H, RIM_X } from '../world/courtPlan';

// BASKET BALL: the game itself, with nothing in it about pictures (game/Hoops.ts draws it, and hands it your feet and your thumbs).
//
// Two a side, up and down the whole court, and nobody blows a whistle. Two for one from inside the line and three from outside it. Hold turbo and
// you go faster, jump further and can knock somebody over. Three in a row and you're on fire, until the other side scores. When it goes in, it
// stays in, because it's a basket; there's somebody sat at the top of a ladder who takes it out and throws it to whoever's been scored on.

export interface Skill { pace: number; shot: number; far: number; hands: number; jump: number; tall: number }
export type Act = 'run' | 'shot' | 'dunk' | 'pass' | 'reach' | 'up' | 'shove' | 'fall';
export type Who = 'bot' | 'me' | 'net';
export interface Man {
  side: 0 | 1; name: string; who: Who; k: Skill; x: number; y: number; vx: number; vy: number; /** Off the ground. */ h: number; vh: number; fx: number; fy: number;
  act: Act; t: number; mark: number; stun: number; cool: number; jumpCd: number; crossCd: number; crossT: number; cs: number; think: number; gx: number; gy: number; spotT: number; call: number; hold: number; px: number; py: number; will: number;
  /** What's left in the legs, 0 to 1, and whether they're using it. */ turbo: number; fast: boolean; /** How many in a row, and how many since it caught. */ run: number; fire: number; /** The jump they're in the middle of: from, how long, how high, and which fancy one. */ ox: number; oy: number; oT: number; oh: number; style: number;
}
export type BallState = 'held' | 'pass' | 'shot' | 'loose' | 'in';
export interface Ball { st: BallState; x: number; y: number; h: number; vx: number; vy: number; vh: number; by: number; to: number; t: number; T: number; good: boolean; pts: number; last: number; lastT: number; tried: number; rim: boolean; dunk: boolean; end: 0 | 1 }
export type HoopEvent = { e: 'shoot' | 'rim' | 'score' | 'block' | 'steal' | 'rebound' | 'catch' | 'pass' | 'bounce' | 'cross' | 'reach' | 'up' | 'drop' | 'throw' | 'over' | 'play' | 'shove' | 'leap' | 'warm' | 'fire' | 'out' | 'oop'; i: number; n?: number; big?: boolean };
export type Phase = 'set' | 'play' | 'in' | 'over';

const G = 9.8, HOP = 14;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const hyp = Math.hypot;
export const GATHER = 0.24, METER = 0.8, SWEET = 0.72;
export const YOU: Skill = { pace: 0.75, shot: 0.6, far: 0.55, hands: 0.6, jump: 0.75, tall: 0.5 };
export const rimX = (side: number): number => (side ? -RIM_X : RIM_X);

/** How likely a clear throw is to go in from `d` out. */
export function chance(k: Skill, d: number): number {
  const near = 0.74 + 0.2 * k.shot - 0.05 * d, mid = 0.36 + 0.34 * k.shot, far = 0.15 + 0.42 * k.far - Math.max(0, d - 7.8) * 0.07;
  return clamp(d < 1.6 ? near : d < 3.2 ? near + (mid - near) * ((d - 1.6) / 1.6) : d < LINE ? mid - (d - 3.2) * 0.02 : far, 0.01, 0.96);
}
/** Good places to be, out from the basket and across. */
const SPOTS: [number, number][] = [[7.2, 1.5], [5.4, -4.6], [5.4, 4.8], [0.9, -6.5], [0.9, 6.6], [2.4, -2.4], [2.4, 2.6], [7.4, -3]];

export class HoopSim {
  men: Man[] = []; ball: Ball = { st: 'held', x: 0, y: 0, h: 1, vx: 0, vy: 0, vh: 0, by: 0, to: -1, t: 0, T: 0, good: false, pts: 0, last: -1, lastT: 0, tried: 0, rim: false, dunk: false, end: 0 };
  phase: Phase = 'set'; t = 0; score: [number, number] = [0, 0]; out: HoopEvent[] = []; winner: -1 | 0 | 1 = -1; /** Who it's thrown to next, after it's gone in. */ next: 0 | 1 = 0; time = 0; topMan = 0;
  tally: { pts: number; tries: number; ins: number; threes: number; dunks: number; blocks: number; steals: number; shoves: number }[] = [];
  constructor(readonly to: number, /** Nobody's sewn the bottom in. */ public hole: boolean, private readonly rnd: () => number = Math.random) {}

  add(side: 0 | 1, name: string, k: Skill, who: Who = 'bot'): number {
    const n = this.men.filter((m) => m.side === side).length, s = side ? 1 : -1;
    this.men.push({ side, name, who, k, x: s * (1.6 + n * 2.2), y: n % 2 ? -3 : n ? 3.4 : 0.4, vx: 0, vy: 0, h: 0, vh: 0, fx: -s, fy: 0, act: 'run', t: 0, mark: -1, stun: 0, cool: 0, jumpCd: 0, crossCd: 0, crossT: 0, cs: 1, think: this.rnd() * 0.2, gx: s * 2, gy: 0, spotT: 0, call: 0, hold: 0, px: 0, py: 0, will: 0, turbo: 1, fast: false, run: 0, fire: 0, ox: 0, oy: 0, oT: 0, oh: 0, style: 0 });
    this.tally.push({ pts: 0, tries: 0, ins: 0, threes: 0, dunks: 0, blocks: 0, steals: 0, shoves: 0 }); return this.men.length - 1;
  }
  start(side: 0 | 1 = 0): void { const A = this.team(0), B = this.team(1); A.forEach((i, n) => { this.men[i].mark = B[n % B.length]; }); B.forEach((i, n) => { this.men[i].mark = A[n % A.length]; }); this.next = side; this.give(this.team(side)[0]); this.phase = 'set'; this.t = 0; }
  team(s: number): number[] { const r: number[] = []; this.men.forEach((m, i) => { if (m.side === s) r.push(i); }); return r; }
  get holder(): number { return this.ball.st === 'held' ? this.ball.by : -1; }
  /** The side with the ball, or the last to have touched it. */
  get att(): 0 | 1 { return this.phase === 'in' ? this.next : (this.men[this.ball.st === 'loose' ? Math.max(0, this.ball.last) : Math.max(0, this.ball.by)]?.side ?? 0); }
  private ev(e: HoopEvent['e'], i = -1, n?: number, big?: boolean): void { this.out.push({ e, i, n, big }); }
  private give(i: number): void { const B = this.ball; B.st = 'held'; B.by = i; B.last = i; B.rim = false; const m = this.men[i]; m.hold = 0; m.call = 0; m.will = 0; }
  /** How far from the basket they're throwing at. */
  dist(i: number): number { const m = this.men[i]; return hyp(rimX(m.side) - m.x, m.y); }
  apart(i: number, j: number): number { const p = this.men[i], q = this.men[j]; return hyp(p.x - q.x, p.y - q.y); }
  private toRim(i: number): { x: number; y: number; d: number } { const m = this.men[i], x = rimX(m.side) - m.x, y = -m.y, d = Math.max(0.3, hyp(x, y)); return { x: x / d, y: y / d, d }; }

  /** How much somebody's in the way of a throw: none at all, to all over you. */
  crowd(i: number): number {
    const m = this.men[i], R = this.toRim(i); let c = 0;
    for (const e of this.men) { if (e.side === m.side || e.stun > 0) continue; const ex = e.x - m.x, ey = e.y - m.y, r = hyp(ex, ey); if (r > 2.1) continue; const front = (ex * R.x + ey * R.y) / Math.max(0.1, r); c = Math.max(c, clamp(1 - (r - 0.65) / 1.45, 0, 1) * (front > -0.1 ? 1 : 0.35) * (e.h > 0.2 ? 1 : 0.6) * (1 + (e.k.tall - m.k.tall) * 0.3)); }
    return clamp(c, 0, 1);
  }
  /** How wide the good bit of the swing is, either side of SWEET. */
  sweet(i: number): number { const m = this.men[i]; return clamp(0.12 - 0.006 * this.dist(i) - 0.045 * this.crowd(i) + (m.fire ? 0.08 : 0), 0.035, 0.18); }

  // ---------------------------------------------------------------- What a person can do. Bots go through the same doors
  can(i: number): boolean { const m = this.men[i]; return this.phase === 'play' && this.holder === i && m.stun <= 0 && m.act !== 'shot' && m.act !== 'dunk'; }
  /** From how far out they could go up and put it in by hand. */
  reachOf(i: number): number { const m = this.men[i]; return m.k.jump < 0.3 ? 0 : 1.9 + m.k.jump * 0.8 + (m.fast && m.turbo > 0.05 ? 1.9 : 0) + (m.fire ? 1.5 : 0); }
  shoot(i: number): 'shot' | 'dunk' | null {
    if (!this.can(i)) return null; const m = this.men[i], R = this.toRim(i), v = hyp(m.vx, m.vy), to = (m.vx * R.x + m.vy * R.y) / Math.max(0.1, v);
    if (R.d < this.reachOf(i) && (R.d < 1.3 || (v > 2.4 && to > 0.5))) { this.leap(i); return 'dunk'; } m.act = 'shot'; m.t = 0; if (m.who === 'bot') { m.fx = R.x; m.fy = R.y; } return 'shot';
  }
  private leap(i: number): void { const m = this.men[i], R = this.toRim(i); m.act = 'dunk'; m.t = 0; m.ox = m.x; m.oy = m.y; m.oT = 0.46 + R.d * 0.085; m.oh = 1.15 + R.d * 0.24 + (m.fire ? 0.5 : 0); m.style = R.d < 2.2 ? 0 : 1 + Math.floor(this.rnd() * 3); m.fx = R.x; m.fy = R.y; if (m.fast) m.turbo = Math.max(0, m.turbo - 0.2); this.ev('leap', i, m.style, R.d > 3.4); }
  /** Where somebody is, part of the way through a jump at the basket. */
  static flight(m: Man): { x: number; y: number; h: number } { const k = clamp(m.t / m.oT, 0, 1), s = m.side ? 1 : -1, tx = rimX(m.side) + s * 0.55, e = k * k * (3 - 2 * k) * 0.35 + k * 0.65; return { x: m.ox + (tx - m.ox) * e, y: m.oy * (1 - e), h: 1.15 * k + (m.oh - 0.4) * 4 * k * (1 - k) * 0.8 }; }
  /** Let go of it. `meter`: how far round it was (people); nothing: as well as they can (bots). */
  release(i: number, meter?: number): 'perfect' | 'early' | 'late' | 'ok' | null {
    const M = this.men[i]; if (this.holder !== i || (M.act !== 'shot' && M.act !== 'dunk')) return null; const R = this.toRim(i), d = R.d, c = this.crowd(i), dunk = M.act === 'dunk', B = this.ball, far = dunk ? false : d > LINE, pts = far ? 3 : 2, T = this.tally[i], hot = M.fire ? 1.3 : 1; T.tries++;
    let p: number, said: 'perfect' | 'early' | 'late' | 'ok' = 'ok';
    if (dunk) p = 0.985; else if (meter === undefined) p = Math.min(0.96, chance(M.k, d) * hot) * (1 - 0.55 * c);
    else { const w = this.sweet(i), off = meter - SWEET, q = Math.abs(off) < w ? 1 : Math.max(0, 1 - (Math.abs(off) - w) / 0.28); p = q >= 1 ? 0.985 - Math.max(0, d - (M.fire ? 16 : 10)) * 0.1 : Math.min(0.96, chance(M.k, d) * hot) * (1 - 0.5 * c) * (0.25 + 0.75 * q); said = q >= 1 ? 'perfect' : off < 0 ? 'early' : 'late'; }
    // somebody in the air in front of you
    for (let e = 0; e < this.men.length; e++) { const E = this.men[e]; if (E.side === M.side || E.h < 0.25 || E.act === 'fall') continue; const r = this.apart(e, i), front = ((E.x - M.x) * R.x + (E.y - M.y) * R.y) / Math.max(0.1, r); if (r > (E.who === 'bot' ? 1.3 : 1.7) || front < -0.2) continue;
      if (this.rnd() < (E.who === 'bot' ? 0.1 + 0.4 * E.k.jump : 0.72) * (dunk ? 0.5 : 1)) { const k = 4 + this.rnd() * 3, a = this.rnd() * 2 - 1; this.loose(M.x, M.y, 2.3 + M.h, -R.x * k + R.y * a * 3, -R.y * k - R.x * a * 3, 1.6); B.last = e; B.lastT = 0.1; if (dunk) this.fell(i, -R.x, -R.y, 0.9); else M.act = 'run'; this.tally[e].blocks++; this.ev('block', e, i, dunk); return said; } }
    B.st = 'shot'; B.by = i; B.last = i; B.x = M.x + R.x * 0.3; B.y = M.y + R.y * 0.3; B.h = 2.2 + M.h + M.k.tall * 0.2; B.t = 0; B.pts = pts; B.good = this.rnd() < p; B.T = dunk ? 0.06 : d < 2 ? 0.45 : 0.54 + d * 0.062; B.rim = false; B.dunk = dunk; B.end = M.side;
    const th = this.rnd() * 6.283, r = B.good ? 0 : 0.27 + this.rnd() * 0.16; B.vx = (rimX(M.side) + Math.cos(th) * r - B.x) / B.T; B.vy = (Math.sin(th) * r - B.y) / B.T; B.vh = (RIM_H + 0.05 - B.h) / B.T + (G / 2) * B.T; M.act = 'run'; M.t = 0; if (dunk) M.vh = 0; this.ev('shoot', i, pts, dunk); return said;
  }
  /** To a friend: the one you're leaning towards, or else the one with most room. */
  pass(i: number, lx = 0, ly = 0): boolean {
    const m = this.men[i]; if (this.holder !== i || this.phase !== 'play' || m.act === 'dunk') return false; let best = -1, s = -9;
    for (const j of this.team(m.side)) { if (j === i) continue; const q = this.men[j], r = this.apart(i, j), lean = hyp(lx, ly) > 0.3 ? ((q.x - m.x) * lx + (q.y - m.y) * ly) / Math.max(0.2, r * hyp(lx, ly)) : 0, v = lean * 3 + this.room(j) * 0.3 + (this.lane(i, j) ? 0.5 : 0) - r * 0.03; if (v > s) { s = v; best = j; } }
    if (best < 0) return false; this.throwTo(i, best); return true;
  }
  private throwTo(i: number, j: number): void { const m = this.men[i], q = this.men[j], r = this.apart(i, j), T = clamp(r / 15, 0.14, 0.95); this.fling(m.x, m.y, 1.35 + m.h, clamp(q.x + q.vx * T * 0.85, -HX + 0.3, HX - 0.3), clamp(q.y + q.vy * T * 0.85, -HY + 0.3, HY - 0.3), T, i, j); m.act = 'pass'; m.t = 0; this.ev('pass', i, j, r > 9); }
  private fling(x: number, y: number, h: number, tx: number, ty: number, T: number, by: number, to: number): void { const B = this.ball; B.st = 'pass'; B.x = x; B.y = y; B.h = h; B.T = T; B.t = 0; B.vx = (tx - x) / T; B.vy = (ty - y) / T; B.vh = (1.3 - h) / T + (G / 2) * T; B.by = by; B.to = to; if (by >= 0) B.last = by; B.tried = 0; }
  /** Have a go at taking it off them. */
  reach(i: number): boolean {
    const m = this.men[i]; if (this.phase !== 'play' || m.stun > 0 || m.cool > 0 || m.act === 'up' || m.act === 'fall') return false; m.act = 'reach'; m.t = 0; m.cool = 0.6; this.ev('reach', i); const j = this.holder; if (j < 0) return false; const q = this.men[j]; if (q.side === m.side || this.apart(i, j) > (m.who === 'bot' ? 1.25 : 1.7)) return false;
    const safe = q.act === 'dunk' ? 0 : q.act === 'shot' ? 0.25 : q.crossT > 0 ? 0.1 : 1, p = (m.who === 'bot' ? 0.07 + 0.18 * m.k.hands : 0.42) * (1.25 - 0.75 * q.k.hands) * safe;
    if (this.rnd() < p) { this.spill(j, i, 2.4, m.vx * 0.3, m.vy * 0.3); this.tally[i].steals++; this.ev('steal', i, j); return true; } m.stun = m.who === 'bot' ? 0.4 : 0.15; return false;
  }
  private spill(j: number, by: number, k: number, ax: number, ay: number): void { const q = this.men[j], d = this.rnd() * 6.283; this.loose(q.x, q.y, 0.9 + q.h, Math.cos(d) * k + ax, Math.sin(d) * k + ay, 1.6); this.ball.last = j; this.ball.lastT = 0.5; void by; q.stun = Math.max(q.stun, 0.3); if (q.act !== 'fall') q.act = 'run'; }
  /** Both hands and a shoulder. There isn't a rule about it. They looked. */
  shove(i: number): boolean {
    const m = this.men[i]; if (this.phase !== 'play' || m.stun > 0 || m.cool > 0 || m.turbo < 0.15 || m.h > 0.1 || this.holder === i) return false; m.act = 'shove'; m.t = 0; m.cool = 1; if (!m.fire) m.turbo = Math.max(0, m.turbo - 0.22); let best = -1, near = m.who === 'bot' ? 1.3 : 1.75;
    for (let e = 0; e < this.men.length; e++) { const E = this.men[e]; if (E.side === m.side || E.act === 'fall' || E.act === 'dunk') continue; const r = this.apart(i, e) - (this.holder === e ? 0.4 : 0); if (r < near) { near = r; best = e; } } if (best < 0) { this.ev('reach', i); return false; }
    const E = this.men[best], r = Math.max(0.1, this.apart(i, best)), dx = (E.x - m.x) / r, dy = (E.y - m.y) / r, had = this.holder === best; if (this.rnd() > (m.who === 'bot' ? 0.6 : 0.86)) { this.ev('reach', i); return false; } this.fell(best, dx, dy, 1.15); if (had) this.spill(best, i, 1.6, dx * 2.5, dy * 2.5); this.tally[i].shoves++; this.ev('shove', i, best, had); return true;
  }
  private fell(i: number, dx: number, dy: number, secs: number): void { const E = this.men[i]; E.act = 'fall'; E.t = 0; E.stun = secs; E.vx = dx * 6.5; E.vy = dy * 6.5; E.vh = E.who === 'bot' ? 2.4 : 0; E.fx = -dx; E.fy = -dy; E.fast = false; }
  /** One way and then the other: a quick step, and anybody up close is left where they were. */
  cross(i: number, sx = 0, sy = 0): boolean {
    const m = this.men[i]; if (this.holder !== i || m.crossCd > 0 || m.stun > 0 || (m.act !== 'run' && m.act !== 'pass')) return false; m.crossCd = m.who === 'bot' ? 2.6 : 1.3; m.crossT = 0.28; const R = this.toRim(i); m.cs = hyp(sx, sy) > 0.3 ? Math.sign(sx * -R.y + sy * R.x) || 1 : this.rnd() < 0.5 ? 1 : -1; this.ev('cross', i);
    for (let e = 0; e < this.men.length; e++) { const E = this.men[e]; if (E.side !== m.side && E.who === 'bot' && this.apart(e, i) < 2 && this.rnd() < 0.72 - 0.35 * E.k.hands) E.stun = Math.max(E.stun, 0.45 + this.rnd() * 0.3); } return true;
  }
  /** Which way a side-step goes. */
  aside(i: number): { x: number; y: number } { const m = this.men[i], R = this.toRim(i); return { x: -R.y * m.cs * 0.8 + R.x * 0.6, y: R.x * m.cs * 0.8 + R.y * 0.6 }; }
  up(i: number): boolean { const m = this.men[i]; if (m.h > 0.02 || m.stun > 0 || m.jumpCd > 0 || this.holder === i || m.act === 'fall') return false; m.act = 'up'; m.t = 0; m.jumpCd = m.who === 'bot' ? 1 : 0.4; if (m.who === 'bot') m.vh = 4.5 + m.k.jump * 1.6; this.ev('up', i); return true; }
  callFor(i: number): void { this.men[i].call = 1.4; }

  // ---------------------------------------------------------------- Each moment
  step(dt: number): void { let n = Math.max(1, Math.ceil(dt / 0.02)); const q = dt / n; while (n-- && this.winner < 0) this.tick(q); }
  private tick(dt: number): void {
    this.t += dt; this.time += dt; const B = this.ball; if (B.lastT > 0) B.lastT -= dt;
    if (this.phase === 'set' && this.t > 0.9) { this.phase = 'play'; this.ev('play'); }
    for (let i = 0; i < this.men.length; i++) this.man(i, dt);
    this.apartAll(); this.fly(dt); if (this.phase === 'in') this.fetch();
    const h = this.holder; if (h >= 0) { const m = this.men[h]; B.x = m.x + m.fx * 0.42; B.y = m.y + m.fy * 0.42; B.h = 1 + m.h; m.hold += dt; }
  }
  private man(i: number, dt: number): void {
    const m = this.men[i]; m.t += dt; for (const k of ['stun', 'cool', 'jumpCd', 'crossCd', 'crossT', 'call', 'spotT'] as const) if (m[k] > 0) m[k] -= dt;
    const going = m.fast && hyp(m.vx, m.vy) > 1.5; if (!m.fire) m.turbo = clamp(m.turbo + (going ? -0.3 : 0.2) * dt, 0, 1); else m.turbo = 1; if (m.turbo <= 0.01) m.fast = false;
    if ((m.act === 'pass' && m.t > 0.28) || (m.act === 'reach' && m.t > 0.34) || (m.act === 'shove' && m.t > 0.34) || (m.act === 'up' && m.t > 0.15 && m.h <= 0.02) || (m.act === 'fall' && m.stun <= 0)) { m.act = 'run'; m.t = 0; }
    if (m.act === 'dunk') { const f = HoopSim.flight(m); m.vx = (f.x - m.x) / dt; m.vy = (f.y - m.y) / dt; m.x = f.x; m.y = f.y; m.h = f.h; if (m.t >= m.oT) { m.vx *= 0.1; m.vy *= 0.1; this.release(i); } return; }
    if (m.who !== 'bot') return; // (their own feet, and their own thumbs)
    if (m.h > 0 || m.vh > 0) { m.h += m.vh * dt; m.vh -= HOP * dt; if (m.h <= 0) { m.h = 0; m.vh = 0; } }
    if (m.act === 'shot') { const was = m.t - dt; if (was < GATHER && m.t >= GATHER) m.vh = 3.8 + m.k.jump; m.vx *= 1 - dt * 5; m.vy *= 1 - dt * 5; if (m.t > 0.52) this.release(i); }
    else if (m.act === 'fall') { m.vx *= 1 - dt * 5; m.vy *= 1 - dt * 5; }
    else {
      if ((m.think -= dt) <= 0) { m.think = 0.12 + this.rnd() * 0.08; this.brain(i); }
      const pace = (4.5 + 1.1 * m.k.pace) * (this.holder === i ? 0.96 : 1) * (m.fast && m.turbo > 0.02 ? 1.36 : 1), dx = m.gx - m.x, dy = m.gy - m.y, d = hyp(dx, dy); let wx = 0, wy = 0; if (d > 0.12 && m.stun <= 0) { const v = Math.min(pace, d * 4.5); wx = (dx / d) * v; wy = (dy / d) * v; }
      if (m.crossT > 0) { const s = this.aside(i); wx = s.x * 7.5; wy = s.y * 7.5; } const k = Math.min(1, dt * (m.crossT > 0 ? 16 : m.h > 0 ? 1.5 : 7.5)); m.vx += (wx - m.vx) * k; m.vy += (wy - m.vy) * k;
    }
    m.x = clamp(m.x + m.vx * dt, -HX + 0.3, HX - 0.3); m.y = clamp(m.y + m.vy * dt, -HY + 0.3, HY - 0.3); if (m.act === 'fall') return;
    // which way they're looking: where they're going with it, at the basket to throw, and at the ball when it isn't theirs
    let lx = m.vx, ly = m.vy; if (this.holder === i && (hyp(lx, ly) < 0.7 || m.act === 'shot')) { const R = this.toRim(i); lx = R.x; ly = R.y; } else if (this.holder !== i && hyp(lx, ly) < 3.4) { lx = this.ball.x - m.x; ly = this.ball.y - m.y; } const L = hyp(lx, ly); if (L > 0.1) { const k = Math.min(1, dt * 10); m.fx += (lx / L - m.fx) * k; m.fy += (ly / L - m.fy) * k; const n = hyp(m.fx, m.fy) || 1; m.fx /= n; m.fy /= n; }
  }
  /** Nobody stands in the same place as anybody else. People are told how far they've been moved (px, py). */
  private apartAll(): void { const M = this.men; for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) { const p = M[i], q = M[j], x = p.x - q.x, y = p.y - q.y, r = hyp(x, y); if (r > 0.72 || Math.abs(p.h - q.h) > 1 || p.act === 'dunk' || q.act === 'dunk') continue; const k = (0.72 - r) / 2, a = r > 0.01 ? x / r : 1, b = r > 0.01 ? y / r : 0; for (const [m, s] of [[p, 1], [q, -1]] as const) if (m.who === 'bot') { m.x += a * k * s; m.y += b * k * s; } else { m.px += a * k * s; m.py += b * k * s; } } }

  // ---------------------------------------------------------------- The ball
  private loose(x: number, y: number, h: number, vx: number, vy: number, vh: number): void { const B = this.ball; B.st = 'loose'; B.x = x; B.y = y; B.h = h; B.vx = vx; B.vy = vy; B.vh = vh; B.t = 0; }
  private fly(dt: number): void {
    const B = this.ball; if (B.st === 'held' || B.st === 'in') return; B.t += dt; B.x += B.vx * dt; B.y += B.vy * dt; B.h += B.vh * dt - (G / 2) * dt * dt; B.vh -= G * dt;
    if (B.st === 'shot') {
      if (B.t < B.T) return; if (B.good) { this.scored(); return; }
      const rx = rimX(B.end), ox = B.x - rx, r = Math.max(0.1, hyp(ox, B.y)), k = 1.2 + this.rnd() * 2.6; this.ev('rim', B.by); this.loose(rx + (ox / r) * 0.5, (B.y / r) * 0.5, RIM_H + 0.12, (ox / r) * k - Math.sign(rx) * 0.9, (B.y / r) * k, 1.6 + this.rnd() * 2.2); B.last = B.by; B.lastT = 0.2; B.rim = true; return;
    }
    if (B.st === 'pass') {
      if (this.phase === 'play' && B.by >= 0) for (let e = 0; e < this.men.length; e++) { const E = this.men[e]; if (E.side === this.men[B.by].side || E.stun > 0 || B.t < 0.07 || B.tried & (1 << e)) continue; if (hyp(E.x - B.x, E.y - B.y) < (E.who === 'bot' ? 0.6 : 0.9) && B.h < 2.2 + E.h) { B.tried |= 1 << e; if (this.rnd() < (E.who === 'bot' ? 0.14 + 0.3 * E.k.hands : 0.8)) { this.take(e, 'steal'); this.tally[e].steals++; return; } } }
      if (B.t >= B.T) { const q = this.men[B.to]; if (q && hyp(q.x - B.x, q.y - B.y) < 1.9 && q.act !== 'fall') this.caught(B.to); else { if (this.phase === 'in') this.phase = 'play'; B.st = 'loose'; B.last = Math.max(0, B.to); B.lastT = 0; } } return;
    }
    if (B.h < 0.17) { B.h = 0.17; if (B.vh < -0.9) { this.ev('bounce', -1, Math.min(1, -B.vh / 7)); B.vh *= -0.66; B.vx *= 0.82; B.vy *= 0.82; } else { B.vh = 0; B.vx *= 1 - dt * 1.4; B.vy *= 1 - dt * 1.4; } }
    if (Math.abs(B.x) > HX - 0.1) { B.x = Math.sign(B.x) * (HX - 0.1); B.vx *= -0.7; } if (Math.abs(B.y) > HY - 0.15) { B.y = Math.sign(B.y) * (HY - 0.15); B.vy *= -0.7; }
    if (this.phase !== 'play') return; let who = -1, near = 9; for (let i = 0; i < this.men.length; i++) { const m = this.men[i]; if (m.stun > 0 || m.act === 'fall' || (B.lastT > 0 && i === B.last)) continue; const r = hyp(m.x - B.x, m.y - B.y); if (r < (m.who === 'bot' ? 0.74 : 1.02) && B.h < 2.05 + m.k.tall * 0.3 + m.h && r < near) { near = r; who = i; } }
    if (who >= 0) this.take(who, B.rim ? 'rebound' : 'catch');
  }
  private take(i: number, how: 'steal' | 'rebound' | 'catch'): void { const m = this.men[i]; this.give(i); if (m.act === 'up' || m.act === 'reach') m.act = 'run'; this.ev(how, i); }
  private caught(i: number): void {
    const from = this.ball.by, m = this.men[i]; this.give(i); if (this.phase === 'in') this.phase = 'play'; this.ev('catch', i);
    // thrown to somebody who's already on their way up
    if (from >= 0 && this.dist(i) < 3.6 + (m.k.jump > 0.6 ? 0.8 : 0) && m.k.jump >= 0.3 && this.dist(i) > 0.8 && (m.who === 'bot' ? this.men[from].who !== 'bot' && this.room(i) > 0.9 : m.act === 'up')) { this.leap(i); m.style = 1 + (m.style % 3); this.ev('oop', i, from); }
  }
  private scored(): void {
    const B = this.ball, M = this.men[B.by], s = M.side, T = this.tally[B.by]; this.score[s] += B.pts; T.ins++; T.pts += B.pts; if (B.pts > 2) T.threes++; if (B.dunk) T.dunks++; B.st = 'in'; B.x = rimX(s); B.y = 0; B.h = RIM_H - 0.3; this.next = (1 - s) as 0 | 1; this.phase = 'in'; this.t = 0; this.ev('score', B.by, B.pts, B.dunk);
    // three on the trot
    this.men.forEach((m, i) => { if (m.side !== s) { if (m.fire) this.ev('out', i); m.fire = 0; m.run = 0; } else if (i !== B.by && !m.fire) m.run = 0; }); M.run++; if (M.fire) { if (++M.fire > 5) { M.fire = 0; M.run = 0; this.ev('out', B.by); } } else if (M.run === 2) this.ev('warm', B.by); else if (M.run >= 3) { M.fire = 1; M.turbo = 1; this.ev('fire', B.by); }
    // thrown to whoever's nearest of them that's just been scored on
    const A = this.team(this.next).sort((p, q) => hyp(this.men[p].x - B.x, this.men[p].y) - hyp(this.men[q].x - B.x, this.men[q].y)); this.topMan = A[0]; if (this.score[s] >= this.to) { this.winner = s; this.phase = 'over'; this.ev('over', s); }
  }
  private fetch(): void {
    const B = this.ball; if (this.hole && this.t > 0.08 && B.h > 0.17 && B.st === 'in') { B.h = Math.max(0.17, B.h - (this.t - 0.05) * 0.14); if (B.h <= 0.17) this.ev('drop'); }
    if (this.t > (this.hole ? 0.75 : 0.95) && B.st === 'in') { const q = this.men[this.topMan], T = 0.5 + Math.min(0.4, hyp(q.x - B.x, q.y) * 0.05); this.fling(B.x, this.hole ? 0 : 0.5, this.hole ? 0.6 : RIM_H + 0.5, clamp(q.x + q.vx * T * 0.6, -HX + 1, HX - 1), clamp(q.y + q.vy * T * 0.6, -HY + 1, HY - 1), T, -1, this.topMan); this.ev('throw', this.topMan); }
  }

  // ---------------------------------------------------------------- What goes on in a bot's head
  room(i: number): number { let r = 6; for (let e = 0; e < this.men.length; e++) if (this.men[e].side !== this.men[i].side && this.men[e].act !== 'fall') r = Math.min(r, this.apart(i, e)); return r; }
  private lane(i: number, j: number): boolean { const p = this.men[i], q = this.men[j], x = q.x - p.x, y = q.y - p.y, L = Math.max(0.1, x * x + y * y); for (const e of this.men) { if (e.side === p.side) continue; const t = ((e.x - p.x) * x + (e.y - p.y) * y) / L; if (t > 0.08 && t < 0.95 && hyp(p.x + x * t - e.x, p.y + y * t - e.y) < 0.95) return false; } return true; }
  private worth(i: number): number { const d = this.dist(i); return Math.min(0.96, chance(this.men[i].k, d) * (this.men[i].fire ? 1.3 : 1)) * (1 - 0.55 * this.crowd(i)) * (d > LINE ? 1.5 : 1); }
  private brain(i: number): void {
    const m = this.men[i], B = this.ball, go = (x: number, y: number, fast = false) => { m.gx = clamp(x, -HX + 0.5, HX - 0.5); m.gy = clamp(y, -HY + 0.5, HY - 0.5); m.fast = (fast && m.turbo > (m.fast ? 0.03 : 0.35)) || (!!m.fire && fast); }, mine = rimX(m.side), s = Math.sign(mine);
    if (this.phase === 'set') { if (this.att !== m.side) this.guard(i, go); return; }
    if (this.phase === 'in') { if (this.next !== m.side) this.guard(i, go); else if (i === this.topMan) go(-s * 8.5, m.y * 0.6); else this.offBall(i, go); return; }
    if (this.holder === i) { this.carry(i, go); return; }
    if (B.st === 'loose' || B.st === 'shot') {
      const rank = this.team(m.side).filter((j) => j !== i && hyp(this.men[j].x - B.x, this.men[j].y - B.y) < hyp(m.x - B.x, m.y - B.y)).length;
      if (B.st === 'loose' && rank < 1) { go(B.x + B.vx * 0.35, B.y + B.vy * 0.35, true); if (B.h > 1.9 && B.h < 3.5 && B.vh < 1.5 && hyp(m.x - B.x, m.y - B.y) < 1.2 && this.rnd() < 0.5 + 0.4 * m.k.jump) this.up(i); return; }
      if (B.st === 'shot' && (rank < 1 || this.men[B.by].side !== m.side)) { const r = rimX(B.end); go(r - Math.sign(r) * 1.3, (m.y > 0 ? 1 : -1) * 0.9); return; }
    }
    if (this.att === m.side) this.offBall(i, go); else this.guard(i, go);
  }
  private carry(i: number, go: (x: number, y: number, fast?: boolean) => void): void {
    const m = this.men[i], R = this.toRim(i), d = R.d, mates = this.team(m.side).filter((j) => j !== i), rx = rimX(m.side), s = Math.sign(rx), mine = this.worth(i), tired = Math.min(1, m.hold / 6), far = d > LINE, want = far ? 0.5 - 0.16 * tired : 0.72 - 0.34 * tired;
    for (const j of mates) { const M = this.men[j], on = (M.x - m.x) * s; if (M.call > 0 && m.hold > 0.2 && (this.lane(i, j) || this.rnd() < 0.2)) { this.throwTo(i, j); return; } if (m.hold > 0.4 && this.lane(i, j) && this.room(j) > 1.5 && ((this.dist(j) < 9 && this.worth(j) + (M.who === 'bot' ? 0 : 0.12) > mine + 0.12 && this.rnd() < 0.28) || (on > 5 && this.rnd() < 0.3))) { this.throwTo(i, j); return; } }
    if (d < this.reachOf(i) && hyp(m.vx, m.vy) > 2.4 && this.crowd(i) < 0.4 && this.rnd() < 0.1 + 0.32 * m.k.jump && this.shoot(i)) return;
    if ((d < 1.5 && this.rnd() < 0.7) || (d < 10.5 && mine > want && !(d < LINE && d > LINE - 1.2) && this.rnd() < (far ? 0.12 + 0.34 * m.k.far + (m.fire ? 0.3 : 0) : 0.34)) || (m.hold > 9 && d < 9 && this.rnd() < 0.3)) { if (this.shoot(i)) return; }
    // round whoever's in front, on the side there's more of
    let gx = rx - s * 0.3, gy = m.y * (d > 9 ? 0.75 : 0), clearRun = true; for (const e of this.men) { if (e.side === m.side || e.act === 'fall') continue; const ex = e.x - m.x, ey = e.y - m.y, r = hyp(ex, ey), f = (ex * R.x + ey * R.y) / Math.max(0.1, r); if (f > 0.5 && r < 4) clearRun = false; if (r < 2 && f > 0.35) { if (r < 1.5 && m.crossCd <= 0 && m.stun <= 0 && this.rnd() < 0.03 + 0.13 * m.k.hands) { this.cross(i); return; } if (m.will === 0 || this.rnd() < 0.05) m.will = ex * -R.y + ey * R.x > 0 ? -1 : 1; if (Math.abs(m.y) > 5.6) m.will = (m.y > 0 ? -1 : 1) * s; gx = m.x + R.x * 1.0 - R.y * m.will * 1.8; gy = m.y + R.y * 1.0 + R.x * m.will * 1.8; break; } }
    if (far && d < 8.6 && m.k.far > 0.4 && m.hold < 2.4 && m.k.far > this.rnd() * 1.2) go(m.x, m.y); else go(gx, gy, clearRun || d > 11 || (d < 6.5 && this.rnd() < 0.5));
  }
  private offBall(i: number, go: (x: number, y: number, fast?: boolean) => void): void {
    const m = this.men[i], rx = rimX(m.side), s = Math.sign(rx), behind = (rx - m.x) * s > 11; if (m.spotT > 0) { if (behind) m.fast = m.turbo > 0.3; return; } m.spotT = 1.3 + this.rnd() * 1.8; let best = SPOTS[0], v0 = -99;
    for (const q of SPOTS) { const x = rx - s * q[0], y = q[1]; let v = this.rnd() * 3 + (hyp(q[0], q[1]) > LINE ? m.k.far * 2.4 : (1 - m.k.far) * 1.4); for (let j = 0; j < this.men.length; j++) { if (j === i) continue; const o = this.men[j], own = o.side === m.side; v -= Math.max(0, 3.6 - hyp(x - (own && o.who === 'bot' && this.holder !== j ? o.gx : o.x), y - (own && o.who === 'bot' && this.holder !== j ? o.gy : o.y))) * (own ? 1.7 : 0.5); } if (v > v0) { v0 = v; best = q; } } go(rx - s * best[0] + this.rnd() * 0.8 - 0.4, best[1] + this.rnd() * 0.8 - 0.4, behind);
  }
  private guard(i: number, go: (x: number, y: number, fast?: boolean) => void): void {
    const m = this.men[i], q = this.men[m.mark]; if (!q) return; const on = this.holder === m.mark, rx = rimX(q.side), ox = rx - q.x, oy = -q.y, d = Math.max(0.4, hyp(ox, oy)), gap = on ? Math.min(d * 0.6, d > 9 ? 2.2 : q.k.far > 0.7 && d > LINE - 1 ? 0.95 : 1.2) : Math.min(d * 0.5, 2), lead = on ? 0.14 + 0.1 * m.k.pace : 0.1; let x = q.x + q.vx * lead + (ox / d) * gap, y = q.y + q.vy * lead + (oy / d) * gap;
    const h = this.holder, s = Math.sign(rx);
    // (a bit towards the ball, if it isn't yours that's got it; and all the way, if nobody else is going to)
    if (!on && h >= 0) { const H = this.men[h]; x += (H.x - x) * 0.14; y += (H.y - y) * 0.14; if (this.dist(h) < 5 && this.room(h) > 1.8 && hyp(H.x - m.x, H.y - m.y) < 4.5) { x = (H.x + rx) / 2; y = H.y * 0.5; } }
    const late = (q.x - m.x) * s > 0.5; go(x, y, late || hyp(x - m.x, y - m.y) > 4.5); if (this.phase !== 'play') return;
    if (h >= 0 && this.men[h].side !== m.side) { const H = this.men[h], r = this.apart(i, h); if ((H.act === 'shot' && H.t > 0.1 && H.t < 0.42 && r < 2) || (H.act === 'dunk' && H.t > H.oT - 0.42 && hyp(rx - m.x, m.y) < 2)) { if (this.rnd() < 0.3 + 0.4 * m.k.jump) this.up(i); } else if (r < 1.25 && m.cool <= 0 && H.act !== 'dunk') { const z = this.rnd(); if (z < 0.03 + 0.055 * m.k.hands) this.reach(i); else if (z > 0.985 - 0.012 * m.k.tall) this.shove(i); } }
  }
}
