import { ALL_LOGS } from '../data/woodsAndOres';
import * as THREE from 'three';
import * as P from '../world/props';
import { logSeat } from '../world/campProps';
import { Humanoid, type AnimState, type Appearance } from '../entities/humanoid';
import { mountModel, type CreatureModel } from '../entities/creatures';
import { characterDetail } from '../entities/lod';
import { VoxelWorld } from '../world/VoxelWorld';
import { regionAt } from '../world/terrain';
import { inMorrowWaters } from '../world/morrow';
import { inSerra } from '../world/serra';
import { DAY_MINUTES, realmHour, realmNow } from '../world/clock';
import { wagonOf, type Land } from '../data/roadCompanies';
import { HALTS, HALT_LINES, WHEEL_LINES, type Halt } from '../data/roadHalts';
import { lanternMesh } from './Roadfolk';

// Stopping places by the road (owner 2026-12-31: "make public roads feel alive with travellers"). There's a ring of
// stones with a cold fire in it every few hundred blocks, on level ground beside the way (data/roadHalts.ts). Some of
// the time somebody's there: a carter and company round the fire with the wagon pulled up behind, bedded down after
// dark; a wagon on three wheels and two people looking at the fourth; or players, practising. Who's stopped where is
// worked out from the realm's clock, a new answer every half day, so it's the same for everybody.
//
// You can cook at a fire that's lit. A broken wheel wants three logs of any wood: mend it and they pay you for it.
// (Mended is for you: the next player along can mend it too.)

const SHOW = 90, KEEP = 120;
const LOGS = ALL_LOGS;
export const WHEEL_LOGS = 3, WHEEL_MARKS = 18, WHEEL_XP = 90;
/** Half a realm day. */
const SPELL = (DAY_MINUTES * 60_000) / 2;

type Kind = 'cold' | 'camp' | 'wheel' | 'waits';

export interface RoadHaltsHost {
  scene: THREE.Object3D;
  voxels: VoxelWorld;
  props: P.PropMaterials;
  player(): THREE.Vector3;
  /** Dressed as people on the road are, from a seed. */
  look(r: () => number, over: Partial<Appearance>): Appearance;
  count(id: string): number;
  take(id: string, n: number): void;
  reward(marks: number, xp: number): void;
  flag(k: string): unknown;
  setFlag(k: string, v: unknown): void;
  say(at: THREE.Vector3, h: number, text: string): void;
  sfx(n: 'chop' | 'fail' | 'coin', v?: number): void;
  hammer(): void;
  system(t: string): void;
}

interface Person { m: Humanoid; state: AnimState; at: THREE.Vector3 }
interface Live { h: Halt; key: string; kind: Kind; root: THREE.Group; people: Person[]; rig?: CreatureModel; loose?: THREE.Object3D; at?: THREE.Vector3; mended: boolean; sayIn: number; line: number }

const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Who's stopped at a halt in one spell of the realm's clock. */
export function haltKind(i: number, spell: number): Kind {
  const r = seeded(hash(`halt${i}.${spell}`))();
  return r < 0.2 ? 'cold' : r < 0.56 ? 'camp' : r < 0.82 ? 'wheel' : 'waits';
}

export class RoadHalts {
  private live = new Map<number, Live>();
  private lookT = 0;

  constructor(private readonly host: RoadHaltsHost) {}

  private spell(): number { return Math.floor(realmNow() / SPELL); }
  private mendedKey(i: number): string { return `${this.spell()}:${i}`; }
  private isMended(i: number): boolean { const m = this.host.flag('wheels'); return Array.isArray(m) && m.includes(this.mendedKey(i)); }

  update(dt: number, camera: THREE.Vector3, paused = false): void {
    const at = this.host.player(), hour = realmHour(), night = hour < 6 || hour >= 21;
    this.lookT -= dt;
    if (this.lookT <= 0) {
      this.lookT = 0.5;
      HALTS.forEach((h, i) => {
        const d = Math.hypot(h[0] - at.x, h[2] - at.z), was = this.live.get(i);
        if (d > KEEP) { if (was) this.drop(i); return; }
        const kind = haltKind(i, this.spell()), key = `${kind}${this.spell()}${night}`;
        // (a new spell, or nightfall, changes who's there, but not in front of you)
        if (was && was.key !== key && d > 55) this.drop(i);
        if (!this.live.has(i) && d < SHOW && this.host.voxels.isLoaded(h[0], h[2]) && this.clear(h)) this.build(i, h, kind, key, night);
      });
    }
    for (const L of this.live.values()) {
      const d = Math.hypot(L.h[0] - at.x, L.h[2] - at.z);
      for (const p of L.people) { p.m.update(dt, 0); characterDetail(p.m.root, p.at.distanceTo(camera)); }
      L.rig?.update(dt, 0);
      if (paused || d > 11 || !L.people.length || (night && L.kind === 'camp' && L.people.length < 2)) continue;
      L.sayIn -= dt;
      if (L.sayIn > 0) continue;
      // They talk among themselves, a line each in turn, and stop when they've said it
      const talk = L.kind === 'wheel' ? (L.mended ? WHEEL_LINES.after : WHEEL_LINES.before) : HALT_LINES[L.kind as 'camp' | 'waits'];
      const awake = L.people.filter((p) => p.state !== 'sleep');
      if (!awake.length) continue;
      const set = talk[(hash(L.key) + Math.floor(L.line / 8)) % talk.length], k = L.line % 8;
      if (k < set.length) { const who = awake[k % awake.length]; this.host.say(who.at, who.state === 'seated' ? 1.9 : 2.3, set[k]); }
      L.sayIn = k + 1 < set.length ? 4 : 9;
      L.line++;
    }
  }

  /** Still level and open, whatever's been built or dug since the places were picked. */
  private clear(h: Halt): boolean {
    const V = this.host.voxels;
    for (const [dx, dz] of [[0, 0], [-3, 0], [3, 0], [0, -4], [0, 3]]) if (!V.isLoaded(h[0] + dx, h[2] + dz) || Math.abs(V.groundBelow(h[0] + dx + 0.5, h[1] + 3, h[2] + dz + 0.5) - h[1]) > 0.6) return false;
    return true;
  }

  private drop(i: number): void {
    const L = this.live.get(i);
    if (!L) return;
    this.host.scene.remove(L.root);
    this.live.delete(i);
  }

  private build(i: number, h: Halt, kind: Kind, key: string, night: boolean): void {
    const M = this.host.props, r = seeded(hash(`halt${i}.${key}`)), root = new THREE.Group();
    // (the place's own +z looks at the road)
    root.position.set(h[0] + 0.5, h[1], h[2] + 0.5);
    root.rotation.y = h[4];
    const land: Land = regionAt(h[0], h[2]).a === 'debatable' ? 'war' : inSerra(h[2]) ? 'serra' : inMorrowWaters(h[0], h[2]) ? 'morrow' : 'counties';
    const L: Live = { h, key, kind, root, people: [], mended: kind === 'wheel' && this.isMended(i), sayIn: 1.5 + r() * 2, line: 0 };
    const put = (o: THREE.Object3D, x: number, y: number, z: number, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; root.add(o); return o; };
    root.updateMatrixWorld(true);
    const person = (over: Partial<Appearance>, state: AnimState, x: number, z: number, ry: number, held?: string, lift = 0) => {
      const m = new Humanoid(this.host.look(r, over));
      if (held) m.setHeld(held);
      m.setState(state);
      put(m.root, x, lift, z, ry);
      L.people.push({ m, state, at: root.localToWorld(new THREE.Vector3(x, 0, z)) });
      return m;
    };
    const lit = kind === 'camp' || kind === 'waits';
    if (kind !== 'wheel') {
      put(P.firepit(M), 0, 0, -0.4);
      put(logSeat(M, 2.2, i), 0, 0, -2.1);
      put(logSeat(M, 1.8, i + 1), -2.1, 0, -0.4, Math.PI / 2);
    }
    if (lit) {
      const flame = new THREE.Mesh(P.campFlame(), M.fire);
      put(flame, 0, 0.1, -0.4);
      const light = new THREE.PointLight('#ff9a40', night ? 2.2 : 0.8, 11, 1.6);
      put(light, 0, 1, -0.4);
    }
    if (kind === 'camp') {
      const rig = (L.rig = mountModel(wagonOf(r, land, 'covered')));
      put(rig.root, -0.6, 0, -4.1, Math.PI / 2);
      rig.setAnim('graze');
      put(lanternMesh(), 1.9, 0.12, -3.0).visible = night;
      if (night) {
        // One sits up, the rest are asleep
        for (const [x, tint] of [[2.2, '#7a3a2e'], [3.6, '#3a5a4a']] as const) {
          const g = new THREE.Group();
          g.add(new THREE.Mesh(P.box(0.9, 0.05, 2), P.flat('#4a4436')).translateY(0.03), new THREE.Mesh(P.box(0.62, 0.22, 0.3), P.flat('#6a5a3e')).translateY(0.13).translateZ(-0.85));
          g.add(new THREE.Mesh(P.box(0.84, 0.34, 1.3), P.flat(tint)).translateY(0.2).translateZ(0.3));
          put(g, x, 0, 0.6);
        }
        person({ top: 4, hat: 'hood', shoes: 1 }, 'seated', -0.4, -2.1, 0);
        person({ top: 6, hat: 'cap' }, 'seated', -2.1, -0.2, Math.PI / 2);
      } else {
        person({ top: 6, hat: 'wide' }, 'seated', -0.5, -2.1, 0);
        person({ top: 3, hat: r() < 0.5 ? 'kerchief' : 'none' }, 'seated', 0.55, -2.1, 0);
        person({ top: 6, apron: true, hat: 'cap' }, 'cook', 0, 0.75, Math.PI);
        if (r() < 0.5) person({ top: 4, shoulderPads: '#7a7a7a', hat: 'coif', shoes: 1 }, 'idle', 2.6, -1.4, -1.2, 'sword');
      }
    } else if (kind === 'waits') {
      person({ top: 3, hat: 'feathered', tunic: '#a83a3a', cape: '#2a4a7a' }, 'perform', 1.9, -0.3, -0.7, 'lute');
      person({ top: 3, hat: 'beret', tunic: '#2a6a6a' }, 'perform', 1.6, -1.6, -0.5, 'fiddle');
      person({ top: 6, hat: 'straw' }, r() < 0.5 ? 'jig' : 'clap', -0.5, 1.4, 2.4);
      person({ top: 6, hat: 'cap' }, 'seated', -2.1, -0.5, Math.PI / 2);
    } else if (kind === 'wheel') {
      const rig = (L.rig = mountModel(wagonOf(r, land, r() < 0.5 ? 'covered' : 'cart')));
      // (the side with the wheel off faces the road, so you see what's wrong as you come by)
      put(rig.root, -0.4, 0, -0.6, -Math.PI / 2);
      rig.setAnim('idle');
      const loose = new THREE.Group();
      // (the near back wheel, laid on the grass beside a block of wood that isn't tall enough)
      const w = rig.wheels[2].position, side = Math.sign(w.x) || 1, wx = -0.4 - w.z, wz = -0.6 + w.x;
      const wheel = rig.wheels[2].clone();
      wheel.position.set(0, 0.12, 0); wheel.rotation.set(0, 0, Math.PI / 2);
      loose.add(wheel);
      put(loose, wx + 0.5, 0, wz + side * 1.5);
      L.loose = loose;
      L.at = root.localToWorld(new THREE.Vector3(wx, 0.6, wz + side * 0.5));
      person({ top: 6, hat: 'wide' }, 'talk', wx - 1.6, wz + side * 1.1, side > 0 ? 0.5 : Math.PI - 0.5);
      person({ top: 6, hat: 'cap', apron: true }, 'crouch', wx - 0.1, wz + side * 0.95, side > 0 ? Math.PI : 0, 'hammer');
      this.stance(L);
    }
    this.live.set(i, L);
    this.host.scene.add(root);
  }

  /** The wagon down on one corner, or standing level again. */
  private stance(L: Live): void {
    const rig = L.rig;
    if (!rig || L.kind !== 'wheel') return;
    rig.wheels[2].visible = L.mended;
    if (L.loose) L.loose.visible = !L.mended;
    rig.root.rotation.order = 'YXZ';
    const w = rig.wheels[2].position;
    rig.root.rotation.z = L.mended ? 0 : -0.07 * Math.sign(w.x);
    rig.root.rotation.x = L.mended ? 0 : 0.045 * Math.sign(w.z);
    if (L.mended) for (const p of L.people) { p.state = p === L.people[0] ? 'wave' : 'idle'; p.m.setHeld('none'); p.m.setState(p.state); }
  }

  /** A wheel near enough to put your hands on, still off. */
  wheelNear(p: THREE.Vector3): { i: number; pos: THREE.Vector3 } | null {
    for (const [i, L] of this.live) {
      const at = L.at;
      if (L.kind !== 'wheel' || L.mended || !at) continue;
      if (Math.hypot(at.x - p.x, at.z - p.z) < 3.2 && Math.abs(at.y - p.y) < 3) return { i, pos: at };
    }
    return null;
  }
  logs(): number { return LOGS.reduce((n, id) => n + this.host.count(id), 0); }

  /** Three logs, a few minutes' work, and a wagon back on the road. */
  mend(i: number): void {
    const L = this.live.get(i), H = this.host;
    if (!L || L.mended) return;
    if (this.logs() < WHEEL_LOGS) { H.system(`Mending the wheel takes ${WHEEL_LOGS} logs, any wood.`); H.sfx('fail'); return; }
    let need = WHEEL_LOGS;
    for (const id of LOGS) { const k = Math.min(need, H.count(id)); if (k) { H.take(id, k); need -= k; } if (!need) break; }
    // (only this spell's are kept: the list never grows past the halts there are)
    const now = `${this.spell()}:`, had = H.flag('wheels');
    H.setFlag('wheels', [...(Array.isArray(had) ? (had as string[]).filter((k) => k.startsWith(now)) : []), this.mendedKey(i)]);
    H.hammer(); H.sfx('chop');
    L.mended = true; L.line = 0; L.sayIn = 0.6;
    this.stance(L);
    H.reward(WHEEL_MARKS, WHEEL_XP);
  }

  /** A fire somebody's keeping, to cook over. */
  fireNear(p: THREE.Vector3): THREE.Vector3 | null {
    for (const L of this.live.values()) {
      if (L.kind !== 'camp' && L.kind !== 'waits') continue;
      const at = L.root.localToWorld(new THREE.Vector3(0, 0.6, -0.4));
      if (Math.hypot(at.x - p.x, at.z - p.z) < 2.6 && Math.abs(at.y - p.y) < 3) return at;
    }
    return null;
  }

  /** What's standing near you, for the tests. */
  get view(): { i: number; kind: Kind; mended: boolean }[] { return [...this.live].map(([i, L]) => ({ i, kind: L.kind, mended: L.mended })); }
}
