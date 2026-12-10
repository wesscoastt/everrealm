import { COMMON_STYLES, hairChoices } from '../data/hairStyles';
import { OPT, DYEABLE, FACIAL, BROWS, EYE_SHAPES, TOPS, LEGS, SHOES, AGES } from '../data/lookOptions';
import { RACES, raceOf, raceOpen, suitRace, type Race } from '../data/peoples';
import type { Appearance } from '../entities/humanoid';
import { StoreShowcase } from './StoreShowcase';
import { PETS } from '../data/pets';
import { COSTUMES } from '../data/costumes';
import { ORIGINS, originById } from '../data/origins';
import { CAPE_DESIGNS, type CapeDesign } from '../data/capes';
import { CALLINGS, CallingId } from '../data/classes';
import { callingCard } from './callingCard';
import { drawFace } from './skin';
import { PROLOGUE } from '../data/prologue';
import './frontend.css';
import { accountSafety, changePassword, currentAccount, isDevAccount, makeRecoveryCodes, NEED_CODE, signOutOthers, storeCatalog, storeCheckout, storeClaim, storeOwned, storeTokens, renamesFree, twoStepKey, twoStepOff, twoStepOn, type StoreItem } from '../net/Account';
import { ITEMS } from '../data/items';
import { newsHtml } from '../data/whatsNew';

// The screens around the game: character select (the main menu), the character creator, and the
// arrival intro's captions. The 3D side (who stands in the scene, where the camera is) belongs to
// Game; this module is DOM only and talks to Game through FrontCtx.

export interface CharSummary {
  id: string;
  name: string;
  look: Appearance;
  /** As they stand: armour and its dyes over their own look (what the character list shows). */
  worn?: Appearance;
  /** Null for characters made before origins existed. */
  origin: string | null;
  /** Character level: the fighting (Melee) level, 1 to 100. */
  level: number;
  /** Total of all skill levels. */
  total: number;
  /** The calling's name (Warden, Wizard...). */
  calling: string;
  /** Region the character last stood in. */
  place: string;
  playTime: number;
  /** Festival dye colours this character has unlocked for the wardrobe. */
  dyes?: string[];
  /** Festival hats this character has unlocked (data/seasons.ts). */
  hats?: string[];
  /** Cloak designs this character has unlocked (data/capes.ts). */
  capes?: string[];
  /** Costumes this character has unlocked (data/costumes.ts). */
  costumes?: string[];
  /** Pets this character has (data/pets.ts). */
  pets?: string[];
}

export interface FrontCtx {
  characters(): CharSummary[];
  maxCharacters: number;
  selected(): string | null;
  /** Show this character in the scene (null: nobody, just the vale). */
  select(id: string | null): void;
  enter(id: string): void;
  deleteCharacter(id: string): void;
  /** Spends a name change token on a character: null when done, or why not. */
  renameCharacter(id: string, to: string): Promise<string | null>;
  create(name: string, look: Appearance, origin: string, calling: CallingId): void;
  /** Save a new look for an existing character. */
  restyle(id: string, look: Appearance): void;
  /** The creator's model (null removes it). */
  preview(look: Appearance | null): void;
  creatorView(view: 'body' | 'face'): void;
  spin(radians: number): void;
  realmUrl: string | null;
  /** The signed-in account's name on this realm, if any. */
  account(): string | null;
  /** The game's renderer, for the store's windows (each item drawn as the game draws it). */
  renderer(): import('three').WebGLRenderer;
  signIn(user: string, pass: string, create: boolean, code?: string): Promise<string | null>;
  /** A forgotten password: an account's recovery code sets a new one, and signs in. */
  recover(user: string, code: string, pass: string): Promise<string | null>;
  signOut(): Promise<void>;
  openSettings(): void;
  sfx(n: 'click' | 'open' | 'close'): void;
  skipIntro(): void;
}

type StoreSort = 'featured' | 'low' | 'high' | 'new' | 'name';
type HomeTab = 'start' | 'world' | 'callings' | 'homes' | 'together' | 'new' | 'store';
const HOME_TABS: [HomeTab, string][] = [['world', 'The World'], ['callings', 'Callings'], ['homes', 'Homes'], ['together', 'Together'], ['new', 'What\'s new'], ['store', 'Store']];
/** The front page's words: a short pitch, then a page for each part of the game. */
const HOME_PAGES: Record<HomeTab, string> = {
  store: `<h2>The Everrealm store</h2>
    <p>Looks, never strength. Every mount here runs at the same pace as the one you buy for three hundred marks in Ansbury; nothing here makes anyone hit harder, level faster or skip a step. What you buy keeps the realm's lights on.</p>
    <div class="st-safe"><b>Paying safely.</b> You pay on Stripe's own page; your card never touches Everrealm. What you bought comes to every character on your account the next time you enter the world, once the payment has gone through.</div>
    <div id="hm-store" class="st-grid"><p class="st-wait">Asking the realm what's for sale…</p></div>
    <p class="st-legal">Buying means you agree to the <a href="${import.meta.env.BASE_URL}legal/terms.html" target="_blank" rel="noopener">terms of sale</a>. What you see is what you get, so <a href="${import.meta.env.BASE_URL}legal/refunds.html" target="_blank" rel="noopener">all sales are final</a>, unless an item doesn't arrive or work, or your card was used without your permission. <a href="${import.meta.env.BASE_URL}legal/privacy.html" target="_blank" rel="noopener">Privacy</a> · <a href="${import.meta.env.BASE_URL}legal/contact.html" target="_blank" rel="noopener">Contact</a></p>`,
  start: `<h2>A whole realm to wander</h2>
    <p>Step off the Charter Post in Hollin Ford with a few marks and a long road ahead. Fish the Wend, work the forge, take a house on the Ford road, and ride out to Ansbury, the coast and the high country beyond.</p>
    <p>When the world bosses rise, everyone nearby fights together. When the fair comes to town, everyone dances.</p>`,
  world: `<h2>The Charter Counties</h2>
    <p>Ten regions in one seamless world, from the green vale of Hollindale to the walled capital of Ansbury, the fishing harbours of the Fleet Coast, the dark trees of Hagworm Wood, the red mines of the Raddle Barrens, the snow of the Scarth Highlands, the Gannet Cliffs, the drowned Wrath Levels, Tolmen Moor, and the island of Inkholm across the water.</p>
    <ul><li>Dungeons, delves and caves to clear with friends</li><li>World bosses on a schedule the whole realm shares</li><li>Seven festivals on the real calendar</li><li>Horses, Charter Posts and waymarks to get you there</li></ul>`,
  callings: `<h2>Eight callings</h2>
    <ul><li><b>Warden.</b> Shield and steadiness. Soak the blow and hold the line.</li><li><b>Reaver.</b> Close-in fury. Bleed them, leap in, and live off the fight.</li><li><b>Kindler.</b> Fire from a distance. Build heat, then call down a star.</li><li><b>Pathfinder.</b> Arrows and quick feet. Mark your prey and step behind it.</li><li><b>Wizard.</b> Frost and the old words. Chill them, freeze them, and crack them open.</li><li><b>Mender.</b> Lamplight and wards. Keep the rest standing, and save your Grace for the Mend that reaches everyone.</li><li><b>Gravecaller.</b> Curses and the borrowed dead. Wither them, drink from them, and pay for the rest in blood.</li><li><b>Prowler.</b> Openings and the knife. Strike from behind, slip away, and end it in one cut.</li></ul>
    <p>A calling is for life. Each has three talent trees, one for each way of playing it, and from level 25 a master of another calling will teach you one of their skills.</p>`,
  homes: `<h2>A place of your own</h2>
    <p>Buy Wendside Cottage, or lease a lot from the Charter and have the Ansbury builders raise a house to your plans: size, storeys, stone or timber, thatch or slate.</p>
    <ul><li>Furnish every room, or make the furniture yourself at the joiner's bench</li><li>Sleep in your own bed to wake well rested</li><li>Invite friends round to see what you've done with it</li></ul>`,
  together: `<h2>Better with friends</h2>
    <ul><li>Groups, with a bonus for playing side by side</li><li>Guilds with ranks, a roster and their own chat</li><li>Friends lists and whispers</li><li>Trading, and one bank vault for all your characters</li><li>Shared events and world bosses, with a medal for everyone who helped</li></ul>`,
  new: `<h2>What's new</h2>${newsHtml(2)}
    <p>Everrealm is in early access: new regions, dungeons and story chapters are on the way.</p>`,
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[c]!));
const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];

type Tab = 'origin' | 'calling' | 'body' | 'face' | 'hair' | 'outfit' | 'gear';
const TAB_NAME: Record<Tab, string> = { origin: 'Origin', calling: 'Calling', body: 'Body', face: 'Face', hair: 'Hair', outfit: 'Outfit', gear: 'Gear' };
export const HATS: [string, Appearance['hat']][] = [['None', 'none'], ['Hood', 'hood'], ['Cap', 'cap'], ['Kerchief', 'kerchief'], ['Wide hat', 'wide'], ['Straw hat', 'straw'], ['Beret', 'beret'], ['Circlet', 'circlet'], ['Mail coif', 'coif'], ['Headband', 'band'], ['Top hat', 'tophat'], ['Mourning veil', 'veil']];
/** Festival hats: in the list only for a character that has unlocked them. */
export const FEST_HATS: [string, Appearance['hat']][] = [["Fool's cap", 'fool'], ['Garland', 'garland'], ['Antlers', 'antlers'], ['Harvest crown', 'sheaf'], ['Turnip lantern', 'turnip'], ['Pumpkin head', 'pumpkin'], ['Goose Fair hat', 'feathered'], ['Bobble hat', 'bobble'], ['Corsair’s tricorn', 'tricorn'], ['Regatta helm', 'horned']];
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

function randomLook(): Appearance {
  const hat = Math.random() < 0.3 ? pick(HATS)[1] : 'none';
  const frame = Math.random() < 0.5 ? 'f' : 'm';
  return {
    frame, facial: frame === 'm' && Math.random() < 0.45 ? 1 + Math.floor(Math.random() * 8) : 0,
    brows: Math.floor(Math.random() * 4), freckles: Math.random() < 0.2, scar: Math.random() < 0.1,
    paint: Math.random() < 0.08 ? pick(OPT.paint.slice(1)) : null, earring: Math.random() < 0.25 ? pick(OPT.earring.slice(1)) : null,
    top: Math.floor(Math.random() * TOPS.length), shirt: pick(OPT.shirt), legs: Math.floor(Math.random() * LEGS.length), hose: pick(OPT.hose),
    shoes: Math.floor(Math.random() * SHOES.length), gloves: Math.random() < 0.3 ? pick(OPT.gloves.slice(1)) : null, belt: pick(OPT.belt),
    skin: pick(OPT.skin), hair: pick(OPT.hair), hairStyle: Math.floor(Math.random() * COMMON_STYLES), eyes: pick(OPT.eyes),
    tunic: pick(OPT.tunic), trim: pick(OPT.trim), trousers: pick(OPT.trousers), boots: pick(OPT.boots),
    cape: ((c) => (c === 'none' ? null : c))(pick(OPT.cape)),
    lashes: frame === 'f' ? Math.random() < 0.8 : Math.random() < 0.2,
    build: Math.round((0.88 + Math.random() * 0.26) * 100) / 100, height: Math.round((0.92 + Math.random() * 0.14) * 100) / 100,
    age: pick(AGES)[1], hat, hatColor: pick(OPT.hatColor), shoulderPads: Math.random() < 0.2 ? pick(PADS)[1] : null,
  };
}

const playTime = (s: number) => {
  const m = Math.floor(s / 60);
  return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`;
};

export class Frontend {
  private root: HTMLElement;
  private screen: 'none' | 'home' | 'select' | 'creator' | 'intro' | 'prologue' = 'none';
  private homeTab: HomeTab = 'start';
  /** Players in the world on the chosen realm (null: not asked yet, or no realm). */
  private realmOnline: number | null = null;
  private look = defaultLook();
  private origin = ORIGINS[0].id;
  private calling: CallingId = 'warden';
  private tab: Tab = 'origin';
  /** The character whose look is being changed (null when making a new one). */
  private editing: CharSummary | null = null;
  private name = '';
  private view: 'body' | 'face' = 'body';
  private realmState: 'offline' | 'checking' | 'up' | 'down' = 'offline';

  constructor(private ctx: FrontCtx, host: HTMLElement) {
    this.root = document.createElement('div');
    this.root.className = 'fe-root';
    host.append(this.root);
    window.addEventListener('keydown', (e) => this.key(e));
  }

  get active(): string { return this.screen; }

  hide(): void {
    this.screen = 'none';
    this.root.innerHTML = '';
  }

  // ------------------------------------------------------------------ Front page
  /** The front page: what Everrealm is, and the way in. The live vale stands behind it. */
  showHome(tab: HomeTab = this.homeTab): void {
    this.screen = 'home';
    this.homeTab = tab;
    const realm = this.ctx.realmUrl;
    if (realm && this.realmOnline === null) this.askOnline(realm);
    const status = realm
      ? `<span class="dot ${this.realmOnline === null ? 'checking' : this.realmOnline >= 0 ? 'up' : 'down'}"></span>${this.realmOnline === null ? 'Finding the realm…' : this.realmOnline < 0 ? 'The realm isn\'t answering' : this.realmOnline === 0 ? 'The realm is open' : `${this.realmOnline} in the world now`}`
      : '<span class="dot offline"></span>Playing offline, in this browser';
    const nav = HOME_TABS.map(([id, label]) => `<button class="hn ${id === tab ? 'sel' : ''}" data-h="${id}">${label}</button>`).join('');
    this.root.innerHTML = `<div class="fe fe-home">
      <header class="hm-top"><div class="hm-mark"><div class="gem"></div><b>EVER<span>REALM</span></b></div><nav>${nav}</nav><button class="btn hm-playsm" data-a="play">Play now</button></header>
      <section class="hm-card${tab === 'start' ? '' : ' compact'}">
        <div class="hm-brand"><div class="gem"></div><h1>EVER<span>REALM</span></h1><div class="hm-ea">Early Access</div></div>
        <div class="hm-body">${HOME_PAGES[tab]}</div>
        <button class="btn big hm-play" data-a="play">▶ Play now</button>
        <div class="hm-realm">${status}</div>
        <p class="hm-small">Free in your browser · Nothing to download · No pay-to-win, ever</p>
      </section>
      <nav class="fe-foot"><button class="link" data-a="settings">Settings</button><button class="link" data-a="credits">Credits</button></nav>
    </div>`;
    this.root.querySelectorAll<HTMLElement>('[data-h]').forEach((b) => b.addEventListener('click', () => { this.ctx.sfx('click'); this.showHome(b.dataset.h as HomeTab); }));
    if (tab === 'store') void this.fillStore();
    this.root.querySelectorAll<HTMLElement>('[data-a]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.a === 'play') { this.ctx.sfx('click'); this.showSelect(); } else this.act(b.dataset.a!, null);
    }));
  }

  /** Back from the payment page: a word of thanks, or of nothing having happened. */
  private storeNote = ((): string => {
    try {
      const q = new URLSearchParams(location.search).get('store');
      if (q === 'thanks') return 'Thank you. Once the payment has gone through, what you bought comes to your characters the next time you enter the world.';
      if (q === 'cancelled') return 'Nothing was bought, and nothing was charged.';
    } catch { /* no address */ }
    return '';
  })();

  /** The store's goods from the realm, each with what's in it, its price and the way to buy. */
  /** The store's section on show, and its windows. */
  private storeCat = 'all';
  /** How the goods are ordered, what's typed in the search, and whether what you own is left out. */
  private storeSort: StoreSort = 'featured';
  private storeFind = '';
  private storeHideOwned = false;
  private showcase: StoreShowcase | null = null;
  private async fillStore(): Promise<void> {
    const box = this.root.querySelector('#hm-store');
    if (!box) return;
    const cat = await storeCatalog();
    if (this.homeTab !== 'store' || !box.isConnected) return;
    if (!cat) { box.innerHTML = '<p class="st-wait">The store lives on the online realm, and the realm isn\'t answering just now.</p>'; return; }
    const signed = !!currentAccount();
    const view = (it: StoreItem) => `<canvas class="st-view" data-view="${esc(it.items.join(','))}"></canvas>`;
    const kind = (id: string) => (ITEMS[id]?.mount ? 'Mount' : ITEMS[id]?.pet ? 'Pet' : ITEMS[id]?.costume ? 'Costume' : ITEMS[id]?.capeDesign ? 'Cloak' : 'Item');
    const owned = new Set((signed ? await storeOwned() : null) ?? []);
    if (this.homeTab !== 'store' || !box.isConnected) return;
    const has = (it: StoreItem) => !it.tokens && it.items.every((id) => owned.has(id));
    const tokens = storeTokens();
    // A token's card (a name or race change): a use, not a thing, so a sign in place of the model, and how many you hold
    const tokenCard = (it: StoreItem, i: number) => { const k = Object.keys(it.tokens!)[0], n = signed ? tokens[k] ?? 0 : 0; return `<div class="st-card st-token" ${data(it, i)}><div class="st-view st-sign"><b>${k === 'name' ? 'Aa' : '    const has = (it: StoreItem) => it.items.every((id) => owned.has(id));#10022;'}</b></div><div class="st-h"><b>${esc(it.name)}</b>${n ? `<span class="st-own">You have ${n}</span>` : ''}<span class="st-price">US$${(it.price / 100).toFixed(2)}</span></div>
      <p>${esc(it.blurb)}</p>
      <small class="st-kind">A token · ${it.soon ? esc(it.soon) : 'spent from the character list, on any of your characters'}</small>
      <button class="btn" data-buy="${it.id}"${cat.open && !it.soon ? '' : ' disabled'}>${it.soon ? 'With Serra' : cat.open ? (signed ? 'Buy' : 'Sign in to buy') : 'Opening soon'}</button></div>`; };
    const data = (it: StoreItem, i: number) => `data-sku="${esc(it.id)}" data-cat="${esc(it.cat ?? '')}" data-i="${i}"${has(it) ? ' data-owned="1"' : ''}`;
    const mine = (it: StoreItem) => (has(it) ? '<span class="st-own">Yours</span>' : '');
    const card = (it: StoreItem, i: number) => it.tokens ? tokenCard(it, i) : it.price === 0 ? `<div class="st-card st-free" ${data(it, i)}>${view(it)}<div class="st-h"><b>${esc(it.name)}</b>${mine(it)}<span class="st-price">Free</span></div>
      <p>${esc(it.blurb)}</p>
      <button class="btn" data-claim="${it.id}"${has(it) ? ' disabled' : ''}>${has(it) ? 'Already yours' : signed ? 'Claim for free' : 'Sign in to claim'}</button></div>` : `<div class="st-card" ${data(it, i)}>${view(it)}<div class="st-h"><b>${esc(it.name)}</b>${mine(it)}<span class="st-price">US$${(it.price / 100).toFixed(2)}</span></div>
      <p>${esc(it.blurb)}</p>
      ${it.items.length > 1 ? `<ul>${it.items.map((id) => `<li><i>${kind(id)}</i> ${esc(ITEMS[id]?.name ?? id)}</li>`).join('')}</ul>` : `<small class="st-kind">${kind(it.items[0])} · yours on every character</small>`}
      <button class="btn" data-buy="${it.id}"${cat.open && !has(it) ? '' : ' disabled'}>${has(it) ? 'Already yours' : cat.open ? (signed ? 'Buy' : 'Sign in to buy') : 'Opening soon'}</button></div>`;
    const sections: [string, string][] = [['all', 'Everything'], ['costumes', 'Costumes'], ['mounts', 'Mounts'], ['pets', 'Pets'], ['bundles', 'Bundles'], ['services', 'Name and race']];
    const count = (k: string) => cat.items.filter((i) => k === 'all' || i.cat === k).length;
    const tabs = `<div class="st-tabs">${sections.filter(([k]) => k === 'all' || count(k)).map(([k, t]) => `<button class="st-tab${k === this.storeCat ? ' on' : ''}" data-scat="${k}">${t} <span>${count(k)}</span></button>`).join('')}</div>`;
    const sorts: [StoreSort, string][] = [['featured', 'Featured'], ['low', 'Price: low to high'], ['high', 'Price: high to low'], ['new', 'Newest'], ['name', 'Name']];
    const tools = `<div class="st-tools">
      <input class="st-find" type="search" placeholder="Search the store" aria-label="Search the store" value="${esc(this.storeFind)}">
      <label class="st-sort">Sort <select aria-label="Sort the store">${sorts.map(([k, t]) => `<option value="${k}"${k === this.storeSort ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      ${signed && owned.size ? `<label class="st-hide"><input type="checkbox"${this.storeHideOwned ? ' checked' : ''}> Hide what I own</label>` : ''}
    </div>`;
    this.showcase?.clear();
    box.innerHTML = tabs + tools + (this.storeNote ? `<div class="st-note">${esc(this.storeNote)}</div>` : '') + cat.items.map(card).join('') + '<p class="st-none" hidden>Nothing in the store matches that.</p>' + (cat.open ? '' : '<p class="st-wait">The store isn\'t taking payments yet. Everything here is what it will sell.</p>');
    // Featured: free first, then the bundles (the best value), the costumes, the mounts, the pets, the rest; dearest first in each
    const rank: Record<string, number> = { bundles: 1, costumes: 2, mounts: 3, pets: 4, services: 5 };
    const byId = new Map(cat.items.map((it, i) => [it.id, { it, i }]));
    const order = () => {
      const cards = [...box.querySelectorAll<HTMLElement>('.st-card')];
      const q = this.storeFind.trim().toLowerCase();
      let any = false;
      for (const c of cards) {
        const { it } = byId.get(c.dataset.sku!)!;
        const show = (this.storeCat === 'all' || it.cat === this.storeCat)
          && (!q || `${it.name} ${it.blurb} ${it.items.map((id) => ITEMS[id]?.name ?? '').join(' ')}`.toLowerCase().includes(q))
          && !(this.storeHideOwned && c.dataset.owned);
        c.hidden = !show;
        any ||= show;
      }
      const key = (c: HTMLElement) => byId.get(c.dataset.sku!)!;
      cards.sort((a, b) => {
        const A = key(a), Bk = key(b);
        switch (this.storeSort) {
          case 'low': return A.it.price - Bk.it.price || A.i - Bk.i;
          case 'high': return Bk.it.price - A.it.price || A.i - Bk.i;
          case 'new': return Bk.i - A.i; // (the catalog lists the goods in the order they came in)
          case 'name': return A.it.name.localeCompare(Bk.it.name);
          default: return (A.it.price === 0 ? 0 : rank[A.it.cat ?? ''] ?? 4) - (Bk.it.price === 0 ? 0 : rank[Bk.it.cat ?? ''] ?? 4) || Bk.it.price - A.it.price || A.i - Bk.i;
        }
      });
      const none = box.querySelector<HTMLElement>('.st-none')!;
      for (const c of cards) box.insertBefore(c, none);
      none.hidden = any;
    };
    order();
    box.querySelectorAll<HTMLButtonElement>('[data-scat]').forEach((b) => b.addEventListener('click', () => {
      this.ctx.sfx('click');
      this.storeCat = b.dataset.scat!;
      box.querySelectorAll('.st-tab').forEach((t) => t.classList.toggle('on', t === b));
      order();
    }));
    box.querySelector<HTMLInputElement>('.st-find')!.addEventListener('input', (e) => { this.storeFind = (e.target as HTMLInputElement).value; order(); });
    box.querySelector<HTMLSelectElement>('.st-sort select')!.addEventListener('change', (e) => { this.storeSort = (e.target as HTMLSelectElement).value as StoreSort; order(); });
    box.querySelector<HTMLInputElement>('.st-hide input')?.addEventListener('change', (e) => { this.storeHideOwned = (e.target as HTMLInputElement).checked; order(); });
    // Each card's window: the model itself, turning while the pointer is on the card
    this.showcase ??= new StoreShowcase(this.ctx.renderer());
    // Costumes and cloaks shown on the character you have chosen, so you see them on yourself
    const me = this.ctx.characters().find((c) => c.id === this.ctx.selected());
    this.showcase.setWearer(me?.worn ?? me?.look ?? null);
    box.querySelectorAll<HTMLCanvasElement>('canvas[data-view]').forEach((cv) => this.showcase!.attach(cv, cv.dataset.view!, cv.closest('.st-card') as HTMLElement));
    box.querySelectorAll<HTMLButtonElement>('[data-claim]').forEach((b) => b.addEventListener('click', async () => {
      if (b.disabled) return;
      this.ctx.sfx('click');
      if (!currentAccount()) { this.showSelect(); return; }
      b.disabled = true; b.textContent = 'Claiming…';
      const r = await storeClaim(b.dataset.claim!);
      if (r.ok) { b.textContent = r.again ? 'Already yours' : 'Claimed: she\'ll be waiting in your pack'; return; }
      b.disabled = false; b.textContent = 'Claim for free';
      const note = document.createElement('p'); note.className = 'st-err'; note.textContent = r.error ?? 'Something went wrong.';
      b.after(note);
    }));
    box.querySelectorAll<HTMLButtonElement>('[data-buy]').forEach((b) => b.addEventListener('click', async () => {
      if (b.disabled) return;
      this.ctx.sfx('click');
      if (!currentAccount()) { this.showSelect(); return; }
      b.disabled = true; b.textContent = 'Opening the payment page…';
      const r = await storeCheckout(b.dataset.buy!);
      if (r.url) { location.href = r.url; return; }
      b.disabled = false; b.textContent = 'Buy';
      const note = document.createElement('p'); note.className = 'st-err'; note.textContent = r.error ?? 'Something went wrong. Nothing was charged.';
      b.after(note);
    }));
  }

  /** How many are in the world on this realm (its /health page says), for the front page. */
  private askOnline(url: string): void {
    this.realmOnline = null;
    const base = url.replace(/^ws(s?):\/\//, 'http$1://').replace(/\/+$/, '');
    const done = (n: number) => { this.realmOnline = n; if (this.screen === 'home') this.showHome(); };
    const timer = setTimeout(() => done(-1), 6000);
    fetch(base + '/health').then((r) => r.json()).then((j: { online?: number }) => { clearTimeout(timer); done(typeof j.online === 'number' ? j.online : 0); }).catch(() => { clearTimeout(timer); done(-1); });
  }

  // ------------------------------------------------------------------ Character select
  showSelect(): void {
    this.screen = 'select';
    const chars = this.ctx.characters();
    let sel = this.ctx.selected();
    if (!chars.some((c) => c.id === sel)) { sel = chars[0]?.id ?? null; this.ctx.select(sel); }
    const cur = chars.find((c) => c.id === sel) ?? null;
    const full = chars.length >= this.ctx.maxCharacters;
    const realm = this.ctx.realmUrl;
    this.root.innerHTML = `<div class="fe fe-select">
      <div class="fe-brand"><div class="gem"></div><b>EVER<span>REALM</span></b><i class="ea">Early Access</i></div>
      <button class="link fe-back" data-a="home">‹ Front page</button>
      <div class="fe-right"><div class="fe-realm frame">
        <div><small>REALM</small><b>${realm ? 'Charter realm' : 'Hearth'}</b></div>
        <div class="st"><i class="dot ${realm ? this.realmState : 'offline'}"></i><span>${realm ? (isDevAccount() || import.meta.env.DEV ? esc(realm.replace(/^wss?:\/\//, '')) + (this.realmState === 'checking' ? ' · checking' : this.realmState === 'up' ? ' · reachable' : this.realmState === 'down' ? ' · not answering' : '') : this.realmState === 'down' ? 'Not answering' : this.realmState === 'checking' ? 'Checking…' : 'Online') : 'Offline · this browser'}</span></div>
        ${isDevAccount() || import.meta.env.DEV ? '<button class="btn ghost sm" data-a="realm">Change</button>' : ''}
        ${realm ? (this.ctx.account()
          ? `<div class="acct">Signed in as <b>${esc(this.ctx.account()!)}</b><span class="x"> · characters follow you to any device</span> <button class="link" data-a="safety">Account safety</button> · <button class="link" data-a="signout">Sign out</button></div>`
          : '<div class="acct"><button class="btn sm" data-a="signin">Sign in or create an account</button><small>Play the same characters on any PC or phone</small></div>') : ''}
      </div>
      </div>
      <aside class="fe-roster frame">
        <header><h3>Characters</h3><small>${chars.length} / ${this.ctx.maxCharacters}</small></header>
        <div class="list">${chars.length ? chars.map((c) => {
          const o = c.origin ? originById(c.origin) : null;
          return `<button class="card ${c.id === sel ? 'sel' : ''}" data-id="${c.id}"><canvas data-face="${c.id}"></canvas><span class="t"><b>${esc(c.name)}</b><small><em class="clv">Level ${c.level}</em> ${esc(c.calling)}${o ? ' · ' + esc(o.title) : ''}</small><small>${esc(c.place)} · ${playTime(c.playTime)}</small></span></button>`;
        }).join('') : '<p class="empty">No characters in this browser yet.</p>'}</div>
        <div class="row"><button class="btn ghost" data-a="new" ${full ? 'disabled' : ''}>${full ? 'All six slots are used' : 'Create new character'}</button></div>
        ${cur ? `<div class="row2"><button class="link" data-a="restyle">Change look</button>${currentAccount() ? '<button class="link" data-a="rename">Change name</button>' : ''}<button class="link danger" data-a="delete">Delete character</button></div>` : ''}
      </aside>
      <div class="fe-enter">${cur
        ? `<div class="who"><h2>${esc(cur.name)}</h2><p><b class="clv">Level ${cur.level} ${esc(cur.calling)}</b> · ${cur.origin ? `${esc(originById(cur.origin).title)} from ${esc(originById(cur.origin).place)} · ` : ''}${esc(cur.place)} · skills ${cur.total}</p></div><button class="btn big" data-a="enter">Enter world</button><small class="hint">Enter to play · arrows to choose</small>`
        : `<div class="who"><h2>Welcome to the Charter Counties</h2><p>Make a character to begin in Hollindale.</p></div><button class="btn big" data-a="new">Create a character</button>`}</div>
      <nav class="fe-foot"><button class="link" data-a="settings">Settings</button><button class="link" data-a="credits">Credits</button></nav>
      <div class="fe-ver">Early Access · ${realm ? 'online realm' : 'single-player'}</div>
    </div>`;
    this.root.querySelectorAll<HTMLCanvasElement>('canvas[data-face]').forEach((cv) => {
      const c = chars.find((x) => x.id === cv.dataset.face);
      if (c) drawFace(cv, c.look);
    });
    this.root.querySelectorAll<HTMLElement>('.card').forEach((b) => b.addEventListener('click', () => { this.ctx.sfx('click'); this.ctx.select(b.dataset.id!); this.showSelect(); }));
    // The picked character's card is always in view, in a long list or a narrow strip
    this.root.querySelector<HTMLElement>('.card.sel')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    this.root.querySelectorAll<HTMLElement>('[data-a]').forEach((b) => b.addEventListener('click', () => this.act(b.dataset.a!, cur)));
    if (realm && this.realmState === 'offline') this.checkRealm(realm);
  }

  private act(a: string, cur: CharSummary | null): void {
    this.ctx.sfx('click');
    if (a === 'enter' && cur) this.ctx.enter(cur.id);
    else if (a === 'new') this.showCreator();
    else if (a === 'restyle' && cur) this.showCreator(cur);
    else if (a === 'delete' && cur) this.confirmDelete(cur);
    else if (a === 'rename' && cur) void this.renameWindow(cur);
    else if (a === 'settings') this.ctx.openSettings();
    else if (a === 'home') this.showHome();
    else if (a === 'credits') this.credits();
    else if (a === 'realm') this.realmPicker();
    else if (a === 'signin') this.accountForm();
    else if (a === 'signout') void this.ctx.signOut().then(() => this.showSelect());
    else if (a === 'safety') void this.safetyPage();
  }

  private moveSelection(d: number): void {
    const chars = this.ctx.characters();
    if (!chars.length) return;
    const i = chars.findIndex((c) => c.id === this.ctx.selected());
    const next = chars[(i + d + chars.length) % chars.length];
    this.ctx.sfx('click');
    this.ctx.select(next.id);
    this.showSelect();
  }

  private modal(html: string, wire: (m: HTMLElement, close: () => void) => void): void {
    const m = document.createElement('div');
    m.className = 'fe-modal';
    m.innerHTML = `<div class="box frame">${html}</div>`;
    this.root.append(m);
    const close = () => { m.remove(); this.ctx.sfx('close'); };
    m.addEventListener('pointerdown', (e) => { if (e.target === m) close(); });
    wire(m, close);
    this.ctx.sfx('open');
  }

  /** A name change, for a token from the store: one of the account's characters takes a new name, and their friends,
   *  guild, mail, house and trades follow it (server.mjs /api/rename). */
  private async renameWindow(c: CharSummary): Promise<void> {
    await storeOwned(); // (what tokens the account has)
    const free = renamesFree(), have = storeTokens().name ?? 0;
    const can = free || have > 0;
    this.modal(`<header><h3>A new name for ${esc(c.name)}</h3></header><div class="body">
      <p>${esc(c.name)} keeps everything they have done and own. Their friends, guild, mail, house and trades follow the new name, and the old one is held for a month so nobody else can take it.</p>
      <p class="fe-tokens">${free ? 'As the realm’s keeper, you need no token.' : have ? `You have ${have} name change token${have === 1 ? '' : 's'}. This uses one.` : 'You have no name change token. There is one in the store.'}</p>
      <label>New name</label><input type="text" class="nn" maxlength="16" autocomplete="off" spellcheck="false" value="${esc(c.name)}"${can ? '' : ' disabled'}>
      <p class="fe-err" hidden></p>
      <div class="actions"><button class="btn ghost no">Keep the name</button>${can ? '<button class="btn yes" disabled>Change name</button>' : '<button class="btn shop">Go to the store</button>'}</div></div>`, (m, close) => {
      const inp = m.querySelector<HTMLInputElement>('.nn')!, err = m.querySelector<HTMLElement>('.fe-err')!;
      const yes = m.querySelector<HTMLButtonElement>('.yes');
      const taken = () => this.ctx.characters().filter((x) => x.id !== c.id).map((x) => x.name);
      const check = () => {
        const n = inp.value.trim().replace(/\s+/g, ' ');
        const problem = n === c.name ? null : nameProblem(n, taken());
        err.hidden = !problem; err.textContent = problem ?? '';
        if (yes) yes.disabled = !!problem || n === c.name;
      };
      inp.addEventListener('input', check);
      inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' && yes && !yes.disabled) yes.click(); if (e.key === 'Escape') close(); });
      m.querySelector('.no')!.addEventListener('click', close);
      m.querySelector('.shop')?.addEventListener('click', () => { close(); this.storeCat = 'services'; this.showHome('store'); });
      yes?.addEventListener('click', async () => {
        yes.disabled = true; yes.textContent = 'Changing…';
        const why = await this.ctx.renameCharacter(c.id, inp.value.trim().replace(/\s+/g, ' '));
        if (!why) { close(); this.ctx.sfx('click'); this.showSelect(); return; }
        err.hidden = false; err.textContent = why; yes.textContent = 'Change name'; yes.disabled = false;
      });
      setTimeout(() => { inp.focus(); inp.select(); }, 30);
    });
  }

  private confirmDelete(c: CharSummary): void {
    this.modal(`<header><h3>Delete ${esc(c.name)}?</h3></header><div class="body">
      <p>Everything ${esc(c.name)} has done goes with them: skills, pack, marks and quests. This can't be undone.</p>
      <label>Type the name to confirm</label><input type="text" class="cf" maxlength="16" autocomplete="off" spellcheck="false">
      <div class="actions"><button class="btn ghost no">Keep</button><button class="btn danger yes" disabled>Delete</button></div></div>`, (m, close) => {
      const inp = m.querySelector<HTMLInputElement>('.cf')!;
      const yes = m.querySelector<HTMLButtonElement>('.yes')!;
      inp.addEventListener('input', () => { yes.disabled = inp.value.trim().toLowerCase() !== c.name.toLowerCase(); });
      inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' && !yes.disabled) yes.click(); if (e.key === 'Escape') close(); });
      m.querySelector('.no')!.addEventListener('click', close);
      yes.addEventListener('click', () => { close(); this.ctx.deleteCharacter(c.id); this.showSelect(); });
      setTimeout(() => inp.focus(), 30);
    });
  }

  private credits(): void {
    this.modal(`<header><h3>Credits</h3></header><div class="body prose">
      <p><b>Everrealm</b> is an original browser RPG. The world, its people, the writing and the code were made for this project.</p>
      <p>The score is synthesised live in Web Audio: strings, a vowel-formant choir, horns, harp and drums, all built in code.</p>
      <p>Built with Three.js and Vite. Type in Pixelify Sans, Alegreya and Alegreya Sans, from Google Fonts.</p>
      <div class="actions"><button class="btn ghost ok">Close</button></div></div>`, (m, close) => m.querySelector('.ok')!.addEventListener('click', close));
  }

  /** Sign in, or make an account: a name and a password for this realm's server. */
  private accountForm(): void {
    this.modal(`<header><h3>Your account</h3></header><div class="body acct-form">
      <p class="note">An account keeps your characters on the realm's server, so you can sign in and carry on from any PC or phone.</p>
      <label>Account name</label><input type="text" class="u" maxlength="20" autocomplete="username" spellcheck="false" placeholder="3 to 20 letters, digits or _">
      <label>Password</label><input type="password" class="p" maxlength="200" autocomplete="current-password" placeholder="At least 8 characters">
      <div class="code-row" hidden><label>Code from your authenticator app</label><input type="text" class="c" maxlength="7" inputmode="numeric" autocomplete="one-time-code" placeholder="6 digits"></div>
      <p class="err"></p>
      <p class="forgot"><button class="link rec">Forgotten your password?</button></p>
      <div class="actions"><button class="btn ghost no">Cancel</button><button class="btn ghost mk">Create account</button><button class="btn in">Sign in</button></div></div>`, (m, close) => {
      const u = m.querySelector<HTMLInputElement>('.u')!, p = m.querySelector<HTMLInputElement>('.p')!, c = m.querySelector<HTMLInputElement>('.c')!, err = m.querySelector<HTMLElement>('.err')!;
      const row = m.querySelector<HTMLElement>('.code-row')!;
      const go = async (create: boolean) => {
        err.textContent = create ? 'Making the account…' : 'Signing in…';
        const e = await this.ctx.signIn(u.value.trim(), p.value, create, row.hidden ? undefined : c.value.trim());
        if (e === NEED_CODE) { row.hidden = false; err.textContent = e; c.focus(); return; }
        if (e) { err.textContent = e; return; }
        close();
        this.showSelect();
      };
      m.querySelector('.rec')!.addEventListener('click', () => { close(); this.recoverForm(u.value.trim()); });
      for (const i of [u, p, c]) i.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') void go(false); });
      m.querySelector('.in')!.addEventListener('click', () => void go(false));
      m.querySelector('.mk')!.addEventListener('click', () => void go(true));
      m.querySelector('.no')!.addEventListener('click', close);
      setTimeout(() => u.focus(), 30);
    });
  }

  /** Back in without the password: the account, one of its recovery codes, and a new password. */
  private recoverForm(user = ''): void {
    this.modal(`<header><h3>Forgotten your password</h3></header><div class="body acct-form">
      <p class="note">Use one of the recovery codes you saved when you made them under Account safety. Each code works once. Using one also turns off two-step sign-in, in case you've lost the phone, and signs your account out everywhere else.</p>
      <label>Account name</label><input type="text" class="u" maxlength="20" autocomplete="username" spellcheck="false" value="${esc(user)}">
      <label>Recovery code</label><input type="text" class="c" maxlength="12" autocomplete="off" spellcheck="false" placeholder="XXXX-XXXX">
      <label>New password</label><input type="password" class="p" maxlength="200" autocomplete="new-password" placeholder="At least 8 characters">
      <p class="err"></p>
      <p class="note small">No recovery codes saved? The realm keeps no email address for you, so write to us from the <a href="legal/contact.html" target="_blank" rel="noopener">contact page</a> with your account name and your characters' names.</p>
      <div class="actions"><button class="btn ghost no">Cancel</button><button class="btn go">Set the new password</button></div></div>`, (m, close) => {
      const q = (k: string) => m.querySelector<HTMLInputElement>(k)!, err = m.querySelector<HTMLElement>('.err')!;
      const go = async () => {
        err.textContent = 'Checking…';
        const e = await this.ctx.recover(q('.u').value.trim(), q('.c').value.trim(), q('.p').value);
        if (e) { err.textContent = e; return; }
        close();
        this.showSelect();
      };
      for (const k of ['.u', '.c', '.p']) q(k).addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') void go(); });
      m.querySelector('.go')!.addEventListener('click', () => void go());
      m.querySelector('.no')!.addEventListener('click', close);
      setTimeout(() => (user ? q('.c') : q('.u')).focus(), 30);
    });
  }

  /** Account safety: the password, two-step sign-in, recovery codes, and the other devices signed in. */
  private async safetyPage(): Promise<void> {
    const sf = await accountSafety();
    if (!sf) { this.showSelect(); return; }
    const day = (t: number | null) => (t ? new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : null);
    this.modal(`<header><h3>Account safety</h3></header><div class="body acct-form safety">
      <p class="note">Your account is a name and a password; the realm keeps no email address or payment details (the store's payments are Stripe's). Passwords are stored scrambled with scrypt, never as you typed them. A device that hasn't been used for 60 days is signed out on its own.</p>
      <section><h4>Password</h4><p>${sf.passChanged ? `Last changed ${day(sf.passChanged)}.` : `Set when the account was made${sf.created ? ', ' + day(sf.created) : ''}.`}</p>
        <button class="btn ghost sm" data-s="pass">Change password</button></section>
      <section><h4>Two-step sign-in</h4><p>${sf.twoStep ? '<b class="on">On.</b> Signing in asks for the code from your authenticator app as well as your password.' : 'Off. Turn it on and signing in also asks for a code from an authenticator app on your phone (Google Authenticator, Microsoft Authenticator, Authy, 1Password and others).'}</p>
        <button class="btn ghost sm" data-s="${sf.twoStep ? 'off' : 'on'}">${sf.twoStep ? 'Turn off' : 'Turn on'}</button></section>
      <section><h4>Recovery codes</h4><p>${sf.recoveryLeft ? `<b class="on">${sf.recoveryLeft} unused.</b> Each one lets you set a new password if you forget yours.` : 'None yet. Make some and keep them somewhere safe: they\'re the only way back in if you forget your password.'}</p>
        <button class="btn ghost sm" data-s="codes">${sf.recoveryLeft ? 'Make new codes' : 'Make recovery codes'}</button></section>
      <section><h4>Other devices</h4><p>${sf.otherSessions ? `Signed in on ${sf.otherSessions} other browser${sf.otherSessions === 1 ? '' : 's'} or device${sf.otherSessions === 1 ? '' : 's'}.` : 'Signed in here only.'}</p>
        ${sf.otherSessions ? '<button class="btn ghost sm" data-s="others">Sign out everywhere else</button>' : ''}</section>
      <div class="pane" hidden></div>
      <p class="err"></p>
      <div class="actions"><button class="btn ghost no">Close</button></div></div>`, (m, close) => {
      const pane = m.querySelector<HTMLElement>('.pane')!, err = m.querySelector<HTMLElement>('.err')!;
      const again = () => { close(); void this.safetyPage(); };
      const keys = (root: HTMLElement) => root.querySelectorAll('input').forEach((i) => i.addEventListener('keydown', (e) => e.stopPropagation()));
      const show = (html: string, wire: (q: (k: string) => HTMLInputElement) => void) => {
        pane.hidden = false; pane.innerHTML = html; err.textContent = '';
        keys(pane);
        wire((k) => pane.querySelector<HTMLInputElement>(k)!);
        pane.querySelector<HTMLInputElement>('input')?.focus();
      };
      m.querySelector('.no')!.addEventListener('click', close);
      m.querySelectorAll<HTMLButtonElement>('[data-s]').forEach((b) => b.addEventListener('click', async () => {
        this.ctx.sfx('click');
        switch (b.dataset.s) {
          case 'pass': show(`<label>Current password</label><input type="password" class="o" autocomplete="current-password">
            <label>New password</label><input type="password" class="n" autocomplete="new-password" placeholder="At least 8 characters">
            <div class="actions"><button class="btn go">Change it</button></div>`, (q) => pane.querySelector('.go')!.addEventListener('click', async () => {
              err.textContent = 'Changing…';
              const e = await changePassword(q('.o').value, q('.n').value);
              if (e) { err.textContent = e; return; }
              pane.innerHTML = '<p class="good">Changed. Every other device has been signed out; sign in there with the new password.</p>';
              err.textContent = '';
            })); break;
          case 'others': { const n = await signOutOthers(); if (typeof n === 'string') err.textContent = n; else again(); break; }
          case 'codes': show(`<label>Your password</label><input type="password" class="o" autocomplete="current-password">
            <div class="actions"><button class="btn go">Make the codes</button></div>`, (q) => pane.querySelector('.go')!.addEventListener('click', async () => {
              err.textContent = 'Making them…';
              const r = await makeRecoveryCodes(q('.o').value);
              if (typeof r === 'string') { err.textContent = r; return; }
              err.textContent = '';
              pane.innerHTML = `<p class="good">Save these now: they won't be shown again, and any codes you had before no longer work. Each works once.</p>
                <pre class="codes">${r.join('\n')}</pre><div class="actions"><button class="btn ghost cp">Copy them</button><button class="btn ghost dl">Save as a file</button></div>`;
              pane.querySelector('.cp')!.addEventListener('click', () => { void navigator.clipboard?.writeText(r.join('\n')); (pane.querySelector('.cp') as HTMLElement).textContent = 'Copied'; });
              pane.querySelector('.dl')!.addEventListener('click', () => {
                const a = document.createElement('a');
                a.href = URL.createObjectURL(new Blob([`Everrealm recovery codes for ${currentAccount()?.user ?? ''}\nEach works once.\n\n${r.join('\n')}\n`], { type: 'text/plain' }));
                a.download = 'everrealm-recovery-codes.txt'; a.click();
              });
            })); break;
          case 'on': show(`<label>Your password</label><input type="password" class="o" autocomplete="current-password">
            <div class="actions"><button class="btn go">Next</button></div>`, (q) => pane.querySelector('.go')!.addEventListener('click', async () => {
              err.textContent = 'Asking for a key…';
              const r = await twoStepKey(q('.o').value);
              if (typeof r === 'string') { err.textContent = r; return; }
              err.textContent = '';
              show(`<p>In your authenticator app, add an account and type in this key (or open the link on your phone):</p>
                <pre class="codes">${r.secret.replace(/(.{4})/g, '$1 ').trim()}</pre>
                <p class="small"><a href="${esc(r.uri)}">Open in an authenticator app</a></p>
                <label>Then type the six-digit code it shows</label><input type="text" class="c" maxlength="7" inputmode="numeric" autocomplete="one-time-code">
                <div class="actions"><button class="btn go2">Turn it on</button></div>`, (q2) => pane.querySelector('.go2')!.addEventListener('click', async () => {
                  err.textContent = 'Checking…';
                  const e = await twoStepOn(q2('.c').value.trim());
                  if (e) { err.textContent = e; return; }
                  again();
                }));
            })); break;
          case 'off': show(`<label>Your password</label><input type="password" class="o" autocomplete="current-password">
            <label>A code from your authenticator app</label><input type="text" class="c" maxlength="7" inputmode="numeric" autocomplete="one-time-code">
            <div class="actions"><button class="btn danger go">Turn it off</button></div>`, (q) => pane.querySelector('.go')!.addEventListener('click', async () => {
              err.textContent = 'Checking…';
              const e = await twoStepOff(q('.o').value, q('.c').value.trim());
              if (e) { err.textContent = e; return; }
              again();
            })); break;
        }
      }));
    });
  }

  private realmPicker(): void {
    const cur = this.ctx.realmUrl;
    const local = 'ws://127.0.0.1:8787';
    this.modal(`<header><h3>Choose a realm</h3></header><div class="body">
      <button class="realm ${!cur ? 'sel' : ''}" data-u=""><b>Hearth</b><small>Offline. Characters and progress stay in this browser.</small></button>
      <button class="realm ${cur === local ? 'sel' : ''}" data-u="${local}"><b>Local server</b><small>${local} · start it with <code>npm run server</code></small></button>
      <label>Another server</label><div class="nrow"><input type="text" class="url" placeholder="ws://host:8787" value="${cur && cur !== local ? esc(cur) : ''}" spellcheck="false"><button class="btn ghost sm go">Use</button></div>
      <p class="note">Online, you see other players and can chat. Each server keeps its own copy of your characters.</p>
      <div class="actions"><button class="btn ghost no">Cancel</button></div></div>`, (m, close) => {
      const use = (u: string) => {
        const q = new URLSearchParams(location.search);
        q.delete('online'); q.delete('server'); q.delete('offline');
        if (u) q.set('server', u); else q.set('offline', '');
        const s = q.toString();
        location.search = s ? '?' + s : '';
      };
      m.querySelectorAll<HTMLElement>('.realm').forEach((b) => b.addEventListener('click', () => use(b.dataset.u!)));
      const inp = m.querySelector<HTMLInputElement>('.url')!;
      inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') m.querySelector<HTMLElement>('.go')!.click(); });
      m.querySelector('.go')!.addEventListener('click', () => { const u = inp.value.trim(); if (/^wss?:\/\/\S+$/.test(u)) use(u); else inp.classList.add('bad'); });
      m.querySelector('.no')!.addEventListener('click', close);
    });
  }

  /** Opens and closes a socket to see whether the realm's server answers. */
  private checkRealm(url: string): void {
    this.realmState = 'checking';
    let done = false;
    const finish = (s: 'up' | 'down') => {
      if (done) return;
      done = true;
      this.realmState = s;
      if (this.screen === 'select') this.showSelect();
    };
    try {
      const ws = new WebSocket(url);
      ws.onopen = () => { finish('up'); ws.close(); };
      ws.onerror = () => finish('down');
      setTimeout(() => { finish('down'); try { ws.close(); } catch { /* already closed */ } }, 3500);
    } catch { finish('down'); }
  }

  // ------------------------------------------------------------------ Character creator
  /** Make a character, or (given one) change how an existing character looks. */
  showCreator(edit?: CharSummary): void {
    this.screen = 'creator';
    this.editing = edit ?? null;
    this.look = edit ? { ...edit.look } : defaultLook();
    this.origin = ORIGINS[0].id;
    this.calling = 'warden';
    this.tab = edit ? 'body' : 'origin';
    this.view = 'body';
    this.name = '';
    this.ctx.preview(this.look);
    this.ctx.creatorView('body');
    this.root.innerHTML = `<div class="fe fe-creator">
      <aside class="fe-steps frame"><header><h3>${edit ? `Change ${esc(edit.name)}'s look` : 'Create a character'}</h3></header>
        <div class="tabs">${(edit ? ['body', 'face', 'hair', 'outfit', 'gear'] as const : ['origin', 'calling', 'body', 'face', 'hair', 'outfit', 'gear'] as const).map((t) => `<button data-tab="${t}">${TAB_NAME[t]}</button>`).join('')}</div>
        <div class="pane"></div>
      </aside>
      <div class="fe-drag" title="Drag to turn"></div>
      <div class="fe-cam">
        <button class="btn ghost sm" data-v="body">Full</button><button class="btn ghost sm" data-v="face">Face</button><button class="btn ghost sm rand">Randomise</button>
      </div>
      <div class="fe-namebar frame">
        ${edit ? `<label>${esc(edit.name)}</label>` : '<label>NAME</label>'}
        <div class="nrow"${edit ? ' style="display:none"' : ''}><input type="text" class="nm" maxlength="16" autocomplete="off" spellcheck="false" placeholder="Your name"><button class="btn ghost sm dice" title="Suggest a name">Suggest</button></div>
        <div class="err"></div>
        <div class="actions"><button class="btn ghost back">Back</button><button class="btn go">${edit ? 'Save look' : 'Create character'}</button></div>
      </div>
    </div>`;
    const r = this.root;
    r.querySelectorAll<HTMLElement>('[data-tab]').forEach((b) => b.addEventListener('click', () => {
      this.ctx.sfx('click');
      const t = b.dataset.tab as Tab;
      this.tab = t;
      // Face and hair are easier to judge close up
      this.view = t === 'face' || t === 'hair' ? 'face' : 'body';
      this.ctx.creatorView(this.view);
      this.markCam();
      this.renderPane();
    }));
    r.querySelectorAll<HTMLElement>('[data-v]').forEach((b) => b.addEventListener('click', () => { this.view = b.dataset.v as 'body' | 'face'; this.ctx.creatorView(this.view); this.markCam(); }));
    r.querySelector('.rand')!.addEventListener('click', () => { this.ctx.sfx('click'); const race = raceOf(this.look); this.look = randomLook(); if (race !== 'human') { suitRace(this.look, race); const R = RACES[race], pk = (a: string[]) => a[Math.floor(Math.random() * a.length)]; this.look.skin = pk(R.skins!); this.look.hair = pk(R.hairs!); this.look.eyes = pk(R.eyes!); this.look.marks = Math.random() < 0.85 ? pk(R.marks!) : null; if (Math.random() < 0.4) this.look.hairStyle = R.styles![Math.floor(Math.random() * R.styles!.length)]; } this.ctx.preview(this.look); this.renderPane(); });
    const nm = r.querySelector<HTMLInputElement>('.nm')!;
    const err = r.querySelector<HTMLElement>('.err')!;
    const taken = () => this.ctx.characters().map((c) => c.name);
    nm.addEventListener('input', () => { this.name = nm.value; err.textContent = ''; nm.classList.remove('bad'); });
    nm.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') r.querySelector<HTMLElement>('.go')!.click(); });
    r.querySelector('.dice')!.addEventListener('click', () => {
      const free = NAMES.filter((n) => !taken().some((t) => t.toLowerCase() === n.toLowerCase()));
      nm.value = this.name = pick(free.length ? free : NAMES);
      err.textContent = ''; nm.classList.remove('bad');
    });
    r.querySelector('.back')!.addEventListener('click', () => { this.ctx.sfx('click'); this.ctx.preview(null); this.ctx.select(this.ctx.selected()); this.showSelect(); });
    r.querySelector('.go')!.addEventListener('click', () => {
      if (this.editing) { this.ctx.sfx('click'); this.ctx.restyle(this.editing.id, { ...this.look }); return; }
      const problem = nameProblem(this.name, taken());
      if (problem) { err.textContent = problem; nm.classList.add('bad'); nm.focus(); return; }
      this.ctx.sfx('click');
      this.ctx.create(this.name.trim(), { ...this.look }, this.origin, this.calling);
    });
    // Drag the empty middle of the screen to turn the model
    const drag = r.querySelector<HTMLElement>('.fe-drag')!;
    let lastX: number | null = null;
    drag.addEventListener('pointerdown', (e) => { lastX = e.clientX; drag.setPointerCapture(e.pointerId); });
    drag.addEventListener('pointermove', (e) => { if (lastX === null) return; this.ctx.spin((e.clientX - lastX) * 0.012); lastX = e.clientX; });
    drag.addEventListener('pointerup', () => { lastX = null; });
    drag.addEventListener('wheel', (e) => { e.preventDefault(); this.view = e.deltaY < 0 ? 'face' : 'body'; this.ctx.creatorView(this.view); this.markCam(); }, { passive: false });
    this.renderPane();
    this.markCam();
  }

  private markCam(): void {
    this.root.querySelectorAll<HTMLElement>('[data-v]').forEach((b) => b.classList.toggle('on', b.dataset.v === this.view));
  }

  private renderPane(): void {
    const pane = this.root.querySelector<HTMLElement>('.pane');
    if (!pane) return;
    this.root.querySelectorAll<HTMLElement>('[data-tab]').forEach((b) => b.classList.toggle('sel', b.dataset.tab === this.tab));
    const L = this.look;
    // Festival dyes join every cloth swatch, for the character that owns them
    const elfOwn = raceOf(L) === 'elf' ? ({ skin: RACES.elf.skins, hair: RACES.elf.hairs, eyes: RACES.elf.eyes } as Partial<Record<keyof typeof OPT, string[]>>) : {};
    const dyed = (k: keyof typeof OPT) => elfOwn[k] ?? (DYEABLE.has(k) && this.editing?.dyes?.length ? [...OPT[k], ...this.editing.dyes.filter((d) => !OPT[k].includes(d))] : OPT[k]);
    const sw = (k: keyof typeof OPT, cur: string | null | undefined) => `<div class="swatches">${dyed(k).map((v) => `<button class="sw ${(cur ?? 'none') === v ? 'sel' : ''}" style="background:${v === 'none' ? 'repeating-linear-gradient(45deg,#333 0 4px,#555 4px 8px)' : v}" data-k="${k}" data-v="${v}" title="${v === 'none' ? 'None' : ''}"></button>`).join('')}</div>`;
    const hats = [...HATS, ...FEST_HATS.filter(([, id]) => this.editing?.hats?.includes(id as string))];
    const costumes: [string, string | null][] = [['None', null], ...Object.values(COSTUMES).filter((c) => this.editing?.costumes?.includes(c.id) && (!c.frame || c.frame === (L.frame ?? 'm'))).map((c): [string, string] => [c.name, c.id])];
    const pets: [string, string | null][] = [['None', null], ...Object.values(PETS).filter((c) => this.editing?.pets?.includes(c.id)).map((c): [string, string] => [c.name, c.id])];
    // Cloak designs: plain, and whatever this character has collected
    const capes: [string, string | null][] = [['Plain', null], ...(Object.keys(CAPE_DESIGNS) as CapeDesign[]).filter((id) => this.editing?.capes?.includes(id)).map((id): [string, string] => [CAPE_DESIGNS[id].name.replace(/ cloak$/, ''), id])];
    const chips = (attr: string, items: [string, unknown][], cur: unknown) => `<div class="chips">${items.map(([t, v], i) => `<button class="chip ${cur === v ? 'sel' : ''}" data-${attr}="${i}">${t}</button>`).join('')}</div>`;
    // The race (data/peoples.ts): chosen once, when the character is made (after, only with a race change token)
    const raceRow = this.editing ? '' : `<label>RACE</label><div class="chips">${(['human', 'elf'] as Race[]).map((r) => `<button class="chip ${raceOf(L) === r ? 'sel' : ''}" data-race="${r}"${raceOpen(r) ? '' : ' disabled title="Elves come with Serra"'}>${RACES[r].name}${raceOpen(r) ? '' : ' · with Serra'}</button>`).join('')}</div><p class="lead">${esc(RACES[raceOf(L)].blurb)}</p>`;
    const slider = (k: 'build' | 'height', label: string, min: number, max: number, lo: string, hi: string) => `<label>${label}</label><div class="slide"><small>${lo}</small><input type="range" min="${min}" max="${max}" step="0.01" value="${L[k] ?? 1}" data-s="${k}"><small>${hi}</small></div>`;
    if (this.tab === 'origin') {
      pane.innerHTML = `${raceRow}<label>MALE OR FEMALE</label>${chips('frame', [['Male', 'm'], ['Female', 'f']], L.frame ?? 'm')}<p class="lead">Everyone in the Charter Counties comes from somewhere. Where did you grow up?</p>${ORIGINS.map((o) => `<button class="origin ${o.id === this.origin ? 'sel' : ''}" data-o="${o.id}"><span class="h"><b>${esc(o.title)}</b><small>${esc(o.place)} · ${esc(o.region)}</small></span><span class="d">${esc(o.blurb)}</span><span class="s">${esc(o.startText)}</span></button>`).join('')}`;
    } else if (this.tab === 'calling') {
      pane.innerHTML = `<p class="lead">How do you fight? No calling is stronger than another. It's for life, so choose the one you'd like to be: from level 25 a master of another calling will teach you a few of theirs.</p>${CALLINGS.map((c) => callingCard(c, c.id === this.calling)).join('')}`;
    } else if (this.tab === 'body') {
      pane.innerHTML = `<label>START FROM A LOOK</label><div class="chips">${PRESETS.map((p, i) => `<button class="chip" data-pre="${i}">${p.name}</button>`).join('')}</div><p class="lead">Clothes, hair and finish to start from, over your own body and face. Change anything after.</p><label>MALE OR FEMALE</label>${chips('frame', [['Male', 'm'], ['Female', 'f']], L.frame ?? 'm')}
        <label>SKIN</label>${sw('skin', L.skin)}
        ${slider('build', 'BUILD', 0.86, 1.16, 'Slight', 'Broad')}${slider('height', 'HEIGHT', 0.9, 1.08, 'Short', 'Tall')}
        <label>AGE</label>${chips('age', AGES, L.age)}`;
    } else if (this.tab === 'face') {
      pane.innerHTML = `<label>EYES</label>${sw('eyes', L.eyes)}${raceOf(L) === 'elf' ? `<label>SHIP-MARKS</label><div class="swatches">${['none', ...RACES.elf.marks!].map((v) => `<button class="sw mk ${(L.marks ?? 'none') === v ? 'sel' : ''}" style="background:${v === 'none' ? 'repeating-linear-gradient(45deg,#333 0 4px,#555 4px 8px)' : v}" data-mk="${v}"></button>`).join('')}</div>` : ''}
        <label>EYE SHAPE</label>${chips('eyesh', EYE_SHAPES.map((t, i) => [t, i]), L.eyeShape ?? 0)}
        <label>BROWS</label>${chips('brows', BROWS.map((t, i) => [t, i]), L.brows ?? 0)}
        <label>LIPS</label>${sw('lips', L.lips)}
        <label>DETAILS</label><div class="chips">${(['lashes', 'kohl', 'freckles', 'scar'] as const).map((k) => `<button class="chip ${L[k] ? 'sel' : ''}" data-t="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div>
        <label>FACE PAINT</label>${sw('paint', L.paint)}
        <label>EARRING</label>${sw('earring', L.earring)}
        <label>CHOKER</label>${sw('choker', L.choker)}`;
    } else if (this.tab === 'hair') {
      pane.innerHTML = `<label>STYLE</label>${chips('hs', hairChoices(L.race), L.hairStyle)}<label>COLOUR</label>${sw('hair', L.hair)}${L.hairStyle === 13 ? `<label>ROOTS</label>${sw('hairRoots', L.hairRoots ?? '#7fe05a')}` : ''}
        <label>FACIAL HAIR</label>${chips('facial', FACIAL.map((t, i) => [t, i]), L.facial ?? (L.beard ? 1 : 0))}`;
    } else if (this.tab === 'outfit') {
      pane.innerHTML = `<label>TOP</label>${chips('top', TOPS.map((t, i) => [t, i]), L.top ?? 0)}
        <label>MAIN CLOTH</label>${sw('tunic', L.tunic)}<label>SHIRT AND SLEEVES</label>${sw('shirt', L.shirt ?? null)}<label>TRIM</label>${sw('trim', L.trim)}
        <label>CLOAK</label>${sw('cape', L.cape)}${L.cape && capes.length > 1 ? `<label>CLOAK DESIGN</label>${chips('cdes', capes, L.capeDesign ?? null)}` : ''}<label>HIGH COLLAR</label>${sw('collar', L.collar)}<label>SHOULDERS</label>${chips('pad', PADS, L.shoulderPads ?? null)}`;
    } else {
      pane.innerHTML = `<label>LEGS</label>${chips('legs', LEGS.map((t, i) => [t, i]), L.legs ?? 0)}<label>TROUSERS</label>${sw('trousers', L.trousers)}
        ${L.legs === 1 || L.legs === 2 ? `<label>HOSE</label>${sw('hose', L.hose ?? null)}` : ''}
        <label>FOOTWEAR</label>${chips('shoes', SHOES.map((t, i) => [t, i]), L.shoes ?? 0)}${sw('boots', L.boots)}
        <label>GLOVES</label>${sw('gloves', L.gloves)}<label>BELT</label>${sw('belt', L.belt ?? '#3b2618')}
${pets.length > 1 ? `<label>PET</label>${chips('pet', pets, L.pet ?? null)}` : ''}${costumes.length > 1 ? `<label>COSTUME</label>${chips('cos', costumes, L.costume ?? null)}<p class="lead">Worn over your clothes and armour. Looks only.</p>` : ''}
        <label>HEADWEAR</label>${chips('hat', hats, L.hat ?? 'none')}${L.hat && L.hat !== 'none' && L.hat !== 'straw' && L.hat !== 'turnip' && L.hat !== 'pumpkin' ? sw('hatColor', L.hatColor) : ''}`;
    }
    const changed = () => { this.ctx.sfx('click'); this.ctx.preview(this.look); this.renderPane(); };
    pane.querySelectorAll<HTMLElement>('.sw[data-k]').forEach((b) => b.addEventListener('click', () => {
      const v = b.dataset.v === 'none' ? null : b.dataset.v!;
      (this.look as unknown as Record<string, unknown>)[b.dataset.k!] = v;
      changed();
    }));
    pane.querySelectorAll<HTMLElement>('[data-mk]').forEach((b) => b.addEventListener('click', () => { this.look.marks = b.dataset.mk === 'none' ? null : b.dataset.mk!; changed(); }));
    pane.querySelectorAll<HTMLElement>('[data-race]').forEach((b) => b.addEventListener('click', () => {
      const r = b.dataset.race as Race;
      if (!raceOpen(r) || r === raceOf(this.look)) return;
      suitRace(this.look, r);
      changed();
    }));
    pane.querySelectorAll<HTMLElement>('[data-calling]').forEach((b) => b.addEventListener('click', () => { this.calling = b.dataset.calling as CallingId; this.ctx.sfx('click'); this.renderPane(); }));
    pane.querySelectorAll<HTMLElement>('[data-o]').forEach((b) => b.addEventListener('click', () => { this.origin = b.dataset.o!; this.ctx.sfx('click'); this.renderPane(); }));
    pane.querySelectorAll<HTMLElement>('[data-age]').forEach((b) => b.addEventListener('click', () => { this.look.age = AGES[Number(b.dataset.age)][1]; changed(); }));
    pane.querySelectorAll<HTMLElement>('[data-hs]').forEach((b) => b.addEventListener('click', () => { this.look.hairStyle = Number(b.dataset.hs); changed(); }));
    const pickNum = (attr: string, key: 'facial' | 'brows' | 'eyeShape' | 'top' | 'legs' | 'shoes', items: unknown[]) => pane.querySelectorAll<HTMLElement>(`[data-${attr}]`).forEach((b) => b.addEventListener('click', () => {
      this.look[key] = Number(b.dataset[attr]);
      if (key === 'facial') this.look.beard = this.look.facial! > 0;
      void items; changed();
    }));
    pickNum('facial', 'facial', FACIAL); pickNum('brows', 'brows', BROWS); pickNum('eyesh', 'eyeShape', EYE_SHAPES); pickNum('top', 'top', TOPS); pickNum('legs', 'legs', LEGS); pickNum('shoes', 'shoes', SHOES);
    pane.querySelectorAll<HTMLElement>('[data-frame]').forEach((b) => b.addEventListener('click', () => {
      const f = Number(b.dataset.frame) === 1 ? 'f' : 'm';
      if (f === this.look.frame) return;
      this.look.frame = f;
      // A switch brings the usual look with it (hair, lashes, a beard), which can all be changed after
      if (f === 'f') { this.look.facial = 0; this.look.beard = false; this.look.lashes = true; if ([0, 2, 3, 9, 10].includes(this.look.hairStyle ?? 0)) this.look.hairStyle = 1; }
      else { this.look.lashes = false; if ([1, 4, 5, 6, 7, 11].includes(this.look.hairStyle ?? 0)) this.look.hairStyle = 0; }
      changed();
    }));
    pane.querySelectorAll<HTMLElement>('[data-pre]').forEach((b) => b.addEventListener('click', () => {
      // the preset's clothes and finish over this body and face: frame, skin, eyes, build, height, age,
      // a pet, a costume and a cloak design are never touched (nor anything worn from the game's armour)
      const p = { ...PRESETS[Number(b.dataset.pre)].look };
      if (this.look.frame === 'f') delete p.facial;
      Object.assign(this.look, p);
      if (p.facial === 0) this.look.beard = false;
      if (raceOf(this.look) !== 'human') suitRace(this.look, raceOf(this.look));
      changed();
    }));
    pane.querySelectorAll<HTMLElement>('[data-hat]').forEach((b) => b.addEventListener('click', () => { this.look.hat = hats[Number(b.dataset.hat)][1]; changed(); }));
    pane.querySelectorAll<HTMLElement>('[data-cdes]').forEach((b) => b.addEventListener('click', () => { this.look.capeDesign = capes[Number(b.dataset.cdes)][1]; changed(); }));
    pane.querySelectorAll<HTMLElement>('[data-pet]').forEach((b) => b.addEventListener('click', () => { this.look.pet = pets[Number(b.dataset.pet)][1]; changed(); }));
    pane.querySelectorAll<HTMLElement>('[data-cos]').forEach((b) => b.addEventListener('click', () => { this.look.costume = costumes[Number(b.dataset.cos)][1]; changed(); }));
    pane.querySelectorAll<HTMLElement>('[data-pad]').forEach((b) => b.addEventListener('click', () => { this.look.shoulderPads = PADS[Number(b.dataset.pad)][1]; changed(); }));
    pane.querySelectorAll<HTMLElement>('[data-t]').forEach((b) => b.addEventListener('click', () => { const k = b.dataset.t as 'lashes' | 'kohl' | 'freckles' | 'scar'; this.look[k] = !this.look[k]; changed(); }));
    pane.querySelectorAll<HTMLInputElement>('[data-s]').forEach((s) => s.addEventListener('input', () => {
      this.look[s.dataset.s as 'build' | 'height'] = Number(s.value);
      this.ctx.preview(this.look);
    }));
  }

  // ------------------------------------------------------------------ Intro
  /** The storybook prologue: painted pages of the land, one after another; done() when it ends or is skipped. */
  showPrologue(done: () => void): void {
    this.screen = 'prologue';
    let i = -1, timer = 0;
    const finish = () => { if (this.screen !== 'prologue') return; window.clearTimeout(timer); this.prologueNext = null; done(); };
    const next = () => {
      if (this.screen !== 'prologue') return;
      window.clearTimeout(timer);
      if (++i >= PROLOGUE.length) { finish(); return; }
      const p = PROLOGUE[i];
      const page = document.createElement('div');
      page.className = 'pg' + (i % 2 ? ' left' : '');
      page.innerHTML = `<div class="pic" style="background-image:url('${p.img}')"></div><div class="band"><div class="k">${esc(p.kicker)}</div><p>${esc(p.text)}</p></div>`;
      const book = this.root.querySelector('.fe-book');
      book?.querySelectorAll('.pg').forEach((o) => { o.classList.add('out'); window.setTimeout(() => o.remove(), 1400); });
      book?.append(page);
      requestAnimationFrame(() => page.classList.add('in'));
      this.ctx.sfx('click');
      timer = window.setTimeout(next, 4200 + p.text.length * 55);
    };
    this.prologueNext = next;
    this.prologueSkip = finish;
    this.root.innerHTML = `<div class="fe fe-prologue"><div class="fe-book"></div><button class="fe-skip">Skip <kbd>Esc</kbd></button><div class="fe-turn">Click or <kbd>Space</kbd> to turn the page</div></div>`;
    this.root.querySelector('.fe-skip')!.addEventListener('click', (e) => { e.stopPropagation(); finish(); });
    this.root.querySelector('.fe-prologue')!.addEventListener('click', () => next());
    next();
  }
  private prologueNext: (() => void) | null = null;
  private prologueSkip: (() => void) | null = null;

  showIntro(): void {
    this.screen = 'intro';
    this.root.innerHTML = `<div class="fe fe-intro"><div class="fe-fade"></div><button class="fe-skip">Skip <kbd>Space</kbd></button><div class="fe-cap"><div class="k"></div><p></p></div></div>`;
    this.root.querySelector('.fe-skip')!.addEventListener('click', () => this.ctx.skipIntro());
  }

  caption(kicker: string | undefined, text: string): void {
    const cap = this.root.querySelector<HTMLElement>('.fe-cap');
    if (!cap) return;
    cap.classList.remove('show');
    void cap.offsetWidth;
    cap.querySelector('.k')!.textContent = kicker ?? '';
    cap.querySelector('p')!.textContent = text;
    cap.classList.add('show');
  }

  /** 0 clear, 1 black. */
  fade(a: number): void {
    const f = this.root.querySelector<HTMLElement>('.fe-fade');
    if (f) f.style.opacity = String(a);
  }

  private key(e: KeyboardEvent): void {
    if (this.screen === 'none' || (e.target as HTMLElement)?.tagName === 'INPUT') return;
    if (this.root.querySelector('.fe-modal')) {
      if (e.key === 'Escape') this.root.querySelector<HTMLElement>('.fe-modal .no, .fe-modal .ok')?.click();
      return;
    }
    if (this.screen === 'prologue') {
      if (e.key === 'Escape') { e.preventDefault(); this.prologueSkip?.(); }
      else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); this.prologueNext?.(); }
      return;
    }
    if (this.screen === 'intro' && (e.key === ' ' || e.key === 'Escape' || e.key === 'Enter')) { e.preventDefault(); this.ctx.skipIntro(); }
    if (this.screen === 'home' && e.key === 'Enter') { e.preventDefault(); this.ctx.sfx('click'); this.showSelect(); return; }
    if (this.screen === 'select') {
      if (e.key === 'ArrowDown') { e.preventDefault(); this.moveSelection(1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); this.moveSelection(-1); }
      if (e.key === 'Enter') { const b = this.root.querySelector<HTMLElement>('[data-a="enter"]'); if (b) { e.preventDefault(); b.click(); } }
    }
    if (this.screen === 'creator' && e.key === 'Escape') this.root.querySelector<HTMLElement>('.back')?.click();
  }
}
