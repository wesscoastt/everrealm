import { B } from './blocks';
import { hash2, valueNoise } from './noise';
import { heightAt } from './terrain';
import type { PropDesc, Site } from './sites';
import type { TownKit } from './countyTowns';
import type { JobKind, OutlawCamp } from '../data/outlawCamps';
import type { CampEdge } from './campProps';
import { addLadder } from './ladders';

// The outlaw camps (data/outlawCamps.ts), each made of what its crew could carry off or find lying about: carts in a ring, a
// dead elm with a deck in it, half a ship, an engine house, a whale. All of them have a fire, somewhere to sleep, a cage, a
// heap of stock, a pole with their colours on, a bell and a way in; where those go is each camp's own.
// Everything's measured from the middle: u east, v south, y up from the ground.

type UV = [number, number];
/** Where things and people go (game/Outlaws.ts). Every one is moved to the nearest open ground when the camp's done. */
interface Lay { crew: UV[]; extra: UV[]; chief: UV; chest: [number, number, number]; jobs: [JobKind, number, number, number][]; gate: UV; folk: UV[] }

const rnd = (a: number, b: number, s: number) => hash2(a, b, s);

class Camp {
  readonly solid = new Set<string>();
  constructor(readonly k: TownKit, readonly o: OutlawCamp, readonly cx: number, readonly cz: number, readonly base: number) {}
  private mark(u: number, v: number, r = 0): void { for (let a = Math.floor(u - r); a <= Math.floor(u + r); a++) for (let b = Math.floor(v - r); b <= Math.floor(v + r); b++) this.solid.add(a + ',' + b); }
  g(u: number, v: number): number { return heightAt(this.cx + Math.floor(u), this.cz + Math.floor(v)); }
  set(u: number, y: number, v: number, id: number): void { this.k.set(this.cx + Math.floor(u), this.base + y, this.cz + Math.floor(v), id); if (id !== B.Air && y >= 0 && y < 2) this.mark(u, v); }
  fill(u0: number, y0: number, v0: number, u1: number, y1: number, v1: number, id: number | ((u: number, y: number, v: number) => number)): void { for (let u = u0; u <= u1; u++) for (let v = v0; v <= v1; v++) for (let y = y0; y <= y1; y++) { const b = typeof id === 'number' ? id : id(u, y, v); if (b >= 0) this.set(u, y, v, b); } }
  /** A prop, on the camp's level; `r` is the ground it takes up (nobody can stand or walk there), `stop` puts something solid in it. */
  p(t: PropDesc['t'], u: number, v: number, more: Partial<PropDesc> = {}, r = -1, stop = 0): void {
    const y = this.base + (more.y ?? 0);
    this.k.s.props.push({ t, x: this.cx + u, z: this.cz + v, ...more, y });
    if (r >= 0) this.mark(u, v, r);
    if (stop) { const n = Math.floor(r); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (let h = 0; h < stop; h++) this.k.set(this.cx + Math.floor(u) + a, y + h, this.cz + Math.floor(v) + b, B.Barrier); }
  }
  /** Trodden ground, ragged at its edge, the trees and grass off it. */
  yard(r: number, ids: number[]): void {
    const R = Math.ceil(r); for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) {
      const d = Math.hypot(u, v), x = this.cx + u, z = this.cz + v, n = valueNoise(x * 0.23, z * 0.23, 2101), m = valueNoise(x * 0.16 + 40, z * 0.16, 2102), h = rnd(x, z, 2101); if (d > r + 1.5 - n * 1.5) continue;
      this.k.clearUp(x, z, this.base, this.base + 14); if (d / r > 0.62 + n * 0.55 + (h - 0.5) * 0.08) continue;
      // (the first is most of it; the others lie in patches, with a stray here and there)
      this.k.set(x, this.base - 1, z, h > 0.965 ? ids[ids.length - 1] : m > 0.62 && ids.length > 1 ? ids[1] : m < 0.3 && ids.length > 2 ? ids[2] : ids[0]);
    }
  }
  /** Worn ground from the gate out toward the road. */
  path(u: number, v: number, n: number, ids: number[]): void { const d = Math.hypot(u, v); for (let i = 0; i < n; i++) { const f = 1 + i / d; for (const s of [-1, 0, 1]) { const x = Math.floor(this.cx + u * f - (v / d) * s), z = Math.floor(this.cz + v * f + (u / d) * s), h = rnd(x, z, 2103); if (h > 0.35 + (i / n) * 0.55) { const g = heightAt(x, z); this.k.set(x, g - 1, z, ids[Math.floor(h * 0.999 * ids.length)]); this.k.clearUp(x, z, g, g + 6); } } } }
  /** Posts or rough walling along a ring, from bearing a0 to a1 (0 east, a quarter turn to the south), uneven along the top. */
  ring(r: number, a0: number, a1: number, h0: number, h1: number, id: (y: number, i: number) => number, gaps = 0): void {
    const seen = new Set<string>(); let i = 0;
    for (let a = a0; a <= a1; a += 0.5 / r) { const u = Math.round(Math.cos(a) * r), v = Math.round(Math.sin(a) * r), k = u + ',' + v; if (seen.has(k)) continue; seen.add(k); i++; if (rnd(u, v, 2104) < gaps) continue; const h = Math.round(h0 + rnd(u, v, 2105) * (h1 - h0)), low = this.g(u, v) - this.base; for (let y = Math.min(0, low); y < h; y++) this.set(u, y, v, id(y, i)); }
  }
  tent(u: number, v: number, face: UV, color = this.o.cloth): void { const ry = Math.atan2(face[0] - u, face[1] - v); this.p('tent', u, v, { ry, color, open: true }, 1); this.p('furn', u + Math.sin(ry) * 0.2, v + Math.cos(ry) * 0.2, { item: 'rug', ry, tint: Math.floor(rnd(u, v, 2106) * 4) }); }
  fire(u: number, v: number, seats: number, id = B.OakLog): void {
    this.p('firepit', u + 0.5, v + 0.5, {}, 1); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (const y of [0, 1]) this.k.set(this.cx + Math.floor(u) + a, this.base + y, this.cz + Math.floor(v) + b, B.Barrier);
    this.p('smoke', u + 0.5, v + 0.5, { y: 2.2 }); for (let i = 0; i < seats; i++) { const a = 0.4 + rnd(u, v, 2109) + (i / seats) * Math.PI * 2, x = u + 0.5 + Math.cos(a) * 2.7, z = v + 0.5 + Math.sin(a) * 2.7; if (id !== B.WhaleBone) this.p('logSeat', x, z, { ry: Math.PI / 2 - a, len: 1.7 + rnd(i, u, 2109) * 0.7 }, 0); else { this.set(x, 0, z, id); } }
  }
  /** The chief's own tent, its door toward a point. */
  pavilion(u: number, v: number, face: UV, r = 2.6, other = '#d8ccb0'): void { const ry = Math.atan2(face[0] - u, face[1] - v); this.p('bellTent', u, v, { ry, r, color: this.o.cloth, hull: other }, Math.ceil(r)); for (let a = 0; a < 16; a++) { const t = (a / 16) * Math.PI * 2; if (Math.cos(t - (Math.PI / 2 - ry)) > 0.86) continue; for (let y = 0; y < 2; y++) this.k.set(Math.floor(this.cx + u + Math.cos(t) * r), this.base + y, Math.floor(this.cz + v + Math.sin(t) * r), B.Barrier); } this.light(u, 1.6, v, 6); }
  rack(u: number, v: number, ry: number): void { this.p('weaponRack', u, v, { ry }, 0, 2); }
  bunt(u: number, y: number, v: number, len: number, ry = 0): void { this.p('bunting', u, v, { y, len, ry, color: this.o.cloth }); }
  /** What's thrown up round the outside, wherever there's room for it and the ground's level; never across the way in. */
  edge(kind: CampEdge, gate: UV, skip: number, r = 15): void {
    const n = Math.floor((Math.PI * 2 * r) / 4.3), ga = Math.atan2(gate[1], gate[0]);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.1, off = Math.abs(((a - ga + Math.PI * 5) % (Math.PI * 2)) - Math.PI); if (off < 0.3 || (off > 0.62 && rnd(i, this.cx, 2140) < skip)) continue; const u = Math.cos(a) * r, v = Math.sin(a) * r; let ok = true; for (const t of [-1.6, 0, 1.6]) { const U = Math.floor(u - Math.sin(a) * t), V = Math.floor(v + Math.cos(a) * t); if (this.solid.has(U + ',' + V) || Math.abs(this.g(U, V) - this.base) > 0) ok = false; } if (!ok) continue;
      this.p('campEdge', u, v, { text: kind, len: 3.9, ry: Math.PI / 2 - a }); for (const t of [-1.6, -0.8, 0, 0.8, 1.6]) { const U = Math.floor(u - Math.sin(a) * t), V = Math.floor(v + Math.cos(a) * t); for (let y = 0; y < 2; y++) this.k.set(this.cx + U, this.base + y, this.cz + V, B.Barrier); this.solid.add(U + ',' + V); } }
  }
  crates(u: number, v: number, n = 3): void { for (let i = 0; i < n; i++) this.p(i % 3 === 2 ? 'barrel' : 'crate', u + (i % 2) * 0.75, v + Math.floor(i / 2) * 0.75, { y: 0, ry: rnd(u + i, v, 2107) }); this.p('crate', u + 0.3, v + 0.2, { y: 0.6, ry: 0.4 }); this.mark(u, v, 0.8); this.set(u, 0, v, B.Barrier); }
  /** A roof on four posts. */
  lean(u: number, v: number, w: number, d: number, h: number, mat: PropDesc['mat'], post = B.Timber): void { for (const [a, b] of [[u, v], [u + w - 1, v], [u, v + d - 1], [u + w - 1, v + d - 1]] as UV[]) for (let y = 0; y < h; y++) this.set(a, y, b, post); this.p('roof', u + w / 2, v + d / 2, { y: h, len: w + 0.6, span: d + 0.6, rise: 1.3, ry: 0, mat }); }
  /** A rail along the outside of a deck's edge (east and west, or `ns`), with something to stop you behind it. */
  rail(u: number, y: number, v: number, len: number, ns = false): void { this.p('fence', u, v, { y, len, ry: ns ? Math.PI / 2 : 0 }); for (let i = 0; i < len; i++) { const t = -len / 2 + i + 0.5; this.k.set(this.cx + Math.floor(u + (ns ? 0 : t)), this.base + y, this.cz + Math.floor(v + (ns ? t : 0)), B.Barrier); } }
  ladder(u: number, v: number, top: number, ry: number): void { this.mark(u, v); for (let y = 0; y <= top; y++) this.p('mcladder', u, v, { y, ry }); addLadder(this.cx + u, this.cz + v, this.base, this.base + top); }
  /** A deck on legs, a brazier on it and a rail round. */
  lookout(u: number, v: number, h: number, leg = B.OakLog, deck = B.Floorboards): void {
    for (const [a, b] of [[u, v], [u + 3, v], [u, v + 3], [u + 3, v + 3]] as UV[]) for (let y = 0; y < h; y++) this.set(a, y, b, leg);
    this.fill(u, h, v, u + 3, h, v + 3, deck); this.rail(u + 3, h + 1, v - 0.02, 2); this.rail(u + 2, h + 1, v + 4.02, 4); this.rail(u - 0.02, h + 1, v + 2, 4, true); this.rail(u + 4.02, h + 1, v + 2, 4, true); // (a gap at the ladder)
    this.p('cresset', u + 2, v + 2, { y: h + 1 }); this.p('flame', u + 2, v + 2, { y: h + 2.35, r: 0.4 }); this.p('glow', u + 2, v + 2, { y: h + 2.8, r: 7, color: '#ff9a4a', lit: true });
    this.ladder(u + 1.5, v - 0.05, h, Math.PI);
  }
  lamp(u: number, v: number): void { this.p('lantern', u, v, {}, 0); }
  light(u: number, y: number, v: number, r: number, color = '#ff9a4a'): void { this.p('glow', u, v, { y, r, color, lit: true }); }
  /** A trunk that leans, `r` thick at its foot. */
  trunk(u: number, v: number, h: number, r: number, id: number, lu = 0, lv = 0): void { for (let y = 0; y < h; y++) { const R = r * (1 - (y / h) * 0.6), a = u + lu * (y / h) ** 1.4, b = v + lv * (y / h) ** 1.4; for (let i = Math.floor(a - R); i <= Math.ceil(a + R); i++) for (let j = Math.floor(b - R); j <= Math.ceil(b + R); j++) if (Math.hypot(i - a, j - b) <= R + 0.2) this.set(i, y, j, id); } }
  limb(u: number, y: number, v: number, du: number, dy: number, dv: number, n: number, id: number): void { for (let i = 0; i < n; i += 0.34) this.set(Math.round(u + du * i), Math.round(y + dy * i), Math.round(v + dv * i), id); }
  ball(u: number, y: number, v: number, r: number, id: (d: number, h: number, dy: number) => number, sy = 1): void { const R = Math.ceil(r); for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) for (let c = -R; c <= R; c++) { const d = Math.hypot(a, b / sy, c); if (d > r + 0.2) continue; const t = id(d, rnd(u + a * 7 + b, v + c, 2108), b); if (t >= 0) this.set(u + a, y + b, v + c, t); } }
  /** Ground a building or a pen has taken. */
  solidBox(u0: number, v0: number, u1: number, v1: number): void { for (let u = u0; u <= u1; u++) for (let v = v0; v <= v1; v++) this.solid.add(u + ',' + v); }
  /** The nearest open ground to a spot, with room round it. */
  open(u: number, v: number, room = 1): UV {
    let best: UV = [u, v], bd = 1e9; const U = Math.floor(u), V = Math.floor(v);
    for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) { const d = Math.hypot(a, b); if (d >= bd) continue; let ok = Math.abs(this.g(U + a, V + b) - this.base) < 1; for (let i = -room; i <= room && ok; i++) for (let j = -room; j <= room && ok; j++) if (this.solid.has(U + a + i + ',' + (V + b + j))) ok = false; if (ok) { bd = d; best = [U + a + 0.5, V + b + 0.5]; } }
    this.solid.add(Math.floor(best[0]) + ',' + Math.floor(best[1])); return best;
  }
}
const pair = (a: number, b: number) => (y: number, i: number) => ((i + y) % 3 ? a : b);
const Q = Math.PI / 2, E = 0, S = Q, W = Math.PI, N = Math.PI * 1.5;
/** The crew about their fire and the gate, unless a camp says otherwise. */
const ABOUT: UV[] = [[-3, 4], [4, 3], [3, -4], [-5, -2], [7, 0], [-7, 5]];

const LAYS: Record<string, (c: Camp) => Lay> = {
  // Three carts and a wagon drawn round into a ring, and a hayrick with a boy on top to keep watch
  nettledip(c) {
    c.yard(13, [B.Dirt, B.Path, B.Dirt, B.Hay]); c.fire(0, 0, 4);
    for (const [a, r] of [[0.5, 0.2], [2.0, -0.3], [3.4, 0.3], [5.4, 0]]) { const u = Math.cos(a) * 9.5, v = Math.sin(a) * 9.5; c.p('cart', u, v, { ry: -a + r }, 1, 1); c.p('barrel', u * 0.86 + 1, v * 0.86, {}, 0); }
    c.fill(-11, 0, -9, -7, 0, -5, B.Hay); c.fill(-11, 1, -9, -8, 1, -6, B.Hay); c.fill(-10, 2, -8, -8, 2, -6, B.Hay); c.set(-7, 0, -4, B.Hay); c.set(-7, 1, -5, B.Hay); c.p('parasol', -8.5, -6.5, { y: 3, color: '#a8863a' }); c.p('bench', -9.2, -6.5, { y: 3, ry: Q });
    c.pavilion(5, -8, [0, 0], 2.8); c.tent(10, -2, [0, 0], '#8a7a4a'); c.p('coveredWagon', -10.5, 2, { ry: 0.5, color: '#d8ccb0' }, 1, 2); c.p('coveredWagon', 9, 8, { ry: -2.2, color: '#b8a878' }, 1, 2); c.rack(1, -5, 0.3); c.bunt(-2, 3.2, -5, 9, 0.4); c.bunt(0, 3, 8, 8, -0.2); c.p('washLine', -4, 9, { len: 5, ry: 0.3 }); c.crates(3, 9, 4); c.p('fruit', -5.5, -3.5, { r: 0.6, h: 0.2, color: '#c8302a' }); c.p('butt', 11, 5, { ry: -Q }, 0, 1); c.lamp(4, -2);
    return { crew: ABOUT, extra: [[0, -6]], chief: [6, -6], chest: [8, -7, -0.7], jobs: [['cage', -9, 3, 1.2], ['stock', 6, 6, 0], ['flag', 2, -9, 0], ['bell', -3, 11, 0]], gate: [-1, 14], folk: [[-3, 1], [2, 4]] };
  },
  // A dead elm four men couldn't reach round, a deck built up in it, and a pole across the track that you pay to have lifted
  deadelm(c) {
    c.yard(14, [B.Dirt, B.Path, B.Gravel]); c.trunk(-2, -4, 15, 2.6, B.OakLog, 1.5, -1);
    for (const [y, a, l, r] of [[7, 0.6, 7, 0.4], [8, 2.6, 8, 0.35], [9, 4.2, 6, 0.6], [11, 5.4, 7, 0.5], [12, 1.6, 6, 0.6], [13, 3.4, 5, 0.8]]) { c.limb(-1.4, y, -4.4, Math.cos(a), r, Math.sin(a), l, B.OakLog); c.limb(-1.4 + Math.cos(a) * (l - 2), y + r * (l - 2), -4.4 + Math.sin(a) * (l - 2), Math.cos(a + 0.9), 0.7, Math.sin(a + 0.9), 3, B.Timber); }
    for (const [u, v] of [[2, -4], [-5, -5], [-2, -1], [-1, -8], [1, -6], [-4, -2]]) c.set(u, 0, v, B.OakLog);
    for (let u = -7; u <= 4; u++) for (let v = -9; v <= 1; v++) { const d = Math.hypot(u + 1.7, v + 4.2); if (d < 5.4 && d > 2) c.set(u, 5, v, rnd(u, v, 2110) < 0.2 ? B.Planks : B.Floorboards); } for (const [u, v] of [[-6, -4], [3, -4], [-2, 0], [-2, -9]]) for (let y = 0; y < 5; y++) c.set(u, y, v, B.Timber);
    c.p('awning', -1.7, -0.6, { y: 8, len: 6, color: c.o.cloth }); c.ladder(4.05, -3.5, 5, Q); c.rail(-1.5, 6, -9.02, 5); c.rail(-1.5, 6, 2.02, 3); c.rail(4.02, 6, -5, 2, true); c.rail(4.02, 6, -2, 2, true); c.rail(-7.02, 6, -4, 2, true); c.light(-1.7, 6.6, -1, 8);
    c.fire(5, 5, 4); c.pavilion(10.5, 0, [5, 5], 2.6); c.tent(9, 11, [5, 5], '#5a4a3a'); c.rack(1, 8, 0.4); c.bunt(0, 4.4, 13, 6); c.tent(-9, 5, [0, 4]); for (const s of [-1, 1]) { for (let y = 0; y < 3; y++) c.set(s * 3, y, 13, B.OakLog); c.lamp(s * 4.4, 12.4); } c.p('rails', 0, 13.5, { y: 1.1, len: 5, ry: Q }); c.p('sign', 4.6, 14, { ry: 0, text: 'Toll. Two marks' });
    c.crates(-9, 10, 4); c.p('barrelRack', -11, -1, { len: 3, ry: Q }, 1, 1);
    return { crew: [[2, 9], [-2, 10], [7, 2], [3, 3], [-6, 3], [8, 7]], extra: [[0, 10], [-9, -4]], chief: [6, -5], chest: [-6, -7, 0.8], jobs: [['cage', 9, -7, -0.8], ['stock', -8, 8, 0], ['flag', 5, 11, 0], ['bell', 5, -1, 0]], gate: [0, 16], folk: [[2, 5], [5, 2], [8, 5]] };
  },
  // A long low lodge of logs with hides pegged out all round it
  skinners(c) {
    c.yard(14, [B.Dirt, B.Loam, B.Path]); c.k.house(c.cx - 8, c.cz - 12, 13, 6, 1, c.base, 'shingle', 's', { wall: B.LogWall, frame: B.OakLog, front: 'log', role: 'home', signs: false, stone: B.MossyCobble, doorPaint: '#5a3a26' }); c.solidBox(-9, -13, 6, -5);
    for (const [u, v, r] of [[-10, -3, 0.6], [-11, 1, 1.2], [-9, 5, 1.9], [9, -9, -0.6], [11, -5, -1.2]]) c.p('hideFrame', u, v, { ry: r }, 0, 2); c.p('meatRail', 4, -4.2, { len: 4 }, 0); c.p('meatRail', -5, 9, { len: 5, ry: 0.2 }, 0); c.p('tanVat', 9, 4, { color: '#6a4a26' }, 1, 1); c.p('tanVat', 11, 1, { color: '#8a3a1e' }, 1, 1); c.p('smokeRack', 7, 9, { len: 3, ry: -0.5 }, 1, 1);
    c.fire(1, 2, 4); c.lookout(-12, 8, 6); c.p('woodpile', 7, -5, { len: 3 }, 0, 1); c.ring(14, 0.2, 1.1, 2, 4, pair(B.OakLog, B.Timber), 0.25); c.ring(14, 3.6, 4.4, 2, 4, pair(B.OakLog, B.Timber), 0.25); c.lamp(-2, -4.4); c.lamp(4, 12);
    for (let i = 0; i < 7; i++) c.p('cone', -12 + rnd(i, 1, 2111) * 24, 10 + rnd(i, 2, 2111) * 5, { r: 0.12, h: 0.3 });
    return { crew: ABOUT, extra: [[-3, -3], [8, 0]], chief: [-1, -4], chest: [-6, -4, 0], jobs: [['cage', 10, 8, -2], ['stock', -6, 1, 0], ['flag', 6, 12, 0], ['bell', -1, 12, 0]], gate: [2, 15], folk: [[-2, 3], [3, 4]] };
  },
  // The back half of a ship: her stern up on the beach with a lamp in every window, and her ribs going off down the sand
  brokenmeg(c) {
    c.yard(14, [B.Sand, B.Gravel, B.Sand, B.Planks]);
    for (let u = -13; u <= 11; u++) { const f = (u + 13) / 24, w = u < 0 ? 4.6 : 4.6 - f * f * 2.6, whole = u < -1; for (let y = -1; y <= 7; y++) { const half = w * Math.sqrt(Math.min(1, (y + 2.4) / 5)); const top = u < -8 ? 8 : 5; if (y >= top) continue; for (const s of [-1, 1]) { const v = Math.round(-8 + s * half); if (whole ? !(rnd(u, y * s, 2112) < 0.07 || (s === 1 && u >= -6 && u <= -4 && y >= 0 && y < 3)) : u % 3 === 0 && y < 6 - f * 3) c.set(u, y, v, u % 3 === 0 ? B.OakLog : y === 4 || y === 7 ? B.Planks : B.TarBoard); } } }
    c.fill(-13, 0, -12, -13, 7, -4, (_u, y, v) => (Math.abs(v + 8) > 4.6 * Math.sqrt(Math.min(1, (y + 2.4) / 5)) ? -1 : y === 5 && Math.abs(v + 8) % 2 === 1 ? B.Window : y === 4 || y === 7 ? B.Planks : B.TarBoard)); c.fill(-13, 4, -12, -2, 4, -4, (u, _y, v) => (Math.abs(v + 8) > 4 || (u > -5 && v > -8) ? -1 : B.Floorboards)); for (let u = -12; u < 12; u++) c.set(u, -1, -8, B.OakLog);
    c.limb(-6, 5, -8, -0.22, 1, 0.12, 9, B.OakLog); c.p('shadeSail', -4, -1.5, { y: 4.6, len: 8, span: 5, h: -1.4, color: '#d8ccb0' }); for (const u of [-8, 0]) for (let y = 0; y < 3; y++) c.set(u, y, 1, B.OakLog); c.light(-9, 6, -8, 9); c.light(-7, 2, -8, 8); c.light(-14, 5.6, -8, 6);
    c.p('rope', -1, -3.6, { y: 4.8, len: 6, h: -3, r: 0.8 }); c.fire(5, 4, 4); c.tent(11, 3, [5, 4], '#5a6a7a'); c.rack(1, 0, 0); c.bunt(3, 4.2, -2.6, 9, 0.1); c.p('boat', 9, 11, { ry: 0.6 }, 2, 1); c.p('lobsterPots', -9, 5, {}, 1, 1); c.p('netRack', -11, 9, { len: 4, ry: 0.4 }, 1); c.p('cannon', -4, 9, { ry: 0.2 }, 1, 1); c.crates(1, 10, 5); c.p('bollard', 6, 12, {}, 0); c.lamp(0, 7);
    return { crew: [[1, 5], [8, 2], [2, 1], [-5, 4], [6, 8], [-8, 1]], extra: [[-2, 6], [10, 7]], chief: [-7, -8], chest: [-11, -8, Q], jobs: [['cage', 9, -3, -0.9], ['stock', -5, 6, 0], ['flag', 4, 0, 0], ['bell', -1, 12, 0]], gate: [2, 15], folk: [[3, 7], [8, 5], [5, 1]] };
  },
  // A claim cut into the red ground, a headframe over it, and rails to nowhere
  jumperscut(c) {
    c.yard(14, [B.RedSand, B.TerraBrown, B.Gravel]); c.p('headframe', -7, -7, { ry: 0.0, text: 'KEEP OUT\nOURS' }, 2); c.fill(-13, 0, -13, -2, 0, -12, B.TerraOrange); c.fill(-13, 1, -13, -4, 1, -13, B.TerraBrown); c.fill(-13, 0, -11, -13, 1, -4, B.TerraOrange);
    c.p('rails', -7, 2, { len: 12, ry: Q }); c.p('cart', -7, 6, { ry: 0 }, 1, 1); c.p('cart', 9, -3, { ry: 1.2 }, 1, 1); for (const [u, v, r] of [[10, -10, 3], [12, 8, 2.4], [-11, 10, 2.6]]) c.ball(u, 0, v, r, (_d, h, y) => (y < 0 ? -1 : h < 0.12 ? B.CopperOre : h < 0.5 ? B.TerraBrown : B.RedSand), 0.8);
    c.lean(2, -11, 6, 5, 3, 'shingle'); c.p('barrelRack', 4.8, -10.2, { len: 4 }, 0); c.p('anvil', 3, -5, { ry: 0.4 }, 0, 1); c.fire(3, 3, 4); c.pavilion(10, 3, [3, 3], 2.5, '#e0c890'); c.rack(0, -4, 0); c.tent(4, 9, [3, 3], '#7a4a2a'); c.tent(-3, 10, [3, 3], '#a8683a'); c.p('desk', -2, -6, { ry: 0.5 }, 0, 1); c.crates(7, 12, 4); c.lamp(-4, 0); c.lamp(7, -5);
    return { crew: ABOUT, extra: [[-6, 0], [8, -7]], chief: [4, -8], chest: [6, -8, 0], jobs: [['cage', -10, 2, 1.4], ['stock', 8, 6, 0], ['flag', -1, -9, 0], ['bell', -1, 13, 0]], gate: [1, 15], folk: [[0, 4], [5, 6]] };
  },
  // Where a piece came down: a ring of melted ground, the glass still standing in it, planks and lamps all round
  glimmerpit(c) {
    c.yard(14, [B.Gravel, B.Basalt, B.Ash]); for (let v = -8; v <= 8; v++) for (let u = -8; u <= 8; u++) { const d = Math.hypot(u, v + 1); if (d > 8 || d < 1) continue; if (d > 6.2) { if (Math.abs(Math.atan2(v + 1, u) - Q) > 0.4) c.set(u, 0, v, rnd(u, v, 2113) < 0.3 ? B.Emberstone : B.Basalt); if (d > 7.2 && rnd(u, v, 2114) < 0.4 && v < 4) c.set(u, 1, v, B.Basalt); } else c.k.set(c.cx + u, c.base - 1, c.cz + v, d < 3.4 ? B.Glass : B.Basalt); }
    for (const [u, v, h, lu, lv] of [[0, -2, 8, 1.4, 0], [2, -3, 5, 2.4, -1], [-2, -3, 6, -2.6, -0.6], [1, 1, 3, 1, 1], [-2, 0, 4, -1.6, 1]]) for (let y = 0; y < h; y++) c.set(Math.round(u + lu * (y / h)), y, Math.round(v + lv * (y / h)), B.Crystal); c.light(0, 3, -1, 12, '#8ad8ff'); c.p('motes', 0, -1, { r: 5, h: 7, color: '#bfefff' });
    c.lookout(8, -11, 5, B.PineLog); c.fill(7, 5, -9, 1, 5, -8, B.Planks); for (let u = 1; u <= 8; u++) c.set(u, 5, -8, B.Planks); c.p('pump', -9, 4, { tint: 0 }, 0, 1); c.p('crane', -10, -7, { ry: 0.8 }, 1, 2);
    c.fire(4, 10, 3); c.pavilion(10, 4, [4, 9], 2.5, '#c8d0e8'); c.tent(-4, 12, [2, 10], '#3a4a8a'); c.rack(7, 12, 2.6); c.tent(-11, 8, [-6, 6], '#5a5a8a'); c.crates(11, 0, 4); c.lamp(-7, 9); c.lamp(8, 8);
    return { crew: [[2, 6], [7, 9], [-3, 8], [-8, 1], [10, 2], [0, 12]], extra: [[-1, 6]], chief: [3, 4], chest: [-9, -3, Q], jobs: [['cage', 12, 9, -2.2], ['stock', -6, 11, 0], ['flag', 6, 12, 0], ['bell', 1, 14, 0]], gate: [1, 16], folk: [[2, 8], [6, 11]] };
  },
  // A round stone fold on the cliff, built for sheep and still full of them
  kittiwake(c) {
    c.yard(13, [B.Grass, B.Path, B.Gravel, B.Dirt]); const wall = (y: number, i: number) => (y === 2 ? B.MossyCobble : (i + y) % 4 ? B.Cobble : B.Stone); c.ring(12, S + 0.22, S + Math.PI * 2 - 0.22, 2, 3, wall); c.ring(5, -0.5, 2.0, 1, 2, wall); // (the pen, and the ewes in it)
    c.k.house(c.cx - 9, c.cz - 9, 8, 6, 1, c.base, 'turf', 's', { wall: B.Cobble, frame: B.Stone, front: 'quoined', role: 'home', signs: false, stone: B.Stone, doorPaint: '#7a6a5a' }); c.solidBox(-10, -10, -1, -2); c.k.s.animals = [...(c.k.s.animals ?? []), ...[[2, 1], [3, 2], [1, 3]].map(([u, v]) => ({ kind: 'sheep', x: c.cx + u + 0.5, z: c.cz + v + 0.5, r: 2 }) as never)];
    c.p('crane', 8, -5, { ry: 2.4 }, 1, 2); for (let i = 0; i < 4; i++) c.p('rope', 6 + i * 0.5, -9.6, { y: 0.4, len: 1.6, h: 0, r: 0.3 }); c.fire(-3, 4, 3, B.Stone); c.tent(-8, 6, [-3, 4]); c.tent(4, -5, [0, 0], '#8a8a80'); c.p('trough', 7, 4, { ry: Q }, 1, 1); c.crates(8, -2, 4); c.lamp(-2, 10); c.lamp(3, 10); c.p('washLine', -8, 1, { len: 4, ry: Q });
    return { crew: [[-1, 7], [-5, 7], [-1, 1], [3, 8], [7, 0], [-6, 1]], extra: [[-4, 0], [6, -4]], chief: [-5, -1], chest: [-1, -8, 0], jobs: [['cage', 8, 8, -2.3], ['stock', 5, -8, 0], ['flag', -10, 0, 0], ['bell', 4, 13.5, 0]], gate: [0, 15], folk: [[-5, 4], [-1, 4]] };
  },
  // A house on legs over a pond it has dug for itself, and boards to it that somebody has gone over with a saw
  eelhouse(c) {
    c.yard(14, [B.Peat, B.Dirt, B.Loam]); for (let v = -13; v <= -1; v++) for (let u = -11; u <= 11; u++) if (Math.hypot(u / 1.6, v + 7) < 6.2 - rnd(u, v, 2115)) { c.k.set(c.cx + u, c.base - 1, c.cz + v, B.Water); c.k.set(c.cx + u, c.base - 2, c.cz + v, B.Peat); c.solid.add(u + ',' + v); }
    c.fill(-4, 1, -11, 5, 1, -4, B.Planks); for (const [u, v] of [[-4, -11], [5, -11], [-4, -4], [5, -4], [0, -11], [0, -4], [-4, -8], [5, -8]]) for (let y = -2; y < 6; y++) if (y < 1 || Math.abs(u) > 3) c.set(u, y, v, B.OakLog);
    c.fill(-3, 2, -11, 4, 4, -11, B.Bamboo); c.fill(-4, 2, -10, -4, 4, -5, (_u, _y, v) => (v % 3 === 0 ? B.Timber : B.Wicker)); c.fill(5, 2, -10, 5, 4, -5, (_u, _y, v) => (v % 3 === 0 ? B.Timber : B.Wicker)); c.p('roof', 1, -7, { y: 5, len: 11, span: 9, rise: 4, ry: 0, mat: 'reed' }); c.light(0, 3.4, -7, 9); c.p('furn', 2, -9, { y: 2, item: 'table', ry: 0 });
    for (let v = -3; v <= 1; v++) for (const u of [0, 1]) { c.set(u, v < 0 ? 0 : -1, v, B.Planks); c.solid.delete(u + ',' + v); } c.set(0, 0, -3, B.Planks); c.set(1, 0, -3, B.Planks); for (const u of [-1, 2]) for (const v of [-3, 0]) for (let y = -1; y < 2; y++) c.set(u, y, v, B.Timber);
    c.p('boat', -8, -6, { y: -0.55, ry: 0.4 }); c.p('lobsterPots', 8, 2, {}, 1, 1); c.p('lobsterPots', 10, 4, {}, 1, 1); c.p('smokeRack', -8, 4, { len: 4, ry: 0.3 }, 1, 1); c.p('dryPoles', 9, 9, { len: 5, ry: 0.6 }, 1); c.fire(0, 7, 4); c.tent(-7, 10, [0, 7]); c.tent(7, 11, [0, 7], '#7a7a4a'); c.crates(-11, 1, 3); c.lamp(-2, 2); c.lamp(4, 3);
    return { crew: [[-3, 9], [4, 8], [3, 4], [-5, 5], [7, 6], [-9, 7]], extra: [[0, 11], [-4, 2]], chief: [2, 2], chest: [5, 2, 0], jobs: [['cage', -11, 10, 2], ['stock', 11, 7, 0], ['flag', -5, 2, 0], ['bell', 3, 13, 0]], gate: [0, 16], folk: [[-2, 6], [3, 10]] };
  },
  // An engine house with its roof gone and its stack still up: they cook in the boiler
  whealnobody(c) {
    c.yard(14, [B.Gravel, B.Granite, B.Dirt]); const gr = (u: number, y: number, v: number) => (rnd(u + y * 3, v, 2116) < 0.14 ? B.MossyStone : B.GraniteWall);
    for (let y = 0; y < 10; y++) for (let u = -9; u <= -1; u++) for (let v = -11; v <= -4; v++) { if (u > -9 && u < -1 && v > -11 && v < -4) continue; const top = 10 - Math.floor(rnd(u, v, 2117) * 3) - (u > -4 && v > -8 ? 4 : 0); if (y >= top) continue; const door = v === -4 && u >= -6 && u <= -4 && y < 3, arch = v === -4 && Math.abs(u + 5) < 2 && y >= 5 && y < 8, side = u === -1 && v === -8 && y > 1 && y < 5; if (!door && !arch && !side) c.set(u, y, v, gr(u, y, v)); }
    for (let y = 0; y < 17; y++) { const r = y < 9 ? 1.9 : 1.45; for (let u = -12; u <= -8; u++) for (let v = -13; v <= -9; v++) { const d = Math.hypot(u + 10, v + 11); if (d <= r + 0.3 && d > r - 0.8) c.set(u, y, v, y > 9 ? B.RedBrick : gr(u, y, v)); } } c.p('smoke', -10, -11, { y: 17 }); c.limb(-5, 6, -6, 0, 0.12, 1, 8, B.Timber); c.light(-5, 3, -8, 9);
    c.p('cog', 1, -6, { y: 2.2, r: 2, ry: Q }); c.p('pipe', 3, -8, { y: 0.8, len: 7, r: 0.35 }); c.p('headframe', 9, -8, { ry: -0.3, text: 'WHEAL\n- -' }, 2); c.ball(12, 0, 2, 3, (_d, h, y) => (y < 0 ? -1 : h < 0.1 ? B.TinOre : h < 0.6 ? B.Gravel : B.Granite), 0.7);
    c.fire(1, 3, 4, B.Granite); c.tent(-7, 3, [1, 3]); c.tent(7, 8, [1, 3], '#6a6a72'); c.p('cart', -9, 9, { ry: 0.5 }, 1, 1); c.p('anvil', 4, -2, {}, 0, 1); c.crates(-3, 9, 4); c.lamp(-3, -2.5); c.lamp(5, 5); for (const s of [-1, 1]) { c.set(s * 4, 0, 12, B.Granite); c.set(s * 4, 1, 12, B.Granite); c.set(s * 4, 2, 12, B.Granite); }
    return { crew: ABOUT, extra: [[-5, -7], [8, -2]], chief: [-5, -2], chest: [-3, -9, 0], jobs: [['cage', 10, 6, -1.8], ['stock', 5, 0, 0], ['flag', -10, 0, 0], ['bell', 2, 12, 0]], gate: [0, 15], folk: [[-2, 4], [3, 6]] };
  },
  // Black mushrooms the size of cottages, taps in them, hammocks strung between
  blackcap(c) {
    c.yard(13, [B.Mycelium, B.Mycelium, B.Loam]); for (const [u, v, h, r, cap] of [[-7, -7, 9, 5, B.CapInk], [6, -9, 7, 4, B.CapInk], [10, 2, 5, 3, B.CapBrown], [-10, 5, 6, 3.6, B.CapInk]] as [number, number, number, number, number][]) { c.trunk(u, v, h, 1.5, B.MushStem); for (let y = 0; y < 4; y++) { const R = r * (1 - (y / 4) ** 2 * 0.85); for (let a = -Math.ceil(R); a <= R; a++) for (let b = -Math.ceil(R); b <= R; b++) { const d = Math.hypot(a, b); if (d <= R + 0.2) c.set(u + a, h + y, v + b, y === 0 && d < R - 1 ? B.Gills : cap); } } for (let i = 0; i < 9; i++) { const a = i * 0.7; c.p('pipe', u + Math.cos(a) * (r - 0.1), v + Math.sin(a) * (r - 0.1), { y: h - 0.6 - rnd(i, u, 2118), len: 0.7, r: 0.06, ry: 0 }); } c.light(u, h - 1, v, 7, '#b08aff'); }
    for (const [u, v] of [[-7, -5], [6, -7]]) c.p('barrel', u + 1.8, v + 0.4, {}, 0); c.p('dyeVat', -2, -9, { color: '#1a1424' }, 1, 1); c.p('dyeVat', 1, -10, { color: '#2a1a3a' }, 1, 1); c.p('sheetLine', -1, -6, { len: 6 }); c.fire(1, 2, 4, B.MushStem); c.pavilion(8, 9, [1, 2], 2.4, '#8a78a8'); c.rack(4, -5, 0); c.tent(-4, 8, [1, 2], '#3a3448'); c.p('desk', 8, -4, { ry: -0.8 }, 0, 1); c.crates(-9, 0, 4); for (const [u, v] of [[3, 11], [-7, 11], [11, 7]]) c.set(u, 0, v, B.Glowcap); c.lamp(-1, 6);
    return { crew: ABOUT, extra: [[-3, -4]], chief: [2, -5], chest: [-9, -4, 1], jobs: [['cage', 8, 6, -2], ['stock', -4, -6, 0], ['flag', 0, 11, 0], ['bell', 5, 12, 0]], gate: [1, 14], folk: [[-2, 3], [3, 5]] };
  },
  // A dead boiler as big as a barn, sawn open for a house, and heaps of other people's machines
  scrapyard(c) {
    c.yard(13, [B.Gravel, B.Ash, B.Basalt]); for (let u = -11; u <= 1; u++) for (let v = -13; v <= -4; v++) for (let y = 0; y <= 7; y++) { const d = Math.hypot(v + 8.5, y - 3); if (d > 4.7 || (d <= 3.7 && u > -11)) continue; if (u === 1 || (v > -7 && y < 3 && u > -5 && u < -1)) continue; c.set(u, y, v, u % 4 === 0 ? B.Brass : rnd(u, v + y, 2119) < 0.2 ? B.PipeIron : B.Copper); } for (let y = 6; y < 12; y++) c.set(-8, y, -8, B.PipeIron); c.p('smoke', -7.5, -7.5, { y: 12 }); c.light(-5, 3, -8, 9);
    for (const [u, v, r] of [[9, -7, 3], [11, 2, 2.4], [-11, 3, 2.6]]) { c.ball(u, 0, v, r, (_d, h, y) => (y < 0 ? -1 : h < 0.2 ? B.Brass : h < 0.5 ? B.PipeIron : h < 0.75 ? B.Copper : -1), 0.9); c.p('cog', u - 1, v + r, { y: 1.3, r: 1.3, ry: rnd(u, v, 2120) }); } c.p('pipe', 5, -10, { y: 1.2, len: 7, r: 0.4 }); c.p('crane', 5, -4, { ry: -0.6 }, 1, 2); c.p('bellows', -6, 1, { ry: 0.6 }, 1, 1); c.p('anvil', -3, -1, {}, 0, 1);
    c.fire(1, 4, 4, B.Basalt); c.tent(7, 8, [1, 4]); c.tent(-6, 8, [1, 4], '#6a4a2a'); c.crates(4, 11, 4); c.lamp(3, 0); c.lamp(-3, 11);
    return { crew: ABOUT, extra: [[4, -7]], chief: [-3, -3], chest: [-9, -8, Q], jobs: [['cage', 9, 5, -1.9], ['stock', -8, 5, 0], ['flag', 3, -12, 0], ['bell', -1, 12, 0]], gate: [1, 14], folk: [[-2, 5], [3, 7]] };
  },
  // Eight pairs of a whale's ribs with hides over half of them
  ribcamp(c) {
    c.yard(13, [B.Snow, B.SnowGrass, B.Gravel]); for (let i = 0; i < 8; i++) { const u = -11 + i * 2.4, h = 7 - Math.abs(i - 3) * 0.6; for (const s of [-1, 1]) for (let t = 0; t <= 12; t++) { const a = (t / 12) * Q * 0.94; c.set(Math.round(u), Math.round(Math.sin(a) * h), Math.round(-8 + s * Math.cos(a) * 5 * (1 + 0.3 * Math.sin(a * 2))), B.WhaleBone); } } for (let u = -12; u <= 8; u++) c.set(u, 7 - Math.floor(Math.abs(u + 3) / 5), -8, B.WhaleBone); c.ball(10, 1, -8, 2.6, (d, _h, y) => (y < -1 || d < 1.4 ? -1 : B.WhaleBone), 0.9);
    for (let u = -11; u <= -2; u++) for (let t = 2; t <= 11; t++) { const a = (t / 12) * Q; c.set(u, Math.round(Math.sin(a) * 7) + 1, Math.round(-8 - Math.cos(a) * 6), rnd(u, t, 2121) < 0.12 ? B.Snow : B.Hide); if (t > 6) c.set(u, Math.round(Math.sin(a) * 7) + 1, Math.round(-8 + Math.cos(a) * 6), B.Hide); } c.light(-7, 3, -8, 9);
    c.fire(1, 3, 4, B.WhaleBone); c.rack(-1, -1, 0.2); c.tent(8, 3, [1, 3], '#b8a890'); c.tent(-6, 6, [1, 3], '#a89880'); c.p('hideFrame', 9, -3, { ry: -1 }, 0, 2); c.p('meatRail', 4, -2, { len: 4 }, 0); c.p('dryPoles', -10, 1, { len: 4, ry: Q }, 1); c.p('cresset', -3, -2, {}, 0, 2); c.p('flame', -3, -2, { y: 1.35, r: 0.4 }); c.light(-3, 1.9, -2, 8); c.crates(4, 10, 4); c.lamp(-3, 10);
    return { crew: ABOUT, extra: [[7, -1]], chief: [-3, -5], chest: [-9, -8, Q], jobs: [['cage', 10, 7, -2], ['stock', -8, 9, 0], ['flag', 6, -11, 0], ['bell', 0, 12, 0]], gate: [1, 14], folk: [[-2, 4], [3, 6]] };
  },
  // Other people's boats, taken apart and put back together as huts, a bit wrong
  lowtide(c) {
    c.yard(13, [B.Sand, B.Sand, B.CoralRock, B.Planks]); for (const [u, v, w, d, col] of [[-10, -9, 7, 5, '#2f7a8a'], [4, -11, 6, 5, '#d8a83a']] as [number, number, number, number, string][]) { c.fill(u, 0, v, u + w - 1, 2, v + d - 1, (a, y, b) => (a > u && a < u + w - 1 && b > v && b < v + d - 1 ? -1 : b === v + d - 1 && Math.abs(a - u - 3) < 1 && y < 2 ? -1 : y === 1 && (a + b) % 4 === 0 ? B.Glass : (a + b) % 3 ? B.Planks : B.TarBoard)); c.p('keelRoof', u + w / 2, v + d / 2, { y: 2.9, ry: 0, len: w + 4, span: d + 3, rise: 3, hull: '#6a5a48', color: col, text: '' }); c.light(u + 3, 1.8, v + 2, 6); }
    for (const [u, v, h] of [[-12, -2, 8], [11, -4, 9], [12, 8, 7], [-11, 9, 7]]) c.p('palm', u, v, { h, ry: u }, 0, 3); c.p('netRack', -3, -4, { len: 4 }, 0); c.p('shadeSail', 8, 0, { y: 2.6, len: 6, span: 4, h: 0.6, color: c.o.cloth }); for (const [u, v] of [[5, -2], [11, -2], [5, 2], [11, 2]]) for (let y = 0; y < 3; y++) c.set(u, y, v, B.Bamboo); c.p('barrelRack', 8, 1, { len: 3 }, 0, 1);
    c.fire(-1, 4, 4); c.tent(-8, 4, [-1, 4]); c.p('boat', 4, 10, { ry: 1.1 }, 2, 1); c.p('lobsterPots', -5, 10, {}, 1, 1); c.crates(9, 6, 5); c.p('stringLights', -6, -3.6, { y: 2.8, len: 7, h: 0.4 }); c.lamp(2, 7);
    return { crew: ABOUT, extra: [[7, -4]], chief: [-3, -2], chest: [6, -9, 0], jobs: [['cage', 10, 10, -2.2], ['stock', -8, 0, 0], ['flag', 1, -7, 0], ['bell', -1, 12, 0]], gate: [1, 14], folk: [[-3, 6], [2, 5]] };
  },
  // Boards and lamps under a cypress, and the biggest hides you have ever seen nailed out to dry
  palewater(c) {
    c.yard(13, [B.Peat, B.Clay, B.Loam]); for (const [u, v, h] of [[-8, -8, 13], [9, -9, 11], [11, 6, 10]]) { c.trunk(u, v, h, 1.7, B.WillowBark); for (const a of [0.4, 1.9, 3.5, 5]) { c.limb(u, 0, v, Math.cos(a), -0.1, Math.sin(a), 4, B.WillowBark); c.limb(u, h - 2, v, Math.cos(a), 0.3, Math.sin(a), 5, B.WillowBark); c.ball(Math.round(u + Math.cos(a) * 4), h, Math.round(v + Math.sin(a) * 4), 2.2, (d, q) => (d > 1.6 && q < 0.4 ? -1 : B.WillowLeaves), 0.5); } }
    c.fill(-6, 0, -11, 6, 0, -5, B.Planks); for (let u = -6; u <= 6; u += 6) for (const v of [-11, -5]) for (let y = 0; y < 5; y++) c.set(u, y, v, B.OakLog); c.p('roof', 0.5, -7.5, { y: 5, len: 14.5, span: 8.4, rise: 1.8, ry: 0, mat: 'reed' }); c.set(0, 0, -4, B.Planks); c.set(1, 0, -4, B.Planks); c.p('stringLights', 0.5, -4.6, { y: 4.4, len: 12, h: 0.4 }); c.p('barrel', -4, -9, { y: 1 }); c.p('furn', 2, -9, { y: 1, item: 'table', ry: 0 }); c.light(0, 3, -8, 9, '#e8f0a0');
    for (const [u, v, r] of [[-11, 0, 1.4], [-10, 5, 1.8], [11, 0, -1.4]]) c.p('hideFrame', u, v, { ry: r }, 0, 2); c.p('tenter', -4, 9, { len: 6, color: '#5a6a3a', ry: 0.2 }, 0); c.p('boat', 8, 11, { ry: -0.4 }, 2, 1); c.fire(1, 3, 4); c.tent(8, 4, [1, 3], '#6a6a4a'); c.crates(5, 8, 3); c.p('smokeRack', -6, -1, { len: 3, ry: 1.2 }, 1, 1); c.lamp(3, -2.6); c.lamp(-3, 6);
    return { crew: ABOUT, extra: [[-2, -2]], chief: [2, -3], chest: [8, -4, 0], jobs: [['cage', -9, 9, 2.2], ['stock', -8, 2, 0], ['flag', 6, 0, 0], ['bell', 1, 12, 0]], gate: [0, 14], folk: [[-2, 4], [4, 5]] };
  },
  // Six old amber trees with taps in them, and two brick kilns to boil down what comes out
  taptrees(c) {
    c.yard(14, [B.Loam, B.Dirt, B.Path]); for (const [u, v, h, l] of [[-10, -9, 13, 1], [0, -12, 15, -1], [10, -8, 12, -1], [12, 4, 11, 0], [-12, 3, 12, 1]]) { c.trunk(u, v, h, 1.6, B.OakLog, l, 0.5); c.set(u, 2, v + 2, B.AmberPane); for (const a of [0.3, 1.6, 2.9, 4.3, 5.5]) { c.ball(Math.round(u + l + Math.cos(a) * 2.6), h, Math.round(v + Math.sin(a) * 2.6), 2.8, (d, q) => (d > 2 && q < 0.4 ? -1 : q < 0.5 ? B.CapRed : B.TerraOrange), 0.6); } c.p('barrel', u + 0.6, v + 2.6, {}, 0); }
    for (const [u, v] of [[-5, -4], [6, -3]]) { c.ball(u, 0, v, 2.4, (d, _h, y) => (y < 0 || d < 1.5 ? -1 : B.RedBrick), 1.2); c.set(u, 0, v + 2, B.Air); c.set(u, 1, v + 2, B.Air); c.set(u, 3, v, B.Air); c.p('flame', u + 0.5, v + 1.4, { y: 0.1, r: 0.6 }); c.light(u + 0.5, 0.8, v + 2.4, 8, '#ffa040'); c.p('smoke', u + 0.5, v + 0.5, { y: 3.4 }); } c.p('dyeVat', 0, -6, { color: '#c8781e' }, 1, 1);
    c.fire(1, 5, 4); c.pavilion(9, 9, [1, 5], 2.5, '#e8d8a8'); c.rack(-2, 3, 0.8); c.bunt(0, 4, 1, 9); c.tent(-7, 8, [1, 5], '#a8703a'); c.p('woodpile', -9, -3, { len: 3, ry: Q }, 0, 1); c.crates(9, 1, 4); c.lamp(-2, 1); c.lamp(4, 11);
    return { crew: ABOUT, extra: [[1, -3]], chief: [1, -8], chest: [3, -8, 0], jobs: [['cage', -10, 11, 2.4], ['stock', 4, 1, 0], ['flag', -8, 1, 0], ['bell', 0, 13, 0]], gate: [1, 16], folk: [[-2, 6], [3, 8]] };
  },
  // A vat that held ten thousand bottles, on its side with a door cut in it, among rows somebody let die
  dryvat(c) {
    c.yard(14, [B.Path, B.Sandstone, B.Dirt]); for (let u = -10; u <= 0; u++) for (let v = -14; v <= -3; v++) for (let y = 0; y <= 10; y++) { const d = Math.hypot(v + 8.5, y - 4.6); if (d > 5.6 || (d <= 4.6 && u > -10 && u < 0)) continue; if (u === 0 && y < 3 && Math.abs(v + 8) <= 1) continue; if (y === 0 && d <= 4.6) continue; c.set(u, y, v, u % 5 === 0 && d > 4.6 ? B.DarkPlanks : (v + y) % 2 ? B.OakLog : B.Timber); } for (let u = -10; u <= 0; u++) for (const v of [-14, -3]) c.solid.add(u + ',' + v); c.fill(-9, 0, -11, -1, 0, -6, B.Floorboards); c.set(0, 0, -8, B.Floorboards); for (let v = -9; v <= -7; v++) c.set(1, 0, v, B.Floorboards); c.light(-5, 3.4, -8, 9); c.p('furn', -6, -8.5, { y: 1, item: 'table', ry: Q }); c.p('glow', 0.8, -7.5, { y: 4, r: 6, color: '#ffc070', lit: true });
    for (let i = 0; i < 4; i++) c.p('vineRow', 9.5, -11 + i * 2.6, { len: 8, tint: 2 }, 0); c.p('barrelRack', -11, 1, { len: 5, ry: Q }, 1, 1); c.p('winePress', 6, -1, { ry: 0.4 }, 1, 2); c.fire(0, 4, 4, B.Sandstone); c.tent(8, 5, [0, 4]); c.tent(-6, 9, [0, 4], '#c8b890'); c.p('desk', -4, 0, { ry: 0.2 }, 0, 1); c.crates(5, 10, 6); c.p('parasol', 3, -2, { color: c.o.cloth }, 0); c.lamp(3, -5); c.lamp(-3, 7);
    return { crew: ABOUT, extra: [[4, -5]], chief: [2, -7], chest: [-8, 1, Q], jobs: [['cage', 10, 9, -2.2], ['stock', -8, 5, 0], ['flag', 4, 1, 0], ['bell', 0, 13, 0]], gate: [1, 16], folk: [[-3, 5], [2, 7]] };
  },
  // Slabs that have let go of the ground, roped down like barges, and people living on the bottom ones
  lowslabs(c) {
    c.yard(13, [B.Stone, B.Gravel, B.Grass]); for (const [u, y, v, a, b] of [[-7, 5, -7, 5, 3.6], [6, 8, -8, 4.4, 3.4], [10, 4, 3, 3, 2.6], [-10, 9, 5, 3.4, 3], [0, 12, -3, 3, 2.4]]) { for (let i = -6; i <= 6; i++) for (let j = -5; j <= 5; j++) { const d = Math.hypot(i / a, j / b); if (d > 1) continue; const t = Math.round((1 - d) * 2.4); for (let q = 0; q <= t; q++) c.set(u + i, y - q, v + j, q === 0 ? B.Grass : q === t && rnd(u + i, v + j, 2122) < 0.25 ? B.Crystal : B.Stone); } for (const s of [-1, 1]) c.p('root', u + s * a * 0.8, v, { y: 0, h: y, len: s * 1.5, r: 0.4 }); c.light(u, y - 3, v, 6, '#8ae8f0'); }
    c.p('tent', -7, -7, { y: 6, ry: 0.4, color: c.o.cloth, open: true }); c.fill(-2, 0, -7, -2, 4, -7, B.Timber); c.ladder(-0.95, -6.5, 5, Q); for (const [u, v] of [[4, -6], [7, -6], [4, -9], [7, -9]]) for (let y = 0; y < 2; y++) c.set(u, y, v, B.Timber); c.p('bars', 5.9, -5.6, { len: 3, rise: 2 }); // (the hounds' kennel)
    c.fire(0, 3, 4, B.Stone); c.pavilion(-9, 1, [0, 3], 2.5, '#a8b0b8'); c.rack(2, -5, 0); c.bunt(0, 3.6, 7, 8, 0.2); c.tent(7, 8, [0, 3], '#4a5a6a'); c.p('crane', 3, -11, { ry: 0.6 }, 1, 2); for (let i = 0; i < 3; i++) c.p('rope', -3 + i, 9.5, { y: 0.3, len: 1.4, h: 0, r: 0.3 }); c.crates(-5, 9, 4); c.lamp(4, 6); c.lamp(-2, -5);
    return { crew: ABOUT, extra: [[1, -6]], chief: [-1, -7], chest: [1, -10, 0], jobs: [['cage', 9, -2, -1.6], ['stock', -4, 6, 0], ['flag', 4, 0, 0], ['bell', 0, 12, 0]], gate: [1, 14], folk: [[-3, 4], [2, 6]] };
  },
  // A well in the glare with nine waterskins hung over it, tents in a half moon, shade slung between
  nineskins(c) {
    c.yard(14, [B.Sand, B.Sandstone, B.Sand]); c.p('wellhead', 0.5, -0.5, {}, 1, 1); for (const s of [-3, 3]) for (let y = 0; y < 4; y++) c.set(s, y, -1, B.Timber); c.fill(-3, 4, -1, 3, 4, -1, B.Timber); for (let i = 0; i < 9; i++) c.p('fruit', -2.2 + i * 0.6, -0.5, { y: 3.1, r: 0.05, h: 0.1, color: '#7a4a2a' });
    const cols = [c.o.cloth, '#e0c890', '#8a3a4a', '#d8a04a', '#c8b890']; cols.forEach((col, i) => { const a = Math.PI + 0.25 + i * 0.66; c.tent(Math.cos(a) * 10, Math.sin(a) * 10, [0, 0], col); }); for (const [u, v, ry, col] of [[-7, 1, 0.5, '#e8dcc0'], [7, 1, -0.5, c.o.cloth], [0, -6, 0, '#d8a04a']] as [number, number, number, string][]) { c.p('shadeSail', u, v, { y: 2.8, len: 7, span: 4, h: 0.7, ry, color: col }); for (const s of [-1, 1]) { const a = Math.round(u + Math.cos(ry) * s * 3.4), b = Math.round(v - Math.sin(ry) * s * 3.4); for (let y = 0; y < 3; y++) c.set(a, y, b, B.Timber); } }
    for (const [u, v, h] of [[12, -5, 4], [-12, 6, 3], [11, 9, 5]]) for (let y = 0; y < h; y++) c.set(u + (y > 2 ? 1 : 0), y, v, B.Blackstone); c.fire(0, 6, 4, B.Sandstone); c.p('furn', -6, 2, { item: 'rug', tint: 1 }); c.p('furn', 6, 2, { item: 'rug', tint: 2 }); c.crates(-9, 8, 4); c.p('trough', 4, 3, { ry: 0.3 }, 1, 1); c.lamp(-3, 3); c.lamp(4, 9);
    return { crew: [[-3, 8], [4, 7], [-4, -4], [4, -4], [-8, 4], [8, 5]], extra: [[0, 3], [-6, -1]], chief: [0, -8], chest: [3, -9, 0], jobs: [['cage', 10, 5, -1.8], ['stock', -7, 6, 0], ['flag', 5, -7, 0], ['bell', 1, 12, 0]], gate: [0, 16], folk: [[-3, 5], [3, 5], [0, 9]] };
  },
  // A trench forty feet long through somebody's graveyard, and the spoil thrown up either side
  longpit(c) {
    c.yard(14, [B.Ash, B.Gravel, B.Dirt]); for (let u = -11; u <= 9; u++) for (let v = -9; v <= -5; v++) { const step = u > 6 ? u - 6 : 0, dep = 3 - step; if (dep <= 0) continue; for (let y = -dep; y < 0; y++) c.set(u, y, v, B.Air); c.set(u, -dep - 1, v, B.Spoil); c.solid.add(u + ',' + v); if (u % 5 === 0) for (const s of [-10, -4]) c.set(u, -1, s, B.Timber); } for (let u = -10; u <= 6; u += 4) { c.p('grave', u + 0.5, -10.6, { tint: u & 3, ry: 0.1 - rnd(u, 1, 2123) * 0.4 }, 0); c.set(u, -3, -7, B.OakLog); c.set(u + 1, -3, -7, B.OakLog); } c.light(-6, -1, -7, 7, '#c8d8a0'); c.light(2, -1, -7, 7, '#c8d8a0');
    for (let u = -10; u <= 6; u++) { const h = Math.round(0.6 + rnd(u, 3, 2124) * 1.6); for (let y = 0; y < h; y++) c.set(u, y, -13, B.Spoil); } c.fill(-3, -1, -9, -2, -1, -5, B.Planks); for (const [u, v, h] of [[-12, 0, 8], [11, -9, 9]]) { c.trunk(u, v, h, 0.9, B.Timber, 1, 0); for (const a of [0.5, 2.4, 4.4]) c.limb(u + 0.7, h - 3, v, Math.cos(a), 0.7, Math.sin(a), 4, B.Timber); }
    c.fire(1, 4, 4, B.Stone); c.tent(-7, 3, [1, 4]); c.tent(8, 4, [1, 4], '#4a4a48'); c.p('cart', 10, -2, { ry: 1.4 }, 1, 1); c.p('desk', -4, 0, { ry: 0.3 }, 0, 1); c.p('crane', 5, -2, { ry: 2.6 }, 1, 2); c.crates(-4, 10, 4); c.lamp(-9, -3); c.lamp(4, 8); for (const [u, v] of [[9, 9], [11, 7], [-10, 9]]) c.p('grave', u, v, { tint: 2, ry: 0.5 }, 0);
    return { crew: ABOUT, extra: [[0, -2]], chief: [2, -2], chest: [-8, 0, 0.6], jobs: [['cage', 7, 10, -2.6], ['stock', -5, 5, 0], ['flag', -2, 1, 0], ['bell', 1, 13, 0]], gate: [1, 16], folk: [[-2, 5], [3, 7]] };
  },
  // A shepherd's hut the deserters found, with a wall of cut snow round it as they were taught at the garrison
  coldkettle(c) {
    c.yard(13, [B.Snow, B.SnowGrass, B.Gravel]); c.ring(12, S + 0.3, S + Math.PI * 2 - 0.3, 2, 2, () => B.Snow); for (let i = 0; i < 26; i += 2) { const a = S + 0.3 + (i / 26) * (Math.PI * 2 - 0.6); c.set(Math.round(Math.cos(a) * 12), 2, Math.round(Math.sin(a) * 12), B.Snow); } c.k.house(c.cx - 6, c.cz - 10, 10, 6, 1, c.base, 'snow', 's', { wall: B.Stone, frame: B.PineLog, front: 'quoined', role: 'home', signs: false, stone: B.Granite, doorPaint: '#4a5a6a' }); c.solidBox(-7, -11, 5, -3);
    for (const [u, v] of [[-9, 0], [9, 0]]) { for (let y = 0; y < 4; y++) c.set(u, y, v, y === 3 ? B.Snow : B.Stone); } for (const s of [-1, 1]) { c.p('cresset', s * 5, 12, {}, 0, 2); c.p('flame', s * 5, 12, { y: 1.35, r: 0.4 }); c.light(s * 5, 1.9, 12, 8); } c.fire(0, 3, 4, B.PineLog); c.p('tent', 8, -6, { ry: -1, color: '#aab2ba', open: true }, 1); c.tent(-7, 6, [0, 3], '#6a7a8a'); c.tent(7, 5, [0, 3], '#6a7a8a'); for (const v of [-6.5, -5.2]) c.p('butt', -8.5, v, { ry: Q }, 0, 1); c.p('woodpile', 5, -2, { len: 3 }, 0, 1); c.crates(-9, 3, 3); c.lamp(-3, -2.4);
    return { crew: [[-3, 6], [4, 5], [3, 0], [-4, 0], [2, 9], [-2, 9]], extra: [[6, 2]], chief: [-1, -2], chest: [6, -9, 0], jobs: [['cage', 9, -3, -1.4], ['stock', -8, -3, 0], ['flag', 4, 10, 0], ['bell', -4, 10, 0]], gate: [0, 15], folk: [[-2, 4], [3, 3]] };
  },
  // Three big boats turned over on the stones, a door let into each
  upturnedrow(c) {
    c.yard(14, [B.Gravel, B.Gravel, B.Cobble, B.Sand]); for (const [u, v, w, col] of [[-12, -9, 8, '#3a6a6a'], [-2, -11, 8, '#8a4a3a'], [7, -8, 7, '#5a6a7a']] as [number, number, number, string][]) { c.fill(u, 0, v, u + w - 1, 1, v + 4, (a, y, b) => (a > u && a < u + w - 1 && b > v && b < v + 4 ? -1 : b === v + 4 && a >= u + 3 && a <= u + 4 ? -1 : B.TarBoard)); c.p('keelRoof', u + w / 2, v + 2.5, { y: 1.9, ry: 0, len: w + 5, span: 8, rise: 3.8, hull: '#3a3630', color: col, text: '' }); c.light(u + 4, 1.4, v + 2, 6); c.p('glow', u + 4, v + 5.6, { y: 1.9, r: 5, color: '#ffc070', lit: true }); }
    c.p('netRack', -9, 1, { len: 5, ry: 0.2 }, 0); c.p('netRack', 10, 1, { len: 4, ry: -0.3 }, 0); c.p('lobsterPots', -11, 6, {}, 1, 1); c.p('dryPoles', 8, 9, { len: 5, ry: 0.4 }, 1); for (let i = 0; i < 5; i++) c.p('rope', -4 + i * 1.4, 10.4, { y: 0.3, len: 1.2, h: 0, r: 0.25 }); c.fire(0, 3, 4, B.Cobble); c.tent(-7, 8, [0, 3], '#4a5a5e'); c.p('boat', 11, 5, { ry: 1.5 }, 1, 1); c.crates(4, -3, 4); c.lamp(-3, -4); c.lamp(4, 7);
    return { crew: ABOUT, extra: [[6, -2], [-5, -3]], chief: [2, -5], chest: [6, -11, 0], jobs: [['cage', 7, 5, -2], ['stock', -6, 3, 0], ['flag', -2, 8, 0], ['bell', 2, 12, 0]], gate: [1, 16], folk: [[-2, 5], [3, 1]] };
  },
  // One great willow with baskets hung in it, each big enough to sleep in, or be kept in
  baskets(c) {
    c.yard(14, [B.Grass, B.Loam, B.Path]); c.trunk(0, -6, 14, 3, B.WillowBark, 0.5, 0.5); for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2, l = 7 + (i % 3); c.limb(0, 11 + (i % 3), -6, Math.cos(a), 0.12, Math.sin(a), l, B.WillowBark); const u = Math.round(Math.cos(a) * l), v = Math.round(-6 + Math.sin(a) * l); c.ball(u, 13 + (i % 3), v, 3, (d, h) => (d > 2 && h < 0.35 ? -1 : B.WillowLeaves), 0.6); for (let j = 0; j < 5; j++) { const p = u + Math.round((rnd(i, j, 2125) - 0.5) * 6), q = v + Math.round((rnd(j, i, 2126) - 0.5) * 6); for (let y = 0; y < 3 + rnd(i * 3, j, 2127) * 4; y++) c.set(p, Math.round(12 - y), q, B.WillowLeaves); } } for (let i = 0; i < 7; i++) { const a = i * 0.9; c.limb(Math.cos(a) * 2.4, 0, -6 + Math.sin(a) * 2.4, Math.cos(a), -0.2, Math.sin(a), 3, B.WillowBark); }
    for (const [u, y, v, r] of [[-7, 6, -3, 2.4], [7, 7, -5, 2.6], [4, 5, 2, 2.1], [-4, 8, 2, 2], [-6, 5, -11, 2.3]]) { c.ball(u, y, v, r, (d, h, dy) => (d < r - 0.9 ? -1 : dy > r - 1.2 ? -1 : h < 0.15 ? -1 : B.Wicker), 1.1); c.p('root', u + 0.5, v + 0.5, { y: y + r, h: 12 - y - r, len: 0.2, r: 0.2 }); c.light(u, y, v, 6, '#e8f0a0'); }
    c.fire(0, 6, 4, B.WillowBark); c.pavilion(10, 7, [0, 6], 2.5, '#e8e0b0'); c.rack(-4, 5, 1.2); c.tent(-10, 6, [0, 6], '#b8a868'); for (const [u, v] of [[-9, -8], [10, -9]]) c.p('woodpile', u, v, { len: 3 }, 0, 1); c.p('desk', 6, 0, { ry: -0.6 }, 0, 1); c.crates(-6, 11, 3); c.lamp(5, 10); c.p('motes', 0, 0, { r: 9, h: 9, color: '#d8ff9a' });
    return { crew: ABOUT, extra: [[-4, 0]], chief: [0, 0], chest: [4, -8, 0], jobs: [['cage', 10, 0, -1.5], ['stock', -9, 1, 0], ['flag', -3, 10, 0], ['bell', 2, 13, 0]], gate: [1, 16], folk: [[-3, 7], [3, 7]] };
  },
  // Two piers of the old aqueduct with half an arch still between them, scaffolded so they can saw it up
  pickersarch(c) {
    c.yard(14, [B.Path, B.Travertine, B.Dirt]); const st = (u: number, y: number, v: number) => (y % 5 === 4 ? B.CarvedStone : rnd(u * 3 + y, v, 2128) < 0.12 ? B.Sandstone : B.Travertine); c.fill(-11, 0, -10, -7, 11, -6, (u, y, v) => (y > 10 - rnd(u, v, 2129) * 2 ? -1 : st(u, y, v))); c.fill(5, 0, -10, 9, 13, -6, (u, y, v) => (y > 13 - rnd(u, v, 2130) * 4 ? -1 : st(u, y, v)));
    for (let u = -7; u <= 5; u++) { const a = (u + 1) / 6.4, y = Math.round(6 + Math.sqrt(Math.max(0, 1 - a * a)) * 5.4); if (u >= -1 && u <= 1) continue; for (let v = -9; v <= -7; v++) for (let t = 0; t < 2; t++) c.set(u, y + t, v, B.CarvedStone); } for (const [u, v] of [[-1, -4], [2, -5], [1, -3]]) c.set(u, 0, v, B.CarvedStone); c.set(-1, 1, -4, B.CarvedStone); // (what came down)
    for (const u of [4, 7, 10]) for (let y = 0; y < 9; y++) c.set(u, y, -4, B.Bamboo); for (const y of [4, 8]) c.fill(4, y, -5, 10, y, -4, B.Planks); c.ladder(9.5, -2.95, 4, 0); c.p('crane', -9, -3, { ry: 0.2 }, 1, 2); c.p('statue', -4, -11, { ry: 0.3 }, 0, 3); c.p('statue', 12, -2, { ry: -1 }, 0, 3); c.fire(0, 5, 4, B.Travertine); c.pavilion(-9, 7, [0, 5], 2.7, '#f0e8d8'); c.rack(3, 4, -0.8); c.tent(8, 8, [0, 5], '#e8dcc0'); c.p('desk', 4, 1, { ry: -0.4 }, 0, 1); c.p('parasol', 4.6, 2.2, { color: '#c8a050' }, 0); c.crates(-3, 11, 6); c.p('cart', -11, 2, { ry: 0.2 }, 1, 1); c.lamp(-4, -1); c.lamp(5, 11);
    return { crew: ABOUT, extra: [[-1, -1], [7, 0]], chief: [2, -1], chest: [2, -9, 0], jobs: [['cage', 11, 4, -1.7], ['stock', -5, 2, 0], ['flag', 0, 10, 0], ['bell', 3, 13, 0]], gate: [1, 16], folk: [[-3, 6], [3, 7]] };
  },
  // A tower built for doves, with goats round the bottom of it and somebody else's letters at the top
  doveloft(c) {
    c.yard(13, [B.Limestone, B.Path, B.Gravel]); for (let y = 0; y < 15; y++) for (let u = -5; u <= 5; u++) for (let v = -13; v <= -3; v++) { const d = Math.hypot(u, v + 8), r = y < 11 ? 4.3 : 4.3 - (y - 10) * 0.95; if (d > r + 0.25 || (d < r - 0.8 && y < 14)) continue; if (y < 3 && v > -8 && Math.abs(u) < 1) continue; c.set(u, y, v, y === 10 || y === 3 ? B.BandedLime : y > 10 ? B.PickedStone : y > 3 && (y + u) % 2 ? B.DoveHoles : B.Limestone); } c.light(0, 2.4, -8, 8); c.light(0, 12, -3.4, 5); c.p('banner', 0, -3.4, { y: 9, color: c.o.cloth, ry: 0 });
    c.k.drystone(c.cx + 6, c.cz - 9, c.cx + 12, c.cz - 9); c.k.drystone(c.cx + 12, c.cz - 9, c.cx + 12, c.cz - 2); c.k.drystone(c.cx + 6, c.cz - 9, c.cx + 6, c.cz - 4); c.solidBox(6, -9, 12, -2); c.k.s.animals = [...(c.k.s.animals ?? []), ...[[8, -6], [10, -5], [9, -3]].map(([u, v]) => ({ kind: 'sheep', x: c.cx + u + 0.5, z: c.cz + v + 0.5, r: 2 }) as never)];
    c.fire(0, 3, 4, B.Limestone); c.tent(-8, -2, [0, 3]); c.tent(-7, 6, [0, 3], '#c8b890'); c.p('cheeseRack', 7, 3, { ry: -Q }, 0, 1); c.p('desk', 4, -1, { ry: -0.3 }, 0, 1); c.p('trough', 9, 0, {}, 1, 1); c.crates(5, 9, 4); c.p('washLine', -10, 2, { len: 4, ry: Q }); c.lamp(-3, -3); c.lamp(3, 7);
    return { crew: ABOUT, extra: [[5, 2]], chief: [0, -2], chest: [-6, -8, Q], jobs: [['cage', 9, 7, -2.1], ['stock', 2, 6, 0], ['flag', -4, 10, 0], ['bell', 0, 12, 0]], gate: [1, 14], folk: [[-3, 4], [3, 5]] };
  },
  // The end of a cane field that somebody set light to, and the overseers' white tent pitched on the ash
  burntrow(c) {
    c.yard(14, [B.Dirt, B.Loam, B.Path]); for (let u = -13; u <= 13; u++) for (let v = -14; v <= -7; v++) { if (Math.abs(u) < 3 || u % 3 === 0 || Math.hypot(u, v) > 15.5) continue; const burnt = u > 2; const h = burnt ? (rnd(u, v, 2131) < 0.4 ? 1 : 0) : 3 + Math.floor(rnd(u, v, 2132) * 2); c.k.set(c.cx + u, c.base - 1, c.cz + v, burnt ? B.Ash : B.Loam); for (let y = 0; y < h; y++) c.set(u, y, v, burnt ? B.SootStone : B.SugarCane); if (burnt && rnd(v, u, 2133) < 0.06) { c.p('flame', u + 0.5, v + 0.5, { y: 0, r: 0.3 }); c.p('smoke', u + 0.5, v + 0.5, { y: 1 }); } }
    c.p('shadeSail', 0.5, -5, { y: 3.4, len: 8, span: 5, h: 0, color: '#f0e8d8' }); for (const [u, v] of [[-3, -7], [4, -7], [-3, -3], [4, -3]]) for (let y = 0; y < 4; y++) c.set(u, y, v, B.Whitestone); c.p('desk', 0.5, -5.6, { ry: 0 }, 0, 1); c.p('furn', 0.5, -4, { item: 'rug', tint: 1 });
    c.lean(-12, -3, 6, 5, 3, 'oldthatch', B.OakLog); for (const u of [-10.5, -8.5]) { c.p('dyeVat', u, -0.6, { color: '#6a3a14' }, 1, 1); c.p('smoke', u, -0.6, { y: 3 }); } c.light(-9, 1, 2.6, 8, '#ff9040'); c.fire(1, 4, 4); c.pavilion(9, 1, [1, 4], 2.9, '#f0e8d8'); c.rack(-3, 5, 1.2); c.tent(8, 8, [1, 4]); c.p('cart', -8, 8, { ry: 0.7 }, 1, 1); c.p('barrelRack', 11, -4, { len: 4, ry: Q }, 1, 1); c.crates(4, 11, 4); c.lamp(-3, 0); c.lamp(5, -1);
    return { crew: ABOUT, extra: [[6, -4]], chief: [1, -2], chest: [2, -8, 0], jobs: [['cage', -11, 5, 1.9], ['stock', 4, 1, 0], ['flag', -4, 9, 0], ['bell', 0, 13, 0]], gate: [1, 16], folk: [[-2, 5], [3, 7], [5, 5]] };
  },
  // Four iron kettles on the boil by a pool of black, and barrels up in a heap as high as a house
  blackkettles(c) {
    c.yard(14, [B.Dirt, B.Peat, B.Tar]); for (let v = -12; v <= -3; v++) for (let u = -13; u <= -3; u++) if (Math.hypot((u + 8) / 1.2, v + 7.5) < 4.4 - rnd(u, v, 2134)) { c.k.set(c.cx + u, c.base - 1, c.cz + v, B.TarWet); c.solid.add(u + ',' + v); } c.fill(-9, 0, -12, -8, 0, -3, B.Planks);
    for (let i = 0; i < 3; i++) { const u = 1 + i * 4, v = -9 + (i % 2) * 2; c.fill(u - 1, 0, v - 1, u + 1, 0, v + 1, (a, _y, b) => (b === v + 1 && a === u ? B.Emberstone : (a + b) % 3 ? B.RedBrick : B.Cobble)); c.p('dyeVat', u + 0.5, v + 0.5, { color: '#120e0c', y: 1 }, 1, 1); c.light(u + 0.5, 0.8, v + 2.4, 6, '#ff8030'); c.p('smoke', u + 0.5, v + 0.5, { y: 3 }); } for (let y = 0; y < 4; y++) for (let i = 0; i < 4 - y; i++) for (let j = 0; j < 2; j++) c.p('barrel', 8 + i * 0.95 + y * 0.48, -4 + j * 0.95, { y: y * 0.92 }); c.fill(8, 0, -4, 11, 1, -3, B.Barrier);
    c.lean(-12, 1, 6, 5, 3, 'shingle', B.OakLog); c.p('barrelRack', -9.4, 2.2, { len: 4 }, 0); c.p('netRack', -4, -1, { len: 4, ry: 0.4 }, 0); c.fire(1, 4, 4); c.tent(8, 3, [1, 4]); c.tent(6, 10, [1, 4], '#4a3a2e'); c.p('cart', -7, 9, { ry: 0.4 }, 1, 1); c.crates(11, 7, 3); c.lamp(-1, -4); c.lamp(-2, 9);
    return { crew: ABOUT, extra: [[4, -5]], chief: [3, -3], chest: [-10, 4, 0], jobs: [['cage', 10, 10, -2.3], ['stock', -4, 2, 0], ['flag', -1, 1, 0], ['bell', 1, 13, 0]], gate: [1, 16], folk: [[-2, 5], [3, 7]] };
  },
  // A glasshouse against a wall of basalt: two furnaces, bottles by the thousand, and heat you can lean on
  glassyard(c) {
    c.yard(14, [B.Basalt, B.Ash, B.Gravel]); for (let u = -13; u <= 13; u++) { const v = Math.round(-12 + Math.abs(u) * 0.18), h = Math.round(4 + rnd(Math.floor(u / 2), 4, 2135) * 5); for (let t = 0; t < 2; t++) for (let y = 0; y < h - t * 2; y++) c.set(u, y, v + t, B.ColumnBasalt); }
    for (const [u, v] of [[-6, -6], [5, -6]]) { c.ball(u, 0, v, 2.8, (d, _h, y) => (y < 0 || d < 1.8 ? -1 : y === 1 ? B.Emberstone : B.RedBrick), 1.1); c.fill(u, 3, v, u, 7, v, B.RedBrick); c.set(u, 1, v + 2, B.Air); c.set(u, 1, v + 3, B.Air); c.p('flame', u + 0.5, v + 1.6, { y: 1, r: 0.7 }); c.light(u + 0.5, 1.6, v + 3, 9, '#ff7030'); c.p('smoke', u + 0.5, v + 0.5, { y: 8 }); }
    for (const [u, v, r] of [[11, -3, 2.2], [-11, 2, 2.4], [10, 9, 1.8]]) c.ball(u, 0, v, r, (_d, h, y) => (y < 0 ? -1 : h < 0.3 ? B.BottleGreen : h < 0.55 ? B.BottleAmber : h < 0.75 ? B.SeaGlass : -1), 0.8); c.lean(-3, -8, 5, 4, 4, 'copper', B.PipeIron); for (const u of [-2, 3]) c.fill(u, 0, -3, u, 5, -3, B.PipeIron); c.fill(-2, 6, -3, 3, 6, -3, B.PipeIron); c.p('glassChandelier', 0.5, -2.5, { y: 6, r: 1.4 }); c.p('desk', 0.5, -2.5, {}, 0, 1); c.fire(1, 4, 4, B.Basalt); c.tent(8, 4, [1, 4]); c.tent(-6, 8, [1, 4], '#5a3a3a'); c.p('bellows', -10, -2.5, { ry: 1 }, 1, 1); c.crates(5, 10, 5); c.lamp(-3, 1); c.lamp(4, 7);
    return { crew: ABOUT, extra: [[6, -1], [-3, -1]], chief: [2, -2], chest: [1, -9, 0], jobs: [['cage', -10, 7, 2.1], ['stock', 5, 1, 0], ['flag', -4, 3, 0], ['bell', 0, 13, 0]], gate: [1, 16], folk: [[-2, 5], [3, 7]] };
  },
};

/** What each has round it, and how much of the ring's been left out. */
const EDGE: Record<string, [CampEdge, number]> = { nettledip: ['wattle', 0.35], deadelm: ['stakes', 0.3], skinners: ['stakes', 0.45], brokenmeg: ['net', 0.5], jumperscut: ['bags', 0.45], glimmerpit: ['bags', 0.6], kittiwake: ['brush', 1], eelhouse: ['wattle', 0.4], whealnobody: ['bags', 0.55], blackcap: ['brush', 0.4], scrapyard: ['scrap', 0.2], ribcamp: ['bone', 0.3], lowtide: ['net', 0.4], palewater: ['stakes', 0.55], taptrees: ['brush', 0.4], dryvat: ['wattle', 0.55], lowslabs: ['stakes', 0.6], nineskins: ['bags', 0.6], longpit: ['brush', 0.45], coldkettle: ['stakes', 1], upturnedrow: ['net', 0.35], baskets: ['wattle', 0.3], pickersarch: ['bags', 0.6], doveloft: ['brush', 0.6], burntrow: ['stakes', 0.5], blackkettles: ['scrap', 0.45], glassyard: ['scrap', 0.5] };
export const OUTLAW_LAYOUTS = Object.keys(LAYS);

/** Build one of the camps, and say where its people and its jobs are. */
export function buildOutlawCamp(k: TownKit, o: OutlawCamp, base: number): Site['act'] {
  const c = new Camp(k, o, o.x, o.z, base), L = LAYS[o.id](c);
  k.rect(o.x - 16, o.z - 16, o.x + 16, o.z + 16);
  const [kind, skip] = EDGE[o.id]; c.edge(kind, L.gate, skip);
  c.path(L.gate[0], L.gate[1] - 2, 16, [B.Path, B.Dirt]);
  const at = (p: UV, room = 1): [number, number, number] => { const [u, v] = c.open(p[0], p[1], room); return [o.x + u, base, o.z + v]; };
  // (what's fixed first, so nobody's stood in it)
  const jobs = L.jobs.map(([kind, u, v, ry]) => { const p = at([u, v], kind === 'cage' || kind === 'stock' ? 2 : 1), a = Math.floor(p[0]) - o.x, b = Math.floor(p[2]) - o.z, r = kind === 'cage' || kind === 'stock' ? 1 : 0; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { c.solid.add(a + i + ',' + (b + j)); if (kind !== 'stock' || (i + j) % 2 === 0) for (let y = 0; y < (kind === 'stock' ? 1 : 2); y++) k.set(o.x + a + i, base + y, o.z + b + j, B.Barrier); } return { kind, x: p[0], y: base, z: p[2], ry }; });
  const chest = at([L.chest[0], L.chest[1]], 1); k.s.props.push({ t: 'furn', item: 'chest', x: chest[0], y: base, z: chest[2], ry: L.chest[2] }); c.solid.add(Math.floor(chest[0] - o.x) + ',' + Math.floor(chest[2] - o.z));
  const spawns = L.crew.map((p): [number, number, number, string] => [...at(p), 'hand']), extra = L.extra.map((p, i): [number, number, number, string] => [...at(p), o.extra[i % o.extra.length]]);
  const chief = at(L.chief), gate = at(L.gate);
  return { kind: 'outlaw', spawns: [...spawns, ...extra], boss: [...chief, 'chief'], chest, outlaw: { id: o.id, jobs, gate, folk: [...L.folk, L.folk[0]].slice(0, Math.max(2, L.folk.length)).map((p) => at(p, 0)), chief } } as Site['act'];
}
