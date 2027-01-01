import { LEAF_BLOCKS } from '../world/blocks';
import * as THREE from 'three';
import { Appearance, HeldItem, Humanoid } from '../entities/humanoid';
import { STREET_JOIN, characterDetail } from '../entities/lod';
import type { Enemy } from '../entities/Enemy';
import { VoxelWorld } from '../world/VoxelWorld';
import { B, isSolid } from '../world/blocks';
import { GW, heightAt, regionAt, SEA, WORLD_ROADS } from '../world/terrain';
import { ROADS as VALE_ROADS } from '../world/generate';
import { realmHour, realmNow } from '../world/clock';
import { CreatureModel, mountModel, type CreatureKind, type MountLook, type Palette } from '../entities/creatures';
import { riderLift, riderPose } from '../entities/seats';
import { PEDLARS, type Pedlar } from '../data/content/pedlars';
import { GUARD_LOOK } from '../data/content/verandahCourt';
import { CAMP_TALK, COMPANIES, IN_THE_WAY, PASSING, type Land, type Member } from '../data/roadCompanies';
import { ROAD_ENDS } from '../data/roadHalts';
import { OUTLAWS } from '../data/outlawCamps';
import { inMorrowWaters } from '../world/morrow';
import { inSerra } from '../world/serra';

// People on the roads and the watch in the towns, the same for everyone in the realm.
//
// Travellers walk the roads between towns on a timetable: each has a pace and a rest at either end,
// and where they are is worked out from the realm's clock, so every player sees the same carter on
// the same bend. They keep to the right, pass each other, and go in out of sight at each end. At
// night only a few are out.
//
// The watch: guards walk the streets the roads run down, back and forth, and in the bigger towns two
// stand at each way in. They're on the clock too. Anything with teeth that comes within reach of
// one gets a blade in it.
//
// Pedlars walk the long roads the same way, leading a pack pony, and stop when someone comes up to
// deal with them (game/Game.ts opens their pack). A pedlar kept talking falls behind the clock and
// hurries a little after, until they're back where everyone else sees them.
//
// Riders (owner 2026-11-20, horse theft): a few travellers go by on horseback, a post rider or a dealer at a trot,
// and the bigger towns have one of the watch mounted, riding the streets the foot patrols walk. Any of them can be
// pulled down out of the saddle (game/HorseTheft.ts): the rider and the horse go off this clock for a while, for you
// only (the realm still sees them riding on).
//
// Companies (owner 2026-12-31: "make public roads feel alive with travellers"; data/roadCompanies.ts): carriers with
// two wagons and their guards, drovers behind a flock, pilgrims, families, bands of adventurers, the mounted watch.
// Everyone in one walks the same beat a few blocks apart, so they keep together round every bend. A wagon with
// somebody stood in front of it stops, the whole company behind it too, and makes the time up after, as a pedlar does.
// After dark whoever carries the lantern lights it, and people passing each other have a word.
//
// Looks come from a seed, not from chance, for the same reason. Only the ones near the player are
// built (and each keeps its own figure after that: there are only a hundred or so in the realm);
// the rest are just numbers.

type Pt = [number, number];

/** A walk along a line of points, back and forth, from the clock. */
interface Beat {
  line: Pt[];
  lens: number[];
  len: number;
  speed: number;
  /** Seconds resting at each end. */
  rest: number;
  phase: number;
  /** Out of sight while resting (a traveller gone into town), or standing there (a guard). */
  hideAtEnds: boolean;
  /** The road it runs on (an index into WORLD_ROADS): what its two ends are called. */
  road?: number;
  /** Which side of the line to keep to, in blocks. */
  side: number;
}

interface Figure {
  id: string;
  kind: 'traveller' | 'guard' | 'post' | 'pedlar';
  /** The town a guard keeps the peace in (data/justice.ts). */
  town?: string;
  /** Sent after someone by the law (game/Justice.ts): running at them instead of walking the beat; then easing back onto it. */
  chasing?: boolean;
  back?: { from: THREE.Vector3; t: number };
  look: Appearance;
  held: HeldItem;
  lines: readonly string[];
  /** Out at night too? */
  night: boolean;
  beat?: Beat;
  /** A gate guard: where they stand and which way they face. */
  post?: { x: number; z: number; yaw: number };
  model?: Humanoid;
  pos: THREE.Vector3;
  yaw: number;
  moving: number;
  shown: boolean;
  chat: number;
  swing: number;
  /** How far aside they've stepped to get round something in the way. */
  dodge: number;
  /** A pedlar: who, the seconds they've stood dealing (behind the clock by that much), and their pony. */
  pedlar?: Pedlar;
  lag: number;
  pony?: CreatureModel;
  /** Mounted: the horse's look, and its figure once built. */
  horse?: MountLook;
  steed?: CreatureModel;
  /** One of a company: the others share it, and wait and hurry with it. */
  company?: Company;
  /** Not a person at all: a sheep, a cow, the dog. */
  beast?: { kind: CreatureKind; pal: Palette; size?: number };
  creature?: CreatureModel;
  /** Someone else's pony on a lead (a family's, a salt train's), as a pedlar has. */
  pack?: { coat: string; mane: string; cloth: string };
  lamp?: THREE.Object3D;
  carriesLamp?: boolean;
  /** Which way along their road they were going when last placed (1 to its far end). */
  dir: number;
  /** Far off last time: not looked at again until then (seconds, the update clock). */
  sleepTo: number;
  /** A wagon's own way round things: how far over it's steering, and when it next looks. */
  steer: number;
  steerT: number;
}
interface Company { id: string; lag: number; halt: boolean }

export interface Town { id: string; x: number; z: number; r: number }

const SHOW = 95;
/** How much is built at once, counted in people (a wagon and its horse are two and a half, a sheep under a half). */
const MAX_BUILT = 27;
const costOf = (f: { horse?: MountLook; beast?: unknown; pedlar?: unknown; pack?: unknown }) => (f.beast ? 0.4 : f.horse?.wagon ? 2.5 : f.horse || f.pedlar || f.pack ? 2 : 1);
/** Past this many figures kept, the ones furthest off are let go again. */
const MAX_KEPT = 90;

/** A small seeded random: the same figure, the same everywhere. */
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hashStr = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

const SKINS = ['#f0cfb0', '#e2b894', '#d8a882', '#c89070', '#b07a52', '#8a5a3a'];
const HAIRS = ['#1e1612', '#3a2418', '#6a4a2a', '#9a948c', '#7a3a1e', '#c8a060', '#2a2a2a'];
const CLOTH = ['#6a4a2a', '#4a5a3a', '#7a6a4a', '#5a3a2a', '#3a4a5a', '#8a7a5a', '#6a3a2a', '#4a3a2a', '#7a5a3a'];

const KINDS: { name: string; lines: string[]; look: (r: () => number) => Partial<Appearance>; held: HeldItem }[] = [
  { name: 'carter', held: 'none', look: (r) => ({ top: 6, apron: r() < 0.5, hat: r() < 0.5 ? 'wide' : 'cap' }), lines: [
    'Two days to Gullmouth with this lot, if the wheel holds.',
    'Toll\'s gone up again at the Waystation. Everything goes up but the pay.',
    'Mind the ruts by the old milestone. Took a wheel off me last spring.',
  ] },
  { name: 'pedlar', held: 'none', look: (r) => ({ top: 3, cape: CLOTH[Math.floor(r() * CLOTH.length)], hat: 'kerchief' }), lines: [
    'Needles, pins, ribbon, a good knife. No? Your loss.',
    'I sold a mirror in Kelderby once. They\'d never seen one. Never again; they argued for a week.',
    'If you see a woman selling buttons in Ansbury, she stole that pitch off me.',
  ] },
  { name: 'drover', held: 'none', look: () => ({ top: 6, hat: 'hood', shoes: 1 }), lines: [
    'Seen a brown ewe with one ear? No? Then I\'ve lost her for good.',
    'Wolves have been bold this year. Took two off me at the ford.',
    'The road\'s better since the Charter paved it. My feet don\'t think so.',
  ] },
  { name: 'pilgrim', held: 'none', look: (r) => ({ top: 2, hat: r() < 0.5 ? 'hood' : 'none', cape: '#8a7a5a' }), lines: [
    'I\'m walking to the Glass Kirk. My mother asked me to, before she died.',
    'They say the light in the Kirk windows shows you where you went wrong. I\'d like to know.',
    'Every mile has a stone on it, if you look. Somebody set them all.',
  ] },
  { name: 'courier', held: 'none', look: () => ({ top: 1, hat: 'cap', cape: '#2a3a6a', shoes: 1 }), lines: [
    'Can\'t stop. Charter post.',
    'If it\'s sealed, I don\'t know what\'s in it. If it isn\'t, I still don\'t.',
    'Gullmouth to Ansbury and back by Friday. Ask me how my knees are.',
  ] },
];

/** Riders on the roads: who, how they look, and what they say going by. */
const RIDERS: { name: string; lines: string[]; look: (r: () => number) => Partial<Appearance> }[] = [
  { name: 'post rider', look: () => ({ top: 1, hat: 'cap', cape: '#2a3a6a', shoes: 1 }), lines: ['Charter post! Mind the road!', 'Can\'t stop. Two more stages before dark.', 'Out of the way, friend, I\'m paid by the mile.'] },
  { name: 'dealer', look: (r) => ({ top: 3, hat: 'wide', cape: CLOTH[Math.floor(r() * CLOTH.length)] }), lines: ['Fine morning for it.', 'Wool\'s down a penny at Ansbury. Again.', 'Good roads, these. I remember them mud.'] },
  { name: 'farmer', look: (r) => ({ top: 6, hat: r() < 0.5 ? 'straw' : 'cap' }), lines: ['Market day tomorrow.', 'Mind the mare, she bites.', 'Rain by evening, you watch.'] },
];
/** Riding horses, the plain sorts you see on a road. */
const COATS: MountLook[] = [
  { coat: '#6a4a2a', mane: '#2a1e14', cloth: '#7a2a24' }, { coat: '#3a2a1e', mane: '#141010', cloth: '#2a4a6a' },
  { coat: '#c8b898', mane: '#e8e0d0', cloth: '#4a5a3a' }, { coat: '#8a6a4a', mane: '#3a2a1e', cloth: '#6a5a3a' },
  { coat: '#5a5a5a', mane: '#2a2a2a', cloth: '#5a3a2a' }, { coat: '#a8783a', mane: '#e8d8b0', cloth: '#3a4a5a' },
];

/**
 * Verandah's conscripts (owner 2026-11-20: "add a Verandah watch"): the town has no roads of the Charter's, so its
 * watch walks the island's own: out from the Charter yard by the stables, along the road north, east to the main
 * street, down it to the high street. Two ride it on the island's black horses (they were game/VerandahPatrols.ts),
 * four walk a stretch of it each.
 */
const VERANDAH_ROUTE: Pt[] = [[-3290, 2054], [-3288, 2040], [-3288, 2028], [-3220, 2028], [-3132, 2028], [-3132, 2080], [-3132, 2130], [-3060, 2131], [-2985, 2131]];
const VERANDAH_STRETCHES: Pt[][] = [[[-3288, 2040], [-3288, 2028], [-3220, 2028]], [[-3200, 2028], [-3132, 2028], [-3132, 2070]], [[-3132, 2080], [-3132, 2130], [-3090, 2131]], [[-3080, 2131], [-3020, 2131], [-2985, 2131]]];
/** Carn Hold's road patrols (docs/VERANDAH.md: it keeps the road out to Gorran): two on the Gorran road, one between the keep's steps and the town. Out at night too, since the night cart. */
const CARN_BEATS: Pt[][] = [
  [[-3352, 2298], [-3326, 2298], [-3300, 2299], [-3295, 2306], [-3290, 2317], [-3214, 2317], [-3209, 2304], [-3211, 2286], [-3211, 2275], [-3204, 2264], [-3196, 2261], [-3188, 2259], [-3181, 2254], [-3172, 2250], [-3162, 2246], [-3160, 2238]],
  [[-3138, 2267], [-3118, 2267], [-3100, 2265], [-3086, 2263], [-3084, 2254], [-3076, 2246], [-3070, 2236]],
];
const CARN_LINES = ['Road\'s clear to Gorran. Keep it that way.', 'A cart with no lamp gets stopped. So does a lamp with no cart.', 'Carn Hold. Up there. We walk it twice a day.', 'If you see a fire on the hill, run the other way and shout.'];
const VERANDAH_LINES = ['Move along. The king\'s peace.', 'Keep to the street, friend.', 'Nobody rides fast in the town. Nobody.', 'Mind the carts on the high street.'];

/** Each town's watch: its colours, and what they say to you in passing. */
const WATCH: Record<string, { tunic: string; trim: string; lines: string[] }> = {
  ansbury: { tunic: '#2a4a8a', trim: '#e0bd64', lines: ['Keep your blade in its sheath inside the walls.', 'Charter Hall\'s straight up the avenue. You can\'t miss it; people try.', 'Move along, friend. Nothing to see but me.'] },
  gullmouth: { tunic: '#2a6a6a', trim: '#d8d0b8', lines: ['Mind the harbour steps, they\'re slick at low water.', 'Wrecking\'s a hanging matter here. Just so you know.', 'The light\'s been lit every night for ninety years. Not one missed.'] },
  harrowgate: { tunic: '#8a3a1a', trim: '#2a2a2a', lines: ['Company ground. Mind where you dig.', 'Shift changes on the bell. Stay out of the yard when it goes.', 'If you\'re looking for work, the office is by the gate. If you\'re looking for trouble, I\'m right here.'] },
  hollinford: { tunic: '#4a6a2a', trim: '#c8a060', lines: ['Quiet day. I like a quiet day.', 'If you\'re for the Pit, it\'s up past the smithy.', 'Maud says I\'m to keep an eye on strangers. Consider yourself kept an eye on.'] },
  kelderby: { tunic: '#5a5a6a', trim: '#d8d0c0', lines: ['Wolves came down past the fold last night.', 'Wind\'s got teeth up here. Keep your hood up.'] },
  // Morrow's towns
  callis: { tunic: '#e8e4d8', trim: '#2a3a6a', lines: ['The Assembly keeps the peace in Callis. Help it.', 'Mind the river stairs after dark.', 'If you\'re lost, the plaza\'s south. Everyone is, the first day.'] },
  northgate: { tunic: '#5a5a6a', trim: '#c8c0a8', lines: ['Gate shuts at dusk. Be on the right side of it.', 'The Held\'s quiet. I don\'t like it quiet.'] },
  coldharbour: { tunic: '#3a4a5a', trim: '#d8d0c0', lines: ['Ice in the harbour mouth again.', 'Nobody rows out after dark. Nobody.'] },
  tenwells: { tunic: '#b8862a', trim: '#5a3a1e', lines: ['Water\'s counted here. Don\'t waste it.', 'Reavers were seen on the Flats. Keep inside the wells.'] },
};
const WATCH_ANY = { tunic: '#4a4a5a', trim: '#b8a070', lines: ['Stay on the road after dark.', 'Evening. Keep out of trouble and we\'ll get on.'] };

/** Where a line's points are, a block apart. */
function along(line: Pt[]): { pts: Pt[] } {
  const pts: Pt[] = [];
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], l = Math.hypot(bx - ax, bz - az);
    for (let s = 0; s < l; s += 1) pts.push([ax + ((bx - ax) * s) / l, az + ((bz - az) * s) / l]);
  }
  pts.push(line[line.length - 1]);
  return { pts };
}
function beatOf(line: Pt[], speed: number, rest: number, phase: number, hideAtEnds: boolean, side: number): Beat {
  const lens = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1]));
  return { line, lens, len: lens.reduce((a, b) => a + b, 0), speed, rest, phase, hideAtEnds, side };
}

/** An angle eased towards another, the short way round. */
function turnTo(from: number, to: number, k: number): number {
  let d = to - from;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return from + d * Math.min(1, k);
}

/** Somebody off the road, worked out from a seed: never the same face twice running, and the same one for everybody. */
export function roadLook(r: () => number, over: Partial<Appearance>): Appearance {
  const fem = r() < 0.4, pick = <T>(a: readonly T[]) => a[Math.floor(r() * a.length)];
  return {
    skin: pick(SKINS), hair: pick(HAIRS), hairStyle: Math.floor(r() * 13), eyes: pick(['#3a5a7a', '#4a3a2a', '#3a5a3a', '#5a4a3a']),
    tunic: pick(CLOTH), trim: pick(CLOTH), trousers: pick(CLOTH), boots: '#3a2a1c', frame: fem ? 'f' : 'm', lashes: fem,
    facial: !fem && r() < 0.5 ? 1 + Math.floor(r() * 8) : 0, build: 0.92 + r() * 0.2, height: 0.92 + r() * 0.14, age: r() * 0.7,
    ...over,
  };

}

let lampParts: { body: THREE.BoxGeometry; cap: THREE.BoxGeometry; iron: THREE.Material; glass: THREE.Material; halo: THREE.SpriteMaterial } | null = null;
/** A horn lantern on its ring, with the glow round it. (No light of its own: twenty of those on a road would cost more than the road.) */
export function lanternMesh(): THREE.Group {
  if (!lampParts) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const c = cv.getContext('2d')!, g = c.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,200,110,0.75)'); g.addColorStop(0.35, 'rgba(255,170,80,0.25)'); g.addColorStop(1, 'rgba(255,150,60,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    lampParts = {
      body: new THREE.BoxGeometry(0.15, 0.2, 0.15), cap: new THREE.BoxGeometry(0.19, 0.04, 0.19), iron: new THREE.MeshLambertMaterial({ color: '#3a3430' }),
      glass: new THREE.MeshBasicMaterial({ color: '#ffd48a' }), halo: new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }),
    };
  }
  const L = lampParts, o = new THREE.Group(), glass = new THREE.Mesh(L.body, L.glass), halo = new THREE.Sprite(L.halo);
  for (const y of [-0.12, 0.12]) { const m = new THREE.Mesh(L.cap, L.iron); m.position.y = y; o.add(m); }
  halo.scale.setScalar(1.7);
  o.add(glass, halo);
  return o;
}

export class Roadfolk {
  private figures: Figure[] = [];
  private chatT = 0;
  private swingT = 0;
  /** The realm clock at the last update: a pedlar's stop is measured on it, as their walk is. */
  private lastT = 0;

  private clock = 0;
  private built = 0;
  private reply: { f: Figure; text: string; at: number } | null = null;
  /** The nearest gang's camp to each road, where one's close enough to talk about. */
  private readonly campOn: (string | undefined)[];

  constructor(
    private readonly scene: THREE.Object3D,
    private readonly voxels: VoxelWorld,
    towns: Town[],
    private readonly say: (pos: THREE.Vector3, height: number, text: string) => void,
  ) {
    this.campOn = WORLD_ROADS.map((road) => OUTLAWS.find((o) => along(road).pts.some((p, i) => i % 8 === 0 && Math.hypot(p[0] - o.x, p[1] - o.z) < 170))?.name.replace(/^The /, 'the '));
    // Companies: one to every hundred and twenty-odd blocks of road (so there's nearly always one in sight), spread out along it, every kind that goes about in that land
    WORLD_ROADS.forEach((road, ri) => {
      const len = beatOf(road, 1, 0, 0, true, 0).len;
      if (len < 180) return;
      const mid = road[Math.floor(road.length / 2)], land: Land = regionAt(mid[0], mid[1]).a === 'debatable' ? 'war' : inSerra(mid[1]) ? 'serra' : inMorrowWaters(mid[0], mid[1]) ? 'morrow' : 'counties';
      const n = Math.max(1, Math.min(26, Math.round(len / 125))), r0 = seeded(hashStr('road' + ri)), kinds = COMPANIES.filter((c) => c.lands.includes(land));
      const start = r0();
      // (dealt like a hand of cards, so a road doesn't get three flocks in a row)
      const deck = kinds.flatMap((c) => Array.from({ length: c.weight }, () => ({ c, k: r0() }))).sort((a, b) => a.k - b.k).map((x) => x.c);
      for (let j = 0; j < n; j++) {
        const id = `c${ri}.${j}`, r = seeded(hashStr(id)), kind = deck.find((c, i) => i >= j && (j === 0 || c !== deck[j - 1])) ?? deck[j % deck.length];
        deck.splice(deck.indexOf(kind), 1); deck.splice(j, 0, kind);
        const crew = kind.crew(r, land), company: Company = { id, lag: 0, halt: false }, rest = 30, period = 2 * (len / kind.speed + rest);
        const phase = ((j + start + (r() - 0.5) * 0.5) / n) * period;
        crew.forEach((m, k) => this.join(m, { id: `${id}.${k}`, company, lines: m.says ?? kind.lines, night: !!kind.night || j % 4 === 0, beat: { ...beatOf(road, kind.speed, rest, phase - m.gap / kind.speed, true, m.side), road: ri } }, r));
      }
    });
    // Travellers: a few on every road, more on the long ones
    WORLD_ROADS.forEach((road, ri) => {
      const len = beatOf(road, 1, 0, 0, true, 0).len;
      const n = Math.max(2, Math.min(6, Math.round(len / 260)));
      for (let j = 0; j < n; j++) {
        const id = `t${ri}.${j}`, r = seeded(hashStr(id));
        const kind = KINDS[Math.floor(r() * KINDS.length)];
        const speed = 1.4 + r() * 0.6, rest = 40 + r() * 60;
        const period = 2 * (len / speed + rest);
        this.add({
          id, kind: 'traveller', look: this.lookFor(r, kind.look(r)), held: kind.held, lines: kind.lines, night: j % 3 === 0,
          beat: { ...beatOf(road, speed, rest, r() * period, true, 0.9), road: ri }, carriesLamp: true,
        });
      }
    });
    // Riders, one or two to a road, at a trot
    WORLD_ROADS.forEach((road, ri) => {
      const len = beatOf(road, 1, 0, 0, true, 0).len;
      const n = len > 500 ? 2 : 1;
      for (let j = 0; j < n; j++) {
        const id = `r${ri}.${j}`, r = seeded(hashStr(id));
        const kind = RIDERS[Math.floor(r() * RIDERS.length)];
        const speed = 3.6 + r() * 1.2, rest = 30 + r() * 40;
        const period = 2 * (len / speed + rest);
        this.add({
          id, kind: 'traveller', look: this.lookFor(r, kind.look(r)), held: 'none', lines: kind.lines, night: false,
          beat: { ...beatOf(road, speed, rest, r() * period, true, 1.4), road: ri }, horse: COATS[Math.floor(r() * COATS.length)],
        });
      }
    });
    // Pedlars, each on their own road with a pony
    for (const pd of PEDLARS) {
      const road = WORLD_ROADS[pd.road];
      if (!road) continue;
      const len = beatOf(road, 1, 0, 0, true, 0).len, r = seeded(hashStr('pd.' + pd.id));
      const period = 2 * (len / pd.speed + pd.rest);
      this.add({ id: 'pd.' + pd.id, kind: 'pedlar', look: this.lookFor(r, pd.look), held: 'none', lines: pd.hello, night: false, pedlar: pd, beat: beatOf(road, pd.speed, pd.rest, r() * period, false, 0.9) });
    }
    // Verandah's conscripts
    {
      const look = (r: () => number): Appearance => ({ ...GUARD_LOOK, skin: SKINS[Math.floor(r() * SKINS.length)], hair: HAIRS[Math.floor(r() * HAIRS.length)] });
      for (let k = 0; k < 2; k++) {
        const id = `m.verandah.${k}`, r = seeded(hashStr(id)), speed = 2.2, rest = 12;
        this.add({ id, kind: 'guard', town: 'verandah', look: look(r), held: 'sword', lines: VERANDAH_LINES, night: true, beat: beatOf(VERANDAH_ROUTE, speed, rest, k * 5 / speed, false, -1.6), horse: { coat: '#141012', mane: '#0a0808', cloth: '#22365a' } });
      }
      VERANDAH_STRETCHES.forEach((line, k) => {
        const id = `w.verandah.${k}`, r = seeded(hashStr(id));
        const l = beatOf(line, 1, 0, 0, false, 0).len, speed = 1.15 + r() * 0.2, rest = 6 + r() * 6;
        this.add({ id, kind: 'guard', town: 'verandah', look: look(r), held: 'sword', lines: VERANDAH_LINES, night: true, beat: beatOf(line, speed, rest, r() * 2 * (l / speed + rest), false, k % 2 ? 1.2 : -1.2) });
      });
    }
    CARN_BEATS.forEach((line, b) => {
      const look = (r: () => number): Appearance => ({ ...GUARD_LOOK, skin: SKINS[Math.floor(r() * SKINS.length)], hair: HAIRS[Math.floor(r() * HAIRS.length)] });
      for (let k = 0; k < 2 - b; k++) {
        const id = `c.verandah.${b}.${k}`, r = seeded(hashStr(id)), speed = 1.3, rest = 14;
        this.add({ id, kind: 'guard', town: 'verandah', look: look(r), held: 'sword', lines: CARN_LINES, night: true, beat: beatOf(line, speed, rest, 40 * b + k * 2.4 / speed, false, k ? 0.7 : -0.7) });
      }
    });
    // The watch
    for (const t of towns) {
      const W = WATCH[t.id] ?? WATCH_ANY;
      const uniform = (r: () => number): Partial<Appearance> => ({ tunic: W.tunic, trim: W.trim, shoulderPads: '#8a8e94', hat: 'coif', hatColor: '#9aa0a6', top: 4, trousers: '#3a3a3e', boots: '#2a2420', shoes: 1, gloves: '#4a3a2a', cape: r() < 0.4 ? W.tunic : null });
      // The streets the roads run down, inside the town
      const roads: Pt[][] = t.x < GW && t.z < GW ? (VALE_ROADS as Pt[][]) : WORLD_ROADS;
      const pieces: Pt[][] = [];
      const gates: { x: number; z: number; ox: number; oz: number }[] = [];
      for (const road of roads) {
        const { pts } = along(road);
        let run: Pt[] = [];
        let was = false;
        pts.forEach((p, i) => {
          const inside = Math.hypot(p[0] - t.x, p[1] - t.z) < t.r * 0.9;
          if (inside) run.push(p);
          // Where a road comes in from outside: a way in, for the gate guards
          if (i > 0 && inside !== was) { const q = inside ? p : pts[i - 1]; gates.push({ x: q[0], z: q[1], ox: q[0] - t.x, oz: q[1] - t.z }); }
          if (!inside && run.length) { if (run.length > 12) pieces.push(run); run = []; }
          was = inside;
        });
        if (run.length > 12) pieces.push(run);
      }
      const patrols = pieces.length ? Math.min(t.r > 150 ? 10 : t.r >= 60 ? 4 : t.r >= 40 ? 3 : 1, pieces.length * 2) : 0;
      for (let k = 0; k < patrols; k++) {
        const id = `w.${t.id}.${k}`, r = seeded(hashStr(id));
        const line = pieces[k % pieces.length];
        const len = beatOf(line, 1, 0, 0, false, 0).len;
        const speed = 1.15 + r() * 0.2, rest = 6 + r() * 6;
        this.add({ id, kind: 'guard', town: t.id, look: this.lookFor(r, uniform(r)), held: 'sword', lines: W.lines, night: true, beat: beatOf(line, speed, rest, r() * 2 * (len / speed + rest), false, k % 2 ? 1.2 : -1.2) });
      }
      // One of the watch on horseback in a walled-size town, riding the longest street
      if (t.r >= 60 && pieces.length) {
        const line = [...pieces].sort((a, b) => b.length - a.length)[0];
        const id = `m.${t.id}`, r = seeded(hashStr(id));
        const len = beatOf(line, 1, 0, 0, false, 0).len, speed = 2.4, rest = 10;
        this.add({ id, kind: 'guard', town: t.id, look: this.lookFor(r, { ...uniform(r), cape: W.tunic }), held: 'sword', lines: W.lines, night: true, beat: beatOf(line, speed, rest, r() * 2 * (len / speed + rest), false, -1.6), horse: { coat: '#2a1e18', mane: '#0e0a08', cloth: W.tunic } });
      }
      // Two at each way into a walled-size town
      if (t.r >= 60) gates.forEach((g, gi) => {
        const l = Math.hypot(g.ox, g.oz) || 1, ux = g.ox / l, uz = g.oz / l;
        for (const s of [1, -1]) {
          const id = `g.${t.id}.${gi}.${s}`, r = seeded(hashStr(id));
          this.add({ id, kind: 'post', town: t.id, look: this.lookFor(r, uniform(r)), held: 'sword', lines: W.lines, night: true, post: { x: g.x - uz * 2.4 * s, z: g.z + ux * 2.4 * s, yaw: Math.atan2(ux, uz) } });
        }
      });
    }
  }

  private add(f: Omit<Figure, 'pos' | 'yaw' | 'moving' | 'shown' | 'chat' | 'swing' | 'dodge' | 'lag' | 'dir' | 'sleepTo' | 'steer' | 'steerT'>): void {
    this.figures.push({ ...f, pos: new THREE.Vector3(), yaw: 0, moving: 0, shown: false, chat: 0, swing: 0, dodge: 0, lag: 0, dir: 1, sleepTo: 0, steer: 0, steerT: 0 });
  }

  /** One of a company, from what data/roadCompanies.ts says about them. */
  private join(m: Member, f: { id: string; company: Company; lines: readonly string[]; night: boolean; beat: Beat }, r: () => number): void {
    this.add({ ...f, kind: 'traveller', look: this.lookFor(r, m.look ?? {}), held: m.held ?? 'none', horse: m.mount, beast: m.beast, pack: m.pony, carriesLamp: m.lamp && !m.mount?.wagon });
  }

  private lookFor(r: () => number, over: Partial<Appearance>): Appearance { return roadLook(r, over); }

  /** Where a beat puts its walker at this moment, or null while they're in out of sight. */
  private place(f: Figure, b: Beat, t: number): boolean {
    const walk = b.len / b.speed, period = 2 * (walk + b.rest);
    let u = (((t - f.lag - (f.company?.lag ?? 0) + b.phase) % period) + period) % period, s: number, dir: number;
    if (u < walk) { s = u * b.speed; dir = 1; }
    else if ((u -= walk) < b.rest) { if (b.hideAtEnds) return false; s = b.len; dir = 0; }
    else if ((u -= b.rest) < walk) { s = b.len - u * b.speed; dir = -1; }
    else { if (b.hideAtEnds) return false; s = 0; dir = 0; }
    let i = 0;
    while (i < b.lens.length - 1 && s > b.lens[i]) { s -= b.lens[i]; i++; }
    const [ax, az] = b.line[i], [bx, bz] = b.line[i + 1], l = b.lens[i] || 1, ux = (bx - ax) / l, uz = (bz - az) / l;
    // Keep to the right of the way you're going
    const side = b.side * (dir < 0 ? -1 : 1);
    f.pos.x = ax + ux * s - uz * side;
    f.pos.z = az + uz * s + ux * side;
    if (dir) { f.yaw = Math.atan2(ux * dir, uz * dir); f.moving = f.company?.halt ? 0 : b.speed; f.dir = dir; } else f.moving = 0;
    // A signpost, a lamp or a well in the way: step aside round it, the same way in every game
    // (it's read off the world, which everyone has the same), easing out and back in
    let want = 0;
    if (f.horse?.wagon) {
      // (a wagon's as wide as it is: it looks a length ahead, and moves over for a lamp post in good time)
      if (dir && this.clock > f.steerT) {
        f.steerT = this.clock + 0.3;
        const k = side < 0 ? 1 : -1;
        f.steer = [0, 0.5, 0.9, 1.4, -0.5, 1.9, -1].map((o) => o * k).find((o) => this.fits(f.pos.x - uz * o, f.pos.z + ux * o, ux * dir, uz * dir)) ?? 0;
      }
      want = f.steer;
    } else if (dir && this.blocked(f.pos.x + ux * dir * 0.7, f.pos.z + uz * dir * 0.7) || this.blocked(f.pos.x, f.pos.z)) {
      for (const o of [0.9, -0.9, 1.6, -1.6, 2.3]) if (!this.blocked(f.pos.x - uz * o, f.pos.z + ux * o) && !this.blocked(f.pos.x - uz * o + ux * dir * 0.7, f.pos.z + ux * o + uz * dir * 0.7)) { want = o; break; }
    }
    // A wagon in front, going our way: out into the middle of the road and round it
    if (dir && !want && !f.horse?.wagon) for (const w of this.wagons) {
      if (w === f || (w.company && w.company === f.company)) continue;
      const wx = w.pos.x - f.pos.x, wz = w.pos.z - f.pos.z, lat = wz * ux - wx * uz, ahead = (wx * ux + wz * uz) * dir;
      if (w.dir === dir && ahead > -5 && ahead < 7 && Math.abs(lat) < 1.7) { want = lat - 2.1 * Math.sign(side || 1); break; }
    }
    f.dodge += (want - f.dodge) * (f.horse?.wagon ? 0.035 : 0.2);
    f.pos.x -= uz * f.dodge;
    f.pos.z += ux * f.dodge;
    return true;
  }

  /** Room for a wagon and its horse at (x, z), going the way (fx, fz) points. */
  private fits(x: number, z: number, fx: number, fz: number): boolean {
    for (const a of [-2.2, -0.6, 1, 2.6, 4.2, 5.8]) for (const w of [-1.05, 1.05]) if (this.blocked(x + fx * a - fz * w, z + fz * a + fx * w)) return false;
    return true;
  }

  /** Something a person would walk round at (x, z): a prop's barrier, or a wall, at standing height. */
  private blocked(x: number, z: number): boolean {
    const ix = Math.floor(x), iz = Math.floor(z);
    if (!this.voxels.isLoaded(ix, iz)) return false;
    const y = this.ground(x, z);
    const a = this.voxels.get(ix, y, iz), b = this.voxels.get(ix, y + 1, iz);
    return a === B.Barrier || b === B.Barrier || (a !== B.Air && a !== B.Water && a !== undefined && isSolid(a));
  }

  /** Standing height: on the road, through any leaves overhead, up onto a bridge over water. */
  private ground(x: number, z: number): number {
    const ix = Math.floor(x), iz = Math.floor(z), vale = ix < GW && iz < GW && ix >= 0 && iz >= 0;
    // (Verandah's ground is the owner's own blocks, not the generated land: looked for from above)
    const island = ix < -2000 && iz > 1700;
    let y = this.voxels.groundBelow(x, vale ? 40 : island ? 70 : heightAt(ix, iz) <= SEA ? SEA + 24 : heightAt(ix, iz) + 3, z); // (over water, down onto a bridge or the Long Causeway)
    // (through leaves overhead, and never up onto the barrier round a signpost or a lamp)
    while (y > 1 && (LEAF_BLOCKS.has(this.voxels.get(ix, y - 1, iz)) || this.voxels.get(ix, y - 1, iz) === B.Barrier)) y = this.voxels.groundBelow(x, y - 2, z);
    if (!vale && !island && (y <= SEA || this.voxels.get(ix, y - 1, iz) === B.Water)) y = this.voxels.groundBelow(x, heightAt(ix, iz) + 8, z);
    return y;
  }

  update(dt: number, player: THREE.Vector3, camera: THREE.Vector3, enemies: Enemy[], now: number, paused = false): void {
    const t = realmNow() / 1000, hour = realmHour(), night = hour < 6 || hour >= 21;
    const real = this.lastT ? Math.max(0, Math.min(5, t - this.lastT)) : 0;
    this.lastT = t;
    this.chatT -= dt;
    this.swingT -= dt;
    const near: Figure[] = [];
    this.clock += dt;
    // (gone somewhere else at a stroke: everyone's looked at again)
    if (player.distanceToSquared(this.lastAt) > 1600) for (const f of this.figures) f.sleepTo = 0;
    this.lastAt.copy(player);
    this.wagons = this.figures.filter((f) => f.shown && f.horse?.wagon);
    this.waitFor(player, real);
    for (const f of this.figures) {
      if (f.sleepTo > this.clock) continue;
      // (one of the watch who's come at you with blades out is a fighter of their own now, game/Justice.ts: off their beat until they're back)
      const off = this.off.get(f.id);
      if (off !== undefined) { if (t < off) { this.hide(f); continue; } this.off.delete(f.id); }
      let out = !night || f.night;
      if (f.chasing && this.chaseTo) {
        // After someone: run at them, and stop at arm's length
        const dx = this.chaseTo.x - f.pos.x, dz = this.chaseTo.z - f.pos.z, d = Math.hypot(dx, dz) || 1;
        const pace = f.horse ? 10.8 : 5.6, reach = f.horse ? 2.4 : 1.6;
        const step = d > reach ? Math.min(d - reach, pace * dt) : 0;
        f.pos.x += (dx / d) * step; f.pos.z += (dz / d) * step;
        f.yaw = Math.atan2(dx, dz);
        f.moving = step > 0 ? pace : 0;
        out = true;
      } else {
        if (out && f.beat) out = this.place(f, f.beat, t);
        else if (out && f.post) { f.pos.x = f.post.x; f.pos.z = f.post.z; f.yaw = f.post.yaw; f.moving = 0; }
        // Back from a chase: ease over to where the beat has them now
        if (f.back) {
          f.back.t += dt / 3;
          if (f.back.t >= 1 || !out) f.back = undefined;
          else { const k = f.back.t; f.pos.x = f.back.from.x + (f.pos.x - f.back.from.x) * k; f.pos.z = f.back.from.z + (f.pos.z - f.back.from.z) * k; f.moving = Math.max(f.moving, 1.2); out = true; }
        }
      }
      const d = Math.hypot(f.pos.x - player.x, f.pos.z - player.z);
      if (f.pedlar) {
        // Someone to deal with: stand and face them (the clock runs on without us); then catch up
        if (out && d < 4.5) { f.lag += real; f.moving = 0; f.yaw = Math.atan2(player.x - f.pos.x, player.z - f.pos.z); }
        else if (f.lag > 0) f.lag = Math.max(0, f.lag - real * 0.35);
      }
      if (!out || d > SHOW || !this.voxels.isLoaded(Math.floor(f.pos.x), Math.floor(f.pos.z))) {
        this.hide(f);
        // (someone a long way off can't be here for a while yet, however fast you ride)
        if (f.beat && !f.chasing) f.sleepTo = this.clock + Math.min(8, Math.max(0.3, (d - SHOW) / 45));
        continue;
      }
      near.push(f);
    }
    // Only the nearest are built
    near.sort((a, b) => Math.hypot(a.pos.x - player.x, a.pos.z - player.z) - Math.hypot(b.pos.x - player.x, b.pos.z - player.z));
    let room = MAX_BUILT, raised = 0;
    for (const f of near) {
      room -= costOf(f);
      if (room < 0) { this.hide(f); continue; }
      // (a wagon train coming into view is made one at a time, not all in one frame)
      if (!f.model && !f.creature) { if (raised > 0) continue; raised++; this.built++; }
      if (f.beast) { this.herd(f, dt, camera); continue; }
      if (!f.model) { f.model = new Humanoid(f.look); f.model.setHeld(f.held); }
      if (!f.shown) {
        this.scene.add(f.model.root);
        f.pos.y = this.ground(f.pos.x, f.pos.z);
        f.model.root.rotation.y = f.yaw;
      }
      f.shown = true;
      const g = this.ground(f.pos.x, f.pos.z);
      f.pos.y += (g - f.pos.y) * Math.min(1, dt * 10);
      // The watch: anything hostile in reach gets a blade
      f.swing -= dt;
      if (f.kind !== 'traveller' && !f.horse && !paused && f.swing <= 0) {
        const foe = enemies.find((e) => e.alive && !e.def.anchored && !e.def.game && e.pos.distanceTo(f.pos) < 3.2);
        if (foe) {
          f.swing = 1.1;
          f.yaw = Math.atan2(foe.pos.x - f.pos.x, foe.pos.z - f.pos.z);
          f.model.setState('attack');
          foe.takeDamage(Math.max(1, Math.round(foe.def.hp * 0.12)), f.pos, now);
        }
      }
      const busy = f.swing > 0.6;
      if (f.horse) this.ride(f, dt, camera);
      else {
        if (!busy) f.model.setState(f.moving > 4 ? 'run' : f.moving > 0 ? 'walk' : 'idle');
        f.model.update(dt, f.moving);
        f.model.root.position.copy(f.pos);
      }
      if (f.pedlar || f.pack) this.lead(f, dt);
      if (f.carriesLamp) this.lantern(f, night);
      let dy = f.yaw - f.model.root.rotation.y;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;
      f.model.root.rotation.y += dy * Math.min(1, dt * 6);
      characterDetail(f.model.root, f.pos.distanceTo(camera), STREET_JOIN);
      // A word in passing
      f.chat -= dt;
      if (!paused && f.chat <= 0 && this.chatT <= 0 && f.pos.distanceTo(player) < 4.5) {
        this.say(f.pos, 2.3, this.lineOf(f));
        f.chat = 40;
        this.chatT = 8;
      }
    }
    if (!paused) this.passing(near, player);
    if (this.built > MAX_KEPT) this.letGo(player);
  }

  private wagons: Figure[] = [];
  private readonly lastAt = new THREE.Vector3();

  /** Something they'd say, with the road's own places in it; now and then about the gang camped off it. */
  private lineOf(f: Figure): string {
    const road = f.beat?.road, camp = road === undefined ? undefined : this.campOn[road];
    const text = camp && f.kind === 'traveller' && Math.random() < 0.16 ? CAMP_TALK[Math.floor(Math.random() * CAMP_TALK.length)].replace('{camp}', camp) : f.lines[Math.floor(Math.random() * f.lines.length)];
    const ends = road === undefined ? undefined : ROAD_ENDS[road];
    const out = text.replace('{to}', ends?.[f.dir > 0 ? 1 : 0] ?? 'the next town').replace('{from}', ends?.[f.dir > 0 ? 0 : 1] ?? 'the last town');
    return out[0].toUpperCase() + out.slice(1);
  }

  /** A wagon with you stood in front of it stops, and its whole company with it; then they make the time up. */
  private waitFor(player: THREE.Vector3, real: number): void {
    const held = new Set<Company>();
    for (const w of this.wagons) {
      if (!w.company) continue;
      const dx = player.x - w.pos.x, dz = player.z - w.pos.z, sn = Math.sin(w.yaw), cs = Math.cos(w.yaw), ahead = dx * sn + dz * cs, across = dx * cs - dz * sn;
      if (ahead < 0.5 || ahead > 7 || Math.abs(across) > 1.5 || Math.abs(player.y - w.pos.y) > 3) continue;
      held.add(w.company);
      // (four minutes of it at most: nobody holds a road shut)
      if (w.company.lag < 240 && !w.company.halt && this.chatT <= 6) { this.say(w.pos, 3.2, IN_THE_WAY[Math.floor(Math.random() * IN_THE_WAY.length)]); this.chatT = 10; }
    }
    for (const f of this.figures) {
      const c = f.company;
      if (!c || c.id + '.0' !== f.id) continue;
      c.halt = held.has(c) && c.lag < 240;
      if (c.halt) c.lag += real;
      else if (c.lag > 0) c.lag = Math.max(0, c.lag - real * 0.35);
    }
  }

  /** Two people going opposite ways, near enough to you to hear: a word, and a word back. */
  private passing(near: Figure[], player: THREE.Vector3): void {
    if (this.reply) {
      if (this.clock < this.reply.at) return;
      if (this.reply.f.shown) this.say(this.reply.f.pos, 2.3, this.reply.text);
      this.reply = null;
      return;
    }
    if (this.chatT > 0) return;
    const people = near.filter((f) => f.shown && f.model && !f.beast && f.kind === 'traveller' && f.moving > 0 && f.pos.distanceTo(player) < 15);
    for (const a of people) for (const b of people) {
      if (a.dir === b.dir || a.beat?.road !== b.beat?.road || a.chat > 0 || b.chat > 0 || a.pos.distanceTo(b.pos) > 4.5) continue;
      const [say, back] = PASSING[Math.floor(Math.random() * PASSING.length)];
      this.say(a.pos, a.horse ? 3.2 : 2.3, say);
      this.reply = { f: b, text: back, at: this.clock + 1.7 };
      a.chat = b.chat = 45;
      this.chatT = 11;
      return;
    }
  }

  /** Sheep, cows and the dog: each at its own place in the flock, and a mouthful of grass when they stop. */
  private herd(f: Figure, dt: number, camera: THREE.Vector3): void {
    if (!f.creature) { f.creature = new CreatureModel(f.beast!.kind, f.beast!.pal); f.creature.root.scale.multiplyScalar(f.beast!.size ?? 1); }
    const C = f.creature, y = this.ground(f.pos.x, f.pos.z);
    if (!f.shown) { this.scene.add(C.root); f.pos.y = y; C.root.rotation.y = f.yaw; f.shown = true; }
    f.pos.y += (y - f.pos.y) * Math.min(1, dt * 10);
    // (a flock doesn't march: each wanders a little over the road as it goes)
    const own = hashStr(f.id) % 628 / 100, sway = Math.sin(this.clock * 0.5 + own) * 0.22;
    C.root.position.set(f.pos.x + Math.cos(f.yaw) * sway, f.pos.y, f.pos.z - Math.sin(f.yaw) * sway);
    C.root.rotation.y = turnTo(C.root.rotation.y, f.yaw + Math.cos(this.clock * 0.5 + own) * 0.12, dt * 5);
    C.setAnim(f.moving > 0 ? 'walk' : f.beast!.kind === 'dog' ? 'idle' : 'graze');
    C.update(dt, f.moving);
    characterDetail(C.root, f.pos.distanceTo(camera));
  }

  /** The lantern whoever goes in front carries: at the belt, lit from dusk. */
  private lantern(f: Figure, night: boolean): void {
    if (!night) { if (f.lamp) f.lamp.visible = false; return; }
    if (!f.lamp) { f.lamp = lanternMesh(); f.lamp.position.set(-0.42, 0.86, 0.2); f.model!.root.add(f.lamp); }
    f.lamp.visible = true;
  }

  /** Figures kept from roads you've left: the furthest let go, so a long ride doesn't fill the memory with people. */
  private letGo(player: THREE.Vector3): void {
    const kept = this.figures.filter((f) => !f.shown && (f.model || f.creature)).sort((a, b) => b.pos.distanceToSquared(player) - a.pos.distanceToSquared(player));
    for (const f of kept.slice(0, 40)) {
      for (const root of [f.model?.root, f.creature?.root, f.steed?.root, f.pony?.root]) root?.traverse((o) => { const g = (o as THREE.Mesh).geometry; if (g) g.dispose(); });
      f.model = f.creature = f.steed = f.pony = f.lamp = undefined;
      this.built--;
    }
  }

  /** A rider: the horse on the road at a walk, a trot or a gallop, and the rider astride it, hands on the reins. */
  private ride(f: Figure, dt: number, camera: THREE.Vector3): void {
    if (!f.steed) f.steed = mountModel(f.horse!);
    if (!f.steed.root.parent) this.scene.add(f.steed.root);
    const h = f.steed.root, M = f.model!;
    h.position.copy(f.pos);
    h.rotation.y = M.root.rotation.y;
    if (f.horse!.wagon) {
      // On a slope the whole rig tips with the road, from the horse's feet to the back wheels
      const sn = Math.sin(h.rotation.y), cs = Math.cos(h.rotation.y);
      const rise = this.ground(f.pos.x + sn * 2.4, f.pos.z + cs * 2.4) - this.ground(f.pos.x - sn * 1.9, f.pos.z - cs * 1.9);
      h.rotation.order = 'YXZ';
      h.rotation.x += (Math.max(-0.35, Math.min(0.35, -Math.atan2(rise, 4.3))) - h.rotation.x) * Math.min(1, dt * 4);
    }
    f.steed.setAnim(f.moving > 6 ? 'run' : f.moving > 0 ? 'walk' : 'idle');
    f.steed.update(dt, f.moving);
    if (!f.horse!.wagon) M.straddle = f.steed.girth;
    M.setState(riderPose(f.horse));
    M.update(dt, 0);
    M.root.position.set(f.pos.x, f.pos.y + riderLift(f.horse), f.pos.z);
    const L = new THREE.Vector3(), R = new THREE.Vector3();
    if (!f.horse!.wagon) f.steed.holdReins(M.handsAt(L, R));
    characterDetail(h, f.pos.distanceTo(camera));
  }

  private hide(f: Figure): void {
    if (f.shown && f.model) this.scene.remove(f.model.root);
    if (f.shown && f.pony) this.scene.remove(f.pony.root);
    if (f.steed?.root.parent) this.scene.remove(f.steed.root);
    if (f.shown && f.creature) this.scene.remove(f.creature.root);
    f.shown = false;
  }

  /** A pedlar's pony: on a short lead, a couple of blocks behind, stopping when they stop. */
  private lead(f: Figure, dt: number): void {
    const own = f.pedlar?.pony ?? f.pack!;
    if (!f.pony) {
      f.pony = new CreatureModel('horse', { a: own.coat, b: own.mane, c: own.cloth, breed: 'pack' });
      f.pony.root.scale.setScalar(0.82);
      const back = f.yaw + Math.PI;
      f.pony.root.position.set(f.pos.x + Math.sin(back) * 2.3, f.pos.y, f.pos.z + Math.cos(back) * 2.3);
    }
    if (!f.pony.root.parent) this.scene.add(f.pony.root);
    const pr = f.pony.root.position;
    const dx = f.pos.x - pr.x, dz = f.pos.z - pr.z, d = Math.hypot(dx, dz) || 1;
    // Keep to the end of the lead: close up when they're more than 2.3 away, wait when nearer
    const step = d > 2.3 ? Math.min(d - 2.3, Math.max(f.moving, 1.6) * 1.15 * dt + (d > 5 ? d - 5 : 0)) : 0;
    pr.x += (dx / d) * step;
    pr.z += (dz / d) * step;
    const g = this.ground(pr.x, pr.z);
    pr.y += (g - pr.y) * Math.min(1, dt * 8);
    if (step > 0) {
      let dy = Math.atan2(dx, dz) - f.pony.root.rotation.y;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;
      f.pony.root.rotation.y += dy * Math.min(1, dt * 5);
    }
    f.pony.setAnim(step > 0 ? 'walk' : 'idle');
    f.pony.update(dt, step / Math.max(dt, 1e-3));
  }

  private chaseTo: THREE.Vector3 | null = null;

  /** The watch near a point, built and in sight: for the law (game/Justice.ts). */
  /** The watch taken off their beats until a time (realm seconds): turned on you, struck down, or gone back to the watch-house. */
  private readonly off = new Map<string, number>();
  /** One of the watch, to stand a fighter in their place: where they are, how they look, what they carry; and taking them off their beat for a while. */
  takeOff(id: string, secs: number): { pos: THREE.Vector3; look: Appearance; held: HeldItem } | null {
    const f = this.figures.find((x) => x.id === id);
    if (!f) return null;
    this.off.set(id, realmNow() / 1000 + secs);
    if (f.chasing) f.chasing = false;
    this.hide(f);
    return { pos: f.pos.clone(), look: f.look, held: f.held };
  }
  /** Name plates for Verandah's conscripts (owner 2026-11-06: "the ones riding horses: Verandah Conscript"). */
  plates(): { id: string; x: number; y: number; z: number; name: string; sub: string }[] {
    const out: { id: string; x: number; y: number; z: number; name: string; sub: string }[] = [];
    for (const f of this.figures) if (f.town === 'verandah' && f.shown && f.model) { const p = f.model.root.position; out.push({ id: f.id, x: p.x, y: p.y + (f.horse ? 2.2 : 2.3), z: p.z, name: f.horse ? 'Verandah Conscript' : 'Verandah Guard', sub: f.horse ? 'On patrol' : 'The king\'s peace' }); }
    return out;
  }
  /** Riders in the saddle near a point, built and in sight: for horse theft (game/HorseTheft.ts). */
  ridersNear(p: THREE.Vector3, r: number): { id: string; guard: boolean; town?: string; pos: THREE.Vector3; yaw: number; moving: number }[] {
    const out: { id: string; guard: boolean; town?: string; pos: THREE.Vector3; yaw: number; moving: number }[] = [];
    for (const f of this.figures) if (f.horse && !f.horse.wagon && f.shown && !f.chasing && f.pos.distanceTo(p) < r) out.push({ id: f.id, guard: f.kind === 'guard', town: f.town, pos: f.pos, yaw: f.model?.root.rotation.y ?? f.yaw, moving: f.moving });
    return out;
  }
  /** A rider pulled down out of the saddle: off the road for a while, for you; who they were and what they rode. */
  unseat(id: string, secs: number): { pos: THREE.Vector3; yaw: number; look: Appearance; horse: MountLook; guard: boolean; town?: string } | null {
    const f = this.figures.find((x) => x.id === id);
    if (!f?.horse) return null;
    this.off.set(id, realmNow() / 1000 + secs);
    const yaw = f.model?.root.rotation.y ?? f.yaw;
    this.hide(f);
    return { pos: f.pos.clone(), yaw, look: f.look, horse: f.horse, guard: f.kind === 'guard', town: f.town };
  }
  /** Back on the beat (they weren't hurt: you got away, or they took you). */
  putBack(id: string): void { this.off.delete(id); }
  guards(p: THREE.Vector3, r: number): { id: string; town: string; pos: THREE.Vector3 }[] {
    const out: { id: string; town: string; pos: THREE.Vector3 }[] = [];
    for (const f of this.figures) if ((f.kind === 'guard' || f.kind === 'post') && f.shown && f.town && f.pos.distanceTo(p) < r) out.push({ id: f.id, town: f.town, pos: f.pos });
    return out;
  }

  /** Sends one of the watch after a point (or calls them all off): the rest keep their beats. */
  chase(id: string | null, target: THREE.Vector3 | null): void {
    this.chaseTo = target ? target.clone() : null;
    for (const f of this.figures) {
      const on = !!id && f.id === id;
      if (f.chasing && !on) f.back = { from: f.pos.clone(), t: 0 };
      f.chasing = on;
    }
  }

  /** One of the watch swings their blade. */
  swing(id: string): void {
    const f = this.figures.find((x) => x.id === id);
    if (f?.model) { f.swing = 1.1; f.model.setState('attack'); }
  }

  /** Pedlars standing within reach of a point: for dealing with, and their name plates. */
  pedlarsNear(p: THREE.Vector3, r: number): { id: string; name: string; title: string; pos: THREE.Vector3; height: number }[] {
    const out: { id: string; name: string; title: string; pos: THREE.Vector3; height: number }[] = [];
    for (const f of this.figures) if (f.pedlar && f.shown && Math.hypot(f.pos.x - p.x, f.pos.z - p.z) < r) out.push({ id: f.pedlar.id, name: f.pedlar.name, title: f.pedlar.title, pos: f.pos, height: f.look.height ?? 1 });
    return out;
  }

  /** The pedlar who owns this pack, as they are on the road: for their face over the counter. */
  pedlarWho(id: string): { name: string; title: string; look: Appearance; hello: string[] } | undefined { const f = this.figures.find((x) => x.pedlar?.id === id); return f?.pedlar && { name: f.pedlar.name, title: f.pedlar.title, look: f.look, hello: f.pedlar.hello }; }

  /** Say something from a pedlar (their greeting when you open their pack). */
  pedlarSay(id: string): void {
    const f = this.figures.find((x) => x.pedlar?.id === id);
    if (f) { this.say(f.pos, 2.3, f.lines[Math.floor(Math.random() * f.lines.length)]); f.chat = 40; }
  }

  /** How many are out on the realm's clock right now, and how many are built near you. */
  get counts(): { all: number; shown: number } { return { all: this.figures.length, shown: this.figures.filter((f) => f.shown).length }; }
}
