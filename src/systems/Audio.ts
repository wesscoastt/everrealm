import { type Mark, type PlaceCall, placeCall, placeMark, type PlaceParts, strike } from './placeVoices';
import { MusicContext, Score, Sting } from './music/Score';
import { Instruments } from './music/Instruments';
import { foley, type FoleySfx, type Parts } from './Foley';
import { mountVoice, type MountSound } from './mountVoice';
import type { Breed } from '../entities/creatures';
import { lineHash, type AmbLayer, type SoundIndex } from '../data/soundBank';

// Procedural Web Audio: every sound is synthesised live. On top of that, recorded sound (data/soundBank.ts, made
// with ElevenLabs by `npm run sounds`): where a recording exists it plays instead of the live effect, its loops lie
// under the live ambience, and the main characters greet you in their own voices. Where none exists yet, or it's
// still loading, the live sound plays as it always did.

/** How loud a recording plays against the live sounds, and each recorded ambience layer at full. */
const REC_GAIN = 0.55;
const AMB_LEVEL: Partial<Record<AmbLayer, number>> = { night: 0.3, rain: 0.4, sea: 0.35, river: 0.35, fire: 0.35, crowd: 0.3, cave: 0.4 };
const BED_LEVEL = 0.35;

/**
 * The balance (owner 2026-12-23: "make sure music isnt too loud and that its in background so you hear the world and game
 * sounds around you more clearly"). The volume sliders say how loud each is; these say where each sits against the others
 * at the same setting: the score well back, the world a little forward.
 */
const MUSIC_BACK = 0.52, WORLD_FORWARD = 1.2;
/** How far a sound in the world carries, in blocks, and how near it's at its full loudness. */
const CARRY = 46, CLOSE = 5;
/**
 * Recordings came back at every loudness: two takes of one swing could be fifteen decibels apart, and some began with a
 * tenth of a second of nothing, so a blow was heard after it landed. Each is measured as it loads: brought to one level,
 * and started where its sound starts. The small sounds (a page, a card) are then set down to where they belong.
 */
const REC_LEVEL = 0.17;
const REC_TRIM: Partial<Record<Sfx, number>> = { page: 0.3, card: 0.4, shuffle: 0.35, cloth: 0.25, coin: 0.45, flint: 0.35, unlock: 0.5, pickSnap: 0.55, eat: 0.4, drink: 0.4, chest: 0.6, doorOpen: 0.55, doorShut: 0.75, anvil: 0.7, skitter: 0.6, clink: 0.8, chop: 0.9, oreBreak: 1.1, treeFall: 1.3, thunder: 1.6, hitHeavy: 1.25, crit: 1.2, swing: 0.7, growl: 1.1, quack: 0.6, baa: 0.7, moo: 0.8, oink: 0.6, meow: 0.5 };
/** The live sounds brought to where they can be heard (measured the same way). */
const LIVE_TRIM: Partial<Record<Sfx, number>> = {
  // (feet: hard ground at about one level, soft ground a little under it, all of it well back; it ran over eleven decibels
  // from dirt to boards before, and boards were as loud as a blow)
  stepStone: 0.58, stepTile: 0.75, stepWood: 0.43, stepMetal: 0.62, stepGlass: 0.9, stepGravel: 2.3, stepSnow: 2.2, stepWater: 1,
  stepGrass: 2, stepLeaves: 2.8, stepDirt: 1.12, step: 1.12, stepSand: 1.65, stepMud: 0.73, stepSoft: 0.83, hoof: 0.7, hoofSoft: 0.38, land: 0.48,
  stepClaw: 2.8, jingle: 2.6,
  swingFist: 6, swingStaff: 4, bowDraw: 4, pant: 4, gasp: 2.6, reelLine: 30, castLine: 3, pick: 2.2, saddle: 2.4, jump: 2, guardUp: 1.7, uiTab: 2, swim: 1.6, roll: 1.3, rooster: 1.6, dogFar: 2.4,
  clapHands: 4.5, laughEmote: 3, cheer: 1.6, seat: 3, snuff: 2.4, sizzle: 2.2, purr: 1.8, thrash: 1.8, equip: 2, click: 1.6, open: 1.3, close: 1.3, bell: 0.5, whistle: 0.7,
};
/** The most sounds placed in the world at once: past this the far ones are left out. */
const PLACED = 28;

/** When a sound last started (the interface uses it so a button never clicks on top of its own sound). */
export const lastSfx = { at: 0 };

export type Sfx =
  | 'swing' | 'hit' | 'hitHeavy' | 'hurt' | 'clink' | 'oreBreak' | 'chop' | 'treeFall' | 'cast' | 'splash' | 'bite' | 'catch'
  | 'bell' | 'coin' | 'levelUp' | 'click' | 'open' | 'close' | 'step' | 'growl' | 'squelch' | 'skitter' | 'heal' | 'roll'
  // Fireworks (game/Fireworks.ts)
  | 'fwRise' | 'fwBoom' | 'fwCrackle' | 'fwFar'
  | 'anvil' | 'sizzle' | 'quest' | 'discover' | 'whistle' | 'death' | 'pickup' | 'fail' | 'thunder'
  | 'bark' | 'meow' | 'quack' | 'honk' | 'baa' | 'purr' | 'moo' | 'oink'
  // Feet on what they're on, a horse's hooves, and the body
  | 'stepGrass' | 'stepStone' | 'stepWood' | 'stepGravel' | 'stepSand' | 'stepSnow' | 'stepWater' | 'stepMetal' | 'stepDirt' | 'stepMud' | 'hoof' | 'jump' | 'land' | 'swim'
  // Blows, and things in the hands
  | 'crit' | 'equip' | 'eat' | 'drink' | 'page' | 'doorOpen' | 'doorShut' | 'knock' | 'ballBounce' | 'basketIn' | 'basketRim' | 'chest' | 'unlock' | 'pickSnap' | 'mail'
  // The body and the hands: emotes, a seat, a light struck and put out, cards
  | 'clapHands' | 'cheer' | 'laughEmote' | 'cloth' | 'seat' | 'flint' | 'snuff' | 'card' | 'shuffle'
  // Foes' attacks: jaws, and claws through the air
  | 'wolfSnap' | 'clawSwipe'
  // Voices: horses, wolves, boars, crabs, jellies, the sea's hunters, and people with knives
  | 'neigh' | 'snort' | 'wolfSnarl' | 'wolfYelp' | 'wolfDie' | 'boarGrunt' | 'boarSqueal' | 'crabClack' | 'blorp' | 'thrash'
  | 'shout' | 'grunt' | 'manDie' | 'creatureDie'
  // Bodies and weapons (systems/Foley.ts)
  | FoleySfx;

/** What a creature sounds like when it sees you, when it's hit, and when it dies, by its body plan. */
export function voiceOf(model: string, what: 'aggro' | 'hurt' | 'die' | 'attack'): Sfx {
  const fam = model === 'wolf' || model === 'notch' || model === 'dog' ? 'wolf' : model === 'boar' ? 'boar' : model === 'rustback' || model === 'crab' || model === 'spider' || model === 'bellcrab' ? 'crab'
    : model === 'jelly' || model === 'medusa' ? 'jelly' : model === 'bandit' ? 'man' : model === 'shark' || model === 'eel' || model === 'ray' || model === 'whale' ? 'fish' : model === 'deer' || model === 'rabbit' ? 'game' : 'beast';
  const V: Record<string, Record<'aggro' | 'hurt' | 'die' | 'attack', Sfx>> = {
    wolf: { aggro: 'wolfSnarl', hurt: 'wolfYelp', die: 'wolfDie', attack: 'wolfSnap' },
    boar: { aggro: 'boarGrunt', hurt: 'boarSqueal', die: 'boarSqueal', attack: 'boarGrunt' },
    crab: { aggro: 'skitter', hurt: 'crabClack', die: 'crabClack', attack: 'crabClack' },
    jelly: { aggro: 'squelch', hurt: 'blorp', die: 'squelch', attack: 'blorp' },
    man: { aggro: 'shout', hurt: 'grunt', die: 'manDie', attack: 'swing' },
    fish: { aggro: 'thrash', hurt: 'thrash', die: 'thrash', attack: 'thrash' },
    game: { aggro: 'growl', hurt: 'wolfYelp', die: 'creatureDie', attack: 'hitHeavy' },
    beast: { aggro: 'growl', hurt: 'growl', die: 'creatureDie', attack: 'clawSwipe' },
  };
  return V[fam][what];
}

/** Where the listener is, for the ambience: each 0 (not at all) to 1. */
export interface Soundscape { /** How big the open sea's waves run here, how hard a storm blows, and how near a waterspout is: each 0 to 1. */ seas?: number; gale?: number; spout?: number; night: number; river: number; fire: number; underground: boolean; inTown: boolean; rain?: number; coast?: number; forest?: number; falls?: number; crowd?: number; indoors?: boolean; /** Which way the river, the sea, the nearest fire and the falls lie: a bearing, as Math.atan2(dx, dz). */ riverAt?: number; dawn?: boolean; dusk?: boolean; seaAt?: number; fireAt?: number; fallsAt?: number; bed?: Bed; /** How deep under the water you are, in blocks (0 above it). */ underwater?: number }

/** A land's own sound, under everything else there: what hangs in the air, and what calls now and then. */
export type Bed = 'vale' | 'farm' | 'wood' | 'autumn' | 'moor' | 'barrens' | 'glass' | 'cliffs' | 'marsh' | 'works' | 'ice' | 'isles' | 'rift' | 'waste'
  | 'shore' | 'shingle' | 'sallow' | 'hill' | 'shelves' | 'cane' | 'pitch' | 'burnt' | 'war';
type Call = 'skylark' | 'sheep' | 'bees' | 'wren' | 'creak' | 'leaves' | 'nightjar' | 'curlew' | 'raven' | 'kestrel' | 'cicadas' | 'ting' | 'kittiwakes'
  | 'bittern' | 'bubbles' | 'clank' | 'steam' | 'icecrack' | 'groan' | 'doves' | 'treefrogs' | 'crystal' | PlaceCall;
/** A held layer: its filter's centre and sharpness, its level, its level at full night (n, as a multiple), and how far the gusts move it (wander). */
interface Layer { f: number; q: number; v: number; n?: number; wander?: number }
const BEDS: Record<Bed, { hiss?: Layer; whine?: Layer; hum?: Layer; birds: number; day: Call[]; night: Call[] }> = {
  // Hollindale: the small birds and the calls of the woods and shore (ambience()), nothing more
  vale: { birds: 1, day: [], night: [] },
  // The Turnpike's open farmland: grass in the wind, larks up high, sheep, bees in the hedges
  farm: { hiss: { f: 3400, q: 0.5, v: 0.012, wander: 0.3 }, birds: 0.8, day: ['skylark', 'skylark', 'sheep', 'bees'], night: ['nightjar'] },
  // Hagworm Wood and the Glades: the canopy hissing with every gust, a wren, a bough creaking
  wood: { hiss: { f: 2500, q: 0.6, v: 0.045, wander: 0.5 }, birds: 1, day: ['wren', 'wren', 'creak'], night: ['creak', 'nightjar'] },
  // The Amberwold: dry leaves, rattling down and skittering along the ground (owner 2026-11-14: "sound in the Amberwold is
  // overly loud": its bright hiss was near three times the farmland's; lower and softer now, the leaves' rattle half as loud)
  autumn: { hiss: { f: 2700, q: 0.7, v: 0.012, wander: 0.35 }, birds: 0.6, day: ['leaves', 'leaves', 'wren', 'creak'], night: ['leaves', 'creak'] },
  // The high moors and fells: a thin wind singing in the heather, curlews, ravens, few small birds
  moor: { whine: { f: 1100, q: 9, v: 0.016, wander: 0.45 }, hum: { f: 140, q: 0.6, v: 0.02 }, birds: 0.25, day: ['curlew', 'curlew', 'raven'], night: ['raven'] },
  // The Raddle Barrens: dry wind over the rock, cicadas in the heat, a kestrel
  barrens: { hiss: { f: 2400, q: 0.5, v: 0.014, wander: 0.3 }, birds: 0.2, day: ['cicadas', 'cicadas', 'kestrel'], night: [] },
  // The Glass Flats: the same dry heat, and the glass ticking and ringing as it cools
  glass: { hiss: { f: 2600, q: 0.5, v: 0.013, wander: 0.3 }, birds: 0.1, day: ['cicadas', 'ting', 'kestrel'], night: ['ting', 'ting'] },
  // Gannet Cliffs and the Fleet Coast: the colonies on the ledges
  cliffs: { birds: 0.5, day: ['kittiwakes', 'kittiwakes'], night: [] },
  // The Wrath Levels and Inkholm: reeds, a haze of insects (thicker after dark), bubbles in the mud, a bittern booming at dusk
  marsh: { hiss: { f: 2100, q: 0.8, v: 0.014, wander: 0.4 }, whine: { f: 5200, q: 5, v: 0.006, n: 2.2 }, birds: 0.7, day: ['bubbles', 'bubbles', 'bittern'], night: ['bittern', 'bubbles'] },
  // The Isle of Kell: the works never stop; far hammers, steam let off, a low hum of shafts and wheels
  works: { hum: { f: 110, q: 1.2, v: 0.03 }, whine: { f: 2900, q: 18, v: 0.003 }, birds: 0.4, day: ['clank', 'clank', 'steam'], night: ['clank', 'steam'] },
  // The Sickle: a high cold whistle and the ice groaning and cracking; no birds, no crickets
  ice: { whine: { f: 1700, q: 12, v: 0.018, wander: 0.5 }, hum: { f: 90, q: 0.7, v: 0.022 }, birds: 0, day: ['icecrack', 'groan'], night: ['icecrack', 'groan'] },
  // The Keys and the Bright Coast: palms in the breeze, doves, cicadas; tree frogs all night
  isles: { hiss: { f: 3000, q: 0.6, v: 0.012, wander: 0.4 }, whine: { f: 4600, q: 6, v: 0.002, n: 3 }, birds: 0.8, day: ['doves', 'doves', 'cicadas'], night: ['treefrogs', 'treefrogs'] },
  // The Sunder: wind round the hanging stone, and the crystal under it ringing now and then
  rift: { whine: { f: 1300, q: 10, v: 0.012, wander: 0.4 }, birds: 0.5, day: ['crystal', 'raven'], night: ['crystal', 'crystal'] },
  // The Greywaste: almost nothing; a low drone, a far groan, no birds at all
  waste: { hum: { f: 55, q: 1, v: 0.04 }, whine: { f: 420, q: 22, v: 0.005 }, birds: 0, day: ['groan'], night: ['groan'] },
  // Verandah: short grass over the sea, choughs about the cliffs, bees in the thrift
  shore: { hiss: { f: 2800, q: 0.5, v: 0.01, wander: 0.3 }, birds: 0.7, day: ['choughs', 'choughs', 'kittiwakes', 'bees'], night: ['nightjar'] },
  // Serra (docs/CONTINENT3.md). The Shingle Coast: a cold wind off the water, the beach dragged back by every wave
  shingle: { hiss: { f: 1500, q: 0.6, v: 0.012, wander: 0.5 }, whine: { f: 950, q: 9, v: 0.008, wander: 0.4 }, birds: 0.3, day: ['pebbles', 'pebbles', 'oystercatcher', 'kittiwakes'], night: ['pebbles', 'curlew'] },
  // The Sallow Wood: leaves a long way up, boughs the size of ships easing, and the green, if you stand still
  sallow: { hiss: { f: 2000, q: 0.6, v: 0.028, wander: 0.5 }, whine: { f: 740, q: 18, v: 0.003, n: 1.8 }, birds: 0.8, day: ['warbler', 'warbler', 'bough', 'greenhum'], night: ['greenhum', 'greenhum', 'bough'] },
  // The Hill Country: olives and dry grass, hoopoes, flocks with bells on; one small owl saying one small thing all night
  hill: { hiss: { f: 3200, q: 0.5, v: 0.011, wander: 0.3 }, birds: 0.9, day: ['hoopoe', 'sheepbells', 'bees', 'swifts'], night: ['scops', 'scops'] },
  // The Shelves: wind along the gorges, stones let go by something you didn't see
  shelves: { whine: { f: 900, q: 9, v: 0.014, wander: 0.5 }, birds: 0.3, day: ['rockfall', 'sheepbells', 'swifts', 'kestrel'], night: ['rockfall', 'scops'] },
  // The Cane Coast: the cane rattling, parrots, insects thick as soup after dark
  cane: { hiss: { f: 3600, q: 0.6, v: 0.018, wander: 0.5 }, whine: { f: 4300, q: 6, v: 0.003, n: 3 }, birds: 0.7, day: ['parrots', 'parrots', 'cicadas', 'canerattle'], night: ['treefrogs', 'treefrogs', 'canerattle'] },
  // The Pitch: a lake of tar turning over in its sleep
  pitch: { hum: { f: 80, q: 1, v: 0.032 }, whine: { f: 4800, q: 6, v: 0.003, n: 2.5 }, birds: 0.3, day: ['tarblorp', 'tarblorp', 'parrots'], night: ['tarblorp', 'tarblorp', 'treefrogs'] },
  // The Burnt Reach: no birds; the ground breathing out, and the rock ticking as it cools
  burnt: { hum: { f: 60, q: 1.1, v: 0.036 }, hiss: { f: 1900, q: 0.5, v: 0.01, wander: 0.4 }, birds: 0, day: ['vent', 'vent', 'lavatick', 'groan'], night: ['vent', 'lavatick'] },
  // The Debatable Land: crows, and somebody else's drums
  war: { whine: { f: 1000, q: 9, v: 0.01, wander: 0.4 }, birds: 0.25, day: ['crows', 'crows', 'fardrum', 'farhorn', 'curlew'], night: ['fardrum', 'raven'] },
};

/**
 * A long stereo bed of noise, the two sides drawn apart so it sounds wide: pink (each octave down as
 * loud as the one above: a rustle, water) or brown (louder still as it goes down: surf, wind, a roar).
 */
function noiseBed(ctx: AudioContext, kind: 'pink' | 'brown', secs: number): AudioBuffer {
  const n = Math.floor(ctx.sampleRate * secs), buf = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'pink') {
        // Paul Kellet's filter
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
      } else {
        last = (last + 0.02 * w) / 1.02;
        d[i] = last * 3.5;
      }
    }
    // Crossfade the ends so the loop has no seam
    const fade = Math.floor(ctx.sampleRate * 0.25);
    for (let i = 0; i < fade; i++) { const k = i / fade; d[n - fade + i] = d[n - fade + i] * (1 - k) + d[i] * k; }
  }
  return buf;
}

/** A soft room's reverb tail: decaying noise, a little darker as it dies, wider than it is long. */
function roomTail(ctx: AudioContext, secs: number): AudioBuffer {
  const n = Math.floor(ctx.sampleRate * secs), buf = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    let lp = 0;
    for (let i = 0; i < n; i++) { const k = i / n; lp += (Math.random() * 2 - 1 - lp) * (0.6 - 0.45 * k); d[i] = lp * Math.pow(1 - k, 3.2) * 0.6; }
  }
  return buf;
}

export class AudioSystem {
  ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfx!: GainNode;
  private amb!: GainNode;
  private music!: GainNode;
  /**
   * The score's own audio context (owner 2026-11-04: "the music cuts out, stutters, sounds like it's lagging").
   * The orchestra is synthesised live, note by note; on the game's context it shared one small buffer with
   * every sound effect, and it was scheduled only two seconds ahead from the frame loop, so a long frame (a
   * chunk built, a town loaded, the tab out of sight) let it run dry or played the late notes in a clump.
   * Now it plays on a context of its own with playback-sized buffers, scheduled eight seconds ahead from a
   * timer of its own as well as the frame, and after a stall it picks up cleanly instead of bunching.
   */
  private mctx: AudioContext | null = null;
  private musicTimer = 0;
  private musicWant: MusicContext = { theme: 'title', combat: false };
  private noise!: AudioBuffer;
  /** Long stereo beds of softer noise for the ambience: pink (a rustle, rain, water) and brown (surf, wind). */
  private pink!: AudioBuffer;
  private brown!: AudioBuffer;
  /** The room the ambience sits in: a soft reverb, so nothing is bone dry. */
  private room!: GainNode;
  /** The sea: a low far roar under it all, and each wave on its own (swell, break, the wash going back). */
  private seaBus!: GainNode;
  private nextWave = 0;
  /** The wind: its filter and level wander gust by gust. */
  private windFilter!: BiquadFilterNode;
  private nextGust = 0;
  private windGain!: GainNode;
  private riverGain!: GainNode;
  private rainGain!: GainNode;
  /** The rain heard through a roof or under the water: the hiss taken off it (owner 2026-11-12). */
  private rainMuffle!: BiquadFilterNode;
  private fireGain!: GainNode;
  private seaGain!: GainNode;
  /** The sea's body: a fuller layer over the far roar that swells up with each wave and settles after it. */
  private seaBody!: GainNode;
  /** How much the last wave is still lifting the body (1 on the break, easing back to 0). */
  private surge = 0;
  /** Waves come in sets: how many are left in this one, how big the next is, and the lull after. */
  private setLeft = 0;
  private setSize = 0.8;
  private fallsGain!: GainNode;
  private crowdGain!: GainNode;
  /** A short echo for caves and distant calls. */
  private echo!: GainNode;
  /** Everything but the music goes through here on its way out: dulled right down with your head under the water. */
  private world!: BiquadFilterNode;
  /** Where the sound being made now goes: a place in the world (playAt), or the plain effects bus. */
  private dest: AudioNode | null = null;
  private get out(): AudioNode { return this.dest ?? this.sfx; }
  private placed = 0;
  /** Your ears: where they are, and which way you look (the camera's bearing). */
  private ears = { x: 0, y: 0, z: 0, yaw: 0 };
  /** What the effects ring in: a small room, a cavern, the open air's far slap. Which, and how much, is set in ambience(). */
  private spaces!: { room: GainNode; cave: GainNode; open: GainNode };
  /** The held layers that lie somewhere (a river to your left): each through a panner of its own. */
  private pans = new Map<string, StereoPannerNode>();
  /** How far the score has stepped back just now, 0 to 1: for speech, and for a noisy moment. */
  private hush = 0;
  private hushSet = 0;
  private busy = 0;
  private talkUntil = 0;
  /** A spell being gathered: a held tone rising with it. */
  private gather: { gain: GainNode; tones: OscillatorNode[]; filter: BiquadFilterNode; hiss: GainNode } | null = null;
  private gatherAt = 0;
  private waterBed!: GainNode;
  /** A storm at sea: the gale in the rigging, the big seas breaking, and a waterspout's roar. */
  private galeBed!: GainNode;
  private seasBed!: GainNode;
  private spoutBed!: GainNode;
  private spoutHiss!: GainNode;
  private nextTown = 20;
  private readonly parts: Parts = {
    tone: (...a) => this.tone(...a), burst: (f, q, d, p, ty, w, s) => this.burst(f, q, d, p, ty, w, s),
    cry: (...a) => this.cry(...a), whoosh: (...a) => this.whoosh(...a), impact: (...a) => this.impact(...a),
    rec: (n, v, r) => this.playRec(n as Sfx, v, r),
  };
  /** The same, and a note that swells, for what places sound like (systems/placeVoices.ts). */
  private readonly placeParts: PlaceParts = { ...this.parts, swell: (f, ty, d, p, w, s) => this.swellTone(f, ty, d, p, w, s, this.dest ?? this.amb) };
  private nextBird = 0;
  private nextCall = 0;
  private nextDrip = 0;
  private nextCrowd = 0;
  private swell = 0;
  /** The land's bed (BEDS): three held layers retuned when the land changes, and its own calls. */
  private bedHiss!: BiquadFilterNode;
  private bedWhine!: BiquadFilterNode;
  private bedHum!: BiquadFilterNode;
  private bedHissGain!: GainNode;
  private bedWhineGain!: GainNode;
  private bedHumGain!: GainNode;
  private bedNow: Bed | '' = '';
  private nextBed = 4;
  private gust = 0.5;
  score: Score | null = null;
  /** Instruments people play (the game's performers: game/Bard.ts), on the sound-effects volume. */
  instruments: Instruments | null = null;
  private perf!: GainNode;
  private ducked = 0;
  private stepFlip = false;
  volumes = { master: 0.8, sfx: 0.9, ambience: 0.7, music: 0.45 };
  /** The main menu's own song (owner 2026-11-27: public/audio/menu-song.m4a), looped on the title screen in place of the score's title theme. */
  private menuSong: HTMLAudioElement | null = null;
  /** How far up the menu song is (0 to 1): it fades in on the title screen and out when you go into the world. */
  private menuLevel = 0;
  private menuAt = 0;

  /** Recorded sound: the index of what exists, decoded buffers by file, the ambience loops, the last greeting. */
  private recIndex: SoundIndex | null = null;
  private recBufs = new Map<string, AudioBuffer | 'loading' | 'failed'>();
  private recLoops = new Map<AmbLayer, { gain: GainNode; src: AudioBufferSourceNode }>();
  private recVoice: AudioBufferSourceNode | null = null;
  private lastBark = '';
  /** A designed take's lines, found at its pauses: [start, length] in seconds, by file. */
  private phrases = new Map<string, [number, number][]>();

  private loadRecordings(): void {
    fetch(`${import.meta.env.BASE_URL}audio/el/index.json`).then((r) => (r.ok ? r.json() : null)).then((idx: SoundIndex | null) => {
      if (!idx) return;
      this.recIndex = idx;
      // Effects are small: fetch them now, so the first swing is already recorded. A person's voice loads as you come
      // near them (warmVoice), and loops when first wanted.
      for (const files of Object.values(idx.sfx)) for (const f of files) this.recBuf(f);
    }).catch(() => { /* no recordings: the live sounds play */ });
  }

  /** How to play each recording: how much louder, and how far in its sound begins. */
  private levels = new Map<string, { gain: number; from: number }>();
  private levelOf(file: string, buf: AudioBuffer): { gain: number; from: number } {
    const had = this.levels.get(file);
    if (had) return had;
    const d = buf.getChannelData(0), win = Math.max(1, Math.floor(buf.sampleRate * 0.05));
    let best = 0, peak = 0;
    for (let i = 0; i < d.length; i += win) { let e = 0; const n = Math.min(d.length, i + win); for (let j = i; j < n; j++) { e += d[j] * d[j]; peak = Math.max(peak, Math.abs(d[j])); } best = Math.max(best, Math.sqrt(e / win)); }
    let i = 0; while (i < d.length && Math.abs(d[i]) < peak * 0.05) i++;
    // (never so far up that its loudest instant would clip)
    const l = { gain: best > 1e-4 ? Math.min(REC_LEVEL / best, 1.5 / Math.max(peak, 0.01), 12) : 1, from: Math.max(0, i / buf.sampleRate - 0.006) };
    this.levels.set(file, l);
    return l;
  }

  private recBuf(file: string): AudioBuffer | null {
    const b = this.recBufs.get(file);
    if (b instanceof AudioBuffer) return b;
    if (!b && this.ctx) {
      this.recBufs.set(file, 'loading');
      fetch(`${import.meta.env.BASE_URL}${file}`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })
        .then((a) => this.ctx!.decodeAudioData(a)).then((buf) => this.recBufs.set(file, buf)).catch(() => this.recBufs.set(file, 'failed'));
    }
    return null;
  }

  /** Play this effect's recording, a take at random, a shade off pitch each time; false if there isn't one ready. */
  private playRec(name: Sfx, v: number, rate = 1): boolean {
    const files = this.recIndex?.sfx[name];
    if (!files?.length) return false;
    const file = files[Math.floor(Math.random() * files.length)], buf = this.recBuf(file);
    if (!buf) return false;
    const lv = this.levelOf(file, buf), ctx = this.ctx!, src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf;
    src.playbackRate.value = rate * (0.95 + Math.random() * 0.1);
    g.gain.value = v * REC_GAIN * lv.gain * (REC_TRIM[name] ?? 1);
    src.connect(g).connect(this.out);
    src.start(0, lv.from);
    return true;
  }

  /** The recorded loops under the live ambience; returns whether the land's own bed is playing (the live bed goes quieter under it). */
  private recAmbience(t: number, opts: Soundscape, rain: number, coast: number): boolean {
    if (!this.recIndex) return false;
    const out = !opts.underground, inside = opts.indoors ? 0.35 : 1, deep = (opts.underwater ?? 0) > 0 ? 0.25 : 1;
    const bed = opts.bed ?? 'vale';
    const want = (layer: AmbLayer): number => {
      if (layer === bed) return out ? BED_LEVEL * (1 - opts.night * 0.6) * inside * (opts.inTown ? 0.6 : 1) * (1 - rain * 0.5) : 0;
      const k = AMB_LEVEL[layer] ?? 0;
      switch (layer) {
        case 'night': return out ? k * opts.night * inside * (1 - rain * 0.7) * (opts.inTown ? 0.5 : 1) : 0;
        case 'rain': return k * rain * inside;
        case 'sea': return out ? k * coast * inside * (opts.inTown ? 0.6 : 1) : 0;
        case 'river': return k * opts.river;
        case 'fire': return k * opts.fire;
        case 'crowd': return k * (opts.crowd ?? 0) * (opts.indoors ? 0.5 : 1);
        case 'cave': return opts.underground ? k : 0;
        default: return 0;
      }
    };
    let bedOn = false;
    for (const [layer, file] of Object.entries(this.recIndex.amb) as [AmbLayer, string][]) {
      const w = want(layer) * deep;
      let l = this.recLoops.get(layer);
      if (!l && w > 0.004) {
        const buf = this.recBuf(file);
        if (buf) {
          const ctx = this.ctx!, src = ctx.createBufferSource(), gain = ctx.createGain();
          src.buffer = buf; src.loop = true; gain.gain.value = 0;
          src.connect(gain).connect(layer === 'river' || layer === 'fire' || layer === 'sea' ? this.pan(layer) : this.amb);
          src.start(t, Math.random() * buf.duration);
          this.recLoops.set(layer, (l = { gain, src }));
        }
      }
      if (l) l.gain.gain.setTargetAtTime(w, t, 1.6);
      if (l && layer === bed && w > 0.004) bedOn = true;
    }
    return bedOn;
  }

  /** How much of a live ambience layer to keep: less where its recording is playing. */
  private live(layer: AmbLayer): number { return this.recLoops.has(layer) ? 0.4 : 1; }

  /** Someone is near enough to talk to: fetch their voice now, so it's ready when you do. */
  warmVoice(name: string, id?: string): void {
    for (const f of this.voiceFiles(name, id)) this.recBuf(f);
  }
  /** A person's recordings: by their own id first (two people can share a name), then by name. */
  private voiceFiles(name: string, id?: string): string[] {
    return (id ? this.recIndex?.byId?.[id] : undefined) ?? this.recIndex?.voice[name] ?? [];
  }

  /** A line of conversation, if it's been recorded (docs/VOICE_LINES.md): it takes over from the greeting, or the line
   *  before it. False if it hasn't been, or isn't loaded yet. */
  speakLine(text: string): boolean {
    const file = this.recIndex?.lines?.[lineHash(text)];
    if (!this.ctx || !file) return false;
    const buf = this.recBuf(file);
    if (!buf) return false;
    try { this.recVoice?.stop(); } catch { /* already done */ }
    const src = this.ctx.createBufferSource(), g = this.ctx.createGain();
    src.buffer = buf; g.gain.value = 0.9;
    src.connect(g).connect(this.sfx);
    src.start();
    this.talking(buf.duration);
    this.recVoice = src;
    return true;
  }
  /** Fetch the recordings of a conversation's lines ahead of time, as they come up. */
  warmLine(text: string): void { const f = this.recIndex?.lines?.[lineHash(text)]; if (f) this.recBuf(f); }

  /** A character's recorded greeting (data/soundBank.ts VOICE_CAST), never the same one twice running; false if they have none ready. */
  bark(name: string, id?: string): boolean {
    const files = this.voiceFiles(name, id);
    if (!this.ctx || !files?.length) return false;
    // every line they have: a file each, or the lines of one designed take
    const lines: { file: string; at: number; len: number; id: string }[] = [];
    for (const file of files) {
      const buf = this.recBuf(file);
      if (!buf) continue;
      const n = this.recIndex?.split?.[file] ?? 1;
      if (n <= 1) { lines.push({ file, at: 0, len: buf.duration, id: file }); continue; }
      const cuts = this.phrases.get(file) ?? this.cutPhrases(file, buf, n);
      cuts.forEach(([at, len], i) => lines.push({ file, at, len, id: file + '#' + i }));
    }
    if (!lines.length) { this.warmVoice(name, id); return false; }
    const pick = lines.length > 1 ? lines.filter((l) => l.id !== this.lastBark) : lines;
    const line = pick[Math.floor(Math.random() * pick.length)];
    try { this.recVoice?.stop(); } catch { /* already done */ }
    const src = this.ctx.createBufferSource(), g = this.ctx.createGain();
    src.buffer = this.recBuf(line.file);
    g.gain.value = 0.9;
    src.connect(g).connect(this.sfx);
    src.start(0, line.at, line.len);
    this.talking(line.len);
    this.recVoice = src;
    this.lastBark = line.id;
    return true;
  }

  /**
   * A designed take holds several lines with a long pause between each: find the n-1 longest quiet stretches and cut
   * there, each line trimmed of the quiet around it.
   */
  private cutPhrases(file: string, buf: AudioBuffer, n: number): [number, number][] {
    const data = buf.getChannelData(0), rate = buf.sampleRate, win = Math.round(rate * 0.02);
    const frames = Math.floor(data.length / win);
    const loud: boolean[] = [];
    let peak = 0;
    const rms: number[] = [];
    for (let i = 0; i < frames; i++) { let e = 0; for (let j = i * win; j < (i + 1) * win; j++) e += data[j] * data[j]; const r = Math.sqrt(e / win); rms.push(r); peak = Math.max(peak, r); }
    for (const r of rms) loud.push(r > peak * 0.06);
    const first = loud.indexOf(true), last = loud.lastIndexOf(true);
    if (first < 0) { const all: [number, number][] = [[0, buf.duration]]; this.phrases.set(file, all); return all; }
    // the quiet stretches between the first sound and the last
    const gaps: [number, number][] = [];
    for (let i = first; i <= last; i++) if (!loud[i]) { let j = i; while (j <= last && !loud[j]) j++; gaps.push([i, j - i]); i = j; }
    const seams = gaps.sort((x, y) => y[1] - x[1]).slice(0, n - 1).filter((g) => g[1] * 0.02 > 0.35).sort((x, y) => x[0] - y[0]);
    const out: [number, number][] = [];
    let start = first;
    for (const [at, len] of [...seams, [last + 1, 0] as [number, number]]) {
      const a = Math.max(0, start - 3) * 0.02, z = Math.min(frames, at + 4) * 0.02;
      if (z - a > 0.3) out.push([a, z - a]);
      start = at + len;
    }
    this.phrases.set(file, out);
    return out;
  }

  unlock(): void {
    if (this.ctx) { void this.ctx.resume(); void this.mctx?.resume(); return; }
    const ctx = new AudioContext();
    this.ctx = ctx;
    this.loadRecordings();
    this.master = ctx.createGain();
    this.master.connect(ctx.destination);
    const comp = ctx.createDynamicsCompressor();
    // (a light hand: the old setting squeezed everything to one loudness and pulled the world down with every blow.
    // Now loud things are loud, near things nearer, and a hard stop at the very top keeps a big fight from crackling)
    comp.threshold.value = -13; comp.knee.value = 14; comp.ratio.value = 2.6; comp.attack.value = 0.006; comp.release.value = 0.16;
    const stop = ctx.createDynamicsCompressor();
    stop.threshold.value = -2.5; stop.knee.value = 1.5; stop.ratio.value = 20; stop.attack.value = 0.001; stop.release.value = 0.09;
    comp.connect(stop).connect(this.master);
    this.world = ctx.createBiquadFilter(); this.world.type = 'lowpass'; this.world.frequency.value = 20000; this.world.Q.value = 0.3;
    this.world.connect(comp);
    this.sfx = ctx.createGain(); this.sfx.connect(this.world);
    this.amb = ctx.createGain();
    // (the score on its own context: see mctx)
    let mctx: AudioContext;
    try { mctx = new AudioContext({ latencyHint: 'playback' }); } catch { mctx = new AudioContext(); }
    this.mctx = mctx;
    this.music = mctx.createGain();
    // (the score gives up the band where speech, steps and steel live, and a little of its top: it sits behind them)
    const make = mctx.createBiquadFilter(); make.type = 'peaking'; make.frequency.value = 2600; make.Q.value = 0.55; make.gain.value = -5.5;
    const far = mctx.createBiquadFilter(); far.type = 'highshelf'; far.frequency.value = 6500; far.gain.value = -4;
    this.music.connect(make).connect(far).connect(mctx.destination);
    this.score = new Score(mctx, this.music);
    this.musicTimer = window.setInterval(() => this.feedScore(), 250);
    this.perf = ctx.createGain(); this.perf.connect(comp);
    this.instruments = new Instruments(ctx, this.perf);
    this.applyVolumes();
    const len = ctx.sampleRate * 2;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.pink = noiseBed(ctx, 'pink', 9);
    this.brown = noiseBed(ctx, 'brown', 11);
    // The room: a short soft tail made of decaying noise, the ambience sent through it as well as straight
    this.room = ctx.createGain();
    const verb = ctx.createConvolver();
    verb.buffer = roomTail(ctx, 2.6);
    const wet = ctx.createGain(); wet.gain.value = 0.32;
    this.room.connect(verb).connect(wet).connect(this.amb);
    // The effects get a little of the room as well, so a blow lands somewhere
    // (by where you are: a small room's tight ring, a cavern's long one, a far slap off the land in the open)
    const space = (tail: AudioBuffer | null, level: number): GainNode => {
      const send = ctx.createGain(); send.gain.value = 0; this.sfx.connect(send);
      const back = ctx.createGain(); back.gain.value = level; back.connect(this.world);
      if (tail) { const c = ctx.createConvolver(); c.buffer = tail; send.connect(c).connect(back); return send; }
      const dl = ctx.createDelay(1), dull2 = ctx.createBiquadFilter(), again = ctx.createGain();
      dl.delayTime.value = 0.31; dull2.type = 'lowpass'; dull2.frequency.value = 1300; again.gain.value = 0.26;
      send.connect(dl).connect(dull2).connect(back); dull2.connect(again).connect(dl);
      return send;
    };
    this.spaces = { room: space(roomTail(ctx, 0.7), 0.9), cave: space(roomTail(ctx, 4.2), 0.55), open: space(null, 1) };
    // ...and the ambience softened up top, where synthetic noise turns to hiss
    const soft = ctx.createBiquadFilter(); soft.type = 'highshelf'; soft.frequency.value = 5200; soft.gain.value = -9;
    this.amb.connect(soft).connect(this.world);
    // The wind: brown noise through a filter the gusts move
    this.windFilter = ctx.createBiquadFilter(); this.windFilter.type = 'lowpass'; this.windFilter.frequency.value = 320; this.windFilter.Q.value = 0.7;
    this.windGain = this.loopBed(this.brown, this.windFilter, 0.6);
    this.riverGain = this.loopNoise(900, 0.8, 'bandpass', this.pink, 'river');
    // Under the water: a dull slow weight all round you
    this.waterBed = this.loopNoise(190, 0.7, 'lowpass', this.brown);
    this.galeBed = this.loopNoise(620, 3.2, 'bandpass', this.pink);
    this.seasBed = this.loopNoise(260, 0.6, 'lowpass', this.brown);
    this.spoutBed = this.loopNoise(130, 0.9, 'lowpass', this.brown);
    this.spoutHiss = this.loopNoise(1500, 0.6, 'bandpass', this.pink);
    {
      // (the rain through a high-pass, then a low-pass left wide open in the open air and closed down indoors and under water)
      const hp = this.ctx!.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3200; hp.Q.value = 0.5;
      this.rainMuffle = this.ctx!.createBiquadFilter(); this.rainMuffle.type = 'lowpass'; this.rainMuffle.frequency.value = 18000; this.rainMuffle.Q.value = 0.4;
      this.rainGain = this.loopBed(this.pink, hp, 0.15, this.rainMuffle);
    }
    this.fireGain = this.loopNoise(2400, 0.3, 'highpass', this.pink, 'fire');
    // The sea's far roar, low and slow; the waves themselves are played one by one (wave())
    this.seaGain = this.loopNoise(160, 0.5, 'lowpass', this.brown);
    this.seaBody = this.loopNoise(460, 0.45, 'lowpass', this.brown, 'sea');
    // Everything the waves make goes through one gentle lowpass first: real surf is a roar and a shush,
    // and the fizz above four thousand or so is what makes synthetic sea sound like a badly tuned set
    this.seaBus = ctx.createGain(); this.seaBus.gain.value = 0;
    const seaTone = ctx.createBiquadFilter(); seaTone.type = 'lowpass'; seaTone.frequency.value = 3400; seaTone.Q.value = 0.5;
    this.seaBus.connect(seaTone); seaTone.connect(this.amb); seaTone.connect(this.room);
    this.fallsGain = this.loopNoise(260, 0.6, 'lowpass', this.brown, 'falls');
    this.crowdGain = this.loopNoise(520, 0.9, 'bandpass', this.pink);
    // The land's own layers, tuned in ambience() when the land changes
    const bf = (type: BiquadFilterType) => { const f = ctx.createBiquadFilter(); f.type = type; return f; };
    this.bedHiss = bf('bandpass'); this.bedHissGain = this.loopBed(this.pink, this.bedHiss, 0.2);
    this.bedWhine = bf('bandpass'); this.bedWhineGain = this.loopBed(this.pink, this.bedWhine, 0.35);
    this.bedHum = bf('lowpass'); this.bedHumGain = this.loopBed(this.brown, this.bedHum, 0.1);
    // The echo: a delay feeding back through a dulling filter
    this.echo = ctx.createGain();
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.23;
    const fb = ctx.createGain();
    fb.gain.value = 0.38;
    const dull = ctx.createBiquadFilter();
    dull.type = 'lowpass';
    dull.frequency.value = 2400;
    this.echo.connect(delay);
    delay.connect(dull).connect(fb).connect(delay);
    dull.connect(this.amb);
    this.echo.connect(this.amb);
  }

  applyVolumes(): void {
    if (!this.ctx) return;
    this.master.gain.value = this.volumes.master;
    this.sfx.gain.value = this.volumes.sfx;
    this.amb.gain.value = this.volumes.ambience * WORLD_FORWARD;
    // (the music's context has no master of its own: the master volume is folded in here)
    this.music.gain.value = this.musicLevel() * (1 - this.menuLevel);
    if (this.menuSong) this.menuSong.volume = Math.min(1, this.volumes.master * this.volumes.music * 1.8 * this.menuLevel);
    this.perf.gain.value = this.volumes.sfx;
  }

  /** How loud the score plays now: its slider, set back behind the world, further back for speech, noise and live music. */
  private musicLevel(): number {
    return this.volumes.master * this.volumes.music * MUSIC_BACK * (1 - this.ducked * 0.85) * (1 - this.hush);
  }
  /** Someone is speaking for this many seconds: the score steps back for them. */
  private talking(secs: number): void { if (this.ctx) this.talkUntil = Math.max(this.talkUntil, this.ctx.currentTime + secs + 0.3); }

  /** Lower the score under live music nearby (0 leaves it, 1 nearly silences it). */
  duck(amount: number): void {
    if (!this.ctx || Math.abs(amount - this.ducked) < 0.02) return;
    this.ducked += Math.sign(amount - this.ducked) * Math.min(Math.abs(amount - this.ducked), 0.05);
    if (this.mctx) this.music.gain.setTargetAtTime(this.musicLevel() * (1 - this.menuLevel), this.mctx.currentTime, 0.3);
  }

  private loopNoise(freq: number, q: number, type: BiquadFilterType, bed: AudioBuffer = this.noise, lies?: string): GainNode {
    const f = this.ctx!.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    return this.loopBed(bed, f, 0.15, undefined, lies);
  }

  /** The panner a held layer that lies somewhere goes through (made the first time it's asked for). */
  private pan(lies: string): StereoPannerNode {
    let p = this.pans.get(lies);
    if (!p) { p = this.ctx!.createStereoPanner(); p.connect(this.amb); this.pans.set(lies, p); }
    return p;
  }
  /** Left or right of where you're looking, -1 to 1, for something on this bearing. */
  private side(bearing: number): number { return -Math.sin(bearing - this.ears.yaw); }

  /** Where you're listening from, and the bearing you're looking on (Math.atan2(dx, dz)). Every frame. */
  hear(x: number, y: number, z: number, yaw: number): void { const e = this.ears; e.x = x; e.y = y; e.z = z; e.yaw = yaw; }

  /** A noise bed looping through a filter into a level, sent to the room as well (send: how much). */
  private loopBed(bed: AudioBuffer, f: BiquadFilterNode, send: number, f2?: BiquadFilterNode, lies?: string): GainNode {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = bed;
    src.loop = true;
    // (each layer starts somewhere different in the bed, so no two sound alike)
    const g = ctx.createGain();
    g.gain.value = 0;
    if (f2) src.connect(f).connect(f2).connect(g).connect(this.amb);
    else src.connect(f).connect(g).connect(lies ? this.pan(lies) : this.amb);
    const sg = ctx.createGain(); sg.gain.value = send; g.connect(sg).connect(this.room);
    src.start(0, Math.random() * bed.duration);
    return g;
  }

  /**
   * One wave on the shore: the swell lifting (low and rising), the break (a bright rush, a beat, a few
   * slaps of spray), and the wash running back down the beach, a long fizzing hiss of foam and shingle.
   * Each one different, each set somewhere a little left or right.
   */
  private wave(size: number): void {
    const ctx = this.ctx!, t = ctx.currentTime + 0.05;
    const pan = ctx.createStereoPanner(); pan.pan.value = (Math.random() - 0.5) * 1.2; pan.connect(this.seaBus);
    const play = (bed: AudioBuffer, type: BiquadFilterType, f0: number, f1: number, q: number, at: number, rise: number, hold: number, fall: number, peak: number) => {
      const src = ctx.createBufferSource(); src.buffer = bed;
      const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q;
      f.frequency.setValueAtTime(f0, t + at); f.frequency.exponentialRampToValueAtTime(f1, t + at + rise + hold);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t + at);
      g.gain.exponentialRampToValueAtTime(peak, t + at + rise); g.gain.setValueAtTime(peak, t + at + rise + hold);
      g.gain.exponentialRampToValueAtTime(0.0001, t + at + rise + hold + fall);
      src.connect(f).connect(g).connect(pan);
      src.start(t + at, Math.random() * (bed.duration - 8)); src.stop(t + at + rise + hold + fall + 0.1);
    };
    const k = 0.75 + Math.random() * 0.5, at = 2.4 * k;
    // the swell coming in: a low lift you feel as much as hear
    play(this.brown, 'lowpass', 90, 280 * k, 0.5, 0, 2.6 * k, 0.3, 1.0, 0.26 * size);
    // the break: a rolling thump, and over it a whoosh that opens up and closes down again
    play(this.brown, 'lowpass', 200, 820 * k, 0.6, at, 0.16, 0.4, 1.9, 0.38 * size);
    play(this.pink, 'lowpass', 420, 2000 * k, 0.35, at + 0.04, 0.3, 0.35, 1.7, 0.17 * size);
    play(this.pink, 'lowpass', 1800 * k, 520, 0.3, at + 0.7, 0.4, 0.3, 1.4, 0.07 * size); // (and closing)
    // the wash running back: foam, a soft shush, low and falling, not a hiss
    play(this.pink, 'bandpass', 1300, 520, 0.3, at + 0.6, 0.8, 0.9, 3.4 * k, 0.075 * size);
    // shingle dragged back down with it: a crackle of little stones, thick at first and thinning out
    const n = Math.round(16 + Math.random() * 14 * size);
    for (let i = 0; i < n; i++) {
      const p = i / n, when = at + 1.0 + Math.pow(p, 0.7) * 3.2 * k;
      this.burst(2200 + Math.random() * 2400, 5, 0.012 + Math.random() * 0.01, 0.016 * size * (1 - p) * (0.4 + Math.random() * 0.6), 'bandpass', when, undefined, pan);
    }
    // a slap or two of spray where it breaks
    for (let i = 0; i < 2; i++) this.burst(900 + Math.random() * 700, 1.1, 0.07, 0.04 * size * Math.random(), 'bandpass', at + 0.05 + i * 0.13, 400, pan);
    // and the body of the sea surges up with it
    this.surge = Math.max(this.surge, size);
  }

  private env(g: GainNode, t: number, a: number, peak: number, dec: number): void {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
  }

  private tone(freq: number, type: OscillatorType, dur: number, peak: number, when = 0, slideTo?: number, out?: AudioNode): void {
    const ctx = this.ctx!;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    const g = ctx.createGain();
    this.env(g, t, 0.005, peak, dur);
    o.connect(g).connect(out ?? this.out);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private burst(freq: number, q: number, dur: number, peak: number, type: BiquadFilterType = 'bandpass', when = 0, sweepTo?: number, out?: AudioNode): void {
    const ctx = this.ctx!;
    const t = ctx.currentTime + when;
    const s = ctx.createBufferSource();
    s.buffer = this.pink ?? this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    f.Q.value = q;
    const g = ctx.createGain();
    this.env(g, t, 0.004, peak, dur);
    s.connect(f).connect(g).connect(out ?? this.out);
    s.start(t, Math.random() * ((this.pink?.duration ?? 2) - dur - 0.2));
    s.stop(t + dur + 0.05);
  }

  /** A blade or a fist through the air: a rush rising and falling in pitch, a little to one side. */
  private whoosh(v: number, len = 0.22, high = 2600): void {
    const ctx = this.ctx!, t = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = this.pink;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.6;
    f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(high, t + len * 0.55); f.frequency.exponentialRampToValueAtTime(700, t + len);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32 * v, t + len * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    const pan = ctx.createStereoPanner(); pan.pan.setValueAtTime(-0.3, t); pan.pan.linearRampToValueAtTime(0.3, t + len);
    src.connect(f).connect(g).connect(pan).connect(this.out);
    src.start(t, Math.random() * 6); src.stop(t + len + 0.05);
  }

  /** A blow landing: the low thump of it, the crunch, the slap on top; heavier ones longer and lower. */
  private impact(v: number, weight: number): void {
    const r = 0.9 + Math.random() * 0.2;
    this.tone(135 * r / weight, 'sine', 0.13 * weight, 0.5 * v, 0, 48 / weight);
    this.burst(1100 * r / Math.sqrt(weight), 1.1, 0.08 * weight, 0.42 * v, 'bandpass', 0, 420);
    this.burst(2800 * r, 1.2, 0.025, 0.14 * v, 'highpass');
    if (weight > 1.2) for (let i = 0; i < 3; i++) this.burst(1600 + Math.random() * 1200, 3, 0.03, 0.06 * v, 'bandpass', 0.06 + i * 0.05);
  }

  /**
   * A voiced cry: a buzzing source shaped by two formants (the mouth), its pitch bending from f0 to
   * f1, with breath mixed in (rough) and a tremble (wob, in Hz) for snarls and whinnies.
   */
  private cry(f0: number, f1: number, dur: number, peak: number, formants: [number, number], when = 0, rough = 0, wob = 0, out?: AudioNode): void {
    const ctx = this.ctx!, t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    if (wob) {
      const lfo = ctx.createOscillator(), depth = ctx.createGain();
      lfo.frequency.value = wob;
      depth.gain.value = f0 * 0.06;
      lfo.connect(depth).connect(o.frequency);
      lfo.start(t); lfo.stop(t + dur + 0.05);
    }
    const g = ctx.createGain();
    this.env(g, t, Math.min(0.04, dur * 0.25), peak, dur);
    formants.forEach((f, i) => {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = f;
      bp.Q.value = 3 + i * 3;
      o.connect(bp).connect(g);
    });
    g.connect(out ?? this.out);
    o.start(t);
    o.stop(t + dur + 0.05);
    if (rough) this.burst(formants[0], 1.5, dur, peak * rough * 2, 'bandpass', when, undefined, out);
  }

  /** A tone that swells in rather than striking: a sung or bowed note, a glow. */
  private glowTone(freq: number, type: OscillatorType, attack: number, hold: number, release: number, peak: number, when = 0, out?: AudioNode): void {
    const ctx = this.ctx!, t = ctx.currentTime + when;
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + attack); g.gain.setValueAtTime(peak, t + attack + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release);
    o.connect(g).connect(out ?? this.out); o.start(t); o.stop(t + attack + hold + release + 0.05);
  }

  /**
   * A skill going off, by its school (data/skillSchools.ts): every calling's skills used to share a swing,
   * a heavy hit, a bell and a growl. Each school is a few layers: the body of it (a roar, a chime, a clang),
   * an edge (a whoosh, a crack, a hiss), and something low under it so it lands.
   */
  skillCast(school: string, vol = 1): void {
    if (!this.ctx) return;
    const v = vol * (({ storm: 1.8, necro: 1.9, arcane: 1.8, frost: 1.4, earth: 0.75, poison: 1.8 } as Record<string, number>)[school] ?? 1), r = Math.random;
    switch (school) {
      case 'shield':
        this.tone(95, 'sine', 0.22, 0.32 * v, 0, 58);                                          // the thump of the boss
        this.tone(410 + r() * 40, 'triangle', 0.35, 0.12 * v, 0.005, 360);                     // the iron ringing
        this.tone(1240 + r() * 80, 'sine', 0.5, 0.05 * v, 0.005);
        this.burst(2600, 2, 0.07, 0.14 * v, 'bandpass', 0);
        break;
      case 'warcry':
        this.burst(420, 1.4, 0.55, 0.22 * v, 'bandpass', 0, 260);                              // a shout, chest-deep
        this.tone(140, 'sawtooth', 0.5, 0.06 * v, 0.02, 110);
        this.tone(70, 'sine', 0.4, 0.2 * v, 0.05, 50);
        break;
      case 'blade':
        this.burst(1600, 1.2, 0.18, 0.2 * v, 'bandpass', 0, 4200);                              // the cut through the air
        this.tone(2700 + r() * 300, 'sine', 0.35, 0.05 * v, 0.08);                               // steel singing
        this.tone(3900 + r() * 300, 'sine', 0.25, 0.025 * v, 0.08);
        break;
      case 'fire':
        this.burst(380, 0.8, 0.5, 0.3 * v, 'lowpass', 0, 1700);                                 // the roar going up
        this.tone(68, 'sine', 0.5, 0.2 * v, 0.02, 44);
        for (let i = 0; i < 7; i++) this.burst(2800 + r() * 2400, 3, 0.03, 0.05 * v * r(), 'bandpass', 0.08 + r() * 0.4); // crackle
        break;
      case 'frost':
        for (const [f, d] of [[1760, 0], [2349, 0.05], [3136, 0.1]] as const) this.tone(f * (0.98 + r() * 0.04), 'sine', 0.7, 0.06 * v, d); // ice ringing
        this.burst(6000, 0.7, 0.35, 0.08 * v, 'highpass', 0, 9000);                              // the frost's breath
        this.burst(3200, 6, 0.04, 0.12 * v, 'bandpass', 0.02);                                  // a crack
        break;
      case 'storm':
        this.tone(900, 'sawtooth', 0.14, 0.12 * v, 0, 120);                                     // the arc
        this.burst(3200, 1.5, 0.09, 0.22 * v, 'bandpass', 0);                                   // the snap
        this.burst(160, 0.7, 0.6, 0.18 * v, 'lowpass', 0.05, 70);                               // thunder behind it
        break;
      case 'bow':
        this.tone(230, 'triangle', 0.22, 0.14 * v, 0, 175);                                     // the string let go
        this.tone(690, 'sine', 0.12, 0.05 * v, 0);
        this.burst(2600, 1.1, 0.3, 0.1 * v, 'highpass', 0.03, 5200);                            // the arrow away
        break;
      case 'shadow':
        this.burst(700, 1.1, 0.45, 0.2 * v, 'bandpass', 0, 180);                                // a dark rush, falling
        this.tone(110, 'sine', 0.45, 0.14 * v, 0.02, 64);
        this.burst(5200, 2, 0.12, 0.04 * v, 'bandpass', 0.18);                                  // a hiss at the end
        break;
      case 'poison':
        for (let i = 0; i < 6; i++) this.tone(260 + r() * 340, 'sine', 0.08, 0.06 * v, i * 0.05 + r() * 0.03, 520 + r() * 300); // bubbles
        this.burst(1800, 0.8, 0.4, 0.07 * v, 'lowpass', 0.02);
        break;
      case 'holy':
        for (const [f, d] of [[523.3, 0], [659.3, 0.04], [784, 0.08], [1046.5, 0.14]] as const) this.glowTone(f, 'sine', 0.12, 0.25, 0.9, 0.045 * v, d); // a chord of light
        this.glowTone(523.3, 'triangle', 0.2, 0.3, 0.8, 0.02 * v, 0);
        this.burst(7000, 0.7, 0.6, 0.035 * v, 'highpass', 0.05);                                 // shimmer
        break;
      case 'smite':
        for (const [f, d] of [[784, 0], [1175, 0.02]] as const) this.tone(f, 'sine', 0.6, 0.07 * v, d);
        this.tone(82, 'sine', 0.35, 0.3 * v, 0.03, 52);                                         // the blow lands
        this.burst(2400, 1.2, 0.1, 0.16 * v, 'bandpass', 0.03);
        break;
      case 'necro':
        this.glowTone(55, 'sawtooth', 0.15, 0.25, 0.6, 0.05 * v, 0);                            // the grave's drone
        for (let i = 0; i < 3; i++) this.burst(1100 + r() * 600, 8, 0.25, 0.05 * v, 'bandpass', 0.05 + i * 0.09); // whispers
        for (let i = 0; i < 3; i++) this.burst(3800, 5, 0.02, 0.07 * v, 'bandpass', 0.15 + i * 0.07);            // bone ticking
        break;
      case 'earth':
        this.tone(62, 'sine', 0.55, 0.42 * v, 0, 34);                                           // the stamp
        this.burst(220, 0.7, 0.7, 0.24 * v, 'lowpass', 0.02, 90);                               // the ground rumbling
        for (let i = 0; i < 5; i++) this.burst(1400 + r() * 1600, 3, 0.03, 0.05 * v * r(), 'bandpass', 0.1 + r() * 0.3); // grit
        break;
      case 'staff':
        this.burst(900, 1, 0.22, 0.16 * v, 'bandpass', 0, 1700);                               // wood through the air
        this.tone(310, 'triangle', 0.06, 0.14 * v, 0.12);                                        // the knock
        break;
      case 'arcane':
        this.tone(1200, 'sine', 0.18, 0.08 * v, 0, 2400);
        this.tone(2400, 'sine', 0.22, 0.06 * v, 0.16, 600);
        this.burst(6500, 0.8, 0.3, 0.05 * v, 'highpass', 0.05);
        break;
      case 'beast': this.play('growl', v); break;
      default: this.play('swing', v);
    }
  }

  /**
   * A spell or an arrow landing where it was sent: each school's own end to it (fire bursts, frost shatters, a storm
   * cracks), so a fight sounds like what's being thrown in it.
   */
  skillHit(school: string, x: number, y: number, z: number, vol = 1): void {
    this.place(x, y, z, vol * (({ frost: 2, storm: 1.7, poison: 3, earth: 0.75 } as Record<string, number>)[school] ?? 1), 1.6, (v) => {
      const r = Math.random;
      switch (school) {
        case 'fire': this.burst(900, 0.6, 0.42, 0.55 * v, 'lowpass', 0, 170); this.tone(76, 'sine', 0.22, 0.42 * v, 0, 38); for (let i = 0; i < 7; i++) this.burst(2400 + r() * 2600, 3, 0.02, 0.1 * v * r(), 'bandpass', 0.05 + r() * 0.35); break;
        case 'frost': this.burst(4200, 1.6, 0.05, 0.42 * v, 'bandpass'); for (let i = 0; i < 6; i++) this.tone(2100 + r() * 3200, 'sine', 0.16 + r() * 0.3, 0.045 * v, 0.01 + i * 0.022); this.burst(520, 0.8, 0.12, 0.26 * v, 'lowpass', 0, 170); break;
        case 'storm': this.burst(3300, 0.8, 0.07, 0.6 * v, 'bandpass'); this.tone(1300, 'sawtooth', 0.09, 0.12 * v, 0, 130); this.burst(260, 0.7, 0.55, 0.4 * v, 'lowpass', 0.03, 60); break;
        case 'holy': case 'smite': this.tone(1046, 'sine', 0.75, 0.1 * v); this.tone(1568, 'sine', 0.55, 0.06 * v, 0.02); this.tone(98, 'sine', 0.2, 0.34 * v, 0, 50); this.burst(5200, 0.8, 0.24, 0.07 * v, 'bandpass', 0.01, 2800); break;
        case 'necro': case 'shadow': this.burst(620, 1.1, 0.34, 0.42 * v, 'bandpass', 0, 130); this.tone(92, 'sine', 0.34, 0.3 * v, 0, 41); this.cry(210, 96, 0.34, 0.04 * v, [420, 900], 0.02, 0.8); break;
        case 'earth': this.tone(70, 'sine', 0.3, 0.6 * v, 0, 33); this.burst(420, 0.7, 0.26, 0.45 * v, 'lowpass', 0, 110); for (let i = 0; i < 6; i++) this.burst(1000 + r() * 1800, 3, 0.03, 0.1 * v, 'bandpass', 0.05 + r() * 0.25); break;
        case 'poison': this.burst(700, 1.6, 0.2, 0.36 * v, 'bandpass', 0, 240); for (let i = 0; i < 5; i++) { const f = 280 + r() * 300; this.tone(f, 'sine', 0.06, 0.07 * v, 0.03 + i * 0.05, f * 1.9); } break;
        case 'bow': this.play('arrowHit', v); break;
        default: this.tone(1500, 'sine', 0.2, 0.1 * v, 0, 520); this.burst(2800, 1, 0.09, 0.32 * v, 'bandpass', 0, 900); this.tone(120, 'sine', 0.14, 0.3 * v, 0, 56);
      }
    });
  }

  /** A spell being gathered, 0 (nothing) to 1 (about to go): a hum that climbs, and breath rushing in to it. Every frame. */
  gathering(k: number, school = 'arcane'): void {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    if (k <= 0) {
      const g = this.gather; if (!g) return;
      this.gather = null;
      g.gain.gain.setTargetAtTime(0, t, 0.05);
      setTimeout(() => { for (const o of g.tones) o.stop(); g.gain.disconnect(); }, 400);
      return;
    }
    if (!this.gather) {
      const base = ({ fire: 98, frost: 294, storm: 147, holy: 262, smite: 262, necro: 73, earth: 65, shadow: 82, poison: 110 } as Record<string, number>)[school] ?? 196;
      const gain = ctx.createGain(); gain.gain.value = 0; gain.connect(this.sfx);
      const tones = [1, 1.5, 2.01].map((m, i) => { const o = ctx.createOscillator(), lv = ctx.createGain(); o.type = i === 0 ? 'triangle' : 'sine'; o.frequency.value = base * m; lv.gain.value = [0.5, 0.28, 0.2][i]; o.connect(lv).connect(gain); o.start(); return o; });
      const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), hiss = ctx.createGain();
      src.buffer = this.pink; src.loop = true; filter.type = 'bandpass'; filter.Q.value = 1.4; filter.frequency.value = 500; hiss.gain.value = 0.6;
      src.connect(filter).connect(hiss).connect(gain); src.start(0, Math.random() * 5);
      this.gather = { gain, tones: [...tones, src as unknown as OscillatorNode], filter, hiss };
    }
    this.gatherAt = t;
    const g = this.gather;
    g.gain.gain.setTargetAtTime(0.03 + 0.1 * k * k, t, 0.05);
    g.filter.frequency.setTargetAtTime(420 + 3000 * k * k, t, 0.06);
    for (const o of g.tones) if (o.detune) o.detune.setTargetAtTime(k * 700, t, 0.08);
  }

  play(name: Sfx, vol = 1): void {
    if (!this.ctx) return;
    if (!this.dest) lastSfx.at = performance.now();
    this.busy = Math.min(1, this.busy + vol * 0.1);
    if (this.playRec(name, vol)) return;
    const v = vol * (LIVE_TRIM[name] ?? 1);
    if (foley(name, v, this.parts)) return;
    switch (name) {
      case 'swing': this.whoosh(v * (0.85 + Math.random() * 0.3), 0.2 + Math.random() * 0.06); break;
      case 'hit': this.impact(v, 1); break;
      case 'hitHeavy': this.impact(v * 1.2, 1.6); break;
      case 'hurt': this.cry(165 + Math.random() * 30, 118, 0.16, 0.16 * v, [560, 1100], 0, 0.45); this.tone(95, 'sine', 0.1, 0.25 * v, 0, 60); break;
      case 'clink': {
        const f = 1700 + Math.random() * 400;
        this.tone(f, 'sine', 0.25, 0.25 * v); this.tone(f * 1.53, 'sine', 0.18, 0.12 * v); this.burst(4000, 2, 0.05, 0.25 * v, 'highpass');
        break;
      }
      case 'oreBreak': this.burst(900, 0.8, 0.35, 0.6 * v, 'lowpass', 0, 200); this.tone(2400, 'triangle', 0.15, 0.12 * v, 0.02); break;
      case 'chop': this.burst(380, 2, 0.14, 0.7 * v, 'bandpass'); this.tone(180, 'triangle', 0.08, 0.3 * v, 0, 120); break;
      case 'treeFall': this.burst(300, 0.7, 1.2, 0.6 * v, 'lowpass', 0, 80); this.burst(2000, 1, 0.6, 0.15 * v, 'bandpass', 0.1, 500); break;
      case 'cast': this.burst(2500, 1, 0.3, 0.2 * v, 'bandpass', 0, 900); break;
      case 'splash': this.burst(1200, 0.7, 0.35, 0.45 * v, 'lowpass', 0, 300); break;
      case 'bite': this.tone(600, 'sine', 0.08, 0.25 * v, 0, 300); this.burst(1500, 1, 0.1, 0.3 * v, 'lowpass'); break;
      case 'catch': this.burst(900, 0.6, 0.5, 0.5 * v, 'lowpass', 0, 200); this.tone(880, 'triangle', 0.1, 0.15 * v, 0.1); this.tone(1320, 'triangle', 0.12, 0.15 * v, 0.18); break;
      case 'bell': {
        const base = 196;
        for (const [r, a, d] of [[0.5, 0.4, 4], [1, 0.5, 3.5], [1.19, 0.25, 2.5], [1.5, 0.2, 2.2], [2.0, 0.18, 1.8], [2.51, 0.12, 1.3], [3.0, 0.08, 1]] as const) {
          this.tone(base * r, 'sine', d, a * v);
        }
        this.burst(3000, 3, 0.05, 0.3 * v, 'bandpass');
        break;
      }
      case 'coin': for (const [at, f] of [[0, 2093], [0.07, 2637]] as const) { this.tone(f, 'sine', 0.22, 0.12 * v, at); this.tone(f * 1.51, 'sine', 0.12, 0.05 * v, at); this.burst(6200, 3, 0.02, 0.05 * v, 'bandpass', at); } break;
      case 'levelUp': [523, 659, 784, 1047, 1319].forEach((f, i) => { this.tone(f, 'triangle', 0.9, 0.11 * v, i * 0.08); this.tone(f * 2, 'sine', 0.6, 0.04 * v, i * 0.08); }); this.tone(262, 'sine', 1.6, 0.1 * v, 0.3); break;
      case 'quest': [392, 523, 659, 784].forEach((f, i) => { this.tone(f, 'triangle', 0.9, 0.1 * v, i * 0.11); this.tone(f * 2, 'sine', 0.5, 0.035 * v, i * 0.11); }); break;
      case 'discover': [330, 440, 494, 659].forEach((f, i) => { this.tone(f, 'sine', 1.6, 0.1 * v, i * 0.2); this.tone(f * 1.5, 'sine', 1.2, 0.03 * v, i * 0.2 + 0.05); }); break;
      case 'click': this.tone(2400 + Math.random() * 200, 'sine', 0.025, 0.035 * v); this.burst(5200, 2, 0.012, 0.03 * v, 'bandpass'); break;
      case 'open': this.burst(2600, 1, 0.12, 0.06 * v, 'bandpass', 0, 1300); this.tone(420, 'sine', 0.07, 0.05 * v, 0.02, 560); break;
      case 'close': this.burst(1500, 1, 0.1, 0.05 * v, 'bandpass', 0, 2600); this.tone(520, 'sine', 0.07, 0.045 * v, 0, 380); break;
      case 'pickup': this.tone(880, 'sine', 0.08, 0.07 * v); this.tone(1320, 'sine', 0.1, 0.06 * v, 0.05); this.burst(4200, 2, 0.02, 0.04 * v, 'bandpass'); break;
      case 'fail': this.tone(196, 'sine', 0.14, 0.12 * v, 0, 150); this.burst(500, 1, 0.08, 0.08 * v, 'lowpass'); break;
      case 'step': {
        this.stepFlip = !this.stepFlip;
        this.burst(this.stepFlip ? 650 : 520, 1.2, 0.07, 0.12 * v, 'bandpass');
        break;
      }
      case 'growl': this.tone(90, 'sawtooth', 0.5, 0.08 * v, 0, 70); this.burst(300, 2, 0.5, 0.2 * v, 'bandpass'); break;
      case 'squelch': this.burst(500, 4, 0.25, 0.4 * v, 'bandpass', 0, 200); break;
      case 'skitter': for (let i = 0; i < 5; i++) this.burst(3500, 6, 0.03, 0.2 * v, 'bandpass', i * 0.05); break;
      case 'heal': [660, 880, 1100].forEach((f, i) => this.tone(f, 'sine', 0.5, 0.1 * v, i * 0.1)); break;
      case 'roll': this.burst(600, 1, 0.3, 0.3 * v, 'lowpass', 0, 200); break;
      case 'anvil': this.tone(2600, 'sine', 0.35, 0.18 * v); this.tone(3900, 'sine', 0.2, 0.08 * v); this.burst(5000, 2, 0.04, 0.2 * v, 'highpass'); break;
      case 'sizzle': this.burst(5000, 0.5, 0.6, 0.15 * v, 'highpass'); break;
      case 'whistle': this.tone(1800, 'sine', 0.5, 0.2 * v, 0, 2300); break;
      // A rocket going up: a hiss that climbs, with a wavering whistle in it. The bang: a crack, the thump under it, and its tail rolling off
      // the houses. The crackle: a handful of little ones, thinning out. One over the hill: only the thump.
      case 'fwRise': { const f = 900 + Math.random() * 500; this.burst(2400, 1.4, 1.2, 0.1 * v, 'bandpass', 0, 5200); this.tone(f, 'sine', 1.15, 0.035 * v, 0.05, f * 2.1); this.tone(f * 1.01, 'triangle', 1.1, 0.012 * v, 0.08, f * 2.16); break; }
      case 'fwBoom': { const k = 0.85 + Math.random() * 0.3; this.burst(1900 * k, 0.7, 0.07, 0.34 * v, 'lowpass'); this.tone(105 * k, 'sine', 0.5, 0.5 * v, 0, 34); this.burst(300 * k, 0.7, 0.9, 0.6 * v, 'lowpass', 0.01, 60); this.burst(170, 0.6, 1.9, 0.2 * v, 'lowpass', 0.24, 50); break; }
      case 'fwCrackle': for (let i = 0; i < 26; i++) { const t = Math.pow(Math.random(), 1.3) * 1.5; this.burst(2600 + Math.random() * 3800, 2.2, 0.018 + Math.random() * 0.02, (0.1 + Math.random() * 0.16) * v * (1 - t * 0.4), 'bandpass', t); } break;
      case 'fwFar': this.tone(62 + Math.random() * 14, 'sine', 0.7, 0.32 * v, 0, 30); this.burst(130, 0.7, 1.5, 0.4 * v, 'lowpass', 0.02, 45); break;
      case 'thunder': this.burst(220, 0.6, 3.2, 0.55 * v, 'lowpass', 0, 45); this.burst(90, 0.8, 2.4, 0.4 * v, 'lowpass', 0.35, 40); break;
      case 'death': this.tone(300, 'sine', 1.2, 0.2 * v, 0, 80); break;
      // Animals: a bark (two, sometimes), a meow that bends, a quack, a baa that wavers, a purr
      case 'bark': for (let i = 0; i < (Math.random() < 0.5 ? 2 : 1); i++) { this.tone(420, 'sawtooth', 0.09, 0.09 * v, i * 0.22, 260); this.burst(900, 2, 0.08, 0.25 * v, 'bandpass', i * 0.22); } break;
      case 'meow': this.tone(560, 'triangle', 0.32, 0.07 * v, 0, 820); this.tone(760, 'sine', 0.2, 0.04 * v, 0.14, 480); break;
      // (a goose: two reeds a little out with each other, breaking upward and falling back, through a long neck)
      case 'honk': for (let i = 0; i < 2; i++) { const t = i * 0.24, k = 1 + i * 0.06; this.tone(318 * k, 'sawtooth', 0.17, 0.035 * v, t, 402 * k); this.tone(331 * k, 'square', 0.17, 0.022 * v, t, 396 * k); this.tone(640 * k, 'triangle', 0.13, 0.03 * v, t + 0.02, 560 * k); this.burst(1500, 3, 0.15, 0.05 * v, 'bandpass', t); } break;
      case 'quack': for (let i = 0; i < 2; i++) { this.tone(330, 'square', 0.1, 0.05 * v, i * 0.14, 260); this.burst(1100, 4, 0.09, 0.12 * v, 'bandpass', i * 0.14); } break;
      case 'baa': for (let i = 0; i < 5; i++) this.tone(300 + (i % 2) * 30, 'sawtooth', 0.12, 0.04 * v, i * 0.09, 290); break;
      // A low moo that rises and falls; a pig's two short grunts
      case 'moo': this.tone(150, 'sawtooth', 0.9, 0.05 * v, 0, 118); this.tone(120, 'sawtooth', 0.7, 0.035 * v, 0.2, 100); break;
      case 'oink': for (let i = 0; i < 2; i++) { this.burst(380, 4, 0.08, 0.12 * v, 'bandpass', i * 0.14); this.tone(210, 'square', 0.07, 0.025 * v, i * 0.14, 170); } break;
      case 'purr': for (let i = 0; i < 10; i++) this.burst(140, 3, 0.07, 0.18 * v, 'lowpass', i * 0.09); break;
      // ---- Feet: grass swishes, stone taps, boards knock, gravel and snow crunch, sand hushes, water splashes
      case 'stepGrass': { this.stepFlip = !this.stepFlip; const r = 0.85 + Math.random() * 0.3; this.burst((this.stepFlip ? 2600 : 2200) * r, 0.7, 0.11, 0.05 * v * r, 'highpass', 0, 1500); this.tone(85 * r, 'sine', 0.06, 0.06 * v, 0, 60); break; }
      case 'stepStone': { this.stepFlip = !this.stepFlip; const r = 0.88 + Math.random() * 0.24; this.burst((this.stepFlip ? 1900 : 1600) * r, 2.2, 0.04, 0.12 * v, 'bandpass'); this.tone((this.stepFlip ? 190 : 170) * r, 'sine', 0.05, 0.06 * v, 0, 120); this.burst(5200, 2, 0.015, 0.03 * v, 'bandpass', 0.01); break; }
      case 'stepWood': { this.stepFlip = !this.stepFlip; const r = 0.9 + Math.random() * 0.2; this.tone((this.stepFlip ? 160 : 140) * r, 'triangle', 0.09, 0.12 * v, 0, 105 * r); this.burst(900 * r, 3, 0.05, 0.07 * v, 'bandpass'); this.burst(2600, 4, 0.03, 0.025 * v, 'bandpass', 0.03); break; }
      case 'stepGravel': for (let i = 0; i < 4; i++) this.burst(2600 + Math.random() * 1400, 2, 0.02, 0.07 * v, 'bandpass', i * 0.018); break;
      case 'stepSand': this.burst(1400, 0.6, 0.12, 0.1 * v, 'lowpass', 0, 600); break;
      case 'stepSnow': for (let i = 0; i < 6; i++) this.burst(1800 + Math.random() * 900, 4, 0.016, 0.09 * v, 'bandpass', i * 0.014); this.tone(900, 'sine', 0.05, 0.015 * v, 0.02, 1150); break;
      case 'stepWater': this.burst(900, 0.8, 0.18, 0.16 * v, 'lowpass', 0, 300); this.tone(520, 'sine', 0.06, 0.03 * v, 0.03, 900); break;
      // Brass and copper floors ring a little; earth thuds soft; bog sucks at the boot
      case 'stepMetal': { this.stepFlip = !this.stepFlip; const r = 0.92 + Math.random() * 0.16; this.tone((this.stepFlip ? 620 : 540) * r, 'triangle', 0.12, 0.05 * v, 0, 500 * r); this.tone((this.stepFlip ? 1490 : 1310) * r, 'sine', 0.18, 0.02 * v, 0.005); this.burst(3400, 3, 0.03, 0.08 * v, 'bandpass'); break; }
      case 'stepDirt': { this.stepFlip = !this.stepFlip; const r = 0.85 + Math.random() * 0.3; this.burst((this.stepFlip ? 700 : 600) * r, 1.2, 0.07, 0.12 * v, 'lowpass', 0, 300); this.tone(75 * r, 'sine', 0.07, 0.08 * v, 0, 55); break; }
      case 'stepMud': this.burst(420, 1.5, 0.14, 0.14 * v, 'lowpass', 0, 180); this.tone(240, 'sine', 0.08, 0.035 * v, 0.06, 140); this.burst(1600, 2, 0.04, 0.03 * v, 'bandpass', 0.12); break;
      case 'hoof': {
        // Clip, and clop: two feet a beat apart
        this.stepFlip = !this.stepFlip;
        const f = this.stepFlip ? 430 : 360;
        this.tone(f, 'triangle', 0.05, 0.12 * v, 0, f * 0.6); this.burst(2400, 3, 0.03, 0.14 * v, 'bandpass');
        this.tone(f * 0.85, 'triangle', 0.05, 0.09 * v, 0.11, f * 0.5); this.burst(2000, 3, 0.03, 0.1 * v, 'bandpass', 0.11);
        break;
      }
      case 'jump': this.burst(700, 1, 0.08, 0.05 * v, 'lowpass'); this.cry(190, 150, 0.08, 0.025 * v, [650, 1300]); break;
      case 'land': this.burst(260, 0.8, 0.14, 0.6 * v, 'lowpass', 0, 90); this.burst(1800, 1.5, 0.05, 0.06 * v, 'bandpass'); break;
      case 'swim': this.burst(1100, 0.6, 0.3, 0.13 * v, 'lowpass', 0, 400); this.burst(3000, 1, 0.12, 0.04 * v, 'highpass', 0.08); break;
      // ---- Blows and hands
      case 'crit': this.impact(v * 1.1, 1.3); this.tone(2093, 'sine', 0.4, 0.06 * v, 0.02); this.tone(3140, 'sine', 0.3, 0.035 * v, 0.02); this.whoosh(v * 0.5, 0.3, 3400); break;
      case 'equip': this.burst(3200, 2, 0.06, 0.07 * v, 'bandpass'); this.burst(2400, 2, 0.05, 0.05 * v, 'bandpass', 0.07); this.tone(1900, 'sine', 0.12, 0.035 * v, 0.06); break;
      case 'eat': for (let i = 0; i < 3; i++) this.burst(650 + Math.random() * 300, 2, 0.06, 0.12 * v, 'lowpass', i * 0.13); break;
      case 'drink': for (let i = 0; i < 2; i++) { this.tone(210, 'sine', 0.1, 0.11 * v, i * 0.24, 330); this.burst(420, 3, 0.06, 0.08 * v, 'bandpass', i * 0.24 + 0.03); } break;
      case 'page': this.burst(4200, 0.8, 0.18, 0.07 * v, 'highpass', 0, 1800); this.burst(1300, 1, 0.1, 0.04 * v, 'bandpass', 0.07); break;
      case 'doorOpen': this.cry(240, 190, 0.5, 0.08 * v, [600, 1500], 0, 0.2, 14); this.burst(1600, 4, 0.03, 0.08 * v, 'bandpass'); break;
      // (knuckles on a plank: three, and a pause before you wonder if you should've)
      // the court at Much Better: leather on boards, leather into willow, and leather not quite into willow
      case 'ballBounce': this.tone(118, 'sine', 0.11, 0.4 * v, 0, 62); this.burst(520, 1.1, 0.05, 0.22 * v, 'bandpass'); break;
      case 'basketIn': for (let i = 0; i < 5; i++) this.burst(1500 + Math.random() * 1400, 3, 0.05, 0.16 * v, 'bandpass', i * 0.035); this.tone(190, 'triangle', 0.16, 0.2 * v, 0.06, 120); break;
      case 'basketRim': this.tone(430, 'triangle', 0.14, 0.2 * v, 0, 300); this.burst(1900, 4, 0.05, 0.2 * v, 'bandpass'); this.burst(1300, 4, 0.06, 0.12 * v, 'bandpass', 0.06); break;
      case 'knock': for (const t of [0, 0.17, 0.33]) { this.tone(150, 'triangle', 0.07, 0.26 * v, t, 105); this.burst(900, 2, 0.04, 0.2 * v, 'bandpass', t); } break;
      case 'doorShut': this.tone(95, 'triangle', 0.16, 0.2 * v, 0, 70); this.burst(500, 1, 0.12, 0.18 * v, 'lowpass'); this.burst(3200, 4, 0.03, 0.08 * v, 'bandpass', 0.05); break;
      case 'chest': this.cry(330, 250, 0.3, 0.05 * v, [700, 1700], 0, 0.2, 18); this.burst(3500, 4, 0.03, 0.12 * v, 'bandpass', 0.3); this.tone(140, 'triangle', 0.1, 0.1 * v, 0.34, 100); break;
      case 'unlock': for (let i = 0; i < 3; i++) this.burst(5200, 6, 0.015, 0.09 * v, 'bandpass', i * 0.07); this.tone(880, 'square', 0.03, 0.04 * v, 0.26); this.burst(2600, 3, 0.04, 0.12 * v, 'bandpass', 0.26); break;
      case 'pickSnap': this.burst(6500, 2, 0.03, 0.18 * v, 'highpass'); this.tone(3200, 'sine', 0.06, 0.05 * v, 0, 1600); break;
      case 'mail': this.burst(4200, 0.8, 0.16, 0.06 * v, 'highpass', 0, 1800); this.tone(1760, 'sine', 0.45, 0.05 * v, 0.14); this.tone(2637, 'sine', 0.3, 0.025 * v, 0.14); break;
      // ---- Voices
      case 'neigh': this.cry(760, 520, 0.9, 0.1 * v, [950, 2400], 0, 0.25, 9); this.burst(700, 0.8, 0.2, 0.12 * v, 'bandpass', 0.9, 350); break;
      case 'snort': this.burst(700, 0.8, 0.25, 0.18 * v, 'bandpass', 0, 350); this.burst(500, 0.8, 0.15, 0.1 * v, 'bandpass', 0.3, 300); break;
      // Jaws snapping shut, twice, with the breath behind them
      case 'wolfSnap': this.burst(2400, 4, 0.02, 0.2 * v, 'bandpass'); this.burst(1900, 4, 0.02, 0.16 * v, 'bandpass', 0.09); this.cry(320, 240, 0.18, 0.08 * v, [600, 1400], 0, 0.5); break;
      // A claw raking through the air: a heavy whoosh and the rake at the end of it
      case 'clawSwipe': this.burst(500, 0.6, 0.26, 0.14 * v, 'bandpass', 0, 1500); for (let i = 0; i < 3; i++) this.burst(3000 + i * 400, 3, 0.03, 0.05 * v, 'bandpass', 0.16 + i * 0.025); break;
      // Four claps, each a slap of air and the knock of palms
      case 'clapHands': for (let i = 0; i < 4; i++) { const at = i * 0.27 + Math.random() * 0.03; this.burst(1700 + Math.random() * 300, 1.2, 0.035, 0.22 * v, 'bandpass', at); this.burst(850, 1, 0.025, 0.1 * v, 'bandpass', at); } break;
      // A cheer: two voices rising together
      case 'cheer': this.cry(250, 340, 0.6, 0.11 * v, [800, 1500], 0, 0.15, 5); this.cry(300, 400, 0.5, 0.07 * v, [900, 1700], 0.06, 0.2, 6); break;
      // A laugh: five breaths of it, falling
      case 'laughEmote': { const f = 210 + Math.random() * 60; for (let i = 0; i < 5; i++) this.cry(f * (1 - i * 0.03), f * 0.86, 0.1, 0.09 * v, [700, 1300], i * 0.14, 0.3); break; }
      // Cloth moving: a wave, a bow, a shrug
      case 'cloth': this.burst(2600, 0.8, 0.2, 0.05 * v, 'bandpass', 0, 1200); this.burst(1400, 0.7, 0.14, 0.03 * v, 'bandpass', 0.06); break;
      // Sitting down on wood: a creak and the settle
      case 'seat': this.tone(170, 'sawtooth', 0.2, 0.025 * v, 0, 130); this.burst(900, 3, 0.12, 0.07 * v, 'bandpass', 0.02); this.burst(400, 1, 0.1, 0.06 * v, 'lowpass', 0.12); break;
      // A light struck: two scrapes of flint and the flame taking
      case 'flint': this.burst(4200, 2, 0.03, 0.14 * v, 'highpass'); this.burst(3800, 2, 0.03, 0.12 * v, 'highpass', 0.11); this.burst(700, 0.6, 0.4, 0.09 * v, 'lowpass', 0.16, 2200); break;
      // A light put out: a breath and the hiss of the wick
      case 'snuff': this.burst(1100, 0.7, 0.22, 0.07 * v, 'lowpass', 0, 280); this.burst(5000, 1, 0.12, 0.02 * v, 'highpass', 0.08); break;
      // A card laid on wood
      case 'card': this.burst(3200, 1.5, 0.04, 0.1 * v, 'bandpass'); this.burst(1300, 1, 0.03, 0.06 * v, 'bandpass', 0.012); break;
      // A deck riffled
      case 'shuffle': for (let i = 0; i < 12; i++) this.burst(2400 + Math.random() * 900, 2, 0.022, 0.06 * v, 'bandpass', i * 0.032); this.burst(900, 1, 0.05, 0.08 * v, 'bandpass', 0.42); break;
      case 'wolfSnarl': this.cry(115, 92, 0.55, 0.2 * v, [420, 950], 0, 0.6, 32); break;
      case 'wolfYelp': this.cry(950, 620, 0.13, 0.18 * v, [1250, 2700]); break;
      case 'wolfDie': this.cry(560, 210, 0.65, 0.14 * v, [850, 1900], 0, 0.15, 6); break;
      case 'boarGrunt': for (let i = 0; i < 3; i++) this.cry(125, 92, 0.12, 0.1 * v, [360, 820], i * 0.17, 0.7); break;
      case 'boarSqueal': this.cry(900, 1350, 0.42, 0.14 * v, [1500, 3100], 0, 0.2); break;
      case 'crabClack': for (let i = 0; i < 2; i++) { this.tone(1800, 'square', 0.02, 0.05 * v, i * 0.08); this.burst(3100, 5, 0.025, 0.14 * v, 'bandpass', i * 0.08); } break;
      case 'blorp': this.tone(250, 'sine', 0.16, 0.14 * v, 0, 520); this.burst(600, 5, 0.12, 0.14 * v, 'bandpass'); break;
      case 'thrash': this.burst(420, 0.7, 0.32, 0.24 * v, 'lowpass', 0, 140); this.burst(1600, 0.8, 0.2, 0.06 * v, 'bandpass', 0.05); break;
      case 'shout': this.cry(170, 125, 0.32, 0.18 * v, [720, 1250], 0, 0.2); break;
      case 'grunt': this.cry(150, 112, 0.14, 0.18 * v, [520, 1050], 0, 0.4); break;
      case 'manDie': this.cry(180, 82, 0.75, 0.16 * v, [620, 1050], 0, 0.3); break;
      case 'creatureDie': this.cry(300, 120, 0.55, 0.14 * v, [520, 1150], 0, 0.3); break;
    }
  }

  /** What you ride, in its own voice (systems/mountVoice.ts); on hooves it steps as a horse does, ringing on a road and thudding where the ground's soft. */
  mount(breed: Breed | undefined, what: MountSound, vol = 1, soft = false): void {
    if (!this.ctx) return;
    if (what === 'step' && !mountVoice(breed, 'step', vol, this.parts)) { this.play(soft ? 'hoofSoft' : 'hoof', vol); return; }
    if (what !== 'step') { this.busy = Math.min(1, this.busy + vol * 0.1); mountVoice(breed, what, vol, this.parts); }
  }

  /** A sound some way off, with nowhere in particular to it. */
  playAt(name: Sfx, dist: number, vol = 1): void {
    if (dist > CARRY) return;
    this.play(name, vol * AudioSystem.falloff(dist));
  }
  /** A sound at a place: from its side, quieter and duller with distance. big: how much further than usual it carries. */
  playFrom(name: Sfx, x: number, y: number, z: number, vol = 1, big = 1): void {
    this.place(x, y, z, vol, big, (v) => this.play(name, v));
  }

  /** Something standing in the world that sounds of its own accord (game/Soundmarks.ts): it goes with the ambience, and the music takes no notice. */
  mark(m: Mark, x: number, y: number, z: number, vol: number, big: number): void { this.place(x, y, z, vol, big, (v) => placeMark(m, v, this.placeParts), this.amb, 7); }
  /** A chapel bell, a long way off or overhead. */
  strike(f: number, n: number, x: number, y: number, z: number): void { this.place(x, y, z, 1, 4.6, (v) => strike(f, n, v, this.placeParts), this.amb, n * 2.1 + 5); }

  /** How much is left of a sound this far away: all of it close by, about half at twelve blocks, nothing at the end of its reach. */
  private static falloff(d: number, big = 1): number {
    const reach = CARRY * big;
    if (d >= reach) return 0;
    const near = CLOSE * big;
    return (d <= near ? 1 : near / (near + (d - near) * 0.75)) * Math.min(1, (reach - d) / (reach * 0.3));
  }

  /** Play something at a place in the world: make() is called with its loudness, and everything it plays goes there. */
  private place(x: number, y: number, z: number, vol: number, big: number, make: (v: number) => void, bus?: AudioNode, secs = 5): void {
    if (!this.ctx || this.placed >= PLACED) return;
    const e = this.ears, dx = x - e.x, dy = y - e.y, dz = z - e.z, d = Math.hypot(dx, dy, dz);
    // (a floor or a hill between you takes more off it than the same distance on the level)
    const v = vol * AudioSystem.falloff(d, big) * (Math.abs(dy) > 5 ? 0.55 : 1);
    if (v < 0.012) return;
    const ctx = this.ctx, dull = ctx.createBiquadFilter(), pan = ctx.createStereoPanner();
    const bearing = Math.atan2(dx, dz), flat = Math.hypot(dx, dz), behind = Math.cos(bearing - e.yaw) < -0.2 && flat > 1.5;
    dull.type = 'lowpass'; dull.Q.value = 0.3;
    dull.frequency.value = Math.max(900, 17000 * Math.exp(-d / (17 * big)) * (behind ? 0.62 : 1));
    // (never hard over to one ear, and dead centre when it's on top of you)
    pan.pan.value = this.side(bearing) * 0.85 * Math.min(1, flat / 3);
    dull.connect(pan).connect(bus ?? this.sfx);
    const was = this.dest;
    this.dest = dull; this.placed++;
    try { make(v); } finally { this.dest = was; }
    setTimeout(() => { this.placed--; pan.disconnect(); }, secs * 1000);
  }

  ambience(dt: number, opts: Soundscape): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const coast = opts.underground ? 0 : opts.coast ?? 0, forest = opts.underground ? 0 : opts.forest ?? 0, rain = opts.rain ?? 0;
    const day = opts.night < 0.5, wild = !opts.inTown && !opts.underground;
    const bed = BEDS[opts.bed ?? 'vale'];
    // What the place does to every sound in it
    const wetIn = (opts.underwater ?? 0) > 0;
    this.spaces.room.gain.setTargetAtTime(!opts.underground && opts.indoors ? 0.3 : 0.03, t, 0.5);
    this.spaces.cave.gain.setTargetAtTime(opts.underground ? 0.38 : 0, t, 0.5);
    this.spaces.open.gain.setTargetAtTime(opts.underground || opts.indoors ? 0 : 0.045 + 0.05 * forest, t, 0.8);
    this.world.frequency.setTargetAtTime(wetIn ? 520 : 20000, t, wetIn ? 0.05 : 0.12);
    this.waterBed.gain.setTargetAtTime(wetIn ? 0.13 : 0, t, 0.2);
    {
      // Out on the open sea: the waves heave slowly under it all, a storm howls in gusts, and a spout growls louder the nearer it is
      const dry = wetIn ? 0.15 : 1, sw = opts.seas ?? 0, gale = opts.gale ?? 0, sp = opts.spout ?? 0, beat = 0.75 + 0.25 * Math.sin(this.swell * 1.4), throb = 0.8 + 0.2 * Math.sin(this.swell * 7);
      this.seasBed.gain.setTargetAtTime((sw * 0.1 + gale * 0.16) * beat * dry, t, 0.5);
      this.galeBed.gain.setTargetAtTime(gale * (0.05 + 0.09 * this.gust) * dry, t, 0.7);
      this.spoutBed.gain.setTargetAtTime(sp * sp * 0.62 * throb * (wetIn ? 0.6 : 1), t, 0.2);
      this.spoutHiss.gain.setTargetAtTime(sp * sp * sp * 0.13 * dry, t, 0.2);
    }
    // Which side the river, the sea, a fire and the falls are on
    for (const [k, at, w] of [['river', opts.riverAt, 0.75], ['sea', opts.seaAt, 0.6], ['fire', opts.fireAt, 0.7], ['falls', opts.fallsAt, 0.7]] as const) if (at !== undefined) this.pan(k).pan.setTargetAtTime(this.side(at) * w, t, 0.18);
    // The score steps back while someone's speaking, and a little while there's a lot going on
    this.busy *= Math.exp(-dt * 0.9);
    const want = t < this.talkUntil ? 0.62 : Math.min(0.3, this.busy * 0.45);
    this.hush += (want - this.hush) * Math.min(1, dt * (want > this.hush ? 5 : 0.8));
    if (this.mctx && Math.abs(this.hush - this.hushSet) > 0.03) { this.hushSet = this.hush; if (this.menuLevel === 0) this.music.gain.setTargetAtTime(this.musicLevel(), this.mctx.currentTime, 0.15); }
    // A town at first light: a cock crowing; after dark, a dog a few streets off
    this.nextTown -= dt;
    if (this.nextTown <= 0) {
      this.nextTown = 25 + Math.random() * 45;
      if ((opts.crowd ?? 0) > 0.05 && !opts.underground && rain < 0.4) {
        const a = Math.random() * 6.28, far = 20 + Math.random() * 14, e = this.ears;
        if (opts.night > 0.02 && opts.night < 0.55 && opts.dawn) this.playFrom('rooster', e.x + Math.sin(a) * far, e.y, e.z + Math.cos(a) * far, 1, 1.3);
        else if (!day && Math.random() < 0.6) this.playFrom('dogFar', e.x + Math.sin(a) * far, e.y, e.z + Math.cos(a) * far, 0.9, 1.3);
      }
    }
    // The wind: a gust every few seconds, its tone and strength moving with it; the coast is windier
    this.nextGust -= dt;
    if (this.nextGust <= 0) {
      this.nextGust = 2.5 + Math.random() * 5;
      const gust = Math.random();
      this.gust = gust;
      const b = BEDS[opts.bed ?? 'vale'];
      for (const [l, f] of [[b.hiss, this.bedHiss], [b.whine, this.bedWhine]] as const) if (l?.wander) f.frequency.setTargetAtTime(l.f * (1 + (gust - 0.5) * l.wander), t, 1.4);
      this.windFilter.frequency.setTargetAtTime(220 + gust * 520 + coast * 160, t, 1.2);
      this.windGain.gain.setTargetAtTime(opts.underground ? 0.015 : (0.05 + gust * 0.07 + coast * 0.04 + opts.night * 0.02) * (opts.indoors ? 0.3 : 1), t, 1.4);
    }
    const bedRec = this.recAmbience(t, opts, rain, coast);
    this.riverGain.gain.setTargetAtTime(opts.river * 0.28 * this.live('river'), t, 0.3);
    this.fireGain.gain.setTargetAtTime(opts.fire * 0.12 * this.live('fire'), t, 0.2);
    // Rain (owner 2026-11-12: "rain should get quieter indoors and the deeper underwater you swim"): under a roof
    // softer and dulled, a drumming on the tiles rather than a hiss; under the water dull and fading as you go down
    const deep = opts.underwater ?? 0;
    const under = deep > 0 ? Math.max(0, 1 - deep / 5) * 0.35 : 1;
    this.rainGain.gain.setTargetAtTime(rain * 0.22 * (opts.indoors ? 0.32 : 1) * under * this.live('rain'), t, deep > 0 ? 0.25 : 1.2);
    this.rainMuffle.frequency.setTargetAtTime(deep > 0 ? Math.max(180, 700 - deep * 110) : opts.indoors ? 1400 : 18000, t, 0.4);
    // The sea: its far roar, and wave after wave on the shore, every six to eleven seconds, now and then a big one
    this.swell += dt * 0.9;
    const inside = opts.indoors ? 0.3 : 1;
    // the far roar breathes slowly; the body rises with each wave and settles after it
    this.surge *= Math.exp(-dt / 3.2);
    // (lower again, and lower in a settlement: on an island like the Mewstones the sea is all round you; owner 2026-11-13)
    const town = opts.inTown ? 0.6 : 1;
    this.seaGain.gain.setTargetAtTime(town * coast * 0.03 * (0.8 + 0.2 * Math.sin(this.swell * 0.6)) * inside, t, 1.5);
    this.seaBody.gain.setTargetAtTime(town * coast * coast * (0.008 + 0.028 * this.surge) * inside, t, 0.6);
    // (the waves sit under the rest of the place, not over it: owner 2026-11-04, "overly loud in coastal areas")
    this.seaBus.gain.setTargetAtTime(town * coast * coast * 0.28 * (opts.indoors ? 0.25 : 1), t, 1.2);
    this.nextWave -= dt;
    if (this.nextWave <= 0) {
      // Waves in sets: three to five, each a little bigger, six to eight seconds apart; then a lull
      if (this.setLeft <= 0) { this.setLeft = 3 + Math.floor(Math.random() * 3); this.setSize = 0.65 + Math.random() * 0.15; }
      this.setLeft--;
      this.setSize = Math.min(1.45, this.setSize + 0.12 + Math.random() * 0.1);
      this.nextWave = this.setLeft > 0 ? 6 + Math.random() * 2 : 12 + Math.random() * 7;
      if (coast > 0.05) this.wave(this.setSize);
    }
    this.fallsGain.gain.setTargetAtTime((opts.falls ?? 0) * 0.32, t, 0.4);
    // A town's murmur by day, a tavern's in the evening; now and then a laugh, or mugs
    const crowd = opts.crowd ?? 0;
    this.crowdGain.gain.setTargetAtTime(crowd * (0.035 + Math.random() * 0.02), t, 0.25);
    this.nextCrowd -= dt;
    if (crowd > 0.3 && this.nextCrowd <= 0) {
      this.nextCrowd = (opts.indoors ? 2.5 : 5) + Math.random() * 6;
      if (Math.random() < 0.55) this.laugh(crowd * (opts.indoors ? 1 : 0.5));
      else this.mugs(crowd * (opts.indoors ? 1 : 0.4));
    }
    // Small birds and crickets everywhere outside
    this.nextBird -= dt;
    if (this.nextBird <= 0 && !opts.underground && rain < 0.3) {
      this.nextBird = 1.5 + Math.random() * 4;
      // (first thing in the morning they all go at once, and there's one still at it at dusk)
      if (bed.birds > 0.4 && opts.dawn) this.nextBird *= 0.4;
      if (Math.random() >= bed.birds) { /* fewer, or none, here */ }
      else if (bed.birds > 0.4 && (opts.dawn || opts.dusk) && Math.random() < (opts.dawn ? 0.3 : 0.35)) this.call(Math.random() < 0.6 ? 'blackbird' : 'thrush', opts.indoors ? 0.3 : opts.inTown ? 0.7 : 1);
      else if (day) this.birdCall();
      else this.cricket();
    }
    // The calls of the place: a cuckoo, a wood pigeon or a woodpecker in the woods, gulls on the coast;
    // at night an owl, frogs by the water, and far off a wolf
    this.nextCall -= dt;
    if (this.nextCall <= 0 && !opts.underground && rain < 0.5) {
      this.nextCall = 6 + Math.random() * 12;
      const r = Math.random();
      if (coast > 0.3 && day && r < coast) this.gull();
      else if (day && forest > 0.2 && wild) { if (r < 0.35) this.cuckoo(); else if (r < 0.7) this.pigeon(); else this.woodpecker(); }
      else if (!day && forest > 0.2 && r < 0.5) this.owl();
      else if (!day && opts.river > 0.3 && r < 0.8) this.frogs();
      else if (!day && wild && r < 0.25) this.howl();
    }
    // The land's own bed: its held layers (quieter in a town or indoors, none underground) and its calls
    const bedId = opts.bed ?? 'vale';
    if (bedId !== this.bedNow) {
      this.bedNow = bedId;
      for (const [l, f] of [[bed.hiss, this.bedHiss], [bed.whine, this.bedWhine], [bed.hum, this.bedHum]] as const) if (l) { f.frequency.setTargetAtTime(l.f, t, 0.5); f.Q.setTargetAtTime(l.q, t, 0.5); }
    }
    const keep = opts.underground ? 0 : (opts.indoors ? 0.3 : 1) * (opts.inTown && bedId !== 'works' ? 0.45 : 1) * (1 - rain * 0.5) * (bedRec ? 0.4 : 1);
    const level = (l: Layer | undefined, gusty: boolean) => !l ? 0 : l.v * keep * (1 + ((l.n ?? 1) - 1) * opts.night) * (gusty && l.wander ? 0.55 + this.gust * 0.9 : 1);
    this.bedHissGain.gain.setTargetAtTime(level(bed.hiss, true), t, 1.5);
    this.bedWhineGain.gain.setTargetAtTime(level(bed.whine, true), t, 1.8);
    this.bedHumGain.gain.setTargetAtTime(level(bed.hum, false), t, 2);
    this.nextBed -= dt;
    if (this.nextBed <= 0) {
      this.nextBed = 5 + Math.random() * 9;
      const calls = day ? bed.day : bed.night;
      if (calls.length && !opts.underground && rain < 0.5 && (!opts.inTown || bedId === 'works')) this.call(calls[Math.floor(Math.random() * calls.length)], opts.indoors ? 0.35 : 1);
    }
    // Underground: water dripping, and its echo
    this.nextDrip -= dt;
    if (opts.underground && this.nextDrip <= 0) {
      this.nextDrip = 0.8 + Math.random() * 3.5;
      this.tone(1600 + Math.random() * 1400, 'sine', 0.07, 0.04, 0, 800 + Math.random() * 300, this.echo);
    }
  }

  private laugh(v: number): void { const f = 220 + Math.random() * 110; for (let i = 0; i < 4; i++) this.cry(f * (1 - i * 0.04), f * 0.88, 0.09, 0.022 * v, [700, 1250], i * 0.13, 0.3, 0, this.amb); }
  private mugs(v: number): void { this.tone(2500 + Math.random() * 400, 'sine', 0.3, 0.025 * v, 0, undefined, this.amb); this.tone(3300, 'sine', 0.22, 0.012 * v, 0.01, undefined, this.amb); this.burst(4000, 3, 0.03, 0.03 * v, 'bandpass', 0, undefined, this.amb); }
  private gull(): void { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) this.cry(1500, 950, 0.32, 0.018, [1800, 3300], i * 0.36, 0.1, 0, this.echo); }
  private cuckoo(): void { for (let k = 0; k < 2; k++) { this.tone(784, 'sine', 0.22, 0.03, k * 0.9, 760, this.amb); this.tone(622, 'sine', 0.32, 0.03, k * 0.9 + 0.28, 600, this.amb); } }
  private pigeon(): void { [[330, 0.3], [370, 0.45], [330, 0.3], [330, 0.25], [330, 0.25]].reduce((at, [f, d]) => { this.tone(f, 'sine', d, 0.025, at, f * 0.94, this.amb); return at + d + 0.08; }, 0); }
  private woodpecker(): void { for (let i = 0; i < 14; i++) this.burst(1500, 6, 0.012, 0.05 * (1 - i * 0.04), 'bandpass', i * 0.045, undefined, this.echo); }
  private owl(): void { for (const [at, d] of [[0, 0.4], [0.75, 0.18], [0.98, 0.5]]) this.tone(390, 'sine', d, 0.03, at, 360, this.echo); }
  private frogs(): void { const n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) this.cry(125, 100, 0.11, 0.035, [520, 1150], i * 0.19, 0.6, 0, this.amb); }
  private howl(): void { this.cry(380, 520, 0.9, 0.018, [700, 1400], 0, 0, 5, this.echo); this.cry(520, 400, 1.4, 0.018, [700, 1400], 0.85, 0, 5, this.echo); }

  /** A sound that swells in and dies away (tone() strikes and decays): a bee, a drone, a groan. */
  private swellTone(freq: number, type: OscillatorType, dur: number, peak: number, when = 0, slideTo?: number, out?: AudioNode): void {
    const ctx = this.ctx!, t = ctx.currentTime + when;
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + dur * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out ?? this.amb);
    o.start(t); o.stop(t + dur + 0.05);
  }

  /** One of a land's calls (BEDS), at v of its usual loudness. */
  private call(c: Call, v: number): void {
    // (from some way round you, not from the middle of your head)
    const R = Math.random, ctx = this.ctx!, side = R() * 1.7 - 0.85, A = ctx.createStereoPanner(), E = ctx.createStereoPanner();
    A.pan.value = E.pan.value = side; A.connect(this.amb); E.connect(this.echo);
    setTimeout(() => { A.disconnect(); E.disconnect(); }, 12000);
    switch (c) {
      case 'skylark': { // high overhead, a long run of quick warbled notes
        const base = 2600 + R() * 900; let at = 0;
        for (let i = 0; i < 30; i++) { const d = 0.035 + R() * 0.05; this.tone(base * (0.8 + R() * 0.6), 'sine', d, 0.018 * v, at, base * (0.8 + R() * 0.6), A); at += d + 0.012; }
        break;
      }
      case 'sheep': { const f = 330 + R() * 120; this.cry(f, f * 0.9, 0.55, 0.03 * v, [900, 2300], 0, 0.5, 7, E); if (R() < 0.5) this.cry(f * 1.15, f, 0.45, 0.012 * v, [900, 2300], 1.1, 0.5, 7, E); break; }
      case 'bees': { const f = 200 + R() * 40; this.swellTone(f, 'sawtooth', 2.4, 0.007 * v, 0, f * 1.08); this.swellTone(f * 1.01, 'triangle', 2.4, 0.012 * v, 0, f * 0.97); break; }
      case 'wren': { // a loud little trill, rattling up and down
        const base = 3800 + R() * 900; let at = 0;
        for (let i = 0; i < 18; i++) { const hi = i % 2 === 0; this.tone(base * (hi ? 1.12 : 0.92), 'sine', 0.035, 0.016 * v, at, base * (hi ? 0.95 : 1.05), A); at += i > 9 ? 0.03 : 0.05; }
        break;
      }
      case 'creak': { const f = 70 + R() * 50; this.cry(f, f * (1.2 + R() * 0.3), 0.7 + R() * 0.5, 0.028 * v, [380, 900], 0, 0.6, 0, E); break; }
      case 'leaves': for (let i = 0; i < 9; i++) this.burst(3200 + R() * 2500, 2, 0.02 + R() * 0.03, 0.07 * v * (1 - i / 12), 'bandpass', i * (0.05 + R() * 0.12), undefined, A); break;
      case 'nightjar': for (let i = 0; i < 60; i++) this.burst(1900 + (i % 12 < 6 ? 0 : 300), 3, 0.022, 0.1 * v, 'bandpass', i * 0.04, undefined, E); break;
      case 'curlew': { // the rising, bubbling call
        for (let k = 0; k < 2 + Math.floor(R() * 3); k++) this.tone(1350, 'sine', 0.42, 0.02 * v, k * 0.55, 2150, E);
        break;
      }
      case 'raven': { const n = 2 + Math.floor(R() * 2); for (let i = 0; i < n; i++) this.cry(330, 270, 0.22, 0.02 * v, [850, 1700], i * 0.42, 0.9, 0, E); break; }
      case 'kestrel': for (let i = 0; i < 6; i++) this.tone(2900, 'sine', 0.08, 0.014 * v, i * 0.13, 2500, E); break;
      case 'cicadas': { // a swelling, pulsing buzz from the scrub
        const f = 5600 + R() * 1200, n = 50 + Math.floor(R() * 30);
        for (let i = 0; i < n; i++) { const p = i / n; this.burst(f, 3, 0.03, 0.22 * v * Math.sin(Math.PI * p) + 0.005, 'bandpass', i * 0.045, undefined, A); }
        break;
      }
      case 'ting': { const f = 2400 + R() * 2600; this.tone(f, 'sine', 1.1, 0.026 * v, 0, undefined, E); this.tone(f * 2.76, 'sine', 0.5, 0.004 * v, 0, undefined, E); break; }
      case 'kittiwakes': { // a ledge of them, calling over each other
        const n = 4 + Math.floor(R() * 5);
        for (let i = 0; i < n; i++) { const at = R() * 2.5, f = 1500 + R() * 600; this.cry(f, f * 1.1, 0.12, 0.011 * v, [1900, 3300], at, 0.1, 0, E); this.cry(f * 1.05, f * 0.75, 0.32, 0.012 * v, [1900, 3300], at + 0.15, 0.1, 0, E); }
        break;
      }
      case 'bittern': for (let k = 0; k < 3; k++) { this.tone(110, 'sine', 0.12, 0.016 * v, k * 1.3, 140, E); this.swellTone(150, 'sine', 0.75, 0.035 * v, k * 1.3 + 0.18, 128, E); } break;
      case 'bubbles': for (let i = 0; i < 2 + Math.floor(R() * 4); i++) { const f = 260 + R() * 260; this.tone(f, 'sine', 0.06, 0.02 * v, i * (0.12 + R() * 0.3), f * 2.6, A); } break;
      case 'clank': { // a far hammer on iron, in time, three to five strokes
        const n = 3 + Math.floor(R() * 3), gap = 0.55 + R() * 0.25, f = 900 + R() * 600;
        for (let i = 0; i < n; i++) { this.tone(f, 'triangle', 0.35, 0.012 * v, i * gap, f * 0.97, E); this.tone(f * 2.4, 'sine', 0.2, 0.005 * v, i * gap, undefined, E); this.burst(2600, 4, 0.02, 0.014 * v, 'bandpass', i * gap, undefined, E); }
        break;
      }
      case 'steam': this.burst(3400, 0.7, 1.4 + R(), 0.09 * v, 'highpass', 0, 2200, A); this.burst(900, 1, 0.5, 0.05 * v, 'lowpass', 0, undefined, E); break;
      case 'icecrack': { // a crack, and the ice singing down after it
        this.burst(1800, 2, 0.05, 0.03 * v, 'bandpass', 0, 600, E); this.tone(1400 + R() * 900, 'sine', 0.9, 0.011 * v, 0.03, 160, E);
        break;
      }
      case 'groan': this.cry(70 + R() * 20, 50, 2.4, 0.018 * v, [220, 520], 0, 0.7, 1.5, E); break;
      case 'doves': for (const [at, d, f] of [[0, 0.32, 520], [0.4, 0.5, 600], [1.0, 0.36, 520]]) this.swellTone(f, 'sine', d, 0.02 * v, at, f * 0.92, A); break;
      case 'treefrogs': { const n = 3 + Math.floor(R() * 5), f = 1800 + R() * 900; for (let i = 0; i < n; i++) this.tone(f, 'square', 0.04, 0.02 * v, i * 0.16, f * 0.8, A); break; }
      case 'crystal': { const f = [523, 659, 784, 1047][Math.floor(R() * 4)] * (R() < 0.5 ? 1 : 2); this.swellTone(f, 'sine', 3, 0.012 * v, 0, undefined, E); this.swellTone(f * 1.5, 'sine', 2.4, 0.005 * v, 0.4, undefined, E); break; }
      default: { const was = this.dest; this.dest = E; try { placeCall(c, v, this.placeParts); } finally { this.dest = was; } }
    }
  }

  private birdCall(): void {
    const ctx = this.ctx!;
    const out = ctx.createStereoPanner(); out.pan.value = Math.random() * 1.6 - 0.8; out.connect(this.amb); setTimeout(() => out.disconnect(), 3000);
    const base = 2200 + Math.random() * 1600;
    const n = 2 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) this.tone(base * (1 + (Math.random() - 0.5) * 0.2), 'sine', 0.06, 0.035, i * 0.09, base * 1.3, out);
  }

  private cricket(): void {
    for (let i = 0; i < 6; i++) this.tone(4200, 'square', 0.015, 0.012, i * 0.04, undefined, this.amb);
  }

  /** A short musical cue over the score (a new place, a chapter, a big fight won). */
  sting(kind: Sting): void {
    if (this.score) this.score.sting(kind);
  }

  /** Steer the score: which theme, and whether the combat layer is up. Call every frame. */
  musicContext(c: MusicContext): void {
    this.musicWant = c;
    this.menuMusic(c.theme === 'title');
    if (this.gather && this.ctx && this.ctx.currentTime - this.gatherAt > 0.5) this.gathering(0); // (left the world in the middle of a cast)
    this.feedScore();
  }
  /** The menu song: started on the title screen once sound is unlocked, faded in over a second, and out over two when you leave it. */
  private menuMusic(on: boolean): void {
    if (!this.ctx) return; // (no sound until the first click or key)
    const now = performance.now() / 1000, dt = Math.min(0.25, this.menuAt ? now - this.menuAt : 0);
    this.menuAt = now;
    if (on && !this.menuSong) {
      const a = new Audio(`${import.meta.env.BASE_URL}audio/menu-song.m4a`);
      a.loop = true; a.volume = 0;
      // (and when a browser or a server that won't seek lets it end anyway, start it over from a fresh copy next frame)
      a.addEventListener('ended', () => { if (this.menuSong === a) { this.menuSong = null; a.src = ''; } });
      this.menuSong = a;
      this.applyVolumes();
    }
    const a = this.menuSong;
    if (!a) return;
    if (on && a.paused) void a.play().catch(() => { /* the browser wants a click first: tried again next frame */ });
    const target = on ? 1 : 0, before = this.menuLevel;
    this.menuLevel = on ? Math.min(1, this.menuLevel + dt) : Math.max(0, this.menuLevel - dt / 2);
    if (this.menuLevel !== before || target === 1) this.applyVolumes();
    if (!on && this.menuLevel === 0 && !a.paused) { a.pause(); a.currentTime = 0; }
  }

  /** Keep the score eight seconds ahead (from the frame, and from its own timer when frames are slow or hidden). */
  private feedScore(): void {
    if (!this.mctx || !this.score) return;
    if (this.mctx.state === 'suspended' && this.ctx?.state === 'running') void this.mctx.resume();
    this.score.setContext(this.musicWant);
    this.score.advance(this.mctx.currentTime + 8);
  }
}
