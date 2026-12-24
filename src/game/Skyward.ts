import * as THREE from 'three';
import type { Player } from '../entities/Player';
import { mountModel, type CreatureModel, type MountLook } from '../entities/creatures';
import { EYRIE, FLIERS, FLY, overTown, overWar, RING_R, ROUND_PAY, skyOpen, THURSDAY, type SkyRound } from '../data/flight';
import { SKY_ROUNDS } from '../data/skyRounds';
import { LEDGE_END, NEST_AT } from '../world/eyrie';
import type { VoxelWorld } from '../world/VoxelWorld';
import { heightAt, SEA } from '../world/terrain';

// RIDING SKYWARD (data/flight.ts): the getting up, the staying up and the coming down, on anything with wings, in Serra. Hold Space
// off the ground and she goes; Space climbs, C stoops, and otherwise she goes where you look. She won't come down among chimneys,
// and she won't go north of the shoals. Here too: Thursday in her nest before she'll fly, the leap off the ledge that teaches her
// to, and the post rounds' rings. (Everyone else sees you fly: net/Online.ts tells a rider's off the ground from their height.)

export interface SkyHost {
  scene: THREE.Scene;
  voxels: VoxelWorld;
  player: Player;
  /** What you're riding, if it's yours and you're on it. */
  look(): MountLook | undefined;
  steed(): CreatureModel | null;
  lookOf(id: string): MountLook | null;
  /** Up onto one of yours, wherever you are, with no whistling. */
  mountNow(id: string): void;
  flag(k: string): unknown;
  setFlag(k: string, v: unknown): void;
  stage(q: string): string | undefined;
  setStage(q: string, s: string): void;
  has(item: string): number;
  take(item: string, n: number): void;
  system(t: string): void;
  banner(t: string, s: string): void;
  sound(n: 'whistle' | 'quest' | 'coin' | 'click' | 'fail' | 'growl' | 'land', v?: number): void;
  addMarks(n: number): void;
  addXp(n: number): void;
  now(): number;
}
export const SKY_QUEST = 'skPost';
/** Two riders' rings, near and far. */
const NEAR = '#ffd060', NEXT = '#8ad0ff';

export class Skyward {
  private held = 0;
  private told = '';
  private tellT = 0;
  private bank = 0;
  private pitch = 0;
  private wasYaw = 0;
  private nest: CreatureModel | null = null;
  private fell: { t: number; from: THREE.Vector3 } | null = null;
  /** Coming down on a feather. */
  private feather = false;
  private round: { def: SkyRound; i: number; t: number } | null = null;
  private rings: THREE.Mesh[] = [];
  private el: HTMLDivElement | null = null;

  constructor(private host: SkyHost) {}

  get learned(): boolean { return !!this.host.flag('skyward'); }
  /** Whether what's under you can take off: wings, and somebody's taught you. (Thursday takes you before you've finished the lesson.) */
  private canFly(): boolean {
    const l = this.host.look();
    return !!l?.breed && FLIERS.has(l.breed) && (this.learned || (this.host.flag('mount') === THURSDAY && !!this.host.flag('skyThursday')));
  }

  private tell(key: string, text: string): void { if (this.told === key && this.tellT > 0) return; this.told = key; this.tellT = 9; this.host.system(text); }

  /** Before the player moves: what the keys mean to somebody with wings under them. */
  before(dt: number, space: boolean, free: boolean): void {
    const h = this.host, P = h.player, riding = !!h.steed();
    this.tellT -= dt;
    if (P.flying && (!riding || !this.canFly())) this.letGo();
    if (this.feather && (P.onGround || P.swimming || riding)) { this.feather = false; P.floating = false; }
    if (!riding) { this.held = 0; return; }
    if (!P.flying) {
      this.held = space && free && !P.onGround ? this.held + dt : 0;
      if (this.held < 0.16) return;
      const l = h.look();
      if (!l?.breed || !FLIERS.has(l.breed)) return;
      if (!skyOpen(P.position.z)) { this.tell('land', 'She stretches her wings, and thinks better of it. Nothing flies with a rider north of Serra.'); return; }
      if (overWar(P.position.x, P.position.z)) { this.tell('war', 'There are three armies out here and every one of them has crossbows. She’s staying on the ground, and so are you.'); return; }
      if (!this.canFly()) { this.tell('learn', 'She could. You couldn’t. There’s an eyrie on the cliff west of Stair where they teach it.'); return; }
      if (h.voxels.topSolid(Math.floor(P.position.x), Math.floor(P.position.z)) > P.position.y + 2) { this.tell('roof', 'Not under a roof.'); return; }
      const t = overTown(P.position.x, P.position.z);
      if (t && P.position.y < t.over) { this.tell('town', `Not from the streets of ${t.name}. Walk her out past the last house.`); return; }
      P.flying = true; P.velocity.y = Math.max(P.velocity.y, 6); h.sound('whistle', 0.4);
      if (!h.flag('flyHint')) { h.setFlag('flyHint', 1); h.system('You’re flying. Space climbs, C dives, and W goes where you look. Shift to hurry. Come down on anything flat, and press G to get off.'); }
      return;
    }
    // Where she won't go
    const p = P.position, t = overTown(p.x, p.z);
    P.flyFloor = t ? t.over : 0;
    P.flyCeiling = FLY.ceiling;
    if (t && p.y < t.over - 1) this.tell('over:' + t.name, `She won’t go down among the chimneys of ${t.name}.`);
    if (overWar(p.x - 6, p.z - 6)) { if (p.z > 6500) P.velocity.z = Math.max(P.velocity.z, 5); else P.velocity.x = Math.max(P.velocity.x, 5); this.tell('war2', 'A bolt goes by, and then another. She turns round without being asked. If you want the Debatable Land you’ll have to walk.'); }
    if (!skyOpen(p.z - 6)) { P.velocity.z = Math.max(P.velocity.z, 4); this.tell('north', 'She turns back. There’s a day and a night of sea that way, and nowhere to sit down.'); }
  }

  /** How fast along, with or without Shift. (A saddle, a bond and a well-fed beast count for a little up here too.) */
  speed(fast: boolean, sure: number): number { return (fast ? FLY.fast : FLY.cruise) * (1 + (sure - 1) * 0.5); }

  private letGo(): void {
    const P = this.host.player; P.flying = false; P.fallStartY = P.position.y;
    P.model.root.rotation.z = 0;
  }

  /** Off her back in the air: she goes home, and you go down. On a feather, if you've bought one. True if you were up. */
  bail(): boolean {
    const h = this.host, P = h.player;
    if (!P.flying) return false;
    this.letGo();
    const ground = h.voxels.topSolid(Math.floor(P.position.x), Math.floor(P.position.z)) + 1;
    if (P.position.y - ground > 5 && h.has('feather_token') > 0) { h.take('feather_token', 1); this.feather = true; P.floating = true; h.system('You let the feather go, and it takes hold of you by the collar. You come down slowly.'); }
    return true;
  }

  /** After the player's moved: she leans into a turn, beats when she climbs, and you lean with her. */
  after(dt: number): void {
    const h = this.host, P = h.player, m = h.steed();
    if (P.flying && m) {
      let turn = P.facing - this.wasYaw; if (turn > Math.PI) turn -= Math.PI * 2; if (turn < -Math.PI) turn += Math.PI * 2;
      const want = THREE.MathUtils.clamp((-turn / Math.max(dt, 0.008)) * 0.22, -0.42, 0.42);
      this.bank += (want - this.bank) * Math.min(1, dt * 3.5);
      this.pitch += (THREE.MathUtils.clamp(-P.velocity.y * 0.03, -0.3, 0.45) - this.pitch) * Math.min(1, dt * 3);
      m.fly(dt, P.velocity.y, P.speed);
      m.root.rotation.order = 'YXZ'; m.root.rotation.z = this.bank; m.root.rotation.x = this.pitch;
      // (you sit over her back, not over where her back would be if she were level)
      const R = P.model.root, up = new THREE.Vector3(0, P.seat, 0).applyEuler(m.root.rotation);
      R.position.set(m.root.position.x + up.x, m.root.position.y + up.y, m.root.position.z + up.z); R.rotation.order = 'YXZ'; R.rotation.z = this.bank; R.rotation.x = this.pitch * 0.6;
    } else if (this.bank || this.pitch) {
      this.bank = this.pitch = 0; if (m) { m.root.rotation.z = 0; m.root.rotation.x = 0; m.land(); }
      P.model.root.rotation.z = 0; P.model.root.rotation.x = 0;
    }
    this.wasYaw = P.facing;
    this.thursday(dt);
    this.fly(dt);
  }

  // ---------------------------------------------------------------- Thursday

  /** She sits in the fourth nest till the day she doesn't. */
  private thursday(dt: number): void {
    const h = this.host, P = h.player.position, s = h.stage(SKY_QUEST), near = Math.hypot(P.x - EYRIE.x, P.z - EYRIE.z) < 90;
    const home = near && s !== undefined && !h.flag('skyThursday') || (near && s === undefined && !h.flag('skyThursday'));
    if (!home) { if (this.nest) { h.scene.remove(this.nest.root); this.nest = null; this.fell = null; } return; }
    if (!this.nest) {
      const l = h.lookOf(THURSDAY); if (!l) return;
      this.nest = mountModel(l); this.nest.root.position.set(NEST_AT.x, NEST_AT.y, NEST_AT.z); this.nest.root.rotation.y = Math.PI; this.nest.root.scale.multiplyScalar(0.94); h.scene.add(this.nest.root);
    }
    const n = this.nest;
    if (!this.fell) {
      n.setAnim(s === 'leap' ? 'idle' : 'sit'); n.update(dt, 0);
      // (she watches you, when you're at the end of the plank)
      n.root.rotation.y = Math.atan2(P.x - n.root.position.x, P.z - n.root.position.z);
      const off = P.z < EYRIE.z - 8 && P.z > EYRIE.z - 60 && Math.abs(P.x - EYRIE.x) < 22 && P.y < EYRIE.top - 1.4 && P.y > SEA + 5;
      if (s === 'leap' && off && !h.player.onGround && !h.steed() && !h.player.swimming) { this.fell = { t: 0, from: n.root.position.clone() }; h.sound('growl', 0.7); }
      return;
    }
    // You've stepped off. She's coming.
    const f = this.fell; f.t += dt; const k = Math.min(1, f.t / 0.75);
    n.root.position.lerpVectors(f.from, P, k * k); n.root.position.y += Math.sin(k * Math.PI) * 2 - k; n.root.rotation.y = Math.atan2(P.x - f.from.x, P.z - f.from.z); n.fly(dt, -8, 20);
    if (h.player.onGround || h.player.swimming) { this.fell = null; n.root.position.copy(f.from); this.tell('missed', 'She got as far as the edge. She’s looking down at you. Go up and step off the end of the ledge again.'); return; }
    if (k < 1) return;
    h.scene.remove(n.root); this.nest = null; this.fell = null;
    h.setFlag('skyThursday', 1); h.mountNow(THURSDAY);
    const pl = h.player; pl.flying = true; pl.velocity.y = Math.max(pl.velocity.y, -9); pl.fallStartY = pl.position.y;
    h.banner('Thursday', 'She came after you.'); h.sound('quest');
    h.system('Hold Space to climb. C dives, and W goes where you look. Now follow the rings, and don’t look so surprised, she’ll notice.');
    h.setStage(SKY_QUEST, 'rings'); this.begin('shoals');
  }

  // ---------------------------------------------------------------- The rounds

  private ringAt(r: [number, number, number]): THREE.Vector3 { return new THREE.Vector3(r[0], Math.max(heightAt(r[0], r[1]), SEA + 1) + r[2], r[1]); }

  begin(id: string): void {
    const def = SKY_ROUNDS.find((x) => x.id === id), h = this.host;
    if (!def) return;
    if (id !== 'shoals' && !this.learned) { h.system('The bags are stamped THE ISLAND POST. They want somebody with wings, and the eyrie’s on the cliff west of Stair.'); return; }
    this.end();
    this.round = { def, i: 0, t: 0 };
    def.rings.forEach((r, i) => {
      const at = this.ringAt(r), to = this.ringAt(def.rings[Math.min(i + 1, def.rings.length - 1)]), from = i ? this.ringAt(def.rings[i - 1]) : new THREE.Vector3(def.at[0], at.y, def.at[1]);
      const m = new THREE.Mesh(new THREE.TorusGeometry(RING_R, 0.34, 6, 28), new THREE.MeshBasicMaterial({ color: NEXT, transparent: true, opacity: 0.35, fog: false }));
      const d = to.clone().sub(from).setY(0); m.position.copy(at); m.rotation.y = Math.atan2(d.x, d.z); h.scene.add(m); this.rings.push(m);
    });
    if (id !== 'shoals') h.system(`${def.name}: ${def.rings.length} rings. Gold is ${this.clock(def.gold)}, silver ${this.clock(def.silver)}, bronze ${this.clock(def.bronze)}. The clock starts when you’re off the ground.`);
    this.show();
  }
  private clock(s: number): string { return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; }
  private show(): void {
    const r = this.round; if (!r) return;
    if (!this.el) { this.el = document.createElement('div'); this.el.className = 'sky-clock'; this.el.style.cssText = 'position:fixed;left:50%;top:86px;transform:translateX(-50%);padding:6px 16px;border-radius:9px;background:rgba(20,24,34,.72);color:#f4ecd8;font:600 17px/1.3 Georgia,serif;pointer-events:none;z-index:40;text-align:center'; document.body.appendChild(this.el); }
    const medal = r.t < r.def.gold ? 'gold' : r.t < r.def.silver ? 'silver' : r.t < r.def.bronze ? 'bronze' : '';
    this.el.textContent = `${r.def.name} · ring ${r.i + 1} of ${r.def.rings.length} · ${this.clock(r.t)}${medal && r.def.id !== 'shoals' ? ` · ${medal}` : ''}`;
  }
  /** Take the rings down. */
  end(): void {
    for (const m of this.rings) { this.host.scene.remove(m); m.geometry.dispose(); (m.material as THREE.Material).dispose(); }
    this.rings = []; this.round = null; this.el?.remove(); this.el = null;
  }
  private fly(dt: number): void {
    const r = this.round, h = this.host, P = h.player;
    if (!r) { if (h.stage(SKY_QUEST) === 'rings' && P.flying) this.begin('shoals'); return; }
    if (P.flying || r.i) r.t += dt;
    this.rings.forEach((m, i) => {
      const mt = m.material as THREE.MeshBasicMaterial, on = i === r.i;
      m.visible = i >= r.i && i < r.i + 3; mt.color.set(on ? NEAR : NEXT); mt.opacity = on ? 0.85 + Math.sin(h.now() * 5) * 0.12 : 0.32; m.scale.setScalar(on ? 1 + Math.sin(h.now() * 4) * 0.03 : 0.9);
    });
    const at = this.rings[r.i].position, body = P.position.y + 1.2, d = Math.hypot(P.position.x - at.x, body - at.y, P.position.z - at.z);
    if (d < RING_R + 1.2) {
      r.i++; h.sound('coin', 0.7);
      if (r.i >= r.def.rings.length) { this.finish(r.def, r.t); return; }
    } else if (r.t > 5 && Math.hypot(P.position.x - r.def.at[0], P.position.z - r.def.at[1]) > 2600 || r.t > 900) { h.system(`You’ve let ${r.def.name} go.`); this.end(); return; }
    this.show();
  }
  private finish(def: SkyRound, t: number): void {
    const h = this.host; this.end();
    if (def.id === 'shoals' && h.stage(SKY_QUEST) === 'rings') { h.banner('The Shoals', 'All nine, and you’re still on.'); h.setStage(SKY_QUEST, 'home'); return; }
    const m = t <= def.gold ? 'gold' : t <= def.silver ? 'silver' : t <= def.bronze ? 'bronze' : 'slow', day = Math.floor(h.now() / 86400), key = 'sky:' + def.id;
    const best = Number(h.flag(key + ':best') ?? 0), first = h.flag(key + ':day') !== day;
    if (!best || t < best) h.setFlag(key + ':best', Math.round(t * 10) / 10);
    if (m === 'gold') h.setFlag(key + ':gold', 1);
    const pay = first ? ROUND_PAY[m] : 15; h.setFlag(key + ':day', day); h.addMarks(pay); h.addXp(first ? 2600 : 300); h.sound('quest');
    h.banner(`${def.name}: ${this.clock(t)}`, m === 'slow' ? 'It got there. That’s the main thing.' : `${m[0].toUpperCase()}${m.slice(1)}${best && t < best ? ', and your best yet' : ''}`);
    h.system(`${pay} marks from the Island Post${first ? '' : ' (it pays in full once a day for each round)'}.${m === 'gold' ? '' : ` Gold is ${this.clock(def.gold)}.`}`);
  }
}
export { LEDGE_END };
