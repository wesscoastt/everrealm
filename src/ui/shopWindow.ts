import { gearPoints, ITEMS, RARITY_COLOR, type ItemDef } from '../data/items';
import type { Appearance } from '../entities/humanoid';
import { itemIcon } from './icons';
import { drawFace } from './skin';
import { glyph } from './glyphs';

// The trader's counter (owner 2026-12-31: "overhaul shop ui"): who you're dealing with on the left, their goods laid out in the
// middle, and the one you've picked up in full on the right, with how many and what it comes to. Selling and buying back
// are the same counter from the other side. The rules (prices, what fits in your pack, what's locked) are the game's.

export type ShopTab = 'buy' | 'sell' | 'back';
export interface ShopHost {
  panel: HTMLElement;
  shop(): { name: string; who: string; stock: { item: string; price: number }[]; sellPrice(id: string): number; going(id: string): 'up' | 'down' | null; short: string[]; buyback: { id: string; n: number; price: number }[]; footer: string;
    currency?: { id: string; name: string; have: number }; keeper?: { name: string; title: string; look: Appearance; says?: string } };
  marks(): number;
  level(): number;
  worn(): (string | null | undefined)[];
  pack(): ({ id: string; n: number } | null)[];
  count(id: string): number;
  kept(id: string): boolean;
  junk(id: string): boolean;
  canWear(id: string): boolean;
  toggleKeep(id: string): void;
  toggleJunk(id: string): void;
  buy(id: string): void;
  buyMax(id: string): number;
  buySome(id: string, n: number): void;
  buyBack(i: number, n?: number): void;
  sellSome(id: string, n: number): void;
  sellAll(only?: 'junk'): void;
  sellAllPlan(only?: 'junk'): { things: number; marks: number };
  canPreview(id: string): boolean;
  previewItem(id: string): void;
  about(id: string): string;
  picker(max: number, start: number, changed: (n: number) => void, enter?: () => void): { el: HTMLElement; n: () => number };
  ask(text: string, yes: () => void): void;
  click(): void;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const num = (n: number) => n.toLocaleString('en-GB');
const s = (n: number) => (n === 1 ? '' : 's');

/** What shelf a thing goes on, in the order they're laid out. */
const SHELVES = ['Mounts', 'Weapons', 'Armour', 'Jewellery', 'Food and drink', 'Tools', 'Materials', 'Other'] as const;
type Shelf = (typeof SHELVES)[number];
function shelfOf(d: ItemDef): Shelf {
  if (d.mount || d.cart || d.rims) return 'Mounts';
  if (d.jewel) return 'Jewellery';
  if (d.weapon) return 'Weapons';
  if (d.armor || d.kind === 'armor') return 'Armour';
  if (d.kind === 'food' || d.heal || d.buff) return 'Food and drink';
  if (d.tool || d.kind === 'tool') return 'Tools';
  if (d.kind === 'material') return 'Materials';
  return 'Other';
}

/** One thing on the counter: an item, what it costs (or fetches), and which of the buy-back list it is. */
interface Ware { key: string; id: string; price: number; n: number; back?: number }

export class ShopWindow {
  tab: ShopTab = 'buy';
  private shelf: Shelf | null = null;
  private find = '';
  private afford = false;
  private pick: string | null = null;
  private at = '';

  constructor(private readonly h: ShopHost) {}

  /** You've walked up to a counter: start from the top of it. */
  open(): void { this.at = ''; }

  private purse(): number { const c = this.h.shop().currency; return c ? c.have : this.h.marks(); }
  private coin(n: number, cls = ''): string {
    const c = this.h.shop().currency;
    return c && this.tab === 'buy' ? `<span class="coin token ${cls}" title="${esc(c.name)}"><img src="${itemIcon(c.id)}" alt="">${num(n)}</span>` : `<span class="coin ${cls}">${num(n)}</span>`;
  }

  private wares(): Ware[] {
    const shop = this.h.shop();
    if (this.tab === 'buy') return shop.stock.filter((x) => ITEMS[x.item]).map((x) => ({ key: x.item, id: x.item, price: x.price, n: 1 }));
    if (this.tab === 'back') return shop.buyback.map((x, i) => ({ key: `${i}:${x.id}`, id: x.id, price: x.price, n: x.n, back: i })).filter((x) => ITEMS[x.id]);
    const seen = new Set<string>(), out: Ware[] = [];
    for (const st of this.h.pack()) if (st && !seen.has(st.id) && ITEMS[st.id]) { seen.add(st.id); out.push({ key: st.id, id: st.id, price: shop.sellPrice(st.id), n: this.h.count(st.id) }); }
    return out;
  }

  /** How a piece of gear stands against what you have on: better, worse or the same, or nothing to say. */
  private against(id: string): 'up' | 'down' | 'same' | null {
    const d = ITEMS[id], mine = this.h.worn().map((w) => (w ? ITEMS[w] : undefined)).filter((w): w is ItemDef => !!w);
    if (!d || (!d.weapon && !d.armor) || !this.h.canWear(id)) return null;
    const same = mine.find((w) => (d.weapon ? !!w.weapon : w.armor?.slot === d.armor!.slot));
    if (!same) return 'up';
    const diff = gearPoints(d) - gearPoints(same);
    return diff > 0.4 ? 'up' : diff < -0.4 ? 'down' : 'same';
  }

  /** A word or two under the name: what it is, or what it does. */
  private short(d: ItemDef): string {
    return (d.mount || d.cart ? '' : d.stats ?? '').replace(/^Level \d+\.\s*/, '').trim() || d.desc;
  }

  render(): void {
    const { panel } = this.h, shop = this.h.shop(), body = panel.querySelector('.body') as HTMLElement;
    panel.classList.add('counter');
    if (this.at !== shop.name) { this.at = shop.name; this.shelf = null; this.find = ''; this.pick = null; this.tab = shop.stock.length ? 'buy' : 'sell'; }
    panel.querySelector('h3')!.textContent = shop.name;
    const keep = body.querySelector('.ct-list')?.scrollTop ?? 0, all = this.wares();
    // with room for it, something's always in your hand; on a phone held upright it comes up from below when you ask
    if (innerWidth > 620 && !all.some((w) => w.key === this.pick)) { const first = SHELVES.map((x) => all.find((w) => shelfOf(ITEMS[w.id]) === x && (!this.shelf || this.shelf === x))).find(Boolean); this.pick = first?.key ?? null; }
    body.innerHTML = '';
    body.append(this.keeper(), this.goods(all), this.picked(all));
    (body.querySelector('.ct-list') as HTMLElement).scrollTop = keep;
  }

  // ---------------------------------------------------------------- Who you're dealing with

  private keeper(): HTMLElement {
    const e = document.createElement('aside'), shop = this.h.shop(), k = shop.keeper; e.className = 'ct-who';
    e.innerHTML = `<div class="ct-face"><canvas width="32" height="32"></canvas></div><div class="ct-name"><b>${esc(k?.name ?? shop.who)}</b>${k?.title ? `<small>${esc(k.title)}</small>` : ''}</div>${k?.says ? `<p class="ct-says">“${esc(k.says)}”</p>` : ''}${shop.short.map((s) => `<p class="ct-short">${esc(s)}</p>`).join('')}<p class="ct-pays">${esc(shop.footer)}</p>
      <nav class="ct-tabs" role="tablist">${([['buy', 'Buy', shop.stock.length], ['sell', 'Sell', 0], ['back', 'Buy back', shop.buyback.length]] as const).filter(([t]) => (t === 'buy' ? shop.stock.length > 0 : !shop.currency)).map(([t, say, n]) => `<button role="tab" data-t="${t}" aria-selected="${this.tab === t}" class="${this.tab === t ? 'sel' : ''}">${say}${t === 'back' && n ? `<i>${n}</i>` : ''}</button>`).join('')}</nav>
      <div class="ct-purse"><small>You have</small>${shop.currency ? `<span class="coin token"><img src="${itemIcon(shop.currency.id)}" alt="">${num(shop.currency.have)}</span><small>${esc(shop.currency.name)}</small>` : ''}<span class="coin">${num(this.h.marks())}</span></div>`;
    const c = e.querySelector('canvas')!;
    if (k) drawFace(c, k.look); else (e.querySelector('.ct-face') as HTMLElement).innerHTML = glyph('shop');
    e.querySelectorAll<HTMLElement>('[data-t]').forEach((b) => b.addEventListener('click', () => { this.tab = b.dataset.t as ShopTab; this.shelf = null; this.find = ''; this.pick = null; this.h.click(); this.render(); }));
    return e;
  }

  // ---------------------------------------------------------------- What's on the counter

  private goods(all: Ware[]): HTMLElement {
    const e = document.createElement('section'); e.className = 'ct-goods';
    const spare = (w: Ware) => (w.back !== undefined ? this.h.marks() : this.purse()) >= w.price, some = this.tab !== 'sell' && all.some((w) => !spare(w));
    const have = SHELVES.filter((x) => all.some((w) => shelfOf(ITEMS[w.id]) === x));
    if (this.shelf && !have.includes(this.shelf)) this.shelf = null;
    e.innerHTML = `<div class="ct-head"><div class="ct-seek"><input class="ct-find" type="search" placeholder="Search" aria-label="Search" value="${esc(this.find)}">${some ? `<button class="ct-afford${this.afford ? ' sel' : ''}" aria-pressed="${this.afford}">I can afford</button>` : ''}</div>${have.length > 1 ? `<div class="ct-shelves"><button class="${this.shelf ? '' : 'sel'}" data-s="">All</button>${have.map((x) => `<button class="${this.shelf === x ? 'sel' : ''}" data-s="${x}">${x}</button>`).join('')}</div>` : ''}</div><div class="ct-list"></div>`;
    const list = e.querySelector('.ct-list') as HTMLElement, find = e.querySelector('.ct-find') as HTMLInputElement;
    const fill = () => {
      const q = this.find.trim().toLowerCase();
      const show = all.filter((w) => (!some || !this.afford || spare(w)) && (!this.shelf || shelfOf(ITEMS[w.id]) === this.shelf) && (!q || ITEMS[w.id].name.toLowerCase().includes(q)));
      list.innerHTML = '';
      for (const shelf of SHELVES) {
        const on = show.filter((w) => shelfOf(ITEMS[w.id]) === shelf);
        if (!on.length) continue;
        if (!this.shelf && have.length > 1) list.insertAdjacentHTML('beforeend', `<h4>${shelf}</h4>`);
        const g = document.createElement('div'); g.className = 'ct-grid';
        for (const w of on) g.append(this.card(w));
        list.append(g);
      }
      if (!show.length) list.innerHTML = `<p class="ct-none">${q ? 'Nothing by that name.' : all.length && this.afford ? 'Nothing here you can afford just now.' : this.tab === 'buy' ? `${esc(this.h.shop().who)} has nothing to sell just now.` : this.tab === 'sell' ? 'Your pack is empty.' : 'You haven’t sold anything today.'}</p>`;
    };
    fill();
    find.addEventListener('input', () => { this.find = find.value; fill(); });
    find.addEventListener('keydown', (ev) => ev.stopPropagation());
    e.querySelectorAll<HTMLElement>('[data-s]').forEach((b) => b.addEventListener('click', () => {
      this.shelf = (b.dataset.s || null) as Shelf | null; this.h.click();
      e.querySelectorAll('[data-s]').forEach((x) => x.classList.toggle('sel', x === b)); fill(); list.scrollTop = 0;
    }));
    e.querySelector<HTMLElement>('.ct-afford')?.addEventListener('click', (ev) => { this.afford = !this.afford; this.h.click(); (ev.currentTarget as HTMLElement).classList.toggle('sel', this.afford); fill(); list.scrollTop = 0; });
    if (this.tab === 'sell') e.append(this.clearOut());
    return e;
  }

  private card(w: Ware): HTMLElement {
    const d = ITEMS[w.id], b = document.createElement('button'), buying = this.tab !== 'sell', dear = buying && (w.back !== undefined ? this.h.marks() : this.purse()) < w.price;
    const vs = this.against(w.id), no = this.tab === 'sell' && (w.price <= 0 || d.kind === 'quest'), tooGreen = !!(d.weapon || d.armor) && !this.h.canWear(w.id);
    b.className = `ct-card r-${d.rarity}${this.pick === w.key ? ' sel' : ''}${dear ? ' dear' : ''}${no ? ' no' : ''}`;
    b.dataset.k = w.key;
    b.innerHTML = `<span class="slot r-${d.rarity}"><img src="${itemIcon(w.id)}" alt="">${w.n > 1 ? `<span class="n">${w.n}</span>` : ''}</span><span class="ct-what"><b style="color:${RARITY_COLOR[d.rarity]}">${esc(d.name)}</b><small>${no ? (d.kind === 'quest' ? 'Wanted for a quest' : 'Not wanted here') : tooGreen ? `<i class="bad">Needs level ${d.ilvl ?? 1}</i>` : esc(this.short(d))}</small></span>
      <span class="ct-side">${no ? '' : this.coin(w.price)}${this.tab === 'sell' && !no ? ((q) => (q === 'up' ? '<i class="up" title="They’re short of this">Short</i>' : q === 'down' ? '<i class="down" title="They’ve had a lot of this lately">Plenty</i>' : ''))(this.h.shop().going(w.id)) : ''}${vs === 'up' ? '<i class="up" title="Better than what you have on">▲</i>' : vs === 'down' ? '<i class="down" title="Not as good as what you have on">▼</i>' : ''}${this.tab === 'sell' && this.h.kept(w.id) ? '<i class="lock" title="Locked">Locked</i>' : this.tab === 'sell' && this.h.junk(w.id) ? '<i class="junk" title="Goes with Sell junk">Junk</i>' : ''}</span>`;
    b.addEventListener('click', () => this.choose(w.key));
    // twice, for somebody who knows what they want
    b.addEventListener('dblclick', () => { if (no || dear) return; if (w.back !== undefined) this.h.buyBack(w.back); else if (this.tab === 'sell') { if (!this.h.kept(w.id)) this.h.sellSome(w.id, 1); } else this.h.buy(w.id); });
    return b;
  }

  private choose(key: string): void {
    this.pick = key; this.h.click();
    const body = this.h.panel.querySelector('.body') as HTMLElement;
    body.querySelectorAll<HTMLElement>('.ct-card').forEach((c) => c.classList.toggle('sel', c.dataset.k === key));
    body.querySelector('.ct-pick')?.replaceWith(this.picked(this.wares()));
  }

  /** Under your own things: the junk in one go, or the lot. */
  private clearOut(): HTMLElement {
    const e = document.createElement('div'), plan = this.h.sellAllPlan(), junk = this.h.sellAllPlan('junk'); e.className = 'ct-clear';
    e.innerHTML = `<button class="btn ghost" data-j${junk.things ? '' : ' disabled'} title="Plain weapons and armour, and whatever you've marked as junk">Sell junk${junk.things ? ` <em>${junk.things} for ${num(junk.marks)}</em>` : ''}</button><button class="btn ghost" data-a${plan.things ? '' : ' disabled'} title="Everything they'll take that isn't locked or wanted for a quest">Sell everything${plan.things ? ` <em>${num(plan.marks)}</em>` : ''}</button>`;
    e.querySelector('[data-j]')!.addEventListener('click', () => this.h.sellAll('junk'));
    e.querySelector('[data-a]')!.addEventListener('click', () => this.h.ask(`Sell ${plan.things} thing${s(plan.things)} to ${this.h.shop().who} for ${num(plan.marks)} marks? Anything locked stays in your pack, and you can buy back what you sell today.`, () => this.h.sellAll()));
    return e;
  }

  // ---------------------------------------------------------------- The one in your hand

  private picked(all: Ware[]): HTMLElement {
    const e = document.createElement('aside'); e.className = 'ct-pick';
    const w = all.find((x) => x.key === this.pick) ?? (this.pick = null, undefined);
    e.classList.toggle('none', !w);
    if (!w) {
      e.innerHTML = `<div class="ct-empty">${glyph(this.tab === 'sell' ? 'inv' : 'shop')}<p>${this.tab === 'buy' ? 'Pick something up to look at it.' : this.tab === 'sell' ? 'Pick one of your own things to see what it’ll fetch.' : 'What you sold today is kept a day, at the price you were paid.'}</p></div>`;
      return e;
    }
    const d = ITEMS[w.id], who = this.h.shop().who, have = this.h.count(w.id), vs = this.against(w.id);
    const worn = d.weapon || d.armor ? this.h.worn().find((x) => x && x !== w.id && (d.weapon ? !!ITEMS[x]?.weapon : ITEMS[x]?.armor?.slot === d.armor!.slot)) : null;
    e.innerHTML = `<div class="ct-big r-${d.rarity}"><img src="${itemIcon(w.id)}" alt=""></div><div class="ct-about">${this.h.about(w.id)}${worn ? `<div class="ct-vs ${vs ?? ''}"><small>${vs === 'up' ? 'Better than what you have on' : vs === 'down' ? 'Not as good as what you have on' : 'Much the same as what you have on'}</small><b style="color:${RARITY_COLOR[ITEMS[worn].rarity]}">${esc(ITEMS[worn].name)}</b><span>${esc((ITEMS[worn].stats ?? '').replace(/^Level \d+\.\s*/, ''))}</span></div>` : ''}${this.tab !== 'sell' && have ? `<div class="ct-have">You have ${num(have)} already.</div>` : ''}</div><div class="ct-deal"></div>`;
    const deal = e.querySelector('.ct-deal') as HTMLElement;
    const go = (say: string, dis: boolean) => { const b = document.createElement('button'); b.className = 'btn ct-go'; b.innerHTML = say; b.disabled = dis; return b; };
    const total = document.createElement('div'); total.className = 'ct-total';
    const sum = (n: number) => { total.innerHTML = `<small>${n > 1 ? `${num(n)} at ${num(w.price)} each` : this.tab === 'sell' ? `${esc(who)} offers` : 'Price'}</small>${this.coin(w.price * n, 'big')}`; };
    if (w.back !== undefined) {
      const i = w.back, most = Math.min(w.n, w.price > 0 ? Math.floor(this.h.marks() / w.price) : w.n), q = most > 1 ? this.h.picker(most, most, sum, () => this.h.buyBack(i, q!.n())) : null;
      if (q) deal.append(q.el); else sum(1);
      const b = go('Buy back', most < 1); b.addEventListener('click', () => this.h.buyBack(i, q ? q.n() : 1)); deal.append(total, b);
      if (most < 1) deal.insertAdjacentHTML('beforeend', `<p class="ct-why">You’re ${num(w.price - this.h.marks())} short.</p>`);
    } else if (this.tab === 'buy') {
      const one = !!(d.mount || d.cart || d.rims), most = one ? Math.min(1, this.h.buyMax(w.id)) : this.h.buyMax(w.id), dear = this.purse() < w.price;
      const q = most > 1 ? this.h.picker(most, 1, sum, () => this.h.buySome(w.id, q!.n())) : null;
      if (q) deal.append(q.el); else sum(1);
      const b = go('Buy', most < 1), row = document.createElement('div'); row.className = 'ct-btns';
      b.addEventListener('click', () => (q ? this.h.buySome(w.id, q.n()) : this.h.buy(w.id)));
      if (this.h.canPreview(w.id)) { const t = document.createElement('button'); t.className = 'btn ghost'; t.textContent = 'Try on'; t.title = 'See it on you before you buy'; t.addEventListener('click', () => this.h.previewItem(w.id)); row.append(t); }
      row.append(b); deal.append(total, row);
      if (most < 1) deal.insertAdjacentHTML('beforeend', `<p class="ct-why">${dear ? `You’re ${num(w.price - this.purse())} short.` : 'Your pack is full.'}</p>`);
    } else {
      const can = w.price > 0 && d.kind !== 'quest', kept = this.h.kept(w.id), junk = this.h.junk(w.id);
      const marks = document.createElement('div'); marks.className = 'ct-marks';
      marks.innerHTML = `<button class="tag lock${kept ? ' on' : ''}" title="Locked things are never sold by accident">${kept ? 'Locked' : 'Lock'}</button><button class="tag junk${junk ? ' on' : ''}" title="Junk goes when you press Sell junk">${junk ? 'Junk' : 'Mark as junk'}</button>`;
      marks.querySelector('.lock')!.addEventListener('click', () => this.h.toggleKeep(w.id)); marks.querySelector('.junk')!.addEventListener('click', () => this.h.toggleJunk(w.id));
      if (can) {
        const q = w.n > 1 ? this.h.picker(w.n, w.n, sum, () => this.h.sellSome(w.id, q!.n())) : null;
        if (q) deal.append(q.el); else sum(1);
        const b = go('Sell', kept); b.addEventListener('click', () => this.h.sellSome(w.id, q ? q.n() : 1)); deal.append(total, b);
        if (kept) deal.insertAdjacentHTML('beforeend', '<p class="ct-why">Unlock it first if you mean to sell it.</p>');
      } else deal.insertAdjacentHTML('beforeend', `<p class="ct-why">${d.kind === 'quest' ? 'Somebody’s waiting for this. It isn’t for sale.' : `${esc(who)} won’t take it.`}</p>`);
      deal.prepend(marks);
    }
    return e;
  }
}
