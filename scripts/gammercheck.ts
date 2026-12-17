// Gammer, proved without a browser (docs/GAMMER.md, "A moving landmass"). npm run -s gammer-check.
//  1. Her round: deep water under every part of her that's under the sea, the whole way round.
//  2. Her timetable: no jumps in where she is or which way she's heading, the round closing on itself, and her lying
//     off each harbour when the timetable says.
//  3. A walker on her deck, carried as the game carries one (GammerIsle.carry, then the walker's own fall and landing
//     against her blocks), for a whole round, standing still and wandering: never through her, never left behind.
//  4. Her people's posts and the things you use aboard: on her floors with room to stand, and every one reachable on
//     foot from the landing (the stair down to the Hollow, the lookout's stair, the houses' doors).
// Prints what fails; "Gammer: all checks pass." when nothing does.
import { heightAt, regionAt, REGION_INFO } from '../src/world/terrain';
import { landAt } from '../src/world/land';
import { inMorrow } from '../src/world/morrow';
import { GAMMER_CALLS } from '../src/data/gammerCourse';
import {
  CALL_SECS, COURSE_LEN, GAMMER_BASE, GX, GY, GZ, PACE, PX, PZ, ROUND, SPOTS, WATERLINE,
  blockAt, courseAt, gammerBlocks, gammerPose, groundLocal, solidLocal, toLocal, toWorld, type GammerPose,
} from '../src/world/gammer';
import { buildGammer } from '../src/world/gammerBuild';

let fails = 0;
const fail = (m: string) => { fails++; if (fails < 40) console.log('FAIL ' + m); };
const t0 = Date.now();
buildGammer();
console.log(`built her grid in ${Date.now() - t0} ms; course ${Math.round(COURSE_LEN)} blocks, pace ${PACE.toFixed(2)} blocks/s, round ${ROUND / 60} min`);

// ---------------------------------------------------------------- 1. deep water under her
{
  // Her lowest solid row under each column, sampled every 4 blocks of her
  const keel: [number, number, number][] = [];
  for (let lz = -PZ; lz < GZ - PZ; lz += 4) for (let lx = -PX; lx < GX - PX; lx += 4) {
    for (let y = 0; y < WATERLINE; y++) if (blockAt(lx, y, lz)) { keel.push([lx, y, lz]); break; }
  }
  let worst = Infinity, at = '';
  for (let t = 0; t < ROUND; t += 10) {
    const p = gammerPose(t);
    for (const [lx, ly, lz] of keel) {
      const [x, , z] = toWorld(p, lx, ly, lz), sea = heightAt(Math.floor(x), Math.floor(z));
      const room = GAMMER_BASE + ly - sea; // blocks of water between her and the bottom
      if (room < worst) { worst = room; at = `t=${t} (${x.toFixed(0)}, ${z.toFixed(0)}), her (${lx}, ${ly}, ${lz})`; }
    }
  }
  console.log(`1. least water under her keel over the round: ${worst} blocks, at ${at}`);
  if (worst < 1) fail(`she touches bottom: ${at}`);
}

// ---------------------------------------------------------------- 2. the timetable
{
  const dt = 0.25;
  let prev = gammerPose(-dt), maxJump = 0, maxTurn = 0, turnAt = '';
  for (let t = 0; t <= ROUND + dt; t += dt) {
    const p = gammerPose(t);
    const d = Math.hypot(p.x - prev.x, p.z - prev.z);
    let dy = p.yaw - prev.yaw;
    while (dy > Math.PI) dy -= Math.PI * 2;
    while (dy < -Math.PI) dy += Math.PI * 2;
    maxJump = Math.max(maxJump, d / dt);
    if (Math.abs(dy) / dt > maxTurn) { maxTurn = Math.abs(dy) / dt; turnAt = `t=${t} at (${p.x.toFixed(0)}, ${p.z.toFixed(0)}), s=${p.s.toFixed(0)}`; }
    prev = p;
  }
  console.log(`2. fastest she goes ${maxJump.toFixed(2)} blocks/s (pace ${PACE.toFixed(2)}); fastest turn ${(maxTurn * 180 / Math.PI).toFixed(2)} degrees/s, ${turnAt}`);
  if (maxJump > PACE * 2.2) fail(`she jumps: ${maxJump.toFixed(2)} blocks/s`);
  // (no faster than the ferries swing round at their jetties, 180 degrees in 20 seconds, which everyone rides)
  if (maxTurn > Math.PI / 20) fail(`she turns too fast to stand on: ${(maxTurn * 180 / Math.PI).toFixed(1)} degrees/s`);
  // Each call: lying off its harbour for CALL_SECS, at the right point
  GAMMER_CALLS.forEach((c, i) => {
    let seen = 0;
    for (let t = 0; t < ROUND; t += 1) { const p = gammerPose(t); if (p.calling === i) seen++; }
    if (Math.abs(seen - CALL_SECS) > 2) fail(`${c.name}: lies off ${seen} s, not ${CALL_SECS}`);
  });
  console.log(`   calls: ${GAMMER_CALLS.map((c) => c.name).join(', ')}`);
}

// ---------------------------------------------------------------- 3. a walker on her deck
// (as entities/Player.ts: a body 0.6 wide and 1.8 tall; fall, land on the top of what's under, step up one block)
{
  const HALF = 0.3, HEIGHT = 1.8, G = 28;
  const hits = (p: GammerPose, x: number, y: number, z: number) => gammerBlocks(p, x, y, z, HALF, HEIGHT);
  function ride(start: string, wander: boolean, secs: number, from: number): string | null {
    const s = SPOTS[start];
    let pose = gammerPose(from);
    let [x, y, z] = toWorld(pose, s[0], s[1], s[2]);
    let vy = 0, onGround = true, ang = 0, worst = 0;
    const dt = 1 / 30;
    for (let k = 0; k < secs / dt; k++) {
      const t = from + k * dt, next = gammerPose(t);
      // carried: where she's taken the spot under them since the last frame
      if (onGround) {
        const [lx, ly, lz] = toLocal(pose, x, y, z);
        [x, y, z] = toWorld(next, lx, ly, lz);
      }
      pose = next;
      // walking about: a heading that wanders, a step a frame at walking pace; a wall turns them
      if (wander) {
        if (k % 90 === 0) ang += (Math.sin(k * 0.37) + Math.sin(k * 0.11)) * 1.4;
        const sx = Math.sin(ang) * 4.3 * dt, sz = Math.cos(ang) * 4.3 * dt;
        // (never off her edge on purpose: a walker who'd step out over the sea turns back)
        const [nlx, , nlz] = toLocal(pose, x + sx, y, z + sz);
        // (nor down a drop of more than a block: a walker who'd step off a ledge turns back, as a player mostly does)
        const [clx, cly, clz] = toLocal(pose, x, y, z), ahead = groundLocal(nlx + (nlx - clx) * 8, nlz + (nlz - clz) * 8, cly + 1.2);
        if (ahead === null || ahead < cly - 1.1 || ahead < WATERLINE + 2) ang += Math.PI * 0.75;
        else if (!hits(pose, x + sx, y, z + sz)) { x += sx; z += sz; }
        else if (onGround && !hits(pose, x + sx, y + 1.02, z + sz) && !hits(pose, x, y + 1.02, z)) { y += 1.02; x += sx; z += sz; }
        else ang += 1.9;
      }
      vy -= G * dt;
      const sy = vy * dt;
      if (!hits(pose, x, y + sy, z)) { y += sy; onGround = false; }
      else {
        if (sy < 0) {
          // land on her floor: the top of the block under, in her frame (whole rows: her row 0 is a whole block)
          y = Math.floor(y + sy - GAMMER_BASE) + 1 + GAMMER_BASE;
          for (let i = 0; i < 60 && hits(pose, x, y, z); i++) y += 1;
          onGround = true;
        }
        vy = 0;
      }
      if (onGround && !hits(pose, x, y - 0.05, z)) onGround = false;
      const [lx, ly, lz] = toLocal(pose, x, y, z);
      // (the floor under the whole of the body, not only its middle: standing on a step's edge is standing)
      let g: number | null = null;
      for (const [ox, oz] of [[0, 0], [-HALF, -HALF], [HALF, -HALF], [-HALF, HALF], [HALF, HALF]]) {
        const [cx, , cz] = toLocal(pose, x + Math.sign(ox) * (HALF - 1e-3), y, z + Math.sign(oz) * (HALF - 1e-3)), f = groundLocal(cx, cz, ly + 0.3);
        if (f !== null && (g === null || f > g)) g = f;
      }
      if (g === null) return `fell off her at t=${t.toFixed(1)}, her frame (${lx.toFixed(1)}, ${ly.toFixed(1)}, ${lz.toFixed(1)})`;
      if (ly < WATERLINE) return `in the sea at t=${t.toFixed(1)}`;
      if (onGround) worst = Math.max(worst, Math.abs(ly - g));
      if (worst > 0.2) return `standing ${worst.toFixed(2)} off her floor at t=${t.toFixed(1)}, her (${lx.toFixed(1)}, ${ly.toFixed(2)}, ${lz.toFixed(1)}), floor ${g}`;
    }
    return null;
  }
  // Standing still at the landing through a whole round (calls, the capes, every turn), from three different starts
  for (const from of [0, ROUND / 3, (ROUND * 2) / 3]) {
    const r = ride('landing', false, ROUND / 3, from);
    if (r) fail(`a walker standing on the landing: ${r}`);
  }
  // Wandering the deck for a third of a round, from the crown and from the brow
  for (const [spot, from] of [['agnes', 100], ['hep', 1900], ['longRoom', 3000]] as const) {
    const r = ride(spot, true, ROUND / 6, from);
    if (r) fail(`a walker wandering from ${spot}: ${r}`);
  }
  console.log('3. walkers carried: standing a round from three starts, wandering from three places');
}

// ---------------------------------------------------------------- 4. her people's posts, and the way to each
{
  const air = (x: number, y: number, z: number) => !solidLocal(x + 0.5, y + 0.5, z + 0.5);
  const stand = (x: number, y: number, z: number) => solidLocal(x + 0.5, y - 0.5, z + 0.5) && air(x, y, z) && air(x, y + 1, z);
  for (const [name, [sx, sy, sz]] of Object.entries(SPOTS)) {
    if (name === 'swim') continue;
    const x = Math.floor(sx), y = Math.floor(sy + 0.01), z = Math.floor(sz);
    if (!stand(x, y, z)) fail(`spot ${name} (${sx}, ${sy}, ${sz}): no floor under it or no room to stand (below ${blockAt(x, y - 1, z)}, at ${blockAt(x, y, z)}, above ${blockAt(x, y + 1, z)})`);
  }
  // Walk from the landing: a cell is a place to stand; step to a neighbour on the level, one up (with headroom to
  // step), or down any drop of up to four
  const key = (x: number, y: number, z: number) => `${x},${y},${z}`;
  const [lx0, ly0, lz0] = SPOTS.landing.map(Math.floor) as [number, number, number];
  const seen = new Set<string>([key(lx0, ly0, lz0)]), q: [number, number, number][] = [[lx0, ly0, lz0]];
  while (q.length) {
    const [x, y, z] = q.pop()!;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, nz = z + dz;
      if (nx < -PX || nz < -PZ || nx >= GX - PX || nz >= GZ - PZ) continue;
      const tries: number[] = [];
      if (stand(nx, y, nz)) tries.push(y);
      if (stand(nx, y + 1, nz) && air(x, y + 2, z)) tries.push(y + 1);
      for (let d = 1; d <= 4; d++) if (air(nx, y, nz) && air(nx, y + 1, nz) && stand(nx, y - d, nz)) { tries.push(y - d); break; }
      for (const ny of tries) { const k = key(nx, ny, nz); if (!seen.has(k)) { seen.add(k); q.push([nx, ny, nz]); } }
    }
  }
  const unreached: string[] = [];
  for (const [name, [sx, sy, sz]] of Object.entries(SPOTS)) {
    if (name === 'swim') continue;
    if (!seen.has(key(Math.floor(sx), Math.floor(sy + 0.01), Math.floor(sz)))) unreached.push(name);
  }
  console.log(`4. ${Object.keys(SPOTS).length - 1} places aboard; ${seen.size} places to stand reachable from the landing`);
  if (unreached.length) fail(`not reachable on foot from the landing: ${unreached.join(', ')}`);
  // The landing's steps from the sea: a swimmer at the waterline can climb out (two blocks, as Player.climbOut)
  const [wx, , wz] = SPOTS.swim;
  let climb = false;
  for (let z = Math.floor(wz); z > Math.floor(wz) - 6 && !climb; z--) for (let h = 0; h <= 2; h++) if (stand(Math.floor(wx), WATERLINE + h, z)) { climb = true; break; }
  if (!climb) fail('no step a swimmer can climb out onto at the landing');
}

// ---------------------------------------------------------------- 5. In Morrow all the way round
{
  // Wherever you stand on her (her shell's corners and her landing), the game puts you in Morrow, by a Morrow region's name
  let out = 0, strip = 0, firstOut = '';
  const corners = [[0, 0], [60, 0], [-60, 0], [0, 44], [0, -44], [42, 31], [-42, 31], [42, -31], [-42, -31], [SPOTS.landing[0], SPOTS.landing[2]]];
  for (let t = 0; t < ROUND; t += 4) {
    const p = gammerPose(t);
    for (const [lx, lz] of corners) {
      const [x, , z] = toWorld(p, lx, 0, lz);
      if (!inMorrow(x)) strip++;
      if (landAt(x, z) !== 'morrow' || !REGION_INFO[regionAt(x, z).a]) { out++; if (!firstOut) firstOut = `t=${t} (${x.toFixed(0)}, ${z.toFixed(0)}): ${landAt(x, z)}, ${regionAt(x, z).a}`; }
    }
  }
  console.log(`5. in Morrow all round: ${strip} of her points pass through Morrow's waters west of its edge`);
  if (out) fail(`${out} points of her outside Morrow, first ${firstOut}`);
}

console.log(fails ? `Gammer: ${fails} failure(s).` : 'Gammer: all checks pass.');
if (fails) process.exitCode = 1;
void courseAt; void GY;
