import { AIR, DEEPEST, DOWN, FIND_BY, FINDS, FULL_DIVES, MATE_AIR, NEW_FIND, upCost, type Find } from '../data/pitchDive';

// PITCH DIVING (data/pitchDive.ts): the panel for a dive. Feel about, go deeper, pull or leave what you've found, and tug the rope while
// you've the air to come up on. Run short, and you come up without the best of the bag. Somebody of yours by the Lift holds your rope.

interface Host {
  /** Friends of yours near enough to hold a rope. */
  mates(): string[];
  now(): number; flag(k: string): unknown; setFlag(k: string, v: number): void;
  system(t: string): void; banner(t: string, s: string): void; sound(n: 'open' | 'close' | 'click' | 'coin' | 'fail' | 'quest'): void;
  addMarks(n: number): void; addXp(n: number): void; persist(): void;
}
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
type Dive = { d: number; air: number; full: number; bag: Find[]; seen: Set<string>; hand: Find | null; say: string; over: boolean; mates: string[] };

export class PitchDive {
  private el: HTMLDivElement | null = null;
  private s: Dive | null = null;
  constructor(private h: Host) {}
  get open(): boolean { return !!this.el; }
  found(): number { return FINDS.filter((f) => !!this.h.flag('pd:' + f.id)).length; }
  /** Dives paid in full left today. */
  private left(): number { return Number(this.h.flag('pdDay') ?? -1) === Math.floor(this.h.now() / 86400) ? Math.max(0, FULL_DIVES - Number(this.h.flag('pdToday') ?? 0)) : FULL_DIVES; }

  begin(): void {
    if (this.el) return;
    const mates = this.h.mates().slice(0, 2), air = AIR + (mates[0] ? MATE_AIR : 0) + (mates[1] ? 1 : 0) + (this.h.flag('pdCowEnd') === 'sluis' ? 2 : 0);
    this.s = { d: 1, air, full: air, bag: [], seen: new Set(), hand: null, say: DOWN[0] + (mates.length ? ` ${mates.join(' and ')} ${mates.length > 1 ? 'have' : 'has'} got your rope.` : ' Tomas has got your rope.'), over: false, mates };
    this.el = document.createElement('div'); this.el.id = 'tavern'; document.body.appendChild(this.el);
    this.h.sound('open'); this.render();
  }
  /** Esc: a tug on the rope, or the panel away once you're up. */
  escape(): void { if (this.s && !this.s.over) this.up(); else this.close(); }
  private close(): void { this.el?.remove(); this.el = null; this.s = null; this.h.sound('close'); }

  private spend(n: number): boolean { const s = this.s!; s.air -= n; if (s.air < 0) { s.air = 0; this.surface(true); return false; } return true; }
  private feel(): void {
    const s = this.s!; if (!this.spend(1)) return;
    const pool = FINDS.filter((f) => f.from <= s.d && s.d <= f.to && !s.seen.has(f.id));
    if (!pool.length || Math.random() < 0.2) { s.say = ['Tar.', 'Tar, and then some more tar.', 'You had hold of something. It was your own other hand.', 'A bit of rope. It’s yours. Leave it alone.'][Math.floor(Math.random() * 4)]; return; }
    // (what hasn't come up before is a bit likelier to be what your hand finds)
    const w = pool.map((f) => (this.h.flag('pd:' + f.id) ? 1 : 1.8)); let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0; while ((r -= w[i]) > 0 && i < pool.length - 1) i++;
    s.hand = pool[i]; s.seen.add(s.hand.id); s.say = s.hand.feel;
  }
  private pull(): void {
    const s = this.s!, f = s.hand!; s.hand = null;
    const held = Math.random() < 0.3; if (!this.spend(f.pull + (held ? 1 : 0))) return;
    s.bag.push(f); s.say = held ? 'It hangs on. Then it doesn’t, and you nearly lose it.' : f.pull === 1 ? 'It comes away in your hand.' : 'It comes, with a noise like a boot out of a bog.';
  }
  private deeper(): void { const s = this.s!; if (!this.spend(1)) return; s.d++; s.say = DOWN[Math.min(DOWN.length - 1, s.d - 1)]; if (s.d > 5 && Math.random() < 0.15) { s.say += ' And it’s moving. It leans on you, and you lose a breath.'; this.spend(1); } }
  private up(): void { const s = this.s!; const short = s.air < upCost(s.d); s.air = Math.max(0, s.air - upCost(s.d)); this.surface(short); }
  private surface(short: boolean): void {
    const s = this.s!, h = this.h; if (s.over) return; s.over = true; s.hand = null;
    let lost: Find[] = [];
    if (short && s.bag.length) { const n = Math.ceil(s.bag.length / 2), by = [...s.bag].sort((a, b) => b.pay - a.pay); lost = by.slice(0, n); s.bag = by.slice(n); }
    const day = Math.floor(h.now() / 86400), left = this.left(), end = h.flag('pdCowEnd'), rate = (left > 0 ? 1 : 1 / 3) * (end === 'sluis' ? 0.85 : end === 'back' ? 1.1 : 1);
    if (s.bag.length || short) { h.setFlag('pdToday', FULL_DIVES - left + 1); h.setFlag('pdDay', day); }
    let pay = 0; const fresh: Find[] = [];
    for (const f of s.bag) { pay += Math.round(f.pay * rate); if (!h.flag('pd:' + f.id)) { h.setFlag('pd:' + f.id, 1); fresh.push(f); pay += NEW_FIND; } }
    h.setFlag('pdDives', Number(h.flag('pdDives') ?? 0) + 1);
    if (pay) { h.addMarks(pay); h.addXp(Math.round((left > 0 ? 500 : 120) * Math.min(4, s.bag.length) * (end === 'sprake' ? 1.4 : 1))); h.sound(fresh.length ? 'quest' : 'coin'); } else h.sound(short ? 'fail' : 'close');
    s.say = short ? (lost.length ? `You’ve no air left. You let go of ${lost.map((f) => f.name.toLowerCase()).join(', and ')}, and they haul you out like a cork.` : 'You’ve no air left. They haul you out like a cork, with nothing in your hands but tar.')
      : s.bag.length ? 'You tug twice, and up you go. Somebody’s got butter ready, to get your eyes open.' : 'You tug twice, and up you go, with nothing in the bag.';
    if (s.bag.length) h.system(`The dive book pays ${pay} marks${left > 0 ? '' : ` (it pays in full for ${FULL_DIVES} dives a day)`}. ${this.found()} of ${FINDS.length} things brought up.`);
    if (this.found() === FINDS.length && !h.flag('pdAll')) { h.setFlag('pdAll', 1); h.banner('Everything it had', 'All twenty-four. Kezia’s got something for you.'); }
    this.fresh = fresh; this.pay = pay; h.persist();
  }
  private fresh: Find[] = [];
  private pay = 0;

  private render(): void {
    const s = this.s, el = this.el; if (!s || !el) return;
    const need = upCost(s.d), tight = s.air - need, col = tight <= 0 ? '#e0604a' : tight <= 2 ? '#e8b04a' : '#8ad0a0';
    const air = Array.from({ length: s.full }, (_, i) => `<i style="display:inline-block;width:15px;height:15px;margin:0 3px 3px 0;border-radius:50%;background:${i < s.air ? (i < need ? '#e8b04a' : '#a8dcea') : 'rgba(255,255,255,.09)'}"></i>`).join('');
    const rungs = Array.from({ length: DEEPEST }, (_, i) => `<div style="height:16px;margin-bottom:3px;border-radius:3px;font-size:10px;line-height:16px;text-align:center;color:${i + 1 === s.d ? '#1a120c' : '#8a7a68'};background:${i + 1 === s.d ? '#f0c878' : `rgba(0,0,0,${0.25 + i * 0.07})`}">${i + 1}</div>`).join('');
    const bag = s.bag.length ? s.bag.map((f) => `<li><b>${esc(f.name)}</b>${s.over ? `${this.fresh.includes(f) ? ' <small>(new)</small>' : ''}<br><small>${esc(f.text)}</small>` : ''}</li>`).join('') : '<li><small>Nothing yet.</small></li>';
    const b = (k: string, t: string, off = false) => `<button class="btn" data-do="${k}"${off ? ' disabled' : ''}>${t}</button>`;
    const stuck = s.hand ? ['', 'It’s loose. One breath should do it.', 'It’s stuck. Two breaths, maybe three.', 'It’s stuck fast. Three breaths, maybe four.'][s.hand.pull] : '';
    const acts = s.over ? `${b('again', 'Go down again')}${b('close', 'That’ll do')}` : s.hand ? `${b('pull', 'Pull')}${b('leave', 'Leave it')}` : `${b('feel', 'Feel about (1)')}${b('down', 'Go deeper (1)', s.d >= DEEPEST)}${b('up', `Tug the rope (${need})`)}`;
    el.innerHTML = `<div class="tv-box" style="max-width:560px;background:radial-gradient(ellipse at 50% 20%, #4a382a, #241a14 60%, #120d0a)"><div class="tv-head"><b>Down the Pitch</b><span class="tv-marks">${this.left()} full-pay ${this.left() === 1 ? 'dive' : 'dives'} left today</span><button class="tv-x" data-do="${s.over ? 'close' : 'up'}" title="${s.over ? 'Close' : 'Tug the rope'}">✕</button></div>
      <div style="display:grid;grid-template-columns:44px 1fr;gap:16px;margin-top:10px"><div title="How far down you are">${rungs}</div><div>
      <p class="tv-say" style="min-height:62px;font-size:18px">${esc(s.say)}${stuck ? `<br><small style="opacity:.75">${stuck}</small>` : ''}</p>
      <div>${air}</div><p class="tv-note" style="color:${col}">${s.over ? (this.pay ? `The book pays ${this.pay} marks.` : 'Nothing for the book.') : `${s.air} breaths left. It takes ${need} to come up from here.`}</p>
      <p class="tv-note" style="margin-bottom:2px">In the bag:</p><ul style="margin:0 0 10px;padding-left:18px">${bag}</ul></div></div>
      <div class="tv-foot" style="gap:8px;flex-wrap:wrap">${acts}<span class="tv-status">${this.found()} of ${FINDS.length} things brought up so far</span></div></div>`;
    el.querySelectorAll<HTMLElement>('[data-do]').forEach((x) => x.addEventListener('click', () => this.act(x.dataset.do!)));
  }
  private act(k: string): void {
    const s = this.s; if (!s) return;
    if (k === 'close') { this.close(); return; }
    if (k === 'again') { this.close(); this.begin(); return; }
    if (s.over) return;
    this.h.sound('click');
    if (k === 'feel') this.feel(); else if (k === 'pull' && s.hand) this.pull(); else if (k === 'leave') { s.hand = null; s.say = 'You leave it where it is. It’s waited this long.'; } else if (k === 'down') this.deeper(); else if (k === 'up') this.up();
    this.render();
  }
}
export { FIND_BY };
