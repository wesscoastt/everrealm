import * as THREE from 'three';
import { LORE_BOOKS, type LoreBook } from '../data/lorebooks';
import { BINDINGS, MABEL } from '../data/lorebooks2';
import type { ReadStyle } from '../data/reading';
import type { SkillId } from '../data/items';
import { picture } from '../world/guildProps';
import type { GameApi } from './api';
import type { VoxelWorld } from '../world/VoxelWorld';
import { GW, heightAt } from '../world/terrain';
import { B } from '../world/blocks';

// Lore books in the world (data/lorebooks.ts): each lies open on a little stand by the place it's
// about. Read one and it goes into your library, the journal's Library page ("book:<id>").

export interface LoreHost {
  scene: THREE.Scene;
  voxels: VoxelWorld;
  player(): THREE.Vector3;
  api(): GameApi;
  flag(k: string): unknown;
  setFlag(k: string, v?: unknown): void;
  read(title: string, text: string, style: ReadStyle): void;
  /** You learnt something from it: what you got, in words. */
  learn(skill: SkillId): string;
  marks(n: number): void;
  /** Everything on a shelf's been found. */
  shelf(name: string): void;
  system(text: string): void;
  sound(name: 'open' | 'discover'): void;
  sparkle(at: THREE.Vector3): void;
}

export class LoreBooks {
  private shown = new Map<string, THREE.Group>();
  private glint = 0;

  constructor(private readonly host: LoreHost) {}

  get total(): number { return LORE_BOOKS.length; }
  read(id: string): boolean { return !!this.host.flag('book:' + id); }

  /** Where a book rests: the first open cell on solid ground at its spot, or close by. */
  private ground(b: LoreBook): number | null {
    const V = this.host.voxels;
    for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [2, 0], [0, 2]]) {
      const x = b.x + dx, z = b.z + dz;
      const start = x < GW + 40 && z < GW + 40 ? 48 : heightAt(Math.floor(x), Math.floor(z)) + 5;
      const y = b.y ?? V.groundBelow(x, start, z);
      const under = V.get(Math.floor(x), Math.floor(y) - 1, Math.floor(z));
      if (under === B.Water || under === B.Barrier || V.solidAt(x, y + 0.2, z)) continue;
      b.x = x; b.z = z;
      return y;
    }
    return null;
  }

  update(dt: number): void {
    const P = this.host.player();
    for (const b of LORE_BOOKS) {
      const near = Math.abs(b.x - P.x) < 70 && Math.abs(b.z - P.z) < 70;
      const g = this.shown.get(b.id);
      if (near && !g && this.host.voxels.isLoaded(b.x, b.z)) {
        const y = this.ground(b);
        if (y === null) continue;
        const m = this.model(b);
        m.position.set(b.x, y, b.z);
        m.rotation.y = Math.atan2(P.x - b.x, P.z - b.z); // (the writing toward whoever's coming)
        this.host.scene.add(m);
        this.shown.set(b.id, m);
      } else if (g && !near) {
        this.host.scene.remove(g);
        this.shown.delete(b.id);
      }
    }
    // A faint glint over the books you haven't read yet, so they catch the eye
    this.glint -= dt;
    if (this.glint <= 0) {
      this.glint = 1.6;
      for (const [id, g] of this.shown) if (!this.read(id) && g.position.distanceTo(P) < 30) this.host.sparkle(g.position.clone().add(new THREE.Vector3(0, 1.0, 0)));
    }
  }

  candidates(p: THREE.Vector3): { label: string; pos: THREE.Vector3; use: () => void }[] {
    const out: { label: string; pos: THREE.Vector3; use: () => void }[] = [];
    for (const [id, g] of this.shown) {
      if (Math.hypot(g.position.x - p.x, g.position.z - p.z) > 2.2 || Math.abs(g.position.y - p.y) > 2) continue;
      const b = LORE_BOOKS.find((x) => x.id === id)!;
      out.push({ label: `Read "${b.title}"`, pos: g.position.clone().add(new THREE.Vector3(0, 0.9, 0)), use: () => this.open(b) });
    }
    return out;
  }

  /** Read a book (from the world, or again from the library). */
  open(b: LoreBook): void {
    const first = !this.read(b.id);
    const s = BINDINGS[b.id]; this.host.read(b.title, typeof b.text === 'function' ? b.text(this.host.api()) : b.text, { kind: s?.kind ?? 'book', cover: s?.cover, pic: s?.pic, by: s?.by });
    if (!first) return this.shelves();
    this.host.setFlag('book:' + b.id, true);
    const n = LORE_BOOKS.filter((x) => this.read(x.id)).length;
    this.host.system(`"${b.title}" is in your library: ${n} of ${LORE_BOOKS.length} found. Read it again from the journal.`);
    if (s?.teaches) this.host.system(`You learnt something from it. ${this.host.learn(s.teaches)}`);
    if (MABEL.every((id) => this.read(id)) && !this.host.flag('mgAll')) { this.host.setFlag('mgAll', 1); this.host.system('You’ve read all six parts of Mabel Gout. Amos Hollis would want to know that somebody had. He’s in the Charter Market, in Ansbury.'); }
    this.shelves();
    this.host.sound('discover');
  }

  /** Pay for any shelf that's full and hasn't been paid for (one may have been filled before shelves paid anything). */
  private shelves(): void {
    for (const name of new Set(LORE_BOOKS.map((x) => x.shelf))) if (!this.host.flag('shelf:' + name) && LORE_BOOKS.every((x) => x.shelf !== name || this.read(x.id))) { this.host.setFlag('shelf:' + name, 1); this.host.marks(150); this.host.shelf(name); }
  }

  /** What it's left on: a desk for a book, a cask for a ledger, a post for a bill, a trestle for a slate, and a crate for whatever's loose. */
  private model(b: LoreBook): THREE.Group {
    const s = BINDINGS[b.id], kind = s?.kind ?? 'book', slim = b.shelf === 'Mabel Gout';
    return slim ? pamphlet(s.cover) : kind === 'ledger' ? caskLedger(s.cover) : kind === 'notice' ? billPost(b.id.length) : kind === 'slate' ? slateTrestle() : kind === 'letter' ? letterCrate() : deskBook(s?.cover ?? '#5a2a24');
  }
}

// ---- The stands. Each faces +z

const mats = new Map<string, THREE.MeshLambertMaterial>();
const mat = (c: string, glow = '') => { const k = c + glow; let m = mats.get(k); if (!m) { m = new THREE.MeshLambertMaterial({ color: c, ...(glow ? { emissive: new THREE.Color(glow) } : {}) }); mats.set(k, m); } return m; };
const WOOD = '#6a4a2c', DARK = '#4a3220', PALE = '#8f6a40', PAGE = '#efe4c8', BRASS = '#c69a44', IRON = '#3c4046';
const put = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0): THREE.Mesh => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d), cyl = (a: number, b: number, h: number, n = 9) => new THREE.CylinderGeometry(a, b, h, n);
const scrawl = (x: CanvasRenderingContext2D, x0: number, y: number, w: number, k: number) => { x.beginPath(); for (let i = 0; i < w; i += 4) { const v = y + Math.sin(i * 0.8 + k * 5) * 1.8; if (Math.sin(i * 0.21 + k * 3) > 0.8) x.moveTo(x0 + i, v); else x.lineTo(x0 + i, v); } x.stroke(); };
const spread = (ruled: boolean) => picture('loreSpread' + ruled, 256, 168, false, (x) => {
  const g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, '#f2e7ca'); g.addColorStop(0.46, '#e4d4ac'); g.addColorStop(0.5, '#a88f62'); g.addColorStop(0.54, '#e4d4ac'); g.addColorStop(1, '#f2e7ca'); x.fillStyle = g; x.fillRect(0, 0, 256, 168);
  if (ruled) { x.strokeStyle = 'rgba(70,100,130,.35)'; x.lineWidth = 1; for (let y = 22; y < 160; y += 12) { x.beginPath(); x.moveTo(8, y); x.lineTo(248, y); x.stroke(); } }
  x.strokeStyle = '#3a2a1c'; x.lineWidth = 1.5; for (let r = 0; r < 11; r++) { if (ruled || r > 5) scrawl(x, 16, 19 + r * 12, r % 4 === 3 ? 52 : 92, r); scrawl(x, 146, 19 + r * 12, r % 5 === 4 ? 48 : 92, r + 20); }
  if (!ruled) { x.lineWidth = 2; x.strokeRect(24, 16, 78, 54); x.fillStyle = '#3a2a1c'; x.beginPath(); x.moveTo(30, 64); x.lineTo(52, 32); x.lineTo(66, 50); x.lineTo(78, 38); x.lineTo(96, 64); x.fill(); x.beginPath(); x.arc(86, 28, 5, 0, 7); x.fill(); x.fillStyle = '#7c2a1c'; x.font = 'bold 24px Georgia'; x.fillText('T', 144, 32); }
});
const sheet = (n: number) => picture('loreBill' + n, 128, 176, false, (x) => {
  x.fillStyle = '#efe2c0'; x.fillRect(0, 0, 128, 176); x.strokeStyle = '#3a2a1c'; x.lineWidth = 2; x.strokeRect(9, 9, 110, 158); x.fillStyle = '#2a1c10'; x.textAlign = 'center'; x.font = 'bold 19px Georgia'; x.fillText(['RULES', 'NOTICE', 'A BILL'][n], 64, 36); x.fillRect(28, 44, 72, 3); x.lineWidth = 1.5; for (let r = 0; r < 9; r++) scrawl(x, 20, 62 + r * 12, r % 3 === 2 ? 50 : 88, r + n * 7);
});
/** An open book, lying on a slope. */
function openBook(cover: string, ruled: boolean): THREE.Group {
  const g = new THREE.Group(), c = mat(cover), p = mat('#dccba0');
  put(g, box(0.58, 0.022, 0.4), c, 0, 0.011, 0); for (const s of [-1, 1]) { put(g, box(0.265, 0.034, 0.365), p, s * 0.137, 0.038, 0, 0, 0, s * 0.045); for (const z of [-0.185, 0.185]) put(g, box(0.05, 0.026, 0.035), mat(BRASS), s * 0.268, 0.013, z); }
  const t = put(g, new THREE.PlaneGeometry(0.535, 0.36), spread(ruled), 0, 0.0655, 0, -Math.PI / 2); t.castShadow = false;
  put(g, box(0.018, 0.004, 0.42), mat('#a83a2c'), 0.02, 0.068, 0.04); return g;
}
function deskBook(cover: string): THREE.Group {
  const g = new THREE.Group(), w = mat(WOOD), d = mat(DARK);
  put(g, box(0.5, 0.07, 0.44), d, 0, 0.035, 0); put(g, box(0.36, 0.05, 0.3), w, 0, 0.095, 0); put(g, cyl(0.055, 0.075, 0.74, 8), w, 0, 0.47, 0); put(g, cyl(0.085, 0.085, 0.05, 8), d, 0, 0.3, 0); put(g, cyl(0.085, 0.07, 0.06, 8), d, 0, 0.8, 0);
  const top = new THREE.Group(); top.position.set(0, 0.89, 0); top.rotation.x = 0.46; g.add(top);
  put(top, box(0.72, 0.04, 0.52), w, 0, 0, 0); put(top, box(0.76, 0.06, 0.035), d, 0, 0.03, 0.265); put(top, box(0.76, 0.05, 0.03), d, 0, 0.012, -0.265); const b = openBook(cover, false); b.position.set(0, 0.02, 0.02); top.add(b);
  return g;
}
function caskLedger(cover: string): THREE.Group {
  const g = new THREE.Group(), w = mat(PALE), i = mat(IRON); put(g, cyl(0.27, 0.3, 0.38, 12), w, 0, 0.58, 0); put(g, cyl(0.3, 0.27, 0.39, 12), w, 0, 0.195, 0); for (const [y, r] of [[0.1, 0.292], [0.38, 0.309], [0.66, 0.29]]) put(g, cyl(r, r, 0.045, 12), i, 0, y, 0); put(g, cyl(0.25, 0.25, 0.02, 12), mat(WOOD), 0, 0.775, 0);
  const b = openBook(cover, true); b.position.set(-0.01, 0.785, 0.02); b.rotation.y = 0.12; g.add(b); put(g, cyl(0.03, 0.036, 0.055, 8), i, 0.19, 0.81, -0.2); put(g, box(0.008, 0.16, 0.024), mat('#f0ead8'), 0.2, 0.9, -0.2, 0.1, 0, -0.35); return g;
}
function billPost(n: number): THREE.Group {
  const g = new THREE.Group(), w = mat(WOOD); for (const x of [-0.36, 0.36]) put(g, box(0.09, 1.62, 0.09), mat(DARK), x, 0.81, 0); for (let r = 0; r < 4; r++) put(g, box(0.8, 0.2, 0.04), r % 2 ? w : mat(PALE), 0, 0.84 + r * 0.205, 0.045);
  put(g, box(0.98, 0.05, 0.24), mat(DARK), 0, 1.68, 0.02, 0.2); const p = put(g, new THREE.PlaneGeometry(0.5, 0.68), sheet(n % 3), 0.01, 1.15, 0.07, 0, 0, 0.025); p.castShadow = false; for (const x of [-0.21, 0.22]) put(g, cyl(0.013, 0.013, 0.02, 6), mat(IRON), x, 1.46, 0.075, Math.PI / 2);
  const q = put(g, new THREE.PlaneGeometry(0.16, 0.2), mat('#e2d2a8'), -0.31, 0.88, 0.07, 0, 0, -0.1); q.castShadow = false; return g;
}
function slateTrestle(): THREE.Group {
  const g = new THREE.Group(), w = mat(WOOD); for (const s of [-1, 1]) put(g, box(0.06, 1.4, 0.06), w, s * 0.3, 0.68, 0.02, -0.16, 0, s * 0.07); put(g, box(0.06, 1.3, 0.06), w, 0, 0.62, -0.3, 0.26); put(g, box(0.8, 0.05, 0.1), mat(DARK), 0, 0.56, 0.12);
  const t = new THREE.Group(); t.position.set(0, 0.96, 0.02); t.rotation.x = -0.16; g.add(t); put(t, box(0.82, 0.72, 0.035), mat(PALE), 0, 0, 0.03); put(t, box(0.72, 0.62, 0.02), mat('#2c3437'), 0, 0, 0.045);
  const f = put(t, new THREE.PlaneGeometry(0.7, 0.6), picture('loreSlate', 192, 164, false, (x) => { x.fillStyle = '#2c3437'; x.fillRect(0, 0, 192, 164); x.strokeStyle = '#dfe2da'; x.lineWidth = 2; for (let r = 0; r < 9; r++) scrawl(x, 16, 24 + r * 15, r % 3 === 2 ? 74 : 150, r + 3); }), 0, 0, 0.057); f.castShadow = false; return g;
}
function crate(g: THREE.Group): void { for (let r = 0; r < 3; r++) for (const s of [-1, 1]) { put(g, box(0.66, 0.15, 0.03), r % 2 ? mat(PALE) : mat(WOOD), 0, 0.1 + r * 0.17, s * 0.25); put(g, box(0.03, 0.15, 0.47), r % 2 ? mat(WOOD) : mat(PALE), s * 0.315, 0.1 + r * 0.17, 0); } for (const x of [-0.29, 0.29]) for (const z of [-0.225, 0.225]) put(g, box(0.06, 0.52, 0.06), mat(DARK), x, 0.26, z); put(g, box(0.7, 0.035, 0.56), mat(PALE), 0, 0.54, 0); }
function letterCrate(): THREE.Group {
  const g = new THREE.Group(); crate(g); const p = mat(PAGE); for (const [x, z, r, y] of [[-0.12, 0.03, 0.2, 0], [0.06, -0.06, -0.3, 0.006], [0.1, 0.1, 0.5, 0.012]]) put(g, box(0.26, 0.006, 0.19), p, x, 0.562 + y, z, 0, r); put(g, new THREE.DodecahedronGeometry(0.055), mat('#8a8d88'), 0.03, 0.61, 0.02); put(g, cyl(0.018, 0.018, 0.01, 8), mat('#a83a2c'), -0.16, 0.57, 0.06); return g;
}
/** A penny part, left face down and open, to keep somebody's place. */
function pamphlet(cover: string): THREE.Group {
  const g = new THREE.Group(); crate(g); const c = picture('mabelCover', 96, 128, false, (x) => { x.fillStyle = '#e2c98e'; x.fillRect(0, 0, 96, 128); x.strokeStyle = '#2a1c10'; x.lineWidth = 3; x.strokeRect(5, 5, 86, 118); x.fillStyle = '#8a2418'; x.textAlign = 'center'; x.font = 'bold 19px Georgia'; x.fillText('MABEL', 48, 28); x.fillText('GOUT', 48, 48); x.fillStyle = '#2a1c10'; x.beginPath(); x.arc(48, 78, 11, 0, 7); x.fill(); x.fillRect(28, 66, 40, 5); x.fillRect(36, 56, 24, 12); x.beginPath(); x.moveTo(26, 116); x.lineTo(34, 92); x.lineTo(62, 92); x.lineTo(70, 116); x.fill(); x.font = '9px Georgia'; x.fillText('ONE PENNY', 48, 117); });
  for (const s of [-1, 1]) { const o = put(g, box(0.235, 0.012, 0.3), mat(cover === '' ? PAGE : '#e6d7b0'), s * 0.098, 0.625, 0, 0, 0, -s * 0.62); void o; const f = put(g, new THREE.PlaneGeometry(0.232, 0.298), c, s * 0.102, 0.633, 0); f.rotation.set(-Math.PI / 2, 0, 0); const h = new THREE.Group(); h.position.copy(f.position); h.rotation.z = -s * 0.62; g.remove(f); f.position.set(0, 0, 0); h.add(f); g.add(h); f.castShadow = false; }
  put(g, cyl(0.05, 0.043, 0.1, 9), mat('#b7552e'), -0.24, 0.607, 0.13); return g;
}
