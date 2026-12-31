import { ITEMS } from '../data/items';
import { RECIPES } from '../data/gameplay';
import { BETTER, PLAIN_OF } from '../data/quality';
import { itemIcon, shapeIcon } from '../ui/icons';
import { currentAccount, getVault, putVault } from '../net/Account';
import type { GuildVaultView } from '../net/Online';

// The Charter Bank: one vault shared by all your characters, at every counter (the Weighhouse in
// Ansbury, the harbour office in Gullmouth, the company office at Harrowgate). Signed in, the vault
// lives with your account on the realm's server, so it follows you to any device; each change
// carries the version it was made against, and the server turns down one made against a stale copy
// (another of your characters got there first), so nothing is counted twice. Not signed in, the
// characters in this browser share a vault kept here.

export interface Vault {
  items: Record<string, number>; marks: number;
  /** Room bought past the first eighty kinds. */
  room?: number;
  /** Crafting materials, kept apart: they take none of the room above. (Missing: a realm that doesn't keep them yet, so they stay among the items.) */
  mats?: Record<string, number>;
}
/**
 * What goes to the material storage (owner 2026-12-26: "the bank all crafting materials thing from Gw2 ... it gets so
 * full of stuff over time"): anything that stacks and is a material, or goes into a recipe, but not bread or cooked
 * food, which you carry to eat.
 */
const INGREDIENTS = new Set(RECIPES.flatMap((r) => Object.keys(r.inputs)));
export const isMat = (id: string): boolean => {
  const d = ITEMS[id];
  if (!d?.stack || d.kind === 'quest' || d.weapon || d.armor) return false;
  if (d.kind === 'material') return true;
  const plain = PLAIN_OF[id] ?? id;
  return (INGREDIENTS.has(id) || INGREDIENTS.has(plain)) && !/^(bread|cooked_)/.test(plain);
};
export const VAULT_KINDS = 80;
/** What each ten more kinds costs, in turn: the vault grows from 80 to 200 kinds. */
export const ROOM_PRICES = [400, 1200, 2500, 5000, 9000, 15000, 24000, 36000, 50000, 70000, 95000, 120000];
const LOCAL_KEY = 'everrealm.vault';

/** Somewhere else the panel can open on, kept by the game (a wagon's bed): goods only, no coin. */
export interface Store { title: string; kinds: number; note: string; load(): Record<string, number>; save(items: Record<string, number>): void }

export interface BankHost {
  pack(): { id: string; n: number }[];
  count(id: string): number;
  canAdd(id: string, n: number): boolean;
  give(id: string, n: number): boolean;
  take(id: string, n: number): boolean;
  /** Out of the pack, this grade and no other. */
  drop(id: string, n: number): void;
  freeSlots(): number;
  marks(): number;
  addMarks(n: number): void;
  sound(name: string): void;
  system(text: string): void;
  persist(): void;
  refresh(): void;
  player(): { x: number; z: number };
  /** Why a thing stays in the pack when the materials are sent off: you've locked it, or a quest you're on wants it (null: it goes). */
  staysWith?(): (id: string) => 'locked' | 'quest' | null;
  /** Your guild's name, if you're in one and online (the guild vault opens at any counter then). */
  guildName?(): string | null;
  guildSend?(op: 'get' | 'in' | 'out', item: string | null, n: number): void;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const clean = (v: Partial<Vault> | null | undefined): Vault => {
  const items: Record<string, number> = {};
  for (const [k, n] of Object.entries(v?.items ?? {})) if (ITEMS[k] && Number.isFinite(n) && n > 0) items[k] = Math.floor(n);
  // (what was put in with everything else before there was a place for it moves over)
  let mats: Record<string, number> | undefined;
  if (v?.mats) {
    mats = {};
    for (const [k, n] of Object.entries(v.mats)) if (ITEMS[k] && Number.isFinite(n) && n > 0) mats[k] = Math.floor(n);
    for (const k of Object.keys(items)) if (isMat(k)) { mats[k] = (mats[k] ?? 0) + items[k]; delete items[k]; }
  }
  return { items, mats, marks: Math.max(0, Math.floor(Number(v?.marks) || 0)), room: Math.max(0, Math.min(ROOM_PRICES.length * 10, Math.floor(Number(v?.room) || 0))) };
};

function readLocal(): Vault {
  try { const v = JSON.parse(localStorage.getItem(LOCAL_KEY) ?? 'null') as Partial<Vault> | null; return clean({ ...v, mats: v?.mats ?? {} }); } catch { return clean({ mats: {} }); }
}
function writeLocal(v: Vault): void {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(v)); } catch { /* private window: the vault lasts this session */ }
}

export class Bank {
  private el: HTMLDivElement | null = null;
  private at: { x: number; z: number; name: string } | null = null;
  private v: Vault = clean(null);
  private ver = 0;
  /** Waiting on the server: buttons are held until it answers. */
  private busy = false;
  private status = '';
  private store: Store | null = null;
  /** Showing the guild's vault instead of your own, and the realm's latest word on it. */
  private guildMode = false;
  private gv: GuildVaultView | null = null;
  private get kinds(): number { return this.store?.kinds ?? VAULT_KINDS + (this.v.room ?? 0); }
  /** The next ten kinds' price (null: the vault is as big as it gets). */
  private get roomPrice(): number | null { return ROOM_PRICES[Math.floor((this.v.room ?? 0) / 10)] ?? null; }
  private buyRoom(): void {
    const price = this.roomPrice;
    if (price === null || this.store) return;
    if (this.host.marks() < price) { this.host.system(`Ten more kinds of room costs ${price} marks.`); this.host.sound('fail'); return; }
    const next = clean({ ...this.v, room: (this.v.room ?? 0) + 10 });
    void this.commit(next, () => { this.host.addMarks(-price); this.host.sound('coin'); this.host.system(`The clerk takes ${price} marks and another ledger page: the vault holds ${VAULT_KINDS + (next.room ?? 0)} kinds now, for every character on your account.`); });
  }
  private get what(): string { return this.store ? 'The bed' : 'The vault'; }

  constructor(private host: BankHost) {}

  get open(): boolean { return !!this.el; }
  private get remote(): boolean { return !!currentAccount(); }

  async show(name: string, x: number, z: number, store?: Store): Promise<void> {
    this.at = { x, z, name };
    this.store = store ?? null;
    this.guildMode = false;
    if (!this.el) {
      this.el = document.createElement('div');
      this.el.id = 'bankpanel';
      document.body.appendChild(this.el);
    }
    this.host.sound('open');
    await this.load();
  }

  private async load(): Promise<void> {
    if (this.store) { this.v = clean({ items: this.store.load(), marks: 0 }); this.ver = 0; this.status = this.store.note; this.render(); return; }
    if (!this.remote) { this.v = readLocal(); this.status = 'Shared by the characters in this browser. Sign in to an account to keep it on the realm.'; this.render(); return; }
    this.busy = true; this.status = 'Opening the vault…'; this.render();
    const r = await getVault();
    this.busy = false;
    if (!r) { this.status = 'The realm\'s server isn\'t answering, so the vault stays shut for now.'; this.v = clean(null); this.ver = -1; this.render(); return; }
    this.v = clean(r.vault); this.ver = r.ver; this.status = 'Shared by every character on your account.'; this.render();
  }

  // ---------------------------------------------------------------- Materials: sent to the bank, and drawn on, from anywhere
  /** What's in the material storage, as last heard (the crafting window counts it in with your pack). */
  matStore: Record<string, number> = {};
  /** How many of an ingredient are in storage, its finer grades counted with it, as in the pack. */
  stored(id: string): number { let n = this.matStore[id] ?? 0; for (const b of BETTER[id] ?? []) n += this.matStore[b] ?? 0; return n; }
  /** Ask after the storage (a crafting window opening). */
  async lookIn(): Promise<void> { const h = await this.hold(); if (h) this.matStore = h.v.mats ?? {}; }
  /** The vault as it is now, whether or not its panel is open: null if the realm isn't answering. */
  private async hold(): Promise<{ v: Vault; ver: number } | null> {
    if (!this.remote) return { v: readLocal(), ver: 0 };
    const r = await getVault();
    return r ? { v: clean(r.vault), ver: r.ver } : null;
  }
  /** Change the vault from wherever you are: make() is given it as it stands and says what it should be. Tried again if another character got there first. */
  private async away(make: (v: Vault) => { next: Vault; apply: () => void } | null): Promise<'done' | 'nothing' | 'failed'> {
    if (this.busy) return 'failed';
    this.busy = true;
    try {
      for (let go = 0; go < 3; go++) {
        const h = await this.hold();
        if (!h) return 'failed';
        const c = make(h.v);
        if (!c) { this.matStore = h.v.mats ?? {}; return 'nothing'; }
        const next = clean(c.next);
        let ver = h.ver;
        if (this.remote) { const r = await putVault(next, h.ver); if (!r.ok) { if (r.vault) continue; return 'failed'; } ver = r.ver ?? h.ver + 1; } else writeLocal(next);
        this.matStore = next.mats ?? {};
        c.apply();
        if (this.el && !this.store && !this.guildMode) { this.v = next; this.ver = ver; }
        return 'done';
      }
      return 'failed';
    } finally { this.busy = false; }
  }
  /** Every material in the pack to the storage, but what you've locked and what a quest wants. */
  async bankMats(): Promise<void> {
    if (this.busy) return;
    const stays = this.host.staysWith?.() ?? (() => null);
    let quest = 0, sent = 0, kinds = 0;
    const r = await this.away((v) => {
      quest = sent = kinds = 0;
      const mats = { ...v.mats }, items = { ...v.items }, moved: [string, number][] = [], room = VAULT_KINDS + (v.room ?? 0);
      for (const s of this.host.pack()) {
        if (!isMat(s.id)) continue;
        const why = stays(s.id);
        if (why) { if (why === 'quest') quest++; continue; }
        if (v.mats) mats[s.id] = (mats[s.id] ?? 0) + s.n;
        else { if (!items[s.id] && Object.keys(items).length >= room) continue; items[s.id] = (items[s.id] ?? 0) + s.n; }
        moved.push([s.id, s.n]); sent += s.n; kinds++;
      }
      return moved.length ? { next: { ...v, items, mats: v.mats ? mats : undefined }, apply: () => { for (const [id, n] of moved) this.host.drop(id, n); } } : null;
    });
    const kept = quest ? ` ${quest === 1 ? 'One kind stays' : `${quest} kinds stay`} with you for a quest.` : '';
    if (r === 'done') { this.host.sound('click'); this.host.system(`Banked ${sent} material${sent === 1 ? '' : 's'} of ${kinds} kind${kinds === 1 ? '' : 's'}.${kept} Crafting stations take from there.`); this.after(); }
    else if (r === 'nothing') this.host.system(`You've no materials to bank.${kept}`);
    else { this.host.system('The bank isn\'t answering just now, so your materials stay with you.'); this.host.sound('fail'); }
  }
  /** Bring what the pack is short of from the storage: want is how many of each you need to have on you. True if it's all there now. */
  async fetchMats(want: Record<string, number>): Promise<boolean> {
    const r = await this.away((v) => {
      const mats = { ...v.mats }, got: [string, number][] = [];
      let room = 0;
      for (const [id, n] of Object.entries(want)) {
        let short = n - this.host.count(id);
        for (const k of [id, ...(BETTER[id] ?? [])]) {
          const take = Math.min(short, mats[k] ?? 0);
          if (take <= 0) continue;
          if (!this.host.canAdd(k, take)) return null;
          if (!this.host.pack().some((s) => s.id === k)) room++;
          mats[k] -= take; short -= take; got.push([k, take]);
        }
        if (short > 0) return null;
      }
      return got.length && room <= this.host.freeSlots() ? { next: { ...v, mats }, apply: () => { for (const [id, n] of got) this.host.give(id, n); } } : null;
    });
    if (r === 'done') this.after();
    return r === 'done';
  }

  // ---------------------------------------------------------------- The guild vault
  /** The realm's answer: the vault as it stands. */
  guildState(v: GuildVaultView | null): void {
    this.gv = v; this.busy = false;
    if (!v && this.guildMode) { this.guildMode = false; this.host.system('You aren\'t in a guild.'); }
    this.render();
  }
  /** Goods or coin the vault turned down come back to you. */
  guildRefund(item: string | null, n: number, why: string): void {
    this.busy = false;
    if (item) this.host.give(item, n); else this.host.addMarks(n);
    if (why) this.host.system(why);
    this.host.sound('fail');
    this.after();
  }
  /** The vault let them out: into the pack (or the purse). */
  guildOut(item: string | null, n: number): void {
    this.busy = false;
    if (item) this.host.give(item, n); else this.host.addMarks(n);
    this.host.sound(item ? 'click' : 'coin');
    this.after();
  }
  private openGuild(): void {
    this.guildMode = true; this.busy = true; this.status = 'Fetching the guild\'s ledger…';
    this.host.guildSend?.('get', null, 0);
    this.render();
  }
  private guildIn(id: string | null, n: number): void {
    if (this.busy || !this.gv) return;
    if (id) { n = Math.min(n, this.host.count(id)); if (n <= 0 || !this.host.take(id, n)) return; }
    else { n = Math.min(n, this.host.marks()); if (n <= 0) return; this.host.addMarks(-n); }
    this.busy = true;
    this.host.persist();
    this.host.guildSend?.('in', id, n);
    this.render();
  }
  private guildTake(id: string | null, n: number): void {
    if (this.busy || !this.gv) return;
    if (id) { n = Math.min(n, this.gv.items[id] ?? 0); while (n > 0 && !this.host.canAdd(id, n)) n--; if (n <= 0) { this.host.system('Your pack is full.'); return; } }
    else n = Math.min(n, this.gv.marks);
    if (n <= 0) return;
    this.busy = true;
    this.host.guildSend?.('out', id, n);
    this.render();
  }

  private renderGuild(): void {
    if (!this.el || !this.at) return;
    const v = this.gv;
    const slot = (id: string, n: number, act: string) => {
      const d = ITEMS[id];
      return `<button class="bslot r-${d?.rarity ?? 'common'}" data-${act}="${id}" title="${esc(d?.name ?? id)}${n > 1 ? ` ×${n}` : ''}"${this.busy ? ' disabled' : ''}><img src="${itemIcon(id)}" alt="">${n > 1 ? `<span class="n">${n}</span>` : ''}</button>`;
    };
    const ids = v ? Object.keys(v.items).filter((id) => ITEMS[id]).sort((a, b) => ITEMS[a].name.localeCompare(ITEMS[b].name)) : [];
    const pack = this.host.pack().filter((st) => ITEMS[st.id]?.kind !== 'quest');
    const coin = shapeIcon('coin', '#e8c050', '#a87a20');
    const dis = this.busy || !v ? ' disabled' : '';
    const when = (t: number) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    this.el.innerHTML = `<div class="bk-head"><b>Guild vault · ${esc(v?.guild ?? this.host.guildName?.() ?? '')}</b><span class="bk-tabs"><button data-mine>Your vault</button></span><button class="bk-x" data-close>✕</button></div>
      <p class="bk-sub">${v ? `Held in common by the guild. Anyone in it pays in; ${v.left ? `as a member you can take out ${v.left.items} more things and ${v.left.marks} more marks today` : 'as an officer you take out what you need'}. Click a stack to move it, or type an amount first; shift-click moves one.` : esc(this.status)}</p>
      <label class="bk-amt">Amount <input type="number" min="1" step="1" placeholder="all" value="${this.amount ?? ''}" data-amt></label>
      <div class="bk-cols">
        <div><h6>Your pack</h6><div class="bk-grid">${pack.map((st) => slot(st.id, st.n, 'gin')).join('') || '<em>Empty</em>'}</div></div>
        <div><h6>The guild's <i>${ids.length}/${v?.kinds ?? 100} kinds</i></h6><div class="bk-grid">${ids.map((id) => slot(id, v!.items[id], 'gout')).join('') || '<em>Nothing in it yet.</em>'}</div></div>
      </div>
      <div class="bk-marks"><img class="ric" src="${coin}" alt=""><span>Purse <b>${this.host.marks()}</b> · Guild <b>${v?.marks ?? 0}</b></span>
        <span class="bk-mb"><button data-gm="10"${dis}>Pay in 10</button><button data-gm="100"${dis}>100</button><button data-gm="amt"${dis}>Amount</button></span>
        <span class="bk-mb"><button data-gm="-10"${dis}>Draw 10</button><button data-gm="-100"${dis}>100</button><button data-gm="-amt"${dis}>Amount</button></span></div>
      <div class="bk-log"><h6>Lately</h6>${v?.log.length ? v.log.slice().reverse().map((l) => `<div><i>${when(l.at)}</i> ${esc(l.text.replace(/ × ([a-z0-9_]+)/, (_m, id: string) => ' × ' + (ITEMS[id]?.name ?? id)))}</div>`).join('') : '<em>Nothing yet.</em>'}</div>`;
    const shiftN = (e: MouseEvent, n: number) => (e.shiftKey ? Math.min(1, n) : this.amount ? Math.min(this.amount, n) : n);
    const amt = this.el.querySelector<HTMLInputElement>('[data-amt]')!;
    amt.addEventListener('keydown', (e) => e.stopPropagation());
    amt.addEventListener('input', () => { const a = Math.floor(Number(amt.value)); this.amount = a > 0 ? a : null; });
    this.el.querySelectorAll<HTMLElement>('[data-gin]').forEach((b) => b.addEventListener('click', (e) => this.guildIn(b.dataset.gin!, shiftN(e, this.host.count(b.dataset.gin!)))));
    this.el.querySelectorAll<HTMLElement>('[data-gout]').forEach((b) => b.addEventListener('click', (e) => this.guildTake(b.dataset.gout!, shiftN(e, v?.items[b.dataset.gout!] ?? 0))));
    this.el.querySelectorAll<HTMLElement>('[data-gm]').forEach((b) => b.addEventListener('click', () => {
      const m = b.dataset.gm!;
      const n = m === 'amt' || m === '-amt' ? this.amount ?? 0 : Math.abs(Number(m));
      if (!n) return;
      if (m.startsWith('-')) this.guildTake(null, n); else this.guildIn(null, n);
    }));
    this.el.querySelector('[data-mine]')?.addEventListener('click', () => { this.guildMode = false; void this.load(); });
    this.el.querySelector('[data-close]')?.addEventListener('click', () => this.close());
  }

  close(): void {
    if (!this.el) return;
    this.el.remove();
    this.el = null;
    this.at = null;
    this.store = null;
    this.host.sound('close');
  }

  /** Walking away from the counter closes the vault. */
  update(): void {
    if (!this.at) return;
    const p = this.host.player();
    if (Math.hypot(p.x - this.at.x, p.z - this.at.z) > 6) this.close();
  }

  /**
   * Makes a change to the vault: `next` is the vault after it, `apply` moves the goods in the pack.
   * Signed in, the server must take the new vault first; only then does the pack change.
   */
  private async commit(next: Vault, apply: () => void): Promise<void> {
    if (this.busy || this.ver < 0) return;
    if (!this.store) this.matStore = next.mats ?? {};
    if (this.store) { this.store.save(next.items); this.v = next; apply(); this.after(); return; }
    if (!this.remote) { writeLocal(next); this.v = next; apply(); this.after(); return; }
    this.busy = true;
    const r = await putVault(next, this.ver);
    this.busy = false;
    if (r.ok) { this.v = next; this.ver = r.ver ?? this.ver + 1; apply(); this.after(); return; }
    if (r.vault) {
      // Another character changed it meanwhile: show the vault as it is now, and nothing moves
      this.v = clean(r.vault); this.ver = r.ver ?? this.ver;
      this.host.system('The vault was changed by another of your characters. Here it is as it stands now; try again.');
    } else this.host.system(r.error ?? 'The bank couldn\'t take that just now.');
    this.host.sound('fail');
    this.render();
  }

  private after(): void { this.host.persist(); this.host.refresh(); this.render(); }

  private deposit(id: string, n: number): void {
    n = Math.min(n, this.host.count(id));
    if (n <= 0) return;
    const mat = !this.store && !!this.v.mats && isMat(id);
    if (!mat && !this.v.items[id] && Object.keys(this.v.items).length >= this.kinds) { this.host.system(`${this.what} holds ${this.kinds} kinds of things. Take something out first.`); this.host.sound('fail'); return; }
    const next = clean({ ...this.v, ...(mat ? { mats: { ...this.v.mats, [id]: (this.v.mats![id] ?? 0) + n } } : { items: { ...this.v.items, [id]: (this.v.items[id] ?? 0) + n } }) });
    void this.commit(next, () => { this.host.take(id, n); this.host.sound('click'); });
  }

  private withdraw(id: string, n: number): void {
    const mat = !!this.v.mats?.[id], from = mat ? this.v.mats! : this.v.items;
    n = Math.min(n, from[id] ?? 0);
    while (n > 0 && !this.host.canAdd(id, n)) n--;
    if (n <= 0) { this.host.system('Your pack is full.'); this.host.sound('fail'); return; }
    const next = clean({ ...this.v, [mat ? 'mats' : 'items']: { ...from, [id]: from[id] - n } });
    void this.commit(next, () => { this.host.give(id, n); this.host.sound('click'); });
  }

  private moveMarks(n: number): void {
    if (n > 0) n = Math.min(n, this.host.marks());
    else n = -Math.min(-n, this.v.marks);
    if (!n) return;
    const next = clean({ ...this.v, marks: this.v.marks + n });
    void this.commit(next, () => { this.host.addMarks(-n); this.host.sound('coin'); });
  }

  /** The amount typed: how many a click moves (null: the whole stack). Kept while the bank stays open. */
  private amount: number | null = null;

  private async depositAll(): Promise<void> {
    if (!this.store) { await this.bankMats(); return; }
    const mats = this.host.pack().filter((s) => ITEMS[s.id]?.kind === 'material');
    if (!mats.length) return;
    const items = { ...this.v.items };
    const moved: [string, number][] = [];
    for (const s of mats) {
      if (!items[s.id] && Object.keys(items).length >= this.kinds) continue;
      items[s.id] = (items[s.id] ?? 0) + s.n;
      moved.push([s.id, s.n]);
    }
    await this.commit(clean({ items, marks: this.v.marks, room: this.v.room }), () => { for (const [id, n] of moved) this.host.take(id, n); this.host.sound('click'); });
  }

  private render(): void {
    if (!this.el || !this.at) return;
    if (this.guildMode) { this.renderGuild(); return; }
    const v = this.v;
    const slot = (id: string, n: number, act: string) => {
      const d = ITEMS[id];
      return `<button class="bslot r-${d?.rarity ?? 'common'}" data-${act}="${id}" title="${esc(d?.name ?? id)}${n > 1 ? ` ×${n}` : ''}"${this.busy ? ' disabled' : ''}><img src="${itemIcon(id)}" alt="">${n > 1 ? `<span class="n">${n}</span>` : ''}</button>`;
    };
    const matIds = Object.keys(v.mats ?? {}).sort((a, b) => (ITEMS[a]?.name ?? a).localeCompare(ITEMS[b]?.name ?? b));
    const vaultIds = Object.keys(v.items).sort((a, b) => (ITEMS[a]?.name ?? a).localeCompare(ITEMS[b]?.name ?? b));
    const pack = this.host.pack();
    const coin = shapeIcon('coin', '#e8c050', '#a87a20');
    const dis = this.busy || this.ver < 0 ? ' disabled' : '';
    const S = this.store;
    const guild = !S && this.host.guildName?.();
    this.el.innerHTML = `<div class="bk-head"><b>${S ? esc(S.title) : `Charter Bank · ${esc(this.at.name)}`}</b>${guild ? `<span class="bk-tabs"><button data-guild title="The vault your guild holds in common">${esc(guild)}'s vault</button></span>` : ''}<button class="bk-x" data-close>✕</button></div>
      <p class="bk-sub">${esc(this.status)} Click a stack to move it, or type an amount first; shift-click moves one.</p>
      <label class="bk-amt">Amount <input type="number" min="1" step="1" placeholder="all" value="${this.amount ?? ''}" data-amt></label>
      <div class="bk-cols">
        <div><h6>Your pack</h6><div class="bk-grid">${pack.map((s) => slot(s.id, s.n, 'in')).join('') || '<em>Empty</em>'}</div>
          <button class="bk-all" data-allin${dis}>${S ? 'Load all materials' : 'Bank all materials'}</button></div>
        <div><h6>${this.what} <i>${vaultIds.length}/${this.kinds} kinds</i></h6><div class="bk-grid">${vaultIds.map((id) => slot(id, v.items[id], 'out')).join('') || '<em>Nothing kept here yet.</em>'}</div>${!S && v.mats ? `<h6 class="bk-mh">Materials <i>${matIds.length} kinds, no limit</i></h6><div class="bk-grid">${matIds.map((id) => slot(id, v.mats![id], 'out')).join('') || '<em>Bank all materials puts them here. Crafting stations take from here.</em>'}</div>` : ''}</div>
      </div>
      <div class="bk-marks"${S ? ' hidden' : ''}><img class="ric" src="${coin}" alt=""><span>Purse <b>${this.host.marks()}</b> · Vault <b>${v.marks}</b></span>
        <span class="bk-mb"><button data-m="10"${dis}>Pay in 10</button><button data-m="100"${dis}>100</button><button data-m="all"${dis}>All</button><button data-m="amt"${dis} title="Pay in the amount typed above">Amount</button></span>
        <span class="bk-mb"><button data-m="-10"${dis}>Draw 10</button><button data-m="-100"${dis}>100</button><button data-m="-all"${dis}>All</button><button data-m="-amt"${dis} title="Draw the amount typed above">Amount</button></span>
        ${this.roomPrice !== null ? `<span class="bk-mb"><button data-room${dis}>Ten more kinds of room: ${this.roomPrice} marks</button></span>` : '<span class="bk-mb"><i>The vault is as big as the Charter makes them.</i></span>'}</div>`;
    this.el.querySelector('[data-room]')?.addEventListener('click', () => this.buyRoom());
    this.el.querySelector('[data-guild]')?.addEventListener('click', () => this.openGuild());
    // How many a click moves: one with shift, the amount typed (no more than there are), or the lot
    const shiftN = (e: MouseEvent, n: number) => (e.shiftKey ? Math.min(1, n) : this.amount ? Math.min(this.amount, n) : n);
    const amt = this.el.querySelector<HTMLInputElement>('[data-amt]')!;
    amt.addEventListener('keydown', (e) => e.stopPropagation());
    amt.addEventListener('input', () => { const v = Math.floor(Number(amt.value)); this.amount = v > 0 ? v : null; });
    this.el.querySelectorAll<HTMLElement>('[data-in]').forEach((b) => b.addEventListener('click', (e) => this.deposit(b.dataset.in!, shiftN(e, this.host.count(b.dataset.in!)))));
    this.el.querySelectorAll<HTMLElement>('[data-out]').forEach((b) => b.addEventListener('click', (e) => this.withdraw(b.dataset.out!, shiftN(e, this.v.mats?.[b.dataset.out!] ?? this.v.items[b.dataset.out!] ?? 0))));
    this.el.querySelector('[data-allin]')?.addEventListener('click', () => void this.depositAll());
    this.el.querySelectorAll<HTMLElement>('[data-m]').forEach((b) => b.addEventListener('click', () => {
      const m = b.dataset.m!;
      if (m === 'all') this.moveMarks(this.host.marks());
      else if (m === '-all') this.moveMarks(-this.v.marks);
      else if (m === 'amt' || m === '-amt') { if (this.amount) this.moveMarks(m === 'amt' ? Math.min(this.amount, this.host.marks()) : -Math.min(this.amount, this.v.marks)); }
      else this.moveMarks(Number(m));
    }));
    this.el.querySelector('[data-close]')?.addEventListener('click', () => this.close());
  }
}
