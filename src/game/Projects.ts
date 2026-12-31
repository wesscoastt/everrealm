import * as THREE from 'three';
import { boardAt, foremanAt, isOpen, LAST_STAGE, onPlot, PLOT_D, PLOT_W, PROJECT_BY_ID, PROJECT_XP, PROJECTS, type ProjectDef } from '../data/projects';
import { freshProject, giveTo, wantsAt, WORTH, type ProjectState } from '../../server/projectNeeds.mjs';
import { ITEMS } from '../data/items';
import { B } from '../world/blocks';
import { realmNow } from '../world/clock';
import { chunkKey } from '../world/VoxelWorld';
import { houseInto, type PropDesc, type Site, type TrimId } from '../world/sites';
import type { RegionId } from '../world/terrain';
import type { SkillId } from '../data/items';
import type { MapMarker, ProjectView } from '../ui/Hud';
import type { Building } from './Building';

// Town projects (data/projects.ts): what the realm says has been given, the building as far as it's got, and the giving.
// With no realm to ask (playing alone, or it's asleep) your save keeps a count of its own, so the work's never lost to you;
// when the realm answers, its count is the one that's shown.

export interface ProjectsHost {
  building: Building;
  player(): THREE.Vector3; online(): boolean; name(): string;
  send(m: Record<string, unknown>): void;
  flag(k: string): unknown; setFlag(k: string, v: unknown): void;
  count(item: string): number; stored(item: string): number; fetch(items: Record<string, number>): Promise<boolean>;
  take(item: string, n: number): number; give(item: string, n: number): boolean;
  xp(skill: SkillId, n: number): void; standing(region: RegionId, n: number): void; bump(k: string, by: number): void;
  say(t: string): void; banner(a: string, b: string): void; sfx(n: 'pickup' | 'equip' | 'fail' | 'discover'): void;
  redraw(): void; save(): void;
}

const DAY = 86_400_000, today = () => Math.floor(realmNow() / DAY);

export class Projects {
  /** The realm's count, once it's told us. */
  private realm: Record<string, ProjectState> | null = null;
  private asked = -1e9; private lookT = 0; private now = 0;
  private readonly shown = new Map<string, number>();
  /** The window: which town's. */
  at: string | null = null;
  private waiting = 0;

  constructor(private readonly h: ProjectsHost) {}

  state(id: string): ProjectState {
    if (this.realm) return this.realm[id] ?? freshProject();
    const own = this.h.flag('projects') as Record<string, ProjectState> | undefined;
    return own?.[id] ?? freshProject();
  }
  open(id: string): boolean { return isOpen(this.state(id), realmNow()); }
  /** For the foremen (data/content/projects.ts). */
  facts(id: string): { stage: number; open: boolean; gift: boolean } { const s = this.state(id); return { stage: s.stage, open: this.open(id), gift: this.open(id) && this.h.flag('projday:' + id) !== today() }; }
  /** What more you learn at something, in a country whose building's open. */
  bonus(skill: SkillId, region: RegionId): number { return PROJECTS.some((d) => d.skill === skill && d.region === region && this.open(d.id)) ? PROJECT_XP : 0; }

  message(m: Record<string, unknown>): void {
    if (m.t === 'projAll') { this.realm = m.p as Record<string, ProjectState>; this.h.redraw(); return; }
    if (m.t === 'projTook') { this.took(String(m.id), String(m.item), Number(m.n) || 0); return; }
    if (m.t !== 'projOne' || !PROJECT_BY_ID[String(m.id)]) return;
    const d = PROJECT_BY_ID[String(m.id)], was = this.state(d.id).stage, p = m.p as ProjectState;
    (this.realm ??= {})[d.id] = p;
    if (m.done) this.finished(d, was, p);
    this.h.redraw();
  }
  private finished(d: ProjectDef, was: number, p: ProjectState): void {
    if (p.stage > was) { this.h.banner(d.town, d.stages[was][1]); this.h.sfx('discover'); if (p.stage < LAST_STAGE) this.h.say(`${d.town}: ${d.stages[was][1].toLowerCase()}. Next, ${d.stages[p.stage][0].toLowerCase()}.`); }
    else this.h.say(`${d.name} in ${d.town} has its stores for the week.`);
  }

  update(dt: number): void {
    this.now += dt;
    if (!this.h.online()) this.realm = null;
    else if (this.now - this.asked > (this.realm ? 600 : 8)) { this.asked = this.now; this.h.send({ t: 'projGet' }); }
    if ((this.lookT -= dt) > 0) return;
    this.lookT = 0.5;
    const P = this.h.player();
    for (const d of PROJECTS) {
      const near = Math.abs(d.x0 + 7 - P.x) < 230 && Math.abs(d.z0 + 6 - P.z) < 230, stage = this.state(d.id).stage, now = this.shown.get(d.id);
      if (!near) { if (now !== undefined) { this.h.building.takeDown('project-' + d.id); this.shown.delete(d.id); } continue; }
      if (now === stage) continue;
      this.shown.set(d.id, stage); this.raise(d, stage);
    }
  }

  /** The building as far as it's got: string and stakes; the floor and its posts; the walls, in scaffolding; the roof; done. */
  private raise(d: ProjectDef, stage: number): void {
    const b = d.build, turned = d.door === 'e' || d.door === 'w', w = turned ? b.d : b.w, dd = turned ? b.w : b.d;
    const x0 = Math.floor(d.x0 + (PLOT_W - w) / 2), z0 = Math.floor(d.z0 + (PLOT_D - dd) / 2), top = d.base + b.floors * 4;
    const blocks = new Map<number, [number, number, number, number][]>();
    const set = (x: number, y: number, z: number, id: number): void => { x = Math.floor(x); y = Math.floor(y); z = Math.floor(z); const k = chunkKey(x >> 5, z >> 5); let a = blocks.get(k); if (!a) blocks.set(k, (a = [])); a.push([x, y, z, id]); };
    const site: Site = { id: 'project-' + d.id, name: '', region: d.region, x: d.x0 + 7, z: d.z0 + 6, r: 200, named: false, props: [], rects: [], impostor: [] };
    const corner = (x: number, z: number): boolean => (x === x0 || x === x0 + w - 1) && (z === z0 || z === z0 + dd - 1);
    if (stage >= 1) {
      // The floor first, with a post at each corner; then the walls to the top; then what's over them
      const keep = (x: number, y: number, z: number, id: number): boolean => id === B.Air || stage >= 3 || y < d.base || (stage === 2 ? y < top : corner(x, z) && y < d.base + 3);
      houseInto({ set: (x, y, z, id) => { if (keep(Math.floor(x), Math.floor(y), Math.floor(z), id)) set(x, y, z, id); } }, site, x0, z0, w, dd, b.floors, d.base, b.roof, d.door, { role: b.role, wall: b.wall, front: b.front, trim: ['hood', 'shutters'] as TrimId[], impostor: false } );
      // (what's put up with the house waits its turn: the roof with the roof, and the rest when it's finished)
      if (stage < LAST_STAGE) site.props = site.props.filter((p) => stage >= 3 && ['roof', 'cone', 'shutter', 'doorHood'].includes(p.t));
    }
    const put = (t: PropDesc['t'], x: number, z: number, o: Partial<PropDesc> = {}): void => { const at = onPlot(d, x, z); site.props.push({ t, x: at.x, y: d.base, z: at.z, ...o, ry: at.ry + (o.ry ?? 0) } as PropDesc); };
    if (stage < LAST_STAGE) {
      // What's lying about while they build
      put('woodpile', -5.8, 3.6, { len: 3 }); put('crate', 5.4, 4.4); put('crate', 6.1, 3.7); put('barrel', 4.6, 5);
      if (stage >= 1) put('cart', 5.6, -4.6, { ry: 0.5 });
      if (stage === 2 || stage === 3) {
        // Scaffolding round the outside, and only along the front once the roof's on
        const h = b.floors * 4, fz = b.d / 2 + 0.9, sx = b.w / 2 + 0.9;
        put('scaffold', 0, fz, { len: b.w + 2, h });
        if (stage === 2) { put('scaffold', 0, -fz, { len: b.w + 2, h, ry: Math.PI }); put('scaffold', sx, 0, { len: b.d, h, ry: Math.PI / 2 }); put('scaffold', -sx, 0, { len: b.d, h, ry: -Math.PI / 2 }); }
      }
    } else {
      for (const p of d.dress) put(p.t, p.at[0], p.at[1], { ry: p.ry, len: p.len, color: p.color, tint: p.tint });
      put('bunting', 0, 6.3, { len: 12, color: '#a8382c' });
    }
    const at = boardAt(d);
    site.props.push({ t: 'notice', x: at.x, y: d.base, z: at.z, ry: at.ry });
    this.h.building.put(site.id, String(stage), blocks, site);
  }

  // ---------------------------------------------------------------- Giving
  view(): ProjectView | null {
    const d = this.at ? PROJECT_BY_ID[this.at] : null; if (!d) return null;
    const s = this.state(d.id), wants = wantsAt(d.id, s.stage) ?? {}, built = s.stage >= LAST_STAGE, left = s.until - realmNow();
    return {
      name: d.name, town: d.town, blurb: d.blurb, stage: s.stage, stages: d.stages.map((x) => x[0]), busy: this.waiting > this.now,
      what: built ? 'Stores for the week' : d.stages[s.stage][0],
      status: built ? (left > 0 ? `Open for ${left > DAY ? `${Math.ceil(left / DAY)} more days` : 'the rest of today'}` : 'Shut till it has its stores') : `Stage ${s.stage + 1} of ${LAST_STAGE}`,
      perk: `While it’s open, everybody learns ${Math.round(PROJECT_XP * 100)}% more ${d.skill} in this country, and ${d.foreman.name} has something for you once a day.`,
      needs: Object.entries(wants).map(([item, need]) => ({ item, need, got: Math.min(need, s.got[item] ?? 0), have: this.h.count(item) + this.h.stored(item) })),
      givers: Object.entries(s.by).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name, n]) => ({ name, n, you: name === this.h.name() })),
      mine: Number(this.h.flag('projg:' + d.id) ?? 0), alone: !this.realm,
    };
  }

  /** Hand some over: out of your pack first, and the rest out of your material storage. */
  async give(item: string, n: number): Promise<void> {
    const d = this.at ? PROJECT_BY_ID[this.at] : null, H = this.h; if (!d || this.waiting > this.now) return;
    const s = this.state(d.id), want = (wantsAt(d.id, s.stage)?.[item] ?? 0) - (s.got[item] ?? 0);
    n = Math.min(n, want, H.count(item) + H.stored(item)); if (n <= 0) { H.sfx('fail'); return; }
    this.waiting = this.now + 6;
    if (H.count(item) < n) { await H.fetch({ [item]: n }); n = Math.min(n, H.count(item)); }
    if (n <= 0) { this.waiting = 0; H.say('It wouldn’t come out of your storage. Is there room in your pack?'); H.sfx('fail'); H.redraw(); return; }
    if (this.realm) { H.send({ t: 'projGive', id: d.id, item, n }); return; }
    // Nobody but you: your own count
    const all = { ...((H.flag('projects') as Record<string, ProjectState> | undefined) ?? {}) }, p = structuredClone(all[d.id] ?? freshProject()), was = p.stage;
    const r = giveTo(d.id, p, item, n, H.name(), realmNow());
    all[d.id] = p; H.setFlag('projects', all);
    this.took(d.id, item, r.took);
    if (r.done) this.finished(d, was, p);
    H.redraw();
  }
  private took(id: string, item: string, n: number): void {
    this.waiting = 0;
    const d = PROJECT_BY_ID[id], H = this.h; if (!d) return;
    if (n <= 0) { H.sfx('fail'); H.redraw(); return; }
    n = H.take(item, n);
    const worth = n * (WORTH[item] ?? 1);
    H.sfx('pickup'); H.say(`You give ${n} ${ITEMS[item]?.name.toLowerCase() ?? item} to ${d.name.replace(/^The /, 'the ')}.`);
    H.xp(d.skill, worth * 5); H.standing(d.region, Math.max(1, Math.round(worth / 6)));
    H.setFlag('projg:' + id, Number(H.flag('projg:' + id) ?? 0) + worth); H.bump('given', worth);
    H.save(); H.redraw();
  }
  gift(id: string): void {
    const d = PROJECT_BY_ID[id]; if (!d || !this.facts(id).gift) return;
    if (!this.h.give(d.daily[0], d.daily[1])) { this.h.say('Your pack’s full.'); return; }
    this.h.setFlag('projday:' + id, today());
  }

  /** The board on each plot (the foreman's spoken to like anybody). */
  candidates(p: THREE.Vector3): { label: string; sub: string; pos: THREE.Vector3; id: string }[] {
    return PROJECTS.flatMap((d) => { const a = boardAt(d); return Math.hypot(a.x - p.x, a.z - p.z) < 2.6 && Math.abs(d.base - p.y) < 3 ? [{ label: d.name, sub: this.state(d.id).stage < LAST_STAGE ? 'See what’s wanted' : 'See the stores', pos: new THREE.Vector3(a.x, d.base + 1.2, a.z), id: d.id }] : []; });
  }
  markers(): MapMarker[] { return PROJECTS.map((d) => { const a = foremanAt(d); return { x: a.x, z: a.z, kind: 'project' as const, label: this.state(d.id).stage < LAST_STAGE ? `${d.name}: being built` : d.name }; }); }
}
