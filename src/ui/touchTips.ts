// Tips by touch. With a mouse you hover over a thing to read about it and click to use it, with Shift, Alt or Ctrl for
// the rest. A finger can't hover: so the first tap on something in a window shows its tip, and the hints at the foot of
// it ("Click to equip · Shift-click to drop") turn into buttons. A long press reads out any other button's title.

const HINT: [RegExp, MouseEventInit][] = [[/^shift-click to (.+)$/i, { shiftKey: true }], [/^alt-click to (.+)$/i, { altKey: true }], [/^ctrl-click to (.+)$/i, { ctrlKey: true }], [/^(?:.*: )?(?:click|tap) to (.+)$/i, {}]];

export class TouchTips {
  private on: HTMLElement | null = null;
  private through = false;
  private press = 0;

  constructor(private readonly root: HTMLElement) {
    addEventListener('click', this.tap, true);
    addEventListener('touchstart', this.long, { capture: true, passive: true });
    for (const k of ['touchend', 'touchmove', 'touchcancel']) addEventListener(k, () => clearTimeout(this.press), { capture: true, passive: true });
    addEventListener('scroll', () => this.shut(), { capture: true, passive: true });
  }

  private get tip(): HTMLElement { return this.root.querySelector<HTMLElement>('#tooltip')!; }
  private shut(): void { if (this.on) { this.on.classList.remove('tipped'); this.on = null; } this.tip.classList.remove('show'); }

  private tap = (e: MouseEvent): void => {
    if (this.through || !document.body.classList.contains('touch')) return;
    const at = e.target as HTMLElement;
    if (at.closest('#tooltip')) return;
    const s = at.closest<HTMLElement>('.panel .slot, #bankpanel .slot');
    if (!s || s === this.on) { this.shut(); return; }
    this.shut();
    const box = s.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2;
    s.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: x, clientY: y }));
    const T = this.tip, hint = T.querySelector<HTMLElement>('.hint');
    if (!T.classList.contains('show') || !hint) return; // (nothing in it, or nothing it does but what the tap does)
    const bits = (hint.textContent ?? '').split(' · ').map((t) => { for (const [r, how] of HINT) { const m = r.exec(t.trim()); if (m) return { say: m[1], how }; } return null; }).filter((b): b is { say: string; how: MouseEventInit } => !!b);
    if (!bits.length) return;
    e.preventDefault(); e.stopImmediatePropagation();
    this.on = s; s.classList.add('tipped');
    hint.innerHTML = ''; hint.classList.add('tipacts');
    for (const b of bits) {
      const btn = document.createElement('button');
      btn.className = 'btn'; btn.textContent = b.say[0].toUpperCase() + b.say.slice(1);
      btn.addEventListener('click', (ev) => { ev.stopPropagation(); this.shut(); this.through = true; try { s.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...b.how })); } finally { this.through = false; } });
      hint.append(btn);
    }
    // beside the thing, whichever side has the room
    const w = T.offsetWidth, h = T.offsetHeight;
    T.style.left = Math.max(8, box.right + 10 + w < innerWidth ? box.right + 10 : box.left - w - 10 > 8 ? box.left - w - 10 : Math.min(innerWidth - w - 8, Math.max(8, x - w / 2))) + 'px';
    const side = box.right + 10 + w < innerWidth || box.left - w - 10 > 8;
    T.style.top = Math.max(8, Math.min(innerHeight - h - 8, side ? y - h / 2 : box.bottom + 10 + h < innerHeight ? box.bottom + 10 : box.top - h - 10)) + 'px';
  };

  private long = (e: TouchEvent): void => {
    clearTimeout(this.press);
    const s = (e.target as HTMLElement).closest?.<HTMLElement>('[title]');
    if (!s || !s.title || s.closest('.ab-slot')) return;
    const t = e.touches[0], x = t.clientX, y = t.clientY;
    this.press = window.setTimeout(() => {
      const T = this.tip, d = document.createElement('div');
      d.className = 'desc'; d.textContent = s.title.replace(/ \((?:[A-Z]|Esc|\d)\)/, '');
      T.replaceChildren(d); T.classList.add('show');
      T.style.left = Math.max(8, Math.min(innerWidth - T.offsetWidth - 8, x - T.offsetWidth / 2)) + 'px';
      T.style.top = Math.max(8, y - T.offsetHeight - 24) + 'px';
      window.setTimeout(() => { if (!this.on) T.classList.remove('show'); }, 2600);
    }, 480);
  };
}
