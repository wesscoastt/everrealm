import * as THREE from 'three';
import { ROOMS, type DungeonRooms, type RoomDef } from '../data/rooms';
import { B } from '../world/blocks';
import type { VoxelWorld } from '../world/VoxelWorld';
import type { Enemy } from '../entities/Enemy';
import type { Hazard } from '../data/hazards';
import { CORRUPTED } from '../data/keys';

// The rooms of a dungeon run (data/rooms.ts, docs/DELVES.md). Each room waits until you walk into it, then
// its gate drops (an iron portcullis, and barrier blocks in the open cells behind it so nobody walks through)
// and it asks its thing: light the lamps in the right order, kill the one with the key, hold the plates
// down together. Done, the gate rises and the room's chest is there. In a group the room's state goes to
// everyone through the dungeon's relay (Dungeons.onEvent 'room'), so every member's gates move together.

export interface RoomsHost {
  scene: THREE.Scene;
  voxels: VoxelWorld;
  player(): THREE.Vector3;
  /** A creature for the room (a lever's punishment, a keeper and their crew), counted with the run's. */
  spawn(type: string, x: number, y: number, z: number, name?: string, key?: number): Enemy;
  system(text: string): void;
  banner(title: string, sub: string): void;
  sound(name: 'click' | 'open' | 'bell' | 'discover' | 'levelUp' | 'heal', vol?: number): void;
  reward(xp: number, marks: number, items: string[], why: string): void;
  read(title: string, body: string): void;
  /** Tell the rest of the group a room has moved on (state: 1 started, 2 done). */
  share(i: number, state: number): void;
  level(): number;
  /** The player's health now (struck while carrying, you drop it). */
  hp(): number;
  /** A room's falling stones started (add) and stopped (remove, by id). */
  ground(add: Hazard[], remove: string[]): void;
  /** A corrupted run (data/keys.ts CORRUPTED): every room's twist. */
  hard?: boolean;
  /** What a room's chest holds besides experience and marks. */
  chestItems?(): string[];
  /** The rest of the group, where they stand (a lock's wheels, a room's plates, are held by whoever is at them). */
  others?(): THREE.Vector3[];
  /** Is the run's boss i down? (a room that waits behind a fight) */
  bossDone?(i: number): boolean;
  /** A lock's time, as a share: the heist's plans make it shorter. */
  lockShare?(): number;
  /** Does the run have this setup (a heist's 'boat'), so a room with skipWith is done as you walk in? */
  skips?(what: string): boolean;
}

interface Live {
  def: RoomDef;
  state: 0 | 1 | 2;       // waiting, shut, open
  gate: THREE.Group;
  gateY: number;           // how far the portcullis has risen (0 down, 1 up)
  barriers: [number, number, number][];
  lit: number[];           // levers lit, in order
  lamps: THREE.Mesh[];
  plates: { mesh: THREE.Mesh; downUntil: number }[];
  keeper: Enemy | null;
  /** waves: the one we're on, its creatures, and how long it's been going. */
  wave: number;
  waveMobs: Enemy[];
  waveT: number;
  chest: THREE.Group | null;
  opened: boolean;
  /** carry: the thing, whether you have it, the harriers come so far and when the next is due, your health a moment ago. */
  thing: THREE.Group | null;
  carrying: boolean;
  harried: Enemy[];
  harryT: number;
  lastHp: number;
  /** lock: its wheels (turning till), how long it has worked, and the quarters said. */
  wheels: { g: THREE.Group; wheel: THREE.Object3D; until: number }[];
  worked: number;
  quarters: number;
  /** gauntlet: the chain, and when the gate it holds up comes down again. */
  chain: THREE.Group | null;
  upUntil: number;
  tick: number;
  /** Skipped by a setup (skipWith): what the done line says instead, and the barge waiting. */
  skipped: boolean;
  barge: THREE.Group | null;
  /** How many creatures the room has put down: each one's number, the same in every member's game (their blows are shared by it). */
  spawns: number;
}

const iron = new THREE.MeshLambertMaterial({ color: '#3a3e46' });
const ironDk = new THREE.MeshLambertMaterial({ color: '#24262c' });
const flame = new THREE.MeshBasicMaterial({ color: '#ffb84a' });
const stone = new THREE.MeshLambertMaterial({ color: '#7a756a' });
const stoneDown = new THREE.MeshLambertMaterial({ color: '#6a6458', emissive: '#5a3a0a' });
const groove = new THREE.MeshBasicMaterial({ color: '#2a2620' });
const grooveLit = new THREE.MeshBasicMaterial({ color: '#ffb84a' });
const wood = new THREE.MeshLambertMaterial({ color: '#6a4a2c' });
const brass = new THREE.MeshLambertMaterial({ color: '#c8a050' });
const copper = new THREE.MeshLambertMaterial({ color: '#8a5a34' });
const stake = new THREE.MeshLambertMaterial({ color: '#5a4430' });
const glass = new THREE.MeshLambertMaterial({ color: '#9fd8ec', transparent: true, opacity: 0.72 });
const glassLit = new THREE.MeshBasicMaterial({ color: '#d8fbff' });
const iceWall = new THREE.MeshLambertMaterial({ color: '#cfe8f2', transparent: true, opacity: 0.85 });
const blackSlab = new THREE.MeshLambertMaterial({ color: '#1e1e24' });
const slabSeam = new THREE.MeshBasicMaterial({ color: '#8ab8c8' });
const withy = new THREE.MeshLambertMaterial({ color: '#8a6e48' });
const withyDk = new THREE.MeshLambertMaterial({ color: '#6e5638' });
const coal = new THREE.MeshBasicMaterial({ color: '#ff6a20' });

/** A brass wheel on an iron post, to stand at and turn (a lock's, or a raid boss's trial). */
export function wheelModel(g = new THREE.Group()): { g: THREE.Group; wheel: THREE.Object3D } {
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.5), ironDk).translateY(0.06));
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1, 0.16), iron).translateY(0.6));
  const wheel = new THREE.Group(); wheel.position.set(0, 1.15, 0.14);
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 6, 20), brass));
  for (let i = 0; i < 4; i++) wheel.add(new THREE.Mesh(new THREE.BoxGeometry(1, 0.05, 0.04), brass).rotateZ((i / 4) * Math.PI));
  wheel.add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 8), copper).rotateX(Math.PI / 2));
  wheel.add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 6), wood).rotateX(Math.PI / 2).translateX(0.5).translateY(0.1));
  g.add(wheel);
  return { g, wheel };
}

export class Rooms {
  private rooms: Live[] = [];
  private ox = 0; private oz = 0; private floor = 0;
  private clock = 0;

  constructor(private host: RoomsHost, private dungeon: string, frame?: DungeonRooms) {
    const R = frame ?? ROOMS[dungeon];
    if (!R) return;
    [this.ox, this.oz] = R.origin; this.floor = R.floor;
    for (const def of R.rooms) {
      const gate = this.portcullis(def);
      host.scene.add(gate);
      gate.visible = false;
      const live: Live = { def, state: 0, gate, gateY: 1, barriers: [], lit: [], lamps: [], plates: [], keeper: null, chest: null, opened: false, wave: 0, waveMobs: [], waveT: 0, thing: null, carrying: false, harried: [], harryT: 0, lastHp: 0, chain: null, upUntil: 0, tick: 0, wheels: [], worked: 0, quarters: 0, skipped: false, barge: null, spawns: 0 };
      if (def.carry) live.thing = (def.carry.look === 'bowl' ? this.bowl.bind(this) : def.carry.look === 'case' ? this.chartCase.bind(this) : this.firePot.bind(this))(this.at(def.carry.from[0], def.carry.from[1], 0, this.fl(def) + (def.carry.fromF ?? 0)));
      if (def.gauntlet) live.chain = this.chainAt(def.gauntlet.chain, this.fl(def));
      for (const l of def.levers ?? []) { const m = def.leverStyle === 'glass' ? this.pillar(l.at, l.h ?? 2, this.fl(def)) : def.leverStyle === 'slab' ? this.slab(l.at, this.fl(def)) : def.leverStyle === 'rope' ? this.rope(l.at, l.h ?? 8, this.fl(def)) : this.hook(l.at, this.fl(def)); live.lamps.push(m); }
      for (const p of def.plates ?? []) live.plates.push({ mesh: this.plate(p, this.fl(def)), downUntil: 0 });
      for (const w of def.lock?.wheels ?? []) live.wheels.push({ ...this.lockWheel(w, this.fl(def), def.lock!.wheels), until: 0 });
      this.rooms.push(live);
    }
  }

  /** A room's own floor height. */
  private fl(def: RoomDef): number { return this.floor + (def.f ?? 0); }

  /** World position of a room-frame cell's middle, on the floor. */
  private at(x: number, z: number, lift = 0, f = this.floor): THREE.Vector3 {
    const wx = this.ox + x + 0.5, wz = this.oz + z + 0.5;
    const y = this.host.voxels.isLoaded(wx, wz) ? this.host.voxels.groundBelow(wx, f + 3, wz) : f;
    return new THREE.Vector3(wx, y + lift, wz);
  }

  private portcullis(def: RoomDef): THREE.Group {
    const g = new THREE.Group(), c = def.gate.cells, n = c.length, h = def.gate.h;
    const mid = c[Math.floor(n / 2)];
    const p = this.at(mid[0], mid[1], 0, this.fl(def));
    g.position.set(this.ox + (c[0][0] + c[n - 1][0]) / 2 + 0.5, p.y, this.oz + (c[0][1] + c[n - 1][1]) / 2 + 0.5);
    g.rotation.y = def.gate.ry;
    const w = n + 0.2;
    if (def.gate.style === 'ice') {
      // A wall of old ice, grown floor to roof: thick, cloudy, a little blue
      const panel = new THREE.Group(); g.add(panel);
      panel.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.7), iceWall).translateY(h / 2));
      for (let i = 0; i < 7; i++) panel.add(new THREE.Mesh(new THREE.BoxGeometry(0.3 + (i % 3) * 0.2, 0.6 + (i % 2) * 0.5, 0.5), glass).translateX(-w / 2 + 0.4 + (i / 6) * (w - 0.8)).translateY(0.3 + (i * 0.7) % h).translateZ(0.35));
      return g;
    }
    if (def.gate.style === 'hurdle') {
      // Wattle hurdles: a panel a block and a half wide, stakes and woven withies, wedged edge to edge
      const panel = new THREE.Group(); g.add(panel);
      const ph = Math.min(h, 3.2);
      for (let x = -w / 2; x <= w / 2 + 0.01; x += 0.5) panel.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, ph + 0.3, 0.1), stake).translateX(x).translateY((ph + 0.3) / 2 - 0.15));
      for (let y = 0.2, k = 0; y < ph; y += 0.16, k++) panel.add(new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, 0.08), k % 2 ? withy : withyDk).translateY(y).translateZ(k % 2 ? 0.05 : -0.05));
      return g;
    }
    const bar = def.gate.style === 'brass' ? brass : iron, rail = def.gate.style === 'brass' ? copper : ironDk;
    for (let i = 0; i <= n * 2; i++) g.add(new THREE.Mesh(new THREE.BoxGeometry(0.12, h, 0.12), bar).translateX(-w / 2 + (i / (n * 2)) * w).translateY(h / 2));
    for (let j = 1; j < h; j++) g.add(new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, 0.14), rail).translateY(j));
    for (let i = 0; i <= n * 2; i += 2) g.add(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 4), bar).translateX(-w / 2 + (i / (n * 2)) * w).translateY(-0.15).rotateX(Math.PI));
    // The Kilnfolk hang theirs from a toothed rack, with a cog at each end
    if (def.gate.style === 'brass') for (const x of [-w / 2 - 0.2, w / 2 + 0.2]) g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.16, 10), copper).translateX(x).translateY(h - 0.3).rotateX(Math.PI / 2));
    return g;
  }

  private hook(at: [number, number], f: number): THREE.Mesh {
    const p = this.at(at[0], at[1], 1.6, f);
    const g = new THREE.Group(); g.position.copy(p);
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.08), ironDk));
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.32, 0.3), ironDk).translateY(-0.3));
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.2), flame); glow.position.y = -0.3; glow.visible = false;
    g.add(glow);
    this.host.scene.add(g);
    return glow;
  }

  /** A bell rope, hanging out of the dark, with a woollen grip at the height of a hand; the grip's band glows once it's been rung. */
  private rope(at: [number, number], h: number, f: number): THREE.Mesh {
    const g = new THREE.Group(); g.position.copy(this.at(at[0], at[1], 0, f));
    const hemp = new THREE.MeshLambertMaterial({ color: '#b89c6a' }), wool = new THREE.MeshLambertMaterial({ color: '#a83a3a' }), pale = new THREE.MeshLambertMaterial({ color: '#e8dcc4' });
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.07, h - 1.7, 0.07), hemp).translateY(1.7 + (h - 1.7) / 2));
    for (let i = 0; i < 5; i++) g.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.15, 0.16), i % 2 ? pale : wool).translateY(1.02 + i * 0.15));
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.07), hemp).translateY(0.78));
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), flame); glow.position.y = 1.86; glow.visible = false;
    g.add(glow);
    this.host.scene.add(g);
    return glow;
  }

  /** A worn flagstone in an iron frame; the groove round it glows while it's down. */
  /** A pillar of glass grown out of the floor; the glow inside it shows when it's been struck. */
  private pillar(at: [number, number], h: number, f: number): THREE.Mesh {
    const p = this.at(at[0], at[1], 0, f);
    const g = new THREE.Group(); g.position.copy(p);
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.62, h, 0.62), glass).translateY(h / 2));
    g.add(new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.6, 4), glass).translateY(h + 0.3).rotateY(Math.PI / 4));
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.34, h * 0.8, 0.34), glassLit); glow.position.y = h * 0.45; glow.visible = false;
    g.add(glow);
    this.host.scene.add(g);
    return glow;
  }

  /**
   * A slab of the black leant against the wall by a niche; laid back, it covers the niche. The mesh
   * shown when it's "lit" is the laid slab; the leaning one (userData.other) goes when it does.
   */
  private slab(at: [number, number], f: number): THREE.Mesh {
    const p = this.at(at[0], at[1], 0, f), wall = at[1] < 0 ? -1 : 1;
    const g = new THREE.Group(); g.position.copy(p);
    const leaning = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.7, 0.22), blackSlab);
    leaning.position.set(0.3, 0.82, wall * 0.15); leaning.rotation.x = wall * 0.22; g.add(leaning);
    const laid = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.1, 0.24), blackSlab);
    laid.position.set(0, 1.55, wall * 0.62); laid.visible = false; g.add(laid);
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.02), slabSeam); seam.position.set(0, 0.6, -wall * 0.13); laid.add(seam);
    laid.userData.other = leaning;
    this.host.scene.add(g);
    return laid;
  }

  private plate(at: [number, number], f: number): THREE.Mesh {
    const p = this.at(at[0], at[1], 0.02, f);
    const g = new THREE.Group(); g.position.copy(p);
    for (const [x, z, w, d] of [[0, 0.72, 1.56, 0.12], [0, -0.72, 1.56, 0.12], [0.72, 0, 0.12, 1.32], [-0.72, 0, 0.12, 1.32]] as const) g.add(new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), ironDk).translateX(x).translateZ(z).translateY(0.04));
    const lip = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.03, 1.34), groove); lip.position.y = 0.02; g.add(lip);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.14, 1.22), stone); slab.position.y = 0.07; g.add(slab);
    slab.userData.lip = lip;
    this.host.scene.add(g);
    return slab;
  }

  /** A lock's wheel: a brass wheel of eight spokes on an iron post, facing the door it works, a crank on its rim. */
  private lockWheel(at: [number, number], f: number, all: [number, number][]): { g: THREE.Group; wheel: THREE.Object3D } {
    const p = this.at(at[0], at[1], 0, f);
    const g = new THREE.Group(); g.position.copy(p);
    // (facing the middle of the wheels, where the door is)
    const cx = all.reduce((a, w) => a + w[0], 0) / all.length, cz = all.reduce((a, w) => a + w[1], 0) / all.length;
    g.rotation.y = Math.atan2(cx - at[0], cz - at[1]);
    const wheel = wheelModel(g).wheel;
    this.host.scene.add(g);
    return { g, wheel };
  }

  /** The shepherds' fire-pot: an iron pot on three short legs, a bail handle, live coals glowing under grey ash. */
  private firePot(p: THREE.Vector3): THREE.Group {
    const g = new THREE.Group(); g.position.copy(p);
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.34, 9), ironDk).translateY(0.27));
    g.add(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 5, 12), iron).translateY(0.44).rotateX(Math.PI / 2));
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; g.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.05), ironDk).translateX(Math.cos(a) * 0.17).translateZ(Math.sin(a) * 0.17).translateY(0.07)); }
    g.add(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 4, 12, Math.PI), iron).translateY(0.44));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.04, 9), new THREE.MeshLambertMaterial({ color: '#8a8580' })).translateY(0.42));
    for (let i = 0; i < 5; i++) g.add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.08), coal).translateX(Math.cos(i * 1.3) * 0.13).translateZ(Math.sin(i * 1.3) * 0.13).translateY(0.45));
    this.host.scene.add(g);
    return g;
  }

  /** A wooden bowl of cream, brim full. */
  private bowl(p: THREE.Vector3): THREE.Group {
    const g = new THREE.Group(); g.position.copy(p);
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.16, 0.18, 12), wood).translateY(0.09));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.02, 12), new THREE.MeshLambertMaterial({ color: '#f4ecd6' })).translateY(0.17));
    this.host.scene.add(g);
    return g;
  }

  /** A long brass-bound case with a carrying handle, the kind a map goes in. */
  private chartCase(p: THREE.Vector3): THREE.Group {
    const g = new THREE.Group(); g.position.copy(p);
    const leather = new THREE.MeshLambertMaterial({ color: '#4a2e1e' });
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.3), leather).translateY(0.11));
    for (const x of [-0.43, 0, 0.43]) g.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.32), brass).translateX(x).translateY(0.11));
    g.add(new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 4, 10, Math.PI), brass).translateY(0.22));
    this.host.scene.add(g);
    return g;
  }

  /** A flat river barge on the water, bales under a blue tarpaulin and a pole (a room skipped by the boat). */
  private bargeAt(at: [number, number], f: number): THREE.Group {
    const p = this.at(at[0], at[1], 0, f - 1), g = new THREE.Group();
    g.position.set(p.x, f - 0.55, p.z);
    const hull = new THREE.MeshLambertMaterial({ color: '#3e2c1c' }), tarp = new THREE.MeshLambertMaterial({ color: '#2a4a8a' });
    g.add(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 5.2), hull).translateY(0.25));
    g.add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 4.8), wood).translateY(0.52));
    for (const z of [-1.2, 0, 1.2]) g.add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.7, 1.0), tarp).translateY(0.92).translateZ(z));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 4.2, 5), wood).translateY(1.6).translateZ(-2.2).rotateX(0.4));
    this.host.scene.add(g);
    return g;
  }

  /** A counterweight's chain down from the roof, a ring on the end of it to haul by. */
  private chainAt(at: [number, number], f: number): THREE.Group {
    const p = this.at(at[0], at[1], 0, f), g = new THREE.Group(); g.position.copy(p);
    for (let y = 1.1; y < 4.8; y += 0.22) g.add(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 4, 8), ironDk).translateY(y).rotateY((y * 4.5) % 2 < 1 ? 0 : Math.PI / 2));
    g.add(new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 5, 12), iron).translateY(0.92));
    this.host.scene.add(g);
    return g;
  }

  private chestAt(def: RoomDef): THREE.Group {
    const g = new THREE.Group(); g.position.copy(this.at(def.chest[0], def.chest[1], 0, this.fl(def)));
    g.add(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.6, 0.7), wood).translateY(0.3));
    g.add(new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.24, 0.74), wood).translateY(0.72));
    for (const x of [-0.42, 0.42]) g.add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 0.76), brass).translateX(x).translateY(0.43));
    this.host.scene.add(g);
    return g;
  }

  // ---------------------------------------------------------------- The gates
  private shut(r: Live): void {
    const v = this.host.voxels;
    if (r.barriers.length) return; // (hurdles: shut since the run began)
    for (const [x, z] of r.def.gate.cells) {
      const wx = this.ox + x, wz = this.oz + z, y0 = Math.floor(this.at(x, z, 0, this.fl(r.def)).y), P = this.host.player();
      if (Math.floor(P.x) === wx && Math.floor(P.z) === wz) continue;
      for (let y = y0; y < y0 + r.def.gate.h; y++) if (v.get(wx, y, wz) === B.Air) { v.set(wx, y, wz, B.Barrier); r.barriers.push([wx, y, wz]); }
    }
    r.gate.visible = true; r.gateY = 1; // (drops in update)
  }

  private open(r: Live): void {
    for (const [x, y, z] of r.barriers) if (this.host.voxels.get(x, y, z) === B.Barrier) this.host.voxels.set(x, y, z, B.Air);
    r.barriers = [];
  }

  // ---------------------------------------------------------------- The run
  /** Starts a room (state 1) or finishes it (state 2): from here, or from another member. */
  private setState(i: number, s: 1 | 2, local: boolean): void {
    const r = this.rooms[i];
    if (!r || s <= r.state) return;
    if (s === 1) {
      r.state = 1;
      this.shut(r);
      this.host.banner(r.def.title, r.def.kind === 'levers' ? r.def.how ?? (r.def.leverStyle === 'glass' ? 'Strike the pillars in the right order' : r.def.leverStyle === 'slab' ? 'Lay the black back in the right order' : 'Light the lamps in the right order') : r.def.kind === 'plates' ? 'Hold the plates down together' : r.def.kind === 'waves' ? 'Hold the room' : r.def.kind === 'carry' ? `Carry ${r.def.carry!.thing} through` : r.def.kind === 'gauntlet' ? 'Haul the chain, then run' : r.def.kind === 'lock' ? 'Turn the wheels together, and hold them' : 'Take the key off the one who carries it');
      this.host.system(r.def.start);
      if (r.def.lock && (this.host.lockShare?.() ?? 1) < 1) this.host.system(r.def.lock.known);
      this.host.sound('bell', 0.6);
      if (r.def.waves) this.wave(r, 0);
      if (r.def.gauntlet) this.host.ground(this.stones(r, i), []);
      if (r.def.keeper) {
        const k = r.def.keeper, f = this.fl(r.def), p = this.at(k.at[0], k.at[1], 0, f);
        r.keeper = this.mk(r, k.type, p.x, p.y, p.z, k.name);
        for (const [x, z, t] of k.crew) { const q = this.at(x, z, 0, f); this.mk(r, t, q.x, q.y, q.z); }
      }
    } else {
      // (skipped by the run's setup: here, or for another member, whose word comes first)
      if (r.state === 0 && r.def.skipWith && this.host.skips?.(r.def.skipWith)) r.skipped = true;
      if (r.state === 0) this.shut(r);
      r.state = 2;
      this.open(r);
      if (r.def.gauntlet) this.host.ground([], this.stones(r, i).map((h) => h.id));
      // The thing carried is set down where it goes
      if (r.def.carry && r.thing) { r.carrying = false; r.thing.position.copy(this.at(r.def.carry.to[0], r.def.carry.to[1], 0, this.fl(r.def))); }
      this.host.system(r.skipped && r.def.skipped ? r.def.skipped : r.def.done);
      this.host.sound('discover');
      if (r.skipped && r.def.boat && !r.barge) r.barge = this.bargeAt(r.def.boat, this.fl(r.def));
      r.chest = this.chestAt(r.def);
    }
    if (local) this.host.share(i, s);
  }

  /** A creature of the room's own, numbered by room and by how many came before it, so the group's games agree which is which. */
  private mk(r: Live, t: string, x: number, y: number, z: number, name?: string): Enemy {
    return this.host.spawn(t, x, y, z, name, this.rooms.indexOf(r) * 60 + r.spawns++);
  }

  /** A wave of a waves room comes in. */
  private wave(r: Live, n: number): void {
    r.wave = n; r.waveT = 0;
    if (n > 0 && r.def.waveSays?.[n - 1]) this.host.system(r.def.waveSays[n - 1]);
    const f = this.fl(r.def);
    r.waveMobs = (r.def.waves?.[n] ?? []).map(([x, z, t]) => { const q = this.at(x, z, 0, f); return this.mk(r, t, q.x, q.y, q.z); });
  }

  /** A gauntlet's stones, for the ground's hazards. */
  private stones(r: Live, i: number): Hazard[] {
    const G = r.def.gauntlet!, f = this.fl(r.def);
    return G.stones.map(([x, z, phase], k) => ({ id: `room:${this.dungeon}:${i}:${k}`, kind: 'rockfall' as const, x: this.ox + x + 0.5, z: this.oz + z + 0.5, r: G.r, every: G.every, windup: Math.min(1.4, G.every * 0.5), first: 1 + phase, y: f }));
  }

  /** The chain hauled: the gate goes up for a while (here, or another member hauled it). */
  private haul(i: number, local: boolean): void {
    const r = this.rooms[i];
    if (!r || r.state !== 1 || !r.def.gauntlet) return;
    r.upUntil = this.clock + r.def.gauntlet.secs * (this.host.hard ? CORRUPTED.gauntlet : 1); r.tick = 3;
    this.open(r);
    this.host.system(r.def.gauntlet.haul);
    this.host.sound('open');
    if (local) this.host.share(i, 3);
  }

  /** The thing taken up: the room starts the first time. */
  private takeUp(i: number): void {
    const r = this.rooms[i];
    r.carrying = true; r.lastHp = this.host.hp();
    if (r.state === 0) this.setState(i, 1, true);
    else this.host.system(r.def.carry!.again);
    this.host.sound('click');
  }

  /** Another member moved a room on (3: hauled a gauntlet's chain). */
  remote(i: number, state: number): void { if (state === 1 || state === 2) this.setState(i, state, false); else if (state === 3) this.haul(i, false); }

  update(dt: number): void {
    this.clock += dt;
    const P = this.host.player();
    this.rooms.forEach((r, i) => {
      // The portcullis drops when the room shuts and rises when it's done
      const early = !!r.def.gate.early && r.state === 0;
      const want = (r.state === 1 || early) && this.clock >= r.upUntil ? 0 : 1;
      if (early && !r.barriers.length && this.host.voxels.isLoaded(this.ox + r.def.gate.cells[0][0], this.oz + r.def.gate.cells[0][1])) { this.shut(r); r.gateY = 0; }
      if (r.def.gate.style === 'hurdle' || r.def.gate.style === 'ice') {
        // Hurdles stand across the way from the start, and go down flat when the room's done
        if (r.state === 0 && !r.barriers.length && this.host.voxels.isLoaded(this.ox + r.def.gate.cells[0][0], this.oz + r.def.gate.cells[0][1])) { this.shut(r); r.gate.visible = true; r.gateY = 0; }
        if (r.state === 2 && r.gateY < 1) {
          r.gateY = Math.min(1, r.gateY + dt * 1.6);
          const panel = r.gate.children[0];
          if (r.def.gate.style === 'ice') { panel.scale.set(1 + r.gateY * 0.3, 1 - r.gateY, 1 + r.gateY); if (r.gateY >= 1) r.gate.visible = false; }
          else panel.rotation.x = -(Math.PI / 2) * r.gateY * r.gateY;
        }
      } else if (r.gate.visible) {
        r.gateY += Math.sign(want - r.gateY) * Math.min(Math.abs(want - r.gateY), dt * (want > r.gateY ? 0.8 : 3));
        const base = r.gate.userData.base ?? (r.gate.userData.base = r.gate.position.y);
        r.gate.position.y = base + r.gateY * (r.def.gate.h - 0.3);
        if (r.state === 2 && r.gateY >= 1) r.gate.visible = false;
        if (r.state === 1 && r.gateY >= 1 && this.clock >= r.upUntil) r.gate.visible = true;
      }
      const [x0, z0, x1, z1] = r.def.box;
      const inside = P.x >= this.ox + x0 && P.x <= this.ox + x1 + 1 && P.z >= this.oz + z0 && P.z <= this.oz + z1 + 1 && Math.abs(P.y - this.fl(r.def)) < 6;
      if (r.state === 0 && inside && r.def.skipWith && this.host.skips?.(r.def.skipWith)) { this.setState(i, 2, true); return; }
      if (r.state === 0 && inside && r.def.kind !== 'carry' && (r.def.after === undefined || this.host.bossDone?.(r.def.after))) this.setState(i, 1, true);
      if (r.state !== 1) return;
      // Plates: down while you stand on one, and for a while after
      if (r.def.kind === 'plates') {
        const on = [P, ...(this.host.others?.() ?? [])]; // (anyone's weight will do)
        for (const pl of r.plates) {
          const c = pl.mesh.parent!.position;
          if (on.some((q) => Math.hypot(q.x - c.x, q.z - c.z) < 0.9 && Math.abs(q.y - c.y) < 1.2)) {
            if (pl.downUntil < this.clock) this.host.sound('click');
            pl.downUntil = this.clock + (r.def.hold ?? 5) * (this.host.hard ? CORRUPTED.hold : 1);
          }
          const down = pl.downUntil > this.clock;
          pl.mesh.material = down ? stoneDown : stone;
          pl.mesh.position.y = down ? 0.02 : 0.07; // sunk into its frame
          (pl.mesh.userData.lip as THREE.Mesh).material = down ? grooveLit : groove;
        }
        if (r.plates.every((pl) => pl.downUntil > this.clock)) this.setState(i, 2, true);
      }
      // Lock: each wheel turns while someone's at it (and a while after); all together, the wards go over
      if (r.def.kind === 'lock') {
        const L = r.def.lock!, near = [P, ...(this.host.others?.() ?? [])];
        for (const w of r.wheels) {
          const c = w.g.position;
          if (near.some((q) => Math.hypot(q.x - c.x, q.z - c.z) < 1.5 && Math.abs(q.y - c.y) < 2)) {
            if (w.until < this.clock) this.host.sound('click');
            w.until = this.clock + L.hold * (this.host.hard ? CORRUPTED.hold : 1);
          }
          if (w.until > this.clock) w.wheel.rotation.z -= dt * 2.2;
        }
        if (r.wheels.every((w) => w.until > this.clock)) {
          r.worked += dt;
          const need = L.work * (this.host.lockShare?.() ?? 1), q = Math.floor((r.worked / need) * 4);
          if (q > r.quarters && q < 4) { r.quarters = q; if (L.says[q - 1]) this.host.system(L.says[q - 1]); this.host.sound('bell', 0.3 + 0.1 * q); }
          if (r.worked >= need) { this.setState(i, 2, true); return; }
        }
        r.harryT += dt;
        if (r.harryT >= L.every * (this.host.hard ? CORRUPTED.harry : 1) && r.harried.filter((e) => e.alive).length < 3) {
          r.harryT = 0;
          const [x, z, t] = L.harry[r.harried.length % L.harry.length], q = this.at(x, z, 0, this.fl(r.def));
          r.harried.push(this.mk(r, t, q.x, q.y, q.z));
        }
      }
      // Carry: the thing goes with you, and down if you're struck; harriers come for it; set it down where it goes
      if (r.def.kind === 'carry' && r.thing) {
        const C = r.def.carry!, f = this.fl(r.def), hp = this.host.hp();
        if (r.carrying) {
          const to = this.at(C.to[0], C.to[1], 0, f), dx = to.x - P.x, dz = to.z - P.z, d = Math.hypot(dx, dz) || 1;
          // (in the right hand, out to the side, so it shows past you)
          r.thing.position.set(P.x + (dx / d) * 0.3 - (dz / d) * 0.5, P.y + 0.8, P.z + (dz / d) * 0.3 + (dx / d) * 0.5);
          if (hp < r.lastHp) {
            r.carrying = false;
            r.thing.position.set(P.x, this.host.voxels.groundBelow(P.x, P.y + 1, P.z), P.z);
            this.host.system(C.drop);
            this.host.sound('click', 0.6);
          } else if (d < 2.2) { this.setState(i, 2, true); return; }
        }
        r.lastHp = hp;
        r.harryT += dt;
        if (r.harryT >= C.every * (this.host.hard ? CORRUPTED.harry : 1) && r.harried.filter((e) => e.alive).length < 3) {
          r.harryT = 0;
          const [x, z, t] = C.harry[r.harried.length % C.harry.length], q = this.at(x, z, 0, f);
          r.harried.push(this.mk(r, t, q.x, q.y, q.z));
        }
      }
      // Gauntlet: the gate drops again when the weight's down, counted out; through it while it's up, and you're done
      if (r.def.kind === 'gauntlet') {
        const G = r.def.gauntlet!, [a0, b0, a1, b1] = G.past;
        const past = P.x >= this.ox + a0 && P.x <= this.ox + a1 + 1 && P.z >= this.oz + b0 && P.z <= this.oz + b1 + 1 && Math.abs(P.y - this.fl(r.def)) < 4;
        if (past) { this.setState(i, 2, true); return; }
        if (r.upUntil > 0) {
          const left = r.upUntil - this.clock;
          if (left > 0 && left < r.tick) { r.tick--; this.host.sound('click', 0.8); }
          if (left <= 0) { r.upUntil = 0; this.shut(r); this.host.system(G.shut); this.host.sound('bell', 0.4); }
        }
      }
      // Keeper: down, and the gate's key with them
      if (r.def.kind === 'keeper' && r.keeper && !r.keeper.alive) this.setState(i, 2, true);
      // Waves: the next comes when this one's down, or after half a minute regardless
      if (r.def.kind === 'waves') {
        r.waveT += dt;
        const clear = r.waveMobs.every((e) => !e.alive), last = r.wave >= (r.def.waves?.length ?? 1) - 1;
        if (last && clear) this.setState(i, 2, true);
        else if (!last && (clear || r.waveT > (this.host.hard ? CORRUPTED.waveSecs : 30))) this.wave(r, r.wave + 1);
      }
    });
  }

  /** Things to press E on: the lamp hooks, the clue, the room chests. */
  candidates(P: THREE.Vector3): { label: string; pos: THREE.Vector3; use: () => void }[] {
    const out: { label: string; pos: THREE.Vector3; use: () => void }[] = [];
    this.rooms.forEach((r, i) => {
      const d = r.def;
      if (d.clue) {
        const c = this.at(d.clue[0], d.clue[1], 1, this.fl(d));
        if (Math.hypot(P.x - c.x, P.z - c.z) < 2.4 && Math.abs(P.y + 1 - c.y) < 3) out.push({ label: 'Read ' + d.clue[2].replace(/^The /, 'the '), pos: c, use: () => this.host.read(d.clue![2], d.clue![3]) });
      }
      if (r.state === 1 && d.levers) d.levers.forEach((l, k) => {
        const m = r.lamps[k], p = m.getWorldPosition(new THREE.Vector3());
        if (m.visible || Math.hypot(P.x - p.x, P.z - p.z) > 2.2 || Math.abs(P.y - p.y) > 3.5) return;
        out.push({ label: l.label, pos: p, use: () => this.pull(i, k) });
      });
      if (r.state < 2 && r.thing && !r.carrying && (d.after === undefined || this.host.bossDone?.(d.after)) && Math.hypot(P.x - r.thing.position.x, P.z - r.thing.position.z) < 2.2 && Math.abs(P.y - r.thing.position.y) < 3) {
        out.push({ label: 'Take up ' + d.carry!.thing, pos: r.thing.position.clone().setY(r.thing.position.y + 0.6), use: () => this.takeUp(i) });
      }
      if (r.state === 1 && r.chain && this.clock >= r.upUntil && Math.hypot(P.x - r.chain.position.x, P.z - r.chain.position.z) < 2.2 && Math.abs(P.y - r.chain.position.y) < 3) {
        out.push({ label: 'Haul on the chain', pos: r.chain.position.clone().setY(r.chain.position.y + 1), use: () => this.haul(i, true) });
      }
      if (r.state === 2 && r.chest && !r.opened && Math.hypot(P.x - r.chest.position.x, P.z - r.chest.position.z) < 2.4 && Math.abs(P.y - r.chest.position.y) < 2.5) {
        out.push({ label: 'Open the chest', pos: r.chest.position.clone().setY(r.chest.position.y + 0.8), use: () => this.openChest(r) });
      }
    });
    return out;
  }

  /** Is the room with this id done? */
  isDone(id: string): boolean { return this.rooms.some((r) => r.def.id === id && r.state === 2); }

  /** The wheels and plates of a room under way, for a raid's henchmen to stand at (via: the middle of the room, for a plate up a passage). */
  posts(): { k: string; at: THREE.Vector3; via: THREE.Vector3 | undefined }[] {
    const r = this.rooms.find((x) => x.state === 1 && (x.def.kind === 'lock' || x.def.kind === 'plates'));
    if (!r) return [];
    if (r.def.kind === 'lock') return r.wheels.map((w, i) => ({ k: 'w' + i, at: w.g.position, via: undefined }));
    const [x0, z0, x1, z1] = r.def.box, mid = this.at((x0 + x1) / 2, (z0 + z1) / 2, 0, this.fl(r.def));
    return r.plates.map((p, i) => ({ k: 'p' + i, at: p.mesh.parent!.position, via: mid }));
  }

  /** A lock under way: the wheel to go to next (the one that stops soonest), for the dungeon bot. */
  lockAim(): THREE.Vector3 | null {
    const r = this.rooms.find((x) => x.state === 1 && x.def.kind === 'lock');
    if (!r) return null;
    return [...r.wheels].sort((a, b) => a.until - b.until)[0]?.g.position ?? null;
  }

  /**
   * Where the dungeon bot should go for the rooms (or null): a lock's wheel; a carried thing's drop-off, or the
   * thing itself when it's down, while its room waits; a room waiting on a boss who is down; the room with this id
   * (the run's finish) when every room before it is done.
   */
  /** Whether the last aim was a plate (to be stood on, not reached for). */
  aimOnPlate = false;
  aim(finish?: string): THREE.Vector3 | null {
    this.aimOnPlate = false;
    const lock = this.lockAim();
    if (lock) return lock;
    // A lamp (pillar, slab) room under way: the next one in its order, as the clue reads it
    for (const r of this.rooms) {
      if (r.state !== 1 || !r.def.levers) continue;
      const next = r.def.order?.[r.lit.length];
      if (next !== undefined && r.lamps[next]) return r.lamps[next].getWorldPosition(new THREE.Vector3());
    }
    // A gauntlet under way: the chain while the grille's down, the far side while it's up
    for (const r of this.rooms) {
      if (r.state !== 1 || !r.def.gauntlet || !r.chain) continue;
      if (r.upUntil > this.clock) { const [a0, b0, a1, b1] = r.def.gauntlet.past; return this.at((a0 + a1 + 1) / 2, (b0 + b1 + 1) / 2, 0, this.fl(r.def)); }
      return r.chain.position.clone();
    }
    // Plates under way: the one that's been up longest (each stays down a while after you step off)
    for (const r of this.rooms) {
      if (r.state !== 1 || r.def.kind !== 'plates' || !r.plates.length) continue;
      const pl = r.plates.reduce((a, b) => (b.downUntil < a.downUntil ? b : a));
      this.aimOnPlate = true;
      return pl.mesh.parent!.position.clone();
    }
    // (not while a fight room is still going: its gate is down across the way)
    const busy = this.rooms.some((x) => x.state === 1 && x.def.kind === 'waves');
    for (const r of this.rooms) {
      if (busy || r.def.kind !== 'carry' || r.state === 2 || !r.thing) continue;
      if (r.def.after !== undefined && !this.host.bossDone?.(r.def.after)) continue;
      // (not begun: only if its gate is already down across the way, as hurdles and ice are from the start)
      if (r.state === 0 && !r.def.gate.early && !r.barriers.length) continue;
      return r.carrying ? this.at(r.def.carry!.to[0], r.def.carry!.to[1], 0, this.fl(r.def)) : r.thing.position.clone();
    }
    // A room that waits behind a fight, its fight won, that nobody has walked into yet
    const wait = this.rooms.find((r) => r.state === 0 && r.def.kind !== 'carry' && r.def.after !== undefined && this.host.bossDone?.(r.def.after));
    if (wait) { const [x0, z0, x1, z1] = wait.def.box; return this.at((x0 + x1) / 2, (z0 + z1) / 2, 0, this.fl(wait.def)); }
    // (the finish once every room before it is done)
    const k = this.rooms.findIndex((r) => r.def.id === finish), fin = k >= 0 && this.rooms[k].state === 0 && this.rooms.slice(0, k).every((r) => r.state === 2) ? this.rooms[k] : null;
    if (fin) { const [x0, z0, x1, z1] = fin.def.box; return this.at((x0 + x1) / 2, (z0 + z1) / 2, 0, this.fl(fin.def)); }
    return null;
  }

  /** The middles of the rooms nobody has walked into yet that would start if somebody did (for the bot: a room's gate
   * keeps what's past it out of reach until the room is begun). */
  unstarted(): THREE.Vector3[] {
    return this.rooms.filter((r) => r.state === 0 && r.def.kind !== 'carry' && (r.def.after === undefined || this.host.bossDone?.(r.def.after)))
      .map((r) => { const [x0, z0, x1, z1] = r.def.box; return this.at((x0 + x1) / 2, (z0 + z1) / 2, 0, this.fl(r.def)); });
  }

  /** Is the bot carrying something? */
  carrying(): boolean { return this.rooms.some((r) => r.carrying); }

  /** A lamp hook lit: the right one next, or the room punishes you and the lamps go out. */
  private pull(i: number, k: number): void {
    const r = this.rooms[i], order = r.def.order ?? [];
    if (order[r.lit.length] === k) {
      r.lit.push(k);
      r.lamps[k].visible = true;
      if (r.lamps[k].userData.other) (r.lamps[k].userData.other as THREE.Object3D).visible = false;
      const rung = r.def.leverStyle === 'glass' || r.def.leverStyle === 'rope';
      this.host.sound(rung ? 'bell' : r.def.leverStyle === 'slab' ? 'open' : 'click', rung ? 0.35 + 0.15 * r.lit.length : 1);
      if (r.lit.length === order.length) this.setState(i, 2, true);
      return;
    }
    // Wrong: every lamp goes out, and something comes out of the dark
    r.lit = [];
    for (const m of r.lamps) { m.visible = false; if (m.userData.other) (m.userData.other as THREE.Object3D).visible = true; }
    this.host.system(r.def.wrongSays ?? (r.def.leverStyle === 'glass' ? 'The pillar gives a flat note and the others go dark. The floor cracks, and something comes up through it.'
      : r.def.leverStyle === 'slab' ? 'The slab won\'t sit. The others slide off their niches, and two of the guard climb out of the dark to see who\'s robbing them.'
      : 'The lamp gutters, and the others go out with it. Something in the gallery heard that.'));
    this.host.sound('bell', 0.4);
    const p = this.host.player();
    const wrong = this.host.hard ? Array.from({ length: CORRUPTED.wrong }, () => r.def.wrong ?? []).flat() : r.def.wrong ?? [];
    wrong.forEach((t, n) => this.host.spawn(t, p.x + (n % 2 ? 3 : -3), p.y, p.z + 3 + Math.floor(n / 2) * 2));
  }

  private openChest(r: Live): void {
    r.opened = true;
    if (r.chest) { this.host.scene.remove(r.chest); r.chest = null; }
    const lv = this.host.level();
    this.host.reward(Math.round(120 + lv * 18), Math.round(14 + lv * 1.6), this.host.chestItems?.() ?? [], r.def.title + '\'s chest');
  }

  dispose(): void {
    for (const r of this.rooms) {
      this.open(r);
      this.host.scene.remove(r.gate);
      for (const m of r.lamps) if (m.parent) this.host.scene.remove(m.parent);
      for (const p of r.plates) if (p.mesh.parent) this.host.scene.remove(p.mesh.parent);
      for (const w of r.wheels) this.host.scene.remove(w.g);
      if (r.chest) this.host.scene.remove(r.chest);
      if (r.thing) this.host.scene.remove(r.thing);
      if (r.chain) this.host.scene.remove(r.chain);
    }
    this.rooms.forEach((r, i) => { if (r.def.gauntlet) this.host.ground([], this.stones(r, i).map((h) => h.id)); });
    this.rooms = [];
  }
}
