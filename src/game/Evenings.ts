import * as THREE from 'three';
import type { Npc } from '../entities/Npc';
import type { VoxelWorld } from '../world/VoxelWorld';
import type { Door } from '../world/Doors';
import { B, isSolid } from '../world/blocks';
import { doorwayOf, type Doorway } from './Crowd';

// Going home at night (docs/LIVING_WORLD.md, milestone 1c). Most of the named people in a town have a bedtime.
// When it comes they walk to the nearest front door they can really get to, and go in by it, and in the morning they come
// out of it and go back to where they stand. Nobody's ever out of reach: anyone a quest of yours wants stays where they
// are, so do shopkeepers and whoever's on watch, and you can knock for the rest. They won't thank you.

export interface EveningsHost {
  people: () => Npc[];
  player: () => THREE.Vector3;
  hour: () => number;
  voxels: VoxelWorld;
  doors: () => Iterable<Door>;
  /** Wanted tonight: a quest's mark over them, or a quest on the go that points at them. */
  wanted: (n: Npc) => boolean;
  /** Keeps a shop, a bank, a stable, a table of cards. */
  trades: (id: string) => boolean;
  /** A film, a scene, an event that wants the street full. */
  hush: () => boolean;
  say: (at: THREE.Vector3, text: string) => void;
  knocked: () => void;
}

/** What you get for knocking. */
const GOT_UP = ['I was asleep. I was, though.', 'Do you know what time it is? I don’t. That’s how late it is.', 'If it’s the roof again, it can wait till it’s light.', 'Somebody had better be dead. Not really. Who’s dead?', 'I’ve got one boot on. Talk quick.', 'You could have tried the morning. It’s very good, the morning.', 'I’m up. I’m up. What’s burning?', 'I thought you were the cat.', 'It’s you. I might have known it’d be somebody.', 'Come on, then. I’d only just got warm.', 'Keep your voice down. There’s people in there who like me.', 'No, no. I like standing on a step in the dark.', 'Is it raining? It had better not be raining as well.', 'Well, I’m awake now. Out with it.'];

/** Whose work is at night, or who'd never leave it. */
const UP_ALL_NIGHT = /guard|watch|sentr|patrol|lookout|warden|constable|night|innkeep|landlord|landlady|tavern|barkeep|potboy|\binn\b|ferry|harbour ?master|lamplight|lighthouse|light keeper|baker|healer|physic|nurse|gaoler|jailer|captain|soldier|sergeant|corporal|marshal|stable|ostler|\bpost\b|\bbank|counting house|smuggl|thief|outlaw|bandit|ghost|drunk|astronom|\bstars?\b|prison|waiting|aboard|\bcrew\b|monk|pilgrim|\bcamp\b/i;
const hash = (s: string, k: number): number => { let h = 2166136261 ^ k; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
/** Steps out from where they stand before they give a door up. */
const REACH = 34, MOST = 2600;

interface Way { path: [number, number][]; door: Doorway }

export class Evenings {
  private way = new Map<string, Way | null>();
  private lookT = 0;
  /** Got up by somebody knocking: up for a while, and then back to bed. */
  private roused = new Map<string, number>();
  private now = 0;

  constructor(private readonly host: EveningsHost) {}

  /** When they go in and when they're up again, in hours; null for somebody who stays out. */
  private hours(n: Npc): [to: number, up: number] | null {
    const d = n.def, s = d.schedule[0];
    if (d.schedule.length > 1 || d.aboard || d.sways || d.sunk || s.indoors || s.deck !== undefined || s.play) return null;
    if (hash(d.id, 7) > 0.86 || UP_ALL_NIGHT.test(d.title) || this.host.trades(d.id)) return null;
    return [21 + hash(d.id, 1) * 2.4, 5.4 + hash(d.id, 2) * 1.5];
  }

  private asleep(n: Npc, hour: number): boolean { const h = this.hours(n); return !!h && (hour >= h[0] || hour < h[1]); }

  /** When each was last put in the world: you coming into a town at midnight find it in bed, and not on its way there. */
  private since = new Map<string, number>();
  private said = Math.floor(Math.random() * GOT_UP.length);

  /** Who's indoors behind a door near here, to be knocked for. */
  knock(at: THREE.Vector3): { who: Npc; pos: THREE.Vector3; use: () => void } | null {
    let best: { who: Npc; pos: THREE.Vector3; use: () => void } | null = null, bd = 2.2;
    for (const n of this.host.people()) {
      if (!n.inside) continue;
      const w = this.way.get(n.id); if (!w) continue;
      const d = Math.hypot(w.door.x - at.x, w.door.z - at.z);
      if (d < bd && Math.abs(w.door.y - at.y) < 2.5) { bd = d; best = { who: n, pos: new THREE.Vector3(w.door.x, w.door.y + 1.2, w.door.z), use: () => { this.roused.set(n.id, this.now + 75); this.comeOut(n, w, true); this.host.knocked(); this.host.say(n.pos, GOT_UP[this.said++ % GOT_UP.length]); } }; }
    }
    return best;
  }

  /** Somebody asleep in the house you're standing in: just in from their own front door, or up above it. */
  within(at: THREE.Vector3): { id: string; name: string; at: THREE.Vector3 } | null {
    for (const n of this.host.people()) {
      const w = n.inside ? this.way.get(n.id) : null; if (!w) continue;
      const dx = at.x - w.door.x, dz = at.z - w.door.z, inn = -(dx * w.door.nx + dz * w.door.nz), side = Math.abs(dx * w.door.nz - dz * w.door.nx);
      if (inn > 0.9 && inn < 9 && side < 6 && at.y > w.door.y - 1.5 && at.y < w.door.y + 8) return { id: n.id, name: n.def.name, at: new THREE.Vector3(w.door.x - w.door.nx * 4, w.door.y + 2.2, w.door.z - w.door.nz * 4) };
    }
    return null;
  }

  /** Out on the step, or off back to where they stand. */
  private comeOut(n: Npc, w: Way, step: boolean): void {
    const out = w.path[w.path.length - 1];
    if (n.inside) { n.inside = false; n.pos.set(w.door.x - w.door.nx * 0.3, w.door.y, w.door.z - w.door.nz * 0.3); }
    n.bed = { route: step ? [out] : [...w.path].reverse(), then: step ? 'step' : 'post', face: [out[0] + w.door.nx * 3, out[1] + w.door.nz * 3] };
  }

  /** Just placed (you've come into town, or loaded in): if it's gone bedtime they're already in. */
  settle(n: Npc): void {
    n.bed = null; n.inside = false; this.since.set(n.id, this.now);
    if (!this.asleep(n, this.host.hour()) || this.host.wanted(n)) return;
    const w = this.find(n);
    if (w) { n.inside = true; n.pos.set(w.door.x, w.door.y, w.door.z); }
  }

  update(dt: number): void {
    this.now += dt;
    if ((this.lookT -= dt) > 0) return;
    this.lookT = 0.35;
    const hour = this.host.hour(), P = this.host.player(), hush = this.host.hush();
    let asks = 1;
    for (const n of this.host.people()) {
      if (!n.placed || (!n.inside && !n.bed && (n.talking || n.stage || n.override))) continue;
      const near = Math.hypot(n.pos.x - P.x, n.pos.z - P.z) < 90;
      if (!near && !n.inside && !n.bed) continue;
      const bed = this.asleep(n, hour) && !hush && !n.stage && (this.roused.get(n.id) ?? 0) < this.now && !this.host.wanted(n);
      if (bed) {
        if (n.inside || n.bed?.then === 'in' || n.talking) continue;
        let w = this.way.get(n.id);
        if (w === undefined) { if (asks-- <= 0) continue; w = this.find(n); }
        if (!w) continue;
        // (too far off to be seen going, or only just here: they've gone)
        if (this.now - (this.since.get(n.id) ?? 0) < 9 || Math.hypot(n.pos.x - P.x, n.pos.z - P.z) > 48) { n.bed = null; n.inside = true; n.pos.set(w.door.x, w.door.y, w.door.z); continue; }
        // (from the step, they're only a pace from it)
        n.bed = { route: n.bed?.then === 'step' ? [[w.door.x, w.door.z]] : [...w.path, [w.door.x, w.door.z]], then: 'in' };
      } else if (n.inside || n.bed?.then === 'in' || (n.bed?.then === 'step' && (this.roused.get(n.id) ?? 0) < this.now)) {
        const w = this.way.get(n.id);
        if (w) this.comeOut(n, w, !!n.stage); else { n.inside = false; n.bed = null; }
        if (n.stage) { n.inside = false; n.bed = null; n.place(hour); }
      }
    }
  }

  /** The nearest front door they can walk to from where they stand, and the way there; remembered for as long as the game's open. */
  private find(n: Npc): Way | null {
    const V = this.host.voxels, s = n.def.schedule[0], x0 = Math.floor(s.at[0]), z0 = Math.floor(s.at[1]), y0 = n.pos.y;
    const from = n.inside ? null : y0;
    if (from === null) return this.way.get(n.id) ?? null;
    const doors = [...this.host.doors()].filter((d) => !d.locked && (d.role ?? 'home') === 'home' && Math.hypot(d.hinge.x - s.at[0], d.hinge.z - s.at[1]) < REACH && Math.abs(d.hinge.y - y0) < 8).map(doorwayOf);
    // (somebody under a roof already is at home, or at work, and stays there)
    let roofed = false; for (let y = Math.ceil(y0) + 2; y < y0 + 9; y++) if (isSolid(V.get(x0, y, z0))) { roofed = true; break; }
    const done = (w: Way | null): Way | null => { this.way.set(n.id, w); return w; };
    if (!doors.length) { this.later(n); return null; }
    if (roofed) return done(null);
    const goal = new Map<string, Doorway>();
    for (const d of doors) for (const r of [0.9, 1.5]) goal.set(Math.floor(d.x + d.nx * r) + ',' + Math.floor(d.z + d.nz * r), d);
    const clear = (x: number, y: number, z: number): number | null => {
      const g = V.groundBelow(x + 0.5, y + 1.3, z + 0.5);
      if (Math.abs(g - y) > 1.05 || V.get(x, g, z) === B.Water || isSolid(V.get(x, g, z)) || isSolid(V.get(x, g + 1, z)) || V.get(x, g, z) === B.Barrier) return null;
      return g;
    };
    const seen = new Map<string, { y: number; from: string | null }>(), q: [number, number, number][] = [[x0, Math.round(y0), z0]];
    seen.set(x0 + ',' + z0, { y: Math.round(y0), from: null });
    for (let i = 0; i < q.length && i < MOST; i++) {
      const [x, y, z] = q[i], k = x + ',' + z, d = goal.get(k);
      if (d && Math.abs(d.y - y) < 1.6) {
        const cells: [number, number][] = []; let c: string | null = k;
        while (c) { const [cx, cz] = c.split(',').map(Number); cells.unshift([cx + 0.5, cz + 0.5]); c = seen.get(c)!.from; }
        // (only the corners: nobody walks home a square at a time)
        const path = cells.filter((p, j) => j === cells.length - 1 || (j > 0 && (Math.sign(cells[j + 1][0] - p[0]) !== Math.sign(p[0] - cells[j - 1][0]) || Math.sign(cells[j + 1][1] - p[1]) !== Math.sign(p[1] - cells[j - 1][1]))));
        path.unshift([s.at[0], s.at[1]]);
        return done({ path, door: d });
      }
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
        const nx = x + dx, nz = z + dz, nk = nx + ',' + nz;
        if (seen.has(nk) || Math.abs(nx - x0) > REACH || Math.abs(nz - z0) > REACH) continue;
        const g = clear(nx, y, nz); if (g === null) continue;
        if (dx && dz && (clear(x + dx, y, z) === null || clear(x, y, z + dz) === null)) continue;
        seen.set(nk, { y: g, from: k }); q.push([nx, g, nz]);
      }
    }
    return done(null);
  }

  /** The town's doors may not be built yet: ask again in a while, and give up after a few. */
  private tries = new Map<string, number>();
  private later(n: Npc): void { const t = (this.tries.get(n.id) ?? 0) + 1; this.tries.set(n.id, t); if (t > 12) this.way.set(n.id, null); }
}
