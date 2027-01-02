import * as THREE from 'three';
import { EMOTES, WHEEL_START, emoteById, type EmoteAnim, type EmoteDef } from '../data/emotes';
import { Appearance, Humanoid } from '../entities/humanoid';

// The emote wheel (owner 2026-12-25: "an emote wheel like Fortnite"). Hold the key, push the mouse the way of the one you
// want, let go. A tap leaves it open to click at. Eight to a page, your own page first, and each one shows you doing it:
// one figure, posed eight ways and drawn by the game's own renderer the way the pack's is (ui/Doll.ts).

export interface WheelHost {
  look(): Appearance;
  page(): EmoteAnim[];
  setPage(p: EmoteAnim[]): void;
  play(id: EmoteAnim): void;
  /** How they say hello round here, once you know (data/manners.ts). */
  hello?(): { id: EmoteAnim; place: string } | null;
  sfx(what: 'over' | 'page' | 'open' | 'put'): void;
  /** A controller button's name, while one's in use. */
  pad(): ((b: string) => string) | null;
  /** The key it's on. */
  key(): string;
  touch(): boolean;
}

const PAGES: { name: string; group: EmoteDef['group'] | null }[] = [{ name: 'Yours', group: null }, { name: 'Say', group: 'say' }, { name: 'Dance', group: 'dance' }, { name: 'Act', group: 'rest' }];
const N = 8, IN = 88, OUT = 250, AT = 172, MED = 47, TAU = Math.PI * 2;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** Which way a slot lies from the middle: the first is at the top, and they go round clockwise. */
const slotAt = (i: number): [number, number] => [Math.sin((i / N) * TAU), -Math.cos((i / N) * TAU)];
const wedge = (i: number): string => {
  const gap = 0.012, a0 = ((i - 0.5) / N) * TAU, a1 = ((i + 0.5) / N) * TAU;
  const p = (r: number, a: number) => `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`;
  return `M${p(IN, a0 + gap * 2.4)}L${p(OUT, a0 + gap)}A${OUT} ${OUT} 0 0 1 ${p(OUT, a1 - gap)}L${p(IN, a1 - gap * 2.4)}A${IN} ${IN} 0 0 0 ${p(IN, a0 + gap * 2.4)}Z`;
};

export class EmoteWheel {
  open = false;
  private readonly root: HTMLElement;
  private readonly disc: HTMLElement;
  private readonly art: HTMLCanvasElement;
  private readonly dot: HTMLElement;
  private at = 0;
  private pick = -1;
  /** The key (or the triggers) held down: letting go does the one you're on. */
  private holding = false;
  private openFor = 0;
  /** Where the held-down pointer has got to, from the middle, in the wheel's own units. */
  private px = 0; private py = 0;
  /** Being put on your own page: the next slot picked takes it. */
  private placing: EmoteAnim | null = null;

  constructor(parent: HTMLElement, private host: WheelHost) {
    const r = this.root = document.createElement('div');
    r.id = 'emotewheel';
    r.innerHTML = `<div class="ew-disc"><svg viewBox="-260 -260 520 520"><circle class="ew-rim" r="256"/>${Array.from({ length: N }, (_, i) => `<path class="ew-w" data-i="${i}" d="${wedge(i)}"/>`).join('')}<circle class="ew-hubrim" r="84"/></svg>`
      + `<canvas></canvas>${Array.from({ length: N }, (_, i) => { const [x, y] = slotAt(i); return `<span class="ew-n" data-i="${i}" style="left:${50 + (x * AT) / 5.2}%;top:${50 + (y * AT + 58) / 5.2}%"></span>`; }).join('')}`
      + '<div class="ew-hub"><b></b><i></i></div><em class="ew-dot"></em></div><div class="ew-tabs"></div><div class="ew-foot"></div>';
    parent.append(r);
    this.disc = r.querySelector('.ew-disc')!; this.art = r.querySelector('canvas')!; this.dot = r.querySelector('.ew-dot')!;
    r.addEventListener('pointermove', (e) => this.moved(e));
    r.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') this.moved(e); e.stopPropagation(); });
    r.addEventListener('mousedown', (e) => e.stopPropagation());
    r.addEventListener('click', (e) => {
      const tab = (e.target as HTMLElement).closest<HTMLElement>('[data-p]');
      if (tab) { this.go(Number(tab.dataset.p)); return; }
      if (!this.holding) this.aimAt(e.clientX, e.clientY);
      if (this.pick >= 0) this.choose(); else if (this.outside(e.clientX, e.clientY)) this.close(); else this.hello();
    });
    r.addEventListener('contextmenu', (e) => { e.preventDefault(); if (!this.holding) this.aimAt(e.clientX, e.clientY); this.put(); });
    r.addEventListener('wheel', (e) => { e.preventDefault(); e.stopPropagation(); this.turn(Math.sign(e.deltaY)); }, { passive: false });
  }

  /** held: it's up while the key's down. */
  show(held: boolean): void {
    if (this.open) return;
    this.open = true; this.holding = held; this.openFor = 0; this.pick = -1; this.px = this.py = 0; this.placing = null;
    this.root.classList.add('show');
    this.fill();
    this.host.sfx('open');
  }
  close(): void { this.open = this.holding = false; this.placing = null; this.root.classList.remove('show'); }
  /** Escape, or B: out of putting one on your page, or out of the wheel. */
  back(): void { if (this.placing) { this.placing = null; this.fill(); } else this.close(); }
  /** The key's come up. */
  letGo(): void {
    if (!this.open || !this.holding) return;
    this.holding = false;
    if (this.placing) { this.fill(); return; }
    if (this.pick >= 0) this.choose();
    else if (this.openFor < 0.35) this.fill(); // (a tap: it stays, and you click)
    else this.close();
  }
  get held(): boolean { return this.holding; }

  private slots(): (EmoteDef | null)[] {
    const g = PAGES[this.at].group;
    const list = g ? EMOTES.filter((e) => e.group === g) : this.mine().map((id) => emoteById(id)!);
    return Array.from({ length: N }, (_, i) => list[i] ?? null);
  }
  /** Your page, whatever was saved: eight, all of them real. */
  private mine(): EmoteAnim[] {
    const got = this.host.page();
    return WHEEL_START.map((d, i) => (got[i] && emoteById(got[i]) ? got[i] : d));
  }

  go(p: number): void { const n = (p + PAGES.length) % PAGES.length; if (n === this.at || this.placing) return; this.at = n; this.host.sfx('page'); this.shown.fill(0); this.fill(); }
  turn(by: number): void { this.go(this.at + by); }

  /** The middle of it: hello, the way it's done here. */
  private hello(): boolean { const q = !this.placing && this.host.hello?.(); if (!q) return false; this.close(); this.host.play(q.id); return true; }
  /** The key again, with the wheel left open. */
  again(): void { if (this.pick >= 0 || !this.hello()) this.close(); }
  /** Do the one you're on, or put the one you're placing there. */
  choose(): void {
    const e = this.slots()[this.pick];
    if (this.placing) {
      if (this.pick < 0) return;
      const mine = this.mine(), was = mine.indexOf(this.placing), here = mine[this.pick];
      if (was >= 0) mine[was] = here; // (it's on there already: the two change places)
      mine[this.pick] = this.placing;
      this.host.setPage(mine);
      this.placing = null; this.host.sfx('put'); this.shown.fill(0); this.fill();
      return;
    }
    if (!e) { if (this.pick < 0) this.hello(); return; }
    this.close();
    this.host.play(e.id);
  }
  /** Put the one you're on on your own page: then say where. */
  put(): void {
    const e = this.slots()[this.pick];
    if (this.placing || !e) return;
    this.placing = e.id; this.at = 0; this.pick = -1; this.px = this.py = 0;
    this.host.sfx('page'); this.shown.fill(0); this.fill();
  }

  /** The stick, -1 to 1: it stays on the last one it pointed at. */
  tilt(x: number, y: number): void { if (Math.hypot(x, y) > 0.45) this.set(this.toward(x, y)); }

  private toward(x: number, y: number): number { return (Math.round((Math.atan2(x, -y) / TAU) * N) + N) % N; }
  private set(i: number): void { if (i === this.pick) return; this.pick = i; if (i >= 0) this.host.sfx('over'); this.mark(); }
  private outside(x: number, y: number): boolean { const b = this.disc.getBoundingClientRect(); return Math.hypot(x - b.left - b.width / 2, y - b.top - b.height / 2) > b.width / 2; }
  private aimAt(cx: number, cy: number): void {
    const b = this.disc.getBoundingClientRect(), k = 520 / b.width, x = (cx - b.left - b.width / 2) * k, y = (cy - b.top - b.height / 2) * k, d = Math.hypot(x, y);
    this.set(d < IN || d > 262 ? -1 : this.toward(x, y));
  }
  private moved(e: PointerEvent): void {
    if (!this.holding) { this.aimAt(e.clientX, e.clientY); return; }
    // Held down: a mark of its own that starts in the middle, so it's the same flick wherever the mouse was
    const k = 520 / (this.disc.clientWidth || 520);
    this.px += e.movementX * k; this.py += e.movementY * k;
    const d = Math.hypot(this.px, this.py);
    if (d > 225) { this.px *= 225 / d; this.py *= 225 / d; }
    this.set(d < 46 ? -1 : this.toward(this.px, this.py));
    this.dot.style.transform = `translate(${this.px / k}px, ${this.py / k}px)`;
  }

  private fill(): void {
    const s = this.slots();
    this.root.classList.toggle('held', this.holding);
    this.root.classList.toggle('placing', !!this.placing);
    this.dot.style.transform = `translate(0, 0)`;
    this.root.querySelectorAll<HTMLElement>('.ew-n').forEach((n, i) => { n.textContent = s[i]?.name ?? ''; });
    this.root.querySelector('.ew-tabs')!.innerHTML = PAGES.map((p, i) => `<button data-p="${i}" class="${i === this.at ? 'on' : ''}">${p.name}</button>`).join('');
    const b = this.host.pad();
    this.root.querySelector('.ew-foot')!.innerHTML = this.placing ? `Pick the place for it · ${b ? `<kbd>${b('B')}</kbd>` : this.host.touch() ? 'tap outside' : '<kbd>Esc</kbd>'} to leave it`
      : b ? `<kbd>${b('A')}</kbd> does it · <kbd>${b('LB')}</kbd> <kbd>${b('RB')}</kbd> change page · <kbd>${b('X')}</kbd> puts it on your own page`
        : this.host.touch() ? 'Tap one to do it' : `${this.holding ? `Let go of <kbd>${esc(this.host.key())}</kbd>` : 'Click'} to do it · scroll to change page · right-click puts it on your own page`;
    this.mark();
  }
  private mark(): void {
    const s = this.slots(), e = this.pick >= 0 ? s[this.pick] : null;
    this.root.querySelectorAll('.ew-w, .ew-n').forEach((w) => w.classList.toggle('on', Number((w as HTMLElement).dataset.i) === this.pick));
    const b = this.root.querySelector('.ew-hub b')!, i = this.root.querySelector('.ew-hub i')!;
    if (this.placing) { b.textContent = emoteById(this.placing)!.name; i.textContent = e ? `instead of ${e.name}` : 'goes where?'; }
    else { const q = e ? null : this.host.hello?.(), k = this.host.pad(); b.textContent = e?.name ?? (q ? 'Say hello' : PAGES[this.at].name); i.textContent = e ? '/' + e.id : q ? (k ? `press ${k('A')}` : this.host.touch() ? 'tap here' : `${this.host.key()} again`) : this.at ? 'pick one' : 'your eight'; }
  }

  // ------------------------------------------------------------- The figures

  private scene: THREE.Scene | null = null;
  private readonly cam = new THREE.PerspectiveCamera(28, 1, 0.1, 30);
  private model: Humanoid | null = null;
  private lookKey = '';
  private readonly size = new THREE.Vector2();
  private readonly strip = document.createElement('canvas');
  private next = 0;
  private clock = 0;
  /** When each was last drawn: one never drawn yet goes first. */
  private shown = new Array<number>(N).fill(0);

  private setUp(): THREE.Scene {
    if (!this.scene) {
      const s = this.scene = new THREE.Scene();
      s.background = new THREE.Color('#3a2a1c');
      s.add(new THREE.HemisphereLight('#fff0dc', '#4a3a2c', 1.9));
      const sun = new THREE.DirectionalLight('#fff2dc', 2.3); sun.position.set(2.5, 4, 4); s.add(sun);
      const floor = new THREE.Mesh(new THREE.CircleGeometry(1.15, 32), new THREE.MeshLambertMaterial({ color: '#5a412a' })); floor.rotation.x = -Math.PI / 2; s.add(floor);
      this.cam.position.set(0, 1.35, 5.1); this.cam.lookAt(0, 1.02, 0);
    }
    const look = this.host.look(), key = JSON.stringify(look);
    if (key !== this.lookKey) {
      this.lookKey = key;
      if (this.model) this.scene.remove(this.model.root);
      this.model = new Humanoid(look); this.model.root.rotation.y = 0.35;
      this.scene.add(this.model.root);
    }
    return this.scene;
  }

  /** Every frame, just before the world's drawn (its corner is drawn over). The one you're on each frame, and the rest two at a time. */
  draw(r: THREE.WebGLRenderer, dt: number): void {
    if (!this.open) return;
    this.openFor += dt; this.clock += dt;
    const w = this.disc.clientWidth;
    if (!w) return;
    const s = this.slots(), scene = this.setUp(), dpr = r.getPixelRatio(), k = w / 520, d = Math.ceil(MED * 2 * k), pd = Math.round(d * dpr);
    const pw = Math.round(w * dpr);
    if (this.art.width !== pw) { this.art.width = this.art.height = pw; this.shown.fill(0); }
    const which: number[] = this.pick >= 0 ? [this.pick] : [];
    const fresh = this.shown.findIndex((t, i) => !t && !which.includes(i));
    for (let n = 0; which.length < 3 && n < N; n++) { const i = fresh >= 0 && n === 0 ? fresh : this.next++ % N; if (!which.includes(i)) which.push(i); }
    if (this.strip.width !== pd * 3 || this.strip.height !== pd) { this.strip.width = pd * 3; this.strip.height = pd; }
    r.getSize(this.size);
    r.setScissorTest(true);
    which.forEach((i, n) => {
      const e = s[i];
      if (!e || !this.model) return;
      this.model.setState(e.id);
      this.model.stateTime = e.secs ? this.clock % (e.secs + 0.5) : this.clock + 2;
      this.model.update(0, 0);
      r.setViewport(n * d, 0, d, d); r.setScissor(n * d, 0, d, d);
      r.render(scene, this.cam);
    });
    r.setScissorTest(false);
    r.setViewport(0, 0, this.size.x, this.size.y);
    this.strip.getContext('2d')!.drawImage(r.domElement, 0, r.domElement.height - pd, pd * 3, pd, 0, 0, pd * 3, pd);
    const x = this.art.getContext('2d')!;
    which.forEach((i, n) => {
      const [sx, sy] = slotAt(i), cx = (260 + sx * AT) * k * dpr, cy = (260 + sy * AT - 10) * k * dpr, R = pd / 2;
      this.shown[i] = this.clock || 1;
      x.clearRect(cx - R - 2, cy - R - 2, pd + 4, pd + 4);
      if (!s[i]) return;
      x.save(); x.beginPath(); x.arc(cx, cy, R - 1, 0, TAU); x.clip();
      x.drawImage(this.strip, n * pd, 0, pd, pd, cx - R, cy - R, pd, pd);
      x.restore();
      x.beginPath(); x.arc(cx, cy, R - 1.5, 0, TAU); x.lineWidth = 3 * k * dpr; x.strokeStyle = i === this.pick ? '#f0c860' : '#6d5030'; x.stroke();
    });
  }
}
