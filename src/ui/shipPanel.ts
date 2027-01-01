// The helm's display (owner 2026-12-25: "improve ui on ship and fov"). It used to be two lines of small print in the
// middle of the view. At the helm there are no skills to use, so this takes the bar's place at the foot of the screen:
// a dial with her seen from above and the wind blowing round her, a broadside either side of it filling as it loads,
// her hull and rigging on the left, and her speed and sail on the right, each with the key or the button that works it.

export interface HelmState {
  name: string; hp: number; max: number; rig: number; sails: number; knots: number;
  /** Where the wind blows to, against her bow (0: dead astern, driving her; PI: in her teeth), and how hard, 0 to 1. */
  wind: number; force: number;
  /** How much of each broadside is loaded, 0 to 1, and the seconds left; the chasers', or null if she has none. */
  guns: [{ u: number; s: number }, { u: number; s: number }] | null; chase: number | null;
  foe: { name: string; off: number; bearing: number } | null;
  /** Something the bosun wants you to know (near enough to board, and the like). */
  word?: string | null;
  /** 0 to 1: how much of a gale it is. */
  gale: number;
  /** What to press for a key: itself, or a controller's button. */
  label: (key: string) => string;
}

const SAILS = ['Sails furled', 'Fighting sail', 'All sail set'];
const C = 60; // the dial's middle, in its own units
const at = (a: number, r: number) => `${(C + Math.sin(a) * r).toFixed(1)} ${(C - Math.cos(a) * r).toFixed(1)}`;
const arc = (a: number, b: number, r: number) => `M${at(a, r)}A${r} ${r} 0 ${Math.abs(b - a) > Math.PI ? 1 : 0} ${b > a ? 1 : 0} ${at(b, r)}`;
/** The wind against her sail, in words a landsman follows. */
const point = (off: number) => (off < 0.6 ? 'Wind behind you' : off < 1.25 ? 'Good wind' : off < 1.95 ? 'Wind on the side' : off < 2.5 ? 'Close to the wind' : 'Into the wind');

export class ShipPanel {
  private root: HTMLDivElement | null = null;
  private q = <T extends Element>(s: string) => this.root!.querySelector<T>(s as string)!;
  private last = '';

  hide(): void { if (this.root) { this.root.remove(); this.root = null; this.last = ''; document.body.classList.remove('at-helm'); } }

  show(s: HelmState): void {
    if (!this.root) this.make();
    const key = JSON.stringify([s.name, Math.round(s.hp), s.max, s.rig.toFixed(2), s.sails, s.knots.toFixed(1), s.wind.toFixed(2), s.force.toFixed(2), s.guns?.map((g) => g.u.toFixed(2)), s.chase?.toFixed(2), s.word, s.foe && [s.foe.name, Math.round(s.foe.off), s.foe.bearing.toFixed(1)], s.gale > 0.45, s.label('Z'), s.label('W')]);
    if (key === this.last) return;
    this.last = key;
    const text = (sel: string, t: string) => { const e = this.q(sel); if (e.textContent !== t) e.textContent = t; };
    const off = Math.abs(Math.atan2(Math.sin(s.wind), Math.cos(s.wind)));
    text('.sh-name', s.name);
    text('.sh-hull b', `${Math.max(0, Math.round(s.hp))} / ${s.max}`);
    const hp = Math.max(0, s.hp / s.max);
    this.q<HTMLElement>('.sh-hull i').style.width = `${hp * 100}%`; this.q('.sh-hull').classList.toggle('low', hp < 0.3);
    text('.sh-rig b', `${Math.round(s.rig * 100)}%`);
    this.q<HTMLElement>('.sh-rig i').style.width = `${s.rig * 100}%`; this.q('.sh-rig').classList.toggle('low', s.rig < 0.4);
    text('.sh-knots b', s.knots.toFixed(1));
    text('.sh-sail span', SAILS[s.sails]);
    this.root!.querySelectorAll('.sh-pips i').forEach((e, i) => e.classList.toggle('on', i < s.sails));
    text('.sh-wind', point(off));
    this.q('.sh-wind').className = `sh-wind ${off < 1.95 ? 'good' : off < 2.5 ? 'fair' : 'bad'}`;
    // the wind, an arrow from where it comes, longer the harder it blows; the sails set to it
    const from = s.wind + Math.PI;
    this.q('.d-wind').setAttribute('transform', `rotate(${((from * 180) / Math.PI).toFixed(1)} ${C} ${C})`);
    this.q('.d-wind').setAttribute('class', `d-wind ${off < 1.95 ? 'good' : off < 2.5 ? 'fair' : 'bad'}`);
    this.q('.d-gust').setAttribute('d', `M${C} 3 V${(12 + s.force * 9).toFixed(1)}`);
    const brace = Math.max(-0.9, Math.min(0.9, Math.atan2(Math.sin(s.wind), Math.cos(s.wind)) * 0.45)) * (180 / Math.PI);
    this.q('.d-sails').setAttribute('transform', `rotate(${brace.toFixed(1)} ${C} ${C})`);
    this.root!.querySelectorAll<SVGElement>('.d-sails path').forEach((e, i) => { e.style.opacity = i < s.sails ? '1' : '0.12'; });
    // the guns
    for (const i of [0, 1] as const) {
      const g = s.guns?.[i] ?? null, sd = i ? 1 : -1, e = this.q<SVGElement>(`.d-gun${i}`), box = this.q<HTMLElement>(`.sh-gun${i}`);
      box.style.visibility = g ? '' : 'hidden'; this.q<SVGElement>(`.d-gunb${i}`).style.display = e.style.display = g ? '' : 'none';
      if (!g) continue;
      const ready = g.u >= 0.999;
      e.setAttribute('d', arc(sd * 2.25, sd * (2.25 - 1.36 * Math.max(0.02, g.u)), 47)); e.classList.toggle('ready', ready);
      box.classList.toggle('ready', ready);
      text(`.sh-gun${i} span`, ready ? 'Ready' : `${g.s.toFixed(0)}s`);
    }
    // keys, or a controller's buttons
    for (const [sel, key] of [['.sh-gun0 kbd', 'Z'], ['.sh-gun1 kbd', 'C'], ['.k-up', 'W'], ['.k-dn', 'S'], ['.sh-chase kbd', 'R']]) text(sel, s.label(key));
    const ch = this.q<HTMLElement>('.sh-chase'); ch.hidden = s.chase === null;
    if (s.chase !== null) text('.sh-chase span', s.chase > 0 ? `Chasers ${s.chase.toFixed(0)}s` : 'Chasers ready');
    // whoever's near and means you harm; or the gale
    const note = this.q<HTMLElement>('.sh-note'), foe = this.q<SVGElement>('.d-foe');
    foe.style.display = s.foe ? '' : 'none';
    if (s.foe) foe.setAttribute('transform', `rotate(${((s.foe.bearing * 180) / Math.PI).toFixed(1)} ${C} ${C})`);
    const warn = s.gale > 0.45 && s.sails === 2;
    note.hidden = !s.foe && !warn && !s.word; note.classList.toggle('warn', warn);
    text('.sh-note', s.word ? s.word : warn ? 'Too much sail for this wind. Take some in' : s.foe ? `${s.foe.name}, ${Math.round(s.foe.off)} off` : '');
  }

  private make(): void {
    const el = (this.root = document.createElement('div'));
    el.id = 'shippanel'; el.className = 'hud-only';
    el.innerHTML = `<div class="sh-note" hidden></div>
<div class="sh-plate frame">
  <div class="sh-side">
    <div class="sh-name"></div>
    <div class="sh-row sh-hull"><span>Hull</span><div class="sh-bar"><i></i></div><b></b></div>
    <div class="sh-row sh-rig"><span>Rigging</span><div class="sh-bar"><i></i></div><b></b></div>
  </div>
  <div class="sh-gun sh-gun0"><kbd></kbd><em>Port</em><span></span></div>
  <svg class="sh-dial" viewBox="0 0 ${C * 2} ${C * 2}">
    <circle cx="${C}" cy="${C}" r="57" class="d-rim"/><circle cx="${C}" cy="${C}" r="52" class="d-sea"/>
    <path d="M22 44q6-4 12 0t12 0M74 36q6-4 12 0t12 0M24 88q6-4 12 0M82 86q6-4 12 0t6 0" class="d-waves"/>
    <path d="${arc(-0.89, -2.25, 47)}" class="d-gunb d-gunb0"/><path d="${arc(0.89, 2.25, 47)}" class="d-gunb d-gunb1"/>
    <path class="d-gun d-gun0"/><path class="d-gun d-gun1"/>
    <path d="M60 25C69 36 72 48 71 64L68 88Q60 92 52 88L49 64C48 48 51 36 60 25Z" class="d-hull"/>
    <path d="M60 31C67 40 69 50 68 64L66 85Q60 88 54 85L52 64C51 50 53 40 60 31Z" class="d-deck"/><path d="M60 27V14" class="d-sprit"/>
    <g class="d-sails"><path d="M42 53Q60 38 78 53Q60 48 42 53Z"/><path d="M40 73Q60 58 80 73Q60 68 40 73Z"/></g>
    <g class="d-wind"><path class="d-gust"/><path d="M${C} 27 l-6 -10 h12 Z" class="d-head"/></g>
    <g class="d-foe"><path d="M${C} 1 l5 8 h-10 Z"/></g>
  </svg>
  <div class="sh-gun sh-gun1"><kbd></kbd><em>Starboard</em><span></span></div>
  <div class="sh-side right">
    <div class="sh-knots"><b></b><span>knots</span><div class="sh-wind"></div></div>
    <div class="sh-sail"><kbd class="k-up"></kbd><kbd class="k-dn"></kbd><div class="sh-pips"><i></i><i></i></div><span></span></div>
    <div class="sh-chase"><kbd></kbd><span></span></div>
  </div>
</div>`;
    document.getElementById('ui')!.appendChild(el);
    document.body.classList.add('at-helm');
  }
}
