import * as THREE from 'three';
import { Fireworks, SHELLS, type Shell } from './Fireworks';
import { COMMON_PICTURES, PICTURES, ROCKET, ROCKETS, SAID, showAt, TOWN_COLOURS as C, yearTurning, type FireTown, type Show, type ShowStyle } from '../data/newYear';
import { FESTIVALS } from '../data/festivals';
import { POSTS } from '../data/travel';
import { coastX, heightAt, SEA } from '../world/terrain';
import { AMBRY, STAIR_LANDING } from '../world/serra';
import { OSTRA } from '../world/ostra';
import { PERCH } from '../world/perch';
import { VERRUM } from '../world/verrum';
import { Humanoid, type Appearance } from '../entities/humanoid';
import { characterDetail } from '../entities/lod';
import type { VoxelWorld } from '../world/VoxelWorld';
import type { Sky } from '../world/Sky';
import type { Sfx } from '../systems/Audio';
import type { MapMarker } from '../ui/Hud';

// NEW YEAR (owner 2026-12-31; data/newYear.ts says when, and why it's every hour). A minute before the hour the light goes. People have
// been coming out to stand about since before that. The last ten seconds are counted, and then every city in the world goes up at once,
// each in its own colours and with its own pictures, for six minutes. What goes up when is worked out from the stroke and the town's
// name, so everybody in the square (and on the hill over the next one) is watching the same thing. A box of rockets stands by for
// anyone who'd rather help.

const HAPPY = 'HAPPY NEW YEAR';
/** How far off a city's fireworks are still worth lighting. */
const SEEN = 7500;
/** Where the crowd is, and how many come out. */
const CROWD = 28, NEAR = 85;

/** The cities. `stand` is where people watch from; where the rockets go up from is found from the lie of the land (fireAt). */
const post = (id: string, name: string, colours: string[], own: string[], style: ShowStyle, show: string): FireTown => { const p = POSTS.find((s) => s.id === id)!; return { id, name, x: p.x, z: p.z, stand: [p.x, p.z], colours, own, style, show }; };
const at = (id: string, name: string, x: number, z: number, colours: string[], own: string[], style: ShowStyle, show: string): FireTown => ({ id, name, x, z, stand: [x, z], colours, own, style, show });
export const FIRE_TOWNS: FireTown[] = [
  post('hollin', 'Hollin Ford', C.charter, ['oak', 'trout'], 'parish', 'What the Parish Could Afford'),
  post('aldermere', 'Ansbury', C.charter, ['crown', 'griffin'], 'guild', 'The Guilds, in Order of Subscription'),
  at('gullmouth', 'Gullmouth', Math.floor(coastX(600)) - 30, 600, C.sea, ['ship', 'griffin'], 'harbour', 'All the Boats Come Home'),
  post('harrowgate', 'Harrowgate Works', C.works, ['comet', 'sword'], 'foundry', 'Third Shift'),
  post('coldhearth', 'Kelderby', C.snow, ['hen', 'lantern'], 'snow', 'Quiet, for the Sheep'),
  post('cragsby', 'Cragsby', C.sea, ['hen', 'trout'], 'harbour', 'Off the End of the Jetty'),
  post('holme', 'Holme Staithe', C.reed, ['trout', 'ship'], 'parish', 'Mind the Reeds'),
  post('scarrow', 'Scarrow Tor', C.snow, ['dragon', 'sword'], 'snow', 'Lights on the Tor'),
  post('mewstones', 'The Mewstones', C.sea, ['ship', 'trout'], 'harbour', 'For Those Out Late'),
  post('inkholm', 'Gillsby Staithe', C.glass, ['lantern', 'ship'], 'glass', 'Ink and Water'),
  post('sickle', 'Hookness', C.red, ['ship', 'sword'], 'dance', 'The Hookness Reel'),
  post('kell', 'Brasswick', C.copper, ['lute', 'comet'], 'foundry', 'Brass, and Plenty of It'),
  post('verandah', 'Verandah', C.copper, ['sheep', 'crown'], 'parade', 'The King Has Seen the Programme'),
  post('callis', 'Callis', C.assembly, ['turtle', 'crown'], 'parade', 'A Motion to Celebrate, Carried'),
  post('saltpenny', 'Saltpenny Key', C.sea, ['turtle', 'trout'], 'harbour', 'Penny Rockets'),
  post('coldharbour', 'Cold Harbour', C.snow, ['ship', 'dragon'], 'snow', 'White on Black'),
  post('vikingcity', 'Viking City', C.red, ['ship', 'heart'], 'dance', 'Row, Row, Row'),
  post('northgate', 'Northgate', C.assembly, ['sword', 'comet'], 'triumph', 'By Ranks, From the Left'),
  post('reedwater', 'Reedwater', C.reed, ['turtle', 'lantern'], 'parish', 'Keep It off the Thatch'),
  post('branchley', 'Branchley', C.reed, ['oak', 'lute'], 'glass', 'Lanterns up the Trees'),
  post('cala', 'Cala Roja', C.red, ['ship', 'heart'], 'dance', 'Till the Neighbours Join In'),
  post('liftwick', 'Liftwick', C.glass, ['comet', 'griffin'], 'glass', 'Things That Hang in the Air'),
  post('tenwells', 'Tenwells', C.works, ['sheep', 'comet'], 'foundry', 'Ten Wells, Ten Bangs'),
  post('conch', 'Conch Key', C.sea, ['turtle', 'heart'], 'dance', 'Barefoot'),
  at('stair', 'The Stair', STAIR_LANDING.x, STAIR_LANDING.z, C.serra, ['ship', 'griffin'], 'harbour', 'A Thousand Steps Down to the Sea'),
  at('ambry', 'Ambry', AMBRY.x, AMBRY.z, C.serra, ['lute', 'heart'], 'parade', 'The Guildhalls Outdo Each Other'),
  at('ostra', 'Ostra', OSTRA.x, OSTRA.z, C.glass, ['lantern', 'sheep'], 'glass', 'Blown, Not Thrown'),
  at('perch', 'The Perch', PERCH.x, PERCH.z, C.snow, ['griffin', 'dragon'], 'snow', 'Seen from Above'),
  at('verrum', 'Verrum', VERRUM.x, VERRUM.z, C.red, ['crown', 'sword'], 'triumph', 'The Triumph'),
];

/** The openest square in each, and which way to look from it so there's the least roof in the way (measured in the game, 2026-12-31). */
const SQUARE: Record<string, [number, number, number]> = {
  gullmouth: [1769, 600, 0], hollin: [193.5, 151.5, 2], aldermere: [832.5, 384.5, 11], harrowgate: [1000.5, 1003.5, 0], coldhearth: [307.5, 1468.5, 0], 
  cragsby: [249.5, -996.5, 23], holme: [-889.5, 1010.5, 8], scarrow: [341.5, 2965.5, 18], mewstones: [2351.5, 725.5, 12], inkholm: [2483.5, 1641.5, 15], 
  sickle: [3262.5, -1606.5, 11], kell: [2354.5, -552.5, 7], verandah: [-2883.5, 1918.5, 20], stair: [703.5, 4856.5, 15], ambry: [900, 7482, 22], 
  ostra: [2884, 6080, 2], verrum: [1903, 7988, 8], northgate: [6925.5, -1189.5, 4], branchley: [7136.5, 1631.5, 7], conch: [5200.5, 3331.5, 0], 
  saltpenny: [4966.5, 3692.5, 0], tenwells: [7482.5, -196.5, 0], reedwater: [7726.5, 2542.5, 1], liftwick: [7863.5, 221.5, 23], coldharbour: [8586.5, -1095.5, 23], 
  perch: [-655.5, 6868.5, 0], callis: [8532.5, 1080.5, 13], cala: [8861.5, 905.5, 0], vikingcity: [9700.5, 1196.5, 7],
};
for (const t of FIRE_TOWNS) { const q = SQUARE[t.id]; if (q) { t.stand = [q[0], q[1]]; t.aim = q[2]; } }

/** One thing going up. `x`: along the line it's fired from; `d`: nearer or further; `h`: how high it bursts. */
interface Cue { t: number; x: number; d: number; h: number; size: number; colours: string[]; kind?: Shell; picture?: string; words?: string; logo?: boolean; fan?: number }

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const rng = (seed: number) => { let a = seed | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/**
 * The whole of one town's show, in the order it goes up. The turn of the year opens and closes the same everywhere (the year, the realm's
 * name, everything left in the shed); what's between is the town's own (owner 2026-12-31: "have different cities do different shows"):
 * three movements of it, in an order that changes from one show to the next.
 */
export function showOf(town: FireTown, s: { at: number; secs: number; eve: boolean }, year: number): Cue[] {
  const r = rng(hash(town.id) ^ Math.floor(s.at / 60_000)), out: Cue[] = [], pick = <T,>(a: readonly T[]): T => a[Math.floor(r() * a.length)];
  const all = Object.values(C), gold = ['#ffae2c', '#ffe6a0'], silver = ['#c4d8ff', '#ffffff'], own = town.colours;
  const shell = (t: number, kind: Shell, size = 38 + r() * 20, x = (r() - 0.5) * 150, colours = r() < 0.6 ? own : pick(all), h = 112 + r() * 52) => out.push({ t, x, d: (r() - 0.5) * 50, h, size, colours, kind });
  const pics = [...town.own, ...COMMON_PICTURES.filter((p) => !town.own.includes(p)).sort(() => r() - 0.5)]; let shown = 0;
  const picture = (t: number, x = (r() - 0.5) * 60, size = 44, h = 132) => out.push({ t, x, d: 0, h, size, colours: own, picture: pics[shown++ % pics.length] });
  /** Off the ground in a fan: low, and all at once or along the line. */
  const fan = (t: number, step = 0, kind: Shell = 'crackle', colours = own, n = 9) => { const m = (n - 1) / 2; for (let i = 0; i < n; i++) out.push({ t: t + (step ? (step > 0 ? i : n - 1 - i) * Math.abs(step) : Math.abs(i - m) * 0.09), x: (i - m) * 17, d: 0, h: 84 + (m - Math.abs(i - m)) * 6, size: 17, colours, kind, fan: (i - m) * 0.13 }); };
  const falls = (t: number, colours = gold, x = 0) => out.push({ t, x, d: 0, h: 72, size: 46, colours, kind: 'falls' });
  /** A row of the same, along the sky. */
  const row = (t: number, kind: Shell, n: number, step: number, size = 31, colours = own, arch = 26, h = 116) => { for (let i = 0; i < n; i++) shell(t + (step < 0 ? n - 1 - i : i) * Math.abs(step), kind, size, (i - (n - 1) / 2) * (n > 5 ? 30 : 38), colours, h + Math.sin((i / Math.max(1, n - 1)) * Math.PI) * arch); };

  /** Each a stretch of the show from `t` to `e`; every style has three of its own. */
  type Move = (t: number, e: number) => void;
  const MOVES: Record<ShowStyle, [Move, Move, Move]> = {
    // Ansbury: each guild pays for its own, and wants it noticed
    guild: [
      (t, e) => { let i = 0; while (t < e) { const c = all[i++ % all.length], k = SHELLS[(i * 5) % SHELLS.length]; shell(t, k, 44, 0, c, 150); shell(t + 1.4, k, 34, -56, c); shell(t + 1.6, k, 34, 56, c); if (i % 2) picture(t + 4.4); t += i % 2 ? 9 : 5.4; } },
      (t, e) => { while (t < e) { row(t, pick(['ring', 'pistil', 'peony', 'planet'] as Shell[]), 4 + Math.floor(r() * 3), r() < 0.5 ? 0.32 : -0.32); t += 5 + r() * 1.5; } },
      (t, e) => { while (t < e) { shell(t, pick(['willow', 'palm', 'mum'] as Shell[]), 50 + r() * 10, undefined, gold, 146 + r() * 24); t += 2.8 + r(); } },
    ],
    // The ports: low and wide, over the water, with the light coming down into it
    harbour: [
      (t, e) => { let q = 1; while (t < e) { fan(t, 0.13 * q, 'fish'); q = -q; if (r() < 0.6) falls(t + 2, gold, (r() - 0.5) * 80); t += 4.6; } },
      (t, e) => { while (t < e) { shell(t, 'palm', 50, -58, own, 132); shell(t + 0.2, 'palm', 50, 58, own, 132); shell(t + 1.8, 'fish', 40, 0, own, 150); picture(t + 4.2, 0, 50, 118); t += 9.4; } },
      (t, e) => { while (t < e) { falls(t, r() < 0.5 ? gold : silver, -50); falls(t + 0.3, gold, 50); shell(t + 2, 'willow', 54, (r() - 0.5) * 60, gold, 164); shell(t + 4, 'strobe', 40, undefined, ['#5ad8ff', '#ffffff']); t += 6.4; } },
    ],
    // The works: fast, loud, and on the beat of the hammer
    foundry: [
      (t, e) => { while (t < e) { for (let i = 0; i < 4; i++) shell(t + i * 0.55, 'crackle', 30, (i - 1.5) * 40, own, 118); shell(t + 2.5, 'peony', 58, 0, own, 156); t += 4.2; } },
      (t, e) => { let q = 1; while (t < e) { fan(t, 0.07 * q, 'crackle'); fan(t + 0.9, -0.07 * q, 'crackle', gold); shell(t + 2, 'cross', 46); shell(t + 2.4, 'cross', 46); q = -q; t += 4; } },
      (t, e) => { while (t < e) { falls(t, ['#ff8a20', '#ffd060'], -44); falls(t, ['#ff8a20', '#ffd060'], 44); for (let i = 0; i < 5; i++) shell(t + 1.2 + i * 0.4, 'mum', 32, (i - 2) * 34, own, 122 + (i % 2) * 24); picture(t + 4.4, 0, 48, 150); t += 9; } },
    ],
    // The high places: few, slow, white, and hardly a bang among them
    snow: [
      (t, e) => { while (t < e) { shell(t, 'strobe', 58, undefined, ['#ffffff', '#a8c8ff'], 140 + r() * 26); t += 2.6 + r() * 1.4; } },
      (t, e) => { while (t < e) { shell(t, 'willow', 60, (r() - 0.5) * 110, silver, 160); if (r() < 0.5) shell(t + 1.6, 'ring', 44, undefined, ['#7ab0ff', '#ffffff']); t += 4.4 + r(); } },
      (t, e) => { while (t < e) { picture(t, 0, 52, 142); shell(t + 4.6, 'planet', 50, -50, own); shell(t + 5.2, 'planet', 50, 50, own); t += 9; } },
    ],
    // The villages: one at a time, by a man with a taper, who has to walk back
    parish: [
      (t, e) => { while (t < e) { shell(t, pick(SHELLS), 30 + r() * 14); if (r() < 0.25) out.push({ t: t + 2, x: (r() - 0.5) * 90, d: 0, h: 38, size: 12, colours: own, kind: 'crackle', fan: r() < 0.5 ? 1.1 : -1.1 }); t += 3.4 + r() * 2.4; } },
      (t, e) => { while (t < e) { picture(t, (r() - 0.5) * 40, 38, 116); shell(t + 4.8, 'pistil', 36); t += 7.6; } },
      (t, e) => { while (t < e) { row(t, 'peony', 3, 0.7, 32); shell(t + 3, 'palm', 46, 0, gold, 138); t += 6.6; } },
    ],
    // The capitals: it's got a running order, and somebody's going to read it to you
    parade: [
      (t, e) => { while (t < e) { picture(t, -70, 38, 124); picture(t + 0.6, 0, 42, 146); picture(t + 1.2, 70, 38, 124); row(t + 5.4, 'ring', 5, 0.18, 24); t += 9.4; } },
      (t, e) => { while (t < e) { shell(t, 'pistil', 42, -76, own, 128); shell(t, 'pistil', 42, 76, own, 128); shell(t + 1.1, 'planet', 52, 0, own, 158); fan(t + 2.6); t += 5.2; } },
      (t, e) => { let c = 0; while (t < e) { row(t, 'mum', 7, c % 2 ? -0.16 : 0.16, 28, all[c++ % all.length], 34); t += 3.6; } },
    ],
    // Where they'd sooner be dancing: side to side, and round and round
    dance: [
      (t, e) => { let q = 1; while (t < e) { row(t, 'spiral', 5, 0.26 * q, 34); q = -q; t += 2.7; } },
      (t, e) => { while (t < e) { for (const [i, x] of [-70, 70, -35, 35, 0].entries()) shell(t + i * 0.5, i === 4 ? 'peony' : 'ring', i === 4 ? 56 : 34, x, i % 2 ? own : pick(all), 120 + i * 9); t += 4.4; } },
      (t, e) => { let q = 1; while (t < e) { fan(t, 0.1 * q, 'fish', own, 11); picture(t + 1.8, 0, 44, 146); q = -q; t += 6; } },
    ],
    // The glassblowers and the lamplighters: round things that hang there
    glass: [
      (t, e) => { while (t < e) { const x = (r() - 0.5) * 120, h = 126 + r() * 30, c = pick(all); shell(t, 'ring', 52, x, c, h); shell(t + 0.35, 'ring', 36, x, own, h); shell(t + 0.7, 'pistil', 22, x, c, h); t += 3.2; } },
      (t, e) => { while (t < e) { row(t, 'planet', 3, 0.5, 40); shell(t + 2.4, 'spiral', 56, 0, own, 158); t += 5; } },
      (t, e) => { while (t < e) { row(t, 'strobe', 5, 0.12, 30, pick(all), 0, 128); picture(t + 3, 0, 48, 144); t += 7.6; } },
    ],
    // By the book, in step, and on time to the second
    triumph: [
      (t, e) => { let i = 0; while (t < e) { row(t, 'peony', 7, 0, 26, i++ % 2 ? gold : own, 0, 112 + (i % 3) * 22); t += 2.2; } },
      (t, e) => { while (t < e) { fan(t, 0, 'mum', gold, 11); fan(t + 1, 0, 'mum', own, 11); shell(t + 2, 'willow', 62, 0, gold, 168); t += 5; } },
      (t, e) => { while (t < e) { picture(t, 0, 54, 146); row(t + 0.4, 'palm', 2, 0, 44, gold, 0, 132); out[out.length - 1].x = 92; out[out.length - 2].x = -92; t += 7.4; } },
    ],
  };
  const E = s.secs, [m1, m2, m3] = [...MOVES[town.style]].sort(() => r() - 0.5);
  // Somebody can't wait
  for (const t of s.eve ? [-52, -41, -33, -24, -16] : [-9]) shell(t + r() * 3, pick(['peony', 'crackle', 'ring'] as Shell[]), 17, undefined, undefined, 84);
  if (s.eve) {
    // The stroke: a fan off the whole line, a great gold one over the middle, the year, and the name of the place
    fan(0.1); shell(1.2, 'willow', 56, 0, gold, 160); shell(2, 'mum', 50, -76, own, 140); shell(2.2, 'mum', 50, 76, own, 140);
    out.push({ t: 5.6, x: 0, d: 0, h: 140, size: 52, colours: ['#ffd852', '#ff5a3a', '#6ae0ff', '#ff7ab8'], words: String(year) });
    for (let i = 0; i < 6; i++) shell(3.4 + i * 0.5, pick(['peony', 'pistil', 'ring'] as Shell[]));
    out.push({ t: 12.4, x: 0, d: 0, h: 142, size: 84, colours: ['#5fd0e6'], logo: true });
    m1(20, 108); m2(112, 204); m3(208, 296);
    // The town's own two, and then everything that's left in the shed
    for (const [i, p] of town.own.entries()) { out.push({ t: 302 + i * 7, x: i ? 40 : -40, d: 0, h: 136, size: 52, colours: own, picture: p }); shell(306 + i * 7, 'crackle'); }
    out.push({ t: 322, x: 0, d: 0, h: 134, size: 96, colours: ['#fff2d0', '#ffd852', '#ff9a4a'], words: HAPPY });
    for (let t = 328; t < 346; t += 0.2) shell(t, pick(['peony', 'mum', 'crackle', 'strobe', 'pistil', 'cross', 'ring'] as Shell[]), 40 + r() * 22);
  } else {
    fan(0.1); shell(1.4, 'peony', 56, 0, own, 156);
    m1(4, 54); m2(57, 106); m3(109, 154);
    for (let t = E - 24; t < E - 13; t += 0.3) shell(t, pick(['peony', 'mum', 'crackle', 'strobe', 'pistil', 'cross'] as Shell[]), 38 + r() * 20);
  }
  for (let i = 0; i < 5; i++) shell(E - 13 + i * 0.25, 'willow', 58, (i - 2) * 48, town.style === 'snow' ? silver : gold, 156 + (2 - Math.abs(i - 2)) * 12);
  shell(E - 11, 'mum', 74, 0, ['#ffffff', own[0]], 166);
  // And the last thing up there, while the gold comes down behind it
  out.push({ t: E - 7.5, x: 0, d: -30, h: 140, size: 100, colours: ['#5fd0e6'], logo: true });
  return out.sort((a, b) => a.t - b.t);
}

export interface NewYearHost {
  scene: THREE.Scene; camera: THREE.PerspectiveCamera; voxels: VoxelWorld; sky: Sky;
  now(): number; player(): THREE.Vector3; size(): { x: number; y: number };
  /** Under a roof, under the ground, or away somewhere that has no sky. */
  indoors(): boolean; away(): boolean; busy(): boolean;
  look(): Appearance;
  say(pos: THREE.Vector3, h: number, text: string): void;
  banner(title: string, sub: string, small?: boolean): void; system(text: string): void;
  sfx(name: Sfx, v?: number): void; playFrom(name: Sfx, x: number, y: number, z: number, v: number, big: number): void;
  give(id: string, n: number): void; take(id: string, n: number): boolean; marks(n: number): void;
  flag(k: string): unknown; setFlag(k: string, v: unknown): void; persist(): void;
  tell(k: number): void;
  ui: HTMLElement;
}

interface Reveller { model: Humanoid; pos: THREE.Vector3; yaw: number; t: number; child: boolean; next: number }
type V3 = [number, number, number];

export class NewYear {
  readonly fw: Fireworks;
  private shows = new Map<string, { at: number; was: number; cues: Cue[]; i: number }>();
  private lines = new Map<string, { x: number; y: number; z: number; ax: number; az: number }>();
  private folk: Reveller[] = [];
  private folkAt: FireTown | null = null;
  private folkTry = 0;
  private box: THREE.Group | null = null;
  private boxAt: FireTown | null = null;
  private last = NaN; private nowWas = 0;
  private sayT = 6; private sparkT = 0; private saidStroke = 0; private counted = -1; private watched = 0; private paid = 0; private told = 0; private rocketAt = 0;
  private later: { t: number; f: () => void }[] = [];
  private el: HTMLElement | null = null;

  constructor(private readonly host: NewYearHost) { this.fw = new Fireworks(host.scene, host.camera); }

  private now(): number { return this.host.now(); }
  private show(): Show | null { return showAt(this.now()); }
  private year(at: number): number { return yearTurning(at) ?? new Date(at).getUTCFullYear() + 1; }
  get on(): boolean { return this.show() !== null; }
  /** People are out for it: from a few minutes before, till it's over. */
  get out(): boolean { const s = this.show(); return !!s && s.t > (s.eve ? -240 : -100) && s.t < s.secs + 40; }
  /** Whether it's the year turning on the player's own clock, and not only on somebody else's. */
  private mine(at: number): boolean { const d = new Date(at); return d.getMonth() === 0 && d.getDate() === 1 && d.getHours() === 0; }

  /** Where a town's rockets go up from: the lowest, openest ground a good way off from where people stand (which is the harbour, if there is one). */
  private line(t: FireTown): { x: number; y: number; z: number; ax: number; az: number } {
    let l = this.lines.get(t.id); if (l) return l;
    let best = Infinity, a = ((t.aim ?? 0) / 24) * Math.PI * 2; const [sx, sz] = t.stand;
    if (t.aim === undefined) for (let i = 0; i < 24; i++) { const b = (i / 24) * Math.PI * 2; let s = 0; for (const d of [60, 110, 165, 210]) s += Math.max(SEA, heightAt(sx + Math.cos(b) * d, sz + Math.sin(b) * d)); if (s < best - 0.5) { best = s; a = b; } }
    const x = sx + Math.cos(a) * 165, z = sz + Math.sin(a) * 165;
    l = { x, z, y: Math.max(SEA, heightAt(x, z), heightAt(sx, sz) - 14), ax: -Math.sin(a), az: Math.cos(a) };
    this.lines.set(t.id, l); return l;
  }

  /** Out of a cinematic's sky. */
  quiet(): THREE.Object3D { return this.fw.points; }

  update(dt: number): void {
    const H = this.host, now = this.now(), s = this.show(), P = H.player(), hush = H.away();
    if (!s && !this.fw.burning) { if (this.folk.length || this.box) this.clear(); return; }
    // (by the clock and not by the frame: on a slow machine a frame's shorter than the time it took)
    const real = Math.max(0, Math.min(1, (now - (this.nowWas || now)) / 1000)); this.nowWas = now;
    this.fw.update(real, H.size().x, H.size().y, H.sky.night);
    this.fw.points.visible &&= !hush && !H.sky.underwater;
    for (let i = this.later.length - 1; i >= 0; i--) if ((this.later[i].t -= real) <= 0) this.later.splice(i, 1)[0].f();
    if (!s || hush) { this.count(null); return; }
    const near = this.nearest(P), dNear = near ? Math.hypot(near.stand[0] - P.x, near.stand[1] - P.z) : 1e9;
    if (s.t > -65 && s.t < s.secs) for (const t of FIRE_TOWNS) this.play(t, s, P);
    else this.between(real, now, P);
    this.count(s.eve ? s.t : null);
    this.words(s, near, dNear);
    this.crowd(dt, s, near, dNear, P);
    // Stood and watched it: something for your trouble, once a show
    if (s.t > 0 && s.t < s.secs && near && dNear < 260 && !H.busy()) this.watched += dt;
    if (s.t < -10) this.watched = 0;
    if (this.watched > (s.eve ? 75 : 50) && this.paid !== s.at) this.thanks(s, near!);
    this.last = s.t;
  }

  nearest(p: { x: number; z: number }): FireTown | null { let b: FireTown | null = null, d = 1e9; for (const t of FIRE_TOWNS) { const e = Math.hypot(t.stand[0] - p.x, t.stand[1] - p.z); if (e < d) { d = e; b = t; } } return b; }

  // ---------------------------------------------------------------- What goes up
  private play(t: FireTown, s: Show, P: THREE.Vector3): void {
    const d = Math.hypot(t.x - P.x, t.z - P.z); if (d > SEEN) return;
    let sh = this.shows.get(t.id);
    if (!sh || sh.at !== s.at || s.t < sh.was - 2) { sh = { was: s.t, at: s.at, cues: showOf(t, s, this.year(s.at)), i: 0 }; while (sh.i < sh.cues.length && sh.cues[sh.i].t < s.t - 1.5) sh.i++; this.shows.set(t.id, sh); }
    sh.was = s.t; // (the clock can go back a little, when the realm's is asked)
    // (a rocket's lit so that it bursts on its cue)
    const L = this.line(t), far = d > 900, big = 1 + Math.min(1, Math.max(0, d - 600) / 3500);
    while (sh.i < sh.cues.length && sh.cues[sh.i].t < s.t + 1.5) {
      const c = sh.cues[sh.i++]; if (c.t < s.t - 1.5) continue;
      // (a long way off, the busiest of it is thinned out: you can't tell, and it leaves the sparks for the ones you're under)
      if (d > 2400 && sh.i % 2 && !c.picture && !c.words && !c.logo) continue;
      // (nor could you read it)
      if (d > 2600 && (c.logo || c.words)) { c.logo = false; c.words = undefined; c.kind = 'pistil'; c.colours = t.colours; c.size = 44; }
      this.fire(c, [L.x + L.ax * c.x + L.az * c.d, L.y, L.z + L.az * c.x - L.ax * c.d], Math.max(0, c.t - s.t), far ? (d > 2400 ? 0.3 : 0.5) : 1, big, d);
    }
  }
  /** Light one. `wait` is how long till it bursts. */
  private fire(c: Cue, g: V3, wait: number, fine: number, big: number, d: number): void {
    const F = this.fw, lean = (c.fan ?? 0) * c.h, o: V3 = [g[0] + lean * 0.6, g[1] + c.h * big, g[2] + lean * 0.6];
    const up = Math.min(1.45, wait);
    if (up > 0.6) F.rise(g, o, c.kind === 'willow' ? '#ffc860' : '#ffd890', up, wait - up, d > 900 ? 0.3 : 1);
    if (c.logo) F.logo(o, c.size * big, wait, d > 900 ? 0.5 : 1);
    else if (c.words) F.words(o, c.words, c.size * big, c.colours, wait, d > 900 ? 1 : 2);
    else if (c.picture) F.shape(o, c.picture, c.size * big, wait, d > 900 ? 1 : 2);
    else F.burst(o, c.kind ?? 'peony', c.size * big, c.colours, wait, fine);
    this.noise(o, g, c, wait, d);
  }
  /** What it sounds like from here, when it gets here; and the light of it on everything. */
  private noise(o: V3, g: V3, c: Cue, wait: number, d: number): void {
    const H = this.host, P = H.player(), slow = d / 340, inside = H.indoors() ? 0.4 : 1;
    if (d < 700) this.later.push({ t: wait, f: () => { H.sky.glow.set(c.words || c.picture && !c.logo ? '#ffe6b0' : c.colours[0]); H.sky.glowK = Math.min(1, Math.max(H.sky.glowK, (0.14 + c.size / 260) * (1 - d / 900))); } });
    if (d < 620) {
      if (wait > 0.9 && Math.random() < 0.55) this.later.push({ t: Math.max(0, wait - 1.4), f: () => H.playFrom('fwRise', g[0], g[1] + 30, g[2], 0.35 * inside, 14) });
      this.later.push({ t: wait + Math.min(1.2, slow), f: () => H.playFrom('fwBoom', o[0], P.y + (o[1] - P.y) * 0.04, o[2], Math.min(1, 0.45 + c.size / 80) * inside, 16) });
      if (c.kind === 'crackle' || c.kind === 'strobe' || c.kind === 'falls') this.later.push({ t: wait + 1.1 + slow, f: () => H.playFrom('fwCrackle', o[0], P.y + 2, o[2], 0.6 * inside, 14) });
    } else if (d < 2600 && Math.random() < 0.3) this.later.push({ t: wait + slow, f: () => H.sfx('fwFar', 0.3 * (1 - d / 2900) * inside) });
  }
  /** Between shows there's always somebody with one left over, once it's dark. */
  private between(dt: number, now: number, P: THREE.Vector3): void {
    if (this.host.sky.night < 0.45) return;
    for (const t of FIRE_TOWNS) {
      const d = Math.hypot(t.x - P.x, t.z - P.z); if (d > 4000) continue;
      const every = 26_000 + (hash(t.id) % 14_000), k = Math.floor(now / every);
      if (Math.floor((now - dt * 1000) / every) === k) continue;
      const r = rng(hash(t.id) ^ k), L = this.line(t), n = 1 + Math.floor(r() * 3), own = r() < 0.3;
      for (let i = 0; i < n; i++) this.fire({ t: 0, x: (r() - 0.5) * 120, d: 0, h: 100 + r() * 45, size: 26 + r() * 14, colours: t.colours, ...(own && !i ? { picture: t.own[Math.floor(r() * t.own.length)], size: 28 } : { kind: SHELLS[Math.floor(r() * SHELLS.length)] }) }, [L.x + L.ax * (r() - 0.5) * 100, L.y, L.z + L.az * (r() - 0.5) * 100], 1.5 + i * 0.8, d > 900 ? 0.4 : 0.8, 1, d);
    }
  }

  // ---------------------------------------------------------------- The count, and being told
  private count(t: number | null): void {
    const n = t !== null && t > -10.05 && t < 0 ? Math.ceil(-t) : t !== null && t >= 0 && t < 5 ? 0 : -1;
    if (n === this.counted) return;
    this.counted = n;
    if (n < 0) { this.el?.remove(); this.el = null; return; }
    if (!this.el) { this.el = document.createElement('div'); this.el.id = 'nycount'; this.host.ui.append(this.el); }
    this.el.innerHTML = n ? `<b>${n}</b>` : `<i>Happy New Year</i><b class="yr">${this.year(this.show()!.at)}</b>`;
    this.el.className = n ? '' : 'stroke';
    if (n) this.host.sfx('bell', n <= 3 ? 0.5 : 0.3);
  }
  private words(s: Show, near: FireTown | null, d: number): void {
    const H = this.host, was = this.last, past = (t: number) => was < t && s.t >= t;
    if (Number.isNaN(was)) return;
    if (!s.eve) {
      if (past(-60) && this.told !== s.at) { this.told = s.at; H.system(`Fireworks at ten tonight, over every city, with what was left from New Year.${near ? ` ${near.name}: “${near.show}”.` : ''}`); }
      if (past(0) && d < 260) H.banner(near!.show, `${near!.name} lets off what it’s got left`, true);
      if (past(s.secs - 11) && d < 200) this.later.push({ t: 5, f: () => H.sfx('cheer', 1) });
      return;
    }
    if (past(20) && d < 260) H.banner(near!.show, `${near!.name}’s own fireworks`, true);
    if (this.told !== s.at && s.t > -300 && s.t < -70) {
      this.told = s.at;
      H.system(`${this.mine(s.at) ? 'It’s nearly midnight, and not only in the realm' : 'The year’s being let in on the hour'}: ${Math.ceil(-s.t / 60)} minutes. There’ll be fireworks over every city.${near && d < 260 ? '' : ` ${near ? near.name + '’s' : 'Any town’s'} the nearest.`}`);
    }
    if (past(-60)) H.banner('The light’s going', 'One minute to the New Year', true);
    if (past(0)) {
      for (let i = 0; i < 12; i++) this.later.push({ t: 4.5 + i * 1.5, f: () => H.sfx('bell', near && d < 300 ? 0.45 : 0.16) });
      if (d < 200) H.sfx('cheer', 1);
      if (this.mine(s.at)) this.later.push({ t: 7, f: () => { H.system(`Happy New Year, from everyone in the realm. Thank you for spending some of the last one here.`); } });
    }
    if (past(346) && d < 200) this.later.push({ t: 6, f: () => H.sfx('cheer', 1) });
  }
  private thanks(s: Show, near: FireTown): void {
    const H = this.host, at = s.at, m = s.eve ? 60 : 40; this.paid = at;
    if (Number(H.flag('nyPaid') ?? 0) === at) return;
    H.setFlag('nyPaid', at);
    const n = Number(H.flag('nyShows') ?? 0) + 1, first = !H.flag('hat:papercrown') && !H.flag('nyHat');
    H.setFlag('nyShows', n); H.marks(m);
    if (first) { H.setFlag('nyHat', 1); H.give('hat_papercrown', 1); }
    const F = FESTIVALS.find((f) => f.id === 'frostfair'); if (F) H.give(F.token, 3);
    H.system(first ? `Somebody in ${near.name} puts a paper crown on you and won’t hear no. There’s ${m} marks’ worth of pie money and 3 ${F?.tokenPlural ?? 'pennies'} in the lining.` : `${near.name} passes a hat round, and then gives it to you: ${m} marks and 3 ${F?.tokenPlural ?? 'pennies'}.`);
    H.sfx('quest'); H.persist();
  }

  // ---------------------------------------------------------------- Who's out for it
  private floor(x: number, z: number, near: number): number | null {
    const V = this.host.voxels; if (!V.isLoaded(x, z)) return null;
    const y = V.groundBelow(x, near + 3, z); if (Math.abs(y - near) > 3 || y <= SEA) return null;
    for (const [a, b] of [[0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]]) if (Math.abs(V.groundBelow(x + a, y + 0.6, z + b) - y) > 0.01 || V.solidAt(x + a, y + 1.2, z + b) || V.solidAt(x + a, y + 0.2, z + b)) return null;
    return V.topSolid(Math.floor(x), Math.floor(z)) > y + 1 ? null : y;
  }
  private crowd(dt: number, s: Show, near: FireTown | null, d: number, P: THREE.Vector3): void {
    const H = this.host;
    if (this.folkAt && (this.folkAt !== near || d > NEAR + 60 || !this.out)) { if (this.folkAt !== near || d > NEAR + 60 || s.t > s.secs + 40) this.clear(); }
    if (this.box && this.boxAt !== near) { this.box.removeFromParent(); this.box = null; }
    if (!near || d > NEAR + 30) return;
    if (!this.box) { this.boxAt = near; this.standBox(near, P); }
    if (this.out && this.folk.length < CROWD && (this.folkTry -= dt) <= 0) {
      this.folkTry = 0.12; this.folkAt = near;
      const L = this.line(near), face = Math.atan2(L.x - near.stand[0], L.z - near.stand[1]), a = Math.random() * Math.PI * 2, r = 3 + Math.sqrt(Math.random()) * 15;
      const x = near.stand[0] + Math.cos(a) * r, z = near.stand[1] + Math.sin(a) * r, y = this.floor(x, z, this.box?.position.y ?? P.y);
      // (not in front of your nose, nor on top of anybody)
      if (y !== null && Math.hypot(x - P.x, z - P.z) > (d < 30 && this.folk.length > 4 ? 6 : 3) && !this.folk.some((f) => Math.hypot(f.pos.x - x, f.pos.z - z) < 1.3)) {
        const child = this.folk.length % 4 === 3, look = { ...H.look(), ...(near.z > 4400 && near.x > -1500 && near.x < 4000 && Math.random() < 0.8 ? { race: 'elf', facial: 0 } : {}), ...(Math.random() < 0.5 ? { hat: 'papercrown', hatColor: ['#d84a3a', '#e0b030', '#3a8a5a', '#4a6ad0', '#c05aa0'][Math.floor(Math.random() * 5)] } : {}), ...(child ? { height: 0.62, build: 0.85, facial: 0, age: 0, apron: false } : {}) } as Appearance;
        const model = new Humanoid(look), pos = new THREE.Vector3(x, y, z);
        model.root.position.copy(pos); model.root.rotation.y = face + (Math.random() - 0.5) * 0.7; H.scene.add(model.root);
        this.folk.push({ model, pos, yaw: model.root.rotation.y, t: Math.random() * 4, child, next: Math.random() * 5 });
      }
    }
    const hot = s.t >= 0 && s.t < s.secs, joy = s.t >= 0 && s.t < (s.eve ? 14 : 5) || s.t > s.secs - 16 && s.t < s.secs + 6, C = H.camera.position;
    this.sparkT -= dt; const spark = this.sparkT <= 0; if (spark) this.sparkT = 0.05;
    const hl = new THREE.Vector3(), hr = new THREE.Vector3();
    for (const f of this.folk) {
      f.next -= dt;
      const m = f.model;
      if (joy && m.state !== 'cheer' && m.state !== 'jig') { m.setState(Math.random() < 0.7 ? 'cheer' : 'jig'); f.next = 3 + Math.random() * 5; }
      else if (f.next <= 0) {
        const r = Math.random();
        m.setState(hot ? (f.child ? (r < 0.4 ? 'cheer' : r < 0.7 ? 'jig' : 'wave') : r < 0.22 ? 'clap' : r < 0.36 ? 'cheer' : r < 0.48 ? 'point' : r < 0.58 ? 'dance' : r < 0.66 ? 'laugh' : 'idle') : r < 0.12 ? 'laugh' : r < 0.2 ? 'shrug' : r < 0.26 && f.child ? 'jig' : 'idle');
        f.next = m.state === 'idle' ? 3 + Math.random() * 6 : 2.2 + Math.random() * 3;
      }
      m.update(dt, 0);
      characterDetail(m.root, f.pos.distanceTo(C), 26);
      // The children have sparklers, and one or two of the rest who ought to know better
      if (spark && s.t > -90 && (f.child || f.yaw * 100 % 5 < 1) && f.pos.distanceTo(C) < 45) {
        m.handsAt(hl, hr);
        for (let i = 0; i < 2; i++) this.fw.spark([hr.x, hr.y + 0.28, hr.z], [(Math.random() - 0.5) * 3.4, (Math.random() - 0.3) * 3, (Math.random() - 0.5) * 3.4], Math.random() < 0.3 ? '#ffffff' : '#ffd070', 0, 0.16 + Math.random() * 0.22, 0.075, 3, 4, 0, 1.1);
      }
    }
    if (joy && this.saidStroke !== s.at + Math.floor(s.t / 100) && this.folk.length) {
      this.saidStroke = s.at + Math.floor(s.t / 100);
      for (let i = 0; i < Math.min(5, this.folk.length); i++) { const f = this.folk[(i * 3) % this.folk.length]; this.later.push({ t: i * 0.7, f: () => H.say(f.pos, f.child ? 1.6 : 2.3, SAID.stroke[i % SAID.stroke.length]) }); }
    }
    if ((this.sayT -= dt) <= 0 && this.folk.length && !H.busy()) {
      this.sayT = 7 + Math.random() * 6;
      const close = this.folk.filter((f) => f.pos.distanceTo(P) < 16);
      if (close.length) { const f = close[Math.floor(Math.random() * close.length)], from = s.t < 0 ? SAID.wait : hot ? SAID.during : SAID.after; H.say(f.pos, f.child ? 1.6 : 2.3, from[Math.floor(Math.random() * from.length)]); }
      if (hot && Math.random() < 0.4) H.playFrom('cheer', this.folk[0].pos.x, P.y, this.folk[0].pos.z, 0.5, 2);
    }
  }
  /** Which way the townsfolk already out in the street look, while there's something up there to look at (game/Crowd.ts). */
  watching(): { x: number; z: number } | null { const s = this.show(); if (!s || s.t < -12 || s.t > s.secs || this.host.away()) return null; const n = this.nearest(this.host.player()); return n ? this.line(n) : null; }
  private clear(): void {
    for (const f of this.folk) f.model.root.removeFromParent();
    this.folk = []; this.folkAt = null; this.box?.removeFromParent(); this.box = null; this.shows.clear(); this.later = []; this.count(null);
  }

  // ---------------------------------------------------------------- The box of rockets
  private standBox(t: FireTown, P: THREE.Vector3): void {
    if (!this.host.voxels.isLoaded(t.stand[0], t.stand[1])) return;
    const g0 = Math.max(SEA, heightAt(t.stand[0], t.stand[1]));
    for (const near of [P.y, g0]) for (let i = 0; i < 40; i++) {
      const a = i * 2.4 + 1, r = 4 + i * 0.22, x = t.stand[0] + Math.cos(a) * r, z = t.stand[1] + Math.sin(a) * r, y = this.floor(x, z, near); if (y === null) continue;
      const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#8a5c34', roughness: 0.9 }), dark = new THREE.MeshStandardMaterial({ color: '#5c3a20', roughness: 0.95 });
      const put = (w: number, h: number, d: number, m: THREE.Material, px: number, py: number, pz: number, rx = 0, rz = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(px, py, pz); b.rotation.set(rx, 0, rz); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
      put(1.1, 0.08, 0.72, dark, 0, 0.06, 0); for (const s of [1, -1]) { for (let k = 0; k < 3; k++) { put(1.1, 0.15, 0.05, wood, 0, 0.16 + k * 0.17, s * 0.34); put(0.05, 0.15, 0.66, wood, s * 0.53, 0.16 + k * 0.17, 0); } for (const q of [1, -1]) put(0.09, 0.6, 0.09, dark, s * 0.5, 0.3, q * 0.31); }
      ['#c8402e', '#e0b030', '#3a7ab8', '#3a8a4a', '#c05aa0', '#c8402e', '#e0b030'].forEach((c, k) => {
        const x = -0.36 + k * 0.12, z = ((k * 7) % 5) * 0.09 - 0.18, lean = ((k * 3) % 5 - 2) * 0.07, m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 });
        put(0.025, 1.1, 0.025, wood, x, 0.62, z, lean, -lean); const body = put(0.09, 0.32, 0.09, m, x + lean * 0.5, 1.04, z + lean * 0.5, lean, -lean);
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.13, 6), k % 2 ? m : new THREE.MeshStandardMaterial({ color: '#f4e8d0', roughness: 0.8 })); cone.position.y = 0.22; body.add(cone);
      });
      g.position.set(x, y, z); g.rotation.y = a; this.host.scene.add(g); this.box = g; return;
    }
  }
  candidates(p: THREE.Vector3): { label: string; pos: THREE.Vector3; use: () => void }[] {
    const s = this.show(); if (!s || !this.box || this.box.position.distanceTo(p) > 3.2) return [];
    const had = Number(this.host.flag('nyBox') ?? 0) === s.at;
    return [{ label: had ? 'The rocket box: you’ve had yours till the next show' : `Take ${ROCKETS} rockets from the New Year box`, pos: this.box.position.clone().setY(this.box.position.y + 0.9), use: () => {
      if (Number(this.host.flag('nyBox') ?? 0) === s.at) { this.host.system('You’ve had yours. They fill the box again after every show.'); return; }
      this.host.setFlag('nyBox', s.at); this.host.give(ROCKET, ROCKETS); this.host.sfx('pickup'); this.host.system(`${ROCKETS} rockets. The label says to stand well back, and somebody’s crossed it out.`); this.host.persist();
    } }];
  }
  /** Let one off from your pack. False if this isn't the place. */
  letOff(): boolean {
    const H = this.host, P = H.player();
    if (H.away() || H.indoors() || H.sky.underwater) { H.system('Not under a roof. Take it outside.'); return false; }
    if (this.now() - this.rocketAt < 1200) return false;
    if (!H.take(ROCKET, 1)) return false;
    this.rocketAt = this.now();
    const k = Math.floor(Math.random() * 1e6);
    this.rocket(k, P.x, P.y, P.z); H.tell(k);
    H.setFlag('nyRockets', Number(H.flag('nyRockets') ?? 0) + 1);
    return true;
  }
  /** Somebody's rocket, theirs or yours: `k` says what's in it, the same for everyone who's watching. */
  rocket(k: number, x: number, y: number, z: number): void {
    const r = rng(k), P = this.host.player(), d = Math.hypot(x - P.x, z - P.z), pic = r() < 0.4, mark = r() < 0.08, ids = Object.keys(PICTURES), colours = Object.values(C)[Math.floor(r() * 10)] ?? C.charter;
    // (away from whoever's looking up at it, so it isn't straight overhead)
    const a = r() * Math.PI * 2, o: V3 = [x + Math.cos(a) * 14, y, z + Math.sin(a) * 14];
    this.fire({ t: 0, x: 0, d: 0, h: 48 + r() * 14, size: mark ? 24 : pic ? 15 : 13 + r() * 6, colours, ...(mark ? { logo: true } : pic ? { picture: ids[Math.floor(r() * ids.length)] } : { kind: SHELLS[Math.floor(r() * SHELLS.length)] }) }, o, 1.45, 0.7, 1, d);
    if (d < 40) this.host.playFrom('fwRise', x, y + 1, z, 0.8, 3);
  }

  markers(): MapMarker[] {
    const s = this.show(); if (!s) return [];
    const m = Math.max(0, Math.ceil(-s.t / 60)), sub = s.t < 0 ? `Fireworks in ${m} minute${m === 1 ? '' : 's'}` : s.t < s.secs ? 'Fireworks now' : 'Fireworks again soon';
    // (in the week after, only while there's something to go and look at)
    if (!s.eve && (s.t < -240 || s.t > s.secs)) return [];
    return FIRE_TOWNS.map((t) => ({ x: t.stand[0], z: t.stand[1], kind: 'event', label: `${t.name}: “${t.show}”. ${sub}` } as unknown as MapMarker));
  }
  journal(): { title: string; text: string }[] {
    const s = this.show(); if (!s) return [];
    if (!s.eve) return [{ title: 'What’s left of the New Year', text: `Every night at ten, until the eighth of January, every city lets off the rockets it had over. ${s.t < 0 ? `Tonight’s start in ${Math.max(1, Math.ceil(-s.t / 60))} min.` : s.t < s.secs ? 'They’re going up now.' : ''} Each city does it its own way. Stand in a square and watch, and there’s something in it for you.` }];
    return [{ title: 'Letting the Year In', text: `Fireworks over every city on the hour, every hour, till everybody’s had their midnight. ${s.t < 0 ? `Next in ${Math.max(1, Math.ceil(-s.t / 60))} min.` : s.t < s.secs ? 'It’s on now.' : ''} Watch a show from a town square for a paper crown and something in it, and take rockets of your own from the box there.` }];
  }
}
