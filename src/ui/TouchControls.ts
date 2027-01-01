import type { Input } from '../systems/Input';
import { glyph } from './glyphs';
import { TouchTips } from './touchTips';
import { touchPanels } from './padWords';

// On-screen controls for phones and tablets. They appear once the screen has been touched (or straight away on a device
// whose main pointer is a finger) and stay out of the way otherwise. The left thumb has the stick, drawn wherever it
// lands. The right thumb has the skills, in two arcs round a big Attack button (they're the action bar's own slots,
// moved by mobile.css, so their pictures and cooldowns are the bar's), and the buttons change with what you're doing:
// on foot, swimming, in the saddle, at a ship's helm, at the oars, on Cocky Road, or building. A finger that slides off
// a button turns the camera, so you can look round without letting go of a block.
// Everything goes through the same keys the keyboard uses (Input.tap / hold), as the controller does.

export type TouchMode = 'foot' | 'swim' | 'ride' | 'helm' | 'row' | 'cocky' | 'build' | 'off';
export interface TouchHost {
  mode(): TouchMode;
  /** One of the action bar's slots, by its number. */
  ability(i: number): void;
  /** A window, by its name, or something the More sheet does. */
  more(what: string): void;
  /** First person and out again. */
  view(): void;
  /** When the thumb buttons show (a setting). */
  show(): 'auto' | 'always' | 'never';
  buzz(): boolean;
}

/** A button: what it says, the key it presses, whether it's held, its place (an arc and an angle, or the row), its picture. */
interface Btn { id: string; say: string; key?: string; hold?: boolean; big?: boolean; r?: 1 | 2; a?: number; row?: boolean; pic: string }
const PIC: Record<string, string> = {
  jump: 'M12 3l7 8h-4v4H9v-4H5zM6 18h12v2.5H6z', down: 'M12 21l-7-8h4V9h6v4h4zM6 3.5h12V6H6z', block: 'M12 2l8 3v6c0 5-3.4 8.9-8 11-4.6-2.1-8-6-8-11V5z',
  aim: 'M11 2h2v3.1A7 7 0 0 1 18.9 11H22v2h-3.1A7 7 0 0 1 13 18.9V22h-2v-3.1A7 7 0 0 1 5.1 13H2v-2h3.1A7 7 0 0 1 11 5.1zM12 7.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6zm0 3.1a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4z',
  run: 'M14 2.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM8.5 7.5l5-.9 2.6 4.1 3.4.8-.5 2-4.3-1-1.3-1.9-1 3.4 3.1 2.6.9 5.4-2.2.4-.9-4.6-3.7-2.8-1.6 3.6-4.6 1.5-.7-2 3.6-1.3 1.9-6-1.6.5-.9 2.6-2-.7z',
  horse: 'M6 21c0-5 2.2-6.6 2.2-9.2L5.6 13.6 3.5 11 8 5.2 8.6 2.6l2 2C16 5 19.5 9 19.5 14.6V21h-4.6c0-3.4-1.4-5-3-6.2C11.4 17 10.6 18.400 10.600 21z',
  sneak: 'M2 12c3-4.6 6.300-6.800 10-6.800S19 7.400 22 12c-.9 1.400-1.900 2.600-2.900 3.500L6.900 6.100 5.400 7.600l13 10.600-1.300 1.500-3-2.400c-.7.2-1.400.3-2.100.3-3.700 0-7-2.200-10-5.600z',
  fire: 'M9 4a7 7 0 1 1-5 11.900A7 7 0 0 1 9 4zm9.500-1.500l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1z', port: 'M14.500 4L6 12l8.500 8v-5H21V9h-6.500z', star: 'M9.500 4L18 12l-8.500 8v-5H3V9h6.500z',
  chase: 'M12 2l3 6h-2v8h2l-3 6-3-6h2V8H9z', sailup: 'M11 2h2v20h-2zM14 4c5 2.500 6 7.500 5.500 12H14zM10 7v9H4.500C5 12 7 9 10 7z', saildown: 'M11 2h2v20h-2zM14 4h6v3h-6zM4 4h6v3H4zM12 20l-4-5h8z',
  out: 'M4 3h9v4h-2V5H6v14h5v-2h2v4H4zM15 7l6 5-6 5v-3.500H9v-3h6z', put: 'M12 15l-5-6h3.500V3h3v6H17zM4 17h16v3H4z', turn: 'M12 4a8 8 0 1 1-7.700 5.800l2.400.7A5.500 5.500 0 1 0 12 6.500V9.500L7 5.300 12 1z', lift: 'M12 3l5 6h-3.500v6h-3V9H7zM4 17h16v3H4z',
  more: 'M4 5h6v6H4zM14 5h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
};
const B: Partial<Record<TouchMode, Btn[]>> = {
  foot: [
    { id: 'jump', say: 'Jump', key: 'Space', hold: true, r: 2, a: 180, pic: 'jump' },
    { id: 'guard', say: 'Block', key: 'KeyV', hold: true, r: 2, a: 144, pic: 'block' },
    { id: 'aim', say: 'Next target', key: 'Tab', row: true, pic: 'aim' },
    { id: 'run', say: 'Run', row: true, pic: 'run' },
    { id: 'sneak', say: 'Sneak', key: 'ControlLeft', row: true, pic: 'sneak' },
    { id: 'ride', say: 'Ride', key: 'KeyG', row: true, pic: 'horse' },
  ],
  swim: [
    { id: 'jump', say: 'Up', key: 'Space', hold: true, r: 2, a: 180, pic: 'jump' },
    { id: 'dive', say: 'Dive', key: 'KeyC', hold: true, r: 2, a: 144, pic: 'down' },
    { id: 'aim', say: 'Next target', key: 'Tab', row: true, pic: 'aim' },
    { id: 'run', say: 'Hurry', row: true, pic: 'run' },
  ],
  ride: [
    { id: 'jump', say: 'Jump, or climb', key: 'Space', hold: true, big: true, pic: 'jump' },
    { id: 'dive', say: 'Come down', key: 'KeyC', hold: true, r: 1, a: 180, pic: 'down' },
    { id: 'run', say: 'Gallop', r: 1, a: 135, pic: 'run' },
    { id: 'ride', say: 'Get down', key: 'KeyG', r: 1, a: 90, pic: 'horse' },
  ],
  helm: [
    { id: 'fire', say: 'Fire where you look', key: 'KeyF', big: true, pic: 'fire' },
    { id: 'port', say: 'Port guns', key: 'KeyZ', r: 1, a: 180, pic: 'port' },
    { id: 'chase', say: 'Chasers', key: 'KeyR', r: 1, a: 135, pic: 'chase' },
    { id: 'starb', say: 'Starboard guns', key: 'KeyC', r: 1, a: 90, pic: 'star' },
    { id: 'sailup', say: 'More sail', key: 'ArrowUp', r: 2, a: 150, pic: 'sailup' },
    { id: 'saildown', say: 'Less sail', key: 'ArrowDown', r: 2, a: 176, pic: 'saildown' },
    { id: 'out', say: 'Leave the helm', key: 'Space', row: true, pic: 'out' },
  ],
  row: [{ id: 'out', say: 'Out of the boat', key: 'Space', big: true, pic: 'out' }],
  cocky: [{ id: 'out', say: 'Give up the run', key: 'Escape', row: true, pic: 'out' }],
  build: [
    { id: 'put', say: 'Set it down', key: 'KeyE', big: true, pic: 'put' },
    { id: 'turn', say: 'Turn it', key: 'KeyR', r: 1, a: 180, pic: 'turn' },
    { id: 'lift', say: 'Take it up', key: 'KeyX', r: 1, a: 135, pic: 'lift' },
    { id: 'out', say: 'Finish', key: 'Escape', r: 1, a: 90, pic: 'out' },
  ],
};
/** What the More sheet offers: the windows, then what else has a key. */
const MORE: [string, string, string][] = [
  ['inv', 'Pack', 'inv'], ['map', 'Map', 'map'], ['journal', 'Journal', 'journal'], ['skills', 'Skills', 'skills'],
  ['talents', 'Talents', 'talents'], ['finder', 'Groups', 'finder'], ['guild', 'Friends', 'guild'], ['companions', 'Companions', 'allies'],
  ['emotes', 'Emotes', ''], ['chat', 'Chat', ''], ['light', 'Light', ''], ['sheathe', 'Sheathe', ''],
  ['view', 'First person', ''], ['music', 'Songbook', ''], ['full', 'Full screen', ''], ['settings', 'Menu', 'settings'],
];
const MORE_PIC: Record<string, string> = {
  emotes: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zM8 8v3h2V8zm6 0v3h2V8zm-7.500 6c1 2.700 3 4 5.500 4s4.500-1.300 5.500-4z', chat: 'M3 4h18v12h-9l-5 4.500V16H3z',
  light: 'M12 2c3 4 5 6.500 5 9.500a5 5 0 0 1-10 0C7 9.500 8 8 9.500 6.800 9.700 8 10.300 9 11.200 9.500 10.600 7 11 4.500 12 2zM10 18h4v4h-4z', sheathe: 'M20 2l2 2-9.500 10.500 1.500 1.500-2 2-2-2-4.500 5L3 18.500 8 14l-2-2 2-2 1.500 1.500z',
  view: 'M2 12c3-4.600 6.300-6.800 10-6.800S19 7.400 22 12c-3 4.600-6.300 6.800-10 6.800S5 16.600 2 12zm10-3.800a3.800 3.800 0 1 0 0 7.600 3.800 3.800 0 0 0 0-7.600z', music: 'M9 4l11-2v14a3.200 3.200 0 1 1-2.500-3.100V7L11.500 8.200V18A3.200 3.200 0 1 1 9 14.900z',
  full: 'M3 3h7v2.500H5.500V10H3zM14 3h7v7h-2.500V5.500H14zM3 14h2.500v4.500H10V21H3zM18.500 14H21v7h-7v-2.500h4.500z',
};
const svg = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`;

export class TouchControls {
  private readonly root: HTMLElement;
  private readonly base: HTMLElement;
  private readonly knob: HTMLElement;
  private readonly btns: HTMLElement;
  private readonly sheet: HTMLElement;
  private running = false;
  private mode: TouchMode | '' = '';
  private held = new Set<string>();

  constructor(private readonly input: Input, private readonly hudRoot: HTMLElement, private readonly host: TouchHost) {
    this.root = document.createElement('div');
    this.root.id = 'touch';
    this.root.className = 'hud-only';
    this.root.innerHTML = `<div class="stick"><i></i></div><div class="tbtns"></div>
      <button class="tb more" aria-label="More">${svg(PIC.more)}</button>
      <div class="tsheet" role="menu"><div class="ts-in frame">${MORE.map(([id, say, g]) => `<button data-more="${id}" role="menuitem">${g ? glyph(g) : svg(MORE_PIC[id])}<b>${say}</b></button>`).join('')}</div></div>`;
    hudRoot.append(this.root);
    this.base = this.root.querySelector('.stick')!;
    this.knob = this.base.querySelector('i')!;
    this.btns = this.root.querySelector('.tbtns')!;
    this.sheet = this.root.querySelector('.tsheet')!;

    const more = this.root.querySelector<HTMLElement>('.more')!;
    more.addEventListener('click', () => this.showSheet(!this.sheet.classList.contains('show')));
    this.sheet.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-more]');
      this.showSheet(false);
      if (!b) return;
      if (b.dataset.more === 'full') this.full(); else if (b.dataset.more === 'view') this.host.view(); else this.host.more(b.dataset.more!);
    });
    if (!document.fullscreenEnabled) this.sheet.querySelector('[data-more="full"]')?.remove();

    // The interaction prompt ("Talk to …") is a button too
    const prompt = hudRoot.querySelector<HTMLElement>('#prompt');
    if (prompt) this.wire(prompt, () => input.tap('KeyE'));
    // The bar's slots answer as the finger lands: a click never comes while another finger is on the stick
    hudRoot.querySelectorAll<HTMLElement>('.ab-slot').forEach((s) => this.wire(s, () => host.ability(Number(s.dataset.ab))));
    new TouchTips(hudRoot);
    touchPanels(hudRoot);

    input.onTouchSeen = () => this.wanted();
    // A handheld has a touch screen and sticks of its own (owner, 2026-12-31: the thumb buttons sat over the quest list
    // on one). So the buttons are for as long as fingers are what's being used: a controller, a mouse or the keys put
    // them away, and a finger on the world brings them back once those have been still a while.
    window.addEventListener('pointermove', (e: PointerEvent) => { if (e.pointerType === 'mouse' && Math.abs(e.movementX) + Math.abs(e.movementY) > 3) this.other(); }, { passive: true });
    addEventListener('keydown', (e) => { if (e.isTrusted && !(e.target as HTMLElement).closest?.('input, textarea')) this.other(); }, true);
    addEventListener('gamepadconnected', () => this.other());
    addEventListener('touchbuttons', () => this.settle());
    if (matchMedia('(pointer: coarse)').matches && !(navigator.getGamepads?.() ?? []).some((p) => p?.connected)) this.wanted();
    if (this.host.show() === 'always') this.enable();
    addEventListener('resize', () => this.fit());
    this.fit();
  }

  /** A button a finger can press while others are down; sliding off it turns the camera. */
  private wire(b: HTMLElement, on: () => void, off?: () => void): void {
    let id = -1, x = 0, y = 0;
    const end = (e: TouchEvent) => {
      if (![...e.changedTouches].some((t) => t.identifier === id)) return;
      e.preventDefault(); id = -1; b.classList.remove('down'); off?.();
    };
    b.addEventListener('touchstart', (e) => {
      e.preventDefault(); e.stopPropagation();
      this.input.touch = true; this.wanted();
      const t = e.changedTouches[0]; id = t.identifier; x = t.clientX; y = t.clientY;
      b.classList.add('down');
      if (this.host.buzz()) try { navigator.vibrate?.(8); } catch { /* not on this one */ }
      on();
    }, { passive: false });
    b.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of Array.from(e.changedTouches)) if (t.identifier === id) { this.input.dragX += (t.clientX - x) * 1.15; this.input.dragY += (t.clientY - y) * 1.15; x = t.clientX; y = t.clientY; }
    }, { passive: false });
    b.addEventListener('touchend', end, { passive: false });
    b.addEventListener('touchcancel', end, { passive: false });
  }

  private setMode(m: TouchMode): void {
    if (m === this.mode) return;
    this.mode = m;
    this.letGo();
    document.body.dataset.touch = m;
    this.btns.innerHTML = '';
    for (const d of B[m] ?? []) {
      const b = document.createElement('button');
      b.className = `tb ${d.id}${d.big ? ' big' : ''}${d.r ? ' arc r' + d.r : ''}${d.row ? ' row' : ''}`;
      b.setAttribute('aria-label', d.say);
      if (d.a !== undefined) b.style.setProperty('--a', d.a + 'deg');
      b.innerHTML = svg(PIC[d.pic]) + `<b>${d.say}</b>`;
      if (d.id === 'run') { b.classList.toggle('on', this.running); this.wire(b, () => { this.running = !this.running; b.classList.toggle('on', this.running); this.hold('ShiftLeft', this.running); }); }
      else if (d.hold) this.wire(b, () => this.hold(d.key!, true), () => this.hold(d.key!, false));
      else this.wire(b, () => this.input.tap(d.key!));
      this.btns.append(b);
    }
    if (this.running && (m === 'foot' || m === 'swim' || m === 'ride')) this.hold('ShiftLeft', true);
    // the row's buttons share the bottom edge, one after another from the right (the food slot is the first of them)
    [...this.btns.querySelectorAll<HTMLElement>('.row')].reverse().forEach((b, i) => b.style.setProperty('--i', String(i + (m === 'foot' || m === 'swim' ? 1 : 0))));
  }

  private hold(code: string, on: boolean): void {
    if (on) this.held.add(code); else this.held.delete(code);
    this.input.hold(code, on);
  }
  private letGo(): void { for (const k of this.held) this.input.hold(k, false); this.held.clear(); }

  private showSheet(on: boolean): void { this.sheet.classList.toggle('show', on); document.body.classList.toggle('tsheet-open', on); }

  private full(): void {
    if (document.fullscreenElement) { void document.exitFullscreen(); return; }
    void document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => (screen.orientation as unknown as { lock?(o: string): Promise<void> }).lock?.('landscape')).catch(() => undefined);
  }

  /** The buttons' size for this screen: a small phone on its side has 320 points of height, a tablet 800. */
  private fit(): void {
    const s = Math.min(innerWidth, innerHeight);
    document.documentElement.style.setProperty('--tk', Math.min(1.3, Math.max(0.82, s / 390)).toFixed(3));
  }

  private otherAt = -1e9;
  /** A controller, a mouse or a key is in use: no call for thumb buttons. */
  other(): void {
    this.otherAt = performance.now();
    if (this.host.show() === 'always' || !document.body.classList.contains('touch')) return;
    this.letGo(); this.showSheet(false);
    this.input.touch = false;
    document.body.classList.remove('touch');
    dispatchEvent(new Event('resize'));
  }
  /** A finger's down: the buttons, unless something else was in use a moment ago (a tap on a handheld's screen between sticks). */
  private wanted(): void {
    const show = this.host.show();
    if (show === 'never' || (show !== 'always' && performance.now() - this.otherAt < 5000)) { this.input.touch = false; return; }
    this.enable();
  }
  /** The setting's been changed. */
  settle(): void { if (this.host.show() === 'always') this.enable(); else if (this.host.show() === 'never') this.other(); }

  private enable(): void {
    if (document.body.classList.contains('touch')) return;
    document.body.classList.add('touch');
    dispatchEvent(new Event('resize'));
    const tick = () => { if (!document.body.classList.contains('touch')) return; this.draw(); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  private draw(): void {
    this.setMode(this.host.mode());
    const s = this.input.stick, m = this.mode;
    // At the helm, the oars and on Cocky Road the stick is the arrow keys
    if (m === 'helm' || m === 'row' || m === 'cocky') {
      const x = s ? (s.x - s.x0) / 52 : 0, y = s ? (s.y - s.y0) / 52 : 0;
      const want = { ArrowLeft: x < -0.45, ArrowRight: x > 0.45, ArrowUp: m !== 'helm' && y < -0.45, ArrowDown: m !== 'helm' && y > 0.45 };
      for (const [k, on] of Object.entries(want)) if (on !== this.held.has(k)) this.hold(k, on);
    }
    this.base.classList.toggle('live', !!s);
    if (!s) { this.base.style.left = this.base.style.top = this.knob.style.transform = ''; return; }
    this.base.style.left = s.x0 + 'px';
    this.base.style.top = s.y0 + 'px';
    this.knob.style.transform = `translate(${s.x - s.x0}px, ${s.y - s.y0}px)`;
  }
}
