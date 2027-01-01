import type { AudioSystem } from '../systems/Audio';
import { WORKS, YARD } from '../data/worksTime';
import type { Mark } from '../systems/placeVoices';
import { plan } from '../world/sites';

// Things that stand in the world and make a noise of their own, heard from where they stand (systems/placeVoices.ts makes
// the sounds). Nobody places these by hand: they're found from what's been built, so a new mill or a new crane has its
// voice the day it goes up. And the chapels strike at six, noon and six, each with a bell of its own.

interface Spot { kind: Mark; x: number; y: number; z: number; next: number }
/** How each sounds: seconds between, how loud, how much further than usual it carries; hands are needed (daytime only); it wants a dry day. */
const HOW: Record<Mark, { every: [number, number]; v: number; big: number; hands?: boolean; dry?: boolean; wind?: boolean }> = {
  mill: { every: [1.9, 2.3], v: 0.9, big: 1.2 }, wheel: { every: [2, 2.2], v: 0.9, big: 1 },
  pump: { every: [9, 26], v: 0.8, big: 0.7, hands: true }, loom: { every: [3.5, 8], v: 0.7, big: 0.6, hands: true }, crane: { every: [8, 22], v: 0.9, big: 1, hands: true },
  clock: { every: [4, 4], v: 0.6, big: 0.8 }, hive: { every: [3, 7], v: 0.9, big: 0.35, hands: true, dry: true }, forge: { every: [7, 20], v: 0.75, big: 1.1, hands: true },
  rig: { every: [3, 9], v: 0.9, big: 0.6 }, vat: { every: [5, 13], v: 0.8, big: 0.5, hands: true }, press: { every: [7, 18], v: 0.8, big: 0.6, hands: true },
  canvas: { every: [5, 15], v: 0.8, big: 0.6, wind: true }, tarps: { every: [7, 19], v: 0.6, big: 0.5, wind: true }, flag: { every: [5, 14], v: 0.8, big: 0.5, wind: true },
  hooter: { every: [9999, 9999], v: 1, big: 5 }, cog: { every: [2, 4], v: 0.6, big: 0.6, hands: true }, chain: { every: [7, 18], v: 0.8, big: 0.7 }, bellows: { every: [4, 9], v: 0.7, big: 0.6, hands: true },
  horn: { every: [18, 22], v: 1, big: 4 },
};
const OF: Record<string, Mark> = {
  sails: 'mill', waterwheel: 'wheel', pump: 'pump', loom: 'loom', crane: 'crane', clockHands: 'clock', beehive: 'hive', mcbeehive: 'hive', anvil: 'forge', boat: 'rig', ship: 'rig',
  dyeVat: 'vat', tanVat: 'vat', press: 'press', winePress: 'press', tent: 'canvas', bellTent: 'canvas', shadeSail: 'canvas', awning: 'tarps', banner: 'flag', bunting: 'flag', cog: 'cog',
  harbourChain: 'chain', bellows: 'bellows', lens: 'horn',
};
const CELL = 64, key = (x: number, z: number) => Math.floor(x / CELL) + ',' + Math.floor(z / CELL);

export class Soundmarks {
  private grid: Map<string, Spot[]> | null = null;
  private bells: { x: number; y: number; z: number; f: number }[] = [];
  private near: Spot[] = [];
  private look = 0;
  private t = 0;
  private hour = -1;
  constructor(private readonly audio: AudioSystem, private readonly more: () => { kind: Mark; x: number; y: number; z: number }[]) {}

  private gather(): Map<string, Spot[]> {
    const g = new Map<string, Spot[]>(), add = (kind: Mark, x: number, y: number, z: number) => { const k = key(x, z); (g.get(k) ?? g.set(k, []).get(k)!).push({ kind, x, y, z, next: this.t + Math.random() * HOW[kind].every[1] }); };
    for (const s of plan().sites) {
      let bell = false;
      for (const p of s.props as { t: string; x: number; y: number; z: number; altar?: boolean }[]) {
        const kind = OF[p.t];
        if (kind) add(kind, p.x, p.y + 1, p.z);
        // (an altar means a chapel over it, and a chapel means a bell)
        if (p.altar && !bell) { bell = true; let h = 7; for (const c of s.id) h = (h * 31 + c.charCodeAt(0)) >>> 0; this.bells.push({ x: p.x, y: p.y + 16, z: p.z, f: 150 * Math.pow(2, (h % 13) / 12) }); }
      }
    }
    for (const m of this.more()) add(m.kind, m.x, m.y, m.z);
    return g;
  }

  /** hour 0 to 24; rain and fog 0 to 1. */
  update(dt: number, p: { x: number; y: number; z: number }, hour: number, rain: number, fog: number, below: boolean): void {
    this.t += dt;
    if (!this.grid) this.grid = this.gather();
    const day = hour > 6.5 && hour < 19.5;
    if ((this.look -= dt) <= 0) {
      this.look = 1;
      // The nearest few, and no more than two of a kind, so a street of looms is a street of looms and not a factory
      const all: [number, Spot][] = [], n: Partial<Record<Mark, number>> = {};
      for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (const s of this.grid.get(key(p.x + i * CELL, p.z + j * CELL)) ?? []) {
        const d = Math.hypot(s.x - p.x, s.z - p.z), h = HOW[s.kind];
        if (d > 44 * h.big || Math.abs(s.y - p.y) > 24 * Math.max(1, h.big) || (h.hands && !day) || (h.dry && rain > 0.2) || (s.kind === 'horn' && fog < 0.35)) continue;
        all.push([d / h.big, s]);
      }
      all.sort((a, b) => a[0] - b[0]);
      this.near = [];
      for (const [, s] of all) { if (this.near.length >= 7) break; if ((n[s.kind] ?? 0) >= 2) continue; n[s.kind] = (n[s.kind] ?? 0) + 1; this.near.push(s); }
    }
    for (const s of this.near) {
      if (s.next > this.t) continue;
      const h = HOW[s.kind], late = s.next < this.t - 30;
      s.next = this.t + h.every[0] + Math.random() * (h.every[1] - h.every[0]) + (late ? Math.random() * h.every[0] : 0);
      if (!late) this.audio.mark(s.kind, s.x, s.y, s.z, h.v * (below ? 0.25 : 1), h.big);
    }
    // The hooter at Harrowgate Works goes for the two shifts, and by its own clocks (data/worksTime.ts)
    const H = YARD.hooter;
    if (this.hour >= 0 && !below && Math.hypot(H.x - p.x, H.z - p.z) < 260) for (const at of [6 - WORKS.fast / 60, 18 - WORKS.fast / 60]) if (this.hour < at && hour >= at && hour - this.hour < 1) this.audio.mark('hooter', H.x, H.y + 3, H.z, HOW.hooter.v, HOW.hooter.big);
    // Six, noon and six
    const was = this.hour; this.hour = hour;
    if (was >= 0 && !below) for (const at of [6, 12, 18]) if (was < at && hour >= at && hour - was < 1) for (const b of this.bells.map((q) => ({ q, d: Math.hypot(q.x - p.x, q.z - p.z) })).filter((q) => q.d < 210).sort((a, c) => a.d - c.d).slice(0, 2)) this.audio.strike(b.q.f, at === 12 ? 12 : 6, b.q.x, b.q.y, b.q.z);
  }
}
