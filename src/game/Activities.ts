import { MADE_SETS } from '../data/armour';
import { holds, tally } from '../data/reasons';
import { festivalAt } from '../data/festivals';
import { dungeonArmour } from '../data/armour';
import { DUNGEON_WEAPONS } from '../data/weapons';
import * as THREE from 'three';
import { FORT_BY_ID, FORT_RESPAWN } from '../data/forts';
import { OUTLAW_BY_ID } from '../data/outlawCamps';
import { handDef, Outlaws } from './Outlaws';
import { Duels } from './Duels';
import { regionLevel } from '../data/scaling';
import { realmNow } from '../world/clock';
import { DRAGONS, isBrood, THANKS_SECS } from '../data/serraBrood';
import { Brood } from './Brood';
import { BOSS_UP, BOSS_WARN, BossDef, EventDef, EVENTS, SHARDFALL_EVERY, SHARDFALLS, WORLD_BOSSES, WORLD_STATES } from '../data/activities';
import { basketMesh, brokenFold, burntGround, captureFlag, charMark, crateMesh, cuttingMesh, sheafMesh, toolMesh, dugNests, eggMesh, fireSpot, glintMesh, goatMesh, sheepMesh, wardMesh } from './EventParts';
import { Lids, tapParts } from './Lids';
import { LID_BY_ID, LID_DAILY, LIDS, lidTurn } from '../data/lids';
import type { War } from './War';
import { HOLD, SIDE } from '../data/war';
import { EnemyDef, EnemyType, ENEMIES } from '../data/gameplay';
import { ITEMS } from '../data/items';
import { Enemy, type EnemyContext } from '../entities/Enemy';
import type { MapMarker } from '../ui/Hud';
import { plan, Site } from '../world/sites';
import { REGION_INFO, RegionId, SEA } from '../world/terrain';
import { Tasks } from './Tasks';
import { Escorts } from './Escorts';
import { Puzzles } from './Puzzles';
import { LOOSE_MAPS, RARES, RareDef, rareLairs, TREASURE_MAPS, TreasureMap, treasureSpot } from '../data/wilds';
import { hash2 } from '../world/noise';
import type { VoxelWorld } from '../world/VoxelWorld';
import { DELVE_ROOMS } from '../data/rooms';
import { DELVE_CHAMPIONS } from '../data/champions';
import { Rooms } from './Rooms';
import type { Hazard } from '../data/hazards';
import { B } from '../world/blocks';

// The world's activities, in the manner of the big online games:
//   dynamic events (GW2): flare up when you come near, run in waves against the clock, pay out by
//     how much of the work was yours (gold, silver, bronze);
//   world bosses: rise on a schedule every player shares (it runs off the real clock), announced
//     ahead, with ground quakes to dodge and adds called in as they weaken;
//   Shardfalls (ESO's dark anchors, reworked): a star comes down in Scarth, one site after another;
//   public dungeons and delves (ESO): creatures that live there and come back, a champion, a chest;
//   vistas (GW2): climb, look, and the camera takes in the view; wonders pay for being found;
//   rares and treasure maps (data/wilds.ts): named creatures that turn up at landmarks, and maps
//     that mark where something was buried.

export interface ActivityHost {
  scene: THREE.Scene;
  voxels: VoxelWorld;
  player(): THREE.Vector3;
  alive(): boolean;
  addEnemy(e: Enemy): void;
  removeEnemy(e: Enemy): void;
  hitPlayer(damage: number, from: Enemy): void;
  reward(xp: number, marks: number, items: string[], why: string): { xp: number; marks: number } | void;
  /** A reward already reckoned at your own level (a delve room's chest), paid as it is, not scaled again. */
  rewardHere?(xp: number, marks: number, items: string[], why: string): void;
  /** The player's level (everything scales to it). */
  level?(): number;
  banner(title: string, sub: string): void;
  card?(c: EventCard): void;
  system(text: string): void;
  sound(name: 'discover' | 'levelUp' | 'bell' | 'open'): void;
  /** Standing in a region goes up (game/Game.ts gainStanding). */
  standing?(region: string, n: number): void;
  flag(key: string): unknown;
  setFlag(key: string, value: unknown): void;
  /** The hour where you are. */
  hour?(): number;
  discovered(id: string): boolean;
  cinematic(view: [number, number, number, number, number, number], then: () => void): void;
  setEvent(panel: EventPanel | null): void;
  /** An enemy fell other than by the player's blow (a shared boss): run the game's kill handling. */
  killed?(e: Enemy): void;
  /** Work toward the day's writs. */
  daily?(kind: 'event' | 'chore'): void;
  /** Someone speaks: in the chat, and in a bubble over them if one is given (an escort's walker). */
  say?(who: string, text: string, bubble?: number): void;
  /** The pack: treasure maps are read from it, and spent when dug. */
  count(item: string): number;
  take(item: string, n?: number): boolean;
  /** What a delve's room needs beyond the rest (game/Rooms.ts): any sound, a page to read, the player's health, its falling stones. */
  rooms?: { sfx(name: string, v?: number): void; read(title: string, text: string): void; hp(): number; ground(add: Hazard[], remove: string[]): void;
    /** A room moved on here: told to the group (server/social.mjs gRoom). */
    share?(site: string, i: number, s: number): void };
  /** Online: the world boss's health is the server's, shared with every player there. */
  shared?: {
    on(): boolean; sync(id: string, cycle: number, max: number): void; hit(id: string, cycle: number, dmg: number, max: number): void;
    evStart(id: string, waves: number[], time: number, cooldown: number, more?: { extra: number; after: string | null; ws: string[] }): void; evKill(id: string): void;
    evWork(id: string): void; evFail(id: string): void;
  };
  /** Sights for the events: smoke off a fire, a splash of water, sparks, dust off a struck ward. */
  fx?: { smoke(at: THREE.Vector3): void; splash(at: THREE.Vector3, n: number): void; fire(at: THREE.Vector3): void; dust(at: THREE.Vector3): void };
  /** Other players within r of a point (an event grows with the crowd at it). */
  nearbyPlayers?(x: number, z: number, r: number): number;
  /** The ground moves. */
  shake?(n: number): void;
}

export interface EventPanel { kind: 'event' | 'boss' | 'shard' | 'task' | 'escort'; title: string; goal: string; progress: number; count: string; time?: number;
  /** Each thing it wants, on a line of its own (in place of the one bar): 0 to 1, how it reads, and whether it's something to keep up rather than get done. */
  rows?: { text: string; at: number; count: string; keep?: boolean }[];
  /** How much of it has been your doing, 0 to 1: what medal it would be if it ended now. Others here helping. */
  share?: number; others?: number }
/** An event beginning or ending, told on a card under the top of the screen (ui/Hud.eventCard). */
export interface EventCard { icon: string; state: 'start' | 'won' | 'lost'; title: string; sub: string; medal?: 'Gold' | 'Silver' | 'Bronze'; marks?: number; xp?: number; items?: string[] }

interface FireSpot { at: THREE.Vector3; state: 'wait' | 'burn' | 'out' | 'gone'; t: number; puff: number; mesh?: THREE.Object3D; flame?: THREE.Mesh }
interface Pick { at: THREE.Vector3; got: boolean; mesh: THREE.Group; glint: THREE.Mesh }
/** An event running here. killed is our own share (kills, fires out, things carried); kills and extra are the whole of it. */
interface LiveEvent {
  /** A gate still standing between you and the rest of it (EventDef.siege). */
  gated?: boolean;
  def: EventDef; wave: number; enemies: Enemy[]; killed: number; total: number; endsAt: number;
  shared?: { killed: number; work: number }; stalled?: number; sw?: number;
  kills: number; extra: number; sizes: number[]; work: number; lost: number; startAt: number; begun: boolean; losing?: boolean; others: number; nextFire: number;
  ward?: { pos: THREE.Vector3; hp: number; max: number; mesh: THREE.Group; said: number; shake: number };
  fires?: FireSpot[]; picks?: Pick[];
  /** Their lookout: the blocks it was built of (and what stood there before), and where its foot is. */
  tower?: { cells: [number, number, number, number, number][]; foot: THREE.Vector3 };
  /** Ground to hold: its pole and ring, the banner that climbs it, and how long it's been held toward the next tenth. */
  flag?: { root: THREE.Group; cloth: THREE.Mesh; ring: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; held: number };
  /** Marks it leaves (black rings where the fires were). */
  parts: THREE.Object3D[];
}
interface LiveBoss { def: BossDef; enemy: Enemy; cycle: number; calls: number; nextQuake: number; quake?: { at: THREE.Vector3; t: number }; adds: Enemy[]; shared: boolean; hitByMe: boolean; credit: boolean }
interface LiveShard { idx: number; cycle: number; wave: number; enemies: Enemy[]; crystal: THREE.Group; fall: number }

const QUAKE_R = 8, QUAKE_WINDUP = 1.8;
/** A shared world boss's health on the realm server, the same for everyone whatever their level. */
const SHARED_HP = 20000;

/** A bigger, harder one of an ordinary creature: event leaders and dungeon champions. */
function championOf(type: EnemyType, scale = 1.4): EnemyDef {
  const d = ENEMIES[type];
  return { ...d, name: (d.elite ? '' : 'Champion ') + d.name, hp: Math.round(d.hp * 3.6), damage: Math.round(d.damage * 1.35), scale: (d.scale ?? 1) * scale, xp: d.xp * 4, elite: true, marks: [d.marks[0] * 3, d.marks[1] * 3], respawn: 300 };
}

/** What a standing stone's seam has been feeding: its own body, name and size (data/lids.ts). */
function bloomOf(stone: string): EnemyDef {
  const d = ENEMIES['lidbloom' as EnemyType];
  return { ...d, ...LID_BY_ID[stone].bloom, hp: d.hp * 3, damage: Math.round(d.damage * 1.2), xp: d.xp * 3, elite: true, marks: [d.marks[0] * 3, d.marks[1] * 3] };
}

export class Activities {
  private cool = new Map<string, number>();
  private live = new Map<string, LiveEvent>();
  /** Online: when we last asked the server about each event (so we don't ask every second). */
  private asked = new Map<string, number>();
  private boss: LiveBoss | null = null;
  private announced = new Set<string>();
  private shard: LiveShard | null = null;
  private dungeons = new Map<string, Enemy[]>();
  /** A delve's room while you're by it (data/rooms.ts DELVE_ROOMS), and what it has called up. */
  private delveRooms = new Map<string, { rooms: Rooms; mobs: Enemy[] }>();
  /** Rooms a groupmate moved on before you got there (kept a while, played as you come by). */
  private roomNews = new Map<string, { at: number; moves: [number, number][] }>();
  /** A groupmate started or finished a delve's room, or hauled its chain: the same here. */
  groupRoom(site: string, i: number, s: number): void {
    if (this.outlaws.remote(site, i, s)) return;
    const d = this.delveRooms.get(site);
    if (d) { d.rooms.remote(i, s); return; }
    if (s === 3) return; // (a chain hauled is only for whoever's there)
    const n = this.roomNews.get(site) ?? { at: 0, moves: [] };
    n.at = performance.now(); n.moves.push([i, s]);
    this.roomNews.set(site, n);
  }
  /** The outlaw camps (game/Outlaws.ts). */
  readonly outlaws: Outlaws;
  private checkTimer = 0;
  private clock = 0;
  private quakeMesh: THREE.Mesh;
  private sites: Site[];
  readonly tasks: Tasks;
  readonly escorts: Escorts;
  readonly puzzles: Puzzles;
  readonly duels: Duels;
  /** Serra's standing stones: their light, their capstones and their taps (data/lids.ts). */
  readonly lids: Lids;

  constructor(private host: ActivityHost) {
    this.tasks = new Tasks(host, (def, x, z) => this.spawn(def, x, z, false));
    this.escorts = new Escorts(host, (def, x, z) => this.spawn(def, x, z, false));
    this.duels = new Duels(host, (def, x, z) => this.spawn(def, x, z, false));
    this.puzzles = new Puzzles(host);
    this.lids = new Lids({ scene: host.scene, voxels: host.voxels, now: () => this.now(), shut: (l, turn) => host.flag('lid:' + l.id) === turn, shake: (n) => host.shake?.(n), dust: (at) => host.fx?.dust(at) });
    this.loadChains();
    // A chained escort waits only while its link is open, and its end is the link's
    this.escorts.gate = (id) => [...this.live.values()].some((ev) => ev.def.escort === id && ev.begun && !ev.losing);
    this.escorts.onEnd = (id, ok) => {
      const ev = [...this.live.values()].find((e) => e.def.escort === id);
      if (!ev || ev.losing) return;
      if (!ok) { this.lose(ev, 'The walk is lost.'); return; }
      if (ev.work < ev.extra) { ev.work++; ev.killed++; if (ev.shared) this.host.shared?.evWork(ev.def.id); }
    };
    this.sites = plan().sites.filter((s) => s.act);
    this.outlaws = new Outlaws({
      scene: host.scene, voxels: host.voxels, alive: () => host.alive(), spawn: (d, x, y, z) => this.spawnAt(d, x, y, z), remove: (e) => host.removeEnemy(e), key: (l) => this.keyed(l),
      flag: (k) => host.flag(k), setFlag: (k, v) => host.setFlag(k, v), banner: (a, b) => host.banner(a, b), system: (t) => host.system(t), say: (w, t) => (host.say ? host.say(w, t) : host.system(`${w}: ${t}`)),
      sound: (n, v) => host.rooms?.sfx(n, v), reward: (xp, m, items, why) => host.reward(xp, m, items, why), standing: (r, n) => host.standing?.(r, n), done: () => host.daily?.('event'), share: (site, i, st) => host.rooms?.share?.(site, i, st), fx: host.fx,
    }, this.sites);
    const ring = new THREE.Mesh(new THREE.CircleGeometry(QUAKE_R, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff5a2a', transparent: true, opacity: 0.3, depthWrite: false }));
    ring.visible = false;
    ring.renderOrder = 3;
    this.quakeMesh = ring;
    host.scene.add(ring);
  }

  private now(): number { return realmNow() / 1000; }

  update(dt: number): void {
    this.clock += dt;
    for (const d of this.delveRooms.values()) d.rooms.update(dt);
    const P = this.host.player();
    this.checkTimer -= dt;
    if (this.checkTimer <= 0) {
      this.checkTimer = 1;
      this.startEvents(P);
      this.scheduleBosses(P);
      this.runShardfall(P);
      this.populateDungeons(P);
      this.checkForts();
      this.outlaws.check(P);
      this.foundWonders(P);
      this.runRares(P);
    }
    this.tickTreasure(P);
    this.tickEvents(dt, P);
    this.tickWorld(dt, P);
    if (this.debris.length) this.tickDebris(dt);
    this.tickBoss(dt, P);
    this.tickShard(dt, P);
    this.tasks.update(dt, P);
    this.escorts.update(dt, P);
    this.puzzles.update(dt, P);
    this.duels.update();
    this.lids.update(dt, P);
    this.outlaws.update(dt, P);
    this.panel(P);
  }

  // ---------------------------------------------------------------- Dynamic events
  // GW2's events, chained (owner 2026-11-27): each can be waves, something to hold, fires to put out or things to carry,
  // or a mix. Some open with a call for help. How one ends picks what flares up next (data/activities.ts after), and can
  // leave the world changed (WORLD_STATES) until a later event puts it right. Online, the realm keeps the count, the
  // endings and the world's state, so every player there sees the same.

  /** How each event last ended, while a follow-up is waiting on it. */
  private outcomes = new Map<string, 'win' | 'fail'>();
  /** What the chains have left in the world (WORLD_STATES keys). */
  private states = new Set<string>();
  /** What a world state has put up while you're near it: its look, its smoke, its guards. */
  private stateShown = new Map<string, { root: THREE.Group | null; smokes: THREE.Vector3[]; guards: Enemy[]; puff: number }>();
  /** Which event a creature came with, and which have been hit by the player (they leave the ward alone after). */
  private evOf = new WeakMap<Enemy, LiveEvent>();
  private struck = new WeakSet<Enemy>();

  private loadChains(): void {
    for (const def of EVENTS) { const o = this.host.flag('evout:' + def.id); if (o === 'win' || o === 'fail') this.outcomes.set(def.id, o); }
    for (const k of Object.keys(WORLD_STATES)) if (this.host.flag('world:' + k)) this.states.add(k);
  }
  private setOutcome(id: string, o: 'win' | 'fail' | null): void {
    if (o) this.outcomes.set(id, o); else this.outcomes.delete(id);
    this.host.setFlag('evout:' + id, o ?? 0);
  }
  private setStates(list: Iterable<string>): void {
    const all = [...list], next = new Set(all.filter((k) => WORLD_STATES[k]));
    this.war?.learn(all);
    for (const k of Object.keys(WORLD_STATES)) if (next.has(k) !== this.states.has(k)) this.host.setFlag('world:' + k, next.has(k) ? 1 : 0);
    this.states = next;
  }
  /** The war in the Debatable Land (game/War.ts), which says which of its fights are on for you, and is told how they end. */
  war?: War;
  /** The war's fights running here. */
  warLive(): LiveEvent[] { return [...this.live.values()].filter((e) => e.def.war); }
  /** A stroke of the ram, or a stone off the thrower. */
  warWork(def: EventDef): void { const ev = this.live.get(def.id); if (!ev || !ev.gated || ev.work >= def.siege!) return; ev.work++; ev.killed++; if (ev.shared) this.host.shared?.evWork(def.id); }
  /** Is this world state on (a chain left it so)? */
  worldState(key: string): boolean { return this.states.has(key); }

  /** A follow-up waits on its parent's ending; a chain's first event waits while any of its follow-ups is due. */
  private eligible(def: EventDef): boolean {
    if (def.fest && festivalAt()?.id !== def.fest) return false;
    if (def.war) return !!this.war?.eligible(def);
    if (def.stone) { const t = lidTurn(def.region, this.now()); return t.lid.id === def.stone && t.left > 20 && this.host.flag('lid:' + def.stone) !== t.turn; }
    if (def.gate) return !!this.host.flag(def.gate);
    if (def.after) return this.outcomes.get(def.after.id) === def.after.result;
    if (def.only && !this.reason(def)) return false;
    return !this.pendingIn(def.id, 0);
  }
  /** Whether what this one starts because of is so (data/reasons.ts). */
  reason(def: EventDef): boolean { return !!def.when && holds(def.when, def.id, { region: def.region, hour: this.host.hour?.() ?? 12, now: realmNow() / 1000, flag: (k) => this.host.flag(k) }); }
  private pendingIn(id: string, depth: number): boolean {
    if (depth > 6) return false;
    const o = this.outcomes.get(id);
    return EVENTS.some((f) => f.after?.id === id && (f.after.result === o || this.pendingIn(f.id, depth + 1)));
  }

  /** How much more there is for a crowd: more creatures, more fires, more to carry, a ward that stands longer. */
  private crowd(def: EventDef): number { return Math.min(4, this.host.nearbyPlayers?.(def.x, def.z, 80) ?? 0); }
  private sizesFor(def: EventDef, others: number): number[] {
    const k = 1 + 0.4 * others;
    return def.waves.map((w, i) => Math.min(12, Math.round(w.count * k)) + (i === def.waves.length - 1 && def.leader ? 1 : 0));
  }
  /** Work besides kills: the fires that must be put out (all but the ones you can afford to lose), or the things to carry. */
  private extraFor(def: EventDef, others: number): number {
    if (def.fires) return def.fires.count + others - def.fires.lose + 1;
    if (def.gather) return def.gather.count + Math.min(3, others);
    if (def.capture) return 10 + (def.siege ?? 0); // (held in tenths, after its gate if it has one)
    if (def.escort) return 1; // (they get there)
    return 0;
  }

  private startEvents(P: THREE.Vector3): void {
    for (const def of EVENTS) {
      if (this.live.has(def.id) || (this.cool.get(def.id) ?? 0) > this.clock || !this.eligible(def)) continue;
      const d = Math.hypot(P.x - def.x, P.z - def.z);
      // A follow-up comes at once and reaches further (it's the story going on); the rest flare up when they will
      if (d > (def.after || def.gate ? 120 : 70) || !this.host.voxels.isLoaded(def.x, def.z)) continue;
      if (def.war) { if (d > this.war!.reach(def) || (def.war.kind === 'hold' && Math.random() < 0.985)) continue; this.war!.arm(def); }
      else if (!def.after && !def.gate && !def.stone && !def.only && Math.random() < (def.when ? (this.reason(def) ? 0 : 0.92) : 0.6)) continue;
      const others = this.crowd(def), sizes = this.sizesFor(def, others), extra = this.extraFor(def, others);
      if (this.host.shared?.on()) {
        // Online the server runs it: ask, and it starts the run (or says one is on, or resting)
        if ((this.asked.get(def.id) ?? 0) > this.clock) continue;
        this.asked.set(def.id, this.clock + 8);
        this.host.shared.evStart(def.id, sizes, def.time + (def.call?.secs ?? 0), def.cooldown,
          { extra, after: def.after?.id ?? null, ws: [def.won?.set ?? '', def.won?.clear ?? '', def.lost?.set ?? '', def.lost?.clear ?? ''] });
        continue;
      }
      this.open(def, sizes, extra, def.call?.secs ?? 0, others);
    }
  }

  /** An event begins here: the call for help first if it has one, then the work. */
  private open(def: EventDef, sizes: number[], extra: number, wait: number, others: number, shared?: { killed: number; work: number }): LiveEvent {
    if (def.after) this.setOutcome(def.after.id, null);
    const kills = sizes.reduce((a, b) => a + b, 0);
    const ev: LiveEvent = { def, wave: -1, enemies: [], killed: 0, total: kills + extra, kills, extra, sizes, work: 0, lost: 0, endsAt: this.clock + wait + def.time, startAt: this.clock + wait, begun: false, shared, others, nextFire: 0, parts: [] };
    this.live.set(def.id, ev);
    if (def.call && wait > 1) {
      this.host.say?.(def.call.who, def.call.text);
      this.card({ icon: 'event', state: 'start', title: def.name, sub: `${def.call.who} calls for help · ${this.whereabouts(def)}` });
    } else this.card({ icon: 'event', state: 'start', title: def.name, sub: this.whereabouts(def) });
    if (def.why && this.reason(def)) this.host.system(def.why);
    this.host.sound('bell');
    return ev;
  }

  /** The call's time is up: the creatures come, the fires catch, the strays are out there. */
  private begin(ev: LiveEvent): void {
    ev.begun = true;
    const def = ev.def, V = this.host.voxels;
    const spots = (n: number, r0: number, r1: number, seed: number): THREE.Vector3[] => {
      const out: THREE.Vector3[] = [];
      // (never out on open water, nor down below the event's own ground, a deck's marsh or a gully: try other spots
      // round about, then nearer in, then the middle; on a deck town the fires take the deck and the roofs)
      const y0 = V.groundBelow(def.x + 0.5, 140, def.z + 0.5, true);
      const bad = (x: number, y: number, z: number) => V.isWater(x, y + 0.1, z) || y < y0 - 2;
      for (let i = 0; i < n; i++) {
        let x = 0, y = 0, z = 0;
        for (let t = 0; t < 8; t++) {
          const a = hash2(i, seed + t * 17, 31) * Math.PI * 2, r = (r0 + hash2(i, seed + t * 17, 32) * (r1 - r0)) * (t < 5 ? 1 : 0.5);
          x = def.x + Math.cos(a) * r + 0.5; z = def.z + Math.sin(a) * r + 0.5; y = V.groundBelow(x, 140, z, true);
          if (!bad(x, y, z)) break;
          if (t === 7) { x = def.x + 0.5 + (i % 3 - 1); z = def.z + 0.5 + (((i / 3) | 0) % 3 - 1); y = V.groundBelow(x, 140, z, true); }
        }
        out.push(new THREE.Vector3(x, y, z));
      }
      return out;
    };
    const seed = Math.floor(def.x * 7 + def.z * 13);
    if (def.ward) {
      const mesh = wardMesh(def.ward.look), y = V.groundBelow(def.x + 0.5, 140, def.z + 0.5, true);
      mesh.position.set(def.x + 0.5, y, def.z + 0.5);
      this.host.scene.add(mesh);
      const max = Math.round(def.ward.hp * (1 + 0.5 * ev.others));
      ev.ward = { pos: new THREE.Vector3(def.x + 0.5, y + 0.6, def.z + 0.5), hp: max, max, mesh, said: 0, shake: 0 };
    }
    if (def.fires) {
      const n = ev.extra + def.fires.lose - 1;
      ev.fires = spots(n, 3, 11, seed).map((p, i): FireSpot => ({ at: p, state: i < ev.work ? 'out' : 'wait', t: 0, puff: Math.random() }));
      // Two catch at once; the rest go one after another, from whatever's burning
      this.light(ev); this.light(ev);
      ev.nextFire = 6;
    }
    if (def.gather) {
      ev.picks = spots(ev.extra, 6, 22, seed + 5).map((p, i): Pick => {
        const look = def.gather!.look;
        const g = look === 'sheep' ? sheepMesh(i % 4 === 3) : look === 'goat' ? goatMesh(i % 3 === 2) : look === 'egg' ? eggMesh() : look === 'crate' ? crateMesh(i) : look === 'tool' ? toolMesh(i) : look === 'sheaf' ? sheafMesh() : look === 'basket' ? basketMesh(i) : cuttingMesh();
        g.position.copy(p); g.position.y -= def.gather!.sunk ?? 0; g.rotation.y = hash2(i, seed, 40) * 6;
        const glint = glintMesh(); g.add(glint);
        if (i >= ev.work) this.host.scene.add(g);
        return { at: p, got: i < ev.work, mesh: g, glint };
      });
    }
    if (def.tower) ev.tower = this.raiseTower(def);
    if (def.capture) {
      // (a standing stone: the capstone comes off, and what you haul on is the tap)
      const lifted = def.stone ? this.lids.lift(LID_BY_ID[def.stone]).y : 0;
      const f = def.stone ? tapParts() : captureFlag(def.war ? SIDE[def.war.side].color : undefined), y = def.stone ? lifted : V.groundBelow(def.x + 0.5, 140, def.z + 0.5, true);
      f.root.position.set(def.x + 0.5, y, def.z + 0.5);
      this.host.scene.add(f.root);
      ev.flag = { ...f, held: 0 };
      f.cloth.position.y = 0.9 + 3.2 * (ev.work / Math.max(1, ev.extra));
      if (def.stone) this.host.system('The capstone comes up off its slabs, and the ground starts to heave.');
    }
    if (def.siege && ev.work < def.siege) ev.gated = true;
    else if (def.waves.length) { ev.wave = (ev.sw ?? 0) - 1; this.nextWave(ev, ev.shared ? ev.shared.killed : 0); }
    if (def.call) this.card({ icon: 'event', state: 'start', title: def.name, sub: this.whereabouts(def) });
  }

  private nextWave(ev: LiveEvent, already = 0): void {
    ev.wave++;
    const w = ev.def.waves[ev.wave];
    if (!w) return;
    const last = ev.wave === ev.def.waves.length - 1;
    const leader = last && ev.def.leader;
    const n = Math.max(1, (ev.sizes[ev.wave] ?? w.count) - (leader ? 1 : 0));
    const types: EnemyDef[] = Array.from({ length: n }, () => ENEMIES[w.type]);
    if (leader) types.push(ev.def.stone ? bloomOf(ev.def.stone) : championOf(ev.def.leader!));
    // Joining a shared wave part-way through: only what's left of it
    const before = ev.sizes.slice(0, ev.wave).reduce((a, b) => a + b, 0);
    types.splice(0, Math.min(Math.max(0, already - before), types.length - 1));
    // Against a ward they come in from further out and make for it
    const r0 = ev.ward ? 15 : ev.def.stone ? 9 : 5;
    types.forEach((def, i) => {
      const a = (i / types.length) * Math.PI * 2 + ev.wave, r = r0 + (i % 3) * 2;
      const e = ev.def.war ? this.inTheYard(def, ev.def, a, r) : this.spawn(def, ev.def.x + Math.cos(a) * r, ev.def.z + Math.sin(a) * r, true);
      if (ev.ward) e.state = 'chase';
      this.evOf.set(e, ev);
      ev.enemies.push(e);
    });
  }

  /** One of a garrison: on the hold's own floor, not up on a roof or a wall of it. */
  private inTheYard(def: EnemyDef, at: EventDef, a: number, r: number): Enemy {
    const V = this.host.voxels, y = HOLD[at.war!.hold].y;
    for (let i = 0; i < 24; i++) {
      const b = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.35, q = i < 12 ? r : r * 0.7, x = Math.floor(at.x + Math.cos(b) * q), z = Math.floor(at.z + Math.sin(b) * q), g = V.groundBelow(x + 0.5, y + 1, z + 0.5, true);
      if (Math.abs(g - y) > 1 || V.solidAt(x, g, z) || V.solidAt(x, g + 1, z)) continue;
      const e = this.spawnAt(def, x, g, z); e.questTag = 'activity'; return e;
    }
    return this.spawn(def, at.x, at.z, true);
  }

  /** One more fire catches: next to one that's burning, or anywhere if none is. */
  private light(ev: LiveEvent): void {
    const fires = ev.fires!, waiting = fires.filter((f) => f.state === 'wait');
    if (!waiting.length) return;
    const burning = fires.filter((f) => f.state === 'burn');
    const pick = burning.length ? waiting.reduce((a, b) => (Math.min(...burning.map((f) => f.at.distanceTo(a.at))) < Math.min(...burning.map((f) => f.at.distanceTo(b.at))) ? a : b)) : waiting[0];
    pick.state = 'burn'; pick.t = 0;
    const f = fireSpot();
    f.root.position.copy(pick.at);
    this.host.scene.add(f.root);
    pick.mesh = f.root; pick.flame = f.flame;
  }

  /** A fire out: by us (it counts to our share), or by someone else in a shared event. */
  private douse(ev: LiveEvent, f: FireSpot, mine: boolean): void {
    if (f.state === 'out' || f.state === 'gone') return;
    if (f.mesh) this.host.scene.remove(f.mesh);
    f.state = 'out';
    const mark = charMark(true); mark.position.copy(f.at); this.host.scene.add(mark); ev.parts.push(mark);
    this.host.fx?.splash(f.at.clone().setY(f.at.y + 0.4), 18);
    this.host.fx?.smoke(f.at.clone().setY(f.at.y + 0.5));
    ev.work++;
    if (mine) { ev.killed++; if (ev.shared) this.host.shared?.evWork(ev.def.id); }
  }

  private carry(ev: LiveEvent, p: Pick, mine: boolean): void {
    if (p.got) return;
    p.got = true;
    this.host.scene.remove(p.mesh);
    this.host.fx?.dust(p.at.clone().setY(p.at.y + 0.3));
    ev.work++;
    if (mine) { ev.killed++; this.host.sound('open'); if (ev.shared) this.host.shared?.evWork(ev.def.id); }
  }

  /** The parts of an event that run between kills: fires spreading and burning down, the ward's state. */
  private tickParts(ev: LiveEvent, dt: number, P: THREE.Vector3): void {
    const def = ev.def;
    if (ev.flag) {
      // The ring fills while you stand in it and none of theirs does; the banner climbs the pole as it fills
      // (a tap won't shift while anything the seam fed is still standing)
      // (and nobody hands over a keep or a farm while there's one of theirs on his feet)
      const gate = def.siege ?? 0, free = !ev.gated && (!(def.stone || def.war) || (ev.shared ? ev.shared.killed >= ev.kills : ev.wave >= def.waves.length - 1 && ev.enemies.every((e) => !e.alive)));
      const R = def.stone ? 4 : 6, inRing = (p: THREE.Vector3) => Math.hypot(p.x - (def.x + 0.5), p.z - (def.z + 0.5)) < R;
      const here = inRing(P) && Math.abs(P.y - ev.flag.root.position.y) < 4 && this.host.alive() && free;
      const contested = ev.enemies.some((e) => e.alive && inRing(e.pos));
      ev.flag.ring.material.color.set(here ? (contested ? '#e85a3a' : '#7ad87a') : '#f3d58a');
      if (here && !contested && ev.work < ev.extra) {
        ev.flag.held += dt;
        const step = def.capture!.secs / (ev.extra - gate);
        if (ev.flag.held >= step) { ev.flag.held -= step; ev.work++; ev.killed++; if (ev.shared) this.host.shared?.evWork(def.id); }
      }
      const want = 0.9 + 3.2 * ((Math.max(0, ev.work - gate) + ev.flag.held / (def.capture!.secs / (ev.extra - gate))) / (ev.extra - gate));
      ev.flag.cloth.position.y += (want - ev.flag.cloth.position.y) * Math.min(1, dt * 4);
      ev.flag.cloth.rotation.y = def.stone ? (here ? ev.flag.cloth.rotation.y + dt * 2.4 : ev.flag.cloth.rotation.y) : Math.sin(this.clock * 2.1) * 0.12;
      if (def.stone || def.war) ev.flag.ring.visible = free;
    }
    if (ev.fires) {
      if ((ev.nextFire -= dt) <= 0) { ev.nextFire = 6 / (1 + 0.3 * ev.others); this.light(ev); }
      for (const f of ev.fires) {
        if (f.state !== 'burn') continue;
        f.t += dt;
        if (f.flame) { const k = Math.min(1, f.t / 3); f.flame.scale.set(2.2 * (0.6 + 0.4 * k), 2.6 * (0.5 + 0.5 * k) * (1 + Math.sin(this.clock * 6 + f.at.x) * 0.08), 2.2 * (0.6 + 0.4 * k)); }
        if ((f.puff -= dt) <= 0) { f.puff = 0.45; this.host.fx?.smoke(f.at.clone().setY(f.at.y + 1.6)); this.host.fx?.fire(f.at.clone().setY(f.at.y + 0.4)); }
        // Left alone it burns down to the roots
        if (f.t > 40) {
          f.state = 'gone';
          if (f.mesh) this.host.scene.remove(f.mesh);
          const mark = charMark(false); mark.position.copy(f.at); this.host.scene.add(mark); ev.parts.push(mark);
          ev.lost++;
          if (ev.lost >= def.fires!.lose) { this.lose(ev, 'Too much of it burned.'); return; }
          if (def.call) this.host.say?.(def.call.who, ev.lost === 1 ? 'That one\'s gone. Don\'t let the rest go the same way!' : 'Another one gone! We can\'t lose any more!');
        }
      }
    }
    for (const p of ev.picks ?? []) if (!p.got) { p.glint.rotation.y += dt * 2; p.glint.position.y = 1.6 + Math.sin(this.clock * 2.5 + p.at.x) * 0.12; }
    const w = ev.ward;
    if (w) {
      if (w.shake > 0) { w.shake -= dt; w.mesh.position.x = w.pos.x + Math.sin(w.shake * 60) * 0.03; }
      const k = w.hp / w.max;
      if (def.call && w.said < 1 && k < 0.5) { w.said = 1; this.host.say?.(def.call.who, `They're at ${def.ward!.label.toLowerCase()}! Get them off it!`); }
      if (def.call && w.said < 2 && k < 0.2) { w.said = 2; this.host.say?.(def.call.who, 'It won\'t hold much longer!'); }
      if (w.hp <= 0) this.lose(ev, `${def.ward!.label} ${/[^s]s$/.test(def.ward!.label) ? 'have' : 'has'} gone.`);
    }
  }

  /** A blow on the ward from one of the event's creatures. */
  private hitWard(ev: LiveEvent): void {
    const w = ev.ward;
    if (!w || w.hp <= 0) return;
    w.hp--;
    w.shake = 0.25;
    this.host.fx?.dust(w.pos);
  }

  /** It's lost: online the realm ends it for everyone; alone, it ends here. */
  private lose(ev: LiveEvent, why: string): void {
    if (ev.losing) return;
    ev.losing = true;
    this.host.system(why);
    if (ev.shared && this.host.shared?.on()) { this.host.shared.evFail(ev.def.id); return; }
    this.finish(ev, false);
  }

  private tickEvents(dt: number, P: THREE.Vector3): void {
    for (const ev of [...this.live.values()]) {
      const far = Math.hypot(P.x - ev.def.x, P.z - ev.def.z) > 260;
      if (!ev.begun) {
        if (far) { this.endEvent(ev, 30); continue; }
        if (this.clock >= ev.startAt) this.begin(ev);
        continue;
      }
      this.tickParts(ev, dt, P);
      if (!this.live.has(ev.def.id) || ev.losing) continue;
      // The gate's down: in they go, and out comes the garrison
      if (ev.gated && ev.work >= ev.def.siege!) { ev.gated = false; ev.wave = -1; this.nextWave(ev, ev.shared ? ev.shared.killed : 0); }
      if (ev.shared) {
        // The server keeps the clock and the count; leaving the area lets it go on without us
        if (far) { this.endEvent(ev, 30); continue; }
        // Ours are all down but the wave isn't done (others' kills went elsewhere, or a message was
        // lost): after a moment the rest of the wave turns up here
        if (ev.gated || !ev.def.waves.length || ev.shared.killed >= ev.kills || ev.enemies.some((e) => e.alive)) ev.stalled = undefined;
        else if (ev.stalled === undefined) ev.stalled = this.clock;
        else if (this.clock - ev.stalled > 6) {
          ev.stalled = undefined;
          ev.wave--;
          this.nextWave(ev, ev.shared.killed);
        }
        continue;
      }
      if (far) { this.endEvent(ev, 60); continue; }
      if (this.clock > ev.endsAt) { this.lose(ev, 'Out of time.'); continue; }
      if (ev.gated) continue;
      const down = ev.enemies.every((e) => !e.alive);
      if (down && ev.wave < ev.def.waves.length - 1) { this.nextWave(ev); continue; }
      if (down && ev.work >= ev.extra) this.finish(ev, true);
    }
  }

  /**
   * An event is over. Alone it's settled here; online the realm settles it and tells everyone (eventDone). Either way:
   * the medal, what follows it, what it leaves in the world, and a last word from whoever called for help.
   */
  private finish(ev: LiveEvent, ok: boolean, medal?: 'Gold' | 'Silver' | 'Bronze' | null, states?: string[] | null): void {
    const def = ev.def;
    if (ok && medal !== null) {
      const share = ev.killed / Math.max(1, ev.total);
      this.award(ev, medal ?? (share >= 0.75 ? 'Gold' : share >= 0.4 ? 'Silver' : 'Bronze'));
    } else if (ok) this.card({ icon: 'event', state: 'won', title: def.name, sub: 'Others saw it through' });
    else this.card({ icon: 'lost', state: 'lost', title: def.name, sub: 'It’s lost, this time' });
    this.settle(def, ok, states);
    // What was left burning goes out, and what wasn't carried is gone
    if (ok) for (const f of ev.fires ?? []) if (f.state === 'burn' || f.state === 'wait') { if (f.mesh) this.host.scene.remove(f.mesh); f.state = 'out'; }
    if (ok && ev.tower) { this.topple(ev.tower); ev.tower = undefined; }
    this.endEvent(ev, ok ? def.cooldown : 60);
  }

  // ---- A tower coming down (owner 2026-11-27, the voxel-destruction kit, "destruction maybe for combat or quests events")
  /** Their lookout, raised in the world's own blocks beside the event: four log posts, two plank floors, braces, a
   *  platform with rails, and their cloth on a pole. Only into open air; what was there is remembered. */
  private raiseTower(def: EventDef): { cells: [number, number, number, number, number][]; foot: THREE.Vector3 } {
    const V = this.host.voxels, t = def.tower!;
    const x0 = Math.floor(def.x + t.dx), z0 = Math.floor(def.z + t.dz), gy = Math.floor(V.groundBelow(x0 + 1.5, 140, z0 + 1.5, true));
    const cells: [number, number, number, number, number][] = [];
    const put = (x: number, y: number, z: number, b: number) => {
      const was = V.get(x, y, z);
      if (was !== B.Air) return;
      V.set(x, y, z, b); cells.push([x, y, z, b, was]);
    };
    const H = t.h;
    for (let y = 0; y < H; y++) for (const [x, z] of [[0, 0], [2, 0], [0, 2], [2, 2]]) put(x0 + x, gy + y, z0 + z, B.OakLog);
    for (const fy of [Math.floor(H * 0.45), H]) for (let x = -1; x <= 3; x++) for (let z = -1; z <= 3; z++) {
      const edge = x < 0 || x > 2 || z < 0 || z > 2;
      if (fy === H || !edge) put(x0 + x, gy + fy, z0 + z, fy === H ? B.Planks : B.DarkPlanks);
    }
    // braces on the open sides, a rail round the top, the pole and its cloth
    for (let y = 2; y < H - 1; y += 3) { put(x0 + 1, gy + y, z0, B.Planks); put(x0 + 1, gy + y, z0 + 2, B.Planks); }
    for (let x = -1; x <= 3; x++) for (const z of [-1, 3]) if ((x + z) % 2 === 0) put(x0 + x, gy + H + 1, z0 + z, B.OakLog);
    for (let y = H + 1; y <= H + 4; y++) put(x0 + 1, gy + y, z0 + 1, B.OakLog);
    for (let y = H + 3; y <= H + 4; y++) for (const dx of [1, 2]) put(x0 + 1 + dx, gy + y, z0 + 1, B.Wool);
    return { cells, foot: new THREE.Vector3(x0 + 1.5, gy, z0 + 1.5) };
  }

  /** The pieces of a toppled tower, falling and tumbling, settling, then gone. */
  private debris: { m: THREE.Mesh; v: THREE.Vector3; w: THREE.Vector3; ground: number; t: number; rest: boolean }[] = [];
  /** It goes over: every block comes loose and swings about the foot away from you, falling as it goes; dust where it
   *  lands; a line of broken timber left on the ground where it fell. */
  private topple(tw: { cells: [number, number, number, number, number][]; foot: THREE.Vector3 }): void {
    const V = this.host.voxels, P = this.host.player();
    const away = new THREE.Vector3(tw.foot.x - P.x, 0, tw.foot.z - P.z);
    if (away.lengthSq() < 0.01) away.set(1, 0, 0);
    away.normalize();
    // (axis x up-the-tower must point away: the axis is away turned a quarter the other way)
    const axis = new THREE.Vector3(away.z, 0, -away.x), spin = 1.2;
    const COL: Record<number, string> = { [B.OakLog]: '#6a4a2e', [B.Planks]: '#a07a4a', [B.DarkPlanks]: '#6a5034', [B.Wool]: '#d8c8a0' };
    let top = 0;
    for (const [x, y, z, b, was] of tw.cells) {
      V.set(x, y, z, was);
      const m = new THREE.Mesh(this.cube(), this.cubeMat(COL[b] ?? '#8a6a42'));
      m.position.set(x + 0.5, y + 0.5, z + 0.5); m.castShadow = true;
      this.host.scene.add(m);
      // the swing about the foot: speed grows with height, so the top goes over first and furthest
      const r = m.position.clone().sub(tw.foot);
      const v = new THREE.Vector3().crossVectors(axis.clone().multiplyScalar(spin), r).add(away.clone().multiplyScalar(0.6 + Math.random() * 0.6));
      v.y += Math.random() * 0.8;
      const ground = V.groundBelow(x + 0.5 + away.x * r.y, 140, z + 0.5 + away.z * r.y, true);
      this.debris.push({ m, v, w: new THREE.Vector3((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6), ground: Number.isFinite(ground) ? ground : tw.foot.y, t: 0, rest: false });
      top = Math.max(top, y - tw.foot.y);
    }
    // broken timber lying where it fell
    for (let d = 2; d < top; d += 2) {
      const x = Math.floor(tw.foot.x + away.x * d), z = Math.floor(tw.foot.z + away.z * d), gy = Math.floor(V.groundBelow(x + 0.5, 140, z + 0.5, true));
      if (V.get(x, gy, z) === B.Air) V.set(x, gy, z, d % 4 ? B.Planks : B.OakLog);
    }
    this.host.fx?.dust(tw.foot.clone().setY(tw.foot.y + 0.5));
    this.host.sound('bell');
  }
  private _cube: THREE.BoxGeometry | null = null;
  private cube(): THREE.BoxGeometry { return this._cube ??= new THREE.BoxGeometry(0.96, 0.96, 0.96); }
  private cubeMats = new Map<string, THREE.MeshLambertMaterial>();
  private cubeMat(c: string): THREE.MeshLambertMaterial { let m = this.cubeMats.get(c); if (!m) { m = new THREE.MeshLambertMaterial({ color: c, transparent: true }); this.cubeMats.set(c, m); } return m; }
  private tickDebris(dt: number): void {
    for (const d of this.debris) {
      d.t += dt;
      if (!d.rest) {
        d.v.y -= 20 * dt;
        d.m.position.addScaledVector(d.v, dt);
        d.m.rotation.x += d.w.x * dt; d.m.rotation.y += d.w.y * dt; d.m.rotation.z += d.w.z * dt;
        // (the ground under it where it is now, so nothing hangs in the air)
        const gy = this.host.voxels.groundBelow(d.m.position.x, d.m.position.y + 1, d.m.position.z, true);
        if (Number.isFinite(gy)) d.ground = gy;
        if (d.m.position.y < d.ground + 0.5) {
          d.m.position.y = d.ground + 0.5;
          if (Math.abs(d.v.y) > 4) { d.v.y *= -0.25; d.v.x *= 0.5; d.v.z *= 0.5; d.w.multiplyScalar(0.5); if (Math.random() < 0.3) this.host.fx?.dust(d.m.position); }
          else d.rest = true;
        }
      }
    }
    // settled a while, they go (the line of broken timber stays)
    for (const d of this.debris.filter((x) => x.t > 7)) this.host.scene.remove(d.m);
    this.debris = this.debris.filter((x) => x.t <= 7);
  }

  /** The chain moves on: the ending remembered while a follow-up waits on it, the world changed, the last word said. */
  private settle(def: EventDef, ok: boolean, states?: string[] | null): void {
    const r = ok ? 'win' : 'fail';
    this.setOutcome(def.id, EVENTS.some((f) => f.after?.id === def.id && f.after.result === r) ? r : null);
    if (def.after) this.setOutcome(def.after.id, null);
    // a quest's event: its ending for the quest to read, and the quest's flag that opened it cleared
    if (def.gate) { this.host.setFlag(def.id + ':result', ok ? 'win' : 'fail'); this.host.setFlag(def.gate, 0); }
    const end = ok ? def.won : def.lost;
    // (a place just taken gets an hour or so's peace before anybody comes for it back)
    if (def.war && ok) this.cool.set(`ev-h${def.war.hold}${def.war.side}`, this.clock + 1200);
    if (states) this.setStates(states);
    else {
      const next = new Set(this.states);
      if (end?.set) next.add(end.set);
      if (def.war && end?.set) this.war?.learn([end.set]);
      if (end?.clear) next.delete(end.clear);
      this.setStates(next);
    }
    if (end?.say) this.host.say?.(def.call?.who ?? this.callerOf(def) ?? def.name, end.say);
    const follow = EVENTS.find((f) => f.after?.id === def.id && f.after.result === r);
    if (follow) this.cool.set(follow.id, this.clock + (ok ? 8 : 150));
    if (follow) this.host.system(`What happens next: ${follow.name}. ${follow.goal}.`);
  }
  /** Who speaks for a follow-up that has no call of its own: whoever called for help at the head of its chain. */
  private callerOf(def: EventDef): string | undefined {
    let d: EventDef | undefined = def;
    for (let i = 0; i < 6 && d; i++) { if (d.call) return d.call.who; d = d.after ? EVENTS.find((x) => x.id === d!.after!.id) : undefined; }
    return undefined;
  }

  private endEvent(ev: LiveEvent, cooldown: number): void {
    for (const e of ev.enemies) this.host.removeEnemy(e);
    if (ev.ward) this.host.scene.remove(ev.ward.mesh);
    if (ev.flag) this.host.scene.remove(ev.flag.root);
    if (ev.def.stone) this.lids.drop(ev.def.stone, this.host.flag('lid:' + ev.def.stone) === lidTurn(ev.def.region, this.now()).turn || cooldown === ev.def.cooldown);
    if (ev.tower) { for (const [x, y, z, , was] of ev.tower.cells) this.host.voxels.set(x, y, z, was); ev.tower = undefined; }
    for (const f of ev.fires ?? []) if (f.mesh) this.host.scene.remove(f.mesh);
    for (const p of ev.picks ?? []) if (!p.got) this.host.scene.remove(p.mesh);
    // The black rings stay a while after, then go
    const parts = ev.parts;
    if (parts.length) setTimeout(() => { for (const m of parts) this.host.scene.remove(m); }, 90000);
    this.live.delete(ev.def.id);
    this.cool.set(ev.def.id, this.clock + cooldown);
    if (ev.def.when?.culled || ev.def.when?.since) this.host.setFlag('evb:' + ev.def.id, tally(ev.def.when, (k) => this.host.flag(k)));
  }

  /** The server's word on a shared event: join it if we're near, and keep up with its waves and its work. */
  eventState(id: string, killed: number, total: number, wave: number, left: number, work = 0, extra = 0, waves: number[] = []): void {
    const def = EVENTS.find((d) => d.id === id);
    if (!def) return;
    const P = this.host.player();
    let ev = this.live.get(id);
    if (!ev && def.war) { if (this.war?.side() !== def.war.side) { this.war?.heard(def); return; } this.war.arm(def); }
    if (!ev) {
      if (Math.hypot(P.x - def.x, P.z - def.z) > 160 || !this.host.voxels.isLoaded(def.x, def.z)) return;
      // (what's left of the call for help, if it's still being called)
      const sizes = waves.length ? waves : this.sizesFor(def, 0);
      ev = this.open(def, sizes, extra, Math.max(0, left - def.time), 0, { killed, work });
      ev.others = this.crowd(def);
      // (so the realm knows we are in it: a ward that breaks on our watch can lose it for everyone)
      this.host.shared?.evStart(def.id, sizes, def.time, def.cooldown, { extra, after: null, ws: [] });
    }
    ev.shared = { killed, work };
    ev.sw = wave;
    ev.endsAt = this.clock + left;
    ev.total = total;
    // Others' work: the same fires out here, the same strays found
    while (ev.work < work) {
      const f = ev.fires?.find((x) => x.state === 'burn') ?? ev.fires?.find((x) => x.state === 'wait');
      const p = ev.picks?.find((x) => !x.got);
      if (f) this.douse(ev, f, false); else if (p) this.carry(ev, p, false); else { ev.work = work; break; }
    }
    if (ev.begun && !ev.gated && wave > ev.wave && def.waves.length) {
      // The wave has moved on (others finished it): what was left of ours slips away
      for (const e of ev.enemies) if (e.alive) this.host.removeEnemy(e);
      ev.enemies = ev.enemies.filter((e) => !e.alive);
      ev.wave = wave - 1;
      this.nextWave(ev, killed);
    }
  }

  /** A shared event is over: the medal goes by our share of the work. */
  eventDone(id: string, ok: boolean, total: number, shares: Record<string, number>, me: string, states: string[] | null = null): void {
    const ev = this.live.get(id);
    const def = EVENTS.find((d) => d.id === id);
    // (a Seal carried home in the war is told as an ending with no fight to it: game/War.ts)
    if (!def) { if (states) this.setStates(states); return; }
    this.cool.set(id, this.clock + (ok ? def.cooldown : 60));
    if (!ev) {
      // Not there for it, but the chain moves on and the world changes for us too
      this.setOutcome(id, EVENTS.some((f) => f.after?.id === id && f.after.result === (ok ? 'win' : 'fail')) ? (ok ? 'win' : 'fail') : null);
      if (def.after) this.setOutcome(def.after.id, null);
      if (states) this.setStates(states);
      const follow = EVENTS.find((f) => f.after?.id === id && f.after.result === (ok ? 'win' : 'fail'));
      if (follow) this.cool.set(follow.id, this.clock + (ok ? 8 : 150));
      return;
    }
    const mine = Number(shares[me] ?? 0), people = Math.max(1, Object.keys(shares).length);
    const k = mine / (total / people);
    this.finish(ev, ok, !ok ? undefined : mine === 0 ? null : k >= 0.75 ? 'Gold' : k >= 0.4 ? 'Silver' : 'Bronze', states);
  }

  /** On joining the realm: how its chains stand, and what they've left in the world. */
  eventRealm(outs: Record<string, string>, states: string[]): void {
    this.war?.learn(states, true);
    for (const def of EVENTS) {
      const o = outs[def.id];
      this.setOutcome(def.id, (o === 'win' || o === 'fail') && EVENTS.some((f) => f.after?.id === def.id && f.after.result === o) ? o : null);
    }
    this.setStates(states);
  }

  /** That event ran lately: don't ask again until it's rested. */
  eventCool(id: string, left: number): void {
    this.cool.set(id, this.clock + left);
  }

  /** A held-ward event's creatures go for the ward, until you hit them. */
  ctxFor(e: Enemy, base: EnemyContext): EnemyContext | null {
    const ev = this.evOf.get(e);
    if (!ev?.ward || ev.ward.hp <= 0 || this.struck.has(e) || !this.live.has(ev.def.id)) return null;
    const w = ev.ward;
    return { ...base, player: w.pos, playerAlive: true, playerInvulnerable: false, playerSwimming: false, hitPlayer: () => this.hitWard(ev) };
  }
  onPlayerHit(e: Enemy): void { if (this.evOf.has(e)) this.struck.add(e); }

  /** World states near you: the burned terrace, the broken fold, the reavers sitting on the wells. */
  private tickWorld(dt: number, P: THREE.Vector3): void {
    for (const [key, ws] of Object.entries(WORLD_STATES)) {
      const near = Math.hypot(P.x - ws.x, P.z - ws.z) < 140 && this.host.voxels.isLoaded(ws.x, ws.z);
      let shown = this.stateShown.get(key);
      const want = near && this.states.has(key);
      if (want && !shown) {
        const V = this.host.voxels;
        const gy = V.groundBelow(ws.x + 0.5, 140, ws.z + 0.5, true);
        let root: THREE.Group | null = null, smokes: THREE.Vector3[] = [];
        if (ws.look === 'burnt') {
          const b = burntGround(ws.r, (x, z) => V.groundBelow(ws.x + 0.5 + x, 140, ws.z + 0.5 + z, true) - gy);
          root = b.root; smokes = b.smokes.map((p) => p.clone().add(new THREE.Vector3(ws.x + 0.5, gy, ws.z + 0.5)));
        } else if (ws.look === 'hurdles') root = brokenFold();
        else if (ws.look === 'dug') root = dugNests();
        if (root) { root.position.set(ws.x + 0.5, gy, ws.z + 0.5); this.host.scene.add(root); }
        shown = { root, smokes, guards: [], puff: 0 };
        this.stateShown.set(key, shown);
      } else if (!want && shown) {
        if (shown.root) this.host.scene.remove(shown.root);
        for (const g of shown.guards) this.host.removeEnemy(g);
        this.stateShown.delete(key);
        continue;
      }
      if (!shown) continue;
      // Guards stand there while no event is on the spot (one being fought there brings its own)
      const busy = [...this.live.values()].some((ev) => Math.hypot(ev.def.x - ws.x, ev.def.z - ws.z) < 30);
      // (the look steps aside only for a ward put up on the same spot; an event that mends it shows what it is mending)
      if (shown.root) shown.root.visible = ![...this.live.values()].some((ev) => ev.ward && Math.hypot(ev.def.x - ws.x, ev.def.z - ws.z) < 30);
      if (ws.guards && !busy && !shown.guards.length) {
        for (let i = 0; i < ws.guards.count; i++) {
          const a = (i / ws.guards.count) * Math.PI * 2 + 0.4;
          const e = this.spawn(ENEMIES[ws.guards.type], ws.x + Math.cos(a) * (ws.r * 0.7), ws.z + Math.sin(a) * (ws.r * 0.7), false);
          e.respawnIn = Infinity;
          shown.guards.push(e);
        }
      } else if (busy && shown.guards.length) {
        for (const g of shown.guards) if (g.alive) this.host.removeEnemy(g);
        shown.guards = [];
      }
      if (shown.smokes.length && (shown.puff -= dt) <= 0) {
        shown.puff = 0.7;
        this.host.fx?.smoke(shown.smokes[Math.floor(Math.random() * shown.smokes.length)]);
      }
    }
  }

  /** "Put out the fire", "Pick up a strayed sheep". */
  private eventCandidates(P: THREE.Vector3): { label: string; pos: THREE.Vector3; use: () => void }[] {
    const out: { label: string; pos: THREE.Vector3; use: () => void }[] = [];
    for (const ev of this.live.values()) {
      if (!ev.begun || ev.losing) continue;
      for (const f of ev.fires ?? []) if (f.state === 'burn' && Math.hypot(P.x - f.at.x, P.z - f.at.z) < 2.8 && Math.abs(P.y - f.at.y) < 3)
        out.push({ label: 'Put out the fire', pos: f.at.clone().setY(f.at.y + 1.6), use: () => this.douse(ev, f, true) });
      for (const p of ev.picks ?? []) if (!p.got && Math.hypot(P.x - p.at.x, P.z - p.at.z) < 2.4 && Math.abs(P.y - p.at.y) < 3)
        out.push({ label: ev.def.gather!.act, pos: p.at.clone().setY(p.at.y + 1.2), use: () => this.carry(ev, p, true) });
    }
    return out;
  }

  /** Pay out an event by medal. */
  private award(ev: LiveEvent, medal: 'Gold' | 'Silver' | 'Bronze'): void {
    const k = medal === 'Gold' ? 1 : medal === 'Silver' ? 0.75 : 0.5;
    const items = ev.def.loot.filter((l) => Math.random() < l.chance * (medal === 'Gold' ? 1.5 : 1)).map((l) => l.item);
    const [lo, hi] = ev.def.marks;
    const paid = this.host.reward(Math.round(ev.def.xp * k), Math.round((lo + Math.random() * (hi - lo)) * k), items, `${ev.def.name}: ${medal}`);
    this.card({ icon: medal, state: 'won', title: ev.def.name, sub: medal === 'Gold' ? 'Gold. That was mostly you' : medal === 'Silver' ? 'Silver. A good share of it was yours' : 'Bronze. You lent a hand', medal, items, xp: paid?.xp, marks: paid?.marks });
    const best = this.host.flag('ev:' + ev.def.id);
    if (best !== 'Gold' && !(best === 'Silver' && medal === 'Bronze')) this.host.setFlag('ev:' + ev.def.id, medal);
    this.host.sound('levelUp');
    if (ev.def.war) this.war?.medal(ev.def, medal);
    this.host.daily?.('event');
    if (ev.def.stone) this.shutLid(ev.def.stone);
  }

  /** A stone shut: marked for this turn, and for the feats; the first time each day it pays a good deal more. */
  private shutLid(id: string): void {
    const lid = LID_BY_ID[id], H = this.host, first = !LIDS.some((l) => H.flag('lids:' + l.id));
    H.setFlag('lid:' + id, lidTurn(lid.region, this.now()).turn);
    H.setFlag('lids:' + id, Number(H.flag('lids:' + id) ?? 0) + 1);
    const day = Math.floor(this.now() / 86400);
    if (H.flag('lidDay:' + id) !== day) {
      H.setFlag('lidDay:' + id, day);
      H.reward(LID_DAILY.xp, LID_DAILY.marks, Array.from({ length: LID_DAILY.resin }, () => 'green_resin'), `${lid.name}: first shut today`);
    }
    if (first) H.system('Somebody has been watching from the trees: a Sallow in a grey coat. She waits till the stone is down, and nods, and goes. Issa Reed keeps the Listeners, in the Sallow Wood.');
  }

  // ---------------------------------------------------------------- World bosses
  /** Where a boss is in its cycle: seconds until it rises (negative while it's up), and the cycle's number. */
  private brood: Brood | null = null;
  private songIn = 5;
  private bossClock(def: BossDef): { until: number; cycle: number } {
    const t = this.now() - def.offset;
    const cycle = Math.floor(t / def.every), phase = t - cycle * def.every;
    return { until: phase < BOSS_UP ? -(BOSS_UP - phase) : def.every - phase, cycle };
  }

  /** The world bosses as they stand this minute: one with perches is at whichever it's using, or coming to next. */
  private bosses(): BossDef[] {
    return WORLD_BOSSES.map((def) => { if (!def.perches) return def; const { until, cycle } = this.bossClock(def); return { ...def, ...def.perches[(cycle + (until > 0 ? 1 : 0)) % def.perches.length] }; });
  }

  /** Every world boss and where it is in its cycle, for the Group Finder: seconds until it rises (negative: up, for that long yet). */
  bossBoard(): { id: string; name: string; where: string; until: number }[] {
    return this.bosses().map((def) => ({ id: def.id, name: ENEMIES[def.type].name, where: def.where, until: Math.round(this.bossClock(def).until) }));
  }

  private scheduleBosses(P: THREE.Vector3): void {
    for (const def of this.bosses()) {
      const { until, cycle } = this.bossClock(def);
      const name = ENEMIES[def.type].name;
      const key = def.id + ':' + cycle;
      // (told only to those within reach of its lair: the rest of the realm has the calendar and the Group Finder)
      if (until > 0 && until < BOSS_WARN && !this.announced.has(key + 'w') && Math.hypot(P.x - def.x, P.z - def.z) < 450) {
        this.announced.add(key + 'w');
        this.host.system(def.perches ? `The bells are ringing. ${name}’s been seen, and ${name === 'The Taxman' ? 'he' : 'she'}’ll be down at ${def.where} in ${Math.ceil(until / 60)} minutes.` : `${name} will rise in ${def.where} in ${Math.ceil(until / 60)} minutes.`);
      }
      const up = until < 0;
      const beaten = this.host.flag('boss:' + def.id) === cycle;
      if (up && !beaten && !this.boss && Math.hypot(P.x - def.x, P.z - def.z) < 200 && this.host.voxels.isLoaded(def.x, def.z)) {
        const e = this.spawn({ ...ENEMIES[def.type] }, def.x, def.z, true);
        const shared = !!this.host.shared?.on();
        this.boss = { def, enemy: e, cycle, calls: 0, nextQuake: this.clock + 8, adds: [], shared, hitByMe: false, credit: true };
        if (shared) this.host.shared!.sync(def.id, cycle, SHARED_HP);
        this.brood?.dispose(); this.brood = null;
        if (def.perches) {
          // (in the first minute it's still on its way in; later, or with the fight begun, it's down)
          this.brood = new Brood({ scene: this.host.scene, voxels: this.host.voxels, alive: () => this.host.alive(), hitPlayer: (n, x) => this.host.hitPlayer(n, x), sound: (n) => this.host.sound(n as 'bell'), shake: (n) => this.host.shake?.(n), system: (t) => this.host.system(t), fx: this.host.fx }, e, BOSS_UP + until > 60);
        }
        this.card({ icon: 'boss', state: 'start', title: name, sub: def.perches ? `A dragon · ${def.where}` : `World boss · ${def.where}` });
        this.host.sound('bell');
      }
    }
    if (this.boss) {
      const b = this.boss, { until, cycle } = this.bossClock(b.def);
      if (cycle !== b.cycle || until > 0 || Math.hypot(P.x - b.def.x, P.z - b.def.z) > 260) this.dropBoss();
    }
  }

  /** The first time you walk into a town after settling its dragon, they've written the song. */
  private songs(P: THREE.Vector3): void {
    for (const D of Object.values(DRAGONS)) {
      if (!this.host.flag('song:' + D.region)) continue;
      const s = plan().sites.find((x) => x.id === D.town);
      if (!s || Math.hypot(P.x - s.x, P.z - s.z) > (D.town === 'ambry' ? 260 : 110)) continue;
      this.host.setFlag('song:' + D.region, 0); this.host.system(D.song);
    }
  }

  private tickBoss(dt: number, P: THREE.Vector3): void {
    if ((this.songIn -= dt) < 0) { this.songIn = 3; this.songs(P); }
    const b = this.boss;
    if (!b) { this.quakeMesh.visible = false; return; }
    const e = b.enemy;
    this.brood?.update(dt, P);
    if (!e.alive) return;
    // Rose before the connection was up: join the shared fight once it is
    if (!b.shared && this.host.shared?.on()) { b.shared = true; this.host.shared.sync(b.def.id, b.cycle, SHARED_HP); }
    // Adds at two-thirds and one-third
    const hp = e.hp / e.def.hp;
    if ((b.calls === 0 && hp < 0.66) || (b.calls === 1 && hp < 0.33)) {
      b.calls++;
      for (let i = 0; i < 3; i++) { const a = i * 2.1 + b.calls; b.adds.push(this.spawn(ENEMIES[b.def.adds], e.pos.x + Math.cos(a) * 6, e.pos.z + Math.sin(a) * 6, true)); }
      this.host.system(`${e.def.name} calls its kin.`);
    }
    // The quake: a ring on the ground round it, then the blow; roll out or roll through
    if (!b.quake && !this.brood?.busy && this.clock > b.nextQuake && e.pos.distanceTo(P) < 30) { b.quake = { at: e.pos.clone(), t: 0 }; if (e.def.strands) b.quake.at.y = SEA + 1; } // (a wave over the shoal)
    if (b.quake) {
      b.quake.t += dt;
      const k = Math.min(1, b.quake.t / QUAKE_WINDUP);
      this.quakeMesh.visible = true;
      this.quakeMesh.position.set(b.quake.at.x, b.quake.at.y + 0.08, b.quake.at.z);
      this.quakeMesh.scale.setScalar(0.25 + k * 0.75);
      (this.quakeMesh.material as THREE.MeshBasicMaterial).opacity = 0.18 + k * 0.3;
      if (k >= 1) {
        if (this.host.alive() && Math.hypot(P.x - b.quake.at.x, P.z - b.quake.at.z) < QUAKE_R && Math.abs(P.y - b.quake.at.y) < 4) this.host.hitPlayer(Math.round(e.def.damage * 1.3), e);
        b.quake = undefined;
        b.nextQuake = this.clock + 10 + Math.random() * 4;
        this.quakeMesh.visible = false;
      }
    }
  }

  private dropBoss(): void {
    const b = this.boss!;
    this.brood?.dispose(); this.brood = null;
    this.host.removeEnemy(b.enemy);
    for (const a of b.adds) this.host.removeEnemy(a);
    this.boss = null;
    this.quakeMesh.visible = false;
  }

  // ---------------------------------------------------------------- Shardfalls
  private runShardfall(P: THREE.Vector3): void {
    if (!SHARDFALLS.length) return; // (none in this land)
    const t = this.now(), cycle = Math.floor(t / SHARDFALL_EVERY), idx = cycle % SHARDFALLS.length;
    const [sx, sz] = SHARDFALLS[idx];
    if (this.shard && this.shard.cycle !== cycle) this.endShard();
    const done = this.host.flag('shard') === cycle;
    if (!this.shard && !done && Math.hypot(P.x - sx, P.z - sz) < 90 && this.host.voxels.isLoaded(sx, sz)) {
      const crystal = shardCrystal();
      const y = this.host.voxels.topSolid(sx, sz) + 1;
      crystal.position.set(sx + 0.5, y + 40, sz + 0.5);
      this.host.scene.add(crystal);
      this.shard = { idx, cycle, wave: -1, enemies: [], crystal, fall: y };
      this.card({ icon: 'shard', state: 'start', title: 'A Shardfall', sub: 'A star comes down in Scarth' });
      this.host.sound('bell');
    }
  }

  private tickShard(dt: number, P: THREE.Vector3): void {
    const s = this.shard;
    if (!s) return;
    const c = s.crystal;
    if (c.position.y > s.fall) {
      c.position.y = Math.max(s.fall, c.position.y - dt * 30);
      c.rotation.y += dt * 2;
      if (c.position.y === s.fall) this.nextShardWave(s);
      return;
    }
    c.rotation.y += dt * 0.3;
    if (Math.hypot(P.x - c.position.x, P.z - c.position.z) > 200) { this.endShard(); return; }
    if (s.wave >= 0 && s.enemies.every((e) => !e.alive)) {
      if (s.wave < 2) this.nextShardWave(s);
      else {
        this.host.reward(1400, 40 + Math.round(Math.random() * 20), ['star_crystal', 'star_crystal', ...(Math.random() < 0.12 ? ['starglass_edge'] : [])], 'Shardfall sealed');
        this.card({ icon: 'shard', state: 'won', title: 'Shardfall sealed', sub: 'The star is still' });
        this.host.setFlag('shard', s.cycle);
        this.host.setFlag('shardsSealed', Number(this.host.flag('shardsSealed') ?? 0) + 1);
        this.endShard();
      }
    }
  }

  private nextShardWave(s: LiveShard): void {
    s.wave++;
    const [sx, sz] = SHARDFALLS[s.idx];
    const list: EnemyDef[] = s.wave === 2 ? [ENEMIES.shardwarden, ENEMIES.shardjelly, ENEMIES.shardjelly] : Array.from({ length: 3 + s.wave }, () => ENEMIES.shardjelly);
    list.forEach((def, i) => { const a = (i / list.length) * Math.PI * 2; s.enemies.push(this.spawn(def, sx + Math.cos(a) * 6, sz + Math.sin(a) * 6, true)); });
  }

  private endShard(): void {
    const s = this.shard!;
    for (const e of s.enemies) this.host.removeEnemy(e);
    this.host.scene.remove(s.crystal);
    this.shard = null;
  }

  // ---------------------------------------------------------------- Dungeons and delves
  private populateDungeons(P: THREE.Vector3): void {
    for (const s of this.sites) {
      const a = s.act!;
      if (a.kind !== 'dungeon' && a.kind !== 'delve' && a.kind !== 'dive' && a.kind !== 'camp' && a.kind !== 'fort') continue;
      const near = Math.hypot(P.x - s.x, P.z - s.z) < 70 && this.host.voxels.isLoaded(s.x, s.z);
      const list = this.dungeons.get(s.id);
      if (near && !list) {
        const out: Enemy[] = [];
        if (a.kind === 'fort') {
          // A gang: its members (one of them the gang's sawbones, who patches up the rest), the chief's two
          // seconds behind shields, and the chief; when emptied, they drift back together
          const f = FORT_BY_ID[s.id.slice(5)];
          (a.spawns ?? []).forEach(([x, y, z, type], i) => {
            const def = ENEMIES[type as EnemyType];
            const sawbones: Partial<EnemyDef> = i === 2 ? { role: 'mend', name: `${f?.gangName ?? 'Gang'} sawbones`, held: 'none', look: { ...def.look, hat: 'kerchief', hatColor: '#d8d0c0' } } : {};
            out.push(this.spawnAt({ ...def, respawn: FORT_RESPAWN, ...sawbones }, x, y, z));
          });
          for (const [x, y, z, type] of a.guards ?? []) {
            const def = championOf(type as EnemyType, 1.12);
            out.push(this.spawnAt({ ...def, name: `${f?.gangName ?? 'Gang'} lieutenant`, respawn: FORT_RESPAWN, role: 'guard', offhand: { family: 'heater', face: def.look?.tunic ?? '#5a4a3a', rim: '#3a3a3a', boss: '#8a8a8a' } }, x, y, z));
          }
          if (a.boss) out.push(this.spawnAt({ ...ENEMIES[a.boss[3] as EnemyType] }, a.boss[0], a.boss[1], a.boss[2]));
          this.fortDone.delete(s.id);
          this.keyed(out);
          this.dungeons.set(s.id, out);
          continue;
        }
        for (const [x, y, z, type] of a.spawns ?? []) out.push(this.spawnAt({ ...(type.startsWith('ol:') ? handDef(OUTLAW_BY_ID[type.slice(3)], out.length % 3 === 2) : ENEMIES[type as EnemyType]), respawn: 150 }, x, y, z));
        // A public dungeon's group bosses, ESO's way: named, hard enough to want company, back in ten minutes
        if (a.kind === 'dungeon') for (const [x, y, z, type] of a.guards ?? []) out.push(this.spawnAt({ ...championOf(type as EnemyType, 1.3), respawn: 600 }, x, y, z));
        if (a.boss) {
          // A delve's champion has a name and a move of its own (data/champions.ts)
          const ch = a.kind === 'delve' ? DELVE_CHAMPIONS[s.id] : undefined, d = championOf(a.boss[3] as EnemyType, a.kind === 'dungeon' ? 1.7 : 1.45);
          out.push(this.spawnAt(ch ? { ...d, ...(ch.name ? { name: ch.name } : {}), ...(ch.attack ? { attack: ch.attack } : {}), ...(ch.role ? { role: ch.role } : {}), ...(ch.phases ? { phases: ch.phases } : {}) } : d, a.boss[0], a.boss[1], a.boss[2]));
        }
        if (a.boss) this.siteBoss.set(out[out.length - 1], s);
        // Each keyed by its kind and where it stands, as the open world's are: shared between everyone there
        // (game/SharedMobs.ts: one creature, one health, blows and the kill for all who fought it)
        this.keyed(out);
        this.dungeons.set(s.id, out);
        if (a.kind === 'delve') this.openRoom(s);
      } else if (!near && list && Math.hypot(P.x - s.x, P.z - s.z) > 110) {
        for (const e of list) this.host.removeEnemy(e);
        this.dungeons.delete(s.id);
        this.closeRoom(s.id);
      }
    }
  }

  /** A delve's room, set up as you come by: its gate's cells only where the neck is open. */
  private openRoom(s: Site): void {
    const def = DELVE_ROOMS[s.id], R = this.host.rooms;
    if (!def || !R || this.delveRooms.has(s.id)) return;
    const ox = Math.round(s.x), oz = Math.round(s.z), F = Math.floor(s.act!.chest![1]), V = this.host.voxels;
    const cells = def.gate.cells.filter(([x, z]) => V.get(ox + x, F, oz + z) === B.Air && V.get(ox + x, F + 1, oz + z) === B.Air);
    if (!cells.length) return;
    const mobs: Enemy[] = [], H = this.host;
    const rooms = new Rooms({
      scene: H.scene, voxels: V, player: () => H.player(), system: (t) => H.system(t), banner: (a, b) => H.banner(a, b),
      sound: (n, v) => R.sfx(n, v), reward: (xp, m, items, why) => (H.rewardHere ?? H.reward).call(H, xp, m, items, why), read: (t, x) => R.read(t, x),
      level: () => H.level?.() ?? 1, hp: () => R.hp(), ground: (a, rm) => R.ground(a, rm), share: (i, st) => R.share?.(s.id, i, st),
      // A room's creature: no respawning; a named one (a keeper) tougher than the rest of its kind
      spawn: (type, x, y, z, name) => {
        const d = ENEMIES[type as EnemyType];
        const e = this.spawnAt(name ? { ...d, name, hp: Math.round(d.hp * 1.8), xp: Math.round(d.xp * 2) } : { ...d }, x, y, z);
        e.questTag = 'activity';
        if (!name) e.state = 'chase';
        mobs.push(e);
        return e;
      },
    }, s.id, { origin: [ox, oz], floor: F, rooms: [{ ...def, gate: { ...def.gate, cells } }] });
    this.delveRooms.set(s.id, { rooms, mobs });
    // What the group did here while you were away (within ten minutes)
    const news = this.roomNews.get(s.id);
    this.roomNews.delete(s.id);
    if (news && performance.now() - news.at < 600_000) for (const [i, st] of news.moves) rooms.remote(i, st);
  }

  private closeRoom(id: string): void {
    const d = this.delveRooms.get(id);
    if (!d) return;
    d.rooms.dispose();
    for (const e of d.mobs) this.host.removeEnemy(e);
    this.delveRooms.delete(id);
  }

  // ---------------------------------------------------------------- Bandit forts
  /** Forts emptied of their gang (until any of it comes back). */
  private fortDone = new Set<string>();

  /** A fort with every one of its gang down is cleared: the region's thanks, and the chest opens. */
  private checkForts(): void {
    for (const s of this.sites) {
      if (s.act?.kind !== 'fort') continue;
      const list = this.dungeons.get(s.id);
      if (!list?.length) continue;
      const down = list.every((e) => !e.alive);
      if (!down) { this.fortDone.delete(s.id); continue; }
      if (this.fortDone.has(s.id)) continue;
      this.fortDone.add(s.id);
      const f = FORT_BY_ID[s.id.slice(5)];
      const first = !this.host.flag('fort:' + f.id);
      this.host.setFlag('fort:' + f.id, Date.now());
      this.host.setFlag('fortClears', Number(this.host.flag('fortClears') ?? 0) + 1);
      this.host.banner(`${f.name} cleared`, first ? `The ${f.gangName} are broken. The chief's chest is yours.` : `The ${f.gangName} are scattered again, for now.`);
      this.host.sound('levelUp');
      this.host.reward(first ? 1600 : 500, first ? 90 : 25, [], `Clearing ${f.name}`);
      this.host.standing?.(f.region, first ? 120 : 30);
    }
  }

  // ---------------------------------------------------------------- Chests, vistas, wonders
  /** Things to press E on: dungeon chests (refill each half hour) and vistas (once each). */
  candidates(P: THREE.Vector3): { label: string; pos: THREE.Vector3; use: () => void }[] {
    const out: { label: string; pos: THREE.Vector3; use: () => void }[] = [...this.eventCandidates(P), ...this.escorts.candidates(P), ...this.puzzles.candidates(P), ...this.tasks.candidates(P), ...[...this.delveRooms.values()].flatMap((d) => d.rooms.candidates(P)), ...this.outlaws.candidates(P)];
    for (const s of this.sites) {
      const a = s.act!;
      if (a.chest && a.kind === 'fort' && !this.fortDone.has(s.id) && Math.hypot(P.x - a.chest[0], P.z - a.chest[2]) < 2.4 && Math.abs(P.y - a.chest[1]) < 2.5) {
        out.push({ label: 'The chief\'s chest is locked (clear the fort first)', pos: new THREE.Vector3(a.chest[0], a.chest[1] + 0.5, a.chest[2]), use: () => {} });
        continue;
      }
      if (a.chest && a.kind === 'outlaw' && !this.outlaws.yours(s.id)) {
        if (Math.hypot(P.x - a.chest[0], P.z - a.chest[2]) < 2.4 && Math.abs(P.y - a.chest[1]) < 2.5) out.push({ label: 'The camp\'s chest is locked (clear the camp first)', pos: new THREE.Vector3(a.chest[0], a.chest[1] + 0.5, a.chest[2]), use: () => {} });
        continue;
      }
      if (a.chest && a.kind !== 'group' && Math.hypot(P.x - a.chest[0], P.z - a.chest[2]) < 2.4 && Math.abs(P.y - a.chest[1]) < 2.5) {
        const opened = Number(this.host.flag('chest:' + s.id) ?? 0);
        const ready = Date.now() - opened > 30 * 60 * 1000;
        out.push({ label: ready ? 'Open the chest' : 'The chest is empty (it fills again in a while)', pos: new THREE.Vector3(a.chest[0], a.chest[1] + 0.5, a.chest[2]), use: () => ready && this.openChest(s) });
      }
      // (treasure: below, once per map)
      a.caches?.forEach((c, i) => {
        if (Math.hypot(P.x - c[0], P.z - c[2]) > 2.6 || Math.abs(P.y - c[1]) > 2.8) return;
        const ready = Date.now() - Number(this.host.flag(`cache:${s.id}:${i}`) ?? 0) > 45 * 60 * 1000;
        out.push({ label: ready ? 'Open the sunken chest' : 'Empty (the sea brings more in a while)', pos: new THREE.Vector3(c[0], c[1] + 0.5, c[2]), use: () => ready && this.openCache(s, i) });
      });
      if (a.view && Math.hypot(P.x - a.view[0], P.z - a.view[2]) < 3 && Math.abs(P.y - a.view[1]) < 2.5) {
        const seen = !!this.host.flag('vista:' + s.id);
        out.push({ label: seen ? 'Take in the view again' : 'Take in the view', pos: new THREE.Vector3(a.view[0], a.view[1] + 1, a.view[2]), use: () => this.vista(s, seen) });
      }
    }
    for (const m of TREASURE_MAPS) {
      if (this.host.count(m.id) === 0) continue;
      const s = this.spotOf(m);
      if (s && Math.hypot(P.x - s.x, P.z - s.z) < 3 && Math.abs(P.y - (this.host.voxels.topSolid(s.x, s.z) + 1)) < 3) out.push({ label: 'Dig at the turned earth', pos: new THREE.Vector3(s.x, P.y + 0.3, s.z), use: () => this.dig(m) });
    }
    return out;
  }

  // ---------------------------------------------------------------- Rares
  private rares = new Map<string, { enemy: Enemy; lair: number; seen: boolean; deadFor: number }>();
  private lairCache = new Map<string, [number, number][]>();

  private lairsOf(r: RareDef): [number, number][] {
    let l = this.lairCache.get(r.id);
    if (!l) { l = rareLairs(r, plan()); this.lairCache.set(r.id, l); }
    return l;
  }

  /** Rares turn up at one lair at a time, the same one for everybody (it moves on every forty minutes). */
  private runRares(P: THREE.Vector3): void {
    const now = this.now();
    for (const r of RARES) {
      const lairs = this.lairsOf(r);
      if (!lairs.length) continue;
      const idx = Math.floor(now / 2400 + hash2(r.id.length, r.id.charCodeAt(1), 902) * lairs.length) % lairs.length;
      const [lx, lz] = lairs[idx];
      const live = this.rares.get(r.id);
      if (live) {
        if (!live.enemy.alive) {
          // Killed: gone for this player for twenty-five minutes, counted for the feat
          if (live.deadFor === 0) {
            this.host.setFlag('rareAt:' + r.id, realmNow());
            this.host.setFlag('rareKill:' + r.id, Number(this.host.flag('rareKill:' + r.id) ?? 0) + 1);
            this.host.banner(r.name, 'Rare · slain');
          }
          live.deadFor += 1;
          if (live.deadFor > 8) { this.host.removeEnemy(live.enemy); this.rares.delete(r.id); }
          continue;
        }
        if (live.lair !== idx || Math.hypot(P.x - live.enemy.pos.x, P.z - live.enemy.pos.z) > 240) { this.host.removeEnemy(live.enemy); this.rares.delete(r.id); continue; }
        if (!live.seen && live.enemy.pos.distanceTo(P) < 48) {
          live.seen = true;
          this.host.banner(r.name, `Rare · ${REGION_INFO[r.region].name}`);
          this.host.sound('bell');
        }
        continue;
      }
      if (realmNow() - Number(this.host.flag('rareAt:' + r.id) ?? 0) < 25 * 60 * 1000) continue;
      if (Math.hypot(P.x - lx, P.z - lz) > 160 || !this.host.voxels.isLoaded(lx, lz)) continue;
      const e = this.spawn(ENEMIES[r.type], lx, lz, true);
      this.rares.set(r.id, { enemy: e, lair: idx, seen: false, deadFor: 0 });
    }
  }

  // ---------------------------------------------------------------- Treasure maps
  private spots = new Map<string, { x: number; z: number }>();
  private mounds = new Map<string, THREE.Group>();

  spotOf(m: TreasureMap): { x: number; z: number } | null {
    let s = this.spots.get(m.id);
    if (s === undefined) { s = treasureSpot(m, plan()) ?? undefined; if (s) this.spots.set(m.id, s); }
    return s ?? null;
  }

  /** The turned earth over each held map's X, shown once you're near it. */
  private tickTreasure(P: THREE.Vector3): void {
    for (const m of TREASURE_MAPS) {
      const s = this.host.count(m.id) > 0 ? this.spotOf(m) : null;
      const near = !!s && Math.hypot(P.x - s.x, P.z - s.z) < 60 && this.host.voxels.isLoaded(s.x, s.z);
      let g = this.mounds.get(m.id);
      if (near && !g) {
        g = dirtMound();
        g.position.set(s!.x, this.host.voxels.topSolid(s!.x, s!.z) + 1, s!.z);
        this.host.scene.add(g);
        this.mounds.set(m.id, g);
      } else if (!near && g) {
        this.host.scene.remove(g);
        this.mounds.delete(m.id);
      }
      if (g) g.children[1].rotation.y += 0.02;
    }
  }

  /** Dig at a held map's X. */
  private dig(m: TreasureMap): void {
    if (!this.host.take(m.id, 1)) return;
    this.host.setFlag('dug:' + m.id, Number(this.host.flag('dug:' + m.id) ?? 0) + 1);
    const lvl = regionLevel(m.region);
    const mats: Record<RegionId, string> = { greenwake: 'copper_ore', crownroad: 'boar_hide', brambledeep: 'elder_logs', verandah: 'crab_shell', saltwind: 'crab_shell', redstone: 'iron_ore', starfall: 'star_crystal', gannet: 'gannet_egg', wrath: 'smoked_eel', tolmen: 'iron_ore', inkholm: 'chanterelles', kell: 'brass_cog', sickle: 'star_crystal', vikings: 'crab_shell', keys: 'lizard_hide', glades: 'lizard_hide', amberwold: 'moth_dust', bright: 'white_chip', sunder: 'white_chip', glassflats: 'black_glass', greywaste: 'grave_iron', held: 'grave_iron', shingle: 'crab_shell', sallow: 'elder_logs', hill: 'white_chip', shelves: 'white_chip', cane: 'lizard_hide', pitch: 'jelly_residue', burnt: 'black_glass', debatable: 'iron_ore' };
    const items = [mats[m.region], mats[m.region]];
    const gear = Object.values(ITEMS).filter((d) => d.set && !MADE_SETS.has(d.set) && !DUNGEON_SETS.has(d.set));
    const regional = gear.filter((d) => GEAR_REGION[d.set!] === m.region);
    if (Math.random() < 0.4) items.push((regional.length ? regional : gear)[Math.floor(Math.random() * (regional.length || gear.length))].id);
    this.host.reward(300 + lvl * 30, 20 + lvl * 3, items, `Treasure dug up in ${REGION_INFO[m.region].name}`);
    this.host.sound('open');
    const g = this.mounds.get(m.id);
    if (g) { this.host.scene.remove(g); this.mounds.delete(m.id); }
  }

  /** A treasure map, now and then, from a chest: one of that region's you don't have. */
  private mapFrom(region: RegionId, chance: number): string[] {
    if (Math.random() >= chance) return [];
    const own = LOOSE_MAPS.filter((m) => m.region === region && this.host.count(m.id) === 0);
    return own.length ? [own[Math.floor(Math.random() * own.length)].id] : [];
  }

/** The public dungeon or delve you're in, if any: its way in (null if it has none set). */
  fellIn(p: THREE.Vector3): { name: string; door: [number, number, number] | null } | null {
    let best: Site | null = null, bd = Infinity;
    for (const s of this.sites) {
      const a = s.act!;
      if (a.kind !== 'dungeon' && a.kind !== 'delve') continue;
      const pts = [...(a.spawns ?? []), ...(a.boss ? [a.boss] : []), ...(a.guards ?? [])];
      // inside: within reach of where its creatures live
      const d = Math.min(Math.hypot(s.x - p.x, s.z - p.z), ...pts.map((q) => Math.hypot(q[0] - p.x, q[2] - p.z) + Math.abs(q[1] - p.y) * 0.5));
      if (d < 14 && d < bd) { bd = d; best = s; }
    }
    return best ? { name: best.name, door: best.act!.door ?? null } : null;
  }

  private openChest(s: Site): void {
    this.host.setFlag('chest:' + s.id, Date.now());
    const big = s.act!.kind === 'dungeon' || s.act!.kind === 'fort' || (s.act!.kind === 'outlaw' && s.region !== 'greenwake');
    const reg = s.region;
    const gear = Object.values(ITEMS).filter((d) => d.set && !MADE_SETS.has(d.set) && !DUNGEON_SETS.has(d.set));
    const regional = gear.filter((d) => GEAR_REGION[d.set!] === reg);
    const items: string[] = [];
    // a dungeon or delve with a set of its own gives that, more often than the land's
    const own = SITE_GEAR[s.id];
    if (own?.length && Math.random() < (big ? 0.6 : 0.4)) items.push(own[Math.floor(Math.random() * own.length)]);
    else if (Math.random() < (big ? 0.4 : 0.22)) items.push((regional.length ? regional : gear)[Math.floor(Math.random() * (regional.length || gear.length))].id);
    const mats: Record<RegionId, string> = { greenwake: 'copper_ore', crownroad: 'boar_hide', brambledeep: 'elder_logs', verandah: 'crab_shell', saltwind: 'crab_shell', redstone: 'iron_ore', starfall: 'star_crystal', gannet: 'boar_hide', wrath: 'jelly_residue', tolmen: 'iron_ore', inkholm: 'stemwood', kell: 'brass_cog', sickle: 'star_crystal', vikings: 'crab_shell', keys: 'black_shard', glades: 'lizard_hide', amberwold: 'moth_dust', bright: 'white_chip', sunder: 'white_chip', glassflats: 'black_glass', greywaste: 'grave_iron', held: 'troll_hide', shingle: 'crab_shell', sallow: 'elder_logs', hill: 'white_chip', shelves: 'white_chip', cane: 'lizard_hide', pitch: 'jelly_residue', burnt: 'black_glass', debatable: 'iron_ore' };
    items.push(mats[reg], mats[reg], ...this.mapFrom(reg, 0.3));
    this.host.reward(big ? 900 : 450, big ? 60 : 30, items, `The chest in ${s.name}`);
    this.host.sound('open');
  }

  /** A sunken chest: marks, what the sea grows, and now and then a piece of the coast's gear. */
  private openCache(s: Site, i: number): void {
    this.host.setFlag(`cache:${s.id}:${i}`, Date.now());
    const deep = s.region === 'starfall' || s.region === 'tolmen' || s.region === 'redstone';
    const sea = deep ? ['shark_tooth', 'shark_tooth', 'ray_barb', 'raw_seabass'] : ['conger_skin', 'ray_barb', 'raw_mackerel', 'raw_huss'];
    const items = [sea[Math.floor(Math.random() * sea.length)], sea[Math.floor(Math.random() * sea.length)]];
    const gear = Object.values(ITEMS).filter((d) => d.set && (GEAR_REGION[d.set] === s.region || d.set === 'brine'));
    if (gear.length && Math.random() < 0.25) items.push(gear[Math.floor(Math.random() * gear.length)].id);
    items.push(...this.mapFrom(s.region, 0.25));
    this.host.reward(deep ? 520 : 300, deep ? 34 : 20, items, `A sunken chest at ${s.name}`);
    this.host.sound('open');
  }

  private vista(s: Site, seen: boolean): void {
    this.host.cinematic(s.act!.view!, () => {
      if (seen) return;
      this.host.setFlag('vista:' + s.id, 1);
      this.host.reward(400, 0, [], s.name.replace('Vista: ', 'Vista · '));
      this.host.banner('Vista', s.name.replace('Vista: ', ''));
    });
  }

  /** Finding a wonder, a dungeon or a delve pays a little the first time. */
  private foundWonders(P: THREE.Vector3): void {
    for (const s of this.sites) {
      const a = s.act!;
      if (a.kind === 'vista' || a.kind === 'camp' || a.kind === 'group' || this.host.flag('found:' + s.id)) continue;
      if (Math.hypot(P.x - s.x, P.z - s.z) > 40) continue;
      this.host.setFlag('found:' + s.id, 1);
      const what = a.kind === 'dungeon' ? 'Public dungeon' : a.kind === 'delve' ? 'Delve' : a.kind === 'dive' ? 'Dive site' : a.kind === 'fort' ? 'Bandit fort' : a.kind === 'outlaw' ? 'Outlaw camp' : 'Wonder';
      this.host.reward(a.kind === 'scenic' ? 500 : 250, 0, [], `${what} found: ${s.name}`);
      this.host.banner(s.name, what + ' discovered');
      this.host.sound('discover');
    }
  }

  /** The dungeon or delve a point is in or by (within r of its middle): its site id, for its music. */
  undergroundSite(P: THREE.Vector3, r = 60): string | null {
    let best: string | null = null, bd = r;
    for (const s of this.sites) {
      const k = s.act!.kind;
      if (k !== 'dungeon' && k !== 'delve') continue;
      const d = Math.hypot(P.x - s.x, P.z - s.z);
      if (d < bd) { bd = d; best = s.id; }
    }
    return best;
  }

  // ---------------------------------------------------------------- Shared
  private spawn(def: EnemyDef, x: number, z: number, hunt: boolean): Enemy {
    const e = new Enemy(def, Math.floor(x), Math.floor(z), this.host.voxels);
    if (hunt) e.questTag = 'activity';
    this.host.addEnemy(e);
    return e;
  }

  /** Key a site's creatures by kind and spawn point ("type@x,z", as the realm knows them), so a group shares them. */
  private keyed(list: Enemy[]): void {
    for (const e of list) if (!e.spawnKey) e.spawnKey = `${e.def.type}@${Math.floor(e.home.x)},${Math.floor(e.home.z)}`;
  }

  private spawnAt(def: EnemyDef, x: number, y: number, z: number): Enemy {
    const e = new Enemy(def, Math.floor(x), Math.floor(z), this.host.voxels);
    e.home.set(Math.floor(x) + 0.5, y, Math.floor(z) + 0.5);
    e.pos.copy(e.home);
    this.host.addEnemy(e);
    return e;
  }

  /**
   * A blow on an enemy, before it lands. A shared world boss never falls from our blow alone: the
   * blow goes to the server, and the boss stays on at least one point until the server says it's
   * down. Returns the damage to apply here.
   */
  beforeHit(e: Enemy, dmg: number): number {
    const b = this.boss;
    if (!b || b.enemy !== e || !b.shared) return dmg;
    if (!this.host.shared?.on()) { b.shared = false; return dmg; }
    b.hitByMe = true;
    // Each player's boss is at their own level, so the realm keeps its health as a share of SHARED_HP
    this.host.shared.hit(b.def.id, b.cycle, Math.max(1, Math.round((dmg / e.def.hp) * SHARED_HP)), SHARED_HP);
    return Math.min(dmg, Math.max(0, e.hp - 1));
  }

  /** The server's word on a shared boss's health. */
  bossState(id: string, cycle: number, hp: number): void {
    const b = this.boss;
    if (!b || b.def.id !== id || b.cycle !== cycle || !b.enemy.alive) return;
    b.enemy.hp = Math.max(1, Math.min(b.enemy.def.hp, Math.round((hp / SHARED_HP) * b.enemy.def.hp)));
  }

  /** The server says the boss is down: it falls here too. Those who fought it get the reward. */
  bossDown(id: string, cycle: number, by: string[], me: string): void {
    const b = this.boss;
    if (!b || b.def.id !== id || b.cycle !== cycle || !b.enemy.alive) return;
    b.credit = b.hitByMe || by.includes(me);
    const others = by.filter((n) => n !== me);
    if (others.length) this.host.system(`${b.enemy.def.name} falls. Fought by ${by.join(', ')}.`);
    b.enemy.takeDamage(b.enemy.hp + 1, b.enemy.pos, this.clock);
    // Fighters get the full kill (its loot, marks and the boss's own reward); onlookers only see it fall
    if (b.credit) this.host.killed?.(b.enemy); else this.onKilled(b.enemy);
  }

  /** The game tells us about every kill; ours count toward events. */
  /** A delve's or a public dungeon's own boss, to know when it's been cleared. */
  private siteBoss = new Map<Enemy, { id: string; name: string; act?: { kind: string } }>();
  onKilled(e: Enemy): void {
    // A delve or public dungeon is cleared when its boss falls (owner 2026-11-17: "delves and public dungeons you complete
    // should say cleared like eso"): the first time, a banner and a little more; ever after, "Cleared" on the map
    const site = this.siteBoss.get(e);
    if (site && !this.host.flag('cleared:' + site.id)) {
      const kind = site.act?.kind === 'dungeon' ? 'Public dungeon' : site.act?.kind === 'delve' ? 'Delve' : 'Fort';
      this.host.setFlag('cleared:' + site.id, 1);
      this.host.setFlag('n:cleared', Number(this.host.flag('n:cleared') ?? 0) + 1);
      this.host.reward(site.act?.kind === 'dungeon' ? 600 : 300, 0, [], kind + ' cleared: ' + site.name);
      this.host.banner(site.name, kind + ' cleared');
      this.host.sound('discover');
    }
    this.tasks.onKilled(e);
    this.escorts.onKilled(e);
    for (const ev of this.live.values()) if (ev.enemies.includes(e)) {
      ev.killed++;
      if (ev.shared) this.host.shared?.evKill(ev.def.id);
    }
    const b = this.boss;
    if (b && b.enemy === e) {
      // Besides its own loot: one of its region's pieces for certain, and the cycle is done
      const pieces = e.def.loot.filter((l) => l.chance < 1 && !ITEMS[l.item]?.mount).map((l) => l.item);
      if (b.credit) {
        // (its written worth, not its own already scaled to you: the reward scales it once, to your level; XP audit 2026-11-12)
        this.host.reward(ENEMIES[e.def.type as EnemyType]?.xp ?? e.def.xp, 0, pieces.length ? [pieces[Math.floor(Math.random() * pieces.length)]] : [], `${e.def.name} defeated`);
        this.host.banner(`${e.def.name} defeated`, 'World boss');
      } else this.host.banner(`${e.def.name} defeated`, 'Others brought it down; land a blow next time for a share');
      this.host.setFlag('boss:' + b.def.id, b.cycle);
      if (b.credit) this.host.setFlag('killed:' + b.def.id, 1);
      // A dragon down: the town it was bothering is good to you for a day (Game standingOff takes it off the prices)
      if (b.credit && isBrood(b.def.type)) {
        const D = DRAGONS[b.def.type], until = Date.now() + THANKS_SECS * 1000;
        this.host.setFlag('thanks:' + D.region, until); this.host.setFlag('song:' + D.region, 1);
        this.host.system(`They’ll have heard that in ${D.townName}. Prices are a tenth lower for you there and all round it until this time tomorrow.`);
      }
      for (const a of b.adds) if (a.alive) this.host.removeEnemy(a);
      this.quakeMesh.visible = false;
      setTimeout(() => { if (this.boss === b) { this.brood?.dispose(); this.brood = null; this.host.removeEnemy(b.enemy); this.boss = null; } }, 8000);
    }
  }

  /** What an event wants, line by line. */
  private asks(ev: LiveEvent, kills: number, work: number, gate: number): NonNullable<EventPanel['rows']> {
    const out: NonNullable<EventPanel['rows']> = [], d = ev.def, cap = (t: string) => t[0].toUpperCase() + t.slice(1);
    if (ev.gated) out.push({ text: 'The gate', at: work / Math.max(1, gate), count: `${work} of ${gate}` });
    else {
      if (ev.kills) out.push({ text: 'Beaten', at: kills / ev.kills, count: `${kills} of ${ev.kills}` });
      if (d.fires) out.push({ text: 'Fires out', at: work / Math.max(1, ev.extra), count: `${work} of ${ev.extra}` });
      if (d.gather) out.push({ text: cap(d.gather.noun), at: work / Math.max(1, ev.extra), count: `${work} of ${ev.extra}` });
      if (d.escort) out.push({ text: 'On the road', at: work ? 1 : 0, count: work ? 'There' : 'Waiting for you' });
      if (d.capture && !((d.stone || d.war) && kills < ev.kills)) { const at = Math.max(0, work - gate) / Math.max(1, ev.extra - gate); out.push({ text: `${cap(d.capture.label)} held`, at, count: `${Math.round(at * 100)}%` }); }
    }
    if (ev.ward) { const at = Math.max(0, ev.ward.hp / ev.ward.max); out.push({ text: cap(d.ward!.label), at, count: `${Math.round(at * 100)}%`, keep: true }); }
    return out;
  }
  private card(c: EventCard): void { if (this.host.card) this.host.card(c); else this.host.banner(c.title, c.sub); }
  /** "Hollindale, 120 m east": where an event is, from where you stand. */
  private whereabouts(def: EventDef): string {
    const P = this.host.player(), dx = def.x - P.x, dz = def.z - P.z, d = Math.hypot(dx, dz), name = REGION_INFO[def.region].name;
    return d < 40 ? `${name}, right here` : `${name}, ${Math.round(d / 10) * 10} m ${['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west'][Math.round(Math.atan2(dx, dz) / (Math.PI / 4) + 8) % 8]}`;
  }

  private panel(P: THREE.Vector3): void {
    let best: EventPanel | null = this.outlaws.panel(P), bd = best ? 0 : Infinity;
    for (const ev of this.live.values()) {
      const d = Math.hypot(P.x - ev.def.x, P.z - ev.def.z);
      if (d > 160 || d > bd) continue;
      bd = d;
      if (!ev.begun) { best = { kind: 'event', title: ev.def.name, goal: ev.def.call ? `${ev.def.call.who}: "${ev.def.call.text}"` : ev.def.goal, progress: 0, count: 'Starting', time: Math.max(0, ev.startAt - this.clock) }; continue; }
      const kills = ev.shared ? ev.shared.killed : Math.min(ev.kills, ev.enemies.filter((e) => !e.alive).length + ev.sizes.slice(0, Math.max(0, ev.wave)).reduce((n, w) => n + w, 0));
      const work = ev.shared ? ev.shared.work : ev.work;
      const bits: string[] = [];
      if (ev.kills) bits.push(`${kills}/${ev.kills}`);
      if (ev.def.fires) bits.push(`fires out ${work}/${ev.extra}`);
      if (ev.def.gather) bits.push(`${ev.def.gather.noun} ${work}/${ev.extra}`);
      if (ev.def.escort) bits.push(work ? 'There' : 'Waiting for you');
      const gate = ev.def.siege ?? 0; if (ev.gated) { bits.length = 0; bits.push(`the gate ${work}/${gate}`); }
      else if ((ev.def.stone || ev.def.war) && kills < ev.kills) { /* (the tap's no use to you yet) */ } else if (ev.def.capture) bits.push(`${ev.def.capture.label} held ${Math.round((Math.max(0, work - gate) / Math.max(1, ev.extra - gate)) * 100)}%`);
      if (ev.ward) bits.push(`${ev.def.ward!.label} ${Math.max(0, Math.round((ev.ward.hp / ev.ward.max) * 100))}%`);
      best = { kind: 'event', title: ev.def.name, goal: ev.gated ? 'Bring down the gate: build a ram in the yard outside it, or the stone-thrower further back' : ev.def.war?.kind === 'take' && kills >= ev.kills ? 'Stand under the flag till it’s yours' : ev.def.stone && kills >= ev.kills ? 'Stand to the tap and haul it out of the ground' : ev.def.goal, progress: (kills + work) / Math.max(1, ev.kills + ev.extra), count: bits.join(' · '), time: Math.max(0, ev.endsAt - this.clock),
        rows: this.asks(ev, kills, work, gate), share: ev.killed / Math.max(1, ev.total), others: ev.others };
    }
    const b = this.boss;
    if (b && b.enemy.alive && Math.hypot(P.x - b.def.x, P.z - b.def.z) < 160) best = { kind: 'boss', title: b.enemy.def.name, goal: `World boss in ${b.def.where}. Roll out of the red ring.`, progress: 1 - b.enemy.hp / b.enemy.def.hp, count: `${Math.round((b.enemy.hp / b.enemy.def.hp) * 100)}% left`, time: -this.bossClock(b.def).until };
    const s = this.shard;
    if (s && s.wave >= 0) best = { kind: 'shard', title: 'Shardfall', goal: s.wave < 2 ? 'Shatter what came down with the star' : 'Break the Shardwarden', progress: (s.wave + (s.enemies.filter((e) => !e.alive).length / Math.max(1, s.enemies.length))) / 3, count: `Wave ${s.wave + 1}/3` };
    // An escort you are on comes first: it is the thing you are doing
    this.host.setEvent(this.escorts.panel(P) ?? best ?? this.tasks.panel(P));
  }

  /** Map and minimap markers: events running, bosses up or coming, the Shardfall. */
  markers(): MapMarker[] {
    const out: MapMarker[] = [];
    for (const ev of this.live.values()) if (!ev.def.stone) out.push({ x: ev.def.x, z: ev.def.z, kind: 'event', label: ev.def.name });
    // A chain's next link, waiting for someone to come by
    for (const def of EVENTS) if (def.after && !this.live.has(def.id) && this.eligible(def)) out.push({ x: def.x, z: def.z, kind: 'event', label: `${def.name} (waiting)` });
    for (const def of this.bosses()) {
      const { until } = this.bossClock(def);
      const name = ENEMIES[def.type].name;
      if (until < 0) out.push({ x: def.x, z: def.z, kind: 'boss', label: name });
      else if (until < 600) out.push({ x: def.x, z: def.z, kind: 'bossSoon', label: `${name} in ${Math.floor(until / 60)}:${String(Math.floor(until % 60)).padStart(2, '0')}` });
    }
    const cycle = Math.floor(this.now() / SHARDFALL_EVERY);
    if (SHARDFALLS.length && this.host.flag('shard') !== cycle) { const [sx, sz] = SHARDFALLS[cycle % SHARDFALLS.length]; out.push({ x: sx, z: sz, kind: 'shard', label: 'Shardfall' }); }
    out.push(...this.lids.markers(), ...this.outlaws.markers());
    out.push(...this.tasks.markers(), ...this.escorts.markers(), ...this.puzzles.markers());
    // The X on every treasure map in the pack
    for (const m of TREASURE_MAPS) {
      if (this.host.count(m.id) === 0) continue;
      const s = this.spotOf(m);
      if (s) out.push({ x: s.x, z: s.z, kind: 'treasure', label: 'Treasure map' });
    }
    return out;
  }
}

/** Turned earth over a treasure map's X: a low mound of soil and a slow gold glint above it. */
function dirtMound(): THREE.Group {
  const g = new THREE.Group();
  const soil = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#5a4028' }));
  soil.scale.set(1, 0.35, 1);
  g.add(soil);
  const glint = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), new THREE.MeshBasicMaterial({ color: '#ffd860' }));
  glint.position.y = 0.9;
  g.add(glint);
  return g;
}

/** Group dungeons' sets drop only in their dungeons. */
const DUNGEON_SETS = new Set(['oldman', 'fold', 'escapement', 'barrow', 'winding', 'corvo', 'abbey', 'landing', 'gallery', 'wide', 'underhill', 'tidebell', 'blackgull', 'tregarthen', 'cistern']);
/** The sets that come only from one place's chest (data/armour.ts and weapons.ts 'dungeon'): its armour, weapons and named pieces. */
const SITE_GEAR: Record<string, string[]> = {
  'pd-blackgull': [...dungeonArmour('pd-blackgull'), ...(DUNGEON_WEAPONS['pd-blackgull'] ?? []), 'ennor_cutlass', 'lampman_hood'],
  'delve-crypt': [...dungeonArmour('delve-crypt'), ...(DUNGEON_WEAPONS['delve-crypt'] ?? []), 'tregarthen_signet'],
  'delve-cistern': [...dungeonArmour('delve-cistern'), ...(DUNGEON_WEAPONS['delve-cistern'] ?? []), 'trudgeon_hook'],
};

/** Which region each gear set comes from (dungeon chests favour their own region's pieces). */
const GEAR_REGION: Record<string, string> = { tollriders: 'crownroad', thornback: 'brambledeep', brine: 'saltwind', harrow: 'redstone', starglass: 'starfall' };

/** The fallen star: a cluster of glowing crystal. */
function shardCrystal(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: '#9fe8ff', emissive: new THREE.Color('#3ab8e0'), emissiveIntensity: 0.9 });
  for (let i = 0; i < 7; i++) {
    const h = i === 0 ? 7 : 2.5 + (i % 3) * 1.4;
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(1, 0).scale(i === 0 ? 1.4 : 0.8, h / 2, i === 0 ? 1.4 : 0.8), mat);
    const a = i * 1.9;
    m.position.set(i === 0 ? 0 : Math.cos(a) * 2.2, h / 2 - 0.4, i === 0 ? 0 : Math.sin(a) * 2.2);
    m.rotation.set(i === 0 ? 0 : Math.cos(a) * 0.4, a, i === 0 ? 0 : Math.sin(a) * 0.4);
    g.add(m);
  }
  return g;
}
