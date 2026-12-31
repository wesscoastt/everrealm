import * as THREE from 'three';
import type { VoxelWorld } from '../world/VoxelWorld';
import { BIG, FISH, fishGeo, jellyGeo, seaMaterial, seaMesh } from '../world/seaModels';
import { swellAt, swellSize } from '../world/swell';
import { SEA_TOP, climateAt, depthAt, type Climate, type SeaBed } from './SeaBed';

// The sea alive (owner 2026-11-13: "add more sea life and sea variation in aesthetic etc"; rebuilt 2026-12-23: "improve
// under water visuals and life"). Around you wherever there's water deep enough: fish of the place in schools that hold
// together, turn from the shore and part round you; clownfish in the anemones; turtles, rays, seals and crabs; a shark
// keeping its distance in deep water; dolphins breaking the surface, now and then a whale, and jellyfish by night and
// in warm water. Each sea its own, and the rivers and lakes theirs. None of it is fought or caught; it's put about the
// player and taken away again as you go (like the birds, game/Birds.ts).

const SCHOOLS: Record<Climate, string[]> = {
  warm: ['sergeant', 'tang', 'angel', 'parrot', 'anthias', 'anthias'],
  temperate: ['mackerel', 'bass', 'wrasse', 'pollack', 'mackerel'],
  cold: ['herring', 'herring', 'cod', 'redfish'],
  fresh: ['minnow', 'minnow', 'perch', 'trout', 'pike'],
};
/** The big ones: the least water they want, how fast, how rare, how near the bed (0..1), and how many at once. */
interface BigKind { seas: Climate[]; deep: number; pace: number; odds: number; low: number; most: number; size: [number, number]; beat: number }
const BIGS: Record<string, BigKind> = {
  turtle: { seas: ['warm'], deep: 3, pace: 0.75, odds: 0.3, low: 0.5, most: 2, size: [0.9, 1.3], beat: 2.0 },
  ray: { seas: ['warm', 'temperate'], deep: 4, pace: 1.15, odds: 0.2, low: 0.85, most: 2, size: [0.9, 1.6], beat: 2.0 },
  seal: { seas: ['cold', 'temperate'], deep: 3, pace: 1.7, odds: 0.22, low: 0.4, most: 2, size: [0.9, 1.15], beat: 5.0 },
  shark: { seas: ['warm', 'temperate'], deep: 8, pace: 1.6, odds: 0.05, low: 0.5, most: 1, size: [0.85, 1.25], beat: 3.2 },
};
const JELLY_COLOURS: Record<Climate, string> = { warm: '#6af0e8', temperate: '#e8a8f0', cold: '#c8d8ff', fresh: '#c8d8ff' };
const TOP = SEA_TOP + 0.86; // the surface itself

interface School {
  kind: string; mesh: THREE.InstancedMesh; n: number; x: number; y: number; z: number; head: number; turn: number; look: number; depth: number; want: number; grow: number; gone: boolean;
  home?: THREE.Vector3; slot: Float32Array; pos: Float32Array; vel: Float32Array;
}
interface Beast { kind: string; x: number; y: number; z: number; head: number; pitch: number; roll: number; turn: number; look: number; depth: number; size: number; grow: number; t0: number; beat: number }
interface Pod { swim?: { every: number; at: number; pitch: number; out: boolean; size: number }[]; n: number; x: number; z: number; heading: number; t0: number }
interface Whale { spout: THREE.Points; x: number; z: number; heading: number; t0: number; song: number }
interface Jelly { x: number; y: number; z: number; seed: number; size: number }
interface Crab { x: number; y: number; z: number; head: number; go: number; t: number }

export class SeaLife {
  private schools: School[] = [];
  private beasts: Beast[] = [];
  private pods: Pod[] = [];
  private whale: Whale | null = null;
  private jellies: Jelly[] = [];
  private crabs: Crab[] = [];
  private t = 0;
  private lookT = 0;
  private frame = 0;
  private readonly time = { value: 0 };
  private readonly swim: THREE.MeshLambertMaterial;
  private readonly geos = new Map<string, THREE.BufferGeometry>();
  private readonly pool = new Map<string, THREE.InstancedMesh>();
  private jelly!: THREE.InstancedMesh; private below = false;
  private readonly jellyMat: THREE.MeshLambertMaterial;
  /** Bubbles let go in the world, and what the great ones say: set by the game. */
  bubble: (x: number, y: number, z: number, n: number) => void = () => {};
  /** Something breaking the surface, this big. */
  splash: (x: number, y: number, z: number, n: number) => void = () => {};
  voice: (name: 'whaleSong' | 'dolphinClicks', x: number, y: number, z: number) => void = () => {};

  constructor(private readonly scene: THREE.Scene, private readonly voxels: VoxelWorld, private readonly bed: SeaBed) {
    this.swim = seaMaterial('swim', this.time, { freq: 9 });
    this.jellyMat = seaMaterial('swim', this.time, { freq: 1.8, glass: 0.62 });
  }

  private beastMesh(kind: string, max: number, beat: number): THREE.InstancedMesh {
    let m = this.pool.get(kind);
    if (!m) { m = seaMesh(BIG[kind](), seaMaterial('swim', this.time, { freq: beat }), max); this.pool.set(kind, m); this.scene.add(m); }
    return m;
  }
  private findWater(p: THREE.Vector3, near: number, far: number, minDepth: number): { x: number; z: number; d: number } | null {
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * Math.PI * 2, r = near + Math.random() * (far - near), x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r, d = depthAt(this.voxels, x, z);
      if (d >= minDepth) return { x, z, d };
    }
    return null;
  }

  update(dt: number, player: THREE.Vector3, night: number, under = false): void {
    this.t += dt; this.time.value = this.t; this.frame++;
    if ((this.lookT -= dt) <= 0) { this.lookT = under ? 0.8 : 1.6; this.populate(player, night, under); }
    this.moveSchools(dt, player);
    this.moveBeasts(dt, player, under);
    this.movePods(dt, player, under);
    this.moveWhale(dt, player, under);
    this.below = under; this.moveJellies(player, night);
    this.moveCrabs(dt, player);
    if (under && this.bed.breathers.length && Math.random() < dt * 0.9) {
      const b = this.bed.breathers[Math.floor(Math.random() * this.bed.breathers.length)];
      if (Math.hypot(b.x - player.x, b.z - player.z) < 16) this.bubble(b.x, b.y, b.z, 2 + Math.floor(Math.random() * 4));
    }
  }

  /** What's too far is taken away, and new life put where there's water for it. */
  private populate(p: THREE.Vector3, night: number, under: boolean): void {
    const far = (o: { x: number; z: number }, r: number) => Math.hypot(o.x - p.x, o.z - p.z) > r;
    this.schools = this.schools.filter((s) => {
      if (!far(s, s.home ? 26 : 46) && !(s.home && !this.bed.anemones.some((a) => a.distanceToSquared(s.home!) < 0.1))) return true;
      this.scene.remove(s.mesh); s.mesh.dispose(); s.mesh.geometry.dispose(); return false;
    });
    this.beasts = this.beasts.filter((b) => !far(b, 60));
    this.pods = this.pods.filter((q) => !far(q, 140));
    if (this.whale && far(this.whale, 220)) { this.scene.remove(this.whale.spout); this.whale.spout.geometry.dispose(); this.whale = null; }
    this.jellies = this.jellies.filter((j) => !far(j, 40));
    this.crabs = this.crabs.filter((c) => !far(c, 28));
    const near = this.findWater(p, 3, 34, 1);
    if (!near) return;
    const cl = climateAt(near.x, near.z);
    const roaming = this.schools.filter((s) => !s.home).length;
    if (roaming < (under ? 8 : 5)) { const at = this.findWater(p, 10, 34, 2); if (at) this.addSchool(at, climateAt(at.x, at.z)); }
    // A clownfish or three to an anemone
    if (this.schools.length - roaming < 5) for (const a of this.bed.anemones) if (Math.hypot(a.x - p.x, a.z - p.z) < 20 && !this.schools.some((s) => s.home && s.home.distanceToSquared(a) < 0.1)) { this.addHome(a); break; }
    for (const [kind, k] of Object.entries(BIGS)) {
      if (!k.seas.includes(cl) || Math.random() > k.odds * (under ? 0.6 : 0.3) || this.beasts.filter((b) => b.kind === kind).length >= k.most) continue;
      const at = this.findWater(p, 16, 34, k.deep);
      if (at) this.beasts.push({ kind, x: at.x, z: at.z, y: SEA_TOP - at.d + 1 + (at.d - 1) * (1 - k.low) * 0.7 + 0.5, head: Math.random() * 6.28, pitch: 0, roll: 0, turn: 0, look: 0, depth: at.d, size: k.size[0] + Math.random() * (k.size[1] - k.size[0]), grow: 0, t0: this.t + Math.random() * 20, beat: k.beat });
    }
    if (cl !== 'fresh') {
      if (this.pods.length < 1 && Math.random() < 0.2) { const at = this.findWater(p, 30, 90, 5); if (at) this.pods.push({ n: 2 + Math.floor(Math.random() * 3), x: at.x, z: at.z, heading: Math.random() * 6.28, t0: this.t }); }
      if (!this.whale && Math.random() < 0.05) this.addWhale(p);
      const cap = night > 0.5 || cl === 'warm' ? 9 : 3;
      if (this.jellies.length < cap && Math.random() < 0.6) { const at = this.findWater(p, 8, 28, 2); if (at) { this.jellies.push({ x: at.x, y: SEA_TOP - Math.min(at.d - 1, 0.4 + Math.random() * 4), z: at.z, seed: Math.random() * 10, size: 0.6 + Math.random() * 0.9 }); this.jellyMat.emissive.set(JELLY_COLOURS[cl]); this.jellyMat.color.set(JELLY_COLOURS[cl]); } }
      if (this.crabs.length < 5) { const at = this.findWater(p, 6, 22, 1); if (at && at.d < 14) this.crabs.push({ x: at.x, y: SEA_TOP - at.d + 1, z: at.z, head: Math.random() * 6.28, go: 0, t: Math.random() * 3 }); }
    }
  }

  private fishMesh(kind: string, n: number): THREE.InstancedMesh {
    let g = this.geos.get(kind);
    if (!g) { g = kind === 'clown' ? fishGeo({ long: 0.17, tall: 0.095, wide: 0.05, fin: '#f08a2a', tail: 'fan', paint: (_x, _u, z) => Math.abs(z - 0.26) < 0.05 || Math.abs(z - 0.02) < 0.06 || Math.abs(z + 0.24) < 0.04 ? '#ffffff' : '#f2721c' }) : fishGeo(FISH[kind].look); this.geos.set(kind, g); }
    const mesh = seaMesh(g.clone(), this.swim, n);
    mesh.count = n; this.scene.add(mesh);
    return mesh;
  }
  private makeSchool(kind: string, n: number, x: number, y: number, z: number, d: number, home?: THREE.Vector3): void {
    const slot = new Float32Array(n * 4), pos = new Float32Array(n * 3), vel = new Float32Array(n * 3), L = kind === 'clown' ? 0.17 : FISH[kind].look.long, R = home ? 0.35 : Math.cbrt(n) * L * 1.7 + 0.25;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, u = Math.random() * 2 - 1, r = Math.cbrt(Math.random()) * R, s = Math.sqrt(1 - u * u);
      slot.set([Math.cos(a) * s * r, u * r * 0.55, Math.sin(a) * s * r * 1.6, 0.85 + Math.random() * 0.3], i * 4);
      pos.set([x + slot[i * 4], y + slot[i * 4 + 1], z + slot[i * 4 + 2]], i * 3);
    }
    this.schools.push({ kind, mesh: this.fishMesh(kind, n), n, x, y, z, head: Math.random() * 6.28, turn: 0, look: 0, depth: d, want: y, grow: 0, gone: false, home, slot, pos, vel });
  }
  private addSchool(at: { x: number; z: number; d: number }, cl: Climate): void {
    const pal = SCHOOLS[cl], kind = pal[Math.floor(Math.random() * pal.length)], f = FISH[kind];
    if (this.schools.filter((s) => s.kind === kind).length > 1) return;
    if (at.d < 3 && f.look.long > 0.45) return;
    const n = f.school[0] + Math.floor(Math.random() * (f.school[1] - f.school[0] + 1));
    this.makeSchool(kind, at.d < 4 ? Math.ceil(n * 0.6) : n, at.x, SEA_TOP - at.d + 1 + Math.max(0.5, (at.d - 1.5) * (1 - f.low) * Math.random() + 0.6), at.z, at.d);
  }
  private addHome(a: THREE.Vector3): void { this.makeSchool('clown', 1 + Math.floor(Math.random() * 3), a.x, a.y + 0.15, a.z, 4, a); }

  private readonly M = new THREE.Matrix4(); private readonly Q = new THREE.Quaternion(); private readonly E = new THREE.Euler(0, 0, 0, 'YXZ'); private readonly P = new THREE.Vector3(); private readonly S = new THREE.Vector3();
  private put(m: THREE.InstancedMesh, i: number, x: number, y: number, z: number, yaw: number, pitch: number, roll: number, size: number): void {
    m.setMatrixAt(i, this.M.compose(this.P.set(x, y, z), this.Q.setFromEuler(this.E.set(pitch, yaw, roll)), this.S.setScalar(Math.max(0.001, size))));
  }

  /** Each school goes its own way as one, turning from the shore; each fish makes for its place in it, and away from you. */
  private moveSchools(dt: number, me: THREE.Vector3): void {
    const step = Math.min(dt, 0.05);
    for (const s of this.schools) {
      s.grow = Math.min(1, s.grow + dt * 0.8);
      const pace = s.home ? 0 : FISH[s.kind].pace;
      if (!s.home) {
        if ((s.look -= dt) <= 0) {
          s.look = 0.35 + Math.random() * 0.3;
          const ahead = depthAt(this.voxels, s.x + Math.sin(s.head) * (3 + pace * 2), s.z + Math.cos(s.head) * (3 + pace * 2)), here = depthAt(this.voxels, s.x, s.z);
          if (here) s.depth = here;
          const need = FISH[s.kind].look.long > 0.45 ? 3 : 2;
          if (ahead < need) { if (Math.abs(s.turn) < 1) s.turn = (Math.random() < 0.5 ? -1 : 1) * 1.6; } else s.turn = s.turn * 0.6 + (Math.random() - 0.5) * 0.7;
          const floor = SEA_TOP - Math.min(s.depth, ahead || s.depth) + 1, room = Math.max(0.3, TOP - 0.7 - floor), low = FISH[s.kind].low;
          s.want = floor + Math.min(room, 0.45 + (room - 0.45) * (1 - low) * (0.5 + 0.5 * Math.sin(this.t * 0.13 + s.slot[0] * 9)));
        }
        s.head += s.turn * dt; s.x += Math.sin(s.head) * pace * dt; s.z += Math.cos(s.head) * pace * dt; s.y += (s.want - s.y) * Math.min(1, dt * 0.5);
      }
      const sh = Math.sin(s.head), ch = Math.cos(s.head), P = s.pos, W = s.vel, trough = swellSize(s.x, s.z) * 0.85; // (under the lowest of the waves)
      for (let i = 0; i < s.n; i++) {
        const a = i * 3, b = i * 4, w = this.t * 0.6 + s.slot[b + 3] * 40;
        const sx = s.slot[b] + Math.sin(w) * 0.14, sy = s.slot[b + 1] + Math.sin(w * 1.3 + 2) * 0.1, sz = s.slot[b + 2] + Math.cos(w * 0.8) * 0.16;
        const tx = s.x + sx * ch + sz * sh, ty = s.y + sy, tz = s.z - sx * sh + sz * ch;
        // toward its place, going along with the rest
        let ax = (tx - P[a]) * 3.2 + (sh * pace - W[a]) * 2.4, ay = (ty - P[a + 1]) * 3.0 - W[a + 1] * 2.6, az = (tz - P[a + 2]) * 3.2 + (ch * pace - W[a + 2]) * 2.4;
        const dx = P[a] - me.x, dy = P[a + 1] - (me.y + 0.9), dz = P[a + 2] - me.z, d2 = dx * dx + dy * dy + dz * dz, fear = s.home ? 1.1 : 2.6;
        if (d2 < fear * fear) { const d = Math.sqrt(d2) || 0.01, k = (fear - d) / d * (s.home ? 12 : 26); ax += dx * k; ay += dy * k * 0.5; az += dz * k; }
        W[a] += ax * step; W[a + 1] += ay * step; W[a + 2] += az * step;
        const v = Math.hypot(W[a], W[a + 1], W[a + 2]), most = 5.5; if (v > most) { const k = most / v; W[a] *= k; W[a + 1] *= k; W[a + 2] *= k; }
        P[a] += W[a] * step; P[a + 1] = Math.min(TOP - 0.3 - trough, P[a + 1] + W[a + 1] * step); P[a + 2] += W[a + 2] * step;
        // (a rise in the bed: over it, not through it)
        if ((i + this.frame) % 6 === 0 && !this.voxels.isWater(P[a], P[a + 1] - 0.12, P[a + 2])) { P[a + 1] += 0.16; W[a + 1] = Math.max(W[a + 1], 0.8); }
        const flat = Math.hypot(W[a], W[a + 2]), yaw = flat > 0.12 ? Math.atan2(W[a], W[a + 2]) : s.head + Math.sin(w) * 0.8;
        this.put(s.mesh, i, P[a], P[a + 1], P[a + 2], yaw, -Math.atan2(W[a + 1], Math.max(flat, 0.35)) * 0.7, 0, s.slot[b + 3] * s.grow);
      }
      s.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  private moveBeasts(dt: number, me: THREE.Vector3, under: boolean): void {
    const used = new Map<string, number>();
    for (const b of this.beasts) {
      const k = BIGS[b.kind], dist = Math.hypot(me.x - b.x, me.z - b.z), toMe = Math.atan2(me.x - b.x, me.z - b.z);
      b.grow = Math.min(1, b.grow + dt * 0.7);
      let turn = 0, wantY = b.y;
      if ((b.look -= dt) <= 0) { b.look = 0.4 + Math.random() * 0.3; const h = depthAt(this.voxels, b.x, b.z); if (h) b.depth = h; const a = depthAt(this.voxels, b.x + Math.sin(b.head) * 5, b.z + Math.cos(b.head) * 5); if (a < k.deep) { if (Math.abs(b.turn) < 0.6) b.turn = Math.random() < 0.5 ? -1.1 : 1.1; } else b.turn = b.turn * 0.5 + (Math.random() - 0.5) * 0.45; }
      turn = b.turn;
      const floor = SEA_TOP - b.depth + 1, room = Math.max(0.4, TOP - 0.8 - floor), wave = 0.5 + 0.5 * Math.sin((this.t + b.t0) * 0.11);
      wantY = floor + 0.45 + (room - 0.45) * (1 - k.low) * (0.4 + wave);
      const ease = (goal: number, rate: number) => { const e = Math.atan2(Math.sin(goal - b.head), Math.cos(goal - b.head)); return Math.max(-rate, Math.min(rate, e * 1.6)); };
      if (Math.abs(b.turn) < 0.6) {
        // A seal comes to look at you, and goes round you; a shark keeps its distance
        if (b.kind === 'seal' && under && dist < 20) { turn = ease(dist > 4 ? toMe : toMe + 1.7, 1.8); wantY = me.y + 0.7 + Math.sin(this.t * 0.7 + b.t0) * 0.7; }
        else if (b.kind === 'shark' && dist < 24) turn = ease(dist < 9 ? toMe + Math.PI : toMe + 1.5, 0.7);
        else if (dist < 2.4) turn = ease(toMe + Math.PI, 1.4);
      }
      // (up for a breath now and then)
      if ((b.kind === 'seal' || b.kind === 'turtle') && (this.t + b.t0) % 38 < 6) wantY = TOP - 0.18;
      wantY = Math.min(TOP - 0.15 + swellAt(b.x, b.z), Math.max(floor + 0.4, wantY));
      const pace = k.pace * (b.kind === 'turtle' ? 0.8 + 0.35 * Math.sin(this.t * b.beat) : 1), vy = Math.max(-0.8, Math.min(0.8, (wantY - b.y) * 0.7));
      b.head += turn * dt; b.x += Math.sin(b.head) * pace * dt; b.z += Math.cos(b.head) * pace * dt; b.y += vy * dt;
      b.pitch += (-Math.atan2(vy, pace) * 0.8 - b.pitch) * Math.min(1, dt * 2); b.roll += (-turn * 0.45 - b.roll) * Math.min(1, dt * 2);
      const m = this.beastMesh(b.kind, k.most, k.beat), i = used.get(b.kind) ?? 0;
      if (i < k.most) { this.put(m, i, b.x, b.y, b.z, b.head, b.pitch, b.roll, b.size * b.grow); used.set(b.kind, i + 1); }
    }
    for (const kind of Object.keys(BIGS)) { const m = this.pool.get(kind); if (m) { m.count = used.get(kind) ?? 0; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; } }
  }

  /** Dolphins: swimming on together, each one breaking the surface in its own leap. */
  private movePods(dt: number, me: THREE.Vector3, under: boolean): void {
    if (!this.pods.length) { const m = this.pool.get('dolphin'); if (m) m.count = 0; return; }
    const m = this.beastMesh('dolphin', 5, 4.5); let i = 0;
    for (const p of this.pods) {
      const k = this.t - p.t0;
      p.x += Math.sin(p.heading) * dt * 5.2; p.z += Math.cos(p.heading) * dt * 5.2;
      if (depthAt(this.voxels, p.x + Math.sin(p.heading) * 8, p.z + Math.cos(p.heading) * 8) < 3) p.heading += dt * 1.2; // (round from the shore)
      else if (under && Math.hypot(p.x - me.x, p.z - me.z) > 22) { const g = Math.atan2(me.x - p.x, me.z - p.z) + 0.25, e = Math.atan2(Math.sin(g - p.heading), Math.cos(g - p.heading)); p.heading += Math.max(-0.5, Math.min(0.5, e)) * dt; } // (they come by to see who's swimming)
      if (under && Math.random() < dt * 0.06 && Math.hypot(p.x - me.x, p.z - me.z) < 45) this.voice('dolphinClicks', p.x, SEA_TOP - 1, p.z);
      const room = Math.min(2.3, Math.max(0.7, depthAt(this.voxels, p.x, p.z) - 1.3)), swim = p.swim ??= [];
      for (let j = 0; j < p.n && i < 5; j++, i++) {
        // Each to its own time: out in a true arc, in again nose first, and along under the surface till the next
        const d = swim[j] ??= { every: 5 + Math.random() * 2.4, at: j * 0.7 + Math.random(), pitch: 0, out: false, size: 0.92 + Math.random() * 0.2 };
        const turn = Math.floor((k + d.at) / d.every), c = k + d.at - turn * d.every, high = 0.7 + 1.25 * Math.abs(Math.sin(turn * 12.9 + j * 4.1 + p.t0)), air = 0.62 * Math.sqrt(high) + 0.3, out = c < air;
        let y: number, vy: number;
        if (out) { const u = c / air; y = 4 * high * u * (1 - u); vy = (4 * high * (1 - 2 * u)) / air; }
        else { const w = 1 - (2 * (c - air)) / (d.every - air); y = -room * (1 - w ** 6); vy = (-12 * room * w ** 5) / (d.every - air); }
        d.pitch += (-Math.atan2(vy, 5.2) - d.pitch) * Math.min(1, dt * 9);
        const off = (j - (p.n - 1) / 2) * 1.9, back = (j % 2) * 2.2 + j * 0.5, x = p.x + Math.cos(p.heading) * off - Math.sin(p.heading) * back, z = p.z - Math.sin(p.heading) * off - Math.cos(p.heading) * back, top = SEA_TOP + swellAt(x, z);
        if (out !== d.out) { d.out = out; if (k > 1 && Math.hypot(x - me.x, z - me.z) < 70) this.splash(x + Math.sin(p.heading) * 0.8, top, z + Math.cos(p.heading) * 0.8, out ? 8 : 18); }
        this.put(m, i, x, top - 0.12 + y, z, p.heading, d.pitch, 0, d.size);
      }
    }
    m.count = i; m.visible = i > 0; m.instanceMatrix.needsUpdate = true;
  }

  /** The whale: slow along under the surface, rolling up to blow every half minute or so. */
  private moveWhale(dt: number, me: THREE.Vector3, under: boolean): void {
    const w = this.whale, had = this.pool.get('whale');
    if (!w) { if (had) had.count = 0; return; }
    const m = this.beastMesh('whale', 1, 0.9), k = this.t - w.t0;
    w.x += Math.sin(w.heading) * dt * 1.6; w.z += Math.cos(w.heading) * dt * 1.6;
    if (depthAt(this.voxels, w.x + Math.sin(w.heading) * 20, w.z + Math.cos(w.heading) * 20) < 6) w.heading += dt * 0.3;
    const cyc = (k % 28) / 28, rise = cyc < 0.25 ? Math.sin((cyc / 0.25) * Math.PI) : 0, y = SEA_TOP - 3.4 + rise * 2.6 + swellAt(w.x, w.z);
    this.put(m, 0, w.x, y, w.z, w.heading, cyc < 0.25 ? -Math.cos((cyc / 0.25) * Math.PI) * 0.16 : 0, 0, 1);
    m.count = 1; m.visible = true; m.instanceMatrix.needsUpdate = true;
    (w.spout.material as THREE.PointsMaterial).opacity = cyc > 0.06 && cyc < 0.16 ? 0.75 * Math.sin(((cyc - 0.06) / 0.1) * Math.PI) : 0;
    w.spout.position.set(w.x + Math.sin(w.heading) * 5.2, y + 1.3, w.z + Math.cos(w.heading) * 5.2); w.spout.scale.y = Math.max(0.1, 0.5 + ((cyc - 0.06) / 0.1) * 1.5);
    if ((w.song -= dt) <= 0) { w.song = 16 + Math.random() * 14; if (under && Math.hypot(w.x - me.x, w.z - me.z) < 160) this.voice('whaleSong', w.x, y, w.z); }
  }
  private addWhale(p: THREE.Vector3): void {
    const at = this.findWater(p, 70, 160, 10); if (!at) return;
    const pts = new Float32Array(180);
    for (let i = 0; i < 60; i++) { const h = Math.random(); pts.set([(Math.random() - 0.5) * (0.3 + h * 1.4), h * 4, (Math.random() - 0.5) * (0.3 + h * 1.4)], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    const spout = new THREE.Points(g, new THREE.PointsMaterial({ color: '#eef4f8', size: 0.5, transparent: true, opacity: 0, depthWrite: false }));
    this.scene.add(spout);
    this.whale = { spout, x: at.x, z: at.z, heading: Math.random() * 6.28, t0: this.t, song: 4 };
  }

  /** Jellyfish: hanging and pulsing, drifting with the water, a glow to them by night. */
  private moveJellies(_me: THREE.Vector3, night: number): void {
    if (!this.jelly) { this.jelly = seaMesh(jellyGeo(), this.jellyMat, 12); this.scene.add(this.jelly); }
    this.jelly.renderOrder = this.below ? 58 : 1.5; // (from above, before the water, so it's seen through it)
    let i = 0;
    for (const j of this.jellies) {
      if (i >= 12) break;
      const beat = this.t * 1.8 + j.seed * 9, pulse = (Math.sin(beat) + 1) / 2, x = j.x + Math.sin(this.t * 0.12 + j.seed) * 1.5, z = j.z + Math.cos(this.t * 0.1 + j.seed * 3) * 1.5;
      this.jelly.setMatrixAt(i++, this.M.compose(this.P.set(x, Math.min(TOP - 0.5 * j.size, j.y + pulse * 0.35), z), this.Q.setFromEuler(this.E.set(Math.sin(this.t * 0.3 + j.seed) * 0.2, j.seed, Math.cos(this.t * 0.25 + j.seed) * 0.2)), this.S.set(j.size * (1 + pulse * 0.14), j.size * (1 - pulse * 0.16), j.size * (1 + pulse * 0.14))));
    }
    this.jelly.count = i; this.jelly.visible = i > 0; this.jelly.instanceMatrix.needsUpdate = true;
    this.jellyMat.emissiveIntensity = 0.1 + night * 0.3;
  }

  /** Crabs: a scuttle sideways, a stop, and off faster when you come near. */
  private moveCrabs(dt: number, me: THREE.Vector3): void {
    if (!this.crabs.length) { const m = this.pool.get('crab'); if (m) m.count = 0; return; }
    const m = this.beastMesh('crab', 6, 14); let i = 0;
    for (const c of this.crabs) {
      const near = Math.hypot(c.x - me.x, c.z - me.z) < 2.6;
      if ((c.t -= dt) <= 0 || (near && !c.go)) { c.go = near || Math.random() < 0.5 ? (near ? 1.6 : 0.6) * (Math.random() < 0.5 ? -1 : 1) : 0; c.t = c.go ? 0.7 + Math.random() : 1 + Math.random() * 4; if (Math.random() < 0.4) c.head = Math.random() * 6.28; }
      if (c.go) {
        const nx = c.x + Math.cos(c.head) * c.go * dt, nz = c.z - Math.sin(c.head) * c.go * dt, d = depthAt(this.voxels, nx, nz), y = SEA_TOP - d + 1;
        if (d > 0 && Math.abs(y - c.y) < 1.2) { c.x = nx; c.z = nz; c.y += (y - c.y) * Math.min(1, dt * 10); } else c.go = -c.go;
      }
      this.put(m, i++, c.x, c.y, c.z, c.head, 0, 0, 1);
    }
    m.count = i; m.visible = true; m.instanceMatrix.needsUpdate = true;
  }
}
