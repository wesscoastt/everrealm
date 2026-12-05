import { killXp } from '../data/pacing';
import { COMMISSION_BUNDLE, commissionsFor, untilReset, untilWeekReset, utcDay, utcMonth, utcWeek, WRIT_BUNDLE, WritKind, writsFor } from '../data/calendar';
import { ITEMS, SkillId } from '../data/items';
import { CALENDARS, LOGIN_DAYS, loginTrack, STANDOUT_DAYS } from '../data/loginCalendar';

/** The month of the year now (0 to 11, UTC), and whether we're in its last seven days (two claims a day to catch up). */
const monthIndex = (now = Date.now()) => new Date(now).getUTCMonth();
function lateInMonth(now = Date.now()): boolean {
  const d = new Date(now), last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  return d.getUTCDate() > last - 7;
}

// The daily round for one character: the login track and the day's three writs, kept in the save's
// flags ('daily:login' and 'daily:writs'). Everything checks the date as it goes, so a session that
// runs past midnight UTC rolls over by itself.

export interface DailyHost {
  flag(key: string): unknown;
  setFlag(key: string, value: unknown): void;
  addMarks(n: number): void;
  addXp(skill: SkillId, n: number): void;
  /** Your level in a skill (your own level for melee), for what a writ is worth to you now. */
  level?(skill: SkillId): number;
  give(item: string, n?: number): boolean;
  banner(title: string, sub: string): void;
  system(text: string): void;
  sound(): void;
  /** Hears every event too (the festival writ counts the same things). */
  also?(kind: WritKind, n: number): void;
}

interface LoginState { month: string; count: number; lastDay: number; /** Claims taken on lastDay (two at most, late in the month). */ today?: number }
interface WritState { day: number; prog: Record<string, number>; done: string[]; bundle: boolean }
interface WeekState { week: number; prog: Record<string, number>; done: string[]; bundle: boolean }

export interface DailyView {
  writs: { id: string; name: string; desc: string; have: number; need: number; done: boolean; marks: number }[];
  bundleDone: boolean;
  resetIn: number;
  login: { month: string; count: number; claimedToday: boolean; /** The month's last week: two a day. */ catchUp: boolean; name: string; line: string; standouts: { day: number; item: string; what: string }[]; track: { label: string; rare: boolean; items: [string, number][]; marks: number }[] };
  /** What finishing all three writs may give: marks, and one of these items. */
  bundle: { marks: number; items: string[] };
  /** The week's three commissions, the same way. */
  weekly: { writs: DailyView['writs']; bundleDone: boolean; resetIn: number; bundle: { marks: number; items: string[] } };
}

function describe(r: { marks?: number; items?: string[] }): string {
  const parts: string[] = [];
  if (r.marks) parts.push(r.marks + ' marks');
  const counts = new Map<string, number>();
  for (const it of r.items ?? []) counts.set(it, (counts.get(it) ?? 0) + 1);
  for (const [it, n] of counts) parts.push((n > 1 ? n + ' × ' : '') + (ITEMS[it]?.name ?? it));
  return parts.join(', ');
}

export class Dailies {
  /**
   * What a writ or a commission pays you now (the XP audit, 2026-11-12: flat amounts were a fortune at level 5 and
   * nothing at 100): for your level, so many kills' worth at it (written xp over per: a day's writs four to six
   * kills, a week's commissions ten to twenty); for a trade, the written amount grown with your level in it.
   */
  private worth(skill: SkillId, xp: number, per: number): number {
    const L = this.host.level?.(skill) ?? 1;
    return skill === 'melee' ? Math.round(killXp(L) * (xp / per)) : Math.round(xp * (1 + L / 8));
  }
  constructor(private host: DailyHost) {}

  private login(): LoginState {
    const s = (this.host.flag('daily:login') as LoginState | undefined) ?? { month: '', count: 0, lastDay: -1 };
    if (s.month !== utcMonth()) return { month: utcMonth(), count: 0, lastDay: s.lastDay, today: s.lastDay === utcDay() ? s.today ?? 1 : 0 };
    return { ...s };
  }

  private writs(): WritState {
    const s = this.host.flag('daily:writs') as WritState | undefined;
    const day = utcDay();
    return s && s.day === day ? s : { day, prog: {}, done: [], bundle: false };
  }

  private week(): WeekState {
    const s = this.host.flag('weekly:writs') as WeekState | undefined;
    const week = utcWeek();
    return s && s.week === week ? s : { week, prog: {}, done: [], bundle: false };
  }

  /** Today's login reward is still to take. */
  get loginReady(): boolean {
    const s = this.login();
    return s.count < LOGIN_DAYS && this.claimsLeftToday(s) > 0;
  }

  /** One a day; two a day in the month's last week, for someone who missed days. */
  private claimsLeftToday(s: LoginState): number {
    const taken = s.lastDay === utcDay() ? s.today ?? 1 : 0;
    return (lateInMonth() ? 2 : 1) - taken;
  }

  claimLogin(): void {
    const s = this.login();
    if (s.count >= LOGIN_DAYS || this.claimsLeftToday(s) <= 0) return;
    const m = monthIndex(), r = loginTrack(m)[s.count];
    s.today = (s.lastDay === utcDay() ? s.today ?? 1 : 0) + 1;
    s.count++;
    s.lastDay = utcDay();
    this.host.setFlag('daily:login', s);
    if (r.marks) this.host.addMarks(r.marks);
    for (const it of r.items ?? []) this.host.give(it, 1);
    const big = STANDOUT_DAYS[s.count];
    this.host.banner(big === 'mount' ? CALENDARS[m].name + ': the month’s mount' : 'Day ' + s.count + ' reward', describe(r));
    if (big) this.host.system(`Charter Calendar, day ${s.count}: ${describe(r)}. Use it from your pack.`);
    // The whole month taken: counted, for the calendar feats
    if (s.count === LOGIN_DAYS) this.host.setFlag('daily:months', Number(this.host.flag('daily:months') ?? 0) + 1);
    this.host.sound();
  }

  /** Some work toward today's writs. */
  bump(kind: WritKind, n = 1): void {
    this.host.also?.(kind, n);
    this.bumpWeek(kind, n);
    const s = this.writs();
    let changed = false;
    for (const w of writsFor(s.day)) {
      if (w.kind !== kind || s.done.includes(w.id)) continue;
      s.prog[w.id] = Math.min(w.need, (s.prog[w.id] ?? 0) + n);
      changed = true;
      if (s.prog[w.id] >= w.need) {
        s.done.push(w.id);
        this.host.addMarks(w.marks);
        this.host.addXp(w.skill, this.worth(w.skill, w.xp, 75));
        this.host.banner('Writ done', w.name);
        this.host.system('Charter writ done: ' + w.name + '. ' + w.marks + ' marks.');
        this.host.sound();
      }
    }
    if (!changed) return;
    if (!s.bundle && s.done.length >= 3) {
      s.bundle = true;
      this.host.addMarks(WRIT_BUNDLE.marks);
      const item = WRIT_BUNDLE.items[Math.floor(Math.random() * WRIT_BUNDLE.items.length)];
      this.host.give(item, 1);
      this.host.system('All three writs done for the day: ' + WRIT_BUNDLE.marks + ' marks and ' + ITEMS[item].name + '.');
    }
    this.host.setFlag('daily:writs', s);
  }

  /** Some work toward the week's commissions. */
  private bumpWeek(kind: WritKind, n: number): void {
    const s = this.week();
    let changed = false;
    for (const w of commissionsFor(s.week)) {
      if (w.kind !== kind || s.done.includes(w.id)) continue;
      s.prog[w.id] = Math.min(w.need, (s.prog[w.id] ?? 0) + n);
      changed = true;
      if (s.prog[w.id] >= w.need) {
        s.done.push(w.id);
        this.host.addMarks(w.marks);
        this.host.addXp(w.skill, this.worth(w.skill, w.xp, 150));
        this.host.banner('Commission done', w.name);
        this.host.system('Charter commission done: ' + w.name + '. ' + w.marks + ' marks.');
        this.host.sound();
      }
    }
    if (!changed) return;
    if (!s.bundle && s.done.length >= 3) {
      s.bundle = true;
      this.host.setFlag('weeklyBundles', Number(this.host.flag('weeklyBundles') ?? 0) + 1);
      this.host.addMarks(COMMISSION_BUNDLE.marks);
      const item = COMMISSION_BUNDLE.items[Math.floor(Math.random() * COMMISSION_BUNDLE.items.length)];
      this.host.give(item, 1);
      this.host.system('All three commissions done for the week: ' + COMMISSION_BUNDLE.marks + ' marks and ' + (ITEMS[item]?.name ?? item) + '.');
    }
    this.host.setFlag('weekly:writs', s);
  }

  view(): DailyView {
    const wk = this.week();
    const w = this.writs(), l = this.login(), mi = monthIndex(), cal = CALENDARS[mi];
    return {
      writs: writsFor(w.day).map((d) => ({ id: d.id, name: d.name, desc: d.desc, have: w.prog[d.id] ?? 0, need: d.need, done: w.done.includes(d.id), marks: d.marks })),
      bundleDone: w.bundle,
      resetIn: untilReset(),
      login: { month: l.month, count: l.count, claimedToday: this.claimsLeftToday(l) <= 0, catchUp: lateInMonth(), name: cal.name, line: cal.line,
        standouts: Object.entries(STANDOUT_DAYS).map(([day, what]) => ({ day: Number(day), what, item: loginTrack(mi)[Number(day) - 1].items![0] })),
        track: loginTrack(mi).map((r) => ({ label: describe(r), rare: !!r.label, marks: r.marks ?? 0, items: [...(r.items ?? []).reduce((m, it) => m.set(it, (m.get(it) ?? 0) + 1), new Map<string, number>())] })) },
      bundle: { marks: WRIT_BUNDLE.marks, items: [...new Set(WRIT_BUNDLE.items)] },
      weekly: {
        writs: commissionsFor(wk.week).map((d) => ({ id: d.id, name: d.name, desc: d.desc, have: wk.prog[d.id] ?? 0, need: d.need, done: wk.done.includes(d.id), marks: d.marks })),
        bundleDone: wk.bundle, resetIn: untilWeekReset(), bundle: { marks: COMMISSION_BUNDLE.marks, items: COMMISSION_BUNDLE.items },
      },
    };
  }
}
