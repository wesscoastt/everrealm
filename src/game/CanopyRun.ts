import * as THREE from 'three';
import { LONG, OFF, PAY, POSTS, START, TIMES } from '../data/canopyRun';

// RUNNING THE HIGH ROAD (data/canopyRun.ts): lit caps from floor to floor round Perch, the next one bright, and the clock. Everybody runs their
// own; friends can run it at the same time and see who's ahead.

export interface RunHost {
  scene: THREE.Scene;
  at(): THREE.Vector3;
  /** Whether you're on something with legs, or wings. */
  riding(): boolean;
  /** Your group's own, close by: where they are and who. */
  mates(): { name: string; x: number; y: number; z: number }[];
  now(): number;
  flag(k: string): unknown;
  setFlag(k: string, v: unknown): void;
  stage(q: string): string | undefined;
  setStage(q: string, s: string): void;
  system(t: string): void;
  banner(t: string, s: string): void;
  sound(n: 'quest' | 'coin' | 'fail'): void;
  addMarks(n: number): void;
  addXp(n: number): void;
}
const NEAR = 2.6;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export class CanopyRun {
  private i = -1;
  private t = 0;
  private marks: THREE.Mesh[] = [];
  private el: HTMLDivElement | null = null;
  constructor(private host: RunHost) {}

  begin(): void {
    const h = this.host;
    this.end();
    if (h.riding()) { h.system('On your own feet.'); return; }
    this.i = 0; this.t = 0;
    for (const p of POSTS) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 3.4, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#9af0c8', transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, fog: false }));
      m.position.set(p.x, p.y + 1.7, p.z); h.scene.add(m); this.marks.push(m);
    }
    h.system(`Fifteen lights, ${Math.round(LONG)} strides, and you finish where you started. Gold is ${clock(TIMES.gold)}, silver ${clock(TIMES.silver)}, bronze ${clock(TIMES.bronze)}. Keep off the ground.`);
    this.show();
  }
  end(): void {
    for (const m of this.marks) { this.host.scene.remove(m); m.geometry.dispose(); (m.material as THREE.Material).dispose(); }
    this.marks = []; this.i = -1; this.el?.remove(); this.el = null;
  }
  private show(): void {
    if (!this.el) { this.el = document.createElement('div'); this.el.style.cssText = 'position:fixed;left:50%;top:86px;transform:translateX(-50%);padding:6px 16px;border-radius:9px;background:rgba(20,24,34,.72);color:#f4ecd8;font:600 16px/1.3 var(--ui,system-ui);z-index:20;pointer-events:none'; document.body.appendChild(this.el); }
    const medal = this.t < TIMES.gold ? 'gold' : this.t < TIMES.silver ? 'silver' : this.t < TIMES.bronze ? 'bronze' : '';
    const text = `The High Road · ${this.i + 1} of ${POSTS.length} · ${clock(this.t)}${medal ? ` · ${medal}` : ''}`;
    if (this.el.textContent !== text) this.el.textContent = text;
  }
  update(dt: number): void {
    if (this.i < 0) return;
    const h = this.host, P = h.at();
    this.t += dt;
    if (h.riding()) { this.stop('That’s somebody else’s feet. Darnel’s seen.'); return; }
    if (P.y < OFF) { this.stop('You’re on the ground. It’s a perfectly good road, it’s just not this one. Go back up to Darnel.'); return; }
    if (this.t > 600 || Math.hypot(P.x - START.x, P.z - START.z) > 220) { this.stop('You’ve let the High Road go.'); return; }
    this.marks.forEach((m, k) => {
      const mt = m.material as THREE.MeshBasicMaterial, on = k === this.i;
      m.visible = k >= this.i && k < this.i + 2; mt.color.set(on ? '#ffd060' : '#9af0c8'); mt.opacity = on ? 0.42 + Math.sin(h.now() * 5) * 0.1 : 0.16;
    });
    const p = POSTS[this.i];
    if (Math.hypot(P.x - p.x, P.z - p.z) < NEAR && Math.abs(P.y - p.y) < 4) {
      this.i++; h.sound('coin');
      if (this.i >= POSTS.length) { this.finish(); return; }
    }
    this.show();
  }
  private stop(why: string): void { this.end(); this.host.sound('fail'); this.host.system(why); }
  private finish(): void {
    const h = this.host, t = this.t; this.end();
    const m = t <= TIMES.gold ? 'gold' : t <= TIMES.silver ? 'silver' : t <= TIMES.bronze ? 'bronze' : 'slow', day = Math.floor(h.now() / 86400);
    const best = Number(h.flag('hrBest') ?? 0), first = h.flag('hrDay') !== day, behind = h.mates().filter((x) => x.y > OFF).map((x) => x.name);
    if (!best || t < best) h.setFlag('hrBest', Math.round(t * 10) / 10);
    if (m === 'gold') h.setFlag('hrGold', 1);
    const pay = first ? PAY[m] : 12; h.setFlag('hrDay', day); h.addMarks(pay); h.addXp(first ? 2400 : 250); h.sound('quest');
    h.banner(`The High Road: ${clock(t)}`, m === 'slow' ? 'Darnel’s still awake. Just.' : `${m[0].toUpperCase()}${m.slice(1)}${best && t < best ? ', and your best yet' : ''}`);
    h.system(`${pay} marks from Darnel’s jar${first ? '' : ' (it pays in full once a day)'}.${m === 'gold' ? '' : ` Gold is ${clock(TIMES.gold)}.`}${behind.length ? ` You can wait for ${behind.join(' and ')}, or you can stand there looking as if you’ve been here ages.` : ''}`);
    if (h.stage('saThree') === 'run') h.setStage('saThree', 'hers');
  }
}
