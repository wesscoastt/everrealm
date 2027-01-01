import type { Appearance } from '../entities/humanoid';
import { CALLINGS, callingById, type CallingId } from '../data/classes';
import { CALLING_SHOW } from '../data/callingShow';
import { CAPE_DESIGNS, type CapeDesign } from '../data/capes';
import { COSTUMES } from '../data/costumes';
import { COMMON_STYLES, hairChoices } from '../data/hairStyles';
import { AGES, BROWS, DYEABLE, EYE_SHAPES, FACIAL, LEGS, OPT, SHOES, TOPS } from '../data/lookOptions';
import { ORIGINS, originById } from '../data/origins';
import { RACES, raceOf, raceOpen, suitRace, type Race } from '../data/peoples';
import { PETS } from '../data/pets';
import type { CharSummary, FrontCtx } from './Frontend';
import { abilityIcon } from './icons';
import { figureIcon, type FigurePart } from './icons3d';
import './creator.css';

// Making a character (owner 2026-12-31: "overhaul the character creation screen too"). A trail of steps along the top,
// one thing to decide at each: where you're from, how you fight, then the look a part at a time, and the name last. The
// figure stands in the open middle all the while. Everything with a shape is chosen from a picture of it on your own
// figure, and each calling is shown on you too: in armour you could earn, going through its moves (data/callingShow.ts).

export const HATS: [string, Appearance['hat']][] = [['None', 'none'], ['Hood', 'hood'], ['Cap', 'cap'], ['Kerchief', 'kerchief'], ['Wide hat', 'wide'], ['Straw hat', 'straw'], ['Beret', 'beret'], ['Circlet', 'circlet'], ['Mail coif', 'coif'], ['Headband', 'band'], ['Top hat', 'tophat'], ['Mourning veil', 'veil']];
/** Festival hats: in the list only for a character that has unlocked them. */
export const FEST_HATS: [string, Appearance['hat']][] = [["Fool's cap", 'fool'], ['Paper crown', 'papercrown'], ['The Quarrel cap', 'quarrel'], ['Garland', 'garland'], ['Antlers', 'antlers'], ['Harvest crown', 'sheaf'], ['Turnip lantern', 'turnip'], ['Pumpkin head', 'pumpkin'], ['Goose Fair hat', 'feathered'], ['Bobble hat', 'bobble'], ['Corsair’s tricorn', 'tricorn'], ['Regatta helm', 'horned']];
/**
 * Looks to start from: the clothes, hair and finish of a kind of person, put over the body, skin and eyes
 * you already have (pick one, then change anything). A beard only goes on a broad frame.
 */
const PRESETS: { name: string; look: Partial<Appearance> }[] = [
  { name: 'Mourner', look: { top: 7, tunic: '#0c0a0e', shirt: '#4a0e14', trim: '#d8d0c0', legs: 0, trousers: '#0c0a0e', shoes: 1, boots: '#0c0a0e', cape: '#0c0a0e', collar: '#2e1428', choker: '#0c0a0e', gloves: '#0c0a0e', belt: '#0c0a0e', hat: 'veil', hatColor: '#0c0a0e', hair: '#0e0c0c', hairStyle: 1, lips: '#4a0e1e', kohl: true, earring: '#c8ccd2', paint: null, facial: 0 } },
  { name: 'Raven', look: { top: 6, tunic: '#0c0a0e', shirt: '#2a2e34', trim: '#7a0e18', legs: 0, trousers: '#0c0a0e', shoes: 1, boots: '#0c0a0e', cape: '#4a0e14', collar: '#4a0e14', choker: null, gloves: '#0c0a0e', belt: '#4a0e14', hat: 'none', hair: '#0e0c0c', hairStyle: 10, lips: '#1a1014', kohl: true, earring: '#c8ccd2', paint: null } },
  { name: 'Night watch', look: { top: 4, tunic: '#141a2e', shirt: '#2a2e34', trim: '#6a6a72', legs: 0, trousers: '#1e1a18', shoes: 0, boots: '#1e1a18', cape: '#0c0a0e', collar: null, choker: null, gloves: '#2a1e14', belt: '#1e1a18', hat: 'hood', hatColor: '#141a2e', lips: null, kohl: false, paint: null } },
  { name: 'Hedge witch', look: { top: 2, tunic: '#2e1428', shirt: '#3f6a3a', trim: '#8a6a2a', legs: 0, trousers: '#2e3a2a', shoes: 2, boots: '#2a1e14', cape: '#2f5a3a', collar: null, choker: '#2e1428', gloves: null, belt: '#5a4030', hat: 'wide', hatColor: '#1e1a18', hairStyle: 12, lips: '#7a1a2a', kohl: true, earring: '#b87333', paint: null } },
  { name: 'Courtier', look: { top: 1, tunic: '#5a1a2a', shirt: '#e8dcc0', trim: '#e0bd64', legs: 1, trousers: '#1e1a18', hose: '#e8dcc0', shoes: 2, boots: '#1e1a18', cape: '#5a2f6a', collar: '#e8dcc0', choker: '#d8b04a', gloves: '#c8b890', belt: '#c8a050', hat: 'beret', hatColor: '#5a2f6a', lips: '#a83a3a', kohl: false, earring: '#d8b04a', paint: null } },
  { name: 'Scholar', look: { top: 2, tunic: '#1e2a4a', shirt: '#c8c0a8', trim: '#e0bd64', legs: 0, trousers: '#2a2a34', shoes: 2, boots: '#3a2a1c', cape: null, collar: '#1e2a4a', choker: null, gloves: null, belt: '#3b2618', hat: 'cap', hatColor: '#1e2a4a', lips: null, kohl: false, paint: null } },
  { name: 'Harbour hand', look: { top: 3, tunic: '#2e3a5a', shirt: '#e8dcc0', trim: '#a8382c', legs: 3, trousers: '#c8c0a8', shoes: 0, boots: '#2a1e14', cape: null, collar: null, choker: null, gloves: null, belt: '#5a4030', hat: 'kerchief', hatColor: '#a8382c', lips: null, kohl: false, earring: '#d8b04a', paint: null } },
  { name: 'Shepherd', look: { top: 0, tunic: '#7a5a3a', shirt: '#c8c0a8', trim: '#3f6a3a', legs: 0, trousers: '#4a4034', shoes: 0, boots: '#3a2a1c', cape: '#2f5a3a', collar: null, choker: null, gloves: '#7a5a3a', belt: '#3b2618', hat: 'straw', lips: null, kohl: false, paint: null } },
  { name: 'Wanderer', look: { top: 7, tunic: '#5a5048', shirt: '#8a4a3a', trim: '#c8b890', legs: 0, trousers: '#3a3430', shoes: 1, boots: '#2a1e14', cape: '#2a2420', collar: null, choker: null, gloves: '#2a1e14', belt: '#3b2618', hat: 'wide', hatColor: '#3a3a32', lips: null, kohl: false, paint: null } },
  { name: 'Fen poacher', look: { top: 6, tunic: '#2e3a2a', shirt: '#4a5a3a', trim: '#7a8a4a', legs: 0, trousers: '#2e3a2a', shoes: 1, boots: '#2a1e14', cape: '#4a5a3a', collar: null, choker: null, gloves: '#4a3020', belt: '#5a4030', hat: 'hood', hatColor: '#4a5a3a', lips: null, kohl: false, paint: '#3f6a3a' } },
];
const PADS: [string, string | null][] = [['None', null], ['Iron', '#8c939d'], ['Leather', '#6a4a2a']];
const NAMES = ['Rowan', 'Merrin', 'Corwen', 'Ysolde', 'Hallam', 'Briony', 'Teague', 'Linden', 'Osgar', 'Wilmot', 'Sabeth', 'Edric', 'Nettle', 'Clement', 'Avice', 'Hesper', 'Tamar', 'Gethin', 'Orla', 'Piran'];

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[c]!));
const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
const orNone = (c: string) => (c === 'none' ? null : c);

/** Name rules: 2 to 16 characters, letters with single spaces, apostrophes or hyphens between them. */
export function nameProblem(raw: string, taken: string[]): string | null {
  const n = raw.trim();
  if (n.length < 2) return 'At least two letters.';
  if (n.length > 16) return 'Sixteen characters at most.';
  if (!/^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/.test(n)) return 'Letters only, with single spaces, hyphens or apostrophes between them.';
  if (taken.some((t) => t.toLowerCase() === n.toLowerCase())) return 'A character in this browser already has that name.';
  return null;
}

function defaultLook(): Appearance {
  return { skin: '#e0b090', hair: '#5a3a22', hairStyle: 0, eyes: '#3a5a7a', tunic: '#3a5a8a', trim: '#e0bd64', trousers: '#4a3a2c', boots: '#3a2a1c', cape: '#7a2a24', beard: false, lashes: false, build: 1, height: 1, age: 0.35, hat: 'none', hatColor: '#4a5a3a', shoulderPads: null };
}

type Step = 'home' | 'calling' | 'body' | 'face' | 'hair' | 'clothes' | 'name';
const STEP: Record<Step, { tab: string; title: string; say: string }> = {
  home: { tab: 'Home', title: 'Where you’re from', say: 'Everyone in the Charter Counties comes from somewhere. It gives you a small start, and people will ask.' },
  calling: { tab: 'Calling', title: 'How you fight', say: 'None is stronger than another, and it’s for life. From level 25 a master of another calling will teach you a little of theirs.' },
  body: { tab: 'Body', title: 'Your build', say: 'It changes nothing about how you fight, so suit yourself.' },
  face: { tab: 'Face', title: 'Your face', say: 'You’ll see it at every campfire. So will everybody else.' },
  hair: { tab: 'Hair', title: 'Your hair', say: 'A looking glass in any town will change it later.' },
  clothes: { tab: 'Clothes', title: 'What you’ve got on', say: 'Armour goes over it. This is what you’ll wear to the inn.' },
  name: { tab: 'Name', title: 'Who you are', say: 'Have one last look, and give the clerk a name for the book.' },
};

/** A random part of a look: only the part you're working on. */
function chance(step: Step, L: Appearance): Partial<Appearance> {
  const f = L.frame === 'f', elf = raceOf(L) === 'elf' ? RACES.elf : null;
  const body = (): Partial<Appearance> => ({ skin: pick(elf?.skins ?? OPT.skin), build: Math.round((0.88 + Math.random() * 0.26) * 100) / 100, height: Math.round((0.92 + Math.random() * 0.14) * 100) / 100, age: pick(AGES)[1] });
  const face = (): Partial<Appearance> => ({
    eyes: pick(elf?.eyes ?? OPT.eyes), eyeShape: Math.floor(Math.random() * EYE_SHAPES.length), brows: Math.floor(Math.random() * BROWS.length), lips: Math.random() < (f ? 0.5 : 0.08) ? pick(OPT.lips.slice(1)) : null,
    lashes: Math.random() < (f ? 0.8 : 0.2), kohl: Math.random() < 0.15, freckles: Math.random() < 0.2, scar: Math.random() < 0.1,
    paint: Math.random() < 0.08 ? pick(OPT.paint.slice(1)) : null, earring: Math.random() < 0.25 ? pick(OPT.earring.slice(1)) : null, choker: Math.random() < 0.1 ? pick(OPT.choker.slice(1)) : null,
  });
  const hair = (): Partial<Appearance> => { const facial = !f && Math.random() < 0.45 ? 1 + Math.floor(Math.random() * 8) : 0; return { hair: pick(elf?.hairs ?? OPT.hair), hairStyle: elf ? pick(hairChoices(L.race))[1] : Math.floor(Math.random() * COMMON_STYLES), facial, beard: facial > 0 }; };
  const clothes = (): Partial<Appearance> => ({
    top: Math.floor(Math.random() * TOPS.length), tunic: pick(OPT.tunic), shirt: pick(OPT.shirt), trim: pick(OPT.trim), legs: Math.floor(Math.random() * LEGS.length), trousers: pick(OPT.trousers), hose: pick(OPT.hose),
    shoes: Math.floor(Math.random() * SHOES.length), boots: pick(OPT.boots), gloves: Math.random() < 0.3 ? pick(OPT.gloves.slice(1)) : null, belt: pick(OPT.belt), cape: orNone(pick(OPT.cape)), collar: Math.random() < 0.15 ? pick(OPT.collar.slice(1)) : null,
    hat: Math.random() < 0.35 ? pick(HATS)[1] : 'none', hatColor: pick(OPT.hatColor), shoulderPads: Math.random() < 0.2 ? pick(PADS)[1] : null,
  });
  return step === 'body' ? body() : step === 'face' ? face() : step === 'hair' ? hair() : step === 'clothes' ? clothes() : { ...body(), ...face(), ...hair(), ...clothes() };
}

export class Creator {
  private look: Appearance;
  private origin = ORIGINS[0].id;
  private calling: CallingId = 'warden';
  private step: Step;
  private readonly steps: Step[];
  private view: 'body' | 'face' = 'body';
  private name = '';
  /** On the calling's step: in its armour, or as you'd set out. */
  private armed = true;
  /** Looks to go back to. */
  private past: Appearance[] = [];
  /** Pictures still to take, one a frame, so the panel's up at once. */
  private due: { el: HTMLImageElement; look: Appearance; part: FigurePart }[] = [];
  private taking = 0;

  constructor(private root: HTMLElement, private ctx: FrontCtx, private edit: CharSummary | null, private leave: () => void) {
    this.look = edit ? { ...edit.look } : defaultLook();
    this.steps = edit ? ['body', 'face', 'hair', 'clothes'] : ['home', 'calling', 'body', 'face', 'hair', 'clothes', 'name'];
    this.step = this.steps[0];
    this.ctx.preview(this.look);
    this.root.innerHTML = `<div class="fe cr">
      <nav class="cr-trail"${edit ? ' data-edit' : ''}>${this.steps.map((s, i) => `<button data-step="${s}"><i>${i + 1}</i><span>${STEP[s].tab}</span></button>`).join('')}</nav>
      <aside class="cr-left frame"><header><h3></h3></header><p class="cr-say"></p><div class="pane"></div></aside>
      <div class="fe-drag cr-drag" title="Drag to turn"></div>
      <aside class="cr-right"></aside>
      <div class="cr-move"></div>
      <div class="cr-tools">
        <button data-turn="-1" title="Turn left" aria-label="Turn left">‹</button><button data-v="body">Whole</button><button data-v="face">Face</button><button data-turn="1" title="Turn right" aria-label="Turn right">›</button>
        <button class="rand" title="Let chance decide this step">Surprise me</button><button class="undo" title="Put back what you had">Undo</button>
      </div>
      <div class="cr-foot"><button class="btn ghost back"></button><button class="btn big go"></button></div>
    </div>`;
    const r = this.root;
    r.querySelectorAll<HTMLElement>('[data-step]').forEach((b) => b.addEventListener('click', () => this.go(b.dataset.step as Step)));
    r.querySelectorAll<HTMLElement>('[data-turn]').forEach((b) => b.addEventListener('click', () => { this.ctx.sfx('click'); this.ctx.spin(Number(b.dataset.turn) * Math.PI / 4); }));
    r.querySelectorAll<HTMLElement>('.cr-tools [data-v]').forEach((b) => b.addEventListener('click', () => { this.ctx.sfx('click'); this.see(b.dataset.v as 'body' | 'face'); }));
    r.querySelector('.rand')!.addEventListener('click', () => this.change(() => {
      const all = this.step === 'home' || this.step === 'name' || this.step === 'calling';
      if (all && !this.edit) { this.look.frame = Math.random() < 0.5 ? 'f' : 'm'; }
      Object.assign(this.look, chance(this.step, this.look));
    }));
    r.querySelector('.undo')!.addEventListener('click', () => { const p = this.past.pop(); if (!p) return; this.ctx.sfx('click'); this.look = p; this.show(); this.pane(); });
    r.querySelector('.back')!.addEventListener('click', () => {
      this.ctx.sfx('click');
      const i = this.steps.indexOf(this.step);
      if (this.edit || i === 0) { this.stop(); this.leave(); } else this.go(this.steps[i - 1], true);
    });
    r.querySelector('.go')!.addEventListener('click', () => this.next());
    // Drag the open middle of the screen to turn the figure, the wheel to come closer
    const drag = r.querySelector<HTMLElement>('.fe-drag')!;
    let lastX: number | null = null;
    drag.addEventListener('pointerdown', (e) => { lastX = e.clientX; drag.setPointerCapture(e.pointerId); });
    drag.addEventListener('pointermove', (e) => { if (lastX === null) return; this.ctx.spin((e.clientX - lastX) * 0.012); lastX = e.clientX; });
    drag.addEventListener('pointerup', () => { lastX = null; });
    drag.addEventListener('wheel', (e) => { e.preventDefault(); this.see(e.deltaY < 0 ? 'face' : 'body'); }, { passive: false });
    this.go(this.step, true);
  }

  /** Esc: back a step, or out. */
  escape(): void { this.root.querySelector<HTMLElement>('.back')?.click(); }

  private stop(): void { this.due = []; cancelAnimationFrame(this.taking); this.taking = 0; this.ctx.show(null, false); this.ctx.preview(null); }

  private go(s: Step, quiet = false): void {
    if (!quiet) this.ctx.sfx('click');
    this.step = s;
    const i = this.steps.indexOf(s), last = i === this.steps.length - 1;
    this.root.querySelectorAll<HTMLElement>('[data-step]').forEach((b, k) => { b.classList.toggle('sel', k === i); b.classList.toggle('done', k < i); });
    this.root.querySelector('.cr-left h3')!.textContent = this.edit ? `${this.edit.name}: ${STEP[s].tab.toLowerCase()}` : STEP[s].title;
    this.root.querySelector('.cr-say')!.textContent = STEP[s].say;
    this.root.querySelector('.back')!.textContent = this.edit || i === 0 ? 'Leave' : 'Back';
    this.root.querySelector('.go')!.textContent = this.edit ? 'Save look' : last ? 'Take the Post to Hollin Ford' : `Next: ${STEP[this.steps[i + 1]].tab.toLowerCase()}`;
    this.root.querySelector<HTMLElement>('.cr')!.dataset.on = s;
    // (a face and hair are judged close up)
    this.see(s === 'face' || s === 'hair' ? 'face' : 'body');
    this.show();
    this.pane();
    this.root.querySelector('.cr-left .pane')!.scrollTop = 0;
  }

  private next(): void {
    const i = this.steps.indexOf(this.step);
    if (this.edit) { this.ctx.sfx('click'); this.stop(); this.ctx.restyle(this.edit.id, { ...this.look }); return; }
    if (i < this.steps.length - 1) { this.go(this.steps[i + 1]); return; }
    const nm = this.root.querySelector<HTMLInputElement>('.nm'), problem = nameProblem(this.name, this.ctx.characters().map((c) => c.name));
    if (problem) { this.root.querySelector('.cr-left .err')!.textContent = problem; nm?.classList.add('bad'); nm?.focus(); return; }
    this.ctx.sfx('click');
    this.stop();
    this.ctx.create(this.name.trim(), { ...this.look }, this.origin, this.calling);
  }

  private see(v: 'body' | 'face'): void {
    this.view = v; this.ctx.creatorView(v);
    this.root.querySelectorAll<HTMLElement>('.cr-tools [data-v]').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
  }

  /** The figure as it should stand now: your look, or (choosing a calling) you as one of them. */
  private show(): void {
    if (this.step === 'calling' || this.step === 'name') this.ctx.show(this.calling, this.step === 'calling' && this.armed); else this.ctx.show(null, false);
    this.ctx.preview(this.look);
  }

  /** Change the look: kept to go back to, shown, and the panel drawn again where it was scrolled to. */
  private change(f: () => void): void {
    this.past.push({ ...this.look }); if (this.past.length > 40) this.past.shift();
    f();
    this.ctx.sfx('click'); this.show(); this.pane();
  }

  // ------------------------------------------------------------------ Pictures
  /** A picture of the figure with this changed about it, taken when there's a moment. */
  private take(): void {
    if (this.taking) return;
    const one = () => {
      const d = this.due.shift();
      if (!d) { this.taking = 0; return; }
      if (d.el.isConnected) { const url = figureIcon(d.look, d.part); if (url) d.el.src = url; d.el.classList.add('in'); }
      this.taking = requestAnimationFrame(one);
    };
    this.taking = requestAnimationFrame(one);
  }

  // ------------------------------------------------------------------ The panel
  private pane(): void {
    const pane = this.root.querySelector<HTMLElement>('.cr-left .pane')!, right = this.root.querySelector<HTMLElement>('.cr-right')!, L = this.look, up = pane.scrollTop;
    this.due = [];
    this.root.querySelector<HTMLButtonElement>('.undo')!.disabled = !this.past.length;
    const pics: { look: Appearance; part: FigurePart }[] = [];
    // Pictures to choose from: each is you with that one thing different
    const tiles = (key: string, items: [string, unknown][], cur: unknown, part: FigurePart, on: (v: unknown) => Partial<Appearance>, cls = '') => `<div class="cr-tiles ${cls}">${items.map(([t, v], i) => {
      pics.push({ look: { ...L, costume: null, ...on(v) }, part });
      return `<button class="cr-tile${cur === v ? ' sel' : ''}" data-pick="${key}" data-i="${i}"><img alt="" data-pic="${pics.length - 1}"><span>${esc(t)}</span></button>`;
    }).join('')}</div>`;
    const picks: Record<string, (i: number) => void> = {};
    const chips = (key: string, items: [string, unknown][], cur: unknown, set: (v: unknown) => void) => { picks[key] = (i) => set(items[i][1]); return `<div class="chips">${items.map(([t, v], i) => `<button class="chip ${cur === v ? 'sel' : ''}" data-pick="${key}" data-i="${i}">${esc(t)}</button>`).join('')}</div>`; };
    const elf = raceOf(L) === 'elf' ? ({ skin: RACES.elf.skins, hair: RACES.elf.hairs, eyes: RACES.elf.eyes } as Partial<Record<keyof typeof OPT, string[]>>) : {};
    const colours = (k: keyof typeof OPT) => elf[k] ?? (DYEABLE.has(k) && this.edit?.dyes?.length ? [...OPT[k], ...this.edit.dyes.filter((d) => !OPT[k].includes(d))] : OPT[k]);
    const sw = (k: keyof typeof OPT, cur: string | null | undefined) => `<div class="swatches">${colours(k).map((v) => `<button class="sw${(cur ?? 'none') === v ? ' sel' : ''}${v === 'none' ? ' none' : ''}"${v === 'none' ? '' : ` style="background:${v}"`} data-k="${k}" data-c="${v}" aria-label="${v === 'none' ? 'None' : v}" title="${v === 'none' ? 'None' : ''}"></button>`).join('')}</div>`;
    const sect = (t: string, inner: string) => `<section><h4>${t}</h4>${inner}</section>`;
    const num = (key: 'facial' | 'brows' | 'eyeShape' | 'top' | 'legs' | 'shoes') => (v: unknown) => ({ [key]: v } as Partial<Appearance>);
    const slider = (k: 'build' | 'height', label: string, min: number, max: number, lo: string, hi: string) => sect(label, `<div class="slide"><small>${lo}</small><input type="range" min="${min}" max="${max}" step="0.01" value="${L[k] ?? 1}" data-s="${k}" aria-label="${label}"><small>${hi}</small></div>`);
    right.className = 'cr-right'; right.innerHTML = '';
    if (this.step === 'home') {
      const races = (['human', 'elf'] as Race[]).filter((r) => raceOpen(r));
      pane.innerHTML = `${races.length > 1 ? sect('Your people', `<div class="chips">${races.map((r) => `<button class="chip ${raceOf(L) === r ? 'sel' : ''}" data-race="${r}">${RACES[r].name}</button>`).join('')}</div><p class="cr-note">${esc(RACES[raceOf(L)].blurb)}</p>`) : ''}
        ${sect('Man or woman', this.frames(L))}
        ${sect('Home', ORIGINS.map((o) => `<button class="cr-origin${o.id === this.origin ? ' sel' : ''}" data-o="${o.id}"><b>${esc(o.place)}</b><small>${esc(o.title)}, ${esc(o.region)}</small><span>${esc(o.blurb)}</span><em>${esc(o.startText)}</em></button>`).join(''))}`;
    } else if (this.step === 'calling') {
      pane.innerHTML = `<div class="cr-callings">${CALLINGS.map((c) => {
        pics.push({ look: this.ctx.dressed(L, c.id), part: 'bust' });
        return `<button class="cr-calling${c.id === this.calling ? ' sel' : ''}" data-calling="${c.id}" style="--cc:${c.mechanic.color}"><img alt="" data-pic="${pics.length - 1}"><b>${esc(c.name)}</b><small>${esc(c.role)}</small></button>`;
      }).join('')}</div><div class="chips cr-armed"><button class="chip ${this.armed ? 'sel' : ''}" data-armed="1">In armour you can earn</button><button class="chip ${this.armed ? '' : 'sel'}" data-armed="">As you’d set out</button></div>`;
      // (a phone has no room for a card at the side: it goes under the eight of them)
      if (innerWidth <= 860) pane.insertAdjacentHTML('beforeend', this.callingCard());
      else { right.innerHTML = this.callingCard(); right.classList.add('frame'); }
    } else if (this.step === 'body') {
      pane.innerHTML = `${this.edit ? sect('Man or woman', this.frames(L)) : ''}${sect('Skin', sw('skin', L.skin))}${slider('build', 'Build', 0.86, 1.16, 'Slight', 'Broad')}${slider('height', 'Height', 0.9, 1.08, 'Short', 'Tall')}${sect('Years', tiles('age', AGES, L.age, 'face', (v) => ({ age: v as number }), 'four'))}`;
      picks.age = (i) => { L.age = AGES[i][1]; };
    } else if (this.step === 'face') {
      const marks = raceOf(L) === 'elf' ? sect('Ship’s marks', `<div class="swatches">${['none', ...RACES.elf.marks!].map((v) => `<button class="sw${(L.marks ?? 'none') === v ? ' sel' : ''}${v === 'none' ? ' none' : ''}"${v === 'none' ? '' : ` style="background:${v}"`} data-mk="${v}" aria-label="${v}"></button>`).join('')}</div>`) : '';
      pane.innerHTML = `${sect('Eyes', tiles('eyeShape', EYE_SHAPES.map((t, i) => [t, i]), L.eyeShape ?? 0, 'face', num('eyeShape'), 'four') + sw('eyes', L.eyes))}${sect('Brows', tiles('brows', BROWS.map((t, i) => [t, i]), L.brows ?? 0, 'face', num('brows'), 'four'))}${marks}
        ${sect('Marks of a life', `<div class="chips">${([['lashes', 'Long lashes'], ['kohl', 'Kohl'], ['freckles', 'Freckles'], ['scar', 'A scar']] as const).map(([k, t]) => `<button class="chip ${L[k] ? 'sel' : ''}" data-t="${k}">${t}</button>`).join('')}</div>`)}
        ${sect('Lips', sw('lips', L.lips))}${sect('Face paint', sw('paint', L.paint))}${sect('Earring', sw('earring', L.earring))}${sect('Choker', sw('choker', L.choker))}`;
      picks.eyeShape = (i) => { L.eyeShape = i; }; picks.brows = (i) => { L.brows = i; };
    } else if (this.step === 'hair') {
      const styles = hairChoices(L.race);
      pane.innerHTML = `${sect('Colour', sw('hair', L.hair))}${L.hairStyle === 13 ? sect('Roots', sw('hairRoots', L.hairRoots ?? '#7fe05a')) : ''}${sect('Style', tiles('hs', styles, L.hairStyle, 'head', (v) => ({ hairStyle: v as number, hat: 'none' }), 'four'))}
        ${L.frame === 'f' ? '' : sect('Beard', tiles('facial', FACIAL.map((t, i) => [t, i]), L.facial ?? (L.beard ? 1 : 0), 'face', (v) => ({ facial: v as number, beard: (v as number) > 0, hat: 'none' }), 'four'))}`;
      picks.hs = (i) => { L.hairStyle = styles[i][1]; }; picks.facial = (i) => { L.facial = i; L.beard = i > 0; };
    } else if (this.step === 'clothes') {
      const own = this.edit;
      const hats = [...HATS, ...FEST_HATS.filter(([, id]) => own?.hats?.includes(id as string))];
      const costumes: [string, string | null][] = [['None', null], ...Object.values(COSTUMES).filter((c) => own?.costumes?.includes(c.id) && (!c.frame || c.frame === (L.frame ?? 'm'))).map((c): [string, string] => [c.name, c.id])];
      const pets: [string, string | null][] = [['None', null], ...Object.values(PETS).filter((c) => own?.pets?.includes(c.id)).map((c): [string, string] => [c.name, c.id])];
      const capes: [string, string | null][] = [['Plain', null], ...(Object.keys(CAPE_DESIGNS) as CapeDesign[]).filter((id) => own?.capes?.includes(id)).map((id): [string, string] => [CAPE_DESIGNS[id].name.replace(/ cloak$/, ''), id])];
      const plainHat = L.hat && !['none', 'straw', 'turnip', 'pumpkin'].includes(L.hat);
      pane.innerHTML = `${sect('Start from an outfit', tiles('pre', PRESETS.map((p, i) => [p.name, i]), -1, 'whole', (v) => this.preset(v as number), 'tall'))}
        ${sect('Top', tiles('top', TOPS.map((t, i) => [t, i]), L.top ?? 0, 'body', (v) => ({ top: v as number, cape: null }), 'four') + `<div class="cr-cols"><div><small>Cloth</small>${sw('tunic', L.tunic)}</div><div><small>Shirt and sleeves</small>${sw('shirt', L.shirt ?? null)}</div><div><small>Trim</small>${sw('trim', L.trim)}</div></div>`)}
        ${sect('Legs', tiles('legs', LEGS.map((t, i) => [t, i]), L.legs ?? 0, 'legs', (v) => ({ legs: v as number, cape: null }), 'four') + sw('trousers', L.trousers) + (L.legs === 1 || L.legs === 2 ? `<small>Hose</small>${sw('hose', L.hose ?? null)}` : ''))}
        ${sect('Feet', chips('shoes', SHOES.map((t, i) => [t, i]), L.shoes ?? 0, (v) => { L.shoes = v as number; }) + sw('boots', L.boots))}
        ${sect('Hat', tiles('hat', hats, L.hat ?? 'none', 'head', (v) => ({ hat: v as Appearance['hat'] }), 'four') + (plainHat ? sw('hatColor', L.hatColor) : ''))}
        ${sect('Cloak', sw('cape', L.cape) + (L.cape && capes.length > 1 ? chips('cdes', capes, L.capeDesign ?? null, (v) => { L.capeDesign = v as string | null; }) : ''))}
        ${sect('Shoulders', chips('pad', PADS, L.shoulderPads ?? null, (v) => { L.shoulderPads = v as string | null; }))}
        ${sect('Belt', sw('belt', L.belt ?? '#3b2618'))}${sect('Gloves', sw('gloves', L.gloves))}${sect('High collar', sw('collar', L.collar))}
        ${pets.length > 1 ? sect('Pet', chips('pet', pets, L.pet ?? null, (v) => { L.pet = v as string | null; })) : ''}${costumes.length > 1 ? sect('Costume', chips('cos', costumes, L.costume ?? null, (v) => { L.costume = v as string | null; }) + '<p class="cr-note">Over your clothes and armour. For looks only.</p>') : ''}`;
      picks.pre = (i) => { Object.assign(L, this.preset(i)); if (raceOf(L) !== 'human') suitRace(L, raceOf(L)); };
      picks.top = (i) => { L.top = i; }; picks.legs = (i) => { L.legs = i; }; picks.hat = (i) => { L.hat = hats[i][1]; };
    } else {
      const o = originById(this.origin), c = callingById(this.calling)!;
      pane.innerHTML = `${sect('Name', `<div class="nrow"><input type="text" class="nm" maxlength="16" autocomplete="off" spellcheck="false" placeholder="Your name" value="${esc(this.name)}" aria-label="Your name"><button class="btn ghost sm dice">Suggest</button></div><div class="err"></div>`)}
        ${sect('In the clerk’s book', `<div class="cr-book" style="--cc:${c.mechanic.color}"><p><b>${esc(o.title)}</b>of ${esc(o.place)}, ${esc(o.region)}<button data-step="home">Change</button></p><p><b>${esc(c.name)}</b>${esc(c.role)}<button data-step="calling">Change</button></p><p><b>${esc(o.startText)}</b>to start you off</p></div>`)}
        <p class="cr-note">The Charter Post leaves for Hollin Ford at harvest. The name’s for keeps, unless you buy a new one, and your calling’s for good. Everything else about you can change.</p>`;
      const nm = pane.querySelector<HTMLInputElement>('.nm')!, err = pane.querySelector<HTMLElement>('.err')!;
      const ok = () => { err.textContent = ''; nm.classList.remove('bad'); };
      nm.addEventListener('input', () => { this.name = nm.value; ok(); });
      nm.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') this.next(); if (e.key === 'Escape') nm.blur(); });
      pane.querySelector('.dice')!.addEventListener('click', () => {
        this.ctx.sfx('click');
        const taken = this.ctx.characters().map((x) => x.name.toLowerCase()), free = NAMES.filter((n) => !taken.includes(n.toLowerCase()) && n !== this.name);
        nm.value = this.name = pick(free.length ? free : NAMES); ok();
      });
      pane.querySelectorAll<HTMLElement>('[data-step]').forEach((b) => b.addEventListener('click', () => this.go(b.dataset.step as Step)));
    }
    pane.scrollTop = up;
    this.root.querySelectorAll<HTMLImageElement>('.cr [data-pic]').forEach((el) => this.due.push({ el, ...pics[Number(el.dataset.pic)] }));
    this.take();
    // ---- What each does
    const all = (q: string, f: (b: HTMLElement) => void) => this.root.querySelectorAll<HTMLElement>('.cr-left ' + q + ', .cr-right ' + q).forEach((b) => b.addEventListener('click', () => f(b)));
    all('[data-pick]', (b) => this.change(() => picks[b.dataset.pick!](Number(b.dataset.i))));
    all('[data-k]', (b) => this.change(() => { (this.look as unknown as Record<string, unknown>)[b.dataset.k!] = orNone(b.dataset.c!); }));
    all('[data-mk]', (b) => this.change(() => { this.look.marks = orNone(b.dataset.mk!); }));
    all('[data-t]', (b) => this.change(() => { const k = b.dataset.t as 'lashes' | 'kohl' | 'freckles' | 'scar'; this.look[k] = !this.look[k]; }));
    all('[data-race]', (b) => { const r = b.dataset.race as Race; if (raceOpen(r) && r !== raceOf(this.look)) this.change(() => { suitRace(this.look, r); }); });
    all('[data-frame]', (b) => { if (b.dataset.frame !== (this.look.frame ?? 'm')) this.change(() => this.reframe(b.dataset.frame as 'm' | 'f')); });
    all('[data-o]', (b) => { this.origin = b.dataset.o!; this.ctx.sfx('click'); this.pane(); });
    all('[data-calling]', (b) => { this.calling = b.dataset.calling as CallingId; this.ctx.sfx('click'); this.show(); this.pane(); });
    all('[data-armed]', (b) => { this.armed = !!b.dataset.armed; this.ctx.sfx('click'); this.show(); this.pane(); });
    all('[data-skill]', (b) => { this.ctx.sfx('click'); this.root.querySelectorAll('[data-skill]').forEach((o) => o.classList.toggle('sel', o === b)); this.tell(b.dataset.skill!); this.ctx.perform(b.dataset.skill!); });
    pane.querySelectorAll<HTMLInputElement>('[data-s]').forEach((s) => {
      s.addEventListener('pointerdown', () => { this.past.push({ ...this.look }); });
      s.addEventListener('input', () => { this.look[s.dataset.s as 'build' | 'height'] = Number(s.value); this.ctx.preview(this.look); });
    });
  }

  private frames(L: Appearance): string { return `<div class="chips cr-two">${([['Man', 'm'], ['Woman', 'f']] as const).map(([t, f]) => `<button class="chip ${(L.frame ?? 'm') === f ? 'sel' : ''}" data-frame="${f}">${t}</button>`).join('')}</div>`; }

  /** Another frame brings the usual look with it (hair, lashes, a beard), which can all be changed after. */
  private reframe(f: 'm' | 'f'): void {
    const L = this.look; L.frame = f;
    if (f === 'f') { L.facial = 0; L.beard = false; L.lashes = true; if ([0, 2, 3, 9, 10].includes(L.hairStyle ?? 0)) L.hairStyle = 1; }
    else { L.lashes = false; if ([1, 4, 5, 6, 7, 11].includes(L.hairStyle ?? 0)) L.hairStyle = 0; }
  }

  /** An outfit's clothes and finish over this body and face: frame, skin, eyes, build, height, age, a pet, a costume and a cloak's design are never touched. */
  private preset(i: number): Partial<Appearance> {
    const p = { ...PRESETS[i].look };
    if (this.look.frame === 'f') delete p.facial;
    if (p.facial === 0) p.beard = false;
    return p;
  }

  private callingCard(): string {
    const c = callingById(this.calling)!, s = CALLING_SHOW[this.calling];
    const skills = [...c.skills.slice(0, 2), ...c.utilities, c.skills[2], ...(c.elites ?? [])], first = c.skills[1];
    return `<div class="cr-card" style="--cc:${c.mechanic.color}">
      <header><img src="${abilityIcon(first.icon)}" alt=""><div><h3>${esc(c.name)}</h3><small>${esc(c.role)}</small></div></header>
      <p>${esc(c.blurb)}</p>
      <dl><dt>Fights</dt><dd>${esc(s.range)}</dd><dt>To learn</dt><dd>${esc(s.learn)}</dd><dt>In a group</dt><dd>${esc(s.group)}</dd></dl>
      <div class="cr-plays"><h4>${esc(c.mechanic.name)}</h4><p>${esc(c.mechanic.desc)}</p></div>
      <div class="cr-skills">${skills.map((k) => `<button data-skill="${k.id}" class="${k === first ? 'sel' : ''}" aria-label="${esc(k.name)}"><img src="${abilityIcon(k.icon)}" alt=""></button>`).join('')}</div>
      <p class="cr-tell"><b>${esc(first.name)}</b>${esc(first.desc)}</p>
      <div class="cr-pc"><span class="pro">${esc(c.pros)}</span><span class="con">${esc(c.cons)}</span></div>
    </div>`;
  }
  private tell(id: string): void {
    const c = callingById(this.calling)!, k = [...c.skills, ...c.utilities, ...(c.elites ?? [])].find((x) => x.id === id);
    if (k) this.root.querySelector('.cr-tell')!.innerHTML = `<b>${esc(k.name)}</b>${esc(k.desc)}`;
  }
}
