import type { ReadStyle } from '../data/reading';
import { woodcut } from './woodcuts';

// Reading (owner 2027-01-02, "overhaul the books you find"): a book opens as a book, two pages at a time, and the pages turn; a letter's a sheet in somebody's
// hand, a bill's nailed up, a slate's chalked. data/reading.ts says what each thing's written on. Nothing in it scrolls but a long card on a phone.

export interface ReaderHost { sfx(n: 'page'): void; esc(s: string): string; /** The line of keys along the bottom. */ keys(turns: boolean): string }

const INK = ['#7a3a2a', '#35506a', '#4a5a2a', '#5a3a5e'];
/** What's written, as blocks: paragraphs, verses, what's been put in the margin by somebody else, and headings in capitals. */
function blocks(text: string, s: ReadStyle, esc: (s: string) => string): string {
  const out: string[] = []; let first = s.kind === 'book', marg = 0;
  for (const raw of text.split(/\n\s*\n/)) {
    const p = raw.replace(/\s+$/, ''); if (!p.trim()) continue;
    const note = /^\[([^\]]+?):?\]\s*([\s\S]+)$/.exec(p);
    if (note) { out.push(`<div class="rd-marg" style="--ink2:${INK[marg++ % INK.length]};--lean:${(marg % 2 ? -1.1 : 0.9)}deg"><i>${esc(note[1].replace(/[.,:]$/, ''))}</i>${esc(note[2])}</div>`); continue; }
    const lines = p.split('\n');
    if (lines.length > 1) { out.push(`<p class="rd-verse">${lines.map((l) => `<span${/^\s{2,}/.test(l) ? ' class="in"' : ''}>${esc(l.trim())}</span>`).join('')}</p>`); first = false; continue; }
    if (p.length < 90 && p === p.toUpperCase() && /[A-Z]{3}/.test(p)) { out.push(`<h5>${esc(p)}</h5>`); continue; }
    // (a log's entries start with the day, and a rule's with its number: those stand out)
    const lead = s.kind === 'ledger' || s.kind === 'book' || s.kind === 'notice' ? /^((?:The \d+\w*|[A-Z][\w’']+(?: [\w’']+){0,3}|\d+)\.)\s+(?=\S)/.exec(p) : null;
    const cap = first && /^[A-Za-z]/.test(p); first = false;
    out.push(`<p${cap ? ' class="rd-first"' : ''}>${lead && !cap ? `<b>${esc(lead[1])}</b> ${esc(p.slice(lead[0].length))}` : cap ? `<span class="rd-cap">${esc(p[0])}</span>${esc(p.slice(1))}` : esc(p)}</p>`);
  }
  return out.join('');
}

export class Reader {
  private at = 0; private of = 1; private flow: HTMLElement | null = null; private wrap: HTMLElement | null = null; private ro: ResizeObserver | null = null;
  constructor(private readonly panel: HTMLElement, private readonly h: ReaderHost) {}
  /** Whether there are pages to turn, for whoever's asking about the keys. */
  get turns(): boolean { return this.of > 1; }

  show(title: string, text: string, s: ReadStyle): void {
    const e = this.h.esc, body = this.panel.querySelector('.body')!, bound = s.kind === 'book' || s.kind === 'ledger';
    this.panel.dataset.read = s.kind; this.at = 0; this.of = 1;
    const head = s.kind === 'look' ? '' : s.kind === 'book'
      ? `<div class="rd-title"><h4>${e(title)}</h4>${s.by ? `<div class="rd-by">${e(s.by)}</div>` : ''}${s.pic ? `<div class="rd-cut">${woodcut(s.pic)}</div>` : '<div class="rd-orn">❦</div>'}</div>`
      : `<h4>${e(title)}</h4>${s.pic && (bound || text.length < 900) ? `<div class="rd-cut small">${woodcut(s.pic)}</div>` : ''}`;
    const inner = `<div class="rd-flow">${head}${blocks(text, s, e)}${bound ? '<div class="rd-end">❦</div>' : ''}</div>`;
    body.innerHTML = `<div class="rd ${s.kind}${!bound && text.length > 520 ? ' long' : ''}" style="--cover:${s.cover ?? '#5a2a24'}">${bound ? '<i class="rd-corner a"></i><i class="rd-corner b"></i><i class="rd-corner c"></i><i class="rd-corner d"></i><i class="rd-ribbon"></i>' : s.kind === 'notice' || s.kind === 'wood' ? '<i class="rd-nail a"></i><i class="rd-nail b"></i>' : ''}<div class="rd-sheet"><div class="rd-view">${inner}</div></div>${bound ? '<div class="rd-foot pad-skip"><button class="rd-back" aria-label="Back a page">◀</button><b></b><button class="rd-on" aria-label="On a page">▶</button></div>' : ''}</div>`;
    this.wrap = body.querySelector('.rd'); this.flow = body.querySelector('.rd-flow');
    body.querySelector('.rd-back')?.addEventListener('click', () => this.turn(-1)); body.querySelector('.rd-on')?.addEventListener('click', () => this.turn(1));
    if (bound && this.wrap) {
      let last = 0, x0 = 0; const w = this.wrap;
      w.addEventListener('wheel', (v) => { if (this.of < 2) return; v.preventDefault(); const now = performance.now(); if (now - last < 420 || Math.abs(v.deltaY) < 4) return; last = now; this.turn(v.deltaY); }, { passive: false });
      w.addEventListener('touchstart', (v) => { x0 = v.touches[0].clientX; }, { passive: true }); w.addEventListener('touchend', (v) => { const d = v.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) this.turn(-d); }, { passive: true });
      w.querySelector('.rd-view')!.addEventListener('scroll', (v) => { (v.target as HTMLElement).scrollLeft = 0; });
      this.ro?.disconnect(); this.ro = new ResizeObserver(() => this.lay()); this.ro.observe(w);
    }
    this.lay(); requestAnimationFrame(() => this.lay()); void document.fonts?.ready.then(() => this.lay());
  }
  close(): void { this.ro?.disconnect(); this.ro = null; this.flow = this.wrap = null; this.of = 1; }

  private step(): { step: number; two: boolean } { const v = this.flow!.parentElement!, cs = getComputedStyle(this.flow!); return { step: v.clientWidth + (parseFloat(cs.columnGap) || 0), two: cs.columnCount === '2' }; }
  /** How many spreads it runs to, and the one showing. */
  private lay(): void {
    const f = this.flow, w = this.wrap; if (!f || !w?.isConnected || !f.parentElement!.clientWidth) return; const foot = w.querySelector('.rd-foot'); if (!foot) { this.foot(); return; }
    const { step } = this.step(), count = () => Math.max(1, Math.ceil((f.scrollWidth + 20) / step - 0.06)), end = f.querySelector<HTMLElement>('.rd-end');
    // (the flourish at the end doesn't get a page to itself)
    if (end) end.style.display = 'none'; this.of = count(); if (end) { end.style.display = ''; if (count() > this.of) end.style.display = 'none'; } this.at = Math.min(this.at, this.of - 1); this.put(f, this.at, step);
    foot.classList.toggle('one', this.of < 2); foot.querySelector('b')!.textContent = `${this.at + 1} of ${this.of}`;
    (foot.querySelector('.rd-back') as HTMLButtonElement).disabled = !this.at; (foot.querySelector('.rd-on') as HTMLButtonElement).disabled = this.at >= this.of - 1; this.foot();
  }
  private foot(): void { const t = this.panel.querySelector('.footer'); if (t) t.innerHTML = this.h.keys(this.of > 1); }
  private put(f: HTMLElement, n: number, step: number): void { f.style.transform = n ? `translateX(${-n * step}px)` : ''; }

  /** Turn a page. True if this is what's open, and it's got pages. */
  turn(by: number): boolean {
    const f = this.flow, w = this.wrap; if (!f || !w) return false; if (this.of < 2) return true;
    const to = Math.max(0, Math.min(this.of - 1, this.at + Math.sign(by))), was = this.at; if (to === was) return true;
    this.at = to; this.h.sfx('page'); const { step, two } = this.step(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    w.querySelectorAll('.rd-leaf, .rd-still').forEach((q) => q.remove()); this.lay(); if (!two || calm) return true;
    // The leaf that's turning has the page it's leaving on one side and the page it's coming to on the other; the half of the old spread it's going to land on
    // stays till it's down
    const fwd = to > was, sheet = w.querySelector('.rd-sheet') as HTMLElement;
    const face = (n: number, right: boolean, cls: string) => { const o = document.createElement('div'); o.className = `rd-half ${right ? 'r' : 'l'} ${cls}`; const v = f.parentElement!.cloneNode(true) as HTMLElement; this.put(v.querySelector('.rd-flow') as HTMLElement, n, step); o.append(v); return o; };
    const leaf = document.createElement('div'); leaf.className = `rd-leaf ${fwd ? 'on' : 'back'}`; leaf.append(face(fwd ? was : to, true, 'front'), face(fwd ? to : was, false, 'rear'));
    const still = face(was, !fwd, 'rd-still'); sheet.append(still, leaf);
    const gone = () => { leaf.remove(); still.remove(); }; leaf.addEventListener('animationend', gone, { once: true }); setTimeout(gone, 900);
    return true;
  }
}
