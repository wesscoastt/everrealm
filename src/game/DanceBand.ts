import type * as THREE from 'three';
import { DANCE_BEAT, DANCE_BEATS, DANCE_TUNES, type EmoteAnim } from '../data/emotes';
import { partEvents, type NoteEvent } from '../data/tunes';
import type { AudioSystem } from '../systems/Audio';
import { realmNow } from '../world/clock';

// The music people dance to (data/emotes.ts): each dance brings one instrument in, and they all play the same eight bars
// off the realm's clock, so a jig and a hornpipe next to each other are already in time and in tune. It's played from
// where the dancers are, so you hear a dance before you find it.

const LOOP = DANCE_BEAT * DANCE_BEATS * 1000, FAR = 38;
interface Part { events: NoteEvent[]; idx: number; loop: number; ch: { gain: GainNode; pan: StereoPannerNode } | null; quiet: number }

export class DanceBand {
  private parts = new Map<EmoteAnim, Part>();
  /** How loud it is where you are, 0 to 1: the score gives way to it. */
  loud = 0;
  constructor(private audio: AudioSystem, private ear: () => { pos: THREE.Vector3; right: THREE.Vector3 }) {}

  /** Every frame, with everybody who's dancing. */
  update(dancers: { emote: EmoteAnim; pos: THREE.Vector3 }[]): void {
    this.loud = 0;
    const ctx = this.audio.ctx, I = this.audio.instruments;
    if (!ctx || !I) return;
    const e = this.ear(), now = realmNow(), best = new Map<EmoteAnim, { d: number; pan: number }>();
    for (const w of dancers) {
      if (!DANCE_TUNES[w.emote]) continue;
      const dx = w.pos.x - e.pos.x, dz = w.pos.z - e.pos.z, d = Math.hypot(dx, dz, w.pos.y - e.pos.y), h = best.get(w.emote);
      if (d < FAR && (!h || d < h.d)) best.set(w.emote, { d, pan: d < 1 ? 0 : Math.max(-0.7, Math.min(0.7, (dx * e.right.x + dz * e.right.z) / d)) });
    }
    for (const [id, at] of best) {
      const T = DANCE_TUNES[id]!;
      let p = this.parts.get(id);
      const loop = Math.floor(now / LOOP);
      if (!p) { const events = partEvents(T.tune, T.part, T.voice); p = { events, idx: events.findIndex((ev) => loop * LOOP + ev.t * 1000 >= now), loop, ch: I.channel(), quiet: 0 }; if (p.idx < 0) { p.idx = 0; p.loop++; } p.ch!.gain.gain.value = 0; this.parts.set(id, p); }
      p.quiet = 0;
      const g = Math.pow(Math.max(0, 1 - Math.max(0, at.d - 4) / (FAR - 4)), 1.6);
      this.loud = Math.max(this.loud, g);
      p.ch!.gain.gain.setTargetAtTime(g * T.vol, ctx.currentTime, 0.12); p.ch!.pan.pan.setTargetAtTime(at.pan, ctx.currentTime, 0.12);
      for (let n = 0; n < 40; n++) {
        const ev = p.events[p.idx];
        if (!ev) { p.idx = 0; p.loop++; continue; }
        const due = p.loop * LOOP + ev.t * 1000;
        if (due > now + 260) break;
        if (due >= now - 50) I.note(T.voice, ctx.currentTime + Math.max(0, (due - now) / 1000), ev.m, ev.dur * 0.92, 0.8, p.ch!.gain);
        p.idx++;
      }
    }
    // (nobody's dancing that one now: it fades, and goes)
    for (const [id, p] of this.parts) if (!best.has(id)) {
      if (!p.quiet) { p.quiet = now; p.ch?.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.12); }
      else if (now - p.quiet > 900) { p.ch?.pan.disconnect(); p.ch?.gain.disconnect(); this.parts.delete(id); }
    }
  }
}
