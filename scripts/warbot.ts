// The war in the Debatable Land, played outside a browser: the game's own event code (game/Activities.ts) and war (game/War.ts) over the
// planner's own blocks. A bot joins a side, goes to every hold that isn't theirs, brings the gate down, beats the garrison with the game's own
// creatures walking about in it, stands under the flag; then holds one, steals a Seal, and meets another player.
//   npm run -s warbot            all sixteen
//   npm run -s warbot -- lid now just these
import './canvas-stub.mjs';
import * as THREE from 'three';
import { Enemy, type EnemyContext } from '../src/entities/Enemy';
import { B, BLOCKS } from '../src/world/blocks';
import { Activities, type ActivityHost } from '../src/game/Activities';
import { War, type Rival } from '../src/game/War';
import { HOLD, HOLDS, SIDE, SIDES, campaignEnd, campaignOf, type Side } from '../src/data/war';
import { GATE, at as spot } from '../src/world/debatable';
import { Overrides, plan } from '../src/world/sites';
import { VoxelWorld, chunkKey } from '../src/world/VoxelWorld';
import { heightAt } from '../src/world/terrain';

const cells = new Map<string, number>(), key = (x: number, y: number, z: number) => `${x},${y},${z}`;
const X0 = -3300, X1 = -1500, Z0 = 4600, Z1 = 6500;
const set0 = Overrides.prototype.set;
Overrides.prototype.set = function (x: number, y: number, z: number, id: number) { if (x > X0 && x < X1 && z > Z0 && z < Z1) cells.set(key(x, y, z), id); return set0.call(this, x, y, z, id); };
plan();
class Land extends VoxelWorld {
  override isLoaded(): boolean { return true; }
  override get(x: number, y: number, z: number): number { const o = cells.get(key(x, y, z)); return o !== undefined ? o : y < heightAt(x, z) ? B.Stone : B.Air; }
  override set(x: number, y: number, z: number, id: number): void { cells.set(key(x, y, z), id); }
  override topSolid(x: number, z: number, from = 140): number { return this.groundBelow(x, from, z) - 1; }
}
const V = new Land(), solid = (x: number, y: number, z: number) => !!BLOCKS[V.get(Math.floor(x), Math.floor(y), Math.floor(z))]?.solid;
void chunkKey;
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
let bad = 0; const fail = (s: string) => { bad++; console.log('  !! ' + s); }, say = (s: string) => console.log(s);

const flags: Record<string, unknown> = {}, bag: Record<string, number> = {}; const heard: string[] = [], sent: { t: string }[] = [];
const P = new THREE.Vector3(-2330, 25, 4925), scene = new THREE.Scene(); let foes: Enemy[] = [], marks = 0, hurt = 0, skew = 0, dead = false, riding = false, rivals: Rival[] = [], online = false;
const t0 = Date.now(); const real = Date.now; let clock = 0; Date.now = () => real.call(Date) - real.call(Date) + t0 + clock * 1000 + skew;
const add = (e: Enemy) => { foes.push(e); }, rem = (e: Enemy) => { foes = foes.filter((x) => x !== e); }, hazards = new Set<string>(); let npcs = 0;
const anything = () => new Proxy({}, { get: () => () => {} });
const host = { scene, voxels: V, player: () => P, alive: () => !dead, addEnemy: add, removeEnemy: rem, hitPlayer: (d: number) => { hurt += d; }, reward: (_x: number, m: number, i: string[], why: string) => { marks += m; heard.push('reward ' + why + ' ' + i.join(',')); }, banner: (a: string, b: string) => heard.push(a + ' | ' + b), system: (s: string) => heard.push(s), sound: () => {}, flag: (k: string) => flags[k], setFlag: (k: string, v: unknown) => { flags[k] = v; }, discovered: () => true, cinematic: (_v: unknown, t: () => void) => t(), setEvent: () => {}, say: (w: string, s: string) => heard.push(w + ': ' + s), count: (i: string) => bag[i] ?? 0, take: (i: string, n = 1) => { if ((bag[i] ?? 0) < n) return false; bag[i] -= n; return true; }, level: () => 60, fx: anything(), nearbyPlayers: () => 0 } as unknown as ActivityHost;
const act = new Activities(host);
const war = new War({
  scene, voxels: V, at: () => P, alive: () => !dead, now: () => Date.now(), online: () => online, riding: () => riding, dismount: () => { riding = false; }, hp: () => 1, flag: (k) => flags[k], setFlag: (k, v) => { flags[k] = v; },
  count: (i) => bag[i] ?? 0, take: (i, n) => host.take(i, n), give: (i, n) => { bag[i] = (bag[i] ?? 0) + n; }, system: (s) => { heard.push(s); }, banner: (a, b) => { heard.push(a + ' | ' + b); }, read: (t, b) => { heard.push('READ ' + t + '\n' + b); }, sound: () => {}, shake: () => {}, dust: () => {}, addMarks: (n) => { marks += n; }, addXp: () => {}, persist: () => {},
  addNpc: () => { npcs++; }, removeNpc: () => { npcs--; }, addEnemy: add, removeEnemy: rem, hazards: (a, r) => { for (const h of a) { hazards.add(h.id); if (Math.abs(V.groundBelow(h.x, h.y! + 3, h.z) - h.y!) > 1) fail('falling stones aimed at y ' + h.y + ', ground ' + V.groundBelow(h.x, h.y! + 3, h.z)); } for (const id of r) hazards.delete(id); },
  live: () => act.warLive(), work: (s) => act.warWork(s.def), tell: () => {}, rivals: () => rivals, send: (m) => { sent.push(m); }, hurt: (s) => { hurt += s; },
});
act.war = war;
const ctx: EnemyContext = { player: P, playerAlive: true, playerInvulnerable: false, playerSwimming: false, level: 60, hitPlayer: () => { hurt++; }, sound: () => {} };
const DT = 0.1, step = (secs: number, each?: () => boolean | void): boolean => { for (let t = 0; t < secs; t += DT) { clock += DT; act.update(DT); war.update(DT); for (const e of foes) if (e.alive && e.questTag !== 'rival') e.update(DT, ctx); if (each?.()) return true; } return false; };
const go = (x: number, z: number, y: number) => { P.set(x, V.groundBelow(x, y + 2.5, z), z); if (solid(P.x, P.y, P.z) || solid(P.x, P.y + 1, P.z)) fail(`nowhere to stand at ${x.toFixed(1)}, ${z.toFixed(1)}`); };
const strike = (n: number) => { for (const e of foes.filter((q) => q.alive && q.questTag !== 'rival').slice(0, n)) { e.takeDamage(9e6, P, clock); act.onKilled(e); } };
const use = (re: RegExp) => { const c = war.candidates(P).find((q) => re.test(q.label)); if (c) c.use(); return !!c; };

// ---- Every hold, as somebody who doesn't have it
for (const h of HOLDS) {
  if (only.length && !only.includes(h.id)) continue;
  const own = war.owner(h.id), me = SIDES.find((s) => s !== own)! as Side; flags.warSide = undefined; war.join(me); skew += 3_600_000; act.update(0); clock += 700; hurt = 0;
  const m0 = war.merit(), k0 = marks, from = clock; let line = `${h.name.padEnd(14)} ${SIDE[own].short} to ${SIDE[me].short}`;
  P.set(-1776, 30, 5880); step(1);
  if (h.kind === 'keep') {
    const G = GATE[h.id], q = (u: number, v: number) => { const s = spot(h, u, v); return [s.x + 0.5, s.z + 0.5] as const; }, gateShut = () => { const c = spot(h, G.u, 0); return V.get(c.x, h.y, c.z) !== B.Air; };
    go(...q(G.u + 9, 5), h.y); step(2); if (!gateShut()) fail(`${h.name}’s gate stands open`);
    if (!step(40, () => act.warLive().some((l) => l.begun))) { fail('no fight began in the yard'); continue; }
    if (foes.some((e) => e.questTag === 'activity')) fail('the garrison’s out before the gate’s down');
    if (use(/Build a ram \(4/)) { if (!heard.at(-1)!.includes('4 logs')) fail('a ram for nothing'); bag.oak_logs = 2; bag.pine_logs = 2; }
    if (!use(/Build a ram/)) { fail('nowhere to build a ram: ' + war.candidates(P).map((c) => c.label)); continue; } step(0.6);
    go(...q(G.u + 4.2, 0), h.y); let blows = 0; step(60, () => { if (use(/Swing the ram/)) blows++; return !act.warLive()[0]?.gated; });
    if (hazards.size) step(1); if (hazards.size) fail('still dropping stones with the gate down');
    step(1); if (gateShut()) fail('six blows, and the gate’s still up'); line += `, gate down in ${blows}`;
  }
  // In to the flag
  P.set(h.x + 0.5, h.y, h.z + 2.5); if (solid(P.x, P.y, P.z)) fail('the flag’s in a wall'); if (Math.abs(V.groundBelow(h.x + 0.5, 140, h.z + 0.5, true) - h.y) > 0.5) fail(`the flag stands at y ${V.groundBelow(h.x + 0.5, 140, h.z + 0.5, true)}, and the yard’s ${h.y}`);
  if (!step(30, () => act.warLive().some((l) => l.begun))) { fail('no fight began at the flag'); continue; }
  let t = 0, high = 0; const won = step(400, () => { for (const e of foes) if (e.alive && Math.abs(e.pos.y - h.y) > 3) high++; if ((t += DT) > 5) { t = 0; strike(2); } return war.owner(h.id) === me; });
  if (!won) { fail(`never taken: ${JSON.stringify(act.warLive().map((l) => [l.wave, l.work, l.extra, l.kills, l.killed, l.enemies.filter((e) => e.alive).map((e) => e.pos.toArray().map(Math.round))]))}`); continue; }
  if (high > 30) fail(`some of the garrison stood off the ground for ${(high * DT).toFixed(0)} s`);
  step(3); if (npcs < 1) fail('nobody on watch after'); say(`${line}, taken in ${(clock - from).toFixed(0)} s, merit +${war.merit() - m0}, ${marks - k0} marks, hit ${hurt.toFixed(0)} times`);
}
// ---- Holding one
if (!only.length) {
  flags.warSide = undefined; const h = HOLD.now, me = war.owner('now'); war.join(me); clock += 5000; P.set(h.x + 0.5, h.y, h.z + 2.5); const m0 = war.merit();
  if (!step(900, () => act.warLive().some((l) => l.def.war!.kind === 'hold' && l.begun))) fail('nobody ever came for Nowt Field'); else { let t = 0; step(400, () => { if ((t += DT) > 4) { t = 0; strike(2); } return !act.warLive().length; }); say(`Held Nowt Field: merit +${war.merit() - m0}. ${heard.at(-1)}`); if (war.owner('now') !== me) fail('and lost it'); }
  clock += 5000; if (step(900, () => act.warLive().some((l) => l.def.war!.kind === 'hold' && l.begun))) { P.set(h.x + 40, h.y + 2, h.z); step(430, () => !act.warLive().length); say(`Left to it, Nowt Field is ${SIDE[war.owner('now')].name}’s`); if (war.owner('now') === me) fail('a flag nobody stood by was kept'); }
  // ---- A Seal
  flags.warSide = undefined; const mine = SIDES.find((s) => war.owner(SIDE[s].home) === s) ?? 'c', theirs = SIDES.find((s) => s !== mine)!; war.join(mine); const wk = war as unknown as { sealSpot(s: Side): THREE.Vector3; sealOf(s: Side): Side; owners: Map<string, Side> };
  const a = wk.sealSpot(theirs), b = wk.sealSpot(mine), orig = war.owner.bind(war); war.owner = (id) => (id === SIDE[theirs].home ? mine : orig(id)); P.copy(a).x += 1; if (!use(/Take .*Seal/)) fail('no Seal to take: ' + war.candidates(P).map((c) => c.label));
  war.owner = orig; riding = true; step(0.3); if (riding) fail('rode off with it'); P.copy(b).x += 1; step(0.3); if (!use(/Set down/)) fail('nowhere to set it down'); say(`${SIDE[theirs].name}’s Seal is with ${SIDE[wk.sealOf(theirs)].name}. ${heard.at(-1)}`); if (wk.sealOf(theirs) !== mine) fail('it isn’t ours');
  // ---- Somebody else
  P.set(-2200, V.groundBelow(-2200, 60, 5480), 5480); war.message({ t: 'warSides', all: true, sides: { 7: theirs, 8: mine }, keys: [] }); rivals = [7, 8].map((id) => ({ id, name: 'P' + id, x: P.x + 2, y: P.y, z: P.z + id, riding: false })); step(1);
  const r = foes.filter((e) => e.questTag === 'rival'); if (r.length !== 1 || r[0].def.name !== 'P7') fail(`rivals here: ${r.map((e) => e.def.name)}`); if (r[0] && war.beforeHit(r[0], 50) !== 0) fail('a rival’s hurt here'); hurt = 0; war.message({ t: 'warHurt', from: 7, power: 0.9 }); if (Math.abs(hurt - 0.35) > 1e-6) fail('a blow of ' + hurt);
  dead = true; step(0.3); if (!sent.some((m) => m.t === 'warDown')) fail('nobody told who put you down'); dead = false; step(0.2); P.set(-1776, 30, 5880); hurt = 0; war.message({ t: 'warHurt', from: 7, power: 0.2 }); if (hurt) fail('hit in Threap'); step(1); if (foes.some((e) => e.questTag === 'rival')) fail('a rival followed you into Threap');
  // ---- Pay, and the end
  war.earn(100); const paid: string[] = []; for (let i = 0; i < 6 && war.owed() >= 0; i++) paid.push(war.pay()); say(`Paid ${paid.length} times; cloak ${bag.cape_moor}, banner ${bag['furn_war_' + mine]}, song ${flags.warSong}`); if (paid.length !== 4 || !bag.cape_moor) fail('the pay’s wrong'); if (war.shareReady()) say('Share: ' + war.share());
  const n = campaignOf(Date.now()); skew += campaignEnd(n) - Date.now() + 60_000; step(1); say(heard.filter((s) => s.startsWith('READ')).at(-1) ?? 'nothing said at the end'); if (war.side()) fail('still signed on'); if (war.merit()) fail('merit carried over');
  say(war.board().body.split('\n\n').slice(0, 2).join('\n')); const bodies = scene.children.length; P.set(0, 30, 5000); step(2); say(`Things standing about: ${bodies} on the moor, ${scene.children.length} once you’ve gone`);
}
console.log(bad ? `${bad} problem(s) in the war.` : 'The war works.'); process.exit(bad ? 1 : 0);
