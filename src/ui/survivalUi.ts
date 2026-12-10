import { itemIcon } from './icons';
import { RARITY_COLOR, type Rarity } from '../data/items';
import type { LootView, ResultsView, StatusView, SurvivalUiHooks } from '../game/Survival';

// What the Survival Games show on the screen (game/Survival.ts): the match’s line at the top (who’s left, your
// kills, the Shroud’s clock and which way the clear ground is), the feed of who put down whom, the count before
// the bell, a chest’s things, the spectator’s bar once you’re out, and your result. Each piece is a plain element
// in the HUD’s own layer, drawn in the HUD’s own frame and buttons, and every button does what it says.

export interface SurvivalUiActions {
  take(i: number, wear: boolean): void;
  closeLoot(): void;
  watchNext(): void;
  again(): void;
  home(): void;
  /** Close the results card and watch the rest. */
  watch(): void;
  sfx(): void;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export class SurvivalUi implements SurvivalUiHooks {
  private root: HTMLElement;
  private bar: HTMLElement;
  private feedEl: HTMLElement;
  private countEl: HTMLElement;
  private lootEl: HTMLElement;
  private watchEl: HTMLElement;
  private resultsEl: HTMLElement;
  private veil: HTMLElement;
  private lines: { text: string; at: number }[] = [];
  private lastCount: number | null = null;

  constructor(parent: HTMLElement, private act: SurvivalUiActions) {
    this.root = document.createElement('div');
    this.root.id = 'sv-ui';
    this.root.innerHTML = `<div class="sv-veil"></div><div class="sv-bar hud-only frame"></div><div class="sv-feed hud-only"></div><div class="sv-count"></div>
      <div class="sv-loot frame"></div><div class="sv-watch frame"></div><div class="sv-results frame"></div>`;
    parent.append(this.root);
    const q = (s: string) => this.root.querySelector(s) as HTMLElement;
    this.veil = q('.sv-veil'); this.bar = q('.sv-bar'); this.feedEl = q('.sv-feed'); this.countEl = q('.sv-count');
    this.lootEl = q('.sv-loot'); this.watchEl = q('.sv-watch'); this.resultsEl = q('.sv-results');
  }

  status(v: StatusView | null): void {
    this.bar.classList.toggle('show', !!v);
    if (!v) { this.lines = []; this.feedEl.innerHTML = ''; return; }
    this.bar.innerHTML = `<div class="sv-t"><b>${esc(v.arena)}</b><span>${v.left} of ${v.total} left</span><span>${v.kills} put down by you</span></div><div class="sv-s">${esc(v.shroud)}</div>${v.dir ? `<div class="sv-dir">${esc(v.dir)}</div>` : ''}`;
    // the feed fades a line after twelve seconds
    const now = performance.now();
    const keep = this.lines.filter((l) => now - l.at < 12000);
    if (keep.length !== this.lines.length) { this.lines = keep; this.drawFeed(); }
  }

  feed(line: string): void {
    this.lines.push({ text: line, at: performance.now() });
    if (this.lines.length > 5) this.lines.shift();
    this.drawFeed();
  }
  private drawFeed(): void { this.feedEl.innerHTML = this.lines.map((l) => `<div>${esc(l.text)}</div>`).join(''); }

  count(n: number | null): void {
    if (n === this.lastCount) return;
    this.lastCount = n;
    this.countEl.classList.toggle('show', n !== null);
    if (n !== null) this.countEl.innerHTML = `<span key="${n}">${n}</span><small>Hold your plinth until the bell</small>`;
  }

  inShroud(on: boolean): void { this.veil.classList.toggle('show', on); }

  loot(v: LootView | null): void {
    this.lootEl.classList.toggle('show', !!v);
    if (!v) return;
    const left = v.items.filter((i) => !i.taken).length;
    const gear = v.items.some((i) => !i.taken && /Damage|Defence|Level/.test(i.stats));
    this.lootEl.innerHTML = `<header><h3>${esc(v.title)}</h3><button class="x" aria-label="Close">✕</button></header>
      <div class="sv-items">${v.items.length ? v.items.map((it, i) => `<button class="sv-item${it.taken ? ' taken' : ''}" data-i="${i}"${it.taken ? ' disabled' : ''}><img src="${itemIcon(it.id)}" alt=""><span><b style="color:${RARITY_COLOR[it.rarity as Rarity] ?? '#ddd'}">${esc(it.name)}</b><small>${it.taken ? 'Taken' : esc(it.stats)}</small></span></button>`).join('') : '<p class="sv-empty">Empty.</p>'}</div>
      <div class="sv-btns">${left ? `<button class="btn" data-all="1">Take everything${gear ? ' and wear the best' : ''}</button><button class="btn ghost" data-all="0">Take everything</button>` : '<span class="sv-empty">Nothing left in it.</span>'}</div>
      <small class="sv-hint">Click a thing to take it. Whatever you leave, someone else can take.</small>`;
    this.lootEl.querySelector('.x')!.addEventListener('click', () => { this.act.sfx(); this.act.closeLoot(); });
    this.lootEl.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((b) => b.addEventListener('click', () => { if (!b.disabled) { this.act.sfx(); this.act.take(Number(b.dataset.i), false); } }));
    this.lootEl.querySelectorAll<HTMLButtonElement>('[data-all]').forEach((b) => b.addEventListener('click', () => { this.act.sfx(); this.act.take(-1, b.dataset.all === '1'); }));
  }

  watching(v: { name: string; who: string; left: number } | null): void {
    // (under the result card, when it's up: one or the other)
    this.watchEl.classList.toggle('show', !!v && !this.resultsEl.classList.contains('show'));
    if (!v) return;
    const key = v.name + v.left;
    if (this.watchEl.dataset.key === key) return;
    this.watchEl.dataset.key = key;
    this.watchEl.innerHTML = `<div><small>Watching · ${v.left} left</small><b>${esc(v.name)}</b><span>${esc(v.who)}</span></div><div class="sv-btns"><button class="btn ghost" data-w="next">Watch someone else</button><button class="btn ghost" data-w="again">Go again</button><button class="btn" data-w="home">Row home</button></div>`;
    this.watchEl.querySelectorAll<HTMLElement>('[data-w]').forEach((b) => b.addEventListener('click', () => {
      this.act.sfx();
      const w = b.dataset.w;
      if (w === 'next') this.act.watchNext(); else if (w === 'again') this.act.again(); else this.act.home();
    }));
  }

  results(v: ResultsView | null): void {
    this.resultsEl.classList.toggle('show', !!v);
    if (!v) return;
    const ord = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;
    this.resultsEl.innerHTML = `<header><h3>${v.crowned ? 'Crowned' : `${ord(v.place)} of ${v.total}`}</h3></header>
      <div class="sv-res">
        <p class="sv-lead">${v.crowned ? 'The last one standing on the Forgotten Kingdom.' : v.by ? esc(v.by[0].toUpperCase() + v.by.slice(1)) + '.' : 'Out of the match.'}</p>
        <div class="sv-grid">
          <div><b>${ord(v.place)}</b><small>Place</small></div><div><b>${v.kills}</b><small>Put down</small></div>
          <div><b>${v.chests}</b><small>Chests opened</small></div><div><b>${mmss(v.secs)}</b><small>Lasted</small></div>
        </div>
        <div class="sv-pay"><span>+${v.xp.toLocaleString()} experience</span>${v.marks ? `<span>+${v.marks} marks</span>` : ''}<span>+${v.renown} renown</span></div>
        <p class="sv-rank">${esc(v.season)}: <b>${esc(v.rank)}</b>, ${v.seasonRenown.toLocaleString()} renown${v.nextRank ? ` · ${esc(v.nextRank)}` : ''}</p>
        ${v.lines.map((l) => `<p class="sv-line">${esc(l)}</p>`).join('')}
        <p class="sv-line sv-dim">What you found on the isle stays on the isle. Your own things are waiting.</p>
      </div>
      <div class="sv-btns">${v.over ? '' : '<button class="btn ghost" data-r="watch">Watch the rest</button>'}<button class="btn ghost" data-r="again">Go again</button><button class="btn" data-r="home">Row home</button></div>`;
    this.resultsEl.querySelectorAll<HTMLElement>('[data-r]').forEach((b) => b.addEventListener('click', () => {
      this.act.sfx();
      const r = b.dataset.r;
      if (r === 'watch') this.act.watch(); else if (r === 'again') this.act.again(); else this.act.home();
    }));
  }
}

/** The Group Finder’s Survival tab: the contests, your numbers and your season, and the way out to the isle. */
export function survivalTab(v: ReturnType<import('../game/Survival').Survival['view']>, busy: string | null): string {
  const s = v.stats, se = v.season;
  const daysLeft = Math.max(0, Math.ceil((se.ends - Date.now()) / 86400000));
  const arenas = v.arenas.map((a) => `<div class="gf-card"><h5>${esc(a.name)}<small>${esc(a.sub)}</small></h5><p>${esc(a.blurb)}</p>
    <div class="gf-meta">You and eleven rivals the Company rows out with you. Your own gear stays on the boat: you start with a worn sword, and whatever you find on the isle stays there. The day’s first match pays marks; every match pays experience and renown.</div>
    <div class="gf-go"><button class="btn" data-sv="go" data-id="${a.id}"${busy || v.inMatch ? ' disabled' : ''}${busy ? ` title="${esc(busy)}"` : ''}>${v.inMatch ? 'You are on the isle' : 'Row out (solo)'}</button></div>
    ${busy && !v.inMatch ? `<div class="gf-meta">${esc(busy)}</div>` : ''}</div>`).join('');
  const nums = `<div class="gf-card gf-bosses"><h5>Your record<small>the Company’s book</small></h5>
    <div class="gf-boss"><div><b>Matches</b></div><span class="gf-when">${s.played}</span></div>
    <div class="gf-boss"><div><b>Crowned</b></div><span class="gf-when">${s.crowned}${s.played ? ` (${Math.round((s.crowned / s.played) * 100)}%)` : ''}</span></div>
    <div class="gf-boss"><div><b>In the last three</b></div><span class="gf-when">${s.top3}</span></div>
    <div class="gf-boss"><div><b>Rivals put down</b></div><span class="gf-when">${s.kills}</span></div>
    <div class="gf-boss"><div><b>Chests opened</b></div><span class="gf-when">${s.chests}</span></div>
    <div class="gf-boss"><div><b>Best finish</b></div><span class="gf-when">${s.best ? (s.best === 1 ? 'crowned' : `${s.best}th`) : 'none yet'}</span></div></div>
    <div class="gf-card gf-bosses"><h5>${esc(se.name)}<small>the season · ${daysLeft} days left · renown starts again each season</small></h5>
    <div class="gf-boss up"><div><b>${esc(se.rank)}</b><small>${se.renown.toLocaleString()} renown</small></div><span class="gf-when">${se.best ? (se.best === 1 ? 'crowned this season' : `best: ${se.best}th`) : 'no match yet'}</span></div>
    <p class="gf-meta">Ranks: Hopeful, Contender (300), Veteran (900), Champion (2,200), Crowned (5,000). Renown: 20 a match, 12 for each rival you put down, 25 for the last six, 50 for the last three, 120 for the crown.</p></div>`;
  return arenas + nums + `<p class="gf-note">Matches with other players, Extraction and Mounted Survival come in later updates. Today the eleven rivals are the Company’s own fighters.</p>`;
}
