import type * as THREE from 'three';
import { emoteById, type EmoteAnim } from '../data/emotes';
import { CUSTOMS, KNOWN, customAt, type Custom } from '../data/manners';

// Saying hello (data/manners.ts). Somebody does it at you as you go by; you do it back, and they're pleased; do the other thing, and they tell you.
// It knows the game only through its host. Kept in flags: mn:<place> how many you've greeted, ms:<place> you've seen them do it, mr:<place> you've done
// the thing you don't do.

/** Somebody stood near enough to answer: a named person, or anybody off the street. */
export interface Folk { key: object; pos: THREE.Vector3; /** Nothing in their hands, and not talking. */ free: boolean; do(anim: EmoteAnim, secs: number, wait: number): void }
export interface MannersHost {
  player(): THREE.Vector3; /** In a fight, a talk, a film, or in the saddle. */ hush(): boolean;
  /** Who's about, nearest first. */ folk(r: number): Folk[];
  flag(k: string): unknown; setFlag(k: string, v: unknown): void; persist(): void;
  say(at: THREE.Vector3, text: string): void; /** Everybody else holds their tongue for a bit. */ quiet(secs: number): void;
  system(t: string): void; standing(n: number): void; key(): string;
}
const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
const WORDS = ['', 'one person', 'two people', 'three people', 'four people', 'five people', 'six people', 'seven people'];

export class Manners {
  private t = 0; private rest = 6; private look = 0; private met = new WeakSet<object>(); private did = new WeakMap<object, number>();
  constructor(private readonly h: MannersHost) {}
  private n(c: Custom): number { return Number(this.h.flag('mn:' + c.id) ?? 0); }
  get here(): Custom | null { const p = this.h.player(); return customAt(p.x, p.z); }
  /** For the wheel: how they say it here, once you've noticed. */
  get hello(): { id: EmoteAnim; place: string } | null { const c = this.here; return c && (this.h.flag('ms:' + c.id) || this.n(c)) ? { id: c.hello, place: c.place } : null; }

  update(dt: number): void {
    this.t += dt; this.rest -= dt; if ((this.look -= dt) > 0) return; this.look = 0.5; if (this.rest > 0 || this.h.hush()) return; const c = this.here; if (!c) return;
    const f = this.h.folk(5.5).find((q) => q.free && this.t - (this.did.get(q.key) ?? -999) > 240); if (!f || Math.random() > 0.4) return;
    this.did.set(f.key, this.t); this.rest = 16 + Math.random() * 14; f.do(c.hello, c.hello === 'sit' || c.hello === 'kneel' ? 3.2 : 2.3, 0); const k = this.n(c);
    if (k >= KNOWN && Math.random() < 0.5) { this.h.say(f.pos, pick(c.back)); this.h.quiet(4); }
    if (!this.h.flag('ms:' + c.id)) { this.h.setFlag('ms:' + c.id, 1); this.h.system(this.h.flag('mnTold') ? `So that’s how they say hello in ${c.place}. You could do it back.` : `Somebody in ${c.place} has just said hello, the way they do it here. Do it back: press ${this.h.key()} twice. Every town has its own, and its own way of being rude.`); this.h.setFlag('mnTold', 1); }
  }

  /** You've made a gesture. True: they've answered it, and nobody needs to copy you. */
  saw(id: EmoteAnim): boolean {
    const c = this.here; if (!c) return false; const mid = (f: Folk) => this.t - (this.did.get(f.key) ?? -999) < 9 && !this.met.has(f.key); // (they've just said it to you, and they're waiting)
    const near = this.h.folk(8).filter((f) => f.free || mid(f)).slice(0, 3); if (!near.length) return false; const secs = (e: EmoteAnim) => emoteById(e)?.secs || 2.6;
    if (id === c.hello) {
      const before = this.n(c), fresh = near.filter((f) => !this.met.has(f.key)); near.forEach((f, i) => { f.do(c.hello, secs(c.hello), 0.4 + i * 0.35); this.met.add(f.key); this.did.set(f.key, this.t); }); this.rest = 14; this.h.say(near[0].pos, pick(c.back)); this.h.quiet(5);
      if (!fresh.length) return true; const now = before + fresh.length; this.h.setFlag('mn:' + c.id, now); this.h.setFlag('ms:' + c.id, 1); this.h.standing(2 * fresh.length);
      if (!before) this.h.system(`That’s how it’s done in ${c.place}. ${c.why} (Journal, Atlas, Manners)`);
      if (before < KNOWN && now >= KNOWN) { this.h.standing(40); this.h.system(`They’ve stopped counting you as a visitor in ${c.place}. Your standing’s gone up.`); const all = CUSTOMS.filter((q) => this.n(q) >= KNOWN).length; this.h.setFlag('mnKnown', all); if (all === CUSTOMS.length) this.h.system('There isn’t a town left that doesn’t know you’ve got manners.'); } this.h.persist(); return true;
    }
    if (id === c.rude) { const f = near[0]; f.do('shrug', 1.8, 0.3); this.h.say(f.pos, pick(c.tut)); this.h.quiet(6); this.rest = 12; if (!this.h.flag('mr:' + c.id)) { this.h.setFlag('mr:' + c.id, 1); this.h.system(`Not in ${c.place}. ${c.whyNot}`); this.h.persist(); } return true; }
    // anything else that's meant kindly gets a hello back, and that's how most people learn it
    if (emoteById(id)?.group === 'say') { near.forEach((f, i) => f.do(c.hello, secs(c.hello), 0.45 + i * 0.35)); this.h.setFlag('ms:' + c.id, 1); this.rest = 14; return true; } return false;
  }

  /** The journal's page. */
  view(): { known: number; of: number; rows: { place: string; how: string; why: string; not: string; whyNot: string; word: string; full: boolean }[]; more: number } {
    const seen = CUSTOMS.filter((c) => this.h.flag('ms:' + c.id) || this.h.flag('mr:' + c.id) || this.n(c)), rows = seen.map((c) => { const n = this.n(c), full = n >= KNOWN, r = !!this.h.flag('mr:' + c.id); return { place: c.place, how: this.h.flag('ms:' + c.id) || n ? c.how : '', why: n ? c.why : '', not: r || full ? c.not : '', whyNot: r || full ? c.whyNot : '', word: full ? 'One of their own' : n ? `Said to ${WORDS[n] ?? n}` : 'Not said it yet', full }; });
    return { known: seen.filter((c) => this.n(c) >= KNOWN).length, of: CUSTOMS.length, rows, more: CUSTOMS.length - seen.length };
  }
}
