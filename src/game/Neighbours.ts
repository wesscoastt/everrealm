import * as THREE from 'three';
import type { Npc } from '../entities/Npc';
import { EXCHANGES, GREET, SKY_LINES, TALK_OF_YOU, mine, tiesOf, type Exchange, type Sky } from '../data/lives';
import type { Deed } from '../data/morality';

// Named people talking (docs/LIVING_WORLD.md, milestone 1). As you go by they say what they'd say: their own lines, which
// two thousand of them had and nobody ever heard; something about the sky; a word to you, if they've reason to; or, where
// two who know each other stand close enough, a few lines to each other. One voice at a time in any street, and a long
// quiet between: a town that never shuts up is worse than one that never speaks.

export interface NeighboursHost {
  people: () => Npc[];
  player: () => THREE.Vector3;
  /** In a conversation, a fight, a film or a scene: nobody puts their oar in. */
  hush: () => boolean;
  hour: () => number;
  /** The weather over the player, and whether there's a roof over their head. */
  sky: () => { rain: number; snow: boolean; storm: boolean; fog: number; indoors: boolean };
  /** How somebody feels about you (-100 to 100). */
  feel: (id: string) => number;
  /** The latest deed of yours they've heard of that people tell, and which of their family told them, if one did. */
  news: (id: string) => { deed: Deed; from: string | null } | null;
  /** What they'd call out to you by, if they know you, or have seen the title you wear (data/regulars.ts). */
  hail: (id: string) => string | null;
  /** A line over somebody's head, followed as they or you move; taken off by the caller. */
  line: (text: string) => HTMLElement;
  place: (el: HTMLElement, at: THREE.Vector3, lift: number) => void;
  /** Two people heard out to the end. */
  overheard: (id: string) => void;
}

const NEAR = 7, EAR = 13, LOST = 19;
/** How long a line stays up, to be read at a walk. */
const stay = (s: string) => 1.7 + s.length * 0.052;
const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];

interface Talk { ex: Exchange; a: Npc; b: Npc; say: [0 | 1, string][]; i: number }

export class Neighbours {
  private near: Npc[] = [];
  private lookT = 0;
  /** Quiet until this runs out. */
  private quiet = 3;
  private now = 0;
  private up: { el: HTMLElement; who: Npc; until: number } | null = null;
  private talk: Talk | null = null;
  /** When each of them last spoke, and what each has said since you last ran through the lot. */
  private spoke = new Map<string, number>();
  private used = new Map<string, Set<string>>();
  private had = new Map<string, number>();
  /** People who've had their say to you about yourself, this time out. */
  private told = new Set<string>();

  constructor(private readonly host: NeighboursHost) {}

  /** Nobody's talking: after a teleport, a film, a load. */
  clear(quiet = 2): void { this.up?.el.remove(); this.up = null; this.talk = null; this.quiet = quiet; }

  update(dt: number): void {
    this.now += dt;
    const at = this.host.player();
    if (this.up) {
      const u = this.up;
      if (this.now > u.until || !u.who.shown || u.who.talking || this.host.hush()) { u.el.remove(); this.up = null; }
      else { this.host.place(u.el, u.who.pos, 2.28 + (u.who.def.look.height ?? 1) * 0.1); u.el.classList.toggle('fading', u.until - this.now < 0.35); }
    }
    if (this.host.hush()) { this.talk = null; this.quiet = Math.max(this.quiet, 2.5); return; }
    this.quiet -= dt;
    if (this.up || this.quiet > 0) return;
    if (this.talk) { this.next(at); return; }
    this.lookT -= dt;
    if (this.lookT > 0) return;
    this.lookT = 0.4;
    this.near = this.host.people().filter((n) => n.placed && n.shown && !n.talking && !n.stage && !n.override && Math.abs(n.pos.y - at.y) < 3.2 && Math.hypot(n.pos.x - at.x, n.pos.z - at.z) < EAR);
    if (!this.near.length) return;
    if (this.start(at)) return;
    const close = this.near.filter((n) => Math.hypot(n.pos.x - at.x, n.pos.z - at.z) < NEAR && this.now - (this.spoke.get(n.id) ?? -999) > 55);
    if (!close.length) return;
    const n = close.reduce((a, b) => (a.pos.distanceToSquared(at) < b.pos.distanceToSquared(at) ? a : b));
    const s = this.word(n);
    this.spoke.set(n.id, this.now);
    if (!s) return;
    this.speak(n, s.text, s.toYou ? at : null);
    this.quiet = 7 + Math.random() * 6;
  }

  /** Two of them within a few steps of each other, and something for them to say. */
  private start(at: THREE.Vector3): boolean {
    const hour = this.host.hour(), sky = this.host.sky(), wet = sky.rain > 0.2 && !sky.snow, night = hour < 6 || hour >= 21;
    const by = new Map(this.near.map((n) => [n.id, n]));
    const fits = EXCHANGES.filter((e) => by.has(e.who[0]) && by.has(e.who[1]) && this.now - (this.had.get(e.id) ?? -9999) > 600
      && (!e.only || (e.only === 'wet' ? wet : e.only === 'night' ? night : !night)) && by.get(e.who[0])!.pos.distanceTo(by.get(e.who[1])!.pos) < 12);
    if (!fits.length) return false;
    // (not the same pair twice running, and somebody you can hear)
    const e = pick(fits), a = by.get(e.who[0])!, b = by.get(e.who[1])!;
    if (this.now - (this.had.get(e.who.join('.')) ?? -9999) < 90 || Math.min(a.pos.distanceTo(at), b.pos.distanceTo(at)) > 10) return false;
    let say = e.say;
    const news = this.told.has(e.who.join('.')) ? null : this.host.news(a.id) ?? this.host.news(b.id);
    if (news?.deed.fame && Math.random() < 0.5) {
      this.told.add(e.who.join('.'));
      say = pick((news.deed.a ?? 0) < 0 ? TALK_OF_YOU.bad : TALK_OF_YOU.good).map(([w, s]) => [w, s.replace('{fame}', news.deed.fame!)] as [0 | 1, string]);
    } else this.had.set(e.id, this.now);
    this.had.set(e.who.join('.'), this.now);
    this.talk = { ex: e, a, b, say, i: 0 };
    this.next(at);
    return true;
  }

  private next(at: THREE.Vector3): void {
    const t = this.talk!;
    const gone = (n: Npc) => !n.placed || !n.shown || n.talking || !!n.stage;
    if (gone(t.a) || gone(t.b) || Math.min(t.a.pos.distanceTo(at), t.b.pos.distanceTo(at)) > LOST) { this.talk = null; this.quiet = 4; return; }
    if (t.i >= t.say.length) { if (t.say === t.ex.say) this.host.overheard(t.ex.id); this.talk = null; this.quiet = 12 + Math.random() * 10; return; }
    const [w, s] = t.say[t.i++], who = w ? t.b : t.a, to = w ? t.a : t.b;
    this.speak(who, s, to.pos);
    this.spoke.set(who.id, this.now);
    this.quiet = stay(s) + 0.25;
    // (the other one turns to listen)
    if (this.free(to)) to.react = { anim: 'idle', wait: 0.25, left: stay(s) + 0.6, to: { x: who.pos.x, z: who.pos.z } };
  }

  /** Stood about with nothing in hand, so they can turn and talk; somebody at work or on a bench talks where they are. */
  private free(n: Npc): boolean { return n.idle && !n.def.aboard; }

  private speak(n: Npc, text: string, to: THREE.Vector3 | null): void {
    this.up?.el.remove();
    this.up = { el: this.host.line(text), who: n, until: this.now + stay(text) };
    this.host.place(this.up.el, n.pos, 2.38);
    if (to && this.free(n)) n.react = { anim: 'talk', wait: 0, left: stay(text), to: { x: to.x, z: to.z } };
  }

  /** What one of them says as you come by. */
  private word(n: Npc): { text: string; toYou: boolean } | null {
    // Something about you, once each time out: word from family first, then what's going about, then how they take you
    if (!this.told.has(n.id)) {
      const feel = this.host.feel(n.id), news = this.host.news(n.id);
      if (news?.deed.fame && Math.random() < 0.6) {
        this.told.add(n.id);
        const bad = (news.deed.a ?? 0) < 0, kin = news.from && tiesOf(n.id).find((x) => x.id === news.from && x.kind === 'kin');
        return { text: pick(bad ? GREET.bad : kin ? GREET.kin : GREET.news).replace('{kin}', kin ? mine(kin.word) : '').replace('{fame}', news.deed.fame).replace(/(^|\. )my /g, '$1My '), toYou: true };
      }
      if (Math.abs(feel) >= 20 && Math.random() < 0.7) { this.told.add(n.id); return { text: pick(feel > 0 ? GREET.fond : GREET.cold), toYou: true }; }
      const hail = feel > -10 && Math.random() < 0.6 ? this.host.hail(n.id) : null;
      if (hail) { this.told.add(n.id); return { text: hail, toYou: true }; }
    }
    const sky = this.sky();
    const own = n.def.barks ?? [];
    if (sky && (Math.random() < (sky === 'fine' ? 0.1 : sky === 'night' || sky === 'dusk' || sky === 'dawn' ? 0.2 : 0.38) || (!own.length && Math.random() < 0.5))) return { text: this.fresh('sky:' + sky, SKY_LINES[sky]), toYou: false };
    return own.length ? { text: this.fresh(n.id, own), toYou: false } : null;
  }

  private sky(): Sky | null {
    const s = this.host.sky(), h = this.host.hour();
    if (s.indoors) return null;
    if (s.storm) return s.snow ? 'snow' : 'storm';
    if (s.rain > 0.2) return s.snow ? 'snow' : 'rain';
    if (s.fog > 0.5) return 'fog';
    return h >= 5 && h < 7 ? 'dawn' : h >= 18 && h < 21 ? 'dusk' : h >= 21 || h < 5 ? 'night' : s.rain === 0 ? 'fine' : null;
  }

  /** One of these that hasn't been said since all the others were. */
  private fresh(key: string, lines: readonly string[]): string {
    let u = this.used.get(key);
    if (!u) this.used.set(key, (u = new Set()));
    let left = lines.filter((l) => !u!.has(l));
    if (!left.length) { const last = [...u].pop(); u.clear(); left = lines.length > 1 ? lines.filter((l) => l !== last) : [...lines]; }
    const l = pick(left);
    u.add(l);
    return l;
  }
}
