import * as THREE from 'three';
import { Ally } from '../entities/Ally';
import { Enemy, type EnemyContext } from '../entities/Enemy';
import type { Henchman } from '../data/dungeons';
import { ENEMIES } from '../data/gameplay';
import { BOARDERS, captainOf, type Hand, SHIPS_COMPANY } from '../data/shipCrew';
import { RAIDERS } from '../data/naval';
import type { BuiltShip } from '../data/shipParts';
import { B } from '../world/blocks';
import { deckAt, hullHalf } from '../world/ships';
import { lashedAt } from '../world/swell';
import { SEA } from '../world/terrain';
import type { VoxelWorld } from '../world/VoxelWorld';
import type { Ship } from './Sailing';

// BOARDING (owner's list of 2026-10-23: "crews, cargo runs, ship upgrades, boarding"). Beat a raider down till her hull
// or her rigging's in rags, bring her close alongside and throw the grapples. The two ships are hauled together, planks
// go across from rail to rail, and it's settled by hand, on both decks, with your crew beside you. When her captain's
// beaten she's yours: bring up her cargo, then send her in as a prize, sink her, or let her go.
//
// How there's a deck to fight on: the world's blocks know nothing of ships, so while two are lashed they lie square to
// the compass, their decks at whole blocks' heights, and a few hundred cells are laid over the sea that only footing and
// blows can feel (VoxelWorld.over). Everything that walks (you, your crew, a companion, a dog) walks there as on land.
//
// In a group: the one who threw the lines tells the realm (ShipState.b), and the others near lay the same decks and meet
// the same foes, each with a name of its own so blows and kills are shared (game/SharedMobs.ts).

export interface BoardingHost {
  scene: THREE.Scene; voxels: VoxelWorld;
  player(): { pos: THREE.Vector3; dead: boolean; level: number; hp: number; max: number; swimming: boolean };
  put(x: number, y: number, z: number, yaw: number): void;
  offHelm(): void; takeHelm(): void;
  addFoe(e: Enemy): void; dropFoe(e: Enemy): void;
  hit(e: Enemy, dmg: number): void;
  heal(n: number): void;
  hands(): Hand[];
  say(at: THREE.Vector3, h: number, text: string): void;
  system(t: string): void; banner(t: string, s: string): void; sfx(n: string, v?: number): void;
  /** She's beaten: what that's worth (Game.raiderSunk). */
  won(s: Ship, guest: boolean): void;
  /** Her cargo, brought up out of the hatch. */
  plunder(s: Ship): void;
  /** A prize crew's gone off with her: false if it can't be done. */
  prize(s: Ship): string | null;
  scuttle(s: Ship): void;
  /** Take a ship off the sea (a friend's raider, when their boarding's over). */
  drop(s: Ship): void;
}
/** What the realm passes on of a boarding, so the others in the group can stand on it. */
export interface BoardState { k: string; n: string; side: 1 | -1; flip: 0 | 1; h: number; c: number; x: number; z: number; y: number; w: 0 | 1 }
export interface BoardPrompt { label: string; sub?: string; pos: THREE.Vector3; d: number; act: () => void }

const HAUL = 2.6, LINE = new THREE.MeshLambertMaterial({ color: '#c8b080' }), IRON = new THREE.MeshLambertMaterial({ color: '#4a4c52' }), PLANK = ['#8a6a44', '#7a5a38', '#9a7a50'].map((c) => new THREE.MeshLambertMaterial({ color: c }));
const ease = (t: number) => t * t * (3 - 2 * t), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const turn = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
/** Decks' tops when lashed, as whole blocks, by model. */
const deckTop = (s: Ship) => Math.round(SEA - 0.14 + s.deck);
/** Where a hand stands while you sail, in her frame: along her, and out from the middle. */
const POSTS: Record<string, [number, number][]> = {
  smack: [[2.7, 0.75], [-0.3, -0.85], [3.1, -0.6]],
  clipper: [[5.6, 1.0], [2.4, -1.25], [-0.6, 1.3], [-3.4, -1.2]],
  galleon: [[4.6, 2.1], [1.4, -2.2], [-2.4, 2.2], [5.2, -1.5], [-3.2, -2.0]],
};

/** What's solid of her along her length: the cuddy or the castle aft (her frame), and where her open deck runs. */
function shape(s: Ship): { aft: number; fore: number; block: [number, number, number] | null } {
  const L = s.hull.len, castle = (s.hull as BuiltShip).design?.parts.stern === 'castle';
  if (s.hull.kind === 'smack') return castle ? { aft: -L / 2 + L * 0.28, fore: L * 0.42, block: null } : { aft: -L / 2 + 0.6, fore: L * 0.42, block: [-L / 2 + 0.9, -L / 2 + 3.1, 1.05] };
  if (s.hull.kind === 'clipper') return { aft: Math.max(-L / 2 + 4.1, castle ? -L / 2 + L * 0.28 : -99), fore: L * 0.43, block: null };
  return { aft: -L / 2 + 7.2, fore: L / 2 - 5, block: null };
}

export class Boarding {
  phase: 'none' | 'haul' | 'fight' | 'won' = 'none';
  mine: Ship | null = null;
  foe: Ship | null = null;
  guest = false;
  private t = 0;
  private side: 1 | -1 = 1;
  private flip: 0 | 1 = 0;
  private from = { a: V(), ay: 0, b: V(), by: 0 };
  private to = { a: V(), ay: 0, b: V(), by: 0 };
  private readonly rig = new THREE.Group();
  private over = new Map<number, number>();
  /** Open deck cells, theirs and yours, for where people stand. */
  private cells: { mine: THREE.Vector3[]; foe: THREE.Vector3[]; gap: THREE.Vector3[] } = { mine: [], foe: [], gap: [] };
  foes: Enemy[] = [];
  private waiting: { def: (typeof BOARDERS)[keyof typeof BOARDERS]; i: number; captain: boolean }[] = [];
  private count = 0;
  private waveT = 0;
  private looted = false;
  private marks = new Map<Enemy, { ally: Ally | null; till: number }>();
  /** The hands aboard: one body each, at their posts as you sail, and over the rail when it comes to it. */
  private mates: { hand: Hand; body: Ally; said: number }[] = [];
  private chatter = 20;

  constructor(private readonly host: BoardingHost) { host.scene.add(this.rig); }
  get left(): number { return this.foes.filter((e) => e.alive).length + this.waiting.length; }
  get active(): boolean { return this.phase !== 'none'; }
  get fighting(): boolean { return this.phase === 'haul' || this.phase === 'fight'; }

  // ------------------------------------------------------------------------------- could you?

  /** Is she ripe for it: near, slow enough, and too beaten to keep you off? Null if yes, or what's in the way. */
  static ripe(me: Ship, s: Ship, storm: number): string | null {
    if (!s.npc || s.sinking >= 0 || s.lash || s.spared) return 'far';
    const gap = Math.hypot(s.pos.x - me.pos.x, s.pos.z - me.pos.z) - (s.hull.beam + me.hull.beam) / 2;
    if (gap > 13) return 'far';
    if (s.hp > s.hull.hp * 0.5 && s.rig > 0.4) return 'strong';
    if (storm > 0.35) return 'storm';
    if (me.speed > 6) return 'fast';
    return null;
  }

  // ------------------------------------------------------------------------------- lines away

  begin(me: Ship, s: Ship): string | null {
    // Square to the compass, whichever way is the least turning; she lies on the side she's on, her bow the way it was nearest
    const ay = Math.round(me.yaw / (Math.PI / 2)) * (Math.PI / 2), dx = s.pos.x - me.pos.x, dz = s.pos.z - me.pos.z;
    const side: 1 | -1 = -dx * Math.cos(ay) + dz * Math.sin(ay) >= 0 ? 1 : -1, flip = Math.abs(turn(ay, s.yaw)) > Math.PI / 2 ? 1 : 0;
    const frac = s.hp / s.hull.hp, whole = SHIPS_COMPANY[s.npc!.kind.id] ?? SHIPS_COMPANY.brethren;
    // (the worse she's been knocked about, the fewer there are to meet you; and more of them if you've brought more with you)
    const c = Math.max(3, Math.round(whole.n * (0.5 + frac) + this.host.hands().length * 0.5));
    const x = Math.floor(me.pos.x), z = Math.floor(me.pos.z);
    return this.lay(me, s, { k: s.npc!.kind.id, n: s.npc!.name, side, flip, h: Math.round(frac * 100), c, x, z, y: ((Math.round(ay / (Math.PI / 2)) % 4) + 4) % 4, w: 0 }, false);
  }
  private st: BoardState | null = null;
  state(): BoardState | null { return this.active && !this.guest && this.st ? { ...this.st, w: this.phase === 'won' ? 1 : 0 } : null; }

  /** Another pair of ships' lee. */
  private lee(): void { const a = this.mine, b = this.foe; lashedAt.spot = a && b ? { x: (a.pos.x + b.pos.x) / 2, z: (a.pos.z + b.pos.z) / 2, r: a.hull.len } : null; }

  /** Lay two ships alongside each other as a state says, yours or a friend's. */
  lay(me: Ship, s: Ship, st: BoardState, guest: boolean): string | null {
    const ay = st.y * (Math.PI / 2), sx = Math.round(-Math.cos(ay)) * st.side, sz = Math.round(Math.sin(ay)) * st.side;
    // Her middle sits on a cell or between two, by how many blocks wide her deck is, so the cells lie along the planking
    const odd = (q: Ship) => q.hull.kind === 'smack', a = V(), b = V();
    const need = (me.hull.beam + s.hull.beam) / 2 + 0.3, half = odd(me) === odd(s) ? 0 : 0.5, D = Math.ceil(need - half) + half;
    const at = odd(me) ? 0.5 : 0;
    // (across is whichever of x and z the beam lies on; along is the other)
    if (sx) { a.set(st.x + at, SEA, st.z + 0.5); b.set(a.x + sx * D, SEA, a.z); } else { a.set(st.x + 0.5, SEA, st.z + at); b.set(a.x, SEA, a.z + sz * D); }
    const V2 = this.host.voxels, r = Math.max(me.hull.len, s.hull.len) * 0.5 + 1;
    for (let q = -r; q <= r; q += 2) for (const c of [a, b]) { const x = Math.floor(c.x + (sx ? 0 : q)), z = Math.floor(c.z + (sx ? q : 0)); if (V2.isLoaded(x, z) && V2.get(x, SEA - 1, z) !== B.Water) return 'There isn’t the sea room here. Draw her out from the land.'; }
    this.mine = me; this.foe = s; this.guest = guest; this.side = st.side; this.flip = st.flip; this.st = st; this.count = st.c; this.looted = false;
    this.from = { a: me.pos.clone(), ay: me.yaw, b: s.pos.clone(), by: s.yaw };
    this.to = { a, ay: me.yaw + turn(me.yaw, ay), b, by: s.yaw + turn(s.yaw, ay + st.flip * Math.PI) };
    me.setSails(0); s.setSails(0); me.speed = s.speed = 0;
    me.lash = { y: deckTop(me) - me.deck, k: 0 }; s.lash = { y: deckTop(s) - s.deck, k: 0 };
    this.t = 0; this.phase = 'haul';
    this.lines(); this.lee();
    this.host.sfx('swing', 1); this.host.sfx('hit', 0.7);
    const cap = captainOf(st.n);
    this.host.banner('Grapples away', `Alongside the ${st.n}`);
    if (cap) setTimeout(() => { if (this.foe === s) { this.host.say(s.pos.clone(), s.deck + 2.4, cap.cry); this.host.system(`${cap.name[0].toUpperCase() + cap.name.slice(1)}, across the water: "${cap.cry}"`); } }, 900);
    this.saySome('board', 1);
    return null;
  }

  /** The ropes between them, with an iron on the end of each. */
  private readonly ropes: { m: THREE.Mesh; iron: THREE.Mesh; u: number }[] = [];
  private lines(): void {
    this.clearRig();
    const n = this.mine!.hull.len > 12 ? 6 : 4;
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1, 0.06), LINE), iron = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.34), IRON);
      this.rig.add(m, iron); this.ropes.push({ m, iron, u: (i / (n - 1) - 0.5) * 0.62 });
    }
  }
  private placeLines(): void {
    const a = this.mine!, b = this.foe!, throwK = Math.min(1, this.t / 0.45), side = a.side(this.side).clone(), fa = a.fwd.clone(), up = V(0, 1, 0);
    for (const r of this.ropes) {
      const L = Math.min(a.hull.len, b.hull.len), from = V(a.pos.x + fa.x * r.u * L + side.x * a.hull.beam * 0.5, a.root.position.y + a.deck + 0.7, a.pos.z + fa.z * r.u * L + side.z * a.hull.beam * 0.5);
      const to = V(b.pos.x + fa.x * r.u * L - side.x * b.hull.beam * 0.46, b.root.position.y + b.deck + 0.65, b.pos.z + fa.z * r.u * L - side.z * b.hull.beam * 0.46);
      to.lerpVectors(from, to, throwK); to.y += Math.sin(throwK * Math.PI) * 2;
      const d = to.clone().sub(from), len = Math.max(0.05, d.length());
      r.m.position.copy(from).addScaledVector(d, 0.5); r.m.scale.y = len; r.m.quaternion.setFromUnitVectors(up, d.normalize()); r.iron.position.copy(to);
    }
  }
  private clearRig(): void {
    for (const c of [...this.rig.children]) { (c as THREE.Mesh).geometry.dispose(); this.rig.remove(c); }
    this.ropes.length = 0;
  }

  // ------------------------------------------------------------------------------- the decks underfoot

  private local(s: Ship, x: number, z: number): [number, number] { const dx = x - s.pos.x, dz = z - s.pos.z, c = Math.cos(s.yaw), n = Math.sin(s.yaw); return [dx * n + dz * c, -dx * c + dz * n]; }

  private decks(): void {
    const me = this.mine!, s = this.foe!, tops = [deckTop(me), deckTop(s)], key = this.host.voxels.overKey, over = this.over;
    over.clear(); this.cells = { mine: [], foe: [], gap: [] };
    const R = Math.ceil(Math.max(me.hull.len, s.hull.len) * 0.5 + 3), x0 = Math.floor(Math.min(me.pos.x, s.pos.x)) - R, x1 = Math.ceil(Math.max(me.pos.x, s.pos.x)) + R, z0 = Math.floor(Math.min(me.pos.z, s.pos.z)) - R, z1 = Math.ceil(Math.max(me.pos.z, s.pos.z)) + R;
    const kind = new Map<string, 0 | 1>(), at = (x: number, z: number) => `${x},${z}`;
    const fill = (x: number, z: number, top: number, id: number = B.Planks) => { for (let y = SEA; y < top; y++) over.set(key(x, y, z), id); };
    [me, s].forEach((q, i) => {
      const sh = shape(q);
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        const [lx, lz] = this.local(q, x + 0.5, z + 0.5), hw = hullHalf(q.hull.kind, lx);
        if (hw < 0 || Math.abs(lz) > hw + 0.35) continue;
        fill(x, z, tops[i]);
        const open = deckAt(q.hull.kind, lx, lz * 0.94) !== null && lx > sh.aft && lx < sh.fore, blocked = sh.block && lx > sh.block[0] && lx < sh.block[1] && Math.abs(lz) < sh.block[2] + 0.4;
        if (open && !blocked) { kind.set(at(x, z), i as 0 | 1); (i ? this.cells.foe : this.cells.mine).push(V(x + 0.5, tops[i], z + 0.5)); }
        else for (let y = tops[i]; y < tops[i] + 3; y++) over.set(key(x, y, z), B.Barrier); // (the castles and the ends of her: nobody's going up there)
      }
    });
    // From rail to rail: everywhere a deck of yours faces a deck of theirs, a plank a step up from the lower of the two
    const side = me.side(this.side), sx = Math.round(side.x), sz = Math.round(side.z), up = Math.min(...tops) + 1, mid = V();
    for (const c of this.cells.mine) {
      const x = Math.floor(c.x), z = Math.floor(c.z);
      if (kind.has(at(x + sx, z + sz))) continue;
      let n = 1; while (n < 5 && !kind.has(at(x + sx * n, z + sz * n))) n++;
      if (kind.get(at(x + sx * n, z + sz * n)) !== 1) continue;
      for (let k = 1; k < n; k++) { const gx = x + sx * k, gz = z + sz * k; for (let y = up; y < up + 4; y++) over.delete(key(gx, y, gz)); fill(gx, gz, up); kind.set(at(gx, gz), 0); this.cells.gap.push(V(gx + 0.5, up, gz + 0.5)); }
      // the plank itself, laid a bit crooked, as they'd be
      const j = Math.sin(x * 12.9 + z * 78.2), len = n - 1 + 1.3, geo = new THREE.BoxGeometry(sx ? len : 0.8, 0.09, sx ? 0.8 : len), m = new THREE.Mesh(geo, PLANK[Math.abs(Math.floor(j * 97)) % 3]);
      mid.set(c.x + (sx * n) / 2, up - 0.05 + j * 0.012, c.z + (sz * n) / 2);
      m.position.copy(mid); m.rotation.y = j * 0.07; m.castShadow = m.receiveShadow = true;
      this.rig.add(m);
    }
    // A rail you'd have to jump, all round the outside
    const tops2 = (i: 0 | 1) => tops[i];
    for (const [k, i] of [...kind]) { const [x, z] = k.split(',').map(Number); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, nz = z + dz; if (kind.has(at(nx, nz))) continue; const y = tops2(i); if (!over.has(key(nx, y, nz))) over.set(key(nx, y, nz), B.Barrier); } }
    this.host.voxels.over = over;
  }

  // ------------------------------------------------------------------------------- over the rail

  /** The deck cell of a list nearest a point (and a few on from it, to spread people out). */
  private cellNear(list: THREE.Vector3[], p: THREE.Vector3, skip = 0): THREE.Vector3 { return list.slice().sort((a, b) => a.distanceToSquared(p) - b.distanceToSquared(p))[Math.min(skip, list.length - 1)].clone(); }

  private aboard(): void {
    const me = this.mine!, s = this.foe!, P = this.host.player();
    this.decks();
    this.phase = 'fight'; this.t = 0;
    this.host.sfx('hitHeavy', 0.8);
    const facing = Math.atan2(s.pos.x - me.pos.x, s.pos.z - me.pos.z);
    if (!this.guest) { this.host.offHelm(); const c = this.cellNear(this.cells.mine, me.pos.clone().lerp(s.pos, 0.4)); this.host.put(c.x, c.y + 0.02, c.z, facing); }
    this.mates.forEach((m, i) => { const c = this.cellNear(this.cells.mine, this.guest ? P.pos : me.pos.clone().lerp(s.pos, 0.3), 2 + i * 2); m.body.place(c.x, c.y, c.z); m.body.yaw = facing; m.body.hp = m.body.max; m.body.down = false; });
    // Her people: as many as are left of them, and her captain last
    const co = SHIPS_COMPANY[this.st!.k] ?? SHIPS_COMPANY.brethren, cap = captainOf(this.st!.n);
    this.waiting = Array.from({ length: this.count }, (_, i) => ({ def: BOARDERS[co.who[i % co.who.length]], i, captain: false }));
    this.waiting.push({ def: { ...BOARDERS[co.captain], name: cap ? cap.name[0].toUpperCase() + cap.name.slice(1) : BOARDERS[co.captain].name }, i: 99, captain: true });
    const room = Math.max(2, Math.min(4 + this.mates.length, Math.floor(this.cells.foe.length / 4)));
    for (let k = Math.min(room, this.waiting.length - 1); k > 0; k--) this.send();
    const first = this.mates.find((m) => m.hand.perk.first);
    if (first) for (const e of this.foes) { e.stun = 2.5; }
  }

  /** The next of them up on deck. */
  private send(): void {
    const w = this.waiting.shift();
    if (!w || !this.cells.foe.length) return;
    const base = ENEMIES[w.def.type] ?? w.def, n = this.cells.foe.length, c = this.cells.foe[(w.i * 7 + 3) % n];
    const e = new Enemy({ ...base, ...w.def, loot: w.def.loot, respawn: 99999 }, Math.floor(c.x), Math.floor(c.z), this.host.voxels);
    e.home.copy(c); e.pos.copy(c);
    e.state = 'chase';
    e.spawnKey = `board_${w.i}@${this.st!.x},${this.st!.z}`;
    if (w.captain) { this.captain = e; const cry = captainOf(this.st!.n); if (cry) this.host.system(`${e.def.name} comes up on deck.`); this.host.sfx('bell', 0.6); }
    this.foes.push(e);
    this.host.addFoe(e);
  }
  private captain: Enemy | null = null;

  /** Who a foe's after: you, or one of yours who's nearer (and Noon before anybody). */
  ctxFor(e: Enemy, base: EnemyContext): EnemyContext | null {
    if (!this.foes.includes(e) || !this.mates.length) return null;
    const now = performance.now() / 1000;
    let m = this.marks.get(e);
    if (!m || m.till < now || (m.ally && m.ally.down)) {
      const score = (p: THREE.Vector3, tank: boolean) => p.distanceTo(e.pos) * (tank ? 0.45 : 1);
      let best: Ally | null = null, bd = base.playerAlive ? score(base.player, false) : Infinity;
      for (const a of this.mates) if (a.body.up) { const d = score(a.body.pos, a.body.role === 'tank'); if (d < bd) { bd = d; best = a.body; } }
      this.marks.set(e, (m = { ally: best, till: now + 3 + Math.random() * 2 }));
    }
    const a = m.ally;
    if (!a) return null;
    return { ...base, player: a.pos, playerAlive: true, playerInvulnerable: false, playerSwimming: false, hitPlayer: (d) => { if (a.hurt(d * (0.85 + Math.random() * 0.3))) { const w = this.mates.find((x) => x.body === a); if (w) this.speak(w, 'down'); } } };
  }

  // ------------------------------------------------------------------------------- the hands

  /** Who's signed on, put aboard your ship (or taken off it). */
  crew(ship: Ship | null): void {
    const want = ship ? this.host.hands() : [], key = want.map((h) => h.id).join();
    if (key === this.mates.map((m) => m.hand.id).join()) return;
    for (const m of this.mates) this.host.scene.remove(m.body.model.root);
    const vigor = want.reduce((a, h) => a * (h.perk.vigor ?? 1), 1);
    this.mates = want.map((hand) => {
      const def: Henchman = { id: 'hand_' + hand.id, name: hand.name, title: hand.title, role: hand.role, look: hand.look, held: hand.held, barks: { pull: [], low: [], kill: [], down: '', up: '' }, bond: { hit: 0.05, hp: vigor - 1, mend: 0, guard: 0 } };
      const body = new Ally(def, Math.max(1, this.host.player().level), this.host.voxels);
      this.host.scene.add(body.model.root);
      return { hand, body, said: -99 };
    });
  }
  bodies(): Ally[] { return this.mates.map((m) => m.body); }
  private speak(m: { hand: Hand; body: Ally; said: number }, on: keyof Hand['says']): void {
    const now = performance.now() / 1000, L = m.hand.says[on];
    if (!L.length || now - m.said < 5) return;
    m.said = now;
    const line = L[Math.floor(Math.random() * L.length)];
    this.host.say(m.body.model.root.position.clone(), 2.3, line);
    this.host.system(`${m.hand.name}: "${line}"`);
  }
  /** One or two of them have something to say about it. */
  saySome(on: keyof Hand['says'], n = 1): void { for (const m of this.mates.slice().sort(() => Math.random() - 0.5).slice(0, n)) this.speak(m, on); }

  private sailHands(dt: number, ship: Ship): void {
    const posts = POSTS[ship.hull.kind] ?? POSTS.smack, e = ship.fxRoot.rotation, v = V();
    this.mates.forEach((m, i) => {
      const [x, z] = posts[i % posts.length], M = m.body.model;
      v.set(x, ship.deck, z).applyEuler(e).applyEuler(ship.root.rotation).add(ship.root.position);
      m.body.pos.copy(v); m.body.down = false;
      M.root.position.copy(v); M.root.rotation.y = ship.yaw + (z > 0 ? -1 : 1) * (1.1 + Math.sin(performance.now() / 7000 + i * 2) * 0.5);
      M.root.visible = ship.sinking < 2.5;
      M.setState('idle'); M.update(dt, 0);
    });
    if ((this.chatter -= dt) <= 0) { this.chatter = 70 + Math.random() * 80; if (Math.hypot(this.host.player().pos.x - ship.pos.x, this.host.player().pos.z - ship.pos.z) < 20) this.saySome('sail'); }
  }

  private fightHands(dt: number): void {
    const P = this.host.player();
    for (const m of this.mates) {
      const a = m.body; let moving = 0;
      a.cd -= dt; a.mend -= dt;
      if (a.down) { a.downFor += dt; if (a.downFor > (this.phase === 'won' ? 2 : 14)) a.getUp(0.45); a.update(dt, 0); continue; }
      const foe = this.foes.filter((e) => e.alive).sort((p, q) => p.pos.distanceTo(a.pos) - q.pos.distanceTo(a.pos))[0];
      if (a.role === 'healer' && a.mend <= 0) {
        const hurt = this.mates.map((x) => x.body).filter((b) => b.up && b.hp < b.max * 0.6).sort((p, q) => p.hp / p.max - q.hp / q.max)[0], you = !P.dead && P.hp < P.max * 0.7;
        if (you || hurt) { if (you) this.host.heal(a.mendBy * 0.7); else hurt.heal(a.mendBy); const at = you ? P.pos : hurt.pos; a.face(at.x, at.z); a.act = 'heal'; a.actTime = 0; a.mend = 6; }
      }
      if (foe) {
        const d = Math.hypot(foe.pos.x - a.pos.x, foe.pos.z - a.pos.z);
        if (d > 2.1) { if (a.stepToward(foe.pos.x, foe.pos.z, 4.8, dt)) moving = 4.8; else { const c = this.cells.gap.length ? this.cellNear(this.cells.gap, a.pos) : null; if (c && a.stepToward(c.x, c.z, 4, dt)) moving = 4; } }
        else { a.face(foe.pos.x, foe.pos.z); if (a.cd <= 0) { a.cd = a.every; a.act = 'attack'; a.actTime = 0; this.host.hit(foe, a.hit); } }
      } else { const d = P.pos.distanceTo(a.pos); if (d > 5 && !P.swimming && a.stepToward(P.pos.x, P.pos.z, 3.4, dt)) moving = 3.4; }
      a.update(dt, moving);
    }
  }

  // ------------------------------------------------------------------------------- each frame

  update(dt: number, ship: Ship | null): void {
    if (!this.active) { this.crew(ship && ship.sinking < 0 ? ship : null); if (ship) this.sailHands(dt, ship); return; }
    const me = this.mine!, s = this.foe!, P = this.host.player();
    this.t += dt;
    if (this.phase === 'haul') {
      const k = ease(Math.max(0, Math.min(1, (this.t - 0.35) / (HAUL - 0.35)))), F = this.from, T = this.to;
      me.pos.lerpVectors(F.a, T.a, k); s.pos.lerpVectors(F.b, T.b, k);
      me.yaw = F.ay + (T.ay - F.ay) * k; s.yaw = F.by + (T.by - F.by) * k;
      me.lash!.k = s.lash!.k = k;
      this.placeLines();
      if (!this.guest) this.sailHands(dt, me);
      if (k >= 1) this.aboard();
      return;
    }
    if (me.sinking >= 0 || P.dead || (!this.guest && P.pos.distanceTo(me.pos) > 45)) { this.lost(); return; }
    this.placeLines();
    this.fightHands(dt);
    if (this.phase !== 'fight') return;
    // More of them up from below as the deck clears, and the captain when there's nobody left to send
    const alive = this.foes.filter((e) => e.alive).length;
    this.waveT -= dt;
    if (this.waiting.length && this.waveT <= 0 && alive <= (this.waiting.length === 1 ? 1 : 2 + Math.floor(this.mates.length / 2))) { this.waveT = 1.6; this.send(); }
    if (this.captain && !this.captain.alive) this.won();
  }

  private won(): void {
    this.phase = 'won';
    const s = this.foe!, cap = captainOf(this.st!.n);
    // Whoever's still on their feet has seen enough
    for (const e of this.foes) if (e.alive) { this.host.say(e.pos.clone(), 2.2, 'We strike!'); this.host.dropFoe(e); }
    if (cap && this.captain) { this.host.say(this.captain.pos.clone(), 1.6, cap.beaten); this.host.system(`${this.captain.def.name}: "${cap.beaten}"`); }
    this.host.won(s, this.guest);
    if (this.mates.some((m) => m.hand.perk.vigor)) this.host.heal(1e6);
    setTimeout(() => this.saySome('won'), 2600);
  }

  /** You fell, or were carried off, or she went down under you: they cut the lines. */
  private lost(): void {
    if (this.guest) { this.guestOver(); return; }
    const s = this.foe!;
    if (this.phase === 'fight') this.host.system(`The ${this.st!.n} cuts the lines and makes off.`);
    if (s.npc) s.npc.flee = true;
    this.end(false);
  }

  private end(helm: boolean): void {
    for (const e of this.foes) this.host.dropFoe(e);
    this.foes = []; this.waiting = []; this.captain = null; this.marks.clear();
    this.host.voxels.over = null; this.over = new Map();
    this.clearRig();
    const me = this.mine, s = this.foe;
    if (me) me.lash = null;
    if (s) s.lash = null;
    this.phase = 'none'; this.mine = this.foe = null; this.st = null; lashedAt.spot = null;
    if (helm && me && me.sinking < 0 && !this.guest) this.host.takeHelm();
    this.guest = false;
  }
  /** A friend's boarding is over (the realm says so): off their decks. */
  guestOver(): void { if (this.active && this.guest) { const s = this.foe!; this.end(false); this.host.drop(s); } }

  // ------------------------------------------------------------------------------- what's to be done with her

  prompts(p: THREE.Vector3): BoardPrompt[] {
    const out: BoardPrompt[] = [], me = this.mine, s = this.foe;
    if (!me || !s || this.phase === 'haul' || this.phase === 'none') return out;
    const P = this.host.player(), spot = (lx: number, lz: number) => { const v = V(lx, s.deck, lz).applyEuler(s.root.rotation).add(s.root.position); v.y = deckTop(s); return v; };
    const near = (pos: THREE.Vector3) => Math.hypot(pos.x - p.x, pos.z - p.z);
    // Over the side: back up it
    if ((P.swimming || p.y < SEA + 0.6) && Math.min(near(me.pos), near(s.pos)) < 16) { const c = this.cellNear(this.cells.mine, p); out.push({ label: 'Climb back aboard', pos: p.clone().setY(p.y + 1), d: 0.1, act: () => this.host.put(c.x, c.y + 0.02, c.z, Math.atan2(s.pos.x - c.x, s.pos.z - c.z)) }); return out; }
    if (this.phase !== 'won') return out;
    const L = s.hull.len, sh = shape(s), add = (label: string, sub: string, at: THREE.Vector3, act: () => void) => { const d = near(at); if (d < 2.4) out.push({ label, sub, pos: at.clone().setY(at.y + 0.9), d, act }); };
    if (!this.looted) add('Bring up her cargo', `What the ${this.st!.n} was carrying`, spot(L * 0.06, 0), () => { this.looted = true; this.host.plunder(s); });
    if (this.guest) return out;
    add('Send her in with a prize crew', 'Two hands sail her to the yard, and it buys her', spot(sh.aft + 0.7, 0.3), () => {
      const no = this.host.prize(s);
      if (no) { this.host.system(no); this.host.sfx('fail'); return; }
      this.end(true); s.npc = null; s.prize = 45; s.setSails(2);
    });
    add('Light her magazine', 'And get off her quickly', spot(sh.fore - 0.9, 0), () => { this.end(true); setTimeout(() => this.host.scuttle(s), 1600); this.host.system('You leave a slow match burning and go back over the rail at a run.'); });
    // (by your own wheel, not where you come back over the rail: nobody lets a prize go by leaning on a key)
    const c = this.cellNear(this.cells.mine, me.helm(V())), d = near(c);
    if (d < 2.2) out.push({ label: 'Cut her loose', sub: 'Let them go, and take the helm', pos: c.clone().setY(c.y + 1), d: d + 0.3, act: () => { if (s.npc) s.npc.flee = true; s.spared = true; s.hp = Math.max(s.hp, s.hull.hp * 0.3); s.rig = Math.max(s.rig, 0.6); this.end(true); this.host.system('You cut the lines. Somebody aboard her raises a hat to you.'); } });
    return out;
  }

  /** The line over the foot of the screen while it's on. */
  get note(): { title: string; sub: string } | null {
    if (this.phase === 'fight') { const left = this.foes.filter((e) => e.alive).length + this.waiting.length; return { title: `Aboard the ${this.st!.n}`, sub: this.captain ? `Beat ${this.captain.def.name}` : `${left} still to face` }; }
    if (this.phase === 'won') return { title: `The ${this.st!.n} is yours`, sub: this.guest ? 'Her hatch is amidships' : this.looted ? 'Her wheel: send her in. Her bow: sink her. Your wheel: let her go' : 'Her cargo’s under the hatch amidships' };
    return null;
  }
  kindOf() { return RAIDERS.find((r) => r.id === this.st?.k); }
}
