import type { Appearance } from '../entities/humanoid';
import { hairChoices } from '../data/hairStyles';
import { AGES, BROWS, EYE_SHAPES, FACIAL, OPT } from '../data/lookOptions';
import { RACES, raceOf } from '../data/peoples';

// The looking glass (owner 2026-12-04: "let players change it in game with a cosmetic person like a special mirror",
// rather than selling an appearance change in the store). Someone in each big town keeps a tall glass; stand in
// front of it and change your body, face and hair, as at the creator, for nothing. Every change shows on you at
// once and is kept as you make it; "Put it back" returns you to how you came in.

export interface GlassCtx {
  /** The character's look, as worn. */
  look(): Appearance;
  /** Change part of the look: put on, shown and saved. */
  set(patch: Partial<Appearance>): void;
  sfx(name: string): void;
  /** The glass has been shut: the camera goes back. */
  closed(): void;
}

type GlassTab = 'body' | 'face' | 'hair';
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

export class LookingGlass {
  private el: HTMLElement | null = null;
  private tab: GlassTab = 'face';
  private before: Appearance | null = null;

  constructor(private ctx: GlassCtx) {}

  get isOpen(): boolean { return !!this.el; }

  /** Open the glass: who keeps it, and the words they say over your shoulder. */
  open(keeper: string, words: string): void {
    this.shut(false);
    this.before = JSON.parse(JSON.stringify(this.ctx.look())) as Appearance;
    this.tab = 'face';
    const el = document.createElement('div');
    el.className = 'lglass frame';
    el.innerHTML = `<header><h3>The looking glass</h3><small>${esc(keeper)}</small></header><p class="lg-words">${esc(words)}</p>
      <div class="lg-tabs">${(['body', 'face', 'hair'] as const).map((t) => `<button data-lt="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>
      <div class="lg-pane"></div>
      <div class="lg-actions"><button class="btn ghost lg-undo">Put it back</button><button class="btn go lg-done">Done</button></div>`;
    el.addEventListener('keydown', (e) => e.stopPropagation());
    el.querySelectorAll<HTMLElement>('[data-lt]').forEach((b) => b.addEventListener('click', () => { this.tab = b.dataset.lt as GlassTab; this.ctx.sfx('click'); this.render(); }));
    el.querySelector('.lg-undo')!.addEventListener('click', () => {
      if (this.before) { this.ctx.set(JSON.parse(JSON.stringify(this.before)) as Appearance); this.ctx.sfx('cloth'); }
      this.render();
    });
    el.querySelector('.lg-done')!.addEventListener('click', () => { this.ctx.sfx('click'); this.shut(); });
    document.body.append(el);
    this.el = el;
    this.render();
  }

  /** Close it (walking off closes it too). What you changed stays. */
  shut(tell = true): void {
    if (!this.el) return;
    this.el.remove();
    this.el = null;
    this.before = null;
    if (tell) this.ctx.closed();
  }

  private render(): void {
    const el = this.el;
    if (!el) return;
    el.querySelectorAll<HTMLElement>('[data-lt]').forEach((b) => b.classList.toggle('sel', b.dataset.lt === this.tab));
    const pane = el.querySelector<HTMLElement>('.lg-pane')!;
    const L = this.ctx.look();
    // (an elf's skin, hair and eyes come from the elves' own colours, data/peoples.ts)
    const own = raceOf(L) === 'elf' ? ({ skin: RACES.elf.skins, hair: RACES.elf.hairs, eyes: RACES.elf.eyes } as Partial<Record<keyof typeof OPT, string[]>>) : {};
    const sw = (k: keyof typeof OPT, cur: string | null | undefined) => `<div class="swatches">${(own[k] ?? OPT[k]).map((v) => `<button class="sw ${(cur ?? 'none') === v ? 'sel' : ''}" style="background:${v === 'none' ? 'repeating-linear-gradient(45deg,#333 0 4px,#555 4px 8px)' : v}" data-k="${k}" data-v="${v}" title="${v === 'none' ? 'None' : ''}"></button>`).join('')}</div>`;
    const chips = (attr: string, items: [string, unknown][], cur: unknown) => `<div class="chips">${items.map(([t, v], i) => `<button class="chip ${cur === v ? 'sel' : ''}" data-${attr}="${i}">${esc(t)}</button>`).join('')}</div>`;
    const slider = (k: 'build' | 'height', label: string, min: number, max: number, lo: string, hi: string) => `<label>${label}</label><div class="slide"><small>${lo}</small><input type="range" min="${min}" max="${max}" step="0.01" value="${L[k] ?? 1}" data-s="${k}"><small>${hi}</small></div>`;
    if (this.tab === 'body') {
      pane.innerHTML = `<label>MALE OR FEMALE</label>${chips('frame', [['Male', 'm'], ['Female', 'f']], L.frame ?? 'm')}
        <label>SKIN</label>${sw('skin', L.skin)}
        ${slider('build', 'BUILD', 0.86, 1.16, 'Slight', 'Broad')}${slider('height', 'HEIGHT', 0.9, 1.08, 'Short', 'Tall')}
        <label>AGE</label>${chips('age', AGES, L.age)}`;
    } else if (this.tab === 'face') {
      pane.innerHTML = `<label>EYES</label>${sw('eyes', L.eyes)}${raceOf(L) === 'elf' ? `<label>SHIP-MARKS</label><div class="swatches">${['none', ...RACES.elf.marks!].map((v) => `<button class="sw ${(L.marks ?? 'none') === v ? 'sel' : ''}" style="background:${v === 'none' ? 'repeating-linear-gradient(45deg,#333 0 4px,#555 4px 8px)' : v}" data-k="marks" data-v="${v}"></button>`).join('')}</div>` : ''}
        <label>EYE SHAPE</label>${chips('eyesh', EYE_SHAPES.map((t, i) => [t, i]), L.eyeShape ?? 0)}
        <label>BROWS</label>${chips('brows', BROWS.map((t, i) => [t, i]), L.brows ?? 0)}
        <label>LIPS</label>${sw('lips', L.lips)}
        <label>DETAILS</label><div class="chips">${(['lashes', 'kohl', 'freckles', 'scar'] as const).map((k) => `<button class="chip ${L[k] ? 'sel' : ''}" data-t="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div>
        <label>FACE PAINT</label>${sw('paint', L.paint)}
        <label>EARRING</label>${sw('earring', L.earring)}
        <label>CHOKER</label>${sw('choker', L.choker)}`;
    } else {
      pane.innerHTML = `<label>STYLE</label>${chips('hs', hairChoices(L.race), L.hairStyle)}<label>COLOUR</label>${sw('hair', L.hair)}${L.hairStyle === 13 ? `<label>ROOTS</label>${sw('hairRoots', L.hairRoots ?? '#7fe05a')}` : ''}
        <label>FACIAL HAIR</label>${chips('facial', FACIAL.map((t, i) => [t, i]), L.facial ?? (L.beard ? 1 : 0))}
        ${L.hat && L.hat !== 'none' ? '<p class="lg-note">Your hat is on. Take it off under Outfits in your pack to see all of your hair.</p>' : ''}`;
    }
    const change = (patch: Partial<Appearance>) => { this.ctx.set(patch); this.ctx.sfx('cloth'); this.render(); };
    pane.querySelectorAll<HTMLElement>('.sw').forEach((b) => b.addEventListener('click', () => change({ [b.dataset.k!]: b.dataset.v === 'none' ? null : b.dataset.v! } as Partial<Appearance>)));
    pane.querySelectorAll<HTMLElement>('[data-age]').forEach((b) => b.addEventListener('click', () => change({ age: AGES[Number(b.dataset.age)][1] })));
    pane.querySelectorAll<HTMLElement>('[data-hs]').forEach((b) => b.addEventListener('click', () => change({ hairStyle: Number(b.dataset.hs) })));
    pane.querySelectorAll<HTMLElement>('[data-eyesh]').forEach((b) => b.addEventListener('click', () => change({ eyeShape: Number(b.dataset.eyesh) })));
    pane.querySelectorAll<HTMLElement>('[data-brows]').forEach((b) => b.addEventListener('click', () => change({ brows: Number(b.dataset.brows) })));
    pane.querySelectorAll<HTMLElement>('[data-facial]').forEach((b) => b.addEventListener('click', () => { const f = Number(b.dataset.facial); change({ facial: f, beard: f > 0 }); }));
    pane.querySelectorAll<HTMLElement>('[data-t]').forEach((b) => b.addEventListener('click', () => { const k = b.dataset.t as 'lashes' | 'kohl' | 'freckles' | 'scar'; change({ [k]: !L[k] }); }));
    pane.querySelectorAll<HTMLElement>('[data-frame]').forEach((b) => b.addEventListener('click', () => {
      const f = Number(b.dataset.frame) === 1 ? 'f' : 'm';
      if (f === (L.frame ?? 'm')) return;
      // A switch brings the usual look with it, as at the creator; all of it can be changed after
      const hs = L.hairStyle ?? 0;
      change(f === 'f'
        ? { frame: f, facial: 0, beard: false, lashes: true, hairStyle: [0, 2, 3, 9, 10].includes(hs) ? 1 : hs }
        : { frame: f, lashes: false, hairStyle: [1, 4, 5, 6, 7, 11].includes(hs) ? 0 : hs });
    }));
    pane.querySelectorAll<HTMLInputElement>('[data-s]').forEach((s) => s.addEventListener('input', () => this.ctx.set({ [s.dataset.s as 'build' | 'height']: Number(s.value) })));
  }
}
