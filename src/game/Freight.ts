import { type Load, type Offer, goodOf, offersAt, PORT_REACH, type Port, portOf, PORTS } from '../data/freight';
import type { BuiltShip } from '../data/shipParts';
import { KEELS } from '../data/shipParts';
import type { Ship } from './Sailing';

// What's under your hatch (data/freight.ts): taken on at a harbour, looked after on the way by the rule it goes by, and
// landed by bringing her in near the quay with her sails furled. It goes down with her if she does.

export interface FreightHost {
  ship(): Ship | null;
  flag(k: string): unknown; setFlag(k: string, v: unknown): void;
  day(): string; gale(): number;
  /** You've been across to Morrow: loads for over there are offered too. */
  far(): boolean;
  pay(marks: number, l: Load): void;
  /** A revenue cutter, sent after what you've got. */
  seek(): void;
  system(t: string): void; banner(t: string, s: string): void; sfx(n: string, v?: number): void; save(): void;
}

export class Freight {
  private tick = 0;
  private hull = -1;
  private volleys = 0;
  private told = new Map<string, number>();
  constructor(private readonly host: FreightHost) {}

  get loads(): Load[] { const v = this.host.flag('freight'); return Array.isArray(v) ? v as Load[] : []; }
  room(): number { const s = this.host.ship(); return s ? ((s.hull as Partial<BuiltShip>).cargo ?? KEELS[s.hull.id].cargo + 4) - this.loads.reduce((a, l) => a + (goodOf(l.good)?.size ?? 0), 0) : 0; }
  /** What it does to her speed. */
  drag(): number { return this.loads.some((l) => goodOf(l.good)?.rule === 'heavy') ? 0.8 : 1; }

  offers(port: string): Offer[] {
    const done = this.host.flag('freightDone') as { day: string; keys: string[] } | null, day = this.host.day();
    return offersAt(port, day, this.host.far()).filter((o) => !(done?.day === day && done.keys.includes(o.key)) && !this.loads.some((l) => l.key === o.key));
  }
  take(o: Offer): boolean {
    const g = goodOf(o.good)!, s = this.host.ship();
    if (!s) { this.host.system('You’ve no ship in the water to put it in. Call for yours, or hire one.'); this.host.sfx('fail'); return false; }
    if (this.room() < g.size) { this.host.system(`There’s no room for ${g.name}: it wants ${g.size} of hold, and you’ve ${Math.max(0, this.room())} free. A cargo hold or an open deck gives her more.`); this.host.sfx('fail'); return false; }
    const day = this.host.day(), done = this.host.flag('freightDone') as { day: string; keys: string[] } | null;
    this.host.setFlag('freightDone', { day, keys: [...(done?.day === day ? done.keys : []), o.key] });
    this.host.setFlag('freight', [...this.loads, { ...o, c: 1, t: 0 }]);
    this.host.banner(`${g.name[0].toUpperCase() + g.name.slice(1)} for ${portOf(o.to)!.name}`, g.care);
    this.host.system(`Loaded ${g.name} for ${portOf(o.to)!.name}: ${o.pay.toLocaleString()} marks if it gets there whole. ${g.care}`);
    this.host.sfx('pickup'); this.host.save();
    return true;
  }

  /** The harbour she's in, if she's in one. */
  port(): Port | null { const s = this.host.ship(); return s ? PORTS.find((p) => Math.hypot(p.x - s.pos.x, p.z - s.pos.z) < PORT_REACH) ?? null : null; }
  /** What there is to do at it from the helm. */
  prompts(): { label: string; sub: string; act: () => void }[] {
    const p = this.port(), s = this.host.ship();
    if (!p || !s || s.sails > 0) return [];
    const here = this.loads.filter((l) => l.to === p.id);
    if (here.length) return [{ label: `Land ${here.map((l) => goodOf(l.good)!.name).join(' and ')}`, sub: `At ${p.name}: ${here.reduce((a, l) => a + this.worth(l), 0).toLocaleString()} marks`, act: () => this.land(p, here) }];
    if (p.yard) return [];
    const o = this.offers(p.id)[0], g = o && goodOf(o.good);
    return o && g ? [{ label: `Take on ${g.name} for ${portOf(o.to)!.name}`, sub: `${o.pay.toLocaleString()} marks. ${g.care}`, act: () => { this.take(o); } }] : [];
  }
  worth(l: Load): number { const g = goodOf(l.good)!; return Math.round(l.pay * Math.max(0.1, g.rule === 'clock' && l.t > l.secs ? Math.max(0.35, 1 - (l.t - l.secs) / l.secs) * l.c : l.c)); }

  private land(p: Port, here: Load[]): void {
    for (const l of here) {
      const g = goodOf(l.good)!, m = this.worth(l), k = m / l.pay;
      this.host.pay(m, l);
      this.host.system(`The quay at ${p.name}: "${g.landed[k > 0.85 ? 0 : k > 0.4 ? 1 : 2]}"`);
      this.host.banner(`${g.name[0].toUpperCase() + g.name.slice(1)} landed`, `${m.toLocaleString()} marks${k > 0.97 ? ', and not a thing wrong with it' : ''}`);
    }
    this.host.setFlag('freight', this.loads.filter((l) => !here.includes(l)));
    this.host.setFlag('freightRuns', Number(this.host.flag('freightRuns') ?? 0) + here.length);
    this.host.sfx('coin'); this.host.save();
  }
  /** Gone to the bottom with her, or over the side. */
  lost(): void { const L = this.loads; if (!L.length) return; this.host.setFlag('freight', []); this.host.system(`${L.map((l) => goodOf(l.good)!.name).join(' and ').replace(/^./, (c) => c.toUpperCase())} went down with her.`); }
  /** One of your sides has fired. */
  fired(): void { this.volleys++; }

  /** Say a thing about a load, but not over and over. */
  private note(l: Load, t: string, every = 40): void { const now = performance.now() / 1000; if (now - (this.told.get(l.key) ?? -999) < every) return; this.told.set(l.key, now); this.host.system(t); }

  update(dt: number): void {
    if ((this.tick += dt) < 1) return;
    const sec = this.tick, s = this.host.ship(), L = this.loads; this.tick = 0;
    if (!s || !L.length || s.sinking >= 0) { this.hull = -1; this.volleys = 0; return; }
    const struck = this.hull >= 0 ? Math.max(0, (this.hull - s.hp) / s.hull.hp) : 0, gale = this.host.gale(); this.hull = s.hp;
    let boom = false;
    for (const l of L) {
      l.t += sec;
      const was = l.c, lose = (n: number) => { l.c = Math.max(0, l.c - n); };
      switch (goodOf(l.good)?.rule) {
        case 'fresh': if (l.t > l.secs) lose(sec / l.secs * 0.8); break;
        case 'glass': if (struck) { lose(struck * 1.6); this.note(l, 'Something below goes tinkle.', 8); } break;
        case 'powder': if (s.fires.length && Math.random() < 0.05 * sec) boom = true; else if (s.fires.length) this.note(l, 'She’s on fire, and there’s powder in the hold. Mend her, or lighten her.', 20); break;
        case 'tuned': if (this.volleys) { lose(0.09 * this.volleys); this.note(l, 'A long low note comes up from the hold.', 8); } break;
        case 'bees': if (s.sails >= 3 || (s.sails > 1 && Math.abs(s.roll) > 0.2)) { lose(0.008 * sec); this.note(l, 'The hold is humming. Take in some sail.', 14); } break;
        case 'gale': if (gale > 0.35) { lose(0.006 * sec * (gale + 0.5)); this.note(l, 'From below, twenty-four sheep, all at once.', 25); } break;
        case 'secret': if (!l.sought && l.t > 25 && Math.random() < 0.012 * sec) { l.sought = true; this.host.seek(); } break;
        default: break;
      }
      if (was > 0.5 && l.c <= 0.5) this.host.system(`You’ve lost half of ${goodOf(l.good)!.name}.`);
    }
    this.volleys = 0;
    if (boom) {
      const p = L.filter((l) => goodOf(l.good)?.rule === 'powder');
      this.host.setFlag('freight', L.filter((l) => !p.includes(l)));
      this.host.banner('The powder’s gone up', 'So has some of the ship'); this.host.sfx('thunder', 1);
      s.hp = Math.max(1, s.hp - s.hull.hp * 0.45); s.rig = Math.max(0.2, s.rig - 0.3); this.hull = s.hp; s.burn();
      return;
    }
    this.host.setFlag('freight', L);
  }

  /** For the helm: what you've got that minds most, and how it is. */
  word(x: number, z: number): string | null {
    const l = this.loads[0], g = l && goodOf(l.good), p = l && portOf(l.to);
    if (!l || !g || !p) return null;
    const d = Math.round(Math.hypot(p.x - x, p.z - z)), left = Math.round(l.secs - l.t), at = d < PORT_REACH;
    if (at) return `${p.name}. Furl your sails to land ${g.name}`;
    const clock = g.rule === 'clock' || g.rule === 'fresh' ? (left > 0 ? `, ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} left` : ', late') : '';
    return `${g.name[0].toUpperCase() + g.name.slice(1)} for ${p.name}, ${d}${clock}${l.c < 0.99 ? `, ${Math.round(l.c * 100)}% left` : ''}`;
  }
}
