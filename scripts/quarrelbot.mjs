// Plays the Quarrel (server/quarrel.mjs) with nobody in it but the village and one player who stands about, and again with one who fights:
// how long a match goes, how close it is, and that nobody's stuck. `node scripts/quarrelbot.mjs`
import { BLOCKS, FIELD, POSTS, quarrelInit } from '../server/quarrel.mjs';
const N = 100;
for (const kind of ['idle', 'fights', 'fights well']) {
  let secs = 0, won = 0, gap = 0, kos = 0, stuck = 0, inside = 0, timed = 0, myKos = 0, turns = 0, close = 0;
  for (let k = 0; k < N; k++) {
    let t = 0, end = null, side = 0, down = 0, hp = 1, swing = 0, front = -1; const foes = new Map(); const was = new Map();
    const me = { id: 1, name: 'You', x: FIELD.x, z: FIELD.z, ws: 0 }, players = new Map([[1, me]]);
    const q = quarrelInit({ byHand: true, players, now: () => t * 1000, send: (_w, m) => {
      if (m.t === 'qStart') { side = m.side; me.x = m.x; me.z = m.z; }
      if (m.t === 'qEnd') end = m;
      if (m.t === 'qHurt' && !down) { hp -= m.power; if (hp <= 0) { down = 1; q.handle(me, { t: 'qDown' }); } }
      if (m.t === 'qUp') { down = 0; hp = 1; me.x = FIELD.x; me.z = FIELD.z + (side ? 30 : -30); }
      if (m.t === 'qBoard') for (const [id, s, , d] of m.f) if (id !== 1) foes.set(id, { s, d });
      if (m.t === 'qRows') for (const r of m.p) { const f = foes.get(r[0]); if (f) { f.x = r[1]; f.z = r[2]; } }
    } });
    q.handle(me, { t: 'qJoin' });
    while (!end && t < 700) {
      t += 0.15; q.step(0.15); const m = q.state();
      if (!m) continue;
      const fr = Math.abs(m.score[0] - m.score[1]) < 8 ? front : m.score[0] > m.score[1] ? 0 : 1; if (fr !== front) { if (front >= 0) turns++; front = fr; }
      if (kind !== 'idle' && !down && m.count <= 0) {
        hp = Math.min(1, hp + 0.004); q.handle(me, { t: 'qHp', frac: hp });
        let best = null, bd = 1e9; for (const f of m.f.values()) if (f.side !== side && !(f.down > 0)) { const d = Math.hypot(f.x - me.x, f.z - me.z); if (d < bd) { bd = d; best = f; } }
        const want = best && bd < 12 ? best : { x: FIELD.x, z: FIELD.z }, d = Math.hypot(want.x - me.x, want.z - me.z);
        if (d > 2.2) { me.x += ((want.x - me.x) / d) * 0.85; me.z += ((want.z - me.z) / d) * 0.85; }
        else if (want === best && (swing -= 0.15) <= 0) { swing = 0.8; q.handle(me, { t: 'qHit', to: best.id, power: kind === 'fights' ? 0.1 : 0.2 }); }
      }
      if (Math.round(t / 0.15) % 40 === 0) for (const f of m.f.values()) if (f.bot && m.count <= 0) {
        const p = was.get(f.id), onPost = POSTS.some((o) => Math.hypot(f.x - FIELD.x - o.x, f.z - FIELD.z - o.z) < 7);
        if (p && Math.hypot(p[0] - f.x, p[1] - f.z) < 0.4 && !onPost && !f.target && !(f.down > 0)) stuck++;
        if (BLOCKS.some(([x, z, r]) => Math.hypot(f.x - FIELD.x - x, f.z - FIELD.z - z) < r - 0.2)) inside++;
        was.set(f.id, [f.x, f.z]);
      }
    }
    if (!end) { console.log('a match never ended'); process.exit(1); }
    secs += t; won += end.won === side ? 1 : 0; gap += Math.abs(end.score[0] - end.score[1]); close += Math.abs(end.score[0] - end.score[1]) < 60 ? 1 : 0; kos += [...foes.keys()].length ? 1 : 0; myKos += end.kos; if (end.why === 'time') timed++;
  }
  console.log(`${kind}: ${Math.round(secs / N)} s a match, your side won ${won} of ${N}, ${Math.round(gap / N)} points between them, ${close} close, the lead changed ${(turns / N).toFixed(1)} times, ${timed} went to time, ${(myKos / N).toFixed(1)} put down by you, stuck ${stuck}, in a rick ${inside}`);
}
