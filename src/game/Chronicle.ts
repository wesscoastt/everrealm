import { ACCOUNTS, CLERK, deedKinds, tale, TALE_KINDS, told, type Entry, type Names } from '../data/chronicle';
import type { RegionId } from '../world/terrain';

// The game's side of the realm's chronicle (server/chronicle.mjs keeps it; data/chronicle.ts has its words): asks for the book when there's a realm to ask,
// tells it what you've done, and lays it out for the journal, the stand on the Charter Green and the towns' notice boards.

export interface ChronicleHost extends Names {
  online(): boolean; send(m: Record<string, unknown>): void; now(): number; me(): string;
  feat(id: string): number; been(land: RegionId): boolean; land(): RegionId; flag(k: string): unknown;
  /** The last campaign's ending, if this game can still work it out. */ war(): { n: number; o: string; s: number[] } | null;
  redraw(): void;
}
export interface ChronicleView { live: boolean; opened: number; days: { day: string; lines: { text: string; aside?: string; mine: boolean }[] }[]; tales: string[]; old: { when: string; title: string; book: string; who: string; said: string; aside?: string; land: RegionId }[]; more: number }

const day = (at: number): string => new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
export class Chronicle {
  private list: Entry[] = []; private opened = 0; private live = false; private t = 0; private sent = false;
  constructor(private readonly h: ChronicleHost) {}

  message(m: Record<string, unknown>): void {
    if (m.t === 'chAll' && Array.isArray(m.list)) { this.list = m.list as Entry[]; this.opened = Number(m.opened) || 0; this.live = true; this.h.redraw(); }
    else if (m.t === 'chNew' && m.e) { this.list.push(m.e as Entry); this.h.redraw(); }
  }
  update(dt: number): void {
    if ((this.t -= dt) > 0) return; this.t = 5;
    if (!this.h.online()) { this.live = false; this.sent = false; return; }
    if (!this.live) { this.h.send({ t: 'chGet' }); this.t = 12; return; }
    if (this.sent) return; this.sent = true;
    // (once we've the book: what you'd done before it was opened, and how the last campaign came out)
    let k = 0; for (const f of deedKinds) { const at = this.h.feat(f); if (at && !this.list.some((e) => e.k === 'deed' && e.f === f && e.name === this.h.me())) setTimeout(() => this.h.send({ t: 'chDeed', f, old: at < this.opened }), 400 * k++); }
    const w = this.h.war(); if (w && !this.list.some((e) => e.k === 'war' && e.n === w.n)) this.h.send({ t: 'chWar', ...w });
  }
  /** You've done something (a feat's id). */
  deed(f: string): void { if (!this.h.online()) return; if (deedKinds.has(f)) this.h.send({ t: 'chDeed', f }); else if (TALE_KINDS.includes(f)) this.h.send({ t: 'chTale', w: f, land: this.h.land() }); }
  /** You've been up to something. */
  tale(w: 'stole' | 'night'): void { if (this.h.online()) this.h.send({ t: 'chTale', w, land: this.h.land() }); }

  view(): ChronicleView {
    const now = this.h.now(), days: ChronicleView['days'] = [], me = this.h.me();
    for (const e of [...this.list].reverse()) {
      if (e.k === 'tale') continue; const t = told(e, this.h); if (!t) continue; const d = day(e.at); if (days.at(-1)?.day !== d) { if (days.length >= 40) break; days.push({ day: d, lines: [] }); }
      days.at(-1)!.lines.push({ ...t, mine: e.name === me || !!e.by?.includes(me) });
    }
    const here = ACCOUNTS.filter((a) => this.h.been(a.land));
    return { live: this.live, opened: this.opened, days, tales: this.list.filter((e) => e.k === 'tale').reverse().flatMap((e) => tale(e, now) ?? []).slice(0, 24), old: here, more: ACCOUNTS.length - here.length };
  }
  /** Something from the last few days, for somebody in the street to pass on. */
  street(): string | null {
    const now = this.h.now(), l = this.list.filter((e) => now - e.at < 5 * 86_400_000 && e.name !== this.h.me()); if (!l.length) return null;
    const e = l[Math.floor(Math.random() * l.length)]; return e.k === 'tale' ? tale(e, now) : told(e, this.h)?.text ?? null;
  }
  /** The page as it's pinned up, or as it lies open on the stand. */
  page(most = 12): string {
    const v = this.view(), l = v.days.slice(0, 6).flatMap((d) => [`${d.day}.`, ...d.lines.slice(0, 5).map((q) => q.text + (q.aside ? ` ${q.aside}` : ''))]).slice(0, most);
    return (l.length ? l.join('\n') : 'Nothing’s been written down yet. There’s a date at the top of the page, and a blot.') + (v.tales.length ? `\n\nPeople are saying:\n${v.tales.slice(0, 3).join('\n')}` : '') + `\n\n${CLERK}, Clerk of the Chronicle. The whole book’s in your journal, under Deeds.`;
  }
}
