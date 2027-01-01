import { padWords } from '../ui/padWords';
import * as THREE from 'three';
import type { FestivalDef } from '../data/festivals';
import { utcDay } from '../data/calendar';
import { ITEMS } from '../data/items';
import { CAROLS, DRINKS, FIR, FROST_GAMES, FROST_PLAYS, GROUND, HEAPS, HEPZIBAH, POND, PRESENTS, PRESENT_AFTER, SECONDS, STANDS, TOYS, TOYSTALL, carolLanes, frostPrize, onPond, type Carol, type FrostGame } from '../data/frostGround';
import type { VoxelWorld } from '../world/VoxelWorld';
import { B, isLeaves, isSolid } from '../world/blocks';
import * as F from '../world/frostProps';
import * as P from '../world/props';
import { Humanoid, type Appearance } from '../entities/humanoid';
import type { Particles } from '../systems/Particles';
import type { Sfx } from '../systems/Audio';
import type { MapMarker } from '../ui/Hud';

// The Frostfair's ground at Hollin Ford (data/frostGround.ts): put up on the meadow east of the bridge while the
// Frostfair's on and you're near, taken down (and the grass put back) when it isn't. The pond is real ice let into the
// ground; the snowballs fly where you point; the bells ring the tune you play, and stay quiet where you miss.

export interface FrostHost {
  scene: THREE.Scene;
  voxels: VoxelWorld;
  particles: Particles;
  lamps: THREE.Vector3[];
  fest(): FestivalDef | null;
  flag(k: string): unknown;
  setFlag(k: string, v: unknown): void;
  /** Where a quest has got to. */
  stage(q: string): string | undefined;
  give(item: string, n?: number): boolean;
  system(t: string): void;
  banner(title: string, sub: string): void;
  sound(n: Sfx, v?: number): void;
  bell(midi: number, vel: number): void;
  player(): THREE.Vector3;
  slick(v: number): void;
  others(): THREE.Vector3[];
  /** Anyone near enough to throw a snowball at. A player has nothing to say through you. */
  people(): { pos: THREE.Vector3; id?: string; say?: (line: string) => void }[];
  /** The line of sight through a point on the screen. */
  ray(x: number, y: number): THREE.Ray;
  look(at: THREE.Vector3): void;
}

interface DayState { day: number; plays: Partial<Record<FrostGame, number>>; best: Partial<Record<FrostGame, number>> }
interface Run { game: FrostGame; paid: boolean; score: number; t: number; over: boolean; el: HTMLElement; carol?: Carol; lanes?: number[]; at?: number[]; got?: number[]; from?: number; lit?: number; shown?: string }
interface Target { obj: THREE.Object3D; rail: number; off: number; down: number; king: boolean; pos: THREE.Vector3 }
interface Skater { model: Humanoid; r: number; speed: number; a: number; wob: number }

const RAILS = [246.6, 248.3, 250], LANE_KEYS = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'], LANE_NAMES = ['D', 'F', 'J', 'K'], FALL = 1.7, G = 13;
const STRUCK = [
  'Right. Who threw that?', 'Down my neck. All of it.', 'I\'ve got one in my other hand. Look.', 'I\'m working!', 'Ha! You throw like my mother. She was very good.', 'That was my good hat.', 'Wait till I put this down.', 'It\'s gone in my ear.', 'Again. See if you dare.', 'You\'ll want to run now.',
];
const FOLK: Partial<Appearance>[] = [
  { skin: '#e8c0a0', hair: '#6a4a2a', hairStyle: 1, tunic: '#b0202a', trim: '#f4f0e8', trousers: '#2e2a34', boots: '#e0dcd0', hat: 'bobble', hatColor: '#2f5a3a', lashes: true, frame: 'f', build: 0.92 },
  { skin: '#a87850', hair: '#1e1612', hairStyle: 3, tunic: '#2f528f', trim: '#e0b040', trousers: '#3a3a40', boots: '#d8d4c8', facial: 2, build: 1.05 },
  { skin: '#e2b490', hair: '#c86a2a', hairStyle: 4, tunic: '#e0b040', trim: '#7a2a24', trousers: '#3a2e28', boots: '#e0dcd0', age: 0, height: 0.74, build: 0.82, hat: 'bobble', hatColor: '#b0202a' },
  { skin: '#8a5a3a', hair: '#1a1412', hairStyle: 6, tunic: '#5a3a6a', trim: '#cfe8f4', trousers: '#2a2630', boots: '#e8e4da', lashes: true, frame: 'f' },
  { skin: '#d8a888', hair: '#c8c4bc', hairStyle: 1, tunic: '#3a5a3a', trim: '#c8b080', trousers: '#3a3430', boots: '#d8d4c8', age: 0.85, hat: 'flatcap', hatColor: '#5a5248', glasses: '#8a8a90' },
];

export class FrostGround {
  private group: THREE.Group | null = null;
  private ice: { x: number; z: number; y: number; id: number; over: number }[] = [];
  private lamps: THREE.Vector3[] = [];
  private fires: THREE.Vector3[] = [];
  private solids: { x: number; z: number; w: number; d: number; y: number; h: number }[] = [];
  private targets: Target[] = [];
  private iceBells: { obj: THREE.Object3D; pos: THREE.Vector3; glow: THREE.Object3D }[] = [];
  private tableBells: THREE.Object3D[] = [];
  private balls: { obj: THREE.Mesh; v: THREE.Vector3; t: number; score: boolean }[] = [];
  private skaters: Skater[] = [];
  private toys: { id: string; obj: THREE.Object3D }[] = [];
  private bench: THREE.Object3D | null = null;
  private run: Run | null = null;
  private fight: { left: number; el: HTMLElement } | null = null;
  private cool = 0;
  private clock = 0;
  private slid = 0;
  private keys = (e: KeyboardEvent) => this.onKey(e);

  constructor(private host: FrostHost) {}

  get on(): boolean { return this.host.fest()?.id === 'frostfair'; }
  /** A game that holds you where you stand (skating doesn't). */
  get playing(): boolean { return !!this.run && (this.run.over || this.run.game !== 'skate'); }
  /** A snowball fight, out in the open: you've your feet, and a throw. */
  get snowballs(): boolean { return !!this.fight; }
  get busy(): boolean { return !!this.run || !!this.fight; }
  near(p: THREE.Vector3): boolean { return !!this.group && p.x > GROUND.x0 - 6 && p.x < GROUND.x1 + 6 && p.z > GROUND.z0 - 6 && p.z < GROUND.z1 + 6; }

  // ---------------------------------------------------------------- What's been done
  private state(): DayState { const s = this.host.flag('ffair') as DayState | undefined, day = utcDay(); return s && s.day === day ? s : { day, plays: {}, best: {} }; }
  playsLeft(game: FrostGame): number { return Math.max(0, FROST_PLAYS - (this.state().plays[game] ?? 0)); }
  /** Presents had this Christmas (the count starts again each December), and whether today's has been opened. */
  private presents(): { year: number; n: number; day: number } {
    const now = new Date(), year = now.getUTCMonth() < 6 ? now.getUTCFullYear() - 1 : now.getUTCFullYear();
    const s = this.host.flag('fpres') as { year: number; n: number; day: number } | undefined;
    return s && s.year === year ? s : { year, n: 0, day: -1 };
  }
  private openPresent(): void {
    const s = this.presents(), day = utcDay();
    if (s.day === day) return;
    const pr = PRESENTS[s.n], items = pr?.items ?? PRESENT_AFTER;
    for (const [id, n] of items) if (!this.host.give(id, n)) { this.host.system('Your pack\'s too full to unwrap anything. Make some room and come back to it.'); return; }
    this.host.setFlag('fpres', { year: s.year, n: s.n + 1, day });
    this.host.system(`${pr?.says ?? 'You\'ve had all twelve, but somebody has left a few pennies out with your name on.'} (${items.map(([id, n]) => (n > 1 ? `${n} × ` : '') + (ITEMS[id]?.name ?? id)).join(', ')})`);
    this.host.banner(pr ? `Present ${s.n + 1} of ${PRESENTS.length}` : 'Under the great fir', items.map(([id]) => ITEMS[id]?.name ?? id).join(' and '));
    this.host.particles.burst(new THREE.Vector3(FIR.x, this.host.player().y + 0.8, FIR.z), '#ffd870', 26);
    this.host.sound('discover');
  }

  markers(): MapMarker[] { return this.on ? [{ x: GROUND.x, z: GROUND.z, kind: 'fair', label: 'The Frostfair' }] : []; }

  candidates(p: THREE.Vector3): { label: string; pos: THREE.Vector3; use: () => void }[] {
    if (!this.group || this.busy) return [];
    const out: { label: string; pos: THREE.Vector3; use: () => void }[] = [], add = (x: number, z: number, r: number, label: string, use: () => void) => { if (Math.hypot(x - p.x, z - p.z) < r) out.push({ label, pos: new THREE.Vector3(x, this.gy(x, z) + 1.1, z), use }); };
    const s = this.presents();
    if (s.day !== utcDay()) add(FIR.x, FIR.z, 5.4, s.n < PRESENTS.length ? `Open today's present (${s.n + 1} of ${PRESENTS.length})` : 'See what\'s under the tree', () => this.openPresent());
    for (const g of ['bells', 'skate', 'snow'] as const) { const [x, z] = STANDS[g].stand; add(x, z, 1.8, FROST_GAMES[g].name + (this.playsLeft(g) ? '' : ' (for fun)'), () => this.play(g)); }
    for (const [x, z] of HEAPS) add(x, z, 1.7, 'Make some snowballs', () => this.arm());
    return out;
  }

  /** Is a body here inside the trunk, a stall's counter or the bells' table? */
  blocks(x: number, y: number, z: number, half: number, height: number): boolean {
    return !!this.group && this.solids.some((s) => Math.abs(x - s.x) < s.w / 2 + half && Math.abs(z - s.z) < s.d / 2 + half && y < s.y + s.h && y + height > s.y);
  }

  // ---------------------------------------------------------------- Each frame
  update(dt: number, night: number): void {
    this.clock += dt;
    const p = this.host.player(), d = Math.hypot(p.x - GROUND.x, p.z - GROUND.z);
    if (this.group && (!this.on || d > 190)) this.takeDown();
    if (!this.group && this.on && d < 170 && [[GROUND.x0 - 1, GROUND.z0], [GROUND.x1, GROUND.z0], [GROUND.x0 - 1, GROUND.z1], [GROUND.x1, GROUND.z1]].every(([x, z]) => this.host.voxels.isLoaded(x, z))) this.build();
    if (!this.group) { if (this.slid) { this.slid = 0; this.host.slick(0); } return; }
    const ice = onPond(p.x, p.z) && Math.abs(p.y - this.gy(POND.x, POND.z)) < 0.6 ? 1 : 0;
    if (ice !== this.slid) { this.slid = ice; this.host.slick(ice); }
    for (const s of this.skaters) {
      s.a += dt * s.speed / (s.r * 6);
      const k = s.r + Math.sin(this.clock * 0.4 + s.wob) * 0.06, x = POND.x + Math.cos(s.a) * POND.rx * k, z = POND.z + Math.sin(s.a) * POND.rz * k;
      s.model.root.position.set(x, this.gy(POND.x, POND.z), z);
      s.model.root.rotation.set(0, Math.atan2(-Math.sin(s.a) * POND.rx, Math.cos(s.a) * POND.rz) + (s.speed < 0 ? Math.PI : 0), Math.sin(this.clock * 2.4 + s.wob) * 0.07);
      if (d < 60) s.model.update(dt, 1.3);
    }
    for (const t of this.targets) {
      t.down = Math.max(0, t.down - dt * (t.king ? 1 : 0.6));
      const up = t.king ? ((this.clock * 0.11 + 0.1) % 1 < 0.36 && t.down <= 0 ? 1 : 0) : t.down > 0 ? 0 : 1, sp = [0.8, 1.35, 2][t.rail] * (this.run?.game === 'snow' ? 1 : 0.35);
      this.railClock[t.rail] += (dt * sp) / 4;
      const span = 11.4, u = (((this.railClock[t.rail] * (t.rail % 2 ? -1 : 1) + t.off) % span) + span) % span;
      t.pos.set(RAILS[t.rail], t.pos.y, STANDS.snow.z - span / 2 + u);
      const h = t.obj.scale.y / t.obj.scale.x, to = up ? 1 : 0.04; t.obj.scale.y = t.obj.scale.x * (h + (to - h) * Math.min(1, dt * 9));
      t.obj.visible = h > 0.08; t.obj.position.copy(t.pos);
    }
    this.fly(dt);
    this.iceBells.forEach((b, i) => { const lit = this.run?.game === 'skate' && this.run.lit === i; b.glow.visible = lit; b.obj.rotation.z = lit ? Math.sin(this.clock * 9) * 0.25 : 0; });
    for (const b of this.tableBells) b.rotation.x *= Math.max(0, 1 - dt * 5);
    const st = this.host.stage('frostToys');
    for (const t of this.toys) t.obj.visible = st === 'look' && !this.host.flag(t.id);
    if (this.bench) this.bench.visible = st !== 'done';
    if (night > 0.25 && d < 60) for (const f of this.fires) if (Math.random() < dt * 5) this.host.particles.fire(f);
    this.cool = Math.max(0, this.cool - dt);
    if (this.fight && !this.near(p)) this.disarm();
    if (this.run && !this.run.over) this.tick(this.run, dt);
  }
  private railClock = [0, 0, 0];

  private gy(x: number, z: number): number {
    const V = this.host.voxels; let y = V.topSolid(x, z);
    while (y > 0 && isLeaves(V.get(Math.floor(x), y, Math.floor(z)))) y--;
    return y + 1;
  }

  private takeDown(): void {
    this.close(); this.disarm();
    if (this.group) this.host.scene.remove(this.group);
    this.group = null;
    for (const c of this.ice) if (this.host.voxels.get(c.x, c.y, c.z) === B.Ice) { this.host.voxels.set(c.x, c.y, c.z, c.id); if (c.over) this.host.voxels.set(c.x, c.y + 1, c.z, c.over); }
    for (const l of this.lamps) { const i = this.host.lamps.indexOf(l); if (i >= 0) this.host.lamps.splice(i, 1); }
    this.ice = []; this.lamps = []; this.fires = []; this.solids = []; this.targets = []; this.iceBells = []; this.tableBells = []; this.balls = []; this.skaters = []; this.toys = []; this.bench = null;
  }

  // ---------------------------------------------------------------- Putting it up
  private build(): void {
    const root = new THREE.Group(), k = new F.Kit(), V = this.host.voxels, y0 = this.gy(GROUND.x, GROUND.z), M = propMats();
    root.position.set(GROUND.x, y0, GROUND.z);
    const L = (x: number, z: number) => [x - GROUND.x, this.gy(x, z) - y0, z - GROUND.z] as const;
    const put = (x: number, z: number, ry: number, f: (q: F.Kit) => void, s = 1, up = 0) => { const [a, b, c] = L(x, z); k.put(a, b + up, c, ry, f, s); };
    const lamp = (x: number, h: number, z: number) => { const v = new THREE.Vector3(x, this.gy(x, z) + h, z); this.lamps.push(v); this.host.lamps.push(v); };
    const solid = (x: number, z: number, w: number, d: number, h: number) => this.solids.push({ x, z, w, d, h, y: this.gy(x, z) });
    const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

    // ---- The pond first: ice where the turf was, level, and a bank of cleared snow round it
    const top = this.gy(POND.x, POND.z) - 1;
    for (let x = Math.floor(POND.x - POND.rx); x <= POND.x + POND.rx; x++) for (let z = Math.floor(POND.z - POND.rz); z <= POND.z + POND.rz; z++) {
      if (!onPond(x + 0.5, z + 0.5) || this.gy(x + 0.5, z + 0.5) - 1 !== top) continue;
      const over = V.get(x, top + 1, z);
      this.ice.push({ x, z, y: top, id: V.get(x, top, z), over: isSolid(over) ? 0 : over });
      if (over && !isSolid(over)) V.set(x, top + 1, z, B.Air);
      V.set(x, top, z, B.Ice);
    }
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2, x = POND.x + Math.cos(a) * (POND.rx + 0.6), z = POND.z + Math.sin(a) * (POND.rz + 0.6);
      if ((x > 234.3 && Math.abs(z - 219.6) < 1.7) || (z < 215.4 && Math.abs(x - 229) < 1.4)) continue; // (ways on)
      put(x, z, a, (q) => F.snowHeap(q, 0.62 + F.fh(i, 1) * 0.35, i));
    }
    for (let i = 0; i < 10; i++) {
      const a = i * 2.399, r = 0.28 + ((i * 0.37) % 1) * 0.52, x = POND.x + Math.cos(a) * POND.rx * r, z = POND.z + Math.sin(a) * POND.rz * r, at = V3(x - GROUND.x, top + 1 - y0, z - GROUND.z);
      const obj = F.model((q) => { q.box(0.05, 1.5, 0.05, '#b0202a', 0, 0.75, 0); for (let j = 0; j < 5; j++) q.box(0.055, 0.12, 0.055, '#f4f0e8', 0, 0.2 + j * 0.28, 0); q.put(0, 1.3, 0.14, 0, (u) => F.handbell(u, 0.13)); });
      const glow = F.model((q) => { q.ball(0.24, '#ffe080', 0, 1.5, 0.14, true); q.cyl(0.05, 0.3, 3, '#ffd060', 0, 3.2, 0.14, 0, 0, 0, true, 6); });
      obj.position.copy(at); glow.position.copy(at); glow.visible = false; root.add(obj, glow);
      this.iceBells.push({ obj, glow, pos: V3(x, top + 1, z) });
    }

    // ---- The great fir, its presents, a rail to keep the small ones off, and benches
    put(FIR.x, FIR.z, 0.3, (q) => { F.firTree(q, FIR.h, 77, { pal: F.PALETTES[1] }); F.parcels(q, 34, 1.5, 12, 1.5); });
    solid(FIR.x, FIR.z, 1.1, 1.1, 6); for (const h of [2.2, 5]) lamp(FIR.x + 3, h, FIR.z + 1);
    for (let i = 0; i < 4; i++) { const a = 0.6 + i * 1.57, x = FIR.x + Math.sin(a) * 6.1, z = FIR.z + Math.cos(a) * 6.1; if (Math.abs(x - GROUND.gate) < 1 || z < GROUND.z0 + 1.4) continue; put(x, z, a + Math.PI, (q) => { q.box(1.7, 0.09, 0.42, '#7a5232', 0, 0.46, 0); q.box(1.7, 0.34, 0.07, '#7a5232', 0, 0.8, -0.2, -0.12); for (const s of [-0.7, 0.7]) q.box(0.1, 0.44, 0.38, '#3a281a', s, 0.22, 0); q.box(0.8, 0.05, 0.36, '#f4f8fc', 0.3, 0.52, 0); }); }

    // ---- The way round: striped poles with lights strung pole to pole, open at the gate and where the hedge is
    const ring: [number, number][] = [], R = GROUND;
    for (let x = R.x0; x <= R.x1; x += 6.16) ring.push([x, R.z0]);
    for (let z = R.z0 + 5.8; z <= R.z1 + 0.1; z += 5.8) ring.push([R.x1, z]);
    for (let x = R.x1 - 6.16; x >= R.x0 - 0.1; x -= 6.16) ring.push([x, R.z1]);
    for (let z = R.z1 - 5.8; z > R.z0 + 1; z -= 5.8) ring.push([R.x0, z]);
    ring.forEach(([x, z], i) => {
      put(x, z, Math.atan2(GROUND.x - x, GROUND.z - z), (q) => F.stripedPost(q, 11 + (i % 2)));
      if (i % 3 === 0) lamp(x, 2.4, z);
      const [nx, nz] = ring[(i + 1) % ring.length], a = L(x, z), b = L(nx, nz);
      if (z === R.z0 && nz === R.z0 && x < R.gate && nx > R.gate) return;
      F.lights(k, V3(a[0], a[1] + 2.92, a[2]), V3(b[0], b[1] + 2.92, b[2]), 0.45, F.PALETTES[i % 2 ? 1 : 0], i);
      if (i % 2) F.garland(k, V3(a[0], a[1] + 1.1, a[2]), V3(b[0], b[1] + 1.1, b[2]), 0.3, i, undefined, 0.9);
    });
    // Lights from the fir's height down to the four corners
    { const f = L(FIR.x, FIR.z); for (const [x, z] of [[R.x0, R.z0], [R.x1, R.z0], [R.x1, R.z1], [234.5, R.z1]] as const) { const c = L(x, z); F.lights(k, V3(f[0], f[1] + 11.5, f[2]), V3(c[0], c[1] + 3, c[2]), 1.6, F.PALETTES[0], 0, 0.95); } }

    // ---- The gate: two wooden soldiers, an arch of fir over them, the fair's name
    put(R.gate, R.z0, Math.PI, (q) => {
      for (const s of [-1, 1]) { q.put(s * 2.7, 0, 0.5, 0, (u) => F.woodenSoldier(u, s > 0 ? 0 : 1), 0.95); q.box(0.26, 4.3, 0.26, '#6a4a2e', s * 1.9, 2.15, 0); F.garland(q, V3(s * 1.9, 0.2, 0.2), V3(s * 1.9, 4.2, 0.2), 0, s + 4, F.PALETTES[1], 1.2); }
      for (let i = 0; i < 12; i++) { const a0 = (i / 12) * Math.PI, a1 = ((i + 1) / 12) * Math.PI; F.garland(q, V3(-Math.cos(a0) * 1.95, 4.2 + Math.sin(a0) * 1.1, 0.05), V3(-Math.cos(a1) * 1.95, 4.2 + Math.sin(a1) * 1.1, 0.05), 0, i, F.PALETTES[1], 1.6); }
      q.box(3.7, 0.6, 0.1, '#7a2a24', 0, 4.2, 0.12); q.box(3.8, 0.08, 0.16, '#f4f8fc', 0, 4.53, 0.12); q.put(0, 5.4, 0.2, 0, (u) => F.wreath(u, 2, 0.5));
    });
    { const b = new P.Batcher(); b.addGroup(P.standingSign(M, 'The Frostfair\nCome in, it\'s cold'), P.mat4(R.gate + 4.6 - GROUND.x, this.gy(R.gate + 4.6, R.z0 - 1.2) - y0, R.z0 - 1.2 - GROUND.z, Math.PI));
      for (const [t, x, z, ry] of [['Trundle\'s\nToys that go', 221.4, 204.4, 0], ['Handbells\nFour to a ringer', 243.8, 205.2, 0], ['Skates\nForty-five seconds', 237.4, 222, -Math.PI / 2], ['Snowballs\nFive for the King', 243.4, 214.4, -Math.PI / 2], ['Something Hot\nOne penny', 220.6, 213, Math.PI / 2]] as const) b.addGroup(P.standingSign(M, t), P.mat4(x - GROUND.x, this.gy(x, z) - y0, z - GROUND.z, ry));
      root.add(b.build()); }
    lamp(R.gate, 3.4, R.z0 + 0.8);

    // ---- The Trundles' stall: shelves of things that go
    put(TOYSTALL.x, TOYSTALL.z, TOYSTALL.ry, (q) => {
      F.stall(q, 4.4, ['#2f5a3a', '#f4ead2'], 21);
      for (const [y, z] of [[1.55, -0.8], [2.15, -0.8]]) q.box(4.1, 0.07, 0.4, '#7a5232', 0, y, z);
      const kinds = ['bear', 'goose', 'drummer'] as const, coats = ['#b0202a', '#2f528f', '#2f5a3a', '#e0b040', '#6a3a7a'];
      for (let i = 0; i < 14; i++) q.put(-1.8 + (i % 7) * 0.6, i < 7 ? 1.59 : 2.19, -0.78, (F.fh(i, 5) - 0.5) * 0.8, (u) => F.windup(u, kinds[(i * 2 + (i > 6 ? 1 : 0)) % 3], coats[i % 5]), 0.8);
      for (let i = 0; i < 4; i++) q.put(-1.5 + i * 0.55, 1.02, 0.75, 0.2 - i * 0.2, (u) => F.windup(u, kinds[i % 3], coats[(i + 2) % 5]));
      q.put(1.35, 1.02, 0.7, -0.2, (u) => { u.box(0.9, 0.42, 0.55, '#8a5a32', 0, 0.21, 0); u.box(0.94, 0.05, 0.59, '#6a4024', 0, 0.44, -0.02, -0.15); u.box(0.5, 0.03, 0.02, '#f4ead2', 0, 0.26, 0.28); u.box(0.1, 0.12, 0.04, '#e0b040', 0, 0.38, 0.29); });
    });
    solid(TOYSTALL.x, TOYSTALL.z + 0.7, 4.4, 0.8, 1.1); lamp(TOYSTALL.x, 2.2, TOYSTALL.z + 1.2);

    // ---- Something hot: a copper over a fire, mugs, and logs to sit round it
    put(DRINKS.x, DRINKS.z, DRINKS.ry, (q) => {
      F.stall(q, 3.6, ['#b0202a', '#f4ead2'], 32);
      for (let i = 0; i < 9; i++) { q.cyl(0.07, 0.06, 0.13, ['#8a5a3a', '#5a6a7a', '#a8683e'][i % 3], -1.4 + (i % 5) * 0.2, 1.09, 0.55 + (i > 4 ? 0.24 : 0), 0, 0, 0, false, 8); }
      q.cyl(0.34, 0.28, 0.36, '#b8703a', 0.9, 1.2, 0.7, 0, 0, 0, false, 14); q.cyl(0.3, 0.3, 0.02, '#f0dcb0', 0.9, 1.37, 0.7, 0, 0, 0, false, 14); q.box(0.03, 0.5, 0.03, '#9aa0a8', 1.05, 1.5, 0.7, 0, 0, -0.3);
    });
    solid(DRINKS.x + 0.7, DRINKS.z, 0.8, 3.6, 1.1); lamp(DRINKS.x + 1.4, 2.2, DRINKS.z);
    { const x = 225, z = 210; put(x, z, 0, (q) => {
      for (let i = 0; i < 3; i++) { const a = i * 2.094; q.box(0.08, 0.9, 0.08, '#2a2a2c', Math.cos(a) * 0.34, 0.45, Math.sin(a) * 0.34); }
      q.cyl(0.52, 0.36, 0.34, '#2a2a2c', 0, 0.98, 0); q.cyl(0.44, 0.44, 0.05, '#ff8a30', 0, 1.14, 0, 0, 0, 0, true); for (let i = 0; i < 4; i++) q.geo(new THREE.ConeGeometry(0.13, 0.42, 5), i % 2 ? '#ffb040' : '#ff7a20', Math.cos(i * 1.6) * 0.16, 1.32, Math.sin(i * 1.6) * 0.16, 0, 0, 0, true);
      for (let i = 0; i < 4; i++) { const a = 0.5 + i * 1.57; q.cyl(0.24, 0.24, 1.5, '#5a4028', Math.cos(a) * 2.3, 0.24, Math.sin(a) * 2.3, Math.PI / 2, -a, 0); q.box(0.3, 0.05, 0.9, '#f4f8fc', Math.cos(a) * 2.3, 0.48, Math.sin(a) * 2.3, 0, -a); }
    }); this.fires.push(V3(x, this.gy(x, z) + 1.35, z)); lamp(x, 1.7, z); solid(x, z, 0.9, 0.9, 1.2); }

    // ---- The handbells: a long table with a red cloth, eight bells on it, four of them the ones you ring
    { const b = STANDS.bells; put(b.x, b.z, b.ry, (q) => { F.stall(q, 5, ['#2f528f', '#f4f0e8'], 43); q.box(4.9, 0.72, 0.04, '#b0202a', 0, 0.68, 1.12); q.box(4.9, 0.05, 0.05, '#e0b040', 0, 0.34, 1.13); q.put(0, 1.9, -0.92, 0, (u) => { for (let i = 0; i < 7; i++) u.put(-1.8 + i * 0.6, 0, 0, 0, (w) => F.handbell(w, 0.17 - i * 0.012)); u.box(4.4, 0.06, 0.12, '#7a5232', 0, 0.55, 0); }); });
      for (let i = 0; i < 4; i++) { const o = F.model((q) => F.handbell(q, 0.2 - i * 0.022)), [a, y, c] = L(b.x - 0.9 + i * 0.6, b.z + 0.75); o.position.set(a, y + 1.03, c); root.add(o); this.tableBells.push(o); }
      solid(b.x, b.z + 0.7, 5, 0.8, 1.1); lamp(b.x, 2.2, b.z + 1.3); }

    // ---- The snowball range: painted hills behind, three rails of snowmen going to and fro, a rope to throw from
    { const b = STANDS.snow; put(b.x, b.z, b.ry, (q) => {
      q.box(13, 3.4, 0.12, '#8ab4d8', 0, 1.7, -1.6); for (let i = 0; i < 7; i++) { q.geo(new THREE.ConeGeometry(1.5 + F.fh(i, 1), 1.5 + F.fh(i, 2) * 1.2, 4), i % 2 ? '#e8f0f8' : '#d0e0f0', -5.4 + i * 1.8, 0.8, -1.5, 0, 0.78, 0, false, 1, 1, 0.12); }
      for (let i = 0; i < 9; i++) q.put(-5.8 + i * 1.45, 0, -1.4, 0, (u) => F.firTree(u, 1.3 + F.fh(i, 3) * 0.8, i, { bare: i % 3 > 0, star: false }), 1); F.lights(q, V3(-6.4, 3.4, -1.45), V3(6.4, 3.4, -1.45), 0.3, F.PALETTES[1]);
      for (const s of [-6.5, 6.5]) q.box(0.2, 3.9, 0.2, '#6a4a2e', s, 1.95, -1.6);
      for (const [i, z] of [[0, 4], [1, 2.3], [2, 0.6]] as const) { q.box(12.4, 0.34 + i * 0.16, 0.12, ['#7a2a24', '#2f5a3a', '#2f528f'][i], 0, 0.17 + i * 0.08, z + 0.36); q.box(12.4, 0.07, 0.16, '#f4f8fc', 0, 0.37 + i * 0.16, z + 0.36); }
      for (const s of [-3, 3]) q.box(0.12, 0.95, 0.12, '#6a4a2e', s, 0.47, 6.9); q.box(6, 0.05, 0.05, '#c8b080', 0, 0.9, 6.9); q.put(3.6, 0, 7.2, 0, (u) => { for (let i = 0; i < 14; i++) u.ball(0.13, i % 2 ? '#f4f8fc' : '#dde8f4', (i % 4) * 0.22 - 0.33, 0.13 + (i > 7 ? 0.2 : 0), ((i >> 2) % 2) * 0.22); });
    }); lamp(b.x - 1, 2.6, b.z - 3); lamp(b.x - 1, 2.6, b.z + 3);
      const kinds = [0, 2, 3, 4, 7, 8, 1, 6].map((n) => F.model((q) => F.snowman(q, n))), king = F.model((q) => F.snowman(q, 5));
      for (let rail = 0; rail < 3; rail++) for (let i = 0; i < 4; i++) { const obj = kinds[(rail * 3 + i) % 8].clone(); obj.scale.setScalar(0.62); obj.rotation.y = -Math.PI / 2; root.add(obj); this.targets.push({ obj, rail, off: i * 2.85 + rail, down: 0, king: false, pos: V3(0, this.gy(RAILS[rail], b.z) + rail * 0.16, 0) }); }
      king.scale.setScalar(0.62); king.rotation.y = -Math.PI / 2; root.add(king); this.targets.push({ obj: king, rail: 2, off: 1.4, down: 0, king: true, pos: V3(0, this.gy(RAILS[2], b.z) + 0.5, 0) }); }

    // ---- And about the place: snow to throw, a sledge, two deer by the pond, a snowman or three
    HEAPS.forEach(([x, z], i) => put(x, z, i, (q) => { F.snowHeap(q, 0.8, i + 40); for (let j = 0; j < 6; j++) q.ball(0.11, '#f8fbff', F.fh(j, i) * 1.4 - 0.7, 0.36 + F.fh(j, i, 1) * 0.12, F.fh(j, i, 2) * 1 - 0.5); }));
    put(218.6, 218.4, 1.3, (q) => { F.willowDeer(q, 1); q.put(1.6, 0, 0.8, -0.8, (u) => F.willowDeer(u, 2, true), 0.78); }); put(219.4, 226, 2.2, (q) => F.snowman(q, 6)); put(238.8, 226.4, -2.6, (q) => F.snowman(q, 5)); put(227.6, 200.6, 0.4, (q) => F.sledge(q, 5)); put(241, 201.2, -0.5, (q) => F.snowman(q, 0)); put(251.4, 210.6, -1.2, (q) => { F.firTree(q, 4.2, 9, { pal: F.PALETTES[3] }); F.parcels(q, 6, 0.4, 5, 1); });

    // ---- The runaways, and the bench by Hepzibah's door (data/content/frostground.ts)
    for (const t of TOYS) { const o = F.model((q) => { q.put(0, 0, 0, 0, (u) => { u.at.multiply(new THREE.Matrix4().makeRotationZ(t.kind === 'drummer' ? 1.35 : 0)); F.windup(u, t.kind); }, 1.25); for (let i = 1; i < 14; i++) for (const s of [-0.13, 0.13]) q.box(0.05, 0.015, 0.22, '#a8bcd4', s, 0.02, -0.2 - i * 0.3); }), [a, y, c] = L(t.x, t.z); o.position.set(a, y, c); o.rotation.y = t.ry; root.add(o); this.toys.push({ id: t.id, obj: o }); }
    { const [x, z] = HEPZIBAH.bench, [a, y, c] = L(x, z); this.bench = F.model((q) => { q.box(2.4, 0.08, 0.4, '#7a5232', 0, 0.46, 0); for (const s of [-1, 1]) q.box(0.09, 0.44, 0.34, '#3a281a', s, 0.22, 0); for (let i = 0; i < 9; i++) q.put(-1.04 + i * 0.26, 0.5, 0, Math.PI, (u) => F.windup(u, (['goose', 'bear', 'drummer', 'bear'] as const)[i % 4], ['#b0202a', '#2f528f', '#2f5a3a'][i % 3]), 0.78); }); this.bench.position.set(a, y, c); this.bench.rotation.y = Math.PI; root.add(this.bench); }

    root.add(k.build());
    FOLK.forEach((look, i) => { const model = new Humanoid(look as Appearance); model.setState('walk'); this.skaters.push({ model, r: 0.5 + (i % 3) * 0.16, speed: 2.1 + (i * 0.7) % 1.6, a: i * 1.3, wob: i * 2 }); });
    this.group = new THREE.Group(); this.group.add(root, ...this.skaters.map((s) => s.model.root));
    for (const t of this.targets) { root.remove(t.obj); this.group.add(t.obj); }
    this.group.userData.figure = true; this.host.scene.add(this.group);
  }

  // ---------------------------------------------------------------- Snowballs
  private arm(): void {
    this.disarm();
    const el = this.overlay('Snowballs', 'Click where you want one to go. E throws straight ahead.', 'Esc to drop the rest', 'Throw');
    this.fight = { left: 10, el }; this.host.sound('pickup'); this.drawFight();
    window.addEventListener('keydown', this.keys, true);
  }
  private drawFight(): void { const f = this.fight; if (f) (f.el.querySelector('.fg-score') as HTMLElement).textContent = `${f.left} left`; }
  private disarm(): void { if (!this.fight) return; this.fight.el.remove(); this.fight = null; if (!this.run) window.removeEventListener('keydown', this.keys, true); }
  /** A click on the world: a snowball, if you've one to throw. */
  click(x: number, y: number): boolean {
    if (this.run?.game === 'snow' && !this.run.over) { this.toss(x, y); return true; }
    if (this.fight) { this.toss(x, y); return true; }
    return this.playing;
  }
  private toss(x: number, y: number): void {
    if (this.cool > 0) return;
    this.cool = 0.32;
    const ray = this.host.ray(x, y), p = this.host.player(), from = new THREE.Vector3(p.x, p.y + 1.45, p.z), V = this.host.voxels, to = new THREE.Vector3();
    if (this.run) { // (on the range the ball comes down where the back rails are, under the pointer)
      const t = (RAILS[1] - ray.origin.x) / Math.max(0.05, ray.direction.x); ray.at(Math.min(30, Math.max(2, t)), to);
    } else {
      const folk = this.host.people();
      for (let d = 1; d < 30; d += 0.35) { ray.at(d, to); if (to.distanceTo(from) < 1.4) continue; if (isSolid(V.get(Math.floor(to.x), Math.floor(to.y), Math.floor(to.z))) || folk.some((q) => Math.hypot(q.pos.x - to.x, q.pos.z - to.z) < 0.6 && to.y > q.pos.y && to.y < q.pos.y + 2)) break; }
    }
    const dist = from.distanceTo(to), T = Math.max(0.12, dist / 19), v = to.clone().sub(from).divideScalar(T); v.y += 0.5 * G * T;
    const obj = new THREE.Mesh(BALL, SNOWY); obj.position.copy(from); this.group!.add(obj);
    this.balls.push({ obj, v, t: 0, score: !!this.run }); this.host.sound('swing', 0.6);
    if (this.fight && --this.fight.left <= 0) this.disarm(); else this.drawFight();
  }
  private fly(dt: number): void {
    const V = this.host.voxels;
    for (const b of [...this.balls]) {
      let gone = false;
      for (let n = 0; n < 3 && !gone; n++) {
        const h = dt / 3; b.t += h; b.v.y -= G * h; const p = b.obj.position.addScaledVector(b.v, h);
        const t = this.targets.find((q) => q.obj.visible && q.obj.scale.y > q.obj.scale.x * 0.6 && Math.abs(p.x - q.pos.x) < 0.42 && Math.abs(p.z - q.pos.z) < 0.4 && p.y > q.pos.y && p.y < q.pos.y + (q.king ? 1.6 : 1.4));
        if (t) { t.down = t.king ? 4 : 1; gone = true; this.host.sound('hit', 0.5); if (b.score && this.run?.game === 'snow' && !this.run.over) { this.run.score += t.king ? 5 : t.rail + 1; if (t.king) this.host.sound('coin'); } }
        else if (b.t > 0.08) { const q = this.host.people().find((f) => Math.hypot(f.pos.x - p.x, f.pos.z - p.z) < 0.55 && p.y > f.pos.y && p.y < f.pos.y + 2); if (q) { gone = true; this.host.sound('hit', 0.35); q.say?.(q.id === 'fr_ketty' ? 'I\'ve a ladle here with your name on it.' : STRUCK[Math.floor(Math.random() * STRUCK.length)]); this.host.setFlag('fsnowHits', Number(this.host.flag('fsnowHits') ?? 0) + 1); } }
        if (!gone && (b.t > 4 || isSolid(V.get(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z))))) { gone = true; this.host.sound('stepSnow', 0.5); }
      }
      if (gone) { this.host.particles.burst(b.obj.position.clone(), '#f4f8fc', 9); b.obj.parent?.remove(b.obj); this.balls.splice(this.balls.indexOf(b), 1); }
    }
  }

  // ---------------------------------------------------------------- The games
  play(game: FrostGame): void {
    if (!this.on || !this.group || this.busy) return;
    if (game === 'bells') { this.pickCarol(); return; }
    this.begin(game);
    if (game === 'snow') this.host.look(new THREE.Vector3(RAILS[1], this.host.player().y + 0.9, STANDS.snow.z));
    else this.light(this.run!);
  }
  private begin(game: FrostGame, carol?: Carol): void {
    const el = this.overlay(FROST_GAMES[game].name, FROST_GAMES[game].how + (this.playsLeft(game) ? '' : ' (You\'ve had your pennies here today. This one\'s for fun.)'), 'Esc to stop', game === 'snow' ? 'Throw' : undefined);
    this.run = { game, paid: this.playsLeft(game) > 0, score: 0, t: 0, over: false, el, carol, lanes: carol && carolLanes(carol) };
    if (carol) {
      let t = 2.4; this.run.at = carol.notes.map(([, b]) => { const s = t; t += (b * 60) / carol.bpm; return s; }); this.run.got = carol.notes.map(() => -1); this.run.from = performance.now();
      const play = el.querySelector('.fg-play') as HTMLElement; play.classList.add('fr-ring'); play.innerHTML = `<div class="fr-lanes">${LANE_NAMES.map((n, i) => `<div class="fr-lane" data-l="${i}"><i class="fr-line"></i><b>${n}</b></div>`).join('')}</div>`;
      play.querySelectorAll('.fr-lane').forEach((d) => d.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.ring(Number((d as HTMLElement).dataset.l)); }));
    }
    if (!carol) el.classList.add('fr-live');
    window.addEventListener('keydown', this.keys, true);
    this.host.sound('bell');
  }
  private pickCarol(): void {
    const el = this.overlay(FROST_GAMES.bells.name, FROST_GAMES.bells.how, 'Esc to leave it');
    this.run = { game: 'bells', paid: false, score: 0, t: 0, over: true, el };
    const play = el.querySelector('.fg-play') as HTMLElement;
    play.innerHTML = `<div class="fr-carols">${CAROLS.map((c, i) => `<button data-c="${i}">${c.name}</button>`).join('')}</div>`;
    play.querySelectorAll('button').forEach((b) => b.addEventListener('pointerdown', (e) => { e.stopPropagation(); const c = CAROLS[Number((b as HTMLElement).dataset.c)]; this.close(); this.begin('bells', c); }));
    window.addEventListener('keydown', this.keys, true);
  }
  private light(run: Run): void {
    // The next bell's a fair way off, never the one next to you
    const p = this.host.player(), far = this.iceBells.map((b, i) => ({ i, d: Math.hypot(b.pos.x - p.x, b.pos.z - p.z) })).filter((q) => q.i !== run.lit).sort((a, b) => b.d - a.d).slice(0, 5);
    run.lit = far[Math.floor(Math.random() * far.length)].i;
  }
  private ring(lane: number): void {
    const run = this.run;
    if (!run || run.over || !run.carol) return;
    const now = (performance.now() - run.from!) / 1000, bell = this.tableBells[lane];
    if (bell) bell.rotation.x = -0.7;
    let best = -1, off = 0.17;
    run.at!.forEach((t, i) => { if (run.got![i] < 0 && run.lanes![i] === lane && Math.abs(t - now) < off) { off = Math.abs(t - now); best = i; } });
    const el = run.el.querySelector(`.fr-lane[data-l="${lane}"]`) as HTMLElement;
    el.classList.remove('hit', 'miss'); void el.offsetWidth; el.classList.add(best >= 0 ? 'hit' : 'miss');
    if (best < 0) { this.host.sound('click', 0.4); return; }
    run.got![best] = off < 0.085 ? 1 : 0.75;
    this.host.bell(run.carol.notes[best][0], 0.8);
  }

  private tick(run: Run, dt: number): void {
    run.t += dt;
    const score = run.el.querySelector('.fg-score') as HTMLElement;
    if (run.carol) {
      const now = (performance.now() - run.from!) / 1000, N = run.at!.length;
      run.at!.forEach((t, i) => { if (run.got![i] < 0 && now - t > 0.17) run.got![i] = 0; });
      const past = run.got!.filter((v) => v >= 0), sum = past.reduce((a, v) => a + v, 0);
      run.score = Math.round((sum / N) * 100);
      score.textContent = past.length ? `${run.carol.name} · ${Math.round((sum / past.length) * 100)}%` : run.carol.name;
      run.el.querySelectorAll('.fr-lane').forEach((lane, l) => {
        lane.querySelectorAll('span').forEach((s) => s.remove());
        run.at!.forEach((t, i) => { if (run.lanes![i] !== l || run.got![i] > 0 || t - now > FALL || now - t > 0.2) return; const s = document.createElement('span'); s.style.top = `${(1 - (t - now) / FALL) * 82}%`; lane.append(s); });
      });
      if (now > run.at![N - 1] + 1.4) this.finish(run);
      return;
    }
    const left = SECONDS[run.game as 'skate' | 'snow'] - run.t, p = this.host.player();
    score.textContent = `${Math.max(0, Math.ceil(left))}s · ${run.score} ${run.game === 'skate' ? 'bells' : 'points'}`;
    if (run.game === 'skate') {
      const b = this.iceBells[run.lit!];
      if (b && Math.hypot(b.pos.x - p.x, b.pos.z - p.z) < 1.15) { this.host.bell([72, 74, 76, 79, 81, 84][run.score % 6], 0.7); run.score++; this.host.particles.burst(b.pos.clone().setY(b.pos.y + 1.4), '#ffe080', 10); this.light(run); }
      if (!onPond(p.x, p.z, 1.9)) { this.finish(run, true); return; }
    }
    if (left <= 0) this.finish(run);
  }

  private finish(run: Run, quit = false): void {
    if (run.over) return;
    run.over = true;
    run.el.classList.remove('fr-live');
    const s = this.state(), lines: string[] = [];
    if (run.paid && (run.score || !quit)) s.plays[run.game] = (s.plays[run.game] ?? 0) + 1;
    s.best[run.game] = Math.max(s.best[run.game] ?? 0, run.score); this.host.setFlag('ffair', s);
    const ever = `fbest:${run.game}`, was = Number(this.host.flag(ever) ?? 0); if (run.score > was) this.host.setFlag(ever, run.score);
    const p = this.host.player(), company = Math.min(3, this.host.others().filter((o) => Math.hypot(o.x - p.x, o.z - p.z) < 16).length), won = run.paid ? frostPrize(run.game, run.score) : 0;
    if (won) { const n = won + company; this.host.give(this.host.fest()?.token ?? 'frost_penny', n); lines.push(`${n} frost ${n === 1 ? 'penny' : 'pennies'}${company ? `, ${company} of them for the company` : ''}.`); this.host.sound('coin'); }
    else lines.push(run.paid ? 'Nothing in the hat this time.' : 'No pennies on a free go. It still counts.');
    const what = run.game === 'bells' ? `${run.score}% of it rung` : run.game === 'skate' ? `${run.score} bell${run.score === 1 ? '' : 's'}` : `${run.score} points`, play = run.el.querySelector('.fg-play') as HTMLElement;
    play.classList.remove('fr-ring');
    play.innerHTML = `<div class="fg-result"><b>${quit ? 'Stopped: ' : ''}${what}</b>${lines.map((l) => `<p>${l}</p>`).join('')}<p class="fg-best">Your best today: ${s.best[run.game]}${run.game === 'bells' ? '%' : ''}${run.score > was && was ? '. Your best ever, too.' : ''}</p></div><div class="fg-btns"><button class="fg-again">Again</button><button class="fg-done">Done</button></div>`;
    (run.el.querySelector('.fg-keys') as HTMLElement).textContent = 'Enter to close'; run.el.querySelector('.fr-throw')?.remove();
    play.querySelector('.fg-again')!.addEventListener('pointerdown', (e) => { e.stopPropagation(); const g = run.game; this.close(); this.play(g); });
    play.querySelector('.fg-done')!.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.close(); });
  }

  private overlay(title: string, how: string, keys: string, button?: string): HTMLElement {
    const el = document.createElement('div');
    el.className = 'fg fr';
    el.innerHTML = `<div class="fg-card"><div class="fg-h"><b>${title}</b><span class="fg-score"></span></div><div class="fg-play"></div><div class="fg-how">${padWords(how)}</div><div class="fg-keys">${padWords(keys)}</div>${button ? `<button class="fr-throw">${button}</button>` : ''}</div>`;
    el.querySelector('.fr-throw')?.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.toss(innerWidth / 2, innerHeight / 2); });
    document.body.append(el);
    return el;
  }
  private onKey(e: KeyboardEvent): void {
    const eat = () => { e.preventDefault(); e.stopPropagation(); };
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (this.fight) { if (e.code === 'Escape') { eat(); this.disarm(); } else if (e.code === 'KeyE') { eat(); if (!e.repeat) this.toss(innerWidth / 2, innerHeight / 2); } return; }
    const run = this.run;
    if (!run) return;
    if (e.code === 'Escape') { eat(); if (run.over) this.close(); else this.finish(run, true); return; }
    if (run.over) { if (['Enter', 'Space', 'KeyE'].includes(e.code)) { eat(); if (run.lanes || run.game !== 'bells' || run.score) this.close(); } return; }
    if (run.carol) { const l = Math.max(LANE_KEYS.indexOf(e.code), ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code)); if (l >= 0) { eat(); if (!e.repeat) this.ring(l); } return; }
    if (run.game === 'snow' && (e.code === 'Space' || e.code === 'KeyE')) { eat(); this.toss(innerWidth / 2, innerHeight / 2); }
  }
  private close(): void { if (!this.run) return; this.run.el.remove(); this.run = null; if (!this.fight) window.removeEventListener('keydown', this.keys, true); }
}

const BALL = new THREE.SphereGeometry(0.11, 7, 5), SNOWY = new THREE.MeshLambertMaterial({ color: '#f8fbff' });
let mats: P.PropMaterials | null = null;
const propMats = () => (mats ??= P.createPropMaterials());
