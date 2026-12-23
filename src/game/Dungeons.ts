import { killXp } from '../data/pacing';
import * as THREE from 'three';
import type { Hazard as GroundHazard } from '../data/hazards';
import type { Sfx } from '../systems/Audio';
import type { RunState } from '../net/Online';
import { damageScale, marksScale, rewardScale } from '../data/scaling';
import { Ally } from '../entities/Ally';
import { Enemy, EnemyContext } from '../entities/Enemy';
import { ENEMIES, EnemyType } from '../data/gameplay';
import { CORRUPT_SHARD, CORRUPTED, KEY_OF } from '../data/keys';
import { BossMove, BossPlan, CALLING_ROLE, COR, partyOf, type Trial, splitRunId, VET, VETERAN, DUNGEON_BY_ID, DungeonDef, DUNGEONS, HENCHMEN, type Henchman, henchmenFor, missingRoles, Role, ROLE_NAMES } from '../data/dungeons';
import type { CallingId } from '../data/classes';
import { ITEMS } from '../data/items';
import { trophyHelmOf } from '../data/trophies';
import { plan, Site, SiteActivity } from '../world/sites';
import type { VoxelWorld } from '../world/VoxelWorld';
import type { Particles } from '../systems/Particles';
import type { GroupRow } from './Social';
import { LAMP_KEY, PLEDGE_KEYS, pledgeToday, RANDOM_BONUS, type PledgeState } from '../data/pledges';
import { utcDay } from '../data/calendar';
import { Rooms, wheelModel } from './Rooms';
import { BOONS, type BoonId, raidFlag, readRaidWeek, SCALES } from '../data/underhill';

// Group dungeons in play (data/dungeons.ts says what they are). A run is entered from the Group
// Finder: alone with henchmen at once, or with players the realm server matched (server/finder.mjs),
// henchmen filling whatever roles are short. Creatures live on each player's own machine as
// everywhere else, so a run is naturally its group's own: they're put down when the group goes in
// and removed when it leaves. Online, the members tell each other their blows and kills, so every
// copy of a creature takes the whole group's damage and falls for everyone.
//
// Who a creature goes after is threat, as in the big games: damage done (a tank's counts more),
// healing done (a little), and a tank's call, which puts the tank on top. Henchmen follow the
// player's footsteps, step out of anything they see coming, and fight to their role.

export interface DungeonNet {
  on(): boolean;
  queue(dungeon: string, role: Role): void;
  unqueue(): void;
  /** Go now with whoever's queued (henchmen fill the rest). */
  queueNow(): void;
  /** A group's leader takes the group in (each member answers the ready check). */
  groupGo(dungeon: string): void;
  answer(run: number, yes: boolean, role: Role): void;
  /** A blow ('hit', on creature i, for dmg) or a kill ('kill') for the rest of the run. */
  event(run: number, k: 'hit' | 'kill' | 'room', i: number, dmg: number): void;
  /** Back into a run, or into the group's, late. */
  rejoin(run: number | undefined, role: Role): void;
  leaveRun(run: number): void;
}

export interface DungeonHost {
  scene: THREE.Scene;
  /** A run cleared, for the week's commissions. */
  cleared?(): void;
  /** Your companion, as a henchman, to take a place in the party (ESO's way). */
  companion?(): Henchman | null;
  voxels: VoxelWorld;
  particles: Particles;
  player(): THREE.Vector3;
  dead(): boolean;
  invulnerable(): boolean;
  swimming(): boolean;
  level(): number;
  hp(): { hp: number; max: number };
  calling(): string;
  inCombat(): boolean;
  /** A blow on the player (Game's own: armour, rolls and all). */
  hurtPlayer(dmg: number, from: Enemy): void;
  /** A room's falling stones (game/Hazards.ts), started and stopped. */
  ground(add: GroundHazard[], remove: string[]): void;
  healPlayer(n: number): void;
  /** Up again where you fell, with this share of your health. */
  raise(share: number): void;
  addEnemy(e: Enemy): void;
  removeEnemy(e: Enemy): void;
  /** Run the game's kill handling (experience, loot, counts) for a creature that fell to a henchman or another player. */
  killed(e: Enemy): void;
  target(): Enemy | null;
  /** Travel: into the dungeon at its arrival point, or back out of its door. */
  travel(at: [number, number, number], yaw: number, banner: string, sub: string): void;
  reward(xp: number, marks: number, items: string[], why: string): void;
  banner(title: string, sub: string): void;
  system(text: string): void;
  /** A line in the log under a name, and (bubble) over a henchman's head. */
  say(who: string, text: string, bubble?: number): void;
  float(at: THREE.Vector3, h: number, text: string, cls: string): void;
  sound(name: Sfx, at: THREE.Vector3): void;
  sfx(name: 'open' | 'levelUp' | 'heal' | 'bell' | 'click' | 'discover', vol?: number): void;
  ask(text: string, yes: () => void, no: () => void, secs: number): void;
  flag(k: string): unknown;
  setFlag(k: string, v: unknown): void;
  persist(): void;
  /** The pack: how many of a thing, and taking one (a dungeon key, going in). */
  count(item: string): number;
  take(item: string): boolean;
  /** Standing in a region goes up (data/standing.ts). */
  standing(region: string, n: number): void;
  net: DungeonNet;
  /** Other players' avatars, by id. */
  remote(id: number): THREE.Vector3 | null;
  /** The online group: null when not in one, else whether you lead it and how many are in it. */
  group(): { leader: boolean; size: number } | null;
  /** The finder panel and the group frames need drawing again. */
  refresh(): void;
  /** Something to read (a room's clue on the wall). */
  read(title: string, text: string): void;
}

type Key = string; // 'me', 'a<bubble id>' for a henchman, 'r<player id>' for another player
interface LiveBoss { plan: BossPlan; enemy: Enemy; crew: Enemy[]; calls: number; nextHazard: number; engaged: boolean; done: boolean; next: number[]; busy: number; turned: boolean; /** The next of its trials, and the one under way (a raid's: data/dungeons.ts Trial). */ trial: number; on: LiveTrial | null; /** Adds called so far (never reset: their numbers stay unique). */ added: number }
/** A trial under way: its wheels, how long they've all turned, who stands at which, and the one left for a player. */
interface LiveTrial {
  def: Trial;
  wheels: { g: THREE.Group; wheel: THREE.Object3D; ring: THREE.MeshBasicMaterial; until: number; at: THREE.Vector3 }[];
  worked: number; quarters: number; harryT: number; harried: Enemy[]; dome: THREE.Mesh; together: boolean;
}
/** A thing to take after a raid's fight, while it's there. */
interface LiveBoon { id: BoonId; at: THREE.Vector3; g: THREE.Group; set: number }
/**
 * Something marked on the floor that lands when its wind-up ends: a circle (thrown, or a boss's nova
 * round it), a cone, a lane, or a shared circle that follows its mark. yaw: the cone's or lane's way.
 */
type Shape = 'disc' | 'cone' | 'lane' | 'stack' | 'ring' | 'breath';
interface Hazard {
  /** What there is to get behind (a breath's). */
  cover?: [number, number, number][];
  at: THREE.Vector3; r: number; t: number; windup: number; dmg: number; from: Enemy; mesh: THREE.Group;
  shape?: Shape; yaw?: number; w?: number;
  /** A shared circle's mark (follows them until just before it lands); a cone's braced victim. */
  mark?: string;
  /** A charge: the boss rushes down the lane when it lands. */
  dash?: boolean;
}
interface Run {
  def: DungeonDef;
  /** Veteran (data/dungeons.ts VETERAN). */
  vet: boolean;
  /** Corrupted (data/keys.ts): veteran and more, opened with the dungeon's key. */
  cor: boolean;
  act: SiteActivity;
  site: Site;
  /** The realm's id for an online run; 0 for henchmen only. */
  id: number;
  role: Role;
  allies: Ally[];
  others: { id: number; name: string; role: Role }[];
  /** Every creature in the order the members agree on: the packs', then the bosses', then their crews'. */
  mobs: Enemy[];
  packOf: Map<Enemy, Enemy[]>;
  bosses: LiveBoss[];
  adds: Enemy[];
  /** An add's number for the realm (ADD up: a room's; BOSS_ADD up: a boss's call), both ways, and the numbers already dead (word of a kill can come before the add does). */
  addKey: Map<Enemy, number>;
  addBy: Map<number, Enemy>;
  addDead: Set<number>;
  threat: Map<Enemy, Map<Key, number>>;
  spawned: boolean;
  seen: Set<number>;
  hazards: Hazard[];
  done: boolean;
  chest: boolean;
  trail: THREE.Vector3[];
  calm: number;
  raiseIn: number;
  wipeIn: number;
  hits: Map<number, number>;
  sendT: number;
  rowsT: number;
  /** Gone in from the finder's random dungeon (the day's first pays the Lamp Company's bonus). */
  random: boolean;
  /** The run's rooms (data/rooms.ts), once it's spawned. */
  rooms: Rooms | null;
  /** The fight as the realm remembers it, for a run come into under way: applied once its creatures are made. */
  pending?: RunState | null;
  /** Where the group comes in: the act's arrival, or a heist's quiet way. */
  arrive: [number, number, number];
  /** Each pack's creatures, in the act's order. */
  packs: Enemy[][];
  /** A heist's setups (bits: 1 the quiet way, 2 the plans, 4 the rota, 8 the gowns); -1 till the leader's are heard. */
  setup: number;
  setupDone: boolean;
  /** The leader's question at the door is open: the door doesn't turn them round yet. */
  asking: boolean;
  quiet: Quiet | null;
  /** The gowns: the pack talked past, walking off up the stair. */
  talked: boolean;
  leaving: { list: Enemy[]; t: number } | null;
  /** Shut behind a room's gate till it's done (DungeonDef.behind). */
  behind: Enemy[] | null;
  /** A raid's: what you've taken after its fights, what's there to take, and who stands at which wheel or plate. */
  boons: BoonId[];
  offers: LiveBoon[];
  posts: Map<string, Ally>;
  mendT: number;
  /** The last word on a raid, said a little after its last boss goes down. */
  last: { t: number; text: string } | null;
}
/** A heist's quiet way under way: the lanternmen on their beats, the guard asleep, and how it stands (0 unseen so far, 2 the alarm's up, 3 through unseen). */
interface Quiet {
  patrols: { e: Enemy; beat: [number, number, number][]; i: number; ring: THREE.Group }[];
  asleep: Enemy[];
  state: 0 | 2 | 3;
}
/** How close a patrol's lantern sees you. */
const LANTERN = 3.5;
const LANTERN_RING = new THREE.RingGeometry(LANTERN - 0.22, LANTERN, 48).rotateX(-Math.PI / 2);
const LANTERN_DISC = new THREE.CircleGeometry(LANTERN, 48).rotateX(-Math.PI / 2);
/** The room relay's numbers past the rooms' own, for a heist: its setups, its alarm or slip, its talk. */
const EV_SETUP = 300, EV_QUIET = 301, EV_TALK = 302;
/** And for a raid: a trial done (this, and eight to a boss, and which). */
const EV_TRIAL = 310;
// The realm's numbers for creatures: the halls' own from 0 (r.mobs), a room's adds from ADD (room * 60 + its count), a boss's
// called adds from BOSS_ADD (boss * 60 + its count), so a blow on an add lands in every member's game (server/finder.mjs takes up to 2000)
const ADD = 500, BOSS_ADD = 1500, ADD_TOP = 2000;
/** What a boss called in (as against a room's creatures): gone back into the walls when the boss falls or resets. */
const CALLED = new WeakSet<Enemy>();

export interface FinderView {
  online: boolean;
  role: Role;
  group: { leader: boolean; size: number } | null;
  queue: { dungeon: string; secs: number; count: number } | null;
  run: { name: string; done: boolean; henchmen: string[]; others: string[] } | null;
  dungeons: { id: string; name: string; where: string; blurb: string; clears: number; vetClears: number; corClears: number; keys: number; /** How many it's for; and for a raid, which of its bosses have paid you this week. */ party: number; week?: { normal: number; vet: number; of: number } }[];
  level: number;
  /** Going in on veteran (where it's open). */
  vet: boolean;
  /** Going in corrupted (with the dungeon's key). */
  cor: boolean;
  /** The day's first random dungeon still to do; today's pledge and how it stands. */
  randomReady: boolean;
  pledge: { id: string; name: string; state: 'open' | 'taken' | 'done' | 'paid' } | null;
  /** The world bosses, for finding a group to take one on (filled in by the game). */
  bosses?: { id: string; name: string; where: string; until: number }[];
  /** The towns' fires: the next few lightings (data/gatherings.ts). */
  gatherings?: { id: string; name: string; where: string; until: number }[];
  /** The boss you're on the list for, if any. */
  wbSeek?: string | null;
  /** The open world's board, and the notices you could put up (filled in by the game). */
  lfg?: import('../net/Online').LfgNotice[];
  lfgChoices?: { kind: string; label: string; region: string }[];
}

const HAZARD_RING = new THREE.RingGeometry(0.92, 1, 40).rotateX(-Math.PI / 2);
/** Blows passed between members are a share of the creature's health, in ten-thousandths. */
const SHARE = 10000;
const HAZARD_DISC = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
/** A lane a block long from its start, along +z (scaled to width and length). */
const DOME = new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2);
const BOON_STAND = new THREE.CylinderGeometry(0.34, 0.46, 0.9, 7).translate(0, 0.45, 0);
const LANE_GEO = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5);
const _v = new THREE.Vector3();
const FILL_MS = 90;

export class Dungeons {
  run: Run | null = null;
  private barredSaid = -99;
  /** In the realm's queue (heard: the server has answered since). */
  queued: { dungeon: string; since: number; count: number; heard?: boolean } | null = null;
  private clock = 0;
  private qT = 0;
  /** The dungeon the finder's random button picked, until we're in it. */
  private randomPick: string | null = null;

  constructor(private host: DungeonHost) {}

  get active(): boolean { return !!this.run; }

  /** The role you go in as: the one you last chose on this character, or your calling's. */
  get role(): Role {
    const r = this.host.flag('gdRole');
    return r === 'tank' || r === 'healer' || r === 'damage' ? r : CALLING_ROLE[this.host.calling() as CallingId] ?? 'damage';
  }

  setRole(r: Role): void { this.host.setFlag('gdRole', r); this.host.refresh(); }

  /** Veteran chosen (it applies only where the dungeon has been cleared). */
  get vet(): boolean { return !!this.host.flag('gdVet'); }
  setVet(on: boolean): void { this.host.setFlag('gdVet', on ? 1 : 0); this.host.refresh(); }
  /** Corrupted chosen: it takes the dungeon's key, and the dungeon cleared on veteran. */
  get cor(): boolean { return !!this.host.flag('gdCor'); }
  setCor(on: boolean): void { this.host.setFlag('gdCor', on ? 1 : 0); this.host.refresh(); }
  private corFor(id: string): boolean { return this.cor && Number(this.host.flag('gdVetClears:' + id) ?? 0) > 0 && this.host.count(KEY_OF[id]?.key ?? '') > 0; }
  /** Veteran for this dungeon: chosen, and the dungeon cleared at least once. */
  private vetFor(id: string): boolean { return this.vet && Number(this.host.flag('gdClears:' + id) ?? 0) > 0; }

  // ---------------------------------------------------------------- The finder
  view(): FinderView {
    const r = this.run;
    return {
      online: this.host.net.on(), role: this.role, group: this.host.group(), level: this.host.level(),
      queue: this.queued ? { dungeon: splitRunId(this.queued.dungeon).id, secs: Math.floor(this.clock - this.queued.since), count: this.queued.count } : null,
      vet: this.vet, cor: this.cor,
      randomReady: this.host.flag('rndDay') !== utcDay(),
      pledge: this.pledge(),
      run: r ? { name: r.def.name + (r.cor ? ' (corrupted)' : r.vet ? ' (veteran)' : ''), done: r.done, henchmen: r.allies.map((a) => `${a.name} (${ROLE_NAMES[a.role]})`), others: r.others.map((o) => `${o.name} (${ROLE_NAMES[o.role]})`) } : null,
      dungeons: DUNGEONS.map((d) => ({ party: partyOf(d).length, week: d.raid ? this.raidWeek(d) : undefined, id: d.id, name: d.name, where: d.where, blurb: d.blurb, clears: Number(this.host.flag('gdClears:' + d.id) ?? 0), vetClears: Number(this.host.flag('gdVetClears:' + d.id) ?? 0), corClears: Number(this.host.flag('gdCorClears:' + d.id) ?? 0), keys: this.host.count(KEY_OF[d.id]?.key ?? '') })),
    };
  }

  /** How many of a raid's bosses have paid you this week. */
  raidWeek(d: DungeonDef): { normal: number; vet: number; of: number } {
    const w = readRaidWeek(this.host.flag(raidFlag(d.id))), n = (bits: number) => d.bosses.filter((_, i) => bits >> i & 1).length;
    return { normal: n(w.normal), vet: n(w.vet), of: d.bosses.length };
  }

  /** Why you can't go in just now, if you can't. */
  private blocked(): string | null {
    if (this.run) return 'You\'re in a dungeon already. Leave it first (the way you came in, or Leave in the Group Finder).';
    if (this.host.dead()) return 'Not while you\'re down.';
    if (this.host.inCombat()) return 'Not in the middle of a fight.';
    return null;
  }

  // ---------------------------------------------------------------- The random dungeon, and the Lamp Company's pledges
  /** A dungeon picked at random (not the one you did last, where there's a choice): with henchmen, or looking for a group. */
  random(how: 'hench' | 'find'): string | null {
    const last = this.host.flag('rndLast') as string | undefined;
    const all = DUNGEONS.filter((d) => !d.raid), pool = all.length > 1 ? all.filter((d) => d.id !== last) : all;
    const d = pool[Math.floor(Math.random() * pool.length)];
    if (!d) return 'There are no dungeons here to go to.';
    this.randomPick = d.id;
    this.host.setFlag('rndLast', d.id);
    const why = how === 'hench' ? this.goWithHenchmen(d.id) : this.findGroup(d.id);
    if (why) this.randomPick = null;
    else this.host.system(`The finder picks ${d.name}${this.host.flag('rndDay') !== utcDay() ? ': the day\'s first random dungeon pays the Lamp Company\'s bonus' : ''}.`);
    return why;
  }

  /** Today's pledge and how it stands (taken from a Lamp Company clerk; cleared; paid). */
  pledge(): { id: string; name: string; state: 'open' | 'taken' | 'done' | 'paid' } | null {
    const d = pledgeToday();
    if (!d) return null;
    const st = this.host.flag('pledge') as PledgeState | undefined;
    const mine = st && st.day === utcDay() && st.id === d.id ? st : null;
    return { id: d.id, name: d.name, state: !mine ? 'open' : mine.paid ? 'paid' : mine.done ? 'done' : 'taken' };
  }
  takePledge(): void {
    const d = pledgeToday();
    if (!d || this.pledge()?.state !== 'open') return;
    this.host.setFlag('pledge', { day: utcDay(), id: d.id, done: false, vet: false, paid: false } satisfies PledgeState);
    this.host.refresh();
  }
  /** Back to the Company with a pledge cleared: keys, twice as many on veteran. */
  turnInPledge(): number {
    const st = this.host.flag('pledge') as PledgeState | undefined;
    if (!st || st.day !== utcDay() || !st.done || st.paid) return 0;
    const n = st.vet ? PLEDGE_KEYS.vet : PLEDGE_KEYS.normal;
    this.host.setFlag('pledge', { ...st, paid: true });
    const d = DUNGEON_BY_ID[st.id];
    this.host.reward(Math.round(killXp(d?.level ?? 10) * 25 * rewardScale(this.host.level(), d?.level ?? 10)), 0, Array(n).fill(LAMP_KEY), `The Lamp Company's pledge: ${d?.name ?? st.id}${st.vet ? ' on veteran' : ''}`);
    this.host.persist();
    this.host.refresh();
    return n;
  }

  /** Go in now with henchmen in every other place. */
  goWithHenchmen(id: string): string | null {
    const why = this.blocked();
    if (why) return why;
    if (this.queued) this.unqueue();
    // Corrupted: the dungeon's key, used going in
    if (this.cor) {
      const k = KEY_OF[id];
      if (!k) return 'That dungeon has no corrupted run.';
      if (!Number(this.host.flag('gdVetClears:' + id) ?? 0)) return 'Clear it on veteran first: its corrupted run opens after.';
      if (!this.host.take(k.key)) return 'You need its key for a corrupted run: four of its fragments and a corrupted shard, made at any anvil.';
      this.begin(DUNGEON_BY_ID[id], 0, [], this.fill(id), true, true);
      return null;
    }
    this.begin(DUNGEON_BY_ID[id], 0, [], this.fill(id), this.vetFor(id));
    return null;
  }

  /** The henchmen who go in with you alone. */
  private fill(id: string): string[] { return henchmenFor(missingRoles([this.role], partyOf(DUNGEON_BY_ID[id]))).map((h) => h.id); }

  /** Queue for a group (online); henchmen fill whatever's short after a minute and a half. */
  findGroup(id: string): string | null {
    const why = this.blocked();
    if (why) return why;
    if (!this.host.net.on()) return 'Finding a group needs the online realm. You can go in with henchmen.';
    const g = this.host.group();
    // Corrupted: a group takes it on together (the leader's key opens it), or you go in with henchmen; never the open queue
    if (this.cor) {
      const k = KEY_OF[id];
      if (!k) return 'That dungeon has no corrupted run.';
      if (!g) return 'A corrupted run takes a group you bring yourself (its leader\'s key opens it), or henchmen.';
      if (!g.leader) return 'You\'re in a group: its leader takes the group in, with their key.';
      const n = partyOf(DUNGEON_BY_ID[id]).length;
      if (g.size > n) return (n > 4 ? 'This raid is for ten' : 'A group dungeon is for four') + '. Your group is ' + g.size + '.';
      if (!Number(this.host.flag('gdVetClears:' + id) ?? 0)) return 'Clear it on veteran first: its corrupted run opens after.';
      if (this.host.count(k.key) < 1) return 'You need its key for a corrupted run: four of its fragments and a corrupted shard, made at any anvil.';
      this.host.net.groupGo(id + COR);
      this.host.system(`Asking your group whether they're ready for ${DUNGEON_BY_ID[id].name}, corrupted. Your key opens it when everyone says yes.`);
      return null;
    }
    if (g && !g.leader) return 'You\'re in a group: its leader takes the group in.';
    if (g) {
      const n = partyOf(DUNGEON_BY_ID[id]).length;
      if (g.size > n) return (n > 4 ? 'This raid is for ten' : 'A group dungeon is for four') + '. Your group is ' + g.size + '.';
      this.host.net.groupGo(id + (this.vetFor(id) ? VET : ''));
      this.host.system(`Asking your group whether they're ready for ${DUNGEON_BY_ID[id].name}.`);
      return null;
    }
    const qid = id + (this.vetFor(id) ? VET : '');
    this.host.net.queue(qid, this.role);
    this.queued = { dungeon: qid, since: this.clock, count: 1 };
    this.host.system(`Looking for players for ${DUNGEON_BY_ID[id].name}${this.vetFor(id) ? ' on veteran' : ''}, as ${ROLE_NAMES[this.role].toLowerCase()}. Henchmen fill the places nobody takes after a minute and a half, or now if you say go.`);
    this.host.refresh();
    return null;
  }

  /** Don't wait the minute and a half: whoever's queued for it goes in now, with henchmen for the rest. */
  goNow(): void {
    if (!this.queued) return;
    this.host.net.queueNow();
    this.host.system('Going in with whoever\'s queued. Henchmen take the other places.');
  }

  unqueue(): void {
    if (!this.queued) return;
    this.host.net.unqueue();
    this.queued = null;
    this.host.refresh();
  }

  /** The server: how the queue stands (null: you're out of it). */
  onQueue(dungeon: string | null, count: number): void {
    if (!dungeon) { this.queued = null; this.host.refresh(); return; }
    if (this.queued && this.queued.dungeon === dungeon) { this.queued.count = count; this.queued.heard = true; }
    else this.queued = { dungeon, since: this.clock, count, heard: true };
    this.host.refresh();
  }

  /** The server: a group is ready; answer within the time. */
  onReady(run: number, dungeon: string, names: string[], henchmen: number, secs: number): void {
    const sp = splitRunId(dungeon);
    const d = DUNGEON_BY_ID[sp.id];
    if (!d) return;
    const who = names.length ? names.join(', ') : 'you';
    const fill = henchmen ? `, with ${henchmen === 1 ? 'a henchman' : henchmen + ' henchmen'} to make ${partyOf(d).length > 4 ? 'ten' : 'four'}` : '';
    this.host.sfx('bell');
    this.host.ask(`Your group for ${d.name}${sp.cor ? ' (corrupted)' : sp.vet ? ' (veteran)' : ''} is ready: ${who}${fill}. Go in as ${ROLE_NAMES[this.role].toLowerCase()}?`, () => {
      const why = this.blocked();
      if (why) { this.host.system(why); this.host.net.answer(run, false, this.role); return; }
      this.host.net.answer(run, true, this.role);
    }, () => this.host.net.answer(run, false, this.role), secs);
  }

  /** The server: everyone said yes. In we go. (Or back in, or in late: then the fight so far comes with it.) */
  onStart(run: number, dungeon: string, others: { id: number; name: string; role: Role }[], henchmen: string[], state: RunState | null = null): void {
    const sp = splitRunId(dungeon);
    const d = DUNGEON_BY_ID[sp.id];
    this.queued = null;
    // still in it here (only the connection dropped): the others' new ids, and anything missed meanwhile
    if (this.run && this.run.id === run) { this.run.others = others; if (state) this.applyRunState(state); this.host.refresh(); return; }
    if (!d || this.run) return;
    // Corrupted: the leader's key is used going in, and the others come in on it
    if (sp.cor && this.host.group()?.leader) this.host.take(KEY_OF[sp.id]?.key ?? '');
    // (a raid is for ten, whatever the realm thinks a group is: henchmen take the places it left empty, the same ones in every member's game)
    if (d.raid) {
      const have = [this.role, ...others.map((o) => o.role), ...henchmen.map((h) => HENCH[h]?.role).filter((x): x is Role => !!x)];
      henchmen = [...henchmen, ...henchmenFor(missingRoles(have, partyOf(d)), henchmen).map((h) => h.id)];
    }
    this.begin(d, run, others, henchmen, sp.vet, sp.cor);
    const now = this.run as Run | null;
    if (state && now) { now.pending = state; this.host.system('You go in after your group. The fight is as they left it.'); }
  }

  /** The run under way, as the realm has it: the dead dead, the hurt hurt, the rooms as they stand. Never heals anything. */
  private applyRunState(st: RunState): void {
    const r = this.run;
    if (!r) return;
    if (!r.spawned) { r.pending = st; return; }
    for (const i of st.dead) { const e = this.mobAt(i); if (!e && i >= ADD) r.addDead.add(i); if (e?.alive) { e.warded = false; e.takeDamage(e.hp + 1, e.pos, this.clock); } }
    for (const [i, share] of st.hits) {
      const e = this.mobAt(i);
      if (!e?.alive) continue;
      const left = Math.max(1, Math.round(e.def.hp * (1 - share / SHARE)));
      if (e.hp > left) e.takeDamage(e.hp - left, e.pos, this.clock);
    }
    for (const [i, s] of st.rooms) { if (i >= EV_TRIAL) this.trialEvent(i); else if (i >= EV_SETUP) this.heistEvent(i, s); else r.rooms?.remote(i, s); }
  }

  /** A member is back (or in late), under the id the realm now knows them by. */
  onBack(id: number, name: string, role: Role): void {
    const r = this.run;
    if (!r) return;
    r.others = [...r.others.filter((o) => o.name !== name), { id, name, role }];
    this.host.system(`${name} is back in the dungeon.`);
    this.host.refresh();
  }

  /** Back into a run you dropped out of (or your group's, late). */
  rejoin(run?: number): void { this.host.net.rejoin(run, this.role); }
  /** Is this the run you're in? */
  inRun(run: number): boolean { return !!this.run && this.run.id === run; }

  /** Another member's blow or kill. */
  onEvent(from: number, k: 'hit' | 'kill' | 'room', i: number, dmg: number): void {
    const r = this.run;
    if (k === 'room') { if (i >= EV_TRIAL) this.trialEvent(i); else if (i >= EV_SETUP) this.heistEvent(i, dmg); else r?.rooms?.remote(i, dmg); return; }
    const e = this.mobAt(i);
    if (r && !e && k === 'kill' && i >= ADD) r.addDead.add(i);
    if (!r || !e || !e.alive) return;
    const at = this.host.remote(from) ?? e.pos;
    if (k === 'kill') { e.warded = false; e.takeDamage(e.hp + 1, at, this.clock); this.host.killed(e); return; }
    const local = Math.round((dmg / SHARE) * e.def.hp);
    e.takeDamage(Math.min(e.hp, local), at, this.clock);
    this.addThreat(e, 'r' + from, local);
    if (e.justDied) this.host.killed(e);
  }

  /** The server: a member has gone. */
  onLeft(name: string, back = false): void {
    const r = this.run;
    if (!r) return;
    r.others = r.others.filter((o) => o.name !== name);
    this.host.system(back ? `${name} has dropped out. Their place is kept for a quarter of an hour.` : `${name} has left the dungeon.`);
    this.host.refresh();
  }

  leave(): void {
    const r = this.run;
    if (!r) return;
    this.host.travel([r.def.out[0], r.def.out[1], r.def.out[2]], r.def.out[3], r.def.name, r.done ? 'Back up the ladder' : 'You leave the dungeon');
    this.end();
  }

  // ---------------------------------------------------------------- A run
  private begin(def: DungeonDef, id: number, others: { id: number; name: string; role: Role }[], henchmen: string[], vet = false, cor = false): void {
    const site = plan().sites.find((s) => s.id === def.id);
    const act = site?.act;
    if (!site || !act || act.kind !== 'group' || !act.arrive) return;
    const lvl = Math.max(1, this.host.level());
    const allies = henchmen.filter((h) => HENCH[h]).map((h) => new Ally(HENCH[h], lvl, this.host.voxels));
    // Your companion comes in in place of the henchman with their role (or the last one)
    const comp = this.host.companion?.();
    if (comp && allies.length) {
      const k = Math.max(0, allies.findIndex((x) => x.role === comp.role));
      allies[k >= 0 ? k : allies.length - 1] = new Ally(comp, lvl, this.host.voxels);
    }
    this.run = {
      def, vet: vet || cor, cor, act, site, id, role: this.role, allies, others, mobs: [], packOf: new Map(), bosses: [], adds: [], addKey: new Map(), addBy: new Map(), addDead: new Set(), threat: new Map(),
      spawned: false, seen: new Set(), hazards: [], done: false, chest: false, trail: [], calm: 0, raiseIn: -1, wipeIn: -1,
      hits: new Map(), sendT: 0, rowsT: 0, random: this.randomPick === def.id, rooms: null,
      arrive: act.arrive, packs: [], setup: -1, setupDone: false, asking: false, quiet: null, talked: false, leaving: null, behind: null,
      boons: [], offers: [], posts: new Map(), mendT: 0, last: null,
    };
    this.randomPick = null;
    const r = this.run;
    const go = () => {
      r.asking = false;
      if (r.id && r.setup > 0) this.host.net.event(r.id, 'room', EV_SETUP, r.setup);
      this.host.travel(r.arrive, Math.PI / 2, def.name, `${vet ? 'Veteran' : def.raid ? 'Raid for ten' : 'Group dungeon'} · ${def.where}${r.setup > 0 && r.setup & 1 ? ' · the quiet way' : ''}`);
      this.host.refresh();
    };
    // A heist reads the planning board: yours alone, or your group's leader's (docs/HEIST.md); the key offers the quiet way
    const H = def.heist, lead = !id || !!this.host.group()?.leader;
    if (!H || !lead) { go(); return; }
    const f = (k: string) => !!this.host.flag(k);
    r.setup = (f(H.plans) ? 2 : 0) | (f(H.rota) ? 4 : 0) | (f(H.cloth) ? 8 : 0) | (f(H.boat) ? 16 : 0);
    if (!act.quiet || !f(H.key)) { go(); return; }
    r.asking = true;
    this.host.ask(H.ask, () => { if (this.run !== r) return; r.setup |= 1; r.arrive = act.quiet!.arrive; go(); }, () => { if (this.run === r) go(); }, 30);
  }

  private spawn(): void {
    const r = this.run!, a = r.act;
    const make = (x: number, y: number, z: number, type: string): Enemy => {
      const e = new Enemy(this.vetDef(type), Math.floor(x), Math.floor(z), this.host.voxels);
      e.home.set(Math.floor(x) + 0.5, y, Math.floor(z) + 0.5);
      e.pos.copy(e.home);
      e.questTag = 'dungeon';
      this.host.addEnemy(e);
      return e;
    };
    for (const pack of a.packs ?? []) {
      const list = pack.map(([x, y, z, t]) => make(x, y, z, t));
      for (const e of list) r.packOf.set(e, list);
      r.mobs.push(...list);
      r.packs.push(list);
    }
    (a.bosses ?? []).forEach((b, i) => {
      const e = make(b.at[0], b.at[1], b.at[2], b.type);
      r.mobs.push(e);
      r.bosses.push({ plan: r.def.bosses[i], enemy: e, crew: [], calls: 0, nextHazard: 0, engaged: false, done: false, next: [], busy: 0, turned: false, trial: 0, on: null, added: 0 });
    });
    (a.bosses ?? []).forEach((b, i) => {
      const crew = (b.crew ?? []).map(([x, y, z, t]) => make(x, y, z, t));
      r.bosses[i].crew = crew;
      r.mobs.push(...crew);
      const all = [r.bosses[i].enemy, ...crew];
      for (const e of all) r.packOf.set(e, all);
    });
    const [ax, ay, az] = r.arrive;
    r.allies.forEach((al, i) => {
      al.place(...this.lineUp(i, ax, ay, az));
      this.host.scene.add(al.model.root);
    });
    for (const al of r.allies) if (Math.random() < 0.5) { this.bark(al, al.def.barks.pull); break; }
    r.rooms = this.rooms(r);
    // Behind a room's gate: not in the halls yet as far as anyone can tell
    const bh = r.def.behind;
    if (bh) {
      r.behind = [...bh.packs.flatMap((i) => r.packs[i] ?? []), ...bh.bosses.flatMap((i) => (r.bosses[i] ? [r.bosses[i].enemy, ...r.bosses[i].crew] : []))];
      for (const e of r.behind) this.host.removeEnemy(e);
    }
    r.spawned = true;
    this.heistSetup();
    if (r.pending) { const st = r.pending; r.pending = null; this.applyRunState(st); }
    this.host.refresh();
  }

  /** Where the i-th henchman stands as you come in: in twos for a dungeon, in rows of three for a raid. */
  private lineUp(i: number, x: number, y: number, z: number): [number, number, number] {
    return this.run!.allies.length > 4 ? [x + 1.2 + Math.floor(i / 3) * 1.3, y, z + ((i % 3) - 1) * 1.3] : [x + 1.2 + (i % 2) * 1.1, y, z + (i - 1) * 1.3];
  }

  /** The run's rooms: what they need of the dungeon (its creatures, the log, the relay). */
  private rooms(r: Run): Rooms {
    const h = this.host;
    return new Rooms({
      scene: h.scene, voxels: h.voxels, player: () => h.player(), system: (t) => h.system(t), banner: (a, b) => h.banner(a, b),
      sound: (n, v) => h.sfx(n, v), reward: (xp, m, items, why) => h.reward(xp, m, items, why), read: (t, x) => h.read(t, x), level: () => h.level(),
      hp: () => h.hp().hp, ground: (a, rm) => h.ground(a, rm),
      hard: r.cor, chestItems: () => (r.cor ? Array<string>(CORRUPTED.roomShards).fill(CORRUPT_SHARD) : []),
      // A room's creature is one of the run's adds; a named one (a keeper) is tougher than the rest of its kind
      spawn: (type, x, y, z, name, key) => {
        const d = this.vetDef(type);
        const e = new Enemy(name ? { ...d, name, hp: Math.round(d.hp * 1.8), xp: Math.round(d.xp * 2) } : d, Math.floor(x), Math.floor(z), h.voxels);
        e.home.set(Math.floor(x) + 0.5, y, Math.floor(z) + 0.5);
        e.pos.copy(e.home);
        e.questTag = 'dungeon';
        if (!name) e.state = 'chase';
        h.addEnemy(e);
        r.adds.push(e);
        if (key !== undefined && ADD + key < BOSS_ADD) this.keyAdd(e, ADD + key);
        h.particles.burst(e.pos.clone().setY(e.pos.y + 0.5), '#c8b090', 10);
        return e;
      },
      share: (i, s) => { if (r.id) h.net.event(r.id, 'room', i, s); },
      // (in a raid the henchmen take wheels and plates too)
      others: () => [...r.others.map((o) => h.remote(o.id)).filter((p): p is THREE.Vector3 => !!p), ...(r.def.raid ? r.allies.filter((a) => a.up).map((a) => a.pos) : [])],
      bossDone: (i) => !!r.bosses[i]?.done,
      lockShare: () => (r.setup > 0 && r.setup & 2 ? 0.6 : 1),
      skips: (w) => w === 'boat' && r.setup > 0 && !!(r.setup & 16),
    }, r.def.id);
  }

  /** A creature's numbers for this run: veteran's are tougher, and pay a little better. */
  private vetDef(type: string) {
    const d = { ...ENEMIES[type as EnemyType] };
    // (a raid is as hard for ten players as for one with nine henchmen, who hit about a third as hard: more health for each player)
    if (this.run?.def.raid) d.hp = Math.round(d.hp * (1 + 0.2 * this.run.others.length));
    if (!this.run?.vet) return d;
    const v = { ...d, hp: Math.round(d.hp * VETERAN.hp), damage: Math.round(d.damage * VETERAN.damage), xp: Math.round(d.xp * 1.3), marks: [Math.round(d.marks[0] * 1.5), Math.round(d.marks[1] * 1.5)] as [number, number] };
    if (!this.run.cor) return v;
    // Corrupted: more again, and a boss's phases come a step sooner
    const C = CORRUPTED;
    return { ...v, hp: Math.round(v.hp * C.hp), damage: Math.round(v.damage * C.damage), xp: Math.round(v.xp * 1.2), ...(v.phases ? { phases: v.phases.map((p) => ({ ...p, at: Math.min(0.95, p.at + C.phaseEarly) })) } : {}) };
  }

  private end(): void {
    const r = this.run;
    if (!r) return;
    for (const e of [...r.mobs, ...r.adds]) this.host.removeEnemy(e);
    for (const p of r.quiet?.patrols ?? []) { this.host.removeEnemy(p.e); this.host.scene.remove(p.ring); }
    for (const al of r.allies) this.host.scene.remove(al.model.root);
    for (const h of r.hazards) this.host.scene.remove(h.mesh);
    r.rooms?.dispose();
    for (const b of r.bosses) this.endTrial(b);
    for (const o of r.offers) this.host.scene.remove(o.g);
    if (r.id) this.host.net.leaveRun(r.id);
    this.run = null;
    this.host.refresh();
  }

  /** Is this creature one of the run's? */
  owns(e: Enemy): boolean { return !!this.run && (this.run.packOf.has(e) || this.run.adds.includes(e) || !!this.run.quiet?.patrols.some((p) => p.e === e)); }

  // ---------------------------------------------------------------- What a raid gives you to carry (data/underhill.ts BOONS)
  private boon(k: 'hit' | 'guard' | 'mend'): number { return (this.run?.boons ?? []).reduce((n, id) => n + (BOONS[id][k] ?? 0), 0); }
  /** What your blows are worth in the run (1: as they are). */
  get blows(): number { return 1 + this.boon('hit'); }
  private hurtMe(dmg: number, from: Enemy): void { this.host.hurtPlayer(dmg * (1 - this.boon('guard')), from); }

  /** After a fight: three stands come up, and you take what's on one of them. */
  private offer(after: number): void {
    const r = this.run!, set = r.def.boons?.find((b) => b.after === after);
    if (!set) return;
    for (const [x, z, id] of set.at) {
      const B0 = BOONS[id], g = new THREE.Group(), y = this.host.voxels.groundBelow(x, r.act.arrive![1] + 6, z);
      g.position.set(x, y, z);
      const lit = new THREE.MeshStandardMaterial({ color: B0.color, emissive: B0.color, emissiveIntensity: 0.9, roughness: 0.5 });
      g.add(new THREE.Mesh(BOON_STAND, new THREE.MeshStandardMaterial({ color: '#6a625a', roughness: 0.95 })));
      const thing = id === 'stone' ? new THREE.Mesh(new THREE.DodecahedronGeometry(0.2), lit)
        : id === 'bark' ? new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.05), lit) : new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.1, 0.14, 10), lit);
      thing.position.y = 1.12; if (id === 'bark') thing.rotation.z = 0.5;
      const halo = new THREE.Mesh(HAZARD_RING, new THREE.MeshBasicMaterial({ color: B0.color, transparent: true, opacity: 0.6, depthWrite: false }));
      halo.position.y = 0.06; halo.scale.setScalar(0.8);
      g.add(thing, halo);
      this.host.scene.add(g);
      this.host.particles.burst(new THREE.Vector3(x, y + 1.1, z), B0.color, 16);
      r.offers.push({ id, at: new THREE.Vector3(x, y, z), g, set: after });
    }
    this.host.system('Three stones have come up out of the floor nearby, with something on each. Take one: it’s yours until you leave.');
  }
  private take(o: LiveBoon): void {
    const r = this.run!, B0 = BOONS[o.id];
    r.boons.push(o.id);
    for (const x of r.offers.filter((q) => q.set === o.set)) this.host.scene.remove(x.g);
    r.offers = r.offers.filter((q) => q.set !== o.set);
    this.host.particles.burst(o.at.clone().setY(o.at.y + 1.1), B0.color, 30);
    this.host.sfx('discover', 0.6);
    this.host.system(B0.taken + (r.allies.length ? ' The henchmen each take the same.' : ''));
  }

  // ---------------------------------------------------------------- A raid boss's trials (data/dungeons.ts Trial)
  private startTrial(b: LiveBoss): void {
    const def = b.plan.trials![b.trial], e = b.enemy, r = this.run!;
    e.warded = true;
    const wheels = def.wheels.map(([x, z]) => {
      const { g, wheel } = wheelModel(), y = this.host.voxels.groundBelow(x, e.home.y + 3, z), at = new THREE.Vector3(x, y, z);
      g.position.copy(at); g.rotation.y = Math.atan2(e.pos.x - x, e.pos.z - z);
      const ring = new THREE.MeshBasicMaterial({ color: '#ff5a3a', transparent: true, opacity: 0.8, depthWrite: false });
      const halo = new THREE.Mesh(HAZARD_RING, ring); halo.position.y = 0.06; halo.scale.setScalar(2); g.add(halo);
      this.host.scene.add(g);
      return { g, wheel, ring, until: 0, at };
    });
    const dome = new THREE.Mesh(DOME, new THREE.MeshBasicMaterial({ color: b.plan.moves?.[0]?.color ?? '#ffffff', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
    dome.scale.setScalar(3.4 + (e.def.girth ?? 0) * 1.6);
    dome.position.copy(e.pos);
    this.host.scene.add(dome);
    b.on = { def, wheels, worked: 0, quarters: 0, harryT: def.every * 0.5, harried: [], dome, together: false };
    for (const h of r.hazards) this.host.scene.remove(h.mesh);
    r.hazards = [];
    this.host.say(def.line[0], def.line[1]);
    this.host.banner(def.title, `Hold all ${['', 'one', 'two', 'three', 'four', 'five', 'six'][wheels.length] ?? wheels.length} wheels at once`);
    this.host.sfx('bell', 0.8);
  }

  private tickTrial(b: LiveBoss, dt: number): void {
    const T = b.on!, e = b.enemy, r = this.run!;
    e.hold = Math.max(e.hold, 0.3); e.holdYaw = e.yaw;
    T.dome.position.copy(e.pos);
    (T.dome.material as THREE.MeshBasicMaterial).opacity = 0.16 + Math.sin(this.clock * 3) * 0.05;
    const near = this.members().filter((m) => m.up);
    for (const w of T.wheels) {
      if (near.some((m) => Math.hypot(m.pos.x - w.at.x, m.pos.z - w.at.z) < 2.1 && Math.abs(m.pos.y - w.at.y) < 2)) { if (w.until < this.clock) this.host.sound('click' as Sfx, w.at); w.until = this.clock + T.def.hold; }
      const on = w.until > this.clock;
      if (on) w.wheel.rotation.z -= dt * 2.4;
      w.ring.color.set(on ? '#7af08c' : '#ff5a3a');
    }
    if (T.wheels.every((w) => w.until > this.clock)) {
      if (!T.together) { T.together = true; this.host.system('Every wheel is held. Keep them turning.'); }
      T.worked += dt;
      const q = Math.floor((T.worked / T.def.work) * 4);
      if (q > T.quarters && q < 4) { T.quarters = q; this.host.sfx('bell', 0.3 + 0.12 * q); }
      if (T.worked >= T.def.work) { this.trialDone(b, true); return; }
    } else if (T.together) { T.together = false; this.host.system('One of the wheels has slipped. It holds where it had got to.'); }
    T.harryT += dt;
    if (T.harryT >= T.def.every && T.harried.filter((x) => x.alive).length < 4) {
      T.harryT = 0;
      const [wx, wz] = T.def.wheels[T.harried.length % T.def.wheels.length], k = 0.55;
      T.harried.push(this.callIn(b, T.def.harry[T.harried.length % T.def.harry.length], e.pos.x + (wx - e.pos.x) * k, e.pos.z + (wz - e.pos.z) * k));
    }
    void r;
  }

  private trialDone(b: LiveBoss, local: boolean): void {
    const r = this.run!, T = b.on;
    if (!T) return;
    const k = b.trial;
    this.endTrial(b);
    b.trial = k + 1;
    this.host.say(T.def.done[0], T.def.done[1]);
    this.host.particles.burst(b.enemy.pos.clone().setY(b.enemy.pos.y + 1.5), '#ffe0a0', 50);
    this.host.sfx('open', 0.8);
    // Shaken: it's a moment before it does anything
    b.enemy.stun = Math.max(b.enemy.stun, 4);
    for (let i = 0; i < b.next.length; i++) b.next[i] = Math.max(b.next[i], this.clock + 5 + i * 1.5);
    if (local && r.id) this.host.net.event(r.id, 'room', EV_TRIAL + r.bosses.indexOf(b) * 8 + k, 2);
  }

  /** Its wheels and its shell gone, however it ended. */
  private endTrial(b: LiveBoss): void {
    b.enemy.warded = false;
    if (!b.on) return;
    for (const w of b.on.wheels) this.host.scene.remove(w.g);
    this.host.scene.remove(b.on.dome);
    b.on = null;
    this.run?.posts.clear();
  }

  /** Another member's game (or the realm's memory of the run) has this trial done. */
  private trialEvent(i: number): void {
    const n = i - EV_TRIAL, b = this.run?.bosses[Math.floor(n / 8)], k = n % 8;
    if (!b || b.trial > k) return;
    if (b.on) { b.trial = k; this.trialDone(b, false); } else b.trial = k + 1;
  }

  /**
   * Where the henchmen are wanted in a raid: a trial's wheels, a lock's, a room's plates. Those who hit take one each and
   * leave one for the players; a place a player goes to is given up to them, and its henchman takes the one that leaves empty.
   */
  private postFor(a: Ally): { at: THREE.Vector3; via?: THREE.Vector3 } | null {
    const r = this.run!;
    if (!r.def.raid) return null;
    const T = r.bosses.find((b) => b.on)?.on;
    const spots = T ? T.wheels.map((w, i) => ({ k: 't' + i, at: w.at, via: undefined as THREE.Vector3 | undefined })) : r.rooms?.posts() ?? [];
    if (!spots.length) { if (r.posts.size) r.posts.clear(); return null; }
    const players = [...(this.host.dead() ? [] : [this.host.player()]), ...r.others.map((o) => this.host.remote(o.id)).filter((p): p is THREE.Vector3 => !!p)];
    const taken = (s: { at: THREE.Vector3 }) => players.some((p) => Math.hypot(p.x - s.at.x, p.z - s.at.z) < 2.6 && Math.abs(p.y - s.at.y) < 3);
    for (const [k, al] of r.posts) { const s = spots.find((x) => x.k === k); if (!s || al.down || taken(s)) r.posts.delete(k); }
    const open = spots.filter((s) => !r.posts.has(s.k) && !taken(s));
    // (a place is kept for a player only while none of them is at one)
    const kept = players.length && !spots.some(taken) ? [...open].sort((x, y) => Math.min(...players.map((p) => p.distanceTo(x.at))) - Math.min(...players.map((p) => p.distanceTo(y.at))))[0] : null;
    for (const s of open) {
      if (s === kept) continue;
      const free = r.allies.filter((x) => x.role === 'damage' && x.up && ![...r.posts.values()].includes(x)).sort((x, y) => x.pos.distanceTo(s.at) - y.pos.distanceTo(s.at))[0];
      if (free) r.posts.set(s.k, free);
    }
    for (const [k, al] of r.posts) if (al === a) return spots.find((s) => s.k === k) ?? null;
    return null;
  }

  // ---------------------------------------------------------------- Threat
  private addThreat(e: Enemy, k: Key, n: number): void {
    const r = this.run;
    if (!r || !this.owns(e)) return;
    let t = r.threat.get(e);
    if (!t) { t = new Map(); r.threat.set(e, t); }
    t.set(k, (t.get(k) ?? 0) + n);
  }

  /** The player's blow on a creature: threat (a tank's counts three times), and word to the rest of the run. */
  onPlayerHit(e: Enemy, dmg: number): void {
    const r = this.run;
    if (!r || !this.owns(e)) return;
    this.addThreat(e, 'me', dmg * (r.role === 'tank' ? 3 : 1));
    // A healer's blows mend: six tenths of each, to whoever near is most hurt (you too)
    if (r.role === 'healer') this.mendFromBlow(dmg * 0.6);
    const i = this.syncId(e);
    if (r.id && i >= 0 && !e.warded) r.hits.set(i, (r.hits.get(i) ?? 0) + dmg);
  }

  /** The realm's number for a creature of the run: a hall's own, or a numbered add (-1: only in this game). */
  private syncId(e: Enemy): number {
    const r = this.run!, i = r.mobs.indexOf(e);
    return i >= 0 && i < ADD ? i : r.addKey.get(e) ?? -1;
  }
  private mobAt(i: number): Enemy | undefined { const r = this.run; return !r ? undefined : i < ADD ? r.mobs[i] : r.addBy.get(i); }
  private bossAdd(e: Enemy): boolean { return CALLED.has(e); }
  private bossAdds(): Enemy[] { return this.run!.adds.filter((a) => CALLED.has(a)); }
  /** An add numbered for the realm; one already dead in another member's game goes at once. */
  private keyAdd(e: Enemy, n: number): void {
    const r = this.run!;
    r.addKey.set(e, n); r.addBy.set(n, e);
    if (r.addDead.has(n)) { e.state = 'dead'; e.respawnIn = Infinity; this.host.removeEnemy(e); }
  }

  /** A creature of the run fell (from Game's kill handling, whoever's blow it was). */
  onKilled(e: Enemy): void {
    const r = this.run;
    if (!r || !this.owns(e)) return;
    const i = this.syncId(e);
    if (r.id && i >= 0) { r.hits.delete(i); this.host.net.event(r.id, 'kill', i, 0); }
    e.respawnIn = Infinity;
    r.threat.delete(e);
    const b = r.bosses.find((x) => x.enemy === e);
    if (b && !b.done) this.bossDown(b);
    for (const al of r.allies) if (!al.down && al.quiet > 6 && Math.random() < 0.18) { this.bark(al, al.def.barks.kill); break; }
  }

  private mendFromBlow(n: number): void {
    const r = this.run!, P = this.host.player();
    const hurt: { frac: number; heal: (k: number) => void }[] = [];
    const v = this.host.hp();
    if (!this.host.dead() && v.hp < v.max) hurt.push({ frac: v.hp / v.max, heal: (k) => this.host.healPlayer(Math.min(v.max - v.hp, Math.round(k))) });
    for (const a of r.allies) {
      if (a.down || a.hp >= a.max || a.pos.distanceTo(P) > 16) continue;
      hurt.push({ frac: a.hp / a.max, heal: (k) => { const h = a.heal(k); if (h > 0) { this.host.float(a.pos, 2.2, '+' + h, 'heal'); this.host.particles.heal(a.pos); } } });
    }
    hurt.sort((x, y) => x.frac - y.frac);
    hurt[0]?.heal(n);
    hurt[1]?.heal(n * 0.55);
  }

  /**
   * Threat on a run creature, for the target frame (docs/COMBAT.md stage I): whom it is after (null: you) and your
   * threat as a share of the top (1 or more: you hold it). Null if it isn't this run's or isn't fighting.
   */
  threatOn(e: Enemy): { on: string | null; mine: number } | null {
    if (!this.run || !this.owns(e) || !(e.state === 'chase' || e.state === 'windup' || e.state === 'attack' || e.state === 'recover')) return null;
    const v = this.victim(e), t = this.run.threat.get(e);
    const me = t?.get('me') ?? 0;
    let top = 0; if (t) for (const [k, n] of t) if (k !== 'me') top = Math.max(top, n);
    const name = v.k === 'me' ? null : v.ally ? v.ally.name : 'a groupmate';
    return { on: name, mine: top > 0 ? me / top : me > 0 ? 1 : 0 };
  }

  /** A run creature that's after someone other than you (for the Old Man's set). */
  onSomeoneElse(e: Enemy): boolean {
    if (!this.run || !this.owns(e) || !(e.state === 'chase' || e.state === 'windup' || e.state === 'attack' || e.state === 'recover')) return false;
    return this.victim(e).k !== 'me';
  }

  /** A healer's mending: the player's own healing skill shares with the group when the player is the healer. */
  shareHeal(n: number): void {
    const r = this.run;
    if (!r || r.role !== 'healer' || n <= 0) return;
    const share = n / Math.max(1, this.host.hp().max), P = this.host.player();
    for (const al of r.allies) {
      if (al.down || al.pos.distanceTo(P) > 12) continue;
      const h = al.heal(al.max * share * 0.8);
      if (h > 0) { this.host.float(al.pos, 2.2, `+${h}`, 'heal'); this.host.particles.heal(al.pos); }
    }
  }

  private members(): { k: Key; pos: THREE.Vector3; up: boolean; ally?: Ally }[] {
    const r = this.run!;
    const out: { k: Key; pos: THREE.Vector3; up: boolean; ally?: Ally }[] = [{ k: 'me', pos: this.host.player(), up: !this.host.dead() }];
    for (const a of r.allies) out.push({ k: 'a' + a.bubble, pos: a.pos, up: !a.down, ally: a });
    for (const o of r.others) { const p = this.host.remote(o.id); if (p) out.push({ k: 'r' + o.id, pos: p, up: true }); }
    return out;
  }

  /** Whoever the creature goes after: the most threat among those standing, or (not yet in a fight) the nearest. */
  private victim(e: Enemy): { k: Key; pos: THREE.Vector3; up: boolean; ally?: Ally } {
    const ms = this.members().filter((m) => m.up);
    if (!ms.length) return { k: 'me', pos: this.host.player(), up: false };
    const t = this.run!.threat.get(e);
    let best = ms[0], bv = -1;
    if (t && t.size) for (const m of ms) { const v = t.get(m.k) ?? 0; if (v > bv) { bv = v; best = m; } }
    if (bv <= 0) { let bd = Infinity; for (const m of ms) { const d = m.pos.distanceTo(e.pos); if (d < bd) { bd = d; best = m; } } }
    return best;
  }

  /** The context a run's creature fights in this frame: its victim, and everyone else for a circle that lands. */
  ctxFor(e: Enemy, base: EnemyContext): EnemyContext | null {
    if (!this.run || !this.owns(e)) return null;
    const v = this.victim(e);
    const engagedBefore = e.state === 'chase' || e.state === 'windup' || e.state === 'attack' || e.state === 'recover';
    // Others caught in the circle take most of it; whoever it was aimed at takes it all (in Enemy)
    const splash = (at: THREE.Vector3, rad: number, full: number, from: Enemy) => {
      const dmg = full * 0.7;
      for (const m of this.members()) {
        if (m.k === v.k || !m.up || Math.hypot(m.pos.x - at.x, m.pos.z - at.z) > rad || Math.abs(m.pos.y - at.y) > 2.5) continue;
        if (m.k === 'me') { if (!this.host.invulnerable()) this.hurtMe(dmg, from); }
        else if (m.ally) this.hurtAlly(m.ally, dmg);
      }
    };
    if (!engagedBefore) {
      // Coming into the fight: the nearest member draws it first (a tank always does, if near)
      const t = this.run.threat.get(e);
      if (!t || !t.size) {
        const tank = this.members().find((m) => m.up && (m.ally?.role === 'tank' || (m.k === 'me' && this.run!.role === 'tank')) && m.pos.distanceTo(e.pos) < e.def.aggro);
        if (tank) { this.addThreat(e, tank.k, 1); return this.ctxFor(e, base); }
      }
    }
    const less = 1 - this.boon('guard');
    if (v.k === 'me') return { ...base, splash, ...(less < 1 ? { hitPlayer: ((d: number, ...rest: unknown[]) => (base.hitPlayer as (n: number, ...x: unknown[]) => void)(d * less, ...rest)) as EnemyContext['hitPlayer'] } : {}) };
    const ally = v.ally;
    return {
      player: v.pos, playerAlive: v.up, playerInvulnerable: false, playerSwimming: false, level: base.level,
      hitPlayer: ally ? (d: number) => this.hurtAlly(ally, d) : () => {},
      sound: base.sound, splash, allies: base.allies,
    };
  }

  private hurtAlly(a: Ally, dmg: number): void {
    if (a.down) return;
    const before = a.hp;
    const knocked = a.hurt(dmg * (0.9 + Math.random() * 0.2) * (1 - this.boon('guard')));
    this.host.float(a.pos, 2.2, `-${before - a.hp}`, 'tick');
    if (knocked) { this.host.say(a.name, a.def.barks.down, a.bubble); this.dropThreat('a' + a.bubble); }
    else if (a.hp < a.max * 0.3 && a.quiet > 8) this.bark(a, a.def.barks.low);
  }

  /** Someone's down: the creatures forget them. */
  private dropThreat(k: Key): void { for (const t of this.run!.threat.values()) t.delete(k); }

  private bark(a: Ally, lines: string[]): void {
    if (!lines.length) return;
    a.quiet = 0;
    this.host.say(a.name, lines[Math.floor(Math.random() * lines.length)], a.bubble);
  }

  // ---------------------------------------------------------------- Each frame
  update(dt: number): void {
    this.clock += dt;
    // The way in is barred behind a group while it's in (owner 2026-11-13: "close the front door so you can't just leave and
    // walk away with your group"): whoever walks back into it is turned round, and told the way out
    if (this.run && this.run.act?.arrive) {
      const r = this.run, P = this.host.player(), d = r.def.door, a = r.arrive;
      if (!r.asking && Math.hypot(P.x - d[0], P.z - d[2]) < 2.4 && Math.abs(P.y - d[1]) < 3) {
        P.set(a[0], a[1] + 0.05, a[2]);
        if (this.clock - this.barredSaid > 6) { this.barredSaid = this.clock; this.host.system(`The door has shut behind you. The way out is ${r.def.id === 'gd-temple' ? 'by the passage back to the pit' : 'the ladder'}: press E there, and the run ends for you.`); }
      }
    }
    // The queue's clock on the finder ticks while it's open
    if (this.queued) {
      this.qT -= dt;
      if (this.qT <= 0) { this.qT = 1; this.host.refresh(); }
      // A realm that doesn't answer (an older server, or one restarting): don't leave you waiting
      if (!this.queued.heard && this.clock - this.queued.since > 8) {
        this.queued = null;
        this.host.system('The realm didn\'t answer the Group Finder (it may be updating). You can go in with henchmen, or try again in a minute.');
        this.host.refresh();
      }
    }
    const r = this.run;
    if (!r) return;
    const P = this.host.player();
    // Gone some other way (a waymark, the post): the run's over
    if (Math.hypot(P.x - r.site.x, P.z - r.site.z) > 260 && r.spawned) { this.end(); return; }
    if (!r.spawned) { if (!r.asking && this.host.voxels.isLoaded(r.arrive[0], r.arrive[2]) && Math.hypot(P.x - r.arrive[0], P.z - r.arrive[2]) < 20) this.spawn(); return; }

    // The player's footsteps, for the henchmen to follow round corners
    const last = r.trail[r.trail.length - 1];
    if (!this.host.dead() && (!last || last.distanceTo(P) > 0.9)) { r.trail.push(P.clone()); if (r.trail.length > 40) r.trail.shift(); }

    // A word the first time the group comes into each place
    r.def.notes.forEach((n, i) => {
      if (r.seen.has(i) || Math.hypot(P.x - n.x, P.z - n.z) > n.r) return;
      r.seen.add(i);
      const who = r.allies.find((a) => a.def.id === (n.who ?? 'bet') && !a.down);
      if (who) this.host.say(who.name, n.said, who.bubble); else this.host.say('', n.seen);
    });

    // The gate's up: what was behind it is in the run
    if (r.behind && r.rooms?.isDone(r.def.behind!.room)) {
      for (const e of r.behind) if (e.alive) this.host.addEnemy(e);
      r.behind = null;
    }
    // A heist: the lanterns on their beats, and the gowns
    if (r.quiet) this.sneak(P);
    this.talk(P, dt);

    // Packs pull together; a boss's crew comes with it
    const engaged = this.engaged();
    for (const e of engaged) if (!r.threat.get(e)?.size) this.addThreat(e, this.victim(e).k, 1);
    for (const e of engaged) for (const o of r.packOf.get(e) ?? []) if (o.alive && (o.state === 'idle' || o.state === 'wander')) { o.state = 'chase'; this.addThreat(o, this.victim(e).k, 1); }
    this.bosses(dt);
    this.tickHazards(dt);
    r.rooms?.update(dt);
    if (r.def.finish && !r.done && r.bosses.length && r.bosses.every((b) => b.done) && r.rooms?.isDone(r.def.finish)) this.complete();

    // A mouthful of sap: a little health back, a second at a time, while there's a fight on
    if (engaged.length && (r.mendT += dt) >= 1) {
      r.mendT = 0;
      const n = this.boon('mend'), v = this.host.hp();
      if (n > 0) { if (!this.host.dead() && v.hp < v.max) this.host.healPlayer(Math.min(v.max - v.hp, Math.round(v.max * n))); for (const a of r.allies) if (a.up) a.heal(a.max * n); }
    }
    if (r.last && this.clock >= r.last.t) { this.host.say('', r.last.text); r.last = null; }
    for (const o of r.offers) o.g.children[1].rotation.y += dt;

    // Henchmen
    if (engaged.length) r.calm = 0; else r.calm += dt;
    r.allies.forEach((a, i) => a.update(dt, this.allyAct(a, i, dt, engaged)));
    this.downs(dt, engaged.length > 0);

    // Online: blows go out four times a second
    r.sendT -= dt;
    if (r.id && r.sendT <= 0) {
      r.sendT = 0.25;
      for (const [i, dmg] of r.hits) { const e = this.mobAt(i); if (e) this.host.net.event(r.id, 'hit', i, Math.max(1, Math.round((dmg / e.def.hp) * SHARE))); }
      r.hits.clear();
    }
    r.rowsT -= dt;
    if (r.rowsT <= 0) { r.rowsT = 0.5; this.host.refresh(); }
  }

  /** The run's creatures in a fight right now. */
  private engaged(): Enemy[] {
    const r = this.run!;
    return [...r.mobs, ...r.adds].filter((e) => e.alive && (e.state === 'chase' || e.state === 'windup' || e.state === 'attack' || e.state === 'recover'));
  }

  // ---------------------------------------------------------------- A heist (docs/HEIST.md)
  /** The setups, once the run's creatures are made and the leader's board is known: the quiet way's patrols and sleeping guard. */
  private heistSetup(): void {
    const r = this.run, H = r?.def.heist, q = r?.act.quiet;
    if (!r || !H || !r.spawned || r.setup < 0 || r.setupDone) return;
    r.setupDone = true;
    if (!(r.setup & 1) || !q) return;
    const drop = (e: Enemy) => { e.state = 'dead'; this.host.removeEnemy(e); };
    // The front door's guard never sees you; the counting floor's guard is upstairs, at the change of the watch
    for (const i of H.skip) for (const e of r.packs[i] ?? []) drop(e);
    const b = r.bosses[H.floor.boss];
    const asleep = [...H.floor.packs.flatMap((i) => r.packs[i] ?? []), ...(b ? [b.enemy, ...b.crew] : [])];
    for (const e of asleep) this.host.removeEnemy(e);
    // The lanternmen walk their beats (the rota: one fewer, the middle aisle's)
    const beats = q.beats.filter((_, i) => !(r.setup & 4 && i === 1));
    const patrols = beats.map((beat) => {
      const [x, y, z] = beat[0];
      const e = new Enemy({ ...this.vetDef('dg_cvlantern'), aggro: 0 }, Math.floor(x), Math.floor(z), this.host.voxels);
      e.home.set(Math.floor(x) + 0.5, y, Math.floor(z) + 0.5);
      e.pos.copy(e.home);
      e.questTag = 'dungeon';
      this.host.addEnemy(e);
      const ring = new THREE.Group();
      ring.add(
        new THREE.Mesh(LANTERN_RING, new THREE.MeshBasicMaterial({ color: '#ffc060', transparent: true, opacity: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })),
        new THREE.Mesh(LANTERN_DISC, new THREE.MeshBasicMaterial({ color: '#ffd890', transparent: true, opacity: 0.12, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })),
      );
      ring.renderOrder = 3;
      this.host.scene.add(ring);
      return { e, beat, i: 1, ring };
    });
    r.quiet = { patrols, asleep, state: 0 };
    r.arrive = q.arrive;
    // A member told by the leader after coming in at the front door: down the tower stair with the rest
    const P = this.host.player(), a = r.act.arrive!;
    if (Math.hypot(P.x - a[0], P.z - a[2]) < 14) this.host.travel(q.arrive, Math.PI / 2, r.def.name, 'The quiet way, down the clock tower stair');
    r.allies.forEach((al, i) => al.place(q.arrive[0] + 1.2 + (i % 2) * 1.1, q.arrive[1], q.arrive[2] + (i - 1) * 1.3));
    this.host.say('', `The clock tower stair comes down onto the counting floor. Lanternmen walk the aisles; keep out of their light${r.setup & 2 ? ' (the builders’ book shows where it falls)' : ''}.`);
  }

  /** The quiet way, each frame: the patrols walk on, and a lantern that finds you raises the alarm. */
  private sneak(P: THREE.Vector3): void {
    const r = this.run!, q = r.quiet!;
    if (q.state !== 0) return;
    for (const p of q.patrols) {
      const e = p.e;
      if (!e.alive || (e.state !== 'idle' && e.state !== 'wander')) { this.alarm(true); return; }
      const g = p.beat[p.i];
      if (Math.hypot(e.pos.x - g[0], e.pos.z - g[2]) < 0.8) p.i = (p.i + 1) % p.beat.length;
      const n = p.beat[p.i];
      e.patrolTo(n[0], n[2]);
      p.ring.position.set(e.pos.x, e.pos.y + 0.06, e.pos.z);
      const d = Math.hypot(P.x - e.pos.x, P.z - e.pos.z);
      p.ring.visible = !!(r.setup & 2) || d < 12;
      if (!this.host.dead() && d < LANTERN && Math.abs(P.y - e.pos.y) < 3) { this.alarm(true); return; }
    }
    if (P.x > r.act.quiet!.past) this.slipPast(true);
  }

  /** Seen: the floor's guard comes down (the rota: only half of each pack), and it's a fight from here. */
  private alarm(local: boolean): void {
    const r = this.run!, q = r.quiet!, H = r.def.heist!;
    if (q.state !== 0) return;
    q.state = 2;
    // The lanternmen are the guard's own again: they see you as any of them would
    const eyes = this.vetDef('dg_cvlantern').aggro;
    for (const p of q.patrols) { this.host.scene.remove(p.ring); p.e.def = { ...p.e.def, aggro: eyes }; if (p.e.alive) p.e.state = 'chase'; }
    const half = !!(r.setup & 4);
    const b = r.bosses[H.floor.boss];
    const groups = [...H.floor.packs.map((i) => r.packs[i] ?? []), ...(b ? [[b.enemy], b.crew] : [])];
    for (const g of groups) g.forEach((e, k) => {
      if (half && e !== b?.enemy && k >= Math.ceil(g.length / 2)) { e.state = 'dead'; return; }
      this.host.addEnemy(e);
      e.state = 'chase';
    });
    q.asleep = [];
    this.host.say(H.seen[0], H.seen[1]);
    this.host.banner('Seen', half ? 'The alarm is up · half the watch is off duty' : 'The alarm is up · the guard is coming');
    this.host.sfx('bell', 0.8);
    if (local && r.id) this.host.net.event(r.id, 'room', EV_QUIET, 2);
  }

  /** Off the counting floor unseen: the floor's guard and its captain are passed by. */
  private slipPast(local: boolean): void {
    const r = this.run!, q = r.quiet!, H = r.def.heist!;
    if (q.state !== 0) return;
    q.state = 3;
    for (const e of q.asleep) e.state = 'dead';
    q.asleep = [];
    for (const p of q.patrols) { this.host.scene.remove(p.ring); this.host.removeEnemy(p.e); p.e.state = 'dead'; }
    const b = r.bosses[H.floor.boss];
    if (b) b.done = true;
    this.host.say(H.past[0], H.past[1]);
    this.host.banner('Unseen', 'Through the counting floor without a sound');
    if (local && r.id) this.host.net.event(r.id, 'room', EV_QUIET, 3);
  }

  /** The gowns: walk up to the guard on the vault door in a clerk's gown, and they go up for their supper instead of fighting. */
  private talk(P: THREE.Vector3, dt: number, remote = false): void {
    const r = this.run!, H = r.def.heist;
    if (r.leaving) {
      r.leaving.t += dt;
      const [tx, tz] = H!.talk.to;
      for (const e of r.leaving.list) {
        if (e.alive && (e.state === 'idle' || e.state === 'wander')) e.patrolTo(tx, tz);
        // Struck on the way out: a guard again, with a guard's eyes
        else if (e.alive && !e.def.aggro) e.def = { ...e.def, aggro: this.vetDef(e.def.type).aggro };
      }
      if (r.leaving.t > 7) {
        for (const e of r.leaving.list) if (e.alive && (e.state === 'idle' || e.state === 'wander')) { e.state = 'dead'; this.host.removeEnemy(e); }
        r.leaving = null;
      }
      return;
    }
    if (!H || r.talked || r.setup < 0 || !(r.setup & 8)) return;
    const pack = r.packs[H.talk.pack] ?? [];
    if (!pack.length || pack.some((e) => e.alive && e.state !== 'idle' && e.state !== 'wander')) return;
    // Spoken to before they'd have seen you anyway (just past what they notice)
    const near = Math.max(H.talk.r, ...pack.map((e) => e.def.aggro + 1.5));
    if (!remote && !pack.some((e) => e.alive && Math.hypot(P.x - e.pos.x, P.z - e.pos.z) < near)) return;
    r.talked = true;
    for (const e of pack) e.def = { ...e.def, aggro: 0 };
    r.leaving = { list: pack, t: 0 };
    this.host.say(H.talk.line[0], H.talk.line[1]);
    this.host.system(H.talk.then);
    if (!remote && r.id) this.host.net.event(r.id, 'room', EV_TALK, 1);
  }

  /** A heist's word from another member (or the realm's memory of the run): the leader's setups, the alarm or the slip, the talk. */
  private heistEvent(i: number, v: number): void {
    const r = this.run;
    if (!r?.def.heist) return;
    if (i === EV_SETUP) { if (r.setup < 0) { r.setup = v; this.heistSetup(); } return; }
    if (!r.spawned) return;
    if (i === EV_QUIET && r.quiet) { if (v === 2) this.alarm(false); else if (v === 3) this.slipPast(false); }
    if (i === EV_TALK) this.talk(this.host.player(), 0, true);
  }

  // ---------------------------------------------------------------- Bosses
  private bosses(dt: number): void {
    const r = this.run!;
    for (const b of r.bosses) {
      if (b.done || !b.enemy.alive) continue;
      const e = b.enemy;
      const fighting = e.state === 'chase' || e.state === 'windup' || e.state === 'attack' || e.state === 'recover';
      if (fighting && !b.engaged) {
        b.engaged = true;
        b.nextHazard = this.clock + (b.plan.hazard?.every ?? 99) * 0.6;
        b.next = (b.plan.moves ?? []).map((m, i) => this.clock + m.every * (0.45 + 0.2 * i));
        this.host.say(b.plan.pull[0], b.plan.pull[1]);
        if (b.plan.title) this.host.banner(e.name, b.plan.title);
        this.host.sound('growl', e.pos);
        for (const c of b.crew) if (c.alive && c.state === 'idle') c.state = 'chase';
      }
      if (!b.engaged) continue;
      if (!fighting && e.state === 'return') { this.resetBoss(b); continue; }
      const share = e.hp / e.def.hp;
      const next = b.plan.trials?.[b.trial];
      if (!b.on && next && share <= next.at) this.startTrial(b);
      if (b.on) { this.tickTrial(b, dt); continue; }
      const call = b.plan.adds?.[b.calls];
      if (call && share < call.at) {
        b.calls++;
        this.host.say(call.line[0], call.line[1]);
        call.types.forEach((t, k) => {
          const ang = (k / call.types.length) * Math.PI * 2 + b.calls;
          const far = 4.5 + (e.def.girth ?? 0);
          this.callIn(b, t, e.pos.x + Math.cos(ang) * far, e.pos.z + Math.sin(ang) * far);
        });
      }
      // Turning: below 35% it fights faster, says so, and its moves come sooner
      if (e.enraged && !b.turned) {
        b.turned = true;
        if (b.plan.phase) this.host.say(b.plan.phase[0], b.plan.phase[1]);
        this.host.particles.burst(e.pos.clone().setY(e.pos.y + 1.2), '#ff6a4a', 40);
        this.host.sound('growl', e.pos);
        for (let i = 0; i < b.next.length; i++) b.next[i] = Math.min(b.next[i], this.clock + 2 + i * 2);
      }
      // Its big moves, one at a time
      (b.plan.moves ?? []).forEach((m, i) => {
        if (this.clock < b.next[i]) return;
        if (share > (m.from ?? 1) || share <= (m.until ?? 0)) return;
        if (this.clock < b.busy || e.stun > 0) { b.next[i] = Math.max(b.busy, this.clock) + 0.6; return; }
        b.next[i] = this.clock + m.every * (e.enraged ? 0.72 : 1) * (r.vet ? VETERAN.moveEvery : 1) * (r.cor ? CORRUPTED.moveEvery : 1);
        if (this.bossMove(b, m)) b.busy = this.clock + m.windup + 1.2;
      });
      const hz = b.plan.hazard;
      if (hz && this.clock >= b.nextHazard) {
        b.nextHazard = this.clock + hz.every * (e.enraged ? 0.7 : 1);
        const ms = this.members().filter((m) => m.up && (m.k === 'me' || m.ally));
        // Not always the tank: they're busy holding it
        const pool = ms.filter((m) => !(m.ally?.role === 'tank' || (m.k === 'me' && r.role === 'tank')));
        const pick = (pool.length ? pool : ms).sort(() => Math.random() - 0.5).slice(0, hz.count);
        if (pick.length) this.host.system(hz.line);
        for (const m of pick) this.addHazard(m.pos.clone(), hz.r, hz.windup, Math.round(hz.damage * damageScale(this.host.level(), r.def.level)), e, hz.color);
      }
    }
  }

  /** Something a boss calls in, at a place on its floor. */
  private callIn(b: LiveBoss, type: string, x: number, z: number): Enemy {
    const r = this.run!, e = b.enemy;
    const add = new Enemy(this.vetDef(type), Math.floor(x), Math.floor(z), this.host.voxels);
    add.home.set(Math.floor(e.home.x) + 0.5, e.home.y, Math.floor(e.home.z) + 0.5);
    add.pos.set(Math.floor(x) + 0.5, e.pos.y, Math.floor(z) + 0.5);
    add.questTag = 'dungeon';
    add.state = 'chase';
    this.host.addEnemy(add);
    r.adds.push(add);
    CALLED.add(add);
    const n = BOSS_ADD + r.bosses.indexOf(b) * 60 + b.added++;
    if (b.added <= 60 && n < ADD_TOP) this.keyAdd(add, n);
    this.host.particles.burst(add.pos.clone().setY(add.pos.y + 0.5), '#c8b090', 12);
    return add;
  }

  /** A boss's big move: mark it on the floor and hold the boss to it. Whether it went. */
  private bossMove(b: LiveBoss, m: BossMove): boolean {
    const r = this.run!, e = b.enemy;
    const dmg = Math.round(m.damage * damageScale(this.host.level(), r.def.level) * (r.vet ? VETERAN.moveDamage : 1));
    const ms = this.members().filter((x) => x.up && (x.k === 'me' || x.ally || x.k.startsWith('r')));
    if (!ms.length) return false;
    const v = this.victim(e);
    const others = ms.filter((x) => x.k !== v.k && !(x.ally?.role === 'tank' || (x.k === 'me' && r.role === 'tank')));
    const pick = (others.length ? others : ms)[Math.floor(Math.random() * (others.length || ms.length))];
    const nameOf = (k: string) => k === 'me' ? 'you' : r.allies.find((a) => 'a' + a.bubble === k)?.name ?? r.others.find((o) => 'r' + o.id === k)?.name ?? 'someone';
    const at = e.pos.clone();
    let yaw = e.yaw, aimK = v.k;
    if (m.kind === 'cone') yaw = Math.atan2(v.pos.x - at.x, v.pos.z - at.z);
    if (m.kind === 'charge') { yaw = Math.atan2(pick.pos.x - at.x, pick.pos.z - at.z); aimK = pick.k; }
    if (m.kind === 'stack') aimK = pick.k;
    this.host.system(m.line.replace('{name}', nameOf(aimK)));
    if (m.kind !== 'stack') { e.hold = m.windup; e.holdYaw = yaw; }
    // A charge runs as far as the floor goes, up to its length
    let len = m.r;
    if (m.kind === 'charge') {
      for (let d = 1; d <= m.r; d += 0.5) {
        _v.set(at.x + Math.sin(yaw) * d, at.y + 1, at.z + Math.cos(yaw) * d);
        if (this.host.voxels.solidAt(_v.x, _v.y, _v.z) || !this.host.voxels.solidAt(_v.x, at.y - 0.5, _v.z)) { len = d - 0.5; break; }
      }
      if (len < 3) return false;
    }
    const shape = m.kind === 'cone' ? 'cone' : m.kind === 'charge' ? 'lane' : m.kind === 'stack' ? 'stack' : m.kind === 'ring' || m.kind === 'breath' ? m.kind : 'disc';
    if (m.kind === 'breath') this.host.banner('Get behind something', e.name);
    this.addShape(shape, m.kind === 'stack' ? pick.pos.clone() : at, m.kind === 'charge' ? len : m.r, m.windup, dmg, e, m.color, yaw, m.w, m.kind === 'stack' ? pick.k : m.kind === 'cone' ? v.k : undefined, m.kind === 'charge', b.plan.cover);
    this.host.sound('growl', e.pos);
    return true;
  }

  /** Mark a shaped hazard on the floor. */
  private addShape(shape: Shape, at: THREE.Vector3, r: number, windup: number, dmg: number, from: Enemy, color: string, yaw = 0, w = 90, mark?: string, dash = false, cover?: [number, number, number][]): void {
    const g = new THREE.Group();
    const mat = (o: number, f: number) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: o, depthWrite: false, polygonOffset: true, polygonOffsetFactor: f, side: THREE.DoubleSide });
    if (shape === 'cone') {
      const arc = (w * Math.PI) / 180;
      const edge = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 32, 1, -arc / 2, arc).rotateX(-Math.PI / 2), mat(0.85, -2));
      const base = new THREE.Mesh(new THREE.CircleGeometry(1, 32, -arc / 2, arc).rotateX(-Math.PI / 2), mat(0.14, -2));
      const fill = new THREE.Mesh(new THREE.CircleGeometry(1, 32, -arc / 2, arc).rotateX(-Math.PI / 2), mat(0.34, -3));
      fill.scale.setScalar(0.01);
      g.add(edge, base, fill);
      g.scale.setScalar(r);
      g.rotation.y = yaw - Math.PI / 2;
    } else if (shape === 'lane') {
      const base = new THREE.Mesh(LANE_GEO, mat(0.16, -2));
      const fill = new THREE.Mesh(LANE_GEO, mat(0.36, -3));
      fill.scale.set(1, 1, 0.01);
      g.add(base, fill);
      g.scale.set(w, 1, r);
      g.rotation.y = yaw;
    } else if (shape === 'ring') {
      // Everything but the middle: the outer edge, the ground that isn't safe, and the middle's own edge in green
      const edge = new THREE.Mesh(HAZARD_RING, mat(0.85, -2));
      const band = new THREE.Mesh(new THREE.RingGeometry(w / r, 1, 48).rotateX(-Math.PI / 2), mat(0.12, -3));
      const safe = new THREE.Mesh(HAZARD_RING, new THREE.MeshBasicMaterial({ color: '#7af08c', transparent: true, opacity: 0.9, depthWrite: false }));
      safe.scale.setScalar(w / r);
      g.add(edge, band, safe);
      g.scale.setScalar(r);
    } else if (shape === 'breath') {
      // The whole floor, and a strip of green behind each thing there is to get behind
      const edge = new THREE.Mesh(HAZARD_RING, mat(0.85, -2)), fill = new THREE.Mesh(HAZARD_DISC, mat(0.12, -3));
      g.add(edge, fill);
      for (const [cx, cz, cr] of cover ?? []) {
        const a = Math.atan2(cx - at.x, cz - at.z), lane = new THREE.Mesh(LANE_GEO, new THREE.MeshBasicMaterial({ color: '#7af08c', transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }));
        lane.position.set((cx + Math.sin(a) * cr - at.x) / r, 0.06, (cz + Math.cos(a) * cr - at.z) / r);
        lane.rotation.y = a; lane.scale.set((cr * 2) / r, 1, 6 / r);
        g.add(lane);
      }
      g.scale.setScalar(r);
    } else {
      const ring = new THREE.Mesh(HAZARD_RING, mat(0.85, -2));
      const fill = new THREE.Mesh(HAZARD_DISC, mat(shape === 'stack' ? 0.22 : 0.32, -3));
      fill.scale.setScalar(0.01);
      g.add(ring, fill);
      if (shape === 'stack') { const inner = new THREE.Mesh(HAZARD_RING, mat(0.85, -2)); inner.scale.setScalar(0.55); g.add(inner); }
      g.scale.setScalar(r);
    }
    g.position.set(at.x, at.y + 0.07, at.z);
    g.renderOrder = 3;
    this.host.scene.add(g);
    this.run!.hazards.push({ at: at.clone(), r, t: 0, windup, dmg, from, mesh: g, shape, yaw, w, mark, dash, cover });
  }

  /** Is p inside hazard h? */
  private inside(h: Hazard, p: THREE.Vector3, pad = 0): boolean {
    if (Math.abs(p.y - h.at.y) > 2.5) return false;
    const dx = p.x - h.at.x, dz = p.z - h.at.z, d = Math.hypot(dx, dz);
    if (h.shape === 'cone') {
      if (d > h.r + pad) return false;
      if (d < 0.8) return true;
      let a = Math.atan2(dx, dz) - (h.yaw ?? 0);
      a = Math.atan2(Math.sin(a), Math.cos(a));
      return Math.abs(a) < (((h.w ?? 90) * Math.PI) / 180) / 2 + pad * 0.15;
    }
    if (h.shape === 'lane') {
      const fx = Math.sin(h.yaw ?? 0), fz = Math.cos(h.yaw ?? 0);
      const t = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx);
      return t > -0.6 && t < h.r + 0.6 && side < (h.w ?? 2) / 2 + 0.3 + pad;
    }
    if (h.shape === 'ring') return d < h.r + pad && d > (h.w ?? 4) - pad;
    if (h.shape === 'breath') return d < h.r && !(h.cover ?? []).some(([cx, cz, cr]) => {
      // Behind it: further off than it is, and the line from the fire to you passes through it
      const ox = cx - h.at.x, oz = cz - h.at.z, far = Math.hypot(ox, oz) || 1, along = (dx * ox + dz * oz) / far;
      return along > far && Math.abs(dx * oz - dz * ox) / far < cr * (along / far) - pad * 0.4;
    });
    return d < h.r + pad;
  }

  private resetBoss(b: LiveBoss): void {
    const r = this.run!;
    b.engaged = false;
    b.calls = 0;
    b.turned = false;
    this.endTrial(b);
    b.trial = 0;
    b.enemy.hold = 0;
    // (a boss's own calls only: a room's creatures stay till the room is done with them, or it would wait on them for ever)
    for (const a of this.bossAdds()) this.host.removeEnemy(a);
    r.adds = r.adds.filter((a) => !this.bossAdd(a));
    for (const h of r.hazards) this.host.scene.remove(h.mesh);
    r.hazards = [];
  }

  private bossDown(b: LiveBoss): void {
    const r = this.run!;
    b.done = true;
    this.endTrial(b);
    this.host.say(b.plan.fall[0], b.plan.fall[1]);
    // What it called in goes back into the walls
    for (const a of this.bossAdds()) { if (a.alive) this.host.particles.burst(a.pos.clone().setY(a.pos.y + 0.4), '#c8b090', 8); this.host.removeEnemy(a); }
    r.adds = r.adds.filter((a) => !this.bossAdd(a));
    for (const h of r.hazards) this.host.scene.remove(h.mesh);
    r.hazards = [];
    const last = r.bosses.every((x) => x.done);
    const items: string[] = [];
    // A raid pays by the week: a piece you haven't got, and its scales, the first time each boss goes down in one
    const R = r.def.raid, bi = r.bosses.indexOf(b);
    if (R) {
      const w = readRaidWeek(this.host.flag(raidFlag(r.def.id))), k = r.vet ? 'vet' : 'normal';
      if (w[k] >> bi & 1) this.host.system(`${b.enemy.name} has paid you this week${r.vet ? ' on veteran' : ''}. There’ll be more on Monday.`);
      else {
        const fresh = b.plan.drops.filter((id) => !this.host.count(id)), pool = fresh.length ? fresh : b.plan.drops;
        items.push(pool[Math.floor(Math.random() * pool.length)], ...Array<string>((last ? SCALES.last : SCALES.boss) * (r.vet ? SCALES.vet : 1)).fill(R.scale));
        this.host.setFlag(raidFlag(r.def.id), { ...w, [k]: w[k] | 1 << bi });
      }
      if (last && r.def.ending) { const E = r.def.ending; r.last = { t: this.clock + 8, text: E.by[String(this.host.flag(E.flag) ?? '')] ?? E.other }; }
      if (!last) this.offer(bi);
    } else if (Math.random() < b.plan.chance + (r.vet ? VETERAN.dropChance : 0) || last) items.push(b.plan.drops[Math.floor(Math.random() * b.plan.drops.length)]);
    // Its trophy (data/trophies.ts): the last boss's helm, on veteran; always the first time, half the time after
    const helm = last && r.vet ? trophyHelmOf(r.def.id) : null;
    if (helm && (!Number(this.host.flag('gdVetClears:' + r.def.id) ?? 0) || Math.random() < 0.5)) items.push(helm);
    this.host.reward(0, 0, items, `${b.enemy.name} · ${r.def.name}`);
    for (const id of items) { const d = ITEMS[id]; if (d?.stats) this.host.system(`${d.name}: ${d.stats}`); }
    // A run with a finish (a heist's getaway) isn't over at its last boss: it's over when you're out
    const out = last && !!r.def.finish && !r.rooms?.isDone(r.def.finish);
    this.host.banner(b.enemy.name, out ? 'Defeated · now get out' : last ? 'Defeated · the way to the chest is open' : 'Defeated');
    if (last && !out) this.complete();
  }

  private complete(): void {
    const r = this.run!;
    r.done = true;
    const k = 'gdClears:' + r.def.id, n = Number(this.host.flag(k) ?? 0) + 1;
    this.host.setFlag(k, n);
    this.host.cleared?.();
    if (n === 1 && r.def.firstClear?.length) this.host.reward(0, 0, r.def.firstClear, `${r.def.name}: cleared for the first time`);
    if (r.vet) {
      const vk = 'gdVetClears:' + r.def.id, vn = Number(this.host.flag(vk) ?? 0) + 1;
      this.host.setFlag(vk, vn);
      if (vn === 1) this.host.reward(0, 0, ['cape_laurel', ...(r.def.firstVet ?? [])], `${r.def.name}: cleared on veteran`);
    }
    if (r.cor) {
      const ck = 'gdCorClears:' + r.def.id, cn = Number(this.host.flag(ck) ?? 0) + 1;
      this.host.setFlag(ck, cn);
      if (!this.host.flag('gdCorAny')) { this.host.setFlag('gdCorAny', 1); this.host.reward(0, 0, ['cape_unlit'], `${r.def.name}: your first corrupted run cleared`); }
    }
    // Through a heist's quiet way with no alarm (its feat comes with the rewards, docs/HEIST.md)
    if (r.quiet?.state === 3) { const qk = 'gdQuiet:' + r.def.id; this.host.setFlag(qk, Number(this.host.flag(qk) ?? 0) + 1); }
    // A heist's prize: each member comes out with it, till they've settled what to do with it
    const prize = r.def.heist?.prize;
    if (prize && !this.host.flag(prize.settled) && !this.host.count(prize.item)) { this.host.reward(0, 0, [prize.item], `${r.def.name}: what was in the vault`); this.host.system('You carried the chart out of the vault, and the stone with it. Nanne Corsini is waiting at the loft above the tanyard.'); }
    this.host.standing(r.site.region, 100);
    this.host.sfx('levelUp', 0.8);
    // The day's first random dungeon: the Lamp Company's bonus, and a key
    if (r.random && this.host.flag('rndDay') !== utcDay()) {
      this.host.setFlag('rndDay', utcDay());
      const B = RANDOM_BONUS;
      this.host.reward(Math.round(killXp(r.def.level) * B.kills * rewardScale(this.host.level(), r.def.level)), Math.round(B.marks * marksScale(this.host.level(), r.def.level)), Array(B.keys).fill(LAMP_KEY), 'The day\'s random dungeon, for the Lamp Company');
      this.host.banner('Random dungeon', 'The day\'s bonus is yours');
    }
    // Today's pledge, if this is it: back to the Company for the keys
    const pl = this.host.flag('pledge') as PledgeState | undefined;
    if (pl && pl.day === utcDay() && pl.id === r.def.id && !pl.done) {
      this.host.setFlag('pledge', { ...pl, done: true, vet: r.vet });
      this.host.system(`Today's pledge is done${r.vet ? ' on veteran' : ''}. Go back to the Lamp Company (Thomasina Penhale at Ansbury's south gate, or Xisca Mir by the Callis post) for your keys.`);
    }
    this.host.system(`${r.def.name} cleared${n > 1 ? ` (${n} times now)` : ' for the first time'}. ${r.def.heist && r.act.away ? (r.setup > 0 && r.setup & 16 ? 'The chest is by the water gate, and the barge is waiting under the arch.' : 'The chest is by the water gate, and the arch steps go up to the bridge.') : r.def.wayUp ? 'The chest by the far wall is yours, and there’s an air shaft beside it that comes out near the door.' : 'The chest by the far wall is yours, and the ladder is back where you came in.'}`);
    this.host.persist();
    this.host.refresh();
  }

  // ---------------------------------------------------------------- Hazards
  private addHazard(at: THREE.Vector3, r: number, windup: number, dmg: number, from: Enemy, color: string): void {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(HAZARD_RING, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    const fill = new THREE.Mesh(HAZARD_DISC, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.32, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
    fill.scale.setScalar(0.01);
    g.add(ring, fill);
    g.scale.setScalar(r);
    g.position.set(at.x, at.y + 0.07, at.z);
    g.renderOrder = 3;
    this.host.scene.add(g);
    this.run!.hazards.push({ at, r, t: 0, windup, dmg, from, mesh: g, shape: 'disc' });
  }

  private tickHazards(dt: number): void {
    const r = this.run!;
    r.hazards = r.hazards.filter((h) => {
      h.t += dt;
      const k = Math.min(1, h.t / h.windup);
      const fill = (h.shape === 'cone' ? h.mesh.children[2] : h.mesh.children[1]) as THREE.Mesh;
      if (h.shape === 'lane') fill.scale.set(1, 1, Math.max(0.01, k)); else fill.scale.setScalar(Math.max(0.01, k));
      // A shared circle follows its mark until just before it lands
      if (h.shape === 'stack' && h.mark && h.windup - h.t > 0.5) {
        const m = this.members().find((x) => x.k === h.mark && x.up);
        if (m) { h.at.copy(m.pos); h.mesh.position.set(m.pos.x, m.pos.y + 0.07, m.pos.z); }
      }
      if (h.t < h.windup) return true;
      this.host.scene.remove(h.mesh);
      const col = ((h.mesh.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).color.getStyle();
      this.host.particles.burst(h.at.clone().setY(h.at.y + 0.3), col, h.shape === 'disc' && h.r > 5 ? 50 : 18);
      if (h.dash) this.dash(h);
      const caught = this.members().filter((m) => m.up && this.inside(h, m.pos));
      // Shared: split between everyone in it (alone, half again as much); a cone's braced victim takes half
      const each = h.shape === 'stack' ? (h.dmg * 1.5) / Math.max(1, caught.length) * (caught.length > 1 ? 0.8 : 1) : h.dmg;
      if (h.shape === 'stack') this.host.system(caught.length > 1 ? `Shared between ${caught.length}.` : 'Nobody shared it.');
      for (const m of caught) {
        const d = Math.round(h.shape === 'cone' && m.k === h.mark ? each * 0.5 : each);
        if (m.k === 'me') { if (!this.host.invulnerable()) this.hurtMe(d, h.from); }
        else if (m.ally) this.hurtAlly(m.ally, d);
      }
      return false;
    });
    // Charges in flight
    for (const c of this.dashes) {
      c.t += dt;
      const k = Math.min(1, c.t / c.secs);
      c.e.pos.lerpVectors(c.from, c.to, k * (2 - k));
      c.e.hold = Math.max(c.e.hold, 0.05);
      if (k >= 1) c.done = true;
    }
    this.dashes = this.dashes.filter((c) => !c.done);
  }
  private dashes: { e: Enemy; from: THREE.Vector3; to: THREE.Vector3; t: number; secs: number; done?: boolean }[] = [];

  /** A charge: the boss runs down its lane. */
  private dash(h: Hazard): void {
    const e = h.from;
    if (!e.alive) return;
    const to = h.at.clone().add(new THREE.Vector3(Math.sin(h.yaw ?? 0) * h.r, 0, Math.cos(h.yaw ?? 0) * h.r));
    this.dashes.push({ e, from: e.pos.clone(), to, t: 0, secs: 0.35 + h.r * 0.02 });
    this.host.sound('growl', e.pos);
    for (let i = 0; i < 6; i++) this.host.particles.dust(h.at.clone().lerp(to, i / 5), 6);
  }

  /** The hazard a henchman is standing in, if any: they step out of what they can see coming. */
  private inHazard(p: THREE.Vector3): Hazard | null {
    for (const h of this.run!.hazards) if (h.shape !== 'stack' && this.inside(h, p, 0.6)) return h;
    return null;
  }
  /** Where to go to be safe from a ring (in close) or a breath (behind the nearest rock), for the i-th of them. */
  safeFrom(h: { at: THREE.Vector3; shape?: string; cover?: [number, number, number][] }, p: THREE.Vector3, i: number): THREE.Vector3 {
    if (h.shape !== 'breath' || !h.cover?.length) return h.at;
    const [cx, cz, cr] = [...h.cover].sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.z) - Math.hypot(b[0] - p.x, b[1] - p.z))[0];
    const ox = cx - h.at.x, oz = cz - h.at.z, d = Math.hypot(ox, oz) || 1, out = cr + 1.5 + Math.floor(i / 3) * 0.9, side = ((i % 3) - 1) * 0.9;
    return new THREE.Vector3(cx + (ox / d) * out - (oz / d) * side, p.y, cz + (oz / d) * out + (ox / d) * side);
  }
  /** The hazards on the floor, for the dungeon bot. */
  get marked(): readonly Hazard[] { return this.run?.hazards ?? []; }
  /** A shared circle to get into, if one is coming down. */
  private stackNear(p: THREE.Vector3): Hazard | null {
    for (const h of this.run!.hazards) if (h.shape === 'stack' && h.windup - h.t < 2.4 && Math.hypot(p.x - h.at.x, p.z - h.at.z) < 18) return h;
    return null;
  }

  // ---------------------------------------------------------------- Henchmen
  /** One henchman's turn; returns how fast they moved (for the walk). */
  private allyAct(a: Ally, i: number, dt: number, engaged: Enemy[]): number {
    if (a.down) { a.downFor += dt; return 0; }
    const r = this.run!, P = this.host.player();
    a.cd -= dt; a.mend -= dt; a.skill -= dt;
    // Out of a circle before anything else
    const hz = this.inHazard(a.pos);
    // (in close from a ring, behind the rock from a breath, and there they stay till it's over)
    if (hz && (hz.shape === 'ring' || hz.shape === 'breath')) {
      const s = this.safeFrom(hz, a.pos, i);
      if (a.stepToward(s.x, s.z, 7.2, dt)) return 7.2;
      // (a rock in the way: round it, by the side they're on)
      const dx = s.x - a.pos.x, dz = s.z - a.pos.z, sd = i % 2 ? 1 : -1;
      return a.stepToward(a.pos.x - dz * sd, a.pos.z + dx * sd, 7.2, dt) ? 7.2 : 0;
    }
    if (!hz && r.hazards.some((h) => h.shape === 'ring' || h.shape === 'breath')) return 0;
    if (hz) {
      // Out the nearest way: sideways from a lane, round the side of a cone, straight out of a circle
      const away = new THREE.Vector3(a.pos.x - hz.at.x, 0, a.pos.z - hz.at.z);
      if (hz.shape === 'lane' || hz.shape === 'cone') {
        const fx = Math.sin(hz.yaw ?? 0), fz = Math.cos(hz.yaw ?? 0);
        const side = Math.sign(away.x * fz - away.z * fx) || (i % 2 ? 1 : -1);
        away.set(fz * side, 0, -fx * side);
        if (hz.shape === 'cone') away.addScaledVector(new THREE.Vector3(-fx, 0, -fz), 0.6);
      }
      if (away.lengthSq() < 0.01) away.set(Math.cos(i * 2.1), 0, Math.sin(i * 2.1));
      away.normalize().multiplyScalar(4);
      return a.stepToward(a.pos.x + away.x, a.pos.z + away.z, 6.5, dt) ? 6.5 : 0;
    }
    const post = this.postFor(a);
    if (post) {
      const go = post.via && Math.abs(a.pos.x - post.at.x) > 1.6 && Math.abs(a.pos.z - post.via.z) < 9 ? post.via : post.at;
      const d = Math.hypot(a.pos.x - go.x, a.pos.z - go.z);
      if (d > 0.7) {
        const moved = a.stepToward(go.x, go.z, 6.4, dt);
        a.stuck = moved ? 0 : a.stuck + dt;
        if (a.stuck > 2) { a.place(post.at.x, post.at.y, post.at.z); a.stuck = 0; }
        return moved ? 6.4 : 0;
      }
      // At it: they hit whatever comes near enough
      const f = this.nearest(a.pos, engaged.filter((e) => !e.warded));
      if (f && f.pos.distanceTo(a.pos) < 2.8 && a.cd <= 0) { a.face(f.pos.x, f.pos.z); a.cd = a.every; a.act = 'attack'; a.actTime = 0; this.allyHit(a, f, a.hit); }
      return 0;
    }
    const st = this.stackNear(a.pos);
    if (st && Math.hypot(a.pos.x - st.at.x, a.pos.z - st.at.z) > st.r * 0.6) return a.stepToward(st.at.x, st.at.z, 6.5, dt) ? 6.5 : 0;
    if (!engaged.length) {
      if (r.calm > 3) a.heal(a.max * 0.3 * dt);
      return this.follow(a, i, dt);
    }
    if (a.role === 'healer') return this.healer(a, i, dt, engaged);
    // (nothing marks a boss that has shut itself away: whatever came with it, till it opens)
    const open = engaged.filter((e) => !e.warded);
    if (!open.length) return this.follow(a, i, dt);
    engaged = open;
    // Tank: the boss, or whatever is on someone else; damage: what you're hitting, or what the tank holds
    const tank = r.allies.find((x) => x.role === 'tank' && !x.down);
    const onOther = (e: Enemy) => this.victim(e).k !== 'a' + a.bubble;
    // In a raid there are two to hold: one has the boss, the other takes whatever else comes (and the boss, if the first goes down)
    const playerHolds = (r.role === 'tank' && !this.host.dead()) || r.others.some((o) => o.role === 'tank');
    const second = !!r.def.raid && a.role === 'tank' && (playerHolds || (!!tank && tank !== a));
    const held = (e: Enemy) => { const v = this.victim(e); return v.ally ? v.ally !== a && v.ally.role === 'tank' : v.k === 'me' ? r.role === 'tank' : r.others.some((o) => 'r' + o.id === v.k && o.role === 'tank'); };
    let t: Enemy | undefined;
    if (a.role === 'tank') {
      t = (second ? engaged.filter((e) => !e.isBoss).sort((x, y) => Number(onOther(y)) - Number(onOther(x)) || x.pos.distanceTo(a.pos) - y.pos.distanceTo(a.pos))[0] : undefined) ?? engaged.find((e) => e.isBoss) ?? engaged.filter(onOther).sort((x, y) => x.pos.distanceTo(P) - y.pos.distanceTo(P))[0] ?? this.nearest(a.pos, engaged);
      if (a.skill <= 0) {
        const near = engaged.filter((e) => e.pos.distanceTo(a.pos) < 9 && onOther(e) && !(r.def.raid && held(e)));
        if (near.length) {
          a.skill = 7;
          for (const e of near) { const tm = r.threat.get(e); const top = tm ? Math.max(0, ...tm.values()) : 0; this.addThreat(e, 'a' + a.bubble, top * 1.5 + 30 - (tm?.get('a' + a.bubble) ?? 0)); }
          this.host.particles.burst(a.pos.clone().setY(a.pos.y + 1), '#7fb0e0', 16);
          a.act = 'cleave'; a.actTime = 0;
          if (a.quiet > 5) this.bark(a, a.def.barks.pull);
        }
      }
    } else {
      const mine = this.host.target();
      t = (mine && engaged.includes(mine) ? mine : undefined) ?? (tank ? engaged.filter((e) => this.victim(e).k === 'a' + tank.bubble)[0] : undefined) ?? this.nearest(a.pos, engaged);
    }
    if (!t) return this.follow(a, i, dt);
    // Into reach (damage dealers to the side, not on top of the tank), then hit
    const reach = (t.def.elite ? 2.9 : 2.3) + (t.isBoss ? 0.8 : 0) + (t.def.girth ?? 0);
    const side = a.role === 'tank' ? 0 : (i % 2 ? 1 : -1) * (1.3 + (r.allies.length > 4 ? Math.floor(i / 2) * 0.7 : 0));
    const to = new THREE.Vector3(a.pos.x - t.pos.x, 0, a.pos.z - t.pos.z);
    const d = to.length();
    // Step in to well inside reach, then hold until the foe is well out of it again
    if (a.inReach && d > reach + 0.9) a.inReach = false;
    if (!a.inReach && d < reach - 0.3) a.inReach = true;
    if (!a.inReach) {
      to.normalize();
      const gx = t.pos.x + to.x * (reach - 1.0) - to.z * side, gz = t.pos.z + to.z * (reach - 1.0) + to.x * side;
      const moved = a.stepToward(gx, gz, 5.6, dt);
      a.stuck = moved ? 0 : a.stuck + dt;
      if (a.stuck > 2.5) this.catchUp(a, t.pos);
      return moved ? 5.6 : 0;
    }
    a.face(t.pos.x, t.pos.z);
    if (a.cd <= 0) {
      a.cd = a.every * (0.9 + Math.random() * 0.2);
      a.act = 'attack'; a.actTime = 0;
      this.allyHit(a, t, a.hit * (0.9 + Math.random() * 0.2));
    }
    return 0;
  }

  private healer(a: Ally, i: number, dt: number, engaged: Enemy[]): number {
    const r = this.run!, P = this.host.player();
    const L = a.level;
    const hurt: { frac: number; pos: THREE.Vector3; heal: (n: number) => number }[] = [];
    if (!this.host.dead()) { const v = this.host.hp(); hurt.push({ frac: v.hp / v.max, pos: P, heal: (n) => { const h = Math.min(v.max - v.hp, Math.round(n)); this.host.healPlayer(h); return h; } }); }
    for (const o of r.allies) if (!o.down) hurt.push({ frac: o.hp / o.max, pos: o.pos, heal: (n) => o.heal(n) });
    const inReach = hurt.filter((h) => h.pos.distanceTo(a.pos) < 16);
    // A round for everyone when two or more are hurt, otherwise the worst first
    const low = inReach.filter((h) => h.frac < 0.65);
    if (a.skill <= 0 && low.length >= 2) {
      a.skill = 14; a.act = 'heal'; a.actTime = 0;
      for (const h of inReach) { const got = h.heal(a.mendBy); if (got > 0) { this.host.float(h.pos, 2.2, `+${got}`, 'heal'); this.host.particles.heal(h.pos); } }
      this.healThreat(a, engaged, 30);
      this.host.sfx('heal', 0.4);
    } else if (a.mend <= 0) {
      const worst = inReach.sort((x, y) => x.frac - y.frac)[0];
      if (worst && worst.frac < 0.78) {
        a.mend = 2.3; a.act = 'heal'; a.actTime = 0;
        a.face(worst.pos.x, worst.pos.z);
        const got = worst.heal(a.mendBy);
        if (got > 0) { this.host.float(worst.pos, 2.2, `+${got}`, 'heal'); this.host.particles.heal(worst.pos); }
        this.healThreat(a, engaged, got * 0.3);
        if (a.quiet > 9 && Math.random() < 0.4) this.bark(a, a.def.barks.mend ?? []);
      }
    }
    // Keep back from the fight, behind whoever's holding it; a bolt when there's nothing to mend
    const tank = r.allies.find((x) => x.role === 'tank' && !x.down);
    const front = tank ? tank.pos : P;
    const foe = this.nearest(front, engaged);
    let gx = front.x, gz = front.z;
    if (foe) { const dx = front.x - foe.pos.x, dz = front.z - foe.pos.z, d = Math.hypot(dx, dz) || 1; gx += (dx / d) * 6 + (i % 2 ? 1.5 : -1.5); gz += (dz / d) * 6; }
    // Ease toward the new spot rather than jumping to it when the nearest foe changes
    if (!a.goal || Math.hypot(a.goal.x - gx, a.goal.y - gz) > 20) a.goal = new THREE.Vector2(gx, gz);
    else a.goal.lerp(new THREE.Vector2(gx, gz), Math.min(1, dt * 1.5));
    gx = a.goal.x; gz = a.goal.y;
    const dist = Math.hypot(a.pos.x - gx, a.pos.z - gz);
    if (foe && a.cd <= 0 && a.mend > 0.4 && foe.pos.distanceTo(a.pos) < 14) {
      a.cd = a.every;
      this.allyHit(a, foe, a.hit);
      this.host.particles.sparks(foe.pos.clone().setY(foe.pos.y + 0.8), 6, '#e8ffd0');
    }
    if (dist > (a.inReach ? 3 : 1.2)) {
      a.inReach = false;
      const moved = a.stepToward(gx, gz, 5.2, dt);
      a.stuck = moved ? 0 : a.stuck + dt;
      if (a.stuck > 3) this.catchUp(a, front);
      return moved ? 5.2 : 0;
    }
    a.inReach = true;
    if (foe) a.face(foe.pos.x, foe.pos.z);
    return 0;
  }

  private healThreat(a: Ally, engaged: Enemy[], n: number): void { for (const e of engaged) if (this.run!.threat.get(e)?.size) this.addThreat(e, 'a' + a.bubble, n); }

  private allyHit(a: Ally, e: Enemy, raw: number): void {
    if (e.warded) return;
    const dmg = Math.max(1, Math.round(raw * this.blows));
    e.takeDamage(dmg, a.pos, this.clock);
    this.host.float(e.pos, e.model.plateHeight + 0.2, String(dmg), 'tick');
    this.host.particles.sparks(e.pos.clone().setY(e.pos.y + 0.7), 4, '#ffb060');
    this.addThreat(e, 'a' + a.bubble, dmg * (a.role === 'tank' ? 2.5 : 1));
    if (e.justDied) this.host.killed(e);
  }

  private nearest(p: THREE.Vector3, list: Enemy[]): Enemy | undefined {
    let best: Enemy | undefined, bd = Infinity;
    for (const e of list) { const d = e.pos.distanceTo(p); if (d < bd) { bd = d; best = e; } }
    return best;
  }

  /** Follow the player's footsteps, each a few steps further back. */
  private follow(a: Ally, i: number, dt: number): number {
    const r = this.run!, P = this.host.player();
    const back = r.allies.length > 4 ? 2 + Math.floor(i * 1.4) : 3 + i * 2;
    const goal = r.trail.length > back ? r.trail[r.trail.length - 1 - back] : P;
    const d = Math.hypot(a.pos.x - goal.x, a.pos.z - goal.z);
    if (a.pos.distanceTo(P) > 30) { this.catchUp(a, P); return 0; }
    // Settle at the footstep, and set off again only once it's a couple of strides away
    if (d < 1.2 || (a.inReach && d < 2.4)) { a.stuck = 0; a.inReach = true; return 0; }
    a.inReach = false;
    // Head for the next footstep after the nearest one, so corners are walked round, not cut
    let k = r.trail.length - 1 - back, best = Infinity;
    for (let j = 0; j < r.trail.length - back; j++) { const dd = r.trail[j].distanceTo(a.pos); if (dd < best) { best = dd; k = j; } }
    const step = r.trail[Math.min(r.trail.length - 1 - back, k + 1)] ?? goal;
    const speed = d > 6 ? 6.4 : 4.4;
    const moved = a.stepToward(step.x, step.z, speed, dt);
    a.stuck = moved ? 0 : a.stuck + dt;
    if (a.stuck > 2.5) this.catchUp(a, goal);
    return moved ? speed : 0;
  }

  /** Lost behind: they turn up at the nearest footstep to the player (never in sight of a wall's inside). */
  private catchUp(a: Ally, near: THREE.Vector3): void {
    const r = this.run!;
    const spot = r.trail.length > 2 ? r.trail[Math.max(0, r.trail.length - 3)] : near;
    a.place(spot.x, spot.y, spot.z);
    a.stuck = 0;
  }

  /** Who's down, getting up, and a wipe. */
  private downs(dt: number, fighting: boolean): void {
    const r = this.run!;
    const healer = r.allies.find((a) => a.role === 'healer' && !a.down);
    // A healer gets a downed henchman up, after a moment
    for (const a of r.allies) {
      if (!a.down) continue;
      if ((healer && a.downFor > 6) || (!fighting && r.calm > 3)) {
        a.getUp(fighting ? 0.4 : 0.5);
        this.host.say(a.name, a.def.barks.up, a.bubble);
        if (healer) this.host.particles.heal(a.pos);
      }
    }
    if (this.host.dead()) {
      if (r.raiseIn < 0) r.raiseIn = healer ? 5 : -1;
      else {
        r.raiseIn -= dt;
        if (r.raiseIn <= 0 && healer) {
          r.raiseIn = -1;
          this.host.raise(0.4);
          this.host.say(healer.name, 'Up you get. Slowly.', healer.bubble);
          this.host.particles.heal(this.host.player());
        }
      }
    } else r.raiseIn = -1;
  }

  /** Will a henchman get you up where you fell? (Then the game doesn't send you back to the start.) */
  get raising(): boolean { return !!this.run && this.run.allies.some((a) => a.role === 'healer' && !a.down); }

  /** Where you come round after going down with nobody to get you up: the start of the dungeon. */
  respawnAt(): [number, number, number] | null {
    const r = this.run;
    if (!r?.act.arrive) return null;
    // A wipe: everyone back to the start, and the fight that killed you resets
    for (const b of r.bosses) if (!b.done) this.resetBoss(b);
    for (const e of [...r.mobs]) if (e.alive && e.state !== 'idle') e.state = 'return';
    r.threat.clear();
    const [x, y, z] = r.arrive;
    r.allies.forEach((a, i) => { a.getUp(0.6); a.place(...this.lineUp(i, x, y, z)); });
    r.posts.clear();
    r.trail = [];
    return r.arrive;
  }

  // ---------------------------------------------------------------- In the world
  /** The door in (outside), the ladder out and the chest (inside): things to press E on. */
  candidates(P: THREE.Vector3, openFinder: (id: string) => void): { label: string; pos: THREE.Vector3; use: () => void }[] {
    const out: { label: string; pos: THREE.Vector3; use: () => void }[] = [];
    for (const d of DUNGEONS) {
      if (d.doorFlag && !this.host.flag(d.doorFlag)) continue;
      if (Math.hypot(P.x - d.door[0], P.z - d.door[2]) < 2.6 && Math.abs(P.y - d.door[1]) < 2.5) {
        out.push({ label: `${d.name} (${d.raid ? 'raid' : 'group dungeon'}): open the Group Finder`, pos: new THREE.Vector3(d.door[0], d.door[1] + 1.2, d.door[2]), use: () => openFinder(d.id) });
      }
    }
    const r = this.run;
    if (r && r.spawned) {
      const ex = r.act.exit!;
      if (Math.hypot(P.x - ex[0], P.z - ex[2]) < 2.6 && Math.abs(P.y - ex[1]) < 2.5) out.push({ label: (r.def.id === 'gd-temple' ? 'Go back out to the pit' : 'Climb the ladder back up') + (r.done ? '' : ' (leave the dungeon)'), pos: new THREE.Vector3(ex[0], ex[1] + 1.2, ex[2]), use: () => this.leave() });
      const c = r.act.chest!;
      if (r.done && !r.chest && Math.hypot(P.x - c[0], P.z - c[2]) < 2.6 && Math.abs(P.y - c[1]) < 2.5) out.push({ label: 'Open the chest', pos: new THREE.Vector3(c[0], c[1] + 0.5, c[2]), use: () => this.openChest() });
      if (r.rooms) out.push(...r.rooms.candidates(P));
      for (const o of r.offers) if (Math.hypot(P.x - o.at.x, P.z - o.at.z) < 1.5 && Math.abs(P.y - o.at.y) < 2) out.push({ label: BOONS[o.id].label, pos: o.at.clone().setY(o.at.y + 1.3), use: () => this.take(o) });
      const up = r.def.wayUp, sh = r.act.away;
      if (up && sh && r.done && Math.hypot(P.x - sh[0], P.z - sh[2]) < 3 && Math.abs(P.y - sh[1]) < 3) out.push({ label: up, pos: new THREE.Vector3(sh[0], sh[1] + 1.2, sh[2]), use: () => this.leave() });
      // A heist's way out at the end: up onto the bridge, or the barge if it's waiting
      const aw = r.act.away, H = r.def.heist;
      if (aw && H && r.done && Math.hypot(P.x - aw[0], P.z - aw[2]) < 3 && Math.abs(P.y - aw[1]) < 3) {
        const boat = r.setup > 0 && !!(r.setup & 16);
        out.push({ label: boat ? H.away.boatLabel : H.away.label + ' (leave the dungeon)', pos: new THREE.Vector3(aw[0], aw[1] + 1.2, aw[2]), use: () => this.leaveAway(boat) });
      }
    }
    return out;
  }

  /** Out of a heist by the way it ends: the bridge, or the barge. */
  leaveAway(boat: boolean): void {
    const r = this.run, A = r?.def.heist?.away;
    if (!r || !A) return;
    const o = boat ? A.boatOut : A.out;
    this.host.travel([o[0], o[1], o[2]], o[3], r.def.name, boat ? 'Down the river' : 'Up onto the bridge');
    this.host.say('', boat ? A.boatSaid : A.said);
    this.end();
  }

  private openChest(): void {
    const r = this.run!;
    r.chest = true;
    const c = r.def.chest;
    const today = new Date().toDateString();
    const daily = this.host.flag('gdDaily') !== today;
    if (daily) this.host.setFlag('gdDaily', today);
    const k = rewardScale(this.host.level(), r.def.level);
    const vx = (r.vet ? VETERAN.chestXp : 1) * (r.cor ? CORRUPTED.chestXp : 1), vm = (r.vet ? VETERAN.chestMarks : 1) * (r.cor ? CORRUPTED.chestMarks : 1);
    const shards = r.cor ? CORRUPTED.chestShards : r.vet ? 1 : 0;
    this.host.reward(Math.round(c.xp * k * (daily ? 1.5 : 1) * vx), Math.round((c.marks + (daily ? 60 : 0)) * marksScale(this.host.level(), r.def.level) * vm), [...(r.vet ? [...c.items, ...c.items] : c.items), ...Array<string>(shards).fill(CORRUPT_SHARD)], daily ? `${r.def.name}: the chest, and the day's first dungeon` : `${r.def.name}: the chest`);
    this.host.sfx('open');
    this.host.persist();
  }

  // ---------------------------------------------------------------- The group frames and bubbles
  /** Henchmen as group rows (under yours), for the frames. */
  rows(): GroupRow[] {
    const r = this.run;
    if (!r) return [];
    return r.allies.map((a) => ({ id: a.bubble, name: a.name, hp: a.hp, max: a.max, level: a.level, leader: false, me: false, near: true, calling: ROLE_NAMES[a.role], hench: true }));
  }

  /** Where a henchman's speech bubble goes. */
  bubbleAt(id: number): THREE.Vector3 | null { return this.run?.allies.find((a) => a.bubble === id)?.pos ?? null; }

  /** Save the way back out, not a spot in a dungeon that won't be there when you load. */
  savePos(): [number, number, number] | null { return this.run ? [this.run.def.out[0], this.run.def.out[1], this.run.def.out[2]] : null; }

  get queueSecs(): number { return this.queued ? this.clock - this.queued.since : 0; }
  static readonly FILL_SECS = FILL_MS;
}

/** Henchmen by id. */
const HENCH: Record<string, (typeof HENCHMEN)[number]> = Object.fromEntries(HENCHMEN.map((h) => [h.id, h]));
