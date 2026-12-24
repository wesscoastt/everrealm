import * as THREE from 'three';
import type { VoxelWorld } from '../world/VoxelWorld';
import type { PropMaterials } from '../world/props';
import { shipModel } from '../world/ships';
import { washing } from '../world/washProps';
import { heightAt } from '../world/terrain';
import { FINE, FULL_RUNS, GALLEYS, galleyAt, LIGHT, RUNS, SHEET_LINE, sheetsOut, SKIFF, WASH, WASH_JETTY, type WashRun } from '../data/washing';

// THE NIGHT WASHING (data/washing.ts): the customs galleys and their lamps off the Cane Coast, the ships lying dark beyond them, and the skiff
// with a laundry basket in it. The galleys row their beats by the realm's clock, so everybody sees the same ones; a lamp that's found a boat
// follows it for a while, any boat, whoever's in it. Three white sheets on the line while it's dark.

interface Host {
  scene: THREE.Scene; M(): PropMaterials; voxels: VoxelWorld;
  at(): THREE.Vector3;
  /** The skiff out off the end of the jetty with you in her, and back where she belongs. */
  launch(x: number, z: number, yaw: number): boolean;
  aboard(): boolean;
  putAshore(x: number, z: number): void;
  /** The skiff away, once nobody's in her. */
  stow(): void;
  /** Everyone else in a rowing boat. */
  rowers(): { x: number; z: number }[];
  now(): number; hour(): number;
  flag(k: string): unknown; setFlag(k: string, v: number): void;
  stage(q: string): string | undefined; setStage(q: string, s: string): void;
  system(t: string): void; banner(t: string, s: string): void; sound(n: 'whistle' | 'quest' | 'coin' | 'click' | 'fail', v?: number): void;
  marks(): number; addMarks(n: number): void; addXp(n: number): void; pin(x: number, z: number, label: string): void;
}
export const WASH_QUEST = 'nwSheets';
const LANTERN = new THREE.Vector3(0, 3.1, 0), UP = new THREE.Vector3(0, 1, 0), LOCK = 6, REACH = 34;

interface Boat { g: THREE.Group; lamp: THREE.Mesh; pool: THREE.Mesh; beam: THREE.Mesh; aim: number; lock: number; spotX: number; spotZ: number }

let glowTex: THREE.CanvasTexture | null = null;
function glow(): THREE.CanvasTexture {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!, r = x.createRadialGradient(64, 64, 4, 64, 64, 63);
  r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(0.72, 'rgba(255,255,255,.7)'); r.addColorStop(0.92, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = r; x.fillRect(0, 0, 128, 128); return (glowTex = new THREE.CanvasTexture(c));
}

export class NightWash {
  private fleet: Boat[] = [];
  private ships: THREE.Group[] = [];
  private sheets: THREE.Group | null = null;
  private run: { def: WashRun; seen: number; out: number; hailed: number } | null = null;
  private el: HTMLDivElement | null = null;
  private surf = 16;
  /** The wash-house's skiff is out, with you or without you. */
  private skiff = false;

  constructor(private h: Host) {}
  get active(): boolean { return !!this.run; }
  runs(): number { return Number(this.h.flag('nwRuns') ?? 0); }

  begin(id: string): void {
    const h = this.h, def = RUNS.find((r) => r.id === id);
    if (!def || this.run) return;
    if (!sheetsOut(h.hour())) { h.system('Not in daylight. Come back when the three white sheets are on the line.'); return; }
    if (!h.launch(SKIFF.x, SKIFF.z, SKIFF.yaw)) { h.system('You can’t get into the skiff from here.'); return; }
    this.run = { def, seen: 0, out: 0, hailed: 0 }; this.skiff = true;
    h.pin(def.ship.x, def.ship.z, def.ship.name.replace(/^the /, 'The '));
    h.system(`${def.name}: ${def.what}. Row it out to ${def.ship.name}. She’s showing no lamps. Keep out of the galleys’ lights: they’ll fine you ${FINE} marks and keep the basket.`);
  }
  end(): void { this.run = null; this.el?.remove(); this.el = null; }

  update(dt: number): void {
    const h = this.h, p = h.at(), near = Math.hypot(p.x - WASH.x - 100, p.z - WASH.z) < 620, dark = sheetsOut(h.hour());
    if (this.skiff && !this.run && !h.aboard()) { this.skiff = false; h.stow(); h.system('Micah comes down for the skiff.'); }
    if (!near || !(dark || this.run)) { if (this.fleet.length) this.clear(); if (this.run) this.end(); return; }
    if (!this.fleet.length) this.build();
    const t = h.now(), boats = h.rowers(); if (h.aboard()) boats.push({ x: p.x, z: p.z });
    let lit = false;
    this.fleet.forEach((b, i) => {
      const s = galleyAt(GALLEYS[i], t), bob = Math.sin(t * 0.9 + i) * 0.06;
      b.g.position.set(s.x, this.surf + bob, s.z); b.g.rotation.set(0, s.yaw - Math.PI / 2, Math.sin(t * 0.7 + i * 2) * 0.02);
      // Whoever was in the light last keeps it, until they've been out of reach of it for a bit
      const found = boats.filter((o) => Math.hypot(o.x - b.spotX, o.z - b.spotZ) < LIGHT.r || Math.hypot(o.x - s.x, o.z - s.z) < LIGHT.near);
      b.lock = found.length ? LOCK : Math.max(0, b.lock - dt);
      let want = s.light, ahead = LIGHT.ahead;
      if (b.lock > 0) {
        const o = boats.map((q) => ({ q, d: Math.hypot(q.x - s.x, q.z - s.z) })).filter((q) => q.d < REACH).sort((m, n) => m.d - n.d)[0];
        if (o) { want = Math.atan2(o.q.x - s.x, o.q.z - s.z); ahead = Math.max(6, Math.min(26, o.d)); } else b.lock = 0;
      }
      const d = Math.atan2(Math.sin(want - b.aim), Math.cos(want - b.aim)), turn = (b.lock > 0 ? 0.55 : 1.4) * dt; b.aim += Math.max(-turn, Math.min(turn, d));
      const reach = Math.hypot(b.spotX - s.x, b.spotZ - s.z) || ahead, len = reach + Math.max(-3 * dt, Math.min(3 * dt, ahead - reach));
      b.spotX = s.x + Math.sin(b.aim) * len; b.spotZ = s.z + Math.cos(b.aim) * len;
      b.pool.position.set(b.spotX, this.surf + 0.09, b.spotZ);
      const from = new THREE.Vector3(s.x, this.surf + LANTERN.y, s.z), dir = new THREE.Vector3(b.spotX, this.surf, b.spotZ).sub(from), L = dir.length();
      b.lamp.position.copy(from); b.beam.position.copy(from).addScaledVector(dir, 0.5); b.beam.scale.set(1, L, 1); b.beam.quaternion.setFromUnitVectors(UP, dir.normalize().negate());
      const hot = b.lock > 0; (b.pool.material as THREE.MeshBasicMaterial).color.set(hot ? '#ffd9a0' : '#ffe9b8'); (b.pool.material as THREE.MeshBasicMaterial).opacity = hot ? 0.6 : 0.42;
      if (this.run && h.aboard() && (Math.hypot(p.x - b.spotX, p.z - b.spotZ) < LIGHT.r - 0.4 || Math.hypot(p.x - s.x, p.z - s.z) < LIGHT.near)) lit = true;
    });
    this.ships.forEach((g, i) => { g.position.y = this.surf + Math.sin(t * 0.6 + i * 2) * 0.07; });
    if (this.sheets) this.sheets.visible = dark;
    this.row(dt, p, lit);
  }

  private row(dt: number, p: THREE.Vector3, lit: boolean): void {
    const r = this.run, h = this.h; if (!r) return;
    r.out = h.aboard() ? 0 : r.out + dt;
    if (r.out > 2.5) { h.system('You’ve left the basket in the skiff. It’ll keep.'); this.end(); return; }
    r.hailed -= dt;
    if (lit) { if (!r.seen && r.hailed <= 0) { h.sound('whistle', 0.5); r.hailed = 4; } r.seen += dt; } else r.seen = Math.max(0, r.seen - dt * 0.4);
    if (r.seen >= LIGHT.seen) { this.caught(); return; }
    const S = r.def.ship, d = Math.hypot(S.x - p.x, S.z - p.z);
    if (d < 8) { this.delivered(); return; }
    if (!this.el) { this.el = document.createElement('div'); this.el.style.cssText = 'position:fixed;left:50%;top:86px;transform:translateX(-50%);padding:7px 16px;border-radius:9px;background:rgba(14,18,28,.78);color:#f4ecd8;font:600 16px/1.35 Georgia,serif;pointer-events:none;z-index:40;text-align:center;min-width:230px'; this.el.innerHTML = '<div></div><div style="height:5px;margin-top:5px;border-radius:3px;background:rgba(255,255,255,.14);overflow:hidden"><i style="display:block;height:100%;width:0;background:#ffcf70"></i></div>'; document.body.appendChild(this.el); }
    const compass = ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west'][Math.round(Math.atan2(S.x - p.x, S.z - p.z) / (Math.PI / 4) + 8) % 8];
    (this.el.children[0] as HTMLElement).textContent = r.seen > 0.05 ? 'In the light! Get out of it!' : `${S.name.replace(/^the /, 'The ')} · ${Math.round(d)} yards ${compass}`;
    (this.el.querySelector('i') as HTMLElement).style.width = `${Math.min(100, (r.seen / LIGHT.seen) * 100)}%`;
  }
  private caught(): void {
    const h = this.h, fine = Math.min(FINE, Math.max(0, h.marks())); this.end();
    h.sound('fail'); if (fine) h.addMarks(-fine); h.setFlag('nwCaught', Number(h.flag('nwCaught') ?? 0) + 1);
    h.putAshore(WASH_JETTY.x - 1.5, WASH_JETTY.z + 0.5);
    h.banner('“Boat ahoy!”', 'They keep the basket, and give you a receipt for it.');
    h.system(`${fine ? `Fined ${fine} marks. ` : ''}The customs row you home and put you off at the wash-house. They’re quite polite.`);
  }
  private delivered(): void {
    const h = this.h, r = this.run!.def, today = Math.floor(h.now() / 86400), key = 'nwDay', same = Number(h.flag(key) ?? -1) === today, n = same ? Number(h.flag('nwToday') ?? 0) : 0;
    this.end();
    const full = n < FULL_RUNS, pay = full ? r.pay : Math.round(r.pay / 3);
    h.setFlag(key, today); h.setFlag('nwToday', n + 1); h.setFlag('nwRuns', this.runs() + 1); h.setFlag('nwBest:' + r.id, 1);
    h.addMarks(pay); h.addXp(full ? 2400 : 400); h.sound('quest');
    h.banner(r.name, `Aboard ${r.ship.name}, and dry.`);
    h.system(`A hand comes down for the basket, and then again with ${pay} marks in it.${full ? '' : ` (Dorcas pays in full for ${FULL_RUNS} a day.)`} The skiff’s empty now. They can shine what they like at it.`);
    if (r.id === 'near' && h.stage(WASH_QUEST) === 'run') h.setStage(WASH_QUEST, 'captain');
  }

  private build(): void {
    const M = this.h.M(), add = (g: THREE.Object3D) => { this.h.scene.add(g); return g; };
    for (const _ of GALLEYS) {
      const g = new THREE.Group(), hull = shipModel(M, 'longship', { sails: 'bare', hull: '#4a3a30', wale: '#1e3a5a', trim: '#d8c8a0' }); g.add(hull);
      const oar = new THREE.MeshLambertMaterial({ color: '#8a6a44' });
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 3), oar); o.position.set(-4.2 + i * 1.7, 0.75, s * 2.6); o.rotation.x = s * 0.24; g.add(o); }
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.6, 0.14), oar); post.position.set(0, 2, 0); g.add(post); add(g);
      const add2 = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false } as const;
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff0c0', fog: false }));
      const pool = new THREE.Mesh(new THREE.CircleGeometry(LIGHT.r, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glow(), color: '#ffe9b8', opacity: 0.42, ...add2 }));
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, LIGHT.r * 0.92, 1, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe9b8', opacity: 0.05, side: THREE.DoubleSide, ...add2 }));
      pool.renderOrder = 5; beam.renderOrder = 6; add(lamp); add(pool); add(beam);
      const s = galleyAt(GALLEYS[this.fleet.length], this.h.now());
      this.fleet.push({ g, lamp, pool, beam, aim: s.light, lock: 0, spotX: s.x + Math.sin(s.light) * LIGHT.ahead, spotZ: s.z + Math.cos(s.light) * LIGHT.ahead });
    }
    for (const r of RUNS) { const g = shipModel(M, r.id === 'near' ? 'smack' : 'cog', { sails: 'furled', hull: '#1e1a18', wale: '#2a2624', sail: '#3a3634', trim: '#4a4440' }); g.position.set(r.ship.x, this.surf, r.ship.z); g.rotation.y = r.ship.yaw; add(g); this.ships.push(g); }
    this.sheets = washing(7.6, true); this.sheets.position.set(SHEET_LINE.x + 0.5, heightAt(SHEET_LINE.x, SHEET_LINE.z), SHEET_LINE.z + 0.5); add(this.sheets);
  }
  private clear(): void {
    const drop = (g: THREE.Object3D) => this.h.scene.remove(g);
    for (const b of this.fleet) { drop(b.g); drop(b.lamp); drop(b.pool); drop(b.beam); for (const m of [b.lamp, b.pool, b.beam]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }
    for (const s of this.ships) drop(s); if (this.sheets) drop(this.sheets);
    this.fleet = []; this.ships = []; this.sheets = null;
  }
}
