import * as THREE from 'three';
import type { GameApi } from './api';
import { Humanoid, type AnimState, type Appearance } from '../entities/humanoid';
import type { VoxelWorld } from '../world/VoxelWorld';
import type { PropMaterials } from '../world/props';
import type { Particles } from '../systems/Particles';
import type { Sfx, Bed } from '../systems/Audio';
import type { ThemeId } from '../systems/music/Score';

// CINEMATICS (owner 2027-01-01: "lets add our own cinematics like wow has that are memorable"). A film's made of shots, in the
// game's own world with its own people: each says where the camera starts and ends, what lens it has, who's in it and what they
// do, what's said, and what's heard. Films live in data/cinematics/. They play at the big moments of the story, can be skipped
// (press twice, so nobody loses one by leaning on a key), and every one you've seen is in the journal's story page to watch again.
//
// While one's on, nothing else in the world moves and nobody can touch you; the land round it is loaded behind its title card.

export type V3 = [number, number, number];
export interface Role {
  /** Where they stand as the shot opens (they stay where they were, if it isn't given), and where they've got to by the end. A
   *  third number is a height, for anybody up a tower; the ground's found otherwise. */
  at?: [number, number] | V3;
  to?: [number, number] | V3;
  face?: [number, number] | string;
  anim?: AnimState;
  /** In their hand: a tool, a weapon by its id, or 'torch' (a lit one). */
  held?: string;
  /** Wait this long before setting off. */
  wait?: number;
  off?: boolean;
}
export interface CineShot {
  /** Seconds it's held. */
  s: number;
  from: V3; look: V3;
  /** Where the camera's got to by the end; still, if it's left out. */
  to?: V3; toLook?: V3;
  /** The lens: 58 is how you usually see; 30 is a long one, for faces. */
  fov?: number; toFov?: number;
  /** How it comes in: a straight cut, or up from black (or from white). */
  by?: 'cut' | 'black' | 'white';
  /** How the camera moves over the shot: gently at both ends, steadily, or gathering speed. */
  move?: 'soft' | 'even' | 'rush';
  /** The camera goes along with somebody: from, look, to and toLook are all measured from where they stand. */
  with?: string;
  shake?: number;
  /** A light for the faces, as a film would have: where it is, how strong, and its colour (firelight, if not given). */
  key?: [number, number, number, number, string?];
  cast?: Record<string, Role>;
  say?: [string, string | ((g: GameApi) => string)];
  /** When the line comes up, and it goes when the shot does. */
  sayAt?: number;
  caption?: string | ((g: GameApi) => string);
  kicker?: string;
  /** What's heard, and when (seconds in), and how loud. */
  sound?: [number, Sfx, number?][];
  /** Anything else that happens, and when. */
  cue?: [number, (c: Stage) => void][];
  theme?: ThemeId;
  hour?: number;
  rain?: number;
  /** Somewhere else altogether: the land round here's wanted for it. */
  land?: [number, number, number];
  when?: (g: GameApi) => boolean;
}
export interface CineProp {
  id: string;
  at?: V3; ry?: number;
  make: (c: Stage) => { o: THREE.Object3D; tick?: (dt: number, want: number) => void; gone?: () => void };
  /** Which shots it's there for (first and last); all of them, if not given. */
  in?: [number, number];
  /** What `tick` is told (the flood's height). */
  want?: (t: number, shot: number) => number;
  /** It's been going this long already when it's first seen. */
  ahead?: number;
  /** Moves it: seconds since it came, which shot, and how far through that is (0 to 1). */
  drive?: (o: THREE.Object3D, t: number, shot: number, k: number, dt: number) => void;
}
export interface Cine {
  id: string;
  title: string;
  /** The line over the title. */
  kicker?: string;
  /** Watch it again once this chapter's done. */
  quest: string;
  /** The middle of it: this land's loaded before it starts. */
  at: V3;
  hour?: number; rain?: number; theme?: ThemeId;
  /** What the land sounds like under it. */
  bed?: Bed; river?: number; crowd?: number;
  /** What the chapter's put there stays (a camp, a fire); out of the way otherwise. */
  keep?: boolean;
  /** Not a bird anywhere. */
  noBirds?: boolean;
  /** Who's in it: somebody in the world by their id, or a look. 'you' and 'comp' needn't be listed. */
  who?: Record<string, string | Appearance>;
  names?: Record<string, string>;
  props?: CineProp[];
  shots: CineShot[];
}
/** What a cue can do. */
export interface Stage {
  V: VoxelWorld; g: GameApi; scene: THREE.Scene; fx: Particles; M: PropMaterials; blocks: THREE.Material;
  shake(n: number): void;
  flash(colour?: string): void;
  at(id: string): THREE.Vector3;
  ground(x: number, z: number, from?: number): number;
  prop(id: string): THREE.Object3D | undefined;
  sfx(n: Sfx, v?: number): void;
  ring(): void;
}

export interface CineHost {
  scene: THREE.Scene; camera: THREE.PerspectiveCamera; fx: Particles;
  voxels(): VoxelWorld; mats(): PropMaterials; blocks(): THREE.Material; api: GameApi;
  look(id: string): Appearance | null;
  name(id: string): string;
  you(): Humanoid; yourPos(): THREE.Vector3;
  ready(x: number, z: number): boolean;
  sfx(n: Sfx, v?: number): void;
  theme(t: ThemeId): void;
  hour(h: number | null): void;
  sky(rain: number | null): void;
  /** Everybody and everything that isn't in the film out of sight, or back again. */
  clear(on: boolean, keep?: boolean): void;
  /** The Ford Bell, swung. */
  ring(): void;
  ui: HTMLElement;
}

interface Player { m: Humanoid; pos: THREE.Vector3; yaw: number; a: THREE.Vector3; b: THREE.Vector3 | null; role: Role; wait: number; secs: number; own: boolean; on: boolean }
interface PropLive { def: CineProp; o: THREE.Object3D; tick?: (dt: number, want: number) => void; gone?: () => void; t: number }

const ease = { soft: (k: number) => THREE.MathUtils.smootherstep(k, 0, 1), even: (k: number) => k, rush: (k: number) => k * k };
const v3 = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);

export class Cinema {
  private film: Cine | null = null;
  private shots: CineShot[] = [];
  private i = -1;
  private t = 0;
  private phase: 'load' | 'run' | 'out' | 'back' = 'load';
  private wait = 0;
  private after: (() => void) | null = null;
  private people = new Map<string, Player>();
  private props = new Map<string, PropLive>();
  private fired = new Set<string>();
  private focus = new THREE.Vector3();
  private shakeNow = 0;
  private dark = 1;
  private white = 0;
  private clock = 0;
  private from = { pos: new THREE.Vector3(), yaw: 0, fov: 58 };
  private el: HTMLElement | null = null;
  private asked = 0;
  // (there from the start and never taken away till the end: one light more or less, and every surface in the world's made again)
  private lamp = new THREE.PointLight('#ffb468', 0, 14, 1.5);
  private key = (e: KeyboardEvent) => {
    if (!this.film) return;
    e.stopPropagation();
    if (e.key === ' ' || e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) this.skip(); }
  };

  constructor(private H: CineHost) {}

  get on(): boolean { return !!this.film; }
  get noBirds(): boolean { return !!this.film?.noBirds; }
  get playing(): string | null { return this.film?.id ?? null; }
  /** What the land sounds like just now. */
  get scape(): { bed?: Bed; river: number; crowd: number; rain: number } { const f = this.film; return { bed: f?.bed, river: f?.river ?? 0, crowd: f?.crowd ?? 0, rain: this.shots[this.i]?.rain ?? f?.rain ?? 0 }; }

  play(film: Cine, after?: () => void): void {
    const H = this.H;
    if (this.film) { after?.(); return; }
    this.film = film; this.after = after ?? null;
    this.shots = film.shots.filter((s) => !s.when || s.when(H.api));
    this.i = -1; this.t = 0; this.clock = 0; this.wait = 0; this.phase = 'load'; this.dark = 1; this.white = 0; this.asked = 0; this.shakeNow = 0; this.said = -1; this.hint = 7;
    this.fired.clear();
    const you = H.you();
    this.from.pos.copy(you.root.position); this.from.yaw = you.root.rotation.y; this.from.fov = H.camera.fov;
    this.focus.copy(v3(this.shots[0]?.land ?? film.at));
    H.clear(true, film.keep); this.person('you');
    H.hour(this.shots[0]?.hour ?? film.hour ?? null); H.sky(this.shots[0]?.rain ?? film.rain ?? null);
    if (film.theme) H.theme(film.theme);
    this.lamp.intensity = 0; H.scene.add(this.lamp);
    this.el = document.createElement('div');
    this.el.className = 'cine';
    this.el.innerHTML = `<div class="cn-white"></div><div class="cn-dark"></div><div class="cn-card"><i></i><small></small><h2></h2><i></i></div><div class="cn-bar top"></div><div class="cn-bar low"></div><div class="cn-cap"><small></small><p></p></div><div class="cn-say"><b></b><span></span></div><button class="cn-skip">Skip</button>`;
    this.q('.cn-card small').textContent = film.kicker ?? ''; this.q('.cn-card h2').textContent = film.title;
    this.q('.cn-skip').classList.add('up');
    this.q('.cn-skip').addEventListener('click', (e) => { e.stopPropagation(); this.skip(true); });
    this.el.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.q('.cn-skip').classList.add('up'); this.asked = 3.2; });
    H.ui.append(this.el);
    addEventListener('keydown', this.key, true);
  }

  /** Once says so, twice does it. */
  skip(sure = false): void {
    if (!this.film || this.phase === 'out' || this.phase === 'back') return;
    if (!sure && this.asked <= 0) { this.asked = 3.2; const b = this.q('.cn-skip'); b.textContent = 'Press again to skip'; b.classList.add('up'); return; }
    this.phase = 'out'; this.t = 0;
  }

  private q(s: string): HTMLElement { return this.el!.querySelector<HTMLElement>(s)!; }

  private stage: Stage = (() => { const c = this; return {
    get V() { return c.H.voxels(); }, get g() { return c.H.api; }, get scene() { return c.H.scene; }, get fx() { return c.H.fx; }, get M() { return c.H.mats(); }, get blocks() { return c.H.blocks(); },
    shake(n: number) { c.shakeNow = Math.max(c.shakeNow, n); }, flash(col = '#ffffff') { c.white = 1; if (c.el) c.q('.cn-white').style.background = col; },
    at(id: string) { return c.people.get(id)?.pos ?? c.focus; }, ground(x: number, z: number, from?: number) { return c.ground(x, z, from); },
    prop(id: string) { return c.props.get(id)?.o; }, sfx(n: Sfx, v?: number) { c.H.sfx(n, v); }, ring() { c.H.ring(); },
  }; })();

  private ground(x: number, z: number, from = this.focus.y + 6): number { return this.H.voxels().groundBelow(x, from, z); }
  private put(p: [number, number] | V3): THREE.Vector3 { return p.length === 3 ? v3(p) : new THREE.Vector3(p[0], this.ground(p[0], p[1]), p[1]); }

  private person(id: string): Player | null {
    const have = this.people.get(id);
    if (have) return have;
    const H = this.H, f = this.film!;
    let m: Humanoid, own = true;
    if (id === 'you') { m = H.you(); own = false; }
    else {
      const w = f.who?.[id] ?? id, comp = id === 'comp' ? H.api.compActive() : null;
      const look = typeof w === 'object' ? w : H.look(id === 'comp' ? 'comp:' + comp : w);
      if (!look) return null;
      m = new Humanoid(look); H.scene.add(m.root);
    }
    const p: Player = { m, pos: new THREE.Vector3(), yaw: 0, a: new THREE.Vector3(), b: null, role: {}, wait: 0, secs: 1, own, on: false };
    this.people.set(id, p); return p;
  }

  /** One of the film's own. */
  owns(o: THREE.Object3D): boolean { for (const p of this.people.values()) if (p.m.root === o) return true; return false; }

  private begin(n: number): void {
    const H = this.H, s = this.shots[n], f = this.film!;
    if (n) H.clear(true, f.keep); // (anybody who's come along since)
    this.i = n; this.t = 0; this.fired.clear();
    for (const p of this.people.values()) { p.b = null; p.role = { ...p.role, to: undefined }; }
    if (s.hour !== undefined) H.hour(s.hour);
    if (s.rain !== undefined) H.sky(s.rain);
    if (s.theme) H.theme(s.theme);
    const roles = Object.entries(s.cast ?? {});
    for (const [id, r] of roles) {
      const p = this.person(id);
      if (!p) continue;
      if (r.off) { p.on = false; p.m.root.visible = false; continue; }
      if (r.at) p.pos.copy(this.put(r.at));
      p.on = true; p.role = r; p.wait = r.wait ?? 0; p.a.copy(p.pos); p.b = r.to ? this.put(r.to) : null; p.secs = Math.max(0.2, s.s - p.wait);
      p.m.setHeld(r.held && r.held !== 'torch' ? r.held : 'none'); p.m.setTorch(r.held === 'torch'); p.m.setOffhand(null);
    }
    for (const [id, r] of roles) { const p = this.people.get(id); if (p?.on) this.turn(p, r, 1); }
    for (const d of f.props ?? []) {
      const [a, b] = d.in ?? [0, 1e9], want = n >= a && n <= b, live = this.props.get(d.id);
      if (want && !live) { let made: ReturnType<CineProp['make']>; try { made = d.make(this.stage); } catch (e) { console.warn('[film]', f.id, d.id, e); continue; } /* (the film goes on without it) */ if (d.at) made.o.position.set(d.at[0], d.at[1], d.at[2]); if (d.ry) made.o.rotation.y = d.ry; H.scene.add(made.o); if (d.ahead) made.tick?.(d.ahead, d.want?.(0, n) ?? 0); this.props.set(d.id, { def: d, ...made, t: 0 }); }
      else if (!want && live) { live.o.removeFromParent(); live.gone?.(); this.props.delete(d.id); }
    }
    this.caption(s, n);
    this.q('.cn-say').classList.remove('up');
    if (s.by === 'white') this.white = 1; else if (s.by === 'black') this.dark = 1; else if (n > 0) this.dark = 0;
  }

  private said = -1;
  private hint = 0;
  /** The words under a shot, once: a place a long way off gets them on the black, while it's being fetched. */
  private caption(s: CineShot, n: number): void {
    if (this.said === n) return;
    this.said = n;
    const cap = typeof s.caption === 'function' ? s.caption(this.H.api) : s.caption, c = this.q('.cn-cap'); c.classList.remove('up'); void c.offsetWidth;
    if (cap) { this.q('.cn-cap small').textContent = s.kicker ?? ''; this.q('.cn-cap p').textContent = cap; c.classList.add('up'); }
  }

  private turn(p: Player, r: Role, k: number): void {
    let to: number | null = null;
    if (Array.isArray(r.face)) to = Math.atan2(r.face[0] - p.pos.x, r.face[1] - p.pos.z);
    else if (r.face === 'camera') to = Math.atan2(this.H.camera.position.x - p.pos.x, this.H.camera.position.z - p.pos.z);
    else if (r.face) { const o = this.people.get(r.face); if (o) to = Math.atan2(o.pos.x - p.pos.x, o.pos.z - p.pos.z); }
    if (p.b && this.t >= p.wait) { const dx = p.b.x - p.a.x, dz = p.b.z - p.a.z; if (Math.hypot(dx, dz) > 0.1 && (this.t - p.wait) / p.secs < 0.98) to = Math.atan2(dx, dz); }
    if (to === null) return;
    const d = ((to - p.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI; p.yaw += d * k;
  }

  /** One frame. Returns where the land's wanted. */
  update(dt: number): THREE.Vector3 {
    const H = this.H, f = this.film!;
    this.clock += dt; this.wait += dt;
    // (the button's there for the first few seconds of it, so you know: on a phone it's the only way)
    if (this.hint > 0 && (this.hint -= dt) <= 0 && this.asked <= 0) this.q('.cn-skip').classList.remove('up');
    if (this.asked > 0 && (this.asked -= dt) <= 0) { const b = this.q('.cn-skip'); b.classList.remove('up'); b.textContent = 'Skip'; }
    if (this.phase === 'load') {
      // The title, on black, for as long as the land takes (and long enough to be read)
      this.q('.cn-card').classList.add('up');
      if (this.wait > 3.2 && (H.ready(this.focus.x, this.focus.z) || this.wait > 45)) { this.q('.cn-card').classList.remove('up'); this.phase = 'run'; this.el!.classList.add('on'); this.dark = 1; this.begin(0); this.dark = 1; }
    } else if (this.phase === 'run') {
      const s = this.shots[this.i];
      this.t += dt;
      if (this.t >= s.s) {
        const n = this.shots[this.i + 1];
        if (!n) { this.phase = 'out'; this.t = 0; }
        else {
          // (on to another country: black till it's there)
          if (n.land && Math.hypot(n.land[0] - this.focus.x, n.land[2] - this.focus.z) > 60) { this.focus.copy(v3(n.land)); this.wait = 0; }
          if (!H.ready(this.focus.x, this.focus.z) && this.wait < 30) { this.t = s.s; this.dark = Math.min(1, this.dark + dt * 2.5); if (this.dark >= 1) this.caption(n, this.i + 1); this.frame(dt, s); this.paint(0); return this.focus; }
          this.begin(this.i + 1);
        }
      }
      if (this.phase === 'run') this.frame(dt, this.shots[this.i]);
    }
    if (this.phase === 'out') {
      this.t += dt; this.dark = Math.min(1, this.dark + dt * 1.1);
      if (this.i >= 0) this.frame(dt, this.shots[this.i], true);
      if (this.dark >= 1) { this.strike(); this.phase = 'back'; this.wait = 0; this.focus.copy(this.from.pos); }
    } else if (this.phase === 'back') {
      if (H.ready(this.from.pos.x, this.from.pos.z) || this.wait > 30) this.end();
      return this.focus;
    }
    this.paint(dt);
    void f;
    return this.focus;
  }

  private paint(dt: number): void {
    if (!this.el) return;
    if (this.phase === 'run') {
      const s = this.shots[this.i], n = this.shots[this.i + 1], left = s.s - this.t;
      // (down to black at the end of a shot, if the next comes up out of it)
      if (n?.by === 'black' && left < 0.7) this.dark = Math.max(this.dark, 1 - left / 0.7); else if (dt) this.dark = Math.max(0, this.dark - dt / (this.i === 0 ? 1.8 : 0.9));
    }
    this.white = Math.max(0, this.white - dt * 0.8);
    this.q('.cn-dark').style.opacity = String(this.dark); this.q('.cn-white').style.opacity = String(this.white);
  }

  private frame(dt: number, s: CineShot, held = false): void {
    const H = this.H, g = H.api, t = this.t;
    if (!held) {
      for (const [k, [at, n, v]] of (s.sound ?? []).entries()) if (t >= at && !this.fired.has('s' + k)) { this.fired.add('s' + k); H.sfx(n, v); }
      for (const [k, [at, fn]] of (s.cue ?? []).entries()) if (t >= at && !this.fired.has('c' + k)) { this.fired.add('c' + k); fn(this.stage); }
      if (s.say && t >= (s.sayAt ?? 0.35) && !this.fired.has('say')) {
        this.fired.add('say');
        const line = typeof s.say[1] === 'function' ? s.say[1](g) : s.say[1];
        if (line) { this.q('.cn-say b').textContent = this.film!.names?.[s.say[0]] ?? H.name(s.say[0]); this.q('.cn-say span').textContent = line; this.q('.cn-say').classList.add('up'); }
      }
    }
    for (const [id, p] of this.people) {
      if (!p.on) { p.m.root.visible = false; continue; }
      let speed = 0;
      if (p.b && t >= p.wait) {
        const k = Math.min(1, (t - p.wait) / p.secs), far = p.a.distanceTo(p.b);
        p.pos.lerpVectors(p.a, p.b, k); if (p.role.to!.length === 2) p.pos.y = this.ground(p.pos.x, p.pos.z, p.pos.y + 1.6);
        speed = k < 1 ? far / p.secs : 0;
      }
      this.turn(p, p.role, Math.min(1, dt * 7));
      const a = p.role.anim;
      p.m.setState(speed > 0.15 && (!a || a === 'idle' || a === 'talk') ? (speed > 3.4 ? 'run' : 'walk') : a ?? 'idle');
      p.m.root.visible = true; p.m.root.position.copy(p.pos); p.m.root.rotation.set(0, p.yaw, 0);
      p.m.update(dt, speed);
      void id;
    }
    for (const p of this.props.values()) { p.t += dt; p.def.drive?.(p.o, p.t, this.i, Math.min(1, t / s.s), dt); p.tick?.(dt, p.def.want?.(p.t, this.i) ?? 0); }
    const k = ease[s.move ?? 'soft'](Math.min(1, t / s.s)), c = H.camera, off = s.with ? this.people.get(s.with)?.pos : undefined;
    const A = v3(s.from), B = v3(s.to ?? s.from), L = v3(s.look), M = v3(s.toLook ?? s.look);
    A.lerp(B, k); L.lerp(M, k);
    if (off) { A.add(off); L.add(off); }
    if (s.key) { this.lamp.position.set(s.key[0], s.key[1], s.key[2]); if (off) this.lamp.position.add(off); this.lamp.color.set(s.key[4] ?? '#ffb468'); this.lamp.intensity = s.key[3]; } else this.lamp.intensity = 0;
    // (held in a hand, not on a rail: a very little, always)
    const w = this.clock, len = A.distanceTo(L), sway = 0.0035 * len;
    L.x += Math.sin(w * 0.9) * sway; L.y += Math.sin(w * 1.27 + 2) * sway * 0.7; L.z += Math.sin(w * 0.73 + 4) * sway;
    const sh = (s.shake ?? 0) + this.shakeNow; this.shakeNow = Math.max(0, this.shakeNow - dt * 0.7);
    if (sh > 0) { A.x += Math.sin(w * 41) * sh * 0.12; A.y += Math.sin(w * 53 + 1) * sh * 0.1; L.x += Math.sin(w * 37 + 2) * sh * 0.14; L.z += Math.sin(w * 47) * sh * 0.14; }
    c.position.copy(A); c.lookAt(L);
    const lens = s.fov ?? 44; c.fov = lens + ((s.toFov ?? lens) - lens) * k; c.updateProjectionMatrix();
  }

  /** Everybody off, everything down. */
  private strike(): void {
    const H = this.H;
    for (const [id, p] of this.people) { if (p.own) p.m.root.removeFromParent(); else { p.m.setTorch(false); p.m.root.position.copy(this.from.pos); p.m.root.rotation.set(0, this.from.yaw, 0); p.m.root.visible = true; } void id; }
    this.people.clear();
    for (const p of this.props.values()) { p.o.removeFromParent(); p.gone?.(); }
    this.props.clear(); this.lamp.removeFromParent();
    H.camera.fov = this.from.fov; H.camera.updateProjectionMatrix();
    H.hour(null); H.sky(null);
    this.q('.cn-say').classList.remove('up'); this.q('.cn-cap').classList.remove('up');
  }

  private end(): void {
    const after = this.after, el = this.el!;
    this.film = null; this.after = null; this.el = null;
    removeEventListener('keydown', this.key, true);
    this.H.clear(false);
    after?.();
    // up from black, on you
    el.classList.remove('on'); el.classList.add('done');
    setTimeout(() => el.remove(), 1500);
  }
}
