import type { GameApi } from './api';
import type { RegionId } from '../world/terrain';
import { FAMILIES, txt } from '../data/families';
import { WEDDING } from '../data/content/nextLoad';

// The families' page, and what happens to them while you're doing something else (docs/LIVING_WORLD.md). It's the realm's own clock that moves them on, so a baby
// takes nine realm months whether you're playing or not; and it's only ever the next thing, so nothing's missed by being away. All of it's in your own save.

const MIN = 60_000, REALM_DAY = 24 * MIN;
/** Nine months of thirty realm days; then four more before Osric finds he's read the beam wrong. */
export const TO_BORN = 270 * REALM_DAY, TO_HEIR = 120 * REALM_DAY;
export const RIGHT = 1.04, FLEET = 1.1, CARTERS = 0.9;

export interface KinView { key: string; name: string; role: string; hint: string; known: boolean; gone: boolean; fresh: boolean; look: unknown; col: number; row: number; with?: string; wed: boolean; of?: string[]; say: string }
export interface FamilyView { id: string; name: string; seat: string; people: KinView[]; about: string[]; news: { when: string; text: string }[]; left: number }
export interface FamiliesHost {
  api: GameApi; now(): number; at(): { x: number; z: number }; met(): string[]; look(id: string): unknown;
  system(t: string): void; bump(k: string): void; redraw(): void; /** Nobody's in the middle of a conversation. */ free(): boolean;
}

export class Families {
  private t = 2;
  constructor(private readonly h: FamiliesHost) {}

  update(dt: number): void {
    if ((this.t -= dt) > 0) return; this.t = 1;
    const g = this.h.api, s = g.stage('fmWed'); if (!s) return;
    const now = this.h.now(), num = (k: string) => Number(g.flag(k) ?? 0) || 0;
    // (the wedding's people are out while you're near enough to see them, and they're gone home when you've left)
    if (s === 'day' || g.flag('fmParty')) {
      const c = WEDDING[g.flag('fmHow') === 'hob' ? 'e' : 's'], p = this.h.at(), d = Math.hypot(p.x - c.x, p.z - c.z), here = !!g.flag('fmHere');
      if (!here && d < 46) g.setFlag('fmHere', 1); else if (here && d > 52 && this.h.free()) { g.setFlag('fmHere', 0); g.setFlag('fmParty', 0); }
    }
    if (s !== 'done') return;
    if (!num('fmWedAt')) { g.setFlag('fmWedAt', now); this.h.bump('weddings'); return; }
    if (!num('fmBorn')) { if (now - num('fmWedAt') >= TO_BORN) { g.setFlag('fmBorn', now); this.h.system('A letter’s come from Rosie Mallow, at the Gullmouth ropewalk. Seven pounds and four ounces! It’s in your journal, under Families.'); this.h.redraw(); } return; }
    if (g.flag('fmBaby') && !g.flag('fmHeirOpen') && now - num('fmBorn') >= TO_HEIR) { g.setFlag('fmHeirOpen', 1); this.h.system('There’s a note from Osric Penhallow, at the Ansbury scale: ‘When you’re passing. It isn’t urgent. It’s about after.’'); this.h.redraw(); }
  }

  // ---- what a family does to the world about it
  private get heir(): string { return String(this.h.api.flag('fmHeirEnd') ?? ''); }
  sell(land: RegionId | null, item: string): number { return land === 'crownroad' && this.heir === 'rosie' ? RIGHT : land === 'saltwind' && this.heir === 'tansy' && /^raw_/.test(item) ? FLEET : 1; }
  fare(a: RegionId, b: RegionId): number { return (a === 'crownroad' || b === 'crownroad') && this.heir === 'carters' ? CARTERS : 1; }

  /** The families with somebody in them you've talked to, the ones with news first; and how many more there are. */
  view(): { families: FamilyView[]; more: number; met: number; of: number } {
    const g = this.h.api, met = new Set(this.h.met()), out: FamilyView[] = []; let all = 0, seen = 0;
    const there = FAMILIES.filter((f) => !f.when || f.when(g));
    for (const f of there) {
      const people = f.kin.filter((k) => !k.when || k.when(g)).map((k): KinView => {
        const known = k.ids.some((i) => met.has(i)) || (k.key === 'baby' && !!g.flag('fmBaby')), gone = typeof k.gone === 'function' ? k.gone(g) : !!k.gone, id = k.ids.find((i) => met.has(i)) ?? k.ids[0];
        return { key: k.key, name: txt(k.name, g), role: txt(k.role, g), hint: k.hint, known, gone, fresh: k.key === 'baby', look: known && id ? this.h.look(id) : null, col: k.col, row: k.row, with: k.with, wed: typeof k.wed === 'function' ? k.wed(g) : !!k.wed, of: k.of, say: k.say ? txt(k.say, g) : '' };
      });
      const can = people.filter((p) => f.kin.find((k) => k.key === p.key)!.ids.length), have = can.filter((p) => p.known).length; all += can.length; seen += have;
      if (!have) continue;
      out.push({ id: f.id, name: f.name, seat: f.seat, people, about: f.about(g), news: (f.news?.(g) ?? []).map(([when, text]) => ({ when, text })), left: can.length - have });
    }
    return { families: out.sort((a, b) => +!!b.news.length - +!!a.news.length), more: there.length - out.length, met: seen, of: all };
  }
}
