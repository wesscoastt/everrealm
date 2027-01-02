import * as THREE from 'three';
import type { Sfx } from '../systems/Audio';
import type { Particles } from '../systems/Particles';
import { MB } from '../world/betterLand';
import { HOLES, inEstate, lieAt, type Hole, type Lie } from '../world/oldMoneyPlan';
import { isLeaves, isSolid } from '../world/blocks';
import type { VoxelWorld } from '../world/VoxelWorld';

// GOLF at Old Money (docs/MUCH_BETTER.md; the course is world/oldMoneyPlan.ts): five holes, par seventeen.
//
// Look where you want it to go. Hold to swing back, let go to hit it. The little flag on the swing is how hard it wants for the hole, if it
// wasn't for the wind, and what you're stood in. Then walk after it, or drive, or have it that you've strolled there. Everybody plays their own
// ball, so a group can go round together, and each hears how the others got on.

export interface GolfHost {
  scene: THREE.Scene; voxels: VoxelWorld; particles: Particles; ui: HTMLElement;
  player(): THREE.Vector3; yaw(): number; away(): boolean; busy(): boolean; riding(): boolean; dismount(): void;
  /** Stand here, facing so; and look this way from behind. */
  stand(x: number, z: number, faceYaw: number): void; look(yaw: number, pitch?: number): void; stroll(x: number, z: number, lookYaw: number): void;
  /** How the swing looks: under nothing going back, over it going through; null puts the club away. */
  swing(s: number | null): void;
  now(): number; flag(k: string): unknown; setFlag(k: string, v: unknown): void; marks(n: number): void; xp(n: number): void; persist(): void;
  system(t: string): void; banner(title: string, sub: string, small?: boolean): void; sfx(n: Sfx, v?: number): void; playFrom(n: Sfx, x: number, y: number, z: number, v: number, big: number): void;
  say(pos: THREE.Vector3, h: number, text: string): void; tell(data: { k: 'golf'; say: string }): void; name(): string;
  feat(id: string): void;
}
interface Club { id: string; name: string; /** As far as it'll carry, in blocks, hit flat out off good grass. */ far: number; loft: number; says: string }
export const CLUBS: Club[] = [
  { id: 'driver', name: 'The Big One', far: 68, loft: 0.52, says: 'For a long way' },
  { id: 'iron', name: 'The Middle One', far: 44, loft: 0.74, says: 'For nearly a long way' },
  { id: 'wedge', name: 'The Spoon', far: 24, loft: 1.02, says: 'For up, and out of sand' },
  { id: 'putter', name: 'The Polite One', far: 22, loft: 0, says: 'For rolling it' },
];
const G = 13, R = 0.11, PI = Math.PI;
/** How a ball comes off each kind of ground: how high it bounces, what it keeps going forward, and how soon it stops. */
const GROUND: Record<Lie, { up: number; on: number; drag: number; hit: number; says: string }> = {
  tee: { up: 0.34, on: 0.7, drag: 4.4, hit: 1, says: 'On the tee' }, fairway: { up: 0.36, on: 0.72, drag: 4.2, hit: 1, says: 'On the mown bit' }, green: { up: 0.24, on: 0.6, drag: 2.3, hit: 1, says: 'On the green' },
  rough: { up: 0.2, on: 0.46, drag: 11, hit: 0.78, says: 'In the long grass' }, sand: { up: 0, on: 0.1, drag: 30, hit: 0.5, says: 'In the sand' }, water: { up: 0, on: 0, drag: 30, hit: 0.5, says: 'In the water' }, road: { up: 0.62, on: 0.86, drag: 2, hit: 0.94, says: 'In the road' },
};
type Phase = 'off' | 'walk' | 'aim' | 'back' | 'hit' | 'fly' | 'rest' | 'card';
const SAID = (d: number, n: number): [string, string] => n === 1 ? ['In one', 'People are pointing'] : d <= -2 ? ['Two under', 'It’s called an eagle. Nobody’s seen one'] : d === -1 ? ['One under', 'It’s called a birdie. It doesn’t mean anything'] : d === 0 ? ['As many as it’s meant to take', 'That’s par. It’s good, here'] : d === 1 ? ['One over', 'They call it a bogey. You don’t have to'] : d === 2 ? ['Two over', 'It’s the wind'] : ['It’s in', 'Nobody was counting. They were'];
const QUIPS = ['Ooh.', 'It’s a nice day for it.', 'FORE! Is it four? It’s more than four.', 'I thought you were going to hit it.', 'That’s gone in somebody’s soup.', 'I’d have used the other one.', 'Is that good? I never know.'];

export class Golf {
  private phase: Phase = 'off'; private hole = 0; private strokes = 0; private card: number[] = [];
  private ball: THREE.Mesh | null = null; private pos = new THREE.Vector3(); private vel = new THREE.Vector3(); private from = new THREE.Vector3(); private dry = new THREE.Vector3(); private air = false; private spin = 0;
  private trail: THREE.Line | null = null; private trailAt: THREE.Vector3[] = []; private mark: THREE.Group | null = null;
  private club = 0; private power = 0; private t = 0; private aim = 0; private el: HTMLElement | null = null; private shown = ''; private holding = false; private stickWas = 0; private rolled = 0; private seen = 99;

  constructor(private readonly h: GolfHost) {}

  /** You're stood over the ball: your feet stay put. */
  get playing(): boolean { return this.phase === 'aim' || this.phase === 'back' || this.phase === 'hit' || this.phase === 'fly' || this.phase === 'rest'; }
  get running(): boolean { return this.phase !== 'off'; }
  /** What the camera's following, if it isn't you. */
  get eye(): THREE.Vector3 | null { return (this.phase === 'fly' || this.phase === 'rest') && this.ball ? this.pos : null; }
  private get H(): Hole { return HOLES[this.hole]; }
  private at(p: readonly [number, number]): { x: number; z: number } { return { x: MB.x + p[0] + 0.5, z: MB.z + p[1] + 0.5 }; }
  private toCup(p: THREE.Vector3 = this.pos): number { const c = this.at(this.H.cup); return Math.hypot(c.x - p.x, c.z - p.z); }
  private lie(p: THREE.Vector3 = this.pos): Lie { return lieAt(p.x - MB.x, p.z - MB.z); }
  private gy(x: number, y: number, z: number): number { return this.h.voxels.groundBelow(x, y, z); }
  /** The wind: the same for everybody, and a different one every ten minutes. */
  private wind(): { x: number; z: number; v: number; a: number } { const k = Math.floor(this.h.now() / 600000) * 7 + this.hole * 3, r = (n: number) => { const s = Math.sin(k * 12.9898 + n * 78.233) * 43758.5453; return s - Math.floor(s); }, a = r(1) * PI * 2, v = r(2) * 1.5; return { x: Math.sin(a) * v, z: Math.cos(a) * v, v, a }; }

  // ---------------------------------------------------------------- Getting going, and packing up
  candidates(p: THREE.Vector3): { label: string; sub?: string; pos: THREE.Vector3; use: () => void; far?: number }[] {
    if (this.h.away() || !inEstate(p.x, p.z) || this.playing) return []; const out: { label: string; sub?: string; pos: THREE.Vector3; use: () => void; far?: number }[] = [];
    HOLES.forEach((q, i) => { const t = this.at(q.tee); if (Math.hypot(t.x - p.x, t.z - p.z) > 3.6) return; const pos = new THREE.Vector3(t.x, MB.y + 1, t.z);
      if (this.phase === 'off') out.push({ label: i ? `Play the ${ORD[i]} on its own` : 'Play a round', sub: i ? `${q.name}, par ${q.par}` : 'five holes, par seventeen; they lend you the clubs', pos, use: () => this.begin(i) });
      else if (this.phase === 'walk' && i === this.hole && !this.strokes) out.push({ label: 'Tee off', sub: `${q.name}, par ${q.par}`, pos, use: () => this.tee() }); });
    if (this.phase === 'walk' && this.strokes) { const d = Math.hypot(this.pos.x - p.x, this.pos.z - p.z); if (d < 3) out.push({ label: 'Play your ball', sub: `shot ${this.strokes + 1}`, pos: this.pos.clone().setY(this.pos.y + 0.6), use: () => this.address() }); else out.push({ label: 'Stroll on to your ball', sub: `${Math.round(d)} paces`, pos: p.clone().setY(p.y + 1.4), use: () => this.strollTo(this.pos.x, this.pos.z), far: 3.4 }); }
    else if (this.phase === 'walk') { const t = this.at(this.H.tee), d = Math.hypot(t.x - p.x, t.z - p.z); if (d > 3.6) out.push({ label: `Stroll on to the ${ORD[this.hole]} tee`, sub: `${Math.round(d)} paces`, pos: p.clone().setY(p.y + 1.4), use: () => this.strollTo(t.x, t.z), far: 3.4 }); }
    return out;
  }
  private solo = false;
  private begin(i: number): void { this.hole = i; this.solo = i > 0; this.card = []; this.strokes = 0; this.phase = 'walk'; this.tee(); if (!this.h.flag('golfTold')) { this.h.setFlag('golfTold', 1); this.h.system(document.body.classList.contains('touch') ? 'Look where you want it to go. Hold the red button to swing back, and let go to hit it.' : 'Look where you want it to go. Hold Space to swing back, and let go to hit it. Up and down change the club.'); } }
  private strollTo(x: number, z: number): void { const c = this.at(this.H.cup), yaw = Math.atan2(c.x - x, c.z - z); this.h.stroll(x - Math.sin(yaw) * 1.6, z - Math.cos(yaw) * 1.6, yaw); }
  private tee(): void { const t = this.at(this.H.tee); this.pos.set(t.x, this.gy(t.x, MB.y + 4, t.z) + R, t.z); this.vel.set(0, 0, 0); this.strokes = 0; this.show(); this.address(); this.h.banner(`${this.H.n}. ${this.H.name}`, `Par ${this.H.par}. ${this.H.says}`, true); }
  private show(): void {
    if (!this.ball) { this.ball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: new THREE.Color('#5a5a56') })); this.ball.castShadow = true; this.h.scene.add(this.ball); }
    if (!this.trail) { this.trail = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(180 * 3), 3)), new THREE.LineBasicMaterial({ color: '#fff6d8', transparent: true, opacity: 0.55 })); this.trail.frustumCulled = false; this.h.scene.add(this.trail); } this.trailAt = []; this.trail.visible = false;
    this.ball.position.copy(this.pos);
  }
  private marker(): THREE.Group {
    if (this.mark) return this.mark; const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#fff2b0', transparent: true, opacity: 0.8, depthWrite: false }); for (let i = 1; i <= 9; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.1, 10), m); d.rotation.x = -PI / 2; g.add(d); } const r = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.35, 30), m); r.rotation.x = -PI / 2; g.add(r); this.h.scene.add(g); return (this.mark = g);
  }
  /** Step up to it. The club's chosen for you; you can change it. */
  private address(): void {
    if (this.h.riding()) this.h.dismount(); const d = this.toCup(), lie = this.lie(); this.club = lie === 'green' ? 3 : lie === 'sand' ? 2 : d > 50 ? 0 : d > 25 ? 1 : d < 9 && lie === 'fairway' ? 3 : 2;
    const c = this.at(this.H.cup), n = this.H.via[0], q = n && !this.strokes ? this.at(n) : c; this.aim = Math.atan2(q.x - this.pos.x, q.z - this.pos.z); this.h.look(this.aim, d > 22 ? 0.3 : 0.5); this.phase = 'aim'; this.power = 0; this.t = 0; this.holding = false; this.show(); this.face();
  }
  /** Leave the ball where it is and wander off. */
  private stepBack(): void { if (this.phase !== 'aim' && this.phase !== 'back') return; this.phase = 'walk'; this.h.swing(null); this.hideAim(); this.face(); }
  /** That's enough of that. */
  quit(quiet = false): void {
    if (this.phase === 'off') return; this.phase = 'off'; this.h.swing(null); this.hideAim(); this.ball?.removeFromParent(); this.ball = null; this.trail?.removeFromParent(); this.trail?.geometry.dispose(); this.trail = null; this.mark?.removeFromParent(); this.mark = null; this.el?.remove(); this.el = null; this.shown = ''; document.body.classList.remove('golfing'); if (!quiet) this.h.system('You hand the clubs back. They count them.');
  }
  private hideAim(): void { if (this.mark) this.mark.visible = false; }

  // ---------------------------------------------------------------- Each frame
  /** Keys first, before anything else has them. */
  keys(I: { pressedOnce(c: string): boolean; held(c: string): boolean; moveY: number }): void {
    if (!this.running) return;
    if (this.phase === 'card') { if (['Space', 'KeyE', 'Enter', 'Escape', 'Digit4'].some((k) => I.pressedOnce(k))) this.quit(true); return; }
    if (!this.playing) return; for (const k of ['KeyQ', 'KeyC', 'Digit1', 'Digit2', 'Digit3', 'Digit5', 'KeyR']) I.pressedOnce(k);
    if (I.pressedOnce('KeyX') || I.pressedOnce('Escape') || I.pressedOnce('Digit4')) { if (this.phase === 'back') { this.phase = 'aim'; this.power = 0; this.h.swing(0); } else this.stepBack(); return; }
    if (this.phase === 'rest') { if (I.pressedOnce('Space') || I.pressedOnce('KeyE')) this.t = 9; return; }
    const up = ['KeyW', 'ArrowUp', 'KeyF', 'KeyL', 'ArrowLeft'].some((k) => I.pressedOnce(k)) || (I.moveY < -0.6 && this.stickWas >= -0.6), down = ['KeyS', 'ArrowDown', 'KeyG', 'KeyH', 'ArrowRight'].some((k) => I.pressedOnce(k)) || (I.moveY > 0.6 && this.stickWas <= 0.6); this.stickWas = I.moveY;
    if (this.phase === 'aim' && (up || down)) this.pick(up ? -1 : 1);
    const go = I.pressedOnce('Space') || I.pressedOnce('KeyE'), held = I.held('Space') || I.held('KeyE') || this.holding; if (this.phase === 'aim' && (go || this.holding)) { this.phase = 'back'; this.t = 0; this.power = 0; } else if (this.phase === 'back' && !held && this.t > 0.12) this.hit();
  }
  private pick(d: number): void { this.club = (this.club + d + CLUBS.length) % CLUBS.length; this.h.sfx('click', 0.5); this.face(); }

  update(dt: number): void {
    if (this.phase === 'off') return; const p = this.h.player(); if (this.h.away() || !inEstate(p.x, p.z) && Math.hypot(p.x - this.pos.x, p.z - this.pos.z) > 130) { this.quit(); return; }
    this.t += dt;
    if (this.phase === 'aim' || this.phase === 'back') {
      if (this.phase === 'aim') this.aim = this.h.yaw(); else { const c = (this.t % 2.5) / 2.5; this.power = c < 0.5 ? c * 2 : 2 - c * 2; if (this.t > 7.4) { this.phase = 'aim'; this.power = 0; } }
      // stood beside it, on the near side, looking down at it
      const s = Math.sin(this.aim), c = Math.cos(this.aim), x = this.pos.x + c * 0.95 - s * 0.1, z = this.pos.z - s * 0.95 - c * 0.1; this.h.stand(x, z, Math.atan2(this.pos.x - x, this.pos.z - z)); this.h.swing(this.phase === 'back' ? -this.power : Math.sin(this.t * 1.6) * 0.03); this.line();
    } else if (this.phase === 'hit') { this.h.swing(Math.min(1, this.t / 0.16)); if (this.t > 0.07 && !this.launched) this.launch(); if (this.t > 0.16) { this.phase = 'fly'; } } else if (this.phase === 'fly') { this.h.swing(1); }
    if (this.launched && (this.phase === 'fly' || this.phase === 'hit')) { let n = Math.min(12, Math.ceil(dt / 0.008)); const q = dt / n; while (n-- && this.launched) this.step(q); this.draw(); }
    if (this.phase === 'rest' && this.t > 1.5) { this.h.swing(null); this.next(); }
    this.face();
  }
  /** Where it's pointing, and about where it'd come down if you gave it everything. */
  private line(): void {
    const g = this.marker(), C = CLUBS[this.club], k = GROUND[this.lie()].hit, far = C.far * (this.lie() === 'sand' && C.id === 'wedge' ? 0.85 : k) * (this.phase === 'back' ? Math.max(0.04, this.power) : 1), s = Math.sin(this.aim), c = Math.cos(this.aim); g.visible = true;
    g.children.forEach((o, i) => { const d = i < 9 ? far * (i + 1) / 10 : far, x = this.pos.x + s * d, z = this.pos.z + c * d; o.position.set(x, this.gy(x, this.pos.y + 12, z) + 0.05, z); if (i === 9) o.scale.setScalar(C.id === 'putter' ? 0.3 : 1 + far / 90); });
  }

  private launched = false; private wasHit = 0;
  private hit(): void { this.phase = 'hit'; this.t = 0; this.launched = false; this.wasHit = this.power; this.hideAim(); }
  private launch(): void {
    const C = CLUBS[this.club], lie = this.lie(), p = Math.max(0.03, this.wasHit), k = lie === 'sand' && C.id === 'wedge' ? 0.85 : GROUND[lie].hit, far = C.far * p * k, over = p > 0.97 ? (Math.random() - 0.5) * 0.36 : (Math.random() - 0.5) * 0.02 * (lie === 'rough' ? 3 : 1), a = this.aim + over * 0.4;
    this.from.copy(this.pos); this.dry.copy(this.pos); this.strokes++; this.launched = true; this.rolled = 0; this.seen = this.toCup(); this.spin = over;
    if (C.id === 'putter') { const v = Math.sqrt(2 * GROUND[lie === 'green' ? 'green' : lie].drag * far); this.vel.set(Math.sin(a) * v, 0, Math.cos(a) * v); this.air = false; this.h.sfx('click', 0.7); }
    else { const v = Math.sqrt(far * G / Math.sin(2 * C.loft)); this.vel.set(Math.sin(a) * v * Math.cos(C.loft), v * Math.sin(C.loft), Math.cos(a) * v * Math.cos(C.loft)); this.air = true; this.pos.y += 0.03; this.h.sfx('whoosh' as Sfx, 0.5); this.h.playFrom('chop' as Sfx, this.pos.x, this.pos.y, this.pos.z, 0.5, 0.7); if (lie === 'sand' || lie === 'rough') this.h.particles.burst(this.pos.clone(), lie === 'sand' ? '#ecd8a0' : '#6aa048', 12); }
    if (p > 0.97 && C.id !== 'putter') this.h.system('Too hard. It’s gone where it likes.');
  }
  private block(x: number, y: number, z: number): boolean { const b = this.h.voxels.get(Math.floor(x), Math.floor(y), Math.floor(z)); return isSolid(b) && !isLeaves(b); }
  private step(dt: number): void {
    const P = this.pos, V = this.vel, c = this.at(this.H.cup), dc = Math.hypot(P.x - c.x, P.z - c.z);
    if (this.air) {
      const w = this.wind(); V.y -= G * dt; V.x += (w.x + Math.cos(this.aim) * this.spin * 5) * dt; V.z += (w.z - Math.sin(this.aim) * this.spin * 5) * dt;
      const nx = P.x + V.x * dt, nz = P.z + V.z * dt; if (this.block(nx, P.y, P.z)) { V.x *= -0.42; this.knock(); } else P.x = nx; if (this.block(P.x, P.y, nz)) { V.z *= -0.42; this.knock(); } else P.z = nz;
      const ny = P.y + V.y * dt; if (V.y > 0 && this.block(P.x, ny + R, P.z)) { V.y *= -0.3; return; }
      // the pin: it has been known
      if (dc < 0.16 && ny < MB.y + 3.2) { V.x *= -0.16; V.z *= -0.16; this.h.playFrom('click', P.x, P.y, P.z, 0.8, 0.6); }
      if (V.y <= 0 && this.wet(P.x, ny, P.z)) { this.splash(); return; }
      const g = this.gy(P.x, P.y + 0.3, P.z) + R; if (V.y <= 0 && ny <= g) {
        const q = GROUND[this.lie()]; P.y = g; const fall = -V.y; V.y = fall * q.up; V.x *= q.on; V.z *= q.on; this.spin *= 0.3; if (fall > 2.5) { this.h.playFrom(this.lie() === 'road' ? 'click' : 'stepGrass' as Sfx, P.x, P.y, P.z, Math.min(0.7, fall * 0.05), 0.6); if (this.lie() === 'sand') this.h.particles.burst(P.clone(), '#ecd8a0', 10); } if (V.y < 1.1) { V.y = 0; this.air = false; }
      } else P.y = ny;
    } else {
      const v = Math.hypot(V.x, V.z), q = GROUND[this.lie()], left = Math.max(0, v - q.drag * dt), k = v ? left / v : 0; V.x *= k; V.z *= k; this.rolled += dt;
      const nx = P.x + V.x * dt, nz = P.z + V.z * dt; if (this.block(nx, P.y, P.z)) { V.x *= -0.4; this.knock(); } else P.x = nx; if (this.block(P.x, P.y, nz)) { V.z *= -0.4; this.knock(); } else P.z = nz;
      const g = this.gy(P.x, P.y + 0.3, P.z) + R; if (g < P.y - 0.25) { this.air = true; return; } P.y = g;
      // the hole: over the middle of it, and not going like a cannon
      if (dc < 0.36 && Math.abs(P.y - MB.y) < 0.6) { if (left < 5.4 - dc * 6) { this.holed(); return; } const s = Math.sign((P.x - c.x) * V.z - (P.z - c.z) * V.x) || 1, a = Math.atan2(V.x, V.z) + s * 0.5; V.set(Math.sin(a) * left * 0.72, 0, Math.cos(a) * left * 0.72); this.h.playFrom('click', P.x, P.y, P.z, 0.6, 0.5); }
      if (left < 0.06 || this.rolled > 16) { this.stop(); return; }
    }
    if (this.lie() !== 'water') this.dry.copy(P); if (P.y < 6 || !inEstate(P.x, P.z)) this.splash();
  }
  private knock(): void { this.spin = 0; this.h.playFrom('chop' as Sfx, this.pos.x, this.pos.y, this.pos.z, 0.4, 0.6); }
  private wet(x: number, y: number, z: number): boolean { return y < MB.y - 1.9 && (this.h.voxels.isWater(Math.floor(x), Math.floor(y), Math.floor(z)) || this.h.voxels.isWater(Math.floor(x), Math.floor(y) - 1, Math.floor(z))); }
  private splash(): void {
    const P = this.pos; this.h.particles.burst(P.clone().setY(MB.y - 1.8), '#bfe4f4', 22); this.h.playFrom('splash', P.x, MB.y - 2, P.z, 0.7, 1); this.strokes++; this.h.banner('That’s in the water', 'One more on the card. They’ve given you a dry one', true);
    // back to where it was last over grass, a little way short of it
    const back = Math.hypot(this.dry.x - this.from.x, this.dry.z - this.from.z), k = back > 4 ? (back - 2.4) / back : 0, x = this.from.x + (this.dry.x - this.from.x) * k, z = this.from.z + (this.dry.z - this.from.z) * k, l = lieAt(x - MB.x, z - MB.z); if (l === 'water' || !inEstate(x, z)) P.copy(this.from); else P.set(x, this.gy(x, MB.y + 8, z) + R, z); this.stop();
  }
  private stop(): void { this.vel.set(0, 0, 0); this.launched = false; this.phase = 'rest'; this.t = 0; this.draw(); if (this.strokes >= 12) { this.h.banner('That’ll do', 'They’ve written down twelve, and a little drawing', true); this.done(12); } }
  private draw(): void {
    if (!this.ball) return; this.ball.position.copy(this.pos); this.ball.rotation.x += 0.3; const T = this.trailAt; if (this.air) { T.push(this.pos.clone()); if (T.length > 180) T.shift(); } if (this.trail) { const a = this.trail.geometry.attributes.position as THREE.BufferAttribute; T.forEach((q, i) => a.setXYZ(i, q.x, q.y, q.z)); a.needsUpdate = true; this.trail.geometry.setDrawRange(0, T.length); this.trail.visible = T.length > 1; }
  }
  private holed(): void { const c = this.at(this.H.cup); this.pos.set(c.x, MB.y - 0.1, c.z); this.h.playFrom('coin', c.x, MB.y, c.z, 0.8, 0.8); this.h.particles.burst(new THREE.Vector3(c.x, MB.y + 0.4, c.z), '#ffe08a', 24); this.done(this.strokes); }
  private done(n: number): void {
    this.launched = false; this.vel.set(0, 0, 0); this.phase = 'rest'; this.t = -0.8; this.card[this.hole] = n; this.draw(); if (this.ball) this.ball.visible = n >= 12; const d = n - this.H.par, [a, b] = SAID(d, n); if (n < 12) this.h.banner(a, b, true); if (n <= this.H.par) this.h.sfx('quest', 0.5);
    this.h.tell({ k: 'golf', say: n === 1 ? `${this.h.name()} got the ${ORD[this.hole]} in ONE.` : `${this.h.name()} took ${n} at the ${ORD[this.hole]}${d ? ` (${d > 0 ? d + ' over' : -d + ' under'})` : ', which is par'}.` }); if (n === 1) { this.h.setFlag('golfAce', Number(this.h.flag('golfAce') ?? 0) + 1); this.h.feat('ace'); } this.finished = true;
  }
  private finished = false;
  private next(): void {
    if (this.ball) this.ball.visible = true;
    if (!this.finished) { const p = this.h.player(); this.phase = 'walk'; if (Math.hypot(p.x - this.pos.x, p.z - this.pos.z) < 11) { this.h.stroll(this.pos.x, this.pos.z, this.aim); this.address(); } this.face(); return; }
    this.finished = false; if (this.solo || this.hole === HOLES.length - 1) { this.finish(); return; } this.hole++; this.strokes = 0; this.phase = 'walk'; if (this.ball) this.ball.visible = false; this.trailAt = []; if (this.trail) this.trail.visible = false; this.face();
  }
  private finish(): void {
    const n = this.card.reduce((a, b) => a + (b ?? 0), 0), par = this.solo ? this.H.par : HOLES.reduce((a, q) => a + q.par, 0), d = n - par; this.phase = 'card'; this.t = 0;
    if (!this.solo) {
      const best = Number(this.h.flag('golfBest') ?? 0), day = Math.floor(this.h.now() / 86400000), paid = this.h.flag('golfDay') === day, first = !this.h.flag('golfRounds'); this.h.setFlag('golfRounds', Number(this.h.flag('golfRounds') ?? 0) + 1); if (!best || n < best) this.h.setFlag('golfBest', n); if (d <= 0) this.h.feat('par');
      this.verdict = `${!best ? 'Your first card.' : n < best ? `Your best yet, by ${best - n}.` : `Your best is ${best}.`} ${d < 0 ? 'The members have gone quiet.' : d === 0 ? 'That’s exactly what it’s meant to take. Nobody here’s ever done that.' : d < 6 ? 'That’s better than the Captain. Don’t tell the Captain.' : 'You got your money’s worth out of it.'}`;
      if (!paid) { this.h.setFlag('golfDay', day); this.h.marks(60 + Math.max(0, 8 - d) * 9); this.h.xp(first ? 520 : 240); } this.h.tell({ k: 'golf', say: `${this.h.name()} is round in ${n}, ${d ? (d > 0 ? d + ' over' : -d + ' under') : 'dead on par'}.` }); this.h.persist();
    } else this.verdict = d <= 0 ? 'You could stop now. Nobody does.' : 'Once more. It was the wind.'; this.h.sfx('bell', 0.4); this.face();
  }
  private verdict = '';

  // ---------------------------------------------------------------- What you see
  private face(): void {
    if (this.phase === 'off') return; if (!this.el) { this.el = document.createElement('div'); this.el.className = 'gf'; this.h.ui.appendChild(this.el); document.body.classList.add('golfing'); this.el.addEventListener('pointerdown', (e) => this.press(e)); this.el.addEventListener('pointerup', () => { this.holding = false; }); this.el.addEventListener('pointercancel', () => { this.holding = false; }); this.el.addEventListener('pointerleave', () => { this.holding = false; }); }
    const H = this.H, key = [this.phase === 'back' ? 'aim' : this.phase, this.hole, this.strokes, this.club, Math.round(this.toCup()), this.lie()].join('|'), w = this.wind();
    if (key !== this.shown) {
      this.shown = key; const C = CLUBS[this.club], up = this.phase === 'aim' || this.phase === 'back';
      if (this.phase === 'card') { const par = HOLES.reduce((a, q) => a + q.par, 0), cols = this.solo ? [this.hole] : HOLES.map((_, i) => i); this.el.className = 'gf card'; this.el.innerHTML = `<h3>The card</h3><table><tr><th>Hole</th>${cols.map((i) => `<td>${i + 1}</td>`).join('')}${this.solo ? '' : '<td>All</td>'}</tr><tr><th>Par</th>${cols.map((i) => `<td>${HOLES[i].par}</td>`).join('')}${this.solo ? '' : `<td>${par}</td>`}</tr><tr class="you"><th>You</th>${cols.map((i) => `<td class="${(this.card[i] ?? 0) < HOLES[i].par ? 'u' : (this.card[i] ?? 0) > HOLES[i].par ? 'o' : ''}">${this.card[i] ?? ''}</td>`).join('')}${this.solo ? '' : `<td>${this.card.reduce((a, b) => a + b, 0)}</td>`}</tr></table><p>${this.verdict}</p><button data-a="shut">Hand the clubs back</button>`; return; }
      this.el.className = 'gf' + (up ? ' up' : ''); const far = C.far * (this.lie() === 'sand' && C.id === 'wedge' ? 0.85 : GROUND[this.lie()].hit), need = this.toCup() / far;
      this.el.innerHTML = `<div class="gf-top"><b>${H.n}</b><span>${H.name}<i>Par ${H.par}</i></span><em>${this.strokes ? `Shot ${this.strokes + (up || this.phase === 'walk' ? 1 : 0)}` : 'First shot'}</em></div><div class="gf-row"><span class="gf-d">${Math.round(this.toCup())} paces</span><span>${GROUND[this.lie()].says}</span><span class="gf-w"><svg viewBox="-10 -10 20 20"><path d="M0,-8 L5,3 L0,0 L-5,3 Z"/></svg>${w.v < 0.3 ? 'no wind' : w.v < 0.8 ? 'a breeze' : 'windy'}</span></div>`
        + (up ? `<div class="gf-club"><button data-a="less" aria-label="A longer club">‹</button><span>${C.name}<i>${C.says}</i></span><button data-a="more" aria-label="A shorter club">›</button></div><div class="gf-bar"><u></u><s style="left:97%"></s>${need <= 1.02 ? `<q style="left:${Math.min(100, need * 100)}%"></q>` : ''}</div><div class="gf-btns"><button class="gf-go" data-a="swing">Hold to swing</button><button data-a="back">Step back</button></div>` : this.phase === 'walk' ? '<div class="gf-btns"><button data-a="quit">Hand the clubs back</button></div>' : '');
    }
    const bar = this.el.querySelector<HTMLElement>('.gf-bar u'); if (bar) { bar.style.width = `${this.power * 100}%`; bar.classList.toggle('hot', this.power > 0.97); } const sv = this.el.querySelector<SVGElement>('.gf-w svg'); if (sv) sv.style.transform = `rotate(${Math.round((this.h.yaw() - w.a) * 180 / PI)}deg)`;
  }
  private press(e: PointerEvent): void { const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a; if (!a) return; e.preventDefault(); e.stopPropagation(); if (a === 'swing') this.holding = true; else if (a === 'less') this.pick(-1); else if (a === 'more') this.pick(1); else if (a === 'back') this.stepBack(); else this.quit(a === 'shut'); }
  markers(): { x: number; z: number; label: string; kind: 'quest' }[] { if (this.phase !== 'walk') return []; if (this.strokes) return [{ x: this.pos.x, z: this.pos.z, label: 'Your ball', kind: 'quest' }]; const t = this.at(this.H.tee); return [{ x: t.x, z: t.z, label: `The ${ORD[this.hole]} tee`, kind: 'quest' }]; }
  quip(): string { return QUIPS[Math.floor(Math.random() * QUIPS.length)]; }
}
const ORD = ['first', 'second', 'third', 'fourth', 'fifth'];
