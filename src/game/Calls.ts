import * as THREE from 'three';
import { ANOTHER, CALL_BY_ID, type Call } from '../data/calls';
import { ENEMIES } from '../data/gameplay';
import { callPay, DAYS_WORK, drawBoard, HOW, jobDay, jobKind, jobPay, NAME_EVERY, PACKET_EVERY, packetPay, PERKS, rankBefore, TRADE_BY_ID, TRADE_RANK_AT, TRADES, type BoardJob, type JobBoard, type TradeId } from '../data/jobs';
import { Enemy } from '../entities/Enemy';
import type { Npc } from '../entities/Npc';
import { B } from '../world/blocks';
import type { VoxelWorld } from '../world/VoxelWorld';
import { choreMesh } from './Tasks';

// Your trade (data/jobs.ts) and the calls that come with it (data/calls.ts): today's board, what's under way, what it pays, and how you rise. The people's side of it
// is in data/content/tradeCalls.ts, and the line that opens it is added by Game.nodeOptions from talk() here.

export interface CallsHost {
  scene: THREE.Scene; voxels: VoxelWorld; player(): THREE.Vector3;
  flag(k: string): unknown; setFlag(k: string, v: unknown): void;
  npc(id: string): Npc | undefined;
  /** You've been to the land somebody lives in, and they're about. */
  known(n: Npc): boolean;
  /** Somebody else's story has hold of them just now. */
  busy(id: string): boolean;
  level(): number; who(): string;
  marks(n: number): void; give(id: string, n: number): void; xp(t: TradeId, n: number): void; itemName(id: string): string; present(n: Npc, k: number): string;
  addEnemy(e: Enemy): void; removeEnemy(e: Enemy): void;
  say(t: string): void; banner(t: string, s: string): void; sfx(n: string): void; save(): void; changed(): void;
}
interface Live { id: string; spots: { mesh: THREE.Group; pos: THREE.Vector3 }[]; foes: Enemy[]; n: number }
/** How near somebody has to be to hear you play. */
const HEARD = 15;

export class Calls {
  private live: Live | null = null;
  private clock = 0;
  private look = 0;
  constructor(private host: CallsHost) {}

  // ---------------------------------------------------------------- The trade
  trade(): TradeId | null { const t = this.host.flag('trade'); return typeof t === 'string' && t in TRADE_BY_ID ? (t as TradeId) : null; }
  done(t: TradeId): number { return Number(this.host.flag('tradeDone:' + t) ?? 0); }
  /** The rank you've been given (or, from before ranks were given, had earned). */
  rank(t: TradeId): number { const up = this.host.flag('tradeUp:' + t); return typeof up === 'number' ? up : rankBefore(this.done(t)); }
  /** You've done enough for the next, and its master hasn't told you yet. */
  due(t: TradeId): boolean { const r = this.rank(t); return r < 4 && this.done(t) >= TRADE_RANK_AT[r + 1]; }
  name(t: TradeId): number { return Math.max(0, Number(this.host.flag('tradeName:' + t) ?? 0)); }
  days(t: TradeId): number { return Number(this.host.flag('tradeDays:' + t) ?? 0); }
  /** What your rank's worth in the trade you follow: a share, or nothing. */
  perk(t: TradeId): number { return this.trade() === t ? PERKS[this.rank(t)] / 100 : 0; }

  take(t: TradeId): boolean {
    if (!TRADE_BY_ID[t] || this.trade() === t) return false;
    this.keepRank(t); this.close();
    this.host.setFlag('trade', t); this.host.setFlag('jobBoard', undefined);
    this.board(); this.host.save(); this.host.changed();
    return true;
  }
  private keepRank(t: TradeId): void { if (typeof this.host.flag('tradeUp:' + t) !== 'number') this.host.setFlag('tradeUp:' + t, rankBefore(this.done(t))); }
  /** Made up a rank, by the trade's master, to your face. */
  promote(t: TradeId): void {
    if (!this.due(t)) return;
    const r = this.rank(t) + 1, d = TRADE_BY_ID[t];
    this.host.setFlag('tradeUp:' + t, r);
    this.host.banner(d.ranks[r], `${d.perk.replace('{n}', String(PERKS[r]))}, as long as it’s your trade`);
    this.host.sfx('levelUp'); this.host.save(); this.host.changed();
  }
  /** What's been left with your master for you, from somebody you let off. */
  gift(t: TradeId): { from: string; item: string } | null { const g = this.host.flag('tradeGift:' + t) as { from: string; item: string } | undefined; return g ?? null; }
  takeGift(t: TradeId): void { const g = this.gift(t); if (!g) return; this.host.setFlag('tradeGift:' + t, undefined); this.host.give(g.item, 2); this.host.save(); this.host.changed(); }

  // ---------------------------------------------------------------- The board
  private count = (k: string) => Number(this.host.flag('n:' + k) ?? 0);
  private can = (c: Call): boolean => {
    for (const id of [c.who, c.to]) { if (!id) continue; const n = this.host.npc(id); if (!n || !this.host.known(n)) return false; }
    return !c.foe || ENEMIES[c.foe.type].level <= this.host.level() + 5;
  };
  /** Today's board for your trade, put up fresh the first time it's asked for each day. */
  board(): JobBoard | null {
    const t = this.trade(); if (!t) return null;
    const b = this.host.flag('jobBoard') as JobBoard | undefined, day = jobDay();
    if (b && b.v === 2 && b.day === day && b.trade === t) return b;
    this.keepRank(t); this.close();
    const fresh = drawBoard(t, day, this.rank(t), this.can, (this.host.flag('callDay') as Record<string, number> | undefined) ?? {}, this.count, this.host.who());
    this.host.setFlag('jobBoard', fresh);
    return fresh;
  }
  job(id: string): BoardJob | undefined { return this.board()?.jobs.find((j) => j.c === id); }
  pay(j: BoardJob): number { const r = this.rank(this.trade()!); return j.c ? callPay(r) : jobPay(r); }
  have(j: BoardJob): number { return j.c ? (j.done ? 1 : 0) : Math.max(0, Math.min(j.need, this.count(j.counter!) - j.base)); }
  private put(b: JobBoard): void { this.host.setFlag('jobBoard', { ...b, jobs: [...b.jobs] }); }

  /** On with a call: 1 once you've said you will, 2 once there's only the telling. */
  step(id: string, s: number): void {
    const b = this.board(), j = b?.jobs.find((q) => q.c === id); if (!b || !j || j.done || (j.s ?? 0) >= s) return;
    j.s = s; if (s === 1) j.k = 0;
    this.put(b); this.host.save(); this.host.changed();
  }
  /** A call settled, one way or another. */
  settle(id: string, how: string): void {
    const b = this.board(), j = b?.jobs.find((q) => q.c === id), c = CALL_BY_ID[id]; if (!b || !j || j.done || !c) return;
    j.how = how; if (this.live?.id === id) this.close();
    this.host.setFlag('callDay', { ...((this.host.flag('callDay') as Record<string, number> | undefined) ?? {}), [id]: b.day });
    if (how === 'kind' || how === 'sharp') {
      const was = this.name(b.trade), now = Math.max(0, was + (how === 'kind' ? 1 : -1)); this.host.setFlag('tradeName:' + b.trade, now);
      if (how === 'kind' && now > was && now % NAME_EVERY === 0) {
        const n = this.host.npc(c.who); if (n) { this.host.setFlag('tradeGift:' + b.trade, { from: n.def.name, item: this.host.present(n, now) }); this.host.say(`Somebody’s left something for you with ${TRADE_BY_ID[b.trade].master[1]}.`); }
      }
    }
    this.finish(b, j, c.name, Math.round(this.pay(j) * (HOW[how] ?? 1)));
  }
  private finish(b: JobBoard, j: BoardJob, what: string, pay: number): void {
    const t = TRADE_BY_ID[b.trade], due = this.due(b.trade);
    j.done = true; this.put(b);
    this.host.marks(pay); this.host.xp(b.trade, j.c ? 2 : 1);
    this.host.setFlag('tradeDone:' + t.id, this.done(t.id) + 1);
    this.host.say(`Job done: ${what}. ${pay} marks.`); this.host.sfx('coin');
    const n = b.jobs.filter((x) => x.done).length;
    if (n === DAYS_WORK) {
      const d = this.days(t.id) + 1; this.host.setFlag('tradeDays:' + t.id, d);
      if (d % PACKET_EVERY === 0) {
        const m = packetPay(this.rank(t.id)) + (t.packet.length ? 0 : 80); this.host.marks(m); for (const [id, k] of t.packet) this.host.give(id, k);
        this.host.banner('Wage packet', `${m} marks${t.packet.length ? `, and ${t.packet.map(([id, k]) => `${k} ${this.host.itemName(id)}`).join(' and ')}` : ''}`); this.host.sfx('quest');
      } else this.host.say(`That’s a day’s work. ${PACKET_EVERY - (d % PACKET_EVERY)} more for a wage packet. Anything else on the board’s extra.`);
    } else if (n === b.jobs.length) this.host.say('That’s the board cleared. There’ll be more tomorrow.');
    if (!due && this.due(t.id)) this.host.banner('A word, when you’ve a minute', t.master[1]);
    this.host.save(); this.host.changed();
  }
  /** Anything that's been counted up, every couple of seconds. */
  tally(): void {
    for (const t of TRADES) if (this.done(t.id) && typeof this.host.flag('tradeUp:' + t.id) !== 'number') this.keepRank(t.id);
    const b = this.board(); if (!b) return;
    for (const j of b.jobs) if (!j.c && !j.done && this.count(j.counter!) - j.base >= j.need) this.finish(b, j, jobKind(b.trade, j.counter!)?.text.replace('{n}', String(j.need)).replace(/^./, (x) => x.toLowerCase()) ?? 'piecework', this.pay(j));
  }

  // ---------------------------------------------------------------- Out on a call
  /** What you could say to somebody about one, when they turn to you: the words on the button, and where it goes. */
  talk(npc: string): { text: string; next: string } | null {
    for (const j of this.trade() ? this.board()!.jobs : []) {
      const c = j.c && !j.done ? CALL_BY_ID[j.c] : null; if (!c) continue;
      const s = j.s ?? 0, end = { next: `jb_${c.id}_d` };
      if (npc === c.to && s === 1) return { text: `I’ve brought you ${c.thing ?? 'something'}.`, ...end };
      if (npc !== c.who) continue;
      if (s === 2) return { text: c.kind === 'bring' ? 'About what I brought you.' : c.kind === 'play' ? 'How was that?' : 'That’s done.', ...end };
      if (s === 0) return { text: `I’ve come about the card. “${c.name}.”`, next: `jb_${c.id}` };
    }
    return null;
  }
  mark(npc: string): string | undefined { const k = this.trade(); if (k && TRADE_BY_ID[k].master[0] === npc && (this.due(k) || this.gift(k))) return '?'; const t = this.talk(npc); return t && !this.host.busy(npc) ? (t.next.endsWith('_d') ? '?' : '!') : undefined; }
  /** Where a job is, and what to do there, for the page, the tracker and the map. */
  where(j: BoardJob): { p: THREE.Vector3; text: string; name: string } | null {
    const c = j.c && !j.done ? CALL_BY_ID[j.c] : null; if (!c) return null;
    const s = j.s ?? 0, n = this.host.npc(s === 1 && c.to ? c.to : c.who); if (!n) return null;
    const at = n.placed ? n.pos.clone() : new THREE.Vector3(n.def.schedule[0].at[0], 20, n.def.schedule[0].at[1]), who = n.def.name;
    if (s === 1 && c.foe) return { p: new THREE.Vector3(c.foe.at[0], at.y, c.foe.at[1]), name: c.name, text: (c.foe.n ?? 1) > 1 ? `Deal with what’s there (${j.k ?? 0} of ${c.foe.n})` : `Find ${c.foe.name}` };
    return { p: at, name: c.name, text: s === 0 ? `Go and see ${who}` : s === 2 ? `Tell ${who} it’s done` : c.kind === 'carry' ? `Take it to ${who}` : c.kind === 'play' ? `Play a tune where ${who} can hear it` : `${c.chore!.verb} (${j.k ?? 0} of ${c.chore!.n})` };
  }
  active(): { j: BoardJob; c: Call }[] { return this.trade() ? this.board()!.jobs.filter((j) => j.c && !j.done && (j.s ?? 0) > 0).map((j) => ({ j, c: CALL_BY_ID[j.c!] })) : []; }

  /** A tune's been played through. */
  heard(): void {
    for (const { j, c } of this.active()) { const n = c.kind === 'play' && j.s === 1 ? this.host.npc(c.who) : null; if (n?.placed && n.pos.distanceTo(this.host.player()) < HEARD) { this.step(c.id, 2); this.host.say(`${n.def.name} heard every note of that.`); } }
  }

  update(dt: number): void {
    this.clock += dt; this.look -= dt;
    const L = this.live;
    if (L) for (const s of L.spots) { const m = s.mesh.getObjectByName('mark'); if (m) { m.position.y = 1.6 + Math.sin(this.clock * 2.5 + s.pos.x) * 0.12; m.rotation.y += dt * 2; } }
    if (this.look > 0) return;
    this.look = 0.5;
    const P = this.host.player();
    if (L) {
      const c = CALL_BY_ID[L.id], j = this.job(L.id), [x, z] = this.at(c);
      if (!j || j.done || j.s !== 1 || Math.hypot(P.x - x, P.z - z) > 150) { this.close(); return; }
      const down = L.foes.filter((e) => !e.alive).length;
      if (down > L.n) { const b = this.board()!; j.k = (j.k ?? 0) + down - L.n; L.n = down; this.put(b); this.host.changed(); if (j.k >= (c.foe!.n ?? 1)) { const bodies = L.foes; L.foes = []; setTimeout(() => { for (const e of bodies) this.host.removeEnemy(e); }, 20_000); this.step(c.id, 2); this.host.sfx('quest'); } }
      return;
    }
    for (const { j, c } of this.active()) {
      if (j.s !== 1 || (!c.foe && !c.chore)) continue;
      const [x, z] = this.at(c); if (Math.hypot(P.x - x, P.z - z) > 95 || !this.host.voxels.isLoaded(x, z)) continue;
      const made: Live = { id: c.id, spots: [], foes: [], n: 0 };
      if (c.foe) for (let i = j.k ?? 0; i < (c.foe.n ?? 1); i++) {
        const e = new Enemy({ ...ENEMIES[c.foe.type], name: j.again ? ENEMIES[c.foe.type].name : c.foe.name }, x + i * 3, z + i, this.host.voxels);
        e.questTag = 'call:' + c.id; made.foes.push(e); this.host.addEnemy(e);
      } else for (let i = j.k ?? 0; i < c.chore!.n; i++) {
        const pos = this.ground(c, made.spots.map((s) => s.pos)); if (!pos) continue;
        const mesh = choreMesh(c.chore!.prop, i * 7.3 + x); mesh.position.copy(pos); mesh.rotation.y = i * 2.4;
        this.host.scene.add(mesh); made.spots.push({ mesh, pos });
      }
      // (nowhere to put it: they've done it themselves, sooner than you be stuck)
      if (!c.foe && !made.spots.length) { this.step(c.id, 2); continue; }
      if (c.chore && made.spots.length < c.chore.n - (j.k ?? 0)) { j.k = c.chore.n - made.spots.length; this.put(this.board()!); }
      this.live = made; return;
    }
  }
  private at(c: Call): [number, number] { return c.foe ? c.foe.at : [Math.floor(this.host.npc(c.who)!.def.schedule[0].at[0]), Math.floor(this.host.npc(c.who)!.def.schedule[0].at[1])]; }
  /** Open ground near whoever it's for, on a level with them, and not on top of another. */
  private ground(c: Call, taken: THREE.Vector3[]): THREE.Vector3 | null {
    const V = this.host.voxels, [cx, cz] = this.at(c), n = this.host.npc(c.who)!, y0 = n.placed && Math.hypot(n.pos.x - cx, n.pos.z - cz) < 12 ? n.pos.y : V.topSolid(cx, cz) + 1;
    for (let i = 0; i < 90; i++) {
      const a = (i * 2.399963) % (Math.PI * 2), d = 3 + (i % 30) * 0.42, x = Math.floor(cx + Math.cos(a) * d), z = Math.floor(cz + Math.sin(a) * d);
      if (!V.isLoaded(x, z)) continue;
      const y = V.topSolid(x, z); if (y < 0 || Math.abs(y + 1 - y0) > 2 || V.get(x, y + 1, z) !== B.Air || V.get(x, y + 2, z) !== B.Air) continue;
      let flat = true; for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (Math.abs(V.topSolid(x + ox, z + oz) - y) > 1) flat = false;
      const p = new THREE.Vector3(x + 0.5, y + 1, z + 0.5); if (flat && !taken.some((t) => t.distanceTo(p) < 2.6)) return p;
    }
    return null;
  }
  candidates(P: THREE.Vector3): { label: string; pos: THREE.Vector3; use: () => void }[] {
    const L = this.live, c = L && CALL_BY_ID[L.id].chore; if (!L || !c) return [];
    return L.spots.filter((s) => Math.hypot(P.x - s.pos.x, P.z - s.pos.z) < 2.2 && Math.abs(P.y - s.pos.y) < 2).map((s) => ({ label: c.verb, pos: s.pos.clone().setY(s.pos.y + 0.8), use: () => this.work(L, s) }));
  }
  private work(L: Live, s: Live['spots'][number]): void {
    const b = this.board(), j = this.job(L.id), c = CALL_BY_ID[L.id]; if (!b || !j || !L.spots.includes(s)) return;
    this.host.scene.remove(s.mesh); L.spots.splice(L.spots.indexOf(s), 1);
    j.k = (j.k ?? 0) + 1; this.put(b); this.host.sfx('pickup'); this.host.changed();
    if (!L.spots.length) { this.step(c.id, 2); this.host.sfx('quest'); }
  }
  close(): void {
    const L = this.live; if (!L) return; this.live = null;
    for (const s of L.spots) this.host.scene.remove(s.mesh);
    for (const e of L.foes) if (e.alive) this.host.removeEnemy(e);
  }

  // ---------------------------------------------------------------- The page
  view() {
    const cur = this.trade(), b = this.board(), P = this.host.player();
    const cards = (b?.jobs ?? []).map((j) => {
      const c = j.c ? CALL_BY_ID[j.c] : null, k = c ? null : jobKind(b!.trade, j.counter!), w = this.where(j), n = c ? this.host.npc(c.who) : null;
      return {
        call: !!c, name: c ? c.name : (k?.text ?? '').replace('{n}', String(j.need)), text: c ? (j.again && c.foe ? ANOTHER.card : c.card) : k?.by ?? '', who: n?.def.name ?? '', title: n?.def.title ?? '', look: n?.def.look ?? null,
        todo: w?.text ?? '', x: w?.p.x ?? 0, z: w?.p.z ?? 0, at: !!w, away: w ? Math.hypot(w.p.x - P.x, w.p.z - P.z) : 0, have: this.have(j), need: j.need, done: j.done, under: (j.s ?? 0) > 0, how: j.how ?? '', pay: Math.round(this.pay(j) * (HOW[j.how ?? 'full'] ?? 1)),
      };
    });
    return {
      current: cur, cards, today: cards.filter((x) => x.done).length, days: cur ? this.days(cur) : 0, name: cur ? this.name(cur) : 0, due: cur ? this.due(cur) : false, gift: cur ? !!this.gift(cur) : false, packet: cur ? packetPay(this.rank(cur)) : 0,
      trades: TRADES.map((t) => { const r = this.rank(t.id), done = this.done(t.id); return { id: t.id, name: t.name, master: t.master[1], where: t.where, blurb: t.blurb, rank: t.ranks[r], rankIdx: r, ranks: t.ranks, at: TRADE_RANK_AT, done, next: r < 4 ? TRADE_RANK_AT[r + 1] : null, perks: PERKS.map((p) => t.perk.replace('{n}', String(p))), started: done > 0 || this.host.flag('tradeUp:' + t.id) !== undefined }; }),
    };
  }
}
