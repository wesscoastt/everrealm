import type { DNode } from './api';
import type { RegionId } from '../world/terrain';
import type { SkillId } from '../data/items';
import { COUNCILS, FARE, fits, OFF, outcome, does, SELL, XP, type Effect, type Question } from '../data/councils';
import { closes, count, hands, openIn, QUESTIONS, SAY_MOST, SUPPER, weekOf } from '../../server/councilVotes.mjs';

// The towns' votes (docs/LIVING_WORLD.md, milestone 6). What they're about is data/councils.ts; when, and how they're counted, is server/councilVotes.mjs; the realm
// keeps what everybody's said (server/councils.mjs). This is your end of it: who'll ask you, what your word's worth there, and what's been decided. With no realm to
// ask, it's you and the town's own people, and it comes out the same way.

type Side = 'a' | 'b';
type Said = Record<string, { a: number; b: number }>;
type Mine = Record<string, { s: Side; n: number; fed?: boolean }>;
/** What's kept in your save: this week and what you've said in it, and last week's, for when there's no realm. */
interface Kept { w: number; mine: Mine; was: Mine; told?: number }

export interface CouncilsHost {
  flag(k: string): unknown; setFlag(k: string, v: unknown): void; now(): number;
  online(): boolean; send(m: Record<string, unknown>): void;
  /** Your standing in a land (0 to 4), how many there count you as a friend, and whether you've given to what they're building. */
  rank(land: RegionId): number; friends(land: RegionId): number; gave(land: RegionId): boolean;
  been(land: RegionId): boolean; count(item: string): number; take(item: string, n: number): boolean;
  standing(land: RegionId, n: number): void; marks(n: number): void; bump(k: string): void; system(t: string): void; banner(a: string, b: string): void;
  who(id: string): { name: string; title: string; look: unknown; x: number; z: number } | null; away(x: number, z: number): number;
  /** In the world, and not in the middle of something. */ free(): boolean; redraw(): void;
}

export interface CouncilSide { who: string; title: string; at: string; look: unknown; x: number; z: number; away: number; card: string; does: string; n: number; town: number; mine: number }
export interface CouncilsView {
  live: boolean; left: string; next: string;
  open: { id: string; town: string; land: string; ask: string; body: string; been: boolean; worth: number; said: Side | null; fed: boolean; supper: string; a: CouncilSide; b: CouncilSide }[];
  now: { town: string; text: string; does: string; yours: 'won' | 'lost' | null }[];
  spoken: number; of: number;
}

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const NUM = ['none', 'one', 'two', 'three', 'four', 'five'];
const handsOf = (n: number): string => (n === 1 ? 'one hand' : `${['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] ?? n} hands`);
export class Councils {
  private realm: { w: number; said: Said; last: Said } | null = null; private t = 3; private force: { q: Question; e: Effect; won: Side }[] | null = null;
  constructor(private readonly h: CouncilsHost) {}

  // ---- what's been said
  private get w(): number { return weekOf(this.h.now()); }
  private kept(): Kept {
    const k = this.h.flag('cn') as Kept | undefined, w = this.w; if (k && k.w === w) return k;
    const n: Kept = { w, mine: {}, was: k && k.w === w - 1 ? k.mine : {}, told: k?.told }; this.h.setFlag('cn', n); this.force = null; return n;
  }
  private put(k: Kept): void { this.h.setFlag('cn', { ...k }); }
  private live(): boolean { return this.h.online() && this.realm?.w === this.w; }
  private alone(m: Mine, q: string): { a: number; b: number } { const v = m[q]; return { a: v?.s === 'a' ? v.n : 0, b: v?.s === 'b' ? v.n : 0 }; }
  private said(q: string): { a: number; b: number } { return (this.live() && this.realm!.said[q]) || this.alone(this.kept().mine, q); }
  private won(q: string): Side { const w = this.w - 1; return count(q, w, (this.live() && this.realm!.last[q]) || this.alone(this.kept().was, q)).won; }

  message(m: Record<string, unknown>): void {
    if (m.t === 'cnAll') {
      this.realm = { w: Number(m.w), said: (m.said ?? {}) as Said, last: (m.last ?? {}) as Said }; this.force = null;
      // (what you'd said before the realm was there to hear it, and what you've said from somewhere else)
      const k = this.kept(), mine = (m.mine ?? {}) as Mine; if (k.w !== this.realm.w) return;
      for (const q of openIn(k.w)) { const r = mine[q], l = k.mine[q]; if (r && (!l || l.s !== r.s || l.n < r.n)) k.mine[q] = { s: r.s, n: r.n, fed: l?.fed }; else if (l && (!r || r.n < l.n)) this.h.send({ t: 'cnSay', q, s: l.s, n: l.n }); }
      this.put(k); this.h.redraw();
    } else if (m.t === 'cnOne' && this.realm?.w === Number(m.w)) { this.realm!.said[String(m.q)] = { a: Number(m.a), b: Number(m.b) }; this.h.redraw(); }
  }

  /** What your word's worth there: one, like anybody's, and more for how well you're known. */
  worth(q: Question): { n: number; why: string } {
    const r = this.h.rank(q.land), f = Math.min(3, this.h.friends(q.land)), g = this.h.gave(q.land) ? 2 : 0, why = ['One’s your own'];
    if (r) why.push(`${NUM[r]} for how you’re thought of here`); if (f) why.push(`${NUM[f]} for ${f === 1 ? 'a friend' : 'friends'} here`); if (g) why.push('two for what you’ve given to the town');
    return { n: Math.min(SAY_MOST, 1 + r + f + g), why: `${why.join(', ')}.` };
  }
  say(id: string, s: Side): void {
    const q = COUNCILS[id], k = this.kept(); if (!q || k.mine[id] || !openIn(k.w).includes(id)) return;
    const n = this.worth(q).n; k.mine[id] = { s, n }; this.put(k); if (this.h.online()) this.h.send({ t: 'cnSay', q: id, s, n });
    this.h.setFlag('cnDid:' + id, 1); this.h.standing(q.land, 15); this.h.bump('votes');
    this.h.system(`You’ll speak at ${q.town}’s vote: ${q[s].card.charAt(0).toLowerCase() + q[s].card.slice(1)}. It counts for ${handsOf(n)}. It’s in your journal, under Today.`); this.h.redraw();
  }
  /** Something to eat at the meeting. More people come. */
  feed(id: string): void {
    const q = COUNCILS[id], k = this.kept(), v = k.mine[id]; if (!q || !v || v.fed || !openIn(k.w).includes(id) || !this.h.take(q.supper[0], q.supper[1])) return;
    v.fed = true; v.n += SUPPER; this.put(k); if (this.h.online()) this.h.send({ t: 'cnSay', q: id, s: v.s, n: v.n }); this.h.standing(q.land, 10); this.h.redraw();
  }
  /** You've got better known there since you said it. */
  private grown(): void {
    const k = this.kept(); let more = false;
    for (const [id, v] of Object.entries(k.mine)) { const q = COUNCILS[id]; if (!q) continue; const n = this.worth(q).n + (v.fed ? SUPPER : 0); if (n > v.n) { v.n = n; more = true; if (this.h.online()) this.h.send({ t: 'cnSay', q: id, s: v.s, n }); } }
    if (more) { this.put(k); this.h.redraw(); }
  }

  // ---- what it does
  private forces(): { q: Question; e: Effect; won: Side }[] {
    const k = this.kept(); if (k.w === 0 && !this.realm) return []; // (the first week there ever was, with nothing decided before it)
    return (this.force ??= openIn(this.w - 1).flatMap((id) => { const q = COUNCILS[id]; if (!q) return []; const won = this.won(id); return [{ q, e: q[won].effect, won }]; }));
  }
  private on(k: Effect['k'], land: RegionId): Effect | undefined { return this.forces().find((f) => f.q.land === land && f.e.k === k)?.e; }
  /** Off the prices in a land's shops. */ off(land: RegionId | null): number { return land && this.on('off', land) ? OFF : 0; }
  /** What a fare comes to, between two lands. */ fare(a: RegionId, b: RegionId): number { return this.on('fare', a) || this.on('fare', b) ? FARE : 1; }
  /** What a thing sells for there. */ sell(land: RegionId, item: string): number { const e = this.on('sell', land); return e && fits(e, item) ? SELL : 1; }
  /** What you learn there. */ xp(land: RegionId, skill: SkillId): number { const e = this.on('xp', land); return e && e.k === 'xp' && e.skill === skill ? XP : 1; }
  /** Who knocked it off, for the foot of the shop. */ because(land: RegionId): string | null { const f = this.forces().find((q) => q.q.land === land && q.e.k === 'off'); return f ? f.q.body : null; }

  // ---- who'll talk about it
  private side(npc: string): { q: Question; s: Side } | null { for (const id of openIn(this.w)) { const q = COUNCILS[id]; if (q?.a.who === npc) return { q, s: 'a' }; if (q?.b.who === npc) return { q, s: 'b' }; } return null; }
  talk(npc: string): { text: string; next: string } | null { const f = this.side(npc); return f ? { text: 'About the vote.', next: `cn_${f.q.id}` } : null; }
  /** Their end of it, to go in with the rest of what they've got to say. */
  nodes(npc: string): Record<string, DNode> | null {
    const f = this.side(npc); if (!f) return null;
    const { q, s } = f, me = q[s], it = q[s === 'a' ? 'b' : 'a'], N = `cn_${q.id}`, mine = () => this.kept().mine[q.id], other = this.h.who(it.who);
    const food = q.supper[2];
    const bring = { text: `I’ve brought something for the meeting. (${food})`, cond: () => !!mine() && mine()!.s === s && !mine()!.fed && this.h.count(q.supper[0]) >= q.supper[1], effect: () => this.feed(q.id), next: `${N}_f` };
    return {
      [N]: { text: () => (!mine() ? me.pitch[0] : mine()!.s === s ? me.said : me.other), options: [{ text: 'Go on.', cond: () => !mine(), next: `${N}_b` }, bring, { text: 'How’s it going?', cond: () => mine()?.s === s, next: `${N}_n` }, { text: 'I’ll see you at the meeting.', cond: () => !!mine() }, { text: 'Not just now.', cond: () => !mine() }] },
      [`${N}_b`]: { text: me.pitch[1], options: [
        { text: () => `I’ll speak for you. (${handsOf(this.worth(q).n)})`, effect: () => this.say(q.id, s), next: `${N}_s` },
        { text: 'What would I have to do?', next: `${N}_h` }, { text: `I’ll hear what ${other?.name.split(' ')[0] ?? 'the other side'} says first.`, next: `${N}_o` }] },
      [`${N}_h`]: { speaker: 'narrator', text: () => `${q.body} votes at the end of the week, with a show of hands. ${this.worth(q).why} That makes ${handsOf(this.worth(q).n)}. You can only speak for one side. Whoever wins, it stands for a week.`, options: [{ text: 'I see.', next: `${N}_b` }] },
      [`${N}_o`]: { speaker: 'narrator', text: `${other?.name ?? 'The other side'} is ${it.at}. ${it.card}, is what you’ll hear there.`, options: [{ text: 'Goodbye.' }] },
      [`${N}_s`]: { text: me.said, options: [bring, { text: 'I’ll see you at the meeting.' }] },
      [`${N}_f`]: { speaker: 'narrator', text: `It goes on the table in the middle, with a cloth over it, and a note that says AFTER. Word gets about. That’s three more who’ll be there.`, options: [{ text: 'I’ll see you at the meeting.' }] },
      [`${N}_n`]: { speaker: 'narrator', text: () => { const c = count(q.id, this.w, this.said(q.id)), d = Math.abs(c.a - c.b), up = c.won === s; return `${Math.max(c.a, c.b)} hands to ${Math.min(c.a, c.b)}, if it were tonight. ${d === 0 ? 'It’s level, and a tie goes the way the town was going.' : up ? `Your side has it by ${d}.` : `Your side’s ${d} behind.`} There’s ${this.left()} to go.`; }, options: [{ text: 'I’ll see you at the meeting.' }] },
    };
  }

  // ---- what people say about it
  street(land: RegionId): string | null {
    const o = openIn(this.w).map((id) => COUNCILS[id]).find((q) => q?.land === land), d = this.forces().find((f) => f.q.land === land), one = (a: string[]) => a[Math.floor(Math.random() * a.length)];
    if (o) return one([`‘${o.ask}’ I’ve been asked four times since breakfast. I’ve said something different each time.`, `They’re voting on it at the end of the week. ${o.ask} I know what I think. I’m not telling my sister.`, `${o.ask} I’ve heard ${this.name(o.a.who)}, and I’ve heard ${this.name(o.b.who)}. They’re both right. It’s a nuisance.`, `It’ll be close, they say. They always say that. Then it’s close.`]);
    if (d) return one([`So they’ve gone and voted to ${d.q[d.won].voted}. I had my hand up. I won’t say when.`, `They voted to ${d.q[d.won].voted}. Well. It’s only for a week, and then we can all fall out again.`, `${d.q.body} voted to ${d.q[d.won].voted}. ${this.name(d.q[d.won === 'a' ? 'b' : 'a'].who)} isn’t speaking to anybody.`]);
    return null;
  }
  private name(id: string): string { return this.h.who(id)?.name.split(' ')[0] ?? 'one side'; }
  private left(): string { const h = (closes(this.w) - this.h.now()) / 3.6e6; return h > 36 ? `${Math.round(h / 24)} days` : h > 1.5 ? `${Math.round(h)} hours` : 'an hour'; }

  /** The page for a town's notice board. */
  board(): string {
    const l = openIn(this.w).map((id) => COUNCILS[id]).filter(Boolean).map((q) => `${cap(q.town)}. ${q.ask}\nFor “${q.a.card}”, see ${this.h.who(q.a.who)?.name ?? 'the reeve'}, ${q.a.at}. For “${q.b.card}”, see ${this.h.who(q.b.who)?.name ?? 'the reeve'}, ${q.b.at}.`);
    const d = this.forces().map((f) => `${outcome(f.q, f.won)}. ${does(f.e)}.`);
    return `Being voted on this week, with ${this.left()} to go:\n\n${l.join('\n\n')}${d.length ? `\n\nDecided last week, and it stands till the next count:\n${d.join('\n')}` : ''}`;
  }

  view(): CouncilsView {
    const w = this.w, k = this.kept();
    const side = (q: Question, s: Side, n: number, town: number): CouncilSide => { const c = q[s], p = this.h.who(c.who), m = k.mine[q.id]; return { who: p?.name ?? '', title: p?.title ?? '', at: c.at, look: p?.look, x: p?.x ?? 0, z: p?.z ?? 0, away: p ? this.h.away(p.x, p.z) : 0, card: c.card, does: does(c.effect), n, town, mine: m?.s === s ? m.n : 0 }; };
    return {
      live: this.live(), left: this.left(), next: new Date(closes(w)).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }),
      open: openIn(w).flatMap((id) => { const q = COUNCILS[id]; if (!q) return []; const c = count(id, w, this.said(id)), t = hands(id, w), m = k.mine[id];
        return [{ id, town: cap(q.town), land: q.land, ask: q.ask, body: q.body, been: this.h.been(q.land), worth: this.worth(q).n, said: m?.s ?? null, fed: !!m?.fed, supper: q.supper[2], a: side(q, 'a', c.a, t.a), b: side(q, 'b', c.b, t.b) }]; }),
      now: this.forces().map((f) => { const m = k.was[f.q.id]; return { town: cap(f.q.town), text: outcome(f.q, f.won), does: `${does(f.e)}, till the next count`, yours: m ? (m.s === f.won ? 'won' : 'lost') : null }; }),
      spoken: QUESTIONS.filter((q) => this.h.flag('cnDid:' + q)).length, of: QUESTIONS.length,
    };
  }

  update(dt: number): void {
    if ((this.t -= dt) > 0) return; this.t = 6; const k = this.kept();
    if (!this.h.online()) this.realm = null; else if (this.realm?.w !== k.w) { this.h.send({ t: 'cnGet' }); this.t = 10; if (!this.realm) return; }
    this.grown();
    // How last week's came out, once; and that there's something new to have an opinion about
    if (k.told === k.w || !this.h.free()) return;
    const mine = this.forces().filter((f) => k.was[f.q.id]), won = mine.filter((f) => k.was[f.q.id].s === f.won);
    for (const f of mine) { const ok = won.includes(f); this.h.system(`${outcome(f.q, f.won)}. ${ok ? 'That’s what you spoke for.' : 'You’d spoken for the other side.'} ${does(f.e)}, for a week.`); if (ok) { this.h.standing(f.q.land, 20); this.h.marks(80); this.h.bump('votesWon'); } }
    if (won.length) this.h.banner('The hands are counted', won.length === 1 ? `${cap(won[0].q.town)} went your way` : `${won.length} towns went your way`);
    const near = openIn(k.w).map((id) => COUNCILS[id]).filter((q) => q && this.h.been(q.land));
    if (near.length) this.h.system(`Being voted on this week: ${near.map((q) => `${q.ask.replace(/\?$/, '')}, in ${q.town}`).join('; ')}. They’re in your journal, under Today.`);
    k.told = k.w; this.put(k); this.h.redraw();
  }
}
