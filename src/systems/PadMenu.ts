// Menus on a controller, the way console games do them (owner 2026-12-18: "cant use controller in pause menu, its not
// controller friendly"): no pointer to steer. One thing on the screen is picked out with a gold ring; the D-pad or the
// left stick moves the ring to the nearest thing in that direction, A presses it, B goes back. LB and RB step through
// the window's tabs. On a slider, left and right move it; on a list of choices, left and right change it. The right
// stick scrolls. It works on whatever is on screen and on top, so every window, and the title and character screens,
// get it without each one being taught.

/** Things that can be pressed even without a pointer cursor over them. */
const PRESSABLE = 'button, a[href], input, select, summary, [role="button"], [data-p], [tabindex]:not([tabindex="-1"])';
/** Other things that are pressable only by their pointer cursor (the journal's entries, a bag's slots...). */
const MAYBE = 'div, li, span, label, img, td';
/** The play screen's own pieces, always up: with a window open the ring stays out of them. */
const HUD = '.hud-only, .ab-plate, .menu-btns, .minimap, #player-frame, #target-frame, #xpbar, #skillxp';
/** Tabs along the top of a window. */
const TABS = '.bag-tab, [data-sett], .tab, .tabs > *, [role="tab"]';

type Dir = [number, number];

export class PadMenu {
  private focus: HTMLElement | null = null;
  /** Where the ring last was: after a window redraws itself, the ring goes back to whatever is nearest there. */
  private last: { x: number; y: number } | null = null;
  /** A window is open over the play screen: the ring keeps to it (its panels), never the chat or the bar. */
  windowed = false;

  /** The ring, put back if the window redrew under it; none picked yet, the first thing in the window. */
  keep(): HTMLElement | null {
    if (this.focus && this.focus.isConnected && this.reachable(this.focus) && !(this.windowed && this.focus.closest(HUD))) return this.focus;
    const all = this.candidates();
    if (!all.length) { this.set(null); return null; }
    let best = all[0];
    if (this.last) {
      let bd = Infinity;
      for (const el of all) { const c = mid(el); const d = Math.hypot(c.x - this.last.x, c.y - this.last.y); if (d < bd) { bd = d; best = el; } }
    } else best = all.find((el) => el.matches('.sel, .active, [aria-selected="true"]') && !el.matches(TABS)) ?? all.find((el) => !el.matches('.close, .x, [data-close]')) ?? all[0];
    this.set(best);
    return best;
  }

  /** Move the ring one step in a direction; on a slider or a list of choices, left and right change it instead. */
  move(dir: Dir): void {
    const cur = this.keep();
    if (!cur) return;
    if (dir[1] === 0 && this.adjust(cur, dir[0])) return;
    const c = mid(cur);
    let best: HTMLElement | null = null, bd = Infinity;
    for (const el of this.candidates()) {
      if (el === cur || el.contains(cur) || cur.contains(el)) continue;
      const p = mid(el), dx = p.x - c.x, dy = p.y - c.y;
      const along = dx * dir[0] + dy * dir[1];
      if (along <= 2) continue;
      // how far apart sideways, edge to edge (a wide slider under a small button is straight below it, not off to one side)
      const r = el.getBoundingClientRect(), q = cur.getBoundingClientRect();
      const across = dir[0] ? Math.max(0, r.top - q.bottom, q.top - r.bottom) : Math.max(0, r.left - q.right, q.left - r.right);
      const score = along + across * 3;
      if (score < bd) { bd = score; best = el; }
    }
    if (best) this.set(best);
  }

  /** A: press what's picked out. */
  press(): void {
    const el = this.keep();
    if (!el) return;
    if (el instanceof HTMLInputElement && el.type === 'range') return;
    if (el instanceof HTMLSelectElement) { this.adjust(el, 1); return; }
    if (el instanceof HTMLInputElement && (el.type === 'text' || el.type === 'search' || el.type === 'number')) { el.focus(); return; }
    const c = mid(el);
    this.last = c;
    el.click();
  }

  /** LB / RB: the window's tab to the left or right of the one showing. */
  tab(step: number): void {
    const cur = this.keep();
    const tabs = this.candidates().filter((el) => el.matches(TABS));
    if (!tabs.length) return;
    // (the row of tabs nearest the ring: the window it's in)
    const near = cur ? closestRow(tabs, mid(cur)) : tabs;
    near.sort((a, b) => mid(a).x - mid(b).x);
    const on = Math.max(0, near.findIndex((el) => el.matches('.sel, .active, [aria-selected="true"]')));
    const next = near[(on + step + near.length) % near.length];
    this.last = mid(next);
    next.click();
    this.set(null); // (the page under it redraws: the ring finds its place again, near where it was)
    this.last = mid(next);
  }

  /** Right stick: scroll whatever the ring is in. */
  scroll(dy: number): void {
    const el = this.keep();
    let s: HTMLElement | null = el?.parentElement ?? null;
    while (s && !(s.scrollHeight > s.clientHeight + 2 && /(auto|scroll)/.test(getComputedStyle(s).overflowY))) s = s.parentElement;
    s?.scrollBy(0, dy);
  }

  /** The pad put down, or no window open: the ring goes. */
  clear(): void { this.set(null); this.last = null; }

  private set(el: HTMLElement | null): void {
    if (this.focus === el) return;
    this.focus?.classList.remove('pad-focus');
    this.focus = el;
    if (!el) return;
    el.classList.add('pad-focus');
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    this.last = mid(el);
  }

  /** Left and right on a slider or a list of choices. */
  private adjust(el: HTMLElement, step: number): boolean {
    if (el instanceof HTMLInputElement && el.type === 'range') {
      const before = el.value;
      if (step > 0) el.stepUp(); else el.stepDown();
      if (el.value !== before) { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }
      return true;
    }
    if (el instanceof HTMLSelectElement) {
      const n = el.options.length;
      if (!n) return true;
      el.selectedIndex = (el.selectedIndex + step + n) % n;
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }
    return false;
  }

  /** Everything that can be pressed and is on top: a window behind another can't be reached until the front one shuts. */
  private candidates(): HTMLElement[] {
    const out: HTMLElement[] = [];
    const seen = new Set<HTMLElement>();
    for (const el of document.querySelectorAll<HTMLElement>(PRESSABLE)) {
      if (el.matches(':disabled') || el.closest('[hidden], .pad-skip') || !this.reachable(el)) continue;
      if (el instanceof HTMLInputElement && el.type === 'hidden') continue;
      out.push(el); seen.add(el);
    }
    for (const el of document.querySelectorAll<HTMLElement>(MAYBE)) {
      if (seen.has(el) || !el.isConnected) continue;
      // (a pointer cursor its parent doesn't have: the thing itself is pressable, not just inside something that is)
      const cur = getComputedStyle(el).cursor;
      if (cur !== 'pointer') continue;
      const par = el.parentElement;
      if (par && getComputedStyle(par).cursor === 'pointer') continue;
      if (!this.reachable(el)) continue;
      out.push(el); seen.add(el);
    }
    // (with a window open: only what's in its panels, or failing those, anything but the play screen's own pieces)
    if (this.windowed) {
      const panels = [...document.querySelectorAll<HTMLElement>('.panel')].filter((p) => p.offsetParent !== null || getComputedStyle(p).display !== 'none');
      const inPanel = out.filter((el) => panels.some((p) => p.contains(el)));
      const rest = inPanel.length ? inPanel : out.filter((el) => !el.closest(HUD));
      out.length = 0; out.push(...rest);
    }
    // (inside something already on the list: the outer one stands for both)
    return out.filter((el) => { for (let p = el.parentElement; p; p = p.parentElement) if (seen.has(p)) return false; return true; });
  }

  /** On screen and on top: its middle isn't covered by another window; or it's scrolled out of a list that is on top. */
  private reachable(el: HTMLElement): boolean {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const st = getComputedStyle(el);
    if (st.visibility === 'hidden' || st.pointerEvents === 'none' || Number(st.opacity) === 0) return false;
    const x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = r.top + r.height / 2;
    if (y >= 0 && y < innerHeight) {
      const hit = document.elementFromPoint(x, y);
      if (hit && (hit === el || el.contains(hit) || hit.contains(el) && hit.tagName === 'LABEL')) return true;
    }
    // scrolled out of view inside a list: reachable if the list itself is on top
    for (let s = el.parentElement; s; s = s.parentElement) {
      if (s.scrollHeight > s.clientHeight + 2 && /(auto|scroll)/.test(getComputedStyle(s).overflowY)) {
        const b = s.getBoundingClientRect();
        if (r.left > b.right || r.right < b.left) return false;
        const hit = document.elementFromPoint(b.left + b.width / 2, b.top + Math.min(b.height / 2, 20));
        return !!hit && s.contains(hit);
      }
    }
    return false;
  }
}

function mid(el: HTMLElement): { x: number; y: number } {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
/** The tabs on the row nearest a point (a window's own tabs, not another's). */
function closestRow(tabs: HTMLElement[], p: { x: number; y: number }): HTMLElement[] {
  let bestY = 0, bd = Infinity;
  for (const t of tabs) { const m = mid(t); const d = Math.abs(m.y - p.y) + Math.abs(m.x - p.x) * 0.2; if (d < bd) { bd = d; bestY = m.y; } }
  return tabs.filter((t) => Math.abs(mid(t).y - bestY) < 12);
}
