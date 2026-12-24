// Placement check for the streamed world's settlements and landmarks.
//   npm run sites            list every problem
//   npm run sites -- --all   also list every point that stands on something built
//   npm run sites -- --raised  also list the people who stand on a raised floor of their own
//
// (It runs at the lowest priority, so it gives way to whatever else the machine is doing.)
//
// Runs the site planner in Node and checks that every fixed point the game relies on (where people
// stand and walk, things to examine, Charter Post stops, quest creatures, dungeon creatures and
// chests) has open ground under it:
// not buried in a wall, not sealed in by a fence's barrier, and not stranded on a roof or rampart.
// The authored Hollindale valley is built by structures.ts on its own grid and isn't covered here.

import os from 'node:os';
import { REED_DECK } from '../src/world/morrow';
import { inMcLand } from '../src/world/mcland';
import { MC_THINGS } from '../src/data/mcSigns';
/** The owner's ladders (Verandah): climbed up and down as in the game (entities/Player.ts). */
const LADDERS = new Set<string>(MC_THINGS.filter((t) => t[0] === 'mcladder').map((t) => `${Math.floor(t[1] as number)},${t[2]},${Math.floor(t[3] as number)}`));
import { BLOCKS, B } from '../src/world/blocks';
import { hullHalf } from '../src/world/shipHull';
import { plan, PropDesc, PropType } from '../src/world/sites';
import { CHUNK, idxY, keyChunk } from '../src/world/VoxelWorld';
import { GW, heightAt, SEA } from '../src/world/terrain';
import { EVENTS, SHARDFALLS, TASKS, WORLD_BOSSES } from '../src/data/activities';
import { waymarks } from '../src/game/Waymarks';
import { NPCS } from '../src/data/npcs';
import { QUEST_SPAWNS, WORLD_THINGS } from '../src/data/places_regional';
import { POSTS } from '../src/data/travel';
import { BOARDS } from '../src/data/content';
import { ENEMIES, EnemyType } from '../src/data/gameplay';
import { RARES, rareLairs, TREASURE_MAPS, treasureSpot } from '../src/data/wilds';
import { DUNGEONS } from '../src/data/dungeons';
import { hazards } from '../src/data/hazards';
import { ESCORTS } from '../src/data/escorts';
import { PUZZLES } from '../src/data/puzzles';

// Every block the planner wrote (the last write to a cell wins, as in the game), read back from the finished plan.
// Kept in 16-cubed sections of plain numbers: millions of cells, and a text key for each took gigabytes and most of the run.
const OFF = 32768, YOFF = 512, NONE = 0xffff;
const key = (x: number, y: number, z: number) => ((Math.floor(x) + OFF) * 65536 + Math.floor(z) + OFF) * 2048 + Math.floor(y) + YOFF;
const unkey = (k: number): [number, number, number] => { const y = k % 2048, c = (k - y) / 2048, z = c % 65536; return [(c - z) / 65536 - OFF, y - YOFF, z - OFF]; };
class Cells {
  private sections = new Map<number, Uint16Array>();
  private lastId = -1;
  private last: Uint16Array | undefined;
  private section(id: number): Uint16Array | undefined { if (id !== this.lastId) { this.lastId = id; this.last = this.sections.get(id); } return this.last; }
  private split(k: number): [number, number] {
    const y = k % 2048, c = (k - y) / 2048, z = c % 65536, x = (c - z) / 65536;
    return [((x >> 4) * 4096 + (z >> 4)) * 128 + (y >> 4), ((x & 15) << 8) | ((z & 15) << 4) | (y & 15)];
  }
  get(k: number): number | undefined { const [id, i] = this.split(k), v = this.section(id)?.[i]; return v === undefined || v === NONE ? undefined : v; }
  set(k: number, v: number): void {
    const [id, i] = this.split(k);
    let a = this.section(id);
    if (!a) { a = new Uint16Array(4096).fill(NONE); this.sections.set(id, a); this.last = a; }
    a[i] = v;
  }
  *[Symbol.iterator](): Generator<[number, number]> {
    for (const [id, a] of this.sections) {
      const sy = id % 128, c = (id - sy) / 128, sz = c % 4096, sx = (c - sz) / 4096;
      for (let i = 0; i < 4096; i++) if (a[i] !== NONE) yield [key(sx * 16 + (i >> 8) - OFF, sy * 16 + (i & 15) - YOFF, sz * 16 + ((i >> 4) & 15) - OFF), a[i]];
    }
  }
}
os.setPriority(os.constants.priority.PRIORITY_LOW);
const P = plan();
const cells = new Cells();
for (const [k, a] of P.overrides.map) {
  const [cx, cz] = keyChunk(k);
  for (let i = 0; i < a.length; i += 2) cells.set(key(cx * CHUNK + (a[i] % CHUNK), idxY(a[i]), cz * CHUNK + (Math.floor(a[i] / CHUNK) % CHUNK)), a[i + 1]);
}

// Leaves don't count: the game stands people and creatures on the ground under a canopy.
const LEAVES = new Set<number>([B.OakLeaves, B.BirchLeaves, B.PineLeaves]);
// Shaped ground (a shingle bar, a raised field) is ground, not something built.
const GROUNDLIKE = new Set<number>([B.Sand, B.Gravel, B.Grass, B.Dirt, B.SnowGrass, B.Snow]);
const solid = (x: number, y: number, z: number): boolean => {
  const o = cells.get(key(x, y, z));
  if (o !== undefined) return o !== B.Air && o !== B.Water && !LEAVES.has(o) && !!BLOCKS[o]?.solid;
  return y < heightAt(Math.floor(x), Math.floor(z));
};
const all = process.argv.includes('--all');
const problems: string[] = [];
const raised: string[] = [];
let checked = 0;

// A moored ship's deck is barrier under her planking (sites.ts, 'ship'): standing on it is standing on a deck
const moored = P.sites.flatMap((s) => s.props.filter((p) => p.t === 'ship'));
const aboard = (x: number, z: number) => moored.some((p) => { const c = Math.cos(p.ry ?? 0), sn = Math.sin(p.ry ?? 0), dx = x - p.x, dz = z - p.z, half = hullHalf(p.ship ?? 'carrack', dx * c - dz * sn); return half > 0 && Math.abs(dx * sn + dz * c) < half - 0.3; });
function check(label: string, x: number, z: number, opts: { y?: number; water?: boolean; seated?: boolean } = {}) {
  if (x >= 0 && z >= 0 && x < GW + 40 && z < GW + 40) return; // authored valley
  if (inMcLand(x, z)) return; // the owner's Minecraft land: its blocks are in public/mcland, not the plan
  checked++;
  if (opts.y !== undefined) {
    // Underground points: the floor must be solid and the two cells above it open
    if (!solid(x, opts.y - 1, z)) problems.push(`${label} (${x.toFixed(1)}, ${opts.y}, ${z.toFixed(1)}): no floor`);
    if (solid(x, opts.y, z) || solid(x, opts.y + 1, z)) problems.push(`${label} (${x.toFixed(1)}, ${opts.y}, ${z.toFixed(1)}): inside rock or a wall`);
    return;
  }
  // Look down from a little above head height, so an overhang (a parapet, an eave) isn't taken
  // for the floor; anything built up to eight blocks above the ground still counts.
  const ground = heightAt(Math.floor(x), Math.floor(z));
  let top = ground + 8;
  // (a barrier with room under it is a ceiling, the one a house keeps under its roof: look past it)
  const ceiling = (y: number) => cells.get(key(x, y, z)) === B.Barrier && !solid(x, y - 1, z) && !solid(x, y - 2, z);
  while (top > 0 && (!solid(x, top, z) || ceiling(top))) top--;
  const stand = top + 1;
  const under = cells.get(key(x, top, z));
  if (under === B.Barrier && !opts.seated && !aboard(x, z)) problems.push(`${label} (${x.toFixed(1)}, ${z.toFixed(1)}): standing on a barrier (a fence, door or prop)`);
  // (a bridge deck over a lake or river carries the road: standing on it is standing on the road)
  // (and Reedwater stands on its deck over the marsh: the deck is its ground)
  else if (stand - ground >= 2 && !GROUNDLIKE.has(under ?? -1) && !(under === B.Planks && ground <= SEA) && !((under === B.Planks || under === B.DarkPlanks) && top === REED_DECK)) {
    const what = `${label} (${x.toFixed(1)}, ${z.toFixed(1)}): ${stand - ground} blocks above the ground, on ${BLOCKS[under ?? 0]?.name ?? 'terrain'}`;
    if (stand - ground >= 4) problems.push(what); else raised.push(what);
  }
}

// People stand where the game puts them (entities/Npc.ts groundAt): on the first solid block down
// from high above, through leaves. Someone on a raised floor of their own (a tower's planks, an
// isle) is checked there, floor and headroom, rather than against the ground under it.
const npcFloor = (x: number, z: number): number => {
  let y = 95;
  while (y > 1 && (!solid(x, y - 1, z) || LEAVES.has(cells.get(key(x, y - 1, z)) ?? -1))) y--;
  return y;
};
for (const n of NPCS) n.schedule.forEach((s, i) => {
  const f = npcFloor(s.at[0], s.at[1]);
  if (process.argv.includes('--raised') && f - heightAt(Math.floor(s.at[0]), Math.floor(s.at[1])) >= 4) console.log(`raised: npc ${n.id} slot ${i} at ${f}`);
  if (f - heightAt(Math.floor(s.at[0]), Math.floor(s.at[1])) >= 4 && !(s.at[0] >= 0 && s.at[1] >= 0 && s.at[0] < GW + 40 && s.at[1] < GW + 40)) check(`npc ${n.id} slot ${i}`, s.at[0], s.at[1], { y: f });
  else check(`npc ${n.id} slot ${i}`, s.at[0], s.at[1], { seated: s.anim === 'seated' }); // (sitting on a stool or a bench is sitting on its barrier)
  s.path?.forEach((p, k) => check(`npc ${n.id} slot ${i} path ${k}`, p[0], p[1]));
});
for (const t of WORLD_THINGS) if (t.radius > 0) check(`thing ${t.id}`, t.x, t.z, { y: t.y });
for (const p of POSTS) check(`post ${p.id}`, p.x, p.z);
for (const sp of QUEST_SPAWNS) sp.at.forEach(([x, z], i) => check(`spawn ${sp.tag} ${i}`, x, z, { y: sp.y }));
// Events, world bosses and Shardfalls happen on open, dry ground
for (const [label, x, z] of [// (a standing stone's event is under its own capstone: the ground in front of it, where you fight)
  ...EVENTS.map((e) => [`event ${e.id}`, e.x, e.stone ? e.z + 13 : e.z] as const),
  // (a dragon's both perches; and the whale's shoal, since she's in the water and you're not)
  ...WORLD_BOSSES.flatMap((b) => (b.perches ?? [b]).map((p, i) => [`boss ${b.id} ${i}`, p.x, ENEMIES[b.type].strands ? p.z + 23 : p.z] as const)), ...TASKS.map((t) => [`task ${t.id}`, t.x, t.z] as const), ...SHARDFALLS.map(([x, z], i) => [`shardfall ${i}`, x, z] as const)]) {
  check(label, x, z);
  // (the owner's Minecraft land lies at the sea's own height: its ground is checked in game, previews/scen-vhev.js)
  if (!inMcLand(x, z) && heightAt(Math.floor(x), Math.floor(z)) <= SEA + 1) problems.push(`${label} (${x}, ${z}): in the water`);
}
// Waymarks: the stone and the spot travellers arrive on are open ground
for (const w of waymarks()) {
  // The shrine's middle is its solid pillar: check the dais in front of it, and where travellers arrive
  check(`waymark ${w.id} dais`, w.x + Math.sin(w.ry) * 2.2, w.z + Math.cos(w.ry) * 2.2);
  check(`waymark ${w.id} arrival`, w.ax, w.az, w.ay !== undefined ? { y: w.ay } : undefined);
}
// Dungeons, delves and dive sites: every creature, champion and chest stands on a floor with room
// above it. Sea creatures start in open water instead: water where they are and the cell over it.
const SWIMMERS = new Set(['shark', 'eel', 'ray', 'medusa']);
const water = (x: number, y: number, z: number) => { const o = cells.get(key(x, y, z)); return o !== undefined ? o === B.Water : y >= heightAt(Math.floor(x), Math.floor(z)) && y < SEA; };
const creature = (label: string, p: [number, number, number, string]) => {
  // (an outlaw camp's own people, cut from the region's foes: game/Outlaws.ts)
  if (p[3] === 'hand' || p[3] === 'chief' || p[3].startsWith('ol:')) { check(label, p[0], p[2], { y: p[1] }); return; }
  const d = ENEMIES[p[3] as EnemyType];
  if (!d) { problems.push(`${label}: no such creature ${p[3]}`); return; }
  if (!SWIMMERS.has(d.model ?? '')) { check(label, p[0], p[2], { y: p[1] }); return; }
  checked++;
  if (!water(p[0], p[1], p[2]) || !water(p[0], p[1] + 1, p[2])) problems.push(`${label} (${p[0].toFixed(1)}, ${p[1]}, ${p[2].toFixed(1)}): a sea creature out of open water`);
};
for (const st of P.sites) {
  const a = st.act;
  if (!a) continue;
  a.spawns?.forEach((p, i) => creature(`act ${st.id} spawn ${i}`, p));
  if (a.boss) creature(`act ${st.id} champion`, a.boss);
  if (a.outlaw) { a.outlaw.jobs.forEach((j) => {
    // (a cage or a heap of crates is solid: what matters is that there's room to stand and get at it)
    const was = problems.length; let room = 0; for (let k = 0; k < 16; k++) { const n = problems.length; check('', j.x + Math.cos(k * 0.393) * 2.2, j.z + Math.sin(k * 0.393) * 2.2, { y: j.y }); if (problems.length === n) room++; }
    problems.length = was; if (room < 4) problems.push(`act ${st.id} ${j.kind} (${j.x}, ${j.y}, ${j.z}): no room to get at it (${room} of 16)`);
  }); check(`act ${st.id} gate`, a.outlaw.gate[0], a.outlaw.gate[2], { y: a.outlaw.gate[1] }); check(`act ${st.id} chief`, a.outlaw.chief[0], a.outlaw.chief[2], { y: a.outlaw.chief[1] }); a.outlaw.folk.forEach((q, i) => check(`act ${st.id} folk ${i}`, q[0], q[2], { y: q[1] })); }
  if (a.chest) check(`act ${st.id} chest`, a.chest[0], a.chest[2], { y: a.chest[1] });
  a.caches?.forEach((c, i) => check(`act ${st.id} cache ${i}`, c[0], c[2], { y: c[1] }));
  // Group dungeons: every pack, boss and crew, where a group arrives and the way back up
  a.packs?.forEach((pk, i) => pk.forEach((p, k) => creature(`act ${st.id} pack ${i}.${k}`, p)));
  a.bosses?.forEach((b, i) => { creature(`act ${st.id} boss ${i}`, [...b.at, b.type]); b.crew?.forEach((c, k) => creature(`act ${st.id} boss ${i} crew ${k}`, c)); });
  for (const [label, p] of [['arrival', a.arrive], ['exit', a.exit]] as const) if (p) check(`act ${st.id} ${label}`, p[0], p[2], { y: p[1] });
  // Buried halls stay buried: at least two blocks of ground over every ceiling
  a.covered?.forEach(([x0, z0, x1, z1, top], i) => {
    let thin = 0;
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (heightAt(x, z) < top + 3) thin++;
    checked++;
    if (thin) problems.push(`act ${st.id} hall ${i}: ${thin} columns with under two blocks of ground over the ceiling`);
  });
  reachable(st.id, a);
}

/**
 * Dungeons, delves and group dungeons can be walked through. A walk from the chest (stepping up a
 * block, dropping up to three) must reach every creature and champion, and come out under the sky
 * (a group dungeon: reach its arrival point instead, as it's entered through a door elsewhere).
 */
function reachable(id: string, a: NonNullable<(typeof P.sites)[number]['act']>) {
  const goals: [string, [number, number, number]][] = [];
  a.spawns?.forEach((p, i) => goals.push([`spawn ${i}`, [p[0], p[1], p[2]]]));
  if (a.boss) goals.push(['champion', [a.boss[0], a.boss[1], a.boss[2]]]);
  a.packs?.forEach((pk, i) => pk.forEach((p, k) => goals.push([`pack ${i}.${k}`, [p[0], p[1], p[2]]])));
  a.bosses?.forEach((b, i) => { goals.push([`boss ${i}`, b.at]); b.crew?.forEach((c, k) => goals.push([`boss ${i} crew ${k}`, [c[0], c[1], c[2]]])); });
  if (a.arrive) goals.push(['arrival', a.arrive]);
  if (!a.chest || !goals.length || (a.kind !== 'dungeon' && a.kind !== 'delve' && a.kind !== 'group')) return;
  if (water(a.chest[0], a.chest[1], a.chest[2])) return; // under the sea: swum, not walked
  if (inMcLand(a.chest[0], a.chest[2])) return; // the owner's own buildings (Verandah): their blocks aren't loaded here (walked in game: Black Gull Keep)
  const lad = (x: number, y: number, z: number) => LADDERS.has(`${x},${y},${z}`);
  const walk = (x: number, y: number, z: number) => (solid(x, y - 1, z) || lad(x, y, z) || lad(x, y - 1, z)) && !solid(x, y, z) && !solid(x, y + 1, z);
  const K = (x: number, y: number, z: number) => `${x},${y},${z}`;
  const [sx, sy, sz] = a.chest.map(Math.floor);
  const seen = new Set<string>([K(sx, sy, sz)]);
  const queue: [number, number, number][] = [[sx, sy, sz]];
  // (as far out as its furthest goal and a way round to it: a raid's halls run further than a dungeon's)
  const far = Math.max(120, ...goals.map(([, p]) => Math.max(Math.abs(p[0] - sx), Math.abs(p[2] - sz)) + 40));
  let sky = false;
  while (queue.length && seen.size < 400000) {
    const [x, y, z] = queue.pop()!;
    if (y >= heightAt(x, z)) sky = true;
    // up and down a ladder, rung by rung
    for (const dy of [1, -1]) { const ny = y + dy; if ((lad(x, y, z) || lad(x, ny, z) || lad(x, y - 1, z)) && !seen.has(K(x, ny, z)) && !solid(x, ny, z) && !solid(x, ny + 1, z)) { seen.add(K(x, ny, z)); queue.push([x, ny, z]); } }
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const dy of [0, 1, -1, -2, -3]) {
      const nx = x + dx, ny = y + dy, nz = z + dz;
      if (Math.abs(nx - sx) > far || Math.abs(nz - sz) > far || seen.has(K(nx, ny, nz))) continue;
      if (dy > 0 && solid(x, y + 2, z)) continue; // no headroom to step up
      if (dy < 0 && [0, -1, -2].slice(0, -dy).some((k) => solid(nx, y + k, nz) || solid(nx, y + k + 1, nz))) continue; // a wall in the way of the drop
      if (!walk(nx, ny, nz)) continue;
      seen.add(K(nx, ny, nz));
      queue.push([nx, ny, nz]);
      break;
    }
  }
  checked++;
  for (const [label, p] of goals) {
    const [x, y, z] = p.map(Math.floor);
    if (!seen.has(K(x, y, z))) problems.push(`act ${id} ${label} (${p[0].toFixed(1)}, ${p[1]}, ${p[2].toFixed(1)}): can't be walked to from the chest`);
  }
  if (a.kind !== 'group' && !sky) problems.push(`act ${id}: the chest can't be walked out to the open air`);
}
// A group dungeon's door (outside) and where you come back out
for (const d of DUNGEONS) { check(`dungeon ${d.id} door`, d.door[0], d.door[2], { y: d.door[1] }); check(`dungeon ${d.id} way out`, d.out[0], d.out[2], { y: d.out[1] }); }
// Rares' lairs and treasure maps' dig spots: open ground (the sea rare's waters are open water)
for (const r of RARES) if (!r.sea) rareLairs(r, P).forEach(([x, z], i) => check(`rare ${r.id} lair ${i}`, x, z));
for (const m of TREASURE_MAPS) { const s = treasureSpot(m, P); if (!s) problems.push(`treasure ${m.id}: no landmark to draw it from`); else check(`treasure ${m.id}`, s.x, s.z); }
// Escorts: every point of the walk is open, dry ground, and so is the road between (or a bridge)
for (const es of ESCORTS) es.route.forEach(([x, z], i) => {
  check(`escort ${es.id} point ${i}`, x + 0.5, z + 0.5);
  if (i) for (let t = 0.1; t < 1; t += 0.1) { const [px, pz] = es.route[i - 1], qx = px + (x - px) * t, qz = pz + (z - pz) * t; if (heightAt(Math.floor(qx), Math.floor(qz)) <= SEA && ![0, 1, 2, 3, 4].some((dy) => solid(qx, SEA - 1 + dy, qz))) problems.push(`escort ${es.id} leg ${i}: water at (${qx.toFixed(0)}, ${qz.toFixed(0)})`); }
});
// Puzzles: the chest, every piece and the clue post on open, dry ground
for (const pz of PUZZLES) for (const [label, dx, dz] of [['chest', 0, 0] as const, ...pz.pieces.map((p) => [p.name, p.dx, p.dz] as const), ['clue', pz.clue.dx, pz.clue.dz] as const]) {
  const x = pz.x + dx + 0.5, z = pz.z + dz + 0.5;
  check(`puzzle ${pz.id} ${label}`, x, z);
  if (heightAt(Math.floor(x), Math.floor(z)) <= SEA + 1) problems.push(`puzzle ${pz.id} ${label} (${x}, ${z}): in the water`);
}
// Vents, bogs and loose cliffs: open ground, and clear of anywhere people stand or things happen
const HZ = hazards(P);
const busy: [string, number, number][] = [
  ...NPCS.flatMap((n) => n.schedule.map((s, i) => [`npc ${n.id} slot ${i}`, s.at[0], s.at[1]] as [string, number, number])),
  ...POSTS.map((p) => [`post ${p.id}`, p.x, p.z] as [string, number, number]),
  ...QUEST_SPAWNS.flatMap((sp) => sp.at.map(([x, z], i) => [`spawn ${sp.tag} ${i}`, x, z] as [string, number, number])),
  ...EVENTS.filter((e) => !e.stone).map((e) => [`event ${e.id}`, e.x, e.z] as [string, number, number]),
  ...WORLD_BOSSES.filter((b) => !ENEMIES[b.type].strands).flatMap((b) => (b.perches ?? [b]).map((p) => [`boss ${b.id}`, p.x, p.z] as [string, number, number])),
  ...TASKS.map((t) => [`task ${t.id}`, t.x, t.z] as [string, number, number]),
  ...waymarks().map((w) => [`waymark ${w.id}`, w.x, w.z] as [string, number, number]),
  ...DUNGEONS.map((d) => [`dungeon ${d.id} door`, d.door[0], d.door[2]] as [string, number, number]),
  ...BOARDS.map((b) => [`board ${b.id}`, b.x, b.z] as [string, number, number]),
];
for (const h of HZ) {
  check(`hazard ${h.id}`, h.x, h.z);
  for (const [label, x, z] of busy) if (Math.hypot(x - h.x, z - h.z) < h.r + 8) problems.push(`hazard ${h.id} (${h.x}, ${h.z}): ${(Math.hypot(x - h.x, z - h.z)).toFixed(0)} from ${label}`);
}
console.log(`${HZ.length} hazards: ${['vent', 'bog', 'rockfall'].map((k) => HZ.filter((h) => h.kind === k).length + ' ' + k + 's').join(', ')}.`);
// Boards are read from beside the post: one of the four neighbouring cells must be open ground.
for (const b of BOARDS) {
  if (b.interactable) continue;
  const ok = [[0, 1.5], [0, -1.5], [1.5, 0], [-1.5, 0]].some(([dx, dz]) => {
    const x = b.x + dx, z = b.z + dz; let top = heightAt(Math.floor(x), Math.floor(z)) + 8; while (top > 0 && !solid(x, top, z)) top--;
    return top + 1 - heightAt(Math.floor(x), Math.floor(z)) < 2;
  });
  checked++;
  if (!ok) problems.push(`board ${b.id} (${b.x}, ${b.z}): no open ground beside it`);
}
// Fences must be solid to walk into: every fence prop needs barriers along its length.
for (const s of P.sites) for (const p of s.props as PropDesc[]) {
  if (p.t !== 'fence') continue;
  const len = p.len ?? 1, ry = p.ry ?? 0;
  const n = Math.max(1, Math.round(len));
  let open = 0;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n - 0.5;
    const fx = p.x + Math.cos(ry) * t * len, fz = p.z - Math.sin(ry) * t * len;
    const g = heightAt(Math.floor(fx), Math.floor(fz)); // the barrier follows the ground cell by cell
    // A fence is a one-block barrier: you jump it, you can't walk or step through it
    // (or at the fence's own floor, where the ground was levelled by hand: Hollin Ford's post yard)
    if (cells.get(key(fx, g, fz)) !== B.Barrier && (p.y === undefined || cells.get(key(fx, p.y, fz)) !== B.Barrier)) open++;
  }
  checked++;
  if (open) problems.push(`fence in ${s.id} at (${p.x.toFixed(1)}, ${p.z.toFixed(1)}): ${open} of ${n} cells have no barrier (can be walked through)`);
}

// Every house door: a step outside you can stand on (no pit, no drop, no barrier), and nothing
// standing in the way at body height on the step, in the doorway or just inside.
// Props that stand on the ground and get in the way; lamps on walls, roofs and the like don't.
const IN_THE_WAY = new Set<PropType>(['lantern', 'stall', 'boat', 'tent', 'cart', 'bench', 'barrel', 'crate', 'firepit', 'well', 'anvil', 'fence', 'sign', 'notice', 'desk', 'furn']);
for (const s of P.sites) for (const d of s.props as PropDesc[]) {
  const swing = d.t === 'furn' && d.item === 'doorOpen';
  if (d.t !== 'door' && !swing) continue;
  const ry = d.ry ?? 0, nx = Math.round(Math.sin(ry)), nz = Math.round(Math.cos(ry));
  // A shut door's leaf stands just proud of the doorway; an open one's hinge is at the jamb
  const hx = swing ? d.x + Math.sin(ry) * 0.45 : d.x, hz = swing ? d.z + Math.cos(ry) * 0.45 : d.z;
  const ox = swing ? Math.floor(hx + nx * 1.0 + nz * 0.42) : Math.floor(d.x - 0.52 * nx) + nx;
  const oz = swing ? Math.floor(hz + nz * 1.0 - nx * 0.42) : Math.floor(d.z - 0.52 * nz) + nz;
  if (ox < GW + 40 && oz < GW + 40) continue; // authored valley (npm run vale)
  if (s.id.startsWith('mcthings')) continue; // the owner's Minecraft doors: their ground is in public/mcland, not the plan
  checked++;
  const floor = d.y;
  // (from the doorway's own height down: a beam or a porch roof over the step isn't ground)
  let top = floor + 1; while (top > floor - 6 && !solid(ox, top, oz)) top--;
  const stand = top + 1;
  if (stand - floor >= 2) problems.push(`door in ${s.id} at (${ox}, ${oz}): ground outside is ${stand - floor} blocks above the floor`);
  else if (floor - stand >= 2) problems.push(`door in ${s.id} at (${ox}, ${oz}): a ${floor - stand}-block drop outside`);
  else if (solid(ox, stand, oz) || solid(ox, stand + 1, oz) || cells.get(key(ox, stand, oz)) === B.Barrier) problems.push(`door in ${s.id} at (${ox}, ${oz}): blocked outside`);
  for (const k of [1, 0, -1]) {
    const cx = ox - nx * (1 - k) + 0.5, cz = oz - nz * (1 - k) + 0.5;
    const hit = (s.props as PropDesc[]).find((p) => p !== d && IN_THE_WAY.has(p.t) && p.item !== 'doorOpen' && p.item !== 'rug' && Math.abs(p.x - cx) < 0.8 && Math.abs(p.z - cz) < 0.8 && p.y > floor - 1.5 && p.y < floor + 1.8);
    if (hit) problems.push(`door in ${s.id} at (${ox}, ${oz}): a ${hit.item ?? hit.t} ${['inside', 'in the doorway', 'on the step'][k + 1]} at (${hit.x.toFixed(1)}, ${hit.z.toFixed(1)})`);
  }
}

// Props standing inside a wall (a cart parked half through a house, a barrel in the masonry)
const OUTDOOR = new Set<PropType>(['stall', 'tent', 'cart', 'bench', 'barrel', 'crate', 'firepit', 'well', 'anvil', 'sign', 'notice', 'desk', 'lantern']);
for (const s of P.sites) for (const p of s.props as PropDesc[]) {
  if (!OUTDOOR.has(p.t) || (p.x < GW + 40 && p.z < GW + 40)) continue;
  const wallAt = (y: number) => { const o = cells.get(key(p.x, y, p.z)); return o !== undefined && o !== B.Barrier && o !== B.Air && o !== B.Water && !LEAVES.has(o) && !!BLOCKS[o]?.solid; };
  checked++;
  // A lamp on a two-high timber rail post: its lamp clears the post's top
  if (p.t === 'lantern' && cells.get(key(p.x, p.y, p.z)) === B.Timber && !wallAt(p.y + 2) && !wallAt(p.y + 3)) continue;
  // ...or standing in water (a field or a ditch dug round it after it was set)
  const wet = (y: number) => cells.get(key(p.x, y, p.z)) === B.Water;
  if (p.t !== 'well' && (wet(p.y) || wet(p.y + 1))) problems.push(`${p.t} in ${s.id} at (${p.x.toFixed(1)}, ${p.y}, ${p.z.toFixed(1)}): standing in water`);
  if (wallAt(p.y) || wallAt(p.y + 1)) problems.push(`${p.t} in ${s.id} at (${p.x.toFixed(1)}, ${p.y}, ${p.z.toFixed(1)}): inside ${BLOCKS[cells.get(key(p.x, wallAt(p.y) ? p.y : p.y + 1, p.z))!]?.name}`);
}

// Blocks you can see resting on an invisible barrier (paving or a step laid over a post's barrier)
for (const [k, id] of cells) {
  if (id === B.Barrier || id === B.Air || id === B.Water) continue;
  const [x, y, z] = unkey(k);
  if (cells.get(key(x, y - 1, z)) !== B.Barrier) continue;
  // Part of a wall (a lintel over a shut door, a course over a gate) holds itself up
  const wall = (dx: number, dz: number) => { const o = cells.get(key(x + dx, y, z + dz)); return o !== undefined ? o !== B.Air && o !== B.Barrier && !!BLOCKS[o]?.solid : y < heightAt(x + dx, z + dz); };
  if ((wall(1, 0) && wall(-1, 0)) || (wall(0, 1) && wall(0, -1))) continue;
  problems.push(`block on a barrier at (${x}, ${y}, ${z}): ${BLOCKS[id]?.name}`);
}
// Buildings off the ground: in every column the planner built in, the lowest wall or floor block must
// sit on the ground or on something else built, not over a gap. (Decks over water are bridges and
// jetties, three blocks up is an arch or a gallery, and higher is a roof or an upper floor.)
{
  const BUILT = new Set<number>([B.StoneBrick, B.Plaster, B.Timber, B.Planks, B.DarkPlanks, B.Window, B.Thatch, B.MossyCobble, B.Cobble, B.MossyStone, B.TerraBrown, B.TerraCream]);
  const lowest = new Map<number, number>();
  for (const [k, id] of cells) {
    if (!BUILT.has(id)) continue;
    const [x, y, z] = unkey(k), col = key(x, 0, z);
    if (y < (lowest.get(col) ?? Infinity)) lowest.set(col, y);
  }
  const gaps: string[] = [];
  for (const [col, y] of lowest) {
    const [x, , z] = unkey(col);
    if ((x < GW + 40 && z < GW + 40) || heightAt(x, z) <= SEA + 1) continue;
    let g = y - 1;
    while (g >= 0 && !solid(x, g, z)) { if (cells.get(key(x, g, z)) === B.Water) { g = -99; break; } g--; }
    const gap = y - 1 - g;
    // (as footings: under the ground a cart's barrier holds nothing up, and the rock over it isn't built on it)
    if (g >= 0 && cells.get(key(x, g, z)) === B.Barrier && y < heightAt(x, z) - 3) continue;
    // (a doorway, wall either side along one line and open across it, is meant to be open)
    const f = g + 1, wx = solid(x - 1, f, z) && solid(x + 1, f, z), wz = solid(x, f, z - 1) && solid(x, f, z + 1);
    const open = (dx: number, dz: number) => !solid(x + dx, f, z + dz) && !solid(x + dx, y, z + dz);
    if ((wx && open(0, -1) && open(0, 1)) || (wz && open(-1, 0) && open(1, 0))) continue;
    // (nor is a one-high niche walled three ways, open to the front: a furnace mouth, a hearth)
    if (gap === 1 && ((wx && (open(0, -1) !== open(0, 1))) || (wz && (open(-1, 0) !== open(1, 0))))) continue;
    if (g >= 0 && gap >= 1 && gap <= 2) gaps.push(`a building stands ${gap} block${gap > 1 ? 's' : ''} off the ground at (${x}, ${y}, ${z})`);
  }
  if (gaps.length) problems.push(...gaps.slice(0, 40), ...(gaps.length > 40 ? [`... and ${gaps.length - 40} more`] : []));
}

// Banners: the cloth (1 wide, 2.2 long, hanging from its rod) and the room it waves in, a little in
// front of it and behind, must be clear of walls; so must the rod.
let banners = 0;
for (const site of P.sites) for (const d of site.props) {
  if (d.t !== 'banner') continue;
  banners++;
  const ry = d.ry ?? 0, c = Math.cos(ry), sn = Math.sin(ry);
  const at = (u: number, v: number, n: number): [number, number, number] => [d.x + u * c + n * sn, d.y + v, d.z - u * sn + n * c];
  let hit: number[] | null = null;
  for (let u = -0.45; u <= 0.46 && !hit; u += 0.15) for (let v = -0.1; v >= -2.15 && !hit; v -= 0.25) for (const n of [-0.1, 0, 0.1]) {
    const q = at(u, v, n);
    if (solid(...q)) { hit = q; break; }
  }
  for (const u of [-0.58, 0, 0.58]) if (!hit) { const q = at(u, 0.05, 0); if (solid(...q)) hit = q; }
  if (hit) problems.push(`banner (${site.id}) at (${d.x.toFixed(1)}, ${d.y}, ${d.z.toFixed(1)}) turned ${ry.toFixed(2)}: into a wall at (${hit.map((v) => v.toFixed(1)).join(', ')})`);
}
console.log(`${banners} banners checked.`);
console.log(`${checked} points checked across ${P.sites.length} sites.`);
if (all && raised.length) { console.log(`\nStanding on something built (2-3 blocks up, usually a step, floor or jetty):`); for (const r of raised) console.log('  ' + r); }
if (problems.length) { console.log(`\n${problems.length} problem(s):`); for (const p of problems) console.log('  ' + p); process.exitCode = 1; }
else console.log('No problems.');
