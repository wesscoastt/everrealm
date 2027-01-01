// The Quarrel (owner's approved list, 2026-10-24: "a 5v5 objective battleground"). A field at Nether Quarrel with three posts on it, the
// Pound, the Cart and the Mill. The Uppers and the Downers, the two ends of one village, have been fighting over them every Shrovetide for
// two hundred years, over a cow. Five a side. A post pays its side a point a second while it's held; somebody put on their back is worth
// five; first to four hundred, or whoever's ahead when the bell goes.
//
// Join from anywhere and you're fetched. Whoever's waiting is put on sides (a group stays together), and the village fills the empty
// places, so there's always a match. Anybody who joins while one's going takes a villager's place. Nobody dies, and nothing's lost.
//
// The match lives here: who's on which side, the posts, the score, the villagers and what they're thinking. A player's health is their own
// game's business, as in the duels and the war (server/arena.mjs, war.mjs): a blow's a share of a life. The villagers' is kept here. This
// file has nothing of the server's in it, so a game that's not on a realm runs its own (src/game/Quarrel.ts), and scripts/quarrelbot.mjs
// plays a hundred of them in a second.
//
// From a game:  qJoin {}   qLeave {}   qHit { to, power }   qHp { frac }   qDown { by }
// To a game:    qWait { n, secs }   qStart { side, at, sides, names }   qBoard { … }   qHurt { from, power }   qUp {}   qKo { who, by }
//               qPost { i, side }   qSides { sides, names }   qEnd { won, score, kos, downs, held, why }   qAsk { name }: one of your group
//               has gone; are you coming?   And the villagers, who only the players in the match are told about: qIn { player }, qRows { p },
//               qOut { id }. A game draws those itself, so they're never counted or clicked on as players.

/** The field, in the game's coordinates: its middle and the height of the grass (world/sites.ts lays it out from the same numbers). */
export const FIELD = { x: -300, z: 1046, y: 22, hw: 44, hd: 34 };
export const SIDES = [{ name: 'Uppers', colour: '#c8402e' }, { name: 'Downers', colour: '#3a72b8' }];
export const POSTS = [{ id: 'pound', name: 'the Pound', x: -28, z: 0 }, { id: 'cart', name: 'the Cart', x: 0, z: 0 }, { id: 'mill', name: 'the Mill', x: 28, z: 0 }];
/** Where each side starts and gets up again. */
export const ENDS = [{ x: 0, z: -30 }, { x: 0, z: 30 }];
/** What's in the way out there, as rounds: the ricks, the oaks, the cow's pen, the mill, and the Cart itself (world/sites.ts, buildQuarrel, builds them on these). */
export const BLOCKS = [[-14, -13, 2.6], [14, 13, 2.6], [14, -13, 2.6], [-14, 13, 2.6], [0, -17, 2.4], [0, 17, 2.4], [-31, -20, 2], [31, 20, 2], [31, -20, 2], [-31, 20, 2], [-39, 0, 4.2], [39, 0, 4.4], [0, 0, 1.5]];
export const GOAL = 400, LONGEST = 480, SIDE = 5, RING = 6, KO = 5, DOWN = 8, COUNT = 8, WAIT = 20;
/** What evens a match up: the points that count as well ahead, how much harder the village fights for it, and the seconds more or less on your back. */
const EVEN = 80, PULL = 0.5, REST = 3;
const REACH = 32, MOST = 0.35, TICK = 0.15, BOT0 = 9_000_000;

const NAMES = ['Wilf Upcott', 'Hetty Brade', 'Old Sim Yarrow', 'Nell Gudgeon', 'Tom Fettle', 'Bess Mallet', 'Dob Harker', 'Joan Tippet', 'Ned Ruddle', 'Meg Oram', 'Hal Spurway', 'Kitty Vane', 'Jem Cobbold', 'Sukey Rudge', 'Will Pottinger', 'Ann Quill'];
const SKINS = ['#e2b894', '#d8a882', '#c88a62', '#a8704a', '#e8c4a0', '#7a5038'], HAIRS = ['#3a2418', '#8a5a2a', '#c8a060', '#9a948c', '#7a3a1e', '#1e1a16'];

export function quarrelInit({ players, send, groupOf = () => null, log = () => {}, now = () => Date.now(), rnd = Math.random, byHand = false, wait = WAIT }) {
  let queue = []; // { id, at }
  let m = null;   // the match
  let bots = 0;

  const inMatch = (id) => m?.f.get(id);
  /**
   * How far ahead a side is, from -1 to 1 (a hundred points is all of it). It pulls a match back together: the villagers of the side that's
   * behind put their backs into it, the ones who are winning slack off, and everybody who's behind gets up sooner. A player's own blows
   * count the same whatever the score.
   */
  const ahead = (side) => Math.max(-1, Math.min(1, (m.score[side] - m.score[1 - side]) / EVEN));
  const effort = (side) => 1 - ahead(side) * PULL;
  const each = (fn) => { if (m) for (const f of m.f.values()) if (!f.bot) { const p = players.get(f.id); if (p) fn(p, f); } };
  const all = (msg) => each((p) => send(p.ws, msg));
  const names = () => Object.fromEntries([...m.f.values()].map((f) => [f.id, f.name]));
  const sides = () => [0, 1].map((s) => [...m.f.values()].filter((f) => f.side === s).map((f) => f.id));
  const spot = (side, i) => ({ x: FIELD.x + (i - 2) * 3, z: FIELD.z + ENDS[side].z });

  function villager(side, i) {
    const n = bots++, id = BOT0 + (n % 900000), p = spot(side, i), pick = (l) => l[Math.floor(rnd() * l.length)];
    const taken = new Set([...m.f.values()].map((f) => f.name));
    const name = pick(NAMES.filter((x) => !taken.has(x)));
    const look = { frame: /^(Hetty|Nell|Bess|Joan|Meg|Kitty|Sukey|Ann)/.test(name) ? 'f' : 'm', skin: pick(SKINS), hair: pick(HAIRS), hairStyle: Math.floor(rnd() * 5), eyes: '#4a3a2a', tunic: SIDES[side].colour, trim: '#efe6d0', trousers: '#4a4034', boots: '#2a1e14', build: 0.92 + rnd() * 0.25, age: rnd() * 0.7 };
    return { id, bot: true, name, side, look, hp: 1, x: p.x, z: p.z, yaw: side ? Math.PI : 0, anim: 'idle', down: 0, goal: 1, think: rnd(), swing: 1 + rnd(), hurt: 0, by: 0, kos: 0, downs: 0, held: 0, speed: 4.4 + rnd() * 0.7, arm: 0.075 + rnd() * 0.035 };
  }
  const asPlayer = (f) => ({ id: f.id, name: f.name, look: f.look, x: f.x, y: FIELD.y, z: f.z, yaw: f.yaw, anim: f.anim, held: 'sword', mount: null });
  const row = (f) => [f.id, +f.x.toFixed(2), +f.z.toFixed(2), +f.yaw.toFixed(2), f.anim];

  function seat(p, side) {
    const f = { id: p.id, bot: false, name: p.name, side, hp: 1, x: p.x, z: p.z, yaw: 0, down: 0, hurt: 0, by: 0, kos: 0, downs: 0, held: 0, last: 0, far: 0 };
    m.f.set(p.id, f);
    return f;
  }
  function greet(p, f, i) {
    const at = spot(f.side, i);
    send(p.ws, { t: 'qStart', side: f.side, at: Math.max(0, m.count), x: at.x, z: at.z, sides: sides(), names: names() });
    for (const b of m.f.values()) if (b.bot) send(p.ws, { t: 'qIn', player: asPlayer(b) });
  }

  function begin() {
    const come = queue.map((q) => players.get(q.id)).filter(Boolean).slice(0, SIDE * 2);
    queue = queue.filter((q) => players.has(q.id) && !come.some((p) => p.id === q.id));
    if (!come.length) return;
    m = { f: new Map(), posts: POSTS.map(() => ({ owner: -1, hold: 0 })), score: [0, 0], count: COUNT, left: LONGEST, over: 0, board: 0 };
    // Groups first, each to whichever side has fewer; then everyone else the same way
    const units = [], seen = new Set();
    for (const p of come) { if (seen.has(p.id)) continue; const g = (groupOf(p) ?? [p.id]).filter((id) => come.some((q) => q.id === id)); for (const id of g) seen.add(id); units.push(g); }
    units.sort((a, b) => b.length - a.length);
    const n = [0, 0], first = rnd() < 0.5 ? 0 : 1;
    for (const u of units) for (const id of u) { let s = n[first] <= n[1 - first] ? first : 1 - first; const mate = u.map((x) => m.f.get(x)).find(Boolean); if (mate && n[mate.side] < SIDE) s = mate.side; seat(players.get(id), s); n[s]++; }
    for (const s of [0, 1]) for (let i = n[s]; i < SIDE; i++) { const b = villager(s, i); m.f.set(b.id, b); }
    const at = [0, 0]; each((p, f) => greet(p, f, at[f.side]++));
    board();
    log(`quarrel: ${come.map((p) => p.name).join(', ')} and ${SIDE * 2 - come.length} of the village`);
  }

  function board() {
    all({ t: 'qBoard', count: Math.ceil(m.count), left: Math.ceil(m.left), score: m.score.map(Math.floor), posts: m.posts.map((p) => [p.owner, +p.hold.toFixed(2)]), f: [...m.f.values()].map((f) => [f.id, f.side, +f.hp.toFixed(2), f.down > 0 ? Math.ceil(f.down) : 0, f.kos]) });
  }

  function finish(won, why) {
    each((p, f) => {
      send(p.ws, { t: 'qEnd', won, side: f.side, score: m.score.map(Math.floor), kos: f.kos, downs: f.downs, held: Math.round(f.held), why });
      void p;
    });
    log(`quarrel: ${SIDES[won].name} by ${m.score.map(Math.floor).join(' to ')}`);
    m = null;
  }

  function knock(f, by) {
    if (f.down > 0) return;
    f.hp = 0; f.down = DOWN + ahead(f.side) * REST; f.downs++; f.anim = 'dead';
    const b = inMatch(by);
    if (b && b.side !== f.side) { b.kos++; m.score[b.side] += KO; }
    all({ t: 'qKo', who: f.id, by: b?.id ?? 0 });
  }

  /** Someone's gone: a villager takes their place where they stood, unless there's nobody left to play for. */
  function quit(id) {
    queue = queue.filter((q) => q.id !== id);
    const f = inMatch(id); if (!f || f.bot) return;
    m.f.delete(id);
    if (![...m.f.values()].some((x) => !x.bot)) { m = null; return; }
    const b = villager(f.side, 2); b.x = f.x; b.z = f.z; m.f.set(b.id, b);
    all({ t: 'qIn', player: asPlayer(b) });
    all({ t: 'qSides', sides: sides(), names: names() });
  }

  function handle(me, msg) {
    switch (msg.t) {
      case 'qJoin': {
        if (inMatch(me.id) || queue.some((q) => q.id === me.id)) return true;
        // (whoever's in a group with them is asked along)
        for (const id of groupOf(me) ?? []) { const p = players.get(id); if (p && p !== me && !inMatch(id) && !queue.some((q) => q.id === id)) send(p.ws, { t: 'qAsk', name: me.name }); }
        if (m && m.left > 45) {
          // One's going: in for a villager, on whichever side has fewer players
          const real = [0, 1].map((s) => [...m.f.values()].filter((f) => !f.bot && f.side === s).length);
          const mate = (groupOf(me) ?? []).map((id) => m.f.get(id)).find((f) => f && !f.bot);
          const want = mate && real[mate.side] < SIDE ? mate.side : real[0] <= real[1] ? 0 : 1;
          const out = [...m.f.values()].find((f) => f.bot && f.side === want) ?? [...m.f.values()].find((f) => f.bot);
          if (out) {
            m.f.delete(out.id); all({ t: 'qOut', id: out.id });
            greet(me, seat(me, out.side), 2);
            all({ t: 'qSides', sides: sides(), names: names() });
            return true;
          }
        }
        queue.push({ id: me.id, at: now() });
        send(me.ws, { t: 'qWait', n: queue.length, secs: wait });
        return true;
      }
      case 'qLeave': quit(me.id); send(me.ws, { t: 'qWait', n: 0, secs: 0 }); return true;
      case 'qHit': {
        const a = inMatch(me.id), b = inMatch(Number(msg.to)), power = Number(msg.power);
        if (!a || !b || a.side === b.side || a.down > 0 || b.down > 0 || m.count > 0 || !(power > 0 && power <= 2)) return true;
        if (Math.hypot(b.x - a.x, b.z - a.z) > REACH) return true;
        const t = now(); if (t - a.last < 180) return true; a.last = t;
        const hit = Math.min(MOST, power); b.hurt = 6; b.by = a.id;
        if (b.bot) { b.hp -= hit; b.foe = a.id; if (b.hp <= 0) knock(b, a.id); }
        else { const p = players.get(b.id); if (p) send(p.ws, { t: 'qHurt', from: a.id, power: hit }); }
        return true;
      }
      case 'qHp': { const f = inMatch(me.id), v = Number(msg.frac); if (f && !(f.down > 0) && v >= 0 && v <= 1) f.hp = Math.max(0.01, v); return true; }
      case 'qDown': { const f = inMatch(me.id); if (f) knock(f, f.by); return true; }
    }
    return false;
  }

  const FX = FIELD.x, FZ = FIELD.z;
  function think(f) {
    let foe = null, near = 11;
    for (const o of m.f.values()) if (o.side !== f.side && !(o.down > 0)) { const d = Math.hypot(o.x - f.x, o.z - f.z) - (o.id === f.foe ? 4 : 0); if (d < near) { near = d; foe = o; } }
    f.target = foe && Math.hypot(foe.x - f.x, foe.z - f.z) < 14 ? foe : null;
    let best = -1e9;
    m.posts.forEach((p, i) => {
      const mine = p.owner === f.side, held = mine && p.hold * (f.side ? -1 : 1) > 0.95;
      let going = 0, them = 0;
      for (const o of m.f.values()) { if (o === f || o.down > 0) continue; const d = Math.hypot(o.x - FX - POSTS[i].x, o.z - FZ - POSTS[i].z); if (o.side === f.side) going += o.bot ? (o.goal === i ? 1 : 0) : d < RING + 4 ? 1 : 0; else if (d < RING + 3) them++; }
      const v = -Math.hypot(f.x - FX - POSTS[i].x, f.z - FZ - POSTS[i].z) / 14 - going * 1.1 + (held ? 0 : 2.6) + (mine && them ? 2.2 : 0) + (f.goal === i ? 0.7 : 0) + rnd() * 0.8;
      if (v > best) { best = v; f.goal = i; }
    });
  }
  function move(f, dt) {
    f.think -= dt; if (f.think <= 0) { f.think = 0.5 + rnd() * 0.4; think(f); }
    if (f.target && f.target.down > 0) f.target = null;
    const post = POSTS[f.goal], ring = (f.id % 7) * 0.9;
    let gx = FX + post.x + Math.cos(ring) * 2.6, gz = FZ + post.z + Math.sin(ring) * 2.6, stop = 0.6;
    if (f.target) { gx = f.target.x; gz = f.target.z; stop = 2.1; }
    const dx = gx - f.x, dz = gz - f.z, d = Math.hypot(dx, dz);
    if (f.swing > 0) f.swing -= dt;
    if (d > stop) {
      const step = Math.min(d - stop + 0.05, f.speed * dt);
      // Round whatever's between here and there: along the edge of the nearest rick in the way, by the shorter side
      let ux = dx / d, uz = dz / d, nearest = 1e9;
      const hx = ux, hz = uz;
      for (const [bx, bz, r] of BLOCKS) {
        const cx = FX + bx - f.x, cz = FZ + bz - f.z, R = r + 0.9, along = cx * hx + cz * hz, side = cx * hz - cz * hx, cd = Math.hypot(cx, cz);
        if (along < 0 || along > d + R || Math.abs(side) > R || cd > nearest) continue;
        nearest = cd;
        const turn = cd > R ? Math.asin(R / cd) : Math.PI / 2 + (R - cd), to = Math.atan2(cz, cx) + (side > 0 ? 1 : -1) * turn;
        ux = Math.cos(to); uz = Math.sin(to);
      }
      let nx = f.x + ux * step, nz = f.z + uz * step;
      for (const o of m.f.values()) if (o !== f && o.bot && !(o.down > 0)) { const ox = nx - o.x, oz = nz - o.z, od = Math.hypot(ox, oz); if (od < 1.1) { nx += (ox / (od || 1)) * 0.12; nz += (oz / (od || 1)) * 0.12; } }
      f.x = nx; f.z = nz; f.yaw = Math.atan2(ux, uz); f.anim = 'run';
    } else {
      f.anim = f.swing > 1.05 ? 'attack' : 'idle';
      if (f.target) {
        f.yaw = Math.atan2(dx, dz);
        if (f.swing <= 0) {
          f.swing = 1.4 + rnd() * 0.5; f.anim = 'attack';
          const t = f.target, hit = f.arm * (0.8 + rnd() * 0.5) * effort(f.side); t.hurt = 6; t.by = f.id;
          if (t.bot) { t.hp -= hit * 1.25; if (t.hp <= 0) knock(t, f.id); }
          else { const p = players.get(t.id); if (p) send(p.ws, { t: 'qHurt', from: f.id, power: hit }); }
        }
      }
    }
  }

  function step(dt) {
    if (!m) {
      queue = queue.filter((q) => players.has(q.id));
      if (queue.length && (queue.length >= SIDE * 2 || now() - Math.min(...queue.map((q) => q.at)) > wait * 1000)) begin();
      return;
    }
    each((p, f) => { f.x = p.x; f.z = p.z; });
    for (const f of [...m.f.values()]) if (!f.bot && !players.has(f.id)) quit(f.id);
    if (!m) return;
    m.board -= dt;
    if (m.count > 0) { m.count -= dt; if (m.board <= 0) { m.board = 0.5; board(); } return; }
    m.left -= dt;
    for (const f of [...m.f.values()]) {
      if (f.down > 0) {
        f.down -= dt;
        if (f.down <= 0) { f.down = 0; f.hp = 1; f.foe = 0; if (f.bot) { const s = spot(f.side, f.id % 5); f.x = s.x; f.z = s.z; f.anim = 'idle'; } else { const p = players.get(f.id); if (p) send(p.ws, { t: 'qUp' }); } }
        continue;
      }
      f.hurt = Math.max(0, f.hurt - dt);
      if (!f.bot) continue;
      if (!f.hurt) f.hp = Math.min(1, f.hp + 0.05 * dt);
      move(f, dt);
    }
    m.posts.forEach((p, i) => {
      const n = [0, 0];
      for (const f of m.f.values()) if (!(f.down > 0) && Math.hypot(f.x - FX - POSTS[i].x, f.z - FZ - POSTS[i].z) < RING) n[f.side]++;
      const net = Math.max(-3, Math.min(3, n[0] - n[1]));
      if (net) p.hold = Math.max(-1, Math.min(1, p.hold + (net * dt) / 9));
      const was = p.owner;
      if (p.hold >= 1) p.owner = 0; else if (p.hold <= -1) p.owner = 1; else if ((p.owner === 0 && p.hold <= 0) || (p.owner === 1 && p.hold >= 0)) p.owner = -1;
      if (p.owner !== was && p.owner >= 0) { all({ t: 'qPost', i, side: p.owner }); }
      if (p.owner >= 0) { m.score[p.owner] += dt; for (const f of m.f.values()) if (f.side === p.owner && !(f.down > 0) && Math.hypot(f.x - FX - POSTS[i].x, f.z - FZ - POSTS[i].z) < RING) f.held += dt; }
    });
    const rows = [...m.f.values()].filter((f) => f.bot).map(row);
    all({ t: 'qRows', p: rows });
    if (m.board <= 0) { m.board = 0.5; board(); }
    const [a, b] = m.score;
    if (a >= GOAL || b >= GOAL) finish(a >= b ? 0 : 1, 'goal');
    else if (m.left <= 0) finish(a >= b ? 0 : 1, 'time');
  }

  const clock = !byHand ? setInterval(() => step(TICK), TICK * 1000) : null;
  clock?.unref?.();
  return { handle, leave: (p) => quit(p.id), step, stop: () => { if (clock) clearInterval(clock); }, state: () => m };
}
