import * as THREE from 'three';
import type { GameApi } from './api';
import type { Npc } from '../entities/Npc';
import type { SceneBeat, SceneDef } from '../data/content/types';

// Staged scenes (docs/STORY_ACT_ONE_REBUILD.md; owner 2026-12-03: the main story should be "high standard like
// guild waars 2/eso main storylines"): people in the world walk, turn, act and speak in order while you watch,
// rather than everything being said to you in a dialogue box.
//
// A scene starts when its `when` holds and you're within its radius, plays once a character (flag scene:<id>),
// and keeps its actors where it puts them until it ends; then they go back to their day. Each client plays it for
// itself, so a group near it sees it together. Walking away doesn't stop it, unless it's waiting on you (a fight, a
// staff to stand) and you go well away: then it lets go and plays again when you come back.

export interface SceneHost {
  api: GameApi;
  npc(id: string): Npc | undefined;
  /** Whoever travels with you, if anyone. */
  comp(): { pos: THREE.Vector3; name: string } | null;
  you(): THREE.Vector3;
  yourName(): string;
  float(pos: THREE.Vector3, h: number, text: string): void;
  chat(from: string, text: string): void;
  /** In a conversation or a menu: no scene starts until you're free to watch it. */
  busy(): boolean;
  /** Is this scene's ground loaded (so its actors stand on something)? */
  loaded(x: number, z: number): boolean;
  /** A scene that wants the camera: it's starting, each beat of it, and it's over. */
  roll(): void;
  shot(b: SceneBeat, who: string, pos: THREE.Vector3, other: THREE.Vector3, text: string | undefined): void;
  over(): void;
}

interface Run { def: SceneDef; i: number; phase: 'walk' | 'hold' | 'until'; t: number; cast: Set<string> }

/** How long a line holds: long enough to read twice. */
const readTime = (text: string) => THREE.MathUtils.clamp(1.6 + text.length * 0.055, 2.4, 9);

export class Scenes {
  private run: Run | null = null;
  private look = 0;

  constructor(private host: SceneHost, private defs: SceneDef[]) {}

  /** The scene playing now, if any (the HUD can say so; a quest can wait on it). */
  get playing(): string | null { return this.run?.def.id ?? null; }

  /** Stop where it is (a death, a waymark, leaving the land): its actors go home, and it plays again next time. */
  abort(): void {
    if (!this.run) return;
    this.release(this.run);
    if (this.run.def.shots) this.host.over();
    this.run = null;
  }

  update(dt: number): void {
    const H = this.host, g = H.api;
    if (!this.run) {
      if ((this.look -= dt) > 0 || H.busy()) return;
      this.look = 0.5;
      const p = H.you();
      const def = this.defs.find((d) => !g.flag('scene:' + d.id) && Math.hypot(d.at[0] - p.x, d.at[1] - p.z) < (d.r ?? 22) && H.loaded(d.at[0], d.at[1]) && d.when(g));
      if (!def) return;
      this.run = { def, i: -1, phase: 'hold', t: 0, cast: new Set() };
      if (def.shots) H.roll();
      this.next();
      return;
    }
    const R = this.run, b = R.def.beats[R.i];
    if (!b) { this.finish(); return; }
    if (R.phase === 'walk') {
      const n = this.actor(b.who);
      // (anyone not there, or there already, gets on with it)
      if (!n || !n.stage || n.arrived) { this.act(b); R.phase = 'hold'; }
      else if ((R.t += dt) > 25) { n.pos.set(b.to![0], n.pos.y, b.to![1]); }
      return;
    }
    if (R.phase === 'hold') {
      if ((R.t -= dt) > 0) return;
      R.phase = 'until';
    }
    if (R.phase === 'until') {
      if (b.until && !b.until(g)) {
        // Waiting on you, and you've gone well away: let it go, and it plays again when you come back
        const p = H.you();
        if (Math.hypot(R.def.at[0] - p.x, R.def.at[1] - p.z) > (R.def.r ?? 22) * 3 + 20) this.abort();
        return;
      }
      this.next();
    }
  }

  private actor(who: string): Npc | undefined {
    return who === 'you' || who === 'comp' ? undefined : this.host.npc(who);
  }

  /** On to the next beat: the actor walks to their mark first, if they have one. */
  private next(): void {
    const R = this.run!;
    R.i++;
    const b = R.def.beats[R.i];
    if (!b) { this.finish(); return; }
    const n = this.actor(b.who);
    if (n) {
      R.cast.add(b.who);
      const cur = n.stage;
      const face = this.faceOf(b, n);
      n.stage = { at: b.to ?? cur?.at ?? [n.pos.x, n.pos.z], face, anim: b.anim ?? (b.to ? 'idle' : cur?.anim ?? 'idle') };
    }
    R.t = 0;
    R.phase = b.to && n ? 'walk' : 'hold';
    if (R.phase === 'hold') this.act(b);
  }

  private faceOf(b: SceneBeat, n: Npc): [number, number] | undefined {
    if (!b.face) return n.stage?.face;
    if (Array.isArray(b.face)) return b.face;
    if (b.face === 'you') { const p = this.host.you(); return [p.x, p.z]; }
    const o = this.host.npc(b.face);
    return o ? [o.pos.x, o.pos.z] : n.stage?.face;
  }

  /** The beat itself: the line, the effect, and how long it holds. */
  private act(b: SceneBeat): void {
    const H = this.host, R = this.run!, g = H.api;
    const text = typeof b.say === 'function' ? b.say(g) : b.say;
    if (text) {
      if (b.who === 'you') { H.float(H.you(), 2.35, text); H.chat(H.yourName(), text); }
      else if (b.who === 'comp') { const c = H.comp(); if (c) { H.float(c.pos, 2.4, text); H.chat(c.name, text); } }
      else { const n = H.npc(b.who); if (n) { H.float(n.pos, 2.35, text); H.chat(n.def.name, text); } }
    }
    if (R.def.shots && (text || b.shot)) {
      const a = this.place(b.who), o = this.place(b.with ?? (typeof b.face === 'string' ? b.face : b.who === 'you' ? 'comp' : 'you')) ?? { pos: H.you(), name: '' };
      if (a) H.shot(b, a.name, a.pos, o.pos, text);
    }
    // A late face to whoever spoke last, now they're all in place
    const n = this.actor(b.who);
    if (n && n.stage && b.face && !Array.isArray(b.face)) n.stage = { ...n.stage, face: this.faceOf(b, n) };
    b.effect?.(g);
    R.t = b.wait ?? (text ? readTime(text) : 0.6);
  }

  private place(who: string): { pos: THREE.Vector3; name: string } | null {
    if (who === 'you') return { pos: this.host.you(), name: this.host.yourName() };
    if (who === 'comp') return this.host.comp();
    const n = this.host.npc(who);
    return n ? { pos: n.pos, name: n.def.name } : null;
  }

  private finish(): void {
    const R = this.run!;
    if (R.def.shots) this.host.over();
    this.host.api.setFlag('scene:' + R.def.id, 1);
    if (!R.def.stay) this.release(R);
    this.run = null;
    R.def.done?.(this.host.api);
  }

  private release(R: Run): void {
    for (const id of R.cast) { const n = this.host.npc(id); if (n) n.stage = null; }
  }
}
