// A bot clears each group dungeon end to end, in its real halls (the dungeon pass, after the dark-crawler kit's
// campaign bot).
//   npm run -s dungeonbot                 every group dungeon, at its own level, as damage
//   npm run -s dungeonbot -- gd-winding   just this one
//   npm run -s dungeonbot -- gd-corvo --flags=cj:key,cj:rota   with those flags set (a heist's setups); the bot walks
//                                         straight at the patrols, so the quiet way's alarm goes up
//   (a raid too: it holds the last wheel of a trial, gets behind the rock from a breath, and takes a stone after each fight)
//   ... --all                             the whole log, with what's said
//   ... --sneak                           on a heist's quiet way, slip past the counting floor at once (the unseen way)
//   ... --pair                            two players: the bot leads, a second player (a tank) trails it a second
//                                         behind in a game of their own, and the two pass their blows, kills, rooms
//                                         and heist calls through a stand-in for the realm server, as online
//
// The halls are the planner's own blocks (Overrides, as the site check reads them), so the creatures walk the real
// floors and walls and so does the bot: it goes in with henchmen (game/Dungeons.ts), walks the shortest way over the
// floor to the nearest creature still standing (a pack, a boss and its crew), fights what comes at it, and when all
// are down opens the chest and takes the way out. It smashes the pots and crates it passes (game/Breakables.ts,
// counted here, not drawn). It reports each boss's time, deaths, and the clear.

import { appendFileSync, readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { SY as SY_BOT } from '../src/world/VoxelWorld';
import './canvas-stub.mjs';
import * as THREE from 'three';
import { Enemy, EnemyContext } from '../src/entities/Enemy';
import { B, BLOCKS } from '../src/world/blocks';
import { Dungeons, DungeonHost } from '../src/game/Dungeons';
import { DUNGEONS, henchmenFor, missingRoles, partyOf } from '../src/data/dungeons';
import { Overrides, plan } from '../src/world/sites';
import { heightAt } from '../src/world/terrain';
import { ladderCell } from '../src/world/ladders';

const cells = new Map<string, number>();
const key = (x: number, y: number, z: number) => `${Math.floor(x)},${Math.floor(y)},${Math.floor(z)}`;
const set0 = Overrides.prototype.set;
Overrides.prototype.set = function (x: number, y: number, z: number, id: number) { cells.set(key(x, y, z), id); return set0.call(this, x, y, z, id); };
const PLAN = plan();
/** BOTLIVE=1: a line straight to the file BOTLIVE names (or .walker/botlive.txt), so a stuck run still shows where it got to. */
const live = (...a: unknown[]) => appendFileSync(process.env.BOTLIVE === '1' ? '.walker/botlive.txt' : process.env.BOTLIVE!, a.join(' ') + '\n');
// The owner's Minecraft land (world/mcland.ts: public/mcland/<cx>_<cz>.bin, per column runs of [y, length, block]): the
// Sunken Temple and the rest of what was brought up from it, which the procedural ground knows nothing of
const mcCols = new Map<string, (Uint8Array | null)[] | null>();
const mcCol = (x: number, z: number): Uint8Array | null => {
  const cx = Math.floor(x / 32), cz = Math.floor(z / 32), k = cx + '_' + cz;
  if (!mcCols.has(k)) {
    let cols: (Uint8Array | null)[] | null = null;
    try {
      const f = inflateRawSync(readFileSync('public/mcland/' + k + '.bin'));
      let p = 0; cols = [];
      for (let c = 0; c < 1024; c++) {
        const n = f[p++];
        if (!n) { cols.push(null); continue; }
        const cell = new Uint8Array(SY_BOT);
        for (let q = 0; q < n; q++) { const y0 = f[p++], len = f[p++], id = f[p++]; for (let y = y0; y < y0 + len && y < SY_BOT; y++) cell[y] = id; }
        cols.push(cell);
      }
    } catch { cols = null; }
    mcCols.set(k, cols);
  }
  const cols = mcCols.get(k);
  return cols ? cols[(Math.floor(z) - cz * 32) * 32 + (Math.floor(x) - cx * 32)] : null;
};
const blockAt = (x: number, y: number, z: number): number => {
  const o = cells.get(key(x, y, z));
  if (o !== undefined) return o;
  const mc = mcCol(x, z);
  if (mc) return y < 0 ? B.Stone : y >= SY_BOT ? B.Air : mc[Math.floor(y)];
  return y < heightAt(Math.floor(x), Math.floor(z)) ? B.Stone : B.Air;
};
const solid = (x: number, y: number, z: number) => { const id = blockAt(x, y, z); return id !== B.Air && id !== B.Water && !!BLOCKS[id]?.solid; };
const world = {
  get: blockAt,
  solidAt: solid,
  topSolid: (x: number, z: number) => heightAt(Math.floor(x), Math.floor(z)) - 1,
  groundBelow: (x: number, y: number, z: number) => { let g = Math.floor(y); while (g > -40 && !solid(x, g - 1, z)) g--; return g; },
  isLoaded: () => true,
  isWater: (x: number, y: number, z: number) => blockAt(x, y, z) === B.Water,
  raycast: () => null,
  // (a room's gate or barrier going up and down: game/Rooms.ts)
  set: (x: number, y: number, z: number, id: number) => { cells.set(key(x, y, z), id); },
};

const want = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const results: string[] = [];
let failed = 0;

for (const def of DUNGEONS) {
  if (want.length && !want.includes(def.id)) continue;
  const site = PLAN.sites.find((s) => s.id === def.id);
  if (!site?.act?.arrive) { results.push(`-- ${def.id}: no halls in the plan`); continue; }
  results.push(runOne(def.id, def.level, site));
}
console.log('\n' + results.join('\n'));
console.log(failed ? `${failed} not cleared.` : 'Every dungeon cleared.');
process.exit(failed ? 1 : 0);

function runOne(id: string, L: number, site: NonNullable<ReturnType<typeof plan>['sites'][number]>): string {
  const act = site.act!;
  const scene = new THREE.Scene();
  const P = new THREE.Vector3(...act.arrive!);
  const maxHp = 100 + (L - 1) * 6;
  let hp = maxHp, dead = false, deadFor = 0, deaths = 0, iframes = 0, clock = 0, lastHitAt = -99;
  let enemies: Enemy[] = [];
  let target: Enemy | null = null;
  const log: string[] = [];
  // (BOTLIVE=1: each line as it comes, to see where a long run is stuck)
  if (process.env.BOTLIVE) log.push = (...a: string[]) => { for (const s of a) live(s); return Array.prototype.push.apply(log, a); };
  const stamp = () => `${Math.floor(clock / 60)}:${String(Math.floor(clock % 60)).padStart(2, '0')}`;
  const flags: Record<string, unknown> = {};
  for (const k of (process.argv.find((a) => a.startsWith('--flags='))?.slice(8) ?? '').split(',').filter(Boolean)) flags[k] = true;
  const sneak = process.argv.includes('--sneak'), all = process.argv.includes('--all');
  let told = false, sneakStep = 0, lockAt = 0;
  // --pair: the other player, and the realm server between the two (each word arrives on the next tick)
  const pair = process.argv.includes('--pair');
  const P2 = new THREE.Vector3(...act.arrive!);
  const toB: ['hit' | 'kill' | 'room', number, number][] = [], toA: typeof toB = [];
  const host = {
    scene, voxels: world as never, particles: new Proxy({}, { get: () => () => {} }) as never,
    player: () => P, dead: () => dead, invulnerable: () => iframes > 0, swimming: () => false, level: () => L,
    hp: () => ({ hp, max: maxHp }), calling: () => 'reaver', inCombat: () => clock - lastHitAt < 6,
    hurtPlayer: (d: number, from?: unknown) => { if (dead) return; hp -= Math.round(d * (1 - 15 / 55)); lastHitAt = clock; if (process.env.BOTHITS) live(`${stamp()} hit ${Math.round(d * (1 - 15 / 55))} by ${(from as { def?: { type: string } } | undefined)?.def?.type ?? (from ? String(from).slice(0, 30) : "?")} hp ${hp}`); if (hp <= 0) { hp = 0; dead = true; deadFor = 0; deaths++; log.push(`${stamp()} player down`); } },
    ground: () => {}, healPlayer: (n: number) => { if (!dead) hp = Math.min(maxHp, hp + n); },
    raise: (share: number) => { dead = false; hp = Math.round(maxHp * share); iframes = 1.2; },
    addEnemy: (e: Enemy) => { enemies.push(e); },
    removeEnemy: (e: Enemy) => { enemies = enemies.filter((x) => x !== e); if (target === e) target = null; },
    killed: (e: Enemy) => { dungeons.onKilled(e); if (target === e) target = null; },
    target: () => target,
    travel: (at: [number, number, number]) => P.set(at[0], at[1], at[2]),
    reward: (_xp: number, _m: number, items: string[], why: string) => log.push(`${stamp()} reward: ${why} ${items.join(',')}`),
    banner: (t: string, s: string) => log.push(`${stamp()} ${t} · ${s}`),
    system: (t: string) => { if (all) log.push(`${stamp()} ${t}`); }, say: (w: string, t: string) => { if (all) log.push(`${stamp()} ${w}: ${t}`); }, float: () => {}, sound: () => {}, sfx: () => {}, ask: (_t: string, yes: () => void) => yes(),
    flag: (k: string) => flags[k], setFlag: (k: string, v: unknown) => { flags[k] = v; }, persist: () => {}, standing: () => {},
    count: () => 0, take: () => false, read: () => {},
    net: { on: () => pair, queue() {}, unqueue() {}, queueNow() {}, groupGo() {}, answer() {}, event: (_r: number, k: 'hit' | 'kill' | 'room', i: number, v: number) => { if (pair) toB.push([k, i, v]); }, rejoin() {}, leaveRun() {} },
    remote: (o: number) => (pair && o === 2 ? P2 : null), group: () => (pair ? { leader: true, size: 2 } : null), refresh: () => {},
  } as unknown as DungeonHost;
  if (process.env.BOTLIVE) live('host ready');
  const dungeons = new Dungeons(host);
  dungeons.setRole('damage');
  P.set(...act.arrive!);
  const B = pair ? follower() : null;
  const why = pair ? null : dungeons.goWithHenchmen(id);
  if (pair) {
    const hench = henchmenFor(missingRoles(['damage', 'tank'], partyOf(DUNGEONS.find((d) => d.id === id)))).map((h) => h.id);
    dungeons.onStart(7, id, [{ id: 2, name: 'Wren', role: 'tank' }], hench);
    B!.d.onStart(7, id, [{ id: 1, name: 'Ash', role: 'damage' }], hench);
  }
  if (process.env.BOTLIVE) live('gone in', why);
  if (why) { failed++; return `!! ${id}: refused: ${why}`; }

  // The floor, as cells you can stand in (sitecheck's walk: a block up, three down, headroom for both)
  const walk = (x: number, y: number, z: number) => (solid(x, y - 1, z) || world.isWater(x, y - 1, z) || ladderCell(x + 0.5, y, z + 0.5)) && !solid(x, y, z) && !solid(x, y + 1, z);
  const K = (x: number, y: number, z: number) => `${x},${y},${z}`;
  /** The shortest way over the floor from (x, y, z) to whichever cell `goal` accepts first. */
  const route = (from: THREE.Vector3, goal: (x: number, y: number, z: number) => boolean): THREE.Vector3[] | null => {
    const s = [Math.floor(from.x), Math.floor(from.y + 0.2), Math.floor(from.z)];
    const prev = new Map<string, string | null>([[K(s[0], s[1], s[2]), null]]);
    const q: [number, number, number][] = [[s[0], s[1], s[2]]];
    for (let i = 0; i < q.length && i < 60000; i++) {
      const [x, y, z] = q[i];
      if (goal(x, y, z)) {
        const out: THREE.Vector3[] = [];
        let c: string | null | undefined = K(x, y, z);
        while (c) { const [a, b, d] = c.split(',').map(Number); out.unshift(new THREE.Vector3(a + 0.5, b, d + 0.5)); c = prev.get(c); }
        return out;
      }
      // (a ladder: walk into it and you climb, as entities/Player.ts does, a cell at a time)
      if ((ladderCell(x + 0.5, y, z + 0.5) || ladderCell(x + 0.5, y + 1, z + 0.5)) && !solid(x, y + 2, z)) {
        const k = K(x, y + 1, z);
        if (!prev.has(k)) { prev.set(k, K(x, y, z)); q.push([x, y + 1, z]); }
      }
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const dy of [0, 1, -1, -2, -3]) {
        const nx = x + dx, ny = y + dy, nz = z + dz, k = K(nx, ny, nz);
        if (prev.has(k)) continue;
        if (dy > 0 && solid(x, y + 2, z)) continue;
        if (dy < 0 && [0, -1, -2].slice(0, -dy).some((h) => solid(nx, y + h, nz) || solid(nx, y + h + 1, nz))) continue;
        if (!walk(nx, ny, nz)) continue;
        prev.set(k, K(x, y, z)); q.push([nx, ny, nz]);
        break;
      }
    }
    return null;
  };
  /** Where the floor the bot can walk from here comes nearest a point, and what lies between (for 'no way on'). */
  const nearestReach = (t: THREE.Vector3): string => {
    let best = 1e9, at = '';
    route(P, (x, y, z) => { const d = Math.hypot(x + 0.5 - t.x, y - t.y, z + 0.5 - t.z); if (d < best) { best = d; at = K(x, y, z); } return false; });
    const [x, y, z] = at.split(',').map(Number), dx = Math.sign(Math.round(t.x - x - 0.5)), dz = Math.sign(Math.round(t.z - z - 0.5));
    const col = (cx: number, cz: number) => [-1, 0, 1, 2].map((h) => blockAt(cx, y + h, cz)).join('/');
    return `       nearest floor ${at} (${best.toFixed(1)} off); toward it, blocks y-1..y+2: ${col(x + dx, z + dz)} then ${col(x + 2 * dx, z + 2 * dz)}`;
  };
  // The breakables on the way: smashed when the bot passes within a swing of them
  const brk = new Set((site.breakables ?? []).map((b, i) => i));
  let smashed = 0;

  let path: THREE.Vector3[] = [];
  let offerCheck = 0, offerWay = false;
  /** Something that's noticed the bot from behind a shut gate, or through the rock: let be for a few seconds. */
  const shutOff = new Map<Enemy, number>();
  let repathIn = 0, stuck = 0, aimCheck = 0, aimBlocked = false;
  const bossAt: number[] = [];
  const dt = 1 / 30;
  /** Walking a way round to somewhere safe: the way is kept from tick to tick. */
  let keepPath = false;
  let swing = 0, phase: 'clear' | 'chest' | 'out' | 'done' = 'clear';
  const base: EnemyContext = { player: P, playerAlive: true, playerInvulnerable: false, playerSwimming: false, level: L, hitPlayer: (d, from) => host.hurtPlayer(d, from), sound: () => {} };
  const power = (7 + L * 1.45 + 8) * (1 + (L - 1) * 0.02);
  const stepAlong = (speed: number) => {
    while (path.length && Math.hypot(path[0].x - P.x, path[0].z - P.z) < 0.35) path.shift();
    if (!path.length) return;
    const g = path[0], d = Math.hypot(g.x - P.x, g.z - P.z);
    P.x += ((g.x - P.x) / d) * Math.min(d, speed * dt); P.z += ((g.z - P.z) / d) * Math.min(d, speed * dt);
    P.y = g.y;
  };
  /** Where to step this tick, if the floor is about to hurt: the nearest open ground clear of every telegraph, or into a shared circle. */
  const dodgeTo = (): THREE.Vector3 | null => {
    const run = dungeons.run as unknown as { hazards: { at: THREE.Vector3; r: number; t: number; windup: number; shape?: string; mark?: unknown }[] } | null;
    const hz = run?.hazards ?? [];
    if (!hz.length) return null;
    // (a raid's: in close from a ring, behind the rock from a breath, and stay there till it's over)
    const big = hz.find((h) => h.shape === 'ring' || h.shape === 'breath');
    if (big) {
      const safe = !(dungeons as unknown as { inside(h: unknown, p: THREE.Vector3, pad?: number): boolean }).inside(big, P, 0.6);
      if (safe) return P.clone();
      const goal = dungeons.safeFrom(big as never, P, 1);
      if (repathIn <= 0 || !path.length) { repathIn = 0.5; path = route(P, (x, _y, z) => Math.hypot(x + 0.5 - goal.x, z + 0.5 - goal.z) < 1.2) ?? []; }
      const n = path[0] && Math.hypot(path[0].x - P.x, path[0].z - P.z) < 0.4 ? path[1] : path[0];
      if (path[0] && n !== path[0]) path.shift();
      keepPath = true;
      return n ?? goal;
    }
    const dg = dungeons as unknown as { inside(h: unknown, p: THREE.Vector3, pad?: number): boolean };
    const stand = (x: number, z: number) => !solid(x, P.y, z) && !solid(x, P.y + 1, z) && solid(x, P.y - 1, z);
    const share = hz.find((h) => h.shape === 'stack' && h.windup - h.t < 2.4 && Math.hypot(P.x - h.at.x, P.z - h.at.z) < 18);
    if (share) return Math.hypot(P.x - share.at.x, P.z - share.at.z) > share.r * 0.45 ? share.at.clone() : null;
    const bad = (p: THREE.Vector3) => hz.some((h) => h.shape !== 'stack' && dg.inside(h, p, 0.6));
    if (!bad(P)) return null;
    let best: THREE.Vector3 | null = null;
    for (let r = 1; r <= 9 && !best; r += 1) for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2, q = new THREE.Vector3(P.x + Math.sin(a) * r, P.y, P.z + Math.cos(a) * r);
      let open = true;
      for (let s = 0.5; s <= r && open; s += 0.5) open = stand(P.x + Math.sin(a) * s, P.z + Math.cos(a) * s);
      if (open && !bad(q)) { best = q; break; }
    }
    return best;
  };
  for (let step = 0; step < 30 * 60 * 30 && phase !== 'done'; step++) {
    clock += dt;
    B?.pre();
    if (process.env.BOTLIVE && (Math.floor(clock / 30) !== Math.floor((clock - dt) / 30))) live(`${stamp()} at ${P.x.toFixed(0)},${P.y.toFixed(0)},${P.z.toFixed(0)} phase ${phase} hp ${hp} path ${path.length} left ${((l) => l.length + (l.length < 6 ? ' (' + l.map((e) => `${(e as any).def.name} ${e.state} ${Math.round(e.hp)}${e.warded ? ' warded' : ''} at ${e.pos.toArray().map(Math.round)}`).join('; ') + ')' : ''))(enemies.filter((e) => e.alive && dungeons.owns(e)))} rooms ${((dungeons.run as any)?.rooms?.rooms ?? []).map((r: any) => r.def.id + ":" + r.state).join(" ")} done ${!!dungeons.run?.done}`);
    iframes = Math.max(0, iframes - dt);
    repathIn -= dt;
    if (dead) {
      deadFor += dt;
      if (deadFor > (dungeons.raising ? 9 : 3.5)) {
        dead = false; hp = Math.round(maxHp * 0.6);
        const s = dungeons.respawnAt(); if (s) P.set(s[0], s[1], s[2]);
        target = null; path = [];
      }
    } else {
      const engaged = enemies.filter((e) => e.alive && dungeons.owns(e) && ['chase', 'windup', 'attack', 'recover'].includes(e.state) && e.pos.distanceTo(P) < 18 && !(shutOff.get(e)! > clock));
      if (engaged.length && phase === 'clear') {
        if (!target || !target.alive || !engaged.includes(target)) { target = engaged.sort((a, b) => a.pos.distanceTo(P) - b.pos.distanceTo(P))[0]; repathIn = 0; }
        const d = Math.hypot(target.pos.x - P.x, target.pos.z - P.z);
        // A player reads the floor: out of a circle, cone or lane coming down, into a shared one (DODGE=0 turns it off)
        keepPath = false;
        const dodge = process.env.DODGE === '0' ? null : dodgeTo();
        // A raid boss's trial: the wheel nobody has
        const T = (dungeons.run as unknown as { bosses: { on: { wheels: { at: THREE.Vector3 }[] } | null }[]; posts: Map<string, unknown> } | null);
        const trial = T?.bosses.find((b) => b.on)?.on;
        const mine = trial?.wheels.filter((_, i) => !T!.posts.has('t' + i)).sort((a, b) => a.at.distanceTo(P) - b.at.distanceTo(P))[0];
        if (trial) { if (!lockAt) { lockAt = clock; } if (target.warded) target = engaged.find((e) => !e.warded) ?? target; }
        const girth = target.def.girth ?? 0;
        if (!dodge && mine) {
          if (Math.hypot(P.x - mine.at.x, P.z - mine.at.z) > 1.2) {
            if (repathIn <= 0) { repathIn = 0.5; path = route(P, (x, _y, z) => Math.hypot(x + 0.5 - mine.at.x, z + 0.5 - mine.at.z) < 1.2) ?? []; }
            stepAlong(6);
          }
        } else if (dodge) {
          const dd = Math.hypot(dodge.x - P.x, dodge.z - P.z);
          if (dd > 0.05) { P.x += ((dodge.x - P.x) / dd) * Math.min(dd, 6 * dt); P.z += ((dodge.z - P.z) / dd) * Math.min(dd, 6 * dt); }
          if (!keepPath) { path = []; repathIn = 0; }
        } else if (d > 2.4 + girth) {
          if (repathIn <= 0) { repathIn = 0.5; const T = target; path = route(P, (x, y, z) => Math.hypot(x + 0.5 - T.pos.x, z + 0.5 - T.pos.z) < 2 + girth && Math.abs(y - T.pos.y) < 2) ?? []; if (!path.length && d > 4 + girth) shutOff.set(T, clock + 6); }
          stepAlong(6);
        }
        swing -= dt;
        if (d < 2.9 + girth && Math.abs(target.pos.y - P.y) < 2.5 && swing <= 0) {
          swing = 0.85;
          const dmg = target.warded ? 0 : Math.max(1, Math.round(power * dungeons.blows * (0.9 + Math.random() * 0.2) * (Math.random() < 0.15 ? 1.6 : 1)));
          target.takeDamage(dmg, P, clock);
          dungeons.onPlayerHit(target, dmg);
          lastHitAt = clock;
          if (target.justDied) host.killed(target);
        }
        if (hp < maxHp * 0.35 && Math.random() < dt / 6) hp = Math.min(maxHp, hp + 40);
      } else if (phase === 'clear') {
        // Walk to the nearest creature of the run still standing (packs, bosses, crews: the order the halls put them in)
        const left = enemies.filter((e) => e.alive && dungeons.owns(e));
        // The rooms first: a lock's wheel that stops soonest, a carried thing (or where it goes), the run's finish
        const rooms = (dungeons.run as unknown as { rooms: { lockAim(): THREE.Vector3 | null; aim(f?: string): THREE.Vector3 | null; carrying(): boolean } | null } | null)?.rooms;
        // What a raid leaves you after a fight: one of the three, whichever's nearest
        const offer = (dungeons.run as unknown as { offers: { at: THREE.Vector3 }[] } | null)?.offers[0];
        if (offer && Math.hypot(P.x - offer.at.x, P.z - offer.at.z) < 1.4) {
          const o = dungeons.candidates(P, () => {}).find((x) => /^Take a /.test(x.label));
          if (o) { o.use(); log.push(`${stamp()} ${o.label.toLowerCase()}`); path = []; }
        }
        const lockAim = rooms?.lockAim() ?? null;
        let aim = rooms?.aim(DUNGEONS.find((d) => d.id === id)?.finish) ?? null;
        if (offer && !aim) { const way = clock >= offerCheck ? !!route(P, (x, _y, z) => Math.hypot(x + 0.5 - offer.at.x, z + 0.5 - offer.at.z) < 1.2) : offerWay; if (clock >= offerCheck) { offerCheck = clock + 1; offerWay = way; } if (way) aim = offer.at.clone(); }
        // (how near is near enough: on it for a plate or a wheel, in arm's reach for a niche, a lamp or a chain in the wall)
        const reach = lockAim || offer || (rooms as unknown as { aimOnPlate: boolean } | null)?.aimOnPlate ? 1.2 : 1.9;
        // (a room's thing it can't get to yet, behind a gate the fighting opens: fight on meanwhile)
        if (aim && !lockAim && clock >= aimCheck) { const t = aim; aimCheck = clock + 1; aimBlocked = Math.hypot(P.x - t.x, P.z - t.z) > 1.5 && !route(P, (x, _y, z) => Math.hypot(x + 0.5 - t.x, z + 0.5 - t.z) < reach); }
        if (aim && !lockAim && aimBlocked) aim = null;
        if (aim && !lockAim) {
          const up = !rooms!.carrying() && dungeons.candidates(P, () => {}).find((x) => x.label.startsWith('Take up'));
          if (up) { up.use(); log.push(`${stamp()} ${up.label.toLowerCase()}`); path = []; }
        }
        // At the lamp (pillar, slab) or the gauntlet's chain it's after: light it, haul it
        if (aim && !lockAim && Math.hypot(P.x - aim.x, P.z - aim.z) < 2) {
          const lamp = dungeons.candidates(P, () => {}).find((x) => !/^(Open the chest|Take |Read )/.test(x.label) && Math.hypot(x.pos.x - aim.x, x.pos.z - aim.z) < 0.6);
          if (lamp) { lamp.use(); log.push(`${stamp()} ${lamp.label.toLowerCase()}`); path = []; repathIn = 0; }
        }
        if (aim) {
          if (lockAim && !lockAt) { lockAt = clock; log.push(`${stamp()} the lock starts`); }
          if (!path.length || repathIn <= 0) { repathIn = 0.4; path = route(P, (x, _y, z) => Math.hypot(x + 0.5 - aim.x, z + 0.5 - aim.z) < reach) ?? []; }
          stepAlong(6);
          // (the last step onto a plate: the route stops a cell short of a point, and a plate wants you on it)
          const da = Math.hypot(aim.x - P.x, aim.z - P.z);
          if (!path.length && !lockAim && da > 0.4 && da < 2 && Math.abs(P.y - aim.y) < 1.2) { P.x += ((aim.x - P.x) / da) * Math.min(da - 0.35, 6 * dt); P.z += ((aim.z - P.z) / da) * Math.min(da - 0.35, 6 * dt); }
        } else if (!left.length && dungeons.run?.done) { phase = 'chest'; path = []; log.push(`${stamp()} all down`); }
        else if (!path.length || repathIn <= 0) {
          repathIn = 2;
          const near = new Set(left.map((e) => K(Math.floor(e.pos.x), Math.floor(e.pos.y), Math.floor(e.pos.z))));
          path = route(P, (x, y, z) => { for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1]) if (near.has(K(x + dx, y, z + dz))) return true; return false; }) ?? [];
          // (none in reach: the way on may be a room nobody has walked into yet, its gate down across the way)
          if (!path.length && left.length) {
            const ups = (rooms as unknown as { unstarted(): THREE.Vector3[] } | null)?.unstarted() ?? [];
            for (const u of ups) { path = route(P, (x, y, z) => Math.hypot(x + 0.5 - u.x, z + 0.5 - u.z) < 1.5 && Math.abs(y - u.y) < 2) ?? []; if (path.length) { log.push(`${stamp()} into a room not yet begun`); break; } }
          }
          if (path.length) stuck = 0;
          if (!path.length && left.length) { stuck += 2; if (stuck > 30) { log.push(`${stamp()} no way on: ${left.length} creatures left out of reach, e.g. ${left[0].def.type} at ${left[0].pos.toArray().map((v) => v.toFixed(1))}`, nearestReach(left[0].pos)); break; } }
        }
        stepAlong(5);
        if (clock - lastHitAt > 6) hp = Math.min(maxHp, hp + maxHp * 0.08 * dt);
      } else if (phase === 'chest') {
        const c = act.chest!;
        if (!path.length) path = route(P, (x, _y, z) => Math.hypot(x + 0.5 - c[0], z + 0.5 - c[2]) < 1.6) ?? [];
        stepAlong(5);
        if (Math.hypot(P.x - c[0], P.z - c[2]) < 2) {
          const opened = dungeons.candidates(P, () => {}).find((x) => x.label === 'Open the chest');
          opened?.use(); log.push(`${stamp()} chest ${opened ? 'opened' : 'not offered'}`);
          phase = 'out'; path = [];
        } else if (!path.length) { log.push(`${stamp()} can't reach the chest`); break; }
      } else if (phase === 'out') {
        const e = act.away ?? act.exit!;
        if (!path.length) path = route(P, (x, _y, z) => Math.hypot(x + 0.5 - e[0], z + 0.5 - e[2]) < 1.5) ?? [];
        stepAlong(6);
        if (Math.hypot(P.x - e[0], P.z - e[2]) < 1.8) {
          const way = dungeons.candidates(P, () => {}).find((x) => !/^(Open the chest|Take up|Read )/.test(x.label));
          log.push(`${stamp()} at the way out: ${way?.label ?? '(nothing)'}`);
          way?.use();
          phase = 'done';
        } else if (!path.length) { log.push(`${stamp()} can't reach the way out`); break; }
      }
      // Pots and crates within a swing of where the bot walks
      for (const i of [...brk]) { const b = site.breakables![i]; if (Math.hypot(b.x - P.x, b.z - P.z) < 2.6 && Math.abs(b.y - P.y) < 2) { brk.delete(i); smashed++; } }
    }
    base.playerAlive = !dead;
    base.playerInvulnerable = iframes > 0;
    for (const e of [...enemies]) {
      if (e.pos.distanceTo(P) > 90 && e.state !== 'dead') continue;
      e.update(dt, dungeons.ctxFor(e, base) ?? base);
    }
    dungeons.update(dt);
    B?.post();
    // A heist's quiet way: where the patrols have got to, and (--sneak) straight off the far end of the counting floor
    const run = dungeons.run as unknown as { quiet: { state: number; patrols: { e: Enemy }[] } | null } | null;
    if (run?.quiet && !told && clock > 5) { told = true; log.push(`${stamp()} quiet way: ${run.quiet.patrols.length} patrols, state ${run.quiet.state}, at ${run.quiet.patrols.map((p) => p.e.pos.x.toFixed(0) + '/' + p.e.pos.z.toFixed(0)).join(' ')}`); }
    // (in two steps: to the floor's far end, a word with the guard on the vault door if there's one to be had, then off it)
    if (sneak && run?.quiet?.state === 0 && act.quiet && clock > 2) {
      const near = { x: act.quiet.past - 3, z: act.exit![2] };
      if (sneakStep === 1) { P.set(act.quiet.past + 2, act.chest![1], act.exit![2]); path = []; sneakStep = 2; }
      else if (!sneakStep && run.quiet.patrols.every((p) => Math.hypot(p.e.pos.x - near.x, p.e.pos.z - near.z) > 5)) { P.set(near.x, act.chest![1], near.z); path = []; sneakStep = 1; }
    }
    const bs = (dungeons.run as unknown as { bosses: { done: boolean }[] } | null)?.bosses ?? [];
    bs.forEach((b, i) => { if (b.done && bossAt[i] === undefined) { bossAt[i] = clock; log.push(`${stamp()} boss ${i + 1} down`); } });
  }
  let ok = phase === 'done';
  const pairOut = B ? B.finish() : '';
  if (B && !B.ok) ok = false;
  if (!ok) failed++;
  const total = site.breakables?.length ?? 0;
  return `${ok ? 'ok' : '!!'} ${id} (level ${L}): ${ok ? 'CLEARED' : 'NOT CLEARED'} in ${stamp()}, bosses at ${bossAt.map((t) => Math.round(t) + 's').join(', ') || '-'}, ${deaths} deaths, ${smashed}/${total} smashed on the way\n     ${log.slice(all ? 0 : -9).join('\n     ')}${pairOut}`;

  /** --pair: the second player's own game. A tank a second behind the bot, hitting what's in reach; out the same way. */
  function follower() {
    const logB: string[] = [];
    const flagsB: Record<string, unknown> = {};
    const items: string[] = [];
    let hpB = maxHp, deadB = false, deadForB = 0, deathsB = 0, swingB = 0, hitAtB = -99, iB = 0, seen = -2;
    let mine: Enemy[] = [];
    const trail: THREE.Vector3[] = [];
    const say = (t: string) => logB.push(`${stamp()} ${t}`);
    const hostB = {
      scene: new THREE.Scene(), voxels: world as never, particles: new Proxy({}, { get: () => () => {} }) as never,
      player: () => P2, dead: () => deadB, invulnerable: () => iB > 0, swimming: () => false, level: () => L,
      hp: () => ({ hp: hpB, max: maxHp }), calling: () => 'warden', inCombat: () => clock - hitAtB < 6,
      hurtPlayer: (d: number) => { if (deadB) return; hpB -= Math.round(d * (1 - 30 / 55)); hitAtB = clock; if (hpB <= 0) { hpB = 0; deadB = true; deadForB = 0; deathsB++; } },
      ground: () => {}, healPlayer: (n: number) => { if (!deadB) hpB = Math.min(maxHp, hpB + n); },
      raise: (share: number) => { deadB = false; hpB = Math.round(maxHp * share); iB = 1.2; },
      addEnemy: (e: Enemy) => { mine.push(e); }, removeEnemy: (e: Enemy) => { mine = mine.filter((x) => x !== e); },
      killed: (e: Enemy) => { dB.onKilled(e); }, target: () => null,
      travel: (at: [number, number, number], _y: number, t: string, sub: string) => { P2.set(at[0], at[1], at[2]); say(`travel: ${t} · ${sub}`); },
      reward: (_xp: number, _m: number, it: string[], why: string) => { items.push(...it); say(`reward: ${why} ${it.join(',')}`); },
      banner: (t: string, s2: string) => say(`${t} · ${s2}`),
      system: (t: string) => { if (all) say(t); }, say: (w: string, t: string) => { if (all) say(`${w}: ${t}`); }, float: () => {}, sound: () => {}, sfx: () => {}, ask: (_t: string, yes: () => void) => yes(),
      flag: (k: string) => flagsB[k], setFlag: (k: string, v: unknown) => { flagsB[k] = v; }, persist: () => {}, standing: () => {},
      count: (it: string) => items.filter((x) => x === it).length, take: () => false, read: () => {},
      net: { on: () => true, queue() {}, unqueue() {}, queueNow() {}, groupGo() {}, answer() {}, event: (_r: number, k: 'hit' | 'kill' | 'room', i: number, v: number) => { toA.push([k, i, v]); }, rejoin() {}, leaveRun() {} },
      remote: (o: number) => (o === 1 ? P : null), group: () => ({ leader: false, size: 2 }), refresh: () => {},
    } as unknown as DungeonHost;
    const dB = new Dungeons(hostB);
    dB.setRole('tank');
    const baseB: EnemyContext = { player: P2, playerAlive: true, playerInvulnerable: false, playerSwimming: false, level: L, hitPlayer: (d, from) => hostB.hurtPlayer(d, from), sound: () => {} };
    type RunB = { setup: number; done: boolean; mobs: Enemy[]; adds: Enemy[]; bosses: { done: boolean }[]; rooms: { rooms: { def: { id: string }; state: number; skipped: boolean; barge: unknown }[] } | null };
    const runB = () => dB.run as unknown as RunB | null;
    let last: RunB | null = null;
    const out = {
      d: dB, ok: false,
      /** The realm's words, a tick late, both ways. */
      pre() {
        for (const [k, i, v] of toB.splice(0)) dB.onEvent(1, k, i, v);
        for (const [k, i, v] of toA.splice(0)) dungeons.onEvent(2, k, i, v);
      },
      /** A second behind the bot, hitting what's in reach. */
      post() {
        trail.push(P.clone());
        if (trail.length > 30) P2.copy(trail.shift()!);
        iB = Math.max(0, iB - dt);
        if (deadB) { deadForB += dt; if (deadForB > (dB.raising ? 9 : 3.5)) { deadB = false; hpB = Math.round(maxHp * 0.6); } }
        else {
          swingB -= dt;
          const t = mine.filter((e) => e.alive && dB.owns(e) && e.pos.distanceTo(P2) < 2.9).sort((a, b) => a.pos.distanceTo(P2) - b.pos.distanceTo(P2))[0];
          if (t && swingB <= 0) {
            swingB = 1;
            const dmg = Math.max(1, Math.round(power * 0.7));
            t.takeDamage(dmg, P2, clock);
            dB.onPlayerHit(t, dmg);
            if (t.justDied) hostB.killed(t);
          }
          if (clock - hitAtB > 6) hpB = Math.min(maxHp, hpB + maxHp * 0.08 * dt);
        }
        baseB.playerAlive = !deadB; baseB.playerInvulnerable = iB > 0;
        for (const e of [...mine]) { if (e.pos.distanceTo(P2) > 90 && e.state !== 'dead') continue; e.update(dt, dB.ctxFor(e, baseB) ?? baseB); }
        dB.update(dt);
        const r = runB();
        if (r) last = r;
        if (r && r.setup !== seen) { seen = r.setup; say(`setup: ${r.setup}`); }
      },
      /** The bot is out: the follower opens their own chest, takes the same way out, and says how their game stood. */
      finish(): string {
        const r = runB();
        const standing = mine.filter((e) => e.alive && dB.owns(e)), left = `${standing.length}${standing.length ? ` (${standing.map((e) => e.def.type + (last?.adds.includes(e) ? " add" : "")).join(", ")})` : ""}`;
        const roomLine = (r?.rooms?.rooms ?? []).map((x) => `${x.def.id}:${x.state}${x.skipped ? ' skipped' : ''}${x.barge ? ' barge' : ''}`).join(' ');
        const bosses = r?.bosses.map((b) => (b.done ? 'down' : 'UP')).join(' ') ?? '-';
        if (r?.done && act.chest) {
          P2.set(...act.chest);
          const c = dB.candidates(P2, () => {}).find((x) => x.label === 'Open the chest');
          c?.use(); say(`chest ${c ? 'opened' : 'not offered'}`);
          const e = act.away ?? act.exit!;
          P2.set(e[0], e[1], e[2]);
          const way = dB.candidates(P2, () => {}).find((x) => !/^(Open the chest|Take up|Read )/.test(x.label));
          say(`at the way out: ${way?.label ?? '(nothing)'}`);
          way?.use();
        }
        out.ok = !!r?.done && !dB.run;
        const halls = last?.mobs.length ?? 0;
        return `\n  -- the second player (tank): ${out.ok ? 'out, run cleared' : 'NOT DONE'}; ${deathsB} deaths; ${left} creatures still standing in their game; bosses ${bosses}; ${halls} hall creatures\n     rooms: ${roomLine || '-'}\n     items: ${items.join(',') || '-'}\n     ${logB.slice(all ? 0 : -14).join('\n     ')}`;
      },
    };
    return out;
  }
}
