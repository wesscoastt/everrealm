import * as THREE from 'three';
import { Enemy } from '../entities/Enemy';
import type { VoxelWorld } from '../world/VoxelWorld';
import type { MapMarker } from '../ui/Hud';
import type { Sfx } from '../systems/Audio';
import { ENEMIES } from '../data/gameplay';
import { ITEMS } from '../data/items';
import { CLEAN, QUARRY_OF, TROPHY_BEASTS, TROPHY_OF, isQuarry, type Quarry, type QuarryId, type TrophyBeast, type TrophyBeastId } from '../data/hunting';
import { heightAt, regionAt, roadDist, SEA } from '../world/terrain';
import { inRects, plan } from '../world/sites';
import { realmNow } from '../world/clock';

// Hunting (data/hunting.ts). Three things live here: the prints and the blood that game leaves as it runs, so a deer that's
// got away can be followed; the skinning, and what it's worth; and the trophy beasts' trails, a new one in each of their
// countries every day (UTC), the same for everybody: find the first sign on your map, read it, and follow the prints from
// sign to sign to where the beast is. It turns at bay when it's badly hurt. Or get close enough to lay a hand on it, and
// let it go: that's worth as much, and hunters think more of it.

export interface HuntingHost {
  scene: THREE.Scene; voxels: VoxelWorld;
  player(): THREE.Vector3; enemies(): Enemy[];
  addEnemy(e: Enemy): void; removeEnemy(e: Enemy): void;
  /** A bounty hunter's knack (data/jobs.ts): the chance of a second hide. */
  knack?(): number;
  level(): number; sneaking(): boolean; speed(): number; riding(): boolean; wearing(set: string): boolean;
  flag(k: string): unknown; setFlag(k: string, v: unknown): void;
  give(item: string, n: number): boolean; canTake(item: string): boolean;
  xp(n: number): void; bump(stat: string): void;
  say(t: string): void; banner(title: string, sub: string): void; floatAt(at: THREE.Vector3, h: number, t: string): void; sfx(n: Sfx, v?: number): void;
  pose(secs: number): void; discovered(region: string): boolean;
  tellGroup(data: unknown): void;
}
interface Cand { label: string; sub?: string; pos: THREE.Vector3; use: () => void }
interface Trail { t: TrophyBeast; at: [number, number][] }

const DAY = 86_400_000, SIGNS = 4, PRINTS = 260, LIFE = 75;
const today = () => Math.floor(realmNow() / DAY);
const WAYS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const way = (dx: number, dz: number) => WAYS[((Math.round(Math.atan2(dx, -dz) / (Math.PI / 4)) % 8) + 8) % 8];
/** The signs past the first, whatever the beast. */
const NEXT = [
  'The grass is flat here, and still warm. You only just missed it.',
  'There’s hair on this thorn, about as high as your chest.',
  'It stood here and listened. The prints are deeper at the front.',
  'It’s had the bark off this one. The sap’s still wet.',
  'It’s eaten here, in no hurry at all.',
];

const rng = (seed: number) => () => { seed = (Math.imul(seed ^ (seed >>> 15), 2246822507) + 0x6d2b79f5) | 0; const t = Math.imul(seed ^ (seed >>> 13), 3266489909); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };

/** Where a beast's trail runs on a given day: four signs and where it's feeding, all on open ground in its own country. */
export function trailOf(t: TrophyBeast, day: number): Trail | null {
  const P = plan(), r = rng(day * 7919 + t.id.length * 131 + t.id.charCodeAt(4) * 17 + t.id.charCodeAt(3));
  const near = P.sites.filter((s) => s.region === t.region), marks = near.filter((s) => !s.named && s.id.startsWith('poi'));
  const bases: [number, number][] = marks.length ? marks.map((s) => [s.x, s.z]) : near.length ? near.map((s) => [s.x, s.z]) : [];
  if (!bases.length) return null;
  const open = (x: number, z: number, h0?: number) => { const h = heightAt(Math.floor(x), Math.floor(z)); return h > SEA + 1 && (h0 === undefined || Math.abs(h - h0) < 9) && regionAt(x, z).a === t.region; };
  for (let k = 0; k < 90; k++) {
    const b = bases[Math.floor(r() * bases.length)], a0 = r() * 6.283, off = 34 + r() * 60;
    let x = b[0] + Math.sin(a0) * off, z = b[1] + Math.cos(a0) * off, a = r() * 6.283, good = true;
    const at: [number, number][] = [];
    for (let i = 0; i <= SIGNS && good; i++) {
      if (!open(x, z) || roadDist(x, z) < 6 || near.some((s) => Math.hypot(s.x - x, s.z - z) < 400 && inRects(s.rects, x, z, 8))) { good = false; break; }
      at.push([Math.floor(x) + 0.5, Math.floor(z) + 0.5]);
      a += (r() - 0.5) * 1.3;
      const step = 36 + r() * 14, h = heightAt(Math.floor(x), Math.floor(z));
      if (i < SIGNS) for (let m = 0.25; m <= 1; m += 0.25) if (!open(x + Math.sin(a) * step * m, z + Math.cos(a) * step * m, h)) good = false;
      x += Math.sin(a) * step; z += Math.cos(a) * step;
    }
    if (good && at.length === SIGNS + 1) return { t, at };
  }
  return null;
}

export class Hunting {
  private readonly marks: THREE.InstancedMesh;
  private readonly born = new Float32Array(PRINTS).fill(-1e9);
  private readonly keep = new Uint8Array(PRINTS);
  private readonly spots = Array.from({ length: PRINTS }, () => ({ x: 0, y: -50, z: 0, yaw: 0, s: 1 }));
  private n = 0; private now = 0; private lookT = 0; private drawT = 0;
  private readonly strides = new WeakMap<Enemy, { x: number; z: number; foot: number }>();
  private readonly trails = new Map<TrophyBeastId, Trail | null>();
  private day = 0;
  private sign: { id: TrophyBeastId; k: number; g: THREE.Group } | null = null;
  private beast: { t: TrophyBeast; e: Enemy; seen: boolean } | null = null;
  private static readonly m4 = new THREE.Matrix4();
  private static readonly q = new THREE.Quaternion();

  constructor(private readonly host: HuntingHost) {
    // A print: two toes, drawn as one piece on the ground
    const toe = new THREE.PlaneGeometry(0.09, 0.2), pos: number[] = [], idx: number[] = [];
    for (const sx of [-0.06, 0.06]) { const p = toe.attributes.position, b = pos.length / 3; for (let i = 0; i < 4; i++) pos.push(p.getX(i) + sx, 0, -p.getY(i)); idx.push(b, b + 2, b + 1, b + 2, b + 3, b + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
    this.marks = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 }), PRINTS);
    this.marks.frustumCulled = false; this.marks.visible = false; this.marks.name = 'prints';
    for (let i = 0; i < PRINTS; i++) { this.marks.setMatrixAt(i, Hunting.m4.makeScale(0, 0, 0)); this.marks.setColorAt(i, new THREE.Color('#2a1c12')); }
    host.scene.add(this.marks);
  }

  /** How well game hears you: 1 at a walk. */
  noise(): number {
    const H = this.host;
    return (H.riding() ? 1.5 : H.sneaking() ? 0.38 : H.speed() > 6.5 ? 1.35 : H.speed() < 0.3 ? 0.75 : 1) * (H.wearing('deerskin') ? 0.75 : 1);
  }

  private stamp(x: number, z: number, yaw: number, kind: 'print' | 'blood', big = 1, stay = false): void {
    const y = this.host.voxels.groundBelow(x, this.host.player().y + 12, z, true);
    if (y <= 0) return;
    let i = this.n; for (let k = 0; k < PRINTS && this.keep[i] && !stay; k++) i = (i + 1) % PRINTS;
    this.n = (i + 1) % PRINTS;
    this.spots[i] = { x, y: y + 0.03, z, yaw, s: big }; this.born[i] = this.now; this.keep[i] = stay ? 1 : 0;
    this.marks.setColorAt(i, new THREE.Color(kind === 'blood' ? '#7a1610' : '#2a1c12'));
    if (this.marks.instanceColor) this.marks.instanceColor.needsUpdate = true;
    this.place(i);
  }
  private place(i: number): void {
    const s = this.spots[i], age = this.now - this.born[i], k = this.keep[i] ? 1 : age > LIFE ? 0 : Math.min(1, (LIFE - age) / 12);
    Hunting.q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), s.yaw);
    this.marks.setMatrixAt(i, Hunting.m4.compose(new THREE.Vector3(s.x, s.y, s.z), Hunting.q, new THREE.Vector3(s.s * k, 1, s.s * k)));
    this.marks.instanceMatrix.needsUpdate = true;
  }

  update(dt: number): void {
    this.now += dt;
    const P = this.host.player();
    // Prints behind whatever's running, and blood if it's hurt
    for (const e of this.host.enemies()) {
      if (!e.def.game || !e.alive || e.state !== 'flee' || e.pos.distanceToSquared(P) > 4900) continue;
      const s = this.strides.get(e);
      if (!s) { this.strides.set(e, { x: e.pos.x, z: e.pos.z, foot: 1 }); continue; }
      const dx = e.pos.x - s.x, dz = e.pos.z - s.z;
      if (dx * dx + dz * dz < 2.4) continue;
      const yaw = Math.atan2(dx, dz), side = s.foot * 0.13, big = Math.min(1.5, (e.def.scale ?? 1) * (e.def.model === 'rabbit' ? 0.55 : 1));
      this.stamp(e.pos.x + Math.cos(yaw) * side, e.pos.z - Math.sin(yaw) * side, yaw, 'print', big);
      if (e.hp < e.def.hp * 0.75 && s.foot > 0) this.stamp(e.pos.x + (Math.random() - 0.5) * 0.5, e.pos.z + (Math.random() - 0.5) * 0.5, Math.random() * 6, 'blood', 0.8);
      s.x = e.pos.x; s.z = e.pos.z; s.foot = -s.foot;
    }
    this.drawT -= dt;
    if (this.drawT <= 0) {
      this.drawT = 1; let any = false;
      for (let i = 0; i < PRINTS; i++) { const age = this.now - this.born[i]; if (this.keep[i] || age < LIFE) any = true; if (!this.keep[i] && age > LIFE - 13 && age < LIFE + 2) this.place(i); }
      this.marks.visible = any;
    }
    this.lookT -= dt;
    if (this.lookT <= 0) { this.lookT = 0.6; this.look(P); }
  }

  // ---------------------------------------------------------------- The trophy trails
  private trail(t: TrophyBeast): Trail | null {
    if (this.day !== today()) { this.day = today(); this.trails.clear(); }
    let v = this.trails.get(t.id);
    if (v === undefined) { v = trailOf(t, this.day); this.trails.set(t.id, v); }
    return v;
  }
  private done(id: TrophyBeastId): boolean { return Number(this.host.flag('tb:' + id) ?? 0) === today(); }
  /** How many of its signs you've read today. */
  private step(id: TrophyBeastId): number { const v = Number(this.host.flag('tbs:' + id) ?? 0); return Math.floor(v / 10) === today() ? v % 10 : 0; }

  private look(P: THREE.Vector3): void {
    const here = regionAt(P.x, P.z).a, t = TROPHY_BEASTS.find((x) => x.region === here), tr = t && !this.done(t.id) ? this.trail(t) : null, k = t ? this.step(t.id) : 0;
    // The sign to find next, once its ground's there
    const at = tr && k < SIGNS ? tr.at[k] : null, near = !!at && Math.hypot(at[0] - P.x, at[1] - P.z) < 90 && this.host.voxels.isLoaded(at[0], at[1]);
    if (this.sign && (!near || !t || this.sign.id !== t.id || this.sign.k !== k)) { this.host.scene.remove(this.sign.g); this.sign = null; }
    if (near && at && t && !this.sign) { const g = this.build(k, t); g.position.set(at[0], this.host.voxels.groundBelow(at[0], P.y + 24, at[1], true), at[1]); this.host.scene.add(g); this.sign = { id: t.id, k, g }; }
    // The beast itself, at the end of it
    if (this.beast) {
      const b = this.beast, d = b.e.pos.distanceTo(P);
      if (!b.e.alive ? b.e.skinned || d > 150 : d > 220 || this.done(b.t.id)) { if (!b.e.alive || d > 60) { this.host.removeEnemy(b.e); this.beast = null; } }
      else if (!b.seen && b.e.alive && d < 40) { b.seen = true; this.host.banner(b.t.name, 'It hasn’t seen you. Go quietly.'); }
    } else if (tr && t && k >= SIGNS) {
      const [x, z] = tr.at[SIGNS];
      if (Math.hypot(x - P.x, z - P.z) < 110 && this.host.voxels.isLoaded(x, z)) {
        const e = new Enemy(ENEMIES[t.id], Math.floor(x), Math.floor(z), this.host.voxels);
        e.questTag = 'activity'; e.spawnKey = `${t.id}@${Math.floor(x)},${Math.floor(z)}`;
        this.host.addEnemy(e); this.beast = { t, e, seen: false };
      }
    }
  }

  /** A sign on the ground: prints; a bed in the grass; hair on a thorn; a trunk with its bark off. */
  private build(k: number, t: TrophyBeast): THREE.Group {
    const g = new THREE.Group(), m = (c: string) => new THREE.MeshLambertMaterial({ color: c });
    const add = (w: number, h: number, d: number, c: string, x: number, y: number, z: number, ry = 0, rz = 0): void => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m(c)); o.position.set(x, y, z); o.rotation.set(0, ry, rz); o.castShadow = true; g.add(o); };
    if (k === 1) { for (let i = 0; i < 9; i++) add(0.5 + (i % 3) * 0.12, 0.05, 0.16, i % 2 ? '#b8a860' : '#98904a', Math.sin(i * 0.7) * 0.55, 0.03 + (i % 3) * 0.012, Math.cos(i * 0.7) * 0.55, i * 0.7 + 1.5); }
    else if (k === 2) { for (let i = 0; i < 7; i++) add(0.05, 0.9 + (i % 3) * 0.2, 0.05, '#4a3626', Math.sin(i * 0.9) * 0.18, 0.4, Math.cos(i * 0.9) * 0.18, i, 0.5 * (i % 2 ? 1 : -1)); for (let i = 0; i < 4; i++) add(0.12, 0.05, 0.03, t.pal.a ?? '#a8723e', 0.2 - i * 0.12, 0.62 + (i % 2) * 0.16, 0.16, i); }
    else if (k === 3) { add(0.34, 1.9, 0.34, '#5a4230', 0, 0.95, 0); add(0.36, 0.7, 0.22, '#e0c490', 0, 1.05, 0.08); add(0.5, 0.12, 0.5, '#4a3626', 0, 0.06, 0); add(0.26, 0.05, 0.12, '#c8a870', 0.28, 0.04, 0.24, 0.6); add(0.2, 0.05, 0.1, '#c8a870', -0.2, 0.04, 0.32, 1.9); }
    for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(this.marks.geometry, this.printMat); p.position.set((i % 2 ? 0.16 : -0.16) + (k ? 0.7 : 0), 0.035, (i - 2.5) * 0.5); g.add(p); }
    return g;
  }
  private readonly printMat = new THREE.MeshBasicMaterial({ color: '#1e140c', transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 });

  /** You've read a sign: what it says, which way it goes, and the prints laid out to the next. */
  private read(t: TrophyBeast, k: number, told = false): void {
    const tr = this.trail(t); if (!tr) return;
    const [x, z] = tr.at[k], [nx, nz] = tr.at[k + 1], d = Math.hypot(nx - x, nz - z), yaw = Math.atan2(nx - x, nz - z);
    this.host.setFlag('tbs:' + t.id, today() * 10 + k + 1);
    for (let i = 0; i < PRINTS; i++) if (this.keep[i]) { this.keep[i] = 0; this.born[i] = this.now - LIFE + 25; }
    for (let s = 1.5, f = 1; s < d - 1; s += s < 14 ? 1.3 : 2.6, f = -f) { const w = Math.sin(s * 0.22 + k) * 1.4 * Math.min(1, (d - s) / 8), px = x + Math.sin(yaw) * s + Math.cos(yaw) * (w + f * 0.14), pz = z + Math.cos(yaw) * s - Math.sin(yaw) * (w + f * 0.14); if (this.host.voxels.isLoaded(px, pz)) this.stamp(px, pz, yaw, 'print', 1.35, true); }
    this.marks.visible = true; this.drawT = 1;
    const line = k === 0 ? t.sign : NEXT[(today() + k * 3 + t.id.length) % NEXT.length], last = k + 1 >= SIGNS;
    if (!told) this.host.pose(1.2);
    this.host.sfx('page', 0.5);
    this.host.banner(k === 0 ? t.name : 'The trail goes on', last ? `It’s close, to the ${way(nx - x, nz - z)}. Sneak.` : `The prints go ${way(nx - x, nz - z)}`);
    this.host.say(`${line}${k === 0 ? ' ' + t.tale : ''} The prints go ${way(nx - x, nz - z)}.${last ? ' It’s close now: sneak (Left Ctrl), and it won’t hear you.' : ''}`);
    if (!told) { this.host.xp(Math.round(QUARRY_OF[t.of].xp * 0.5)); this.host.tellGroup({ k: 'hunt', id: t.id, n: k, d: today() }); }
  }
  /** Somebody in your group read one: if you're on the same trail, you've got it too. */
  onMate(data: { id?: unknown; n?: unknown; d?: unknown }, name: string): void {
    const t = TROPHY_OF[String(data.id) as TrophyBeastId], n = Number(data.n);
    if (!t || !(n >= 0 && n < SIGNS) || Number(data.d) !== today() || this.done(t.id) || this.step(t.id) > n) return;
    const tr = this.trail(t), P = this.host.player();
    if (!tr || Math.hypot(tr.at[n][0] - P.x, tr.at[n][1] - P.z) > 160) return;
    this.host.say(`${name} has read the trail.`);
    this.read(t, n, true);
  }

  // ---------------------------------------------------------------- What E does
  candidates(p: THREE.Vector3): Cand[] {
    const out: Cand[] = [];
    for (const e of this.host.enemies()) {
      if (!e.def.game || Math.abs(e.pos.y - p.y) > 2.5) continue;
      const d = Math.hypot(e.pos.x - p.x, e.pos.z - p.z);
      if (!e.alive) {
        if (e.skinned || d > 2.8 || e.def.respawn - e.respawnIn > 119) continue;
        const q = this.quarry(e.def.type)!, low = this.host.level() < this.wants(e.def.type);
        out.push({ label: `Skin the ${e.def.type.startsWith('tb_') ? QUARRY_OF[TROPHY_OF[e.def.type as TrophyBeastId].of].name.toLowerCase() : q.name.toLowerCase()}`, sub: low ? `Hunting ${this.wants(e.def.type)} for the hide` : e.bolted ? undefined : 'A clean kill', pos: new THREE.Vector3(e.pos.x, e.pos.y + 0.6, e.pos.z), use: () => this.skin(e) });
      } else if (e.def.type.startsWith('tb_') && e.unaware && this.host.sneaking() && d < 2.7) out.push({ label: `Lay a hand on ${e.def.name}`, sub: 'And let it go', pos: new THREE.Vector3(e.pos.x, e.pos.y + 1.4, e.pos.z), use: () => this.touch(e) });
    }
    if (this.sign) {
      const s = this.sign, d = Math.hypot(s.g.position.x - p.x, s.g.position.z - p.z);
      if (d < 3 && Math.abs(s.g.position.y - p.y) < 3) out.push({ label: 'Read the tracks', sub: s.k === 0 ? 'Something big' : undefined, pos: s.g.position.clone().setY(s.g.position.y + 0.7), use: () => { const t = TROPHY_OF[s.id]; this.host.scene.remove(s.g); this.sign = null; this.read(t, s.k); } });
    }
    return out;
  }

  private quarry(type: string): Quarry | null { return !isQuarry(type) ? null : type.startsWith('tb_') ? QUARRY_OF[TROPHY_OF[type as TrophyBeastId].of] : QUARRY_OF[type as QuarryId]; }
  private wants(type: string): number { return type.startsWith('tb_') ? TROPHY_OF[type as TrophyBeastId].level : QUARRY_OF[type as QuarryId].level; }

  private skin(e: Enemy): void {
    const q = this.quarry(e.def.type), H = this.host;
    if (!q || e.skinned) return;
    if (!H.canTake(q.hide)) { H.say('Your pack’s full.'); return; }
    e.skinned = true; H.pose(1.7); H.sfx('chop', 0.25);
    const t = e.def.type.startsWith('tb_') ? TROPHY_OF[e.def.type as TrophyBeastId] : null, able = H.level() >= this.wants(e.def.type), clean = !e.bolted;
    setTimeout(() => {
      if (q.meat) H.give(q.meat, (q.meats ?? 1) + (t ? 2 : 0));
      if (!able) { H.xp(Math.round(q.xp * 0.15)); H.say(`You make a mess of the hide, but there’s dinner in it. (It wants Hunting ${this.wants(e.def.type)}.)`); H.bump('skinned'); return; }
      H.give(q.hide, q.hides + (clean ? CLEAN.hides : 0) + (t ? 3 : 0) + (Math.random() < (H.knack?.() ?? 0) ? 1 : 0));
      if (q.antler && (t || Math.random() < 0.55)) H.give('antler', t ? 4 : 2);
      const perfect = Math.random() < (t ? 0.5 : clean ? CLEAN.perfect : CLEAN.ragged);
      if (perfect && H.canTake('perfect_hide')) { H.give('perfect_hide', 1); H.banner(ITEMS.perfect_hide.name, 'Not a mark on it'); H.sfx('discover'); }
      H.xp(Math.round(q.xp * (t ? 8 : clean ? CLEAN.xp : 1))); H.bump('skinned'); if (clean) H.bump('cleankills');
      if (t) {
        const first = !H.flag('tbk:' + t.id);
        H.setFlag('tb:' + t.id, today()); H.setFlag('tbk:' + t.id, Number(H.flag('tbk:' + t.id) ?? 0) + 1); H.bump('trophies');
        if (first) { H.give('mount_' + t.id, 1); H.banner(t.mount[0], 'For the wall of a house of your own'); }
        else H.say(`You’ve ${t.name} on the wall already. You leave the head, and take the rest.`);
      }
    }, 1500);
  }

  /** Close enough to touch: it's the harder thing, and it's worth the same. */
  private touch(e: Enemy): void {
    const t = TROPHY_OF[e.def.type as TrophyBeastId], H = this.host, q = QUARRY_OF[t.of];
    e.startle(H.player());
    H.pose(0.8); H.sfx('discover');
    H.setFlag('tb:' + t.id, today()); H.setFlag('tbt:' + t.id, Number(H.flag('tbt:' + t.id) ?? 0) + 1); H.bump('touched');
    H.give('antler', 3); H.xp(q.xp * 8);
    H.banner(t.name, 'You laid a hand on it, and it let you');
    H.say(`${t.name} looks round at you, and goes. There’s a shed antler where it stood. Hunters will buy you a drink for this one.`);
    H.tellGroup({ k: 'huntT', id: t.id });
  }

  /** The start of each trail you could follow today, on the map: in the countries you've been to. */
  markers(): MapMarker[] {
    const P = this.host.player(), out: MapMarker[] = [];
    for (const t of TROPHY_BEASTS) {
      if (!this.host.discovered(t.region) || this.done(t.id) || this.step(t.id) > 0) continue;
      const tr = this.trail(t); if (!tr) continue;
      out.push({ x: tr.at[0][0], z: tr.at[0][1], kind: 'hunt', label: Math.hypot(tr.at[0][0] - P.x, tr.at[0][1] - P.z) < 900 ? `Tracks: ${t.name}` : 'Tracks' });
    }
    return out;
  }
}
