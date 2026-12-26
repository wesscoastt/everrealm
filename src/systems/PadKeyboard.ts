// Typing on a controller (owner 2026-12-25: "make sure whole game is controller compat"): a keyboard on the screen for
// whatever box is being typed in, a name, a price, the chat, a letter. The D-pad or the left stick moves over the keys;
// A types one, X rubs one out, Y is a space, LB is capitals, RB is the signs, and Start is done; B puts it away.

type Field = HTMLInputElement | HTMLTextAreaElement;
const TEXT = /^(text|search|number|password|email|tel|url|)$/;
/** Is this something you type in? */
export const typable = (e: Element | null): e is Field => e instanceof HTMLTextAreaElement || (e instanceof HTMLInputElement && TEXT.test(e.getAttribute('type') ?? ''));

const LETTERS = ['1234567890', 'qwertyuiop', "asdfghjkl'", 'zxcvbnm,.?'], SIGNS = ['1234567890', '@#£$&_-+()', '/*":;!?~=%', '<>[]{}\\|^,'], NUMBERS = ['123', '456', '789', '.0'];
interface Key { label: string; act: () => void; wide?: number; on?: boolean }

export class PadKeyboard {
  private el: HTMLDivElement | null = null;
  private field: Field | null = null;
  private text = '';
  private rows: Key[][] = [];
  private at: [number, number] = [1, 0];
  private caps = false;
  private signs = false;

  /** extra: a row of whole things to say, for the chat (the emotes). label: a button's name on this maker's pad. */
  constructor(private extra: (f: Field) => { label: string; text: string }[], private label: (b: string) => string) {}

  get open(): boolean {
    if (this.field && (!this.field.isConnected || document.activeElement !== this.field)) this.close(false);
    return !!this.el;
  }

  show(f: Field): void {
    this.close(false);
    this.field = f; this.text = f.value; this.signs = false; this.caps = !this.text && !(f instanceof HTMLInputElement && /password|email|search/.test(f.type));
    this.at = [1, 0]; this.placed = false;
    const el = (this.el = document.createElement('div'));
    el.id = 'padkb'; el.className = 'frame';
    const r = f.getBoundingClientRect(); el.classList.toggle('top', r.top + r.height / 2 > innerHeight * 0.52);
    // (a mouse or a finger can use it too, without taking the box's place)
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); const b = (e.target as HTMLElement).closest<HTMLElement>('[data-k]'); if (b) { this.at = b.dataset.k!.split(',').map(Number) as [number, number]; this.press(); } });
    document.body.appendChild(el);
    this.draw();
  }

  /** Put it away; leave: and stop typing in the box. */
  close(leave = true): void {
    this.el?.remove(); this.el = null;
    const f = this.field; this.field = null;
    if (leave) f?.blur();
  }

  move([dx, dy]: [number, number]): void {
    const from = this.rows[this.at[0]], u = (this.start(from, this.at[1]) + (from[this.at[1]].wide ?? 1) / 2) / this.width(from);
    if (dx) { this.at[1] = (this.at[1] + dx + from.length) % from.length; this.draw(); return; }
    this.at[0] = (this.at[0] + dy + this.rows.length) % this.rows.length;
    // (the key straight above or below, whatever the rows' lengths)
    const row = this.rows[this.at[0]], w = this.width(row);
    let best = 0, bd = 9;
    row.forEach((k, i) => { const d = Math.abs((this.start(row, i) + (k.wide ?? 1) / 2) / w - u); if (d < bd) { bd = d; best = i; } });
    this.at[1] = best;
    this.draw();
  }
  press(): void { this.rows[this.at[0]]?.[this.at[1]]?.act(); }
  back(): void { this.set(this.text.slice(0, -1)); }
  space(): void { if (!this.number) this.type(' '); }
  shift(): void { this.caps = !this.caps; this.signs = false; this.draw(); }
  sign(): void { this.signs = !this.signs; this.draw(); }
  done(): void {
    const f = this.field; if (!f) return;
    f.dispatchEvent(new Event('change', { bubbles: true }));
    // (the chat's line is sent; anything else has its own button, for when you're ready)
    if (f.matches('.cb-input')) f.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true }));
    this.close();
  }

  private get number(): boolean { return this.field instanceof HTMLInputElement && (this.field.type === 'number' || this.field.inputMode === 'numeric'); }
  private start(row: Key[], i: number): number { let x = 0; for (let k = 0; k < i; k++) x += row[k].wide ?? 1; return x; }
  private width(row: Key[]): number { return this.start(row, row.length); }
  private type(c: string): void { this.set(this.text + c); if (this.caps && !this.signs && /\p{L}/u.test(c)) { this.caps = false; this.draw(); } }
  private set(t: string): void {
    const f = this.field; if (!f) return;
    if (f.maxLength > 0) t = t.slice(0, f.maxLength);
    this.text = t; f.value = t;
    f.dispatchEvent(new Event('input', { bubbles: true }));
    this.draw();
  }

  private draw(): void {
    const el = this.el, f = this.field; if (!el || !f) return;
    const num = this.number, set = num ? NUMBERS : this.signs ? SIGNS : LETTERS;
    this.rows = set.map((r) => [...r].map((c) => { const k = this.caps && !this.signs ? c.toUpperCase() : c; return { label: k, act: () => this.type(k) }; }));
    if (num) this.rows[3].push({ label: '⌫', act: () => this.back() }), this.rows.push([{ label: 'Done', wide: 3, act: () => this.done() }]);
    else this.rows.push([{ label: 'ABC', wide: 1.5, on: this.caps, act: () => this.shift() }, { label: '#+=', wide: 1.5, on: this.signs, act: () => this.sign() }, { label: 'Space', wide: 3.5, act: () => this.space() }, { label: '⌫', wide: 1.5, act: () => this.back() }, { label: 'Done', wide: 2, act: () => this.done() }]);
    const say = this.extra(f);
    for (let i = Math.floor((say.length - 1) / 7) * 7; i >= 0; i -= 7) this.rows.unshift(say.slice(i, i + 7).map((s) => ({ label: s.label, act: () => { this.set(s.text); this.done(); } })));
    if (!this.placed && say.length) { this.at = [this.rows.length - 4, 0]; }
    this.placed = true;
    this.at[0] = Math.min(this.at[0], this.rows.length - 1); this.at[1] = Math.min(this.at[1], this.rows[this.at[0]].length - 1);
    const secret = f instanceof HTMLInputElement && f.type === 'password', L = this.label, hint = num ? [['A', 'type'], ['X', 'rub out'], ['Start', 'done'], ['B', 'close']] : [['A', 'type'], ['X', 'rub out'], ['Y', 'space'], ['LB', 'capitals'], ['RB', 'signs'], ['Start', 'done'], ['B', 'close']];
    el.replaceChildren();
    const line = document.createElement('div'); line.className = 'pk-line'; line.textContent = secret ? '•'.repeat(this.text.length) : this.text; if (!this.text) { line.textContent = f.placeholder || ' '; line.classList.add('empty'); }
    el.append(line);
    this.rows.forEach((row, y) => {
      const d = document.createElement('div'); d.className = 'pk-row'; d.style.gridTemplateColumns = row.map((k) => `${k.wide ?? 1}fr`).join(' ');
      row.forEach((k, x) => { const b = document.createElement('div'); b.className = `pk-key${k.on ? ' on' : ''}${y === this.at[0] && x === this.at[1] ? ' at' : ''}`; b.dataset.k = `${y},${x}`; b.textContent = k.label; d.append(b); });
      el.append(d);
    });
    const h = document.createElement('div'); h.className = 'pk-hint'; h.innerHTML = hint.map(([b, t]) => `<span><kbd></kbd>${t}</span>`).join(''); h.querySelectorAll('kbd').forEach((k, i) => { k.textContent = L(hint[i][0]); });
    el.append(h);
  }
  private placed = false;
}
